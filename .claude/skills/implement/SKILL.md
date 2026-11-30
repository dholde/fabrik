---
name: implement
description: "Implement one ticket on its ticket branch: write the plan, build it test-first, verify, and hand off to review. Use when a ticket is at status/agent-implement."
disable-model-invocation: true
---

Implement the ticket the user passes as a path. If they didn't pass one, or the path is ambiguous, ask. State the ticket's title before starting.

The specs and tickets conventions (named in the `AGENTS.md` map) define the plan and review files, statuses, questions and escalation. Follow them exactly. Never merge.

## Process

### 1. Load the ticket

Work on the current branch. If it is `main`, stop and report it.

Read the ticket (including answered questions under `## Questions`), the spec its `spec` field links to, the plan and the review file, if they exist. On a later cycle, the open findings in the review file are your work list.

### 2. Write the plan

On the first cycle, write the plan file at the location the conventions define, and set the ticket's `plan` field to it. It has these sections:

- `## Assumptions`: every assumption you make where the ticket or spec is silent, one line each. If an assumption changes what gets built, don't assume: write a question instead (step 7).
- `## Seams`: the seams under test and what each catches, as the `tdd` skill asks.
- `## Steps`: numbered, each with the check that proves it: `1. <step> → verify: <check>`.

On a later cycle, add steps for the open findings.

### 3. Build

Call the Skill tool with "tdd" and build the steps at the seams in the plan.

- **Simplicity first.** Write the minimum code the ticket needs. No features beyond the acceptance criteria, no abstractions for single-use code, no configurability nobody asked for, no error handling for impossible cases. If 200 lines could be 50, rewrite them.
- **Surgical changes.** Touch only what the ticket needs. Don't reformat, rename or refactor adjacent code, and match the existing style. Remove imports, variables and functions that your change made unused; leave other dead code alone and mention it in the plan.

Every changed line should trace to the ticket or a finding.

### 4. Answer review findings

On a later cycle, check each open finding against the code before you change anything. If it is right, fix it, and every instance when it names a pattern. If it is wrong for this codebase, don't fix it: write the finding ID and your technical reason under `## Review responses` in the plan. Review reads them in its next round.

### 5. Verify

Run the checks `AGENTS.md` names (build, tests, lint, `scripts/check-all.sh`) and read the output: exit code and failure count. Never write or say that a check passes unless you ran it in this session and its output shows it.

If a check fails, fix the cause and run it again. When you run out of attempts as the escalation rules in the conventions define, write a question (step 7).

### 6. Hand off to review

1. Set the ticket's `status` to `status/agent-review`.
2. Commit the code, the plan and the ticket, and push the branch.
3. On the first handoff, open a draft PR (`gh pr create --draft`) whose body links the ticket and the plan.

### 7. When you are stuck

When the ticket needs a decision you cannot make within its scope (see the escalation rules in the conventions), write the question into the ticket under `## Questions`, set `status/human-answer`, commit and push. Don't guess.
