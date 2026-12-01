---
name: implement
description: "Implement one ticket on its ticket branch: follow its plan, build it test-first, verify, and hand off to review. Use when a ticket is at status/agent-implement."
disable-model-invocation: true
---

Implement the ticket the user passes as a path. If they didn't pass one, or the path is ambiguous, ask. State the ticket's title before starting.

The specs and tickets conventions (named in the `AGENTS.md` map) define the plan and review files, statuses, questions and escalation. Follow them exactly. Never merge.

## Process

### 1. Load the ticket

Work on the ticket's branch, which the planning agent created. If the current branch is a different one, stop and report it.

Read the ticket (including answered questions under `## Questions`), the spec its `spec` field links to, the plan its `plan` field links to, and the review file, if any. If the ticket has no plan, stop and report it: the planning agent writes the plan first.

On a later cycle, check the PR for unresolved human comments that are not yet in the review file, and copy each into a human round with a link to it, as the conventions define. Then the open findings in the review file are your work list. Steps already built show as commits in `git log`: don't build them again.

### 2. Build the steps

Call the Skill tool with "tdd". Build the plan's steps in order. For each step, write the tests that prove its behaviour first, as many as it needs, then the code. The plan names the behaviour, the seam and the check; you choose the test names and how to test, following `tdd`: through the public interface at the seam, no tests of private methods, mocks only at system boundaries.

After each step, run its check from the plan and read the output. Then commit the step. If the check fails:

- **The code is wrong:** find the cause and fix it. Never patch the symptom so the check passes.
- **The plan is wrong** (a step contradicts the spec, an interface doesn't match an earlier step, a check cannot work): make the smallest change that satisfies the spec and stays within the ticket's scope, and write it as a ruling under `## Implementation notes` in the plan: `Ruling: <what you changed> (<why>)`. Beyond the ticket's scope, write a question (step 6).

Change an existing test only when the ticket changes the behaviour it tests, and list each such test under `## Implementation notes` with that behaviour. Never change a test to make it pass.

- **Simplicity first.** Write the minimum code the ticket needs. No features beyond the acceptance criteria, no abstractions for single-use code, no configurability nobody asked for, no error handling for impossible cases. If 200 lines could be 50, rewrite them.
- **Surgical changes.** Touch only what the ticket needs. Don't reformat, rename or refactor adjacent code, and match the existing style. Remove imports, variables and functions that your change made unused; leave other dead code alone and list it under `## Implementation notes`.

Every changed line should trace to the ticket or a finding.

### 3. Answer review findings

On a later cycle, check each open finding against the code before you change anything. If it is right, fix it test-first like a step, and every instance when it names a pattern. If it is wrong for this codebase, don't fix it: write the finding ID and your technical reason under `## Review responses` in the plan. Review reads them in its next round.

### 4. Verify

Run the checks the repo's `AGENTS.md` names (build, tests, lint, other check scripts) and read the output: exit code and failure count. Never write or say that a check passes unless you ran it in this session and its output shows it.

If a check fails, fix the cause and run it again. When you run out of attempts as the escalation rules in the conventions define, write a question (step 6).

Before the handoff, confirm with output from this session: every step's check passed, the repo's checks passed, and every change from the plan has a ruling.

### 5. Hand off to review

1. Set the ticket's `status` to `status/agent-review`.
2. Commit the plan and the ticket, and push the branch.
3. On the first handoff, open a draft PR (`gh pr create --draft`) whose body links the ticket and the plan.

### 6. When you are stuck

When the ticket needs a decision you cannot make within its scope (see the escalation rules in the conventions), write the question into the ticket under `## Questions`, set `status/human-answer`, commit and push. Don't guess.
