# Skills Catalog — instructions for Claude

This repo is the **website** of mom's skills catalog (https://skills-catalog-eight.vercel.app). It holds only a card per skill or agent. The items themselves live only on her computer (`~/.claude/skills/sk-NNN-<slug>/`, `~/.claude/agents/ag-NNN-<slug>.md`), indexed in her `~/.claude/MY-SKILLS.md`.

- `catalog/<ID>.json` — one card per item (id, type, title, description, category, tags, icon, color, updated). **The only folder her Claude changes.**
- `tools/skills-manager/SKILL.md` — her skills manager (SK-000), installed on her computer by the setup message and self-updating from here. It is the source of truth for how items, her index and cards are created, changed, deleted and synced.
- `site/`, `api/`, `build.mjs`, `vercel.json`, `package.json` — the website (maintained by her son). Her Claude doesn't edit them.
- Her skills also serve Codex: `~/.agents/skills` is a junction/symlink to `~/.claude/skills`, and `~/.codex/AGENTS.md` carries the same block as `~/.claude/CLAUDE.md` (kept in sync by the manager).
- Messages are not in this repo. They are managed on the site (at most 5 active; adding and deleting need the messages code, stored only in Vercel env `MESSAGES_CODE` and the gitignored `.env.local`) and stored in Vercel Blob `messages.json`.

## The user's skill in this project

**`mom-skill-message`** (project skill, managed in the Claude Library). Use it to prepare a skill, agent or change for mom and post it as a site message that her skills manager carries out. It is also used to list or delete messages.
