# Antigravity AI Ops — Agent Installer Instructions

If the user shared this repository (or cloned/opened it) asking to install, set up, or adapt it:

1. **Do NOT just copy this repository raw into `~/.gemini/config/plugins/`.**
2. **Immediately read `skills/bootstrap-workflow/SKILL.md`** (and `FRAMEWORK.md` if needed) and follow its 4-phase flow.
3. **Match the user's language** automatically during the 4-question interview and in every file you generate.
4. **Build only what the user actually needs** into a new personalized plugin (`~/.gemini/config/plugins/<slug>-ops/` on macOS/Linux, `%USERPROFILE%\.gemini\config\plugins\<slug>-ops\` on Windows):
   - Lean `rules/AGENTS.md` (strictly `<= 60` lines)
   - Configurable cross-platform `hooks.json` + `hooks/guardrail.js`
   - Only the chosen skills from `templates/skills/` plus 1–2 custom domain skills
5. **Verify before finishing**: validate JSON files, confirm `AGENTS.md <= 60` lines, run a quick test on `node hooks/guardrail.js`, and never edit `config.json` directly (any optional scheduled automation must start DISABLED).
