// All the way in 3, the nucleus (Z -4.4 to -7.5): the envelope with its pores, opened from the top by the plane, and in it the
// chromosomes, places that fill it and lie against each other, number 4 the pale warm one: heaps of one beaded chain, two deep, over a
// dark ground. Models: models/nucleus.mjs, nucleus-chrom.mjs (a unit the nucleus's radius, from the focus). Look: 04-cell.md, 4 and 7; notes/S8.md.
// Only the envelope's wall has the cut's material, and of it only the band the plane is in. The filling is never cut: its top goes
// down with the plane. A pore goes as a whole before the plane comes to it. Beads, heaps, pores, ribosomes are lumps (`fans`).
const NUC_R = 4e-6, NUC_NM = 1 / 4000, nucBand = (xr, Z) => (!xr || Z < -6.24 ? .36 : Z < -5.98 ? .2 : .12);   // (how far under the plane the wall needs the cut's material: a line of sight that enters between its skins must leave them within it; from afar sooner than close by or on a page, where you look down along the wall)
const nucH = Z => Math.min(.4 * Math.pow(10, Z) / 2, 2.27e-6) / NUC_R;   // (the plane over the focus, model units: PL.slab's cut)
// uH: that height; uDeep: how fast it gets dark under the plane; uFine: how fine a pixel is
const NUC_U = { uH: { value: 1 }, uDeep: { value: .07 }, uFar: { value: 1 }, uFine: { value: 1e-3 }, uMid: { value: new THREE.Vector3() }, uHand: { value: 0 }, uThin: { value: 1e5 }, uPale: { value: .75 }, uDusk: { value: 0 }, uLift: { value: 0 }, uWarm: { value: 0 }, uHaze: { value: new THREE.Vector4() } };   // (uHaze: the look's own, but none in AR: before your room the far end of things thins out in its own colour, it does not go dark)
// All chromatin, one text. The bed (part 0) and the heaps on it (part 8) go down with the plane (once that is inside the wall's
// dome), a place by as much as it says itself (aCut.x a tenth of it, iMore.x; none round the focus). Where the wall stands at that height the
// bed ends: what lies further out is drawn in under its inner face, and along the wall it leaves a moat, in which the pores' baskets hang.
// A lump (part 8) is a flattened ball drawn as a fan that faces your eye: aUv a corner's place on its face (0 its middle), aAx its
// upright and how flat, aCut its radius and its parent's (aFrom: the parent's place): a level begins as its parents and unfolds in 0.2
// decades. iMore: the ride; how far the wall is from a true ball there; how far a copy strews its largest lumps (some it leaves out);
// uFar: how much of the tile the bed shows six times as wide, as heaps from afar. uHand: how far the DNA's own beads have been bared (their twins, aBake.w, grow thin from the focus out)
// uDusk: how far all of it has gone into dusk behind the DNA's own beads, which the eye is to follow. uPale: how light the smallest heaps are, like the ground they come out of. uLift: the
// hollow's ground stays higher than the cell's own floor (PL.slab's tide) until the cell has gone
// a pore as the plane comes near it: how much of it there still is, all of it at once
const NUC_WHOLE = 'float nucWhole(float up) { return smoothstep(0.0185, 0.031, up); }\n';
const NUC_CHROM = NUC_WHOLE + `attribute vec3 aFrom; attribute vec2 aCut; attribute vec4 aAx, iMore; uniform float uH, uDeep, uFar, uFine, uHand; uniform float uWarm, uPale, uDusk, uLift; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float w = vKind.x, k = min(uH, 0.07), fine = 0.0032432 / uFine, lie = 1.0, tuck = 0.0; vBake.w = 0.0;
  if (w > 7.5) {
    float mo = smoothstep(0.0, 0.2, iWin.x - uZ), r = mix(aCut.y, aCut.x, mo), g = floor(vKind.w * 255.0 + 0.5);
    vec4 h = fract(sin(vec4(1.0, 2.7, 4.1, 5.3) * (g * 1.713 + 0.37) + (at.x * 191.7 + at.z * 317.3)) * vec4(4375.85, 2791.31, 6151.17, 3583.93)); h = mix(vec4(0.5), h, step(0.001, iMore.z));
    p = mix(aFrom, p, mo) + (h.xyz - 0.5) * vec3(1.0, 0.7, 1.0) * iMore.z; r *= smoothstep(0.14, 0.17, h.w);
    // (a heap's first size rises out of the bed, whole; a pore's or a ribosome's grows; and these go under the plane whole, small first)
    if (aCut.y == 0.0) r = aCut.x * (iMore.w > 0.5 ? mo : (0.5 + 0.5 * mo) * step(0.001, mo)); if (iMore.w > 0.5) at.w *= iMore.w > 1.5 ? nucWhole(uH - at.y) : smoothstep(0.004, 0.012, uH - at.y);
    at.y += iMore.x * min(uH, 0.335) - 0.022 * (1.0 - mo) * step(aCut.y, 0.0) * step(iMore.w, 0.5); vec3 c = at.xyz + d3Turn(q, p) * at.w, X = c + uMid;
    float R = ${((4000 - 27) / 4000).toFixed(6)} * (1.0 + iMore.y) - 0.02 * smoothstep(0.2, 0.36, uH) * iMore.x; r *= iMore.w < 0.5 ? smoothstep(0.0, iMore.z > 0.0 ? 0.007 : 0.002, R - length(X) - r * at.w - iMore.z * 0.1) : 1.0;
    r *= 1.0 + 0.3 * aBake.w * step(iMore.z, 0.001);   // (a twin hides the DNA's own bead until its turn has come)
    r *= 1.0 - smoothstep(0.0, 1.0, (2.0 * uHand - length(c) / 0.085) * aBake.w * step(iMore.z, 0.001));
    vec3 e = (uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(c, 1.0))).xyz; float far = length(e); e = e * (mat3(uCI) * mat3(modelMatrix)); e = normalize(e);
    vec3 s = normalize(vec3(e.z, 0.0, -e.x)), t = cross(e, s), m = d3Turn(q, aAx.xyz), N; vec2 f = 2.0 * aUv - 1.0; float up = aBake.z, rim = length(f), b = mix(1.0, aAx.w, mo); f = up > 0.5 ? vec2(0.0) : f / rim; r *= up > 0.5 ? 1.0 : rim;
    N = normalize(s * f.x + t * f.y + e * up); vec3 Q = N + (b * b - 1.0) * m * dot(m, N); Q *= r * at.w / sqrt(dot(N, Q));
    vec4 i = vec4(-q.xyz, q.w); p = d3Turn(i, c + Q - at.xyz) / at.w; n = d3Turn(i, N);
    vBake.w = 1.0 - up;    // (between its corners its middle stands out round, not as a point: NUC_SOFT)
    // (its share of the tile: laid round it from above, so that nothing is drawn out down its sides)
    float l = max(length(N.xz), 1e-4); vUv = (c.xz + N.xz / l * (acos(clamp(N.y, -1.0, 1.0)) * r * at.w)) / 10.24;
    float ao = mix(aBake.y, aBake.x, mo), v = mix(aCol.y, aCol.x, mo); float born = iMore.w < 0.5 ? max(aCut.y == 0.0 ? 1.0 - mo : 0.0, step(0.001, iMore.z) * smoothstep(105.0, 50.0, 45.6 * fine / far)) : 0.0; ao = mix(ao, 1.0, born * uPale); ao *= mix(mix(0.40, 1.08, up), 1.1, born * 0.8 * uPale); vBake.xy = vec2(ao * iTint.a, 0.06 + 0.94 * smoothstep(0.08, 0.62, ao * iTint.a)); vCol.rgb = iTint.rgb * iTint.rgb * (0.78 + 0.44 * v); if (iMore.w > 0.5) vCol.rgb = iMore.w > 1.5 ? mix(vec3(0.085, 0.048, 0.23), vec3(0.54, 0.43, 0.86), v * v) : mix(vec3(0.12, 0.075, 0.27), vec3(0.32, 0.22, 0.54), v); vCol.rgb = mix(vCol.rgb, vec3(0.50, 0.41, 0.27) * (0.8 + 0.4 * v), uWarm * step(iMore.z + iMore.w, 0.001) * exp2(-dot(c, c) / 0.0022));
    vCol.rgb *= mix(vec3(0.62, 0.60, 1.05), vec3(1.0), smoothstep(0.1, 0.6, vBake.x)); vBake.x = 0.10 + 0.90 * vBake.x; if (iMore.w < 0.5) { vCol.rgb *= mix(vec3(1.0), vec3(0.40, 0.38, 0.52), uDusk); vBake.x = mix(vBake.x, 0.6, 0.6 * uDusk); }
    lie = smoothstep(2.2, 6.0, 2.166 * fine / far) * (0.2 + 0.8 * smoothstep(0.0028, 0.0070, r * at.w)) * (iMore.w > 0.5 ? 0.12 : smoothstep(0.2, 0.7, N.y));
  } else {
    float W = max(uBox1.x, max(uBox1.y, uBox1.z)), r = 10.0 * W * aCut.x, R = ${((4000 - 27) / 4000).toFixed(6)} * (1.0 + W * aCut.y) - 0.02 * smoothstep(0.2, 0.36, uH); p.y += r * min(uH, 0.335) + (1.0 - r) * uLift;
    // (it goes down, and into dusk, where its heaps have come up: where one is wide enough on the screen)
    tuck = smoothstep(42.0, 78.0, 45.6 * fine / length((uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz)); p.y -= 0.024 * r * tuck; tuck = max(tuck, 1.0 - r);
    vec2 X = p.xz + uMid.xz; float l = length(X), y = p.y + uMid.y, d = sqrt(max(R * R - y * y, 0.0)) - l, m = smoothstep(1.3, 0.1, d / k) * r; p.y -= 0.8 * k * m; y -= 0.8 * k * m;
    vBake.xy *= mix(1.0, 0.22, smoothstep(2.2, 0.4, d / k) * r); d = sqrt(max(R * R - y * y, 0.0)) - l + 0.002; if (d < 0.0) p.xz += X * (d / l);
    n = normalize(n + vec3(X.x, 0.0, X.y) / l * (2.2 * m * (1.0 - m) * step(0.0, d)));
    vec3 e = (uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(p, 1.0))).xyz; float far = length(e), up = abs(dot(e * (mat3(uCI) * mat3(modelMatrix)), n)) / (far * fine); lie = (uFar > 0.0 ? 0.7 * uFar * smoothstep(2.2, 6.0, 13.0 * fine / far * sqrt(clamp(up, 0.06, 1.0))) : smoothstep(2.2, 6.0, 2.166 * fine / far * sqrt(clamp(up, 0.06, 1.0)))) * smoothstep(0.55, 0.95, abs(n.y));
  }
  // near light, far dark and blue: what lies deep is dusk, but never nothing
  float y = at.y + d3Turn(q, p).y * at.w, e = exp2(-max(uH - y, 0.0) / uDeep); vBake.xy *= mix(0.30, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.50, 0.42, 1.0), vCol.rgb, 0.25 + 0.75 * e);
  vCol.rgb *= mix(vec3(1.0), vec3(0.115, 0.105, 0.23), tuck); vBake.z = lie;
}`;
// what is thin on a pore (part 3: aFrom its own middle line, aCut.x how thick) and what a pore is from afar (part 5); whole pieces of the
// wall come through here too. A thin thing is never finer than two pixels: it is drawn wider and let go into the dark by as much
const NUC_MOVE = NUC_WHOLE + `attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float W = max(uBox1.x, max(uBox1.y, uBox1.z)), w = vKind.x, px = 760.0 / distance(at.xyz, uSeat * uFine * ${(370 / 1.2).toFixed(2)}); vBake.zw = vec2(1.0, 0.0);
  float all = at.w; if (w > 2.5) at.w *= nucWhole(uH - at.y);
  if (w > 2.5 && w < 3.5) { vec3 c = d3Place(aFrom); float g = max(1.0, 1.0 / max(1e-3, aCut.x * W * at.w * px)); p = c + (p - c) * min(g, 2.5); vCol.rgb *= mix(0.45, 1.0, 1.0 / g); at.w *= smoothstep(38.0, 56.0, 0.02625 * px); }
  if (w > 4.5 && w < 5.5) at.w *= 1.0 - step(iTint.a, 0.9) * smoothstep(34.0, 54.0, 0.02625 * px);
  if (w > 4.5 && w < 5.5) at.xyz += d3Turn(q, vec3(0.0, 1.0, 0.0)) * (all - at.w) * 0.0072;   // (it shrinks on the wall, it does not sink into it)
  // (under a pore that has its lumps the dark place closes, where the wall has a hole of its own)
  vec3 P = at.xyz + d3Turn(q, p) * at.w; bool in_ = w > 1.5 && w < 2.5;
  if (w > 4.5) in_ = dot(d3Turn(q, vec3(0.0, 1.0, 0.0)), at.xyz + uMid) < 0.0; else if (w > 2.5) vCol.rgb /= max(vec3(0.02), iTint.rgb * iTint.rgb);
  // what lies deep is dark and blue, but never nothing: the bowl is full
  float e = exp2(-max(uH - P.y, 0.0) / uDeep), f = in_ ? 0.45 : 1.0;
  vBake.xy *= mix(f, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, smoothstep(0.2, 0.7, f)));
}`;
const _nucQ = new THREE.Quaternion();
const NUC_SOFT = 'void d3Body(inout Surf s, vec3 L) { s.N = vN + vV * ((vBake.w - vBake.w * vBake.w * vBake.w) * inversesqrt(dot(vV, vV))) + (vGA * (d3G.x - 0.5) + vGB * (d3G.y - 0.5)) * vBake.z; s.alb *= 1.0 + vBake.z * (1.05 * d3G.w - 0.72); }';   // (a fan rounded: vBake.w 1 at its rim, 0 in its middle, where the flat fan's normal falls short; near enough to one long. The chain's grain goes to its own mean where it would be finer than a few pixels)
const NUC_BODY = 'void d3Body(inout Surf s, vec3 L) { s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; }';
// the wall's own inside test. A place on the cut lies in the plane, so all is asked in the plane's own two directions, from the
// nucleus's middle: n, its height over the middle of the wall (uWav: the wall is no true ball, so how far out it stands there); nucD:
// n squared. Where the plane comes near a pore its hole closes like an iris (aFrom: the pore a place belongs to), so the cut meets
// no hole and its face is whole
const NUC_CUTMOVE = NUC_WHOLE + `attribute vec3 aFrom; varying vec4 vQ; uniform float uH, uDeep, uInv, uFine, uThin; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec3 o = d3Place(aFrom), a = normalize(o + uMid), v = p - o; float x = dot(v, a), d = length(v - a * x), k = 1.0 - nucWhole(uH - o.y), sg = vKind.x > 1.5 ? -1.0 : 1.0;
  if (d < 0.021 && abs(x) < 0.02 && k > 0.0) { p = o + a * mix(x, sg * ${(23.5 / 4000).toFixed(6)}, k) + (v - a * x) * max(0.0, (d - ${(52.5 / 4000).toFixed(6)} * k) / (d * (1.0 - k * ${(52.5 / 4000 / .021).toFixed(5)}))); n = normalize(mix(n, a * sg, k)); }
  vec3 P = p + uMid;
  float f = 385.0 / (uFine * length(p / uInv - uSeat)), l = smoothstep(uThin, 2.1 * uThin, f), g = max(f, 1.6e5); vQ = vec4(P.x, P.z, l * g, mix(0.30, 0.5 - 1.71e-5 * g, l)); vBake.w = 4e-6 * p.y / uInv + 3e-5; vBake.z = 0.20 * smoothstep(4.5e5, 1.1e6, f); vCol.rgb *= 1.5;
  if (vKind.x > 1.5) { float e = exp2(-max(uH - p.y, 0.0) / uDeep); vBake.xy *= mix(0.45, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, 0.62)); }
}`;
const NUC_IN = `varying vec4 vQ; uniform float uInv, uH; uniform vec3 uMid; uniform highp sampler2D uWav; float nucD;
float d3In(vec3 d, vec3 N) { vec2 p = vQ.xy + d.xz * uInv; float h = uH + uMid.y, s = dot(p, p) + h * h, n = 0.5 * (s + s * texture2D(uWav, p * inversesqrt(s) * ${(1 / 1.8).toFixed(5)} + 0.5).x) - 0.5; nucD = n * n; return step(nucD, 4.2e-5); }`;
// (on the cut: two thin membranes, a step lighter than the skin, and the violet space between them, darkest in its middle; far off,
// where a membrane would be finer than two pixels, one even violet)
const NUC_CUTBODY = `void d3Body(inout Surf s, vec3 L) {
  if (d3Cut > 0.5) { float k = clamp(nucD * vQ.z + vQ.w, 4e3 * nucD, 0.66); k -= vBake.z * max(0.0, 1.0 - 2.2e11 * (nucD - 2.6e-5) * (nucD - 2.6e-5)); s.alb = vec3(k * vec2(0.54, 0.40), k); s.wet = 0.0; s.glow = vec3(0.018, 0.013, 0.034); gl_FragDepth -= vBake.w; }   // (of all the back faces that draw one place of the cut the nearest one has it)
  else s.alb *= d3G.w;
}`;
// the grain of all things in here: the look's own tiles, but number 2 the chain in its heaps from above, 3 the felt inside the wall, 4 a pore
// from above; w: how light a place is (2/3: as painted), z: how open
function nucGrain() {
  const G = D3.u.uGrain.value; if (!G.isDataArrayTexture) return G;
  const M = G.image.width, N = 512, one = 4 * N * N, d = new Uint8Array(8 * one), g = G.image.data, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  // (the look's own two, twice as fine)
  for (const k of [6, 7]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = (x + .5) * M / N - .5, b = (y + .5) * M / N - .5, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, p = (r, s) => 4 * ((k * M + ((j + s + M) % M)) * M + ((i + r + M) % M)), A = p(0, 0), B = p(1, 0), C = p(0, 1), D = p(1, 1), o = 4 * ((k * N + y) * N + x); for (let e = 0; e < 4; e++) d[o + e] = (g[A + e] * (1 - u) + g[B + e] * u) * (1 - v) + (g[C + e] * (1 - u) + g[D + e] * u) * v; }
  for (const [k, name] of [[2, 'nuc.chain.nrm'], [4, 'nuc.dot.nrm'], [3, 'nuc.felt.nrm']]) {
    x.drawImage(FORMS.tex(name).image, 0, 0, N, N); const p = x.getImageData(0, 0, N, N).data, o = k * one;
    for (let i = 0; i < one; i += 4) { d[o + i] = 255 - p[i]; d[o + i + 1] = p[i + 1]; const b = p[i + 2]; d[o + i + 2] = k === 4 ? 255 : b; d[o + i + 3] = k === 4 ? b : k === 2 ? Math.round(255 * (.30 + .95 * b / 255) / 1.5) : k === 3 ? Math.round((.62 * 255 + .70 * b) / 1.5) : 170; }
  }
  for (const k of [6, 7]) for (let i = k * one; i < (k + 1) * one; i += 4) { d[i + 3] = Math.round((.8 * 255 + .4 * d[i + 2]) / 1.5); d[i + 2] = 255; }
  const t = new THREE.DataArrayTexture(d, N, N, 8); for (const k of ['format', 'type', 'wrapS', 'wrapT', 'minFilter', 'magFilter', 'generateMipmaps']) t[k] = G[k]; t.anisotropy = 4; t.name = 'nucleus grain'; t.needsUpdate = true; return t;
}
// where your eyes are, model units from the focus (u: a view unit): round you the seat, on a page the camera with its slow turn
const nucEye = (xr, Z, u, out) => { const a = -diveAz(Z) * Math.PI / 180, c = 3.5 * Math.cos(55 * Math.PI / 180); out[0] = xr ? 0 : c * Math.sin(a) * u; out[1] = (xr ? DNA_SEAT[1] : 3.5 * Math.sin(55 * Math.PI / 180)) * u; out[2] = (xr ? DNA_SEAT[2] : c * Math.cos(a)) * u; return out; };
// a few copies out of many: the card is given only those there now. For every step of the fall (NUC_STEP decades) their list is
// made at the load, all lists one behind the other in the same arrays, and a step's geometry reads its own part: nothing is
// written again on the way
const NUC_STEP = .12;
function nucRun(name, src, items, at, mat, order, all = null) {   // (all(copy, Z): a step's list holds whatever is there at any moment of it (the windows hide the rest), the nearest first by this distance)
  const n = items.length, tris = src.userData.tris, L = [], G = []; if (!n) return null; let top = -99, end = 99; for (const e of items) { top = Math.max(top, e[1]); end = Math.min(end, e[2]); }
  const N = Math.ceil((top - end) / NUC_STEP), from = []; for (let b = 0; b < N; b++) { const m = top - (b + .5) * NUC_STEP, h = all ? NUC_STEP / 2 : 0; from.push(L.length); for (const e of items) if (e[1] >= m - h && e[2] <= m + h) L.push(e); if (all) { const d = new Map(L.slice(from[b]).map(e => [e, all(e[0], m)])); L.push(...L.splice(from[b]).sort((p, q) => d.get(p) - d.get(q))); } } from.push(L.length); if (!L.length) return null;
  const A = {}; for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * L.length); L.forEach((e, j) => a.set(fn(e[0], e), w * j)); A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
  for (let b = 0; b < N; b++) { const g = new THREE.InstancedBufferGeometry(); g.name = `${name} ${b}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], from[b] * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = from[b + 1] - from[b]; G.push(g); }
  const q = new THREE.Mesh(G[0], mat(G[0])); q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  return { q, G, n, tris, has: (i, Z) => { const b = Math.floor((top - Z) / NUC_STEP); return b >= 0 && b < N && L.slice(from[b], from[b + 1]).some(e => e[0] === i); }, mid: Z => top - (Math.floor((top - Z) / NUC_STEP) + .5) * NUC_STEP, at(Z) { const b = Math.floor((top - Z) / NUC_STEP); q.visible = b >= 0 && b < N && G[b].instanceCount > 0; if (q.visible) q.geometry = G[b]; } };
}
const NUC_LOAD = {
  cut: Object.assign([[0, .02, .03, .07, .11, .18, .27, .36, .38, .37, .36, .33, .3, .28, .26, .24, .24, .26, .25, .26, .28, .2, .12, .09, .04, 0, 0], [.04, .08, .15, .25, .36, .45, .59, .69, .69, .76, .82, .72, .54, .53, .57, .57, .57, .48, .4, .35, .31, .29, .24, .2, .18, .1, 0]], { z: -5.1 }),
  skin: Object.assign([[0, .01, .01, .02, .02, .03, .03, .06, .08, .13, .18, .16, .13, .1, .07, .06, .03, .02, .01, .02, .01, .01, .01, 0, 0, 0, .01, 0, 0, 0, 0, 0, 0], [0, .01, .01, .02, .02, .03, .04, .07, .1, .15, .21, .19, .15, .12, .1, .09, .05, .03, .02, .03, .02, .02, .01, 0, 0, 0, .01, 0, 0, 0, 0, 0, 0]], { z: -4.5 }),
  bed: Object.assign([[0, 0, 0, 0, 0, 0, .01, .01, .03, .05, .1, .16, .22, .27, .32, .36, .4, .44, .48, .51, .55, .57, .59, .61, .62, .62, .59, .58, .58, .56, .56, .39, 0], [0, 0, 0, 0, 0, 0, .01, .01, .03, .06, .11, .18, .26, .34, .44, .52, .59, .65, .73, .88, .88, .84, .85, .84, .84, .77, .72, .68, .67, .66, .68, .5, 0]], { z: -4.5 }),
};
SETS.nucleus = function (K) {
  const set = K.newSet('nucleus'), Lkey = DIVE_LKEY.nucleus, L = ZL(Lkey), INV = { value: 1 }, OFF = -7.62;
  let P = [], cutM = null;
  // a mesh of the file as a crowd of one, so that all share one program; its patches of 32 lie from the top down: lo, hi, their
  // lowest and highest corner (of the part each belongs to)
  const one = g => { const o = new THREE.InstancedBufferGeometry(); o.index = g.index; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); const put = (k, a, w, n) => o.setAttribute(k, new THREE.InstancedBufferAttribute(a, w, n)); put('iPos', new Float32Array([0, 0, 0, 1]), 4); put('iQuat', new Int16Array([0, 0, 0, 32767]), 4, true); put('iTint', new Uint8Array([255, 255, 255, 255]), 4, true); put('iWin', new Float32Array([99, -99]), 2); o.instanceCount = 1; o.userData = Object.assign({}, g.userData); o.boundingSphere = g.boundingSphere; return o; };
  // where its patches of 32 triangles lie: from the top down, as the file has them (lo, hi: the lowest and the highest corner, of the
  // part each belongs to; both only fall), and a second list of the same ones from the focus out (near: how far each begins)
  const heights = g => {
    const I = g.index.array, A = g.attributes, [b0, b1] = g.userData.box, W = Math.max(...b1), at = (a, i, k) => { const v = a.array[3 * i + k]; return b0[k] + (a.normalized ? v / 65535 : v) * b1[k]; }, n = Math.ceil(I.length / 96), lo = new Float32Array(n), hi = new Float32Array(n), d = new Float32Array(n), far = new Float32Array(n), own = new Float32Array(3 * n);
    for (let c = 0; c < n; c++) { let a = 9, b = -9, e = 9, x = 0; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) { const v = I[i], R = A.aCut ? A.aCut.array[2 * v] / 32767 * W : 0, m = at(R > 0 ? A.aFrom : A.position, v, 1); a = Math.min(a, m - R); b = Math.max(b, m + R); const q = Math.hypot(at(A.position, v, 0), at(A.position, v, 1), at(A.position, v, 2)); e = Math.min(e, q); x = Math.max(x, q); } far[c] = x; lo[c] = own[3 * c] = a; hi[c] = own[3 * c + 1] = b; d[c] = own[3 * c + 2] = e; }
    for (let c = 1; c < n; c++) lo[c] = Math.min(lo[c], lo[c - 1]); for (let c = n - 2; c >= 0; c--) hi[c] = Math.max(hi[c], hi[c + 1]);
    const gone = c => far[c] < .054, O = Array.from({ length: n - 1 }, (_, i) => i).sort((p, q) => gone(q) - gone(p) || d[p] - d[q]), past = O.filter(gone).length, J = new I.constructor(96 * (n - 1)), near = Float32Array.from(O, (i, k) => (k < past ? 0 : d[i])); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k));   // (the last patch, a short one and the lowest of all, is left out)
    return { n, lo, hi, own, all: I.length, near, past, index: new THREE.BufferAttribute(J, 1) };
  };
  const first = (a, n, h) => { let l = 0, r = n; while (l < r) { const m = (l + r) >> 1; if (a[m] < h) r = m; else l = m + 1; } return l; };   // (of a falling list, the first under h)
  const within = (a, r) => { let l = 0, q = a.length; while (l < q) { const m = (l + q) >> 1; if (a[m] <= r) l = m + 1; else q = m; } return l; };
  const outward = (g, H) => { const o = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(H.index); o.instanceCount = 1; o.userData = g.userData; o.boundingSphere = g.boundingSphere; return o; };
  const mesh = (name, geo, mat, order) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; m.visible = false; m.renderOrder = order; set.group.add(m); set.mats.push(m.material); set.prime.push(geo); return m; };
  // the one plain material (its two uniforms by thing: how large its grain is, how deep)
  let grain = null; const plain = (geo, k, deep) => D3.mat('dry', { geo, gloss: true, crowd: true, morph: false, grain: true, grainUv: true, move: NUC_MOVE, body: NUC_BODY, uniforms: { ...NUC_U, uGrain: { value: grain }, uGrainK: { value: k }, uGrainA: { value: deep } } });
  const chrom = geo => { const m = D3.mat('dry', { geo, crowd: true, morph: false, grain: true, grainUv: true, move: NUC_CHROM, body: NUC_SOFT, uniforms: { ...NUC_U, uGrain: { value: grain }, uGrainK: { value: 64 }, uGrainA: { value: 1 } } }); m.defines.D3_GROWN = 1; return m; };
  const range = (m, a, b) => { m.visible = b > a; if (b > a) m.geometry.setDrawRange(a, b - a); };
  // what is drawn: between the plane and the dark (from the top down), or all this side of the haze (from the focus out),
  // whichever is less
  const HAZE = 14.2, reach = Z => HAZE * Math.pow(10, Z) / 2 / NUC_R;
  // a mesh of chromatin, its patches of 32 triangles from the focus out: those are drawn that lie this side of the haze, and a third further (it is
  // measured from your seat, and in AR a patch that ends before the haze does shows its corners)
  const bed = (name, from, to, order) => {
    const src = FORMS.geo(name), g = one(src), I = src.index.array, A = src.attributes.position, [b0, b1] = src.userData.box, at = (i, k) => b0[k] + (A.normalized ? A.array[3 * i + k] / 65535 : A.array[3 * i + k]) * b1[k], n = Math.ceil(I.length / 96), near = new Float32Array(n);
    for (let c = 0; c < n; c++) { let e = 9; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) e = Math.min(e, Math.hypot(at(I[i], 0), at(I[i], 1), at(I[i], 2))); near[c] = e; }
    const O = Array.from({ length: n - (I.length % 96 ? 1 : 0) }, (_, i) => i).sort((p, q) => near[p] - near[q]), J = new I.constructor(96 * O.length), N = Float32Array.from(O, c => near[c]); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k)); g.setIndex(new THREE.BufferAttribute(J, 1));
    const m = mesh(name, g, chrom(g), order); let live = 0;
    return { name, m, at(Z) { const c = Z > from || Z <= to ? 0 : 96 * within(N, 1.35 * reach(Z)); range(m, 0, c); live = c / 3; }, counts: () => ({ draws: live ? 1 : 0, tris: live }), hide() { m.visible = false; live = 0; } };
  };
  // a level of a lump tree as one geometry: every lump a fan of `sides` triangles (nothing of it but the numbers its vertices read). fill: a level whose lumps lie
  // in it as a dark filling (half their size), so that no heap is seen through
  const fans = (name, l, sides, fill, top = 3) => {
    const A = FORMS.crowd(`${name}.${l}`), up = l < top ? FORMS.crowd(`${name}.${l + 1}`) : null, B = fill ? FORMS.crowd(`${name}.${fill}`) : null, N = A.n + (B ? B.n : 0), root = (c, i, k) => { for (; k < top; k++) { i = c.win[2 * i]; c = FORMS.crowd(`${name}.${k + 1}`); } return i; }, hash = v => { v = Math.sin(v * 12.9898) * 43758.5453; return v - Math.floor(v); };
    const S = [], first = [0]; for (let j = 0; j < N; j++) { S.push(j >= A.n ? 9 : sides(Math.hypot(A.pos[4 * j], A.pos[4 * j + 1], A.pos[4 * j + 2]))); first.push(first[j] + S[j] + 1); } const n = first[N], T = n - N;
    const pos = new Float32Array(3 * n), from = new Float32Array(3 * n), nn = new Int16Array(2 * n), uv = new Uint8Array(2 * n), col = new Uint8Array(4 * n), bake = new Uint8Array(4 * n), kind = new Uint8Array(4 * n), cut = new Float32Array(2 * n), ax = new Int8Array(4 * n), idx = new Uint32Array(3 * T);
    const far = Array.from({ length: N }, (_, j) => j).sort((p, q) => (p >= A.n) - (q >= A.n) || (p < A.n ? A.pos[4 * q + 1] - A.pos[4 * p + 1] : p - q)); let f = 0;   // (drawn from the top down: what lies under them is hidden before it is shaded)
    for (const j of far) {
      const b = j >= A.n, c = b ? B : A, i = b ? j - A.n : j, o = !b && up ? c.win[2 * i] : -1, t = c.tint, g = root(c, i, b ? fill : l), P = c.pos, U = up && up.pos, s = S[j], K = 1.04 / Math.cos(Math.PI / s), r = P[4 * i + 3] * NUC_NM * (b ? .46 : K), R = b ? r : o >= 0 ? U[4 * o + 3] * NUC_NM * K : 0;
      for (let e = 0; e <= s; e++) {   // (corners not quite where a regular one has them: no lump reads as a hexagon)
        const v = first[j] + e, h = j * 11 + e, a = 2.4 * (o >= 0 ? o : i) + (e + .3 * (hash(h) - .5)) / s * 2 * Math.PI, w = e ? 124 * (.94 + .06 * hash(h + .5)) : 0; for (let k = 0; k < 3; k++) { pos[3 * v + k] = P[4 * i + k] * NUC_NM; from[3 * v + k] = (o >= 0 ? U[4 * o + k] : P[4 * i + k]) * NUC_NM; }
        nn[2 * v + 1] = 32767; uv[2 * v] = Math.round(127.5 + w * Math.cos(a)); uv[2 * v + 1] = Math.round(127.5 + w * Math.sin(a));
        col[4 * v] = b ? 90 : t[4 * i + 1]; col[4 * v + 1] = b ? 90 : o >= 0 ? up.tint[4 * o + 1] : t[4 * i + 1]; bake[4 * v] = b ? 64 : t[4 * i]; bake[4 * v + 1] = b ? 64 : o >= 0 ? up.tint[4 * o] : t[4 * i]; bake[4 * v + 2] = e ? 0 : 255; bake[4 * v + 3] = t[4 * i + 2];
        kind[4 * v] = 8; kind[4 * v + 2] = 32 * 7 + 2; kind[4 * v + 3] = g; cut[2 * v] = r; cut[2 * v + 1] = R; for (let k = 0; k < 3; k++) ax[4 * v + k] = c.quat[4 * i + k] / 32767 * 127; ax[4 * v + 3] = b ? 127 : c.quat[4 * i + 3] / 32767 * 127;
      }
      for (let e = 0; e < s; e++, f += 3) { idx[f] = first[j]; idx[f + 1] = first[j] + 1 + e; idx[f + 2] = first[j] + 1 + (e + 1) % s; }
    }
    const g = new THREE.BufferGeometry(), put = (k, z, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, z, norm)); put('position', 3, pos); put('aFrom', 3, from); put('aN', 2, nn, true); put('aUv', 2, uv, true); put('aCol', 4, col, true); put('aBake', 4, bake, true); put('aKind', 4, kind, true); put('aCut', 2, cut); put('aAx', 4, ax, true);
    g.name = `${name} ${l}`; g.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(idx) : idx, 1)); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: T }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2); return g;
  };
  // the piece round the focus, bead by bead at last: one mesh a level, each from its own Z on
  const near = () => {
    // (from, to, level, corners of a bead by how far it lies from the focus: the finest twice, rounder close by; on a page, which can bear it, sooner)
    const T = [[-6.55, OFF, 0, d => (d < 150 ? 11 : d < 240 ? 8 : 7)], [-6.11, -6.55, 0, d => (d < 100 ? 10 : d < 170 ? 7 : d < 250 ? 6 : 5)], [-5.80, -6.11, 1], [-5.54, -5.80, 2], [-5.25, -5.54, 3]], M = T.map(([a, b, l, sides]) => {
      const src = fans('nuc.near', l, sides || (() => 7), l < 2 ? 2 : 0), g = one(src); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(new Uint8Array([200, 180, 216, 255]), 4, true)); g.setAttribute('iWin', new THREE.InstancedBufferAttribute(new Float32Array([l ? a : -6.11, b]), 2)); g.setAttribute('iMore', new THREE.InstancedBufferAttribute(new Float32Array(4), 4));
      const m = mesh(`nuc.near ${a < -6.5 ? 'close' : l}`, g, chrom(g), 1); m.material.uniforms.uMid = { value: new THREE.Vector3() }; return { m, a, b, tris: src.userData.tris };
    });
    return { m: M[0].m, at(Z) { const e = DIVE.xr ? -6.55 : -6.2; for (const [i, q] of M.entries()) { q.m.visible = Z <= (i ? q.a : e) && Z > (i === 1 ? e : q.b); if (q.m.visible) { q.m.quaternion.setFromAxisAngle(_dnaUp, dnaYaw() * Math.PI / 180); q.m.material.uniforms.uMid.value.copy(NUC_U.uMid.value).applyQuaternion(_nucQ.copy(q.m.quaternion).conjugate()); } } }, counts: () => { const q = M.find(q => q.m.visible); return { draws: q ? 1 : 0, tris: q ? q.tris : 0 }; }, hide() { for (const q of M) q.m.visible = false; } };
  };
  // copies of a lump tree: each at the lump size its own width on the screen asks for (px: from where on each level is drawn, finest first; nm: how wide
  // one is). more(i): its iMore; o.tint: a colour for all; o.page: on a page that much sooner; o.gone: how far under the plane one is when it has gone
  const clumps = (name, tree, nm, px, more, o = {}) => {
    const c = FORMS.crowd(name), G = px.map((_, l) => fans(tree, l, () => [7, 8, 8, 7][l + 4 - px.length], o.fill && l < 2 ? 2 : 0, px.length - 1)), R = [], E = [0, 0, 0], W = nm / 4000 * 370;
    for (const xr of [true, false]) {
      const I = px.map(() => []), wide = W * (xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5);
      const off = (i, Z) => { const e = nucEye(xr, Z, Math.pow(10, Z) / 2 / NUC_R, E); return Math.hypot(e[0] - c.pos[4 * i], e[1] - c.pos[4 * i + 1], e[2] - c.pos[4 * i + 2]); };
      for (let i = 0; i < c.n; i++) {
        const at = px.map(() => null), x = c.pos[4 * i], y = c.pos[4 * i + 1], z = c.pos[4 * i + 2], s = c.pos[4 * i + 3], k = more(i)[0], low = c.tint[4 * i + 3] < 200 && o.fill; let end = null;
        for (let Z = -4.9; Z > OFF && end === null; Z -= .03) {
          const u = Math.pow(10, Z) / 2 / NUC_R, h = y + k * Math.min(nucH(Z), .335), e = nucEye(xr, Z, u, E), P = wide * s / Math.max(1e-6, Math.hypot(e[0] - x, e[1] - h, e[2] - z));
          if (o.gone && y > nucH(Z) - o.gone) { end = Z; continue; } if (Math.hypot(x, h, z) - .03 > (xr ? low ? 5.5 : 9.5 : 4.4) * u || (xr && z - .035 > 3.5 * u)) { if (at.some(v => v !== null) || Z < -6.6) end = Z; continue; }
          px.forEach((q, l) => { if (at[l] === null && P >= q * (xr || l === px.length - 1 ? 1 : o.page || 1)) at[l] = Z; });
        }
        if (end === null) end = OFF; px.forEach((_, l) => { if (at[l] === null) return; const b = Math.max(end, ...at.slice(0, l).filter(v => v !== null)); if (at[l] > b) I[l].push([i, at[l], b]); });
      }
      const arrays = { iPos: [4, i => c.pos.subarray(4 * i, 4 * i + 4)], iQuat: [4, i => c.quat.subarray(4 * i, 4 * i + 4), c.quat.constructor, true], iTint: [4, i => o.tint || c.tint.subarray(4 * i, 4 * i + 4), c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]], iMore: [4, more] };
      px.forEach((_, l) => { const r = nucRun(`${tree} ${l}${xr ? '' : ' page'}`, G[l], I[l], arrays, chrom, 1, off); if (r) { r.xr = xr; R.push(r); set.group.add(r.q); set.mats.push(r.q.material); set.prime.push(...r.G); } });
    }
    return { m: R[0].q, at(Z) { for (const r of R) if (r.xr === !!DIVE.xr) r.at(Z); else r.q.visible = false; }, counts: () => dnaSum(R), hide() { for (const r of R) r.q.visible = false; }, R };
  };
  // the wall's patches once few of them are left: a list for every .08 decades, first those the plane is in (or nearly), then those
  // wholly under it; none that lies over it or behind the haze. All lists in one index: only the range drawn moves
  const steps = (u, H) => {
    const I = u.index.array, D = .08, top = -5.9, L = [], at = [[], []]; for (const xr of [1, 0]) for (let Z = top; Z > -7.7; Z -= D) { const h0 = nucH(Z), h1 = nucH(Z - D), r = reach(Z), A = [], B = []; for (let c = 0; c < H.n; c++) if (H.own[3 * c] < h0 && H.own[3 * c + 2] < r) (H.own[3 * c + 1] > h1 - nucBand(xr, Z) ? A : B).push(c); const q = [L.length * 96]; L.push(...A); q.push(L.length * 96); L.push(...B); q.push(L.length * 96); at[xr].push(q); }
    const J = new I.constructor(96 * L.length); L.forEach((c, k) => J.set(I.subarray(96 * c, Math.min(I.length, 96 * c + 96)), 96 * k)); H = Object.assign({}, H, { index: new THREE.BufferAttribute(J, 1) });
    return { top, g: outward(u, H), w: outward(u, H), at: Z => at[DIVE.xr ? 1 : 0][Math.min(at[0].length - 1, Math.max(0, Math.floor((top - Z) / D)))] };
  };
  const wall = () => {
    const src = FORMS.geo('nuc.shell'), H = heights(src), g = one(src), u = one(src), W = steps(u, H), whole = mesh('nuc.shell', g, plain(g, 88, .34), 3); let live = [0, 0]; set.prime.push(W.g, W.w);
    const wv = new THREE.DataTexture(Uint16Array.from(FORMS.crowd('nuc.waves').pos, v => THREE.DataUtils.toHalfFloat(v)), 96, 96, THREE.RedFormat, THREE.HalfFloatType); wv.minFilter = wv.magFilter = THREE.LinearFilter; wv.needsUpdate = true;
    cutM = D3.mat('dry', { geo: u, gloss: true, morph: false, crowd: true, grain: true, grainUv: true, cut: 'cap', inside: NUC_IN, move: NUC_CUTMOVE, body: NUC_CUTBODY, uniforms: { ...NUC_U, uWav: { value: wv }, uInv: INV, uHollow: { value: new THREE.Vector2(1, 1) }, uGrain: { value: grain }, uGrainK: { value: 88 }, uGrainA: { value: .34 } } });
    const cut = mesh('nuc.shell cut', u, cutM, 4);
    return {
      at(Z, h) {
        const a = 96 * first(H.lo, H.n, h), b = Math.max(a, 96 * first(H.hi, H.n, h - nucBand(DIVE.xr, Z)));
        if (H.hi[0] < h) { whole.geometry = g; range(cut, 0, 0); range(whole, 0, H.all); live = [0, H.all / 3]; } else if (Z < W.top) { const q = W.at(Z); cut.geometry = W.g; whole.geometry = W.w; range(cut, q[0], q[1]); range(whole, q[1], q[2]); live = [(q[1] - q[0]) / 3, (q[2] - q[1]) / 3]; } else { cut.geometry = u; whole.geometry = g; range(cut, a, b); range(whole, b, H.all); live = [(b - a) / 3, (H.all - b) / 3]; }
      },
      m: whole, counts: () => ({ draws: (live[0] > 0) + (live[1] > 0), tris: live[0] + live[1] }), hide() { cut.visible = whole.visible = false; live = [0, 0]; },
    };
  };
  // what is thin on the pores (levels 0 and 1, the basket where its side of the wall is turned your way) and what they are from afar (2
  // and 3), of that also one on the inner face; the pores' bodies are clumps (above). px: from which width on the screen on
  const pores = () => {
    const c = FORMS.crowd('nuc.pores'), R = [], q = new THREE.Quaternion(), X = new THREE.Quaternion(1, 0, 0, 0), px = [300, 75, 13, 1.5], SIZE = 105 / 4000, E = [0, 0, 0];
    // I[level]: [[copy (+ c.n: its inner side), from, to], ..]
    const runs = xr => {
      const I = px.map(() => []), last = new Map(), D = NUC_STEP, put = (l, id, Z) => { const k = 65536 * l + id, r = last.get(k), a = px[l] < 5 ? D * .75 : D / 2; if (r && r[2] < Z + D) r[2] = Z - a; else { const e = [id, Z + a, Z - a]; last.set(k, e); I[l].push(e); } }, F = set.F;
      // (a list holds for a whole step: what the plane has not passed at its beginning)
      for (let Z = -4.3; Z > -7.5; Z -= D) {
        const u = Math.pow(10, Z) / 2 / NUC_R, h0 = nucH(Z + D / 2), e = nucEye(xr, Z, u, E), reach = 12.5 * u, wide = SIZE * 370 * (xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5);
        for (let i = 0; i < c.n; i++) {
          const x = c.pos[4 * i], y = c.pos[4 * i + 1], z = c.pos[4 * i + 2]; if (y + .0185 > h0 || x * x + y * y + z * z > reach * reach) continue;
          const d0 = e[0] - x, d1 = e[1] - y, d2 = e[2] - z, d = Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2), P = wide / d, f = (x + F[0]) * d0 + (y + F[1]) * d1 + (z + F[2]) * d2;
          if (P >= px[0]) put(0, i, Z); else if (P >= px[1] && f < .004 && !(xr && z > 3.5 * u)) put(1, i, Z); if (P > 135 && c.tint[4 * i + 3] < 230) continue;   // (by then the dark place of one with a real hole has closed)
          if (f > -.13 * d && P >= px[3]) put(P >= px[2] ? 2 : 3, i, Z); if (f < .008 && P >= 6) put(P >= px[2] ? 2 : 3, i + c.n, Z);
        }
      } return I;
    };
    const turned = i => q.set(c.quat[4 * i], c.quat[4 * i + 1], c.quat[4 * i + 2], c.quat[4 * i + 3]).normalize(), wide = !(c.quat instanceof Float32Array) ? 32767 : 1;
    const arrays = { iPos: [4, i => (i < c.n ? c.pos.subarray(4 * i, 4 * i + 4) : [c.pos[4 * (i - c.n)], c.pos[4 * (i - c.n) + 1], c.pos[4 * (i - c.n) + 2], 1])], iQuat: [4, i => (i < c.n ? c.quat.subarray(4 * i, 4 * i + 4) : turned(i - c.n).multiply(X).toArray().map(x => Math.round(x * wide))), c.quat.constructor, wide > 1], iTint: [4, i => { const t = c.tint.subarray(4 * (i % c.n), 4 * (i % c.n) + 4); return i < c.n ? t : [t[0] * .90, t[1] * .90, t[2] * .92, t[3]]; }, c.tint.constructor, true], iWin: [2, (i, e) => (e[3] ? [99, -99] : [e[1], e[2]])] };
    for (const xr of [true, false]) runs(xr).forEach((I, l) => {
      const few = l < 3; if (few) for (const e of I) e.push(1);   // (nucRun gives out only what is there; they grow by their own width in NUC_MOVE)
      const r = (few ? nucRun : dnaRun)(`nuc.pores ${l}${xr ? '' : ' page'}`, FORMS.geo(c.of, l), I, arrays, g => plain(g, l > 1 ? 1 : 128, l > 1 ? 1 : .3), 1); if (r) { r.xr = xr; R.push(r); set.group.add(r.q); set.mats.push(r.q.material); set.prime.push(...r.G); }
    });
    return { at(Z) { for (const r of R) if (r.xr === !!DIVE.xr) r.at(Z); else r.q.visible = false; }, counts: () => dnaSum(R), hide() { for (const r of R) r.q.visible = false; }, R };
  };
  const FROM = -4.2, ease = (Z, a, b) => { const x = Math.min(1, Math.max(0, (a - Z) / (a - b))); return x * x * (3 - 2 * x); };
  return Object.assign(set, {
    L, Lkey, child: diveChild('nucleus'), files: ['nucleus'], far: null, prime: [], labels: [], mats: [],
    build() {
      grain = nucGrain(); NUC_U.uMid.value.set(...set.F);
const H = FORMS.crowd('nuc.heaps'), dull = [255, 255, 255, 255];
      P = [bed('nuc.bed', -5.09, OFF, 2), near(), clumps('nuc.heaps', 'nuc.heap', 240, [1200, 600, 250, 100], i => [H.win[2 * i + 1], H.win[2 * i], 44 / 4000, 0], { fill: true, page: .85 }), wall(), pores(),
        clumps('nuc.pores', 'nuc.body', 105, [480, 200, 72], () => [0, 0, 0, 2], { tint: dull, gone: .0185 }), clumps('nuc.ribos', 'nuc.ribo', 28, [19], () => [0, 0, 0, 1], { tint: dull, gone: .004 })];
      return false;
    },
    update(S) {
      const Z = S.dz, h = nucH(Z), s = Math.pow(10, L - Z);
      NUC_U.uHaze.value.copy(D3.u.uHaze.value); if (DIVE.ar) NUC_U.uHaze.value.x = 0; NUC_U.uH.value = h; NUC_U.uLift.value = .03 * (1 - ease(Z, -6.2, -6.34)); NUC_U.uDusk.value = ease(Z, -6.2, -6.6); NUC_U.uPale.value = DIVE.xr ? .75 : .35; NUC_U.uThin.value = DIVE.xr ? 1.7e5 : 1e5; NUC_U.uFar.value = 1 - ease(Z, -5.72, -5.9); P[0].m.material.uniforms.uGrainK.value = Z > -5.9 ? 64 / 6 : 64; NUC_U.uDeep.value = .06 + .3 * h; INV.value = 1 / s; NUC_U.uFine.value = 1.2 / (370 * s);
      NUC_U.uWarm.value = .75 * ease(Z, -5.85, -6.2); NUC_U.uHand.value = Math.min(1, Math.max(0, (-6.16 - Z) / .26));
      for (const p of P) if (Z > FROM || Z <= OFF) p.hide(); else p.at(Z, h);
    },
    // round you, all counted in pictures of 150 x 157 at every .1 decades: the wall's cut band (every triangle, hidden ones too: a
    // cut thing hides nothing early) and the rest as the depth lets it through, the chromatin's lumps with its bed, the pores with the skin;
    // what shows of each, and how often it is drawn
    load(Z) {
      const at = (T, k) => { const x = Math.min(T[0].length - 1.001, Math.max(0, (T.z - Z) * 10)), i = Math.floor(x); return T[k][i] + (T[k][i + 1] - T[k][i]) * (x - i); };
      return [['cap', NUC_LOAD.cut, cutM], ['none', NUC_LOAD.skin, P[3].m.material], ['none', NUC_LOAD.bed, P[0].m.material]].map(([cut, T, m], i) => { const share = Math.max(0, at(T, 0)), all = Math.max(0, at(T, 1)); return Object.assign({ family: 'dry', name: ['nuc.shell cut', 'nuc.shell', 'nuc.bed'][i], share, over: share > 1e-3 ? all / share : 1, ops: D3.ops(m).f }, i ? null : { cut }); }).filter(r => r.share > 0);
    },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of P) { const q = p.counts(); c.draws += q.draws; c.tris += q.tris; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.nucleus, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
