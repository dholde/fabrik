---
name: review
description: "Review one ticket's work on its ticket branch along two axes, Standards (does the code follow this repo's documented standards?) and Spec (does it do what the ticket and spec asked?), plus Security when the ticket has `security: true`. Runs the axes in parallel sub-agents and writes the result as a review round into the ticket's review file. Use when a ticket is at review."
---

Review one ticket's work on its ticket branch along two axes:

- **Standards**: does the code conform to this repo's documented coding standards?
- **Spec**: does the code faithfully implement the ticket and its spec?

When the ticket's frontmatter has `security: true`, a third axis runs too:

- **Security**: does the code carry out the plan's threat mitigations, and does it pass the security checklist?

The axes run as **parallel sub-agents** so they don't pollute each other's context, then this skill aggregates their findings into one review round. Start every sub-agent with a fresh context window. If you cannot start sub-agents, run the axes one after the other and keep their notes apart.

The specs and tickets conventions (named in the `AGENTS.md` map) define the review file, the round format, finding IDs, statuses and the handoff comment. Follow them exactly.

Review is read-only on the code. You write only the review file, the ticket's frontmatter, and `.visual-review/` when this skill publishes a visual review. Never merge.

## Process

### 1. Load the ticket

The user passes a ticket path. If they didn't, ask for it.

Read the ticket, the spec its `spec` field links to (none for a ticket without a spec), the plan its `plan` field links to, and the review file its `review` field links to, if any.

### 2. Pin the fixed point

The fixed point is the last commit on the ticket branch whose subject starts with `Review round`: `git log main..HEAD --grep='^Review round' -n 1 --format=%H`. Search only `main..HEAD`, so a round commit from another ticket never counts. If there is none, this is the first round, and the fixed point is `main`.

Capture the diff command once: `git diff <fixed-point>...HEAD -- . ':(exclude).visual-review'` (three-dot, so the comparison is against the merge-base). Also note the list of commits via `git log <fixed-point>..HEAD --oneline`. Reviewers also read the code that the diff touches, not only the changed lines.

Before going further, confirm the fixed point resolves (`git rev-parse <fixed-point>`) and the diff is non-empty. If the diff is empty, stop and report it: there is nothing new to review.

Run the checks the repo's `AGENTS.md` names (build, tests, lint, other check scripts) and read the output. Each failing check is a must-fix finding.

### 3. Check previous findings

From the review file, list every finding, agent or human, that was open after the last round. Check each against the current code: `fixed` or `open`, with a short reason when still open. When the plan's `## Review responses` disputes a finding, judge the reason: `withdrawn` with your reason if it holds, `open` otherwise. Never re-raise a finding that is already resolved.

### 4. Identify the standards sources

The standards sources are `AGENTS.md` and every file its map names (conventions, ADRs, glossary). When `CODING_STANDARDS.md` or `CONTRIBUTING.md` exists, it must be on the list too.

On top of whatever the repo documents, the Standards axis always carries the **smell baseline** below: a fixed set of Fowler code smells (_Refactoring_, ch.3) that applies even when a repo documents nothing. Two rules bind it:

- **The repo overrides.** A documented repo standard always wins; where it endorses something the baseline would flag, suppress the smell.
- **Always a judgement call.** Each smell is a labelled heuristic ("possible Feature Envy"), never a hard violation. Like any standard here, skip anything tooling already enforces.

Each smell reads *what it is* → *how to fix*; match it against the diff:

- **Mysterious Name**: a function, variable, or type whose name doesn't reveal what it does or holds. → rename it; if no honest name comes, the design's murky.
- **Duplicated Code**: the same logic shape appears in more than one hunk or file in the change. → extract the shared shape, call it from both.
- **Feature Envy**: a method that reaches into another object's data more than its own. → move the method onto the data it envies.
- **Data Clumps**: the same few fields or params keep travelling together (a type wanting to be born). → bundle them into one type, pass that.
- **Primitive Obsession**: a primitive or string standing in for a domain concept that deserves its own type. → give the concept its own small type.
- **Repeated Switches**: the same `switch`/`if`-cascade on the same type recurs across the change. → replace with polymorphism, or one map both sites share.
- **Shotgun Surgery**: one logical change forces scattered edits across many files in the diff. → gather what changes together into one module.
- **Divergent Change**: one file or module is edited for several unrelated reasons. → split so each module changes for one reason.
- **Speculative Generality**: abstraction, parameters, or hooks added for needs the spec doesn't have. → delete it; inline back until a real need shows.
- **Message Chains**: long `a.b().c().d()` navigation the caller shouldn't depend on. → hide the walk behind one method on the first object.
- **Middle Man**: a class or function that mostly just delegates onward. → cut it, call the real target direct.
- **Refused Bequest**: a subclass or implementer that ignores or overrides most of what it inherits. → drop the inheritance, use composition.

### 5. Spawn the sub-agents in parallel

Issue all sub-agent calls together, in the foreground, and aggregate the reports they return.

