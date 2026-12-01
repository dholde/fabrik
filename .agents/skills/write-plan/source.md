# Source

- Repository: https://github.com/obra/superpowers
- Skill folder: https://github.com/obra/superpowers/tree/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-plans

## Changelog

- Renamed to `write-plan`: Claude Code has a built-in `/plan`, and the ticket flow calls this step plan.
- Plan one ticket from its path on the current branch, write the plan to the location the specs and tickets conventions define and link it from the ticket, instead of a dated file under `docs/superpowers/plans/`.
- Replace the plan header and the task structure with Fabrik's template: Goal, Assumptions, Files, Seams, Threats and Steps with a check each. Assumptions and per-step checks are adapted from rules 1 "Think Before Coding" and 4 "Goal-Driven Execution" of https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md.
- Add the Security section: when the ticket has `security: true`, load `security-and-hardening` and write threats, mitigation steps and abuse-case tests.
- Require a plan that a reader without this session can follow, adapted from the self-containment rules of OpenAI's ExecPlans: https://github.com/openai/openai-cookbook/blob/dfd760b4de0bd175b51ad05b9b5260c36dfea09c/articles/codex_exec_plans.md.
- Scope Check: a ticket that doesn't fit one session, or needs an open decision, becomes a question with `status/human-answer` instead of a suggestion to split.
- Self-review checks the ticket's acceptance criteria and threats instead of spec sections and Review Focus; drop the Review Focus section and the Interfaces block, since a ticket fits one session.
- Replace the execution handoff (subagent-driven or inline) with setting `status/agent-implement`, commit and push.
- Remove the announce line, the worktree note and the commit steps inside the plan: the implementing agent commits at handoff.
- One step per behaviour instead of one step per TDD move (write test, run, implement, run, commit): `tdd` runs that loop, and without tasks the flat step list grew too long.
- Plan behaviours, interfaces and checks, not test names, test code or signatures with bodies: the implementing agent writes the tests in the `tdd` loop, which warns against tests written before the implementation teaches anything. Follows mattpocock's split, where seams are agreed up front and tests come from `tdd` during implementation.
- Add Claim the Ticket: check `blocked_by` on `main`, then create the ticket branch and push a claim commit, so two runs cannot plan the same ticket. Adapted from the deterministic branch claim in https://github.com/addyosmani/factory/blob/8af116567166a0a16588b7ab1b9934ece0b775bc/template/.claude/skills/factory-implement/SKILL.md.
- Add `agents/openai.yaml` with implicit invocation off, like the other ticket-flow skills.
