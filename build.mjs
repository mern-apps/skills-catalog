// Builds the static site: copies site/ to public/ and writes public/data.json
// from catalog/SK-*.json (one entry per skill: the skill files themselves live on her computer).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, 'public');
const dir = path.join(root, 'catalog');
const COLORS = ['green', 'blue', 'purple', 'orange', 'pink', 'teal', 'yellow', 'gray'];
const list = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : []).map((s) => String(s).trim()).filter(Boolean);

const skills = fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => {
      try {
        const s = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^﻿/, ''));
        return [{
          id: s.id || f.replace(/\.json$/, ''),
          type: s.type === 'agent' || /^AG-/.test(s.id || f) ? 'agent' : 'skill',
          title: s.title || s.slug || s.id,
          description: s.description || '',
          category: s.category || 'כללי',
          tags: list(s.tags),
          icon: s.icon || '✨',
          color: COLORS.includes(s.color) ? s.color : 'green',
          updated: s.updated || '',
        }];
      } catch (e) {
        console.warn(`warning: skipped catalog/${f}: ${e.message}`);
        return [];
      }
    }).sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }))
  : [];

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'site'), out, { recursive: true });
fs.writeFileSync(path.join(out, 'data.json'), JSON.stringify({ built: new Date().toISOString(), skills }, null, 2));
console.log(`built: ${skills.length} skills`);
