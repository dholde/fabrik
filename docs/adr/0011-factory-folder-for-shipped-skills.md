# 0011: Keep the factory's skills and conventions in `factory/`

- Status: accepted
- Date: 2026-12-01

## Context

Fabrik's repo held two kinds of skills in `.agents/skills/`: the ones the
factory runs in a target repo (the ticket flow from `to-spec` to `review`) and
the ones only Fabrik's own development uses (`manage-skills`). The ticket flow
also depends on the specs and tickets conventions in `docs/`. Nothing showed
which files a target repo needs. Fabrik's own agents still need the factory
skills, and Claude Code, Codex and Cursor read skills only from
`.claude/skills/` or `.agents/skills/`.

## Decision

The skills and conventions the factory ships live in `factory/`
(`factory/skills/<name>/`, `factory/conventions/`), and that is the only place
they are edited. Fabrik keeps committed copies of the factory skills in
`.agents/skills/` and `.claude/skills/`, refreshed by
`scripts/sync-skills.sh` and checked by `scripts/check-skills.sh`. Fabrik's
`AGENTS.md` points to the conventions in `factory/` directly.

How the files reach a target repo is not decided yet.

## Consequences

- A target repo needs `factory/` and nothing else from Fabrik.
- Each factory skill exists three times in Fabrik; the check fails when a copy
  differs from its source.
- Skills that both Fabrik and a target repo could use (`grilling`,
  `no-ai-slop`, `wizard`, `wait-what`) stay in `.agents/skills/` until it is
  decided whether they ship (`docs/OPEN.md`).
