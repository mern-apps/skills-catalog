# Skills Catalog — instructions for AI agents (Codex first, Claude Code ready)

This repo is the **website** of mom's skills catalog (https://skills-catalog-eight.vercel.app). It holds only a card per skill or agent. She works in **Codex**, and everything is also prepared for Claude Code from the same source:

- Skills (source): `~/.agents/skills/sk-NNN-<slug>/`. `~/.claude/skills` is a junction or symlink to it.
- Agents (source): `~/.codex/agents/ag-NNN-<slug>.toml`. A Claude copy `~/.claude/agents/ag-NNN-<slug>.md` is generated only if `~/.claude` exists.
- Rules (source): `~/.codex/AGENTS.md`. `~/.claude/CLAUDE.md` imports it with `@~/.codex/AGENTS.md`.
- Index: `~/.agents/MY-SKILLS.md`.

In this repo:
- `catalog/<ID>.json` — one card per item (id, type, title, description, category, tags, icon, color, updated). **The only folder her agent changes.**
- `tools/skills-manager/SKILL.md` — her skills manager (SK-000), installed by the setup message and self-updating from here. It is the source of truth for how items, her index and the cards are created, changed, deleted and synced.
- `site/`, `api/`, `build.mjs`, `vercel.json`, `package.json` — the website (maintained by her son). Her agent doesn't edit them.
- Messages are not in this repo. They are managed on the site (at most 5 active; adding and deleting need the messages code, stored only in Vercel env `MESSAGES_CODE` and the gitignored `.env.local`) and stored in Vercel Blob `messages.json`.
