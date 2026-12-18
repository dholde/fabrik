---
name: human-review
description: "Walk a human through one ticket's work, feature by feature: how it behaved before, how it behaves now, and how the code changed, with diagrams where they help. Records the human's findings and answers as a human round, and ends with an outcome such as approved, changes-requested or dropped. Use when a ticket is at human-review-pr or human-answer."
disable-model-invocation: true
---

# Human review

Guide a human through one ticket so they can decide what happens to it. The specs and tickets conventions (named in the `AGENTS.md` map) define the human round, the outcomes, the statuses and the merge rule. Follow them exactly.

## 1. Load the ticket

The human passes a ticket path. If they didn't, list the tickets at `human-review-pr` or `human-answer` and ask which one.

Check out the ticket branch and pull. Read the ticket, its spec, its plan and its review file. Get the PR link with `gh pr view --json url`.

Copy each unresolved PR comment on GitHub into a human round, with a link to it.

## 2. Answer questions

At `human-answer`, start with the open `Q<n>` in the ticket and the open findings in the review file. Ask the human one at a time and write each answer under its question.

## 3. Walk through the change

When visual-review is installed and the branch has committed code changes, open the visual tour. visual-review is an optional installed skill (the folder that holds its `SKILL.md` and `vr.mjs`), not a factory skill. Look in the skill folders your tool loaded. `$skill` is that folder. Run `vr` with `node "$skill/vr.mjs"`; if Node is missing or older than 22, use `bun` or `deno run -A` in place of `node`, as visual-review's skill says.

1. Run `node "$skill/vr.mjs" status`. Reuse the tour when it is `current`. If it is missing or `outdated`, read `$skill/review-format.md`, write `.visual-review/<branch>/draft.json` covering `main...HEAD` (Fabrik bookkeeping files in `notReviewed`), and run `node "$skill/vr.mjs" build --base main` until it passes.
2. Run `node "$skill/vr.mjs" serve`, then `node "$skill/vr.mjs" wait`. Answer browser questions with `node "$skill/vr.mjs" answer <id> <file>` (write the answer outside the repo). Do not edit repo files while answering.
3. When `vr wait` prints `review` (Finish review), do not auto-fix the open points. Copy them into the human round as `H<round>.<n>` findings. Edit code only if the human asks in this session, and log that under `changed_in_session`. Stop the server (`node "$skill/vr.mjs" stop`) and go to step 4.

Fall back to the chat walkthrough below when visual-review is not installed, the human prefers chat, or this is `human-answer` with no code diff (for example a question from plan).

Group the change by feature, flow or logical component, never file by file. For each group, briefly:

- **Before:** how it behaved.
- **Now:** how it behaves.
- **How:** what changed in the code to get there.

When a flow, structure or state change is easier to see than to read, draw it with the `archify` skill, if available. Write diagrams outside the repo and never commit them.

After each group, ask the human for findings. Write each one into the human round as `H<round>.<n>`. Change code with the human when they ask, and note it under `changed_in_session`.

## 4. Close

Show the PR link for a final look, then ask the human for one of the outcomes of the ticket's current step. List them with the `factory-flow` skill.

Report that outcome with the `factory-flow` skill, commit the human round, the ticket and any code changes as `Human round <n>: <outcome>` (include a rebuilt `.visual-review/<branch>/review.json` if you wrote one), and push. Post the closing PR comment with a summary and a link to the review file.

For `approved`, merge with `gh pr merge --squash` only when the human says so in this session. Otherwise leave the merge to them on GitHub.
