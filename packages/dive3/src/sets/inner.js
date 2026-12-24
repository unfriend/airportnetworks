// All the way in 3, the opening in the belly (called by body.js, in the body level's group): the wall round it with its cut face, the belly's
// wall from within as a tent with that opening in it, and what lies beside the liver's edge (data/organs.bin; src/models/organs.mjs,
// src/notes/S5.md). The skin over it is body.js's, the liver liver.js's.
//   Z -.46 to -.97   it opens: one number, bodyOpen(Z), draws skin (person.patch) and wall apart from a line on the opening's axis. They have the
//                    same points on their edge, so the skin is whole at every moment; nothing here is ever see-through
//   -.5 to -1.85     the body moves over the liver (PL.body.lift): you go through the opening (around you between Z -1.36 and -1.5),
//                    then it lies over you as a window
//   -.8 to -1.37     in AR no tent, but its far half, cut open towards you (organs.open, organs.edge)
//   -1.35 to -1.7    the sun that is baked in fades: from there the light is the liver's own
//   -2.1             gone: the air has closed over the last of it (BODY_FAR in body.js)
const BODY_OPENS = [-.46, -.97], bodyOpen = Z => { const x = Math.min(1, Math.max(0, (BODY_OPENS[0] - Z) / (BODY_OPENS[0] - BODY_OPENS[1]))); return 1 - Math.pow(1 - x, 2.2); };   // (quick while it is a dot, slower and slower)
// The cut face and the lining, one text: a picture of colour and wetness and one of its slopes, blue the shade in the hollows. uRound: along which way the picture's width lies (vWt): xy the opening's axis,
// w 0: round that; w 1: round the trunk, whose length is uTrunk. uLaps: how often the picture goes round. (0.6: a little softer from afar, or the thin sheaths between the muscles glitter as they come)
const WALL_MOVE = `varying vec3 vWt; uniform vec3 uDusk, uYoung, uTrunk; uniform vec4 uRound;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 A = mat3(uDraw); vWt = normalize(A * mix(vec3(uRound.y - p.z + 1e-5, 0.0, p.x - uRound.x), cross(n, uTrunk), uRound.w)); vUv.x *= uRound.z; vBake.y = mix(vBake.y, 0.7, uDusk.x) * uDusk.y; vBake.x *= uDusk.y; vCol.rgb *= mix(vec3(0.55, 0.2, 0.3), vec3(1.0), uYoung.z);
}`;
const WALL_BODY = `varying vec3 vWt; uniform sampler2D uPic, uSlope; uniform vec3 uDusk, uYoung;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uPic, vUv, 0.6); vec3 m = texture2D(uSlope, vUv, 0.6).xyz; vec2 g = m.xy * uYoung.x - uYoung.y;
  s.alb *= c.rgb; s.wet = c.a * uDusk.z; s.ao *= m.z; s.N = normalize(s.N - vWt * g.x - cross(vWt, s.N) * g.y);
}
`;
function* D3_INNER(set, K, F) {
  const { THREE } = K, L = set.L, UL = ZF('size_liver') / 2, UP = ZF('size_person') / 2, GONE = -1.84, IN = -1.15, OPEN = -.8, V3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = (m, Z) => DIVE_PX * m / UP * Math.pow(10, L - Z);   // (m metres across, in pixels at the focus)
  const pic = (name, slope) => { const t = [FORMS.tex(name), FORMS.tex(slope + '.nrm')]; for (const q of t) q.wrapS = THREE.RepeatWrapping; return { uPic: { value: t[0] }, uSlope: { value: t[1] } }; }, S = Math.SQRT1_2;
  const N = { uHow: V3(1, 0, -1), uHold: BODY_HOLD.u, uGrainK: { value: 6 }, uGrainA: { value: .22 } };
  // (light goes far round a cut through living flesh: the wall under the sun is no black one; and not so red that the fat on its shaded side turns to brown pebbles)
  const cut = { uDusk: V3(0, 1, 1), uTrunk: V3(-S, 0, -S), uWrapA: V3(.60, .65, .68), uWrapB: V3(.40, .35, .32) };
  const W = Object.assign({ uRound: V4(.19, .15, 1, 0), uYoung: V3(0, 0, 0) }, cut, pic('organs.wall', 'organs.wallcut'));   // (uYoung.z how much of the layers shows, .xy that in the slopes: while the opening is a finger wide it is a dark red slit, or its bands would be thinner than a pixel, and flicker)
  const W2 = Object.assign({}, W, { uRound: V4(.3, .3, 1, 0), uYoung: V3(3.2, 1.6, 1), uDusk: V3(0, 1, 1) });
  const T = Object.assign({ uRound: V4(.19, .15, 4, 1), uYoung: V3(1.6, .8, 1) }, cut, { uDusk: V3(0, 1, 1) }, pic('organs.lining', 'organs.linings'));
  // (under the tent no sky is mirrored but in the window, and the light comes back up from the wet hills under it, warm)
  const TENT = { uFillA: V3(.80, .55, .45), uFillB: V3(-.20, -.12, -.08), uSky: V3(.20, .15, .13), uRim: V3(.05, .03, .03) };
  // (and the cut wall is lit back by itself: its shaded fat stays yellow)
  const WARM = (n, r, g, b) => ({ v: new THREE.Vector3(), get value() { const c = D3.u[n].value, k = c.x * .3 + c.y * .5 + c.z * .2; return this.v.set(k * r, k * g, k * b); } }), RING = { uFillA: WARM('uFillA', 1.42, 1.02, .74), uFillB: WARM('uFillB', 1.2, 1, .8), uSky: WARM('uSky', .62, .62, .66) };
  // (in your room the half tent goes all at once, before its edge could stand over you)
  const HALF = { v: new THREE.Vector4(1, 0, 1, D3.AIR), get value() { const h = D3.u.uMed.value.w < .5 ? 1 : 1 - sm(ENDS[0], ENDS[1], D3.u.uZ.value); return this.v.set(2.3 * h, .016 * h, 1, D3.AIR); } }, ENDS = [-1.27, -1.37];
  // (the gut beside the liver goes before the rest: around you and on a page into the dark with the window over it (D3's WINDOW: what shows under the tent's hem is dark by then too); in your room, a little after the half tent, from its far end inwards in a
  // narrow band, so that nothing of it hangs there as a ghost when the liver grows out of the view)
  const DARK = [-1.68, -1.8], ALONE = [-1.48, -1.62], BESIDE = { v: new THREE.Vector4(), get value() { const e = BODY_FAR.uEdge.value, Z = D3.u.uZ.value; if (D3.u.uMed.value.w < .5 || Z > ALONE[0]) return e; const y = 9 * Math.pow(.36, sm(ALONE[0], ALONE[1], Z)), d = 1 / (.17 * y * y); return this.v.set(y * y * d, d, 1, D3.AIR); } };
  // (into the dark between two places: nearer and nearer, till nothing of it is lit. The wall and the tent last: by the belly's own haze alone one flap of them hung lit in the dark, high on the right)
  const shut = (a, b, x, y) => ({ v: new THREE.Vector2(), get value() { const c = BODY_FAR.uClose.value, k = sm(a, b, D3.u.uZ.value); return D3.u.uMed.value.w > .5 || !k ? c : this.v.set(c.x * Math.pow(x / c.x, k), c.y * Math.pow(y / c.y, k)); } }), LAST = shut(-1.7, GONE, 2.5, 4.4);
  const wall = U => geo => D3.mat('wet', { geo, soft: 'whole', tuck: true, move: WALL_MOVE, body: WALL_BODY, uniforms: U }), stay = new THREE.Group(); stay.name = 'd3:belly'; set.group.add(stay);
  const P = [{ name: 'organs.window', wide: .140, mat: wall(W), in: set.group, order: -3, own: Object.assign({ uEdge: BODY_OUT.uEdge, uClose: LAST }, RING) }, { name: 'organs.tent', wide: .300, mat: wall(T), in: set.group, order: -2.5, own: Object.assign({ uClose: LAST }, TENT) }, { name: 'organs.open', wide: .300, mat: wall(T), in: set.group, order: -2.5, own: Object.assign({ uEdge: HALF }, TENT) }, { name: 'organs.edge', wide: .300, mat: wall(W2), in: set.group, order: -2.6, own: Object.assign({ uEdge: HALF }, RING) }, { name: 'organs.near', wide: .300, mat: geo => bodyWet(geo, N), in: stay, order: -3, own: { uEdge: BESIDE, uClose: shut(DARK[0], DARK[1], 2, 4) } }], [ring, tent, open, rimmed, near] = P;
  for (const p of P) { yield; const geo = FORMS.geo(p.name, 0), o = p.o = new THREE.Mesh(geo, p.mat(geo)); o.name = p.name; o.renderOrder = p.order; o.frustumCulled = false; o.visible = false; o.scale.setScalar(UL / UP); o.updateMatrix(); o.matrixAutoUpdate = false; o.material.userData.within = true; p.in.add(o); set.mats.push(o.material); p.tris = geo.index.count / 3; p.lv = [{ px: FORM_PX(p.name, 0), tris: p.tris }]; p.first = p === near ? FORMS.anchor(p.name + '.first') : p.tris; }
  // (in your room no tent, but the far half of it, cut open, from before the belly goes)
  const on = Z => Z < BODY_OPENS[0] && Z > GONE, half = p => p === open || p === rimmed, shown = p => Z => on(Z) && (p === near ? Z > (DIVE.ar ? ALONE : DARK)[1] : (DIVE.ar ? (half(p) ? Z < OPEN && Z > ENDS[1] : p === ring && Z > BODY_LEFT[1]) : !half(p) && (p === ring || Z < IN))), turn = set.group.quaternion.clone().invert();
  for (const p of P) p.on = shown(p);
  // (IN: until then nothing of the tent is seen through the opening, and of the gut only the faces that come first in the file, from whichever side one looks in; organs.mjs, early. AR's cut-away stands open sooner)
  const now = (p, Z) => (Z > (DIVE.ar ? OPEN : IN) ? p.first : p.tris);
  return {
    lit() { for (const p of P) if (p.own) Object.assign(p.o.material.uniforms, p.own); },
    update(S) {
      const Z = S.dz, s = bodyOpen(Z); for (const p of P) { p.o.visible = p.on(Z); if (p.first < p.tris) p.o.geometry.setDrawRange(0, 3 * now(p, Z)); }
      near.o.renderOrder = Z < -1.35 ? -3 : -1.95; tent.o.renderOrder = Z < -1.35 ? -2.5 : -1.93;   // (from outside after the skin that hides most of it, from under the wall before all else; the liver the same, liver.js)
      // (what lies in the belly stays with the liver)
      stay.position.copy(set.group.position).multiplyScalar(-Math.pow(10, Z - L)).applyQuaternion(turn); { const m = 5 * Math.pow(10, Z), g = set.group.position; BODY_HOLD.u.value.set(g.x * m, g.y * m, g.z * m, Z > -1.5 ? 1 : 0); }
      ring.o.material.uniforms.uMorph.value = s; for (const p of [tent, open, rimmed]) if (p.o.material.uniforms.uMorph) p.o.material.uniforms.uMorph.value = 1; W2.uDusk.value.x = N.uHow.value.y = W.uDusk.value.x = T.uDusk.value.x = sm(-1.35, -1.7, Z); W.uDusk.value.y = .3 + .7 * Math.min(1, 1.6 * s); W.uDusk.value.z = .3 + .7 * sm(-.65, -1.1, Z);   // (a narrow hole is a dark one; and small wet lobules glint from frame to frame)
      { const y = sm(-.505, -.62, Z); W.uYoung.value.set(3.2 * y, 1.6 * y, y); }
    },
    load(Z) {
      if (!on(Z)) return []; const under = sm(-1.2, -1.42, Z), l = [{ family: 'wet', share: bodyOpen(Z) * Math.min(.32, .14 * Math.pow(10, -2 * (Z + .75))) * (1 - .75 * sm(-1.05, -1.6, Z)), over: 1.15, ops: D3.ops(ring.o.material).f, name: 'wall' }, { family: 'wet', share: bodyOpen(Z) * Math.min(.14, .05 * Math.pow(10, -2 * (Z + .75))) * (1 - under) + .3 * under, over: 1.2, ops: D3.ops(near.o.material).f, name: 'beside the liver' }];
      if (rimmed.on(Z)) l.push({ family: 'wet', share: .05, over: 1.1, ops: D3.ops(rimmed.o.material).f, name: 'the cut edge' }); if (tent.on(Z) || open.on(Z)) l.push({ family: 'wet', share: .02 + .45 * under, over: 1.1, ops: D3.ops(tent.o.material).f, name: 'the lining' }); return l;
    },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of P) { const k = p.on(Z) ? 0 : -1; c.models.push({ name: p.name, px: px(p.wide, Z), level: k, levels: p.lv, here: k >= 0 }); if (k >= 0) { c.draws++; c.tris += now(p, Z); } } return c; },
  };
}
const FORM_PX = (name, i) => { const s = FORMS.stats(name); return s.px ? (Array.isArray(s.px) ? s.px[i] : s.px) : 0; };
