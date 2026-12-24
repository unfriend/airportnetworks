// The chooser (HOST.chooser, v405; the owner, 24 December 2026: "change the double press stick thing to show a menu where i
// can select planes or cat"): what the right stick clicked twice opens in a headset while two or more extras claim it
// (the control 'stick2', extras/README.md; with one alone the double click is that extra's own, as before). One plate an
// extra stands side by side in front of you, each with the extra's own live miniature on a small stand before it, its
// name and a line of its controls; the picked one comes forward, grows a little and lights up. It looks and listens only:
// which extras there are, their miniatures, whether one is out, and bringing one out or putting it away are the slot's
// (HOST.extras.front(), docs/agents/shell.md "The chooser"). Loaded on demand (HOST.mods, as a headset session begins
// with two claimants, or at the first double click), handed HOST.shellLink.
//   Where: placed once as it opens, AT.d ahead of your head along its yaw and a little below your eyes, on an arc about
// you; then it stays where it is in the scene (the renderer's reference space, as the menu and the notices hang: moving a
// story's rig does not carry it off). It hangs in the stage (HOST.stage) and goes with a story change (detach).
//   Input, while it is open: the right stick left and right (a step a push, again after REP ms, no wrap), its single
// click (shared.js's sticks wait for a second one as ever, which closes it), A, B (closes), and either ray with its
// trigger or pinch (HOST.collab.ray and press ask ray() and press() here). The slot keeps that controller from the
// stories, the walking and any extra running meanwhile (HOST.extras.claims, steers, choosing).
//   Drawing: opaque plates, small opaque meshes, no lights of the story's. It is drawn over the story, as the menu is, yet
// has depth of its own: its materials are all in the see-through pass (after everything opaque), between the menu's
// things (52 to 56) and the pointers' rays (60), and a plate first writes a far depth over its own patch (punch), so its
// parts and the miniature sort among themselves, whatever stands in front of them in the story. Nothing is allocated in a
// frame; a plate's words are drawn once to a canvas and again only when they change.
HOST.chooser = (function () {
  'use strict';
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, DEG = Math.PI / 180;
  // a plate (m): its width, height, corner, thickness, the height of its words (from the bottom), the canvas's px a metre
  const W = 0.17, H = 0.21, RAD = 0.017, TH = 0.007, TXT = 0.098, PPM = 512 / W;
  // where: ahead of the head, below the eyes (m), an arc's step a plate, how far a plate leans back
  const AT = { d: 0.62, down: 0.10, step: 0.325, rec: 8 * DEG };
  // the miniature's stand, before the plate: its top's height and place from the plate's middle, its radius, leaning to you
  const STAND = { y: 0.008, z: 0.051, r: 0.047, h: 0.006, tilt: 9 * DEG };
  // the stick: a step at push, ready again under back; again after rep ms while held; closes after idle ms unused, or
  // once your head is far from where it was opened (m)
  const PUSH = 0.55, BACK = 0.35, REP = 350, IDLE = 9000, FAR = 1.1;
  // a click begun is judged once its second could have come (shared.js's sticks, CLK.gap: 400 ms); the pick stays where it
  // was till then, STILL ms at most, or longer while the stick is held down. One begun within HASTY ms of the opening is a
  // third click of the double click that opened it. A miniature not there yet is asked for again every ASK ms
  const STILL = 450, HASTY = 220, ASK = 250;
  // why one just refused to come stays on its plate this long, when nothing else says why (ms)
  const SAID = 4000;
  // each plate comes in stagger ms after the one before; the springs' stiffness (1/s; critically damped: no overshoot):
  // coming in, the miniature, the pick, leaving
  const STAGGER = 60, WIN = 21, WMINI = 19, WHOT = 24, WOUT = 38;
  const ORD = { punch: 57, body: 57.1, front: 57.2, hint: 57.3, stand: 57.4, mini: 57.5 }, MAX = 5;
  const INK = '#e7eef8', MUTED = '#a9b8cc', CYAN = '#46d9ff', AMBER = '#ffc56b';
  const FONT = (px, w) => `${w || 400} ${px}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
  const KEPT = 'extraPick';   // (the last one chosen, this device's)

  let L = null;   // the shell's link (shared.js, HOST.shellLink)
  const C = { on: false, shown: false, openedAt: 0, want: null, why: '', t: 0, keys: [], pick: 0, used: 0, dir: 0, next: 0, ready: false, clickOK: false, down: false, still: 0, lx: 0,
    lean: { x: 0, v: 0 }, head: new V3(), root: null, hint: null, hintSay: '', looked: 0, font: false, plates: [], picks: 0 };
  // what each controller points at: { r: the answer kept for HOST.collab.ray, on: a plate's place or -1, seen }
  const RAYS = [0, 1].map(() => ({ r: { kind: 'shell', point: new V3(), dist: 0, on: false }, on: -1, seen: false }));
  const front = () => (HOST.extras && HOST.extras.front ? HOST.extras.front() : null);
  const log = (ev, o) => { try { if (L && L.log) L.log(ev, o); } catch (e) { /* no log */ } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  function sfx(name, at, o) {
    if (!HOST.sfx || !HOST.sfx.play || !HOST.session) return;
    try { HOST.sfx.play(name, Object.assign({ at: at ? [at.x, at.y, at.z] : null }, o)); } catch (e) { /* no sound */ }
  }
  function pulse(src, v, ms) { try { const a = src && src.gamepad && src.gamepad.hapticActuators; if (a && a[0] && a[0].pulse) a[0].pulse(v, ms); } catch (e) { /* no haptics */ } }
  // a critically damped spring's exact step towards to (w: its stiffness): as smooth at 30 frames a second as at 120
  function spring(S, to, w, dt) { const x = S.x - to, e = Math.exp(-w * dt), c = (S.v + w * x) * dt; S.x = to + (x + c) * e; S.v = (S.v - w * c) * e; return S.x; }
  function srcAt(i) { try { return HOST.session.inputSources[i] || null; } catch (e) { return null; } }
  // the right controller (with a gamepad), or null: by index, nothing made a frame
  function rightPad(s) {
    try { const l = s.inputSources; for (let i = 0; i < l.length; i++) { const x = l[i]; if (x && x.handedness === 'right' && !x.hand && x.gamepad) return x; } } catch (e) { /* gone */ }
    return null;
  }

  // ------------------------------------------------------------------------------------------------ the look
  // The plate's face: a dark gradient in the menu's colours, a light behind the miniature, its words (a canvas, their
  // colours premultiplied) and its border, all in one draw; uHot how picked it is, uA its fade as it comes and goes, uDim
  // a plate not picked a little darker, uFlash as it is chosen. The gradients are dithered (dark ones show bands in VR)
  const FACE_V = 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const FACE_F = `
varying vec2 vP;
uniform sampler2D uMap; uniform float uHot, uA, uDim, uFlash; uniform vec3 uAcc; uniform vec4 uBox;
void main() {
  vec2 q = abs(vP) - uBox.xy + uBox.z;
  float e = uBox.z - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
  float v = vP.y / uBox.y * 0.5 + 0.5;
  vec3 c = mix(vec3(0.030, 0.053, 0.096), vec3(0.060, 0.102, 0.165), v * v);
  vec2 g = (vP - vec2(0.0, 0.050)) / vec2(0.060, 0.050);
  c += uAcc * exp(-dot(g, g)) * (0.10 + 0.20 * uHot);
  vec4 t = texture2D(uMap, vec2(vP.x / uBox.x * 0.5 + 0.5, (vP.y + uBox.y) / uBox.w));
  c = c * (1.0 - t.a) + t.rgb;
  c *= uDim;
  float w = mix(0.0010, 0.0019, uHot), line = 1.0 - smoothstep(w - 0.0003, w + 0.0003, e);
  c += uAcc * exp(-e / 0.0065) * (0.26 * uHot + 0.5 * uFlash);
  c = mix(c, mix(mix(vec3(0.20, 0.27, 0.37), uAcc, uHot), vec3(1.0), uFlash * 0.75), line);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0;
  gl_FragColor = vec4(c, uA);
}`;
  // the plate's body and the stand: lit in view space by a light of their own, the same in every story
  const LIT_V = 'varying vec3 vN; varying vec3 vP; varying float vUp; void main() { vP = position; vUp = normal.y; vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const BODY_F = `
varying vec3 vN; uniform float uHot, uA, uDim, uFlash; uniform vec3 uAcc;
void main() {
  vec3 n = normalize(vN);
  float d = max(dot(n, normalize(vec3(-0.35, 0.85, 0.4))), 0.0);
  vec3 c = mix(vec3(0.075, 0.110, 0.165), uAcc * 0.62, 0.55 * uHot) * (0.45 + 1.15 * d);
  gl_FragColor = vec4(mix(c * uDim, vec3(1.0), uFlash * 0.5), uA);
}`;
  // (the stand's top: a dark disc with the miniature's soft shadow in its middle and a thin ring of light at its edge)
  const STAND_F = `
varying vec3 vN; varying vec3 vP; varying float vUp; uniform float uHot, uA, uDim, uFlash; uniform vec3 uAcc;
void main() {
  vec3 n = normalize(vN);
  float d = max(dot(n, normalize(vec3(-0.35, 0.85, 0.4))), 0.0), r = length(vP.xz) / ${STAND.r.toFixed(4)};
  vec3 c = vec3(0.105, 0.150, 0.215) * (0.40 + 0.95 * d);
  if (vUp > 0.5) {
    c *= 1.0 - 0.62 * exp(-r * r * 3.2);
    float ring = smoothstep(0.80, 0.84, r) * (1.0 - smoothstep(0.90, 0.94, r));
    c += uAcc * (ring * (0.22 + 0.75 * uHot) + exp(-pow((r - 0.87) / 0.13, 2.0)) * 0.20 * uHot);
  } else c += uAcc * 0.10 * uHot;
  gl_FragColor = vec4(mix(c * uDim, vec3(1.0), uFlash * 0.3), uA);
}`;
  const GEO = {};
  function rounded(w, h, r) {
    const s = new THREE.Shape(), x = w / 2, y = h / 2, q = Math.PI / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -q, 0, false);
    s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, q, false);
    s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, q, 2 * q, false);
    s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, 2 * q, 3 * q, false);
    return s;
  }
  function build() {
    if (C.root) return;
    HOST.quietly(() => {
      C.root = new THREE.Group(); C.root.name = 'chooser';
      GEO.face = new THREE.ShapeGeometry(rounded(W, H, RAD), 10);
      GEO.body = new THREE.ExtrudeGeometry(rounded(W, H, RAD), { depth: TH, bevelEnabled: true, bevelThickness: 0.0016, bevelSize: 0.0016, bevelSegments: 3, steps: 1, curveSegments: 10 });
      GEO.body.translate(0, 0, -TH - 0.0016 - 0.0003);   // (its front just behind the face, a thin bevel round it)
      GEO.stand = new THREE.CylinderGeometry(STAND.r, STAND.r + 0.0022, STAND.h, 48, 1); GEO.stand.translate(0, -STAND.h / 2, 0);
      GEO.punch = new THREE.PlaneGeometry(W + 0.05, H + 0.07); GEO.punch.translate(0, 0.018, -0.045);
      GEO.plain = new THREE.OctahedronGeometry(0.036, 0);   // (an extra with no miniature of its own)
      GEO.mPunch = new THREE.MeshBasicMaterial({ colorWrite: false, fog: false, depthFunc: THREE.AlwaysDepth, transparent: true });
      // the hint under the plates
      const cv = document.createElement('canvas'); cv.width = 760; cv.height = 60;
      const tex = new THREE.CanvasTexture(cv); tex.anisotropy = aniso(); tex.premultiplyAlpha = true;
      const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
      C.hint = new THREE.Mesh(new THREE.PlaneGeometry(cv.width / PPM * 1.2, cv.height / PPM * 1.2), m);
      C.hint.userData = { cv, tex }; C.hint.renderOrder = ORD.hint;
      C.root.add(C.hint);
      // (the app's font, as the menu's: the words drawn before it has come are drawn again)
      if (document.fonts && document.fonts.load) Promise.all([document.fonts.load(FONT(30, 700)), document.fonts.load(FONT(30))]).then(() => { C.font = true; }, () => {});
    });
  }
  function aniso() { try { return Math.min(8, HOST.renderer.capabilities.getMaxAnisotropy()); } catch (e) { return 1; } }
  // a plate's parts, made once and kept (at most MAX of them)
  function plate(i) {
    if (C.plates[i]) return C.plates[i];
    return HOST.quietly(() => {
      const cv = document.createElement('canvas'); cv.width = Math.round(W * PPM); cv.height = Math.round(TXT * PPM);
      const tex = new THREE.CanvasTexture(cv);
      tex.premultiplyAlpha = true; tex.anisotropy = aniso();
      const u = { uMap: { value: tex }, uHot: { value: 0 }, uA: { value: 0 }, uDim: { value: 1 }, uFlash: { value: 0 }, uAcc: { value: new THREE.Color(CYAN) }, uBox: { value: new THREE.Vector4(W / 2, H / 2, RAD, TXT) } };
      const mat = (vs, fs) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, transparent: true });
      const p = { i, key: '', u, cv, tex, g: new THREE.Group(), st: new THREE.Group(), mini: new THREE.Group(), plain: null, obj: null, card: null, none: false, ask: 0, till: 0, mats: [], title: '', line: '', out: false, no: '', sig: null,
        a: 0, wait: 0, leap: 0, kin: { x: 0, v: 0 }, km: { x: 0, v: 0 }, hot: { x: 0, v: 0 }, shake: { x: 0, v: 0 }, flash: 0, at: new V3(), inv: new M4(), rest: new V3() };
      const add = (to, geo, m, ord) => { const x = new THREE.Mesh(geo, m); x.renderOrder = ord; to.add(x); return x; };
      add(p.g, GEO.punch, GEO.mPunch, ORD.punch);
      add(p.g, GEO.body, mat(LIT_V, BODY_F), ORD.body);
      add(p.g, GEO.face, mat(FACE_V, FACE_F), ORD.front);
      p.st.position.set(0, STAND.y, STAND.z); p.st.rotation.x = STAND.tilt;
      p.standMesh = add(p.st, GEO.stand, mat(LIT_V, STAND_F), ORD.stand);
      p.plain = add(p.mini, GEO.plain, mat(LIT_V, BODY_F.replace('0.075, 0.110, 0.165', '0.27, 0.35, 0.47')), ORD.mini); p.plain.position.y = 0.055; p.plain.visible = false;
      p.st.add(p.mini); p.g.add(p.st); C.root.add(p.g);
      return (C.plates[i] = p);
    });
  }
  // words in at most max lines, of about the same length (the fewest lines they take, then as narrow as those allow);
  // broken after a comma where that takes no more lines
  function lines(c, s, w, max) {
    const by = breaks(c, String(s).split(/\s+/).filter(Boolean), w, max), at = breaks(c, String(s).split(/(?<=,)\s+/).filter(Boolean), w, max);
    return at.length <= by.length && at.every(l => c.measureText(l).width <= w) ? at : by;
  }
  function breaks(c, words, w, max) {
    const brk = lim => { const out = []; let cur = ''; for (const x of words) { const t = cur ? cur + ' ' + x : x; if (cur && c.measureText(t).width > lim) { out.push(cur); cur = x; } else cur = t; } if (cur) out.push(cur); return out; };
    let L1 = brk(w);
    if (L1.length > max) { L1 = L1.slice(0, max); let z = L1[max - 1]; while (z.length > 1 && c.measureText(z + '…').width > w) z = z.slice(0, -1); L1[max - 1] = z.replace(/[\s,.:;]+$/, '') + '…'; return L1; }
    for (let k = w - 12; k > w * 0.4; k -= 12) { const t = brk(k); if (t.length > L1.length || t.some(l => c.measureText(l).width > k)) break; L1 = t; }
    return L1;
  }
  // a plate's words: its name, then a line of its controls; out: that it is out and what choosing it does; no: why it
  // cannot come out now. (At 0.62 m: the name 19 mm high, the line 12.5 mm, a little larger to the eye than the menu's)
  function words(p) {
    const c = p.cv.getContext('2d'), w = p.cv.width, mm = PPM / 1000;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, p.cv.height);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    let px = 19 * mm;
    for (c.font = FONT(px, 700); px > 11 * mm && c.measureText(p.title).width > w - 30; ) { px -= 2; c.font = FONT(px, 700); }
    c.fillStyle = p.no ? MUTED : INK; c.fillText(p.title, w / 2, 38 * mm);
    let y = 55.5 * mm;
    const say = (s, col, size, wt, max, lh) => { c.font = FONT(size * mm, wt); c.fillStyle = col; for (const l of lines(c, s, w - 34, max)) { c.fillText(l, w / 2, y); y += lh * mm; } };
    if (p.no) say(p.no, AMBER, 11.2, 400, 3, 14);
    else if (p.out) { say('It is out', CYAN, 12.5, 700, 1, 15.5); say('Choose: put it away', MUTED, 12.5, 400, 1, 15.5); }
    else say(p.line, MUTED, 12.5, 400, 3, 15.5);
    p.tex.needsUpdate = true;
  }
  function hintWords(s) {
    if (C.hintSay === s && C.hint.userData.font === C.font) return;
    C.hintSay = s; C.hint.userData.font = C.font;
    const { cv, tex } = C.hint.userData, c = cv.getContext('2d'), w = cv.width, h = cv.height;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.font = FONT(28); c.textAlign = 'center'; c.textBaseline = 'middle';
    const bw = Math.min(w - 4, c.measureText(s).width + 54), x = (w - bw) / 2, r = (h - 6) / 2;
    c.beginPath(); c.moveTo(x + r, 3); c.arcTo(x + bw, 3, x + bw, h - 3, r); c.arcTo(x + bw, h - 3, x, h - 3, r); c.arcTo(x, h - 3, x, 3, r); c.arcTo(x, 3, x + bw, 3, r); c.closePath();
    c.fillStyle = '#0a1322'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2b3a50'; c.stroke();
    c.fillStyle = MUTED; c.fillText(s, w / 2, h / 2 + 1);
    tex.needsUpdate = true;
  }

  // ------------------------------------------------------------------------------------------ the miniatures
  // An extra's card() (extras/README.md): { object, step(dt, t, hot), title, line } or null. Its object hangs on the
  // stand while the chooser is up; one that is not there yet is asked for again every ASK ms, an extra with no card() or
  // whose card() threw (the slot gives false) no more. Its materials are put in the
  // see-through pass and its meshes in the chooser's order (their own order among themselves kept), and put back as it goes
  function hangCard(p, t) {
    const F = front(), k = F ? F.card(p.key) : null;
    p.card = k || null; p.none = k === false; p.ask = t + ASK;
    if (k && typeof k.title === 'string' && k.title) p.title = k.title.slice(0, 24);
    if (k && typeof k.line === 'string') p.line = k.line.slice(0, 90);
    const o = k && k.object;
    p.plain.visible = !(o && o.isObject3D);
    if (p.plain.visible) return;
    p.obj = o; p.mats.length = 0;
    o.traverse(x => {
      if (x.isGroup && x.renderOrder) return;   // (a group's order of its own would lift it out of the chooser's)
      if (!x.material) return;
      p.mats.push([x, 'renderOrder', x.renderOrder]);
      x.renderOrder = ORD.mini + clamp(x.renderOrder || 0, 0, 20) * 0.01;
      for (const m of Array.isArray(x.material) ? x.material : [x.material]) {
        if (!m.transparent) { p.mats.push([m, 'transparent', false]); m.transparent = true; }
        if (m.side === THREE.DoubleSide && m.forceSinglePass === false) { p.mats.push([m, 'forceSinglePass', false]); m.forceSinglePass = true; }   // (else three.js draws it twice, its program looked up anew each frame)
      }
    });
    p.mini.add(o);
  }
  function dropCard(p) {
    p.mini.position.set(0, 0, 0);
    if (p.obj) { if (p.obj.parent === p.mini) p.mini.remove(p.obj); for (let i = p.mats.length - 1; i >= 0; i--) p.mats[i][0][p.mats[i][1]] = p.mats[i][2]; }
    p.obj = null; p.card = null; p.none = false; p.mats.length = 0; p.plain.visible = false;
  }

  // ------------------------------------------------------------------------------------------ opening, closing
  // asked for: placed at the next frame with the head's pose. keys: the extras to choose from, in their order
  function open(keys, why) {
    if (C.on || !HOST.session || !keys || keys.length < 1) return false;
    if (C.shown) drop();   // (the last one still leaving)
    C.keys = keys.slice(0, MAX); C.why = ''; C.on = true; C.want = { why: why || '', n: 0 };
    return true;
  }
  const _p = new V3(), _q = new Q4(), _v = new V3(), _u = new V3(), _m = new M4(), _s = new V3(1, 1, 1), _e = new THREE.Euler(0, 0, 0, 'YXZ');
  function headPose(f) {
    let vp = null;
    try { const ref = HOST.renderer.xr.getReferenceSpace(); vp = ref ? f.getViewerPose(ref) : null; } catch (e) { /* not this frame */ }
    if (!vp) return false;
    const p = vp.transform.position, o = vp.transform.orientation;
    _p.set(p.x, p.y, p.z); _q.set(o.x, o.y, o.z, o.w);
    return true;
  }
  function place(t) {
    build();
    C.head.copy(_p);
    // which way you face along the floor; looking steeply up or down, the head's own up says it
    _v.set(0, 0, -1).applyQuaternion(_q);
    if (Math.hypot(_v.x, _v.z) < 0.25) { const dn = _v.y < 0 ? 1 : -1; _v.set(0, dn, 0).applyQuaternion(_q); }
    const yaw = Math.atan2(-_v.x, -_v.z);
    C.root.position.set(_p.x, _p.y - AT.down, _p.z);
    C.root.quaternion.setFromAxisAngle(_u.set(0, 1, 0), yaw);
    _m.compose(C.root.position, C.root.quaternion, _s);
    const n = C.keys.length, F = front();
    for (let i = 0; i < Math.max(n, C.plates.length); i++) {
      const p = i < n ? plate(i) : C.plates[i];
      p.g.visible = false;
      if (i >= n) continue;
      p.key = C.keys[i]; p.title = F ? F.title(p.key) : p.key; p.line = ''; p.sig = null;
      p.a = (i - (n - 1) / 2) * AT.step;
      p.at.set(Math.sin(p.a) * AT.d, 0, -Math.cos(p.a) * AT.d);
      // (what a ray is held against: the plate where it rests, so its own moves never flicker the pick)
      _q.setFromEuler(_e.set(-AT.rec, -p.a, 0, 'YXZ'));
      p.inv.compose(p.at, _q, _s).premultiply(_m);
      p.rest.setFromMatrixPosition(p.inv);
      p.inv.copy(p.inv).invert();
      p.kin.x = p.kin.v = p.km.x = p.km.v = p.hot.x = p.hot.v = p.shake.x = p.shake.v = 0; p.flash = 0; p.leap = 0; p.wait = i * STAGGER;
      p.out = F ? F.runs(p.key) : false; p.no = !p.out && F ? F.why(p.key) : '';
      if (F && !F.here(p.key)) F.load(p.key);
      p.till = 0; dropCard(p); hangCard(p, t);
    }
    // picked: the one that is out, else the last chosen here, else the first
    let k = -1, kept = '';
    for (let i = 0; i < n; i++) if (C.plates[i].out) { k = i; break; }
    try { kept = localStorage.getItem(KEPT) || ''; } catch (e) { /* no storage */ }
    if (k < 0) k = Math.max(0, C.keys.indexOf(kept));
    C.pick = k; C.plates[k].hot.x = 0.6;   // (it comes in picked already)
    // the stick, its click, A and the rays count only once they have been at rest: what is down as it opens does nothing
    C.dir = 0; C.ready = false; C.clickOK = false; C.down = false; C.still = 0; C.lx = 0; C.lean.x = C.lean.v = 0;
    for (const r of RAYS) { r.on = -1; r.seen = false; }
    C.t0 = C.t = C.used = C.looked = t; C.openedAt = performance.now(); C.shown = true;
    if (L && L.menu) L.menu(false, 'chooser');   // (the headset menu, open behind it: closed)
    const right = HOST.session && rightPad(HOST.session);
    hintWords(right ? 'Stick left or right  ·  click or A: choose  ·  B: close' : 'Point at one and pinch to choose it');
    C.hint.position.set(0, -H / 2 - 0.028, -AT.d * Math.cos((n - 1) / 2 * AT.step * 0.6) + 0.02); C.hint.rotation.x = -AT.rec - 6 * DEG;
    C.hint.material.opacity = 0;
    log('chooser', { open: true, by: C.want.why, keys: C.keys.join(','), pick: C.keys[k] });
    sfx('open', _v.setFromMatrixPosition(_m).addScaledVector(_u.set(0, 0, -1).applyQuaternion(C.root.quaternion), AT.d), { gain: 0.7 });
    C.want = null;
  }
  // closed: it leaves by itself (a few frames more); by hand it says so with a sound
  function close(why) {
    if (!C.on) return false;
    C.on = false; C.why = why || ''; C.want = null;
    log('chooser', { open: false, by: C.why });
    if (!C.shown) return true;
    for (let i = 0; i < C.keys.length; i++) C.plates[i].wait = 0;
    if (C.why === 'b' || C.why === 'twice') sfx('close', C.plates[C.pick].rest, { gain: 0.7 });
    if (C.why === 'chosen') C.plates[C.pick].wait = 110;   // (the chosen one a moment longer)
    C.gone = C.t;
    return true;
  }
  // gone at once, nothing of it left in the scene (a story change, the session's end)
  function drop() {
    if (C.on) close('gone');
    C.shown = false; C.want = null;
    for (const p of C.plates) { p.g.visible = false; dropCard(p); }
    if (C.root && C.root.parent) C.root.parent.remove(C.root);
  }

  // ------------------------------------------------------------------------------------------------ choosing
  // is a click of the stick under way (its button down, or its second one still to come)? The pick stays then: neither the
  // stick held over nor a hand that shook as it pressed makes it choose another one
  const still = () => C.down || performance.now() < C.still;
  function setPick(i, src) {
    if (i === C.pick || i < 0 || i >= C.keys.length) return;
    C.pick = i; C.used = C.t; C.picks++;
    sfx('hover', C.plates[i].rest);
    pulse(src, 0.3, 14);
  }
  function choose(by, src) {
    if (!C.on || !C.shown) return false;
    const p = C.plates[C.pick], F = front();
    C.used = C.t;
    const no = !F ? 'none' : p.out ? '' : F.why(p.key);
    let r = no;
    if (!no) {
      // (closed first: the one brought out finds its controllers free, and nothing of this press reaches it)
      const out = p.out;
      close('chosen');
      r = F.take(p.key);
      if (!r) {
        p.flash = 1; if (!out) p.leap = 0.001;
        sfx('click', p.rest); pulse(src, 0.5, 28);
        if (!out) try { localStorage.setItem(KEPT, p.key); } catch (e) { /* no storage */ }
        log('chooser took', { key: p.key, out: !out, by });
        return true;
      }
      C.on = true; for (let i = 0; i < C.keys.length; i++) C.plates[i].wait = 0;   // (refused: it stays up and says why)
    }
    p.no = r; p.till = C.t + SAID; p.sig = null; p.shake.v = 0.9;
    sfx('toggleOff', p.rest); pulse(src, 0.4, 40);
    log('chooser refused', { key: p.key, why: String(r).slice(0, 80) });
    return false;
  }
  // from the shell: the right stick's click as it begins ('down') and once it is a single one ('click', at: when it began,
  // ms of performance.now()), A and B (shared.js's sticks, the slot)
  function act(what, at) {
    if (!C.on) return false;
    if (what === 'b') return close('b');
    if (what === 'down') { C.still = performance.now() + STILL; C.used = C.t; return true; }
    C.still = 0;
    if (what === 'click' && at - C.openedAt < HASTY) return true;   // (a third click of the double click that opened it)
    if (C.shown) choose(what, HOST.session && rightPad(HOST.session));
    return true;
  }
  // the right stick: a step a push, again after REP ms, no wrap (pushed past the end the plate leans and comes back)
  function stick(s, t) {
    const x = rightPad(s), gp = x && x.gamepad, a = gp && gp.axes, k = a && a.length >= 4 ? 2 : 0;
    const v = a && Number.isFinite(a[k]) ? a[k] : 0, y = a && Number.isFinite(a[k + 1]) ? a[k + 1] : 0, b = !!(gp && gp.buttons && gp.buttons[3] && gp.buttons[3].pressed);
    // (a push and a click in one frame: the step first, then the click holds the pick)
    const wait = still();
    if (!b) C.clickOK = true;
    C.down = b && C.clickOK;
    const d = v > 0 ? 1 : -1, m = Math.abs(v);
    if (m < BACK) { C.dir = 0; C.ready = true; C.lx = v; return; }
    if (!C.ready) return;
    C.lx = v;
    if (wait) { C.next = t + REP; return; }
    if (m < PUSH || (C.dir !== d && m < Math.abs(y))) return;
    if (C.dir === d && t < C.next) return;
    const first = C.dir !== d;
    C.dir = d; C.next = t + REP; C.used = t;
    const to = C.pick + d;
    if (to >= 0 && to < C.keys.length) setPick(to, x);
    else if (first) { C.lean.v += d * 14; pulse(x, 0.12, 10); }
  }

  // ------------------------------------------------------------------------------------------------ the rays
  // controller i's ray for HOST.collab.ray (scene coordinates): on a plate, that plate's answer (coming onto one picks it);
  // the right controller's or hand's anywhere else, a short ray at nothing (it is the chooser's while it is open); null:
  // the left one's elsewhere, the story's as ever
  function ray(i, o, d) {
    if (!C.on || !C.shown || !RAYS[i]) return null;
    const R = RAYS[i];
    let best = Infinity, on = -1;
    for (let k = 0; k < C.keys.length; k++) {
      const p = C.plates[k];
      _p.copy(o).applyMatrix4(p.inv); _v.copy(d).transformDirection(p.inv);
      if (_v.z > -0.02) continue;
      const z = 0.008 * p.hot.x, h = (z - _p.z) / _v.z;
      if (h <= 0 || h >= best) continue;
      const x = _p.x + _v.x * h, y = _p.y + _v.y * h;
      if (Math.abs(x) < W / 2 + 0.006 && y > -H / 2 - 0.006 && y < H / 2 + 0.016) { best = h; on = k; }
    }
    // (a ray already on a plate as it opens picks nothing until it moves onto one)
    if (on !== R.on) { R.on = on; if (on >= 0 && R.seen && !still()) { C.used = C.t; setPick(on, srcAt(i)); } }
    R.seen = true;
    const s = on >= 0 ? null : srcAt(i);
    if (on < 0 && !(s && s.handedness === 'right')) return null;
    // (its dot on the plate; at nothing it stays with the controller)
    R.r.on = on >= 0; R.r.dist = on >= 0 ? best : 0.6;
    R.r.point.copy(o); if (on >= 0) R.r.point.addScaledVector(d, best);
    return R.r;
  }
  // its trigger or pinch (HOST.collab.press): the plate it is on, chosen
  function press(i) {
    const R = RAYS[i];
    if (!C.on || !R || R.on < 0) return false;
    C.pick = R.on;
    return choose('ray', srcAt(i));
  }

  // -------------------------------------------------------------------------------------------- each frame
  // from the slot (HOST.extras.frame), once a frame of a headset session, before anything is drawn
  function frame(s, t, f) {
    if (!C.shown && !C.want) { if (s && s === HOST.session) warm(t); return; }
    if (!s || s !== HOST.session) { drop(); return; }
    const sc = HOST.stage ? HOST.stage() : null;
    if (!sc) { drop(); return; }
    if (C.want) {
      if (!f || !headPose(f)) { if (++C.want.n > 90) close('no pose'); return; }
      place(t);
    }
    const dt = clamp((t - C.t) / 1000, 0, 0.05);
    C.t = t;
    if (C.root.parent !== sc) sc.add(C.root);
    if (C.on) {
      stick(s, t);
      if (t - C.looked > 400) {
        C.looked = t;
        if (headPose(f) && Math.hypot(_p.x - C.head.x, _p.z - C.head.z) > FAR) close('left');
        const F = front();
        for (let i = 0; F && i < C.keys.length; i++) { const p = C.plates[i], no = p.out ? '' : F.why(p.key); if (no !== p.no && t - C.t0 > 500 && (no || t > p.till)) { p.no = no; p.sig = null; } }
      }
      if (C.on && t - C.used > IDLE) close('idle');
    }
    step(dt, t);
  }
  function step(dt, t) {
    const n = C.keys.length, F = front();
    let left = 0;
    // (the stick's push shows in the picked plate before it steps: it leans that way)
    spring(C.lean, C.on ? C.lx * 0.5 : 0, 20, dt);
    for (let i = 0; i < n; i++) {
      const p = C.plates[i], hot = i === C.pick;
      const since = t - (C.on ? C.t0 : C.gone) - p.wait;
      if (C.on) {
        if (since < 0) { left++; continue; }
        spring(p.kin, 1, WIN, dt); if (since > 70) spring(p.km, 1, WMINI, dt);
      } else if (since >= 0) { spring(p.kin, 0, WOUT, dt); spring(p.km, 0, WOUT, dt); }
      const k = clamp(p.kin.x, 0, 1);
      if (!C.on && k < 0.02) { p.g.visible = false; continue; }
      left++;
      // its words, when they changed
      const out = F ? F.runs(p.key) : false;
      if (C.on && out !== p.out) { p.out = out; if (out) p.no = ''; p.sig = null; }
      if (!p.obj && !p.none && C.on && t >= p.ask) { hangCard(p, t); if (p.obj) p.km.x = p.km.v = 0; }   // (come late: it grows out of its stand)
      if (p.sig === null || p.sig !== p.title || p.sigL !== p.line || p.sigF !== C.font) { p.sig = p.title; p.sigL = p.line; p.sigF = C.font; words(p); }
      const h = spring(p.hot, hot && C.on ? 1 : hot ? 0.8 : 0, WHOT, dt), q = p.shake;
      spring(q, 0, 26, dt);
      if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 5);
      // where: in from a little behind and below; picked, 8 mm nearer and 6 percent larger; pressed, it gives a little
      const L1 = hot ? C.lean.x : 0, press0 = hot && C.on && still() ? 0.5 : 0;
      p.pr = (p.pr || 0) + (press0 - (p.pr || 0)) * (1 - Math.exp(-dt * 40));
      const back = -0.030 * (1 - k) + 0.008 * h - 0.008 * p.pr, size = (0.88 + 0.12 * k) * (1 + 0.06 * h - 0.03 * p.pr), a = p.a + L1 * 0.012 + Math.sin(q.x * 60) * 0.004;
      p.g.position.set(Math.sin(p.a) * (AT.d - back) + (a - p.a) * AT.d, -0.014 * (1 - k), -Math.cos(p.a) * (AT.d - back));
      p.g.rotation.set(-AT.rec - 0.10 * (1 - k), -p.a - L1 * 0.10, 0, 'YXZ');
      p.g.scale.setScalar(size);
      p.g.visible = true;
      const u = p.u;
      u.uHot.value = clamp(h, 0, 1); u.uA.value = smooth(k * 1.35); u.uDim.value = 0.80 + 0.20 * clamp(h, 0, 1); u.uFlash.value = p.flash;
      // the miniature grows out of its stand
      const m = clamp(p.km.x, 0, 1);
      p.mini.visible = m > 0.02; p.mini.scale.setScalar(Math.max(0.001, m));
      // (brought out, it leaps off the stand towards you as the plate goes)
      if (p.leap > 0) { p.leap = Math.min(1, p.leap + dt / 0.22); const j = 1 - (1 - p.leap) * (1 - p.leap); p.mini.position.set(0, 0.050 * j, 0.060 * j); p.mini.scale.setScalar(Math.max(0.001, Math.min(1, m * 1.6) * (1 + 0.22 * j))); }
      if (p.plain.visible) p.plain.rotation.y = t * 0.0009;
      if (p.obj && p.card && typeof p.card.step === 'function') try { p.card.step(dt, t / 1000, clamp(h, 0, 1)); } catch (e) { if (!p.card.bad) { p.card.bad = true; console.warn('The chooser: ' + p.key + '\'s miniature:', e); } }
    }
    const hk = C.on ? smooth((t - C.t0 - 180) / 220) : Math.max(0, C.hint.material.opacity - dt * 9);
    C.hint.material.opacity = hk; C.hint.material.color.setScalar(hk); C.hint.visible = hk > 0.01;   // (its colours are premultiplied)
    C.root.visible = true;
    if (!C.on && !left) drop();
  }
  // Its programs made while nobody waits: about two seconds into a session with something to choose from, and into a stage
  // whose lights are others than those it was made for (three.js writes the number of lights into every program, lit or
  // not), the plates and the miniatures are built and compiled unseen, a part every few frames, so the first double click
  // opens without a hitch. A miniature still on its way is waited for a while. (three.js r128 counts no lights of another
  // scene here: with it the first opening makes them)
  const WARM = { r: null, sc: null, sigs: [], sig: '', keys: null, i: -1, n: 0, tries: 0, done: false, cam: null };
  // what of a stage goes into a program: its lights by kind (ambient light is none there), which cast shadows, its fog
  function lightsOf(sc) {
    const n = {};
    sc.traverseVisible(x => { if (x.isLight && !x.isAmbientLight) { const k = x.type + (x.castShadow ? '+' : ''); n[k] = (n[k] || 0) + 1; } });
    return Object.keys(n).sort().map(k => k + n[k]).join(' ') + (sc.fog ? (sc.fog.isFogExp2 ? ' fog2' : ' fog') : '');
  }
  function warm(t) {
    const r = HOST.renderer, sc = HOST.stage ? HOST.stage() : null;
    if (!r || !sc) return;
    if (WARM.r !== r) { WARM.r = r; WARM.sigs.length = 0; WARM.sc = null; }
    if (WARM.sc !== sc) { WARM.sc = sc; WARM.i = -1; WARM.n = 0; WARM.done = false; }
    if (WARM.done || ++WARM.n < 110) return;
    const F = front();
    WARM.n = 100;
    try {
      if (WARM.i < 0) {
        WARM.keys = F ? F.keys() : [];
        if (WARM.keys.length < 2) { WARM.n = 0; return; }
        WARM.sig = lightsOf(sc); WARM.tries = 0;
        if (WARM.sigs.includes(WARM.sig)) { WARM.done = true; return; }
        build(); WARM.i = 0;
        if (!WARM.cam) WARM.cam = new THREE.PerspectiveCamera();
      } else if (WARM.i < Math.min(WARM.keys.length, MAX)) {
        const p = plate(WARM.i);
        p.key = WARM.keys[WARM.i];
        if (!p.obj) hangCard(p, t);
        if (!p.obj && !p.none && ++WARM.tries < 60) return;   // (some eight seconds in all)
        r.compile(p.g, WARM.cam, sc);
        dropCard(p); p.g.visible = false; WARM.i++;
      } else { r.compile(C.hint, WARM.cam, sc); WARM.sigs.push(WARM.sig); WARM.done = true; }
    } catch (e) { WARM.done = true; log('chooser warm', { err: String(e && e.message || e) }); }
  }

  return {
    link(o) { L = o || null; },
    // open (asked for, not yet leaving): the slot's choosing(), so the controllers are the chooser's
    on: () => C.on, open, close, act, ray, press, frame, drop,
    REP, IDLE,
    // for tests: where things stand
    state: () => ({ on: C.on, shown: C.shown, why: C.why, keys: C.keys.slice(), pick: C.shown ? C.keys[C.pick] : '', picks: C.picks, inScene: !!(C.root && C.root.parent && C.root.parent === (HOST.stage && HOST.stage())), hint: C.hintSay, warm: WARM.done && WARM.sc === (HOST.stage && HOST.stage()), warmed: WARM.sigs.slice(),
      plates: C.shown ? C.keys.map((k, i) => { const p = C.plates[i]; return { key: k, title: p.title, line: p.line, out: p.out, no: p.no, mini: !!p.obj, vis: p.g.visible, k: p.kin.x, m: p.km.x, hot: p.hot.x, size: p.g.scale.x, p: C.root.localToWorld(p.g.position.clone()).toArray(), rest: p.rest.toArray(), a: p.u.uA.value }; }) : [] }),
    parts: () => ({ root: C.root, plates: C.plates }),
  };
})();
