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

A successful response means the IndexNow endpoint received the URLs, not that Bing has indexed them. Google Search Console does not use IndexNow; its sitemap remains the discovery mechanism for Google.
