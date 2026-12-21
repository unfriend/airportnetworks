// The park (WP4; src/SPEC.md sections 2 to 5): the Prater about the meadow by the wheel: the ground (city.js's shader, its
// finer texture), the wood as single trees within DGR.treeR of the spot, the avenue's chestnuts, the Giant Ferris Wheel at
// its true height (FACTS wheel_h) and a few dozen people on the meadows. Generic people, no faces, no likeness.
// Its frame: the city's axes (x east, y up, -z north), one unit half of size_park, its origin DGR.gy units under the
// spot's ground (the spot: the picnic, its child).
// What it draws (focus-relative, float32):
//   the ground   from Z DGR.swapPark to DGR.swapPicnic (before, the city's ground; after, the picnic's: the same shader)
//   the trees    one point each (a shaded ball, its crown's true size; under a pixel its alpha is the area it covers, so
//                the wood keeps its mean colour from the first frame; they fade out towards DGR.treeR, where the ground's
//                own mean of them takes over)
//   the wheel    lines (rims, spokes, legs; each under a pixel drawn at one with alpha its true width) and its cabins as
//                points while small, then one mesh (rims, cabins, towers) once a metre is a pixel; its glow the park's speck
//   the people   points while a person is under 4 px, then three instanced meshes (standing, sitting, lying)
// Shared with picnic.js (pasted right after this file): DPARK, dgrPeople.

// Switches for the review of the look (2 December 2026), each a line: false gives the earlier way
const DX_SHADOWS = true;   // the trees' and the people's shadows on the lawn, in the sun the narration speaks of: one more
                           // dot each in the same Points draw (no new draw; a tree's only where it falls on open
                           // ground, the wood's edge and the avenue: the rest lie under other crowns; measure)
const DPARK = {
  wheelDiam: 0.94,          // the wheel's diameter as a share of its height (FACTS wheel_h; drawn)
  cabins: 15, rimGap: 5.2, rimW: 0.8,   // cabins; metres between the rims; a rim's width (drawn, illustrative)
  axle: 215,                // the axle's bearing (degrees from north): its face towards the meadow
  crown: [4.5, 7.5],        // a tree's crown radius, m (from, to); the trunk's height under it, m
  trunk: 4,
  allee: 13, alleeStep: 9,  // the avenue's chestnuts: m either side of its line, m apart
  people: 44, near: 40, far: 460,   // the park's people: how many, m from the spot (the picnic's own within DPARK.near)
  meshPx: 4,                // a person, a cabin, a rim: points or lines under this many pixels, meshes over
};

