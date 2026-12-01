// One city (chapter 2): a made-up city in Vienna's rough shape, drawn, not map data: no streets, no addresses, no real
// people. North is -z, east +x; the radius-1 ball is the city's size (FACTS size_city). A river curves through from the
// north-west to the south-east with a narrower arm passing close to the centre, a small ring round the old centre and a
// wider horseshoe round the inner districts; the middle is dense, the wooded west and the river's eastern flats thin.
// A few thousand people stand at their homes (one Points: people, schools, workplaces and the city's light), with ties of
// three kinds (one LineSegments, all illustrative: cool, faint, dashed): household (people at one home), work or school
// (a person to a place), friends (mostly short, a few across the city), and a few long ones leaving the city for the rest
// of the world. One of the people is the thread's node (anchor `person`); the thread's tie comes down to them from the
// sky (the Earth's tie from far away, carried on). Seeded: the same every time.
// Arriving (the view far bigger than the city), the city is a single light; it opens from its middle as the zoom comes
// down to it (by S.zoom, so the way back out closes it again). Leaving for the person, the others thin out and the
// person's light shrinks back, so the person can grow out of it.
// Its own params: city_home, city_work, city_friends (each kind of tie on show, 0 to 1).
SETS.city = function (K) {
  const { THREE } = K, TAU = Math.PI * 2, L = ZB.city.L;
  const set = K.newSet('city');
  const r = K.rng(1683);

  // ---- the plan (drawn): the outline, the river and its arm, the rings
  const SQ = 0.8;   // north to south the city is narrower than east to west
  const edge = th => 0.88 + 0.06 * Math.sin(2 * th + 0.6) + 0.04 * Math.sin(3 * th - 1.1) + 0.025 * Math.sin(5 * th + 2.0);
  const inside = (x, z) => Math.hypot(x, z / SQ) < edge(Math.atan2(z / SQ, x));
  const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1]))).getPoints(Math.max(24, pts.length * 12)).map(v => [v.x, v.z]);
  const RIVER = curve([[-0.46, -0.98], [-0.3, -0.64], [-0.1, -0.4], [0.16, -0.24], [0.44, -0.06], [0.7, 0.14], [1.02, 0.4]]);
  const ARM = curve([[-0.2, -0.5], [-0.12, -0.27], [0.0, -0.12], [0.14, -0.07], [0.32, 0.0], [0.6, 0.15]]);
  const RW = 0.034, AW = 0.012;   // their widths (exaggerated: drawn to be seen)
  // distance from (x, z) to a polyline
  const dPoly = (P, x, z) => {
    let best = 1e9;
    for (let i = 0; i + 1 < P.length; i++) {
      const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz;
      const u = l > 0 ? K.clamp(((x - ax) * dx + (z - az) * dz) / l, 0, 1) : 0, ex = ax + dx * u - x, ez = az + dz * u - z;
      const d = ex * ex + ez * ez; if (d < best) best = d;
    }
    return Math.sqrt(best);
  };
  // how many people live here, relative (0 outside, on the water)
  const dens = (x, z) => {
    if (!inside(x, z) || dPoly(RIVER, x, z) < RW * 0.9 || dPoly(ARM, x, z) < AW) return 0;
    let d = 0.2 + 1.0 * Math.exp(-(x * x + z * z) / 0.11) + 0.3 * Math.exp(-((x - 0.34) * (x - 0.34) + (z + 0.56) * (z + 0.56)) / 0.04);
    if (x < -0.5) d *= 0.3;                       // the woods in the west
    if (x > 0.5 && z > 0.12) d *= 0.35;           // the river's flats in the south-east
    return d;
  };
  // a point drawn from a density (rejection sampling, seeded)
  const sample = (f, top) => { for (let k = 0; k < 4000; k++) { const x = (r() * 2 - 1), z = (r() * 2 - 1) * SQ * 1.1; if (r() * top < f(x, z)) return [x, z]; } return [0, 0.3]; };

  // ---- the people: homes of one to five, children in the bigger ones
  const NPMAX = 3200, px = new Float32Array(NPMAX), pz = new Float32Array(NPMAX), home = new Int32Array(NPMAX), kid = new Uint8Array(NPMAX);
  let NP = 0, NH = 0;
  const HSIZE = [1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5];
  while (NP < NPMAX - 5) {
    const [hx, hz] = sample(dens, 1.4), m = HSIZE[Math.floor(r() * HSIZE.length)];
    for (let k = 0; k < m; k++, NP++) {
      px[NP] = hx + 0.0035 * K.gauss(r); pz[NP] = hz + 0.0035 * K.gauss(r); home[NP] = NH; kid[NP] = m >= 3 && k >= 2 ? 1 : 0;
    }
    NH++;
  }
  // the places: schools spread like homes, workplaces gathered towards the middle
  const NSC = 44, NWK = 150, NPL = NSC + NWK, qx = new Float32Array(NPL), qz = new Float32Array(NPL);
  for (let i = 0; i < NPL; i++) {
    const [x, z] = i < NSC ? sample(dens, 1.4) : sample((x, z) => dens(x, z) * (1 + 3 * Math.exp(-(x * x + z * z) / 0.03)), 5);
    qx[i] = x; qz[i] = z;
  }
  // the thread's person: someone at a home south-east of the old centre (any would do)
  let me = 0;
  { let best = 1e9; for (let i = 0; i < NP; i++) { const d = Math.hypot(px[i] - 0.22, pz[i] - 0.24); if (d < best && !kid[i]) { best = d; me = i; } } }
  const Y = 0.004;   // people stand just above the ground
  const me3 = [px[me], Y, pz[me]];

  // ---- the ties: [a point, b point, kind, lift]: kind 0 household, 1 work or school, 2 friend, 3 leaving, 4 the thread
  const T = [];
  // a grid over the people, for the near ones
  const G = 0.05, GN = 44, gc = v => Math.max(0, Math.min(GN - 1, Math.floor((v + 1.1) / G)));
  const gHead = new Int32Array(GN * GN).fill(-1), gNext = new Int32Array(NP);
  for (let i = 0; i < NP; i++) { const c = gc(px[i]) * GN + gc(pz[i]); gNext[i] = gHead[c]; gHead[c] = i; }
  const pairs = new Set(), pair = (a, b) => { const k = a < b ? a * 8192 + b : b * 8192 + a; if (a === b || pairs.has(k)) return false; pairs.add(k); return true; };
  const P3 = i => [px[i], Y, pz[i]], Q3 = j => [qx[j], Y, qz[j]];
  // household: each person to the one before at the same home
  for (let i = 1; i < NP; i++) if (home[i] === home[i - 1] && pair(i, i - 1)) T.push([P3(i - 1), P3(i), 0]);
  // work or school: children to one of the nearer schools, most adults to a workplace (nearer ones likelier)
  for (let i = 0; i < NP; i++) {
    let best = -1, sc = -1;
    if (kid[i]) { for (let j = 0; j < NSC; j++) { const s = (0.4 + r()) / (Math.hypot(qx[j] - px[i], qz[j] - pz[i]) + 0.03); if (s > sc) { sc = s; best = j; } } }
    else if (r() < 0.72 || i === me) { for (let k = 0; k < 7; k++) { const j = NSC + Math.floor(r() * NWK), s = (0.3 + r()) / (Math.hypot(qx[j] - px[i], qz[j] - pz[i]) + 0.12); if (s > sc) { sc = s; best = j; } } }
    if (best >= 0 && r() < 0.8) T.push([P3(i), Q3(best), 1]);
  }
  // friends: most close by, some across the city, a few far
  for (let i = 0; i < NP; i++) {
    const nf = 1 + Math.floor(r() * 2.2) + (i === me ? 3 : 0);
    for (let f = 0; f < nf; f++) {
      const u = r();
      let j = -1;
      if (u < 0.86) {   // near: someone in the cells round this one
        const cx = gc(px[i]) + Math.floor(r() * 5) - 2, cz = gc(pz[i]) + Math.floor(r() * 5) - 2;
        if (cx < 0 || cz < 0 || cx >= GN || cz >= GN) continue;
        let n = 0; for (let q = gHead[cx * GN + cz]; q >= 0; q = gNext[q]) n++;
        if (!n) continue;
        let pick = Math.floor(r() * n); for (j = gHead[cx * GN + cz]; pick > 0; pick--) j = gNext[j];
      } else if (u < 0.97) {   // across part of the city
        for (let k = 0; k < 24; k++) { const q = Math.floor(r() * NP); if (Math.hypot(px[q] - px[i], pz[q] - pz[i]) < 0.4) { j = q; break; } }
      } else j = Math.floor(r() * NP);   // anywhere
      if (j >= 0 && home[j] !== home[i] && pair(i, j)) T.push([P3(i), P3(j), 2]);
    }
  }
  // a few long ties leave the city for the rest of the world: up and away over its edge
  for (let k = 0; k < 26; k++) {
    const i = Math.floor(r() * NP), a = r() * TAU, lf = 1.3 + 0.5 * r();
    T.push([P3(i), [px[i] + Math.cos(a) * lf, 0.75 + 0.5 * r(), pz[i] + Math.sin(a) * lf * SQ], 3]);
  }
  // the thread: the Earth's tie from far away (it came from the south-west there), carried down to the person; drawn on its
  // own (below), with a ring round the person
  const TT = [[me3[0] - 1.25, 1.05, me3[2] + 1.05], me3, 4];

  // ---- the ties' geometry: arcs (lifted more the longer they are), the dash running on along each
  const segsOf = t => (t[2] === 0 ? 1 : t[2] >= 3 ? 14 : K.clamp(Math.ceil(K.v3.dist(t[0], t[1]) / 0.03), 2, 10));
  let NSEG = 0;
  for (const t of T) NSEG += segsOf(t);
  const NTS = segsOf(TT);
  const KCOL = [K.rgb('#a9cbe6'), K.rgb(ZCOL.illustrative), K.rgb('#9aa8f0'), K.rgb('#9aa8f0'), K.rgb(ZCOL.thread)];
  const KA = [0.4, 0.22, 0.3, 0.3, 0.95];
  const pt = (t, f, out) => {
    const [a, b, kd] = t, d = K.v3.dist(a, b);
    if (kd === 3) {   // leaving: rises steeply, then flies out level
      const e = 1 - (1 - f) * (1 - f);
      out[0] = a[0] + (b[0] - a[0]) * f; out[2] = a[2] + (b[2] - a[2]) * f; out[1] = a[1] + (b[1] - a[1]) * e;
      return out;
    }
    const h = kd === 4 ? 0.25 : 0.18 * Math.pow(d, 0.85);
    for (let c = 0; c < 3; c++) out[c] = a[c] + (b[c] - a[c]) * f;
    out[1] += h * 4 * f * (1 - f);
    return out;
  };
  // write ties into a lines geometry of n segments from segment o on (with aK, the kind, and aL, the dash's way along)
  const writeTies = (g, list, o) => {
    const LP = g.attributes.position.array, LC = g.attributes.aCol.array, LA = g.attributes.aA.array, aK = g.attributes.aK.array, aL = g.attributes.aL.array;
    const p = [0, 0, 0], q = [0, 0, 0];
    for (const t of list) {
      const m = segsOf(t), kd = t[2], c = KCOL[kd];
      let cum = 0;
      for (let s = 0; s < m; s++, o++) {
        pt(t, s / m, p); pt(t, (s + 1) / m, q);
        LP.set(p, 6 * o); LP.set(q, 6 * o + 3); LC.set(c, 6 * o); LC.set(c, 6 * o + 3);
        // leaving ties fade out along their way; the rest are even
        LA[2 * o] = KA[kd] * (kd === 3 ? 1 - s / m : 1); LA[2 * o + 1] = KA[kd] * (kd === 3 ? 1 - (s + 1) / m : 1);
        aK[2 * o] = aK[2 * o + 1] = kd;
        aL[2 * o] = cum; aL[2 * o + 1] = (cum += K.v3.dist(p, q));
      }
    }
    return o;
  };
  const tieGeo = n => { const g = K.linesGeo(n); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(2 * n), 1)); g.setAttribute('aL', new THREE.BufferAttribute(new Float32Array(2 * n), 1)); return g; };
  const lg = tieGeo(NSEG);
  writeTies(lg, T, 0);
  // the thread's tie, on its own (the thread's colour, blended normally so it reads over the bright crowd)
  const tg = tieGeo(NTS);
  writeTies(tg, [TT], 0);
  // uOpen: the radius the city has opened to (0 a light, 2 all); uThin: the others thinning out as you go to the person;
  // uShow: each kind on show (household, work or school, friends and the leaving ones)
  const uOpen = { value: 2 }, uOpenF = { value: 1 }, uThin = { value: 0 }, uShow = { value: new THREE.Vector4(1, 1, 1, 1) };
  const OPEN = 'float op = smoothstep(uOpen, uOpen - 0.14, length(position.xz));';
  const tieMat = zLinkMat(K, set, 'illustrative', {
    dashLen: 0.03, uniforms: { uOpen, uThin, uShow },
    head: 'attribute float aK; uniform float uOpen, uThin; uniform vec4 uShow;',
    vertex: `${OPEN}
  float sh = aK < 0.5 ? uShow.x : aK < 1.5 ? uShow.y : uShow.z;
  vA *= sh * op * (1.0 - uThin);`,
  });
  // (the thread's: shown whenever the city is)
  const threadMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.03, additive: false });
  const thread = new THREE.LineSegments(tg, threadMat);
  thread.renderOrder = 3;
  // two rings round the person on the ground, solid bands (a line is one pixel: lost in the crowd); faded by hand with
  // the city's opening and thinning (update)
  const ringMat = K.fade(set, new THREE.MeshBasicMaterial({ color: ZCOL.thread, side: THREE.DoubleSide, depthWrite: false }), 0.95);
  const rings = new THREE.Mesh(K.merge([new THREE.RingGeometry(0.024, 0.03, 40), new THREE.RingGeometry(0.04, 0.044, 40)]), ringMat);
  rings.rotation.x = -Math.PI / 2; rings.position.set(me3[0], Y, me3[2]);
  rings.renderOrder = 3;
  const meR = Math.hypot(me3[0], me3[2]);
  const ties = new THREE.LineSegments(lg, tieMat);

  // ---- the points: people, schools, workplaces, the city's light
  const NPT = NP + NPL + 1, pg = K.pointsGeo(NPT);
  const PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  const pK = new Float32Array(NPT), pH = new Float32Array(NPT);
  const cP = K.rgb('#cfe0ff'), cS = K.rgb('#8fe0c4'), cW = K.rgb('#b9a6ff'), cN = K.rgb(ZCOL.node), cL = K.rgb('#ffe9c4');
  for (let i = 0; i < NP; i++) {
    PP.set([px[i], Y, pz[i]], 3 * i); PC.set(i === me ? cN : cP, 3 * i);
    PS[i] = i === me ? 0.03 : 0.009 + 0.004 * r(); PA[i] = i === me ? 1 : 0.35 + 0.25 * r(); pH[i] = i === me ? 1 : 0;
  }
  for (let j = 0; j < NPL; j++) {
    const i = NP + j;
    PP.set([qx[j], Y * 2, qz[j]], 3 * i); PC.set(j < NSC ? cS : cW, 3 * i); PS[i] = j < NSC ? 0.03 : 0.024; PA[i] = 0.85; pK[i] = j < NSC ? 1 : 2;
  }
  PP.set([0, 0.03, 0], 3 * (NPT - 1)); PC.set(cL, 3 * (NPT - 1)); PS[NPT - 1] = 0.5; PA[NPT - 1] = 1; pK[NPT - 1] = 3;
  pg.setAttribute('aK', new THREE.BufferAttribute(pK, 1)); pg.setAttribute('aH', new THREE.BufferAttribute(pH, 1));
  // (no depth test: the city's light sits on the globe's surface at the hand-over, and the people stand on the ground)
  const ptMat = K.points(set, {
    uniforms: { uOpen, uOpenF, uThin }, head: 'attribute float aK, aH; uniform float uOpen, uOpenF, uThin;',
    vertex: `${OPEN}
  if (aK > 2.5) vA *= 1.0 - uOpenF;
  else vA *= op * (1.0 - uThin * (1.0 - aH));
  if (aH > 0.5) { gl_PointSize *= 1.0 + 0.2 * sin(uTime * 3.0); gl_PointSize = min(gl_PointSize, mix(160.0, 22.0, uThin)); }`,
  });
  ptMat.depthTest = false;
  const pts = new THREE.Points(pg, ptMat);
  pts.renderOrder = 2;

  // ---- the ground, the river and its arm (one mesh, blended, no depth written) and the plan's lines (outline, rings)
  const NE = 128, tris = [], tcol = [];
  const cG = K.rgb('#0d1a2e'), cR = K.rgb('#1f4a80');
  const bpt = th => { const e = edge(th); return [e * Math.cos(th), -0.002, e * SQ * Math.sin(th)]; };
  for (let i = 0; i < NE; i++) { tris.push([0, -0.002, 0], bpt((i + 1) / NE * TAU), bpt(i / NE * TAU)); tcol.push(cG, cG, cG); }
  const ribbon = (P, w) => {
    for (let i = 0; i + 1 < P.length; i++) {
      const side = k => { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l * w / 2, dx / l * w / 2]; };
      const s0 = side(i), s1 = side(i + 1), A = P[i], B = P[i + 1];
      const a0 = [A[0] + s0[0], 0, A[1] + s0[1]], a1 = [A[0] - s0[0], 0, A[1] - s0[1]], b0 = [B[0] + s1[0], 0, B[1] + s1[1]], b1 = [B[0] - s1[0], 0, B[1] - s1[1]];
      tris.push(a0, b0, a1, a1, b0, b1); for (let k = 0; k < 6; k++) tcol.push(cR);
    }
  };
  ribbon(RIVER, RW); ribbon(ARM, AW);
  const mg = new THREE.BufferGeometry(), MP = new Float32Array(tris.length * 3), MC = new Float32Array(tris.length * 3), MA = new Float32Array(tris.length);
  tris.forEach((p, i) => { MP.set(p, 3 * i); MC.set(tcol[i], 3 * i); MA[i] = tcol[i] === cG ? 0.7 : 0.8; });
  mg.setAttribute('position', new THREE.BufferAttribute(MP, 3)); mg.setAttribute('aCol', new THREE.BufferAttribute(MC, 3)); mg.setAttribute('aA', new THREE.BufferAttribute(MA, 1));
  const groundMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uOpen }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aCol; attribute float aA; uniform float uA, uOpen; varying vec3 vC; varying float vA;
