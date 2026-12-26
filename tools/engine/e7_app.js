// Shared parts of the built stories' engine file e7_app.js: see tools/engine/parts.mjs. Edit a part here, then
// rebuild every story that uses it (node tools/engine/all.mjs); node tools/engine/parts.mjs lists who uses what.
//#part AUD
// ------------------------------------------------------------- narration --
// Optional voice-over: put an MP3 where the story's narrationFile() says (packages/<key>/audio/narration.mp3).
// Second 0 of the recording plays at second 0 of the story; the story clock
// follows the audio, so seeking, pausing and chapter jumps stay in sync.
// Without the file the story runs silently. The sound engine is the shell's
// (HOST.audio): one engine for the whole app, unlocked by the first tap or click
// and kept running across stories and headset sessions.
let AUD = null;
const AUD_HOOKS = {
  // a recording longer than the story stretches the timeline
  ready(d) {
    ARR.d = d; d = arrTl(d);   // (on the timeline: an arrangement's chapters may be longer or shorter)
    if (d + 1 <= T_END) return;
    T_END = d + 1;
    document.querySelectorAll('#track .tick, #track .name').forEach(el => {
      const c = C[el.dataset.k]; if (c) el.style.left = (100 * c.na / T_END).toFixed(2) + '%';
    });
    $('#track').setAttribute('aria-valuemax', Math.round(T_END)); lastTick = -1; arrTrack();
  },
  error() { xrMsg('The narration file could not be played. Export it as a standard MP3 and upload it again.'); },
};
//#part narrationFile
// the story's recording: its package's audio/narration.mp3 (pkgUrl), played only when the index lists it (hasNarration)
const narrationFile = () => pkgUrl('audio/narration.mp3');
//#part hasNarration
// whether the package has its recording (story.json's files, through the index: pkgMeta), which audioInit~2 reads
const hasNarration = () => { const m = pkgMeta(); return !!(m && m.files && m.files['audio/narration.mp3']); };
//#part audioInit
function audioInit() {
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); AUD.seeked(); audioSync(); return r; };
  }
}
//#part audioInit~2
// (audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it do nothing;
// the story declares hasNarration, as tools/engine/defaults/e7_app.js does: needs 321, PART_FLOOR)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go)
  }
}
//#part audioSync
// the narration plays while the story plays (at a slideshow stop, a voice may finish its chapter: slideSound)
// (an arrangement whose chapters are longer or shorter plays each line from its cue: arrSync)
function audioSync() { if (AUD) { const [w, t] = slideSound(); if (ARR.R) arrSync(w, t); else AUD.sync(w, t); } }
//#part audioFollow
// while it plays, the narration is the clock: the story follows it
function audioFollow() { if (AUD && !SLIDE.tail) APP.t = ARR.R ? arrFollow(APP.t) : AUD.follow(APP.t); }
//#part audioLabel
function audioLabel() { return AUD ? AUD.label() : ''; }
//#part audioToggle
function audioToggle() { HOST.audio.toggle(); }

//#part SLIDE
// ------------------------------------------------------------- slideshow --
// Slideshow (HOST.slides: on for this story, or for all): the story waits at the end of each chapter, all its text
// shown, until Next (or Play) goes on. The stop is a pause and a seek, Next a play, so in a shared room they reach
// the station's clock like a pause and a play by hand, at the same t on every device.
const SLIDE = { at: -1, go: -1, last: 0, lt: 0, lp: false, tail: null, from: 0 };
//#part slidesOn
const slidesOn = () => !!(HOST.slides && HOST.slides.on(XR_HERE));
//#part slideStop
// where chapter i waits: just before its text starts to fade out (0.65 s before its end in story time), on the
// recording's clock; the same on every device
const slideStop = i => narrT(CH[i].b - 0.7);
//#part slideVoice
// a chapter's last words can run on past that point (the airports' by up to 2.4 s): a story with a recording says
// where each chapter's voice ends in it (NARRATION_ENDS, seconds by chapter key), and the voice finishes there while
// the story waits (slideSound); a story without one pauses the narration with the clock
const slideVoice = i => (typeof NARRATION_ENDS === 'object' && +NARRATION_ENDS[CH[i].key]) || 0;
//#part slideStep
// every frame, once the clock has moved on from t0: crossing a stop while playing stops there, and a story paused just
// now, while playing up to 0.25 s before a stop (a room's pause lands that close), waits at it too (SLIDE.at, which
// shows Next); a clock put near a stop while paused (a scrub) stays where it was put, unless right on it. In a shared
// room the station's clock also moves a playing story on between frames (catching up): a step since the last frame
// no longer than the time that passed (and the room's 0.25 s drift) counts as playing on too; a jump does not
function slideStep(t0) {
  const was = SLIDE.at, now = performance.now(), st = HOST.collab && HOST.collab.live && HOST.collab.live();
  const from = st && st.story === XR_HERE && SLIDE.lp && APP.t >= SLIDE.last && APP.t - SLIDE.last < (now - SLIDE.lt) / 1000 + 0.35 ? SLIDE.last : t0;
  SLIDE.from = from;   // (the sound effects' cues cross by the same rule: sfxStep)
  SLIDE.at = -1;
  if (slidesOn() && APP.mode === 'story') {
    for (let i = 0; i < CH.length; i++) {
      if (ARR.sk && ARR.sk.has(i)) continue;   // (a chapter an arrangement skips has no stop)
      const s = slideStop(i);
      if (APP.playing && i !== SLIDE.go && from < s && APP.t >= s) { slideTail(i, APP.t); APP.playing = false; APP.seek(s); }
      else if (!APP.playing && SLIDE.lp && APP.t >= s - 0.25 && APP.t < s) slideTail(i, APP.t);
      else if (APP.playing || Math.abs(APP.t - s) > 0.002) continue;
      APP.t = s; SLIDE.at = i; break;
    }
    // gone on from a stop: it stays passed while the clock is near it (the narration may pull the clock back a hair)
    if (was >= 0 && APP.playing) SLIDE.go = was;
    else if (SLIDE.go >= 0 && Math.abs(APP.t - slideStop(SLIDE.go)) > 1) SLIDE.go = -1;
  } else SLIDE.go = -1;
  // a voice finishing its chapter: done once the story is back where the voice ended, or elsewhere
  const T = SLIDE.tail;
  if (T && (APP.mode !== 'story' || HOST.picking || APP.t < T.s - 0.01 || APP.t >= T.v)) SLIDE.tail = null;
  SLIDE.last = APP.t; SLIDE.lt = now; SLIDE.lp = APP.mode === 'story' && APP.playing;
}
//#part slideTail
// at the stop of chapter i the voice plays on from where the sound is (the story's clock, t, can lag it) to where the
// chapter's words end; a sound already past them stops there, and keeps quiet until the story is back there
function slideTail(i, t) {
  const p = AUD && AUD.pos ? arrTl(AUD.pos()) : null, e = slideVoice(i);
  // (only a sound that is with the story: right after a jump it still says where it was before)
  const near = p !== null && Math.abs(p - t) < 1.5;
  if (near) t = p;
  SLIDE.tail = e > t || near ? { s: slideStop(i), v: Math.max(e, t), t, at: performance.now() } : null;
}
//#part slideSound
// what the narration plays (audioSync): the story's clock while it plays; while a voice finishes its chapter, its own
// clock up to the chapter's voice end, then nothing until the story, gone on from the stop, is back there. So nothing
// is cut or said twice, and the story does not follow the voice meanwhile (audioFollow)
function slideSound() {
  const T = SLIDE.tail, v = T ? T.t + (performance.now() - T.at) / 1000 : 0;
  return T ? [APP.mode === 'story' && v < T.v, Math.min(v, T.v)] : [APP.mode === 'story' && APP.playing, APP.t];
}
//#part slideNext
function slideNext() { if (SLIDE.at >= 0) APP.togglePlay(); }
//#part slideToggle
function slideToggle() { if (HOST.slides) HOST.slides.set(XR_HERE, !slidesOn()); }
//#part slideSig
const slideSig = () => (HOST.slides ? HOST.slides.sig() : '') + SLIDE.at;
//#part slideDOM
// the page: Next while the story waits (index.html's row at the foot of the panel, brought into sight whole, the chapter's
// heading whole or out of sight; on a phone, beside Play in the bar instead) and the switch, in the story's language where
// its words have slides.on and slides.off (T gives a key it lacks back), else in English
function slideDOM() {
  const row = $('#slides');
  if (!row || !HOST.slides) return;
  const on = slidesOn(), k = on ? 'slides.on' : 'slides.off', w = typeof T === 'function' ? T(k) : k, s = SLIDE.at + '' + on + w, nb = $('#btnNext'), bar = $('#btnNextBar');
  if (row.dataset.s === s) return;
  row.dataset.s = s; row.hidden = false;
  nb.hidden = SLIDE.at < 0;
  if (bar) bar.hidden = SLIDE.at < 0;
  const b = $('#btnSlides');
  b.textContent = w === k ? 'Slideshow: ' + (on ? 'on' : 'off') : w; b.setAttribute('aria-pressed', on ? 'true' : 'false');
  if (SLIDE.at < 0 || !nb.offsetParent) return;
  const p = $('#panel'), r = p.getBoundingClientRect(), over = row.getBoundingClientRect().bottom - (r.bottom - parseFloat(getComputedStyle(p).paddingBottom));
  const h = $('#story .ch.on h1, #story .ch.on h2'), q = h && h.getBoundingClientRect(), edge = r.top + p.clientTop + over;
  if (over > 0) p.scrollTo({ top: p.scrollTop + over + (q && q.top < edge && q.bottom > edge ? q.bottom - edge + 4 : 0), behavior: 'smooth' });
}

