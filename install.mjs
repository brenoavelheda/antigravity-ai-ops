#!/usr/bin/env node
/**
 * Antigravity AI Ops — Interactive Zero-Dependency Installer (macOS / Linux / Windows)
 *
 * Generates a personalized Antigravity global plugin under:
 *   ~/.gemini/config/plugins/<plugin-name>/  (or %USERPROFILE%\.gemini\config\plugins\<plugin-name>\)
 *
 * Usage:
 *   node install.mjs
 *   node install.mjs --non-interactive --name my-ops --skills spec-build-review,decision-triage --target-dir /tmp/test-plugins
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATES_DIR = path.join(__dirname, "templates");

const AVAILABLE_SKILLS = [
  { id: "spec-build-review", label: "Spec-first engineering (/grill-me -> SPEC.md -> /swarm -> visual QA)" },
  { id: "decision-triage", label: "High-volume triage with gemini-decision-2 (0 output tokens)" },
  { id: "multimodal-media", label: "Multimodal pipeline (Nano Banana 3, Omni Flash video, Transcribe 1)" },
  { id: "web-visual-qa", label: "Live web & visual QA (desktop + mobile + console checks)" },
  { id: "outreach-drafts", label: "Evidence-backed external outreach (strictly draft-only)" },
];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function slugify(str) {
  return String(str || "my-ops")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "my-ops";
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function defaultPluginsRoot() {
  return path.join(os.homedir(), ".gemini", "config", "plugins");
}

function defaultSidecarsRoot() {
  return path.join(os.homedir(), ".gemini", "config", "sidecars");
}

function detectOsLabel() {
  if (process.platform === "darwin") return "macOS (zsh/POSIX)";
  if (process.platform === "win32") return "Windows (PowerShell/cmd)";
  return "Linux (bash/POSIX)";
}

function defaultCodeDir() {
  return process.platform === "win32" ? "`C:\\projetos\\`" : "`~/projetos/`";
}

function renderTemplate(tpl, vars) {
  let out = tpl;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{{${k}}}`, v);
  }
  return out;
}

async function collectInteractive() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log("\n=== Antigravity AI Ops — Instalador Personalizado ===\n");
    const rawName = (await rl.question("1. Nome do seu plugin (ex.: meu-ops) [meu-ops]: ")).trim();
    const pluginName = slugify(rawName || "meu-ops");

    const displayName =
      (await rl.question(`2. Nome de exibição [${pluginName}]: `)).trim() || pluginName;

    const language =
      (await rl.question("3. Idioma padrão das respostas [PT-BR]: ")).trim() || "PT-BR";

    const osSummary =
      (await rl.question(`4. Sistema(s) operacional(is) [${detectOsLabel()}]: `)).trim() ||
      detectOsLabel();

    const codeDir =
      (await rl.question(`5. Pasta principal de projetos [${defaultCodeDir()}]: `)).trim() ||
      defaultCodeDir();

    const toolsSummary =
      (await rl.question("6. Ferramentas que você usa (ex.: Gmail, Drive, GitHub, Firebase) [Gmail, Google Drive, GitHub]: ")).trim() ||
      "Gmail, Google Drive, GitHub";

    console.log("\n7. Escolha os módulos de skills (números separados por vírgula, ou 'all' para todos):");
    AVAILABLE_SKILLS.forEach((s, idx) => console.log(`   ${idx + 1}. ${s.id} — ${s.label}`));
    const skillChoice = (await rl.question("   Seleção [all]: ")).trim() || "all";

    let selectedSkills;
    if (skillChoice.toLowerCase() === "all") {
      selectedSkills = AVAILABLE_SKILLS.map((s) => s.id);
    } else {
      const picks = skillChoice
        .split(",")
        .map((x) => parseInt(x.trim(), 10) - 1)
        .filter((idx) => idx >= 0 && idx < AVAILABLE_SKILLS.length);
      selectedSkills = picks.length
        ? [...new Set(picks.map((i) => AVAILABLE_SKILLS[i].id))]
        : AVAILABLE_SKILLS.map((s) => s.id);
    }

    const yn = async (prompt, def = true) => {
      const hint = def ? "[S/n]" : "[s/N]";
      const ans = (await rl.question(`${prompt} ${hint}: `)).trim().toLowerCase();
      if (!ans) return def;
      return ans.startsWith("s") || ans.startsWith("y");
    };

    console.log("\n8. Travas determinísticas de segurança (hooks.json):");
    const guardrails = {
      draftOnlyEmail: await yn("   - Bloquear envio/exclusão direta no Gmail (permitir rascunhos)?", true),
      driveSafety: await yn("   - Exigir confirmação para link público ou lixeira no Drive?", true),
      deployGate: await yn("   - Exigir confirmação antes de comandos de deploy (Firebase/Cloudflare/Vercel)?", true),
      destructiveGitOrShell: await yn("   - Exigir confirmação para git push --force / reset --hard?", true),
    };

    const createAutomation = await yn(
      "\n9. Criar template de automação matinal (inicia DESABILITADA até você ativar)?",
      false
    );
    let timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Sao_Paulo";
    if (createAutomation) {
      timezone = (await rl.question(`   - Fuso horário IANA [${timezone}]: `)).trim() || timezone;
    }

    return {
      pluginName,
      displayName,
      language,
      osSummary,
      codeDir,
      toolsSummary,
      selectedSkills,
      guardrails,
      createAutomation,
      timezone,
      targetDir: defaultPluginsRoot(),
      sidecarsDir: defaultSidecarsRoot(),
    };
  } finally {
    rl.close();
  }
}

function buildConfigFromArgs(args) {
  const pluginName = slugify(args.name || "my-ops");
  const allSkillIds = AVAILABLE_SKILLS.map((s) => s.id);
  const selectedSkills = args.skills
    ? String(args.skills)
        .split(",")
        .map((s) => s.trim())
        .filter((s) => allSkillIds.includes(s))
    : allSkillIds;

  return {
    pluginName,
    displayName: args["display-name"] || pluginName,
    language: args.language || "PT-BR",
    osSummary: args.os || detectOsLabel(),
    codeDir: args["code-dir"] || defaultCodeDir(),
    toolsSummary: args.tools || "Gmail, Google Drive, GitHub",
    selectedSkills: selectedSkills.length ? selectedSkills : allSkillIds,
    guardrails: {
      draftOnlyEmail: args["no-email-guard"] ? false : true,
      driveSafety: args["no-drive-guard"] ? false : true,
      deployGate: args["no-deploy-guard"] ? false : true,
      destructiveGitOrShell: args["no-git-guard"] ? false : true,
    },
    createAutomation: Boolean(args["with-automation"]),
    timezone: args.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Sao_Paulo",
    targetDir: args["target-dir"] ? path.resolve(args["target-dir"]) : defaultPluginsRoot(),
    sidecarsDir: args["sidecars-dir"] ? path.resolve(args["sidecars-dir"]) : defaultSidecarsRoot(),
  };
}

export function installPlugin(cfg) {
  const pluginDir = path.join(cfg.targetDir, cfg.pluginName);
  fs.mkdirSync(path.join(pluginDir, "rules"), { recursive: true });
  fs.mkdirSync(path.join(pluginDir, "hooks"), { recursive: true });
  fs.mkdirSync(path.join(pluginDir, "skills"), { recursive: true });

  // 1. plugin.json
  const manifest = {
    name: cfg.pluginName,
    displayName: cfg.displayName,
    version: "1.0.0",
    description: `Personalized Antigravity AI Ops workflow plugin (${cfg.selectedSkills.join(", ")}).`,
    suggestedPrompts: [
      "Faça uma triagem rápida das minhas pendências prioritárias (máx. 4–5 ações para hoje)",
      "Vamos especificar uma nova feature usando /grill-me, SPEC.md e verificação visual",
      "Aplique o pré-filtro gemini-decision-2 neste lote antes de analisar os itens relevantes",
    ],
  };
  fs.writeFileSync(path.join(pluginDir, "plugin.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

  // 2. rules/AGENTS.md (<60 lines)
  const agentsTpl = fs.readFileSync(path.join(TEMPLATES_DIR, "rules", "AGENTS.template.md"), "utf8");
  const agentsMd = renderTemplate(agentsTpl, {
    DISPLAY_NAME: cfg.displayName,
    OS_SUMMARY: cfg.osSummary,
    CODE_DIR: cfg.codeDir,
    TOOLS_SUMMARY: cfg.toolsSummary,
    LANGUAGE: cfg.language,
    EXTRA_GUARDRAIL: "Limite listas diárias de ação a 4–5 itens prioritários.",
  });
  fs.writeFileSync(path.join(pluginDir, "rules", "AGENTS.md"), agentsMd, "utf8");

  // 3. hooks.json + hooks/guardrail.js + hooks/guardrails.config.json
  fs.copyFileSync(path.join(TEMPLATES_DIR, "hooks", "hooks.json"), path.join(pluginDir, "hooks.json"));
  fs.copyFileSync(
    path.join(TEMPLATES_DIR, "hooks", "guardrail.js"),
    path.join(pluginDir, "hooks", "guardrail.js")
  );
  fs.writeFileSync(
    path.join(pluginDir, "hooks", "guardrails.config.json"),
    JSON.stringify(cfg.guardrails, null, 2) + "\n",
    "utf8"
  );

  // 4. Selected skills
  for (const skillId of cfg.selectedSkills) {
    const srcSkill = path.join(TEMPLATES_DIR, "skills", skillId);
    const destSkill = path.join(pluginDir, "skills", skillId);
    if (fs.existsSync(srcSkill)) {
      copyDirRecursive(srcSkill, destSkill);
    }
  }

  // 5. Optional scheduled automation (created DISABLED — never touches config.json)
  let sidecarPath = null;
  if (cfg.createAutomation) {
    const sidecarId = `${cfg.pluginName}-daily-triage`;
    const sidecarDir = path.join(cfg.sidecarsDir, sidecarId);
    fs.mkdirSync(sidecarDir, { recursive: true });
    const tpl = JSON.parse(
      fs.readFileSync(path.join(TEMPLATES_DIR, "automations", "daily-triage.sidecar.json"), "utf8")
    );
    tpl.args[0] = `CRON_TZ=${cfg.timezone} 0 8 * * 1-5`;
    tpl.display_name = `${cfg.displayName} — Daily Triage`;
    sidecarPath = path.join(sidecarDir, "sidecar.json");
    fs.writeFileSync(sidecarPath, JSON.stringify(tpl, null, 2) + "\n", "utf8");
  }

  return { pluginDir, sidecarPath };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cfg = args["non-interactive"] ? buildConfigFromArgs(args) : await collectInteractive();
  const { pluginDir, sidecarPath } = installPlugin(cfg);

  console.log(`\n✅ Plugin instalado com sucesso em: ${pluginDir}`);
  console.log(`   - Regras enxutas: ${path.join(pluginDir, "rules", "AGENTS.md")}`);
  console.log(`   - Guardrails:     ${path.join(pluginDir, "hooks.json")}`);
  console.log(`   - Skills ativas:  ${cfg.selectedSkills.join(", ")}`);
  if (sidecarPath) {
    console.log(`   - Automação (DESABILITADA): ${sidecarPath}`);
    console.log("     Abra o painel Automations no Antigravity para revisar e habilitar.");
  }
  console.log("\nAbra uma nova conversa no Antigravity — seu plugin já será carregado automaticamente.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error("Erro na instalação:", err.message);
    process.exit(1);
  });
}
