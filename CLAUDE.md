# Skills Catalog — instructions for Claude

This repo is a catalog of Claude Code skills, shown as a website: https://skills-catalog-eight.vercel.app
The person you work with is not technical. Always talk to her in simple Hebrew (feminine forms), short and friendly, no jargon. Never show her git output unless something fails.

## What lives here

- `skills/<slug>/SKILL.md` — one folder per skill. **This is the only folder you create or change.**
- `messages/` — messages her son writes for her. Read-only for you. Never edit.
- `site/`, `build.mjs`, `vercel.json` — the website. Never edit.

Every push to `main` updates the website automatically within about a minute.

## Skill format

```markdown
---
name: my-skill-slug
description: What the skill does and when to use it (one or two sentences, English or Hebrew).
metadata:
  id: SK-007
  title: שם קצר בעברית
  category: בישול
  tags: "מתכונים, ארוחות"
  created: "2026-12-04"
---

# Instructions for Claude
...
```

Rules:
- `name` = the folder name: lowercase English letters, digits and hyphens.
- **ID:** `SK-` + 3 digits. A new skill gets the highest existing ID + 1 (check every `skills/*/SKILL.md` after `git pull`). Never reuse or change an ID.
- `category`: reuse an existing category if one fits; otherwise make a short new one in Hebrew.
- `title` in Hebrew — it is what she sees on the website.
- Keep the description clear: it is how Claude decides when to use the skill.

## When she pastes an ID (e.g. `SK-007`)

1. `git pull` in this repo.
2. Find the skill whose `metadata.id` matches.
3. Make sure it is installed: copy `skills/<slug>/` to `~/.claude/skills/<slug>/` (overwrite).
4. Read its SKILL.md and use it — ask her what she wants to do with it if that isn't clear.

## When she asks for a new skill (or to change one)

1. `git pull`.
2. Talk with her until you understand what the skill should do. Ask one simple question at a time.
3. Create or edit `skills/<slug>/SKILL.md` (and any helper files in that folder). When editing, keep the ID.
4. Copy the folder to `~/.claude/skills/<slug>/`.
5. Commit only that folder: `git add skills/<slug> && git commit -m "Add SK-007 <slug>"` (or "Update …"), then `git push`.
6. Tell her: the ID, the Hebrew title, and that it will appear on the website in about a minute.

If the push is rejected because of new changes: `git pull --rebase`, then push again. If it fails because of permissions, tell her to send a message to her son that "the push was refused" — don't try to fix keys yourself.

## Keeping her skills in sync

At the start of any catalog work, after `git pull`, copy every folder in `skills/` to `~/.claude/skills/` so her installed skills match the catalog.
