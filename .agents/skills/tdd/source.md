# Source

- Repository: https://github.com/mattpocock/skills
- Skill folder: https://github.com/mattpocock/skills/tree/adadb05629fd2a12717e1db6b4aa698116b6c3c9/skills/engineering/tdd

## Changelog

- Take the seams from the ticket's plan file instead of confirming them with the user: agents run without a human, who sees the seams in the PR. The planning agent writes them; the implementing agent adds a missing one to the plan with a reason. Without a plan, the upstream rule still applies: confirm the seams with the user.
- Remove the reference to the `codebase-design` skill, which Fabrik doesn't have.
- Find the glossary through the `AGENTS.md` map instead of `GLOSSARY.md` at the root.
- Point refactoring to the `review` skill instead of `code-review`, after `code-review` was renamed.
- Name implementing a ticket in the description, so `implement` and implicit invocation find it.
