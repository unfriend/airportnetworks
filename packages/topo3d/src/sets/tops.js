// The 123 slides as spinning tops. A top's axis is the water's height on the poster's ruler (1.5 um at the tip, 60 um at the end of the
// stem, logarithmic), and it is as wide at each height as the slide has islands there: its loop curve (TDATA), scaled as
// the poster scales them. Nothing is worked out here but where a top stands.
//   tops_paint  0 all of plain wood, 1 blue for healthy and red for cirrhosis        tops_go  0 one crowd, 1 parted by what they are,
//   2 parted by what the computer said of each while it had not seen it (held-out)   tops_fall  the ones it got wrong fall over
//   tops_band   the heights that speak for cirrhosis light up (5 to 10, 10 to 15 um) tops_mean  the two groups' averages, large
//   tops_own    the patch's own top (its islands counted at every height), as high as the land's ruler, alone in the middle
//   tops_pick   one that stands out (its number, -1 none)                            tops_dim   the others darker
const TOPS_H = .56, TOPS_OWN = LAND_H * LAND_UM / .56, TOPS_K = .175;
SETS.tops = function (K) {
  const { clamp, lerp } = K, set = K.newSet('tops'), D = TDATA.D, h1 = D.h1, N = D.labels.length, ROW = 64, lab = D.labels, held = h1.held, u5 = TDATA.u(5), u10 = TDATA.u(10), u15 = TDATA.u(15);
  // every curve at 64 heights, as a picture the tops read their outline from; two more rows for the averages
  const val = (c, u) => { let a = 0, b = c.length / 2 - 1; if (u <= c[0]) return c[1]; while (b - a > 1) { const m = (a + b) >> 1; if (c[2 * m] <= u) a = m; else b = m; } const x = c[2 * a], y = c[2 * b]; return y > x ? lerp(c[2 * a + 1], c[2 * b + 1], clamp((u - x) / (y - x), 0, 1)) : c[2 * a + 1]; };
  const own = []; for (let k = 0; k <= 400; k++) own.push(k / 400, TDATA.betti(D.patch.h1, TDATA.rOf(k / 400)) * LAND_SLOT / 87 / (TOPS_K * TOPS_H * TOPS_OWN));
  const NT = N + 3, px = new Uint8Array(4 * ROW * NT), all = h1.curves.concat([h1.means.healthy, h1.means.cirrhosis, own]), wide = new Float32Array(NT);
  all.forEach((c, i) => { const s = []; for (let k = 0; k < ROW; k++) { let t = 0; for (let j = -2; j <= 2; j++) t += val(c, (k + j * .35) / (ROW - 1)); s.push(t / 5); } for (let k = 0; k < ROW; k++) { const v = i < N || i === N + 2 ? s[k] : s[k] * .72; px[4 * (i * ROW + k)] = Math.round(255 * clamp(v, 0, 1)); px[4 * (i * ROW + k) + 1] = Math.round(255 * clamp(.5 + (s[Math.min(ROW - 1, k + 1)] - s[Math.max(0, k - 1)]) * 1.6, 0, 1)); wide[i] = Math.max(wide[i], v / Math.max(.15, k / (ROW - 1))); } });   // (the averages are drawn as wide as a typical slide)
  const tex = new THREE.DataTexture(px, ROW, NT, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;

  // where they stand
  const r = K.rng(12), GA = 2.39996, disc = (list, cx, cz, gap, to) => list.forEach((i, k) => { const a = k * GA + .7, q = gap * Math.sqrt(k + .5); to[2 * i] = cx + q * Math.cos(a); to[2 * i + 1] = cz + q * Math.sin(a); }), idx = Array.from({ length: N }, (_, i) => i), mix = idx.slice(); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
  const A = new Float32Array(2 * N), B = new Float32Array(2 * N), C = new Float32Array(2 * N); disc(mix, 0, 0, .128, A); disc(mix.filter(i => !lab[i]), -.86, 0, .098, B); disc(mix.filter(i => lab[i]), .86, 0, .098, B); disc(mix.filter(i => !held[i]), -.86, 0, .098, C); disc(mix.filter(i => held[i]), .86, 0, .098, C);
  const wrong = idx.filter(i => held[i] !== lab[i]), nth = new Map(wrong.map((i, k) => [i, k]));
  const iA = new Float32Array(4 * NT), iB = new Float32Array(4 * NT), iC = new Float32Array(4 * NT);
  for (let i = 0; i < NT; i++) { const m = i >= N, g = m ? i - N : lab[i]; iA.set(m ? [g ? .42 : -.42, .95, g ? .42 : -.42, .95] : [A[2 * i], A[2 * i + 1], B[2 * i], B[2 * i + 1]], 4 * i); iB.set(m ? [g ? .42 : -.42, .95, -1, 0] : [C[2 * i], C[2 * i + 1], nth.has(i) ? nth.get(i) / wrong.length : -1, Math.atan(TOPS_K * wide[i])], 4 * i); iC.set([i, g, r(), m ? 1 : 0], 4 * i); if (i === N + 2) { iA.fill(0, 4 * i); iB.set([0, 0, -1, 0], 4 * i); iC.set([i, 0, .3, 2], 4 * i); } }
  const shape = (R, S) => { const p = [], ix = []; for (let j = 0; j <= R; j++) for (let k = 0; k < S; k++) p.push(k / S, j / R, 0); for (let j = 0; j < R; j++) for (let k = 0; k < S; k++) { const a = j * S + k, b = j * S + (k + 1) % S; ix.push(a, a + S, b, b, a + S, b + S); } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); for (const [k, v] of [['iA', iA], ['iB', iB], ['iC', iC]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(v, 4)); g.instanceCount = NT; return g; };
  const U = { uCv: { value: tex }, uGo: { value: 0 }, uFall: { value: 0 }, uPaint: { value: 0 }, uBand: { value: 0 }, uMean: { value: 0 }, uOwn: { value: 0 }, uPick: { value: -1 }, uDim: { value: 0 }, uU: { value: LK.V3([u5, u10, u15]) }, uIn: { value: 1 }, uKey: { value: LK.V3([-.62, .70, .28]).normalize() }, uKeyC: { value: LK.V3([1.9, 1.5, 1.12]) }, uSkyC: { value: LK.V3([.26, .32, .50]) }, uGndC: { value: LK.V3([.12, .07, .10]) }, uRimC: { value: LK.V3([.40, .34, .50]) } };
  const VERT = `attribute vec4 iA, iB, iC; uniform sampler2D uCv; uniform float uGo, uFall, uMean, uOwn, uT, uIn, uPick; uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying vec4 vI; varying vec2 vS; varying float vHt;
void main() {
  float id = iC.x, t = position.y, a = position.x * 6.28319, big = iC.w; vec4 c = texture(uCv, vec2((t * 63. + .5) / 64., (id + .5) / ${NT.toFixed(1)}));
  float body = c.r * ${TOPS_K.toFixed(3)}, r = max(body, .0085) * smoothstep(0., .035, t) * (1. - smoothstep(.985, 1., t)) + .0025, sl = body > .0085 ? (c.g - .5) / 1.6 * 31.5 * ${TOPS_K.toFixed(3)} : 0.; float H = ${TOPS_H.toFixed(2)} * (big > 1.5 ? ${TOPS_OWN.toFixed(4)} : mix(1., 1.95, big));
  // it spins, leans a little and wanders; one that was wrong slows down, falls and rolls out
  float ph = iC.z * 6.28319, go = clamp(uGo, 0., 1.), g2 = clamp(uGo - 1., 0., 1.), late = .35 * iC.z; go = smoothstep(late, late + .65, go); g2 = smoothstep(late, late + .65, g2); vec2 at = mix(mix(iA.xy, iA.zw, go), iB.xy, g2);
  float f = iB.z < 0. ? 0. : clamp(uFall * 1.9 - iB.z * .9, 0., 1.), fl = f * f * (1. + .12 * sin(f * 9.42) * (1. - f)), lean = mix(.035 + .02 * iC.z + .10 * sin(3.14159 * go) * step(.001, 1. - go) + .10 * sin(3.14159 * g2), 1.5708 - iB.w, min(fl, 1.)), az = ph + uT * mix(.9, 0., f) + 2.2 * f; float spin = a + ph + uT * (5.2 + 1.5 * iC.z) * (1. - f) + f * 7.;
  float in1 = clamp(uIn * 1.6 - .6 * fract(iC.z * 7.31), 0., 1.); in1 = big > 1.5 ? 1. : big > .5 ? uMean : in1; in1 = in1 * in1 * (3. - 2. * in1); H *= in1; if (big > 1.5) { r = mix(min(r, .006), r, uOwn) * smoothstep(0., .12, uOwn); sl *= uOwn; } if (abs(uPick - id) < .5) H *= 1.25;
  vec3 q = vec3(r * cos(spin), t, r * sin(spin)) * H, n = normalize(vec3(cos(spin), -sl, sin(spin))); vec3 ax = vec3(-sin(az), 0., cos(az)); float cl = cos(lean), s = sin(lean); q = q * cl + cross(ax, q) * s + ax * dot(ax, q) * (1. - cl); n = n * cl + cross(ax, n) * s + ax * dot(ax, n) * (1. - cl);
  q += vec3(at.x, .004, at.y); 
#ifdef MIRROR
  q.y = -q.y; n.y = -n.y;
#endif
  vHt = abs(q.y); vec4 mv = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vI = vec4(id, iC.y, body / .0085, c.r); vS = vec2(position.x, t);
}`;
  const FRAG = `uniform float uA, uPaint, uBand, uPick, uDim; uniform vec3 uU; uniform highp sampler3D uGr; varying vec3 vN, vP, vK, vY; varying vec4 vI; varying vec2 vS; varying float vHt; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(-vP); if (!gl_FrontFacing) N = -N; float u = vS.y, on = smoothstep(1., 2.5, vI.z);
  // turned pale wood, fine rings; paint over it, two turned grooves; one stripe up the body that shows the spin
  float g = texture(uGr, vec3(vS.x * 2., u * 9., vI.x * .13)).x - .5, ring = .5 + .5 * sin(u * 260.); vec3 wood = mix(vec3(.34, .165, .068), vec3(.56, .33, .16), .5 + 1.3 * g) * (1. + .16 * (ring - .5)), col = vI.y > .5 ? vec3(.52, .045, .030) : vec3(.028, .13, .46);
  if (vI.x > ${(NT - 1.5).toFixed(1)}) wood = vec3(.86, .43, .105) * (1. + .10 * g); float w = fwidth(u) * .8; float st = abs(fract(vS.x + .5 + u * .9) - .5), sp = 1. - smoothstep(.050, .060, st); vec3 alb = mix(wood, mix(col, vec3(.80, .74, .66), sp * .8), uPaint * on);
  float b1 = smoothstep(uU.x - w, uU.x + w, u) * (1. - smoothstep(uU.y - w, uU.y + w, u)), b2 = smoothstep(uU.y - w, uU.y + w, u) * (1. - smoothstep(uU.z - w, uU.z + w, u)), li = exp(-pow((u - uU.x) / (w + .0022), 2.)) + exp(-pow((u - uU.y) / (w + .0022), 2.)) + exp(-pow((u - uU.z) / (w + .0022), 2.));
  float ao = mix(.45, 1., smoothstep(0., .10, vHt)) * mix(.8, 1., smoothstep(-.4, .4, dot(N, vY))); vec3 c = lit(alb, N, V, vK, vY, ao, ao, mix(.55, 1., smoothstep(.02, .22, vHt)), .05, vI.x > ${(NT - 1.5).toFixed(1)} ? .95 : mix(.45, .95, uPaint * on)); if (vI.x > ${(NT - 1.5).toFixed(1)}) c += vec3(1., .42, .09) * (.10 + .25 * pow(1. - max(dot(N, V), 0.), 3.));
  c *= 1. - uBand * .72 * (1. - b1 - b2); c += uBand * vec3(1.0, .30, .07) * (b1 * .42 + b2 * .72) * (.35 + .65 * max(dot(N, V), 0.)) + uBand * li * vec3(1., .65, .3) * .5 * on;
  bool me = abs(uPick - vI.x) < .5; if (!me) c *= 1. - .75 * uDim; else c *= 1.15;
#ifdef MIRROR
  c *= .42 * exp(-vHt * 4.2);
#endif
  gl_FragColor = fin(c, 1.);
}`;
  const make = def => soft => LK.mat(set, VERT, FRAG, U, { defines: Object.assign({}, def, soft ? { DISSOLVE: 1 } : {}), side: def.MIRROR ? THREE.DoubleSide : THREE.FrontSide });
  const fine = LK.show(set, new THREE.Mesh(shape(72, 22)), make({})), lean = LK.show(set, new THREE.Mesh(shape(44, 12)), make({})), mirror = LK.show(set, new THREE.Mesh(shape(26, 8)), make({ MIRROR: 1 })); fine.name = 'tops'; lean.name = 'tops, headset'; mirror.name = 'mirrored tops'; mirror.renderOrder = -2;

  // the table: dark lacquer, a rim, the tops' own shadows and their image in it
  const TR = 1.86, TB_V = 'varying vec3 vO, vP, vK, vY, vN; uniform vec3 uKey; void main() { vO = position; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * normal; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); }';
  const TB_F = `uniform float uA; uniform highp sampler3D uGr; varying vec3 vO, vP, vK, vY, vN; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(-vP); float r = length(vO.xz), g = texture(uGr, vec3(vO.x * .5, vO.z * 7., .2)).x - .5; vec3 alb = vec3(.030, .020, .026) * (1. + .8 * g); float ed = smoothstep(${(TR - .05).toFixed(2)}, ${(TR - .03).toFixed(2)}, r); alb = mix(alb, vec3(.34, .20, .09), ed * .6);
  vec3 c = lit(alb, N, V, vK, vY, 1., .8, 1., 0., .55) + vec3(.030, .020, .034) * exp(-r * r * .8); float F = .04 + .5 * pow(1. - max(dot(N, V), 0.), 5.); gl_FragColor = vec4(fin(c, 1.).rgb, dot(N, vY) > .9 ? mix(.74, .52, F) : 1.); }`;
  const pr = [[0, 0], [TR - .02, 0], [TR, -.012], [TR, -.05], [TR - .06, -.075], [0, -.075]].map(a => new THREE.Vector2(a[0], a[1])), tg = new THREE.LatheGeometry(pr.slice(0, 5).reverse(), 96), table = LK.show(set, new THREE.Mesh(tg), soft => { const m = LK.mat(set, TB_V, TB_F, U, { side: THREE.FrontSide, defines: soft ? { DISSOLVE: 1 } : {} }); m.transparent = true; return m; }); table.name = 'table'; table.renderOrder = -1;
  const sg = new THREE.InstancedBufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); sg.setIndex([0, 2, 1, 0, 3, 2]); for (const [k, v] of [['iA', iA], ['iB', iB], ['iC', iC]]) sg.setAttribute(k, new THREE.InstancedBufferAttribute(v, 4)); sg.instanceCount = NT;
  const SH_V = `attribute vec4 iA, iB, iC; uniform float uGo, uFall, uMean, uOwn, uIn; uniform vec3 uKey; varying vec2 vQ; varying float vS;
void main() { float late = .35 * iC.z, go = smoothstep(late, late + .65, clamp(uGo, 0., 1.)), g2 = smoothstep(late, late + .65, clamp(uGo - 1., 0., 1.)); vec2 at = mix(mix(iA.xy, iA.zw, go), iB.xy, g2); float big = iC.w, f = iB.z < 0. ? 0. : clamp(uFall * 1.9 - iB.z * .9, 0., 1.); vQ = position.xz; float s = (big > 1.5 ? 1.6 : mix(1., 1.95, big)) * (big > 1.5 ? uOwn : big > .5 ? uMean : clamp(uIn * 1.6 - .6 * fract(iC.z * 7.31), 0., 1.));
  vec2 d = -normalize(uKey.xz), e = vec2(-d.y, d.x), p = d * (.115 + position.x * .17) * s + e * position.z * .060 * s; vS = s * (1. - .6 * f); gl_Position = projectionMatrix * modelViewMatrix * vec4(at.x + p.x, .0025, at.y + p.y, 1.); }`;
  const SH_F = 'uniform float uA; varying vec2 vQ; varying float vS; void main() { float d = length(vQ), k = (1. - smoothstep(.0, 1., d)); gl_FragColor = vec4(0., 0., 0., .72 * k * uA * min(vS, 1.)); }';
  const shade = LK.show(set, new THREE.Mesh(sg), () => { const m = LK.mat(set, SH_V, SH_F, U, { side: THREE.DoubleSide }); m.transparent = true; m.depthWrite = false; return m; }); shade.name = 'shadows'; shade.renderOrder = 1;

  const top = i => { const p = set.place(i); return [p[0], TOPS_H * (U.uPick.value === i ? 1.25 : 1) + .03, p[1]]; };
  return Object.assign(set, {
    params: { tops_a: 0, tops_paint: 0, tops_go: 0, tops_fall: 0, tops_band: 0, tops_mean: 0, tops_own: 0, tops_pick: -1, tops_dim: 0, tops_in: 1 }, wrong,
    place(i) { const g = clamp(U.uGo.value, 0, 1), h = clamp(U.uGo.value - 1, 0, 1); return [lerp(lerp(A[2 * i], B[2 * i], g), C[2 * i], h), lerp(lerp(A[2 * i + 1], B[2 * i + 1], g), C[2 * i + 1], h)]; },
    update(S) { U.uPaint.value = S.tops_paint; U.uGo.value = S.tops_go; U.uFall.value = S.tops_fall; U.uBand.value = S.tops_band; U.uMean.value = S.tops_mean; U.uOwn.value = S.tops_own; U.uPick.value = S.tops_pick; U.uDim.value = S.tops_dim; U.uIn.value = S.tops_in; const x = LK.U.uFin.value > .5; fine.visible = !x; lean.visible = x; },
    anchors: { left: [-.86, .62, 0], right: [.86, .62, 0], meanH: [-.42, 1.10, .95], meanC: [.42, 1.10, .95], band: [.62, TOPS_H * 1.95 * (u5 + u15) / 2, .95], middle: [0, .5, 0] },
    cam: { default: [-14, 24, 4.1, 0, .16, 0], whole: [-14, 27, 4.2, 0, .16, 0], near: [-10, 20, 2.6, 0, .25, .3], own: [-20, 9, 3.6, 0, .86, 0], one: [-10, 12, 1.5, 0, .25, 0], mean: [-6, 10, 3.0, 0, .50, .95], two: [0, 27, 4.4, 0, .10, 0], fall: [14, 19, 4.0, 0, .12, .05] },
    controls: [{ key: 'sort', label: 'Stand', options: [['0', 'Mixed'], ['1', 'By diagnosis'], ['2', 'As the computer says']] }, { key: 'mark', label: 'Show', options: [['none', 'Just the tops'], ['band', '5 to 15 µm'], ['mean', 'The averages']] }, { key: 'view', label: 'View', options: [['whole', 'Whole'], ['near', 'Near']] }],
    explore(c) { return { tops_paint: 1, tops_in: 1, tops_go: +c.sort, tops_band: c.mark === 'band' ? 1 : 0, tops_mean: c.mark === 'mean' ? 1 : 0 }; },
    // a ray (world) to the top it passes nearest, within its width and a little more
    api: () => ({ hit: rc => { const m = set.group.matrixWorld.clone().invert(), a = LK.V3([0, 0, 0]).copy(rc.ray.origin).applyMatrix4(m), b = LK.V3([0, 0, 0]).copy(rc.ray.direction).transformDirection(m); let best = 1e9, w = -1; for (let i = 0; i < N; i++) { const p = set.place(i), t = ((p[0] - a.x) * b.x + (p[1] - a.z) * b.z) / Math.max(1e-6, b.x * b.x + b.z * b.z), y = a.y + b.y * t, e = Math.hypot(a.x + b.x * t - p[0], a.z + b.z * t - p[1]); if (t > .1 && y > -.02 && y < TOPS_H * 1.02 && e < .062 && t < best) { best = t; w = i; } } return w < 0 ? null : { i: w, at: top(w) }; }, top, wrong, lab, held }),
  });
};
