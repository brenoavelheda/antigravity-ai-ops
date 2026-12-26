#!/usr/bin/env node
/**
 * Cross-platform (macOS / Linux / Windows) deterministic PreToolUse guardrail
 * for Antigravity AI Ops plugins.
 *
 * Reads boolean toggles from ./guardrails.config.json (in hooks/ next to this file).
 * Always exits 0 and emits valid camelCase protojson on stdout.
 */

const fs = require("fs");
const path = require("path");

const DEFAULT_CONFIG = {
  draftOnlyEmail: true,
  driveSafety: true,
  deployGate: true,
  destructiveGitOrShell: true,
};

function loadConfig() {
  try {
    const cfgPath = path.join(__dirname, "guardrails.config.json");
    if (fs.existsSync(cfgPath)) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(cfgPath, "utf8")) };
    }
  } catch {
    // Fall back to safe defaults if config is unreadable
  }
  return DEFAULT_CONFIG;
}

const RULES = {
  gmailDangerous:
    /\bgmail(?:\.(?:cmd|exe))?\s+mutate\s+(?:send|reply|forward|send-draft|send-with-attachment|trash|delete-draft)\b/i,
  gdrivePublicShare:
    /\bgdrive(?:\.(?:cmd|exe))?\s+mutate\s+share\b.*--type(?:=|\s+)anyone\b/i,
  gdriveDestructive:
    /\bgdrive(?:\.(?:cmd|exe))?\s+mutate\s+(?:trash|empty-trash|remove-permission)\b/i,
  deployCommands:
    /\b(?:firebase(?:-tools(?:@[^\s]+)?|\.(?:cmd|exe))?\s+deploy|wrangler\s+deploy|cf\s+deploy|vercel\s+--prod|netlify\s+deploy\s+--prod)\b/i,
  destructiveOps:
    /\b(?:git\s+push\s+(?:--force|-f)\b|git\s+reset\s+--hard\b|rm\s+-rf\s+(?:\/|~|\$HOME)\b)/i,
};

function evaluate(cmd, config) {
  if (!cmd || typeof cmd !== "string") {
    return { decision: "allow" };
  }

  if (config.draftOnlyEmail && RULES.gmailDangerous.test(cmd)) {
    return {
      decision: "force_ask",
      reason:
        "Draft-only guardrail: confirme destinatário, assunto e corpo antes de enviar, responder, encaminhar ou apagar no Gmail. Use `gmail mutate create-draft` para preparo sem envio.",
    };
  }

  if (config.driveSafety && RULES.gdrivePublicShare.test(cmd)) {
    return {
      decision: "force_ask",
      reason:
        "Drive privacy guardrail: `--type anyone` torna o arquivo público. Confirme que não há dados sensíveis antes de compartilhar.",
    };
  }

  if (config.driveSafety && RULES.gdriveDestructive.test(cmd)) {
    return {
      decision: "force_ask",
      reason:
        "Drive safety guardrail: confirme antes de mover para a lixeira, esvaziar lixeira ou remover permissões no Google Drive.",
    };
  }

  if (config.deployGate && RULES.deployCommands.test(cmd)) {
    return {
      decision: "force_ask",
      reason:
        "Deploy gate: confirme que a verificação visual (desktop + mobile) e as checagens de segurança foram concluídas antes do deploy.",
    };
  }

  if (config.destructiveGitOrShell && RULES.destructiveOps.test(cmd)) {
    return {
      decision: "force_ask",
      reason:
        "Destructive command guardrail: confirme explicitamente antes de executar force-push, hard reset ou remoção recursiva crítica.",
    };
  }

  return { decision: "allow" };
}

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  raw += chunk;
});
process.stdin.on("end", () => {
  let out = { decision: "allow" };
  try {
    const payload = raw.trim() ? JSON.parse(raw) : {};
    const cmd = payload?.toolCall?.args?.CommandLine ?? "";
    out = evaluate(String(cmd), loadConfig());
  } catch {
    out = { decision: "allow" };
  }
  process.stdout.write(JSON.stringify(out) + "\n");
});
