//#use AUD
// ------------------------------------------------------------- narration --
// Captions only by default. A recording, audio/narration.mp3 in the package (and NARRATION_SYNC in e3_story.js to
// match it), is played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
//#use narrationFile hasNarration
// (audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it do nothing)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); DAF.at = 0; DAF.d = 0; if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go; DAF: a pause, seek or mode change is no slow frame to make up)
  }
}
//#use audioSync
// While the narration plays it is the clock, but only by nudging the story's pace, never by a jump or a hold: the zoom
// never stops or skips while the voice lags or runs ahead (src/SPEC.md, section 1; the engine's audioFollow jumps the
// clock to the sound 0.6 s away and holds it with a stalled one). AUD.follow(t) gives t + 0.2 d for a sound d seconds
// off within 0.6 s, else the sound's place: d is read back from it. While the sound is known to play, the clock also
// keeps the time a slow frame lost to the frame's 0.1 s cap (the sound does not wait for frames; up to 0.5 s a frame),
// then closes what is left at most 25 % faster or slower. A sound more than 4 s off (it stalled, or came back after a
// pause) is moved to the story instead (AUD.seeked: the next sync plays it from the story's place).
const DAF = { at: 0, d: 0 };
function audioFollow() {
  // (a gap over 0.5 s is no slow frame but a pause, a hidden tab or a stall: nothing to make up, never a jump)
  const now = performance.now(), gap = DAF.at ? (now - DAF.at) / 1000 : 0, real = gap > 0.5 ? 0 : Math.max(0, gap), dt = Math.min(0.1, real);
  DAF.at = now;
  if (!AUD || SLIDE.tail) return;
  if (ARR.R) { APP.t = arrFollow(APP.t); return; }   // (an arrangement's own recording: as every story)
  const g = AUD.follow(APP.t) - APP.t;
  if (!g) return;
  APP.t += real - dt;
  const d = (Math.abs(g) < 0.13 ? g / 0.2 : g) - (real - dt);
  if (Math.abs(d) > 4) { AUD.seeked(); DAF.d = 0; return; }
  // (the lag smoothed over about a second: a media element's coarse currentTime would otherwise jitter the pace)
  DAF.d = (DAF.d || 0) + (d - (DAF.d || 0)) * Math.min(1, dt);
  APP.t += clamp(0.5 * DAF.d, -0.25, 0.25) * dt;
}
//#use audioLabel audioToggle SLIDE
// No slideshow here: the story never waits at a chapter's end (src/SPEC.md, section 11, item 6: one shot, no stop). The
// switch reads off and does nothing in this story; the page's row with Next and the switch is hidden (slideDOM).
const slidesOn = () => false;
//#use slideStop slideVoice slideStep slideTail slideSound slideNext
function slideToggle() {}
//#use slideSig SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// the page's slideshow row (Next and the switch): hidden in this story, which never waits (slidesOn); its mark is left
// so the next story's slideDOM shows the row again
function slideDOM() {
  const row = $('#slides');
  if (!row || row.dataset.s === 'dive3') return;
  row.dataset.s = 'dive3'; row.hidden = true;
  const bar = $('#btnNextBar');
  if (bar) bar.hidden = true;
}
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from where the story is: the target and the shown Z both the story's Z now (src/SPEC.md, section 8)
    const z = diveZ(storyT(this.t));
    X.z = z; X.v = 0; X.zt = 0; X.az = 0; X.dE = 0; X.zts = 0; X.zh = 0; diveTarget(z);   // (no move by hand yet: no old ts or h)
    X.t0 = performance.now();
    orbit.cur = storyCam(storyT(this.t)).slice(0, 6); orbit.to = null;
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    if (X.zh) diveTarget(X.ze, 1);   // (a drag, a pinch or the stick cut off by the story: let go, never h: 1 left behind)
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle
// a frame of the story or of explore mode: the engine's own part `frame`, pasted here (22 December 2026) for the one line
// that differs, the lens's (LENS, src/sets/lens.js); a change to the engine's part is brought over by hand (test L). The story's hooks: frameLife() (a life-size view, which stands neither further
// back nor shifted: the PET scanner's), frameLow(vn, ke) (more of explore's view eased: LOW, where the story has it) and
// frameFloor(S) (passthrough: the story's own floor hidden)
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
    const v = storyCam(ts);
    GL.nf = v[6];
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
    for (let i = 0; i < 6; i++) EXV[i] = orbit.cur[i];
    if (xr) xrPlace(orbit.cur, dt); else { applyCamera(EXV); keepCamera(S, null); }
  }
  frameFloor(S);   // (in passthrough the room's own floor, where the story has one of its own)
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  // (dive3's one changed line: on the page the lens draws the frame, unless it is off; in a headset always straight. It has the
  // sets' time: the story's own in the story, the wall clock in explore, so its grain and haze go on there)
  if (GL.renderer.xr.isPresenting || !LENS.draw(GL.renderer, GL.scene, GL.camera, DIVE.z, tSet, dt)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}
