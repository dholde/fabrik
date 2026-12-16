# Source

- Repository: https://github.com/addyosmani/agent-skills
- Skill folder: https://github.com/addyosmani/agent-skills/tree/e997ac5b9a74eab332d5e9793bb38a38c8cfdd74/skills/security-and-hardening

## Changelog

- Add "In the ticket flow": the `security` flag on the ticket decides whether the skill applies; the planning agent writes threats and mitigations into the plan, the review agent checks against them, the implementing agent doesn't load the skill.
- "Ask First" items become a question in the ticket and the outcome `question-asked` unless the spec or an answered question settles them, because no human is present during an agent run.
- Remove the references to the `observability-and-instrumentation` and `debugging-and-error-recovery` skills, which Fabrik doesn't have.
- In the ticket flow, the planning agent writes each abuse case as a behaviour with a check, not a test, because `implement` chooses the tests. The review agent also runs the Verification commands that apply to the diff.
