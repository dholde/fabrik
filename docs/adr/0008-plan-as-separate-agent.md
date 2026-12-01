# 0008: Write the plan in a separate agent step

- Status: accepted
- Date: 2026-12-01

## Context

The implementing agent wrote the plan and the code in one session. Its
exploration filled the context before the first line of code. Sources we read
favour a separate planning step with a fresh context and a written handoff:
Anthropic's "Harness design for long-running application development" (planning,
implementation and evaluation agents with context resets) and "Effective context
engineering for AI agents", and OpenAI's ExecPlans for Codex (a self-contained
plan that a stateless agent can implement). An empirical study of harness design
for coding agents measures planning and context management as separate
factors. None of them shows that a context reset always helps: the quality of
the handoff and the size of the task matter.

## Decision

Planning is its own step. `status/agent-plan` starts a planning agent with a
fresh context. It writes the plan for a reader that never saw its session, then
sets `status/agent-implement`. The implementing agent starts fresh and builds
from the plan. No human gate sits between the two: the plan is easy to redo,
the planning agent asks a question when the ticket leaves a decision open, and
the human sees the plan in the PR.

Rejected: plan and code in one session. It saves one session and one handoff,
but the implementing context carries all the exploration, and no step exists
where a security skill can shape the work before code is written.

## Consequences

- Each ticket runs one more session. Small tickets pay for a handoff they may
  not need.
- The plan must be self-contained. A weak plan turns into guesses in the
  implementing session, so the plan's self-review matters.
- The planning and implementing steps can run in different tools or models.
- The human-review skill has no exit back to planning. When a plan is wrong,
  the human's answer carries the correction, and the implementing agent works
  from it.
