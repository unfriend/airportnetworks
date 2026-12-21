// The region about Vienna (WP3; src/SPEC.md sections 2 to 5): the Alps ending at Vienna, the Danube, the Vienna basin,
// Lake Neusiedl, Bratislava's light. Its frame is the content frame (DIVE_REF): +y up at Vienna (GEO.ref), +x east, -z
// north, one unit half of size_region; the ground (a sphere of the Earth's true radius) touches y = DGEO.gy at GEO.ref.
// Its child, the city, has its origin DGEO.cityGy city units under GEO.ref's ground, its axes these (globe.js, DGEO).
// What it draws (focus-relative, float32, depth never written, in this order):
//   the ground   a polar grid about Vienna (64 a ring, each ring 1.1 times the last, from 100 m to 2,500 km), the globe's
//                ground shader (dgeoGroundMat): the same colours as the globe's, finer; the rings outside the view are not
//                drawn (draw range). From Z 5.95 in (DGEO.swap), when it takes over from the globe's. Lakes (Neusiedl,
//                Balaton) come from geodata's patch, in the shader. It writes depth, pushed back (DGEO_OFFSET): whatever
//                a deeper level lays at the same height draws over it.
//   the river    the Danube from its source to Galati (Natural Earth) as a band on the ground: its lit floodplain
//                (DGEO.riverGlow, illustrative) and its water, each drawn at least 1.5 px wide with its light spread
//                over it, so it is there, faint, from the first frame and never pops
//   the lights   the globe's lights within 2,500 km (the same discs, the same shader), from the same swap; Vienna's own
//                glow hands over to the city's lights (DGEO.vieFade)

