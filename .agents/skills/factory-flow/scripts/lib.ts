// Reads the factory definition, routes an outcome to the next step, and checks
// definitions and the status and history of specs and tickets (ADRs 0012-0015).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Ajv, type ErrorObject } from "ajv";
import YAML from "yaml";

export type Actor = "agent" | "script" | "human";

export type Guard =
  | {
      count: { step: string; outcome: string; since?: { actor: Actor } };
      gte: number | string;
    }
  | { previous_step: string };

export type Target = { to: string; if?: Guard };

export type WorkStep = {
  actor: Actor;
  worker?: string;
  description: string;
  outcomes: Record<string, string>;
  transitions: Record<string, Target[]>;
};

export type EndStep = { end: true; description: string };

export type Definition = {
  limits?: Record<string, number>;
  start: { spec: Start; ticket: Start };
  workers: Record<string, { entry: string; skills?: string[] }>;
  steps: Record<string, WorkStep | EndStep>;
};

export type Start = { step: string; skill: string; from?: string };

export type HistoryEntry = { step: string; outcome: string; to: string; at: string };

export function isEnd(step: WorkStep | EndStep): step is EndStep {
  return "end" in step;
}

// Loads a definition and returns it with every error found in it. The schema
// sits next to the definition, and the skills in `skills/` next to it.
export function loadDefinition(path: string): { definition?: Definition; errors: string[] } {
  if (!existsSync(path)) return { errors: [`${path}: not found`] };
  const doc = YAML.parseDocument(readFileSync(path, "utf8"), { uniqueKeys: true });
  if (doc.errors.length > 0) return { errors: doc.errors.map((e) => `${path}: ${e.message}`) };
  const data: unknown = doc.toJS();

  const schemaPath = join(dirname(path), "factory.schema.json");
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
  const ajv = new Ajv({ allErrors: true });
  const validate = ajv.compile(schema);
  if (!validate(data)) {
    const errors = (validate.errors ?? []).map(
      (e: ErrorObject) => `${path}: ${e.instancePath || "/"} ${e.message ?? "is invalid"}`,
    );
    return { errors };
  }
  const definition = data as Definition;
  return { definition, errors: checkDefinition(definition, path) };
}

// Rules the schema cannot express: names must refer to things that exist.
export function checkDefinition(def: Definition, path: string): string[] {
  const errors: string[] = [];
  const fail = (msg: string) => errors.push(`${path}: ${msg}`);
  const limits = def.limits ?? {};
  const skillsDir = join(dirname(path), "skills");

  for (const [kind, start] of Object.entries(def.start)) {
    const s = def.steps[start.step];
    if (!s) fail(`start.${kind}.step: unknown step '${start.step}'`);
    else if (isEnd(s)) fail(`start.${kind}.step: '${start.step}' is an end step`);
    if (start.from && !def.steps[start.from]) fail(`start.${kind}.from: unknown step '${start.from}'`);
    if (!existsSync(join(skillsDir, start.skill, "SKILL.md"))) {
      fail(`start.${kind}.skill: skill '${start.skill}' not found in ${skillsDir}`);
    }
  }

  for (const [name, worker] of Object.entries(def.workers)) {
    for (const skill of [worker.entry, ...(worker.skills ?? [])]) {
      if (!existsSync(join(skillsDir, skill, "SKILL.md"))) {
        fail(`workers.${name}: skill '${skill}' not found in ${skillsDir}`);
      }
    }
  }

  for (const [name, step] of Object.entries(def.steps)) {
    if (isEnd(step)) continue;
    const at = `steps.${name}`;
    const human = name.startsWith("human-");
    if (human && step.actor !== "human") fail(`${at}: starts with 'human-' but its actor is '${step.actor}'`);
    if (!human && step.actor === "human") fail(`${at}: actor is 'human', so the name must start with 'human-'`);
    if (step.worker && !def.workers[step.worker]) fail(`${at}.worker: unknown worker '${step.worker}'`);
    if (!step.worker && step.actor === "agent") fail(`${at}: an agent step needs a worker`);

    for (const outcome of Object.keys(step.outcomes)) {
      if (!step.transitions[outcome]) fail(`${at}.transitions: no transition for outcome '${outcome}'`);
    }
    for (const [outcome, targets] of Object.entries(step.transitions)) {
      if (!(outcome in step.outcomes)) fail(`${at}.transitions.${outcome}: '${outcome}' is not a declared outcome`);
      targets.forEach((target, i) => {
        const t = `${at}.transitions.${outcome}[${i}]`;
        if (!def.steps[target.to]) fail(`${t}: unknown step '${target.to}'`);
        if (target.if) errors.push(...checkGuard(def, target.if, `${path}: ${t}.if`, limits));
      });
      errors.push(...checkPreviousSteps(def, name, targets, `${path}: ${at}.transitions.${outcome}`));
    }
  }
  return errors;
}

