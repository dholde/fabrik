import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import YAML from "yaml";
import {
  applyTransition,
  checkDefinition,
  checkItem,
  diagram,
  loadDefinition,
  readFrontmatter,
  replaceDiagram,
  route,
} from "../factory/skills/factory-flow/scripts/lib.ts";
import type { Definition, HistoryEntry } from "../factory/skills/factory-flow/scripts/lib.ts";

const PATH = join(import.meta.dirname, "..", "factory", "factory.yaml");

function shipped(): Definition {
  const { definition, errors } = loadDefinition(PATH);
  assert.deepEqual(errors, []);
  assert.ok(definition);
  return structuredClone(definition);
}

const at = "2026-12-16T10:00:00Z";
const entry = (step: string, outcome: string, to: string): HistoryEntry => ({ step, outcome, to, at });

describe("the shipped definition", () => {
  test("loads without errors", () => {
    shipped();
  });
});

describe("route", () => {
  const def = shipped();

  test("follows an outcome without a guard", () => {
    assert.equal(route(def, "plan", [], "planned"), "implement");
  });

  test("sends a first rejection back to implement", () => {
    const history = [entry("plan", "planned", "implement"), entry("implement", "implemented", "review")];
    assert.equal(route(def, "review", history, "rejected"), "implement");
  });

  test("sends the second rejection since the last human round to human-answer", () => {
    const history = [
      entry("plan", "planned", "implement"),
      entry("implement", "implemented", "review"),
      entry("review", "rejected", "implement"),
      entry("implement", "implemented", "review"),
    ];
    assert.equal(route(def, "review", history, "rejected"), "human-answer");
  });

  test("counts rejections only since the last human step", () => {
    const history = [
      entry("implement", "implemented", "review"),
      entry("review", "rejected", "implement"),
      entry("implement", "implemented", "review"),
      entry("review", "rejected", "human-answer"),
      entry("human-answer", "changes-requested", "implement"),
      entry("implement", "implemented", "review"),
    ];
    assert.equal(route(def, "review", history, "rejected"), "implement");
  });

  test("returns an answered question to the step that asked", () => {
    assert.equal(route(def, "human-answer", [entry("plan", "question-asked", "human-answer")], "answered"), "plan");
    assert.equal(
      route(def, "human-answer", [entry("implement", "question-asked", "human-answer")], "answered"),
      "implement",
    );
  });

  test("rejects an outcome the step does not declare", () => {
    assert.throws(() => route(def, "plan", [], "accepted"), /not an outcome of 'plan'/);
  });

  test("rejects a status that does not match the history", () => {
    assert.throws(() => route(def, "review", [entry("plan", "planned", "implement")], "accepted"), /does not match/);
  });

  test("fails when no guard holds", () => {
    assert.throws(() => route(def, "human-answer", [], "answered"), /no target/);
  });
});

describe("checkDefinition", () => {
  test("finds a human step without the human- prefix and the reverse", () => {
    const def = shipped();
    def.steps["answer"] = def.steps["human-answer"];
    const plan = def.steps["plan"];
    assert.ok(!("end" in plan));
    plan.actor = "human";
    const errors = checkDefinition(def, PATH).join("\n");
    assert.match(errors, /steps\.answer: actor is 'human'/);
    assert.match(errors, /steps\.plan: actor is 'human'/);
  });

  test("finds unknown targets, missing transitions and unknown limits", () => {
    const def = shipped();
    const review = def.steps["review"];
    assert.ok(!("end" in review));
    review.outcomes["skipped"] = "Not reviewed.";
    review.transitions["accepted"] = [{ to: "nowhere" }];
    def.limits = {};
    const errors = checkDefinition(def, PATH).join("\n");
    assert.match(errors, /no transition for outcome 'skipped'/);
    assert.match(errors, /unknown step 'nowhere'/);
    assert.match(errors, /unknown limit 'review-rejections'/);
  });

  test("finds a previous_step guard that never holds and a step left without a target", () => {
    const def = shipped();
    const human = def.steps["human-answer"];
    assert.ok(!("end" in human));
    human.transitions.answered = [
      { to: "plan", if: { previous_step: "plan" } },
      { to: "implement", if: { previous_step: "implement" } },
      { to: "human-review-spec", if: { previous_step: "human-review-spec" } },
    ];
    const errors = checkDefinition(def, "f.yaml");
    assert.ok(errors.some((e) => e.includes("no step 'human-review-spec' leads to 'human-answer'")));
    assert.ok(errors.some((e) => e.includes("no target when 'human-answer' was reached from 'review'")));
  });

  test("finds an unknown start skill and an unknown step tickets are cut from", () => {
    const def = shipped();
    def.start.ticket = { step: "plan", skill: "no-such-skill", from: "no-such-step" };
    const errors = checkDefinition(def, PATH);
    assert.ok(errors.some((e) => e.includes("start.ticket.skill: skill 'no-such-skill' not found")));
    assert.ok(errors.some((e) => e.includes("start.ticket.from: unknown step 'no-such-step'")));
  });

  test("finds a worker skill that does not exist", () => {
    const def = shipped();
    def.workers["planner"].skills = ["no-such-skill"];
    assert.match(checkDefinition(def, PATH).join("\n"), /skill 'no-such-skill' not found/);
  });
});

