// The nucleus (WP7; src/SPEC.md sections 2 to 5; band 9 sees it ahead, band 10 "The nucleus" goes in). DRAWN, not data:
// the envelope (one shell, violet; seen from inside it is the lamina, darker) dotted with FACTS n_pores pores (points, a
// ring each; the nearest DNUC.pores ones as 3D rings once they are large), 46 chromosome territories as soft clouds of
// points (zoom's tables, DUSE_ZOOM_NUCLEUS: each a confined walk, its volume in proportion to its length, gene-poor ones
// nearer the edge, the ribosomal-gene carriers round the nucleolus), chromosome 4 lit near the edge (its walk passes
// through the focus: the chromatin level refines it), two nucleoli, and the cut face (the nucleoplasm, a denser rim, the
// two membranes, the nucleolus) where the section plane cuts it.
//   Frame: the origin the nucleus's centre, one unit its radius (size_nucleus / 2), axes the content's (the cell's
// child.q is the identity). The focus sits near the edge, DNUC.Fn: about 200 nm under the envelope, on the side away
// from the page's camera in band 10 (+x), 0.62 over the centre (so the nucleus's top is 0.38 view units over the focus
// at f = 1, under the plane: test D). Child: the chromatin level, its centre DNUC.fy of its units under the focus.
// The territories' clouds dissolve as their points grow past about 35 to 90 pixels, while the chromatin level's grain
// (its beads, sets/chromatin.js) grows inside chromosome 4's cloud: the tangle grows grain.
// Illustrative: every place and colour, the clouds' shapes, the nucleoli, the focus's depth (the tendency of gene-poor
// chromosomes, 4 among them, to lie near the edge: Croft et al. 1999; Cremer and Cremer 2001).
// This file also holds what WP7's three levels share (DNUC, dnuc*): the chain of chromosome 4, the DNA's path through
// the focus, the look of a nucleosome, the nucleoplasm's GLSL.

