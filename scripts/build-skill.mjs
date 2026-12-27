// Bundles the CV tailoring CLI and its dependencies (including docx) into one
// file inside the agent skill, so the skill folder works on its own with Node.
// Run with: npm run build:skill
import { readFile, writeFile } from "node:fs/promises";
import { rolldown } from "rolldown";

const out = "skills/honest-cv-tailor/scripts/cv-tailor.mjs";

const bundle = await rolldown({
  input: "src/cli/cv-tailor.ts",
  platform: "node",
  logLevel: "warn",
});
await bundle.write({
  file: out,
  format: "esm",
  codeSplitting: false,
  minify: true,
});
await bundle.close();

// Added after minifying, which would strip comments.
const code = (await readFile(out, "utf8")).replace(/^#!.*\n/, "");
await writeFile(
  out,
  "#!/usr/bin/env node\n// Generated from src/cli/cv-tailor.ts by `npm run build:skill`. Edit the source, not this file.\n" + code,
);
console.log(`Built ${out}`);
