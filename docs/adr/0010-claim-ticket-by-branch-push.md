# 0010: Claim a ticket by pushing its branch

- Status: accepted
- Date: 2026-12-01

## Context

Two runs could pick the same ticket at the same time, and nothing named the
ticket branch, so no agent could tell whether a ticket was taken. No skill
checked `blocked_by`. addyosmani/factory claims an issue by pushing a branch
with a fixed name and an empty claim commit: git accepts only the first push
of a new branch, so the second run is rejected. Warp's oz-for-oss names the
branch after the issue in its orchestrator. In both, and in mattpocock's
`implement-spec`, blockers are checked before an agent starts, not inside the
implementing agent.

## Decision

The ticket branch is named after the ticket file. The planning agent, as the
first agent on a ticket, checks `blocked_by` on `main`, creates the branch,
commits an empty claim commit and pushes it without force. A rejected push
means the ticket is taken, and the run stops. Later agents work only on that
branch.

Rejected: a lock in a file on `main`, which needs a commit to `main` per
claim; and a status label alone, which two runs can both read before either
writes.

## Consequences

- The claim needs no orchestrator and no extra state: the remote branch is the
  lock.
- A ticket's current status is on its branch when the branch exists, and on
  `main` otherwise.
- Tickets without a spec have no feature slug yet, so their branch name waits
  for their location (`docs/OPEN.md`).
- Once an orchestrator exists, it can check `blocked_by` before starting the
  planning agent; the check in the skill stays as a guard.
