// ---------------------------------------------------------- story packages --
// A story in a folder of its own, packages/<key>/ (tools/packages/SPEC.md, docs/agents/packages.md): story.json, main.js
// (the same HOST.register contract as stories/<key>.js) and its files, listed in packages/index.json by
// tools/packages/scan.mjs. The index is read at start (the boot waits for it a moment at most: HOST.packages.ready) and
// again with the list of stories (HOST.live); a missing or bad file means no packages, quietly. Each package becomes an
// entry of HOST.list after the app's own (list: 'stories'), one of the Experiments screen (list: 'experiments', v188:
// HOST.menu) or a hidden one (list: 'hidden': its address, HOST.go, and the Stories screen in developer mode), with pkg,
// base, fp and iconUrl; HOST.meta finds both. One written for a newer Story
// API (api above HOST.storyApi) or a newer shell (needs) is never loaded: its card says so. The index's order (written
// by the scan from each story.json's order, v274; every one of the app's stories) sorts HOST.list, so a story keeps its
// card's place when it moves; the packages it names are the app's own (app: true; icon names its stations' miniature,
// intro marks an introduction, as in stories/list.js)
HOST.storyApi = 1;
HOST.packages = (function () {
  const P = { all: [], reading: null, ran: {}, read: false, order: [] };
  const KEY = /^[a-z][a-z0-9-]{1,30}$/, HEX = /^[0-9a-f]{16}$/, COL = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
  const str = (v, d) => (typeof v === 'string' && v.trim() ? v.slice(0, 600) : d);
  const appKey = k => (self.STORY_LIST || []).concat(self.STORY_EXTRA || []).some(m => m && m.key === k);
  // an index entry as a list entry (the fields of stories/list.js, defaults from title and kick), or null when it is not one
  function entry(o) {
    if (!o || typeof o !== 'object' || !KEY.test(o.key) || appKey(o.key) || !HEX.test(o.fp) || !Number.isInteger(o.api) || !str(o.title)) return null;
    const files = o.files && typeof o.files === 'object' && !Array.isArray(o.files) ? o.files : {};
    if (!HEX.test(files['main.js'] || '')) return null;
    const title = str(o.title), kick = str(o.kick, 'Story package'), me = HOST.shell;
    const old = o.api > HOST.storyApi || (Number.isInteger(o.needs) && !!me.id && o.needs > me.n) || (o.engine !== undefined && !(Number.isInteger(o.engine) && o.engine >= 1));
    const m = { key: o.key, kick, title, col: COL.test(o.col) ? o.col : '#8fd3ff', desc: str(o.desc, ''),
      page: str(o.page, title + ': ' + kick), brand: str(o.brand, title), sub: str(o.sub, kick), aria: str(o.aria, 'Interactive 3D story: ' + title),
      thing: str(o.thing, 'scene'), loading: str(o.loading, 'Loading ' + title), len: old ? 'Needs a newer version of the app' : str(o.len, ''),
      pkg: true, base: 'packages/' + o.key + '/', fp: o.fp, api: o.api, list: o.list === 'hidden' || o.list === 'experiments' ? o.list : 'stories', files };
    if (o.life === true) m.life = true;
    if (o.intro === true) m.intro = true;
    if (typeof o.icon === 'string' && /^[a-z][a-z0-9-]*\.[a-z0-9-]+$/.test(o.icon)) m.icon = o.icon;
    if (typeof o.minis === 'string' && /^[a-z0-9][a-z0-9_-]*\.js$/.test(o.minis) && HEX.test(files[o.minis] || '')) m.minis = o.minis;   // (its miniatures: HOST.lowpoly)
    if (P.order.includes(o.key)) m.app = true;
    if (Number.isInteger(o.needs)) m.needs = o.needs;
    if (Number.isInteger(o.engine) && o.engine >= 1) m.engine = o.engine;   // (v276: put together when it opens, HOST.loadLate; another engine value is refused above)
    if (old) m.refused = true;
    if (typeof o.version === 'string') m.version = o.version.slice(0, 60);
    if (typeof o.authors === 'string') m.authors = o.authors.slice(0, 300);
    if (HEX.test(files['icon.png'] || '')) m.iconUrl = m.base + 'icon.png?v=' + files['icon.png'];
    return m;
  }
  // the app's own entries and the listed packages (HOST.live's take keeps them in step with stories/list.js)
  const listed = () => P.all.filter(m => m.list === 'stories');
  // a list in the index's order (stable: a key it does not name keeps its place among the others, after those it names)
  const sort = list => {
    if (!P.order.length) return list;
    const r = (m, i) => { const j = P.order.indexOf(m.key); return j >= 0 ? j : P.order.length + i; };
    return list.map((m, i) => [r(m, i), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };
  function merge() {
    const next = sort(HOST.list.filter(s => !s.pkg).concat(listed()));
    // (the story on show keeps its card, as HOST.live keeps a story's)
    const cur = HOST.list.find(s => s.pkg && s.key === HOST.curKey);
    if (cur && !next.some(s => s.key === cur.key)) next.push(cur);
    if (JSON.stringify(next) === JSON.stringify(HOST.list)) return false;
    HOST.list.splice(0, HOST.list.length, ...next);
    HOST.listRev++;
    return true;
  }
  // read packages/index.json (again): true when the list changed. A package already run here whose fingerprint changed
  // is taken as a story whose file changed (HOST.live: on show, swapped at a quiet moment; else fetched fresh next time)
  function read() {
    if (P.reading) return P.reading;
    if (location.protocol === 'file:') return Promise.resolve(false);
    return (P.reading = (async () => {
      let j = null;
      try { const r = await fetch('packages/index.json', { cache: 'no-store' }); if (r.ok) j = await r.json(); } catch (e) { /* no packages here */ }
      P.reading = null;
      // (an index that could not be read, offline or a failed fetch, leaves the list as last read: never emptied, v240 review)
      P.fail = !(j && typeof j === 'object' && Array.isArray(j.packages));
      if (P.fail && P.read) return false;
      const was = P.all, all = [], reread = P.read;
      if (j && typeof j === 'object' && Array.isArray(j.order)) P.order = j.order.filter(k => typeof k === 'string' && KEY.test(k));
      if (j && typeof j === 'object' && Array.isArray(j.packages)) for (const o of j.packages) { const m = entry(o); if (m && !all.some(x => x.key === m.key)) all.push(m); }
      // (a package on show that left the index keeps its entry until another story starts)
      const cur = was.find(m => m.key === HOST.curKey);
      if (cur && !all.some(m => m.key === cur.key)) all.push(cur);
      P.all = all; P.read = true;
      for (const m of all) if (P.ran[m.key] && P.ran[m.key] !== m.fp && HOST.live && HOST.live.changed) HOST.live.changed(m.key);
      const changed = merge() || JSON.stringify(was) !== JSON.stringify(all);
      if (changed && HOST.cards) { HOST.cards(); HOST.chrome(HOST.picking); }
      // (a package changed since this page read the index: all stories taken here, its new files too, else its new main.js;
      // at the first read only when a story's main.js or miniatures changed since this device last read the index (a
      // package published with no new release, which no worker install takes, v220 review): only what changed is fetched)
      if (changed && reread && HOST.offline) HOST.offline.again();
      if (!reread && j && HOST.offline) {
        const sig = all.filter(m => m.list !== 'hidden').map(m => m.key + ' ' + m.fp + ' ' + (m.minis ? m.files[m.minis] : '')).join('\n');
        let had = null;
        try { had = localStorage.getItem('pkgMains'); localStorage.setItem('pkgMains', sig); } catch (e) { /* storage blocked: nothing asked */ }
        if (had && had !== sig) HOST.offline.again();
      }
      return changed;
    })());
  }
  const first = read();
  return {
    read,
    // the boot: the first read, or ms at most (a slow or missing file must not hold the start; it is merged when it comes)
    ready: ms => Promise.race([first.catch(() => false), new Promise(r => setTimeout(r, ms))]),
    get: key => P.all.find(m => m.key === key),
    // (the last read of the index came and was whole; false before the first read or after a failed one)
    ok: () => !!P.read && !P.fail,
    all: () => P.all.slice(), hidden: () => P.all.filter(m => m.list === 'hidden'), listed, sort,
    // (the Experiments screen's: list "experiments", in the index's order, v188; HOST.menu)
    experiments: () => sort(P.all.filter(m => m.list === 'experiments')),
    // the fingerprint of the package as last run here (set by HOST.load)
    ran(key, fp) { if (fp !== undefined) P.ran[key] = fp; return P.ran[key]; },
    state: () => P,   // (for tests)
  };
})();
// a file of a package: packages/<key>/<path>?v=<its fingerprint> (plain, for a file the index does not list), so a
// changed file is fetched anew and an unchanged one comes from the cache
// The VR goggles' game (flight.js, v197; HOST.flight): loaded once, on demand, by a page that offers goggles (the studio);
// a failed load is tried again next time. Its onload is a property, not a listener: nothing for a story change to take
HOST.flightLoad = function () {
  if (this.flight) return Promise.resolve(this.flight);
  if (this.flightP) return this.flightP;
  return (this.flightP = new Promise(res => {
    const s = document.createElement('script');
    s.src = 'flight.js'; s.async = true;
    s.onload = () => res(HOST.flight || null);
    s.onerror = () => { HOST.flightP = null; console.warn('flight.js did not load'); res(null); };
    document.head.appendChild(s);
  }));
};
// The shell's modules loaded on demand (v226; docs/agents/shell.md, "The shell's modules on demand"): real-world
// occlusion (occlusion.js) at a headset session's start, or before it where a headset can enter VR (in idle time after
// the boot, so a press in the session never waits for the file), with the extras (HOST.extras below: the spaceships among
// them since v373, extras/ships/); the developer notebook (notes.js) once developer mode is on. Each is in sw.js's
// SHELL, so it is there offline. Until it has come HOST.<name> is unset, and every call site already asks for it first.
// Each file runs inside HOST.quietly (its listeners are the shell's) and is linked in to shared.js as it comes
// (HOST.shellLink, HOST.notesLink). load(name) resolves to the module or null. Review of v226: each is fetched as
// <file>?v=<its fingerprint>, stamped below by tools/release.mjs as stories/list.js's is, hashed as HOST.load hashes a
// story and run as inline script only when it is this release's: the service worker serves these files network first and
// a new one takes over at once, so a page that asks late (a headset entering VR an hour on) would otherwise run the next
// release's file against this release's shell; one of another release is refused for the page's life (HOST.live offers
// the reload). A failed fetch, or a file that ran and made no HOST.<name>, is tried again 30 s on at the earliest (so a
// room's presences do not fetch it at every message)
HOST.quietly = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
HOST.mods = (function () {
  const FILES = { occlusion: 'occlusion.js', notes: 'notes.js', perfRun: 'perfrun.js', bench: 'bench.js', engine: 'engine.js', globeLand: 'globe-land.js', takes: 'takes.js' }, M = {}, AGAIN = 30000;   // (perfRun: the performance run, v228, from developer mode or #perfrun; bench: the headset bench, v232, developer mode's #bench=on; engine: the engine in the shell, v276: HOST.load puts a story whose index entry says engine together with it; globeLand: the globe's land, parts kept out of engine.js, AWAY below)
  // (7 December 2026) Parts engine.js keeps in files of their own, by the module that holds them (tools/engine/pack.mjs's
  // AWAY, which checks this line): the globe's land, 133 KB that only the globe stories draw. HOST.loadLate fetches such a
  // file beside engine.js, not after it, only for a story whose //#use lines name one of its parts; its parts then join
  // engine.js's (join), so HOST.engine.assemble puts that story together as its build's whole program
  const AWAY = {"globeLand":["GLOBE_LAND"]};
  // (a part's name escaped, and the test of a //#use line naming it: these two lines are pack.mjs's word for word, which
  // it checks)
  const esc = n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const named = n => new RegExp('^//#use\\b[^\\n]*[ \\t]' + esc(n) + '(?=[ \\t]|$)', 'm');
  // the modules of AWAY whose parts a story's text names on a //#use line
  const away = txt => Object.keys(AWAY).filter(m => AWAY[m].some(n => named(n).test(txt)));
  // the parts of each module of AWAY that has come, added to engine.js's (HOST.engine.parts): as engine.js or such a file
  // comes, and from HOST.loadLate (a test's stand-in comes by no load)
  function join() {
    const E = HOST.engine;
    if (!E || !E.parts) return;
    for (const m of Object.keys(AWAY)) {
      const L = HOST[m];
      if (L && L.parts) for (const a of Object.keys(L.parts)) Object.assign(E.parts[a] || (E.parts[a] = {}), L.parts[a]);
    }
  }
  const MODS_FP = {"occlusion":"8a94a3e063635ffa","notes":"233e525c6b22a6df","perfRun":"bd435892ed97a663","bench":"0460490a3617b286","engine":"94b48006b2369b15","globeLand":"84e279caa44e43c0","takes":"23639dd36d0997cb"};   // (stamped by tools/release.mjs; a name it lacks, an unreleased checkout's, takes the file as it comes)
  function linked(name) {
    const m = HOST[name];
    try {
      if (name === 'notes' && m && m.link && HOST.notesLink) m.link(HOST.notesLink);
      if (name === 'takes' && m && m.link && HOST.shellLink) m.link(HOST.shellLink);
      if (name === 'engine' || AWAY[name]) join();
    } catch (e) { console.warn(FILES[name] + ' was not linked in:', e); }
    return m || null;
  }
  // (now: a file that failed is asked for again at once, not after AGAIN: HOST.loadLate's engine, as a story opens)
  function load(name, now) {
    if (!FILES[name]) return Promise.resolve(null);
    const r = M[name] || (M[name] = { p: null, done: false, failed: 0, refused: false });
    if (r.done || HOST[name]) { r.done = true; return Promise.resolve(HOST[name] || null); }   // (one already there, a test's stand-in among them: kept)
    if (r.p) return r.p;
    if (r.refused || (r.failed && !now && performance.now() - r.failed < AGAIN)) return Promise.resolve(null);
    const fp = MODS_FP[name] || '', fail = why => { r.p = null; r.failed = performance.now(); console.warn(FILES[name] + ' ' + why); return null; };
    return (r.p = (async () => {
      let txt;
      try {
        const res = await fetch(FILES[name] + (fp ? '?v=' + fp : ''));
        if (!res.ok) throw new Error(String(res.status));
        txt = await res.text();
      } catch (e) { return fail('did not load'); }
      if (HOST[name]) { r.p = null; r.done = true; return linked(name); }   // (a stand-in set meanwhile)
      if (fp && HOST.fingerprint(txt) !== fp) { r.p = null; r.refused = true; console.warn(FILES[name] + ' on the server is of another release than this page: not run (reload the page)'); return null; }
      const s = document.createElement('script');
      s.textContent = txt + '\n//# sourceURL=' + new URL(FILES[name], location.href).href;
      document.head.appendChild(s); s.remove();
      if (!HOST[name]) return fail('ran but made no HOST.' + name);
      r.p = null; r.done = true;
      return linked(name);
    })());
  }
  return {
    load, away, join,
    // did the last try fetch nothing (offline, a 404), as against a file refused as another release's?
    failed: name => !!(M[name] && M[name].failed && !M[name].refused && !M[name].done),
    // a headset session begins (HOST.session's setter) or is asked for (HOST.xr.request): what it uses
    xr: () => Promise.all([load('occlusion'), HOST.extras ? HOST.extras.xr() : null]),
    // which have come (for tests and the Debug tab)
    loaded: () => Object.keys(FILES).filter(k => M[k] && M[k].done),
  };
})();
// ---------------------------------------------------------- extras --
// Extras (the owner, 17 December 2026: "i want the planes functionality to be independent modules, like the stories they
// should be easy to remove or swap out without a lot of code changes, just removing or replacing the file should be
// enough"; the folder "extras/<name> since it can be anything not just a game"): things the shell offers beside the
// stories, each a folder of its own, extras/<key>/ (its extra.json, its scripts, sounds, tests and README; the contract:
// extras/README.md; docs/agents/shell.md, "Extras"), listed in extras/index.json by tools/packages/scan.mjs with
// fingerprints, so a change inside an extra's folder needs no new shell VERSION (sw.js keeps its files in the packages'
// cache). The spaceships were the first (extras/ships/). HOST.extras is the shell's one slot for them: it reads the index
// at the boot (a missing or bad file, or entry, means no extra, quietly), loads an extra on demand (as a headset session
// starts, or someone's is heard in a room) as HOST.mods loads its modules (fetched at <file>?v=<its fingerprint>, hashed,
// run as inline script only when it is the index's), and gives it: the two controls kept for extras (the right stick
// clicked twice, 'stick2', and A, 'a': each to the one extra that claims it; nothing without one), the one holder of the
// controllers (an extra flying, or the VR goggles' flight: its presses stopped before three.js and the shell, its ray the
// shell's, its stick no story's), a row in the headset menu, presence and quiet effects under its own key (x.<key>),
// presenter mode's stop, the Debug tab's line, the people list's words and start and stop by name (the studio's
// goggles). The shell, the engine and the studio ask only this slot, never a named extra: with extras/ empty, or an
// extra's folder gone (its entry still listed: left out, one console note), nothing is offered and nothing fails.
HOST.extras = (function () {
  const API = 1, AGAIN = 30000, KEY = /^[a-z][a-z0-9-]{1,30}$/, HEX = /^[0-9a-f]{16}$/, SCRIPT = /^[a-z0-9][a-z0-9_-]*\.js$/, CONTROLS = ['stick2', 'a'];
  // all: the index's entries; made: the extras registered here, key -> { m, api }; ld: each load; hold: the controllers'
  // holder; L: shared.js's link (HOST.extras.link); wait: a control's press waiting for its extra to come; aWas: A as last
  // seen, per controller; said: the console notes given (one an extra); logged: the hooks' throws put in the room's log;
  // gone: key -> the fingerprint of an entry whose files the server does not have (404: its folder deleted, the index
  // not scanned again), left out for this page
  const X = { all: [], read: false, fail: false, reading: null, made: {}, ld: {}, hold: null, L: null, wait: {}, aWas: new WeakMap(), said: {}, logged: new Set(), cur: '', gone: {} };
  // (a hook's throw, 'name failed: ...', also goes into the room's log, window.__collabLog, through shared.js's link: once
  // for each extra's key and hook, at most 64, so one that throws on every frame or message cannot fill its 1000 entries)
  const note = (key, why) => {
    if (X.said[key + why]) return; X.said[key + why] = true; console.warn('The extra ' + key + ' ' + why);
    const hm = /^(\w+) failed: /.exec(why), h = hm && key + ' ' + hm[1];
    if (!h || X.logged.has(h) || X.logged.size >= 64 || !X.L || typeof X.L.log !== 'function') return;
    X.logged.add(h); try { X.L.log('extra hook failed', { hook: hm[1], key, e: why.slice(hm[0].length, hm[0].length + 200) }); } catch (e) { /* never in the way */ }
  };
  const str = (v, n, d) => (typeof v === 'string' && v.trim() ? v.slice(0, n) : d);
  // an index entry as kept here, or null when it is not one (an extra for a newer slot or shell is kept, refused)
  function entry(o) {
    if (!o || typeof o !== 'object' || !KEY.test(o.key) || o.key === 'flight' || !HEX.test(o.fp) || !Number.isInteger(o.api) || !str(o.title, 60) || !SCRIPT.test(o.entry || '')) return null;
    const files = o.files && typeof o.files === 'object' && !Array.isArray(o.files) ? o.files : {};
    if (!HEX.test(files[o.entry] || '') || (o.sounds !== undefined && !(SCRIPT.test(o.sounds || '') && HEX.test(files[o.sounds] || '')))) return null;
    const me = HOST.shell, mu = o.menu && typeof o.menu === 'object' ? o.menu : null;
    const m = { key: o.key, title: str(o.title, 60), desc: str(o.desc, 600, ''), entry: o.entry, sounds: o.sounds || '', fp: o.fp, files, api: o.api,
      controls: Array.isArray(o.controls) ? o.controls.filter(c => CONTROLS.includes(c)) : [], room: o.room === true,
      menu: mu && str(mu.label, 40) ? { label: str(mu.label, 40), note: str(mu.note, 300, '') } : null };
    if (o.api > API || (Number.isInteger(o.needs) && !!me.id && o.needs > me.n)) m.refused = true;
    return m;
  }
  // read extras/index.json (again): true when the list changed. One already registered here stays as it runs
  function read() {
    if (X.reading) return X.reading;
    if (location.protocol === 'file:') return Promise.resolve(false);
    return (X.reading = (async () => {
      let j = null;
      try { const r = await fetch('extras/index.json', { cache: 'no-store' }); if (r.ok) j = await r.json(); } catch (e) { /* no extras here */ }
      X.reading = null;
      X.fail = !(j && typeof j === 'object' && Array.isArray(j.extras));
      if (X.fail && X.read) return false;   // (offline, or a failed fetch: the list as last read)
      const all = [], seen = {};
      if (!X.fail) for (const o of j.extras) { const m = entry(o); if (m && X.gone[m.key] !== m.fp && !all.some(x => x.key === m.key)) all.push(m); }
      // (a control claimed twice: the first listed keeps it, as the scan says)
      for (const m of all) m.controls = m.controls.filter(c => !seen[c] && (seen[c] = m.key));
      const was = JSON.stringify(X.all);
      X.all = all; X.read = true;
      return was !== JSON.stringify(all);
    })());
  }
  const first = read();
  const meta = key => X.all.find(m => m.key === key) || null;
  const url = (key, f) => { const m = meta(key), fp = m && m.files[f]; return 'extras/' + key + '/' + f + (fp ? '?v=' + fp : ''); };
  // the extra that claims a control ('stick2', 'a'), listed and not refused here, or ''
  const owner = c => { const m = X.all.find(x => !x.refused && x.controls.includes(c)); return m ? m.key : ''; };
  // load an extra (its sounds' file first, then its entry, which registers it): resolves to its api, or null. A file
  // that did not come, is not the one the index names (a deploy half done) or ran and registered nothing is tried
  // again AGAIN on at the earliest, with one console note. One the server does not have (404 or 410: its folder gone,
  // the index not scanned again) is left out for this page, as if not listed (an index scanned again with it brings it
  // back): one console note, no notice, nothing else
  function load(key) {
    const m = meta(key);
    if (!m || m.refused) return Promise.resolve(null);
    if (X.made[key]) return Promise.resolve(X.made[key].api);
    const r = X.ld[key] || (X.ld[key] = { p: null, failed: 0 });
    if (r.p) return r.p;
    if (r.failed && performance.now() - r.failed < AGAIN) return Promise.resolve(null);
    const fail = why => { r.p = null; r.failed = performance.now(); note(key, why); return null; };
    return (r.p = (async () => {
      for (const f of [m.sounds, m.entry].filter(Boolean)) {
        let txt;
        let st = 0;
        try { const res = await fetch(url(key, f)); st = res.status; if (!res.ok) throw new Error(String(st)); txt = await res.text(); } catch (e) {
          if (st === 404 || st === 410) { X.gone[key] = m.fp; X.all = X.all.filter(x => x !== m); }
          return fail('did not load (' + f + (st ? ', ' + st : '') + ')');
        }
        if (X.made[key]) break;   // (registered meanwhile: a test's stand-in)
        if (HOST.fingerprint(txt) !== m.files[f]) return fail('is not the one the index names (' + f + '): not run');
        const s = document.createElement('script');
        s.textContent = txt + '\n//# sourceURL=' + new URL(url(key, f), location.href).href;
        X.cur = key;   // (an entry that registers without its key is the one running now: register(factory))
        try { document.head.appendChild(s); } finally { X.cur = ''; }
        s.remove();
      }
      if (!X.made[key]) return fail('ran but did not register');
      r.p = null;
      return X.made[key].api;
    })());
  }
  // a headset session begins or is asked for (HOST.mods.xr): every listed extra, after the index
  const xr = () => first.then(() => Promise.all(X.all.filter(m => !m.refused).map(m => load(m.key))));
  // the link an extra is given (its link hook): shared.js's (now, rt, id, name, colour, member, room, roomM, code,
  // notice, log, camera, phone, changed), with send(v) for its own effects' key
  function linkFor(key) {
    const L = X.L;
    if (!L) return null;
    return Object.assign(Object.create(L), { send: v => (L.xsend ? L.xsend(key, v) : false) });
  }
  // the context an extra's factory gets (extras/README.md, "The API")
  function context(m) {
    const key = m.key;
    return {
      key, title: m.title, api: API, meta: () => Object.assign({}, m),
      url: f => url(key, String(f || '').replace(/^\.?\/+/, '')),
      hold: h => hold(key, h), release: () => release(key),
      busy: () => (X.hold && X.hold.key !== key ? X.hold.why || 'Not while something else has your controllers.' : ''),
      quietly: fn => HOST.quietly(fn),
    };
  }
  // an extra's entry file calls this: its factory runs once, with HOST.quiet set (its listeners are the shell's). Its key
  // may be left out (register(factory): the extra whose file runs now, so a copied folder needs no edit)
  function register(key, factory) {
    if (typeof key === 'function') { factory = key; key = X.cur; }
    const m = meta(key);
    if (!m || m.refused || typeof factory !== 'function') { note(key, 'registered but the index does not list it here'); return null; }
    if (X.made[key]) return X.made[key].api;
    let api = null;
    try { api = HOST.quietly(() => factory(context(m))); } catch (e) { console.warn('The extra ' + key + ' did not start:', e); return null; }
    if (!api || typeof api !== 'object') { note(key, 'gave the shell nothing'); return null; }
    X.made[key] = { m, api };
    if (X.L && typeof api.link === 'function') try { api.link(linkFor(key)); } catch (e) { console.warn('The extra ' + key + ' was not linked in:', e); }
    return api;
  }
  // each extra here, in the index's order
  const each = fn => { for (const m of X.all) { const E = X.made[m.key]; if (E) fn(E.api, m); } };
  // (a hook of one, its throw noted once and never in the way; nothing made a call: the frame's hooks go through it)
  const NONE = [], call = (api, name, args, key) => { if (typeof api[name] !== 'function') return undefined; try { return api[name].apply(api, args || NONE); } catch (e) { note(key, name + ' failed: ' + (e && e.message)); return undefined; } };
  const runs = key => { const E = X.made[key]; return !!(E && call(E.api, 'running', NONE, key)); };
  // ---- the controllers' holder: one at a time (an extra flying, the flight's goggles). h: { claims(src, kind), steers(src),
  // why (said to an extra that asks while this one holds them), let(by) (another took them, or the shell stops it) }
  function hold(key, h) {
    const was = X.hold;
    X.hold = Object.assign({}, h || {}, { key });
    if (was && was.key !== key && typeof was.let === 'function') try { was.let(key); } catch (e) { /* never in the way */ }
    return true;
  }
  function release(key) { if (X.hold && X.hold.key === key) X.hold = null; }
  const claims = (src, kind) => { const H = X.hold; try { return !!(H && src && typeof H.claims === 'function' && H.claims(src, kind)); } catch (e) { return false; } };
  const steers = src => { const H = X.hold; try { return !!(H && src && (typeof H.steers === 'function' ? H.steers(src) : claims(src))); } catch (e) { return false; } };
  // a gamepad's thumbstick: xr-standard's axes 2 and 3, a pad with only two its 0 and 1; missing or not finite, 0
  function axes(gp) {
    const a = gp && gp.axes;
    if (!a || !a.length) return [0, 0];
    const i = a.length >= 4 ? 2 : 0, f = v => (Number.isFinite(v) ? v : 0);
    return [f(a[i]), f(a[i + 1])];
  }
  // ---- the two controls: a press goes to the extra that claims it (fetched first if it is not here: the press answered
  // as it comes, if the session still runs; presses meanwhile are that one press; one that cannot come says so, unless
  // its files are gone from the server: then nothing). In presenter mode a headset that is not the presenter starts
  // nothing (one running may stop). A ('a') is pressed for many things and an extra may want it only while it runs (the
  // spaceship's boost): its press is quiet (no notice, no log line, no menu redraw) unless the extra's input says it
  // acted (returns true)
  function press(control, why) {
    const key = owner(control), m = key && meta(key);
    if (!m) return false;
    const L = X.L, quiet = control === 'a';
    if (L && L.pres && L.pres() && !runs(key)) { if (!quiet && L.presSay) L.presSay(); return true; }
    if (!X.made[key]) {
      if (X.wait[key]) return true;
      const s = HOST.session;
      X.wait[key] = true;
      load(key).then(api => {
        X.wait[key] = false;
        if (!(HOST.session === s && s)) return;
        if (api) press(control, why);
        else if (!quiet && X.gone[key] !== m.fp && L && L.notice) L.notice(m.title, m.title + ' did not load: check the connection, or reload the page.', 3500);
      });
      return true;
    }
    const r = call(X.made[key].api, 'input', [control, why || ''], key);
    if (quiet && r !== true) return true;
    if (L && L.log) L.log('extra ' + control, { key, by: why || '' });
    if (L && L.changed) L.changed();
    return true;
  }
  // A (the right controller's buttons[4]) pressed, once a frame: its rising edge to the extra that claims it (a button
  // held as its controller appears counts nothing), never while another holds the controllers
  function aStep(s) {
    const key = owner('a');
    if (!key) return;
    let list = null;
    try { list = s && s.inputSources; } catch (e) { /* gone */ }
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      const x = list[i], b = x && !x.hand && x.handedness === 'right' && x.gamepad && x.gamepad.buttons;
      if (!b) continue;
      const on = !!(b[4] && b[4].pressed), was = X.aWas.get(x);
      X.aWas.set(x, on);
      if (on && was === false && !(X.hold && X.hold.key !== key)) press('a', 'button');
    }
  }
  // a headset session begins or ends (HOST.session set): each extra here hears it (its session hook)
  if (HOST.xr && HOST.xr.watch) { const w0 = HOST.xr.watch; HOST.xr.watch = function (v) { each((api, m) => call(api, 'session', [v], m.key)); return w0.apply(this, arguments); }; }
  return {
    api: API, read, ready: ms => Promise.race([first.catch(() => false), new Promise(r => setTimeout(r, ms))]),
    // the listed extras (a copy each), one's entry, the api of one registered here (null: not here)
    list: () => X.all.map(m => Object.assign({}, m)), meta: key => { const m = meta(key); return m ? Object.assign({}, m) : null; },
    get: key => (X.made[key] ? X.made[key].api : null),
    load, xr, register, url, owner, press,
    loaded: () => Object.keys(X.made),
    // the holder of the controllers (its key, '' none), and what it claims: a source's presses (kind 'select' or
    // 'squeeze', or any), its ray and stick (HOST.inputsGuard, shared.js's ray and sticks, the engine, the studio)
    hold, release, holder: () => (X.hold ? X.hold.key : ''), claims, steers, axes,
    // the extra running here (flying), '' none
    running: () => { for (let i = 0; i < X.all.length; i++) { const k = X.all[i].key; if (X.made[k] && runs(k)) return k; } return ''; },
    // start or stop one by name (the studio's goggles: '' it started, else why not, said as a notice); stop every one
    // that runs (presenter mode)
    start(key, why) {
      const m = meta(key), L = X.L, say = (t, x) => { if (L && L.notice) L.notice(t, x, 4000); return x; };
      if (!m) return say('Not on this device', 'This headset has no extra called ' + key + '.');
      if (m.refused) return say(m.title, m.title + ' needs a newer version of the app.');
      if (L && L.pres && L.pres()) { if (L.presSay) L.presSay(); return 'presenter'; }
      if (!X.made[key]) { load(key).then(api => { if (api) HOST.extras.start(key, why); else if (X.gone[key] === m.fp) say('Not on this device', 'This headset has no extra called ' + key + '.'); else say(m.title, m.title + ' did not load: check the connection, or reload the page.'); }); return ''; }
      const r = call(X.made[key].api, 'start', [why || ''], key);
      if (L && L.changed) L.changed();
      return typeof r === 'string' ? r : '';
    },
    stop(why) { each((api, m) => { if (runs(m.key)) call(api, 'stop', [why || ''], m.key); }); },
    // once a frame of a headset session (index.html's moving with the sticks, with the frame dressed), before any callback draws
    frame(s, t, f) {
      aStep(s);
      for (let i = 0; i < X.all.length; i++) {
        const E = X.made[X.all[i].key];
        if (E && typeof E.api.frame === 'function') try { E.api.frame(s, t, f); } catch (e) { note(E.m.key, 'frame failed: ' + (e && e.message)); }
      }
    },
    // before a story is disposed (HOST.teardown) and as the shell's Stories screen ends (home.js): their objects out of its scene
    detach() { each((api, m) => call(api, 'detach', [], m.key)); },
    // this headset's presence: { <key>: what each puts in it } (shared.js's x), or null
    out() { let o = null; each((api, m) => { if (!m.room) return; const v = call(api, 'out', [], m.key); if (v != null) (o || (o = {}))[m.key] = v; }); return o; },
    // someone's presence (x: their extras', or none: each extra hears undefined, landed) and an effect on x.<key>; an extra
    // heard but not here is fetched (their presences come again; an effect then is stale, not kept)
    presIn(id, x, ts) {
      const v = x && typeof x === 'object' && !Array.isArray(x) ? x : null;
      for (const m of X.all) {
        if (!m.room) continue;
        const E = X.made[m.key];
        if (E) call(E.api, 'presIn', [id, v ? v[m.key] : undefined, ts], m.key);
        else if (v && v[m.key] !== undefined && !m.refused) load(m.key);
      }
    },
    fxIn(key, v, by) {
      const m = meta(key);
      if (!m || !m.room || !by) return;
      if (X.made[key]) call(X.made[key].api, 'fxIn', [v, by], key); else if (!m.refused) load(key);
    },
    // the headset menu's rows (Settings): { key, label, on, note, why } for each extra here with a menu entry; act(key)
    // its press (the menu's row)
    rows() {
      const out = [], L = X.L;
      each((api, m) => {
        if (!m.menu) return;
        const w = call(api, 'menu', [], m.key) || {}, on = !!w.on, pres = !on && !!(L && L.pres && L.pres());
        const why = on ? '' : pres ? 'Not while presenter mode is on: only the presenter acts in the scene.' : str(call(api, 'whyNot', [], m.key), 300, '');
        out.push({ key: m.key, label: str(w.label, 60, m.menu.label), on, note: str(w.note, 300, m.menu.note), why });
      });
      return out;
    },
    act(key, why) {
      const E = X.made[key], L = X.L;
      if (!E) return false;
      if (L && L.pres && L.pres() && !runs(key)) { if (L.presSay) L.presSay(); return true; }
      call(E.api, 'toggle', [why || 'menu'], key);
      if (L && L.changed) L.changed();
      return true;
    },
    // the Debug tab's lines, the Shared dialog's people list (what each extra says of someone), the menu's signature part
    lines: () => { const out = []; each((api, m) => { const l = call(api, 'line', [], m.key); if (typeof l === 'string' && l) out.push(m.title + ': ' + l); }); return out; },
    person: id => { const out = []; each((api, m) => { const p = call(api, 'person', [id], m.key); if (typeof p === 'string' && p) out.push(p); }); return out.join(' · '); },
    sig: () => Object.keys(X.made).join(',') + '|' + (X.hold ? X.hold.key : ''),
    // shared.js links itself in at its end (its link: xsend, pres, presSay besides the shell link's own)
    link(L) { X.L = L || null; each((api, m) => { if (typeof api.link === 'function') call(api, 'link', [linkFor(m.key)], m.key); }); },
    state: () => ({ read: X.read, fail: X.fail, list: X.all.map(m => m.key), loaded: Object.keys(X.made), holder: X.hold ? X.hold.key : '', said: Object.keys(X.said), gone: Object.keys(X.gone) }),   // (for tests)
  };
})();
HOST.pkgUrl = function (key, file) {
  const m = this.packages.get(key), f = String(file || '').replace(/^\.?\/+/, ''), fp = m && m.files[f];
  return 'packages/' + key + '/' + f + (fp ? '?v=' + fp : '');
};
// The low-poly miniatures (tools/packages/SPEC.md, "Miniatures"): the shell's own in lowpoly.js (built by
// tools/lowpoly/build.mjs: the studio's and the shell's circles' icons), a story package's in its own
// file (story.json's minis, packages/<key>/minis.js), each loaded once, when a miniature in it is first asked for (a
// station's icon), never with the story's main.js. Their load listeners are the shell's (added
// with HOST.quiet set: a story change removes the listeners a story adds), so they survive a change of story. Each
// resolves to LOWPOLY_MODELS (the global every file adds to); a failed load is asked again next time.
// HOST.lowpoly(): lowpoly.js; HOST.lowpoly('<key>.<set>' or '<key>'): the file that holds it (a listed package's own;
// lowpoly.js for the shell's; for a key this device does not list, packages/<key>/minis.js on the chance it is there: a
// station's icon of a story not on this device); HOST.lowpoly('*'): lowpoly.js and every listed package's (not the
// hidden ones), each failure soft.
HOST.lowpoly = function (name) {
  const L = this.lowpolyL || (this.lowpolyL = new Map());
  const load = url => {
    if (L.has(url)) return L.get(url);
    const p = new Promise((res, rej) => {
      const s = document.createElement('script'), q = this.quiet;
      s.src = url;
      this.quiet = true;
      try {
        s.addEventListener('load', () => (self.LOWPOLY_MODELS ? res(self.LOWPOLY_MODELS) : rej(new Error(url + ' registered no miniatures'))));
        s.addEventListener('error', () => { s.remove(); rej(new Error('Could not load the miniatures (' + url + ')')); });
      } finally { this.quiet = q; }
      document.head.appendChild(s);
    });
    L.set(url, p);
    p.catch(() => { if (L.get(url) === p) L.delete(url); });
    return p;
  };
  if (name === '*') {
    const soft = p => p.catch(e => console.warn(e && e.message));
    return (this.packages ? this.packages.ready(5000) : Promise.resolve()).then(() => Promise.all([soft(load('lowpoly.js'))].concat(this.packages ? this.packages.all()
      .filter(m => m.minis && m.list !== 'hidden').map(m => soft(load(this.pkgUrl(m.key, m.minis)))) : [])))
      .then(() => { const M = self.LOWPOLY_MODELS; if (!M || !Object.keys(M).length) throw new Error('Could not load the miniatures'); return M; });
  }
  const url = this.lowpolyUrl(name);
  return url ? load(url) : Promise.reject(new Error('No miniatures for ' + name));
};
// the file a miniature's name points to ('' none: a listed package without miniatures)
HOST.lowpolyUrl = function (name) {
  const k = String(name || '').split('.')[0];
  if (!k || ['studio', 'all'].includes(k) || (self.STORY_EXTRA || []).some(m => m && m.key === k)) return 'lowpoly.js';
  const m = this.packages && this.packages.get(k);
  if (m) return m.minis ? this.pkgUrl(k, m.minis) : '';
  return /^[a-z][a-z0-9-]{1,30}$/.test(k) ? 'packages/' + k + '/minis.js' : '';
};
// ---------------------------------------------------------------- loading --
// A story builds in steps (its LOAD queue, each step a task of its own) and reports each one with
// HOST.progress(done, total, label): the page shows a thin bar in the story's colour and the step under its loading
// line. In a headset the old story's scene is gone while the next one builds, so the shell draws a loading scene of its
// own (the frame loop HOST.teardown gives the renderer): a card with the story's name and a bar in its colour, 1.2 m in
// front of you and a little below your eyes, easing with your head (until v102 also a ring at the left wrist, where the
// menu's clock sat: the owner, 1 November 2026, "watch can be totally hidden now"). It shows only once a load has taken 0.4 s, fades out over
// the new story's first frames (drawn over them, HOST.loading.wrap) and lives in a scene of its own, never in a story's,
// made once with HOST.quiet set. It is placed in the renderer's reference space (where three.js puts the camera); in AR
// the room shows through. The headset draws it between the story's steps, so a step must not run long.
HOST.loading = (() => {
  const L = { meta: null, done: 0, total: 0, label: '', on: false, ran: false, fade: false, t0: 0, last: 0, a: 0, placed: false, sc: null, cam: null, card: null, sig: '', scam: null };
  const el = id => document.getElementById(id), FONT = (px, w) => `${w || 400} ${px}px B612, "Segoe UI", Arial, sans-serif`;
  const head = new THREE.Vector3(), hq = new THREE.Quaternion(), to = new THREE.Vector3(), fw = new THREE.Vector3();
  // the page: the bar and the step under the story's loading line, changed at most every 150 ms and only where they
  // change (each change costs the page a frame, which a slow device composites in software while the story builds)
  const P = { at: 0, t: 0 };
  function page(now) {
    const t = performance.now();
    if (!now && t - P.at < 150) { if (!P.t) P.t = setTimeout(() => { P.t = 0; page(true); }, 150 - (t - P.at)); return; }
    P.at = t; clearTimeout(P.t); P.t = 0;
    const f = L.total ? Math.max(0, Math.min(1, L.done / L.total)) : 0, bar = el('ldBar'), step = L.total && L.done < L.total ? L.label : '';
    const set = (o, k, v) => { if (o[k] !== v) o[k] = v; };
    set(bar.style, 'visibility', L.total ? 'visible' : 'hidden');
    set(bar.firstElementChild.style, 'transform', `scaleX(${f.toFixed(3)})`);
    if (bar.getAttribute('aria-valuenow') !== String(Math.round(100 * f))) bar.setAttribute('aria-valuenow', String(Math.round(100 * f)));
    set(el('ldStep'), 'textContent', step);
  }
  const col = () => (L.meta && L.meta.col) || '#46d9ff';
  function make() {
    if (L.sc) return;
    const q = HOST.quiet;
    HOST.quiet = true;
    try {
      L.sc = new THREE.Scene(); L.cam = new THREE.PerspectiveCamera(70, 1, 0.05, 100);
      const card = (w, cw, ch) => {
        const cv = document.createElement('canvas'), tex = new THREE.CanvasTexture(cv);
        cv.width = cw; cv.height = ch;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * ch / cw), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
        m.renderOrder = 1000; m.frustumCulled = false; m.visible = false;
        L.sc.add(m);
        return { cv, ctx: cv.getContext('2d'), tex, m };
      };
      L.card = card(0.5, 768, 232);
    } finally { HOST.quiet = q; }
  }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function draw() {
    const f = L.total ? Math.max(0, Math.min(1, L.done / L.total)) : 0, m = L.meta || {}, sig = [m.key, f.toFixed(3), L.label].join('|');
    if (sig === L.sig) return;
    L.sig = sig;
    let c = L.card.ctx;
    const W = L.card.cv.width, H = L.card.cv.height, C = col();
    c.clearRect(0, 0, W, H);
    rr(c, 4, 4, W - 8, H - 8, 28); c.fillStyle = 'rgba(8,15,28,0.92)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = C; c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1;
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = FONT(24, 700); c.fillStyle = C; c.fillText(String(m.kick || '').toUpperCase(), 40, 56);
    const title = m.title || 'Loading';
    let px = 52;
    c.font = FONT(px, 700);
    while (px > 30 && c.measureText(title).width > W - 80) { px -= 2; c.font = FONT(px, 700); }
    c.fillStyle = '#e8f1ff'; c.fillText(title, 40, 116);
    rr(c, 40, 146, W - 80, 12, 6); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
    if (f > 0) { rr(c, 40, 146, Math.max(12, (W - 80) * f), 12, 6); c.fillStyle = C; c.fill(); }
    c.font = FONT(24); c.fillStyle = '#9fb0c8'; c.fillText(L.label || (m.loading || 'Loading'), 40, 198);
    L.card.tex.needsUpdate = true;
  }
  // this frame: the card in front of your head (eased), turned to your eyes; fading in after 0.4 s, or out (fading)
  function place(f, fading) {
    const r = HOST.renderer, ref = r && r.xr.getReferenceSpace(), now = performance.now(), dt = Math.min(0.1, (now - (L.last || now)) / 1000);
    L.last = now;
    const want = !fading && now - L.t0 > 400 ? 1 : 0;
    L.a += (want - L.a) * (1 - Math.exp(-dt * (want ? 6 : 10)));
    if (L.a < 0.01 && !want) L.a = 0;
    let vp = null;
    try { vp = ref && f.getViewerPose(ref); } catch (e) { /* not this frame */ }
    if (!vp || L.a <= 0) { L.card.m.visible = false; return; }
    draw();
    const p = vp.transform.position, o = vp.transform.orientation;
    head.set(p.x, p.y, p.z); hq.set(o.x, o.y, o.z, o.w);
    fw.set(0, 0, -1).applyQuaternion(hq); fw.y = 0;
    if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1);
    to.copy(head).addScaledVector(fw.normalize(), 1.2); to.y -= 0.15;
    if (!L.placed) { L.card.m.position.copy(to); L.placed = true; } else L.card.m.position.lerp(to, 1 - Math.exp(-dt * 3));
    L.card.m.lookAt(head);
    L.card.m.material.opacity = L.a; L.card.m.visible = true;
  }
  // the frame loop while a story builds in a headset
  function loop(t, f) {
    const r = HOST.renderer;
    if (!r || !r.xr.isPresenting || !f) return;
    place(f, false);
    r.render(L.sc, L.cam);
    if (HOST.xr.sharpStep) try { HOST.xr.sharpStep(f, true); } catch (e) { /* never in the way */ }   // (no story panel while it builds: Sharp text's layers out of sight)
  }
  // over a new story's first frames: the card fading out (drawn after the story, with its camera's near and
  // far, so the session's depth range is not changed back and forth)
  function over(f) {
    const r = HOST.renderer;
    if (!L.fade || !f) return;
    if (!r || !r.xr.isPresenting || !L.scam) { L.fade = false; L.card.m.visible = false; return; }
    place(f, true);
    if (L.a <= 0) { L.fade = false; return; }
    L.cam.near = L.scam.near; L.cam.far = L.scam.far;
    const ac = r.autoClear;
    r.autoClear = false;
    try { r.render(L.sc, L.cam); } finally { r.autoClear = ac; }
  }
  return {
    get meta() { return L.meta; }, set meta(m) { L.meta = m; },
    // the story on show has given its frame loop (it is built)
    get ran() { return L.ran; },
    // a load asked for (HOST.start): the page's loading line, its bar reset
    begin(meta) {
      L.meta = meta; L.done = L.total = 0; L.label = '';
      el('ldLine').textContent = meta.loading; el('ldBar').firstElementChild.style.background = col();
      page(true); el('loading').classList.remove('gone');
    },
    fail(msg) { L.total = 0; el('ldLine').textContent = msg; page(true); },
    progress(done, total, label) { L.done = +done || 0; L.total = +total || 0; L.label = label ? String(label) : ''; page(!L.done || L.done >= L.total); },
    // HOST.teardown: the frame loop while the next story builds (in a headset), or none
    start(xr) {
      L.done = L.total = 0; L.label = ''; L.ran = false; L.fade = false; L.on = !!xr; L.t0 = performance.now(); L.last = 0; L.a = 0; L.placed = false; L.sig = '';
      page(true);
      if (!xr) return null;
      make();
      return loop;
    },
    // a frame loop given to the renderer: a story's own while the loading scene shows gets the fade drawn after it
    wrap(fn) {
      if (!fn || fn === loop) return fn;
      // (v268: the shell's own frame loop, HOST.home's bare Stories screen, marked fn.shell: the frame wrappers below, then
      // nothing of a story's: no chime, L.ran stays false (HOST.loading.built() means a story is built), no fade over it)
      const shell = !!fn.shell;
      if (HOST.xr && HOST.xr.layerStep) fn = (inner => function (t, f) { try { return inner(t, f); } finally { if (f) try { HOST.xr.layerStep(); } catch (e) { /* never in the way */ } } })(fn);   // (this headset's fixed foveation, after the story's frame: v136)
      if (HOST.xr && HOST.xr.sharpStep) fn = (inner => function (t, f) { try { return inner(t, f); } finally { if (f) try { HOST.xr.sharpStep(f); } catch (e) { /* never in the way */ } } })(fn);   // (Sharp text's layers placed and written, after the story's frame: v174)
      // (in AR the real world's depth and room, fetched for the frame before the story draws: occlusion.js; bound late, as
      // the file may come after the story's loop is given: v226)
      fn = (inner => { let O = null, W = null; return function (t, f) { const o = HOST.occlusion; if (o !== O) { O = o; W = o && o.wrap ? o.wrap(inner) : null; } return W ? W(t, f) : inner(t, f); }; })(fn);
      if (HOST.perf) fn = HOST.perf.wrap(fn);   // (the story's own frame counted for the frame-rate read-out, the fade after it not)
      if (HOST.inputsGuard) fn = HOST.inputsGuard.wrap(fn);   // (controllers a browser replaced without telling three.js, or whose presses it stopped passing on: mended, before the story's frame)
      fn = (inner => function (t, f) { try { return inner(t, f); } finally { const N = HOST.notes, P = HOST.perfRun; if (N && N.frame) try { N.frame(t, f); } catch (e) { /* never in the way */ } if (P && P.frame) try { P.frame(t, f); } catch (e) { /* never in the way */ } } })(fn);   // (and the performance run's measures, perfrun.js, bound late likewise)   // (bound late, notes.js coming with developer mode: the developer notebook's pictures, read back right after the story's frame, only when one is wanted: notes.js)
      if (shell) return fn;
      if (!L.ran && HOST.sfx) try { HOST.sfx.ready(); } catch (e) { /* no chime */ }   // (the story is built: a soft chime, if sound effects are on)
      L.ran = true;
      if (!L.on) return fn;
      L.on = false;
      try { L.scam = HOST.cur && HOST.cur.peek('GL.camera'); } catch (e) { L.scam = null; }
      if (L.a <= 0 || !L.scam) return fn;
      L.fade = true;
      return (t, f) => { fn(t, f); over(f); };
    },
    // whether the story on show is built (its frame loop given): HOST.arrange lays a copy over it from then on
    built: () => L.ran,
    // for tests and pictures: what shows now, and the scene itself
    state: () => ({ on: L.on, fade: L.fade, a: L.a, since: performance.now() - L.t0, done: L.done, total: L.total, label: L.label,
      card: !!(L.card && L.card.m.visible), cardAt: L.card ? L.card.m.position.toArray() : null }),
    parts: () => ({ scene: L.sc, cam: L.cam, card: L.card && L.card.m }),
  };
})();
HOST.progress = (done, total, label) => HOST.loading.progress(done, total, label);
// The story's frame, measured for the frame-rate read-out (HOST.xr.fps, drawn by shared.js) while it is on and a headset
// session runs, else untouched: the renderer's counts over the whole of the story's frame function (three.js resets them
// on each render call: autoReset is off for the frame, so a story that renders twice counts both; in a headset one call
// draws both eyes), with the shell's things in the story's scene (rings, icons, the menu, the read-out itself), and how
// long the function took (the frame's code: scripts and handing the drawing to the GPU, not the GPU's own time). Each
// second's means, as stats() ({ tri, calls, js: ms, n: frames, at }); the loading scene's frames are never counted
// Controllers after standby (v124; the owner, 8 November 2026: "sometimes after sleep the controllers cannot click on
// buttons and one has to open the quest menu and close it again and then they work"; again, 10 November 2026: "Sometimes
// the right controller cannot click after standby and only going quest menu and back lets it click again"). Two ways a
// controller's presses can stop reaching the stories, both mended here, each frame of a headset session before the
// story's frame (HOST.loading.wrap, outermost):
// - Replaced without a word. three.js r128 moves its controllers every frame by index from session.inputSources, but
//   hands a select or squeeze to a controller only through a map it fills on inputsourceschange: a source the browser
//   replaces without that event (as a Quest may after waking) keeps its ray and loses its presses until the next real
//   event (opening and closing the system menu sends one). So the sources are compared with those last seen with the
//   event, and a change nobody announced is announced to three.js by a synthetic inputsourceschange (what went and what
//   came, or nothing but the new order): its handler maps every source to its controller again, and the stories hear
//   'disconnected' and 'connected' as for a real one. v124 did so only from the session going hidden until a minute after
//   it was visible again, because the tests' pretend headsets swapped their sources by hand; but a controller sleeps and
//   wakes on its own (the right one picked up minutes later), so since v130 it is any time of the session, once the
//   change has stood a whole frame unannounced (a browser that fires its own event after the frame's callbacks gets that
//   frame). Logged (inputs replaced).
// - Pressed and not heard (v130). A tracked controller (a gamepad, not a hand) whose trigger (buttons[0]) or grip
//   (buttons[1]) goes down with no selectstart (squeezestart) from the session for it within G.ms is a missed press:
//   logged with what may explain it (press missed: the hand, whether the source came by a real event, one announced here
//   or the session's start, seconds since waking, the session's visibility, its profiles, whether three.js maps it, the
//   real presses seen for a source three.js does not map), and that source is armed: its presses are then turned into a
//   synthetic selectstart as it goes down and select and selectend as it comes up (plain events with inputSource and
//   frame, as three.js reads them, marked synthetic), which reach the story's controller as a real press does, and
//   through it the shell's menu (the story's press on a 'shell' hover is HOST.collab.press); the shell's own session
//   listeners hear them too. The first real selectstart from it disarms it (press back). Never two clicks for one press
//   (the owner would rather lose one): a real selectstart that comes while a synthetic press is under way is stopped
//   before three.js hears it, and the session's own end of that press ends it in place of a synthetic one; and once a
//   synthetic end was given, that press's own events coming late (within G.late: a select or selectend with no real
//   press open, or a selectstart while the button is up, and then its select and selectend) are stopped too. That is why
//   the guard's listeners are added as HOST.session is set (HOST.xr.watch, wrapped below), which every story does before
//   it hands the session to three.js: at a session (not a node) listeners run in the order they were added, capture or
//   not, so these run first. A real press whose source three.js does not map reaches no controller, so it does not count
//   as heard. Only while the session is visible; tracked hands untouched. The sound's unlock hears a synthetic select
//   too, but goes by navigator.userActivation, which a synthetic event never sets
HOST.inputsGuard = (function () {
  const KIND = [['select', 0, 'selectstart', 'select', 'selectend'], ['squeeze', 1, 'squeezestart', 'squeeze', 'squeezeend']];
  const G = { s: null, seen: [], pend: null, known: new Set(), src: new Map(), watched: new WeakSet(), frames: 0, fixes: 0, hidden: false, visAt: 0, missed: 0, synth: 0, stray: 0, strayAt: 0, ms: 300, late: 250, stopped: 0,
    claim: null, claimed: 0 };
  // a source the shell has claimed for itself (the controllers' holder's, HOST.extras: an extra's right controller while
  // it flies, the VR goggles' flight): its presses reach neither three.js (the story) nor the shell's other listeners;
  // nothing is given again for it. kind ('select' or 'squeeze'): a claim may take one button of a controller alone (v203:
  // the VR goggles' left grip, a throttle; flight.js)
  const claimed = (x, kind) => { try { return !!(G.claim && x && G.claim(x, kind)); } catch (e) { return false; } };
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const log = (ev, o) => { try { if (HOST.collab && HOST.collab.log) HOST.collab.log(ev, o); } catch (e) { /* no log */ } };
  const pad = x => !!(x && !x.hand && x.targetRayMode === 'tracked-pointer' && x.gamepad && x.gamepad.buttons);
  const ago = t => (t ? Math.round((performance.now() - t) / 100) / 10 : null);
  const held = (x, i) => { try { const b = x.gamepad.buttons[KIND[i][1]]; return !!(b && b.pressed); } catch (e) { return false; } };
  // each tracked controller's two buttons: down as last seen, when it went down (at), the two samples before (t1, t2) and
  // the one an event must come after to be this press's (edge), when the session last said it went down (ev), waiting to
  // hear of it (wait), armed, a synthetic press under way (syn: 1 ours to end, 2 ended by the session's own), presses
  // given since it was armed (n), when a synthetic end was given (late), a real press open at three.js (real: its start
  // passed, or stopped for ours), a late press being stopped (swal: its start stopped, its end to come)
  function stateOf(x, born) {
    let S = G.src.get(x);
    if (!S) G.src.set(x, S = { born, k: KIND.map(() => ({ down: false, at: 0, t1: 0, t2: 0, edge: 0, ev: 0, wait: false, armed: false, syn: 0, n: 0, late: 0, real: false, swal: false, pass: false })) });
    return S;
  }
  // a real event's source as tracked here: the very source, or one three.js still maps (an older object of the same
  // controller) standing for the source of that hand in the list now; null for one three.js does not map (it reaches nobody)
  function heardFor(s, x) {
    if (!x || !G.known.has(x)) return null;
    if (G.src.has(x)) return G.src.get(x);
    if (x.hand) return null;   // (a tracked hand's pinch never stands for the controller of that hand)
    let y = null;
    try { y = Array.from(s.inputSources || []).find(z => pad(z) && z.handedness === x.handedness); } catch (e) { /* gone */ }
    return y ? stateOf(y, 'event') : null;
  }
  function fire(s, type, x, f) {
    const e = new Event(type);
    try { Object.defineProperties(e, { inputSource: { value: x }, frame: { value: f }, synthetic: { value: true } }); s.dispatchEvent(e); return true; }
    catch (er) { console.warn('a press given again:', er); return false; }
  }
  function disarm(x, S, i, why) {
    const K = S.k[i];
    if (!K.armed) return;
    K.armed = false;
    log('press back', { hand: x.handedness || '', kind: KIND[i][0], given: K.n, why });
    K.n = 0;
  }
  // a session (as HOST.session is set, or else at its first frame): its listeners, before three.js's
  function begin(s) {
    if (G.s === s) return;
    let now = [];
    try { now = Array.from(s.inputSources || []); } catch (e) { /* gone */ }
    Object.assign(G, { s, seen: now, pend: null, hidden: false, visAt: 0, frames: 0, known: new Set(now) });
    G.src.clear();
    for (const x of now) stateOf(x, 'start');
    if (!G.watched.has(s)) { G.watched.add(s); listen(s); }
  }
  function listen(s) {
    const q = HOST.quiet;
    HOST.quiet = true;   // (the shell's own: a story change must not take them)
    try {
      s.addEventListener('inputsourceschange', e => {
        if (G.s !== s) return;
        let now = [];
        try { now = Array.from(s.inputSources || []); } catch (er) { /* gone */ }
        for (const x of now) G.known.add(x);   // (three.js's handler, after this one, maps them all)
        for (const x of (e && e.removed) || []) { G.known.delete(x); G.src.delete(x); }
        if (e && e.synthetic) return;
        G.seen = now; G.pend = null;
        for (const x of (e && e.added) || []) stateOf(x, 'event');
      });
      s.addEventListener('visibilitychange', () => {
        if (G.s !== s) return;
        if (s.visibilityState === 'hidden') G.hidden = true;
        else if (s.visibilityState === 'visible' && G.hidden) { G.hidden = false; G.visAt = performance.now(); }
      });
      // the session's own presses (added before three.js's and the shell's, so heard first)
      for (const [, i, start, mid, end] of KIND) {
        for (const type of [start, mid, end]) s.addEventListener(type, e => {
          if (!e || G.s !== s) return;
          // (claimed: heard here as ever, so its presses never count as missed, then stopped; but a press whose start
          // reached three.js and the shell before the claim (the trigger or grip that launched an extra's ship) gets its end
          // through, or the story's controller would stay pressed or holding)
          const mine = claimed(e.inputSource, KIND[i][0]), n0 = G.stopped;
          if (!e.synthetic) heard(e, type, i, start, end);
          const S = heardFor(s, e.inputSource), K = S && S.k[i];
          if (K && type === start) { if (G.stopped === n0) K.pass = !mine; else if (K.syn !== 2) K.pass = false; }   // (stopped as a second start of a given press: that one passed)
          else if (K && K.pass) { if (type === end) K.pass = false; if (mine) return; }
          if (mine && e.stopImmediatePropagation) { G.claimed++; e.stopImmediatePropagation(); }
        }, true);
      }
    } finally { HOST.quiet = q; }
  }
  // the session's own press (not one given here): what it says of that source's press
  function heard(e, type, i, start, end) {
    const s = G.s;
    const S = heardFor(s, e.inputSource), x = e.inputSource;
    if (!S) {
      if (x && type === start && G.frames) {   // (once its frames come through the guard: a pretend session in the tests has none)
        G.stray++;
        if (performance.now() - G.strayAt > 5000) { G.strayAt = performance.now(); log('press for an unknown source', { hand: x.handedness || '', kind: KIND[i][0], n: G.stray }); }
      }
      return;
    }
    const K = S.k[i], t = performance.now(), stop = () => { G.stopped++; if (e.stopImmediatePropagation) e.stopImmediatePropagation(); };
    // (a press given and ended here already whose own events come only now: no real press open at three.js, and a
    // synthetic end given within G.late or its late start stopped)
    const late = !K.syn && !K.real && (K.swal || (K.late && t - K.late < G.late));
    if (type === start) {
      K.ev = t;
      if (K.syn === 1) { K.syn = 2; K.real = true; stop(); }   // (that press was given already: not twice)
      else if (late && !held(x, i)) { K.swal = true; stop(); }   // (that press given and ended already: its start late)
      else { K.real = true; K.swal = false; }
      disarm(x, S, i, 'heard');
    } else {
      if (K.syn === 1) { K.syn = 2; disarm(x, S, i, 'heard'); }   // (the session ends that press: ours is not sent)
      else if (late) stop();   // (its end given already: not twice)
      if (type === end) { if (late) K.late = 0; K.real = false; K.swal = false; }
    }
  }
  function announce(s, now) {
    const added = now.filter(x => !G.seen.includes(x)), removed = G.seen.filter(x => !now.includes(x));
    G.seen = now; G.pend = null;
    G.fixes++;
    for (const x of added) stateOf(x).born = 'announced';
    let e;
    try { e = new XRInputSourcesChangeEvent('inputsourceschange', { session: s, added, removed }); } catch (er) { e = new Event('inputsourceschange'); e.added = added; e.removed = removed; e.session = s; }
    try { Object.defineProperty(e, 'synthetic', { value: true }); } catch (er) { /* frozen */ }
    log('inputs replaced', { added: added.length, removed: removed.length, n: now.length, vis: s.visibilityState, woke: ago(G.visAt) });
    try { s.dispatchEvent(e); } catch (er) { console.warn('announcing the controllers again:', er); }
  }
  function step(f) {
    const s = HOST.session;
    if (!s) { if (G.s) { Object.assign(G, { s: null, seen: [], pend: null, hidden: false, visAt: 0 }); G.known.clear(); G.src.clear(); } return; }
    let now;
    try {
      // (by index, and the array made only when the sources changed: nothing is allocated in a quiet frame)
      const L = s.inputSources || [];
      let eq = s === G.s && L.length === G.seen.length;
      for (let i = 0; eq && i < L.length; i++) if (L[i] !== G.seen[i]) eq = false;
      now = eq ? G.seen : Array.from(L);
    } catch (e) { return; }
    if (s !== G.s) { begin(s); return; }
    G.frames++;
    if (!same(now, G.seen)) {
      if (G.pend && same(now, G.pend)) announce(s, now);
      else G.pend = now;
    } else G.pend = null;
    const t = performance.now(), vis = s.visibilityState === 'visible';
    for (const x of now) {
      if (!pad(x)) continue;
      const S = stateOf(x, 'event'), b = x.gamepad.buttons;
      for (let i = 0; i < KIND.length; i++) {
        const K = S.k[i], bt = b[KIND[i][1]], down = !!(bt && bt.pressed), cl = claimed(x, KIND[i][0]);
        if (cl) { K.wait = false; if (K.armed) disarm(x, S, i, 'claimed'); }   // (claimed: no press is missed, none given)
        if (down && !K.down && vis && !cl) {
          // (the session's own event comes with the press, or up to a frame before the gamepad shows it down)
          K.at = t; K.edge = K.t2 || K.t1;
          const heard = K.ev > K.edge;
          if (K.armed && !heard && G.known.has(x)) { if (fire(s, KIND[i][2], x, f)) { K.syn = 1; K.real = false; K.n++; G.synth++; } }
          else if (!K.armed && !heard) K.wait = true;
        } else if (!down && K.down && K.syn) {
          if (K.syn === 1) { fire(s, KIND[i][3], x, f); fire(s, KIND[i][4], x, f); K.late = t; }
          K.syn = 0;
        }
        if (K.wait) {
          if (!vis || K.ev > K.edge) K.wait = false;
          else if (t - K.at >= G.ms) {
            K.wait = false; K.armed = true; G.missed++;
            let pr = '';
            try { pr = Array.from(x.profiles || []).slice(0, 3).join(' '); } catch (e) { /* none */ }
            log('press missed', { hand: x.handedness || '', kind: KIND[i][0], came: S.born, woke: ago(G.visAt), vis: s.visibilityState, profiles: pr,
              mapped: G.known.has(x), stray: G.stray, heard: ago(K.ev), n: now.length });
          }
        }
        K.down = down; K.t2 = K.t1; K.t1 = t;
      }
    }
  }
  // (HOST.session's setter calls HOST.xr.watch: a session's listeners here before the story hands it to three.js)
  const watch0 = HOST.xr.watch;
  HOST.xr.watch = function (v) { if (v) try { begin(v); } catch (e) { /* never in the way */ } return watch0.apply(this, arguments); };
  return {
    wrap(fn) { return function (t, f) { if (f) try { step(f); } catch (e) { /* never in the story's way */ } return fn(t, f); }; },
    // for tests: what it did and what is armed now ('right select'); waking moved back (ms ago); how long a press may go
    // unheard; how long after a given end its own events count as late
    state: () => ({ fixes: G.fixes, seen: G.seen.length, missed: G.missed, synth: G.synth, stray: G.stray, stopped: G.stopped, woke: G.visAt ? Math.round(performance.now() - G.visAt) : null,
      armed: [...G.src].flatMap(([x, S]) => S.k.map((K, i) => (K.armed ? (x.handedness || '') + ' ' + KIND[i][0] : '')).filter(Boolean)) }),
    wokeAgo(ms) { if (G.visAt && ms >= 0) G.visAt = performance.now() - ms; return G.visAt; },
    missMs(ms) { if (ms > 0) G.ms = ms; return G.ms; },
    lateMs(ms) { if (ms > 0) G.late = ms; return G.late; },
    // a test of sources the shell claims for itself (HOST.extras.claims, set below: the controllers' holder's), and how
    // many of their events it stopped
    claim(fn) { G.claim = typeof fn === 'function' ? fn : null; },
    get claimedN() { return G.claimed; },
  };
})();
// (v373: what the guard stops is the controllers' holder's, HOST.extras: an extra flying, or the VR goggles' flight)
HOST.inputsGuard.claim((x, kind) => !!(HOST.extras && HOST.extras.claims(x, kind)));

