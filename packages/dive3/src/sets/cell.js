// All the way in 3, cell (S7): inside one liver cell. One still piece, the cell carved open (cell.room of data/cell.bin,
// src/models/cell-lid.mjs), in millionths of a metre from the focus over 12.5: the fall is a pure zoom into it, so nothing here is
// cut by a shader, sinks, shrinks or is let go in sight. It leaves past the frame's edges, and at the end the air closes on it.
// Until Z -4.4 the cells' lids stand higher than their cut (PL.slab): so long the whole cell rides up there with them (uRide).
// THE LID OPENS: a hole that starts over the nucleus and widens to the cell's outline (CELL_LID: one text for the lid's own
// surface and for the cells' set that shows our cell from afar)
const CELL_LID = {
  // p: over the cell's middle, in half its sides; o: hole(h), h how far open, under 0 shut, 1 its sides' middles, 1.36 its
  // corners. Over 0 the lid still stands. (o.y and o.z make it uneven, less so as it widens)
  glsl: `
float cellHole(highp vec2 p, highp vec3 o) { p += o.yz * p.yx * p.yx; p = abs(p); return pow(dot(p * p, p), 0.33333) - o.x; }
vec3 cellEdge(vec3 c, float q) { return mix(vec3(0.62, 0.36, 0.34), c, clamp(q * 90.0 - 2.0, 0.0, 1.0)); }   // (its skin, cut)
`,
  hole(h, v) { const k = Math.max(0, 1 - h * h * h) / Math.max(.42, h); return v.set(h, .24 * k, -.17 * k); },
  from: -4.1, to: -4.44, open(Z) { const t = Math.min(1, Math.max(0, (this.from - Z) / (this.from - this.to))); return 1.4 * t * (.3 + .7 * t * t * (3 - 2 * t)) - .04; },
};
const ROOM_MOVE = `
uniform highp float uRide; uniform highp vec4 uDome; uniform vec4 uCalm;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  if (vKind.x > 9.5) p = mix(p, uDome.xyz, uDome.w);   // (our stand-in for the nucleus sinks into the real one, and is gone in there)
  float c = uCalm.w * step(0.5, vKind.x) * step(vKind.x, 4.5); vCol.rgb = mix(vCol.rgb, uCalm.rgb, c); vBake.x = mix(vBake.x, 0.36, c);
  // (its satin, a corner at a time: a broad soft light where the lamp lies, a cool one along every edge that turns away. A pixel at
  // a time, D3's gloss, it is dearer by a half)
  vec3 V = normalize((uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz); float h = max(dot(n, normalize(V + uKey)), 0.0), e = 1.0 - max(dot(n, V), 0.0);
  h *= h; h *= h; h *= h; e *= e; vCol.rgb = vCol.rgb * (1.0 + 0.45 * h) + vec3(0.10, 0.17, 0.20) * (0.02 * h + e * e * vBake.x);
  p.y += uRide;
  if (vKind.w > 0.002) { float a = floor(vKind.w * 255.0 + 0.5), f = a * 0.0248338; p.xz += vec2(cos(f), sin(f)) * (0.030 * sin(uT * 0.23 + a * 1.7)); }   // (bubbles that slide along their microtubule)
}`;
// (while the sheets are a pixel or two apart they are drawn calm, one soft tone: uCalm.
// the ribosomes: rows of dots on the rough sheets, once they are large enough to be seen as such, and loose ones as a fleck on
// the dim ground)
const ROOM_BODY = `
uniform vec2 uRibo;
void d3Body(inout Surf s, vec3 L) {
  float k = 0.88 + 0.24 * d3G.z;
  if (vKind.x > 0.5 && vKind.x < 2.5) {
    vec2 g = vUv * vec2(1270.0, vKind.x > 1.5 ? 728.0 : 18.2); g.x += 0.6 * floor(g.y); if (vKind.x > 1.5) g += 1.6 * d3G.xy; g = fract(g) - 0.5;
    k += clamp(2.1 - 14.0 * dot(g, g), 0.0, 1.0) * (vKind.x > 1.5 ? uRibo.y * clamp(5.0 * d3G.z - 2.4, 0.0, 1.0) : uRibo.x * (0.25 - 2.6 * g.y));
  }
  s.alb *= k;
}`;
const ROOM_LIDMOVE = `
uniform highp float uUp;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { p.y += uUp; }`;
const ROOM_LIDBODY = `
uniform highp vec4 uBoxC; uniform highp vec3 uOpen;
void d3Body(inout Surf s, vec3 L) {
  float q = cellHole((L.xz - uBoxC.xy) * uBoxC.zw, uOpen); if (q < 0.0) discard;
  s.alb = cellEdge(s.alb, q);
}`;
SETS.cell = function (K) {
  const set = K.newSet('cell'), C = PL.cell, L = ZL(DIVE_LKEY.cell), U = Math.pow(10, L) / 2, UM = 1e-6 / U, u = D3.u, lin = D3.lin, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // (PLANE and reach are models/cell-place.mjs's: how far from the focus there still is cell, in view units)
  const PLANE = 2.27, NEAR = -6.1, TO = -6.8, reach = Z => (Z >= -5.19 ? 1e4 : 6.4 * Math.pow(10, -1.02 * Math.pow((-5.19 - Z) / 1.56, 4.6))), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const parts = [], uGone = { value: 1e4 }, uRide = { value: 0 }, uUp = { value: 0 }, uOpen = { value: new THREE.Vector3() }, uBoxC = V4(C.at[0] / U, C.at[2] / U, U / C.box[0], U / C.box[2]), uDome = V4(...C.nucleus.at.map(v => v / U), 0), uRibo = { value: new THREE.Vector2() }, uCalm = V4(...lin('#1b404c'), 0);
  const keep = m => { set.mats.push(m); return m; };
  const add = p => { set.group.add(p.g); p.g.traverse(o => { if (o.isMesh) { o.renderOrder = p.order || 0; set.prime.push(o.geometry); } }); parts.push(p); return p; };
  const mine = () => FORMS.has('mesh', 'cells.own');   // (the cells' set draws our cell's lid, and opens it by CELL_LID)
  function* build() {
    const skin = n => l => keep(D3.mat('dry', { geo: FORMS.geo(n, l), grain: true, move: ROOM_MOVE, body: ROOM_BODY, leave: true, uniforms: { uGone, uRide, uDome, uRibo, uCalm, uGrainK: { value: 18 }, uGrainA: { value: .4 } } })), room = FORMS.figure('cell.room', yield* diveMats('cell.room', skin('cell.room'))), near = FORMS.figure('cell.near', yield* diveMats('cell.near', skin('cell.near')));
    // (its two sizes are one mesh, the one from afar thinned: they change in one frame, unseen, and never both weigh: `at` is told so)
    const fine = FORMS.stats('cell.room').px[0]; add({ name: 'cell.room', g: room, size: 25, at: (Z, w) => room.at(Z, uOpen.value.x <= 0 || Z <= NEAR ? 0 : w >= fine ? 1e5 : 300), share: Z => Math.min(.95, .30 * Math.pow(10, 2 * (-4.45 - Z))), over: 1.35, order: 1 }); yield;
    // (the same sheets by the nucleus in finer steps, once the rest has gone: a place kept to 0.2 nm would show)
    add({ name: 'cell.near', g: near, size: 4.5, at: (Z, w) => near.at(Z, Z > NEAR || Z <= TO ? 0 : w), share: Z => .5 * sm(-6.8, -6.1, Z), over: 1.35, order: 1 }); yield;
    const lid = FORMS.figure('cell.lid', yield* diveMats('cell.lid', l => keep(D3.mat('dry', { geo: FORMS.geo('cell.lid', l), move: ROOM_LIDMOVE, body: CELL_LID.glsl + ROOM_LIDBODY, uniforms: { uUp, uOpen, uBoxC } }))));
    add({ name: 'cell.lid', g: lid, size: 25, at: (Z, w) => lid.at(Z, mine() || Z > -2.72 || Z < CELL_LID.to ? 0 : w), share: Z => .1 * Math.max(0, 1 - uOpen.value.x), order: 6 });
  }
  const HX = C.box.map(v => v / U), HERE = [0, 0, 0];
  return Object.assign(set, {
    L, Lkey: DIVE_LKEY.cell, child: diveChild('cell'), files: ['cell'], far: null, labels: [], prime: [],
    build,
    update(S, t) {
      const Z = S.dz, s = Math.pow(10, L - Z) * UM;   // (view units a millionth of a metre)
      uGone.value = reach(Z); uUp.value = Math.max(0, u.uLid.value / s - PLANE) * UM; uRide.value = uUp.value - 3.5 * sm(CELL_LID.to, CELL_LID.to + .3, Z) * UM;   // (under the lid's own cushion)
      CELL_LID.hole(CELL_LID.open(Z), uOpen.value);
      uDome.value.w = Z < -4.7 ? 1 : .045 * sm(CELL_LID.to, CELL_LID.to - .12, Z); uCalm.value.w = .7 * (1 - sm(-4.25, -4.85, Z)); uRibo.value.set(.8, 1.28 * (1 - sm(-5.4, -5.8, Z))).multiplyScalar(sm(-4.85, -5.1, Z));
      for (const p of parts) p.at(Z, D3.px(HERE, p.size * s));
    },
    load(Z) { return parts.filter(p => p.g.draws).map(p => { let m = null; p.g.traverse(o => { if (!m && o.isMesh && o.visible) m = o.material; }); return { family: 'dry', name: p.name, share: p.share(Z), over: p.over || 1, ops: D3.ops(m).f }; }); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, s = Math.pow(10, L - Z) * UM;
      for (const p of parts) { c.draws += p.g.draws; c.tris += p.g.tris; const w = D3.px([0, 0, 0], p.size * s), st = FORMS.stats(p.name), l = st.px || [8]; c.models.push({ name: p.name, px: w, level: p.g.draws ? Math.max(0, l.findIndex(q => w >= q)) : -1, levels: l.map((q, i) => ({ px: q, tris: st.tris ? st.tris[i] : 0 })), here: p.g.draws > 0 }); }
      return c;
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX[0], Math.abs(p[1]) - HX[1], Math.abs(p[2]) - HX[2]), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.cell, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * 1.13, view); },
  });
};
