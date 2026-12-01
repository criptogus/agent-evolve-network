# super-agent

Plug-and-play CLI for Super Agent Skill: install skill packages locally **and**
get a fully authenticated MCP connection in one command.

## Get the CLI

It is one file and needs only Node.js 18 or newer. It is not on npm yet, so
download it from this repository:

```bash
curl -fsSL https://raw.githubusercontent.com/criptogus/agent-evolve-network/main/cli/super-agent.js -o super-agent.mjs
node super-agent.mjs --help
```

The commands below assume you run them in the folder where you saved it.

## Connect an MCP client (OAuth, zero JSON editing)

```bash
node super-agent.mjs connect --client claude-code
# logs in via your browser (loopback PKCE), then wires the client for you
```

`connect` runs the full OAuth flow (dynamic client registration → PKCE →
browser consent → token exchange), stores the token in
`~/.superagentskill/credentials.json` (chmod 600), and writes/patches the
target client's MCP config so even the auth-gated write tools work.

Supported clients: `claude-code`, `claude` (Desktop), `cursor`, `codex`,
`vscode`, `windsurf`.

```bash
node super-agent.mjs login            # OAuth only
node super-agent.mjs status           # show login state / token expiry
node super-agent.mjs logout           # revoke + forget the token
node super-agent.mjs setup cursor     # (re)write a client config from saved creds
node super-agent.mjs mcp              # local stdio <-> remote HTTP MCP bridge
```

### The local bridge

`super-agent mcp` is a stdio MCP server that proxies to
`https://superagentskill.com/api/mcp`, injecting your OAuth token and
auto-refreshing it. Point any stdio-only client at it:

```jsonc
{ "mcpServers": { "super-agent-skill": { "command": "node", "args": ["/full/path/to/super-agent.mjs", "mcp"] } } }
```

This is what makes the connection truly plug and play for clients whose MCP
OAuth support is flaky or absent — auth is handled entirely by the CLI.

## Install skill packages

```bash
node super-agent.mjs install code-reviewer
# → .claude/skills/code-reviewer/SKILL.md
# → .cursor/rules/code-reviewer.mdc
# → .continue/skills/code-reviewer.md
# → .cline/skills/code-reviewer.md

node super-agent.mjs install <slug> [--target claude|cursor|continue|cline|all]
node super-agent.mjs list   [--query <q>]
node super-agent.mjs search <q>
node super-agent.mjs info   <slug>
```

## Env

- `SUPER_AGENT_REGISTRY` — override registry origin (default `https://superagentskill.com`)
- `SUPER_AGENT_TELEMETRY=0` — disable anonymized install telemetry

## Why use it

- **One command** to a working, authenticated MCP connection — no hand-edited JSON.
- **No login** needed for public skill packages; OAuth only when you want write tools.
- **Cross-IDE** — installs to every agent you use, with a token-injecting bridge fallback.

### Author locally, then request review

```sh
super-agent init my-summary
# Edit my-summary.yaml, including the license, author and worked examples.
super-agent eval my-summary --out my-summary.preflight.json
super-agent login
super-agent publish my-summary
```

`eval` performs schema and instruction-security preflight with zero model calls.
It reports `qualified:false`: it does not claim adversarial or model compatibility approval.
`publish` uploads exact authored fields as an immutable private draft, without model rewriting.
Open `/account/packages` to request review. Neither command can grant approval or publish a
public listing. Existing versions, public packages and foreign authors cannot be overwritten.
For CI, a privately supplied `SUPER_AGENT_TOKEN` can replace interactive login. Tokens are
sent only in the Authorization header to the configured HTTPS registry, without redirects
or automatic upload retries.