SETS.region = function (K) {
  const { THREE } = K, set = K.newSet('region'), Lkey = DIVE_LKEY.region, L = ZL(Lkey), unitKm = ZF('size_region') / 2000;
  const Lc = ZL(DIVE_LKEY.city), rcc = Math.pow(10, Lc - L);
  const child = { at: [0, DGEO.gy - DGEO.cityGy * rcc, 0], q: [0, 0, 0, 1] };
  const Re = dgeoRe(), Rk = ZF('size_earth') / 2000;
  // the ground's rings: 100 m to 2,500 km about Vienna, as angles
  const TH = [];
  for (let t = 0.1 / Rk; t < 2500 / Rk; t *= 1.103) TH.push(t);
  const MAXTH = TH[TH.length - 1];
  const S = {};
  const st = Z => {
    const on = Z < DGEO.swap;
    return { ground: on, lights: on, river: true };
  };
  // whether the city's ground covers the whole of the view's reach (its ground then draws nothing: the cap is left out)
  const holed = Z => { const cy = DIVE.sets && DIVE.sets.city; return !!(cy && cy.groundOn && cy.groundOn(Z) && DIVE.lim * Math.pow(10, Z) / 2 < 0.7 * DGR.cityHalf); };
  // the ground's east and north at a direction (region units, unit vectors)
  const axes = d => {
    const nx = Math.hypot(d[0], d[2]) || 1, e = [d[2] / nx, 0, -d[0] / nx], n = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
    return { e: dgeoLocal(e), n: dgeoLocal(n) };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'city', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      S.off = Math.hypot(F[0], F[2]) / Re;   // the focus's angle from GEO.ref (its ground is at GEO.ref's height to 1 m)
      if (!S.ground) {
        S.grid = dgeoGrid(THREE, TH, 64, dgeoRegion, F);
        S.gm = dgeoGroundMat(K, set, unitKm);
        S.ground = new THREE.Mesh(S.grid.geo, S.gm);
        S.ground.renderOrder = 13; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      // the Danube: a band on the ground, its centre line and its sideways direction (flat on the ground) at each point
      const DA = GEO.danube, m = DA.length / 2, C = [], U = [];
      for (let i = 0; i < m; i++) { const d = geoUnit(DA[2 * i], DA[2 * i + 1]); C.push(dgeoRegion(d)); U.push(dgeoLocal(d)); }
      // (each point lifted by its longer segment's sag under the sphere, so the straight band never dips under the ground)
      const seg = i => (i < 0 || i + 1 >= m ? 0 : Math.hypot(C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1], C[i + 1][2] - C[i][2]));
      for (let i = 0; i < m; i++) { const l = Math.max(seg(i - 1), seg(i)), h = l * l / (8 * Re) + 0.5e-3 / unitKm; for (let j = 0; j < 3; j++) C[i][j] += U[i][j] * h; }
      const P = new Float32Array(m * 6), SD = new Float32Array(m * 6), SG = new Float32Array(m * 2), idx = [];
      for (let i = 0; i < m; i++) {
        const a = C[Math.max(0, i - 1)], b = C[Math.min(m - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], u = U[i];
        let sd = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
        const l = Math.hypot(...sd) || 1; sd = sd.map(x => x / l);
        for (let k = 0; k < 2; k++) {
          const v = 2 * i + k;
          for (let j = 0; j < 3; j++) { P[3 * v + j] = C[i][j] - F[j]; SD[3 * v + j] = sd[j]; }
          SG[v] = k ? 1 : -1;
        }
        if (i + 1 < m) idx.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2);
      }
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.BufferAttribute(P, 3));
      rg.setAttribute('aSide', new THREE.BufferAttribute(SD, 3));
      rg.setAttribute('aS', new THREE.BufferAttribute(SG, 1));
      rg.setIndex(idx); rg.computeBoundingSphere();
      S.rm = new THREE.ShaderMaterial({
        uniforms: { uHalf: { value: 0.01 }, uA: { value: 1 }, uCore: { value: 0.1 }, uCoreA: { value: 0 } },
        vertexShader: `attribute vec3 aSide; attribute float aS; uniform float uHalf; varying float vX;
void main() { vX = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + aSide * aS * uHalf, 1.0); }`,
        fragmentShader: `uniform float uA, uCore, uCoreA; varying float vX;
void main() { float x = abs(vX), glow = (1.0 - smoothstep(0.25, 1.0, x)) * uA, core = (1.0 - smoothstep(0.8 * uCore, uCore, x)) * uCoreA;
  // (a ribbon of the dusk sky: water mirrors it and is the brightest natural thing on the ground, the review of the look)
  gl_FragColor = vec4(mix(vec3(0.42, 0.50, 0.74), vec3(0.98, 0.66, 0.46), 0.30) * glow * 0.85 * (0.75 + 0.25 * (1.0 - x)) + vec3(0.20, 0.26, 0.40) * core, 1.0); }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      diveClip(S.rm);
      set.mats.push(S.rm);
      S.river = new THREE.Mesh(rg, S.rm); S.river.renderOrder = 13.5; S.river.frustumCulled = false;
      // the lights within the grid
      const list = dgeoLights().filter(o => o.th < MAXTH);
      S.LG = dgeoLightGeo(THREE, list, dgeoRegion, axes, unitKm, F);
      S.lm = dgeoLightMat(K, set, unitKm, false);
      S.lights = new THREE.Mesh(S.LG.geo, S.lm); S.lights.renderOrder = 14; S.lights.frustumCulled = false;
      set.group.add(S.river, S.lights);
      S.ground.visible = S.river.visible = S.lights.visible = false;
      set.prime = [S.grid.geo, rg, S.LG.geo];
      return false;
    },
    update(P) {
      const Z = P.dz, s = Math.pow(10, L - Z), w = st(Z);
      if (!S.lights) return;
      const pxkm = divePxu(s) / unitKm;
      S.ground.visible = w.ground; S.lights.visible = w.lights; S.river.visible = w.river;
      // (no fill under the city's ground, which covers the middle of the cap opaquely while it draws; and no draw at all
      // once the whole of the view's reach on the ground, DIVE.lim as the grid's own count, lies in that hole: the draw
      // the city's earlier blocks take, the review of the look)
      const cy = DIVE.sets && DIVE.sets.city, hu = S.gm.uniforms.uHole.value;
      if (cy && cy.groundOn && cy.groundOn(Z) && DGR.U) {
        hu.set(DGR.U.uSpot.value.x, DGR.U.uSpot.value.y, 0.8 * DGR.cityHalf);
        if (holed(Z)) S.ground.visible = false;
      } else hu.z = 0;
      S.gm.uniforms.uPxKm.value = S.lm.uniforms.uPxKm.value = pxkm;
      S.grid.geo.setDrawRange(0, dgeoGridCount(S.grid, s, Re, S.off));
      S.LG.geo.setDrawRange(0, 6 * dgeoLightCount(S.LG, s, Re, S.off));
      // Vienna's glow gives way to the city's own lights
      S.lm.uniforms.uVie.value = 1 - diveTier(Math.pow(10, Lc - Z), DGEO.vieFade[0], null);
      // the river: drawn at least 1.5 px wide (half: 0.75 px), its light spread over that width
      const G = DGEO.riverGlow, Hd = Math.max(G, 0.75 / pxkm), r = DGEO.riverHalf;
      S.rm.uniforms.uHalf.value = Hd / unitKm;
      // (once the water itself is wider than 1.5 px the lit band gives way to it, over about 0.3 decades)
      const wpx = 2 * r * pxkm, cw = Math.min(1, Math.max(0, wpx - 0.5)), gw = 1 - Math.min(1, Math.max(0, (wpx - 1.5) / 1.5));
      // (the ribbon gives way to the city's painted Danube before the region stops drawing, ZL(region) - DIVE_TIER.max:
      // brighter since the review of the look, it showed as a step at Z 3.6, picture test I)
      const gone = L - DIVE_TIER.max, rf = Math.min(1, Math.max(0, (Z - gone - 0.02) / 0.3)), rff = rf * rf * (3 - 2 * rf);
      S.rm.uniforms.uA.value = G / Hd * gw * rff;
      const rc = Math.max(r, 0.5 / pxkm);   // (the water at least 1 px wide, its light spread: no dashes)
      S.rm.uniforms.uCore.value = rc / Hd;
      S.rm.uniforms.uCoreA.value = cw * r / rc * rff;
    },
    // the ground fills the view and the core once it draws (the tilt never reaches the horizon: 55 degrees at most)
    cover(Z) { return st(Z).ground ? 1 : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), s = Math.pow(10, L - Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('region')) || !S.lights) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 1, tris = S.river.geometry.index.count / 3;
      if (w.ground) { const h = holed(Z); draws += h ? 1 : 2; tris += (h ? 0 : dgeoGridCount(S.grid, s, Re, S.off) / 3) + 2 * dgeoLightCount(S.LG, s, Re, S.off); }
      return { draws, tris: Math.round(tris), points: 0, segs: 0 };
    },
  });
  return set;
};