//#part SFXQ
// ---------------------------------------------------------- sound effects --
// Sounds inside the story (the shell's HOST.sfx, sfx.js; phase 2). Cues are set beside the keys in buildStory, in story
// time (sfxCue), and play as the clock crosses them while the story plays, by the slideshow's crossing rule
// (SLIDE.from): the same cues at the same moment on every device at a station, none on a jump, a scrub, a slideshow
// stop's seek or a late joiner's start. A span (sfxHold) keeps a continuous sound while the clock is inside it and
// playing. Explore and headset actions call sfxAct (explore mode only) or sfxPlay where the story already handles them.
// A sound comes from a place (a set's anchor, sfxPos): in a headset through an HRTF panner, on a screen panned by where
// it shows. An older shell (no HOST.sfx, or a sound it does not know) plays nothing. Never in collab.state(): each
// device plays its own. SFXQ.log keeps what was asked for (also when nothing can play: before a tap), for the tests
const SFXQ = { cues: [], spans: [], hi: -1, t: 0, n: 0, log: [], quiet: 0 };   // quiet: a room's state being applied (silent)
//#part sfxCue
const sfxCue = (t, name, set, at, o) => { SFXQ.cues.push({ t, n: Math.max(0.05, narrT(t)), name, set, at, o: o || {} }); };
//#part sfxHold
const sfxHold = (t0, t1, name, set, at, o) => { SFXQ.spans.push({ id: XR_HERE + '.' + SFXQ.spans.length, t0, t1, n0: narrT(t0), n1: narrT(t1), name, set, at, o: o || {} }); };
//#part sfxN
const sfxN = () => SFXQ.n + (HOST.sfx && HOST.sfx.count ? HOST.sfx.count() : 0);
//#part _sfv
const _sfv = new THREE.Vector3();
//#part sfxWhere
// where a sound comes from: [x, y, z] in the scene's (the reference space's) coordinates and, on a screen, a pan
function sfxWhere(set, at) {
  if (set === 'world') { if (!at) return {}; if (Array.isArray(at)) _sfv.fromArray(at); else _sfv.copy(at); }   // a point already in the scene's coordinates (a ray's hit)
  else if (!sfxPos(set, at, _sfv)) return {};
  const o = { at: [_sfv.x, _sfv.y, _sfv.z] };
  if (!(XR.on && GL.renderer.xr.isPresenting)) { _sfv.project(GL.camera); o.pan = clamp(_sfv.x, -1, 1) * 0.6 * (_sfv.z > 1 ? -1 : 1); }
  return o;
}
//#part sfxPlay
function sfxPlay(name, set, at, o) {
  SFXQ.n++;
  if (name !== 'hover') { SFXQ.log.push([name, Math.round(APP.t * 100) / 100, APP.mode]); if (SFXQ.log.length > 64) SFXQ.log.shift(); }
  if (!HOST.sfx || !HOST.sfx.play) return null;
  try { return HOST.sfx.play(name, Object.assign(sfxWhere(set, at), o)); } catch (e) { return null; }
}
//#part sfxHidden
// nothing of the story sounds while it is hidden: behind a Stories screen (page or headset), or a headset away from its station
const sfxHidden = () => !!(HOST.picking || XR.stories || xrAway());
//#part sfxAct
// an explore action's sound (a pick, a result, a knockout): only in explore mode (a room's state applied while the story
// plays is silent)
const sfxAct = (name, set, at, o) => (APP.mode === 'explore' && !SFXQ.quiet && !sfxHidden() ? sfxPlay(name, set, at, o) : null);
//#part sfxStep
// every frame, right after slideStep (`was`: the story was playing as the frame began): the cues crossed since the
// slideshow's `from` (at most 1.5 s back: the narration's clock can leap ahead as it starts after a jump, and its cues
// then play a moment late, not a burst of old ones; never twice: the narration or a room's clock may pull the clock back
// a hair, SFXQ.hi, forgotten once the clock is put back further), the spans the clock is in, and the live parts
// (sfxLive, where a story has them)
function sfxStep(was, dt) {
  const t = APP.t, from = SLIDE.from, quiet = APP.mode !== 'story' || sfxHidden();
  if (from < SFXQ.t - 0.5 || t < SFXQ.hi - 0.5) SFXQ.hi = -1;   // back to earlier: Replay, Repeat, a jump back
  if (was && !quiet && t > from) {
    const hi = SFXQ.hi;
    for (const c of SFXQ.cues) if (c.n > from && c.n <= t && c.n > hi && t - c.n < 1.5) { SFXQ.hi = Math.max(SFXQ.hi, c.n); sfxPlay(c.name, c.set, c.at, c.o); }
  }
  if (APP.playing && !quiet && HOST.sfx && HOST.sfx.drone) {
    for (const s of SFXQ.spans) if (t >= s.n0 && t < s.n1) { try { HOST.sfx.drone(s.id, s.name, Object.assign(sfxWhere(s.set, s.at), s.o)); } catch (e) { /* an older shell */ } }
  }
  if (typeof sfxLive === 'function' && !sfxHidden()) sfxLive(dt);
  SFXQ.t = t;
}
//#part sfxPos
// a sound's place (sound effects): a set's anchor (a name, a function, or [x, y, z] in its frame) in the scene's
// coordinates; no set: GL.world's origin. Sets may hang under a life-size holder: each group's own world matrix.
// (7 December 2026) A name that is none of the set's anchors is its point(name) where the set has one, as label reads it
// (a globe's place 'lat_lon', an airport by its code)
function sfxPos(set, at, out) {
  const s = set && GL.sets[set];
  if (!s) out.set(0, 0, 0).applyMatrix4(GL.world.matrixWorld);
  else { if (typeof at === 'string' && s.point && !(s.anchors && Object.prototype.hasOwnProperty.call(s.anchors, at))) at = s.point(at) || at; const p = anchorOf(set, at); out.set(p[0], p[1], p[2]).applyMatrix4(s.group.matrixWorld); }
  return isFinite(out.x + out.y + out.z);
}

//#part lastNow
let lastNow = 0;
//#part EXV
const EXV = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0];   // explore's view for applyCamera: orbit.cur, then FIT's eased shift
//#part applyTheme
// (a story with the film's page card, PAGECARD, has its own darkness behind the picture in both of the shell's looks)
function applyTheme() {
  if (!GL.renderer) return;
  if (XR.on && !XR.clear) GL.renderer.setClearColor(0x000000, 0); // passthrough AR shows the room
  else GL.renderer.setClearColor(typeof PAGECARD === 'object' ? PAGECARD.back : new THREE.Color(css('--scene') || '#040912'), 1);
}
//#part LOAD
// The story builds in steps, each a task of its own (LOAD): the scene, then each set (built, then its shaders compiled
// a slice at a time: warm), what joins the sets, the story, explore mode and the panels. Between the steps the page
// shows how far it is and a headset draws the shell's loading scene (HOST.progress); the next step runs from a timer,
// not an animation frame (the window's frames stop in a headset). A step that returns true runs again. The shared-room
// hooks see the scene only once all of it is built (collab.scene). A failure while the scene is built says that WebGL
// is missing, as before.
const LOAD = { steps: [], i: 0, t: 0, gone: false, done: false, warm: null, seen: new Set(), ms: [] };
//#part init
// (a story may state loadMore(at, label, k), its own steps at two places, as LOAD.steps holds them ([label, what it does,
// true where a failure in it means no WebGL]), or nothing: 'set', straight after set k's programs are compiled, under that
// set's label; 'scenes', once the scenes are together and compiled, before the story is written. And the film's page card,
// PAGECARD, puts its look on the page with the headset's panels)
function init() {
  const S = LOAD.steps, n = SET_ORDER.length, more = (at, l, k) => { const q = typeof loadMore === 'function' && loadMore(at, l, k); if (q) S.push(...q); };
  S.push(['Setting up the scene', () => buildScene($('#gl')), true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)]); more('set', l, k); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)]);
  more('scenes', 'Putting the scenes together');
  S.push(['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); if (typeof PAGECARD === 'object') PAGECARD.look(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
//#part loadStep
// (short steps run on in one task, as each yield costs a frame; a step left half done, or 40 ms gone, yields)
function loadStep() {
  LOAD.t = 0;
  const t0 = performance.now();
  while (!LOAD.gone && LOAD.i < LOAD.steps.length) {
    const [label, fn, scene] = LOAD.steps[LOAD.i], t1 = performance.now();
    let more = false;
    try { more = fn() === true; } catch (err) {
      if (!scene) throw err;
      console.error(err);
      $('#nogl').style.display = 'grid';
      $('#loading').classList.add('gone');
      return;
    }
    LOAD.ms.push([label, Math.round(performance.now() - t1)]);
    if (!more) LOAD.i++;
    const n = LOAD.steps.length, next = LOAD.steps[LOAD.i];
    if (HOST.progress) HOST.progress(LOAD.i + (LOAD.warm ? LOAD.warm.i / LOAD.warm.list.length : 0), n, next ? next[0] : '');
    if (more || performance.now() - t0 > 40) break;
  }
  if (!LOAD.gone && LOAD.i < LOAD.steps.length) LOAD.t = setTimeout(loadStep, 0);
}
//#part warm
// shaders compiled now, so a set's first appearance does not stall the story: each material once (LOAD.seen), with
// the scene's lights as when it is drawn (renderer.compile on a stand-in scene that holds the lights and one object,
// not its children), until a slice has taken 50 ms; true while some are left. (S4's warm, 9 December 2026) An object's
// userData.alt, the other materials it draws with (protSet's hero surface while it fades: its dithered copy), compiled
// with it too, its own material put back at once: one no object held at the load was linked the first frame it drew
// (the zoom starter's one protein at 68.7 s)
function warm(root) {
  const t0 = performance.now();
  if (!LOAD.warm) {
    const list = [];
    root.traverse(o => {
      const id = o.material && [].concat(o.material).map(m => m.uuid).join() + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : '');
      if (id && !LOAD.seen.has(id)) { LOAD.seen.add(id); list.push(o); }
      const alt = o.material && o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [];   // (an array of materials only: a model's own extras may say alt)
      for (const m of alt) {
        if (!m || !m.isMaterial) continue;
        const ia = m.uuid + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : '');
        if (!LOAD.seen.has(ia)) { LOAD.seen.add(ia); list.push({ o, m }); }
      }
    });
    LOAD.warm = { list, i: 0, sc: new THREE.Scene() };
  }
  const W = LOAD.warm, lights = GL.scene.children.filter(o => o.isLight);
  try {
    while (W.i < W.list.length && performance.now() - t0 < 50) {
      const e = W.list[W.i++], o = e.isObject3D ? e : e.o;
      W.sc.children = lights.concat({ traverse: e.isObject3D ? f => f(o) : f => { const m0 = o.material; o.material = e.m; try { f(o); } finally { o.material = m0; } }, traverseVisible() {} });
      GL.renderer.compile(W.sc, GL.camera);
    }
  } catch (e) { W.i = W.list.length; /* compiled on first use instead */ }
  W.sc.children = [];
  if (W.i < W.list.length) return true;
  LOAD.warm = null;
  return false;
}
//#part frameLife
// (frame: nothing life size, low or on a floor)
const frameLife = () => false, frameLow = () => {}, frameFloor = () => {};
//#part pageIdle
// (v224) a page at rest draws nothing, as a headset away from its station does (xrIdle): a paused story, its frame
// once drawn (a set's look depends only on its params and the time), is not worked out or drawn again until something
// changes: the story's time, mode or play, the window's size, the page's classes, theme or clear colour (focus mode,
// the panels, the look), any input on the page (pointer, wheel, keys, a control), a load step, a set still building, a
// model still loading; and at least once a second (a file that came meanwhile). Sets on their way to the card (PRIME) go
// on in the quiet frames, off screen. The clock, the slideshow, the sound effects and the narration go on every frame;
// explore mode and a headset draw every frame, as before. After any change, input or build it draws on for 2 s of frame
// time (PAGE.hold, the sum of the drawn frames' dt, not the clock: a slow page's dt is capped at 0.1): some sets ease on
// the frame's dt (mutation's letters, qubits' cube, micro's crossfades) and settle only on drawn frames
const PAGE = { v: [], at: 0, wake: 1, on: false, hold: 0 };
const pageWake = () => { PAGE.wake = 1; };
const pageBusy = () => (typeof molWait === 'function' && molWait()) || !!GL.jobPend ||
  SET_ORDER.some(k => { const s = GL.sets[k]; return !!(s && s.idle && s.buildPend !== false && (s.buildPend = s.idle(0, 0) !== false)); });
