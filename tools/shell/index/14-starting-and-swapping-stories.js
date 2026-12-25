// failed: the story on show failed while it was built (startFailed): the controllers and the place stay those before it
HOST.teardown = function (failed) {
  const r = this.renderer;
  this.audio.drop();
  this.built = null;
  if (this.live) this.live.detach();   // (its headset panel leaves the old scene before it is disposed)
  if (this.cur) {
    // (a story still building never took the headset: the controllers and the place from the story before stay; a hook the
    // story has not: none)
    if (this.loading.ran && !failed) {
      try { this.inputs = typeof this.cur.inputs === 'function' ? this.cur.inputs() : []; } catch (e) { this.inputs = []; this.storyFault('inputs', e); }
      try { this.xrPose = typeof this.cur.xrPose === 'function' ? this.cur.xrPose() : null; } catch (e) { this.xrPose = null; this.storyFault('xrPose', e); }
    }
    if (this.collab) this.collab.detach(); // the shared room's overlay leaves the old scene before it is disposed
    if (this.occlusion && this.occlusion.detach) this.occlusion.detach();   // (so does real-world occlusion's, and the story's own choice of it goes)
    if (this.extras) this.extras.detach();   // (and the extras': hung in the next story's scene, a spaceship flying on)
    if (this.takes && this.takes.detach) this.takes.detach();   // (and the takes' figures: hung in the next story's scene, v304)
    if (this.flight) this.flight.detach();   // (and the VR goggles': taken off, their view out of the scene before it is disposed; flight.js)
    // (v270: and the shell's own Stories screen hosted in its frame, HOST.home: the cards off its rig, kept for the next story)
    if (this.home && this.home.api >= 2 && typeof this.home.detach === 'function') try { this.home.detach(); } catch (e) { console.warn(e); }
    if (typeof this.cur.dispose === 'function') try { this.cur.dispose(); } catch (e) { console.warn(e); }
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
  if (c && typeof c.scene === 'function') { try { const s = c.scene(); if (s) return s; } catch (e) { this.storyFault('collab.scene', e); } }
  return !this.cur && this.home && this.home.mode === 'bare' ? this.home.scene || null : null;
};
HOST.meta = function (key) { return this.list.find(s => s.key === key) || (self.STORY_EXTRA || []).find(s => s && s.key === key) || (this.packages && this.packages.get(key)); };
// (MR row 13) a page that is not a story, as the shell and shared.js read it: its STORY_EXTRA entry's room (stories/list.js),
// checked once and frozen, the defaults filled (an entry without one, an older list.js: a plain page that no room treats
// specially); null for a story. A Map, built again only when HOST.live brings a new list (hidingOthers asks every frame).
// docs/agents/shell.md, "Pages that are not stories: the contract"; tools/shell/test-pages.mjs runs the block between
// the two marks below in a sandbox (keep them)
// <host-page>
{
  const D = Object.freeze({ lock: 'room', hide: false, pick: false, many: false, scenes: false, title: '', present: '' });
  let P = null;   // { of: the STORY_EXTRA read, map: key -> its room }
  const pages = () => {
    const L = self.STORY_EXTRA || [];
    if (P && P.of === L) return P.map;
    const M = new Map();
    for (const m of Array.isArray(L) ? L : []) {
      if (!m || typeof m.key !== 'string' || !m.key || M.has(m.key)) continue;
      const r = m.room && typeof m.room === 'object' ? m.room : {}, o = {};
      for (const k of Object.keys(D)) o[k] = typeof r[k] === typeof D[k] ? r[k] : D[k];
      if (!['room', 'own'].includes(o.lock)) o.lock = D.lock;
      M.set(m.key, Object.freeze(o));
    }
    P = { of: L, map: M };
    return M;
  };
  HOST.page = key => pages().get(key) || null;
  HOST.pages = () => [...pages().keys()];
}
// </host-page>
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
  if (!this.run(meta, keepHash, place)) return;   // (its factory threw: the Stories screen stays open, startFailed)
  this.closePicker();
  this.next();
};
// (the declared hook, the modularity review's row 7) info and openStories, as the engine's storyReturn part declares them
// (tools/engine/SPEC.md), for a story object without them, read through its peek with the strings the shell ran before
// they were declared: v: 0. building, read once a frame by automatic quality, peeks GL and PRIME until each gives an
// object and keeps it (a peek that threw, and a GL not made yet, read again next time; a story without PRIME is kept as
// one without it: a story's names never come later), so an older story costs no peek a frame once it is made
function legacyInfo(cur) {
  const pk = src => cur.peek(src), K = {};
  const kept = (k, src, keepNone) => { if (!(k in K)) { let v; try { v = pk(src); } catch (e) { return null; }
    v = v && typeof v === 'object' ? v : null; if (!v && !keepNone) return null; K[k] = v; } return K[k]; };
  cur.info = {
    v: 0,
    chapters: () => pk('CH'),
    end: () => pk('T_END'),
    chapterEnds: () => pk('CH.map(c => narrT(c.b))'),
    camera: () => pk('GL.camera'),
    building: () => { const g = kept('gl', 'typeof GL !== \'undefined\' ? GL : null'), p = kept('pr', 'typeof PRIME !== \'undefined\' ? PRIME : null', true);
      return !!((g && g.jobPend === true) || (p && Array.isArray(p.q) && p.q.length)); },
    inXR: () => !!pk('XR.on'),
    stories: () => !!pk('XR.stories'),
    inStory: () => !!pk('XR.inStory'),
  };
  cur.openStories = inStory => !!pk('{ const k = typeof xrHomeOK !== \'function\' || xrHomeOK(); XR.stories = k; XR.inStory = !k || ' + !!inStory + '; } XR.stories');
  return cur;
}
// (the second modularity review's row 2, plan row MR2) A story's hook that threw where the shell or shared.js calls it
// (state(), apply(), view(), place(), panels(), caption(), info's reads ...): the catch keeps its own fallback, and this says
// it once for each story and hook, a warning on the console with the error and a line in the room's log (window.__collabLog,
// 'story hook failed', through shared.js's link), so a hook that throws every frame is neither a flood nor nothing. The
// record starts again as a story runs (HOST.run); at most 64 a story. A throw with no story on show is not a story's (a read
// of HOST.cur while it is null), and one while the story is still built is its parts not ready yet (storyLoading): neither
// says anything, and a hook that still throws once it is built says so then. Callers call only a hook the story has (a
// page whose object has no info says nothing). Never throws
const HOST_FAULTS = new Set();
const faultLine = e => String((e && e.message) || e || 'an error').split('\n')[0].slice(0, 200);
const shellLog = (ev, o) => { const L = HOST.shellLink; if (L && typeof L.log === 'function') try { L.log(ev, o); } catch (e) { /* never in the way */ } };
HOST.storyFault = function (hook, e) {
  try {
    if (!HOST.cur || storyLoading()) return;
    const key = HOST.curKey || '', k = key + ' ' + hook;
    if (HOST_FAULTS.has(k) || HOST_FAULTS.size >= 64) return;
    HOST_FAULTS.add(k);
    console.warn(`The ${key} story's ${hook} threw (said once while it runs):`, e);
    shellLog('story hook failed', { key, hook, e: faultLine(e) });
  } catch (e2) { /* never in the way */ }
};
// (MR2 row 2, its fix round) The story that runs (HOST.run) watched while it is built: LW.cur, its object, LW.meta, LW.file
// its file's address (as the browser names it in an error and a stack: packages/<key>/main.js, or stories/<key>.js, the
// sourceURL HOST.load gives the program). Still built while its load is not whole (HOST.loading.whole: its last step
// reported, or its frame loop given for a story that reports no steps)
const LW = { cur: null, meta: null, file: '', err: null, n: 0, t: 0 };
const storyFile = meta => new URL(meta.pkg ? meta.base + 'main.js' : 'stories/' + meta.key + '.js', location.href).href;
const inFile = (s, f) => !!f && (s.includes(f + '?') || s.includes(f + ':') || s === f);
const storyLoading = () => !!LW.cur && LW.cur === HOST.cur && !HOST.loading.whole();
// A story that fails after its factory returned, while it is still built: its load steps and xrAdopt run from the engine's
// own timer (setTimeout(init, 40)), after HOST.run has returned and busy is clear, so nothing of HOST.run catches them. Two
// ways, each only for the story on show while it is built, and never while another start is under way (that one takes its
// place):
// - an error nothing caught (the window's error event) thrown in the story's own file, or with that file in its stack (a
//   step that called three.js with something wrong): errors of anything else (PeerJS, the relay, the extras, the shell)
//   never end a story. It ends the story only if its load then stalls: no step reported for 1.5 s (LATE_MS; a step never
//   runs long, and a load that goes on after the throw, a listener of the story's that threw meanwhile, is left alone)
// - the engine's own catch of a step that builds the scene (loadStep's scene steps: buildScene, a set's build, sceneJoin),
//   which says WebGL is missing (#nogl shown) and stops: where a renderer was made, WebGL works, so it is the story's scene
//   that threw (the console has its error): it ends the story at once, the WebGL line taken down. Without a renderer
//   (WebGL truly off) the line stays, as before
// Either ends as a factory that threw does (startFailed, late): the story disposed, the Stories screen with the reason.
const LATE_MS = 1500;
function lateCheck(force) {
  clearTimeout(LW.t); LW.t = 0;
  const c = LW.cur, e = LW.err;
  if (!c || c !== HOST.cur || !e) { LW.err = null; return; }
  if (!force && (HOST.loading.stepped !== LW.n || HOST.loading.whole())) { LW.err = null; return; }   // (its load went on)
  if (HOST.busy) { LW.t = setTimeout(() => lateCheck(true), LATE_MS); return; }   // (another start under way: asked again after it)
  LW.err = null;
  startFailed(HOST, LW.meta, e, [], true);
}
{
  const q = HOST.quiet;
  HOST.quiet = true;   // (the shell's own, never a story's: HOST_REC)
  try {
    window.addEventListener('error', ev => {
      try {
        if (!storyLoading() || LW.err) return;
        const e = ev.error, st = e && typeof e.stack === 'string' ? e.stack : '';
        if (!inFile(String(ev.filename || ''), LW.file) && !inFile(st, LW.file)) return;
        LW.err = e instanceof Error ? e : new Error(String(ev.message || e || 'an error').replace(/^Uncaught (\w*Error: )?/, ''));
        LW.n = HOST.loading.stepped;
        LW.t = setTimeout(() => lateCheck(false), LATE_MS);
      } catch (e2) { /* never in the way */ }
    });
    const ng = document.getElementById('nogl');
    if (ng) new MutationObserver(() => {
      if (!ng.style.display || ng.style.display === 'none' || !HOST.renderer || !storyLoading()) return;
      ng.style.display = '';
      if (!LW.err) LW.err = new Error('its scene could not be built');   // (an error said before it, waiting: that one)
      lateCheck(true);
    }).observe(ng, { attributes: true, attributeFilter: ['style'] });
  } finally { HOST.quiet = q; }
}
// (MR2 row 2) A story's factory, run with the timers its own code sets meanwhile noted (setTimeout and setInterval, the
// window's own put back as it returns), so one that throws leaves none running behind it: every factory sets one, the
// engine's setTimeout(init, 40), before its last lines (an animation frame is not noted: three.js keeps the renderer's).
// Only the story's own: the caller, read from the stack (its second line), in the story's file (file); a timer the shell
// sets in a call the factory makes (HOST.go's deferred switch, a module's load) is the shell's and stays, and with no
// stack to read a timer is noted. A factory that kept the wrapped function (const later = setTimeout) calls the window's
// own through it once this returns, noting nothing (live). { cur }, or { err } for a throw or a factory that made no object
function factoryRun(fn, T, file) {
  const W = self, own = { setTimeout: W.setTimeout, setInterval: W.setInterval };
  let live = true;
  const mine = () => { const s = String(new Error().stack || '').split('\n').filter(l => /\S/.test(l) && !/^\s*Error\b/.test(l)); return !file || s.length < 3 || inFile(s[2], file); };
  for (const k of Object.keys(own)) W[k] = function () { const id = own[k].apply(W, arguments); if (live && mine()) T.push(id); return id; };
  try {
    const cur = fn();
    return cur && typeof cur === 'object' ? { cur } : { err: new Error(`its factory made no story (it returned ${cur === null ? 'null' : typeof cur})`) };
  } catch (e) { return { err: e || new Error('it threw ' + String(e)) }; } finally { live = false; Object.assign(W, own); }
}
// (MR2 row 2) A story whose factory threw as it started, or made no story (HOST.run): never the loading card left on with
// busy set (every later start refused until a reload, as until v395). What it set going goes as at a change of story: the
// timers its factory set, the listeners it added (HOST_REC), its page parts; no object of it becomes HOST.cur. late: a story
// that failed after its factory returned, while it was built (lateCheck): HOST.cur is it, disposed by the teardown (its own
// timers and its load stopped), the controllers and the place from before it kept. No story is on show then, and the
// Stories screen opens: on the page the start page's (HOST.bare.leave), the reason on the bar (HOST.live.note); in a
// headset the shell's own (HOST.home, bare) with the reason on its cards, or where that cannot open the session ends and
// the start page says why (HOST.bare.failed). The story's entry keeps the reason (meta.failed, the package's in
// HOST.packages too, until it starts), the room's log a line ('story failed to start', late: 1 for one that failed while it
// was built), the console the error with its stack. A story a shared room asked for meanwhile follows (HOST.queued); the
// next story starts as usual, and this one is fetched and run again when asked for
function startFailed(H, meta, e, T, late) {
  for (const id of T) clearTimeout(id);   // (clearTimeout clears an interval's id too)
  const line = faultLine(e), why0 = `The ${meta.title || meta.key} story could not start: ${line.replace(/\.$/, '')}`, why = why0 + '.';
  console.error(late ? `The ${meta.key} story failed while it was built:` : `The ${meta.key} story's factory threw as it started:`, e);
  shellLog('story failed to start', late ? { key: meta.key, e: line, late: 1 } : { key: meta.key, e: line });
  meta.failed = line;
  const pk = meta.pkg && H.packages && H.packages.get(meta.key);
  if (pk && pk !== meta) pk.failed = line;
  if (!late) H.cur = null;
  LW.cur = null; LW.err = null;
  H.teardown(true);   // (its listeners, its page parts, the loading scene in a headset; late, the story disposed; else cur is null, so no hook of it is called)
  delete H.factories[meta.key]; delete H.loaded[meta.key];
  H.busy = false;
  if (H.queued === meta.key) H.queued = '';   // (the same story asked for again meanwhile: not tried twice in a row)
  if (H.bare && H.bare.took) H.bare.took('');
  H.live.note(why);
  const s = H.session;
  let home = false;
  if (s && H.bare.useHome()) {
    H.curKey = '';
    if (!H.picking) H.openPicker();   // (no story: the page's Stories screen too, as at the start: HOST.home.toBare)
    home = H.home.enterBare(s, why);
    if (!home) H.curKey = meta.key;
  }
  if (!home) {
    if (s) H.bare.failed(meta, why0);   // (the session ends, the start page says why: its own full stop after it)
    if (!H.session) H.bare.leave(meta.key);   // (the start page with no story, its Stories screen open)
  }
  H.next();   // (a story a shared room asked for meanwhile follows, as after any start: HOST.queued)
}
// the story's factory runs (the old story torn down first); a place given goes back once the story is built. True when
// the story runs (one that fails later, while it is built, ends in startFailed too: lateCheck); false when its factory
// threw (startFailed)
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
  HOST_FAULTS.clear();   // (its hooks' faults said once again: HOST.storyFault)
  const T = [], file = storyFile(meta), made = factoryRun(() => this.factories[meta.key](this), T, file);
  if (made.err) { startFailed(this, meta, made.err, T); return false; }
  this.cur = made.cur;
  Object.assign(LW, { cur: this.cur, meta, file, err: null });   // (watched while it is built: lateCheck)
  for (const m of [meta, meta.pkg && this.packages && this.packages.get(meta.key)]) if (m && m.failed) delete m.failed;   // (it starts now)
  // (the declared hook, the modularity review's row 7) the one seam: a story whose object carries no info of its own (the
  // twelve older stories with their own copy, INFO_TODO in tools/packages/check.mjs, and only them: the studio declares its
  // own since MR row 13) is given it here, read through its peek. It goes, with legacyInfo, once INFO_TODO is empty. From
  // here on the shell reads a story only through HOST.cur.info and openStories
  if (this.cur && !this.cur.info && typeof this.cur.peek === 'function') legacyInfo(this.cur);
  if (this.cur && typeof this.cur.words === 'function') this.chrome(this.picking);   // (its name in the language it starts in: written above in story.json's)
  this.busy = false;
  // (v145: the code of a story is kept for the one on show and the last two; the others' factories go, and with them
  // everything their closures hold (the studio's is megabytes). HOST.fp stays, so a live update still knows a story was
  // loaded here and fetches it fresh when it is opened again)
  const rc = this.recent = [meta.key, ...(this.recent || []).filter(k => k !== meta.key)].slice(0, 3);
  for (const k of Object.keys(this.factories)) if (!rc.includes(k) && !(this.live && this.live.pinned && this.live.pinned(k))) { delete this.factories[k]; delete this.loaded[k]; }
  // (the first story Enter VR or AR asked for with no home, whose session ended while it loaded: it goes, the start page;
  // HOST.bare.took)
  if (this.bare && this.bare.took && this.bare.took(meta.key)) setTimeout(() => this.bare.leave(meta.key), 0);
  return true;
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
// play, pause, jumps and mode changes, and none happens here). A file that does not run keeps the story before it; one
// that runs but whose factory throws leaves no story on show and the Stories screen open (startFailed, MR2 row 2).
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
  if (!this.run(meta, true, place)) return false;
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
  return this.run(meta, true);   // (false: its factory threw, startFailed)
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
  try { P.state = c.state ? JSON.parse(JSON.stringify(c.state())) : null; } catch (e) { this.storyFault('collab.state', e); }
  try { P.view = c.view ? JSON.parse(JSON.stringify(c.view())) : null; } catch (e) { this.storyFault('collab.view', e); }
  // (a page whose object has no info, or not these three: as a story out of a headset, nothing said)
  const i = this.cur.info;
  if (i && ['inXR', 'stories', 'inStory'].every(k => typeof i[k] === 'function')) try { P.landing = !!(i.inXR() && i.stories()); P.inStory = !!i.inStory(); } catch (e) { this.storyFault('info.inXR/stories/inStory', e); }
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
  if (land && this.session && typeof this.cur.openStories === 'function') try { land = !!this.cur.openStories(P.inStory); } catch (e) { this.storyFault('openStories', e); }
  const st = this.collab && this.collab.live && this.collab.live();
  if (st && st.story === this.curKey) return;
  if (P.mode === 'explore') { A.t = P.t; if (A.mode !== 'explore') A.enterExplore(); } else A.enterStory(P.t);
  A.playing = P.mode === 'story' && P.playing && !this.picking && !land;
  if (P.state != null && c.apply) try { c.apply(P.state); } catch (e) { console.warn('The story did not take its explore state back:', e); }
  if (P.view != null && c.setView) try { c.setView(P.view); } catch (e) { this.storyFault('collab.setView', e); }
};
// from the headset menu: change story after the click that asked for it has finished
HOST.go = key => setTimeout(() => (HOST.menu.link(key) ? HOST.menu.go(key) : HOST.menu.is(key) ? HOST.menu.open(key) : HOST.start(key)), 0);   // (a card of HOST.menu: its screen, or the address it opens)
