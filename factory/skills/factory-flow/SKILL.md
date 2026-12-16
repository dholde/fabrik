---
name: factory-flow
description: "Report the outcome of a factory step and move the spec or ticket to its next status, as the factory definition routes it. Use when a factory step stops, at its end or early, and whenever you would otherwise set a spec's or ticket's status yourself."
---

# Factory flow

Every step of the factory ends with an outcome. This skill turns that outcome into the next status. Its script reads the factory definition (`factory/factory.yaml`), checks the guards, writes the new `status` and appends the transition to the `history` in the file's frontmatter. Never edit `status` or `history` by hand.

Run the script with Node from this skill's folder, from anywhere inside the repository.

## 1. Pick the outcome

List the outcomes of the file's current step, each with what it means:

```bash
node <this skill's folder>/scripts/flow.ts outcomes <spec or ticket file>
```

Pick the one that says what happened. If none fits, stop and tell the human; don't pick the closest.

## 2. Report it

```bash
node <this skill's folder>/scripts/flow.ts route <spec or ticket file> <outcome>
```

The script prints `<step> -> <outcome> -> <next step>` and changes only the file's frontmatter. Commit the file with the rest of the step's work, as the step's skill says.

If the script fails, report its message and stop. It fails when the outcome is not one of the step's outcomes, when `status` and `history` disagree, or when no target's guard holds.