**Standards sub-agent prompt** should include:

- The full diff command and commit list.
- The list of standards-source files you found in step 4, **plus the smell baseline from step 4** pasted in full (the sub-agent has no other access to it).
- The brief: "Report, per file/hunk where relevant, (a) every place the diff violates a documented standard: cite the standard (file + the rule); and (b) any baseline smell you spot: name it and quote the hunk. Distinguish hard violations from judgement calls: documented-standard breaches can be hard, but baseline smells are always judgement calls, and a documented repo standard overrides the baseline. Skip anything tooling enforces. Under 400 words."

**Spec sub-agent prompt** should include:

- The diff command and commit list.
- The paths of the ticket, the spec (if any) and the plan (including its `## Threats`, if any).
- The brief: "Report: (a) acceptance criteria or spec requirements that are missing or partial; (b) behaviour in the diff that wasn't asked for (scope creep); (c) requirements that look implemented but where the implementation looks wrong; (d) edits the ticket doesn't need: reformatting, renames or refactors of code the ticket doesn't touch, removed code the change didn't make unused; (e) changed existing tests not listed under the plan's `## Implementation notes`, or listed without a behaviour the ticket changes, and rulings there the spec doesn't support. Quote the ticket or spec line for each finding. Under 400 words."

**Security sub-agent prompt**, only when the ticket has `security: true`:

- The diff command and commit list.
- The path of the plan, for its `## Threats`.
- The paths of the `security-and-hardening` skill's Review Checklist (`references/shared/security-checklist.md`) and its Red Flags and Verification sections.
- The brief: "Run the commands from the checklist and Verification that apply to the diff: always the secret scan from Pre-Commit Checks, run on the review diff instead of `--cached`, and the package manager's native audit when dependencies changed. Read-only commands only. Report: (a) threats in the plan whose mitigation is missing or wrong in the diff; (b) abuse cases in the plan without a test; (c) red flags and checklist items the diff fails that the plan missed; (d) every command that failed or found something, with its output. Cite the threat, checklist item or red flag for each finding, and quote the hunk. Under 400 words."

### 6. Decide the verdict

Turn the sub-agent reports into findings. A finding goes into `must_fix` only when the work should not merge without the fix: every failing check, every hard violation, every Spec and Security finding, and the judgement calls you would block on. Drop the rest. Give each finding a file and line, and say when it is one of a pattern so every instance gets fixed.

The verdict is `rejected` if any new finding exists or any previous finding is still open. Otherwise it is `accepted`.

### 7. Write the round

Append the round to the review file in the format the conventions define: the round number, `verdict`, `previous` (from step 3) and `must_fix`. On the first round, create the review file with its frontmatter and set the ticket's `review` field to it.

Report the verdict as the outcome (`accepted` or `rejected`) with the `factory-flow` skill. It prints the next status: a rejection goes back to `implement`, or to `human-answer` once review has rejected often enough since the last human round.

Commit the review file and the ticket together with the message `Review round <n>: <verdict>`.

### 8. Publish a visual review

Do this step only when `factory-flow` printed `human-review-pr` or `human-answer` and the visual-review skill is installed. Skip it if visual-review is missing, or if `main...HEAD` has no committed code besides the ticket, the plan, the review file and `.visual-review/`. The review file still stands.

visual-review is an optional installed skill (the folder that holds its `SKILL.md` and `vr.mjs`), not a factory skill. Look in the skill folders your tool loaded. `$skill` is that folder.

Read `$skill/review-format.md` and write `.visual-review/<branch>/draft.json` covering the full branch (`main...HEAD`). Put Fabrik bookkeeping files (the ticket, the plan, the review file) in `notReviewed` with a short reason, so the tour covers the code and `vr build`'s file-coverage check passes. Put open `must_fix` findings (at `human-answer`) and notable judgement calls into `risks`.

Run `node "$skill/vr.mjs" build --base main`. If Node is missing or older than 22, use `bun` or `deno run -A` in place of `node`, as visual-review's skill says. Fix the draft until `vr build` passes. Do not run `vr serve` or `vr wait`.

Commit `.visual-review/<branch>/review.json` and `.visual-review/.gitignore` as `Add visual review for round <n>`. If you cannot run `vr`, skip this step.

### 9. Hand off

Push the branch. Then act on the next status that `factory-flow` printed:

- `human-review-pr`: mark the draft PR ready (`gh pr ready`) and post the handoff comment the conventions define.
- `human-answer`: post the handoff comment.
- `implement`: no PR comment. The implementing agent reads the review file.

End with a one-line summary in chat: the verdict, the number of findings per axis, and the new status.

## Why separate axes

A change can pass one axis and fail another:

- Code that follows every standard but implements the wrong thing → **Standards pass, Spec fail.**
- Code that does exactly what the issue asked but breaks the project's conventions → **Spec pass, Standards fail.**

Reporting them separately stops one axis from masking another. Security gets its own axis for the same reason.
