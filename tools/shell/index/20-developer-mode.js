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
  const get = k => HOST.settings.raw(k), put = (k, v) => HOST.settings.put(k, v);   // (devSeen: remembered)
  HOST.settings.def({ key: 'dev', store: 'devMode', def: false, kind: 'bool', on: 'on', off: 'off', link: 'dev', get: () => D.on, set: v => set(v) });
  // (the copy of three.js this device loads from its next page load: read by the chooser before HOST exists, its own lines;
  // the room's reset never reaches it, nor anchors; '' the default, r187)
  HOST.settings.def({ key: 'three', store: 'threeRev', def: '', kind: 'pick', values: ['', '128', '187', '187-fallback', '187-failed'], get: () => HOST.settings.load('three'), set: v => set3(v) });
  const D = { on: HOST.settings.load('dev'), data: null, err: '', busy: null, at: 0, later: false, open: false, why: '', n: 0,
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
    const running = typeof THREE === 'object' && THREE ? String(THREE.REVISION) : '', chosen = HOST.settings.raw('threeRev') || '';
    const next = (chosen === '128' || chosen === '187-fallback') && D.on && location.hostname !== 'stories.lbi-netmed.com' ? '128' : '187';
    return { running, chosen, next, fell: chosen === '187-fallback' || chosen === '187-failed', pending: next !== running, armed: performance.now() < T3.arm,
      repairs: typeof THREE === 'object' && THREE && THREE.COMPAT ? THREE.COMPAT.repairs.length : null };
  }
  function set3(v) { if (v !== '128' && v !== '187') return false; HOST.settings.save('three', v); T3.arm = 0; D.n++; sync3(); return true; }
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
  function set(on) { D.on = !!on; HOST.settings.save('dev', D.on); sync(); HOST.listRev++; if (HOST.cards) HOST.cards(); if (D.on && HOST.mods) HOST.mods.load('notes'); }   // (the hidden story packages' cards; v230: the Experiments set's performance run cards, every card arch built again, HOST.listRev)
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