// ----------------------------------------------------------------------------------------------- the people --
// A generic person, three ways (standing, sitting, lying on the back), built from boxes in metres, +z ahead, feet at y 0:
// position, normal, aPart (0 skin, 1 shirt, 2 trousers). No face, no likeness: a shape and three colours.
function dgrFigure(THREE, pose) {
  const P = [], N = [], A = [];
  const box = (x0, y0, z0, x1, y1, z1, part) => {
    const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    const F = [[[0, 0, -1], 1, 0, 3, 2], [[0, 0, 1], 4, 5, 6, 7], [[-1, 0, 0], 0, 4, 7, 3], [[1, 0, 0], 5, 1, 2, 6], [[0, 1, 0], 3, 7, 6, 2], [[0, -1, 0], 0, 1, 5, 4]];
    for (const f of F) for (const i of [f[1], f[2], f[3], f[1], f[3], f[4]]) { P.push(...v[i]); N.push(...f[0]); A.push(part); }
  };
  const head = (cx, cy, cz) => {
    const g = new THREE.SphereGeometry(0.105, 6, 4).toNonIndexed();
    g.scale(1, 1.15, 1.05); g.translate(cx, cy, cz);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) A.push(0);
  };
  if (pose === 0) {
    box(-0.16, 0, -0.07, -0.03, 0.82, 0.08, 2); box(0.03, 0, -0.07, 0.16, 0.82, 0.08, 2);
    box(-0.19, 0.82, -0.11, 0.19, 1.44, 0.11, 1);
    box(-0.29, 0.86, -0.05, -0.20, 1.42, 0.05, 1); box(0.20, 0.86, -0.05, 0.29, 1.42, 0.05, 1);
    box(-0.285, 0.74, -0.04, -0.205, 0.86, 0.04, 0); box(0.205, 0.74, -0.04, 0.285, 0.86, 0.04, 0);
    head(0, 1.585, 0);
  } else if (pose === 1) {
    box(-0.16, 0, 0.02, -0.03, 0.14, 0.88, 2); box(0.03, 0, 0.02, 0.16, 0.14, 0.88, 2);
    box(-0.19, 0.06, -0.12, 0.19, 0.66, 0.10, 1);
    box(-0.29, 0.12, -0.06, -0.20, 0.62, 0.05, 1); box(0.20, 0.12, -0.06, 0.29, 0.62, 0.05, 1);
    box(-0.285, 0.06, -0.05, -0.205, 0.14, 0.05, 0); box(0.205, 0.06, -0.05, 0.285, 0.14, 0.05, 0);
    head(0, 0.80, -0.01);
  } else {
    box(-0.16, 0, 0, -0.03, 0.14, 0.82, 2); box(0.03, 0, 0, 0.16, 0.14, 0.82, 2);
    box(-0.19, 0, 0.82, 0.19, 0.22, 1.44, 1);
    box(-0.29, 0, 0.86, -0.20, 0.10, 1.42, 1); box(0.20, 0, 0.86, 0.29, 0.10, 1.42, 1);
    box(-0.285, 0, 0.74, -0.205, 0.08, 0.86, 0); box(0.205, 0, 0.74, 0.285, 0.08, 0.86, 0);
    head(0, 0.12, 1.585);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(A, 1));
  return g;
}
// people's colours (ours): skin tones of every kind, summer shirts, trousers
const DGR_SKIN = ['#f1c7a5', '#e0ac85', '#c68863', '#a86b47', '#8a5434', '#6b3f26', '#4e2c1b', '#d9a07a'];
const DGR_SHIRT = ['#e04f3f', '#f2c14e', '#3f8fd2', '#ffffff', '#5bb36a', '#d46fb0', '#2e3a55', '#f08a3c', '#8e6fd8', '#45b5aa'];
const DGR_PANTS = ['#2f4a72', '#3a3a40', '#c7b28a', '#5a4a3a', '#7d8fa6', '#1f2730'];
// Dots: one Points draw a level for everything it draws as points (trees, cabins, people while small, its speck). Each
// dot: position (set units, less the focus), aCol, aSz (its diameter, set units), aK (0 a flat disc in aCol, dimmed at
// dusk; 1 a tree: a shaded ball in the crown's colour, aCol.r its tint, fading out towards DGR.treeR; 2 the speck: a
// glow in aCol, times uW; 3 a cabin: lit at dusk; 4 a flat disc times uW; 5 a shadow: a soft dark ellipse flat on the
// ground, aCol its half-length along the sun's way and half-width (set units) and its darkness), aHide (hidden once a
// metre is this many pixels: its mesh then draws). Under a pixel a dot draws at one with alpha the area it covers.
// The shadows come first in a draw (dgrShadow), so whatever stands on them draws over them; each is drawn at the depth
// of the ground's nearest point under its sprite, so the ground never hides part of it.
function dgrDots(K, set, D, unitM, ro) {
  const { THREE } = K, U = dgrU(THREE), n = D.length;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3), Sz = new Float32Array(n), Kk = new Float32Array(n), Hd = new Float32Array(n);
  D.forEach((d, i) => { P.set(d.p, 3 * i); C.set(d.c, 3 * i); Sz[i] = d.sz; Kk[i] = d.k; Hd[i] = d.hide || 1e9; });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
  g.setAttribute('aSz', new THREE.BufferAttribute(Sz, 1));
  g.setAttribute('aK', new THREE.BufferAttribute(Kk, 1));
  g.setAttribute('aHide', new THREE.BufferAttribute(Hd, 1));
  g.computeBoundingSphere();
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uPx: K.U.uPx, uMU: { value: unitM }, uW: { value: 0 } }),
    vertexShader: `attribute vec3 aCol; attribute float aSz, aK, aHide; uniform float uPx, uMU, uTR, uPxM, uDay; uniform vec2 uOff;
${DGR_CLOUD}
varying vec3 vC; varying float vA, vK, vPx, vCl; varying vec4 vE;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float kp = uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6), px = aSz * kp;
  vec2 en = vec2(position.x, -position.z) * uMU + uOff;
  vA = clamp(px * px, 0.0, 1.0); vC = aCol; vK = aK; vE = vec4(0.0); vCl = dgrCloud(en);
  if (aK > 0.5 && aK < 1.5 || aK > 4.5) vA *= 1.0 - smoothstep(0.8 * uTR, uTR, length(en));
  if (aK > 4.5) {
    // a shadow: its two half-axes on screen (pixels), each at least 0.7 px with its darkness spread; the sprite is the
    // ellipse's own bounding square (not the circle round it: a half to a fifth fewer fragments); vE maps the sprite's
    // square to the ellipse's own unit disc
    vec3 ua = mat3(modelViewMatrix) * (vec3(${DGR_SHADOW.map(x => x.toFixed(4)).join(', ')}) * aCol.x);
    vec3 ub = mat3(modelViewMatrix) * (vec3(${[-DGR_SHADOW[2], 0, DGR_SHADOW[0]].map(x => x.toFixed(4)).join(', ')}) * aCol.y);
    float sc = length(mat3(modelViewMatrix) * vec3(1.0, 0.0, 0.0));   // (kp is pixels a set unit; ua, ub in view units)
    vec2 A = ua.xy * kp / sc, B = ub.xy * kp / sc;
    float fa = max(1.0, 0.7 / max(length(A), 1e-5)), fb = max(1.0, 0.7 / max(length(B), 1e-5));
    A *= fa; B *= fb; px = 2.0 * max(length(vec2(A.x, B.x)), length(vec2(A.y, B.y)));
    // (darker in full sun, none under a cloud or at dusk; out as it outgrows the largest sprite, by its size as seen from
    // where the room seats your eyes in a headset (diveSeatPx of its real size: the zoom's, never your head's; leaning in,
    // it stays, the owner, 14 December 2026) ...
    vA = aCol.z / (fa * fb) * (1.0 - vCl) * (uDay / ${DGR.dayMax.toFixed(2)}) * (1.0 - smoothstep(200.0, 320.0, diveSeatPx(px, -mv.z))) * (1.0 - smoothstep(0.8 * uTR, uTR, length(en)));
    // ... and no bigger than 320 px, the largest it drew before (the ellipse scaled down whole, so it stays inside its
    // sprite and never shows the sprite's square, and a shadow you lean into costs no more fill than it did))
    float ps = min(1.0, 320.0 / max(px, 1e-6)); A *= ps; B *= ps; px *= ps;
    float det = A.x * B.y - A.y * B.x;
    vE = vec4(B.y, -B.x, -A.y, A.x) * (0.5 * px / (abs(det) > 1e-6 ? det : 1e-6));
    // (its depth: the ground's nearest under the whole sprite, from the ground's slope in view: never behind the ground)
    vec3 gn = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));
    vec4 cn = projectionMatrix * vec4(mv.xy, mv.z + min(0.5 * px / kp * sc * length(gn.xy) / max(abs(gn.z), 0.05), -0.3 * mv.z), 1.0);
    gl_Position.z = cn.z / cn.w * gl_Position.w;
  }
  if (uPxM >= aHide) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vPx = clamp(px, 1.0, 512.0); gl_PointSize = vPx; }`,
    fragmentShader: `${DGR_UNI}
uniform float uW;
varying vec3 vC; varying float vA, vK, vPx, vCl; varying vec4 vE;
void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; float r2 = dot(c, c); if (vK < 4.5 && r2 > 1.0) discard;   // (a shadow fills its square: its own test)
  if (vK > 4.5) { vec2 q = vec2(c.x, -c.y), st = vec2(dot(vE.xy, q), dot(vE.zw, q)); float e = dot(st, st); if (e > 1.0) discard;
    gl_FragColor = vec4(0.02, 0.035, 0.05, vA * (1.0 - smoothstep(0.3, 1.0, e))); return; }
  vec3 col = vC * mix(0.45, 1.0, uDay); float a = vA;
  if (vK > 0.5 && vK < 1.5) { vec3 nr = vec3(c.x, -c.y, sqrt(1.0 - r2)); col = dgrCrown() * (0.85 + 0.3 * vC.r) * (0.55 + 0.45 * dot(nr, normalize(vec3(-0.5, 0.6, 0.6))));
    // (in a cloud's shadow; the limb softened by colour over its last 2.5 px, towards the wood's shade, as DIVE_BALL's
    // limb: the crowns write no depth but a hard disc's edge flickers in a headset)
    col *= 1.0 - 0.25 * vCl;
    col = mix(col, dgrCrown() * 0.55, 0.6 * smoothstep(3.0, 8.0, vPx) * smoothstep(1.0 - 2.5 / max(vPx, 3.0), 1.0, sqrt(r2))); }
  else if (vK > 1.5 && vK < 2.5) { col = vC; a *= uW * (1.0 - r2); }
  else if (vK > 3.5) a *= uW;
  else if (vK > 2.5) col = mix(vec3(0.95, 0.45, 0.28), vec3(0.72, 0.16, 0.12), uDay);
  gl_FragColor = vec4(col, a); }`,
    transparent: true, depthWrite: false,
  });
  diveClip(m);
  set.mats.push(m);
  const pts = new THREE.Points(g, m); pts.renderOrder = ro; pts.frustumCulled = false;
  set.group.add(pts);
  return { pts, geo: g, mat: m, n };
}
// The shadows (the sun of DGR_SUN, the one the things are lit by): the way a shadow falls on the ground (unit, the sets'
// frame: x east, -z north), and the shadow's dot of a thing standing at e, n (m about the spot) on a ground at y = gy of a
// frame of unitM metres a unit (F the focus): a ball of radius r whose middle is h over the ground, or a figure h tall
// (r its half-width) when fig; k its darkness
const DGR_SHADOW = (() => { const l = Math.hypot(DGR_SUN[0], DGR_SUN[2]); return [-DGR_SUN[0] / l, 0, -DGR_SUN[2] / l]; })();
function dgrShadow(e, n, h, r, k, unitM, gy, F, fig) {
  const sl = Math.hypot(DGR_SUN[0], DGR_SUN[2]), tn = DGR_SUN[1] / sl, sn = DGR_SUN[1];
  const off = fig ? h / tn / 2 : h / tn, a = fig ? h / tn / 2 + r : r / sn, d = DGR_SHADOW;
  const pe = e + d[0] * off, pn = n - d[2] * off;
  return { p: [pe / unitM - F[0], gy + 0.01 / unitM - F[1], -pn / unitM - F[2]], c: [a / unitM, r / unitM, k], sz: 2 * a / unitM, k: 5 };
}
// A list of people { e, n (m about the spot), pose, yaw (rad), skin, shirt, pants } in a set's frame (unitM metres a unit,
// its ground at y = gy, F the focus): their dots (for dgrDots: hidden once a person is DPARK.meshPx pixels tall) and one
// instanced mesh holding the three poses (each instance draws its own: the others fold away). Returns { dots, mesh, geo,
// update(pxm), counts(pxm) }.
function dgrPeople(K, set, list, unitM, gy, F, ro) {
  const { THREE } = K, U = dgrU(THREE), n = list.length, col = h => K.rgb(h), hide = DPARK.meshPx / 1.7;
  // (the shadows first: dgrDots draws in order; shadowN of them; a person standing, sitting or lying)
  const shadows = DX_SHADOWS ? list.map(p => dgrShadow(p.e, p.n, [1.7, 0.9, 0.25][p.pose], [0.24, 0.32, 0.4][p.pose], 0.42, unitM, gy, F, true)) : [];
  const dots = shadows.concat(list.map(p => ({ p: [p.e / unitM - F[0], gy + (p.pose === 0 ? 0.85 : p.pose === 1 ? 0.45 : 0.12) / unitM - F[1], -p.n / unitM - F[2]],
    c: col(p.shirt), sz: (p.pose === 0 ? 1.0 : p.pose === 1 ? 0.7 : 0.9) / unitM, k: 0, hide })));
  // the three poses in one geometry, aP the pose of each vertex
  const parts = [0, 1, 2].map(k => dgrFigure(THREE, k)), cat = (name, sz) => { const out = []; for (const g of parts) out.push(...g.attributes[name].array); return new THREE.Float32BufferAttribute(out, sz); };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', cat('position', 3)); g.setAttribute('normal', cat('normal', 3)); g.setAttribute('aPart', cat('aPart', 1));
  const aP = []; parts.forEach((q, k) => { for (let i = 0; i < q.attributes.position.count; i++) aP.push(k); });
  g.setAttribute('aP', new THREE.Float32BufferAttribute(aP, 1));
  const triPose = parts.map(q => q.attributes.position.count / 3);
  const mat = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U),
    vertexShader: `attribute float aPart, aP, aPose; attribute vec3 aC0, aC1, aC2; varying vec3 vN, vC;
void main() { vec4 w = instanceMatrix * vec4(position, 1.0); vN = mat3(instanceMatrix) * normal;
  vC = aPart < 0.5 ? aC0 : aPart < 1.5 ? aC1 : aC2; gl_Position = projectionMatrix * modelViewMatrix * w;
  if (abs(aP - aPose) > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `${DGR_UNI}
