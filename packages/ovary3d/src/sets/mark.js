// What stays behind: the place in the ovary where the egg left, cut open (the organ set's own cut half, 1.7 times as large: 1 unit = 11.8 mm). One piece of tissue
// that goes through five states worked out beforehand (models/mark.mjs, mark-grow.mjs): every point has its place, its slope and its shade in each, and the shader
// takes the points along a smooth way through them. The body and the tissue round it are one net: when the one shrinks the other closes in.
//   mark_gold   0 the wall fallen into folds round a dark clot, the little torn mouth .. 1 the golden corpus luteum
//   mark_white  0 .. 1  it shrinks to a third and pales to the glassy white scar
//   mark_diary  0 .. 1  a low light goes over the cut from this scar to the oldest; in it the older scars come up out of the tissue, one after another, newest first
//   mark_rise   0 .. 1  a small gold light lifts from each scar, in the same order, and goes up: at 1 they stand where set people begins (api().old)
//   mark_last   0 .. 1  the light draws in on the one white scar, the rest of the ovary goes into the dark: the story's last picture
SETS.mark = calmParts(function* (K) {
  const { THREE, clamp, lerp } = K, A = n => MODELS.arr('mark', n), M = MODELS.meta('mark'), set = K.newSet('mark'), fx = FX.of(set), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, v = x => ({ value: x }), V4 = a => new THREE.Vector4(...a), f5 = x => (+x).toFixed(5), v4 = a => `vec4(${a.map(f5).join(', ')})`;
  yield;
  // ---- the points (twelve attributes, thirteen at most: the page's own three are counted too): every state's places (three numbers), slopes and shade (two each), kept in the file as small steps
  const n = M.n, S = M.states, geoOf = yield* (function* () {
    const pos = A('pos'), nr = A('nr'), sh = A('sh'), col = A('col'), sta = A('sta'), uv = A('uv'), G = new THREE.BufferGeometry(), last = new Int32Array(3 * n), ln = new Int8Array(2 * n), ls = new Uint8Array(2 * n);
    for (let s = 0; s < S; s++) { yield; const P = new Int16Array(4 * n); for (let q = 0; q < 3; q++) { let run = 0, o = (3 * s + q) * n; for (let i = 0; i < n; i++) { run = (run + pos[o + i]) << 16 >> 16; last[3 * i + q] = (last[3 * i + q] + run) << 16 >> 16; P[4 * i + q] = last[3 * i + q]; } } for (let q = 0; q < 2; q++) { const o = (2 * s + q) * n; for (let i = 0; i < n; i++) ls[2 * i + q] += sh[o + i]; } for (let i = 0; i < n; i++) P[4 * i + 3] = 256 * ls[2 * i] + ls[2 * i + 1] - 32768; G.setAttribute('aP' + s, new THREE.BufferAttribute(P, 4, true)); if (!s) G.setAttribute('position', G.attributes.aP0); }
    for (let s = 0; s < S; s += 2) { yield; const N = new Int8Array(4 * n); for (let e = 0; e < 2 && s + e < S; e++) for (let q = 0; q < 2; q++) { const o = (2 * (s + e) + q) * n, k = 2 * e + q; for (let i = 0; i < n; i++) { ln[2 * i + q] += nr[o + i]; N[4 * i + k] = ln[2 * i + q]; } } G.setAttribute('aO' + s / 2, new THREE.BufferAttribute(N, 4, true)); }
    const four = a => { const o = new Uint8Array(4 * n); for (let q = 0; q < 4; q++) for (let i = 0; i < n; i++) o[4 * i + q] = a[q * n + i]; return new THREE.BufferAttribute(o, 4, true); }; G.setAttribute('aC', four(col)); G.setAttribute('aM', four(sta));
    const U = new Uint16Array(2 * n); for (let q = 0; q < 2; q++) { let run = 0; for (let i = 0; i < n; i++) { run = (run + uv[q * n + i]) & 65535; U[2 * i + q] = run; } } G.setAttribute('aUv', new THREE.BufferAttribute(U, 2, true));
    return name => { const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); const d = A(name), ix = new Uint16Array(d.length); let p = 0; for (let i = 0; i < d.length; i++) { p = (p + d[i]) & 65535; ix[i] = p; } g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4); return g; };
  })();
  const uW = v(new Float32Array(S)), uSt = v(new THREE.Vector4()), uDi = v(0), uLa = v(0), own = { uW, uSt, uDi, uLa };
  const ATT = `attribute vec4 ${Array.from({ length: S }, (_, i) => 'aP' + i).join(', ')}, aO0, aO1, aO2, aC, aM; uniform float uW[${S}];
vec2 mkShade(float w) { float u = floor(w * 32767.0 + 0.5) + 32768.0, a = floor(u / 256.0); return vec2(a, u - 256.0 * a) / 255.0; }   // (the open sky and the key's share, two bytes in one number)`;
  const HEAD = 'uniform vec4 uSt; uniform float uDi; varying vec4 vM; varying vec3 vR;\n';
  const MOVE = (body) => `
  { p = (${Array.from({ length: S }, (_, i) => `aP${i}.xyz * uW[${i}]`).join(' + ')}) * ${f5(M.scale)};
    n = normalize(${Array.from({ length: S }, (_, i) => `fxOct(aO${i >> 1}.${i & 1 ? 'zw' : 'xy'}) * uW[${i}]`).join(' + ')} + vec3(0.0, 0.0, 1e-4));
    vBake.xy = clamp(${Array.from({ length: S }, (_, i) => `mkShade(aP${i}.w) * uW[${i}]`).join(' + ')}, 0.0, 1.0); vBake.zw = vec2(1.0, 0.0);
    vCol = vec4(aC.rgb * aC.rgb, aC.a); vM = aM; vR = aP4.xyz * ${f5(M.scale)}; ${body} }`;
  const more = m => { m.vertexShader = m.vertexShader.replace(/(centroid )?varying vec3 vP, vV/, s => ATT + '\n' + s).replace('vec3 p = position, n = normal;', 'vec3 p, n;'); return m; };
  const BUMP = '{ vec3 N = m.n; float s = N.z < 0.0 ? -1.0 : 1.0; N.z *= s; float a = 1.0 / (1.0 + N.z); m.n = normalize(N - vec3(1.0 - N.x * N.x * a, -N.x * N.y * a, -N.x) * g2.x - vec3(-N.x * N.y * a, 1.0 - N.y * N.y * a, -N.y) * g2.y); m.n.z *= s; }';
  const mesh = (g, m, order) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; if (order) e.renderOrder = order; set.group.add(e); return e; };
  // a scar in the tissue, as sets/organ.js has it (there for scars of six kinds in one mesh): how much of it shows (what its picture says, the tissue's own fibers there, its age), and its color
  const SCAR = `
float scarK(float b, float tis, float age, out float tone) { float th = min(b / 0.30, 1.0), fb = clamp((tis - 0.5) * 3.2, -1.0, 1.0); tone = clamp((b - 0.30) / 0.70, 0.0, 1.0); return smoothstep(0.02, 0.80 + 0.18 * age, th * (1.0 + (0.55 + 0.65 * age) * fb)) * (0.93 - 0.27 * age); }
vec3 scarC(float t, float age, vec3 tis) { vec3 c = mix(vec3(0.56, 0.28, 0.235), vec3(0.80, 0.625, 0.475), smoothstep(0.05, 0.80, t)) * (0.80 + 0.28 * t); return mix(tis * vec3(1.04, 0.98, 0.94), mix(c, vec3(0.64, 0.475, 0.405) * (0.80 + 0.30 * t), 0.62 * age), smoothstep(0.0, 0.26, t)); }`;
  // the light that reads: low, from ahead of where it goes, so every fiber and fold stands out in it; a band that goes over the cut with the reading (over the bed and this month's scar)
  const BAND = `
float band(vec2 r) { float go = mix(0.95, -1.25, smoothstep(0.0, 1.0, uDi * 0.55 + 0.45 * uDi * uDi)), u = r.x + 0.18 * r.y - go; return exp(-u * u / (u > 0.0 ? 0.30 : 0.10)) * smoothstep(0.0, 0.16, uDi) * (1.0 - 0.6 * smoothstep(0.86, 1.0, uDi)); }
vec3 raked(vec3 c, vec3 n, float nz, float b, float k) { return c * vec3(1.0, 0.80, 0.58) * (b * pow(clamp(dot(n, vec3(-0.857, 0.286, 0.429)), 0.0, 1.0), 1.5) * (3.0 - 1.1 * k) * smoothstep(-0.1, 0.1, nz)); }`;
  yield;
  // ---- the body
  const [SW, SH] = M.size, at = (b, u) => `(vec2(${f5((b[0] + 1) / SW)}, ${f5((b[1] + 1) / SH)}) + clamp(${u}, 0.0, 1.0) * vec2(${f5((b[2] - 2) / SW)}, ${f5((b[3] - 2) / SH)}))`, win = (w, p) => `vec2((${p}.x - ${f5(w[0])}) / ${f5(w[2])}, (${f5(w[1])} - ${p}.y) / ${f5(w[3])})`;
  const bodyMat = () => more(FX.solid(set, { uv: true, wrap: .55, thin: .6, coat: 1, grain: { tile: 4, scale: 9, bump: .30, col: .10, rough: .2 }, defines: { FX_UV: 1 }, uniforms: Object.assign({ uPic: v(MODELS.tex('mark', 'body')), uVe: v(MODELS.tex('mark', 'veins')), uOrg: v(MODELS.tex('organ', 'face')) }, own),
    head: HEAD + 'varying vec3 vG; uniform float uLa;\n', move: MOVE(`vG = vec3(aP2.xy * ${f5(M.scale)}, abs(p.z - ${f5(M.z)}) * 2.0); { float q = smoothstep(0.60, 1.0, uSt.y) * (1.0 - smoothstep(0.75, 1.0, aM.x * 2.0 - 1.0)); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), 0.88 * q)); vBake.xy = mix(vBake.xy, max(vBake.xy, vec2(0.92)), q); }`), last: 'vL = vec3(vG.xy, 0.0); vGx.x = 2.0; vGA = vec3(-uGrainK.y, 0.0, 0.0); vGB = vec3(0.0, -uGrainK.y, 0.0);', fhead: 'uniform sampler2D uPic, uVe, uOrg;' + SCAR + BAND,
    body: `
  vec2 dc = (vUv - 0.5) / 0.245; float R = length(dc), wt = clamp(R - 1.0, 0.0, 1.0), wall = smoothstep(0.97, 1.0, R), cl = vM.y;
  vec2 ug = ${win(M.win.gold, 'vG')}; vec3 tg = texture2D(uPic, ${at(M.box.gold, 'ug')}).rgb, tc = texture2D(uPic, ${at(M.box.clot, 'vec2(0.5 + 0.5 * dc.x, 0.5 - 0.5 * dc.y)')}).rgb, ts = texture2D(uPic, ${at(M.box.scar, win(M.win.scar, 'vR'))}).rgb, ve = texture2D(uVe, ${win(M.win.veins, 'vG')}).rgb;
  // each place in its own time: the lobes first, the clefts between them after
  float go = clamp(uSt.x * 1.35 - 0.35 * clamp(0.5 + 2.2 * (0.55 - tg.b) + 0.3 * vM.w, 0.0, 1.0), 0.0, 1.0), wh = clamp(uSt.y * 1.30 - 0.30 * clamp(0.5 + 2.5 * (tg.b - 0.55) + 0.25 * (1.0 - wt), 0.0, 1.0), 0.0, 1.0);
  go = go * go * (3.0 - 2.0 * go); float kb = smoothstep(0.0, 0.50, wh), ks = smoothstep(0.52, 1.0, wh), kg = go * (1.0 - ks);
  float tone = tg.b * 2.0 - 1.0, inner = smoothstep(0.16, 0.0, wt), outer = smoothstep(0.90, 1.0, wt);
  vec3 red = mix(vec3(0.42, 0.090, 0.058), vec3(0.62, 0.215, 0.125), smoothstep(-0.3, 0.4, tone)); red = mix(red, vec3(0.33, 0.045, 0.040), 0.7 * inner); red = mix(red, vec3(0.55, 0.27, 0.19), outer * 0.6);
  vec3 half1 = mix(vec3(0.60, 0.20, 0.075), vec3(0.80, 0.36, 0.15), smoothstep(-0.3, 0.4, tone));
  vec3 gold = mix(vec3(0.58, 0.165, 0.016), vec3(0.93, 0.385, 0.050), smoothstep(-0.34, 0.34, tone)); gold = mix(gold, vec3(0.62, 0.37, 0.25), 0.50 * inner + 0.55 * outer);
  vec3 buff = mix(vec3(0.50, 0.270, 0.105), vec3(0.76, 0.515, 0.265), smoothstep(-0.38, 0.38, tone));
  // the scar (models/organ-scar.mjs), glassy, thinning out into the tissue's own fibers, which run in under its edge
  // (the tissue's picture where each place started, as the bed has it: the fibers run on over the border)
  vec2 og = (vec2(${f5(M.at[0])}, ${f5(M.at[1])}) + dc / max(R, 0.001) * (${f5(M.r0)} * (0.55 * min(R, 1.0) + 0.45 * wt))) / 1.7; vec3 org = texture2D(uOrg, vec2((og.x + 1.0) * ${f5(1920 / 2.02 / 1920)}, (0.610 - og.y) * ${f5(1920 / 2.02 / 1744)})).rgb; float sT, sK = scarK(ts.b, org.b, 0.0, sT); vec3 white = vCol.rgb * (org.b < 0.5 ? mix(vec3(0.50, 0.17, 0.17), vec3(1.0), org.b * 2.0) : mix(vec3(1.0), vec3(1.24, 1.32, 1.38), org.b * 2.0 - 1.0)); white = mix(white, scarC(sT, 0.0, white), sK);
  vec3 c = mix(red, half1, smoothstep(0.0, 0.5, go)); c = mix(c, gold, smoothstep(0.35, 1.0, go)); c = mix(c, buff, kb); c = mix(c, white, ks);
  // the septa and their vessels: they grow in from outside as the wall thickens; in the end white
  float front = 1.08 - 1.25 * uSt.x, seen = smoothstep(front - 0.10, front + 0.06, wt) * smoothstep(0.02, 0.25, uSt.x), gone = 1.0 - smoothstep(0.15, 0.75, uSt.y);
  c = mix(c, mix(vec3(0.62, 0.36, 0.25), vec3(0.88, 0.80, 0.70), kb), ve.g * (0.75 + 0.25 * kb) * go * (1.0 - ks)); c = mix(c, vec3(0.40, 0.030, 0.022), ve.r * 0.85 * seen * gone);
  // the middle: a dark clot with a felt of fibrin; then gray, soft, with a little old blood
  vec3 clot = mix(vec3(0.050, 0.006, 0.007), vec3(0.26, 0.028, 0.022), smoothstep(0.25, 0.62, tc.b)); clot = mix(clot, vec3(0.62, 0.42, 0.31), 0.75 * smoothstep(0.62, 0.86, tc.b)); clot = mix(vec3(0.40, 0.075, 0.055) * (0.6 + 0.8 * tc.b), clot, smoothstep(0.1, 0.6, cl));
  vec3 jel = mix(vec3(0.36, 0.215, 0.165), vec3(0.66, 0.50, 0.41), smoothstep(-0.25, 0.35, tone)); jel = mix(jel, vec3(0.70, 0.56, 0.42), kb); jel = mix(jel, white, ks);
  float ck = smoothstep(0.30, 0.95, uSt.x + 0.25 * (0.5 - cl)); vec3 mid = mix(clot, jel, ck); c = mix(mid, c, wall);
  c = mix(c, mix(vec3(0.17, 0.014, 0.012), vec3(0.36, 0.17, 0.08), kb), ve.b * 0.85 * go * (1.0 - ks)); { float wo = vM.z * wall * (1.0 - smoothstep(0.25, 0.95, uSt.x)); c = mix(c, vec3(0.42, 0.075, 0.050), 0.8 * smoothstep(0.02, 0.40, wo)); c = mix(c, mix(vec3(0.075, 0.007, 0.007), vec3(0.28, 0.028, 0.020), smoothstep(0.3, 0.7, tc.b)), smoothstep(0.38, 0.72, wo)); }
  m.col = c; vec2 sl = (tg.rg - 0.498) * (0.35 + 0.65 * go) * (1.0 - 0.55 * ks); sl = mix(sl * (1.0 - ks), mix(tc.rg - 0.498, sl * (1.0 - ks), ck), 1.0 - wall); vec2 g2 = sl * 1.9 + ((ts.rg - 0.498) * (1.7 * sK) + (org.rg - 0.498) * (2.0 * (1.0 - 0.85 * sK))) * ks; ${BUMP}
  m.rough = mix(mix(0.30, 0.46, go), mix(0.42 + (0.5 - org.b) * 0.22, 0.36, sK), ks); m.rough = mix(mix(0.46, 0.37, ck), m.rough, wall); m.coat = mix(1.0, mix(0.34, 0.8, max(ck, 0.6 * (1.0 - cl))), 1.0 - wall) * mix(0.70, 0.40, go * (1.0 - ks)) * mix(1.0, mix(smoothstep(0.36, 0.62, org.b), 0.42, sK), ks); m.thin = mix(0.10 + 0.25 * go, mix(0.05, 0.55, sK), ks);
  m.emi = c * (0.05 * go + 0.05 * ks * sK);
  // the last picture: light goes a little way into it: the thick lobes shine through, warm, the clefts between them stay dark
  { float du = smoothstep(0.0, 0.16, uDi) * ks, di = 1.0 - du * 0.74 * (1.0 - 0.60 * sK * mix(0.25, 1.0, smoothstep(0.0, 0.45, sT))); if (uDi > 0.0) m.emi += raked(m.col, m.n, vN.z, band(vR.xy), sK) * ks; m.col *= di; m.coat *= di; m.emi += c * vec3(1.0, 0.86, 0.70) * (du * sK * (0.05 + 0.13 * sT)); } m.col *= 1.0 - 0.20 * uLa * ks; m.emi += c * vec3(1.0, 0.86, 0.70) * (uLa * ks * sK * (0.06 + 0.24 * sT));` }));
  const bodyG = geoOf('body'), bM = bodyMat(), body = mesh(bodyG, bM);
  yield;
  // ---- the tissue round it, and the ovary's back: the organ's own picture; the older scars drawn on it
  const PIC = { x0: -1.0, top: .610, ppu: 1920 / 2.02, w: 1920, h: 1744 }, OB = M.obox, OLD = M.old, NO = OLD.length, UP = [.02, .26, .20], mid = o => [o[0] + UP[0], o[1] + UP[1], o[2] + UP[2]];
  const bed = mesh(geoOf('bed'), more(FX.solid(set, { uv: true, wrap: .5, thin: .5, coat: 1, defines: { FX_UV: 1 }, uniforms: Object.assign({ uPic: v(MODELS.tex('organ', 'face')), uOldP: v(MODELS.tex('mark', 'old')), uVe: v(MODELS.tex('mark', 'veins')) }, own), head: HEAD + 'varying vec2 vG;\n', move: MOVE(`vG = aP2.xy * ${f5(M.scale)};`), fhead: 'uniform sampler2D uPic, uOldP, uVe;' + SCAR + BAND,
    body: `
  vec3 t = texture2D(uPic, vUv).rgb; vec2 r = vec2(${f5(PIC.x0)} + vUv.x * ${f5(PIC.w / PIC.ppu)}, ${f5(PIC.top)} - vUv.y * ${f5(PIC.h / PIC.ppu)}) * 1.7, uo = vec2((r.x - ${f5(OB.x)}) / ${f5(OB.w)}, (${f5(OB.y)} - r.y) / ${f5(OB.h)}); vec3 o = texture2D(uOldP, uo).rgb;
  float skn = smoothstep(0.38, 0.46, vM.x) * smoothstep(0.62, 0.54, vM.x), flu = smoothstep(0.345, 0.315, vCol.a) * smoothstep(0.7, 0.75, vM.x), dee = clamp((0.32 - vCol.a) / 0.22, 0.0, 1.0), tis = smoothstep(0.83, 0.85, vM.x) * (1.0 - flu), age = clamp((vM.z * ${NO}.0 - 0.5) / ${NO - 1}.0, 0.0, 1.0), tn, k = scarK(o.b, t.b, age, tn) * tis, pk = mix(0.30, 1.0, smoothstep(0.5, 0.8, vM.x)), ves = tis * smoothstep(0.33, 0.20, t.b) * (1.0 - smoothstep(0.0, 0.2, k));
  m.col *= mix(t.b < 0.5 ? mix(vec3(0.50, 0.17, 0.17), vec3(1.0), t.b * 2.0) : mix(vec3(1.0), vec3(1.24, 1.32, 1.38), t.b * 2.0 - 1.0), vec3(1.0), 0.6 * skn);
  // round the wound and the growing body it is full of blood; round the scar it closes in, paler
  float near = vM.w, bl = near * (1.0 - smoothstep(0.1, 0.9, uSt.y)); m.col = mix(m.col, m.col * vec3(0.92, 0.50, 0.42), 0.55 * bl * tis);
  { vec2 uv = ${win(M.win.veins, 'vG')}, eg = min(uv, 1.0 - uv); float ve = texture2D(uVe, uv).r * smoothstep(0.0, 0.06, min(eg.x, eg.y)) * tis, d = length(vG - vec2(${f5(M.at[0])}, ${f5(M.at[1])})), se = smoothstep(0.0, 0.25, uSt.x * 1.3 - 0.5 * max(d - 0.65, 0.0)) * (1.0 - smoothstep(0.15, 0.85, uSt.y)); m.col = mix(m.col, vec3(0.42, 0.060, 0.048), ve * (0.12 + 0.70 * se)); }
  { float wo = vM.y * (1.0 - smoothstep(0.25, 0.95, uSt.x)), wi = smoothstep(0.38, 0.72, wo + 0.35 * (t.b - 0.5)); m.col = mix(m.col, vec3(0.50, 0.115, 0.075), 0.85 * smoothstep(0.02, 0.40, wo)); m.col = mix(m.col, mix(vec3(0.075, 0.007, 0.007), vec3(0.30, 0.030, 0.022), smoothstep(0.35, 0.7, t.b)), wi); m.rough = mix(m.rough, 0.24, wi); float he = vM.y * vM.y * smoothstep(0.3, 1.0, uSt.x) * (1.0 - 0.6 * uSt.y); m.col = mix(m.col, mix(vec3(0.72, 0.40, 0.32), vec3(0.80, 0.64, 0.53), uSt.y), 0.14 * he); }
  int id = int(clamp(vM.z * ${NO}.0, 0.0, ${NO - 1}.0)); float ph = (float(id) + 0.5) / ${NO}.0, on = smoothstep(ph * 0.86, ph * 0.86 + 0.13, uDi);
  // (till the light finds it, it is hardly more than a paler place)
  vec3 oc = scarC(tn, age, m.col); float see = mix(0.50, 1.0, on); oc *= mix(vec3(1.0), vec3(0.80, 0.70, 0.62), on * smoothstep(0.0, 0.16, uDi)); m.col = mix(m.col, oc, k * see);
  // the tissue is drawn in round the scar: fine folds run towards it
  vec2 q0 = vR.xy - vec2(${f5(M.mid[0])}, ${f5(M.mid[1])}), q1 = q0 / vec2(1.25, 0.9); float qa = atan(q1.y, q1.x), qr = length(q1), pu = uSt.y * uSt.y * smoothstep(0.62, 0.20, qr) * tis * (1.0 - k), ph1 = 17.0 * qa + 2.2 * sin(3.0 * qa + 9.0 * qr) + 1.5 * sin(7.0 * qr), ph2 = 31.0 * qa + 2.0 * sin(5.0 * qa - 14.0 * qr);
  m.col *= 1.0 + pu * (0.06 * sin(ph1) + 0.04 * sin(ph2));
  vec2 g2 = (t.rg - 0.498) * (2.0 * pk * (1.0 - 0.85 * k) * (1.0 - 0.6 * flu)) + (o.rg - 0.498) * (k * (1.5 + 0.3 * on)) + vec2(-q0.y, q0.x) / max(qr, 0.05) * (pu * (0.11 * cos(ph1) + 0.08 * cos(ph2))); ${BUMP}
  m.rough += (0.5 - t.b) * 0.22 * (1.0 - ves) - 0.12 * ves - 0.06 * k; m.coat *= max(smoothstep(0.36, 0.62, t.b), ves) * 0.7 * (1.0 - flu) * smoothstep(0.15, 0.62, dot(m.n, V)); m.thin = 0.05 + 0.40 * k; m.coat *= 1.0 - 0.85 * skn;
  // a follicle's fluid: straw, warmer the deeper; one still skin over it, bent up at its edge, carries the light (sets/organ.js)
  if (flu > 0.0) { m.col *= mix(vec3(1.0), exp(vec3(0.02, -0.30, -0.74) * dee), flu); m.rough = mix(m.rough, 0.95, flu); vec3 pn = normalize(vec3(-vN.xy * 0.55, 1.0)); float e = 1.0 - clamp(dot(pn, V), 0.0, 1.0), e2 = e * e; m.emi += textureLod(uEnv, 2.0 * dot(pn, V) * pn - V, 0.6).rgb * (flu * (0.045 + 0.9 * e2 * e2 * e) * (1.0 - uDi * 0.6)); }
  // the skin round the back: smoother, blood under it, never gray on its shaded side
  float sk = skn; m.emi += m.col * vec3(0.15, 0.080, 0.058) * sk; m.col = mix(m.col, m.col * vec3(1.08, 0.88, 0.80), sk);
  float lit = k * on * mix(0.25, 1.0, smoothstep(0.02, 0.50, tn)), du = smoothstep(0.0, 0.16, uDi), dim = 1.0 - du * 0.74 * (1.0 - 0.80 * lit);
  // the light that reads (BAND)
  if (uDi > 0.0) m.emi += raked(m.col, m.n, vN.z, band(r), k);
  m.col *= dim; m.coat *= dim; m.emi += m.col * vec3(1.0, 0.86, 0.70) * (lit * du * (0.05 + 0.12 * tn));
  // the last picture: a pool of light on the one scar and the folds that run to it, the rest of the ovary in the dark
  if (uSt.z > 0.0) { float po = exp(-pow(max(qr - 0.16, 0.0) / 0.24, 1.4)), q = mix(1.0, 0.17 + 0.50 * po, uSt.z); m.col *= q; m.coat *= q; m.emi *= q; m.open *= mix(1.0, 0.55 + 0.45 * po, uSt.z); m.sun *= mix(1.0, 0.12 + 0.88 * smoothstep(0.0, 0.5, po), uSt.z); }` })));
  const c4 = [M.at[0], M.at[1], M.z];
  yield;
  // ---- threads of fibrin over the clot, while it is fresh
  const fibs = (() => { const F = A('fib'), C = [], w = 1 + 21; for (let i = 0; i < M.fib; i++) { const pts = []; for (let k = 0; k < 7; k++) pts.push([F[w * i + 1 + 3 * k], F[w * i + 2 + 3 * k], F[w * i + 3 + 3 * k]]); C.push({ pts, w: [F[w * i], F[w * i] * .7], col: i % 3 ? '#e2c3a4' : '#c98f73', light: .30 + .5 * (i * 7 % 10) / 10 }); } const g = FX.threads(set, C, { light: .42, minPx: .45, maxPx: 5, order: 40, uniforms: own, head: 'uniform vec4 uSt;\n', move: 'light *= 1.0 - smoothstep(0.03, 0.30, uSt.x);' }); g.frustumCulled = false; set.group.add(g); return g; })();
  yield;
  // ---- the lights: one out of each scar, this month's first. They lift off, sway a little, and stand where the people's lights begin (sets/people.js: the same size and color)
  const uRi = v(0), lights = FX.glow(set, NO + 1, { light: 1, fall: 9, uniforms: { uRi }, head: 'uniform float uRi;\n', move: `
  float s = iCol.a, u = clamp(uRi * 1.55 - 0.55 * s, 0.0, 1.0), e = u * u * (3.0 - 2.0 * u), h = 1.0 - e; P -= vec3(${UP.map(f5).join(', ')}) * h * vec3(1.0, 1.0, 0.86); P.x += 0.020 * sin(6.0 * u + 40.0 * s) * u * h * 4.0; light = 0.59 * smoothstep(0.0, 0.22, u) * (1.0 + 1.6 * exp(-pow((u - 0.18) * 7.0, 2.0))); r *= mix(0.45, 1.0, smoothstep(0.0, 0.5, u)); P += normalize(fxEye() - P) * 0.03;`,
    body: 'c = c * 0.55 + vC * vec3(1.0, 0.92, 0.80) * (2.4 * exp2(-q * 260.0) + 0.5 * exp2(-q * 40.0));' }); lights.frustumCulled = false;
  [mid(c4), ...OLD.map(mid)].forEach((q, i) => { lights.at.iPos.set([...q, .115], 4 * i); lights.at.iCol.set([255, 205, 138, Math.round(255 * i / NO)], 4 * i); }); lights.sent(); set.group.add(lights);
  const DARK = { top: '#080a12', low: '#060506', pool: '#10131f', size: .9, up: .2 }, mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  const mood0 = { top: '#1a1010', low: '#0a0707', pool: '#46292a', size: 1, up: .05 };
  const NIGHT = { top: '#0a090f', low: '#06060a', pool: '#1a1822', size: .95, up: .1 }, steps = to => Array.from({ length: 25 }, (_, i) => { const t = i / 24; return i ? { top: mixHex(mood0.top, to.top, t), low: mixHex(mood0.low, to.low, t), pool: mixHex(mood0.pool, to.pool, t), size: lerp(1, to.size, t), up: lerp(.05, to.up, t) } : mood0; }), MOODS = steps(DARK), NIGHTS = steps(NIGHT);
  // In a headset the camera's way along the scars would drag the whole ovary past you, a third of it behind the panel. It hardly moves instead: where it stands goes against the
  // way of the view (TX: where that looks, over the diary's ramp and over the rise of the lights), a little to the right and a little smaller while it is read, clear of the panel; the light does the reading.
  const eased = L => L.map(([x, v]) => [x * x * (3 - 2 * x), v]), TX = eased([[0, .93], [.156, .59], [.266, .42], [.41, .32], [.47, .21], [.547, .05], [.625, -.12], [.70, -.29], [.78, -.43], [.94, -.56], [1, -.52]]), TY = eased([[0, -.56], [.05, -.55], [.176, -.51], [.32, -.40], [.47, -.25], [.62, -.11], [.765, -.02], [1, 0]]), along = (L, u) => { let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; return lerp(L[i][1], L[i + 1][1], clamp((u - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1)); };
  const XRM = { at: [.34, -.09, -1.70], most: .88 }, stand = (w, y, r) => { const q = st(0, .45, y), k = r > 0 ? 1 - st(.05, 1, r) : 1, R = lerp(lerp(.645, .80, w), .70, q), tx = lerp(y > 0 ? along(TX, y) : .99 - .06 * w, along(TY, r), st(0, .12, r)); XRM.most = lerp(.88, lerp(.88, .72, q), k); XRM.at[0] = lerp(.34, lerp(.20 * w, .55, q) + (tx - .09) * R, k); };
  return Object.assign(set, {
    mood: mood0,
    params: { mark_gold: 0, mark_white: 0, mark_diary: 0, mark_rise: 0, mark_last: 0 },
    update(P, t) {
      const g = clamp(P.mark_gold, 0, 1), w = clamp(P.mark_white, 0, 1), l = clamp(P.mark_last, 0, 1), s = w > 0 ? 2 * w : 2 * g, o0 = w > 0 ? 2 : 0, k = Math.min(1, Math.floor(s)), u = s - k, W = uW.value;
      // a smooth way through the states, three for the growing and three for the shrinking (Catmull-Rom, run on straight past the two ends)
      W.fill(0); const a = u * u * u, b = u * u, w0 = .5 * (-a + 2 * b - u), w1 = .5 * (3 * a - 5 * b + 2), w2 = .5 * (-3 * a + 4 * b + u), w3 = .5 * (a - b);
      if (k) W[o0] += w0; else { W[o0] += 2 * w0; W[o0 + 1] -= w0; } W[o0 + k] += w1; W[o0 + k + 1] += w2; if (k) { W[o0 + 2] += 2 * w3; W[o0 + 1] -= w3; } else W[o0 + 2] += w3;
      uSt.value.set(g, w, st(0, 1, l) * (1 - .4 * FX.u.uAR.value), t);   // (in your own room it only grows dimmer: nothing there goes dark round it)
      stand(w, clamp(P.mark_diary, 0, 1), clamp(P.mark_rise, 0, 1)); uDi.value = clamp(P.mark_diary, 0, 1); uLa.value = st(.15, 1, l); fibs.visible = g < .3; uRi.value = clamp(P.mark_rise, 0, 1); lights.visible = uRi.value > 0;
      set.mood = l > 0 ? MOODS[Math.round(24 * st(0, 1, l))] : NIGHTS[Math.round(24 * st(0, .3, P.mark_diary))];
      const o = st(.2, 1, l); const y = st(0, .3, P.mark_diary); const ar = FX.u.uAR.value; fx.gain(lerp(1 - .14 * y, .92, o), lerp(1 - .30 * y, .52 + .25 * ar, o), lerp(1, .7, o), 1);
    },
    anchors: { body: [c4[0], c4[1] + .30, c4[2] + .1], scar: [c4[0], c4[1] + .12, c4[2] + .05], clot: [c4[0], c4[1], c4[2] - .1], old: mid(OLD[0]), old2: mid(OLD[1]), center: [c4[0] + UP[0], c4[1] + UP[1], c4[2] + UP[2] - .08] },
    labels: [],
    cam: { default: [-4, 5, 4.9, 0, 0, 0], all: [-4, 5, 6.5, 0, 0, 0], near: [10, 10, 3.5, c4[0] - .05, c4[1], c4[2]], scar: [-6, 8, 2.4, c4[0] - .1, c4[1], c4[2]], diary: [-4, 5, 4.9, 0, 0, 0], read: [-10, 7, 2.35, .42, -.10, c4[2]], reads: [3, 6, 2.35, -.56, -.16, c4[2]], last: [-8, 7, 2.15, M.mid[0] - .04, M.mid[1] + .02, M.mid[2]] },
    controls: [], xr: XRM,
    explore: () => ({ mark_gold: 1, mark_white: 0, mark_diary: 0, mark_rise: 0, mark_last: 0 }),
    api: () => ({ old: i => mid(OLD[((i % NO) + NO) % NO]), n: NO }),
  });
});
SETS.mark.prep = ms => { const a = MODELS.prep('mark organ', ms); return a; };
