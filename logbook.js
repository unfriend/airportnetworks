// The developer logbook's page (logbook.html; tools/logbook/README.md). It reads the relay's folder logbook (a scene of
// the relay's scene store: on the test relay that is R2) as the studio reads a scene: GET /api/scenes/logbook lists its
// files (from R2 each with its own signed link), and each file comes from that link or from /scenes/logbook/<path>. Both
// want the relay's password, which is taken from where the app keeps it (localStorage relayTokens, per relay origin,
// shared.js) or asked once here and kept there. It goes only into the Authorization header: never into an address, a
// log line or the page. The page writes nothing to the relay, and every text from data.json goes in as textContent.
(() => {
  'use strict';
  // ---- the look: plain (light or dark, as the system says) or cyber, kept per device (localStorage logbookLook). Set on
  // <html> before the page is first drawn: this file is loaded in the head without defer (the policy allows no inline
  // script), and the rest waits for the document (page(), below)
  const LOOK = 'logbookLook';
  const lookKept = () => { try { return localStorage.getItem(LOOK) === 'cyber' ? 'cyber' : 'plain'; } catch (e) { return 'plain'; } };
  document.documentElement.dataset.look = lookKept();
  const page = () => {
  const SCENE = 'logbook', DATA = 'originals/data.json';
  const KINDS = { decision: 'Decisions', release: 'Releases', finding: 'Findings', measurement: 'Measurements', fix: 'Fixes', plan: 'Plans' };
  const ONE = { decision: 'Decision', release: 'Release', finding: 'Finding', measurement: 'Measurement', fix: 'Fix', plan: 'Plan' };
  const WHERE = { headset: 'Headset', headless: 'Headless' };
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
  const str = v => (typeof v === 'string' ? v : '');
  // ---- the cyber look's own parts (logbook.css hides every .cy in the plain look): window bars, status lines, the system
  // bar. Made up from the data (hashes of a post's id and text), decoration only: kept from screen readers, all but the
  // windows' collapse buttons
  const cy = (tag, cls, text) => { const e = el(tag, 'cy ' + cls, text); e.setAttribute('aria-hidden', 'true'); return e; };
  const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };   // (FNV-1a)
  const hex = (n, k) => n.toString(16).padStart(8, '0').slice(0, k).toUpperCase();
  const CLASS = { decision: 'DECISION.EXE', release: 'RELEASE.PKG', finding: 'FINDING.LOG', measurement: 'MEASURE.DAT', fix: 'FIX.PATCH', plan: 'PLAN.TXT' };
  const relNo = r => { const m = /v(\d+)$/.exec(str(r)); return m ? +m[1] : 0; };
  const relTag = r => relNo(r) ? 'v' + relNo(r) : str(r);   // a tag that ends in no v<number> shown as it is
  // windows boot as they come into view (not with prefers-reduced-motion, nor without IntersectionObserver)
  const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const boots = 'IntersectionObserver' in window && !still() ? new IntersectionObserver(list => {
    let n = 0;
    for (const e of list) {
      if (!e.isIntersecting) continue;
      boots.unobserve(e.target);
      e.target.style.setProperty('--boot-delay', Math.min(n++, 6) * 55 + 'ms');
      e.target.classList.replace('cold', 'boot');
    }
  }) : null;
  // the system bar (the logbook's name as the OS's, a readout filled by show()) and the large picture's title bar
  const sys = cy('div', 'sysbar'), sysName = el('span', 'os', 'LOGBOOK.OS'), sysRead = el('span', 'read');
  sys.append(sysName, sysRead);
  document.querySelector('header.top').prepend(sys);
  const ovTitle = cy('div', 'ovtitle'), ovName = el('span', 'nm'), ovNo = el('span', 'no');
  ovTitle.append(el('span', 'app', 'VIEWER.EXE'), ovName, ovNo);
  document.getElementById('ov').prepend(ovTitle);

  // ---- the relay's password, as the app keeps it (shared.js: relayTokens = { origin: password })
  const originOf = u => { try { return new URL(u).origin; } catch (e) { return ''; } };
  const tokens = () => { try { const o = JSON.parse(localStorage.getItem('relayTokens') || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
  const tokenFor = base => { const t = tokens()[originOf(base)]; return typeof t === 'string' ? t : ''; };
  function tokenKeep(base, t) {
    const all = tokens(), o = originOf(base);
    if (!o || !t) return;
    all[o] = t;
    try { localStorage.setItem('relayTokens', JSON.stringify(all)); } catch (e) { /* storage blocked: asked again next time */ }
  }

  // ---- where the relay is: ?relay=<its address>, else this page's own server, else the relay the app last used here
  // (localStorage collabRelay); an address as shared.js's norm takes it (no path past the app's, no query)
  function norm(s) {
    s = String(s || '').trim();
    if (!s) return '';
    if (!/^[a-z]+:\/\//i.test(s)) s = (location.protocol === 'https:' ? 'https://' : 'http://') + s;
    s = s.replace(/^ws(s?):\/\//i, 'http$1://').replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/\/api(\/ws)?$/, '');
    try { const u = new URL(s); if (!/^https?:$/.test(u.protocol) || u.username || u.password) return ''; } catch (e) { return ''; }
    return s;
  }
  function candidates() {
    const asked = new URLSearchParams(location.search).get('relay');
    if (asked) return [norm(asked)].filter(Boolean);
    const own = /^https?:$/.test(location.protocol) ? new URL('./', location.href).href.replace(/\/+$/, '') : '';
    let kept = '';
    try { kept = norm(localStorage.getItem('collabRelay')); } catch (e) { /* storage blocked */ }
    return [...new Set([own, kept].filter(Boolean))];
  }
  const hostOf = base => { try { return new URL(base).host; } catch (e) { return base; } };
  // a relay this page may ask the password for: the page's own server, or one the app on this device already uses (a
  // password kept for it, or its collabRelay). Never another address a link's ?relay= names: such a link could collect
  // the real relay's password, typed into a field that says only a host name
  function trusted(base) {
    const o = originOf(base);
    if (!o) return false;
    if (o === location.origin || tokenFor(base)) return true;
    try { return originOf(norm(localStorage.getItem('collabRelay'))) === o; } catch (e) { return false; }
  }

  // ---- what the page says
  function say(text, bad) { const s = $('state'); s.textContent = text || ''; s.classList.toggle('bad', !!bad); }
  const R = { base: '', token: '', files: new Map(), data: null, blobs: new Map(), relisting: null, kind: '', where: '' };

  // a call to the relay (its password as a header) or to a signed link (none: the link carries its own signature)
  async function get(url, relay) {
    return fetch(url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', headers: relay && R.token ? { Authorization: 'Bearer ' + R.token } : {} });
  }
  const encPath = p => String(p).split('/').map(encodeURIComponent).join('/');
  // a file of the folder: { url, relay } (R2: its signed link; a folder of scenes: the relay's address for it)
  function where(path) {
    const f = R.files.get(path);
    if (f && typeof f.url === 'string' && /^https:\/\//.test(f.url)) return { url: f.url, relay: false };
    return { url: `${R.base}/scenes/${SCENE}/${encPath(path)}`, relay: true };
  }
  // the listing again (R2's links live for a while: read anew once when one is refused)
  function relist() {
    if (!R.relisting) {
      R.relisting = get(`${R.base}/api/scenes/${SCENE}`, true).then(r => (r.ok ? r.json() : null)).then(j => {
        if (j && Array.isArray(j.files)) R.files = new Map(j.files.filter(f => f && typeof f.path === 'string').map(f => [f.path, f]));
      }).catch(() => {}).finally(() => { setTimeout(() => { R.relisting = null; }, 30000); });
    }
    return R.relisting;
  }
  async function fileRes(path) {
    let w = where(path), r = await get(w.url, w.relay);
    if (!r.ok && !w.relay && (r.status === 403 || r.status === 400)) { await relist(); w = where(path); r = await get(w.url, w.relay); }
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return r;
  }
  // a picture as a blob: address, fetched once
  function blobOf(path) {
    if (!R.blobs.has(path)) R.blobs.set(path, fileRes(path).then(r => r.blob()).then(b => URL.createObjectURL(b)).catch(e => { R.blobs.delete(path); throw e; }));
    return R.blobs.get(path);
  }

  // ---- finding the logbook
  async function start(typed) {
    const list = typed ? [R.base] : candidates();
    if (!list.length) {
      say('No relay to read the logbook from. Open this page from the relay\'s own address (its /logbook.html), or add ?relay= and the relay\'s address to this page\'s address.', true);
      return;
    }
    let noScenes = '';
    for (const base of list) {
      const t = typed || tokenFor(base);
      say(`Asking ${hostOf(base)} for the logbook...`);
      R.base = base; R.token = t;
      let r, j = null;
      try { r = await get(`${base}/api/scenes/${SCENE}`, true); } catch (e) { continue; }   // (nobody answers there)
      try { j = await r.json(); } catch (e) { /* not the relay's JSON */ }
      if (r.status === 200 && j && Array.isArray(j.files)) {
        if (typed) tokenKeep(base, typed);
        $('pw').hidden = true;
        R.files = new Map(j.files.filter(f => f && typeof f.path === 'string').map(f => [f.path, f]));
        return readData();
      }
      if (r.status === 401 && j && j.error) {
        if (trusted(base)) return ask(base, t, !!typed);
        return say(`${hostOf(base)} wants its password. This page asks for a relay's password only on the relay's own address, or for a relay this device already uses: open the logbook from the relay itself (its /logbook.html).`, true);
      }
      if (r.status === 429) return say(`${hostOf(base)} is holding this network back after too many wrong passwords. Wait a minute, then reload this page.`, true);
      if (r.status === 404 && j && j.error === 'no such scene') {
        return say(`${hostOf(base)} is a relay, but it keeps no logbook folder yet. It is sent there with node tools/studio/push.mjs <folder> <relay> --as logbook (tools/logbook/README.md).`, true);
      }
      if (r.status === 404 && j && /no scenes here/.test(str(j.error))) { noScenes = noScenes || base; continue; }
      if (r.status === 403 && j && /origin/.test(str(j.error))) return say(`${hostOf(base)} does not take requests from this page's address (its --origin list). Open the page from the relay itself.`, true);
    }
    if (noScenes) return say(`${hostOf(noScenes)} is a relay, but it keeps no scenes (started without --scenes), so it has no logbook.`, true);
    say(list.length === 1 && new URLSearchParams(location.search).get('relay')
      ? `No relay answered at ${hostOf(list[0])}.`
      : 'No relay here. Open this page from the relay\'s own address (its /logbook.html), or add ?relay= and the relay\'s address to this page\'s address.', true);
  }
  // the relay wants its password: asked here, once, and kept as the app keeps it once it is taken
  function ask(base, sent, typed) {
    R.base = base;
    say(typed ? 'That password was refused. Try again.' : sent ? `The password this device keeps for ${hostOf(base)} was refused. Enter it again.` : `${hostOf(base)} wants its password to show the logbook.`, typed || !!sent);
    const f = $('pw'), i = $('pwIn');
    f.hidden = false;
    i.value = '';
    i.focus();
  }
  $('pw').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('pwIn').value.trim();
    $('pwIn').value = '';
    if (v && trusted(R.base)) start(v);
  });

  async function readData() {
    if (!R.files.has(DATA)) return say(`The logbook folder on ${hostOf(R.base)} has no ${DATA}.`, true);
    say('Reading the logbook...');
    let d;
    try { d = JSON.parse(await (await fileRes(DATA)).text()); } catch (e) { return say(`The logbook's ${DATA} could not be read (${e.message}).`, true); }
    if (!d || typeof d !== 'object' || !Array.isArray(d.posts)) return say(`The logbook's ${DATA} holds no posts.`, true);
    R.data = d;
    say('');
    show(d);
  }

  // ---- the page: the days, the filters, the posts
  const okPost = p => p && typeof p === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(str(p.date)) && str(p.title) && str(p.id);
  const dayName = d => { try { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return d; } };
  const weekday = d => { try { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' }); } catch (e) { return ''; } };
  const dayShort = d => { try { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch (e) { return d; } };
  const whereOf = p => str(p.tags && p.tags.where);
  // a picture's path: only img/<name>.jpg or .png (tools/logbook/check.mjs's rule), so no '..' or other path of the relay
  // is ever asked for with the password
  const PIC = /^img\/[A-Za-z0-9][A-Za-z0-9._-]{0,150}\.(jpe?g|png)$/i;
  let io = null;
  function show(d) {
    if (str(d.title)) { $('title').textContent = d.title; document.title = d.title; sysName.textContent = d.title.trim().toUpperCase().replace(/\s+/g, '_') + '.OS'; }
    if (str(d.about)) $('about').textContent = d.about;
    const ids = new Set(), posts = d.posts.filter(p => okPost(p) && !ids.has(p.id) && !!ids.add(p.id)), left = d.posts.length - posts.length;   // (an id used twice: its first post only, one element an id)
    const days = [...new Set(posts.map(p => p.date))].sort().reverse();
    const main = $('posts'), nav = $('days');
    main.textContent = ''; nav.textContent = '';
    io = 'IntersectionObserver' in window ? new IntersectionObserver(seen, { rootMargin: '600px 0px' }) : null;
    let pics = 0;
    for (const [i, day] of days.entries()) {
      const mine = posts.filter(p => p.date === day), ws = String(days.length - i).padStart(2, '0');
      const a = el('a', '', dayShort(day) + ' '); a.href = '#d-' + day; a.dataset.day = day;
      a.prepend(cy('span', 'ws', 'WS' + ws));
      a.append(el('span', 'n', '(' + mine.length + ')'));
      nav.append(a);
      const sec = el('section', 'day'); sec.id = 'd-' + day; sec.dataset.day = day;
      const h2 = el('h2');   // (the day in words for the plain look, as a terminal line for the cyber one: logbook.css shows one)
      const dt = el('span', 'dt', day + ' // ' + weekday(day).slice(0, 3));
      dt.prepend(cy('span', 'ws', 'WORKSPACE ' + ws + ' // '));
      h2.append(el('span', 'dn', dayName(day)), dt);
      sec.append(h2);
      for (const p of mine) { const art = post(p); pics += art.querySelectorAll('figure.pic').length; sec.append(art); }
      main.append(sec);
    }
    filters(posts);
    const rel = posts.map(p => str(p.tags && p.tags.release)).sort((x, y) => relNo(y) - relNo(x))[0];
    sysRead.textContent = '';
    for (const [k, v] of [['MSG', posts.length], ['DAYS', days.length], ['IMG', pics], ['REL', rel ? relTag(rel) : ''], ['UPD', str(d.updated)]]) if (v !== '') sysRead.append(el('span', '', k + ' ' + v));
    $('end').textContent = `${posts.length} posts and ${pics} pictures over ${days.length} days` + (str(d.updated) ? `, last added ${d.updated}` : '') +
      (left ? `; ${left} left out (not readable, or an id used twice)` : '') + '. Read from ' + hostOf(R.base) + '.';
    apply();
    toHash();
  }
  // the post or day the address names (#p-<id>, #d-<day>): shown (the filters back to All when it is filtered out) and
  // scrolled to; a hash that does not decode is ignored
  function toHash() {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    const t = id && /^[pd]-/.test(id) ? document.getElementById(id) : null;
    if (!t) return;
    if (t.hidden || t.closest('[hidden]')) { R.kind = ''; R.where = ''; for (const o of document.querySelectorAll('#filters button')) o.setAttribute('aria-pressed', String(!o.dataset.kind && !o.dataset.where)); apply(); }
    t.scrollIntoView();
  }
  window.addEventListener('hashchange', () => { if (R.data) toHash(); });
  function post(p) {
    const tags = p.tags && typeof p.tags === 'object' ? p.tags : {};
    const kind = str(p.kind), art = el('article', 'post');
    art.id = 'p-' + p.id; art.dataset.kind = kind; art.dataset.where = whereOf(p);
    // the cyber look: a window standing off sideways and a little up by its id's hash, a bar with its id and class, a
    // working collapse button (the look's only; the state is not kept), a status line, a data strip down its side
    const hx = hash(p.id), sum = hash(str(p.text) + str(p.quote)), body = el('div', 'wbody');
    body.id = 'b-' + p.id;
    art.style.setProperty('--ox', ((hx & 255) / 255).toFixed(3));
    art.style.setProperty('--lift', 4 + ((hx >>> 8) & 7) + 'px');
    art.style.setProperty('--scan', 12 + ((hx >>> 12) % 70) + '%');
    let code = [], y = 0;
    for (let i = 0; i < 16; i++) { const b = (sum >>> (i * 2)) & 3, g = 2 + ((hx >>> (i + 11)) & 1) * 2; code.push(`var(--k) ${y}px ${y + 1 + b}px, transparent ${y + 1 + b}px ${y + 1 + b + g}px`); y += 1 + b + g; }
    art.style.setProperty('--code', `linear-gradient(${code.join(', ')})`);
    art.style.setProperty('--code-h', y + 'px');
    if (boots) { art.classList.add('cold'); boots.observe(art); }
    const bar = el('div', 'cy wbar'), shade = el('button', 'wshade');
    shade.type = 'button';
    shade.setAttribute('aria-expanded', 'true'); shade.setAttribute('aria-controls', body.id);
    shade.setAttribute('aria-label', 'Window: ' + p.title);   // one label; aria-expanded says open or collapsed
    const shut = v => { art.classList.toggle('shut', v); shade.setAttribute('aria-expanded', String(!v)); };
    shade.addEventListener('click', () => shut(!art.classList.contains('shut')));
    bar.addEventListener('dblclick', e => { if (e.target !== shade) shut(!art.classList.contains('shut')); });
    const ctl = el('span', 'wctl');
    ctl.append(shade, cy('span', 'wdec max', ''), cy('span', 'wdec x', ''));
    bar.append(cy('span', 'wid', 'MSG://' + hex(hx, 4)), cy('span', 'wcls', CLASS[kind] || (kind || 'note').toUpperCase() + '.DAT'), cy('span', 'wfill', ''), ctl);
    art.append(bar);
    const h = el('h3'), a = el('a', '', p.title); a.href = '#p-' + p.id; h.append(a); art.append(h, body);
    const meta = el('p', 'meta');
    meta.append(cy('span', 'from', 'FROM @session > #' + (str(tags.topic) || 'logbook')));
    meta.append(el('span', 'kind', ONE[kind] || kind || 'Note'));
    for (const v of [str(p.time), str(tags.release), str(tags.story), WHERE[whereOf(p)] || (whereOf(p) === 'both' ? 'Headset and headless' : '')]) if (v) meta.append(el('span', '', v));
    body.append(meta);
    for (const para of str(p.text).split(/\n\s*\n/)) if (para.trim()) body.append(el('p', 'text', para.trim()));
    if (str(p.quote)) {
      const q = el('blockquote', 'quote'), qb = cy('div', 'qbar');
      qb.append(el('span', '', 'RE: MSG://' + hex(hx, 4)), el('span', '', 'PINNED // OWNER.MSG'));
      q.append(qb, el('p', '', p.quote), el('footer', '', 'The owner'));
      body.append(q);
    }
    const list = Array.isArray(p.pics) ? p.pics.filter(x => x && PIC.test(str(x.file))) : [];
    if (list.length) {
      const row = el('div', 'pics');
      for (const x of list) {
        const fig = el('figure', 'pic'), b = el('button'), img = el('img');
        b.type = 'button';
        img.alt = str(x.caption) || 'A picture of this post';
        img.decoding = 'async';
        img.dataset.file = x.file;
        b.setAttribute('aria-label', 'Open the picture large');
        b.dataset.win = 'VIEW://' + x.file.slice(4);
        b.append(img);
        b.addEventListener('click', () => open(img));
        const cap = el('figcaption', '', str(x.caption));
        if (WHERE[str(x.where)] || str(x.where)) cap.append(' ', el('span', 'where', '(' + (WHERE[str(x.where)] || x.where) + ')'));
        fig.append(b, cap);
        row.append(fig);
        if (io) io.observe(img); else load(img);
      }
      body.append(row);
    }
    const refs = Array.isArray(p.refs) ? p.refs.map(str).filter(Boolean) : [];
    if (refs.length) body.append(el('p', 'refs', 'Refs: ' + refs.join('; ')));
    const st = cy('div', 'wstat'), sig = el('span', 'sig');
    for (let i = 0; i < 5; i++) sig.append(el('i', i < 1 + Math.min(4, Math.floor(str(p.text).length / 260) + list.length) ? 'on' : ''));
    for (const v of [p.date + ' ' + (str(p.time) || '--:--'), str(tags.release) ? 'REL ' + relTag(tags.release) : 'REL ---', 'NODE ' + (whereOf(p) || 'desk').toUpperCase(),
      'LEN ' + (str(p.text).length / 1000).toFixed(1) + 'K', 'HASH ' + hex(sum, 8)]) st.append(el('span', '', v));
    st.append(sig);
    art.append(st);
    return art;
  }
  function load(img) {
    if (img.dataset.asked) return;
    img.dataset.asked = '1';
    blobOf(img.dataset.file).then(u => { img.src = u; }).catch(() => { img.alt = 'This picture could not be read: ' + img.alt; img.parentNode.parentNode.classList.add('missing'); delete img.dataset.asked; });
  }
  function seen(list) { for (const e of list) if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }

  // the filters: one kind and one place at a time (All, or one), the days and posts with nothing shown hidden
  function filters(posts) {
    const fk = $('fKind'), fw = $('fWhere');
    for (const n of [...fk.querySelectorAll('button'), ...fw.querySelectorAll('button')]) n.remove();
    const chip = (box, label, key, val) => {
      const b = el('button', 'chip', label); b.type = 'button'; b.dataset[key] = val; b.setAttribute('aria-pressed', String(R[key] === val));
      b.addEventListener('click', () => { R[key] = val; for (const o of box.querySelectorAll('button')) o.setAttribute('aria-pressed', String(o.dataset[key] === val)); apply(); });
      box.append(b);
    };
    chip(fk, 'All', 'kind', '');
    for (const k of Object.keys(KINDS)) if (posts.some(p => p.kind === k)) chip(fk, KINDS[k], 'kind', k);
    chip(fw, 'All', 'where', '');
    for (const w of Object.keys(WHERE)) chip(fw, WHERE[w], 'where', w);
    $('filters').hidden = false;
  }
  function apply() {
    let n = 0, all = 0;
    for (const sec of document.querySelectorAll('section.day')) {
      let any = 0;
      for (const art of sec.querySelectorAll('article.post')) {
        all++;
        const w = art.dataset.where;
        const on = (!R.kind || art.dataset.kind === R.kind) && (!R.where || w === R.where || w === 'both');
        art.hidden = !on;
        if (on) { any++; n++; }
      }
      sec.hidden = !any;
      const a = document.querySelector(`nav#days a[data-day="${sec.dataset.day}"]`);
      if (a) a.hidden = !any;
    }
    $('shown').textContent = R.kind || R.where ? `${n} of ${all} posts shown.` : '';
  }

  // ---- the picture large: Previous and Next through the pictures shown, arrow keys, Escape
  const OV = { list: [], i: 0, from: null };
  function open(img) {
    OV.list = [...document.querySelectorAll('article.post:not([hidden]) figure.pic img')];
    OV.i = Math.max(0, OV.list.indexOf(img));
    OV.from = document.activeElement;
    $('ov').hidden = false;
    document.body.style.overflow = 'hidden';
    paint();
    $('ovClose').focus();
  }
  function paint() {
    const img = OV.list[OV.i], big = $('ovImg');
    if (!img) return;
    const art = img.closest('article.post'), cap = img.closest('figure').querySelector('figcaption');
    big.removeAttribute('src');
    big.alt = img.alt;
    const file = img.dataset.file;
    blobOf(file).then(u => { if (OV.list[OV.i] === img) big.src = u; }).catch(() => { if (OV.list[OV.i] === img) big.alt = 'This picture could not be read.'; });
    $('ovCap').textContent = (art ? art.querySelector('h3').textContent + ': ' : '') + (cap ? cap.textContent : '');
    $('ovN').textContent = `${OV.i + 1} of ${OV.list.length}`;
    ovName.textContent = file.slice(4); ovNo.textContent = `${OV.i + 1}/${OV.list.length}`;
    $('ovPrev').disabled = OV.i === 0;
    $('ovNext').disabled = OV.i >= OV.list.length - 1;
  }
  const step = d => { const i = OV.i + d; if (i >= 0 && i < OV.list.length) { OV.i = i; paint(); } };
  function close() {
    $('ov').hidden = true;
    document.body.style.overflow = '';
    if (OV.from && OV.from.focus) OV.from.focus();
  }
  $('ovPrev').addEventListener('click', () => step(-1));
  $('ovNext').addEventListener('click', () => step(1));
  $('ovClose').addEventListener('click', close);
  $('ov').addEventListener('click', e => { if (e.target === $('ov') || e.target.tagName === 'FIGURE') close(); });
  document.addEventListener('keydown', e => {
    if ($('ov').hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'Tab') {   // (the focus stays inside the overlay)
      const f = [...$('ov').querySelectorAll('button:not([disabled])')];
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // the switch between the two looks (the header's button, beside the title)
  const lb = $('look');
  const lookShow = () => lb.setAttribute('aria-pressed', String(document.documentElement.dataset.look === 'cyber'));
  lb.addEventListener('click', () => {
    const v = document.documentElement.dataset.look === 'cyber' ? 'plain' : 'cyber';
    document.documentElement.dataset.look = v;
    try { localStorage.setItem(LOOK, v); } catch (e) { /* storage blocked: this visit only */ }
    lookShow();
  });
  lookShow();
  // another open logbook tab switched: follow it (the storage event fires only in the other tabs)
  window.addEventListener('storage', e => {
    if (e.key !== LOOK && e.key !== null) return;
    document.documentElement.dataset.look = lookKept();
    lookShow();
  });

  start();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', page, { once: true }); else page();
})();
