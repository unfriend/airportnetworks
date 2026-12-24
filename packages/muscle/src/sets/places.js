// The five places where it can break, each seen through a round window that grows out of its place in the arm on a cone of light: the nerve cell, its fibre in its wrapping, the gap, one engine of the muscle, the heart's cells.
// The arm stands still and so does the camera: the window that is spoken of is large and near, beside the arm; as the next one comes it goes to its place in two rows, where at the end all five hang together. It stands in the arm set's
// frame, beside that set, and never without it. The five small pictures: models/places.mjs, notes/places.md.
//
// PLACES.at(S): where every window is just now, worked out from the params alone. The arm set asks the same: its genes are the small lamps on the rims; the others of a place come out of its window and stand in rings round it (below: rows).
const PLACES = (() => {
  const s01 = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, st = (a, b, x) => s01((x - a) / (b - a)), mx = (a, b, k) => a + (b - a) * k;
  // R: a window's radius. HOME: where each hangs in the end, REST: how large there; FRONT, BIG: where it stands while it is spoken of, and how large; HELP: the same for one that fails (it comes forward in its place and the others make room);
  // MID: where the gap's one stands between the two arms; FLOWER: how large they are with their genes round them
  const R = 0.232, REST = 0.90, HOME = [[0.34, 0.84, 0.04], [0.83, 0.84, 0.06], [1.32, 0.84, 0.08], [0.585, 0.215, 0.10], [1.075, 0.215, 0.12]], FRONT = [[0.90, 0.42, 0.50], [1.02, 0.33, 0.50], [1.12, 0.20, 0.50], [1.02, 0.13, 0.50], [1.13, 0.13, 0.46]], BIG = [1.90, 1.66, 1.50, 1.48, 1.32], MID = [0, 0.45, 0.10], LAMPS = 14, FLOWER = 0.50, NEAR = 1.36;
  const O = HOME.map(() => ({ c: [0, 0, 0], k: 1, yaw: 0, pit: 0, on: 0, open: 0, beam: 0, dim: 0 })), spots = { site: null, arms: null }, OWN = [-0.10, 0.45, 0];
  function at(S) {
    const inn = S.places_in || 0, front = S.places_front || 0, fail = S.places_fail || 0, two = st(0.10, 0.85, S.places_two || 0), many = S.places_many || 0, lost = S.places_lost || 0, a3 = st(0, 0.24, fail) * (1 - st(1.0, 1.22, fail)), a1 = st(1.02, 1.26, fail) * (1 - st(0, 0.22, many)); let most = 0;
    for (let i = 0; i < 5; i++) {
      const o = O[i], h = HOME[i], g = FRONT[i], p = spots.site ? spots.site[i] : OWN, shut = i === 2 ? st(0.0, 0.45, lost) : st(0.02 * i, 0.46 + 0.02 * i, S.places_two || 0), e = s01(inn - i) * (1 - shut), b = 1 - e, f = front > 0 ? s01(1 - Math.abs(front - i - 1)) : 0; let k = mx(mx(REST, BIG[i], f), FLOWER, st(0, 0.45, many));
      for (let c = 0; c < 3; c++) o.c[c] = mx(h[c], g[c], f); if (f > most) most = f;
      for (let act = 3; act > 0; act -= 2) { const a = act === 3 ? a3 : a1; if (!(a > 0)) continue; if (i === act) { o.c[1] -= a * (i === 1 ? 0.11 : 0.01); o.c[0] -= a * (i === 3 ? 0.03 : 0); o.c[2] += 0.26 * a; k = mx(k, NEAR, a); } else { const x = h[0] - HOME[act][0], y = h[1] - HOME[act][1], l = Math.hypot(x, y); o.c[0] += 0.13 * a * x / l; o.c[1] += (y < -0.01 && act === 1 ? 0.10 : 0.05) * a * y / l; } }
      if (i === 2) { for (let c = 0; c < 3; c++) o.c[c] = mx(o.c[c], MID[c], two) + (c === 0 ? 0 : (c === 1 ? -0.04 : 0.42) * 4 * two * (1 - two)); k = mx(k, 1.30, two); }   // (past the arm, in front of it)
      // out of its place in the arm, in a bow towards us
      if (b > 0) for (let c = 0; c < 3; c++) { const q = p[c] + (c === 2 ? 0.06 : 0), m = 0.45 * q + 0.55 * o.c[c] + (c === 2 ? 0.16 : c === 1 ? 0.05 : 0); o.c[c] = b * b * q + 2 * b * e * m + e * e * o.c[c]; }
      o.k = k * mx(0.05, 1, e); o.open = e; o.on = st(0.01, 0.12, e); o.beam = Math.max(e * f, st(0, 0.2, e) * (1 - e), i === 3 ? a3 : i === 1 ? a1 : 0); o.dim = f; o.act = i === 3 ? a3 : i === 1 ? a1 : 0; o.name = Math.max(f, o.act); o.yaw = 0.85 * Math.atan2(0.05 - o.c[0], 3.4 - o.c[2]); o.pit = -0.7 * Math.atan2(0.30 - o.c[1], 3.4 - o.c[2]);
    }
    for (let i = 0; i < 5; i++) { const o = O[i]; o.dim = 1 - 0.42 * Math.max(0, most - o.dim) - 0.55 * Math.max(0, Math.max(a3, a1) - o.act); }   // (while one is spoken of the others hold back a little)
    return O;
  }
  // the genes of a place round its window, in rings, as evenly as they go and all of a size, so that one sees at once where there are many: for window i the ring's number, its radius (with the window at FLOWER) and the angle of its j-th gene past the lamps
  const DOT = 0.0268, rows = n => { let q = 1; const r = j => 0.158 + j * DOT, sum = q => { let a = 0; for (let j = 0; j < q; j++) a += r(j); return a; }; while (q < 9 && TAU_ * sum(q) / DOT < 0.97 * n) q++; const all = sum(q), out = []; let left = n; for (let j = 0; j < q; j++) { const m = j === q - 1 ? left : Math.min(left, Math.round(n * r(j) / all)); for (let i = 0; i < m; i++) out.push([j, r(j), TAU_ * (i + 0.5 * (j & 1)) / m]); left -= m; } return out; }, TAU_ = 6.283185307;
  // the lamps that go out: one gene of the engine's, one of the fibre's, and in the gap two, one for each of the two people: not the same gene, the same reason. How far out lamp j of window i is
  const OUT = [[], [2], [6, 0], [3], []];
  function out(S, i, j) {
    if (OUT[i].indexOf(j) < 0) return 0; const f = S.places_fail || 0, two = S.places_two || 0, x = i === 3 ? f / 0.55 : i === 1 ? (f - 1) / 0.55 : (two - 0.62 - (j ? 0.08 : 0)) / 0.28; if (x <= 0) return 0; if (x >= 1) return 1;
    return x < 0.75 ? (0.5 + 0.5 * Math.sin(38 * x * x + 4.7)) * x : st(0.75, 1, x) * 0.4 + 0.6;   // (it flickers, and is dark)
  }
  // the reason they share: of the gap's group the endotype with most genes known to be at work there
  let why = null; const reason = () => { if (why) return why; const M = MUSCLE_DATA, at_ = new Set(M.sites[2].genes); return (why = M.strands[M.sites[2].groups[0]].map(e => ({ name: e.name, genes: e.genes.filter(g => at_.has(g)) })).sort((a, b) => b.genes.length - a.genes.length)[0]); };
  return { at, out, reason, rows, spots, glow: null, R, LAMPS, OUT, HOME, MID, FLOWER, st, s01, mx };
})();