// The steps with a transition to `step`.
function stepsLeadingTo(def: Definition, step: string): string[] {
  return Object.entries(def.steps)
    .filter(([, s]) => !isEnd(s) && Object.values(s.transitions).some((ts) => ts.some((t) => t.to === step)))
    .map(([name]) => name);
}

// A `previous_step` guard must name a step that leads here. An outcome whose
// targets all have a `previous_step` guard needs a target for every such step.
function checkPreviousSteps(def: Definition, step: string, targets: Target[], at: string): string[] {
  const errors: string[] = [];
  const leading = stepsLeadingTo(def, step);
  const previous = targets.flatMap((t) => (t.if && "previous_step" in t.if ? [t.if.previous_step] : []));
  for (const p of previous) {
    if (def.steps[p] && !leading.includes(p)) errors.push(`${at}: no step '${p}' leads to '${step}', so 'previous_step: ${p}' never holds`);
  }
  if (targets.every((t) => t.if && "previous_step" in t.if)) {
    for (const p of leading) {
      if (!previous.includes(p)) errors.push(`${at}: no target when '${step}' was reached from '${p}'`);
    }
  }
  return errors;
}

function checkGuard(def: Definition, guard: Guard, at: string, limits: Record<string, number>): string[] {
  const errors: string[] = [];
  if ("count" in guard) {
    const step = def.steps[guard.count.step];
    if (!step) errors.push(`${at}: unknown step '${guard.count.step}'`);
    else if (isEnd(step) || !(guard.count.outcome in step.outcomes)) {
      errors.push(`${at}: '${guard.count.outcome}' is not an outcome of '${guard.count.step}'`);
    }
    if (typeof guard.gte === "string" && !(guard.gte in limits)) errors.push(`${at}: unknown limit '${guard.gte}'`);
  } else if (!def.steps[guard.previous_step]) {
    errors.push(`${at}: unknown step '${guard.previous_step}'`);
  }
  return errors;
}

function actorOf(def: Definition, step: string): Actor | undefined {
  const s = def.steps[step];
  return s && !isEnd(s) ? s.actor : undefined;
}

export function holds(def: Definition, guard: Guard, history: HistoryEntry[], current: { step: string; outcome: string }): boolean {
  if ("previous_step" in guard) return history.at(-1)?.step === guard.previous_step;

  const { step, outcome, since } = guard.count;
  let from = 0;
  if (since) {
    for (let i = history.length - 1; i >= 0; i--) {
      if (actorOf(def, history[i].step) === since.actor) {
        from = i + 1;
        break;
      }
    }
  }
  const entries = [...history.slice(from), current];
  const count = entries.filter((e) => e.step === step && e.outcome === outcome).length;
  const limit = typeof guard.gte === "number" ? guard.gte : (def.limits ?? {})[guard.gte];
  return count >= limit;
}

// Picks the next step for an outcome. Throws when the outcome is not declared
// for the current step, the history disagrees with the status, or no target fits.
export function route(def: Definition, status: string, history: HistoryEntry[], outcome: string): string {
  const step = def.steps[status];
  if (!step) throw new Error(`status '${status}' is not a step in the factory definition`);
  if (isEnd(step)) throw new Error(`'${status}' is an end step and has no outcomes`);
  if (!(outcome in step.outcomes)) {
    throw new Error(`'${outcome}' is not an outcome of '${status}'. Declared: ${Object.keys(step.outcomes).join(", ")}`);
  }
  const last = history.at(-1);
  if (last && last.to !== status) {
    throw new Error(`status '${status}' does not match the last history entry, which leads to '${last.to}'`);
  }
  const current = { step: status, outcome };
  const target = step.transitions[outcome].find((t) => !t.if || holds(def, t.if, history, current));
  if (!target) throw new Error(`no target of '${status}' -> '${outcome}' has a guard that holds`);
  return target.to;
}

