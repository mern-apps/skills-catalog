# Skills Catalog — instructions for Claude

This repo is only the **public catalog** of her skills: a website (https://skills-catalog-eight.vercel.app) that lists each skill's ID, Hebrew title, description, category and tags.
**The skills themselves live only on her computer**, in `~/.claude/skills/<slug>/SKILL.md`. Never put skill files, prompts or personal content in this repo.

The person you work with is not technical. Talk to her in simple Hebrew (feminine forms), short and friendly, no jargon. Don't show her git output unless something fails.

## The shared key: the skill ID

Every skill has an ID `SK-` + 3 digits (e.g. `SK-007`). The same ID appears in two places:
- her local skill: `metadata.id` in `~/.claude/skills/<slug>/SKILL.md`
- the catalog: `catalog/SK-007.json` in this repo

Never reuse or change an ID. A new skill gets the highest ID found in **both** `~/.claude/skills/*/SKILL.md` and `catalog/*.json` (after `git pull`), plus 1.

## Local skill format (on her computer)

```markdown
---
name: my-skill-slug
description: What the skill does and when to use it.
metadata:
  id: SK-007
  title: שם קצר בעברית
---

# Instructions
...
```

`name` = the folder name (lowercase English letters, digits, hyphens).

## Catalog entry format (this repo)

`catalog/SK-007.json`:

```json
{
  "id": "SK-007",
  "title": "שם קצר בעברית",
  "description": "משפט או שניים בעברית: מה הסקיל עושה",
  "category": "בישול",
  "tags": ["מתכונים", "ארוחות"],
  "updated": "2026-12-04"
}
```

Reuse an existing category when one fits (look at the other catalog files). Only these fields — nothing from the skill's instructions.

## When she says to work by an ID (e.g. "תעבוד לפי SK-007 ...")

Find the folder in `~/.claude/skills/` whose SKILL.md has `metadata.id: SK-007`, read it and do what she asked following it. No git needed. If no local skill has that ID, tell her simply that this skill isn't on this computer.

## When she asks for a new skill

1. `git pull` in `~/skills-catalog`.
2. Ask simple questions, one at a time, until you understand what the skill should do.
3. Pick the next ID (see above) and create `~/.claude/skills/<slug>/SKILL.md` (plus helper files in that folder if needed).
4. Create `catalog/<ID>.json` in this repo.
5. `git add catalog/<ID>.json && git commit -m "Add <ID> <slug>" && git push`.
6. Tell her the ID and the Hebrew title, and that it will appear on the website in about a minute.

## When she changes or deletes a skill

- Change: edit the local skill (keep its ID). If the title, description, category or tags changed, update `catalog/<ID>.json`, commit and push.
- Delete (only after she confirms): delete the local folder and `catalog/<ID>.json`, commit and push.

## Git problems

- Push rejected because of new changes: `git pull --rebase`, then push again.
- Push refused because of permissions: tell her to tell her son that "the push was refused". Don't try to fix keys yourself.

## Never edit

`site/`, `api/`, `build.mjs`, `vercel.json`, `package.json`, this file. Only `catalog/`.
