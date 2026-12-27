// Command-line front end for the CV tailoring pipeline. It is bundled into a
// single file for the honest-cv-tailor agent skill (npm run build:skill).
// Everything runs locally: no network calls, no accounts.

import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { resumeToDocx } from "../lib/cv/docx-export";
import { checkRewrite } from "../lib/cv/guard";
import { parseJobDescription } from "../lib/cv/jd-parser";
import { fitReportMarkdown, resumeToMarkdown, tailorReportMarkdown } from "../lib/cv/markdown";
import { mergeCandidates, parseResumeText } from "../lib/cv/resume-import";
import { proposedRewriter, vocabularyRewriter } from "../lib/cv/rewriter";
import { defaultPresets, emptyRepository, sampleJobDescription, sampleRepository } from "../lib/cv/sample";
import { fitScore, matchRequirements, tailorResume } from "../lib/cv/tailor";
import type { CareerRepository, InstructionPreset } from "../lib/cv/types";
import { checkRepository } from "../lib/cv/validate";

const VERSION = "0.1.0";

const HELP = `cv-tailor ${VERSION}: tailor a resume to a job description without inventing anything.

Usage: node cv-tailor.mjs <command> [options]

Commands
  import <resume.txt> [-o career.json] [--force]
      Turn a plain-text resume into a career file. Review the result: the parser guesses.
  validate <career.json> [--fix]
      Check a career file. --fix writes missing ids and tidied fields back to the file.
  fit <career.json> <jd.txt> [--json]
      Score your history against a job description and list the gaps.
  tailor <career.json> <jd.txt> [--preset one-page|two-page|preset.json]
         [--rewrites rewrites.json] [--out dir] [--force]
      Write resume.md, resume.docx, report.md and tailored.json to the output folder.
  check <career.json> <rewrites.json>
      Run proposed rewrites ({"bullet-id": "new text"}) through the honesty guard.
  presets
      Print the built-in presets as JSON, to copy and edit.
  example [dir] [--force]
      Write a fictional career.json and jd.txt to try the commands on.

Use - in place of a file to read it from standard input.
Exit codes: 0 ok, 1 error, 2 check found blocked rewrites.`;

class UsageError extends Error {}

async function readText(file: string): Promise<string> {
  if (file === "-") {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
    return Buffer.concat(chunks).toString("utf8");
  }
  try {
    return await readFile(file, "utf8");
  } catch {
    throw new UsageError(`Can't read ${file}.`);
  }
}

async function readJson(file: string): Promise<unknown> {
  const text = await readText(file);
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new UsageError(`${file} isn't valid JSON: ${(e as Error).message}`);
  }
}

async function exists(file: string) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function writeNew(file: string, content: string | Uint8Array, force: boolean) {
  if (!force && (await exists(file))) throw new UsageError(`${file} already exists. Pass --force to overwrite it.`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
}

const say = (line = "") => process.stdout.write(line + "\n");
const warn = (line: string) => process.stderr.write(line + "\n");

/** Loads and checks a career file. Stops on errors; prints warnings. */
async function loadRepository(file: string): Promise<CareerRepository> {
  const check = checkRepository(await readJson(file));
  for (const w of check.warnings) warn(`warning: ${w}`);
  if (check.errors.length) {
    throw new UsageError(`${file} has problems:\n${check.errors.map((e) => `  - ${e}`).join("\n")}`);
  }
  if (check.idsGenerated) {
    warn(`warning: some items in ${file} have no id. Run "validate ${file} --fix" so rewrites can refer to them.`);
  }
  return check.repository;
}

async function loadPreset(value: string | undefined): Promise<InstructionPreset> {
  const builtIn: Record<string, InstructionPreset> = { "one-page": defaultPresets[0], "two-page": defaultPresets[1] };
  if (!value) return builtIn["one-page"];
  if (builtIn[value]) return builtIn[value];
  const raw = await readJson(value);
  if (typeof raw !== "object" || raw === null) throw new UsageError(`${value} must contain a preset object.`);
  const custom = raw as Partial<InstructionPreset>;
  const base = builtIn["one-page"];
  return { ...base, ...custom, id: custom.id ?? "custom", name: custom.name ?? path.basename(value), format: { ...base.format, ...custom.format } };
}

async function loadRewrites(file: string): Promise<Record<string, string>> {
  const raw = await readJson(file);
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new UsageError(`${file} must be an object of bullet ids to new text, like {"b-1": "..."}.`);
  }
  const out: Record<string, string> = {};
  for (const [id, text] of Object.entries(raw)) {
    if (typeof text !== "string") throw new UsageError(`${file}: the rewrite for "${id}" must be a string.`);
    out[id] = text;
  }
  return out;
}

