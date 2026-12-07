// The story's cell: the cell map story's model cell (packages/spatial/main.js: the same membrane, nucleus, ER, Golgi,
// mitochondria, small organelles and cytoskeleton, drawn with the same shaders, as packages/cellstress), filled with the
// interactome of Menche et al. (2015) placed where the Human Protein Atlas finds each protein (PDATA). A dot is a protein
// where it meets others: every listed location has its own, plus the copies the drawn links need. Each link is judged
// by the method cellstress tried out: possible (its two proteins share a space), through a gate (one known crossing),
// impossible; links that are not contacts (regulatory or metabolic only) and links with an end without a place are
// counted apart and drawn grey when asked. One Points draw for the dots, one LineSegments draw for the possible (and
// grey) links, one for the amber and red ones, one more for a pick.
SETS.cell = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('cell');
  const mul = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const perp = d => v3.norm(Math.abs(d[0]) < 0.9 ? v3.cross(d, [1, 0, 0]) : v3.cross(d, [0, 1, 0]));

  // ------------------------------------------------------------ the cell (the cell map's CELL, its numbers kept)
  const CELL = (() => {
    const rng = mul(17);
    const pm = [1.0, 0.8, 0.94], nuc = { c: [-0.12, 0.0, -0.05], r: 0.34 }, nucl = { c: [-0.035, 0.075, 0.025], r: 0.095 };
    const gdir = v3.norm([0.55, 0.3, 0.62]), er = { r: [0.41, 0.455, 0.5] };
    const golgi = { r: [0.575, 0.605, 0.635, 0.665, 0.695], ang: [0.36, 0.34, 0.31, 0.28, 0.24] };
    const centro = v3.add(nuc.c, v3.mul(gdir, 0.53));
    const eScale = p => Math.sqrt((p[0] / pm[0]) ** 2 + (p[1] / pm[1]) ** 2 + (p[2] / pm[2]) ** 2);
    const erMask = (d, k) => {
      const a = Math.sin(5.3 * d[0] + 1.7 * k + 0.3) * Math.sin(4.1 * d[1] - 0.9 * k + 1.1) * Math.sin(4.7 * d[2] + 2.3 * k + 0.5);
      const b = Math.sin(9.1 * d[0] - 6.3 * d[2] + 3.1 * k) * Math.sin(7.7 * d[1] + 5.2 * d[0] - 1.3 * k);
      return a + 0.45 * b + 0.18 - Math.max(0, v3.dot(d, gdir) - 0.72) * 6;
    };
    const spots = [];
    const okSpot = (p, r) => {
      if (eScale(p) > 0.9 - r * 1.2) return false;
      const dg = v3.sub(p, nuc.c), dn = v3.len(dg);
      if (dn < 0.56 + r) return false;
      if (Math.acos(clamp(v3.dot(v3.norm(dg), gdir), -1, 1)) < 0.5 && dn < 0.8) return false;
      return spots.every(s => v3.len(v3.sub(s.c, p)) > s.r + r + 0.05);
    };
    const place = (n, r, rmin, rmax) => {
      const out = [];
      for (let t = 0; t < 4000 && out.length < n; t++) {
        const z = rng() * 2 - 1, th = rng() * Math.PI * 2, s = Math.sqrt(1 - z * z), rr = rmin + (rmax - rmin) * rng();
        const p = [s * Math.cos(th) * rr * pm[0], z * rr * pm[1], s * Math.sin(th) * rr * pm[2]];
        if (okSpot(p, r)) { const o = { c: p, r }; spots.push(o); out.push(o); }
      }
      return out;
    };
    const mitos = place(7, 0.12, 0.55, 0.86).map(o => {
      const radial = v3.norm(o.c), t = perp(radial), b = v3.cross(radial, t), a = rng() * Math.PI;
      return { c: o.c, axis: v3.norm(v3.add(v3.mul(t, Math.cos(a)), v3.mul(b, Math.sin(a)))), a: 0.115 + 0.03 * rng(), b: 0.036 };
    });
    const lysos = place(7, 0.05, 0.5, 0.78).map(o => ({ c: o.c, r: 0.044 + 0.01 * rng() }));
    const endos = place(8, 0.045, 0.62, 0.92).map(o => ({ c: o.c, r: 0.038 + 0.01 * rng() }));
    const peroxs = place(5, 0.035, 0.5, 0.88).map(o => ({ c: o.c, r: 0.03 }));
    const mts = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 34; i++) {
      const z = 1 - 2 * (i + 0.5) / 34, s = Math.sqrt(1 - z * z), th = ga * i * 1.3 + 1.1;
      const d = v3.norm([Math.cos(th) * s, z * 0.8, Math.sin(th) * s]);
      if (v3.dot(d, v3.norm(v3.sub(nuc.c, centro))) > 0.55) continue;
      const pts = [centro.slice()];
      let p = centro.slice(), dir = d;
      for (let k = 0; k < 40; k++) {
        p = v3.add(p, v3.mul(dir, 0.045));
        const off = v3.sub(p, nuc.c), dn = v3.len(off);
        if (dn < 0.53) p = v3.add(nuc.c, v3.mul(off, 0.53 / dn));
        dir = v3.norm(v3.add(dir, v3.mul(v3.norm(v3.sub(p, nuc.c)), 0.12)));
        pts.push(p.slice());
        if (eScale(p) > 0.93) break;
      }
      if (pts.length > 4) mts.push(pts);
    }
    return { pm, nuc, nucl, gdir, er, golgi, centro, erMask, eScale, mitos, lysos, endos, peroxs, mts };
  })();

  // ------------------------------------------------------------ the organelle skins (the cell map's shellMaterial)
  const shellMats = [];
  function shellMaterial(rgb, a0, a1, kind) {
    const defs = kind === 'er' ? '#define ER\n' : kind === 'mito' ? '#define MITO\n' : '', own = !!kind;
    const m = new THREE.ShaderMaterial({
      uniforms: { uL: { value: new THREE.Vector3(0, 0, 1) }, uA: set.uA, uK: { value: 1 }, uG: { value: new THREE.Vector3(...CELL.gdir) } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: (own ? 'attribute vec3 aO; attribute float aP; varying float vP;\n' : '') + `varying vec3 vN, vW, vO;
void main() { vO = ${own ? 'aO' : 'position'};${own ? ' vP = aP;' : ''} vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: defs + (own ? 'varying float vP;\n' : '') + `uniform vec3 uL, uG; uniform float uA, uK; varying vec3 vN, vW, vO;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(n, v)), 2.5);
  float lit = 0.75 + 0.25 * max(dot(n, uL), 0.0);
  float a = ${a0} + ${a1} * rim;
  vec3 col = vec3(${rgb}) * lit;
#ifdef ER
  vec3 d = normalize(vO);
  float k = vP;
  float m = sin(5.3 * d.x + 1.7 * k + 0.3) * sin(4.1 * d.y - 0.9 * k + 1.1) * sin(4.7 * d.z + 2.3 * k + 0.5)
    + 0.45 * sin(9.1 * d.x - 6.3 * d.z + 3.1 * k) * sin(7.7 * d.y + 5.2 * d.x - 1.3 * k) + 0.18 - max(0.0, dot(d, uG) - 0.72) * 6.0;
  float sheet = smoothstep(0.0, 0.06, m);
  if (sheet < 0.01) discard;
  float edge = 1.0 - smoothstep(0.06, 0.24, m);
  a = (a + 0.07 * edge) * sheet;
  col += vec3(0.2, 0.45, 0.3) * edge * 0.35;
#endif
#ifdef MITO
  float x = vO.x / vP;
  float crista = 1.0 - smoothstep(0.0, 0.16, abs(fract(x * 4.5 + 0.5) - 0.5) * 2.0);
  a += 0.16 * crista * (1.0 - abs(x));
  col += vec3(0.3, 0.12, 0.4) * crista;
#endif
  gl_FragColor = vec4(col, a * uA * uK);
}`,
    });
    set.mats.push(m); shellMats.push(m);
    return m;
  }
  // copies of geometries merged into one (each vertex keeps its own coordinates aO and its copy's number aP, as the cell's)
  function mergeCopies(list) {
    let nv = 0, ni = 0;
    for (const o of list) { nv += o.geo.attributes.position.count; ni += o.geo.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), O = new Float32Array(nv * 3), A = new Float32Array(nv), I = new Uint32Array(ni);
    const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
    let ov = 0, oi = 0;
    for (const o of list) {
      const g = o.geo, gp = g.attributes.position, gn = g.attributes.normal;
      m.compose(new THREE.Vector3(...(o.pos || [0, 0, 0])), o.quat || new THREE.Quaternion(), o.scale || new THREE.Vector3(1, 1, 1));
      nm.getNormalMatrix(m);
      for (let i = 0; i < gp.count; i++) {
        v.fromBufferAttribute(gp, i); O.set([v.x, v.y, v.z], 3 * (ov + i)); v.applyMatrix4(m); P.set([v.x, v.y, v.z], 3 * (ov + i));
        v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); N.set([v.x, v.y, v.z], 3 * (ov + i));
        A[ov + i] = o.k || 0;
      }
      for (let i = 0; i < g.index.count; i++) I[oi + i] = g.index.array[i] + ov;
      ov += gp.count; oi += g.index.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('aO', new THREE.BufferAttribute(O, 3)); g.setAttribute('aP', new THREE.BufferAttribute(A, 1));
    g.setIndex(new THREE.BufferAttribute(I, 1));
    return g;
  }
  const shells = new THREE.Group(), MITO_IN = 0.72;   // (a mitochondrion's inner membrane, as a share of its outer one)
  set.group.add(shells);
  const addMesh = (g, mat, order) => { const o = new THREE.Mesh(g, mat); o.renderOrder = order; shells.add(o); return o; };
  {
    const pm = new THREE.SphereGeometry(1, 128, 80); pm.scale(...CELL.pm); pm.computeVertexNormals();
    addMesh(pm, shellMaterial('0.55, 0.78, 1.0', 0.03, 0.42), 1);
    const nucP = new THREE.Vector3(...CELL.nuc.c);
    addMesh(new THREE.SphereGeometry(CELL.nuc.r, 96, 64), shellMaterial('0.66, 0.54, 1.0', 0.045, 0.5), 1).position.copy(nucP);
    addMesh(new THREE.SphereGeometry(CELL.nucl.r, 48, 32), shellMaterial('0.95, 0.6, 1.0', 0.12, 0.45), 2).position.set(...CELL.nucl.c);
    addMesh(mergeCopies(CELL.er.r.map((r, k) => ({ geo: new THREE.SphereGeometry(r, 80, 56), pos: CELL.nuc.c, k }))), shellMaterial('0.35, 0.95, 0.6', 0.06, 0.3, 'er'), 3);
    const gq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...CELL.gdir));
    addMesh(mergeCopies(CELL.golgi.r.map((r, k) => ({ geo: new THREE.SphereGeometry(r, 64, 10, 0, Math.PI * 2, 0, CELL.golgi.ang[k]), pos: CELL.nuc.c, quat: gq }))),
      shellMaterial('0.42, 0.44, 1.0', 0.14, 0.45), 4);
    // (each mitochondrion's two membranes: the outer skin and an inner one, MITO_IN of its size, the gap between)
    addMesh(mergeCopies(CELL.mitos.flatMap(o => [1, MITO_IN].map(f => {
      const g = new THREE.SphereGeometry(1, 40, 20); g.scale(o.a * f, o.b * f, o.b * f); g.computeVertexNormals();
      return { geo: g, pos: o.c, quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...o.axis)), k: o.a * f };
    }))), shellMaterial('0.8, 0.32, 1.0', 0.08, 0.45, 'mito'), 5);
    const ball = new THREE.SphereGeometry(1, 28, 18);
    const balls = (list, rgb, a0, a1, order) => addMesh(mergeCopies(list.map(o => ({ geo: ball, pos: o.c, scale: new THREE.Vector3(o.r, o.r, o.r) }))), shellMaterial(rgb, a0, a1), order);
    balls(CELL.lysos, '1.0, 0.45, 0.9', 0.14, 0.5, 6);
    balls(CELL.endos, '0.2, 0.88, 0.82', 0.08, 0.5, 7);
    balls(CELL.peroxs, '0.78, 0.95, 0.3', 0.16, 0.5, 8);
    // the cytoskeleton: microtubules from the centrosome and an actin web under the membrane
    const seg = [], ar = mul(41);
    CELL.mts.forEach(m => { for (let k = 0; k < m.length - 1; k++) seg.push(...m[k], ...m[k + 1]); });
    for (let i = 0; i < 520; i++) {
      const z = ar() * 2 - 1, t = ar() * Math.PI * 2, s = Math.sqrt(1 - z * z), p = [s * Math.cos(t), z, s * Math.sin(t)];
      const q = v3.mul(p, (0.935 + 0.02 * ar()) / CELL.eScale(p)), dir = perp(v3.norm(q)), b2 = v3.cross(v3.norm(q), dir), a = ar() * Math.PI, L = 0.03 + 0.05 * ar();
      const w = v3.add(v3.mul(dir, Math.cos(a)), v3.mul(b2, Math.sin(a)));
      seg.push(...v3.sub(q, v3.mul(w, L / 2)), ...v3.add(q, v3.mul(w, L / 2)));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3));
    const mat = new THREE.ShaderMaterial({ uniforms: { uA: set.uA, uK: { value: 1 } }, transparent: true, depthWrite: false,
      vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uA, uK; void main() { gl_FragColor = vec4(0.75, 0.82, 0.9, 0.16 * uA * uK); }' });
    set.mats.push(mat); shellMats.push(mat);
    const ls = new THREE.LineSegments(g, mat); ls.renderOrder = 3; shells.add(ls);
  }


  // ------------------------------------------------------------ places, spaces and faces
  // The cell map's thirteen places and their colours (a fourteenth, grey, for proteins without a place). Two proteins
  // can bind only where they share a space: a body of water bounded by membranes (PDATA: INNER, OUTER, spaces, judge).
  const P = PDATA;
  // (no orange or red among them: those are the verdicts' alone, amber through a gate and red impossible)
  const PLACE_COL = [[0.55, 0.78, 1.0], [0.66, 0.54, 1.0], [0.95, 0.6, 1.0], [0.35, 0.95, 0.6], [0.42, 0.44, 1.0], [0.8, 0.32, 1.0],
    [1.0, 0.45, 0.9], [0.2, 0.88, 0.82], [0.78, 0.95, 0.3], [0.6, 0.9, 1.0], [0.75, 0.6, 1.0], [0.9, 0.9, 0.95], [0.45, 0.7, 1.0], [0.5, 0.53, 0.58]];
  const PLACE_NAME = P.places.slice();
  const SPACE_NAME = ['the cytosol', 'the nucleoplasm', 'the ER lumen', 'the Golgi lumen', 'the mitochondrial matrix', 'the lysosome lumen',
    'the endosome lumen', 'the peroxisome lumen', 'outside the cell', 'the gap between the mitochondrial membranes'];
  const { INNER, OUTER } = P;
  // The Atlas does not say which side of a membrane a protein is on, so the drawing follows the reading (faces): the
  // plasma membrane's and the nuclear envelope's proteins sit in their membrane, facing its inner side (strict) or both
  // sides (generous); an organelle's are inside it (strict) or on its membrane, facing both its inside and the cytosol
  // (generous); the rest are soluble. 0 soluble, 1 in the membrane facing its inner side, 3 facing both.
  const faceOf = (pl, g) => (pl === 9 || pl === 10 ? (g ? 3 : 1) : pl >= 3 && pl <= 8 && g ? 3 : 0);
  const inBall = (r, c, R) => v3.add(c, v3.mul(K.unit(r), R * Math.cbrt(r())));
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  // the organelles that come as many: each one its own space (no link joins two of them); a location is in one of them
  const MANY = { 5: CELL.mitos, 6: CELL.lysos, 7: CELL.endos, 8: CELL.peroxs };

  // ------------------------------------------------------------ materials (the cell map's nodeMaterial and routeMaterial)
  const GLSL_COMMON = `
uniform float uScen[8];
float presence(float sc, float md) {
  if (sc < 0.5) return 1.0;
  float s = uScen[int(sc - 0.5)];
  return (md > 1.5 && md < 2.5) ? s : 1.0 - s;
}
vec3 degRamp(float x) {
  vec3 c0 = vec3(0.12, 0.34, 1.0), c1 = vec3(0.16, 0.86, 1.0), c2 = vec3(1.0, 0.72, 0.18), c3 = vec3(1.0, 0.42, 0.12);
  if (x < 0.45) return mix(c0, c1, x / 0.45);
  if (x < 0.78) return mix(c1, c2, (x - 0.45) / 0.33);
  return mix(c2, c3, (x - 0.78) / 0.22);
}
vec3 multiCol(float m) {
  return m < 1.5 ? vec3(0.42, 0.50, 0.62) : m < 2.5 ? vec3(1.0, 0.74, 0.22) : vec3(0.22, 0.90, 0.78);
}
`;
  const scen = new Array(8).fill(0);
  const NU = { uReveal: { value: 1 }, uWPlace: { value: 1 }, uWDeg: { value: 0 }, uWMulti: { value: 0 }, uFocus: { value: 0 }, uPathProg: { value: 0 },
    uIso: { value: -1 }, uSel: { value: -1 }, uAlpha: { value: 1 }, uScale: { value: 1 }, uPx: { value: 1 }, uProxOn: { value: 0 },
    uProx: { value: new THREE.Vector4(0, 0, 0, 0) }, uPal: { value: PLACE_COL.map(c => new THREE.Vector3(...c)) }, uScen: { value: scen } };
  const nodeMat = new THREE.ShaderMaterial({
    uniforms: NU, transparent: true, depthWrite: false,
    vertexShader: GLSL_COMMON + `
attribute float aIdx, aProt, aRand, aPlace, aDeg, aMulti, aScen, aMode, aFocus, aSize;
uniform float uReveal, uWPlace, uWDeg, uWMulti, uFocus, uPathProg, uIso, uSel, uAlpha, uScale, uPx, uProxOn;
uniform vec4 uProx;
uniform vec3 uPal[14];
varying vec3 vCol; varying float vA, vRing;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vec3 col = vec3(0.86, 0.92, 1.0);
  col = mix(col, uPal[int(aPlace + 0.5)], uWPlace);
  col = mix(col, degRamp(aDeg), uWDeg);
  col = mix(col, multiCol(aMulti), uWMulti);
  float pres = presence(aScen, aMode);
  float gone = step(2.5, aMode) * (1.0 - pres);
  col = mix(col, vec3(1.0, 0.25, 0.18), clamp(gone * 4.0, 0.0, 1.0));
  float onPath = step(0.5, aFocus);
  float reached = onPath * clamp((uPathProg - aFocus + 1.35) / 0.35, 0.0, 1.0);
  // (a pick: its dots in their own colours, a little brighter, the rest dim; not white: the owner, 22 November 2026)
  float bright = mix(1.0, 0.24 + reached * 0.91, uFocus);
  float inProx = 1.0 - smoothstep(uProx.w * 0.94, uProx.w, distance(position, uProx.xyz));
  bright *= mix(1.0, 0.22 + 1.3 * inProx, uProxOn);
  float iso = uIso < -0.5 ? 1.0 : (abs(aPlace - uIso) < 0.5 ? 1.0 : 0.12);
  float sel = (1.0 - step(0.5, abs(aProt - uSel))) * step(1.5, aFocus);   // (the picked protein's own dots, not its copies by partners)
  float reveal = clamp((uReveal * 1.12 - aRand) / 0.12, 0.0, 1.0);
  vCol = col * bright; vRing = sel;
  vA = reveal * iso * uAlpha * clamp(pres + gone, 0.0, 1.0) * smoothstep(0.0, 0.15, pres);
  float att = uPx > 0.0 ? uPx * projectionMatrix[1][1] / max(-mv.z, 0.05) : 1.0;
  gl_PointSize = max(aSize * uScale * att * (1.0 + sel * 0.8) * (1.0 + 0.3 * uFocus * reached) * (1.0 + 0.5 * uProxOn * inProx), uPx > 0.0 ? 1.6 : 0.0);
}`,
    fragmentShader: `
