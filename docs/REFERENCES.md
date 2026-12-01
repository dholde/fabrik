# References

The projects and articles that shaped Fabrik: what we took from each and where
it lives here. Check a source again when you update a skill copied from it or
revisit a decision it informed, then update "Last checked".

Skills copied from a source pin the exact version in their `source.md`. This
file links to the skill instead of repeating the version.

## Factories and agent systems

| Source | What we took | Where | Last checked |
|---|---|---|---|
| [addyosmani/factory](https://github.com/addyosmani/factory) | Review findings kept in files; claiming a ticket by pushing a branch with a fixed name; checking blockers before implementation starts | ADR 0005, 0007, 0010; `write-plan` | 2026-12-01 |
| [warpdotdev/oz-for-oss](https://github.com/warpdotdev/oz-for-oss) | Review as a separate agent; agent PR comments are noise for the human reviewer; learning from review feedback (`update-pr-review`); branch named after the issue | ADR 0005, 0007, 0010; `docs/OPEN.md` | 2026-12-01 |
| Cognition, Devin Review | Review as a separate agent | ADR 0005 | 2026-11-27 |
| Claude Code team, re-review results | Reviewing only what changed since the last round | ADR 0005 | 2026-11-27 |

## Skill repositories

| Source | What we took | Where | Last checked |
|---|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | The skills `grilling`, `to-spec`, `to-tickets`, `wait-what`, `wizard`, `implement`, `review` (from `code-review`) and `tdd`; test seams agreed before implementation; working the frontier of unblocked tickets (`implement-spec`) | Those skills' `source.md`; ADR 0010 | 2026-12-01 |
| [obra/superpowers](https://github.com/obra/superpowers) | The skill `write-plan` (from `writing-plans`); rules from `verification-before-completion` and `receiving-code-review` | `write-plan` and `implement` `source.md` | 2026-12-01 |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | The skill `security-and-hardening` | Its `source.md`; ADR 0009 | 2026-12-01 |
| [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | Rules from `karpathy-guidelines`: assumptions, simplicity, surgical changes, a check per step | `write-plan`, `implement`, `review` and `grilling` `source.md` | 2026-11-30 |
| [petergyang/no-ai-slop](https://github.com/petergyang/no-ai-slop) | The skill `no-ai-slop` | Its `source.md` | 2026-11-27 |
| [openai/openai-cookbook](https://github.com/openai/openai-cookbook), ExecPlans for Codex | A plan that a reader without the planning session can follow | `write-plan` `source.md`; ADR 0008 | 2026-12-01 |

## Articles

| Source | What we took | Where | Last checked |
|---|---|---|---|
| Anthropic, "Harness design for long-running application development" | Separate planning, implementation and evaluation agents with context resets | ADR 0008 | 2026-12-01 |
| Anthropic, "Effective context engineering for AI agents" | Keeping exploration out of the implementing context | ADR 0008 | 2026-12-01 |
| An empirical study of harness design for coding agents | Planning and context management as separate factors | ADR 0008 | 2026-12-01 |
