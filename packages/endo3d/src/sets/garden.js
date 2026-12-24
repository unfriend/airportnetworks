// The garden (data/garden.bin, src/models/garden.py). The soil is the protein network, a grain a protein; 35 seeds, the known genes; from each
// its roots, along the walk's own ranks to its 184 nearest proteins; the thick roots that join them; and the study's tree of 393 genes, a leaf each.
//   garden_see    how far one sees into the soil (0 firm ground, 1 the grains no root reaches are specks)   garden_net  the links in it
//   garden_seeds  the seeds on their way: 0 high above, 1 all in their places      garden_glow  how much they shine
//   garden_k      how far the roots reach: a rank, 0 to 184        garden_one   the seed looked at (-1 all), the others' roots stay back
//   garden_rest   how far the others' reach while one is looked at, 0 to 1
//   garden_walk   seconds a walker has been running from that seed: a few steps out along a root, then home again
//   garden_join   the thick roots, 0 to 1       garden_tree  the tree, 0 to 1         garden_cut  forks tested, 0 to 11: each lights as it is
//   garden_step   the colours of the seeds' groups: 0 right at every rank, 1 gliding from one told number to the next (0, 10, 20, 50, 75)
//   garden_no     a fork the test refuses: its two sides told apart for a moment, 0 to 1      garden_saw  a cut straight across: its height, 0 none
//   garden_col    how much a bough set free wears its own colour (1)       garden_pick  the endotype looked at (-1 all)
//   garden_go     leaves that have let go, 0 to 1 (the homes' set carries them on)
SETS.garden = function (K) {
  if (!LK.need('garden')) return null; const { clamp } = K, set = K.newSet('garden'), H = LK.file('garden'), A = n => LK.array('garden', n), FR = H.frame, I = 32767, V3 = LK.V3, NE = ED.endo.length, room = set.uRoom = { value: new Float32Array(16).fill(1) };
  const { FIN, LIGHT, GRAIN, SOLID_F } = LK.GLSL, U = { uWind: { value: 1 }, uBare: { value: 0 }, uUp: { value: 1 }, uSaw: { value: 0 }, uFk: { value: [0, 0, 0, 0].map(() => new THREE.Vector4()) }, uW: { value: 0 }, uK: { value: 0 }, uJ: { value: 0 } }, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const S = { uSee: { value: 0 }, uKr: { value: 0 }, uOne: { value: -1 }, uRest: { value: 0 }, uShade: { value: 0 }, uLight: { value: 0 }, uGrp: { value: new Float32Array(3 * 36).fill(1) }, uTell: { value: 0 }, uSd: { value: Float32Array.from({ length: 108 }, (_, i) => (H.seeds[i / 3 | 0] || [0, -9, 0])[i % 3]) } };
  // the seeds' groups by colour: a group that swallows another keeps its own; the last one left has the colour of the thick roots
  const HUES = ['#ffd694', '#79bdf5', '#8fe0a8', '#ff9180', '#c39cff', '#d9e06a', '#ff97cf', '#6fe0dc', '#ffae6b', '#e6e2f2'].map(LK.rgb), ST = [0, 10, 20, 50, 75], CAP = (() => { const o = [], NS = ED.seeds.length, big = (l, of) => { const c = {}; l.forEach((v, i) => { if (of(i)) (c[v] = c[v] || []).push(i); }); return Object.values(c).sort((a, b) => b.length - a.length); }; const lv = [75, 50, 20, 10, 5, 0].map(k => ED.together(k)), down = (mem, d) => { if (d === lv.length) return mem[0]; return down(big(lv[d], i => mem.includes(i))[0], d + 1); }; for (let d = 0; d < lv.length; d++) for (const g of big(lv[d], () => true)) { const c = down(g, d + 1); if (!g.some(i => o.includes(i))) o.push(c); } for (let i = 0; i < NS; i++) if (!o.includes(i)) o.push(i); return o; })(), hueAt = new Map(), hues = k => { if (hueAt.has(k)) return hueAt.get(k); const t = ED.together(k), o = t.map(v => { const c = CAP.findIndex(s => t[s] === v), h = HUES[c < HUES.length ? c : 1 + c % (HUES.length - 1)], f = c < HUES.length ? 1 : .72 + .5 * (c * .618 % 1); return h.map(x => x * f); }); hueAt.set(k, o); return o; };
  const tell = (k, glide) => { let a = Math.floor(k), b = a + 1, f = k - a; if (glide) { let j = 0; while (j < ST.length - 1 && ST[j + 1] <= k) j++; a = ST[j]; b = ST[Math.min(j + 1, ST.length - 1)]; f = b > a ? (k - a) / (b - a) : 0; } const A = hues(a), B = f > 0 ? hues(b) : A, g = S.uGrp.value; A.forEach((c, i) => { for (let j = 0; j < 3; j++) g[3 * i + j] = c[j] + (B[i][j] - c[j]) * f; }); };
  // a light wind: it moves what stands high, slowly and all together, a leaf a little by itself
  const WIND = `uniform float uT, uWind; vec3 wind(vec3 p) { float h = max(p.y - .25, 0.); h = h * h * .0065 * uWind; return p + h * vec3(sin(uT * .62 + p.x * .9) + .5 * sin(uT * 1.27 + p.y * 1.7), .22 * sin(uT * .8 + p.x * 2.), sin(uT * .51 + p.z * 1.1 + 1.) + .4 * sin(uT * 1.13 + p.y * 1.3)); }`;
  // ------------------------------------------------------------- the wood, the thick roots, the rootlets: all of them grow along their own axis
  const WOOD_V = `attribute vec4 aP, aN, aCol, aLit, aX; uniform float uS, uG, uSoft, uTip, uFog, uRoom[16], uOne, uRest, uBare, uUp, uSaw, uTell; uniform vec3 uGrp[36]; uniform vec4 uFk[4]; uniform vec3 uKey; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${WIND}
void main() { vec3 p = aP.xyz * uS, a = aX.xyz * uS; float G = uG;
#ifdef FINE
  if (uOne > -.5 && abs(aP.w * 32767. - uOne) > .5) G *= uRest;
#endif
  float gg = G * (1. + uSoft) - aX.w, g = smoothstep(0., uSoft, gg); g = max(g, 0.); g *= g < 1. ? .35 + .65 * g : 1.;
#ifdef FINE
  g *= .22 + .46 * pow(G, .62);
#endif
  if (g <= .0) p = a; else p = mix(a, p, g);
#ifdef ROOTS
  p.y = mix(min(p.y, -.035), p.y, uUp);
#endif
  vO = p; p = wind(p); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; if (gg <= 0.) gl_Position = vec4(2., 2., 2., 1.); vP = mv.xyz; vN = normalMatrix * aN.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
  vC = aCol.rgb * aCol.rgb; float fresh = uTip * (1. - smoothstep(0., .16, gg)); vec3 tip_ = vec3(1.0, .80, .46);
#ifdef FINE
  { vec3 h = uGrp[int(aP.w * 32767. + .5)]; vC = mix(vC, h * .80 * (1. - .42 * smoothstep(.42, 1., G)), uTell * .9); tip_ = mix(tip_, h, uTell); }
#endif
  vC = mix(vC, tip_, fresh * .6); vL = vec4(mix(vec3(.8), aLit.xyz, uTip > .5 ? .75 : 1.), aLit.w); vL.xyz = mix(vL.xyz, max(vL.xyz, vec3(.8)), uBare); float far = smoothstep(-.85, .30, -mv.z - length(modelViewMatrix[3].xyz)) * uFog; vL.xyz *= 1. - .93 * far; vC *= 1. - .6 * far; vM = vec3(1., aCol.a, 1. + fresh * .8);
#ifndef FINE
  vM.z = uRoom[int(aP.w * 32767. + .5)]; for (int i = 0; i < 4; i++) { vec4 f = uFk[i]; if (f.w <= 0.) continue; float w = fract(f.w), d = length(vO - f.xyz), e = exp(-pow(d / (floor(f.w) * .001 * 1.45), 2.)) * w * 1.02; vC = mix(vC, vec3(2.4, 1.15, .30), e * .85); vM.z += e * 1.2; }
  if (uSaw > .01) { float e = exp(-pow((vO.y - uSaw) / .016, 2.)); vC = mix(vC, vec3(3.2, 1.7, .55), e); vM.z += e * 1.5; }
#endif
}`;
  const wood = (k, g, soft, tip, fine) => { const G = LK.geo('garden', k), m = LK.file('garden').meshes[k]; G.setAttribute('aX', new THREE.BufferAttribute(new Int16Array(LK.raw('garden'), LK.at('garden') + m.x, m.n * 4), 4, true)); const u = { uS: { value: FR }, uG: g, uSoft: { value: soft }, uTip: { value: tip }, uFog: k === 'wood' ? { value: 0 } : S.uSee, uOne: S.uOne, uRest: S.uRest, uBare: k === 'roots' ? U.uBare : { value: 0 }, uUp: U.uUp, uSaw: k === 'wood' ? U.uSaw : { value: 0 }, uGrp: S.uGrp, uTell: S.uTell, uFk: k === 'wood' ? U.uFk : { value: [0, 0, 0, 0].map(() => new THREE.Vector4()) }, uWind: U.uWind, uDf: { value: fine } }; const q = LK.show(set, new THREE.Mesh(G), s => LK.mat(set, WOOD_V, SOLID_F, u, { defines: Object.assign(k === 'fine' ? { FINE: 1 } : k === 'roots' ? { ROOTS: 1 } : {}, s ? { DISSOLVE: 1 } : {}) })); q.name = k; return q; };
  const M_wood = wood('wood', U.uW, .10, 0, 150), M_roots = wood('roots', U.uJ, .16, 0, 170), M_fine = wood('fine', U.uK, .05, 1, 220);
  // ------------------------------------------------------------- the soil: a grain a protein
  const P = A('grain'), rank = A('rank'), who = A('who'), gao = A('gao'), gsh = A('gsh'), N = rank.length, gp = new Float32Array(3 * N), gq = new Uint8Array(4 * N), gs = new Float32Array(2 * N), rnd = i => { let x = (i + 1) * 2654435761 >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  for (let i = 0; i < N; i++) { for (let j = 0; j < 3; j++) gp[3 * i + j] = P[3 * i + j] / I * FR; gq.set([rank[i], gao[i], gsh[i], who[i]], 4 * i); gs[2 * i] = .5 * H.gap * (.86 + .52 * rnd(i) ** 2); gs[2 * i + 1] = rnd(i + 7e5); }
  for (const p of H.seeds) for (let i = 0; i < N; i++) { const a = gp[3 * i] - p[0], b = gp[3 * i + 1] - p[1], c = gp[3 * i + 2] - p[2]; if (a * a + b * b + c * c < .0022) gs[2 * i] = -Math.abs(gs[2 * i]); }   // (where a seed lies no grain does, once one sees in)
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); sg.setAttribute('aQ', new THREE.BufferAttribute(gq, 4)); sg.setAttribute('aS', new THREE.BufferAttribute(gs, 2));
  const soil = LK.show(set, new THREE.Points(sg), sft => LK.mat(set, `attribute vec4 aQ; attribute vec2 aS; uniform float uHalf, uSee, uKr, uOne, uRest, uShade, uLight, uTell, uPage; uniform vec3 uGrp[36], uSd[36]; uniform vec3 uKey; varying vec3 vC, vK, vY, vL; varying float vS, vR, vH, vG;
void main() { float mine = uOne < -.5 ? 1. : 1. - step(.5, abs(aQ.w - uOne)), kr = uKr * mix(uRest, 1., mine), in_ = step(aQ.x, kr - .5) * step(aQ.x, 200.); float near = in_ * smoothstep(0., 6., kr - aQ.x);
  float ring = length(position.xz), green = smoothstep(-.055, -.015, position.y) * smoothstep(120., 200., aQ.y) * (1. - uSee) * smoothstep(.0, .12, uShade * 1.35 - ring * .95 - .16 * sin(position.x * 9. + 1.) * sin(position.z * 11.) - .10 * aS.y);
  float r = abs(aS.x) * (aS.x < 0. ? 1. - uSee : 1.) * (1. + .30 * green) * mix(1., mix(.10 + .07 * aS.y, .21, near), uSee); vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
  // (on a flat page a grain before a seed looks like a hole in it, or an eye: there it makes room while it passes; in a headset two eyes see that it hangs in front)
  if (uPage * uSee > .01 && near < 1.) { float k = 1.; for (int i = 0; i < 35; i++) { vec3 m = (modelViewMatrix * vec4(uSd[i], 1.)).xyz; float d = length(mv.xy / mv.z - m.xy / m.z) * -m.z / length(modelViewMatrix[0].xyz); if (d < .062) k = min(k, 1. - (1. - smoothstep(.040, .062, d)) * smoothstep(-.02, .03, mv.z - m.z)); } r *= 1. - (1. - k) * uPage * uSee * (1. - near); }
  float px = 2. * r * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.5, 700.); gl_PointSize = vS = s + 1.6;
  float a = aQ.y / 255., t = aS.y; vec3 c = mix(vec3(.105, .050, .024), vec3(.205, .108, .050), t); c = mix(c, vec3(.040, .028, .027), step(.62, fract(t * 7.3)) * .9); c = mix(c, vec3(.250, .215, .175), step(.955, fract(t * 13.7))); c = mix(c, mix(vec3(.040, .085, .012), vec3(.120, .175, .026), fract(t * 3.1)), green);   // (what a bonsai stands in: baked clay, dark lava, pumice)
  float far = smoothstep(-.85, .30, -mv.z - length(modelViewMatrix[3].xyz)) * uSee;
  vC = mix(c, mix(c * 1.7, vec3(.17, .19, .24), .42), uSee); vC = mix(vC, mix(vec3(1.0, .72, .36), aQ.w < 40. ? uGrp[int(aQ.w + .5)] : vec3(1.), uTell), near * .85 * uSee) * (1. - .94 * far); vH = near * uSee;
  float ao = mix(.22 + .78 * a, .9, uSee); vL = vec3(ao, (1. - .82 * uShade * (1. - aQ.z / 255.)) * mix(a, .85, uSee), min(1., px / 1.5)); vR = t * 61.; vG = green; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); }`.replace('(1. - .82 * uShade * (1. - aQ.z / 255.))', '(1. - .86 * uShade * aQ.z / 255.)'),
  `uniform float uA; uniform highp sampler3D uGr; varying vec3 vC, vK, vY, vL; varying float vS, vR, vH, vG; ${FIN}${LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 c = gl_PointCoord * 2. - 1.; c.y = -c.y; vec3 g = vec3(0.); float w = 0.;
  if (vS > 7.) { g = texture(uGr, vec3(c * .16 + vR, vR * .37)).yzw - .5; w = smoothstep(7., 16., vS); c *= 1. + w * (.20 + .9 * (texture(uGr, vec3(normalize(c + 1e-4) * .10 + vR * 1.7, vR)).x - .5)); }   // (a crumb, not a ball: its outline and its skin are uneven)
  if (vG > .01 && vS > 9.) c *= 1. + vG * .55 * (texture(uGr, vec3(normalize(c + 1e-4) * .55 + vR, vR * 2.)).y - .42);   // (moss: a cushion with a ragged edge)
  float l = length(c), a = clamp(vS * .5 * (1. - l), 0., 1.) * vL.z; if (a < .02) discard; c *= vS / (vS - 1.); vec3 f = vS > 14. ? texture(uGr, vec3(c * .62 + vR * 3., vR * .7)).yzw - .5 : vec3(0.), f2 = vS > 40. ? texture(uGr, vec3(c * 1.7 - vR * 2., vR)).yzw - .5 : vec3(0.); vec3 n = normalize(vec3(c, sqrt(max(1. - dot(c, c), .0))) + g * 1.5 * w + f * .9 * smoothstep(14., 30., vS) + f2 * .7 * smoothstep(40., 80., vS)); if (vG > .01 && vS > 9.) { vec3 b = texture(uGr, vec3(c * 1.3 + vR, vR * 3.)).yzw - .5, b2 = texture(uGr, vec3(c * 3.1 - vR, vR)).yzw - .5; f = mix(f, b * 1.6 + b2 * 1.3, vG); n = normalize(n + (b + b2) * 1.5 * vG); } float pit = 1. + (f.x + f2.y) * 1.1; vec3 q = lit(vC * pit, n, vec3(0., 0., 1.), vK, vY, vL.x * (.5 + .5 * n.z), vL.x, vL.y, .25, .06); gl_FragColor = fin(q + vC * vH * .35, a); }`,
  Object.assign({}, S), { cover: true, defines: sft ? { DISSOLVE: 1 } : {} })); soil.name = 'soil';
  // ------------------------------------------------------------- the network's links in it
  const lk = A('links'), nl = lk.length / 2, lp = new Float32Array(6 * nl), lf = new Uint8Array(2 * nl); for (let i = 0; i < nl; i++) for (let e = 0; e < 2; e++) { const g = lk[2 * i + e]; lp.set(gp.subarray(3 * g, 3 * g + 3), 6 * i + 3 * e); lf[2 * i + e] = 255 * rnd(i); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('aF', new THREE.BufferAttribute(lf, 1, true)); const UL = { uL: { value: 0 } };
  const links = LK.show(set, new THREE.LineSegments(lg), () => { const m = LK.mat(set, 'attribute float aF; uniform float uL, uA; varying vec3 vC; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); float on = smoothstep(aF * .8, aF * .8 + .2, uL); float fr = smoothstep(.35, -.95, length((modelViewMatrix * vec4(position, 1.)).xyz) - length(modelViewMatrix[3].xyz)); vC = vec3(.16, .23, .34) * on * uA * (.010 + .085 * fr * fr); }', 'varying vec3 vC; uniform float uFin; void main() { gl_FragColor = vec4(uFin > .5 ? sqrt(vC) * .5 : vC, 0.); }', UL); m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; return m; }); links.name = 'links'; links.renderOrder = 4;
  // ------------------------------------------------------------- the seeds: a beech nut's shape, amber, with a light inside
  const SD = H.seeds, NS = SD.length, rows = []; for (let i = 0; i <= 14; i++) { const u = i / 14, r = Math.pow(Math.sin(Math.PI * Math.pow(u, .82)), .72) * (1 - .25 * u); rows.push([Math.max(r * .56, .001), (u - .42) * 2]); }
  const sh = LK.turned(rows, 14, rows.map((_, i) => ['#6a3a16', '#8f521c', '#b86a24'][i] || (i > 12 ? '#9a5620' : '#cf7e2c')), (k, n) => 1 + .05 * Math.cos(k / n * Math.PI * 6)), seg = new THREE.InstancedBufferGeometry(); seg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sh.p), 3)); seg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(sh.n), 3)); seg.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(sh.c), 3)); seg.setIndex(sh.i);
  const si = new Float32Array(4 * NS); SD.forEach((p, i) => si.set([...p, i], 4 * i)); seg.setAttribute('iP', new THREE.InstancedBufferAttribute(si, 4)); seg.instanceCount = NS; const US = { uFall: { value: 0 }, uGlow: { value: 1 }, uOne: S.uOne, uGrp: S.uGrp, uTell: S.uTell, uDf: { value: 60 }, uSz: { value: .030 } };
  const seedM = LK.show(set, new THREE.Mesh(seg), s => LK.mat(set, `attribute vec4 iP; attribute vec3 aCol; uniform float uFall, uGlow, uOne, uT, uSz, uTell; uniform vec3 uGrp[36]; uniform vec3 uKey; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM;
void main() { float i = iP.w, h = fract(i * .618034), t = clamp(uFall * 1.55 - h * .55, 0., 1.), f = 1. - t; float drop = f * f * 2.4 * (t < 1. ? 1. : 0.) + f * .06; float a = i * 2.4 + t * 9. * (1. - t) + (1. - t) * 3., b = .5 + i * 1.7 + f * 7.; mat3 X = mat3(cos(a), 0., -sin(a), 0., 1., 0., sin(a), 0., cos(a)), Y = mat3(1., 0., 0., 0., cos(b), sin(b), 0., -sin(b), cos(b)), R = X * Y;
  vec3 q = position * uSz * smoothstep(0., .06, t); vO = q / uSz * .03; vec3 p = iP.xyz + vec3(sin(i * 5.) * f * .35, drop, cos(i * 3.) * f * .35) + R * q; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * (R * normal); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = mix(aCol, uGrp[int(i + .5)] * .85, uTell * .75);
  float me = uOne < -.5 ? 1. : 1. - .8 * step(.5, abs(i - uOne)); vL = vec4(.95, .95, 1., .8); vM = vec3(1., .5, 1. + uGlow * me * (1.3 + .25 * sin(uT * 1.7 + i))); }`, SOLID_F, US, { defines: s ? { DISSOLVE: 1 } : {} })); seedM.name = 'seeds';
  // ------------------------------------------------------------- the leaves
  const UF = { uLum: set.uLumF = { value: 1 }, uG: U.uW, uWind: U.uWind, uGo: { value: 0 }, uTint: { value: new Float32Array(3 * 16) }, uMix: { value: new Float32Array(16) }, uPick: { value: new Float32Array(16).fill(1) }, uSide: { value: new Float32Array(64) }, uNo: { value: 0 } }, leaves = GARDEN_LEAVES(set, UF, null); leaves.name = 'leaves';
  // ------------------------------------------------------------- a walker's spark: from the seed to a grain near by, sometimes one further, then home
  const near = new Map(), WN = 26, wq = new Float32Array(4 * WN), wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * WN), 3)); const wb = new THREE.BufferAttribute(wq, 4); wg.setAttribute('aW', wb);
  const spark = LK.show(set, new THREE.Points(wg), () => { const m = LK.mat(set, 'attribute vec4 aW; uniform float uHalf, uA; varying float vI; void main() { vec4 mv = modelViewMatrix * vec4(aW.xyz, 1.); gl_Position = projectionMatrix * mv; vI = aW.w * uA; gl_PointSize = clamp((.030 + .070 * aW.w * aW.w) * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), 2., 160.); if (aW.w <= .001) gl_Position = vec4(2., 2., 2., 1.); }', 'uniform float uFin; varying float vI; void main() { float r = length(gl_PointCoord * 2. - 1.), h = max(1. - r, 0.); vec3 c = vec3(1.0, .62, .22) * h * h * h * vI * 1.4 + vec3(1.0, .92, .75) * smoothstep(.22, .10, r) * vI; gl_FragColor = vec4(uFin > .5 ? sqrt(c) : c, 0.); }'); m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; return m; }); spark.name = 'walker'; spark.renderOrder = 5; spark.frustumCulled = false;
  // (its way, drawn once for a seed: a step takes STEP seconds; four times in five the next one is home)
  const STEP = .46, WAY = s => { if (near.has(s)) return near.get(s); const g = []; for (let i = 0; i < N; i++) if (who[i] === s && rank[i] > 0 && rank[i] < 24) g.push(i); g.sort((a, b) => rank[a] - rank[b]); const p = [-1]; let h = 11 + s * 7; while (p.length < 80) { const at = p[p.length - 1]; p.push(at < 0 || rnd(h++) > .8 ? g[Math.floor(g.length * Math.pow(rnd(h++), 1.7))] : -1); } near.set(s, p); return p; };
  const put = (s, p, t, o) => { const k = Math.min(Math.floor(t / STEP), p.length - 2), f = smooth(.08, .92, t / STEP - k), a = p[k], b = p[k + 1], A3 = SD[s]; let d2 = 0; for (let j = 0; j < 3; j++) { const u = a < 0 ? A3[j] : gp[3 * a + j], v = b < 0 ? A3[j] : gp[3 * b + j]; wq[o + j] = u + (v - u) * f; d2 += (v - u) * (v - u); } wq[o + 1] += Math.sqrt(d2) * .22 * Math.sin(Math.PI * f); };
  const walk = (s, t) => { spark.visible = s >= 0 && t > 0; if (!spark.visible) return; const p = WAY(s); for (let i = 0; i < WN; i++) { const u = t - i * .022; if (u <= 0) { wq[4 * i + 3] = 0; continue; } put(s, p, u, 4 * i); wq[4 * i + 3] = Math.pow(1 - i / WN, 1.4) * (i ? .55 : 1); } wb.needsUpdate = true; };
  // ------------------------------------------------------------- the forks
  const FK = H.forks;
  const leafAt = leaves.userData.at;
  const tint = UF.uTint.value, mixv = UF.uMix.value, pick = UF.uPick.value; ED.endo.forEach(e => tint.set(e.rgb, 3 * e.id));
  set.group.traverse(o => { if (o.isPoints) o.renderOrder = 3; else if (o.isMesh) o.renderOrder = o.userData.u ? 2 : 1; });   // (solid things first: what they hide costs a headset nothing then)
  return Object.assign(set, {
    params: { garden_a: 0, garden_see: 0, garden_net: 0, garden_seeds: 0, garden_glow: 1, garden_k: 0, garden_one: -1, garden_rest: 0, garden_step: 0, garden_no: 0, garden_saw: 0, garden_walk: 0, garden_join: 0, garden_tree: 0, garden_cut: 0, garden_col: 1, garden_pick: -1, garden_go: 0 },
    update(q) {
      S.uSee.value = q.garden_see; S.uKr.value = Math.min(2 * q.garden_k, q.garden_k + 1); S.uOne.value = Math.round(q.garden_one); S.uRest.value = q.garden_rest; S.uShade.value = q.garden_tree; UL.uL.value = q.garden_net; U.uK.value = q.garden_k / ED.F.hood; U.uJ.value = q.garden_join; U.uW.value = q.garden_tree; U.uBare.value = 1 - smooth(.05, .16, q.garden_tree); U.uUp.value = smooth(0, .09, q.garden_tree); set.lens = 1 - .62 * q.garden_see; set.near = 1 - q.garden_see; set.fly = q.garden_go > .02; set.lum = q.garden_go > .02 ? LK.CROSS : null; U.uSaw.value = q.garden_saw; UF.uNo.value = q.garden_no; S.uTell.value = smooth(1, 9, q.garden_k) * (q.garden_one < -.5 ? 1 : q.garden_rest); if (S.uTell.value > 0) tell(q.garden_k, q.garden_step > .5); US.uFall.value = q.garden_seeds; US.uGlow.value = q.garden_glow; UF.uGo.value = q.garden_go;
      M_wood.visible = leaves.visible = q.garden_tree > 0; M_roots.visible = q.garden_join > 0; M_fine.visible = q.garden_k > .5 && q.garden_see > .02; links.visible = q.garden_net > 0 && q.garden_see > 0; seedM.visible = q.garden_seeds > 0 && (q.garden_seeds < 1 || q.garden_see > .02);
      const c = q.garden_cut, pk = Math.round(q.garden_pick); for (let e = 0; e < NE; e++) { mixv[e] = smooth(ED.free[e] - .35, ED.free[e] + .65, c) * q.garden_col; pick[e] = pk < 0 || pk === e ? 1 : .22; }
      let k = 0; for (let i = 0; i < FK.length && k < 4; i++) { const v = smooth(i, i + .35, c) * (1 - smooth(i + .8, i + 1.9, c)); if (v > .003) U.uFk.value[k++].set(FK[i].p[0], FK[i].p[1], FK[i].p[2], Math.round(FK[i].r * 1000) + Math.min(v, 1) * .98); } while (k < 4) U.uFk.value[k++].set(0, 0, 0, 0);
      { // the fork under test: its two sides in two tones, the rest steps back; a fork that counts leaves its boughs their colours
        const sd = UF.uSide.value.fill(0), i = Math.min(Math.floor(c), FK.length - 1), f = c - i, v = c > 0 && f <= 1 ? smooth(0, .25, f) * (1 - smooth(.62, .95, f)) : 0, w = Math.max(v, .9 * q.garden_no); if (w > 0) for (let e = 0; e < NE; e++) { const a = v > 0 && ED.cuts[i][0].includes(e), b = v > 0 && ED.cuts[i][1].includes(e), k = a ? [1.0, .66, .20] : b ? [.42, .72, 1.0] : [.018, .026, .016]; if (v <= 0 && e === 9) continue; sd.set([k[0], k[1], k[2], (a || b ? 1 : .8) * w], 4 * e); } }
      room.value[0] = 1; walk(Math.round(q.garden_one), q.garden_walk);
    },
    anchors: Object.fromEntries([['middle', [0, .9, 0]], ['ground', [0, .06, 0]], ['soil', [.55, -.45, .7]], ['trunk', [0, .45, 0]], ...SD.map((p, i) => ['s' + i, p]), ...H.clouds.map(c => ['e' + c.e, [c.c[0], c.c[1] + c.r * .85, c.c[2]]]), ...FK.map((f, i) => ['f' + i, f.p])]),
    cam: { default: [-20, 7, 6.2, 0, .57, 0], soil: [-18, 5, 2.6, 0, -.36, 0], roots: [-18, 5, 3.2, 0, -.36, 0], ground: [-24, 20, 3.0, 0, .05, 0], inside: [-24, 8, 2.1, 0, -.32, 0], seed: [-20, 8, 1.05, SD[10][0], SD[10][1], SD[10][2]], tree: [-20, 4, 4.75, 0, 1.10, 0], low: [-26, 3, 5.4, 0, .74, 0], sprout: [-24, 6, 3.0, 0, .10, 0], leaves: [-34, -4, 1.5, -.40, 1.18, .2], crown: [18, -6, 2.6, 0, 1.30, 0], fork: [-14, 6, 1.8, 0, .74, 0], under: [-30, -20, 3.2, 0, .35, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['leaves', 'Leaves'], ['crown', 'From below'], ['ground', 'The ground']] }], explore() { return {}; },
    // a ray (world) to the leaf it passes nearest, or in the soil to the seed
    api: () => ({ clouds: H.clouds, hit(rc, soil) { return NEAREST(set, rc, soil ? NS : leafAt.length / 3, i => (soil ? SD[i] : [leafAt[3 * i], leafAt[3 * i + 1], leafAt[3 * i + 2]]), soil ? .05 : .045, i => ({ kind: soil ? 'seed' : 'leaf', i })); } }),
  });
};
SETS.garden.prep = () => LK.need('garden');
// all 393 leaves in one mesh; home: Float32Array(6 a leaf: where it lies, the way its face looks) and turn (an endotype's place in the order they fly)
// a ray (THREE.Raycaster, world) to the nearest of n points of a set within r of it, the first along the ray; make(i) the answer, with where it is
function NEAREST(set, rc, n, at, r, make) { const m = set.group.matrixWorld.clone().invert(), a = LK.V3([0, 0, 0]).copy(rc.ray.origin).applyMatrix4(m), b = LK.V3([0, 0, 0]).copy(rc.ray.direction).transformDirection(m); let best = 1e9, w = -1, P = null; for (let i = 0; i < n; i++) { const p = at(i); if (!p) continue; const x = p[0] - a.x, y = p[1] - a.y, z = p[2] - a.z, t = x * b.x + y * b.y + z * b.z; if (t < .05) continue; const d = Math.sqrt(Math.max(x * x + y * y + z * z - t * t, 0)), q = p[3] || r; if (d < q && t + d * 3 < best) { best = t + d * 3; w = i; P = p; } } return w < 0 ? null : Object.assign(make(w), { at: [P[0], P[1], P[2]] }); }
function GARDEN_LEAVES(set, u, home, turn) {
  const A = n => LK.array('garden', n), FR = LK.file('garden').frame, I = 32767, LN = A('gene'), NL = LN.length, lP = A('leafP'), lD = A('leafD'), lU = A('leafU'), lS = A('leafS'), lB = A('leafB'), lL = A('leafL'), leaf = GARDEN_LEAF(), g = new THREE.InstancedBufferGeometry(), rnd = i => { let x = (i + 1) * 2654435761 >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; }; g.setAttribute('position', leaf.position); g.setIndex(leaf.index);
  const iP = new Float32Array(4 * NL), iD = new Float32Array(4 * NL), iU = new Float32Array(4 * NL), iL = new Uint8Array(4 * NL); for (let i = 0; i < NL; i++) { for (let j = 0; j < 3; j++) { iP[4 * i + j] = lP[3 * i + j] / I * FR; iD[4 * i + j] = lD[3 * i + j] / I; iU[4 * i + j] = lU[3 * i + j] / I; iL[4 * i + j] = lL[3 * i + j]; } iP[4 * i + 3] = lS[i]; iD[4 * i + 3] = lB[i]; iU[4 * i + 3] = rnd(i + 31); iL[4 * i + 3] = LN[i]; }
  const more = []; if (home) { const h = new Float32Array(4 * NL), n = new Float32Array(4 * NL); for (let i = 0; i < NL; i++) { h.set([home[6 * i], home[6 * i + 1], home[6 * i + 2], turn[LN[i]]], 4 * i); n.set([home[6 * i + 3], home[6 * i + 4], home[6 * i + 5], (.066 + .02 * rnd(i + 77)) / lS[i]], 4 * i); } more.push(['iH', h], ['iN', n]); }
  for (const [k, a] of [['iP', iP], ['iD', iD], ['iU', iU], ['iL', iL], ...more]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, 4, false)); g.setAttribute('iZ', new THREE.InstancedBufferAttribute((() => { const o = new Float32Array(NL), f = (LK.file('garden').no || []).filter(x => x.sides && x.sides.length).sort((a, b) => Math.min(...b.n) - Math.min(...a.n))[0]; if (f && !home) f.sides.forEach((l, s) => l.forEach(i => { o[i] = s ? -1 : 1; })); return o; })(), 1)); g.instanceCount = NL;
  const WIND = `uniform float uT, uWind; vec3 wind(vec3 p) { float h = max(p.y - .25, 0.); h = h * h * .0065 * uWind; return p + h * vec3(sin(uT * .62 + p.x * .9) + .5 * sin(uT * 1.27 + p.y * 1.7), .22 * sin(uT * .8 + p.x * 2.), sin(uT * .51 + p.z * 1.1 + 1.) + .4 * sin(uT * 1.13 + p.y * 1.3)); }`;
  const mid = new Float32Array(3 * NL); for (let i = 0; i < NL; i++) for (let j = 0; j < 3; j++) mid[3 * i + j] = home ? home[6 * i + j] : iP[4 * i + j] + iD[4 * i + j] * lS[i] * .5;
  const leafM = LK.show(set, new THREE.Mesh(g), s => LK.mat(set, LEAF_V(WIND), LEAF_F, u, { side: THREE.DoubleSide, defines: Object.assign(home ? { HOMES: 1 } : {}, s ? { DISSOLVE: 1 } : {}) })); leafM.userData.at = mid; return leafM;
}
// a leaf: along it (x, 0 to 1) and across it (y, -1 to 1), its edge a saw of small teeth. A shape for every place a leaf is drawn
function GARDEN_LEAF() {
  const NU = 22, p = [], ix = []; for (let i = 0; i <= NU; i++) for (const v of [-1, -.5, 0, .5, 1]) p.push(i / NU, v, 0);
  for (let i = 0; i < NU; i++) for (let j = 0; j < 4; j++) { const a = 5 * i + j, b = a + 5; if (j < 2) ix.push(a, b, a + 1, a + 1, b, b + 1); else ix.push(a, b, b + 1, a, b + 1, a + 1); }
  return { position: new THREE.BufferAttribute(new Float32Array(p), 3), index: new THREE.BufferAttribute(new Uint16Array(ix), 1) };
}
// half its width at u; its fold along the middle and its droop; iP: its foot and length, iD: which way it points and when it unfolds, iU: its
// face and its own number, iL: its light (above, below, the key) and its endotype
// CLOUD: where a leaf that has let go drifts, its bough's flock together: the same way in the garden and in the junction, so the two scenes can change over in mid-air
const LEAF_V = WIND => `${WIND}
attribute vec4 iP, iD, iU, iL; uniform float uG, uGo, uTint[48], uMix[16], uPick[16], uNo; uniform vec4 uSide[16]; attribute float iZ;
#ifdef HOMES
attribute vec4 iH, iN; uniform float uHome;
#endif
vec3 cloud(float e, float h) { float a = e * .5236 + 2.2 + uT * .045, b = h * 91.; vec3 c = vec3(cos(a) * 1.18, .95 + .20 * sin(e * 2.4 + uT * .13), sin(a) * .62 - .25), r = vec3(sin(b), sin(b * 1.7 + 2.), sin(b * 2.3 + 4.)); return c + r * (.13 + .10 * fract(h * 7.7)) + .035 * vec3(sin(uT * .7 + b), sin(uT * .9 + b * 1.3), sin(uT * .6 + b * 2.1)); } uniform vec3 uKey; varying vec3 vN, vP, vC, vK, vY; varying vec4 vL; varying vec2 vB; varying float vD; 
float wide(float u, float n) { float w = pow(max(sin(3.14159 * pow(u, .78)), 0.), .78) * (1. - .22 * u) * .30; return w * (1. - .085 * (1. - abs(fract(n) * 2. - 1.))); }
void main() {
  float u = position.x, v = position.y, h = iU.w, t = clamp((uG * 1.10 - iD.w - .03) / .07, 0., 1.), op = t * t * (3. - 2. * t), go = smoothstep(0., .55, uGo * 1.5 - fract(h * 3.7) * .9); float L = iP.w * mix(.08, 1., op); int e = int(iL.w + .5); go = go * go * (3. - 2. * go);
  float stalk = .26, uu = u * (1. + stalk) - stalk, w = uu <= 0. ? .017 : max(wide(uu, uu * 11.), .017); vec3 z = normalize(iD.xyz), y = normalize(iU.xyz), foot = wind(iP.xyz); float hm = 0., fly = go;
#ifdef HOMES
  float arr = clamp((uHome - iH.w) * 1.7 - .7 * fract(h * 5.9), 0., 1.); hm = arr * arr * (3. - 2. * arr); fly = 1. - hm;
#endif
  if (go > 0.) { vec3 c = cloud(float(e), h), m = mix(foot, c, go); m.y += .30 * go * (1. - go); foot = m; float s = uT * (.5 + .5 * h) + h * 40.; vec3 z2 = normalize(vec3(cos(s), .35 * sin(s * .7 + h * 9.), sin(s))), y2 = normalize(vec3(.6 * sin(s * .8 + h * 20.), 1., .6 * cos(s * 1.1 + h * 31.))); z = normalize(mix(z, z2, go)); y = normalize(mix(y, y2, go)); }
#ifdef HOMES
  { vec3 q0 = foot, c1 = mix(q0, iH.xyz, .5) + vec3(.25 * sin(h * 60.), .30, .45 + .2 * h); foot = mix(mix(q0, c1, hm), mix(c1, iH.xyz, hm), hm); vec3 zh = normalize(cross(iN.xyz, vec3(sin(h * 77.), cos(h * 77.), .3))); z = normalize(mix(z, zh, hm * hm)); y = normalize(mix(y, iN.xyz, hm * hm)); L *= mix(1., iN.w, hm); }
#endif
  y = normalize(y - z * dot(y, z)); vec3 x = cross(y, z);
  float fl = .16 * sin(uT * (1.7 + h) + h * 40. + iP.x * 3.) + .07 * sin(uT * 3.9 + h * 90.); y = normalize(y + x * fl * .8 + z * fl * .45); x = normalize(cross(y, z)); z = cross(x, y); z = normalize(mix(z, normalize(z - y * 1.2), 1. - op));
  float a = v * w, fold = mix(1.5, .30 + .22 * h, op), cu = .34 + .5 * fract(h * 7.); vec3 q = z * (u - .16 * u * u * u) + x * a * cos(fold) + y * (abs(a) * sin(fold) - cu * u * u * .42 + .035 * sin(u * 9. + h * 20.) * abs(v));
  vec3 n = normalize(y * cos(fold) - x * sign(v) * sin(fold) * min(abs(v) * 3., 1.) + z * cu * u * .8); vec3 p = foot + q * L;
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = op < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
  vec3 g = mix(vec3(.105, .215, .030), vec3(.200, .310, .045), fract(h * 5.3)); g = mix(vec3(.45, .52, .16), g, op); vec3 k = vec3(uTint[3 * e], uTint[3 * e + 1], uTint[3 * e + 2]); k = mix(vec3(dot(k, vec3(.3, .5, .2))), k, .86) * .44; k *= .80 + .40 * fract(h * 3.1); float m = clamp(uMix[e] * 1.5 - .5 * fract(h * 9.7), 0., 1.); vC = mix(g, k, m) * uPick[e]; { vec4 s = uSide[e]; vC = mix(vC, s.rgb * (.30 + .22 * fract(h * 5.3)), s.a); if (iZ != 0.) vC = mix(vC, (iZ > 0. ? vec3(1.0, .66, .20) : vec3(.42, .72, 1.0)) * (.30 + .22 * fract(h * 5.3)), uNo); if (uu <= 0.) vC = mix(vC, vec3(.16, .13, .05), .6); } vL = vec4(mix(iL.xyz / 255., vec3(.9), max(go, hm)), m); vC *= 1. + .9 * go; if (hm > 0.) vC *= 1. + .35 * hm; vB = vec2(uu, a / .30); vD = v; }`;
