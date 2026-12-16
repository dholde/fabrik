---
name: tdd
description: Test-driven development. Use when implementing a ticket, or when the user wants to build features or fix bugs test-first, mentions "red-green-refactor", or wants integration tests.
---

# Test-Driven Development

TDD is the red → green loop. This skill is the reference that makes that loop produce tests worth keeping: what a good test is, where tests go, the anti-patterns, and the rules of the loop. Every section applies on every cycle: consult them before and during the loop, not after.

When exploring the codebase, read the glossary named in the `AGENTS.md` map so test names and interface vocabulary match the project's domain language, and respect ADRs in the area you're touching.

## What a good test is

Tests verify behavior through public interfaces, not implementation details. Code can change entirely; tests shouldn't. A good test reads like a specification: "user can checkout with valid cart" tells you exactly what capability exists, and it survives refactors because it doesn't care about internal structure.

See [tests.md](tests.md) for examples and [mocking.md](mocking.md) for mocking guidelines.

## Seams: where tests go

A **seam** is the public boundary you test at: the interface where you observe behavior without reaching inside. Tests live at seams, never against internals.

**Test only at seams written down in the plan.** The planning agent writes the seams under test into the ticket's plan file. No test is written at a seam that isn't in the plan: if a test needs one that is missing, add it to the plan first and note why. Choosing the seams up front decides at which level each behavior is tested. Test every behavior, including its edge cases, at the lowest level that can show it: unit tests are fast and cheap, so they cover each rule and edge case of a module. Higher levels (integration, end-to-end) run fewer, slower tests: the critical user paths, and the edge cases that only appear when parts work together, such as wiring, configuration, data crossing a boundary, or timing. Don't repeat at a higher level what a lower level already shows. The human sees the seams when reviewing the PR. Without a plan (outside the ticket flow), write down the seams under test and confirm them with the user before writing any test.

Ask yourself: "What's the public interface, and which seams should we test?" Give each seam its level (unit, integration, end-to-end) and a one-line note on what it catches and what it misses.

## Anti-patterns

Prefer no new test over a bad test. A bad test is one that mostly tests mocks, encodes current implementation details, depends on timing or unrelated global state, needs expensive infrastructure for a small fix, or would be deleted immediately after proving the fix. If the only test you can write at a seam is a bad one, write none, and record why under `## Implementation notes` in the plan, so review sees it.

- **Implementation-coupled**: mocks internal collaborators, tests private methods, or verifies through a side channel (querying the database instead of using the interface). The tell: the test breaks when you refactor but behavior hasn't changed.
- **Tautological**: the assertion recomputes the expected value the way the code does (`expect(add(a, b)).toBe(a + b)`, a snapshot derived by hand the same way, a constant asserted equal to itself), so it passes by construction and can never disagree with the code. Expected values must come from an independent source of truth: a known-good literal, a worked example, the spec.
- **Horizontal slicing**: writing all tests first, then all implementation. Bulk tests verify _imagined_ behavior: you test the _shape_ of things rather than user-facing behavior, the tests go insensitive to real changes, and you commit to test structure before understanding the implementation. Work in **vertical slices** instead: one test → one implementation → repeat, each test a **tracer bullet** that responds to what the last cycle taught you.

## Rules of the loop

- **Red before green.** Write the failing test first, then only enough code to pass it. Don't anticipate future tests or add speculative features.
- **One slice at a time.** One seam, one test, one minimal implementation per cycle.
- **Refactoring is not part of the loop.** It belongs to the review stage (see the `review` skill), not the red → green implementation cycle.
