import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { installFactory, targetDir } from "../scripts/install-target.ts";

function fakePackage(): string {
  const root = mkdtempSync(join(tmpdir(), "fabrik-pkg-"));
  mkdirSync(join(root, "factory", "skills", "review"), { recursive: true });
  writeFileSync(join(root, "factory", "factory.yaml"), "steps: {}\n");
  writeFileSync(join(root, "factory", "skills", "review", "SKILL.md"), "# review\n");
  return root;
}

test("install copies factory and skills and leaves other skills", () => {
  const pkg = fakePackage();
  const target = mkdtempSync(join(tmpdir(), "fabrik-target-"));
  mkdirSync(join(target, ".agents", "skills", "visual-review"), { recursive: true });
  writeFileSync(join(target, ".agents", "skills", "visual-review", "SKILL.md"), "# visual\n");

  const notes = installFactory(target, pkg);

  assert.match(readFileSync(join(target, "factory", "factory.yaml"), "utf8"), /steps/);
  assert.match(readFileSync(join(target, ".agents", "skills", "review", "SKILL.md"), "utf8"), /review/);
  assert.match(readFileSync(join(target, ".claude", "skills", "review", "SKILL.md"), "utf8"), /review/);
  assert.match(readFileSync(join(target, ".agents", "skills", "visual-review", "SKILL.md"), "utf8"), /visual/);
  assert.match(readFileSync(join(target, "AGENTS.md"), "utf8"), /specs-and-tickets\.md/);
  assert.ok(notes.some((line) => line.startsWith("Installed factory/")));
});

test("install does not replace an existing AGENTS.md", () => {
  const pkg = fakePackage();
  const target = mkdtempSync(join(tmpdir(), "fabrik-target-"));
  writeFileSync(join(target, "AGENTS.md"), "# mine\n");

  const notes = installFactory(target, pkg);

  assert.equal(readFileSync(join(target, "AGENTS.md"), "utf8"), "# mine\n");
  assert.ok(notes.some((line) => line.includes("already there")));
});

test("install is a command, not a directory", () => {
  assert.equal(targetDir(["install"], "/repo"), "/repo");
  assert.equal(targetDir(["install", "/repo"], "/elsewhere"), "/repo");
  assert.equal(targetDir([], "/repo"), "/repo");
  assert.throws(() => targetDir(["nope"], "/repo"), /Usage/);
});

test("install refuses the package checkout", () => {
  const pkg = fakePackage();
  assert.throws(() => installFactory(pkg, pkg), /own checkout/);
});
