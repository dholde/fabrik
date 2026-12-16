# Glossary

Domain terms for Fabrik. Use them in specs, tickets and code. Locations and conventions:
see the map in [AGENTS.md](../AGENTS.md).

- **Software factory**: A system that automates the development lifecycle, with human gates at key points.
- **Human gate**: A step that waits for a human decision before work continues (e.g. spec review, PR review).
- **Spec**: A description of a feature (problem, solution, user stories, decisions).
- **Ticket**: One tracer-bullet slice of work, small enough for a single agent session.
- **Plan**: How an agent will implement one ticket (assumptions, files, test seams, threats, steps with checks), written by the planning agent before any code.
- **Ticket branch**: The topic branch of one ticket: holds its code and status changes until the merge.
- **Review round**: One pass of review over a ticket's work, ending in a verdict.
- **Finding**: One problem a review round names, with an ID such as `R2.1`.
- **Human round**: A review round by a human, run through the human-review skill.
- **Review file**: The file that records every review round and human round of one ticket.
- **Handoff comment**: The PR comment that announces a handoff from agent review to a human and links to the review file.
- **Status**: The one `status` value on a spec or ticket: the name of the step it is in, which says who acts next and what they do.
- **Factory definition**: The YAML files that describe the factory's steps, workers, outcomes and transitions.
- **Step**: One unit of the factory flow. A spec or ticket is in exactly one step at a time. Its actor, an agent, a script or a human, does the step's work.
- **Worker**: A configured unit that does a step's work in its own session. It has one entry skill and any number of other skills.
- **Outcome**: What a step reports when it stops: one of the outcomes the step declares, such as `accepted` or `rejected`, each with a one-line description.
- **Transition**: The move to the next step that follows an outcome. Within one outcome, the first target whose guard holds wins.
- **Guard**: A condition on a transition target, computed from the factory definition and the ticket's files, such as the number of rejections since the last human round.
- **Blocked by** (`blocked_by`): The tickets that must be `merged` before a ticket can start.
- **Security flag** (`security`): Marks a ticket whose plan models threats and whose review checks security.
- **Skill**: A reusable instruction set for agents.
- **ADR**: An Architecture Decision Record, which captures one significant decision and its reasons.
