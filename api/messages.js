// Messages for the catalog, stored as one private JSON file in Vercel Blob.
// GET: list. POST {title, body, pinned}: add (only while fewer than MAX are active). DELETE ?id=MSG-001: remove.
// POST and DELETE need the x-code header (MESSAGES_CODE env).
import { get, put } from '@vercel/blob';
import { timingSafeEqual, createHash } from 'node:crypto';

const FILE = 'messages.json';
const MAX = 5;

async function load() {
  const res = await get(FILE, { access: 'private', useCache: false });
  if (!res || !res.stream) return { next: 1, messages: [] };
  return JSON.parse(await new Response(res.stream).text());
}

const save = (data) => put(FILE, JSON.stringify(data, null, 2), {
  access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json',
});

function codeOk(req) {
  const given = String(req.headers['x-code'] || '');
  const real = process.env.MESSAGES_CODE || '';
  if (!given || !real) return false;
  const h = (s) => createHash('sha256').update(s).digest();
  return timingSafeEqual(h(given), h(real));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

const sorted = (list) => [...list].sort((a, b) => (b.pinned - a.pinned) || b.created.localeCompare(a.created));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const data = await load();
      return res.status(200).json({ messages: sorted(data.messages), max: MAX });
    }

    if (!codeOk(req)) return res.status(401).json({ message: 'קוד שגוי' });

    if (req.method === 'POST') {
      const body = await readBody(req);
      if (body.check) return res.status(200).json({ ok: true });
      const title = String(body.title || '').trim().slice(0, 120);
      const text = String(body.body || '').trim().slice(0, 20000);
      if (!title || !text) return res.status(400).json({ message: 'צריך כותרת ותוכן' });
      const data = await load();
      if (data.messages.length >= MAX) return res.status(409).json({ message: `אפשר עד ${MAX} הודעות. מחקי הודעה ישנה קודם.` });
      const msg = {
        id: 'MSG-' + String(data.next).padStart(3, '0'),
        title, body: text, pinned: !!body.pinned, created: new Date().toISOString(),
      };
      data.next += 1;
      data.messages.push(msg);
      await save(data);
      return res.status(201).json({ message: msg });
    }

    if (req.method === 'DELETE') {
      const id = String(req.query.id || '');
      const data = await load();
      const before = data.messages.length;
      data.messages = data.messages.filter((m) => m.id !== id);
      if (data.messages.length === before) return res.status(404).json({ message: 'ההודעה לא נמצאה' });
      await save(data);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ message: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'שגיאת שרת' });
  }
}
