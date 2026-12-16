# 0015: Keep the factory definition in `factory/` and run its scripts with Node

- Status: accepted
- Date: 2026-12-16

## Context

ADR 0012 defines the factory in YAML and routes with a script in the
`factory-flow` skill. The file needs a place, and the script a language. Fabrik
had no stack: its checks are bash scripts. The script parses and writes YAML,
checks the definition against a schema and evaluates guards, and it has to run
in target repos of any language.

## Decision

- The definition is `factory/factory.yaml`, next to the skills and conventions
  it refers to (ADR 0011). Its JSON Schema sits next to it. How both reach a
  target repo is open (`docs/OPEN.md`).
- The `factory-flow` script and the checks are TypeScript that Node runs
  directly, without a build step. `yaml` reads and writes YAML, keeping
  comments and key order. `ajv` checks the schema. `tsc` only type-checks.
- The first guard functions are `count` and `previous_step`, compared with
  `gte`. Every other function waits until a step needs it.

Rejected:

- `.fabrik/` for the definition and the factory's skills: in Fabrik these files
  are the product's source. `.fabrik/` stays free for the installed copy in a
  target repo.
- Python: installed almost everywhere, but skills are commonly shipped as npm
  packages, and a later editor for the definition would likely be TypeScript.
- Bash with `yq`: two incompatible tools share the name, and guards in bash are
  hard to read and test.
- TypeScript with a build step: one more tool, and compiled files to keep in
  sync.

## Consequences

- Fabrik needs Node 22.18 or newer and `npm ci` before its checks run.
- TypeScript code uses only syntax Node can strip, such as no `enum`.
- Until the factory content is packaged, a target repo needs the same
  dependencies to run the script.