void main() { ${OPEN} vC = aCol; vA = aA * uA * op; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: 'varying vec3 vC; varying float vA; void main() { if (vA < 0.004) discard; gl_FragColor = vec4(vC, vA); }',
  });
  set.mats.push(groundMat);
  const ground = new THREE.Mesh(mg, groundMat);
  ground.renderOrder = -1;
  // the plan's lines: the outline, a small ring round the old centre, a wider horseshoe open towards the river's arm
  const plan = [];
  const loop = (f, a0, a1, n) => { for (let i = 0; i < n; i++) plan.push(f(a0 + (a1 - a0) * i / n), f(a0 + (a1 - a0) * (i + 1) / n)); };
  loop(th => { const p = bpt(th); p[1] = 0.001; return p; }, 0, TAU, NE);
  loop(th => [0.085 * Math.cos(th) + 0.005, 0.001, 0.075 * Math.sin(th) + 0.01], 0, TAU, 40);
  loop(th => { const e = 0.27 + 0.02 * Math.sin(3 * th); return [e * Math.cos(th), 0.001, 0.92 * e * Math.sin(th) + 0.02]; }, -0.35, 4.36, 60);
  const plg = K.linesGeo(plan.length / 2), PLP = plg.attributes.position.array, PLC = plg.attributes.aCol.array, PLA = plg.attributes.aA.array, cPl = K.rgb('#5d7494');
  plan.forEach((p, i) => { PLP.set(p, 3 * i); PLC.set(cPl, 3 * i); PLA[i] = 0.45; });
  const planMat = K.lines(set, { uniforms: { uOpen }, head: 'uniform float uOpen;', vertex: `${OPEN} vA *= op;` });
  const planLines = new THREE.LineSegments(plg, planMat);
  // The city lies on the globe's surface at Vienna: tilted as the Earth's ground is there (by Vienna's latitude, the brief's
  // 48.21 N: the Earth's set turns Vienna's meridian to face the view's turn earth_face, read here too), north up and away.
  // (At the hand-overs the person and the Earth are specks while the city shows, so nothing else needs to meet this.)
  const VLAT = 48.21, D2R = Math.PI / 180, tilt = new THREE.Group();
  tilt.rotation.order = 'YXZ'; tilt.rotation.x = (90 - VLAT) * D2R;
  tilt.add(ground, planLines, ties, thread, rings, pts);
  set.group.add(tilt);

  // ---- anchors (in the set's frame: tilted and turned, rewritten in place) and labels
  const riverAt = RIVER[Math.floor(RIVER.length * 0.62)], river0 = [riverAt[0], 0.01, riverAt[1]];
  const person = [0, 0, 0], river = [0, 0, 0], _v = new THREE.Vector3();
  let face = NaN;
  const lay = f => {
    if (f === face) return;
    face = f; tilt.rotation.y = f * D2R; tilt.updateMatrix();
    for (const [o, p] of [[person, me3], [river, river0]]) { _v.set(p[0], p[1], p[2]).applyMatrix4(tilt.matrix); o[0] = _v.x; o[1] = _v.y; o[2] = _v.z; }
  };
  lay(0);
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  const rest = (S, a, b) => 1 - K.prog(Math.abs(zOf(S) - L), a, b);
  // counts for the panel, from the set at load
  const count = [0, 0, 0, 0, 0];
  for (const t of T) count[t[2]]++;

  return Object.assign(set, {
    params: { city_a: 1, city_in: 1, city_out: 0, city_home: 1, city_work: 1, city_friends: 1 },
    update(S) {
      lay(isFinite(S.earth_face) ? S.earth_face : 0);
      const z = zOf(S);
      // opening: a light while the view is more than about 40 times the city's size, open by the time it is twice
      const of = 1 - K.prog(z - L, 0.3, 1.6);
      uOpenF.value = of; uOpen.value = 0.02 + 2.1 * of * of;
      // going to the person: the others thin out
      uThin.value = K.prog(L - z, 0.15, 0.7);
      const sm = K.clamp((meR - uOpen.value) / -0.14, 0, 1);
      ringMat.opacity *= sm * sm * (3 - 2 * sm) * (1 - uThin.value);   // (after the kit's setAlpha: base times the fade)
      uShow.value.set(K.clamp(S.city_home, 0, 1), K.clamp(S.city_work, 0, 1), K.clamp(S.city_friends, 0, 1), 1);
    },
    anchors: { person, river },
    labels: [
      { text: ['One person', ''], at: 'person', cls: 'amb', alpha: S => rest(S, 0.15, 0.45) },
      { text: ['A river', ' (its rough line: drawn)'], at: 'river', cls: 'cyn', alpha: S => rest(S, 0.1, 0.3) * K.clamp(S.city_a, 0, 1) },
    ],
    // views at rest (the city is tilted towards +z: a low view looks down on it); hand-overs use the thread's
    cam: { default: [0, 8, 3.4, 0, 0, 0], person: [15, 14, 1.3, ...person], side: [-40, 4, 3.2, 0, 0, 0] },
    controls: [{ key: 'ties', label: 'Ties', options: [['all', 'All'], ['home', 'Home'], ['work', 'Work and school'], ['friends', 'Friends']] }],
    explore(c) {
      const k = c.ties || 'all';
      return { city_home: k === 'all' || k === 'home' ? 1 : 0, city_work: k === 'all' || k === 'work' ? 1 : 0, city_friends: k === 'all' || k === 'friends' ? 1 : 0 };
    },
    // numbers for the panel, counted from the set at load (all drawn)
    people: NP, homes: NH, schools: NSC, workplaces: NWK, ties: { household: count[0], work: count[1], friends: count[2], leaving: count[3] },
  });
};
