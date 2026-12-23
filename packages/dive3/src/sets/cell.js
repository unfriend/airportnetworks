// All the way in 3, cell (S7): inside one liver cell. One still piece, the cell carved open (cell.room of data/cell.bin,
// src/models/cell-lid.mjs), in millionths of a metre from the focus over 12.5: the fall is a pure zoom into it, so nothing here is
// cut by a shader, sinks, shrinks or is let go in sight. It leaves past the frame's edges, and at the end the air closes on it.
// Until Z -4.4 the cells' lids stand higher than their cut (PL.slab): so long the whole cell rides up there with them (uRide).
// THE LID OPENS: a hole that starts over the nucleus and widens to the cell's outline (CELL_LID: one text for the lid's own
// surface and for the cells' set that shows our cell from afar)
const CELL_LID = {
  // p: over the cell's middle, in half its sides; o: hole(h), h how far open, under 0 shut, 1 its sides' middles, 1.36 its
  // corners. Over 0 the lid still stands. (o.y and o.z make it uneven and wavy, less so as it widens)
  glsl: `
float cellHole(highp vec2 p, highp vec3 o) { float w = o.y * sin(5.3 * p.x + 1.1) * sin(4.6 * p.y - 0.5); p += o.yz * p.yx * p.yx; p = abs(p); return pow(dot(p * p, p), 0.33333) - o.x + 0.14 * w; }
vec3 cellEdge(vec3 c, float q) { return mix(vec3(0.42, 0.24, 0.23), c, min(20.0 * q, 1.0)); }   // (its skin, cut: it rolls over the edge)
`,
  hole(h, v) { const k = Math.max(0, 1 - h * h * h) / Math.max(.42, h); return v.set(h, .24 * k, -.17 * k); },
  from: -4.1, to: -4.44, open(Z) { const t = Math.min(1, Math.max(0, (this.from - Z) / (this.from - this.to))); return 1.4 * t * (.3 + .7 * t * t * (3 - 2 * t)) - .04; },
};
// what every corner carries: vKind.x the part (0 whole bodies, 1 rough ER, 2 the layer below, 3 sugar, 4 smooth ER, 5 Golgi, 6 and 7
// round things, 8 the skin, 9 opened bodies, 10 our stand-in for the nucleus), vKind.w on the rough ER how thick its ribosomes stand there.
// d3Move turns the two into what a pixel needs: x how much of the grain shows as light and shade, w how strong the ribosomes are.
// uFlat: 1 while the lid is shut and the hollow still lies flat under it, 0 once its sides have climbed (rise: models/cell-place.mjs has the same numbers).
// uFold: near its last edge (uGone) the ground bends down, so that in AR it ends as the back of a hill and not as a cut
const ROOM_MOVE = `
uniform highp float uRide, uFlat; uniform highp vec3 uSweep, uFold; uniform highp vec4 uDome; uniform vec4 uCalm; uniform vec2 uRibo;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp float back = 0.0; if (uSweep.z != 0.0) { highp float a = 2.0 * (uSweep.x - length(p) * uSweep.y); vMelt = uSweep.z > 0.0 ? a : 2.0 - a; back = uSweep.z > 0.0 ? 0.0 : clamp(5.0 * a - 4.0, 0.0, 1.0); }   // (the finer size comes in from the focus outwards: SWEEP)
  if (vKind.x > 9.5) p = mix(p, uDome.xyz, uDome.w);   // (it sinks into the real one, and is gone in there)
  vec3 V = (uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz; float er = step(0.5, vKind.x) * step(vKind.x, 1.5), c = max(uCalm.w, 0.85 * smoothstep(3.4, 5.4, length(V) * uFold.z)) * er;
  vCol.rgb = mix(vCol.rgb, uCalm.rgb, c); vBake.x = mix(vBake.x, 0.36, c); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.8 * c));
  highp vec2 a = p.xz - vec2(NUCX, NUCZ), k = vec2(1.0, a.y < 0.0 ? RN : RS), b = a * k; highp float r = sqrt(sqrt(dot(b * b, b * b))) + 1e-6, e = max(r - RFROM, 0.0), w = mix(RSIDE, RSEAT, smoothstep(RA, RB, p.z / (length(p.xz) + 1e-6)));
  p.y -= uFlat * w * e * e / (e + RSOFT); n = normalize(vec3(n.xz + b * b * b * k * (uFlat * w * n.y * e * (e + 2.0 * RSOFT) / ((e + RSOFT) * (e + RSOFT) * r * r * r)), n.y).xzy);
  // (its satin, a corner at a time: a broad soft light where the lamp lies, a cool one along every edge that turns away. A pixel at
  // a time, D3's gloss, it is dearer by a half)
  V = normalize(V); float h = max(dot(n, normalize(V + uKey)), 0.0), g = 1.0 - max(dot(n, V), 0.0);
  h *= h; h *= h; h *= h; g *= g; vCol.rgb = vCol.rgb * (1.0 + 0.45 * h) + vec3(0.10, 0.17, 0.20) * (0.02 * h + g * g * vBake.x);
  // (at the edge the ground bends down; sheets bend with it, but a body tips over as one piece about its own middle, in vUv, and has shrunk into the ground before the edge comes: nothing is cut through)
  float one = vKind.x < 0.5 || (vKind.x > 2.5 && vKind.x < 3.5) || (vKind.x > 5.5 && vKind.x < 6.5) || (vKind.x > 8.5 && vKind.x < 9.5) ? 1.0 : 0.0; highp vec2 mc = mix(p.xz, vUv * 2.56 - vec2(1.36, 1.28), one);
  highp float d = length(vec3(mc.x, p.y * (1.0 - one), mc.y)) * uFold.x, o = smoothstep(0.62, 1.02, d); p.y -= o * o * uFold.y; o = one * smoothstep(0.78, 0.94, d); p.xz = mix(p.xz, mc, o); p.y -= 0.075 * (vKind.x > 2.5 && vKind.x < 3.5 ? o : one * smoothstep(0.48, 0.95, d)) - uRide;
  if (back > 0.0) p -= 0.03 * back * (uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz;   // (where the other size leaves it draws back along the ray, behind the finer one)
  vKind.x = vKind.x > 2.5 && vKind.x < 3.5 ? 1.15 : 0.24; vKind.w *= er * uRibo.x;
}`;
// (while the sheets are a pixel or two apart they are drawn calm, one soft tone: uCalm.
// the ribosomes: strewn dots, crowds and rows of them with bare places between, a read of the grain's sixth picture, whose own
// smaller sizes turn them into an even tone before they are two pixels wide)
const ROOM_BODY = `
void d3Body(inout Surf s, vec3 L) {
  vec4 r = texture(uGrain, vec3(vUv * vec2(42.4, 0.909), 6.0));
  s.alb *= 1.0 + vKind.x * (d3G.z - 0.5) + vKind.w * clamp(5.6 - 12.0 * r.w, 0.0, 1.0);
}`;
const ROOM_NUM = C => { const k = 12.5, at = C.nucleus.at.map(v => v * 1e6 / k), N = { NUCX: at[0], NUCZ: at[2], RFROM: 4.2 / k, RSOFT: 2.6 / k, RSIDE: .74, RSEAT: .06, RA: .25, RB: .92, RN: 12.5 / 11.6, RS: 12.5 / 16.5 }; return (D3.melt ? '' : 'float vMelt;') + ROOM_MOVE.replace(/\b(NUCX|NUCZ|RFROM|RSOFT|RSIDE|RSEAT|RA|RB|RN|RS)\b/g, m => { const v = N[m].toFixed(6); return v[0] === '-' ? '(' + v + ')' : v; }); };
// round the seat, in the closed view alone: soft shapes that stand out of the air's own colour by vKind.w, first overhead, then all round (uFar.x), gone by uFar.y; uFar.z: 1 while the cell still climbs in front
const ROOM_FARMOVE = `
uniform highp vec3 uFar; uniform highp vec4 uBall, uTurn;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float rim = mix(-0.95, mix(mix(0.12, -0.40, smoothstep(0.97, 1.0, uFar.x)), 0.10, smoothstep(0.5, -0.4, p.z)), uFar.z);   // (none is cut by the crest of the cell's far slope or by the neighbours, which fade into the air: they begin above them)
  vKind.w *= uFar.y * smoothstep(0.0, 1.0, uFar.x * 2.4 - 1.4 * (1.0 - max(p.y, 0.0))) * smoothstep(rim, rim + 0.28, p.y);
  p = uBall.xyz + uBall.w * (p + 2.0 * cross(uTurn.xyz, cross(uTurn.xyz, p) + uTurn.w * p));   // (round the seat, upright)
}`;
const ROOM_FARBODY = 'void d3Body(inout Surf s, vec3 L) { d3Hz = vec2(1.0 - vKind.w, 1.0); s.alb = vec3(0.0); s.wet = 0.0; s.glow = vCol.rgb; }';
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
  const PLANE = 2.27, NEAR = -6.1, TO = -6.8, reach = Z => (Z >= -5.19 ? 1e4 : 6.4 * Math.pow(10, .22 * Math.pow(Math.max(0, 1 - (-5.19 - Z) / .16), 2) - 1.02 * Math.pow((-5.19 - Z) / 1.56, 4.6))), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const FARR = 24, q0 = new THREE.Quaternion(), v0 = new THREE.Vector3(), uBall = V4(0, 0, 0, 1), uTurn = V4(0, 0, 0, 1), parts = [], uGone = { value: 1e4 }, uRide = { value: 0 }, uFlat = { value: 1 }, uFold = { value: new THREE.Vector3(1e-4, 0, 1) }, uFar = { value: new THREE.Vector3() }, uUp = { value: 0 }, uOpen = { value: new THREE.Vector3() }, uBoxC = V4(C.at[0] / U, C.at[2] / U, U / C.box[0], U / C.box[2]), uDome = V4(...C.nucleus.at.map(v => v / U), 0), uRibo = { value: new THREE.Vector2() }, uCalm = V4(...lin('#1b404c'), 0);
  const keep = m => { set.mats.push(m); return m; };
  const add = p => { set.group.add(p.g); p.g.traverse(o => { if (o.isMesh) { o.renderOrder = p.order || 0; set.prime.push(o.geometry); } }); parts.push(p); return p; };
  const mine = () => FORMS.has('mesh', 'cells.own');   // (the cells' set draws our cell's lid, and opens it by CELL_LID)
  function* build() {
    const skin = n => l => keep(D3.mat('dry', { geo: FORMS.geo(n, l), grain: true, move: ROOM_NUM(C), body: ROOM_BODY, leave: true, uniforms: { uGone, uRide, uFlat, uFold, uDome, uRibo, uCalm, uSweep: { value: new THREE.Vector3() }, uGrainK: { value: 18 }, uGrainA: { value: .4 } } })), room = FORMS.figure('cell.room', yield* diveMats('cell.room', skin('cell.room'))), near = FORMS.figure('cell.near', yield* diveMats('cell.near', skin('cell.near')));
    // SWEEP (with a look.js that has D3.melt; else one step): its two sizes together are more than a frame may hold, so they do not melt over all at once (FORMS.figure): from the place where
    // the finer takes over, a ring runs out from the focus in SW decades; inside it is the finer one, outside the other, and only in the
    // ring, WIDE of the cell's units wide, are both drawn. (Their triangles lie in patches of 32, the inner first; none reaches further out than .52: LONG and half of WIDE, from where the finer one is whole)
    // (on the page it counts as wider: the finer one comes sooner there, at Z -4.94, where no far shapes have to be paid for)
    const fine = FORMS.stats('cell.room').px[0], SW = .034, WIDE = .17, LONG = .435, far1 = G => { const a = G.userData.leave || [], o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = Math.min(1.7, reach(Math.min(-5.1901, a[i])) * Math.pow(10, a[i] - L)); return o; };
    const both = room.children, [m0, m1] = both, r0 = far1(m0.geometry), r1 = far1(m1.geometry), many = (a, r) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < r) lo = m + 1; else hi = m; } return 96 * lo; };
    add({ name: 'cell.room', g: room, get size() { return DIVE.xr ? 25 : 33; }, share: Z => Math.min(.95, .30 * Math.pow(10, 2 * (-4.45 - Z))), over: 1.35, order: 1, at: (Z, w) => {
      room.at(Z, uOpen.value.x <= 0 || Z <= NEAR ? 0 : w >= fine ? 1e5 : 300); const q = Math.log10(w / fine) / SW, on = D3.melt && m0.visible && q < 1; for (const m of both) { m.material.uniforms.uSweep.value.set(0, 0, 0); if (!on && !m.visible) { m.geometry.setDrawRange(0, m.geometry.index.count); if (D3.melt) D3.melt(m.material, Infinity, -Infinity, 1); } } if (!on) return;
      const R = q * (1.85 + WIDE), n1 = m1.geometry.index.count, a = Math.min(m0.geometry.index.count, many(r0, R)), b = Math.min(n1, many(r1, R - WIDE - LONG)); m1.visible = true; m0.geometry.setDrawRange(0, a); m1.geometry.setDrawRange(b, n1 - b);
      m0.visible = a > 0; both.forEach((m, i) => { D3.melt(m.material, i ? 1 : .9, -Infinity, 1); m.material.uniforms.uSweep.value.set(R / WIDE, 1 / WIDE, i ? -1 : 1); D3.melting(m.material, true); }); room.draws = m0.visible ? 2 : 1; room.tris = (a + n1 - b) / 3;
    } }); m0.renderOrder = 1.01; yield;
    // (the same sheets by the nucleus in finer steps, once the rest has gone: a place kept to 0.2 nm would show)
    add({ name: 'cell.near', g: near, size: 4.5, at: (Z, w) => near.at(Z, Z > NEAR || Z <= TO ? 0 : w), share: Z => .5 * sm(-6.8, -6.1, Z), over: 1.35, order: 1 }); yield;
    const lid = FORMS.figure('cell.lid', yield* diveMats('cell.lid', l => keep(D3.mat('dry', { geo: FORMS.geo('cell.lid', l), move: ROOM_LIDMOVE, body: CELL_LID.glsl + ROOM_LIDBODY, uniforms: { uUp, uOpen, uBoxC } }))));
    add({ name: 'cell.lid', g: lid, size: 25, at: (Z, w) => lid.at(Z, mine() || Z > -2.72 || Z < CELL_LID.to ? 0 : w), share: Z => .1 * Math.max(0, 1 - uOpen.value.x), order: 6 });
    // (kept off the page, whose camera never looks up there, and out of AR, where your room is what lies behind)
    const far = FORMS.figure('cell.far', yield* diveMats('cell.far', l => keep(D3.mat('dry', { geo: FORMS.geo('cell.far', l), move: ROOM_FARMOVE, body: ROOM_FARBODY, uniforms: { uFar, uBall, uTurn } }))));
    add({ name: 'cell.far', g: far, size: 0, wide: 1e3, share: () => .3, over: 1.1, order: 7, at: Z => {
      const on = typeof AROUND === 'undefined' && DIVE.xr && !DIVE.ar && uFar.value.x > 0 && uFar.value.y > 0, k = Math.pow(10, L - Z); far.at(Z, on ? 1e3 : 0); if (!on) { uBall.value.set(0, 0, 0, 1); uTurn.value.set(0, 0, 0, 1); return; }
      q0.copy(set.group.quaternion).invert(); uTurn.value.set(q0.x, q0.y, q0.z, q0.w); v0.copy(u.uSeat.value).divideScalar(k).applyQuaternion(q0); uBall.value.set(v0.x, v0.y, v0.z, FARR / k);
    } });
  }
  const HERE = [0, 0, 0], HX = C.box.map(v => v / U);
  return Object.assign(set, {
    L, Lkey: DIVE_LKEY.cell, child: diveChild('cell'), files: ['cell'], far: null, labels: [], prime: [],
    build,
    update(S, t) {
      const Z = S.dz, s = Math.pow(10, L - Z) * UM;   // (view units a millionth of a metre)
      uGone.value = reach(Z); uUp.value = Math.max(0, u.uLid.value / s - PLANE) * UM; uRide.value = uUp.value - 3.5 * sm(CELL_LID.to, CELL_LID.to + .3, Z) * UM;   // (under the lid's own cushion)
      CELL_LID.hole(CELL_LID.open(Z), uOpen.value);
      uDome.value.w = Z < -4.7 ? 1 : .045 * sm(CELL_LID.to, CELL_LID.to - .12, Z); uCalm.value.w = .7 * (1 - (DIVE.xr ? sm(-4.25, -4.85, Z) : sm(-4.5, -4.95, Z))); uRibo.value.x = .85 * sm(-4.75, -5.05, Z); uFlat.value = 1 - sm(-4.2, -4.8, Z);
      uFold.value.set(s / UM / uGone.value, (DIVE.ar ? .42 : .2) * uGone.value * UM / s * sm(-5.19, -5.5, Z), Math.min(1, Math.pow(10, Z + 4.7))); if (Z > -5.19) uFold.value.x = uFold.value.y = 0; else uFold.value.x *= 1 - .35 * (1 - sm(-5.19, -5.45, Z));
      uFar.value.set(sm(-4.72, -5.3, Z), 1 - sm(-5.7, -6.05, Z), 1 - sm(-5.4, -5.8, Z));
      for (const p of parts) p.at(Z, D3.px(HERE, p.size * s));
    },
    load(Z) { return parts.filter(p => p.g.draws).map(p => { let m = null; p.g.traverse(o => { if (!m && o.isMesh && o.visible) m = o.material; }); return { family: 'dry', name: p.name, share: p.share(Z), over: p.over || 1, ops: D3.ops(m).f }; }); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, s = Math.pow(10, L - Z) * UM;
      for (const p of parts) { c.draws += p.g.draws; c.tris += p.g.tris; const w = p.wide || D3.px(HERE, p.size * s), st = FORMS.stats(p.name), l = st.px || [8]; c.models.push({ name: p.name, px: w, level: p.g.draws ? Math.max(0, l.findIndex(q => w >= q)) : -1, levels: l.map((q, i) => ({ px: q, tris: st.tris ? st.tris[i] : 0 })), here: p.g.draws > 0 }); }
      return c;
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX[0], Math.abs(p[1]) - HX[1], Math.abs(p[2]) - HX[2]), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.cell, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * 1.13, view); },
  });
};