SETS.places = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('places'), M = MUSCLE_DATA, C = M.colours, fx = FX.of(set), G = MODELS.geo('places', 'scenes'), I = MODELS.meta('places'), { R, LAMPS, FLOWER, st, s01, mx } = PLACES, TAU = 6.283185307;
  const f3 = c => `vec3(${c.map(x => x.toFixed(4)).join(', ')})`, lin = c => FX.lin(c), sq = c => (Array.isArray(c) ? c : lin(c)).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), P = I.part, mats = n => ({ value: Array.from({ length: n }, () => new THREE.Matrix4()) }), vecs = n => ({ value: Array.from({ length: n }, () => new THREE.Vector4()) });

  // what the shaders share. uWin: each window's place; uLive: how far its machine goes (0: it has stopped), its light, its clock (0 to 1, over and over), one number of its own
  const U = { uWin: mats(5), uLive: vecs(5), uWord: { value: new THREE.Vector4() }, uDrop: { value: new THREE.Vector4() }, uGap: { value: MODELS.tex('places', 'gap', { srgb: false }) } };
  const HEAD = 'uniform highp mat4 uWin[5]; uniform highp vec4 uLive[5]; uniform highp vec4 uWord, uDrop;\n';

  // ================================================================ the five small scenes, one mesh ==
  const scenes = new THREE.Mesh(G, FX.solid(set, { geo: G, uv: true, coat: 0.35, wrap: 0.25, grain: { tile: 5, scale: 5.5, bump: 0.16, col: 0.10, rough: 0.15 }, uniforms: U,
    head: HEAD + '#ifdef attribute\nattribute vec4 aKind;\n#endif\nflat varying vec4 vK; varying vec4 vS; varying float vA;', defines: { NODE: I.node.toFixed(3), WAY: `vec3(${I.way.map(x => x.toFixed(5)).join(', ')})` },
    move: `
  { int w = int(aKind.w + 0.5), pt = int(aKind.x + 0.5); vec4 L = uLive[w]; vK = vec4(aKind.x, aKind.w, L.x, L.y); vA = aKind.y / 255.0; vS = vec4(p, 0.0);
    if (w == 0) { p.xy += L.x * 0.010 * vec2(sin(L.z * 6.2832 + p.y * 3.0), cos(L.z * 6.2832 + p.x * 3.0)) * smoothstep(0.15, 0.9, length(p.xy)); }
    if (w == 3) { float pull = L.w * L.x; if (pt == ${P.thin} || pt == ${P.disc} || pt == ${P.spring}) p -= WAY * ((aKind.y > 127.0 ? 1.0 : -1.0) * aKind.z / 255.0 * 0.115 * pull);
      if (pt == ${P.thick} && aKind.z > 64.0) { float q = sin((L.z * 3.0 + aKind.y / 255.0) * 6.2832); p += WAY * ((aKind.z > 200.0 ? -1.0 : 1.0) * 0.010 * q * L.x * smoothstep(0.02, 0.2, pull)); } }
    if (w == 4 && pt != ${P.bowl}) { float b = L.w * L.x; p.x *= 1.0 - 0.055 * b; p.yz *= 1.0 + 0.045 * b; float r = length(p.xy); if (r > 0.995) p.xy *= 0.995 / r; }
    on = L.y > -0.5 ? 1.0 : 0.0; p = (uWin[w] * vec4(p, 1.0)).xyz; n = normalize(mat3(uWin[w]) * n); }`,
    fhead: 'uniform sampler2D uGap;', body: `
  { int pt = int(vK.x + 0.5), w = int(vK.y + 0.5); float live = vK.z, light = max(vK.w, 0.0), face = clamp(dot(m.n, V), 0.0, 1.0); vec4 L = uLive[w]; vec3 nerve = ${f3(lin(C.nerve))}, e = vec3(0.0);
    if (pt == ${P.bowl}) { m.coat = 0.0; }
    else if (pt == ${P.vessel}) { float q = vS.x * 6.5 - L.z * 1.0, f = abs(fract(q) - 0.5) * 2.0; m.col = mix(vec3(0.30, 0.03, 0.025), vec3(0.62, 0.075, 0.05), 1.0 - smoothstep(0.55, 0.85, f)); m.coat = 0.8; }
    else if (w == 0) {
      float far = vUv.x * 1.2, c = L.z; if (pt == ${P.body}) { float in_ = exp2(-pow((far - 1.0 * (1.0 - c / 0.45)) / 0.09, 2.0)) * step(c, 0.47), k = exp2(-far * 7.0) * smoothstep(0.36, 0.48, c) * (1.0 - smoothstep(0.55, 0.95, c)); e = vec3(1.0, 0.40, 0.13) * (k * (0.25 + 0.75 * face * face)) + vec3(1.0, 0.62, 0.34) * (in_ * (0.10 + 0.55 * face)); }
      else { float z = (vA - (c - 0.46) / 0.40) / 0.10; e = nerve * exp2(-z * z) * step(0.40, c) * (0.4 + 0.6 * face); }
    } else if (w == 1) {
      // the light on the fibre: it runs in along the bare fibre, is glimpsed under the wrapping, flares at the gap and stays a moment, and is gone under the next length (as in the scene cord)
      float c = L.z, z = (vA - (-0.06 + 0.64 * smoothstep(0.0, 0.46, c))) / 0.055, y = (vA - (0.62 + 0.45 * smoothstep(0.70, 1.0, c))) / 0.05, run = exp2(-z * z) * (1.0 - smoothstep(0.42, 0.47, c)) + exp2(-y * y) * smoothstep(0.70, 0.76, c), here = smoothstep(0.42, 0.48, c) * (1.0 - smoothstep(0.54, 0.86, c)), d = vA - NODE;
      if (pt == ${P.light}) { m.col *= 0.84 + 0.22 * sin(vUv.y * 150.8 + 2.5 * sin(vA * 24.0)); e = nerve * (1.1 * run + 1.5 * here * exp2(-d * d * 2500.0) + 0.30 * uWord.x + 0.07) * (0.45 + 0.55 * face); }
      else if (pt == ${P.face}) { float q = vUv.x * 24.0 - fract(vUv.y), f = fract(q), aw = max(length(dFdx(vUv.x)), length(dFdy(vUv.x))) * 24.0 + 1e-4; m.col *= mix(mix(0.42, 1.22 - 0.42 * f, smoothstep(0.0, 0.20 + aw, f) * (1.0 - smoothstep(0.96 - aw, 1.0, f))), 0.90, smoothstep(0.45, 1.1, aw)); e = m.col * (nerve * run * 0.7 + vec3(0.70, 0.42, 0.16) * 0.30 * uWord.y); m.coat = 0.12; m.wrap = 0.45; }
      else if (pt == ${P.coat}) { m.col *= mix(vec3(1.0, 0.84, 0.64), vec3(1.0), face); m.n = normalize(m.n + 3.0 * vN); m.wrap = 0.42; m.coat = 0.55; e = m.col * (nerve * (0.42 * run + 1.5 * here * exp2(-d * d * 1100.0)) + vec3(0.85, 0.52, 0.22) * (0.17 * uWord.y) * (0.4 + 0.6 * face)); }
      else if (pt == ${P.dim}) { float x = (vUv.x + 0.15 - 1.3 * fract(c + vA * 5.0)) / 0.06; m.col *= mix(vec3(1.0, 0.84, 0.64), vec3(1.0), face); m.n = normalize(m.n + 3.0 * vN); m.wrap = 0.35; m.coat = 0.40; e = m.col * nerve * exp2(-x * x) * 0.38; }
    } else if (w == 2) { vec3 q = texture2D(uGap, vUv).rgb; m.col = q * q * 1.12; m.coat = 0.25; float z = (length(vS.xy) - 1.25 * uWord.z) / 0.16; m.emi += vec3(0.75, 0.95, 0.88) * (0.34 * exp2(-z * z) * step(0.001, uWord.z) * (1.0 - uWord.z)); }
    else if (w == 3) { if (pt == ${P.spring}) e = ${f3(lin(C.titin))} * (0.10 + 0.25 * L.w * live); if (pt == ${P.thin}) { m.coat = 0.6; } }
    else if (w == 4 && pt == ${P.cell}) {   // (two roses, the kernel, and the steps where a cell ends: the numbers of the scene heart)
      float s = vUv.x * 4.0, g = vUv.y * 6.2832, h = floor(s + 0.5), ph = s * 38.0 + 0.45 * sin(g * 2.0 + s * 5.0) + 0.22 * sin(g * 7.0 + h), aw = fwidth(s) * 38.0 + 1e-3, keep = 1.0 - smoothstep(0.35, 0.8, aw), q = abs(fract(ph + 0.5) - 0.5) * 2.0;
      float dark = mix(0.57, 1.0 - smoothstep(0.62 - 1.6 * aw, 0.62 + 1.6 * aw, q), keep), ln = smoothstep(0.90 - aw, 0.97, q) * keep, kn = 1.0 - smoothstep(0.44, 0.54, 1.0 - vA), tone_ = m.col.g * 2.0;
      vec3 c = mix(vec3(0.45, 0.112, 0.100), vec3(0.265, 0.036, 0.042), dark) * ((1.0 - 0.40 * ln) * 1.45 * tone_ * (0.93 + 0.07 * sin(g * 31.0 + 1.5 * sin(s * 9.0)))); c = mix(c, vec3(0.25, 0.085, 0.235) * 1.2 * tone_, 0.85 * kn);
      float gh = g + h * 1.7, zig = 2.4 * sin(4.0 * gh) + 1.4 * sin(7.0 * gh + 2.0), dd = (s - h) * 100.0 + 2.4 * clamp(zig, -1.0, 1.0), sl = abs(zig) < 1.0 ? 0.145 * (9.6 * cos(4.0 * gh) + 9.8 * cos(7.0 * gh + 2.0)) : 0.0, px = fwidth(s) * 100.0; dd = max(abs(dd) * inversesqrt(1.0 + sl * sl), abs((s - h) * 100.0) - 2.4); float jn = 1.0 - smoothstep(0.45, 0.75 + 1.4 * px, dd);
      float fl = exp2(-pow((vS.x - mix(-1.3, 1.6, L.z / 0.32)) / 0.20, 2.0)) * live * step(L.z, 0.4), e1 = 1.0 - face;
      m.col = mix(c, vec3(0.70, 0.42, 0.33) * min(1.0, tone_ * 1.2), jn * 0.85); e = vec3(1.0, 0.62, 0.50) * (jn * tone_ * (0.10 + 1.0 * fl)) + (c * 1.5 + vec3(0.10, 0.018, 0.016)) * (0.55 * fl * tone_) + vec3(0.02, 0.17, 0.18) * (e1 * e1 * e1 * 0.8 * tone_); m.n = normalize(m.n + vN); m.coat = 0.10; m.rough = 0.56; }
    // a machine that has stopped: its light is out, what is left is the room's, cold
    float gr = dot(m.col, vec3(0.3, 0.55, 0.15)); m.col = mix(mix(vec3(gr), m.col, 0.25) * vec3(0.30, 0.36, 0.46), m.col, light); m.emi += e * live * light; m.open *= mix(0.55, 1.0, light); }` }));
  scenes.frustumCulled = false; scenes.name = 'scenes'; scenes.renderOrder = 2; set.group.add(scenes);

  // ================================================================ the small round things in them ==
  // the knobs of other cells on the nerve cell; the bubbles of the gap, three of which open into it, and the messenger out of them; the calcium among the engine's threads. iAux: shade, window, a chance number, what: 0 still, 1 a bubble, 2 one that opens, 3 messenger, 4 calcium, 5 the drop of medicine
  { const L = [], q = 1 / 2e4, a = MODELS.arr('places', 'knobs'), b = MODELS.arr('places', 'bubbles'), r = (s => () => { s = Math.imul(s, 48271) % 2147483647; return ((s & 0x7fffffff) % 65536) / 65536; })(41), put = (x, y, z, r0, w, kind, col, lit, h = r()) => L.push([x, y, z, r0, w, kind, col, lit, h]);
    const knob_ = lin('#a99bb0'), ves = lin('#a9c0cf'), mint = lin(C.messenger), ca = lin(C.calcium || '#b9a2ff');
    for (let i = 0; i < a.length; i += 4) put(a[i] * q, a[i + 1] * q, a[i + 2] * q, a[i + 3] * q, 0, 0, knob_, 0); for (let i = 0; i < b.length; i += 4) put(b[i] * q, b[i + 1] * q, b[i + 2] * q, b[i + 3] * q, 2, 1, ves, 0);
    const OPEN = [[-0.30, -0.255], [0.06, -0.300], [0.40, -0.235]]; for (let k = 0; k < 3; k++) { put(OPEN[k][0], OPEN[k][1], -0.075, 0.034, 2, 2, ves, 0, k / 3); for (let i = 0; i < 26; i++) put(OPEN[k][0], OPEN[k][1], -0.075, 0.0125, 2, 3, mint, 0.85, (k + (i + 0.5) / 26 * 0.999) / 3); }
    put(0, 0, 0, 1, 2, 5, lin('#e9fbf4'), 0.9);
    for (let i = 0; i < 46; i++) { const x = 1.0 * (r() - 0.5), y = 0.9 * (r() - 0.5); put(x, y, 0.13 - 0.5 * y * y, 0.013, 3, 4, ca, 0.45); }
    const B = FX.beads(set, L.length, { rough: 0.36, coat: 0, glow: 1.5, minPx: 0.7, order: 4, uniforms: U, head: HEAD, move: `
  { int w = int(iAux.y * 255.0 + 0.5), k = int(iAux.w * 255.0 + 0.5); vec4 L = uLive[w]; float h = iAux.z, live = L.x;
    if (k == 0) { P.xy += live * 0.010 * vec2(sin(L.z * 6.2832 + P.y * 3.0), cos(L.z * 6.2832 + P.x * 3.0)) * smoothstep(0.15, 0.9, length(P.xy)); }
    if (k == 1) P += live * 0.016 * vec3(sin(L.z * 6.2832 + h * 40.0), cos(L.z * 6.2832 + h * 71.0), 0.0);
    if (k == 2) { float c = fract(L.z + h), y = smoothstep(0.0, 0.45, c); P.y += mix(0.15, 0.0, y); r *= (1.0 - smoothstep(0.50, 0.62, c)) * smoothstep(0.0, 0.12, c); if (live < 0.5) r *= live * 2.0; }
    if (k == 3) { float o = floor(h * 3.0) / 3.0, i = fract(h * 3.0), c = fract(L.z + o) - 0.50, a = i * 40.0 + h * 11.0, d = clamp(c / 0.45, 0.0, 1.0); P += vec3(cos(a) * 0.13 * (0.3 + 0.7 * fract(i * 7.7)), -0.02 - 0.085 * d - 0.02 * sin(a), 0.03 + 0.03 * sin(a * 1.7)) * vec3(d, 1.0, 1.0); r *= step(0.0, c) * smoothstep(0.0, 0.06, c) * (1.0 - smoothstep(0.30, 0.48, c)) * live; }
    if (k == 4) { P.xy += 0.06 * vec2(sin(L.z * 6.2832 + h * 50.0), cos(L.z * 6.2832 + h * 31.0)); r *= smoothstep(0.02, 0.25, L.w) * live; }
    float g = max(L.y, 0.0), gr = dot(col, vec3(0.3, 0.55, 0.15)); col = mix(vec3(gr) * vec3(0.30, 0.36, 0.46), col, g); lit *= g; on = L.y > -0.5 ? 1.0 : 0.0; if (k == 5) { P = uDrop.xyz; r = uDrop.w; col = vec3(0.80, 0.97, 0.90); lit = 0.9; on = 1.0; } else { P = (uWin[w] * vec4(P, 1.0)).xyz; r *= length(uWin[w][0].xyz); } }` });
    L.forEach((l, i) => { B.at.iPos.set(l.slice(0, 4), 4 * i); B.at.iCol.set([...sq(l[6]), Math.round(255 * l[7])], 4 * i); B.at.iAux.set([Math.round(255 * (l[5] === 0 ? 0.8 : 0.75)), l[4], Math.round(255 * l[8]), l[5]], 4 * i); }); B.sent(); B.name = 'small things'; set.group.add(B); set.small = B; }

  // ================================================================ the loupes ==
  // one mesh: five rings with their drums. aPart: which window
  const loupes = (() => {
    const pos = [], nrm = [], col = [], mat = [], part = [], ix = [], black = [0.040, 0.036, 0.034], n = 60, dp = I.deep;
    const turn = (w, piece, prof, sides, axis) => { const o0 = pos.length / 3, m = prof.length; for (let j = 0; j < m; j++) { const a = prof[Math.max(0, j - 1)], b = prof[Math.min(m - 1, j + 1)]; let nr = b[1] - a[1], nz = -(b[0] - a[0]); if (prof[j][5] !== undefined) { nr = prof[j][5]; nz = prof[j][6]; } const l = Math.hypot(nr, nz) || 1; for (let i = 0; i < sides; i++) { const q = i / sides * TAU, c = Math.cos(q), s = Math.sin(q); pos.push(prof[j][0] * c, prof[j][0] * s, prof[j][1]); nrm.push(nr / l * c, nr / l * s, nz / l); const k = prof[j][4] || 0; col.push(...black.map(v => v * (k ? 1 : 1))); mat.push(prof[j][2], prof[j][3], k ? 1 : 1, k === 2 ? 0 : 1); part.push(w, piece, k, 0); if (j + 1 < m) { const e = o0 + j * sides + i, f = o0 + j * sides + (i + 1) % sides; ix.push(e, f, e + sides, f, f + sides, e + sides); } } } };
    // (outline from the drum's back, round the outside, over the ring's face and into the window: radius, z, rough, metal, what: 1 the coloured line)
    const ring = [[0.0, -dp - 0.04, .6, .4], [0.80, -dp - 0.03, .6, .4], [0.99, -dp + 0.10, .6, .4], [1.03, -0.16, .55, .5], [1.05, -0.10, .5, .55], [1.125, -0.075, .42, .6], [1.150, -0.050, .40, .6], [1.150, 0.012, .38, .6], [1.135, 0.034, .34, .6], [1.105, 0.042, .36, .6], [1.040, 0.040, .36, .6], [1.020, 0.030, .34, .6], [1.012, 0.012, .4, .4, 1], [0.998, -0.012, .5, .3, 1], [0.997, -0.05, .6, .3]];
    for (let w = 0; w < 5; w++) { turn(w, 0, ring, n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(mat, 4)); g.setAttribute('aPart', new THREE.BufferAttribute(new Uint8Array(part), 4)); g.setIndex(ix);
    const e = new THREE.Mesh(g, FX.solid(set, { geo: g, grain: { tile: 1, scale: 9, bump: 0.10, col: 0.2, rough: 0.25 }, uniforms: U, head: HEAD + '#ifdef attribute\nattribute vec4 aPart;\n#endif\nvarying vec3 vG, vR;', move: `
  { int w = int(aPart.x + 0.5); vR = vec3(p.xy, p.z > 0.0 ? 1.0 : 0.0); mat4 A = uWin[w]; p = (A * vec4(p, 1.0)).xyz; mat3 B = mat3(A); n = normalize(B * (n / max(vec3(dot(B[0], B[0]), dot(B[1], B[1]), dot(B[2], B[2])), vec3(1e-12)))); on = uLive[w].y > -0.5 ? 1.0 : 0.0;
    vec3 site = w == 0 ? ${f3(lin(C.places[0]))} : w == 1 ? ${f3(lin(C.places[1]))} : w == 2 ? ${f3(lin(C.places[2]))} : w == 3 ? ${f3(lin(C.places[3]))} : ${f3(lin(C.places[4]))}; vG = site * (step(0.5, aPart.z) * max(uLive[w].y, 0.0)); }`, body: `m.emi += vG * 0.38;
  if (vR.z > 0.5) { float a = (floor(atan(vR.y, vR.x) / 6.28318 * ${LAMPS}.0) + 0.5) * 6.28318 / ${LAMPS}.0, d = length(vR.xy - 1.082 * vec2(cos(a), sin(a))), aw = fwidth(d) + 1e-4, seat = 1.0 - smoothstep(0.034 - aw, 0.034 + aw, d), lip = smoothstep(0.034 - aw, 0.036, d) * (1.0 - smoothstep(0.041, 0.043 + aw, d)); m.col = m.col * (1.0 - 0.75 * seat) + 0.16 * lip; m.open *= 1.0 - 0.7 * seat; m.sun *= 1.0 - 0.6 * seat; m.rough -= 0.12 * lip; }` }));   // (each lamp's seat, turned into the metal)
    e.frustumCulled = false; e.name = 'loupes'; e.per = ix.length / 5; e.renderOrder = 1; set.group.add(e); return e;
  })();

  // ================================================================ the cones of light ==
  // from a small ring at the place in the arm to the window that comes out of it: two of them, as one window goes back while the next one comes. uCone: the rings' places (0, 1), the windows they belong to (2, 3); uBeam: their light
  U.uCone = mats(4); U.uBeam = { value: new THREE.Vector2() };
  const beam = (() => {
    const pos = [], w_ = [], ix = [], n = 56, rows = [0, 0.02, 0.05, 0.12, 0.35, 1]; for (let w = 0; w < 2; w++) for (let q = 0; q < rows.length; q++) for (let i = 0; i < n; i++) { const t = TAU * i / n, e = pos.length / 3, f = i + 1 < n ? e + 1 : e + 1 - n; pos.push(Math.cos(t), Math.sin(t), rows[q]); w_.push(w); if (q + 1 < rows.length) ix.push(e, f, e + n, f, f + n, e + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w_, 1)); g.setIndex(ix);
    const m = FX.over(FX.solid(set, { geo: g, side: THREE.DoubleSide, uniforms: { uCone: U.uCone, uBeam: U.uBeam }, head: '#ifdef attribute\nattribute float aW; uniform highp mat4 uCone[4]; uniform highp vec2 uBeam;\n#endif\nvarying vec3 vR, vIn;\n', move: 'int w = int(aW + 0.5); mat4 L = uCone[w + 2]; vec3 a = (uCone[w] * vec4(p.xy, 0.0, 1.0)).xyz, b = (L * vec4(p.xy * 1.07, -0.07, 1.0)).xyz; vR = vec3(p.z, p.z * distance(a, b), uBeam[w]); p = mix(a, b, p.z); vIn = transpose(mat3(L)) * (p - L[3].xyz) / dot(L[0].xyz, L[0].xyz); on = uBeam[w] > 0.01 ? 1.0 : 0.0;' }));
    m.fragmentShader = m.fragmentShader.slice(0, m.fragmentShader.lastIndexOf('void main() {')) + `void main() { if (vIn.z > -0.70 && dot(vIn.xy, vIn.xy) < 1.1) discard;   // (it ends at the window's back)
  vec3 V = normalize(vV), N = normalize(cross(dFdx(vP), dFdy(vP))); float e = 1.0 - abs(dot(N, V)), px = fwidth(vR.y), a = 0.020 + 0.17 * e * e * e, r = 1.0 - smoothstep(0.0045, 0.0045 + 1.5 * px + 0.001, vR.y); a = max(a, 0.95 * r) * vR.z * vOn; gl_FragColor = vec4(fxFin(vec3(0.78, 0.86, 0.88)) * a, a * mix(0.7, 1.0, r)); }
`; const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 43; e.name = 'beam'; set.group.add(e); return e;
  })();

  // ================================================================ the second arm ==
  // (arm.js draws it, in its own materials: here are the triangles it is to use, and the group it hangs in, so that it is asked for only in this chapter)
  if (typeof ARM !== 'undefined' && ARM.second) {
    const u = MODELS.arr('places', 'arm2'), n = u.length / 2, ix = new Uint16Array(n), D = ARM.get().geo, geo = {}; for (let i = 0, v = 0; i < n; i++) { const z = u[i] | u[n + i] << 8; v = (v + ((z >>> 1) ^ -(z & 1))) & 65535; ix[i] = v; }
    for (const k in I.arm2) { const g = geo[k] = new THREE.BufferGeometry(); for (const a in D[k].attributes) g.setAttribute(a, D[k].attributes[a]); g.setIndex(new THREE.BufferAttribute(ix.slice(I.arm2[k][0], I.arm2[k][0] + I.arm2[k][1]), 1)); g.name = 'places/arm2/' + k; }
    set.group.add(ARM.second(geo));
  }

  // ================================================================ lines and lights ==
  // a fine line from each loupe to its place in the arm; the threads by which two weak arms lead to one loupe; the ring round all who share the reason
  const NT = 30, NR = 84, NS = PLACES.reason().genes.length, NL = 5 + 2 * NT + NR + NS, lines = FX.links(set, NL + 2, { light: 1, minPx: 0.7, hot: 0.25, uniforms: { uAlone: { value: 1 } } }), QP = new Float32Array(6 * (NT + 1)); lines.name = 'lines'; set.group.add(lines);
  { const pale = sq('#aebccb'), nerve = sq(C.nerve), own = sq('#d9fbe9'), lin2 = [sq(C.places[3]), sq(C.places[1])]; for (let i = 0; i < NL + 2; i++) lines.at.iCol.set([...(i < 5 ? pale : i < 5 + 2 * NT ? nerve : i < NL ? own : lin2[i - NL]), 0], 4 * i); }
  // soft lights: 0 to 4 round each loupe; 5 the cell as it fires, 6 the bare place its light leaps to, 7 the gap as a bubble opens, 8 the heart's cells; 9 the drop
  const glow = PLACES.glow || { at: { iPos: new Float32Array(40), iCol: new Uint8Array(40) }, sent() {}, set visible(v) {} }; [...C.places, '#ffab66', C.nerve, C.messenger, '#ff9a6a', '#d9fbe9'].forEach((c, i) => glow.at.iCol.set([...sq(c), 0], 4 * i));   // (the first ten of the arm set's own halos: one thing to draw, not two)

  // ================================================================ every moment ==
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), SIGN = Array.from({ length: 6 }, () => [0, 0, 0]);
  // a place in window i's own measure, in the set's
  const spot = (i, x, y, z, out, o) => { _a.set(x, y, z).applyMatrix4(U.uWin.value[i]); out[o] = _a.x; out[o + 1] = _a.y; out[o + 2] = _a.z; }, light = (j, i, x, y, z, rad, l) => { const a = 4 * j; spot(i, x, y, z, glow.at.iPos, a); glow.at.iPos[a + 3] = rad; glow.at.iCol[a + 3] = Math.max(0, Math.min(255, 255 * l)); };
  const PER = [2.3, 1.7, 1.9, 2.6, 60 / 62];
  function drawn(S, t, W) {
    const two = S.places_two || 0, many = s01(S.places_many || 0), same = S.places_same || 0, cure = S.places_cure || 0, own = S.places_own || 0, lost = S.places_lost || 0, A = lines.at.iA, B = lines.at.iB, L = lines.at.iCol, P = PLACES.spots;
    for (let i = 0; i < 5; i++) { const w = W[i], a = 4 * i; let l = P.site ? 0.30 * st(0.75, 1, w.open) * (1 - st(0, 0.2, two)) * (1 - 0.55 * many) * (1 - w.beam) : 0; if (l > 0.004) { const q = P.site[i], dx = q[0] - w.c[0], dy = q[1] - w.c[1], d = Math.hypot(dx, dy) || 1; spot(i, 1.16 * dx / d, 1.16 * dy / d, 0, A, a); B[a] = lerp(A[a], q[0], 1); B[a + 1] = q[1]; B[a + 2] = q[2]; A[a + 3] = 0.0008; B[a + 3] = 0.0005; } L[a + 3] = 255 * l; }
    // from each biceps up to the dark lamp on its side; what runs along them: the way to the fault, later the light that comes back
    const gone = 1 - st(0, 0.25, lost), back = st(0.50, 0.80, cure);
    for (let h = 0; h < 2; h++) {
      const p = P.arms ? P.arms[h] : null, j = (h ? 0 : 6), an = TAU * (j + 0.5) / LAMPS; if (p) { spot(2, 1.10 * Math.cos(an), 1.10 * Math.sin(an), 0.08, _v, 0); }
      for (let i = 0; i <= NT; i++) { const u = i / NT, e = 1 - u, o = 3 * (h * (NT + 1) + i); if (!p) continue; const mx1 = p[0] * 0.92, my1 = p[1] + 0.30, mz1 = p[2] + 0.18, mx2 = _v[0] + (h ? 0.20 : -0.20), my2 = _v[1] + 0.02, mz2 = _v[2] + 0.06; for (let c = 0; c < 3; c++) QP[o + c] = e * e * e * p[c] + 3 * e * e * u * (c === 0 ? mx1 : c === 1 ? my1 : mz1) + 3 * e * u * u * (c === 0 ? mx2 : c === 1 ? my2 : mz2) + u * u * u * _v[c]; }
      for (let i = 0; i < NT; i++) {
        const a = 4 * (5 + h * NT + i), o = 3 * (h * (NT + 1) + i), u = (i + 0.5) / NT, on = p ? st(u - 0.04, u + 0.04, same * 1.1 - 0.02) * gone : 0, run = Math.exp(-Math.pow((u - same * 1.15) / 0.10, 2)) * (same < 1 ? 1 : 0), ret = back > 0 && back < 1 ? Math.exp(-Math.pow((1 - u - back * 1.2) / 0.14, 2)) : 0;
        for (let c = 0; c < 3; c++) { A[a + c] = QP[o + c]; B[a + c] = QP[o + 3 + c]; } A[a + 3] = B[a + 3] = 0.0022 + 0.0030 * Math.max(run, ret); L[a + 3] = 255 * Math.min(1, on * (0.42 + 0.20 * back) + 0.7 * run * on + 0.9 * ret);
      }
    }
    // the ring closes from its foot up both sides
    const oc = st(0.55, 1, own), k = 1.50; for (let i = 0; i < NR; i++) { const a = 4 * (5 + 2 * NT + i), a0 = TAU * i / NR - TAU / 4, a1 = TAU * (i + 1) / NR - TAU / 4, far = Math.abs((i + 0.5) / NR * 2 - 1); let u = 1 - far; u = oc * 1.04 > u ? 1 : 0; if (oc > 0 && u) { spot(2, k * Math.cos(a0), k * Math.sin(a0), 0.06, A, a); spot(2, k * Math.cos(a1), k * Math.sin(a1), 0.06, B, a); } A[a + 3] = B[a + 3] = 0.0026; L[a + 3] = 255 * 0.85 * u * (oc > 0 ? 1 : 0) * gone; }
    // and from each of their lights one line to the same machine
    for (let i = 0; i < NS; i++) { const a = 4 * (5 + 2 * NT + NR + i), an = TAU * (i + 0.5) / NS + 0.35, q = st(0.40 + 0.2 * i / NS, 0.62 + 0.2 * i / NS, own), x = Math.cos(an), y = Math.sin(an), r1 = lerp(1.29, 0.62, q); spot(2, 1.29 * x, 1.29 * y, 0.12, A, a); spot(2, r1 * x, r1 * y, 0.10, B, a); A[a + 3] = 0.0016; B[a + 3] = 0.0034 * q; L[a + 3] = 255 * 0.55 * q * gone; }
    // one gene, one machine: a line from the lamp that is to go out into what it holds up. It lights up as the lamp begins to fail, and goes out with it
    for (let h = 0; h < 2; h++) { const i = h ? 1 : 3, j = PLACES.OUT[i][0], x = (S.places_fail || 0) - h, a = 4 * (NL + h), an = TAU * (j + 0.5) / LAMPS, c = Math.cos(an), s = Math.sin(an), q = st(0, 0.14, x), l = x > 0 && x < 1 ? q * (1 - st(0.42, 0.56, x)) * (0.75 + 0.25 * Math.sin(60 * x)) : 0; spot(i, 1.05 * c, 1.05 * s, 0.09, A, a); const r1 = lerp(1.05, 0.40, q); spot(i, r1 * c, r1 * s, 0.10, B, a); A[a + 3] = 0.0022 * W[i].k; B[a + 3] = 0.0014 * W[i].k; L[a + 3] = 255 * 0.8 * l; }
    lines.sent();
    for (let i = 0; i < 5; i++) light(i, i, 0, 0, -0.9, R * W[i].k * 2.5, 0.13 * many * W[i].open * (i === 2 ? 1 : 1 - st(0, 0.4, two)) * gone);
    const v = U.uLive.value, p0 = v[0].z, p1 = v[1].z, p2 = v[2].z, p4 = v[4].z, on = i => Math.max(0, v[i].y) * v[i].x; light(5, 0, -0.06, 0.10, 0.10, R * 0.55, 0.55 * on(0) * st(0.38, 0.50, p0) * (1 - st(0.55, 0.95, p0))); light(6, 1, 0.31, 0.07, 0.00, R * 0.36, 0.55 * on(1) * st(0.42, 0.48, p1) * (1 - st(0.54, 0.86, p1)));
    const x4 = lerp(-1.3, 1.6, p4 / 0.32); light(8, 4, x4, 0, 0.2, R * 0.45, 0.22 * on(4) * (1 - st(0.35, 0.75, Math.abs(x4))));
    // the drop: out of the dark above, slowly, into the window
    const f = st(0, 0.36, cure), c = W[2].c, d = U.uDrop.value; d.set(c[0] + 0.05 * (1 - f), lerp(c[1] + 0.78, c[1] + 0.02, f * f * 0.5 + 0.5 * f), lerp(c[2] + 0.26, c[2] + 0.03, f), cure > 0 && f < 1 ? 0.017 * st(0, 0.06, cure) * (1 - st(0.93, 1, f)) : 0); const a = 36; glow.at.iPos[a] = d.x; glow.at.iPos[a + 1] = d.y; glow.at.iPos[a + 2] = d.z; glow.at.iPos[a + 3] = 0.10; glow.at.iCol[a + 3] = d.w > 0 ? 150 : 0; glow.sent();
  }
  // ---- the genes are the arm set's (its mesh of beads, which it has just filled): the lamps on the rims stay as it has them, but as large as their window is; all the others of a place come out of its window ring by ring and stand round it in order.
  // They fold away with their window and are gone, until all of them come out again in the dark (places_lost), as the arm set has them, and lift off
  const NG = M.sites.reduce((a, x) => a + x.genes.length, 0), OF = new Uint8Array(NG), SLOT = new Float32Array(3 * NG).fill(-1), SAME = new Uint8Array(NG), ROW = M.sites.map(x => { const r = PLACES.rows(x.genes.length - LAMPS); return r[r.length - 1][1]; });
  { const mates = new Set(PLACES.reason().genes); let o = 0; M.sites.forEach((x, s) => { let L = x.genes.map((g, i) => i);   // (which of them are the lamps: as arm.js deals them out)
    if (s === 2) { const a = L.filter(i => mates.has(x.genes[i])), b = L.filter(i => !mates.has(x.genes[i])), l = a.length, q = []; for (let j = 0; j < LAMPS; j++) { const from = l && (PLACES.OUT[2].indexOf(j) >= 0 || (j * l) % LAMPS < l) && a.length ? a : b.length ? b : a; q.push(from.shift()); } L = [...q, ...a, ...b]; }
    const rows = PLACES.rows(L.length - LAMPS); L.forEach((i, j) => { const k = o + i; OF[k] = s; SAME[k] = s === 2 && mates.has(x.genes[i]) ? 1 : 0; if (j >= LAMPS) SLOT.set(rows[j - LAMPS], 3 * k); else SLOT[3 * k + 2] = TAU * (j + 0.5) / LAMPS; }); o += L.length; }); }
  let beads = null, halo = null;
  function ordered(S, W) {
    if (!beads) { const g = PLACES.glow && PLACES.glow.parent; beads = g ? g.children.find(c => c.name === 'genes') : null; } if (!beads || !(S.arm_a > 0) || !beads.visible) return;
    const many = S.places_many || 0, two = S.places_two || 0, own = S.places_own || 0, lost = S.places_lost || 0, P = beads.at.iPos, T = U.uWin.value, HP = glow.at.iPos, HC = glow.at.iCol; if (lost >= 1) return;
    if (!halo && lost <= 0) { halo = new Int16Array(NG).fill(-1); let h = 10; for (let k = 0; k < NG && 4 * h < HP.length; k++) if (HP[4 * h] === P[4 * k] && HP[4 * h + 1] === P[4 * k + 1]) halo[k] = h++; }   // (which of the arm set's small glows is whose: they stand where their lamps do, and in the same order)
    const soft = (k, kept) => { const h = halo && lost <= 0 ? 4 * halo[k] : -1, a = 4 * k; if (h < 0) return; HP[h] = P[a]; HP[h + 1] = P[a + 1]; HP[h + 2] = P[a + 2] + 1.3 * P[a + 3]; HP[h + 3] = 3.8 * P[a + 3]; HC[h + 3] = HC[h + 3] * kept; };
    for (let k = 0; k < NG; k++) {
      const s = OF[k], w = W[s], a = 4 * k, q = SLOT[3 * k], b = P[a + 3], back = st(0.03, 0.50, lost), mine = lost > 0 ? 0 : s === 2 ? 1 - st(0, 0.35, own) : 1; let size, kept = 1;
      if (q < 0) { size = b * mx(1, mx(Math.max(1, 0.85 * w.k), 1.15, st(0, 0.5, many) * (1 - two)), 1 - st(0, 0.3, two)); if (s !== 2 || (own > 0 && !SAME[k])) { kept = s !== 2 ? 1 - st(0.25, 0.42, two) : 1 - st(0, 0.45, own); if (kept < 1) size = b * Math.max(kept, back); } if (s !== 2 && two > 0 && lost <= 0) { const e = T[s].elements, x = 1.082 * Math.cos(SLOT[3 * k + 2]), y = 1.082 * Math.sin(SLOT[3 * k + 2]); P[a] = w.c[0] + e[0] * x + e[4] * y + 0.09 * e[8]; P[a + 1] = w.c[1] + e[1] * x + e[5] * y + 0.09 * e[9]; P[a + 2] = w.c[2] + e[2] * x + e[6] * y + 0.09 * e[10]; size *= Math.min(1, 1.6 * w.k); } P[a + 3] = size; soft(k, kept); continue; }
      const h = (k * 0.6180339) % 1, f = st(0.16 + 0.07 * q + 0.10 * h, 0.52 + 0.07 * q + 0.10 * h, many), e = T[s].elements, l = R * w.k, z = w.k / FLOWER, r = mx(0.55 * l, SLOT[3 * k + 1] * z, f), t = SLOT[3 * k + 2] + 0.9 * (1 - f), x = r * Math.cos(t) / l, y = r * Math.sin(t) / l, d = 0.10 + 0.5 * f * (1 - f);
      size = 0.0088 * Math.sqrt(z) * st(0, 0.3, f) * w.on; kept = s === 2 ? (SAME[k] ? 1 : 1 - st(0, 0.45, own)) : 1 - st(0, 0.35, two); size *= kept;
      if (mine > 0) { P[a] = mx(P[a], w.c[0] + e[0] * x + e[4] * y + e[8] * d, mine); P[a + 1] = mx(P[a + 1], w.c[1] + e[1] * x + e[5] * y + e[9] * d, mine); P[a + 2] = mx(P[a + 2], w.c[2] + e[2] * x + e[6] * y + e[10] * d, mine); }
      P[a + 3] = mx(b * Math.max(SAME[k] ? 1 : 0, back), size, mine); soft(k, 1);
    }
    beads.sent(); glow.sent();
  }
  const _v = [0, 0, 0], MOOD = { top: '#090b10', low: '#060709', pool: '#262d35', size: 0.66, up: 0.05 }, AIR = FX.moodOf(MOOD), AIR0 = AIR.slice();
  function update(S, t) {
    { const night = st(0, 0.7, S.places_lost || 0) * (1 - st(0.30, 0.95, S.arm_genes || 0)); for (let i = 0; i < 9; i++) AIR[i] = AIR0[i] * (1 - 0.92 * night); }   // (a night sky while the genes hang in it)
    const W = PLACES.at(S), fail = S.places_fail || 0, two = S.places_two || 0, cure = S.places_cure || 0, many = s01(S.places_many || 0), two_ = st(0.1, 0.85, two), site = PLACES.spots.site; U.uBeam.value.set(0, 0);
    for (let i = 0; i < 5; i++) {
      const w = W[i]; _e.set(w.pit, w.yaw, 0); _q.setFromEuler(_e); U.uWin.value[i].compose(_p.set(w.c[0], w.c[1], w.c[2]), _q, _s.setScalar(R * w.k));
      { const j = w.act > 0 ? (i === 3 ? 0 : 1) : i & 1, v = w.beam * (1 - st(0, 0.15, two)); if (site && v > U.uBeam.value.getComponent(j)) { U.uBeam.value.setComponent(j, v); U.uCone.value[j + 2].copy(U.uWin.value[i]); U.uCone.value[j].compose(_a.set(site[i][0], site[i][1], site[i][2] + 0.06), _q, _s.setScalar(0.030)); } }
      let live = 1; if (i === 3) live = 1 - st(0.15, 0.5, fail); if (i === 1) live = 1 - st(1.15, 1.5, fail); if (i === 2) live = 1 - st(0.72, 0.97, two) * (1 - st(0.42, 0.72, cure));
      const per = PER[i], ph = i === 4 ? (t / per) % 1 : (t / per + 0.31 * i) % 1; let own = 0; if (i === 3) own = st(0.05, 0.42, ph) * (1 - st(0.55, 0.95, ph)); if (i === 4) own = M.beat(t, 62);
      U.uLive.value[i].set(live, w.on > 0.004 ? w.on * mx(0.10, 1, live) * w.dim : -1, ph, own);
      const low = Math.max(1.19 * R * w.k, many * (i === 2 ? 1 - two_ : 1) * (ROW[i] + 0.022) * w.open); SIGN[i][0] = w.c[0] - 0.60 * R * Math.min(1, w.k); SIGN[i][1] = w.c[1] - low; SIGN[i][2] = w.c[2] + 0.05;
    }
    SIGN[5][0] = W[2].c[0]; SIGN[5][1] = W[2].c[1] - R * W[2].k * 1.66; SIGN[5][2] = W[2].c[2] + 0.05;
    const word = S.places_word || 0; U.uWord.value.set(st(0, 0.3, word) * (1 - st(0.45, 0.65, word)), st(0.5, 0.75, word) * (1 - st(0.9, 1, word)), cure > 0.34 && cure < 1 ? (cure - 0.34) / 0.66 : 0, 0);
    let vis = false; for (let i = 0; i < 5; i++) if (W[i].on > 0.004) vis = true; scenes.visible = loupes.visible = set.small.visible = lines.visible = vis; beam.visible = vis && U.uBeam.value.x + U.uBeam.value.y > 0.01; if (vis) drawn(S, t, W); else { for (let i = 0; i < 10; i++) glow.at.iCol[4 * i + 3] = 0; glow.sent(); }   // (the lights are in the arm set's mesh, which stays: put out)
    // (with two arms one loupe is left: its triangles alone)
    const one = two > 0.54; scenes.geometry.setDrawRange(one ? 3 * I.at[2] : 0, one ? 3 * (I.at[3] - I.at[2]) : Infinity); loupes.geometry.setDrawRange(one ? 2 * loupes.per : 0, one ? loupes.per : Infinity); fx.gain(0.95, 0.75, 0.9); ordered(S, W);
  }
  return Object.assign(set, {
    // places_in: the windows come out one by one (0 to 5); places_front: which of them is spoken of and stands large before the others (1 to 5; 0 or 6: none); places_word: its fibre, then its wrapping light up as they are named (0 to 1); places_fail: one stops, then another (0 to 2)
    // places_many: the genes come out round them; places_two: two arms, one loupe between them; places_same: from both a thread runs to it; places_cure: a medicine reaches it; places_own: one ring round all who share the reason; places_lost: nothing is in its place any more
    params: { places_in: 0, places_front: 0, places_word: 0, places_fail: 0, places_many: 0, places_two: 0, places_same: 0, places_cure: 0, places_own: 0, places_lost: 0 }, mood: MOOD, update,
    cam: { default: [2, 6, 3.72, 0.32, 0.22, 0], wide: [2, 6, 3.72, 0.32, 0.22, 0], two: [0, 5, 3.1, -0.05, 0.13, 0] },
    // (each window's name twice: a phone has room only for the one that is spoken of)
    anchors: { place0: () => SIGN[0], place1: () => SIGN[1], place2: () => SIGN[2], place3: () => SIGN[3], place4: () => SIGN[4], endotype: () => SIGN[5] }, labels: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(j => { const i = j % 5, small = j > 4; return { text: () => [T('lbl.site' + i), ''], at: 'place' + i, minor: small, alpha: S => { const w = PLACES.at(S)[i]; return (w.name > 0.5) === small ? 0 : w.open * (1 - s01(4 * (S.places_two || 0))); } }; }).concat([{ text: () => [T('lbl.endotype'), ''], at: 'endotype', alpha: S => st(0.72, 1, S.places_own || 0) * (1 - st(0, 0.2, S.places_lost || 0)) }]),
    explore() { return { places_in: 5, places_front: 0, places_word: 0, places_fail: 0, places_many: 0, places_two: 0, places_same: 0, places_cure: 0, places_own: 0, places_lost: 0 }; },
  });
};
SETS.places.fit = { wide: [0, 0, 0.5, 0, 0, 0], two: [0, 0, 0.75, 0, 0, 0] };   // (how much further off beside the page's panel, and .narrow on a phone held upright: engine/e3_story.js)
SETS.places.narrow = { wide: 1.5, two: 1.35 };
SETS.places.prep = ms => MUSCLE_DATA.prep(ms) && MODELS.prep('places', ms) && (typeof ARM === 'undefined' || ARM.prep(ms));