//#use applyTheme LOAD
// ------------------------------------------------------------- the load --
// (src/SPEC.md, section 7) The steps of LOAD run in turns. In a headset you move your head while the loading card stands there, so
// a turn is LOAD_MS after a frame of the session's own, begun once that frame has been handed over, and the next waits for the next frame; a
// page without a session, or whose session shows no frames (put away, or a test's), works 40 ms at a time as every story does.
// A step gives: false, it is done; true, more to do in this turn or the next; LOAD_REST, enough for one frame (it has sent the card much): the turn is
// over where there are frames to keep, else it goes on; LOAD_WAIT, it waits for a file or the driver: the turn is over; or a generator, which gives
// the same (nothing: true) at each yield and stops where the turn ends (diveLate, dive.js).
// Without frames to keep, a turn follows the last by a message, not a timer: a tab in the background wakes its timers once a second only.
const LOAD_REST = 'rest', LOAD_WAIT = 'wait', LOAD_MS = 4, PACE = { ses: null, at: -1e9, due: false, said: 0, still: false, n: 0, ch: null };
const loadPaced = () => !!HOST.session && performance.now() - PACE.at < (ASK.cur ? 3000 : 150);   // (a program on its way holds the frames up: they come again)
function loadBeat(s) {
  s.requestAnimationFrame(() => {
    if (LOAD.gone || LOAD.done || PACE.ses !== s) return;
    PACE.at = performance.now(); PACE.n++; askFrame(s, PACE.at); loadBeat(s);
    if (PACE.due) { PACE.due = false; clearTimeout(LOAD.t); LOAD.t = setTimeout(loadStep, 0); }
  });
}
// (wait: the last turn ended waiting for something)
function loadNext(wait) {
  const s = HOST.session || null;
  if (s !== PACE.ses) { PACE.ses = s; if (s) { PACE.at = performance.now(); loadBeat(s); } }
  // (200 ms without a frame: on by the clock, until one comes; and at once while a program holds the frames up: the building needs neither them nor the card)
  PACE.due = loadPaced();
  if (!PACE.due && !wait && typeof MessageChannel !== 'undefined') {
    if (!PACE.ch) { PACE.ch = new MessageChannel(); PACE.ch.port1.onmessage = () => { if (!LOAD.gone) loadStep(); }; }
    PACE.ch.port2.postMessage(0); return;
  }
  LOAD.t = setTimeout(PACE.due ? () => { PACE.due = false; loadStep(); } : loadStep, PACE.due ? (ASK.cur && !wait ? 6 : 200) : 0);
}
let loadRun = null;   // (the generator a step gave, until it is done)
function loadStep() {
  LOAD.t = 0; const t0 = performance.now(), paced = loadPaced(); DIVE_TURN.end = t0 + (paced ? LOAD_MS : 40);
  let rest = askTurn(), wait = false;
  while (!LOAD.gone && LOAD.i < LOAD.steps.length && !rest && !diveLate()) {
    const [label, fn, scene, , card] = LOAD.steps[LOAD.i], t1 = performance.now(); let more = false;
    if (card && ASK.cur && paced) { wait = true; break; }   // (the card is busy with a program: what is sent it now would only wait there)
    try {
      do {
        const r = loadRun ? loadRun.next() : fn(), v = loadRun ? r.value : r;
        if (loadRun) { more = !r.done; if (!more) loadRun = null; } else if (r && typeof r.next === 'function') { loadRun = r; more = true; } else more = r === true || r === LOAD_REST || r === LOAD_WAIT;
        wait = more && v === LOAD_WAIT; rest = wait || (more && paced && v === LOAD_REST);
      } while (more && !rest && !diveLate() && loadRun);
    } catch (err) {
      DIVE_TURN.end = Infinity;
      if (!scene) throw err;
      console.error(err);
      $('#nogl').style.display = 'grid';
      $('#loading').classList.add('gone');
      return;
    }
    LOAD.ms.push([label, Math.round(10 * (performance.now() - t1)) / 10]);
    if (!more) { LOAD.i++; LOAD.part = 0; }
    loadSay();
  }
  DIVE_TURN.end = Infinity;
  if (!LOAD.gone && LOAD.i < LOAD.steps.length) loadNext(wait);
}
// how far it is: a step counts as long as it takes (its fourth number, measured on a Quest 3), and what is done of it by itself (LOAD.part, 0 to
// 1). In a headset at most four times a second, since the shell draws its card and sends it whole for each new word or number. And there the card has its last
// words and its full bar before the last step, so that it stays as it is over the story's first frames, where it fades: those have enough to do
// (while programs come that this device has not kept, frames are lost in tens: the shell's card then stands still in the room, where it stays put through them)
const loadStill = () => loadPaced() && ASK.k > .3 && (ASK.texts > 0 || !!ASK.cur);
function loadSay() {
  if (!HOST.progress) return;
  const S = LOAD.steps, now = performance.now(), paced = loadPaced(), next = S[LOAD.i], last = paced && LOAD.i >= S.length - 1, lab = next || last ? (next || S[S.length - 1])[0] : '', w = s => s[3] || 1;
  if (!last && next && paced && now - PACE.said < 250 && PACE.still === loadStill()) return;
  PACE.said = now; PACE.still = loadStill(); let all = 0, on = 0; S.forEach((s, i) => { all += w(s); if (i < LOAD.i) on += w(s); });
  HOST.progress(!next ? all : last ? 0.9999 * all : on + w(next) * Math.min(1, LOAD.part || 0), all, lab, PACE.still);
}
// ---- to the card, before anything shows ----
// All a set draws with goes to the card in the load, so its first frame has only drawing to do: its programs asked for, one a frame, never waited for (in a
// session from its first second on, one at a time: askTurn), its numbers (at most SEND_MB a frame) and its pictures, a strip at a time; and at the end each thing drawn once with each of its materials (userData.alt: the others it may take), unseen, into a target of its own,
// when its program is ready: the first use of a program costs a frame's time too, and at most one is first used in a frame.
const SEND_MB = 1e6, SEND = { seen: new Set(), draw: [], sent: 0, sc: null, cam: null, put: null };
const sendDone = n => { SEND.sent += n; if (SEND.sent < SEND_MB) return false; SEND.sent = 0; return true; };
function sendFind(s) {
  const L = { pairs: [], arrays: [], tex: [] }, one = (v, to) => { if (v && !SEND.seen.has(v)) { SEND.seen.add(v); to.push(v); } }, geo = g => { for (const k in g.attributes) { const a = g.attributes[k]; if (!SEND.seen.has(a.data || a)) { SEND.seen.add(a.data || a); L.arrays.push(a); } } };
  s.group.traverse(o => {
    if (!o.geometry || !o.material) return; geo(o.geometry);
    for (const m of [].concat(o.material, o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [])) {
      if (!m || !m.isMaterial) continue; L.pairs.push({ o, m }); one(m.map, L.tex);
      for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v && v.isTexture) one(v, L.tex); }
    }
  });
  for (const g of s.prime || []) if (g && g.attributes) geo(g);
  L.tex = L.tex.filter(t => t.version > 0 && t.image && !t.isRenderTargetTexture); return L;
}
// a stand-in for the scene with its lights, holding one thing under one material. The shell's compile asks each program for its uniforms at once,
// as r128 did (three-compat.js, link), and that waits until the driver has linked it, 5 to 10 ms on a Quest 3: so while it runs
// the program has none to give (link looks first), and it is asked in diveFirst, when it is ready
function sendAsk({ o, m }) {
  const r = GL.renderer, hid = [], sc = SEND.sc = SEND.sc || new THREE.Scene();
  sc.children = GL.scene.children.filter(x => x.isLight).concat({ traverse: f => {
    const m0 = o.material; o.material = m; try { f(o); } finally { o.material = m0; }
    const q = r.properties.get(m).currentProgram; if (q && q.getUniforms) { hid.push([q, q.getUniforms]); q.getUniforms = null; }
  }, traverseVisible() {} });
  try { r.compile(sc, GL.camera); } catch (e) { /* made at its first use instead */ } finally { sc.children = []; for (const [q, f] of hid) q.getUniforms = f; }
}
function* diveSend(s) {
  const L = sendFind(s), n = L.arrays.length + L.tex.length || 1; let k = 0; const on = () => { LOAD.part = ++k / n; };
  ASK.q.push(...L.pairs); if (!HOST.session) yield* askRest();
  // (a thing nobody sees, of nothing but arrays: three.js sends what a mesh holds before it finds there is nothing to draw)
  const h = SEND.put = SEND.put || Object.assign(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ visible: false })), { frustumCulled: false }), g = h.geometry;
  let b = 0; const go = () => { sendDraw(h); for (const x of Object.keys(g.attributes)) g.deleteAttribute(x); b = 0; };
  for (const a of L.arrays) { const z = (a.data || a).array.byteLength; if (b && b + z > SEND_MB) { go(); yield LOAD_REST; } g.setAttribute(b ? 'a' + k : 'position', a); b += z; on(); }
  if (b) { const z = b; go(); yield sendDone(z) ? LOAD_REST : true; }
  for (const t of L.tex) { yield* sendPicture(t); on(); }
  s.primed = true;
}
// ---- the programs, one after the other ----
// A browser that keeps a program from an earlier opening has it at once. Where it does not (the very first time, after an update, or once other stories'
// programs have pushed it out) the driver makes it: 26 ms and 4.5 for every hundred of its corners' operations on a Quest 3, on the one thread that every frame of the
// headset goes through too (no KHR_parallel_shader_compile there; a Worker's own context holds the frames up as long: measured 23 December 2026).
// No page can cut that up, and asked for one a frame they piled up to one halt of 1.3 s. So in a session one is asked for, waited for without a call that blocks, and
// followed by three quiet frames at least before the next; and by more, so that in no second more than a sixth of the frames is lost to them (ASK_LOST): the longest that
// still fits goes next. The first three are the shortest: they tell whether the browser has kept them. If it has (askKept: every opening but the first), hardly any costs a frame, and
// they go in the levels' order, each after a second in which nothing at all was lost, or .6 s after the last: now and then it has not kept one after all, and two of those in one second would be felt.
// To have the time for that they begin with the load, while the files still come: data/shaders.bin, the first file in, holds the texts of all that the sets
// will draw with, and how long each takes a Quest 3 (src/shaders.mjs writes it; one it does not know, or knows and nobody uses, costs time, never a fault).
// ASK.q: what is to ask for, { o, m } (a thing and its material) or { v, f } (a text); cur: the one on its way; k: how long they take, of what the
// headset's measure says, the middle one of the last three (next to nothing where they are kept: nobody waits then); log: [when, what it should have taken, what it took, ms, k] each, for whoever measures; lost: [when, how many frames], for the last second; went: when the last was asked for (after 1.5 s of waiting for a calmer moment the next goes all the same)
const ASK_LOST = .17, ASK = { q: [], cur: null, own: [], o: null, texts: 0, done: new Set(), k: 1, ms: new Map(), ks: [], log: [], went: 0, last: 0, per: 0, gaps: [], quiet: 0, lost: [] };
const askCost = p => p.ms || (p.ms = ASK.ms.get(p.v || p.m.vertexShader) || 20);   // (a set's own thing may ask before its text's turn; 20: three.js's own)
function askFrame(s, t) {
  const A = ASK, gap = t - A.last; A.last = t; if (!(gap > 0 && gap < 5000)) return;
  A.gaps.push(gap); if (A.gaps.length > 15) A.gaps.shift(); A.per = Math.max(A.gaps.slice().sort((a, b) => a - b)[A.gaps.length >> 1], s.frameRate > 0 ? 1000 / s.frameRate : 0);   // (what the frames do, where it is slower than what the session says)
  const n = Math.round(gap / A.per) - 1; if (n > 0) { A.quiet = 0; A.lost.push([t, n]); if (A.cur) A.cur.lost += n; } else A.quiet++;
}
// may the next one go: so that no second of what was and what is to come has lost more than its sixth (one that alone takes more: after a whole second without)
const askKept = () => ASK.ks.length > 2 && ASK.k < .35;
function askMay(ms, quiet = 3) {
  const A = ASK, now = performance.now(), n = Math.round(ms / A.per), all = askKept() ? 0 : ASK_LOST * 1000 / A.per; if (A.quiet < quiet) return false;
  while (A.lost.length && A.lost[0][0] < now - 1000) A.lost.shift(); let l = 0; for (const x of A.lost) if (x[0] > now + ms - 1000) l += x[1];
  return l === 0 || l + n <= all || now - A.went > (all ? 1500 : 600);
}
// has the driver linked it: by the extension's own word, or by a mark set after it in the card's list of things to do; neither waits
function askLinked(c) {
  const gl = GL.renderer.getContext(), t = performance.now() - c.t0; if (t > 3000) return true;
  if (!c.sync) return c.q && c.q.isReady && c.ext ? c.q.isReady() : t > 100;
  return gl.getSyncParameter(c.sync, gl.SYNC_STATUS) === gl.SIGNALED;
}
// a turn's part of it, at the turn's beginning: true when that was enough for one frame
function askTurn() {
  const A = ASK, r = GL.renderer; if (!HOST.session) askDrop(); if (!r || !loadPaced()) return false; let c = A.cur;   // (out of the headset in the middle of the load: a page waits for no program)
  if (c) {
    if (!c.at) { if (!askLinked(c)) return false; askUnmark(c); c.at = performance.now(); return false; }   // (the frame after the halt still counts to it)
    const took = c.lost * A.per; A.ks.push(Math.max(.02, Math.min(3, took / c.ms))); if (A.ks.length > 3) A.ks.shift(); A.k = A.ks.slice().sort((a, b) => a - b)[A.ks.length >> 1];
    A.log.push([Math.round(c.t0), Math.round(c.ms), Math.round(took), +A.k.toFixed(2)]); A.cur = null; askWords(c.q); return true;
  }
  while (A.q.length && !diveLate()) {
    const kept = askKept(), way = A.ks.length < 3 ? -1 : 1; let i = -1; if (kept) i = askMay(askCost(A.q[0]) * A.k) ? 0 : -1; else A.q.forEach((p, j) => { if ((i < 0 || way * askCost(p) > way * askCost(A.q[i])) && askMay(askCost(p) * A.k)) i = j; }); if (i < 0) return false;
    const p = A.q.splice(i, 1)[0], ms = askCost(p); if (p.v) A.texts--;
    const n = r.info.programs.length, m = p.m || askOwn(p); sendAsk(p.m ? p : { o: A.o, m }); if (p.o) SEND.draw.push(p); if (r.info.programs.length === n) continue;   // (it was there already)
    const gl = r.getContext(), ext = r.extensions.has('KHR_parallel_shader_compile'), sync = !ext && gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null; gl.flush();
    A.went = performance.now(); A.cur = { q: r.properties.get(m).currentProgram, ms, t0: performance.now(), at: 0, lost: 0, ext, sync }; return true;
  }
  return false;
}
// a material of nothing but a text, for the program it makes: the sets' own find it by their text. They go once the sets' are asked for (askEnd)
function askOwn({ v, f }) {
  if (!ASK.o) { ASK.o = new THREE.Mesh(new THREE.BufferGeometry()); ASK.o.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); }
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: v, fragmentShader: f, uniforms: {} }); ASK.own.push(m); return m;
}
function askEnd() { askDrop(); for (const m of ASK.own.splice(0)) m.dispose(); ASK.o = null; }
function askUnmark(c) { if (c.sync) GL.renderer.getContext().deleteSync(c.sync); c.sync = null; }
function askDrop() { if (ASK.cur) askUnmark(ASK.cur); ASK.cur = null; }   // (the one on its way is waited for no more)
// a program's uniforms, a few ms of asking and answering: a frame of their own, before its first draw. three.js asks for the driver's words on the program and its two
// shaders too, 2 to 8 ms each on a Quest 3: while there are frames to keep, only when the driver could not link it
function askWords(q) {
  if (!q || !q.getUniforms || ASK.done.has(q)) return false; ASK.done.add(q);
  const r = GL.renderer, D = r.debug, was = D.checkShaderErrors, gl = r.getContext();
  try { if (loadPaced() && q.program && gl.getProgramParameter(q.program, gl.LINK_STATUS)) D.checkShaderErrors = false; q.getUniforms(); } catch (e) { /* asked again as it is drawn */ } finally { D.checkShaderErrors = was; }
  return true;
}
// the texts are in: D3 has them to look up, and the asking begins; on a page with all of them, a turn each (a driver there makes them side by side, and nobody waits for one)
function* askTexts() {
  const list = FORMS.table('shaders.list'), ms = FORMS.table('shaders.ms') || []; D3.given(list, FORMS.table('shaders.of')); list.forEach(([v, f], i) => { ASK.ms.set(v, Math.max(ms[i], ASK.ms.get(v) || 0)); ASK.q.push({ v, f, ms: ms[i] }); }); ASK.texts = list.length;
  if (!HOST.session) yield* askRest();
}
function* askRest() { while (ASK.q.length) { const p = ASK.q.shift(), m = p.m || askOwn(p); if (p.v) ASK.texts--; sendAsk(p.m ? p : { o: ASK.o, m }); if (p.o) SEND.draw.push(p); yield true; } }
// (the target as the headset's own is, four samples a pixel and a depth: a driver makes some of a program for the kind of target, and with a plain
// one the first jump to chapter 9 still had two frames of 25 ms)
function sendDraw(o, cam) {
  const r = GL.renderer, sc = SEND.sc = SEND.sc || new THREE.Scene(), rt = SEND.rt = SEND.rt || new THREE.WebGLRenderTarget(4, 4, { samples: HOST.session ? 4 : 0 }), was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;   // (primeRT and the camera that looks away: as primeStep's)
  if (!SEND.cam) { const c = SEND.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 10); c.position.set(0, 1e5, 0); c.lookAt(0, 2e5, 0); c.updateMatrixWorld(); }
  sc.children = GL.scene.children.filter(x => x.isLight).concat(o); r.xr.enabled = false; r.autoClear = false;
  try { r.setRenderTarget(rt); r.render(sc, cam || SEND.cam); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; sc.children = []; }
}
// a picture in strips of at most a quarter of SEND_MB's bytes a call to the card, its smaller copies made after the last
function* sendPicture(t) {
  const r = GL.renderer, im = t.image, d = im.data, deep = t.isDataArrayTexture ? im.depth : 1, red = t.format === THREE.RedFormat, B = red ? 1 : 4, bytes = im.width * im.height * B;   // (one number a texel or four)
  if (!d || !t.source || !r.capabilities.isWebGL2 || !r.state.pixelStorei || !red && t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType || t.flipY || t.premultiplyAlpha) { r.initTexture(t); yield sendDone(bytes * deep) ? LOAD_REST : true; return; }
  const gl = r.getContext(), S = r.state, F = red ? gl.RED : gl.RGBA, T = deep > 1 || t.isDataArrayTexture ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, rows = Math.max(1, Math.min(im.height, Math.floor(SEND_MB / 4 / (im.width * B))));
  // (its room on the card alone: three.js makes the smaller copies at once, of a picture that has nothing in it yet, 14 to 18 ms of the card's time for the largest.
  // Told that they come one by one it makes room for them and leaves them alone; they are made below, once the picture is in)
  const small = t.generateMipmaps, had = t.mipmaps; if (small) { t.mipmaps = []; for (let w = im.width, h = im.height; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { t.mipmaps.push({ width: w, height: h }); if (w * h === 1) break; } t.generateMipmaps = false; }
  t.source.dataReady = false; try { r.initTexture(t); } finally { t.source.dataReady = true; t.mipmaps = had; t.generateMipmaps = small; }
  const x = r.properties.get(t).__webglTexture; yield LOAD_REST;
  for (let z = 0; z < deep; z++) for (let y = 0; y < im.height; y += rows) {
    const n = Math.min(rows, im.height - y), part = d.subarray(B * im.width * (y + im.height * z), B * im.width * (y + n + im.height * z));
    S.bindTexture(T, x); S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); S.pixelStorei(gl.UNPACK_ALIGNMENT, B); S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    if (T === gl.TEXTURE_2D) gl.texSubImage2D(T, 0, 0, y, im.width, n, F, gl.UNSIGNED_BYTE, part); else gl.texSubImage3D(T, 0, 0, y, z, im.width, n, 1, F, gl.UNSIGNED_BYTE, part);
    yield sendDone(part.byteLength) ? LOAD_REST : true;
  }
  if (t.generateMipmaps) { S.bindTexture(T, x); gl.generateMipmap(T); yield LOAD_REST; }
  else for (let k = 1; k < had.length; k++) { S.bindTexture(T, x); gl.texSubImage2D(T, k, 0, 0, had[k].width, had[k].height, F, gl.UNSIGNED_BYTE, had[k].data); }   // (or its own: a third of its bytes together, sets/blanket.js)
}
// everything drawn once, whatever is ready first, a new program a frame; and what is still to be asked for waited for (a very first opening: some seconds)
function* diveFirst() {
  const r = GL.renderer, seen = new Set(), t0 = performance.now(); let n = 0, left = () => SEND.draw.length + ASK.q.length + (ASK.cur ? 1 : 0);
  while (left()) {
    if (!HOST.session) yield* askRest();
    const ready = p => { const q = r.properties.get(p.m).currentProgram; return !q || !q.isReady || q.isReady(); };
    let i = ASK.cur ? -1 : SEND.draw.findIndex(ready); if (i < 0) { if (loadPaced() ? left() && !(SEND.draw.length && !ASK.q.length && !ASK.cur && performance.now() - t0 > 20000) : performance.now() - t0 < 8000) { yield LOAD_WAIT; continue; } i = 0; if (!SEND.draw.length) break; }
    const { o, m } = SEND.draw.splice(i, 1)[0], g = o.geometry, q = r.properties.get(m).currentProgram, fresh = !!q && !seen.has(q); if (q) seen.add(q);
    if (fresh && askWords(q)) yield LOAD_REST;
    const K = o.isPoints ? THREE.Points : o.isLineSegments ? THREE.LineSegments : o.isLine ? THREE.Line : o.isSprite ? THREE.Sprite : THREE.Mesh, st = K === THREE.Sprite ? new K(m) : new K(g, m), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount;
    st.frustumCulled = false; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
    try { sendDraw(st); } catch (e) { console.warn('dive3: not drawn ahead', e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; }
    n++; LOAD.part = n / (n + left()); yield fresh ? LOAD_REST : true; if (fresh && !HOST.session) yield* diveDone();
  }
  askEnd();
}
// on a page: all that the card has been given done, asked without waiting for it, before the next is given. A driver may make a program ready only as it first draws with it, and
// one in software takes 5 s for all: its lens then reads a few pixels of the first frame back, which waits for everything before them, and that was one task of 4.5 s
function* diveDone() {
  const gl = GL.renderer.getContext(), t0 = performance.now(); if (!gl.fenceSync || HOST.session) return;
  const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t0 < 12000) yield LOAD_WAIT; gl.deleteSync(s);
}
// the engine's and the shell's own things in this story's scene (its panels, signs and tips, the controllers' dots, the shell's cards and notes): xrWarm
// has compiled their kinds on a bare triangle, but three.js r187 keys a program by its geometry's normals too, and these are planes and
// balls that have them; so each kind once more as it is drawn, and drawn once with the rest. Kept, as xrWarm's are
function diveKinds() {
  const G = new THREE.Group(), t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), g = new THREE.PlaneGeometry(1, 1), flat = { transparent: true, depthTest: false, depthWrite: false }; t.needsUpdate = true;
  for (const o of [{ map: t, ...flat }, { map: t, ...flat, side: THREE.DoubleSide }, { map: t, transparent: true, alphaTest: 0.1 }, { color: 0xffffff, ...flat }]) G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial(o)));
  if (XR.warmed) XR.warmed.traverse(o => { if (o.material && !o.isMesh) ASK.q.push({ o, m: o.material }); });   // (its triangles' programs, which have no normals, nothing here draws with)
  XR.warmed2 = G; return { group: G };
}
// the headset's two panels painted and sent before the story's first frame, which would otherwise do both at once (in a session only: a page
// that never enters a headset makes no canvas). They are painted as that frame will want them, in the font it will have, and kept
// if it agrees (XR.last, initEnd); a paint and its sending never share a frame, since the browser draws a canvas only when it is asked for it
function* divePanels() {
  if (!HOST.session) return;
  // (does the room show? the story hears it only as it takes the session over, xrAdopt, and all that is made ready from here on is ready for the one or the other)
  { const s = HOST.session, b = s.environmentBlendMode; XR.clear = !(b && b !== 'opaque') && HOST.mode !== 'immersive-ar'; }
  if (document.fonts && !XR.fontOK) { let in_ = false; Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => { XR.fontOK = 1; TXW.clear(); }).catch(() => {}).then(() => { in_ = true; }); const t0 = performance.now(); while (!in_ && performance.now() - t0 < 1500) yield LOAD_WAIT; }
  if (APP.mode === 'story') updateStoryDOM(storyT(APP.t)); XR.last = [];
  for (const P of [XR.main, XR.foot]) {
    yield LOAD_REST; panelLook(P, performance.now(), true); yield LOAD_REST; yield LOAD_REST; GL.renderer.initTexture(P.tex); XR.last.push(P.last);
    yield LOAD_REST; if (P.back && P.back.t === undefined) panelBackDraw(P.back, true);
  }
}
// the first frame gone through once, a part a turn and unseen (in a session): it took 12 ms on a Quest 3, most of them the browser compiling what had
// never run and three.js meeting each thing for the first time. All it sets, the frame itself sets again
function* diveOnce() {
  if (!HOST.session || APP.mode !== 'story') return;
  const r = GL.renderer, ts = storyT(APP.t), S = storyState(ts, storyOwn()); storyCam(ts); yield LOAD_REST;
  // (the clear stays the loading card's: in AR your room, not the sky)
  const c = r.getClearColor(new THREE.Color()), k = r.getClearAlpha(); try { updateSets(S, ts, 0, true); updateLight(true); } finally { r.setClearColor(c, k); } yield LOAD_REST;
  sendDraw(GL.rig); yield LOAD_REST;
}
// The whole fall gone through once, unseen (in a session). What the story would else use for the first time on the way: a program in another of its states (it blends, or its
// edges are smooth), a list of corners or a picture that only a later level draws with, code of ours that has never run. Each of them once cost a Quest 3 one frame of 50 to
// 90 ms, near the nucleus, and never again. shaders.at: the fewest places at which all of it is met (src/shaders.mjs). There each frame is set as the story sets it, and
// the world drawn from the seat onto the few points of SEND.rt; as calm as the programs come: no more frames lost in a second than for them
function* diveThrough() {
  if (!HOST.session || APP.mode !== 'story') return; const r = GL.renderer, L = FORMS.table('shaders.at') || {}, c = r.getClearColor(new THREE.Color()), k = r.getClearAlpha(), cam = new THREE.PerspectiveCamera(100, 1, .05, 50);
  const set = t => { const S = storyState(t, storyOwn()); try { updateSets(S, t, 0, true); } finally { r.setClearColor(c, k); } }; set(storyT(APP.t)); yield LOAD_REST; const at = L[DIVE.ar ? 'ar' : 'vr'] || []; let n = 0;
  for (const Z of at) {
    const t0 = performance.now(); while (loadPaced() && !askMay(20, 1) && performance.now() - t0 < 1500) yield LOAD_WAIT;
    set(diveTAt(Z)); yield true;
    cam.position.copy(D3.u.uSeat.value).applyMatrix4(DIVE.root.matrixWorld); cam.up.set(0, 1, 0); cam.lookAt(DIVE.root.getWorldPosition(new THREE.Vector3())); cam.updateMatrixWorld(); sendDraw(GL.world, cam); LOAD.part = ++n / at.length; yield LOAD_REST;
  }
}
// Enter VR and Enter AR are the story's from its last step on, as in every story: xrSetup, which hangs them, runs some turns before it here (the panels
// it makes are painted ahead), and a session begun in between stood without a frame until the story was built, with the Stories
// screen it was asked from lost (xrEnterScene twice). So until then a press does nothing, and a button not yet shown stays unseen
{ const go = xrStart; xrStart = mode => (LOAD.done ? go(mode) : undefined); }
const BTN = [];
function btnHold(over) {
  for (const b of BTN.splice(0)) b.style.display = '';
  if (!over) for (const b of [$('#btnVR'), $('#btnAR')]) if (b.hidden) { b.style.display = 'none'; BTN.push(b); }
}
// The load (src/SPEC.md, section 7): the scene; every set made and the frames composed (diveMake), the data files on their way; the programs' texts first,
// and their asking begun (askTexts, askTurn); the grain and the land's heights in (diveFetch, diveGround), the backdrop; then level by level, as soon as its own files are in, its geometry
// (buildSet) and it to the card (diveSend); then the story, explore mode and the panels, and each thing drawn once, as its program comes (diveFirst). Seeking never builds.
// A step's fifth: it gives the card something to do, and waits while a program is on its way there
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', function* () { buildScene($('#gl')); yield LOAD_REST; }, true], ['Setting up the scene', diveMake, true],   // (a frame each: the shell's card draws its new words in the next)
    ['Fetching the models', () => diveFetch(['shaders']), true, 5], ['Fetching the models', askTexts, true], ['Fetching the models', () => diveFetch(['places', 'earth']), true, 20], ['Fetching the models', diveGround, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => diveFetch(diveNeeds(k)), true, 2], [l, () => buildSet(k), true, 6], [l, () => diveSend(GL.sets[k]), true, 3, true]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => diveSend({ group: DIVE.bg }), true, 1, true], ['Putting the scenes together', () => diveSend(AROUND), true, 1, true],
    ['Setting up the camera', () => !!(LENS.warm && !GL.renderer.xr.isPresenting && LENS.warm(GL.renderer)), true],
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
    }],
    ['Writing the story', () => { buildStory(); }],
    ['Writing the story', () => {
      buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],
    ['Making the headset panels', () => { audioInit(); xrSetup(); btnHold(); }],
    // (its kinds of material made, and asked for one by one with the rest, diveKinds: not all at once)
    ['Making the headset panels', () => { const r = GL.renderer, go = r.compile; r.compile = () => {}; try { xrWarm(); } finally { r.compile = go; } }],
    ['Making the headset panels', () => diveSend(diveKinds()), true, 1, true],
    ['Making the headset panels', divePanels, true, 2, true],
    ['Preparing the graphics', diveFirst, true, 40], ['Preparing the graphics', diveThrough, true, 2, true], ['Preparing the graphics', diveOnce, true, 1, true],
    ['Making the headset panels', function* () { yield LOAD_REST; LOAD.done = true; btnHold(true); initEnd(); }]);   // (a frame first, for the card's last words)
  loadSay();
  if (HOST.session) loadNext(); else loadStep();   // (in a headset the first turn too waits for a frame)
}
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
//#use @init
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&z=<Z> (the target: log10 of the view's width in metres), &now (no walk: there at once)
    if (hp.has('z')) diveTarget(parseFloat(hp.get('z')));
    if (hp.has('now')) { X.z = X.ze; X.v = 0; }
    renderAll();
  }
