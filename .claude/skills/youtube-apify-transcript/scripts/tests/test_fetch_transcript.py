#!/usr/bin/env python3
"""Offline tests for youtube-apify-transcript: providers, input mapping, normalizing, cache."""

from __future__ import annotations

import contextlib
import io
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

SCRIPT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPT_DIR))

import fetch_transcript
from fetch_transcript import (
    build_actor_input,
    format_transcript_json,
    format_transcript_text,
    normalize_transcript_result,
    resolve_provider,
)

VIDEO_ID = "dQw4w9WgXcQ"
VIDEO_URL = f"https://www.youtube.com/watch?v={VIDEO_ID}"

# The same two cues as each Actor returns them.
JOHNVC_ROW = {
    "success": True,
    "error": False,
    "title": "Example",
    "language": "en",
    "timestamped": [
        {"start": 0.0, "duration": 2.5, "text": "Hello"},
        {"start": 2.5, "duration": 3.0, "text": "world"},
    ],
}
PINTOSTUDIO_ROW = {
    "data": [
        {"start": "0.0", "dur": "2.5", "text": "Hello"},
        {"start": "2.5", "dur": "3.0", "text": "world"},
    ],
}
SEGMENTS = [
    {"start": 0.0, "dur": 2.5, "text": "Hello"},
    {"start": 2.5, "dur": 3.0, "text": "world"},
]


class FakeResponse:
    """The parts of requests.Response the script reads."""

    status_code = 200

    def __init__(self, body: object) -> None:
        self._body = body

    def raise_for_status(self) -> None:
        """Every fake response is a success."""

    def json(self) -> object:
        """Return the canned body."""
        return self._body


class FakeRequests:
    """Stands in for requests: records the run request, then returns one dataset row."""

    class exceptions:  # noqa: N801 - mirrors requests.exceptions
        """Holds the exception type the script catches."""

        class RequestException(Exception):
            """Never raised here."""

    def __init__(self, row: dict) -> None:
        self.row = row
        self.runs: list[tuple[str, dict]] = []

    def post(self, url: str, **kwargs: object) -> FakeResponse:
        """Record the Actor run request."""
        self.runs.append((url, kwargs["json"]))
        return FakeResponse({"data": {"id": "run1"}})

    def get(self, url: str, **kwargs: object) -> FakeResponse:
        """Serve the run status, then the dataset."""
        if "/actor-runs/" in url:
            return FakeResponse({"data": {"status": "SUCCEEDED", "defaultDatasetId": "ds1"}})
        return FakeResponse([self.row])


class ResolveProviderTests(unittest.TestCase):
    """--provider beats the env var, which beats the default."""

    def test_default_is_johnvc(self) -> None:
        """Nothing set means the documented default."""
        with mock.patch.dict(os.environ):
            os.environ.pop("YT_TRANSCRIPT_PROVIDER", None)
            self.assertEqual(resolve_provider(), "johnvc")

    def test_env_var_switches_provider(self) -> None:
        """The env var works without the flag."""
        with mock.patch.dict(os.environ, {"YT_TRANSCRIPT_PROVIDER": "PintoStudio"}):
            self.assertEqual(resolve_provider(), "pintostudio")

    def test_flag_beats_env_var(self) -> None:
        """An explicit flag wins."""
        with mock.patch.dict(os.environ, {"YT_TRANSCRIPT_PROVIDER": "pintostudio"}):
            self.assertEqual(resolve_provider("johnvc"), "johnvc")

    def test_unknown_provider_is_rejected(self) -> None:
        """A typo in the env var names the valid choices."""
        with mock.patch.dict(os.environ, {"YT_TRANSCRIPT_PROVIDER": "nope"}):
            with self.assertRaises(ValueError) as caught:
                resolve_provider()
        self.assertIn("johnvc, pintostudio", str(caught.exception))


class BuildActorInputTests(unittest.TestCase):
    """Each provider gets its own request fields."""

    def test_johnvc_url_only(self) -> None:
        """No language list unless --lang is given."""
        self.assertEqual(build_actor_input(VIDEO_URL, provider="johnvc"), {"youtube_url": VIDEO_URL})

    def test_johnvc_language(self) -> None:
        """--lang becomes a one-item languages array."""
        self.assertEqual(
            build_actor_input(VIDEO_URL, "de", "johnvc"),
            {"youtube_url": VIDEO_URL, "languages": ["de"]},
        )

    def test_pintostudio_url_only(self) -> None:
        """No targetLanguage unless --lang is given."""
        self.assertEqual(build_actor_input(VIDEO_URL, provider="pintostudio"), {"videoUrl": VIDEO_URL})

    def test_pintostudio_language(self) -> None:
        """--lang becomes targetLanguage."""
        self.assertEqual(
            build_actor_input(VIDEO_URL, "de", "pintostudio"),
            {"videoUrl": VIDEO_URL, "targetLanguage": "de"},
        )


class NormalizeTranscriptResultTests(unittest.TestCase):
    """Both Actors' rows end up in the same shape."""

    def test_johnvc_row(self) -> None:
        """timestamped + duration becomes segments + dur."""
        self.assertEqual(
            normalize_transcript_result(JOHNVC_ROW),
            {"title": "Example", "language": "en", "segments": SEGMENTS},
        )

    def test_pintostudio_row(self) -> None:
        """data with string times becomes segments with numbers."""
        self.assertEqual(
            normalize_transcript_result(PINTOSTUDIO_ROW),
            {"title": "Unknown", "language": "unknown", "segments": SEGMENTS},
        )

    def test_failed_actor_row_raises(self) -> None:
        """A success=false dataset item becomes a ValueError."""
        with self.assertRaises(ValueError) as caught:
            normalize_transcript_result(
                {"success": False, "error": True, "error_message": "captions unavailable"}
            )
        self.assertIn("captions unavailable", str(caught.exception))