const LEAF_F = `uniform float uA; varying vec3 vN, vP, vC, vK, vY; varying vec4 vL; varying vec2 vB; varying float vD; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vN); float back = gl_FrontFacing ? 0. : 1.; float up = dot(N, V) < 0. ? -1. : 1.; vec3 n = N * up; float y = abs(vB.y), u = vB.x;
  float s = u * 8.5 - y * 4.2, fw = fwidth(s), d = abs(fract(s) - .5), side = 1. - smoothstep(.035, .10 + fw, .5 - d), mid = 1. - smoothstep(.014, .034 + fwidth(vB.y), y), vein = max(mid, side * .62 * smoothstep(1.2, .25, fw)); if (u < 0.) vein = 1.;
  float puff = cos(6.2832 * fract(s)) * smoothstep(.9, .2, fw); vec3 alb = vC * (1. + .10 * puff) * mix(1., .72 + .3 * back, vein * .8); alb = mix(alb, alb * .55 + vec3(.04, .055, .035), up < 0. ? .30 : 0.);
  float occ = up > 0. ? vL.x : vL.y; vec3 c = lit(alb, n, V, vK, vY, occ, occ, vL.z, 0., .30);
  // light that comes through: the key on the far side, more of it between the veins, and deeper in colour
  float thr = max(-dot(n, vK), 0.); vec3 deep = pow(max(vC, vec3(0.)), vec3(.80, .80, 1.15)) * 1.55; c += deep * uKeyC * (thr * .46 + .03) * vL.z * (1. - .62 * vein); c += deep * uSkyC * .12 * (up > 0. ? vL.y : vL.x) * (1. - .5 * vein); gl_FragColor = fin(c, 1.); }`;
