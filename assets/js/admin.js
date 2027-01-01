'use strict';
(() => {
const S = structuredClone(D);
const panel = $('#panel'), tabs = $('#tabs');
let toastTimer;
const toast = m => { $('#toast').textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').textContent = '', 5000); };
function save() {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(S)); applyTheme(S.theme); }
  catch { toast('Browser storage is full. Use smaller images, or export your JSON.'); }
}

/* field definitions: key, label, type */
const F = {
  brand: [['name','Company name'],['tagline','Tagline'],['logo','Logo','image'],['heroEyebrow','Hero small text'],['heroTitle','Hero title'],['heroHighlight','Hero highlighted text'],['heroText','Hero description','area'],['aboutTitle','About title'],['aboutText','About text','area'],['mission','Mission','area'],['vision','Vision','area'],],
  contact: [['phone','Phone'],['whatsapp','WhatsApp number (with country code)'],['email','Email / Gmail'],['address','Address','area'],['hours','Working hours'],['mapEmbedUrl','Google Maps embed URL']],
  social: [['facebook','Facebook'],['instagram','Instagram'],['linkedin','LinkedIn'],['youtube','YouTube'],['x','X (Twitter)']],
  theme: [['primary','Blue','color'],['secondary','Violet','color'],['accent','Highlight','color'],['ink','Text / dark','color'],['background','Background','color'],['radius','Corner roundness','number'],['animations','Animations','check']]
};
const LISTS = {
  services: [['title','Title'],['category','Category'],['image','Image','image'],['summary','Short description','area'],['description','Full description','area'],['features','Features (one per line)','lines'],['featured','Show on home page','check']],
  industries: [['title','Title'],['description','Description','area']],
  process: [['title','Step title'],['description','Description','area']],
  jobs: [['title','Job title'],['location','Location'],['description','Description','area']],
  testimonials: [['name','Client name'],['role','Role / company'],['quote','Quote (real client feedback only)','area']]
};
Object.assign(LISTS, {
  menu: [['title','Menu name'],['link','Link (page.html or https://...)'],['show','Show','check']],
  columns: [['title','Column heading'],['links','Links, one per line:  Name | page.html','lines']],
  stats: [['value','Number (example: 10+)'],['label','Label']]
});
const FORM = {
  menuButton: [['title','Button text'],['link','Button link'],['show','Show button','check']],
  leader: [['show','Show this section','check'],['label','Small heading'],['name','Name'],['role','Job title'],['company','Company'],['photo','Photo','image'],['bio','About this person','area'],['badgeTitle','Photo badge title'],['badgeText','Photo badge text'],['linkedin','LinkedIn link']],
  footer: [['showSocial','Show social icons','check'],['showServices','Show services column','check'],['servicesTitle','Services heading'],['servicesCount','Number of services','number'],['showContact','Show contact column','check'],['contactTitle','Contact heading'],['copyright','Copyright line ({year} and {company} fill in automatically)']]
};
Object.assign(FORM, {
  hero: [['showVideo','Show background video','check'],['poster','Image shown while video loads','image'],['darkness','Dark layer over video (30 to 90)','number']],
  partner: [['show','Show partner badge in header','check'],['text','Badge text'],['badge','Official badge image','image'],['link','Link when clicked']]
});
const arrayFor = name => name === 'columns' ? S.footer.columns : name === 'stats' ? S.leader.stats : S[name];
const PRESETS = { 'Logo Blue Violet':['#0072f5','#6a45f5','#00c8ff','#0a1f44'], 'Deep Indigo':['#3949e0','#8b2fd6','#22b8f0','#16123f'], 'Ocean':['#0369d9','#0a8f9c','#19d3c5','#082a3a'] };

function field(obj, [key, label, type = 'text']) {
  const wrap = document.createElement('label'), v = obj[key];
  wrap.innerHTML = `<span>${esc(label)}</span>`;
  const input = document.createElement(type === 'area' || type === 'lines' ? 'textarea' : 'input');
  if (type === 'check') { input.type = 'checkbox'; input.checked = !!v; }
  else if (type === 'image') {
    input.type = 'file'; input.accept = 'image/*';
    const img = new Image(); img.className = 'thumb'; img.alt = ''; if (url(v)) img.src = v; wrap.append(img);
    input.onchange = async () => { try { obj[key] = img.src = await shrink(input.files[0]); save(); } catch { toast('Could not read this image.'); } };
  } else {
    if (input.tagName === 'INPUT') input.type = type; else input.rows = 3;
    input.value = type === 'lines' ? (v || []).join('\n') : v ?? '';
  }
  if (type !== 'image') input.oninput = () => {
    obj[key] = type === 'check' ? input.checked : type === 'number' ? Number(input.value) : type === 'lines' ? input.value.split('\n').map(x => x.trim()).filter(Boolean) : input.value;
    save();
  };
  wrap.append(input); return wrap;
}
const fields = (obj, defs) => { const d = document.createElement('div'); d.className = 'fields'; d.append(...defs.map(f => field(obj, f))); return d; };
const button = (text, fn, ghost) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = text; b.onclick = fn; return b; };
const row = (...els) => { const d = document.createElement('div'); d.className = 'row'; d.append(...els); return d; };
const heading = t => { const h = document.createElement('h3'); h.textContent = t; return h; };
const para = html => { const p = document.createElement('p'); p.innerHTML = html; return p; };

