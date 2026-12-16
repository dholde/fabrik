# 0012: Define the factory as steps with outcomes and deterministic transitions

- Status: accepted, field `kind` renamed to `actor` by 0014
- Date: 2026-12-04

## Context

The factory flow exists only as prose and a diagram in the ticket convention.
Each skill writes the next status itself, so the flow is spread across the
skills, and a change to the flow means editing several of them. Nothing a
program can read describes the flow.

Several open-source factories publish their definitions as files (see
`docs/REFERENCES.md`). Warp's blueprints come closest: YAML with stages,
workers and gates. But Warp routes with prose `when:` conditions that an LLM
worker evaluates, so routing depends on model judgement, and a count such as
"the second rejection" is unreliable. Attractor, Fabro and Archon route with
checkable conditions instead. Symphony keeps the state in the tracker and its
orchestrator in plain code.

## Decision

The factory is defined in YAML as a state machine:

- A **step** names a **worker**. A worker has one entry skill, which starts
  when the step starts, and any number of other skills it may use.
- Each step declares its `kind`: `agent`, `script` or `human`. Guards and
  checks read this field, never the step's name.
- Each step declares its **outcomes**, each with a one-line description for
  people. An outcome names what happened, such as `rejected` or
  `question-asked`, never where the ticket goes next.
- **Transitions** are a map from outcome to an ordered list of targets. A
  target may have a guard; the first target whose guard holds wins.
- Prose stays in the skills. The definition only references them.
- Every entry skill reports its outcome through one shared skill,
  `factory-flow`, whenever it stops, at the end or early. A script in that
  skill reads the definition, evaluates the guards and writes the next status.
- Limits, such as the number of rejections before a human decides, are values
  in the definition.
- A guard is structured YAML: one function from a small fixed set, such as
  `count` or `previous_step`, with its arguments, compared to a number or a
  limit. Every argument comes from the definition, so the script holds no step
  or outcome names:

  ```yaml
  rejected:
    - to: human-answer
      if: { count: { step: review, outcome: rejected, since: human }, gte: review_rejections }
    - to: implement
  ```

Rejected:

- Prose conditions evaluated by an LLM, as in Warp: routing would depend on
  model judgement.
- A flat list of transitions: it adds an order across outcomes that has no
  meaning.
- Guards as expression strings: they need a parser, and an editor cannot
  change them field by field.
- Outcomes named after their target, such as `to-implement`: a change of
  target in the definition would make the name wrong.
- Recognising human steps by the `human-` name prefix: the script would depend
  on a naming convention.
- Skills writing the next status themselves, as today: the flow stays spread
  across the skills.
- An orchestrator that routes: none exists yet, and routing inside the session
  works with manual runs too. A later orchestrator only dispatches by status.
- Choosing tool, model and effort per worker now: the first version runs every
  session with one default.

## Consequences

- Skills no longer know statuses or targets, only their own outcomes.
- The flow, limits and descriptions can change without touching a skill, for
  example from a later editor.
- The definition needs a schema and a check that rejects duplicate outcome
  keys and undeclared outcomes.
- The script must handle tickets whose step was renamed or removed while they
  were in it.
- A new kind of guard fact needs a new function in the script. Using the
  existing functions with other arguments needs only the definition.
