#!/usr/bin/env bash
# Refresh the skill copies Fabrik's own agents read (see the manage-skills skill):
# factory/skills/<name>/ -> .agents/skills/<name>/, then .agents/skills/ -> .claude/skills/.
# Usage: bash scripts/sync-skills.sh
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

for src in factory/skills/*/; do
  name=$(basename "$src")
  rm -rf ".agents/skills/$name"
  cp -R "factory/skills/$name" ".agents/skills/$name"
done

rm -rf .claude/skills
cp -R .agents/skills .claude/skills
echo "Skill copies refreshed."