async function shrink(file) {
  const bmp = await createImageBitmap(file), k = Math.min(1, 800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', .82);
}

/* video link box with a live preview, so a wrong link is noticed at once */
function videoBox() {
  const wrap = document.createElement('div'), status = para(''), v = document.createElement('video');
  v.muted = v.loop = v.autoplay = v.playsInline = true; v.className = 'vpreview';
  const show = () => {
    const link = String(S.hero.video).trim();
    v.hidden = true;
    if (!link || !url(link)) { v.removeAttribute('src'); status.textContent = link ? 'This link is not allowed.' : 'No video. The normal design is shown.'; return; }
    status.textContent = 'Checking video…'; v.src = link;
  };
  v.onloadeddata = () => { v.hidden = false; status.textContent = 'Video works ✓'; };
  v.onerror = () => { status.textContent = 'Video not found. Use a direct .mp4 link or assets/video/hero.mp4. YouTube and Google Drive share links do not work.'; };
  const input = field(S.hero, ['video', 'Video URL (direct .mp4 link or file path)']);
  input.addEventListener('change', show);
  wrap.append(input, status, v); show();
  return wrap;
}

/* editable list; "top" holds extra elements shown above the items */
function list(name, top = () => [], openIndex = -1) {
  const items = arrayFor(name), redraw = i => list(name, top, i);
  panel.replaceChildren(...top(), ...items.map((item, i) => {
    const d = document.createElement('details'); d.className = 'item'; d.open = i === openIndex;
    d.innerHTML = `<summary>${esc(item.title || item.name || item.label || 'New item')}</summary>`;
    const move = to => { if (to < 0 || to >= items.length) return; items.splice(to, 0, items.splice(i, 1)[0]); save(); redraw(to); };
    d.append(fields(item, LISTS[name]), row(button('Move up', () => move(i - 1), true), button('Move down', () => move(i + 1), true),
      button('Delete', () => { if (confirm('Delete this item?')) { items.splice(i, 1); save(); redraw(); } }, true)));
    return d;
  }), row(button('+ Add new', () => {
    const item = Object.fromEntries(LISTS[name].map(([k, , t]) => [k, t === 'lines' ? [] : t === 'check' ? k === 'show' : '']));
    if (name === 'services') Object.assign(item, { id: 'service-' + Date.now(), title: 'New service', category: 'Cloud', image: 'assets/img/services/cloud-consulting.svg' });
    items.push(item); save(); redraw(items.length - 1);
  })));
}

/* Google Form "pre-filled link" -> formResponse URL + entry ids */
function parsePrefill(kind, link) {
  const u = new URL(link.trim());
  if (u.hostname !== 'docs.google.com' || !/\/viewform$/.test(u.pathname)) throw new Error('bad');
  const cfg = S.forms[kind], found = {};
  for (const [k, v] of u.searchParams) if (k.startsWith('entry.')) found[v.trim().toLowerCase()] = k;
  const missing = Object.keys(cfg.entries).filter(k => !found[k]);
  if (missing.length) throw new Error('These fields are missing: ' + missing.join(', '));
  cfg.url = u.origin + u.pathname.replace(/viewform$/, 'formResponse');
  for (const k in cfg.entries) cfg.entries[k] = found[k];
}
function formsTab() {
  panel.replaceChildren(para('In Google Forms, choose <b>Get pre-filled link</b>. In each box, type the key word shown below (for example, type <code>name</code> in the name box). Copy the link and paste it here.'));
  for (const kind in S.forms) {
    const cfg = S.forms[kind], input = document.createElement('input');
    input.placeholder = 'https://docs.google.com/forms/d/e/.../viewform?usp=pp_url&entry...';
    panel.append(heading(kind === 'contact' ? 'Contact form' : 'Career form'), para(`Keys: <code>${Object.keys(cfg.entries).join(', ')}</code><br>Status: <b>${cfg.url ? 'Connected ✓' : 'Not connected'}</b>`), input,
      row(button('Connect', () => { try { parsePrefill(kind, input.value); save(); formsTab(); toast('Form connected. Now send a test from the website.'); } catch (e) { toast(e.message === 'bad' || e instanceof TypeError ? 'This is not a correct pre-filled link.' : e.message); } }),
        button('Disconnect', () => { cfg.url = ''; for (const k in cfg.entries) cfg.entries[k] = ''; save(); formsTab(); }, true)));
  }
}

/* ---------- Data: local files ---------- */
const json = () => JSON.stringify(S, null, 2);
const siteJs = () => 'window.SITE_DATA = ' + json() + ';\n';
function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function importText(text) {
  const obj = JSON.parse(text);
  if (!obj || !obj.brand || !Array.isArray(obj.services)) throw new Error('invalid');
  Object.assign(S, merge(window.SITE_DATA, obj)); save(); dataTab(); toast('Import complete.');
}
async function saveToDisk() {
  if (!window.showSaveFilePicker) { download('site-data.js', siteJs()); return toast('Downloaded. Replace the file in the data/ folder.'); }
  try {
    const h = await showSaveFilePicker({ suggestedName: 'site-data.js', types: [{ description: 'JavaScript', accept: { 'text/javascript': ['.js'] } }] });
    const w = await h.createWritable(); await w.write(siteJs()); await w.close(); toast('Saved to file.');
  } catch (e) { if (e.name !== 'AbortError') toast('Could not save.'); }
}

/* ---------- Data: Google Drive (drive.file scope: only files this site created) ---------- */
let token = '', expiry = 0, gis;
const loadGis = () => gis ||= new Promise((ok, fail) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => { gis = null; s.remove(); fail(new Error('Google sign-in script did not load.')); }; document.head.append(s); });
async function auth() {
  if (location.protocol === 'file:') throw new Error('For Drive, open the site on http://localhost or https.');
  if (!S.drive.clientId) throw new Error('Enter your Google OAuth Client ID first.');
  if (token && Date.now() < expiry) return;
  await loadGis();
  await new Promise((ok, fail) => google.accounts.oauth2.initTokenClient({
    client_id: S.drive.clientId.trim(), scope: 'https://www.googleapis.com/auth/drive.file',
    callback: r => { if (r.error) return fail(new Error(r.error)); token = r.access_token; expiry = Date.now() + (r.expires_in - 60) * 1000; ok(); },
    error_callback: e => fail(new Error(e.message || 'Sign-in cancelled'))
  }).requestAccessToken());
}
async function api(path, opts = {}) {
  const r = await fetch('https://www.googleapis.com/' + path, { ...opts, headers: { Authorization: 'Bearer ' + token, ...opts.headers } });
  if (!r.ok) throw new Error('Drive error ' + r.status);
  return r;
}
async function findFile() {
  const q = `name='${S.drive.fileName.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}' and trashed=false`;
  const r = await api('drive/v3/files?orderBy=modifiedTime desc&fields=files(id)&q=' + encodeURIComponent(q));
  return (await r.json()).files[0]?.id;
}
async function driveSave() {
  await auth();
  let id = await findFile();
  if (!id) id = (await (await api('drive/v3/files', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: S.drive.fileName, mimeType: 'application/json' }) })).json()).id;
  await api(`upload/drive/v3/files/${id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: json() });
  toast('Saved to Google Drive.');
}
async function driveLoad() {
  await auth();
  const id = await findFile();
  if (!id) throw new Error('No backup file found in Drive.');
  if (confirm('Loading the Drive backup will replace your current draft. Continue?')) importText(await (await api(`drive/v3/files/${id}?alt=media`)).text());
}

function dataTab() {
  const file = document.createElement('input'); file.type = 'file'; file.accept = '.json,application/json';
  file.onchange = async () => { try { importText(await file.files[0].text()); } catch { toast('This is not a valid site JSON file.'); } };
  const run = fn => () => fn().catch(e => toast(e.message));
  panel.replaceChildren(
    heading('1. Publish to your website'), row(button('Download site-data.js', () => download('site-data.js', siteJs())), button('Save to computer…', saveToDisk, true)),
    heading('2. JSON backup'), row(button('Export JSON', () => download('dhan-site-data.json', json()), true)), para('Import JSON:'), file,
    heading('3. Google Drive'), fields(S.drive, [['clientId', 'OAuth Client ID'], ['fileName', 'Drive file name']]), row(button('Save to Drive', run(driveSave)), button('Load from Drive', run(driveLoad), true)),
    heading('4. Reset'), row(button('Discard draft', () => { if (confirm('This will delete your whole draft. Continue?')) { localStorage.removeItem(DRAFT_KEY); location.reload(); } }, true)));
}

const TABS = {
  Brand: () => panel.replaceChildren(fields(S.brand, F.brand)),
  Contact: () => panel.replaceChildren(fields(S.contact, F.contact), heading('Social media (leave empty to hide)'), fields(S.social, F.social)),
  Theme: () => panel.replaceChildren(row(...Object.entries(PRESETS).map(([n, c]) => button(n, () => { [S.theme.primary, S.theme.secondary, S.theme.accent, S.theme.ink] = c; S.theme.background = '#ffffff'; save(); TABS.Theme(); }, true))), fields(S.theme, F.theme)),
  Hero: () => panel.replaceChildren(heading('Background video'), para('Put your video file at <code>assets/video/hero.mp4</code>. Best: MP4 (H.264), 10 to 20 seconds, no sound, under 5 MB.'), videoBox(), fields(S.hero, FORM.hero),
    heading('Partner badge'), para('Turn this on only if your company holds this Microsoft designation. Download your official badge from Partner Center and upload it here.'), fields(S.partner, FORM.partner),
    heading('Mobile'), fields(S, [['mobileBar','Show Call / WhatsApp / Enquire bar on phones','check']])),
  Menu: () => list('menu', () => [heading('Logo'), fields(S.brand, [['logo','Logo','image']]), heading('Header button'), fields(S.menuButton, FORM.menuButton), heading('Menu items')]),
  Footer: () => list('columns', () => [heading('Footer settings'), fields(S.brand, [['footerText','Text under logo','area']]), fields(S.footer, FORM.footer), heading('Link columns')]),
  Leadership: () => list('stats', () => [fields(S.leader, FORM.leader), heading('Numbers (use only true figures)')]),
  Services: () => list('services'), Industries: () => list('industries'), Process: () => list('process'), Jobs: () => list('jobs'), Testimonials: () => list('testimonials'),
  Forms: formsTab, Data: dataTab
};
tabs.append(...Object.keys(TABS).map(name => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => { $$('button', tabs).forEach(x => x.setAttribute('aria-pressed', x === b)); TABS[name](); }; return b; }));
tabs.firstChild.click();
})();
