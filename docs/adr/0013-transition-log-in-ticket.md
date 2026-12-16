# 0013: Log every transition in the ticket

- Status: accepted
- Date: 2026-12-04

## Context

Guards in the factory definition (ADR 0012) need a ticket's history, for
example how often review rejected the work since the last human round. Only
the review file records rounds today, and only for review.

## Decision

The `factory-flow` script appends every transition to a `history` list in the
ticket's frontmatter: the step, the outcome, the target and the time. Only the
script writes it. Guards count entries in this list.

`status` stays the field that says where a ticket is (ADR 0002). A check
enforces that `status` matches the target of the last `history` entry and that
every entry is a transition the factory definition declares.

When tickets move to GitHub Issues (`docs/OPEN.md`), `history` stays in the
ticket file on the branch. The issue shows only the status as a label.

Rejected:

- Counting rounds in the review file: it covers review only.
- Commit trailers on the ticket branch: the squash merge removes them from
  `main`, and a rebase can change them.
- Deriving `status` from `history`: it changes ADR 0002 and every skill that
  reads `status`.
- Keeping `history` in the issue body or in issue comments: humans can edit
  both, and the guards would depend on the tracker's API.

## Consequences

- Any step and outcome can be counted the same way.
- The history survives the squash merge, so later tools can read it, for
  example to learn from review rounds.
- The ticket holds the current step twice, in `status` and in the last
  `history` entry, so the check must run on every push.
