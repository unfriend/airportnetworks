// The Earth (WP3; src/SPEC.md sections 2 to 5): the whole night Earth with Europe at dusk, seen straight down on Vienna.
// Its frame is geodata.js's: Earth-centred, one unit the Earth's radius (L = log10 size_earth: the unit ball's width),
// +y the north pole, +z longitude 0, +x 90 E. Its child, the region, sits under Vienna (GEO.ref): the region's +y is the
// local up there, -z north, +x east, and the region's ground lies DGEO.gy of its units over the region's origin.
// What it draws (each focus-relative, float32; only the ground writes depth, pushed back: DGEO_OFFSET):
//   the atmosphere  a thin blue rim, gold along the dusk line (only while the whole Earth is in view, Z >= 6.3)
//   the ground      a sphere as a polar grid about Vienna (rings finer towards it), coloured by one shader shared with the
//                   region's ground (dgeoGroundMat): ocean, land from Natural Earth's mask, the Alps lit last, the night
//                   side dark; a slow noise in km about the focus, each octave weighted by its size on screen
//   the lights      every airport of the airports story (lbi's web.js) and the named places as glowing discs of a true
//                   size on the ground (illustrative), lit only on the night side; under 1.5 px a disc keeps 1.5 px and
//                   its light is spread over it (a city's light is far brighter than the ground: under a pixel it
//                   is drawn up to 11 times the glow of a large one; never a pop)
// The region (region.js) draws the same ground and lights, finer, from Z 5.95 in: the same shader, the same data and the
// same colours, so the swap is not seen (test J). The globe stops drawing below Z 5.9.
// Shared with region.js (pasted right after this file): DGEO, the dgeo* helpers and the shaders.

const DGEO = {
  gy: 0.8,        // the region's ground over the region's origin (region units: its ball's centre lies under Vienna, test D)
  cityGy: 0.8,    // the city's ground over the city's origin (city units): region.js puts the city's origin that far under
                  // GEO.ref's ground, the city's axes the region's (x east, y up, -z north); dgeoCity gives a place there
  sunEl: 1.5, sunAz: 240,   // the sun seen from GEO.ref: degrees over the horizon, its azimuth from north (ours: dusk, the
                            // last sun on the park while the lights come on to the east)
  swap: 5.95,     // Z where the region's ground and lights take over from the globe's (the same pixels within 1 px)
  globeMin: 5.9,  // the globe draws for Z >= this (its ground under the region's for 0.05 decades: no seam)
  atmMin: 6.3,    // the atmosphere's rim, only while the Earth's edge can be in view
  vieFade: [-0.3, 0],   // Vienna's own glow hands over to the city's lights: out from f_city 10^-0.3 to 10^0 (Z 4.78 to 4.48)
  // drawing constants (illustrative, not facts of the world: nothing here is read out)
  lightR: [3, 20, 150],   // an airport's glow radius, km: a + b exp(-rank / c) (the airports story's list is by routes)
  placeNear: 50,          // km: an airport this near a named place is drawn as that place's light
  riverGlow: 1.5,         // km: half the width of the river's lit band (its water: half its true width, river_half)
  riverHalf: 0.175,       // km: half the Danube's width at Vienna (about 350 m; drawn, unchecked)
  tex: null, lightList: null,
};

// (geodata.js's geoMask needs atob; the node tests run the sets in a vm without one: this stand-in is used only there)
if (typeof atob !== 'function') {
  globalThis.atob = s => {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let o = '', b = 0, n = 0;
    for (const c of s.replace(/=+$/, '')) { b = (b << 6) | A.indexOf(c); n += 6; if (n >= 8) { n -= 8; o += String.fromCharCode((b >> n) & 255); } }
    return o;
  };
}

