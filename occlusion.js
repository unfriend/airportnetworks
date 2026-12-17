// Real-world occlusion (HOST.occlusion; the owner, 6 November 2026: "occlusion should be on by default"). In an AR
// session (passthrough) what is real hides what stands behind it, as in the room: people, hands and anything that moves
// (the headset's depth sensing) and the walls and furniture of the room scan (Space Setup's planes and meshes). The way
// it is done was proven on a Quest 3 with the room test page (room-test/, Quest Browser 154): the session's depth, a
// texture array of 320 x 320 per eye in a depth buffer's values for depthNear 0.1 and no far plane, seen from the eye
// itself (no reprojection), written as each eye's depth in a full-view pass drawn first (1.7 ms of an 11 ms frame); the
// room drawn depth-only (3 ms for 31,299 triangles), built again only when its shape really changes.
// Nothing is drawn in colour: things are only hidden. Never hidden: what is drawn over everything (the menu, the
// notices, the subtitles, the frame-rate read-out, labels and cards set on top), and story panels with Sharp text on (a
// layer of their own, composited over the scene's: index.html); hidden as real things would be: the
// scenes, cards in 3D, the circles' rings and icons. This headset's own setting (xrOccl, #occl=): 'depth' (the default
// since v195: what the headset sees, people, hands, furniture), 'both' (with the room scan), 'room' or 'off'; a story may
// ask for its own (scene(mode); the studio, for a scene that says so), cleared when the story changes. Smooth edges
// (v195, xrOcclSmooth, #occlsmooth=, on by default since v196): the depth blended between its texels. Its objects hang in the story's scene (its root is the renderer's reference space),
// taken out before a story is disposed and hung in the next one's. Nothing of it is in a story's state or a room.
// After a sleep (v131; the owner, 10 November 2026: "Occlusion stops working after longer sleep in quest 3s?"): what the
// session gave is asked for again (renew: a new XRWebGLBinding, the depth's kind and reading decided afresh, its depth
// resumed, the room built again from what the frame lists) when the session is visible again after a while hidden, and
// by a watchdog when the depth stops coming, its calls keep throwing or no part of the room has a pose; all of it logged,
// so the headsets' logs say what stopped and what came back.
// (loaded on demand since v226, HOST.mods: run with HOST.quiet set, so its listeners are the shell's and a story change
// never takes them)
HOST.occlusion = (HOST.quietly || (fn => fn()))(function () {
  'use strict';
  // (v195; the owner, 24 November 2026: "if there is a room scan it does not really occlude well usually, so can we make
  // that room scan not occlude by default?": the default is the live depth alone, and the words say what it is, the real
  // world, not only people; the stored keys are as before, so nothing is migrated)
  const MODES = ['both', 'room', 'depth', 'off'], NEXT = { depth: 'both', both: 'room', room: 'off', off: 'depth' };
  const SAY = { depth: 'yes', both: 'yes, with the room scan', room: 'room scan only', off: 'nothing' };
  // (plan row OL, 16 December 2026: each note says what is never hidden, drawn over everything: the menu, panels with
  // Sharp text on (a layer of their own) and labels on top; two lines in the headset menu with "This headset's own.")
  const NOTE = { depth: 'Real things hide a scene; never menus, Sharp-text panels or labels on top.', both: 'Real things and the room scan hide a scene; never menus, Sharp-text panels or labels on top.',
    room: 'Only the room scan hides a scene; never menus, Sharp-text panels or labels on top.', off: 'Nothing real hides a scene.' };
  // (v327) while AR's ladder (index.html, HOST.xr) asks for less, no depth and no room scan are asked for, whatever the
  // mode: the note says so first (not while the mode in use hides nothing), and the menu's row asks for everything again
  // (HOST.xr.arAgain), keeping its mode; in the session that was asked for less, the note then says to enter AR again
  const LESS = 'Off here: AR asks for less since a session closed early. Press to ask for everything again.';
  const AGAIN = 'Asked for everything again: leave AR and enter again.';
  const lessWhy = () => { try { return (HOST.xr && HOST.xr.arLess && HOST.xr.arLess()) || ''; } catch (e) { return ''; } };
  // how far behind a real surface a thing must be to be hidden (metres along the view): a robot's trail on the floor, a
  // line along a wall's foot or a model standing on the floor is not hidden by the surface it stands on (the depth is
  // noisier than the room scan)
  const BIAS = { depth: 0.04, room: 0.02 };
  // when to ask again (ms; times() for tests): the session hidden at least this long (a sleep, not a glance at the
  // system menu); no depth for this long while it had come; no part of the room posed for this long; the watchdog's
  // first try at least this long after the last ask, each next one twice as long, at most cap tries after the session's
  // start, a sleep or the depth (the room) back steadily for calm; the depth's calls throwing on this many frames in a row
  // (look: how often the Debug line's state is looked at for the run log, only while a run records)
  const T0 = { wake: 10000, lost: 1500, room: 2000, every: 10000, cap: 6, throws: 30, calm: 10000, look: 250 }, T = Object.assign({}, T0);
  let own = 'depth', smooth = true;
  try { const v = localStorage.getItem('xrOccl'); if (MODES.includes(v)) own = v; } catch (e) { /* storage blocked */ }
  // (Smooth edges on by default since v196; the owner, 24 November 2026: "my defaults would be Real world hides: yes,
  // and Smooth edges on": a stored 'off' stays off, and nothing is written until a person chooses)
  try { smooth = localStorage.getItem('xrOcclSmooth') !== 'off'; } catch (e) { /* storage blocked */ }
  const O = { over: null, root: null, quad: null, room: null, mats: {}, roomMat: null, warned: {}, lost: false, restored: 0, by: '', rn: 0, rs: 0, rk: 0, st: '', stAt: 0 };
  let S = null;   // per session: what it was given, the depth this frame, the room's parts
  const msg = e => String((e && e.message) || e).slice(0, 160);
  const warn = (k, e) => { if (!O.warned[k]) { O.warned[k] = true; console.warn('Occlusion: ' + k + (e ? ': ' + msg(e) : '')); } };
  // the shell's log (shared.js: it goes to the relay with a headset's alignment samples), when it is there
  const clog = (ev, data) => { try { if (HOST.collab && HOST.collab.log) HOST.collab.log(ev, data); } catch (e) { /* no log */ } rlog(ev.replace(/^occlusion /, ''), data); };
  // (plan row OL, 16 December 2026: the owner, "Occlusion still not working sometimes, why?") the same events, the mode's
  // changes and the Debug line's state also go into the automatic run log (notes.js, HOST.notes.runEvent: one event, occl,
  // what first), so a worn headset's log says what occlusion did without a room; at most RCAP.all a session, the last of
  // them one 'cap' event, the shape's renews (every 2 s while it changes) at most RCAP.shape of them; past the cap a reserve
  // of RCAP.keep for the events that say the most (RKEEP: a new session, gave up, back), so a fault late in a long session
  // still shows (the review of plan row OL)
  const RCAP = { all: 300, shape: 50, keep: 20 }, RKEEP = ['session', 'gave up', 'back'];
  function rlog(what, data) {
    try {
      const N = HOST.notes;
      if (!N || !N.runEvent || !(N.running && N.running())) return;
      if (what === 'renew' && data && data.why === 'shape' && ++O.rs > RCAP.shape) return;
      if (O.rn < RCAP.all - 1) O.rn++;
      else {
        if (O.rn === RCAP.all - 1) { O.rn++; N.runEvent('occl', { what: 'cap', n: RCAP.all, keep: RKEEP.join(', ') }); }
        if (!RKEEP.includes(what) || O.rk >= RCAP.keep) return;
        O.rk++;
      }
      // (the shell log's own what, depth or room, goes as of: back, steady and gave up carry it)
      const x = Object.assign({ what }, data);
      if (data && 'what' in data) { x.what = what; x.of = data.what; }
      N.runEvent('occl', x);
    } catch (e) { /* never in the way */ }
  }
  const get = (o, k) => { try { return o[k] === undefined ? null : o[k]; } catch (e) { return null; } };
  const depthActive = () => { const v = S ? get(S.session, 'depthActive') : null; return v === true || v === false ? v : null; };
  const IDENT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const mode = () => (O.over && MODES.includes(O.over) ? O.over : own);
  const ar = () => { const s = HOST.session; return !!s && (HOST.mode ? HOST.mode === 'immersive-ar' : !!s.environmentBlendMode && s.environmentBlendMode !== 'opaque'); };
  // (v327) the Real world hides row's line: LESS while AR's ladder asks for less, AGAIN in a session asked for less once
  // the ladder is back at its start, '' else and while the mode in use hides nothing
  const lessLine = () => (mode() === 'off' ? '' : lessWhy() ? LESS : S && S.less ? AGAIN : '');
  // (plan row OL) the Debug line's state in a word, and why where it says: 'none' (not in AR), 'granted' (depth this frame,
  // or within the last second), 'waiting', 'stopped' (depth that had come, none for over a second), 'gave up' (the
  // watchdog's cap: why 'depth' or 'room'), 'no depth' (why: what the session said), 'not used' (the mode uses no depth)
  function status() {
    if (!S) return { st: 'none', why: '' };
    const Q = S.depth, D = S.D, m = mode(), t = performance.now();
    if (S.td.gave) return { st: 'gave up', why: S.everDepth ? 'depth' : 'no depth came: ' + (Q.why || 'none given') };
    if (S.tr.gave) return { st: 'gave up', why: 'room' };
    if (!Q.enabled) return { st: 'no depth', why: S.less ? 'AR asks for less: ' + S.less : Q.why || '' };
    if (!(m === 'both' || m === 'depth')) return { st: 'not used', why: m };
    if ((D && D.eyes.find(Boolean)) || (S.lastDepthAt && t - S.lastDepthAt < 1000)) return { st: 'granted', why: D ? (D.eyes.some(E => E && E.cpu) ? 'CPU' : 'GPU') + ' ' + (D.used || '?') : '' };
    if (S.everDepth && S.missSince && t - S.missSince > 1000) return { st: 'stopped', why: '' };
    return { st: 'waiting', why: '' };
  }
  // the state into the run log as it changes (looked at every T.look while a run records; 'none' as the session ends)
  function stLook(t, force) {
    if (!force && t - O.stAt < T.look) return;
    O.stAt = t;
    const N = HOST.notes;
    if (!N || !N.running || !N.running()) { O.st = ''; return; }
    const x = status(), k = x.st + '|' + x.why;
    if (k === O.st) return;
    if (!O.st && x.st === 'none') { O.st = k; return; }
    O.st = k;
    rlog('state', { st: x.st, why: String(x.why).slice(0, 120), mode: mode(), ago: S && S.lastDepthAt ? Math.round(t - S.lastDepthAt) : -1, tries: S ? S.td.n : 0, renews: S ? S.renews : 0 });
  }
  // a change of the mode in use, with what changed it (by: 'menu', 'link', 'scene' (a studio scene), 'story change' (a
  // story's own forgotten), 'room defaults' (developer mode's settings back to the defaults))
  function modeSaid(was, by) {
    const m = mode(), k = m + (smooth ? 's' : '');
    O.by = by;
    if (k === was) return;
    rlog('mode', { mode: m, was: was.replace(/s$/, ''), sm: smooth ? 1 : 0, by, own, over: O.over || '', ar: ar() });
  }
  const modeKey = () => mode() + (smooth ? 's' : '');

  // ---------------------------------------------------------------------------------------------- the shaders
  // The room test's own (room-test/index.html), less what only it needs (the picture, the depth's own view). Values are
  // read with texelFetch, so the texture's filter does not matter. Two readings: metres (the value times its scale,
  // through normDepthBufferFromNormView from the view's coordinates, origin top left) and window (a depth buffer's value
  // for the depth's own near and far, lying over the view as it is, as three.js r158 reads it, back to metres); then
  // written as the eye's depth with its own projection, a little further away (BIAS.depth)
  const FRAG_HEAD = `
precision highp float; precision highp int;
#ifdef ARR
#ifdef INTT
uniform highp usampler2DArray uDepth;
#else
uniform highp sampler2DArray uDepth;
#endif
#else
#ifdef INTT
uniform highp usampler2D uDepth;
#else
uniform highp sampler2D uDepth;
#endif
#endif
uniform float uLayer;
varying vec2 vUv;
out highp vec4 fragColor;
float rawAt(vec2 d) {
#ifdef ARR
  ivec2 sz = textureSize(uDepth, 0).xy;
  ivec2 p = clamp(ivec2(d * vec2(sz)), ivec2(0), sz - 1);
  vec4 v = vec4(texelFetch(uDepth, ivec3(p, int(uLayer + 0.5)), 0));
#else
  ivec2 sz = textureSize(uDepth, 0);
  ivec2 p = clamp(ivec2(d * vec2(sz)), ivec2(0), sz - 1);
  vec4 v = vec4(texelFetch(uDepth, p, 0));
#endif
#ifdef LA
  return v.r * 255.0 + v.a * 65280.0;
#else
  return v.r;
#endif
}`;
  const FRAG_DEPTH = `
uniform float uScale, uWin, uNear, uFar, uInf, uBias;
uniform mat4 uM;
uniform mat4 projectionMatrix;
vec2 texOf(vec2 uv) { return uWin > 0.5 ? uv : (uM * vec4(uv.x, 1.0 - uv.y, 0.0, 1.0)).xy; }
float metresAt(vec2 uv) {
  vec2 d = texOf(uv);
  if (d.x < 0.0 || d.y < 0.0 || d.x > 1.0 || d.y > 1.0) return -1.0;
  float raw = rawAt(d);
  if (uWin > 0.5) {
    if (!(raw > 0.0 && raw < 1.0)) return -1.0;
    if (uInf > 0.5) return uNear / (1.0 - raw);
    float z = raw * 2.0 - 1.0;
    return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
  }
  float m = raw * uScale;
  return m > 0.0 && m < 1000.0 ? m : -1.0;
}
void main() {
  float m = metresAt(vUv);
  if (m <= 0.0) discard;
  vec4 c = projectionMatrix * vec4(0.0, 0.0, -(m + uBias), 1.0);
  gl_FragDepth = clamp(c.z / c.w * 0.5 + 0.5, 0.0, 1.0);
  fragColor = vec4(0.0);
}`;
  // Smooth edges (v195; the owner, 24 November 2026: "Occlusions have jagged edges, can we smooth them? Make that a
  // switch in case it costs lots of performance?"): the same pass, but the depth blended between its four nearest texels
  // (by hand: the session's texture may be an integer one, which cannot be filtered, and it is read with texelFetch),
  // each tap turned into metres first (a window value is not linear), so an edge between a near and a far thing falls
  // between texels by how far the scene is. A tap with no depth (zero, or out of range) would drag its neighbours: then
  // the pixel takes the nearest texel, as without smoothing (so the edge against no depth stays as it was)
  const FRAG_SMOOTH = `
uniform float uScale, uWin, uNear, uFar, uInf, uBias;
uniform mat4 uM;
uniform mat4 projectionMatrix;
vec2 texOf(vec2 uv) { return uWin > 0.5 ? uv : (uM * vec4(uv.x, 1.0 - uv.y, 0.0, 1.0)).xy; }
float toMetres(float raw) {
  if (uWin > 0.5) {
    if (!(raw > 0.0 && raw < 1.0)) return -1.0;
    if (uInf > 0.5) return uNear / (1.0 - raw);
    float z = raw * 2.0 - 1.0;
    return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
  }
  float m = raw * uScale;
  return m > 0.0 && m < 1000.0 ? m : -1.0;
}
ivec2 depthSize() {
#ifdef ARR
  return textureSize(uDepth, 0).xy;
#else
  return textureSize(uDepth, 0);
#endif
}
float rawTexel(ivec2 p) {
#ifdef ARR
  vec4 v = vec4(texelFetch(uDepth, ivec3(p, int(uLayer + 0.5)), 0));
#else
  vec4 v = vec4(texelFetch(uDepth, p, 0));
#endif
#ifdef LA
  return v.r * 255.0 + v.a * 65280.0;
#else
  return v.r;
#endif
}
float metresAt(vec2 uv) {
  vec2 d = texOf(uv);
  if (d.x < 0.0 || d.y < 0.0 || d.x > 1.0 || d.y > 1.0) return -1.0;
  ivec2 sz = depthSize(), hi = sz - 1;
  vec2 f = d * vec2(sz) - 0.5, w = fract(f);
  ivec2 p = ivec2(floor(f));
  float a = toMetres(rawTexel(clamp(p, ivec2(0), hi))), b = toMetres(rawTexel(clamp(p + ivec2(1, 0), ivec2(0), hi)));
  float c = toMetres(rawTexel(clamp(p + ivec2(0, 1), ivec2(0), hi))), e = toMetres(rawTexel(clamp(p + ivec2(1, 1), ivec2(0), hi)));
  if (min(min(a, b), min(c, e)) <= 0.0) return toMetres(rawAt(d));
  return mix(mix(a, b, w.x), mix(c, e, w.x), w.y);
}
void main() {
  float m = metresAt(vUv);
  if (m <= 0.0) discard;
  vec4 c = projectionMatrix * vec4(0.0, 0.0, -(m + uBias), 1.0);
  gl_FragDepth = clamp(c.z / c.w * 0.5 + 0.5, 0.0, 1.0);
  fragColor = vec4(0.0);
}`;
  // the probe: the raw value of a 16 x 16 grid over the depth, its float's four bytes as a pixel (exact)
  const FRAG_PROBE = `
void main() {
  uint b = floatBitsToUint(rawAt(vUv));
  fragColor = vec4(float(b & 255u), float((b >> 8) & 255u), float((b >> 16) & 255u), float(b >> 24)) / 255.0;
}`;
  const VERT = `varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const defs = k => [k.arr ? '#define ARR' : '', k.int ? '#define INTT' : '', k.la ? '#define LA' : ''].join('\n');
  const kindKey = k => (k.arr ? 'A' : 'T') + (k.int ? 'I' : 'F') + (k.la ? 'L' : '');
  // the room's parts: depth only, each corner pushed BIAS.room further along its view ray
  const ROOM_VERT = `uniform float uBias;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float l = length(mv.xyz);
  if (l > 1e-4) mv.xyz *= 1.0 + uBias / l;
  gl_Position = projectionMatrix * mv;
}`;

  // ---------------------------------------------------------------------------------------------- the objects
  // made once, with HOST.quiet set (nothing of them is a story's), first used in an AR session
  function make() {
    if (O.root) return;
    const q = HOST.quiet;
    HOST.quiet = true;
    try {
      // (a group's renderOrder orders everything in it before the story's own things, whatever their renderOrder)
      O.root = new THREE.Group(); O.root.name = 'occlusion'; O.root.renderOrder = -1e9; O.root.visible = false;
      O.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ colorWrite: false }));
      O.quad.frustumCulled = false; O.quad.renderOrder = -2; O.quad.visible = false;
      O.quad.onBeforeRender = (r, sc, cam) => eyeUniforms(cam);
      O.room = new THREE.Group(); O.room.name = 'occlusion room'; O.room.visible = false;
      O.room.renderOrder = -1e9;   // (a group inside a group sets its own order: without this the room's walls came after a story's own low orders)
      O.roomMat = new THREE.ShaderMaterial({ vertexShader: ROOM_VERT, fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }',
        uniforms: { uBias: { value: BIAS.room } }, colorWrite: false, depthWrite: true, depthTest: true, side: THREE.DoubleSide });
      O.root.add(O.quad, O.room);
    } finally { HOST.quiet = q; }
  }
  // (sm: Smooth edges, its own material, made the first time it is used; without it the material and its shader are
  // exactly those before v195)
  function depthMaterial(k, sm) {
    const key = kindKey(k) + (sm ? 'S' : '');
    if (O.mats[key]) return O.mats[key];
    const q = HOST.quiet;
    HOST.quiet = true;
    try {
      const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: defs(k) + FRAG_HEAD + (sm ? FRAG_SMOOTH : FRAG_DEPTH),
        uniforms: { uDepth: { value: null }, uLayer: { value: 0 }, uScale: { value: 1 }, uWin: { value: 0 }, uNear: { value: 0.1 }, uFar: { value: 1000 },
          uInf: { value: 0 }, uBias: { value: BIAS.depth }, uM: { value: new THREE.Matrix4() } },
        depthTest: true, depthWrite: true, colorWrite: false });
      m.depthFunc = THREE.AlwaysDepth;
      return (O.mats[key] = m);
    } finally { HOST.quiet = q; }
  }
  // the story's scene (built: its collab hook gives it only then)
  function storyScene() {
    const c = HOST.cur && HOST.cur.collab;
    try { return c && c.scene ? c.scene() : null; } catch (e) { return null; }
  }
  function hide() { if (O.root) O.root.visible = false; }

  // ---------------------------------------------------------------------------------------------- the session
  // (the watchdog's tries for the depth or the room: how many since the session's start or a sleep, the last ask, when
  // it gave up)
  const limiter = () => ({ n: 0, at: -1e9, gave: 0, ok: 0, last: 0 });   // (ok: since when it is back, last: its last frame)
  function begin(s, r) {
    end();
    const gl = r.getContext(), sv = k => get(s, k);
    const F = sv('enabledFeatures'), has = f => (F ? Array.from(F).includes(f) : null);
    S = { session: s, gl, binding: null, D: null, views: null, decided: false, probeAt: 0, probeN: 0, probe: null, frames: 0, valid: 0,
      depth: { enabled: false, usage: sv('depthUsage'), format: sv('depthDataFormat'), why: '', errors: 0 },
      planesOn: has('plane-detection') === true, meshesOn: has('mesh-detection') === true, planes: new Map(), meshes: new Map(), built: 0, dirty: 2, softAt: 0, mverts: 0, merges: 0,
      // what comes and goes (renew): the last frame with depth, since when none came, the depth's calls throwing (frames
      // in a row), the room's parts and how many have a pose (and since when none), the session hidden since, how long it
      // was hidden last, a sleep to answer on the next frame; what was asked again, and what is to be said back
      lastDepthAt: 0, everDepth: false, missSince: 0, throwRun: 0, parts: 0, posed: 0, posedLast: 0, unposedSince: 0, stepAt: 0,
      hiddenAt: 0, hidLast: 0, wakeDue: 0, renews: 0, roomRenews: 0, redecides: 0, resumes: 0, bindings: 0, shapeLogAt: -1e9,
      td: limiter(), tr: limiter(), back: { depth: false, room: false, at: 0, why: '' }, told: false, vis: null };
    const Q = S.depth;
    Q.enabled = has('depth-sensing') === true || (F === null && !!Q.usage);
    S.less = lessWhy();   // (why this session was asked for less, v327: the Debug line says it)
    if (!Q.enabled) Q.why = S.less ? 'not asked for: AR asks for less' : 'not given by the browser';
    else if (Q.usage !== 'cpu-optimized' && !bind()) Q.enabled = false;
    O.rn = 0; O.rs = 0; O.rk = 0; O.st = '';
    rlog('session', { mode: mode(), sm: smooth ? 1 : 0, by: O.by, depth: Q.enabled, usage: Q.usage || '', format: Q.format || '', why: Q.why || '', planes: S.planesOn, meshes: S.meshesOn, less: S.less || '' });
    // a sleep: the session hidden, then visible again (a short glance at the system menu is no sleep); answered on the
    // next frame (step)
    const me = S, vis = () => {
      if (S !== me) return;
      const v = get(s, 'visibilityState'), t = performance.now();
      if (v === 'hidden') { if (!S.hiddenAt) S.hiddenAt = t; return; }
      if (v !== 'visible' || !S.hiddenAt) return;
      const h = t - S.hiddenAt;
      S.hiddenAt = 0; S.hidLast = Math.round(h);
      if (h >= T.wake) S.wakeDue = h;
    };
    const q = HOST.quiet;
    HOST.quiet = true;
    try { s.addEventListener('visibilitychange', vis); S.vis = vis; } catch (e) { /* no events */ } finally { HOST.quiet = q; }
  }
  // the session's depth for the GPU (a binding of its own to the renderer's context), at the start and again by renew
  function bind() {
    const Q = S.depth;
    S.binding = null;
    if (typeof XRWebGLBinding !== 'function') { Q.why = 'no XRWebGLBinding'; return false; }
    try { S.binding = new XRWebGLBinding(S.session, S.gl); S.bindings++; return true; } catch (e) { Q.why = 'XRWebGLBinding: ' + msg(e); return false; }
  }
  function dropRoom() {
    for (const k of ['planes', 'meshes']) { for (const e of S[k].values()) dropPart(e); S[k].clear(); }
    S.parts = 0; S.unposedSince = 0; S.dirty = 2;
  }
  function dropDepth() {
    const D = S.D, gl = S.gl;
    if (D) {
      for (const t of Object.values(D.zero)) try { gl.deleteTexture(t); } catch (e) { /* lost */ }
      for (const t of D.cpuTex) if (t) t.dispose();
      if (D.cpuZero) D.cpuZero.dispose();
      // (a stand-in's WebGL texture is the session's or a zero one: forgotten, never disposed, which would delete it)
      for (const t of D.ph) if (t) try { HOST.renderer.properties.remove(t); } catch (e) { /* gone */ }
    }
    S.D = null;
  }
  function end() {
    if (!S) return;
    if (S.vis) try { S.session.removeEventListener('visibilitychange', S.vis); } catch (e) { /* gone */ }
    dropRoom();
    dropDepth();
    S = null;
    hide();
    if (O.st) stLook(performance.now(), true);
  }
  // Ask again for what the session gave (v131). After a long sleep a Quest's runtime may stop, or start again, its depth
  // and its room scan, and nothing asked again (as with anchors not tracked after standby): the depth as at the start (a
  // new binding; its kind, reading and probe decided afresh; depth sensing resumed where the session says it is not
  // active, or does not say), and the room's parts dropped, so they are built again from what the frame lists now. With
  // room, the room only. Never a pause (v124's rule, below)
  function renew(why, room, hid) {
    const t = performance.now(), Q = S.depth, s = S.session, L = room ? S.tr : S.td;
    clog('occlusion renew', { why, room: !!room, depthActive: depthActive(), frames: S.frames, valid: S.valid, errors: Q.errors, err: Q.why || '',
      ago: S.lastDepthAt ? Math.round(t - S.lastDepthAt) : -1, hidden: Math.round(hid || 0), tries: L.n, parts: S.parts, posed: S.posed });
    if (S.parts) S.back.room = true;
    dropRoom();
    S.back.at = t; S.back.why = why;
    if (room) { S.roomRenews++; return; }
    S.renews++;
    dropDepth();
    S.decided = false; S.probeN = 0; S.probeAt = 0; S.probe = null; S.missSince = 0; S.throwRun = 0;
    if (!Q.enabled) return;
    S.back.depth = true;
    if (Q.usage !== 'cpu-optimized') bind();
    if (typeof s.resumeDepthSensing === 'function' && depthActive() !== true) {
      try { s.resumeDepthSensing(); S.resumes++; } catch (e) { warn('resuming the depth', e); }
    }
  }
  // the watchdog's ask, rate-limited: the first at least T.every after the last ask (at once when there was none), each
  // next one twice as long after (20, 40, 80 s ...),
  // at most T.cap since the session's start, a sleep or the last time it was back steadily (steady); then given up: the
  // Debug tab's line says to enter AR again, with one notice a session (not for depth that never came)
  function tryRenew(why, room) {
    const L = room ? S.tr : S.td, t = performance.now();
    if (L.n >= T.cap) {
      if (L.gave) return;
      L.gave = t;
      clog('occlusion gave up', { what: room ? 'room' : 'depth', why, tries: L.n, ago: S.lastDepthAt ? Math.round(t - S.lastDepthAt) : -1 });
      if (!S.told && (room || S.everDepth)) {
        S.told = true;
        const n = HOST.collab && HOST.collab.notice;
        try {
          if (n) n(room ? 'The room scan no longer hides things' : 'The real world no longer hides things', room
            ? 'The headset stopped placing its room scan. Leave AR and enter it again to bring it back.'
            : 'The headset stopped giving its depth (what it sees in front of it). Leave AR and enter it again to bring it back.', 12000);
        } catch (e) { /* no notice */ }
      }
      return;
    }
    if (t - L.at < T.every * Math.pow(2, L.n)) return;
    L.n++; L.at = t;
    renew(why, room);
  }
  // a frame with the depth (the room posed): back steadily for T.calm (no gap of a second), the tries start afresh, so a
  // few hiccups, each brought back, never use up the cap of a long session; the gap since the last ask (L.at) stays
  function steady(L, what, t) {
    if (!L.ok || t - L.last > 1000) L.ok = t;
    L.last = t;
    if (L.n && t - L.ok >= T.calm) { clog('occlusion steady', { what, tries: L.n, ms: Math.round(t - L.ok) }); L.n = 0; }
  }
  // Depth sensing is never paused (v124; until then it was paused while nothing used it). The owner, 8 November 2026:
  // "When real world hides is set to nothing on startup it never can be turned on and one needs to exit the headset and
  // go in again with it enabled": a Quest whose depth sensing was paused from the session's first frame did not give it
  // back after resumeDepthSensing. Whatever the reason, the depth now runs for the whole AR session (the setting only
  // decides what is drawn with it)

  // ---------------------------------------------------------------------------------------------- the depth
  // one 1 x 1 texture of zeros of a kind (an eye without depth this frame: every pixel discarded, never the other eye's
  // or an older frame's texture, which the session may have taken back)
  function keepBinding(target, fn) {
    const gl = S.gl, prev = gl.getParameter(target === gl.TEXTURE_2D_ARRAY ? gl.TEXTURE_BINDING_2D_ARRAY : gl.TEXTURE_BINDING_2D);
    try { return fn(); } finally { gl.bindTexture(target, prev); }
  }
  function zeroTex(k) {
    const D = S.D, key = kindKey(k);
    if (D.zero[key]) return D.zero[key];
    const gl = S.gl, target = k.arr ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D;
    return keepBinding(target, () => {
      const fy = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), pm = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const t = gl.createTexture(); gl.bindTexture(target, t);
      const [ifmt, fmt, type, data] = k.int ? [gl.R16UI, gl.RED_INTEGER, gl.UNSIGNED_SHORT, new Uint16Array(1)] : k.la ? [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)] : [gl.R32F, gl.RED, gl.FLOAT, new Float32Array(1)];
      if (k.arr) gl.texImage3D(target, 0, ifmt, 1, 1, 1, 0, fmt, type, data); else gl.texImage2D(target, 0, ifmt, 1, 1, 0, fmt, type, data);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, fy); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm);
      return (D.zero[key] = t);
    });
  }
  // a texture that stands for the session's own (three.js binds the WebGL texture we give it, as it is: never uploaded)
  function placeholder(arr) {
    const t = arr ? new THREE.DataArrayTexture(null, 1, 1, 1) : new THREE.Texture();
    t.version = 0;
    return t;
  }
  // the session's texture made complete for texelFetch (nearest, no mipmaps: a new texture's default filter wants mipmaps
  // it does not have, and an incomplete texture reads as 0), every frame and every eye before anything draws, since the
  // session may hand out another texture each frame
  function ready(tex, arr) {
    if (!tex) return;
    const gl = S.gl, target = arr ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D;
    keepBinding(target, () => {
      gl.bindTexture(target, tex);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    });
  }
  // CPU depth (a phone's, say): the eye's values as metres in a float texture of our own
  function cpuUpload(E, info, rv) {
    const D = S.D, w = info.width, h = info.height, buf = info.data;
    const src = S.depth.format === 'float32' ? new Float32Array(buf) : new Uint16Array(buf);
    let tex = D.cpuTex[E.i];
    if (!tex || tex.image.width !== w || tex.image.height !== h) {
      if (tex) tex.dispose();
      const q = HOST.quiet; HOST.quiet = true;
      try { tex = D.cpuTex[E.i] = new THREE.DataTexture(new Float32Array(w * h), w, h, THREE.RedFormat, THREE.FloatType); } finally { HOST.quiet = q; }
    }
    const dst = tex.image.data;
    for (let j = 0; j < dst.length && j < src.length; j++) dst[j] = src[j] * rv;
    tex.needsUpdate = true;
  }
  // the depth's kind decided afresh (its shape changed: a texture array or a texture per eye, its format, its own range,
  // its scale): the stand-ins of the old kind forgotten, the reading and the probe again
  function redecide(from, to) {
    const D = S.D, t = performance.now();
    for (const x of D.ph) if (x) try { HOST.renderer.properties.remove(x); } catch (e) { /* gone */ }
    D.ph = []; D.kind = null; D.used = ''; S.decided = false; S.probeN = 0; S.probeAt = 0; S.probe = null; S.redecides++;
    if (t - S.shapeLogAt > 2000) { S.shapeLogAt = t; clog('occlusion renew', { why: 'shape', from, to, frames: S.frames, valid: S.valid, count: S.redecides }); }
  }
  // this frame's depth for each eye ({ tex, layer, scale, near, far, inf, matrix } or none). Only this frame's is used:
  // the session may take a texture back after its frame
  function depthStep(f) {
    const Q = S.depth;
    if (S.D) S.D.eyes = [];
    if (!Q.enabled || !S.views) return false;
    const gpu = Q.usage !== 'cpu-optimized';
    if (gpu && !S.binding) return false;
    if (!S.D) S.D = { kind: null, shape: '', cpu: !gpu, ph: [], cpuTex: [], eyes: [], zero: {}, used: '' };
    const D = S.D, rs = S.session.renderState || {}, fmt = get(S.session, 'depthDataFormat');
    if (fmt) Q.format = fmt;   // (read each frame: part of the depth's shape)
    S.frames++;
    let any = false, threw = false;
    S.views.forEach((view, i) => {
      let info = null;
      try { info = gpu ? S.binding.getDepthInformation(view) : f.getDepthInformation(view); } catch (e) { Q.errors++; Q.why = msg(e); threw = true; }
      if (!info || (gpu && !info.texture) || (!gpu && !info.data)) return;
      const g = k => { try { return info[k]; } catch (e) { return undefined; } };
      const arr = g('textureType') === 'texture-array';
      // a depth buffer's near and far: the depth information's own when it gives them (Quest Browser: 0.1 and Infinity),
      // else the session's
      const rv = +g('rawValueToMeters') || 1, dn = +g('depthNear'), df = +g('depthFar'), ownRange = dn > 0 && df > dn, far = ownRange ? df : (rs.depthFar || 1000);
      // the depth's shape (its kind of texture, its format, whether it gives its own range, its scale): one that changes
      // from what the kind was decided on (a depth provider started again after a sleep, say) is decided afresh
      const shape = (gpu ? g('textureType') : 'cpu') + '|' + Q.format + '|' + (ownRange ? 'own' : 'session') + '|' + rv;
      if (!any && D.kind && D.shape !== shape) redecide(D.shape, shape);
      if (!D.kind) { D.kind = gpu ? { arr, int: false, la: Q.format === 'luminance-alpha' } : { arr: false, int: false, la: false }; D.shape = shape; }
      const mat = g('normDepthBufferFromNormView'), M = mat && mat.matrix ? Array.from(mat.matrix) : IDENT;
      const E = { i, rv, tex: gpu ? info.texture : null, layer: arr ? (+g('imageIndex') || 0) : 0, matrix: M, cpu: !gpu,
        // (a 16-bit value read through a float sampler comes as value / 65535)
        scale: !gpu ? 1 : (Q.format === 'unsigned-short' && !D.kind.int ? rv * 65535 : rv),
        near: ownRange ? dn : (rs.depthNear || 0.1), far, inf: !(far < 1e6), own: ownRange };
      if (!gpu) cpuUpload(E, info, rv);
      else { if (!D.ph[i]) D.ph[i] = placeholder(D.kind.arr); ready(E.tex, D.kind.arr); }
      D.eyes[i] = E; any = true;
    });
    S.throwRun = threw && !any ? S.throwRun + 1 : 0;
    if (!any) return false;
    S.valid++;
    // the reading: until the probe has said, a depth buffer's when the depth gives its own range (as Quest Browser's
    // does), else metres; the probe (the room test's auto reading) looks once at the values themselves
    if (gpu && !S.decided && performance.now() - S.probeAt > 1000 && S.probeN < 6) {
      S.probeAt = performance.now(); S.probeN++;
      try { S.probe = probe(); } catch (e) { warn('the probe', e); S.probe = null; try { rawEnd(); } catch (er) { /* */ } }
    }
    decide();
    if (gpu && D.kind && S.views.some((v, i) => !D.eyes[i])) zeroTex(D.kind);   // (made before anything draws)
    return true;
  }
  // window (a depth buffer's) when every value is between 0 and 1 and they bunch near 1 and nothing scales them to metres
  // (or the depth gives its own near and far, which only a depth buffer needs); else metres
  function decide() {
    const D = S.D, E = D.eyes.find(Boolean), P = S.probe;
    if (!E) return;
    if (E.cpu) { D.used = 'metres'; S.decided = true; return; }
    const plain = E.scale === 1 || E.own;
    if (P && P.n) { D.used = P.buf && plain ? 'window' : 'metres'; S.decided = true; }
    else D.used = E.own ? 'window' : 'metres';
  }
  // per eye, as three.js draws the ArrayCamera one camera at a time (its left camera on layer 1, its right on layer 2):
  // that eye's texture, layer and reading
  function eyeUniforms(cam) {
    const m = O.quad.material, u = m && m.uniforms, D = S && S.D;
    if (!u || !D || !D.kind) return;
    const L = cam && cam.layers ? cam.layers.mask : 0, eye = L & 4 ? 1 : 0, E = (L & 6) ? D.eyes[eye] : null;
    if (E) {
      u.uLayer.value = E.layer; u.uScale.value = E.scale; u.uWin.value = D.used === 'window' ? 1 : 0;
      u.uNear.value = E.near; u.uFar.value = E.inf ? 1000 : E.far; u.uInf.value = E.inf ? 1 : 0; u.uM.value.fromArray(E.matrix);
    }
    if (D.cpu) u.uDepth.value = E ? D.cpuTex[eye] : cpuZero();
    else {
      const ph = D.ph[eye] || (D.ph[eye] = placeholder(D.kind.arr));
      u.uDepth.value = ph;
      const p = HOST.renderer.properties.get(ph);
      p.__webglTexture = E ? E.tex : D.zero[kindKey(D.kind)] || null; p.__webglInit = true;
    }
    m.uniformsNeedUpdate = true;
  }
  function cpuZero() { const D = S.D; return D.cpuZero || (D.cpuZero = new THREE.DataTexture(new Float32Array(1), 1, 1, THREE.RedFormat, THREE.FloatType)); }

  // the probe (raw WebGL, the room test's): each eye's 16 x 16 grid of raw values read back, a few times at most a
  // session until it has values; an integer texture refused by a float sampler is tried with an integer one
  function compile(fragBody, k) {
    const gl = S.gl, sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'compile'); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\n#define varying out\nin vec2 position;\n' + VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\n#define varying in\n' + defs(k) + FRAG_HEAD + fragBody));
    gl.bindAttribLocation(p, 0, 'position');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    return { p, uDepth: gl.getUniformLocation(p, 'uDepth'), uLayer: gl.getUniformLocation(p, 'uLayer') };
  }
  function probeProgram(k) {
    O.progs = O.progs || {};
    const key = kindKey(k);
    if (!(key in O.progs)) { try { O.progs[key] = compile(FRAG_PROBE, k); } catch (e) { O.progs[key] = null; warn('the probe\'s program', e); } }
    return O.progs[key];
  }
  function rawSetup() {
    const gl = S.gl;
    if (!O.vao) {
      O.vao = gl.createVertexArray(); gl.bindVertexArray(O.vao);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
    }
    if (!O.probeFb) {
      O.probeTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, O.probeTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 16, 16, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      O.probeFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, O.probeFb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, O.probeTex, 0);
    }
  }
  function rawEnd() {
    const gl = S.gl, r = HOST.renderer, L = S.session.renderState && S.session.renderState.baseLayer;
    gl.bindVertexArray(null); gl.useProgram(null);
    const was = r.getRenderTarget();   // r187 draws a session into its own XR render target, which resetState forgets
    r.resetState();   // three.js forgets what it thought was bound ...
    if (r.state.bindXRFramebuffer) r.state.bindXRFramebuffer(L ? L.framebuffer : null);   // ... and draws into the headset's framebuffer again (r128)
    else r.setRenderTarget(was);   // r187 (three.js stage 1, plan row TJ): bind that target again
  }
  function probe() {
    const gl = S.gl, D = S.D, out = { n: 0, over1: 0, median: 0, max: 0, buf: false };
    rawSetup();
    const vals = [];
    for (const E of D.eyes) {
      if (!E || E.cpu) continue;
      let k = D.kind, prog = probeProgram(k);
      if (!prog) break;
      gl.getError();
      const draw = () => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, O.probeFb); gl.viewport(0, 0, 16, 16);
        for (const c of [gl.BLEND, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.STENCIL_TEST]) gl.disable(c);
        gl.colorMask(true, true, true, true);
        gl.useProgram(prog.p); gl.bindVertexArray(O.vao);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(k.arr ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, E.tex);
        gl.uniform1i(prog.uDepth, 0); gl.uniform1f(prog.uLayer, E.layer);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        return gl.getError();
      };
      let err = draw();
      if (err === gl.INVALID_OPERATION && !k.int && !k.la) {
        const k2 = Object.assign({}, k, { int: true }), p2 = probeProgram(k2);
        if (p2) { k = k2; prog = p2; err = draw(); if (!err) { D.kind = k2; for (const X of D.eyes) if (X && !X.cpu) X.scale = X.rv; } }
      }
      if (err) continue;
      const px = new Uint8Array(16 * 16 * 4);
      gl.readPixels(0, 0, 16, 16, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (const v of new Float32Array(px.buffer)) if (isFinite(v) && v > 0) vals.push(v);
    }
    rawEnd();
    vals.sort((a, b) => a - b);
    out.n = vals.length;
    if (out.n) {
      out.median = vals[out.n >> 1]; out.max = vals[out.n - 1]; out.over1 = vals.filter(v => v > 1).length;
      out.buf = !out.over1 && out.median > 0.9 && out.max < 1;
    }
    return out;
  }

  // ---------------------------------------------------------------------------------------------- the room
  // a part's shape, to tell a real change from lastChangedTime moving on (a Quest 3 moved it about 56 times a second with
  // nothing changed): a plane by its corners, a mesh by its sizes and a sample of its values (a big scan is not hashed
  // whole every frame), the same arrays as last time taken as the same shape
  function shapeSig(o, kind, e) {
    if (kind === 'plane') return Array.from(o.polygon || []).map(p => Math.round(p.x * 1000) + ',' + Math.round(p.y * 1000) + ',' + Math.round(p.z * 1000)).join(';');
    const v = o.vertices || [], ix = o.indices || [];
    if (e && e.v === v && e.ix === ix && e.sig) return e.sig;
    const sv = Math.max(1, Math.floor(v.length / 1024)), si = Math.max(1, Math.floor(ix.length / 1024));
    let h = 7;
    for (let i = 0; i < v.length; i += sv) h = (h * 31 + Math.round(v[i] * 1000)) | 0;
    for (let i = 0; i < ix.length; i += si) h = (h * 31 + ix[i]) | 0;
    return v.length + ':' + ix.length + ':' + h;
  }
  // a part's own geometry (positions and a triangle index, in its own space): kept until it changes, never drawn by itself
  function buildPart(o, kind) {
    let pos, idx;
    if (kind === 'plane') {
      const pts = Array.from(o.polygon || []), ix = [];
      pos = new Float32Array(pts.length * 3);
      pts.forEach((p, k) => { pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z; });
      for (let k = 1; k + 1 < pts.length; k++) ix.push(0, k, k + 1);   // (the polygon is convex)
      if (!ix.length) return null;
      idx = Uint32Array.from(ix);
    } else {
      const v = o.vertices, ix = o.indices;
      if (!v || v.length < 9) return null;
      pos = new Float32Array(v);
      if (ix) idx = ix instanceof Uint32Array ? new Uint32Array(ix) : new Uint32Array(Array.from(ix));
      else { idx = new Uint32Array(Math.floor(pos.length / 9) * 3); for (let k = 0; k < idx.length; k++) idx[k] = k; }
    }
    return { pos, idx };
  }
  function dropPart(e) {
    if (!e.g) return;
    e.g = null; S.dirty = 2;
  }
  // the room's whole drawing is ONE mesh in reference-space coordinates (v137: a Quest's scan of 40 planes was 80 draws
  // and 40 uniform sets a frame): the parts that have a pose, each transformed by its pose into one growing buffer, made
  // again only when a shape, a part or whether it has a pose changes (at once), or when a pose moved by more than a
  // millimetre (at most four times a second: poses drift a little on their own), sending only what is used
  const POSE_TOL = 1e-3;   // (1 mm, or about 0.06 degrees: a scanned space's poses refine all the time, and a merge re-sends the whole room)
  function mergeRoom() {
    const lists = [S.meshes, S.planes];
    let nv = 0, ni = 0;
    for (const map of lists) for (const e of map.values()) if (e.g && e.has) { nv += e.g.pos.length / 3; ni += e.g.idx.length; }
    let R = O.rm;
    if (!R) {
      const q = HOST.quiet; HOST.quiet = true;
      try {
        R = O.rm = new THREE.Mesh(new THREE.BufferGeometry(), O.roomMat);
        R.matrixAutoUpdate = false; R.frustumCulled = false; R.renderOrder = -1; R.visible = false;
        R.userData.cap = { v: 0, i: 0 };
        O.room.add(R);
      } finally { HOST.quiet = q; }
    }
    const cap = R.userData.cap;
    // (nothing posed and nothing made yet, as with no room parts so far or a session without the room scan: the empty
    // geometry has no buffers to write, which threw on every frame until v327's fix, "Cannot read properties of undefined
    // (reading 'array')", the owner's log of 8 December 2026: hidden, merged as nothing)
    if (!nv && !ni && !cap.v) { R.visible = false; S.dirty = 0; S.merges++; S.mverts = 0; return; }
    if (nv > cap.v || ni > cap.i) {
      const cv = Math.max(nv, cap.v * 2, 3072), ci = Math.max(ni, cap.i * 2, 4608), old = R.geometry, g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cv * 3), 3).setUsage(THREE.DynamicDrawUsage));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(ci), 1).setUsage(THREE.DynamicDrawUsage));
      R.geometry = g; cap.v = cv; cap.i = ci;
      if (old) old.dispose();
    }
    const g = R.geometry, P = g.attributes.position.array, I = g.index.array;
    let vo = 0, io = 0;
    for (const map of lists) for (const e of map.values()) {
      if (!e.g || !e.has) continue;
      const p = e.g.pos, ix = e.g.idx, m = e.pm, n = p.length / 3;
      for (let k = 0; k < n; k++) {
        const x = p[k * 3], y = p[k * 3 + 1], z = p[k * 3 + 2], o = (vo + k) * 3;
        P[o] = m[0] * x + m[4] * y + m[8] * z + m[12]; P[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; P[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      }
      for (let k = 0; k < ix.length; k++) I[io + k] = ix[k] + vo;
      vo += n; io += ix.length;
      e.pm0 = e.pm.slice();   // (the pose as merged: later drift is measured against it)
    }
    const a = g.attributes.position, b = g.index;
    a.clearUpdateRanges(); a.addUpdateRange(0, vo * 3); a.needsUpdate = true;
    b.clearUpdateRanges(); b.addUpdateRange(0, io); b.needsUpdate = true;
    g.setDrawRange(0, io);
    R.visible = io > 0;
    S.dirty = 0; S.merges++; S.mverts = vo;
  }
  // each part's pose every frame; a part whose shape changed keeps its old drawing until the new one is built (never a
  // gap), at most two built a frame
  function roomSync(set, map, kind, f, ref, budget) {
    const seen = new Set();
    set.forEach(o => {
      seen.add(o);
      let e = map.get(o);
      if (!e || e.changed !== o.lastChangedTime) {
        let sig = '';
        try { sig = shapeSig(o, kind, e); } catch (err) { warn('the room scan', err); return; }
        if (e) { e.changed = o.lastChangedTime; if (sig !== e.sig) { e.sig = sig; e.stale = true; } }
        else { e = { g: null, changed: o.lastChangedTime, sig, stale: true, has: false, pm: new Float32Array(16), pm0: null }; map.set(o, e); }
        if (kind === 'mesh') { e.v = o.vertices; e.ix = o.indices; }
      }
      if (e.stale && budget.n > 0) {
        budget.n--; e.stale = false;
        let b = null;
        try { b = buildPart(o, kind); } catch (err) { warn('building the room', err); }
        if (b) { e.g = b; S.dirty = 2; S.built++; }
      }
      if (!e.g) return;
      let pose = null;
      try { pose = f.getPose(kind === 'plane' ? o.planeSpace : o.meshSpace, ref); } catch (err) { /* not this frame */ }
      const has = !!pose;
      if (has !== e.has) { e.has = has; S.dirty = 2; }
      if (has) {
        const mx = pose.transform.matrix, pm = e.pm;
        for (let k = 0; k < 16; k++) pm[k] = mx[k];
        if (!e.pm0) S.dirty = 2;
        else { for (let k = 0; k < 16; k++) if (Math.abs(pm[k] - e.pm0[k]) > POSE_TOL) { if (!S.dirty) S.dirty = 1; break; } }
      }
      S.parts++; if (has) S.posed++;
    });
    for (const [o, e] of map) if (!seen.has(o)) { dropPart(e); map.delete(o); S.dirty = 2; }
  }
  function roomStep(f, ref) {
    const budget = { n: 2 };
    S.parts = 0; S.posed = 0;
    // the meshes first: a posed global mesh (the headset's whole room as one) makes the planes the same thing twice, so
    // they are not drawn then (their parts forgotten)
    if (S.meshesOn) { let s = null; try { s = f.detectedMeshes; } catch (e) { /* none */ } if (s) roomSync(s, S.meshes, 'mesh', f, ref, budget); }
    let glob = false;
    for (const [o, e] of S.meshes) if (e.has && o.semanticLabel === 'global mesh') { glob = true; break; }
    const nowT = performance.now();
    if (glob) S.globAt = nowT; else if (S.globAt && nowT - S.globAt < 500) glob = true;   // (a global mesh without a pose for under half a second: the planes stay out, nothing is re-added and dropped)
    if (glob) { if (S.planes.size) { for (const e of S.planes.values()) dropPart(e); S.planes.clear(); S.dirty = 2; } }
    else if (S.planesOn) { let s = null; try { s = f.detectedPlanes; } catch (e) { /* none */ } if (s) roomSync(s, S.planes, 'plane', f, ref, budget); }
    // (hard changes at once, a drifting pose at most four times a second)
    if (S.dirty === 2 || (S.dirty === 1 && performance.now() - S.softAt >= 250)) { S.softAt = performance.now(); mergeRoom(); }
    return S.planes.size + S.meshes.size > 0;
  }

  // ---------------------------------------------------------------------------------------------- each frame
  // before the story's own frame (HOST.loading.wrap): the depth fetched for this frame, the room's parts placed, both
  // hung in the story's scene, so the story's render draws them first
  function step(f) {
    const r = HOST.renderer, s = HOST.session, pres = !!(r && s && r.xr.isPresenting);
    if (O.lost) { hide(); return; }   // (the WebGL context lost: nothing until it is restored, restored() below)
    if (S && (S.session !== s || !pres)) end();
    if (!pres || !ar()) { hide(); return; }
    // (three.js r128 also runs the loop on the window's frames when it is given during a session: such a frame has no
    // XRFrame, and the last frame's depth may be gone by then)
    if (!f) { if (O.quad) O.quad.visible = false; return; }
    if (!S) begin(s, r);
    const t = performance.now();
    // back from a sleep: asked again at once, and the watchdog's tries start afresh
    if (S.wakeDue) {
      const h = S.wakeDue;
      S.wakeDue = 0;
      for (const L of [S.td, S.tr]) { L.n = 0; L.at = t; L.gave = 0; }
      renew('wake', false, h);
    }
    // (frames that stopped coming for a while, as while the next story builds with the shell's loading scene: what was
    // missing before is counted afresh)
    if (t - (S.stepAt || t) > 5000) { S.missSince = 0; S.unposedSince = 0; S.throwRun = 0; }
    S.stepAt = t;
    const sc = storyScene();
    if (!sc) { hide(); S.missSince = 0; S.unposedSince = 0; S.throwRun = 0; stLook(t); return; }
    make();
    if (O.root.parent !== sc) sc.add(O.root);
    const m = mode(), wantD = m === 'both' || m === 'depth', wantR = m === 'both' || m === 'room';
    const ref = r.xr.getReferenceSpace();
    S.views = null;
    try { const vp = f.getViewerPose(ref); S.views = vp ? vp.views : null; } catch (e) { /* not this frame */ }
    let d = false, rm = false;
    if (S.D) S.D.eyes = [];
    if (wantD && S.views) {
      try { d = depthStep(f); } catch (e) { warn('the depth', e); d = false; }
    }
    if (d) O.quad.material = depthMaterial(S.D.kind, smooth);
    O.quad.visible = d;
    if (wantR) {
      try { rm = roomStep(f, ref); } catch (e) { warn('the room', e); }
    }
    O.room.visible = rm;
    O.root.visible = d || rm;
    // the watchdog: only while the session is visible (hidden or blurred, a headset may stop its depth on purpose) and
    // only for what the mode uses
    const v = get(s, 'visibilityState'), live = !v || v === 'visible';
    if (live && wantD && S.views && S.depth.enabled) depthWatch(d, t); else { S.missSince = 0; S.throwRun = 0; }
    if (live && wantR) roomWatch(t); else S.unposedSince = 0;
    // (a give-up of what the mode no longer uses says nothing more: the Debug line asks to leave AR only for what is wanted)
    if (!wantD && (S.td.gave || S.back.depth)) { S.td.gave = 0; S.back.depth = false; }
    if (!wantR && (S.tr.gave || S.back.room)) { S.tr.gave = 0; S.back.room = false; }
    stLook(t);
  }
  // depth that had come and is wanted, the views there, but none for T.lost; or its calls throwing on T.throws frames in
  // a row (from the start too)
  function depthWatch(d, t) {
    if (d) {
      S.lastDepthAt = t; S.everDepth = true; S.missSince = 0; S.td.gave = 0;
      steady(S.td, 'depth', t);
      if (S.back.depth) { S.back.depth = false; clog('occlusion back', { what: 'depth', why: S.back.why, ms: Math.round(t - S.back.at), renews: S.renews, resumes: S.resumes }); }
      return;
    }
    if (!S.missSince) S.missSince = t;
    if (S.throwRun >= T.throws) tryRenew('depth throws');
    else if (S.everDepth && t - S.missSince >= T.lost) tryRenew('depth lost');
  }
  // room parts there, none of them with a pose for T.room: the room built again (only the room); 'occlusion room' when
  // the parts posed go to or from none
  function roomWatch(t) {
    const n = S.posed;
    if ((n > 0) !== (S.posedLast > 0)) clog('occlusion room', { posed: n, parts: S.parts, planes: S.planes.size, meshes: S.meshes.size });
    S.posedLast = n;
    if (n > 0 || !S.parts) {
      S.unposedSince = 0;
      if (n > 0) {
        S.tr.gave = 0;
        steady(S.tr, 'room', t);
        if (S.back.room) { S.back.room = false; clog('occlusion back', { what: 'room', why: S.back.why, ms: Math.round(t - S.back.at), posed: n, parts: S.parts }); }
      }
      return;
    }
    if (!S.unposedSince) S.unposedSince = t;
    if (t - S.unposedSince >= T.room) tryRenew('room', true);
  }
  function wrap(fn) {
    if (!fn) return fn;
    return function (t, f) {
      try { step(f); } catch (e) { warn('the frame', e); hide(); }
      return fn(t, f);
    };
  }

  return {
    MODES, SAY,
    // the mode in use (a story's own, else this headset's), this headset's own, the next after one, and the story's
    mode, own: () => own, next: m => NEXT[MODES.includes(m) ? m : own], over: () => O.over, say: m => SAY[m] || SAY.off, note: m => (l => (l ? l + ' ' : '') + (NOTE[m] || NOTE.off))(lessLine()),
    // (v327) the note's line while AR's ladder asks for less, or a session asked for less waits to be entered again ('' at
    // the ladder's start): the headset menu shows it alone (its two lines), a press only asks again while it is LESS
    less: lessLine,
    // (written only when a person (or a link) chooses: a headset that never chose follows the default)
    // (by, plan row OL: what changed it, for the run log: 'menu' unless said, 'link' from #occl=)
    set(m, by) { if (!MODES.includes(m)) return; const was = modeKey(); own = m; try { localStorage.setItem('xrOccl', m); } catch (e) { /* storage blocked */ } modeSaid(was, by || 'menu'); },
    // Smooth edges (v195): this headset's own, on by default since v196 (it costs four reads a pixel in place of one)
    smooth: () => smooth,
    setSmooth(on, by) { const was = modeKey(); smooth = !!on; try { localStorage.setItem('xrOcclSmooth', smooth ? 'on' : 'off'); } catch (e) { /* storage blocked */ } modeSaid(was, by || 'menu'); },
    // (v328, the room's settings reset: shared.js) both back to their defaults, nothing kept (as before a person chose)
    defaults() { const was = modeKey(); own = 'depth'; smooth = true; try { localStorage.removeItem('xrOccl'); localStorage.removeItem('xrOcclSmooth'); } catch (e) { /* storage blocked */ } modeSaid(was, 'room defaults'); },
    // a story's own (the studio's scene: true is 'depth' since v195, as the default, 'both' only when asked by name;
    // false 'off', null this headset's own again); cleared when the story changes (detach)
    scene(m) { const was = modeKey(); O.over = m === true ? 'depth' : m === false ? 'off' : MODES.includes(m) ? m : null; modeSaid(was, 'scene'); return O.over; },
    sig: () => mode() + (O.over ? '!' : '') + (ar() ? 'a' : '') + (smooth ? 's' : '') + (S && (S.td.gave || S.tr.gave) ? 'x' : '') + (l => (l === LESS ? 'l' : l ? 'g' : ''))(lessLine()),
    ar, wrap,
    // the shell, before a story is disposed: out of its scene (hung in the next one's on its first frame) and its own
    // choice forgotten
    detach() { const was = modeKey(), had = !!O.over; O.over = null; if (had) modeSaid(was, 'story change'); if (O.root && O.root.parent) O.root.parent.remove(O.root); },
    // the WebGL context lost and restored (index.html's makeRenderer): nothing drawn meanwhile; restored, our own GL
    // objects (the probe's program, its quad and framebuffer, the zero textures) belong to the lost context, so they are
    // forgotten and the session's part begins anew on the next frame (three.js makes its own again; the headset's layer
    // would need the session started again, which only leaving AR and entering again does)
    lost() { O.lost = true; hide(); },
    restored() {
      O.lost = false; O.restored++;
      O.progs = null; O.vao = null; O.probeFb = null; O.probeTex = null;
      if (S && S.D) { S.D.zero = {}; S.D.cpuTex = []; S.D.cpuZero = null; }
      end();
    },
    // (plan row OL) the Debug line's state in a word ({ st, why }: status() above), the depth's age for the run log's rows
    // (ms since the last frame with depth; -1 none yet this session; null not in AR, or no depth wanted: the session gave
    // none, or the mode in use is room or off, so a run without depth reads as no alarm) and what last changed the mode
    status, age: () => (S && S.depth.enabled && (mode() === 'both' || mode() === 'depth') ? (S.lastDepthAt ? Math.round(performance.now() - S.lastDepthAt) : -1) : null), by: () => O.by,
    // the Debug tab's line
    line() {
      const m = mode(), what = SAY[m] + (O.over ? ' (the scene\'s)' : '');
      if (!S) return what + ' · not in AR';
      const Q = S.depth, D = S.D, E = D && D.eyes.find(Boolean), t = performance.now(), ago = S.lastDepthAt ? Math.round((t - S.lastDepthAt) / 1000) : 0;
      if (S.td.gave) return what + ' · ' + (S.everDepth ? 'depth stopped ' + ago + ' s ago' : 'no depth came (' + (Q.why || 'none given') + ')') + ': leave AR and enter again';
      if (S.tr.gave) return what + ' · the room scan stopped: leave AR and enter again';
      const dp = !Q.enabled ? 'no depth' + (S.less ? ' (AR asks for less: ' + S.less + ')' : '') : E ? 'depth ' + (E.cpu ? 'CPU' : 'GPU') + ', ' + (D.used || '?')
        : !(m === 'both' || m === 'depth') ? 'depth not used' : S.everDepth && S.missSince && t - S.missSince > 1000 ? 'depth stopped ' + ago + ' s ago, asked again ' + S.td.n : 'depth waiting';
      return what + ' · ' + dp + (smooth ? ' · smooth' : '') + ' · room ' + (S.planes.size + S.meshes.size) + (S.renews + S.roomRenews ? ' · renewed ' + (S.renews + S.roomRenews) : '');
    },
    // for the headset's alignment samples (shared.js, every 5 s in a room): short keys
    sample() {
      if (!S) return null;
      const Q = S.depth, D = S.D;
      return { m: mode(), sm: smooth ? 1 : 0, u: Q.usage || '', f: Q.format || '', k: D && D.kind ? kindKey(D.kind) : '', r: D ? D.used : '', a: depthActive(), n: S.frames, v: S.valid,
        ago: S.lastDepthAt ? Math.round(performance.now() - S.lastDepthAt) : -1, e: Q.errors, pl: S.planes.size, me: S.meshes.size, po: S.posed, rn: S.renews, rr: S.roomRenews };
    },
    // for tests: the times above shortened ({ wake, lost, room, every, cap, throws, calm, look }, in ms; null the defaults again)
    times(o) {
      if (o === null) Object.assign(T, T0);
      else if (o) for (const k of Object.keys(T)) if (typeof o[k] === 'number' && o[k] >= 0) T[k] = o[k];
      return Object.assign({}, T);
    },
    // for tests: what is set and drawn now
    state() {
      const D = S && S.D;
      return { mode: mode(), own, smooth, mat: O.quad && O.quad.material && O.quad.material.fragmentShader ? (O.quad.material.fragmentShader.includes('toMetres') ? 'smooth' : 'nearest') : '', over: O.over, ar: ar(), session: !!S, root: !!(O.root && O.root.visible && O.root.parent), inScene: !!(O.root && O.root.parent && O.root.parent === storyScene()),
        quad: !!(O.quad && O.quad.visible), roomShown: !!(O.room && O.room.visible), lost: O.lost, restored: O.restored,
        gl: { vao: !!O.vao, probe: !!O.probeFb, progs: O.progs ? Object.keys(O.progs).length : 0 },
        depth: S ? Object.assign({}, S.depth, { kind: D && D.kind, shape: D ? D.shape : '', used: D ? D.used : '', eyes: D ? D.eyes.map(E => !!E) : [], frames: S.frames, valid: S.valid, decided: S.decided, probe: S.probe, probeN: S.probeN }) : null,
        room: S ? { planes: S.planes.size, meshes: S.meshes.size, built: S.built, merges: S.merges, verts: S.mverts, on: [S.planesOn, S.meshesOn], parts: S.parts } : null,
        lastDepthAt: S ? S.lastDepthAt : 0, hiddenAt: S ? S.hiddenAt : 0, hidLast: S ? S.hidLast : 0, renews: S ? S.renews : 0, roomRenews: S ? S.roomRenews : 0,
        redecides: S ? S.redecides : 0, resumes: S ? S.resumes : 0, bindings: S ? S.bindings : 0, posed: S ? S.posed : 0, depthActive: depthActive(),
        tries: S ? { depth: S.td.n, room: S.tr.n } : null, gaveUp: S ? { depth: !!S.td.gave, room: !!S.tr.gave } : null, told: !!(S && S.told), by: O.by, status: status() };
    },
    parts: () => ({ root: O.root, quad: O.quad, room: O.room }),
  };
});
