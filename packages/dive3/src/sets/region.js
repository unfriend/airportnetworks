// All the way in 3, region: the land from Vienna out to 4,281 km (the Alps, the plain, the seas round Italy), the Danube, the
// lamps of the towns and the evening's small clouds. Its levels are parts of one index over one list of corners
// (src/models/earth-mesh.mjs): a draw range is a level whole, or a level without what lies inside 3.3 km, once the city's own
// ground is there. The light, the pictures and the words: EARTH, globe.js.
// The city's ground comes in over the middle from Z `from` on, `slow` decades long, while the town is a speck; from `hand` less `slow` the land gives up the middle inside `edge` (m) but for a ring of it down
// to `under`: over that ring the city's painted ground thins out to nothing (city.js), so what shows at its rim is this one picture, in this one light
const REGION_CITY = { from: 5.7, hand: 4.9, slow: .1, edge: 8000, under: 3300, fade: [3700, 5500] };
SETS.region = function (K) {
  const set = K.newSet('region'), L = ZL('size_region'), UNIT = ZF('size_region') / 2, STEP = [6.55, 6.0, 5.5, 5.0, 4.4, 3.0];
  // by Z: how much of the river, of the clouds, how bright the lamps (past the line where the sun is down)
  const RIVER = [[6.35, 0], [5.8, 1]], CLOUD = [[5.45, 0], [5.0, 1], [4.35, 1], [3.98, 0]], LAMP = [[6.75, 0], [6.35, 1], [5.6, .7], [5.0, .4]], SHEET = [[6.36, 0], [5.95, 1], [3.3, 1], [2.8, 0]], CLOSED = [[6.3, -.14], [5.6, .06], [4.4, .08], [3.8, 0]], GAP = [[5.7, 95], [4.9, 72], [4.35, 58], [4.15, 40], [3.95, 18], [3.65, 3]];   // (SHEET: how much of the evening's broken cloud is there, CLOSED: how closed it is, GAP: the gap in it over Vienna, km: once we are through it, it closes overhead)
  const GONE = REGION_CITY.hand - REGION_CITY.slow; let sheet = null, land = null, river = null, R = null, puffs = null, lamps = null, ring = null, runs = null; const LV = [];   // (LV: the ground's levels, one list of corners, each its own part of the index: 1.3 MB of it in one frame would be felt)
  const here = { river: Z => Z < 6.35 && Z > 2.2, puffs: Z => Z < 5.45 && Z > 3.98, lamps: Z => Z < 6.75 && Z > 4.66, sheet: Z => Z < 6.36 && Z > 2.8, ring: Z => Z <= GONE && Z > 1.65 };   // (the ring until the air has taken the hills behind it, or a clear strip stands between them and the town)
  const level = Z => { const i = STEP.findIndex(z => Z > z); return i < 0 ? STEP.length : i; };
  // the level's part of the index: [from, how many]; the two finest are made without their middle and are only drawn once it is the city's
  const part = Z => { const r = R[level(Z)]; return [r.start, Z <= GONE ? r.hole : r.count]; };
  const share = Z => Math.min(.75, .35 * Math.pow(10, 6.5 - Z) ** 2), run = Z => (Z <= GONE ? runs.out : runs.all);
  return Object.assign(set, {
    L, Lkey: 'size_region', child: diveChild('region'), files: ['earth'], far: null, prime: [], labels: [],
    *build() {
      const G = {}; for (const k of ['land', 'river', 'clouds', 'lamps']) { G[k] = FORMS.geo('earth.' + k); yield; } const { land: g, river: r, clouds: c, lamps: s } = G; R = FORMS.anchor('earth.land'); LV.length = 0; land = [];
      for (const q of R) { const l = new THREE.BufferGeometry(); l.name = g.name + ' ' + LV.length; for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new THREE.BufferAttribute(g.index.array.subarray(q.start, q.start + q.count), 1)); l.boundingSphere = g.boundingSphere; l.boundingBox = g.boundingBox; l.userData = Object.assign({}, g.userData, { tris: q.count / 3 }); LV.push(l); set.prime.push(l); }
      yield; for (const near of [false, true]) { land.push(EARTH.mesh(set, LV[LV.length - 1], EARTH.ground(g, null, near), 'ground')); yield; }
      // (which of these triangles lie farther out than the ring's inner edge, and no farther than `to`)
      const outer = function* (g, I, to = 1e9) { const A = g.attributes.position, P = A.array, w = A.itemSize, b = g.userData.box, k = REGION_CITY.under / UNIT, at = (i, c) => b[0][c] + b[1][c] * P[w * i + c] / (A.normalized ? 65535 : 1), far = [], near = []; for (let t = 0; t < I.length; t += 3) { if (t % 768 === 765) yield; const r = Math.hypot(at(I[t], 0), at(I[t], 2)); if (r < to / UNIT) (r > k ? far : near).push(I[t], I[t + 1], I[t + 2]); } return [far, near]; };
      { const q = R[level(REGION_CITY.hand - .01)], [far] = yield* outer(g, g.index.array.subarray(q.start, q.start + q.count), 9500), l = new THREE.BufferGeometry(); l.name = g.name + ' ring'; for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new THREE.BufferAttribute(Uint32Array.from(far), 1)); l.boundingSphere = g.boundingSphere; l.boundingBox = g.boundingBox; l.userData = Object.assign({}, g.userData, { tris: far.length / 3 }); yield;
        ring = EARTH.mesh(set, l, EARTH.ground(l, null, true), 'ground', 1); ring.material.polygonOffset = true; yield; }   // (a little of it under the land's own edge too, whose levels meet it with slits. Real hills, and the city's smoother ground must not cut through them: so it stands 250 m of depth farther off than it is)
      { const [far, near] = yield* outer(r, r.index.array); r.setIndex(new THREE.BufferAttribute(new r.index.array.constructor(far.concat(near)), 1)); runs = { out: far.length, all: far.length + near.length }; }
      { const b = FORMS.anchor('earth.river'), t = FORMS.tex('earth.strip.r'); t.anisotropy = 8; river = EARTH.mesh(set, r, EARTH.river(r, { uWide: { value: new THREE.Vector4() }, uBand: { value: new THREE.Vector4(b.half, b.tall, b.tell, 0) }, uLift: { value: 1 }, uWind: { value: UNIT / 5200 } }), 'river', 2); }
      yield; const p = new THREE.BufferGeometry(); for (const k in s.attributes) p.setAttribute(k, s.attributes[k]); p.userData = s.userData; p.boundingSphere = s.boundingSphere;
      lamps = EARTH.mesh(set, p, EARTH.lamps(p, { uOn: { value: new THREE.Vector4(6371000 / UNIT, 0, 0, 0) }, uDot: { value: new THREE.Vector4() } }), 'lamps', 9, true);
      yield; puffs = EARTH.mesh(set, c, EARTH.puff(c, { uPuff: { value: new THREE.Vector4() } }), 'cloud', 10); yield; const h = FORMS.geo('earth.sheet'); sheet = EARTH.mesh(set, h, EARTH.sheet(h, { uSheet: { value: new THREE.Vector4(0, 0, UNIT / 1000, 0) } }), 'sheet', 11);
    },
    drawn: Z => Z > Math.log10(2 * REGION_CITY.edge / DIVE.air),
    update(S) {
      const Z = S.dz, r = R[level(Z)], px = 1 / (DIVE_PX * 3.859), u = Math.pow(10, Z) / 2; EARTH.light(Z); { const l = LV[level(Z)]; l.setDrawRange(0, Z <= GONE ? r.hole : r.count); land[0].geometry = land[1].geometry = l; } land[0].visible = Z >= EARTH.TILE; land[1].visible = Z < EARTH.TILE; ring.visible = here.ring(Z); { const m = land[1].material, w = ring.material.polygonOffsetUnits = Math.min(7e4 * 250 / u, 19 * u); m.polygonOffset = Z <= REGION_CITY.from && (Z > GONE || Z < 2.9); m.polygonOffsetUnits = Z > GONE ? w : w + 900; }   // (so does all the land while the city's ground comes in over it. Under Z 3.3 those 250 m are measured at the ring's inner edge: the first number, right near by, there pushed the land from 5 km on past the far end of the depth, and a pale strip stood where it was. Under Z 2.9 all of it is past the far sphere and drawn pulled in, where the middle of a wide flat triangle of the plain, 60 km off, comes nearer than the ring at 7 km and hides it, though the air has dissolved it: so there the land stands behind the ring)
      // the river: it comes out of the land between Z 6.3 and 5.8
      if ((river.visible = here.river(Z))) { river.geometry.setDrawRange(0, run(Z)); river.material.uniforms.uWide.value.set(1 / UNIT, px, .02, EARTH.at(RIVER, Z)); river.material.uniforms.uLift.value = Z > STEP[2] ? 1 : 0; }
      // the clouds: from thin air by Z 5; they melt away when we are among them. (their size, how much, the haze a unit, a pixel)
      if ((puffs.visible = here.puffs(Z))) puffs.material.uniforms.uPuff.value.set(1.35 * FORMS.anchor('earth.clouds').size, EARTH.at(CLOUD, Z), UNIT / 1.7e5, px);
      if ((sheet.visible = here.sheet(Z))) { const v = sheet.material.uniforms.uSheet.value; v.x = EARTH.at(SHEET, Z); v.y = EARTH.at(CLOSED, Z); v.w = 1 / EARTH.at(GAP, Z) ** 2; }
      // the lamps of the towns: as wide as a town's middle, never under a pixel and a half
      if ((lamps.visible = here.lamps(Z))) { const m = lamps.material.uniforms; m.uOn.value.w = EARTH.at(LAMP, Z); m.uDot.value.set(Math.max(2.4 * px * 3.859, 210 / u), 2.4, 4.5, .8); }
    },
    load(Z) { const f = m => D3.ops(m.material).f; return !land ? [{ family: 'dry', share: share(Z), over: 1.1, ops: 130, name: 'ground' }] : [{ family: 'dry', share: share(Z), over: 1.1, ops: f(land[Z < EARTH.TILE ? 1 : 0]), name: 'ground' }, { family: 'dry', share: here.river(Z) ? .012 : 0, over: 1, ops: f(river), name: 'river' }, { family: 'dry', share: here.puffs(Z) ? .05 : 0, over: 4, ops: f(puffs), name: 'cloud' }, { family: 'dry', share: here.sheet(Z) ? .5 * Math.min(1, share(Z) + .1) : 0, over: 1, ops: f(sheet), name: 'sheet' }, { family: 'lamp', share: here.lamps(Z) ? .02 : 0, over: 1, ops: f(lamps), name: 'lamps' }]; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!land || !set.drawn(Z)) return c; c.draws = 1; c.tris = part(Z)[1] / 3; if (here.ring(Z)) { c.draws++; c.tris += ring.geometry.userData.tris; } if (here.river(Z)) { c.draws++; c.tris += run(Z) / 3; } if (here.sheet(Z)) { c.glass = .3; c.draws++; c.tris += sheet.geometry.userData.tris; } if (here.puffs(Z)) { c.glass = Math.max(c.glass, .05); c.draws++; c.tris += puffs.geometry.userData.tris; } if (here.lamps(Z)) { c.draws++; c.points = lamps.geometry.attributes.position.count; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains: (p, r = 0) => set.sdf(p) + r <= 1e-12,
    cover(Z, view = 1) { const F = dqRot(DIVE.Q.region, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * Math.pow(10, L - Z), 4.281e6 / UNIT * Math.pow(10, L - Z), view); },
  });
};
