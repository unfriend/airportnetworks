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
const loadPaced = () => !!HOST.session && performance.now() - PACE.at < 150;
function loadBeat(s) {
  s.requestAnimationFrame(() => {
    if (LOAD.gone || LOAD.done || PACE.ses !== s) return;
    PACE.at = performance.now(); PACE.n++; loadBeat(s);
    if (PACE.due) { PACE.due = false; clearTimeout(LOAD.t); LOAD.t = setTimeout(loadStep, 0); }
  });
}
// (wait: the last turn ended waiting for something)
function loadNext(wait) {
  const s = HOST.session || null;
  if (s !== PACE.ses) { PACE.ses = s; if (s) { PACE.at = performance.now(); loadBeat(s); } }
  // (200 ms without a frame: on by the clock, until one comes)
  PACE.due = loadPaced();
  if (!PACE.due && !wait && typeof MessageChannel !== 'undefined') {
    if (!PACE.ch) { PACE.ch = new MessageChannel(); PACE.ch.port1.onmessage = () => { if (!LOAD.gone) loadStep(); }; }
    PACE.ch.port2.postMessage(0); return;
  }
  LOAD.t = setTimeout(PACE.due ? () => { PACE.due = false; loadStep(); } : loadStep, PACE.due ? 200 : 0);
}
let loadRun = null;   // (the generator a step gave, until it is done)
function loadStep() {
  LOAD.t = 0; const t0 = performance.now(), paced = loadPaced(); DIVE_TURN.end = t0 + (paced ? LOAD_MS : 40);
  let rest = false, wait = false;
  while (!LOAD.gone && LOAD.i < LOAD.steps.length && !rest && !diveLate()) {
    const [label, fn, scene] = LOAD.steps[LOAD.i], t1 = performance.now(); let more = false;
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
function loadSay() {
  if (!HOST.progress) return;
  const S = LOAD.steps, now = performance.now(), paced = loadPaced(), next = S[LOAD.i], last = paced && LOAD.i >= S.length - 1, lab = next || last ? (next || S[S.length - 1])[0] : '', w = s => s[3] || 1;
  if (!last && next && paced && now - PACE.said < 250 && PACE.still === !!LOAD.still) return;
  PACE.said = now; PACE.still = !!LOAD.still; let all = 0, on = 0; S.forEach((s, i) => { all += w(s); if (i < LOAD.i) on += w(s); });
  HOST.progress(!next ? all : last ? 0.9999 * all : on + w(next) * Math.min(1, LOAD.part || 0), all, lab, PACE.still);
}
// ---- to the card, before anything shows ----
// All a set draws with goes to the card in the load, so its first frame has only drawing to do: its programs asked for, one a frame, never waited for (in a
// session all of them once all is built: diveAsk), its numbers (at most SEND_MB a frame) and its pictures, a strip at a time; and at the end each thing drawn once with each of its materials (userData.alt: the others it may take), unseen, into a target of its own,
// when its program is ready: the first use of a program costs a frame's time too, and at most one is first used in a frame.
const SEND_MB = 1e6, SEND = { seen: new Set(), ask: [], draw: [], sent: 0, sc: null, cam: null, put: null };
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
// (asking for one takes the page 4 to 5 ms on a Quest 3: a turn of its own)
function* sendAsks(L, on) {
  const r = GL.renderer, n = () => (r.info.programs ? r.info.programs.length : 0);
  for (const p of L) {
    if (loadPaced() && DIVE_TURN.end - performance.now() < LOAD_MS - 1) yield LOAD_REST;
    const q = n(); sendAsk(p); SEND.draw.push(p); on(); yield n() > q ? LOAD_REST : true;
  }
}
function* diveSend(s) {
  const L = sendFind(s), ask = HOST.session ? [] : L.pairs, n = ask.length + L.arrays.length + L.tex.length; let k = 0; const on = () => { LOAD.part = ++k / n; };
  if (HOST.session) SEND.ask.push(...L.pairs);
  yield* sendAsks(ask, on);
  // (a thing nobody sees, of nothing but arrays: three.js sends what a mesh holds before it finds there is nothing to draw)
  const h = SEND.put = SEND.put || Object.assign(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ visible: false })), { frustumCulled: false }), g = h.geometry;
  let b = 0; const go = () => { sendDraw(h); for (const x of Object.keys(g.attributes)) g.deleteAttribute(x); b = 0; };
  for (const a of L.arrays) { const z = (a.data || a).array.byteLength; if (b && b + z > SEND_MB) { go(); yield LOAD_REST; } g.setAttribute(b ? 'a' + k : 'position', a); b += z; on(); }
  if (b) { const z = b; go(); yield sendDone(z) ? LOAD_REST : true; }
  for (const t of L.tex) { yield* sendPicture(t); on(); }
  s.primed = true;
}
// In a session: every program asked for, the scenes' and the panels', one a frame. A browser that keeps a program from an earlier opening has it at once. Where it
// does not (the very first time, after an update, or once other stories' programs have pushed it out), the driver makes it, 60 to 100 ms each on a Quest 3 for the scenes',
// one after the other on the one thread that every frame of the headset goes through too (no KHR_parallel_shader_compile; a Worker's own context holds the frames up as
// long: measured 23 December 2026). No page can cut that up. So they come all together, about 3 s, instead of a halt in every step of the load, and the shell's card stands
// still in the room meanwhile. On a page a set's go with the set: a driver in software would do them all in one task of 6 s
function* diveAsk() {
  const L = SEND.ask.splice(0); let k = 0; if (!L.length) return;
  LOAD.still = true; yield LOAD_REST;
  yield* sendAsks(L, () => { LOAD.part = ++k / L.length; });
  for (let i = 0; i < 6; i++) yield LOAD_REST;   // (the last one's halt comes some frames after it was asked for)
  LOAD.still = false;
}
// (the target as the headset's own is, four samples a pixel and a depth: a driver makes some of a program for the kind of target, and with a plain
// one the first jump to chapter 9 still had two frames of 25 ms)
function sendDraw(o) {
  const r = GL.renderer, sc = SEND.sc = SEND.sc || new THREE.Scene(), rt = SEND.rt = SEND.rt || new THREE.WebGLRenderTarget(4, 4, { samples: HOST.session ? 4 : 0 }), was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;   // (primeRT and the camera that looks away: as primeStep's)
  if (!SEND.cam) { const c = SEND.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 10); c.position.set(0, 1e5, 0); c.lookAt(0, 2e5, 0); c.updateMatrixWorld(); }
  sc.children = GL.scene.children.filter(x => x.isLight).concat(o); r.xr.enabled = false; r.autoClear = false;
  try { r.setRenderTarget(rt); r.render(sc, SEND.cam); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; sc.children = []; }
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
}
// everything drawn once: whatever is ready first, a new program a frame
function* diveFirst() {
  const r = GL.renderer, seen = new Set(), all = SEND.draw.length, t0 = performance.now();
  while (SEND.draw.length) {
    const ready = p => { const q = r.properties.get(p.m).currentProgram; return !q || !q.isReady || q.isReady(); };
    let i = SEND.draw.findIndex(ready); if (i < 0) { if (performance.now() - t0 < 8000) { yield LOAD_WAIT; continue; } i = 0; }
    const { o, m } = SEND.draw.splice(i, 1)[0], g = o.geometry, q = r.properties.get(m).currentProgram, fresh = !!q && !seen.has(q); if (q) seen.add(q);
    // (its uniforms, a few ms of asking and answering: a frame of their own, before its first draw. three.js asks for the driver's words on the program and its
    // two shaders too, 2 to 8 ms each on a Quest 3: while there are frames to keep, only when the driver could not link it)
    if (fresh && q.getUniforms) {
      const D = r.debug, was = D.checkShaderErrors, gl = r.getContext();
      try { if (loadPaced() && q.program && gl.getProgramParameter(q.program, gl.LINK_STATUS)) D.checkShaderErrors = false; q.getUniforms(); } catch (e) { /* asked again as it is drawn */ } finally { D.checkShaderErrors = was; }
      yield LOAD_REST;
    }
    const K = o.isPoints ? THREE.Points : o.isLineSegments ? THREE.LineSegments : o.isLine ? THREE.Line : o.isSprite ? THREE.Sprite : THREE.Mesh, st = K === THREE.Sprite ? new K(m) : new K(g, m), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount;
    st.frustumCulled = false; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
    try { sendDraw(st); } catch (e) { console.warn('dive3: not drawn ahead', e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; }
    LOAD.part = 1 - SEND.draw.length / all; yield fresh ? LOAD_REST : true;
  }
}
// the engine's and the shell's own things in this story's scene (its panels, signs and tips, the controllers' dots, the shell's cards and notes): xrWarm
// has compiled their kinds on a bare triangle, but three.js r187 keys a program by its geometry's normals too, and these are planes and
// balls that have them; so each kind once more as it is drawn, and drawn once with the rest. Kept, as xrWarm's are
function diveKinds() {
  const G = new THREE.Group(), t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), g = new THREE.PlaneGeometry(1, 1), flat = { transparent: true, depthTest: false, depthWrite: false }; t.needsUpdate = true;
  for (const o of [{ map: t, ...flat }, { map: t, ...flat, side: THREE.DoubleSide }, { map: t, transparent: true, alphaTest: 0.1 }, { color: 0xffffff, ...flat }]) G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial(o)));
  if (XR.warmed) XR.warmed.traverse(o => { if (o.material) SEND.draw.push({ o, m: o.material }); });
  XR.warmed2 = G; return { group: G };
}
// the headset's two panels painted and sent before the story's first frame, which would otherwise do both at once (in a session only: a page
// that never enters a headset makes no canvas). They are painted as that frame will want them, in the font it will have, and kept
// if it agrees (XR.last, initEnd); a paint and its sending never share a frame, since the browser draws a canvas only when it is asked for it
function* divePanels() {
  if (!HOST.session) return;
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
// Enter VR and Enter AR are the story's from its last step on, as in every story: xrSetup, which hangs them, runs some turns before it here (the panels
// it makes are painted ahead), and a session begun in between stood without a frame until the story was built, with the Stories
// screen it was asked from lost (xrEnterScene twice). So until then a press does nothing, and a button not yet shown stays unseen
{ const go = xrStart; xrStart = mode => (LOAD.done ? go(mode) : undefined); }
const BTN = [];
function btnHold(over) {
  for (const b of BTN.splice(0)) b.style.display = '';
  if (!over) for (const b of [$('#btnVR'), $('#btnAR')]) if (b.hidden) { b.style.display = 'none'; BTN.push(b); }
}
// The load (src/SPEC.md, section 7): the scene; every set made and the frames composed (diveMake), the data files on their way; they and
// the grain in (diveFetch), the land's heights and the backdrop (diveGround); each level's geometry (buildSet) and it to the card
// (diveSend); then the story, explore mode and the panels, and each thing drawn once (diveFirst). Seeking never builds.
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', function* () { buildScene($('#gl')); yield LOAD_REST; }, true], ['Setting up the scene', diveMake, true],   // (a frame each: the shell's card draws its new words in the next)
   
    ['Fetching the models', diveFetch, true, 40], ['Fetching the models', diveGround, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true, 6], [l, () => diveSend(GL.sets[k]), true, 3]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => diveSend({ group: DIVE.bg }), true], ['Putting the scenes together', () => diveSend(AROUND), true],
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
    ['Making the headset panels', () => xrWarm()],
    ['Making the headset panels', () => diveSend(diveKinds()), true],
    ['Preparing the graphics', diveAsk, true, 10],
    ['Sending the scenes to the card', diveFirst, true, 20],
    ['Making the headset panels', divePanels, true, 2], ['Making the headset panels', diveOnce, true],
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
    LOAD.gone = true; clearTimeout(LOAD.t); SEND.draw.length = 0; SEND.seen.clear(); if (SEND.rt) SEND.rt.dispose(); if (SEND.put) { SEND.put.geometry.dispose(); SEND.put.material.dispose(); } SEND.rt = SEND.put = null; clearTimeout(xrMsg.t);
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
