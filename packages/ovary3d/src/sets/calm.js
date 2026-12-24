// The load in small steps (CALM; src/README.md, "The opening"). A helpers file, not a set: LOAD, GL, HOST and XR are the engine's, read when it runs. What was learned on a
// Quest 3 with All the way in 3 (packages/dive3/src/engine/e7_app.js, whose code this is, cut loose from that story's own files): in a headset you move your head while the
// loading card stands there, so a turn of the load is LOAD_MS after a frame of the session's own, begun once that frame has been handed over, and the next waits for the next
// frame; a page without a session, or whose session shows no frames (put away, or a test's), works 40 ms at a time as every story does.
// A step gives: false, it is done; true, more to do in this turn or the next; LOAD_REST, enough for one frame (it has sent the card much): the turn is over where there are
// frames to keep, else it goes on; LOAD_WAIT, it waits for a file or the driver: the turn is over; or a generator, which gives the same (nothing: true) at each yield.
// Without frames to keep, a turn follows the last by a message, not a timer: a tab in the background wakes its timers once a second only.
const LOAD_REST = 'rest', LOAD_WAIT = 'wait', LOAD_MS = 4, PACE = { ses: null, at: -1e9, due: false, said: 0, still: false, n: 0, ch: null, end: Infinity };
const loadLate = () => performance.now() > PACE.end, loadPaced = () => !!HOST.session && performance.now() - PACE.at < (ASK.cur ? 3000 : 150);   // (a program on its way holds the frames up: they come again)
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
  LOAD.t = 0; const t0 = performance.now(), paced = loadPaced(); PACE.end = t0 + (paced ? LOAD_MS : 40);
  let rest = askTurn(), wait = false;
  while (!LOAD.gone && LOAD.i < LOAD.steps.length && !rest && !loadLate()) {
    const [label, fn, scene, , card] = LOAD.steps[LOAD.i], t1 = performance.now(); let more = false;
    if (card && ASK.cur && paced) { wait = true; break; }   // (the card is busy with a program: what is sent it now would only wait there)
    try {
      do {
        const r = loadRun ? loadRun.next() : fn(), v = loadRun ? r.value : r;
        if (loadRun) { more = !r.done; if (!more) loadRun = null; } else if (r && typeof r.next === 'function') { loadRun = r; more = true; } else more = r === true || r === LOAD_REST || r === LOAD_WAIT;
        wait = more && v === LOAD_WAIT; rest = wait || (more && paced && v === LOAD_REST);
      } while (more && !rest && !loadLate() && loadRun);
    } catch (err) {
      PACE.end = Infinity;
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
  PACE.end = Infinity;
  if (!LOAD.gone && LOAD.i < LOAD.steps.length) loadNext(wait);
}
// how far it is: a step counts as long as it takes (its fourth number), and what is done of it by itself (LOAD.part, 0 to 1). In a headset at most four times a second,
// since the shell draws its card and sends it whole for each new word or number. And there the card has its last words and its full bar before the last step, so that it
// stays as it is over the story's first frames, where it fades: those have enough to do
// (while programs come that this device has not kept, frames are lost in tens: the shell's card then stands still in the room, where it stays put through them)
const loadStill = () => loadPaced() && ASK.k > .3 && (ASK.texts > 0 || !!ASK.cur);
function loadSay() {
  if (!HOST.progress) return;
  const S = LOAD.steps, now = performance.now(), paced = loadPaced(), next = S[LOAD.i], last = paced && LOAD.i >= S.length - 1, lab = next || last ? (next || S[S.length - 1])[0] : '', w = s => s[3] || 1;
  if (!last && next && paced && now - PACE.said < 250 && PACE.still === loadStill()) return;
  PACE.said = now; PACE.still = loadStill(); let all = 0, on = 0; S.forEach((s, i) => { all += w(s); if (i < LOAD.i) on += w(s); });
  HOST.progress(!next ? all : last ? 0.9999 * all : on + w(next) * Math.min(1, LOAD.part || 0), all, lab, PACE.still);
}
// a set as its file makes it, in pieces where it can be (SETS.<name>.parts, a generator that gives the set at its end: calmParts in its file), with the texts its programs have (FX.plain)
function* loadSet(k) {
  const at = SETS[k], g = at.parts ? at.parts(K) : null; let s = null;
  if (g) for (;;) { const r = g.next(); if (r.done) { s = r.value; break; } yield r.value || true; } else s = at(K);
  GL.sets[k] = s; GL.world.add(s.group); s.setAlpha(0); yield;
  for (const [m, o] of calmMats(s.group)) { FX.plain(m, o); yield; }
}
const calmParts = make => { const f = K => { const g = make(K); for (;;) { const r = g.next(); if (r.done) return r.value; } }; f.parts = make; return f; };
const calmMats = root => { const L = new Map(); root.traverse(o => { if (o.material) for (const m of [].concat(o.material, o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [])) if (m && m.isMaterial) L.set(m, o); }); return L; };
// ---- to the card, before anything shows ----
// All a set draws with goes to the card in the load, so its first frame has only drawing to do: its programs asked for, never waited for (in a session from its first second on, one at a
// time: askTurn), its numbers (at most SEND_MB a frame) and its pictures, a strip at a time; and at the end each thing drawn once with each of its materials (userData.alt: the others it
// may take), unseen, into a target of its own, when its program is ready: the first use of a program costs a frame's time too, and at most one is first used in a frame.
const SEND_MB = 1e6, SEND = { seen: new Set(), draw: [], sent: 0, sc: null, cam: null, put: null, rt: null };
const sendDone = n => { SEND.sent += n; if (SEND.sent < SEND_MB) return false; SEND.sent = 0; return true; };
function sendFind(root) {
  const L = { pairs: [], arrays: [], tex: [] }, one = (v, to) => { if (v && !SEND.seen.has(v)) { SEND.seen.add(v); to.push(v); } }, vr = !!HOST.session;
  root.traverse(o => {
    if (!o.geometry || !o.material || (vr && o.userData.page)) return; for (const k in o.geometry.attributes) one(o.geometry.attributes[k], L.arrays);   // (userData.page: a thing only the page's lens asks for)
    for (const m of [].concat(o.material, Array.isArray(o.userData.alt) ? o.userData.alt : [])) {
      if (!m || !m.isMaterial) continue; L.pairs.push({ o, m }); one(m.map, L.tex);
      for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v && v.isTexture && (!m.vertexShader || m.vertexShader.includes(k) || m.fragmentShader.includes(k))) one(v, L.tex); }
    }
  });
  L.tex = L.tex.filter(t => t.version > 0 && t.image && !t.isRenderTargetTexture); return L;
}
// a stand-in for the scene with its lights, holding one thing under one material. The shell's compile asks each program for its uniforms at once, as r128 did (three-compat.js, link), and
// that waits until the driver has linked it: so while it runs the program has none to give (link looks first), and it is asked in loadFirst, when it is ready
function sendAsk({ o, m }) {
  const r = GL.renderer, hid = [], sc = SEND.sc = SEND.sc || new THREE.Scene();
  sc.children = GL.scene.children.filter(x => x.isLight).concat({ traverse: f => {
    const m0 = o.material; o.material = m; try { f(o); } finally { o.material = m0; }
    const q = r.properties.get(m).currentProgram; if (q && q.getUniforms) { hid.push([q, q.getUniforms]); q.getUniforms = null; }
  }, traverseVisible() {} });
  try { r.compile(sc, GL.camera); } catch (e) { /* made at its first use instead */ } finally { sc.children = []; for (const [q, f] of hid) q.getUniforms = f; }
}
function* loadSend(root) {
  const L = sendFind(root), n = L.arrays.length + L.tex.length || 1; let k = 0; const on = () => { LOAD.part = ++k / n; };
  ASK.q.push(...L.pairs); if (!HOST.session) yield* askRest();
  // (a thing nobody sees, of nothing but arrays: three.js sends what a mesh holds before it finds there is nothing to draw)
  const h = SEND.put = SEND.put || Object.assign(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ visible: false })), { frustumCulled: false }), g = h.geometry;
  let b = 0; const go = () => { sendDraw(h); for (const x of Object.keys(g.attributes)) g.deleteAttribute(x); b = 0; };
  for (const a of L.arrays) { const z = a.array.byteLength; if (b && b + z > SEND_MB) { go(); yield LOAD_REST; } g.setAttribute(b ? 'a' + k : 'position', a); b += z; on(); }
  if (b) { const z = b; go(); yield sendDone(z) ? LOAD_REST : true; }
  for (const t of L.tex) { yield* sendPicture(t); on(); }
}
// ---- the programs, one after the other ----
// A browser that keeps a program from an earlier opening has it at once. Where it does not (the very first time, after an update, or once other stories' programs have pushed it out) the
// driver makes it: 2.7 ms and 5.5 for every hundred of its corners' operations and 4.8 for every hundred of its picture's on a Quest 3 (src/lean.mjs; what a loop holds counts once), on the one thread that every frame of the headset goes through too (no
// KHR_parallel_shader_compile there; a Worker's own context holds the frames up as long: measured 23 December 2026). No page can cut that up, and asked for one a frame they pile up to one
// halt of a second and more. So in a session one is asked for, waited for without a call that blocks, and followed by three quiet frames at least before the next; and by more, so that in no
// second more than a seventh of the frames is lost to them (ASK_LOST; one takes a frame more or less than was thought, and with a sixth the worst second came under 72 of 90): the longest that still fits goes next. The first three are the shortest: they tell whether the browser has kept them. If
// it has (askKept: every opening but the first), hardly any costs a frame, and they go in the sets' order, each after a second in which nothing at all was lost, or .6 s after the last: now
// and then it has not kept one after all, and two of those in one second would be felt.
// To have the time for that they begin with the load, while the files still come: data/shaders.bin, the first file in, holds the texts of all that the sets will draw with, and how long each
// takes a Quest 3 (src/shaders.mjs writes it; one it does not know, or knows and nobody uses, costs time, never a fault).
// ASK.q: what is to ask for, { o, m } (a thing and its material) or { v, f } (a text); cur: the one on its way; k: how long they take, of what the headset's measure says, the middle one of
// the last five (next to nothing where they are kept: nobody waits then); log: [when, what it should have taken, what it took, ms, k] each, for whoever measures; lost: [when, how many
// frames], for the last second; went: when the last was asked for (after 1.5 s of waiting for a calmer moment the next goes all the same)
const ASK_LOST = .15, ASK = { q: [], cur: null, own: [], o: null, texts: 0, done: new Set(), k: 1, ms: new Map(), ks: [], log: [], went: 0, last: 0, per: 0, gaps: [], quiet: 0, lost: [] };
const askCost = p => p.ms || (p.ms = ASK.ms.get(p.v || p.m.vertexShader) || 20);   // (a set's own thing may ask before its text's turn; 20: three.js's own)
function askFrame(s, t) {
  const A = ASK, gap = t - A.last; A.last = t; if (!(gap > 0 && gap < 5000)) return;
  A.gaps.push(gap); if (A.gaps.length > 15) A.gaps.shift(); A.per = Math.max(A.gaps.slice().sort((a, b) => a - b)[A.gaps.length >> 1], s.frameRate > 0 ? 1000 / s.frameRate : 0);   // (what the frames do, where it is slower than what the session says)
  const n = Math.round(gap / A.per) - 1; if (n > 0) { A.quiet = 0; A.lost.push([t, n]); if (A.cur) A.cur.lost += n; } else A.quiet++;
}
// may the next one go: so that no second of what was and what is to come has lost more than its seventh (one that alone takes more: after a whole second without)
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
  const A = ASK, r = GL.renderer; if (!r || !loadPaced()) return false; let c = A.cur;
  if (c) {
    if (!c.at) { if (!askLinked(c)) return false; if (c.sync) r.getContext().deleteSync(c.sync); c.at = performance.now(); return false; }   // (the frame after the halt still counts to it)
    const took = c.lost * A.per; A.ks.push(Math.max(.02, Math.min(3, took / c.ms))); if (A.ks.length > 5) A.ks.shift(); A.k = A.ks.slice().sort((a, b) => a - b)[A.ks.length >> 1];
    A.log.push([Math.round(c.t0), Math.round(c.ms), Math.round(took), +A.k.toFixed(2)]); A.cur = null; askWords(c.q); return true;
  }
  while (A.q.length && !loadLate()) {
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
function askEnd() { for (const m of ASK.own.splice(0)) m.dispose(); ASK.o = null; }
// a program's uniforms, a few ms of asking and answering: a frame of their own, before its first draw. three.js asks for the driver's words on the program and its two
// shaders too, 2 to 8 ms each on a Quest 3: while there are frames to keep, only when the driver could not link it
function askWords(q) {
  if (!q || !q.getUniforms || ASK.done.has(q)) return false; ASK.done.add(q);
  const r = GL.renderer, D = r.debug, was = D.checkShaderErrors, gl = r.getContext();
  try { if (loadPaced() && q.program && gl.getProgramParameter(q.program, gl.LINK_STATUS)) D.checkShaderErrors = false; q.getUniforms(); } catch (e) { /* asked again as it is drawn */ } finally { D.checkShaderErrors = was; }
  return true;
}
// the texts are in: the materials have them to look up, and the asking begins; on a page with all of them, a turn each (a driver there makes them side by side, and nobody waits for one)
function* askTexts() {
  if (!MODELS.there('shaders')) return; const T = MODELS.meta('shaders'), vr = !!HOST.session; FX.given(T);
  T.list.forEach(([v, f], i) => { ASK.ms.set(v, Math.max(T.ms[i], ASK.ms.get(v) || 0)); if (!(vr && T.page.includes(i))) { ASK.q.push({ v, f, ms: T.ms[i] }); ASK.texts++; } });
  if (!HOST.session) yield* askRest();
}
function* askRest() { while (ASK.q.length) { const p = ASK.q.shift(); if (p.v) ASK.texts--; sendAsk(p.m ? p : { o: ASK.o, m: askOwn(p) }); if (p.o) SEND.draw.push(p); yield true; } }
// (the target as the headset's own is, four samples a pixel and a depth: a driver makes some of a program for the kind of target, and with a plain one the first jump of a story still had
// two frames of 25 ms). cam: as this camera sees it, all of it, whatever lies out of its view; else a camera that looks away
function sendDraw(o, cam) {
  const r = GL.renderer, sc = SEND.sc = SEND.sc || new THREE.Scene(), rt = SEND.rt = SEND.rt || new THREE.WebGLRenderTarget(4, 4, { samples: HOST.session ? 4 : 0 }), was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear, far = [];
  if (!SEND.cam) { const c = SEND.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 10); c.position.set(0, 1e5, 0); c.lookAt(0, 2e5, 0); c.updateMatrixWorld(); }
  if (cam) o.traverseVisible(x => { if (x.frustumCulled && x.geometry) { x.frustumCulled = false; far.push(x); } });
  const kids = GL.scene.children, par = o.parent; sc.children = kids.filter(x => x.isLight).concat(o); r.xr.enabled = false; r.autoClear = false;
  try { r.setRenderTarget(rt); r.render(sc, cam || SEND.cam); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; sc.children = []; o.parent = par; for (const x of far) x.frustumCulled = true; }
}
// a picture in strips of at most a quarter of SEND_MB's bytes a call to the card, its smaller copies made after the last
function* sendPicture(t) {
  const r = GL.renderer, im = t.image, d = im && im.data, cv = !!im && typeof HTMLCanvasElement !== 'undefined' && im instanceof HTMLCanvasElement && im.getContext('2d'), deep = t.isDataArrayTexture || t.isData3DTexture ? im.depth : 1, flat = !!im && (d ? d instanceof Uint8Array || d instanceof Uint8ClampedArray : cv ? true : typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap), red = t.format === THREE.RedFormat, B = red ? 1 : 4, bytes = (im.width || 512) * (im.height || 512) * B;   // (one number a texel or four)
  if (!flat || t.isCubeTexture || !t.source || !r.capabilities.isWebGL2 || !r.state.pixelStorei || !red && t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType || t.flipY || t.premultiplyAlpha || (t.mipmaps && t.mipmaps.length) || bytes * deep < 4096) { r.initTexture(t); yield sendDone(bytes * deep) ? LOAD_REST : true; return; }
  const gl = r.getContext(), S = r.state, F = red ? gl.RED : gl.RGBA, T = t.isData3DTexture ? gl.TEXTURE_3D : t.isDataArrayTexture ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, rows = Math.max(1, Math.min(im.height, Math.floor(SEND_MB / 4 / (im.width * B))));
  // (its room on the card alone: three.js makes the smaller copies at once, of a picture that has nothing in it yet, 14 to 18 ms of the card's time for the largest.
  // Told that they come one by one it makes room for them and leaves them alone; they are made below, once the picture is in)
  const small = t.generateMipmaps, had = t.mipmaps; if (small) { t.mipmaps = []; for (let w = im.width, h = im.height, z = t.isData3DTexture ? deep : 1; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1), z = Math.max(1, z >> 1)) { t.mipmaps.push({ width: w, height: h, depth: z }); if (w * h * z === 1) break; } t.generateMipmaps = false; }
  t.source.dataReady = false; try { r.initTexture(t); } finally { t.source.dataReady = true; t.mipmaps = had; t.generateMipmaps = small; }
  const x = r.properties.get(t).__webglTexture, set = (align, skip) => { S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); S.pixelStorei(gl.UNPACK_ALIGNMENT, align); S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, skip); }; yield LOAD_REST;
  for (let z = 0; z < deep; z++) for (let y = 0; y < im.height; y += rows) {
    const n = Math.min(rows, im.height - y); S.bindTexture(T, x);
    if (d) { const part = d.subarray(B * im.width * (y + im.height * z), B * im.width * (y + n + im.height * z)); set(B, 0); if (T === gl.TEXTURE_2D) gl.texSubImage2D(T, 0, 0, y, im.width, n, F, gl.UNSIGNED_BYTE, part); else gl.texSubImage3D(T, 0, 0, y, z, im.width, n, 1, F, gl.UNSIGNED_BYTE, part); }
    else if (cv) { set(4, 0); gl.texSubImage2D(T, 0, 0, y, im.width, n, F, gl.UNSIGNED_BYTE, cv.getImageData(0, y, im.width, n).data); }   // (a canvas: drawn with willReadFrequently, or the browser's own graphics have to hand it back)
    else { set(4, y); gl.texSubImage2D(T, 0, 0, y, im.width, n, F, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); }   // (a picture the browser unpacked: from row y on)
    yield sendDone(im.width * n * B) ? LOAD_REST : true;
  }
  if (t.generateMipmaps) { S.bindTexture(T, x); gl.generateMipmap(T); yield LOAD_REST; }
}
// everything drawn once, whatever is ready first, a new program a frame; and what is still to be asked for waited for (a very first opening: some seconds)
function* loadFirst() {
  const r = GL.renderer, seen = new Set(), t0 = performance.now(); let n = 0, left = () => SEND.draw.length + ASK.q.length + (ASK.cur ? 1 : 0);
  while (left()) {
    if (!HOST.session) yield* askRest();
    const ready = p => { const q = r.properties.get(p.m).currentProgram; return !q || !q.isReady || q.isReady(); };
    let i = ASK.cur ? -1 : SEND.draw.findIndex(ready); if (i < 0) { if (loadPaced() ? left() && !(SEND.draw.length && !ASK.q.length && !ASK.cur && performance.now() - t0 > 20000) : performance.now() - t0 < 8000) { yield LOAD_WAIT; continue; } i = 0; if (!SEND.draw.length) break; }
    const { o, m } = SEND.draw.splice(i, 1)[0], g = o.geometry, q = r.properties.get(m).currentProgram, fresh = !!q && !seen.has(q); if (q) seen.add(q);
    if (fresh && askWords(q)) yield LOAD_REST;
    const Kind = o.isPoints ? THREE.Points : o.isLineSegments ? THREE.LineSegments : o.isLine ? THREE.Line : o.isSprite ? THREE.Sprite : THREE.Mesh, st = Kind === THREE.Sprite ? new Kind(m) : new Kind(g, m), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount;
    st.frustumCulled = false; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
    try { sendDraw(st); } catch (e) { console.warn('not drawn ahead', e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; }
    n++; LOAD.part = n / (n + left()); yield fresh ? LOAD_REST : true; if (fresh && !HOST.session) yield* loadDone();
  }
  askEnd();
}
// on a page: all that the card has been given done, asked without waiting for it, before the next is given. A driver may make a program ready only as it first draws with it, and
// one in software takes seconds for all: its lens then reads a few pixels of the first frame back, which waits for everything before them, one task of seconds
function* loadDone() {
  const gl = GL.renderer.getContext(), t0 = performance.now(); if (!gl.fenceSync || HOST.session) return;
  const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t0 < 12000) yield LOAD_WAIT; gl.deleteSync(s);
}
// the engine's and the shell's own things in this story's scene (its panels, signs and tips, the controllers' dots, the shell's cards and notes): xrWarm has made their kinds on a bare
// triangle, but three.js r187 keys a program by its geometry's normals too, and these are planes and balls that have them; so each kind once more as it is drawn, and drawn once with the rest.
// Kept, as xrWarm's are
function loadKinds() {
  const G = new THREE.Group(), t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), g = new THREE.PlaneGeometry(1, 1), flat = { transparent: true, depthTest: false, depthWrite: false }; t.needsUpdate = true;
  for (const o of [{ map: t, ...flat }, { map: t, ...flat, side: THREE.DoubleSide }, { map: t, transparent: true, alphaTest: 0.1 }, { color: 0xffffff, ...flat }]) G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial(o)));
  if (XR.warmed) XR.warmed.traverse(o => { if (o.material && !o.isMesh) ASK.q.push({ o, m: o.material }); });   // (its triangles' programs, which have no normals, nothing here draws with)
  return (XR.warmed2 = G);
}
// the headset's two panels painted and sent before the story's first frame, which would otherwise do both at once (in a session only: a page that never enters a headset makes no canvas).
// They are painted as that frame will want them, in the font it will have, and kept if it agrees (XR.last, loadEnd); a paint and its sending never share a frame, since the browser draws a
// canvas only when it is asked for it
function* loadPanels() {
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
// the small labels in the scene too, each one's picture drawn and sent in a turn of its own (in a session): else that falls on the frame which first shows it
function* loadLabels() {
  if (!HOST.session || APP.mode !== 'story' || xrLabelMode() === 'hidden') return;
  for (const L of ST.labels) { if (L.sprite || L.sign) continue; try { (xrLabelMode() === 'fixed' ? labelSign(L) : labelSprite(L)).visible = false; } catch (e) { hideLabelXR(L); } yield LOAD_REST; }
}
// the first frame gone through once, a part a turn and unseen (in a session): most of its first time is the browser compiling what had never run and three.js meeting each thing for the first
// time. All it sets, the frame itself sets again
function loadSetAt(t) {
  const r = GL.renderer, c = _calmC || (_calmC = new THREE.Color()), k = r.getClearAlpha(); r.getClearColor(c);
  // (the clear stays the loading card's: in AR your room, not the dark)
  try { const S = storyState(t, storyOwn()); storyCam(t); updateSets(S, t, 0, true); updateLight(true); loadLook(t, S); } finally { r.setClearColor(c, k); }
}
let _calmC = null;
function* loadOnce() {
  if (!HOST.session || APP.mode !== 'story') return;
  loadSetAt(storyT(APP.t)); yield LOAD_REST; sendDraw(GL.rig); yield LOAD_REST;
}
// The whole story gone through once, unseen (in a session). What it would else use for the first time on the way: a program in another of its states (it blends, or its edges are smooth), a
// list of corners or a picture that only a later scene draws with, code of ours that has never run. at: the fewest moments at which all of it is met (src/shaders.mjs). There each frame is
// set as the story sets it, and the world drawn onto the few points of SEND.rt; as calm as the programs come: no more frames lost in a second than for them
function* loadThrough() {
  if (!HOST.session || APP.mode !== 'story' || !MODELS.there('shaders')) return; const at = MODELS.meta('shaders').at[HOST.mode === 'immersive-ar' ? 'ar' : 'vr'] || [], cam = new THREE.PerspectiveCamera(100, 1, .05, 50); let n = 0;
  for (const t of at) {
    const t0 = performance.now(); while (loadPaced() && !askMay(20, 1) && performance.now() - t0 < 1500) yield LOAD_WAIT;
    loadSetAt(t); yield true;
    GL.rig.updateMatrixWorld(true); cam.position.set(0, 0, 3.6 * GL.world.scale.x); cam.updateMatrixWorld(); sendDraw(GL.rig, cam); LOAD.part = ++n / at.length; yield LOAD_REST;
  }
}
// Enter VR and Enter AR are the story's from its last step on, as in every story: xrSetup, which hangs them, runs some turns before it here (the panels it makes are painted ahead), and a
// session begun in between stood without a frame until the story was built, with the Stories screen it was asked from lost (xrEnterScene twice). So until then a press does nothing, and a
// button not yet shown stays unseen
const BTN = [];
function btnHold(over) {
  for (const b of BTN.splice(0)) b.style.display = '';
  if (!over) for (const b of [$('#btnVR'), $('#btnAR')]) if (b && b.hidden) { b.style.display = 'none'; BTN.push(b); }
}
// the story has gone (while it loads, or later): nothing of the load's own is left on the card
function loadGone() {
  SEND.draw.length = 0; SEND.seen.clear(); ASK.q.length = 0; if (SEND.rt) SEND.rt.dispose(); if (SEND.put) { SEND.put.geometry.dispose(); SEND.put.material.dispose(); } SEND.rt = SEND.put = null;
  if (PACE.ch) { PACE.ch.port1.onmessage = null; PACE.ch.port1.close(); PACE.ch = null; } btnHold(true); askEnd();
  for (const w of [XR.warmed, XR.warmed2]) if (w) w.traverse(o => { if (o.geometry) o.geometry.dispose(); if (w === XR.warmed2 && o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
}
