---
name: human-review
description: "Walk a human through one ticket's work, feature by feature: how it behaved before, how it behaves now, and how the code changed, with diagrams where they help. Records the human's findings and answers as a human round, and ends with a transition: merge, to-review, to-implementation or drop. Use when a ticket is at status/human-review-pr or status/human-answer."
disable-model-invocation: true
---

# Human review

Guide a human through one ticket so they can decide what happens to it. The specs and tickets conventions (named in the `AGENTS.md` map) define the human round, the transitions, the statuses and the merge rule. Follow them exactly.

## 1. Load the ticket

The human passes a ticket path. If they didn't, list the tickets at `status/human-review-pr` or `status/human-answer` and ask which one.

Check out the ticket branch and pull. Read the ticket, its spec, its plan and its review file. Get the PR link with `gh pr view --json url`.

Copy each unresolved PR comment on GitHub into a human round, with a link to it.

## 2. Answer questions

At `status/human-answer`, start with the open `Q<n>` in the ticket and the open findings in the review file. Ask the human one at a time and write each answer under its question.

## 3. Walk through the change

Group the change by feature, flow or logical component, never file by file. For each group, briefly:

- **Before:** how it behaved.
- **Now:** how it behaves.
- **How:** what changed in the code to get there.

When a flow, structure or state change is easier to see than to read, draw it with the `archify` skill, if available. Write diagrams outside the repo and never commit them.

After each group, ask the human for findings. Write each one into the human round as `H<round>.<n>`. Change code with the human when they ask, and note it under `changed_in_session`.

## 4. Close

Show the PR link for a final look, then ask the human for the transition: `merge`, `to-review`, `to-implementation` or `drop`.

Set the status for that transition, commit the human round, the ticket and any code changes as `Human round <n>: <transition>`, and push. Post the closing PR comment with a summary and a link to the review file.

For `merge`, merge with `gh pr merge --squash` only when the human says so in this session. Otherwise leave the merge to them on GitHub.
