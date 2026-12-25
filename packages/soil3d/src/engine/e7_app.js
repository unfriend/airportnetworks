//#extend -frame -init -loadStep -warm
// The default app (tools/engine/defaults/e7_app.js) with four of its parts as this story's own (23 December 2026: a
// change to the engine's parts is brought over by hand): frame, for the one world, the light and the lens (sets/world.js, engine/e2_scene.js,
// sets/lens.js), its own lines marked; init and loadStep, and warm left out, for a load that keeps a headset's frames
// (below, "turns"; The future, remade: its src/SPEC.md, section 7).
// a frame of the story or of explore mode. The story's hooks: frameLife() (a life-size view, which stands neither further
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
    wayMove(dt); const ov = exploreView();   // (this story's own line: three of explore mode's views turn the world, not the camera, engine/e4_explore.js)
    for (let i = 0; i < 6; i++) EXV[i] = ov[i];
    if (xr) xrPlace(ov, dt); else { applyCamera(EXV); keepCamera(S, null); }
  }
  frameFloor(S);   // (in passthrough the room's own floor, where the story has one of its own)
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  if (APP.mode === 'explore') wayStep(S, dt); else wayLeave();   // (this story's own lines: explore mode's way through the same world, engine/e4_explore.js;
  TRIP.drive(S);   // which scales of the one world show now, sets/world.js)
  updateSets(S, tSet, dt, APP.mode === 'story');
  if (HOST.bench && HOST.bench.ab) benchHide(HOST.bench.ab('soil3d.hide', ''));
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  // (this story's own lines: the light and the backdrop; on the page the lens
  // draws the frame, unless it is off; in a headset always straight)
  lookFrame(tSet, xr);
  if (xr || !LENS.draw(GL.renderer, GL.scene, GL.camera, tSet, dt)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}

// A switch for the headset bench (tools/bench/SPEC.md 23): names of sets, or of one drawing of a set, that are not drawn, with commas between:
// 'carpet,virus.skin'. Nothing outside a bench job
function benchHide(list) {   // (what it hid is kept on itself: the load's own frames come before a variable down here is there)
  if (!list && !benchHide.last) return; const L = (',' + list + ',').toLowerCase();
  for (const k of SET_ORDER) { const g = GL.sets[k] && GL.sets[k].group; if (!g) continue; g.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) { const off = !!list && (L.includes(',' + k + ',') || L.includes(',' + k + '.' + (o.name || '').toLowerCase() + ',')); o.layers.mask = off ? 0 : o.userData.lay0 || (o.userData.lay0 = o.layers.mask || 1); } }); }
  benchHide.last = list;
}

