// ---------------------------------------------------------------- hot reload and live updates --
// The app follows its files while it runs (docs/agents/shell.md, "Hot reload and live updates"):
//  - while developing, the relay started with --watch says at once what changed (Server-Sent Events at api/watch;
//    the page learns from api/ping that the relay watches): a story file on show is swapped in place (HOST.swap) at
//    once, one not on show is fetched fresh the next time it starts, the list of stories is read again, and a shell
//    file (index.html, shared.js, sw.js, three.js, PeerJS) reloads the page with its place kept;
//  - on the live site, version.json (written by tools/release.mjs, never cached) is asked for about once a minute,
//    when the page comes back into view and when a new service worker takes over. Taken without asking: a new
//    story's card (the page's and the headset's Stories screens), a changed story not on show (fetched fresh next
//    time), the story on show (swapped in place at a quiet moment: paused, in explore mode, on a Stories screen, or
//    just after a chapter's end; never in the middle of a playing chapter). Asked first (a bar on the page, a panel
//    with two buttons in the headset: Reload now, the place kept, or Later): another shell, another shared-room
//    FORMAT, a story that needs a newer shell, a shared room's station whose story this copy does not have yet. On the
//    page's Stories screen, outside a headset, a waiting new shell is taken by itself unless Later was pressed (nothing
//    is lost there): what HOST.reloadIfUpdated did when a new service worker took over, now one path with the rest.
// A reload keeps the place (sessionStorage livePlace: the story, mode, clock, explore state, view, the station
// followed); a headset session cannot survive one, so the page then shows one button, Enter VR (or AR) to continue.
HOST.live = (function () {
  const L = {
    v: null, seen: {}, stale: new Set(), pending: '', urgent: false, ask: null, later: '', note: '', missing: {}, older: {},
    checking: null, checkAt: -1e9, listFp: '', rereading: null, watch: null, watching: false, shellSeen: null,
    endsFor: null, ends: [], timer: 0, back: null,
    // in a shared room, a page outside a headset takes a new FORMAT by itself (v136): cd, when its countdown ends; hold, until
    // when Not now holds it off (then it asks again); left, the seconds the bar says; their lengths (tests shorten them)
    cd: 0, hold: 0, left: -1, cdMs: 20000, holdMs: 300000, cdOff: false,
  };
  // (tests that do not look at the countdown turn it off before the page loads: localStorage liveCountdown = off)
  L.cdOff = HOST.settings.raw('liveCountdown') === 'off';
  const ses = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    put: (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };
  const quietly = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
  const KEY = /^[a-z][a-z0-9-]{0,31}$/;
  const known = key => !!HOST.meta(key);   // (a story, or a page that is not one: STORY_EXTRA's studio)
  const title = key => { const m = HOST.meta(key) || (self.STORY_LIST || []).find(s => s && s.key === key); return m ? m.title : key; };
  // the app's root: the relay serves it under s/<n>/ too (a room's fresh shared space, shared.js); the shell's one test of
  // it, HOST.appRoot (the modules and extras' loading)
  const root = () => HOST.appRoot();
  // (the app's own list, as version.json's list: the story packages are HOST.packages')
  const listFp = () => HOST.fingerprint(JSON.stringify(HOST.list.filter(s => !s.pkg)));
  // (v276 review) does the site serve a newer shell than this page runs? A story put together when it opens (engine) is
  // then held as one needing a newer shell is: its new text may want the new release's parts, and this page has only its
  // own engine.js. waits: is this entry of version.json's stories (e) not to be taken by this page?
  const behind = () => !!(L.v && L.v.shell && HOST.shell.id && L.v.shell.id !== HOST.shell.id) || !!L.shellAfter;
  const waits = (key, e) => { const me = HOST.shell, m = HOST.packages.get(key); return !!(me && me.id && (+e.needs > me.n || (m && m.engine && behind()))); };

  // ---- the list of stories, read again: new and changed cards; a new story that needs a newer shell is asked about
  function reread() {
    if (L.rereading) return L.rereading;
    return (L.rereading = new Promise(res => {
      const s = document.createElement('script');
      s.src = 'stories/list.js?t=' + Date.now();
      s.onload = () => { s.remove(); res(true); }; s.onerror = () => { s.remove(); res(false); };
      document.head.appendChild(s);
    }).then(ok => { L.rereading = null; if (ok) take(self.STORY_LIST); return HOST.packages.read(); }));   // (and the story packages' index)
  }
  function take(list) {
    if (!Array.isArray(list)) return;
    const v = L.v, me = HOST.shell, next = [];
    for (const m of list) {
      if (!m || typeof m !== 'object' || !KEY.test(m.key) || next.some(x => x.key === m.key)) continue;
      const e = v && v.stories && v.stories[m.key];
      if (!known(m.key) && e && me.id && +e.needs > me.n) { ask('needs', m.key); continue; }   // not in this shell
      next.push(m);
    }
    // (the listed story packages after the app's own: HOST.packages)
    for (const m of HOST.packages.listed()) if (!next.some(x => x.key === m.key)) next.push(m);
    // (the story on show keeps its card, whatever the list now says)
    if (HOST.curKey && !next.some(m => m.key === HOST.curKey)) { const m = HOST.list.find(s => s.key === HOST.curKey); if (m) next.push(m); }
    next.splice(0, next.length, ...HOST.packages.sort(next));   // (in the index's order: each story.json's order)
    if (!next.length || JSON.stringify(next) === JSON.stringify(HOST.list)) return;
    HOST.list.splice(0, HOST.list.length, ...next);
    HOST.listRev++;
    HOST.cards();
    HOST.chrome(HOST.picking);
  }

  // ---- version.json: what the latest release has, against what this page runs
  function check(why) {
    if (L.watching || location.protocol === 'file:') return Promise.resolve(null);
    if (L.checking) return L.checking;
    L.checkAt = performance.now();
    return (L.checking = (async () => {
      let v = null;
      try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) v = await r.json(); } catch (e) { /* offline, or no version file */ }
      L.checking = null;
      // the story packages' index too (a package changes without a release; packages/index.json, never cached)
      const pk = HOST.packages.read();
      // no version file: a new service worker that took over still means a new release (asked, as before)
      if (!v || v.app !== 'networks' || !v.stories || !v.shell) { if (HOST.updated) ask('shell'); await pk; return null; }
      L.v = v;
      await compare(v, why);
      await pk;
      return v;
    })());
  }
  async function compare(v) {
    const me = HOST.shell;
    if (me.id && v.shell.id !== me.id) ask(v.format && me.format && v.format !== me.format ? 'format' : 'shell');
    if (v.list && v.list !== L.listFp) { L.listFp = v.list; await reread(); }
    for (const [key, e] of Object.entries(v.stories)) {
      if (!e || typeof e.fp !== 'string' || L.seen[key] === e.fp) continue;
      L.seen[key] = e.fp;
      // never loaded here: its next start fetches it (asked first if it needs a newer shell: allowed)
      if (HOST.fp[key] === e.fp || !HOST.fp[key]) continue;   // (fp: loaded here once; its factory may have been let go, HOST.run: story() then marks it stale)
      if (waits(key, e)) { ask('needs', key); continue; }   // the old file runs on until a reload
      story(key, false);
    }
  }
  // a story file changed: the one on show is swapped in place (now, or at a quiet moment), another fetched fresh
  // next time it starts
  function story(key, now) {
    if (key === HOST.curKey && HOST.cur) { L.pending = key; L.urgent = L.urgent || now; tick(); } else L.stale.add(key);
  }
  // a quiet moment for a swap: paused, explore mode, a Stories screen, or within a second after a chapter's end (story
  // time CH[i].b, on the recording's clock: narrT)
  function quiet() {
    const c = HOST.cur && HOST.cur.collab, A = c && c.APP;
    if (!A || HOST.busy) return false;
    if (HOST.perfRun && HOST.perfRun.hold && HOST.perfRun.hold()) return false;   // (never while the performance run runs: perfrun.js)
    if (HOST.bench && HOST.bench.hold && HOST.bench.hold()) return false;   // (nor while a bench job runs: bench.js)
    // (v145: in a headset session explore mode and a paused story are not quiet moments: a swap there is a hitch of
    // 100 ms or more in front of the person's eyes. Only the Stories screen, being away from every station or the shell's
    // menu open are; otherwise the swap waits, and happens at the first of those or once the session has ended)
    if (HOST.session) {
      const i = HOST.cur.info;
      if (i && typeof i.stories === 'function') try { if (i.stories()) return true; } catch (e) { HOST.storyFault('info.stories', e); }
      try { if (HOST.room && HOST.room.away && HOST.room.away()) return true; } catch (e) { /* no room */ }
      try { return !!(HOST.collab && HOST.collab.menu); } catch (e) { return false; }
    }
    if (HOST.picking || A.mode !== 'story' || !A.playing) return true;
    if (L.endsFor !== HOST.cur) { L.endsFor = HOST.cur; const i = HOST.cur.info; try { L.ends = i && typeof i.chapterEnds === 'function' ? i.chapterEnds() : []; } catch (e) { L.ends = []; HOST.storyFault('info.chapterEnds', e); } }
    return (L.ends || []).some(e => A.t >= e && A.t < e + 1);
  }

  // ---- the question (a bar on the page, a panel in the headset) and notes
  const RANK = { missing: 1, story: 1, needs: 2, shell: 3, format: 4, room: 5 };
  function ask(kind, key, again) {
    if (L.ask && RANK[L.ask.kind] > RANK[kind]) return;
    const text = {
      shell: 'A new version of the app is ready.',
      format: 'A new version of the app is ready. Shared rooms need it: devices on different versions cannot share a room.',
      needs: `The ${title(key)} story needs a new version of the app.`,
      missing: `A station in this room has a story this device does not know yet (${key}): this device needs an update.`,
      story: `The ${title(key)} story is newer in this room than on this device, and this site does not have the newer copy yet: what others change in it does not show here. This device takes it by itself once the site has it.`,
      room: `Room ${key} has moved to a newer version of the app: reload to go back in.`,
    }[kind];
    if (L.ask && L.ask.text === text && !(again && L.ask.hidden)) return;
    L.ask = { kind, key: key || '', text, hidden: L.later === text && !again };
    show();
    setTimeout(() => HOST.reloadIfUpdated(), 0);   // (on the page's Stories screen it is taken at once)
  }
  function later() {
    // (a new FORMAT in a room, counting down or not: Not now holds it off for 5 minutes, then it asks again, cdStep)
    if (L.ask && !L.ask.hidden && L.ask.kind === 'format' && inRoom()) { L.hold = performance.now() + L.holdMs; L.cd = 0; }
    if (L.ask && !L.ask.hidden) { L.later = L.ask.text; L.ask.hidden = true; } else L.note = '';
    show();
  }
  function note(text) { L.note = text; show(); if (text) console.warn(text); }
  // Update the room (shared.js, v136): every device in the room reloads, one after another; the bar's and the headset
  // panel's third button while this device is in a room, two presses as everywhere
  // (a room on this device: Reload now is all there is to it)
  const roomR = () => { const C = HOST.collab; return C && C.code && !C.local && C.roomReload && C.roomReload.can() ? C.roomReload : null; };
  const inRoom = () => !!(HOST.collab && HOST.collab.code);
  function roomPress() { const R = roomR(); if (!R) return; R.ask('update bar'); show(); setTimeout(show, 3050); }
  function show() {
    const bar = document.getElementById('livebar');
    if (!bar) return;
    const q = L.ask && !L.ask.hidden, told = q && L.ask.kind === 'story', R = q && !told ? roomR() : null;   // (story: no reload helps, older)
    bar.hidden = !q && !L.note;
    bar.querySelector('span').textContent = q ? L.ask.text + (L.cd ? ` Reloading by itself in ${Math.max(0, L.left)} s.` : '') : L.note;
    bar.querySelector('[data-live="reload"]').hidden = !q || told;
    const rb = bar.querySelector('[data-live="room"]');
    if (rb) { rb.hidden = !R; rb.textContent = R && R.armed() ? 'Reload every device? Press again' : 'Reload every device'; rb.classList.toggle('armed', !!(R && R.armed())); }
    bar.querySelector('[data-live="later"]').textContent = q ? (L.cd || (L.ask.kind === 'format' && inRoom()) ? 'Not now' : 'Later') : 'Close';
    XQ.sig = '';
  }
  // A new FORMAT on a page outside a headset, in a shared room (v136): taken by itself after a 20 s countdown on the bar,
  // unless Not now (which holds it off for 5 minutes): a page left on Later held the room on the old version for everyone.
  // At most once in ten minutes (liveReloadAt: a host that still serves the old files must not reload it in a loop)
  function cdOn() {
    return !!(!L.cdOff && L.ask && !L.ask.hidden && L.ask.kind === 'format' && inRoom() && !HOST.session && !HOST.busy && Date.now() - (+ses.get('liveReloadAt') || 0) > 600000);
  }
  function cdStep() {
    const t = performance.now();
    if (L.hold && t > L.hold) { L.hold = 0; if (L.ask && L.ask.kind === 'format' && L.ask.hidden) { L.ask.hidden = false; L.later = ''; show(); } }   // (asked again)
    if (!cdOn()) { if (L.cd) { L.cd = 0; L.left = -1; show(); } return; }
    if (!L.cd) L.cd = t + L.cdMs;
    const left = Math.max(0, Math.ceil((L.cd - t) / 1000));
    if (left !== L.left) { L.left = left; show(); }
    if (t >= L.cd) { L.cd = 0; L.left = -1; reload('format-room'); }
  }
  // a reload that keeps this device's place (put back as the story starts: restoring)
  // where this device is, as a reload keeps it (also a link's keep, below)
  function here(why) {
    // (v268: on the shell's own Stories screen with no story, HOST.home: the start page again, Enter VR to continue, D14)
    const bare = !HOST.cur && !HOST.curKey && HOST.home && HOST.home.mode === 'bare';
    const P = HOST.place() || (bare ? { key: '', home: 1, picking: true } : { key: HOST.curKey, picking: HOST.picking });
    // (not the desktop preview camera's pretend session: it starts again by itself, shared.js's pcResume)
    P.xr = HOST.session && !(HOST.collab && HOST.collab.previewOn && HOST.collab.previewOn()) ? HOST.mode || 'immersive-vr' : '';
    P.at = Date.now(); P.why = why;
    return P;
  }
  function reload(why) {
    ses.put('livePlace', JSON.stringify(here(why)));
    if (why !== 'asked') ses.put('liveReloadAt', String(Date.now()));
    location.reload();
  }
  // (v297) a place kept with no reload: a link opened in a headset ends the session (HOST.link), and the page then offers
  // Enter AR (or VR) to continue, back on this story or studio scene; the browser may reload the tab while the person is on
  // the other page, so the place is in livePlace too, for 30 minutes (restoring). o.playing: the story played before the
  // link paused it; o.room: in a shared room, where the room's clock decides (nothing resumed by hand)
  function keep(why, o) {
    o = o || {};
    const P = here(why), s = HOST.session;
    if (o.playing != null) P.playing = !!o.playing;
    if (o.room) P.room = 1;   // (restoring: nothing resumed by hand, the room's clock decides)
    ses.put('livePlace', JSON.stringify(P));
    const k = L.kept = { why, at: P.at, key: P.key || '' };   // (key: another story opened outside a room lets it go, HOST.start)
    const back = { xr: P.xr || 'immersive-vr', landing: P.landing, home: P.home, resume: o.room ? undefined : !!P.playing };
    if (s) quietly(() => s.addEventListener('end', () => setTimeout(() => { if (!HOST.session && L.kept === k) api.restored(back); }, 0)));
  }
  // a headset session again (HOST.xr.request), or the place no longer wanted (another story opened outside a room,
  // HOST.start): the keep and its button gone
  function unkeep(why) {
    if (!L.kept || (why && L.kept.why !== why)) return;
    L.kept = null;
    let P = null;
    try { P = JSON.parse(ses.get('livePlace')); } catch (e) { /* none */ }
    if (P && (!why || P.why === why)) ses.put('livePlace', null);
    const b = document.getElementById('xrgo');
    if (b) b.hidden = true;
  }
  // a story asked for that this device does not know (a shared room's station): the list is read again, and if it is
  // still unknown, this device needs an update (asked); at most every half a minute per story
  function missing(key) {
    if (!KEY.test(key) || known(key)) return;
    const t = performance.now();
    if (L.missing[key] && t - L.missing[key] < 30000) return;
    L.missing[key] = t;
    (L.watching ? reread() : check('missing')).then(() => {
      if (known(key)) { const st = HOST.collab && HOST.collab.live && HOST.collab.live(); if (st && st.story === key) HOST.go(key); }
      // (a key the latest release does not have either is a story package this copy lacks: no update brings it, so
      // nothing is asked; its station's card says Not on this device, HOST.unknown)
      else if (!L.v || !L.v.stories || L.v.stories[key]) ask('missing', key);
    });
  }

  // (plan row SF) a station's story state from a newer copy of the story than this device's (shared.js: svStep): the
  // packages' index read again, and the newer copy swapped in at once where the site has it (a pending swap made urgent:
  // nothing of this copy reaches the room meanwhile, so no quiet moment is waited for); otherwise told (no Reload: the
  // site has nothing newer, and the next look, a minute later while the station stays newer, swaps it in), not again after
  // Later for the same story; nothing where still() says the station is no longer newer (left meanwhile)
  function older(key, still) {
    if (!KEY.test(key)) return;
    const t = performance.now();
    if (L.older[key] && t - L.older[key] < 60000) return;
    L.older[key] = t;
    (L.watching ? reread() : check('story')).then(() => {
      if (still && !still()) return;
      if (L.pending === key && key === HOST.curKey) { L.urgent = true; tick(); }
      else ask('story', key);
    });
  }
  // the station's story state is this copy's again (or, left: the station left behind): the question asked for that story
  // goes; a Later given it holds only when it was left
  function settle(kind, key, left) {
    if (!L.ask || L.ask.kind !== kind || (key && L.ask.key !== key)) return;
    if (!left && L.later === L.ask.text) L.later = '';
    L.ask = null; show();
  }

  // ---- the headset's panel for the question: in front of you when it appears, drawn over everything; pointed at
  // through the shell's pointer hooks (HOST.collab.ray and press, which every story calls before its own scene)
  const XQ = { mesh: null, cv: null, tex: null, hov: new Map(), btn: [], sig: '', placed: false, moving: false, loopFor: null, cam: null, camFor: null };
  const W = 1024, H = 400, MW = 0.72;
  const _h = new THREE.Vector3(), _f = new THREE.Vector3(), _to = new THREE.Vector3(), _d = new THREE.Vector3(), RC = new THREE.Raycaster();
  function panel() {
    if (XQ.mesh) return XQ.mesh;
    XQ.cv = document.createElement('canvas'); XQ.cv.width = W; XQ.cv.height = H;
    XQ.tex = new THREE.CanvasTexture(XQ.cv);
    XQ.mesh = new THREE.Mesh(new THREE.PlaneGeometry(MW, MW * H / W), new THREE.MeshBasicMaterial({ map: XQ.tex, transparent: true, depthTest: false, depthWrite: false }));
    XQ.mesh.renderOrder = 60; XQ.mesh.visible = false;
    return XQ.mesh;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function draw(hv) {
    const c = XQ.cv.getContext('2d');
    c.clearRect(0, 0, W, H);
    rr(c, 6, 6, W - 12, H - 12, 28); c.fillStyle = 'rgba(7, 14, 27, 0.95)'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#46d9ff'; c.stroke();
    c.textBaseline = 'top'; c.fillStyle = '#e7eef8'; c.font = '700 46px B612, "Segoe UI", Arial, sans-serif'; c.fillText('Update', 44, 34);
    c.font = '400 32px B612, "Segoe UI", Arial, sans-serif'; c.fillStyle = '#c5d2e3';
    let line = '', y = 100;
    for (const w of L.ask.text.split(' ')) {
      if (c.measureText(line + w).width > W - 88 && line) { c.fillText(line.trim(), 44, y); y += 44; line = ''; }
      line += w + ' ';
    }
    c.fillText(line.trim(), 44, y);
    // (in a shared room a third: Reload every device, Update the room's two presses)
    const R = L.ask.kind === 'story' ? null : roomR();   // (story: Later alone, as on the bar)
    XQ.btn = L.ask.kind === 'story' ? [{ id: 'later', label: 'Later', x: 532, w: 448, fn: later }] : R ? [{ id: 'reload', label: 'Reload now', x: 44, w: 260, fn: () => reload('asked') }, { id: 'room', label: R.armed() ? 'Every device? Press again' : 'Reload every device', x: 328, w: 400, fn: roomPress, arm: R.armed() },
      { id: 'later', label: 'Later', x: 752, w: 228, fn: later }] : [{ id: 'reload', label: 'Reload now', x: 44, w: 448, fn: () => reload('asked') }, { id: 'later', label: 'Later', x: 532, w: 448, fn: later }];
    for (const b of XQ.btn) {
      Object.assign(b, { y: H - 128, h: 88 });
      rr(c, b.x, b.y, b.w, b.h, 18);
      c.fillStyle = b.id === 'reload' ? (hv === b.id ? '#8debff' : '#46d9ff') : b.arm ? 'rgba(255, 180, 59, 0.30)' : hv === b.id ? 'rgba(70, 217, 255, 0.28)' : 'rgba(140, 170, 210, 0.14)';
      c.fill(); c.lineWidth = 3; c.strokeStyle = b.arm ? '#ffb43b' : 'rgba(140, 170, 210, 0.5)'; c.stroke();
      c.fillStyle = b.id === 'reload' ? '#04101e' : '#e7eef8';
      let px = 36;
      do c.font = `700 ${px}px B612, "Segoe UI", Arial, sans-serif`; while (c.measureText(b.label).width > b.w - 28 && --px > 20);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1); c.textAlign = 'left'; c.textBaseline = 'top';
    }
    XQ.tex.needsUpdate = true;
  }
  const hovered = () => {
    const t = performance.now();
    for (const h of XQ.hov.values()) {
      if (t - h.at > 250) continue;
      const b = XQ.btn.find(b => h.x >= b.x && h.x <= b.x + b.w && h.y >= b.y && h.y <= b.y + b.h);
      if (b) return b.id;
    }
    return '';
  };
  function xrTick() {
    // (test: a test without a headset; never on a camera's picture, camera mode's or the preview camera's: nobody there can press it)
    // (v268: with no story, on the shell's own Stories screen, HOST.home: hung in its scene, the head from its camera)
    const home = !HOST.cur && HOST.home && HOST.home.mode === 'bare' && typeof HOST.home.parts === 'function' ? HOST.home : null;
    const on = !!(L.ask && !L.ask.hidden && (HOST.session || XQ.test) && (HOST.cur || home) && !(HOST.collab && HOST.collab.cameraMode && HOST.collab.cameraMode()));
    if (!on) { if (XQ.mesh) XQ.mesh.visible = false; XQ.placed = false; return; }
    let sc = null;
    try { sc = HOST.stage ? HOST.stage() : HOST.cur.collab.scene(); } catch (e) { HOST.storyFault('collab.scene', e); }
    if (!sc) return;
    const m = panel();
    if (m.parent !== sc) sc.add(m);
    const who = HOST.cur || home;
    if (XQ.camFor !== who) { XQ.camFor = who; const i = HOST.cur && HOST.cur.info; try { XQ.cam = HOST.cur ? (i && typeof i.camera === 'function' ? i.camera() : null) : home.parts().cam; } catch (e) { XQ.cam = null; HOST.storyFault('info.camera', e); } }
    if (!XQ.cam) return;
    // the head as last drawn (three.js puts the headset's pose on the story's camera as it draws)
    _h.setFromMatrixPosition(XQ.cam.matrixWorld);
    _f.set(0, 0, -1).transformDirection(XQ.cam.matrixWorld); _f.y = 0;
    if (_f.lengthSq() < 1e-6) _f.set(0, 0, -1);
    _f.normalize();
    _to.copy(_h).addScaledVector(_f, 0.85); _to.y -= 0.12;
    // in front of you when it appears; it glides back there once well out of view
    _d.copy(m.position).sub(_h);
    if (!XQ.placed) { m.position.copy(_to); XQ.placed = true; } else if (_d.lengthSq() > 4 || _d.normalize().dot(_f) < 0.45) XQ.moving = true;
    if (XQ.moving) { m.position.lerp(_to, 0.12); if (m.position.distanceTo(_to) < 0.02) XQ.moving = false; }
    m.lookAt(_h);
    m.visible = true;
    const R = roomR(), hv = hovered(), sig = L.ask.text + '|' + hv + '|' + (R ? (R.armed() ? 'a' : 'r') : '');
    if (sig !== XQ.sig) { XQ.sig = sig; draw(hv); }
  }
  function xrLoop(s) {
    if (XQ.loopFor === s || typeof s.requestAnimationFrame !== 'function') return;
    XQ.loopFor = s;
    const cb = () => {
      if (HOST.session !== s) { XQ.loopFor = null; if (XQ.mesh) XQ.mesh.visible = false; return; }
      s.requestAnimationFrame(cb);
      try { xrTick(); } catch (e) { /* the next frame */ }
    };
    try { s.requestAnimationFrame(cb); } catch (e) { XQ.loopFor = null; }
  }
  // the panel wins over everything it covers (it is drawn over everything); a press on it never goes behind it
  function xrRay(i, o, d) {
    if (!XQ.mesh || !XQ.mesh.visible || !XQ.mesh.parent) return null;
    RC.set(o, d); RC.far = 30;
    const h = RC.intersectObject(XQ.mesh, false)[0];
    if (!h || !h.uv) { XQ.hov.delete(i); return null; }
    XQ.hov.set(i, { x: h.uv.x * W, y: (1 - h.uv.y) * H, at: performance.now() });
    return { kind: 'shell', point: h.point, dist: h.distance };
  }
  function xrPress(i) {
    const h = XQ.hov.get(i);
    if (!h || performance.now() - h.at > 250) return false;
    const b = XQ.btn.find(b => h.x >= b.x && h.x <= b.x + b.w && h.y >= b.y && h.y <= b.y + b.h);
    if (b) b.fn();
    return true;
  }

  // ---- while developing: the relay's --watch (a relay with a password: the one this device keeps for it, shared.js's
  // relayTokens, as Bearer and, for the stream, ?token=; none kept yet: asked again once it is entered)
  const relayToken = u => { try { const o = JSON.parse(localStorage.getItem('relayTokens') || '{}'), t = o && o[new URL(u).origin]; return typeof t === 'string' ? t : ''; } catch (e) { return ''; } };
  function watch() {
    if (L.watch || typeof EventSource === 'undefined' || location.protocol === 'file:') return;
    const tok = relayToken(root());
    fetch(root() + 'api/ping', { cache: 'no-store', headers: tok ? { Authorization: 'Bearer ' + tok } : {} }).then(r => (r.ok ? r.json() : null)).catch(() => null).then(j => {
      if (!j || !j.watch || L.watch) return;
      L.watching = true;
      const es = L.watch = new EventSource(root() + 'api/watch' + (tok ? '?token=' + encodeURIComponent(tok) : ''));
      quietly(() => { for (const t of ['hello', 'story', 'list', 'shell', 'build']) es.addEventListener(t, ev => heard(t, ev)); });
    });
  }
  // (never while the performance run runs, perfrun.js: a changed shell file reloads once it has ended, a story's file is
  // swapped in then too)
  const held = () => !!(HOST.perfRun && HOST.perfRun.hold && HOST.perfRun.hold()) || !!(HOST.bench && HOST.bench.hold && HOST.bench.hold())   // (and a bench job: bench.js)
    || !!(HOST.bench && HOST.bench.roomHold && HOST.bench.roomHold());   // (R1: and a bench room or its marker live: tools/bench/SPEC.md 32.3)
  function shellNew() { if (held()) L.shellAfter = true; else reload('shell'); }
  function heard(type, ev) {
    let d;
    try { d = JSON.parse(ev.data); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;
    if (type === 'hello') {
      // the first: the shell's files as this page has them; after a lost connection (the relay restarted, the
      // laptop slept): anything changed meanwhile
      const first = !L.shellSeen, sh = d.shell || {};
      if (first) L.shellSeen = sh;
      else if (Object.keys(sh).some(f => sh[f] !== L.shellSeen[f])) return shellNew();
      if (!first) reread();
      for (const [k, fp] of Object.entries(d.stories || {})) if (HOST.fp[k] && HOST.fp[k] !== fp) story(k, true);
    } else if (type === 'story') { if (HOST.fp[d.key] && HOST.fp[d.key] !== d.fp) story(d.key, true); }
    else if (type === 'list') reread();
    else if (type === 'shell') { if (!L.shellSeen || L.shellSeen[d.file] !== d.fp) shellNew(); }
    else if (type === 'build') {
      if (!d.ok) note(`Building the ${d.key} story failed: ` + String(d.out || '').trim().split('\n').slice(-3).join(' '));
      else if (/^Building the /.test(L.note)) note('');
    }
  }

  // ---- every quarter of a second (a timer: in a headset the page's frames stop)
  function tick() {
    if (L.pending) {
      const k = L.pending;
      if (k !== HOST.curKey || !HOST.cur) { L.pending = ''; L.urgent = false; L.stale.add(k); }   // gone meanwhile
      else if (!HOST.busy && ((L.urgent && !held()) || quiet())) { L.pending = ''; L.urgent = false; HOST.swap(k); }
    }
    if (L.shellAfter && !held()) { L.shellAfter = false; reload('shell'); }
    if (L.ask && !L.ask.hidden && HOST.session) xrLoop(HOST.session);
    cdStep();
    const t = performance.now();
    if (t - L.checkAt > 60000 && document.visibilityState !== 'hidden') check('minute');
    // a shared room's station whose story this device does not know yet (its card says so: shared.js's meta)
    const C = HOST.collab, st = C && C.code && C.stations ? C.stations() : [];
    for (const s of st) if (!(s.kind && s.story === s.kind) && !known(s.story)) missing(s.story);   // (All stories' cards and the lobby are the shell's own)
    const go = document.getElementById('xrgo');
    if (go && !go.hidden && HOST.session) go.hidden = true;
  }

  const api = {
    // once, from the boot (after shared.js): the pointer hooks, the bar, the timers, the watch
    init() {
      L.listFp = listFp();
      const C = HOST.collab;
      if (C && !C.__live) {
        C.__live = true;
        const ray0 = C.ray, press0 = C.press;
        C.ray = (i, o, d, near) => { const h = ray0(i, o, d, near); return xrRay(i, o, d) || h; };
        C.press = i => { if (!xrPress(i)) press0(i); };
      }
      quietly(() => {
        document.getElementById('livebar').addEventListener('click', ev => {
          const b = ev.target.closest('[data-live]');
          if (b && b.dataset.live === 'reload') reload('asked'); else if (b && b.dataset.live === 'room') roomPress(); else if (b) later();
        });
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && performance.now() - L.checkAt > 5000) check('visible'); });
      });
      L.checkAt = performance.now() - 57000;   // (the first look 3 s after the start)
      L.timer = setInterval(tick, 250);
      watch();
    },
    // a place kept across a reload (once, at the boot), or null; a headset's session is not: Enter VR to continue
    restoring() {
      const s = ses.get('livePlace');
      ses.put('livePlace', null);
      let P = null;
      try { P = JSON.parse(s); } catch (e) { /* none */ }
      if (!P || !(P.key || P.home) || Date.now() - (+P.at || 0) > (P.why === 'link' ? 1800000 : 120000) || (P.key && !known(P.key))) return null;   // (P.home: the shell's own Stories screen, no story, v268; a link's keep, v297: 30 minutes on the other page)
      if (P.xr) { P.resume = P.why === 'link' && P.room ? undefined : P.playing; P.playing = false; if (P.landing || P.home) P.picking = true; }
      L.back = P;
      return P;
    },
    // after the boot started the story: the headset's button and the station followed
    restored(P) {
      if (!P) return;
      // (a link's place brought back by a reload: kept as before the reload, so another story opened lets the button go)
      if (P.xr && P.why === 'link') L.kept = { why: 'link', at: +P.at || Date.now(), key: P.key || '' };
      if (P.xr) {
        const b = document.getElementById('xrgo');
        b.textContent = P.xr === 'immersive-ar' ? 'Enter AR to continue' : 'Enter VR to continue';
        b.hidden = false;
        b.onclick = () => {
          b.hidden = true;
          document.getElementById(P.xr === 'immersive-ar' ? 'btnAR' : 'btnVR').click();
          // (entering a headset carries a story on playing: as it was)
          let n = 0;
          const iv = setInterval(() => {
            const A = HOST.cur && HOST.cur.collab && HOST.cur.collab.APP;
            if (++n > 150 || (HOST.session && A)) { clearInterval(iv); if (HOST.session && A && A.mode === 'story' && !P.landing && !P.home && P.resume !== undefined) A.playing = !!P.resume; }   // (the home: no story to carry on, v268; a link's keep in a shared room: the room's clock, v297)
          }, 100);
        };
      }
      // the station followed, then the person followed (once they are back among the room's members)
      if (P.follow || P.who) {
        let n = 0, fol = P.follow, who = P.who;
        const iv = setInterval(() => {
          const C = HOST.collab;
          if (++n > 80 || (!fol && !who)) clearInterval(iv);
          else if (!C || !C.code) return;
          else if (fol) { if (C.station(fol)) { C.follow(fol); C.dialog(false); fol = ''; } }
          else if (C.followPerson && C.members.some(m => m.id === who)) { C.followPerson(who); C.dialog(false); who = ''; }
        }, 250);
      }
    },
    check, reread, missing, older, settle, note, reload, later, watch, keep, unkeep,
    kept: () => L.kept,
    // (v232) what this page runs: the shell's id and a fingerprint of the story packages' fingerprints as last read (the
    // headset bench runs its plan when it changes: bench.js)
    sig: () => ({ shell: HOST.shell.id, pk: HOST.fingerprint(JSON.stringify(HOST.packages.all().map(m => [m.key, m.fp]))) }),
    // a story package's files changed (HOST.packages): as a story file that changed
    changed: key => story(key, false),
    ask: (kind, key) => ask(kind, key, true),
    // a shared room moved on to a newer version of the app than this device runs (shared.js: refused with 4006, v136):
    // outside a headset a reload at once, at most once in ten minutes (liveReloadAt: a host that still serves the old files,
    // as GitHub Pages behind the relay for a minute, must not reload it in a loop); in one, or within those ten minutes,
    // asked (the bar, the headset's panel). true: it reloads
    roomNewer(code) {
      check('room');
      if (!HOST.session && Date.now() - (+ses.get('liveReloadAt') || 0) > 600000) { setTimeout(() => reload('room-newer'), 300); return true; }
      ask('room', code, true);
      return false;
    },
    // (tests: the countdown's and Not now's lengths, ms; null: as ever)
    times(o) { o = o || {}; L.cdMs = o.countdown > 0 ? o.countdown : 20000; L.holdMs = o.hold > 0 ? o.hold : 300000; },
    // may this story start? (one never loaded here that needs a newer shell is asked about first)
    // (a loaded story whose newer file needs a newer shell keeps its factory: HOST.run does not drop it, it runs on in its old version)
    pinned(key) {
      const e = L.v && L.v.stories && L.v.stories[key];
      return !!(e && waits(key, e));
    },
    allowed(key) {
      const e = L.v && L.v.stories && L.v.stories[key], me = HOST.shell;
      if (HOST.factories[key] || !e || !me.id || !waits(key, e)) return true;
      ask('needs', key, true);
      return false;
    },
    // is this story's file to be fetched fresh as it starts? (asked once)
    stale: key => L.stale.delete(key),
    // (v246) is a newer file of this story known than the one loaded here: a swap waiting for a quiet moment, one marked to
    // be fetched fresh, or version.json's fingerprint not the one loaded (and not one that needs a newer shell)? HOST.rerun
    // fetches it before the story on show starts again; taken says it was
    due(key) {
      if (L.pending === key || L.stale.has(key)) return true;
      const e = L.v && L.v.stories && L.v.stories[key];
      return !!(e && typeof e.fp === 'string' && HOST.fp[key] && e.fp !== HOST.fp[key] && !waits(key, e));
    },
    taken(key) { L.stale.delete(key); if (L.pending === key) { L.pending = ''; L.urgent = false; } },
    // a reload is waiting (HOST.reloadIfUpdated takes it on the Stories screen, at most once in ten minutes: a host
    // that still serves an old page from a cache must not reload it in a loop)
    waiting() {
      if (!L.ask || L.ask.kind === 'missing' || L.ask.kind === 'story' || L.ask.hidden) return false;   // (Later holds until it is asked again; a station's newer story state is no reason to reload on the Stories screen)
      return Date.now() - (+ses.get('liveReloadAt') || 0) > 600000;
    },
    // the shell is about to tear the story down: the headset's panel leaves its scene
    detach() { if (XQ.mesh && XQ.mesh.parent) XQ.mesh.parent.remove(XQ.mesh); XQ.camFor = null; },
    // a headset session over (HOST.session set to null, v188): its question in the headset goes with it, as the shell's
    // other pop-ups there do (shared.js's overlay: HOST.room.watch), not on the page's view of the scene
    xrOff() { if (XQ.mesh) XQ.mesh.visible = false; XQ.placed = false; },
    behind, get watching() { return L.watching; }, get pending() { return L.pending; }, get question() { return L.ask && !L.ask.hidden ? L.ask.text : ''; },
    state: () => L, xr: () => XQ, xrTick,   // (for tests)
  };
  return api;
})();
// a story a shared room shows that this device's list does not have (another device runs a newer copy of the app, or a
// story package this copy lacks): its station's card says it is not on this device (shared.js's meta), and HOST.live
// offers the update when the latest release has it
HOST.unknown = (function () {
  const made = new Map();
  return key => {
    if (typeof key !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(key)) return undefined;
    if (!made.has(key)) {
      made.set(key, { key, unknown: true, kick: 'Not on this device', title: 'Another story', col: '#8796ad',
        desc: 'This device does not have this story: it may need an update (reload the app: the bar on the page, or the panel in the headset), or the story is a package this copy of the app lacks.',
        page: 'Not on this device', brand: 'Not on this device', sub: '', aria: 'A story this device does not have', thing: 'story',
        loading: 'Not on this device', len: '' });
    }
    return made.get(key);
  };
})();
