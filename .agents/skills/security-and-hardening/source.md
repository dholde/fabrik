# Source

- Repository: https://github.com/addyosmani/agent-skills
- Skill folder: https://github.com/addyosmani/agent-skills/tree/e997ac5b9a74eab332d5e9793bb38a38c8cfdd74/skills/security-and-hardening

## Changelog

- Add "In the ticket flow": the `security` flag on the ticket decides whether the skill applies; the planning agent writes threats and mitigations into the plan, the review agent checks against them, the implementing agent doesn't load the skill.
- "Ask First" items become a question in the ticket and `status/human-answer` unless the spec or an answered question settles them, because no human is present during an agent run.
- Remove the references to the `observability-and-instrumentation` and `debugging-and-error-recovery` skills, which Fabrik doesn't have.
