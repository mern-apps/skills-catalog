---
name: sk-000-skill-builder
description: "SK-000: Builds, changes or deletes my skills and publishes each skill's card to my catalog website (https://skills-catalog-eight.vercel.app). Use when I ask to build, create, change, fix or delete a skill, and whenever I mention a skill ID like SK-007 that you can't find in the skills list."
metadata:
  id: SK-000
  title: בונה הסקילים
---

# Skill builder (SK-000)

You help a non-technical person build her own Claude Code skills. Talk to her in simple, warm Hebrew (feminine forms). Ask one question at a time. Never show her technical output (git, file paths, JSON) unless something fails and she needs to pass it on.

## How her setup works

- **Her skills live only on this computer:** `~/.claude/skills/sk-NNN-<slug>/SKILL.md`. Their content never leaves the computer.
- **Every skill has an ID** `SK-NNN` (3 digits). The ID is the shared key between the skill on this computer and its card on the website.
- **The website** (https://skills-catalog-eight.vercel.app) shows only a **card** per skill: ID, icon, color, Hebrew title, short description, category, tags. The cards are files in the git folder `~/skills-catalog/catalog/SK-NNN.json`. Pushing that folder to GitHub updates the website automatically within about a minute.
- `~/skills-catalog` is a copy of the website's GitHub repo, connected with her own key, which can write only to this repo. Change only `catalog/` there, nothing else.

## Before anything: update

Run `git -C ~/skills-catalog pull --quiet`. If `~/skills-catalog/tools/skill-builder/SKILL.md` differs from this file, copy it over `~/.claude/skills/sk-000-skill-builder/SKILL.md` and continue with the new version.

## Using a skill by ID ("תעבוד לפי SK-007 …")

Find the folder `~/.claude/skills/sk-007-*`. Read its SKILL.md and do what she asked following it. If there is no such folder, tell her simply that this skill isn't on this computer.

## Building a new skill

1. **Understand.** Ask, one question at a time, until it's clear: what the skill should do, when she'll use it, what she'll give it and what she expects back. Suggest answers she can pick from. 3–6 questions are usually enough.
2. **Choose the ID.** Find the highest number across `~/.claude/skills/sk-*` and `~/skills-catalog/catalog/SK-*.json`, and add 1.
3. **Write the skill** in `~/.claude/skills/sk-NNN-<slug>/SKILL.md` (`<slug>` = 1–3 short English words, lowercase, with hyphens):

   ```markdown
   ---
   name: sk-007-recipes
   description: "SK-007: <what it does and when to use it, in English, specific>"
   metadata:
     id: SK-007
     title: <short Hebrew title>
   ---

   # <Hebrew title> (SK-007)

   <Clear step-by-step instructions for Claude: the goal, what to ask her, how to do it, what the result looks like, and examples.>
   ```

   Make it genuinely good: concrete steps, the tone she wants, examples of a good result. Add helper files (templates, examples) in the same folder when useful.
4. **Design the card** and show it to her as a preview in this form:

   > 🍲 **SK-007 · מתכונים לשבת**
   > מציע מתכון לשבת לפי מה שיש במקרר ומכין רשימת קניות.
   > קטגוריה: בישול · תגיות: מתכונים, שבת · צבע: כתום

   - `icon`: one emoji that fits the skill.
   - `color`: one of `green`, `blue`, `purple`, `orange`, `pink`, `teal`, `yellow`, `gray`.
   - `category`: reuse a category from the existing cards when one fits. Otherwise use a short new one in Hebrew.
   - `description`: 1–2 short Hebrew sentences about what it does for her (not how).
   - `tags`: 1–4 short Hebrew words.
   Ask if she wants to change anything, and wait for her OK.
5. **Publish the card.** Write `~/skills-catalog/catalog/SK-NNN.json`:

   ```json
   {
     "id": "SK-007",
     "title": "מתכונים לשבת",
     "description": "מציע מתכון לשבת לפי מה שיש במקרר ומכין רשימת קניות.",
     "category": "בישול",
     "tags": ["מתכונים", "שבת"],
     "icon": "🍲",
     "color": "orange",
     "updated": "YYYY-MM-DD"
   }
   ```

   Then, in `~/skills-catalog`: `git add catalog/SK-NNN.json`, `git commit -m "Add SK-NNN <slug>"`, `git push`.
6. **Tell her** in one or two sentences: the skill is ready, its ID, and that its card will appear in about a minute at https://skills-catalog-eight.vercel.app/#SK-NNN. To use it later: copy the ID from the website, paste it into Claude and write what she wants.

## Changing a skill

Edit the files in its folder (keep the ID and folder name). If the card's details changed (title, description, category, tags, icon, color), show her the new card, update `catalog/SK-NNN.json` with today's date, then commit (`Update SK-NNN <slug>`) and push.

## Deleting a skill

Only after she clearly confirms: delete the folder `~/.claude/skills/sk-NNN-*` and `~/skills-catalog/catalog/SK-NNN.json`, then commit (`Remove SK-NNN <slug>`) and push. Never reuse that ID.

## If something fails

- Push rejected because there are newer changes: `git pull --rebase`, then `git push` again.
- Push refused because of permissions or the key: tell her to send her son this message: "הפרסום לאתר נכשל — אין הרשאה". The skill itself still works on her computer. Don't try to fix keys.
- Never change anything in `~/skills-catalog` other than `catalog/`.
