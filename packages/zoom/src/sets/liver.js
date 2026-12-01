// The liver (chapter 4; src/SPEC.md; notes in sets/liver.md). micro's liver model (ORGAN3D, pasted unchanged: the same
// mesh the person set grows to this stop's size, so the hand-over meets) whose surface, as you come close, shows the
// honeycomb of lobules: hexagons a lobule across (FACTS size_lobule), drawn by its shader (no million objects), each with
// its central vein and the portal triads at its corners; one lobule lit (the thread's node, anchor `lobule`); the vessels
// that enter it (portal vein, hepatic artery, bile duct with the gallbladder's duct, hepatic veins into the vena cava);
// a lens that shows the honeycomb magnified at rest (the true lobules are a few pixels there: it says how much larger);
// and, see-through, the vessel trees inside (the liver's network: branches to the lobules, one of them to ours). All of
// it DRAWN after textbook anatomy, not data. Draws at most 4: the liver, the vessels, the trees, the lobules' points.
// Params besides the zoom's: liver_lens (0..1, the magnified honeycomb at rest), liver_inside (0..1, see-through: the
// vessel trees inside).

// the lobule as both stops draw it (tissue units, where a lobule is the stop's ball, FACTS size_lobule across): its
// corners' radius (flat-topped hexagon, corners on +-x in the xz plane, the central vein along y) and half its height
const ZLOB = { R: 0.95, H: 0.22 };
// GLSL: a hexagonal lattice (pointy along the second axis), spacing 1: hexAt(uv) gives the point in its hexagon (xy) and
// the hexagon's id (zw; (0, 0) is the hexagon centred on the origin); hexD its distance from the centre (0.5 at an edge)
const ZLV_HEX = `
const vec2 HS = vec2(1.0, 1.7320508);
vec4 hexAt(vec2 uv) {
  vec4 hc = floor(vec4(uv, uv - vec2(0.5, 1.0)) / HS.xyxy) + 0.5;
  vec4 h = vec4(uv - hc.xy * HS, uv - (hc.zw + 0.5) * HS);
  return dot(h.xy, h.xy) < dot(h.zw, h.zw) ? vec4(h.xy, hc.xy) : vec4(h.zw, hc.zw + 0.5);
}
float hexD(vec2 p) { p = abs(p); return max(dot(p, HS * 0.5), p.x); }
`;