const DNUC = {
  Fn: [0.72, 0.62, 0],   // the focus in the nucleus's units (centre 0, radius 1)
  fy: 0.62,              // the focus over the chromatin's and the helix's ball centres, in their units (test D: >= 0.6)
  Rb: 2.8e-7,            // the chromatin's grain: beads within this of the focus (m)
  NB: 8000,              // beads at most (the chromatin level's budget)
  NM: 280,               // beads drawn as 3D nucleosomes at most (the nearest)
  dom: 1900,             // beads a domain near the focus (so that about NB fall within Rb)
  NL: 5500,              // beads with hairline links at most (the nearest: the segment budget)
  bare: [-120, 50],      // the bare promoter, letters from the transcription start (the focus): the -1 nucleosome's exit
                         // and the +1 nucleosome's entry (illustrative: a nucleosome-depleted stretch of about 170 letters)
  stub: 20,              // letters of linker the helix level draws past each nucleosome
  bend: 6.0e-8,          // the bare stretch's bend radius (m; illustrative, under DNA's 50 nm persistence length)
  nearPores: 150,        // pores drawn as 3D rings once large (the nearest to the focus)
  ppm: 3,                // the territories' points a million letters
  faceZ: -7.3,           // the nucleus's cut face hands over to the chromatin's (identical there) at this Z
  lit: '#ffb25e',        // chromosome 4 and its chromatin (ours)
  core: '#b7a8dc',       // a nucleosome's protein core (ours)
  LET: { A: [0.36, 0.80, 0.42], T: [0.93, 0.38, 0.36], G: [0.98, 0.80, 0.30], C: [0.36, 0.62, 0.98], N: [0.55, 0.55, 0.62] },
  COMP: { A: 'T', T: 'A', G: 'C', C: 'G', N: 'N' },
};
// the envelope's thinning before the cut: the share of its outside left open at the plane, and how far under the plane
// it thins (nucleus units: from about 1.5 s before the cut; a stipple fixed to the envelope, the envelope's fragment).
// [0, 0] is the whole switch off (no stipple, and the territories start at the cut as before): off since the fix round
// of 3 December 2026, where even [0.3, 0.08] read as specks of dirt on the envelope in a still
const DNUC_THIN = [0, 0];
// the territories crumble into opaque grain as they grow (true), or fade out see-through as before (false: the pop
// sweep's chromatin start, Z -6.56 to -6.72, 0.075 against 0.054 before; the grain is cheaper, the fade blends). False
// since the fix round of 3 December 2026: in a still the grain read as a glitch (grids of dots, sparks round each ball)
const DX_CRUMBLE = false;
// the territories' look: the nucleoplasm their limbs melt into, and the grain they crumble into (chromosome 4's: the
// chromatin's grown beads', DNA's one colour on the core's lilac)
const DNUC_MED = DPAL.nucleoplasm, DNUC_GRAIN = () => { const d = dpalRGB(DPAL.dna), w = dpalRGB(DPAL.dnaWarm), c = dpalRGB(DPAL.core); return d.map((x, i) => 0.35 * x + 0.50 * w[i] + 0.15 * c[i]); };
// metres a unit of each WP7 level
const dnucU = k => ZF(DIVE_LKEY[k]) / 2;
// the shared GLSL: the nucleoplasm at the cut (xr: focus-relative, nucleus units; pxu: pixels a nucleus unit). Both the
// nucleus's and the chromatin's cut faces call it, so the hand-over between them changes nothing. Returns rgb, and
// alpha 0 outside the nucleus.
const DNUC_FACE = `
uniform vec3 uFn, uNc;
uniform float uNr, uGap;
vec4 dnucFace(vec3 xr, float pxu) {
  vec3 p = xr + uFn; float r = length(p);
  if (r > 1.0) return vec4(0.0);
  float n1 = diveOctave(xr, 0.12, pxu), n2 = diveOctave(xr + 3.7, 0.012, pxu);
  vec3 c = vec3(0.20, 0.16, 0.30) * (0.72 + 0.45 * n1) + vec3(0.10, 0.07, 0.12) * smoothstep(0.55, 0.8, n2);
  float e = 1.0 - r, px = 1.0 / max(pxu, 1e-6), mw = max(1.2 * px, 0.0012);
  c *= mix(0.62, 1.0, smoothstep(0.0, 0.07, e));
  float m1 = 1.0 - smoothstep(mw * 0.5, mw, e), m2 = 1.0 - smoothstep(mw * 0.5, mw, abs(e - uGap));
  c = mix(c, vec3(0.80, 0.72, 1.0), max(m1, m2) * 0.95);   // (the envelope's two membranes: a pale glowing edge)
  float dn = length(p - uNc) - uNr;
  if (dn < 0.0) c = mix(c, vec3(0.55, 0.47, 0.66) * (0.75 + 0.4 * diveOctave(xr + 9.1, 0.03, pxu)), smoothstep(0.0, max(2.0 * px, 0.004), -dn));
  return vec4(c, 1.0);
}`;
// a lit surface (instanced or not; colour from instanceColor, a vertex colour with o.vcol, or o.color); o.frag may change
// base and n (vL: the model's own position; with o.axes also vAx, vAy: the model's x and y axes in view space, unit, for a
// normal bent in the model's frame); alpha uW. The synapse's light (src/README.md, "Shared look chunks"): any of
// o.self, o.rimK, o.rimC, o.gloss, o.shine, o.haze given lights it by diveLitG (DIVE_LIT) instead of the plain lambert,
// with defaults self 0.10, rimK 0.34, rimC DPAL.rim, gloss 0.16, shine 28, haze 0 (towards uDMed by diveHaze); the
// uniforms uLit (self, rimK, gloss, haze) and uLitC (rimC) may then be driven by the set's update. None given: as before.
// o.clip: more diveClip options (the helix's { plane: false }).
function dnucLit(K, set, o = {}) {
  const { THREE } = K, cap = !!o.inst && !o.side && !o.shell;
  const lit = ['self', 'rimK', 'rimC', 'gloss', 'shine', 'haze'].some(k => o[k] !== undefined), dv = (x, d) => (x === undefined ? d : x);
  const lu = lit ? { uLit: { value: new THREE.Vector4(dv(o.self, 0.10), dv(o.rimK, 0.34), dv(o.gloss, 0.16), dv(o.haze, 0)) },
    uLitC: { value: new THREE.Color(...dpalRGB(dv(o.rimC, DPAL.rim))) } } : {};
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uC: { value: new THREE.Color(...K.rgb(o.color || '#ffffff')) }, uW: { value: 1 } }, lu, o.uniforms || {}),
    // (an instanced element is drawn both sides: around you, where the clear room cuts it open, its inside shows as a
    // plain cut, darker, so a nucleosome cut by the room reads solid, not as a lilac sheet; in a ball the back is left out)
    side: o.side || (o.inst ? THREE.DoubleSide : THREE.FrontSide),
    vertexShader: `${o.vcol ? 'attribute vec3 color;' : ''}
uniform vec3 uC; varying vec3 vC, vN, vV, vL;${cap ? ' varying float vDCap;' : ''}${o.axes ? ' varying vec3 vAx, vAy;' : ''}
void main() {
  vec4 p = vec4(position, 1.0); vec3 n = normal; vC = uC; vL = position;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  ${cap ? '{ vec3 dc = diveCP(instanceMatrix[3].xyz); vDCap = uDSur > 0.5 ? diveChD(dc) - 1.2 * length(diveCP(p.xyz) - dc) : 1.0; }' : ''}
#ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
#endif
  ${o.vcol ? 'vC = color;' : ''}
  ${o.axes ? `{ mat3 dJ = mat3(modelViewMatrix);
#ifdef USE_INSTANCING
  dJ = dJ * mat3(instanceMatrix);
#endif
  vAx = normalize(dJ[0]); vAy = normalize(dJ[1]); }` : ''}
  vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform float uW; ${lit ? DIVE_LIT + DIVE_HAZE + 'uniform vec4 uLit; uniform vec3 uLitC;' : ''}${o.fhead || ''}
varying vec3 vC, vN, vV, vL;${cap ? ' varying float vDCap;' : ''}${o.axes ? ' varying vec3 vAx, vAy;' : ''}
void main() {
  ${cap ? 'if (!gl_FrontFacing && (uDSur < 0.5 || vDCap > 0.0)) discard;' : ''}
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  vec3 base = vC; ${o.frag || ''}
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - max(dot(n, v), 0.0), 2.2), sp = pow(max(dot(reflect(-l, n), v), 0.0), 24.0);
  ${lit ? `gl_FragColor = vec4(diveLitG(base, n, v, uLitC, uLit.y, uLit.x, uLit.z, ${dv(o.shine, 28).toFixed(1)}), uW);
  if (uLit.w > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, uDMed, uLit.w * diveHaze(vDiveP));`
    : 'gl_FragColor = vec4(base * (0.34 + 0.72 * df) + mix(base, vec3(1.0), 0.5) * fr * 0.28 + sp * 0.16, uW);'}
  ${cap ? 'if (!gl_FrontFacing) gl_FragColor.rgb = base * 0.6;' : ''}
}`,
  });
  diveClip(m, Object.assign(o.shell ? { shell: true } : o.inst ? { pos: '(instanceMatrix * vec4(position, 1.0)).xyz', big: true } : {}, o.clip || {}));
  set.mats.push(m);
  return m;
}
// see-through only while fading (nothing written to depth then)
const dnucFade = (m, w) => { m.uniforms.uW.value = w; diveSee(m, w < 0.999); };
// a speck (section 4): one point of the level's colour, its area f^2, under a pixel its alpha the area it covers
function dnucSpeck(K, set, key, at, d) {
  const { THREE } = K, col = K.rgb(DCOL[key]), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at), 3));
  const m = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: d }, uPx: K.U.uPx },
    vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
    transparent: true, depthWrite: false,
  });
  diveClip(m);
  set.mats.push(m);
  const p = new THREE.Points(g, m);
  p.frustumCulled = false; p.visible = false;
  return { obj: p, geo: g, mat: m };
}
// sorted distances: how many of them are under r (binary search)
function dnucUnder(D, r) { let lo = 0, hi = D.length; while (lo < hi) { const m = (lo + hi) >> 1; if (D[m] < r) lo = m + 1; else hi = m; } return lo; }

