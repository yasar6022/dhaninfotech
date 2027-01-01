'use strict';
const DRAFT_KEY = 'dhan-site-draft';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// allow only safe URL schemes (imported JSON is untrusted)
const url = v => { v = String(v ?? '').trim(); return /^(https?:|mailto:|tel:|data:image\/)/i.test(v) || !/^[a-z][a-z0-9+.-]*:/i.test(v) ? esc(v) : ''; };

/* Keeps the shape of the default data, so a partial or broken JSON can't crash the site */
function merge(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over.filter(x => x && (typeof x === 'object' || typeof x === 'string')) : base;
  if (base && typeof base === 'object') {
    const out = {};
    for (const k in base) out[k] = merge(base[k], over && typeof over === 'object' ? over[k] : undefined);
    return out;
  }
  return typeof over === typeof base ? over : base;
}
function loadData() {
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch {}
  return { data: merge(window.SITE_DATA, draft), isDraft: !!draft };
}
const { data: D, isDraft } = loadData();

function applyTheme(t) {
  const r = document.documentElement.style;
  for (const [k, v] of [['--primary', t.primary], ['--secondary', t.secondary], ['--accent', t.accent], ['--ink', t.ink], ['--bg', t.background]])
    if (/^#[0-9a-f]{6}$/i.test(v)) r.setProperty(k, v);
  r.setProperty('--radius', (Number(t.radius) || 0) + 'px');
  document.documentElement.classList.toggle('still', !t.animations);
}

/* Brand icon paths: Font Awesome Free 7.3.1 (https://fontawesome.com), licence CC BY 4.0 */
const ICONS = {"facebook": ["0 0 320 512", "M80 299.3l0 212.7 116 0 0-212.7 86.5 0 18-97.8-104.5 0 0-34.6c0-51.7 20.3-71.5 72.7-71.5 16.3 0 29.4 .4 37 1.2l0-88.7C291.4 4 256.4 0 236.2 0 129.3 0 80 50.5 80 159.4l0 42.1-66 0 0 97.8 66 0z"], "instagram": ["0 0 448 512", "M224.3 141a115 115 0 1 0 -.6 230 115 115 0 1 0 .6-230zm-.6 40.4a74.6 74.6 0 1 1 .6 149.2 74.6 74.6 0 1 1 -.6-149.2zm93.4-45.1a26.8 26.8 0 1 1 53.6 0 26.8 26.8 0 1 1 -53.6 0zm129.7 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM399 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"], "linkedin": ["0 0 448 512", "M100.3 448l-92.9 0 0-299.1 92.9 0 0 299.1zM53.8 108.1C24.1 108.1 0 83.5 0 53.8 0 39.5 5.7 25.9 15.8 15.8s23.8-15.8 38-15.8 27.9 5.7 38 15.8 15.8 23.8 15.8 38c0 29.7-24.1 54.3-53.8 54.3zM447.9 448l-92.7 0 0-145.6c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7l0 148.1-92.8 0 0-299.1 89.1 0 0 40.8 1.3 0c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3l0 164.3-.1 0z"], "youtube": ["0 0 576 512", "M549.7 124.1C543.5 100.4 524.9 81.8 501.4 75.5 458.9 64 288.1 64 288.1 64S117.3 64 74.7 75.5C51.2 81.8 32.7 100.4 26.4 124.1 15 167 15 256.4 15 256.4s0 89.4 11.4 132.3c6.3 23.6 24.8 41.5 48.3 47.8 42.6 11.5 213.4 11.5 213.4 11.5s170.8 0 213.4-11.5c23.5-6.3 42-24.2 48.3-47.8 11.4-42.9 11.4-132.3 11.4-132.3s0-89.4-11.4-132.3zM232.2 337.6l0-162.4 142.7 81.2-142.7 81.2z"], "x": ["0 0 448 512", "M357.2 48L427.8 48 273.6 224.2 455 464 313 464 201.7 318.6 74.5 464 3.8 464 168.7 275.5-5.2 48 140.4 48 240.9 180.9 357.2 48zM332.4 421.8l39.1 0-252.4-333.8-42 0 255.3 333.8z"], "whatsapp": ["0 0 448 512", "M380.9 97.1c-41.9-42-97.7-65.1-157-65.1-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480 117.7 449.1c32.4 17.7 68.9 27 106.1 27l.1 0c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3 18.6-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1s56.2 81.2 56.1 130.5c0 101.8-84.9 184.6-186.6 184.6zM325.1 300.5c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8s-14.3 18-17.6 21.8c-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7s-12.5-30.1-17.1-41.2c-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2s-9.7 1.4-14.8 6.9c-5.1 5.6-19.4 19-19.4 46.3s19.9 53.7 22.6 57.4c2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4s4.6-24.1 3.2-26.4c-1.3-2.5-5-3.9-10.5-6.6z"]};
const icon = k => `<svg viewBox="${ICONS[k][0]}" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${ICONS[k][1]}"/></svg>`;
const SOCIAL = { facebook:'Facebook', instagram:'Instagram', linkedin:'LinkedIn', youtube:'YouTube', x:'X' };
const tel = v => 'tel:' + String(v).replace(/[^\d+]/g, '');
const logo = () => `<a class="logo" href="index.html"><img src="${url(D.brand.logo)}" alt="${esc(D.brand.name)}" width="87" height="58"></a>`;
const socialLinks = () => Object.entries(SOCIAL).filter(([k]) => url(D.social[k]))
  .map(([k, n]) => `<a class="${k}" href="${url(D.social[k])}" target="_blank" rel="noopener" aria-label="${n}" title="${n}">${icon(k)}</a>`).join('');
const contactRows = () => {
  const c = D.contact;
  return [['Phone', c.phone && `<a href="${esc(tel(c.phone))}">${esc(c.phone)}</a>`],
    ['WhatsApp', c.whatsapp && `<a href="https://wa.me/${esc(String(c.whatsapp).replace(/\D/g,''))}" target="_blank" rel="noopener">${esc(c.whatsapp)}</a>`],
    ['Email', c.email && `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`],
    ['Address', esc(c.address)], ['Hours', esc(c.hours)]]
    .filter(r => r[1]).map(([k, v]) => `<p><b>${k}</b>${v}</p>`).join('');
};

function menuLink(m, page, cls = '') {
  const current = m.link === page + '.html' ? ' aria-current="page"' : '';
  return url(m.link) ? `<a class="${cls}" href="${url(m.link)}"${current}>${esc(m.title)}</a>` : '';
}

/* footer link line: "Label | page.html" */
function footerColumn(c) {
  const items = (Array.isArray(c.links) ? c.links : []).map(line => {
    const [label, link = ''] = String(line).split('|').map(x => x.trim());
    return link && url(link) ? `<li><a href="${url(link)}">${esc(label)}</a></li>` : `<li>${esc(label)}</li>`;
  }).join('');
  return `<div><h3>${esc(c.title)}</h3><ul>${items}</ul></div>`;
}

function partnerBadge() {
  const p = D.partner;
  if (!p.show || !(p.badge || p.text)) return '';
  const inner = (url(p.badge) ? `<img src="${url(p.badge)}" alt="${esc(p.text)}">` : '') + (url(p.badge) ? '' : `<span>${esc(p.text)}</span>`);
  return url(p.link) ? `<a class="partner" href="${url(p.link)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="partner">${inner}</div>`;
}

function mobileBar() {
  const c = D.contact, wa = String(c.whatsapp).replace(/\D/g, '');
  if (!D.mobileBar || document.body.dataset.page === 'admin') return;
  document.body.classList.add('has-bar');
  document.body.insertAdjacentHTML('beforeend', `<nav class="mbar" aria-label="Quick contact">${c.phone ? `<a href="${esc(tel(c.phone))}">Call</a>` : ''}${
    wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a>` : ''}<a class="main" href="contact.html">Enquire</a></nav>`);
}

/* Background video: only shown once it really plays; otherwise the normal hero stays */
function heroVideo() {
  const h = D.hero, box = $('.hero');
  if (!box || !h.showVideo || !url(h.video) || navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const v = document.createElement('video');
  v.muted = v.loop = v.playsInline = v.autoplay = true;
  v.setAttribute('aria-hidden', 'true');
  if (url(h.poster)) v.poster = h.poster;
  v.addEventListener('playing', () => box.classList.add('has-video'), { once: true });
  v.onerror = () => { v.remove(); box.classList.remove('has-video'); };
  box.style.setProperty('--dark', Math.min(90, Math.max(30, h.darkness)) / 100);
  box.prepend(v);
  v.src = h.video;
  v.play().catch(() => {});
}

function layout() {
  const page = document.body.dataset.page, f = D.footer;
  $('#header').innerHTML = (isDraft && page !== 'admin' ? '<p class="draft">Draft preview (this browser only). <a href="admin.html">Open Site Manager</a></p>' : '') +
    `<div class="wrap bar">${logo()}${partnerBadge()}<button class="burger" aria-label="Menu" aria-expanded="false">☰</button><nav class="nav">${
    D.menu.filter(m => m.show).map(m => menuLink(m, page)).join('')}${D.menuButton.show ? menuLink(D.menuButton, page, 'btn') : ''}</nav></div><div class="progress"></div>`;
  $('.burger').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('.nav').classList.toggle('open'));
  const columns = [`<div>${logo()}<p>${esc(D.brand.footerText)}</p>${f.showSocial ? `<div class="social">${socialLinks()}</div>` : ''}</div>`,
    ...f.columns.map(footerColumn),
    f.showServices ? `<div><h3>${esc(f.servicesTitle)}</h3><ul>${D.services.slice(0, Math.max(0, f.servicesCount)).map(s => `<li><a href="service.html?id=${encodeURIComponent(s.id)}">${esc(s.title)}</a></li>`).join('')}</ul></div>` : '',
    f.showContact ? `<div class="info"><h3>${esc(f.contactTitle)}</h3>${contactRows()}</div>` : ''];
  const copy = f.copyright.replace('{year}', new Date().getFullYear()).replace('{company}', D.brand.name);
  $('#footer').innerHTML = `<div class="wrap foot">${columns.join('')}</div><p class="wrap copy">${esc(copy)}</p>`;
}

function leaderSection() {
  const l = D.leader, box = $('#leader');
  if (!box) return;
  box.hidden = !l.show;
  const initialLast = l.name.trim().split(/\s+/), last = initialLast.length > 1 ? initialLast.pop() : '';
  box.innerHTML = `<div class="wrap leader-grid">
    <figure class="leader-photo reveal"><img src="${url(l.photo)}" alt="${esc(l.name)}" width="400" height="500" loading="lazy">
      <figcaption><b>${esc(l.badgeTitle)}</b><span>${esc(l.badgeText)}</span></figcaption></figure>
    <div class="reveal"><p class="eyebrow">${esc(l.label)}</p><h2>${esc(initialLast.join(' '))} <em>${esc(last)}</em></h2>
      <p class="role"><b>${esc(l.role)}</b> — ${esc(l.company)}</p><blockquote>${esc(l.bio)}</blockquote>
      ${url(l.linkedin) ? `<a class="btn" href="${url(l.linkedin)}" target="_blank" rel="noopener">Connect on LinkedIn →</a>` : ''}
      <dl class="stats">${l.stats.map(x => `<div><dt>${esc(x.value)}</dt><dd>${esc(x.label)}</dd></div>`).join('')}</dl></div></div>`;
}

const serviceCard = s => `<a class="card reveal" href="service.html?id=${encodeURIComponent(s.id)}">
  <img src="${url(s.image)}" alt="" loading="lazy" width="400" height="280">
  <div class="pad"><span class="tag">${esc(s.category)}</span><h3>${esc(s.title)}</h3><p>${esc(s.summary)}</p><span class="more">Learn more →</span></div></a>`;

const RENDER = {
  featured: () => (D.services.some(s => s.featured) ? D.services.filter(s => s.featured) : D.services.slice(0, 6)).map(serviceCard).join(''),
  services: () => D.services.map(serviceCard).join(''),
  process: () => D.process.map(p => `<li><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></li>`).join(''),
  chips: () => D.industries.map(i => `<a href="industries.html">${esc(i.title)}</a>`).join(''),
  industries: () => D.industries.map((i, n) => `<article class="card lift pad reveal"><span class="num">${n + 1}</span><h3>${esc(i.title)}</h3><p>${esc(i.description)}</p></article>`).join(''),
  testimonials: () => D.testimonials.map(t => `<blockquote class="card pad reveal"><p>“${esc(t.quote)}”</p><h3>${esc(t.name)}</h3><span class="tag">${esc(t.role)}</span></blockquote>`).join(''),
  jobs: () => D.jobs.length ? D.jobs.map(j => `<article class="card pad reveal"><span class="tag">${esc(j.location)}</span><h3>${esc(j.title)}</h3><p>${esc(j.description)}</p><a class="more" href="#apply">Apply →</a></article>`).join('') : '<p class="wide center">No openings are listed right now. You can still send your details below.</p>',
  contact: contactRows,
  social: socialLinks
};

function detailPage() {
  const s = D.services.find(x => x.id === new URLSearchParams(location.search).get('id'));
  if (!s) { $('#detail').innerHTML = '<section class="page-head"><div class="wrap"><h1>Service not found</h1><p><a class="btn" href="services.html">See all services</a></p></div></section>'; return; }
  document.title = `${s.title} | ${D.brand.name}`;
  const features = Array.isArray(s.features) ? s.features : [];
  $('#detail').innerHTML = `<section class="page-head"><div class="wrap"><p class="eyebrow">${esc(s.category)}</p><h1>${esc(s.title)}</h1><p>${esc(s.summary)}</p></div></section>
    <section class="wrap sec detail"><img src="${url(s.image)}" alt="" width="400" height="280"><div><h2>Overview</h2><p>${esc(s.description)}</p>
    <ul class="ticks">${features.map(f => `<li>${esc(f)}</li>`).join('')}</ul><a class="btn" href="contact.html?service=${encodeURIComponent(s.title)}">Enquire now</a></div></section>`;
}

function filters() {
  let cat = 'All';
  const box = $('#filters'), search = $('#search'), cards = $$('[data-render=services] .card');
  const apply = () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    D.services.forEach((s, i) => {
      const ok = (cat === 'All' || s.category === cat) && `${s.title} ${s.summary} ${s.description}`.toLowerCase().includes(q);
      cards[i].hidden = !ok; if (ok) { shown++; cards[i].classList.add('in'); }
    });
    $('#empty').hidden = shown > 0;
  };
  box.innerHTML = ['All', ...new Set(D.services.map(s => s.category))].map(c => `<button type="button" aria-pressed="${c === cat}">${esc(c)}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.textContent; $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b)); apply(); };
  search.oninput = apply;
}

