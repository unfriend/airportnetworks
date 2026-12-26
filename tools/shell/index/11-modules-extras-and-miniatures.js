// a file of a package: packages/<key>/<path>?v=<its fingerprint> (plain, for a file the index does not list), so a
// changed file is fetched anew and an unchanged one comes from the cache
// The app's root, where its files are (17 December 2026, the one loader, plan row MR, row 10): the relay serves the app
// under s/<n>/ too (a room's fresh shared space: Quest Browser keeps one shared space per page address), so a page there
// is two folders down. The one test of it: HOST.mods fetches from it, and shared.js reads it (SG, appRoot) for
// version.json, peerjs.min.js and the relay's address, so a file has one address whichever page asks.
// HOST.appGen: this page's generation (0 at the app's own address); HOST.appRoot(): the app's address
HOST.appGen = (() => { const m = /\/s\/(\d{1,4})\/(?:index\.html)?$/.exec(location.pathname); return m ? +m[1] : 0; })();
HOST.appRoot = () => new URL(HOST.appGen ? '../../' : './', location.href).href;
// The shell's modules loaded on demand (v226; docs/agents/shell.md, "The shell's modules on demand"): real-world
// occlusion (occlusion.js) at a headset session's start, or before it where a headset can enter VR (in idle time after
// the boot, so a press in the session never waits for the file), with the extras (HOST.extras below: the spaceships among
// them since v373, extras/ships/); since the one loader (17
// December 2026, plan row MR, row 10) also the VR goggles' game (flight.js, HOST.flight, for a page that offers goggles:
// the studio, through HOST.flightLoad), people's bodies (bodies.js, HOST.bodies, after ik.js, whose makeIK poses them:
// shared.js, as a body is first wanted) and the output page (output.js, HOST.out: shared.js, as output starts), which
// had loaders of their own (the developer notebook, notes.js, a module here until the developer tools as folders, plan row
// MR, row 10, step 3, is a developer tool in extras/notebook/ since: HOST.mods.load('notes') asks the extras' slot below).
// Each is in sw.js's SHELL, so it is there offline, and is fetched from the app's root
// (HOST.appRoot), on a page under s/<n>/ too. Until it has come HOST.<name> is unset, and every call site already asks
// for it first.
// Each file runs as inline script, not inside HOST.quietly (a module sets HOST.quiet itself around the listeners that
// are the shell's, as occlusion.js and flight.js do), and is linked in to shared.js as it comes
// (HOST.shellLink, HOST.notesLink). load(name) resolves to the module or null. Review of v226: each is fetched as
// <file>?v=<its fingerprint>, stamped below by tools/release.mjs as stories/list.js's is, hashed as HOST.load hashes a
// story and run as inline script only when it is this release's: the service worker serves these files network first and
// a new one takes over at once, so a page that asks late (a headset entering VR an hour on) would otherwise run the next
// release's file against this release's shell; one of another release is refused for the page's life (HOST.live offers
// the reload). A failed fetch, or a file that ran and made no HOST.<name>, is tried again 30 s on at the earliest (so a
// room's presences do not fetch it at every message; since the one loader this holds for the goggles' flight, the bodies
// and the output page too, whose own loaders asked again at the next call)
HOST.quietly = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
HOST.mods = (function () {
  // (stamped from tools/app-files.mjs by node tools/release.mjs: never edited by hand)
  const FILES = { occlusion: 'occlusion.js', engine: 'engine.js', globeLand: 'globe-land.js', filmLayer: 'film-layer.js', flight: 'flight.js', chooser: 'chooser.js', ik: 'ik.js', bodies: 'bodies.js', out: 'output.js' };
  const HOW = {"chooser":{"link":"shellLink"},"ik":{"makes":"makeIK"},"bodies":{"after":["ik"]}};
  // (FILES: each module's file, by its name; HOW: what one needs loaded first (after), the global it makes in place of
  // HOST.<name> (makes: ik.js's makeIK) and the HOST.<link> it is handed as it comes (link, linked() below); what each is
  // and when it loads: tools/app-files.mjs's MODULES)
  const M = {}, AGAIN = 30000;
  // what a module made: HOST.<name>, or the global its HOW names (makes)
  const made = name => (HOW[name] && HOW[name].makes ? self[HOW[name].makes] : HOST[name]);
  // (7 December 2026) Parts engine.js keeps in files of their own, by the module that holds them (tools/engine/pack.mjs's
  // AWAY, which checks this line): the globe's land, 133 KB that only the globe stories draw, and (25 December 2026) the
  // film layer, what only the film stories run: their load, their files' reader and their lens. HOST.loadLate fetches such a
  // file beside engine.js, not after it, only for a story whose //#use lines name one of its parts; its parts then join
  // engine.js's (join), so HOST.engine.assemble puts that story together as its build's whole program
  const AWAY = {"globeLand":["GLOBE_LAND"],"filmLayer":["CARD","TURN","MODELS","LENS","FXK","fxMakers","FXMELT","fxLight","wayPath","wayRuler","wayHand","LOOK","FIT~2","DEF_MORE~2","xrZoom~2","loadTurns","loadSend","loadFilm","frameSets","frameDraw","labelEnd","benchHide"]};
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
  const MODS_FP = {"occlusion":"2a4de9ca4dd31303","engine":"8161764289989565","globeLand":"84e279caa44e43c0","filmLayer":"ae22a01aed95db9b","flight":"591610af20dee0c3","chooser":"bedcfafcbd70b715","ik":"5883262744a51d95","bodies":"9985b46cb6b10b86","out":"28f826f4223064d6"};   // (stamped by tools/release.mjs; a name it lacks, an unreleased checkout's, takes the file as it comes)
  // (a module handed a link, HOW's link: the takes HOST.shellLink; the notebook, HOST.notesLink, is handed its link by the
  // extras' slot, devLink)
  function linked(name) {
    const m = made(name), l = HOW[name] && HOW[name].link;
    try {
      if (l && m && m.link && HOST[l]) m.link(HOST[l]);
      if (name === 'engine' || AWAY[name]) join();
    } catch (e) { console.warn(FILES[name] + ' was not linked in:', e); }
    return m || null;
  }
  // (now: a file that failed is asked for again at once, not after AGAIN: HOST.loadLate's engine, as a story opens. A
  // module whose HOW names others it comes after (bodies.js after ik.js) loads them first; one of them missing is its
  // failure too. A name not in this table is asked of the extras' slot: a developer tool, an extra that sets HOST.<name>
  // (HOST.extras.tool, the developer tools as folders, plan row MR, row 10), so HOST.mods.load('<name>') and
  // HOST.<name> stay the one seam wherever its file lives; now for such a tool: the slot's tool(name, fresh), its index read
  // anew, the bench's start asking again)
  function load(name, now) {
    if (!FILES[name]) return HOST.extras && HOST.extras.tool ? HOST.extras.tool(name, !!now) : Promise.resolve(null);
    const r = M[name] || (M[name] = { p: null, done: false, failed: 0, refused: false });
    if (r.done || made(name)) { r.done = true; return Promise.resolve(made(name) || null); }   // (one already there, a test's stand-in among them: kept)
    if (r.p) return r.p;
    if (r.refused || (r.failed && !now && performance.now() - r.failed < AGAIN)) return Promise.resolve(null);
    const fp = MODS_FP[name] || '', fail = why => { r.p = null; r.failed = performance.now(); console.warn(FILES[name] + ' ' + why); return null; };
    return (r.p = (async () => {
      for (const a of (HOW[name] && HOW[name].after) || []) if (!(await load(a, now))) return fail('did not load: ' + FILES[a] + ', which it needs first, did not');
      let txt;
      try {
        const res = await fetch(HOST.appRoot() + FILES[name] + (fp ? '?v=' + fp : ''));
        if (!res.ok) throw new Error(String(res.status));
        txt = await res.text();
      } catch (e) { return fail('did not load'); }
      if (made(name)) { r.p = null; r.done = true; return linked(name); }   // (a stand-in set meanwhile)
      if (fp && HOST.fingerprint(txt) !== fp) { r.p = null; r.refused = true; console.warn(FILES[name] + ' on the server is of another release than this page: not run (reload the page)'); return null; }
      const s = document.createElement('script');
      s.textContent = txt + '\n//# sourceURL=' + new URL(FILES[name], HOST.appRoot()).href;
      document.head.appendChild(s); s.remove();
      if (!made(name)) return fail('ran but made no ' + (HOW[name] && HOW[name].makes ? HOW[name].makes : 'HOST.' + name));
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
    // which have come (for tests and the Debug tab), then each developer tool the extras' slot gave as <global>@<its folder's
    // fingerprint> (the developer tools as folders, plan row MR, row 10, step 6): the bench's report sends this list as mods,
    // so node tools/bench/bench.mjs status shows which bench a headset runs (its bench column)
    loaded: () => Object.keys(FILES).filter(k => M[k] && M[k].done).concat(HOST.extras ? HOST.extras.loaded().map(k => HOST.extras.meta(k)).filter(m => m && m.dev).map(m => m.global + '@' + m.fp) : []),
  };
})();
// The VR goggles' game (flight.js, v197; HOST.flight) by its old name: the built studio asks for it so (its goggles), and
// needs no rebuild for the one loader
HOST.flightLoad = () => HOST.mods.load('flight');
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
// run as inline script only when it is the index's), and gives it: the three controls kept for extras (the right stick
// clicked twice, 'stick2'; A, 'a'; and, for one that runs, B, 'b'; nothing without an extra that claims one; two or more
// claiming the double click are chosen from: chooser.js, v405), the one holder of the
// controllers (an extra flying, or the VR goggles' flight: its presses stopped before three.js and the shell, its ray the
// shell's, its stick no story's), a row in the headset menu, presence and quiet effects under its own key (x.<key>),
// presenter mode's stop, the Debug tab's line, the people list's words and start and stop by name (the studio's
// goggles). The shell, the engine and the studio ask only this slot, never a named extra: with extras/ empty, or an
// extra's folder gone (its entry still listed: left out, one console note), nothing is offered and nothing fails.
// Developer tools (extra.json's dev: true, the developer tools as folders, plan row MR, row 10): an extra whose file sets
// one HOST member (its global, as notes.js sets HOST.notes) instead of registering. It is loaded only by name (HOST.mods.load
// of its global, which asks tool() here), never at a headset session; it has no controls, menu row, presence or effects,
// and the frame, the session, the menu, the Debug tab's lines and the people list pass it by; it is handed shared.js's link
// its link names ('shell': HOST.shellLink, 'notes': HOST.notesLink). It never replaces a member HOST already has: one
// there at the index's first read (the shell's, or a stand-in set that early) refuses the tool and is given as it is; one
// set later (a test's stand-in) is kept as the tool, as HOST.mods keeps a stand-in. Either way nothing is fetched. Its needs is required, so a shell from before developer tools,
// which does not know dev, lists it refused instead of loading it as a game. Every extra's files come from the app's one
// root (HOST.appRoot), as the modules' do, on a page under s/<n>/ too.
HOST.extras = (function () {
  const API = 1, AGAIN = 30000, KEY = /^[a-z][a-z0-9-]{1,30}$/, HEX = /^[0-9a-f]{16}$/, SCRIPT = /^[a-z0-9][a-z0-9_-]*\.js$/, CONTROLS = ['stick2', 'a', 'b'];
  const GLOBAL = /^[A-Za-z_$][\w$]{0,40}$/, LINKS = ['shell', 'notes'];
  // all: the index's entries; made: the extras registered here, key -> { m, api }; ld: each load; hold: the controllers'
  // holder; L: shared.js's link (HOST.extras.link); wait: a control's press waiting for its extra to come; aWas: A as last
  // seen, per controller; said: the console notes given (one an extra); logged: the hooks' throws put in the room's log;
  // ctl: does any extra here claim a control? by: the one being brought out (bring); threw: a hook of it threw
  // gone: key -> the fingerprint of an entry whose files the server does not have (404: its folder deleted, the index
  // not scanned again), left out for this page
  // own: the globals HOST already had when the index was first read (a developer tool naming one is refused); goneDev: key ->
  // the global of a developer tool whose files were found gone (tool(name, fresh) forgets that, the bench's start)
  const X = { all: [], tools: '', read: false, fail: false, reading: null, made: {}, ld: {}, hold: null, L: null, wait: {}, aWas: new WeakMap(), said: {}, logged: new Set(), cur: '', gone: {}, goneDev: {}, own: new Set(), ownRead: false, ctl: false, by: '', threw: false };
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
    // (a developer tool: its global, its link, its needs required; no control, menu row or room part, whatever it says)
    if (o.dev === true) {
      if (!GLOBAL.test(o.global || '') || !Number.isInteger(o.needs) || (o.link !== undefined && !LINKS.includes(o.link))) return null;
      Object.assign(m, { dev: true, global: o.global, link: o.link || '', controls: [], menu: null, room: false });
    }
    if (o.api > API || (Number.isInteger(o.needs) && !!me.id && o.needs > me.n)) m.refused = true;
    return m;
  }
  // (a fetch that gives up after ms, its body read included: a connection that stalls instead of failing ends as a
  // failure like any other, so the bench's start, which asks again only once a load has ended, is never left waiting)
  const timed = async (u, o, ms, body) => {
    const c = typeof AbortController === 'function' ? new AbortController() : null, t = c ? setTimeout(() => c.abort(), ms) : 0;
    try { const r = await fetch(u, c ? Object.assign({}, o, { signal: c.signal }) : o); return { r, b: r.ok ? await r[body]() : null }; } finally { clearTimeout(t); }
  };
  // read extras/index.json (again): true when the list changed. One already registered here stays as it runs
  function read() {
    if (X.reading) return X.reading;
    if (location.protocol === 'file:') return Promise.resolve(false);
    return (X.reading = (async () => {
      let j = null;
      try { const { r, b } = await timed(HOST.appRoot() + 'extras/index.json', { cache: 'no-store' }, 20000, 'json'); if (r.ok) j = b; } catch (e) { /* no extras here, or no answer in 20 s */ }
      X.reading = null;
      X.fail = !(j && typeof j === 'object' && Array.isArray(j.extras));
      if (X.fail && X.read) return false;   // (offline, or a failed fetch: the list as last read)
      const all = [];
      // (two developer tools with one global: the first listed keeps it, as the scan says)
      if (!X.fail) for (const o of j.extras) { const m = entry(o); if (m && X.gone[m.key] !== m.fp && !all.some(x => x.key === m.key || (m.dev && x.dev && x.global === m.global))) all.push(m); }
      // (a developer tool whose global HOST already had at the first read that came is taken for the shell's member: the
      // tool refused for this page, one console note, and tool() gives the member as it is; the scan refuses a global the
      // shell sets before it gets here)
      for (const m of all) {
        if (!m.dev || X.made[m.key]) continue;
        if (!X.ownRead && HOST[m.global] !== undefined) X.own.add(m.global);
        if (X.own.has(m.global)) { m.refused = true; note(m.key, 'sets HOST.' + m.global + ', which the shell has: refused'); }
      }
      if (!X.fail) X.ownRead = true;
      const was = JSON.stringify(X.all);
      X.all = all; X.read = true; X.ctl = all.some(m => !m.refused && m.controls.length > 0); toolsNow();
      return was !== JSON.stringify(all);
    })());
  }
  // (the developer tools listed here and not refused, by their globals: listed(name), and the menu's signature, which redraws
  // an open menu as the index is read or a tool's files are found gone; the developer tools as folders, row 10, step 4)
  function toolsNow() { X.tools = X.all.filter(m => m.dev && !m.refused).map(m => m.global).join(','); }
  const first = read();
  const meta = key => X.all.find(m => m.key === key) || null;
  const url = (key, f) => { const m = meta(key), fp = m && m.files[f]; return HOST.appRoot() + 'extras/' + key + '/' + f + (fp ? '?v=' + fp : ''); };
  // the extras that claim a control ('stick2', 'a', 'b'), listed and not refused here, in the index's order (v405: several
  // may; until then the first listed kept it), and the first of them, or ''
  const claimants = c => X.all.filter(x => !x.refused && x.controls.includes(c)).map(x => x.key);
  const owner = c => claimants(c)[0] || '';
  const both2 = (a, b) => { const x = meta(a), y = meta(b); return !!(x && y && a !== b && x.controls.includes('stick2') && y.controls.includes('stick2')); };
  // is the chooser up (chooser.js, HOST.chooser: which extra the double click brings out)? The right controller is its then
  const choosing = () => { const K = HOST.chooser; return !!(K && typeof K.on === 'function' && K.on()); };
  // how the right stick brings this extra out, for its words ('' when it claims no double click): with others beside it
  // the double click asks which
  const how = key => { const ks = claimants('stick2'); return !ks.includes(key) ? '' : ks.length > 1 ? 'click the right stick twice and choose it' : 'click the right stick twice'; };
  // load an extra (its sounds' file first, then its entry, which registers it): resolves to its api, or null. A file
  // that did not come, is not the one the index names (a deploy half done) or ran and registered nothing is tried
  // again AGAIN on at the earliest, with one console note. One the server does not have (404 or 410: its folder gone,
  // the index not scanned again) is left out for this page, as if not listed (an index scanned again with it brings it
  // back): one console note, no notice, nothing else
  // A developer tool's file sets HOST.<its global> instead (devMade: one already there, a test's stand-in, is kept and
  // nothing fetched)
  function load(key) {
    const m = meta(key);
    if (!m || m.refused) return Promise.resolve(null);
    if (X.made[key]) return Promise.resolve(X.made[key].api);
    if (m.dev && devMade(m)) return Promise.resolve(X.made[key].api);
    const r = X.ld[key] || (X.ld[key] = { p: null, failed: 0, why: '' });
    if (r.p) return r.p;
    if (r.failed && performance.now() - r.failed < AGAIN) return Promise.resolve(null);
    const fail = why => { r.p = null; r.failed = performance.now(); r.why = why; note(key, why); return null; };
    return (r.p = (async () => {
      for (const f of [m.sounds, m.entry].filter(Boolean)) {
        let txt;
        let st = 0;
        try { const { r: res, b } = await timed(url(key, f), {}, 60000, 'text'); st = res.status; if (!res.ok) throw new Error(String(st)); txt = b; } catch (e) {
          if (st === 404 || st === 410) { X.gone[key] = m.fp; if (m.dev) X.goneDev[key] = m.global; X.all = X.all.filter(x => x !== m); toolsNow(); }
          return fail('did not load (' + f + (st ? ', ' + st : e && e.name === 'AbortError' ? ', no answer in 60 s' : '') + ')');
        }
        if (X.made[key] || (m.dev && devMade(m))) break;   // (registered or set meanwhile: a test's stand-in)
        if (HOST.fingerprint(txt) !== m.files[f]) return fail('is not the one the index names (' + f + '): not run');
        const s = document.createElement('script');
        s.textContent = txt + '\n//# sourceURL=' + url(key, f);
        X.cur = key;   // (an entry that registers without its key is the one running now: register(factory))
        try { document.head.appendChild(s); } finally { X.cur = ''; }
        s.remove();
      }
      if (m.dev && !X.made[key] && !devMade(m)) return fail('ran but set no HOST.' + m.global);
      if (!X.made[key]) return fail('ran but did not register');
      r.p = null;
      return X.made[key].api;
    })());
  }
  // a headset session begins or is asked for (HOST.mods.xr): every listed extra, after the index (no developer tool)
  // (and, where the double click has more than one to choose from, the chooser, chooser.js)
  const xr = () => first.then(() => Promise.all(X.all.filter(m => !m.refused && !m.dev).map(m => load(m.key)).concat(claimants('stick2').length > 1 ? [HOST.mods.load('chooser')] : [])));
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
      // (v405: another that claims the double click too is no reason: it is put away as this one comes out, bring)
      busy: () => (X.hold && X.hold.key !== key && !both2(X.hold.key, key) ? X.hold.why || 'Not while something else has your controllers.' : ''),
      choosing, how: () => how(key),
      quietly: fn => HOST.quietly(fn),
    };
  }
  // an extra's entry file calls this: its factory runs once, with HOST.quiet set (its listeners are the shell's). Its key
  // may be left out (register(factory): the extra whose file runs now, so a copied folder needs no edit)
  function register(key, factory) {
    if (typeof key === 'function') { factory = key; key = X.cur; }
    const m = meta(key);
    if (m && m.dev) { note(key, 'is a developer tool: it sets HOST.' + m.global + ', it does not register'); return null; }
    if (!m || m.refused || typeof factory !== 'function') { note(key, 'registered but the index does not list it here'); return null; }
    if (X.made[key]) return X.made[key].api;
    let api = null;
    try { api = HOST.quietly(() => factory(context(m))); } catch (e) { console.warn('The extra ' + key + ' did not start:', e); return null; }
    if (!api || typeof api !== 'object') { note(key, 'gave the shell nothing'); return null; }
    X.made[key] = { m, api };
    if (X.L && typeof api.link === 'function') try { api.link(linkFor(key)); } catch (e) { console.warn('The extra ' + key + ' was not linked in:', e); }
    return api;
  }
  // a developer tool's member, once HOST has it: kept as made and handed its link (devLink)
  function devMade(m) {
    const api = HOST[m.global];
    if (api === undefined || api === null) return false;
    if (!X.made[m.key]) { X.made[m.key] = { m, api }; devLink(X.made[m.key]); }
    return true;
  }
  // (shared.js's link a developer tool's link names: 'shell' the extras' own, HOST.shellLink; 'notes' HOST.notesLink)
  function devLink(E) {
    const l = E.m.link === 'notes' ? HOST.notesLink : E.m.link === 'shell' ? X.L || HOST.shellLink : null;
    if (l && E.api && typeof E.api.link === 'function') try { E.api.link(l); } catch (e) { console.warn('The extra ' + E.m.key + ' was not linked in:', e); }
  }
  // a developer tool by its global (HOST.mods.load of a name not in its table): HOST.<name>, loaded first (once, from the
  // app's root, checked against the index's fingerprint) when it is not here; null when none is listed here or it did not
  // load. A refused one gives the member HOST has (one there at the first read: never fetched over), else null.
  // fresh (HOST.mods.load(name, true): the bench's start asking again while bench mode is wanted, the developer tools as
  // folders, plan row MR, row 10, step 6): the index read anew, a 404 of this tool's files forgotten and the 30 s after a
  // failed fetch passed by, so a tool that was slow, missing or half deployed comes as soon as the server has it
  function tool(name, fresh) {
    if (fresh) for (const k of Object.keys(X.goneDev)) if (X.goneDev[k] === name) { delete X.gone[k]; delete X.goneDev[k]; }
    return (fresh ? read().catch(() => false) : X.read ? Promise.resolve() : first.catch(() => false)).then(() => {
      const m = X.all.find(x => x.dev && x.global === name);
      if (!m) return null;
      if (m.refused) return HOST[name] == null ? null : HOST[name];
      if (fresh && X.ld[m.key] && !X.ld[m.key].p) X.ld[m.key].failed = 0;
      return load(m.key).then(api => (api == null ? null : HOST[m.global] || null));
    });
  }
  // why a developer tool is not here yet, in plain words ('' when HOST.<name> is): the bench's start says it while it waits
  function why(name) {
    if (HOST[name] != null) return '';
    if (!X.read) return 'waiting for the list of extras (extras/index.json)';
    const m = X.all.find(x => x.dev && x.global === name), k = m ? m.key : Object.keys(X.goneDev).find(x => X.goneDev[x] === name), r = k && X.ld[k];
    if (!m) return k ? 'its file is not on the server (' + ((r && r.why) || '404').replace(/^did not load \(|\)$/g, '') + ')' : X.fail ? 'the list of extras (extras/index.json) did not load' : 'the list of extras does not name it';
    if (m.refused) return 'the list of extras names one this page cannot take (for a newer release)';
    return r && r.p ? 'loading its file (extras/' + m.key + '/' + m.entry + ')' : r && r.failed ? 'its file ' + (r.why || 'did not load') : 'not asked for yet';
  }
  // each extra here, in the index's order (the developer tools passed by: they have no hooks of the slot's)
  const each = fn => { for (const m of X.all) { const E = X.made[m.key]; if (E && !m.dev) fn(E.api, m); } };
  // (a hook of one, its throw noted once and never in the way; nothing made a call: the frame's hooks go through it)
  const NONE = [], call = (api, name, args, key) => { if (typeof api[name] !== 'function') return undefined; try { return api[name].apply(api, args || NONE); } catch (e) { X.threw = true; note(key, name + ' failed: ' + (e && e.message)); return undefined; } };
  const runs = key => { const E = X.made[key]; return !!(E && !E.m.dev && call(E.api, 'running', NONE, key)); };
  // ---- the controllers' holder: one at a time (an extra flying, the flight's goggles). h: { claims(src, kind), steers(src),
  // why (said to an extra that asks while this one holds them), let(by) (another took them, or the shell stops it) }
  function hold(key, h) {
    const was = X.hold;
    X.hold = Object.assign({}, h || {}, { key });
    if (X.by === key && was && both2(was.key, key)) return true;   // (brought out in its place: bring stops it, or gives them back)
    if (was && was.key !== key && typeof was.let === 'function') try { was.let(key); } catch (e) { /* never in the way */ }
    return true;
  }
  function release(key) { if (X.hold && X.hold.key === key) X.hold = null; }
  // While the chooser is up the right controller is the chooser's, whoever holds it: its stick no story's, no walking's and
  // no extra's, its grip nobody's; its trigger goes on to three.js and the story, whose ray there is the shell's (shared.js's
  // ray and press), so it presses a plate or nothing. (The left one, and hands, as ever: a ray of theirs on a plate is the shell's)
  const mine = src => !!src && src.handedness === 'right' && !src.hand;
  const claims = (src, kind) => { if (mine(src) && choosing()) return kind !== 'select'; const H = X.hold; try { return !!(H && src && typeof H.claims === 'function' && H.claims(src, kind)); } catch (e) { return false; } };
  const steers = src => { if (mine(src) && choosing()) return true; const H = X.hold; try { return !!(H && src && (typeof H.steers === 'function' ? H.steers(src) : claims(src))); } catch (e) { return false; } };
  // a gamepad's thumbstick: xr-standard's axes 2 and 3, a pad with only two its 0 and 1; missing or not finite, 0
  function axes(gp) {
    const a = gp && gp.axes;
    if (!a || !a.length) return [0, 0];
    const i = a.length >= 4 ? 2 : 0, f = v => (Number.isFinite(v) ? v : 0);
    return [f(a[i]), f(a[i + 1])];
  }
  // ---- the controls: a press goes to the extra that claims it (fetched first if it is not here: the press answered
  // as it comes, if the session still runs; presses meanwhile are that one press; one that cannot come says so, unless
  // its files are gone from the server: then nothing). In presenter mode a headset that is not the presenter starts
  // nothing (one running may stop). A ('a') and B ('b') are pressed for many things and an extra may want them only while
  // it runs (the spaceship's boost): their press is quiet (no notice, no log line, no menu redraw) unless the extra's
  // input says it acted (returns true).
  // v405, several may claim one: A and B go to the one that runs; with none running A to the first listed, B to nobody.
  // The right stick's double click with two or more claiming it opens the chooser, or closes it (askWhich)
  const goes = c => { const ks = claimants(c); for (const k of ks) if (runs(k)) return k; return c === 'b' ? '' : ks[0] || ''; };
  function askWhich(keys, why) {
    const L = X.L, K = HOST.chooser, on = keys.find(runs);
    if (choosing()) return K.close('twice');
    // (presenter mode: nothing to choose; one still out is put away by itself, as before)
    if (L && L.pres && L.pres()) { if (on) return hand('stick2', on, why); if (L.presSay) L.presSay(); return true; }
    // (something else has the controllers, the VR goggles' flight: it says so and keeps them)
    if (X.hold && !keys.includes(X.hold.key)) { if (L && L.notice) L.notice('Not now', X.hold.why || 'Something else has your controllers.', 3500); return true; }
    if (K) { K.open(keys, why); return true; }
    if (X.wait['?']) return true;   // (no extra's key: its fetch under way)
    const s = HOST.session;
    X.wait['?'] = true;
    HOST.mods.load('chooser').then(M => {
      X.wait['?'] = false;
      if (!(HOST.session === s && s)) return;
      if (M) askWhich(claimants('stick2'), why);
      else if (L && L.notice) L.notice('What to bring out', 'That did not load: check the connection, or reload the page. The menu\'s Settings tab has each one too.', 4000);
    });
    return true;
  }
  function press(control, why) {
    const two = control === 'stick2' ? claimants(control) : null;
    if (two && two.length > 1) return askWhich(two, why);
    if (choosing() && control !== 'stick2') return HOST.chooser.act(control);
    const key = goes(control);
    if (!key || (control !== 'stick2' && X.hold && X.hold.key !== key)) return false;
    return hand(control, key, why);
  }
  // is a press of B wanted now (the chooser up, or an extra running that claims it, no other holding the controllers)? The
  // frame-rate read-out's double press stands back then (shared.js's sticks)
  const wants = control => { if (choosing()) return true; const k = goes(control); return !!k && !(X.hold && X.hold.key !== k); };
  function hand(control, key, why) {
    const m = meta(key);
    if (!m) return false;
    const L = X.L, quiet = control !== 'stick2';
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
  // held as its controller appears counts nothing), never while another holds the controllers; to the chooser while it is up
  function aStep(s) {
    if (!X.ctl) return;
    let list = null;
    try { list = s && s.inputSources; } catch (e) { /* gone */ }
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      const x = list[i], b = x && !x.hand && x.handedness === 'right' && x.gamepad && x.gamepad.buttons;
      if (!b) continue;
      const on = !!(b[4] && b[4].pressed), was = X.aWas.get(x);
      X.aWas.set(x, on);
      if (on && was === false) press('a', 'button');
    }
  }
  // brings one out by its hook (start, or the menu row's toggle): '' or why not. Only one of those the double click brings
  // out is out at a time: once this one has come another is stopped ('switch': it goes quietly); refused (its words, a
  // toggle's false, a throw), the other stays out and keeps the controllers
  function bring(key, hook, why) {
    const api = X.made[key].api, was = X.hold;
    if (typeof api[hook] !== 'function') return '';   // (it has none: nothing comes, nothing goes)
    const no = str(call(api, 'whyNot', NONE, key), 300, '');
    X.by = key; X.threw = false;
    const r = call(api, hook, [why], key);
    X.by = '';
    const not = typeof r === 'string' ? r : no || (r === false || X.threw ? 'It could not start.' : '');
    if (!not) each((a, m) => { if (both2(m.key, key) && runs(m.key)) call(a, 'stop', ['switch'], m.key); });
    else if (was && both2(was.key, key) && X.hold && X.hold.key === key) X.hold = was;
    return not;
  }
  // why an extra cannot be brought out now, in words, or '' (presenter mode, then its own whyNot)
  function whyOf(api, key) {
    const L = X.L;
    if (L && L.pres && L.pres()) return 'Not while presenter mode is on: only the presenter acts in the scene.';
    return str(call(api, 'whyNot', [], key), 300, '');
  }
  // what the chooser asks of the slot (chooser.js): the extras to choose from, which runs, why one cannot come, its card
  // (its card hook: { object, step(dt, t, hot), title, line }; null: not there yet; false: it has none, or it threw), and take(key): brought out, or put away if it runs ('' done,
  // else why not)
  const FRONT = {
    keys: () => claimants('stick2'), runs, here: key => !!X.made[key], load,
    title: key => { const m = meta(key); return m ? (m.menu && m.menu.label) || m.title : key; },
    why: key => { const E = X.made[key], r = X.ld[key]; return E ? whyOf(E.api, key) : r && r.failed && !r.p ? 'It did not load: check the connection.' : ''; },
    card: key => { const E = X.made[key]; if (!E) return null; const c = call(E.api, 'card', NONE, key); return c === undefined ? false : c && typeof c === 'object' ? c : null; },
    take(key) {
      const E = X.made[key], L = X.L;
      if (!E) { load(key); return 'Still loading: try again in a moment.'; }
      let r = '';
      if (runs(key)) call(E.api, typeof E.api.toggle === 'function' ? 'toggle' : 'stop', ['chooser'], key);
      else r = bring(key, typeof E.api.start === 'function' ? 'start' : 'toggle', 'chooser');
      if (L && L.changed) L.changed();
      return r;
    },
  };
  // a headset session begins or ends (HOST.session set): each extra here hears it (its session hook), the chooser gone
  if (HOST.xr && HOST.xr.watch) { const w0 = HOST.xr.watch; HOST.xr.watch = function (v) { if (HOST.chooser) HOST.chooser.drop(); each((api, m) => call(api, 'session', [v], m.key)); return w0.apply(this, arguments); }; }
  return {
    api: API, read, ready: ms => Promise.race([first.catch(() => false), new Promise(r => setTimeout(r, ms))]),
    // the listed extras (a copy each), one's entry, the api of one registered here (null: not here)
    list: () => X.all.map(m => Object.assign({}, m)), meta: key => { const m = meta(key); return m ? Object.assign({}, m) : null; },
    get: key => (X.made[key] ? X.made[key].api : null),
    load, xr, register, url, owner, press, tool, why,
    // (v405) every extra that claims a control; how(key): how the right stick brings it out, in words; is the chooser up;
    // is a press of B wanted (wants('b')); what the chooser asks of the slot
    claimants, how, choosing, wants, front: () => FRONT,
    // is a developer tool with this global here to be loaded (listed and not refused), or is HOST.<name> already here (a
    // stand-in, or one a refused tool leaves as it is)? So the shell offers a tool only where it can come: developer mode's
    // cards and the headset menu's buttons offer the performance run only when it is listed (the developer tools as folders,
    // plan row MR, row 10, step 4). false before the index was first read (the menu's signature redraws once it is)
    listed: name => HOST[name] != null || X.all.some(m => m.dev && !m.refused && m.global === name),
    // each listed extra's fingerprint here, { key: fp } (the refused ones left out; null before the index was first read):
    // the bench's automatic plans compare them with the shell's id, so a changed extra, a developer tool among them, posts
    // the short run
    fps: () => (X.read ? Object.fromEntries(X.all.filter(m => !m.refused).map(m => [m.key, m.fp])) : null),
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
      if (m.dev) return 'a developer tool';   // (never started by name: the studio's goggles do not list one)
      if (m.refused) return say(m.title, m.title + ' needs a newer version of the app.');
      if (L && L.pres && L.pres()) { if (L.presSay) L.presSay(); return 'presenter'; }
      if (!X.made[key]) { load(key).then(api => { if (api) HOST.extras.start(key, why); else if (X.gone[key] === m.fp) say('Not on this device', 'This headset has no extra called ' + key + '.'); else say(m.title, m.title + ' did not load: check the connection, or reload the page.'); }); return ''; }
      const r = runs(key) ? call(X.made[key].api, 'start', [why || ''], key) : bring(key, 'start', why || '');
      if (L && L.changed) L.changed();
      return typeof r === 'string' ? r : '';
    },
    stop(why) { if (choosing()) HOST.chooser.close(why || 'stop'); each((api, m) => { if (runs(m.key)) call(api, 'stop', [why || ''], m.key); }); },
    // once a frame of a headset session (index.html's moving with the sticks, with the frame dressed), before any callback draws
    frame(s, t, f) {
      aStep(s);
      if (HOST.chooser) try { HOST.chooser.frame(s, t, f); } catch (e) { HOST.chooser.drop(); note('chooser', 'frame failed: ' + (e && e.message)); }   // (first: what it brings out starts this frame)
      for (let i = 0; i < X.all.length; i++) {
        const E = X.all[i].dev ? null : X.made[X.all[i].key];
        if (E && typeof E.api.frame === 'function') try { E.api.frame(s, t, f); } catch (e) { note(E.m.key, 'frame failed: ' + (e && e.message)); }
      }
    },
    // before a story is disposed (HOST.teardown) and as the shell's Stories screen ends (home.js): their objects out of its scene
    detach() { if (HOST.chooser) HOST.chooser.drop(); each((api, m) => call(api, 'detach', [], m.key)); },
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
      const out = [];
      each((api, m) => {
        if (!m.menu) return;
        const w = call(api, 'menu', [], m.key) || {}, on = !!w.on, why = on ? '' : whyOf(api, m.key);
        out.push({ key: m.key, label: str(w.label, 60, m.menu.label), on, note: str(w.note, 300, m.menu.note), why });
      });
      return out;
    },
    act(key, why) {
      const E = X.made[key], L = X.L;
      if (!E) return false;
      if (L && L.pres && L.pres() && !runs(key)) { if (L.presSay) L.presSay(); return true; }
      if (runs(key)) call(E.api, 'toggle', [why || 'menu'], key); else bring(key, 'toggle', why || 'menu');
      if (L && L.changed) L.changed();
      return true;
    },
    // the Debug tab's lines, the Shared dialog's people list (what each extra says of someone), the menu's signature part
    lines: () => { const out = []; each((api, m) => { const l = call(api, 'line', [], m.key); if (typeof l === 'string' && l) out.push(m.title + ': ' + l); }); return out; },
    person: id => { const out = []; each((api, m) => { const p = call(api, 'person', [id], m.key); if (typeof p === 'string' && p) out.push(p); }); return out.join(' · '); },
    sig: () => Object.keys(X.made).filter(k => !X.made[k].m.dev).join(',') + '|' + (X.hold ? X.hold.key : '') + '|' + X.tools,
    // shared.js links itself in at its end (its link: xsend, pres, presSay besides the shell link's own); a developer tool
    // here is handed the link its link names
    link(L) {
      X.L = L || null;
      each((api, m) => { if (typeof api.link === 'function') call(api, 'link', [linkFor(m.key)], m.key); });
      for (const m of X.all) if (m.dev && X.made[m.key]) devLink(X.made[m.key]);
    },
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
  if (!k || k === 'all' || this.page(k)) return 'lowpoly.js';   // (All stories', and a page's: HOST.page)
  const m = this.packages && this.packages.get(k);
  if (m) return m.minis ? this.pkgUrl(k, m.minis) : '';
  return /^[a-z][a-z0-9-]{1,30}$/.test(k) ? 'packages/' + k + '/minis.js' : '';
};