// ------------------------------------------------------------------------------------------- the territories --
// (made once, when first asked: the nucleus's and the chromatin's builds). Positions in the nucleus's units, centre 0.
function dnucTerr(K) {
  if (DNUC.terr) return DNUC.terr;
  const { clamp, v3 } = K, Z = DUSE_ZOOM_NUCLEUS(), R = K.rng(4004), NCH = Z.ZN_MB.length;
  // the nucleoli (illustrative): the big one high on the far side from the focus, so the plane cuts it in band 10
  const NUCL = [{ c: [-0.36, 0.6, 0.12], r: 0.2 }, { c: [-0.2, -0.42, -0.3], r: 0.12 }];
  const CH = [];
  for (let i = 0; i < NCH; i++) for (let c = 0; c < (i < 22 ? 2 : 1); c++) CH.push({ i, name: Z.ZN_NAME(i), mb: Z.ZN_MB[i], copy: c });
  if (CH.length !== ZF('n_chromosomes')) console.warn('dive nucleus: the chromosome table does not give FACTS n_chromosomes');
  const MBT = CH.reduce((s, c) => s + c.mb, 0), FILL = 0.5;
  for (const c of CH) {
    c.r = Math.cbrt(FILL * c.mb / MBT) * 0.97;
    const t = Z.ZN_RADIAL[c.name] || 0;
    c.tr = clamp(0.47 - 0.24 * t, 0.15, 0.95 - c.r);
    c.nor = Z.ZN_NOR.has(c.name);
    c.p = v3.mul(K.unit(R), 0.3 + 0.4 * R());
  }
  // chromosome 4's lit copy: at the edge by the focus, the focus at its surface (a loop at the territory's surface)
  const lit = CH.find(c => c.name === '4' && c.copy === 0), Fn = DNUC.Fn, uf = v3.norm(Fn);
  lit.p = v3.mul(uf, v3.len(Fn) - 0.17); lit.fixed = true; lit.lit = true;
  for (let it = 0; it < 260; it++) {
    for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) {
      const A = CH[a], B = CH[b], d = v3.sub(B.p, A.p), l = v3.len(d) || 1e-6, m = 0.92 * (A.r + B.r);
      if (l >= m) continue;
      const push = (m - l) * 0.5, wa = A.fixed ? 0 : B.fixed ? 1 : 0.5, wb = 1 - wa;
      A.p = v3.sub(A.p, v3.mul(d, push * 2 * wa / l)); B.p = v3.add(B.p, v3.mul(d, push * 2 * wb / l));
    }
    for (const c of CH) {
      if (c.fixed) continue;
      for (const n of NUCL) {
        const d = v3.sub(c.p, n.c), l = v3.len(d) || 1e-6, m = n.r + 0.55 * c.r;
        if (l < m) c.p = v3.add(n.c, v3.mul(d, m / l));
        else if (c.nor && n === NUCL[0]) c.p = v3.add(c.p, v3.mul(d, -0.06 * (l - m) / l));
      }
      const l = v3.len(c.p) || 1e-6;
      if (!c.nor) c.p = v3.mul(c.p, 1 + 0.05 * (c.tr - l) / l);
      const lm = 0.97 - 0.8 * c.r;
      if (v3.len(c.p) > lm) c.p = v3.mul(c.p, lm / v3.len(c.p));
    }
  }
  // each a confined walk (a tilted ellipsoid, inside the nucleus); the lit copy's walk starts at the focus, two halves
  // (forward along +x, the bare DNA's way, and back along -x), so the chromatin level's chain refines it there
  const PPM = DNUC.ppm, walks = [];
  let w4 = null, j4 = 0;
  for (const c of CH) {
    const n = Math.round(c.mb * PPM);
    const e1 = K.unit(R), e2 = v3.norm(v3.cross(e1, K.unit(R))), e3 = v3.cross(e1, e2);
    const sa = 0.75 + 0.55 * R(), sb = 0.75 + 0.55 * R(), sc = 1 / (sa * sb);
    const ax = [[e1, sa * c.r], [e2, sb * c.r], [e3, Math.max(0.7, Math.min(1.4, sc)) * c.r]];
    const step = c.r * 0.085 * Math.sqrt(10 / PPM) * 0.85;
    const walk = (p, d, m) => {
      const out = [];
      for (let k = 0; k < m; k++) {
        const u = K.unit(R), q = v3.sub(p, c.p);
        let e = 0;
        for (const [ev, s] of ax) { const x = v3.dot(q, ev) / s; e += x * x; }
        e = Math.sqrt(e);
        d = v3.norm(v3.add(v3.mul(d, 0.8), v3.mul(u, 0.6)));
        if (e > 0.8) d = v3.norm(v3.sub(d, v3.mul(v3.norm(q), 2.5 * (e - 0.8))));
        const lp = v3.len(p);
        if (lp > 0.94) d = v3.norm(v3.sub(d, v3.mul(p, 3 * (lp - 0.94) / lp)));
        p = v3.add(p, v3.mul(d, step));
        out.push(p);
      }
      return out;
    };
    let pts;
    if (c.lit) {
      const fw = walk(Fn.slice(), [1, 0, 0], Math.ceil(n / 2)), bw = walk(Fn.slice(), [-1, 0, 0], Math.floor(n / 2));
      pts = bw.reverse().concat([Fn.slice()], fw);
      w4 = pts; j4 = bw.length;
    } else pts = walk(v3.add(c.p, v3.mul(K.unit(R), 0.3 * c.r)), K.unit(R), n);
    walks.push({ c, pts });
  }
  DNUC.terr = { CH, NUCL, walks, w4, j4, R };
  return DNUC.terr;
}

