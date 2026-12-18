import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { installFactory, targetDir } from "../scripts/install-target.mjs";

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

test("packed install runs factory-flow", { timeout: 120_000 }, () => {
  const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
  const target = mkdtempSync(join(tmpdir(), "fabrik-linked-"));
  execFileSync("git", ["init"], { cwd: target });
  execFileSync("npm", ["install", "--install-links", packageRoot, "--no-fund", "--no-audit"], { cwd: target });
  execFileSync("npx", ["fabrik", "install"], { cwd: target });
  const out = execFileSync("node", ["factory/skills/factory-flow/scripts/flow.ts", "check"], {
    cwd: target,
    encoding: "utf8",
  });
  assert.match(out, /Definition, specs and tickets passed/);
});
