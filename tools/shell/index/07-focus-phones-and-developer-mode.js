// ------------------------------------------------------------------ focus mode --
// Focus mode on a page (the owner, 2 November 2026: "on a mobile device, phone as well as the ipad it needs less of the
// ui, maybe just a small bar and subtitles so the main focus is on the 3d models"): the story's 3D on its own between a
// slim bar at the top (the story's title, Stories, Shared and More: the mode button, AR, VR and Install where the bar has
// no room for them, and Focus view) and one at the foot (play, the chapter arrows with the chapter's name, a thin
// timeline along its top edge, Next at a slideshow stop, Sound, Text), the narration's words in a strip just above the
// foot bar (the headsets' own captions: shared.js, HOST.collab.caption) and each chapter's title for about 3 s as it
// starts (played into or jumped to). Text brings the story's panel back as it is (a phone's bottom sheet, a wide screen's
// side panel); in explore mode the view controls stay in the foot bar and Controls pulls the panes up in a drawer (at
// most 60 % of the height), closed whenever explore mode starts. On by default on phones and tablets (a coarse pointer
// and a screen whose smaller side is at most 1100 px; never in a headset's browser, whose page is for Enter VR), off on
// desktops; this device's own (pageFocus in localStorage), never a shared room's; Focus view on the Stories screen and in
// More, #focus=on|off in a link. body.focus while it is on (whatever is open), fc-text and fc-drawer while those are open.
// HOST.focus() is true while the page shows the 3D on its own: focus mode on, no headset session, a story on show (not
// the Stories screen) and neither Text nor the drawer open. Stories frame their scene by it in resize() (the safe area:
// the page less the top bar, 48 px, and the foot bar, 56 px, with the safe-area insets; the subtitles over its foot); the
// shell sends a resize event whenever it changes.
HOST.focus = (function () {
  const KEY = 'pageFocus', el = id => document.getElementById(id), body = document.body;
  const F = { on: false, text: false, drawer: false, val: null, mode: '', cur: null, ch: null, chK: '', pick: true, title: 0, ta: -1, snd: null, t: 0, raf: 0,
    sub: { shown: '', id: '', a: 0, o: '' } };
  try { F.on = !/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent) && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 1100; } catch (e) { /* no media queries */ }
  try { const v = localStorage.getItem(KEY); if (v === 'on' || v === 'off') F.on = v === 'on'; } catch (e) { /* storage blocked */ }
  const exploring = () => body.classList.contains('exploring');
  const inXR = () => !!HOST.session || !!(HOST.renderer && HOST.renderer.xr && HOST.renderer.xr.isPresenting);
  const value = () => F.on && !inXR() && !!HOST.curKey && !HOST.picking && !(exploring() ? F.drawer : F.text);
  const app = () => { const c = HOST.cur && HOST.cur.collab; return (c && c.APP) || null; };
  const built = () => { try { return !!(HOST.cur && HOST.cur.collab.scene()) && el('loading').classList.contains('gone'); } catch (e) { return false; } };
  const pressed = (b, on) => { const v = on ? 'true' : 'false'; if (b && b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); };
  // the story's chapters (its CH: key, name, and na and nb on the clock; the pass story's names in the device's language)
  function chapters() {
    if (F.cur !== HOST.cur) { F.cur = HOST.cur; F.ch = null; try { const c = HOST.cur && HOST.cur.peek('CH'); if (Array.isArray(c) && c.length) F.ch = c; } catch (e) { /* none */ } }
    return F.ch;
  }
  const chAt = (ch, t) => { let i = 0; for (let k = 1; k < ch.length; k++) if (t >= ch[k].na) i = k; return i; };
  // the chapter arrows, as on the headset's foot panel: back to this chapter's start (the one before within 2 s of it),
  // on to the next one's (or the end)
  function chapter(dir) {
    const A = app(), ch = chapters();
    if (!A || !ch || A.mode !== 'story') return;
    const t = +A.t || 0, i = chAt(ch, t);
    let end = Infinity;
    try { end = +HOST.cur.peek('T_END'); } catch (e) { /* none */ }
    if (dir < 0) A.seek(t > ch[i].na + 2 || i === 0 ? ch[i].na : ch[i - 1].na);
    else A.seek(i < ch.length - 1 ? ch[i + 1].na : Math.max(ch[i].na, end - 0.01));
  }
  function check() {
    // explore mode begun (or the story again, or another story): Text and the drawer closed, the 3D on its own
    const m = (exploring() ? 'x:' : 's:') + (HOST.curKey || '');
    if (m !== F.mode) { F.mode = m; F.text = F.drawer = false; }
    body.classList.toggle('focus', F.on);
    body.classList.toggle('fc-text', F.on && F.text);
    body.classList.toggle('fc-drawer', F.on && F.drawer);
    pressed(el('fcText'), F.text); pressed(el('fcCtl'), F.drawer); pressed(el('btnFocus'), F.on);
    if (!(F.on && !HOST.picking) && !el('top').classList.contains('more')) menu(false);   // (More gone: focus mode off, and a bar with room)
    const v = value();
    // no subtitles and no chapter title over the story's text, explore mode or the Stories screen: gone at once
    if (!v || exploring()) {
      if (F.sub.shown) { F.sub.a = 0; caption('', ''); F.sub.o = '0'; el('subs').style.opacity = '0'; }
      if (F.title) { F.title = 0; F.ta = 0; el('chtitle').style.opacity = '0'; }
    }
    if (v !== F.val) { const was = F.val; F.val = v; if (was !== null) window.dispatchEvent(new Event('resize')); }
    loop();
  }
  // the frames (the subtitles' and the chapter title's fades) only while focus mode is on and a story shows (v218: no
  // frame loop on every page for ever); check() starts them, from the body's classes changing, the setters, a session
  // starting or ending (HOST.session) and the top bar's fit (HOST.handheld)
  const looping = () => F.on && !HOST.picking && !!HOST.curKey;
  function loop() { if (!F.raf && looping()) { F.t = 0; F.raf = requestAnimationFrame(frame); } }
  function set(on) {
    F.on = !!on;
    try { localStorage.setItem(KEY, F.on ? 'on' : 'off'); } catch (e) { /* storage blocked */ }
    F.text = F.drawer = false; F.title = 0; F.chK = ''; F.pick = true;
    caption('', ''); F.sub.a = 0;
    check();
  }
  function text(open) {
    F.text = !!open && F.on && !exploring();
    check();
    if (F.text) requestAnimationFrame(reveal);
  }
  function drawer(open) { F.drawer = !!open && F.on && exploring(); check(); }
  // Text opened mid-chapter: the latest line shown in sight, as the stories keep it on a short panel
  function reveal() {
    const p = el('panel'), on = p.querySelector('#story .ch.on');
    if (!F.text || !on) return;
    let last = null;
    for (const e of on.querySelectorAll('[data-at]')) if (e.style.visibility === 'visible') last = e;
    if (!last) { p.scrollTop = 0; return; }
    const over = last.getBoundingClientRect().bottom - (p.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(p).paddingBottom) || 0));
    if (over > 0) p.scrollTop += over;
  }
  // More (focus mode's, and a narrow top bar's: HOST.handheld): what the top bar has no room for now (the mode button
  // stays there on a wide screen), then Full screen where the browser has it, Focus view in a story (the Stories
  // screen has its own), Developer mode and What is new (HOST.dev; the Stories screen's foot has them too), and with it
  // on the architecture page's link
  function menu(open) {
    const m = el('fcMenu'), b = el('fcMore');
    if (!open) { if (!m.hidden) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } return; }
    m.textContent = '';
    const add = (label, data) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = label; Object.assign(x.dataset, data); m.appendChild(x); return x; };
    const left = ['btnShared', 'btnMode', 'btnAR', 'btnVR', 'btnInstall'].map(el).filter(x => x && !x.hidden && getComputedStyle(x).display === 'none');
    for (const x of left) add(x.textContent, { for: x.id });
    const hh = HOST.handheld, more = [];
    if (hh && hh.fsOK()) more.push([hh.fsOn() ? 'Exit full screen' : 'Full screen', { full: '1' }, hh.fsOn()]);
    if (!HOST.picking && HOST.curKey) more.push(F.on ? ['Focus view: on', { fc: 'off' }, true] : ['Focus view: off', { fc: 'on' }, false]);
    // (developer mode, this device's own, and what is new in this release: HOST.dev)
    if (HOST.dev) more.push(HOST.dev.on() ? ['Developer mode: on', { dev: 'off' }, true] : ['Developer mode: off', { dev: 'on' }, false], ['What is new', { news: '1' }, null]);
    if (left.length && more.length) m.appendChild(Object.assign(document.createElement('div'), { className: 'sep' }));
    for (const [label, data, on] of more) { const x = add(label, data); if (on !== null) x.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    // (with developer mode on, the architecture page: a copy of the Stories screen's link, #devArch, in a new tab; HOST.dev)
    const arch = el('devArch');
    if (HOST.dev && HOST.dev.on() && arch) { const a = arch.cloneNode(true); a.removeAttribute('id'); a.removeAttribute('class'); a.hidden = false; a.dataset.arch = '1'; m.appendChild(a); }
    // (and the developer logbook after it, #devLog's copy, held the same way: data-arch marks both links for More's handlers)
    const lg = el('devLog');
    if (HOST.dev && HOST.dev.on() && lg) { const a = lg.cloneNode(true); a.removeAttribute('id'); a.removeAttribute('class'); a.hidden = false; a.dataset.arch = '1'; a.dataset.log = '1'; m.appendChild(a); }
    m.hidden = false; b.setAttribute('aria-expanded', 'true');
  }
  function close() {
    // (only while it shows: a rotation that gave the bar room again hides it by its CSS, and back must not stop at it)
    if (!el('fcMenu').hidden) { const seen = getComputedStyle(el('fcMenu')).display !== 'none'; menu(false); if (seen) return true; }
    if (HOST.picking) return false;   // (the story's text and explore's drawer are not on show there)
    if (F.text) { text(false); return true; }
    if (F.drawer) { drawer(false); return true; }
    return false;
  }
  // the foot bar's Sound, and a narrow top bar's icon for it (HOST.handheld), as the top bar's button (HOST.audio) says it
  function sound() {
    const b = el('btnSound'), s = b.hidden ? '' : b.textContent, p = b.getAttribute('aria-pressed') || 'false', k = s + '|' + p + '|' + b.title;
    if (k === F.snd) return;
    F.snd = k;
    for (const f of [el('fcSound'), el('btnSoundIco')]) {
      f.hidden = !s; f.dataset.s = s === 'Sound on' ? 'on' : s === 'Sound off' ? 'off' : 'wait';
      f.setAttribute('aria-label', s || 'Sound'); f.title = b.title || s; f.setAttribute('aria-pressed', p);
    }
  }
  // the subtitles: the caption in the strip, at most two lines (its type smaller, down to about three quarters, before a
  // third)
  function lines(b) {
    const r = document.createRange(), tops = new Set();
    r.selectNodeContents(b);
    for (const x of r.getClientRects()) if (x.width > 0) tops.add(Math.round(x.top));
    return tops.size;
  }
  function fit() {
    const b = el('subs').firstElementChild;
    b.style.fontSize = '';
    if (!b.textContent) return;
    const base = parseFloat(getComputedStyle(b).fontSize) || 20, min = Math.max(14, Math.round(base * 0.72));
    for (let px = Math.round(base); lines(b) > 2 && px > min;) { px -= 1; b.style.fontSize = px + 'px'; }
  }
  function caption(s, id) { const S = F.sub; S.shown = s; S.id = id; const b = el('subs').firstElementChild; if (b.textContent !== s) { b.textContent = s; fit(); } }
  // a chapter's title (its heading on the panel, else its name as the timeline shows it)
  function title(c) {
    const sec = document.querySelector('#story .ch[data-ch="' + CSS.escape(String(c.key)) + '"]'), h = sec && sec.querySelector('h1, h2');
    const s = ((h && h.textContent) || c.name || '').replace(/\s+/g, ' ').trim();
    if (!s) return;
    el('chtitle').textContent = s; F.title = performance.now();
  }
  function frame(now) {
    F.raf = 0;
    if (!looping()) { check(); return; }   // (stopped: check clears what showed)
    F.raf = requestAnimationFrame(frame);
    const dt = F.t ? Math.min(0.1, Math.max(0, (now - F.t) / 1000)) : 0;
    F.t = now;
    check();
    const A = app(), picking = HOST.picking, story = !!A && A.mode === 'story' && built();
    const ch = story ? chapters() : null, i = ch ? chAt(ch, +A.t || 0) : -1, on = !!ch && value() && !document.hidden;
    if (ch) { const n = el('fcName'), name = String(ch[i].name || ''); if (n.textContent !== name) n.textContent = name; }
    // a chapter's title as it starts: played into, jumped to, or a story begun from the Stories screen (kept while the
    // story is out of view or swapped in place, so the same chapter after a live update or explore mode shows none)
    const k = ch ? HOST.curKey + ':' + ch[i].key : '';
    if (ch && k !== F.chK) { F.chK = k; if (on) title(ch[i]); } else if (F.pick && !picking && on && A.t - ch[i].na < 1.5) title(ch[i]);
    F.pick = picking;
    let ta = 0;
    if (F.title && on) {
      const a = (now - F.title) / 1000;
      ta = a < 0.35 ? a / 0.35 : a < 2.6 ? 1 : Math.max(0, 1 - (a - 2.6) / 0.6);
      if (a > 3.2) F.title = 0;
    } else F.title = 0;
    if (ta !== F.ta) { F.ta = ta; el('chtitle').style.opacity = (ta * ta * (3 - 2 * ta)).toFixed(3); }
    // the subtitles, faded between captions as in a headset (a live number changing in the one on show: redrawn in place);
    // gone at once when Text or explore mode opens, or the page leaves the story
    const S = F.sub;
    let want = '', id = '';
    if (on && HOST.collab && HOST.collab.caption) { const c = HOST.collab.caption(); want = c.text || ''; id = c.id || ''; }
    if (!on && S.shown) { S.a = 0; caption('', ''); }
    if (want && want !== S.shown && id === S.id) caption(want, id);
    if (want !== S.shown) { S.a = Math.max(0, S.a - dt / 0.15); if (S.a === 0) caption(want, id); } else if (want) S.a = Math.min(1, S.a + dt / 0.2);
    const o = S.shown ? (S.a * S.a * (3 - 2 * S.a)).toFixed(3) : '0';
    if (o !== S.o) { S.o = o; el('subs').style.opacity = o; }
  }
  // the bars' buttons (added before any story runs: no story's listeners, so never taken away with one)
  el('fcPrev').addEventListener('click', () => chapter(-1));
  el('fcNext').addEventListener('click', () => chapter(1));
  el('fcSound').addEventListener('click', () => el('btnSound').click());
  el('btnSoundIco').addEventListener('click', () => el('btnSound').click());
  el('fcText').addEventListener('click', () => text(!F.text));
  el('fcCtl').addEventListener('click', () => drawer(!F.drawer));
  el('fcHandle').addEventListener('click', () => drawer(false));
  el('fcMore').addEventListener('click', () => menu(el('fcMenu').hidden));
  // (a middle click on the architecture page's link comes as auxclick, not click: held the same; HOST.dev)
  el('fcMenu').addEventListener('auxclick', ev => { if (ev.button === 1 && ev.target.closest('a[data-arch]')) { menu(false); HOST.link.hold(ev); } });
  el('fcMenu').addEventListener('click', ev => {
    if (ev.target.closest('a[data-arch]')) { menu(false); HOST.link.hold(ev); return; }   // (the link opens its page itself: only the bench and the performance run hold it)
    const b = ev.target.closest('button');
    if (!b) return;
    menu(false);
    if (b.dataset.fc) { const on = b.dataset.fc === 'on'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); set(on); return; }
    if (b.dataset.full) { HOST.handheld.fullscreen(); return; }   // (within the tap: the browser asks for one)
    if (b.dataset.dev) { HOST.dev.set(b.dataset.dev === 'on'); return; }
    if (b.dataset.news) { HOST.dev.card(true, 'hand'); return; }
    const o = el(b.dataset.for);
    if (o) o.click();
  });
  document.addEventListener('pointerdown', ev => { if (!el('fcMenu').hidden && !(ev.target.closest && ev.target.closest('#fcMenu, #fcMore'))) menu(false); }, true);
  addEventListener('resize', () => { if (F.sub.shown) fit(); });
  // the stories start and leave explore mode, the Stories screen opens and closes, a headset session begins and ends: all
  // change the body's classes (explore mode left and begun again in one go is begun again: its drawer closed)
  new MutationObserver(rs => {
    const ex = /(^|\s)exploring(\s|$)/;
    if (rs.some(r => ex.test(r.oldValue || '') !== exploring())) F.mode = '';
    check();
  }).observe(body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  check();
  sound();
  const focus = () => value();
  return Object.assign(focus, {
    on: () => F.on, set, check, close, chapter,
    sound,   // (the Sound button's label changed: HOST.audio's changed() calls it)
    text(open) { if (open !== undefined) text(open); return F.text; },
    drawer(open) { if (open !== undefined) drawer(open); return F.drawer; },
    // for tests: what shows now (the caption in the strip, the chapter's title while it shows)
    state: () => ({ on: F.on, text: F.text, drawer: F.drawer, value: value(), sub: F.sub.shown, subA: F.sub.a, title: F.title ? el('chtitle').textContent : '' }),
  });
})();
// ------------------------------------------------------------------ phones and tablets --
// Phones and tablets (the owner, 3 November 2026: AR more prominent where a phone has it, a top bar that fits a phone,
// the back button, full screen, edges clear of iOS's gestures; HOST.handheld). A phone or tablet is focus mode's test: a
// coarse pointer and a screen whose smaller side is at most 1100 px, never a headset's browser.
//  - The top bar fits the screen (fit, on any page): under 700 px wide (#top.slim) short labels (AR, VR) and the mode
//    button and Install in More (focus mode's ⋯, #top.more); then, only while the bar still has no room (its buttons are
//    never squeezed, and the title keeps 72 px or its own width): VR goes to More, the bar tightens its spacing
//    (#top.tight), the Sound button's words give way to an icon (#top.sndico), then Shared and AR go to More (#top .ovf).
//    A wide screen's bar as ever.
//  - AR where the phone or tablet has it (isSessionSupported('immersive-ar'): Android's Chrome with ARCore; never an
//    iPhone or iPad): Enter AR shown (the stories show it only beside VR), in focus mode's slim top bar too, and once per
//    device (arInvite in localStorage) a small card a few seconds after a story first opens: See it in your room, Enter
//    AR or Not now.
//  - Full screen through the Fullscreen API (Android's Chrome, iPad's Safari, desktops): asked for within the tap that
//    opens a story from the Stories screen on a phone or tablet (storyTap; a refusal is quiet), and Full screen / Exit
//    full screen in More. Never while a headset session runs or is being asked for (Enter VR or AR pressed in the last
//    8 s), and never by itself again: a person who left it gets it back only by opening a story from the Stories screen
//    or from More.
//  - An iPhone (Safari has no full screen but a video's) not opened from the Home Screen: once per device (homeTip) a
//    small card as a story first opens says how to add it there (installed, it opens without Safari's bars).
// Untested on real phones and tablets: only in headless Chromium with touch emulated and these APIs stubbed.
HOST.handheld = (function () {
  const el = id => document.getElementById(id), body = document.body, de = document.documentElement, ua = navigator.userAgent;
  const headset = /OculusBrowser|Quest|Pico|Wolvic/i.test(ua), iphone = /iPhone|iPod/.test(ua);
  let hand = false, small = false;
  try { const m = Math.min(screen.width, screen.height); hand = !headset && matchMedia('(pointer: coarse)').matches && m <= 1100; small = m < 600; } catch (e) { /* no media queries */ }
  const H = { ar: false, xrAt: -1e9, asks: 0, card: '', ready: 0, wait: 3500, t: 0, mem: {} };
  const get = k => { if (H.mem[k]) return H.mem[k]; try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { H.mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: this page only */ } };
  const standalone = () => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || (!fsOn() && matchMedia('(display-mode: fullscreen)').matches); } catch (e) { return false; } };
  const xrBusy = () => !!HOST.session || !!(HOST.renderer && HOST.renderer.xr && HOST.renderer.xr.isPresenting) || performance.now() - H.xrAt < 8000;

  // ---- full screen
  const fsOK = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(de.requestFullscreen || de.webkitRequestFullscreen);
  const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function fsAsk() {
    if (!fsOK() || fsOn() || xrBusy()) return false;
    H.asks++;
    try {
      const p = de.requestFullscreen ? de.requestFullscreen({ navigationUI: 'hide' }) : de.webkitRequestFullscreen();
      if (p && p.catch) p.catch(() => {});   // (refused, or not within a tap: quietly)
    } catch (e) { return false; }
    return true;
  }
  function fsLeave() {
    try { const p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen && document.webkitExitFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not in full screen */ }
  }
  const fullscreen = on => { if (on === undefined ? !fsOn() : on) fsAsk(); else fsLeave(); };
  // a story opened from the Stories screen (within the card's tap)
  const storyTap = () => { if (hand) fsAsk(); };
  // Enter VR or AR pressed (the tap goes on to the story's xrStart): no full screen asked for meanwhile
  document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#btnAR, #btnVR, #hhGo')) H.xrAt = performance.now(); }, true);

  // ---- the card: AR offered once, or the iPhone's Home Screen tip once, a few seconds after a story first opens
  const thing = () => { const m = HOST.meta(HOST.curKey); return (m && m.thing) || 'network'; };
  function cardShow(kind) {
    const ar = kind === 'ar';
    H.card = kind;
    el('hhTitle').textContent = ar ? 'See it in your room' : 'Full screen';
    el('hhText').textContent = ar ? `Your ${small ? 'phone' : 'tablet'} can place the ${thing()} in the room around you, through its camera: walk round it and look from every side.`
      : 'For full screen, add this to your Home Screen: Share, then Add to Home Screen.';
    el('hhGo').hidden = !ar;
    el('hhNo').textContent = ar ? 'Not now' : 'OK';
    el('hhCard').hidden = false;
  }
  function cardHide() { if (!H.card) return false; H.card = ''; el('hhCard').hidden = true; return true; }
  const due = () => (hand && H.ar && !get('arInvite') ? 'ar' : iphone && !standalone() && !fsOK() && !get('homeTip') ? 'home' : '');
  const built = () => { try { return !!(HOST.cur && HOST.cur.collab.scene()) && el('loading').classList.contains('gone'); } catch (e) { return false; } };
  function step() {
    if (H.card) { if (xrBusy() || HOST.picking) cardHide(); return true; }
    const k = due();
    if (!k) return false;
    if (!(HOST.curKey && !HOST.picking && !xrBusy() && !document.hidden && el('shared').hidden && built())) { H.ready = 0; return true; }
    const now = performance.now();
    if (!H.ready) H.ready = now;
    if (now - H.ready >= H.wait) { put(k === 'ar' ? 'arInvite' : 'homeTip', 'shown'); H.ready = 0; cardShow(k); }   // (once shown, never again here)
    return true;
  }
  function tick() { H.t = step() ? setTimeout(tick, 400) : 0; }
  const kick = () => { if (!H.t) tick(); };
  el('hhGo').addEventListener('click', () => { cardHide(); el('btnAR').click(); });
  el('hhNo').addEventListener('click', () => cardHide());
  if (hand && navigator.xr && navigator.xr.isSessionSupported) {
    navigator.xr.isSessionSupported('immersive-ar').then(ok => { if (!ok) return; H.ar = true; el('btnAR').hidden = false; kick(); }).catch(() => {});
  }

  // ---- the top bar: what has no room goes to More
  const top = el('top'), brand = top.querySelector('.brand');
  const fits = () => top.scrollWidth <= top.clientWidth + 0.5 && brand.clientWidth + 0.5 >= Math.min(brand.scrollWidth, 72);
  let watch = null;
  function fit() {
    const slim = innerWidth < 700, fcs = body.classList.contains('focus') && !body.classList.contains('picking');
    top.classList.toggle('slim', slim);
    top.classList.remove('sndico', 'tight');
    for (const b of top.querySelectorAll('.ovf')) b.classList.remove('ovf');
    if (slim) for (const id of ['btnMode', 'btnInstall']) el(id).classList.add('ovf');
    top.classList.toggle('more', slim || fcs);
    if (!fits()) {
      top.classList.add('more');
      for (const f of [() => el('btnVR').classList.add('ovf'), () => top.classList.add('tight'), () => top.classList.add('sndico'), () => el('btnShared').classList.add('ovf'), () => el('btnAR').classList.add('ovf')]) { f(); if (fits()) break; }
    }
    if (watch) watch.takeRecords();   // (its own changes)
    if (HOST.focus && HOST.focus.check) HOST.focus.check();   // (More closed once the bar has room: focus mode's check, v218 no longer every frame)
  }
  // the bar's buttons shown, hidden or relabelled (the sound, Shared's room, the mode, the story's title), focus mode and
  // the Stories screen, the window's size and the font's arrival
  // (not More's own menu, and not a text put back as it was: HOST.audio writes the Sound button's words now and then)
  const same = r => r.type === 'childList' && r.addedNodes.length === 1 && r.removedNodes.length === 1 && r.addedNodes[0].textContent === r.removedNodes[0].textContent;
  watch = new MutationObserver(rs => { if (rs.some(r => !el('fcMenu').contains(r.target) && !same(r))) fit(); });
  watch.observe(top, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  new MutationObserver(fit).observe(body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
  kick();
  return {
    hand, iphone, fsOK, fsOn, fullscreen, storyTap, fit, close: cardHide,
    // for tests: what it knows and did; how long a story shows before the card (ms)
    state: () => ({ hand, iphone, ar: H.ar, asks: H.asks, card: H.card, standalone: standalone(), fs: fsOn(), due: due() }),
    cardWait(ms) { H.wait = ms; kick(); },
  };
})();
// ------------------------------------------------------------------ the back button --
// The address mirrors where you are (HOST.setUrl) by replacing it, except that a story opened from the page's Stories
// screen (the picker closing onto a story, outside a headset) gets a history entry of its own (nwUp in its state), so
// the back button (Android's back, iOS's swipe, a desktop's) comes back to the Stories screen; the Stories button there
// goes back to that entry too, so entries never pile up. Back first closes what is open (the Shared dialog, the card of
// HOST.handheld, More, the story's Text, explore's drawer) and stays where it was (its entry put back); on the Stories
// screen, and in a story opened by a link, back leaves as ever; forward from the Stories screen goes back into the
// story. No entry per chapter or explore change; a shared room's address (#s=XYZ) stays on both entries. In a headset
// session and a headset's browser nothing changes (the address replaced, back as it was). In full screen the browser
// leaves it on back first, by itself.
HOST.hist = (function () {
  const H = { url: location.href, up: false, len: history.length, self: 0, selfT: 0, fwd: 0, pops: 0 };
  const DOC = Math.random().toString(36).slice(2, 10);   // (this page's entries: a reload is another page)
  const entry = () => ({ nwUp: 1, key: HOST.curKey, doc: DOC });
  const headset = /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent);
  const ok = () => !headset && !HOST.session && !(HOST.renderer && HOST.renderer.xr && HOST.renderer.xr.isPresenting);
  function note() { H.url = location.href; H.up = !!(history.state && history.state.nwUp); H.len = history.length; }
  note();
  function replace(h) { if (location.hash !== h) history.replaceState(history.state, '', h); note(); return true; }
  function push(h) {
    if (H.fwd) { H.fwd = 0; return false; }   // (forward into the story's entry: it is there already)
    if (H.self) return true;                  // (on its way back to the Stories screen's entry: the story's comes again there)
    if (!ok()) return false;
    try { history.pushState(entry(), '', h); } catch (e) { return false; }   // (Safari limits how often)
    note();
    return true;
  }
  function back(h) {
    if (H.self) return true;
    if (!H.up || !ok()) return false;
    // an entry a page before a reload made: the one under it is that page's, and going back would load it again
    if (history.state.doc !== DOC) { history.replaceState(null, '', h); note(); return true; }
    H.self = 1; clearTimeout(H.selfT);
    H.selfT = setTimeout(() => { if (H.self) { H.self = 0; HOST.setUrl(HOST.picking); } }, 1500);   // (no step back came)
    history.back();
    return true;
  }
  // what back closes first: true when it closed something
  function closeOne() {
    if (!document.getElementById('shared').hidden && HOST.collab) { HOST.collab.dialog(false); return true; }
    if (HOST.dev && HOST.dev.close()) return true;   // (what is new: as Later)
    if (HOST.handheld && HOST.handheld.close()) return true;
    return !!(HOST.focus && HOST.focus.close());
  }
  addEventListener('popstate', () => {
    const was = H.url, wasUp = H.up, grew = history.length > H.len;
    note();
    // our own step back (the Stories button); the Stories screen closed again meanwhile: the story's entry again
    if (H.self) { H.self = 0; clearTimeout(H.selfT); HOST.setUrl(HOST.picking, HOST.picking ? '' : 'push'); return; }
    if (!ok() || grew) return;   // a headset (as ever); an address typed in or a link followed (a new entry): nothing changes
    H.pops++;
    if (closeOne()) { try { history.pushState(wasUp ? entry() : null, '', was); } catch (e) { /* a step back */ } note(); return; }
    if (wasUp && !HOST.picking) { HOST.openPicker(); return; }
    if (H.up && HOST.picking && HOST.cur && history.state.key === HOST.curKey) { H.fwd = 1; HOST.closePicker(); return; }
    HOST.setUrl(HOST.picking);
  });
  return { replace, push, back, closeOne, state: () => ({ up: H.up, self: H.self, pops: H.pops, len: history.length }) };
})();
// ------------------------------------------------------------------ developer mode --
// Developer mode (v125; the owner, 8 November 2026: "A box at the beginning of a session that tells me the most recent
// changes and what i should test, optionally enabled when in 'developer mode' a switch in the menu"): this device's own
// (devMode in localStorage, off by default; #dev=on|off in a link; the switch at the Stories screen's foot, in More, and
// in the headset menu's Settings tab). What is new is whatsnew.json at the app's root, written by hand at every release
// ({ version, date, new, test, untested }: short sentences; tools/release.mjs says when it does not name the release),
// fetched past every cache as version.json is. While developer mode is on it shows once a page load as a card over the
// Stories screen (or over the story a link opened) until Got it for that version (devSeen: this device's), Later
// hiding it until the next page load; in a headset session the shell's menu shows it at the start of every session, after
// the startup flow and the welcome (shared.js, NEWS). What is new opens any time: beside the switch, in More, and on the
// headset menu's Debug tab. A file that cannot be fetched is said in one line, with Later alone (Got it only names a
// release); a headset session that starts closes the card, as Later (HOST.session's setter)
HOST.dev = (function () {
  const el = id => document.getElementById(id);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } };
  const D = { on: get('devMode') === 'on', data: null, err: '', busy: null, at: 0, later: false, open: false, why: '', n: 0,
    versions: [], view: '', hist: {}, hbusy: '', herr: '' };   // (the history, v144: the releases newest first, the one shown ('' the newest), earlier ones fetched, one being fetched, its error)
  const short = v => String(v || '').replace(/^networks-/, '');
  // the file's lists as plain strings (at most 40 a list, 500 characters each); null when it is not such a file
  function shape(o) {
    if (!o || typeof o !== 'object' || typeof o.version !== 'string' || !o.version.trim()) return null;
    const list = a => (Array.isArray(a) ? a : []).filter(s => typeof s === 'string' && s.trim()).slice(0, 40).map(s => s.trim().slice(0, 500));
    return { version: o.version.trim(), date: typeof o.date === 'string' ? o.date.trim().slice(0, 60) : '', new: list(o.new), test: list(o.test), untested: list(o.untested) };
  }
  // the file, past every cache (?t=, no-store; the service worker passes it through); one fetch at a time, and none again
  // within 2 s unless asked by hand. A failed fetch keeps what an earlier one gave
  function load(again) {
    if (D.busy) return D.busy;
    if (!again && (D.data || D.err) && performance.now() - D.at < 2000) return Promise.resolve(D.data);
    D.busy = (async () => {
      let data = null, err = '';
      try {
        const r = await fetch('whatsnew.json?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) err = 'the server answered ' + r.status;
        else { try { data = shape(await r.json()); } catch (e) { /* not JSON */ } if (!data) err = 'it is not in the expected shape'; }
      } catch (e) { err = navigator.onLine === false ? 'this device is offline' : 'it could not be reached'; }
      if (data) { D.data = data; D.err = ''; } else D.err = err;
      // the history's index (whatsnew/index.json), once a load; none (or a bad one): only the newest, Older greyed. At most
      // 5000 releases (M1, 8 December 2026: 200 until then, so from v327, the 201st, the oldest fell off the end and Older
      // greyed before the first release; the smoke step's history check timed out on it)
      try {
        const r = await fetch('whatsnew/index.json?t=' + Date.now(), { cache: 'no-store' }), j = r.ok ? await r.json() : null;
        const vs = j && Array.isArray(j.versions) ? j.versions.filter(v => typeof v === 'string' && /^networks-v\d+$/.test(v)).slice(0, 5000) : [];
        if (vs.length) D.versions = vs;
      } catch (e) { /* no history: the newest alone */ }
      if (D.data && D.data.version !== D.versions[0] && !D.versions.includes(D.data.version)) D.versions = [D.data.version].concat(D.versions);
      D.at = performance.now(); D.busy = null; D.n++;
      if (D.open) render();
      return D.data;
    })();
    return D.busy;
  }
  const seen = () => !!D.data && get('devSeen') === D.data.version;
  function gotIt() { if (D.data) put('devSeen', D.data.version); }   // (the newest: Got it is only offered there)
  // the history: the release shown ('' the newest), Older and Newer, an earlier one fetched when first shown (whatsnew/<version>.json)
  const newest = () => (D.data ? D.data.version : D.versions[0] || '');
  const cur = () => D.view || newest();
  const shown = () => (D.view ? D.hist[D.view] || null : D.data);
  const pos = () => { const n = D.versions.length || (D.data ? 1 : 0), i = Math.max(0, D.versions.indexOf(cur())); return { i: i + 1, n, version: cur() }; };
  const canOlder = () => D.versions.indexOf(cur()) >= 0 && D.versions.indexOf(cur()) < D.versions.length - 1;
  const canNewer = () => D.versions.indexOf(cur()) > 0;
  function changed() { D.n++; if (D.open) render(); }
  async function show(v) {
    v = String(v || '');
    if (!v || v === newest()) { D.view = ''; D.herr = ''; changed(); return; }
    if (!D.versions.includes(v)) return;
    D.view = v; D.herr = '';
    if (!D.hist[v]) {
      D.hbusy = v; changed();
      let err = '', data = null;
      try {
        const r = await fetch('whatsnew/' + v + '.json?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) err = 'the server answered ' + r.status;
        else { try { data = shape(await r.json()); } catch (e) { /* not JSON */ } if (!data || data.version !== v) { data = null; err = 'it is not in the expected shape'; } }
      } catch (e) { err = navigator.onLine === false ? 'this device is offline' : 'it could not be reached'; }
      if (data) D.hist[v] = data; else if (D.view === v) D.herr = err;
      if (D.hbusy === v) D.hbusy = '';
    }
    changed();
  }
  const step = d => { const i = D.versions.indexOf(cur()) + d; if (i >= 0 && i < D.versions.length) return show(D.versions[i]); return Promise.resolve(); };
  // the card's lists (New, Please test, Untested), or one line while it is fetched or when it could not be
  function render() {
    const d = shown(), body = el('devBody'), P = pos(), fetching = !!D.hbusy || !!D.busy;
    el('devTitle').textContent = d ? 'What is new in ' + short(d.version) : 'What is new';
    el('devDate').textContent = d ? d.date : '';
    body.textContent = '';
    const add = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
    if (!d) body.appendChild(add('p', fetching ? 'Fetching what is new...' : D.view ? 'Could not fetch what is new (whatsnew/' + D.view + '.json): ' + (D.herr || 'not yet asked') + '.' : 'Could not fetch what is new (whatsnew.json): ' + (D.err || 'not yet asked') + '.', 'msg'));
    else for (const [k, title] of [['new', 'New'], ['test', 'Please test'], ['untested', 'Untested']]) {
      if (!d[k].length) continue;
      body.appendChild(add('h3', title, k));
      const ul = add('ul');
      for (const s of d[k]) ul.appendChild(add('li', s));
      body.appendChild(ul);
    }
    body.scrollTop = 0;
    el('devNote').textContent = d ? (D.view ? 'An earlier release: Got it is only for the newest. Later: until the app opens again.' : `Later: until the app opens again. Got it: not shown again for ${short(d.version)} on this device.`) : '';
    el('devGot').hidden = !d || !!D.view;   // (Got it only for the newest release, and for one it can name: while the file is fetched, or could not be, Later alone)
    el('devOlder').disabled = !canOlder(); el('devNewer').disabled = !canNewer();
    el('devNav').hidden = P.n < 2 || !D.data;
    el('devPos').textContent = P.n ? `${short(P.version)} · ${P.i} of ${P.n}` : '';
  }
  // the card: open (why: 'start' as the app opens, 'hand' from a button) or closed (true when it was open)
  function card(open, why) {
    const c = el('devCard');
    if (!open) { if (c.hidden) return false; c.hidden = true; D.open = false; return true; }
    D.open = true; D.why = why || 'hand'; c.hidden = false; D.view = ''; D.herr = '';   // (always at the newest as it opens)
    load(why === 'hand');   // (first: a fetch it starts says so on the card, not an older fetch's error)
    render();
    setTimeout(() => { if (D.open) el('devLater').focus({ preventScroll: true }); }, 300);   // (after the Stories screen's own focus; v202: Later, the default)
    return true;
  }
  // as the app opens (boot, once the first story has started): over the Stories screen or the story, once a page load,
  // until Got it for this version; never in a headset session (its menu has its own)
  async function boot() {
    if (!D.on || D.later || HOST.session || HOST.landingVR) return;
    await load();
    if (!D.on || D.later || D.open || HOST.session || seen()) return;
    card(true, 'start');
  }
  function sync() {
    const b = el('btnDev'), a = el('devArch');
    if (b) { b.textContent = D.on ? 'Developer mode: on' : 'Developer mode: off'; b.setAttribute('aria-pressed', D.on ? 'true' : 'false'); }
    if (a) a.hidden = !D.on;
    const g = el('devLog'); if (g) g.hidden = !D.on;
    sync3();
  }
  // (three.js stage 1, plan row TJ; docs/agents/shell.md "Two copies of three.js") which three.js this device loads from its
  // next page load (localStorage threeRev, read by the chooser before three.js at the top of this page: since the flip,
  // step 10, '128' takes r128 while developer mode is on, off the main site; '187', nothing or a word from before the flip
  // r187, the default; '187-fallback' when r128 was asked for and did not come, tried once more; '187-failed' when it did
  // not come twice, r187 until r128 is chosen again), and the one this page runs. Written here (#devThree, its line in
  // developer mode) and by the headset menu's Debug tab (shared.js), both through set3; Reload now behind a second press
  // within 3 s. This device's own: never a room's
  const T3 = { arm: 0 };
  function three() {
    const running = typeof THREE === 'object' && THREE ? String(THREE.REVISION) : '', chosen = get('threeRev') || '';
    const next = (chosen === '128' || chosen === '187-fallback') && D.on && location.hostname !== 'stories.lbi-netmed.com' ? '128' : '187';
    return { running, chosen, next, fell: chosen === '187-fallback' || chosen === '187-failed', pending: next !== running, armed: performance.now() < T3.arm,
      repairs: typeof THREE === 'object' && THREE && THREE.COMPAT ? THREE.COMPAT.repairs.length : null };
  }
  function set3(v) { if (v !== '128' && v !== '187') return false; put('threeRev', v); T3.arm = 0; D.n++; sync3(); return true; }
  // (first press: armed for 3 s, the label asks again; the second reloads, the place kept as Reload now keeps it)
  function reload3() {
    if (performance.now() < T3.arm) { T3.arm = 0; if (HOST.live && HOST.live.reload) HOST.live.reload('asked'); else location.reload(); return true; }
    T3.arm = performance.now() + 3000; D.n++; sync3();
    setTimeout(() => { D.n++; sync3(); }, 3050);
    return false;
  }
  // (the row: three.js: r187 (default), or r128 (after a reload) until the page runs it, r187 (default, after a reload) back;
  // r128 asked for and not had: r128 (did not load this time, tried again after a reload), then r187 (default, r128 did
  // not load twice))
  const words3 = t => { const fb = t.fell && t.running === '187';
    const w = [t.next === '187' ? 'default' : '', fb && t.chosen === '187-fallback' ? 'did not load this time, tried again after a reload' : t.pending ? 'after a reload' : '',
      fb && t.chosen === '187-failed' ? 'r128 did not load twice' : ''].filter(Boolean).join(', ');
    return 'three.js: r' + t.next + (w ? ' (' + w + ')' : ''); };
  function sync3() {
    const b = el('devThree'), go = el('devThreeGo'), t = three();
    if (b) { b.hidden = !D.on; b.textContent = words3(t); b.setAttribute('aria-pressed', t.next === '128' ? 'true' : 'false'); }
    if (go) { go.hidden = !D.on || !t.pending; go.textContent = t.armed ? 'Reload now? Press again' : 'Reload now'; }
  }
  // The architecture page (8 December 2026; the owner: "add a link to it on the start page in developer mode"):
  // architecture.html beside the app (public, static, no script: tools/docs/arch.mjs), only while developer mode is on, at
  // the Stories screen's foot (#devArch) and in More (HOST.focus's menu, a copy of it). A plain link in a new tab
  // (target _blank, rel noopener noreferrer), not HOST.link: it is the app's own page on the same origin, its relative
  // address resolved against the app's folder (the relay, GitHub Pages under its path, a local http server), where
  // HOST.link's rule takes https only and would refuse a local test server; a real link also keeps a middle click and Copy
  // link. What HOST.link holds back stays held: on the headset bench and in the performance run a click opens nothing
  // (HOST.link.hold), Ctrl, Cmd and Shift with it too (they come as click), and a middle click (auxclick, button 1); only
  // the browser's own context menu (Open link in new tab) is not held, a person's own choice. Never in a headset session:
  // the headset menu has no such link
  el('devArch').addEventListener('click', ev => HOST.link.hold(ev));
  el('devArch').addEventListener('auxclick', ev => { if (ev.button === 1) HOST.link.hold(ev); });
  // The developer logbook (8 December 2026; the owner: "when you have time add a link to the developer logbook at the bottom
  // next to developer mode: on"): #devLog beside #devArch and its copy in More, only while developer mode is on, held as
  // the architecture link is. Always the test place's logbook.html (tools/logbook/): the logbook lives only on the test
  // relay, behind the room's password, so the main site and a local server link there too; no public page names it
  el('devLog').addEventListener('click', ev => HOST.link.hold(ev));
  el('devLog').addEventListener('auxclick', ev => { if (ev.button === 1) HOST.link.hold(ev); });
  function set(on) { D.on = !!on; put('devMode', D.on ? 'on' : 'off'); sync(); HOST.listRev++; if (HOST.cards) HOST.cards(); if (D.on && HOST.mods) HOST.mods.load('notes'); }   // (the hidden story packages' cards; v230: the Experiments set's performance run cards, every card arch built again, HOST.listRev)
  el('devGot').addEventListener('click', () => { gotIt(); D.later = true; card(false); });
  el('devLater').addEventListener('click', () => { D.later = true; card(false); });
  // (the release's test lines, marked on this device: the notebook's dialog #checksCard, notes.js; tools/bench/SPEC.md 28.4)
  el('devChecks').addEventListener('click', () => { card(false); HOST.notes && HOST.notes.checks && HOST.notes.checks.open(); });
  el('devOlder').addEventListener('click', () => step(1));
  el('devNewer').addEventListener('click', () => step(-1));
  el('btnDev').addEventListener('click', () => set(!D.on));
  el('devThree').addEventListener('click', () => set3(three().next === '187' ? '128' : '187'));
  el('devThreeGo').addEventListener('click', () => reload3());
  el('btnNews').addEventListener('click', () => card(true, 'hand'));
  sync();
  return {
    on: () => D.on, set, load, seen, gotIt, short, card, boot,
    // (TJ) three(): { running, chosen, next, fell, pending, armed, repairs }; set3('128' | '187'); reload3(): true when it reloads
    three, set3, reload3, words3: () => words3(three()),
    data: shown, newest: () => D.data, err: () => (D.view ? D.herr : D.err), busy: () => !!D.busy || !!D.hbusy,
    // the history: show(version) ('' the newest), older(), newer(), position() { i, n, version } (1 the newest), versions(), reset()
    show, older: () => step(1), newer: () => step(-1), position: pos, versions: () => D.versions.slice(), canOlder, canNewer, isNewest: () => !D.view, reset: () => { if (D.view) { D.view = ''; D.herr = ''; changed(); } },
    // Escape and the back button: the card closes as Later (true when it was open)
    close: () => { if (!D.open) return false; D.later = true; return card(false); },
    // for the headset menu's signature (it redraws when the file comes)
    sig: () => [D.on, D.busy ? 1 : 0, D.hbusy, D.n, D.err, D.herr, D.view, D.versions.length, D.data ? D.data.version : '', seen() ? 1 : 0].join('|'),
    // for tests
    state: () => ({ on: D.on, open: D.open, why: D.why, later: D.later, version: D.data ? D.data.version : '', err: D.err, seen: seen(), n: D.n, view: D.view, shown: shown() ? shown().version : '', versions: D.versions.length }),
  };
})();
// a story calls this when it reaches its end; true means Repeat takes over (after a moment on
// the last picture) and the story should just stop, false that it opens explore mode as usual
HOST.ended = function () {
  if (this.repeat === 'off' || this.picking || !this.cur) return false;
  if (this.perfRun && this.perfRun.hold && this.perfRun.hold()) return false;   // (the performance run walks the stories itself: perfrun.js)
  if (this.bench && this.bench.hold && this.bench.hold()) return false;   // (and a bench job: bench.js)
  // a station in a shared room ends as everywhere else in the room: explore mode (no Repeat)
  const st = this.collab && this.collab.live();
  if (st && st.story === this.curKey) return false;
  const cur = this.cur, i = this.list.findIndex(s => s.key === this.curKey);
  // (Repeat all passes an introduction by: an event's loop runs the stories; from the tutorial itself it goes to the first)
  const L = this.list, n = L.length;
  let j = i;
  if (this.repeat === 'all') { let k = 0; do j = (j + 1) % n; while (L[j].intro && ++k < n); }
  const next = this.repeat === 'all' ? L[j].key : this.curKey;
  setTimeout(() => {
    if (this.cur !== cur || this.repeat === 'off' || this.picking) return; // changed meanwhile
    if (next === this.curKey) window.dispatchEvent(new Event('storyrestart'));
    else this.start(next);
  }, 1500);
  return true;
};
HOST.openPicker = function () {
  // (v268: the headset left on the shell's own Stories screen with no story: the start page; HOST.bare)
  if (HOST.bare && HOST.bare.ends()) setTimeout(() => HOST.bare.leave(), 0);
  const pk = document.getElementById('picker');
  if (!pk.hidden) return;
  pk.hidden = false; document.body.classList.add('picking');
  HOST.setUrl(true, 'back');
  window.dispatchEvent(new Event('storypause'));
  HOST.reloadIfUpdated();
  // (v301) a picker with no card (a hidden package opened by itself, check.mjs --load) has nothing to focus
  setTimeout(() => { const c = pk.querySelector('.card.here') || pk.querySelector('.card'); if (c) c.focus(); }, 200);
};
HOST.closePicker = function () {
  const pk = document.getElementById('picker');
  if (pk.hidden || !HOST.curKey) return;   // (v219: no story started yet, the start page: the cards stay, over nothing)
  pk.hidden = true; document.body.classList.remove('picking');
  HOST.soundCheck(false);
  HOST.setUrl(false, 'push');
};