// --------------------------------------------------------------------------------------------- the DNA's path --
// The DNA through the focus, in metres from the focus (content axes): the bare promoter (DNUC.bare, letters from the
// focus) on an arc of radius DNUC.bend bending down away from the focus, the axis along +x at the focus; the +1 and the
// -1 nucleosomes, each FACTS nuc_bp letters wrapped in nuc_turns left-handed turns (superhelix radius nuc_w / 2 less
// the helix's radius, pitch from nuc_h), their cores under the DNA; a stub of DNUC.stub letters past each. at(s) gives
// { p, t } at letter s (a float); also each nucleosome's centre and axis.
function dnucPath() {
  if (DNUC.path) return DNUC.path;
  const rise = ZF('dna_rise'), nbp = ZF('nuc_bp'), turns = ZF('nuc_turns'), hr = ZF('size_helix') / 2;
  const Rs = ZF('nuc_w') / 2 - hr, h = (ZF('nuc_h') - 2 * hr) / turns, Rc = DNUC.bend, [S0, S1] = DNUC.bare, SB = DNUC.stub;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const bare = s => { const u = s * rise, a = u / Rc; return { p: [Rc * Math.sin(a), -Rc * (1 - Math.cos(a)), 0], t: [Math.cos(a), -Math.sin(a), 0] }; };
  // a nucleosome entered at E going along T (the direction of travel), its core below: { at(k) for k letters in, C, A }
  const nuc = (E, T) => {
    const dn = [0, -1, 0], Nn = nrm(add(dn, T, -dot(dn, T))), C = add(E, Nn, Rs), u0 = Nn.map(x => -x), A = cross(T, u0);   // (left-handed: along -(u0 x T))
    const th = 2 * Math.PI * turns;
    const at = k => {
      const a = th * k / nbp, c = Math.cos(a), s = Math.sin(a);
      const p = add(add(add(C, u0, Rs * c), T, Rs * s), A, h * a / (2 * Math.PI));
      const t = nrm(add(add(u0.map(x => -x * Rs * s), T, Rs * c), A, h / (2 * Math.PI)));
      return { p, t };
    };
    return { at, C: add(C, A, h * th / (4 * Math.PI)), A };
  };
  const e1 = bare(S1), N1 = nuc(e1.p, e1.t), x1 = N1.at(nbp);
  const e0 = bare(S0), N0 = nuc(e0.p, e0.t.map(x => -x)), x0 = N0.at(nbp);
  const sMin = S0 - nbp - SB, sMax = S1 + nbp + SB;
  const at = s => {
    if (s >= S0 && s <= S1) return bare(s);
    if (s > S1 && s <= S1 + nbp) return N1.at(s - S1);
    if (s > S1 + nbp) return { p: add(x1.p, x1.t, (s - S1 - nbp) * rise), t: x1.t };
    if (s < S0 && s >= S0 - nbp) { const q = N0.at(S0 - s); return { p: q.p, t: q.t.map(x => -x) }; }
    return { p: add(x0.p, x0.t, (S0 - nbp - s) * rise), t: x0.t.map(x => -x) };
  };
  // parallel-transported frames every third of a letter (the tube's and the double helix's: they agree)
  const STEP = 1 / 3, n = Math.round((sMax - sMin) / STEP) + 1, FR = [];
  let N = null;
  for (let i = 0; i < n; i++) {
    const s = sMin + i * STEP, q = at(s);
    if (!N) { const up = [0, 0, 1]; N = nrm(add(up, q.t, -dot(up, q.t))); } else N = nrm(add(N, q.t, -dot(N, q.t)));
    FR.push({ s, p: q.p, t: q.t, n: N, b: cross(q.t, N) });
  }
  const frame = s => FR[Math.max(0, Math.min(FR.length - 1, Math.round((s - sMin) / STEP)))];
  // the exclusion (m): what the chromatin's other beads keep clear of: the bare stretch, both nucleosomes and their
  // stubs, and a chimney over the focus (so the reading is seen from above)
  const keep = [];
  for (let s = sMin; s <= sMax; s += 6) keep.push(at(s).p);
  const reach = keep.reduce((m, q) => Math.max(m, Math.hypot(...q)), 0) + 1e-8;
  const clear = (p, r) => {
    if (p[1] > -2e-9 && Math.hypot(p[0], p[2]) < 0.85 * Math.max(0, p[1]) + 1.2e-8) return false;
    if (Math.hypot(p[0], p[1], p[2]) > reach + r) return true;
    for (const q of keep) { const dx = p[0] - q[0], dy = p[1] - q[1], dz = p[2] - q[2]; if (dx * dx + dy * dy + dz * dz < r * r) return false; }
    return true;
  };
  DNUC.path = { at, frame, sMin, sMax, STEP, FR, N0, N1, x0: add(x0.p, x0.t, SB * rise), x1: add(x1.p, x1.t, SB * rise), t0: x0.t, t1: x1.t, Rs, h, hr, rise, clear };
  return DNUC.path;
}

const diveSmooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
SETS.nucleus = function (K) {
  const { THREE } = K, set = K.newSet('nucleus'), Lkey = DIVE_LKEY.nucleus, L = ZL(Lkey), Fn = DNUC.Fn;
  const kc = Math.pow(10, ZL(DIVE_LKEY.chromatin) - L);
  const child = { at: [Fn[0], Fn[1] - DNUC.fy * kc, Fn[2]], q: [0, 0, 0, 1] };
  const NP = Math.round(ZF('n_pores')), NN = DNUC.nearPores, rF = Math.hypot(...Fn), mk = {};
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z;
    const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, -1.7, null);
    const yp = Fn[1] + 0.4 / f, cut = yp < 1, env = wB > 0.003 && (1 - rF) * f < 0.75 * DIVE.lim;
    // (the envelope and its pores fade out as they near that reach, rather than all going at once: WP9)
    const wE = env ? 1 - diveSmooth01(((1 - rF) * f / DIVE.lim - 0.5) / 0.25) : 0;
    // (the territories draw from DNUC_THIN[1] before the cut where the envelope's top thins over them: not around you,
    // where nothing thins)
    const thin = DNUC_THIN[0] > 0 && !DIVE.sur.on && yp - 1 < DNUC_THIN[1];
    const wP = env ? diveTier(f, 0.5, null) : 0, terr = (cut || thin) && wB > 0.003 && lf < 1.75;
    const face = cut && wB > 0.003 && Z > DNUC.faceZ;
    return { f, lf, wS, wB, yp, cut, env, wE, wP, terr, face };
  };
  // the points drawn: [near pores (two copies each) | far pores | the territories and nucleoli]
  const _rg = [0, 0], range = w => {   // (one kept array: nothing allocated a frame)
    if (!mk.pts) { _rg[0] = _rg[1] = 0; return _rg; }
    const a = w.env ? (w.wP >= 0.999 ? 2 * NN : 0) : 2 * NP, b = w.terr ? mk.nPts : w.env ? 2 * NP : 0;
    _rg[0] = a; _rg[1] = Math.max(0, b - a); return _rg;
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'chromatin', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, 0.5], detail: [0.5, 2.5], context: [1.2, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      if (!mk.T) { mk.T = dnucTerr(K); return true; }
      makeAll(F);
      return false;
    },
    update(P) {
      if (!mk.env) return;
      const w = st(P.dz), s = w.f, pxu = divePxu(s);
      mk.speck.obj.visible = w.wS > 0.003; mk.speck.mat.uniforms.uW.value = w.wS;
      mk.env.visible = w.env; dnucFade(mk.em, w.wB * w.wE); if (w.wB >= 0.999) mk.em.depthWrite = true;   // (as before the reach's fade: WP9)
      mk.em.uniforms.uPxu.value = pxu; mk.em.uniforms.uNf.value = s; mk.em.uniforms.uHs.value = divePxu(0.95) / 1.5;   // (the holes' cells: fixed in the zoom)
      const rg = range(w), a = rg[0], n = rg[1];
      mk.pts.visible = n > 0 && w.wB > 0.003; mk.pg.setDrawRange(a, n);
      mk.pm.uniforms.uW.value = w.wB; mk.pm.uniforms.uNear.value = 1 - w.wP;
      // (the clouds and nucleoli fade out over the last 0.3 decades before terr ends at lf 1.75: no pop, integrator WP9)
      mk.pm.uniforms.uPore.value = w.wE;
      mk.pm.uniforms.uTerr.value = w.terr ? 1 - diveSmooth01((w.lf - 1.45) / 0.3) : 0;
      mk.pores.visible = w.wP * w.wE > 0.003; dnucFade(mk.prm, w.wP * w.wE); mk.prm.depthWrite = true;   // (no change of look when the fade starts: WP9)
      mk.face.visible = w.face;
      if (w.face) { const u = mk.fm.uniforms; u.uK.value = 1 / s; u.uPxu.value = pxu; }
    },
    // the fraction of the view the nucleus covers: the ball (its centre off the focus), or once the envelope is out of
    // reach the cut disc
    cover(Z, view = 1) {
      const w = st(Z), c = Math.hypot(Fn[0], Fn[2]) * w.f;
      if (w.wB <= 0.003) return 0;
      if (w.env) return w.wB * diveDiscCover(c, w.f, view);
      return w.face ? diveDiscCover(c, Math.sqrt(Math.max(0, 1 - w.yp * w.yp)) * w.f, view) : 0;
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('nucleus')) || !mk.env) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 0, tris = 0, points = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.env) { draws++; tris += mk.eg.index.count / 3; }
      const n = range(w)[1];
      if (n > 0 && w.wB > 0.003) { draws++; points += n; }
      if (w.wP > 0.003) { draws++; tris += NN * mk.rg.index.count / 3; }
      if (w.face) { draws++; tris += 2; }
      return { draws, tris, points, segs: 0 };
    },
  });

  function makeAll(F) {
    const T = mk.T, R = K.rng(4071), i9 = DIVE_CHAIN.indexOf('nucleus');
    // ---------------------------------------------------------------------------------------- the envelope --
    mk.eg = new THREE.SphereGeometry(1, 48, 32).translate(-F[0], -F[1], -F[2]);
    mk.em = new THREE.ShaderMaterial({
      uniforms: { uW: { value: 1 }, uF: { value: new THREE.Vector3(...F) }, uPxu: { value: 1 }, uNf: { value: 1 }, uHs: { value: 1 } },
      vertexShader: `uniform vec3 uF; varying vec3 vN, vV, vX;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normalize(position + uF)); vV = -mv.xyz; vX = position; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uW, uPxu, uNf, uHs; varying vec3 vN, vV, vX;
${DIVE_OCTAVE}
void main() {
  // (it thins before it is cut: within DNUC_THIN[1] under the plane its outside is an opaque stipple, up to DNUC_THIN[0]
  // of it open, so the territories glow through first and no see-through layer is sorted; on a page and in the
  // headset's ball, not around you; the holes are cells of the envelope itself, uHs a unit, about 1.5 pixels at the
  // cut, so both eyes see the same holes and they move with the nucleus)
  ${DNUC_THIN[0] > 0 ? `if (uDSur < 0.5 && gl_FrontFacing) { float k = ${DNUC_THIN[0].toFixed(3)} * (1.0 - smoothstep(0.0, ${Math.max(DNUC_THIN[1], 1e-3).toFixed(3)}, (uPlane - vDiveP.y) / uNf));
    if (k > 0.0 && fract(sin(dot(floor(vX * uHs), vec3(12.9898, 78.233, 37.719))) * 43758.5453) < k) discard; }` : ''}
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  float g = 0.85 + 0.3 * diveOctave(vX, 0.1, uPxu);
  vec3 c;
  if (gl_FrontFacing) { float df = max(dot(n, l), 0.0), fr = pow(1.0 - abs(dot(n, v)), 2.5); c = vec3(0.50, 0.42, 0.78) * g * (0.36 + 0.7 * df) + vec3(0.75, 0.7, 1.0) * fr * 0.3; }
  else { float df = abs(dot(n, v)); c = vec3(0.30, 0.24, 0.42) * g * (0.45 + 0.4 * df); }
  gl_FragColor = vec4(c, uW);
}`,
      side: THREE.DoubleSide,
    });
    diveClip(mk.em, { shell: true });
    mk.env = new THREE.Mesh(mk.eg, mk.em);
    // --------------------------------------------------------------------------------- the pores, the clouds --
    // pores: a seeded, jittered Fibonacci sphere, sorted nearest the focus first; two copies each, just outside and just
    // inside the shell (each copy hidden by the shell from the other side), so they show from outside and from within
    const pw = ZF('pore_w') / 2 / (ZF('size_nucleus') / 2), PO = [];
    for (let i = 0; i < NP; i++) {
      const y = 1 - 2 * (i + 0.5) / NP, r = Math.sqrt(1 - y * y), a = i * 2.39996323 + 0.35 * (R() - 0.5);
      const p = [r * Math.cos(a), y + 0.004 * (R() - 0.5), r * Math.sin(a)], l = Math.hypot(...p);
      PO.push(p.map(x => x / l));
    }
    PO.sort((a, b) => Math.hypot(a[0] - Fn[0], a[1] - Fn[1], a[2] - Fn[2]) - Math.hypot(b[0] - Fn[0], b[1] - Fn[1], b[2] - Fn[2]));
    const tw = T.walks.reduce((s, w) => s + w.pts.length, 0), NNL = [900, 300];
    const NT = 2 * NP + tw + NNL[0] + NNL[1];
    mk.nPts = NT;
    const pg = mk.pg = K.pointsGeo(NT), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
    const PK = new Float32Array(NT);
    let o = 0;
    const put = (p, col, size, a, k) => { PP[3 * o] = p[0] - F[0]; PP[3 * o + 1] = p[1] - F[1]; PP[3 * o + 2] = p[2] - F[2]; PC[3 * o] = col[0]; PC[3 * o + 1] = col[1]; PC[3 * o + 2] = col[2]; PS[o] = size; PA[o] = a; PK[o] = k; o++; };
    const pc = [0.86, 0.82, 1.0];
    // (the inside copy's kind ends in .4: drawn at half strength in the lamina's tone)
    PO.forEach((p, i) => { for (const r of [1.0015, 0.996]) put(p.map(x => x * r), pc, 2 * pw, 1, (i < NN ? 2 : 1) + (r < 1 ? 0.4 : 0)); });
    // (chromosome 4 in DNUC.lit's amber, which DPAL.dnaWarm now names too: the paler amber read khaki under the ball's cool rim)
    const lit = K.rgb(DNUC.lit);
    for (const { c, pts } of T.walks) {
      // (a cool crowd, teal to violet in two lightnesses; chromosome 4 the one warm light, its other copy a dim amber)
      const h = 0.5 + ((c.i * 0.6180339) % 1) * 0.3, col = c.lit ? lit : c.name === '4' ? lit.map(x => x * 0.62) : dnucHue(h, c.i % 2 ? 0.5 : 0.4);
      for (const p of pts) { const b = 0.85 + 0.3 * R(); put(p, col.map(x => Math.min(1, x * b)), 0.018 * (0.8 + 0.4 * R()) * (c.lit ? 1.15 : 1), 1, c.lit ? 3 : 0); }
    }
    T.NUCL.forEach((nu, j) => {
      for (let k = 0; k < NNL[j]; k++) {
        const u = K.unit(R), r = nu.r * Math.cbrt(R());
        put([nu.c[0] + u[0] * r, nu.c[1] + u[1] * r, nu.c[2] + u[2] * r], [0.84, 0.74, 0.96].map(x => x * (0.8 + 0.3 * R())), 0.022 + 0.012 * R(), 1, 4);
      }
    });
    pg.setAttribute('aK', new THREE.BufferAttribute(PK, 1));
    pg.computeBoundingSphere();
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uPx: K.U.uPx, uW: { value: 1 }, uNear: { value: 1 }, uTerr: { value: 1 }, uPore: { value: 1 }, uGrain: { value: new THREE.Color(...DNUC_GRAIN()) } },
      vertexShader: `uniform float uPx, uW, uNear, uTerr, uPore; attribute vec3 aCol; attribute float aSize, aA, aK; varying vec3 vC; varying float vA, vK, vPx, vDis;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = aSize * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6), a = aA * uW * min(1.0, px * px);
  if (aK > 1.5 && aK < 2.5) a *= uNear;
  if (aK > 0.5 && aK < 2.5) a *= uPore;
  // (a cloud crumbles into grain as its point grows past 35 to 90 pixels, and as the clouds end (uTerr): opaque, so no
  // see-through disc writes depth over another; all gone before they stop drawing. In a headset its size as seen from
  // where the room seats your eyes, diveSeatPx: the zoom's crossfade, never your head's, so a cloud you lean into
  // stays, its point capped at 256 px (the owner, 14 December 2026))
  float dis = 0.0, spx = diveSeatPx(px, -mv.z);
  if (aK < 0.5 || aK > 2.5) ${DX_CRUMBLE ? 'dis = max(smoothstep(35.0, 90.0, spx), 1.0 - uTerr);' : 'a *= (1.0 - smoothstep(35.0, 90.0, spx)) * uTerr;'}
  // (around you a cloud as big as the clear room's margin fades as its ball nears the room; and a point is a flat sprite
  // facing the eye at its centre's depth, so it comes as near as that depth: it fades by it too, from 1.5 to 1 times
  // sur.seat, the depth taken from where the room seats your eyes (diveSeatZ). Both stay where the scene was placed: no
  // fade follows your head as it leans or steps (the owner, 14 December 2026; until then the second was the depth from
  // your live head, the clear ball's))
  if (uDSur > 0.5) { vec3 cc = (uCI * modelMatrix * vec4(position, 1.0)).xyz; float r = 0.5 * aSize * length((uCI * modelMatrix)[0].xyz);
    a *= smoothstep(r, 2.0 * r, diveChD(cc));
    float hw = uDSeatR * length((viewMatrix * uRootW)[0].xyz); a *= smoothstep(hw, 1.5 * hw, diveSeatZ(-mv.z)); }
  vC = aCol; vA = a; vK = aK; vPx = px; vDis = dis; gl_PointSize = clamp(px, 1.0, 256.0);
  if (a < 0.004 || dis > 0.999) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `uniform vec3 uGrain; varying vec3 vC; varying float vA, vK, vPx, vDis;
