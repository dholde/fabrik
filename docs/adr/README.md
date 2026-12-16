# Architecture Decision Records

Each ADR records one significant decision, its reasons and its consequences.

One file per decision: `<NNNN>-<slug>.md`, numbered from `0001`.

- Write one only for decisions that are hard to reverse, cross-cutting, or
  likely to be questioned later. Feature-level decisions belong in the spec.
- An ADR records the decision and its reasons. Exact conventions (paths,
  formats, names) live only in the files the `AGENTS.md` map names.
- An ADR may be edited until it is merged into `main`. After that, never
  rewrite it: only its status may change, to point at the ADR that supersedes
  it.
- Add every ADR to the index below.

| ADR | Title | Status |
|-----|-------|--------|
| [0001](0001-copy-skills-verbatim-then-adapt.md) | Copy skills verbatim, then adapt | accepted |
| [0002](0002-store-status-in-repo-files.md) | Store spec and ticket status in repo files | accepted |
| [0003](0003-status-naming.md) | Name statuses `status/<actor>-<action>` | superseded by 0014 |
| [0004](0004-split-spec-and-ticket-creation.md) | Split spec and ticket creation | accepted |
| [0005](0005-review-as-separate-agent.md) | Run review as a separate agent started by its status | accepted |
| [0006](0006-status-on-ticket-branch.md) | Commit ticket status on the ticket branch | accepted |
| [0007](0007-review-findings-in-review-file.md) | Keep review findings in a review file | accepted |
| [0008](0008-plan-as-separate-agent.md) | Write the plan in a separate agent step | accepted |
| [0009](0009-security-at-plan-and-review.md) | Apply the security skill at plan and review, set per ticket | accepted |
| [0010](0010-claim-ticket-by-branch-push.md) | Claim a ticket by pushing its branch | accepted |
| [0011](0011-factory-folder-for-shipped-skills.md) | Keep the factory's skills and conventions in `factory/` | accepted |
| [0012](0012-factory-definition-as-state-machine.md) | Define the factory as steps with outcomes and deterministic transitions | accepted, field `kind` renamed to `actor` by 0014 |
| [0013](0013-transition-log-in-ticket.md) | Log every transition in the ticket | accepted |
| [0014](0014-step-names-as-status.md) | Use the step name as the status | accepted |
| [0015](0015-factory-definition-file-and-node.md) | Keep the factory definition in `factory/` and run its scripts with Node | accepted |
