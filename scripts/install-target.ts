// Copies the factory into a target repo.
//
//   node scripts/install-target.ts [dir]
//
// dir defaults to the current directory. Refuses to install into this package.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const AGENTS = `# AGENTS.md

## Map

| Topic | File | Read when |
|---|---|---|
| Specs, tickets, plans, reviews, statuses | \`factory/conventions/specs-and-tickets.md\` | creating or working on a spec, ticket, plan or review |
| Factory definition | \`factory/factory.yaml\` | changing the flow, or routing a spec or ticket |

## Checks

Add the commands an agent runs before review (build, test, lint). None yet.
`;

export function installFactory(targetDir: string, packageRoot: string): string[] {
  const target = resolve(targetDir);
  const root = resolve(packageRoot);
  if (target === root) {
    throw new Error("Refusing to install Fabrik into its own checkout. Run this in the target repo.");
  }
  const factorySrc = join(root, "factory");
  if (!existsSync(join(factorySrc, "factory.yaml"))) {
    throw new Error(`No factory definition at ${join(factorySrc, "factory.yaml")}.`);
  }

  rmSync(join(target, "factory"), { recursive: true, force: true });
  cpSync(factorySrc, join(target, "factory"), { recursive: true });

  const skills = readdirSync(join(factorySrc, "skills"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  for (const destRoot of [".agents/skills", ".claude/skills"]) {
    mkdirSync(join(target, destRoot), { recursive: true });
    for (const name of skills) {
      const dest = join(target, destRoot, name);
      rmSync(dest, { recursive: true, force: true });
      cpSync(join(factorySrc, "skills", name), dest, { recursive: true });
    }
  }

  const notes = [`Installed factory/ and ${skills.length} skills into ${target}.`];
  const agents = join(target, "AGENTS.md");
  if (!existsSync(agents)) {
    writeFileSync(agents, AGENTS);
    notes.push("Wrote AGENTS.md with a map to the factory conventions.");
  } else if (!readFileSync(agents, "utf8").includes("factory/conventions/specs-and-tickets.md")) {
    notes.push("AGENTS.md is already there. Add a map row for factory/conventions/specs-and-tickets.md.");
  }
  return notes;
}

export function targetDir(argv: string[], cwd: string): string {
  const [command, dir] = argv;
  if (command === undefined) return cwd;
  if (command === "install") return dir ?? cwd;
  throw new Error("Usage: fabrik install [dir]");
}

function main(): void {
  const dir = targetDir(process.argv.slice(2), process.cwd());
  const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
  for (const line of installFactory(dir, packageRoot)) console.log(line);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
