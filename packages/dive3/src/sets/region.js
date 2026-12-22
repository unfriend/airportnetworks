// All the way in 3, region: the land from Vienna out to 4,281 km (the Alps, the plain, the seas round Italy) and the Danube.
// One mesh whose index holds its levels one after another (src/models/earth-mesh.mjs): a draw range is a level, or a level
// without what lies inside 8 km, once the city's own ground is there. The light, the pictures and the words: EARTH, globe.js.
const REGION_CITY = { hand: 4.7, edge: 8000 };   // the Z the city's ground takes over the middle, and how far that reaches (m)
SETS.region = function (K) {
  const set = K.newSet('region'), L = ZL('size_region'), UNIT = ZF('size_region') / 2, STEP = [6.55, 6.0, 5.5, 5.0, 4.4, 3.0]; let land = null, river = null, R = null, puffs = [], thick = { value: 0 }, grow = { value: 1 };
  const cloudy = Z => Z < 5.35 && Z > 3.05;
  const level = Z => { const i = STEP.findIndex(z => Z > z); return i < 0 ? STEP.length : i; };
  // the level's part of the index: [from, how many]; levels made without their middle have none to leave out
  const part = Z => { const k = level(Z), r = R[k]; return [r.start, Z <= REGION_CITY.hand ? r.hole : r.count]; };
  const wide = Z => (Z < 6.35 ? 1 : 0), share = Z => Math.min(.75, .35 * Math.pow(10, 6.5 - Z) ** 2);
  return Object.assign(set, {
    L, Lkey: 'size_region', child: diveChild('region'), files: ['earth'], far: null, prime: [], labels: [],
    build() {
      const g = FORMS.geo('earth.land'), r = FORMS.geo('earth.river'); R = FORMS.anchor('earth.land'); land = EARTH.mesh(set, g, EARTH.ground(g), 'ground');
      river = EARTH.mesh(set, r, EARTH.ground(r, { uWide: { value: new THREE.Vector4() } }), 'river', 1);
      puffs = [0, 1, 2].map(k => { const c = FORMS.geo('earth.clouds' + k); return EARTH.mesh(set, c, EARTH.puff(c, { uThick: thick, uPuff: grow }), 'cloud', 10); }); set.prime.push(FORMS.tex('earth.puff')); return false;
    },
    drawn: Z => Z > Math.log10(2 * REGION_CITY.edge / DIVE.air),
    update(S) {
      const Z = S.dz, [a, n] = part(Z); EARTH.light(Z); land.geometry.setDrawRange(a, n);
      // the river: 330 m wide, never under 1.3 pixels; it comes out of the land between Z 6.3 and 5.8
      river.visible = Z < 6.35 && Z > 3; { const q = FORMS.anchor('earth.river'); river.geometry.setDrawRange(0, Z <= REGION_CITY.hand ? q.hole : q.count); } river.material.uniforms.uWide.value.set(165 / UNIT, .65 / (DIVE_PX * 3.859), .012, EARTH.at([[6.35, 0], [5.8, 1], [2, 1]], Z));
      // the clouds: thin from far off, whole by Z 4.9; they melt away when we are among them
      for (const p of puffs) p.visible = cloudy(Z); thick.value = Math.pow(10, Z) / 2 / 3.0e5; grow.value = EARTH.at([[3.6, 1], [3.05, .02]], Z);
    },
    load(Z) { const o = land ? D3.ops(land.material).f : 130; return [{ family: 'dry', share: share(Z), over: 1.1, ops: o, name: 'ground' }, { family: 'dry', share: Z < 6.35 && Z > 3 ? .01 : 0, over: 1, ops: o, name: 'river' }, { family: 'dry', share: cloudy(Z) ? .06 : 0, over: 1.2, ops: puffs[0] ? D3.ops(puffs[0].material).f : 100, name: 'cloud' }]; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!land || !set.drawn(Z)) return c; c.draws = 1; c.tris = part(Z)[1] / 3; if (Z < 6.35 && Z > 3) { c.draws++; c.tris += river.geometry.userData.tris; } if (cloudy(Z)) for (const p of puffs) { c.glass = .03; c.draws++; c.tris += p.geometry.userData.tris * p.geometry.userData.n; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains: (p, r = 0) => set.sdf(p) + r <= 1e-12,
    cover(Z, view = 1) { const F = dqRot(DIVE.Q.region, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * Math.pow(10, L - Z), 4.281e6 / UNIT * Math.pow(10, L - Z), view); },
  });
};
