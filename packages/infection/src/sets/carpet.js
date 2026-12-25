// The lawn: the lining of the soft palate's upper face, cut by the same plane as the head. Cells with hairs, cells full of slime, the loose tissue under
// them, the slime on top with what sticks in it. Units: 1 um; the skin of the cell at SITE at y 0; what lies at z over 0 is cut away. Sources, sizes and
// what is illustrative: notes/carpet.md. The numbers it is laid out by: models/carpet.py, models/carpet.mjs, data/carpet.bin.
// carpet_whole 0 to 1: as the view draws back the lawn grows over this side of the cut too, so that it is whole when seen from above. carpet_beat 0 to 1 the hairs beat; carpet_slime 0 to 1 the slime is there; carpet_ring 0 to 1 the infection runs out from the middle (to 210 um); carpet_alarm 0 to 1 the neighbours close (cyan), ahead of it
// how far the slime has gone by a story second (um; 0 as the stowaway is cut free), and how fast it goes: 8 um a second on screen from outside; as we go down into it time slows (the sets carpet and gel)
const BELT = (() => {
  const V = [[MARK.slime - 8, 8], [MARK.slime - .4, .022], [MARK.free + .4, .022], [MARK.free + 2.6, 1.7], [MARK.free + 9, 1.7], [MARK.free + 20, 8]], N = V.length, part = (i, u) => (V[i + 1][0] - V[i][0]) * (V[i][1] * u + (V[i + 1][1] - V[i][1]) * (u * u * u - u * u * u * u / 2));
  const S = [0]; for (let i = 0; i + 1 < N; i++) S.push(S[i] + part(i, 1));
  const from0 = t => { if (t <= V[0][0]) return (t - V[0][0]) * V[0][1]; for (let i = 0; i + 1 < N; i++) if (t < V[i + 1][0]) return S[i] + part(i, (t - V[i][0]) / (V[i + 1][0] - V[i][0])); return S[N - 1] + (t - V[N - 1][0]) * V[N - 1][1]; }, zero = from0(MARK.free);
  // the light in it: pale gold, from above. in: how deep the view is in the slime (0 to 1), for the lawn's own light and haze
  const MOOD = { top: '#80684a', low: '#3f2925', pool: '#cfb083', size: 1.2, up: .5 }, sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  return { MOOD, at: t => from0(t) - zero, in: (t, lw) => (t < MARK.slime - 6 || t > MARK.land ? 0 : sm((-5.7 - lw) / .7) * (1 - sm((t - MARK.free - .4) / 1.6))) };
})();
SETS.carpet = function (K) {
  const { THREE } = K, set = K.newSet('carpet'), f = FX.of(set), L = TRIP.level(set, SETS.carpet.world), G = L.g, M = MODELS, meta = M.meta('carpet'), v1 = x => ({ value: x }), lin = FX.lin;
  f.fog(4.2, .13); f.gain(1.22, .82, 1.25);
  const tex = (n, o) => M.tex('carpet', n, Object.assign({ repeat: true }, o));
  // ------------------------------------------------------------------ the beat --
  // one turn of a hair: a quick stroke, nearly straight, over to the right (a third of the time), then the way back, low and curled, the bend running from
  // its foot to its tip. A table of places along it: 96 moments across, 17 places up; in lengths of the hair
  const NP = 96, NS = 17, tab = new Float32Array(NP * NS * 4), S01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  for (let i = 0; i < NP; i++) {
    const ph = i / NP; let x = 0, y = 0, z = 0; const sub = 8;
    for (let j = 0; j < NS; j++) {
      const o = 4 * (j * NP + i); tab[o] = x; tab[o + 1] = y; tab[o + 2] = z; tab[o + 3] = 1;
      for (let k = 0; k < sub; k++) {
        const s = (j + (k + .5) / sub) / (NS - 1), ds = 1 / (sub * (NS - 1)); let th, side = 0;
        if (ph < .30) { const u = S01(ph / .30); th = -.60 + 1.42 * u - .34 * Math.sin(Math.PI * u) * s; }
        else { const v = (ph - .30) / .70, sf = -.24 + 1.62 * v, q = S01((sf - s) / .52 + .5); th = .82 - 1.42 * q + .62 * Math.sin(Math.PI * Math.min(1, v * 1.15)) * s * (1 - q); side = -.62 * Math.sin(Math.PI * v) * s; }
        x += Math.sin(th) * Math.cos(side) * ds; y += Math.cos(th) * Math.cos(side) * ds; z += Math.sin(side) * ds;
      }
    }
  }
  { const a = tab.slice(), g = [.06, .24, .4, .24, .06]; for (let j = 0; j < NS; j++) for (let i = 0; i < NP; i++) for (let c = 0; c < 3; c++) { let s = 0; for (let k = -2; k <= 2; k++) s += g[k + 2] * a[4 * (j * NP + (i + k + NP) % NP) + c]; tab[4 * (j * NP + i) + c] = s; } }
  const beatT = new THREE.DataTexture(Uint16Array.from(tab, THREE.DataUtils.toHalfFloat), NP, NS, THREE.RGBAFormat, THREE.HalfFloatType); beatT.wrapS = THREE.RepeatWrapping; beatT.minFilter = beatT.magFilter = THREE.LinearFilter; beatT.needsUpdate = true;
  // -- what every part of the lawn knows
  const vec = c => new THREE.Vector3(...lin(c)), COL = INF_DATA.colours;
  const U = { uW: v1(100), uBeat: v1(1), uCalm: v1(0), uRing: v1(new THREE.Vector4(0, 0, 0, 0)), uCarry: v1(vec(COL.carry)), uShut: v1(vec(COL.shut)), uBeatT: v1(beatT), uCells: v1(tex('cells')), uTeal: v1(0), uGo: v1(0), uReach: v1(1e4), uRim: v1(1e4), uCut: v1(0), uOver: v1(0) };   // (uCut: how far this side of the usual cut the lawn reaches, um; uOver: seen from above, whole)
  const LAWN = `
uniform highp float uW, uBeat, uCalm, uTeal, uGo, uReach, uCut, uOver; uniform highp vec4 uRing; uniform vec3 uCarry, uShut; uniform sampler2D uBeatT, uCells; const vec3 BEHIND = vec3(-0.25, 0.42, -0.873);   // (a second light, low behind the lawn: it shines through the hairs and lies on the wet)
// the wave over the lawn at a place: which moment of its turn a hair there is at (turns), and how strongly it beats, in gusts
vec2 swell(vec2 p) {
  float a = 0.55 * sin(p.x * 0.0231 + 1.7 * sin(p.y * 0.0173) + 0.6) + 0.35 * sin(p.y * 0.031 + 1.3 * sin(p.x * 0.0137 + 2.0)) + 0.14 * sin(p.x * 0.083 + p.y * 0.057);
  float g = 0.5 + 0.5 * sin(p.x * 0.019 - uT * 0.31 + 1.4 * sin(p.y * 0.023 + uT * 0.12));
  return vec2(uT * 1.15 + dot(p, vec2(0.0370, 0.0165)) + 0.42 * a, uBeat * mix(0.66, 1.0, g) * mix(1.0, 0.10 + 0.42 * smoothstep(3.0, 16.0, length(p)), uCalm));
}
// a number of a cell's own, by its middle (-1 to 1): smooth, so that a middle known to a tenth of a um gives one shade over the whole cell
float lot(vec2 c, float k) { return sin(c.x * 1.31 + k + 1.7 * sin(c.y * 0.93 + k)) * sin(c.y * 1.57 + 2.0 * k + 1.3 * sin(c.x * 1.13)); }
// how a cell fares: taken and full of it (bright, four or five cells deep), used up behind that; on its guard before it; the call as it passes. The first cell is the one we were in
vec4 fate(vec2 c) {
  if (uRing.x + uRing.y < 0.5) return vec4(0.0);
  float d = length(c - vec2(1.0, -3.0)), h1 = lot(c, 0.0), h2 = lot(c, 2.4), grow = min(1.0, uRing.x * 0.03);
  float j = (11.0 * sin(c.x * 0.047 + 0.8 * sin(c.y * 0.031) + 0.4) * sin(c.y * 0.041 - c.x * 0.017 + 1.3) + 5.0 * sin(c.x * 0.13 + c.y * 0.09) + 11.0 * h1) * grow;
  float b = uRing.x - d + j, on = step(0.5, uRing.x) * max(smoothstep(0.0, 4.0, b), smoothstep(-44.0, -38.0, b) * smoothstep(0.86, 0.90, h2) * smoothstep(30.0, 60.0, uRing.x) * step(uRing.y, 0.5)), a = uRing.y - d + 7.0 * h2;
  return vec4(on * (1.0 - 0.94 * smoothstep(30.0, 66.0, b + 9.0 * h2)), on * smoothstep(34.0, 74.0, b + 9.0 * h2), (1.0 - on) * smoothstep(0.0, 10.0, a) * uRing.z * exp2(-max(-b - 26.0, 0.0) * 0.017) * smoothstep(-330.0, -200.0, b), exp2(-(a - 9.0) * (a - 9.0) * 0.0075) * uRing.w * (1.0 - on));
}
vec4 cellAt(vec2 p) { return texture2D(uCells, vec2(p.x, -p.y) / ${meta.P.toFixed(1)}); }
`;
  const parts = {}, put = (name, m, order) => { m.frustumCulled = false; m.renderOrder = order || 0; m.name = name; G.add(m); parts[name] = m; return m; };
  // ------------------------------------------------------------------ the hairs --
  // each a ribbon turned to the eye and lit as the round rod it stands for, bent by the table. aStrip: across (-1 to 1), up (0 to 1), how wide there
  function strip(rows) {
    const P = [], I = []; for (const [s, w] of rows) for (const x of [-1, 1]) P.push(x, s, w);
    for (let i = 0; i + 1 < rows.length; i++) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    return [P, I];
  }
  const HAIR = LAWN + `
#ifdef attribute
attribute vec4 iRoot, iHair; uniform vec4 uLod; uniform float uThick, uRim, uDeepT;   // (three.js names the word in a vertex shader alone)
#endif
uniform float uTuft; uniform highp sampler2DArray uGrain; float some(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
#ifdef FX_FLAT
#define FUZZ 1.0
#else
#define FUZZ mix(1.0, 1.10, smoothstep(2.4, 1.2, uW) * step(uTuft, 1.5))
#endif
varying vec3 vSide; varying vec4 vHair; varying vec4 vFate; varying vec2 vRootZ;`;
  const uFat = {}, hairMat = {}, ROOT = {};
  // (a small clearing round the spot where we land, so that what stands behind it stands back; the rest in order of its distance: from close to, only the nearest are drawn)
  function roots(k) {
    if (ROOT[k]) return ROOT[k]; const a = M.arr('carpet', k), b = M.arr('carpet', k + 'B'), far = i => Math.hypot(a[4 * i], a[4 * i + 1]), id = []; for (let i = 0; i < a.length / 4; i++) if (k !== 'near' || Math.hypot(a[4 * i] / 1.05, (a[4 * i + 1] + .1) / 1.35) > 1) id.push(i);
    if (k === 'full' || k === 'mid') id.sort((i, j) => far(i) - far(j)); const A = new Float32Array(4 * id.length), B = new Uint8Array(4 * id.length); id.forEach((i, j) => { for (let c = 0; c < 4; c++) { A[4 * j + c] = a[4 * i + c]; B[4 * j + c] = b[4 * i + c]; } }); return (ROOT[k] = [A, B]);
  }
  // (the solid hairs of a headset: the ones nearest to you first, so that what they hide costs nothing. In two lots, those that are always drawn (share KEEP) before the rest)
  const KEEP = { near: .62, stubs: .5, full: 1 };
  function front(k, far) {
    const [a, b] = roots(k); if (k === 'full') return [a, b]; const n = a.length / 4, m = far ? n : Math.ceil(n * KEEP[k]), by = (i, j) => a[4 * j + 1] - a[4 * i + 1], id = Array.from({ length: n }, (e, i) => i), A = new Float32Array(4 * n), B = new Uint8Array(4 * n);
    id.slice(0, m).sort(by).concat(id.slice(m).sort(by)).forEach((i, j) => { for (let c = 0; c < 4; c++) { A[4 * j + c] = a[4 * i + c]; B[4 * j + c] = b[4 * i + c]; } }); return [A, B];
  }
  // (the tufts of a headset: hundreds of ribbons with gaps behind each other cost 5 ms a frame there. The first cells behind the cut, as wide as you see, are all that shows: sorted by how far they are, their depth counted DEEP times)
  const DEEP = 4.5; let RIM = null;
  function rim(k, d) {
    const [a, b] = roots(k), n = a.length / 4, far = i => Math.hypot(a[4 * i], d * a[4 * i + 1]), id = Array.from({ length: n }, (e, i) => i).sort((i, j) => far(i) - far(j)), A = new Float32Array(4 * n), B = new Uint8Array(4 * n); RIM = new Float32Array(n);
    id.forEach((i, j) => { RIM[j] = far(i); for (let c = 0; c < 4; c++) { A[4 * j + c] = a[4 * i + c]; B[4 * j + c] = b[4 * i + c]; } }); return [A, B];
  }
  function hairs(name, rows, o) {
    const as = o.as || name, [P, I] = strip(rows), [root, own] = o.flat ? front(as, o.far) : o.deep ? rim(as, o.deep) : roots(as), n = root.length / 4, g = new THREE.InstancedBufferGeometry(), lod = uFat[name] = uFat[as] || v1(new THREE.Vector4(1, 1, 0, 0));
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(.577), 3)); g.setIndex(I);
    g.setAttribute('iRoot', new THREE.InstancedBufferAttribute(root, 4)); g.setAttribute('iHair', new THREE.InstancedBufferAttribute(own, 4, true)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const m = FX.solid(set, { geo: g, rough: .52, wrap: .5, col: '#ffffff', head: HAIR, uniforms: Object.assign({ uLod: lod, uThick: v1(o.thick || .125), uTuft: v1(o.tuft || 1), uRim: U.uRim, uDeepT: v1(o.deep || 0) }, U), side: THREE.DoubleSide, soft: !o.flat, flat: o.flat,
      move: 'vCol = vec4(1.0);', last: `
  { float len = iHair.y * 8.0, s = position.y, stub = step(len, 2.0); float z0 = iRoot.y; vec2 r0 = iRoot.xy + vec2(0.0, uCut), c = iRoot.zw + vec2(0.0, uCut); vec4 ft = fate(c);
    vec2 sw = swell(mix(r0, c, 0.55)); float ph = sw.x + 0.17 * (iHair.z - 0.5) + 0.05 * (iHair.w - 0.5), k = sw.y * (1.0 - stub) * (1.0 - 0.75 * ft.y) * (1.0 - 0.8 * ft.z);
    len *= 1.0 - 0.34 * ft.y * (0.5 + 0.5 * iHair.w);
    // at rest: a slight lean of the cell's own, and away from the spot where we go in
    // (close to, where they would be seen to run through each other, neighbours lean and bend nearly alike)
    vec2 lean = mix(1.0, 0.12, uCalm) * (0.16 * vec2(cos(iHair.z * 37.0), 0.7 * sin(iHair.z * 53.0)) + 0.10 * vec2(cos(iHair.w * 41.0), sin(iHair.w * 77.0))) + 0.075 * uCalm * vec2(sin(r0.x * 0.83 + 1.3 * sin(r0.y * 0.71)), sin(r0.y * 0.77 + 1.1 * sin(r0.x * 0.63 + 1.0))); float rd = length(r0); lean += normalize(r0 + vec2(0.0, -0.6)) * 0.24 * uGo * exp2(-rd * 0.45); lean.y -= 0.10 * exp2(z0 * 0.8); lean += (c - r0) * (0.055 * ft.z - 0.02);
    vec3 rest = vec3(lean.x * s * (0.35 + 0.65 * s), s * (1.0 - 0.32 * dot(lean, lean) * s), lean.y * s * (0.35 + 0.65 * s)), rt = vec3(lean.x * (0.35 + 1.3 * s), 1.0, lean.y * (0.35 + 1.3 * s));
    float v = (s * 16.0 + 0.5) / 17.0; vec3 b = textureLod(uBeatT, vec2(ph, v), 0.0).xyz, b2 = textureLod(uBeatT, vec2(ph, v + 0.03), 0.0).xyz, b1 = textureLod(uBeatT, vec2(ph, v - 0.03), 0.0).xyz;
    vec3 q = mix(rest, b + vec3(lean.x, 0.0, lean.y) * 0.45 * s, k), T = mix(rt, (b2 - b1) * 16.0, k);
    { float a0 = 0.95 * r0.x + 1.6 * sin(r0.y * 0.8 + 0.4 * r0.x) + 0.4 * iHair.w, b0 = 4.0 + 0.5 * iHair.w, sw0 = 0.028 * (1.0 - stub) * (0.8 + 0.3 * iHair.w), c0 = 0.5 * r0.y + 0.9 * sin(r0.x * 0.45); vec2 d0 = vec2(cos(c0), sin(c0)); q.xz += d0 * sw0 * (sin(a0 + b0 * s) - sin(a0)); T.xz += d0 * sw0 * b0 * cos(a0 + b0 * s); }   // (no two bend alike)
    q.z = min(q.z, 0.12 - z0 * 0.10); vec3 P3 = vec3(r0.x, -0.05, r0.y) + q * len;
    float show = smoothstep(0.0, 0.10, uLod.x - iHair.x), inner = smoothstep(uLod.w * 1.24, uLod.w, abs(r0.x)) * smoothstep(-6.4, -5.0, z0); show *= mix(1.0, smoothstep(0.0, 0.12, uLod.z * 1.12 - iHair.w), uLod.w > 0.0 ? inner : 0.0);
    show *= uDeepT > 0.0 ? smoothstep(uRim, uRim * 0.8, length(iRoot.xy * vec2(1.0, uDeepT))) : smoothstep(uReach, uReach * 0.8, length(iRoot.xy)); show *= 1.0 - smoothstep(0.35, 0.65, ft.y * 1.05 - 0.5 * iHair.w);   // (behind the front the lawn is thin)
    vP = (uSI * modelMatrix * vec4(P3, 1.0)).xyz; vec3 E = fxEye() - vP, Tw = mat3(uSI * modelMatrix) * T, sd = cross(E, Tw); sd /= max(length(sd), 1e-6);
    float px = fxWide(fxClip(vP)), scale = length((uSI * modelMatrix)[0].xyz), wide = max(uThick * uLod.y * mix(1.0, 0.45, stub) * scale, 0.62 * px) * show * position.z; if (uTuft < 1.5) { float y0 = s * len, own0 = some(iHair.w * 255.0 + iHair.z * 53.0); wide *= (0.86 + 0.26 * own0) * (1.0 - 0.10 * s - mix(0.30, 0.12, stub) * smoothstep(0.80, 1.0, s)) * (1.0 + 0.85 * exp2(-y0 * mix(12.0, 22.0, stub))); }   // (narrower to the tip, and it widens where it grows out of the skin)
    vP += sd * (wide * position.x * FUZZ); vV = fxEye() - vP; vSide = sd; vN = normalize(cross(Tw, sd)); if (dot(vN, vV) < 0.0) vN = -vN;
    { vec3 e = fxEye() - vP; vBk = fxBack(normalize(mat3(uS) * -e)); vOn = uA * mix(1.0, fxFog(length(e)), uFogK.z); }   // (the haze where it stands, not where the lawn begins)
    vHair = vec4(position.x * FUZZ, min(P3.y / 6.2, 1.2), iHair.w, stub); vFate = ft; vRootZ = vec2(z0, s); on = show > 0.002 ? on : 0.0; }`,
      body: `
  { float a = clamp(vHair.x, -1.0, 1.0), h = vHair.y, own = vHair.z;
    if (FUZZ > 1.001) { float g = texture(uGrain, vec3(sign(vHair.x) * 0.31 + own * 5.0, h * 6.2 * mix(1.1, 1.9, vHair.w) + own, 4.0)).z, over = abs(vHair.x) - 1.0; fxCov *= clamp((smoothstep(0.52, 0.80, g) * 0.10 - over) / max(fwidth(vHair.x), 1e-5) + 0.5, 0.0, 1.0); }   // (close to: a sparse fuzz of sugars on its skin, seen where it turns away)
    if (uTuft > 1.5) {   // (a tuft: so many hairs side by side on one ribbon, each as long as it likes, gaps between them opening to the tips)
      float u = (a * 0.5 + 0.5) * uTuft, id = min(floor(u), uTuft - 1.0), fw = max(fwidth(vHair.x) * uTuft, 1e-4), r1 = some(id + floor(vHair.z * 255.0) * 7.0), tip = 1.0 - 0.30 * r1, wd = mix(1.12, 0.74, vRootZ.y) * (1.0 - 0.32 * smoothstep(tip - 0.20, tip, vRootZ.y)), l = 2.0 * (u - id) - 1.0, plain = smoothstep(0.55, 1.4, fw), ft2 = max(fwidth(vRootZ.y), 1e-4);
      fxCov *= mix(clamp((wd - abs(l)) / fw + 0.5, 0.0, 1.0), min(1.0, wd), plain) * clamp((tip - 0.026 * (1.0 - sqrt(max(1.0 - l * l / (wd * wd), 0.0))) - vRootZ.y) / ft2 + 0.5, 0.0, 1.0); a = clamp(l / wd, -1.0, 1.0) * (1.0 - plain) * 0.90; own = mix(some(id * 3.0 + r1), 0.5, plain); }
    float front = exp2(min(vRootZ.x, 0.0) * 0.42); vec3 T = normalize(cross(vN, vSide)); m.n = normalize(normalize(vN) * sqrt(max(1.0 - a * a, 0.02)) + normalize(vSide) * a);
    vec3 low = vec3(0.42, 0.090, 0.075), top = vec3(0.97, 0.605, 0.490); m.col = mix(mix(low, top * 0.62, smoothstep(70.0, 220.0, uW)), top, smoothstep(0.0, 1.0, h)) * (0.80 + 0.36 * own);
    m.open = clamp(mix(0.06 + 0.34 * front, 1.0, h * h), 0.0, 1.0); m.sun = clamp(mix(0.01 + 0.34 * front, 1.0, smoothstep(0.30, 1.0, h)), 0.0, 1.0); { float wide = 0.7 * smoothstep(60.0, 190.0, uW); m.open = mix(m.open, 0.85, wide); m.sun = mix(m.sun, 0.80, wide); }
    { float y = h * 6.2 + 0.05 * sqrt(max(1.0 - a * a, 0.0)); fxCov *= clamp(y / max(fwidth(h) * 6.2, 1e-5) + 0.5, 0.0, 1.0); h = max(h, 0.0); }
    if (uTuft < 1.5) fxCov *= clamp((1.0 - mix(0.017, 0.066, vHair.w) * (1.0 - sqrt(max(1.0 - a * a, 0.0))) - vRootZ.y) / max(fwidth(vRootZ.y), 1e-5) + 0.5, 0.0, 1.0);   // (and ends in a round tip)   // (it stands in the skin with a round foot)
    m.col *= 1.0 - 0.20 * exp2(-a * a * 9.0) * smoothstep(20.0, 8.0, uW);   // (the bundle of rods inside, seen through it)
    // close to, down between their feet: lit from the open side, a soft skin with its own small grain, dark only where they stand in the ground
    if (uW < 14.0) { float near = smoothstep(12.0, 2.0, uW), y = h * 6.2, back = exp2(min(vRootZ.x, 0.0) * 1.1); vec4 g = texture(uGrain, vec3(a * 0.075 + own * 7.0, y * 0.62 + own * 3.0, 4.0)), g2 = texture(uGrain, vec3(a * 0.03 + own * 5.0, y * 0.16, 3.0));
      vec3 S0 = normalize(vSide); m.n = normalize(m.n - near * (S0 * ((g.x - 0.5) * 0.17 + (g2.x - 0.5) * 0.30) + T * ((g.y - 0.5) * 0.15 + (g2.y - 0.5) * 0.12)));
      m.col = mix(m.col, mix(vec3(0.36, 0.085, 0.072), vec3(0.90, 0.420, 0.315), smoothstep(0.05, 0.95, back)) * (0.72 + 0.34 * own + 0.24 * (g2.z - 0.5)), near * 0.80 * (1.0 - smoothstep(0.25, 0.8, h))); float foot = 1.0 - 0.45 * exp2(-y * 5.0), skin = exp2(-max(y, 0.0) * mix(16.0, 24.0, vHair.w)); { vec4 g5 = texture(uGrain, vec3(a * 0.20 + own * 3.0, y * 1.9 + own, 4.0)); float bit = smoothstep(0.62, 0.86, g5.z) * smoothstep(3.0, 1.0, uW); m.n = normalize(m.n - near * 0.22 * (S0 * (g5.x - 0.5) + T * (g5.y - 0.5))); m.col *= 1.0 + near * (0.30 * (g.z - 0.5) + 0.20 * bit); }
      m.open = mix(m.open, (0.16 + 0.70 * back) * foot, near * (1.0 - h)); m.sun = mix(m.sun, (0.08 + 0.66 * back) * foot, near * (1.0 - h)); m.emi += near * (1.0 - h) * vec3(0.95, 0.36, 0.24) * (0.06 + 0.55 * a * a * a * a) * (0.35 + 0.65 * back) * foot; m.col = mix(m.col, vec3(0.70, 0.35, 0.26) * 0.98, near * skin); m.open = mix(m.open, 0.72, near * skin); m.sun = mix(m.sun, 0.60, near * skin); m.n = normalize(mix(m.n, vec3(0.0, 1.0, 0.0), near * 0.75 * skin)); }
    float rim = 1.0 - sqrt(max(1.0 - a * a, 0.0)); m.emi = m.col * vec3(1.0, 0.66, 0.56) * ((0.10 + 0.95 * rim) * h * h * m.open); { float th = dot(T, normalize(V + BEHIND)); m.emi += vec3(1.0, 0.80, 0.70) * (0.42 * pow(max(1.0 - th * th, 0.0), 26.0) * smoothstep(0.35, 1.0, h) * (1.0 - a * a)); }   // (light that has gone through it)
    m.col = mix(m.col, vec3(0.30, 0.15, 0.14), 0.62 * vFate.y); m.emi *= 1.0 - 0.7 * vFate.y;
    m.col = mix(m.col, uCarry, 0.80 * vFate.x); m.emi += uCarry * (0.50 * vFate.x * (0.35 + 0.65 * h));
    m.col = mix(m.col, uShut * 0.50 + 0.05, 0.34 * vFate.z); m.emi += uShut * ((0.04 * vFate.z + 0.34 * vFate.w) * h); }` });
    hairMat[name] = m; return put(name, new THREE.Mesh(g, m), o.order || 1);
  }
  const NEAR = [0, .012, .03, .07, .2, .33, .46, .58, .70, .80, .88, .94, 1].map(s => [s, 1]), STUB = [0, .03, .08, .18, .45, .85, 1].map(s => [s, 1]);
  const FULL = [0, .22, .42, .62, .8, .9, 1].map(s => [s, 1]); hairs('near', NEAR, { order: 0 }); hairs('full', FULL, { order: 0 });
  // (the same hairs for a headset close to the virus, their round tips in the shape: FX.solid, flat)
  const domed = rows => rows.map(([s, w]) => [s * .955, w]).concat([.35, .62, .82, .95, 1].map(k => [.955 + .045 * k, Math.max(.03, Math.sqrt(1 - k * k))]));   
  hairs('mid', [[0, .8], [.42, 1], [.76, 1], [1, 1]], { thick: .92, tuft: 6, order: 1 }); hairs('midC', [[0, .8], [.42, 1], [.76, 1], [1, 1]], { thick: .92, tuft: 6, order: 1, as: 'mid', deep: DEEP }); hairs('far', [[0, 1], [.5, 1], [1, 1]], { thick: 1.6, tuft: 8, order: 1 }); hairs('stubs', STUB, { order: 0 }); hairs('nearF', domed(NEAR), { order: 0, as: 'near', flat: true }); hairs('stubsF', domed(STUB), { order: 0, as: 'stubs', flat: true }); hairs('fullF', domed(FULL), { order: 0, as: 'full', flat: true });
  // (and from a few cells away, where a hair is some pixels wide: the same with a third of the corners, and no stubs behind the first rows, which nobody sees)
  const COARSE = [[0, 1], [.34, 1], [.62, 1], [.82, 1], [.955, 1], [1, .35]]; for (const k of ['near', 'full']) hairs(k + 'C', COARSE, { order: 0, as: k, flat: true, far: true });
  hairs('stubsC', [[0, 1], [.5, 1], [.94, .9], [1, .35]], { order: 0, as: 'stubs', flat: true, far: true }); const ROWS = (() => { const [a] = front('stubs', true); let i = 0; while (i < a.length / 4 && a[4 * i + 1] > -5) i++; return i; })();
  // -- the ground: rings about the spot, from the skin between the hairs' feet to the lawn as it looks from afar, 60 mm wide
  const RR = [.0]; for (let r = .45; r < 6e4;) { RR.push(r); r *= r < 3 ? 1.16 : r < 130 ? 1.062 : 1.13; }
  const NA = 44; { }
  function half(rad, na, skirt) {
    const P = [], I = [], nr = rad.length; for (let i = 0; i < nr; i++) for (let j = 0; j <= na; j++) { const u = j / na, a = Math.PI * (u + .035 * Math.sin(2 * Math.PI * u) * -1); P.push(rad[i] * Math.cos(a), i, -rad[i] * Math.sin(a)); }
    for (let i = 0; i + 1 < nr; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); return g;
  }
  // (the same, whole: its front half is drawn only when the lawn reaches this side of the cut, and ends at the cut)
  function disc(rad, na) { const g = half(rad, na), P = Array.from(g.attributes.position.array), I = Array.from(g.index.array), n = P.length / 3, k = I.length; for (let i = 0; i < n; i++) P.push(P[3 * i], P[3 * i + 1], -P[3 * i + 2]); for (let i = 0; i < k; i += 3) I.push(n + I[i], n + I[i + 2], n + I[i + 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I); g.userData.half = k; return g; }
  // the skin's edge along the cut: a rounded lip, position (x, -1 - how far round it, 0). Its triangles come first, so that both halves of the disc can be drawn after it
  function lipped(g) { const P = Array.from(g.attributes.position.array), I = Array.from(g.index.array), xs = [0], o = P.length / 3, L = []; for (let r = .15; r < 64;) { xs.push(r); r += r < 14 ? .28 : r < 30 ? .7 : 1.6; } const X = [...xs.slice(1).reverse().map(x => -x), ...xs]; for (const x of X) for (let i = 0; i < 5; i++) P.push(x, -1 - i / 4, 0); for (let j = 0; j + 1 < X.length; j++) for (let i = 0; i < 4; i++) { const a = o + 5 * j + i; L.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); h.setIndex(L.concat(I)); h.boundingSphere = g.boundingSphere; h.userData.half = L.length + g.userData.half; return h; }
  const GOB = `float dome(vec4 c, vec2 p) { float e = 1.0 - min(c.z * 1.7, 1.0), r = length(p); return clamp((c.w - 0.58) * 3.0, 0.0, 1.0) * 3.2 * sqrt(max(1.0 - e * e, 0.0)) * smoothstep(3.0, 9.0, r); }`;
  const ground = put('ground', new THREE.Mesh(lipped(disc(RR, NA)), FX.solid(set, { geo: { attributes: {}, userData: {} }, rough: .5, wrap: .35, col: '#ffffff', coat: .5, side: THREE.DoubleSide, uniforms: Object.assign({ uFur: v1(tex('fur')), uFace: v1(tex('face')), uEdge: v1(new THREE.Vector2(2, 6)), uHole: v1(0) }, U),
    head: LAWN + GOB + 'uniform vec2 uEdge; uniform float uHole; uniform sampler2D uFace; varying vec4 vW;', fhead: 'uniform sampler2D uFur; uniform highp sampler2DArray uGrain;',
    move: `bool lip = p.y < -0.5; float turn = -1.0 - p.y; vec2 g = p.xz; if (p.y < 0.5) g = g; if (length(g) < 0.46) g = p.y < 0.5 ? vec2(0.46 * uHole, 0.0) : g; g.y = min(g.y, uCut); { float back = uCut - g.y, r = length(g), cn = smoothstep(uEdge.x, uEdge.y, back + 0.0 * r); vec4 c = textureLod(uCells, vec2(g.x, -g.y) / ${meta.P.toFixed(1)}, 0.0); vec2 sw = swell(g); vec3 tp = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).xyz;
      float gb = clamp((c.w - 0.5) * 2.0, 0.0, 1.0), lawn = mix(6.1, 6.6 * tp.y, sw.y) - mix(1.7, 0.55, smoothstep(26.0, 80.0, max(r, uW))) - 0.9 * (1.0 - smoothstep(0.0, 0.5, c.z)) * smoothstep(400.0, 60.0, r); p = vec3(g.x, mix(dome(c, g) * smoothstep(0.0, 1.6, back), mix(lawn, 3.4, gb * smoothstep(300.0, 60.0, r)), cn), g.y); vW = vec4(p, cn); } n = vec3(0.0, 1.0, 0.0);
      if (lip) { float x = position.x; vec4 c = textureLod(uFace, vec2(x / ${meta.P.toFixed(1)} + 0.5, 1.6 / ${meta.faceDeep.toFixed(1)}), 0.0); float e = 1.0 - min(c.x * 1.5, 1.0), H = 3.0 * smoothstep(0.70, 0.90, c.w) * sqrt(max(1.0 - e * e, 0.0)), th = min(0.34, 0.026 * uW) * smoothstep(1.1, 2.4, uW), wall = c.x * 2.0, dip = exp2(-wall * wall * 14.0);
        float up = H + th * (0.30 + 0.24 * sin(x * 1.7 + 0.8 * sin(x * 0.9)) + 0.10 * sin(x * 4.3 + 1.0) - 0.75 * dip), down = th * (1.10 + 0.30 * sin(x * 2.6 + 1.0 + sin(x * 1.1)) + 0.12 * sin(x * 6.1)); p = vec3(x, up - down * turn, uCut + 0.40 * th * sin(3.1416 * turn)); n = vec3(0.0, cos(3.1416 * turn), 0.35 + sin(3.1416 * turn)); vW = vec4(p.x, dip, turn, -1.0); if (uW > 260.0) p = vec3(0.0, -4.0, uCut); }`,   // (from further off it is far thinner than a pixel)
    body: `
  { vec2 p = vW.xz; vec4 cm = cellAt(p - vec2(0.9 * vW.w, 0.0)); vec2 ctr = p + (cm.xy - 0.5) * 16.0, off = (cm.xy - 0.5) * 16.0; float e = cm.z * 3.0, gb = clamp((cm.w - 0.5) * 2.0, 0.0, 1.0), cn = vW.w; vec4 ft = fate(ctr);
    vec2 sw = swell(p); vec3 tp = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).xyz, tl = textureLod(uBeatT, vec2(sw.x, 0.85), 0.0).xyz; float fine = clamp(1.0 - 2.5 * fwidth(sw.x), 0.0, 1.0), k = sw.y * fine * (1.0 - 0.75 * ft.y) * (1.0 - 0.8 * ft.z);
    vec2 sh = mix(vec2(1.1, 0.0), vec2(tp.x, tp.z) * 6.4, k); vec4 fu = texture2D(uFur, (p - sh * 0.8) / ${meta.fur.toFixed(1)}); { float away = smoothstep(45.0, 150.0, uW); fu = mix(fu, vec4(0.5, 0.5, ${meta.furTall.toFixed(3)}, 0.62), max(0.86 * uOver, max(0.78 * away, 0.70 * smoothstep(75.0, 24.0, max(length(p), uW))))); float own = 0.5 + 0.5 * sin(ctr.x * 1.31 + 2.0 * sin(ctr.y * 0.93)) * sin(ctr.y * 1.73 + ctr.x * 0.41); fu.w += 0.42 * (own - 0.5) * (0.35 + 0.65 * away); fu.z += 0.12 * (own - 0.5) * away - 0.20 * away * smoothstep(0.55, 0.0, cm.z) * smoothstep(420.0, 160.0, uW); }
    float far = smoothstep(150.0, 700.0, uW), rim = smoothstep(0.0, 0.85, e), h = fu.z;
    h *= mix(1.0, mix(0.55, 1.0, rim), smoothstep(0.62, 0.40, fu.z) * 0.8); h = mix(h, h * smoothstep(0.55, 0.95, h + 0.25 * fu.w), 0.8 * ft.y);
    vec3 dir = normalize(mix(vec3(0.18, 1.0, 0.0), tp - tl, k) + vec3(0.12, 0.0, 0.0)); float h1 = lot(ctr, 0.0), h3 = lot(ctr, 4.1);
    vec3 low = vec3(0.34, 0.070, 0.058), top = vec3(0.97, 0.590, 0.475); vec3 lawn = mix(low, top, smoothstep(0.22, 0.98, h)) * (0.80 + 0.36 * fu.w);
    vec3 nf = normalize(vec3((fu.x - 0.5) * 1.5 + dir.x * 0.35, 1.0, (fu.y - 0.5) * 1.5 + dir.z * 0.35));
    lawn *= mix(0.60, 1.0, smoothstep(24.0, 75.0, max(length(p), uW))); float crest = tp.y; lawn *= mix(1.0, 0.52 + 0.62 * smoothstep(0.50, 0.99, crest), k); lawn = mix(lawn, lawn * vec3(1.0, 0.86, 0.82), k * smoothstep(0.85, 0.5, crest));
    if (far > 0.0) { vec4 w1 = texture(uGrain, vec3(p * 0.00071 + 0.2, 3.0)), w2 = texture(uGrain, vec3(p * 0.0029 + 0.6, 3.0)); vec2 sl = (w1.xy - 0.5) * 0.62 + (w2.xy - 0.5) * 0.34; nf = normalize(nf + vec3(-sl.x, 0.0, -sl.y) * far); lawn *= mix(vec3(1.0), mix(vec3(0.80, 0.62, 0.62), vec3(1.08, 1.02, 0.98), smoothstep(0.25, 0.75, 0.6 * w1.z + 0.4 * w2.z)), far); }   // (from afar: soft folds, redder in the hollows)
    float crestH = dot(dir, normalize(normalize(vV) + BEHIND)); float shineH = pow(max(1.0 - crestH * crestH, 0.0), 16.0) * smoothstep(0.30, 0.9, h);
    // a goblet: bald, domed, wet, dark round its rim where the hairs of its neighbours stand over it
    float bald = gb * smoothstep(0.25, 0.75, cm.z + 0.12); vec3 nd = normalize(vec3(-off.x * 0.22, 1.0, -off.y * 0.22)); vec3 gob = mix(vec3(0.46, 0.17, 0.14), vec3(0.80, 0.50, 0.40), smoothstep(0.3, 1.0, cm.z));
    // the skin between the feet of the hairs
    vec3 skin = vec3(0.70, 0.35, 0.26); vec2 gs = vec2(0.0); float pits = 0.5; if (uW < 14.0) { vec4 g = texture(uGrain, vec3(p * 0.42, 4.0)); vec4 g2 = texture(uGrain, vec3(p * 0.13 + 0.3, 3.0)); gs = (g.xy - 0.5) * 0.7 + (g2.xy - 0.5) * 0.5; pits = g.z; float nr = smoothstep(5.0, 1.0, uW); if (nr > 0.0) { vec4 g3 = texture(uGrain, vec3(p.yx * 2.1 + 0.17, 4.0)); gs += nr * (g3.xy - 0.5) * 0.5; pits = mix(pits, 0.5 + 0.3 * (g3.z - 0.5), nr); } }
    vec3 ns = normalize(vec3(-gs.x, 1.0, -gs.y)); skin *= 0.86 + 0.28 * pits; skin *= mix(1.0, smoothstep(0.0, 0.22, e), 0.45);
    m.col = mix(mix(skin, gob, bald), mix(lawn, gob, bald), cn); m.n = normalize(mix(mix(ns, nd, bald), mix(nf, nd, bald), cn));
    float deep = exp2(min(p.y, 0.0) * 0.55); m.open = mix(mix(mix(0.20, 0.75, deep) , 0.85, uCalm * exp2(-length(p) * 0.35)), mix(0.30, 1.0, h), cn); m.sun = mix(mix(0.14 + 0.5 * deep, 0.9, uCalm * exp2(-length(p) * 0.35)), mix(0.35, 1.0, h), cn); m.open = mix(m.open, 0.8, 0.7 * bald); m.sun = mix(m.sun, 0.8, 0.7 * bald);
    m.rough = mix(mix(0.46, mix(0.55, 0.36, far), cn), 0.24, bald); m.coat *= mix(0.8, 0.30 + 0.70 * far, cn * (1.0 - bald));
    m.emi = m.col * vec3(1.0, 0.62, 0.52) * (0.22 * cn * h * h) + vec3(1.0, 0.76, 0.66) * (0.20 * cn * (1.0 - bald) * shineH * (0.4 + 0.6 * fu.w));
    // from above: a mosaic of cells, each its own shade, a dark line round it
    float edge = 1.0 - smoothstep(0.16, 0.60, cm.z); if (uOver > 0.0) { m.col *= mix(1.0, (0.90 + 0.22 * h1) * mix(1.0, 0.50, edge), uOver); m.col = mix(m.col, vec3(0.90, 0.62, 0.45) * (0.75 + 0.35 * cm.z), 0.75 * uOver * gb); m.n = normalize(m.n + uOver * vec3(-off.x, 0.0, -off.y) * mix(0.045, 0.10, gb)); m.emi *= 1.0 - 0.5 * uOver; }
    // used up: dull, some with their hairs gone, flat and pale grey, some shrunk from their neighbours
    float bare = smoothstep(0.0, 0.25, h3) * ft.y; m.col = mix(m.col, mix(vec3(0.200, 0.105, 0.105), vec3(0.330, 0.225, 0.215), bare) * (0.80 + 0.35 * fu.w + 0.20 * h1) * mix(1.0, 0.35, edge * uOver), 0.86 * ft.y); m.emi *= 1.0 - ft.y; m.n = normalize(mix(m.n, vec3(0.0, 1.0, 0.0), 0.6 * bare));
    m.col = mix(m.col, uCarry * (0.72 + 0.30 * fu.w + 0.18 * h1) * mix(1.0, 0.40, edge), 0.92 * ft.x); m.emi = mix(m.emi, uCarry * (0.20 + 0.42 * h) * mix(1.0, 0.25, edge), ft.x);
    float seam = smoothstep(0.62, 0.10, cm.z); float line = mix(seam, 0.38, smoothstep(180.0, 420.0, uW)); line = mix(line, 1.0 - smoothstep(0.12, 0.44, cm.z), uOver); m.col = mix(m.col, uShut * 0.42 + 0.03, ft.z * (0.16 + 0.62 * line)); m.emi *= 1.0 - 0.7 * ft.z; m.n = normalize(mix(m.n, vec3(0.0, 1.0, 0.0), 0.5 * ft.z)); m.emi += uShut * (ft.z * (0.012 + mix(0.20, 0.55, uOver) * line) + ft.w * (0.16 + 0.44 * h)); { float gap = uOver * (1.0 - smoothstep(0.03, 0.13, cm.z)); m.col *= 1.0 - 0.75 * gap; m.emi *= 1.0 - 0.85 * gap; }
    if (vW.w < -0.5) {   // the lip: the skin bends over into the cut; under it, darker, the felt of threads that holds it; pinched where two cells are sewn together
      vec4 g = texture(uGrain, vec3(vW.x * 0.33, vW.z * 0.30, 4.0)); float u = clamp(vW.z, 0.0, 1.0); vec4 fl = fate(vec2(vW.x, uCut - 2.0)); m.n = normalize(vN + 0.35 * vec3(g.x - 0.5, g.y - 0.5, 0.0)); m.col = mix(vec3(0.86, 0.47, 0.36), vec3(0.34, 0.095, 0.090), smoothstep(0.30, 0.92, u)) * (0.86 + 0.28 * g.z) * (1.0 - 0.55 * clamp(vW.y, 0.0, 1.0)); m.rough = 0.36; m.coat = 0.7; m.open = 1.0 - 0.45 * u; m.sun = 1.0 - 0.55 * u; m.emi = m.col * vec3(1.0, 0.62, 0.52) * 0.10; m.col = mix(m.col, uCarry * (1.0 - 0.65 * u), 0.75 * fl.x); m.col = mix(m.col, uShut * 0.45, 0.5 * fl.z); } }   // (gap: between two cells the picture holds neither's middle)` })), 3);
  ground.material.side = THREE.FrontSide;
  // -- the cut face: from the surface down through the cells, the membrane they stand on, the loose tissue, the muscle. x across, y the depth (um)
  const FACE = `
uniform sampler2D uTissue; uniform highp sampler2DArray uGrain;`;
  const faceO = { rough: .40, wrap: .55, col: '#ffffff', coat: .8, uniforms: Object.assign({ uFace: v1(tex('face')), uTissue: v1(tex('tissue')) }, U), head: LAWN + 'uniform sampler2D uFace; varying vec3 vC;', fhead: FACE,
    move: `{ float far = max(14.0 * uW, min(900.0, 200.0 * uW)); p.x = clamp(p.x, -far, far); p.y = min(p.y, far); vec4 c = textureLod(uFace, vec2(p.x / ${meta.P.toFixed(1)} + 0.5, 1.6 / ${meta.faceDeep.toFixed(1)}), 0.0); float e = 1.0 - min(c.x * 1.5, 1.0), H = 3.0 * smoothstep(0.70, 0.90, c.w) * sqrt(max(1.0 - e * e, 0.0)); vC = vec3(p.x, p.y, H); p = vec3(p.x, H * max(1.0 - p.y / 3.0, 0.0) - p.y, uCut + 0.004 * uW * smoothstep(150.0, 400.0, uW)); } n = vec3(0.0, 0.0, 1.0);`,
    body: `
  { float d = vC.y, x = vC.x; vec2 px = vec2(length(vec2(dFdx(x), dFdy(x))), length(vec2(dFdx(d), dFdy(d)))); float pix = max(px.x, px.y); vec4 ft = fate(vec2(x, uCut - 2.0)); vec3 gr = texture(uGrain, vec3(vec2(x, d) * 0.21, 3.0)).xyz, gf = texture(uGrain, vec3(vec2(x * 0.71 - d * 0.23, d * 0.66 + x * 0.19), 3.0)).xyz, gq = texture(uGrain, vec3(vec2(x * 0.37 + d * 0.11, d * 0.41 - x * 0.07), 2.0)).xyz;
    float wob = 0.5 * sin(x * 0.21) + 0.35 * sin(x * 0.47 + 1.0) + 1.6 * sin(x * 0.043 + 2.0), D = ${meta.faceDeep.toFixed(1)}, base = 47.4 + wob * 0.0; vec3 col; float hgt = 0.0; vec2 sl = vec2(0.0);
    vec2 u = vec2(x / ${meta.P.toFixed(1)} + 0.5, d / D), gx = dFdx(u), gy = dFdy(u);
    if (d < 48.6) {
      vec4 a = textureGrad(uFace, vec2(u.x, clamp(u.y, 0.004, 0.996)), gx, gy); vec2 st = vec2(max(0.125, pix), max(0.125, pix)); vec4 ax = textureGrad(uFace, vec2(u.x + st.x / ${meta.P.toFixed(1)}, clamp(u.y, 0.004, 0.996)), gx, gy), ay = textureGrad(uFace, vec2(u.x, clamp(u.y + st.y / D, 0.004, 0.996)), gx, gy);
      vec2 par = vV.xy / max(vV.z, 0.3) * 1.5; float nu = (textureGrad(uFace, vec2(u.x - par.x / ${meta.P.toFixed(1)}, clamp(u.y + par.y / D, 0.004, 0.996)), gx, gy).y - 0.5) * 4.0;
      float wall = a.x * 2.0, gb = clamp((a.w - 0.5) * 2.0, 0.0, 1.0), soft = 0.20 + pix;
      sl = vec2(smoothstep(-0.1, 0.8, ax.x) - smoothstep(-0.1, 0.8, a.x), smoothstep(-0.1, 0.8, a.x) - smoothstep(-0.1, 0.8, ay.x)) * 1.7 + vec2(ax.x - a.x, a.x - ay.x) * 1.5 + (vec2(ax.z - a.z, a.z - ay.z)) * 0.35 + clamp(vec2(ax.y - a.y, a.y - ay.y), -0.05, 0.05) * 1.6 * smoothstep(0.42, 0.52, a.y); sl *= 0.125 / st.x;
      float side = max(abs(x - 1.0) - 4.5, 0.0) / 7.0, tl = uTeal * exp2(-side * side);
      vec3 cy = mix(vec3(0.50, 0.150, 0.130), vec3(0.72, 0.300, 0.250), smoothstep(0.30, 0.72, a.z) * 0.6 + 0.4 * smoothstep(0.1, 1.6, wall)); cy *= 0.72 + 1.4 * (a.w < 0.5 ? 0.5 - a.w : 0.0) + 0.42 * gr.z; cy = mix(cy, vec3(0.80, 0.40, 0.28), 0.45 * smoothstep(0.60, 0.82, a.z) * (1.0 - gb));
      { vec4 q1 = texture(uGrain, vec3(x * 0.46 + 0.05 * sin(d * 0.7), d * 0.125, 2.0)); float many = smoothstep(1.2, 2.6, d) * mix(1.0, 0.42, smoothstep(6.0, 13.0, d)) * (1.0 - smoothstep(0.16, 0.42, pix)) * (1.0 - gb), mi = smoothstep(0.55, 0.64, q1.z) * smoothstep(0.10, 0.35, wall); cy = mix(cy, vec3(0.43, 0.115, 0.095) * (0.75 + 0.6 * q1.z), 0.62 * many * mi); sl += (q1.xy - 0.5) * 0.34 * many * mi;
        float root = smoothstep(0.35, 0.75, texture(uGrain, vec3(x * 1.35, d * 0.045, 2.0)).z) * smoothstep(3.2, 0.5, d) * smoothstep(0.2, 0.5, d); cy = mix(cy, vec3(0.86, 0.50, 0.38), 0.38 * root * (1.0 - gb) * (1.0 - smoothstep(0.1, 0.3, pix))); }   // (the power plants, crowded under the hairs, and the hairs' own roots)
      // the cold light of the opened cell reaches into the cells beside it and dies away in them: no border. In it they are made of the same things: the power plants, the folded sheets
      vec3 teal = mix(vec3(0.026, 0.060, 0.058), vec3(0.066, 0.176, 0.162), a.z); if (tl > 0.01) { float col1 = floor(x / 1.15); vec2 gp = vec2(x / 1.15, d / 1.75 + 0.5 * mod(col1, 2.0) + 0.4 * sin(col1 * 2.3)), gi = floor(gp); vec4 lt = fract(sin(vec4(dot(gi, vec2(12.99, 78.23)), dot(gi, vec2(39.35, 11.14)), dot(gi, vec2(73.16, 52.24)), dot(gi, vec2(27.17, 91.93)))) * 43758.5453);
        vec2 gq2 = (fract(gp) - 0.5 - 0.16 * (lt.xy - 0.5)) * vec2(1.15, 1.75); float tilt = 0.9 * (lt.z - 0.5), ct = cos(tilt), st1 = sin(tilt); gq2 = vec2(ct * gq2.x - st1 * gq2.y, st1 * gq2.x + ct * gq2.y); gq2.x += 0.10 * sin(gq2.y * 3.0 + lt.w * 6.0); vec2 ax2 = vec2(0.24 + 0.07 * lt.w, 0.52 + 0.20 * lt.x); float el = length(gq2 / ax2), soft2 = max(0.05, 3.0 * pix), here = step(lt.w * lt.y, 0.22); float in1 = smoothstep(0.20, 0.55, wall) * (1.0 - gb) * smoothstep(0.35, 1.1, d), band = 0.5 + 0.5 * sin(6.2832 * (d * 1.9 + x * 0.55 + 1.7 * gr.z + 0.9 * gq.z)), er = smoothstep(0.62, 0.92, band) * smoothstep(0.52, 0.60, gq.z) * in1, po = here * smoothstep(1.0 + soft2, 1.0 - soft2, el) * in1, rimp = smoothstep(0.80 - soft2, 0.80 + soft2, el), fold = smoothstep(0.35, 0.75, sin(gq2.y * 26.0 + 2.0 * sin(gq2.x * 9.0 + lt.x * 6.0))) * smoothstep(0.78, 0.66, el) * (1.0 - smoothstep(0.04, 0.12, pix));
        teal = mix(teal, vec3(0.085, 0.300, 0.255), 0.55 * er); teal = mix(teal, mix(vec3(0.30, 0.115, 0.055), mix(vec3(0.44, 0.185, 0.085), vec3(0.72, 0.46, 0.25), fold), 1.0 - rimp) * (0.85 + 0.3 * gr.z), 0.94 * po); sl += gq2 / ax2 * 0.5 * smoothstep(0.6, 1.0, el) * po * tl; }
      cy = mix(cy, teal, tl);
      vec3 mu = mix(vec3(0.40, 0.140, 0.105), vec3(0.78, 0.47, 0.355), smoothstep(0.52, 1.0, 0.55 * a.z + 0.45 * (0.35 + 0.65 * gq.z))) * (0.66 + 0.6 * gr.z); mu = mix(mu, vec3(0.46, 0.13, 0.11), 0.75 * (1.0 - smoothstep(0.0, 1.5, wall))); cy = mix(cy, mix(mu, teal * (0.8 + 0.5 * gr.z), 0.92 * tl), gb);
      float nin = smoothstep(-soft, soft, nu), rim = exp2(-nu * nu * 12.0 / (1.0 + 9.0 * pix)); vec3 nc = mix(vec3(0.225, 0.058, 0.090), vec3(0.40, 0.135, 0.165), smoothstep(0.25, 0.80, 0.6 * gq.z + 0.4 * gr.z)) * (0.85 + 0.35 * smoothstep(0.0, 2.0, nu)); nc = mix(nc, vec3(0.15, 0.12, 0.35), 0.7 * tl); cy = mix(cy, nc, nin * 0.86 * (1.0 - gb)); cy = mix(cy, vec3(0.24, 0.07, 0.11), 0.45 * rim * (1.0 - gb));
      float seam = 1.0 - smoothstep(0.0, 0.07 + 1.0 * pix, wall), lip = exp2(-(wall - 0.24) * (wall - 0.24) * 90.0); cy = mix(cy, vec3(0.88, 0.50, 0.40), 0.22 * (1.0 - tl) * lip * (1.0 - smoothstep(0.2, 0.8, pix))); cy = mix(cy, vec3(0.17, 0.045, 0.045), seam * mix(0.90, 0.55, smoothstep(0.1, 0.8, pix)));
      cy *= mix(mix(vec3(0.62, 0.50, 0.60), vec3(0.74), tl), vec3(1.06, 1.02, 1.0), smoothstep(0.0, mix(1.5, 0.5, tl), wall)); { float hair1 = max(0.022, 0.8 * pix), two = exp2(-pow((wall - 0.075) / hair1, 2.0)) * (1.0 - smoothstep(0.05, 0.2, pix)); cy = mix(cy, vec3(0.86, 0.50, 0.42), 0.80 * two * tl);   // (close to: two skins side by side, a dark gap between them)
        float knot = smoothstep(0.24, 0.10, wall) * (exp2(-pow((d - 0.42) / 0.16, 2.0)) + 0.8 * exp2(-pow((d - 1.05) / 0.10, 2.0)) + 0.55 * exp2(-pow((d - 1.75) / 0.09, 2.0))) * (1.0 - smoothstep(0.08, 0.30, pix)); cy = mix(cy, vec3(0.40, 0.135, 0.105), 0.80 * min(1.0, knot)); }   // (sewn together just under the surface: the tight junction, the belt and the first of the rivets)
      cy *= mix(0.60, 1.0, smoothstep(0.0, 1.8, d)); m.open = mix(0.55, 1.0, smoothstep(0.0, 0.5, wall)); col = cy; m.rough = mix(mix(0.42, 0.22, gb), 0.85, tl); m.coat *= 1.0 - uTeal;   // (seen from inside the cell next to it: no wet shine, which broke up into white flecks)
     
      float bm = smoothstep(47.0, 47.5, d); col = mix(col, vec3(0.86, 0.55, 0.42), bm); { float lum = clamp(dot(cy, vec3(0.30, 0.45, 0.25)) * 3.0, 0.0, 1.25); col = mix(col, uCarry * (0.12 + 0.95 * lum), 0.86 * ft.x * smoothstep(50.0, 34.0, d)); m.emi = uCarry * 0.24 * lum * ft.x * smoothstep(46.0, 6.0, d); } col = mix(col, vec3(0.33, 0.15, 0.14), 0.45 * ft.y * smoothstep(50.0, 40.0, d)); col = mix(col, uShut * 0.45, 0.40 * ft.z * smoothstep(48.0, 20.0, d)); m.emi += uShut * (0.10 * ft.z * seam + 0.10 * ft.w);
    } else {
      float dd = d - 48.6; vec2 tu = vec2(x / 1024.0 + 0.31 + 0.013 * sin(x * 0.0031 + 1.0), dd / 512.0 + 0.030 * sin(x * 0.0043) + 0.018 * sin(x * 0.0017 + 2.0)), tx = dFdx(tu), ty = dFdy(tu); float row = floor(tu.y); tu.x += 0.373 * row; vec4 a = textureGrad(uTissue, tu, tx, ty), ax = textureGrad(uTissue, tu + vec2(max(0.9, pix) / 1024.0, 0.0), tx, ty), ay = textureGrad(uTissue, tu + vec2(0.0, max(0.9, pix) / 512.0), tx, ty);
      { float f = fract(tu.y), nx = smoothstep(0.90, 1.0, f); if (nx > 0.0) { a = mix(a, textureGrad(uTissue, tu + vec2(0.373, 0.0), tx, ty), nx); ax = mix(ax, a, nx); ay = mix(ay, a, nx); } }   // (each bed of it lies a little along from the one above)
      col = a.rgb * a.rgb; sl = vec2(ax.w - a.w, a.w - ay.w) * 1.5; float top = smoothstep(26.0, 0.0, dd); col = mix(col, vec3(0.78, 0.46, 0.36) * (0.8 + 0.4 * gr.z), 0.35 * top); col = mix(col, vec3(0.86, 0.55, 0.42), smoothstep(1.6, 0.2, dd));
      { float bare = smoothstep(0.05, 0.55, sin(x * 0.00231 + 1.9 * sin(dd * 0.0041 + 0.4) + 2.6 * sin(x * 0.00063)) * sin(x * 0.00097 + dd * 0.0052 + 1.0)) * smoothstep(260.0, 700.0, abs(x)) * smoothstep(40.0, 160.0, dd); vec3 st = texture(uGrain, vec3(vec2(x * 0.0021, dd * 0.0074), 1.0)).xyz; col = mix(col, mix(vec3(0.52, 0.245, 0.185), vec3(0.74, 0.43, 0.33), st.z), 0.88 * bare); sl *= 1.0 - 0.8 * bare; }   // (stretches without glands: the picture under it must not be seen to come again)
      float mus = smoothstep(900.0, 1150.0, dd + 60.0 * sin(x * 0.0037 + 1.0)); if (mus > 0.0) { vec3 g = texture(uGrain, vec3(vec2(x * 0.0011, dd * 0.0075 + 0.2 * sin(x * 0.0021)), 1.0)).xyz; col = mix(col, mix(vec3(0.30, 0.055, 0.045), vec3(0.62, 0.20, 0.15), g.z), mus); sl = mix(sl, (g.xy - 0.5) * 0.5, mus); }
      m.open = 0.72 + 0.28 * smoothstep(0.30, 0.75, a.w); m.rough = 0.44; col *= 0.92 + 0.16 * gf.z;
    }
    float keep = 1.0 - smoothstep(0.3, 1.2, pix); m.n = normalize(vec3(-sl.x * 1.6 + (gr.x - 0.5) * 0.30 + (gf.x - 0.5) * 0.18 * keep, -sl.y * 1.6 + (gr.y - 0.5) * 0.30 + (gf.y - 0.5) * 0.18 * keep, 1.0));
    float down = mix(1.0, mix(0.30, 0.55, smoothstep(60.0, 300.0, uW)), smoothstep(-6.0, 34.0, d)); m.col = col; m.sun = 0.80 * down; m.open *= down; m.emi += col * vec3(1.0, 0.45, 0.36) * 0.09 * down; }` };
  { // (its columns run along the walls of the cell at SITE, whose own face is a part by itself)
    const left = d => (d = Math.min(d, 32), -3.5 + .45 * Math.sin(.42 * d) - .012 * d), right = d => (d = Math.min(d, 32), 5.5 + .40 * Math.sin(.36 * d + .8) - .40 * Math.sin(.8) - .03 * d), DP = [3]; for (let d = 5; d <= 32; d += 2.7) DP.push(d); const low = [36, 49, 200], deep = [190, 700, 2000, 8000, 60000];   // (deep down in few broad pieces: columns 2 um wide and 6 cm long came out of the card with a wrong depth, right before the seat)
    const fine = [0]; for (let r = .6; r < 1800;) { fine.push(r); r += r < 48 ? .62 : r < 150 ? 1.6 : r * .3; } const END = fine[fine.length - 1], wide = [0, 2, 6, 14, 30, 70, 200, 900, END];
    const P = [], I = [], sheet = (xs, ds) => { const b = P.length / 3, n = xs.length; for (const d of ds) for (const x of xs) P.push(x(d), d, 0); for (let j = 0; j + 1 < ds.length; j++) for (let i = 0; i + 1 < n; i++) { const a = b + j * n + i, c = a + n; I.push(a, c, a + 1, a + 1, c, c + 1); } };
    const geo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I.slice()); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); P.length = I.length = 0; return g; };
    for (const [X, D] of [[fine, [0, 3]], [wide, [...DP, 32, ...low]]]) { sheet([...X].reverse().map(r => d => left(d) - r), D); sheet(X.map(r => d => right(d) + r), D); }
    const across = u => d => left(d) + (right(d) - left(d)) * u; sheet([0, .25, .5, .75, 1].map(across), [32, ...low]); sheet([-6e4, -9e3, -900, -200, 200, 900, 9e3, 6e4].map(x => () => x), deep); for (const xs of [[-6e4, -9e3, 9 - END], [END - 9, 9e3, 6e4]]) sheet(xs.map(x => () => x), [0, 190]); const g1 = geo(); sheet([0, .12, .25, .4, .55, .7, .85, 1].map(across), [0, 1, ...DP, 32]); const g2 = geo();
    put('face', new THREE.Mesh(g1, FX.solid(set, Object.assign({ geo: g1 }, faceO))), 2); parts.siteShare = v1(1); put('site', new THREE.Mesh(g2, FX.solid(set, Object.assign({ geo: g2 }, faceO, { part: parts.siteShare }))), 2);
  }
  // ------------------------------------------------------------------ the slime --
  // a thin clear layer that lies on the tips everywhere, thicker and thinner, with a soft skin; where the lawn is cut it is cut too, and its thickness shows. It moves one way, to the throat (right)
  const SLIME = `uniform float uSlime, uFlow; uniform highp sampler2DArray uGrain;
vec3 raft(vec2 p) { vec2 q = p - vec2(uFlow, 0.0); vec3 a = texture(uGrain, vec3(q * vec2(${(3 / 720).toFixed(7)}, 0.0074), 3.0)).xyz, b = texture(uGrain, vec3(q * vec2(${(9 / 720).toFixed(7)}, 0.0230) + 0.37, 3.0)).xyz; return vec3((a.xy - 0.5) * 0.50 + (b.xy - 0.5) * 0.62, 0.62 * a.z + 0.38 * b.z); }
float thick(float h) { return 0.42 + 0.58 * smoothstep(0.30, 0.62, h); }   // (of 2.1 um)
`;
  U.uFlow = v1(0);
  const uSlime = v1(1), SR = [0]; for (let r = 1.2; r < 3e3;) { SR.push(r); r *= r < 200 ? 1.13 : 1.3; }
  // (its cut edge: a strip along z 0, position y -1 below, -2 above)
  const slimeG = (() => { const g = half(SR, 40), P = Array.from(g.attributes.position.array), N = Array.from(g.attributes.normal.array), I = Array.from(g.index.array), X = [0]; for (let r = .5; r < 1500;) { X.push(r); r += r < 60 ? .9 : r * .12; } const xs = [...X.slice(1).reverse().map(x => -x), ...X], o = P.length / 3; for (const x of xs) for (const y of [-1, -2]) { P.push(x, y, 0); N.push(0, 1, 0); } for (let i = 0; i + 1 < xs.length; i++) { const a = o + 2 * i; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; })();
  const slime = put('slime', new THREE.Mesh(slimeG, FX.glass(set, { geo: { attributes: {}, userData: {} }, col: '#ffd2a0', rough: .16, cover: .09, edge: .42, shine: 1.0, uniforms: Object.assign({ uSlime }, U), head: LAWN + 'varying vec4 vW;' + SLIME,
    move: `{ vec2 g = p.xz + vec2(0.0, uCut); bool face = p.y < -0.5; vec3 r = raft(g); float th = thick(r.z); vec2 sw = swell(g); float ty = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).y, lift = (ty - 0.8) * 1.0 * sw.y; vW = vec4(g.x, face ? (p.y < -1.5 ? 1.0 : 0.0) : -1.0, g.y, th); p = vec3(g.x, 6.25 + lift + (p.y > -1.5 && face ? 0.0 : th * 2.1), g.y); n = face ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0); }`,
    body: `
  vec3 rf = raft(vW.xz); float th = thick(rf.z), wide = smoothstep(260.0, 60.0, uW); vec2 sw2 = swell(vW.xz); float wv = 6.2832 * sw2.x; vec4 uMore = uMore; float vOn = vOn * uSlime * smoothstep(900.0, 300.0, length(vW.xz));
  if (vW.y < -0.5) {   // its skin: low swells of its own, and the beat under it; soft lights lie on them
    vec4 g3 = texture(uGrain, vec3((vW.xz - vec2(uFlow, 0.0)) * vec2(${(36 / 720).toFixed(5)}, 0.071), 3.0)); vec2 sl2 = rf.xy * 1.05 + (g3.xy - 0.5) * 0.20 + vec2(cos(wv), 0.45 * cos(wv)) * 0.12 * sw2.y; m.n = normalize(vec3(sl2.x, 1.0, sl2.y)); uMore.x = 0.03 + 0.10 * th; uMore.z = 0.55;
    vec3 H = normalize(V + vec3(-0.06, 0.42, -0.905)); float s = max(dot(m.n, H), 0.0), s2 = max(dot(m.n, normalize(V + uKey)), 0.0), e0 = 1.0 - abs(dot(m.n, V)); m.emi = (vec3(1.0, 0.92, 0.84) * (wide * (0.95 * pow(s, 340.0) + 0.30 * pow(s, 60.0)) + 0.06 * pow(s, 12.0)) + uKeyC * 0.35 * pow(s2, 160.0)) / (e0 * e0 + 0.1); }
  else {   // cut open: clearer in the middle, a bright line where its skin bends over, finest threads along it
    float y = vW.y, up = fwidth(y), top = exp2(-pow((1.0 - y) / max(0.10, 1.6 * up), 2.0)), low = 0.0, soft = smoothstep(0.0, max(0.45, 2.0 * up), y); vec4 g4 = texture(uGrain, vec3((vW.x - uFlow) * ${(90 / 720).toFixed(4)}, y * 0.33 * vW.w + 0.2, 1.0)); m.n = normalize(vec3(0.3 * (g4.x - 0.5), 0.9 * (y - 0.45), 0.8));
    vOn *= smoothstep(160.0, 60.0, uW); uMore.x = soft * (0.12 + 0.30 * top + 0.26 * (g4.z - 0.5)); uMore.z = 0.5; float e0 = 1.0 - abs(dot(m.n, V)); m.emi = vec3(1.0, 0.90, 0.76) * (0.42 * top + 0.07 * low) / (e0 * e0 + 0.1); }` })), 20);
  // -- what sticks in it: each lies where the layer carries it, and goes round again far out of sight
  const things = [], LANE = 720;
  function stuck(mesh, lv, list) {
    const g = FX.inst(M.geo('carpet', mesh, lv), list.length), A = g.attributes; list.forEach((e, i) => { A.iPos.array.set([e.x, e.y || 0, e.z, e.s], 4 * i); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(e.a || 0, e.b || 0, e.c || 0)); A.iQuat.array.set([q.x, q.y, q.z, q.w], 4 * i); const t = e.t || 1; A.iTint.array.set([255 * t, 255 * t, 255 * t, 0], 4 * i); });
    const m = put(mesh + lv, new THREE.Mesh(g, FX.solid(set, { geo: g, rough: 1, col: '#ffffff', coat: mesh === 'soot' ? .15 : mesh === 'fibre' ? .05 : .35, wrap: .35, grain: { tile: 2, scale: mesh === 'soot' ? .5 : .16, bump: .45, col: .35 }, uniforms: Object.assign({ uSlime }, U), head: LAWN + 'uniform float uSlime, uFlow;',
      move: `{ float x = mod(at.x + uFlow + ${LANE / 2}.0, ${LANE}.0) - ${LANE / 2}.0; vec2 sw = swell(vec2(x, at.z)); float ty = textureLod(uBeatT, vec2(sw.x, 1.0), 0.0).y; at.x = x + 0.25 * cos(6.2832 * sw.x); at.y += 6.9 + (ty - 0.8) * 0.8 * sw.y; at.w *= smoothstep(${LANE / 2}.0, ${LANE / 2 - 70}.0, abs(x)) * uSlime ; if (at.w < 0.01) on = 0.0; }` })), 4); things.push(m); return m;
  }
  { const q = (() => { let s = 77; return () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; }; })(), any = () => [6.28 * q(), 6.28 * q(), 6.28 * q()];
    const mk = (n, z0, z1, s0, s1, y) => Array.from({ length: n }, (e, i) => { const [a, b, c] = any(); return { x: LANE * ((i + .8 * q()) / n - .5), z: -(z0 + (z1 - z0) * Math.pow(q(), 1.3)), s: s0 + (s1 - s0) * q(), y: y * q(), a, b, c, t: .85 + .15 * q() }; });
    stuck('hazel', 0, mk(3, 30, 95, .82, 1, 1)); stuck('alder', 1, mk(3, 60, 150, .8, .95, 1)); stuck('soot', 0, mk(4, 7, 60, .55, 1, .6)); stuck('soot', 2, mk(26, 1, 80, .10, .34, .4)); stuck('flake', 1, mk(6, 16, 110, .45, .9, .5).map(e => ({ ...e, a: .3 * Math.sin(e.a), c: .3 * Math.sin(e.c) }))); stuck('fibre', 1, mk(2, 40, 100, .75, 1, 1).map(e => ({ ...e, a: 0, b: .5 * Math.sin(e.b), c: .06 })));
  }
  // ------------------------------------------------------------------ a moment --
  const sm = (a, b, x) => { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }, mixn = (a, b, t) => a + (b - a) * t, R4 = U.uRing.value, all = ['near', 'full', 'mid', 'far', 'stubs'], N = {}; for (const k of all) N[k] = parts[k].geometry.instanceCount;
  const DIST = {}, within = k => { if (k !== 'full' && k !== 'mid') return 1e9; const D = DIST[k] = DIST[k] || Float32Array.from({ length: N[k] }, (e, i) => Math.hypot(ROOT[k][0][4 * i], ROOT[k][0][4 * i + 1])), R = U.uReach.value; let a = 0, b = N[k]; while (a < b) { const m = (a + b) >> 1; if (D[m] < R) a = m + 1; else b = m; } return a; };
  const lod = (k, keep, fat, inner, win) => { const u = uFat[k].value; u.set(keep, fat, inner, win); parts[k].visible = keep > .005; parts[k].geometry.instanceCount = Math.min(N[k], Math.ceil(N[k] * Math.min(1, keep)), within(k)); };
  // in the slime, in a headset: the slime's own haze under the tips of the hairs, or the room showed between them in black spikes
  const pall = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 8, 0, 6.2832, 3.1416 - 1.50, 1.50), FX.cap(1.5)); pall.name = 'haze'; pall.frustumCulled = false; pall.renderOrder = 51; pall.position.z = 3.6; pall.visible = false; set.group.add(pall);
  const MOOD = { top: '#3a1b20', low: '#1a0b0e', pool: '#9c5a54', size: 1.25, up: .30 }, M0 = FX.moodOf(MOOD).slice(), M1 = FX.moodOf(BELT.MOOD), M2 = FX.moodOf(MOOD), M3 = FX.moodOf({ top: '#5c3836', low: '#2c1618', pool: '#bd8a7e', size: 1.35, up: .22 });   // (M3: down between the feet of the hairs, a pale mist behind them)
  return Object.assign(set, {
    params: { carpet_beat: 1, carpet_slime: 1, carpet_ring: 0, carpet_alarm: 0, carpet_whole: 0, trip_at: 0 }, mood: MOOD,
    update(S, t) {
      if (!L.put(S)) return; const w = L.w * 1e6;
      // deep in the cell, close to, the lawn is out of the picture: it goes, and its warm light with it (the skin lies over 1.5 to 2.2 view units above what is looked at)
      const under = (WORLD.SITE[1] - TRIP.pose(S.trip_at || 0).f[1]) * 1e6, gone = sm(1.5, 2.2, under / w) * (1 - sm(3.0, 4.0, w)); if (gone > 0) { set.fx.uMelt.value *= 1 - gone; if (gone >= 1) { G.visible = false; return; } }
       U.uW.value = w; U.uBeat.value = S.carpet_beat; U.uCalm.value = 1 - sm(2.2, 8, w); U.uGo.value = 1 - sm(4, 13, w); U.uTeal.value = L.win(-4.75, -5.1);
      { const g = BELT.in(S.trip_at || 0, L.lw), d = (1 - g) * (1 - sm(.5, 2.4, w)); for (let i = 0; i < M0.length; i++) M2[i] = M0[i] + (M1[i] - M0[i]) * g + (M3[i] - M0[i]) * d; f.fog(4.2, .13 + .17 * g - .035 * d); }
      U.uReach.value = w < 24 ? Math.max(9, 14 * w) : 1e4;
      { const k = S.carpet_whole * sm(-4.6, -4.15, L.lw) * (1 - sm(-3.4, -3.0, L.lw)), g = ground.geometry; U.uCut.value = 2.4 * w * k; U.uOver.value = S.carpet_whole * sm(-4.62, -4.2, L.lw) * (1 - sm(-3.4, -2.9, L.lw)); g.setDrawRange(0, U.uCut.value > .01 ? g.index.count : g.userData.half); }
      const r = 210 * S.carpet_ring, a = S.carpet_alarm; R4.set(r, a > 0 ? r + 14 + (430 - r) * a : 0, sm(0, .06, a), sm(0, .05, a) * (1 - sm(.85, 1, a)));
      { const at = S.trip_at || 0, no = sm(MARK.slime - 1.5, MARK.slime - 1.3, at) * (1 - sm(MARK.land - .5, MARK.land - .3, at)); parts.siteShare.value = Math.max(no, 1 - L.win(-4.75, -5.05)); }   // (over the lawn the cell's inside is not there: its own face stands in its place)
      parts.site.visible = parts.siteShare.value > .003;
      // (close to, the hairs of the first 4 um hide all that stand behind them; a soft-edged hair is shaded even where another hides it: 15 deep they took 17 ms a frame on a Quest 3)
      const deep = HOST.bench && HOST.bench.ab && HOST.bench.ab('infection.deep', 1) === 0 ? 0 : 1 - sm(.35, 1.1, w), ar = FX.u.uHs.value > .5, dark = ar ? 1 - sm(13, 20, w) : 0, flat = dark >= 1; set.fx.uDeep.value = Math.max(deep, dark);   // (flat: in a headset the hairs are solid ones as long as the picture is no wider than a few cells)
      lod('near', w < 48 ? 1.12 : 0, 1, 1, 0); const A = 1.12 * (1 - sm(28, 48, w)) * (1 - deep), fatA = Math.max(1, w / 24); lod('near', w < 48 ? mixn(1.12, .62, deep) * (1 - sm(30, 48, w)) : 0, 1, 1, 0); uFat.near.value.y = fatA; lod('full', A, fatA, 1, 0);
      lod('mid', w > .5 ? 1.12 * (1 - sm(95, 210, w)) : 0, Math.max(1, w / 110), sm(27, 46, w), 27); lod('far', w > 48 ? 1.12 * (1 - sm(330, 700, w)) : 0, Math.max(1, w / 190), sm(80, 170, w), 112); lod('stubs', mixn(mixn(.56, 1.12, sm(3, 6, w)), .5, deep) * (1 - sm(18, 44, w)), Math.max(1, w / 14), 1, 0);
      pall.visible = ar && deep >= 1 && Math.abs((S.trip_at || 0) - (MARK.slime + MARK.land) / 2) < (MARK.land - MARK.slime) / 2; ground.visible = !pall.visible;   // (the ground, thirty view units down, is black by then)
      for (const k in KEEP) { const c = w > 6 ? 'C' : 'F', F = parts[k + c]; parts[k + (w > 6 ? 'F' : 'C')].visible = false; F.visible = flat && parts[k].visible; F.geometry.instanceCount = w > 6 && k === 'stubs' ? ROWS : k === 'full' ? parts[k].geometry.instanceCount : uFat[k].value.x <= KEEP[k] ? Math.ceil(N[k] * KEEP[k]) : N[k]; if (flat) parts[k].visible = false; }
      { const C = parts.midC, on = ar && w < 60; C.visible = on && parts.mid.visible; if (C.visible) { parts.mid.visible = false; const at = S.trip_at || 0, far = U.uRim.value = 7 * w * (at > MARK.out && at < MARK.again ? 1 - sm(17, 27, w) : 1);   // (over the lawn, looking down, they are only crumbs)
        let a = 0, b = RIM.length; while (a < b) { const m = (a + b) >> 1; if (RIM[m] < far) a = m + 1; else b = m; } C.geometry.instanceCount = Math.min(a, Math.ceil(N.mid * Math.min(1, uFat.mid.value.x))); } }
      const e = ground.material.uniforms.uEdge.value; e.x = w < 30 ? mixn(13, 2.2, sm(5, 30, w)) : mixn(2.2, .5, sm(30, 120, w)); e.y = e.x + (w < 30 ? 9 : mixn(9, 3, sm(30, 120, w))); ground.material.uniforms.uHole.value = L.win(-5.7, -5.8);
      { const at = S.trip_at || 0; U.uFlow.value = (BELT.at(at) + (Math.abs(t - at) > .5 ? 8 * t : 0)) % 720; }   // (explore mode stands still on the way: there it goes by the clock)
      uSlime.value = S.carpet_slime * (1 - S.carpet_whole * sm(-4.62, -4.35, L.lw)) * sm(1.1, 2.8, w) * (1 - sm(500, 1400, w)); slime.visible = uSlime.value > .003; for (const m of things) m.visible = uSlime.value > .003 && w < 260 && w > 3;
    },
    anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.carpet.prep = () => MODELS.prep('carpet');
SETS.carpet.world = { unit: 1e-6, at: WORLD.SITE, lw: [-2.2, -2.6, -12, -12], near: 1e-3 };
