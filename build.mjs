// Builds the static site: copies site/ to public/ and writes public/data.json
// from skills/*/SKILL.md and messages/*.md. No dependencies.
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const out = path.join(root, 'public');

function unquote(v) {
  v = v.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  return v;
}

// Minimal YAML frontmatter parser: scalars, block scalars (> |), one level of nested maps, [a, b] lists.
export function parse(text) {
  text = text.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const lines = m[1].split('\n');
  const data = {};
  const readBlock = (i, indent) => {
    const parts = [];
    while (i < lines.length && (lines[i].trim() === '' || lines[i].match(/^\s*/)[0].length > indent)) {
      parts.push(lines[i].trim());
      i++;
    }
    return [parts, i];
  };
  const value = (v) => {
    v = v.trim();
    if (v.startsWith('[') && v.endsWith(']')) return v.slice(1, -1).split(',').map(unquote).filter(Boolean);
    return unquote(v);
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const kv = line.match(/^(\s*)([\w-]+):\s*(.*)$/);
    if (!kv || kv[1].length > 0) { i++; continue; }
    const [, , key, raw] = kv;
    if (/^[>|]-?$/.test(raw.trim())) {
      const [parts, next] = readBlock(i + 1, 0);
      data[key] = raw.trim().startsWith('>') ? parts.join(' ').trim() : parts.join('\n').trim();
      i = next;
    } else if (raw.trim() === '') {
      const obj = {};
      i++;
      while (i < lines.length && /^\s+\S/.test(lines[i])) {
        const sub = lines[i].match(/^\s+([\w-]+):\s*(.*)$/);
        if (sub) obj[sub[1]] = value(sub[2]);
        i++;
      }
      data[key] = obj;
    } else {
      data[key] = value(raw);
      i++;
    }
  }
  return { data, body: m[2].trim() };
}

const toList = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : []).map((s) => s.trim()).filter(Boolean);

function readSkills() {
  const dir = path.join(root, 'skills');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'SKILL.md')))
    .map((d) => {
      const { data } = parse(fs.readFileSync(path.join(dir, d.name, 'SKILL.md'), 'utf8'));
      const meta = typeof data.metadata === 'object' ? data.metadata : {};
      const id = meta.id || data.id || '';
      if (!id) console.warn(`warning: skills/${d.name} has no metadata.id`);
      return {
        id,
        slug: data.name || d.name,
        title: meta.title || data.title || data.name || d.name,
        description: data.description || '',
        category: meta.category || data.category || 'כללי',
        tags: toList(meta.tags || data.tags),
        created: meta.created || '',
      };
    })
    .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }));
}

function readMessages() {
  const dir = path.join(root, 'messages');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const { data, body } = parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      return { id: data.id || f.replace(/\.md$/, ''), title: data.title || '', date: data.date || '', pinned: data.pinned === 'true', body };
    })
    .sort((a, b) => (b.pinned - a.pinned) || String(b.date).localeCompare(String(a.date)) || b.id.localeCompare(a.id, undefined, { numeric: true }));
}

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'site'), out, { recursive: true });
const data = { built: new Date().toISOString(), skills: readSkills(), messages: readMessages() };
fs.writeFileSync(path.join(out, 'data.json'), JSON.stringify(data, null, 2));
console.log(`built: ${data.skills.length} skills, ${data.messages.length} messages`);
