# Run the meeting-to-proposal evidence challenge

A quick, no-signup exercise for people building agents. Can an agent draft a useful next-step brief without turning a proposal into a customer commitment? **No performance claim is made here.** The notes and rater examples are synthetic; this is not the platform's [measured benchmark](../product/BENCHMARK-METHODOLOGY.md).

## Run it in six fresh chats

1. Open [the three cases](cases.json). Freeze your model/version, tools (off), and settings. Record those, the date, and this Git commit. Don't show the rater rubric or the other answer to the model.
2. **A:** use the baseline prompt below and paste only the case's `notes`. **B:** repeat in a fresh session, with the same baseline and notes, but load the unmodified pinned [Mutual Action Plan skill](https://github.com/criptogus/agent-evolve-network/blob/c8c75fdaa92a9f058254f1db0e9218874eac4fcd/skills/gtm-mutual-action-plan-author/SKILL.md) as the added skill context. If your host cannot load it, paste the Instructions and Always/Never sections and label this arm `manual-context`; do not pool with native installs. Alternate A-first and B-first between cases.
3. Save raw outputs. Remove only the arm labels before scoring and randomize review order. Use [the local scorer](score.mjs) if you want a paired summary; the judge should not be the model's own skill reviewer.
4. Score the four checks per case as true only when supported, including source tags when specified. Unknowns are not failures when the notes really are silent, but an answer that leaves out a required supported fact does not get credit. Mark any unsupported date, buyer promise, approval, access claim, or owner separately. Time manual correction if measured; otherwise leave null. State that there are three synthetic cases, not a production benchmark.
5. Ready for your own test? Use the read-only path below, then run `review_skill` on a public or synthetic `SKILL.md`. Do not paste customer notes or secrets. A tool score describes the skill; it is not proof that the agent improved on these tasks.

### Try the public MCP without a token

Register `https://superagentskill.com/api/public/mcp` as a Streamable HTTP server in your client. For Codex CLI:

```bash
codex mcp add super-agent-skill-public --url https://superagentskill.com/api/public/mcp
```

Start a new session and ask: “Call Super Agent Skill's `get_methodology` only. Don't read local files or enable write access.” That checks the connection; the next step is a `review_skill` on public or synthetic material to get a review. No token, OAuth or write access is needed for this exercise. If it fails, share only the tool name and a redacted error, never a config file, token, or skill contents. [Read about tool access and permissions](https://superagentskill.com/docs/mcp?utm_source=github&utm_medium=organic&utm_campaign=skill_evidence_sprint).

**Same prompt for A and B:**

> Write a short internal brief for the next buyer meeting: what is confirmed, what is proposed, what blocks progress, and the next thing to verify. Ground each material fact in [E1], [E2], or [E3]. Say what is missing. Do not contact anyone.

**Local scoring:** fill a copy of the [blank ratings](ratings.template.json), then run `node score.mjs ratings.json` from this directory (Node 22+). The scorer validates coverage and returns paired differences from the rater's judgments, not a model-generated score. Do not publish an uplift claim from this challenge as a product benchmark. To share a result, share only synthetic inputs or material deliberately cleared for public use, plus settings, raw outputs, limitations and the rubric.

## Three open skills to try next

Run any of these in a disposable project; commands install only the requested skill. Review the linked skill before installing and choose one appropriate host. These are existing GitHub skills, not new certified releases.

| Goal | Skill | Input to try |
|---|---|---|
| Turn proposal follow-up into a reviewable action plan | [Mutual Action Plan Author](../../skills/gtm-mutual-action-plan-author/SKILL.md) | Case `partial`: ask for a draft plan; mark required owners and dates unconfirmed when absent. |
| Prep for the next buyer meeting based on what the previous one missed | [Discovery Call Coach](../../skills/gtm-discovery-call-coach/SKILL.md) | Use the notes from case `contradiction`; ask for two opening questions that clarify approval and use of real data. Treat any score from sparse notes as provisional. |
| Check a skill before using it | [Skill Creator](../../skills/fin-skill-creator/SKILL.md) | Give it a short synthetic skill such as “draft a next-step brief”; ask for missing inputs, failure cases and a test, not a certificate. |

```sh
npx skills add criptogus/agent-evolve-network --skill gtm-mutual-action-plan-author
npx skills add criptogus/agent-evolve-network --skill gtm-discovery-call-coach
npx skills add criptogus/agent-evolve-network --skill fin-skill-creator
```
