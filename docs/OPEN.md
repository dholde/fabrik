# Open

Follow-ups that cannot be done yet. Every deferred item goes here, never only
into a conversation. Remove an item in the change that resolves it.

Decide with the factory config:
1. Running ticket creation automatically when a spec reaches `spec-approved`,
   and how the breakdown gets approved then (e.g. a `human-review-tickets`
   step).
2. Location and branch name of tickets that have no spec (bugs, small changes).
3. Moving specs and tickets to GitHub Issues: re-add the tracker path to
   `to-spec` and `to-tickets`, map statuses to `status/` labels (ADR 0014), and add an
   `issue` frontmatter field (issue URL) to specs, tickets, plans and review
   files. Status on the ticket branch (ADR 0006) counts toward this if finding
   waiting tickets across branches gets in the way. The transition log stays
   in the ticket file (ADR 0013). Decide the other label families, all with a
   prefix (such as `kind/`), and what happens to GitHub's default labels.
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
6. How the factory skills, conventions and definition in `factory/` reach a
   target repo, with the Node dependencies of the `factory-flow` script (ADR
   0015). A local trial exists: `npm install --install-links <fabrik checkout>` then
   `npx fabrik install` (see `README.md`). The package stays `private`. Still
   open: publishing it, a plugin or injecting files at run time, whether
   Fabrik installs them into itself this way instead of `scripts/sync-skills.sh`,
   and whether `grilling`, `no-ai-slop`, `wizard` and `wait-what` ship.
   `human-review` uses `archify` for diagrams and `visual-review` for the PR
   tour when they are installed; decide whether they ship.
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
    - Events such as a PR comment or a timeout as outcomes (with item 8).
    - Actions on entering a step, such as the handoff comment or marking the PR
      ready.
    - "Step" also names a step in a plan. Rename the plan's steps, for example
      to "tasks"?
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
19. Once visual-review has been used on emily-utils, split it into a publish
    mode (`draft.json` + `vr build`) and an open/wait mode (`vr serve` +
    `vr wait`), so Fabrik's `review` and `human-review` call those modes
    instead of `vr.mjs` commands.

Revisit:
20. Cursor lists each skill twice because it reads `.agents/skills/` and
    `.claude/skills/`. Drop the `.claude/skills/` copy once Claude Code reads
    `.agents/skills/`.

Visual review, from using it on this branch:
21. Rebuilding a review keeps approvals on the step id. A part whose text
    changed, or a step whose code changed, since it was approved should drop
    its check, or show that it changed. Unchanged steps stay approved. Risks
    are one box, so solving some of them inside an acknowledged list does not
    show which ones went away.
22. The agent chat on the right should collapse, so the page beside it can
    be seen.
23. The agent chat lasts for the whole tour. Asking again opens that same
    chat. Along the side of the chat, mark which step and part each stretch
    of messages is about.
24. A box can be enlarged to focus on it. It moves, animated, to the center
    of the screen, with a margin on every side, not full screen. On the
    overview, the summary is one such box.
25. On a later round, the reviewer can send the review to the agent again.
    After the first send, the overview only shows "Review sent to the agent".
    A rebuilt review that is still fully approved does not bring the button
    back. Changing a part does clear that state.

## Try-out

Notes from using Fabrik on emily-utils. These are not part of the numbered
backlog above. Each item is tagged `[try]`.

- [try] Using Fabrik should be guided. After install, it is not clear how to
  start. The first session is grilling, then `to-spec` (ADR 0004), then the
  human approves the spec, then a new session runs `to-tickets`. Grilling does
  not come with the install (item 6), and nothing tells the person which skill
  to run next.
