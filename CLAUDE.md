# Skills Catalog — instructions for Claude

This repo is the **website** of her skills catalog (https://skills-catalog-eight.vercel.app). It holds only a card per skill. The skills themselves live only on her computer (`~/.claude/skills/sk-NNN-<slug>/`).

- `catalog/SK-NNN.json` — one card per skill (id, title, description, category, tags, icon, color, updated). **The only folder her Claude changes.**
- `tools/skill-builder/SKILL.md` — the skill builder (SK-000) installed on her computer. It is the source of truth for how skills and cards are created, changed, deleted and published. Follow it.
- `site/`, `api/`, `build.mjs`, `vercel.json`, `package.json` — the website (maintained by her son). Don't edit.

Messages are not in this repo. They are managed on the website (at most 5 active) and stored in Vercel Blob.