// Checks one spec's or ticket's status and history against the definition.
export function checkItem(def: Definition, kind: "spec" | "ticket", status: unknown, history: unknown): string[] {
  const errors: string[] = [];
  if (typeof status !== "string" || !def.steps[status]) return [`status '${String(status)}' is not a step`];
  if (history === undefined || history === null) return errors;
  if (!Array.isArray(history)) return ["history must be a list"];

  let expected = def.start[kind].step;
  history.forEach((entry: Partial<HistoryEntry>, i) => {
    const at = `history[${i}]`;
    if (!entry || typeof entry !== "object") return void errors.push(`${at}: not an entry`);
    for (const field of ["step", "outcome", "to", "at"] as const) {
      if (typeof entry[field] !== "string") errors.push(`${at}.${field}: missing`);
    }
    const step = entry.step ? def.steps[entry.step] : undefined;
    if (entry.step !== expected) errors.push(`${at}: step '${entry.step}' should be '${expected}'`);
    if (!step || isEnd(step)) errors.push(`${at}: '${entry.step}' is not a step with outcomes`);
    else if (!entry.outcome || !(entry.outcome in step.outcomes)) {
      errors.push(`${at}: '${entry.outcome}' is not an outcome of '${entry.step}'`);
    } else if (!step.transitions[entry.outcome].some((t) => t.to === entry.to)) {
      errors.push(`${at}: '${entry.step}' -> '${entry.outcome}' cannot lead to '${entry.to}'`);
    }
    expected = entry.to ?? expected;
  });
  if (history.length > 0 && expected !== status) {
    errors.push(`status '${status}' does not match the last history entry, which leads to '${expected}'`);
  }
  return errors;
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/;

// Splits a Markdown file into its frontmatter document and the rest.
export function readFrontmatter(text: string): { doc: YAML.Document; body: string } {
  const match = FRONTMATTER.exec(text);
  if (!match) throw new Error("the file has no YAML frontmatter");
  const doc = YAML.parseDocument(match[1], { uniqueKeys: true });
  if (doc.errors.length > 0) throw new Error(`frontmatter: ${doc.errors[0].message}`);
  return { doc, body: text.slice(match[0].length) };
}

// Sets the new status and appends the transition to `history`, keeping the
// rest of the frontmatter and the body as they are.
export function applyTransition(text: string, entry: HistoryEntry): string {
  const { doc, body } = readFrontmatter(text);
  doc.set("status", entry.to);
  const node = doc.createNode({ ...entry });
  node.flow = true;
  const history = doc.get("history");
  if (YAML.isSeq(history)) history.add(node);
  else doc.set("history", doc.createNode([node]));
  return `---\n${doc.toString({ lineWidth: 0 }).trimEnd()}\n---\n${body}`;
}

function nodeId(step: string): string {
  return `step_${step.replaceAll("-", "_")}`;
}

function guardLabel(guard: Guard, from: string, outcome: string): string {
  if ("previous_step" in guard) return `from ${guard.previous_step}`;
  const { step, outcome: counted, since } = guard.count;
  const what = step !== from || counted !== outcome ? `${step} ${counted} ` : "";
  const amount = typeof guard.gte === "number" ? `${guard.gte} times` : `${guard.gte} reached`;
  return `${what}${amount}${since ? ` since last ${since.actor} step` : ""}`;
}

// Draws the definition as a Mermaid flowchart: flags are the skills a human
// runs to create a spec or tickets, rectangles agent and script steps, rounded
// boxes human steps, circles end steps. A dotted arrow is started by a human.
export function diagram(def: Definition): string {
  const lines = ["flowchart TD"];
  for (const [kind, start] of Object.entries(def.start)) lines.push(`    start_${kind}>"${start.skill}"]`);
  for (const [name, step] of Object.entries(def.steps)) {
    const shape = isEnd(step) ? `(("${name}"))` : step.actor === "human" ? `(["${name}"])` : `["${name}"]`;
    lines.push(`    ${nodeId(name)}${shape}`);
  }
  for (const [kind, start] of Object.entries(def.start)) {
    if (start.from) lines.push(`    ${nodeId(start.from)} -.-> start_${kind}`);
    lines.push(`    start_${kind} -->|"new ${kind}"| ${nodeId(start.step)}`);
  }
  for (const [name, step] of Object.entries(def.steps)) {
    if (isEnd(step)) continue;
    for (const [outcome, targets] of Object.entries(step.transitions)) {
      const guarded = targets.some((t) => t.if);
      for (const target of targets) {
        const condition = target.if ? guardLabel(target.if, name, outcome) : guarded ? "otherwise" : "";
        const label = condition ? `${outcome}, ${condition}` : outcome;
        lines.push(`    ${nodeId(name)} -->|"${label}"| ${nodeId(target.to)}`);
      }
    }
  }
  return lines.join("\n");
}

const DIAGRAM_BEGIN = "<!-- BEGIN flow diagram: generated from the factory definition by factory-flow. Do not edit. -->";
const DIAGRAM_END = "<!-- END flow diagram -->";

// Replaces the generated diagram block in a Markdown file. Throws when the
// file has no block.
export function replaceDiagram(text: string, mermaid: string): string {
  const begin = text.indexOf(DIAGRAM_BEGIN);
  const end = text.indexOf(DIAGRAM_END);
  if (begin < 0 || end < begin) throw new Error(`no diagram block: add the lines '${DIAGRAM_BEGIN}' and '${DIAGRAM_END}'`);
  const block = `${DIAGRAM_BEGIN}\n\n\`\`\`mermaid\n${mermaid}\n\`\`\`\n\n`;
  return text.slice(0, begin) + block + text.slice(end);
}
