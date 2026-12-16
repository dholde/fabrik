# Open

Follow-ups that cannot be done yet. Every deferred item goes here, never only
into a conversation. Remove an item in the change that resolves it.

Decide with the factory config:
1. Running ticket creation automatically when a spec reaches `status/approved`,
   and how the breakdown gets approved then (e.g. a `status/human-review-tickets`).
2. Location and branch name of tickets that have no spec (bugs, small changes).
3. Moving specs and tickets to GitHub Issues: re-add the tracker path to
   `to-spec` and `to-tickets`, map statuses to `status/` labels, and add an
   `issue` frontmatter field (issue URL) to specs, tickets, plans and review
   files. Status on the ticket branch (ADR 0006) counts toward this if finding
   waiting tickets across branches gets in the way. The transition log stays
   in the ticket file (ADR 0013).
4. Testing conventions (test levels, what each covers, rough proportions): for
   Fabrik itself, and how a target repo declares its own so the factory follows
   them. Until then, `implement` builds with the `tdd` skill at the seams
   the plan names.
5. Choosing tool, model and effort per worker, for example through reusable
   profiles in the factory definition, and whether the reviewer uses a
   different model than the implementer. Profiles could also hold session
   permissions, a possible home for the merge guard (item 15). Timeouts stay on
   the step, and where a session runs (runner, container) is a separate
   setting. Until then, every session runs with one default tool and model.
6. How the factory skills and conventions in `factory/` reach a target repo:
   an install script, a plugin, or injected at run time. Then decide whether
   Fabrik installs them into itself the same way instead of
   `scripts/sync-skills.sh`, and whether `grilling`, `no-ai-slop`, `wizard`
   and `wait-what` ship too. `human-review` uses `archify` for diagrams when it
   is installed; decide whether it ships.
7. Recording which model the factory ran for each ticket, from the run
   configuration, if model data is ever needed. Commits only name the tool:
   self-reported model names are not reliable.
8. A PR comment such as `@fabrik` that sets the ticket status, so a human does
   not have to commit the status change.
9. An easy way for a human to change a ticket's status outside the
   human-review skill.
10. A later drag-and-drop editor for steps and substeps. The factory definition
    must hold every step and substep as its own item. Whether a step runs as its
    own session or as a subagent of its parent could become a setting of the
    step.
11. Open points of the factory definition (ADRs 0012 and 0013):
    - Run state: what happens when a session crashes or stalls while a ticket
      is in a step.
    - Tickets whose step was renamed or removed while they were in it.
    - Whether the repo checks become their own script step instead of running
      inside `implement`.
    - The first set of guard functions, such as `count` and `previous_step`.
    - Events such as a PR comment or a timeout as outcomes (with item 8).
    - Actions on entering a step, such as the handoff comment or marking the PR
      ready.
    - "Step" also names a step in a plan. Rename the plan's steps, for example
      to "tasks"?
    - Decided on 2026-12-16, to record in a new ADR that replaces ADR 0003,
      with the renames in the convention and the skills:
      - The step name is the status. Agent and script steps have plain names
        (`plan`, `implement`, `review`); only human steps start with `human-`
        (`human-review-pr`, `human-answer`); plus `done` and `cancelled`.
      - `plan` and `implement` end with `question-asked` when they need a
        human decision.
      - `human-answer` ends with `answered`, which returns the ticket to the
        step that asked (guard on the previous step), `changes-requested` or
        `dropped`.
      - `human-review-pr` ends with `approved`, `changes-made`,
        `changes-requested` or `dropped`.
12. Tool permissions per worker as categories such as `read-only`, `edit`,
    `execute` and `web`, as Factory.ai's custom droids declare them. The
    reviewer would then be read-only on the code by a tool boundary, not only by
    its skill. Decide with item 5.
13. Layered factory definitions: a target repo adapts the base definition, for
    example limits or extra steps, but cannot remove a human gate or the merge
    guard that the base sets. Factory.ai's org settings "cannot be weakened
    downstream". Decide with item 6.
14. A high-level picture for big work such as features and refactorings: group
    a spec's tickets into milestones, show progress across them, and validate
    at the end of each milestone, for example by testing the running app, as
    Factory.ai's Missions do. Decide with item 4.

Before the first unattended run:
15. A merge guard for unattended sessions. Options: per-tool rules (Claude Code
    `permissions`, Codex `.codex/rules` with `forbidden`, Cursor
    `beforeShellExecution` hooks, where only `deny` works reliably), or an agent
    token without merge rights. Branch protection stays the hard boundary.
16. A separate GitHub identity (account or App) for agents, so agent and human
    comments have different authors and agent reviews can request changes.

Later improvements:
17. A self-check subagent inside `implement` before the handoff to review, to
    save review rounds.
18. Learning from review files: collect findings that humans overruled or that
    recur, and tune the `review` and `implement` skills from them (as Warp's
    `update-pr-review` does with PR comments).

Revisit:
19. Cursor lists each skill twice because it reads `.agents/skills/` and
    `.claude/skills/`. Drop the `.claude/skills/` copy once Claude Code reads
    `.agents/skills/`.