${DIVE_HAZE}
${DIVE_BALL}
void main() {
  vec2 c = (gl_PointCoord - 0.5) * 2.0; float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  vec3 col; const vec3 med = vec3(${DNUC_MED.join(', ')});
  if (vK > 0.5 && vK < 2.5) {
    // a pore: a ring of eight subunits (once it is a dozen pixels wide) round a dim channel with its plug, its rim melting
    // into the envelope; the inside copy at half strength in the lamina's tone
    float r = sqrt(r2), th = atan(c.y, c.x);
    float ring = smoothstep(0.40, 0.52, r) * (1.0 - smoothstep(0.86, 1.0, r));
    float lobes = 0.82 + 0.18 * cos(8.0 * th) * smoothstep(6.0, 14.0, vPx), plug = (1.0 - smoothstep(0.10, 0.20, r)) * smoothstep(8.0, 16.0, vPx);
    col = mix(vC * 0.5, vC, ring * lobes) + vC * 0.22 * plug;
    col = mix(col, vec3(0.50, 0.42, 0.78), smoothstep(0.86, 1.0, r));
    if (fract(vK) > 0.2) col = mix(vec3(0.30, 0.24, 0.42), col, 0.5);
  } else {
    // a cloud: soft light, its limb melting into the nucleoplasm, so neighbours merge
    bool lit = vK > 2.5 && vK < 3.5;
    col = diveBall(c, r2, vC, vPx, med, lit ? 0.0 : 0.45, vDiveP);
    col = mix(col, med, 0.4 * smoothstep(0.3, 1.0, r2));
    if (lit) col += vC * 0.16;   // (chromosome 4: a light of its own, the one warm light in the crowd)
    if (vDis > 0.0) {
      // crumbling: bead-sized grains (a sixth of the point), the gaps between them open first, then grains drop out;
      // chromosome 4's turn to the chromatin's grain colour
      vec2 g = c * 3.2; g.x += 0.5 * mod(floor(g.y), 2.0); vec2 id = floor(g);   // (alternate rows staggered: no square lattice)
      float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(h * 91.7 + 0.37);
      float o = smoothstep(0.0, 0.35, vDis); vec2 jo = 0.8 * o * (vec2(h, h2) - 0.5);
      float rr = min(mix(0.78, 0.36 + 0.12 * h2, o), mix(0.78, 0.54 - max(abs(jo.x), abs(jo.y)), o));
      vec2 q = fract(g) - 0.5 - jo;   // (each grain well off its cell's middle, and smaller as it nears the cell's side: no grid)
      if (dot(q, q) > rr * rr || h + 0.35 * (1.0 - r2) < 1.75 * (vDis - 0.2)) discard;   // (the rim's grains go first)
      // (each grain its own small lit ball, so the cloud becomes a heap of beads, not a dotted sphere)
      vec2 gq = q / rr; vec3 gn = vec3(gq.x, -gq.y, sqrt(max(0.0, 1.0 - dot(gq, gq))));
      vec3 gc = (lit ? mix(vC, uGrain, smoothstep(0.6, 1.0, vDis)) : vC) * (0.5 + 0.62 * max(dot(gn, normalize(vec3(-0.45, 0.6, 0.65))), 0.0));
      col = mix(col, gc, o);
    }
  }
  gl_FragColor = vec4(col, vA);
}`,
      transparent: true,
    });
    diveClip(mk.pm);
    mk.pts = new THREE.Points(pg, mk.pm);
    // -------------------------------------------------------------------- the near pores in 3D (eightfold rings) --
    // (sunk by half its tube's radius, so seen from inside, as the nucleus is once cut, the whole ring shows above the
    // lamina, not a C; its eight corners lit as the eight subunits)
    mk.rg = new THREE.TorusGeometry(0.33 * 2 * pw, 0.17 * 2 * pw, 5, 8).translate(0, 0, -0.5 * 0.17 * 2 * pw);
    mk.prm = dnucLit(K, set, { color: '#d9d0ff', inst: true, side: THREE.DoubleSide, self: 0.12, rimK: 0.4, frag: 'base *= 0.86 + 0.2 * cos(8.0 * atan(vL.y, vL.x));' });
    mk.pores = new THREE.InstancedMesh(mk.rg, mk.prm, NN);
    const M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), V = new THREE.Vector3(), Zv = new THREE.Vector3(0, 0, 1), S1 = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < NN; i++) {
      const p = PO[i];
      Qt.setFromUnitVectors(Zv, V.set(p[0], p[1], p[2]));
      M.compose(new THREE.Vector3(p[0] - F[0], p[1] - F[1], p[2] - F[2]), Qt, S1);
      mk.pores.setMatrixAt(i, M);
    }
    mk.pores.instanceMatrix.needsUpdate = true;
    // ------------------------------------------------------------------------------------------- the cut face --
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.nucleus).invert()));
    const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
    mk.fm = new THREE.ShaderMaterial({
      uniforms: Object.assign(dnucFaceU(THREE, T), { uQi: { value: qi }, uK: { value: 1 }, uPxu: { value: 1 } }),
      vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
      fragmentShader: `uniform mat3 uQi; uniform float uK, uPxu; varying vec3 vP;