uniform float uA;
varying vec3 vCol; varying float vA, vRing;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  float core = smoothstep(0.5, 0.30, d);
  float ring = vRing * smoothstep(0.5, 0.44, d) * (1.0 - smoothstep(0.38, 0.30, d));
  gl_FragColor = vec4(mix(vCol, vCol * 1.25 + 0.2, ring), vA * max(core, ring) * uA);
}`,
  });
  nodeMat.uniforms.uA = set.uA;
  set.mats.push(nodeMat);
  // the dots' depth alone, drawn first: each dot's core (not its soft rim) hides what is behind it, so a link passing
  // behind a dot is hidden there, and the links drawn after the dots no longer cover dots in front of them (the owner,
  // 22 November 2026: the red links drew over everything)
  const nodeZMat = new THREE.ShaderMaterial({
    uniforms: NU, transparent: true, depthWrite: true, colorWrite: false,
    vertexShader: nodeMat.vertexShader,
    fragmentShader: `uniform float uA; varying vec3 vCol; varying float vA, vRing;
void main() { if (length(gl_PointCoord - 0.5) > 0.26 || vA * uA < 0.3) discard; gl_FragColor = vec4(0.0); }`,
  });
  set.mats.push(nodeZMat);
  const RU = { uReveal: { value: 1 }, uAlpha: { value: 0.55 },   // (0.55: the cell's links at full strength)
    uWPlace: { value: 1 }, uIso: { value: -1 }, uFocus: { value: 0 }, uProxOn: { value: 0 },
    uBase: { value: new THREE.Vector3(0.45, 0.7, 1.0) }, uScen: { value: scen }, uA: set.uA };
  const routeMat = new THREE.ShaderMaterial({
    uniforms: RU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: GLSL_COMMON + `
attribute float aT, aRv, aPlA, aPlB, aScA, aMdA, aScB, aMdB;
attribute vec3 aCol;
uniform float uReveal, uAlpha, uWPlace, uIso, uFocus, uProxOn;
uniform vec3 uBase;
varying vec3 vCol; varying float vA;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float g = clamp((uReveal - aRv * 0.75) / 0.25, 0.0, 1.0);
  float vis = step(0.0001, g) * step(aT, g + 0.0005);
  vec3 col = mix(uBase, aCol, uWPlace);
  float pa = presence(aScA, aMdA), pb = presence(aScB, aMdB);
  float restA = (aScA > 0.5 && (aMdA < 1.5 || aMdA > 2.5)) ? 1.0 - pa : 0.0;
  float restB = (aScB > 0.5 && (aMdB < 1.5 || aMdB > 2.5)) ? 1.0 - pb : 0.0;
  col = mix(col, vec3(1.0, 0.2, 0.14), clamp(max(restA, restB) * 3.0, 0.0, 1.0));
  float iso = uIso < -0.5 ? 1.0 : ((abs(aPlA - uIso) < 0.5 || abs(aPlB - uIso) < 0.5) ? 1.0 : 0.05);
  vCol = col;
  vA = vis * uAlpha * pa * pb * iso * (1.0 - 0.75 * uFocus) * (1.0 - 0.6 * uProxOn);
}`,
    fragmentShader: `