describe("loadDefinition", () => {
  test("rejects duplicate keys", () => {
    const dir = mkdtempSync(join(tmpdir(), "fabrik-"));
    copyFileSync(join(import.meta.dirname, "..", "factory", "factory.schema.json"), join(dir, "factory.schema.json"));
    writeFileSync(join(dir, "factory.yaml"), "start:\n  spec: a\n  spec: b\n");
    const { errors } = loadDefinition(join(dir, "factory.yaml"));
    assert.match(errors.join("\n"), /[Uu]nique|duplicate/);
  });

  test("rejects a definition that does not match the schema", () => {
    const dir = mkdtempSync(join(tmpdir(), "fabrik-"));
    copyFileSync(join(import.meta.dirname, "..", "factory", "factory.schema.json"), join(dir, "factory.schema.json"));
    writeFileSync(join(dir, "factory.yaml"), "start: { spec: a, ticket: b }\nworkers: {}\nsteps: { a: { actor: robot } }\n");
    assert.notDeepEqual(loadDefinition(join(dir, "factory.yaml")).errors, []);
  });
});

describe("applyTransition", () => {
  test("sets the status, appends to history and keeps the rest", () => {
    const text = "---\nstatus: review\nblocked_by: []\n# a comment\nsecurity: true\n---\n\n# Ticket\n\nBody.\n";
    const once = applyTransition(text, entry("review", "rejected", "implement"));
    const twice = applyTransition(once, entry("implement", "implemented", "review"));
    const { doc, body } = readFrontmatter(twice);
    const fm = doc.toJS();
    assert.equal(fm.status, "review");
    assert.equal(fm.security, true);
    assert.deepEqual(fm.blocked_by, []);
    assert.deepEqual(fm.history, [entry("review", "rejected", "implement"), entry("implement", "implemented", "review")]);
    assert.match(twice, /# a comment/);
    assert.equal(body, "\n# Ticket\n\nBody.\n");
  });
});

describe("checkItem", () => {
  const def = shipped();

  test("accepts a ticket without history and a consistent history", () => {
    assert.deepEqual(checkItem(def, "ticket", "implement", undefined), []);
    const history = [entry("plan", "planned", "implement"), entry("implement", "implemented", "review")];
    assert.deepEqual(checkItem(def, "ticket", "review", YAML.parse(YAML.stringify(history))), []);
  });

  test("finds a history that does not start at the start step", () => {
    assert.match(checkItem(def, "ticket", "review", [entry("implement", "implemented", "review")]).join(), /should be 'plan'/);
  });

  test("finds a transition the definition does not declare", () => {
    const errors = checkItem(def, "ticket", "merged", [entry("plan", "planned", "merged")]).join();
    assert.match(errors, /cannot lead to 'merged'/);
  });

  test("finds a status that does not match the last entry", () => {
    assert.match(checkItem(def, "ticket", "review", [entry("plan", "planned", "implement")]).join(), /does not match/);
  });

  test("finds an unknown status", () => {
    assert.match(checkItem(def, "spec", "approved", undefined).join(), /not a step/);
  });
});

describe("diagram", () => {
  const def = shipped();

  test("draws every step with the shape of its actor, and tickets cut from an approved spec", () => {
    const lines = diagram(def).split("\n");
    assert.ok(lines.includes('    step_plan["plan"]'));
    assert.ok(lines.includes('    step_human_answer(["human-answer"])'));
    assert.ok(lines.includes('    step_merged(("merged"))'));
    assert.ok(lines.includes('    start_ticket>"to-tickets"]'));
    assert.ok(lines.includes("    step_spec_approved -.-> start_ticket"));
    assert.ok(lines.includes('    start_ticket -->|"new ticket"| step_plan'));
  });

  test("labels guarded targets with their guard and the last one with otherwise", () => {
    const lines = diagram(def).split("\n");
    assert.ok(lines.includes('    step_review -->|"rejected, review-rejections reached since last human step"| step_human_answer'));
    assert.ok(lines.includes('    step_review -->|"rejected, otherwise"| step_implement'));
    assert.ok(lines.includes('    step_human_answer -->|"answered, from implement"| step_implement'));
  });

  test("replaces only the block between the markers", () => {
    const begin = "<!-- BEGIN flow diagram: generated from the factory definition by factory-flow. Do not edit. -->";
    const text = `before\n${begin}\nold\n<!-- END flow diagram -->\nafter\n`;
    const updated = replaceDiagram(text, "flowchart TD");
    assert.equal(updated, `before\n${begin}\n\n\`\`\`mermaid\nflowchart TD\n\`\`\`\n\n<!-- END flow diagram -->\nafter\n`);
    assert.equal(replaceDiagram(updated, "flowchart TD"), updated);
  });

  test("fails on a file without a block", () => {
    assert.throws(() => replaceDiagram("no block", "flowchart TD"), /no diagram block/);
  });
});