${DIVE_OCTAVE}
${DNUC_FACE}
${DIVE_FACE_F}
void main() { if ((uDSur < 0.5 && dot(vP.xz, vP.xz) > uCoreR * uCoreR) || diveFaceCut(vP)) discard; diveOctK = diveFarK(vP); vec4 c = dnucFace(uQi * vP * uK, uPxu); if (c.a < 0.5) discard; gl_FragColor = diveFaceFogA(c.rgb, vP, 1.0); }`,
      side: THREE.DoubleSide, depthWrite: false,
    });
    Object.assign(mk.fm.uniforms, DIVE.u);
    mk.face = new THREE.Mesh(fg, mk.fm);
    mk.speck = dnucSpeck(K, set, 'nucleus', [-F[0], -F[1], -F[2]], 2);
    set.mats.push(mk.em, mk.pm, mk.fm);
    mk.env.renderOrder = 10 + 3 * i9; mk.face.renderOrder = 11 + 3 * i9; mk.pts.renderOrder = mk.pores.renderOrder = mk.speck.obj.renderOrder = 12 + 3 * i9;
    for (const ob of [mk.env, mk.pts, mk.pores, mk.face]) { ob.frustumCulled = false; ob.visible = false; }
    set.group.add(mk.env, mk.face, mk.pts, mk.pores, mk.speck.obj);
    set.prime = [mk.speck.geo, mk.eg, pg, mk.rg, fg];
  }
  return set;
};
// the cut face's shared uniforms (both cut faces: the same values, so they agree)
function dnucFaceU(THREE, T) {
  const n = T.NUCL[0];
  return { uFn: { value: new THREE.Vector3(...DNUC.Fn) }, uNc: { value: new THREE.Vector3(...n.c) }, uNr: { value: n.r }, uGap: { value: ZF('envelope_gap') / (ZF('size_nucleus') / 2) } };
}
// a muted colour of hue h (0..1, kept off chromosome 4's orange), lightness l
function dnucHue(h, l) {
  const s = 0.36, f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
