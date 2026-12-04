// Messages for the catalog, stored as one private JSON file in Vercel Blob.
// GET: list (public). POST {title, body, pinned}: add. DELETE ?id=MSG-001: remove.
// POST and DELETE need the x-admin-password header (ADMIN_PASSWORD env).
import { get, put } from '@vercel/blob';
import { timingSafeEqual, createHash } from 'node:crypto';

const FILE = 'messages.json';

async function load() {
  const res = await get(FILE, { access: 'private', useCache: false });
  if (!res || !res.stream) return { next: 1, messages: [] };
  return JSON.parse(await new Response(res.stream).text());
}

const save = (data) => put(FILE, JSON.stringify(data, null, 2), {
  access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json',
});

function isAdmin(req) {
  const given = String(req.headers['x-admin-password'] || '');
  const real = process.env.ADMIN_PASSWORD || '';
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
      return res.status(200).json({ messages: sorted(data.messages) });
    }
    if (!isAdmin(req)) return res.status(401).json({ message: 'סיסמה שגויה' });

    if (req.method === 'POST') {
      const body = await readBody(req);
      if (body.check) return res.status(200).json({ ok: true });
      const title = String(body.title || '').trim();
      const text = String(body.body || '').trim();
      if (!title || !text) return res.status(400).json({ message: 'צריך כותרת ותוכן' });
      const data = await load();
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
