# 0014: Use the step name as the status

- Status: accepted
- Date: 2026-12-16

## Context

ADR 0003 names statuses `status/<actor>-<action>`, such as
`status/agent-implement`, so that they carry over to GitHub labels unchanged.
ADR 0012 defines the factory as steps, each declaring who does it in a field
named `kind`. The status and the step then name the same thing twice, in two
spellings.

## Decision

- The status of a spec or ticket is the name of its step, without a prefix:
  `status: implement`. The field name already says what the value is.
- Agent and script steps have plain names, such as `plan` or `review`. Human
  steps start with `human-`, such as `human-answer`, so a person sees at a glance
  that a ticket waits for them.
- The step field that says who does a step is `actor`: `agent`, `script` or
  `human`. A check enforces that a step has the `human-` prefix exactly when its
  actor is `human`.
- End statuses say what happened: `spec-approved` for a spec, `merged` for a
  ticket, `cancelled` for both.
- On GitHub, labels get a family prefix. The status label is `status/` plus the
  step name, and the factory adds the prefix when it writes the label.

The names live in the specs and tickets conventions.

Rejected:

- Keeping `status/` in the file: the field name is the family, and the value
  would differ from the step name by a prefix that only labels need.
- An `agent-` prefix: the `actor` field says who does a step. Only the human
  prefix helps people find their work.
- Telling human steps apart by the prefix alone: the factory would depend on a
  naming convention.
- `kind` as the field name: it clashes with the common `kind/` label family on
  GitHub.
- `done` as the end status: it would mean approved for a spec and merged for a
  ticket.
- `approved` as the spec's end status: on GitHub the word means an approved
  pull request review.

## Consequences

- The factory writes the step name into `status` unchanged, and the check
  compares the two directly.
- In prose, a bare step name such as `review` can also mean the skill or the
  review file. Write "the `review` step" where it matters.
- Moving to GitHub Issues needs the label families decided, all with a prefix.
