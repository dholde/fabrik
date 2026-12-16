# References

The projects and articles that shaped Fabrik: what Fabrik takes from each and where
it lives here. Check a source again when you update a skill copied from it or
revisit a decision it informed, then update "Last checked".

Skills copied from a source pin the exact version in their `source.md`. This
file links to the skill instead of repeating the version.

## Factories and agent systems

| Source | Taken | Where | Last checked |
|---|---|---|---|
| [addyosmani/factory](https://github.com/addyosmani/factory) | Review findings kept in files; claiming a ticket by pushing a branch with a fixed name; checking blockers before implementation starts | ADR 0005, 0007, 0010; `write-plan` | 2026-12-01 |
| [warpdotdev/oz-for-oss](https://github.com/warpdotdev/oz-for-oss) | Review as a separate agent; agent PR comments are noise for the human reviewer; learning from review feedback (`update-pr-review`); branch named after the issue | ADR 0005, 0007, 0010; `docs/OPEN.md` | 2026-12-01 |
| [Warp, factory as code](https://docs.warp.dev/factories/factory-as-code.md), [warpdotdev/warp-factory-examples](https://github.com/warpdotdev/warp-factory-examples) | A factory defined in YAML with stages, workers and gates, checked by JSON Schemas; its prose routing conditions, evaluated by an LLM worker, were rejected | ADR 0012 | 2026-12-04 |
| [openai/symphony](https://github.com/openai/symphony) | State kept in the tracker, an orchestrator in plain code, and a run state separate from the issue's status | ADR 0012; `docs/OPEN.md` | 2026-12-04 |
| [strongdm/attractor](https://github.com/strongdm/attractor), [fabro-sh/fabro](https://github.com/fabro-sh/fabro) | Transitions with checkable conditions, retry limits as values, a human gate as its own node | ADR 0012 | 2026-12-04 |
| [coleam00/Archon](https://github.com/coleam00/Archon) | Guarded transitions written as expressions, an approval node that routes on the human's answer | ADR 0012 | 2026-12-04 |
| [Factory.ai, custom droids](https://docs.factory.com/cli/configuration/custom-droids), [Missions](https://docs.factory.com/cli/features/missions) | Tool permissions per agent as categories; org settings that later levels cannot weaken; big work grouped into milestones with validation at each milestone's end. Its flow is planned in conversation, with no declarative definition | `docs/OPEN.md` | 2026-12-05 |
| [github/gh-aw](https://github.com/github/gh-aw) | Permissions and allowed outputs declared next to the workflow | `docs/OPEN.md` | 2026-12-04 |
| [Cognition, Devin Review](https://cognition.ai/blog/devin-review) | Review as a separate agent | ADR 0005 | 2026-12-01 |
| [Four rules that make an AI review loop converge](https://www.realaization.com/blog/four-rules-that-make-an-ai-review-loop-converge) | Reviewing only what changed since the last round; mean reviews to pass fell from 2.08 to 1.32. A third-party post that credits the Claude Code team; no Anthropic source confirms the numbers | ADR 0005 | 2026-12-01 |

## Skill repositories

| Source | Taken | Where | Last checked |
|---|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | The skills `grilling`, `to-spec`, `to-tickets`, `wait-what`, `wizard`, `implement`, `review` (from `code-review`) and `tdd`; test seams agreed before implementation; working the frontier of unblocked tickets (`implement-spec`) | Those skills' `source.md`; ADR 0010 | 2026-12-01 |
| [obra/superpowers](https://github.com/obra/superpowers) | The skill `write-plan` (from `writing-plans`); rules from `verification-before-completion`, `receiving-code-review` and `executing-plans` | `write-plan` and `implement` `source.md` | 2026-12-01 |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | The skill `security-and-hardening` | Its `source.md`; ADR 0009 | 2026-12-01 |
| [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | Rules from `karpathy-guidelines`: assumptions, simplicity, surgical changes, a check per step | `write-plan`, `implement`, `review` and `grilling` `source.md` | 2026-11-30 |
| [cursor/plugins, pstack](https://github.com/cursor/plugins/tree/main/pstack) | From the `tdd` skill: prefer no new test over a bad test, and what makes a test bad | `tdd` `source.md` | 2026-12-16 |
| [petergyang/no-ai-slop](https://github.com/petergyang/no-ai-slop) | The skill `no-ai-slop` | Its `source.md` | 2026-11-27 |
| [openai/openai-cookbook](https://github.com/openai/openai-cookbook), [ExecPlans for Codex](https://github.com/openai/openai-cookbook/blob/main/articles/codex_exec_plans.md) | A plan that a reader without the planning session can follow | `write-plan` `source.md`; ADR 0008 | 2026-12-01 |

## Articles

| Source | Taken | Where | Last checked |
|---|---|---|---|
| [Anthropic, "Harness design for long-running application development"](https://www.anthropic.com/engineering/harness-design-long-running-apps) | Separate planning, implementation and evaluation agents with context resets | ADR 0008 | 2026-12-01 |
| [Anthropic, "Effective context engineering for AI agents"](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) | Keeping exploration out of the implementing context | ADR 0008 | 2026-12-01 |
| ["An Empirical Study of Harness Design for Coding Agents"](https://arxiv.org/abs/2609.20804), arXiv 2609.20804 | Planning and context management as separate factors | ADR 0008 | 2026-12-01 |
