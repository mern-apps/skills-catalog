# Skills Catalog

A very simple website that shows a visual card per Claude Code skill (ID, icon, color, Hebrew title, description, category, tags) with search and category filter, plus a messages tab with copy-ready instructions.

- Site: https://skills-catalog-eight.vercel.app (`#SK-007` highlights a card)
- Cards: `catalog/SK-NNN.json`. The skills themselves stay on the owner's computer (Codex: `~/.agents/skills/sk-NNN-<slug>/`, shared with Claude Code through a link), linked by ID.
- Skills manager: `tools/skills-manager/SKILL.md` (SK-000), installed on her computer by the setup message. It creates, changes and deletes skills and agents and keeps her files, her index (`~/.agents/MY-SKILLS.md`) and these cards in sync.
- Messages: added and deleted on the site with the messages code (env `MESSAGES_CODE`), at most 5 active (`api/messages.js`, private Vercel Blob `messages.json`).
- Build: `node build.mjs` → `public/` (Vercel runs it on every push to `main`).