SETS.liver = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('liver');
  const L = ZB.liver.L, rT = Math.pow(10, ZB.tissue.L - L);   // the tissue stop's radius in this one's units (a lobule)
  const hexR = ZLOB.R * rT, hexK = 0.57735 / hexR;           // a lobule's corner radius here; the lattice's scale
  const O = ZUSE_MICRO_ORGANS();
  O.build(['liver'], 1e9);   // (the story's load has built it: SETS.liver.prep)
  const g = O.geo('liver'), P = g.pos, N = g.nrm, C = g.col, nv = P.length / 3;

  // ------------------------------------------------------------------ places on the model --
  // (the model is centred and fits the unit ball: micro's surface nets; places are found on it, not typed in)
  const vtx = v => [P[3 * v], P[3 * v + 1], P[3 * v + 2]];
  const best = (ok, score) => { let b = -1, bs = -Infinity; for (let v = 0; v < nv; v++) { if (!ok(v)) continue; const s = score(v); if (s > bs) { bs = s; b = v; } } return b; };
  // the gallbladder: the green part of micro's model (its colour), else a guess under the front
  let gb = [-0.1, -0.45, 0.4], ng = 0;
  { const s = [0, 0, 0]; for (let v = 0; v < nv; v++) if (C[3 * v + 1] > C[3 * v] * 1.05) { ng++; for (let c = 0; c < 3; c++) s[c] += P[3 * v + c]; } if (ng) gb = s.map(x => x / ng); }
  // the lobule we take: on the front of the right lobe's dome, where the surface faces up and towards you (up still
  // the most: the honeycomb there is drawn in the plane across the tissue's vein axis, y)
  let x0 = Infinity, x1 = -Infinity;
  for (let v = 0; v < nv; v++) { x0 = Math.min(x0, P[3 * v]); x1 = Math.max(x1, P[3 * v]); }
  const iL = best(v => N[3 * v + 1] > N[3 * v + 2] + 0.08 && N[3 * v + 1] > Math.abs(N[3 * v]) + 0.2,
    v => -Math.abs(N[3 * v + 1] - 0.76) - Math.abs(N[3 * v + 2] - 0.62) - 0.6 * Math.abs(P[3 * v] - ((x0 + x1) / 2 - 0.2)));
  const SP = vtx(iL);
  // the lobule's anchor: under the surface, so the whole lobule (whose top is level, the surface here sloping) lies
  // inside the liver until its surface dissolves
  const lobule = [SP[0], SP[1] - (ZLOB.H + 0.75) * rT, SP[2]];
  // the porta hepatis (underside, behind the gallbladder) and the vena cava's groove (the back, high up)
  const iH = best(v => N[3 * v + 1] < -0.45, v => -Math.hypot(P[3 * v] - (gb[0] + 0.28), P[3 * v + 2] - (gb[2] - 0.38)));
  const H = vtx(iH);
  const iC = best(v => N[3 * v + 2] < -0.5, v => -Math.hypot(P[3 * v] - (H[0] - 0.05), P[3 * v + 1] - 0.18));
  const IV = vtx(iC);

  // ------------------------------------------------------------------ the liver and its honeycomb --
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(P, 3)); lg.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  lg.setAttribute('aCol', new THREE.BufferAttribute(C, 3)); lg.setIndex(new THREE.BufferAttribute(g.idx, 1));
  const LENS_R = 0.17, MAG = LENS_R / (2.4 * hexR);   // the lens: its radius here, how much larger it draws the lobules
  const cNode = new THREE.Color(...K.rgb(ZCOL.node)), cThr = new THREE.Color(...K.rgb(ZCOL.thread));
  const livMat = K.solid(new THREE.ShaderMaterial({
    extensions: { derivatives: true },
    uniforms: { uA: set.uA, uSkin: { value: 1 }, uLens: { value: 0 }, uLit: { value: 1 }, uHO: { value: new THREE.Vector2(SP[0], SP[2]) },
      uK: { value: hexK }, uMag: { value: MAG }, uLR: { value: LENS_R }, uNode: { value: cNode }, uThr: { value: cThr } },
    vertexShader: `attribute vec3 aCol; varying vec3 vC, vN, vV, vP, vO;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vC = aCol; vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = position; vO = normal; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uA, uSkin, uLens, uLit, uK, uMag, uLR; uniform vec2 uHO; uniform vec3 uNode, uThr;
varying vec3 vC, vN, vV, vP, vO;
${ZLV_HEX}
float hsh(vec2 i) { return fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.55); }
// the honeycomb over col: hx the lattice's point, fw a pixel in lattice units, k its strength; lit: the thread's lobule
vec3 comb(vec3 col, vec4 hx, float fw, float k, float lit, float df) {
  float vis = (1.0 - smoothstep(0.1, 0.35, fw)) * k, hd = hexD(hx.xy), w = max(0.025, 0.6 * fw);
  float e = smoothstep(0.5 - w - fw, 0.5 - w + 0.5 * fw, hd);
  float cv = 1.0 - smoothstep(0.045, 0.06 + fw, length(hx.xy));
  vec2 p = abs(hx.xy);
  float tr = 1.0 - smoothstep(0.05, 0.065 + fw, min(length(p - vec2(0.0, 0.57735)), length(p - vec2(0.5, 0.288675))));
  col *= 1.0 + 0.16 * (hsh(hx.zw) - 0.5) * vis;
  col = mix(col, vec3(0.9, 0.74, 0.64) * (0.45 + 0.55 * df), e * 0.55 * vis);   // the septa between lobules
  col = mix(col, vec3(0.2, 0.05, 0.1), cv * 0.85 * vis);                          // the central vein
  col = mix(col, vec3(0.32, 0.26, 0.55), tr * 0.75 * vis);                        // a portal triad at each corner
  return col + uNode * lit * uLit * (0.28 + 0.9 * e * max(vis, 0.4 * k));
}
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y, fr = pow(1.0 - max(dot(n, v), 0.0), 2.4), sp = pow(max(dot(reflect(-l, n), v), 0.0), 28.0);
  vec3 col = vC * (0.26 + 0.24 * hemi + 0.72 * df) + mix(vC, vec3(1.0), 0.6) * fr * 0.3 + vec3(sp * 0.22);
  // the honeycomb on the face's main plane (the top's lattice centred on our lobule); a pixel's size in lattice units
  // fades it in only where a lobule is several pixels across (and at the seams where the plane changes)
  vec3 an = abs(vO);
  bool top = an.y >= an.x && an.y >= an.z;
  vec2 pl = top ? vP.xz - uHO : (an.x >= an.z ? vP.zy : vP.xy);
  vec2 uv = pl.yx * uK;
  float fw = length(fwidth(uv));
  vec4 hx = hexAt(uv);
  bool up = top && vO.y > 0.0;   // (the lit lobule and the lens: on the upper surface only, not the one under it)
  float lit = up && dot(hx.zw, hx.zw) < 0.01 ? 1.0 : 0.0;
  vec3 base = col;
  col = comb(base, hx, fw, 1.0, lit, df);
  // the lens: the same lobules drawn larger round ours, with a ring
  float dl = up ? length(pl) / uLR : 9.0, lk = uLens * (1.0 - smoothstep(0.96, 1.0, dl));
  if (lk > 0.003) {
    vec4 h2 = hexAt(uv / uMag);
    float l2 = dot(h2.zw, h2.zw) < 0.01 ? 1.0 : 0.0;
    col = mix(col, comb(base * 1.08, h2, fw / uMag, 1.0, l2, df), lk);
  }
  col = mix(col, uThr, uLens * smoothstep(0.93, 0.965, dl) * (1.0 - smoothstep(0.975, 1.0, dl)) * 0.85);
  // see-through (the trees inside): only a cool rim stays
  float a = mix(0.3 * fr * fr, 1.0, uSkin) * uA;
  if (a < 0.006) discard;
  gl_FragColor = vec4(mix(vec3(0.55, 0.72, 1.0) * (0.4 + 0.8 * fr), col, uSkin), a);
}`,
  }), 'uSkin');
  set.mats.push(livMat);
  const liver = new THREE.Mesh(lg, livMat);
  set.group.add(liver);

  // ------------------------------------------------------------------ the vessels that enter it (drawn) --
  // radii here in liver units (the stop's ball is FACTS size_liver across): a drawn proportion, not a measurement
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const neck = add(gb, [0.08, 0.1, -0.1]), bileJ = add(H, [-0.03, -0.2, 0.08]);
  const VES = [
    // [name, colour, radius, points]
    ['portal', '#6c63c4', 0.06, [add(H, [0.16, -0.5, -0.12]), add(H, [0.1, -0.25, -0.06]), add(H, [0.02, -0.06, -0.01]), add(H, [0, 0.06, 0])]],
    ['artery', '#d8564f', 0.024, [add(H, [0.42, -0.42, 0.02]), add(H, [0.25, -0.2, 0.06]), add(H, [0.07, -0.05, 0.05]), add(H, [0.03, 0.05, 0.04])]],
    ['bile', '#5fae5f', 0.028, [add(H, [-0.02, 0.05, 0.07]), add(H, [-0.03, -0.08, 0.08]), bileJ, add(H, [-0.06, -0.55, 0.14])]],
    ['cystic', '#5fae5f', 0.016, [neck, add(neck, [0.04, -0.06, -0.05]), bileJ]],
    ['cava', '#5a74c8', 0.11, [add(IV, [0.0, -0.75, -0.03]), add(IV, [0.0, -0.3, -0.02]), add(IV, [0.0, 0.15, -0.01]), add(IV, [0.0, 0.55, -0.04])]],
    ['hepaticR', '#5a74c8', 0.045, [add(IV, [-0.3, 0.06, 0.2]), add(IV, [-0.12, 0.12, 0.04]), add(IV, [0.0, 0.16, -0.01])]],
    ['hepaticM', '#5a74c8', 0.04, [add(IV, [-0.02, 0.08, 0.26]), add(IV, [0.0, 0.13, 0.08]), add(IV, [0.0, 0.17, -0.01])]],
    ['hepaticL', '#5a74c8', 0.04, [add(IV, [0.3, 0.06, 0.18]), add(IV, [0.12, 0.12, 0.04]), add(IV, [0.0, 0.16, -0.01])]],
  ];
  const tubes = VES.map(([, col, r, pts]) => {
    const t = K.tube(pts, r, 28, 10, false);
    t.deleteAttribute('uv');
    const n = t.attributes.position.count, a = new Float32Array(3 * n), c = K.rgb(col);
    for (let i = 0; i < n; i++) a.set(c, 3 * i);
    t.setAttribute('aCol', new THREE.BufferAttribute(a, 3));
    return t;
  });
  const vg = K.merge(tubes);
  for (const t of tubes) t.dispose();
  const vesMat = K.solid(new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uV: { value: 1 } },
    vertexShader: `attribute vec3 aCol; varying vec3 vC, vN, vV;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vC = aCol; vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uA, uV; varying vec3 vC, vN, vV;
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - max(dot(n, v), 0.0), 2.2), sp = pow(max(dot(reflect(-l, n), v), 0.0), 24.0);
  gl_FragColor = vec4(vC * (0.3 + 0.75 * df) + mix(vC, vec3(1.0), 0.5) * fr * 0.35 + vec3(sp * 0.3), uA * uV);
}`,
  }), 'uV');
  set.mats.push(vesMat);
  const vessels = new THREE.Mesh(vg, vesMat);
  set.group.add(vessels);
  const vesAt = (name, f) => { const p = VES.find(v => v[0] === name)[3]; const i = Math.min(p.length - 2, Math.floor(f * (p.length - 1))), u = f * (p.length - 1) - i; return K.v3.lerp(p[i], p[i + 1], u); };

  // ------------------------------------------------------------------ the trees inside (the liver's network, drawn) --
  // an inside test: the model is about star-shaped round its centre, so a point is inside while nearer the centre than
  // the surface is in its direction (a table of the surface's reach by direction, from the vertices)
  const NT = 14, NPH = 28, REACH = new Float32Array(NT * NPH);
  const bin = (x, y, z) => { const r = Math.hypot(x, y, z) || 1, t = Math.min(NT - 1, Math.floor(Math.acos(clamp(y / r, -1, 1)) / Math.PI * NT)), p = Math.min(NPH - 1, Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 0.5) * NPH)); return t * NPH + p; };
  for (let v = 0; v < nv; v++) { const b = bin(P[3 * v], P[3 * v + 1], P[3 * v + 2]), r = Math.hypot(P[3 * v], P[3 * v + 1], P[3 * v + 2]); if (r > REACH[b]) REACH[b] = r; }
  const inside = p => Math.hypot(p[0], p[1], p[2]) < 0.88 * REACH[bin(p[0], p[1], p[2])];
  const R = K.rng(4410), SEG = [];   // segments: [a, b, colour, alpha, distance along from the root at a, at b]
  const perp = d => K.v3.norm(K.v3.cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const turn = (d, ax, a) => {   // d turned about the unit axis ax by a (Rodrigues)
    const c = Math.cos(a), s = Math.sin(a), k = K.v3.dot(ax, d), x = K.v3.cross(ax, d);
    return K.v3.norm([d[0] * c + x[0] * s + ax[0] * k * (1 - c), d[1] * c + x[1] * s + ax[1] * k * (1 - c), d[2] * c + x[2] * s + ax[2] * k * (1 - c)]);
  };
  const tips = [];
  function grow(p, d, len, depth, s0, col, tipOut) {
    let q = K.v3.add(p, K.v3.mul(d, len));
    if (!inside(q)) { q = K.v3.add(p, K.v3.mul(d, len * 0.5)); if (!inside(q)) { if (tipOut) tipOut.push(p); return; } }
    const s1 = s0 + len;
    SEG.push([p, q, col, ZCOL.aIllus + 0.1 * depth / 7, s0, s1]);
    if (depth >= 7) { if (tipOut) tipOut.push(q); return; }
    const ax = turn(perp(d), d, R() * Math.PI * 2), sp = 0.42 + 0.25 * R();
    for (const sg of [1, -1]) grow(q, turn(d, ax, sg * sp), len * (0.7 + 0.12 * R()), depth + 1, s1, col, tipOut);
  }
  const tint = (c, k) => K.v3.lerp(K.rgb(ZCOL.illustrative), K.rgb(c), k);
  const hIn = add(H, [0, 0.07, 0]), cIn = add(IV, [0, 0.08, 0.06]);
  // the portal vein's tree from the hilum (artery and bile duct run beside it: the same branching, a little apart)
  const portalSeg0 = SEG.length;
  for (const d of [[-0.75, 0.55, 0.1], [0.7, 0.6, 0.05]]) grow(hIn, K.v3.norm(d), 0.2, 1, 0, tint('#8a80e0', 0.45), tips);
  const portalSeg1 = SEG.length;
  for (let i = portalSeg0; i < portalSeg1; i++) {
    const [a, b, , al, s0, s1] = SEG[i], o1 = 0.012, o2 = -0.012;
    SEG.push([add(a, [o1, 0, o1]), add(b, [o1, 0, o1]), tint('#e06a64', 0.5), al * 0.8, s0, s1]);
    SEG.push([add(a, [o2, o1, 0]), add(b, [o2, o1, 0]), tint('#6cc070', 0.5), al * 0.8, s0, s1]);
  }
  // the hepatic veins' tree, gathering to the vena cava
  for (const d of [[-0.7, -0.35, 0.6], [0.05, -0.4, 0.9], [0.7, -0.3, 0.6]]) grow(cIn, K.v3.norm(d), 0.16, 2, 0, tint('#7aa0ec', 0.45), null);
  // the way to our lobule: from the hilum up through the liver to it (the thread's branch)
  const way = new THREE.CatmullRomCurve3([hIn, add(K.v3.lerp(hIn, lobule, 0.4), [-0.06, 0, 0.05]), K.v3.lerp(hIn, lobule, 0.8), lobule].map(p => new THREE.Vector3(...p))).getSpacedPoints(24);
  let wd = 0;
  for (let i = 0; i < 24; i++) { const a = way[i].toArray(), b = way[i + 1].toArray(), l = K.v3.dist(a, b); SEG.push([a, b, K.rgb(ZCOL.thread), 0.9, wd, wd += l]); }
  const NSG = SEG.length, tg = K.linesGeo(NSG), TP = tg.attributes.position.array, TC = tg.attributes.aCol.array, TA = tg.attributes.aA.array, TL = new Float32Array(2 * NSG);
  SEG.forEach(([a, b, c, al, s0, s1], i) => { TP.set(a, 6 * i); TP.set(b, 6 * i + 3); TC.set(c, 6 * i); TC.set(c, 6 * i + 3); TA[2 * i] = TA[2 * i + 1] = al; TL[2 * i] = s0; TL[2 * i + 1] = s1; });
  tg.setAttribute('aL', new THREE.BufferAttribute(TL, 1));   // (dashes along each whole branch from its root: they flow outwards)
  const treeMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.03, uniforms: { uIn: { value: 0 } }, head: 'uniform float uIn;', vertex: 'vA *= uIn;' });
  treeMat.vertexShader = treeMat.vertexShader.replace('vL = aL;', 'vL = aL - uTime * 0.04;');
  const trees = new THREE.LineSegments(tg, treeMat);
  set.group.add(trees);
  // the lobules the branches reach (the network's nodes), and ours lit
  const NP = tips.length + 1, pg = K.pointsGeo(NP), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  tips.forEach((p, i) => { PP.set(p, 3 * i); PC.set(K.rgb('#cfe0f0'), 3 * i); PS[i] = 0.014; PA[i] = 0.6; });
  PP.set(lobule, 3 * tips.length); PC.set(K.rgb(ZCOL.node), 3 * tips.length); PS[tips.length] = 0.03;
  const nodeMat = K.points(set, { uniforms: { uIn: { value: 0 } }, head: 'uniform float uIn;', vertex: 'vA *= uIn;' });
  const nodes = new THREE.Points(pg, nodeMat);
  set.group.add(nodes);

  // ------------------------------------------------------------------ update --
  function update(S, t) {
    const z = S.zoom === undefined ? L : S.zoom, uA = set.uA.value;
    const ins = clamp(S.liver_inside === undefined ? 0 : S.liver_inside, 0, 1), skin = 1 - K.prog(ins, 0.05, 0.6);
    livMat.uniforms.uSkin.value = skin;
    livMat.depthWrite = skin >= 0.999 && uA >= 0.999;
    // the lens: near the rest. Heading for the lobule it keeps its size in the view while the liver grows under it, its
    // lobules drawn less and less larger (never smaller than they are), and it is gone before the liver is
    const dz = Math.max(0, L - z), sh = Math.pow(10, -dz), near = (1 - K.prog(dz, 0.3, 0.6)) * (1 - K.prog(z - L, 0.05, 0.3));
    livMat.uniforms.uLens.value = clamp(S.liver_lens === undefined ? 1 : S.liver_lens, 0, 1) * near * (1 - 0.6 * ins);
    livMat.uniforms.uMag.value = Math.max(1, MAG * sh); livMat.uniforms.uLR.value = LENS_R * sh;
    livMat.uniforms.uLit.value = 0.75 + 0.25 * Math.sin(t * 2.4);
    // the vessels leave first as the zoom heads for the lobule (the vena cava would show through the fading liver)
    const vv = 1 - K.prog(dz, 0.04, 0.22);
    vesMat.uniforms.uV.value = vv; vesMat.depthWrite = uA >= 0.999 && vv >= 0.999; vessels.visible = vv > 0.003;
    const tin = ins * (1 - K.prog(dz, 0.06, 0.4)) * (1 - K.prog(z - L, 0.05, 0.3));
    treeMat.uniforms.uIn.value = tin; nodeMat.uniforms.uIn.value = tin;
    trees.visible = nodes.visible = tin > 0.003;
  }

  const anchors = { lobule, surface: SP, lens: [SP[0] - 0.2 * LENS_R, SP[1] - 0.75 * LENS_R, SP[2] + 0.85 * LENS_R], hilum: H,
    portal: vesAt('portal', 0.45), artery: vesAt('artery', 0.0), bile: vesAt('bile', 0.85), cava: vesAt('cava', 0.9), gallbladder: gb };
  // labels only near the rest (not while the liver is a speck, nor once the zoom heads into the lobule)
  const shown = (S, k) => { const dz = (S.zoom === undefined ? L : S.zoom) - L; return k * (1 - K.prog(-dz, 0.05, 0.25)) * (1 - K.prog(dz, 0.1, 0.3)); };
  const lensOn = S => clamp(S.liver_lens === undefined ? 1 : S.liver_lens, 0, 1) * (1 - clamp(S.liver_inside || 0, 0, 1));
  return Object.assign(set, {
    params: { liver_a: 1, liver_in: 1, liver_out: 0, liver_lens: 1, liver_inside: 0 },
    update,
    anchors,
    labels: [
      { text: ['One lobule', ' · the thread'], at: 'lobule', cls: 'amb', alpha: S => shown(S, 1) },
      { text: ['Lobules', ` · drawn ${Math.round(MAG)}× larger`], at: 'lens', cls: '', alpha: S => shown(S, lensOn(S)) * (1 - K.prog(L - (S.zoom === undefined ? L : S.zoom), 0, 0.05)) },   // (its number holds only at rest)
      { text: ['Portal vein', ''], at: 'portal', cls: '', alpha: S => shown(S, 0.9) },
      { text: ['Hepatic artery', ''], at: 'artery', cls: '', alpha: S => shown(S, 0.9) },
      { text: ['Bile duct', ''], at: 'bile', cls: '', alpha: S => shown(S, 0.9) },
      { text: ['Vena cava', ' · hepatic veins'], at: 'cava', cls: '', alpha: S => shown(S, 0.9) },
    ],
    cam: { default: [20, 26, 3.4, 0, 0, 0], top: [20, 55, 3.0, 0, 0.1, 0], under: [10, -30, 3.4, 0, 0, 0] },
    controls: [{ key: 'look', label: 'Show', options: [['lens', 'Lobules magnified'], ['surface', 'Surface'], ['inside', 'Vessels inside']] }],
    explore(c) { return { liver_lens: c.look === 'lens' ? 1 : 0, liver_inside: c.look === 'inside' ? 1 : 0 }; },
  });
};
// the story's load asks prep until it says done: micro's liver model in slices of ms milliseconds (the person set's prep
// builds it too)
SETS.liver.prep = ms => ZUSE_MICRO_ORGANS().build(['liver'], ms);