function allBullets(repo: CareerRepository) {
  return new Map([...repo.roles, ...repo.projects].flatMap((owner) => owner.bullets.map((b) => [b.id, b.text] as const)));
}

// ---------- Commands ----------

async function cmdImport(args: string[]) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: { out: { type: "string", short: "o" }, force: { type: "boolean" } } });
  const [input] = positionals;
  if (!input) throw new UsageError("import needs a resume text file.");
  const out = values.out ?? "career.json";

  let n = 0;
  const candidates = parseResumeText(await readText(input), () => `imp-${++n}`);
  const merged = mergeCandidates(emptyRepository, candidates);
  // Give items readable ids now, so the agent and the user can refer to them.
  const check = checkRepository(JSON.parse(JSON.stringify(merged, (key, value) => (key === "id" ? undefined : value))));
  await writeNew(out, JSON.stringify(check.repository, null, 2) + "\n", !!values.force);

  const r = check.repository;
  const bullets = [...r.roles, ...r.projects].reduce((sum, o) => sum + o.bullets.length, 0);
  say(`Wrote ${out}: ${r.roles.length} roles, ${r.projects.length} projects, ${bullets} bullets, ${r.skills.length} skills, ${r.education.length} education, ${r.certifications.length} certifications.`);
  const problems = [...check.errors, ...check.warnings];
  if (problems.length) {
    say("\nCheck these by hand:");
    for (const p of problems) say(`  - ${p}`);
  }
  say("\nThe import is a best guess. Read the file and fix titles, employers and dates before tailoring.");
}

async function cmdValidate(args: string[]) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: { fix: { type: "boolean" } } });
  const [file] = positionals;
  if (!file) throw new UsageError("validate needs a career file.");
  const check = checkRepository(await readJson(file));
  for (const e of check.errors) say(`error: ${e}`);
  for (const w of check.warnings) say(`warning: ${w}`);
  if (values.fix) {
    if (file === "-") throw new UsageError("--fix needs a file, not standard input.");
    await writeFile(file, JSON.stringify(check.repository, null, 2) + "\n");
    say(`Saved ${file}${check.idsGenerated ? " with generated ids" : ""}.`);
  } else if (check.idsGenerated) {
    say(`warning: some items have no id. Run with --fix to add them.`);
  }
  if (check.errors.length) return 1;
  if (!check.warnings.length && (values.fix || !check.idsGenerated)) say(`${file} looks good.`);
  return 0;
}

async function cmdFit(args: string[]) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: { json: { type: "boolean" } } });
  const [careerFile, jdFile] = positionals;
  if (!careerFile || !jdFile) throw new UsageError("fit needs a career file and a job description file.");
  const repo = await loadRepository(careerFile);
  const jd = parseJobDescription(await readText(jdFile));
  const matches = matchRequirements(repo, jd);
  const score = fitScore(matches);
  if (values.json) say(JSON.stringify({ score, jd, matches, gaps: matches.filter((m) => !m.evidence.length) }, null, 2));
  else process.stdout.write(fitReportMarkdown(jd, matches, score));
}