class CommandLineTests(unittest.TestCase):
    """Run main() against a fake Apify API and a temporary cache."""

    def setUp(self) -> None:
        """Use an empty cache and a clean environment."""
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.cache = Path(folder.name)
        env = {k: v for k, v in os.environ.items() if k != "YT_TRANSCRIPT_PROVIDER"}
        env["APIFY_API_TOKEN"] = "test-token"
        for patch in (
            mock.patch.dict(os.environ, env, clear=True),
            mock.patch.object(fetch_transcript, "CACHE_DIR", self.cache),
            mock.patch.object(fetch_transcript, "GOOSEWORKS_API_KEY", None),
        ):
            patch.start()
            self.addCleanup(patch.stop)

    def run_cli(self, row: dict, *args: str) -> tuple[str, FakeRequests]:
        """Run the script and return its stdout and the fake API."""
        api, out = FakeRequests(row), io.StringIO()
        with mock.patch.object(fetch_transcript, "requests", api), mock.patch.object(
            sys, "argv", ["fetch_transcript.py", *args]
        ), contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
            fetch_transcript.main()
        return out.getvalue(), api

    def test_each_provider_calls_its_own_actor(self) -> None:
        """The flag and the env var both reach the run URL and the input."""
        _, api = self.run_cli(JOHNVC_ROW, VIDEO_URL, "--no-cache", "--lang", "de")
        url, payload = api.runs[0]
        self.assertTrue(url.endswith("/acts/johnvc~YoutubeTranscripts/runs"))
        self.assertEqual(payload, {"youtube_url": VIDEO_URL, "languages": ["de"]})

        _, api = self.run_cli(
            PINTOSTUDIO_ROW, VIDEO_URL, "--no-cache", "--lang", "de", "--provider", "pintostudio"
        )
        url, payload = api.runs[0]
        self.assertTrue(url.endswith("/acts/pintostudio~youtube-transcript-scraper/runs"))
        self.assertEqual(payload, {"videoUrl": VIDEO_URL, "targetLanguage": "de"})

        os.environ["YT_TRANSCRIPT_PROVIDER"] = "pintostudio"
        _, api = self.run_cli(PINTOSTUDIO_ROW, VIDEO_URL, "--no-cache")
        self.assertTrue(api.runs[0][0].endswith("/acts/pintostudio~youtube-transcript-scraper/runs"))

    def test_both_providers_print_the_same_transcript(self) -> None:
        """Text and JSON output do not depend on the provider."""
        for flags in ([], ["--json"]):
            outputs = []
            for provider, row in (("johnvc", JOHNVC_ROW), ("pintostudio", PINTOSTUDIO_ROW)):
                out, _ = self.run_cli(row, VIDEO_URL, "--no-cache", "--provider", provider, *flags)
                outputs.append(json.loads(out) if flags else out)
            if flags:
                self.assertEqual(outputs[0]["transcript"], SEGMENTS)
                for output in outputs:
                    output.pop("title")
            self.assertEqual(outputs[0], outputs[1])

    def test_batch_uses_the_provider(self) -> None:
        """--batch passes the provider to every run."""
        batch = self.cache / "urls.txt"
        batch.write_text(f"{VIDEO_URL}\nhttps://youtu.be/arj7oStGLkU\n", encoding="utf-8")
        _, api = self.run_cli(PINTOSTUDIO_ROW, "--batch", str(batch), "--provider", "pintostudio")
        self.assertEqual(len(api.runs), 2)
        for url, payload in api.runs:
            self.assertIn("pintostudio~youtube-transcript-scraper", url)
            self.assertIn("videoUrl", payload)

    def test_cache_is_shared_between_providers(self) -> None:
        """A transcript cached by one provider is reused by the other."""
        self.run_cli(PINTOSTUDIO_ROW, VIDEO_URL, "--provider", "pintostudio")
        out, api = self.run_cli(JOHNVC_ROW, VIDEO_URL, "--json", "--provider", "johnvc")
        self.assertEqual(api.runs, [])
        self.assertEqual(json.loads(out)["transcript"], SEGMENTS)

    def test_unknown_env_provider_exits(self) -> None:
        """A bad env var stops the script before any request."""
        os.environ["YT_TRANSCRIPT_PROVIDER"] = "nope"
        with self.assertRaises(SystemExit):
            self.run_cli(JOHNVC_ROW, VIDEO_URL)


class ExistingCacheFileTests(unittest.TestCase):
    """Cache files written before this change still work."""

    def test_old_cache_file_still_formats(self) -> None:
        """Older files keep pintostudio's string times inside _raw_result."""
        cues = PINTOSTUDIO_ROW["data"]
        cached = {
            "video_id": VIDEO_ID,
            "title": "Cached",
            "language": "en",
            "fetched_at": "2026-02-04T00:00:00Z",
            "segments": cues,
            "_raw_result": {"title": "Cached", "language": "en", "segments": cues},
        }
        self.assertEqual(format_transcript_text(cached), "Hello\nworld")
        output = format_transcript_json(cached, VIDEO_ID)
        self.assertEqual(output["title"], "Cached")
        self.assertEqual(output["full_text"], "Hello world")
        self.assertEqual(len(output["transcript"]), 2)


if __name__ == "__main__":
    unittest.main()