uniform float uA;
varying vec3 vCol; varying float vA;
void main() { gl_FragColor = vec4(vCol, vA * uA); }`,
  });
  set.mats.push(routeMat);

  // ------------------------------------------------------------ where a link is drawn (cellstress's method)
  const CLS_COL = [null, [1.0, 0.7, 0.2], [1.0, 0.25, 0.2], PLACE_COL[13]];
  const flagMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uK: { value: 0.9 }, uAmb: { value: 1 }, uRed: { value: 1 } }, transparent: true, depthWrite: false,
    // (the amber ones and the red ones each faded on their own, without a new build: cell_amb, cell_red)
    vertexShader: 'uniform float uAmb, uRed; attribute vec3 aCol; varying vec3 vC; varying float vK; void main() { vC = aCol; vK = aCol.g > 0.5 ? uAmb : uRed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uA, uK; varying vec3 vC; varying float vK; void main() { gl_FragColor = vec4(vC, uK * uA * vK); }',
  });
  set.mats.push(flagMat);
  // (and a faint copy of them not hidden by the dots, a little under half as strong, so the flagged links still read through a
  // dense place without drawing over the dots in front at full strength. Depth-tested all the same, but drawn before the
  // dots' depth (renderOrder 4.8, the dots' depth pass 4.9): so the real world (occlusion's depth, drawn first), the panel
  // and solid things still hide it, as they hide the rest of the cell; with depthTest off it showed through them in AR)
  const flagGhost = new THREE.ShaderMaterial({ uniforms: flagMat.uniforms, transparent: true, depthWrite: false,
    vertexShader: flagMat.vertexShader, fragmentShader: flagMat.fragmentShader.replace('uK * uA * vK', '0.45 * uK * uA * vK') });
  set.mats.push(flagGhost);
  const FOCUS_MAX = 2000;
  const focusMat = new THREE.ShaderMaterial({
    // (normal blending: where many meet, at a hub, they keep their colours instead of adding up to white)
    uniforms: { uA: set.uA, uK: { value: 0.85 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 aCol; attribute float aDash; varying vec3 vC; varying float vD; void main() { vC = aCol; vD = aDash; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // (vD above 0: a link's dashes, long; below 0: a copy tie's fine dots)
    fragmentShader: 'uniform float uA, uK; varying vec3 vC; varying float vD; void main() { if (vD > 0.0 && fract(vD) > 0.6) discard; if (vD < 0.0 && fract(-vD) > 0.3) discard; gl_FragColor = vec4(vC, uK * uA); }',
  });
  set.mats.push(focusMat);
  const MEM_NAME = { 3: 'the ER membrane', 4: 'the Golgi membrane', 6: 'the lysosome membrane', 7: 'the endosome membrane', 8: 'the peroxisome membrane', 9: 'the plasma membrane' };
  const CX_COL = [[0.9, 0.93, 0.98], [0.3, 0.92, 0.6], [1.0, 0.45, 0.88], [1.0, 0.7, 0.2]];   // (inside, on a face, through, apart)
  const lineMat = new THREE.ShaderMaterial({ uniforms: { uA: set.uA, uK: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 aCol; varying vec3 vC; void main() { vC = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uA, uK; varying vec3 vC; void main() { gl_FragColor = vec4(vC, uK * uA); }' });
  set.mats.push(lineMat);
  const cxDotU = Object.assign({}, NU, { uAlpha: { value: 1 } });
  const cxDotMat = new THREE.ShaderMaterial({ uniforms: cxDotU, transparent: true, depthWrite: false, vertexShader: nodeMat.vertexShader, fragmentShader: nodeMat.fragmentShader });
  cxDotU.uA = set.uA; set.mats.push(cxDotMat);
  const drop = o => { if (o) { set.group.remove(o); o.geometry.dispose(); } return null; };
  // a drawing's key: the verdicts shown, the reading, the kind of evidence, the sides and the links drawn at most
  const drawKey = (show, g, kind, sd, top) => `${show}|${g}|${kind}|${sd}|${top}`;
  // (drawings kept a network, the one shown among them: makeNet's DC; the story's made ahead, DRAWN_MAX - 1 at most)
  const DRAWN_MAX = 6;

  // the kinds of evidence, as the panes name them (PDATA.kinds, in its order)
  const KIND_NAME = ['Regulatory', 'Binary', 'Literature', 'Metabolic', 'Complexes', 'Kinase', 'Signalling'];

  // ------------------------------------------------------------ a network drawn (one per network and limits: makeNet)
  function makeNet(P, S, opt) {
    // With sides (PSIDES: UniProt's, named or carried) a membrane protein is drawn where its class says: inside the space
    // (0), on the membrane's inner face (1), its outer face (2), on the skin itself, through it (3), secreted outside the
    // cell (6); a mitochondrion's by its layer: 10 + 3 x (0 outer, 1 inner membrane) + (0 through, 1 its outer face, 2 its
    // inner face), 20 soluble in the gap, 0 the matrix. Unknown ones as the reading. 0, 6 and 20 are soluble (sol).
    const drawCode = (l, g, sd) => {
      const pl = lPlace[l], c = S.cls[l];
      if (pl >= 13 || c === 255) return pl === 9 || pl === 10 ? faceOf(pl, g) : 0;
      if (!sd || !S.known(l, sd === 2)) return faceOf(pl, g);
      const y = S.lay[l];
      if (pl === 5) {
        if (c === 2) return y === 'o' || y === 'g' ? 20 : 0;
        if (y === 'o' || y === 'i') return 10 + (y === 'i' ? 3 : 0) + (c === 3 ? 1 : c === 4 ? 2 : 0);
        return y === 'g' ? 20 : 0;
      }
      if (pl === 9) return c === 3 ? 1 : c === 5 || c === 6 ? 3 : c === 4 ? 2 : 6;
      if (pl === 10) return c === 3 ? (y === 'i' ? 1 : y === 'o' ? 2 : 3) : 3;
      return c === 3 ? 2 : c === 4 ? 1 : c === 5 || c === 6 ? 3 : 0;
    };
    const sol = l => { const f = NET.lFace[l]; return f === 0 || f === 6 || f === 20; };
    // a location's spot, and its container (a centre and radius a link through a gate passes over; radius 0: none); inst:
    // which of MANY's organelles
    const spot = (pl, f, r, inst) => {
      const N = CELL.nuc, sgn = r() < 0.5 ? -1 : 1, off = f === 1 ? -0.005 : f === 2 ? 0.005 : 0, sheet = f === 0 ? 0 : (f === 1 ? 0.002 : f === 2 ? 0.007 : 0.004) * sgn;
      switch (pl) {
        case 0: { for (;;) { const p = inBall(r, [0, 0, 0], 0.9), q = [p[0] * CELL.pm[0], p[1] * CELL.pm[1], p[2] * CELL.pm[2]]; if (v3.len(v3.sub(q, N.c)) > 0.56 && CELL.eScale(q) < 0.9) return [q, [0, 0, 0], 0]; } }
        case 1: return [inBall(r, N.c, N.r * 0.9), N.c, N.r];
        case 2: return [inBall(r, CELL.nucl.c, CELL.nucl.r * 0.9), N.c, N.r];
        case 3: { for (;;) { const k = Math.floor(r() * 3), d = K.unit(r); if (CELL.erMask(d, k) > 0.05) return [v3.add(N.c, v3.mul(d, CELL.er.r[k] + sheet)), N.c, CELL.er.r[k]]; } }
        case 4: { for (;;) { const k = Math.floor(r() * 5), d = K.unit(r); if (Math.acos(clamp(v3.dot(d, CELL.gdir), -1, 1)) < CELL.golgi.ang[k]) return [v3.add(N.c, v3.mul(d, CELL.golgi.r[k] + sheet)), N.c, CELL.golgi.r[k]]; } }
        case 5: {
          const m = CELL.mitos[inst], p1 = perp(m.axis), p2 = v3.cross(m.axis, p1);
          // (a soluble one anywhere in the matrix, evenly through the whole organelle as in the nucleus: the owner)
          // (the matrix inside the inner membrane; the gap between the two; a membrane protein on its skin, off it by its face)
          if (f === 0) { const u = inBall(r, [0, 0, 0], 1); return [v3.add(m.c, v3.add(v3.mul(m.axis, m.a * 0.62 * u[0]), v3.add(v3.mul(p1, m.b * 0.58 * u[1]), v3.mul(p2, m.b * 0.58 * u[2])))), m.c, m.b * 1.4]; }
          const k = f >= 10 && f < 20 ? f - 10 : -1, sk = f === 20 ? (1 + MITO_IN) / 2 : k >= 3 ? MITO_IN : 1;
          const o2 = k < 0 ? off : k % 3 === 1 ? 0.0035 : k % 3 === 2 ? -0.0035 : 0;
          const u = K.unit(r), q = v3.add(m.c, v3.add(v3.mul(m.axis, sk * m.a * u[0]), v3.add(v3.mul(p1, sk * m.b * u[1]), v3.mul(p2, sk * m.b * u[2]))));
          const nrm = v3.norm(v3.add(v3.mul(m.axis, u[0] / m.a), v3.add(v3.mul(p1, u[1] / m.b), v3.mul(p2, u[2] / m.b))));
          return [v3.add(q, v3.mul(nrm, o2)), m.c, m.b * 1.4];
        }
        case 6: case 7: case 8: {
          const o = MANY[pl][inst];
          return [f === 0 ? inBall(r, o.c, o.r * 0.85) : v3.add(o.c, v3.mul(K.unit(r), o.r + off)), o.c, o.r];
        }
        case 9: { const d = K.unit(r); return [v3.mul(d, (f === 1 ? 0.972 : f === 2 ? 0.998 : f === 6 ? 1.03 + 0.05 * r() : 0.985) / CELL.eScale(d)), [0, 0, 0], 0]; }   // (6: secreted, just outside)
        case 10: { const d = K.unit(r); return [v3.add(N.c, v3.mul(d, N.r * (f === 1 ? 0.985 : f === 3 && NET.sd ? 1.0 : 1.015))), N.c, N.r]; }
        case 11: { const m = pick(r, CELL.mts), k = Math.floor(r() * (m.length - 1)); return [v3.add(v3.lerp(m[k], m[k + 1], r()), v3.mul(K.unit(r), 0.01)), [0, 0, 0], 0]; }
        case 13: { const d = K.unit(r); return [v3.mul(d, (1.12 + 0.25 * Math.cbrt(r())) / CELL.eScale(d)), [0, 0, 0], 0]; }   // (no place: a loose shell outside the cell)
        default: { const d = K.unit(r); return [v3.mul(d, (0.8 + 0.1 * r()) / CELL.eScale(d)), [0, 0, 0], 0]; }
      }
    };

    // ------------------------------------------------------------ the data: locations, links, importance
    // A location is a protein in one of its places (PDATA's 17,935, with their communities); a protein without a place
    // gets one more, outside the cell (place 13), drawn only with the grey links (PNET.locs). opt.com: each location's
    // community (the generator's, or found again in the page: PNET.communities); none with grouping off (opt.grp false:
    // the dots spread evenly through their places)
    const NP = P.N, NLOC = P.L, E = P.E, LC = PNET.locs(P), { NALL, lProt, lPlace, uLoc, unplaced, l0, l1 } = LC;
    const lCom = new Uint16Array(NALL), lInst = new Uint8Array(NALL), grp = !!(opt.grp && opt.com);
    if (grp) lCom.set(opt.com);
    // (in one of MANY's organelles a community shares one: chosen from its number, so a complex stays together; without
    // communities each location its own)
    for (let l = 0; l < NLOC; l++) if (MANY[lPlace[l]]) lInst[l] = mul((grp ? lCom[l] : l + 7919) * 13 + lPlace[l] + 1)() * MANY[lPlace[l]].length | 0;
    // each protein's links (all of them, the regulatory and metabolic ones too), and its number of them (a link of a
    // protein with itself, as a pair of the same protein, counts once: GRB2 has 871, TP53 449)
    const degP = new Uint32Array(NP), aOff = new Uint32Array(NP + 1), adj = new Uint32Array(2 * E);
    for (let i = 0; i < E; i++) { degP[P.la[i]]++; if (P.lb[i] !== P.la[i]) degP[P.lb[i]]++; }
    for (let p = 0; p < NP; p++) aOff[p + 1] = aOff[p] + degP[p];
    { const fill = aOff.slice(0, NP); for (let i = 0; i < E; i++) { adj[fill[P.la[i]]++] = i; if (P.lb[i] !== P.la[i]) adj[fill[P.lb[i]]++] = i; } }
    let maxDeg = 1;
    for (let p = 0; p < NP; p++) maxDeg = Math.max(maxDeg, degP[p]);
    // a link's importance: its support (how many kinds of evidence it has, no made-up scores; a chosen network's score);
    // ties by its place in the list. ORDER: every link, the most important first
    const ORDER = PNET.order(P);
    const BYSYM = new Map();
    P.sym.forEach((s, p) => { const u = s.toUpperCase(); if (!BYSYM.has(u)) BYSYM.set(u, p); });
    // the example pathways (sets/pathways.js) in this network: each one's members found by symbol (in its list's order),
    // offered (ok) with PATHWAY_MIN of them or more
    const PW = (typeof PATHWAYS !== 'undefined' ? PATHWAYS : []).map(w => {
      const m = [];
      for (const g of w.genes) { const p = BYSYM.get(g); if (p !== undefined && !m.includes(p)) m.push(p); }
      return { members: m, missing: w.genes.length - m.length, ok: m.length >= (typeof PATHWAY_MIN !== 'undefined' ? PATHWAY_MIN : 5) };
    });

    // g: the reading (0 strict, 1 generous); L: each link's two locations, its class (0 possible, 1 through a gate, 2
    // impossible, 3 grey) and why grey (1 not a contact, 2 an end without a place)
    const NET = { g: -1, sd: -1, show: -1, kind: -9, top: 0, flags: null, extra: null, dots: null, routes: null, fk: '', L: null, lFace: new Uint8Array(NALL), lSp: new Uint16Array(NALL),
      flagK: 0.6, nMain: 0, nOwn: 0, nOut: 0, drawn: 0, ms: 0, tally: [0, 0, 0], notC: 0, unpl: 0, maxDeg, degP, busy: false, made: 0 };
    // sd: the sides (0 none: the Atlas's places alone, 1 UniProt's where it names the place, 2 carried too: the story's);
    // each reading and sides judged once (JC; PNET.judge, in slices when the frame asks)
    const JC = {};
    function* judgeAll(g, sd) {
      const key = g + 2 * sd;
      if (JC[key]) { Object.assign(NET, JC[key], { g, sd }); return; }
      // (NET keeps the judgement it has until this one is whole: a job left half-way leaves nothing of it behind)
      const lFace = new Uint8Array(NALL);
      for (let l = 0; l < NALL; l++) { if ((l & 1023) === 1023 && PNET.late()) yield; lFace[l] = drawCode(l, g, sd); }
      const J = yield* PNET.judge(P, S, LC, g, sd);
      JC[key] = { L: { a: J.a, b: J.b, cls: J.cls, why: J.why }, lFace, lSp: J.lSp };
      Object.assign(NET, JC[key], { g, sd });
    }
    // the dots: one list, the background's first (NET.nMain of them, drawn as NET.dots), then any a pick adds (NET.extra)
    const D = { pos: [], loc: [], cC: [], cR: [], keys: [], key: new Map() };   // (made afresh by make: NET.busy meanwhile)
    const dotAdd = (key, loc, p, C, R) => { const i = D.loc.length; D.pos.push(...p); D.loc.push(loc); D.cC.push(...C); D.cR.push(R); D.keys.push(key); D.key.set(key, i); return i; };
    const dotPos = i => D.pos.slice(3 * i, 3 * i + 3);
    // (the dots after the first n go: a pick's, added after the background's)
    const trimD = n => { for (let i = n; i < D.loc.length; i++) D.key.delete(D.keys[i]); D.keys.length = n; D.loc.length = n; D.pos.length = 3 * n; D.cC.length = 3 * n; D.cR.length = n; };
    // a location's dot in organelle inst (its own one when inst is its own)
    function dotIn(loc, inst) {
      const key = loc + '|' + inst, k = D.key.get(key);
      if (k !== undefined) return k;
      const pl = lPlace[loc], f = NET.lFace[loc];
      let [q, C, R] = spot(pl, f, mul(31 * loc + 7 * inst + 1), inst);
      // in a large place a community gathers round its own spot (a twelfth of the way from it to a random one), kept on
      // its membrane or at its distance from the nucleus (the many small organelles are small enough already)
      if (!MANY[pl] && pl < 13 && grp) {
        const c0 = spot(pl, f, mul(lCom[loc] * 13 + pl + 5), inst)[0], m = v3.lerp(c0, q, 1 / 12);
        const hub = pl === 2 ? CELL.nucl.c : CELL.nuc.c;
        if (pl === 9) q = v3.mul(m, CELL.eScale(q) / CELL.eScale(m));
        else if ([1, 2, 3, 4, 10].includes(pl)) q = v3.add(hub, v3.mul(v3.norm(v3.sub(m, hub)), v3.len(v3.sub(q, hub))));
        else q = m;
      }
      return dotAdd(key, loc, q, C, R);
    }
    const dotOf = loc => dotIn(loc, lInst[loc]);
    // a free location's dot beside a fixed dot: on the side of the fixed one's membrane where the free one's space is
    function dotBeside(loc, at) {
      const key = loc + '|b' + at, k = D.key.get(key);
      if (k !== undefined) return k;
      const r = mul(97 * loc + at + 3), p = dotPos(at), C = D.cC.slice(3 * at, 3 * at + 3), fl = D.loc[at], pl = lPlace[fl];
      let out = D.cR[at] > 0 || pl === 9 ? v3.norm(v3.sub(p, C)) : K.unit(r);
      // (the free one in the fixed one's inner space: inwards; else outwards)
      if (OUTER[pl] >= 0 && !(NET.lSp[loc] & (1 << OUTER[pl]))) out = v3.mul(out, -1);
      const q = v3.add(v3.add(p, v3.mul(out, 0.014)), v3.mul(K.unit(r), 0.006));
      return dotAdd(key, loc, q, [0, 0, 0], 0);
    }
    // a membrane location's dot at the point of its own membrane nearest a dot (the two as close as their organelles let
    // them be)
    function dotToward(loc, at) {
      const key = loc + '|t' + at, k = D.key.get(key);
      if (k !== undefined) return k;
      const tp = dotPos(at), pl = lPlace[loc], f = NET.lFace[loc];
      // (one of MANY's organelles: the one nearest the partner)
      let inst = lInst[loc];
      if (MANY[pl]) inst = MANY[pl].reduce((b, o, i) => (v3.len(v3.sub(o.c, tp)) < v3.len(v3.sub(MANY[pl][b].c, tp)) ? i : b), 0);
      const own = dotIn(loc, inst), C = D.cC.slice(3 * own, 3 * own + 3), R = D.cR[own];
      if (pl === 5 && f >= 10) return own;   // (a layer of a mitochondrion: its own dot in the nearest one)
      const s = f === 1 ? 0.985 : f === 2 ? 1.015 : 1, d = v3.norm(v3.sub(tp, C));
      const j = v3.mul(K.unit(mul(53 * loc + at)), 0.012), d2 = v3.norm(v3.add(d, j));
      const q = pl === 9 ? v3.mul(d2, 0.985 * s / CELL.eScale(d2)) : R > 0 ? v3.add(C, v3.mul(d2, R * s)) : dotPos(own);
      return dotAdd(key, loc, q, C, R);
    }
    // where a link is drawn: its two dots
    function siteOf(k) {
      const L = NET.L, a = L.a[k], b = L.b[k];
      if (L.cls[k] === 1) return gateSite(k, a, b);
      if (L.cls[k]) return [dotOf(a), dotOf(b)];
      const pa = lPlace[a], pb = lPlace[b];
      if (pa === pb) {
        if (MANY[pa]) return [dotOf(a), dotIn(b, lInst[a])];
        const da = dotOf(a), db = dotOf(b);
        if (v3.len(v3.sub(dotPos(da), dotPos(db))) < 0.12) return [da, db];
        // (still far apart: the less connected one gets a dot beside the other, so hubs stay put and partners gather)
        const [hub, free] = degP[lProt[a]] >= degP[lProt[b]] ? [a, b] : [b, a], dh = dotOf(hub);
        const df = !sol(free) ? dotToward(free, dh) : dotBeside(free, dh);
        return hub === a ? [dh, df] : [df, dh];
      }
      // across two places: the soluble one is free and goes beside the other
      const fa = sol(a), fb = sol(b);
      if (fa === fb && !fa) {
        // (two in membranes: the ER reaches every other organelle and the plasma membrane, but this model's ER only
        // wraps the nucleus, so its protein is drawn beside the partner; so is a lysosome's beside a mitochondrion's)
        const mover = pa === 3 ? a : pb === 3 ? b : pa === 6 ? a : pb === 6 ? b : -1;
        if (mover === a) return [dotBeside(a, dotOf(b)), dotOf(b)];
        if (mover === b) return [dotOf(a), dotBeside(b, dotOf(a))];
        return [dotOf(a), dotToward(b, dotOf(a))];
      }
      if (fa && fb) return [dotBeside(a, dotOf(b)), dotOf(b)];   // (two soluble ones sharing a space: the nucleolus and the nucleoplasm, the cytosol and its coats)
      return fa ? [dotBeside(a, dotOf(b)), dotOf(b)] : [dotOf(a), dotBeside(b, dotOf(a))];
    }
    // a link through a gate, drawn at the gate (the owner, 22 November 2026: the long amber arcs too long): where the inner
    // one's organelle (the one not in the cytosol) faces the other, each protein gets a dot of its own, one just inside the
    // membrane and one just outside, joined by a short stitch through it
    function gateSite(k, a, b) {
      const ki = D.key.get(a + '|g' + k), ko = D.key.get(b + '|g' + k);
      if (ki !== undefined && ko !== undefined) return [ki, ko];   // (made already: each link's two once)
      const da = dotOf(a), db = dotOf(b), pa = dotPos(da), pb = dotPos(db);
      const inA = (D.cR[da] > 0 && !(NET.lSp[a] & 1)) || D.cR[db] === 0, inner = inA ? da : db, other = inA ? pb : pa, C = D.cC.slice(3 * inner, 3 * inner + 3);
      const r = mul(131 * k + 7), jit = v3.mul(K.unit(r), 0.008);
      let gp, n;
      // (halfway between the point facing the other and the one over the inner one's own dot, so a hub's many gates
      // spread over the membrane as many hops, not one knot)
      if (D.cR[inner] > 0) {
        const ti = v3.sub(dotPos(inner), C), li = v3.len(ti);
        n = v3.norm(v3.add(v3.add(v3.norm(v3.sub(other, C)), li > 1e-6 ? v3.mul(ti, 1 / li) : [0, 0, 0]), v3.mul(jit, 4)));
        gp = v3.add(C, v3.mul(n, D.cR[inner]));
      }
      else { gp = v3.add(v3.lerp(pa, pb, 0.5), jit); n = v3.norm(v3.sub(other, pa)); }   // (no organelle to cross: halfway, along the link)
      const qi = v3.sub(gp, v3.mul(n, 0.03)), qo = v3.add(gp, v3.mul(n, 0.03));   // (a stitch about 0.06 long: short, yet seen)
      const di = dotAdd((inA ? a : b) + '|g' + k, inA ? a : b, qi, C, D.cR[inner]), dout = dotAdd((inA ? b : a) + '|g' + k, inA ? b : a, qo, [0, 0, 0], 0);
      return inA ? [di, dout] : [dout, di];
    }
    // a link's points: its two dots (a link through a gate: a short stitch through the membrane, gateSite); with arc, a
    // pick's link through a gate hops through the membrane in a short arc (the owner, 22 November 2026: "keep em short but
    // arcs where they make sense"), bowed sideways about a third as far as it is long
    function linkPts(k, out, arc) {
      const [da, db] = siteOf(k), pa = dotPos(da), pb = dotPos(db);
      if (!arc || NET.L.cls[k] !== 1) { out.push(pa, pb); return; }
      const d = v3.sub(pb, pa), n = v3.norm(d), t0 = perp(n), t1 = v3.cross(n, t0), w = mul(131 * k + 11)() * Math.PI * 2;
      const ctl = v3.add(v3.lerp(pa, pb, 0.5), v3.mul(v3.add(v3.mul(t0, Math.cos(w)), v3.mul(t1, Math.sin(w))), v3.len(d) * 0.7)), S = 6;
      const q = u => { const o = 1 - u; return [0, 1, 2].map(j => o * o * pa[j] + 2 * o * u * ctl[j] + u * u * pb[j]); };
      for (let i = 0; i < S; i++) out.push(q(i / S), q((i + 1) / S));
    }
    const linkCol = k => (NET.L.cls[k] ? CLS_COL[NET.L.cls[k]] : v3.lerp(PLACE_COL[lPlace[NET.L.a[k]]], PLACE_COL[lPlace[NET.L.b[k]]], 0.5));
    // links as line segments with the cell's route attributes (the focus and flag materials read only position and aCol);
    // dashed (a pick's links: dashes DASH_L to a unit, in their colours) and the ties between a protein's copies (fine
    // dots, DASH_T to a unit, a neutral light grey): the two styles told apart at a glance
    const DASH_L = 34, DASH_T = 120, TIE_COL = [0.86, 0.89, 0.93];
    function* linesGen(list, dashes, arc, dashed) {
      const segs = [], col = [], plA = [], plB = [], dash = [];
      for (let n = 0; n < list.length; n++) {
        if ((n & 15) === 15 && PNET.late()) yield;
        const k = list[n], n0 = segs.length, c = linkCol(k);
        linkPts(k, segs, arc);
        // (aDash: the distance along the link, in dashes, so an arc's pieces carry the dashes on)
        let run = 0;
        for (let j = n0; j < segs.length; j++) {
          col.push(c); plA.push(lPlace[NET.L.a[k]]); plB.push(lPlace[NET.L.b[k]]);
          if (dashed && (j & 1)) run += v3.len(v3.sub(segs[j], segs[j - 1])) * DASH_L;
          dash.push(dashed ? run : 0);
        }
      }
      for (const [da, db] of dashes || []) {
        const pa = dotPos(da), pb = dotPos(db), d = -v3.len(v3.sub(pb, pa)) * DASH_T;   // (negative: fine dots)
        segs.push(pa, pb); col.push(TIE_COL, TIE_COL); plA.push(0, 0); plB.push(0, 0); dash.push(0, d);
      }
      const V = segs.length, g = new THREE.BufferGeometry(), Pp = new Float32Array(V * 3), C = new Float32Array(V * 3), T = new Float32Array(V);
      segs.forEach((p, i) => { Pp.set(p, 3 * i); C.set(col[i], 3 * i); T[i] = i % 2; });
      g.setAttribute('position', new THREE.BufferAttribute(Pp, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
      g.setAttribute('aT', new THREE.BufferAttribute(T, 1)); g.setAttribute('aRv', new THREE.BufferAttribute(new Float32Array(V), 1));
      g.setAttribute('aDash', new THREE.BufferAttribute(new Float32Array(dash), 1));
      g.setAttribute('aPlA', new THREE.BufferAttribute(new Float32Array(plA), 1)); g.setAttribute('aPlB', new THREE.BufferAttribute(new Float32Array(plB), 1));
      for (const k of ['aScA', 'aMdA', 'aScB', 'aMdB']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(V), 1));
      return { g, pieces: V / 2 };
    }
    const linesGeo = (...a) => PNET.run(linesGen(...a));
    // dots i0 .. i1 as a Points geometry with the cell's ten attributes
    const dotsGeo = (i0, i1) => dotsGeoOf(D.loc.slice(i0, i1), D.pos.slice(3 * i0, 3 * i1), i0);
    // (any locations at any points: the complexes' own dots too; a generator for a drawing made in slices)
    const dotsGeoOf = (locs, pos, i0 = 0) => PNET.run(dotsGeoGen(locs, pos, i0));
    function* dotsGeoGen(locs, pos, i0) {
      const ND = locs.length, pg = new THREE.BufferGeometry(), f = () => new Float32Array(ND), lmax = Math.log1p(maxDeg);
      const at = { aIdx: f(), aProt: f(), aRand: f(), aPlace: f(), aDeg: f(), aMulti: f(), aScen: f(), aMode: f(), aFocus: f(), aSize: f() };
      const r = mul(i0 + 11);
      for (let k = 0; k < ND; k++) {
        if ((k & 255) === 255 && PNET.late()) yield;
        const loc = locs[k], p = lProt[loc], dg = degP[p];
        at.aIdx[k] = i0 + k; at.aProt[k] = p; at.aRand[k] = r(); at.aPlace[k] = lPlace[loc];
        at.aDeg[k] = Math.log1p(dg) / lmax; at.aMulti[k] = l1(p) - l0(p); at.aSize[k] = 3.0 + 5.0 * Math.sqrt(dg / maxDeg);
      }
      pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      for (const [k, a] of Object.entries(at)) pg.setAttribute(k, new THREE.BufferAttribute(a, 1));
      return pg;
    }
    // with kind k of evidence (-1: any)
    const hasKind = (i, k) => k < 0 || (P.kind[i] >> k & 1) === 1;
    // the drawn objects: NET's own, in the set's group while this network is the one shown (NET.shown)
    const OBJ = ['dotsZ', 'dots', 'routes', 'flags', 'flagsG'];
    // The drawings made, kept (DC, by drawKey): each one's five objects (o), NET's counts for it (f), its judgement (J)
    // and its dots (D's lists, by reference: a pick adds dots after nMain while it is shown, and the next setFocus takes
    // them away again). At most DRAWN_MAX, the least recently used let go first (its buffers freed), never the one shown:
    // a jump back to a drawing made before only puts it up again. The one shown is always among them.
    const DC = new Map(), JF = ['g', 'sd', 'L', 'lFace', 'lSp'], DF = ['pos', 'loc', 'cC', 'cR', 'keys', 'key'];
    const take = (o, ks) => { const r = {}; for (const k of ks) r[k] = o[k]; return r; };
    const unmake = o => { for (const k of OBJ) if (o[k]) set.group.remove(o[k]); for (const k of ['dots', 'routes', 'flags']) if (o[k]) o[k].geometry.dispose(); };
    function keep(s) {
      const was = DC.get(s.key);
      if (was && was !== s && was.o.dots !== NET.dots) unmake(was.o);
      DC.delete(s.key); DC.set(s.key, s);
      for (const [k, x] of DC) { if (DC.size <= DRAWN_MAX) break; if (x !== s && x.o.dots !== NET.dots) { DC.delete(k); unmake(x.o); AH.idle = false; } }
    }
    // make what is drawn for show, g, kind, sd and top links at most (a generator: run at once, or in slices, PNET.T): D
    // filled afresh and NET's judgement set (NET.busy meanwhile: no pick reads the dots being made), what is drawn left as
    // it is; kept (DC) and given back, for use() to put up
    function* make(show, g, kind, sd, top) {
      NET.busy = true; NET.made++;
      D.pos = []; D.loc = []; D.cC = []; D.cR = []; D.keys = []; D.key = new Map();
      yield* judgeAll(g, sd);
      // the background: the most important links of the kinds on show, top at most, shared between the verdicts in
      // proportion to their counts and the possible ones between the places (PNET.select: share, shareKinds)
      const sel = yield* PNET.selectGen(P, NET.L, ORDER, lPlace, show, kind, top), { list, flagged } = sel;
      yield;
      // the dots: every listed location's own (and with the grey links, every protein without a place outside the
      // cell), then the ones the background's links add
      for (let l = 0; l < NLOC; l++) { if ((l & 15) === 15 && PNET.late()) yield; dotOf(l); }
      const nOwn = D.loc.length;
      if (show >= 3) for (let l = NLOC; l < NALL; l++) { if ((l & 15) === 15 && PNET.late()) yield; dotOf(l); }
      const nOut = D.loc.length - nOwn;
      const rg = yield* linesGen(list), fg = flagged.length ? yield* linesGen(flagged) : null;   // (their dots are added here)
      const nMain = D.loc.length, dg = yield* dotsGeoGen(D.loc.slice(0, nMain), D.pos.slice(0, 3 * nMain), 0);
      const dots = new THREE.Points(dg, nodeMat); dots.renderOrder = 5; dots.frustumCulled = false;
      const routes = new THREE.LineSegments(rg.g, routeMat); routes.renderOrder = 5.5; routes.frustumCulled = false;
      const dotsZ = new THREE.Points(dots.geometry, nodeZMat); dotsZ.renderOrder = 4.9; dotsZ.frustumCulled = false;
      // (links through a gate and impossible ones in a draw of their own, at full strength: under the pale cytosol's they
      // would not show)
      let flags = null, flagsG = null;
      if (fg) { flags = new THREE.LineSegments(fg.g, flagMat); flags.renderOrder = 6; flags.frustumCulled = false;
        flagsG = new THREE.LineSegments(fg.g, flagGhost); flagsG.renderOrder = 4.8; flagsG.frustumCulled = false; }
      const s = { key: drawKey(show, g, kind, sd, top), o: { dots, routes, dotsZ, flags, flagsG }, J: take(NET, JF), D: take(D, DF),
        f: { nMain, show, kind, top, nOwn, nOut, tally: sel.tally, notC: sel.notC, unpl: sel.unpl, bg: list.concat(flagged), drawn: list.length + flagged.length, drawnBy: sel.drawnBy,
          pieces: rg.pieces + (fg ? fg.pieces : 0), ms: 0 } };
      keep(s);
      return s;
    }
    // a drawing put up in place of what is drawn (that one stays kept, DC), and with it a pick's, made again from the new
    // dots (fk '': the next setFocus also takes away the dots a pick added while this drawing was last shown)
    function use(s) {
      for (const k of OBJ) if (NET[k]) set.group.remove(NET[k]);
      NET.extra = drop(NET.extra); FO.mesh = drop(FO.mesh); CXL.dots = drop(CXL.dots); CXL.lines = drop(CXL.lines);
      Object.assign(D, s.D);
      Object.assign(NET, s.J, s.f, s.o, { fk: '', busy: false });
      trimD(NET.nMain);   // (dots a pick added while it was last shown go now, before anyone reads D)
      if (NET.shown) for (const k of OBJ) if (NET[k]) set.group.add(NET[k]);
      CXL.key = '';   // (the complexes' drawing follows the new dots)
      DC.delete(s.key); DC.set(s.key, s);   // (the most recently used last)
      if (set.onBuild) set.onBuild();
    }
    // what is drawn for show, g, kind, sd and top links at most: a drawing kept put up at once; else made (at once in the
    // story, in slices in explore mode: PNET.T; what was drawn stays until the new one is ready), one being made ahead
    // taken over where it is (ahead), and put up. NET.ms: how long its making took, whichever way it was put up (made at
    // once; in explore's slices from start to end; made ahead: its slices' own milliseconds), set only where it is made
    function* build(show, g, kind, sd, top) {
      const k = drawKey(show, g, kind, sd, top), t0 = performance.now();
      let s = DC.get(k), ms0 = 0, made = false;
      if (!s && AH.gen && AH.key === k) {
        const gen = AH.gen;
        if (AH.J) { Object.assign(NET, AH.J); Object.assign(D, AH.D); }
        ms0 = AH.ms; stopAhead(); NET.busy = true;
        s = yield* gen; made = true;
      }
      if (!s) { stopAhead(); s = yield* make(show, g, kind, sd, top); made = true; }
      if (made) s.f.ms = Math.round(ms0 + performance.now() - t0);
      use(s);
    }
    // The drawings the story will want (list: [{ t (story time), k (drawKey), show, g, kind, sd, top }], in time order),
    // made ahead in slices of ms a frame, the next one wanted after t first, so that the jump itself only puts it up
    // (build). Outside each slice NET and D hold what is drawn (put back in finally); the one being made waits between
    // slices in AH. A jump to one not yet made makes it at once there, as before (build takes over one under way).
    // Each one is made ahead at most once a list, and not at all if it was kept already when looked for (done), so a
    // drawing let go (DC's limit, explore mode's) is never made again and again; one whose making threw is not tried again
    // (no; both cleared when the network goes or forget). idle: nothing left to make (cleared when a list comes, a drawing
    // is let go or the network goes), so a frame then looks at nothing. A slice only after QUIET frames in a row whose own
    // update took under 1 ms (counted afresh after the set was away: a frame gap over 100 ms), so that no slice falls on
    // the frames where the cell comes in, or on a jump's.
    const AH = { key: '', gen: null, J: null, D: null, ms: 0, w: null, list: null, done: new Set(), no: new Set(), idle: false, quiet: 0, last: 0 };
    const QUIET = 30;
    const stopAhead = () => Object.assign(AH, { key: '', gen: null, J: null, D: null, ms: 0, w: null });
    const resetAhead = () => { stopAhead(); AH.done.clear(); AH.no.clear(); AH.idle = false; AH.quiet = 0; };
    // (own: the milliseconds the frame's update took before this; ms: the slice)
    function ahead(list, t, own, ms) {
      if (list !== AH.list) { resetAhead(); AH.list = list; }
      if (AH.idle) return;
      const now = performance.now();
      AH.quiet = now - AH.last > 100 || !(own < 1) ? 0 : AH.quiet + 1;
      AH.last = now;
      if (AH.quiet <= QUIET || !(ms > 0) || NET.busy || !NET.shown || !NET.dots) return;
      if (!AH.w) {
        const free = x => { if (DC.has(x.k)) { AH.done.add(x.k); return false; } return !AH.done.has(x.k) && !AH.no.has(x.k); };
        const w = list.find(x => x.t > t && free(x)) || list.find(free);
        if (!w) { AH.idle = true; return; }
        stopAhead(); AH.w = w; AH.key = w.k;
      }
      const back = take(NET, JF), bD = take(D, DF), t0 = performance.now();
      let s = null;
      PNET.T.until = t0 + ms;
      try {
        if (AH.J) { Object.assign(NET, AH.J); Object.assign(D, AH.D); }
        if (!AH.gen) AH.gen = make(AH.w.show, AH.w.g, AH.w.kind, AH.w.sd, AH.w.top);
        for (;;) { const r = AH.gen.next(); if (r.done) { s = r.value; break; } if (performance.now() > PNET.T.until) break; }
        if (!s) { AH.J = take(NET, JF); AH.D = take(D, DF); }
      } catch (e) {
        // (made ahead only to spare a jump: a failure here never reaches the frame; the jump makes it at once, as before)
        const k = AH.key;
        AH.no.add(k); stopAhead(); s = null;
        if (typeof console !== 'undefined') console.warn(`cell: the drawing ${k} made ahead failed: ${e && e.message}`);
      } finally {
        PNET.T.until = Infinity; AH.ms += performance.now() - t0;
        Object.assign(NET, back, { busy: false }); Object.assign(D, bD);
      }
      if (s) { s.f.ms = Math.round(AH.ms); AH.done.add(s.key); stopAhead(); }
    }
    // the drawings kept let go (their buffers freed) but the one shown, and any being made ahead
    function forget() { resetAhead(); for (const [k, x] of DC) if (x.o.dots !== NET.dots) { DC.delete(k); unmake(x.o); } }
    // this network shown (its drawing into the set's group) or not (every drawing of it gone: made again when it comes back)
    function showNet(on) {
      if (on === !!NET.shown) return;
      NET.shown = on;
      if (on) { for (const k of OBJ) if (NET[k]) set.group.add(NET[k]); NET.fk = ''; CXL.key = ''; return; }
      resetAhead();
      for (const x of DC.values()) unmake(x.o);
      DC.clear();
      for (const k of OBJ) NET[k] = null;
      NET.extra = drop(NET.extra); FO.mesh = drop(FO.mesh); CXL.dots = drop(CXL.dots); CXL.lines = drop(CXL.lines);
      NET.show = -1; NET.fk = ''; CXL.key = '';
    }

    // ------------------------------------------------------------ a pick: a protein or a place, and its links
    // A protein: its links of the kind on show, in their colours (possible in its places' colours, through a gate amber,
    // impossible red; grey ones when the grey links are on show, or always for a protein without a place), and dotted
    // ties between its locations' own dots; its partners stay bright, the rest dims (the cell's aFocus and uSel), and the
    // background fades. A place: its possible links inside it, the most important first, up to FOCUS_MAX, every other
    // place dimmed (the cell's uIso). Dots the pick needs beyond the background's: NET.extra.
    const FO = { mesh: null, info: null };
    // a location in words: with sides where its class is known (and how we know), else as the reading has it
    const sideText = l => {
      const pl = lPlace[l], c = S.cls[l], y = S.lay[l];
      const mem = pl === 5 ? `the ${y === 'i' ? 'inner' : 'outer'} mitochondrial membrane` : pl === 10 ? (y === 'p' ? 'a nuclear pore' : `the ${y === 'i' ? 'inner' : 'outer'} nuclear membrane`) : MEM_NAME[pl];
      const near = pl === 5 && y === 'i' ? 'the gap\'s' : pl === 10 && y === 'i' ? 'the nucleoplasm\'s' : 'the cytosol\'s';
      const far = pl === 5 ? (y === 'o' || y === 'g' ? SPACE_NAME[9] : SPACE_NAME[4]) : pl === 10 ? 'between the nuclear membranes' : pl === 9 ? 'outside the cell' : SPACE_NAME[INNER[pl]];
      const how = S.ev[l] === 'r' ? 'no signal to cross: a textbook rule' : S.by[l] === 't' ? 'UniProt, from its own build' : 'UniProt';
      const w = c === 2 ? (pl === 10 ? 'between the nuclear membranes' : `in ${far}`) : c === 3 ? `on ${mem}, ${near} side` : c === 4 ? `on ${mem}, its far side (${far})`
        : c === 5 ? `through ${mem} once` : c === 6 ? `through ${mem} several times` : 'secreted, outside the cell';
      return `${w} (${how})`;
    };
    const faceText = loc => {
      const pl = lPlace[loc], f = NET.lFace[loc];
      if (pl === 13) return 'no place in the Atlas';
      if (NET.sd && S.cls[loc] !== 255 && S.known(loc, NET.sd === 2)) return sideText(loc);
      const unk = NET.sd && S.cls[loc] !== 255 ? 'side not known, read ' + (NET.g ? 'generously: ' : 'strictly: ') : '';
      if (!f) return `${unk}in ${SPACE_NAME[INNER[pl]]}`;
      return `${unk}in the membrane, facing ${f === 3 ? `${SPACE_NAME[INNER[pl]]} and ${SPACE_NAME[OUTER[pl]]}` : SPACE_NAME[f === 1 ? INNER[pl] : OUTER[pl]]}`;
    };
    function setFocus(pp, pc, tie, cxp, pw = -1) {
      const key = `${NET.g}|${NET.sd}|${NET.show}|${NET.kind}|${pp}|${pc}|${tie}|${cxp}|${pw}`;
      if (key === NET.fk) return;
      NET.fk = key;
      FO.mesh = drop(FO.mesh); NET.extra = drop(NET.extra);
      trimD(NET.nMain);   // (dots a previous pick added go: the list keeps only the background's)
      const L = NET.L, links = [], ties = [], pwDots = [];
      FO.info = null;
      if (pp >= 0 && pp < NP) {
        const t = [0, 0, 0, 0], ev = new Array(7).fill(0), partners = new Set(), none = !P.pl[pp];
        let all = 0;
        for (let j = aOff[pp]; j < aOff[pp + 1]; j++) {
          const i = adj[j];
          all++;
          for (let k = 0; k < 7; k++) if (P.kind[i] >> k & 1) ev[k]++;
          if (!hasKind(i, NET.kind)) continue;
          t[L.cls[i]]++;
          if (P.la[i] !== P.lb[i]) partners.add(P.la[i] === pp ? P.lb[i] : P.la[i]);
          if (L.cls[i] < 3 || NET.show >= 3 || none) links.push(i);
        }
        links.splice(FOCUS_MAX);
        // its copies (cell_ties): every dot of the protein drawn, its own at its places, in each of MANY's organelles a
        // link needs, beside partners and at gates, joined by the shortest tree (Prim's), so each copy is tied to a near
        // one and none to all (the owner, 22 November 2026: "do we also show all of its copies with dotted lines?")
        for (let l = l0(pp); l < l1(pp); l++) dotOf(l);
        for (const k of links) siteOf(k);
        const cp = [];
        for (let d = 0; d < D.loc.length; d++) if (lProt[D.loc[d]] === pp) cp.push(d);
        if (tie && cp.length > 1) {
          const n = cp.length, best = new Float64Array(n).fill(Infinity), from = new Int32Array(n), done = new Uint8Array(n), X0 = cp.map(dotPos);
          const d2 = (a, b) => (X0[a][0] - X0[b][0]) ** 2 + (X0[a][1] - X0[b][1]) ** 2 + (X0[a][2] - X0[b][2]) ** 2;
          for (let it = 0, cur = 0; it < n - 1; it++) {
            done[cur] = 1;
            let nx = -1;
            for (let j = 0; j < n; j++) if (!done[j]) { const q = d2(cur, j); if (q < best[j]) { best[j] = q; from[j] = cur; } if (nx < 0 || best[j] < best[nx]) nx = j; }
            ties.push([cp[from[nx]], cp[nx]]); cur = nx;
          }
        }
        const places = [];
        for (let l = l0(pp); l < l1(pp); l++) places.push({ name: lPlace[l] < 13 ? PLACE_NAME[lPlace[l]] : '', face: faceText(l), main: !!(P.main[pp] >> lPlace[l] & 1) });
        FO.info = { kind: 'protein', p: pp, sym: P.sym[pp], none, places, copies: cp.length, ties: !!tie, rel: P.rel[pp], all, links: t[0] + t[1] + t[2] + t[3], drawn: links.length, t, ev, partners: partners.size, why: [0, 0],
          cx: S.ofProt[pp].slice().sort((a, b) => S.cx[b].members.length - S.cx[a].members.length) };
        for (let j = aOff[pp]; j < aOff[pp + 1]; j++) { const i = adj[j]; if (hasKind(i, NET.kind) && L.why[i]) FO.info.why[L.why[i] - 1]++; }
      } else if (pc >= 0 && pc < 13) {
        let here = 0;
        for (let l = 0; l < NLOC; l++) if (lPlace[l] === pc) here++;
        let inner = 0;
        for (let o = 0; o < E; o++) {
          const i = ORDER[o];
          if (L.cls[i] || lPlace[L.a[i]] !== pc || lPlace[L.b[i]] !== pc || !hasKind(i, NET.kind)) continue;
          inner++;
          if (links.length < FOCUS_MAX) links.push(i);
        }
        FO.info = { kind: 'place', place: pc, name: PLACE_NAME[pc], here, inner, shown: links.length };
      } else if (cxp >= 0 && cxp < S.cx.length) FO.info = cxInfo(cxp);   // (a complex: drawn by the complexes' layer)
      else if (pw >= 0 && pw < PW.length && PW[pw].ok) {
        // a pathway (sets/pathways.js): its members' own dots lit, the links among them of the kind on show in their
        // verdicts' colours (grey ones only when they are on show), the rest dimmed, as a protein's pick; counted here
        const W = PW[pw], mem = new Set(W.members), t = [0, 0, 0, 0], why = [0, 0], byPl = new Array(13).fill(0);
        for (const p of W.members) {
          for (let j = aOff[p]; j < aOff[p + 1]; j++) {
            const i = adj[j], q = P.la[i] === p ? P.lb[i] : P.la[i];
            if (q < p || !mem.has(q) || !hasKind(i, NET.kind)) continue;
            t[L.cls[i]]++;
            if (L.why[i]) why[L.why[i] - 1]++;
            if (L.cls[i] < 3 || NET.show >= 3) links.push(i);
          }
          for (let l = l0(p); l < l1(p); l++) {
            if (lPlace[l] < 13) byPl[lPlace[l]]++;
            if (P.pl[p] || NET.show >= 3) pwDots.push(dotOf(l));
          }
        }
        links.splice(FOCUS_MAX);
        const w = PATHWAYS[pw], where = byPl.map((c, k) => [k, c]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
        FO.info = { kind: 'pathway', n: pw, key: w.key, name: w.name, gloss: w.gloss, members: W.members.slice().sort((a, b) => degP[b] - degP[a] || a - b), missing: W.missing,
          placed: W.members.filter(p => P.pl[p]).length, t, why, links: t[0] + t[1] + t[2] + t[3], drawn: links.length, where: where.map(([k, c]) => ({ place: k, name: PLACE_NAME[k], n: c })) };
      }
      const geo = links.length || ties.length ? linesGeo(links, ties, true, !!(FO.info && FO.info.kind === 'protein')) : null;   // (adds the dots it needs)
      // the cell's own lights: the pick's dots bright (aFocus, all reached), the protein ringed (uSel), a place alone (uIso)
      const lit = new Set();
      for (const k of links) siteOf(k).forEach(d => lit.add(d));
      for (const [a, b] of ties) { lit.add(a); lit.add(b); }
      if (pp >= 0 && pp < NP) for (let l = l0(pp); l < l1(pp); l++) lit.add(dotOf(l));
      for (const d of pwDots) lit.add(d);
      const aF = NET.dots.geometry.attributes.aFocus;
      aF.array.fill(0);
      for (const d of lit) if (d < NET.nMain) aF.array[d] = 1;
      // (the picked protein's own dots, at its places: 2, ringed; its copies beside partners stay plain dots)
      const own = new Set();
      if (pp >= 0 && pp < NP) for (let l = l0(pp); l < l1(pp); l++) own.add(dotOf(l));
      for (const d of own) if (d < NET.nMain) aF.array[d] = 2;
      aF.needsUpdate = true;
      if (D.loc.length > NET.nMain) {
        const g = dotsGeo(NET.nMain, D.loc.length);
        g.attributes.aFocus.array.fill(1);
        for (const d of own) if (d >= NET.nMain) g.attributes.aFocus.array[d - NET.nMain] = 2;
        NET.extra = new THREE.Points(g, nodeMat); NET.extra.renderOrder = 5; NET.extra.frustumCulled = false; set.group.add(NET.extra);
      }
      const prot = !!(FO.info && (FO.info.kind === 'protein' || FO.info.kind === 'complex' || FO.info.kind === 'pathway')), place = !!(FO.info && FO.info.kind === 'place');
      NU.uFocus.value = prot ? 1 : 0; NU.uPathProg.value = prot ? 10 : 0; NU.uSel.value = prot ? pp : -1; NU.uIso.value = place ? pc : -1;
      RU.uFocus.value = prot ? 1 : 0; RU.uIso.value = place ? pc : -1;
      NET.flagK = prot || place ? 0.15 : 0.6;   // (0.6: dense amber through the nucleus reads without burning)
      if (geo) {
        // (fainter as there are more of them, so a busy place does not burn white: 0.85 up to 200 lines, about 0.27 at 2,000)
        focusMat.uniforms.uK.value = 0.85 * Math.min(1, Math.sqrt(200 / Math.max(1, links.length)));
        FO.mesh = new THREE.LineSegments(geo.g, focusMat); FO.mesh.renderOrder = 7; FO.mesh.frustumCulled = false;
        set.group.add(FO.mesh);
      }
      if (set.onFocus) set.onFocus();
    }
    // ------------------------------------------------------------ complexes (PSIDES.cx, the Complex Portal's)
    // A complex is drawn as its placed members, each a dot of its own, gathered on a small disk where the complex sits and
    // held in one outline (a ring): inside a space (the disk in it), on a face or through a membrane (the disk on the
    // membrane at one of its members' own dot, each member off the skin by the side it reaches), or listed apart (a disk
    // in each space its members are listed in, the biggest first, joined by a tie: amber one gate apart, red no way to
    // meet). Its links inside it in their verdicts' colours. One Points draw and one LineSegments draw for all drawn.
    const CX_EX = ['39S mitochondrial large ribosomal subunit', 'COPII vesicle coat complex', 'Nuclear pore complex', 'Mitochondrial proton-transporting ATP synthase complex', '26S proteasome complex']
      .map(n => S.cx.findIndex(c => c.name === n));
    const CXL = { key: '', dots: null, lines: null, at: {} };
    // a protein's spaces in the judgement on show (its locations' together)
    const protSp = p => { let m = 0; for (let l = l0(p); l < l1(p); l++) m |= NET.lSp[l]; return m; };
    // a complex's position in the judgement on show (PSIDES.cxPos; without sides from the Atlas's places alone): kind 0
    // inside a space, 1 on a face, 2 through a membrane, 3 cannot meet, 4 too few placed; gate: kind 3 a gate apart
    function cxPosNow(n) {
      const c = S.cx[n];
      if (NET.sd) { const r = S.cxPos(c, NET.g === 1, NET.sd === 2); return Object.assign(r, { gate: r.kind === 3 && S.cxGate(c, NET.g === 1, NET.sd === 2) }); }
      const placed = c.members.filter(p => P.pl[p]);
      if (placed.length < 2) return { kind: 4, site: -1 };
      let common = 1023, gate = true;
      for (const p of placed) common &= protSp(p);
      if (common) return { kind: 0, site: 31 - Math.clz32(common & -common) };
      for (const a of placed) for (const b of placed) if (a < b && pairJ(protSp(a), protSp(b)) === 2) gate = false;
      return { kind: 3, site: -1, gate };
    }
    // the membrane a skin location's dot is on: its inner and outer spaces (the side its outward normal points to)
    const skinSides = l => { const pl = lPlace[l], y = S.lay[l]; return pl === 5 ? (y === 'i' ? [4, 9] : [9, 0]) : pl === 9 ? [0, 8] : pl === 10 ? [1, 0] : [INNER[pl], 0]; };
    // the outward normal of a skin at point q (place pl)
    const skinNormal = (pl, q) => {
      if (pl === 9) return v3.norm([q[0] / CELL.pm[0] ** 2, q[1] / CELL.pm[1] ** 2, q[2] / CELL.pm[2] ** 2]);
      if (pl === 5) {
        const m = CELL.mitos.reduce((b, o) => (v3.len(v3.sub(o.c, q)) < v3.len(v3.sub(b.c, q)) ? o : b)), d = v3.sub(q, m.c), x = v3.dot(d, m.axis);
        return v3.norm(v3.add(v3.mul(m.axis, x / (m.a * m.a)), v3.mul(v3.sub(d, v3.mul(m.axis, x)), 1 / (m.b * m.b))));
      }
      if (MANY[pl]) { const o = MANY[pl].reduce((b, o) => (v3.len(v3.sub(o.c, q)) < v3.len(v3.sub(b.c, q)) ? o : b)); return v3.norm(v3.sub(q, o.c)); }
      return v3.norm(v3.sub(q, CELL.nuc.c));
    };
    // the groups a complex is drawn as: [{ space, members, c (centre), u, v (in its disk), ru, rv, n (normal), off (each
    // member's height off the disk), ring (the outline's height) }]
    function cxGroups(n) {
      const c = S.cx[n], pos = cxPosNow(n), placed = c.members.filter(p => P.pl[p]).sort((a, b) => degP[b] - degP[a] || a - b), carry = NET.sd === 2;
      if (pos.kind === 4) return { pos, groups: [] };
      const groups = [];
      if (pos.kind !== 3) groups.push({ space: pos.site < 10 ? pos.site : S.MEMS[pos.site - 10][1], members: placed });
      else for (let left = placed; left.length;) {
        const cnt = new Array(10).fill(0);
        for (const p of left) { const m = protSp(p); for (let k = 0; k < 10; k++) if (m >> k & 1) cnt[k]++; }
        const best = cnt.indexOf(Math.max(...cnt));
        if (!cnt[best]) break;   // (a member reaching no space: none left to group, so the loop ends)
        groups.push({ space: best, members: left.filter(p => protSp(p) >> best & 1) });
        left = left.filter(p => !(protSp(p) >> best & 1));
      }
      for (const G of groups) {
        // a member's dot on a membrane that reaches the group's space (spanning: one through it first; on a face: on it)
        let skin = -1, dot = -1;
        if (pos.kind === 1 || pos.kind === 2) for (const want of pos.kind === 2 ? [[5, 6], [3, 4]] : [[3, 4], [5, 6]]) {
          for (const p of G.members) for (let l = l0(p); l < l1(p) && skin < 0; l++) {
            const two = pos.site >= 10 ? 1 << S.MEMS[pos.site - 10][0] | 1 << S.MEMS[pos.site - 10][1] : 1 << pos.site;
            if (S.cls[l] !== 255 && NET.sd && S.known(l, carry) && want.includes(S.cls[l]) && NET.lSp[l] & two) skin = l;
          }
          if (skin >= 0) break;
        }
        if (skin < 0) {   // (inside a space: the best connected member's own dot there, a soluble one first)
          let bs = -1;
          for (const p of G.members) for (let l = l0(p); l < l1(p); l++) if (NET.lSp[l] >> G.space & 1) { const sc = (sol(l) ? 1e6 : 0) + degP[p]; if (sc > bs) { bs = sc; dot = l; } }
        }
        const k = G.members.length, r = 0.008 + 0.0042 * Math.sqrt(k);
        const l = skin >= 0 ? skin : dot, pl = lPlace[l], at = dotPos(dotOf(l));
        let c0 = at, n0 = v3.norm(at.some(x => x) ? at : [0, 0, 1]), u, ru = r, rv = r;
        if (skin >= 0) n0 = skinNormal(pl, at);
        else if (pl === 5) {   // (in a mitochondrion: at its middle, the disk along its long axis, kept inside the space)
          const m = CELL.mitos[lInst[l]], side = v3.norm(v3.sub(c0 = m.c.slice(), [0, 0, 0]));
          u = m.axis; n0 = v3.norm(v3.sub(side, v3.mul(u, v3.dot(side, u))));
          ru = Math.min(r * 1.4, m.a * (G.space === 9 ? 0.75 : 0.5)); rv = Math.min(r, m.b * (G.space === 9 ? 0.6 : 0.36));
          if (G.space === 9) c0 = v3.add(c0, v3.mul(n0, m.b * (1 + MITO_IN) / 2));
        } else if (MANY[pl]) { const o = MANY[pl][lInst[l]]; c0 = o.c.slice(); ru = rv = Math.min(r, o.r * 0.6); }
        else if (pl === 1 || pl === 2) {   // (in the nucleus: pulled in so the disk stays inside it)
          const d = v3.sub(at, CELL.nuc.c), lim = CELL.nuc.r * 0.8 - r;
          if (v3.len(d) > lim) c0 = v3.add(CELL.nuc.c, v3.mul(v3.norm(d), lim));
        }
        if (!u) u = perp(n0);
        const v = v3.cross(n0, u);
        // each member's height: on a skin, by the sides it reaches (both: on the skin, through it)
        const [sIn, sOut] = skin >= 0 ? skinSides(skin) : [0, 0], d = pl === 5 ? 0.0035 : 0.006;
        G.off = G.members.map(p => { if (skin < 0) return 0; const m = protSp(p), i = m >> sIn & 1, o = m >> sOut & 1; return i && o ? 0 : o ? d : i ? -d : 0; });
        Object.assign(G, { c: c0, u, v, n: n0, ru, rv, ring: pos.kind === 1 ? G.off.reduce((s, x) => s + x, 0) / k : 0 });
      }
      // (listed apart in the nucleoplasm and the cytosol, the commonest case: the two parts face each other across the
      // nuclear envelope, as a link through a gate is drawn at its gate, so their tie is a short stitch through it)
      const gn = groups.find(G => G.space === 1), gc = groups.find(G => G.space === 0);
      if (gn && gc) {
        const d = v3.norm(v3.sub(gn.c, CELL.nuc.c)), R = CELL.nuc.r;
        gn.c = v3.add(CELL.nuc.c, v3.mul(d, R - 0.03 - Math.max(gn.ru, gn.rv))); gc.c = v3.add(CELL.nuc.c, v3.mul(d, R + 0.03 + Math.max(gc.ru, gc.rv)));
        for (const G of [gn, gc]) { G.n = d; G.u = perp(d); G.v = v3.cross(d, G.u); }
      }
      return { pos, groups };
    }
    // where each member of complex n is drawn (protein -> point) and its groups, worked out once per judgement
    function cxLayout(n) {
      const key = `${NET.g}|${NET.sd}|${n}`;
      if (CXL.at[n] && CXL.at[n].key === key) return CXL.at[n];
      const { pos, groups } = cxGroups(n), at = new Map(), grp = new Map();
      for (const [gi, G] of groups.entries()) G.members.forEach((p, i) => {
        grp.set(p, gi);
        const rad = Math.sqrt((i + 0.5) / G.members.length), th = i * 2.39996;
        at.set(p, v3.add(G.c, v3.add(v3.add(v3.mul(G.u, G.ru * rad * Math.cos(th)), v3.mul(G.v, G.rv * rad * Math.sin(th))), v3.mul(G.n, G.off[i]))));
      });
      return (CXL.at[n] = { key, pos, groups, at, grp });
    }
    // the complexes drawn: list (complex numbers)
    function cxDraw(list) {
      const key = `${NET.g}|${NET.sd}|${list.join(',')}`;
      if (key === CXL.key) return;
      CXL.key = key;
      CXL.dots = drop(CXL.dots); CXL.lines = drop(CXL.lines);
      if (!list.length) return;
      const locs = [], pos = [], seg = [], col = [], line = (a, b, c) => { seg.push(...a, ...b); col.push(...c, ...c); };
      for (const n of list) {
        const { pos: ps, groups, at, grp } = cxLayout(n), mem = new Set(S.cx[n].members);
        for (const [p, q] of at) { let l = l0(p); for (let x = l0(p); x < l1(p); x++) if (groups.some(G => G.members.includes(p) && NET.lSp[x] >> G.space & 1)) { l = x; break; } locs.push(l); pos.push(...q); }
        groups.forEach((G, gi) => {
          const rc = CX_COL[ps.kind] || CX_COL[0], R = 24, pt = a => v3.add(G.c, v3.add(v3.add(v3.mul(G.u, 1.25 * G.ru * Math.cos(a) + 0.003 * Math.cos(a)), v3.mul(G.v, 1.25 * G.rv * Math.sin(a) + 0.003 * Math.sin(a))), v3.mul(G.n, G.ring)));
          for (let j = 0; j < R; j++) line(pt(2 * Math.PI * j / R), pt(2 * Math.PI * (j + 1) / R), rc);
          if (gi) line(groups[0].c, G.c, ps.gate ? CLS_COL[1] : CLS_COL[2]);   // (listed apart: a tie to the first, amber or red)
        });
        // its links inside it, in their verdicts' colours (listed apart: those inside each part; the tie stands for the rest)
        for (const p of mem) if (at.has(p)) for (let j = aOff[p]; j < aOff[p + 1]; j++) {
          const i = adj[j], q = P.la[i] === p ? P.lb[i] : P.la[i];
          if (q <= p || !mem.has(q) || !at.has(q) || grp.get(p) !== grp.get(q)) continue;
          line(at.get(p), at.get(q), NET.L.why[i] === 1 ? CLS_COL[3] : linkCol(i));
        }
      }
      const pg = dotsGeoOf(locs, pos);
      pg.attributes.aFocus.array.fill(1);
      CXL.dots = new THREE.Points(pg, cxDotMat); CXL.dots.renderOrder = 7.4; CXL.dots.frustumCulled = false;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(col), 3));
      CXL.lines = new THREE.LineSegments(g, lineMat); CXL.lines.renderOrder = 7.5; CXL.lines.frustumCulled = false;
      set.group.add(CXL.dots, CXL.lines);
    }
    // a complex in words and numbers, for the Pick tab: its members, where it sits, its links and their verdicts
    const CX_POS = ['inside a space', 'on a face of a membrane', 'through a membrane', 'listed apart', 'fewer than two members with a place'];
    function cxInfo(n) {
      const c = S.cx[n], L = cxLayout(n), mem = new Set(c.members), t = [0, 0, 0, 0];
      for (const p of mem) for (let j = aOff[p]; j < aOff[p + 1]; j++) { const i = adj[j], q = P.la[i] === p ? P.lb[i] : P.la[i]; if (q > p && mem.has(q)) t[NET.L.cls[i]]++; }
      const where = L.pos.kind === 3 ? `listed apart: ${L.groups.map(G => `${fmt(G.members.length)} in ${SPACE_NAME[G.space]}`).join(', ')} (${L.pos.gate ? 'one gate apart' : 'no way to meet'})`
        : L.pos.kind === 4 ? CX_POS[4] : L.pos.site >= 10 ? `${CX_POS[L.pos.kind]}, between ${SPACE_NAME[S.MEMS[L.pos.site - 10][0]]} and ${SPACE_NAME[S.MEMS[L.pos.site - 10][1]]}`
        : `${CX_POS[L.pos.kind]}${L.pos.kind ? ', all its members reaching' : ':'} ${SPACE_NAME[L.pos.site]}`;
      return { kind: 'complex', n, ac: 'CPX-' + c.ac, name: c.name, members: c.members.slice().sort((a, b) => degP[b] - degP[a]), placed: c.members.filter(p => P.pl[p]).length, missing: c.missing, pos: L.pos.kind, gate: !!L.pos.gate, where, t };
    }
    // the background's dot a ray passes closest to (in the set's own frame), or -1
    const inv = new THREE.Matrix4(), ray = new THREE.Ray(), pq = new THREE.Vector3(), pd = new THREE.Vector3();
    function pickCopy(rc) {
      if (!NET.dots) return -1;
      inv.copy(set.group.matrixWorld).invert();
      ray.copy(rc.ray).applyMatrix4(inv);
      let best = -1, bs = Infinity;
      const Pd = D.pos;
      for (let c = 0; c < NET.nMain; c++) {
        pq.set(Pd[3 * c], Pd[3 * c + 1], Pd[3 * c + 2]);
        const t = pd.copy(pq).sub(ray.origin).dot(ray.direction);
        if (t <= 0) continue;
        const d = ray.distanceSqToPoint(pq), rr = 0.008 + 0.012 * t;   // (reach grows with distance, as a dot's size on screen)
        if (d < rr * rr) { const sc = d / (rr * rr) + t * 0.15; if (sc < bs) { bs = sc; best = c; } }
      }
      return best;
    }
    // the background as drawn for show (built at once if it is not): its dots (positions, protein, place) and its links
    // (two dots each, a class and a colour), for the story's hairball
    function netData(show) {
      if (NET.busy || NET.show !== show || NET.g !== 0 || NET.kind !== -1 || NET.sd !== 2 || NET.top !== 2000) PNET.run(build(show, 0, -1, 2, 2000));
      const n = NET.nMain, prot = new Uint16Array(n), place = new Uint8Array(n), bg = NET.bg, ab = new Int32Array(2 * bg.length), cls = new Uint8Array(bg.length), col = new Float32Array(3 * bg.length);
      for (let i = 0; i < n; i++) { prot[i] = lProt[D.loc[i]]; place[i] = lPlace[D.loc[i]]; }
      bg.forEach((k, j) => { const [a, b] = siteOf(k); ab[2 * j] = a; ab[2 * j + 1] = b; cls[j] = NET.L.cls[k]; col.set(linkCol(k), 3 * j); });
      return { n, pos: Float32Array.from(D.pos.slice(0, 3 * n)), prot, place, ab, cls, col, tally: NET.tally.slice(), drawnBy: NET.drawnBy.slice() };
    }
    // the network as drawn, for the export to wwiznet (src/sets/pwiz.js): every location's own dot (the listed ones are
    // the first NLOC dots, in order; a protein without a place where its dot stands outside the cell), each link's
    // judgement and two locations, the links drawn, and the colours the cell uses
    function wizData() {
      const pos = new Float64Array(3 * NALL);
      for (let l = 0; l < NALL; l++) pos.set(l < NLOC ? dotPos(l) : spot(13, 0, mul(31 * l + 1), 0)[0], 3 * l);
      return { P, S, com: grp ? opt.com : null, own: !!opt.own, lim: Object.assign({}, opt.lim), g: NET.g, sd: NET.sd, show: NET.show, kind: NET.kind, top: NET.top,
        NLOC, NALL, lProt, lPlace, uLoc, pos, L: NET.L, drawn: NET.bg.slice(), degP, cxEx: CX_EX.slice(), placeCol: PLACE_COL, clsCol: CLS_COL, tieCol: TIE_COL,
        kindNames: P.kindNames || KIND_NAME, placeNames: PLACE_NAME };
    }
    const copy = c => { if (NET.busy || !NET.dots || !(c >= 0 && c < NET.nMain)) return null; const l = D.loc[c]; return { prot: lProt[l], sym: P.sym[lProt[l]], place: lPlace[l], deg: degP[lProt[l]], face: faceText(l), pos: dotPos(c) }; };
    Object.assign(NET, { P, S, N: NP, E, opt });
    const objs = () => [[...OBJ.map(k => NET[k]), NET.extra, FO.mesh], [CXL.dots, CXL.lines]];
    // (for tests: the drawings kept, the least recently used first, the one being made ahead, those made ahead since the
    // list came, whether nothing is left to make, and how many dots D lists now)
    const kept = () => ({ keys: [...DC.keys()], making: AH.key, done: [...AH.done], idle: AH.idle, n: D.loc.length });
    return { P, S, NET, NP, BYSYM, degP, uLoc, CX_EX, PW, build, ahead, forget, kept, showNet, setFocus, cxDraw, cxLayout, pickCopy: rc => (NET.busy ? -1 : pickCopy(rc)), focus: () => FO.info, netData, wizData, copy, spot, objs };
  }

  // ------------------------------------------------------------ which network is drawn, and its limits
  // The story's: the map with every limit at its default (the generator's communities and layout, as v205). The
  // Network tab's limits (cell_sup, cell_rel, cell_pls, cell_grp, cell_top) and a network chosen on the page (cell_own,
  // set by api().own) make others: their model (PNET.limit), their communities (PNET.communities, found again in the
  // page) and their drawing, each kept (NETS) so going back is quick. In the story everything is built at once; in explore
  // mode (cell_live) in slices of a few milliseconds a frame (JOB), what was drawn staying until the new one is ready.
  const BASE = { P: PDATA, S: PSIDES };
  const OWN = { base: null, id: 0 };
  const MODELS = new Map(), NETS = new Map();
  let cur = null, JOB = null;
  const KEEP = 4;   // (networks kept drawn-ready besides the story's)
  // the story's drawings, made ahead (api().keep): [{ t, k, show, g, kind, sd, top }] in time order, all of network nk
  let AHEAD = { nk: '', list: [] };
  const trim = (m, k0) => { while (m.size > KEEP) { const k = [...m.keys()].find(k => k !== k0 && !k.startsWith('b|0|31|8191|1')); if (k === undefined) break; m.delete(k); } };
  // a network's model within the limits: { P, S, com } (com: each location's community; null until found)
  function* modelFor(own, lim, grp, J) {
    const base = own ? OWN.base : BASE, mk = `${own ? 'o' + OWN.id : 'b'}|${lim.sup}|${lim.rel}|${lim.pls}`;
    let M = MODELS.get(mk);
    if (!M) { J.stage = 'limits'; const L = yield* PNET.limitGen(base, lim); M = { P: L.P, S: L.S, com: L === BASE ? PDATA.com : null }; MODELS.set(mk, M); trim(MODELS, mk); yield; }
    if (grp && !M.com) {
      J.stage = 'grouping';
      const g = PNET.communities(M.P);
      let r;
      while (!(r = g.next()).done) { J.frac = r.value || J.frac; yield; }
      M.com = r.value;
    }
    return M;
  }
  // (the generator's last value is its result: taken as it ends)
  function* job(w, J) {
    const nk = `${w.own ? 'o' + OWN.id : 'b'}|${w.lim.sup}|${w.lim.rel}|${w.lim.pls}|${w.grp}`;
    let net = NETS.get(nk);
    if (!net) {
      const M = yield* modelFor(w.own, w.lim, w.grp, J);
      J.stage = 'arranging';
      net = makeNet(M.P, M.S, { grp: w.grp, com: M.com, own: w.own, lim: Object.assign({}, w.lim) });
      NETS.set(nk, net); trim(NETS, nk);
      yield;
    }
    const N = net.NET;
    J.stage = 'drawing';
    if (N.busy || N.show !== w.show || N.g !== w.g || N.kind !== w.kind || N.sd !== w.sd || N.top !== w.top) yield* net.build(w.show, w.g, w.kind, w.sd, w.top);
    if (cur !== net) { if (cur) cur.showNet(false); net.showNet(true); cur = net; }
  }

  // the limits now: cell_sup (a step of the network's support steps), cell_rel (the reliability levels counted, bits 0
  // to 4), cell_pls (the places counted, 13 bits), cell_grp (communities), cell_top (links drawn at most)
  const TOPS = [500, 1000, 2000, 4000, 8000];   // (8,000 at most: measured, SPEC.md "Your own network")
  const want = S => ({ own: S.cell_own > 0.5 && !!OWN.base, lim: { sup: Math.max(0, Math.round(S.cell_sup)), rel: Math.round(S.cell_rel) & 31, pls: Math.round(S.cell_pls) & 8191 },
    grp: S.cell_grp > 0.5, show: clamp(Math.round(S.cell_show), 0, 3), g: S.cell_faces > 0.5 ? 1 : 0, kind: clamp(Math.round(S.cell_kind), -1, 6), sd: clamp(Math.round(S.cell_sides), 0, 2),
    top: TOPS.includes(Math.round(S.cell_top)) ? Math.round(S.cell_top) : 2000 });
  const wkey = w => JSON.stringify(w) + (w.own ? OWN.id : '');
  // (milliseconds of work a frame in explore mode: 4 on a page; 2 in a headset (v236), whose frame at 120 Hz is 8.3 ms)
  const slice = () => (typeof GL !== 'undefined' && GL.renderer && GL.renderer.xr && GL.renderer.xr.isPresenting ? 2 : 4);
  // the network wanted drawn: at once (the story), or a slice a frame (explore mode), a job on the network shown
  // running to its end before the next starts (it rebuilds that network's dots in place)
  // (the network shown, made at once the first time it is asked for: the story's)
  const cc = () => cur || (follow(want(set.params), false), cur);
  const netKey = w => `${w.own ? 'o' + OWN.id : 'b'}|${w.lim.sup}|${w.lim.rel}|${w.lim.pls}|${w.grp}`;
  function follow(w, live) {
    const k = wkey(w);
    if (!JOB && cur && cur.key === k) return;
    if (!live) { JOB = null; PNET.run(job(w, {})); cur.key = k; return; }
    // (a new job, unless the one under way rebuilds the network shown: that one finishes first)
    if (!JOB || (JOB.key !== k && !JOB.locked)) { const J = { key: k, stage: '', frac: 0, ms: 0, locked: !!cur && NETS.get(netKey(w)) === cur }; J.gen = job(w, J); JOB = J; }
    const J = JOB, t0 = performance.now();
    PNET.T.until = t0 + slice();
    try {
      while (performance.now() <= PNET.T.until) if (J.gen.next().done) { cur.key = J.key; JOB = null; break; }
    } finally { PNET.T.until = Infinity; J.ms += performance.now() - t0; }
    if (set.onProgress) set.onProgress(JOB);
  }

  return Object.assign(set, {
    // cell_ties: a picked protein's copies joined by fine dots (1) or not (0)
    // cell_sides: 0 none, 1 UniProt's named sides, 2 carried too (the story's); cell_cxs: the story's example complexes
    // (bits, CX_EX's order), cell_cxp: a complex picked (-1 none), cell_cxon: every complex (or a picked protein's) drawn,
    // cell_cxa: how strongly the complexes show; the limits (cell_top ... cell_grp, above), cell_own: the network chosen
    // on this page drawn instead of the map, cell_live: build in slices (explore mode); cell_pw: an example pathway
    // picked (PATHWAYS' number, sets/pathways.js; -1 none)
    params: { cell_a: 1, cell_shell: 1, cell_net: 1, cell_amb: 1, cell_red: 1, cell_show: 0, cell_faces: 0, cell_sides: 2, cell_kind: -1, cell_pp: -1, cell_pc: -1, cell_ties: 1,
      cell_cxs: 0, cell_cxp: -1, cell_cxon: 0, cell_cxa: 1, cell_top: 2000, cell_sup: 0, cell_rel: 31, cell_pls: 8191, cell_grp: 1, cell_own: 0, cell_live: 0, cell_pw: -1 },
    update(S, t) {
      const t0 = performance.now(), live = S.cell_live > 0.5;
      follow(want(S), live);
      const C = cur, N = C.NET, pp = Math.round(S.cell_pp), cxp = Math.round(S.cell_cxp), cxs = Math.round(S.cell_cxs), CX = C.S.cx, pw = Math.round(S.cell_pw);
      if (!N.busy) {
        C.setFocus(pp, Math.round(S.cell_pc), S.cell_ties > 0.5 ? 1 : 0, cxp, pw);
        // (the complexes drawn: the story's examples, a picked one, and with cell_cxon every one, or a picked protein's)
        const cl = new Set(C.CX_EX.filter((n, k) => n >= 0 && cxs >> k & 1));
        if (cxp >= 0 && cxp < CX.length) cl.add(cxp);
        if (S.cell_cxon > 0.5) { if (pp >= 0 && pp < C.NP) C.S.ofProt[pp].forEach(n => cl.add(n)); else if (cxp < 0 && pw < 0 && Math.round(S.cell_pc) < 0) CX.forEach((c, n) => cl.add(n)); }
        C.cxDraw([...cl].sort((a, b) => a - b));
      }
      const sh = clamp(S.cell_shell, 0, 1);
      shells.visible = sh > 0.01;
      for (const m of shellMats) m.uniforms.uK.value = sh;
      // (cell_net: the dots and links, all or none; the story keeps the cell empty until the interactome comes in)
      const net = clamp(S.cell_net, 0, 1);
      NU.uAlpha.value = net; RU.uAlpha.value = 0.55 * net; flagMat.uniforms.uK.value = N.flagK * net;
      flagMat.uniforms.uAmb.value = clamp(S.cell_amb, 0, 1); flagMat.uniforms.uRed.value = clamp(S.cell_red, 0, 1);
      const [netObjs, cxObjs] = C.objs();
      for (const o of netObjs) if (o) o.visible = net > 0.003;
      const cxa = clamp(S.cell_cxa, 0, 1);
      lineMat.uniforms.uK.value = cxa; cxDotU.uAlpha.value = cxa;
      for (const o of cxObjs) if (o) o.visible = cxa > 0.003;
      // points sized as the cell's: in a headset by distance (XR.pointK 0.0028 of the drawn height, in the set's own units),
      // on a screen a fixed size in pixels that grows a little as the camera comes closer
      const xr = GL.renderer && GL.renderer.xr.isPresenting;
      NU.uPx.value = xr ? K.U.uPx.value * 0.0028 : 0;
      NU.uScale.value = xr ? 1 : GL.renderer.getPixelRatio() * clamp(3.6 / GL.camera.position.length(), 0.75, 2.4);
      // (the story's next drawings made ahead, a slice a frame of half explore mode's (1 ms in a headset), once the cell
      // has had nothing else to make for a while: a jump of the network's params then only puts up a drawing made already)
      if (!live && AHEAD.list.length && NETS.get(AHEAD.nk) === C) C.ahead(AHEAD.list, t, performance.now() - t0, slice() / 2);
    },
    // what is drawn now, for the pane (the network shown; job: the one being made, { stage, frac, ms }, or null)
    stats: () => cc().NET,
    job: () => JOB,
    // picking (explore mode): the dot under a ray, what a dot is, a protein by its symbol, and what the pick shows
    api: () => ({
      pick: rc => cc().pickCopy(rc), places: PLACE_NAME, focus: () => cc().focus(),
      // the kinds of evidence (a chosen network's own words), its number of proteins
      get kinds() { return cc().P.kindNames || KIND_NAME; }, n: () => cc().NP,
      find: s => { const p = cc().BYSYM.get(String(s || '').trim().toUpperCase()); return p === undefined ? -1 : p; },
      sym: p => cc().P.sym[p] || '',
      // the story's: the cell's shapes and the places' colours (the other sets draw over it), a protein's number of links,
      // where a protein without a place would stand outside, and the background as drawn for show (strict, every kind):
      // its dots (positions, protein, place) and its links (two dots each, a class and a colour)
      CELL, placeCol: PLACE_COL, deg: p => cc().degP[p] || 0, outPos: p => cc().spot(13, 0, mul(31 * cc().uLoc[p] + 1), 0)[0],
      // the complexes: their names and accessions, a complex by its accession (CPX-873 or 873), up to n whose names hold
      // q, the story's examples (CX_EX), and where one is drawn now (its groups' middles, in the cell's frame)
      cx: {
        get n() { return cc().S.cx.length; }, name: n => (cc().S.cx[n] ? cc().S.cx[n].name : ''), ac: n => (cc().S.cx[n] ? 'CPX-' + cc().S.cx[n].ac : ''), get ex() { return cc().CX_EX; },
        find: s => { const m = /^(?:CPX-)?(\d+)$/i.exec(String(s || '').trim()); return m ? cc().S.cx.findIndex(c => String(c.ac) === m[1]) : -1; },
        search: (q, n) => { q = String(q || '').trim().toLowerCase(); const out = [], X = cc().S.cx; if (q) for (let k = 0; k < X.length && out.length < n; k++) if (X[k].name.toLowerCase().includes(q)) out.push(k); return out; },
        at: n => cc().cxLayout(n).groups.map(G => G.c.slice()),
      },
      // the example pathways the network on show offers (PATHWAYS' order; those with PATHWAY_MIN members in it or more):
      // [{ n (PATHWAYS' number), key, short, name, members (how many are in this network) }], and one by its key (-1)
      pathways: () => cc().PW.map((w, n) => (w.ok ? { n, key: PATHWAYS[n].key, short: PATHWAYS[n].short, name: PATHWAYS[n].name, members: w.members.length } : null)).filter(x => x),
      pathwayFind: s => { const k = String(s || '').trim().toLowerCase(), n = (typeof PATHWAYS !== 'undefined' ? PATHWAYS : []).findIndex(w => w.key === k); return n >= 0 && cc().PW[n].ok ? n : -1; },
      // (the map with every limit at its default: the story's, built and shown at once)
      net(show) { follow(want(Object.assign({}, set.params, { cell_show: show })), false); return cur.netData(show); },
      // the story's drawings, in time order ([[t, params]]: the cell's params at story time t, the network's being the
      // same throughout): each one made ahead in slices before it is wanted, and kept (update, makeNet's ahead)
      // (only the first DRAWN_MAX - 1 drawings asked for, in time order: those and the one shown all stay kept; the
      // later ones are made at their jump, as before)
      keep(list) {
        const ws = list.map(([t, p]) => [t, want(Object.assign({}, set.params, p))]), nk = ws.length ? netKey(ws[0][1]) : '', ks = new Set();
        const all = ws.filter(([, w]) => netKey(w) === nk).map(([t, w]) => ({ t, k: drawKey(w.show, w.g, w.kind, w.sd, w.top), show: w.show, g: w.g, kind: w.kind, sd: w.sd, top: w.top }));
        for (const x of all) if (ks.size < DRAWN_MAX - 1) ks.add(x.k);
        AHEAD = { nk, list: all.filter(x => ks.has(x.k)) };
        return { asked: new Set(all.map(x => x.k)).size, ahead: ks.size };
      },
      // every network's drawings kept let go (their buffers freed) but the one each shows (in the scene: the story's
      // dispose frees those)
      forget() { for (const n of new Set([...NETS.values(), cur])) if (n) n.forget(); },
      kept: () => cc().kept(),
      copy: c => cc().copy(c),
      // the network on show as the export to wwiznet needs it (cell.wizData; src/sets/pwiz.js), or null while a job is
      // under way; with params (the cell's, e.g. { cell_sides: 1 }) that network built at once first (the command line's)
      wiz(params) {
        if (params) follow(want(Object.assign({}, set.params, params)), false);
        const C = cc();
        return JOB || C.NET.busy || !C.NET.L ? null : Object.assign(C.wizData(), { score: !!(C.NET.opt.own && OWN.base && OWN.base.score) });
      },
      // the Network tab: a network chosen on this page ({ P, S } from PNET.fromRows; null: none), the support steps of the
      // network shown or of the one chosen (own), and whether the map's limits are at their defaults
      own(model) { for (const m of [MODELS, NETS]) for (const k of [...m.keys()]) if (k[0] === 'o') m.delete(k); OWN.base = model || null; OWN.id++; },
      hasOwn: () => !!OWN.base,
      steps: own => PNET.steps((own && OWN.base ? OWN.base : BASE).P),
      tops: TOPS,
    }),
    anchors: { centre: [0, 0, 0], nucleus: CELL.nuc.c, edge: [0.95, 0.35, 0] },
    labels: [],
    cam: { default: [20, 14, 3.6, 0, 0, 0], inside: [30, 6, 0.55, 0.15, 0, 0.1] },
    controls: [
      { key: 'show', label: 'Show', options: [['0', 'Possible'], ['1', '+ through gates'], ['2', '+ impossible'], ['3', '+ not judged']] },
      { key: 'sides', label: 'Sides', options: [['2', 'Carried'], ['1', 'Named only'], ['0', 'None']] },
      { key: 'faces', label: 'Unknown sides', options: [['0', 'Strict'], ['1', 'Generous']] },
      { key: 'cx', label: 'Complexes', options: [['0', 'Off'], ['1', 'On']] },
      { key: 'shells', label: 'Organelles', options: [['1', 'On'], ['0', 'Off']] },
      { key: 'kind', label: 'Evidence', options: [['-1', 'All'], ...KIND_NAME.map((n, k) => [String(k), n])] },
      { key: 'view', label: 'View', options: [['default', 'Outside'], ['inside', 'Inside']] },
    ],
    explore(c) {
      return { cell_shell: c.shells === '0' ? 0 : 1, cell_show: +c.show || 0, cell_faces: +c.faces || 0, cell_kind: c.kind === undefined ? -1 : +c.kind,
        cell_sides: c.sides === undefined ? 2 : +c.sides, cell_cxon: +c.cx || 0 };
    },
  });
};
