// Command line for the factory-flow skill.
//
//   node flow.ts outcomes <file>           list the outcomes of the file's current step
//   node flow.ts route <file> <outcome>    set the next status and log the transition
//   node flow.ts check                     check the definition and every spec and ticket
//   node flow.ts diagram [<file>]          print the flow as a Mermaid diagram, or update
//                                          the diagram block in a Markdown file
//   node flow.ts diagram <file> --check    fail if the file's diagram is out of date
//
// Option: --definition <path> (default: factory/factory.yaml in the repository).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { applyTransition, checkItem, diagram, isEnd, loadDefinition, readFrontmatter, replaceDiagram, route } from "./lib.ts";
import type { Definition, HistoryEntry } from "./lib.ts";

function repoRoot(): string {
  return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
}

function parseArgs(argv: string[]): { args: string[]; definition: string; check: boolean } {
  const args: string[] = [];
  let definition = "";
  let check = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--definition") definition = argv[++i] ?? "";
    else if (argv[i] === "--check") check = true;
    else args.push(argv[i]);
  }
  return { args, check, definition: definition || join(repoRoot(), "factory", "factory.yaml") };
}

function load(path: string): Definition {
  const { definition, errors } = loadDefinition(path);
  if (!definition || errors.length > 0) {
    for (const e of errors) console.error(`FAIL: ${e}`);
    process.exit(1);
  }
  return definition;
}

function statusAndHistory(file: string): { status: string; history: HistoryEntry[] } {
  const { doc } = readFrontmatter(readFileSync(file, "utf8"));
  const fm = (doc.toJS() ?? {}) as { status?: unknown; history?: unknown };
  if (typeof fm.status !== "string") throw new Error(`${file}: no status`);
  return { status: fm.status, history: Array.isArray(fm.history) ? (fm.history as HistoryEntry[]) : [] };
}

// Spec and ticket locations from the specs and tickets conventions.
function specsAndTickets(root: string): { file: string; kind: "spec" | "ticket" }[] {
  const specs = join(root, "docs", "specs");
  if (!existsSync(specs)) return [];
  const items: { file: string; kind: "spec" | "ticket" }[] = [];
  for (const feature of readdirSync(specs, { withFileTypes: true })) {
    if (!feature.isDirectory()) continue;
    const dir = join(specs, feature.name);
    if (existsSync(join(dir, "spec.md"))) items.push({ file: join(dir, "spec.md"), kind: "spec" });
    const tickets = join(dir, "tickets");
    if (!existsSync(tickets)) continue;
    for (const t of readdirSync(tickets)) {
      if (t.endsWith(".md")) items.push({ file: join(tickets, t), kind: "ticket" });
    }
  }
  return items;
}

function main(): void {
  const { args, check, definition: path } = parseArgs(process.argv.slice(2));
  const [command, file, outcome] = args;

  if (command === "outcomes" && file) {
    const def = load(path);
    const { status } = statusAndHistory(file);
    const step = def.steps[status];
    if (!step) throw new Error(`status '${status}' is not a step in the factory definition`);
    if (isEnd(step)) return console.log(`'${status}' is an end step.`);
    for (const [name, description] of Object.entries(step.outcomes)) console.log(`${name}: ${description}`);
    return;
  }

  if (command === "route" && file && outcome) {
    const def = load(path);
    const { status, history } = statusAndHistory(file);
    const to = route(def, status, history, outcome);
    const at = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    writeFileSync(file, applyTransition(readFileSync(file, "utf8"), { step: status, outcome, to, at }));
    console.log(`${status} -> ${outcome} -> ${to}`);
    return;
  }

  if (command === "check") {
    const def = load(path);
    const root = repoRoot();
    let failed = false;
    for (const { file, kind } of specsAndTickets(root)) {
      let errors: string[];
      try {
        const { doc } = readFrontmatter(readFileSync(file, "utf8"));
        const fm = (doc.toJS() ?? {}) as { status?: unknown; history?: unknown };
        errors = checkItem(def, kind, fm.status, fm.history);
      } catch (e) {
        errors = [(e as Error).message];
      }
      for (const e of errors) console.error(`FAIL: ${relative(root, file)}: ${e}`);
      failed ||= errors.length > 0;
    }
    if (failed) process.exit(1);
    console.log("Definition, specs and tickets passed.");
    return;
  }

  if (command === "diagram") {
    const mermaid = diagram(load(path));
    if (!file) return console.log(mermaid);
    const text = readFileSync(file, "utf8");
    const updated = replaceDiagram(text, mermaid);
    if (!check) {
      writeFileSync(file, updated);
      return console.log(`Updated the diagram in ${file}.`);
    }
    if (updated !== text) {
      console.error(`FAIL: ${file}: the diagram is out of date. Run: node ${relative(process.cwd(), import.meta.filename)} diagram ${file}`);
      process.exit(1);
    }
    return console.log("Flow diagram is up to date.");
  }

  console.error(
    "Usage: node flow.ts outcomes <file> | route <file> <outcome> | check | diagram [<file> [--check]] [--definition <path>]",
  );
  process.exit(2);
}

try {
  main();
} catch (e) {
  console.error(`FAIL: ${(e as Error).message}`);
  process.exit(1);
}