//#use initGo
  if (XR.last && XR.on) [XR.main, XR.foot].forEach((P, i) => { P.last = XR.last[i]; });   // (divePanels: a panel that shows something else by now is painted again)
}
// (asked for in a job of its own, once this whole program has returned: a browser with someone listening in notes for each timer where it
// was set, and to find the line in a function of 900 KB took it 23 ms on a Quest 3)
Promise.resolve().then(() => { if (!LOAD.gone) LOAD.t = setTimeout(init, 40); });

//#use ARR

// what the app shell needs to change story (the same contract as stories/<key>.js)
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state explore's target, and there are no effects
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // (the engine's storyReturn lines for info and openStories, carried in this story's own copy of
  // the object, which keeps its own dispose: dive, its source, is still on tools/packages/check.mjs's INFO_TODO, a list a
  // new story never joins)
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
  // for tests and the browser console: HOST.cur.peek('APP.t')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); ASK.q.length = 0; askEnd(); SEND.draw.length = 0; SEND.seen.clear(); if (SEND.rt) SEND.rt.dispose(); if (SEND.put) { SEND.put.geometry.dispose(); SEND.put.material.dispose(); } SEND.rt = SEND.put = null; clearTimeout(xrMsg.t);
    if (PACE.ch) { PACE.ch.port1.onmessage = null; PACE.ch.port1.close(); PACE.ch = null; } btnHold(true);
    // (drawn once in the load, so on the card: xrWarm's shapes, and diveKinds' whole; xrWarm's own materials stay, as in every story, for their programs)
    for (const w of [XR.warmed, XR.warmed2]) if (w) w.traverse(o => { if (o.geometry) o.geometry.dispose(); if (w === XR.warmed2 && o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    if (GL.mo) GL.mo.disconnect();
    LENS.dispose();
    if (ZPANEL.el) ZPANEL.el.remove();   // (the read-out added to the shell's panel)
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
    if (FORMS.dispose) FORMS.dispose();   // (last: the pictures and the data files, those still on their way too)
  },
};
}));