varying vec3 vN, vC;
${DGR_LAMBERT}
void main() { gl_FragColor = vec4(vC * dgrLight(normalize(vN)), 1.0); }`,
  });
  diveClip(mat, { shell: true, pos: '(instanceMatrix * vec4(position, 1.0)).xyz' });
  set.mats.push(mat);
  const c0 = new Float32Array(n * 3), c1 = new Float32Array(n * 3), c2 = new Float32Array(n * 3), ps = new Float32Array(n);
  const im = new THREE.InstancedMesh(g, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1 / unitM, 1 / unitM, 1 / unitM), ax = new THREE.Vector3(0, 1, 0);
  list.forEach((p, i) => {
    v.set(p.e / unitM - F[0], gy - F[1], -p.n / unitM - F[2]); q.setFromAxisAngle(ax, p.yaw);
    m4.compose(v, q, sc); im.setMatrixAt(i, m4);
    c0.set(col(p.skin), 3 * i); c1.set(col(p.shirt), 3 * i); c2.set(col(p.pants), 3 * i); ps[i] = p.pose;
  });
  g.setAttribute('aC0', new THREE.InstancedBufferAttribute(c0, 3)); g.setAttribute('aC1', new THREE.InstancedBufferAttribute(c1, 3));
  g.setAttribute('aC2', new THREE.InstancedBufferAttribute(c2, 3)); g.setAttribute('aPose', new THREE.InstancedBufferAttribute(ps, 1));
  g.computeBoundingSphere();
  im.renderOrder = ro; im.frustumCulled = false; im.visible = false;
  set.group.add(im);
  const tri = list.reduce((s, p) => s + triPose[p.pose], 0);
  // a person is a mesh once its height is DPARK.meshPx pixels (at the focus: a function of Z alone)
  const big = pxm => pxm >= hide;
  return {
    dots, shadowN: shadows.length, mesh: im, geo: g,
    update(pxm) { im.visible = big(pxm); },
    counts(pxm) { const b = big(pxm); return { draws: b ? 1 : 0, tris: b ? tri : 0, points: b ? 0 : n }; },
  };
}
// n people about the spot, from r0 to r1 m, standing only where ok(e, n) (a meadow, no path): seeded
function dgrCrowd(seed, count, r0, r1, ok) {
  const r = dgrRng(seed), out = [], pick = a => a[Math.floor(r() * a.length)];
  for (let t = 0; out.length < count && t < count * 200; t++) {
    const a = r() * 2 * Math.PI, d = r0 + (r1 - r0) * Math.sqrt(r()), e = Math.cos(a) * d, n = Math.sin(a) * d;
    if (!ok(e, n)) continue;
    const pose = r() < 0.4 ? 0 : r() < 0.6 ? 1 : 2, base = { e, n, pose, yaw: r() * 2 * Math.PI, skin: pick(DGR_SKIN), shirt: pick(DGR_SHIRT), pants: pick(DGR_PANTS) };
    out.push(base);
    // (some sit or lie in twos)
    if (pose && r() < 0.45 && out.length < count) out.push({ e: e + 0.9 * Math.cos(base.yaw), n: n - 0.9 * Math.sin(base.yaw), pose: r() < 0.5 ? 1 : 2, yaw: base.yaw + (r() - 0.5) * 0.6, skin: pick(DGR_SKIN), shirt: pick(DGR_SHIRT), pants: pick(DGR_PANTS) });
  }
  return out;
}

// --------------------------------------------------------------------------------------------------- the set --
SETS.park = function (K) {
  const { THREE } = K, set = K.newSet('park'), Lkey = DIVE_LKEY.park, L = ZL(Lkey), unitM = ZF('size_park') / 2, gy = DGR.gy;
  const rp = Math.pow(10, ZL(DIVE_LKEY.picnic) - L);
  const child = { at: [0, gy - gy * rp, 0], q: [0, 0, 0, 1] };
  const SP = [0, gy, 0], S = {};
  const Hw = ZF('wheel_h'), D = DPARK.wheelDiam * Hw, axY = Hw - D / 2;
  const st = Z => {
    const pxm = divePxu(1) / Math.pow(10, Z) * 2, lf = L - Z;
    return {
      pxm, ground: Z <= DGR.swapPark && Z > DGR.swapPicnic,
      speck: diveTier(Math.pow(10, lf), DIVE_TIER.speck[0], DIVE_TIER.speck[1] + 0.3) * (1 - dgrSmooth(0.8, 2.5, D * pxm)),
      mesh: pxm >= 1,
    };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'picnic', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      const U = dgrU(THREE);
      if (!S.ground) {
        S.geo = dgrGround(THREE, F, gy, unitM, SP, 2e-5, 3, 1.3, 48);
        S.gm = dgrGroundMat(K, set, unitM);
        S.ground = new THREE.Mesh(S.geo, S.gm); S.ground.renderOrder = 19; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      if (!S.tdots) { S.tdots = dgrTrees(F, unitM, gy); return true; }
      if (!S.wheel) { dgrWheel(K, set, S, F, unitM, gy, Hw, D, axY, U); return true; }
      const Mx = dgrMap();
      S.people = dgrPeople(K, set, dgrCrowd(77, DPARK.people, DPARK.near, DPARK.far, (e, n) => {
        const o = dgrCls(e, n, 3, [0, 0, 0, 0]);
        return o[1] > 0.9 && Math.hypot(e - Mx.fair[0], n - Mx.fair[1]) > Mx.fair[2];
      }), unitM, gy, F, 21);
      // (trees nearest the focus last, so the nearer draw over the farther)
      // (the shadows first, under everything)
      const all = S.tdots.concat(S.wdots, S.people.dots), fd = d => d.p[0] * d.p[0] + d.p[1] * d.p[1] + d.p[2] * d.p[2];
      all.sort((a, b) => (b.k === 5) - (a.k === 5) || fd(b) - fd(a));
      S.dots = dgrDots(K, set, all, unitM, 20);
      S.shN = all.reduce((n, d) => n + (d.k === 5 ? 1 : 0), 0);   // (the shadows lead the draw: the bench's dive2.shadows)
      S.ground.visible = S.dots.pts.visible = false;
      set.prime = [S.geo, S.dots.geo, S.wgeo, S.lgeo, S.people.geo];
      return false;
    },
    update(P, t) {
      const Z = P.dz, w = st(Z);
      if (!S.people) return;
      dgrFrame(Z, t);
      S.ground.visible = w.ground;
      S.geo.setDrawRange(0, dgrGroundCount(S.geo, Math.pow(10, L - Z)));
      S.dots.pts.visible = true; S.dots.mat.uniforms.uW.value = w.speck;
      dgrShadowsOn(S.dots.geo, S.shN);
      S.lines.visible = true;
      S.lm.uniforms.uMesh.value = w.mesh ? 1 : 0;
      S.wheel.visible = w.mesh;
      S.people.update(w.pxm);
    },
    // the ground fills the view while it draws
    cover(Z) { return st(Z).ground ? 1 : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('park')) || !S.people) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const w = st(Z), pc = S.people.counts(w.pxm);
      return {
        draws: (w.ground ? 1 : 0) + 2 + (w.mesh ? 1 : 0) + pc.draws,
        tris: (w.ground ? dgrGroundCount(S.geo, Math.pow(10, lf)) / 3 : 0) + (w.mesh ? S.wgeo.attributes.position.count / 3 : 0) + pc.tris,
        points: S.dots.n - (w.mesh ? DPARK.cabins : 0) - (pc.draws ? S.people.dots.length - S.people.shadowN : 0),
        segs: S.lgeo.attributes.position.count / 2,
      };
    },
  });
  return set;
};

// The trees: the wood (the classifier's rest) within DGR.treeR of the spot as single trees on a jittered grid, so their
// crowns cover DGR.crownCover of it; the avenue's chestnuts. One dot each (dgrDots: a shaded ball).
function dgrTrees(F, unitM, gy) {
  const r = dgrRng(9191), M = dgrMap(), R = DGR.treeR, [c0, c1] = DPARK.crown, cm = (c0 + c1) / 2;
  const cell = Math.sqrt(Math.PI * cm * cm / DGR.crownCover), T = [];
  for (let y = -R; y < R; y += cell) for (let x = -R; x < R; x += cell) {
    const e = x + r() * cell, n = y + r() * cell, cr = c0 + (c1 - c0) * r(), p = r(), t = r();
    if (Math.hypot(e, n) > R) continue;
    if (p > dgrWood(e, n, 4)) continue;
    T.push([e, n, cr, t]);
  }
  // the avenue's chestnuts, both sides
  const a = M.allee.p, dx = a[2] - a[0], dy = a[3] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  for (let s = 0; s < l; s += DPARK.alleeStep) for (const side of [-1, 1]) {
    const e = a[0] + ux * s - uy * DPARK.allee * side, n = a[1] + uy * s + ux * DPARK.allee * side;
    if (Math.hypot(e, n) < R && dgrCls(e, n, 4, [0, 0, 0, 0])[0] < 0.1) T.push([e, n, 4.2 + r(), r()]);
  }
  const out = T.map(q => ({ p: [q[0] / unitM - F[0], gy + (DPARK.trunk + q[2]) / unitM - F[1], -q[1] / unitM - F[2]], c: [q[3], 0, 0], sz: 2 * q[2] / unitM, k: 1 }));
  // (a tree's shadow only where it falls on open ground: one cast into the wood lies under other crowns, unseen, and
  // would only cost fill; the shadow's middle or its far end out of the wood)
  if (!DX_SHADOWS) return out;
  const sl = Math.hypot(DGR_SUN[0], DGR_SUN[2]), tn = DGR_SUN[1] / sl, d = DGR_SHADOW;
  const open = q => { const off = (DPARK.trunk + q[2]) / tn, a = q[2] / DGR_SUN[1];
    return [off, off + a].some(o => dgrWood(q[0] + d[0] * o, q[1] - d[2] * o, 4) < 0.5); };
  return out.concat(T.filter(open).map(q => dgrShadow(q[0], q[1], DPARK.trunk + q[2], q[2], 0.36, unitM, gy, F, false)));
}

// the bench's switch dive2.shadows (dive.js dxAb; 3 December 2026): false leaves out the first n dots of a draw, its
// shadows (they lead it); outside a bench job the draw range is never touched
function dgrShadowsOn(g, n) {
  const off = n > 0 && !dxAb('shadows', DX_SHADOWS);
  if (off || g.drawRange.start) g.setDrawRange(off ? n : 0, Infinity);
}
// The Giant Ferris Wheel (drawn after it: FACTS wheel_h; its cabins, rims and towers illustrative): built in metres about
// its foot (u along its face, y up, w along the axle), then set into the park's units.
function dgrWheel(K, set, S, F, unitM, gy, Hw, D, axY, U) {
  const { THREE } = K, wp = dgrM(DGR.wheel[0], DGR.wheel[1]), b = DPARK.axle * Math.PI / 180;
  const W = [Math.sin(b), 0, -Math.cos(b)], Uu = [-W[2], 0, W[0]];   // the axle (east, up, south), across its face
  const at = (u, y, w) => [wp[0] / unitM + (u * Uu[0] + w * W[0]) / unitM - F[0], gy + y / unitM - F[1], -wp[1] / unitM + (u * Uu[2] + w * W[2]) / unitM - F[2]];
  const R = D / 2, g2 = DPARK.rimGap / 2, NS = 96, NC = DPARK.cabins;
  // the lines: rims (aW the rim's width), spokes (cables), the towers' legs; aM 1: drawn by the mesh once it shows
  const LP = [], LW = [], LM = [];
  const seg = (a, c, wd, m) => { LP.push(...a, ...c); LW.push(wd, wd); LM.push(m, m); };
  for (const w of [-g2, g2]) for (let i = 0; i < NS; i++) {
    const a0 = 2 * Math.PI * i / NS, a1 = 2 * Math.PI * (i + 1) / NS;
    seg(at(R * Math.cos(a0), axY + R * Math.sin(a0), w), at(R * Math.cos(a1), axY + R * Math.sin(a1), w), DPARK.rimW, 1);
  }
  for (const w of [-g2, g2]) for (let i = 0; i < 60; i++) { const a = 2 * Math.PI * (i + 0.5) / 60; seg(at(0, axY, w * 0.4), at(R * Math.cos(a), axY + R * Math.sin(a), w), 0.12, 0); }
  const legs = [];
  for (const sw of [-1, 1]) for (const su of [-1, 1]) legs.push([at(0, axY, sw * (g2 + 1.2)), at(su * 13, 0, sw * (g2 + 6))]);
  for (const l of legs) seg(l[0], l[1], 0.9, 1);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3));
  lg.setAttribute('aW', new THREE.Float32BufferAttribute(LW, 1));
  lg.setAttribute('aM', new THREE.Float32BufferAttribute(LM, 1));
  lg.computeBoundingSphere();
  const lm = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uPx: K.U.uPx, uMU: { value: unitM }, uMesh: { value: 0 } }),
    vertexShader: `attribute float aW, aM; uniform float uPx, uMU, uMesh; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = aW / uMU * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * 2.5, 0.0, 1.0) * (1.0 - aM * uMesh); }`,
    fragmentShader: `${DGR_UNI}