// ------------------------------------------------------------------------------------------------- the frame --
// GEO.ref's local axes in the globe's frame (unit vectors): V up, E east, N north
const dgeoAxes = (() => { let a = null; return () => {
  if (a) return a;
  const V = geoUnit(GEO.ref[0], GEO.ref[1]), d = Math.PI / 180, lo = GEO.ref[1] * d, la = GEO.ref[0] * d;
  const E = [Math.cos(lo), 0, -Math.sin(lo)], N = [-Math.sin(la) * Math.sin(lo), Math.cos(la), -Math.sin(la) * Math.cos(lo)];
  return (a = { V, E, N });
}; })();
const dgeoDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// a unit direction (globe frame) at angle th from GEO.ref, towards azimuth ph (radians from east, counter-clockwise: north
// is pi / 2); with its [east, north] km on geodata's azimuthal equidistant plane (exact on this grid)
function dgeoPolar(th, ph) {
  const { V, E, N } = dgeoAxes(), c = Math.cos(th), s = Math.sin(th), h = [Math.cos(ph), Math.sin(ph)];
  const d = [0, 1, 2].map(i => c * V[i] + s * (h[0] * E[i] + h[1] * N[i]));
  const Rk = ZF('size_earth') / 2000;
  return { d, en: [th * Rk * h[0], th * Rk * h[1]] };
}
// a globe-frame direction in the region's axes (x east, y up, z south)
const dgeoLocal = d => { const { V, E, N } = dgeoAxes(); return [dgeoDot(d, E), dgeoDot(d, V), -dgeoDot(d, N)]; };
// the Earth's radius in region units, and a point on the ground (globe-frame direction d) in the region's frame
const dgeoRe = () => Math.pow(10, ZL('size_earth') - ZL('size_region'));
function dgeoRegion(d) { const l = dgeoLocal(d), Re = dgeoRe(); return [Re * l[0], DGEO.gy - Re + Re * l[1], Re * l[2]]; }
// for the city's builder: a place's [x, y, z] in the city's frame (units of size_city / 2; the ground y = DGEO.cityGy, a
// plane tangent at GEO.ref; x east, -z north), from geodata's local plane
function dgeoCity(lat, lon) { const en = geoLocal(lat, lon), u = ZF('size_city') / 2000; return [en[0] / u, DGEO.cityGy, -en[1] / u]; }
// the sun (globe frame): DGEO.sunEl over GEO.ref's horizon at azimuth DGEO.sunAz
function dgeoSun() {
  const { V, E, N } = dgeoAxes(), d = Math.PI / 180, el = DGEO.sunEl * d, az = DGEO.sunAz * d;
  return [0, 1, 2].map(i => Math.sin(el) * V[i] + Math.cos(el) * (Math.cos(az) * N[i] + Math.sin(az) * E[i]));
}
// km in the content frame from a set's focus-relative units: a mat3 (the set's turn DIVE.Q[key], times its unit in km)
function dgeoKm(THREE, key, unitKm) {
  const q = DIVE.Q[key], m4 = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(q[0], q[1], q[2], q[3]));
  return new THREE.Matrix3().setFromMatrix4(m4).multiplyScalar(unitKm);
}

// ----------------------------------------------------------------------------------------------- the masks --
// The textures (once, shared with the region): the whole Earth (1024 x 512 equirectangular: r land, g the Alps, softened)
// and the patch about Vienna (512 x 512 at 3 km a pixel on the local plane: r land, g lake, b the Alps). Linear filtered,
// no mipmaps; the shader draws the coast where a mask crosses one half.
function dgeoPip(px, py, P) {   // point in polygon (P: [x, y, ...])
  let c = false;
  for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) {
    const xi = P[i], yi = P[i + 1], xj = P[j], yj = P[j + 1];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function dgeoBlur(a, w, h, ch, r, x0, y0, x1, y1) {   // a box blur of channel ch (stride 4) over a window, twice
  const t = new Float32Array(w * h);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let s = 0, n = 0;
      for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < w) { s += a[4 * (y * w + xx) + ch]; n++; } }
      t[y * w + x] = s / n;
    }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let s = 0, n = 0;
      for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < h) { s += t[yy * w + x]; n++; } }
      a[4 * (y * w + x) + ch] = Math.round(s / n);
    }
  }
}
function dgeoTexMake(THREE, data, w, h) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}
// in two parts (each a load step of its own): part 0 the whole Earth, part 1 the patch; dgeoTex(THREE) gives both
function dgeoTex(THREE, part) {
  const T = DGEO.tex || (DGEO.tex = { land: null, patch: null, patchKm: GEO.patch.w * GEO.patch.km, landKm: 2 * Math.PI * ZF('size_earth') / 2000 / GEO.land.w });
  const A = GEO.alps;
  if (!T.land && !T.g0 && (part === 0 || part === undefined)) {
    // the whole Earth (in two load steps: the mask and the Alps, then the blur; each under 100 ms, review of the code)
    const L = GEO.land, lm = geoMask(L), W = L.w, H = L.h, g = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) { g[4 * i] = lm[i] ? 255 : 0; g[4 * i + 3] = 255; }
    // the Alps in the equirectangular frame: inside the outline, softened (a few pixels: about 100 km)
    const AP = [];
    for (let i = 0; i < A.length; i += 2) AP.push((A[i + 1] + 180) / 360 * W, (90 - A[i]) / 180 * H);
    let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
    for (let i = 0; i < AP.length; i += 2) { bx0 = Math.min(bx0, AP[i]); bx1 = Math.max(bx1, AP[i]); by0 = Math.min(by0, AP[i + 1]); by1 = Math.max(by1, AP[i + 1]); }
    const X0 = Math.max(0, Math.floor(bx0) - 6), X1 = Math.min(W, Math.ceil(bx1) + 6), Y0 = Math.max(0, Math.floor(by0) - 6), Y1 = Math.min(H, Math.ceil(by1) + 6);
    for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (dgeoPip(x + 0.5, y + 0.5, AP)) g[4 * (y * W + x) + 1] = 255;
    T.g0 = { g, W, H, X0, Y0, X1, Y1 };
    if (part === 0) return T;
  }
  if (!T.land && T.g0 && (part === 0 || part === undefined)) {
    const { g, W, H, X0, Y0, X1, Y1 } = T.g0;
    T.g0 = null;
    dgeoBlur(g, W, H, 1, 1, X0, Y0, X1, Y1);
    dgeoBlur(g, W, H, 0, 1, 0, 0, W, H);   // (the coast softened a pixel: its half-line then runs smooth, not in steps)
    T.land = dgeoTexMake(THREE, g, W, H);
  }
  if (!T.patch && (part === 1 || part === undefined)) {
    // the patch: land, lakes, the Alps at 3 km a pixel (softened over about 15 km)
    const P = GEO.patch, pm = geoMask(P), PW = P.w, PH = P.h, p = new Uint8Array(PW * PH * 4), half = PW * P.km / 2;
    for (let i = 0; i < PW * PH; i++) { p[4 * i] = pm[i] >= 1 ? 255 : 0; p[4 * i + 1] = pm[i] === 2 ? 255 : 0; p[4 * i + 3] = 255; }
    const AQ = [];
    for (let i = 0; i < A.length; i += 2) { const en = geoLocal(A[i], A[i + 1]); AQ.push((en[0] + half) / P.km, (half - en[1]) / P.km); }
    let qx0 = PW, qy0 = PH, qx1 = 0, qy1 = 0;
    for (let i = 0; i < AQ.length; i += 2) { qx0 = Math.min(qx0, AQ[i]); qx1 = Math.max(qx1, AQ[i]); qy0 = Math.min(qy0, AQ[i + 1]); qy1 = Math.max(qy1, AQ[i + 1]); }
    for (let y = Math.max(0, Math.floor(qy0)); y < Math.min(PH, Math.ceil(qy1)); y++) for (let x = Math.max(0, Math.floor(qx0)); x < Math.min(PW, Math.ceil(qx1)); x++) if (dgeoPip(x + 0.5, y + 0.5, AQ)) p[4 * (y * PW + x) + 2] = 255;
    dgeoBlur(p, PW, PH, 0, 1, 0, 0, PW, PH); dgeoBlur(p, PW, PH, 1, 1, 0, 0, PW, PH);
    dgeoBlur(p, PW, PH, 2, 3, Math.max(0, Math.floor(qx0) - 8), Math.max(0, Math.floor(qy0) - 8), Math.min(PW, Math.ceil(qx1) + 8), Math.min(PH, Math.ceil(qy1) + 8));
    T.patch = dgeoTexMake(THREE, p, PW, PH);
  }
  return T;
}

