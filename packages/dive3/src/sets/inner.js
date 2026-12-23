// All the way in 3, the opening in the belly (called by body.js, in the body level's group): the wall round it with its cut face, and
// what lies beside the liver's edge (data/organs.bin; src/models/organs.mjs, src/notes/S5.md). The skin over it is body.js's, the liver liver.js's.
//   Z -.46 to -.97   it opens: one number, bodyOpen(Z), draws skin (person.patch) and wall apart from a line on the axis. They have the
//                    same points on their edge, so the skin is whole at every moment; nothing here is ever see-through
//   -1.35 to -1.7    the sun that is baked in fades: from there the light is the liver's own
//   -2.2             gone: the air has closed over the last of it (BODY_FAR in body.js)
const BODY_OPENS = [-.46, -.97], bodyOpen = Z => { const x = Math.min(1, Math.max(0, (BODY_OPENS[0] - Z) / (BODY_OPENS[0] - BODY_OPENS[1]))); return 1 - Math.pow(1 - x, 2.2); };   // (quick while it is a dot, slower and slower)
// The cut face: a picture of colour and wetness and one of its slopes, blue the shade between two lobules; laid on along the wall's own way round (vWt)
const WALL_MOVE = `varying vec3 vWt; uniform vec3 uDusk, uYoung;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 A = mat3(uCI) * mat3(modelMatrix); vWt = normalize(A * vec3(-p.z + 1e-5, 0.0, p.x)); vBake.y = mix(vBake.y, 0.7, uDusk.x) * uDusk.y; vBake.x *= uDusk.y; vCol.rgb *= mix(vec3(0.55, 0.2, 0.3), vec3(1.0), uYoung.z);
}`;
const WALL_BODY = `varying vec3 vWt; uniform sampler2D uPic, uSlope; uniform vec3 uDusk, uYoung;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uPic, vUv); vec3 m = texture2D(uSlope, vUv).xyz; vec2 g = m.xy * uYoung.x - uYoung.y;
  s.alb *= c.rgb; s.wet = c.a * uDusk.z; s.ao *= m.z; s.N = normalize(s.N - vWt * g.x - cross(vWt, s.N) * g.y);
}
`;
// a mesh's triangles in the order in which they lie from `at` (the model's units), the nearest first: blended, it then covers what is behind it
function* WALL_FIRST(g, at) {
  const I = g.index.array, A = g.attributes.position, P = A.array, w = A.itemSize, [b0, b1] = g.userData.box, k = A.normalized ? 1 / 65535 : 1, n = I.length / 3, far = new Float32Array(n), o = new Uint32Array(n), J = I.slice();
  for (let t = 0; t < n; t++) { let d = 0; for (let c = 0; c < 3; c++) { const x = b0[c] + b1[c] * k * (P[w * I[3 * t] + c] + P[w * I[3 * t + 1] + c] + P[w * I[3 * t + 2] + c]) / 3 - at[c]; d += x * x; } far[t] = d; o[t] = t; if (t % 2000 === 1999) yield; }
  // (a sort of numbers: the distance in steps of a quarter of a million, the triangle after it)
  yield; let m = 0; for (const d of far) m = Math.max(m, d); const key = Float64Array.from(o, t => Math.floor(far[t] / m * 262143) * 16384 + t).sort(); yield;
  for (let t = 0; t < n; t++) for (let c = 0; c < 3; c++) I[3 * t + c] = J[3 * (key[t] % 16384) + c]; g.index.needsUpdate = true;
}
function* D3_INNER(set, K, F) {
  const { THREE } = K, L = set.L, UL = ZF('size_liver') / 2, UP = ZF('size_person') / 2, GONE = -2.2;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = (m, Z) => DIVE_PX * m / UP * Math.pow(10, L - Z);   // (m metres across, in pixels at the focus)
  const N = { uHow: { value: new THREE.Vector3(1, 0, -1) }, uGrainK: { value: 6 }, uGrainA: { value: .22 } }, W = { uPic: { value: FORMS.tex('organs.wall') }, uSlope: { value: FORMS.tex('organs.wallcut.nrm') }, uDusk: { value: new THREE.Vector3(0, 1, 1) }, uWrapA: { value: new THREE.Vector3(.60, .72, .78) }, uWrapB: { value: new THREE.Vector3(.40, .28, .22) } };   // (light goes far round a cut through living flesh: the wall under the sun is no black one)
  for (const t of [W.uPic.value, W.uSlope.value]) t.wrapS = THREE.RepeatWrapping;
  W.uWrapA.value.set(.60, .65, .68); W.uWrapB.value.set(.40, .35, .32);   // (and not so red that the fat on its shaded side turns to brown pebbles)
  W.uYoung = { value: new THREE.Vector3() };   // (.z how much of the layers shows, .xy that in the slopes: while the opening is a finger wide it is a dark red slit, or its bands would be thinner than a pixel, and flicker)
  const make = { 'organs.window': geo => D3.mat('wet', { geo, soft: 'whole', move: WALL_MOVE, body: WALL_BODY, uniforms: W }), 'organs.near': geo => bodyWet(geo, N) };
  const P = [{ name: 'organs.window', wide: .140 }, { name: 'organs.near', wide: .100 }];
  for (const p of P) { yield; const geo = FORMS.geo(p.name, 0), o = p.o = new THREE.Mesh(geo, make[p.name](geo)); o.name = p.name; o.renderOrder = -3; o.frustumCulled = false; o.visible = false; o.scale.setScalar(UL / UP); o.updateMatrix(); o.matrixAutoUpdate = false; set.group.add(o); set.mats.push(o.material); p.tris = geo.index.count / 3; p.lv = [{ px: FORM_PX(p.name, 0), tris: p.tris }]; }
  const on = Z => Z < BODY_OPENS[0] && Z > GONE;
  // in AR the wall goes out into your room a share at a time from here on: blended (a share of the samples would be five steps with hard edges), its triangles from your seat outwards, as it is at -1.9
  const OUT = -1.4; yield; { const e = DIVE.seat; yield* WALL_FIRST(P[0].o.geometry, new THREE.Vector3(0, e.below / e.m, e.ahead / e.m).applyQuaternion(set.group.quaternion.clone().invert()).multiplyScalar(Math.pow(10, -1.9) / 2 / UL).toArray()); }
  return {
    update(S) {
      const Z = S.dz, s = bodyOpen(Z); for (const p of P) p.o.visible = on(Z); if (!on(Z)) return; { const m = P[0].o.material, ar = D3.u.uMed.value.w > .5 && Z < OUT; D3.melting(m, ar); if (ar) m.blendSrc = THREE.OneFactor; }
      P[0].o.material.uniforms.uMorph.value = s; N.uHow.value.y = W.uDusk.value.x = sm(-1.35, -1.7, Z); W.uDusk.value.y = .3 + .7 * Math.min(1, 1.6 * s); W.uDusk.value.z = .3 + .7 * sm(-.65, -1.1, Z);   // (a narrow hole is a dark one; and small wet lobules glint from frame to frame)
      { const y = sm(-.505, -.62, Z); W.uYoung.value.set(3.2 * y, 1.6 * y, y); }
    },
    load(Z) { return on(Z) ? [{ family: 'wet', share: bodyOpen(Z) * Math.min(.32, .14 * Math.pow(10, -2 * (Z + .75))) * (1 - .75 * sm(-1.05, -1.6, Z)), over: 1.15, ops: D3.ops(P[0].o.material).f, name: 'wall' }, { family: 'wet', share: bodyOpen(Z) * Math.min(.14, .05 * Math.pow(10, -2 * (Z + .75))) * (1 - .8 * sm(-1.15, -1.6, Z)), over: 1.2, ops: D3.ops(P[1].o.material).f, name: 'beside the liver' }] : []; },
    counts(Z) { const k = on(Z) ? 0 : -1, c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of P) { c.models.push({ name: p.name, px: px(p.wide, Z), level: k, levels: p.lv, here: k >= 0 }); if (k >= 0) { c.draws++; c.tris += p.tris; } } return c; },
  };
}
const FORM_PX = (name, i) => { const s = FORMS.stats(name); return s.px ? (Array.isArray(s.px) ? s.px[i] : s.px) : 0; };
