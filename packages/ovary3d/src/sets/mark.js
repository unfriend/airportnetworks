// What stays behind: the place in the ovary where the egg left, cut open (the organ set's own cut half, 1.7 times as large: 1 unit = 11.8 mm). One piece of tissue
// that goes through five states worked out beforehand (models/mark.mjs, mark-grow.mjs): every point has its place, its slope and its shade in each, and the shader
// takes the points along a smooth way through them. The body and the tissue round it are one net: when the one shrinks the other closes in.
//   mark_gold   0 the wall fallen into folds round a dark clot, the little torn mouth .. 1 the golden corpus luteum
//   mark_white  0 .. 1  it shrinks to a third and pales to the glassy white scar
//   mark_diary  0 .. 1  the older scars in the tissue round it come into light, one after another, the nearest first
//   mark_last   0 .. 1  all but the one white scar gone into the dark, the light behind it: the story's last picture
SETS.mark = function (K) {
  const { THREE, clamp, lerp } = K, A = n => MODELS.arr('mark', n), M = MODELS.meta('mark'), set = K.newSet('mark'), fx = FX.of(set), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, v = x => ({ value: x }), V4 = a => new THREE.Vector4(...a), f5 = x => (+x).toFixed(5), v4 = a => `vec4(${a.map(f5).join(', ')})`;
  // ---- the points (thirteen attributes and no more: the page's own three are counted too): every state's places (three numbers), slopes and shade (two each), kept in the file as small steps
  const n = M.n, S = M.states, geoOf = (() => {
    const pos = A('pos'), nr = A('nr'), sh = A('sh'), col = A('col'), sta = A('sta'), uv = A('uv'), G = new THREE.BufferGeometry(), last = new Int32Array(3 * n), ln = new Int8Array(2 * n), ls = new Uint8Array(2 * n);
    for (let s = 0; s < S; s++) { const P = new Int16Array(4 * n); for (let q = 0; q < 3; q++) { let run = 0, o = (3 * s + q) * n; for (let i = 0; i < n; i++) { run = (run + pos[o + i]) << 16 >> 16; last[3 * i + q] = (last[3 * i + q] + run) << 16 >> 16; P[4 * i + q] = last[3 * i + q]; } } for (let q = 0; q < 2; q++) { const o = (2 * s + q) * n; for (let i = 0; i < n; i++) ls[2 * i + q] += sh[o + i]; } for (let i = 0; i < n; i++) P[4 * i + 3] = 256 * ls[2 * i] + ls[2 * i + 1] - 32768; G.setAttribute('aP' + s, new THREE.BufferAttribute(P, 4, true)); if (!s) G.setAttribute('position', G.attributes.aP0); }
    for (let s = 0; s < S; s += 2) { const N = new Int8Array(4 * n); for (let e = 0; e < 2; e++) for (let q = 0; q < 2; q++) { const o = (2 * (s + e) + q) * n, k = 2 * e + q; for (let i = 0; i < n; i++) { ln[2 * i + q] += nr[o + i]; N[4 * i + k] = ln[2 * i + q]; } } G.setAttribute('aO' + s / 2, new THREE.BufferAttribute(N, 4, true)); }
    const four = a => { const o = new Uint8Array(4 * n); for (let q = 0; q < 4; q++) for (let i = 0; i < n; i++) o[4 * i + q] = a[q * n + i]; return new THREE.BufferAttribute(o, 4, true); }; G.setAttribute('aC', four(col)); G.setAttribute('aM', four(sta));
    const U = new Uint16Array(2 * n); for (let q = 0; q < 2; q++) { let run = 0; for (let i = 0; i < n; i++) { run = (run + uv[q * n + i]) & 65535; U[2 * i + q] = run; } } G.setAttribute('aUv', new THREE.BufferAttribute(U, 2, true));
    return name => { const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); const d = A(name), ix = new Uint16Array(d.length); let p = 0; for (let i = 0; i < d.length; i++) { p = (p + d[i]) & 65535; ix[i] = p; } g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4); return g; };
  })();
  const uW = v(new Float32Array(6)), uSt = v(new THREE.Vector4()), uDi = v(0), uLa = v(0), own = { uW, uSt, uDi, uLa };
  const ATT = `attribute vec4 ${Array.from({ length: S }, (_, i) => 'aP' + i).join(', ')}, aO0, aO1, aO2, aC, aM; uniform float uW[6];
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
  // ---- the body
  const [SW, SH] = M.size, at = (b, u) => `(vec2(${f5((b[0] + 1) / SW)}, ${f5((b[1] + 1) / SH)}) + clamp(${u}, 0.0, 1.0) * vec2(${f5((b[2] - 2) / SW)}, ${f5((b[3] - 2) / SH)}))`, win = (w, p) => `vec2((${p}.x - ${f5(w[0])}) / ${f5(w[2])}, (${f5(w[1])} - ${p}.y) / ${f5(w[3])})`;
  const bodyMat = () => more(FX.solid(set, { uv: true, wrap: .55, thin: .6, coat: 1, grain: { tile: 4, scale: 9, bump: .30, col: .10, rough: .2 }, defines: { FX_UV: 1 }, uniforms: Object.assign({ uPic: v(MODELS.tex('mark', 'body')), uVe: v(MODELS.tex('mark', 'veins')) }, own),
    head: HEAD + 'varying vec3 vG; uniform float uLa;\n', move: MOVE(`vG = vec3(aP2.xy * ${f5(M.scale)}, abs(p.z - ${f5(M.z)}) * 2.0);`), last: 'vL = vec3(vG.xy, 0.0); vGx.x = 2.0; vGA = vec3(-uGrainK.y, 0.0, 0.0); vGB = vec3(0.0, -uGrainK.y, 0.0);', fhead: 'uniform sampler2D uPic, uVe;',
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
  vec3 white = mix(vec3(0.53, 0.405, 0.325), vec3(0.93, 0.85, 0.735), smoothstep(0.36, 0.86, ts.b)); white = mix(white, vec3(0.70, 0.50, 0.38), 0.62 * smoothstep(0.80, 1.0, wt));
  vec3 c = mix(red, half1, smoothstep(0.0, 0.5, go)); c = mix(c, gold, smoothstep(0.35, 1.0, go)); c = mix(c, buff, kb); c = mix(c, white, ks);
  // the septa and their vessels: they grow in from outside as the wall thickens; in the end white
  float front = 1.08 - 1.25 * uSt.x, seen = smoothstep(front - 0.10, front + 0.06, wt) * smoothstep(0.02, 0.25, uSt.x), gone = 1.0 - smoothstep(0.15, 0.75, uSt.y);
  c = mix(c, mix(vec3(0.62, 0.36, 0.25), vec3(0.88, 0.80, 0.70), kb), ve.g * (0.75 + 0.25 * kb) * go * (1.0 - ks)); c = mix(c, vec3(0.40, 0.030, 0.022), ve.r * 0.85 * seen * gone);
  // the middle: a dark clot with a felt of fibrin; then gray, soft, with a little old blood
  vec3 clot = mix(vec3(0.050, 0.006, 0.007), vec3(0.26, 0.028, 0.022), smoothstep(0.25, 0.62, tc.b)); clot = mix(clot, vec3(0.62, 0.42, 0.31), 0.75 * smoothstep(0.62, 0.86, tc.b)); clot = mix(vec3(0.40, 0.075, 0.055) * (0.6 + 0.8 * tc.b), clot, smoothstep(0.1, 0.6, cl));
  vec3 jel = mix(vec3(0.36, 0.215, 0.165), vec3(0.66, 0.50, 0.41), smoothstep(-0.25, 0.35, tone)); jel = mix(jel, vec3(0.70, 0.56, 0.42), kb); jel = mix(jel, vec3(0.60, 0.47, 0.375), ks);
  float ck = smoothstep(0.30, 0.95, uSt.x + 0.25 * (0.5 - cl)); vec3 mid = mix(clot, jel, ck); c = mix(mid, c, wall);
  c = mix(c, mix(vec3(0.17, 0.014, 0.012), vec3(0.36, 0.17, 0.08), kb), ve.b * 0.85 * go * (1.0 - ks)); { float wo = vM.z * wall * (1.0 - smoothstep(0.25, 0.95, uSt.x)); c = mix(c, vec3(0.42, 0.075, 0.050), 0.8 * smoothstep(0.02, 0.40, wo)); c = mix(c, mix(vec3(0.075, 0.007, 0.007), vec3(0.28, 0.028, 0.020), smoothstep(0.3, 0.7, tc.b)), smoothstep(0.38, 0.72, wo)); }
  m.col = c; vec2 sl = (tg.rg - 0.498) * (0.35 + 0.65 * go) * (1.0 - ks); sl = mix(sl + (ts.rg - 0.498) * ks, mix(tc.rg - 0.498, sl, ck), 1.0 - wall); vec2 g2 = sl * 1.9; ${BUMP}
  m.rough = mix(mix(0.30, 0.46, go), 0.40, ks); m.rough = mix(0.37, m.rough, wall); m.coat = mix(1.0, mix(0.55, 1.0, max(ck, 1.0 - cl)), 1.0 - wall) * mix(0.70, 0.40, go * (1.0 - ks)) * mix(1.0, 1.7, ks) * (1.0 - 0.78 * uLa); m.rough = mix(m.rough, 0.55, uLa); m.thin = 0.10 + 0.25 * go;
  m.emi = c * (0.05 * go + 0.05 * ks);
  // the last picture: the light comes from behind, up on the left, as the first egg's did: through the thin places, round the edge; a cool one on the other side
  if (uLa > 0.0) { vec3 B = normalize(vec3(-0.46, 0.52, -0.72)), N2 = normalize(mix(m.n, normalize(vN), 0.75)); vec2 o = (vP.xy - vec2(${f5(M.mid[0])}, ${f5(M.mid[1])})) / 0.28; float e = 1.0 - clamp(dot(N2, V), 0.0, 1.0), sd = clamp(0.5 + 0.5 * dot(o, vec2(-0.67, 0.74)), 0.0, 1.0), tr = exp(-max(vG.z, 0.10) * 4.6) * mix(0.35, 1.0, smoothstep(0.0, 0.30, wt)) * (0.8 + 0.9 * (ts.b - 0.62));
    vec3 w = vec3(1.0, 0.80, 0.55), k = mix(c, vec3(0.97, 0.92, 0.88), 0.68) * mix(vec3(1.0, 0.84, 0.76), w, sd) * (tr * (0.32 + 4.0 * sd * sd * sd) + 0.09 + 0.36 * sd * sd) + smoothstep(0.12, 0.45, wt) * w * (pow(e, 2.0) * smoothstep(-0.25, 0.75, dot(N2, B)) * 3.2) + smoothstep(0.12, 0.45, wt) * vec3(0.40, 0.50, 0.85) * (pow(e, 3.0) * smoothstep(0.0, 0.8, dot(N2, normalize(vec3(0.80, -0.25, -0.5)))) * 0.60); m.emi = mix(m.emi, k, uLa); }` }));
  const bodyG = geoOf('body'), backG = geoOf('back'), bM = bodyMat(), body = mesh(bodyG, bM), back = mesh(backG, bM);
  // ---- the tissue round it, and the ovary's back: the organ's own picture; the older scars drawn on it
  const PIC = { x0: -1.0, top: .610, ppu: 1920 / 2.02, w: 1920, h: 1744 }, OB = M.obox, OLD = M.old, NO = OLD.length, mid = o => [o[0] + .072, o[1] - .042, o[2]], KIND = [[.90, .85, .77], [.82, .70, .55], [.70, .56, .44], [.76, .64, .51], [.72, .58, .40]];
  const uOl = v(OLD.map((o, i) => V4([...KIND[o[5]].map(q => q * lerp(.66, .36, (i + .5) / NO)), o[5] === 2 ? .55 : o[5] === 3 ? 2 : 1])));
  const bed = mesh(geoOf('bed'), more(FX.solid(set, { uv: true, wrap: .5, thin: .5, coat: 1, defines: { FX_UV: 1 }, uniforms: Object.assign({ uPic: v(MODELS.tex('organ', 'face')), uOldP: v(MODELS.tex('mark', 'old')), uVe: v(MODELS.tex('mark', 'veins')), uOl }, own), head: HEAD + 'varying vec2 vG;\n', move: MOVE(`vG = aP2.xy * ${f5(M.scale)};`), last: 'vOn *= 1.0 - uSt.z;', fhead: `uniform sampler2D uPic, uOldP, uVe; uniform vec4 uOl[${NO}];`,
    body: `
  vec3 t = texture2D(uPic, vUv).rgb; vec2 r = vec2(${f5(PIC.x0)} + vUv.x * ${f5(PIC.w / PIC.ppu)}, ${f5(PIC.top)} - vUv.y * ${f5(PIC.h / PIC.ppu)}) * 1.7, uo = vec2((r.x - ${f5(OB.x)}) / ${f5(OB.w)}, (${f5(OB.y)} - r.y) / ${f5(OB.h)}); vec3 o = texture2D(uOldP, uo).rgb;
  float tis = smoothstep(0.85, 1.0, vM.x), k = smoothstep(0.05, 0.60, o.b) * tis, tn = clamp((o.b - 0.35) / 0.65, 0.0, 1.0), pk = mix(0.30, 1.0, smoothstep(0.5, 0.8, vM.x));
  float skn = smoothstep(0.38, 0.46, vM.x) * smoothstep(0.62, 0.54, vM.x); m.col *= mix(t.b < 0.5 ? mix(vec3(0.56, 0.24, 0.20), vec3(1.0), t.b * 2.0) : mix(vec3(1.0), vec3(1.22, 1.26, 1.30), t.b * 2.0 - 1.0), vec3(1.0), 0.6 * skn);
  // round the wound and the growing body it is full of blood; round the scar it closes in, paler
  float near = vM.w, bl = near * (1.0 - smoothstep(0.1, 0.9, uSt.y)); m.col = mix(m.col, m.col * vec3(0.92, 0.50, 0.42), 0.55 * bl * tis);
  { vec2 uv = ${win(M.win.veins, 'vG')}, eg = min(uv, 1.0 - uv); float ve = texture2D(uVe, uv).r * smoothstep(0.0, 0.06, min(eg.x, eg.y)) * tis, d = length(vG - vec2(${f5(M.at[0])}, ${f5(M.at[1])})), se = smoothstep(0.0, 0.25, uSt.x * 1.3 - 0.5 * max(d - 0.65, 0.0)) * (1.0 - smoothstep(0.15, 0.85, uSt.y)); m.col = mix(m.col, vec3(0.42, 0.060, 0.048), ve * (0.12 + 0.70 * se)); }
  { float wo = vM.y * (1.0 - smoothstep(0.25, 0.95, uSt.x)), wi = smoothstep(0.38, 0.72, wo + 0.35 * (t.b - 0.5)); m.col = mix(m.col, vec3(0.50, 0.115, 0.075), 0.85 * smoothstep(0.02, 0.40, wo)); m.col = mix(m.col, mix(vec3(0.075, 0.007, 0.007), vec3(0.30, 0.030, 0.022), smoothstep(0.35, 0.7, t.b)), wi); m.rough = mix(m.rough, 0.24, wi); float he = vM.y * vM.y * smoothstep(0.3, 1.0, uSt.x) * (1.0 - 0.6 * uSt.y); m.col = mix(m.col, mix(vec3(0.72, 0.40, 0.32), vec3(0.80, 0.64, 0.53), uSt.y), 0.6 * he); }
  int id = int(clamp(vM.z * ${NO}.0, 0.0, ${NO - 1}.0)); vec4 ol = uOl[id]; float ph = (float(id) + 0.5) / ${NO}.0, on = smoothstep(ph * 0.80, ph * 0.80 + 0.20, uDi);
  // (a crease and an edge take the tissue's own color, so it lies in the tissue; the oldest blood leaves brown)
  vec3 od = mix(m.col * vec3(0.92, 0.88, 0.86), ol.rgb, 0.16); if (ol.a > 1.5) od = mix(od, vec3(0.23, 0.115, 0.055), 0.65); vec3 oc = mix(od, ol.rgb * (0.70 + 0.45 * tn), smoothstep(0.10, 0.70, tn)); float rimd = 4.0 * k * (1.0 - k); k *= min(ol.a, 1.0); m.col *= 1.0 - 0.22 * rimd * (0.4 + 0.6 * on); m.col = mix(m.col, mix(mix(m.col, oc, 0.45), oc, on), k);
  // the tissue is drawn in round the scar: fine folds run towards it
  vec2 q0 = vR.xy - vec2(${f5(M.mid[0])}, ${f5(M.mid[1])}), q1 = q0 / vec2(1.25, 0.9); float qa = atan(q1.y, q1.x), qr = length(q1), pu = uSt.y * uSt.y * (1.0 - uSt.z) * smoothstep(0.62, 0.20, qr) * tis * (1.0 - k), ph1 = 17.0 * qa + 2.2 * sin(3.0 * qa + 9.0 * qr) + 1.5 * sin(7.0 * qr), ph2 = 31.0 * qa + 2.0 * sin(5.0 * qa - 14.0 * qr);
  m.col *= 1.0 + pu * (0.10 * sin(ph1) + 0.06 * sin(ph2));
  vec2 g2 = (t.rg - 0.498) * (2.0 * pk * (1.0 - k)) + (o.rg - 0.498) * (2.0 * k) + vec2(-q0.y, q0.x) / max(qr, 0.05) * (pu * (0.20 * cos(ph1) + 0.13 * cos(ph2))); ${BUMP}
  m.rough += (0.5 - t.b) * 0.25 - 0.08 * k; m.coat *= smoothstep(0.38, 0.62, t.b) * 0.7 * smoothstep(0.02, 0.30, dot(m.n, V)); m.thin = 0.05;
  // the skin round the back: smoother, blood under it, never gray on its shaded side
  float sk = skn; m.emi += m.col * vec3(0.15, 0.080, 0.058) * sk; m.col = mix(m.col, m.col * vec3(1.08, 0.88, 0.80), sk);
  float lit = k * on * smoothstep(0.02, 0.50, tn), dim = 1.0 - uDi * 0.74 * (1.0 - lit); m.col *= dim; m.coat *= dim; m.emi += m.col * (lit * 0.12);` })));
  // ---- threads of fibrin over the clot, while it is fresh
  const fibs = (() => { const F = A('fib'), C = [], w = 1 + 21; for (let i = 0; i < M.fib; i++) { const pts = []; for (let k = 0; k < 7; k++) pts.push([F[w * i + 1 + 3 * k], F[w * i + 2 + 3 * k], F[w * i + 3 + 3 * k]]); C.push({ pts, w: [F[w * i], F[w * i] * .7], col: i % 3 ? '#e2c3a4' : '#c98f73', light: .30 + .5 * (i * 7 % 10) / 10 }); } const g = FX.threads(set, C, { light: .42, minPx: .45, maxPx: 5, order: 40, uniforms: own, head: 'uniform vec4 uSt;\n', move: 'light *= 1.0 - smoothstep(0.03, 0.30, uSt.x);' }); g.frustumCulled = false; set.group.add(g); return g; })();
  // ---- the last picture's air: a warm light behind it, a cool one round that
  const air = FX.glow(set, 2, { light: 1, fall: 3.6, order: 20 }), AIR = [[-.24, .28, -.7, 1.3, 255, 200, 142, 11], [.04, -.04, -.8, 1.35, 118, 140, 220, 6]]; AIR.forEach((a, i) => { air.at.iPos.set([M.mid[0] + a[0], M.mid[1] + a[1], M.mid[2] + a[2], a[3]], 4 * i); air.at.iCol.set(a.slice(4), 4 * i); }); set.group.add(air); air.sent();
  const DARK = { top: '#080a12', low: '#060506', pool: '#10131f', size: .9, up: .2 }, mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  const mood0 = { top: '#1a1010', low: '#0a0707', pool: '#46292a', size: 1, up: .05 };
  const NIGHT = { top: '#0a090f', low: '#06060a', pool: '#1a1822', size: .95, up: .1 }, steps = to => Array.from({ length: 25 }, (_, i) => { const t = i / 24; return i ? { top: mixHex(mood0.top, to.top, t), low: mixHex(mood0.low, to.low, t), pool: mixHex(mood0.pool, to.pool, t), size: lerp(1, to.size, t), up: lerp(.05, to.up, t) } : mood0; }), MOODS = steps(DARK), NIGHTS = steps(NIGHT);
  const c4 = [M.at[0], M.at[1], M.z];
  return Object.assign(set, {
    mood: mood0,
    params: { mark_gold: 0, mark_white: 0, mark_diary: 0, mark_last: 0 },
    update(P, t) {
      const g = clamp(P.mark_gold, 0, 1), w = clamp(P.mark_white, 0, 1), l = clamp(P.mark_last, 0, 1), s = w > 0 ? 2 * w : 2 * g, o0 = w > 0 ? 2 : 0, k = Math.min(1, Math.floor(s)), u = s - k, W = uW.value;
      // a smooth way through the states, three for the growing and three for the shrinking (Catmull-Rom, run on straight past the two ends)
      W.fill(0); const a = u * u * u, b = u * u, w0 = .5 * (-a + 2 * b - u), w1 = .5 * (3 * a - 5 * b + 2), w2 = .5 * (-3 * a + 4 * b + u), w3 = .5 * (a - b);
      if (k) W[o0] += w0; else { W[o0] += 2 * w0; W[o0 + 1] -= w0; } W[o0 + k] += w1; W[o0 + k + 1] += w2; if (k) { W[o0 + 2] += 2 * w3; W[o0 + 1] -= w3; } else W[o0 + 2] += w3;
      if (l > 0) { const e = st(0, 1, l); for (let i = 0; i < 5; i++) W[i] *= 1 - e; W[5] = e; }
      uSt.value.set(g, w, st(0, .62, l), t); uDi.value = clamp(P.mark_diary, 0, 1); uLa.value = st(.15, 1, l); bed.visible = l < .62; back.visible = l > 0; fibs.visible = g < .3 && l < .5;
      set.mood = l > 0 ? MOODS[Math.round(24 * st(0, 1, l))] : NIGHTS[Math.round(24 * st(0, 1, P.mark_diary))]; air.visible = l > .62; for (let i = 0; i < AIR.length; i++) air.at.iCol[4 * i + 3] = AIR[i][7] * st(.62, 1, l) * (1 + .06 * Math.sin(.8 * t + i)) * (1 - .55 * FX.u.uAR.value); air.sent();
      const o = st(.2, 1, l); const y = st(0, 1, P.mark_diary); const ar = FX.u.uAR.value; fx.gain(lerp(1 - .14 * y, .10 + .50 * ar, o), lerp(1 - .30 * y, .32 + .45 * ar, o), lerp(1, .55, o), 1);
      // it turns a little, to and fro, about its own middle
      const r = .30 * o * Math.sin(t * .11), m = M.mid; body.rotation.y = back.rotation.y = r; const cx = Math.cos(r), sx = Math.sin(r); body.position.set(m[0] - m[0] * cx - m[2] * sx, 0, m[2] + m[0] * sx - m[2] * cx); back.position.copy(body.position);
    },
    anchors: { body: [c4[0], c4[1] + .30, c4[2] + .1], scar: [c4[0], c4[1] + .12, c4[2] + .05], clot: [c4[0], c4[1], c4[2] - .1], old: mid(OLD[0]), old2: mid(OLD[1]), center: c4 },
    labels: [],
    cam: { default: [-4, 5, 4.9, 0, 0, 0], all: [-4, 5, 6.5, 0, 0, 0], near: [10, 10, 3.5, c4[0] - .05, c4[1], c4[2]], scar: [-6, 8, 2.4, c4[0] - .1, c4[1], c4[2]], diary: [-4, 5, 4.9, 0, 0, 0], last: [-6, 5, 3.0, ...M.mid] },
    controls: [], xr: { most: .85 },
    explore: () => ({ mark_gold: 1, mark_white: 0, mark_diary: 0, mark_last: 0 }),
    api: () => ({ old: i => mid(OLD[((i % NO) + NO) % NO]), n: NO }),
  });
};
SETS.mark.prep = ms => { const a = MODELS.prep('mark organ', ms); return a; };