function pageIdle(now, dt) {
  if (!PAGE.on) { PAGE.on = true; for (const e of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'keyup', 'input', 'change', 'resize', 'focus', 'touchstart']) window.addEventListener(e, pageWake, { capture: true, passive: true }); }
  const V = PAGE.v, b = document.body, h = document.documentElement, cc = GL.renderer.getClearColor(_pgc).getHex() + GL.renderer.getClearAlpha();
  const same = V[0] === APP.t && V[1] === APP.mode && V[2] === APP.playing && V[3] === window.innerWidth && V[4] === window.innerHeight &&
    V[5] === window.devicePixelRatio && V[6] === b.className && V[7] === h.className && V[8] === h.getAttribute('data-theme') && V[9] === cc;
  let busy = false;
  if (same && !PAGE.wake && APP.mode === 'story' && !APP.playing && LOAD.done && now - PAGE.at < 1000 && PAGE.hold <= 0 && !(busy = pageBusy())) {
    if (typeof PRIME !== 'undefined' && PRIME.q.length && typeof primeStep === 'function') primeStep(dt);   // (the quiet frames send the sets to the card meanwhile: off screen)
    if (navigator.xr && typeof xrPrep === 'function') xrPrep(1);   // (and the headset's keep-clear sample goes on: it returns at once when done)
    return true;
  }
  PAGE.hold = !same || PAGE.wake || busy ? 2 : PAGE.hold - dt;   // (also after a build ends: a fade on the clock, pet's shells; not the once-a-second frame alone, or it would never rest)
  V[0] = APP.t; V[1] = APP.mode; V[2] = APP.playing; V[3] = window.innerWidth; V[4] = window.innerHeight;
  V[5] = window.devicePixelRatio; V[6] = b.className; V[7] = h.className; V[8] = h.getAttribute('data-theme'); V[9] = cc;
  PAGE.at = now; PAGE.wake = 0;
  return false;
}
const _pgc = new THREE.Color();
//#part frame~2
function frame(now, xrFrame) {
  const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
  lastNow = now;
  const xr = XR.on && GL.renderer.xr.isPresenting;
  if (xr) xrBegin(xrFrame, dt);
  if (xrIdle(xr, dt)) return;   // (away from every station a second: only the rays, the quiet narration and the render)
  let S, tSet;
  const t0 = APP.t;
  const was = APP.mode === 'story' && APP.playing;   // (sound effects: the story was playing as the frame began)
  if (APP.mode === 'story' && APP.playing) {
    APP.t += dt;
    audioFollow();
    arrSkip();   // (an arrangement's skipped chapters: playing jumps over them)
  }
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  if (!xr && pageIdle(now, dt)) { window.__frames = (window.__frames || 0) + 1; return; }   // (a page at rest: nothing changed, nothing drawn)
  if (!xr) labelRead();   // (the panel's and the timeline's places, before the frame writes anything: placeLabels)
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts, storyOwn()); tSet = ts;   // (the frame's own object, filled again: M5)
    if (xr) xrPlace(storyCam(ts), dt); else { applyCamera(storyCam(ts)); keepCamera(S, ts); }
    updateStoryDOM(ts);
    updateTimeline(APP.t, APP.playing);
  } else {
    const pn = performance.now();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    orbitStep(xr ? pn : now);
    if (xr) xrPlace(orbit.cur, dt); else { applyCamera(orbit.cur); keepCamera(S, null); }
  }
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  GL.renderer.render(GL.scene, GL.camera);
  if (navigator.xr) xrPrep(xr ? 2 : 1);   // the headset's sample of the scene (keep clear), in slices
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}
//#part EXV~2
const EXV = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0];   // explore's view for applyCamera: orbit.cur, then FIT's and LOW's, eased
//#part frameLow
// (frame: a view too low for a phone held upright stands higher, LOW, eased as the views change)
const frameLow = (vn, ke) => { const lo = lowOf(X.scene, vn); EXV[10] += (lo[0] - EXV[10]) * ke; EXV[11] += (lo[1] - EXV[11]) * ke; };
//#part frame
// a frame of the story or of explore mode. The story's hooks: frameLife() (a life-size view, which stands neither further
// back nor shifted: the PET scanner's), frameLow(vn, ke) (more of explore's view eased: LOW, where the story has it) and
// frameFloor(S) (passthrough: the story's own floor hidden).
// And what a story may state, read with typeof where it is called (tools/engine/SPEC.md, "The openings in frame and init"):
// frameView(v, dt, xr), the view this frame is drawn from, given the story's camera or explore mode's orbit (never written);
// frameSets(at, S, t, dt, xr), its own work round the sets' update: 'before' it, 'after' it once every set is in its place
// (without one, a story with a way, const TRIP = wayPath(...), has its sets shown by it: TRIP.drive);
// frameDraw(S, t, dt, xr), the picture drawn its own way (a lens), true when it drew it: a headset is always drawn straight,
// whatever it says; and PAGECARD, the film's page card (the part pageCard), fitted once the page has its words
function frame(now, xrFrame) {
  const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
  lastNow = now;
  const xr = XR.on && GL.renderer.xr.isPresenting;
  if (xr) xrBegin(xrFrame, dt);
  if (xrIdle(xr, dt)) return;   // (away from every station a second: only the rays, the quiet narration and the render)
  let S, tSet;
  const t0 = APP.t;
  const was = APP.mode === 'story' && APP.playing;   // (sound effects: the story was playing as the frame began)
  if (APP.mode === 'story' && APP.playing) {
    APP.t += dt;
    audioFollow();
    arrSkip();   // (an arrangement's skipped chapters: playing jumps over them)
  }
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  if (!xr && pageIdle(now, dt)) { window.__frames = (window.__frames || 0) + 1; return; }   // (a page at rest: nothing changed, nothing drawn)
  if (!xr) labelRead();   // (the panel's and the timeline's places, before the frame writes anything: placeLabels)
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts, storyOwn()); tSet = ts;   // (the frame's own object, filled again: M5)
    const c = storyCam(ts);
    GL.nf = c[6];   // (before frameView, which may ask for narrowK)
    const v = typeof frameView === 'function' ? frameView(c, dt, xr) : c;
    if (xr) xrPlace(v, dt); else { applyCamera(v); keepCamera(S, ts); }
    updateStoryDOM(ts);
    updateTimeline(APP.t, APP.playing);
  } else {
    const pn = performance.now();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    // (a wide view stands further back on a phone held upright, and its target's shift clear of the side panel, FIT,
    // goes back where there is none: both eased as the views change)
    // (neither for a life-size view: the story's frameLife; and the story's own eased views: frameLow)
    const vn = viewCam(X.scene) || 'default', life = frameLife(), fs = life ? [0, 0, 0] : fitShift(X.scene, vn), ke = 1 - Math.exp(-dt * 3);
    GL.nf += ((life ? 1 : narrowOf(X.scene, vn)) - GL.nf) * ke;
    for (let i = 0; i < 3; i++) EXV[7 + i] += (fs[i] - EXV[7 + i]) * ke;
    frameLow(vn, ke);
    orbitStep(xr ? pn : now);
    const v = typeof frameView === 'function' ? frameView(orbit.cur, dt, xr) : orbit.cur;
    for (let i = 0; i < 6; i++) EXV[i] = v[i];
    if (xr) xrPlace(v, dt); else { applyCamera(EXV); keepCamera(S, null); }
  }
  if (typeof PAGECARD === 'object') PAGECARD.fit(ts, xr);
  frameFloor(S);   // (in passthrough the room's own floor, where the story has one of its own)
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  if (typeof frameSets === 'function') frameSets('before', S, tSet, dt, xr); else if (typeof TRIP === 'object' && typeof TRIP.drive === 'function') TRIP.drive(S);
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  if (typeof frameSets === 'function') frameSets('after', S, tSet, dt, xr);
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  if (!(typeof frameDraw === 'function' && frameDraw(S, tSet, dt, xr)) || xr) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}

//#part ARR
// ---------------------------------------------------------- arrangements --
// An arrangement (tools/engine/SPEC.md): plain data laid over the story's own timeline, retimed and rearranged, never
// code. arrModel() is the story's own timeline as data; arrApply(A) lays A over it by writing again, from a copy of the
// story's own taken the first time (arrSnap), what buildStory built: TR's keys, the camera's waypoints and the sets'
// turns (ST.wp, ST.yaw, ST.stand), the panel's points and their words (ST.items), the labels (ST.labels), the sound
// cues (SFXQ), CH, NARRATION_SYNC, NARRATION_ENDS and T_END. The rest of the engine reads those as ever, and
// arrApply(null) puts the story's own back exactly. Without an arrangement the frame's hooks (arrSkip, arrPlace) and the
// narration's (arrSync, arrFollow, arrTl) do nothing. Three clocks: story time; the timeline's (APP.t: the recording's,
// until an arrangement makes a chapter longer or shorter); and the recording's (ARR.R maps the timeline onto it).
const ARR = { o: null, A: null, built: false, pend: undefined, name: '', M: null, R: null, sk: null, pl: null, tx: [], seg: -1, d: 0, url: '', want: '', vk: 0, tk: false, dropped: [] };
const ARR_NUM = /\d+(?:[.,]\d+)*/g;
// a piecewise linear map through the points (xs, ys), at slope 1 beyond them
function arrPw(xs, ys, x) {
  const n = xs.length;
  if (x <= xs[0]) return ys[0] + (x - xs[0]);
  for (let i = 1; i < n; i++) if (x <= xs[i]) return xs[i] > xs[i - 1] ? ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]) : ys[i];
  return ys[n - 1] + (x - xs[n - 1]);
}
// story time, the story's own -> arranged (the chapters' lengths), and back
const arrM = s => (ARR.M ? arrPw(ARR.M[0], ARR.M[1], s) : s);
const arrUnM = s => (ARR.M ? arrPw(ARR.M[1], ARR.M[0], s) : s);
// narrT on a table W of [recording, story] pairs
function arrNarrT(W, o) {
  for (let i = 1; i < W.length; i++) if (o <= W[i][1]) { const [n0, o0] = W[i - 1], [n1, o1] = W[i]; return n0 + (n1 - n0) * (o - o0) / (o1 - o0); }
  return W[W.length - 1][0] + (o - W[W.length - 1][1]);
}
// an element's words as plain text: its text nodes (on the panel, none inside another of its points), a space between
// two in different elements that would otherwise run together ('<b>Nuclei</b>purple-blue': 'Nuclei purple-blue')
function arrText(el, own) {
  const nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.trim() && (!own || n.parentElement.closest('[data-at]') === el)) nodes.push(n);
  const parts = nodes.map(n => n.data), seps = nodes.map((n, i) => (i && n.parentNode !== nodes[i - 1].parentNode && !/\s$/.test(parts[i - 1]) && !/^\s/.test(parts[i]) ? ' ' : ''));
  return { el, nodes, parts, seps, text: parts.map((p, i) => seps[i] + p).join(''), xr: el.dataset ? el.dataset.xr : undefined, L: null, added: null };
}
// new words for it (null: its own back): only what changed is written, into the text node where the change starts, so
// the bold and the colours stay where they were
function arrSetText(T, s) {
  if (T.L) { T.L.w = 0; T.L.nar = undefined; if (typeof dropSprite === 'function') dropSprite(T.L); }   // (measured and drawn again)
  if (s === null) {
    T.nodes.forEach((n, i) => { n.data = T.parts[i]; });
    if (T.added) T.added.data = '';
    if (T.xr !== undefined) T.el.dataset.xr = T.xr;
    return;
  }
  if (T.xr !== undefined) delete T.el.dataset.xr;   // (the headset shows the new words too, not its own version of the old)
  if (!T.nodes.length) { if (!T.added) T.added = T.el.appendChild(document.createTextNode('')); T.added.data = s; return; }
  const old = T.text;
  let p = 0, q = 0;
  while (p < old.length && p < s.length && old[p] === s[p]) p++;
  while (q < old.length - p && q < s.length - p && old[old.length - 1 - q] === s[s.length - 1 - q]) q++;
  const e = old.length - q, mid = s.slice(p, s.length - q);
  let pos = 0, put = false;
  T.nodes.forEach((n, i) => {
    pos += T.seps[i].length;
    const a = pos, part = T.parts[i], b = (pos += part.length);
    let d = part.slice(0, clamp(p - a, 0, part.length));
    if (!put && b >= p) { d += mid; put = true; }
    n.data = d + part.slice(clamp(e - a, 0, part.length));
  });
}
const arrNums = s => s.match(ARR_NUM) || [];
// {1}, {2} ... in an arrangement's words: the story's own numbers, as it has them now
const arrFill = (s, own) => { const nums = arrNums(own); return s.replace(/\{(\d+)\}/g, (m, k) => (nums[k - 1] !== undefined ? nums[k - 1] : m)); };
// words compared with their numbers left out: the story's numbers come from its data and may change
const arrShape = s => String(s).replace(ARR_NUM, '#').replace(/\s+/g, ' ').trim();
function arrSnapItems(o) {
  o.items = ST.items.map(it => it.els.map(e => ({ at: e.at, out: e.out, end: e.out === it.ch.b - 0.05, T: arrText(e.el, true) })));
}
// the story's own, as buildStory made it, taken once (before anything is moved)
function arrSnap() {
  if (ARR.o) return ARR.o;
  const o = ARR.o = { sync: NARRATION_SYNC.map(p => p.slice()), ends: typeof NARRATION_ENDS === 'object' && NARRATION_ENDS ? Object.assign({}, NARRATION_ENDS) : null,
    ch: CH.map(c => [c.a, c.b]), stand: (ST.stand || []).map(s => s.slice()) };
  arrTimed(o);
  return o;
}
// its timed part: TR's keys, the waypoints and the sets' turns, the labels, the sound cues and spans, the panel's points
// (again after a copy's timeline as data is built in place of the story's own: tlApply, tools/engine/SPEC.md)
function arrTimed(o) {
  Object.assign(o, { tr: {}, wp: ST.wp.map(w => w[0]), yaw: [],
    labels: ST.labels.map(L => ({ t0: L.tIn, t1: L.tOut, T: Object.assign(arrText(L.el), { L }) })), cues: SFXQ.cues.map(c => c.t), spans: SFXQ.spans.map(s => [s.t0, s.t1]) });
  for (const n in TR) o.tr[n] = TR[n].map(k => k[0]);
  arrSnapItems(o);
  // each set's turn (buildCamera) starts with a waypoint, and moves with it
  let j = 0;
  for (const y of ST.yaw || []) {
    while (j < o.wp.length && o.wp[j] < y.t0) j++;
    o.yaw.push([y.t0, j < o.wp.length && o.wp[j] === y.t0 ? j++ : -1]);
  }
}
const arrShow = n => n.endsWith('_a') && !!GL.sets[n.slice(0, -2)];
const arrSetOf = n => (arrShow(n) ? n.slice(0, -2) : SET_ORDER.find(k => n in (GL.sets[k].params || {})) || null);
// the story's own timeline as data (tools/engine/SPEC.md, "The model"), or null before the story is built
function arrModel() {
  if (!ARR.built) return null;
  const o = arrSnap(), yaw = ST.yaw || [];
  const camLabel = i => { let k = ''; yaw.forEach((y, n) => { if (o.yaw[n][1] >= 0 && o.yaw[n][1] <= i) k = y.k; }); return k + (ST.wp[i].includes('spin') ? ' (turning)' : ''); };
  return { v: 1, key: XR_HERE, len: o.ch[o.ch.length - 1][1],
    chapters: CH.map((c, i) => ({ key: c.key, name: c.name, a: o.ch[i][0], b: o.ch[i][1] })),
    sync: o.sync.map(p => p.slice()),
    narration: typeof narrationFile === 'function' && !(typeof hasNarration === 'function' && !hasNarration()) ? narrationFile() : null,
    tracks: Object.keys(o.tr).map(n => ({ id: 'p:' + n, name: n, set: arrSetOf(n), kind: arrShow(n) ? 'show' : typeof STEP !== 'undefined' && STEP.has(n) ? 'step' : 'param',
      keys: o.tr[n].map((t, i) => ({ i, t, v: TR[n][i][1] })) })),
    camera: o.wp.map((t, i) => ({ i, t, label: camLabel(i) })),
    captions: ST.items.flatMap((it, ci) => it.els.map((e, i) => { const q = o.items[ci][i]; return { id: it.ch.key + ':' + i, ch: it.ch.key, i, at: q.at, text: q.T.text, tokens: arrNums(q.T.text) }; })),
    labels: o.labels.map((L, i) => ({ id: 'l' + i, t0: L.t0, t1: L.t1, text: L.T.text })),
    cues: o.cues.map((t, i) => ({ i, t, name: SFXQ.cues[i].name })),
    sets: SET_ORDER.map(k => ({ key: k, name: (typeof SCENES !== 'undefined' && (SCENES.find(s => s[0] === k) || [])[1]) || k })) };
}
// a run of times (a track's keys, the waypoints: [t, ...] each) with some moved, in order, each clamped between its
// neighbours
function arrMove(list, mv) {
  for (const i of Object.keys(mv).map(Number).sort((x, y) => x - y)) {
    const lo = i > 0 ? list[i - 1][0] : -Infinity, hi = i < list.length - 1 ? list[i + 1][0] : Infinity;
    list[i][0] = clamp(mv[i], lo, hi);
  }
}
const arrSyncOk = W => Array.isArray(W) && W.length >= 2 && W.every((p, i) => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && p[0] >= 0 && p[1] >= 0
  && (!i || (p[0] > W[i - 1][0] && p[1] > W[i - 1][1])));
