#!/usr/bin/env python3
"""Offline tests for review-site-scraper: G2 input mapping, normalizing, row filtering."""

from __future__ import annotations

import contextlib
import importlib.util
import io
import json
import os
import sys
import unittest
from pathlib import Path
from unittest import mock
from urllib.parse import urlsplit

SCRIPT = Path(__file__).resolve().parents[1] / "scrape_reviews.py"
spec = importlib.util.spec_from_file_location("review_site_scraper", SCRIPT)
scrape_reviews = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scrape_reviews)

URL = "https://www.g2.com/products/slack/reviews"

G2_ROW = {
    "platform": "g2",
    "recordType": "review",
    "productName": "Slack",
    "productUrl": URL,
    "productRating": 4.5,
    "productReviewCount": 35000,
    "rating": 4.5,
    "reviewTitle": "Keeps the team aligned",
    "reviewBody": "I like the ability to create channels by topic.",
    "pros": ["Channels by topic"],
    "cons": ["Too many notifications"],
    "subRatings": {"easeOfUse": 5},
    "reviewer": {
        "name": "Sample Reviewer",
        "title": "Communications Strategist",
        "companyName": "Example Co",
        "companySize": "Mid-Market (51-1000 emp.)",
        "industry": "Software",
        "verified": True,
    },
    "reviewDate": "2026-12-18T00:00:00.000Z",
    "reviewUrl": "https://www.g2.com/products/slack/reviews/slack-review-1",
}
EXPECTED = {
    "platform": "g2",
    "id": "",
    "product_name": "Slack",
    "title": "Keeps the team aligned",
    "text": "I like the ability to create channels by topic.",
    "rating": 4.5,
    "author": "Sample Reviewer",
    "author_title": "Communications Strategist",
    "author_company": "Example Co",
    "author_company_size": "Mid-Market (51-1000 emp.)",
    "author_industry": "Software",
    "date": "2026-12-18T00:00:00.000Z",
    "source": "",
    "url": "https://www.g2.com/products/slack/reviews/slack-review-1",
}
OLD_G2_ROW = {
    "id": "old-1",
    "product_name": "Slack",
    "text": "Older review text",
    "rating": 3,
    "author": "Older reviewer",
    "author_title": "Analyst",
    "author_company": "Older Co",
    "author_company_size": "1-10",
    "author_industry": "Retail",
    "date": "2026-01-02",
    "source": "organic",
    "url": "https://www.g2.com/products/slack/reviews/slack-review-2",
}
OLD_EXPECTED = {
    "platform": "g2",
    "id": "old-1",
    "product_name": "Slack",
    "title": None,
    "text": "Older review text",
    "rating": 3,
    "author": "Older reviewer",
    "author_title": "Analyst",
    "author_company": "Older Co",
    "author_company_size": "1-10",
    "author_industry": "Retail",
    "date": "2026-01-02",
    "source": "organic",
    "url": "https://www.g2.com/products/slack/reviews/slack-review-2",
}


class FakeUrlopen:
    """Stands in for urllib.request.urlopen: records the run request, then returns dataset rows."""

    def __init__(self, rows: list) -> None:
        self.rows = rows
        self.runs: list = []

    def __call__(self, req: object) -> io.BytesIO:
        path = urlsplit(req.full_url).path
        if req.get_method() == "POST":
            self.runs.append((path, json.loads(req.data.decode("utf-8"))))
            body: object = {"data": {"id": "run1"}}
        elif path.endswith("/runs/run1"):
            body = {"data": {"status": "SUCCEEDED", "defaultDatasetId": "ds1"}}
        elif path == "/v2/datasets/ds1/items":
            body = self.rows
        else:
            raise AssertionError(f"Unexpected request: {path}")
        return io.BytesIO(json.dumps(body).encode("utf-8"))


class G2NormalizeTests(unittest.TestCase):
    """G2 rows end up in the skill's documented schema."""

    def test_dataset_row(self) -> None:
        """The Actor's fields, including the nested reviewer, map to the documented output."""
        self.assertEqual(scrape_reviews.normalize_review(G2_ROW, "g2"), EXPECTED)

    def test_partial_or_missing_reviewer(self) -> None:
        """Reviewer details that are not shown become empty strings."""
        row = {
            "platform": "g2",
            "recordType": "review",
            "productName": "Slack",
            "rating": 4,
            "reviewBody": "Useful.",
            "reviewer": {"title": "Communications Strategist", "verified": True},
            "reviewDate": "2026-12-18",
        }
        result = scrape_reviews.normalize_review(row, "g2")
        self.assertIsNone(result["title"])
        self.assertEqual(result["author_title"], "Communications Strategist")
        self.assertEqual((result["author"], result["author_company"], result["author_industry"]), ("", "", ""))
        row["reviewer"] = None
        result = scrape_reviews.normalize_review(row, "g2")
        self.assertEqual((result["author"], result["author_title"]), ("", ""))
        del row["reviewer"]
        self.assertEqual(scrape_reviews.normalize_review(row, "g2")["author"], "")

    def test_old_shape_row(self) -> None:
        """Rows with the earlier field names still normalize."""
        self.assertEqual(scrape_reviews.normalize_review(OLD_G2_ROW, "g2"), OLD_EXPECTED)

    def test_old_shape_alternate_fields(self) -> None:
        """The earlier reviewText and publishedAt fallbacks still work."""
        row = {"reviewText": "Alternate text", "publishedAt": "2026-01-03"}
        result = scrape_reviews.normalize_review(row, "g2")
        self.assertEqual(result["text"], "Alternate text")
        self.assertEqual(result["date"], "2026-01-03")


