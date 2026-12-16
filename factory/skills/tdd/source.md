# Source

- Repository: https://github.com/mattpocock/skills
- Skill folder: https://github.com/mattpocock/skills/tree/adadb05629fd2a12717e1db6b4aa698116b6c3c9/skills/engineering/tdd

## Changelog

- Take the seams from the ticket's plan file instead of confirming them with the user: agents run without a human, who sees the seams in the PR. The planning agent writes them; the implementing agent adds a missing one to the plan with a reason. Without a plan, the upstream rule still applies: confirm the seams with the user.
- Remove the reference to the `codebase-design` skill, which Fabrik doesn't have.
- Find the glossary through the `AGENTS.md` map instead of `GLOSSARY.md` at the root.
- Point refactoring to the `review` skill instead of `code-review`, after `code-review` was renamed.
- Name implementing a ticket in the description, so `implement` and implicit invocation find it.
- Replace "You can't test everything" with the test pyramid: every behavior and edge case is tested at the lowest level that can show it, and higher levels cover the critical paths and the edge cases that only appear when parts work together. The upstream sentence traded edge cases for critical paths, which unit tests don't have to.
- Give each seam its level (unit, integration, end-to-end), so the plan shows where each behavior is tested.
- Add "Prefer no new test over a bad test" and its definition of a bad test, verbatim from pstack's `tdd` skill ([cursor/plugins](https://github.com/cursor/plugins/tree/ddb8f8d2a0ba1b73f23431b5f03c80a3dfc6a108/pstack/skills/tdd), MIT, Lauren Tan). Added rule: a seam left without a test gets a reason in the plan's implementation notes, so review sees it.