HOST.perf = (function () {
  const P = { n: 0, t0: 0, js: 0, tri: 0, calls: 0, out: null, lf: { n: 0, js: 0, tri: 0, calls: 0, pts: 0, lines: 0 } };
  // the frame-rate read-out wants the counts (fps); since v145 so does the automatic quality, which judges whether a late
  // frame was the script's (CPU-bound: less picture would not help) and sends the frame times home (HOST.xr.frameTimes)
  const reads = () => !!(HOST.xr.fps && HOST.xr.fps());
  const on = () => !!(HOST.session && reads());
  // (and a run being recorded, on a page too: the developer notebook's run log, notes.js, reads each frame's counts, last())
  const meas = () => !!(HOST.session && (reads() || (HOST.xr.auto && HOST.xr.auto()))) || !!(HOST.notes && HOST.notes.running && HOST.notes.running()) || !!(HOST.perfRun && HOST.perfRun.on()) || !!(HOST.bench && HOST.bench.hold && HOST.bench.hold());   // (and the performance run: perfrun.js; a bench job: bench.js)
  function wrap(fn) {
    return function (t, f) {
      const r = HOST.renderer;
      if (!r || !meas()) { if (P.t0) P.t0 = P.n = P.js = P.tri = P.calls = 0; return fn(t, f); }
      const I = r.info, ar = I.autoReset, t1 = performance.now();
      I.autoReset = false; I.reset();
      try { return fn(t, f); } finally {
        I.autoReset = ar;
        const t2 = performance.now();
        P.n++; P.js += t2 - t1; P.tri += I.render.triangles; P.calls += I.render.calls;
        const lf = P.lf; lf.n++; lf.js = t2 - t1; lf.tri = I.render.triangles; lf.calls = I.render.calls; lf.pts = I.render.points; lf.lines = I.render.lines;
        if (HOST.session && HOST.xr.aqStory) try { HOST.xr.aqStory(t2 - t1, I.render.triangles, I.render.calls); } catch (e) { /* never in the way */ }
        if (!P.t0) P.t0 = t2;
        else if (t2 - P.t0 >= 1000) { P.out = { tri: P.tri / P.n, calls: P.calls / P.n, js: P.js / P.n, n: P.n, at: t2 }; P.n = P.js = P.tri = P.calls = 0; P.t0 = t2; }
      }
    };
  }
  return { wrap, on, stats: () => P.out, last: () => P.lf };
})();
HOST.teardown = function () {
  const r = this.renderer;
  this.audio.drop();
  this.built = null;
  if (this.live) this.live.detach();   // (its headset panel leaves the old scene before it is disposed)
  if (this.cur) {
    // (a story still building never took the headset: the controllers and the place from the story before stay)
    if (this.loading.ran) {
      try { this.inputs = this.cur.inputs(); } catch (e) { this.inputs = []; }
      try { this.xrPose = this.cur.xrPose(); } catch (e) { this.xrPose = null; }
    }
    if (this.collab) this.collab.detach(); // the shared room's overlay leaves the old scene before it is disposed
    if (this.occlusion && this.occlusion.detach) this.occlusion.detach();   // (so does real-world occlusion's, and the story's own choice of it goes)
    if (this.extras) this.extras.detach();   // (and the extras': hung in the next story's scene, a spaceship flying on)
    if (this.takes && this.takes.detach) this.takes.detach();   // (and the takes' figures: hung in the next story's scene, v304)
    if (this.flight) this.flight.detach();   // (and the VR goggles': taken off, their view out of the scene before it is disposed; flight.js)
    // (v270: and the shell's own Stories screen hosted in its frame, HOST.home: the cards off its rig, kept for the next story)
    if (this.home && this.home.api >= 2 && typeof this.home.detach === 'function') try { this.home.detach(); } catch (e) { console.warn(e); }
    try { this.cur.dispose(); } catch (e) { console.warn(e); }
  }
  for (const [t, type, fn, opts] of HOST_REC.splice(0)) t.removeEventListener(type, fn, opts);
  if (r) {
    // keep a running headset session alive while the next story builds: the shell's loading scene (HOST.loading)
    r.setAnimationLoop(this.loading.start(r.xr.isPresenting));
    for (let i = 0; i < 2; i++) { const g = r.xr.getController(i); if (g.parent) g.parent.remove(g); g.clear(); }
  } else this.loading.start(false);
  for (const id of ['labels', 'story', 'explore', 'viewctl', 'track']) document.getElementById(id).innerHTML = '';
  document.body.classList.remove('exploring');
  document.getElementById('tip').style.opacity = 0;
  document.getElementById('xrmsg').style.display = 'none';
  this.cur = null;
};
// a key's entry: one of the stories (HOST.list), or a page that is not one of them (self.STORY_EXTRA in
// stories/list.js: the studio; the design room until v217, parked), started, loaded, swapped and titled the same way but not one of them (the Stories
// screens, Arrange all, Repeat's next story see only HOST.list; a shared room's station picker lists it last),
// or a story package of the Experiments set or a hidden one (HOST.packages)
// every story: the main set's (HOST.list) and the Experiments' (HOST.menu, v188). What a shared room may run as a story
// (a station from Add, an All stories circle's pick, a story's clock); Arrange all, Repeat all and the main Stories
// screen see only HOST.list
HOST.stories = function () { const L = this.list; return L.concat(this.packages ? this.packages.experiments().filter(m => !L.some(x => x.key === m.key)) : []); };
// (v268) the scene the shell's own things hang in, in a headset: the story's once it is built (its collab hook gives it then),
// else with no story the shell's own Stories screen's (HOST.home, bare); null while a story builds and on the page with no
// story. The menu's overlay (shared.js), the extras (HOST.extras: the spaceships) and the Update question (HOST.live) follow it. Never throws
HOST.stage = function () {
  const c = this.cur && this.cur.collab;
  if (c && typeof c.scene === 'function') { try { const s = c.scene(); if (s) return s; } catch (e) { /* not built */ } }
  return !this.cur && this.home && this.home.mode === 'bare' ? this.home.scene || null : null;
};
HOST.meta = function (key) { return this.list.find(s => s.key === key) || (self.STORY_EXTRA || []).find(s => s && s.key === key) || (this.packages && this.packages.get(key)); };
// place: a place to put back once the story is built (a swap, a reload: HOST.live); keepHash a string: the address to
// give the page just before it starts (HOST.menu's link cards: the page reads its words as it starts)
HOST.start = async function (key, keepHash, place) {
  // at an All stories circle in a shared room a person's story is the circle's pick, for everyone there: the room then
  // switches this device too (shared.js)
  if (this.collab && this.collab.allPick && this.collab.allPick(key)) return;
  // a story still loading: in a shared room the last story asked for meanwhile follows (the room's switches
  // must not get lost); outside a room the request is dropped as before
  if (this.busy) { if (this.collab && this.collab.joined) this.queued = key; return; }
  const meta = this.meta(key);
  // a story this device does not know (a shared room's station, from a newer copy of the app): it says so, and offers
  // the update (HOST.live)
  if (!meta) { if (key) this.live.missing(key); return; }
  this.menu.follow(meta.key);   // (the Stories screen opens on this story's set of cards next time: HOST.menu)
  if (this.curKey === meta.key && this.cur) { this.closePicker(); return; }
  // (v297) a link's kept place (HOST.link) is let go when another story opens outside a shared room: no Enter AR to continue
  // into it, no reload that brings the old story back; in a room the room's station decides, the button only enters
  { const k = this.live.kept && this.live.kept(); if (k && k.why === 'link' && k.key !== meta.key && !(this.collab && this.collab.code)) this.live.unkeep('link'); }
  // (v220 review: the first story asked for by Enter VR or AR on the start page, refused here, ends that session too)
  const newer = () => { if (this.session) this.bare.failed(meta, `The ${meta.title} story needs a newer version of the app`); };
  if (!this.live.allowed(meta.key)) { newer(); return; }   // it needs a newer shell: asked first (HOST.live)
  // a story package written for a newer app (its Story API or the shell it needs): never loaded, said on the bar
  if (meta.refused) { this.live.note(`The ${meta.title} story needs a newer version of the app.`); if (!this.cur && !this.session) this.openPicker(); newer(); return; }
  this.busy = true;
  this.loading.begin(meta);
  try { await this.load(meta.key, this.live.stale(meta.key)); } catch (e) {
    this.loading.fail(e.message); this.busy = false; this.queued = ''; if (this.bare && this.bare.took) this.bare.took('');
    // (v219: from the start page there is no story behind the loading line: it says why for a while, then the cards again)
    if (!this.curKey) setTimeout(() => { if (!this.curKey && !this.busy) document.getElementById('loading').classList.add('gone'); }, 4000);
    // (v220: the first story asked for by Enter VR or AR on the start page, HOST.bare: no story will take the session
    // over, so it ends here, not left on the loading card; the start page shows again and says why)
    if (this.session) this.bare.failed(meta, e.message);   // (v270: in a story too, for the shell's Stories screen on it)
    // (v268: a story picked on the shell's own Stories screen that failed after its session ended: the home goes, the start
    // page; HOST.bare)
    if (this.bare.ends()) setTimeout(() => this.bare.leave(), 0);
    return;
  }
  if (typeof keepHash === 'string') this.hist.replace(keepHash);
  this.run(meta, keepHash, place);
  this.closePicker();
  this.next();
};
// the story's factory runs (the old story torn down first); a place given goes back once the story is built
HOST.run = function (meta, keepHash, place) {
  // (v268: from the shell's own Stories screen with no story, HOST.home: it hands the session over first, the place and the
  // controllers, as a story change hands them; every way into a story passes here: a card, a room's station, the bench...)
  if (this.home && this.home.mode === 'bare' && typeof this.home.leave === 'function') this.home.leave();
  this.loading.meta = meta;   // (the headset's loading scene names it)
  this.teardown();
  // in a shared room, a story started at your station takes the station's place in the headset
  const at = this.collab && this.collab.starting(meta.key);
  if (at) this.xrPose = at;
  // (the address says the story at once, except over the Stories screen, which closes next: closePicker gives the story
  // a history entry of its own there, HOST.hist)
  if (this.arrange) this.arrange.started(meta.key);   // (another story: the address's copy goes)
  if (!keepHash && !this.picking) this.hist.replace((this.collab && this.collab.hash()) || '#' + meta.key + (this.arrange ? this.arrange.tail(meta.key) : ''));
  document.getElementById('gl').setAttribute('aria-label', meta.aria);
  document.getElementById('btnAR').title = `Mixed reality: the ${meta.thing} floats in your room`;
  document.getElementById('nogl').textContent = `This ${meta.thing} needs WebGL, which this browser has turned off.`;
  document.querySelectorAll('#picker .card').forEach(c => c.classList.toggle('here', c.dataset.story === meta.key));
  this.curKey = meta.key;
  this.chrome(this.picking);
  if (this.focus && this.focus.check) this.focus.check();   // (a story to show: focus mode's frames, if it is on)
  this.built = place ? () => this.putPlace(place) : null;
  this.cur = this.factories[meta.key](this);
  this.busy = false;
  // (v145: the code of a story is kept for the one on show and the last two; the others' factories go, and with them
  // everything their closures hold (the studio's is megabytes). HOST.fp stays, so a live update still knows a story was
  // loaded here and fetches it fresh when it is opened again)
  const rc = this.recent = [meta.key, ...(this.recent || []).filter(k => k !== meta.key)].slice(0, 3);
  for (const k of Object.keys(this.factories)) if (!rc.includes(k) && !(this.live && this.live.pinned && this.live.pinned(k))) { delete this.factories[k]; delete this.loaded[k]; }
  // (the first story Enter VR or AR asked for with no home, whose session ended while it loaded: it goes, the start page;
  // HOST.bare.took)
  if (this.bare && this.bare.took && this.bare.took(meta.key)) setTimeout(() => this.bare.leave(meta.key), 0);
};
// a story asked for while another was loading
HOST.next = function () {
  const q = this.queued;
  this.queued = '';
  if (q && q !== this.curKey) this.go(q);
};
// The story on show, swapped in place for its file as it is now (hot reload, live updates: HOST.live). This device's
// place stays (HOST.place: mode, clock, explore state and view, the slideshow; the headset's placement as for any
// story change, and its Stories screen). At a station in a shared room the room's clock, state and view apply as the
// new story attaches, as for any story there; the swap writes nothing to the room (the shell publishes a person's
// play, pause, jumps and mode changes, and none happens here). A file that does not run keeps the story before it.
// Resolves true once swapped.
HOST.swap = async function (key) {
  if (this.busy || !this.cur || this.curKey !== key) return false;
  const meta = this.meta(key);
  if (!meta) return false;
  this.busy = true;
  let fresh = false;
  try { fresh = await this.load(key, true); } catch (e) { this.busy = false; this.live.note(e.message); this.next(); return false; }
  if (!fresh || this.curKey !== key || !this.cur) { this.busy = false; this.next(); return false; }
  const place = this.place();
  // (the address as it is, without a deep link's &t= or &explore, which the story would take at its start)
  this.hist.replace((this.collab && this.collab.hash()) || (this.picking || place.landing ? '#stories' : '#' + key + (this.arrange ? this.arrange.tail(key) : '')));
  this.run(meta, true, place);
  this.swaps = (this.swaps || 0) + 1;
  console.info('Swapped in place: ' + (meta.pkg ? meta.base + 'main.js' : 'stories/' + key + '.js'));
  this.next();
  return true;
};
// (v246) the story on show started again with a new address (a link card's page; the headset bench's scene): its file
// fetched fresh first when a newer one is known (HOST.live.due), so starting it again never runs once more a file older
// than the site's (the bench's studio ran v244's file on a v245 page: its swap waited for a quiet moment that a bench job
// never gives, and the studio started again with each scene). Resolves true once it runs
// (v247) offline, the fresh fetch failing, or the page busy (another load under way): the file already loaded runs as
// before v246 (the note said once), so a link card never goes dead
HOST.rerun = async function (meta, hash) {
  if (this.curKey !== meta.key || !this.cur) return false;
  if (!this.busy && this.live.due(meta.key)) {
    this.busy = true;
    let ok = true;
    try { await this.load(meta.key, true); } catch (e) { ok = false; if (this.rerunNote !== e.message) { this.rerunNote = e.message; this.live.note(e.message); } }
    this.busy = false;
    if (ok) this.live.taken(meta.key);
    if (this.curKey !== meta.key || !this.cur) { this.next(); return false; }
    this.next();
  }
  if (hash) this.hist.replace(hash);
  this.run(meta, true);
  return true;
};
// where this device is in the story on show: its mode, clock (playing or not), explore state and view (the story's
// shared-room hooks: state() and apply() give the same state back), whether its headset Stories screen is open, the
// Stories screen on the page and the station it follows in a shared room
HOST.place = function () {
  const c = this.cur && this.cur.collab, A = c && c.APP;
  if (!A) return null;
  const P = { key: this.curKey, mode: A.mode, t: +A.t || 0, playing: !!A.playing, state: null, view: null, picking: this.picking,
    landing: false, inStory: true, follow: (this.collab && this.collab.following && this.collab.following()) || '',
    who: (this.collab && this.collab.followingWho && this.collab.followingWho()) || '' };
  try { P.state = c.state ? JSON.parse(JSON.stringify(c.state())) : null; } catch (e) { /* not ready */ }
  try { P.view = c.view ? JSON.parse(JSON.stringify(c.view())) : null; } catch (e) { /* not ready */ }
  try { P.landing = !!this.cur.peek('XR.on && XR.stories'); P.inStory = !!this.cur.peek('XR.inStory'); } catch (e) { /* no headset code */ }
  return P;
};
// put a place back (HOST.place) once the story is built: its mode and clock, then its explore state and view; at a
// station in a shared room nothing (the room's clock, state and view apply as the story attaches)
HOST.putPlace = function (P) {
  const c = this.cur && this.cur.collab, A = c && c.APP;
  if (!A || !P) return;
  // (v270: a story of this release opens its Stories screen only with the shell's own, HOST.home api 2 (xrHomeOK); with a
  // broken home it opens on the story, playing, D6; a story of an older release has its own cards)
  let land = !!P.landing;
  if (land && this.session) try { land = !!this.cur.peek('{ const k = typeof xrHomeOK !== \'function\' || xrHomeOK(); XR.stories = k; XR.inStory = !k || ' + !!P.inStory + '; } XR.stories'); } catch (e) { /* no headset code */ }
  const st = this.collab && this.collab.live && this.collab.live();
  if (st && st.story === this.curKey) return;
  if (P.mode === 'explore') { A.t = P.t; if (A.mode !== 'explore') A.enterExplore(); } else A.enterStory(P.t);
  A.playing = P.mode === 'story' && P.playing && !this.picking && !land;
  if (P.state != null && c.apply) try { c.apply(P.state); } catch (e) { console.warn('The story did not take its explore state back:', e); }
  if (P.view != null && c.setView) try { c.setView(P.view); } catch (e) { /* no view to take */ }
};
// from the headset menu: change story after the click that asked for it has finished
HOST.go = key => setTimeout(() => (HOST.menu.link(key) ? HOST.menu.go(key) : HOST.menu.is(key) ? HOST.menu.open(key) : HOST.start(key)), 0);   // (a card of HOST.menu: its screen, or the address it opens)
// The shell's link gate (v297; the owner, 6 December 2026: a studio link card "can go to stories.lbi-netmed.com for now,
// should be placeable like a story card now but different look since its a link"): every opening of an address goes
// through HOST.link(to), never a story's own window.open (tools/packages/check.mjs refuses one). The address rule below is
// the same text in check.mjs (the lines between the link-rule marks; the smoke block 'studio links' tests both copies
// against one list): https only, at most 2,000 characters, no space, control or direction character, no name or password
// in it, no query or fragment parameter (split at & and ;) named like a token, key, password, secret or signature (plurals
// and numbered ones too, authorization and bearer), none starting x-amz-. It filters no host (localhost, an IP address and
// an international name pass; the card shows the host as the browser reads it, xn--... for the last) and cannot see a
// secret in the path (/s/<token>). A refused address opens nothing and says so. On a page the address opens in a new tab
// inside the click (the opener cleared). In a headset session the page opens inside the press, then the shell ends the
// session itself (counted as its own end, never as one that closed by itself: HOST.xr.endOwn) and keeps the place for 30
// minutes (HOST.live.keep('link'): Enter AR or VR to continue brings the same story or studio scene back, also after the
// browser reloaded the tab; another story opened outside a room lets it go); outside a shared room the story pauses
// first, in a room the room's moment is where one comes back. When the browser refused to open it the session stays and
// the card says so. #linkend=keep (a tester's address word, read as the page loads: gone with the next load without it)
// keeps the session, and the story plays on; the bench and the performance run open nothing; the desktop preview camera's
// pretend session is no headset session here (the page's tab only).
// Nothing of a link goes into state(), a room key, an effect or a log line.
HOST.link = (function () {
  // link-rule:start (the same lines in index.html, HOST.link, and tools/packages/check.mjs; trimmed, the smoke compares them)
  const LINK_MAX = 2000;
  const linkSecret = n => {
    const raw = String(n), w = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (raw.toLowerCase().startsWith('x-amz-')) return true;
    return w.some(x => /^(keys?|sigs?|auth|authori[sz]ation|bearer|pass|pwd|jwt|otp)\d*$/.test(x) || /(tokens?|secrets?|signatures?|passwds?|passwords?|apikeys?|accesskeys?|privatekeys?|secretkeys?|authkeys?|sessionkeys?|credentials?)\d*$/.test(x));
  };
  function linkWhy(to) {
    const s = typeof to === 'string' ? to : '';
    if (!s) return 'no address';
    if (s.length > LINK_MAX) return 'longer than 2,000 characters';
    if (/[\s\\\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/.test(s)) return 'a space or a control character in it';
    if (!/^https:\/\/[^/?#]/i.test(s)) return 'not an https:// address';
    let u;
    try { u = new URL(s); } catch (e) { return 'not an address'; }
    if (u.protocol !== 'https:' || !u.hostname) return 'not an https:// address';
    if (u.username || u.password || /^https:\/\/[^/?#]*@/i.test(s)) return 'a name or password in it';
    for (const part of [u.search.slice(1), u.hash.slice(1)]) {
      for (const kv of part.split(/[&;]/)) {
        let n = kv.split('=')[0];
        try { n = decodeURIComponent(n.replace(/\+/g, ' ')); } catch (e) { /* as written */ }
        if (n && linkSecret(n)) return 'a parameter named like a password, key or token';
      }
    }
    return '';
  }
  // link-rule:end
  // (where the gate says what it did: a notice in front of you in a headset, the page's message line otherwise)
  const tell = text => {
    try { if (HOST.session && HOST.collab && HOST.collab.notice) { HOST.collab.notice('Link', text, 5000); return; } } catch (e) { /* the page's line */ }
    const m = document.getElementById('xrmsg');
    if (!m) return;
    m.textContent = text; m.style.display = 'block';
    clearTimeout(tell.t); tell.t = setTimeout(() => { m.style.display = 'none'; }, 6000);
  };
  const held = () => !!(HOST.benchSoon || (HOST.bench && HOST.bench.on && HOST.bench.on()) || (HOST.bench && HOST.bench.hold && HOST.bench.hold()) || (HOST.perfRun && HOST.perfRun.on && HOST.perfRun.on()));
  const keepSession = () => { try { return sessionStorage.getItem('linkEnd') === 'keep'; } catch (e) { return false; } };
  // { ok, why: 'address' | 'bench' | 'refused', say, ended }: say is what was said
  function link(to) {
    const why = linkWhy(to);
    if (why) { const say = 'This link was not opened: ' + why + '.'; tell(say); return { ok: false, why: 'address', say }; }
    if (held()) { const say = 'Links open nothing on the headset bench or in the performance run.'; tell(say); return { ok: false, why: 'bench', say }; }
    let w = null;
    try { w = window.open(to, '_blank'); } catch (e) { w = null; }
    if (!w) { const say = 'The browser did not open the link.'; tell(say); return { ok: false, why: 'refused', say }; }
    try { w.opener = null; } catch (e) { /* another origin's window */ }
    // (the desktop preview camera's pretend session is not a headset's: it is left alone, as on a page)
    const s = HOST.session && !(HOST.collab && HOST.collab.previewOn && HOST.collab.previewOn()) ? HOST.session : null;
    if (!s || keepSession()) return { ok: true, ended: false };   // (#linkend=keep: the session and the story go on)
    // (outside a shared room the story waits where it was; in a room the room's clock goes on, and one comes back to it)
    const A = HOST.cur && HOST.cur.collab && HOST.cur.collab.APP, room = !!(HOST.collab && HOST.collab.code);
    const wasPlaying = !!(A && A.mode === 'story' && A.playing);
    if (A && !room && A.mode === 'story') A.playing = false;
    try { HOST.live.keep('link', { playing: wasPlaying, room }); } catch (e) { console.warn('The place was not kept:', e); }   // (the session ends all the same: the page is open)
    try { const p = HOST.xr.endOwn(s); if (p && p.catch) p.catch(() => {}); } catch (e) { /* already ending */ }
    return { ok: true, ended: true };
  }
  link.why = linkWhy;
  link.max = LINK_MAX;
  // (for developer mode's link to the architecture page, a plain link of the app's own (HOST.dev): the same hold and words)
  link.held = held;
  link.hold = ev => { if (!held()) return false; if (ev && ev.preventDefault) ev.preventDefault(); tell('Links open nothing on the headset bench or in the performance run.'); return true; };
  return link;
})();
// (#linkend=keep, a tester's address word: a link opened in a headset leaves the session running; #linkend=end as before.
// Read as the page loads, so it lasts while this load does (the shell rewrites the address) and a load without it ends it)
{ const m = /(?:^#|&)linkend=(keep|end)(?:&|$)/.exec(location.hash); try { if (m) sessionStorage.setItem('linkEnd', m[1]); else sessionStorage.removeItem('linkEnd'); } catch (e) { /* storage blocked */ } }
// The Stories screen's two sets of cards (v188; the owner, 23 November 2026: "add one card at the end called experiments
// that opens another cards arch menu with the hidden and experimental things that are not in the main menu"), the same
// on the page (HOST.cards) and in the headset (the card arch: cards(), built again as HOST.listRev changes): the main
// one (HOST.list, then a card Experiments) and the Experiments one (the story packages with list "experiments" in their
// story.json, then a card back to the main one). Which one shows is this device's (never in a room's state); a story
// started from either brings its own set back the next time the Stories screen opens (follow). The two cards' keys,
// experiments and stories, are words the address uses (#experiments opens the Stories screen on that set)
HOST.menu = (function () {
  const M = { at: 'main' };
  const EXP = { key: 'experiments', menu: 'experiments', kick: 'More to explore', title: 'Experiments', col: '#c9a6ff',
    desc: 'Stories in the making, short pieces and tests that are not in the main set. They work as the stories do.', len: 'Opens more cards' };
  const BACK = { key: 'stories', menu: 'main', kick: 'Back', title: 'Network stories', col: '#46d9ff',
    desc: 'Back to the main stories.', len: 'Opens the main cards' };
  // (v200: cards on the Experiments set that open a page at an address, not a story package: the studio, and the studio
  // on its tracker guide, visiting. Each has a key of its own, never a story's; it is no story either: HOST.stories(),
  // Arrange all and a room's Add never see it. A link opens its page with its address's words, which the page reads as it
  // starts: the studio's &scenes, &scene and &visit)
  const LINKS = [
    { key: 'studio-card', menu: 'link', open: 'studio', tail: '', kick: 'Make your own', title: 'Studio', col: '#ffb43b',
      desc: 'Your own models, sounds and trigger cubes placed life size in the room. Its Scene pane opens the example scenes.', len: 'Opens the studio' },
    { key: 'tracker-guide', menu: 'link', open: 'studio', tail: '&scenes=examples&scene=tracker-guide&visit', kick: 'Trackers', title: 'Tracker guide', col: '#3ee0c8',
      desc: 'Ways to wear trackers, from eleven on the whole body to a headset alone, each on a robot that moves as a performer would. Walk round the stands.', len: 'A studio scene, about 15 m to walk' },
  ];
  // (v230; the owner, 28 November 2026: "can you add these as a story card under experiments when dev mode is on?") Two
  // cards on the Experiments set while developer mode is on, after the links and before the card back: the performance
  // run's two parts (perfrun.js, HOST.perfRun). No stories and no pages: a press starts the part as #perfrun or #handson
  // does (its card asks Enter VR, Enter AR or this page; in a headset session it begins at once; in a shared room it
  // refuses), and like the links they are never in HOST.stories(), Arrange all, a room's Add or the packages. The length
  // is perfrun.js's own estimate (minutes()), known once the file has come: it is asked for as the cards first show, and
  // the cards are made again when it is here. Each draws its own small picture (svg, the page's card; the arch draws none)
  const prLen = part => { const P = HOST.perfRun, m = P && P.minutes ? Math.round(+P.minutes(part)) : 0; return m > 0 ? 'About ' + m + (m === 1 ? ' minute' : ' minutes') + (part === 'hands' ? ', with you' : ', by itself') : 'Developer mode'; };
  const TOOLS = [
    { key: 'perfrun-card', menu: 'link', run: 'run', kick: 'Developer mode', title: 'Performance run', col: '#9dff6a',
      desc: 'Plays every story and some studio scenes by itself, chapter by chapter, and measures every frame.', get len() { return prLen('run'); },
      svg: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="8" fill="#10223a" stroke="#9dff6a" stroke-opacity=".45"/><path d="M9 30A13 13 0 0 1 35 30" fill="none" stroke="#3c5072" stroke-width="4" stroke-linecap="round"/><path d="M9 30A13 13 0 0 1 28.5 18.74" fill="none" stroke="#9dff6a" stroke-width="4" stroke-linecap="round"/><path d="M22 30L29.5 21.5" stroke="#e7eef8" stroke-width="2.4" stroke-linecap="round"/><circle cx="22" cy="30" r="3" fill="#e7eef8"/><path d="M9 37.5h26" stroke="#9dff6a" stroke-width="1.6" stroke-dasharray="2.2 2.2" stroke-opacity=".7"/></svg>' },
    { key: 'handson-card', menu: 'link', run: 'hands', kick: 'Developer mode', title: 'Hands-on test', col: '#ff9ec4',
      desc: 'One card at a time asks you to do what only a person can: the panel, the menu, the grip, the sticks, walking about.', get len() { return prLen('hands'); },
      svg: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="8" fill="#10223a" stroke="#ff9ec4" stroke-opacity=".45"/><rect x="14" y="19" width="8" height="18" rx="4" fill="#4a5874" transform="rotate(-14 18 28)"/><circle cx="17" cy="14.5" r="7.5" fill="none" stroke="#9db4ff" stroke-width="3"/><circle cx="17" cy="14.5" r="2.4" fill="#e7eef8"/><path d="M26 29l4 4 8-9" fill="none" stroke="#ff9ec4" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    // (v232: the headset bench, bench.js: a press switches bench mode on or off on this device)
    { key: 'bench-card', menu: 'link', bench: true, kick: 'Developer mode', title: 'Headset bench', col: '#ffb43b',
      desc: 'Lets the cloud run tests on this device by itself: open stories, measure, take pictures. Never in a shared room.', get len() { return HOST.bench && HOST.bench.on() ? 'On: press to switch off' : 'Off: press to switch on'; },
      svg: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="8" fill="#10223a" stroke="#ffb43b" stroke-opacity=".45"/><rect x="8" y="14" width="28" height="14" rx="7" fill="#3c5072"/><circle cx="16" cy="21" r="4" fill="#ffb43b"/><circle cx="28" cy="21" r="4" fill="#ffb43b"/><path d="M14 33h16" stroke="#9db4ff" stroke-width="3" stroke-linecap="round"/><path d="M22 6v6" stroke="#ffb43b" stroke-width="3" stroke-linecap="round"/></svg>' },
  ];
  const tools = () => {
    if (!(HOST.dev && HOST.dev.on())) return [];
    if (!HOST.perfRun && !M.prAsked && HOST.mods) { M.prAsked = true; HOST.mods.load('perfRun').then(P => { if (P) { HOST.listRev++; if (HOST.cards) HOST.cards(); } }); }   // (its length)
    return TOOLS;
  };
  const exps = () => (HOST.packages ? HOST.packages.experiments() : []);
  const which = key => (key === EXP.key || key === 'experiments' ? 'experiments' : 'main');
  // (plan row AC) the stories switched off in the shared room this device is in (shared.js, the room's storiesoff key: a Set,
  // or null outside such a room, and on a page that is at no All stories circle: its own pick there is its own): their cards
  // are left out of both sets, here and in the headset (the studio's two cards with the studio); with every one off there is
  // no card at all, and the Stories screen says so (none)
  const offs = () => { const f = HOST.collab && HOST.collab.cardsOff ? HOST.collab.cardsOff() : null; return f && f.size ? f : null; };
  const api = {
    get at() { return M.at; },
    // a card of the menu itself (not a story)
    is: key => key === EXP.key || key === BACK.key,
    // a card that opens a page at an address (LINKS), or undefined
    link: key => LINKS.find(l => l.key === key) || TOOLS.find(l => l.key === key),
    // open a link card's page: its address first (the page reads it as it starts), then the page; the page already on
    // show is started again, so it reads the new address. In a shared room the page is started as any story there
    go(key) {
      const l = api.link(key), meta = l && l.open && HOST.meta(l.open);
      if (l && l.run) { HOST.mods.load('perfRun').then(P => { if (P && P.start) P.start({ part: l.run }); }); return true; }   // (developer mode's: the performance run)
      if (l && l.bench) { HOST.mods.load('bench').then(Bn => { if (Bn) { Bn.set(!Bn.on(), 'bench mode was switched off'); HOST.listRev++; if (HOST.cards) HOST.cards(); } }); return true; }   // (and the headset bench: bench.js)
      if (!meta || HOST.busy) return false;
      M.link = l.open;   // (its page is on this set of cards: the Stories screen opens on it again, follow)
      if (HOST.collab && HOST.collab.joined) { HOST.start(l.open); return true; }
      const h = '#' + l.open + l.tail;
      if (HOST.curKey === l.open && HOST.cur) HOST.rerun(meta, h).then(ok => { if (ok) HOST.closePicker(); }); else HOST.start(l.open, h);   // (v246: a newer file first, HOST.rerun)
      return true;
    },
    // the set a story's card is in
    of: key => (exps().some(m => m.key === key) || key === M.link ? 'experiments' : 'main'),
    // the cards of the set on show: stories, then the card to the other set (none to an empty Experiments set)
    cards: () => {
      const f = offs(), ex = f ? exps().filter(m => !f.has(m.key)) : exps(), ln = LINKS.filter(l => HOST.meta(l.open) && !(f && f.has(l.open)));
      return M.at === 'experiments' ? ex.concat(ln, tools(), [BACK]) : (f ? HOST.list.filter(m => !f.has(m.key)) : HOST.list).concat(ex.length || (f && ln.length) ? [EXP] : []);
    },
    // every story switched off in this shared room (AC): no card in either set (kept until the list or the room's key
    // changes: the headset's Stories screen asks it as it draws, and a new list a frame would be garbage)
    none: () => {
      const f = offs();
      if (!f) return false;
      if (M.noneF !== f || M.noneRev !== HOST.listRev) { M.noneF = f; M.noneRev = HOST.listRev; M.none = !HOST.list.some(m => !f.has(m.key)) && !exps().some(m => !f.has(m.key)) && !LINKS.some(l => HOST.meta(l.open) && !f.has(l.open)); }
      return M.none;
    },
    title: () => (M.at === 'experiments' ? 'Experiments' : api.none() ? 'No stories here' : 'Network stories'),
    // show the other set (a card's key or 'main' / 'experiments'): both Stories screens change at once
    open(key) {
      const w = key === 'main' ? 'main' : which(key);
      if (w === M.at) return false;
      M.at = w; HOST.listRev++;
      if (HOST.cards) HOST.cards();
      if (HOST.onStories || HOST.picking) HOST.setUrl(true); else HOST.chrome(false);
      if (HOST.picking) setTimeout(() => { const c = document.querySelector('#picker .card'); if (c) c.focus(); }, 0);
      return true;
    },
    follow(key) { api.open(api.of(key)); },
  };
  return api;
})();
// the address says where you are, so it can be shared: #stories on the Stories
// screen (page or headset), #<key> in a story (#airports, #pet ...); in a shared
// room #s=XYZ (the same on every headset there: Quest shared spaces are per page URL). It replaces the address, except
// how = 'push' (the page's Stories screen closing onto a story: an entry of its own, so the back button comes back) and
// 'back' (the Stories screen opened over such an entry: back to the one under it), HOST.hist.
// (v273) In a headset session the page is not seen, and a new address or title there made the browser miss the next
// frame (17 to 20 ms on the Quest 3, its own work after the call, at every opening and closing of a story's Stories
// screen: docs/headset-runs-2026-12-03.md, part 9): the address and the title wait for the session's end (HOST.urlLater,
// written by the end listener of HOST.xr.request); onStories changes at once, and a shared room's address goes at once
// too, into or out of one (Quest shared spaces go by the page's address; while in one the address is the room's and does
// not change); how = 'push' or 'back' are a replace in a session anyway (HOST.hist: no entries while one runs), so only
// whether it was the Stories screen is kept; how = 'now': at once (the shell's own Stories
// screen as its session starts, HOST.home.enterBare: no frame drawn yet)
HOST.urlLater = null;
// the address for where you are (the Stories screen or the story), as setUrl writes it; (v273) a developer note taken in a
// session reads it too (notes.js), the page's own address waiting for the session's end
HOST.addr = function (stories) {
  return (this.collab && this.collab.hash()) || (stories ? (this.menu.at === 'experiments' ? '#experiments' : '#stories') : '#' + this.curKey + (this.arrange ? this.arrange.tail(this.curKey) : ''));
};
HOST.setUrl = function (stories, how) {
  this.onStories = !!stories;   // (the Stories screen, page or headset: no story on show, for the menu's Panels row)
  const h = this.addr(stories);
  const room = h !== location.hash && (/^#s=/.test(h) || /^#s=/.test(location.hash));
  if (this.session && how !== 'now' && !room) { this.urlLater = !!stories; return; }
  this.urlLater = null;
  if (!(how && this.hist[how] && this.hist[how](h))) this.hist.replace(h);
  this.chrome(stories);
};
// the title in the tab and the top bar: the app on the Stories screen, the story inside a story
HOST.chrome = function (stories) {
  // (no count of stories anywhere: "just say network stories, no number needed", the owner, 23 November 2026)
  const meta = this.meta(this.curKey), app = stories || !meta, exp = this.menu.at === 'experiments';
  document.body.classList.toggle('nostory', !this.curKey);   // (v219: the start page, no story started: nothing to play or explore)
  document.title = app ? this.menu.title() : meta.page;
  document.querySelector('#top .brand').innerHTML = app ? `Networks<span>${exp ? 'experiments' : 'the stories'}</span>` : `${meta.brand}<span>${meta.sub}</span>`;
  document.getElementById('pickTitle').textContent = this.menu.title();
  document.querySelector('#picker .lede').textContent = exp ? 'Stories in the making, short pieces and tests. They work as the stories do; the last card goes back.'
    : 'The same ideas, very different networks. Each story takes a few minutes, then it is yours to explore.';
};
// how many stories, in words up to twenty; an entry with intro (the tutorial) is not counted. Shown nowhere since v188 (no
// count of stories): kept for story packages built before it, whose headset Stories screen still says it
HOST.count = function () {
  const n = this.list.filter(s => !s.intro).length;
  return ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen',
    'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n - 1] || String(n);
};
// Sound check on the page's Stories screen (the headset has its own panel): what the sound
// system is doing, refreshed twice a second while open; #soundcheck in a link opens it
HOST.soundCheck = function (open) {
  const el = document.getElementById('sndcheck');
  el.hidden = !open;
  document.getElementById('btnSndCheck').setAttribute('aria-expanded', open ? 'true' : 'false');
  clearInterval(this.sndTimer);
  if (open) { this.sndTimer = setInterval(() => this.soundCheckShown(), 500); this.soundCheckShown(); }
};
HOST.soundCheckShown = function () {
  const el = document.getElementById('sndcheck');
  if (!el || el.hidden || HOST.picking === false) return;
  const p = HOST.audio.pref;
  el.querySelectorAll('[data-snd]').forEach(b => { if (/^(auto|webaudio|media)$/.test(b.dataset.snd)) b.setAttribute('aria-pressed', b.dataset.snd === p ? 'true' : 'false'); });
  // the sound effects (sfx.js) on or off and the narration on or off (in a shared room the room's), and the effects'
  // volume (this device's own)
  const fx = el.querySelector('[data-snd="sfx"]'), vol = el.querySelector('#sfxVol'), vo = el.querySelector('[data-snd="voice"]');
  if (fx && HOST.sfx) {
    const on = HOST.sfx.on(), t = 'Sound effects: ' + (on ? 'on' : 'off');
    fx.setAttribute('aria-pressed', on ? 'true' : 'false'); if (fx.textContent !== t) fx.textContent = t;
    if (document.activeElement !== vol) vol.value = String(Math.round(HOST.sfx.volume() * 100));
  }
  if (vo) { const on = HOST.xr.voice(), t = 'Narration: ' + (on ? 'on' : 'off'); vo.setAttribute('aria-pressed', on ? 'true' : 'false'); if (vo.textContent !== t) vo.textContent = t; }
  const t = HOST.audio.report().join('\n');
  const pre = el.querySelector('pre');
  if (pre.textContent !== t) pre.textContent = t;
};
// Repeat (Stories screen, page and headset): 'all' starts the next story when one ends (after
// the last, the first), 'one' starts the same story again; 'off' opens explore mode as usual.
// Remembered on this device, so a kiosk stays set up; #repeat=all or #repeat=one in a link sets it.
HOST.repeat = 'off';
try { HOST.repeat = localStorage.getItem('storyRepeat') || 'off'; } catch (e) { /* storage blocked */ }
HOST.setRepeat = function (mode) {
  this.repeat = /^(all|one)$/.test(mode) ? mode : 'off';
  try { localStorage.setItem('storyRepeat', this.repeat); } catch (e) { /* storage blocked */ }
  document.querySelectorAll('#picker [data-repeat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.repeat === this.repeat ? 'true' : 'false'));
  document.querySelector('#picker .repeat .hint').textContent = {
    off: 'Repeat all plays the stories one after another, without end. Repeat one plays the story you pick again and again.',
    all: 'Each story is followed by the next, and the last by the first.',
    one: 'The story you pick starts again each time it ends.',
  }[this.repeat];
};
// the buttons: pressing the lit one turns Repeat off
HOST.toggleRepeat = function (mode) { this.setRepeat(this.repeat === mode ? 'off' : mode); };
// Slideshow: a story waits at the end of each chapter, all its text shown, until Next goes on. On or off for every
// story (the Stories screen, the headset's menu: setGlobal, which also clears each story's own choice) or for one
// (its story panel, page and headset: set). Stories read on(key) every frame and put sig() in their panels'
// signatures; nothing is sent to them. Remembered on this device and never shared in a room (each person reads at
// their own pace; a stop still pauses a station for everyone at it, like a pause by hand).
// #slides=on or #slides=off in a link sets it for every story.
HOST.slides = (function () {
  let all = false, per = {}, sig = '';
  try {
    all = localStorage.getItem('slideshow') === 'on';
    const p = JSON.parse(localStorage.getItem('slideshowStories') || '{}');
    for (const s of HOST.list) if (p && typeof p[s.key] === 'boolean') per[s.key] = p[s.key];
  } catch (e) { /* storage blocked, or a bad value */ }
  const shown = () => {
    sig = (all ? 'A' : 'a') + Object.keys(per).sort().map(k => k + (per[k] ? 1 : 0)).join(',');
    const b = document.getElementById('btnSlidesAll');
    if (b) b.setAttribute('aria-pressed', all ? 'true' : 'false');
  };
  const save = () => {
    try { localStorage.setItem('slideshow', all ? 'on' : 'off'); localStorage.setItem('slideshowStories', JSON.stringify(per)); } catch (e) { /* storage blocked */ }
    shown();
  };
  shown();
  return {
    global: () => all,
    setGlobal(on) { all = !!on; per = {}; save(); },
    on: key => ((HOST.perfRun && HOST.perfRun.hold && HOST.perfRun.hold()) || (HOST.bench && HOST.bench.hold && HOST.bench.hold()) ? false : typeof per[key] === 'boolean' ? per[key] : all),   // (no stops while the performance run runs: perfrun.js)
    set(key, on) { per[key] = !!on; save(); },
    sig: () => sig,
  };
})();
// Panels per story in the headset (the owner, 29 October 2026: "i would want that for every story as an independent per
// story toggle maybe inside the clock menu"): 'shown' (the text and explore panel and the foot bar, as ever), 'controls'
// (only the foot bar: play and pause, the chapter arrows, the clock, Next; good with subtitles on) or 'hidden' (no story
// panel; the menu's Story tab still plays and pauses, and the menu stays, to switch back). Each story (and the studio)
// keeps its own. Outside a shared room this device's (xrPanels in localStorage); at a station in a room the station's, for everyone
// at that circle (shared.js, key st.<id>.ui; a station without it: shown). The menu's Panels row sets it for the story on
// show (each press the next), the page's Shared dialog per station. Stories read get(key) every frame in xrUpdate, beside
// the cards mode (cards hidden still hides both panels: the two are independent), and put sig(key) in their panels'
// signatures. #panels=shown|controls|hidden in a link sets it for the story the link opens. The Stories screen never
// changes with it.
HOST.panels = (function () {
  const MODES = ['shown', 'controls', 'hidden'], KEY = 'xrPanels', per = {};
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (p && typeof p === 'object') for (const k of Object.keys(p)) if (MODES.includes(p[k])) per[k] = p[k];
  } catch (e) { /* storage blocked, or a bad value */ }
  // at a station of this story in a shared room: the station's ('shown' when it has none); else null (this device's own)
  const room = key => (HOST.collab && HOST.collab.panels ? HOST.collab.panels(key) : null);
  const get = key => room(key) || per[key] || 'shown';
  return {
    MODES,
    get,
    set(key, v) {
      if (!key || !MODES.includes(v)) return false;
      if (HOST.collab && HOST.collab.setPanels && HOST.collab.setPanels(key, v)) return true;   // at its station: for everyone at that circle
      if (v === 'shown') delete per[key]; else per[key] = v;
      try { localStorage.setItem(KEY, JSON.stringify(per)); } catch (e) { /* storage blocked */ }
      return true;
    },
    next: key => MODES[(MODES.indexOf(get(key)) + 1) % MODES.length],   // (each press of the menu's row: the next)
    // (v328, the room's settings reset) this device's own choices forgotten: every story's panels shown again (a station's
    // in a room are the room's)
    defaults() { for (const k of Object.keys(per)) delete per[k]; try { localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } },
    own: key => per[key] || 'shown',   // (this device's own, also in a room)
    sig: key => get(key),
  };
})();
