# Skills Catalog

A very simple website that shows a visual card per Claude Code skill (ID, icon, color, Hebrew title, description, category, tags) with search and category filter, plus a messages tab with copy-ready instructions.

- Site: https://skills-catalog-eight.vercel.app (`#SK-007` highlights a card)
- Cards: `catalog/SK-NNN.json`. The skills themselves stay on the owner's computer (`~/.claude/skills/sk-NNN-<slug>/`), linked by ID.
- Skill builder: `tools/skill-builder/SKILL.md` (SK-000), installed on her computer by the setup message. It creates skills locally and pushes their cards here.
- Messages: added and deleted on the site, no login, at most 5 active (`api/messages.js`, private Vercel Blob `messages.json`).
- Build: `node build.mjs` → `public/` (Vercel runs it on every push to `main`).
