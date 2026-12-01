# 0009: Apply the security skill at plan and review, set per ticket

- Status: accepted
- Date: 2026-12-01

## Context

Fabrik uses addyosmani's `security-and-hardening` skill. It covers a threat
model before coding, rules while coding, and a checklist after. It is long
(about 18 KB plus 29 KB of references), so loading it in every session costs
tokens on tickets that touch no trust boundary. Splitting it into three skills
would break the verbatim copy that ADR 0001 relies on for updates.

## Decision

The skill stays one copy. A `security` flag on the ticket decides whether it
applies; the human sets it when approving the breakdown in `to-tickets`. For a
flagged ticket, the planning agent loads the skill, writes threats into the
plan and turns each mitigation into a step and each abuse case into a test.
Review loads it again, as a separate agent with a fresh context, and runs a
third axis, Security, against the plan's threats and the checklist. The
implementing agent follows the plan and does not load the skill.

Rejected: loading it in every session, which costs tokens on every ticket; and
letting an agent decide per ticket, which moves a security decision away from
the human.

## Consequences

- A ticket flagged wrongly gets no threat model and no security review. The
  human's breakdown review is the only check on the flag.
- The plan carries the security decisions, so the implementing agent must
  follow its mitigation steps exactly.
- "Ask First" items in the skill become questions to the human.
