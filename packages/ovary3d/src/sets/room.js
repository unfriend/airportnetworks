// The hall inside a ripe follicle: you float in it. Its wall of small round cells with light coming through from outside and the net of
// capillaries behind them, the egg in its cloud on its hill, and the roof that thins, opens and lets the egg out. Metres, your seat at the
// origin (models/room.mjs says how big what is). room_in: the light in the hall comes up; room_thin: the roof grows thin; room_tear: it opens;
// room_out: the egg's way out, 0 on its hill, 1 outside.
SETS.room = function (K) {
  const { THREE, clamp, lerp } = K, PL = OVARY3D_DATA.place.ripe, JOIN = OVARY3D_DATA.place.view || {}, st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, set = K.newSet('room'), M = MODELS.meta('room'), f = FX.of(set), v3 = a => ({ value: new THREE.Vector3(...a) }), v1 = x => ({ value: x }), V = (...a) => new THREE.Vector3(...a);
  f.fog(1.2, .19);
  // ---- light: G towards the ovary's skin, from where most of it comes through; the opening O, its light and where its beam falls
  const O = V(...M.T), U0 = V(...M.u0), G = V(...M.glow), BK = V(...M.back);
  const Q = { uG: { value: V(...M.glow) }, uBk: { value: BK }, uO: { value: O }, uU0: { value: U0 }, uIn: v1(1), uThin: v1(0), uTear: v1(0), uOpen: v1(0), uBeam: { value: V(0, 1, 0) }, uWide: v1(.1), uTile: { value: SETS.room.tile }, uNet: { value: MODELS.tex('room', 'v', { repeat: true }) },
    uC: v3(M.C), uPole: v3(M.POLE), uQ1: v3(M.Q1), uQ2: v3(M.Q2), uOut: v1(0), uHere: { value: new THREE.Vector4(0, 0, 0, .62) }, uSmall: v1(0), uAhead: v1(0), uWash: v1(0), uMote: v1(1), uBack: v1(9), uFoot: v3(M.crown) };
  // round your seat (the set's origin, fixed; never the head) there is always room: a mote the drift would bring nearer than about 0.6 m goes round it
  const APART = 'uniform vec4 uHere;\nvec3 apart(vec3 p, float r) { if (r < 1e-4) return p; vec3 d = p - uHere.xyz; float q = length(d); return p + d * (r * exp(-q / (0.6 * r)) / max(q, 1e-4)); }\n';
  const IN_HOLE = `
uniform vec3 uG, uBk, uO, uU0, uC, uPole, uQ1, uQ2, uBeam; uniform float uIn, uThin, uTear, uOpen, uWide, uOut;
// what the opening's light does at P with normal N: x its straight beam, y the soft light of it all round
vec2 opened(vec3 P, vec3 N) {
  vec3 q = P - uO; float a = dot(q, uU0), b = dot(uBeam, uU0); vec3 s = q - uBeam * (a / b); float r = length(s) / uWide, d2 = dot(q, q);
  vec3 l = q / sqrt(d2 + 1e-4); float face = clamp(dot(N, uBeam) * 0.8 + 0.2, 0.0, 1.0);
  return vec2((1.0 - smoothstep(0.25, 1.45, r)) * face * step(a, 0.05), clamp(-dot(N, l) * 0.7 + 0.3, 0.0, 1.0) * clamp(0.25 - dot(l, uU0), 0.0, 1.0) * uWide * uWide * 5.5 / (0.35 + d2)) * uOpen;
}
`;
  const VW = `
attribute vec2 aN; attribute vec4 aCol, aBake, aX; uniform vec3 uBox0, uBox1;
#ifdef ROOF
attribute vec3 aD; attribute vec4 aDn, aOr;
#endif
varying vec3 vP, vN, vT, vCol, vV, vBk; varying vec4 vUv, vM, vL; varying vec2 vRt; varying float vOn, vEdge; varying vec4 vG; uniform float uSmall, uAhead;
${IN_HOLE}
void main() {
  vec3 p = uBox0 + position * uBox1, n = fxOct(aN), d = normalize(p - uC); float edge = 0.0;
  // two charts: one round each pole (ahead and behind), one round the waist
  float c = dot(d, uPole), sg = c < 0.0 ? -1.0 : 1.0; vec3 pl = uPole * sg; vec2 e = vec2(dot(d, uQ1), dot(d, uQ2)); float k = 1.0 / (1.0 + abs(c));
  vUv.xy = e * k * 6.6 / 1.73 + (sg < 0.0 ? 0.37 : 0.0); vec3 T = uQ1 - pl.xyz * 0.0 - (d + pl) * (e.x * k);
  float ph = atan(e.y, e.x); if (aX.x > 0.5) ph += 6.2831853; float cl = clamp(c, -0.97, 0.97); vUv.zw = vec2(ph / 6.2831853 * 12.0, 0.5 * log((1.0 + cl) / (1.0 - cl)) / 6.2831853 * 12.0);
  vec3 T2 = normalize(cross(uPole, d) + vec3(1e-5)), B2 = normalize(uPole - d * c + vec3(1e-5));
  vM.x = smoothstep(0.52, 0.74, abs(c));
  float thin = aX.y;
#ifdef ROOF
  float o1 = clamp((uTear * 1.55 - aOr.x * 0.55), 0.0, 1.0); o1 = o1 * o1 * (3.0 - 2.0 * o1); p += aD * (2.0 * o1); n = normalize(mix(n, aDn.xyz, o1)); edge = aOr.y;
#endif
  // while it is the hollow in the cut ovary: its rim lies close against that hollow's edge (what stands before the cut is left out below: uBack)
  if (uSmall > 0.0) { vec3 q = p - uC; p = uC + q * mix(1.0, ${M.most.toFixed(4)} / length(q), uSmall * smoothstep(-1.2, -0.05, q.z)); }
  vN = n; vT = normalize(T - n * dot(T, n)); vec3 B = cross(vT, n); vRt = vec2(dot(T2, vT), dot(T2, B)); vP = p;
  vec3 eye = fxEye(); vV = eye - p; float dist = length(vV); vBk = fxBack(normalize(mat3(uS) * -vV)); vOn = uA * mix(1.0, fxFog(dist), uFogK.z);
  vCol = aCol.rgb * aCol.rgb; vM.y = aBake.x; vM.z = aBake.y; vM.w = thin; vEdge = edge;
  vL = vec4(opened(p, n), 0.0, aX.z); vec3 g = uBk - p; float g2 = dot(g, g); vG = vec4(g / sqrt(g2 + 0.01), 2.6 / (0.9 + g2 * 0.42) * smoothstep(0.3, 4.5, g2) * (0.10 + 0.90 * (1.0 - aBake.z))); vM.z *= vM.z;
  gl_Position = fxClip(p); if (uAhead > 0.0) { vec4 a = fxClip(p + vV * (min(uAhead, 0.5 * dist) / dist)); gl_Position.z = a.z / a.w * gl_Position.w; }
}`;
  const FW = `
varying vec3 vP, vN, vT, vCol, vV, vBk; varying vec4 vUv, vM, vL; varying vec2 vRt; varying float vOn, vEdge; varying vec4 vG; uniform sampler2D uTile, uNet; uniform float uSmall, uWash, uBack; uniform vec3 uFoot;
${IN_HOLE}
uniform vec3 uAmber, uDeep, uAmb, uRose; uniform vec4 uW;
void main() {
  vec3 V = normalize(vV), n = normalize(vN), T = normalize(vT), B = cross(T, n);
#ifdef ROOF
  if (!gl_FrontFacing) n = -n;
#endif
  vec4 a = texture2D(uTile, vUv.xy), b = texture2D(uTile, vUv.zw); float w = vM.x, k = clamp((a.b - b.b + (w * 2.0 - 1.0) * 1.35) * 3.5 + 0.5, 0.0, 1.0);
  vec2 sa = (a.rg - 0.5) * 2.0, sb = (b.rg - 0.5) * 2.0; sb = vec2(sb.x * vRt.x - sb.y * vRt.y, sb.x * vRt.y + sb.y * vRt.x); vec2 s = mix(sb, sa, k); float h = mix(b.b, a.b, k), nu = mix(b.a, a.a, k); vec3 cel = mix(vec3(0.74, 0.42, 0.36), vec3(1.10, 1.06, 1.0), nu);
  // the net of vessels stands a hand behind the cells: it slides against them as the head moves
  vec3 Vt = V - n * dot(V, n); vec2 off = vec2(dot(Vt, T), dot(Vt, B)) * (-0.055 / max(dot(V, n), 0.35)); vec2 ob = vec2(off.x * vRt.x + off.y * vRt.y, -off.x * vRt.y + off.y * vRt.x);
  float ve = mix(texture2D(uNet, vUv.zw * 0.75 + ob * 0.75 + 0.31, 0.7).r, texture2D(uNet, vUv.xy * 0.75 + off * 0.75 + 0.31, 0.7).r, w);
  float thin = vM.w * uThin; ve *= 1.0 + uThin * (0.35 * smoothstep(0.02, 0.20, vM.w) - 1.35 * smoothstep(0.16, 0.50, vM.w)); ve = clamp(ve, 0.0, 1.0);
  vec3 N = normalize(n + (T * s.x + B * s.y) * uW.x * (1.0 - 0.5 * thin)); float ao = vM.y, nv = clamp(dot(N, V), 0.0, 1.0);
  // through the wall
  float tr = vM.z * uIn, tk = 4.7 * exp(-2.6 * vM.z) + 0.16; float th1 = vM.w * uThin; tk = mix(tk, 0.20, sqrt(clamp(th1 * 1.15, 0.0, 1.0))) + 0.30 * (1.0 - h) * (1.0 - 0.6 * th1); vec3 thr = exp(-tk * vec3(0.60, 1.18, 1.95)) * (uIn * (0.20 + 0.80 * ao * ao) * (0.42 + 0.95 * h) * (0.45 + 0.55 * nv) * (1.02 + 0.10 * th1)) * cel;
  thr = mix(thr, vec3(0.52, 0.036, 0.026) * ((0.13 * uIn + 0.85 * tr) * (0.40 + 0.60 * h)), ve * 0.86);
  // within: from the bright side of the wall over to here, and a little from everywhere
  vec3 g = normalize(vG.xyz); vec3 e = clamp((vec3(dot(N, g)) + vec3(0.55, 0.28, 0.20)) / vec3(1.55, 1.28, 1.20), 0.0, 1.0); vec3 lit = (uAmb * (3.1 * e * vG.w) + vec3(0.066, 0.025, 0.040)) * (uIn * ao * ao);
  vec3 col = vCol * cel * (0.55 + 0.60 * h) * mix(vec3(1.0, 0.60, 0.50), vec3(1.0), smoothstep(0.0, 0.7, h));
  vec3 c = col * lit + thr;
  { float sp = clamp(dot(N, normalize(g + V)), 0.0, 1.0); sp *= sp; sp *= sp; sp *= sp; c += vec3(1.0, 0.74, 0.46) * uIn * ((sp * sp * 0.16 + sp * sp * sp * sp * 1.1) * vG.w * smoothstep(0.45, 0.95, ao) * smoothstep(0.30, 0.75, h)); }
  c *= mix(vec3(1.0), vec3(0.78, 0.34, 0.30), ve * 0.45 * (0.35 + 0.65 * h));
  // the roof grown thin: nothing but light through it
  c = mix(c, thr, 0.75 * smoothstep(0.05, 0.7, thin)); c *= mix(vec3(1.0), vec3(1.36, 0.93, 0.62), smoothstep(0.10, 0.75, thin));
  // the light of the opening
  float bm = vL.x * (0.35 + 0.9 * clamp(dot(N, uBeam), 0.0, 1.0)); c += (col * 1.5) * uRose * (bm * 0.95 + vL.y * 0.55 * (0.55 + 0.45 * dot(N, normalize(uO - vP)))) ;
  c += uRose * (pow(clamp(dot(N, normalize(uBeam + V)), 0.0, 1.0), 60.0) * 0.7 * vL.x * smoothstep(0.35, 0.75, h));
#ifdef ROOF
  c += uRose * (0.55 * uTear * pow(vEdge, 5.0) * (0.5 + 0.8 * h)) ;
#endif
  // on the way in it is an open bowl: its back closes behind you, cell by cell, once you are inside (uBack: how far behind its middle it reaches)
  if (uBack < 4.4 && vP.z > uC.z + uBack + 0.5 * (h - 0.5)) discard;
  c *= uGain.w; float here = vOn; if (uWash > 0.0) { float u = 0.5 + 0.5 * dot(normalize(vP), uU0); c = mix(c, mix(vec3(0.36, 0.110, 0.038), vec3(1.7, 0.86, 0.40), u * u * u) * (0.30 + 0.95 * h * ao), 0.84 * clamp(uWash * (0.55 + 0.75 * u * u), 0.0, 1.0)); }
  // while it is the hollow in the cut ovary: its cells spread from the hill over that hollow's lining, and have the lining's honey color until you go in
  if (uSmall > 0.0) { float far = length(vP - uFoot) * 0.19 + 0.09 * (h - 0.5) + 0.026 * sin(vP.x * 5.0 + 2.0 * sin(vP.y * 4.0)) + 0.010 * sin(vP.y * 9.0 + 2.0 * sin(vP.x * 6.0 + vP.z * 4.0)); if (far > uA * 1.25 - 0.12) discard; here = vOn / max(uA, 0.001);
    float l = dot(c, vec3(0.45, 0.45, 0.10)) + 0.012; c = mix(c, vec3(1.0, 0.54, 0.22) * (l * 3.3), uSmall * 0.72 * (1.0 - 0.5 * ve)); }
  if (uAR > 0.5) {   // in your own room the hall is an open bowl before you: to the sides the wall comes apart, cell by cell, its creases first
    float m = max(uSmall, smoothstep(0.02, 0.62, dot(normalize(vP), vec3(0.062, 0.139, -0.988)))), on = here * smoothstep(0.0, 0.30, m * 1.35 - 0.30 + (h - 0.45) * 0.75 * (1.0 - m)); gl_FragColor = vec4(fxFin(c) * on, on); return; }
  gl_FragColor = vec4(fxFin(mix(vBk, c, here)), 1.0);
}`;
  const W4 = { uAmber: v3([1.0, .53, .19]), uDeep: v3([.46, .070, .035]), uAmb: v3([.60, .45, .33]), uRose: v3([1.0, .76, .60]), uW: { value: new THREE.Vector4(2.1, 0, 0, 0) } };
  const wallMat = (geo, roof) => { const b = geo.userData.box, U = FX.own(set, Object.assign({ uBox0: v3(b[0]), uBox1: v3(b[1]) }, Q, W4)), m = new THREE.ShaderMaterial({ name: roof ? 'room-roof' : 'room-wall', defines: roof ? { ROOF: 1 } : {}, uniforms: U, vertexShader: FX.code.shared + FX.code.vshared + VW, fragmentShader: FX.code.shared + FW }); m.toneMapped = false; m.side = roof ? THREE.DoubleSide : THREE.FrontSide; m.blending = THREE.NoBlending; set.mats.push(m); return m; };
  const gw = MODELS.geo('room', 'wall').clone(), gr = MODELS.geo('room', 'roof').clone(); gw.userData = MODELS.geo('room', 'wall').userData; gr.userData = MODELS.geo('room', 'roof').userData;
  const B4 = (n, w, nor = true) => new THREE.BufferAttribute(MODELS.arr('room', n), w, nor); gw.setAttribute('aX', B4('wx', 4)); gr.setAttribute('aX', B4('rx', 4)); gr.setAttribute('aD', B4('rd', 3)); gr.setAttribute('aDn', B4('rn', 4)); gr.setAttribute('aOr', B4('ro', 4));
  const wall = new THREE.Mesh(gw, wallMat(gw)), roof = new THREE.Mesh(gr, wallMat(gr, true)); for (const e of [wall, roof]) { e.frustumCulled = false; set.group.add(e); }
  // ---- outside: rose light and, against it, the frilled fringe of the tube, soft as a thing out of focus
  const outM = new THREE.ShaderMaterial({ name: 'room-outside', side: THREE.DoubleSide, uniforms: FX.own(set, Object.assign({ uBox0: { value: null }, uBox1: { value: null } }, Q)), vertexShader: FX.code.shared + FX.code.vshared + `
attribute vec2 aN; attribute vec4 aA, aB; uniform vec3 uBox0, uBox1, uO, uU0; varying vec4 vA, vB; varying vec3 vN, vP; varying float vIn;
void main() {
  vec3 p = uBox0 + position * uBox1, n = fxOct(aN); float v = aA.y, ph = aA.w * 6.2831853;
  if (aA.x > 0.5) { vec3 q = p - uO; q -= uU0 * dot(q, uU0); vec3 r = normalize(q), w = cross(uU0, r); float b = v * v; p += uU0 * (b * 0.13 * sin(uT * 0.42 + ph + v * 2.4)) + w * (b * 0.17 * sin(uT * 0.31 + ph * 1.7 + v * 1.6)) + n * (0.028 * v * sin(uT * 0.8 + ph + v * 9.0 + aA.z * 5.0)); }
  vA = aA; vB = aB; vN = n; vP = p; { vec3 e = fxEye(), d = p - e; vec3 q = e + d * (dot(uO - e, uU0) / max(dot(d, uU0), 1e-3)) - uO; vIn = length(q); } gl_Position = fxClip(p);
}`, fragmentShader: FX.code.shared + `
varying vec4 vA, vB; varying vec3 vN, vP; varying float vIn; uniform float uOpen, uWash; uniform vec3 uO, uU0;
void main() {
  vec3 q = vP - uO; float z = dot(q, uU0); q -= uU0 * z; float r = length(q - vec3(0.15, 0.10, 0.0)), g = exp(-r * r * 0.55);
  vec3 sky = mix(vec3(0.30, 0.085, 0.070), vec3(3.4, 2.35, 1.70), g * g), c = sky;
  if (vA.x > 0.5) { float e = vB.z, k = vB.y; vec3 rose = mix(vec3(0.44, 0.070, 0.060), vec3(0.95, 0.34, 0.24), 0.25 + 0.75 * e); float thru = 0.30 + 0.70 * abs(dot(normalize(vN), uU0)); c = rose * (0.16 + 0.75 * g * thru * (0.5 + 0.7 * vB.x)) * (0.45 + 0.55 * k); c += min(sky, vec3(1.25, 0.74, 0.56)) * (0.42 * pow(e, 5.0)); c *= 0.86 + 0.14 * sin(vA.z * 46.0 + 5.0 * sin(vA.y * 6.0)); c = mix(c, min(sky, vec3(1.25, 0.74, 0.56)), 0.05 + 0.18 * smoothstep(0.4, 1.6, z)); }
  float al = vA.x > 0.5 ? smoothstep(0.0, 0.75, vB.w) : 1.0; c *= mix(vec3(0.34, 0.27, 0.24), vec3(1.0), smoothstep(0.15, 0.95, uOpen)); c = mix(c, vec3(3.4, 2.7, 2.1), 0.85 * uWash); al *= 1.0 - (uAR > 0.5 ? smoothstep(0.80, 1.0, vIn) : smoothstep(1.02, 1.12, vIn));   // (nothing of it beside the hall, for an eye that stands behind you or on a narrow page)
   gl_FragColor = vec4(fxFin(c * uGain.w), 1.0) * al;
}` }); outM.toneMapped = false; FX.over(outM); set.mats.push(outM);
  const go1 = MODELS.geo('room', 'outer').clone(); { const b = MODELS.geo('room', 'outer').userData.box; outM.uniforms.uBox0.value = V(...b[0]); outM.uniforms.uBox1.value = V(...b[1]); } go1.setAttribute('aA', B4('oa', 4)); go1.setAttribute('aB', B4('ob', 4));
  const outside = new THREE.Mesh(go1, outM); outside.renderOrder = 5; outside.frustumCulled = false; set.group.add(outside);
  // ---- the way out: off the hill, up in a slow bow, through the middle of the opening and on. The same line here and in the shaders
  const E0 = V(...M.egg), W1 = E0.clone().add(V(-.20, .52, .42)), W3 = O.clone().add(V(...M.X1).multiplyScalar(M.mid[0])).addScaledVector(V(...M.Y1), M.mid[1]), W2 = W3.clone().addScaledVector(U0, -1.05).add(V(-.06, -.10, .10)), SO = .74, W4a = W3.clone().sub(W2).multiplyScalar(3 / SO);
  const way = (s, out) => { if (s <= SO) { const t = s / SO, u = 1 - t; return out.set(0, 0, 0).addScaledVector(E0, u * u * u).addScaledVector(W1, 3 * u * u * t).addScaledVector(W2, 3 * u * t * t).addScaledVector(W3, t * t * t); } return out.copy(W3).addScaledVector(W4a, s - SO); };
  Object.assign(Q, { uE0: { value: E0 }, uW1: { value: W1 }, uW2: { value: W2 }, uW3: { value: W3 }, uW4: { value: W4a }, uSpin: { value: new THREE.Vector4(0, 0, 0, 1) }, uFlow: v1(0), uCut1: v3([0, 0, 0]), uCut2: v3([0, 0, 0]), uX1: v3(M.X1), uY1: v3(M.Y1) });
  const WAY = `uniform vec3 uE0, uW1, uW2, uW3, uW4, uO, uU0; uniform vec4 uSpin; uniform float uOut, uFlow, uOpen;
vec3 way(float s) { if (s > ${SO}) return uW3 + uW4 * (s - ${SO}); float t = s / ${SO}, u = 1.0 - t; return uE0 * (u * u * u) + uW1 * (3.0 * u * u * t) + uW2 * (3.0 * u * t * t) + uW3 * (t * t * t); }
`, PULL = `float parted(float fo) { return smoothstep(0.50, 0.92, uOut) * (1.0 - smoothstep(0.34, 0.52, fo)); }
// a place p of the cloud (or on the strings below it: fo from 0 on the hill to 1 with the egg) on its way out
vec3 pulled(vec3 P, float fo) {
  vec3 r = P - uE0; float s = max(uOut - (1.0 - fo) * 0.26, 0.0) * smoothstep(0.05, 0.85, fo); s *= 1.0 - 0.62 * parted(fo); s += (uOut - s) * 0.55 * smoothstep(0.50, 0.92, uOut) * smoothstep(0.36, 0.60, fo); vec3 T = normalize(way(s + 0.02) - way(max(s - 0.02, 0.0)) + 1e-5); float back = max(-dot(r, T), 0.0), mv = smoothstep(0.0, 0.22, s);
  s = max(s - mv * back * 0.22 * fo * fo, 0.0); vec4 q = uSpin; q.xyz *= fo; q = normalize(q); vec3 r1 = fxTurn(q, r), a1 = T * dot(r1, T); r1 = mix(r1, a1 * 1.3 + (r1 - a1) * mix(0.45, 1.0, fo), mv);
  { float b = fo * (1.0 - fo) * 4.0 * mv, a = P.x * 23.0 + P.z * 17.0; vec3 w = cross(T, vec3(0.2, 0.3, 1.0)); r1 += (w * sin(fo * 5.0 + 0.35 * a + uT * 0.33) + cross(T, w) * cos(fo * 6.3 + 0.27 * a - uT * 0.27)) * (0.050 * b); }
  return way(s) + r1 + 0.012 * sin(uT * vec3(0.31, 0.37, 0.29) + P.zxy * 9.0) * (0.4 + length(r) * 3.0) * smoothstep(0.02, 0.4, fo);
}
`;
  // ---- the egg on its hill, and every cell that stands free
  const go = new THREE.Group(); set.group.add(go); const ball = EGGK.ball(set, { order: 55 }), U = ball.material.uniforms, ES = M.es; const uB = U.uA = { value: 1 }; U.uAhead = Q.uAhead; ball.scale.setScalar(ES); go.add(ball); go.position.set(...M.egg);
  { const l = BK.clone().sub(E0).normalize(); U.uLit.value.set(l.x, l.y, l.z, 1.9); }; U.uLitC.value.set(1, .78, .50); U.uFront.value.set(.105, .070, .046); U.uDense.value = .72; U.uBody.value.set(.62, .66, .42).normalize(); U.uSheen.value = .30;
  const uLit2 = { value: U.uLit.value.clone() }, cells = EGGK.cells(set, M.n, { uniforms: Object.assign({}, Q, { uLit: uLit2, uLitC: U.uLitC, uFront: v3([.17, .115, .085]) }), head: 'uniform float uWash;\n#ifdef attribute\n' + WAY + PULL + 'uniform float uSmall; float gone = 0.0;\n#endif\n', last: 'vCol = mix(vCol, vec3(0.92, 0.66, 0.40) * (0.25 + 0.75 * dot(vCol, vec3(0.4, 0.5, 0.1))), uSmall * 0.8); vBk = mix(vBk, vec3(1.25, 0.80, 0.62), step(0.001, gone)); vOn *= 1.0 - gone;', move: `
  { float ap = smoothstep(0.1, 0.9, uA); ra *= ap; rb *= ap; }   // (small things come and go by their size with the scene: by light alone they would stand as dark dots before the next one)
  { float fo = S.w; if (fo > 0.01) { vec3 P1 = pulled(P, fo), d1 = pulled(P + ax * 0.01, fo) - P1; float mv = smoothstep(0.0, 0.10, uOut) * (1.0 - smoothstep(0.75, 1.0, fo)); vec3 f1 = pulled(P, min(fo + 0.03, 1.0)) - P1; ax = normalize(mix(normalize(d1), normalize(f1 + 1e-5), mv)); rb *= 1.0 + 0.5 * mv; P = P1; S.y = mix(S.y, 1.0, 0.6 * uOpen * smoothstep(0.0, 0.1, uOut)); gone = 0.85 * smoothstep(0.05, 0.9, dot(P - uW3, uU0)); } else { S.y = max(S.y, 0.42 * uOpen); col = mix(col, vec3(0.74, 0.46, 0.25), 0.55 * uOpen); } }`, dense: .58, shine: .30, body: 'c = c * (0.58 + 0.62 * side) + vCol * uLitC * (vS.y * (0.05 + 0.20 * nv) * (0.35 + 0.65 * side)); c *= mix(vec3(1.0, 0.80, 0.66), vec3(1.0), side); c = mix(c, vec3(1.0, 0.52, 0.27) * (0.55 + 0.60 * nv), 0.75 * uWash);' }); { const p = MODELS.arr('room', 'cp'), q = MODELS.arr('room', 'ca'), P = cells.at.iP, A = cells.at.iQ; for (let i = 0; i < p.length; i++) { const w = i % 4 === 3; P[i] = p[i] * (w ? M.sw : M.sp); A[i] = q[i] * (w ? M.sw : 1 / 32767); } } cells.at.iS.set(MODELS.arr('room', 'cs')); cells.at.iC.set(MODELS.arr('room', 'cc')); set.group.add(cells);
  // the cloud's sticky stuff: fine threads from the hill into the cloud, drawn out behind the egg as it goes
  { const sn = MODELS.arr('room', 'sn'), sp = MODELS.arr('room', 'sp'), L = []; for (let i = 0, o = 0; i < sn.length; i++) { const pts = []; for (let k = 0; k < sn[i]; k++, o += 3) pts.push([sp[o] * M.sp, sp[o + 1] * M.sp, sp[o + 2] * M.sp]); L.push({ pts, w: .0022, light: .5 + .5 * ((i * 37 % 100) / 100), col: '#ffd9a8' }); }
    const silk = FX.threads(set, L, { light: .30, minPx: .55, maxPx: 2.2, order: 56, depth: false, uniforms: Q, head: '#ifdef attribute\n' + WAY + PULL + '#endif\n', move: `{ float e = 0.02, a = s2.x, b = s2.y; vec3 a0 = pulled(A, a), b0 = pulled(B, b); Ta = pulled(A + Ta * e, a) - a0; Tb = pulled(B + Tb * e, b) - b0; A = a0; B = b0; if (uOut > 0.001) { Ta = mix(Ta, normalize(B - A) * e, 0.7); Tb = mix(Tb, normalize(B - A) * e, 0.7); } light *= smoothstep(0.0, 0.10, a) * (0.35 + 0.65 * uOpen) * (1.0 - smoothstep(0.48, 0.74, uOut) * smoothstep(0.20, 0.36, a) * smoothstep(0.66, 0.46, a)); }` }); set.group.add(silk); }
  // ---- the fluid: motes that drift, light up in the beam and go with it
  const motes = FX.beads(set, 770, { rough: .5, minPx: .7, glow: 1.5, split: false, order: 30, uniforms: Q, head: '#ifdef attribute\n' + APART + WAY + '#endif\nuniform vec3 uBeam, uX1, uY1, uCut1, uCut2, uC; uniform float uWide, uTear, uMote;', move: `
  if (iCol.a < 0.01) {
    float l = P.y, w = P.x, a = w < 0.5 ? 3.75 : 0.35, go = smoothstep(l * 0.8, l * 0.8 + 0.2, clamp(uTear * 1.7 - 0.45, 0.0, 1.0)) * (1.0 - smoothstep(0.55, 0.9, uOut));
    vec3 rim = w < 0.5 ? uCut1 : uCut2, d = uU0 * (0.40 * l) - (uX1 * cos(a) + uY1 * sin(a)) * (0.10 * l + 0.34 * l * l); vec3 c = vec3(sin(l * 6.0 + uT * 0.21 + w * 2.0), sin(l * 5.0 - uT * 0.17 + 1.0), cos(l * 7.0 + uT * 0.13)) * (0.07 * l);
    P = rim + d + c + (vec3(iAux.y, iAux.z, iAux.w) - 0.5) * (0.006 + 0.15 * l * l * l); r *= go * (1.0 - 0.7 * l); on = go > 0.01 ? 1.0 : 0.0; lit = 0.0;
  } else { float a = iAux.y * 6.283, b = iAux.z, w = iAux.w; P += vec3(sin(uT * 0.05 + a), 0.8 * sin(uT * 0.037 + a * 2.3) , cos(uT * 0.043 + a * 1.7)) * (0.10 + 0.16 * b);
    float s = clamp((uFlow - 0.55 * w) / 0.45, 0.0, 1.0); s = s * s * (3.0 - 2.0 * s); vec3 E = uW3 + uU0 * 0.5; P = mix(P, E + (P - E) * 0.10, s); P += cross(uU0, P - E) * (0.5 * s * (1.0 - s));
    vec3 q = P - uO; q -= uBeam * (dot(q, uU0) / dot(uBeam, uU0)); float in1 = (1.0 - smoothstep(0.6, 1.3, length(q) / uWide)) * uOpen; lit = mix(lit, 1.0, in1); col = mix(col, vec3(1.0, 0.82, 0.70), in1 * 0.8) * (1.0 + 1.6 * in1); }
  P = apart(P, uHere.w); r *= uMote;   // (uMote: they come as you arrive: on the way in one would pass close by your face)
  r *= smoothstep(0.1, 0.9, uA);` });
  { let sd = 7; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; }; for (let i = 0; i < 640; i++) { let x, y, z; do { x = 5.4 * (r() - .5); y = 4.6 * (r() - .5) + .2; z = 5.4 * (r() - .5) - .3; } while (Math.hypot(x, y, z) < .7 || Math.hypot(x / 2.7, (y - .2) / 2.35, (z + .3) / 2.65) > .92); const b = r(); motes.at.iPos.set([x, y, z, .0013 + .0022 * b * b], 4 * i); motes.at.iCol.set([255, 200 + 40 * r(), 120 + 50 * r(), 40 + 50 * r()], 4 * i); motes.at.iAux.set([120, 255 * r(), 255 * r(), 255 * r()], 4 * i); } 
    // (the last 130 are red blood cells: two capillaries at the edge that bleed a little, a thread each, drawn out with the fluid)
    for (let i = 0; i < 130; i++) { const k = 640 + i, w = i < 84 ? 0 : 1; motes.at.iPos.set([w, (i % 84) / 84 + .01 * r(), r(), .0050 + .0022 * r()], 4 * k); motes.at.iCol.set([214, 38, 28, 0], 4 * k); motes.at.iAux.set([235, 255 * r(), 255 * r(), 255 * r()], 4 * k); }
    motes.sent(); set.group.add(motes); }
  // the beam in the fluid: a soft round of light, brightest along its middle
  const beamM = FX.add(new THREE.ShaderMaterial({ name: 'room-beam', uniforms: FX.own(set, Q), vertexShader: FX.code.shared + FX.code.vshared + `uniform vec3 uBeam, uO, uU0, uW3; uniform float uWide; varying vec3 vN, vV; varying vec2 vQ;
void main() { vec3 a = normalize(cross(uBeam, vec3(0.3, 0.1, 1.0))), b = cross(uBeam, a); float l = position.y, w = uWide * (1.05 + 0.55 * l); vec3 r = a * position.x + b * position.z, p = uW3 - uBeam * (l * 3.6 - 0.25) + r * w; vN = r; vV = fxEye() - p; vQ = vec2(l, atan(position.z, position.x)); gl_Position = fxClip(p); }`,
    fragmentShader: FX.code.shared + `varying vec3 vN, vV; varying vec2 vQ; uniform float uOpen; void main() { float f = abs(dot(normalize(vN), normalize(vV))); f = f * f * f * f; float l = vQ.x, s = 0.75 + 0.25 * sin(vQ.y * 5.0 + 1.3 * sin(vQ.y * 3.0 + uT * 0.1) + uT * 0.07); vec3 c = vec3(1.0, 0.76, 0.55) * (0.27 * f * s * smoothstep(0.0, 0.10, l) * exp(-l * 1.7) * (1.0 - smoothstep(0.75, 1.0, l)) * uOpen); gl_FragColor = vec4(fxFin(c), 0.0) * uA; }` })); beamM.toneMapped = false; set.mats.push(beamM);
  const bg = new THREE.CylinderGeometry(1, 1, 1, 40, 12, true); bg.translate(0, .5, 0); const beam = new THREE.Mesh(bg, beamM); beam.frustumCulled = false; beam.renderOrder = 58; set.group.add(beam);
  const flood = FX.glow(set, 1, { light: 2.4, fall: 3.2, order: 90 }); flood.material.depthTest = false; flood.at.iPos.set([W3.x, W3.y, W3.z, 1]); flood.at.iCol.set([255, 214, 164, 0]); set.group.add(flood);
  const ro = MODELS.arr('room', 'ro'), rd = MODELS.arr('room', 'rd'), rp = gr.attributes.position.array, [bp, bs] = gr.userData.box, cuts = [Q.uCut1.value, Q.uCut2.value];
  const spin = new THREE.Quaternion(), axis = V(.5, .3, .8).normalize(), P0 = V(0, 0, 0), dir = V(0, 0, 0), l0 = V(U.uLit.value.x, U.uLit.value.y, U.uLit.value.z);
  return Object.assign(set, { light: 1, mood: { top: '#22100b', low: '#0d0405', pool: '#74401a', size: 1.0, up: .42 }, params: { room_in: 1, room_thin: 0, room_tear: 0, room_out: 0 },
    update(S, t) {
      { const e = st(.24, 1, S.room_in), k = lerp(Math.sqrt(PL[3] * .985 / M.most), 1, e) ** 2; Q.uSmall.value = 1 - st(.38, .66, S.room_in);   // (first the ovary goes from round the hollow, then the hollow grows round you)
        set.group.scale.setScalar(k); f.fog(1.2 / k, .19 * k); set.group.position.set((PL[0] - M.C[0] * k) * (1 - e), (PL[1] - M.C[1] * k) * (1 - e), (PL[2] - M.C[2] * k) * (1 - e)); const p = set.group.position; Q.uHere.value.set(-p.x / k, -p.y / k, -p.z / k, .66 / k); set.xr.in = e; Q.uMote.value = st(.78, 1, S.room_in); Q.uBack.value = 4.5 * st(.60, .98, S.room_in); Q.uAhead.value = (1 - st(.54, .66, S.room_in)) * (.30 + 2.2 * (k * M.most - PL[3])) / k; }   // (uAhead: while it is small all of it is measured a little nearer than it is, before the ovary's own lining, which lies in front of some of the hall's folds)
      const op = Math.max(0, S.room_tear), out = Math.max(0, S.room_out); Q.uIn.value = (.72 + .28 * S.room_in) * (1 - .25 * Math.min(1, op * 1.5)); Q.uThin.value = S.room_thin; Q.uTear.value = op; Q.uOut.value = out; Q.uFlow.value = Math.min(1, .35 * op + .75 * out); Q.uOpen.value = Math.min(1, op * 1.6); Q.uWash.value = st(.60, 1, out) ** 2;   // (squared: an eye goes by ratios)
       Q.uWide.value = .05 + .58 * op;
      // the beam comes in steeply, falls on the hill and slides back over the floor towards you
      Q.uBeam.value.copy(W3).sub(E0).normalize(); { const q = 1 - Math.min(1, op * 1.15), b = Q.uBeam.value; b.x += -.55 * q * q - .30 * out * out; b.z += .30 * q * q + .55 * out * out; b.normalize(); } outside.visible = beam.visible = op > .001;
      if (op > .1) for (let i = 0; i < 2; i++) { const v = M.bleed[i], o = clamp(op * 1.55 - ro[4 * v] / 255 * .55, 0, 1), e = 2 * o * o * (3 - 2 * o) / 32767; cuts[i].set(bp[0] + rp[3 * v] / 65535 * bs[0] + rd[3 * v] * e, bp[1] + rp[3 * v + 1] / 65535 * bs[1] + rd[3 * v + 1] * e, bp[2] + rp[3 * v + 2] / 65535 * bs[2] + rd[3 * v + 2] * e); }
      { const k = st(.62, 1, out) ** 2; const h = .085 * st(.1, 1, op); flood.visible = h > .002; if (flood.visible) { flood.at.iPos[3] = 1.15 + .9 * h + 9 * Math.sqrt(k); flood.at.iCol[3] = 255 * Math.min(1, h * (1 + 1.2 * Math.sqrt(k)) + k * .10); flood.sent(); } }
      way(out, P0); go.position.copy(P0); ball.material.depthWrite = set.uA.value > .98 && out < .7; uB.value = set.uA.value * (1 - .62 * st(.3, 1.6, dir.copy(P0).sub(W3).dot(U0))); go.position.y += .004 * Math.sin(t * .5); spin.setFromAxisAngle(axis, .9 * out); go.quaternion.copy(spin); Q.uSpin.value.set(spin.x, spin.y, spin.z, spin.w);
      dir.copy(W3).sub(P0); const near = dir.length(); if (near > .02) dir.multiplyScalar(1 / near); else dir.copy(U0); const w = Math.min(1, op * op * .8 + out); dir.lerp(l0, 1 - w); if (out > .6) dir.lerp(U0, Math.min(1, (out - .6) * 4)); dir.normalize(); uLit2.value.set(dir.x, dir.y, dir.z, 2.0 + .5 * w);
      dir.z -= .95; dir.normalize(); U.uLit.value.set(dir.x, dir.y, dir.z, 1.75 + .35 * w);   // (the egg itself is lit a little more from behind than the hall's light comes: that makes it glow; the cells round it keep the true direction)
    },
    anchors: { egg: () => [go.position.x, go.position.y + .11, go.position.z], hill: [M.crown[0] + .1, M.crown[1] - .25, M.crown[2] + .2], opening: W3.clone().addScaledVector(V(...M.X1), .62).add(V(.10, -.42, .05)).toArray(), wall: [-1.75, .75, -2.2], fluid: [-.55, .25, -1.5], center: [0, 0, -1.6] },
    labels: [],
    // (ripe: the ovary's own view of its ripe follicle, where the hall is still small; in, hill, tear: the page's camera, which may stand behind you, outside: a wall seen from its back is not drawn; out: close under the opening, after the egg; seat: where you are in a headset)
    cam: { default: [3, 2, 4.4, .05, .10, -1.7], in: [3, 2, 4.4, .05, .10, -1.7], ripe: JOIN.ripe || [-8, 8, 1.9, -.42, .28, 0], hill: [-7, 7, 2.3, .06, -.36, -1.95], tear: [-6, -12, 4.1, .22, 1.34, -2.0], out: [-10, -30, 1.7, W3.x + .10, W3.y, W3.z], seat: [0, 0, .01, 0, 0, 0] },
    xr: { unit: 1, seat: 'seat', in: 1 },   // (in: how far a headset has gone from the picture before to its seat in the hall, engine/e5_xr.js)
    controls: [],
    explore: () => ({ room_in: 1, room_thin: 0, room_tear: 0, room_out: 0 }),
    api: () => ({ cells: M.n }),
  });
};
// the cobble's picture: slopes and height of the cells from its height, its nucleus and tint in the last channel
SETS.room.prep = ms => { if (!(EGGK.prep() && MODELS.prep('room', ms))) return false; if (SETS.room.tile) return true; const g = SETS.room.job || (SETS.room.job = SETS.room.make()), r = g.next(); if (r.done) { SETS.room.tile = r.value; SETS.room.job = null; } return !!r.done; };
SETS.room.make = function* () {
  const read = k => { const b = MODELS.tex('room', k).image, c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return [x.getImageData(0, 0, b.width, b.height).data, b.width]; };
  const [h, N] = read('h'); yield 0; const [v] = read('c'); yield 0; const D = new Uint8Array(4 * N * N), m = N - 1, H = (i, j) => h[4 * ((i & m) + N * (j & m))];
  for (let j = 0, o = 0; j < N; j++) { for (let i = 0; i < N; i++, o += 4) { D[o] = 127.5 - .92 * (H(i + 1, j) - H(i - 1, j)); D[o + 1] = 127.5 - .92 * (H(i, j + 1) - H(i, j - 1)); D[o + 2] = h[o]; D[o + 3] = v[o]; } if (j % 200 === 199) yield 0; }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = 'room cobble'; return t;
};
