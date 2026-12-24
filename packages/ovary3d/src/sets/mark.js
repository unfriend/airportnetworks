// What stays behind: the place in the ovary where the egg left, cut open (the organ set's own cut half, 1.7 times as large: 1 unit = 11.8 mm). One piece of tissue
// that goes through five states worked out beforehand (models/mark.mjs, mark-grow.mjs): every point has its place, its slope and its shade in each, and the shader
// takes the points along a smooth way through them. The body and the tissue round it are one net: when the one shrinks the other closes in.
//   mark_gold   0 the wall fallen into folds round a dark clot, the little torn mouth .. 1 the golden corpus luteum
//   mark_white  0 .. 1  it shrinks to a third and pales to the glassy white scar
//   mark_diary  0 .. 1  the light that reads: one small warm light goes low over the cut from this scar to the oldest, at one speed; each scar it comes to lights up and stays a little lit
//   mark_rise   0 .. 1  that light lifts off the last scar and goes out to where the first slide's lamp is lit (api().lamp); 1 .. 2 it is handed over and goes out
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
  const uW = v(new Float32Array(S)), uSt = v(new THREE.Vector4()), uDi = v(0), own = { uW, uSt, uDi, uRun: v(new THREE.Vector4()), uGo: v(0) };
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
  // the light that reads (uRun: where it is, in the set's own frame, and how strong; uGo: how far along its way, 0 .. 1): it goes a finger's breadth over the cut, so
  // every fiber and fold near it stands out in its low light; a scar it has come to (a: when) flares a little and stays lit
  const RUN = ORGAN.RUN + `
uniform float uGo;
vec2 lits(float a) { float e = uGo - a; return vec2(smoothstep(-0.010, 0.030, e), step(0.0, e) * exp2(-e * 20.0) * smoothstep(0.0, 0.02, e)); }`;
  yield;
  // ---- the body
  const [SW, SH] = M.size, at = (b, u) => `(vec2(${f5((b[0] + 1) / SW)}, ${f5((b[1] + 1) / SH)}) + clamp(${u}, 0.0, 1.0) * vec2(${f5((b[2] - 2) / SW)}, ${f5((b[3] - 2) / SH)}))`, win = (w, p) => `vec2((${p}.x - ${f5(w[0])}) / ${f5(w[2])}, (${f5(w[1])} - ${p}.y) / ${f5(w[3])})`;
  // (two programs one after the other over one mesh, each short enough for a headset's driver: W false while it grows, W true from the moment it begins to pale; at that moment the two are the same picture)
  const bodyMat = W => more(FX.solid(set, { uv: true, wrap: .55, thin: .6, coat: 1, defines: { FX_UV: 1 }, uniforms: Object.assign({ uPic: v(MODELS.tex('mark', 'body')), uVe: v(MODELS.tex('mark', 'veins')), uOrg: v(MODELS.tex('organ', 'face')) }, own),
    head: HEAD + 'varying vec3 vG;\n', move: MOVE(`vG = vec3(aP2.xy * ${f5(M.scale)}, abs(p.z - ${f5(M.z)}) * 2.0); { float q = smoothstep(0.60, 1.0, uSt.y) * (1.0 - smoothstep(0.75, 1.0, aM.x * 2.0 - 1.0)); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), 0.88 * q)); vBake.xy = mix(vBake.xy, max(vBake.xy, vec2(0.92)), q); }`), fhead: 'uniform sampler2D uPic, uVe, uOrg;' + SCAR + RUN,
    body: `
  vec2 dc = (vUv - 0.5) / 0.245; float R = length(dc), wt = clamp(R - 1.0, 0.0, 1.0), wall = smoothstep(0.97, 1.0, R), cl = vM.y;
  vec2 ug = ${win(M.win.gold, 'vG')}; vec3 tg = texture2D(uPic, ${at(M.box.gold, 'ug')}).rgb, tc = texture2D(uPic, ${at(M.box.clot, 'vec2(0.5 + 0.5 * dc.x, 0.5 - 0.5 * dc.y)')}).rgb, ve = texture2D(uVe, ${win(M.win.veins, 'vG')}).rgb;
  // each place in its own time: the lobes first, the clefts between them after
  ${W ? 'float wh = clamp(' : 'float go = clamp(uSt.x * 1.35 - 0.35 * clamp(0.5 + 2.2 * (0.55 - tg.b) + 0.3 * vM.w, 0.0, 1.0), 0.0, 1.0);'}${W ? `uSt.y * 1.30 - 0.30 * clamp(0.5 + 2.5 * (tg.b - 0.55) + 0.25 * (1.0 - wt), 0.0, 1.0), 0.0, 1.0), kb = smoothstep(0.0, 0.50, wh), ks = smoothstep(0.52, 1.0, wh);` : ' go = go * go * (3.0 - 2.0 * go);'}
  float tone = tg.b * 2.0 - 1.0, inner = smoothstep(0.16, 0.0, wt), outer = smoothstep(0.90, 1.0, wt);
  ${W ? '' : `vec3 red = mix(vec3(0.42, 0.090, 0.058), vec3(0.62, 0.215, 0.125), smoothstep(-0.3, 0.4, tone)); red = mix(red, vec3(0.33, 0.045, 0.040), 0.7 * inner); red = mix(red, vec3(0.55, 0.27, 0.19), outer * 0.6);
  vec3 half1 = mix(vec3(0.60, 0.20, 0.075), vec3(0.80, 0.36, 0.15), smoothstep(-0.3, 0.4, tone));`}
  vec3 gold = mix(vec3(0.42, 0.115, 0.016), vec3(0.80, 0.36, 0.060), smoothstep(-0.46, 0.10, tone)); gold = mix(gold, vec3(0.90, 0.56, 0.20), 0.75 * smoothstep(0.06, 0.48, tone)); gold = mix(gold, vec3(0.62, 0.37, 0.25), 0.50 * inner + 0.55 * outer);
  ${W ? `vec3 buff = mix(vec3(0.50, 0.270, 0.105), vec3(0.76, 0.515, 0.265), smoothstep(-0.38, 0.38, tone));
  // the scar (models/organ-scar.mjs), glassy, thinning out into the tissue's own fibers, which run in under its edge
  // (the tissue's picture where each place started, as the bed has it: the fibers run on over the border)
  vec2 og = (vec2(${f5(M.at[0])}, ${f5(M.at[1])}) + dc / max(R, 0.001) * (${f5(M.r0)} * (0.55 * min(R, 1.0) + 0.45 * wt))) / 1.7; vec3 org = texture2D(uOrg, vec2((og.x + 1.0) * ${f5(1920 / 2.02 / 1920)}, (0.610 - og.y) * ${f5(1920 / 2.02 / MODELS.meta('organ').pic[1])})).rgb; vec3 ts = texture2D(uPic, ${at(M.box.scar, win(M.win.scar, 'vR'))}).rgb; float sT, sK = scarK(ts.b, org.b, 0.0, sT); vec3 white = vCol.rgb * (org.b < 0.5 ? mix(vec3(0.50, 0.17, 0.17), vec3(1.0), org.b * 2.0) : mix(vec3(1.0), vec3(1.24, 1.32, 1.38), org.b * 2.0 - 1.0)); white = mix(white, scarC(sT, 0.0, white), sK);` : ''}
  ${W ? 'vec3 c = mix(mix(gold, buff, kb), white, ks);' : 'vec3 c = mix(mix(red, half1, smoothstep(0.0, 0.5, go)), gold, smoothstep(0.35, 1.0, go));'}
  // the septa and their vessels: they grow in from outside as the wall thickens; in the end white
  ${W ? 'c = mix(c, mix(vec3(0.62, 0.36, 0.25), vec3(0.88, 0.80, 0.70), kb), ve.g * (0.75 + 0.25 * kb) * (1.0 - ks)); c = mix(c, vec3(0.40, 0.030, 0.022), ve.r * 0.85 * (1.0 - smoothstep(0.15, 0.75, uSt.y)));'
    : 'float front = 1.08 - 1.25 * uSt.x; c = mix(c, vec3(0.62, 0.36, 0.25), ve.g * 0.75 * go); c = mix(c, vec3(0.40, 0.030, 0.022), ve.r * 0.85 * smoothstep(front - 0.10, front + 0.06, wt) * smoothstep(0.02, 0.25, uSt.x));'}
  // the middle: a dark clot with a felt of fibrin; then gray, soft, with a little old blood
  vec3 clot = mix(vec3(0.050, 0.006, 0.007), vec3(0.26, 0.028, 0.022), smoothstep(0.25, 0.62, tc.b)); clot = mix(clot, vec3(0.62, 0.42, 0.31), 0.75 * smoothstep(0.62, 0.86, tc.b)); clot = mix(vec3(0.40, 0.075, 0.055) * (0.6 + 0.8 * tc.b), clot, smoothstep(0.1, 0.6, cl));
  vec3 jel = mix(vec3(0.36, 0.215, 0.165), vec3(0.66, 0.50, 0.41), smoothstep(-0.25, 0.35, tone)); ${W ? 'jel = mix(mix(jel, vec3(0.70, 0.56, 0.42), kb), white, ks);' : ''}
  float ck = smoothstep(0.30, 0.95, uSt.x + 0.25 * (0.5 - cl)) * ${W ? 'mix(1.0 - 0.80 * smoothstep(0.15, 0.60, cl + 0.5 * (tc.b - 0.5)), 1.0, smoothstep(0.25, 0.70, uSt.y))' : '(1.0 - 0.80 * smoothstep(0.15, 0.60, cl + 0.5 * (tc.b - 0.5)))'}; vec3 mid = mix(clot, jel, ck); c = mix(mid, c, wall);
  ${W ? 'c = mix(c, mix(vec3(0.17, 0.014, 0.012), vec3(0.36, 0.17, 0.08), kb), ve.b * 0.85 * (1.0 - ks));' : `c = mix(c, vec3(0.17, 0.014, 0.012), ve.b * 0.85 * go); { float wo = vM.z * wall * (1.0 - smoothstep(0.25, 0.95, uSt.x)); c = mix(c, vec3(0.42, 0.075, 0.050), 0.8 * smoothstep(0.02, 0.40, wo)); c = mix(c, mix(vec3(0.075, 0.007, 0.007), vec3(0.28, 0.028, 0.020), smoothstep(0.3, 0.7, tc.b)), smoothstep(0.38, 0.72, wo)); }`}
  m.col = c; ${W ? `vec2 sl = (tg.rg - 0.498) * (1.0 - 0.55 * ks) * (1.0 - ks); sl = mix(sl, mix(tc.rg - 0.498, sl, ck), 1.0 - wall); vec2 g2 = sl * 1.9 + ((ts.rg - 0.498) * (1.7 * sK) + (org.rg - 0.498) * (2.0 * (1.0 - 0.85 * sK))) * ks;`
    : 'vec2 sl = (tg.rg - 0.498) * (0.35 + 0.65 * go), g2 = mix(sl, mix(tc.rg - 0.498, sl, ck), 1.0 - wall) * 1.9;'} ${BUMP}
  ${W ? `m.rough = mix(mix(0.46, 0.37, ck), mix(0.40, mix(0.42 + (0.5 - org.b) * 0.22, 0.36, sK), ks), wall); m.coat = mix(1.0, mix(0.34, 0.8, max(ck, 0.6 * (1.0 - cl))), 1.0 - wall) * mix(0.55, 0.70 * mix(smoothstep(0.36, 0.62, org.b), 0.42, sK), ks); m.thin = mix(0.35, mix(0.05, 0.55, sK), ks);
  { float du = smoothstep(0.0, 0.16, uDi) * ks, di = 1.0 - du * 0.74 * (1.0 - 0.60 * sK * mix(0.25, 1.0, smoothstep(0.0, 0.45, sT))); vec2 li = lits(0.0); m.emi = c * (0.05 * (1.0 + ks * sK) * (1.0 - 0.8 * du)); if (uRun.w > 0.0) m.emi += runs(m.col, m.n, 1.0) * ks; m.col *= di; m.coat *= di; m.thin *= di; m.emi += c * vec3(1.0, 0.84, 0.66) * (du * sK * (0.03 + (0.20 * li.x + 0.35 * li.y) * smoothstep(0.02, 0.55, sT))); }`
    : `m.rough = mix(mix(0.46, 0.37, ck), mix(0.30, 0.40, go), wall); m.coat = mix(1.0, mix(0.34, 0.8, max(ck, 0.6 * (1.0 - cl))), 1.0 - wall) * mix(0.70, 0.55, go); m.thin = 0.10 + 0.25 * go; m.emi = c * (0.05 * go);`}` }));
  const bodyG = geoOf('body'), body = [mesh(bodyG, bodyMat(false)), mesh(bodyG, bodyMat(true))];
  yield;
  // ---- the tissue round it, and the ovary's back: the organ's own picture; the older scars drawn on it
  const PIC = { x0: -1.0, top: .610, ppu: 1920 / 2.02, w: 1920, h: MODELS.meta('organ').pic[1] }, OB = M.obox, OLD = M.old, NO = OLD.length, UP = [.02, .26, .20], mid = o => [o[0] + UP[0], o[1] + UP[1], o[2] + UP[2]];
  const bedMat = W => more(FX.solid(set, { uv: true, wrap: .5, thin: .5, coat: 1, defines: { FX_UV: 1 }, uniforms: Object.assign({ uPic: v(MODELS.tex('organ', 'face')), uOldP: v(MODELS.tex('mark', 'old')), uVe: v(MODELS.tex('mark', 'veins')) }, own), head: HEAD + 'varying vec2 vG;\n', move: MOVE(`vG = aP2.xy * ${f5(M.scale)};`), fhead: 'uniform sampler2D uPic, uOldP, uVe;' + SCAR + RUN,
    body: `
  vec3 t = texture2D(uPic, vUv).rgb; vec2 r = vec2(${f5(PIC.x0)} + vUv.x * ${f5(PIC.w / PIC.ppu)}, ${f5(PIC.top)} - vUv.y * ${f5(PIC.h / PIC.ppu)}) * 1.7, uo = vec2((r.x - ${f5(OB.x)}) / ${f5(OB.w)}, (${f5(OB.y)} - r.y) / ${f5(OB.h)}); vec3 o = texture2D(uOldP, uo).rgb;
  float skn = smoothstep(0.38, 0.46, vM.x) * smoothstep(0.62, 0.54, vM.x), flu = smoothstep(0.345, 0.315, vCol.a) * smoothstep(0.7, 0.75, vM.x), dee = clamp((0.32 - vCol.a) / 0.22, 0.0, 1.0), tis = smoothstep(0.83, 0.85, vM.x) * (1.0 - flu), age = clamp((vM.z - 0.12) / 0.86, 0.0, 1.0), tn, k = scarK(o.b, t.b, age, tn) * tis, pk = mix(0.30, 1.0, smoothstep(0.5, 0.8, vM.x)), ves = tis * smoothstep(0.33, 0.20, t.b) * (1.0 - smoothstep(0.0, 0.2, k));
  m.col *= mix(t.b < 0.5 ? mix(vec3(0.50, 0.17, 0.17), vec3(1.0), t.b * 2.0) : mix(vec3(1.0), vec3(1.24, 1.32, 1.38), t.b * 2.0 - 1.0), vec3(1.0), 0.6 * skn);
  // round the wound and the growing body it is full of blood; round the scar it closes in, paler
  float bl = vM.w${W ? ' * (1.0 - smoothstep(0.1, 0.9, uSt.y))' : ''}; m.col = mix(m.col, m.col * vec3(0.92, 0.50, 0.42), 0.55 * bl * tis);
  { vec2 uv = ${win(M.win.veins, 'vG')}, eg = min(uv, 1.0 - uv); float ve = texture2D(uVe, uv).r * smoothstep(0.0, 0.06, min(eg.x, eg.y)) * tis, d = length(vG - vec2(${f5(M.at[0])}, ${f5(M.at[1])})), se = smoothstep(0.0, 0.25, uSt.x * 1.3 - 0.5 * max(d - 0.65, 0.0))${W ? ' * (1.0 - smoothstep(0.15, 0.85, uSt.y))' : ''}; m.col = mix(m.col, vec3(0.42, 0.060, 0.048), ve * (0.12 + 0.70 * se)); }
  { ${W ? '' : `float wo = vM.y * (1.0 - smoothstep(0.25, 0.95, uSt.x)), wi = smoothstep(0.38, 0.72, wo + 0.35 * (t.b - 0.5)); m.col = mix(m.col, vec3(0.50, 0.115, 0.075), 0.85 * smoothstep(0.02, 0.40, wo)); m.col = mix(m.col, mix(vec3(0.075, 0.007, 0.007), vec3(0.30, 0.030, 0.022), smoothstep(0.35, 0.7, t.b)), wi); m.rough = mix(m.rough, 0.24, wi);`} float he = vM.y * vM.y${W ? ' * (1.0 - 0.6 * uSt.y)' : ' * smoothstep(0.3, 1.0, uSt.x)'}; m.col = mix(m.col, ${W ? 'mix(vec3(0.72, 0.40, 0.32), vec3(0.80, 0.64, 0.53), uSt.y)' : 'vec3(0.72, 0.40, 0.32)'}, 0.14 * he); }
  ${W ? 'vec2 li = lits(vM.z); float on = li.x, du = smoothstep(0.0, 0.16, uDi);' : ''}
  // (till the light finds it, it is hardly more than a paler place)
  vec3 oc = scarC(tn, age, m.col); ${W ? 'oc *= mix(vec3(1.0), vec3(0.80, 0.70, 0.62), on * du);' : ''} m.col = mix(m.col, oc, k * ${W ? 'mix(0.42, 1.0, on)' : '0.42'});
  // the tissue is drawn in round the scar: fine folds run towards it
  ${W ? `vec2 q0 = vR.xy - vec2(${f5(M.mid[0])}, ${f5(M.mid[1])}), q1 = q0 / vec2(1.25, 0.9); float qa = atan(q1.y, q1.x), qr = length(q1), pu = uSt.y * uSt.y * smoothstep(0.62, 0.20, qr) * tis * (1.0 - k), ph1 = 17.0 * qa + 2.2 * sin(3.0 * qa + 9.0 * qr) + 1.5 * sin(7.0 * qr), ph2 = 31.0 * qa + 2.0 * sin(5.0 * qa - 14.0 * qr); m.col *= 1.0 + pu * (0.06 * sin(ph1) + 0.04 * sin(ph2));` : ''}
  vec2 g2 = (t.rg - 0.498) * (2.0 * pk * (1.0 - 0.85 * k) * (1.0 - 0.6 * flu)) + (o.rg - 0.498) * (k * ${W ? '(1.5 + 0.3 * on)) + vec2(-q0.y, q0.x) / max(qr, 0.05) * (pu * (0.11 * cos(ph1) + 0.08 * cos(ph2)))' : '1.5)'}; ${BUMP}
  m.rough += (0.5 - t.b) * 0.22 * (1.0 - ves) - 0.12 * ves - 0.06 * k; m.coat *= max(smoothstep(0.36, 0.62, t.b), ves) * 0.7 * (1.0 - flu) * smoothstep(0.15, 0.62, dot(m.n, V)); m.thin = 0.05 + 0.40 * k; m.coat *= 1.0 - 0.85 * skn;
  { float f = dot(m.n, V); m.rough = mix(1.0, m.rough, smoothstep(0.12, 0.55, f)); m.n = normalize(m.n + V * max(0.0, 0.34 - f)); }   // (at the rim, turned away, no glint: it would break up along the triangles)
  // a follicle's fluid: straw, warmer the deeper; one still skin over it, bent up at its edge, carries the light (sets/organ.js)
  if (flu > 0.0) { m.col *= mix(vec3(1.0), exp(vec3(0.02, -0.30, -0.74) * dee), flu); m.rough = mix(m.rough, 0.95, flu); vec3 pn = normalize(vec3(-vN.xy * 0.55, 1.0)); float e = 1.0 - clamp(dot(pn, V), 0.0, 1.0), e2 = e * e; m.emi += textureLod(uEnv, 2.0 * dot(pn, V) * pn - V, 0.6).rgb * (flu * (0.045 + 0.9 * e2 * e2 * e) * (1.0 - uDi * 0.6)); }
  // the skin round the back: smoother, blood under it, never gray on its shaded side
  float sk = skn; m.emi += m.col * vec3(0.15, 0.080, 0.058) * sk; m.col = mix(m.col, m.col * vec3(1.08, 0.88, 0.80), sk);
  ${W ? `float lit = k * on * mix(0.25, 1.0, smoothstep(0.02, 0.50, tn)), dim = 1.0 - du * 0.74 * (1.0 - 0.80 * lit); if (uRun.w > 0.0) m.emi += runs(m.col, m.n, 1.0); vec3 c0 = m.col; m.col *= dim; m.coat *= dim * dim; m.thin *= dim; m.emi += c0 * vec3(1.0, 0.84, 0.66) * (lit * du * (0.05 + (0.15 * li.x + 0.35 * li.y) * smoothstep(0.02, 0.55, tn)));` : ''}` }));
  const bedG = geoOf('bed'), bed = [mesh(bedG, bedMat(false)), mesh(bedG, bedMat(true))];
  const c4 = [M.at[0], M.at[1], M.z];
  yield;
  // ---- threads of fibrin over the clot, while it is fresh
  const fibs = (() => { const F = A('fib'), C = [], w = 1 + 21; for (let i = 0; i < M.fib; i++) { const pts = []; for (let k = 0; k < 7; k++) pts.push([F[w * i + 1 + 3 * k], F[w * i + 2 + 3 * k], F[w * i + 3 + 3 * k]]); C.push({ pts, w: [F[w * i], F[w * i] * .7], col: i % 3 ? '#e2c3a4' : '#c98f73', light: .30 + .5 * (i * 7 % 10) / 10 }); } const g = FX.threads(set, C, { light: .42, minPx: .45, maxPx: 5, order: 40, uniforms: own, head: 'uniform vec4 uSt;\n', move: 'light *= 1.0 - smoothstep(0.03, 0.30, uSt.x);' }); g.frustumCulled = false; set.group.add(g); return g; })();
  yield;
  // ---- the light itself: a small bright point and a short tail of what it has just passed. Its way runs through the scars, one after another; at the end it lifts off
  // the last and goes out to where the first slide's lamp is lit (LAMP; sets/people.js: the same size and color)
  // (LAMP: where the first slide stands and waits, agreed with sets/people.js; once the parts are joined these numbers are OVARY3D_DATA.place.lamp, sets/data.js)
  const TAIL = 20, LAMP = [-.10, -.16, 1.0], WAY = [[c4[0], c4[1], c4[2] + .01, .2, 0], ...OLD], run = ORGAN.of(set, TAIL), { spline, lin } = ORGAN;
  // where it is at s of its way (a smooth curve through the scars, a little higher between two than over one)
  const wayAt = (s, o) => { let i = 0; while (i < NO - 1 && s > WAY[i + 1][4]) i++; const q = k => WAY[clamp(k, 0, NO)], u = clamp((s - q(i)[4]) / (q(i + 1)[4] - q(i)[4]), 0, 1); for (let k = 0; k < 3; k++) o[k] = spline(q(i - 1)[k], q(i)[k], q(i + 1)[k], q(i + 2)[k], u); o[2] += .085 + .05 * Math.sin(Math.PI * u); return o; };
  // (the diary's own ramp is eased: undone, so the light goes at one speed from first to last)
  const goOf = u => (lin(u) - .06) / .88, W0 = [0, 0, 0], W1 = [0, 0, 0];
  const lightAt = (d, r, o) => { const g = goOf(d); wayAt(clamp(g, 0, 1), o); if (r > 0) { const e = st(0, 1, r), a = 1 - e; o[0] = lerp(o[0], LAMP[0], e); o[1] = lerp(o[1], LAMP[1], e) + .42 * Math.sin(Math.PI * e) * a; o[2] = lerp(o[2], LAMP[2], st(0, .9, r)) + .5 * Math.sin(Math.PI * e) * a; } return o; };
  const runTo = (d, r, hand) => { const g = goOf(d), k = st(-.06, 0, g); run.visible = own.uRun.value.w > 0; if (!run.visible) return; for (let i = 0; i < TAIL; i++) { const b = i / TAIL, back = i * .0034; if (r > 0) lightAt(1, Math.max(0, r - .009 * i), W1); else wayAt(clamp(g - back, 0, 1), W1); const on = i ? (r > 0 || g - back > 0 ? .26 * (1 - b) ** 1.4 : 0) : 1; run.at.iPos.set([W1[0], W1[1], W1[2], .115 * (i ? .62 - .42 * b : 1)], 4 * i); run.at.iCol[4 * i + 3] = Math.round(255 * .62 * k * on * (i && r > 0 ? 1 - st(.75, 1, r) : 1) * hand); } run.sent(); };
  const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  const mood0 = { top: '#1a1010', low: '#0a0707', pool: '#46292a', size: 1, up: .05 };
  const NIGHT = { top: '#0a090f', low: '#06060a', pool: '#1a1822', size: .95, up: .1 }, steps = to => Array.from({ length: 25 }, (_, i) => { const t = i / 24; return i ? { top: mixHex(mood0.top, to.top, t), low: mixHex(mood0.low, to.low, t), pool: mixHex(mood0.pool, to.pool, t), size: lerp(1, to.size, t), up: lerp(.05, to.up, t) } : mood0; }), NIGHTS = steps(NIGHT);
  // In a headset the camera's way over the cut would drag the whole ovary past you. While it is read it hardly moves instead: where it stands goes against the way of the view, as
  // the story's own camera has it at that second, a little to the right and a little smaller, clear of the panel; the light does the going.
  const XRM = { at: [.34, -.09, -1.70], most: .88 }, viewX = (t, x) => (typeof APP !== 'undefined' && APP.mode === 'story' && typeof storyCam === 'function' ? storyCam(t)[3] : x);
  const stand = (w, y, r, t) => { const q = st(0, .35, y), k = r > 0 ? 1 - st(.05, 1, r) : 1, R = lerp(lerp(.645, .80, w), .75, q), tx = w > 0 ? viewX(t, .93) : .99; XRM.most = lerp(.88, lerp(.88, .77, q), k); XRM.at[0] = lerp(.34, lerp(.20 * w, .42, q) + (tx - .09) * R, k); };
  return Object.assign(set, {
    mood: mood0,
    params: { mark_gold: 0, mark_white: 0, mark_diary: 0, mark_rise: 0 },
    update(P, t) {
      const g = clamp(P.mark_gold, 0, 1), w = clamp(P.mark_white, 0, 1), s = w > 0 ? 2 * w : 2 * g, o0 = w > 0 ? 2 : 0, k = Math.min(1, Math.floor(s)), u = s - k, W = uW.value;
      // a smooth way through the states, three for the growing and three for the shrinking (Catmull-Rom, run on straight past the two ends)
      W.fill(0); const a = u * u * u, b = u * u, w0 = .5 * (-a + 2 * b - u), w1 = .5 * (3 * a - 5 * b + 2), w2 = .5 * (-3 * a + 4 * b + u), w3 = .5 * (a - b);
      if (k) W[o0] += w0; else { W[o0] += 2 * w0; W[o0 + 1] -= w0; } W[o0 + k] += w1; W[o0 + k + 1] += w2; if (k) { W[o0 + 2] += 2 * w3; W[o0 + 1] -= w3; } else W[o0 + 2] += w3;
      uSt.value.set(g, w, 0, t); { const W = w > 0 || P.mark_diary > 0; body[0].visible = bed[0].visible = !W; body[1].visible = bed[1].visible = W; }
      { const d = clamp(P.mark_diary, 0, 1), r = clamp(P.mark_rise, 0, 1), hand = 1 - clamp(P.mark_rise - 1, 0, 1), k = goOf(d); stand(w, d, r, t); uDi.value = d; fibs.visible = g < .3; own.uGo.value = d > 0 ? k : -1; lightAt(d, r, W0); own.uRun.value.set(W0[0], W0[1], W0[2], d > 0 ? st(-.06, 0, k) * hand : 0); runTo(d, r, hand); }
      set.mood = NIGHTS[Math.round(24 * st(0, .3, P.mark_diary))];
      const y = st(0, .3, P.mark_diary); fx.gain(1 - .14 * y, 1 - .30 * y, 1, 1);
    },
    anchors: { body: [c4[0], c4[1] + .30, c4[2] + .1], scar: [c4[0], c4[1] + .12, c4[2] + .05], clot: [c4[0], c4[1], c4[2] - .1], old: mid(OLD[0]), old2: mid(OLD[1]), center: [c4[0] + UP[0], c4[1] + UP[1], c4[2] + UP[2] - .08] },
    labels: [],
    cam: { default: [-4, 5, 4.9, 0, 0, 0], all: [-4, 5, 6.5, 0, 0, 0], near: [10, 10, 3.5, c4[0] - .05, c4[1], c4[2]], scar: [-6, 8, 1.90, c4[0] - .12, c4[1] + .02, c4[2]], diary: [-4, 5, 4.9, 0, 0, 0], read: [-8, 5, 3.0, .46, -.10, c4[2]], reads: [3, 5, 3.0, .32, -.12, c4[2]] },
    controls: [], xr: XRM,
    explore: () => ({ mark_gold: 1, mark_white: 0, mark_diary: 0, mark_rise: 0 }),
    api: () => ({ old: i => mid(OLD[((i % NO) + NO) % NO]), n: NO, lamp: () => LAMP.slice() }),
  });
});
SETS.mark.prep = ms => { const a = MODELS.prep('mark organ', ms); return a; };