class CommandLineTests(unittest.TestCase):
    """Run main() against a fake Apify API."""

    def run_cli(self, rows: list, *args: str) -> tuple:
        """Run the script and return its parsed output and the fake API."""
        api, out = FakeUrlopen(rows), io.StringIO()
        with mock.patch.dict(os.environ, {"APIFY_API_TOKEN": "test-token"}, clear=True), mock.patch.object(
            scrape_reviews.urllib.request, "urlopen", api
        ), mock.patch.object(scrape_reviews, "GOOSEWORKS_API_KEY", None), mock.patch.object(
            scrape_reviews, "BASE_URL", "https://api.apify.com/v2"
        ), mock.patch.object(sys, "argv", ["scrape_reviews.py", *args]), contextlib.redirect_stdout(
            out
        ), contextlib.redirect_stderr(io.StringIO()):
            scrape_reviews.main()
        return json.loads(out.getvalue()), api

    def test_g2_request(self) -> None:
        """--url and --max-reviews reach the G2 Actor under its own field names."""
        output, api = self.run_cli([G2_ROW], "--platform", "g2", "--url", URL, "--max-reviews", "5")
        self.assertEqual(
            api.runs,
            [
                (
                    "/v2/acts/khadinakbar~g2-product-reviews-scraper/runs",
                    {"startUrls": [{"url": URL}], "maxReviewsPerProduct": 5},
                )
            ],
        )
        self.assertEqual(output, [EXPECTED])

    def test_g2_limit_is_capped_at_20(self) -> None:
        """A request for more than 20 reviews, including the default of 50, asks for 20."""
        cases = [((), 20), (("--max-reviews", "1"), 1), (("--max-reviews", "20"), 20),
                 (("--max-reviews", "21"), 20), (("--max-reviews", "200"), 20)]
        for flags, expected in cases:
            with self.subTest(flags=flags):
                _, api = self.run_cli([], "--platform", "g2", "--url", URL, *flags)
                self.assertEqual(api.runs[0][1], {"startUrls": [{"url": URL}], "maxReviewsPerProduct": expected})

    def test_g2_requires_url(self) -> None:
        """Without --url the script stops before any request."""
        api = FakeUrlopen([])
        with mock.patch.object(scrape_reviews.urllib.request, "urlopen", api), contextlib.redirect_stderr(
            io.StringIO()
        ):
            with self.assertRaises(SystemExit):
                scrape_reviews.build_input("g2", None, None, 10)
        self.assertEqual(api.runs, [])

    def test_other_platforms_keep_their_requests(self) -> None:
        """Capterra and Trustpilot are unchanged and are not capped at 20."""
        _, capterra = self.run_cli([], "--platform", "capterra", "--company-name", "HubSpot CRM")
        self.assertEqual(
            capterra.runs,
            [
                (
                    "/v2/acts/getdataforme~capterra-reviews-scraper-bulk/runs",
                    {"company_name": "HubSpot CRM", "maxReviews": 50},
                )
            ],
        )
        trustpilot_url = "https://www.trustpilot.com/review/example.com"
        _, trustpilot = self.run_cli([], "--platform", "trustpilot", "--url", trustpilot_url)
        self.assertEqual(
            trustpilot.runs,
            [
                (
                    "/v2/acts/agents~trustpilot-reviews/runs",
                    {"startUrls": [{"url": trustpilot_url}], "maxReviews": 50},
                )
            ],
        )

    def test_non_review_rows_are_skipped(self) -> None:
        """Product, comparison and pricing rows are not printed as reviews."""
        rows = []
        for kind in ("product", "comparison-product", "comparison-summary", "pricing"):
            rows.append({"platform": "g2", "recordType": kind, "productName": "Slack"})
        rows += [G2_ROW, OLD_G2_ROW]
        output, _ = self.run_cli(rows, "--platform", "g2", "--url", URL)
        self.assertEqual(output, [EXPECTED, OLD_EXPECTED])


if __name__ == "__main__":
    unittest.main()