varying float vA;
void main() { gl_FragColor = vec4(mix(vec3(0.85, 0.55, 0.36), vec3(0.62, 0.30, 0.24), uDay), vA); }`,
    transparent: true, depthWrite: false,
  });
  // (around you the wheel stands whole over the floor, v329: no clear room for it, only the far sphere (diveClip's
  // room: false). It stands 150 m north-east of the spot, beyond the focus as you look and
  // going away from you as it grows: the room's cut left a stub of its foot from Z 2.5 to 1.65, the owner's "reason rod
  // cut off". In a ball and on a page the plane cuts it as before.)
  diveClip(lm, { shell: true, room: false });
  // the mesh: rims as square tubes, cabins, the axle, the towers' legs (vertex colours, a glow for the lit cabins)
  const MP = [], MN = [], MC = [], MG = [];
  const quad = (a, b2, c, d, n, col, gl) => { for (const p of [a, b2, c, a, c, d]) { MP.push(...p); MN.push(...n); MC.push(...col); MG.push(gl); } };
  const rimC = [0.62, 0.20, 0.16], steel = [0.30, 0.28, 0.27], cab = [0.72, 0.12, 0.10];
  const hw = DPARK.rimW / 2;
  for (const w of [-g2, g2]) for (let i = 0; i < NS; i++) {
    const a0 = 2 * Math.PI * i / NS, a1 = 2 * Math.PI * (i + 1) / NS, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const p = (c, s, dr, dw) => at((R + dr) * c, axY + (R + dr) * s, w + dw);
    const nO0 = [c0 * Uu[0], s0, c0 * Uu[2]];
    quad(p(c0, s0, hw, -hw), p(c1, s1, hw, -hw), p(c1, s1, hw, hw), p(c0, s0, hw, hw), nO0, rimC, 0);
    quad(p(c0, s0, -hw, hw), p(c1, s1, -hw, hw), p(c1, s1, -hw, -hw), p(c0, s0, -hw, -hw), nO0.map(x => -x), rimC, 0);
    quad(p(c0, s0, -hw, hw), p(c0, s0, hw, hw), p(c1, s1, hw, hw), p(c1, s1, -hw, hw), W, rimC, 0);
    quad(p(c1, s1, -hw, -hw), p(c1, s1, hw, -hw), p(c0, s0, hw, -hw), p(c0, s0, -hw, -hw), W.map(x => -x), rimC, 0);
  }
  // a box in the wheel's frame (u, y, w), lengths du, dy, dw
  const box = (u, y, w, du, dy, dw, col, gl) => {
    const c = (a, b2, d) => at(u + a * du / 2, y + b2 * dy / 2, w + d * dw / 2);
    quad(c(-1, 1, -1), c(-1, 1, 1), c(1, 1, 1), c(1, 1, -1), [0, 1, 0], col, gl * 0.3);
    quad(c(-1, -1, 1), c(-1, -1, -1), c(1, -1, -1), c(1, -1, 1), [0, -1, 0], col, 0);
    quad(c(1, -1, -1), c(1, 1, -1), c(1, 1, 1), c(1, -1, 1), Uu, col, gl);
    quad(c(-1, -1, 1), c(-1, 1, 1), c(-1, 1, -1), c(-1, -1, -1), Uu.map(x => -x), col, gl);
    quad(c(-1, -1, -1), c(-1, 1, -1), c(1, 1, -1), c(1, -1, -1), W.map(x => -x), col, gl);
    quad(c(1, -1, 1), c(1, 1, 1), c(-1, 1, 1), c(-1, -1, 1), W, col, gl);
  };
  const CP = [];
  for (let i = 0; i < NC; i++) {
    const a = 2 * Math.PI * i / NC + 0.1, u = R * Math.cos(a), y = axY + R * Math.sin(a) - 1.6;
    box(u, y, 0, 2.6, 2.4, DPARK.rimGap - 0.6, cab, 1); CP.push(at(u, y, 0));
  }
  box(0, axY, 0, 1.6, 1.6, DPARK.rimGap + 4, steel, 0);
  // the towers: each leg a thin box along it (from the axle's end to the ground)
  const legBox = (p0, p1) => {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(...d), t = d.map(x => x / l), up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let s = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]]; const sl = Math.hypot(...s); s = s.map(x => x / sl);
    const o = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]], k = 0.45 / unitM;
    const c = (p, a, b2) => [p[0] + (s[0] * a + o[0] * b2) * k, p[1] + (s[1] * a + o[1] * b2) * k, p[2] + (s[2] * a + o[2] * b2) * k];
    quad(c(p0, -1, -1), c(p1, -1, -1), c(p1, 1, -1), c(p0, 1, -1), o.map(x => -x), steel, 0);
    quad(c(p0, 1, 1), c(p1, 1, 1), c(p1, -1, 1), c(p0, -1, 1), o, steel, 0);
    quad(c(p0, 1, -1), c(p1, 1, -1), c(p1, 1, 1), c(p0, 1, 1), s, steel, 0);
    quad(c(p0, -1, 1), c(p1, -1, 1), c(p1, -1, -1), c(p0, -1, -1), s.map(x => -x), steel, 0);
  };
  for (const l of legs) legBox(l[0], l[1]);
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(MP, 3));
  wg.setAttribute('normal', new THREE.Float32BufferAttribute(MN, 3));
  wg.setAttribute('aCol', new THREE.Float32BufferAttribute(MC, 3));
  wg.setAttribute('aG', new THREE.Float32BufferAttribute(MG, 1));
  wg.computeBoundingSphere();
  const wm = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U),
    vertexShader: `attribute vec3 aCol; attribute float aG; varying vec3 vN, vC; varying float vG;
