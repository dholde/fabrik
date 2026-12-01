# Source

- Repository: https://github.com/mattpocock/skills
- Skill folder: https://github.com/mattpocock/skills/tree/adadb05629fd2a12717e1db6b4aa698116b6c3c9/skills/engineering/implement

## Changelog

- Implement one ticket from its path on the ticket branch instead of fetching a reference from an issue tracker; stop on any other branch.
- Build from the plan the planning agent wrote (`write-plan`), and stop if there is none. Adjust the plan only within the ticket's scope and record the change as a ruling under `## Implementation notes`.
- Add the rules "Simplicity first" and "Surgical changes", adapted from rules 2 and 3 of https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md.
- Check each review finding against the code before fixing it, and record disputed findings with a reason under `## Review responses` in the plan, adapted from https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/receiving-code-review/SKILL.md.
- Never claim a check passes without running it in this session and reading its output, adapted from https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/verification-before-completion/SKILL.md. Failing checks escalate after the attempts the conventions allow.
- Call `tdd` for each plan step at the seams written in the plan, instead of seams agreed with the user. The plan sets behaviour and check; `implement` chooses the tests. Each step runs in red → green cycles, one test at a time, as `tdd` requires.
- Replace the call to `code-review` with a handoff to the separate review agent: set `status/agent-review`, commit, push, and open a draft PR on the first handoff.
- Write a question and set `status/human-answer` when stuck, instead of asking in chat. Never merge.
- Run each step's check from the plan after the step and commit the step, so a new session resumes from `git log`. Run the checks the repo's `AGENTS.md` names at the end instead of naming a script. Tell a wrong plan (ruling) from wrong code (fix the cause), and check that every plan change has a ruling before the handoff, adapted from https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/executing-plans/SKILL.md.
- Copy unresolved human PR comments into a human round on a later cycle, as the conventions require.
- Change an existing test only when the ticket changes the behaviour it tests, and list it in the plan, so review can check that no test was weakened.
