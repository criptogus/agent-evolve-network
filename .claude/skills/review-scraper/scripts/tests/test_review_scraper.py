#!/usr/bin/env python3
"""Offline tests for review-scraper: Capterra input mapping, normalizing, row filtering."""

from __future__ import annotations

import contextlib
import importlib.util
import io
import json
import os
import sys
import types
import unittest
from pathlib import Path
from unittest import mock

SCRIPT = Path(__file__).resolve().parents[1] / "scrape_reviews.py"

# The tests replace requests in every run, so the script can be loaded without it.
try:
    import requests  # noqa: F401
except ImportError:
    sys.modules["requests"] = types.ModuleType("requests")

spec = importlib.util.spec_from_file_location("review_scraper", SCRIPT)
scrape_reviews = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scrape_reviews)

URL = "https://www.capterra.com/p/135003/Slack/reviews/"

CAPTERRA_ROW = {
    "platform": "capterra",
    "recordType": "review",
    "productName": "Slack",
    "productUrl": URL,
    "productRating": 4.7,
    "productReviewCount": 24332,
    "rating": 4,
    "reviewTitle": "Easy Team Coordination",
    "reviewBody": "Our team uses it every day.",
    "pros": ["Messages are easy to find.", "Integrations are simple to set up."],
    "cons": ["Search history is limited."],
    "subRatings": {"easeOfUse": 5, "customerSupport": 3, "valueForMoney": 4, "features": 4},
    "reviewer": {"name": "Sample Reviewer", "title": "Project Manager"},
    "reviewDate": "2026-11-14T00:00:00.000Z",
    "reviewUrl": "https://www.capterra.com/p/135003/Slack/reviews/#review-1",
}
EXPECTED = {
    "platform": "capterra",
    "title": "Easy Team Coordination",
    "text": "Our team uses it every day.",
    "rating": 4,
    "author": "Sample Reviewer",
    "date": "2026-11-14T00:00:00.000Z",
    "pros": "Messages are easy to find. Integrations are simple to set up.",
    "cons": "Search history is limited.",
    "url": "https://www.capterra.com/p/135003/Slack/reviews/#review-1",
}
OLD_CAPTERRA_ROW = {
    "title": "Older title",
    "text": "Older review text",
    "rating": 3,
    "author": "Older reviewer",
    "datePublished": "2026-01-02T00:00:00.000Z",
    "prosText": "Older pro",
    "consText": "Older con",
    "url": "https://www.capterra.com/p/135003/Slack/reviews/#review-2",
}
OLD_EXPECTED = {
    "platform": "capterra",
    "title": "Older title",
    "text": "Older review text",
    "rating": 3,
    "author": "Older reviewer",
    "date": "2026-01-02T00:00:00.000Z",
    "pros": "Older pro",
    "cons": "Older con",
    "url": "https://www.capterra.com/p/135003/Slack/reviews/#review-2",
}


class FakeResponse:
    """The parts of requests.Response the script reads."""

    def __init__(self, body: object) -> None:
        self._body = body

    def raise_for_status(self) -> None:
        """Every fake response is a success."""

    def json(self) -> object:
        """Return the canned body."""
        return self._body


class FakeRequests:
    """Stands in for requests: records the run request, then returns dataset rows."""

    def __init__(self, rows: list) -> None:
        self.rows = rows
        self.runs: list = []

    def post(self, url: str, **kwargs: object) -> FakeResponse:
        """Record the Actor run request."""
        self.runs.append((url, kwargs["json"]))
        return FakeResponse({"data": {"id": "run1"}})

    def get(self, url: str, **kwargs: object) -> FakeResponse:
        """Serve the run status, or the dataset."""
        if url.endswith("/runs/run1"):
            return FakeResponse({"data": {"status": "SUCCEEDED", "defaultDatasetId": "ds1"}})
        if url.endswith("/datasets/ds1/items"):
            return FakeResponse(self.rows)
        raise AssertionError(f"Unexpected request: {url}")