void main() { vN = normal; vC = aCol; vG = aG; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `${DGR_UNI}
varying vec3 vN, vC; varying float vG;
${DGR_LAMBERT}
void main() { gl_FragColor = vec4(vC * dgrLight(normalize(vN)) + vec3(1.0, 0.8, 0.5) * vG * 0.35 * (1.0 - 0.7 * uDay), 1.0); }`,
    side: THREE.DoubleSide,
  });
  diveClip(wm, { shell: true, room: false });
  // the cabins as dots while small (lit), and the wheel's glow (the park's speck) while it is under a few pixels
  S.wdots = CP.map(p => ({ p, c: [1, 1, 1], sz: 3.2 / unitM, k: 3, hide: 1 })).concat([{ p: at(0, axY, 0), c: [1.0, 0.62, 0.36], sz: D / unitM, k: 2 }]);
  set.mats.push(lm, wm);
  S.lines = new THREE.LineSegments(lg, lm); S.lines.renderOrder = 20.4;
  S.wheel = new THREE.Mesh(wg, wm); S.wheel.renderOrder = 20.2;
  for (const o of [S.lines, S.wheel]) { o.frustumCulled = false; o.visible = false; }
  set.group.add(S.lines, S.wheel);
  S.lm = lm; S.wgeo = wg; S.lgeo = lg;
}
