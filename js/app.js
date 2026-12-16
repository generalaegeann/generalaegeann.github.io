/* ================================================================
   my_space.exe — app.js  (motor)
   İçerik değiştirmek için js/data.js dosyasını düzenle.
   ================================================================ */
(() => {
  'use strict';

  const S = window.SITE || {};

  /* ---------------- utilities ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => RM.matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad = (n) => String(n).padStart(2, '0');
  const hms = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } }
  };
  const safeUrl = (u) => {
    if (!u) return '';
    try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; }
  };
  const u = (x) => esc(safeUrl(x) || '#');
  const hostOf = (x) => { try { return new URL(x).hostname.replace(/^www\./, ''); } catch (e) { return x; } };
  const uid = () => Math.random().toString(36).slice(2, 10);

  /* Adil rastgele sayı: crypto + reddetme örneklemesi (modulo yanlılığı yok) */
  function randInt(n) {
    const c = window.crypto || window.msCrypto;
    if (!c || !c.getRandomValues) return Math.floor(Math.random() * n);
    const limit = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do { c.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % n;
  }
  const pick = (arr) => (arr && arr.length ? arr[randInt(arr.length)] : null);

  /* ---------------- icons ---------------- */
  const UI = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    blog: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    media: '<rect x="3" y="5" width="18" height="14"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    d20: '<path d="M12 2.5l8.5 4.9v9.2L12 21.5l-8.5-4.9V7.4z"/><path d="M12 7l4.5 8h-9z"/><path d="M12 2.5V7M20.5 7.4L16.5 15M3.5 7.4L7.5 15M12 21.5L7.5 15M12 21.5l4.5-6.5"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    sOn: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    sOff: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
    folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    film: '<rect x="3" y="4" width="18" height="16"/><path d="M3 9h18M3 15h18M8 4v5M16 4v5M8 15v5M16 15v5"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    term: '<rect x="3" y="4" width="18" height="16"/><path d="M7 9l3 3-3 3M12 15h5"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    power: '<path d="M12 3v9"/><path d="M6.3 7.3a8 8 0 1 0 11.4 0"/>'
  };
  const ico = (name) => (UI[name]
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${UI[name]}</svg>`
    : '');

  const TT = 'M16.6 3c.4 2.2 1.9 3.8 4.1 4v3.1c-1.5 0-2.9-.5-4.1-1.2v6.4a5.7 5.7 0 1 1-5.7-5.7l.9.1v3.2a2.6 2.6 0 1 0 1.8 2.4V3z';
  const BRAND = {
    tiktok: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TT}" fill="#25F4EE" transform="translate(-.8 -.6)"/><path d="${TT}" fill="#FE2C55" transform="translate(.8 .6)"/><path d="${TT}" fill="#f5f5f5"/></svg>`,
    letterboxd: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.6" cy="12" r="4.4" fill="#FF8000"/><circle cx="12" cy="12" r="4.4" fill="#00E054" fill-opacity=".92"/><circle cx="18.4" cy="12" r="4.4" fill="#40BCF4" fill-opacity=".92"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1ED760"/><path d="M6.5 9.3c3.8-1.1 7.9-.8 11 1M7.2 12.5c3.1-.9 6.4-.6 9 .9M7.8 15.5c2.5-.6 5-.4 7.1.7" stroke="#000" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0033"/><path d="M10 9l5 3-5 3z" fill="#fff"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="#E1306C" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#E1306C" stroke="none"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="#ececec" stroke-width="2.6" stroke-linecap="round"/></svg>',
    steam: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1b2838" stroke="#66c0f4" stroke-width="1.5"/><circle cx="15" cy="9.5" r="3" fill="none" stroke="#66c0f4" stroke-width="1.6"/><circle cx="9" cy="15.5" r="2.2" fill="#66c0f4"/><path d="M9 15.5l6-6" stroke="#66c0f4" stroke-width="1.6"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#e6edf3"/><path d="M9.5 19v-2.6c-2.4.5-2.9-1.1-2.9-1.1M14.5 19v-3.1c0-.9-.3-1.4-.8-1.8 2-.2 3.6-1 3.6-3.8 0-.8-.3-1.5-.8-2 .1-.5.1-1.2-.1-1.8 0 0-.7-.2-2.2.8a7.4 7.4 0 0 0-4 0C7.7 6.2 7 6.4 7 6.4c-.2.6-.2 1.3-.1 1.8-.5.5-.8 1.2-.8 2 0 2.8 1.6 3.6 3.6 3.8-.4.3-.7.8-.8 1.4" stroke="#0d1117" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function pixelAvatar() {
    const map = [
      '...######...',
      '..#......#..',
      '.#........#.',
      '.#..o..o..#.',
      '.#..o..o..#.',
      '.#........#.',
      '.#.#....#.#.',
      '.#..####..#.',
      '..#......#..',
      '...######...',
      '....#..#....',
      '..########..'
    ];
    let r = '';
    map.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '#') r += `<rect x="${x}" y="${y}" width="1" height="1" fill="#39B95D"/>`;
      else if (c === 'o') r += `<rect x="${x}" y="${y}" width="1" height="1" fill="#FF984C"/>`;
    }));
    return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  }

  const LETTER_COLORS = ['#39B95D', '#8B65B8', '#FF984C', '#A0B8A5', '#4fa3a5', '#c76a9a'];
  function linkIcon(l) {
    const k = String(l.icon || '').trim();
    if (BRAND[k.toLowerCase()]) return `<span class="lk-ico">${BRAND[k.toLowerCase()]}</span>`;
    if (k && /^(https?:|\.{0,2}\/|img\/|data:image\/)/.test(k)) return `<span class="lk-ico"><img src="${esc(k)}" alt="" loading="lazy"></span>`;
    const name = String(l.name || '?').trim();
    let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return `<span class="lk-ico letter" style="--c:${LETTER_COLORS[h % LETTER_COLORS.length]}" aria-hidden="true">${esc((name[0] || '?').toUpperCase())}</span>`;
  }

  const stars = (r) => {
    const n = Math.max(0, Math.min(5, Number(r) || 0));
    return '★'.repeat(Math.floor(n)) + (n % 1 >= 0.5 ? '½' : '');
  };
  function poster(r, cls = '') {
    if (r && r.poster) return `<img class="poster ${cls}" src="${esc(r.poster)}" alt="${esc(r.film || r.title || '')} posteri" loading="lazy">`;
    return `<div class="poster ph ${cls}" aria-hidden="true"><span>${esc((r && (r.film || r.title)) || '?')}</span><i>${esc((r && r.year) || '')}</i></div>`;
  }
  function spEmbed(x) {
    const s = safeUrl(x || '');
    if (!s) return '';
    if (/^https:\/\/open\.spotify\.com\/embed\//.test(s)) return s;
    const m = s.match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|artist|track|show|episode)\/([A-Za-z0-9]+)/);
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : '';
  }
  const spFrame = (src) => `<iframe class="sp-embed" title="Spotify oynatıcı" src="${esc(src)}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;

  /* ---------------- window chrome ---------------- */
  function chrome(win) {
    if (win.querySelector(':scope > .titlebar')) return;
    const bar = document.createElement('div');
    bar.className = 'titlebar';
    const noMax = win.hasAttribute('data-nomax');
    const noClose = win.hasAttribute('data-noclose');
    bar.innerHTML = `<span class="tb-ico">${ico(win.dataset.icon || 'folder')}</span>`
      + `<span class="tb-title">${esc(win.dataset.title || '')}</span>`
      + '<span class="tb-ctrl">'
      + '<button type="button" class="wc" data-act="min" aria-label="Küçült" title="Küçült">_</button>'
      + (noMax ? '' : '<button type="button" class="wc" data-act="max" aria-label="Büyüt" title="Büyüt">□</button>')
      + (noClose ? '' : '<button type="button" class="wc wc-close" data-act="close" aria-label="Kapat" title="Kapat">×</button>')
      + '</span>';
    win.prepend(bar);
  }
  const chromeAll = (root = document) => $$('.win[data-title]', root).forEach(chrome);
  const fillIcons = (root = document) => $$('.ni[data-ico]', root).forEach((el) => { if (!el.firstChild) el.innerHTML = ico(el.dataset.ico); });

  function winAction(w, a) {
    if (!w) return;
    if (w.classList.contains('dialog')) {
      if (a === 'close') closeDialog(w);
      else if (a === 'min') w.classList.toggle('min');
      return;
    }
    if (a === 'min') {
      const m = w.classList.toggle('min');
      w.classList.remove('max');
      if (m) addTask(w); else removeTask(w);
    } else if (a === 'max') {
      w.classList.toggle('max');
      w.classList.remove('min'); removeTask(w);
    } else if (a === 'close') {
      w.classList.remove('max');
      w.hidden = true;
      addTask(w);
      log(`${w.dataset.title} closed.`);
    }
  }
  function addTask(w) {
    if (!w.id || $(`.task[data-for="${w.id}"]`)) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'task'; b.dataset.for = w.id;
    b.innerHTML = `${ico(w.dataset.icon || 'folder')}<span>${esc(w.dataset.title)}</span>`;
    b.title = `${w.dataset.title} — geri yükle`;
    b.addEventListener('click', () => {
      w.hidden = false; w.classList.remove('min'); b.remove();
      const v = w.closest('.view');
      if (v && v.hidden) show(v.dataset.view);
      w.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
    });
    $('#tasks').append(b);
  }
  function removeTask(w) { const b = w.id && $(`.task[data-for="${w.id}"]`); if (b) b.remove(); }

  /* ---------------- dialogs ---------------- */
  let zTop = 100;
  function openDialog({ title, icon = 'folder', body, cls = '', width = 440 }) {
    const d = document.createElement('section');
    d.className = `win dialog ${cls}`;
    d.dataset.title = title; d.dataset.icon = icon;
    d.setAttribute('data-nomax', '');
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', title);
    d.tabIndex = -1;
    const vw = document.documentElement.clientWidth;
    d.style.width = `${Math.min(width, vw - 24)}px`;
    d.innerHTML = `<div class="win-body">${body}</div>`;
    chrome(d);
    $('#layer').append(d);
    const n = $$('.dialog:not(.closing)').length - 1;
    const r = d.getBoundingClientRect();
    const left = Math.max(12, Math.min(vw - r.width - 12, (vw - r.width) / 2 + n * 22));
    const top = Math.max(44, Math.min(innerHeight - r.height - 50, (innerHeight - r.height) / 2 - 20 + n * 22));
    d.style.left = `${left}px`; d.style.top = `${Math.max(44, top)}px`;
    d.style.zIndex = ++zTop;
    d.addEventListener('pointerdown', () => { d.style.zIndex = ++zTop; });
    makeDraggable(d);
    d.focus({ preventScroll: true });
    return d;
  }
  function closeDialog(d) {
    if (!d || d.classList.contains('closing')) return;
    d.classList.add('closing');
    d.dispatchEvent(new CustomEvent('closed'));
    setTimeout(() => d.remove(), reduced() ? 0 : 140);
  }
  const topDialog = () => $$('.dialog:not(.closing)').sort((a, b) => (+b.style.zIndex) - (+a.style.zIndex))[0];
  function makeDraggable(d) {
    const bar = $('.titlebar', d);
    let sx = 0, sy = 0, ox = 0, oy = 0, drag = false;
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      drag = true; sx = e.clientX; sy = e.clientY; ox = d.offsetLeft; oy = d.offsetTop;
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const x = Math.min(innerWidth - 80, Math.max(80 - d.offsetWidth, ox + e.clientX - sx));
      const y = Math.min(innerHeight - 60, Math.max(34, oy + e.clientY - sy));
      d.style.left = `${x}px`; d.style.top = `${y}px`;
    });
    const end = () => { drag = false; };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }
  function confirmBox(msg, ok = 'OK') {
    return new Promise((res) => {
      const d = openDialog({
        title: 'confirm.exe', icon: 'about', width: 380,
        body: `<p class="dlg-msg">${esc(msg)}</p><div class="form-actions"><button type="button" class="btn" data-no>Cancel</button><button type="button" class="btn primary" data-yes>${esc(ok)}</button></div>`
      });
      let done = false;
      const fin = (v) => { if (done) return; done = true; closeDialog(d); res(v); };
      $('[data-yes]', d).onclick = () => fin(true);
      $('[data-no]', d).onclick = () => fin(false);
      d.addEventListener('closed', () => fin(false));
      $('[data-yes]', d).focus();
    });
  }
  const alertBox = (msg) => openDialog({
    title: 'error.exe', icon: 'about', cls: 'dlg-error', width: 360,
    body: `<p class="dlg-msg">${esc(msg)}</p>`
  });

  /* ---------------- sound (varsayılan kapalı) ---------------- */
  const Sound = {
    on: !!store.get('myspace.sound', false),
    ctx: null,
    ensure() {
      if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; this.ctx = new AC(); }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur = 0.08, type = 'square', when = 0, vol = 0.05) {
      if (!this.on) return;
      const c = this.ensure(); if (!c) return;
      const o = c.createOscillator(); const g = c.createGain();
      const t = c.currentTime + when;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t); o.stop(t + dur + 0.02);
    },
    roll(total = 0.85) {           // zar tıkırtısı: önce sık, sonra seyrekleşir
      for (let i = 0; i < 11; i++) this.tone(260 + Math.random() * 520, 0.03, 'square', total * (1 - Math.pow(1 - i / 11, 1.7)), 0.025);
    },
    error() {
      this.tone(880, 0.12, 'square', 0, 0.05);
      [523, 392, 262, 131].forEach((f, i) => this.tone(f, 0.22, 'sawtooth', 0.18 + i * 0.2, 0.05));
    },
    success() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.22, 'triangle', i * 0.13, 0.06)); },
    blip() { this.tone(988, 0.05, 'square', 0, 0.03); }
  };
  function setSound(on) {
    Sound.on = on; store.set('myspace.sound', on);
    const b = $('#soundBtn');
    b.innerHTML = ico(on ? 'sOn' : 'sOff');
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Sesi kapat' : 'Sesi aç');
    b.title = on ? 'Ses: açık' : 'Ses: kapalı';
    if (on) { Sound.ensure(); Sound.blip(); }
    updateChecks();
  }

  /* ---------------- prefs ---------------- */
  const prefs = Object.assign({ rain: true, crt: true }, store.get('myspace.prefs', {}));
  function applyPrefs() {
    document.body.classList.toggle('no-rain', !prefs.rain);
    document.body.classList.toggle('no-crt', !prefs.crt);
    updateChecks();
  }
  function updateChecks() {
    const st = { rain: prefs.rain, crt: prefs.crt, sound: Sound.on, edit: L.edit };
    $$('[data-check]').forEach((s) => { s.textContent = st[s.dataset.check] ? '✓' : ''; });
  }

  /* ---------------- status log ---------------- */
  function log(msg, kind = '') {
    const el = $('#statusLog'); if (!el) return;
    const li = document.createElement('li');
    if (kind) li.className = kind;
    li.innerHTML = `<span class="ts">[${hms()}]</span> ${esc(msg)}`;
    el.append(li);
    while (el.children.length > 80) el.firstElementChild.remove();
    el.scrollTop = el.scrollHeight;
  }
  async function boot() {
    log('my_space.exe v1.0 — boot sequence started', 'hi');
    for (const line of (S.status || [])) { await sleep(reduced() ? 0 : 380); log(line); }
    await sleep(reduced() ? 0 : 380);
    log('FATE.exe ready. zar seni bekliyor.', 'win');
  }

  /* ---------------- clock ---------------- */
  const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const MONS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  function tickClock() {
    const d = new Date();
    const c = $('#clock');
    c.textContent = `${DAYS[d.getDay()]} ${pad(d.getDate())} ${MONS[d.getMonth()]} ${d.getFullYear()}  ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    c.dateTime = d.toISOString();
    $('#clock2').textContent = hms(d);
  }

  /* ================= LINKS ================= */
  const L = { items: [], filter: 'all', q: '', edit: false };
  const visited = new Set(store.get('myspace.visited', []));
  function normLink(l) {
    return {
      id: String(l.id || uid()),
      name: String(l.name || 'Untitled').slice(0, 60),
      url: String(l.url || ''),
      category: String(l.category || 'Other').slice(0, 30),
      icon: String(l.icon || ''),
      fav: !!l.fav,
      desc: String(l.desc || '')
    };
  }
  function seedLinks() { return (S.links || []).map((l, i) => normLink({ id: `seed${i}`, ...l })); }
  function loadLinks() {
        /* Ziyaretçiler link listesini değiştiremez: liste sadece js/data.js'den gelir. */
    store.del('myspace.links');
    L.items = seedLinks();
  }
  function saveLinks() { store.set('myspace.links', L.items); renderLinksCard(); renderLinksMenu(); }
  function categories() {
    const set = new Set([...(S.categories || []), ...L.items.map((l) => l.category)]);
    return [...set];
  }
  function markVisited(id) { if (!id) return; visited.add(id); store.set('myspace.visited', [...visited]); }
  const byCat = (name) => L.items.filter((l) => l.category.toLowerCase() === name.toLowerCase());

  function renderLinks() {
    const cats = categories();
    const counts = {};
    L.items.forEach((l) => { counts[l.category] = (counts[l.category] || 0) + 1; });
    const favN = L.items.filter((l) => l.fav).length;
    const chip = (key, label, n) => `<button type="button" class="chip-btn" data-filter="${esc(key)}" aria-pressed="${L.filter === key}">${label}<span>${n}</span></button>`;
    $('#lkChips').innerHTML = chip('all', 'All', L.items.length) + chip('fav', '★ Favorites', favN)
      + cats.map((c) => chip(`cat:${c}`, esc(c), counts[c] || 0)).join('');

    const q = L.q.trim().toLowerCase();
    let list = L.items.filter((l) => (L.filter === 'all' ? true : L.filter === 'fav' ? l.fav : l.category === L.filter.slice(4)));
    if (q) list = list.filter((l) => `${l.name} ${l.url} ${l.category} ${l.desc}`.toLowerCase().includes(q));
    const canDrag = false;
    const grid = $('#lkGrid');
    grid.classList.toggle('editing', L.edit);
    grid.innerHTML = list.length ? list.map((l) => `
      <div class="lk-wrap" data-id="${esc(l.id)}"${canDrag ? ' draggable="true"' : ''}>
        <a class="lk" href="${u(l.url)}" target="_blank" rel="noopener" data-lid="${esc(l.id)}" title="${esc(l.desc || l.url)}"${canDrag ? ' draggable="false"' : ''}>
          ${linkIcon(l)}<span class="lk-name">${esc(l.name)}</span><span class="lk-cat">${esc(l.category)}</span>
        </a>
      </div>`).join('')
      : `<div class="lk-empty">&gt; 0 file(s) found${L.q ? ` for "${esc(L.q)}"` : ''}</div>`;

    let foot = `${list.length} object(s) · ${cats.length} categories`;
    if (L.edit) foot += canDrag ? ' · sürükleyerek sırala' : ' · sıralamak için "All" seç ve aramayı temizle';
    $('#lkFoot').textContent = foot;
  }
  function setEdit(on) { L.edit = on; renderLinks(); updateChecks(); }

  function linkForm(existing) {
    const cats = categories();
    const def = L.filter.startsWith('cat:') ? L.filter.slice(4) : 'Other';
    const l = existing || { name: '', url: 'https://', category: def, icon: '', fav: false, desc: '' };
    const listId = `cats-${uid()}`;
    const d = openDialog({
      title: existing ? 'edit_link.exe' : 'new_link.exe', icon: 'link', width: 420,
      body: `<form class="form" novalidate>
        <label>Name<input name="name" maxlength="60" value="${esc(l.name)}" required></label>
        <label>URL<input name="url" type="url" value="${esc(l.url)}" required></label>
        <label>Category<input name="category" list="${listId}" maxlength="30" value="${esc(l.category)}"><datalist id="${listId}">${cats.map((c) => `<option value="${esc(c)}">`).join('')}</datalist></label>
        <label>Description <small>(opsiyonel)</small><input name="desc" maxlength="140" value="${esc(l.desc)}"></label>
        <label>Icon <small>tiktok, letterboxd, spotify, youtube, instagram, x, steam, github · görsel URL · boş = harf</small><input name="icon" value="${esc(l.icon)}"></label>
        <label class="chk"><input type="checkbox" name="fav"${l.fav ? ' checked' : ''}> ★ Favorite</label>
        <div class="form-err" aria-live="polite"></div>
        <div class="form-actions"><button type="button" class="btn" data-cancel>Cancel</button><button class="btn primary">Save</button></div>
      </form>`
    });
    const f = $('form', d);
    $('[data-cancel]', d).onclick = () => closeDialog(d);
    f.name.focus(); f.name.select();
    f.onsubmit = (e) => {
      e.preventDefault();
      const name = f.name.value.trim();
      const url = safeUrl(f.url.value.trim());
      if (!name) { $('.form-err', d).textContent = 'İsim gerekli.'; return; }
      if (!url || !/^https?:\/\//i.test(f.url.value.trim())) { $('.form-err', d).textContent = 'Geçerli bir http(s):// adresi gir.'; return; }
      const data = normLink({ id: existing ? existing.id : undefined, name, url, category: f.category.value.trim() || 'Other', icon: f.icon.value.trim(), fav: f.fav.checked, desc: f.desc.value.trim() });
      if (existing) { const i = L.items.findIndex((x) => x.id === existing.id); if (i > -1) L.items[i] = data; }
      else L.items.push(data);
      saveLinks(); renderLinks(); closeDialog(d);
      log(`link ${existing ? 'updated' : 'added'}: ${name}`);
    };
  }
  async function deleteLink(id) {
    const l = L.items.find((x) => x.id === id); if (!l) return;
    if (!(await confirmBox(`"${l.name}" bağlantısı silinsin mi?`, 'Delete'))) return;
    L.items = L.items.filter((x) => x.id !== id);
    saveLinks(); renderLinks(); log(`link deleted: ${l.name}`, 'warn');
  }
  function exportLinks() {
    const blob = new Blob([JSON.stringify(L.items, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'links.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    log('links.json exported.');
  }
  function importLinks() {
    show('links');
    const inp = $('#importFile');
    inp.value = '';
    inp.onchange = async () => {
      const file = inp.files && inp.files[0]; if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        const arr = Array.isArray(data) ? data : data && data.links;
        if (!Array.isArray(arr)) throw new Error('format');
        const items = arr.map(normLink).filter((l) => safeUrl(l.url));
        if (!(await confirmBox(`${items.length} bağlantı içe aktarılacak ve mevcut liste değiştirilecek. Devam?`, 'Import'))) return;
        L.items = items; saveLinks(); renderLinks(); log(`${items.length} links imported.`);
      } catch (e) { alertBox('Dosya okunamadı. Geçerli bir links.json seç.'); }
    };
    inp.click();
  }
  async function resetLinks() {
    if (!(await confirmBox('Bu tarayıcıdaki bağlantı değişiklikleri silinip data.js listesine dönülsün mü?', 'Reset'))) return;
    store.del('myspace.links'); loadLinks(); saveLinks(); renderLinks(); log('links reset to defaults.', 'warn');
  }
  function renderLinksMenu() {
    $('#linksMenu').innerHTML = '<button type="button" data-cmd="links:all">All links <kbd>2</kbd></button><button type="button" data-cmd="links:fav">★ Favorites</button><hr>'
      + categories().map((c) => `<button type="button" data-cmd="links:cat:${esc(c)}">${esc(c)}</button>`).join('');
  }

  function bindLinks() {
    $('#lkSearch').addEventListener('input', (e) => { L.q = e.target.value; renderLinks(); });
    $('#lkChips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]'); if (!b) return;
      L.filter = b.dataset.filter; renderLinks();
    });
    const grid = $('#lkGrid');
    grid.addEventListener('click', (e) => {
      const fav = e.target.closest('[data-fav]');
      if (fav) {
        const l = L.items.find((x) => x.id === fav.dataset.fav);
        if (l) { l.fav = !l.fav; saveLinks(); renderLinks(); }
        return;
      }
      const ed = e.target.closest('[data-edit]');
      if (ed) { linkForm(L.items.find((x) => x.id === ed.dataset.edit)); return; }
      const del = e.target.closest('[data-del]');
      if (del) deleteLink(del.dataset.del);
    });
    let dragId = null;
    const clear = () => $$('.drop-before,.drop-after,.dragging', grid).forEach((x) => x.classList.remove('drop-before', 'drop-after', 'dragging'));
    grid.addEventListener('dragstart', (e) => {
      const w = e.target.closest('.lk-wrap[draggable="true"]'); if (!w) return;
      dragId = w.dataset.id; w.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', dragId); } catch (err) { /* noop */ }
    });
    grid.addEventListener('dragover', (e) => {
      if (!dragId) return;
      e.preventDefault();
      const w = e.target.closest('.lk-wrap');
      $$('.drop-before,.drop-after', grid).forEach((x) => x.classList.remove('drop-before', 'drop-after'));
      if (w && w.dataset.id !== dragId) {
        const r = w.getBoundingClientRect();
        w.classList.add(e.clientX < r.left + r.width / 2 ? 'drop-before' : 'drop-after');
      }
    });
    grid.addEventListener('drop', (e) => {
      e.preventDefault();
      const w = e.target.closest('.lk-wrap');
      if (dragId && w && w.dataset.id !== dragId) {
        const after = w.classList.contains('drop-after');
        const from = L.items.findIndex((l) => l.id === dragId);
        const [m] = L.items.splice(from, 1);
        let to = L.items.findIndex((l) => l.id === w.dataset.id);
        if (after) to += 1;
        L.items.splice(to, 0, m);
        saveLinks(); renderLinks();
      }
      dragId = null; clear();
    });
    grid.addEventListener('dragend', () => { dragId = null; clear(); });
  }

  /* ================= RENDER: HOME ================= */
  function renderProfile() {
    const p = S.profile || {};
    const av = p.avatar ? `<img src="${esc(p.avatar)}" alt="${esc(p.name || 'avatar')}">` : pixelAvatar();
    $('#avatar').innerHTML = av;
    $('#mbAvatar').innerHTML = av;
    $('#welcome').innerHTML = String(p.welcome || '').split('\n')
      .map((ln) => (ln.trim().startsWith('//') ? `<span class="cm">${esc(ln)}</span>` : esc(ln))).join('\n')
      + '<span class="cursor" aria-hidden="true"></span>';
    $('#bio').textContent = p.bio || '';
    const soc = Array.isArray(S.socials) && S.socials.length
      ? S.socials.map((s) => [s.icon, s.label, s.url])
      : [
        ['tiktok', S.tiktok && S.tiktok.username, S.tiktok && S.tiktok.profileUrl],
        ['letterboxd', S.letterboxd && S.letterboxd.username, S.letterboxd && S.letterboxd.profileUrl],
        ['spotify', 'spotify', S.spotify && S.spotify.profileUrl]
      ];
    $('#socials').innerHTML = soc.filter((s) => safeUrl(s[2])).map(([k, label, url]) => `<a class="chip" href="${u(url)}" target="_blank" rel="noopener">${BRAND[k] || ''}${esc(label || k)}</a>`).join('');
  }

  function renderCards() {
    const tt = S.tiktok || {}; const lt = tt.latest || {};
    const lb = S.letterboxd || {}; const rv = (lb.reviews || [])[0] || {};
    const posts = (S.blog && S.blog.posts) || [];
    const latestPost = posts[0];
    const typeCount = (t) => posts.filter((p) => p.type === t).length;
    $('#cards').innerHTML = `
      <section class="win card" id="w-tiktok" data-title="TikTok.exe" data-icon="play">
        <div class="win-body">
          <div class="card-head"><span class="brand">${BRAND.tiktok}</span><div><b>${lt.pinned ? 'pinned post' : 'latest post'}</b><small>${esc(tt.username || '')}</small></div></div>
          <a class="thumb${lt.cover ? '' : ' noise'}" href="${u(lt.url || tt.profileUrl)}" target="_blank" rel="noopener" aria-label="Son TikTok videosunu aç">
            ${lt.cover ? `<img src="${esc(lt.cover)}" alt="" loading="lazy">` : ''}
            <span class="play">${ico('play')}</span>
            ${lt.date ? `<span class="stamp">${esc(lt.date)}</span>` : ''}
          </a>
          <p>${esc(lt.caption || '')}</p>
          <a class="btn" href="${u(tt.profileUrl)}" target="_blank" rel="noopener">${ico('ext')}open profile</a>
        </div>
      </section>
      <section class="win card" id="w-lbx" data-title="Letterboxd.exe" data-icon="film">
        <div class="win-body">
          <div class="card-head"><span class="brand">${BRAND.letterboxd}</span><div><b>last logged</b><small>${esc(lb.username || '')}</small></div></div>
          <div class="review${rv.film ? '' : ' empty'}">${rv.film ? `${poster(rv)}<div><div class="rv-title">${esc(rv.film || '—')} <span class="yr">${esc(rv.year || '')}</span></div><div class="stars" aria-label="${esc(rv.rating ?? 0)} / 5">${stars(rv.rating)}</div><p class="rv-ex">${rv.excerpt ? `“${esc(rv.excerpt)}”` : ''}</p></div>` : '<p class="rv-ex">&gt; günlük çekiliyor…</p>'}</div>
          <a class="btn" href="${u(rv.url || lb.profileUrl)}" target="_blank" rel="noopener">${ico('ext')}read review</a>
        </div>
      </section>
      <section class="win card" id="w-blogc" data-title="Blog.exe" data-icon="blog">
        <div class="win-body">
          <div class="card-head"><span class="brand">${ico('blog')}</span><div><b>${latestPost ? 'latest entry' : 'coming soon'}</b><small>thoughts · reviews · journal</small></div></div>
          ${latestPost
            ? `<p><b style="color:var(--text)">${esc(latestPost.title)}</b><br>${esc(latestPost.excerpt || '')}</p>`
            : ''}
          <ul class="folders">
            <li><span class="ni">${ico('folder')}</span>(yakında...)</li>
          </ul>
          ${latestPost ? '' : '<p class="soon">&gt; compiling thoughts<span class="cursor" aria-hidden="true"></span></p>'}
          <button type="button" class="btn" data-view-btn="blog">${ico('blog')}open blog</button>
        </div>
      </section>
      <section class="win card" id="w-linksc" data-title="Links.exe" data-icon="link">
        <div class="win-body" id="linksCardBody"></div>
      </section>`;
    chromeAll($('#cards'));
  }
  function renderLinksCard() {
    const body = $('#linksCardBody'); if (!body) return;
    const favs = L.items.filter((l) => l.fav);
    const show6 = (favs.length ? favs : L.items).slice(0, 6);
    body.innerHTML = `
      <div class="card-head"><span class="brand">${ico('link')}</span><div><b>${L.items.length} links</b><small>${categories().length} categories</small></div></div>
      <div class="mini-grid">${show6.map((l) => `<a href="${u(l.url)}" target="_blank" rel="noopener" title="${esc(l.name)}" aria-label="${esc(l.name)}" data-lid="${esc(l.id)}">${linkIcon(l)}</a>`).join('')}</div>
      <p>sosyal medya, oyunlar, filmler, araçlar ve internetin geri kalanı.</p>
      <button type="button" class="btn primary" data-view-btn="links">${ico('folder')}open archive</button>`;
  }

  /* Canlı veri: js/data.js içindeki liveApi adresindeki küçük Worker'dan gelir
     (TikTok son video · Letterboxd son log · Spotify son çalınan). Adres boşsa
     veya hata olursa data.js'deki elle girilmiş içerik gösterilir. */
  const LF = { track: null, live: false };
  function applyLiveTiktok(t) {
    if (!t || !t.url) return;
    const tt = (S.tiktok = S.tiktok || {});
    tt.latest = Object.assign({}, tt.latest, t);
    const box = $('#w-tiktok .win-body'); if (!box) return;
    const a = $('.thumb', box); const p = $('p', box);
    if (a) {
      a.href = safeUrl(t.url) ? t.url : a.href;
      a.classList.toggle('noise', !t.cover);
      const old = $('img', a); if (old) old.remove();
      if (t.cover) {
        const im = document.createElement('img');
        im.alt = ''; im.referrerPolicy = 'no-referrer';
        im.onerror = () => { im.remove(); a.classList.add('noise'); };
        im.src = t.cover; a.prepend(im);
      }
      let st = $('.stamp', a);
      if (t.date) { if (!st) { st = document.createElement('span'); st.className = 'stamp'; a.append(st); } st.textContent = t.date; }
    }
    if (p) p.textContent = t.caption || '';
    const h = $('.card-head b', box); if (h) h.textContent = t.pinned ? 'pinned post' : 'latest post';
    renderMedia();
  }
  function applyLiveLetterboxd(d) {
    if (!d || !d.film) return;
    const lb = (S.letterboxd = S.letterboxd || {});
    const list = Array.isArray(d.reviews) && d.reviews.length ? d.reviews : [d];
    lb.reviews = list.slice(0, 5);
    if (lb.reviews.length < 2 && !LF.rssTried) { LF.rssTried = true; pollLetterboxdRss(); }
    const r = list[0];
    const box = $('#w-lbx .win-body');
    if (box) {
      const rv = $('.review', box); const btn = $('a.btn', box);
      if (rv) {
        rv.classList.remove('empty');
        rv.innerHTML = `${poster(r)}
          <div>
            <div class="rv-title">${esc(r.film)} <span class="yr">${esc(r.year || '')}</span></div>
            <div class="stars" aria-label="${esc(r.rating ?? 0)} / 5">${stars(r.rating)}</div>
            <p class="rv-ex">${r.excerpt ? `“${esc(r.excerpt)}”` : esc(r.date || '')}</p>
          </div>`;
      }
      if (btn && safeUrl(r.url)) btn.href = r.url;
      const h = $('.card-head b', box); if (h) h.textContent = 'last logged';
    }
    renderMedia();
  }
  async function pollLive() {
    if (!S.liveApi) return;
    try {
      const r = await fetch(S.liveApi, { cache: 'no-store' });
      if (!r.ok) return;
      const d = await r.json();
      const sig = JSON.stringify(d);
      if (sig === LF.sig) return;
      LF.sig = sig;
      applyLiveTiktok(d.tiktok);
      if (!S.letterboxdApi) applyLiveLetterboxd(d.letterboxd);
      if (d.spotify && d.spotify.track) {
        LF.live = !!d.spotify.live; LF.track = d.spotify; renderMusic();
      }
    } catch (e) { /* ağ hatası: statik kartlar kalır */ }
  }
  /* Worker yokken Letterboxd günlüğü: herkese açık RSS, CORS proxy üzerinden (en iyi çaba) */
  async function pollLetterboxdRss() {
    const user = ((S.letterboxd && S.letterboxd.username) || '').trim();
    if (!user) return;
    const rss = `https://letterboxd.com/${encodeURIComponent(user)}/rss/`;
    const proxies = [
      (x) => `https://api.allorigins.win/raw?url=${encodeURIComponent(x)}`,
      (x) => `https://corsproxy.io/?url=${encodeURIComponent(x)}`
    ];
    for (const px of proxies) {
      try {
        const r = await fetch(px(rss));
        if (!r.ok) continue;
        const doc = new DOMParser().parseFromString(await r.text(), 'text/xml');
        const txt = (it, n) => { const e = it.getElementsByTagName(n)[0]; return e ? e.textContent.trim() : ''; };
        const list = [...doc.getElementsByTagName('item')].filter((it) => it.getElementsByTagName('letterboxd:filmTitle').length).slice(0, 5).map((it) => {
          const raw = txt(it, 'description');
          const h = new DOMParser().parseFromString(raw, 'text/html');
          const im = h.querySelector('img'); if (im) { const p = im.closest('p'); (p || im).remove(); }
          let ex = (h.body.textContent || '').replace(/\s+/g, ' ').trim();
          if (/^Watched on /i.test(ex)) ex = '';
          const rt = parseFloat(txt(it, 'letterboxd:memberRating'));
          return { film: txt(it, 'letterboxd:filmTitle'), year: parseInt(txt(it, 'letterboxd:filmYear'), 10) || '', rating: Number.isFinite(rt) ? rt : 0,
            poster: (raw.match(/<img[^>]+src="([^"]+)"/) || [])[1] || '',
            url: txt(it, 'link'), excerpt: ex.slice(0, 280), date: txt(it, 'letterboxd:watchedDate') };
        });
        if (list.length) { applyLiveLetterboxd(Object.assign({}, list[0], { reviews: list })); return; }
      } catch (e) { /* sıradaki proxy */ }
    }
  }
  async function pollLetterboxdApi() {
    try {
      const r = await fetch(S.letterboxdApi, { cache: 'no-store' });
      if (!r.ok) return;
      const d = await r.json();
      const sig = JSON.stringify(d);
      if (sig === LF.lbSig) return;
      LF.lbSig = sig;
      LF.rssTried = true;
      applyLiveLetterboxd(d);
    } catch (e) { /* ağ hatası: eski liste kalır */ }
  }
  function startLive() {
    pollLive(); setInterval(pollLive, 60000);
    if (S.letterboxdApi) { pollLetterboxdApi(); setInterval(pollLetterboxdApi, 300000); }
    else if (!S.liveApi) { pollLetterboxdRss(); setInterval(pollLetterboxdRss, 600000); }
  }

  function renderMusic() {
    const sp = S.spotify || {}; const np = LF.track || sp.nowPlaying || {};
    const emb = LF.track ? '' : spEmbed(sp.embed);
    const html = emb
      ? `<div class="np-label">${BRAND.spotify}<span>${esc(sp.label || 'spotify')}</span></div>${spFrame(emb)}`
      : `<div class="np">
          <div class="cover">${np.cover ? `<img src="${esc(np.cover)}" alt="${esc(np.track || '')} albüm kapağı">` : '<div class="vinyl" aria-hidden="true"><span></span></div>'}</div>
          <div class="np-info">
            <div class="np-label">${BRAND.spotify}<span>${esc(LF.track ? (LF.live ? 'now playing' : 'last played') : (np.track ? (sp.label || 'now playing') : 'spotify'))}</span><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
            <div class="np-track">${esc(np.track || '// sinyal yok')}</div>
            <div class="np-artist">${esc(np.artist || '')}</div>
            <a class="btn" href="${u(np.url || sp.profileUrl)}" target="_blank" rel="noopener">${ico('ext')}open in spotify</a>
          </div>
        </div>`;
    ['#music', '#musicMedia'].forEach((sel) => { const el = $(sel); if (el) el.innerHTML = html; });
  }

  /* ================= RENDER: OTHER VIEWS ================= */
  function renderBlog() {
    const posts = (S.blog && S.blog.posts) || [];
    $('#blogBody').innerHTML = `<div class="blog-dirs">
        <div class="dir-card"><span class="ni">${ico('folder')}</span><b>(yakında...)</b></div>
      </div>`
      + (posts.length
        ? `<ul class="post-list">${posts.map((p) => `<li><span class="pl-d">${esc(p.date)}</span>${safeUrl(p.url) ? `<a href="${u(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : `<b>${esc(p.title)}</b>`}<span class="pl-t">${esc(p.type)}</span><p>${esc(p.excerpt)}</p></li>`).join('')}</ul>`
        : '<pre class="term">C:\\BLOG&gt; dir\n\n   0 File(s)          0 bytes\n\n&gt; yazılar henüz derleniyor. yakında burada.<span class="cursor" aria-hidden="true"></span></pre>');
  }

  function renderMedia() {
    const tt = S.tiktok || {}; const lt = tt.latest || {};
    const lb = S.letterboxd || {}; const sp = S.spotify || {};
    const pls = sp.playlists || [];
    const firstEmbed = spEmbed((pls.find((p) => spEmbed(p.embed || p.url)) || {}).embed || '') || spEmbed(sp.embed);
    $('#mediaGrid').innerHTML = `
      <section class="win" id="w-m-tt" data-title="TikTok.exe — feed" data-icon="play">
        <div class="win-body card" style="display:flex;flex-direction:column;gap:10px">
          <div class="card-head"><span class="brand">${BRAND.tiktok}</span><div><b>${esc(tt.username || '')}</b><small>${lt.pinned ? 'pinned post' : 'latest post'} · ${esc(lt.date || '')}</small></div></div>
          <a class="thumb${lt.cover ? '' : ' noise'}" href="${u(lt.url || tt.profileUrl)}" target="_blank" rel="noopener" aria-label="Son TikTok videosunu aç">
            ${lt.cover ? `<img src="${esc(lt.cover)}" alt="" loading="lazy">` : ''}<span class="play">${ico('play')}</span>
          </a>
          <p style="margin:0;color:var(--muted)">${esc(lt.caption || '')}</p>
          <div><a class="btn" href="${u(tt.profileUrl)}" target="_blank" rel="noopener">${ico('ext')}open profile</a></div>
        </div>
      </section>
      <section class="win" id="w-m-lb" data-title="Letterboxd.exe — diary" data-icon="film">
        <div class="win-body">
          <ul class="diary">${(lb.reviews || []).map((r) => `
            <li>${poster(r)}<div>
              <div class="rv-title">${safeUrl(r.url) ? `<a href="${u(r.url)}" target="_blank" rel="noopener">${esc(r.film)}</a>` : esc(r.film)} <span class="yr">${esc(r.year || '')}</span></div>
              <div class="stars">${stars(r.rating)}</div><span class="d">${esc(r.date || '')}</span>
              <p>${esc(r.excerpt || '')}</p></div></li>`).join('') || '<li class="empty">&gt; günlük çekiliyor…</li>'}
          </ul>
          <p style="margin:12px 0 0"><a class="btn" href="${u(lb.profileUrl)}" target="_blank" rel="noopener">${ico('ext')}letterboxd profile</a></p>
        </div>
      </section>
      <section class="win span2" id="w-m-np" data-title="now_playing.mp3" data-icon="music">
        <div class="win-body" id="musicMedia"></div>
      </section>
      <section class="win span2" id="w-m-sp" data-title="Spotify — playlists" data-icon="music">
        <div class="win-body">
          <ul class="pl-rows">${pls.map((p) => `<li><a href="${u(p.url)}" target="_blank" rel="noopener">${BRAND.spotify}<span>${esc(p.name)}<small>${esc(p.desc || '')}</small></span></a></li>`).join('') || '<li>// çalma listesi yok</li>'}</ul>
          ${firstEmbed ? spFrame(firstEmbed) : ''}
        </div>
      </section>`;
    chromeAll($('#mediaGrid'));
    renderMusic();
  }

  function renderAbout() {
    const p = S.profile || {};
    $('#aboutBody').innerHTML = `<div class="about-grid">
        <div class="avatar">${p.avatar ? `<img src="${esc(p.avatar)}" alt="${esc(p.name || 'avatar')}">` : pixelAvatar()}</div>
        <div>${(p.about || []).map((x) => `<p>${esc(x)}</p>`).join('')}
          <dl class="facts">${(p.facts || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        </div></div>`;
    $('#fateTable').innerHTML = fateTableHtml();
  }
  function fateTableHtml() {
    return `<p style="margin:0 0 10px;color:var(--muted)">Tek bir D20. Her yüzün olasılığı eşit: %5. Hile yok, ağırlık yok.</p>
      <div class="tbl-scroll"><table class="fate-tbl"><thead><tr><th>d20</th><th>event</th><th>what happens</th></tr></thead><tbody>
      ${FATE.slice(1).map((f, i) => `<tr class="${i === 0 ? 'is-1' : i === 19 ? 'is-20' : ''}"><td>${i + 1}</td><td>${esc(f.t)}</td><td>${esc(f.d)}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

  /* ================= VIEWS / NAV ================= */
  const VIEWS = ['home', 'links', 'blog', 'media', 'about'];
  function show(v) {
    if (!VIEWS.includes(v)) v = 'home';
    $$('.view').forEach((el) => { el.hidden = el.dataset.view !== v; });
    $$('[data-view-btn]').forEach((b) => {
      if (b.dataset.viewBtn === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (location.hash.slice(1) !== v) {
      try { history.replaceState(null, '', `#${v}`); } catch (e) { /* file:// bazı tarayıcılarda */ }
    }
    if (v === 'links') renderLinks();
    closeMenus(); closeStart();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function closeMenus() { $$('.menu.open').forEach((m) => { m.classList.remove('open'); $('button', m).setAttribute('aria-expanded', 'false'); }); }
  function openMenu(m) { closeMenus(); m.classList.add('open'); $('button', m).setAttribute('aria-expanded', 'true'); }
  function closeStart() { $('#startMenu').hidden = true; $('#startBtn').setAttribute('aria-expanded', 'false'); }

  function toggle(what) {
    if (what === 'sound') { setSound(!Sound.on); return; }
    prefs[what] = !prefs[what];
    store.set('myspace.prefs', prefs);
    applyPrefs();
  }

  function run(cmd) {
    closeMenus(); closeStart();
    const i = cmd.indexOf(':');
    const a = i < 0 ? cmd : cmd.slice(0, i);
    const arg = i < 0 ? '' : cmd.slice(i + 1);
    switch (a) {
      case 'view': show(arg); break;
      case 'links': L.filter = arg && arg !== 'all' ? arg : 'all'; L.q = ''; $('#lkSearch').value = ''; show('links'); break;
      case 'link': break; /* düzenleme komutları kapalı */
            case 'fate': if (arg === 'roll') roll(); else clearHistory(); break;
      case 'toggle': toggle(arg); break;
      case 'help': if (arg === 'fate') fateTableDialog(); else keysDialog(); break;
      case 'sys': shutdown(); break;
      default: break;
    }
  }

  function fateTableDialog() { openDialog({ title: 'FATE.exe — results.tbl', icon: 'd20', width: 620, body: fateTableHtml() }); }
  function keysDialog() {
    openDialog({
      title: 'shortcuts.txt', icon: 'about', width: 360,
      body: `<dl class="keys"><dt>R</dt><dd>D20 at</dd><dt>1–5</dt><dd>Home · Links · Blog · Media · About</dd><dt>Esc</dt><dd>açık pencereyi / menüyü kapat</dd></dl>`
    });
  }
  function shutdown() {
    Rain.pause();
    const o = fx('fx-off', '<div>It\'s now safe to turn off<br>your computer.<small>click or press any key to reboot</small></div>');
    o.setAttribute('role', 'button'); o.tabIndex = 0;
    const wake = () => { o.remove(); Rain.resume(); removeEventListener('keydown', wake); log('system rebooted.', 'hi'); };
    o.addEventListener('click', wake);
    setTimeout(() => addEventListener('keydown', wake), 60);
    o.focus();
  }

  /* ================= FX helpers ================= */
  function fx(cls, html = '') {
    const el = document.createElement('div');
    el.className = `fx ${cls}`;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html;
    document.body.append(el);
    return el;
  }
  function burst(x, y, colors, count = 40, spread = 160) {
    if (reduced()) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'px';
      const a = Math.random() * Math.PI * 2;
      const d = spread * (0.35 + Math.random() * 0.9);
      const s = 3 + Math.round(Math.random() * 5);
      p.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;background:${colors[i % colors.length]};animation-duration:${600 + Math.random() * 800}ms`;
      document.body.append(p);
      p.addEventListener('animationend', () => p.remove());
    }
  }
  async function typeInto(el, text, speed = 20) {
    if (!el) return;
    if (reduced()) { el.textContent = text; return; }
    el.textContent = '';
    for (const ch of text) {
      if (!el.isConnected) return;
      el.textContent += ch;
      await sleep(ch === '\n' ? 140 : speed);
    }
  }
  async function decode(el, final) {
    const g = '▓▒░#$%&@!?/\\<>01';
    const step = Math.max(1, Math.floor(final.length / 16));
    for (let i = 0; i <= final.length; i += step) {
      el.textContent = final.slice(0, i) + Array.from({ length: final.length - i }, () => g[Math.floor(Math.random() * g.length)]).join('');
      await sleep(60);
    }
    el.textContent = final;
  }
  const dieCenter = () => { const r = $('#d20').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ================= FATE.exe ================= */
  const asLink = (l) => l && ({ title: l.name, sub: `${l.category} · ${hostOf(l.url)}`, text: l.desc, url: l.url, cta: 'OPEN ↗', icon: linkIcon(l), lid: l.id });
  const asReview = (r) => r && ({ title: `${r.film}${r.year ? ` (${r.year})` : ''}`, sub: r.rating != null ? stars(r.rating) : 'review', text: r.excerpt, url: r.url, poster: r, cta: 'READ ON LETTERBOXD ↗' });
  const asMovie = (m) => m && ({ title: `${m.title}${m.year ? ` (${m.year})` : ''}`, sub: 'recommended', text: m.note, url: m.url, poster: { film: m.title, year: m.year, poster: m.poster }, cta: 'DETAILS ↗' });
  const asMemory = (m) => m && ({ title: m.title || 'memory.fragment', sub: m.date, text: m.text, url: m.url, cta: 'OPEN ↗' });
  const asPlaylist = (p) => p && ({ title: p.name, sub: 'spotify playlist', text: p.desc, url: p.url, cta: 'OPEN IN SPOTIFY ↗', embed: spEmbed(p.embed) });
  const asPost = (p) => p && ({ title: p.title, sub: `${p.type || 'post'} · ${p.date || ''}`, text: p.excerpt, url: p.url, cta: 'READ ↗' });
  function archivePool() {
    const sp = S.spotify || {}; const lb = S.letterboxd || {};
    return [
      ...L.items.map(asLink),
      ...(lb.reviews || []).map(asReview),
      ...(S.movies || []).map(asMovie),
      ...(S.memories || []).map(asMemory),
      ...((S.blog && S.blog.posts) || []).map(asPost),
      ...(sp.playlists || []).map(asPlaylist)
    ].filter(Boolean);
  }
  function itemHtml(it) {
    if (!it) return '<div class="fate-item empty">// arşiv şu an boş.</div>';
    const url = safeUrl(it.url || '');
    const media = it.icon ? `<div class="fi-ico">${it.icon}</div>` : it.poster ? poster(it.poster) : '';
    return `<div class="fate-item">${media}<div class="fi-body">
      <div class="fi-title">${esc(it.title)}</div>
      ${it.sub ? `<div class="fi-sub">${esc(it.sub)}</div>` : ''}
      ${it.text ? `<p>${esc(it.text)}</p>` : ''}
      ${it.embed ? spFrame(it.embed) : ''}
      ${url ? `<a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener"${it.lid ? ` data-lid="${esc(it.lid)}"` : ''}>${esc(it.cta || 'OPEN ↗')}</a>` : ''}
    </div></div>`;
  }
  function fateDialog(n, { lead = '', item, extra = '', cls = '', typed = null, width = 440 } = {}) {
    const f = FATE[n];
    const d = openDialog({
      title: `FATE.exe :: ${pad(n)} ${f.t}`, icon: 'd20', cls: `fate-dlg ${cls}`, width,
      body: `<div class="fate-head"><span class="fate-n${n === 1 ? ' is-1' : n === 20 ? ' is-20' : ''}">${n}</span>
               <div><div class="fate-t">${esc(f.t)}</div>${lead ? `<div class="fate-lead">${esc(lead)}</div>` : ''}</div></div>
             ${item !== undefined ? itemHtml(item) : ''}${extra}`
    });
    if (typed) typeInto($('.typed', d), typed);
    return d;
  }
  const typedBox = (cls = '') => `<pre class="term typed ${cls}"></pre>`;

  let altTimer = 0;
  const FATE = [
    null,
    { t: 'SYSTEM FAILURE', d: 'Kritik başarısızlık animasyonu ve ERROR 001.', run: natural1 },
    { t: 'LOST SIGNAL', d: 'Aradığın bağlantı şu anda kayıp.',
      run: (n) => fateDialog(n, { lead: 'Aradığın bağlantı şu anda kayıp.', extra: '<div class="static noise">NO SIGNAL</div><p style="margin:8px 0 0;color:#5c7a64">// sinyal bir sonraki atışta geri gelebilir.</p>' }) },
    { t: 'CORRUPTED DATA', d: 'Bozulmuş dosya efektiyle rastgele bir arşiv açılır.', run: corrupted },
    { t: 'WRONG TURN', d: 'Rastgele bir web sitesi açılır.',
      run: (n) => { const s = pick(S.randomSites); fateDialog(n, { lead: 'Yanlış bir dönemeç aldın. Bakalım nereye çıkıyor…', item: s ? { title: hostOf(s), sub: 'random destination', url: s, cta: 'GO ↗' } : null }); } },
    { t: 'BAD OMEN', d: 'Şansın pek yanında değil; rastgele bir film incelemesi.',
      run: (n) => fateDialog(n, { lead: 'Şansın pek yanında değil. Teselli olarak bir inceleme:', item: asReview(pick((S.letterboxd || {}).reviews)) }) },
    { t: 'NEW CONNECTION', d: 'Rastgele bir sosyal medya bağlantısı.',
      run: (n) => fateDialog(n, { lead: 'Yeni bir bağlantı kuruldu.', item: asLink(pick(byCat('Social'))) }) },
    { t: 'MEMORY FRAGMENT', d: 'Eski bir paylaşım veya yazı gösterilir.',
      run: (n) => fateDialog(n, { lead: 'Hafızadan bir parça kurtarıldı.', item: pick([...(S.memories || []).map(asMemory), ...((S.blog && S.blog.posts) || []).map(asPost)]) }) },
    { t: 'UNEXPECTED VISITOR', d: 'Rastgele bir oyun bağlantısı keşfedilir.',
      run: (n) => fateDialog(n, { lead: 'Kapıda beklenmedik bir ziyaretçi var.', item: asLink(pick(byCat('Gaming'))) }) },
    { t: 'TRANSMISSION RECEIVED', d: 'Spotify çalma listelerinden biri açılır.',
      run: (n) => fateDialog(n, { lead: 'Bir yayın yakalandı…', item: asPlaylist(pick((S.spotify || {}).playlists)) }) },
    { t: 'HALF WAY THERE', d: 'Rastgele bir film önerilir.',
      run: (n) => fateDialog(n, { lead: 'Yolun yarısındasın. Bu akşam şunu izle:', item: asMovie(pick(S.movies)) }) },
    { t: 'SECRET MESSAGE', d: 'Gizli bir sistem mesajı gösterilir.',
      run: (n) => fateDialog(n, { lead: 'Şifre çözüldü:', extra: typedBox(), typed: pick(S.secretMessages) || '> ...' }) },
    { t: 'NEW DISCOVERY', d: 'Daha önce ziyaret edilmemiş bir bağlantı açılır.', run: discovery },
    { t: 'GLITCH IN REALITY', d: 'Kısa ekran bozulması ve gizli mesaj.', run: glitchReality },
    { t: 'DEJA VU', d: 'Rastgele bir Letterboxd incelemesi tekrar gösterilir.',
      run: (n) => fateDialog(n, { lead: 'Bunu daha önce görmüştün… değil mi?', item: asReview(pick((S.letterboxd || {}).reviews)) }) },
    { t: 'THE ARCHIVIST', d: 'Arşivden rastgele bir içerik seçilir.',
      run: (n) => fateDialog(n, { lead: 'Arşivci tozlu raflardan bunu seçti:', item: pick(archivePool()) }) },
    { t: 'HIDDEN DIRECTORY', d: 'Gizli bağlantı kategorisi açılır.', run: hiddenDirectory },
    { t: 'ALTERNATE REALITY', d: 'Ana sayfanın alternatif renk düzeni kısa süreliğine etkinleşir.', run: alternate },
    { t: 'SYSTEM OVERRIDE', d: 'Özel animasyonla rastgele bir içerik açılır.', run: override },
    { t: 'THE PROPHECY', d: 'Kullanıcıya özel bir kehanet mesajı.',
      run: (n) => fateDialog(n, { lead: 'Zar konuştu. Kehanetin:', extra: typedBox('w20'), typed: `> ${pick(S.prophecies) || '...'}` }) },
    { t: 'NATURAL 20', d: 'Kritik başarı animasyonu ve gizli arşive erişim.', run: natural20 }
  ];

  async function corrupted(n) {
    const it = pick(archivePool());
    const d = fateDialog(n, { lead: 'Bozuk bir sektörden veri kurtarılıyor…', item: it, cls: 'corrupt' });
    const t = $('.fi-title', d);
    if (t && !reduced()) await decode(t, t.textContent);
  }
  function discovery(n) {
    const fresh = L.items.filter((l) => !visited.has(l.id));
    const l = pick(fresh);
    if (l) fateDialog(n, { lead: 'Henüz hiç tıklamadığın bir bağlantı bulundu:', item: asLink(l) });
    else fateDialog(n, { lead: 'Her bağlantıyı zaten gezmişsin. Gerçek bir kaşif.', item: asLink(pick(L.items)) });
  }
  async function glitchReality(n) {
    const g = fx('fx-glitch');
    document.body.classList.add('glitching');
    await sleep(reduced() ? 0 : 900);
    document.body.classList.remove('glitching'); g.remove();
    fateDialog(n, { lead: 'Gerçeklikte kısa bir kayma tespit edildi.', extra: typedBox(), typed: pick(S.glitchMessages) || '> ...' });
  }
  function hiddenDirectory(n) {
    const dir = S.hiddenDirectory || [];
    fateDialog(n, {
      lead: 'C:\\HIDDEN dizinine erişim açıldı.',
      extra: dir.length
        ? `<ul class="dir">${dir.map((x) => `<li><a href="${u(x.url)}" target="_blank" rel="noopener">${ico('folder')}<span>${esc(x.name)}<small>${esc(x.note || hostOf(x.url))}</small></span></a></li>`).join('')}</ul>`
        : '<div class="fate-item empty">// dizin boş.</div>'
    });
  }
  function alternate(n) {
    document.body.classList.add('alt-reality');
    clearTimeout(altTimer);
    altTimer = setTimeout(() => { document.body.classList.remove('alt-reality'); log('reality restored.', 'hi'); }, 12000);
    log('ALTERNATE REALITY active for 12s', 'warn');
    fateDialog(n, { lead: 'Gerçeklik bir süreliğine değişti. 12 saniye sonra normale dönecek.' });
  }
  async function override(n) {
    const o = fx('fx-sweep', '<span>SYSTEM OVERRIDE</span>');
    Sound.tone(220, 0.5, 'sawtooth', 0, 0.04); Sound.tone(440, 0.4, 'square', 0.3, 0.03);
    await sleep(reduced() ? 0 : 1250);
    o.remove();
    fateDialog(n, { lead: 'Sistem kontrolü ele geçirdi ve senin için bir şey seçti:', item: pick(archivePool()), cls: 'dlg-override' });
  }

  async function natural1(n) {
    const die = $('#d20');
    die.classList.add('crit-fail');
    Die3D.mood('fail');
    Rain.pause();
    document.body.classList.add('frozen');           // ekran donar
    await sleep(reduced() ? 0 : 380);
    document.body.classList.remove('frozen');
    const g = fx('fx-glitch');                       // yatay çizgilerle bozulma
    document.body.classList.add('glitching');
    Sound.error();
    await sleep(reduced() ? 0 : 650);
    const err = fx('fx-error', '<span>ERROR 001</span>');
    const [x, y] = dieCenter();
    burst(x, y, ['#ff4b3a', '#FF984C', '#5c140d', '#00FF41'], 48, 150);
    await sleep(reduced() ? 400 : 1000);
    document.body.classList.remove('glitching'); g.remove();
    err.classList.add('out'); setTimeout(() => err.remove(), 700);
    log('FATAL ERROR: REALITY.EXE HAS STOPPED RESPONDING', 'crit');
    fateDialog(n, {
      cls: 'dlg-error', lead: 'Natural 1. Kritik başarısızlık.',
      extra: `${typedBox('err')}<div class="form-actions"><button type="button" class="btn primary" data-reroll>TRY AGAIN</button></div>`,
      typed: 'FATAL ERROR:\nREALITY.EXE HAS STOPPED RESPONDING.\n\nThe system recommends trying again.'
    });
    Rain.resume();
  }

  async function natural20() {
    const die = $('#d20');
    Rain.pause(); $('#rain').classList.add('stopped');          // yağmur durur
    die.classList.add('crit-win', 'ascend');                     // zar yükselir & döner
    die.insertAdjacentHTML('beforeend', '<span class="ring"></span><span class="ring r2"></span><span class="ring r3"></span>');
    Sound.success();
    if (Die3D.ready) { Die3D.mood('win'); await Die3D.celebrate(reduced() ? 200 : 2300); }
    else await sleep(reduced() ? 200 : 2300);
    const [x, y] = dieCenter();
    const fl = fx('fx-flash'); fl.style.setProperty('--x', `${x}px`); fl.style.setProperty('--y', `${y}px`);
    setTimeout(() => fl.remove(), 1000);
    burst(x, y, ['#8B65B8', '#FF984C', '#c9a6ff', '#ffd2a8'], 90, 280);
    await sleep(reduced() ? 0 : 600);
    die.classList.remove('ascend');
    if (Die3D.ready) Die3D.land();
    setTimeout(() => $$('.ring', die).forEach((r) => r.remove()), 900);
    $('#rain').classList.remove('stopped'); Rain.resume();
    log('SYSTEM OVERRIDE: ACCESS GRANTED', 'win');
    openHiddenArchive();
  }
  function openHiddenArchive() {
    const items = S.hiddenArchive || [];
    const d = openDialog({
      title: 'hidden_archive.exe', icon: 'folder', cls: 'dlg-win', width: 480,
      body: `<div class="fate-head"><span class="fate-n is-20">20</span><div><div class="fate-t">NATURAL 20</div><div class="fate-lead">Kritik başarı.</div></div></div>
        <pre class="term w20 typed"></pre>
        <div class="archive-list" hidden>${items.map((it) => itemHtml({ title: it.title, text: it.text, url: it.url, cta: 'OPEN ↗' })).join('') || itemHtml(null)}</div>`
    });
    typeInto($('.typed', d), 'SYSTEM OVERRIDE:\nACCESS GRANTED.\n\nYOU HAVE BROKEN THE SYSTEM.\n\nCongratulations. Today, probability is on your side.\nAccess to the hidden archive has been granted.', 16)
      .then(() => { const a = $('.archive-list', d); if (a) a.hidden = false; });
  }

  /* ================= 3D D20 (Three.js) =================
     Gerçek ikosahedron: 20 yüz, karşılıklı yüzlerin toplamı 21.
     Sonuç yüzü, atış bitince kameraya dönük ve dik durur.
     Three.js yüklenemezse eski SVG zar kullanılır. */
  const Die3D = (() => {
    const api = { ready: false };
    const T = window.THREE;
    if (!T) return api;
    let renderer, scene, cam, die, edges, faces = [];
    let anim = null, raised = 0, idleStart = 0;
    const target = new T.Quaternion();
    const tilt = new T.Quaternion();   // eğim yok: gelen sayı tam önde, dik durur
    const COLORS = { idle: 0x00ff41, fail: 0xff4b3a, win: 0xff984c };

    function faceTexture(n) {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      const grd = g.createLinearGradient(0, 0, 0, 256);
      grd.addColorStop(0, '#4d3280'); grd.addColorStop(1, '#1b0f31');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(57,185,93,.35)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(128, 40); g.lineTo(32, 198); g.lineTo(224, 198); g.closePath(); g.stroke();
      g.font = '96px VT323, monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = 'rgba(0,255,65,.9)'; g.shadowBlur = 14;
      g.fillStyle = n === 20 ? '#FF984C' : n === 1 ? '#ff6a50' : '#00FF41';
      g.fillText(String(n), 128, 146);
      if (n === 6 || n === 9) { g.shadowBlur = 6; g.fillRect(108, 182, 40, 6); }
      const tex = new T.CanvasTexture(c);
      tex.anisotropy = 4;
      return tex;
    }

    function build(canvas) {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(176, 176, false);
      scene = new T.Scene();
      cam = new T.PerspectiveCamera(32, 1, 0.1, 20);
      cam.position.set(0, 0, 4.7);
      scene.add(new T.AmbientLight(0xffffff, 0.55));
      const key = new T.DirectionalLight(0xffffff, 0.95); key.position.set(2, 3, 4); scene.add(key);
      const p1 = new T.PointLight(0x8b65b8, 1.4, 12); p1.position.set(-3, -1, 2.5); scene.add(p1);
      const p2 = new T.PointLight(0xff984c, 0.6, 12); p2.position.set(3, -2, 1.5); scene.add(p2);

      let geo = new T.IcosahedronGeometry(1, 0);
      if (geo.index) geo = geo.toNonIndexed();
      const pos = geo.attributes.position;
      const uv = new Float32Array(pos.count * 2);
      const UVS = [0.5, 0.95, 0.03, 0.17, 0.97, 0.17];   // üst köşe = yüzün "yukarısı"
      const info = [];
      for (let f = 0; f < pos.count / 3; f++) {
        uv.set(UVS, f * 6);
        const a = new T.Vector3().fromBufferAttribute(pos, f * 3);
        const b = new T.Vector3().fromBufferAttribute(pos, f * 3 + 1);
        const c = new T.Vector3().fromBufferAttribute(pos, f * 3 + 2);
        const cen = a.clone().add(b).add(c).divideScalar(3);
        info.push({ n: cen.clone().normalize(), up: a.clone().sub(cen).normalize(), num: 0 });
      }
      geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
      let next = 1;                                         // karşılıklı yüzler: n + (21 - n)
      info.forEach((f) => {
        if (f.num) return;
        f.num = next;
        const opp = info.find((o) => !o.num && o.n.dot(f.n) < -0.99);
        if (opp) opp.num = 21 - next;
        next += 1;
      });
      geo.clearGroups();
      info.forEach((f, i) => geo.addGroup(i * 3, 3, i));
      const mats = info.map((f) => {
        const t = faceTexture(f.num);
        return new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22, roughness: 0.42, metalness: 0.25, flatShading: true });
      });
      die = new T.Mesh(geo, mats);
      edges = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: COLORS.idle }));
      edges.scale.setScalar(1.004);
      die.add(edges);
      scene.add(die);
      faces = info;
    }

    function quatFor(n) {
      const f = faces.find((x) => x.num === n);
      const x = new T.Vector3().crossVectors(f.up, f.n).normalize();
      const m = new T.Matrix4().makeBasis(x, f.up, f.n).transpose();   // yüz → kameraya, yukarısı → +Y
      return tilt.clone().multiply(new T.Quaternion().setFromRotationMatrix(m));
    }

    const wobbleAxis = new T.Vector3(0.3, 1, 0).normalize();
    const qw = new T.Quaternion();
    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden && !anim) return;
      if (anim) {
        if (anim(now)) { anim = null; idleStart = now; }
      } else if (!reduced()) {
        const t = now - idleStart;
        qw.setFromAxisAngle(wobbleAxis, Math.sin(t / 1500) * 0.06);
        die.quaternion.copy(qw).multiply(target);
        die.position.y = raised + Math.sin(t / 900) * 0.035;
      } else {
        die.quaternion.copy(target); die.position.y = raised;
      }
      renderer.render(scene, cam);
    }

    const rndAxis = () => new T.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();

    /* fn(t) 0→1 arası çağrılır. Sekme arka plandaysa (rAF durur) zamanlayıcı animasyonu yine bitirir. */
    function play(fn, ms) {
      return new Promise((res) => {
        let start = null;
        const step = (now) => {
          if (start === null) start = now;
          const t = reduced() ? 1 : Math.min(1, (now - start) / ms);
          fn(t);
          if (t >= 1) { res(); return true; }
          return false;
        };
        anim = step;
        setTimeout(() => {
          if (anim !== step) return;
          fn(1); anim = null; idleStart = performance.now();
          renderer.render(scene, cam); res();
        }, ms + 600);
      });
    }

    api.roll = (n, dur) => {
      const q0 = die.quaternion.clone();
      const qT = quatFor(n);
      target.copy(qT);
      const ax1 = rndAxis(); const ax2 = rndAxis();
      const turns = Math.PI * 2 * (3 + Math.random() * 1.5);
      const qa = new T.Quaternion(); const qb = new T.Quaternion(); const qp = new T.Quaternion();
      return play((t) => {
        const rem = Math.pow(1 - t, 3);                       // ease-out: hızlı başla, yavaşça otur
        qa.setFromAxisAngle(ax1, turns * rem);
        qb.setFromAxisAngle(ax2, turns * 0.35 * rem);
        qp.copy(qa).multiply(qb).multiply(qT);
        if (t < 0.12) die.quaternion.copy(q0).slerp(qp, t / 0.12); else die.quaternion.copy(qp);
        die.position.y = raised + Math.abs(Math.sin(t * Math.PI * 3)) * 0.55 * Math.pow(1 - t, 1.4);  // zıplamalar
        die.scale.setScalar(1 - 0.07 * Math.sin(t * Math.PI));
      }, dur);
    };

    api.celebrate = (ms) => {
      const q0 = die.quaternion.clone();
      const qT = quatFor(20);
      target.copy(qT);
      const Y = new T.Vector3(0, 1, 0);
      const qy = new T.Quaternion(); const qp = new T.Quaternion();
      return play((t) => {
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        qy.setFromAxisAngle(Y, Math.PI * 2 * 3 * (1 - e));    // havada kendi ekseninde döner
        qp.copy(qy).multiply(qT);
        if (t < 0.15) die.quaternion.copy(q0).slerp(qp, t / 0.15); else die.quaternion.copy(qp);
        const rise = 1 - Math.pow(1 - Math.min(1, t / 0.35), 3);
        raised = 0.34 * rise;
        die.position.y = raised;
        die.scale.setScalar(1 + 0.12 * rise);
      }, ms);
    };

    api.land = (ms = 550) => {
      const y0 = raised; const s0 = die.scale.x;
      return play((t) => {
        const e = 1 - Math.pow(1 - t, 3);
        raised = y0 * (1 - e);
        die.position.y = raised;
        die.scale.setScalar(s0 + (1 - s0) * e);
        die.quaternion.copy(target);
      }, ms);
    };

    /* kameraya en çok bakan yüz (test / hata ayıklama için) */
    api.facing = () => {
      const cam = new T.Vector3(0, 0, 1);
      return faces.map((f) => ({ num: f.num, d: f.n.clone().applyQuaternion(die.quaternion).dot(cam) }))
        .sort((a, b) => b.d - a.d)[0];
    };

    api.mood = (m) => {
      if (!die) return;
      edges.material.color.setHex(COLORS[m] || COLORS.idle);
      die.material.forEach((mt) => mt.emissive.setHex(m === 'fail' ? 0xff7a60 : 0xffffff));
    };

    api.init = async () => {
      try {
        if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('96px VT323'), sleep(2500)]);
        const canvas = document.createElement('canvas');
        canvas.className = 'd20-3d';
        canvas.setAttribute('aria-hidden', 'true');
        build(canvas);
        target.copy(quatFor(20));
        die.quaternion.copy(target);
        $('#d20 .d20-inner').append(canvas);
        $('#d20').classList.add('d3');
        api.ready = true;
        idleStart = performance.now();
        requestAnimationFrame(frame);
      } catch (e) {
        console.warn('3D zar başlatılamadı, SVG zar kullanılıyor.', e);
      }
    };
    return api;
  })();

  /* roll */
  let rolling = false;
  let rolls = store.get('myspace.rolls', []);
  if (!Array.isArray(rolls)) rolls = [];
  function addHistory(n) {
    rolls.unshift({ n, t: FATE[n].t, a: FATE[n].d, at: Date.now() });
    rolls = rolls.slice(0, 30);
    store.set('myspace.rolls', rolls);
    renderHistory();
  }
  function renderHistory() {
    $('#history').innerHTML = rolls.length
      ? rolls.slice(0, 12).map((r) => `<li class="${r.n === 1 ? 'is-1' : r.n === 20 ? 'is-20' : ''}" title="${esc(new Date(r.at).toLocaleString())} — ${esc(r.a)}"><span class="h-t">${hms(new Date(r.at))}</span><span class="h-n">${pad(r.n)}</span><span class="h-e">${esc(r.t)}</span></li>`).join('')
      : '<li class="h-empty">// no rolls yet</li>';
    $('#trayRoll').textContent = rolls[0] ? `d20:${pad(rolls[0].n)}` : 'd20:--';
  }
  function clearHistory() { rolls = []; store.set('myspace.rolls', rolls); renderHistory(); log('roll history cleared.'); }

  async function roll() {
    if (rolling) return;
    rolling = true;
    const n = randInt(20) + 1;                          // 1–20, her biri %5
    const die = $('#d20'); const num = $('#d20num'); const res = $('#fateResult');
    die.setAttribute('aria-busy', 'true');
    res.className = 'fate-result'; res.textContent = '> rolling…';
    die.classList.remove('crit-fail', 'crit-win', 'landed', 'rolling', 'fast');
    void die.offsetWidth;
    die.classList.add('rolling'); if (n === 1) die.classList.add('fast');
    Sound.roll(Die3D.ready ? 1.35 : 0.85);
    if (Die3D.ready) {
      Die3D.mood(null);
      await Die3D.roll(n, reduced() ? 200 : n === 1 ? 1000 : 1500);
    } else {
      const flick = setInterval(() => { num.textContent = 1 + Math.floor(Math.random() * 20); }, 55);
      await sleep(reduced() ? 200 : n === 1 ? 650 : 950);
      clearInterval(flick);
    }
    num.textContent = n;
    die.classList.remove('rolling', 'fast');
    die.classList.add('landed');
    res.className = `fate-result${n === 1 ? ' is-1' : n === 20 ? ' is-20' : ''}`;
    res.innerHTML = `<b>${n}</b> · ${esc(FATE[n].t)}`;
    addHistory(n);
    log(`FATE.exe rolled ${n} :: ${FATE[n].t}`, n === 1 ? 'crit' : n === 20 ? 'win' : '');
    try { await FATE[n].run(n); } catch (e) { console.error(e); }
    rolling = false;
    die.removeAttribute('aria-busy');
  }

  /* ================= CANVAS: RAIN / GLOBE / EYE ================= */
  /* ---------------- tema: gece / gündüz ---------------- */
  const isDay = () => document.documentElement.dataset.theme === 'day';
  const bgFill = () => (isDay() ? '#ffffff' : '#050805');
  const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  function setTheme(t, save = true) {
    document.documentElement.dataset.theme = t === 'day' ? 'day' : 'night';
    if (save) store.set('myspace.theme', t === 'day' ? 'day' : 'night');
    const b = $('#themeBtn');
    if (b) {
      b.innerHTML = isDay() ? ICON_SUN : ICON_MOON;
      const tip = isDay() ? 'Gece moduna geç' : 'Gündüz moduna geç';
      b.setAttribute('aria-label', tip); b.title = tip; b.setAttribute('aria-pressed', String(isDay()));
    }
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = bgFill();
    try { Rain.reset(); } catch (e) { /* Rain henüz hazır değil */ }
  }

  const Rain = (() => {
    const c = $('#rain'); const ctx = c.getContext('2d');
    const glyphs = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎ0123456789ABCDEF:<>*+=/'.split('');
    const fs = 16;
    let w = 0, h = 0, drops = [], paused = false, last = 0;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      c.style.width = `${w}px`; c.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = Array.from({ length: Math.ceil(w / fs) }, () => Math.random() * -h / fs);
      ctx.fillStyle = bgFill(); ctx.fillRect(0, 0, w, h);
      if (reduced()) { for (let i = 0; i < 60; i++) step(); }
    }
    function step() {
      ctx.fillStyle = isDay() ? 'rgba(255,255,255,0.13)' : 'rgba(5,8,5,0.13)';
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${fs}px VT323, monospace`;
      for (let i = 0; i < drops.length; i++) {
        const y = drops[i] * fs;
        const r = Math.random();
        ctx.fillStyle = isDay()
          ? (r < 0.035 ? '#3b1a8f' : r < 0.55 ? '#7a3ff0' : '#a77bf7')
          : (r < 0.035 ? '#c8ffd6' : r < 0.55 ? '#00FF41' : '#39B95D');
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * fs, y);
        if (y > h && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 1;
      }
    }
    function loop(t) {
      requestAnimationFrame(loop);
      if (paused || document.hidden || reduced() || document.body.classList.contains('no-rain')) return;
      if (t - last < 60) return;
      last = t; step();
    }
    return {
      init() { resize(); addEventListener('resize', resize); requestAnimationFrame(loop); },
      reset() { ctx.fillStyle = bgFill(); ctx.fillRect(0, 0, w, h); },
      pause() { paused = true; },
      resume() { paused = false; }
    };
  })();

  function animate(fn, interval = 33) {
    let last = 0;
    if (reduced()) { fn(0); return; }
    const loop = (t) => {
      requestAnimationFrame(loop);
      if (document.hidden || t - last < interval) return;
      last = t; fn(t);
    };
    requestAnimationFrame(loop);
  }

  function initGlobe() {
    const c = $('#globe'); if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height, cx = W / 2, cy = H / 2, R = W * 0.36;
    let rot = 0;
    animate(() => {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1.6;
      // orbit (arka)
      ctx.strokeStyle = 'rgba(139,101,184,.35)';
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.32, R * 0.36, -0.38, Math.PI, Math.PI * 2); ctx.stroke();
      // küre
      ctx.strokeStyle = 'rgba(0,255,65,.85)';
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        const lat = (i * Math.PI) / 8;
        const y = cy - R * Math.sin(lat); const rx = R * Math.cos(lat);
        ctx.strokeStyle = i === 0 ? 'rgba(0,255,65,.8)' : 'rgba(57,185,93,.5)';
        ctx.beginPath(); ctx.ellipse(cx, y, rx, rx * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 8 + rot;
        const rx = Math.abs(R * Math.cos(a));
        ctx.strokeStyle = Math.sin(a) > 0 ? 'rgba(0,255,65,.7)' : 'rgba(57,185,93,.22)';
        ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(rx, 0.5), R, 0, 0, Math.PI * 2); ctx.stroke();
      }
      // orbit (ön) + uydu
      ctx.strokeStyle = 'rgba(139,101,184,.9)';
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.32, R * 0.36, -0.38, 0, Math.PI); ctx.stroke();
      const t = rot * 2.2;
      const ox = R * 1.32 * Math.cos(t), oy = R * 0.36 * Math.sin(t);
      const ca = Math.cos(-0.38), sa = Math.sin(-0.38);
      ctx.fillStyle = '#FF984C';
      ctx.fillRect(cx + ox * ca - oy * sa - 5, cy + ox * sa + oy * ca - 5, 10, 10);
      rot += 0.008;
    }, 33);
  }

  function initEye() {
    const c = $('#eye'); if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height, cx = W / 2, cy = H / 2;
    const fs = 14; const cols = Math.ceil(W / fs);
    const glyphs = 'ｱｲｳｴｵｶｷｸ01<>/*'.split('');
    const drops = Array.from({ length: cols }, () => ({ y: Math.random() * H, g: glyphs[Math.floor(Math.random() * glyphs.length)] }));
    let blinkAt = 0, nextBlink = 2500;
    const look = { x: 0, y: 0 }, target = { x: 0, y: 0 };
    addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / 500);
      target.x = (dx / d) * k; target.y = (dy / d) * k;
    }, { passive: true });
    animate((t) => {
      if (t > nextBlink) { blinkAt = t; nextBlink = t + 2600 + Math.random() * 4200; }
      const bt = (t - blinkAt) / 220;
      const open = bt < 1 ? Math.max(0.04, Math.abs(bt * 2 - 1)) : 1;
      look.x += (target.x - look.x) * 0.12; look.y += (target.y - look.y) * 0.12;
      const ew = W / 2 - 14, eh = (H / 2 - 14) * open;
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(cx - ew, cy);
        ctx.quadraticCurveTo(cx, cy - eh * 2, cx + ew, cy);
        ctx.quadraticCurveTo(cx, cy + eh * 2, cx - ew, cy);
        ctx.closePath();
      };
      ctx.clearRect(0, 0, W, H);
      ctx.save(); path(); ctx.fillStyle = '#031005'; ctx.fill(); ctx.clip();
      ctx.font = `${fs}px monospace`;
      drops.forEach((dr, i) => {
        ctx.fillStyle = `rgba(0,255,65,${0.18 + (i % 3) * 0.1})`;
        ctx.fillText(dr.g, i * fs, dr.y);
        dr.y += 2.2;
        if (Math.random() < 0.06) dr.g = glyphs[Math.floor(Math.random() * glyphs.length)];
        if (dr.y > H + fs) dr.y = -Math.random() * 40;
      });
      const ir = H * 0.3;
      const ix = cx + look.x * ew * 0.35, iy = cy + look.y * H * 0.12;
      const g = ctx.createRadialGradient(ix, iy, ir * 0.15, ix, iy, ir);
      g.addColorStop(0, '#FF984C'); g.addColorStop(0.5, '#8B65B8'); g.addColorStop(1, 'rgba(139,101,184,.1)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,255,65,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ix, iy, ir * 0.78, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d8ffe2'; ctx.fillRect(ix + ir * 0.12, iy - ir * 0.28, 6, 6);
      ctx.restore();
      ctx.strokeStyle = '#39B95D'; ctx.lineWidth = 3; path(); ctx.stroke();
    }, 50);
  }

  /* ================= EVENTS ================= */
  function bindGlobal() {
    document.addEventListener('click', (e) => {
      const menuBtn = e.target.closest('.menu > button');
      if (menuBtn) {
        const m = menuBtn.parentElement;
        if (m.classList.contains('open')) closeMenus(); else openMenu(m);
        return;
      }
      const vb = e.target.closest('[data-view-btn]');
      if (vb) { e.preventDefault(); show(vb.dataset.viewBtn); return; }
      const cmd = e.target.closest('[data-cmd]');
      if (cmd) { e.preventDefault(); run(cmd.dataset.cmd); return; }
      const act = e.target.closest('[data-act]');
      if (act) { winAction(act.closest('.win'), act.dataset.act); return; }
      const rr = e.target.closest('[data-reroll]');
      if (rr) { closeDialog(rr.closest('.dialog')); roll(); return; }
      const lid = e.target.closest('a[data-lid]');
      if (lid) markVisited(lid.dataset.lid);
      if (!e.target.closest('.menu')) closeMenus();
      if (!e.target.closest('#startMenu, #startBtn')) closeStart();
    });
    $$('.menu > button').forEach((b) => b.addEventListener('mouseenter', () => {
      if ($('.menu.open') && !b.parentElement.classList.contains('open')) openMenu(b.parentElement);
    }));
    $('#startBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const sm = $('#startMenu'); const open = sm.hidden;
      closeMenus();
      sm.hidden = !open; $('#startBtn').setAttribute('aria-expanded', String(open));
      if (open) $('button', sm).focus();
    });
    $('#d20').addEventListener('click', roll);
    $('#soundBtn').addEventListener('click', () => setSound(!Sound.on));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const d = topDialog();
        if (d) { closeDialog(d); return; }
        if ($('.menu.open') || !$('#startMenu').hidden) { closeMenus(); closeStart(); return; }
        const mx = $('.win.max'); if (mx) mx.classList.remove('max');
        return;
      }
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'r' || e.key === 'R') { roll(); return; }
      const map = { 1: 'home', 2: 'links', 3: 'blog', 4: 'media', 5: 'about' };
      if (map[e.key]) show(map[e.key]);
    });
    addEventListener('hashchange', () => show(location.hash.slice(1)));
    RM.addEventListener && RM.addEventListener('change', () => location.reload());
  }

  /* ================= INIT ================= */
  function init() {
    loadLinks();
    applyPrefs();
    setSound(Sound.on);
    renderProfile();
    renderCards();
    renderLinksCard();
    renderMusic();
    startLive();
    renderBlog();
    renderMedia();
    renderAbout();
    renderHistory();
    renderLinksMenu();
    chromeAll(document);
    fillIcons(document);
    bindGlobal();
    bindLinks();
    Rain.init();
    setTheme(store.get('myspace.theme', 'night'), false);
    $('#themeBtn').addEventListener('click', () => setTheme(isDay() ? 'night' : 'day'));
    Die3D.init();
    initGlobe();
    initEye();
    tickClock(); setInterval(tickClock, 1000);
    show(location.hash.slice(1) || 'home');
    boot();
  }
  init();
})();