// ---- turns ----
// (The future, remade: its src/SPEC.md, section 7) In a headset you move your head while the loading card stands there: a turn of the load is PACE.ms after a frame of the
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
// ---- to the card, before anything shows ----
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
  yield 2.5e5; const T = cube ? gl.TEXTURE_CUBE_MAP : t.isDataArrayTexture ? gl.TEXTURE_2D_ARRAY : t.isData3DTexture ? gl.TEXTURE_3D : gl.TEXTURE_2D, x = r.properties.get(t).__webglTexture, flat = cube || T === gl.TEXTURE_2D, rows = Math.max(1, Math.min(h, Math.floor(2.5e5 / size)));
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
  const q = SEND.seen.has(m) && GL.renderer.properties.get(m).currentProgram; if (!SEND.seen.has(m)) { SEND.seen.add(m); sendAsk({ o, m }); return false; }
  if (!sendReady(m)) return false; if (q && !SEND.seen.has(q)) { SEND.seen.add(q); sendPlaces(q); return false; } return true;
}
// a stand-in for the scene with its lights, holding one thing under one material. The shell's compile asks each program for its uniforms at once,
// as r128 did (three-compat.js, link), and that waits until the driver has linked it: so while it runs the program has none to give, and
// it is asked in sendFirst, when it is ready
function sendAsk({ o, m }) {
  const r = GL.renderer, hid = [], sc = SEND.sc = SEND.sc || new THREE.Scene();
  sc.children = GL.scene.children.filter(x => x.isLight).concat({ traverse: f => {
    const m0 = o.material; o.material = m; try { f(o); } finally { o.material = m0; }
    const q = r.properties.get(m).currentProgram; if (q && q.getUniforms) { hid.push([q, q.getUniforms]); q.getUniforms = null; }
  }, traverseVisible() {} });
  try { r.compile(sc, GL.camera); } catch (e) { /* made at its first use instead */ } finally { sc.children = []; for (const [q, f] of hid) q.getUniforms = f; }
}
function sendReady(m) { const q = GL.renderer.properties.get(m).currentProgram; return !q || !q.isReady || q.isReady(); }
// its numbers' places. three.js then asks for the driver's words on it too, which takes some drivers 40 ms: in a headset only whether it linked
function sendPlaces(q) {
  const r = GL.renderer, gl = r.getContext(), d = r.debug.checkShaderErrors; if (HOST.session) r.debug.checkShaderErrors = false;
  try { q.getUniforms(); if (HOST.session && !gl.getProgramParameter(q.program, gl.LINK_STATUS)) console.error(`soil3d: the program ${q.name} did not link: ${gl.getProgramInfoLog(q.program)}`); } catch (e) { /* asked again as it is drawn */ } finally { r.debug.checkShaderErrors = d; }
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
    const { o, m } = SEND.draw.splice(i, 1)[0], g = o.geometry, q = r.properties.get(m).currentProgram, fresh = !!q && !seen.has(q); if (q) seen.add(q);
    if (fresh && q.getUniforms) { sendPlaces(q); yield LOAD_REST; }
    if (!HOST.session) { part(); yield true; continue; }
    const C = o.isPoints ? THREE.Points : o.isLineSegments ? THREE.LineSegments : o.isLine ? THREE.Line : o.isSprite ? THREE.Sprite : THREE.Mesh, st = C === THREE.Sprite ? new C(m) : new C(g, m), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount;
    st.frustumCulled = false; if (o.onBeforeRender) st.onBeforeRender = o.onBeforeRender; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
    try { sendDraw(st); } catch (e) { console.warn('soil3d: not drawn ahead', e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; }
    part(); yield fresh ? LOAD_REST : true;
  }
}
// ---- the steps ----
// this program's own text up to the end of the sets (engine/e1_head.js) for the twins, who work out what the sets' preps need beside the page
// (sets/models.js): a piece a turn, since a browser copies it as it is handed over
function* loadTwins() {
  MODELS.sender = sendNow; MODELS.asker = askNow; MODELS.lazyFX(true);
  { const f = dataFiles(); if (f.length) MODELS.open(f); } yield LOAD_REST;
  // (a page keeps no frames, and is no sooner done with them: they cost 2 s of the processor's time between them)
  const n = HOST.session ? Math.min(3, (navigator.hardwareConcurrency || 4) - 2) : 0; if (n < 1) return;
  const src = STORY.toString(), end = src.indexOf('const SETS_' + 'END'), text = ['const STORY = '], P = 6e4; if (end < 0) return; yield LOAD_REST;
  for (let i = 0, j; i < end; i = j) { j = Math.min(end, i + P); if (j < end && (src.charCodeAt(j - 1) & 0xfc00) === 0xd800) j--; text.push(new Blob([src.slice(i, j)])); yield true; }
  text.push('\nreturn { SETS, MODELS, FX };\n};\n');
  for (const it = MODELS.twins(text, twinJobs(), Math.min(n, twinJobs().length), SET_ORDER.filter(k => SETS[k].pics)); !it.next().done;) yield LOAD_REST;
}
// set i's own work before it can be made (its prep), and while it waits for its files or its twin, the later sets' and the programs of those made
function* loadPrep(i) {
  const N = SET_ORDER, k = N[i], ms = () => (loadPaced() ? Math.max(1, TURN.end - performance.now()) : 25);
  const go = j => { const s = N[j]; if (PACE.ready.has(s)) return true; if (MODELS.due(s)) return false; if (!SETS[s].prep || SETS[s].prep(ms())) { PACE.ready.add(s); return true; } return false; };
  // (the light's two pictures, which the first material asks for)
  while (MODELS.due('env')) yield LOAD_WAIT; while (!FX.u.uEnv.value) { FX.prep(ms()); yield LOAD_REST; }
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
// Enter VR and Enter AR are the story's from its last step on, as in every story: xrSetup, which hangs them, runs some turns before it here, and a session begun in
// between stood without a frame until the story was built. So until then a press does nothing, and a button not yet shown stays unseen
function loadHold(over) {
  for (const b of PACE.btn.splice(0)) b.style.display = '';
  if (!over) for (const b of [$('#btnVR'), $('#btnAR')]) if (b && b.hidden) { b.style.display = 'none'; PACE.btn.push(b); }
}
function init() {
  // (step: something that cannot be cut, a turn of its own)
  const S = LOAD.steps, n = SET_ORDER.length, step = f => function* () { if (loadPaced() && TURN.end - performance.now() < PACE.ms / 2) yield LOAD_REST; f(); PACE.one = true; yield LOAD_REST; }, go = xrStart; xrStart = mode => (LOAD.done ? go(mode) : undefined);
  S.push(['Setting up the scene', function* () { buildScene($('#gl')); GL.stars.geometry.addEventListener('dispose', loadTidy); yield LOAD_REST; }, true], ['Setting up the scene', loadTwins, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => loadPrep(i), true, i ? 2 : 12], [l, () => loadSet(k), true, 3]); });
  S.push(['Putting the scenes together', function* () { while (MODELS.due('fx')) { yield* sendSome(); yield LOAD_WAIT; } while (!FX.prep()) yield LOAD_REST; sceneJoin(); lookStage(); yield LOAD_REST; sendFind(GL.scene); }, true],
    ['Setting up the camera', () => !HOST.session && LENS.warm(GL.renderer) === true, true],
    ['Writing the story', step(() => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
    })],
    ['Writing the story', step(() => buildStory())], ['Writing the story', step(() => buildSetLabels())], ['Writing the story', step(() => buildTimeline())],
    ['Writing the story', step(() => arrLoad())],   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    ['Setting up explore mode', step(() => { buildExplore(); wayEnter(); })], ['Setting up explore mode', step(() => bindCanvas())],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', step(() => audioInit())], ['Making the headset panels', step(() => { xrSetup(); loadHold(); })], ['Making the headset panels', loadKinds],
    ['Sending the scenes to the card', sendFirst, true, 30],
    ['Making the headset panels', loadPanels, false, 2], ['Making the headset panels', loadOnce],
    ['Making the headset panels', () => {
      LOAD.done = true; loadHold(true); initEnd();
      if (XR.last && XR.on) [XR.main, XR.foot].forEach((P, i) => { P.last = XR.last[i]; });   // (loadPanels: a panel that shows something else by now is painted again)
    }]);
  loadSay();
  if (HOST.session) loadNext(); else loadStep();   // (in a headset the first turn too waits for a frame)
}
// (the bracket engine/e1_head.js opens closed here; the default's own last line closes an empty function)
})), void (function () {