// ----------------------------------------------------------------------------------------------- the lights --
// The lights (once, shared): every airport of the airports story (lbi's web.js, its own list: read from its source text,
// nothing of it is run) as a glow about its city, ranked by routes (the list's order), less those within placeNear km of a
// named place (GEO.places), which glow instead; Vienna's from the city's size (size_city), the others from their largest
// airport's. Each: { d (globe direction), r (km), vie (Vienna's) }, sorted by distance from GEO.ref.
function dgeoLights() {
  if (DGEO.lightList) return DGEO.lightList;
  const src = String(DUSE_LBI_WEB().web), m = /function airports\(\)\s*\{\s*return '([A-Za-z0-9+\/]+)'/.exec(src);
  const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', s = m ? m[1] : '';
  const v = k => AL.indexOf(s[k]) * 64 + AL.indexOf(s[k + 1]), n = s.length / 4, Rk = ZF('size_earth') / 2000;
  const [a, b, c] = DGEO.lightR, names = Object.keys(GEO.places), pd = names.map(k => geoUnit(...GEO.places[k])), pr = names.map(() => a);
  const out = [];
  for (let i = 0; i < n; i++) {
    const la = (v(4 * i) - 900) / 10, lo = (v(4 * i + 2) - 1800) / 10, d = geoUnit(la, lo), r = a + b * Math.exp(-i / c);
    let near = -1;
    pd.forEach((q, j) => { if (Math.acos(Math.min(1, dgeoDot(q, d))) * Rk < DGEO.placeNear) near = j; });
    if (near >= 0) { pr[near] = Math.max(pr[near], r); continue; }
    out.push({ d, r, vie: 0 });
  }
  names.forEach((k, j) => out.push({ d: pd[j], r: k === 'Vienna' ? ZF('size_city') / 2000 : pr[j], vie: k === 'Vienna' ? 1 : 0 }));
  const V = dgeoAxes().V;
  for (const o of out) o.th = Math.acos(Math.max(-1, Math.min(1, dgeoDot(o.d, V))));
  out.sort((x, y) => x.th - y.th);
  DGEO.lightList = out;
  return out;
}

// ----------------------------------------------------------------------------------------------- the shaders --
// The grounds write depth, pushed back (src/SPEC.md, section 3: coplanar things use polygonOffset): the lights and the
// river, at their true depth, draw over them, and the atmosphere's far side is hidden. A deeper level's ground at the
// same height draws over the region's ground too; over its river and lights only if it is pulled forward a little.
const DGEO_OFFSET = { polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 };
// octaves of value noise (sets/dive.js's diveNoise) about the focus, in km of the content frame, each weighted by its
// wavelength on screen (lo to hi px): the same picture from either set at the same Z. n: the octaves that can weigh,
// log2(hi / lo) + 1 (fewer octaves, less fill: the headset's GPU ran at 90 % on the ground)
const DGEO_OCT = `
float dgOct(vec3 x, float pxkm, float lo, float hi, int n) {
  hi = uDOctHi > 0.0 ? min(hi, uDOctHi) : hi;   // (around you the ground fills the view: its octaves up to dive.js's cap only)
  float k0 = floor(log2(hi / max(pxkm, 1e-9))), s = 0.0, w = 0.0;
  for (int i = 0; i < 9; i++) {
    if (i >= n) break;
    float k = k0 - float(i), lam = exp2(k), px = lam * pxkm;
    float a = smoothstep(lo, 2.0 * lo, px) * (1.0 - smoothstep(0.5 * hi, hi, px));
    // (an octave of weight 0 is not computed: pxkm is a uniform, so the same ones are out for every pixel, no divergent
    // branch, and the picture is the same to the bit. Around you uDOctHi caps hi at 40 px, so three of the region's seven
    // octaves, two of the city's six and one of the lights' five weighed 0 and were computed anyway: the headset's city
    // 1.9 ms a frame faster, the river 0.7 ms (the frame-time round, 3 December 2026, docs/dive-look/README.md))
    if (a > 0.0) { s += a * diveNoise(x / lam + k * 7.31); w += a; }
  }
  return w > 0.0 ? s / w : 0.5;
}
`;
// The ground: ocean, land, lakes, the Alps; day, dusk and night from the sun. aDir: the globe-frame direction (lat, lon,
// light), aEN: km on the local plane (the patch). uWater 1: all water (the lake's own mesh).
const DGEO_GROUND_V = `
attribute vec3 aDir; attribute vec2 aEN;
uniform mat3 uKm; uniform vec3 uSun;
varying vec3 vDir, vKm, vWN, vWV, vWS; varying vec2 vEN;
void main() {
  vDir = aDir; vEN = aEN; vKm = uKm * position;
  // (the limb and the glint, the globe's only, uLimb: the ground's normal, the eye and the sun in the world, so the
  // Earth's edge is where the eye grazes the ground, in either eye)
  vWN = mat3(modelMatrix) * aDir; vWV = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz; vWS = mat3(modelMatrix) * uSun;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
// (the Alps' relief, its own text so the bench's switch dive2.relief (dive.js dxAb; city.js dgrSw, the grounds that paste
// this shader) can swap it for the earlier way, DGEO_RELIEF_OLD: a patch of rock and snow, no slope on screen; 3 December 2026)
const DGEO_RELIEF = `  // the Alps as relief, not a patch: the mask's edge broken by the same noise, snow only on the highest of it, rock
  // elsewhere, each ridge lit on one side and blue-dark on the other by the noise's slope on screen (no new taps)
  float h = n * 0.45 + fine * 0.55, peak = smoothstep(0.42, 0.72, h), relief = smoothstep(0.25, 0.75, alps + (h - 0.5) * 0.6);
  float rg = clamp(dot(vec2(dFdx(h), dFdy(h)), vec2(-0.6, 0.8)) * 14.0, -1.0, 1.0);
  vec3 rock = mix(vec3(0.07, 0.075, 0.09), vec3(0.30, 0.28, 0.27), dayA), snow = mix(vec3(0.12, 0.11, 0.14), vec3(0.86, 0.80, 0.82), dayA);
  // (valleys keep the land's own colour, ridges rock, the highest snow)
  vec3 alp = mix(mix(landN, landD, day) * 0.85, mix(rock, snow, smoothstep(0.58, 0.8, h)), smoothstep(0.3, 0.6, h)) * mix(vec3(0.6, 0.68, 0.95), vec3(1.2, 1.06, 0.9), 0.5 + 0.5 * rg)
    + vec3(1.0, 0.5, 0.42) * dusk * 0.25 * peak * (0.6 + 0.6 * max(rg, 0.0));
  vec3 col = mix(mix(seaN, seaD, day), mix(landN, landD, day), land);
  col = mix(col, alp, relief * land * 0.9);`;
const DGEO_RELIEF_OLD = `  float peak = smoothstep(0.42, 0.72, n * 0.45 + fine * 0.55), relief = smoothstep(0.2, 0.8, alps);
  vec3 rock = mix(vec3(0.09, 0.085, 0.09), vec3(0.36, 0.33, 0.34), dayA), snow = mix(vec3(0.12, 0.11, 0.14), vec3(0.86, 0.74, 0.76), dayA);
  vec3 col = mix(mix(seaN, seaD, day), mix(landN, landD, day), land);
  col = mix(col, mix(rock, snow, peak * relief) + vec3(1.0, 0.5, 0.42) * dusk * 0.25 * peak, relief * land * 0.9);`;
const DGEO_GROUND_F = `
uniform sampler2D uLand, uPatch;
uniform vec3 uSun;
uniform float uPxKm, uPatchKm, uLandKm, uWater, uLimb;
uniform vec3 uHole;
varying vec3 vDir, vKm, vWN, vWV, vWS; varying vec2 vEN;
${DIVE_OCTAVE}
${DGEO_OCT}
void main() {
  // (the region's cap under the city's ground, opaque and drawn over it: left out, the first thing done, so it costs no
  // fill; uHole: its middle, metres on the plane about Vienna, and half its side, 0 none. The city's copy of this shader
  // has no such uniform: 0, never. The headset's fill, WP9's whole run: the city's start at GPU 97 %)
  if (uHole.z > 0.0 && max(abs(vEN.x * 1000.0 - uHole.x), abs(vEN.y * 1000.0 - uHole.y)) < uHole.z) discard;
  vec3 d = normalize(vDir);
  float lat = asin(clamp(d.y, -1.0, 1.0)), lon = atan(d.x, d.z);
  vec4 g = texture2D(uLand, vec2(lon / 6.2831853 + 0.5, 0.5 - lat / 3.1415927));
  vec2 pu = vec2(0.5 + vEN.x / uPatchKm, 0.5 - vEN.y / uPatchKm);
  float inP = 1.0 - smoothstep(0.44, 0.49, max(abs(pu.x - 0.5), abs(pu.y - 0.5)));
  vec4 p = texture2D(uPatch, clamp(pu, 0.0, 1.0));
  float n = dgOct(vKm, uPxKm, 4.0, 256.0, 7), fine = dgOct(vKm * 1.7 + 3.1, uPxKm, 3.0, 48.0, 5);
  // the coast: the mask's half, softened by its texel on screen, roughened once a texel is several pixels
  float tpx = mix(uLandKm, 3.0, inP) * uPxKm, e = clamp(0.6 / max(tpx, 1e-3), 0.03, 0.5);
  float rough = (n - 0.5) * 0.7 * smoothstep(2.0, 8.0, tpx);
  float land = smoothstep(0.5 - e, 0.5 + e, mix(g.r, p.r, inP) + rough);
  float lake = smoothstep(0.5 - e, 0.5 + e, p.g * inP + rough * 0.6);
  land *= (1.0 - lake) * (1.0 - uWater);
  float sheen = lake * inP;   // (a lake keeps a faint sheen of the dusk sky, as the river does: not a dark blot)
  float alps = mix(g.g, p.b, inP) * land;
  float sd = dot(d, uSun);
  float day = smoothstep(-0.04, 0.32, sd), dayA = smoothstep(-0.07, 0.25, sd + 0.05 * alps);
  float dusk = exp(-(sd - 0.015) * (sd - 0.015) / 0.0025);
  vec3 seaN = vec3(0.025, 0.045, 0.10), seaD = vec3(0.05, 0.15, 0.32);
  // (the night land cool slate, so the lights are the only warm thing on it: the review of the look)
  vec3 landN = vec3(0.07, 0.09, 0.14) * (0.8 + 0.4 * n), landD = mix(vec3(0.15, 0.19, 0.11), vec3(0.24, 0.21, 0.14), n) * (0.85 + 0.3 * fine);
${DGEO_RELIEF}
  col += vec3(0.07, 0.09, 0.14) * sheen * (0.35 + 0.65 * dusk);
  // (the dusk's warmth: faint on the land, the last light on the peaks)
  col += vec3(0.55, 0.28, 0.12) * dusk * mix(0.108, 0.07 + 0.11 * peak * relief, land);
  col *= 0.92 + 0.16 * fine * (1.0 - day * 0.5);
  // the limb: the air glows inwards from the Earth's edge (on the day side blue, gold along the dusk) and the low sun
  // glints on the sea; the globe's only (uLimb, out by the time the region takes over: the swap's pixels are unchanged)
  if (uLimb > 0.0) {
    vec3 wn = normalize(vWN), wv = normalize(vWV);
    float limb = pow(1.0 - max(dot(wn, wv), 0.0), 3.0), gn = pow(max(dot(wn, normalize(normalize(vWS) + wv)), 0.0), 300.0) * (1.0 - land) * day;
    col += (vec3(0.20, 0.42, 0.95) * 0.30 * limb * day + vec3(1.0, 0.5, 0.2) * 0.12 * limb * dusk + vec3(1.0, 0.78, 0.55) * 0.18 * gn) * uLimb;
  }
  gl_FragColor = vec4(col, 1.0);
}`;
function dgeoGroundMat(K, set, unitKm) {
  const { THREE } = K, T = dgeoTex(THREE), S = dgeoSun();
  const m = new THREE.ShaderMaterial({
    uniforms: { uLand: { value: T.land }, uPatch: { value: T.patch }, uSun: { value: new THREE.Vector3(S[0], S[1], S[2]) },
      uPxKm: { value: 1 }, uPatchKm: { value: T.patchKm }, uLandKm: { value: T.landKm }, uWater: { value: 0 },
      uKm: { value: dgeoKm(THREE, set.key, unitKm) }, uHole: { value: new THREE.Vector3() }, uLimb: { value: 0 } },
    vertexShader: DGEO_GROUND_V, fragmentShader: DGEO_GROUND_F, extensions: { derivatives: true },
  });
  Object.assign(m, DGEO_OFFSET);
  diveClip(m, { shell: true });
  // (the bench's switch dive2.relief, dive.js dxAb: one kept list, only its flag changes)
  const sw = [[false, DGEO_RELIEF, DGEO_RELIEF_OLD, 'relief']];
  dxReg(m, () => { sw[0][0] = dxAb('relief', true) !== true; return sw; });
  set.mats.push(m);
  return m;
}
// A polar grid about GEO.ref: rings at angles TH (radians, rising), nSeg a ring; pos(d) gives a point (the set's frame,
// float64) for a globe-frame direction d. Returns { geo, ringIdx: [index count through ring i] }: ring i's annulus is
// drawn while TH[i - 1] is inside the view (draw ranges, rings x ... apart).
function dgeoGrid(THREE, TH, nSeg, pos, F) {
  const nV = 1 + TH.length * nSeg, P = new Float32Array(nV * 3), D = new Float32Array(nV * 3), EN = new Float32Array(nV * 2);
  const put = (i, d, en) => { const q = pos(d); P[3 * i] = q[0] - F[0]; P[3 * i + 1] = q[1] - F[1]; P[3 * i + 2] = q[2] - F[2]; D.set(d, 3 * i); EN[2 * i] = en[0]; EN[2 * i + 1] = en[1]; };
  put(0, dgeoAxes().V, [0, 0]);
  TH.forEach((th, r) => { for (let j = 0; j < nSeg; j++) { const o = dgeoPolar(th, 2 * Math.PI * j / nSeg); put(1 + r * nSeg + j, o.d, o.en); } });
  const idx = [], ringIdx = [];
  for (let j = 0; j < nSeg; j++) idx.push(0, 1 + j, 1 + (j + 1) % nSeg);
  ringIdx.push(idx.length);
  for (let r = 0; r + 1 < TH.length; r++) {
    for (let j = 0; j < nSeg; j++) {
      const a = 1 + r * nSeg + j, b = 1 + r * nSeg + (j + 1) % nSeg, c = a + nSeg, d = b + nSeg;
      idx.push(a, c, d, a, d, b);
    }
    ringIdx.push(idx.length);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('aDir', new THREE.BufferAttribute(D, 3));
  geo.setAttribute('aEN', new THREE.BufferAttribute(EN, 2));
  geo.setIndex(nV > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  return { geo, ringIdx, TH };
}
// how many indices of a grid draw at scale s (set units to view units; Re the sphere's radius in set units)
// (off: the focus's own angle from GEO.ref, radians: the view is about the focus)
function dgeoGridCount(G, s, Re, off = 0) {
  const lim = DIVE.lim / (Re * s) + off;
  let n = G.ringIdx[0];
  for (let i = 1; i < G.ringIdx.length; i++) { if (G.TH[i - 1] >= lim) break; n = G.ringIdx[i]; }
  return n;
}

// The lights' discs: one quad each, flat on the ground, additive. Under 1.5 px a disc is drawn 1.5 px wide with its light
// spread over it (alpha falls as the square), so a city is seen as a point long before it is a patch, and never pops.
const DGEO_LIGHT_V = `
attribute vec3 aOff, aDir; attribute vec2 aC; attribute float aR, aV;
uniform float uPx, uFar, uVie;
uniform vec3 uSun;
uniform mat3 uKm;
varying vec2 vQ; varying float vA; varying vec3 vKm;
void main() {
  vec4 mc = modelViewMatrix * vec4(position, 1.0);
  float px = aR * uPx * projectionMatrix[1][1] / max(-mc.z, 1e-6);
  float k = max(1.0, 1.5 / max(px, 1e-4));
  vec3 p = position + aOff * k;
  float sd = dot(aDir, uSun);
  vA = (1.0 - smoothstep(0.03, 0.09, sd)) * (0.85 + 10.0 * (1.0 - smoothstep(0.1, 1.5, px))) / (k * k) * mix(1.0, uVie, aV);
  vQ = aC; vKm = uKm * p;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vec3 wn = normalize((modelMatrix * vec4(aDir, 0.0)).xyz), wp = (modelMatrix * vec4(position, 1.0)).xyz;
  if (uFar > 0.5 && dot(wn, cameraPosition - wp) < 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const DGEO_LIGHT_F = `
uniform float uPxKm;
varying vec2 vQ; varying float vA; varying vec3 vKm;
${DIVE_OCTAVE}
${DGEO_OCT}
void main() {
  float q2 = dot(vQ, vQ), g = max(0.0, exp(-q2 * 3.2) - 0.0408) / 0.9592;
  float sp = dgOct(vKm, uPxKm, 3.0, 40.0, 5);
  float lit = g * (0.5 + 0.9 * smoothstep(0.48, 0.72, sp));
  gl_FragColor = vec4(vec3(1.0, 0.72, 0.38) * min(lit * vA, 1.6), 1.0);
}`;
// lights (list as dgeoLights) as quads in a set's frame: pos(d) the ground point, axes(d) the ground's east and north
// (set units) there, unit the set's unit in km. Returns { geo, th: each light's angle from GEO.ref (sorted) }.
function dgeoLightGeo(THREE, list, pos, axes, unit, F) {
  const n = list.length, P = new Float32Array(n * 12), O = new Float32Array(n * 12), D = new Float32Array(n * 12), C = new Float32Array(n * 8);
  const R = new Float32Array(n * 4), V = new Float32Array(n * 4), idx = [], cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  list.forEach((o, i) => {
    const q = pos(o.d), ax = axes(o.d), r = o.r / unit;
    for (let c = 0; c < 4; c++) {
      const v = 4 * i + c, [cx, cy] = cs[c];
      for (let j = 0; j < 3; j++) { P[3 * v + j] = q[j] - F[j]; O[3 * v + j] = r * (cx * ax.e[j] + cy * ax.n[j]); D[3 * v + j] = o.d[j]; }
      C[2 * v] = cx; C[2 * v + 1] = cy; R[v] = r; V[v] = o.vie;
    }
    idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('aOff', new THREE.BufferAttribute(O, 3));
  geo.setAttribute('aDir', new THREE.BufferAttribute(D, 3));
  geo.setAttribute('aC', new THREE.BufferAttribute(C, 2));
  geo.setAttribute('aR', new THREE.BufferAttribute(R, 1));
  geo.setAttribute('aV', new THREE.BufferAttribute(V, 1));
  geo.setIndex(4 * n > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  return { geo, th: list.map(o => o.th), r: list.map(o => o.r) };
}
function dgeoLightMat(K, set, unitKm, far) {
  const { THREE } = K, S = dgeoSun();
  const m = new THREE.ShaderMaterial({
    uniforms: { uPx: K.U.uPx, uFar: { value: far ? 1 : 0 }, uVie: { value: 1 }, uSun: { value: new THREE.Vector3(S[0], S[1], S[2]) },
      uKm: { value: dgeoKm(THREE, set.key, unitKm) }, uPxKm: { value: 1 } },
    vertexShader: DGEO_LIGHT_V, fragmentShader: DGEO_LIGHT_F,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  diveClip(m);
  set.mats.push(m);
  return m;
}
// how many lights draw at scale s: those whose angle from GEO.ref (less the focus's, off, and a margin for their size) is
// inside the view (they are sorted by angle)
function dgeoLightCount(LG, s, Re, off = 0) {
  const lim = DIVE.lim / (s * Re) + off + 0.01, th = LG.th;
  let lo = 0, hi = th.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (th[m] < lim) lo = m + 1; else hi = m; }
  return lo;
}

// --------------------------------------------------------------------------------------------------- the set --
SETS.globe = function (K) {
  const { THREE } = K, set = K.newSet('globe'), Lkey = DIVE_LKEY.globe, L = ZL(Lkey), unitKm = ZF('size_earth') / 2000;
  // the child: the region, its origin DGEO.gy region units under Vienna's ground, turned so its +y is the local up and
  // -z north (its +x east)
  const { V, E, N } = dgeoAxes(), rc = Math.pow(10, ZL(DIVE_LKEY.region) - L);
  const child = { at: V.map(x => x * (1 - DGEO.gy * rc)), q: dqBasis(E, V, N.map(x => -x)) };
  // the ground's rings: about 13 km round Vienna, growing by 1.1 until a ring is 1/48 of a half turn, then even to 3 rad
  const TH = [];
  for (let t = 0.002; t < 3.0; ) { TH.push(t); t = Math.min(t * 1.1, t + Math.PI / 48); }
  TH.push(3.0);
  const S = {};
  const st = Z => {   // what draws at Z (pure)
    const on = Z >= DGEO.globeMin;
    return { on, ground: on, atm: on && Z >= DGEO.atmMin, lights: on && Z >= DGEO.swap };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'region', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { detail: [-0.2, 2.5], context: [0, 2.5] }, prime: [],
    drawn: Z => st(Z).on,
    build(K2, F) {
      set.F = F;
      S.off = Math.acos(Math.min(1, dgeoDot(F, V) / Math.hypot(F[0], F[1], F[2])));
      if (!S.tex0) { dgeoTex(THREE, 0); S.tex0 = !!DGEO.tex.land; return true; }
      if (!S.tex) { S.tex = dgeoTex(THREE, 1); return true; }
      if (!S.ground) {
        S.grid = dgeoGrid(THREE, TH, 64, d => d, F);
        S.gm = dgeoGroundMat(K, set, unitKm);
        S.ground = new THREE.Mesh(S.grid.geo, S.gm);
        S.ground.renderOrder = 10.4; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      // the atmosphere: a thin shell, seen only at the Earth's edge (back faces, added light)
      const ag = new THREE.SphereGeometry(1.04, 64, 32);
      ag.translate(-F[0], -F[1], -F[2]); ag.computeBoundingSphere();
      const Sun = dgeoSun();
      S.am = new THREE.ShaderMaterial({
        uniforms: { uSun: { value: new THREE.Vector3(Sun[0], Sun[1], Sun[2]) }, uW: { value: 1 } },
        vertexShader: `varying vec3 vN, vW, vD;
void main() { vD = normal; vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `uniform vec3 uSun; uniform float uW; varying vec3 vN, vW, vD;
void main() { float c = abs(dot(normalize(vN), normalize(cameraPosition - vW))), g = smoothstep(0.0, 0.27, c);
  float sd = dot(normalize(vD), uSun), day = smoothstep(-0.15, 0.3, sd), dusk = exp(-(sd - 0.02) * (sd - 0.02) / 0.006);
  vec3 o = (vec3(0.25, 0.5, 1.0) * day + vec3(1.0, 0.5, 0.2) * dusk * 0.6) * g * 0.7 * uW;
  gl_FragColor = vec4(o, min(0.85, 1.4 * max(o.r, max(o.g, o.b)))); }`,
        // (added light whose alpha is only as much as it glows: in passthrough a faint glow is not a dark ring, the
        // synapse's lesson; the colour adds exactly as before)
        side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      });
      S.am.userData.diveAdd = true;
      diveClip(S.am);
      set.mats.push(S.am);
      S.atm = new THREE.Mesh(ag, S.am); S.atm.renderOrder = 10.2; S.atm.frustumCulled = false;
      // the lights on the whole Earth
      const list = dgeoLights();
      S.LG = dgeoLightGeo(THREE, list, d => d, d => { const v = d, nx = Math.hypot(v[0], v[2]) || 1, e = [v[2] / nx, 0, -v[0] / nx], n = [v[1] * e[2] - v[2] * e[1], v[2] * e[0] - v[0] * e[2], v[0] * e[1] - v[1] * e[0]]; return { e, n }; }, unitKm, F);
      S.lm = dgeoLightMat(K, set, unitKm, true);
      S.lights = new THREE.Mesh(S.LG.geo, S.lm); S.lights.renderOrder = 11; S.lights.frustumCulled = false;
      set.group.add(S.atm, S.lights);
      S.ground.visible = S.atm.visible = S.lights.visible = false;
      set.prime = [S.tex.land, S.tex.patch, S.grid.geo, S.LG.geo, ag];
      return false;
    },
    update(P) {
      const Z = P.dz, s = Math.pow(10, L - Z), w = st(Z);
      if (!S.ground) return;
      const pxkm = divePxu(s) / unitKm;
      S.ground.visible = w.ground; S.atm.visible = w.atm; S.lights.visible = w.lights;
      S.gm.uniforms.uPxKm.value = pxkm; S.lm.uniforms.uPxKm.value = pxkm;
      S.grid.geo.setDrawRange(0, dgeoGridCount(S.grid, s, 1, S.off));
      S.LG.geo.setDrawRange(0, 6 * dgeoLightCount(S.LG, s, 1, S.off));
      S.am.uniforms.uW.value = S.gm.uniforms.uLimb.value = Math.min(1, Math.max(0, (Z - DGEO.atmMin) / 0.3));
    },
    // the Earth's disc in the view's disc (it lies straight under the focus while it draws: the tilt starts at Z 6)
    cover(Z, view = 1) { return st(Z).on ? diveDiscCover(0, Math.pow(10, L - Z), view) : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1.025,   // (with its air)
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), s = Math.pow(10, L - Z);
      if (!w.on || !S.ground) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const tris = dgeoGridCount(S.grid, s, 1, S.off) / 3 + (w.atm ? S.atm.geometry.index.count / 3 : 0) + (w.lights ? 2 * dgeoLightCount(S.LG, s, 1, S.off) : 0);
      return { draws: 1 + (w.atm ? 1 : 0) + (w.lights ? 1 : 0), tris: Math.round(tris), points: 0, segs: 0 };
    },
  });
  return set;
};
