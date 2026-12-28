# IndexNow

Super Agent Skill publishes an IndexNow key at the site root. The key is public by design; it proves that URL submissions belong to this site and is not an account credential.

## Notify search engines about changes

Submit only URLs that were added, updated, or deleted:

```sh
bun run indexnow:submit -- https://superagentskill.com/marketplace/example
```

For the initial catalog submission, or an intentional full refresh, read the live sitemap:

```sh
bun run indexnow:submit -- --sitemap
```

Append `--dry-run` to validate the request without sending it. The command accepts only HTTPS URLs on `superagentskill.com` and enforces the protocol's 10,000-URL request limit.

## Automatic submissions

The published app runs the `indexnow-sync` App Workflow hourly. Its first run saves a baseline without resubmitting the catalog. Later runs compare each sitemap URL and `lastmod` marker with that baseline, submit only new, changed, or removed URLs, and save the new snapshot after a successful submission. Unchanged pages are not sent again. Version v2 sends each batch of up to 10,000 URLs in a single request with a 45-second request deadline, within the 60-second step deadline. Failed submissions do not advance the snapshot. Published v1 runs retain their original implementation until they finish.

Schedules run only on the published app. Project editors can inspect or test the workflow under **More → Workflows**; a manual test uses the same live sitemap and internal snapshot.

A successful response means the IndexNow endpoint received the URLs, not that Bing has indexed them. Google Search Console does not use IndexNow; its sitemap remains the discovery mechanism for Google.
