# Skills Catalog

A very simple website that lists Claude Code skills by ID, with search and category filter, plus a messages tab with copy-ready instructions.

- Site: https://skills-catalog-eight.vercel.app
- Skills: `skills/<slug>/SKILL.md` (ID in `metadata.id`, format `SK-NNN`)
- Messages: `messages/MSG-NNN.md` (frontmatter `id`, `title`, `date`, optional `pinned: true`; the body is what gets copied)
- Build: `node build.mjs` → `public/` (Vercel runs it on every push to `main`)

Instructions for Claude working in this repo: [CLAUDE.md](CLAUDE.md).
