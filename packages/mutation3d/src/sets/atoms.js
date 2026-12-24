// Everything molecular in this story is drawn atom by atom, each a true lit ball. A helpers file, not a set.
//   ATOM.enz(set, o)      the enzyme that copies DNA and its ring (data/atoms.bin, src/models/models.py; Protein Data Bank 6TNY)
//   ATOM.nuc(set, n, o)   n nucleotides, each a copy of one of 13 kinds (A C G T of DNA, A C G U of RNA, the four letters of a loop, the two phosphates a free letter brings):
//                         put(i, kind, x, y, z, q, size, how free, glow, which strand (0 old .. 1 new), light, grey, when it is made, its part), done(). Lengths in nanometres.
// One drawing call each: a point an atom. On a computer every ball writes its own depth, so that two atoms that touch meet in a clean line, as in a molecule's model; elsewhere
// the nearer ball simply covers the other. Each atom knows how open it lies and to which side (worked out in the model), so the hollows between the atoms are dark on their own side.
const ATOM = (() => {
  const { SWAY, FIN, LIGHT, HAZE } = LK.GLSL, HI = LK.hi(), LCOL = ['#e8860e', '#56b4e9', '#f2ea48', '#cc79a7'];
  const HEAD = `uniform float uHalf, uNm, uGrow; uniform vec3 uKey; varying vec3 vC, vK, vY, vO, vP; varying vec4 vR; varying float vG; ${HAZE}
void ball(vec3 p, float r, vec3 bent, mat3 R) { float sc = length(modelViewMatrix[0].xyz); vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; float rv = r * uNm * sc, px = 2. * rv * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.7, 900.); gl_PointSize = s + 1.5; vR = vec4(rv, 0., (s + 1.5) / s, min(1., px * px / 2.9)); vO = R * bent; vK = normalize(R * uKey); vY = R * vec3(0., 1., 0.); }
`;
  const FRAG = `uniform float uA, uGlow; uniform mat4 projectionMatrix; varying vec3 vC, vK, vY, vO, vP; varying vec4 vR; varying float vG; ${FIN}${LIGHT}
void main() {
  vec2 c = (gl_PointCoord * 2. - 1.) * vR.z; c.y = -c.y; float d = dot(c, c), w = fwidth(d) + 1e-4, a = clamp((1. - d) / w + .5, 0., 1.) * (uAr > .5 ? uA : 1.) * vR.w; if (a < .02) discard;
  vec3 N = vec3(c, sqrt(max(1. - d, 0.))), V = normalize(vec3(0., 0., 1.) - .35 * vec3(vP.xy / max(-vP.z, .1), 0.));
#ifdef DEEP
  float z = vP.z + N.z * vR.x; gl_FragDepth = .5 * (projectionMatrix[2][2] * z + projectionMatrix[3][2]) / -z + .5;
#endif
  float o = clamp(abs(vR.y) + .667 * dot(vO, N), .015, 1.), k = clamp(o * 1.35, 0., 1.) * vG;
  vec3 q = lit(vC, N, V, vK, vY, o, o, k, .12, .36); gl_FragColor = fin(dusk(veil(q), uA), a);
}`;
  // ------------------------------------------------------------------------------------------------- the enzyme --
  function enz(set, o) {
    const E = LK.array('atoms', 'enz'), L = LK.array('atoms', 'enzL'), C = LK.array('atoms', 'enzC'), n = C.length, P = new Float32Array(4 * n), g = new THREE.BufferGeometry(); for (let i = 0; i < 4 * n; i++) P[i] = E[i] * .001;
    const ib = new THREE.InterleavedBuffer(P, 4), lb = new THREE.InterleavedBuffer(L, 5); g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('aRad', new THREE.InterleavedBufferAttribute(ib, 1, 3)); g.setAttribute('aL', new THREE.BufferAttribute((() => { const q = new Int8Array(4 * n); for (let i = 0; i < n; i++) q.set(L.subarray(5 * i, 5 * i + 4), 4 * i); return q; })(), 4, true)); g.setAttribute('aW', new THREE.BufferAttribute((() => { const q = new Uint8Array(4 * n); for (let i = 0; i < n; i++) { q[4 * i] = C[i]; q[4 * i + 1] = Math.max(0, L[5 * i + 4]) * 2; const s = (i * 7919) % 255; q[4 * i + 2] = s; } return q; })(), 4, true));
    const pal = (o.pal || ['#8ea2c4', '#cf7462', '#93a0b0', '#a9a4b8', '#8a9aa4', '#c4a272', '#ccab7e', '#b99664']).map(c => LK.V3(LK.rgb(c))), u = { uNm: { value: o.nm }, uPal: { value: pal }, uWho: { value: new Float32Array(8).fill(1) }, uGlow: { value: 0 }, uCut: { value: 0 }, uCa: { value: new THREE.Vector3(0, 0, 1) }, uCd: { value: .55 }, uC0: { value: new THREE.Vector3() }, uC1: { value: new THREE.Vector3() } };   // (uCut: a funnel is open from the front down to the way from uC0 to uC1, so that one looks into the enzyme's hand)
    const V = `attribute vec4 aL, aW; attribute float aRad; uniform vec3 uPal[8], uCa, uC0, uC1; uniform float uWho[8], uCut, uCd; ${HEAD}
void main() { mat3 R = mat3(modelViewMatrix) / length(modelViewMatrix[0].xyz); int k = int(aW.x * 255. + .5); vec3 r = position - uC0, sg = uC1 - uC0; float d = dot(r, uCa); r -= d * uCa; sg -= dot(sg, uCa) * uCa; r -= sg * clamp(dot(r, sg) / max(dot(sg, sg), 1e-4), 0., 1.); float rc = uCut * (1.25 + .26 * max(d, 0.)), rh = length(r), s = d < -uCd ? 1. : smoothstep(rc - .10, rc + .02, rh);
  if (s < .25) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; } ball(position, aRad * s, aL.xyz, R); vR.y = mix(aL.w, max(aL.w, .42), uCut * (1. - smoothstep(rc, rc + .8, rh)) * step(-uCd, d)); vG = aW.y; vC = uPal[k] * (.86 + .28 * aW.z) * uWho[k]; }`;
    const m = new THREE.Points(g, LK.mat(set, V, FRAG, u, { cover: true, defines: HI ? { DEEP: 1 } : {} })); m.frustumCulled = false; m.name = 'enzyme'; m.userData.u = u; (o.parent || set.group).add(m); return m;
  }
  // -------------------------------------------------------------------------------------------- the nucleotides --
  let tab = null; const table = () => { if (tab) return tab; const a = LK.array('atoms', 'nuc'), w = LK.file('atoms').w, k = a.length / 12 / w; tab = new THREE.DataTexture(a, w * 3, k, THREE.RGBAFormat, THREE.FloatType); tab.needsUpdate = true; return tab; };
  const NUC_V = `attribute vec4 iP, iQ, iS, iL; uniform highp sampler2D uTab; uniform vec3 uLet[4], uOld, uNew; uniform float uCount[13], uPart[24], uMark, uFront, uBare, uThin, uSlim; ${HEAD}
vec3 rot(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  int k = int(iP.w + .5), i = int(position.x + .5); float b = clamp((uGrow - iL.w) * 1.6, 0., 1.), s = iS.x * b * b * (3. - 2. * b); if (float(i) >= uCount[k] || s < .01) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; }
  if (uBare > .5 && texelFetch(uTab, ivec2(3 * i + 2, k), 0).x > .5) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; }   // (the base alone)
  vec4 a = texelFetch(uTab, ivec2(3 * i, k), 0), e = texelFetch(uTab, ivec2(3 * i + 1, k), 0), f = texelFetch(uTab, ivec2(3 * i + 2, k), 0); mat3 R = mat3(modelViewMatrix) / length(modelViewMatrix[0].xyz);
  ball(iP.xyz + rot(iQ, a.xyz) * s, a.w * s * (f.x > .5 ? uThin : uSlim), rot(iQ, e.xyz) * (1. - iS.y * .7), R); vR.y = mix(e.w, .78, iS.y); vG = iL.x;
  vec3 let4 = uLet[k & 3]; if (k > 7 && k < 12) let4 = uLet[k == 8 || k == 9 ? 3 : k == 10 ? 1 : 2]; vec3 back = mix(uOld, uNew, iS.w); back = f.x > 1.5 ? back * vec3(1.02, .93, .82) * (1. - .22 * f.y) : back * (.92 - .16 * f.y); if (k == 12) back = vec3(.47, .40, .36) * (1. - .35 * f.y);
  vC = f.x < .5 ? let4 * (1. - .17 * f.y) : back; vC = mix(vC, vec3(dot(vC, vec3(.3, .55, .15))) * .55, iL.z) * uPart[int(iS.z + .5)] + (f.x < .5 ? let4 : back) * (iL.y * uMark * uPart[int(iS.z + .5)] + uFront * exp(-(uGrow - iL.w) * .45));   // (uFront: what has just been made glows)
}`;
  function nuc(set, n, o) {
    const g = new THREE.InstancedBufferGeometry(), w = LK.file('atoms').w, p = new Float32Array(3 * w); for (let i = 0; i < w; i++) p[3 * i] = i; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.instanceCount = n;
    const A = new Float32Array(16 * n), ib = new THREE.InstancedInterleavedBuffer(A, 16); if (o.live) ib.setUsage(THREE.DynamicDrawUsage); for (const [k, at] of [['iP', 0], ['iQ', 4], ['iS', 8], ['iL', 12]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, 4, at));
    const u = { uNm: { value: o.nm }, uTab: { value: table() }, uCount: { value: new Float32Array(LK.file('atoms').counts) }, uLet: { value: LCOL.map(c => LK.V3(LK.rgb(c))) }, uOld: { value: LK.V3(LK.rgb(o.old || '#8f98a8')) }, uNew: { value: LK.V3(LK.rgb(o.fresh || '#f2eee4')) }, uGrow: { value: 1e6 }, uPart: { value: new Float32Array(24).fill(1) }, uMark: { value: 1 }, uFront: { value: 0 }, uThin: { value: o.thin || 1 }, uSlim: { value: 1 }, uBare: { value: o.bare ? 1 : 0 }, uGlow: { value: 0 } };
    const m = new THREE.Points(g, LK.mat(set, NUC_V, FRAG, u, { cover: true, defines: HI ? { DEEP: 1 } : {} })); m.frustumCulled = false; m.name = 'letters'; m.userData.u = u; (o.parent || set.group).add(m);
    return { m, u, A, n, put(i, kind, x, y, z, q, size = 1, free = 0, glow = 0, tint = 0, dim = 1, grey = 0, birth = -1e6, part = 0) { const j = 16 * i; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = kind; A[j + 4] = q.x; A[j + 5] = q.y; A[j + 6] = q.z; A[j + 7] = q.w; A[j + 8] = size; A[j + 9] = free; A[j + 10] = part; A[j + 11] = tint; A[j + 12] = dim; A[j + 13] = glow; A[j + 14] = grey; A[j + 15] = birth; }, hide(i) { A[16 * i + 8] = 0; }, done() { ib.needsUpdate = true; } };
  }
  // a small RNA hairpin: an even helix of its pairs (top 5'-3', bottom 3'-5', letters 0..3) closed by the loop UUCG; frames(n) works the helix out, hair() puts it: from: its first place among the
  // nucleotides, (x, y, z) in nm its foot, q its turn, open[k] 0..1 how far pair k has come apart; it gives back the next free place
  const D2 = Math.PI / 180, turn = (x, y, z, w) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x, y, z), w * D2), FLIP = new THREE.Quaternion(1, 0, 0, 0), hq = new THREE.Quaternion(), hz = new THREE.Quaternion(), hp = new THREE.Vector3(), hv = new THREE.Vector3(), ZZ = new THREE.Vector3(0, 0, 1), STAND = turn(1, 0, 0, -90);
  const STEP = (() => { const h = turn(0, 0, 1, 16), r = h.clone().multiply(turn(0, 1, 0, 8.5)).multiply(h); return { r, d: new THREE.Vector3(0, -.155, .330).applyQuaternion(h.clone().multiply(turn(0, 1, 0, 4.25))) }; })();
  const FR = []; { let q = new THREE.Quaternion(), p = new THREE.Vector3(); for (let k = 0; k < 8; k++) { FR.push([q.clone(), p.clone()]); p = STEP.d.clone().applyQuaternion(q).add(p); q = q.clone().multiply(STEP.r); } const m = FR[0][1].clone().add(FR[5][1]).multiplyScalar(.5); m.z = 0; const ax = FR.slice(0, 6).reduce((a, f) => a.add(f[1]), new THREE.Vector3()).multiplyScalar(1 / 6); ax.z = 0; for (const f of FR) f[1].sub(ax); }
  function hair(nuc, i, top, bot, x, y, z, q, o = {}) { for (let k = 0; k < top.length; k++) for (let s = 0; s < 2; s++) { const op = o.open ? o.open[k] : 0; hq.copy(q).multiply(STAND).multiply(FR[k][0]); if (s) hq.multiply(FLIP); if (op) hq.multiply(hz.setFromAxisAngle(ZZ, -.42 * op)); hp.copy(FR[k][1]).applyQuaternion(STAND).applyQuaternion(q); hv.set(.05 * op, .16 * op, 0).applyQuaternion(hq); nuc.put(i++, 4 + (s ? bot[k] : top[k]), x + hp.x + hv.x, y + hp.y + hv.y, z + hp.z + hv.z, hq, o.size === undefined ? 1 : o.size, .4 * op, o.glow ? o.glow[k] : 0, .5, o.dim === undefined ? 1 : o.dim, o.grey || 0); }
    const f = FR[top.length - 1]; hq.copy(q).multiply(STAND).multiply(f[0]); hp.copy(f[1]).applyQuaternion(STAND).applyQuaternion(q); for (let k = 0; k < 4; k++) nuc.put(i++, 8 + k, x + hp.x, y + hp.y, z + hp.z, hq, o.size === undefined ? 1 : o.size, 0, 0, .5, o.dim === undefined ? 1 : o.dim, o.grey || 0); return i; }
  return { hair, enz, nuc, LCOL, TWIST: 34.3 * Math.PI / 180, RISE: .332, drop() { if (tab) { tab.dispose(); tab = null; } } };
})();