// lay arrangement A over the story (null: back to its own); returns { dropped: [ids] }: the edits not applied, as
// '<field>:<id>' ('keys:p:atlas_a#3', 'captions:atlas:2', 'chapters:slide', 'place:hier', 'camera:4', 'cues:2', 'labels:l0'),
// 'sync', 'narration', or 'key' (another story's arrangement: nothing applied). name: the copy's, for its recording
// (HOST.arrange.url); at the load HOST.arrange.current gives it
function arrApply(A, name) {
  if (!ARR.built) { ARR.pend = A || null; if (name) ARR.name = name; return { dropped: [] }; }
  if (name) ARR.name = name;
  if (!A && !ARR.A) { ARR.dropped = []; return { dropped: [] }; }
  const o = arrSnap(), drop = [], s0 = arrUnM(storyT(APP.t)), t0 = APP.t;   // (where the story is, in its own time)
  // 1. the story's own
  CH.forEach((c, i) => { c.a = o.ch[i][0]; c.b = o.ch[i][1]; });
  for (const n in o.tr) o.tr[n].forEach((t, i) => { TR[n][i][0] = t; });
  ST.wp.forEach((w, i) => { w[0] = o.wp[i]; });
  (ST.stand || []).forEach((s, i) => { for (let k = 0; k < 4; k++) s[k] = o.stand[i][k]; });
  ST.items.forEach((it, ci) => it.els.forEach((e, i) => { const q = o.items[ci][i]; e.at = q.at; e.out = q.out; }));
  ST.labels.forEach((L, i) => { L.tIn = o.labels[i].t0; L.tOut = o.labels[i].t1; });
  SFXQ.cues.forEach((c, i) => { c.t = o.cues[i]; });
  SFXQ.spans.forEach((s, i) => { s.t0 = o.spans[i][0]; s.t1 = o.spans[i][1]; });
  for (const T of ARR.tx) arrSetText(T, null);
  ARR.tx = []; ARR.M = ARR.R = ARR.sk = null; ARR.seg = -1;
  let sync = o.sync, want = '', place = null;
  if (A && (typeof A !== 'object' || (A.key && A.key !== XR_HERE))) { drop.push('key'); A = null; }
  // (a story whose timeline is data: a copy's own timeline built in place of the story's, or the story's back, and then
  // taken as the story's own for what follows; tlApply, tools/engine/SPEC.md, "The timeline as data")
  if (typeof tlApply === 'function' && tlApply(A ? A.timeline : undefined, drop)) arrTimed(o);
  if (A) {
    const num = v => typeof v === 'number' && Number.isFinite(v), same = (v, t) => num(v) && Math.abs(v - t) < 1e-3;
    const ent = x => (x && typeof x === 'object' && !Array.isArray(x) ? Object.entries(x) : []), ok = e => !!e && typeof e === 'object';
    // 2. keyframes, waypoints, cues, the panel's points and the labels moved or rewritten (story time); each names
    // what it changed from (was): one that no longer matches the story's own is dropped
    const mv = {};
    for (const [id, e] of ent(A.keys)) {
      const m = /^p:(.+)#(\d+)$/.exec(id), n = m && m[1], i = m ? +m[2] : -1;
      if (!n || !o.tr[n] || i >= o.tr[n].length || !ok(e) || !num(e.t) || !same(e.was, o.tr[n][i])) { drop.push('keys:' + id); continue; }
      (mv[n] = mv[n] || {})[i] = e.t;
    }
    for (const n in mv) arrMove(TR[n], mv[n]);
    const mc = {};
    for (const [i, e] of ent(A.camera)) {
      if (!/^\d+$/.test(i) || +i >= o.wp.length || !ok(e) || !num(e.t) || !same(e.was, o.wp[+i])) { drop.push('camera:' + i); continue; }
      mc[+i] = e.t;
    }
    arrMove(ST.wp, mc);
    for (const [i, e] of ent(A.cues)) {
      if (!/^\d+$/.test(i) || +i >= o.cues.length || !ok(e) || !num(e.t) || !same(e.was, o.cues[+i])) { drop.push('cues:' + i); continue; }
      SFXQ.cues[+i].t = Math.max(0, e.t);
    }
    for (const [id, e] of ent(A.captions)) {
      const m = /^(.+):(\d+)$/.exec(id), ci = m ? CH.findIndex(c => c.key === m[1]) : -1, q = ci >= 0 && o.items[ci] ? o.items[ci][+m[2]] : null;
      let bad = !q || !ok(e) || (e.text === undefined && e.at === undefined);
      if (!bad && e.text !== undefined) {
        if (typeof e.text === 'string' && typeof e.was === 'string' && arrShape(e.was) === arrShape(q.T.text)) { arrSetText(q.T, arrFill(e.text, q.T.text)); ARR.tx.push(q.T); }
        else bad = true;
      }
      if (!bad && e.at !== undefined) {
        // (its time stays in its chapter, before its own end)
        if (num(e.at) && same(e.wasAt, q.at)) ST.items[ci].els[+m[2]].at = clamp(e.at, o.ch[ci][0], Math.max(o.ch[ci][0], q.out - 0.1)); else bad = true;
      }
      if (bad) drop.push('captions:' + id);
    }
    for (const [id, e] of ent(A.labels)) {
      const m = /^l(\d+)$/.exec(id), L = m && o.labels[+m[1]];
      if (!L || !ok(e) || typeof e.text !== 'string' || typeof e.was !== 'string' || arrShape(e.was) !== arrShape(L.T.text)) { drop.push('labels:' + id); continue; }
      arrSetText(L.T, arrFill(e.text, L.T.text)); ARR.tx.push(L.T);
    }
    // 3, 4. chapters stretched or squeezed to a new length (story time), or skipped
    const lens = o.ch.map(([a, b]) => b - a), sk = new Set();
    const tidy = o.ch.every(([a, b], i) => b > a && (!i || a >= o.ch[i - 1][1] - 1e-9));
    let stretch = false;
    for (const [k, e] of ent(A.chapters)) {
      const i = CH.findIndex(c => c.key === k);
      if (i < 0 || !ok(e)) { drop.push('chapters:' + k); continue; }
      if (e.len !== undefined) {
        if (num(e.len) && e.len >= 0.1 && e.len <= 36000 && tidy) { if (Math.abs(e.len - lens[i]) > 1e-6) { lens[i] = e.len; stretch = true; } } else drop.push('chapters:' + k);
      }
      if (e.skip === true) sk.add(i);
    }
    ARR.sk = sk.size ? sk : null;
    // 5. the narration's timing replaced (story time, before the chapters' lengths), and its recording
    if (A.sync !== undefined) { if (arrSyncOk(A.sync)) sync = A.sync.map(p => [p[0], p[1]]); else drop.push('sync'); }
    if (A.narration !== undefined) {
      if (typeof A.narration === 'string' && A.narration && !/\.\.|^\/|\\|:/.test(A.narration) && HOST.arrange && HOST.arrange.url && ARR.name) want = A.narration;
      else drop.push('narration');
    }
    if (stretch) {
      // every time inside a chapter scaled with it and everything after it moved on (M, story time); on the timeline
      // each chapter's span of the recording scaled alike (Q), so it plays longer or shorter as the timeline shows
      const map = (bnd, len) => {
        const xs = [], ys = [];
        bnd.forEach(([a, b], i) => {
          if (!xs.length) { xs.push(a); ys.push(a); } else if (a > xs[xs.length - 1]) { ys.push(ys[ys.length - 1] + a - xs[xs.length - 1]); xs.push(a); }
          ys.push(ys[ys.length - 1] + len(i, a, b)); xs.push(b);
        });
        return [xs, ys];
      };
      ARR.M = map(o.ch, i => lens[i]);
      // (the narration's timing gets a point at each chapter's ends, so no line spans two chapters' scales)
      const base = sync.slice();
      for (const [a, b] of o.ch) for (const s of [a, b]) if (!base.some(p => Math.abs(p[1] - s) < 1e-9)) base.push([arrNarrT(sync, s), s]);
      base.sort((p, r) => p[1] - r[1]);
      const Q = map(o.ch.map(([a, b]) => [arrNarrT(base, a), arrNarrT(base, b)]), (i, a, b) => (b - a) * lens[i] / (o.ch[i][1] - o.ch[i][0]));
      sync = base.map(([r, s]) => [arrPw(Q[0], Q[1], r), arrM(s)]);
      ARR.R = { rho: sync.map(p => p[0]), rec: base.map(p => p[0]) };
    }
    // 6. places: each set moved, turned and scaled on top of what the story does with it (arrPlace, every frame)
    for (const [k, p] of ent(A.place)) {
      if (!GL.sets[k] || !Array.isArray(p) || p.length < 5 || !p.slice(0, 5).every(num) || p[4] <= 0) { drop.push('place:' + k); continue; }
      (place = place || {})[k] = p.slice(0, 5);
    }
  }
  // the times: the chapters' map over everything, then the narration's table and what follows it on the timeline
  if (ARR.M) {
    for (const n in TR) for (const k of TR[n]) k[0] = arrM(k[0]);
    for (const w of ST.wp) w[0] = arrM(w[0]);
    for (const s of ST.stand || []) for (let k = 0; k < 4; k++) s[k] = arrM(s[k]);
    ST.items.forEach((it, ci) => it.els.forEach((e, i) => { e.at = arrM(e.at); e.out = o.items[ci][i].end ? arrM(o.ch[ci][1]) - 0.05 : arrM(e.out); }));
    for (const L of ST.labels) { L.tIn = arrM(L.tIn); L.tOut = arrM(L.tOut); }
    for (const c of SFXQ.cues) c.t = arrM(c.t);
    for (const s of SFXQ.spans) { s.t0 = arrM(s.t0); s.t1 = arrM(s.t1); }
    CH.forEach((c, i) => { c.a = arrM(o.ch[i][0]); c.b = arrM(o.ch[i][1]); });
  }
  (ST.yaw || []).forEach((y, i) => { const [t, j] = o.yaw[i]; y.t0 = j >= 0 ? ST.wp[j][0] : arrM(t); });
  NARRATION_SYNC.length = 0;
  for (const p of sync) NARRATION_SYNC.push(p.slice());
  if (o.ends) for (const k in o.ends) NARRATION_ENDS[k] = want ? 0 : arrTl(o.ends[k]);   // (a recording of the copy's own: where its lines end is not known)
  CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); });
  for (const c of SFXQ.cues) c.n = Math.max(0.05, narrT(c.t));
  for (const s of SFXQ.spans) { s.n0 = narrT(s.t0); s.n1 = narrT(s.t1); }
  ARR.A = A || null;
  arrPlaces(place);
  arrEnd();
  // the story keeps its place: the same moment of the story, on the new timeline
  const t = clamp(narrT(arrM(s0)), 0, Math.max(0, T_END - 0.01));
  if (Math.abs(t - t0) > 1e-6) { APP.t = t; if (AUD) AUD.seeked(); }
  // the recording: the copy's (fetched from the relay with the password: HOST.arrange.url), or the story's own
  if (want !== ARR.want || !want) {
    const vk = ++ARR.vk;
    ARR.want = want; ARR.url = '';
    if (want) Promise.resolve(HOST.arrange.url(ARR.name, want)).then(u => { if (vk === ARR.vk && typeof u === 'string' && u) { ARR.url = u; arrVoiceSwap(); } }, () => {});
    arrVoiceSwap();
  }
  if (XR.main) XR.main.last = '';   // (the headset's panels drawn again: their words or chapters may have changed)
  if (XR.foot) XR.foot.last = '';
  ARR.dropped = drop.slice();   // (kept: whoever asked for the apply, the shell's editor reads it, arrange.dropped)
  return { dropped: drop };
}
// the timeline's end: the narration's last point, or the recording's end if that is later (AUD_HOOKS.ready); its marks
function arrEnd() {
  const W = NARRATION_SYNC;
  T_END = W[W.length - 1][0];
  if (ARR.d && arrTl(ARR.d) + 1 > T_END) T_END = arrTl(ARR.d) + 1;
  if (typeof trackHTML === 'function' && $('#track')) trackHTML();
  lastTick = -1;
  arrTrack();
}
// the timeline's skipped chapters, greyed (and their names struck through)
function arrTrack() {
  const tr = $('#track');
  if (!tr || (!ARR.sk && !ARR.tk)) return;
  tr.querySelectorAll('.arrskip').forEach(e => e.remove());
  tr.querySelectorAll('.name').forEach(n => { n.style.opacity = ''; n.style.textDecoration = ''; });
  ARR.tk = !!ARR.sk;
  if (!ARR.sk) return;
  const knob = tr.querySelector('.knob');
  for (const i of ARR.sk) {
    const c = CH[i], d = document.createElement('div'), n = tr.querySelector(`.name[data-k="${c.key}"]`);
    d.className = 'rail arrskip';
    d.style.cssText = `left:${(100 * c.na / T_END).toFixed(2)}%;right:auto;width:${(100 * Math.max(0, c.nb - c.na) / T_END).toFixed(2)}%;`
      + 'background:repeating-linear-gradient(135deg,rgba(8,12,20,0.9) 0 3px,rgba(160,178,202,0.35) 3px 6px);pointer-events:none';
    tr.insertBefore(d, knob);
    if (n) { n.style.opacity = '0.45'; n.style.textDecoration = 'line-through'; }
  }
}
// the headset's timeline (drawFoot): the skipped chapters greyed over its rail
function arrFoot(ctx, x0, x1, ty) {
  if (!ARR.sk) return;
  ctx.fillStyle = 'rgba(8,15,28,0.8)';
  for (const i of ARR.sk) { const c = CH[i]; ctx.fillRect(x0 + (x1 - x0) * c.na / T_END, ty - 3, (x1 - x0) * Math.max(0, c.nb - c.na) / T_END, 12); }
}
// playing on into a skipped chapter jumps to the next one not skipped (the narration with it: APP.seek), and plays none
// of the sound cues it passes
function arrSkip() {
  const K = ARR.sk;
  if (!K || APP.mode !== 'story' || !APP.playing) return;
  const t = APP.t, i = CH.findIndex(c => t >= c.na && t < c.nb);
  if (i < 0 || !K.has(i)) return;
  let j = i;
  while (j < CH.length && K.has(j)) j++;
  APP.seek(j < CH.length ? CH[j].na + 0.02 : T_END);
  SFXQ.hi = APP.t;
}
// places: [dx, dy, dz, turn (degrees about up), scale] on a set's group, on top of where the story puts it. Each number
// of its position, turn and size the story wrote since the last frame is that number's base; one left as this wrote it
// keeps its base (the pass story's sea writes its height alone, and a set's turn is written every frame)
const _aq = new THREE.Quaternion(), _ay = new THREE.Vector3(0, 1, 0), _ae = new THREE.Euler();
const arrNow = g => [g.position.x, g.position.y, g.position.z, g.rotation.x, g.rotation.y, g.rotation.z, g.scale.x, g.scale.y, g.scale.z];
function arrPlaces(place) {
  const P = ARR.pl || {};
  for (const k in P) P[k].v = null;   // (back where the story puts it, at the next frame)
  for (const k in place || {}) { P[k] = P[k] || { b: null, w: null }; P[k].v = place[k]; }
  ARR.pl = Object.keys(P).length ? P : null;
}
function arrPlace() {
  const P = ARR.pl;
  if (!P) return;
  for (const k in P) {
    const p = P[k], g = GL.sets[k].group, c = arrNow(g);
    p.b = c.map((x, i) => (p.w && x === p.w[i] ? p.b[i] : x));
    const v = p.v, b = p.b;
    if (!v) { g.position.set(b[0], b[1], b[2]); g.rotation.set(b[3], b[4], b[5]); g.scale.set(b[6], b[7], b[8]); delete P[k]; continue; }
    g.position.set(b[0] + v[0], b[1] + v[1], b[2] + v[2]);
    // (a set the story turns only about up, as most do, keeps a plain turn; else the turn is laid on its own)
    if (!b[3] && !b[5]) g.rotation.set(0, b[4] + v[3] * D2R, 0);
    else g.quaternion.setFromEuler(_ae.set(b[3], b[4], b[5], g.rotation.order)).premultiply(_aq.setFromAxisAngle(_ay, v[3] * D2R));
    g.scale.set(b[6] * v[4], b[7] * v[4], b[8] * v[4]);
    p.w = arrNow(g);
  }
  if (!Object.keys(P).length) ARR.pl = null;
}
// the narration on a timeline whose chapters are longer or shorter (ARR.R): each line of the recording (a stretch
// between two points of the narration's timing) plays from its cue at its own pace; a longer stretch waits quietly after
// it, a shorter one cuts it. arrRec: the line at the timeline's t and the recording's second there (-1: quiet)
function arrRec(t) {
  const P = ARR.R.rho, Q = ARR.R.rec, n = P.length;
  if (t < P[0]) return { j: -1, r: Q[0] + t - P[0] };
  for (let j = 0; j < n - 1; j++) if (t < P[j + 1]) { const d = t - P[j]; return { j, r: d < Q[j + 1] - Q[j] ? Q[j] + d : -1 }; }
  return { j: n - 1, r: Q[n - 1] + t - P[n - 1] };
}
// a second of the recording on the timeline (the same second without an arrangement that changes it)
function arrTl(r) {
  const R = ARR.R;
  if (!R || r === null) return r;
  const P = R.rho, Q = R.rec, n = Q.length;
  if (r < Q[0]) return P[0] + r - Q[0];
  for (let j = 0; j < n - 1; j++) if (r < Q[j + 1]) return P[j] + Math.min(r - Q[j], P[j + 1] - P[j]);
  return P[n - 1] + r - Q[n - 1];
}
function arrSync(want, t) {
  const q = arrRec(t);
  if (q.j !== ARR.seg) { ARR.seg = q.j; AUD.seeked(); }   // (a new line: the sound goes to where it starts)
  AUD.sync(want && q.r >= 0, Math.max(0, q.r));
}
function arrFollow(t) {
  const q = arrRec(t);
  if (q.r < 0 || q.j !== ARR.seg) return t;   // (quiet, or a line the sound has not gone to yet: the story's own clock)
  const r = AUD.follow(q.r);
  return Math.abs(r - q.r) < 0.6 ? t + r - q.r : arrTl(r);
}
// the recording: the copy's (once its address is known), or the story's own (narrationFile)
// (a package without a recording of its own has none: hasNarration)
const arrVoice = () => ARR.url || (typeof narrationFile === 'function' && !(typeof hasNarration === 'function' && !hasNarration()) ? narrationFile() : '');
function arrVoiceSwap() {
  if (!LOAD.done || typeof AUD_HOOKS === 'undefined') return;   // (while loading, audioInit takes arrVoice())
  const url = arrVoice();
  if (!url && AUD) { AUD.sync(false, 0); AUD = null; ARR.d = 0; arrEnd(); }   // (a copy's recording gone from a package without one: quiet again)
  if (!url || (AUD && AUD.url === url)) return;
  if (!AUD) for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {   // (a package without a recording of its own: audioInit's lines)
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); if (AUD) { AUD.seeked(); audioSync(); } return r; };
  }
  AUD = HOST.audio.narration(url, AUD_HOOKS);
  ARR.d = 0; ARR.seg = -1;
  arrEnd();
  AUD.seeked(); audioSync();
}
// at the load, once the story is written: the arrangement given before then, or the one the shell holds for this story
// (HOST.arrange.current); one that fails leaves the story as its own
function arrLoad() {
  ARR.built = true;
  try {
    const cur = HOST.arrange && HOST.arrange.current ? HOST.arrange.current(XR_HERE) : null;
    if (cur && cur.name && !ARR.name) ARR.name = cur.name;
    const A = ARR.pend !== undefined ? ARR.pend : cur && cur.A;
    ARR.pend = undefined;
    if (A) arrApply(A);
  } catch (e) { console.warn('arrangement not applied', e); }
}
// the story's side of an arrangement: arrange in the object the story returns
// (dropped: the edits the last apply left out, whoever asked for it: the load's, the pass story's change of language)
const ARR_API = { model: arrModel, apply: arrApply, get: () => ARR.A, dropped: () => ARR.dropped.slice() };
//#part initStart
  // (slice P1-5, a block taken at the start of initEnd, the load's last step: the labels' lists, the theme and its
  // listeners, the mode button and the story's own Explore button; its line at column 0, or the group @init. These blocks
  // read the engine's names as every built story has them (LBL.extra, frame, xrAdopt ...), with no typeof: a story without
  // one writes its own block)
  LBL.storyAll = ST.labels.concat(LBL.sets);
  LBL.exploreAll = () => LBL.sets.concat(LBL.extra);
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  (GL.mo = new MutationObserver(applyTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('#btnMode').addEventListener('click', () => (APP.mode === 'story' ? APP.enterExplore() : APP.enterStory(0)));
  document.addEventListener('click', ev => { if (ev.target.id === 'btnGoExplore') APP.enterExplore(); });
//#part initKeys
  // (slice P1-5, a block taken in initEnd: the space bar plays and pauses the story, but in a text field or on a button;
  // (7 December 2026) a story that states SEARCH_KEY ('/': airports) has that key bring up the search box in explore mode,
  // its tab first where the box is in a pane not on show: pickTab)
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
    if (typeof SEARCH_KEY === 'string' && ev.key === SEARCH_KEY && APP.mode === 'explore' && $('#q')) { const pn = $('#q').closest('.pane'); if (pn && !pn.classList.contains('on')) pickTab(pn.id.slice(5)); $('#q').focus(); ev.preventDefault(); }
  });