async function cmdTailor(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { preset: { type: "string" }, rewrites: { type: "string" }, out: { type: "string" }, force: { type: "boolean" } },
  });
  const [careerFile, jdFile] = positionals;
  if (!careerFile || !jdFile) throw new UsageError("tailor needs a career file and a job description file.");

  const repo = await loadRepository(careerFile);
  const jd = parseJobDescription(await readText(jdFile));
  const preset = await loadPreset(values.preset);
  const proposals = values.rewrites ? await loadRewrites(values.rewrites) : {};
  const rewriter = values.rewrites ? proposedRewriter(proposals) : vocabularyRewriter;
  const resume = await tailorResume(repo, preset, jd, rewriter);

  const notes: string[] = [`Preset: ${preset.name}.`];
  const known = allBullets(repo);
  const usedIds = new Set([...resume.roles, ...resume.projects].flatMap((o) => o.bullets.map((b) => b.sourceId)));
  for (const id of Object.keys(proposals)) {
    if (!known.has(id)) notes.push(`The rewrite for "${id}" was ignored: no bullet has that id.`);
    else if (!usedIds.has(id)) notes.push(`The rewrite for "${id}" was ignored: that bullet didn't make the page budget.`);
  }
  if (resume.estimatedPages > preset.format.maxPages) {
    notes.push(`The estimate is ${resume.estimatedPages} pages, over the preset's ${preset.format.maxPages}. Check the DOCX.`);
  }

  const out = values.out ?? `tailored-${slug(jd.title ?? "resume")}`;
  const force = !!values.force;
  const docx = new Uint8Array(await (await resumeToDocx(resume)).arrayBuffer());
  await writeNew(path.join(out, "resume.md"), resumeToMarkdown(resume), force);
  await writeNew(path.join(out, "resume.docx"), docx, force);
  await writeNew(path.join(out, "report.md"), tailorReportMarkdown(resume, jd, notes), force);
  await writeNew(path.join(out, "tailored.json"), JSON.stringify({ preset: preset.id, jd, resume }, null, 2) + "\n", force);

  say(`Tailored for ${jd.title ?? "the job description"}: fit ${resume.score}/100, about ${resume.estimatedPages} page(s).`);
  say(`Gaps: ${resume.gaps.length ? resume.gaps.map((g) => `${g.skill} (${g.importance})`).join(", ") : "none"}.`);
  if (resume.rejectedRewrites.length) say(`Blocked rewrites: ${resume.rejectedRewrites.map((r) => r.sourceId).join(", ")}. See report.md.`);
  for (const n of notes.slice(1)) say(n);
  say(`Wrote ${out}/resume.md, resume.docx, report.md and tailored.json.`);
}

async function cmdCheck(args: string[]) {
  const { positionals } = parseArgs({ args, allowPositionals: true, options: {} });
  const [careerFile, rewritesFile] = positionals;
  if (!careerFile || !rewritesFile) throw new UsageError("check needs a career file and a rewrites file.");
  const repo = await loadRepository(careerFile);
  const proposals = await loadRewrites(rewritesFile);
  const known = allBullets(repo);

  let blocked = 0;
  for (const [id, text] of Object.entries(proposals)) {
    const source = known.get(id);
    if (source === undefined) {
      say(`✗ ${id}: no bullet has this id.`);
      blocked++;
      continue;
    }
    const reasons = checkRewrite(source, text.trim(), repo);
    if (reasons.length) {
      blocked++;
      say(`✗ ${id}: ${reasons.join("; ")}`);
    } else say(`✓ ${id}`);
  }
  say(blocked ? `\n${blocked} of ${Object.keys(proposals).length} rewrite(s) blocked.` : `\nAll ${Object.keys(proposals).length} rewrite(s) pass.`);
  return blocked ? 2 : 0;
}

async function cmdExample(args: string[]) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: { force: { type: "boolean" } } });
  const dir = positionals[0] ?? "cv-tailor-example";
  await writeNew(path.join(dir, "career.json"), JSON.stringify(sampleRepository, null, 2) + "\n", !!values.force);
  await writeNew(path.join(dir, "jd.txt"), sampleJobDescription + "\n", !!values.force);
  say(`Wrote ${dir}/career.json (a fictional candidate) and ${dir}/jd.txt.`);
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "resume";
}

export async function main(argv: string[]): Promise<number> {
  const [command, ...rest] = argv;
  try {
    switch (command) {
      case "import":
        await cmdImport(rest);
        return 0;
      case "validate":
        return await cmdValidate(rest);
      case "fit":
        await cmdFit(rest);
        return 0;
      case "tailor":
        await cmdTailor(rest);
        return 0;
      case "check":
        return await cmdCheck(rest);
      case "presets":
        say(JSON.stringify(defaultPresets, null, 2));
        return 0;
      case "example":
        await cmdExample(rest);
        return 0;
      case "--version":
        say(VERSION);
        return 0;
      case undefined:
      case "help":
      case "--help":
      case "-h":
        say(HELP);
        return 0;
      default:
        throw new UsageError(`Unknown command "${command}".\n\n${HELP}`);
    }
  } catch (e) {
    if (e instanceof UsageError || (e as { code?: string }).code?.startsWith("ERR_PARSE_ARGS")) {
      warn(`cv-tailor: ${(e as Error).message}`);
      return 1;
    }
    throw e;
  }
}

if (process.argv[1] && /cv-tailor\.(m?js|ts)$/.test(process.argv[1])) {
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