/* ---------- Google Forms ---------- */
function formsSetup() {
  $$('form[data-form]').forEach(form => {
    const cfg = D.forms[form.dataset.form], status = $('.status', form), btn = $('button', form);
    $$('select[data-options]', form).forEach(sel => {
      const list = sel.dataset.options === 'jobs' ? ['General application', ...D.jobs.map(j => j.title)] : [...D.services.map(s => s.title), 'Other'];
      sel.insertAdjacentHTML('beforeend', list.map(t => `<option>${esc(t)}</option>`).join(''));
      const wanted = new URLSearchParams(location.search).get(sel.name);
      if (list.includes(wanted)) sel.value = wanted;
    });
    const say = (msg, type) => { status.textContent = msg; status.className = 'status wide ' + type; };
    form.onsubmit = async e => {
      e.preventDefault();
      if (form.elements.website.value) return; // spam bot
      const action = cfg.url;
      const missing = Object.entries(cfg.entries).filter(([k, v]) => form.elements[k] && !/^entry\.\d+$/.test(v));
      if (!/^https:\/\/docs\.google\.com\/forms\/.+\/formResponse$/.test(action) || missing.length)
        return say(`This form is not connected yet. Please email ${D.contact.email}.`, 'err');
      const body = new URLSearchParams();
      for (const [k, id] of Object.entries(cfg.entries)) if (form.elements[k]) body.append(id, form.elements[k].value.trim());
      btn.disabled = true; say('Sending…', '');
      try {
        // Google Forms sends no CORS headers: the reply can't be read, only network failure is detectable
        await fetch(action, { method: 'POST', mode: 'no-cors', body });
        form.reset(); say('Thank you. Your details have been sent.', 'ok');
      } catch { say('Could not send. Check your connection and try again.', 'err'); }
      btn.disabled = false;
    };
  });
}

