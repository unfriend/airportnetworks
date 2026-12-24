// What stands round you in every scene, behind everything (src/README.md, "place"; models/place.mjs, models/place/): warm night water round the egg, folds of
// thin veined skin inside the body, the dark laboratory round the bench, the reading room the page lights, the night wood. Each is one picture of all directions on a shell as
// far off as what is painted there, so that the near folds pass before the far ones as a head moves; a few slow motes hang nearer. One program, no light worked
// out here, one draw for the place and one for the motes; while one place turns into the next, the next one's shell goes into the motes' draw (before the page), or its picture into the first one's (in a headset: one layer, not two).
//   place_go    which: 0 water, 1 body, 2 laboratory, 3 reading room, 4 wood, 5 reading room, 6 body, 7 reading room, 8 body, 9 water; between two numbers the one turns into the other
//   place_pale  0 .. 1   the body's rose pales to ivory (the fifty years)       place_dim  0 .. 1   its light goes down (the last dusk)
// It is no scene of the timeline's (nothing shows or hides it): engine/e2_scene.js sets it before every picture, FX.fxBack takes its light from here (what fades
// goes into the colour of the place behind it). Two scenes have walls of their own (WALLS): the hall stands inside it, the ring of people hides it as far as its own night has come (set.wall).
// In a headset it stands about your seat and never turns with the scene; before the page it goes along with the camera, most of the way. In a real room (AR) only
// the motes are drawn, and the scene's light on the floor.
SETS.place = function (K) {
  const { THREE, clamp, rng } = K, set = K.newSet('place'), META = MODELS.meta('place'), v1 = x => ({ value: x }), v3 = () => ({ value: new THREE.Vector3() }), v4 = (...a) => ({ value: new THREE.Vector4(...a) });
  const DUSK = '0.90, 0.93, 1.48', IVORY = '1.32, 1.14, 0.98';   // (the old body: its shadows go to blue, what is lit to dusty rose, the brightest to ivory)
  const NAMES = ['water', 'body', 'lab', 'library', 'wood'], GO = [0, 1, 2, 3, 4, 3, 1, 3, 1, 0], WALLS = { room: 1, people: 2 }, NM = 90, EYE = 1.35;
  // how each place stands: turn (the picture's own front, degrees), level, the motes' light and size
  const HOW = { water: { level: 1, mote: [.34, .52, .74], size: 1 }, body: { level: 1, mote: [.80, .42, .32], size: .8 }, lab: { level: 1, mote: [.50, .46, .42], size: .5 }, library: { level: 1, mote: [.62, .42, .66], size: .55 }, wood: { level: OVARY3D_DATA.place.night, mote: [.36, .62, .60], size: .8 } };
  // ------------------------------------------------------------- one text for both
  const VERT = `
attribute vec4 aSp;   // (a mote: its corner, its size, its own number; a shell: 0; the light on the floor: its corner, a size below 0)
uniform mat4 uM; uniform vec4 uHow, uMote, uSpot; uniform float uAR, uT, uEven;
varying vec3 vD; varying vec4 vS;
void main() {
  vec4 c; vS = aSp; vD = position;
  if (aSp.z == 0.0) {   // the shell, pressed into the last thin slice of the depth: whatever it is, it stands behind everything (and keeps its own order)
    vec3 p = position / mix(1.0, length(position) * 0.14, uEven); if (p.y < 0.0) p.y *= uHow.x; vec4 v = viewMatrix * (uM * vec4(p, 1.0)); v.xy *= uHow.y; c = projectionMatrix * v; c.z = c.w * 0.99999 - 0.0009 * min(c.w, 1.0); if (uAR > 0.5) c = vec4(2.0, 2.0, 2.0, 1.0);
  } else if (aSp.z < 0.0) { vec3 p = vec3(uSpot.x + aSp.x * uSpot.w, uSpot.y, uSpot.z + aSp.y * uSpot.w); c = uAR > 0.5 ? projectionMatrix * (viewMatrix * (uM * vec4(p, 1.0))) : vec4(2.0, 2.0, 2.0, 1.0); }
  else {
    float s = aSp.w * 6.2831853, r = 0.12 + 0.10 * fract(aSp.w * 7.7); vec3 p = position + r * vec3(sin(uT * (0.11 + 0.05 * fract(aSp.w * 3.1)) + s), sin(uT * 0.13 + s * 3.0) + 0.6 * sin(uT * 0.05 + s), cos(uT * 0.09 + s * 2.0));
    vec4 v = viewMatrix * (uM * vec4(p, 1.0)); float d = length(v.xyz) / uMote.w; v.xy += aSp.xy * aSp.z * uHow.w * uMote.w; c = projectionMatrix * v; vS.z = smoothstep(0.55, 0.9, d) * (0.35 + 0.65 * fract(aSp.w * 5.3)) * (0.75 + 0.25 * sin(uT * 0.4 + s * 5.0));
  }
  gl_Position = c;
}`, FRAG = `
uniform sampler2D uPic, uPicN; uniform vec4 uHow, uMote, uSpot, uPale, uPaleN; uniform vec3 uTopC, uTopN, uSpotC; uniform float uFin, uK, uKN;
varying vec3 vD; varying vec4 vS;
vec3 fxCurve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 look(vec3 t, vec3 top, vec4 pale) { vec3 c = t * t * top; float l = dot(c, vec3(0.42, 0.42, 0.16)); c = mix(c, l * mix(mix(vec3(${DUSK}), pale.rgb, smoothstep(0.02, 0.17, l / top.r)), vec3(${IVORY}), smoothstep(0.20, 0.60, l / top.r)), pale.a); return uFin > 0.5 ? fxCurve(c) : c; }
void main() {
  vec4 o;
  if (vS.z == 0.0) {
    vec3 d = normalize(vD); float az = atan(d.x, -d.z), h = max(length(d.xz), 1e-4); vec2 at = vec2(0.5 + (az + 0.6 * d.x / h) * 0.15915494, 0.5 - asin(clamp(d.y, -1.0, 1.0)) * 0.31830989);
    vec3 c = look(textureLod(uPic, at, 0.0).rgb, uTopC, uPale); if (uKN > 0.0) c = mix(c, look(textureLod(uPicN, at, 0.0).rgb, uTopN, uPaleN), uKN);
    c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0 * uFin; o = vec4(c, 1.0) * uK;   // (no steps in the dark)
  } else {
    float r = dot(vS.xy, vS.xy); if (r > 1.0) discard; float g = (1.0 - r) * (1.0 - r);
    o = vS.z < 0.0 ? vec4(uSpotC * g, 0.0) : vec4(uMote.rgb * (g * g * vS.z * uHow.z), 0.0);
  }
  gl_FragColor = o;
}`;
  // ------------------------------------------------------------- the shells, each with the motes behind it in the same lists
  const g = {}, RN = rng(4711), MP = [], MS = [], MI = [];
  for (let i = 0; i < NM; i++) {   // (none nearer than 0.75 m to the seat, few straight ahead where the scene stands)
    const y = 1 - 2 * (i + .5) / NM, a = i * 2.399963 + RN() * .8, r = Math.sqrt(1 - y * y), d = .95 + 3.6 * Math.pow(RN(), .8), n = RN(), s = .0035 + .0075 * Math.pow(RN(), 2.5); if (-Math.cos(a) * r > .93 && d < 2.6) continue;
    const b = MP.length / 3; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { MP.push(Math.sin(a) * r * d, y * d * .75, -Math.cos(a) * r * d); MS.push(x, z, s, n); } MI.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  { const b = MP.length / 3; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { MP.push(0, 0, 0); MS.push(x, -z, -1, 0); } MI.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  for (const n of NAMES) {
    const P = MODELS.arr('place', n + 'P'), I = MODELS.arr('place', n + 'I'), np = P.length / 3, nm = MP.length / 3, pos = new Float32Array(P.length + MP.length), sp = new Float32Array(4 * (np + nm)), idx = new Uint16Array(I.length + MI.length);
    for (let i = 0; i < P.length; i++) pos[i] = P[i] / 1000; pos.set(MP, P.length); sp.set(MS, 4 * np); idx.set(I); for (let i = 0; i < MI.length; i++) idx[I.length + i] = MI[i] + np;
    const G = g[n] = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('aSp', new THREE.BufferAttribute(sp, 4)); G.setIndex(new THREE.BufferAttribute(idx, 1)); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); G.userData = { shell: I.length, motes: MI.length }; G.name = 'place/' + n;
    const t = MODELS.tex('place', n); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 1; t.wrapS = THREE.RepeatWrapping;
  }
  const uSpot = v4(0, -EYE, -1.6, 1.3), uSpotC = v3();
  const mat = (name, first) => new THREE.ShaderMaterial({ name, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, transparent: !first, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: first ? THREE.ZeroFactor : THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: first ? THREE.ZeroFactor : THREE.OneMinusSrcAlphaFactor,
    uniforms: { uM: { value: new THREE.Matrix4() }, uSpot, uSpotC, uAR: FX.u.uAR, uT: FX.u.uT, uFin: FX.u.uFin, uPic: v1(MODELS.tex('place', first ? 'water' : 'body')), uHow: v4(1, 0, 1, 1), uMote: v4(1, 1, 1, 1), uPale: v4(1, 1, 1, 0), uTopC: v3(), uK: v1(1), uPicN: v1(MODELS.tex('place', 'body')), uPaleN: v4(1, 1, 1, 0), uTopN: v3(), uKN: v1(0), uEven: v1(0) } });
  const add = (n, first) => { const m = new THREE.Mesh(g[n], mat(first ? 'fx-place' : 'fx-place-next', first)); m.frustumCulled = false; m.renderOrder = first ? 50 : -90; set.group.add(m); return m; };
  const A = add('water', true), B = add('body', false), IV = [1.92, 1.02, 1.17], MID = [1.66, 1.02, 1.20], SH = FX.u.uPlace.value, PF = FX.u.uPlaceK.value, _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Vector3(), X = { on: '', from: 'water', to: 'water', k: 1 };
  // one mesh as one place: its picture, light, how pale and how dim
  const DIM = [1, 1];
  function dress(m, n, k, L) {
    const u = m.material.uniforms, h = HOW[n], b = n === 'body'; m.geometry = g[n]; u.uPic.value = MODELS.tex('place', n); u.uK.value = k;
    const top = META[n].top * h.level * (n === 'library' ? L.page : b ? 1 - .72 * L.dim : 1); u.uTopC.value.set(top, top, top); u.uPale.value.set(IV[0], IV[1], IV[2], b ? .82 * L.pale : 0); DIM[m === A ? 0 : 1] = top / META[n].top;
  }
  // the next place in the first one's own draw (a headset: one layer, where two shells would be two)
  function next(n, k, L) { const u = A.material.uniforms, b = B.material.uniforms; u.uKN.value = k; if (k <= 0) { u.uEven.value = 0; return; } dress(B, n, 0, L); u.uPicN.value = b.uPic.value; u.uTopN.value.copy(b.uTopC.value); u.uPaleN.value.copy(b.uPale.value); const e = 1 - Math.abs(2 * k - 1); u.uEven.value = e * e * (3 - 2 * e); }
  // nine numbers a colour: the place's light from everywhere, for what fades into it
  function light(n, k, dim, L, start) {
    const s = META[n].sh, pale = n === 'body' ? .82 * L.pale : 0;
    for (let i = 0; i < 9; i++) { const r = s[i][0] * dim, gg = s[i][1] * dim, b = s[i][2] * dim, l = .42 * r + .42 * gg + .16 * b, v = SH[i]; if (start) v.set(0, 0, 0); v.x += k * (r + (l * MID[0] - r) * pale); v.y += k * (gg + (l * MID[1] - gg) * pale); v.z += k * (b + (l * MID[2] - b) * pale); }
  }
  // (the wood's near trees are real, sets/grove.js: on the page the painted ones stand where they do, about the seat, through the same glass)
  const stand = (m, n) => { m.uHow.value.x = 1; m.uHow.value.y = n === 'wood' ? 1 : .6; if (n === 'wood') m.uM.value.makeTranslation(0, 0, 2); else m.uM.value.makeTranslation(_p.x, _p.y, _p.z); };
  const L = { pale: 0, dim: 0, page: 1 };
  // before every picture. S: the story's numbers; mode: 'explore' with its scene, or the story; seat: a headset (or its seat in a picture)
  set.follow = (S, scene, dt, ar, seat, sets) => {
    let n0, n1, k, own = 0, hid = 0, all = 0; for (const s in sets) { const q = sets[s]; if (q === set || !q.group.visible) continue; let a = q.uA.value; all = Math.max(all, a); if (q.wall !== undefined) a *= q.wall; if (WALLS[s]) { own = Math.max(own, a); if (WALLS[s] > 1) hid = Math.max(hid, a); } }
    if (scene) {   // (explore mode: this device's own clock; the place goes over to the scene's own)
      const w = scene === 'egg' ? 'water' : scene === 'bench' ? 'lab' : scene === 'page' ? 'library' : scene === 'grove' ? 'wood' : 'body'; if (!X.on) { X.from = X.to = w; X.k = 1; X.on = w; }
      if (w !== X.on) { if (X.k < .5) X.k = 1 - X.k; else { X.from = X.to; X.k = 0; } if (X.from === w) X.from = X.to; X.to = w; X.on = w; }
      X.k = Math.min(1, X.k + dt / 1.1); n0 = X.from; n1 = X.to; k = X.k; k = k * k * (3 - 2 * k);
    } else { X.on = ''; const x = clamp(S.place_go || 0, 0, GO.length - 1), i = Math.min(GO.length - 2, Math.floor(x)); n0 = NAMES[GO[i]]; n1 = NAMES[GO[i + 1]]; k = x - i; }
    if (n0 === n1) k = 1;
    const pg = sets.page, pa = pg && pg.group.visible ? pg.uA.value : 0; L.pale = S.place_pale || 0; L.dim = S.place_dim || 0; L.page = .20 + .80 * pa * pa * (3 - 2 * pa) * (pg && pg.light ? clamp(pg.light.level, 0, 1.2) : 1);
    if (scene) { L.dim = 0; L.pale = scene === 'organ' ? clamp(((S.organ_age || 25) - 38) / 30, 0, 1) : 0; }
    const full = k >= .999, none = k <= .001, main = full ? n1 : n0;
    dress(A, main, 1, L); g[main].setDrawRange(0, g[main].userData.shell); const one = seat && !full && !none; next(n1, one ? k : 0, L);
    if (one && k > .5) { A.geometry = g[n1]; g[n1].setDrawRange(0, g[n1].userData.shell); }   // (the shells change where both have drawn themselves into the same even one: nothing jumps)
    A.visible = !ar && hid < .995;
    // the second draw: the next place's shell laid over the first as far as it has come, and the motes; the motes alone while there is one place
    { const n = full || none ? main : n1, two = !(full || none || one); B.userData.n = n; dress(B, n, two ? k : 0, L); B.geometry = two || ar ? g[n] : g[n]; const G = B.geometry, U = G.userData; if (G !== A.geometry) G.setDrawRange(two && !ar ? 0 : U.shell, two && !ar ? U.shell + U.motes : U.motes); else B.geometry = motes(n);
      const u = B.material.uniforms, a = HOW[main], b = HOW[n], q = full || none ? 1 : k; u.uMote.value.set(a.mote[0] + (b.mote[0] - a.mote[0]) * q, a.mote[1] + (b.mote[1] - a.mote[1]) * q, a.mote[2] + (b.mote[2] - a.mote[2]) * q, 1); u.uHow.value.w = a.size + (b.size - a.size) * q; u.uHow.value.z = (1 - own) * .5 * Math.min(1, all * 2); }
    B.visible = hid < .995 || ar;
    light(n0, full ? 0 : 1 - k, DIM[0], L, true); light(n1, full ? 1 : k, full ? DIM[0] : DIM[1], L, false); PF.set(PF.x, PF.y, 1 - own, 0);
    // where it stands
    const ua = A.material.uniforms, ub = B.material.uniforms; ub.uMote.value.w = 1;
    if (seat) { const r = GL.rig, y = Math.max(.6, r.position.y || EYE); ua.uM.value.compose(r.position, r.quaternion, _s.set(1, 1, 1)); ub.uM.value.copy(ua.uM.value); ua.uHow.value.y = ub.uHow.value.y = 1; ua.uHow.value.x = ub.uHow.value.x = y / EYE; uSpot.value.y = -y + .01; _q.copy(r.quaternion); }
    else { // before the page: the camera is the seat; it goes along with it nearly all the way, so the folds still pass one before the other; one of the scene's lengths is about a metre; seen through a wider glass than the scene, whose own is a long one
      const c = GL.camera; _p.copy(c.position).multiplyScalar(.10); const l = _p.length(); if (l > .6) _p.multiplyScalar(.6 / l); _p.subVectors(c.position, _p); _q.identity();
      stand(ua, main); stand(ub, B.userData.n); }
    _e.set(0, 0, -1).applyQuaternion(_q); PF.x = -_e.z; PF.y = _e.x; // (the seat's own turn, for the light)
    if (ar) { const w = GL.world.position; _e.copy(w).sub(GL.rig.position).applyQuaternion(_q.invert()); uSpot.value.x = _e.x; uSpot.value.z = clamp(_e.z, -3, -.8); const c = FX.u.uPool.value; uSpotC.value.set(c.x, c.y, c.z).multiplyScalar(all * Math.min(1.2, .22 / Math.max(.01, c.x, c.y, c.z))).addScalar(.012 * all); }
    if (sets.grove) sets.grove.tall = !seat && (GL.aspect || 1) < 1;   // (a page taller than wide)
    FX.hide(!ar && A.visible);
  };
  // (the motes alone, when the place's own shell is the first draw: the same lists, another stretch of them)
  const mg = {}; function motes(n) { let G = mg[n]; if (!G) { const a = g[n]; G = mg[n] = new THREE.BufferGeometry(); for (const k in a.attributes) G.setAttribute(k, a.attributes[k]); G.setIndex(a.index); G.boundingSphere = a.boundingSphere; G.userData = a.userData; G.setDrawRange(a.userData.shell, a.userData.motes); G.name = a.name + '/motes'; } return G; }
  for (const n of NAMES) motes(n);
  return Object.assign(set, {
    back: 1,   // (behind the scenes, not one of them: engine/e5_xr.js leaves it out of where the scenes stand)
    params: { place_go: 0, place_pale: 0, place_dim: 0 }, update() {}, anchors: { center: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 4, 0, 0, 0] }, controls: [], explore: () => ({}), api: () => ({ names: NAMES }),
  });
};
SETS.place.prep = ms => MODELS.prep('place', ms);
