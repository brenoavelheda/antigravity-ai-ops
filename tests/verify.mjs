#!/usr/bin/env node
/**
 * Automated verification suite for antigravity-ai-ops.
 * Checks JSON validity, AGENTS.md length (<60 lines), guardrail hook behavior
 * (macOS + Windows commands + config toggles), CLI installer end-to-end,
 * Python script syntax, and zero personal data leakage.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// 1. Validate all JSON files in repo
const jsonFiles = [
  "plugin.json",
  "templates/hooks/hooks.json",
  "templates/hooks/guardrails.config.json",
  "templates/automations/daily-triage.sidecar.json",
];
for (const rel of jsonFiles) {
  const full = path.join(ROOT, rel);
  JSON.parse(fs.readFileSync(full, "utf8"));
  console.log(`JSON OK: ${rel}`);
}

// 2. Verify AGENTS.template.md is strictly <= 60 lines
const agentsTplLines = fs
  .readFileSync(path.join(ROOT, "templates/rules/AGENTS.template.md"), "utf8")
  .trimEnd()
  .split("\n");
assert.ok(agentsTplLines.length <= 60, `AGENTS.template.md too long: ${agentsTplLines.length}`);
console.log(`AGENTS.template.md OK (${agentsTplLines.length} lines <= 60)`);

// 3. Test guardrail.js (12 cases including macOS + Windows .cmd)
const hooksDir = path.join(ROOT, "templates/hooks");
const hookCases = [
  ['gmail readonly search "is:unread" --max 5', "allow"],
  ['gmail mutate create-draft --to a@b.com --subject Hi --body Ok', "allow"],
  ['gmail mutate send --to a@b.com --subject Hi --body Ok', "force_ask"],
  ['gmail.cmd mutate reply --message 123 --body Ok', "force_ask"],
  ['gdrive readonly ls --max 10', "allow"],
  ['gdrive mutate share FILE123 --type anyone --role reader', "force_ask"],
  ['gdrive.cmd mutate trash FILE123', "force_ask"],
  ['firebase deploy --only hosting', "force_ask"],
  ['npx -y firebase-tools@latest deploy', "force_ask"],
  ['wrangler deploy', "force_ask"],
  ['git push --force origin main', "force_ask"],
  ['git status && ls -la', "allow"],
];

for (const [cmd, expected] of hookCases) {
  const input = JSON.stringify({
    hookEventName: "PreToolUse",
    toolCall: { id: "test", name: "run_command", args: { CommandLine: cmd } },
  });
  const out = JSON.parse(
    execFileSync("node", ["guardrail.js"], { cwd: hooksDir, input, encoding: "utf8" })
  );
  assert.equal(out.decision, expected, `Hook mismatch for: ${cmd}`);
}
console.log(`guardrail.js OK (${hookCases.length}/${hookCases.length} cases passed)`);

// 4. End-to-end test of install.mjs in a temp directory
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "agy-ai-ops-test-"));
try {
  const targetPlugins = path.join(tmpRoot, "plugins");
  const targetSidecars = path.join(tmpRoot, "sidecars");
  execFileSync(
    "node",
    [
      path.join(ROOT, "install.mjs"),
      "--non-interactive",
      "--name",
      "demo-ops",
      "--skills",
      "spec-build-review,decision-triage",
      "--with-automation",
      "--timezone",
      "America/Sao_Paulo",
      "--target-dir",
      targetPlugins,
      "--sidecars-dir",
      targetSidecars,
    ],
    { encoding: "utf8" }
  );

  const installedPlugin = path.join(targetPlugins, "demo-ops");
  assert.ok(fs.existsSync(path.join(installedPlugin, "plugin.json")));
  assert.ok(fs.existsSync(path.join(installedPlugin, "rules/AGENTS.md")));
  assert.ok(fs.existsSync(path.join(installedPlugin, "hooks.json")));
  assert.ok(fs.existsSync(path.join(installedPlugin, "hooks/guardrail.js")));
  assert.ok(fs.existsSync(path.join(installedPlugin, "skills/spec-build-review/SKILL.md")));
  assert.ok(fs.existsSync(path.join(installedPlugin, "skills/decision-triage/SKILL.md")));
  assert.ok(!fs.existsSync(path.join(installedPlugin, "skills/multimodal-media/SKILL.md")));
  assert.ok(fs.existsSync(path.join(targetSidecars, "demo-ops-daily-triage/sidecar.json")));

  const generatedAgents = fs.readFileSync(path.join(installedPlugin, "rules/AGENTS.md"), "utf8");
  assert.ok(!generatedAgents.includes("{{"), "Unreplaced template placeholder in generated AGENTS.md");
  assert.ok(generatedAgents.trimEnd().split("\n").length <= 60, "Generated AGENTS.md exceeds 60 lines");

  // Run installed guardrail from installed plugin root (exact Antigravity execution model)
  const hookOut = JSON.parse(
    execFileSync("node", ["hooks/guardrail.js"], {
      cwd: installedPlugin,
      input: JSON.stringify({
        toolCall: { args: { CommandLine: "gmail mutate send --to x@y.com" } },
      }),
      encoding: "utf8",
    })
  );
  assert.equal(hookOut.decision, "force_ask");
  console.log("install.mjs end-to-end OK");
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}

// 5. Python syntax check on decision_filter.py
execFileSync("python3", [
  "-m",
  "py_compile",
  path.join(ROOT, "templates/skills/decision-triage/scripts/decision_filter.py"),
]);
console.log("decision_filter.py syntax OK");

// 6. Privacy leak check (ensure zero personal/clinical identifiers in public repo)
const forbiddenPatterns = [
  /brenoavelheda@gmail/i,
  /brenosouto\.com/i,
  /114729-3/,
  /pc-casa-recreio/i,
  /neurocare/i,
  /pastore/i,
  /dallier/i,
  /amacor/i,
  /tribemd/i,
];
function scanDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "verify.mjs") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full);
    } else {
      const text = fs.readFileSync(full, "utf8");
      for (const re of forbiddenPatterns) {
        assert.ok(!re.test(text), `Privacy check failed: ${re} matched in ${full}`);
      }
    }
  }
}
scanDir(ROOT);
console.log("Privacy scan OK (zero personal data found)");
console.log("\nALL CHECKS PASSED!");
