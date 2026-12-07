// Header image: upload a photo (behind the messages code), choose a style, generate with OpenAI
// (directly with her API key, or through ChatGPT), and keep ONE image as the site header.
// Everything is stored in this browser only (IndexedDB + localStorage).
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
  const toast = (t) => { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2400); };

  const BANNER = ' Wide landscape banner composition (3:2), the main subject slightly off-center with calm, uncluttered space around it, beautiful light, high detail. No text, no letters, no watermark.';
  const STYLES = [
    { id: 'real', icon: '📷', name: 'ריאליסטי', prompt: 'Turn this photo into a stunning professional photograph. Keep every person exactly recognizable (same face, features, hair and expression). Natural skin texture, soft golden-hour light, shallow depth of field like an 85mm lens, gentle natural color grade, clean pleasant background.' + BANNER },
    { id: 'pixar', icon: '🧸', name: 'אנימציה תלת־ממדית (פיקסאר)', prompt: 'Transform this photo into a 3D animated feature film style scene: stylized proportions, large expressive eyes, soft subsurface skin, rounded shapes, warm cinematic lighting with rim light, rich but soft colors, playful heartwarming mood. Keep each person\'s recognizable features (hair, glasses, smile, clothing colors). Original characters only, not any existing movie character.' + BANNER },
    { id: 'water', icon: '🎨', name: 'צבעי מים', prompt: 'Transform this photo into a loose watercolor painting: wet-on-wet blooms, visible cold-press paper texture, soft bleeding edges, a limited harmonious palette, areas of white paper left unpainted, delicate fine ink outlines. Keep the people recognizable.' + BANNER },
    { id: 'book', icon: '📖', name: 'איור לספר ילדים', prompt: 'Transform this photo into a warm children\'s book illustration: soft gouache textures, gentle rounded shapes, cozy colors, friendly expressions, small whimsical details. Keep each person\'s recognizable features.' + BANNER },
    { id: 'restore', icon: '🖼️', name: 'שחזור ושיפור', prompt: 'Restore this photograph: remove scratches, dust, stains and tears, fix fading and contrast, gently sharpen, and colorize with natural, period-appropriate colors if it is black and white. Keep every face, expression and detail exactly the same; do not add or remove anything. Present it as a wide landscape image, extending the background naturally only if needed. No text, no watermark.' },
  ];

  // ---------- storage (IndexedDB) ----------
  const db = () => new Promise((res, rej) => { const r = indexedDB.open('tova-site', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idb = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction('kv', mode); const req = fn(tx.objectStore('kv')); tx.oncomplete = () => res(req && req.result); tx.onerror = () => rej(tx.error); }); };
  const loadHeader = () => idb('readonly', (s) => s.get('header')).catch(() => null);
  const saveHeader = (v) => idb('readwrite', (s) => s.put(v, 'header'));
  const clearHeader = () => idb('readwrite', (s) => s.delete('header'));

  let heroUrl = null;
  async function showHero() {
    const h = await loadHeader();
    if (heroUrl) URL.revokeObjectURL(heroUrl);
    heroUrl = h && h.blob ? URL.createObjectURL(h.blob) : null;
    $('hero').hidden = !heroUrl;
    if (heroUrl) $('hero-img').src = heroUrl;
    return h;
  }

  // ---------- state ----------
  const st = { open: false, verified: false, file: null, fileUrl: null, style: null, route: null, busy: false, result: null, resultUrl: null, err: '' };
  const style = () => STYLES.find((s) => s.id === st.style);

  async function verify(code) {
    const r = await fetch('/api/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-code': code }, body: '{"check":true}' });
    return r.ok;
  }

  async function shrink(file, max = 1600) {
    const img = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.92));
  }

  async function generate() {
    const key = ls.get('openaiKey');
    st.busy = true; st.err = ''; render();
    try {
      const src = await shrink(st.file);
      let model = 'gpt-image-2', data;
      for (let attempt = 0; attempt < 2; attempt++) {
        const fd = new FormData();
        fd.append('model', model); fd.append('image', src, 'photo.jpg'); fd.append('prompt', style().prompt);
        fd.append('size', '1536x1024'); fd.append('quality', 'medium');
        const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: fd });
        data = await r.json().catch(() => ({}));
        if (r.ok) break;
        const msg = (data.error && data.error.message) || '';
        if (r.status === 401) { ls.set('openaiKey', null); throw new Error('המפתח של OpenAI לא תקין. הדביקי אותו שוב.'); }
        if (attempt === 0 && /model/i.test(msg)) { model = 'gpt-image-1'; continue; }
        if (/billing|quota|credit/i.test(msg)) throw new Error('בחשבון ה-API של OpenAI אין יתרה. אפשר להוסיף יתרה באתר של OpenAI, או ליצור את התמונה דרך ChatGPT.');
        throw new Error(msg || 'היצירה נכשלה. נסי שוב.');
      }
      const b64 = data.data && data.data[0] && data.data[0].b64_json;
      if (!b64) throw new Error('לא התקבלה תמונה. נסי שוב.');
      setResult(await (await fetch('data:image/png;base64,' + b64)).blob());
    } catch (e) { st.err = e.message; }
    st.busy = false; render();
  }

  function setResult(blob) {
    if (st.resultUrl) URL.revokeObjectURL(st.resultUrl);
    st.result = blob; st.resultUrl = URL.createObjectURL(blob);
  }

  // ---------- UI ----------
  function render() {
    const p = $('h-panel');
    p.hidden = !st.open;
    $('h-open').textContent = st.open ? 'סגירה' : '🖼️ תמונת כותרת';
    if (!st.open) return;
    if (!st.verified) {
      p.innerHTML = `<h3>תמונת כותרת לאתר</h3>
        <p class="hint">העלי תמונה, בחרי סגנון, והאתר ייצור ממנה תמונה חדשה שתופיע למעלה. התמונה נשמרת רק בדפדפן הזה.</p>
        <form id="h-code" class="wrapbtns"><input name="code" type="password" inputmode="numeric" placeholder="קוד" aria-label="קוד" required style="max-width:200px">
        <button class="btn primary">המשך</button></form>`;
      return;
    }
    const hasKey = !!ls.get('openaiKey');
    let html = `<h3>1. העלי תמונה</h3>
      <div class="wrapbtns"><label class="btn ghost">בחירת תמונה<input type="file" id="h-file" accept="image/*" hidden></label>
      <button class="btn ghost" data-h="remove">הסרת תמונת הכותרת הנוכחית</button></div>`;
    if (st.fileUrl) html += `<div class="previews"><img src="${st.fileUrl}" alt="התמונה שהעלית"></div>`;
    if (st.file) html += `<h3>2. באיזה סגנון?</h3><div class="styles">${STYLES.map((s) =>
      `<button class="style" data-style="${s.id}" aria-pressed="${s.id === st.style}"><span aria-hidden="true">${s.icon}</span>${esc(s.name)}</button>`).join('')}</div>`;
    if (st.style) {
      html += `<h3>3. יצירת התמונה</h3>`;
      if (hasKey) {
        html += `<div class="wrapbtns"><button class="btn primary" data-h="gen" ${st.busy ? 'disabled' : ''}>${st.busy ? '<span class="spin"></span> יוצרת… (עד דקה)' : 'צרי תמונה'}</button>
          <button class="btn ghost" data-h="chatgpt">דרך ChatGPT במקום</button>
          <button class="btn ghost" data-h="forget">החלפת מפתח OpenAI</button></div>`;
      } else {
        html += `<p class="hint">אפשר ליצור דרך ChatGPT (החשבון שכבר יש לך, בלי הגדרות), או ישירות כאן עם מפתח API של OpenAI.</p>
          <div class="wrapbtns"><button class="btn primary" data-h="chatgpt">דרך ChatGPT</button><button class="btn ghost" data-h="keyform">יש לי מפתח API</button></div>`;
        if (st.route === 'key') html += `<form id="h-key" class="wrapbtns"><input name="key" type="password" placeholder="sk-…" aria-label="מפתח OpenAI API" required style="max-width:340px">
          <button class="btn primary">שמירה</button></form>
          <p class="hint">המפתח נשמר רק בדפדפן הזה ונשלח רק ל-OpenAI. יוצרים אותו ב-platform.openai.com/api-keys. שימוש ב-API מחויב בנפרד מהמנוי ל-ChatGPT, בערך כמה סנטים לתמונה.</p>`;
      }
      if (st.route === 'chatgpt') html += `<ol>
          <li>העתיקי את ההוראה: <button class="copy" data-h="copyprompt">העתקה</button></li>
          <li>פתחי את <a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a>, צרפי את אותה תמונה, הדביקי ושלחי.</li>
          <li>שמרי את התמונה שהתקבלה למחשב והעלי אותה כאן: <label class="btn ghost">העלאת התוצאה<input type="file" id="h-result" accept="image/*" hidden></label></li>
        </ol><pre>${esc(style().prompt)}</pre>`;
    }
    if (st.err) html += `<p class="hint" style="color:var(--danger)">${esc(st.err)}</p>`;
    if (st.resultUrl) html += `<h3>4. התוצאה</h3><div class="previews"><img src="${st.resultUrl}" alt="התמונה שנוצרה"></div>
      <div class="wrapbtns"><button class="btn primary" data-h="use">שימי ככותרת</button>${hasKey ? '<button class="btn ghost" data-h="gen">ניסיון נוסף</button>' : ''}</div>`;
    p.innerHTML = html;
  }

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'h-open') {
      st.open = !st.open;
      if (st.open && !st.verified && ls.get('msgCode')) st.verified = await verify(ls.get('msgCode')).catch(() => false);
      return render();
    }
    if (b.dataset.style) { st.style = b.dataset.style; st.err = ''; return render(); }
    const a = b.dataset.h; if (!a) return;
    if (a === 'gen') return generate();
    if (a === 'chatgpt') { st.route = 'chatgpt'; return render(); }
    if (a === 'keyform') { st.route = 'key'; return render(); }
    if (a === 'forget') { ls.set('openaiKey', null); st.route = 'key'; return render(); }
    if (a === 'copyprompt') { try { await navigator.clipboard.writeText(style().prompt); toast('ההוראה הועתקה'); } catch { toast('סמני את הטקסט והעתיקי ידנית'); } return; }
    if (a === 'use') {
      await saveHeader({ blob: st.result, style: st.style, created: new Date().toISOString() });
      await showHero(); toast('תמונת הכותרת עודכנה');
      st.open = false; st.file = null; st.style = null; st.route = null; st.result = null; st.resultUrl = null; return render();
    }
    if (a === 'remove') { if (!confirm('להסיר את תמונת הכותרת?')) return; await clearHeader(); await showHero(); toast('תמונת הכותרת הוסרה'); }
  });

  document.addEventListener('submit', async (e) => {
    const f = e.target;
    if (f.id === 'h-code') {
      e.preventDefault();
      const code = f.code.value.trim();
      if (await verify(code).catch(() => false)) { ls.set('msgCode', code); st.verified = true; render(); }
      else toast('קוד שגוי');
    } else if (f.id === 'h-key') {
      e.preventDefault();
      ls.set('openaiKey', f.key.value.trim()); st.route = null; toast('המפתח נשמר בדפדפן הזה'); render();
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'h-file' && t.files[0]) {
      if (st.fileUrl) URL.revokeObjectURL(st.fileUrl);
      st.file = t.files[0]; st.fileUrl = URL.createObjectURL(st.file); st.result = null; st.resultUrl = null; st.err = ''; render();
    } else if (t.id === 'h-result' && t.files[0]) { setResult(t.files[0]); render(); }
  });

  showHero();
})();