//#part initPlay
  // (slice P1-5, a block taken in initEnd: the story plays unless motion is to be reduced or the start screen picks it;
  // the shell's storypause and storyrestart; hp, the address's fields after #, and &t=<story seconds> (paused there),
  // which the story's own lines after it read on: &explore and the rest)
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
//#part initGo
  // (slice P1-5, a block taken at the end of initEnd: the frame loop, a headset session taken over, the loading card gone)
  GL.renderer.setAnimationLoop(frame); // also drives the headset's frame loop
  if (HOST.session && GL.renderer.xr.isPresenting) xrAdopt();
  LOAD.t = setTimeout(() => $('#loading').classList.add('gone'), 120);   // (dispose clears it: a story picked meanwhile keeps its loading screen)
//#part storyReturn
// (slice P1-5: the object the story returns to the shell, whole, where the story has nothing of its own in it: no
// effects, no other peek, nothing more to dispose; a story that has keeps its own copy. Its line at column 0 after ARR.
// It reads xrMsg, xrVisibility, ARR_API, SFXQ and the collab functions as every built story has them, with no typeof;
// LANGS, LANG and setLang with one, as a story may take no @lang; CH, T_END, narrT, GL and XR with none, PRIME and xrHomeOK
// with one)
// what the app shell needs to change story (the same contract as stories/<key>.js)
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  // (plan row PL) the story's languages for the headset menu's buttons, once it is built: those of src/text.json (T1, the
  // group @lang), the one on show and setLang (kept for this story on this device); null with one language (typeof: a
  // story that takes no @lang)
  langs: () => (typeof LANGS !== 'undefined' && LANGS.length > 1 && LOAD.done ? { list: LANGS, on: LANG, set: setLang } : null),
  // its name for the page's top bar and the browser's tab, in another language than the first (story.json's words are in
  // that one): src/text.json's name, with name.sub beside it where the story has one; else null, story.json's own
  words: () => {
    if (typeof LANGS === 'undefined' || LANG === LANGS[0]) return null;
    const b = T('name'), s = T('name.sub'), sub = s === 'name.sub' ? '' : s;
    return b === 'name' ? null : { page: sub ? b + ': ' + sub : b, brand: b, sub };
  },
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state the story's collabState (its explore mode), and there
  // are no effects
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // (the declared hook, the modularity review's row 7) what the shell reads of a story, as functions made once (T_END is a
  // let and building changes every frame; automatic quality reads building once a frame, so nothing is made per read):
  // its chapters, end and chapters' ends on the narration's clock, its camera, its sets still building between frames
  // (buildTurn's GL.jobPend) or waiting to go to the card (PRIME's queue), and its headset Stories screen. v: 1; the shell
  // gives a story without info the same members read through its peek, v: 0 (legacyInfo, docs/agents/shell.md)
  info: {
    v: 1,
    chapters: () => CH,
    end: () => T_END,
    chapterEnds: () => CH.map(c => narrT(c.b)),
    camera: () => GL.camera,
    building: () => !!(GL.jobPend === true || (typeof PRIME !== 'undefined' && PRIME.q.length)),
    inXR: () => !!XR.on,
    stories: () => !!XR.stories,
    inStory: () => !!XR.inStory,
  },
  // the one write: the headset's Stories screen opened where the shell hosts it (xrHomeOK), on the story's own panel at
  // once where it does not; inStory: the Stories screen's Back goes to the story. Whether the Stories screen is open
  openStories(inStory) { const k = typeof xrHomeOK !== 'function' || xrHomeOK(); XR.stories = k; XR.inStory = !k || !!inStory; return !!XR.stories; },
  // for tests, the bench, the developer modules and the browser console (never the shell: it reads info): HOST.cur.peek('APP.t')
  // (or 'NET.N' in a story with a network)
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    // (S4's warm) nothing more sent to the card for a story that has gone: its queue let go (PRIME.warm's items hold its
    // objects and materials), and an object's other materials (userData.alt, compiled at the load since) disposed with its
    // own, or the shell's renderer would keep their programs
    if (typeof PRIME !== 'undefined') { PRIME.off = true; PRIME.q.length = 0; }
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material, o.userData && Array.isArray(o.userData.alt) ? o.userData.alt.filter(m => m && m.isMaterial) : []).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
//#part narrationName
// (T1) a language's recording, a file of the package: audio/narration.mp3 for the story's first language (LANGS[0]),
// audio/narration-<language>.mp3 for another where the index lists it, else the first's: a language without a recording
// of its own plays the first's while its words stay on show in the language chosen (one timeline: every language's
// recording keeps the narration's timing, NARRATION_SYNC, as the pass story's two do)
const narrationName = l => { const f = l === LANGS[0] ? 'audio/narration.mp3' : `audio/narration-${l}.mp3`, m = pkgMeta(); return m && m.files && m.files[f] ? f : 'audio/narration.mp3'; };
//#part narrationFile~2
// (T1) the story's recording in the language on show (narrationName), played only when the index lists one (hasNarration~2)
const narrationFile = () => pkgUrl(narrationName(LANG));
//#part hasNarration~2
// (T1) whether the package has a recording to play: the first language's, or the language on show's (audioInit~2 reads it)
const hasNarration = () => { const m = pkgMeta(); return !!(m && m.files && (m.files['audio/narration.mp3'] || m.files[narrationName(LANG)])); };
//#part audioLang
// (T1) the language changed (setLang): its recording, from where the story is now, as a copy's recording comes in
// (arrVoiceSwap, the part ARR: the shell keeps one recording at a time, fetched again or the service worker's copy, and
// decoded, the story running on its own clock meanwhile; the timeline's end the new recording's). An arrangement's
// recording stays (it has one language); a language whose recording is the one playing changes nothing
function audioLang() { arrVoiceSwap(); }
//#part loadTurns
// ---- turns (the film layer, 25 December 2026: tools/engine/SPEC.md; first The future, remade's, whose src/SPEC.md, section 7, has the measurements) ----
// In a headset you move your head while the loading card stands there: a turn of the load is PACE.ms after a frame of the
// session's own, begun once that frame has been handed over, and the next waits for the next frame. A page without a session, or
// whose session has shown no frame for a second (put away, or a test's), works 40 ms at a time, as every story does; a turn then follows the last by a message, not
// a timer, which a tab in the background would wake once a second only.
function loadPaced() { return !!HOST.session && performance.now() - PACE.at < 1000; }
function loadBeat(s) {
  s.requestAnimationFrame(() => {
    if (LOAD.gone || LOAD.done || PACE.ses !== s) return;
    PACE.at = performance.now(); loadBeat(s);
    if (PACE.due) { PACE.due = false; clearTimeout(LOAD.t); LOAD.t = setTimeout(loadStep, 0); }
  });
}
// (wait: the last turn ended waiting for something)
function loadNext(wait) {
  const s = HOST.session || null;
  if (s !== PACE.ses) { PACE.ses = s; if (s) { PACE.at = performance.now(); PACE.ms = Math.min(4.5, Math.max(3.5, 420 / (s.frameRate || 90))); loadBeat(s); } }
  PACE.due = loadPaced();   // (200 ms without a frame: on by the clock, until one comes)
  if (!PACE.due && !wait && typeof MessageChannel !== 'undefined') {
    if (!PACE.ch) { PACE.ch = new MessageChannel(); PACE.ch.port1.onmessage = () => { if (!LOAD.gone) loadStep(); }; }
    PACE.ch.port2.postMessage(0); return;
  }
  LOAD.t = setTimeout(PACE.due ? () => { PACE.due = false; loadStep(); } : loadStep, PACE.due ? 200 : wait ? 4 : 0);
}
function loadStep() {
  LOAD.t = 0; const t0 = performance.now(), paced = loadPaced(), S = LOAD.steps; TURN.end = t0 + (paced ? PACE.ms : 40);
  let rest = false, wait = false;
  try {
    // (something to the card first, beside whatever this turn does; not beside a thing that fills it)
    if (SEND.q.length && !PACE.one) { sendTurn(paced ? 1e6 : 8e6); LOAD.ms.push(['Sending to the card', loadMs(t0)]); loadSay(); }
    PACE.one = false;
    while (!LOAD.gone && LOAD.i < S.length && !rest && !late()) {
      const [label, fn] = S[LOAD.i], t1 = performance.now(); let more = false;
      do {
        const r = PACE.run ? PACE.run.next() : fn(), v = PACE.run ? r.value : r;
        if (PACE.run) { more = !r.done; if (!more) PACE.run = null; } else if (r && typeof r.next === 'function') { PACE.run = r; more = true; } else more = r === true || r === LOAD_REST || r === LOAD_WAIT;
        wait = more && v === LOAD_WAIT; rest = wait || (more && paced && v === LOAD_REST);
      } while (more && !rest && !late() && PACE.run);
      LOAD.ms.push([label, loadMs(t1)]);
      if (!more) { LOAD.i++; PACE.part = 0; }
      loadSay();   // (a word for every piece of work, as every story's loader gives; in a headset four a second at most)
      if (more && !PACE.run) break;
    }
  } catch (err) {
    TURN.end = Infinity; if (!(S[LOAD.i] || [])[2]) throw err;
    console.error(err);
    $('#nogl').style.display = 'grid';
    $('#loading').classList.add('gone');
    return;
  }
  TURN.end = Infinity;
  if (!LOAD.gone && LOAD.i < S.length) loadNext(wait);
}
function loadMs(t) { return Math.round(10 * (performance.now() - t)) / 10; }
// how far it is: a step counts as long as it takes (its fourth number), and what is done of it by itself (PACE.part, 0 to 1). In a headset at most
// four times a second, since the shell draws its card and sends it whole for each new word or number
function loadSay() {
  if (!HOST.progress) return;
  const S = LOAD.steps, now = performance.now(), next = S[LOAD.i]; if (next && loadPaced() && now - PACE.said < 250) return;
  PACE.said = now; let all = 0, on = 0; S.forEach((s, i) => { all += s[3] || 1; if (i < LOAD.i) on += s[3] || 1; });
  HOST.progress(next ? on + (next[3] || 1) * Math.min(1, PACE.part || 0) : all, all, next ? next[0] : '');
}
// Enter VR and Enter AR are the story's from its last step on, as in every story: xrSetup, which hangs them, runs some turns before it here, and a session begun in
// between stood without a frame until the story was built. So until then a press does nothing, and a button not yet shown stays unseen
function loadHold(over) {
  for (const b of PACE.btn.splice(0)) b.style.display = '';
  if (!over) for (const b of [$('#btnVR'), $('#btnAR')]) if (b && b.hidden) { b.style.display = 'none'; PACE.btn.push(b); }
}
//#part loadSend
// ---- to the card, before anything shows (the film layer; what of it leans on three.js's inside: the part CARD) ----
// All a set draws with goes to the card in the load, so its first frame has only drawing to do: its pictures and numbers, a strip a turn,
// beside the other work (sendTurn); its programs, asked for one a turn and never waited for (the driver links them side by side); and
// at the end, when a program is ready, its numbers' places, and the thing drawn once, unseen: a turn each, since each fills one.
function sendFind(root) {
  const S = SEND, pics = [], one = v => { if (v && v.isTexture && !S.seen.has(v)) { S.seen.add(v); if (v.version > 0 && v.image && !v.isRenderTargetTexture) pics.push(v); } };
  const geo = g => { if (S.seen.has(g)) return; S.seen.add(g); for (const k in g.attributes) { const a = g.attributes[k].data || g.attributes[k]; if (!S.seen.has(a)) { S.seen.add(a); sendPut(g.attributes[k], a.array.byteLength); } } if (g.index && !S.seen.has(g.index)) { S.seen.add(g.index); sendPut(g.index, g.index.array.byteLength, true); } };
  root.traverse(o => {
    if (!o.geometry || !o.material) return; geo(o.geometry);
    for (const m of [].concat(o.material, o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [])) {
      if (!m || !m.isMaterial) continue; one(m.map); for (const k in m.uniforms || {}) one(m.uniforms[k].value);
      // (the threads' middles for the page's lens: a headset never draws them)
      if (HOST.session && m.name === 'fx-threads-depth') continue;
      const kind = m.uuid + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : ''); if (!S.seen.has(kind)) { S.seen.add(kind); S.ask.push({ o, m }); S.all++; }
    }
  });
  for (const t of pics) S.q.push(sendPicture(t));
}
// numbers: gathered until they make a strip, then sent by things nobody sees. three.js sends a mesh's points before it finds that there is nothing to
// draw, its triangles only as it draws them: those by a mesh that draws none of them
function sendPut(a, bytes, index) { SEND.q.push(Object.assign((function* () { if (index) sendIndex(a); else sendAttr(a); yield bytes; })(), { bytes })); }
function sendAttr(a) { const h = SEND.put = SEND.put || Object.assign(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ visible: false })), { frustumCulled: false }); h.geometry.setAttribute('position', a); try { sendDraw(h); } finally { h.geometry.deleteAttribute('position'); } }
function sendIndex(a) {
  if (!SEND.put2) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); SEND.put2 = Object.assign(new THREE.Mesh(g, new THREE.MeshBasicMaterial()), { frustumCulled: false }); }
  const h = SEND.put2; h.geometry.setIndex(a); h.geometry.setDrawRange(0, 0); try { sendDraw(h); } finally { h.geometry.setIndex(null); }
}
// one turn's share of what is on its way: at most so many bytes (one thing larger than that goes by itself) and a quarter of a turn's time
function sendTurn(most) {
  const q = SEND.q, t0 = performance.now(), end = loadPaced() ? t0 + PACE.ms / 4 : TURN.end; let n = 0;
  while (q.length && n < most && performance.now() < end) { if (n && q[0].bytes && n + q[0].bytes > most) break; const r = q[0].next(); if (r.done) q.shift(); else n += r.value || 0; }
}
// a picture by strips of a quarter of a megabyte: its room on the card first, its smaller copies after the last. What cannot be cut goes whole
function* sendPicture(t) {
  const r = GL.renderer, gl = r.getContext(), S = r.state, cube = t.isCubeTexture, im = cube ? t.image[0] : t.image, deep = cube ? 6 : im.depth || 1, w = im.width, h = im.height, bits = im.data;
  const kind = { [THREE.RGBAFormat]: [gl.RGBA, 4], [THREE.RedFormat]: [gl.RED, 1], [THREE.RGFormat]: [gl.RG, 2] }[t.format], type = { [THREE.UnsignedByteType]: gl.UNSIGNED_BYTE, [THREE.FloatType]: gl.FLOAT, [THREE.HalfFloatType]: gl.HALF_FLOAT }[t.type], plain = typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap && type === gl.UNSIGNED_BYTE;
  const size = kind ? w * kind[1] * (bits ? bits.BYTES_PER_ELEMENT : 1) : 0, whole = size * h * deep || 1e6;
  if (whole < 3e5 || !kind || !type || !(bits || plain) || (cube && bits) || t.mipmaps.length || !S.pixelStorei || t.flipY || t.premultiplyAlpha || Math.max(w, h) > r.capabilities.maxTextureSize) { r.initTexture(t); yield whole; return; }
  // (its room alone; and three.js's own smaller copies of nothing left out: 26 ms of them on a Quest 3)
  const own = Object.prototype.hasOwnProperty.call(gl, 'generateMipmap'), was = gl.generateMipmap; t.source.dataReady = false; gl.generateMipmap = () => {}; try { r.initTexture(t); } finally { t.source.dataReady = true; if (own) gl.generateMipmap = was; else delete gl.generateMipmap; }
  yield 2.5e5; const T = cube ? gl.TEXTURE_CUBE_MAP : t.isDataArrayTexture ? gl.TEXTURE_2D_ARRAY : t.isData3DTexture ? gl.TEXTURE_3D : gl.TEXTURE_2D, x = CARD.pic(r, t), flat = cube || T === gl.TEXTURE_2D, rows = Math.max(1, Math.min(h, Math.floor(2.5e5 / size)));
  const set = (n, v) => S.pixelStorei(n, v);
  for (let z = 0; z < deep; z++) for (let y = 0; y < h; y += rows) {
    const n = Math.min(rows, h - y), at = cube ? gl.TEXTURE_CUBE_MAP_POSITIVE_X + z : T, pic = bits ? bits.subarray(kind[1] * w * (y + h * z), kind[1] * w * (y + n + h * z)) : cube ? t.image[z] : im;
    S.bindTexture(T, x); set(gl.UNPACK_FLIP_Y_WEBGL, false); set(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); set(gl.UNPACK_ALIGNMENT, bits && kind[1] < 4 ? 1 : 4); set(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (!bits) set(gl.UNPACK_SKIP_ROWS, y);
    try { if (flat) gl.texSubImage2D(at, 0, 0, y, w, n, kind[0], type, pic); else gl.texSubImage3D(T, 0, 0, y, z, w, n, 1, kind[0], type, pic); } finally { if (!bits) set(gl.UNPACK_SKIP_ROWS, 0); }
    yield size * n;
  }
  if (t.generateMipmaps) { S.bindTexture(T, x); gl.generateMipmap(T); yield 1e6; }
}
// (MODELS.send: a picture a prep's own programs are to read; true once it is there)
function sendNow(t) {
  if (!SEND.seen.has(t)) { SEND.seen.add(t); const g = sendPicture(t); SEND.q.push(g); t.userData.sending = g; }
  if (SEND.q.includes(t.userData.sending)) return false; delete t.userData.sending; return true;
}
// (and a program of its own: asked for, linked, its numbers' places had, each in a call of its own)
function askNow(o, m) {
  const q = SEND.seen.has(m) && CARD.prog(GL.renderer, m); if (!SEND.seen.has(m)) { SEND.seen.add(m); sendAsk({ o, m }); return false; }
  if (!sendReady(m)) return false; if (q && !SEND.seen.has(q)) { SEND.seen.add(q); sendPlaces(q); return false; } return true;
}
// a stand-in for the scene with its lights, holding one thing under one material. The shell's compile asks each program for its uniforms at once,
// as r128 did (three-compat.js, link), and that waits until the driver has linked it: so while it runs the program has none to give, and
// it is asked in sendFirst, when it is ready
function sendAsk({ o, m }) {
  const r = GL.renderer, hid = [], sc = SEND.sc = SEND.sc || new THREE.Scene();
  sc.children = GL.scene.children.filter(x => x.isLight).concat({ traverse: f => {
    const m0 = o.material; o.material = m; try { f(o); } finally { o.material = m0; }
    const q = CARD.prog(r, m); if (q && q.getUniforms) { hid.push([q, q.getUniforms]); q.getUniforms = null; }
  }, traverseVisible() {} });
  try { r.compile(sc, GL.camera); } catch (e) { /* made at its first use instead */ } finally { sc.children = []; for (const [q, f] of hid) q.getUniforms = f; }
}
function sendReady(m) { const q = CARD.prog(GL.renderer, m); return !q || !q.isReady || q.isReady(); }
// its numbers' places. three.js then asks for the driver's words on it too, which takes some drivers 40 ms: in a headset only whether it linked
function sendPlaces(q) {
  const r = GL.renderer, gl = r.getContext(), d = r.debug.checkShaderErrors; if (HOST.session) r.debug.checkShaderErrors = false;
  try { q.getUniforms(); if (HOST.session && !gl.getProgramParameter(q.program, gl.LINK_STATUS)) console.error(`${KEY}: the program ${q.name} did not link: ${gl.getProgramInfoLog(q.program)}`); } catch (e) { /* asked again as it is drawn */ } finally { r.debug.checkShaderErrors = d; }
}
// drawn where nobody sees it (the target as the headset's own is, four samples a pixel: a driver makes some of a program for the kind of target)
function sendDraw(o) {
  const r = GL.renderer, sc = SEND.sc = SEND.sc || new THREE.Scene(), rt = SEND.rt = SEND.rt || new THREE.WebGLRenderTarget(4, 4, { samples: HOST.session ? 4 : 0 }), was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;
  if (!SEND.cam) { const c = SEND.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 10); c.position.set(0, 1e5, 0); c.lookAt(0, 2e5, 0); c.updateMatrixWorld(); }
  sc.children = GL.scene.children.filter(x => x.isLight).concat(o); r.xr.enabled = false; r.autoClear = false;
  try { r.setRenderTarget(rt); r.render(sc, SEND.cam); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; sc.children = []; }
}
// one program asked for; whether there was one
function* sendSome() { if (!SEND.ask.length) return false; if (loadPaced() && TURN.end - performance.now() < PACE.ms - 0.8) { PACE.one = true; yield LOAD_REST; } const p = SEND.ask.shift(); sendAsk(p); SEND.draw.push(p); PACE.one = !!SEND.ask.length; return true; }
// whatever is still to go to the card, and everything drawn once: what is ready first, a new program's places and its first drawing a turn each. A page
// draws nothing ahead (one frame late there hurts nobody, and a card played by the processor, a test's, takes 70 ms a program: 14 s in all)
function* sendFirst() {
  const r = GL.renderer, seen = new Set(), t0 = performance.now(), part = () => { PACE.part = 1 - (2 * SEND.ask.length + SEND.draw.length) / (2 * SEND.all || 1); };
  while (SEND.ask.length) { yield* sendSome(); part(); yield LOAD_REST; }
  while (SEND.q.length) yield LOAD_REST;
  while (SEND.draw.length) {
    let i = SEND.draw.findIndex(p => sendReady(p.m)); if (i < 0) { if (performance.now() - t0 < 12000) { yield LOAD_WAIT; continue; } i = 0; }
    const { o, m } = SEND.draw.splice(i, 1)[0], g = o.geometry, q = CARD.prog(r, m), fresh = !!q && !seen.has(q); if (q) seen.add(q);
    if (fresh && q.getUniforms) { sendPlaces(q); yield LOAD_REST; }
    if (!HOST.session) { part(); yield true; continue; }
    const C = o.isPoints ? THREE.Points : o.isLineSegments ? THREE.LineSegments : o.isLine ? THREE.Line : o.isSprite ? THREE.Sprite : THREE.Mesh, st = C === THREE.Sprite ? new C(m) : new C(g, m), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount;
    st.frustumCulled = false; if (o.onBeforeRender) st.onBeforeRender = o.onBeforeRender; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
    try { sendDraw(st); } catch (e) { console.warn(KEY + ': not drawn ahead', e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; }
    part(); yield fresh ? LOAD_REST : true;
  }
}
//#part loadFilm
// ---- the steps (the film layer) ----
// A story's own work in them: loadAlso(at, ms), where it states one. 'files': the data files have just been asked for (true: enough for this turn);
// 'light': the load waits for the light, with so many ms to spare; 'labels': the labels are made; 'explore': explore mode is made; 'gone': the story
// is left, what it made beside its sets goes. And the engine's own openings for steps: loadMore ('set', 'scenes'; the part init)
function loadTell(at, ms) { return typeof loadAlso === 'function' && loadAlso(at, ms); }
// (a story left before its load is through: its Workers end, its targets go; the shared dispose frees what hangs in the scene, the stars first of all)
function loadTidy() {
  MODELS.dispose(); loadTell('gone'); SEND.q.length = SEND.ask.length = SEND.draw.length = 0; SEND.seen.clear(); if (SEND.rt) SEND.rt.dispose(); SEND.rt = null;
  for (const h of [SEND.put, SEND.put2]) if (h) { h.material.dispose(); if (h === SEND.put2) h.geometry.dispose(); } SEND.put = SEND.put2 = null;
  if (PACE.ch) { PACE.ch.port1.onmessage = null; PACE.ch.port1.close(); PACE.ch = null; }
}
// what the twins do, the most wanted first: each list one twin's from beginning to end ('fx': the light's two pictures). A set whose prep works something out
// (MODELS.away) says so beside itself, SETS.<name>.heavy = true, and is then done in a twin of its own; one that also looks into its file's pictures there
// says SETS.<name>.pics = true. A story that knows better which belong together states TWIN_JOBS. The data files are read off the package's index, so a new
// data/<name>.bin needs nothing here; a story with files wanted before others states DATA_FILES, all of them in that order
function loadJobs() { return typeof TWIN_JOBS === 'object' ? TWIN_JOBS : [['fx']].concat(SET_ORDER.filter(k => SETS[k].heavy).map(k => [k])); }
function loadFiles() { return typeof DATA_FILES === 'object' ? DATA_FILES : Object.keys((pkgMeta() || {}).files || {}).map(f => (/^data\/([\w-]+)\.bin$/.exec(f) || [])[1]).filter(Boolean); }
// this program's own text up to the end of the sets (SETS_END, engine/e1_head.js) for the twins, who work out what the sets' preps need beside the page
// (MODELS.twins): a piece a turn, since a browser copies it as it is handed over
function* loadTwins() {
  MODELS.sender = sendNow; MODELS.asker = askNow; MODELS.lazyFX(true);
  { const f = loadFiles(); if (f.length) MODELS.open(f); } yield LOAD_REST; if (loadTell('files')) yield LOAD_REST;
  // (a page keeps no frames, and is no sooner done with them: they cost 2 s of the processor's time between them)
  const n = HOST.session ? Math.min(3, (navigator.hardwareConcurrency || 4) - 2) : 0; if (n < 1) return;
  const src = STORY.toString(), end = src.indexOf('const SETS_' + 'END'), text = ['const STORY = '], P = 6e4; if (end < 0) return; yield LOAD_REST;
  for (let i = 0, j; i < end; i = j) { j = Math.min(end, i + P); if (j < end && (src.charCodeAt(j - 1) & 0xfc00) === 0xd800) j--; text.push(new Blob([src.slice(i, j)])); yield true; }
  text.push('\nreturn { SETS, MODELS, FX };\n};\n');
  const jobs = loadJobs(); for (const it = MODELS.twins(text, jobs, Math.min(n, jobs.length), SET_ORDER.filter(k => SETS[k].pics)); !it.next().done;) yield LOAD_REST;
}
// set i's own work before it can be made (its prep), and while it waits for its files or its twin, the later sets' and the programs of those made
function* loadPrep(i) {
  const N = SET_ORDER, k = N[i], ms = () => (loadPaced() ? Math.max(1, TURN.end - performance.now()) : 25);
  const go = j => { const s = N[j]; if (PACE.ready.has(s)) return true; if (MODELS.due(s)) return false; if (!SETS[s].prep || SETS[s].prep(ms())) { PACE.ready.add(s); return true; } return false; };
  // (the light's two pictures, which the first material asks for)
  while (MODELS.due('env')) { loadTell('light', ms()); yield LOAD_WAIT; } while (!FX.u.uEnv.value) { FX.prep(ms()); yield LOAD_REST; }
  while (!PACE.ready.has(k)) {
    if (go(i)) break; if (late()) { yield true; continue; }
    let t = performance.now(); for (let j = i + 1; j < N.length && !late(); j++) if (go(j) === false && performance.now() - t > 0.5) break;
    if (late()) { yield true; continue; } if (yield* sendSome()) { yield LOAD_REST; continue; } yield LOAD_WAIT;
  }
}
// a set made, a turn at a time (inSlices, engine/e1_head.js), and hidden until the story fades it in: what buildSet does
function* loadSet(k) {
  const g = SETS[k].bits ? SETS[k].bits(K) : null; let s; if (g) { let r; while (!(r = g.next()).done) yield true; s = r.value; } else s = SETS[k](K);
  GL.sets[k] = s; GL.world.add(s.group); s.setAlpha(0); yield true; sendFind(s.group);
}
// the engine's and the shell's own things in this story's scene (its panels, signs and tips, the controllers' dots, the shell's cards and notes): xrWarm
// compiles their kinds on a bare triangle, but three.js r187 keys a program by its geometry's normals too, and these are planes and balls that have
// them; so each kind once more as it is drawn, and drawn once with the rest. Kept, as xrWarm's are
function* loadKinds() {
  // (xrWarm has its six compiled at once, and waits for each: asked for with the rest instead)
  const now = compileLate; compileLate = () => {}; try { xrWarm(); } finally { compileLate = now; } yield LOAD_REST;
  const G = XR.warmed2 = new THREE.Group(), t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), g = new THREE.PlaneGeometry(1, 1), flat = { transparent: true, depthTest: false, depthWrite: false }; t.needsUpdate = true;
  for (const o of [{ map: t, ...flat }, { map: t, ...flat, side: THREE.DoubleSide }, { map: t, transparent: true, alphaTest: 0.1 }, { color: 0xffffff, ...flat }]) G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial(o)));
  if (XR.warmed) sendFind(XR.warmed); sendFind(G);
}
// the headset's two panels painted and sent before the story's first frame, which would otherwise do both at once (in a session only: a page that never
// enters a headset makes no canvas). Painted as that frame will want them, in the font it will have, and kept if it agrees (XR.last); a paint
// and its sending never share a frame, since the browser draws a canvas only when it is asked for it
function* loadPanels() {
  if (!HOST.session || !XR.main) return;
  if (document.fonts && !XR.fontOK) { let in_ = false; Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => { XR.fontOK = 1; TXW.clear(); }).catch(() => {}).then(() => { in_ = true; }); const t0 = performance.now(); while (!in_ && performance.now() - t0 < 1500) yield LOAD_WAIT; }
  if (APP.mode === 'story') updateStoryDOM(storyT(APP.t)); XR.last = [];
  for (const P of [XR.main, XR.foot]) { yield LOAD_REST; panelLook(P, performance.now(), true); yield LOAD_REST; yield LOAD_REST; GL.renderer.initTexture(P.tex); XR.last.push(P.last); yield LOAD_REST; if (P.back && P.back.t === undefined) panelBackDraw(P.back, true); }
}
// the first frame gone through once, a part a turn and unseen (in a session): the browser compiles what has never run, and three.js meets each thing for the
// first time. All it sets, the frame itself sets again
function* loadOnce() {
  if (!HOST.session || APP.mode !== 'story') return;
  const r = GL.renderer, ts = storyT(APP.t), S = storyState(ts, storyOwn()); storyCam(ts); yield LOAD_REST;
  // (the clear stays the loading card's: in AR your room, not the sky)
  const c = r.getClearColor(new THREE.Color()), k = r.getClearAlpha(); try { updateSets(S, ts, 0, true); updateLight(true); } finally { r.setClearColor(c, k); } yield LOAD_REST;
  FX.mix(GL.sets); GL.scene.updateMatrixWorld(); yield LOAD_REST; sendDraw(GL.rig); yield LOAD_REST;
}
function init() {
  // (step: something that cannot be cut, a turn of its own)
  const S = LOAD.steps, n = SET_ORDER.length, step = f => function* () { if (loadPaced() && TURN.end - performance.now() < PACE.ms / 2) yield LOAD_REST; f(); PACE.one = true; yield LOAD_REST; }, go = xrStart, more = (at, l, k) => { const q = typeof loadMore === 'function' && loadMore(at, l, k); if (q) S.push(...q); };
  xrStart = mode => (LOAD.done ? go(mode) : undefined);
  S.push(['Setting up the scene', function* () { buildScene($('#gl')); GL.stars.geometry.addEventListener('dispose', loadTidy); yield LOAD_REST; }, true], ['Setting up the scene', loadTwins, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => loadPrep(i), true, i ? 2 : 12], [l, () => loadSet(k), true, 3]); more('set', l, k); });
  S.push(['Putting the scenes together', function* () { while (MODELS.due('fx')) { yield* sendSome(); yield LOAD_WAIT; } while (!FX.prep()) yield LOAD_REST; sceneJoin(); lookStage(); yield LOAD_REST; sendFind(GL.scene); }, true]);
  more('scenes', 'Putting the scenes together');
  S.push(['Setting up the camera', () => !HOST.session && LENS.warm(GL.renderer) === true, true],
    ['Writing the story', step(() => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
    })],
    ['Writing the story', step(() => buildStory())], ['Writing the story', step(() => { buildSetLabels(); loadTell('labels'); })], ['Writing the story', step(() => buildTimeline())],
    ['Writing the story', step(() => arrLoad())],   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    ['Setting up explore mode', step(() => { buildExplore(); loadTell('explore'); })], ['Setting up explore mode', step(() => bindCanvas())],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', step(() => audioInit())], ['Making the headset panels', step(() => { xrSetup(); loadHold(); })], ['Making the headset panels', loadKinds],
    ['Sending the scenes to the card', sendFirst, true, 30],
    ['Making the headset panels', loadPanels, false, 2], ['Making the headset panels', loadOnce],
    ['Making the headset panels', () => {
      if (typeof PAGECARD === 'object') PAGECARD.look(); LOAD.done = true; loadHold(true); initEnd();
      if (XR.last && XR.on) [XR.main, XR.foot].forEach((P, i) => { P.last = XR.last[i]; });   // (loadPanels: a panel that shows something else by now is painted again)
    }]);
  loadSay();
  if (HOST.session) loadNext(); else loadStep();   // (in a headset the first turn too waits for a frame)
}
//#part frameSets
// (the film layer) a story with one way of the view (TRIP, wayPath): before the sets are laid, explore mode's step along it (HAND, wayHand) and which scales of the one world show now; after them
// the headset bench's switch (benchHide)
function frameSets(at, S, t, dt, xr) {
  if (at === 'before') { if (APP.mode === 'explore') HAND.step(S, dt); TRIP.drive(S); }
  else if (HOST.bench && HOST.bench.ab) benchHide(HOST.bench.ab(KEY + '.hide', ''));
}
//#part frameDraw
// (the film layer) the picture: the light and the backdrop (LOOK), then on the page the lens, unless it is off (a headset is drawn straight)
function frameDraw(S, t, dt, xr) { lookFrame(t, xr); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, t, dt); }
//#part labelEnd
// (the film layer) the page's labels keep left of the ladder of sizes while it shows (placeLabels, wayRuler)
function labelEnd() { return GL.wide && TRIP.ladder && TRIP.ladderOn >= .02 ? TRIP.ladder : window.innerWidth; }
//#part benchHide
// (the film layer) a switch for the headset bench (tools/bench/SPEC.md 23), <key>.hide: names of sets, or of one drawing of a set, that are not drawn, with commas between: 'carpet,virus.skin'.
// Nothing outside a bench job. (What it hid is kept on itself: the load's own frames come before a variable down here is there)
function benchHide(list) {
  if (!list && !benchHide.last) return; const L = (',' + list + ',').toLowerCase();
  for (const k of SET_ORDER) { const g = GL.sets[k] && GL.sets[k].group; if (!g) continue; g.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) { const off = !!list && (L.includes(',' + k + ',') || L.includes(',' + k + '.' + (o.name || '').toLowerCase() + ',')); if (o.userData.lay0 === undefined) o.userData.lay0 = o.layers.mask; o.layers.mask = off ? 0 : o.userData.lay0; } }); }
  benchHide.last = list;
}
