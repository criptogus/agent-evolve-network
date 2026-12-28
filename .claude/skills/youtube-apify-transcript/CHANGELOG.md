# Changelog

## [1.1.3] - 2026-12-28

- Choose the Apify Actor with `--provider johnvc|pintostudio` or `YT_TRANSCRIPT_PROVIDER`; the default is now `johnvc`
- Map the video URL and `--lang` to each Actor's own input fields. `--lang` now reaches pintostudio as `targetLanguage`; it was sent as `preferredLanguage`, which that Actor does not read
- Normalize both Actors' rows to the skill's start/dur/text shape; existing cache files still work
- Drop stale per-video cost lines

## [1.0.7] - 2026-02-04

- Privacy cleanup: removed hardcoded paths and personal info from docs
