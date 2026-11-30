# Source

- Repository: https://github.com/mattpocock/skills
- Skill folder: https://github.com/mattpocock/skills/tree/adadb05629fd2a12717e1db6b4aa698116b6c3c9/skills/engineering/implement

## Changelog

- Implement one ticket from its path on the current branch instead of fetching a reference from an issue tracker; stop on `main`.
- Write the plan file with assumptions, seams and steps with checks before building, as the specs and tickets conventions define. Assumptions and per-step checks are adapted from rules 1 "Think Before Coding" and 4 "Goal-Driven Execution" of https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md.
- Add the rules "Simplicity first" and "Surgical changes", adapted from rules 2 and 3 of https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md.
- Check each review finding against the code before fixing it, and record disputed findings with a reason under `## Review responses` in the plan, adapted from https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/receiving-code-review/SKILL.md.
- Never claim a check passes without running it in this session and reading its output, adapted from https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/verification-before-completion/SKILL.md. Failing checks escalate after the attempts the conventions allow.
- Call `tdd` at the seams written in the plan instead of seams agreed with the user.
- Replace the call to `code-review` with a handoff to the separate review agent: set `status/agent-review`, commit, push, and open a draft PR on the first handoff.
- Write a question and set `status/human-answer` when stuck, instead of asking in chat. Never merge.