class CapterraNormalizeTests(unittest.TestCase):
    """Capterra rows end up in the skill's common schema."""

    def test_dataset_row(self) -> None:
        """The Actor's fields map to the documented output."""
        self.assertEqual(scrape_reviews.normalize_review(CAPTERRA_ROW, "capterra"), EXPECTED)

    def test_row_without_optional_fields(self) -> None:
        """Missing reviewer, pros and cons become empty strings."""
        row = {"recordType": "review", "rating": 5, "reviewTitle": "Short", "pros": [], "cons": None}
        result = scrape_reviews.normalize_review(row, "capterra")
        self.assertEqual(result["title"], "Short")
        self.assertEqual(result["rating"], 5)
        self.assertEqual((result["text"], result["author"], result["pros"], result["cons"]), ("", "", "", ""))

    def test_old_shape_row(self) -> None:
        """Rows with the earlier field names still normalize."""
        self.assertEqual(scrape_reviews.normalize_review(OLD_CAPTERRA_ROW, "capterra"), OLD_EXPECTED)

    def test_old_shape_with_default_fields(self) -> None:
        """The earlier fallback fields date, author, pros and cons still work."""
        row = {
            "reviewTitle": "Title",
            "reviewText": "Text",
            "overallRating": 2,
            "reviewerName": "Reviewer",
            "date": "2026-01-03",
            "pros": "One pro",
            "cons": "One con",
            "reviewUrl": URL,
        }
        self.assertEqual(
            scrape_reviews.normalize_review(row, "capterra"),
            {
                "platform": "capterra",
                "title": "Title",
                "text": "Text",
                "rating": 2,
                "author": "Reviewer",
                "date": "2026-01-03",
                "pros": "One pro",
                "cons": "One con",
                "url": URL,
            },
        )


class CommandLineTests(unittest.TestCase):
    """Run main() against a fake Apify API."""

    def run_cli(self, rows: list, *args: str) -> tuple:
        """Run the script and return its parsed output and the fake API."""
        api, out = FakeRequests(rows), io.StringIO()
        with mock.patch.dict(os.environ, {"APIFY_API_TOKEN": "test-token"}, clear=True), mock.patch.object(
            scrape_reviews, "requests", api
        ), mock.patch.object(scrape_reviews, "GOOSEWORKS_API_KEY", None), mock.patch.object(
            scrape_reviews, "BASE_URL", "https://api.apify.com/v2"
        ), mock.patch.object(sys, "argv", ["scrape_reviews.py", *args]), contextlib.redirect_stdout(
            out
        ), contextlib.redirect_stderr(io.StringIO()):
            scrape_reviews.main()
        return json.loads(out.getvalue()), api

    def test_capterra_request(self) -> None:
        """--url and --max-reviews reach the Capterra Actor under its own field names."""
        output, api = self.run_cli([CAPTERRA_ROW], "--platform", "capterra", "--url", URL, "--max-reviews", "10")
        self.assertEqual(
            api.runs,
            [
                (
                    "https://api.apify.com/v2/acts/khadinakbar~capterra-reviews-scraper/runs",
                    {"startUrls": [{"url": URL}], "maxReviewsPerProduct": 10},
                )
            ],
        )
        self.assertEqual(output, [EXPECTED])

    def test_capterra_default_limit(self) -> None:
        """Without --max-reviews the CLI default of 50 is sent."""
        _, api = self.run_cli([], "--platform", "capterra", "--url", URL)
        self.assertEqual(api.runs[0][1], {"startUrls": [{"url": URL}], "maxReviewsPerProduct": 50})

    def test_other_platforms_keep_their_requests(self) -> None:
        """G2 and Trustpilot are unchanged."""
        _, g2 = self.run_cli([], "--platform", "g2", "--url", "https://www.g2.com/products/slack/reviews")
        self.assertEqual(
            g2.runs,
            [
                (
                    "https://api.apify.com/v2/acts/zen-studio~g2-reviews-scraper/runs",
                    {"url": "https://www.g2.com/products/slack/reviews", "maxReviews": 50},
                )
            ],
        )
        trustpilot_url = "https://www.trustpilot.com/review/example.com"
        _, trustpilot = self.run_cli([], "--platform", "trustpilot", "--url", trustpilot_url)
        self.assertEqual(
            trustpilot.runs,
            [
                (
                    "https://api.apify.com/v2/acts/agents~trustpilot-reviews/runs",
                    {"startUrls": [{"url": trustpilot_url}], "maxReviews": 50},
                )
            ],
        )

    def test_non_review_rows_are_skipped(self) -> None:
        """Product summaries and AI report rows are not printed as reviews."""
        rows = [{"platform": "capterra", "recordType": "product", "productName": "Slack", "productRating": 4.7}]
        for kind in ("ai_summary", "ai_pain_points", "ai_gap_report"):
            rows.append({"platform": "capterra", "recordType": kind, "productName": "Slack"})
        rows += [CAPTERRA_ROW, OLD_CAPTERRA_ROW]
        output, _ = self.run_cli(rows, "--platform", "capterra", "--url", URL)
        self.assertEqual(output, [EXPECTED, OLD_EXPECTED])

    def test_keyword_filter_reads_joined_pros(self) -> None:
        """--keywords searches the pros and cons as text."""
        output, _ = self.run_cli(
            [CAPTERRA_ROW], "--platform", "capterra", "--url", URL, "--keywords", "integrations"
        )
        self.assertEqual(output, [EXPECTED])
        output, _ = self.run_cli([CAPTERRA_ROW], "--platform", "capterra", "--url", URL, "--keywords", "billing")
        self.assertEqual(output, [])


if __name__ == "__main__":
    unittest.main()
