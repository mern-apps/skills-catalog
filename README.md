# Skills Catalog

A very simple website that lists Claude Code skills by ID (search + category filter), plus a messages tab with copy-ready instructions.

- Site: https://skills-catalog-eight.vercel.app
- Catalog: `catalog/SK-NNN.json`, one entry per skill (id, title, description, category, tags). The skill files themselves stay on the owner's computer (`~/.claude/skills/`), linked by `metadata.id`.
- Messages: managed on the site (footer → "ניהול", password in the `ADMIN_PASSWORD` env var), stored in a private Vercel Blob (`messages.json`) via `api/messages.js`.
- Build: `node build.mjs` → `public/` (Vercel runs it on every push to `main`).

Instructions for Claude working in this repo: [CLAUDE.md](CLAUDE.md).
