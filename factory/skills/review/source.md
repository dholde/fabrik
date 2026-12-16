# Source

- Repository: https://github.com/mattpocock/skills
- Skill folder: https://github.com/mattpocock/skills/tree/adadb05629fd2a12717e1db6b4aa698116b6c3c9/skills/engineering/code-review

## Changelog

- Renamed to `review`: Claude Code ships a built-in `code-review` skill, and the ticket flow calls this step review.
- Review one ticket from its path instead of a user-given fixed point: the fixed point is the last `Review round` commit, or `main` for the first round.
- Read the spec from the ticket's `spec` link and pass ticket, spec and plan to the Spec sub-agent, instead of finding the spec through an issue tracker or `/setup-matt-pocock-skills`.
- Take the standards sources from `AGENTS.md` and its map.
- Add a check of previous open findings before the sub-agents run, so resolved findings are never re-raised; findings the implementing agent disputes in the plan can be withdrawn.
- Spec sub-agent also reports edits the ticket doesn't need (reformatting, unrelated refactors), adapted from rule 3 "Surgical Changes" of https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md.
- Replace the side-by-side chat report with a verdict and a review round in the review file, a status change, a `Review round <n>: <verdict>` commit and the handoff to the PR, as the specs and tickets conventions define.
- Run the axes one after the other when the tool cannot start sub-agents, so the skill works in every tool.
- Add a third axis, Security, when the ticket has `security: true`: a sub-agent checks the diff against the plan's threats and the `security-and-hardening` Review Checklist and Red Flags. The Spec sub-agent also gets the plan's threats.
- Review is read-only on the code and never merges.
- Spec sub-agent also reports changed existing tests and rulings in the plan's `## Implementation notes` that the ticket and spec don't support, so a weakened test or an unjustified plan change becomes a finding.
- Run the repo's checks from `AGENTS.md` and make each failure a must-fix finding, so review doesn't take the implementing agent's word that they pass.
- Search for the fixed point only in `main..HEAD`, so a round commit from another ticket never counts.
- The Security sub-agent also runs the secret scan, and the native audit when dependencies changed, from the `security-and-hardening` Verification section.
- Exclude `.visual-review/` from round diffs and optionally publish a visual-review tour (`draft.json` + `vr build` + commit `review.json`) after the Review round commit when handing off to a human step.
