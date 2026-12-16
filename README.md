# Fabrik

Fabrik is a software factory. It automates the software development lifecycle
while keeping humans in control through **human gates**.

## Idea

- **Automated lifecycle.** Planning, implementation, review, testing and release
  run as steps in the factory.
- **Human gates.** Key decisions, such as approving a spec, merging, or
  releasing, wait for a human to approve them.
- **Declarative definition.** You describe the factory (its stages, agents and
  gates) declaratively; Fabrik runs it.

## Status

Early stage: designing the factory's structure and definition format.

## Install into a repo

From the target repo, with Node 22.18 or newer:

```bash
npm install /path/to/fabrik
npx fabrik install
```

`npm install` brings `ajv` and `yaml`, which `factory-flow` imports. `npx fabrik install` copies `factory/` into the repo and copies the factory skills into `.agents/skills/` and `.claude/skills/`. It overwrites `factory/` and those skill folders. Other skills stay. The package is `private`, so this is a local install, not a registry publish.

## Layout

- `factory/`: what the factory uses in a target repo: its definition
  (`factory/factory.yaml`), skills (`factory/skills/`) and conventions
  (`factory/conventions/`).
- `bin/`, `scripts/install-target.ts`: the `fabrik install` command.
- `scripts/`, `tests/`: Fabrik's checks and the tests of the factory's
  scripts.
- `.agents/skills/`, `.claude/skills/`: the skills Fabrik's own agents read,
  including copies of the factory skills.
- `docs/`: Fabrik's glossary, decisions (ADRs), open items and references.

## Inspired by

Fabrik builds on skills and ideas from mattpocock/skills, obra/superpowers,
addyosmani's agent-skills and factory, Warp's oz-for-oss and others. The full
list, with what Fabrik takes from each: [docs/REFERENCES.md](docs/REFERENCES.md).

## License

See [LICENSE](LICENSE).
