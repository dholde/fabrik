---
name: write-plan
description: "Write the plan for one ticket before any code: assumptions, files, test seams, threats when the ticket is security-relevant, and steps with checks. Use when a ticket is at plan."
disable-model-invocation: true
---

# Write a Plan

## Overview

Write the implementation plan for one ticket, for an engineer who has not seen this codebase, this ticket or this session. The implementing agent starts with a fresh context: it has the repository and this plan, nothing else. Assume it writes idiomatic code and good tests in the project's language once it knows the behaviour and how to check it, and that it makes a reasonable choice wherever the plan leaves one open. What it cannot know is what you decided: which files, which public interfaces, which seams, which values from the ticket and spec, and which check proves each behaviour. Document those. Stay at the level of behaviour: test names, test code, mocks and private helpers are the implementing agent's choice, made in the `tdd` loop. DRY. YAGNI.

The ticket path comes from the user. If they didn't pass one, ask.

The specs and tickets conventions (named in the `AGENTS.md` map) define where the plan goes, its frontmatter, statuses, questions and escalation. Follow them exactly. Write no code.

## Claim the Ticket

The specs and tickets conventions define the ticket branch name and how a claim works.

- **On the ticket's branch already** (a later run, for example after a question was answered): continue on it.
- **On `main`:** pull, then check `blocked_by`. If any blocking ticket is not `merged` on `main`, stop and report which one. Otherwise create the ticket branch, add the claim commit, and push it without force. If the push is rejected, another run has claimed the ticket: stop and report it. Never force-push.
- **On any other branch:** stop and report it.

## Read First

Read the ticket (including answered questions under `## Questions`), the spec its `spec` field links to, the glossary, and the ADRs in the area the ticket touches. Explore the code the ticket will change.

## Scope Check

If the ticket does not fit one implementing session, or cannot be built without deciding something the ticket and spec leave open and that changes what gets built, don't plan around it. Write a question into the ticket and report `question-asked` (see When You Are Stuck).

## File Structure

Before writing steps, map out which files will be created or modified and what each one is responsible for. This is where decomposition decisions get locked in.

- Design units with clear boundaries and well-defined interfaces. Each file should have one clear responsibility.
- You reason best about code you can hold in context at once, and your edits are more reliable when files are focused. Prefer smaller, focused files over large ones that do too much.
- Files that change together should live together. Split by responsibility, not by technical layer.
- In existing codebases, follow established patterns. If the codebase uses large files, don't unilaterally restructure - but if a file you're modifying has grown unwieldy, including a split in the plan is reasonable.

## Security

When the ticket's frontmatter has `security: true`, call the Skill tool with "security-and-hardening" and follow its Threat Model First process. Write the result into `## Threats`: the trust boundaries the ticket crosses, the assets at stake, and the abuse cases. Each mitigation becomes a step, and each abuse case becomes a behaviour with a check at a seam. When the ticket has `security: false`, leave the section out.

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

## Seams

<The seams under test, as the `tdd` skill describes them: each with its level and a one-line note on what it catches and what it misses.>

## Threats

<Only when the ticket has `security: true`.>

## Steps

1. <behaviour, with the spec's exact values> → verify: <command or observable result that proves it>
2. ...
```

Write for a reader who never saw this session. Name files by repository-relative path, name functions and modules exactly, and define any term the glossary doesn't. Do not point to the conversation or to outside documents for knowledge the steps need: put it in the plan.

## Step Granularity

**Each step is one behaviour with a checkable result.** The implementing agent builds it with the `tdd` loop, writing as many tests as the behaviour needs, so the plan doesn't list the red-green moves or the tests. A step that needs no test (configuration, docs) names only its check.

## What a Step Contains

A step is done when the implementer can write exactly one reasonable thing
from it. That is the whole requirement: unambiguous, not complete. A step
carries what makes it unambiguous and nothing more:

- **The behaviour:** what works after the step, at a seam from `## Seams`,
  with the specific values the ticket and spec pin.
- **The interface:** the file and the public name it goes through, named
  exactly when other steps rely on it. No bodies, no private helpers. A body
  appears only for an algorithm the behaviour does not determine, or for exact
  copy the spec fixes.
- **The check:** the command to run or the result to observe, and what means
  it passed.

A plan is the set of decisions the implementer cannot make alone. A plan
longer than the code it describes has written the code instead. Lines that
decide nothing ("TBD", "handle edge cases", "add appropriate validation",
"write tests for the above", an interface no step defines) are the
opposite failure, and the self-review catches both.

## Self-Review

After writing the complete plan, look at the ticket and spec with fresh eyes and check the plan against them. This is a checklist you run yourself — not a subagent dispatch.

**1. Acceptance criteria coverage:** For each acceptance criterion in the ticket, can you point to a step that implements it and a step that verifies it? Add any missing step.

**2. Step scan:** Every step must let the implementer write exactly one reasonable thing, and no step may carry more than that: a line that decides nothing is a gap, and test code or a function body is a transcript. Fix both.

**3. Name consistency:** Do the interface and type names you used in later steps match what you defined in earlier steps? A function called `clearLayers()` in step 3 but `clearFullLayers()` in step 7 is a bug.

**4. Threats:** When the ticket has `security: true`, does every threat have a mitigation step and every abuse case a behaviour with a check?

**5. Proportion:** A plan several times longer than the ticket and the code it describes is a transcript of the program, not a plan. If code blocks are most of the document, replace them with behaviours and checks, and check that each step is still unambiguous.

If you find issues, fix them inline. No need to re-review — just fix and move on.

## Hand Off

Report the outcome `planned` with the `factory-flow` skill. Commit the plan and the ticket, and push the branch.

## When You Are Stuck

Write the question into the ticket under `## Questions`, report the outcome `question-asked` with the `factory-flow` skill, commit and push. Don't guess.
