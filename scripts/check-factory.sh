#!/usr/bin/env bash
# Factory checks. Run all: bash scripts/check-factory.sh
# Run one:                bash scripts/check-factory.sh <check>
# Needs the dependencies: npm ci
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"

# The factory definition matches its schema and refers only to things that
# exist, and every spec's and ticket's status agrees with its history.
check_definition() {
  node factory/skills/factory-flow/scripts/flow.ts check
}

# The flow diagram in the specs and tickets conventions matches the definition.
check_diagram() {
  node factory/skills/factory-flow/scripts/flow.ts diagram factory/conventions/specs-and-tickets.md --check
}

# The TypeScript code type-checks.
check_types() {
  npx --no-install tsc --noEmit
}

# The tests pass.
check_tests() {
  npm test --silent
}

CHECKS=(definition diagram types tests)

run() {
  local fail=0 c
  for c in "$@"; do
    if ! declare -F "check_$c" >/dev/null; then echo "Unknown check: $c (known: ${CHECKS[*]})"; fail=1; continue; fi
    "check_$c" || fail=1
  done
  return "$fail"
}
if [ ! -d node_modules ]; then echo "FAIL: dependencies missing. Run: npm ci"; exit 1; fi
if [ $# -gt 0 ]; then run "$@"; else run "${CHECKS[@]}" && echo "Factory checks passed."; fi
