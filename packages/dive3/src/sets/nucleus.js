// All the way in 3, the nucleus (Z -4.4 to -7.5): the envelope with its pores, opened from the top by the plane, and in it the
// chromosomes, places that fill it and lie against each other, number 4 the pale warm one: clumps of one beaded chain, two deep, over a
// dark ground. Models: models/nucleus.mjs, nucleus-chrom.mjs, nucleus-crumb.mjs (a unit the nucleus's radius, from the focus). Look: 04-cell.md, 4 and 7; notes/S8.md.
// Only the envelope's wall has the cut's material, and of it only the band the plane is in. The filling is never cut: its top goes
// down with the plane. A pore goes as a whole before the plane comes to it.
// The chromatin is one material that gets clearer: the ground wears the clumps' picture from afar; each clump rises out of it as a relief
// that wears a picture of its own beads; round the focus one relief wears the picture of the very beads that take its place; then the DNA itself.
const NUC_R = 4e-6, NUC_NM = 1 / 4000, nucBand = (xr, Z) => (!xr || Z < -6.24 ? .36 : Z < -5.98 ? .2 : .12);   // (how far under the plane the wall needs the cut's material: a line of sight that enters between its skins must leave them within it; from afar sooner than close by or on a page, where you look down along the wall)
const nucSink = Z => { const x = Math.min(1, Math.max(0, (-5.45 - Z) / .30)); return x * x * (3 - 2 * x); };   // (how far the ground round the focus has sunk from the plane down to the DNA)
const nucH = Z => Math.min(.4 * Math.pow(10, Z) / 2, 2.27e-6) / NUC_R;   // (the plane over the focus, model units: PL.slab's cut)
// uH: that height; uDeep: how fast it gets dark under the plane; uFine: how fine a pixel is; uEye: where your eyes are (nucEye)
const NUC_U = { uH: { value: 1 }, uDeep: { value: .07 }, uFine: { value: 1e-3 }, uMid: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3() }, uHand: { value: 0 }, uThin: { value: 1e5 }, uDusk: { value: 0 }, uFill: { value: 0 }, uLift: { value: 0 }, uGone: { value: 1e4 }, uSink: { value: 0 }, uWarm: { value: 0 }, uHaze: { value: new THREE.Vector4() } };   // (uHaze: the look's own, but none in AR: before your room the far end of things thins out in its own colour, it does not go dark)
// All chromatin, one text; its pictures (nucGrain) hold the normal, how open a place is and, so that every outline is the beads' own, where
// something is (vKind.y: from where on: 0.5 its edge, nearer 1 only its middle). The bed (part 0) and the clumps on it (part 9) go down with
// the plane (once that is inside the wall's dome), a place by as much as it says itself (aCut.x a tenth of it, iQuat.z; none round the
// focus, which sinks from Z -5.45 to -5.75, uSink, until the piece round the DNA stands in a hollow). Where the wall stands at that height the bed ends: what lies further out is drawn in under its inner face, and along the wall it leaves a moat, in which the pores' baskets hang.
// A clump: a net whose corners are a row of the table uForm (aCut.x: which one; nanometres), turned to face where you sit; iQuat: how it
// lies on its picture, its make (a 32nd each; the last two are ribosomes), its ride, how far the wall is from a true ball there. It grows out of the
// bed from its middle (iPos.w below 0: born here, not only come nearer).
// A bead (part 8) is a flattened ball drawn as a card of two triangles that faces your eye and wears a ball's picture (NUC_BALL): aUv a corner's
// place on its face (0.5 its middle), aAx its upright and how flat, aCut its radius. The sheet (part 10): the beads round the focus as one relief, and once they are there (uFill) the dark behind them, which sinks away as they go into dusk.
// uHand: how far the DNA's own beads have been bared (their twins, aBake.w, grow thin from the focus out). uDusk: how far all of it has gone
// into dusk behind them, which the eye is to follow. uLift: the hollow's ground stays higher than the cell's own floor (PL.slab's tide) until the cell has gone
// a pore as the plane comes near it: how much of it there still is, all of it at once
const NUC_WHOLE = `// (what lies outside the wall goes into the dark as far off as the cell round it does, whose last pieces stand before it: sets/cell.js, reach)
float nucOut(vec3 P, float unit) { float g = uGone * uGone; return 1.0 - smoothstep(0.30 * g, 0.72 * g, dot(P, P) / (unit * unit)); }
` + 'float nucWhole(float up) { return smoothstep(0.0185, 0.031, up); }\n';
const NUC_CHROM = NUC_WHOLE + `attribute vec3 aFrom; attribute vec2 aCut; attribute vec4 aAx; uniform float uH, uDeep, uFine, uHand, uWarm, uDusk, uFill, uLift, uSink; uniform vec3 uMid, uEye; uniform highp sampler2D uForm;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float w = vKind.x, k = min(uH, 0.07), fine = 0.0032432 / uFine, tuck = 0.0, R0 = ${((4000 - 27) / 4000).toFixed(6)}; vBake.zw = vec2(1.0, 0.0); vKind.y = 0.5;
  if (w > 9.5) {
    float mo = smoothstep(0.0, 0.2, iWin.x - uZ); vKind.y = mix(1.02, 0.5, mo); p -= n * (0.004 * (1.0 - mo) + 0.0030 * uFill); p.y -= 0.045 * uDusk; vBake.xy *= mix(1.0, 0.34, uFill); vCol.rgb *= mix(vec3(1.18), vec3(0.42, 0.40, 0.66), uDusk); vCol.rgb = mix(vCol.rgb, vec3(0.50, 0.41, 0.27), uWarm * (1.0 - uFill) * exp2(-dot(p, p) / 0.0022));
  } else if (w > 8.5) {
    float row = floor(iQuat.y * 32.0 + 0.5); bool rib = row > 11.5; float mo = iPos.w > 0.0 ? 1.0 : smoothstep(0.0, 0.2, iWin.x - uZ), a = iQuat.x * 3.1415927;
    float g = rib ? 0.0 : mix(1.0, iQuat.z, uSink); vec2 cell = vec2(1.0 / (NUC_COLS + 1.0), 1.0 / NUC_ROWS); vec4 T = textureLod(uForm, (vec2(aCut.x, row) + 0.5) * cell, 0.0), A = textureLod(uForm, (vec2(NUC_COLS, row) + 0.5) * cell, 0.0); vKind.y = mix(1.02, 0.5, mo);
    at.w = abs(at.w); at.y += g * min(uH, 0.335) - 0.006 * (1.0 - mo); vec3 X = at.xyz + uMid, Y = normalize(vec3(0.0, 0.15, 0.0) + 0.85 * normalize(uEye - at.xyz));
    at.w *= rib ? smoothstep(0.004, 0.012, uH - at.y) : smoothstep(0.0, 0.014, R0 * (1.0 + 0.1 * iQuat.w) - 0.02 * smoothstep(0.2, 0.36, uH) * g - length(X) - 0.008);
    vec4 u = normalize(vec4(Y.z, 0.0, -Y.x, 1.0 + Y.y)), v = vec4(0.0, sin(a), 0.0, cos(a)); q = vec4(u.w * v.xyz + v.w * u.xyz + cross(u.xyz, v.xyz), u.w * v.w - dot(u.xyz, v.xyz));
    p = T.xyz * ${(1 / 4000).toFixed(6)}; n = vec3(0.0, 1.0, 0.0); vUv = A.xy + T.xz * A.z; vKind.z = 224.0 + A.w;
    vBake.xy *= rib ? 1.0 : mix(0.62, 1.0, smoothstep(-26.0, 16.0, T.y)); vCol.rgb *= rib ? vec3(0.08 + 0.92 * nucOut(at.xyz, uFine * 308.33)) : mix(vec3(1.0), vec3(0.40, 0.38, 0.52), uDusk);
  } else if (w > 7.5) {
    float r = aCut.x; vec3 c = p; r *= smoothstep(0.0, 0.002, R0 - length(c + uMid) - r);
    r *= 1.0 + 0.3 * aBake.w; r *= 1.0 - smoothstep(0.0, 1.0, (2.0 * uHand - length(c) / 0.085) * aBake.w);   // (a twin hides the DNA's own bead until its turn has come)
    vec3 e = (uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(c, 1.0))).xyz; e = normalize(e * (mat3(uCI) * mat3(modelMatrix)));
    vec4 u = normalize(vec4(e.z, 0.0, -e.x, 1.0 + e.y)); vec3 m = aAx.xyz; vec2 f = 3.0 * aUv - 1.5; float b = aAx.w;
    n = d3Turn(u, vec3(f.x, 0.0, f.y) / length(f)); vec3 Q = n + (b * b - 1.0) * m * dot(m, n); p = d3Turn(vec4(-u.xyz, u.w), Q * r * length(f) / sqrt(dot(n, Q)) + e * 0.8 * r);
    at.xyz = c; q = u; n = vec3(0.0, 1.0, 0.0); vUv = (BALLAT + f * BALLR) / 512.0;   // (it wears the picture of a ball in a corner of the sheet's, so its outline and its light are round however few its corners)
    float ao = aBake.x, v = aCol.x; ao *= 1.08; vBake.xy = vec2(0.10 + 0.90 * ao, 0.06 + 0.94 * smoothstep(0.08, 0.62, ao)); vCol.rgb = iTint.rgb * iTint.rgb * (0.78 + 0.44 * v); vCol.rgb = mix(vCol.rgb, vec3(0.50, 0.41, 0.27) * (0.8 + 0.4 * v), uWarm * exp2(-dot(c, c) / 0.0022));
    vCol.rgb *= mix(vec3(0.62, 0.60, 1.05), vec3(1.0), smoothstep(0.1, 0.6, ao)) * mix(vec3(1.0), vec3(0.22, 0.205, 0.35), uDusk); vBake.x = mix(vBake.x, 0.6, 0.6 * uDusk);
  } else {
    float W = max(uBox1.x, max(uBox1.y, uBox1.z)), r = 10.0 * W * aCut.x, u = smoothstep(0.186, 0.008, r) * uSink, R = R0 * (1.0 + W * aCut.y) - 0.02 * smoothstep(0.2, 0.36, uH); p.y += (1.0 - r) * uLift * uSink - 0.0395 * u; r = mix(1.0, r, uSink); p.y += r * min(uH, 0.335); vUv = (vUv - 0.5) * 16.0;
    // (it goes down, and into dusk, where its clumps have come up: where one is wide enough on the screen)
    tuck = smoothstep(34.0, 66.0, 45.6 * fine / length((uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz)); p.y -= 0.038 * tuck * (1.0 - u); tuck = max(max(tuck, u), 0.48 * uSink);
    vec2 X = p.xz + uMid.xz; float l = length(X), y = p.y + uMid.y, d = sqrt(max(R * R - y * y, 0.0)) - l, m = smoothstep(1.3, 0.1, d / k) * r; p.y -= 0.8 * k * m; y -= 0.8 * k * m;
    vBake.xy *= mix(1.0, 0.22, smoothstep(2.2, 0.4, d / k) * r); d = sqrt(max(R * R - y * y, 0.0)) - l + 0.002; if (d < 0.0) p.xz += X * (d / l);
    n = normalize(n + vec3(X.x, 0.0, X.y) / l * (2.2 * m * (1.0 - m) * step(0.0, d))); vBake.w = 1.0 - smoothstep(0.35, 0.8, abs(n.y)); vKind.z = 32.0 * floor(7.0 * (1.0 - vBake.w) + 0.5) + mod(vKind.z, 32.0);
  }
  // near light, far dark and blue: what lies deep is dusk, but never nothing
  float y = at.y + d3Turn(q, p).y * at.w, e = exp2(-max(uH - y, 0.0) / uDeep); vBake.xy *= mix(0.30, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.50, 0.42, 1.0), vCol.rgb, 0.25 + 0.75 * e);
  vCol.rgb *= mix(vec3(1.0), vec3(0.12, 0.10, 0.19), tuck);
}`;
// what is thin on a pore (part 3: aFrom its own middle line, aCut.x how thick), its body (part 4) and what it is from afar (part 5); whole pieces of the
// wall come through here too. A thin thing is never finer than two pixels: it is drawn wider and let go into the dark by as much
const NUC_MOVE = NUC_WHOLE + `attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float W = max(uBox1.x, max(uBox1.y, uBox1.z)), w = vKind.x, px = 760.0 / distance(at.xyz, uSeat * uFine * ${(370 / 1.2).toFixed(2)}); vBake.zw = vec2(1.0, 0.0);
  float all = at.w; if (w > 2.5) at.w *= nucWhole(uH - at.y);
  if (w > 2.5 && w < 3.5) { vec3 c = d3Place(aFrom); float g = max(1.0, 1.0 / max(1e-3, aCut.x * W * at.w * px)); p = c + (p - c) * min(g, 2.5); vCol.rgb *= mix(0.45, 1.0, 1.0 / g); vUv *= 128.0; }
  if (w > 3.5) at.xyz += d3Turn(q, vec3(0.0, 1.0, 0.0)) * (all - at.w) * (w > 4.5 ? 0.0072 : 0.0062);   // (it shrinks on the wall, it does not sink into it)
  vec3 P = at.xyz + d3Turn(q, p) * at.w; bool in_ = w > 1.5 && w < 2.5;
  if (w > 3.5) in_ = dot(d3Turn(q, n), at.xyz + uMid) < 0.0; else if (w > 2.5) vCol.rgb /= max(vec3(0.02), iTint.rgb * iTint.rgb);
  // what lies deep is dark and blue, but never nothing: the bowl is full
  float e = exp2(-max(uH - P.y, 0.0) / uDeep), f = in_ ? 0.45 : 1.0;
  vBake.xy *= mix(f, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, smoothstep(0.2, 0.7, f))); if (!in_) { float o = nucOut(P, uFine * 308.33); vCol.rgb *= o; vKind.y *= o; vCol.a = mix(1.0, vCol.a, o); }
}`;
const _nucQ = new THREE.Quaternion();
const NUC_SOFT = 'void d3Body(inout Surf s, vec3 L) { float k = max(d3G.z, vBake.w); s.ao *= k; s.sun *= k; d3Cov *= d3Edge(d3G.w - vKind.y); if (d3Cov < 0.02) discard; }';   // (the picture's normal is the look's own grain; z: how open a place is, vBake.w: how little of that counts; w: how far inside the edge)
const NUC_BODY = 'void d3Body(inout Surf s, vec3 L) { s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; float k = min(1.0, 3.0 * d3G.w); s.wet *= k; s.sun *= k; }';
// the wall's own inside test. A place on the cut lies in the plane, so all is asked in the plane's own two directions, from the
// nucleus's middle: n, its height over the middle of the wall (uWav: the wall is no true ball, so how far out it stands there); nucD:
// n squared. Where the plane comes near a pore its hole closes like an iris (aFrom: the pore a place belongs to), so the cut meets
// no hole and its face is whole
const NUC_CUTMOVE = NUC_WHOLE + `attribute vec3 aFrom; varying vec4 vQ; uniform float uH, uDeep, uInv, uFine, uThin; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec3 o = d3Place(aFrom), a = normalize(o + uMid), v = p - o; float x = dot(v, a), d = length(v - a * x), k = 1.0 - nucWhole(uH - o.y), sg = vKind.x > 1.5 ? -1.0 : 1.0;
  if (d < 0.021 && abs(x) < 0.02 && k > 0.0) { p = o + a * mix(x, sg * ${(23.5 / 4000).toFixed(6)}, k) + (v - a * x) * max(0.0, (d - ${(52.5 / 4000).toFixed(6)} * k) / (d * (1.0 - k * ${(52.5 / 4000 / .021).toFixed(5)}))); n = normalize(mix(n, a * sg, k)); float gs = floor(vKind.z / 32.0); vKind.z += 32.0 * floor(-gs * k); }   // (the grain goes with it: drawn together it would stand as a star)
  vec3 P = p + uMid;
  float f = 385.0 / (uFine * length(p / uInv - uSeat)) * length(P) / max(0.04, length(P.xz)), l = smoothstep(uThin, 2.1 * uThin, f), g = max(f, 1.6e5); vQ = vec4(P.x, P.z, l * g, mix(0.30, 0.5 - 1.71e-5 * g, l)); vBake.w = 4e-6 * p.y / uInv + 3e-5; vBake.z = 0.20 * smoothstep(4.5e5, 1.1e6, f); vCol.rgb *= 1.5; if (vKind.x < 1.5) { float g = nucOut(p, uInv); vCol.rgb *= g; vKind.y *= g; vCol.a = mix(1.0, vCol.a, g); }
  if (vKind.x > 1.5) { float e = exp2(-max(uH - p.y, 0.0) / uDeep); vBake.xy *= mix(0.45, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, 0.62)); }
}`;
const NUC_IN = `varying vec4 vQ; uniform float uInv, uH; uniform vec3 uMid; uniform highp sampler2D uWav; float nucD;
float d3In(vec3 d, vec3 N) { vec2 p = vQ.xy + d.xz * uInv; float h = uH + uMid.y, s = dot(p, p) + h * h, n = 0.5 * (s + s * texture2D(uWav, p * inversesqrt(s) * ${(1 / 1.8).toFixed(5)} + 0.5).x) - 0.5; nucD = n * n; return clamp(1.0 + (4.2e-5 - nucD) / max(2.0 * abs(n) * dot(abs(p), d3Pw * uInv), 1e-12), 0.0, 1.0); }`;
// (on the cut: two thin membranes, a step lighter than the skin, and the violet space between them, darkest in its middle; far off,
// where a membrane would be finer than two pixels, one even violet)
const NUC_CUTBODY = `void d3Body(inout Surf s, vec3 L) {
  if (d3Cut > 0.5) { float k = clamp(nucD * vQ.z + vQ.w, 4e3 * nucD, 0.66); k -= vBake.z * max(0.0, 1.0 - 2.2e11 * (nucD - 2.6e-5) * (nucD - 2.6e-5)); s.alb = vec3(k * vec2(0.54, 0.40), k); s.wet = 0.0; s.glow = vec3(0.018, 0.013, 0.034); gl_FragDepth -= vBake.w; }   // (of all the back faces that draw one place of the cut the nearest one has it)
  else s.alb *= d3G.w;
}`;
// the pictures of all things in here, one array of six: 0 and 1 the clumps, the ribosomes and, in the corner of 1, a pore from above; 2 the piece round the
// focus; 3 the felt inside the wall; 4 the ground's clumps from afar; 5 the look's own fine grain. For what NUC_BODY lights w: how light a place is (2/3: as painted), z: how open
const NUC_BALL = [56, 44];   // (a ball's own picture, for the beads: in the free corner of layer 2, where its middle lies and how wide it is, texels)
function* nucGrain() {
  const G = D3.u.uGrain.value; if (!G.isDataArrayTexture) return G;
  const M = G.image.width, N = 512, one = 4 * N * N, d = new Uint8Array(6 * one), g = G.image.data;
  // (a picture's bytes: the file's Worker has given them, or, where there is none, they are read back from it)
  const bytes = (im, h = N) => { if (im.data && im.width === N && im.height === h) return im.data; const c = document.createElement('canvas'); c.width = N; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); if (im.data) { const e = document.createElement('canvas'); e.width = im.width; e.height = im.height; e.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.data), im.width, im.height), 0, 0); im = e; } x.drawImage(im, 0, 0, N, h); return x.getImageData(0, 0, N, h).data; };
  yield;   // (the look's own, twice as fine)
  for (let y = 0; y < N; y++) {
    if (y % 8 === 7) yield; const k = 6, b = (y + .5) * M / N - .5, j = Math.floor(b), v = b - j, J0 = 4 * M * (k * M + (j + M) % M), J1 = 4 * M * (k * M + (j + 1) % M);
    for (let x = 0; x < N; x++) {
      const a = (x + .5) * M / N - .5, i = Math.floor(a), u = a - i, i0 = 4 * ((i + M) % M), i1 = 4 * ((i + 1) % M), o = 5 * one + 4 * (y * N + x), A = (1 - u) * (1 - v), B = u * (1 - v), C = (1 - u) * v, D = u * v;
      for (let e = 0; e < 3; e++) d[o + e] = g[J0 + i0 + e] * A + g[J0 + i1 + e] * B + g[J1 + i0 + e] * C + g[J1 + i1 + e] * D;
      d[o + 3] = Math.round((.8 * 255 + .4 * d[o + 2]) / 1.5); d[o + 2] = 255;
    }
  }
  yield; const cover = bytes(FORMS.tex('nuc.cover.nrm').image, 2 * N), veil = bytes(FORMS.tex('nuc.veil.nrm').image);
  for (const [k, name] of ['nuc.clumpsA', 'nuc.clumpsB', 'nuc.sheet', 'nuc.felt', 'nuc.carpet'].entries()) {
    yield; const p = bytes(FORMS.tex(name + '.nrm').image), o = k * one; yield;
    for (let i = 0; i < one; i += 4) { if (i % 32768 === 0) yield; d[o + i] = 255 - p[i]; d[o + i + 1] = p[i + 1]; d[o + i + 2] = p[i + 2]; d[o + i + 3] = k < 2 ? cover[o + i] : k === 2 ? veil[i] : k === 3 ? Math.round((.62 * 255 + .70 * p[i + 2]) / 1.5) : 255; }
  }
  yield; for (let y = 0; y < 2 * NUC_BALL[0]; y++) for (let x = 0; x < 2 * NUC_BALL[0]; x++) {
    const u = (x + .5 - NUC_BALL[0]) / NUC_BALL[1], v = (y + .5 - NUC_BALL[0]) / NUC_BALL[1], l = Math.hypot(u, v), h = Math.sqrt(Math.max(.0001, 1 - l * l)), k = Math.min(1, l / h / 1.35) / Math.max(l, 1e-6);
    d.set([127.5 - 127.5 * u * k, 127.5 + 127.5 * v * k, 255 * (.30 + .70 * h), 255 * Math.min(1, Math.max(0, .5 + (1 - l) * NUC_BALL[1] / 16))], 2 * one + 4 * (y * N + x));
  }
  const t = new THREE.DataArrayTexture(d, N, N, 6); for (const k of ['format', 'type', 'wrapS', 'wrapT', 'minFilter', 'magFilter', 'generateMipmaps']) t[k] = G[k]; t.anisotropy = 4; t.name = 'nucleus grain'; t.needsUpdate = true; return t;
}
// where your eyes are, model units from the focus (u: a view unit): round you the seat, on a page the camera with its slow turn
const nucEye = (xr, Z, u, out) => { const a = -diveAz(Z) * Math.PI / 180, c = 3.5 * Math.cos(55 * Math.PI / 180); out[0] = xr ? 0 : c * Math.sin(a) * u; out[1] = (xr ? DNA_SEAT[1] : 3.5 * Math.sin(55 * Math.PI / 180)) * u; out[2] = (xr ? DNA_SEAT[2] : c * Math.cos(a)) * u; return out; };
// on a page: whether a thing at x, y, z (r: half its size) lies outside the picture (a wide one, and a little more on every side), e: the eye
const offPage = (e, x, y, z, r) => { const l = Math.hypot(e[0], e[1], e[2]), k = Math.hypot(e[0], e[2]), a = x - e[0], b = y - e[1], c = z - e[2], d = -(a * e[0] + b * e[1] + c * e[2]) / l, s = (a * e[2] - c * e[0]) / k, u = (b * k * k - e[1] * (a * e[0] + c * e[2])) / (k * l); return d < -r || Math.abs(s) - r > .72 * d || Math.abs(u) - r > .34 * d; };
// a few copies out of many: the card is given only those there now. For every step of the fall (NUC_STEP decades) their list is
// made at the load, all lists one behind the other in the same arrays, and a step's geometry reads its own part: nothing is
// written again on the way. A copy's level changes where a step begins, so a list ends with those whose time ran out there: they are drawn
// for D3.meltW(Z) more, while the next level comes in over them (look.js, "a change of level")
const NUC_STEP = .12;
function* nucRun(name, src, items, at, mat, order, all = null) {   // (all(copy, Z): a step's list the nearest first by this distance)
  const n = items.length, tris = src.userData.tris, L = [], G = []; if (!n) return null; let top = -99, end = 99; for (const e of items) { top = Math.max(top, e[1]); end = Math.min(end, e[2]); }
  const N = Math.ceil((top - end) / NUC_STEP) + 1, from = [], past = []; for (let b = 0; b < N; b++) { const m = top - (b + .5) * NUC_STEP, h = m + NUC_STEP; from.push(L.length); for (const e of items) if (all ? e[1] >= m - NUC_STEP / 2 && e[2] <= m + NUC_STEP / 2 : e[1] >= m && e[2] <= m) L.push(e); if (all) { const d = new Map(L.slice(from[b]).map(e => [e, all(e[0], m)])); L.push(...L.splice(from[b]).sort((p, q) => d.get(p) - d.get(q))); } past.push(L.length - from[b]); for (const e of items) if (all ? e[2] > m + NUC_STEP / 2 && e[2] <= m + NUC_STEP * .75 : e[2] > m && e[1] >= h && e[2] <= h) L.push(e); yield; } from.push(L.length); if (!L.length) return null;
  const A = {}; for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * L.length); for (let j = 0; j < L.length; j++) { if (j % 256 === 255) yield; a.set(fn(L[j][0], L[j]), w * j); } A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
  for (let b = 0; b < N; b++) { if (b % 4 === 3) yield; const g = new THREE.InstancedBufferGeometry(); g.name = `${name} ${b}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], from[b] * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = from[b + 1] - from[b]; G.push(g); }
  yield; const q = new THREE.Mesh(G[0], mat(G[0])); q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  return { q, G, n, tris, now: Z => { const b = Math.floor((top - Z) / NUC_STEP); return b < 0 || b >= N ? [] : L.slice(from[b], b + 1 < N ? from[b + 1] : L.length); }, has: (i, Z) => { const b = Math.floor((top - Z) / NUC_STEP); return b >= 0 && b < N && L.slice(from[b], from[b] + past[b]).some(e => e[0] === i); }, mid: Z => top - (Math.floor((top - Z) / NUC_STEP) + .5) * NUC_STEP, at(Z) {
    const b = Math.floor((top - Z) / NUC_STEP), on = all ? true : top - b * NUC_STEP - Z < D3.meltW(Z), c = b < 0 || b >= N ? 0 : on ? from[b + 1] - from[b] : past[b];
    q.visible = c > 0; if (c) { q.geometry = G[b]; G[b].instanceCount = c; D3.melting(q.material, on && !all); }   // (all: some copy changes at any time. They stay whole, their share of a pixel's samples does the melting: blended, a soft edge would keep what was behind it before the next copy came)
  } };
}
// the clumps' nets: rings and sides of each, and how many corners that is (models/nucleus-crumb.mjs, NETS)
const NUC_NETS = [[3, 14], [2, 10], [1, 8]], NUC_CORNERS = NUC_NETS.map(([r, s]) => 1 + r * s);
const NUC_LOAD = {
  cut: Object.assign([[0, 0, 0, 0, 0, 0, 0, .02, .06, .1, .13, .17, .21, .29, .3, .29, .35, .27, .17, .14, .18, .21, .16, .11, .13, .14, .13, .14, .14, .15, .15, .01, 0], [0, 0, 0, 0, 0, 0, 0, .05, .15, .26, .3, .38, .47, .65, .66, .66, .79, .65, .5, .53, .58, .6, .58, .43, .47, .46, .37, .28, .24, .22, .23, .01, 0]], { z: -4.5 }),
  skin: Object.assign([[0, .01, .01, .02, .03, .05, .08, .08, .08, .05, .04, .14, .12, .06, .05, .04, .01, .01, .01, .01, 0, 0, .01, .01, .01, .01, .01, 0, 0, 0, 0, 0, 0], [0, .01, .01, .02, .03, .06, .09, .1, .12, .1, .06, .17, .14, .11, .08, .09, .06, .06, .05, .05, .04, .04, .03, .03, .01, .01, .01, 0, 0, 0, 0, 0, 0]], { z: -4.5 }),
  bed: Object.assign([[0, 0, 0, 0, 0, 0, 0, .02, .06, .11, .15, .19, .23, .32, .35, .38, .43, .45, .48, .51, .55, .58, .58, .59, .6, .61, .62, .61, .57, .54, .55, .55, 0], [0, 0, 0, 0, 0, 0, 0, .01, .04, .11, .18, .19, .26, .38, .44, .48, .62, .67, .71, .84, .82, .81, .89, .91, .83, .83, .8, .75, .65, .6, .62, .63, 0]], { z: -4.5 }),
};
SETS.nucleus = function (K) {
  const set = K.newSet('nucleus'), Lkey = DIVE_LKEY.nucleus, L = ZL(Lkey), INV = { value: 1 }, OFF = -7.62;
  let P = [], cutM = null, table = null;
  // a mesh of the file as a crowd of one, so that all share one program; its patches of 32 lie from the top down: lo, hi, their
  // lowest and highest corner (of the part each belongs to)
  const one = g => { const o = new THREE.InstancedBufferGeometry(); o.index = g.index; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); const put = (k, a, w, n) => o.setAttribute(k, new THREE.InstancedBufferAttribute(a, w, n)); put('iPos', new Float32Array([0, 0, 0, 1]), 4); put('iQuat', new Int16Array([0, 0, 0, 32767]), 4, true); put('iTint', new Uint8Array([255, 255, 255, 255]), 4, true); put('iWin', new Float32Array([99, -99]), 2); o.instanceCount = 1; o.userData = Object.assign({}, g.userData); o.boundingSphere = g.boundingSphere; return o; };
  // where its patches of 32 triangles lie: from the top down, as the file has them (lo, hi: the lowest and the highest corner, of the
  // part each belongs to; both only fall), and a second list of the same ones from the focus out (near: how far each begins)
  const heights = function* (g) {
    const I = g.index.array, A = g.attributes, [b0, b1] = g.userData.box, W = Math.max(...b1), at = (a, i, k) => { const v = a.array[3 * i + k]; return b0[k] + (a.normalized ? v / 65535 : v) * b1[k]; }, n = Math.ceil(I.length / 96), lo = new Float32Array(n), hi = new Float32Array(n), d = new Float32Array(n), far = new Float32Array(n), own = new Float32Array(3 * n);
    for (let c = 0; c < n; c++) { if (c % 16 === 15) yield; let a = 9, b = -9, e = 9, x = 0, low = 9; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) { const v = I[i], R = A.aCut ? A.aCut.array[2 * v] / 32767 * W : 0, m = at(R > 0 ? A.aFrom : A.position, v, 1); a = Math.min(a, m - R); b = Math.max(b, m + R); const q = Math.hypot(at(A.position, v, 0), at(A.position, v, 1), at(A.position, v, 2)); e = Math.min(e, q); x = Math.max(x, q); if (A.aFrom && Math.hypot(at(A.position, v, 0) - at(A.aFrom, v, 0), at(A.position, v, 1) - at(A.aFrom, v, 1), at(A.position, v, 2) - at(A.aFrom, v, 2)) < .024) low = Math.min(low, Math.max(m - .0135, at(A.aFrom, v, 1))); } far[c] = x; lo[c] = a; own[3 * c] = Math.min(a, low); hi[c] = own[3 * c + 1] = b; d[c] = own[3 * c + 2] = e; }
    yield; for (let c = 1; c < n; c++) lo[c] = Math.min(lo[c], lo[c - 1]); for (let c = n - 2; c >= 0; c--) hi[c] = Math.max(hi[c], hi[c + 1]);
    const gone = c => far[c] < .054, O = Array.from({ length: n - 1 }, (_, i) => i).sort((p, q) => gone(q) - gone(p) || d[p] - d[q]), past = O.filter(gone).length, J = new I.constructor(96 * (n - 1)), near = Float32Array.from(O, (i, k) => (k < past ? 0 : d[i])); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k));   // (the last patch, a short one and the lowest of all, is left out)
    return { n, lo, hi, own, all: I.length, near, past, index: new THREE.BufferAttribute(J, 1) };
  };
  const first = (a, n, h) => { let l = 0, r = n; while (l < r) { const m = (l + r) >> 1; if (a[m] < h) r = m; else l = m + 1; } return l; };   // (of a falling list, the first under h)
  const within = (a, r) => { let l = 0, q = a.length; while (l < q) { const m = (l + q) >> 1; if (a[m] <= r) l = m + 1; else q = m; } return l; };
  const outward = (g, H) => { const o = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(H.index); o.instanceCount = 1; o.userData = g.userData; o.boundingSphere = g.boundingSphere; return o; };
  const mesh = (name, geo, mat, order) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; m.visible = false; m.renderOrder = order; set.group.add(m); set.mats.push(m.material); set.prime.push(geo); return m; };
  // the one plain material (its two uniforms by thing: how large its grain is, how deep)
  // (D3_GROWN: a copy does not grow in, it comes in over the level before it)
  const grown = m => { m.defines.D3_GROWN = 1; return m; };
  let grain = null; const plain = (geo, k, deep) => grown(D3.mat('dry', { geo, gloss: true, crowd: true, morph: false, grain: true, grainUv: true, move: NUC_MOVE, body: NUC_BODY, uniforms: { ...NUC_U, uGrain: { value: grain }, uGrainK: { value: k }, uGrainA: { value: deep } } }));
  const chrom = geo => grown(D3.mat('dry', { geo, soft: true, crowd: true, morph: false, grain: true, grainUv: true, move: NUC_CHROM.replace('BALLAT', NUC_BALL[0] + '.0').replace('BALLR', NUC_BALL[1] + '.0').replace(/NUC_COLS/g, NUC_CORNERS.reduce((a, b) => a + b, 0) + '.0').replace('NUC_ROWS', table.value.image.height + '.0'), body: NUC_SOFT, uniforms: { ...NUC_U, uForm: table, uGrain: { value: grain }, uGrainK: { value: 1 }, uGrainA: { value: 1.35 } } }));
  const range = (m, a, b) => { m.visible = b > a; if (b > a) m.geometry.setDrawRange(a, b - a); };
  // what is drawn: between the plane and the dark (from the top down), or all this side of the haze (from the focus out),
  // whichever is less
  const HAZE = 14.2, reach = Z => HAZE * Math.pow(10, Z) / 2 / NUC_R;
  // a mesh of chromatin, its patches of 32 triangles from the focus out: those are drawn that lie this side of the haze, and a third further (it is
  // measured from your seat, and in AR a patch that ends before the haze does shows its corners)
  // in AR the far end of the ground and of the wall blends into your room (counted in samples it stood in stripes), so they are drawn before what melts on them
  const inRoom = (m, order) => { const ar = !!DIVE.ar; D3.melting(m.material, ar); m.renderOrder = ar ? order / 10 : order; };
  const bed = function* (name, from, to, order) {
    const src = FORMS.geo(name), g = one(src), I = src.index.array, A = src.attributes.position, [b0, b1] = src.userData.box, at = (i, k) => b0[k] + (A.normalized ? A.array[3 * i + k] / 65535 : A.array[3 * i + k]) * b1[k], n = Math.ceil(I.length / 96), near = new Float32Array(n);
    for (let c = 0; c < n; c++) { if (c % 32 === 31) yield; let e = 9; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) e = Math.min(e, Math.hypot(at(I[i], 0), at(I[i], 1), at(I[i], 2))); near[c] = e; }
    yield; const O = Array.from({ length: n - (I.length % 96 ? 1 : 0) }, (_, i) => i).sort((p, q) => near[p] - near[q]), J = new I.constructor(96 * O.length), N = Float32Array.from(O, c => near[c]); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k)); g.setIndex(new THREE.BufferAttribute(J, 1)); yield;
    const m = mesh(name, g, chrom(g), order); let live = 0;
    return { name, m, at(Z) { const c = Z > from || Z <= to ? 0 : 96 * within(N, 1.35 * reach(Z)); range(m, 0, c); live = c / 3; inRoom(m, order); }, counts: () => ({ draws: live ? 1 : 0, tris: live }), hide() { m.visible = false; live = 0; } };
  };
  // the piece round the focus: from afar one sheet, then bead by bead over it, near by with those that lie deeper too (least: how open one must lie to be there)
  const NEAR = -5.98, near = function* () {
    const c = FORMS.crowd('nuc.near'), far = Array.from({ length: c.n }, (_, i) => i).sort((p, q) => c.pos[4 * q + 1] - c.pos[4 * p + 1]);   // (from the top down: what lies under them is hidden before it is shaded)
    const cards = function* (least) {
      const A = far.filter(i => c.tint[4 * i] > least * 255 || c.tint[4 * i + 2] > 127), n = 4 * A.length, T = 2 * A.length;
      const pos = new Float32Array(3 * n), nn = new Int16Array(2 * n), uv = new Uint8Array(2 * n), col = new Uint8Array(4 * n), bake = new Uint8Array(4 * n), kind = new Uint8Array(4 * n), cut = new Float32Array(2 * n), ax = new Int8Array(4 * n), idx = new Uint32Array(3 * T), w0 = c.quat instanceof Float32Array ? 127 : 127 / 32767;
      for (let j = 0; j < A.length; j++) {
        if (j % 128 === 127) yield; const i = A[j];
        for (let e = 0; e < 4; e++) {
          const v = 4 * j + e, a = 2.4 * i + e / 2 * Math.PI, w = 127 * Math.SQRT2 / 1.5; for (let k = 0; k < 3; k++) pos[3 * v + k] = c.pos[4 * i + k] * NUC_NM;
          nn[2 * v + 1] = 32767; uv[2 * v] = Math.round(127.5 + w * Math.cos(a)); uv[2 * v + 1] = Math.round(127.5 + w * Math.sin(a)); col[4 * v] = c.tint[4 * i + 1]; bake[4 * v] = c.tint[4 * i]; bake[4 * v + 3] = c.tint[4 * i + 2]; kind[4 * v] = 8; kind[4 * v + 2] = 226; cut[2 * v] = c.pos[4 * i + 3] * NUC_NM * 1.04; for (let k = 0; k < 4; k++) ax[4 * v + k] = c.quat[4 * i + k] * w0;
        }
        idx.set([4 * j, 4 * j + 2, 4 * j + 1, 4 * j, 4 * j + 3, 4 * j + 2], 6 * j);
      }
      yield; const g = new THREE.BufferGeometry(), put = (k, z, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, z, norm)); put('position', 3, pos); put('aN', 2, nn, true); put('aUv', 2, uv, true); put('aCol', 4, col, true); put('aBake', 4, bake, true); put('aKind', 4, kind, true); put('aCut', 2, cut); put('aAx', 4, ax, true);
      g.name = 'nuc.near'; g.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(idx) : idx, 1)); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: T }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2); return g;
    };
    const T = [[-6.55, OFF, .20], [NEAR, -6.55, .42], [-5.52, -6.44, null]], M = []; for (const [l, [a, b, least]] of T.entries()) {
      const src = least ? yield* cards(least) : FORMS.geo('nuc.sheet'), G = [-6.2, -6.55].map(e => { const g = one(src); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(new Uint8Array([least ? 180 : 255, least ? 161 : 255, least ? 196 : 255, 255]), 4, true)); g.setAttribute('iWin', new THREE.InstancedBufferAttribute(new Float32Array([l ? a : e, l === 1 ? e : b]), 2)); return g; }), g = G[0];   // (on a page, round you)
      const m = mesh(`nuc.near ${['close', 'beads', 'sheet'][l]}`, g, chrom(g), 1 + .01 * (2 - l)); m.material.uniforms.uMid = { value: new THREE.Vector3() }; set.prime.push(G[1]); M.push({ m, G, a, b, tris: src.userData.tris }); yield;
    }
    return { m: M[0].m, at(Z) { const e = DIVE.xr ? -6.55 : -6.2, W = D3.meltW(Z); for (const [i, q] of M.entries()) { const from = i ? q.a : e, to = i === 1 ? e : q.b, d = from - Z; q.m.visible = d >= 0 && Z > to - (i ? W : 0); if (q.m.visible) { q.m.geometry = q.G[DIVE.xr ? 1 : 0]; D3.melting(q.m.material, d < W || (i > 0 && Z < to)); q.m.quaternion.setFromAxisAngle(_dnaUp, dnaYaw() * Math.PI / 180); q.m.material.uniforms.uMid.value.copy(NUC_U.uMid.value).applyQuaternion(_nucQ.copy(q.m.quaternion).conjugate()); } } }, counts: () => { let draws = 0, tris = 0; for (const q of M) if (q.m.visible) { draws++; tris += q.tris; } return { draws, tris }; }, hide() { for (const q of M) q.m.visible = false; } };
  };
  // a net of the table as a geometry: nothing but the numbers of its corners (models/nucleus-crumb.mjs, NETS)
  const net = l => {
    const [rings, sides] = NUC_NETS[l], from = NUC_CORNERS.slice(0, l).reduce((a, b) => a + b, 0), n = 1 + rings * sides, idx = [], at = (j, i) => (j ? 1 + (j - 1) * sides + i % sides : 0); for (let i = 0; i < sides; i++) idx.push(0, at(1, i + 1), at(1, i)); for (let j = 1; j < rings; j++) for (let i = 0; i < sides; i++) idx.push(at(j, i), at(j, i + 1), at(j + 1, i), at(j, i + 1), at(j + 1, i + 1), at(j + 1, i));
    const g = new THREE.BufferGeometry(), full = (w, T, v) => { const a = new T(w * n); for (let i = 0; i < n; i++) a.set(v(i), w * i); return a; }, put = (k, w, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, norm)); put('position', 3, new Float32Array(3 * n)); put('aN', 2, full(2, Int16Array, () => [0, 32767]), true); put('aUv', 2, new Uint8Array(2 * n), true); put('aCol', 4, new Uint8Array(4 * n).fill(255), true); put('aBake', 4, full(4, Uint8Array, () => [255, 255, 0, 0]), true); put('aKind', 4, full(4, Uint8Array, () => [9, 0, 224, 0]), true); put('aCut', 2, full(2, Float32Array, i => [from + i, 0]));
    g.name = 'nuc.net ' + l; g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2); return g;
  };
  // copies of the makes: each wears the net its own width on the screen asks for (px: from where on each is drawn, finest first; nm: how wide
  // one is). ribo: they stand on the wall, and are gone before the plane comes
  const clumps = function* (name, nm, px, nets, ribo) {
    const c = FORMS.crowd(name), G = nets.map(net), R = [], E = [0, 0, 0], W = nm / 4000 * 370, by = c.quat instanceof Float32Array ? 1 : 32767, last = px.length - 1;
    for (const xr of [true, false]) {
      const I = px.map(() => []), wide = W * (xr ? .85 * Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5);   // (round you a step coarser: there most of them are seen aslant)
      const off = (i, Z) => { const e = nucEye(xr, Z, Math.pow(10, Z) / 2 / NUC_R, E); return Math.hypot(e[0] - c.pos[4 * i], e[1] - c.pos[4 * i + 1], e[2] - c.pos[4 * i + 2]); };
      for (let i = 0; i < c.n; i++) {
        if (i % 4 === 3) yield; const at = px.map(() => null), x = c.pos[4 * i], y = c.pos[4 * i + 1], z = c.pos[4 * i + 2], s = c.pos[4 * i + 3], k = c.quat[4 * i + 2] / by, low = !ribo && c.tint[4 * i + 3] < 200; let end = null, born = true;
        for (let Z = -4.9; Z > OFF && end === null; Z -= .03) {
          const u = Math.pow(10, Z) / 2 / NUC_R, h = y + (ribo ? 0 : 1 + (k - 1) * nucSink(Z)) * Math.min(nucH(Z), .335), e = nucEye(xr, Z, u, E), P = wide * s / Math.max(1e-6, Math.hypot(e[0] - x, e[1] - h, e[2] - z)) * (xr && z > 3.5 * u ? .35 : 1);   // (what lies behind you, coarser)
          if (!ribo && Z > -5.4 && ((4000 - 27) / 4000) * (1 + .1 * c.quat[4 * i + 3] / by) - .008 - .02 * k * Math.min(1, Math.max(0, (nucH(Z) - .2) / .16)) < Math.hypot(x + set.F[0], h + set.F[1], z + set.F[2])) continue;   // (still outside the wall, where it has no size)
          if (ribo && y > nucH(Z) - .004) { end = Z; continue; } if (xr ? Math.hypot(x, h, z) - .03 > (low ? 5.5 : 9.5) * u || z - .035 > (low ? 3.5 : 6.5) * u : offPage(e, x, h, z, .035)) { if (at.some(v => v !== null) || Z < -6.6) end = Z; else if (P >= px[last]) born = false; continue; }
          px.forEach((q, l) => { if (at[l] === null && P >= q) at[l] = Z; });
        }
        if (end === null) end = OFF; let one = born; for (let l = last; l >= 0; l--) { if (at[l] === null) continue; const b = Math.max(end, ...at.slice(0, l).filter(v => v !== null)); if (at[l] > b) { I[l].push([i, at[l], b, one]); one = false; } }
      }
      const arrays = { iPos: [4, (i, e) => [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2], c.pos[4 * i + 3] * (e[3] ? -1 : 1)]], iQuat: [4, i => c.quat.subarray(4 * i, 4 * i + 4), c.quat.constructor, true], iTint: [4, i => c.tint.subarray(4 * i, 4 * i + 4), c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]] };
      for (let l = 0; l <= last; l++) { yield; const r = yield* nucRun(`${name} ${l}${xr ? '' : ' page'}`, G[l], I[l], arrays, chrom, 1 + .01 * (last - l), off); if (r) { r.xr = xr; r.level = l; R.push(r); set.group.add(r.q); set.mats.push(r.q.material); set.prime.push(...r.G); } }
    }
    return { m: R[0].q, at(Z) { for (const r of R) if (r.xr === !!DIVE.xr) r.at(Z); else r.q.visible = false; }, counts: () => dnaSum(R), hide() { for (const r of R) r.q.visible = false; }, R,
      // (the nearest one of the finest net there: how wide it is on the screen at the step its net was chosen by)
      models(Z) {
        const xr = !!DIVE.xr, q = -4.9 - .03 * Math.floor((-4.9 - Z) / .03 - 1e-6), u = Math.pow(10, q) / 2 / NUC_R, e = nucEye(xr, q, u, E), most = { name, px: 0, level: -1, here: false, levels: px.map((v, l) => ({ px: v, tris: G[l].userData.tris })) };
        for (const r of R) if (r.xr === xr) for (const [i, a, b] of r.now(Z)) if (Z <= a && Z > b) {
          const x = c.pos[4 * i], z = c.pos[4 * i + 2], h = c.pos[4 * i + 1] + (ribo ? 0 : 1 + (c.quat[4 * i + 2] / by - 1) * nucSink(q)) * Math.min(nucH(q), .335), w = W * (xr ? .85 * Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5) * c.pos[4 * i + 3] / Math.hypot(e[0] - x, e[1] - h, e[2] - z);
          if (w > most.px && !(xr && z > 3.5 * u)) { most.px = w; most.level = r.level; most.here = true; }
        }
        return [most];
      } };
  };
  // the wall's patches once few of them are left: a list for every .08 decades, first those the plane is in (or nearly), then those
  // wholly under it; none that lies over it (own: nor will once a closing pore has drawn the wall to its middle) or behind the haze. All lists in one index: only the range drawn moves
  const steps = function* (u, H) {
    const I = u.index.array, D = .08, top = -5.9, L = [], at = [[], []]; for (const xr of [1, 0]) for (let Z = top; Z > -7.7; Z -= D) { yield; const h0 = nucH(Z), h1 = nucH(Z - D), r = reach(Z) * (xr ? 1.3 : 1), A = [], B = []; for (let c = 0; c < H.n; c++) if (H.own[3 * c] < h0 && H.own[3 * c + 2] < r) (H.own[3 * c + 1] > h1 - nucBand(xr, Z) ? A : B).push(c); const q = [L.length * 96]; L.push(...A); q.push(L.length * 96); L.push(...B); q.push(L.length * 96); at[xr].push(q); }
    const J = new I.constructor(96 * L.length); for (let k = 0; k < L.length; k++) { if (k % 512 === 511) yield; const c = L[k]; J.set(I.subarray(96 * c, Math.min(I.length, 96 * c + 96)), 96 * k); } H = Object.assign({}, H, { index: new THREE.BufferAttribute(J, 1) });
    return { top, g: outward(u, H), w: outward(u, H), at: Z => at[DIVE.xr ? 1 : 0][Math.min(at[0].length - 1, Math.max(0, Math.floor((top - Z) / D)))] };
  };
  const wall = function* () {
    const src = FORMS.geo('nuc.shell'), H = yield* heights(src), g = one(src), u = one(src), W = yield* steps(u, H), whole = mesh('nuc.shell', g, plain(g, 88, .34), 3); let live = [0, 0]; set.prime.push(W.g, W.w);
    yield; const wv = new THREE.DataTexture(Uint16Array.from(FORMS.crowd('nuc.waves').pos, v => THREE.DataUtils.toHalfFloat(v)), 96, 96, THREE.RedFormat, THREE.HalfFloatType); wv.minFilter = wv.magFilter = THREE.LinearFilter; wv.needsUpdate = true;
    cutM = D3.mat('dry', { geo: u, gloss: true, morph: false, crowd: true, grain: true, grainUv: true, cut: 'cap', inside: NUC_IN, move: NUC_CUTMOVE, body: NUC_CUTBODY, uniforms: { ...NUC_U, uWav: { value: wv }, uInv: INV, uHollow: { value: new THREE.Vector2(1, 1) }, uGrain: { value: grain }, uGrainK: { value: 88 }, uGrainA: { value: .34 } } });
    const cut = mesh('nuc.shell cut', u, cutM, 4);
    return {
      at(Z, h) {
        inRoom(whole, 3); inRoom(cut, 4);
        const a = 96 * first(H.lo, H.n, h), b = Math.max(a, 96 * first(H.hi, H.n, h - nucBand(DIVE.xr, Z)));
        if (H.hi[0] < h) { whole.geometry = g; range(cut, 0, 0); range(whole, 0, H.all); live = [0, H.all / 3]; } else if (Z < W.top) { const q = W.at(Z); cut.geometry = W.g; whole.geometry = W.w; range(cut, q[0], q[1]); range(whole, q[1], q[2]); live = [(q[1] - q[0]) / 3, (q[2] - q[1]) / 3]; } else { cut.geometry = u; whole.geometry = g; range(cut, a, b); range(whole, b, H.all); live = [(b - a) / 3, (H.all - b) / 3]; }
      },
      m: whole, counts: () => ({ draws: (live[0] > 0) + (live[1] > 0), tris: live[0] + live[1] }), hide() { cut.visible = whole.visible = false; live = [0, 0]; },
    };
  };
  // the pores (levels 0 and 1, where a side of theirs is turned your way) and what they are from afar (2), of that also one on the inner face. px: from which width on the screen on
  const pores = function* () {
    const c = FORMS.crowd('nuc.pores'), R = [], q = new THREE.Quaternion(), X = new THREE.Quaternion(1, 0, 0, 0), px = [300, 105, 1.5], SIZE = 105 / 4000, E = [0, 0, 0];
    // I[level]: [[copy (+ c.n: its inner side), from, to], ..]
    const runs = function* (xr) {
      const I = px.map(() => []), last = new Map(), D = NUC_STEP, put = (l, id, Z) => { const k = 65536 * l + id, r = last.get(k), a = px[l] < 5 ? D * .75 : D / 2; if (r && r[2] < Z + D) r[2] = Z - a; else { const e = [id, Z + a, Z - a]; last.set(k, e); I[l].push(e); } }, F = set.F;
      // (a list holds for a whole step: what the plane has not passed at its beginning)
      for (let Z = -4.3; Z > -7.5; Z -= D) {
        yield; const u = Math.pow(10, Z) / 2 / NUC_R, h0 = nucH(Z + D / 2), e = nucEye(xr, Z, u, E), reach = 12.5 * u, wide = SIZE * 370 * (xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5);
        for (let i = 0; i < c.n; i++) {
          if (i % 1024 === 1023) yield; const x = c.pos[4 * i], y = c.pos[4 * i + 1], z = c.pos[4 * i + 2]; if (y + .0185 > h0 || x * x + y * y + z * z > reach * reach) continue;
          const d0 = e[0] - x, d1 = e[1] - y, d2 = e[2] - z, d = Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2), P = wide / d, f = (x + F[0]) * d0 + (y + F[1]) * d1 + (z + F[2]) * d2;
          if (P >= px[1]) { if (!(xr && z > 3.5 * u)) put(P >= px[0] ? 0 : 1, i, Z); continue; }
          if (f > -.13 * d && P >= px[2]) put(2, i, Z); if (f < .008 && P >= 6) put(2, i + c.n, Z);
        }
      } return I;
    };
    const turned = i => q.set(c.quat[4 * i], c.quat[4 * i + 1], c.quat[4 * i + 2], c.quat[4 * i + 3]).normalize(), wide = !(c.quat instanceof Float32Array) ? 32767 : 1;
    const arrays = { iPos: [4, i => (i < c.n ? c.pos.subarray(4 * i, 4 * i + 4) : [c.pos[4 * (i - c.n)], c.pos[4 * (i - c.n) + 1], c.pos[4 * (i - c.n) + 2], 1])], iQuat: [4, i => (i < c.n ? c.quat.subarray(4 * i, 4 * i + 4) : turned(i - c.n).multiply(X).toArray().map(x => Math.round(x * wide))), c.quat.constructor, wide > 1], iTint: [4, i => { const t = c.tint.subarray(4 * (i % c.n), 4 * (i % c.n) + 4); return i < c.n ? t : [t[0] * .90, t[1] * .90, t[2] * .92, t[3]]; }, c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]] };
    for (const xr of [true, false]) { const J = yield* runs(xr); for (const [l, I] of J.entries()) {
      yield; const r = yield* nucRun(`nuc.pores ${l}${xr ? '' : ' page'}`, FORMS.geo(c.of, l), I, arrays, g => plain(g, 1, 1.4), 1 + .01 * (3 - l)); if (r) { r.xr = xr; r.level = l; R.push(r); set.group.add(r.q); set.mats.push(r.q.material); set.prime.push(...r.G); }
    } }
    return { at(Z) { for (const r of R) if (r.xr === !!DIVE.xr) r.at(Z); else r.q.visible = false; }, counts: () => dnaSum(R), hide() { for (const r of R) r.q.visible = false; }, R,
      // (the largest one there now, as its step has it)
      models(Z) {
        const xr = !!DIVE.xr, m = -4.3 - NUC_STEP * Math.round((-4.3 - Z) / NUC_STEP - 1e-6), e = nucEye(xr, m, Math.pow(10, m) / 2 / NUC_R, E), most = { name: 'nuc.pore', px: 0, level: -1, here: false, levels: px.map((v, l) => ({ px: v, tris: FORMS.geo(c.of, l).userData.tris })) };
        for (const r of R) if (r.xr === xr) for (const [i, a, b] of r.now(Z)) if (i < c.n && Z <= a && Z > b) { const w = SIZE * 370 * (xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5) / Math.hypot(e[0] - c.pos[4 * i], e[1] - c.pos[4 * i + 1], e[2] - c.pos[4 * i + 2]); if (w > most.px) { most.px = w; most.level = r.level; most.here = true; } }
        return [most];
      } };
  };
  const FROM = -4.2, EYE = [0, 0, 0], ease = (Z, a, b) => { const x = Math.min(1, Math.max(0, (a - Z) / (a - b))); return x * x * (3 - 2 * x); };
  return Object.assign(set, {
    L, Lkey, child: diveChild('nucleus'), files: ['nucleus'], far: null, prime: [], labels: [], mats: [],
    *build() {
      grain = yield* nucGrain(); NUC_U.uMid.value.set(...set.F); yield; const T = FORMS.crowd('nuc.forms'), rows = T.n / (NUC_CORNERS.reduce((a, b) => a + b, 0) + 1); table = { value: new THREE.DataTexture(Float32Array.from(T.pos), T.n / rows, rows, THREE.RGBAFormat, THREE.FloatType) }; table.value.needsUpdate = true;
      P = []; for (const make of [bed('nuc.bed', -5.09, OFF, 2), near(), clumps('nuc.heaps', 180, [215, 102, 24], [0, 1, 2]), wall(), pores(), clumps('nuc.ribos', 28, [70, 17], [1, 2], true)]) { P.push(yield* make); yield; }
    },
    update(S) {
      const Z = S.dz, h = nucH(Z), s = Math.pow(10, L - Z), e = nucEye(!!DIVE.xr, Z, Math.pow(10, Z) / 2 / NUC_R, EYE); NUC_U.uEye.value.set(e[0], e[1], e[2]);
      NUC_U.uHaze.value.copy(D3.u.uHaze.value); if (DIVE.ar) NUC_U.uHaze.value.x = 0; NUC_U.uH.value = h; NUC_U.uLift.value = .03 * (1 - ease(Z, -6.2, -6.34)); NUC_U.uSink.value = nucSink(Z); NUC_U.uGone.value = Z >= -5.19 || DIVE.ar ? 1e4 : 6.4 * Math.pow(10, -1.02 * Math.pow((-5.19 - Z) / 1.56, 4.6)); NUC_U.uDusk.value = ease(Z, -6.2, -6.6) + .15 * ease(Z, -6.7, -7.1); NUC_U.uFill.value = ease(Z, -6.0, -6.1); NUC_U.uThin.value = DIVE.xr ? 1.7e5 : 1e5; NUC_U.uDeep.value = .06 + .3 * h; INV.value = 1 / s; NUC_U.uFine.value = 1.2 / (370 * s);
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
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of P) { const q = p.counts(); c.draws += q.draws; c.tris += q.tris; if (p.models && Z <= FROM && Z > OFF) c.models.push(...p.models(Z)); } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.nucleus, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
