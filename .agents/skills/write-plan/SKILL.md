---
name: write-plan
description: "Write the plan for one ticket before any code: assumptions, files, test seams, threats when the ticket is security-relevant, and steps with checks. Use when a ticket is at status/agent-plan."
disable-model-invocation: true
---

# Write a Plan

## Overview

Write the implementation plan for one ticket, for an engineer who has not seen this codebase, this ticket or this session. The implementing agent starts with a fresh context: it has the repository and this plan, nothing else. Assume it writes idiomatic code in the project's language once it knows the exact interface and the exact test, and that it makes a reasonable choice wherever the plan leaves one open. What it cannot know is what you decided: which files, which names and signatures, which values from the ticket and spec, which tests prove each step. Document those. DRY. YAGNI. TDD.

The ticket path comes from the user. If they didn't pass one, ask. Work on the current branch; if it is `main`, stop and report it.

The specs and tickets conventions (named in the `AGENTS.md` map) define where the plan goes, its frontmatter, statuses, questions and escalation. Follow them exactly. Write no code.

## Read First

Read the ticket (including answered questions under `## Questions`), the spec its `spec` field links to, the glossary, and the ADRs in the area the ticket touches. Explore the code the ticket will change.

## Scope Check

If the ticket does not fit one implementing session, or cannot be built without deciding something the ticket and spec leave open and that changes what gets built, don't plan around it. Write a question into the ticket and set `status/human-answer` (see When You Are Stuck).

## File Structure

Before writing steps, map out which files will be created or modified and what each one is responsible for. This is where decomposition decisions get locked in.

- Design units with clear boundaries and well-defined interfaces. Each file should have one clear responsibility.
- You reason best about code you can hold in context at once, and your edits are more reliable when files are focused. Prefer smaller, focused files over large ones that do too much.
- Files that change together should live together. Split by responsibility, not by technical layer.
- In existing codebases, follow established patterns. If the codebase uses large files, don't unilaterally restructure - but if a file you're modifying has grown unwieldy, including a split in the plan is reasonable.

## Security

When the ticket's frontmatter has `security: true`, call the Skill tool with "security-and-hardening" and follow its Threat Model First process. Write the result into `## Threats`: the trust boundaries the ticket crosses, the assets at stake, and the abuse cases. Each mitigation becomes a step, and each abuse case becomes a test at a seam. When the ticket has `security: false`, leave the section out.

## Plan Document

Write the plan to the plan location the conventions define, and set the ticket's `plan` field to it. Use this template:

```markdown
---
ticket: <relative link to the ticket>
---

# Plan: <NN> <ticket title>

**Goal:** <one sentence: what works after this ticket that didn't before>

## Assumptions

<Every assumption you make where the ticket or spec is silent, one line each.>

## Files

- Create: `exact/path/to/file.py`: <responsibility>
- Modify: `exact/path/to/existing.py`: <what changes>
- Test: `tests/exact/path/to/test.py`

## Seams

<The seams under test, as the `tdd` skill describes them: each with a one-line note on what it catches and what it misses.>

## Threats

<Only when the ticket has `security: true`.>

## Steps

1. <behaviour>: test `<test name>` → verify: <command, and the output that means it passed>
2. ...
```

Write for a reader who never saw this session. Name files by repository-relative path, name functions and modules exactly, and define any term the glossary doesn't. Do not point to the conversation or to outside documents for knowledge the steps need: put it in the plan.

## Step Granularity

**Each step is one behaviour with a checkable result.** The implementing agent builds it with the `tdd` loop (failing test, minimal code, passing test), so the plan doesn't list those moves as separate steps. A step that needs no test (configuration, docs) names only its check.

## What a Step Contains

A step is done when the implementer can write exactly one reasonable thing
from it. That is the whole requirement: unambiguous, not complete. A step
carries what makes it unambiguous and nothing more:

- **The test:** its name and its assertions, as code, with the spec's exact
  values in them.
- **The code:** the exact signature (name, parameters, return type), the
  file it lives in, and the specific values the spec pins. The implementer
  writes the body. A body appears only for an algorithm the signature and
  tests do not determine, or for exact copy the spec fixes.
- **The check:** the command to run and the output that means it passed.

A plan is the set of decisions the implementer cannot make alone. A plan
longer than the code it describes has written the code instead. Lines that
decide nothing ("TBD", "handle edge cases", "add appropriate validation",
"write tests for the above", a type or function no step defines) are the
opposite failure, and the self-review catches both.

## Self-Review

After writing the complete plan, look at the ticket and spec with fresh eyes and check the plan against them. This is a checklist you run yourself — not a subagent dispatch.

**1. Acceptance criteria coverage:** For each acceptance criterion in the ticket, can you point to a step that implements it and a step that verifies it? Add any missing step.

**2. Step scan:** Every step must let the implementer write exactly one reasonable thing, and no step may carry more than that: a line that decides nothing is a gap, a function body the signature and tests already determine is a transcript. Fix both.

**3. Type consistency:** Do the types, method signatures, and property names you used in later steps match what you defined in earlier steps? A function called `clearLayers()` in step 3 but `clearFullLayers()` in step 7 is a bug.

**4. Threats:** When the ticket has `security: true`, does every threat have a mitigation step and every abuse case a test?

**5. Proportion:** A plan several times longer than the ticket and the code it describes is a transcript of the program, not a plan. If code blocks are most of the document, replace bodies with signatures, test names and assertions, and check that each step is still unambiguous.

If you find issues, fix them inline. No need to re-review — just fix and move on.

## Hand Off

Set the ticket's `status` to `status/agent-implement`. Commit the plan and the ticket, and push the branch.

## When You Are Stuck

Write the question into the ticket under `## Questions`, set `status/human-answer`, commit and push. Don't guess.
