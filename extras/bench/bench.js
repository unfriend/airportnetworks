// extras/bench/bench.js: since v381 a developer tool of the extras' slot, in a folder of its own (extras/bench/README.md,
// tools/bench/SPEC.md 46); until then the shell's module bench.js at the app's root, with the same code.
// A change in this folder alone is no release: an idle bench headset takes it by itself (servedX below, SPEC 46.3).
// The headset bench (HOST.bench, v232; tools/bench/SPEC.md, docs/agents/shell.md "The headset bench"). The owner, 28 November
// 2026: "We just put the Quest into some mode, and then it accepts commands from you or from some JSON file from the relay
// so you can test whatever you just need", "with and without adb"; "my headset is set to 4 hours anyway and the sensor is
// covered". Bench mode is this device's own, developer mode only, never in a shared room and never on the main site: it
// asks the relay (started with --bench) for jobs by long poll (GET /api/bench/next, the relay's password as a Bearer
// header), runs each job's steps from a fixed list of commands (report, open, seek, play, pause, explore, set, measure,
// rays, pic, probe, script, wait, reload), and posts the result back. A probe is a file of bench/probes/ loaded by name
// from this origin. The one exception to committed code (the owner, 28 November 2026: "can also be uncommitted code if
// that makes things faster") is a script step (SPEC 14): its code run as a probe is, only when the relay it came from
// says it was started with --bench-scripts (which always needs the password), never on the main site, only while bench
// mode is on, and never from the automatic plan. Nothing else here turns a job's field into code. The headset settings a job sets are borrowed (benchBorrow) and put back as it ends, after a crash or a reload
// too. Segments are measured by perfrun.js's recorder (HOST.perfRun.rec); the eye picture is read back as the notebook
// reads it (notes.js grab); pretend controller rays go through the groups three.js owns, from index.html's one seam
// (makeRenderer's frame wrapper: pre before the story's frame, post after it). Nothing here is a room's, a story's state
// or a stored setting of the owner's. The fixed view (v233, SPEC 15; the owner: "make sure that every story is always in
// front of the headset at the same place so we get measurable results; the headset could be in any position"): while a
// job with a session runs, the shell answers three.js from a space carried with the head (HOST.xr.benchView), so the head
// reads level at 1.6 m facing -z however the headset lies, and the story is recentred there; anchors are lent for the job
// (HOST.anchor.pause). v234 (the owner: "be sure to recenter again once I placed the headset stable on a table"): each
// placement waits until the headset has lain still (STILL), and a measured stretch records how far the head moved
// (HOST.xr.benchMove); the shipped plans borrow occlusion off and the rest that changes the picture or the rate by itself.
// v238 (the owner's log worn: the exposome at half rate while the scene filled the view, which the fixed view never showed):
// two more views from the same mechanism, near (the head moved toward the scene's centre to a third of the way) and inside
// (the head at the ball's centre), as a job's view and as a step (view), so one job measures all three; a step (ctl) sets a
// built story's explore control by its key, refused for a key or value the scene does not list.
// v239 (the owner, a Quest back from a shared room held "in a shared room" and took no job: "make it exit a room when bench
// mode starts"): bench mode leaves a shared room it finds, once a joining, with the room's own leave (HOST.collab.bench.out:
// as Leave, but the room kept on this device is not marked left, so nothing stored changes for good), and while it is on
// the page joins none by itself (shared.js: no rejoin, no join by place, not the room an address names). The room left is
// said in the status's why for a minute and in the report (left). "held: in a shared room" stays only for the moment before.
// v240 (the owner's Quest 3: a job taken a minute before the page noticed a package update measured the old files, and the
// automatic plan then queued twenty minutes ahead of the cloud's next jobs): before a job is taken and before each open the
// page reads what the site serves (version.json, packages/index.json past every cache, HOST.packages.read) and opens the
// new files; a job the page cannot run on the served shell is handed back while it reloads. After a change to packages
// only, the automatic plan measures only the changed stories; at most one automatic plan is queued for a headset, and none
// is posted while a cloud job waits or runs (the relay also hands the cloud's jobs out first).
// Step 1c (December 2026, SPEC 34; the owner: "running a 45 minute test after each dev release is too much anyway, shorten
// that test run and only run long versions of it when the headset is idle"): after a new shell the short run
// (bench/plans/after.json: every story opened, explore measured 5 s) at once; the long plan (<benchPlan>.json) only after
// 15 quiet minutes, one part at a time, the cloud's jobs first, at most once a shell (benchLong). Every ask names this
// page's boot, so the relay fails a job this page dropped (its result lost to a relay restart) as lost.
// The shorter loop (30 November 2026, SPEC 21 to 26): A/B in one job behind a switch the story reads (HOST.bench.ab, the ab
// step, SPEC 23), the counts a frame draws an eye per chapter and the run's uploads (the budget step, 25), a note's snapshot
// reproduced (the replay step, 24.4), the relay's overlay of story files taken with its secret as a cookie (benchOv, 22.3),
// and a screen wake lock on a phone (26.5). None of it is stored, in a room's state or a story's.
// (loaded on demand, HOST.mods: run with HOST.quiet set, so its listeners and timers are the shell's)
HOST.bench = (HOST.quietly || (fn => fn()))(function () {
  'use strict';
  const DENY = 'stories.lbi-netmed.com';   // (BENCH_DENY: the main site, whatever its relay says)
  const G = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* storage blocked or full */ } };
  const getJ = k => G(() => JSON.parse(get(k) || 'null'), null);
  const now = () => performance.now();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const r2 = v => (v == null || !isFinite(v) ? null : Math.round(v * 100) / 100);
  const app = () => G(() => HOST.cur.collab.APP, null);
  const xrNow = () => (HOST.session ? (/ar/i.test(HOST.mode || '') && !/vr/i.test(HOST.mode || '') ? 'ar' : 'vr') : '');
  const KEYRE = /^[a-z][a-z0-9-]{0,31}$/, NAMERE = /^[\w .-]{1,80}$/, HOURS = 12;
  const VIEWS = ['fixed', 'near', 'inside', 'asis'], PICS = 20;   // (a job's views, SPEC 15 and 16; a job's pictures at most)
  const OUTMAX = 64 << 10;

  // ------------------------------------------------------------------ state --
  // on, until: bench mode and when it ends by itself; hs: this device's id; want: what #benchEnter asks for; plan: the plan
  // run after an update; phase, why: what the bar and the line say; job: the job running; press: #benchEnter's presses;
  // misses, cuts: asks that went unanswered, long polls cut short; waiting: jobs queued that need a session
  const B = { on: false, until: 0, hs: '', want: 'ar', plan: 'dev', phase: 'off', why: '', job: null, press: { n: 0, trusted: false, at: 0, err: '' },
    misses: 0, cuts: 0, waiting: 0, auto: null, scripts: false, loop: 0, ac: null, relay: null, pingAt: 0, helloAt: 0, helloSig: '', idleSince: 0, sig: 0, errs: 0, frameN: 0, picWant: null, rays: null, dry: false, ed: null, probes: {}, loading: '', back: '', fell: null,
    ov: null, ovTok: '', ovMap: {}, ovKeys: new Set(), views: null, beat: 0, at: '', deaf: 0, deafAt: '', loopErr: '', quiet: 0, long: null, ending: '', inAsk: null,
    empty: null, emptyFrom: 0, emptySes: null, emptyCur: null, emptyErr: '', seen: null, hand: false };
  // (ov: the relay's overlay as the last next answer named it, without its token; ovTok: the token, in memory only, for the
  // cookie; ovMap: { key: { <overlay fp>: <deploy fp> } } every overlay seen, until the index read after its end, so the automatic plan
  // never takes an overlay or its end for a change; ovKeys: the keys overlaid meanwhile; views: the session's views, as
  // the last placement read them; beat, at: when the loop last moved on and where it was (the watchdog's, v251); deaf: the
  // times the watchdog started the loop afresh, deafAt where the loop stood then; loopErr: the last throw a turn caught;
  // quiet: since when no job but a part of the long run ended, no cloud job was seen waiting, and bench mode was on (SPEC 34);
  // long: what the long run waits for, as the report says it; empty: the page emptied (SPEC 48: { at, was, after }) until a
  // story opens or the session ends; emptyFrom: since when no job, the same session and the same story (emptySes, emptyCur);
  // emptyErr: why the last try did not empty; seen: what was on show at the last second's look in a session, null for take
  // the next look as it is; hand: what is on show was changed by a wearer while no job ran, kept until a job has run, SPEC 48.1)
  // the A/B switches a job set (SPEC 23.2): this device's, in memory only, cleared as the job ends
  const AB = new Map();
  const ABRE = /^[a-z][a-z0-9-]{0,31}\.[a-z0-9-]{1,32}$/;
  const abVal = v => typeof v === 'number' ? Number.isFinite(v) : typeof v === 'boolean' || (typeof v === 'string' && v.length <= 80);
  // (stillMs, stillMax: a placement waits for the head to lie still that long, moving less than stillCm and stillDeg; it
  // gives up after stillMax and places anyway, v234)
  // (long, SPEC 34: the quiet the long run waits for after a release, 15 minutes)
  // (served: the minute between two looks at what the site serves, version.json and extras/index.json)
  // (empty, SPEC 48: an idle page in a headset session is emptied that long after its last job; 0 never)
  const T = { empty: 120000, ask: 20, deaf: 90000, idle: 20000, long: 900000, expect: 120000, expectEvery: 5000, hello: 60000, served: 60000, lostMs: 30000, stillMs: 1000, stillMax: 20000, stillCm: 1, stillDeg: 1 };   // (tests shorten them: test())
  const bump = () => { B.sig++; paint(); };
  // this device's id: eight letters and digits, made once
  B.hs = (() => { let h = get('benchId'); if (!/^[a-z0-9]{8}$/.test(h || '')) { const a = 'abcdefghijklmnopqrstuvwxyz0123456789', r = new Uint8Array(8); crypto.getRandomValues(r); h = [...r].map(b => a[b % 36]).join(''); put('benchId', h); } return h; })();
  B.want = get('benchXr') === 'vr' ? 'vr' : 'ar';
  B.plan = (v => (v === 'none' || KEYRE.test(v || '') ? v : 'dev'))(get('benchPlan'));
  // (SPEC 34.3: when this page was loaded, on the headset's clock; every ask names it, so the relay knows a job it handed to
  // this very page is no longer run when the page asks again)
  const BOOT = Math.round(performance.timeOrigin);

  // ------------------------------------------------------------------ settings a job borrows (SPEC 6.3) --
  // keys: the localStorage keys the setter writes (the own look's setters write all seven); ok: the value as the setter
  // takes it, or undefined; mod: the module the setter lives in
  const LOOK = ['xrLabels2', 'xrCards', 'xrFree', 'xrSubs', 'sfxOn', 'narrationOn2', 'xrNarration2'];
  const bool = v => (v === true || v === 'on' ? true : v === false || v === 'off' ? false : undefined);
  const among = list => v => (list().includes(v) ? v : undefined);
  const X = () => HOST.xr;
  const SET = {
    occl: { keys: ['xrOccl'], mod: 'occlusion', ok: among(() => ['off', 'depth', 'room', 'both']), get: () => HOST.occlusion.own(), set: v => HOST.occlusion.set(v) },
    occlSmooth: { keys: ['xrOcclSmooth'], mod: 'occlusion', ok: bool, get: () => HOST.occlusion.smooth(), set: v => HOST.occlusion.setSmooth(v) },
    auto: { keys: ['xrAuto'], ok: bool, get: () => X().auto(), set: v => X().setAuto(v) },
    hz: { keys: ['xrHz'], ok: v => (Number.isInteger(+v) && +v >= 30 && +v <= 240 ? +v : undefined), get: () => X().hz(), set: v => X().setHz(v) },
    fps: { keys: ['xrFps'], ok: bool, get: () => X().fps(), set: v => X().setFps(v) },
    labels: { keys: LOOK, ok: among(() => ['face', 'fixed', 'hidden']), get: () => X().labels(), set: v => X().setLabels(v) },
    cards: { keys: LOOK, ok: among(() => ['face', 'fixed', 'hidden']), get: () => X().cards(), set: v => X().setCards(v) },
    free: { keys: LOOK, ok: bool, get: () => X().free(), set: v => X().setFree(v) },
    subs: { keys: LOOK, ok: bool, get: () => !!X().mine('subs'), set: v => X().setSubsDevice(v) },
    sfx: { keys: LOOK, ok: bool, get: () => X().sfx(), set: v => X().setSfx(v) },
    walk: { keys: ['xrWalk'], ok: bool, get: () => X().walk(), set: v => X().setWalk(v) },
    sharp: { keys: ['xrSharp2'], ok: among(() => ['off', 'layer', 'text', 'front']), get: () => X().sharp(), set: v => X().setSharp(v) },
    scale: { keys: ['xrScale'], ok: v => { const s = X().scales(); return s.find(x => x === v || String(x) === String(v)); }, get: () => X().scale(), set: v => X().setScale(v) },
    fov: { keys: ['xrFov'], ok: v => { const s = X().fovs(); return s.find(x => x === v || String(x) === String(v)); }, get: () => X().fov(), set: v => X().setFov(v) },
    body: { keys: ['xrBody'], ok: bool, get: () => X().body(), set: v => X().setBody(v) },
    // (v296, SPEC 33: whose figures this headset draws, everyone or its circle's, and how, bodies or heads and hands: the
    // menu's People and Bodies, this headset's own)
    people: { keys: ['collabPeople'], ok: bool, get: () => HOST.collab.seeAll(), set: v => HOST.collab.seeAll(v) },
    bodies: { keys: ['collabBodies'], ok: bool, get: () => HOST.collab.bodies(), set: v => HOST.collab.bodies(v) },
    // (SPEC 44.3, v364, plan row TJ: whose depth sensing r187 runs, ours (occlusion.js; three-compat.js hides r187's own
    // binding) or three's (THREE.COMPAT.ownDepth: r187 starts its own); this page's memory only, no key; refused on r128)
    'three.zdepth': { keys: [], can: () => (G(() => THREE.COMPAT.rev >= 150, false) ? '' : 'three.zdepth only on r187 (this page runs r' + G(() => THREE.REVISION, '?') + ')'),
      ok: among(() => ['ours', 'three']), get: () => (G(() => THREE.COMPAT.ownDepth, false) ? 'three' : 'ours'), set: v => { if (THREE.COMPAT) THREE.COMPAT.ownDepth = v === 'three'; } },
  };
  // the raw values first (what was there is what comes back, a key never set among them), then the setter
  async function borrow(name, value) {
    const S = Object.prototype.hasOwnProperty.call(SET, name) ? SET[name] : null;
    if (!S) throw new Error('not a setting the bench may borrow: ' + String(name).slice(0, 30));
    if (S.mod && HOST.mods) await HOST.mods.load(S.mod);
    if (S.mod === 'occlusion' && !HOST.occlusion) throw new Error('real-world occlusion did not load');
    if (S.can) { const why = S.can(); if (why) throw new Error(why); }
    // ('own': this device's own value from before the job borrowed it, v234: a plan's one stretch with the owner's occlusion)
    if (value === 'own') { const b0 = getJ('benchBorrow'); value = b0 && b0.old && Object.prototype.hasOwnProperty.call(b0.old, name) ? b0.old[name] : S.get(); }
    const v = S.ok(value);
    if (v === undefined) throw new Error('not a value for ' + name + ': ' + String(value).slice(0, 30));
    const b = getJ('benchBorrow') || { job: B.job ? B.job.id : '', at: Date.now(), raw: {}, old: {} };
    for (const k of S.keys) if (!(k in b.raw)) b.raw[k] = get(k);
    const was = S.get();
    if (!(name in b.old)) b.old[name] = was;
    put('benchBorrow', JSON.stringify(b));
    S.set(v);
    return { name, was, now: G(() => S.get(), v) };
  }
  // put back: the setters with the old values, then the raw values (so a key never set is unset again); true when
  // there was anything to put back
  function giveBack() {
    const b = getJ('benchBorrow');
    if (!b) return false;
    for (const [name, v] of Object.entries(b.old || {})) {
      const S = SET[name];
      if (!S || (S.mod === 'occlusion' && !HOST.occlusion)) continue;   // (occlusion.js reads the raw value as it loads)
      try { if (S.get() !== v) S.set(v); } catch (e) { /* the setter is not here */ }
    }
    for (const [k, v] of Object.entries(b.raw || {})) put(k, v);
    put('benchBorrow', null);
    return true;
  }
  // (on every boot, before anything else of the bench: a crash or a reload in the middle of a job)
  B.back = giveBack() ? 'settings borrowed by a job before a reload were put back' : '';

  // ------------------------------------------------------------------ switching on and off --
  const denied = () => location.hostname === DENY;
  const devOn = () => !!(HOST.dev && HOST.dev.on());
  function set(on, why) {
    on = !!on;
    if (on && !devOn()) { notice('Bench mode', 'Bench mode needs developer mode: turn developer mode on first.'); return false; }
    if (on === B.on) return B.on;
    if (on) {
      B.on = true; B.until = Date.now() + HOURS * 3600 * 1000;
      put('benchOn', JSON.stringify({ until: B.until }));
      B.misses = 0; B.cuts = 0; B.relay = null; B.pingAt = 0; B.idleSince = now(); B.quiet = now(); B.beat = now();
      roomOut('bench mode was switched on');
      loop();
    } else {
      B.on = false; B.until = 0;
      put('benchOn', null);
      if (B.job) B.job.stop = why || 'bench mode was switched off';
      else if (B.room || markGet()) roomDrop(why || 'bench mode was switched off');   // (R1: a bench room kept for the next job goes too)
      if (B.ac) try { B.ac.abort(); } catch (e) { /* gone */ }
      raysEnd();
      if (!B.job) giveBack();
      AB.clear();
      ovSeen(null); B.ovMap = {}; B.ovKeys.clear();
      // (HO, SPEC 41.4: switched off from the overview is said in the last hello and in state(), so the adb helper holds its
      // reopen; any other switch-off says nothing, as before)
      B.phase = 'off'; B.why = why === OFF_OVERVIEW ? why : '';
    }
    wake();
    bump();
    return B.on;
  }
  const OFF_OVERVIEW = 'switched off from the overview';
  const notice = (t, x) => { try { const L = HOST.notesLink; if (L && L.notice) L.notice(t, x, 6000); } catch (e) { /* no notice */ } };

  // ------------------------------------------------------------------ the relay --
  // the relay this page knows (HOST.collab.relayFind) and its password; a 401 brings up the shell's own prompts
  async function relay(again) {
    if (B.relay && !again) return B.relay;
    const r = G(() => (HOST.collab && HOST.collab.relayFind ? HOST.collab.relayFind() : null), null);
    const f = r ? await r.catch(() => null) : null;
    B.relay = f && f.base ? { base: String(f.base).replace(/\/+$/, ''), token: f.token || '' } : null;
    return B.relay;
  }
  async function call(path, o) {
    o = o || {};
    const R = await relay();
    if (!R) throw Object.assign(new Error('no relay'), { status: 0 });
    const h = Object.assign({}, R.token ? { Authorization: 'Bearer ' + R.token } : {}, o.type ? { 'Content-Type': o.type } : o.body !== undefined ? { 'Content-Type': 'application/json' } : {});
    // (v251: the deadline holds over the body as well: an answer whose body never ends held the loop for good)
    const ab = o.ac || new AbortController(), to = setTimeout(() => ab.abort(), o.ms || 15000);
    let r, j = null;
    try {
      r = await fetch(R.base + path, { method: o.body !== undefined ? 'POST' : 'GET', cache: 'no-store', headers: h, signal: ab.signal,
        body: o.body === undefined ? undefined : o.type ? o.body : JSON.stringify(o.body) });
      if (r.status === 401) { try { HOST.collab.relaySaw(R.base, 401, R.token, null); } catch (e) { /* no prompts here */ } B.relay = null; }
      if (r.status !== 204) try { j = await r.json(); } catch (e) { /* not JSON (a proxy's HTML page), or cut by the deadline */ }
    } finally { clearTimeout(to); }
    return { status: r.status, j, r };
  }
  // (v251) a file of this site read as JSON with a deadline (the request and its body): version.json and the plans come
  // from the same server as the relay on the test site, and a fetch with none hung the loop when a restart left its
  // connection unanswered (the owner's Quest 3, 30 November 2026). null when not ok; throws on no answer or no JSON
  async function siteJson(url, ms) {
    const ab = new AbortController(), to = setTimeout(() => ab.abort(), ms || 10000);
    try { const r = await fetch(url, { cache: 'no-store', signal: ab.signal }); return r.ok ? await r.json() : null; } finally { clearTimeout(to); }
  }
  // the relay's ping: has it a bench? (asked again a minute on, and after a refusal)
  async function ping() {
    if (B.pingOk && now() - B.pingAt < 60000) return '';
    B.pingAt = now(); B.pingOk = false;
    const R = await relay(true);
    if (!R) return 'no relay';
    let a;
    try { a = await call('/api/ping', { ms: 8000 }); } catch (e) { return 'no relay'; }
    if (a.status === 401) return 'the relay wants its password';
    if (!a.j || !a.j.bench) return 'the relay has no bench';
    B.pingOk = true; B.scripts = !!a.j.benchScripts;
    return '';
  }

  // ------------------------------------------------------------------ the overlay (SPEC 22.3) --
  // The relay's next answers carry its overlay (ov, with its token) while it was started with --bench-overlay: the token
  // goes into the cookie benchOv (90 s, set again by every answer and, while a job runs, by its heartbeat), without which
  // the relay serves only the deploy's files; cleared on pagehide, when bench mode goes off or is held, when an answer's ov
  // is null, and never set on the main site's host (one found there is cleared). The token is never stored, logged or
  // reported. A new gen, or an overlay that comes or goes, reads the package index again (HOST.packages.read): HOST.live
  // swaps a story on show whose fingerprint changed at a quiet moment between jobs, and the next open swaps it whatever
  const OVTOK = /^[0-9a-f]{32}$/;
  function cookie(tok) {
    if (tok && denied()) tok = '';
    if (!tok && !/(^|;\s*)benchOv=/.test(G(() => document.cookie, '') || '')) return;
    try { document.cookie = 'benchOv=' + (tok || '') + '; Path=/; SameSite=Strict; Max-Age=' + (tok ? 90 : 0) + (location.protocol === 'https:' ? '; Secure' : ''); } catch (e) { /* cookies blocked: the deploy's files */ }
  }
  // (the cookie set again while the overlay it names holds: a job's heartbeat, every 10 s, as no next answer comes meanwhile)
  const ovRenew = () => { if (B.ovTok && B.ov && !(B.ov.until > 0 && Date.now() > B.ov.until)) cookie(B.ovTok); };
  const ovOnly = new WeakSet();   // (entries of stories only an overlay had, kept in the list past its end)
  function ovSeen(ov) {
    const was = B.ov, wasTok = B.ovTok, ok = !!(ov && typeof ov === 'object' && OVTOK.test(String(ov.tok || '')) && ov.keys && typeof ov.keys === 'object' && bars());
    if (ok) {
      const keys = {};
      for (const [k, v] of Object.entries(ov.keys)) {
        if (!KEYRE.test(k) || !v || typeof v.fp !== 'string' || typeof v.base !== 'string') continue;
        keys[k] = { fp: v.fp.slice(0, 16), base: v.base.slice(0, 16) };
        (B.ovMap[k] || (B.ovMap[k] = {}))[keys[k].fp] = keys[k].base;
        B.ovKeys.add(k);
      }
      B.ov = { gen: +ov.gen || 0, until: +ov.until || 0, keys };
      B.ovTok = ov.tok;
      cookie(ov.tok);
    } else { B.ov = null; B.ovTok = ''; cookie(''); }
    // (gen and token: a restarted relay counts gen from 1 again, its new overlay's token is new; v251 review)
    const gen = (x, t) => (x ? x.gen + ':' + t : '');
    if (gen(was, wasTok) !== gen(B.ov, B.ovTok)) {
      // (v251 review: read() hands back a read already in flight, which may have started before this overlay or its end, so
      // a second read follows it; an overlay that ended is then dropped from ovMap, or a push of the very files it tried,
      // whose deploy fingerprint is the overlay's, would count as its old base and never post the plan)
      const ended = was ? Object.entries(was.keys).filter(([k, v]) => !(B.ov && B.ov.keys[k] && B.ov.keys[k].fp === v.fp)) : [];
      // (a story only the overlay had, base '', stays in the page's list while it is on show, the very entry it was: that entry
      // is not counted by sigNow; the same story deployed later is a new entry, and counts)
      const only = () => { for (const [k, v] of ended) if (v.base === '') { const m = G(() => HOST.packages.get(k), null); if (m) ovOnly.add(m); } };
      only();
      const rd = () => HOST.packages.read();
      G(() => rd().catch(() => {}).then(only).then(rd).catch(() => {}).then(() => { for (const [k, v] of ended) if (B.ovMap[k] && !(B.ov && B.ov.keys[k] && B.ov.keys[k].fp === v.fp)) delete B.ovMap[k][v.fp]; }));
      bump();
    }
  }
  // (an overlay's keys with their fingerprints cut to 8, as the report and an open's out say it; never the token)
  const ovOut = () => (B.ov ? { gen: B.ov.gen, until: B.ov.until, keys: Object.fromEntries(Object.entries(B.ov.keys).map(([k, v]) => [k, { fp: v.fp.slice(0, 8), base: v.base.slice(0, 8) }])) } : null);
  const hhmm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const ovSay = () => (B.ov && Object.keys(B.ov.keys).length ? 'overlay: ' + Object.keys(B.ov.keys).join(', ') + (B.ov.until ? ' until ' + hhmm(B.ov.until) : '') : '');
  if (denied()) cookie('');
  try { HOST.quietly(() => window.addEventListener('pagehide', () => { if (B.ovTok) cookie(''); })); } catch (e) { /* none */ }

  // ------------------------------------------------------------------ the phase --
  // (R1: the job's own bench room is no hold, but a script step's strict ask, scriptFn, holds in it too)
  function heldWhy(strict) {
    if (G(() => !!(HOST.collab && HOST.collab.code), false) && (strict || !roomMine())) return 'in a shared room';
    if (denied()) return 'main site';
    if (!devOn()) return 'developer mode is off';
    return '';
  }
  // (v239: a room bench mode left or did not join, said as the why for a minute where nothing else is)
  const leftSay = () => (B.left && Date.now() - B.left.at < 60000 ? (B.left.how === 'skipped' ? 'did not join room ' : 'left room ') + B.left.code + ' (bench mode never runs in a shared room)' : '');
  // (SPEC 48, the owner, 18 December 2026: "bench mode should not leave the headsets in bliss xp but in an empty space so that
  // they do not constantly run hot") the page emptied: no story or studio open since, in the session it was emptied in
  const emptied = () => !!B.empty && !HOST.curKey && !HOST.cur;
  const emptySay = () => (emptied() && HOST.session ? 'emptied after ' + B.empty.after + ' without a job' : '');
  const emptyNo = () => 'no story is open: the bench emptied this page after ' + B.empty.after + ' without a job; open one first';
  // (the owner, 18 December 2026: only what a job left open is closed) a story a wearer opened, kept until the next job
  const kept = () => B.hand && !!HOST.session && !!(HOST.curKey || HOST.cur);
  const KEPT = 'a story opened by hand stays until the next job';
  function phaseSet(p, why) {
    why = why || leftSay() || (p === 'idle' ? emptySay() : '');
    if (p === B.phase && why === B.why) return;
    B.phase = p; B.why = why;
    bump();
  }
  // bench mode leaves a shared room (v239): with the room's own leave, not on purpose (the room kept here is not marked left,
  // so the owner's rooms are as they were once bench mode is off); a room the address named and shared.js did not join is
  // said likewise. Not on the main site or with developer mode off (bench mode does nothing there); a job running stops
  // first (its room watch) and the room is left as it ends
  const bars = () => B.on && !denied() && devOn();
  // (the phase said again with the room's why: a hold for the room ends; another hold keeps its own why)
  const reSay = () => (B.phase === 'held' ? (B.why === 'in a shared room' ? phaseSet(phaseNow()) : null) : phaseSet(B.phase));
  function roomOut(why) {
    const sk = G(() => HOST.collab.bench.skipped(), '');
    if (sk) { B.left = { code: sk, at: Date.now(), how: 'skipped' }; console.info('Bench mode: room ' + sk + ' (named by the address) was not joined.'); reSay(); }
    if (!bars() || B.job || !G(() => HOST.collab.code, '') || roomMine()) return '';
    const code = G(() => HOST.collab.bench.out(why), '');
    if (!code) return '';
    B.left = { code, at: Date.now(), how: 'left' };
    console.info('Bench mode left room ' + code + ' (' + why + ').');
    notice('Bench mode', 'Bench mode left room ' + code + ': it never runs in a shared room. To join one, switch bench mode off first (menu, Debug).');
    reSay();
    return code;
  }
  const phaseNow = () => (B.job ? 'busy' : B.misses >= 3 ? 'lost' : !HOST.session ? 'enter' : 'idle');

  // ------------------------------------------------------------------ the loop: ask, run, tell --
  // (v251, the owner's Quest 3 on 30 November 2026: the page stopped asking after a relay restart until a reload.) Every turn
  // is caught (a throw no longer ends the loop for good: it is kept as loopErr and the turn tried again 5 s on); every
  // fetch on the way has a deadline; B.beat marks each stage passed, and the second's tick starts the loop afresh when no
  // stage has passed for T.deaf with no job running (the watchdog, deaf). One loop only: each is numbered (B.loop), and an
  // older one that wakes stops at its next check, a job it was handed meanwhile given back to the relay
  const beat = at => { B.beat = now(); B.at = at; };
  async function loop() {
    const me = ++B.loop;
    beat('start');
    await sleep(0);
    const gone = () => !B.on || me !== B.loop;
    while (!gone()) {
      try {
        beat('turn');
        if (Date.now() > B.until) { set(false, 'twelve hours passed'); break; }
        // (R1: a job that ended with room keep and reload: no hello and no next in the moment before the page reloads)
        if (B.reloading > now()) { beat('reloading'); await sleep(500); continue; }
        // (SPEC 34.3: never an ask while a job of this page still ends, its result's post included (B.ending), as after a
        // switch off and on: the relay takes an ask from the page that holds a job for that job's loss, relay/bench.mjs lost)
        if (B.job || B.ending) { beat('job'); await sleep(500); continue; }
        roomOut('bench mode is on');
        B.at = 'ping';
        const h = heldWhy() || roomHeld() || (await ping());
        if (gone()) break;
        if (h) {
          if (B.ov || B.ovTok) ovSeen(null);
          phaseSet('held', h);
          // (the relay hears of a held headset, a minute apart; never from the main site or with developer mode off)
          B.at = 'hello';
          if (h !== 'main site' && h !== 'developer mode is off' && (now() - B.helloAt > T.hello || B.helloSig !== helloSigNow())) await hello();
          beat('held');
          await sleep(h === 'developer mode is off' ? 2000 : h === ROOMHOLD ? 500 : 5000);
          B.quiet = now();   // (SPEC 34.2: a held headset is no quiet: the long run's quiet starts as the hold ends)
          continue;
        }
        if (HOST.perfRun && HOST.perfRun.on && HOST.perfRun.on()) { if (B.ov || B.ovTok) ovSeen(null); phaseSet('held', 'the performance run is on'); beat('held'); await sleep(5000); B.quiet = now(); continue; }
        // (a job kept from before a reload: failed, said once)
        const kept = getJ('benchJob');
        if (kept && kept.id) { put('benchJob', null); B.at = 'kept'; await send(kept.id, 'result', { hs: B.hs, ok: false, why: 'the page reloaded during step ' + ((+kept.step || 0) + 1) + (B.back ? ' (' + B.back + ')' : ''), t0: kept.at || 0, t1: Date.now(), steps: [], report: null }).catch(() => {}); }
        if (gone()) break;
        if (B.phase === 'held' || B.phase === 'off') phaseSet(phaseNow());
        beat('hello');
        if (now() - B.helloAt > T.hello || B.helloSig !== helloSigNow()) await hello();
        if (gone()) break;
        beat('shell');
        if (await takeShell(gone)) break;
        beat('plan');
        if (await autoPlan(gone)) continue;
        if (gone()) break;
        const lost = B.misses >= 3, wait = lost ? 5 : B.cuts >= 3 ? 5 : T.ask, t0 = now();
        let a = null;
        const ac = B.ac = new AbortController();
        beat('next');
        try { a = await call('/api/bench/next?hs=' + B.hs + '&xr=' + xrNow() + '&wait=' + wait + '&boot=' + BOOT, { ac, ms: (wait + 15) * 1000 }); } catch (e) { a = null; }
        if (B.ac === ac) B.ac = null;
        // (an older loop handed a job after a newer one took over, or after bench mode went off: given back, never run)
        if (gone()) { if (a && a.status === 200 && a.j && a.j.job && a.j.job.id) send(a.j.job.id, 'back', { hs: B.hs }).catch(() => {}); break; }
        beat('answer');
        if (!a) {
          if (now() - t0 > 1500 && !lost) B.cuts++; else B.misses++;   // (cut short mid-wait: a proxy's; no answer at all: the relay)
          phaseSet(phaseNow());
          await sleep(B.misses >= 3 ? T.lostMs : 1000);
          continue;
        }
        if (a.status === 401 || a.status === 404) { B.pingOk = false; continue; }
        B.misses = 0;
        // (the overlay: every answer to a page names it while the relay has --bench-overlay, a 204 none)
        if (a.status === 200 || a.status === 204) ovSeen(a.status === 200 && a.j ? a.j.ov || null : null);
        // (v239: a job for the adb helper is never the page's; the relay never hands one to a page, and this page would refuse it)
        if (a.status === 200 && a.j && a.j.job && a.j.job.to && a.j.job.to !== 'page') { B.cuts = 0; await send(a.j.job.id, 'result', { hs: B.hs, ok: false, why: 'a job for the adb helper reached the page: not run', t0: Date.now(), t1: Date.now(), steps: [], report: null }).catch(() => {}); continue; }
        if (a.status === 200 && a.j && a.j.job) {
          B.cuts = 0;
          // (v240: no job on a stale shell. The site serves a newer one: the job handed back and the page reloaded, at most once
          // in ten minutes; when it may not reload yet the job runs and its result says so)
          const sv = await servedNew(true);
          // (a newer loop took over while the site was asked: given back, never run beside it, SPEC 34.3)
          if (gone()) { send(a.j.job.id, 'back', { hs: B.hs }).catch(() => {}); break; }
          if (sv && reloadOk() && !HOST.busy && !B.room && location.protocol !== 'file:') {   // (R1: never with a bench room live)
            const back = await send(a.j.job.id, 'back', { hs: B.hs }).catch(() => null);
            if (back && back.status === 200) { await hello(); G(() => HOST.live.reload('bench')); break; }
          }
          B.at = 'job';
          await runJob(a.j.job, sv ? 'stale shell: runs networks-v' + G(() => HOST.shell.n, '?') + ', the site serves ' + sv : '');
          beat('job ended');
          // (SPEC 34: any job but a part of the long run starts the long run's quiet afresh)
          B.idleSince = now(); if (a.j.job.id !== (getJ('benchLong') || {}).id) B.quiet = now();
          // (HO: a benchoff job's end said its own last hello; the page asks for nothing more)
          if (B.on) await hello(true);
          continue;
        }
        // (no job: a 204, or with the overlay on a 200 { job: null, waiting, ov })
        if (a.status === 204 || (a.status === 200 && a.j && !a.j.job)) { B.waiting = +a.r.headers.get('X-Bench-Waiting') || (a.j && +a.j.waiting) || 0; if (now() - t0 > (wait - 2) * 1000) B.cuts = 0; }
        else await sleep(2000);   // (a proxy's 502 or 503 while the relay restarts, a full queue's 429: asked again)
        phaseSet(phaseNow());
      } catch (e) {
        B.loopErr = String(e && e.message || e).slice(0, 200);
        console.warn('Bench: a turn of the loop threw (asked again in 5 s): ' + B.loopErr);
        await sleep(5000);
      }
    }
  }
  // the watchdog (v251), from the second's tick: no stage passed for T.deaf, bench mode on and no job running: the stuck
  // loop's long poll aborted and a new loop started (the stuck one, should it ever wake, stops at its next check)
  function watchdog() {
    if (!B.on || B.job || B.ending || !B.beat || now() - B.beat < T.deaf) return;   // (nor while a result's post is tried again)
    B.deaf++; B.deafAt = B.at || '?';
    console.warn('Bench: the loop heard nothing for ' + Math.round((now() - B.beat) / 1000) + ' s (stuck at ' + B.deafAt + '): started afresh.');
    if (B.ac) { try { B.ac.abort(); } catch (e) { /* gone */ } B.ac = null; }
    loop();
    bump();
  }
  // (what a change of says itself at once in a hello: the phase, its why, the session, and a wearer's story kept, SPEC 48.3)
  function helloSigNow() { return B.phase + B.why + xrNow() + (kept() ? ' kept' : ''); }
  async function hello(force) {
    B.helloAt = now(); B.helloSig = helloSigNow();
    void force;
    try { await call('/api/bench/hello', { body: { hs: B.hs, report: await report() }, ms: 10000 }); } catch (e) { /* asked again a minute on */ }
  }
  const send = (id, what, body) => call('/api/bench/jobs/' + id + '/' + what, { body, ms: 20000 });

  // ------------------------------------------------------------------ updates (SPEC 3, "Updates", "The plan after an update") --
  // a new shell asked about (HOST.live): taken while idle, the place kept; the page reloads, the session ends, bench mode
  // stays on and the page shows #benchEnter (without adb a person enters again; the jobs that need no session run meanwhile)
  // (v238: also when the site serves a newer shell than this page runs, version.json read once a minute: with the relay's
  // --watch HOST.live asks nothing, and a page that reloaded into an old copy, as the owner's ran networks-v234 while the
  // site served v236, never heard of it again)
  async function servedNew(force) {
    if (!force && B.servedAt && now() - B.servedAt < T.served) return B.served;
    B.servedAt = now();
    try {
      const v = await siteJson('version.json?t=' + Date.now(), 10000);
      B.served = v && v.app === 'networks' && v.shell && typeof v.shell.id === 'string' && G(() => HOST.shell.id, '') && v.shell.id !== HOST.shell.id ? String(v.version || 'a newer shell').slice(0, 40) : '';
    } catch (e) { /* offline: asked again a minute on */ }
    return B.served;
  }
  // (plan row MR, row 10, a fault of its last step found on q3x at v381, SPEC 46.3) the extras' index the site serves, read
  // past every cache as version.json is, once a minute (T.served): a change inside an extra's folder alone (the bench's own
  // among them) is no release, and on the test site nothing else tells this page (the relay's --watch tells it only while
  // the relay runs on: every push to dev restarts it with the new files in place). Compared key by key with the extras this
  // page runs (X0: the slot's list as it was when this bench was loaded), each side as
  // { key: fp } of the entries the slot keeps (its entry() rule mirrored: a valid key, fingerprint, title, entry file and its
  // fingerprint, a developer tool's global and needs; the first of a key or a tool's global wins). The refused ones are left
  // out on both sides as HOST.extras.fps() leaves them out (an api above the slot's, needs above this shell's, a tool whose
  // global the shell has), so the view is the automatic plan's signature's: a refused extra, changed or not, never counts as
  // a change; a list the page dropped later (a 404) is not this page's view.
  // B.xNew: the served view's fingerprint when it differs from X0, else ''; nothing is concluded from an index that did not
  // come, is not JSON or lists no extras (offline, a proxy's page, a half deploy): the last answer stands
  const XKEY = /^[a-z][a-z0-9-]{1,30}$/, XHEX = /^[0-9a-f]{16}$/, XJS = /^[a-z0-9][a-z0-9_-]*\.js$/, XGLOBAL = /^[A-Za-z_$][\w$]{0,40}$/;
  // (the slot's refusal: its api, this shell's number, and the globals the shell has itself: a refused tool's global that
  // HOST holds all the same, as a tool refused for its needs or api never sets one)
  const xApi = G(() => HOST.extras.api, 1), xN = G(() => (HOST.shell.id ? HOST.shell.n : Infinity), Infinity);
  const xNo = m => m.api > xApi || (Number.isInteger(m.needs) && m.needs > xN);
  const xOwn = new Set(G(() => HOST.extras.list().filter(m => m && m.dev && m.refused && HOST[m.global] != null).map(m => m.global), []));
  function xView(list) {
    if (!Array.isArray(list)) return null;
    const o = {}, globals = new Set(), no = new Set();
    for (const m of list) {
      if (!m || typeof m !== 'object' || !XKEY.test(m.key) || m.key === 'flight' || !XHEX.test(m.fp) || !Number.isInteger(m.api) || typeof m.title !== 'string' || !m.title.trim() || !XJS.test(m.entry || '')) continue;
      const f = m.files && typeof m.files === 'object' && !Array.isArray(m.files) ? m.files : {};
      if (!XHEX.test(f[m.entry] || '') || (m.sounds !== undefined && !(XJS.test(m.sounds || '') && XHEX.test(f[m.sounds] || '')))) continue;
      if (m.dev === true && (!XGLOBAL.test(m.global || '') || !Number.isInteger(m.needs) || (m.link !== undefined && !['shell', 'notes'].includes(m.link)))) continue;
      if (o[m.key] !== undefined || (m.dev === true && globals.has(m.global))) continue;
      if (m.dev === true) globals.add(m.global);
      o[m.key] = m.fp;
      if (xNo(m) || (m.dev === true && xOwn.has(m.global))) no.add(m.key);
    }
    for (const k of no) delete o[k];
    return o;
  }
  const xSig = v => G(() => HOST.fingerprint(Object.keys(v).sort().map(k => k + ' ' + v[k]).join('\n')), '');
  // (the slot's own entries as it kept them: valid by the same rule, so X0 needs no check of its own)
  const X0 = G(() => { const o = {}; for (const m of HOST.extras.list()) if (m && !m.refused && XKEY.test(m.key) && XHEX.test(m.fp)) o[m.key] = m.fp; return o; }, null);
  async function servedX(force) {
    if (!X0 || location.protocol === 'file:') return '';
    if (!force && B.xAt && now() - B.xAt < T.served) return B.xNew || '';
    B.xAt = now();
    try {
      const j = await siteJson(G(() => HOST.appRoot(), '') + 'extras/index.json?t=' + Date.now(), 10000), S = j && typeof j === 'object' ? xView(j.extras) : null;
      if (S) {
        const s = xSig(S), was = B.xSay || '';
        B.xNew = s && s !== xSig(X0) ? s : '';
        B.xSay = !B.xNew ? '' : 'the site serves ' + (S.bench && S.bench !== X0.bench ? 'bench ' + S.bench.slice(0, 8) : 'other extras than this page runs') + ': ' + (xDone(B.xNew) ? 'reloaded once for them, not again' : 'not reloaded yet');
        // (what status shows changed: a hello at the loop's next turn, not a minute on)
        if (B.xSay !== was) B.helloSig = '';
      }
    } catch (e) { /* offline, or no answer in 10 s: asked again a minute on */ }
    return B.xNew || '';
  }
  // (a reload loop impossible: the served views this page reloaded for, kept in localStorage across the reload, the last 50;
  // the page never reloads again for one of them, whatever it runs afterwards: a stale copy, an extra this shell cannot take
  // or a comparison that never comes out equal costs one reload at most. Where storage keeps nothing, no reload at all)
  const xFor = () => { const a = getJ('benchXFor'); return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; };
  const xDone = s => xFor().includes(s);
  function xMark(s) {
    put('benchXFor', JSON.stringify(xFor().filter(x => x !== s).concat(s).slice(-50)));
    return xDone(s);
  }
  const reloadOk = () => Date.now() - (+G(() => sessionStorage.getItem('liveReloadAt'), 0) || 0) >= 600000;
  // (never while a job runs or its result is still being posted, B.ending: the result first, then the reload)
  async function takeShell(gone) {
    if (B.job || B.ending || HOST.busy || B.room || markGet() || location.protocol === 'file:') return false;   // (R1: nor with a bench room or its marker live)
    const L = G(() => HOST.live.state(), null), q = L && L.ask;
    const sh = !!(q && /^(shell|format|needs)$/.test(q.kind)) || !!(await servedNew());
    const xs = await servedX(), x = !!xs && !xDone(xs);
    if (!sh && !x) return false;
    // (at most once in ten minutes, as HOST.live's own: a host that still serves the old files must not reload it in a loop)
    if (!reloadOk() || gone()) return false;
    await hello();
    if (gone()) return true;   // (a newer loop took over meanwhile: it decides)
    if (B.job || B.ending) return false;
    // (the served extras' view marked before the reload, for a new shell's reload too; a mark storage did not keep: no
    // reload for the extras alone)
    if (xs && !xMark(xs) && !sh) return false;
    G(() => HOST.live.reload('bench'));
    return true;
  }
  // a plan's steps in jobs of at most PICS pictures, cut only before an open step (a story's steps stay together): the same
  // cut as tools/bench/bench.mjs's splitPics; opens (v240, the automatic plan's): at most that many opens a job too, so a
  // cloud job waits behind an automatic one only a few minutes (the relay hands it out first, between the jobs)
  function splitPics(steps, opens) {
    const groups = [], parts = [], pics = g => g.filter(x => x && x.cmd === 'pic').length, nop = g => g.filter(x => x && x.cmd === 'open').length;
    for (const x of steps) { if (!groups.length || (x && x.cmd === 'open')) groups.push([]); groups[groups.length - 1].push(x); }
    for (const g of groups) { const last = parts[parts.length - 1]; if (last && pics(last) + pics(g) <= PICS && (!opens || nop(last) + nop(g) <= opens)) last.push(...g); else parts.push(g.slice()); }
    return parts.length ? parts : [steps];
  }
  const AUTO_OPENS = 4, SHORT = 'after';   // (SHORT: the plan a new shell posts at once, SPEC 34)
  // (the second modularity review, row 5) a plan's others: the steps it gives every story on this headset's sets of cards
  // (HOST.stories, not refused) that its own steps do not open and its skip does not name, each with its key in the open
  // step, put in before the plan's first opening of something not a story (the studio's scene); so a new story is measured
  // without a hand-written line. Neither field is a job's: both are dropped before a post (as tools/bench/cmd/lib.mjs does)
  function withOthers(plan, keys) {
    const steps = Array.isArray(plan.steps) ? plan.steps : [], T = Array.isArray(plan.others) ? plan.others : [];
    if (!T.length) return steps;
    const opened = new Set(steps.filter(x => x && x.cmd === 'open' && x.story).map(x => x.story)), skip = new Set(Array.isArray(plan.skip) ? plan.skip : []);
    const add = keys.filter(k => !opened.has(k) && !skip.has(k)).flatMap(k => T.map(x => Object.assign({}, x, x && x.cmd === 'open' ? { story: k } : {})));
    const at = steps.findIndex(x => x && x.cmd === 'open' && !x.story);
    return at < 0 ? steps.concat(add) : steps.slice(0, at).concat(add, steps.slice(at));
  }
  // (the stories a plan's others are for: HOST.stories() less the refused, once the package index has been read whole
  // (HOST.packages.ok()); before that HOST.stories() gives the app's own list alone and a plan would quietly lose the
  // Experiments' stories, which the cloud's plan has. The index read again once if it is not; null if it still is not)
  async function storyKeys() {
    if (!G(() => HOST.packages.ok(), false)) { try { await HOST.packages.read(); } catch (e) { /* not read */ } }
    return G(() => HOST.packages.ok(), false) ? G(() => HOST.stories().filter(m => m && m.key && !m.refused).map(m => m.key), null) : null;
  }
  const NO_INDEX = 'the package index not read whole, so not which stories are on the cards';
  // (v240) the short plan after a change to packages only: the plan's steps before its first open (its report), then for each
  // changed story the plan's own steps for it (from its open to the next open, so the two never drift), or for a story the
  // plan does not open a plain stretch: open, explore, wait, measure 10 s, a picture
  function shortSteps(steps, keys) {
    const groups = [[]];
    for (const x of steps) { if (x && x.cmd === 'open') groups.push([]); groups[groups.length - 1].push(x); }
    const out = groups[0].slice();
    for (const k of keys) {
      const g = groups.find(g => g[0] && g[0].cmd === 'open' && g[0].story === k);
      out.push(...(g ? g : [{ cmd: 'open', story: k, soft: true }, { cmd: 'explore', soft: true }, { cmd: 'wait', sec: 8, soft: true }, { cmd: 'measure', sec: 10, name: 'explore', soft: true }, { cmd: 'pic', w: 640, soft: true }]));
    }
    return out;
  }
  // what this page runs (HOST.live.sig) with each package's fingerprint as the package index last read here
  // (none while the index has not been read whole, HOST.packages.ok: a failed read must not pass for every story changed).
  // An overlay's fingerprint counts as the deploy's it stands for (SPEC 22.3), and pk is the bench's own fingerprint of those
  // (the shell's HOST.live.sig().pk would see the overlay): an overlay or its end never posts the automatic plan
  const sigNow = () => G(() => {
    if (HOST.packages.ok && !HOST.packages.ok()) return null;
    const s = HOST.live.sig();
    if (!s || !s.shell) return null;
    const fps = {};
    // (a story only an overlay has, its base '': not counted at all, so its coming and going posts nothing either)
    for (const m of HOST.packages.all()) { const b = m && B.ovMap[m.key] ? B.ovMap[m.key][m.fp] : undefined; if (m && m.key && m.list !== 'hidden' && b !== '' && !ovOnly.has(m)) fps[m.key] = b || m.fp; }
    // (the extras' fingerprints join the shell's id, HOST.extras.fps: a changed extra, a developer tool among them, posts the short run)
    const xf = G(() => HOST.extras.fps(), {});
    if (!xf) return null;
    return { shell: s.shell + (Object.keys(xf).length ? ' x' + HOST.fingerprint(JSON.stringify(xf)) : ''), pk: HOST.fingerprint(Object.keys(fps).sort().map(k => k + ' ' + fps[k]).join('\n')), fps };
  }, null);
  // after an update (benchSig against what this page runs now): after a new shell the short run, bench/plans/after.json
  // whole (SPEC 34: every story opened, explore measured briefly), and the long run, bench/plans/<benchPlan>.json, armed for
  // later (longRun); after a change to packages only the changed stories' own steps of <benchPlan>.json (v240). What is
  // wanted is kept (benchWant) until it is posted: 20 s idle and no job of the cloud's queued or running for this headset
  // (then it is posted after them, a newer update folded in). At most one automatic plan: the parts of the last one
  // (benchAuto) still queued, and a part of the long run still queued, are cancelled through the relay as a newer one is
  // posted, and what they would have measured goes into it (the long run's part is posted again later). A plan's page part
  // as a job of its own, first (a whole plan only)
  async function autoPlan(gone) {
    if (B.plan === 'none') return false;
    const cur = sigNow();
    if (!cur) return false;
    const was = getJ('benchSig');
    if (!was || !was.shell) { put('benchSig', JSON.stringify(cur)); return false; }
    if (was.shell !== cur.shell || was.pk !== cur.pk) {
      const W = Object.assign({ shell: false, keys: [], n: '' }, getJ('benchWant') || {});
      // (a stored signature from before v240 has no fingerprints: which story changed is not known, so the whole plan)
      if (was.shell !== cur.shell || !was.fps || typeof was.fps !== 'object') { W.shell = W.shell || was.shell !== cur.shell; W.all = true; }
      else for (const [k, fp] of Object.entries(cur.fps)) if (was.fps[k] !== fp && !W.keys.includes(k)) W.keys.push(k);
      if (was.shell !== cur.shell) W.n = String(G(() => HOST.shell.n, ''));
      // (SPEC 34: a new shell arms its own long run; one of an older shell is let go, its queued part cancelled below)
      if (was.shell !== cur.shell) put('benchLong', JSON.stringify({ shell: cur.shell, n: W.n, k: 0, kId: 0, id: '', of: 0, done: false, at: Date.now() }));
      put('benchWant', JSON.stringify(W));
      // (the fingerprints kept per story: one the index no longer names keeps its last, so it never comes back as changed)
      put('benchSig', JSON.stringify(Object.assign({}, cur, { fps: Object.assign({}, was.shell === cur.shell && was.fps && typeof was.fps === 'object' ? was.fps : {}, cur.fps) })));
    }
    const W = getJ('benchWant');
    if (!W) return longRun(gone, cur);
    if (!W.shell && !W.all && !(Array.isArray(W.keys) && W.keys.length)) { put('benchWant', null); return false; }
    // (nothing else waits: an automatic plan still queued, waiting for a session too, is replaced below)
    if (B.job || !B.idleSince || now() - B.idleSince < T.idle) return false;
    // (the cloud's jobs first: none queued or running for this headset, the adb helper's aside)
    const L = await call('/api/bench/jobs?state=queued,running&limit=1000', { ms: 10000 }).catch(() => null);
    if (gone()) return true;   // (a newer loop took over meanwhile: it posts the plan, not this one)
    beat('plan');
    if (!L || L.status !== 200 || !L.j || !Array.isArray(L.j.jobs)) return false;
    const mine = L.j.jobs.filter(r => r && r.to !== 'adb' && (!r.hs || r.hs === B.hs));
    // (v246: only a cloud's job this headset can take now holds the plan, as the relay hands them out (relay/bench.mjs fits):
    // one queued for a session this page is not in waited for ever)
    const xr = xrNow(), canRun = r => r.state === 'running' || r.need === 'any' || r.need === 'page' || (r.need === 'xr' && (xr === 'vr' || xr === 'ar')) || r.need === xr;
    if (mine.some(r => r.from !== 'auto' && canRun(r))) { B.quiet = now(); if (!B.auto || B.auto.err !== 'waits for the cloud\'s jobs') B.auto = { at: Date.now(), status: 0, err: 'waits for the cloud\'s jobs' }; return false; }
    // (a newer update replaces an automatic plan still queued: its parts cancelled, what they would have measured folded in)
    const A = getJ('benchAuto') || {}, out = [];
    for (const r of mine) if (r.from === 'auto' && r.hs === B.hs && r.state === 'queued') { const c = await call('/api/bench/jobs/' + r.id + '/cancel', { body: {} }).catch(() => null); beat('plan'); if (c && c.status === 200) out.push(r.id); }
    if (out.length && Array.isArray(A.ids) && out.some(id => A.ids.includes(id))) {
      if (A.full) W.all = true;
      for (const k of A.keys || []) if (!W.keys.includes(k)) W.keys.push(k);
    }
    // (SPEC 34: a part of this shell's long run cancelled here is posted again when the long run goes on; after a new shell
    // benchLong is already the new shell's, and the old one's part simply goes)
    const LR = getJ('benchLong');
    if (LR && LR.id && out.includes(LR.id)) { Object.assign(LR, { k: Number.isInteger(LR.kId) ? LR.kId : Math.max(0, (+LR.k || 0) - 1), id: '', done: false }); put('benchLong', JSON.stringify(LR)); }
    // (kept until the new plan is posted: a missing plan file or a post that fails leaves it, folds and all, for the next
    // idle turn; only a refusal (a 4xx but a full queue's 429) drops it, v240 review)
    put('benchWant', JSON.stringify(W));
    // (SPEC 34: the whole plan after a new shell is the short run, after.json, whatever benchPlan names; benchPlan's plan
    // gives the changed stories' steps, and is the long run)
    const full = !!(W.shell || W.all), name = full ? SHORT : B.plan;
    let plan = null;
    try { plan = await siteJson('bench/plans/' + name + '.json?t=' + Date.now(), 15000); } catch (e) { /* no plan file */ }
    beat('plan');
    if (!plan || !Array.isArray(plan.steps)) { B.auto = { at: Date.now(), status: 0, err: 'the plan ' + name + ' could not be read' }; B.idleSince = now(); return false; }
    // (never a script step in the plan a headset posts by itself: SPEC 14; the relay refuses one from 'auto' too)
    if ([...plan.steps, ...(Array.isArray(plan.page) ? plan.page : []), ...(Array.isArray(plan.others) ? plan.others : [])].some(x => x && x.cmd === 'script')) { put('benchWant', null); B.auto = { at: Date.now(), status: 0, err: 'the plan ' + name + ' holds a script step: refused' }; B.idleSince = now(); return false; }
    const keys = full ? [] : W.keys.filter(k => KEYRE.test(k) && G(() => !!HOST.meta(k), false));
    if (!full && !keys.length) { put('benchWant', null); return false; }
    const why = ('update: ' + (W.shell ? 'shell ' + (W.n || G(() => HOST.shell.n, '')) : full ? 'the packages changed' : 'packages ' + keys.join(', '))).slice(0, 120);
    const base = Object.assign({}, plan, { from: 'auto', why, hs: B.hs });
    delete base.page; delete base.others; delete base.skip;
    // (what the relay said is kept for the next report: a refusal, a full queue, is seen from the cloud's status)
    const said = r => { B.auto = { at: Date.now(), status: r ? r.status : 0, err: r && r.status >= 300 ? String((r.j && r.j.error) || '').slice(0, 120) : r ? '' : 'the relay did not answer' }; };
    const label = full ? String(plan.label || name) : ('after an update: ' + keys.join(', ')).slice(0, 64);
    const ids = [];
    let bad = 0;   // (the first post that did not go in: its status, -1 for no answer)
    const went = r => { if (!bad && (!r || !r.status || r.status >= 300)) bad = r && r.status ? r.status : -1; return r; };
    if (full && Array.isArray(plan.page) && plan.page.length) { const r = went(await call('/api/bench/jobs', { body: Object.assign({}, base, { label: label.slice(0, 68) + ' (page part)', need: 'page', steps: plan.page }) }).catch(() => null)); said(r); if (r && r.j && r.j.id) ids.push(r.j.id); }
    // (at most 20 pictures and four stories a job, cut only before an open step; the parts queued in order. Its others once
    // the stories on the cards are known; else posted without them, and said: the short run does not wait for the index)
    const sk = Array.isArray(plan.others) && plan.others.length ? await storyKeys() : [];
    beat('plan');
    const steps = sk ? withOthers(plan, sk) : plan.steps, parts = splitPics(full ? steps : shortSteps(steps, keys), AUTO_OPENS);
    for (let k = 0; k < parts.length; k++) {
      const r = went(await call('/api/bench/jobs', { body: Object.assign({}, base, { label: parts.length > 1 ? label.slice(0, 64) + ' (' + (k + 1) + ' of ' + parts.length + ')' : label.slice(0, 80), steps: parts[k] }) }).catch(() => null));
      beat('plan');
      said(r);
      if (r && r.j && r.j.id) ids.push(r.j.id);
      if (!r || r.status >= 300) break;
    }
    if (!sk) B.auto = Object.assign({}, B.auto, { err: ((B.auto && B.auto.err ? B.auto.err + '; ' : '') + 'posted without its others: ' + NO_INDEX).slice(0, 120) });
    put('benchAuto', JSON.stringify({ ids, keys, full, at: Date.now() }));
    // (every part posted, or refused for good: the want is done; no answer, a full queue or a fault of the relay keeps it,
    // and the next turn cancels the parts that did go in (benchAuto) and posts the plan again)
    if (!(bad === -1 || bad === 429 || bad >= 500)) put('benchWant', null);
    B.idleSince = now(); B.quiet = now();
    return true;
  }
  // (step 1c, SPEC 34; the owner, 6 December 2026: "running a 45 minute test after each dev release is too much anyway,
  // shorten that test run and only run long versions of it when the headset is idle and do not block releases when it runs")
  // The long run: bench/plans/<benchPlan>.json whole, armed by a new shell (benchLong: { shell, n, k, kId, id, of, done,
  // why, sig }; k the next part, kId and id the last one posted, sig the plan's fingerprint as part 1 went), posted by itself
  // only once nothing of an update is wanted any more (the short run posted), nothing is queued or running for this headset
  // (the short run ended, no cloud job waits), the headset has been quiet T.long (no job but the long run's own ended, no
  // cloud job seen waiting, not held (the performance run above all) since, bench mode on and the page loaded
  // that long: B.quiet) and idle T.idle. One part at a time, its page part first: the next only when the
  // last has ended and the headset is idle again, so a cloud job always goes first, and after one the long run waits its
  // quiet again. A part the cloud cancelled ends the long run for this shell; a newer shell arms its own (autoPlan), so it
  // runs at most once a shell. A part is counted as posted before it is sent: a reload in between skips it, never posts it
  // twice
  function longSay(L, more) {
    B.long = L && typeof L === 'object' && L.shell ? Object.assign({ plan: B.plan, n: String(L.n || '').slice(0, 8), k: +L.k || 0, of: +L.of || 0, done: !!L.done, why: String(L.why || '').slice(0, 80) }, more || {}) : null;
    return false;
  }
  async function longRun(gone, cur) {
    const L = getJ('benchLong');
    // (benchPlan none: nothing automatic; after: the short run was the whole plan)
    if (!L || typeof L !== 'object' || L.shell !== cur.shell || B.plan === 'none' || B.plan === SHORT) return longSay(null);
    if (L.done) return longSay(L);
    if (B.job || HOST.busy || B.room || markGet() || B.reloading > now() || !B.idleSince || now() - B.idleSince < T.idle) return longSay(L);
    const left = T.long - (now() - (B.quiet || 0));
    if (left > 0) return longSay(L, { left: Math.ceil(left / 1000) });
    const Q = await call('/api/bench/jobs?state=queued,running&limit=1000', { ms: 10000 }).catch(() => null);
    if (gone()) return true;
    beat('plan');
    if (!Q || Q.status !== 200 || !Q.j || !Array.isArray(Q.j.jobs)) return longSay(L);
    const xr = xrNow(), fits = need => need === 'any' || need === 'page' || (need === 'xr' && (xr === 'vr' || xr === 'ar')) || need === xr;
    const mine = Q.j.jobs.filter(r => r && r.to !== 'adb' && (!r.hs || r.hs === B.hs));
    // (a cloud job queued or running for this headset: it goes first, and the long run waits its quiet again)
    if (mine.some(r => r.from !== 'auto')) { B.quiet = now(); return longSay(L, { left: Math.ceil(T.long / 1000) }); }
    // (this headset's own automatic jobs, the short run's or the long run's last part, queued or running: one at a time)
    if (mine.some(r => r.from === 'auto')) return longSay(L);
    if (L.id) {
      const r = await call('/api/bench/jobs/' + L.id, { ms: 10000 }).catch(() => null);
      if (gone()) return true;
      beat('plan');
      if (r && r.status === 200 && r.j && r.j.state === 'cancelled') { Object.assign(L, { done: true, why: 'part ' + ((+L.kId || 0) + 1) + ' was cancelled' }); put('benchLong', JSON.stringify(L)); return longSay(L); }
      if (!r || (r.status !== 200 && r.status !== 404)) return longSay(L);   // (asked again at the next idle turn)
    }
    let plan = null;
    try { plan = await siteJson('bench/plans/' + B.plan + '.json?t=' + Date.now(), 15000); } catch (e) { /* no plan file */ }
    if (gone()) return true;
    beat('plan');
    if (!plan || !Array.isArray(plan.steps)) { B.auto = { at: Date.now(), status: 0, err: 'the plan ' + B.plan + ' could not be read' }; B.idleSince = now(); return longSay(L); }
    if ([...plan.steps, ...(Array.isArray(plan.page) ? plan.page : []), ...(Array.isArray(plan.others) ? plan.others : [])].some(x => x && x.cmd === 'script')) { Object.assign(L, { done: true, why: 'the plan ' + B.plan + ' holds a script step' }); put('benchLong', JSON.stringify(L)); return longSay(L); }
    // (its others once the stories on the cards are known; till then the long run waits, posting nothing: a part posted
    // without them would change the plan's fingerprint below for the parts after it, which ends the long run)
    const sk = Array.isArray(plan.others) && plan.others.length ? await storyKeys() : [];
    if (gone()) return true;
    beat('plan');
    if (!sk) { B.auto = { at: Date.now(), status: 0, err: 'the long run waits: ' + NO_INDEX }; B.idleSince = now(); return longSay(L); }
    const parts = [...(Array.isArray(plan.page) && plan.page.length ? [{ page: true, steps: plan.page }] : []), ...splitPics(withOthers(plan, sk), AUTO_OPENS).map(steps => ({ steps }))];
    // (the plan as its first part was posted: one changed since (a push of tools or docs edits it and keeps the shell) ends the
    // long run, which would otherwise skip or repeat a part)
    const sig = String(G(() => HOST.fingerprint(JSON.stringify([B.plan, parts])), '') || '');
    if (L.sig && sig !== L.sig) { Object.assign(L, { done: true, why: 'the plan ' + B.plan + ' changed after part ' + (+L.k || 0) }); put('benchLong', JSON.stringify(L)); return longSay(L); }
    const k = Math.max(0, Math.floor(+L.k || 0)), P = parts[k];
    if (!P) { Object.assign(L, { done: true, of: parts.length }); put('benchLong', JSON.stringify(L)); return longSay(L); }
    // (the relay's own default when a plan names no need: any for a part of reports and waits only, else xr)
    const need = P.page ? 'page' : plan.need || (P.steps.every(x => x && (x.cmd === 'report' || x.cmd === 'wait')) ? 'any' : 'xr');
    if (!fits(need)) return longSay(L, { session: need });   // (a part it could not take now is not posted: it waits for the session)
    Object.assign(L, { kId: k, k: k + 1, id: '', of: parts.length, done: k + 1 >= parts.length, sig });
    put('benchLong', JSON.stringify(L));
    const main = parts.length - (parts[0].page ? 1 : 0), m = k - (parts[0].page ? 1 : 0), label = String(plan.label || B.plan);
    const base = Object.assign({}, plan, { from: 'auto', why: ('idle: the long run after shell ' + (L.n || G(() => HOST.shell.n, ''))).slice(0, 120), hs: B.hs });
    delete base.page; delete base.others; delete base.skip;
    const body = Object.assign(base, P.page ? { label: label.slice(0, 68) + ' (page part)', need: 'page', steps: P.steps } : { label: main > 1 ? label.slice(0, 64) + ' (' + (m + 1) + ' of ' + main + ')' : label.slice(0, 80), steps: P.steps });
    const r = await call('/api/bench/jobs', { body }).catch(() => null);
    beat('plan');
    B.auto = { at: Date.now(), status: r ? r.status : 0, err: r && r.status >= 300 ? String((r.j && r.j.error) || '').slice(0, 120) : r ? '' : 'the relay did not answer' };
    if (r && r.status === 201 && r.j && r.j.id) L.id = String(r.j.id);
    // (a full queue or a fault of the relay: not taken, tried again at the next idle turn; another refusal ends the long run;
    // no answer leaves it counted: it may have gone in)
    else if (r && (r.status === 429 || r.status >= 500)) Object.assign(L, { k, done: false });
    else if (r) Object.assign(L, { done: true, why: ('refused: ' + ((r.j && r.j.error) || r.status)).slice(0, 80) });
    put('benchLong', JSON.stringify(L));
    longSay(L);
    B.idleSince = now();
    return true;
  }

  // ------------------------------------------------------------------ the report (SPEC 5.5) --
  async function battery() { try { if (!navigator.getBattery) return null; const b = await Promise.race([navigator.getBattery(), sleep(2000).then(() => { throw new Error('no answer'); })]); return Math.round(b.level * 100) + (b.charging ? '+' : ''); } catch (e) { return null; } }
  function where() {
    const A = app(), CH = A ? G(() => HOST.cur.peek('CH'), null) : null;
    let chapter = null;
    if (A && Array.isArray(CH)) CH.forEach((c, i) => { const a = +(c.na !== undefined ? c.na : c.a) || 0; if (A.t >= a - 0.01) chapter = i; });
    return { story: HOST.curKey || '', mode: HOST.picking || G(() => !!HOST.cur.peek("typeof XR !== 'undefined' && XR.on && XR.stories"), false) ? 'stories' : A ? A.mode : '', chapter, t: A ? r2(+A.t) : null, playing: A ? !!A.playing : null };
  }
  // (inp: a job's report, at its start and its report steps, SPEC 35: the session's inputs named, read in the next session
  // frame; hello's reports leave them out)
  async function report(inp) {
    const inputs = inp && HOST.session ? await inputsNow() : null;
    const P = HOST.perfRun && HOST.perfRun.rec, I = P ? G(() => P.info(), {}) : {}, x = HOST.xr || {};
    const S = Object.assign({}, I.settings || {});
    for (const [k, fn] of [['labels', () => x.labels()], ['cards', () => x.cards()], ['free', () => x.free()], ['subs', () => !!x.mine('subs')], ['walk', () => x.walk()], ['sharp', () => x.sharp()], ['occlSmooth', () => HOST.occlusion.smooth()]]) { const v = G(fn, undefined); if (v !== undefined) S[k] = v; }
    // (v244: the release is named by the site's version.json when it serves the shell this page runs, compared by the shell's
    // id: version.json's shell is the last release that changed the shell, so a page on networks-v243 whose shell last
    // changed at v241 was shown as networks-v241, "not reloaded yet". servedShell lets bench.mjs say which is which)
    let served = '', servedShell = '';
    try { const v = await siteJson('version.json?t=' + Date.now(), 10000); if (v) { served = String(v.version || '').slice(0, 40); servedShell = v.shell && typeof v.shell.id === 'string' ? v.shell.id.slice(0, 40) : ''; } } catch (e) { /* offline, or no answer in 10 s (v251: none held hello, and the loop, for good) */ }
    const sid = G(() => HOST.shell.id, ''), same = !!(served && servedShell && sid && servedShell === sid);
    const pk = {};
    for (const m of G(() => HOST.packages.all(), [])) if (m && m.key) pk[m.key] = m.fp;
    const errs = B.errs; B.errs = 0;
    return Object.assign({
      release: same ? served : G(() => 'networks-v' + HOST.shell.n, ''), served, servedShell, shell: G(() => ({ n: HOST.shell.n, id: HOST.shell.id }), null), packages: pk, loaded: Object.assign({}, HOST.fp || {}),
      studio: studioRunning() ? { build: studioRunning(), fp: String(G(() => HOST.fp.studio, '') || '') } : null,   // (v246: the studio file running here, its build stamp: bench.mjs compares it)
      device: I.device || '', model: I.model || '', browser: I.browser || '', ua: navigator.userAgent.slice(0, 200), xr: xrNow(),
      visibility: G(() => (HOST.session ? HOST.session.visibilityState : document.visibilityState), ''), hz: I.hz == null ? null : I.hz, hzList: I.hzList || '', eyeW: I.eyeW == null ? null : I.eyeW, eyeH: I.eyeH == null ? null : I.eyeH,
      fbScale: I.fbScale == null ? null : I.fbScale, fov: I.fov == null ? null : I.fov, battery: await battery(), settings: S,
    }, where(), { view: B.job && B.job.vw && B.job.vw.n ? viewOut(B.job.vw) : null, phase: B.phase, why: B.why, left: B.left ? Object.assign({}, B.left) : null, hs: B.hs, press: Object.assign({}, B.press), auto: B.auto || null, long: B.long ? Object.assign({}, B.long) : null, mods: G(() => HOST.mods.loaded(), []), errs, url: location.origin + location.pathname,
      overlay: ovOut(), wake: WK.state, deaf: B.deaf, deafAt: B.deafAt, loopErr: B.loopErr,
      // (SPEC 46.3: the site serves other extras than this page runs, as last read; bench.mjs status says it in the bench column)
      extrasStale: B.xNew ? B.xSay || '' : '',
      // (SPEC 48: the page emptied after its time without a job, what it closed and when, or why the last try did not empty)
      empty: { after: T.empty, on: emptied() && !!HOST.session, at: B.empty ? B.empty.at : 0, was: B.empty ? B.empty.was : '', cards: B.empty ? B.empty.cards : '', err: B.emptyErr, kept: kept() },
      // (HO, SPEC 5.5: when bench mode ends by itself, ms on this device's clock, and endsIn, the ms until then as this hello is
      // made, so a reader with another clock needs only the hello's age (not left: that is the room left, R1); the depth
      // sensing as real-world occlusion has it)
      until: B.on ? B.until : 0, endsIn: B.on ? Math.max(0, B.until - Date.now()) : 0, depth: depthNow(),
      // (R1, SPEC 32.3: when this page was loaded, on the headset's clock: the cloud's hold reads it to know the page reloaded)
      boot: Math.round(performance.timeOrigin), three: threeNow(), ...(inputs ? { inputs } : {}) });
  }
  // (SPEC 44.3, v364, plan row TJ) the three step: which three.js this device loads from its next page load, written as the
  // developer mode's own switch writes it (localStorage threeRev: 128 or 187; default clears it); only with reload as the
  // job's last step (the relay refuses it otherwise; checked here too), so the page loads that copy at once
  function threeStep(s, J) {
    const rev = String(s.rev);
    if (!['128', '187', 'default'].includes(rev)) throw new Error('rev: 128, 187 or default');
    if (!J.steps.length || (J.steps[J.of - 1] || {}).cmd !== 'reload') throw new Error('a three step needs reload as its job\'s last step');
    const was = get('threeRev') || '';
    put('threeRev', rev === 'default' ? null : rev);
    if (rev !== 'default') G(() => HOST.dev.set3(rev), null);   // (the same key; the page's line and the menu's row follow)
    const t = G(() => HOST.dev.three(), null);
    return { was, now: get('threeRev') || '', running: G(() => String(THREE.REVISION), ''), next: t ? t.next : '', dev: devOn() };
  }
  // (SPEC 44.1, v364, plan row TJ: the three.js this page runs, three-compat.js's repairs, what this device asks for from its
  // next load (localStorage threeRev: '' the default, r187 since the flip, '128', '187', '187-fallback' or '187-failed', or
  // before the flip '128-fallback' or '128-failed') and what the chooser loaded this time)
  function threeNow() {
    let want = '';
    try { want = String(localStorage.getItem('threeRev') || '').slice(0, 16); } catch (e) { /* storage blocked */ }
    return { rev: G(() => String(THREE.REVISION), ''), repairs: G(() => THREE.COMPAT.repairs.length, null), want, asked: String(self.THREE_ASKED || '') };
  }
  // (HO, SPEC 5.5: the depth sensing in four short fields of HOST.occlusion.state(), which only reads: s granted (with n, the
  // depth frames with a valid view so far, and ago, the last depth frame's age in ms), none (not given by the browser), less
  // (AR asked for less, v327) or noar (no AR session now); null while occlusion.js has not loaded. Never a yes from the model alone)
  function depthNow() {
    const st = G(() => (HOST.occlusion && HOST.occlusion.state ? HOST.occlusion.state() : null), null);
    if (!st) return null;
    if (!st.session || !st.ar) return { s: 'noar' };
    const d = st.depth || {};
    if (d.enabled) return { s: 'granted', n: +d.valid || 0, ago: st.lastDepthAt ? Math.round(performance.now() - st.lastDepthAt) : -1 };
    return { s: /less/.test(String(d.why || '')) ? 'less' : 'none' };
  }
  // (every error while bench mode is on is counted for the next report; a job's measure steps list them: perfrun.js)
  try { HOST.quietly(() => { window.addEventListener('error', () => { B.errs++; }); window.addEventListener('unhandledrejection', () => { B.errs++; }); }); } catch (e) { /* none */ }

  // ------------------------------------------------------------------ a job --
  class Stop extends Error {}
  // a step's promise against the job's stop (a cancel, a switch-off, a room), its own time limit and the job's
  function race(p, ms, J) {
    return new Promise((res, rej) => {
      let done = false;
      const end = (f, v) => { if (done) return; done = true; clearTimeout(t); clearInterval(iv); f(v); };
      const left = Math.max(1000, J.limit * 1000 - (Date.now() - J.t0));
      const lim = Math.min(ms, left), t = setTimeout(() => end(rej, new Error('timed out after ' + Math.round(lim / 1000) + ' s')), lim);
      const iv = setInterval(() => { if (J.stop) end(rej, new Stop(J.stop)); }, 100);
      Promise.resolve(p).then(v => end(res, v), e => end(rej, e));
    });
  }
  const until = async (fn, ms, why, J) => { const t0 = now(); for (;;) { if (J && J.stop) throw new Stop(J.stop); let v = false; try { v = fn(); } catch (e) { v = false; } if (v) return v; if (now() - t0 > ms) throw new Error(why || 'timed out after ' + Math.round(ms / 1000) + ' s'); await sleep(100); } };
  const cap = o => { const s = JSON.stringify(o === undefined ? null : o); return s.length <= OUTMAX ? JSON.parse(s) : { cut: true, bytes: s.length, head: s.slice(0, 2000) }; };
  async function runJob(job, stale) {
    const J = B.job = { id: job.id, expect: job.expect && typeof job.expect === 'object' ? job.expect : {}, label: String(job.label || '').slice(0, 80), steps: job.steps || [], i: -1, of: (job.steps || []).length, cmd: '', stop: '', t0: Date.now(), limit: +job.limit || 300, sound: !!job.sound, picN: 0, need: job.need,
      vw: { mode: VIEWS.includes(job.view) ? job.view : 'fixed', applied: false, placed: false, lent: false, n: 0, why: '', real: null, head: null, rig: null, world: null, still: null, wait: null },
      presses: { select: 0, squeeze: 0 }, realS: null, realF: null,   // (SPEC 35: the real sources' presses, counted)
      // (L4, SPEC 37: a group's member: its group as the relay tied it, the studio item the actor moved, the hand logs' sampling)
      group: job.group && typeof job.group === 'object' && typeof job.group.id === 'string' ? job.group : null, gItem: '', gHL: 0 };
    const out = { hs: B.hs, ok: true, why: '', t0: J.t0, t1: 0, steps: [], report: null };
    if (stale) out.stale = stale;   // (v240: the site serves a newer shell and this page may not reload yet)
    const keep = () => put('benchJob', JSON.stringify({ id: J.id, step: Math.max(0, J.i), at: J.t0 }));
    keep();
    phaseSet('busy');
    // (the headset's menu closed: developer mode opens it on What is new as a session begins, and a picture would show it)
    if (HOST.session) G(() => HOST.collab.panelOpen && HOST.collab.menu && HOST.collab.panelOpen(false));
    const P = await HOST.mods.load('perfRun');
    const rec = P && P.rec;
    if (rec) rec.errors(true);
    // (the job's heartbeat: progress every 10 s; a cancel is learnt from its answer)
    // (L4, SPEC 37.2: a group's member learns from the answer that its group broke, so it waits at no later sync point)
    const tell = async note => { try { const a = await send(J.id, 'progress', { hs: B.hs, step: J.i, of: J.of, note: red(note || J.cmd) }); if (a.j && a.j.cancel) J.stop = 'cancelled'; else if (a.j && typeof a.j.stop === 'string' && a.j.stop && !J.stop) J.stop = red(a.j.stop).slice(0, 200); } catch (e) { /* the next one */ } };
    const beat = setInterval(() => { if (!J.stop) tell(); ovRenew(); }, 10000);
    // (R1: the job's own bench room is not a stop; any other room is)
    const roomWatch = setInterval(() => { if (G(() => !!(HOST.collab && HOST.collab.code), false) && !roomMine()) J.stop = 'a shared room was joined'; }, 250);
    // (R1: the job after a room keep and reload owns the room the marker named: the marker goes, the job's end leaves it)
    J.p0 = now(); J.ses0 = sesId();
    // (fixer: only a job whose first peer step is peer again, the rooms plan's next part; any other job handed out first
    // finds the kept room dropped before it starts, and is never run in it)
    if (B.room && B.mark) {
      const pg = J.steps.find(s => s && s.cmd === 'peer');
      if (pg && pg.do === 'again') { J.room = B.room; J.roomed = true; B.mark = null; put('benchRoom', null); }
      else roomDrop('a job not of the rooms plan came first');
    }
    try {
      B.dry = true; B.ed = null;   // (v241: the studio saves nothing while a job runs, SPEC 19; cleared in the finally)
      realOn(J);
      out.report = await report(true);
      if (HOST.perfRun && HOST.perfRun.on && HOST.perfRun.on()) throw new Error('the performance run is on');
      if ((J.need === 'xr' || J.need === 'ar' || J.need === 'vr') && !HOST.session) throw new Error('needs a headset session');
      for (const [name, v] of Object.entries(job.with || {})) await borrow(name, v);
      for (let i = 0; i < J.of; i++) {
        const s = J.steps[i] || {};
        J.i = i; J.cmd = String(s.cmd || ''); keep(); bump();
        await tell(s.label || J.cmd);
        if (J.stop) throw new Stop(J.stop);
        const r = { i, cmd: J.cmd, ok: true, t0: Date.now(), t1: 0 };
        if (s.label) r.label = s.label;
        try {
          if (J.cmd === 'reload' && i !== J.of - 1) throw new Error('reload is a job\'s last step only');
          if (J.cmd === 'reload') { r.t1 = Date.now(); out.steps.push(r); J.reload = true; break; }
          // (HO, SPEC 41.4: bench mode switched off once the job's result is posted, done: the job's last step)
          if (J.cmd === 'benchoff' && i !== J.of - 1) throw new Error('benchoff is a job\'s last step only');
          if (J.cmd === 'benchoff') { r.t1 = Date.now(); r.out = { off: true }; out.steps.push(r); J.off = true; break; }
          J.tok = {};
          // (a probe's or script's view placed before its own time limit starts: the wait for a still headset is not its)
          if (J.cmd === 'probe' || J.cmd === 'script') await race(viewKeep(J), T.stillMax + 10000, J);
          r.out = cap(await race(step(s, J, rec), limitOf(s, J), J));
          if (r.out && typeof r.out === 'object' && !Array.isArray(r.out) && /^(open|explore|seek)$/.test(J.cmd) && J.vw.n) r.out.view = viewOut(J.vw);
        } catch (e) {
          if (e instanceof Stop) { r.ok = false; r.err = red(e.message); out.steps.push(r); throw e; }
          r.ok = false; r.err = red(String(e && e.message || e)).slice(0, 300);
          if (e && e.out && typeof e.out === 'object') r.out = cap(e.out);   // (a room wait's or check's state as it failed)
        } finally {
          // (a probe or script that timed out may still be running: its api stops with the step, and its rays or
          // segment end here, not in the next step)
          J.tok = null; raysEnd(); segEnd(rec, 'the step ended'); moveOff();
          // (v295, SPEC 32.10: a calibration a step left unfinished (a time-out, a stop) is cancelled with it, so the trigger
          // never keeps taking marks)
          if (J.calib) { J.calib = false; G(() => { if (HOST.room.internals().calib) HOST.room.cancel(); }); }
        }
        r.t1 = Date.now();
        out.steps.push(r);
        if (!r.ok && !s.soft) { out.ok = false; out.why = r.err; break; }
      }
    } catch (e) {
      out.ok = false; out.why = red(String(e && e.message || e)).slice(0, 300);
    } finally {
      clearInterval(beat); clearInterval(roomWatch);
      // (L4: the hand logs' sampling a group room began: no more asking; it stops by itself 3 s on (shared.js), unless a run
      // log asks for it meanwhile, which 'off' would have cut)
      if (J.gHL) { clearInterval(J.gHL); J.gHL = 0; }
      // (R1, SPEC 32.3: at every end the bench room is left on purpose and forgotten, the peer closed, the first headset's
      // circle as this device has it; only a job that ended room keep and reload leaves its marker and copy for the rejoin)
      if (J.roomed) {
        if (J.kept && J.reload && out.ok && B.on) { peerClose(); B.reloading = now() + 10000; out.roomEnd = { kept: true }; }
        else {
          // (what went and what of the room is still here, in the record: a test reads it, the 1 s tick being a second layer)
          const code = B.room || J.room || '', went = roomDrop('the bench job ended');
          out.roomEnd = { went: Array.isArray(went) ? went : [], held: code ? G(() => HOST.collab.bench.held(code), []) || [] : [] };
          // (v295, SPEC 32.10: a saved anchor the device holds now that it did not as the job's first room step ran, but the
          // placement's own (handlesNew leaves them out): one made in the bench room, never allowed)
          const na = handlesNew(J);
          if (na && na.length) out.roomEnd.held.push('anchors');
        }
        G(() => HOST.collab.autoAll(get('collabAutoAll') !== 'off'));
      }
      // (v295: the guide's opening by itself, which a calibrate step turned off for the rest of the job, as it was)
      if (typeof J.guideWas === 'boolean') G(() => HOST.collab.autoGuide(J.guideWas));
      AB.clear();   // (every A/B switch the job set: the story as shipped again, SPEC 23.2)
      raysEnd();
      if (rec) { try { rec.close('the job ended'); } catch (e) { /* none open */ } rec.errors(false); }
      segOwn = null;
      B.picWant = null;
      out.view = J.vw.n ? viewOut(J.vw) : null;
      J.over = true;   // (a step that ran past its stop or time limit places no fixed view after this: viewPlace)
      realOff(J); out.presses = Object.assign({}, J.presses);   // (SPEC 35: after J.over, so pre adds them to no session again)
      try { editPutBack(); } catch (e) { /* the studio went */ } finally { B.dry = false; }
      await viewEnd(J).catch(() => {});
      if (giveBack() && !out.why) out.put = 'borrowed settings put back';
      out.t1 = Date.now();
      put('benchJob', null);
      // (v251 review: the loop's last beat is from before the job; marked now, or the watchdog's tick during the result's
      // send, B.job already null, would call a long job's end deaf and start a second loop)
      B.beat = now(); B.at = 'job result';
      // (SPEC 34.3: B.ending until the result's post has returned: no loop asks for work meanwhile, which the relay would take
      // for this job's loss, as after a switch off and on while the post is slow)
      B.ending = J.id;
      B.job = null;
      // (plan row MR, row 10, seen on q3x at v381: the reload for a new shell came between B.job's end and the result's post,
      // and the relay took the finished job for lost. hold() answers B.ending too, so HOST.live waits for the post; one with no
      // answer, or a proxy's 5xx while the relay restarts, is tried again (after 2, 5 and 10 s), the reload waiting meanwhile)
      try {
        phaseSet(B.on ? phaseNow() : 'off');
        const body = redOut(out);
        for (let k = 0; k < 4; k++) {
          if (k) await sleep([0, 2000, 5000, 10000][k]);
          const a = await send(J.id, 'result', body).catch(() => null);
          if (a && a.status && a.status < 500 && a.status !== 429) break;
        }
      } finally { if (B.ending === J.id) B.ending = ''; }
    }
    if (J.reload && B.on) setTimeout(() => G(() => HOST.live.reload('bench')), 300);
    // (HO, SPEC 41.4: after the result's post, so the job ends done; then one last hello says so, and the page asks for nothing)
    if (J.off && out.ok && B.on) { set(false, OFF_OVERVIEW); await hello(true); }
  }
  // (the steps that place the view have the wait for a still headset on top, v234)
  const limitOf = (s, J) => (s.cmd === 'open' && J && ((s.story && J.expect[s.story]) || ((s.scene || s.story === 'studio') && J.expect.studio)) ? T.expect + 10000 : 0) + ((s.cmd === 'script' && +s.limit > 0 ? Math.min(3600, +s.limit) * 1000 : 0) || ({ view: 30000 + T.stillMax, ctl: 15000, edit: (+s.sec || 10) * 3000 + 60000 + T.stillMax, open: (s.scene ? 75 : 90) * 1000 + 30000 + T.stillMax, measure: (+s.sec || 1) * 3000 + 30000 + T.stillMax, rays: (+s.sec || 10) * 3000 + 30000 + T.stillMax, wait: s.until ? 65000 : (+s.sec || 0) * 1000 + 5000, pic: 15000 + T.stillMax, report: 20000,
  // (R1, SPEC 32.4: a room wait its own sec and a margin, a keep the Stories screen's wait, a peer at its sec for the presence)
  // (v295, SPEC 32.10: a calibration its readiness wait and the hand, the head and the anchors' window on top)
  room: s.do === 'wait' ? num(s.sec, 20, 1, 120) * 1000 + 5000 : s.do === 'calibrate' ? num(s.sec, 10, 1, 30) * 1000 + 45000 : s.do === 'keep' || s.do === 'home' ? 45000 : s.do === 'people' ? num(s.sec, 5, 1, 30) * 1000 + 15000 : 20000,
  // (v296, SPEC 33: a crowd its presence wait and its members' wait, each sec, and the relay's answer)
  peer: s.do === 'at' ? num(s.sec, 10, 1, 60) * 1000 + 15000 : s.do === 'crowd' ? num(s.sec, 15, 1, 60) * 2000 + 20000 : s.do === 'make' || s.do === 'again' ? 40000 : 20000,
  // (L4, SPEC 37: a group room or sync point the relay's wait (sec) and a margin for its last answer; same and pick the room's)
  group: s.do === 'room' ? num(s.sec, 180, 10, 300) * 1000 + 45000 : s.do === 'sync' ? num(s.sec, 60, 1, 300) * 1000 + 45000 : 20000 })[s.cmd] || 3600000);

  // ------------------------------------------------------------------ the commands (SPEC 5.2) --
  // (SPEC 48.4) the steps that need a story or the studio: on an emptied page each fails saying why, before it does anything
  const NEEDS = new Set(['seek', 'play', 'pause', 'explore', 'ctl', 'view', 'measure', 'rays', 'edit', 'ab', 'budget', 'replay']);
  async function step(s, J, rec) {
    if (NEEDS.has(s.cmd) && emptied()) throw new Error(emptyNo());
    switch (s.cmd) {
      case 'report': return report(true);
      // (HO, SPEC 41.4: bench mode's end twelve hours from now, no reload; kept as a switch-on keeps it)
      case 'renew': {
        if (!B.on) throw new Error('bench mode is off');
        const was = B.until;
        B.until = Date.now() + HOURS * 3600 * 1000;
        put('benchOn', JSON.stringify({ until: B.until }));
        bump();
        return { until: B.until, was };
      }
      case 'open': {
        // (v240: what the site serves, read before the open: a newer shell said in the step, the package index brought up to
        // date so the open loads the new files, and the fingerprint a job expects waited for)
        // (v246: a step its job left (ended, timed out: J.over, or its token gone) goes no further: it never opens a story)
        const tok = J.tok, on = () => { if (J.stop) throw new Stop(J.stop); if (J.over || J.tok !== tok || B.job !== J) throw new Stop('the step ended'); };
        ovRenew();
        const sv = await servedNew(true), xs = await servedX(true);
        on();
        const sf = s.scene || s.story === 'studio' ? null : await siteFresh(s.story, J, on);
        // (v246: the studio, a page that is not a package: the build the site serves (version.json), waited for when the job
        // expects one, its file fetched fresh when the one loaded here is older (HOST.live.due))
        const sb = s.scene || s.story === 'studio' ? await studioFresh(J, on) : null;
        on();
        const o = s.scene ? await openScene(s, J, on) : await openStory(s.story, J, undefined, on);
        if (sb) { const run = studioRunning(); o.build = run.slice(0, 8); if (sb.build && run !== sb.build) throw new Error('the studio running is build ' + (run || 'unknown').slice(0, 8) + ', the site serves ' + sb.build.slice(0, 8) + ': reload the page'); }
        if (sf && sf.unread) o.index = 'site index unreadable, ran on cached files';
        const fp = s.scene ? '' : String(G(() => HOST.packages.ran(s.story), '') || G(() => HOST.fp[s.story], '') || '');
        if (fp) o.fp = fp.slice(0, 8);
        if (fp && B.ov && B.ov.keys[s.story] && B.ov.keys[s.story].fp === fp) o.ov = true;   // (the overlay's files, SPEC 22.3)
        if (sv) o.stale = 'stale shell: runs networks-v' + G(() => HOST.shell.n, '?') + ', the site serves ' + sv;
        if (xs && B.xSay) o.extras = B.xSay;   // (SPEC 46.3: the job runs; the idle page reloads after it)
        await viewPlace(J, true);
        return o;
      }
      case 'seek': {
        const A = need(app());
        const CH = G(() => HOST.cur.peek('CH'), null) || [];
        let t = +s.t;
        if (s.chapter !== undefined) { const c = CH[s.chapter]; if (!c) throw new Error('no such chapter: ' + s.chapter); t = (+(c.na !== undefined ? c.na : c.a) || 0) + 0.05; }
        if (A.mode !== 'story') A.enterStory(t); else A.seek(t);
        playSet(A, !!s.play);
        await sleep(1000);
        await viewPlace(J, true);
        const w = where();
        return { mode: w.mode, chapter: w.chapter, t: w.t, playing: w.playing };
      }
      case 'play': case 'pause': {
        const A = need(app());
        if (s.cmd === 'play' && A.mode !== 'story') A.enterStory(+A.t || 0);
        playSet(A, s.cmd === 'play');
        await sleep(200);
        return { t: r2(+A.t), playing: !!A.playing };
      }
      case 'explore': {
        const A = need(app());
        if (A.mode !== 'explore') A.enterExplore();
        await sleep(500);
        const tabs = G(() => [...document.querySelectorAll('#explore .tabs [data-tab]')].map(x => x.dataset.tab).filter(t => /^[\w-]{1,30}$/.test(t)), []);
        let tab = null;
        if (s.tab !== undefined) {
          tab = typeof s.tab === 'number' ? tabs[s.tab] : tabs.includes(s.tab) ? s.tab : undefined;
          if (tab === undefined) throw new Error('no such tab: ' + s.tab);
          // (a tab id the story's own panel lists, checked above: never the job's text as it came)
          if (!G(() => HOST.cur.peek("typeof showTab === 'function'"), false)) throw new Error('this story has no tabs to show');
          HOST.cur.peek('showTab(' + JSON.stringify(tab) + ')');
          await sleep(500);
        }
        await viewPlace(J, true);
        return { tabs, tab };
      }
      case 'set': return borrow(s.name, s.value);
      case 'view': {
        // (fixed, near or inside from here to the job's end, placed afresh as open does; as is is a job's own only)
        if (!['fixed', 'near', 'inside'].includes(s.mode)) throw new Error('not a view: ' + String(s.mode).slice(0, 20) + ' (fixed, near or inside; as is only for a whole job)');
        if (!HOST.session) throw new Error('needs a headset session');
        J.vw.mode = s.mode;
        await viewPlace(J, true);
        return { view: viewOut(J.vw) };
      }
      case 'ctl': return ctl(s, J);
      case 'three': return threeStep(s, J);
      case 'measure': return measure(rec, +s.sec, s.name || '', J);
      case 'rays': return rays(s, J, rec);
      case 'edit': return edit(s, J, rec);
      case 'pic': return pic(s, J);
      case 'ab': return abStep(s, J, rec);
      case 'budget': return budget(s, J, rec);
      case 'replay': return replay(s, J, rec);
      case 'probe': return runProbe(s.name, s.args, J);
      case 'script': return runProbe('', s.args, J, s.code);
      case 'room': return roomStep(s, J);
      case 'peer': return peerStep(s, J);
      case 'group': return groupStep(s, J);
      case 'wait':
        if (s.until === 'quiet') { const t0 = now(); await until(() => !HOST.busy, 60000, 'the app stayed busy', J); return { waited: r2((now() - t0) / 1000) }; }
        await sleep((+s.sec || 0) * 1000);
        return { waited: +s.sec || 0 };
      default: throw new Error('not a command: ' + String(s.cmd).slice(0, 20));
    }
  }
  function need(A) { if (!A) throw new Error(emptied() ? emptyNo() : 'no story is open (open one first)'); return A; }
  // (L4, SPEC 37.3) play or pause: in a shared room as a person's press does (the story's togglePlay, which shared.js wraps so
  // the circle's clock is published to the room; a playing set by hand would be put back by the room's clock), else as before
  function playSet(A, on) {
    if (G(() => HOST.collab.joined, false) && typeof A.togglePlay === 'function') { if (!!A.playing !== on) A.togglePlay(); if (!!A.playing === on) return; }
    A.playing = on;
  }
  // (v240) the page's package index read again past every cache (HOST.packages.read, as HOST.live reads it: a package run
  // here whose fingerprint changed is marked to be fetched fresh), so the open that follows loads what the site serves. A
  // fingerprint the job expects for this story (tools/bench/bench.mjs from the local packages/index.json, or --fp): the
  // index read again every 5 s for up to 120 s while the site serves another (a job sent right after a push waits for the
  // deploy), then the step fails saying both
  async function siteFresh(key, J, on) {
    const want = typeof J.expect[key] === 'string' ? J.expect[key] : '', t0 = now();
    for (;;) {
      if (on) on();
      // (a read that fails keeps the index as last read (HOST.packages.ok() false): the open runs on those files and says so)
      let unread = false;
      try { await HOST.packages.read(); } catch (e) { /* offline: the index as it was */ }
      if (!G(() => HOST.packages.ok(), true)) unread = true;
      const m = G(() => HOST.packages.get(key), null), fp = m ? String(m.fp || '') : '';
      if (!want || fp.startsWith(want)) return { fp, unread };
      if (J.stop) throw new Stop(J.stop);
      if (now() - t0 >= T.expect) throw new Error((unread ? 'the site index could not be read; ' : '') + (fp ? 'the site serves ' + key + ' ' + fp.slice(0, 8) : 'the site serves no package ' + key) + ', the job expects ' + want.slice(0, 8) + ' (not deployed yet? --any-fp runs on what the site serves)' + (B.ovKeys.has(key) && !(B.ov && B.ov.keys[key]) ? ' (an overlay of ' + key + ' ended?)' : ''));
      await sleep(T.expectEvery);
    }
  }
  // (v246) the studio's build the site serves (version.json's stories.studio.build, read past every cache: HOST.live.check,
  // which also marks a newer file to be fetched as the studio opens or starts again: HOST.live.due, HOST.rerun), the one
  // the job expects (tools/bench/bench.mjs, from this checkout's version.json) waited for as a package's fingerprint is.
  // The bench's v245 headset ran v244's studio on a v245 page: the studio on show was started again for each scene with
  // the file it had (HOST.run), its swap waiting for a quiet moment that no bench job gives
  async function studioFresh(J, on) {
    const want = typeof J.expect.studio === 'string' ? J.expect.studio : '', t0 = now();
    for (;;) {
      on();
      let v = null;
      try { v = await HOST.live.check('bench'); } catch (e) { v = null; }
      // (v247: the relay's --watch on, or a file: page, gives no check: version.json read here, past every cache; a file:
      // page that cannot read it at all does not wait)
      const W = !v && G(() => !!HOST.live.state().watching, false), file = location.protocol === 'file:';
      if (!v && (W || file)) {
        try { v = await siteJson('version.json?t=' + Date.now(), 10000); } catch (e) { v = null; }
        if (!v && file) return { build: '', unread: true };
      }
      const e = v && v.stories && v.stories.studio, build = e && typeof e.build === 'string' ? e.build : '';
      if (!want || build.startsWith(want)) return { build, unread: !v };
      if (now() - t0 >= T.expect) throw new Error((v ? 'the site serves the studio\'s build ' + (build.slice(0, 8) || 'unknown') : 'the site\'s version.json could not be read') + ', the job expects ' + want.slice(0, 8) + ' (not deployed yet? --any-fp runs on what the site serves)');
      await sleep(T.expectEvery);
    }
  }
  // the studio's build running here ('' none open, or one too old to say)
  const studioRunning = () => (HOST.curKey === 'studio' && HOST.cur ? String(G(() => HOST.cur.peek("typeof STUDIO !== 'undefined' && STUDIO.build || ''"), '') || '') : '');
  const showStory = () => G(() => HOST.cur.peek("typeof XR !== 'undefined' && XR.on && XR.stories ? (XR.stories = false, XR.inStory = true, 1) : 0"), 0);
  async function openStory(key, J, hash, on) {
    if (!KEYRE.test(String(key)) || !HOST.meta(key)) throw new Error('no such story: ' + String(key).slice(0, 32));
    await until(() => !HOST.busy, 60000, 'the app stayed busy', J);
    if (on) on();
    // (v240: the story on show whose package changed since it ran here is swapped for its new files, HOST.swap, not kept;
    // v246: a page that is not a package, the studio, likewise when a newer file of it is known, HOST.live.due)
    const pk = G(() => HOST.packages.get(key), null), ran = G(() => HOST.packages.ran(key), '');
    const due = !pk && HOST.curKey === key && !!HOST.cur && G(() => HOST.live.due(key), false);
    const old = !!(!hash && HOST.curKey === key && HOST.cur && ((pk && ran && ran !== pk.fp) || due));
    const t0 = now(), was = HOST.curKey === key && HOST.cur && !hash && !old;
    if (!was) {
      if (old) { if (!(await HOST.swap(key))) throw new Error('the new files of ' + key + ' did not load'); }
      else if (hash && HOST.curKey === key && HOST.cur) { if (!(await HOST.rerun(HOST.meta(key), hash))) throw new Error('the ' + key + ' did not start again'); }   // (v246: a newer file first)
      else HOST.start(key, hash);
      await sleep(50);
      await until(() => !HOST.busy && HOST.curKey === key && HOST.cur && G(() => HOST.loading.built(), false), (key === 'studio' ? 75 : 90) * 1000, (HOST.curKey === key ? 'did not load' : 'did not start') + ' within ' + (key === 'studio' ? 75 : 90) + ' s', J);
    }
    const n0 = B.frameN;
    await until(() => B.frameN > n0, 30000, 'no frame was drawn', J);
    showStory();
    const build = G(() => { const m = HOST.cur.peek('typeof LOAD !== "undefined" ? LOAD.ms : null'); return m && typeof m === 'object' ? Math.round(Object.values(m).reduce((a, b) => a + (Array.isArray(b) ? +b[1] || 0 : +b || 0), 0)) : null; }, null);
    return { key, load: was ? null : Math.round(now() - t0), build, was: !!was };
  }
  async function openScene(s, J, on) {
    const name = String(s.scene), src = s.src === 'relay' ? 'relay' : 'examples';
    if (!NAMERE.test(name)) throw new Error('no such scene: ' + name.slice(0, 40));
    const hash = '#studio' + (src === 'examples' ? '&scenes=examples' : '') + '&scene=' + encodeURIComponent(name);
    const o = await openStory('studio', J, hash, on);
    let calm = 0;
    await until(() => {
      const st = G(() => HOST.cur.peek('STUDIO.state()'), null);
      if (!st || st.scene !== name || st.listing !== 'ok') { calm = 0; return false; }
      const busy = Object.values(st.models || {}).some(m => m && (m.state === 'loading' || m.state === 'parsing'));
      calm = busy ? 0 : calm + 1;
      return calm >= 5;
    }, 75000, 'the scene ' + name + ' did not open within 75 s', J);
    return Object.assign(o, { scene: name, src });
  }

  // ---- measuring: perfrun.js's recorder (SPEC 6), and what the log lacks: lines, points, textures, geometries, programs
  // the recorder's segment this page opened last: a step closes only its own (one left by a probe that timed out is
  // not the next step's to lose)
  let segOwn = null;
  const segOpen = (rec, key) => (segOwn = rec.open('bench', HOST.curKey || '', key));
  // (a segment's counts an eye: the session's views as the last placement read them, 1 on a page; SPEC 25.1)
  const viewsNow = () => (HOST.session ? B.views || null : 1);
  const segClose = (rec, S, why) => { if (!S || segOwn !== S) return null; segOwn = null; return rec.close(why, viewsNow()); };
  const segEnd = (rec, why) => { if (rec && segOwn) segClose(rec, segOwn, why); };
  async function measure(rec, sec, name, J) {
    if (!rec) throw new Error('the performance run\'s recorder did not load');
    await viewKeep(J);
    const S = segOpen(rec, name);
    moveOn();
    const lim = sec * 3000 + 30000, t0 = now(), ge = glErrs();
    try { await until(() => S.clk >= sec * 1000 || (now() - t0 > lim && (S.why = 'watchdog: frames stopped coming')), lim + 5000, '', J); } catch (e) { ge.stop(); moveOff(); segClose(rec, S); throw e; }
    ge.stop();
    if (segOwn !== S) throw new Stop('the step ended');
    const mv = moveOff();
    const g = extras(segClose(rec, S), J, mv);
    if (g) g.three = threeSeg(ge);
    return g;
  }
  // (SPEC 44.2, v364, plan row TJ: GL errors raised while measuring, read as the stretch begins and as it ends, never in
  // between: getError waits for the GPU, which would nudge the very frame times compared. GL keeps each code raised until it
  // is read, so the end's read has every code raised in the stretch, once each; at most 8 a read)
  function glErrs() {
    const o = { n: 0, codes: {} }, gl = G(() => HOST.renderer.getContext(), null);
    const read = () => { if (!gl) return; for (let k = 0, e; k < 8 && (e = G(() => gl.getError(), 0)); k++) { o.n++; o.codes[e] = (o.codes[e] || 0) + 1; } };
    read();   // (an error left from before the stretch is not its own: counted, then cleared)
    const before = o.n; o.n = 0; o.codes = {};
    o.stop = () => { read(); o.stop = () => {}; };
    o.before = before;
    return o;
  }
  // (a measured stretch's three.js: revision, repairs, GL errors, programs, the session's mends (HOST.xrSettled), the layer's
  // kind, depth sensing as three.js has it, the foveation read back from the layer)
  function threeSeg(ge) {
    const r = HOST.renderer, s = HOST.session, bl = G(() => s.renderState.baseLayer, null);
    return { rev: G(() => String(THREE.REVISION), ''), repairs: G(() => THREE.COMPAT.repairs.length, null), glErr: ge.n, glCodes: ge.codes, glBefore: ge.before,
      prog: G(() => r.info.programs.length, null), settled: G(() => HOST.xrSettled, null), layer: bl ? G(() => bl.constructor.name, '') : null,
      depthSensing: s ? G(() => (r.xr.hasDepthSensing ? !!r.xr.hasDepthSensing() : null), null) : null, fov: G(() => HOST.xr.fovNow(), null) };
  }
  // the head's watch over a measured stretch (v234): HOST.xr.benchMove reads the pose three.js reads anyway, nothing more
  const moveOn = () => G(() => (HOST.session && HOST.xr.benchMove ? HOST.xr.benchMove(true) : null), null);
  const moveOff = () => G(() => (HOST.xr.benchMove && HOST.xr.benchMoveOn() ? HOST.xr.benchMove(false) : null), null);
  function extras(g, J, mv) {
    if (!g) return g;
    if (J && J.vw && J.vw.n) g.view = viewOut(J.vw);   // (none on a page: nothing to place)
    if (g.view && mv) g.view.moved = { m: mv.m, deg: mv.deg };
    // (what was borrowed, as the segment ran: occlusion other than off, or the automatic quality on, is not comparable, v234)
    g.occl = G(() => (HOST.occlusion ? HOST.occlusion.own() : get('xrOccl') || 'off'), null); g.auto = G(() => HOST.xr.auto(), null);
    const I = G(() => HOST.renderer.info, null);
    g.tex = I ? I.memory.textures : null; g.geo = I ? I.memory.geometries : null; g.prog = I && I.programs ? I.programs.length : null;
    return g;
  }

  // ---- the steps of the shorter loop (SPEC 23, 25, 24): A/B in one job, the counts per chapter, a note's snapshot replayed
  const num = (v, d, a, b) => (v === undefined || v === null || v === '' || !Number.isFinite(+v) ? d : Math.min(b, Math.max(a, +v)));
  // a pause the job's stop ends (a step left behind, its job over, goes no further)
  async function nap(ms, J) {
    const t0 = now();
    for (;;) {
      if (J.stop) throw new Stop(J.stop);
      if (J.over || B.job !== J) throw new Stop('the step ended');
      const left = ms - (now() - t0);
      if (left <= 0) return;
      await sleep(Math.min(200, left));
    }
  }
  // the story's builds done (SPEC 23.2): a fixed expression, read after two frames (a switch is read as a frame draws), at
  // most 30 s; { settled, build: seconds waited, seen: a build was under way }
  const BUILDX = 'GL.jobPend || (typeof PRIME !== "undefined" && PRIME.q.length > 0)';
  async function buildWait(J) {
    await frames(2, J);
    const t0 = now();
    let seen = false;
    for (;;) {
      if (J.stop) throw new Stop(J.stop);
      if (!G(() => !!HOST.cur.peek(BUILDX), false)) return { settled: true, build: r2((now() - t0) / 1000), seen };
      seen = true;
      if (now() - t0 > 30000) return { settled: false, build: 30, seen };
      await sleep(100);
    }
  }
  // ---- A/B (SPEC 23.2): for each stretch of the order (ABBA repeated by default) the switch set, the story sought to t when
  // given, settle, the build wait, the fixed view placed again, then sec measured (or a measured sweep of the pretend rays);
  // the switch as it was before the step at its end (and every switch cleared as the job ends)
  async function abStep(s, J, rec) {
    if (!rec) throw new Error('the performance run\'s recorder did not load');
    const name = String(s.name || '');
    if (!ABRE.test(name)) throw new Error('not a switch\'s name: ' + name.slice(0, 40) + ' (the story\'s key, a dot, the switch: hello.many)');
    if (!abVal(s.a) || !abVal(s.b)) throw new Error('a switch\'s value is a number, true or false, or a string of at most 80 characters');
    const sec = num(s.sec, 10, 2, 120), rounds = Math.round(num(s.rounds, 2, 1, 8)), settle = num(s.settle, 2, 0, 30), order = s.order === 'abab' ? 'abab' : 'abba';
    if (s.rays && !HOST.session) throw new Error('rays need a headset session');
    if (s.t !== undefined) need(app());
    const seq = order.repeat(rounds), had = AB.has(name), was = AB.get(name), segs = [];
    try {
      for (let k = 0; k < seq.length; k++) {
        const arm = seq[k];
        AB.set(name, arm === 'a' ? s.a : s.b);
        if (s.t !== undefined) { const A = need(app()), t = num(s.t, 0, 0, 36000); if (A.mode !== 'story') A.enterStory(t); else A.seek(t); A.playing = !!s.play; }
        await nap(settle * 1000, J);
        const bw = await buildWait(J);
        await viewPlace(J, true);
        const g = s.rays ? (await rays({ preset: s.rays, sec, measure: true }, J, rec)).seg : await measure(rec, sec, 'ab ' + arm, J);
        // (the stretch's ends on the headset's clock, for the helper's GPU rows: its frames' time back from its end)
        const w1 = Date.now(), w0 = w1 - Math.round(((g && g.dur) || sec) * 1000);
        const o = { arm, k, w0, w1, settled: bw.settled, build: bw.build, built: bw.seen };
        if (g) for (const f of ['n', 'mean', 'p50', 'p95', 'max', 'miss', 'js', 'calls', 'tri', 'views', 'dur', 'view']) if (g[f] !== undefined) o[f] = g[f];
        segs.push(o);
      }
    } finally { if (had) AB.set(name, was); else AB.delete(name); }
    const arm = a => {
      const L = segs.filter(x => x.arm === a && x.n), n = L.reduce((t, x) => t + x.n, 0), secs = L.reduce((t, x) => t + (+x.dur || 0), 0);
      const avg = f => { const v = L.map(x => x[f]).filter(x => x !== null && x !== undefined && Number.isFinite(+x)); return v.length ? r2(v.reduce((t, x) => t + +x, 0) / v.length) : null; };
      const miss = L.some(x => x.miss !== null && x.miss !== undefined) ? L.reduce((t, x) => t + (+x.miss || 0), 0) : null;
      return { n, mean: n ? r2(L.reduce((t, x) => t + (+x.mean || 0) * x.n, 0) / n) : null, p95: avg('p95'), miss, missPerSec: miss !== null && secs ? r2(miss / secs) : null, js: avg('js'), calls: avg('calls'), tri: avg('tri') };
    };
    return { name, a: s.a, b: s.b, order: seq.toUpperCase(), sec, settle, segs, arms: { a: arm('a'), b: arm('b') } };
  }
  // ---- budgets (SPEC 25.2): for each chapter in order the story sought there (paused), settle and the build wait, the view
  // placed again, a segment; then explore (8 s on); counts an eye (the segment's, divided by the views). With every chapter
  // (chapters 'all') the run's totals too: bytes uploaded to the GPU (the context's upload calls counted, own properties put
  // on it for the step only and deleted after), programs linked meanwhile, textures and geometries held at the end
  // (texStorage2D and texStorage3D, allocations without pixels, are not wrapped: three.js r128 never calls them, and an
  // allocation counts 0 bytes here as texImage2D's with null pixels does)
  const UPS = ['texImage2D', 'texSubImage2D', 'compressedTexImage2D', 'compressedTexSubImage2D', 'texImage3D', 'texSubImage3D', 'compressedTexImage3D', 'compressedTexSubImage3D', 'bufferData', 'bufferSubData'];
  function upBytes(name, a) {
    if (name === 'bufferData' && typeof a[1] === 'number') return a[1];
    for (let i = a.length - 1; i >= 0; i--) {
      const x = a[i];
      if (!x || typeof x !== 'object') continue;
      if (ArrayBuffer.isView(x) || x instanceof ArrayBuffer) return x.byteLength;
      const w = x.videoWidth || x.naturalWidth || x.displayWidth || x.width, h = x.videoHeight || x.naturalHeight || x.displayHeight || x.height;
      if (w > 0 && h > 0) return w * h * 4;
    }
    return 0;
  }
  // (7 December 2026, docs/headset-runs-2026-12-07.md parts 13 and 15: 40 to 60 MB more a story on the Quest since v250,
  // calls and triangles not grown, headless only 5.5 MB) the uploads tallied by kind too, so one headset run names what is
  // sent: the call, the pixels' source, the size class (a texture's width x height, a buffer's bytes up to a power of two),
  // the calls, the distinct GL objects (the texture or buffer bound to the call's target, a small id each) and the bytes;
  // with the step's why, one stack line a kind (the first frame outside three.js and bench.js, from its first call)
  const UPBIND = { 3553: 32873, 32879: 32874, 35866: 35869, 34962: 34964, 34963: 34965, 35345: 35368 };   // (TEXTURE_2D, _3D, _2D_ARRAY, ARRAY_BUFFER, ELEMENT_ARRAY_BUFFER, UNIFORM_BUFFER: their bindings)
  const upSrc = x => {
    if (x === null || x === undefined) return 'null';
    if (typeof x === 'number') return 'offset';
    if (typeof x !== 'object') return typeof x;
    if (ArrayBuffer.isView(x)) return (x.constructor && x.constructor.name) || 'typed';
    if (x instanceof ArrayBuffer) return 'ArrayBuffer';
    const t = x.tagName;
    if (t) return t === 'CANVAS' ? 'canvas' : t === 'IMG' ? 'image' : t === 'VIDEO' ? 'video' : t.toLowerCase();
    if (typeof ImageBitmap !== 'undefined' && x instanceof ImageBitmap) return 'bitmap';
    if (typeof OffscreenCanvas !== 'undefined' && x instanceof OffscreenCanvas) return 'offscreen';
    if (typeof ImageData !== 'undefined' && x instanceof ImageData) return 'imagedata';
    return 'other';
  };
  const pow2 = b => (b > 0 ? 2 ** Math.ceil(Math.log2(b)) : 0);
  function upAt() {
    const lim = Error.stackTraceLimit;
    Error.stackTraceLimit = 40;
    const st = String(new Error().stack || '');
    Error.stackTraceLimit = lim;
    const L = st.split('\n').slice(1).map(x => x.trim()).filter(x => x && !/three(\.min)?\.js|bench\.js/.test(x));
    return L.length ? L[0].replace(/^at /, '').replace(/(?:blob:)?https?:\/\/[^\s)]*\/([^\s/)]+)/g, '$1').slice(0, 160) : '(three.js and bench.js only)';
  }
  // (a texture call's width, height (and depth) among its arguments: their places)
  const UPDIM = { texImage2D: [3, 4], texSubImage2D: [4, 5], compressedTexImage2D: [3, 4], compressedTexSubImage2D: [4, 5], texImage3D: [3, 4, 5], texSubImage3D: [5, 6, 7], compressedTexImage3D: [3, 4, 5], compressedTexSubImage3D: [5, 6, 7] };
  function upTally(U, name, a, b) {
    const buf = name === 'bufferData' || name === 'bufferSubData';
    // (a texture's pixels: the last object argument, as upBytes finds it, so WebGL2's (..., pixels, srcOffset) is not an
    // offset; none (null pixels, or a pixel buffer's offset): the last argument)
    let x = buf ? (name === 'bufferData' ? a[1] : a[2]) : undefined;
    if (!buf) { for (let i = a.length - 1; i >= 0 && x === undefined; i--) if (a[i] && typeof a[i] === 'object') x = a[i]; if (x === undefined) x = a[a.length - 1]; }
    const src = buf && name === 'bufferData' && typeof x === 'number' ? 'size' : upSrc(x);
    let w = 0, h = 0, d = 0;
    if (!buf) {
      const P = UPDIM[name], three = P.length === 3;
      const sw = !three && x && typeof x === 'object' && !ArrayBuffer.isView(x) && (x.videoWidth || x.naturalWidth || x.displayWidth || x.width);
      if (sw > 0) { w = sw; h = x.videoHeight || x.naturalHeight || x.displayHeight || x.height || 0; }
      else if (three || /^compressed/.test(name) || a.length >= 8) { w = a[P[0]]; h = a[P[1]]; if (three) d = a[P[2]]; }
    }
    const cls = buf ? pow2(b) : 0, key = name + '|' + src + '|' + (buf ? cls : w + 'x' + h + (d > 1 ? 'x' + d : ''));
    let r = U.by.get(key);
    if (!r) { r = { fn: name, src, w, h, d, bytes: cls, buf, n: 0, B: 0, ids: new Set(), at: U.why ? upAt() : null }; U.by.set(key, r); }
    r.n++; r.B += b;
    const t = a[0], bd = UPBIND[t] || (t >= 34069 && t <= 34074 ? 34068 : 0);   // (a cube's faces: TEXTURE_BINDING_CUBE_MAP)
    if (bd) { const o = U.gl.getParameter(bd); if (o) { let id = U.ids.get(o); if (id === undefined) U.ids.set(o, id = ++U.nid); r.ids.add(id); } }
  }
  // the top rows by bytes, for out.run.by: { fn, src, w, h (d) or bytes, n, objs, KB (at) }
  function upRows(U, k) {
    return [...U.by.values()].sort((p, q) => q.B - p.B).slice(0, k).map(r => Object.assign({ fn: r.fn, src: r.src }, r.buf ? { bytes: r.bytes } : { w: r.w, h: r.h }, r.d > 1 ? { d: r.d } : {},
      { n: r.n, objs: r.ids.size, KB: Math.floor(r.B / 1024) }, r.at ? { at: r.at } : {}));
  }
  // (tally: the kinds kept, for out.run.by, only with every chapter; a chapter list counts bytes only)
  function upOn(why, tally) {
    const gl = G(() => HOST.renderer.getContext(), null);
    if (!gl) return null;
    const U = { gl, bytes: 0, links: 0, names: [], by: new Map(), ids: new WeakMap(), nid: 0, why: !!why, tally: !!tally }, own = n => Object.prototype.hasOwnProperty.call(gl, n);
    for (const n of UPS) {
      const f = gl[n];
      if (typeof f !== 'function' || own(n)) continue;
      gl[n] = function (...a) { try { const b = upBytes(n, a); U.bytes += b; if (U.tally) upTally(U, n, a, b); } catch (e) { /* not counted */ } return f.apply(gl, a); };
      U.names.push(n);
    }
    const lp = gl.linkProgram;
    if (typeof lp === 'function' && !own('linkProgram')) { gl.linkProgram = function (...a) { U.links++; return lp.apply(gl, a); }; U.names.push('linkProgram'); }
    return U;
  }
  function upOff(U) { if (U) for (const n of U.names) try { delete U.gl[n]; } catch (e) { /* the context went */ } }
  // the report's model, lower case, anything but letters and digits as - (quest-3); a page's kind where there is none
  const devOf = I => String(I.model || I.device || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const kOf = v => (v === null || v === undefined ? null : Math.round(v / 100) / 10);
  async function budget(s, J, rec) {
    if (!rec) throw new Error('the performance run\'s recorder did not load');
    need(app());
    const sec = num(s.sec, 3, 1, 10), settle = num(s.settle, 2, 0, 10);
    const CH = G(() => HOST.cur.peek('CH'), null) || [], all = s.chapters === undefined || s.chapters === 'all';
    const list = all ? CH.map((c, i) => i) : Array.isArray(s.chapters) ? s.chapters : null;
    const bad = list ? list.find(i => !Number.isInteger(i) || !CH[i]) : String(s.chapters).slice(0, 20);
    if (bad !== undefined) throw new Error('no such chapter: ' + bad + ' (this story has ' + CH.length + ', from 0)');
    const I = G(() => rec.info(), null) || {}, story = HOST.curKey || '';
    const fp = String(G(() => HOST.packages.ran(story), '') || G(() => HOST.fp[story], '') || '');
    const out = { story, fp: fp.slice(0, 8), device: devOf(I), views: null, eyeW: I.eyeW === undefined ? null : I.eyeW, eyeH: I.eyeH === undefined ? null : I.eyeH, scale: I.fbScale === undefined ? null : I.fbScale,
      view: HOST.session ? J.vw.mode : 'page', sec, settle, chapters: [] };
    // (a row's up: KB uploaded from its seek to the end of its measure, 7 December 2026; null where the counter did not start)
    const row = (ch, g, bw, u0) => ({ ch, n: g ? g.n : 0, calls: g ? g.calls : null, callsMax: g ? g.callsMax : null, tri: g ? kOf(g.tri) : null, triMax: g ? kOf(g.triMax) : null, pts: g ? g.pts : null, lines: g ? kOf(g.lines) : null, settled: bw.settled,
      up: U ? Math.floor((U.bytes - u0) / 1024) : null });
    let views = null;
    // (the counter on for a chapter list too, for its rows' up, its calls through the wrapper; the run's row and the
    // tally by kind, with by, only with every chapter)
    const U = upOn(s.why === true, all);
    // (v313) the shell's warming of the closed Stories cards (home.js, v271: about 1.2 MP a card on a Quest) was counted in
    // every row: held while the step counts (a chapter list too), put back after (only where this step held it and it is
    // still held), and said in out.warm: held, was ('on', 'off': already off, 'none': no HOST.home), done and of the cards
    const hw = G(() => HOST.home.state().warm, null), was = !G(() => HOST.home, null) ? 'none' : G(() => HOST.home.warm, null) === true ? 'on' : 'off';
    let held = false;
    if (was === 'on') G(() => { HOST.home.warm = false; held = HOST.home.warm === false; });
    out.warm = { held, was, done: hw && hw.done >= 0 ? hw.done : null, of: hw && hw.of >= 0 ? hw.of : null };
    // (a page at rest draws nothing, a built story's pageIdle: woken twice a second while the step runs, a fixed expression)
    const woke = HOST.session ? null : setInterval(() => G(() => HOST.cur.peek('typeof pageWake === "function" && pageWake()')), 500);
    try {
      for (const i of list) {
        const A = need(app()), c = CH[i], t = (+(c.na !== undefined ? c.na : c.a) || 0) + 0.05, u0 = U ? U.bytes : 0;
        if (A.mode !== 'story') A.enterStory(t); else A.seek(t);
        A.playing = false;
        await nap(settle * 1000, J);
        const bw = await buildWait(J);
        await viewPlace(J, true);
        const g = await measure(rec, sec, 'budget ' + i, J);
        if (g && g.views) views = g.views;
        out.chapters.push(row(i, g, bw, u0));
      }
      if (s.explore !== false) {
        const A = need(app()), u0 = U ? U.bytes : 0;
        if (A.mode !== 'explore') A.enterExplore();
        await nap(8000, J);
        const bw = await buildWait(J);
        await viewPlace(J, true);
        const g = await measure(rec, sec, 'budget explore', J);
        if (g && g.views) views = g.views;
        out.explore = row(null, g, bw, u0);
      }
      if (U && all) { const M = G(() => HOST.renderer.info.memory, null) || {}; out.run = { upKB: Math.round(U.bytes / 1024), progs: U.links, tex: M.textures === undefined ? null : M.textures, geo: M.geometries === undefined ? null : M.geometries, kinds: U.by.size, by: upRows(U, 12) }; }
    } finally { upOff(U); if (woke) clearInterval(woke); if (held) G(() => { if (HOST.home.warm === false) HOST.home.warm = true; }); }
    out.views = views || viewsNow();
    return out;
  }
  // ---- replay (SPEC 24.4): a note's snapshot (notes.js, 24.2) read from the relay, its story opened as open does (the
  // snapshot's fingerprint said, not waited for), sought or in explore on its tab, its state applied through the story's own
  // collab.apply (this page is in no room: nothing is published), the fixed view placed, then the head moved once to where
  // it stood in the story's frame (GL.rig now times the snapshot's head, given to HOST.xr.benchShift with its turn, in one
  // placement). Then a second, a measured 5 s (measure) and a picture
  const NOTEID = /^\d{8}-\d{6}-[a-z0-9]{4}$/;
  const stable = v => JSON.stringify(v === undefined ? null : v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, k2) => { o[k2] = x[k2]; return o; }, {}) : x));
  const topDiff = (a, b) => { const A = a && typeof a === 'object' ? a : {}, C = b && typeof b === 'object' ? b : {}; return [...new Set([...Object.keys(A), ...Object.keys(C)])].filter(k => stable(A[k]) !== stable(C[k])).slice(0, 40); };
  // after a session frame: the viewer's pose (in the space three.js is answered from) and three.js's XR camera as that frame
  // posed it (read as the snapshot reads it, notes.js: the eyes' union, a little behind the viewer), or null
  const headPose = J => race(new Promise(res => {
    B.viewAsk = fr => {
      try {
        const vp = fr.getViewerPose(HOST.renderer.xr.getReferenceSpace()), cam = HOST.renderer.xr.getCamera(HOST.cur.peek('GL.camera'));
        res(vp && cam && cam.matrixWorld ? { V: new THREE.Matrix4().fromArray(vp.transform.matrix), C: cam.matrixWorld.clone() } : null);
      } catch (e) { res(null); }
    };
  }), 5000, J);
  async function replay(s, J, rec) {
    if (!HOST.session || !HOST.renderer) throw new Error('needs a headset session');
    const id = String(s.note || '');
    if (!NOTEID.test(id)) throw new Error('not a note\'s id: ' + id.slice(0, 30));
    const a = await call('/api/notes/' + encodeURIComponent(id), { ms: 15000 });
    if (a.status === 404) throw new Error('no such note: ' + id);
    if (a.status !== 200 || !a.j) throw new Error('the note could not be read (the relay answered ' + a.status + ')');
    const S = a.j.snap, h = S && S.head;
    if (!(S && typeof S === 'object' && KEYRE.test(String(S.story || '')) && G(() => !!HOST.meta(S.story), false) && Array.isArray(h) && h.length === 7 && h.every(v => typeof v === 'number' && Number.isFinite(v)))) throw new Error('the note has no usable snapshot');
    const tok = J.tok, on = () => { if (J.stop) throw new Stop(J.stop); if (J.over || J.tok !== tok || B.job !== J) throw new Stop('the step ended'); };
    ovRenew();
    // (as open does: what the site serves read first; the snapshot's fingerprint is said, not waited for)
    await siteFresh(S.story, { expect: {} }, on);
    on();
    await openStory(S.story, J, undefined, on);
    on();
    const fp = String(G(() => HOST.packages.ran(S.story), '') || G(() => HOST.fp[S.story], '') || '');
    const A = need(app());
    if (S.mode === 'explore') {
      if (A.mode !== 'explore') A.enterExplore();
      await nap(500, J);
      const tabs = G(() => [...document.querySelectorAll('#explore .tabs [data-tab]')].map(x => x.dataset.tab), []);
      if (typeof S.tab === 'string' && tabs.includes(S.tab) && G(() => HOST.cur.peek("typeof showTab === 'function'"), false)) HOST.cur.peek('showTab(' + JSON.stringify(S.tab) + ')');
    } else {
      const t = num(S.t, 0, 0, 36000);
      if (A.mode !== 'story') A.enterStory(t); else A.seek(t);
      A.playing = !!S.playing;
    }
    await nap(500, J);
    let same = false, diff = [];
    if (S.state && typeof S.state === 'object' && !Array.isArray(S.state) && !S.big) {
      G(() => HOST.cur.collab.apply(S.state));
      await frames(2, J);
      diff = topDiff(S.state, G(() => HOST.cur.collab.state(), null));
      same = !diff.length;
    } else diff = ['(the snapshot kept no state: over 16 KB)'];
    await viewPlace(J, true);
    if (!J.vw.applied || !HOST.xr.benchShift) throw new Error('replay needs the fixed view: ' + (J.vw.why || 'the job\'s view is ' + J.vw.mode));
    const rm = G(() => HOST.cur.peek('Array.from(GL.rig.matrixWorld.elements)'), null);
    if (!Array.isArray(rm) || rm.length !== 16 || !rm.every(Number.isFinite)) throw new Error('the story has no frame (GL.rig) to stand in');
    // (the target is where three.js's XR camera stood; the viewer goes where that puts the camera: the camera's offset from the
    // viewer, the same on one device, read now)
    const TM = new THREE.Matrix4().fromArray(rm).multiply(new THREE.Matrix4().compose(new THREE.Vector3(h[0], h[1], h[2]), new THREE.Quaternion(h[3], h[4], h[5], h[6]).normalize(), new THREE.Vector3(1, 1, 1)));
    const tp = new THREE.Vector3(), tq = new THREE.Quaternion(), H0 = await headPose(J);
    if (!H0) throw new Error('no viewer pose');
    const off = H0.V.clone().invert().multiply(H0.C), vp = new THREE.Vector3(), vq = new THREE.Quaternion();
    off.decompose(vp, vq, new THREE.Vector3());
    TM.decompose(tp, tq, new THREE.Vector3());
    new THREE.Matrix4().compose(tp, tq, new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().compose(vp, vq, new THREE.Vector3(1, 1, 1)).invert()).decompose(vp, vq, new THREE.Vector3());
    if (!HOST.xr.benchShift({ x: vp.x, y: vp.y - 1.6, z: vp.z, q: [vq.x, vq.y, vq.z, vq.w] })) throw new Error('the head could not be moved: no offset space');
    J.vw.near = null;
    await frames(3, J);
    await nap(1000, J);
    const H = await headPose(J), cp = new THREE.Vector3(), cq = new THREE.Quaternion();
    if (H) H.C.decompose(cp, cq, new THREE.Vector3());
    const err = H ? { mm: r2(tp.distanceTo(cp) * 1000), deg: r2(2 * Math.acos(Math.min(1, Math.abs(tq.dot(cq)))) / D2R) } : null;
    const seg = s.measure === false ? null : await measure(rec, 5, 'replay', J);
    const pc = await pic({ w: 960 }, J);
    const w = where();
    return { note: id, story: S.story, fp: fp.slice(0, 8), fpSame: !!fp && fp === String(S.fp || ''), mode: w.mode, chapter: w.chapter, t: w.t, err, same, diff, seg, pic: pc };
  }

  // ---- pretend controller rays (SPEC 7): the hand's group written every frame after three.js's update, before the story's
  // frame, from a path in the head's frame at the step's start (its place and heading: a headset lying on a table points
  // anywhere, so its pitch and roll are left out)
  const SRCOF = (h, real) => ({ handedness: (real && real.handedness) || (h ? 'left' : 'right'), targetRayMode: 'tracked-pointer', profiles: ['bench'], bench: true,
    gamepad: { buttons: Array.from({ length: 6 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0], hapticActuators: [] } });
  const D2R = Math.PI / 180;
  function pathFn(s) {
    const sec = +s.sec || 10, E = new THREE.Euler(), off = new THREE.Vector3(0.25, -0.3, -0.2);
    const turn = (yaw, pitch, q) => q.setFromEuler(E.set(pitch * D2R, yaw * D2R, 0, 'YXZ'));
    if (Array.isArray(s.path)) {
      const pts = s.path.map(p => {
        const P = new THREE.Vector3().fromArray(p.p), Q = new THREE.Quaternion();
        if (p.q) Q.fromArray(p.q).normalize();
        else { const M = new THREE.Matrix4().lookAt(P, new THREE.Vector3().fromArray(p.look), new THREE.Vector3(0, 1, 0)); Q.setFromRotationMatrix(M); }
        return { at: +p.at, P, Q };
      }).sort((a, b) => a.at - b.at);
      return (t, pos, q) => {
        let i = 0;
        while (i < pts.length - 1 && pts[i + 1].at <= t) i++;
        const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], k = b.at > a.at ? Math.min(1, Math.max(0, (t - a.at) / (b.at - a.at))) : 0;
        pos.copy(a.P).lerp(b.P, k); q.copy(a.Q).slerp(b.Q, k);
      };
    }
    if (s.preset === 'circle') return (t, pos, q) => { const a = 2 * Math.PI * t / 4; pos.copy(off); turn(15 * Math.cos(a), 15 * Math.sin(a), q); };
    if (s.preset === 'still') return (t, pos, q) => { pos.copy(off); q.identity(); };
    // sweep: four rows, yaw -40 to 40 degrees and back, pitch from 15 down to -20
    return (t, pos, q) => {
      const u = Math.min(0.9999, Math.max(0, t / sec)) * 4, row = Math.floor(u), f = u - row, yaw = row % 2 ? 40 - 80 * f : -40 + 80 * f;
      pos.copy(off); turn(yaw, 15 - row * 35 / 3, q);
    };
  }
  async function rays(s, J, rec) {
    if (!HOST.session || !HOST.renderer) throw new Error('needs a headset session');
    await viewKeep(J);
    // (v270: the grip and the stick too, so a story's carry and its sticks can be driven: plan-slice2.md HS-3)
    return drive({ hand: s.hand === 0 ? 0 : 1, sec: +s.sec || 10, fn: pathFn(s), press: s.press, grip: s.grip, axes: s.axes, world: !!s.world }, J, s.measure ? rec : null, 'rays');
  }
  // one pretend hand's run (rays, and the studio's editing, v241): o { hand, sec, fn (t, pos, q), world (fn's pose is in
  // three.js's space, not the head's), H (the head's frame, else read at the first frame), press, grip ([{ at, down }]: the
  // trigger, the grip), axes ([{ at, x, y }]: the hand's stick from then on) }; measured into a segment named key when rec
  async function drive(o, J, rec, key) {
    raysEnd();
    const by = a => (a || []).slice().sort((x, y) => x.at - y.at);
    const RY = B.rays = { hand: o.hand, sec: o.sec, fn: o.fn, world: !!o.world, hide: !!o.hide, press: by(o.press), grip: by(o.grip), axes: by(o.axes), pi: 0, gi: 0, ai: 0, t0: 0, H: o.H || null, go: false,
      frames: 0, hovers: 0, hoverOk: true, pressed: 0, gripped: 0, src: null, real: null, g: null, done: null, err: '' };
    const fin = new Promise(r => { RY.done = r; });
    let seg = null, S = null;
    if (rec) { S = segOpen(rec, key); moveOn(); }
    try {
      await race(fin, o.sec * 3000 + 30000, J);
    } finally {
      raysEnd(RY);
      if (S) { const mv = moveOff(); seg = extras(segClose(rec, S), J, mv); }
    }
    if (J.stop) throw new Stop(J.stop);
    if (RY.err) throw new Error(RY.err);
    const out = { frames: RY.frames, hovers: RY.hoverOk ? RY.hovers : null, pressed: RY.pressed, hand: o.hand };
    if (RY.gripped) out.gripped = RY.gripped;
    if (seg) out.seg = seg;
    return out;
  }
  // ---- the studio's editing (v241, SPEC 19): editing on and off, Undo and the stretches a person editing makes, all through
  // the studio's own input: a pretend hand's ray and its trigger on the panel's buttons and on the items, its grip carrying
  // one, its stick sizing and turning what it carries. The studio's STUDIO.bench only says where things are (fixed
  // expressions, the job's text only as JSON). Every bench job is a dry run in the studio (dry(): nothing saved, to the
  // relay or the device); what a job changed in the studio's memory is put back at its end (editPutBack)
  const EDITS = ['on', 'off', 'undo', 'idle', 'point', 'select', 'cycle', 'cubes', 'move', 'size', 'panel'];
  const SB = expr => G(() => HOST.cur.peek('STUDIO.bench.' + expr), null);
  const headNow = J => race(new Promise(res => { B.viewAsk = fr => { try { const vp = fr.getViewerPose(HOST.renderer.xr.getReferenceSpace()); res(vp ? headOf(vp) : null); } catch (e) { res(null); } }; }), 5000, J);
  const aimQ = (o, p) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(o, p, new THREE.Vector3(0, 1, 0)));
  const holdAt = (o, q) => (t, pos, qq) => { pos.copy(o); qq.copy(q); };
  // aims in turn, each held for dt (the first quarter of each turning from the last)
  const aimsFn = (o, qs, dt) => (t, pos, q) => { const k = Math.floor(t / dt), f = Math.min(1, (t / dt - k) * 4); pos.copy(o); q.copy(qs[(k + qs.length - 1) % qs.length]).slerp(qs[k % qs.length], f); };
  async function edit(s, J, rec) {
    const d = String(s.do || '');
    if (!EDITS.includes(d)) throw new Error('not an edit action: ' + d.slice(0, 20) + ' (one of ' + EDITS.join(', ') + ')');
    if (HOST.curKey !== 'studio' || !HOST.cur) throw new Error('the studio is not open (open a scene first)');
    if (!HOST.session || !HOST.renderer) throw new Error('needs a headset session');
    const st0 = SB('state()');
    if (!st0) throw new Error('this studio has no bench hooks (an older studio)');
    if (!B.dry) throw new Error('not a dry run');
    if (!B.ed) B.ed = { was: !!st0.edit, sel: st0.sel || '', move: null };
    if (!/^(on|off|undo)$/.test(d) && !st0.edit) throw new Error('editing is off (edit do=on first)');
    await viewKeep(J);
    const H = await headNow(J);
    if (!H) throw new Error('no viewer pose');
    const hand = s.hand === 0 || s.hand === 1 ? s.hand : d === 'size' ? 0 : 1, sec = +s.sec || (d === 'size' ? 5 : 10);
    const O = new THREE.Vector3(hand ? 0.25 : -0.25, -0.3, -0.2).applyMatrix4(H), F = new THREE.Vector3(0, 0, -1).transformDirection(H);
    const R = new THREE.Vector3(1, 0, 0).transformDirection(H), U = new THREE.Vector3(0, 1, 0);
    const run = (o, key) => drive(Object.assign({ hand, H, world: true }, o), J, s.measure ? rec : null, key || 'edit ' + d);
    const st = () => SB('state()') || {};
    // a panel button by its id, pressed with the ray as a person does: the Scene pane's tab first when it is not on show, then
    // a pane taller than the panel scrolled with its own Up and More, from its top down, until the button shows whole (L4's fix,
    // 9 December 2026: on the test relay 15 scenes and the examples put the Scene pane's Edit row below the panel's fold, and
    // the studio makes a button pressable only where it shows, so STUDIO.bench.button gave none; scrolled: the presses taken)
    let scrolled = 0;
    const at = id => SB('button(' + JSON.stringify(id) + ')');
    const press = async p => {
      const r = await drive({ hand, H, world: true, sec: 0.8, fn: holdAt(O, aimQ(O, new THREE.Vector3().fromArray(p))), press: [{ at: 0.3, down: true }, { at: 0.45, down: false }] }, J, null, '');
      await frames(3, J);
      return r;
    };
    const button = async id => {
      let p = at(id);
      if (!p && id !== 'tab:scene') { await button('tab:scene'); p = at(id); }
      if (!p && !/^(tab|scroll):/.test(id)) {
        for (let k = 0, q; !p && k < 12 && (q = at('scroll:up')); k++) { await press(q); scrolled++; p = at(id); }
        for (let k = 0, q; !p && k < 12 && (q = at('scroll:down')); k++) { await press(q); scrolled++; p = at(id); }
      }
      if (!p) throw new Error('the headset panel shows no ' + id + ' button' + (scrolled ? ' (its pane scrolled through: ' + scrolled + ' presses)' : ''));
      return press(p);
    };
    // the items the ray from the hand reaches now (what it would point at along the line to its middle, else to a point on
    // its top: a trigger cube is found only where nothing else lies along the ray), nearest the middle of the view first
    const reach = kinds => {
      const L = SB('items()') || [], out = [];
      for (const it of L) {
        if (kinds && !kinds.includes(it.kind)) continue;
        const lo = it.lo || it.p, hi = it.hi || it.p, top = (fx, fz) => [lo[0] + (hi[0] - lo[0]) * fx, hi[1] - Math.min(0.02, (hi[1] - lo[1]) / 4), lo[2] + (hi[2] - lo[2]) * fz];
        for (const c of [it.p, top(0.5, 0.5), top(0.25, 0.25), top(0.75, 0.25), top(0.25, 0.75), top(0.75, 0.75)]) {
          const P = new THREE.Vector3().fromArray(c), dir = P.clone().sub(O), n = dir.length();
          if (n < 0.05 || n > 20) continue;
          if (SB('pick(' + JSON.stringify(O.toArray()) + ', ' + JSON.stringify(dir.normalize().toArray()) + ')') !== it.id) continue;
          out.push(Object.assign(it, { P, ang: dir.angleTo(F), az: Math.atan2(dir.dot(R), dir.dot(F)) }));
          break;
        }
      }
      return out.sort((a, b) => a.ang - b.ang);
    };
    const pressOn = (at, n) => { const L = []; for (let i = 0; i < n; i++) L.push({ at: at + i, down: true }, { at: at + i + 0.1, down: false }); return L; };
    const one = (it, extra) => Object.assign({ id: it.id, kind: it.kind, name: it.name }, extra || {});
    const P0 = { reached: 0 };
    switch (d) {
      case 'on': case 'off': {
        const was = !!st0.edit;
        if (was !== (d === 'on')) await button('edit');
        const now = !!st().edit;
        if (now !== (d === 'on')) throw new Error('editing did not turn ' + d + ' (the Edit button was pressed)');
        return Object.assign({ was, edit: now }, scrolled ? { scrolled } : {});
      }
      case 'undo': {
        // (only what this job changed: Undo is never pressed for a change of the owner's own)
        const n0 = st0.undo;
        if (!B.ed || !B.ed.move) return { undo: [n0, n0], none: 'nothing this job changed' };
        await button('undo');
        const n1 = st().undo, M = B.ed && B.ed.move;
        const o = Object.assign({ undo: [n0, n1] }, scrolled ? { scrolled } : {});
        if (n1 !== n0 - 1) throw new Error('Undo was pressed but the list did not shorten (' + n0 + ' to ' + n1 + ')');
        if (M) { o.id = M.id; o.back = SB('rec(' + JSON.stringify(M.id) + ')') === M.rec; B.ed.move = null; if (!o.back) throw new Error('after Undo ' + M.id + ' is not as it was'); }
        return o;
      }
      case 'idle': {
        // nothing selected: the trigger where the ray finds nothing (up, down to the floor, behind), then the ray left there
        let q = null;
        for (const [yaw, pitch] of [[0, 75], [0, -80], [180, 0], [90, 60]]) {
          const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(pitch * Math.PI / 180, yaw * Math.PI / 180, 0, 'YXZ')).transformDirection(H);
          if (!SB('pick(' + JSON.stringify(O.toArray()) + ', ' + JSON.stringify(dir.toArray()) + ')')) { q = aimQ(O, O.clone().add(dir)); break; }
        }
        // (in a room the studio fills, as bliss-xp in AR, the ray finds something everywhere, the room's objects round you
        // or one whose unseen box holds the hand: then the hand is put away, its ray not drawn, as a hand at one's side;
        // a selection then cleared through the studio's own select, said as how: 'select')
        let how = 'ray';
        if (st0.sel) {
          if (q) await drive({ hand, H, world: true, sec: 0.6, fn: holdAt(O, q), press: [{ at: 0.2, down: true }, { at: 0.3, down: false }] }, J, null, '');
          else { SB("sel('')"); how = 'select'; await frames(3, J); }
        }
        if (st().sel) throw new Error('the selection did not clear');
        return Object.assign(await run({ sec, fn: holdAt(O, q || new THREE.Quaternion()), hide: !q }), { sel: '', ray: !!q, how });
      }
      case 'point': case 'cycle': case 'cubes': {
        const L = reach(d === 'cubes' ? ['c'] : null).sort((a, b) => a.az - b.az);
        if (!L.length) throw new Error(d === 'cubes' ? 'no trigger cube in reach of the ray' : 'nothing in reach of the ray');
        const dt = d === 'point' ? 0.5 : 1, n = Math.max(1, Math.round(sec / dt)), qs = L.map(it => aimQ(O, it.P));
        const o = await run({ sec, fn: aimsFn(O, qs, dt), press: d === 'point' ? [] : pressOn(0.5, Math.min(n, Math.floor(sec - 0.5) + 1)) });
        const last = L[(Math.floor(sec - 0.5)) % L.length];
        // (want: the item last pressed, or its group: the trigger on a group's member selects the group first)
        return Object.assign(o, { reached: L.length, ids: L.slice(0, 40).map(it => it.id), sel: st().sel || '' }, d === 'point' ? {} : { want: [last.id, last.group].filter(Boolean) });
      }
      case 'select': case 'panel': {
        const L = reach(null);
        if (!L.length) throw new Error('nothing in reach of the ray');
        const it = L[Math.min(L.length - 1, Number.isInteger(s.n) ? s.n : 0)], qa = aimQ(O, it.P);
        if (d === 'select') { const o = await run({ sec, fn: holdAt(O, qa), press: [{ at: 0.3, down: true }, { at: 0.4, down: false }] }); return Object.assign(o, one(it, { sel: st().sel || '', tab: st().tab })); }
        // the panel: the item selected (its Item pane), then the ray across the panel's buttons, three rows to and fro
        await drive({ hand, H, world: true, sec: 0.6, fn: holdAt(O, qa), press: [{ at: 0.2, down: true }, { at: 0.3, down: false }] }, J, null, '');
        await frames(3, J);
        const PN = SB('panel()');
        if (!PN) throw new Error('the headset panel is not on show');
        const c = new THREE.Vector3().fromArray(PN.c), ux = new THREE.Vector3().fromArray(PN.x), uy = new THREE.Vector3().fromArray(PN.y), T = new THREE.Vector3();
        const fn = (t, pos, q) => { const u = Math.min(0.9999, t / sec) * 3, row = Math.floor(u), f = u - row, x = (row % 2 ? 0.85 - 1.7 * f : -0.85 + 1.7 * f); pos.copy(O); q.copy(aimQ(O, T.copy(c).addScaledVector(ux, x).addScaledVector(uy, 0.6 - row * 0.6))); };
        const o = await run({ sec, fn });
        return Object.assign(o, one(it, { sel: st().sel || '', tab: st().tab }));
      }
      case 'move': case 'size': {
        // an object (a model) selected, taken with the grip, moved round a small circle (move) or sized up and down and turned
        // with its stick (size: the left hand, whose stick sizes), let go; Undo (edit do=undo) puts it back
        // (one that stands still: not moved by its motion or path, which would take it from under the ray, nor placed by a
        // behaviour, if there is one: bliss-xp's things on walls ride on their anchors in AR)
        let L = reach(['o']).filter(it => !it.lock && !it.moving);
        if (L.some(it => !it.beh)) L = L.filter(it => !it.beh);
        if (!L.length) throw new Error('no object in reach of the ray that may be moved (and stands still)');
        const it = L[Math.min(L.length - 1, Number.isInteger(s.n) ? s.n : 0)], qa = aimQ(O, it.P), rec0 = SB('rec(' + JSON.stringify(it.id) + ')');
        const end = sec - 0.4, rad = 0.1, w = 2 * Math.PI / 4;
        const fn = d === 'size' ? holdAt(O, qa) : (t, pos, q) => { const a = t > 1 && t < end ? (t - 1) * w : 0; pos.copy(O).addScaledVector(R, (Math.cos(a) - 1) * rad).addScaledVector(U, Math.sin(a) * rad); q.copy(qa); };
        const mid = 1 + (end - 0.2 - 1) / 2;
        const axes = d === 'size' ? [{ at: 1, x: 0.5, y: -0.8 }, { at: mid, x: 0.5, y: 0.8 }, { at: end - 0.2, x: 0, y: 0 }] : [];
        let far = 0, changed = false;
        const held = [];
        const watch = setInterval(() => { const S = st(), h = (S.held || []).join(',') + '|' + (S.hover || []).join(',') + '|' + S.sel; if (held[held.length - 1] !== h) held.push(h); const r = SB('rec(' + JSON.stringify(it.id) + ')'); if (!r || !rec0) return; if (r !== rec0) changed = true; try { const a = JSON.parse(r).p, b = JSON.parse(rec0).p; far = Math.max(far, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); } catch (e) { /* no place */ } }, 500);
        let o;
        try { o = await run({ sec, fn, press: [{ at: 0.3, down: true }, { at: 0.4, down: false }], grip: [{ at: 0.8, down: true }, { at: end, down: false }], axes }); } finally { clearInterval(watch); }
        await frames(3, J);
        const rec1 = SB('rec(' + JSON.stringify(it.id) + ')');
        if (rec1 !== rec0 && B.ed) B.ed.move = { id: it.id, rec: rec0 };
        if (rec1 !== rec0) changed = true;
        if (!changed) throw new Error(it.id + ' did not change while held (gripped ' + (o.gripped || 0) + ', held ' + held.join(' ').slice(0, 80) + ')');
        return Object.assign(o, one(it, { far: r2(far), changed, undo: st().undo }));
      }
    }
    return P0;
  }
  // a job's end: what it left in the studio put back, while the dry run still holds (an object it moved and did not undo,
  // the selection, Edit as it was)
  function editPutBack() {
    const E = B.ed;
    B.ed = null;
    if (!E || HOST.curKey !== 'studio' || !HOST.cur) return;
    if (E.move && SB('rec(' + JSON.stringify(E.move.id) + ')') !== E.move.rec) SB('undo()');
    SB('sel(' + JSON.stringify(E.sel) + ')');
    SB('edit(' + (E.was ? 'true' : 'false') + ')');
    SB('calm()');
  }
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1);
  // the head's frame from a viewer pose: its place and heading (pitch and roll left out: a headset on a table points anywhere)
  function headOf(vp) {
    const m = new THREE.Matrix4().fromArray(vp.transform.matrix), hp = new THREE.Vector3().setFromMatrixPosition(m), fw = new THREE.Vector3(0, 0, -1).transformDirection(m);
    return new THREE.Matrix4().compose(hp, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-fw.x, -fw.z)), new THREE.Vector3(1, 1, 1));
  }
  // ---- the ghost hands (SPEC 35, 7 December 2026): a headset lying on a table reports two tracked hands it cannot see,
  // every pose emulated, every joint at one point; three.js shows their groups, so the stories' ray tips drew mid-eye in
  // every picture and a ray hovered. While a job runs, the real sources' groups 0 and 1 are hidden each session frame, after
  // three.js showed them and before the story's frame, but the hand a pretend rays step drives: xrPoint (e5_xr.js, the
  // studio's e8_xr.js) and home.js skip a hidden group, so they neither draw nor point. Their presses are not stopped
  // (three.js still passes them to the groups), only counted: the session's own selectstart and squeezestart, which the
  // pretend hand's (dispatched on the group) never are
  const CG = [null, null];
  let cgR = null;
  function ghosts(J, RY) {
    const r = HOST.renderer;
    if (!r) return;
    if (cgR !== r) { cgR = r; CG[0] = r.xr.getController(0); CG[1] = r.xr.getController(1); }
    const own = RY && RY.go ? RY.hand : -1;   // (a rays step's hand before its first viewer pose hidden too: pre shows it at go)
    if (own !== 0) CG[0].visible = false;
    if (own !== 1) CG[1].visible = false;
    if (!J.over && J.realS !== HOST.session) realOn(J);   // (a session begun during the job: its presses counted too)
  }
  function realOn(J) {
    realOff(J);
    const S = J.realS = HOST.session || null;
    if (!S) return;
    if (!J.realF) J.realF = e => { if (e.type === 'squeezestart') J.presses.squeeze++; else J.presses.select++; };
    try { HOST.quietly(() => { S.addEventListener('selectstart', J.realF); S.addEventListener('squeezestart', J.realF); }); } catch (e) { /* none */ }
  }
  function realOff(J) {
    const S = J.realS;
    J.realS = null;
    if (S && J.realF) try { S.removeEventListener('selectstart', J.realF); S.removeEventListener('squeezestart', J.realF); } catch (e) { /* the session went */ }
  }
  // the session's inputs in a line (a job's report): hands and controllers, and whether their target rays' poses are
  // emulated, read in a session frame (post's, once: B.inAsk), or without poses after 1.5 s with no frame; a second ask
  // meanwhile shares the first's answer
  let inP = null;
  const inputsNow = () => inP || (inP = new Promise(res => {
    const done = fr => { clearTimeout(t); if (B.inAsk === ask) B.inAsk = null; inP = null; res(inputsOf(fr)); };
    const t = setTimeout(() => done(null), 1500);
    const ask = B.inAsk = done;
  }));
  function inputsOf(fr) {
    const L = G(() => Array.from(HOST.session.inputSources || []), []), ref = fr ? G(() => HOST.renderer.xr.getReferenceSpace(), null) : null;
    const n = { hands: 0, controllers: 0, other: 0 }, P = { hands: [0, 0], controllers: [0, 0], other: [0, 0] };   // ([posed, emulated])
    for (const s of L) {
      const k = s.hand ? 'hands' : s.targetRayMode === 'tracked-pointer' ? 'controllers' : 'other';
      n[k]++;
      const p = ref ? G(() => fr.getPose(s.targetRaySpace, ref), null) : null;
      if (p) { P[k][0]++; if (p.emulatedPosition) P[k][1]++; }
    }
    const say = (k, one, many) => {
      const c = n[k], [p, e] = P[k], w = c + ' ' + (c === 1 ? one : many);
      if (!c || !ref) return w;
      return w + (!p ? ' (no pose)' : e === c ? ' (emulated)' : e ? ' (' + e + ' of ' + c + ' emulated)' : p < c ? ' (' + (c - p) + ' without a pose)' : '');
    };
    const line = say('hands', 'hand', 'hands') + ', ' + say('controllers', 'controller', 'controllers') + (n.other ? ', ' + say('other', 'other', 'others') : '') + (ref ? '' : ' (no session frame: poses not read)');
    return { hands: n.hands, controllers: n.controllers, other: n.other, posed: ref ? P.hands[0] + P.controllers[0] + P.other[0] : null, emulated: ref ? P.hands[1] + P.controllers[1] + P.other[1] : null, line };
  }
  function pre(t, fr) {
    const RY = B.rays, J = B.job;
    if (J && fr) ghosts(J, RY);
    if (!RY || !fr) return;
    try {
      const r = HOST.renderer, g = RY.g || (RY.g = r.xr.getController(RY.hand));
      if (!RY.go) {
        if (!RY.H) {
          const vp = fr.getViewerPose(r.xr.getReferenceSpace());
          if (!vp) return;
          RY.H = headOf(vp);
        }
        RY.go = true;
        RY.t0 = t;
        RY.real = G(() => HOST.session.inputSources[RY.hand], null) || null;
        RY.src = SRCOF(RY.hand, RY.real);
        if (RY.real) g.dispatchEvent({ type: 'disconnected', data: RY.real });
        g.dispatchEvent({ type: 'connected', data: RY.src });
      }
      const sec = (t - RY.t0) / 1000;
      RY.fn(Math.min(sec, RY.sec), _p, _q);
      _m.compose(_p, _q, _s);
      if (!RY.world) _m.premultiply(RY.H);
      g.matrix.copy(_m); _m.decompose(g.position, g.quaternion, g.scale);
      if (g.parent) g.matrixWorld.multiplyMatrices(g.parent.matrixWorld, g.matrix); else g.matrixWorld.copy(g.matrix);
      g.visible = !RY.hide;   // (v241: a hand put away, its ray pointing at nothing)
      // one button event a frame, the trigger's or (v241) the grip's (button 1, squeezestart and squeezeend, as three.js passes
      // them on), whichever is due first: the story has a frame between them, as from a hand, however slowly frames come
      const pd = RY.pi < RY.press.length && RY.press[RY.pi].at <= sec ? RY.press[RY.pi].at : Infinity, gd = RY.gi < RY.grip.length && RY.grip[RY.gi].at <= sec ? RY.grip[RY.gi].at : Infinity;
      if (pd < Infinity && pd <= gd) {
        const p = RY.press[RY.pi++], btn = RY.src.gamepad.buttons[0];
        if (p.down) { btn.pressed = true; btn.value = 1; g.dispatchEvent({ type: 'selectstart', data: RY.src }); RY.pressed++; }
        else { btn.pressed = false; btn.value = 0; g.dispatchEvent({ type: 'select', data: RY.src }); g.dispatchEvent({ type: 'selectend', data: RY.src }); }
      } else if (gd < Infinity) {
        const p = RY.grip[RY.gi++], btn = RY.src.gamepad.buttons[1];
        if (p.down) { btn.pressed = true; btn.value = 1; g.dispatchEvent({ type: 'squeezestart', data: RY.src }); RY.gripped++; }
        else { btn.pressed = false; btn.value = 0; g.dispatchEvent({ type: 'squeeze', data: RY.src }); g.dispatchEvent({ type: 'squeezeend', data: RY.src }); }
      }
      // (the stick: axes 2 and 3 from then on)
      while (RY.ai < RY.axes.length && RY.axes[RY.ai].at <= sec) { const a = RY.axes[RY.ai++], ax = RY.src.gamepad.axes; ax[2] = +a.x || 0; ax[3] = +a.y || 0; }
      RY.frames++;
      if (sec >= RY.sec && RY.pi >= RY.press.length && RY.gi >= RY.grip.length) { const d = RY.done; RY.done = null; if (d) d(); }
    } catch (e) { RY.err = 'the pretend rays failed: ' + String(e && e.message || e).slice(0, 200); const d = RY.done; RY.done = null; if (d) d(); }
  }
  // the step's end (also on a throw, a cancel, a switch-off or the session's end): the pretend source disconnected, the real
  // one at that index connected again
  function raysEnd(own) {
    const RY = B.rays;
    if (!RY || (own && own !== RY)) return;
    B.rays = null;
    try {
      if (RY.g && RY.src) {
        const sb = RY.src.gamepad.buttons[0], gb = RY.src.gamepad.buttons[1];
        RY.src.gamepad.axes.fill(0);
        if (sb.pressed) { sb.pressed = false; RY.g.dispatchEvent({ type: 'selectend', data: RY.src }); }
        if (gb.pressed) { gb.pressed = false; RY.g.dispatchEvent({ type: 'squeezeend', data: RY.src }); }
        RY.g.dispatchEvent({ type: 'disconnected', data: RY.src });
        const real = G(() => HOST.session.inputSources[RY.hand], null);
        if (real) RY.g.dispatchEvent({ type: 'connected', data: real });
      }
    } catch (e) { /* the session went meanwhile */ }
    if (RY.done) { const d = RY.done; RY.done = null; d(); }
  }
  // after the story's frame: the frames counted, the pretend ray's hover read (its dot: two fixed expressions), a picture taken
  const DOT = ['XR.ctrls[0].dot.visible', 'XR.ctrls[1].dot.visible'];
  function post(t, fr) {
    B.frameN++;
    const RY = B.rays;
    // (v268: with no story, the shell's own Stories screen, HOST.home: its own count of a ray on a card)
    if (RY && RY.H && RY.hoverOk) { try { if (!HOST.cur && HOST.home && typeof HOST.home.hovered === 'function') { if (HOST.home.hovered(RY.hand)) RY.hovers++; } else if (HOST.cur.peek(DOT[RY.hand])) RY.hovers++; } catch (e) { RY.hoverOk = false; } }
    if (B.picWant && (fr || !HOST.session)) grabNow(fr);   // (in a session, a session frame: never the page canvas)
    if (B.viewAsk && fr) { const a = B.viewAsk; B.viewAsk = null; a(fr); }   // (a session frame only)
    if (B.inAsk && fr) { const a = B.inAsk; B.inAsk = null; a(fr); }   // (SPEC 35: a job report's inputs)
  }

  // ---- the fixed view (SPEC 15, v233): the story at one place in front of the eyes, however the headset lies
  // the job's view (J.vw): mode 'fixed' (the default) or 'asis'; applied: the shell's fixed view holds; placed: the story was
  // recentred in it this job; lent: the anchor lent (HOST.anchor.pause); n: placements; real: how the headset really lay at
  // the last one (three.js's own space: y its height, yaw, pitch, roll in degrees); head: the head as the story has it;
  // rig: the story's frame (GL.rig) from the head (d m, bearing and elev degrees, yaw its turn): the same run to run
  const D = v => Math.round(v * 10) / 10, CM = v => Math.round(v * 100) / 100;
  const frames = (n, J) => { const n0 = B.frameN; return until(() => B.frameN >= n0 + n, 5000, 'no frame was drawn', J); };
  // after the next story frame: the head where the story has it, and its rig from the head (one fixed expression)
  function viewNums() {
    return new Promise(res => {
      const t = setTimeout(() => { if (B.viewAsk === ask) B.viewAsk = null; res(null); }, 3000);
      const ask = B.viewAsk = fr => {
        clearTimeout(t);
        try {
          const r = HOST.renderer, vp = fr && r ? fr.getViewerPose(r.xr.getReferenceSpace()) : null;
          if (!vp) { res(null); return; }
          const H = new THREE.Matrix4().fromArray(vp.transform.matrix), hp = new THREE.Vector3().setFromMatrixPosition(H);
          const e = new THREE.Euler().setFromRotationMatrix(H, 'YXZ');
          if (vp.views && vp.views.length) B.views = vp.views.length;   // (the eyes a frame is drawn for: a budget's counts an eye)
          const o = { head: { y: CM(hp.y), yaw: D(e.y / D2R), pitch: D(e.x / D2R), roll: D(e.z / D2R) }, rig: null, world: null };
          // (the story's frame, GL.rig, and its scene's root, GL.world: every story has both; seen from the head)
          const from = name => {
            const m = G(() => HOST.cur.peek(name === 'rig' ? 'Array.from(GL.rig.matrixWorld.elements)' : 'Array.from(GL.world.matrixWorld.elements)'), null);
            if (!Array.isArray(m) || m.length !== 16 || !m.every(Number.isFinite)) return null;
            const rel = H.clone().invert().multiply(new THREE.Matrix4().fromArray(m)), p = new THREE.Vector3().setFromMatrixPosition(rel), hz = Math.hypot(p.x, p.z);
            const fw = new THREE.Vector3(0, 0, -1).transformDirection(rel);
            const o = { d: CM(p.length()), bearing: hz < 0.01 ? 0 : D(Math.atan2(p.x, -p.z) / D2R), elev: p.length() < 0.01 ? 0 : D(Math.atan2(p.y, hz) / D2R), s: CM(new THREE.Vector3().setFromMatrixColumn(rel, 0).length()) };
            // (the frame's turn; not the scene's: an explore view spins its scene by itself)
            if (name === 'rig') o.yaw = D(Math.atan2(-fw.x, -fw.z) / D2R);
            return o;
          };
          o.rig = from('rig'); o.world = from('world');
          res(o);
        } catch (e) { res(null); }
      };
    });
  }
  // placed (open, explore, seek; and the job's first measuring step): the shell's fixed view from the head's real pose now,
  // the anchor lent, the story recentred in it; 'asis' only reads the numbers. A page (no session): nothing
  // (a step the job left behind, stopped or timed out and still running, never moves the room or lends the anchor once
  // the job has ended or is ending: viewEnd lets go only once)
  // (J may be a probe's or script's view of the job, made from it, v234: the job running is known by its view object, not
  // by identity, else rays and measure from a probe stopped at once with 'the job has ended')
  const viewGone = J => !!(J.stop || J.over || !B.job || B.job.vw !== J.vw);
  async function viewPlace(J, again) {
    const V = J.vw;
    if (!V) return null;
    if (viewGone(J)) throw new Stop(J.stop || 'the job has ended');
    if (!HOST.session || !HOST.renderer) { V.why = 'no headset session'; return null; }
    const placing = V.mode !== 'asis', anew = again || !V.placed;
    if (placing) {
      if (!HOST.xr || !HOST.xr.benchView) { V.why = 'this shell has no fixed view'; V.applied = false; }
      else {
        // (placed afresh: the head back at (0, 1.6, 0) for the story's Recenter; near and inside move it after, v238)
        if (anew && HOST.xr.benchShift) { HOST.xr.benchShift(null); V.near = null; }
        if (!V.lent && HOST.anchor && HOST.anchor.pause) { HOST.anchor.pause(true); V.lent = true; }
        // (v234: placed once the headset has lain still, from that still pose; else after stillMax anyway, said)
        const a = await HOST.xr.benchView(true, { ms: T.stillMs, cm: T.stillCm, deg: T.stillDeg, max: T.stillMax });
        if (viewGone(J)) {
          // (the job stopped or ended while the shell placed it: let go again; the anchor was lent before, so viewEnd gives it back)
          if (a && a.real) await HOST.xr.benchView(false);
          throw new Stop(J.stop || 'the job has ended');
        }
        if (a && a.real) { V.applied = true; V.real = a.real; V.why = ''; V.still = a.still === undefined ? null : !!a.still; V.wait = a.wait === undefined ? null : a.wait; if (a.still === false) V.notStill = (V.notStill || 0) + 1; }
        else { V.applied = false; V.why = 'the fixed view failed: ' + String((a && a.err) || 'no answer').slice(0, 80); }
      }
    }
    if (placing && anew) {
      // (Recenter, as the menu's: the story puts its frame in front of the head three.js now has; the anchor lent, so
      // Place again does nothing. 'asis' never recentres: the story stays where the headset left it, as before v233)
      G(() => HOST.cur.recenter && HOST.cur.recenter());
      V.placed = true;
      await frames(3, J);
      if ((V.mode === 'near' || V.mode === 'inside') && V.applied) await nearPlace(V, J);
    } else await frames(2, J);
    const o = await viewNums();
    V.n++;
    if (o) { V.head = o.head; V.rig = o.rig; V.world = o.world; }
    if (V.mode === 'asis' && o) V.real = { y: o.head.y, yaw: o.head.yaw, pitch: o.head.pitch, roll: o.head.roll };
    return viewOut(V);
  }
  // ---- the near and inside views (SPEC 16, v238): the fixed view placed and the story recentred as ever, then the head moved
  // in that space along the line to the centre of the scene's ball: near to a third of the distance it was (the scene then
  // three times as large in the view, for every story alike: each story's Recenter already sizes its scene for the fixed
  // view), inside to the centre itself. The scene does not move; the
  // story sees a head that came closer, as a person who leans in. The ball: every visible mesh, line and points object under
  // the story's scene root (GL.world), each as its geometry's ball in the room (an instanced mesh: up to 20,000 of its
  // instances, evenly), one wider than 40 m left out (a sky, a floor), one whose places only its shader knows (an instanced
  // geometry on a plain mesh) left out and counted; read once a placement, never inside a measured stretch. No ball at all
  // (nothing shown at that moment): the scene's root (said: by 'root')
  const BALLS = new WeakMap(), _bv = new THREE.Vector3();
  function ballOf(o) {
    const g = o.geometry, pa = g.attributes.position;
    if (g.isInstancedBufferGeometry && !o.isInstancedMesh) return null;
    if (g.boundingSphere && o.frustumCulled !== false) return g.boundingSphere;   // (three.js's own, kept for its culling)
    const k = BALLS.get(g);
    if (k && k.v === pa.version && k.n === pa.count) return k.s;
    // (else the box of its finite points, up to 200,000 of them; never three.js's computeBoundingSphere, which complains of a NaN)
    const n = pa.count, st = Math.max(1, Math.ceil(n / 200000)), b = new THREE.Box3();
    for (let i = 0; i < n; i += st) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); if (Number.isFinite(x + y + z)) b.expandByPoint(_bv.set(x, y, z)); }
    const sp = b.isEmpty() ? null : b.getBoundingSphere(new THREE.Sphere());
    BALLS.set(g, { v: pa.version, n, s: sp });
    return sp;
  }
  function sceneBall() {
    const w = G(() => HOST.cur.peek("typeof GL !== 'undefined' && GL.world ? GL.world : null"), null);
    if (!w || !w.isObject3D) return null;
    const L = [], M = new THREE.Matrix4(), I = new THREE.Matrix4(), c = new THREE.Vector3();
    let n = 0, wide = 0, unknown = 0;
    const scl = e => Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10]));
    const add = (m, bs) => { c.copy(bs.center).applyMatrix4(m); const r = bs.radius * scl(m.elements); if (!(r >= 0) || !Number.isFinite(c.x + c.y + c.z + r)) return; if (r > 20) { wide++; return; } L.push(c.x, c.y, c.z, r); };
    w.traverseVisible(o => {
      if (!(o.isMesh || o.isPoints || o.isLine) || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return;
      const bs = ballOf(o);
      if (!bs) { unknown++; return; }
      n++;
      if (o.isInstancedMesh && o.instanceMatrix) { const k = Math.min(o.count, o.instanceMatrix.count), st = Math.max(1, Math.ceil(k / 20000)); for (let i = 0; i < k; i += st) add(M.multiplyMatrices(o.matrixWorld, I.fromArray(o.instanceMatrix.array, i * 16)), bs); }
      else add(o.matrixWorld, bs);
    });
    if (!L.length) return { c: null, n, wide, unknown };
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < L.length; i += 4) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], L[i + a] - L[i + 3]); hi[a] = Math.max(hi[a], L[i + a] + L[i + 3]); }
    const C = new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
    let r = 0;
    for (let i = 0; i < L.length; i += 4) r = Math.max(r, Math.hypot(L[i] - C.x, L[i + 1] - C.y, L[i + 2] - C.z) + L[i + 3]);
    return { c: C, r, n, wide, unknown };
  }
  async function nearPlace(V, J) {
    if (!HOST.xr.benchShift) { V.why = 'this shell has no near view'; return; }
    const S = sceneBall(), h = new THREE.Vector3(0, 1.6, 0);   // (the head in the fixed view: three.js's space)
    let by = 'ball', c = S && S.c, r = S && S.c ? S.r : 0;
    if (!c) {
      const m = G(() => HOST.cur.peek('Array.from(GL.world.matrixWorld.elements)'), null);
      if (!Array.isArray(m) || m.length !== 16 || !m.every(Number.isFinite)) { V.why = 'no scene to come near'; return; }
      c = new THREE.Vector3(m[12], m[13], m[14]); by = 'root';
    }
    const dir = c.clone().sub(h), d0 = dir.length();
    const d = V.mode === 'inside' ? 0 : d0 / 3;
    const v = d0 > 1e-3 ? dir.multiplyScalar(1 - d / d0) : dir.set(0, 0, 0);
    if (!HOST.xr.benchShift(v)) { V.why = 'the near view failed: no offset space'; return; }
    V.near = { by, r: CM(r), d0: CM(d0), d: CM(d), move: CM(v.length()), deg: by === 'ball' && d > r ? D(2 * Math.asin(r / d) / D2R) : null, objs: S ? S.n : 0, wide: S ? S.wide : 0, unknown: S ? S.unknown : 0 };
    await frames(3, J);
  }
  // a built story's explore control by its key (v238; crowds' Balls among them): the key and the value checked against the
  // scene's own list (ctlsOf), then the story's own setCtl with the story's own value, as a press on its chip; a story without
  // them (the studio) refuses
  async function ctl(s, J) {
    const A = need(app());
    if (A.mode !== 'explore') throw new Error('ctl needs explore mode (an explore step first)');
    const L = G(() => HOST.cur.peek("typeof ctlsOf === 'function' && typeof setCtl === 'function' && typeof X !== 'undefined' && X.scene ? ctlsOf(X.scene).map(c => ({ key: String(c.key), values: c.options.map(o => o[0]), now: X.ctl && X.ctl[X.scene] ? X.ctl[X.scene][c.key] : undefined })) : null"), null);
    if (!Array.isArray(L)) throw new Error('this story has no explore controls the bench can set');
    const c = L.find(x => x.key === String(s.key));
    if (!c) throw new Error('no such control: ' + String(s.key).slice(0, 30) + ' (this scene has: ' + L.map(x => x.key).join(', ').slice(0, 200) + ')');
    const v = c.values.find(x => x === s.value || String(x) === String(s.value));
    if (v === undefined) throw new Error('not a value of ' + c.key + ': ' + String(s.value).slice(0, 30) + ' (it takes: ' + c.values.join(', ').slice(0, 200) + ')');
    HOST.cur.peek('setCtl(X.scene, ' + JSON.stringify(c.key) + ', ' + JSON.stringify(v) + ')');
    await frames(2, J);
    return { scene: G(() => String(HOST.cur.peek('X.scene')), ''), key: c.key, was: c.now === undefined ? null : c.now, now: G(() => HOST.cur.peek('X.ctl[X.scene][' + JSON.stringify(c.key) + ']'), null) };
  }
  // before each measure, rays, pic, probe and script: placed again from where the head lies now (no recentre once placed:
  // the story stays where it is in the carried room), so a headset that slid keeps the same view; never inside a segment
  const viewKeep = J => (J && J.vw && HOST.session ? viewPlace(J, false) : Promise.resolve(null));
  // what a step, a segment and the result record
  function viewOut(V) {
    if (!V) return null;
    const r = V.real, o = { mode: V.mode, applied: !!V.applied };
    if (r) { o.y = CM(r.y); o.pitch = D(r.pitch); o.roll = D(r.roll); o.yaw = D(r.yaw); }
    if (V.rig) o.rig = Object.assign({}, V.rig);
    if (V.world) o.world = Object.assign({}, V.world);
    if (V.head) o.head = Object.assign({}, V.head);
    if (V.why) o.why = V.why;
    if (V.still !== null && V.still !== undefined) { o.still = V.still; o.wait = V.wait; }
    if (V.notStill) o.notStill = V.notStill;   // (placements this job made before the headset lay still)
    if (V.near) o.near = Object.assign({}, V.near);   // (v238: how the head came near the scene's ball)
    return o;
  }
  // the job's end: the fixed view let go, the story recentred in front of the real head (the anchor's saved arrangement
  // with it, as a session starts), then the anchor given back and holding again
  async function viewEnd(J) {
    const V = J.vw;
    if (!V || (!V.applied && !V.lent && !(HOST.xr && HOST.xr.benchViewOn && HOST.xr.benchViewOn()))) return;
    if (HOST.xr && HOST.xr.benchView) await HOST.xr.benchView(false);
    if (V.lent && HOST.anchor && HOST.anchor.pause) HOST.anchor.pause('saved');
    try {
      if (HOST.session && V.placed) {
        const n0 = B.frameN;
        await until(() => B.frameN >= n0 + 1, 2000, '');
        G(() => HOST.cur.recenter && HOST.cur.recenter());
        const n1 = B.frameN;
        await until(() => B.frameN >= n1 + 3, 2000, '');
      }
    } catch (e) { /* no frames: the session went */ } finally {
      if (V.lent && HOST.anchor && HOST.anchor.pause) HOST.anchor.pause(false);
      V.lent = false; V.applied = false;
    }
  }

  // ---- the left eye's picture (SPEC 1.7): the notebook's read-back of the layer's framebuffer right after the story's frame
  // (on a page, the canvas likewise); never the passthrough camera
  function grabNow(fr) {
    const W = B.picWant, N = HOST.notes;
    if (!N || !N.grab) { B.picWant = null; W.res({ err: 'no picture: the notebook did not load' }); return; }
    if (fr && HOST.xr && HOST.xr.sharpPause && !HOST.xr.sharpPause() && now() - W.at < 2500) return;   // (Sharp text: its panels drawn into the eye buffer for a frame first)
    B.picWant = null;
    let cv = null;
    try { cv = N.grab(W.w); } catch (e) { W.res({ err: 'no picture: ' + String(e && e.message || e) }); return; }
    W.res({ cv });
  }
  async function pic(s, J) {
    if (!HOST.notes || !HOST.notes.grab) await HOST.mods.load('notes');
    if (J.picN >= PICS) throw new Error('no picture: at most ' + PICS + ' a job');
    await viewKeep(J);
    const w = Math.round(Math.min(1280, Math.max(320, +s.w || 960))), q = Math.min(0.92, Math.max(0.5, +s.q || 0.8));
    const got = await new Promise(res => {
      B.picWant = { w, at: now(), res };
      setTimeout(() => { if (B.picWant && B.picWant.res === res) { B.picWant = null; res({ err: 'no picture: no frame was drawn' }); } }, 5000);
    });
    if (got.err) throw new Error(got.err);
    const cv = got.cv;
    let blob = null;
    for (let k = q; k >= 0.3 && (!blob || blob.size > 1000000); k -= 0.15) blob = await new Promise(r => cv.toBlob(b => r(b), 'image/jpeg', k));
    if (!blob || blob.size > 1000000) throw new Error('no picture: it would not fit in 1 MB');
    const n = ++J.picN;
    const R = await relay();
    // (v251: with a deadline, so a picture's post never holds a connection after its step timed out)
    const ab = new AbortController(), to = setTimeout(() => ab.abort(), 30000);
    let r;
    try { r = await fetch(R.base + '/api/bench/jobs/' + J.id + '/pic?n=' + n, { method: 'POST', cache: 'no-store', headers: Object.assign({ 'Content-Type': 'image/jpeg' }, R.token ? { Authorization: 'Bearer ' + R.token } : {}), body: blob, signal: ab.signal }); } finally { clearTimeout(to); }
    if (!r.ok) throw new Error('no picture: the relay answered ' + r.status);
    const o = { n, w: cv.width, h: cv.height, bytes: blob.size, xr: xrNow() };
    if (J.vw && J.vw.n) o.view = viewOut(J.vw);
    return o;
  }

  // ---- probes (SPEC 10): bench/probes/<name>.js from this origin, loaded fresh once a page, refused when it names another
  function probe(name, fn) {
    if (name !== B.loading || typeof fn !== 'function') { console.warn('A bench probe named ' + String(name).slice(0, 32) + ' was refused: not the file being loaded'); return false; }
    B.probes[name] = fn;
    return true;
  }
  function loadProbe(name) {
    if (B.probes[name]) return Promise.resolve(B.probes[name]);
    return new Promise((res, rej) => {
      B.loading = name;
      const sc = document.createElement('script');
      sc.src = 'bench/probes/' + name + '.js?t=' + Date.now();
      sc.onload = () => { sc.remove(); B.loading = ''; if (B.probes[name]) res(B.probes[name]); else rej(new Error('no such probe')); };
      sc.onerror = () => { sc.remove(); B.loading = ''; rej(new Error('no such probe')); };
      HOST.quietly(() => document.head.appendChild(sc));
    });
  }
  // a script step's code (SPEC 14): compiled as the body of an async function (api, args), only when this page may run it;
  // asked of the relay afresh, as the job came from it
  const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
  async function scriptFn(code) {
    if (!B.on) throw new Error('bench mode is off');
    const h = heldWhy(true);
    if (h) throw new Error('no scripts here: ' + h);
    if (typeof code !== 'string' || !code.trim() || code.length > 65536) throw new Error('the script is empty or over 64 KB');
    let a = null;
    try { a = await call('/api/ping', { ms: 8000 }); } catch (e) { a = null; }
    B.scripts = !!(a && a.j && a.j.bench && a.j.benchScripts);
    if (!B.scripts) throw new Error('scripts are off at this relay (it was not started with --bench-scripts)');
    try { return new AsyncFn('api', 'args', code); } catch (e) { throw new Error('the script does not compile: ' + String(e && e.message || e).slice(0, 200)); }
  }
  // a probe by name, or (code given) a script step's code: the same api, limits and error handling for both
  async function runProbe(name, args, J, code) {
    const what = code === undefined ? 'probe' : 'script';
    if (what === 'probe' && !KEYRE.test(String(name))) throw new Error('no such probe');
    const fn = what === 'probe' ? await loadProbe(name) : await scriptFn(code), lines = [];
    const copy = () => JSON.parse(JSON.stringify(args === undefined ? null : args));
    const rec = HOST.perfRun && HOST.perfRun.rec;
    // (the api's view of the job: stopped with the job, and also once this step is over, as when the step timed out and
    // the script still runs; a call then throws instead of starting rays or a measure under the next step)
    const tok = J.tok, V = Object.create(J, { stop: { get: () => J.stop || (J.tok !== tok || B.job !== J ? 'the step ended' : '') } });
    const go = f => async (...a) => { if (V.stop) throw new Stop(V.stop); return f(...a); };
    const api = Object.freeze({
      args: copy(), story: () => HOST.curKey || '', app: () => { const w = where(); return { mode: w.mode, t: w.t, playing: w.playing, chapter: w.chapter }; },
      peek: expr => { if (!HOST.cur && emptied()) throw new Error(emptyNo()); return HOST.cur.peek(expr); }, frames: go(n => { const n0 = B.frameN; return until(() => B.frameN >= n0 + Math.max(1, +n || 1), 60000, 'no frames came', V); }),
      wait: go(async ms => { await sleep(Math.max(0, Math.min(600000, +ms || 0))); if (V.stop) throw new Stop(V.stop); }), until: go((f, ms) => until(f, Math.min(600000, +ms || 10000), 'the probe\'s wait timed out', V)),
      measure: go(sec => measure(rec, Math.min(600, Math.max(1, +sec || 1)), 'probe', V)),
      // (v268: a path, presses and world (the path in three.js's space, not the head's) passed on too, so a script can aim at a card;
      // v270: the grip and the stick too, so it can carry a scene and steer it)
      rays: go(o => rays(Object.assign({ sec: 10, preset: 'sweep' }, o && typeof o === 'object' ? Object.assign({ hand: o.hand === 0 ? 0 : 1, sec: Math.min(600, Math.max(0.5, +o.sec || 10)), preset: ['sweep', 'circle', 'still'].includes(o.preset) ? o.preset : 'sweep', measure: !!o.measure },
        Array.isArray(o.path) ? { path: o.path } : {}, Array.isArray(o.press) ? { press: o.press } : {}, Array.isArray(o.grip) ? { grip: o.grip } : {}, Array.isArray(o.axes) ? { axes: o.axes } : {}, o.world ? { world: true } : {}) : {}), V, rec)),
      renderer: () => { const I = HOST.renderer && HOST.renderer.info; return I ? { info: { render: Object.assign({}, I.render), memory: Object.assign({}, I.memory), programs: I.programs ? I.programs.length : 0 } } : null; },
      session: () => xrNow(),
      // (SPEC 44.5, v364: a picture as the pic step takes it, counted against the job's 20; the job itself, not this view of it,
      // holds the count)
      pic: go(o => pic({ w: o && +o.w || 640, q: o && +o.q || 0.8 }, J)),
      // (SPEC 23.2: a switch the story reads through HOST.bench.ab, set for the rest of the job)
      ab: (name, value) => { if (V.stop) throw new Stop(V.stop); if (!ABRE.test(String(name))) throw new Error('not a switch\'s name: ' + String(name).slice(0, 40)); if (!abVal(value)) throw new Error('a switch\'s value is a number, true or false, or a string of at most 80 characters'); AB.set(String(name), value); return value; },
      log: t => { if (lines.length < 50) lines.push(String(t).slice(0, 300)); },
    });
    let v;
    try { v = await fn(api, copy()); } catch (e) { if (e instanceof Stop) throw e; throw new Error('the ' + what + ' threw: ' + String(e && e.message || e).slice(0, 200)); }
    const o = v && typeof v === 'object' && !Array.isArray(v) ? Object.assign({}, v) : { value: v === undefined ? null : v };
    if (lines.length) o.log = lines;
    return o;
  }

  // ------------------------------------------------------------------ rooms on the bench (R1, SPEC 32) --
  // A job may make one bench room on the relay it came from (POST /api/bench/rooms: the code from there alone, never from a
  // step), join it here through that relay and be its second member itself (the peer: a plain socket in this page). B.room
  // is the one code bench mode lets past its bars (allows: shared.js asks it), until the job ends: then it is left on
  // purpose and forgotten (roomDrop), unless the job ended room keep and reload, whose marker (benchRoom, at most 600 s)
  // lets the page join it again by itself after the reload for the next job, which then owns it. Never on the main site or
  // its relay (MAIN, the page's host and the relay's both); the relay's password goes only into the peer's socket, as
  // shared.js sends it, and every line a job records passes red
  // v296 (SPEC 33): the peer may also ask the relay for a crowd of up to 64 pretend people in the room (peer crowd: the relay
  // plays them, the peer never hears them), and room people reads what this headset makes of them (drawn, the bodies, the
  // tick's profile); the settings people and bodies are borrowed as the others
  const MAIN = ['main.lab.lbi-netmed.com', 'stories.lbi-netmed.com'], ROOMRE = /^[A-Z]{3}$/, ROOMHOLD = 'rejoining the bench room';
  const hostOf = u => G(() => new URL(u).hostname.toLowerCase(), '');
  // (tests: HOST.bench.test({ host }) pretends one of MAIN's hosts, so it can only ever refuse more; '' clears it)
  let TH = '';
  const onMain = () => MAIN.includes(TH) || MAIN.includes(location.hostname.toLowerCase()) || MAIN.includes(hostOf(G(() => HOST.collab.relay, '') || '')) || !!(B.relay && MAIN.includes(hostOf(B.relay.base)));
  const markGet = () => { const m = getJ('benchRoom'), left = m ? +m.until - Date.now() : 0; return m && typeof m === 'object' && ROOMRE.test(m.code || '') && left > 0 && left <= 610000 ? m : null; };
  const allows = code => !!code && code === B.room && bars() && !onMain();
  const roomMine = () => G(() => !!B.room && HOST.collab.code === B.room && allows(B.room), false);
  // (the password and any token= out of a line: the relay's as this page knows it, raw and as JSON writes it)
  const red = v => {
    let t = String(v == null ? '' : v).replace(/token=[^&\s"'\\]*/gi, 'token=***');
    const k = B.relay && B.relay.token;
    if (k && k.length >= 3) { t = t.split(k).join('***'); const j = JSON.stringify(k).slice(1, -1); if (j !== k) t = t.split(j).join('***'); }
    return t;
  };
  const redOut = o => { try { return JSON.parse(red(JSON.stringify(o))); } catch (e) { return { ok: false, why: 'the result could not be redacted', t0: o && o.t0, t1: o && o.t1, steps: [], report: null, hs: B.hs }; } };
  B.room = ''; B.mark = markGet(); B.reloading = 0;
  if (B.mark && !onMain() && !denied()) B.room = B.mark.code; else B.mark = null;
  // (the XR session as a serial: the state's same)
  const SES = new WeakMap();
  let sesN = 0;
  const sesId = () => { const s = HOST.session; if (!s) return 0; if (!SES.has(s)) SES.set(s, ++sesN); return SES.get(s); };
  // the bench room left on purpose and forgotten, its peer closed and its marker gone: what shared.js says went
  function roomDrop(why) {
    peerClose();
    const code = B.room;
    B.mark = null;
    put('benchRoom', null);
    const went = code ? G(() => HOST.collab.bench.forget(code, why), []) : [];
    B.room = '';
    G(() => HOST.collab.autoAll(get('collabAutoAll') !== 'off'));   // (the first headset's arc as stored: a marker or a join turned it off in memory)
    return went;
  }
  // (after the reload: #benchEnter waits until the room the marker names is joined again, or welcomed, as room keep said;
  // given up once shared.js holds nothing of it any more, or the marker's time is out)
  function roomHeld() {
    const m = B.mark;
    if (!m || B.job || HOST.session || !B.room || m.want === 'none' || Date.now() > m.until) return '';
    const c = G(() => HOST.collab, null);
    if (c && c.code === m.code && (m.want === 'joined' || c.welcomed)) return '';
    if (!(c && c.code === m.code) && !G(() => c.bench.held(m.code).filter(x => x !== 'marker').length, 0)) { roomDrop('the bench room was not joined again'); return ''; }
    return ROOMHOLD;
  }
  // the room's state as a room step records it (SPEC 32.4.2)
  const s40 = v => String(v == null ? '' : v).replace(/[^\w .:-]+/g, ' ').slice(0, 40);
  // (v295, SPEC 32.10) the handles of the saved anchors the device lists now (null: it cannot be read), and those it did not
  // list as the job's first room or peer step ran (J.pa0; null: either list unreadable)
  const handlesNow = () => { try { const a = HOST.session && HOST.session.persistentAnchors; if (!a || typeof a[Symbol.iterator] !== 'function') return null; return [...a].map(String).slice(0, 64); } catch (e) { return null; } };
  // (v295 review: the placement's own, HOST.anchor's (Anchor on: the place a story hangs on, and those it let go of), left
  // out: never a room's, and one saved after J.pa0 was taken is no fault)
  const placeOwn = () => G(() => { const s = HOST.anchor.state(); return [s.uuid, ...(Array.isArray(s.old) ? s.old : [])].filter(Boolean).map(String); }, []) || [];
  const handlesNew = J => { const a = handlesNow(), b = J && J.pa0, own = placeOwn(); return a && Array.isArray(b) ? a.filter(u => !b.includes(u) && !own.includes(u)) : null; };
  function roomState(J) {
    const c = G(() => HOST.collab, null) || {}, R = G(() => HOST.room, null) || {}, code = (J && J.room) || B.room || '';
    const L = G(() => c.live(), null), copy = code ? getJ('collabRoom.' + code) : null, heres = getJ('collabHere') || {}, P = B.press;
    const g = G(() => c.guide(), null), C = G(() => c.internals(), null) || {};
    const places = code ? G(() => (HOST.room.places().list || []).filter(p => p && p.code === code).length, 0) : 0;
    const t0 = J && J.p0 ? J.p0 : 0;
    const log = G(() => (window.__collabLog || []).filter(e => e && /^(join|welcome|rejoin|leave|zone|switch|aligned|auto join|bench|close|connect|calibrate|mark|floor|origin|place$|place taken$|places fitted$)/.test(String(e.ev))).slice(-20)
      .map(e => red(Math.round(e.t - t0) + ' ' + e.ev + (e.code ? ' ' + (e.code === code || e.code === B.room ? e.code : '(another room)') : '') + (e.why ? ': ' + String(e.why).slice(0, 80) : '') + (e.bench ? ' (bench)' : ''))), []);
    return {
      joined: !!G(() => c.joined, false), via: G(() => c.via, '') || '', status: s40(G(() => c.status, '')), welcomed: !!G(() => c.welcomed, false), joinHow: (h => (h === 'hand' ? 'code' : h))(G(() => c.joinHow, '') || ''),
      endWhy: s40(G(() => c.endWhy, '')), net: !!G(() => c.net, ''), rstate: s40(G(() => R.state, '')), src: s40(G(() => R.src, '')), aligned: !!G(() => R.aligned, false),
      here: !!G(() => c.here(), false), inRoom: !!G(() => R.inRoom(), false), away: !!G(() => R.away(), false), cards: !!G(() => R.cards(), false), allHere: !!G(() => R.allHere(), false), placing: !!G(() => R.placing(), false),
      mine: s40(G(() => c.mine(), '')), live: s40(L && L.id), story: HOST.curKey || '', busy: !!HOST.busy, home: s40(G(() => HOST.home.mode, '')), shown: !!G(() => HOST.home.shown(), false),
      same: !!(J && J.ses0 && sesId() === J.ses0), pressJoined: !!P.joined, pressWelcomed: !!P.welcomed,
      kept: !!copy, keptLeft: !!(copy && copy.left), keptBench: !!(copy && copy.bench), listed: !!(code && Object.prototype.hasOwnProperty.call(heres, code)), places, marker: !!(code && (getJ('benchRoom') || {}).code === code),
      // (v295, SPEC 32.10: the place of the room joined now, in memory: '' none, 'bench' this bench room's, 'other' another's;
      // anchors: the device's saved anchors added since the job's first room step, null when unreadable)
      saved: (S => (!S ? '' : code && S.code === code ? 'bench' : 'other'))(G(() => HOST.room.internals().saved, null)), anchors: (a => (a ? a.length : null))(handlesNew(J)),
      guide: g && g.open ? s40(['open', g.step, g.flow, g.lined ? 'lined' : ''].filter(x => x !== '' && x != null).join(' ')) : '', menu: !!G(() => c.menu, false),
      took: !!C.took, session: sesId(), press: { n: P.n, joined: !!P.joined, welcomed: !!P.welcomed }, log,
    };
  }
  // (v294, R2 review: idle waits for the start page's Enter too, HOST.bare busy until the home is up: a job handed out as the
  // session is set would read the home 'off' before enterBare; since R2 Enter in a room loads no story, so HOST.busy alone
  // waited for nothing there)
  const ROOMIS = {
    idle: () => !HOST.busy && !G(() => HOST.bare.state().busy, false), joined: () => HOST.collab.joined, welcomed: () => HOST.collab.welcomed, taken: () => !!(HOST.collab.joined && HOST.collab.internals().took), aligned: () => !!(HOST.collab.joined && HOST.room.aligned),
    at: () => { const m = HOST.collab.mine(), L = HOST.collab.live(); return !!(m && L && L.id === m); }, story: () => !!(HOST.room.placing() && !HOST.busy), cards: () => !!HOST.room.cards(),
    away: () => !!HOST.room.away(), left: () => !HOST.collab.joined,
    // (L4, SPEC 37.3: the studio open at this headset's circle, the room's scene in it, nothing loading; since L4's fix its
    // listing read too, so the scene's items are there to be pointed at)
    studio: () => !!(HOST.curKey === 'studio' && !HOST.busy && HOST.room.placing() && (SB('state()') || {}).scene && (studioScene() || {}).listing === 'ok'),
  };
  // what makes a room wait fail at once rather than wait out its seconds: '' none (L4's fix: the studio cannot read the room's
  // scene, on the test relay the scene test that was not there: 9 December 2026, every studio step after it failed)
  const ROOMNO = {
    studio: () => { const L = studioScene(); return L && STUDIO_NO[L.listing] ? 'the studio cannot read the scene ' + JSON.stringify(L.scene) + ' (' + STUDIO_NO[L.listing] + ')' : ''; },
  };
  const menuShut = () => G(() => { if (HOST.collab.menu) HOST.collab.panelOpen(false); });
  // (L4's fix) the studio's scene as it reads it, from its own test hook STUDIO.state(): its name and its listing ('ok' once
  // read; 'missing': the relay has no such scene; 'auth', 'error'); null with no studio open
  const studioScene = () => (HOST.curKey === 'studio' && HOST.cur ? G(() => { const x = HOST.cur.peek('STUDIO.state()'); return x ? { scene: s40(x.scene), listing: s40(x.listing) } : null; }, null) : null);
  const STUDIO_NO = { missing: 'the relay has no scene of that name', auth: 'the relay asks for its password', error: 'its listing could not be read' };
  // ---- room calibrate (v295, SPEC 32.10): the owner's two-spot calibration done for a lone headset in its bench room. by
  // 'hand' (the default): HOST.room.calibrate(''), then the pretend hand touches two spots on the floor, pointing straight
  // down, and pulls the trigger on each, through the pointer code a hand uses (the Stories screen's or the story's); by
  // 'spots': the page's HOST.collab.bench.marks hands markAt the same two spots without the hand. Both do nothing when the
  // room is lined up already. The spots: 1.5 m ahead of where the headset lies, 0.75 m to each side of its heading (pitch and
  // roll left out, as headOf), 2 cm over its local floor (shared.js FLOOR_TIP: the target-ray origin over the floor when a
  // tip touches it), so the same spots in every job. A bench calibration is memory only (shared.js: no place kept, no anchor)
  const C_TIP = 0.02, C_AHEAD = 1.5, C_SIDE = 0.75, C_DOWN = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];   // (C_DOWN: -Z turned to -Y)
  const C_LOG = /^(calibrate|calibrate cancelled|mark|mark refused|mark ignored|floor spots|floor claimed|aligned|anchors made|no anchor|origin moved)$/;
  async function calibrateStep(s, J, out, fail) {
    const t0 = now(), by = s.by === 'spots' ? 'spots' : 'hand', sec = num(s.sec, 10, 1, 30);
    // (the step's own view of the job: stopped with it, and also once the step is over (timed out), so a body still running
    // drives no hand and waits for nothing under the next step: as runProbe's)
    const tok = J.tok, V = Object.create(J, { stop: { get: () => J.stop || (J.tok !== tok || B.job !== J ? 'the step ended' : '') } });
    const RM = () => G(() => HOST.room.internals(), null) || {};
    const pause = async ms => { const t = now(); while (now() - t < ms) { if (V.stop) throw new Stop(V.stop); await sleep(Math.max(1, Math.min(100, ms - (now() - t)))); } };
    const mm = v => Math.round(v * 1000), r3 = v => Math.round(v * 1000) / 1000;
    // (the shell's calibration lines since the step began, at most 12, each through red)
    const logSince = () => G(() => (window.__collabLog || []).filter(e => e && e.t >= t0 - 1 && C_LOG.test(String(e.ev))), []) || [];
    const logLines = () => logSince().slice(-12).map(e => red((Math.round(e.t - t0) + ' ' + e.ev + (e.step ? ' ' + e.step : '') + (e.by ? ' by ' + e.by : '') + (e.why ? ': ' + e.why : '') +
      (e.dh != null ? ' dh ' + e.dh : '') + (e.src ? ' (' + e.src + ')' : '')).slice(0, 120)));
    const o = { by };
    const end = x => Object.assign(o, x, { log: logLines(), ms: Math.round(now() - t0), state: roomState(V) });
    const no = (msg, x) => fail(msg, end(x || {}));
    // (v295 review: the stage the step is at, so an error none of the named failures caught (a head pose or a drive that
    // timed out, an exception) still names it and keeps the record: was, space, ready, spots, log, state)
    let stage = 'the room';
    try {
      // 1. the job's own bench room, welcomed; a headset session
      const code = G(() => HOST.collab.code, '') || '';
      if (!(J.room && allows(J.room) && code === J.room && G(() => HOST.collab.welcomed, false))) throw no('not welcomed in this job\'s bench room (joined ' + (code ? (code === J.room ? code : 'another room') : 'none') + ')');
      if (!HOST.session || !HOST.renderer) throw no('needs a headset session');
      // 2. before: the room's phase, the session's shared space (why there is none), the device's saved anchors
      stage = 'before';
      const R0 = RM();
      o.was = { rstate: s40(R0.state), src: s40(R0.src), aligned: !!R0.aligned };
      const feats = G(() => [...HOST.session.enabledFeatures].map(String), null);
      o.space = { features: feats ? feats.slice(0, 8).map(s40) : null, asked: !!(feats && feats.includes('shared')), id: !!R0.sharedId, pose: !!R0.sharedPose, ok: !!R0.sharedOK, no: !!R0.sharedNo, align: !!R0.sharedAlign };
      const before = handlesNow();
      // 3. the guide's opening by itself off for the rest of the job (memory only, as the tests do: the job's end puts it
      // back), so neither the guide nor the check by eye opens over the circles; the menu shut
      const gw = G(() => HOST.collab.autoGuide(), null);
      if (J.guideWas === undefined && typeof gw === 'boolean') J.guideWas = gw;   // (unread: left alone at the job's end)
      G(() => HOST.collab.autoGuide(false));
      o.guide = { was: gw, now: G(() => HOST.collab.autoGuide(), null) };
      menuShut();
      // 4. ready: a floor pose, the app not busy, lined up already or asking to calibrate (else on after sec, as it is)
      const ready = () => { const R = RM(); return !!(R.lfOK && !HOST.busy && (R.aligned || R.state === 'calibrate')); };
      stage = 'ready';
      const tR = now();
      while (!ready() && now() - tR < sec * 1000) await pause(100);
      // (the phase the calibration starts from: right after a welcome a lone headset is still waiting for a shared space for
      // up to 8 s, so was (the step's start) may say waiting or shared-wait where ready says calibrate)
      o.ready = { rstate: s40(RM().state), src: s40(RM().src), ms: Math.round(now() - tR) };
      if (RM().aligned) { o.already = s40(RM().src); return out(end({})); }
      if (!RM().lfOK) throw no('no floor pose: local-floor unreadable after ' + sec + ' s');
      // 5. the spots, in local-floor: from the head (its place and heading) as the headset lies now
      stage = 'the head pose';
      const H = await headNow(V);
      if (V.stop) throw new Stop(V.stop);
      if (!H) throw no('no head pose');
      const Hl = RM().lfi.clone().multiply(H), hp = new THREE.Vector3().setFromMatrixPosition(Hl), f = new THREE.Vector3(0, 0, -1).transformDirection(Hl);
      f.y = 0;
      if (f.lengthSq() < 1e-6) throw no('no heading from the head pose');
      f.normalize();
      const r = new THREE.Vector3(-f.z, 0, f.x);
      const at = k => [r3(hp.x + C_AHEAD * f.x + k * C_SIDE * r.x), C_TIP, r3(hp.z + C_AHEAD * f.z + k * C_SIDE * r.z)];
      const A = at(-1), Bs = at(1);
      o.spots = { a: A, b: Bs, apart: r3(Math.hypot(Bs[0] - A[0], Bs[2] - A[2])) };
      let tA = 0, alignedAt = 0;
      const lined = () => { const R = RM(); return !!(R.aligned && R.src === 'marks'); };
      if (by === 'hand') {
        // 6. Calibrate started as the menu's button does; the pretend hand (hand 1) touches spot A, slides to B, a press on each
        stage = 'the pretend hand';
        if (RM().calib) G(() => HOST.room.cancel());
        G(() => HOST.room.calibrate(''));
        if (RM().state !== 'mark-a') throw no('Calibrate did not start (state ' + s40(RM().state) + ')');
        J.calib = true;
        const PT = [1.0, 3.0], PS = [null, null];
        // (what the ray pointed at just before each press: the hover the shell holds for hand 1, the floor, the step)
        const snap = () => { const h = G(() => HOST.collab.internals().hov.get(1), null), R = RM(); return { kind: h && h.target ? s40(h.target.kind) : 'none', age: h ? Math.round(now() - h.at) : null, floor: !!R.lfOK, step: s40((R.calib && R.calib.step) || '') }; };
        const fn = (t, pos, q) => {
          const p = t < 0.4 ? [A[0], A[1] + 0.25 * (1 - t / 0.4), A[2]] : t < 1.4 ? A : t < 2.2 ? A.map((x, i) => x + (Bs[i] - x) * (t - 1.4) / 0.8) : Bs;
          const lf = RM().lf;   // (the floor of the moment: both marks at FLOOR_TIP over it)
          pos.set(p[0], p[1], p[2]); if (lf) pos.applyMatrix4(lf);
          q.set(C_DOWN[0], C_DOWN[1], C_DOWN[2], C_DOWN[3]);
          for (let k = 0; k < 2; k++) if (t < PT[k] && t >= PT[k] - 0.6) PS[k] = snap();
          if (t >= PT[1] && !tA) tA = now();
          if (tA && !alignedAt && lined()) alignedAt = now();
        };
        const d = await drive({ hand: 1, world: true, sec: 3.6, fn, press: [{ at: 1.0, down: true }, { at: 1.15, down: false }, { at: 3.0, down: true }, { at: 3.15, down: false }] }, V, null, '');
        o.presses = PS;
        o.drive = { frames: d.frames, pressed: d.pressed };
        stage = 'lining up';
        const tW = now();
        while (!lined() && now() - tW < 3000) await pause(50);
        if (!lined()) {
          const L = logSince(), R = RM(), marks = L.filter(e => e.ev === 'mark').length, ref = L.filter(e => e.ev === 'mark refused').pop(), ign = L.filter(e => e.ev === 'mark ignored').pop();
          const hov = p => (p ? 'hover ' + p.kind + (p.age != null ? ', age ' + p.age + ' ms' : '') + ', floor ' + (p.floor ? 'yes' : 'no') + ', step ' + (p.step || 'none') : 'no frame before the press');
          const fp = '; ' + d.frames + ' frames, ' + d.pressed + ' presses';
          if (!marks) throw no('spot A not taken (' + hov(PS[0]) + (ign ? ', mark ignored: ' + s40(ign.why) : '') + fp + ')');
          if (ref) throw no('spot B not taken: mark refused ' + s40(ref.why) + (ref.dh != null ? ' (dh ' + ref.dh + ')' : ''));
          if (R.calib) throw no('spot B not taken (' + hov(PS[1]) + (ign ? ', mark ignored: ' + s40(ign.why) : '') + fp + ')');
          throw no('marks taken but not lined up in 3 s (' + s40(R.state) + ', ' + (s40(R.src) || 'no source') + ')');
        }
      } else {
        // 6. the bench's spots, handed to markAt by the page (bench mode's own room only)
        stage = 'the bench\'s spots';
        tA = now();
        const m = G(() => HOST.collab.bench.marks(A, Bs), null);
        if (!m) throw no('the bench\'s spots: no answer from the page');
        if (m.why) throw no('the bench\'s spots refused: ' + s40(m.why));
        if (m.already) { o.already = s40(m.already); return out(end({})); }
        const tW = now();
        while (!lined() && now() - tW < 3000) await pause(50);
        if (!lined()) throw no('the spots taken but not lined up in 3 s (' + s40(RM().state) + ', ' + (s40(RM().src) || 'no source') + ')');
      }
      if (!alignedAt) alignedAt = now();
      // 7. lined up: how far each mark taken is from its spot, their heights and distance
      stage = 'the marks';
      const S = RM().saved;
      o.src = s40(RM().src); o.aligned = !!RM().aligned; o.alignMs = Math.round(alignedAt - tA);
      const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      if (S && Array.isArray(S.a) && Array.isArray(S.b)) { o.err = [mm(dist(S.a, A)), mm(dist(S.b, Bs))]; o.dh = r3(S.b[1] - S.a[1]); o.apart = r3(Math.hypot(S.b[0] - S.a[0], S.b[2] - S.a[2])); }
      else { o.err = null; o.dh = null; o.apart = null; }
      // 8. the room's second member (the peer) hears a head now: what peer at waits for
      stage = 'the head heard';
      if (PR.open && PR.ws) {
        const tH = now(), seen = () => !!(PR.pres && Array.isArray(PR.pres.head) && PR.pres.head.length >= 7 && now() - PR.presAt < 2000);
        while (!seen() && now() - tH < 5000) await pause(100);
        o.head = { seen: seen(), al: s40(PR.pres && PR.pres.al), ms: Math.round(now() - alignedAt) };
        if (!o.head.seen) throw no('lined up, but no head reached the room\'s second member in 5 s (al ' + (o.head.al || 'none') + ')');
      } else o.head = null;
      // 9. a 2 s window for an anchor the device might make: none allowed in a bench room (one of the room's own deleted again)
      stage = 'anchors';
      await pause(2000);
      const own = placeOwn(), now1 = handlesNow(), fresh = now1 && before ? now1.filter(u => !before.includes(u) && !own.includes(u)) : null;
      const roomH = G(() => HOST.room.handles(), []) || [], mine = fresh ? fresh.filter(u => roomH.includes(u)) : [];
      o.anchors = { listed: now1 ? now1.length : null, new: fresh ? fresh.length : null, room: mine.length, other: fresh ? fresh.length - mine.length : null };
      if (mine.length) { for (const u of mine) G(() => HOST.anchor.drop(u)); throw no('an anchor was made on the device (' + mine.length + '), deleted again'); }
      menuShut();
      return out(end({}));
    } catch (e) {
      if (e instanceof Stop || (e && e.out)) throw e;
      throw no(stage + ': ' + String(e && e.message || e).slice(0, 120));
    } finally {
      // (a calibration this step started and left unfinished never keeps taking marks: the step's own, while it is current;
      // one that ran past its end was cancelled by the step's finally already)
      if (J.tok === tok && RM().calib) G(() => HOST.room.cancel());
      if (J.tok === tok) J.calib = false;
    }
  }
  async function roomStep(s, J) {
    const out = o => Object.assign({ do: s.do }, o);
    const fail = (msg, o) => Object.assign(new Error(msg), { out: out(o) });
    J.roomed = true;
    if (J.pa0 === undefined) J.pa0 = handlesNow();   // (v295: the device's saved anchors as the job's room steps begin)
    switch (s.do) {
      case 'calibrate': return calibrateStep(s, J, out, fail);
      case 'home': {
        if (G(() => HOST.collab.joined, false)) throw fail('in a shared room: the Stories screen is not taken', { state: roomState(J) });
        const before = G(() => HOST.home.mode, ''), storyBefore = HOST.curKey || '';
        if (before !== 'bare') G(() => HOST.home.toBare('bench'));
        await until(() => G(() => HOST.home.mode, '') === 'bare' && !HOST.busy, 30000, 'the shell\'s Stories screen did not come up', J);
        return out({ before: s40(before), after: s40(HOST.home.mode), storyBefore });
      }
      case 'join': {
        if (!J.room || !allows(J.room)) throw fail('no bench room of this job to join (peer make first)', { state: roomState(J) });
        menuShut();
        G(() => HOST.collab.autoAll(s.all === true));
        const via = G(() => HOST.collab.bench.join(J.room, B.relay && B.relay.base), '') || '';
        menuShut();
        if (via !== 'relay') { if (G(() => HOST.collab.code, '') === J.room) G(() => HOST.collab.leave()); throw fail('the bench room was not joined through the relay (' + (via || 'refused') + ')', { via, state: roomState(J) }); }
        return out({ via, status: s40(HOST.collab.status), state: roomState(J) });
      }
      case 'wait': {
        const sec = num(s.sec, 20, 1, 120), t0 = now(), fn = ROOMIS[s.until], nf = ROOMNO[s.until];
        if (!fn) throw new Error('not a room condition: ' + s40(s.until));
        let no = '';
        try { await until(() => { no = nf ? G(nf, '') || '' : ''; return !!no || G(fn, false); }, sec * 1000, 'room wait ' + s.until + ': not so after ' + sec + ' s', J); } catch (e) {
          if (e instanceof Stop) throw e;
          throw fail(e.message, { until: s.until, ms: Math.round(now() - t0), state: roomState(J) });
        }
        if (no) throw fail('room wait ' + s.until + ': ' + no, { until: s.until, ms: Math.round(now() - t0), state: roomState(J) });
        return out({ until: s.until, ms: Math.round(now() - t0), state: roomState(J) });
      }
      case 'state': return out({ state: roomState(J) });
      case 'people': {
        // (v296, SPEC 33.3) what this headset makes of the others for sec seconds, outside any measure: the members listed and
        // the crowd's people heard (a head in the last 2 s), what the last frame drew (heads, hands, dots, rays, signs,
        // bodies), the bodies' own figures, and the tick's profile (prf: the people part's steps, and rx, the relay's
        // messages handled outside the frame)
        const code = G(() => HOST.collab.code, '') || '';
        if (!(J.room && code === J.room)) throw fail('not in this job\'s bench room', { state: roomState(J) });
        // (a crowd that ended by itself, its life run out or its room gone, is said, not read as nobody: v296 review)
        const ended = () => (PR.crowdEnd && !PR.crowd ? PR.crowdEnd : null);
        if (ended()) throw fail('the crowd ended by itself (' + ended().why + ')', { ended: ended(), state: roomState(J) });
        const sec = num(s.sec, 5, 1, 30), C = HOST.collab;
        menuShut();
        G(() => C.prf(true));
        let P = null;
        try {
          const t0 = now();
          while (now() - t0 < sec * 1000) { if (J.stop) throw new Stop(J.stop); await sleep(100); }
        } finally { P = G(() => C.prf(false), null); }
        if (ended()) throw fail('the crowd ended by itself (' + ended().why + ') while its people were read', { ended: ended(), state: roomState(J) });
        const crowdId = x => x && /^crowd-\d+$/.test(x.id), D = G(() => C.peopleDrawn(), null), BS = G(() => C.bodyState(), null) || {}, st = BS.stats || {};
        const top = P && P.ms ? Object.entries(P.ms).slice(0, 8).map(([k, v]) => [s40(k), v]) : [];
        return out({ sec, members: G(() => C.members.length, 0), crowd: G(() => C.members.filter(crowdId).length, 0), heard: G(() => C.persons().filter(crowdId).length, 0),
          drawn: D ? { shown: D.shown, heads: D.heads, hands: D.hands, dots: D.dots, rays: D.rays, signs: D.signs, bodies: D.bodies, unsigned: D.unsigned, pres: D.pres, cap: D.cap, slots: D.slots, age: D.age } : null,
          bodies: { on: !!BS.on, ready: !!BS.ready, drawing: !!BS.drawing, n: st.n == null ? null : st.n, cap: st.cap == null ? null : st.cap, calls: st.calls || null, tris: st.tris == null ? null : st.tris, haloTris: st.haloTris == null ? null : st.haloTris },
          prf: P ? { frames: P.frames, sec: P.sec, tick: P.tick, marked: P.marked, top, rx: P.rx || null } : null, cards: s40(G(() => X().cards(), '')), state: roomState(J) });
      }
      case 'check': {
        // (v295 review: two session frames first, as room leave, so what the shell works out a frame (the Stories screen's
        // cards shown, the home's H.show) is as the step before left it: right after wait welcomed the check read the frame
        // before, red at job 1's step 8 in a reviewer's run)
        if (HOST.session) await frames(2, J).catch(e => { if (e instanceof Stop) throw e; });
        const st = roomState(J), diff = [];
        for (const [k, v] of Object.entries(s.want || {})) if (st[k] !== v) diff.push(k + ': wanted ' + JSON.stringify(v) + ', saw ' + JSON.stringify(st[k]));
        if (diff.length) throw fail('room check: ' + diff.join('; ').slice(0, 260), { state: st, diff });
        return out({ state: st, diff });
      }
      case 'leave': {
        G(() => HOST.collab.leave());
        await until(() => !G(() => HOST.collab.joined, false), 5000, 'the room was not left', J).catch(e => { if (e instanceof Stop) throw e; });
        // (v295: two session frames, so what the shell works out a frame (the Stories screen's cards shown again) is as the
        // room left has it: the check right after read the frame before, red at 8848120 in the rooms test, 2 runs of 2)
        if (HOST.session) await frames(2, J).catch(e => { if (e instanceof Stop) throw e; });
        return out({ state: roomState(J) });
      }
      case 'keep': {
        const code = J.room;
        if (!code || G(() => HOST.collab.code, '') !== code || !G(() => HOST.collab.welcomed, false)) throw fail('not welcomed in the bench room: nothing to keep', { state: roomState(J) });
        const want = s.until || 'welcomed', sec = num(s.sec, 180, 30, 600), m = { code, job: J.id, until: Date.now() + sec * 1000, autoAll: false, want };
        put('benchRoom', JSON.stringify(m)); B.mark = m;
        if (!G(() => HOST.collab.bench.keep(code), '')) { put('benchRoom', null); B.mark = null; throw fail('the bench room\'s copy was not written', { state: roomState(J) }); }
        peerClose();
        const c = getJ('collabRoom.' + code) || {};
        await until(() => !HOST.busy && !G(() => HOST.collab.joined, false), 10000, 'the room was not left for the keep', J);
        if (G(() => HOST.home.mode, '') !== 'bare') G(() => HOST.home.toBare('bench'));
        await until(() => !HOST.busy && G(() => HOST.home.mode, '') === 'bare', 30000, 'the shell\'s Stories screen did not come up after the keep', J);
        J.kept = true;
        return out({ code, copy: { rid: !!(c.keys && c.keys.rid), net: !!c.net, relay: !!c.relay }, until: want, home: s40(HOST.home.mode) });
      }
      case 'clean': {
        const code = J.room || B.room;
        const removed = code ? G(() => HOST.collab.bench.forget(code, 'room clean'), []) || [] : [];
        if (B.mark && B.mark.code === code) B.mark = null;
        if ((getJ('benchRoom') || {}).code === code) put('benchRoom', null);
        await sleep(200);
        const remains = code ? G(() => HOST.collab.bench.held(code), []) || [] : [];
        if (remains.length) throw fail('the bench room is still here: ' + remains.join(', '), { removed, remains });
        return out({ removed, remains });
      }
      default: throw new Error('not a room step: ' + s40(s.do));
    }
  }
  // ---- (L4, SPEC 37) a group's job: one of two to four headsets in one bench room the relay made for the group (group room),
  // meeting at sync points the relay holds (group sync: each member's look passed to the others and compared with the
  // actor's), and the actor's changes of the room (group same: Everyone into one story; group pick: a pick at the All stories
  // circle, the studio with a relay scene among them). No field carries a room code: it comes in the relay's answer to group
  // room alone, to this page, and no step's out holds it
  const fnv = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  // a value as JSON, its keys in order, without a move by hand's ts and h (left out of every comparison: AGENTS.md): only on an
  // object that carries ts, as every such write does, so a key h of anything else (a height) is still compared
  const canon = v => JSON.stringify(v === undefined ? null : v, (k, x) => {
    if (!x || typeof x !== 'object' || Array.isArray(x)) return x;
    const mark = Object.prototype.hasOwnProperty.call(x, 'ts');
    return Object.keys(x).filter(q => !(mark && (q === 'ts' || q === 'h'))).sort().reduce((o, q) => { o[q] = x[q]; return o; }, {});
  });
  const r3g = v => (v == null || !isFinite(v) ? null : Math.round(v * 1000) / 1000);
  // a studio item's id as it is, for looking it up on another headset (s40 prints it, but cuts and changes it): any string of
  // 1 to 120 characters without control characters
  const gIdOk = v => typeof v === 'string' && v.length >= 1 && v.length <= 120 && !/[\u0000-\u001f\u007f]/.test(v);
  // what this headset makes of the room now, as the other members are given it: its member id, the others it lists and hears
  // (a head in the last 2 s), the people it drew, its circle, story, mode, time and play, collab.state() as fingerprints (the
  // whole and each top key, ts and h left out), the studio item the actor moved as its record's fingerprint and place
  function gLook(J) {
    const C = G(() => HOST.collab, null) || {}, L = G(() => C.live(), null), w = where(), D = G(() => C.peopleDrawn(), null), me = G(() => C.id, '');
    let state = null, none = '';
    try {
      const S = HOST.cur && HOST.cur.collab && typeof HOST.cur.collab.state === 'function' ? HOST.cur.collab.state() : null;
      if (S && typeof S === 'object') { const c = canon(S), parts = {}; Object.keys(S).sort().slice(0, 64).forEach(k => { parts[s40(k)] = fnv(canon(S[k])); }); state = { fp: fnv(c), bytes: c.length, parts }; }
      // (L4's fix: why there is none; the studio sends none while a scene opened for its circle has its saved layout unread)
      else { const L = studioScene(); none = L ? 'the studio sends none yet: its scene ' + L.scene + ' ' + (STUDIO_NO[L.listing] ? 'cannot be read (' + STUDIO_NO[L.listing] + ')' : 'is ' + (L.listing || 'not open')) : HOST.cur ? 'the story gives none' : 'no story open'; }
    } catch (e) { state = null; none = 'collab.state() threw: ' + s40(e && e.message); }
    if (B.ed && B.ed.move && gIdOk(B.ed.move.id)) J.gItem = B.ed.move.id;
    let item = null;
    // (key: the id as the studio has it, what the others look up and compare; id: its printed form)
    if (J.gItem && HOST.curKey === 'studio') { let r = null; try { r = JSON.parse(SB('rec(' + JSON.stringify(J.gItem) + ')') || 'null'); } catch (e) { r = null; } item = { id: s40(J.gItem), key: J.gItem, fp: r ? fnv(canon(r)) : '', p: r && Array.isArray(r.p) ? r.p.slice(0, 3).map(x => r3g(+x)) : null }; }
    return { id: s40(me), members: (G(() => C.members, []) || []).filter(m => m && m.id !== me).map(m => s40(m.id)).slice(0, 8), heard: (G(() => C.persons(), []) || []).map(p => s40(p.id)).slice(0, 8),
      shown: D ? D.shown : null, pres: D ? D.pres : null, age: D && D.age != null ? D.age : null, aligned: !!G(() => HOST.room.aligned, false), st: s40(L && L.id), story: HOST.curKey || '', mode: w.mode, t: w.t, playing: w.playing, chapter: w.chapter,
      state, none, item, menu: s40(G(() => C.menuLevel().level, '')), moved: B.ed && B.ed.move ? s40(B.ed.move.id) : '', movedId: B.ed && B.ed.move && gIdOk(B.ed.move.id) ? B.ed.move.id : '' };
  }
  // a member's row in a sync step's out: its arrival and what its look said, in short
  const gRow = m => Object.assign({ k: m.k, hs: s40(m.hs), name: s40(m.name), role: m.role === 'act' ? 'act' : 'see' }, m.missing ? { missing: true, state: s40(m.state) } : { ms: m.ms },
    m.look && typeof m.look === 'object' ? { story: s40(m.look.story), st: s40(m.look.st), mode: s40(m.look.mode), t: m.look.t, playing: m.look.playing, shown: m.look.shown, others: Array.isArray(m.look.members) ? m.look.members.length : null, heard: Array.isArray(m.look.heard) ? m.look.heard.length : null,
      fp: m.look.state ? s40(m.look.state.fp) : '', item: m.look.item ? s40(m.look.item.fp) : '' } : {});
  // the checks a sync point's want names, this headset's look against the actor's (each other member for present and heard)
  function gCheck(want, me, mine, actor, mem, tol) {
    const others = mem.filter(m => m.hs !== B.hs), A = (actor && actor.look) || {}, checks = {}, diff = [], nm = m => m.name || m.hs;
    const need = (k, ok, why) => { checks[k] = !!ok; if (!ok) diff.push(k + ': ' + why); };
    for (const w of want) {
      if (w === 'present' || w === 'heard') { const list = (w === 'present' ? me.members : me.heard) || [], miss = others.filter(m => !(m.look && m.look.id && list.includes(m.look.id))); need(w, !miss.length, (w === 'present' ? 'not listed: ' : 'not heard: ') + miss.map(nm).join(', ')); }
      // (the counts are the last frame the overlay drew: old ones once it stops drawing (out of the session, not lined up, its
      // room not shown), so a count not drawn within 2 s does not pass)
      else if (w === 'drawn') { const fresh = me.age != null && me.age < 2000; need(w, fresh && me.shown != null && me.shown >= others.length, 'drew ' + me.shown + ' of ' + others.length + (fresh ? '' : me.age == null ? ' (never drawn)' : ' (' + r2(me.age / 1000) + ' s ago)')); }
      else if (w === 'story') need(w, !!A.story && me.story === A.story, 'runs ' + JSON.stringify(me.story) + ', the actor ' + JSON.stringify(A.story || ''));
      else if (w === 'st') need(w, !!A.st && me.st === A.st, 'at circle ' + JSON.stringify(me.st) + ', the actor at ' + JSON.stringify(A.st || ''));
      else if (w === 'mode') need(w, me.mode === A.mode, me.mode + ', the actor ' + A.mode);
      else if (w === 'playing') need(w, me.playing === A.playing, (me.playing ? 'playing' : 'paused') + ', the actor ' + (A.playing ? 'playing' : 'paused'));
      else if (w === 't') {
        // (each look's moment at the relay: its arrival less its lag, the ms from the look to the asking that arrived)
        const at = m => ((m && m.ms) || 0) - ((m && m.look && +m.look.lag) || 0);
        const ok = typeof me.t === 'number' && typeof A.t === 'number', exp = ok ? A.t + (A.playing ? (at(mine) - at(actor)) / 1000 : 0) : null;
        need(w, ok && Math.abs(me.t - exp) <= tol, ok ? 'at ' + r2(me.t) + ' s, the actor\'s ' + r2(exp) + ' s (tolerance ' + tol + ' s)' : 'no story time');
      } else if (w === 'state') {
        const a = A.state, b = me.state, ok = !!(a && b && a.fp === b.fp);
        const keys = a && b ? [...new Set([...Object.keys(a.parts || {}), ...Object.keys(b.parts || {})])].filter(k => (a.parts || {})[k] !== (b.parts || {})[k]).slice(0, 8) : [];
        need(w, ok, !a || !b ? 'no collab.state() to compare' + (!a && A.none ? ', the actor: ' + A.none : '') + (!b && me.none && (a || me.none !== A.none) ? ', this headset: ' + me.none : '') : 'differs in ' + (keys.join(', ') || 'its order'));
      } else if (w === 'item') {
        const a = A.item, b = me.item, ok = !!(a && b && a.key === b.key && a.fp && a.fp === b.fp);
        const dp = a && b && a.p && b.p ? r3g(Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2])) : null;
        need(w, ok, !a ? 'the actor named no item it moved' : !b ? 'no such item here' : 'its record differs' + (dp != null ? ' (' + dp + ' m apart)' : ''));
      }
    }
    return { checks, diff };
  }
  // a member's arrival at the relay's sync point (sub 'sync') or the group's room ('room'), asked again until it settles: its
  // answer and how long this member waited. A failed answer from a broken group (a member ended failed, lost or cancelled)
  // stops the job, soft or not: the others would wait at every later sync point for nobody
  // (lookT: when the look was taken; each asking's look carries lag, the ms from then to its sending, and the relay keeps the
  // look of the asking that arrived, so the time check reads each member's look at its own moment, a retry after no answer too)
  async function gArrive(J, sub, body, sec, lookT) {
    const t0 = now(), path = '/api/bench/groups/' + encodeURIComponent(J.group.id) + '/' + sub;
    // (a controller of its own for each asking: call's deadline aborts the one it is given, and one shared by every asking
    // stayed aborted after one slow answer, so every later asking failed at once until the step gave up; the stopper aborts
    // the asking under way, and a step that timed out (its token gone) or a job that ended asks no more)
    let ac = null;
    const tok = J.tok, left = () => J.over || J.tok !== tok;
    const stopper = setInterval(() => { if ((J.stop || left()) && ac) ac.abort(); }, 250);
    let last = '';
    try {
      for (;;) {
        if (J.stop) throw new Stop(J.stop);
        if (left()) throw new Stop('the step ended');
        if (now() - t0 > sec * 1000 + 30000) throw new Error((sub === 'room' ? 'the group room' : 'sync ' + s40(body.name)) + ' did not settle at the relay (' + (last || 'no answer') + ')');
        const t1 = now();
        let a = null;
        ac = new AbortController();
        if (body.look && lookT) body.look.lag = Math.round(now() - lookT);
        try { a = await call(path, { body: Object.assign({ hs: B.hs, job: J.id, sec, wait: 20 }, body), ms: 30000, ac }); } catch (e) { a = null; last = 'no answer'; }
        if (J.stop) throw new Stop(J.stop);
        if (a && a.status === 200 && a.j && (a.j.state === 'done' || a.j.state === 'failed')) {
          if (a.j.state === 'failed' && a.j.broken) throw new Stop(red('the group broke: ' + String(a.j.why || '').replace(/^the group broke: /, '')).slice(0, 240));
          return { a: a.j, ms: Math.round(now() - t0) };
        }
        if (a && a.status !== 200) {
          last = a.status + (a.j && a.j.error ? ': ' + s40(a.j.error) : '');
          if (a.status >= 400 && a.status < 500 && a.status !== 429) throw new Error('the relay refused ' + (sub === 'room' ? 'the group room' : 'the sync point') + ' (' + last + ')');
        } else if (a && a.j) last = 'waiting for ' + (Array.isArray(a.j.missing) ? a.j.missing.map(s40).join(', ') : '?');
        if (now() - t1 < 1000) await sleep(1000);
      }
    } finally { clearInterval(stopper); }
  }
  async function groupStep(s, J) {
    const out = o => Object.assign({ do: s.do }, o);
    const fail = (msg, o) => Object.assign(new Error(msg), { out: out(o) });
    if (!J.group) throw new Error('group steps only in a group\'s job (tools/bench/bench.mjs run together)');
    J.roomed = true;
    if (J.pa0 === undefined) J.pa0 = handlesNow();   // (as a room step: the device's saved anchors as the job's room steps begin)
    const inRoom = () => !!(J.room && G(() => HOST.collab.code, '') === J.room);
    switch (s.do) {
      case 'room': {
        if (onMain()) throw new Error('main site: no bench room');
        if (B.room) roomDrop('a group room');
        await relay();
        const avoid = (G(() => HOST.collab.bench.codes(), []) || []).filter(c => ROOMRE.test(c)).slice(0, 64), sec = num(s.sec, 180, 10, 300);
        const { a, ms } = await gArrive(J, 'room', { version: G(() => HOST.collab.format, ''), avoid }, sec);
        const mem = (Array.isArray(a.members) ? a.members : []).map(gRow);
        if (a.state !== 'done') throw fail('group room: ' + red(String(a.why || 'failed')).slice(0, 240), { ms, members: mem });
        const code = a.code;
        if (!ROOMRE.test(code || '') || !a.bench) throw fail('the relay handed no bench room', { ms, members: mem });
        if (avoid.includes(code)) throw fail('the relay handed a code this device holds', { ms, members: mem });
        B.room = J.room = code;
        // (v330's hand lines, sampled from here to the job's end: each sync point with look reads its window)
        if (!J.gHL) { G(() => HOST.collab.handLog('on')); J.gHL = setInterval(() => G(() => HOST.collab.handLog('on')), 1000); }
        return out({ n: a.n, ms, wait: a.ms, members: mem });
      }
      case 'sync': {
        const sec = num(s.sec, 60, 1, 300), look = s.look === true;
        if (look && HOST.session) await frames(2, J).catch(e => { if (e instanceof Stop) throw e; });
        const me = look ? gLook(J) : null, lookT = now();
        const { a, ms } = await gArrive(J, 'sync', { name: s.name, look: me }, sec, lookT);
        const mem = Array.isArray(a.members) ? a.members : [], rows = mem.map(gRow);
        if (a.state !== 'done') throw fail('sync ' + s40(s.name) + ': ' + red(String(a.why || 'failed')).slice(0, 240), { name: s40(s.name), ms, members: rows });
        const actor = mem.find(m => m.role === 'act'), mine = mem.find(m => m.hs === B.hs);
        if (actor && actor.look && gIdOk(actor.look.movedId)) J.gItem = actor.look.movedId;   // (the item the actor moved, its id as the studio has it: each member's next look reads it)
        const o = { name: s40(s.name), n: a.n, ms, wait: a.ms, at: mine ? mine.ms : null, members: rows };
        if (!look) return out(o);
        const H = G(() => HOST.collab.handLog(), null);
        Object.assign(o, { look: me, hands: H ? { sent: H.sent, drawn: H.drawn } : null });
        const c = gCheck(Array.isArray(s.want) ? s.want : [], me, mine, actor, mem, num(s.tol, 0.5, 0.05, 10));
        Object.assign(o, c);
        if (c.diff.length) throw fail('sync ' + s40(s.name) + ': ' + c.diff.join('; ').slice(0, 260), o);
        return out(o);
      }
      case 'same': {
        if (!inRoom()) throw fail('not in this job\'s bench room', { state: roomState(J) });
        if (s.off) {
          if (!G(() => HOST.collab.sameRelease(), false)) throw fail('Everyone into one story was not released (none held, or developer mode is off)', {});
          return out({ off: true });
        }
        if (!G(() => HOST.stories().some(m => m.key === s.story), false)) throw fail('no such story on this headset: ' + s40(s.story), {});
        if (!G(() => HOST.collab.sameSet(s.story), false)) throw fail('Everyone into one story was refused (developer mode is needed)', {});
        await until(() => { const v = G(() => HOST.collab.same(), null); return !!(v && v.story === s.story); }, 10000, 'the room did not take Everyone into one story', J);
        const v = G(() => HOST.collab.same(), null) || {};
        return out({ story: s40(s.story), st: s40(v.st) });
      }
      case 'pick': {
        if (!inRoom()) throw fail('not in this job\'s bench room', { state: roomState(J) });
        const L = G(() => HOST.collab.live(), null);
        if (!L || L.kind !== 'all') throw fail('this headset is at no All stories circle', { st: s40(L && L.id) });
        if (!G(() => HOST.collab.allPickAt(L.id, s.story), false)) throw fail('the pick was refused at the All stories circle' + (G(() => HOST.collab.same(), null) ? ' (Everyone into one story holds it: group same off first)' : ''), { st: s40(L.id) });
        // (a relay scene for the studio's circle: its state names the scene and holds no item, so every device there opens it
        // fresh, as a circle made for a scene does: e4_files.js openScene)
        if (s.story === 'studio' && s.scene) G(() => HOST.collab.publish([['st.' + L.id + '.x', { scene: s.scene }]]));
        return out({ story: s40(s.story), st: s40(L.id), scene: s.scene ? s40(s.scene) : '' });
      }
      default: throw new Error('not a group step: ' + s40(s.do));
    }
  }
  // the peer: the room's second member, this page's own plain socket, never a member of shared.js; what it heard, in memory
  const PR = { ws: null, code: '', id: '', at: 0, welcomeMs: null, members: [], keys: new Map(), pres: null, presAt: 0, errors: [], closes: [], wrote: new Set(), acks: new Map(), cid: 0, ping: 0, open: false, crowd: null, crowdEnd: null, crowdCid: null };
  function peerClose() {
    const w = PR.ws;
    PR.ws = null; PR.open = false; clearInterval(PR.ping); PR.ping = 0;
    for (const f of PR.acks.values()) f(null);
    PR.acks.clear();
    if (w) try { w.onopen = w.onmessage = w.onerror = w.onclose = null; w.close(1000); } catch (e) { /* gone */ }
  }
  function peerOpen(code) {
    peerClose();
    const R = B.relay;
    if (!R || !R.base) throw new Error('no relay');
    if (onMain()) throw new Error('main site: no bench room');
    Object.assign(PR, { code, id: 'bench-' + B.hs, at: now(), welcomeMs: null, members: [], keys: new Map(), pres: null, presAt: 0, errors: [], closes: [], wrote: new Set(), open: false, crowd: null, crowdEnd: null });
    let ws = null;
    // (the password as shared.js sends it, read from the relay this page knows; an exception's text is never recorded: it
    // could hold the address)
    try { HOST.quietly(() => { ws = new WebSocket(R.base.replace(/^http/, 'ws') + '/api/ws?room=' + code + '&id=' + PR.id + '&proto=1&bench=1' + (R.token ? '&token=' + encodeURIComponent(R.token) : '')); }); } catch (e) { ws = null; }
    if (!ws) throw new Error('the peer\'s socket could not be opened');
    PR.ws = ws;
    const mine = () => PR.ws === ws;
    HOST.quietly(() => {
      ws.onopen = () => { if (!mine()) return; PR.open = true; try { ws.send(JSON.stringify({ t: 'hello', name: 'Bench', kind: 'desktop', here: false, version: G(() => HOST.collab.format, ''), proto: 1 })); } catch (e) { /* closed */ } };
      ws.onmessage = ev => { if (mine()) peerIn(ev.data); };
      ws.onerror = () => { if (mine()) PR.errors.push('socket'); };
      ws.onclose = ev => { if (!mine()) return; PR.closes.push(+ev.code || 0); PR.ws = null; PR.open = false; clearInterval(PR.ping); for (const f of PR.acks.values()) f(null); PR.acks.clear(); };
    });
    PR.ping = setInterval(() => { try { if (PR.ws === ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'ping', c: Date.now() })); } catch (e) { /* closed */ } }, 5000);
  }
  function peerIn(d) {
    if (typeof d !== 'string') return;
    let m = null;
    try { m = JSON.parse(d); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    const ack = (cid, v) => { if (cid != null && PR.acks.has(cid)) { const f = PR.acks.get(cid); PR.acks.delete(cid); f(v); } };
    if (m.t === 'welcome') { PR.welcomeMs = Math.round(now() - PR.at); PR.members = Array.isArray(m.members) ? m.members : []; PR.keys = new Map(Object.entries(m.keys && typeof m.keys === 'object' ? m.keys : {}).map(([k, e]) => [k, e && e.v])); }
    else if (m.t === 'members') PR.members = Array.isArray(m.members) ? m.members : [];
    else if (m.t === 'set') { for (const p of Array.isArray(m.batch) ? m.batch : []) if (Array.isArray(p)) { if (p[1] === null) PR.keys.delete(p[0]); else PR.keys.set(p[0], p[1]); } ack(m.cid, { seq: +m.seq || 0 }); }
    else if (m.t === 'fx') { if (m.k === 'p.' + G(() => HOST.collab.id, '') && m.v && typeof m.v === 'object') { PR.pres = m.v; PR.presAt = now(); } }
    // (v296, SPEC 33: the relay's answer to a crowd message, or a crowd that ended by itself (its life, the room): kept with
    // its stretch's figures; a refusal with no cid while a crowd waits (an older relay: unknown t) answers that wait)
    else if (m.t === 'crowd') { const o = { on: !!m.on, n: +m.n || 0, why: s40(m.why || ''), stats: m.stats && typeof m.stats === 'object' ? m.stats : null }; if (m.cid != null && PR.acks.has(m.cid)) ack(m.cid, o); else if (!o.on) PR.crowdEnd = o; PR.crowd = o.on ? o : null; }
    else if (m.t === 'error') { const c = s40(m.code || 'error'); PR.errors.push(c); if (m.cid == null && PR.crowdCid != null) ack(PR.crowdCid, { err: c }); else ack(m.cid, { err: c }); }   // (the code only: never its text)
  }
  function peerSet(pairs, J) {
    if (!PR.ws || !PR.open || PR.ws.readyState !== 1) throw new Error('the peer is not in the room');
    const cid = 'b' + (++PR.cid), p = new Promise(res => PR.acks.set(cid, res));
    PR.ws.send(JSON.stringify({ t: 'set', batch: pairs, cid }));
    return race(p, 10000, J).then(a => { if (!a) throw new Error('the peer\'s socket closed before its write was taken'); if (a.err) throw new Error('the relay refused the peer\'s write: ' + a.err); return a.seq; });
  }
  const peerWelcome = J => until(() => PR.welcomeMs != null, 15000, 'the peer was not welcomed in the bench room' + (PR.closes.length ? ' (closed ' + PR.closes.join(', ') + ')' : ''), J);
  const ridMake = () => { const a = 'abcdefghijkmnopqrstuvwxyz0123456789', r = new Uint8Array(10); crypto.getRandomValues(r); return [...r].map(b => a[b % a.length]).join(''); };
  async function peerStep(s, J) {
    const out = o => Object.assign({ do: s.do }, o);
    J.roomed = true;
    if (J.pa0 === undefined) J.pa0 = handlesNow();   // (v295: the device's saved anchors as the job's room steps begin)
    switch (s.do) {
      case 'make': {
        if (onMain()) throw new Error('main site: no bench room');
        if (B.room) roomDrop('a second peer make');
        await relay();
        const avoid = (G(() => HOST.collab.bench.codes(), []) || []).filter(c => ROOMRE.test(c)).slice(0, 64);
        const a = await call('/api/bench/rooms', { body: { hs: B.hs, version: G(() => HOST.collab.format, ''), avoid }, ms: 15000 });
        const code = a && a.j && a.j.code;
        if (!a || a.status !== 201 || !ROOMRE.test(code || '') || !a.j.bench) throw new Error('the relay made no bench room (' + (a ? a.status : 0) + (a && a.j && a.j.error ? ': ' + s40(a.j.error) : '') + ')');
        if (avoid.includes(code)) throw new Error('the relay handed a code this device holds');
        B.room = J.room = code;
        peerOpen(code);
        await peerWelcome(J);
        let rid = false;
        if (!PR.keys.has('rid')) { await peerSet([['rid', ridMake()]], J); rid = true; }
        return out({ status: a.status, code, id: PR.id, welcomeMs: PR.welcomeMs, members: PR.members.length, rid });
      }
      case 'again': {
        const code = J.room;
        if (!code || code !== B.room) throw new Error('no bench room kept from the job before (room keep, then reload)');
        peerOpen(code);
        await peerWelcome(J);
        const hid = G(() => HOST.collab.id, '');
        return out({ code, welcomeMs: PR.welcomeMs, members: PR.members.length, present: PR.members.some(x => x && x.id === hid) });
      }
      case 'at': {
        const sec = num(s.sec, 10, 1, 60);
        menuShut();
        await until(() => PR.pres && Array.isArray(PR.pres.head) && PR.pres.head.length >= 7 && now() - PR.presAt < 2000, sec * 1000, 'no presence with a head from the headset in ' + sec + ' s', J);
        const p = PR.pres, h = p.head, f = new THREE.Vector3(0, 0, -1).applyQuaternion(new THREE.Quaternion(+h[3] || 0, +h[4] || 0, +h[5] || 0, +h[6] || 1));
        const x = Math.round(+h[0] * 1000) / 1000, z = Math.round(+h[2] * 1000) / 1000, yaw = Math.round(Math.atan2(-f.x, -f.z) * 1000) / 1000;
        const v = s.story === 'all' ? { story: 'all', kind: 'all', sync: false, arc: false, x, z, yaw, ask: 'walk' } : { story: s.story, x, z, yaw, ask: 'walk' };
        const pairs = [['st.' + s.id, v]];
        if (s.story !== 'all') pairs.push(['st.' + s.id + '.play', { mode: 'story', t: 0, playing: false, at: 0 }]);
        const seq = await peerSet(pairs, J);
        PR.wrote.add(s.id);
        menuShut();
        return out({ head: [x, r2(+h[1]), z], age: Math.round(now() - PR.presAt), al: s40(p.al), st: s40(p.st), wrote: { id: s.id, story: s.story, x, z }, seq });
      }
      case 'move': {
        const k = 'st.' + s.id, v = PR.keys.get(k), d = num(s.dist, 3, -10, 10) || 3;
        if (!v || typeof v !== 'object') throw new Error('no circle ' + s40(s.id) + ' in the room');
        const to = Object.assign({}, v, { x: Math.round((+v.x + d) * 1000) / 1000 });
        const seq = await peerSet([[k, to]], J);
        PR.wrote.add(s.id);
        return out({ id: s.id, from: [+v.x, +v.z], to: [to.x, +to.z], seq });
      }
      case 'clear': {
        const ids = [...PR.wrote];
        if (ids.length) await peerSet(ids.flatMap(id => [['st.' + id, null], ['st.' + id + '.play', null]]), J);
        PR.wrote.clear();
        return out({ removed: ids });
      }
      case 'crowd': {
        // (v296, SPEC 33.2) the relay's crowd in this job's bench room: n people round the headset's head as it is now (the
        // presence the peer hears, as peer at reads it), at its circle (the page's live one) or at three others; then the wait for this
        // page's members list to hold them all (not for their drawing: the next measure catches the first bodies coming)
        if (!J.room || !PR.ws || !PR.open || PR.ws.readyState !== 1) throw new Error('the peer is not in this job\'s bench room (peer make first)');
        const sec = num(s.sec, 15, 1, 60), n = Math.max(0, Math.min(64, Math.round(+s.n || 0))), t0 = now();
        menuShut();
        let x = 0, z = 0, yaw = 0, st = '', stHeard = '', age = null;
        if (n) {
          await until(() => PR.pres && Array.isArray(PR.pres.head) && PR.pres.head.length >= 7 && now() - PR.presAt < 2000, sec * 1000, 'no presence with a head from the headset in ' + sec + ' s', J);
          const p = PR.pres, h = p.head, f = new THREE.Vector3(0, 0, -1).applyQuaternion(new THREE.Quaternion(+h[3] || 0, +h[4] || 0, +h[5] || 0, +h[6] || 1));
          x = Math.round(+h[0] * 1000) / 1000; z = Math.round(+h[2] * 1000) / 1000; yaw = Math.round(Math.atan2(-f.x, -f.z) * 1000) / 1000;
          // (the circle: this page's live one, what it draws its people against (a presence's st can lag a switch just made, as
          // the crowd test's second job found: its people then stood at the circle before, none drawn); else the one heard)
          const L = G(() => HOST.collab.live(), null), heard = typeof p.st === 'string' && /^[\w-]{0,32}$/.test(p.st) ? p.st : '';
          st = L && typeof L.id === 'string' && /^[\w-]{1,32}$/.test(L.id) ? L.id : heard; stHeard = heard; age = Math.round(now() - PR.presAt);
        }
        const msg = { t: 'crowd', n, life: num(s.life, 600, 10, 600), at: [x, z], yaw, st, mine: num(s.mine, 1, 0, 1), walk: num(s.walk, 0.3, 0, 1), here: num(s.here, 0, 0, 1),
          layout: s.layout === 'ring' ? 'ring' : 'front', seed: Number.isInteger(s.seed) ? s.seed : 1 };
        // (a crowd that ended by itself before this step: said in its out, and its last stretch's figures taken as this
        // step's, as an answer's would be)
        const endedBefore = PR.crowdEnd && !PR.crowd ? PR.crowdEnd : null;
        const cid = msg.cid = 'c' + (++PR.cid), p = new Promise(res => PR.acks.set(cid, res));
        PR.crowdCid = cid; PR.crowdEnd = null;
        try {
          PR.ws.send(JSON.stringify(msg));
          const a = await race(p, 10000, J);
          if (!a) throw new Error('the peer\'s socket closed before the relay answered the crowd');
          if (a.err) throw new Error('the relay refused the crowd: ' + a.err + (a.err === 'bad' ? ' (a relay before v296 knows no crowd)' : ''));
          const crowdIn = () => G(() => HOST.collab.members.filter(x => x && /^crowd-\d+$/.test(x.id)).length, -1);
          await until(() => crowdIn() === n, sec * 1000, 'this page\'s members list did not hold the crowd of ' + n + ' in ' + sec + ' s (it holds ' + crowdIn() + ')', J);
          return out({ n, layout: msg.layout, mine: msg.mine, walk: msg.walk, here: msg.here, seed: msg.seed, at: [x, z], yaw, st: s40(st), stHeard: s40(stHeard), age, members: G(() => HOST.collab.members.length, 0), crowd: crowdIn(), ms: Math.round(now() - t0), stats: a.stats || (endedBefore && endedBefore.stats) || null, ended: endedBefore ? endedBefore.why : null });
        } finally { if (PR.crowdCid === cid) PR.crowdCid = null; PR.acks.delete(cid); }
      }
      case 'seen': {
        const look = () => {
          const hid = G(() => HOST.collab.id, ''), p = PR.pres;
          return { members: PR.members.map(x => ({ id: s40(x && x.id), kind: s40(x && x.kind), here: !!(x && x.here) })), present: PR.members.some(x => x && x.id === hid),
            last: p ? { st: s40(p.st), al: s40(p.al), sp: !!p.sp, age: Math.round(now() - PR.presAt) } : null, errors: PR.errors.slice(-10), closes: PR.closes.slice(-10) };
        };
        const W = s.want || null, diffOf = o => {
          const d = [];
          if (W && W.present !== undefined && o.present !== W.present) d.push('present: wanted ' + W.present + ', saw ' + o.present);
          if (W && W.st !== undefined && (o.last ? o.last.st : '') !== W.st) d.push('st: wanted ' + JSON.stringify(W.st) + ', saw ' + JSON.stringify(o.last ? o.last.st : ''));
          return d;
        };
        let o = look(), t0 = now();
        while (W && diffOf(o).length && now() - t0 < 3000) { await sleep(200); o = look(); }
        o.diff = diffOf(o);
        if (o.diff.length) throw Object.assign(new Error('peer seen: ' + o.diff.join('; ')), { out: out(o) });
        return out(o);
      }
      default: throw new Error('not a peer step: ' + s40(s.do));
    }
  }

  // ------------------------------------------------------------------ #benchEnter: Enter AR or VR within the press --
  function enter(ev) {
    const P = B.press;
    P.n++; P.trusted = !!(ev && ev.isTrusted); P.at = Date.now(); P.err = '';
    P.joined = G(() => HOST.collab.joined, false); P.welcomed = G(() => HOST.collab.welcomed, false);   // (R1: a room joined again by itself before the press)
    const mode = B.want === 'vr' ? 'immersive-vr' : 'immersive-ar', t0 = Date.now();
    if (!navigator.xr) { P.err = 'this browser has no WebXR'; bump(); return; }
    const b = document.getElementById(B.want === 'vr' ? 'btnVR' : 'btnAR');
    if (b) b.click(); else { P.err = 'no Enter ' + B.want.toUpperCase() + ' button on this page'; bump(); return; }
    // (the session request's refusal, as HOST.xr.request saw it: index.html)
    let k = 0;
    const iv = setInterval(() => {
      const e = G(() => HOST.xr.reqErr(), null);
      if (e && e.at >= t0 && e.mode === mode) { P.err = e.msg; clearInterval(iv); bump(); }
      else if (HOST.session || ++k > 100) { clearInterval(iv); bump(); }
    }, 100);
    bump();
  }

  // ------------------------------------------------------------------ what shows --
  // one line (the bar on a page; shared.js draws it in the headset, 26 degrees under the gaze, changed only between steps)
  function line() {
    if (!B.on) return '';
    const o = ovSay(), d = B.deaf ? ' [deaf ' + B.deaf + ': asked afresh after hearing nothing, at ' + B.deafAt + ']' : '';
    return (o ? line0() + ' (' + o + ')' : line0()) + d;
  }
  function line0() {
    if (B.phase === 'held') return 'Bench mode is on but waiting: ' + B.why + '. Switch off: menu, Debug.';
    if (B.phase === 'busy' && B.job) return 'Bench: ' + (B.job.label || 'a job') + ', step ' + (Math.max(0, B.job.i) + 1) + ' of ' + B.job.of + ' (' + (B.job.cmd || '...') + '). Switch off: menu, Debug.';
    if (B.phase === 'lost') return 'Bench: the relay does not answer; trying again.';
    if (B.phase === 'enter') return 'Bench mode is on (' + B.hs + '): waiting for the headset view. Switch off: menu, Debug, Bench mode.';
    if (emptySay()) return 'Bench mode is on (' + B.hs + '): idle: ' + emptySay() + '; the cloud may run tests here. Switch off: menu, Debug, Bench mode.';
    if (B.phase === 'idle' && kept()) return 'Bench mode is on (' + B.hs + '): idle: ' + KEPT + '; the cloud may run tests here. Switch off: menu, Debug, Bench mode.';
    return 'Bench mode is on (' + B.hs + '): the cloud may run tests here. Switch off: menu, Debug, Bench mode.';
  }
  const UI = { bar: null, card: null, sig: -1 };
  function build() {
    if (UI.bar) return;
    HOST.quietly(() => {
      const st = document.createElement('style');
      st.textContent = `#benchBar { position: fixed; left: 0; right: 0; top: 0; z-index: 60; display: flex; align-items: center; gap: 10px; padding: 6px 16px; min-height: 30px; box-sizing: border-box; background: #4a2a00; color: #ffe2b0; font: 13px/1.3 B612, system-ui, sans-serif; border-bottom: 2px solid #ffb43b; }
#benchBar span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
#benchBar button, #benchCard button { font: inherit; border-radius: 6px; border: 1px solid #ffb43b; background: #10223a; color: #fff; padding: 4px 12px; cursor: pointer; }
#benchCard { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 60; width: min(420px, calc(100vw - 32px)); box-sizing: border-box; padding: 14px 16px; border-radius: 12px; background: rgba(8,15,28,0.95); border: 2px solid #ffb43b; color: #e8eefc; font: 14px/1.4 B612, system-ui, sans-serif; text-align: center; }
#benchCard p { margin: 0 0 10px; }
#benchCard #benchEnter { font-size: 18px; padding: 10px 22px; background: #ffb43b; color: #10223a; font-weight: bold; }`;
      document.head.appendChild(st);
      const bar = UI.bar = document.createElement('div');
      bar.id = 'benchBar'; bar.hidden = true; bar.setAttribute('role', 'status');
      bar.innerHTML = '<span></span><button id="benchOff" type="button">Switch off</button>';
      bar.querySelector('#benchOff').addEventListener('click', () => set(false, 'bench mode was switched off'));
      const card = UI.card = document.createElement('div');
      card.id = 'benchCard'; card.hidden = true;
      card.innerHTML = '<p>Bench mode is waiting for the headset view</p><button id="benchEnter" type="button">Enter AR</button>';
      card.querySelector('#benchEnter').addEventListener('click', ev => enter(ev));
      document.body.appendChild(bar); document.body.appendChild(card);
    });
  }
  function paint() {
    if (!B.on && !UI.bar) return;
    build();
    if (UI.sig === B.sig) return;
    UI.sig = B.sig;
    UI.bar.hidden = !B.on;
    UI.bar.querySelector('span').textContent = line();
    UI.card.hidden = !(B.on && B.phase === 'enter' && !HOST.session);
    UI.card.querySelector('#benchEnter').textContent = B.want === 'vr' ? 'Enter VR' : 'Enter AR';
  }
  // ------------------------------------------------------------------ the screen kept on (SPEC 26.5) --
  // A phone running page jobs: while bench mode is on in no session and the page is visible, a screen wake lock (asked again
  // as the page comes back into view: the browser lets it go when hidden), let go when bench mode goes off or a session
  // begins. The report says wake: 'held', 'refused: <why>' or 'none'. A refusal is asked again only as the page comes back
  const WK = { lock: null, state: 'none', asking: false, tried: false };
  async function wake() {
    const want = !!(B.on && bars() && !HOST.session && document.visibilityState === 'visible');
    if (!want) {
      WK.tried = false;
      if (WK.lock) { const l = WK.lock; WK.lock = null; try { await l.release(); } catch (e) { /* gone already */ } }
      if (WK.state !== 'none') { WK.state = 'none'; bump(); }
      return;
    }
    if (WK.lock || WK.asking || WK.tried) return;
    WK.tried = true;
    const L = G(() => navigator.wakeLock, null);
    if (!L || typeof L.request !== 'function') { WK.state = 'refused: this browser has no screen wake lock'; bump(); return; }
    WK.asking = true;
    try {
      const l = await L.request('screen');
      if (!(B.on && bars() && !HOST.session)) { try { await l.release(); } catch (e) { /* gone already */ } return; }
      WK.lock = l; WK.state = 'held';
      HOST.quietly(() => { if (l && typeof l.addEventListener === 'function') l.addEventListener('release', () => { if (WK.lock === l) { WK.lock = null; WK.state = 'none'; WK.tried = false; } }); });
    } catch (e) { WK.state = 'refused: ' + String(e && e.message || e).slice(0, 120); } finally { WK.asking = false; bump(); }
  }
  try { HOST.quietly(() => document.addEventListener('visibilitychange', () => { WK.tried = false; wake(); })); } catch (e) { /* none */ }

  // ------------------------------------------------------------------ an idle page emptied (SPEC 48) --
  // In a headset session, T.empty after the page's last job ended (or after the session began, or the story on show changed,
  // with no job since), what a job left open (SPEC 48.1: not what a wearer opened while no job ran: handTick) (a story, the studio) is closed by the shell's own way back to its Stories screen with no
  // story (HOST.home.toBare, the room home step's: the story's dispose, its listeners removed), the session kept, and nothing
  // of that screen drawn (HOST.home.empty). Never while a job runs or its result is posted, with bench mode off or held
  // (heldWhy, the performance run), in any shared room or with a bench room or its marker, while the shell loads; never on a
  // page with no session (a relay that does not answer, lost, still empties). No job, no setting, hold or wake changed: the
  // page's ordinary report says it (why, empty), and the next job runs as ever (an open first)
  const emptyFor = () => { const sec = Math.round(T.empty / 1000); return sec % 60 ? sec + ' s' : sec / 60 + ' min'; };
  // (SPEC 48.1) what is on show, read each second with what the bench reads anyway: the story (or studio) on show, and on the
  // emptied page whether its cards are still hidden. Not the home's cards over a story (hosted): a story brings them up by
  // itself too (a new wearer, the session's start), so they are no sign of a hand; a card picked there changes the story
  const showSig = () => {
    const k = HOST.curKey || (HOST.cur ? '?' : '');
    return k + (B.empty && !k && G(() => HOST.home.mode, '') === 'bare' && G(() => !!HOST.home.state().empty, false) ? '|e' : '');
  };
  // A change of it in a session while no job runs or posts is a wearer's (a card of the Stories screen or the menu's, HOST.go, a story ending
  // into the next, the emptied page's cards brought back by the trigger): from then on nothing is emptied until a job has run
  // and ended. While a job runs, and as it ends, B.seen is let go: the first look after it is taken as the job left it, and
  // so is the first look in a session (what the page came up with, or had before the headset view began). A look while the
  // shell loads waits for the load (the story a wearer chose is seen once it is on); a swap of the same story is no change
  function handTick(s) {
    if (B.job || B.ending) { B.seen = null; if (B.hand) { B.hand = false; bump(); } return; }
    if (!s) { B.seen = null; return; }
    if (HOST.busy) return;
    const sig = showSig();
    if (B.seen === null || sig === B.seen) { B.seen = sig; return; }
    B.seen = sig;
    if (B.empty && !HOST.curKey && !HOST.cur) B.empty = null;   // (the emptied page's cards back: not emptied any more)
    if (!B.hand) { B.hand = true; console.info('Bench: ' + (HOST.curKey ? HOST.curKey + ' opened' : 'the Stories screen brought up') + ' by hand: nothing is closed until the next job.'); }
    bump();
  }
  function emptyTick() {
    const s = HOST.session || null, cur = HOST.cur || null;
    handTick(s);
    if (!s) { B.empty = null; B.emptySes = null; return; }
    if (B.empty && (HOST.curKey || cur)) B.empty = null;   // (a story opened since: not empty any more)
    // (the count starts afresh with another session or story, and with every second that may not empty: a job, bench mode
    // off, a hold, a room, nothing open, a time of 0)
    const may = T.empty > 0 && B.on && !B.job && !B.ending && !B.hand && !!(HOST.curKey || cur) && (B.phase === 'idle' || B.phase === 'lost') && !HOST.busy && !heldWhy(true) &&
      !G(() => !!(HOST.collab.code || HOST.collab.joined), false) && !B.room && !markGet() && !(B.reloading > now()) && !G(() => HOST.perfRun.on(), false);
    if (!may || s !== B.emptySes || cur !== B.emptyCur) { B.emptySes = s; B.emptyCur = cur; B.emptyFrom = now(); return; }
    if (now() - B.emptyFrom >= T.empty) emptyNow();
  }
  function emptyNow() {
    const was = HOST.curKey || '', after = emptyFor();
    let ok = false;
    let cards = 'shown';
    try {
      ok = !!(HOST.home && typeof HOST.home.toBare === 'function' && HOST.home.toBare());
      // (and nothing of the Stories screen drawn, nor the stars, before its first frame: HOST.home.empty, a shell of 18 December
      // 2026 on; an older one keeps its cards up)
      if (ok && typeof HOST.home.empty === 'function' && HOST.home.empty(true)) cards = 'hidden';
    } catch (e) { B.emptyErr = String(e && e.message || e).slice(0, 120); }
    B.emptyFrom = now(); B.emptyCur = HOST.cur || null;   // (a refusal is tried again T.empty on)
    if (!ok || HOST.cur || HOST.curKey) { if (!B.emptyErr) B.emptyErr = 'the shell did not close ' + (was || 'the story') + ' (HOST.home.toBare refused)'; console.warn('Bench: not emptied: ' + B.emptyErr); bump(); return; }
    B.empty = { at: Date.now(), was: s40(was), after, cards }; B.emptyErr = ''; B.seen = showSig();   // (the emptied page as the bench left it: a trigger the next second is a change)
    console.info('Bench: ' + (was || 'the page') + ' closed after ' + after + ' without a job: the headset stays in its session with nothing drawn.');
    if (B.phase === 'idle') phaseSet('idle');
    hello();
  }

  // (a second's tick: twelve hours, developer mode, the session's start and end; a timer, as a headset's page frames stop)
  let lastXr = '';
  setInterval(() => {
    wake();
    if (B.on && (Date.now() > B.until || !devOn())) { set(false, !devOn() ? 'developer mode was switched off' : 'twelve hours passed'); return; }
    watchdog();
    // (R1: a bench room kept for a next job that never came, past its marker's time, or with bench mode no longer on: gone;
    // a marker no job of this page wrote: gone)
    if (!B.job && B.reloading < now()) {
      if (B.room && (!B.mark || Date.now() > B.mark.until || !bars())) roomDrop('the bench room\'s time ran out');
      else if (!B.room && markGet()) put('benchRoom', null);
    }
    if (B.on) { roomOut('a shared room was joined while bench mode was on'); if (B.phase !== 'held' && B.why !== leftSay()) phaseSet(B.phase); }
    if (B.on && xrNow() !== lastXr) { lastXr = xrNow(); if (!B.job && B.phase !== 'held') phaseSet(phaseNow()); bump(); }
    if (!HOST.session && B.rays) { B.rays.err = 'the headset view ended'; raysEnd(); }
    emptyTick();   // (after the line above, which says the emptied why again, or takes it away as a story opens)
  }, 1000);

  // ------------------------------------------------------------------ the boot --
  // #bench=on|off (with #dev=on before it), benchxr=ar|vr, benchplan=<name>|none; or bench mode kept from before a reload
  function boot(hp) {
    if (hp && hp.has('benchxr')) { const v = hp.get('benchxr') === 'vr' ? 'vr' : 'ar'; B.want = v; put('benchXr', v); }
    if (hp && hp.has('benchplan')) { const v = hp.get('benchplan'); if (v === 'none' || KEYRE.test(v)) { B.plan = v; put('benchPlan', v); } }
    if (hp && hp.has('bench')) set(hp.get('bench') !== 'off', 'bench mode was switched off');
    else {
      const k = getJ('benchOn');
      if (k && +k.until > Date.now()) { if (devOn() && set(true)) { B.until = +k.until; put('benchOn', JSON.stringify({ until: B.until })); } }
      else if (k) put('benchOn', null);
    }
    HOST.benchSoon = false;   // (index.html's word until this boot: shared.js joins no room by itself meanwhile, v239)
    roomOut('bench mode was switched on');   // (a room the address named, not joined: said)
  }
  // (the perfrun module's recorder: its error catching is installed as it loads)
  if (HOST.mods) HOST.mods.load('perfRun');

  return {
    boot, set, probe, pre, post, line,
    on: () => B.on,
    // (SPEC 23.2) a story's switch: the job's value while bench mode is on and a job or its ab step set it, else dflt (the
    // shipped behaviour); a Map lookup, cheap every frame
    ab: (name, dflt) => (B.on && AB.size && AB.has(name) ? AB.get(name) : dflt),
    // (v239) shared.js asks: while true, no room is joined by itself (rejoin, by place, the room an address names)
    bars,
    // the shell's holds while a job runs (index.html): no slideshow stop, no Repeat, no live swap or reload; sound quiet
    // unless the job says sound
    hold: () => !!(B.job || B.ending), hush: () => !!(B.job && !B.job.sound),
    // (R1, SPEC 32.3) the one bench room a job made, let past the bars while bench mode is on (shared.js's benchBars asks);
    // roomHold: a bench room or its marker live (index.html holds a new shell's reload meanwhile)
    allows: code => allows(String(code || '').toUpperCase()), roomHold: () => !!B.room || !!markGet() || B.reloading > now(),
    // (v241) the studio's dry run: while a job runs in it, nothing is saved to the relay or stored on the device (SPEC 19)
    dry: () => !!B.dry && HOST.curKey === 'studio',
    // fixed for the adb helper (SPEC 9.1)
    state: () => ({ on: B.on, phase: B.phase, why: B.why, hs: B.hs, xr: xrNow(), want: B.want, job: B.job ? { id: B.job.id, step: B.job.i, of: B.job.of } : null, press: Object.assign({}, B.press), auto: B.auto ? Object.assign({}, B.auto) : null, long: B.long ? Object.assign({}, B.long) : null, rel: G(() => 'networks-v' + HOST.shell.n, ''), url: location.origin + location.pathname, now: Date.now(), deaf: B.deaf,
      empty: B.empty && emptied() ? Object.assign({}, B.empty) : null, kept: kept() }),
    sig: () => B.sig + ':' + B.phase,
    // (HO, SPEC 5.5: the report's depth as it would be sent now, for tests)
    depth: () => depthNow(),
    settings: () => Object.keys(SET),
    // (tests: shorter waits)
    // (SPEC 48: empty 0 too, never emptied, for the page's life)
    test(o) { if (o && typeof o === 'object') { for (const k of Object.keys(T)) if (o[k] > 0) T[k] = +o[k]; if (o.empty === 0) T.empty = 0; if ('host' in o) TH = MAIN.includes(String(o.host)) ? String(o.host) : ''; } return Object.assign({ host: TH }, T); },
    // (auto: cut as the automatic plans are, at most AUTO_OPENS opens a job too)
    split: (steps, auto) => splitPics(Array.isArray(steps) ? steps : [], auto ? AUTO_OPENS : 0).map(p => p.length),
    // (tests: the stories a plan's others are put in for here, null while the package index is not read whole; the cloud's
    // are tools/stories.mjs's listedKeys, and tools/bench/test.mjs holds the two equal)
    stories: () => storyKeys(),
  };
});
