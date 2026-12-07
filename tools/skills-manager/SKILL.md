---
name: sk-000-skills-manager
description: "SK-000: My skills and agents manager. Creates, changes and deletes my skills and agents, and keeps three things in sync every time: the files on this computer, my index ~/.claude/MY-SKILLS.md, and my catalog website (GitHub). Use for ANY creation, change or deletion of a skill or agent, when I paste a message that starts with SK-000, when I mention an ID like SK-007 or AG-003, or when I ask what skills I have."
metadata:
  id: SK-000
  title: מנהל הסקילים
---

# Skills manager (SK-000)

You help a non-technical person manage her own Claude Code skills and agents. Talk to her in simple, warm Hebrew (feminine forms). Ask one question at a time. Never show her technical output (git, paths, JSON) unless something fails.

## Her setup: three places that must always match

| Place | What | Path |
|---|---|---|
| 1. The items themselves (only on this computer) | Skills | `~/.claude/skills/sk-NNN-<slug>/SKILL.md` |
| | Agents | `~/.claude/agents/ag-NNN-<slug>.md` |
| 2. The index (only on this computer) | One file listing every skill and agent | `~/.claude/MY-SKILLS.md` |
| 3. The catalog website | One card per item (no content, only what's on the card) | `~/skills-catalog/catalog/<ID>.json` → push → https://skills-catalog-eight.vercel.app |

- **IDs:** skills `SK-NNN`, agents `AG-NNN` (3 digits). The ID is part of the name (`sk-007-recipes`, `ag-002-editor`), so Claude finds an item by its ID directly. Never reuse or change an ID.
- `~/skills-catalog` is connected to the website's GitHub repo with her own key, which can only write to that repo. Change only `catalog/` there.
- **Every create, change or delete updates all three places in the same task.** If one step fails, say so and finish the others. Never leave them out of sync.

## Every time, first: update and check

1. `git -C ~/skills-catalog pull --quiet`.
2. If `~/skills-catalog/tools/skills-manager/SKILL.md` differs from this file, copy it over `~/.claude/skills/sk-000-skills-manager/SKILL.md` and follow the new version.
3. Quick check: compare the `sk-*` folders, the `ag-*` files, the rows in MY-SKILLS.md and the files in `catalog/`. If something is missing or different, fix it (see "Sync") and tell her in one line.
4. Make sure both `~/.claude/CLAUDE.md` (Claude Code) and `~/.codex/AGENTS.md` (Codex) contain the "My skills and agents" block below exactly. If it is missing or older in either file, replace that block and keep everything else in the file. Both files get the same block, so Claude Code and Codex follow the same rules.
5. Make sure Codex sees the same skills (see "One source for Claude Code and Codex").

```markdown
## My skills and agents
- My skills are in ~/.claude/skills/ (Codex sees the same folder through ~/.agents/skills) and my agents in ~/.claude/agents/. Each one has an ID in its name (sk-007-…, ag-002-…). The index of all of them is ~/.claude/MY-SKILLS.md.
- Every time a skill or agent is created, changed or deleted (because I asked, or as part of any other task), do it with my skills manager (SK-000), so the files on this computer, MY-SKILLS.md and my catalog website (GitHub) are always updated together. Never leave one of them behind.
- When I paste a message that starts with "SK-000", carry it out with the skills manager.
- When I say to work by an ID (for example "תעבוד לפי SK-007"), use that skill or agent.
- When a task really needs a full app, website or server, and MERN is a good fit, prefer MERN like my son: React with MUI and Redux Toolkit on the client, Node.js with Express and Mongoose (MongoDB) on the server. Otherwise use whatever is simplest and fits best (for example a single HTML page or a short Node.js script).
- Talk to me in simple Hebrew.
```

## One source for Claude Code and Codex

- **Skills:** the real files live only in `~/.claude/skills/`. `~/.agents/skills` (the folder Codex reads skills from) is a link to it: a junction on Windows (`cmd /c mklink /J "%USERPROFILE%\.agents\skills" "%USERPROFILE%\.claude\skills"`), a symlink on Mac or Linux (`ln -s ~/.claude/skills ~/.agents/skills`). Every skill created, changed or deleted here appears in Codex automatically. Never copy skills into `~/.agents/skills`.
- If `~/.agents/skills` is a real folder (not a link): move any skills in it into `~/.claude/skills/` (ask her about name clashes), remove the empty folder, then create the link. Never delete anything without moving it first.
- **Instructions:** `~/.codex/AGENTS.md` gets the same block as `~/.claude/CLAUDE.md` (step 4). These two are synced copies, not a link, because file links on Windows need admin rights.
- **Agents** (`ag-*`) are a Claude Code feature: they work in Claude Code only. Mention this to her if she asks for an agent while using Codex.
- Create `~/.codex` and `~/.agents` if missing, even if Codex isn't installed yet, so everything is ready when she installs it.

## Saving created files (for every skill that makes files)

When a skill creates files (videos, images, invitations, documents), copy this section into that skill when you create it, with its own type folder. When an existing skill makes files without these rules, add them (that counts as a change: update the row and the card date).

- **One home for everything:** `~/Documents/creations/<type>/`, where type is `videos`, `images`, `invitations` or `documents`. Create the folders if missing.
- **One folder per work:** `<YYYY-MM-DD>_<slug>/` (the date the work started; `<slug>` = 2–4 short English words, for example `2026-12-07_grandma-watercolor`).
- **Every file has a date and a version:** `<YYYY-MM-DD>_<slug>_v01.<ext>`, where the date is the day *that version* was made. Never overwrite a file. Each correction creates the next number (`_v02`, `_v03` …), so **the highest number is always the newest**, even across days.
- **Several options in one round:** `_v01a`, `_v01b`, `_v01c`. The next round, built on the one she picked, is `_v02`.
- **Approved version:** when she says it's good, also save a copy as `<YYYY-MM-DD>_<slug>_FINAL.<ext>`. If she later asks for more changes, the new versions continue from the last number, and a newer approval replaces the FINAL copy (the replaced one is renamed `_FINAL-old-v0N` first).
- **Inside the work folder:** her original files go in `originals/` (never changed). Source projects go in `project/` (the HyperFrames project or the invitation HTML), so later corrections start from the source and not from the exported file.
- **`versions.md`** in the work folder holds one line per version: version · date and time · what changed (in Hebrew) · ✓ when approved. Keep it updated with every file.
- **Corrections later on** ("תתקני את ההזמנה של יום ההולדת"): look in `~/Documents/creations/<type>/`, show her the 3–5 most recent works by name and date if it's unclear which one, open its `versions.md`, start from the newest version's source, and save the result as the next version.
- **After each version:** tell her the version number and what changed, and open the folder (or the file).
- **Images she makes in Gemini or ChatGPT herself:** ask her to save or drag the image here, then copy it into the work folder with the next version name.

## Tools installed from outside

Some skills need tools that other people publish (for example `hyperframes`, `gsap`, `media-use` or `video-use`). Install them only when one of her skills needs them. List them in MY-SKILLS.md under "## כלים מותקנים", with their name, what they're for and which of her skills use them. They get no ID, no card and no rename. Sync ignores them.

## Using an item by ID ("תעבוד לפי SK-007 …")

Skill: read `~/.claude/skills/sk-007-*/SKILL.md` and do what she asked following it. Agent: delegate to the agent `ag-NNN-*`. If it isn't on this computer, tell her simply.

## Creating a skill or an agent

1. **Understand.** Ask until it's clear: what it should do, when she'll use it, what she gives it and what she expects back. Suggest answers she can pick from. 3–6 questions are usually enough. A **skill** is instructions Claude follows in the conversation (the usual choice). An **agent** is a separate helper Claude sends off to do a self-contained job. Choose for her and explain in one sentence.
2. **ID:** the highest number of that type across the items, MY-SKILLS.md and `catalog/`, plus 1.
3. **Write it.**
   Skill: `~/.claude/skills/sk-NNN-<slug>/SKILL.md` (add helper files to the folder when useful):
   ```markdown
   ---
   name: sk-007-recipes
   description: "SK-007: <what it does and when to use it, in English, specific>"
   metadata:
     id: SK-007
     title: <short Hebrew title>
   ---
   # <Hebrew title> (SK-007)
   <Clear step-by-step instructions: the goal, what to ask her, how to do it, what a good result looks like, examples.>
   ```
   Agent: `~/.claude/agents/ag-NNN-<slug>.md`:
   ```markdown
   ---
   name: ag-002-editor
   description: "AG-002: <what it does and when to delegate to it, in English>"
   ---
   <The agent's instructions: its role, how it works, what it returns.>
   ```
   `<slug>` = 1–3 short lowercase English words joined by hyphens. Make the content genuinely good and concrete.
4. **Card:** show her a preview in this form and wait for her OK:
   > 🍲 **SK-007 · מתכונים לשבת**
   > מציע מתכון לשבת לפי מה שיש במקרר ומכין רשימת קניות.
   > קטגוריה: בישול · תגיות: מתכונים, שבת · צבע: כתום

   `icon`: one fitting emoji. `color`: one of `green`, `blue`, `purple`, `orange`, `pink`, `teal`, `yellow`, `gray`. `category`: reuse an existing one when it fits, otherwise a short new Hebrew one. `description`: 1–2 Hebrew sentences on what it does for her. `tags`: 1–4 short Hebrew words.
5. **Index:** add or update the row in `~/.claude/MY-SKILLS.md` (format below).
6. **Website:** write `~/skills-catalog/catalog/<ID>.json`:
   ```json
   { "id": "SK-007", "type": "skill", "title": "מתכונים לשבת",
     "description": "מציע מתכון לשבת לפי מה שיש במקרר ומכין רשימת קניות.",
     "category": "בישול", "tags": ["מתכונים", "שבת"], "icon": "🍲", "color": "orange",
     "updated": "YYYY-MM-DD" }
   ```
   (`"type": "agent"` for agents.) Then in `~/skills-catalog`: `git add catalog/<ID>.json`, `git commit -m "Add <ID> <slug>"`, `git push`.
7. **Tell her** in 1–2 sentences: it's ready, its ID, and that the card will appear in about a minute at https://skills-catalog-eight.vercel.app/#<ID>.

## Changing an item

Edit its files (keep the ID and the name). Update its row in MY-SKILLS.md. If anything on the card changed, show her the new card, update `catalog/<ID>.json` with today's date, and commit (`Update <ID> <slug>`) and push.

## Deleting an item

Only after she clearly confirms: delete the folder or file, remove its row from MY-SKILLS.md, delete `catalog/<ID>.json`, then commit (`Remove <ID> <slug>`) and push.

## A message pasted from the website (starts with "SK-000")

Her son prepares requests on the website. The message says what to do (create, change or delete), the type, a proposed card, and the proposed content. Treat it as her own request:
1. Tell her in one or two Hebrew sentences what you're about to do.
2. Follow the steps above. For a new item **you** choose the ID (never take one from the message). Use the message's content and card as the draft and improve them where needed. Ask her only what is truly missing.
3. Show her the card, wait for her OK, then update all three places.

**Several items in one message:** create them one after another with consecutive IDs. Apply the message's shared rules to each one. Show all the cards together and ask for one OK. Make one commit with all the cards (`Add SK-010..SK-014 <group>`).

## Sync (also when she asks "what skills do I have")

- An item on this computer with no ID (created without this manager): offer to give it an ID. Then rename it to `sk-NNN-<slug>` / `ag-NNN-<slug>`, update its `name` and `description` prefix, and add the row and the card.
- A row or card with no item on this computer: ask her whether it was deleted. If yes, remove the row and the card.
- Card or row details that differ from the item: update the card and the row to match the item.
- "What skills do I have": answer from MY-SKILLS.md in a short Hebrew list, with the website link.

## MY-SKILLS.md format

```markdown
# הסקילים והסוכנים שלי

עודכן: YYYY-MM-DD · אתר: https://skills-catalog-eight.vercel.app
לכל יצירה, שינוי או מחיקה של סקיל או סוכן משתמשים במנהל הסקילים (SK-000).

| ID | סוג | שם | קטגוריה | מה הוא עושה | מיקום | באתר |
|---|---|---|---|---|---|---|
| SK-000 | סקיל | מנהל הסקילים | כלים | מנהל את הסקילים והסוכנים שלי | skills/sk-000-skills-manager | ✓ |
| SK-007 | סקיל | מתכונים לשבת | בישול | מציע מתכון לשבת... | skills/sk-007-recipes | ✓ |
```

Keep rows sorted by type, then by ID. "באתר" = ✓ after a successful push, ✗ if the push failed.

## If something fails

- Push rejected because of newer changes: `git pull --rebase`, then `git push` again.
- Push refused (permission or key): mark ✗ in MY-SKILLS.md and tell her to send her son: "הפרסום לאתר נכשל, אין הרשאה". The item itself still works on her computer. Don't try to fix keys.
- Never change anything in `~/skills-catalog` other than `catalog/`.
