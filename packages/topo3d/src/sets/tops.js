// The 123 slides as spinning tops. A top's axis is the water's height on the poster's ruler (1.5 um at the tip, 60 um at the end of the
// stem, logarithmic), and it is as wide at each height as the slide has islands there: its loop curve (TDATA), scaled as
// the poster scales them. Nothing is worked out here but where a top stands.
//   tops_paint  0 all of plain wood, 1 blue for healthy and red for cirrhosis        tops_go  0 one crowd, 1 parted by what they are,
//   2 parted by what the computer said of each while it had not seen it (held-out)   tops_fall  the ones it got wrong fall over and roll out to the front, one after another: seconds since the first
//   tops_band   the heights that speak for cirrhosis light up (5 to 10, 10 to 15 um) tops_mean  the two groups' averages, large
//   tops_meet  the two averages stand one inside the other                         tops_ring, tops_lit  a ring of light at one height on both: from high up (0) to 8 um (1)
//   tops_own    the patch's own top (its islands counted at every height), as high as the land's ruler, alone in the middle
//   tops_pick   one that stands out (its number, -1 none)                            tops_dim   the others darker
// (of the axis the middle, where the islands are, is drawn longer and the bare ends shorter: height t of a top stands for TOPS_W(t) on the ruler)
const TOPS_H = .47, TOPS_OWN = LAND_H * LAND_UM / TOPS_H, TOPS_K = .225, TOPS_A = .42, TOPS_W = t => t + TOPS_A * (Math.sin(6.28319 * (t - .03)) + Math.sin(.188496)) / 6.28319, TOPS_BACK = u => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (TOPS_W(m) < u) a = m; else b = m; } return a; }, TOPS_FALL = [.30, 1.3, 2.3];
SETS.tops = function (K) {
  const { clamp, lerp } = K, set = K.newSet('tops'), D = TDATA.D, h1 = D.h1, N = D.labels.length, ROW = 64, lab = D.labels, held = h1.held, u5 = TDATA.u(5), u10 = TDATA.u(10), u15 = TDATA.u(15), u8 = TDATA.u(8);
  // every curve at 64 heights, as a picture the tops read their outline from; two more rows for the averages
  const val = (c, u) => { let a = 0, b = c.length / 2 - 1; if (u <= c[0]) return c[1]; while (b - a > 1) { const m = (a + b) >> 1; if (c[2 * m] <= u) a = m; else b = m; } const x = c[2 * a], y = c[2 * b]; return y > x ? lerp(c[2 * a + 1], c[2 * b + 1], clamp((u - x) / (y - x), 0, 1)) : c[2 * a + 1]; };
  const own = []; for (let k = 0; k <= 400; k++) own.push(k / 400, TDATA.betti(D.patch.h1, TDATA.rOf(k / 400)) * LAND_SLOT / 87 / (TOPS_K * TOPS_H * TOPS_OWN));
  const NT = N + 3, px = new Uint8Array(4 * ROW * NT), all = h1.curves.concat([h1.means.healthy, h1.means.cirrhosis, own]), wide = new Float32Array(NT);
  all.forEach((c, i) => { const s = []; for (let k = 0; k < ROW; k++) { let t = 0; for (let j = -2; j <= 2; j++) t += val(c, (k + j * .35) / (ROW - 1)); s.push(t / 5); } for (let k = 0; k < ROW; k++) { const v = i < N || i === N + 2 ? s[k] : s[k] * .72; px[4 * (i * ROW + k)] = Math.round(255 * clamp(v, 0, 1)); px[4 * (i * ROW + k) + 1] = Math.round(255 * clamp(.5 + (s[Math.min(ROW - 1, k + 1)] - s[Math.max(0, k - 1)]) * 1.6, 0, 1)); wide[i] = Math.max(wide[i], v / Math.max(.15, TOPS_BACK(k / (ROW - 1)))); } });   // (the averages are drawn as wide as a typical slide)
  const tex = new THREE.DataTexture(px, ROW, NT, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;

  // where they stand
  const r = K.rng(12), GA = 2.39996, disc = (list, cx, cz, gap, to) => list.forEach((i, k) => { const a = k * GA + .7, q = gap * Math.sqrt(k + .5); to[2 * i] = cx + q * Math.cos(a); to[2 * i + 1] = cz + q * Math.sin(a); }), idx = Array.from({ length: N }, (_, i) => i), mix = idx.slice(); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
  const A = new Float32Array(2 * N), B = new Float32Array(2 * N), C = new Float32Array(2 * N); disc(mix, 0, 0, .142, A); disc(mix.filter(i => !lab[i]), -.97, -.10, .110, B); disc(mix.filter(i => lab[i]), .97, -.10, .110, B); disc(mix.filter(i => !held[i]), -.97, -.10, .110, C); disc(mix.filter(i => held[i]), .97, -.10, .110, C);
  const wrong = idx.filter(i => held[i] !== lab[i]), nth = new Map(wrong.map((i, k) => [i, k]));
  const iA = new Float32Array(4 * NT), iB = new Float32Array(4 * NT), iC = new Float32Array(4 * NT), iD = new Float32Array(2 * NT);   // (iD: where a wrong one comes to lie, side by side round the front of the table)
  wrong.slice().sort((a, b) => C[2 * b] - C[2 * a]).forEach((i, k) => { const a = lerp(.66, 2.48, k / Math.max(1, wrong.length - 1)); iD.set([1.90 * Math.cos(a), 1.90 * Math.sin(a)], 2 * i); });
  for (let i = 0; i < NT; i++) { const m = i >= N, g = m ? i - N : lab[i]; iA.set(m ? [g ? .42 : -.42, .95, g ? .42 : -.42, .95] : [A[2 * i], A[2 * i + 1], B[2 * i], B[2 * i + 1]], 4 * i); iB.set(m ? [g ? .42 : -.42, .95, -1, 0] : [C[2 * i], C[2 * i + 1], nth.has(i) ? nth.get(i) / wrong.length : -1, Math.atan(TOPS_K * wide[i])], 4 * i); iC.set([i, g, r(), m ? 1 : 0], 4 * i); if (i === N + 2) { iA.fill(0, 4 * i); iB.set([0, 0, -1, 0], 4 * i); iC.set([i, 0, .3, 2], 4 * i); } }
  const shape = (R, S) => { const p = [], ix = []; for (let j = 0; j <= R; j++) for (let k = 0; k <= S; k++) p.push(k / S, j / R, 0); for (let j = 0; j < R; j++) for (let k = 0; k < S; k++) { const a = j * (S + 1) + k, b = a + S + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); for (const [k, v] of [['iA', iA], ['iB', iB], ['iC', iC], ['iD', iD]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(v, k === 'iD' ? 2 : 4)); g.instanceCount = NT; return g; };
  const U = { uCv: { value: tex }, uGo: { value: 0 }, uFall: { value: 0 }, uPaint: { value: 0 }, uBand: { value: 0 }, uMean: { value: 0 }, uOwn: { value: 0 }, uPick: { value: -1 }, uDim: { value: 0 }, uU: { value: LK.V3([u5, u10, u15]) }, uIn: { value: 1 }, uMeet: { value: 0 }, uRing: { value: LK.V3([0, 0, 0]) }, uKey: { value: LK.V3([-.62, .70, .28]).normalize() }, uKeyC: { value: LK.V3([1.9, 1.5, 1.12]) }, uSkyC: { value: LK.V3([.26, .32, .50]) }, uGndC: { value: LK.V3([.12, .07, .10]) }, uRimC: { value: LK.V3([.40, .34, .50]) } };
  // where a top is, how far it has fallen (f) and rolled (o), which way it leans and how far it has turned: the tops' and their shadows'
  const MOVE = `attribute vec4 iA, iB, iC; attribute vec2 iD; uniform float uGo, uFall, uMean, uOwn, uT, uIn, uPick, uMeet; vec2 at; float f, o, az, turn, go, g2;
void move() {
  float ph = iC.z * 6.28319, late = .35 * iC.z; go = smoothstep(late, late + .65, clamp(uGo, 0., 1.)); g2 = smoothstep(late, late + .65, clamp(uGo - 1., 0., 1.)); at = mix(mix(iA.xy, iA.zw, go), iB.xy, g2); if (iC.w > .5 && iC.w < 1.5) at.x *= 1. - uMeet; az = ph + uT * .9; turn = ph + uT * (5.2 + 1.5 * iC.z); f = o = 0.;
  if (iB.z >= 0. && uFall > 0.) { float T0 = uT - uFall, d = iB.z * ${(TOPS_FALL[0]).toFixed(2)}, x = max(uFall - d, 0.), y = min(x, ${TOPS_FALL[1].toFixed(2)}), e = min(uFall, d) + y - y * y / ${(2 * TOPS_FALL[1]).toFixed(2)}; f = x / ${TOPS_FALL[1].toFixed(2)}; f = min(f, 1.); o = clamp((x - ${(TOPS_FALL[1] * .75).toFixed(2)}) / ${TOPS_FALL[2].toFixed(2)}, 0., 1.); o = o * o * (3. - 2. * o);
    float A = ph + .9 * (T0 + d + ${(TOPS_FALL[1] / 2).toFixed(2)}), to = atan(iD.y, iD.x) + (iC.z - .5) * .36, df = mod(to - A + 3.14159, 6.28318) - 3.14159; az = ph + .9 * (T0 + e) + df * o; turn = ph + (5.2 + 1.5 * iC.z) * (T0 + e) + o * 9.; at = mix(at, iD, o); }
}
`;
  const VERT = `${MOVE}uniform sampler2D uCv; uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying vec4 vI; varying vec2 vS; varying float vHt;
void main() {
  move(); float id = iC.x, t = position.y, a = position.x * 6.28319, big = iC.w, tw = big > 1.5 ? t : t + ${TOPS_A.toFixed(2)} * (sin(6.28319 * (t - .03)) + .18738) / 6.28319, dw = big > 1.5 ? 1. : 1. + ${TOPS_A.toFixed(2)} * cos(6.28319 * (t - .03)); vec4 c = texture(uCv, vec2((tw * 63. + .5) / 64., (id + .5) / ${NT.toFixed(1)}));
  float body = c.r * ${TOPS_K.toFixed(3)}, r = max(body, .0105) * smoothstep(0., .035, t) * (1. - smoothstep(.985, 1., t)) + .0030, sl = body > .0105 ? (c.g - .5) / 1.6 * 31.5 * ${TOPS_K.toFixed(3)} * dw : 0.; float H = ${TOPS_H.toFixed(2)} * (big > 1.5 ? ${TOPS_OWN.toFixed(4)} : mix(1., 1.95, big));
  // it spins, leans a little and wanders; one that was wrong slows down, falls and rolls out
  float fl = f * f * (1. + .12 * sin(f * 9.42) * (1. - f)), lean = mix(.035 + .02 * iC.z + .10 * sin(3.14159 * go) * step(.001, 1. - go) + .10 * sin(3.14159 * g2), 1.5708 - iB.w, min(fl, 1.)), spin = a + turn; if (big > .5 && big < 1.5) { lean *= 1. - uMeet; r *= 1. - .004 * uMeet * (1. - iC.y); }
  float in1 = clamp(uIn * 1.6 - .6 * fract(iC.z * 7.31), 0., 1.); in1 = big > 1.5 ? 1. : big > .5 ? uMean : in1; in1 = in1 * in1 * (3. - 2. * in1); H *= in1; if (big > 1.5) { r = mix(min(r, .006), r, uOwn) * smoothstep(0., .12, uOwn); sl *= uOwn; } if (abs(uPick - id) < .5) H *= 1.25;
  vec3 q = vec3(r * cos(spin), t, r * sin(spin)) * H, n = normalize(vec3(cos(spin), -sl, sin(spin))); vec3 ax = vec3(-sin(az), 0., cos(az)); float cl = cos(lean), s = sin(lean); q = q * cl + cross(ax, q) * s + ax * dot(ax, q) * (1. - cl); n = n * cl + cross(ax, n) * s + ax * dot(ax, n) * (1. - cl);
  q += vec3(at.x, .004, at.y); 
#ifdef MIRROR
  q.y = -q.y; n.y = -n.y;
#endif
  vHt = abs(q.y); vec4 mv = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vI = vec4(id, iC.y, body / .0105, step(0., iB.z)); vS = vec2(position.x, tw);
}`;
  const FRAG = `uniform float uA, uPaint, uBand, uPick, uDim; uniform vec3 uU, uRing; uniform highp sampler3D uGr; varying vec3 vN, vP, vK, vY; varying vec4 vI; varying vec2 vS; varying float vHt; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(-vP); if (!gl_FrontFacing) N = -N; float u = vS.y, on = smoothstep(1., 2.5, vI.z);
  // turned pale wood, fine rings; paint over it, two turned grooves; one stripe up the body that shows the spin
  float g = texture(uGr, vec3(vS.x * 2., u * 9., vI.x * .13)).x - .5, ring = .5 + .5 * sin(u * 260.); vec3 wood = mix(vec3(.34, .165, .068), vec3(.56, .33, .16), .5 + 1.3 * g) * (1. + .16 * (ring - .5)), col = vI.y > .5 ? vec3(.43, .034, .026) : vec3(.022, .105, .39); col *= 1. + .55 * g + .10 * (ring - .5);
  if (vI.x > ${(NT - 1.5).toFixed(1)}) wood = vec3(.86, .43, .105) * (1. + .10 * g); float w = fwidth(u) * .8; float st = abs(fract(vS.x + .5 + u * .9) - .5), sp = 1. - smoothstep(.050, .060, st); vec3 alb = mix(wood, mix(col, col * 1.7 + .012, sp * .62), uPaint * on);
  float b1 = smoothstep(uU.x - w, uU.x + w, u) * (1. - smoothstep(uU.y - w, uU.y + w, u)), b2 = smoothstep(uU.y - w, uU.y + w, u) * (1. - smoothstep(uU.z - w, uU.z + w, u)), li = exp(-pow((u - uU.x) / (w + .0022), 2.)) + exp(-pow((u - uU.y) / (w + .0022), 2.)) + exp(-pow((u - uU.z) / (w + .0022), 2.));
  float ao = mix(.45, 1., smoothstep(0., .10, vHt)) * mix(.8, 1., smoothstep(-.4, .4, dot(N, vY))); vec3 c = lit(alb, N, V, vK, vY, ao, ao, mix(.55, 1., smoothstep(.02, .22, vHt)), .05, vI.x > ${(NT - 1.5).toFixed(1)} ? .95 : mix(.45, .95, uPaint * on)); if (vI.x > ${(NT - 1.5).toFixed(1)}) c += vec3(1., .42, .09) * (.10 + .25 * pow(1. - max(dot(N, V), 0.), 3.));
  c *= 1. - uBand * .72 * (1. - b1 - b2); c += uBand * vec3(1.0, .30, .07) * (b1 * .42 + b2 * .72) * (.35 + .65 * max(dot(N, V), 0.)) + uBand * li * vec3(1., .65, .3) * .5 * on;
  if (uRing.y > .001 && abs(vI.x - ${(N + .5).toFixed(1)}) < 1.) { float e = abs(u - uRing.x), rw = w + .0050; c *= 1. - .45 * uRing.y; c += uRing.y * (vec3(1.5, 1.15, .70) * exp(-e * e / (rw * rw)) + vec3(1., .55, .22) * .30 * exp(-e * 26.)); }   // (a ring of light at one height on both averages)
  bool me = abs(uPick - vI.x) < .5 || (uPick < -.5 && vI.w > .5); if (!me) c *= 1. - .75 * uDim; else c *= 1.15;
#ifdef MIRROR
  c *= .42 * exp(-vHt * 4.2);
#endif
  gl_FragColor = fin(c, 1.);
}`;
  const make = def => soft => LK.mat(set, VERT, FRAG, U, { defines: Object.assign({}, def, soft ? { DISSOLVE: 1 } : {}), side: def.MIRROR ? THREE.DoubleSide : THREE.FrontSide });
  const fine = LK.show(set, new THREE.Mesh(shape(72, 22)), make({})), lean = LK.show(set, new THREE.Mesh(shape(44, 12)), make({})), mirror = LK.show(set, new THREE.Mesh(shape(26, 8)), make({ MIRROR: 1 })); fine.name = 'tops'; lean.name = 'tops, headset'; mirror.name = 'mirrored tops'; mirror.renderOrder = -2;

  // the table: dark lacquer, a rim, the tops' own shadows and their image in it
  const TR = 2.12, TB_V = 'varying vec3 vO, vP, vK, vY, vN; uniform vec3 uKey; void main() { vO = position; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * normal; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); }';
  const TB_F = `uniform float uA; uniform highp sampler3D uGr; varying vec3 vO, vP, vK, vY, vN; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
  vec3 N = normalize(vN), V = normalize(-vP); float r = length(vO.xz), g = texture(uGr, vec3(vO.x * .5, vO.z * 7., .2)).x - .5; vec3 alb = vec3(.030, .020, .026) * (1. + .8 * g); float ed = smoothstep(${(TR - .05).toFixed(2)}, ${(TR - .03).toFixed(2)}, r); alb = mix(alb, vec3(.34, .20, .09), ed * .6);
  vec3 c = lit(alb, N, V, vK, vY, 1., .8, 1., 0., .55) + vec3(.030, .020, .034) * exp(-r * r * .8); float F = .04 + .5 * pow(1. - max(dot(N, V), 0.), 5.); gl_FragColor = vec4(fin(c, 1.).rgb, (dot(N, vY) > .9 ? mix(.74, .52, F) : 1.) * smoothstep(0., 1., uA)); }`;
  const pr = [[0, 0], [TR - .02, 0], [TR, -.012], [TR, -.05], [TR - .06, -.075], [0, -.075]].map(a => new THREE.Vector2(a[0], a[1])), tg = new THREE.LatheGeometry(pr.slice(0, 5).reverse(), 96), table = LK.show(set, new THREE.Mesh(tg), soft => { const m = LK.mat(set, TB_V, TB_F, U, { side: THREE.FrontSide, defines: soft ? { DISSOLVE: 1 } : {} }); m.transparent = true; return m; }); table.name = 'table'; table.renderOrder = -1;
  const sg = new THREE.InstancedBufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); sg.setIndex([0, 2, 1, 0, 3, 2]); for (const [k, v] of [['iA', iA], ['iB', iB], ['iC', iC], ['iD', iD]]) sg.setAttribute(k, new THREE.InstancedBufferAttribute(v, k === 'iD' ? 2 : 4)); sg.instanceCount = NT;
  const SH_V = `${MOVE}uniform vec3 uKey; varying vec2 vQ; varying float vS;
void main() { move(); float big = iC.w; vQ = position.xz; float s = (big > 1.5 ? 1.6 : mix(1., 1.95, big)) * (big > 1.5 ? uOwn : big > .5 ? uMean : clamp(uIn * 1.6 - .6 * fract(iC.z * 7.31), 0., 1.));
  vec2 d = -normalize(uKey.xz), e = vec2(-d.y, d.x), p = d * (.095 + position.x * .15) * s + e * position.z * .068 * s, l = -vec2(cos(az), sin(az)), m = vec2(-l.y, l.x); p = mix(p, l * (.20 + position.x * .20) + m * position.z * .085 + d * .035, f * f); vS = s; gl_Position = projectionMatrix * modelViewMatrix * vec4(at.x + p.x, .0025, at.y + p.y, 1.); }`;
  const SH_F = 'uniform float uA; varying vec2 vQ; varying float vS; void main() { float d = length(vQ), k = (1. - smoothstep(.0, 1., d)); gl_FragColor = vec4(0., 0., 0., .72 * k * uA * min(vS, 1.)); }';
  const shade = LK.show(set, new THREE.Mesh(sg), () => { const m = LK.mat(set, SH_V, SH_F, U, { side: THREE.DoubleSide }); m.transparent = true; m.depthWrite = false; return m; }); shade.name = 'shadows'; shade.renderOrder = 1;

  const top = i => { const p = set.place(i); return [p[0], TOPS_H * (U.uPick.value === i ? 1.25 : 1) + .03, p[1]]; };
  return Object.assign(set, {
    params: { tops_a: 0, tops_paint: 0, tops_go: 0, tops_fall: 0, tops_band: 0, tops_mean: 0, tops_own: 0, tops_pick: -1, tops_dim: 0, tops_in: 1, tops_meet: 0, tops_ring: 0, tops_lit: 0 }, wrong,
    place(i) { const g = clamp(U.uGo.value, 0, 1), h = clamp(U.uGo.value - 1, 0, 1); return [lerp(lerp(A[2 * i], B[2 * i], g), C[2 * i], h), lerp(lerp(A[2 * i + 1], B[2 * i + 1], g), C[2 * i + 1], h)]; },
    update(S) { U.uPaint.value = S.tops_paint; U.uGo.value = S.tops_go; U.uFall.value = S.tops_fall; U.uBand.value = S.tops_band; U.uMean.value = S.tops_mean; U.uOwn.value = S.tops_own; U.uPick.value = S.tops_pick; U.uDim.value = S.tops_dim; U.uIn.value = S.tops_in; U.uMeet.value = S.tops_meet; U.uRing.value.set(lerp(.80, u8, S.tops_ring), S.tops_lit, 0); BACK.want = Math.max(BACK.want, .34 * S.tops_a); const x = LK.U.uFin.value > .5; fine.visible = !x; lean.visible = x; },
    anchors: { left: [-.97, .54, -.1], right: [.97, .54, -.1], meanH: [-.42, .96, .95], meanC: [.42, .96, .95], band: [.62, TOPS_H * 1.95 * TOPS_BACK((u5 + u15) / 2), .95], middle: [0, .5, 0] },
    cam: { default: [-14, 26, 4.4, 0, .12, 0], whole: [-14, 28, 4.6, 0, .12, 0], near: [-10, 20, 2.6, 0, .25, .3], own: [-20, 9, 3.6, 0, .86, 0], one: [-10, 12, 1.5, 0, .25, 0], mean: [-6, 10, 2.9, 0, .44, .95], meet: [-4, 8, 2.15, 0, .47, .95], all: [-14, 23, 4.9, 0, .36, 0], two: [0, 29, 4.7, 0, .06, 0], fall: [8, 30, 4.2, 0, -.02, .55] },
    controls: [{ key: 'sort', label: 'Stand', options: [['0', 'Mixed'], ['1', 'By diagnosis'], ['2', 'As the computer says']] }, { key: 'mark', label: 'Show', options: [['none', 'Just the tops'], ['band', '5 to 15 µm'], ['mean', 'The averages']] }, { key: 'view', label: 'View', options: [['whole', 'Whole'], ['near', 'Near']] }],
    explore(c) { return { tops_paint: 1, tops_in: 1, tops_go: +c.sort, tops_band: c.mark === 'band' ? 1 : 0, tops_mean: c.mark === 'mean' ? 1 : 0 }; },
    // a ray (world) to the top it passes nearest, within its width and a little more
    api: () => ({ hit: rc => { const m = set.group.matrixWorld.clone().invert(), a = LK.V3([0, 0, 0]).copy(rc.ray.origin).applyMatrix4(m), b = LK.V3([0, 0, 0]).copy(rc.ray.direction).transformDirection(m); let best = 1e9, w = -1; for (let i = 0; i < N; i++) { const p = set.place(i), t = ((p[0] - a.x) * b.x + (p[1] - a.z) * b.z) / Math.max(1e-6, b.x * b.x + b.z * b.z), y = a.y + b.y * t, e = Math.hypot(a.x + b.x * t - p[0], a.z + b.z * t - p[1]); if (t > .1 && y > -.02 && y < TOPS_H * 1.02 && e < .075 && t < best) { best = t; w = i; } } return w < 0 ? null : { i: w, at: top(w) }; }, top, wrong, lab, held }),
  });
};