function motion() {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(e.target.matches('li') ? 'on' : 'in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));
  $$('.track li').forEach((el, i) => { el.style.setProperty('--d', i); io.observe(el); });
  const bar = $('.progress');
  let waiting = false;
  const update = () => { waiting = false; const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

(function init() {
  applyTheme(D.theme);
  layout();
  if (document.body.dataset.page === 'admin') return;
  $$('[data-bind]').forEach(el => { const v = el.dataset.bind.split('.').reduce((o, k) => o?.[k], D); if (v) el.textContent = v; });
  document.title = document.title.replace('Dhan Infotech', D.brand.name);
  $$('[data-render]').forEach(el => el.innerHTML = RENDER[el.dataset.render]());
  const m = $('#marquee');
  if (m) { const items = D.services.map(s => `<span>${esc(s.title)}</span>`).join(''); m.innerHTML = items + items; }
  const t = $('#testimonials'); if (t) t.hidden = !D.testimonials.length;
  const map = $('#map');
  leaderSection();
  heroVideo();
  mobileBar();
  if (map && /^https:\/\/(www\.)?google\.com\/maps\/embed/.test(D.contact.mapEmbedUrl)) map.innerHTML = `<iframe src="${esc(D.contact.mapEmbedUrl)}" loading="lazy" title="Office map"></iframe>`;
  if ($('#detail')) detailPage();
  if ($('#filters')) filters();
  formsSetup();
  motion();
})();
