//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('picnic', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'picnic';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The scene's numbers, one constant shared by the story and the generator (src/data/gen_scene.mjs reads this file in
// Node): the frame (metres, the floor point under the seat, +y up, -z ahead), the light, the blanket, the person's frame,
// the picnic things, the near trees and the tree line, the grass and the flowers, the two shade maps' boxes. Nothing here
// is anyone's data: every number is our own choice. The sun's visibility through the trees (sunVisTrees) is worked out
// here once, as a function: the generator bakes it into the shade maps and the person, the story writes it into the far
// ground's vertices (beyond the ground map) and the park's.
const PICNIC_DATA = (() => {
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  // the light: one low evening sun (about 21 degrees up, about 50 degrees left of ahead), a cool sky and a warm bounce
  const SUN = { dir: norm([-0.70, 0.36, -0.62]), col: [1.0, 0.78, 0.52], I: 3.0 };
  const SKY = { sky: [0.30 * 0.8, 0.42 * 0.8, 0.65 * 0.8], gnd: [0.30 * 0.5, 0.26 * 0.5, 0.14 * 0.5],
    zenith: [0.20, 0.32, 0.55], horizon: [0.95, 0.70, 0.45], cool: [0.55, 0.62, 0.72] };
  // the scene's centre: the person's chest, on the floor; grass and its edge are measured from here, never from the camera
  const CENTRE = [-0.25, 0, -1.5];
  // the blanket: 2.0 x 1.6 m, its long side across the view, 1.5 m ahead and 0.2 m left; its top on a 1.6 cm grass layer
  const BLANKET = { c: [-0.2, -1.5], w: 2.0, d: 1.6, y: 0.016, grid: [96, 76] };
  // the person's frame: the chest point on the floor, the body's axis u (feet to head: the head to the front-left, about
  // 30 degrees across the view), the person's right R and up; the head turned 15 degrees to their right (towards the seat)
  const u = norm([-0.866, 0, 0.5]), R = [u[2] * 1 - 0, 0, -u[0]];   // (R = up x u)
  const PERSON = { chest: [CENTRE[0], 0, CENTRE[2]], u, R, up: [0, 1, 0], turn: 15, height: 1.70, back: 0.008 };
  // body-local (a along u from the chest, r along R, n up) to the scene's frame
  const toWorld = (a, r, n) => [PERSON.chest[0] + a * u[0] + r * R[0], n, PERSON.chest[2] + a * u[2] + r * R[2]];
  // the picnic things on the blanket (scene frame: x, z, and a turn in degrees); the sunglasses are on the face
  const THINGS = {
    basket: { at: [-0.86, -2.02], yaw: 18, size: [0.42, 0.24, 0.30] },
    bottle: { at: [-0.50, -2.12], h: 0.30, r: 0.036 },
    apples: [{ at: [-0.26, -2.10], r: 0.040 }, { at: [-0.16, -2.19], r: 0.038 }],
    mug: { at: [0.16, -2.14], r: 0.042, h: 0.09 },
    book: { at: [0.40, -0.98], yaw: -24, size: [0.13, 0.20, 0.022] },
  };
  // the shade maps: the ground's 8 x 8 m about the scene's centre (512 x 512, 1.6 cm a texel); the blanket's over its rest
  // rectangle (512 x 410, about 4 mm a texel)
  const MAPS = {
    ground: { x0: CENTRE[0] - 4, z0: CENTRE[2] - 4, w: 8, d: 8, n: [512, 512] },
    blanket: { x0: BLANKET.c[0] - BLANKET.w / 2, z0: BLANKET.c[1] - BLANKET.d / 2, w: BLANKET.w, d: BLANKET.d, n: [512, 410] },
  };
  // The pool of sun: the evening sun stands low behind a tall stand of trees in the tree line, and comes through one gap
  // in it (a stripe of light along the sun's way, about 3.8 m wide); two near trees upstream cut the stripe beyond the
  // blanket, so the light is a pool about 3.5 m across. e is the sun's way along the ground (from the scene towards it),
  // GAP the gap's azimuth as seen from the seat
  const dh0 = Math.hypot(SUN.dir[0], SUN.dir[2]), E = [SUN.dir[0] / dh0, SUN.dir[2] / dh0], TAN = SUN.dir[1] / dh0;
  const LINE = { r0: 34, r1: 56, h0: 8, wall: 24, sector: 0.6, gapR: 40, gapW: 3.8, gapH: 13.9 };
  const GAP = Math.atan2(CENTRE[0] + LINE.gapR * E[0], CENTRE[2] + LINE.gapR * E[1]);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // the ring's distance and its top's height by azimuth (atan2(x, z)): crowns as a sum of sines, the tall stand in the
  // sun's sector, the gap in it
  const lineR = az => { const w = Math.max(0, Math.cos(wrap(az - GAP) / LINE.sector * Math.PI / 2)); return LINE.gapR * w * w + (1 - w * w) * (LINE.r0 + (LINE.r1 - LINE.r0) * (0.5 + 0.28 * Math.sin(2 * az + 0.7) + 0.22 * Math.sin(5 * az + 2.1))); };
  const lineH = az => {
    const da = Math.abs(wrap(az - GAP)), w = da < LINE.sector ? Math.cos(da / LINE.sector * Math.PI / 2) : 0, gw = LINE.gapW / 2 / LINE.gapR;
    const crowns = 1 + 0.18 * Math.sin(3 * az + 1.3) + 0.10 * Math.sin(11 * az + 0.4) + 0.07 * Math.sin(23 * az + 2.9) + 0.05 * Math.sin(41 * az);
    const h = (LINE.h0 + (LINE.wall - LINE.h0) * Math.min(1, 1.6 * w)) * crowns;
    const g = 1 - Math.min(1, Math.max(0, (da - gw) / (0.35 * gw)));
    return h + (LINE.gapH - h) * g * g * (3 - 2 * g);
  };
  // the near trees (trunks at least 6 m out, crowns above 3.5 m): x, z of the trunk, the crown's centre height and radius,
  // the trunk's radius; the first two upstream either side of the stripe (their shadows close the pool beyond the blanket)
  const P = [E[1], -E[0]], at = (s, p) => [CENTRE[0] + s * E[0] + p * P[0], CENTRE[2] + s * E[1] + p * P[1]];
  const TREES = [[9.2, 2.9, 7.0, 3.3, 0.24], [9.6, -3.0, 7.4, 3.4, 0.26], [-5.5, 7.5, 7.2, 3.2, 0.22], [2, -9.5, 6.9, 3.0, 0.2]]
    .map(([s, p, h, r, tr]) => { const q = at(s, p); return { x: q[0], z: q[1], h, r, tr }; });
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // how much of the sun a point (x, y, z) sees past the trees (1 all, 0 none), soft: each crown a ball whose shade grows
  // from its rim to 0.85 at its core (leaves let some through), each trunk a post, the tree line's top as its crowns
  function sunVisTrees(x, y, z) {
    const d = SUN.dir;
    let v = 1;
    for (const t of TREES) {
      // the crown: the sun's ray from the point passes the ball's centre at distance q
      const cx = t.x - x, cy = t.h - y, cz = t.z - z, s = cx * d[0] + cy * d[1] + cz * d[2];
      if (s > 0) {
        const q = Math.sqrt(Math.max(0, cx * cx + cy * cy + cz * cz - s * s));
        v *= 1 - 0.85 * (1 - sstep(t.r * 0.72, t.r * 1.02, q));
      }
      // the trunk, up to the crown's underside: where the ray passes its axis, at which height
      const hx = t.x - x, hz = t.z - z, dh = Math.hypot(d[0], d[2]), sh = (hx * d[0] + hz * d[2]) / dh;
      if (sh > 0) {
        const lat = Math.abs(hx * d[2] - hz * d[0]) / dh, yAt = y + sh * d[1] / dh;
        if (yAt < t.h - t.r * 0.6) v *= 1 - 0.9 * (1 - sstep(t.tr * 0.7, t.tr * 1.6, lat));
      }
    }
    // the tree line: where the ray crosses the ring, below the line's top
    const dh = dh0, ex = E[0], ez = E[1], pe = x * ex + z * ez;
    const az = Math.atan2(ex, ez), rr = lineR(az), tt = -pe + Math.sqrt(Math.max(0, pe * pe - x * x - z * z + rr * rr));
    const ax = x + tt * ex, azz = z + tt * ez, a2 = Math.atan2(ax, azz);
    v *= sstep(-0.6, 0.6, y + tt * TAN - lineH(a2));
    return v;
  }
  // the grass: tufts round the scene's centre, none under the blanket, shrinking to nothing at a ragged edge
  const GRASS = { n: 2400, r: 3.5, rIn: 3.0, blades: 4, h: [0.06, 0.14], seed: 11, press: 0.03 };
  const PLANTS = { daisies: 80, clover: 20, seed: 23, r: 3.0 };
  // the motion: breathing (period, in-share, chest and belly reach) and the gusts (speed along the wind)
  const MOTION = { breath: { T: 4.6, inn: 0.4, chest: 0.004, belly: 0.006 }, wind: { dir: [0.8, 0, 0.6], speed: 0.8 } };
  const facts = { tufts: GRASS.n };
  return { SUN, SKY, CENTRE, BLANKET, PERSON, toWorld, THINGS, MAPS, TREES, LINE, GAP, lineR, lineH, sunVisTrees, GRASS, PLANTS, MOTION, facts };
})();

// The picnic's look, shared by its three sets (a helpers file, not a set: first after the data in build.mjs's list). One
// set of uniforms (PLOOK.U, shared by reference by all eleven programs), the GLSL every program pastes in (PLOOK.VS, the
// vertex helpers; PLOOK.FS, the light, the sky, the glints and the tone), the noise and the four tiles made at the load,
// the shade maps and the hero meshes from data/scene.bin, plMat and the switches. No three.js lights, no tone mapping by
// three.js (the shell's renderer writes linear output: plTone writes sRGB itself), no blending at full fade, no
// derivatives, no discard. The techniques follow Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code
// of theirs is copied. The switches (picnic.glint, tone, ao, detail, sss, grass, far, look) are read every frame through
// the bench's A/B switch (HOST.bench.ab), their defaults this device's own choice (PLOOK.X): never in the shared state.
const PLOOK = (() => {
  const D = PICNIC_DATA, SUN = D.SUN;
  // this device's look (explore mode's Look tab may write these; the bench's A/B rounds override them for a job)
  const X = { glint: 1, tone: 1, ao: 1, detail: 1, sss: 1, grass: 1, far: 1, look: 'full' };
  const NAME = {};
  for (const k in X) NAME[k] = 'picnic.' + k;
  const plSwitch = k => (HOST.bench && HOST.bench.ab ? HOST.bench.ab(NAME[k], X[k]) : X[k]);
  const L = { X, plSwitch, U: null, geo: {}, maps: {}, tex: {}, mats: [], err: null, buf: null, fetching: false, job: 0, jobMs: [], last: -1, sw: { grass: 1, far: 1, plain: false } };

  // ---- the GLSL (our own text)
  // the vertex stage: octahedral normals, the camera in the scene's frame (the sets are never turned: the timeline has no
  // spin), the grass's sway (two sines with a phase from the position, plus a gust front along the wind)
  const VS = `
uniform mat4 uWorldInv;
uniform float uTime, uBreath;
vec3 plOct(vec2 e) {
  vec3 v = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  if (v.z < 0.0) v.xy = (1.0 - abs(v.yx)) * vec2(v.x >= 0.0 ? 1.0 : -1.0, v.y >= 0.0 ? 1.0 : -1.0);
  return normalize(v);
}
vec3 plCam() { return (uWorldInv * vec4(cameraPosition, 1.0)).xyz; }
// breathing: along the normal by the baked weight (1: the belly's 6 mm)
vec3 plBreath(vec3 p, vec3 n, float w) { return p + n * (0.006 * w * uBreath); }
// the sway of a blade or a stalk at p (its root), h its height share (0 root, 1 tip), phase its own
vec3 plSway(vec3 p, float h, float phase) {
  vec2 wd = normalize(vec2(${D.MOTION.wind.dir[0].toFixed(3)}, ${D.MOTION.wind.dir[2].toFixed(3)}));
  float g = dot(p.xz, wd) - ${D.MOTION.wind.speed.toFixed(3)} * uTime;
  float gust = pow(0.5 + 0.5 * sin(g * 1.3), 6.0);
  float s = 0.35 * sin(1.7 * uTime + phase) + 0.2 * sin(2.9 * uTime + 1.3 * phase) + 1.6 * gust;
  return vec3(wd.x, -0.25 * abs(s), wd.y) * (0.018 * s * h * h);
}
`;
  // the fragment stage: tone (exposure, a filmic shoulder, the grade, sRGB written here), the sky (plSky) and the world
  // seen in a reflection (plEnv: the sky band above the tree line, the dark tree line, the ground), a GGX-type lobe
  // (plSpec), the glint (plGlint: the reflected ray in the scene's frame, per eye), the per-channel wrap, transmission,
  // the hemisphere (occlusion on the ambient only), the noise lookups and the tiles' bump
  const FS = `
#define PL_PI 3.14159265
uniform vec3 uSunDir, uSunCol, uSkyCol, uGndCol, uZenith, uHorWarm, uHorCool, uTreeCol, uGradeMul, uGradeAdd, uLineP, uGap;
uniform vec4 uLine, uSw, uSw2;
uniform float uExpo, uTime, uA;
uniform sampler2D uNoise;
vec3 plSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
// the tone: x exposure; the shoulder is Krzysztof Narkowicz's published fit of the ACES film curve (2016); then the grade
// (a warm top, a lifted cool black); with the switch off (uSw.y 0) only clamped. sRGB written here: the renderer's output
// is linear and three.js maps no tone
vec3 plTone(vec3 lin) {
  vec3 x = lin * uExpo;
  if (uSw.y > 0.5) {
    x = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    x = x * uGradeMul + uGradeAdd;
  }
  return plSrgb(x);
}
// the tree line's top (as the sine of the angle up) by azimuth (atan(x, z), as the data's): a mean and three harmonics
// fitted to the data's line at the load, its crowns, and the gap the sun comes through
float plLine(float a) {
  float h = uLine.x + uLine.y * sin(a + uLineP.x) + uLine.z * sin(2.0 * a + uLineP.y) + uLine.w * sin(3.0 * a + uLineP.z);
  h += 0.010 * sin(11.0 * a + 0.4) + 0.007 * sin(23.0 * a + 2.9) + 0.005 * sin(41.0 * a);
  return h - uGap.x * exp((cos(a - uGap.y) - 1.0) / uGap.z);
}
// the sky in direction R: zenith to a horizon warm on the sun's side and cool across, the sun's glow and its disc (ew:
// the disc's edge, widened for rough surfaces)
vec3 plSky(vec3 R, float ew) {
  float sd = dot(R, uSunDir);
  vec2 h = normalize(R.xz + vec2(1e-5)), hs = normalize(uSunDir.xz);
  float side = 0.5 + 0.5 * dot(h, hs);
  vec3 hor = mix(uHorCool, uHorWarm, side * side);
  vec3 c = mix(hor, uZenith, smoothstep(-0.02, 0.65, R.y));
  float s = max(sd, 0.0);
  c += uSunCol * (0.06 * pow(s, 6.0) + 0.12 * pow(s, 48.0));
  c += uSunCol * 12.0 * smoothstep(0.99985 - ew * ew, 0.99997, sd);
  return c;
}
// the world in a reflection: the ground below, the dark tree line, the sky above; band edges 0.014 + 0.3 x roughness wide
// (rough surfaces see blurred bands, smooth ones crisp; the floor stops sparkle)
vec3 plEnv(vec3 R, float rough) {
  float ew = 0.014 + 0.3 * rough, tl = plLine(atan(R.x, R.z));
  vec3 c = mix(uTreeCol * (0.7 + 0.6 * smoothstep(0.0, tl, R.y)), plSky(R, ew), smoothstep(tl - ew, tl + ew, R.y));
  return mix(uGndCol * 0.6, c, smoothstep(-ew, ew, R.y));
}
// a GGX-type lobe (normalised, with a Smith-Schlick visibility), times N.L
float plSpec(vec3 N, vec3 V, vec3 L, float r) {
  vec3 H = normalize(V + L);
  float nh = max(dot(N, H), 0.0), nl = max(dot(N, L), 0.0), nv = max(dot(N, V), 1e-3);
  float a = r * r, a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0, k = 0.5 * a;
  return a2 / (PL_PI * d * d) * 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)) * nl;
}
float plFres(float f0, float c) { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
// the glint: the world reflected (per eye: V from each eye's camera), times Fresnel and occlusion, plus the sun's lobe
// times its visibility; times the switch
vec3 plGlint(vec3 N, vec3 V, float rough, float f0, float ao, float sunVis) {
  float nv = clamp(dot(N, V), 0.0, 1.0);
  vec3 env = plEnv(reflect(-V, N), rough) * plFres(f0, nv) * (1.0 + 0.6 * pow(1.0 - nv, 3.0)) * ao;
  vec3 sun = uSunCol * plSpec(N, V, uSunDir, max(rough, 0.05)) * plFres(f0, dot(V, normalize(V + uSunDir))) * sunVis;
  return (env + sun) * uSw.x;
}
// diffuse wrapped per channel (w: how far each channel's light reaches round the terminator)
vec3 plWrap(float nl, vec3 w) { return clamp((vec3(nl) + w) / (1.0 + w), 0.0, 1.0); }
// light through a thin part (an ear, fingers, a blade) from behind
vec3 plTrans(vec3 N, vec3 L, vec3 V, float thick, vec3 tint) {
  float b = pow(clamp(dot(V, -normalize(L + N * 0.35)), 0.0, 1.0), 3.0);
  return tint * b * exp(-thick / 0.006);
}
// the sky and the ground's bounce: occlusion on the ambient only, never on the sun
vec3 plHemi(vec3 N, float ao) { return mix(uGndCol, uSkyCol, 0.5 + 0.5 * N.y) * ao; }
// the noise: one lookup; plN2 a second, turned about 37 degrees and warped by the first
vec4 plN(vec2 p) { return texture2D(uNoise, p); }
vec4 plN2(vec2 p) {
  vec4 a = texture2D(uNoise, p);
  return 0.5 * (a + texture2D(uNoise, mat2(0.799, 0.602, -0.602, 0.799) * p * 1.7 + (a.rg - 0.5) * 0.35));
}
// a tile's slope (rg about 0.5) as a bump on N along the tangent T
vec3 plBump(vec3 N, vec3 T, vec2 s, float k) {
  vec3 B = cross(N, T);
  return normalize(N - k * (s.x * T + s.y * B));
}
`;
  // the hero meshes' vertex stage (skin, hair, cloth, blanket, gloss, craft): scene.bin's packed attributes
  const HERO_VS = `
attribute vec2 aNrm, aTan, aUv;
attribute vec4 aBake, aMisc, aTint;
uniform vec4 uUvBox;
varying vec3 vP, vV, vN, vT;
varying vec2 vUv;
varying vec4 vBake, vMisc, vTint;
varying float vFoot;
void main() {
  vec3 n = plOct(aNrm), p = position;
#ifdef PL_BREATH
  p = plBreath(p, normalize(mix(n, vec3(0.0, 1.0, 0.0), aMisc.a)), aMisc.b);   // (up-flagged: the hand on the belly rises straight up)
#endif
#ifdef PL_FRINGE
  if (aMisc.r > 21.5 / 255.0) p += plSway(p, aMisc.b, dot(p.xz, vec2(9.1, 7.3)));
#endif
  vec3 cam = plCam();
  vP = p; vV = cam - p; vN = n; vT = plOct(aTan);
  vUv = uUvBox.xy + aUv * uUvBox.zw;
  vBake = aBake; vMisc = aMisc; vTint = aTint;
  vFoot = length(vV) * 0.0016;   // (about a pixel's width there: the tartan's lines are smoothed over it, no derivatives)
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}
`;

  // what the hero meshes' fragment stage receives (pasted before each one's own text by hero)
  const HERO_IN = `
varying vec3 vP, vV, vN, vT;
varying vec2 vUv;
varying vec4 vBake, vMisc, vTint;
varying float vFoot;
float plReg() { return floor(vMisc.r * 255.0 + 0.5); }
// a tile's mip level from the footprint (vFoot, about a pixel's width there) and the angle: for a tile read inside a branch
// on the region (no derivatives there)
float plLod(float tile, float nv) { return log2(max(vFoot * 128.0 / tile / max(nv, 0.25), 1e-3)) + 0.5; }
`;

  // ---- the noise and the tiles (made at the load, a slice of rows a step)
  // tiling value noise over a 256 x 256 table of random values: v(P, x, y) with x, y in tile units (0..1), P the lattice
  const TAB = new Float32Array(256 * 256);
  const vn = (P, x, y, o) => {
    const fx = x * P, fy = y * P, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), m = q => ((q % P) + P) % P;
    const i0 = m(ix), i1 = m(ix + 1), j0 = m(iy), j1 = m(iy + 1), h = (i, j) => TAB[((i + o) & 255) + 256 * ((j + 3 * o) & 255)];
    const a = h(i0, j0) + (h(i1, j0) - h(i0, j0)) * sx, b = h(i0, j1) + (h(i1, j1) - h(i0, j1)) * sx;
    return a + (b - a) * sy;
  };
  const byte = v => Math.max(0, Math.min(255, Math.round(v * 255)));
  // a texture from RGBA bytes: repeating and mipmapped (the noise, the tiles), or clamped and linear (the shade maps)
  function dataTex(data, w, h, rep) {
    const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
    else { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    return t;
  }
  // R low (period 4); G mid (periods 8, 16, 32, warped by R); B fine (64); A on its own (10)
  const NZ = 256, nzData = new Uint8Array(NZ * NZ * 4);
  function noiseRow(j) {
    const y = (j + 0.5) / NZ;
    for (let i = 0; i < NZ; i++) {
      const x = (i + 0.5) / NZ, r = vn(4, x, y, 0), wx = x + 0.06 * (r - 0.5), wy = y + 0.06 * (vn(4, x, y, 17) - 0.5);
      const g = 0.5 * vn(8, wx, wy, 31) + 0.3 * vn(16, wx, wy, 47) + 0.2 * vn(32, wx, wy, 59);
      const k = 4 * (j * NZ + i);
      nzData[k] = byte(r); nzData[k + 1] = byte(g); nzData[k + 2] = byte(vn(64, x, y, 71)); nzData[k + 3] = byte(vn(10, x, y, 89));
    }
  }
  // the tiles: a height field, then its slope by a soft-clamped central difference (rg) and the height (b)
  // (alpha: a mask of its own where one is given: the weaves' warp on top, 255, or the weft, 0)
  function tileOf(N, height, k, alpha) {
    const H = new Float32Array(N * N), out = new Uint8Array(N * N * 4);
    return {
      N, H, out,
      row(j) { for (let i = 0; i < N; i++) H[j * N + i] = height(i, j); },
      slope(j) {
        for (let i = 0; i < N; i++) {
          const at = (a, b) => H[((b + N) % N) * N + ((a + N) % N)], dx = at(i + 1, j) - at(i - 1, j), dy = at(i, j + 1) - at(i, j - 1), q = 4 * (j * N + i);
          out[q] = byte(0.5 + 0.5 * Math.tanh(k * dx)); out[q + 1] = byte(0.5 + 0.5 * Math.tanh(k * dy)); out[q + 2] = byte(H[j * N + i]); out[q + 3] = alpha ? alpha(i, j) : 255;
        }
      },
    };
  }
  // pores: fine bumps with pits on a jittered grid (32 x 32 cells a tile)
  const PR = K.rng(41), PITS = [];
  for (let c = 0; c < 32 * 32; c++) PITS.push([PR(), PR(), 0.9 + 1.1 * PR(), 0.25 + 0.5 * PR()]);
  const pore = tileOf(256, (i, j) => {
    let h = 0.55 + 0.25 * (vn(64, i / 256, j / 256, 101) - 0.5) + 0.12 * (vn(32, i / 256, j / 256, 113) - 0.5);
    const ci = Math.floor(i / 8), cj = Math.floor(j / 8);
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const qi = (ci + a + 32) % 32, qj = (cj + b + 32) % 32, p = PITS[qj * 32 + qi];
      const px = (ci + a + p[0]) * 8, py = (cj + b + p[1]) * 8, d = Math.hypot(i - px, j - py) / p[2];
      if (d < 1.5) h -= p[3] * Math.exp(-d * d * 1.6);
    }
    return Math.max(0, Math.min(1, h));
  }, 4);
  // linen: a plain weave, 16 threads a tile each way, with slubs; twill: 2/2, the diagonal; knit: rows of V-shaped stitches
  const prof = f => Math.sin(Math.PI * f);
  const weave = over => tileOf(128, (i, j) => {
    const ci = Math.floor(i / 8), cj = Math.floor(j / 8), fx = (i % 8 + 0.5) / 8, fy = (j % 8 + 0.5) / 8, o = over(ci, cj);
    const slub = 0.12 * (vn(16, i / 128, j / 128, 131) - 0.5);
    return Math.max(prof(fx) * (o ? 1 : 0.45), prof(fy) * (o ? 0.45 : 1)) * 0.85 + 0.1 + slub;
  }, 3, (i, j) => (over(Math.floor(i / 8), Math.floor(j / 8)) ? 255 : 0));
  const linen = weave((a, b) => (a + b) % 2 === 0), twill = weave((a, b) => ((a + b) % 4) < 2);
  const knit = tileOf(128, (i, j) => {
    const u = (i % 16 + 0.5) / 16, v = (j % 16 + 0.5) / 16;
    const leg = s => { const c = 0.5 + s * 0.3 * (1 - v) + s * 0.04, d = Math.abs(u - c) / 0.17; return d < 1 ? Math.sqrt(1 - d * d) : 0; };
    return 0.08 + 0.85 * Math.max(leg(-1), leg(1)) * (0.75 + 0.25 * Math.sin(Math.PI * v));
  }, 3);

  // ---- the load's jobs: each a step of buildSet's prep, each well under 60 ms (a slice of rows for the long ones)
  const v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  function makeU() {
    // the tree line's top as seen from the scene's centre (the sine of its angle up), fitted by a mean and three harmonics
    const n = 720, e = new Float64Array(n);
    for (let i = 0; i < n; i++) { const az = (i / n) * 2 * Math.PI - Math.PI, h = D.lineH(az), r = D.lineR(az); e[i] = h / Math.hypot(h, r); }
    let m = 0;
    for (let i = 0; i < n; i++) m += e[i] / n;
    const amp = [], ph = [];
    for (let k = 1; k <= 3; k++) {
      let A = 0, B = 0;
      for (let i = 0; i < n; i++) { const az = (i / n) * 2 * Math.PI - Math.PI; A += 2 * e[i] * Math.sin(k * az) / n; B += 2 * e[i] * Math.cos(k * az) / n; }
      amp.push(Math.hypot(A, B)); ph.push(Math.atan2(B, A));
    }
    const fit = az => m + amp[0] * Math.sin(az + ph[0]) + amp[1] * Math.sin(2 * az + ph[1]) + amp[2] * Math.sin(3 * az + ph[2]);
    const gh = D.lineH(D.GAP), gw = D.LINE.gapW / 2 / D.LINE.gapR, gap = Math.max(0, fit(D.GAP) - gh / Math.hypot(gh, D.lineR(D.GAP)));
    L.U = {
      uSunDir: { value: v3(SUN.dir) }, uSunCol: { value: v3(SUN.col.map(c => c * SUN.I)) },
      uSkyCol: { value: v3(D.SKY.sky) }, uGndCol: { value: v3(D.SKY.gnd) },
      uZenith: { value: v3(D.SKY.zenith) }, uHorWarm: { value: v3(D.SKY.horizon) }, uHorCool: { value: v3(D.SKY.cool) },
      uTreeCol: { value: v3([0.030, 0.042, 0.034]) },
      uLine: { value: new THREE.Vector4(m, amp[0], amp[1], amp[2]) }, uLineP: { value: v3(ph) }, uGap: { value: v3([gap, D.GAP, gw * gw]) },
      uExpo: { value: 0.8 }, uGradeMul: { value: v3([0.99, 0.993, 0.971]) }, uGradeAdd: { value: v3([0.009, 0.013, 0.018]) },
      uTime: { value: 0 }, uBreath: { value: 0 },
      uSw: { value: new THREE.Vector4(1, 1, 1, 1) }, uSw2: { value: new THREE.Vector4(1, 1, 1, 0) },
      uNoise: { value: null }, uShadeG: { value: null }, uShadeGBox: { value: new THREE.Vector4() },
      uShadeB: { value: null }, uShadeBBox: { value: new THREE.Vector4() },
      uWorldInv: { value: new THREE.Matrix4() },
    };
  }
  // scene.bin: 'PICN', the header's length, the header (JSON), the arrays (src/data/pack.mjs)
  function parse(buf) {
    const dv = new DataView(buf), magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
    if (magic !== 'PICN') throw new Error('scene.bin: not a picnic scene');
    const hl = dv.getUint32(4, true), header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))), base = 8 + hl;
    return { header, base };
  }
  const TYPES = { pos: Int16Array, nrm: Int16Array, tan: Int16Array, uv: Uint16Array, bake: Uint8Array, misc: Uint8Array, tint: Uint8Array, idx: Uint16Array };
  function geoOf(name) {
    const m = L.head.header.meshes[name], buf = L.buf, base = L.head.base, A = k => new TYPES[k](buf, base + m.a[k][0], m.a[k][1]);
    const n = m.n, q = A('pos'), P = new Float32Array(3 * n), lo = m.box[0], hi = m.box[1];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) P[3 * i + k] = lo[k] + (q[3 * i + k] + 32768) / 65535 * (hi[k] - lo[k]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('aNrm', new THREE.BufferAttribute(A('nrm'), 2, true)); g.setAttribute('aTan', new THREE.BufferAttribute(A('tan'), 2, true));
    g.setAttribute('aUv', new THREE.BufferAttribute(A('uv'), 2, true));
    for (const k of ['bake', 'misc', 'tint']) g.setAttribute('a' + k[0].toUpperCase() + k.slice(1), new THREE.BufferAttribute(A(k), 4, true));
    g.setIndex(new THREE.BufferAttribute(A('idx'), 1));
    g.computeBoundingSphere();
    g.userData.uvBox = m.uvBox;
    L.geo[name] = g;
  }
  function shadeOf(name) {
    const m = L.head.header.maps[name], data = new Uint8Array(L.buf, L.head.base + m.a[0], m.a[1]);
    L.maps[name] = { w: m.w, h: m.h, box: m.box, data };
    L.tex[name] = dataTex(data, m.w, m.h, false);
  }
  // a slice of rows of a job (rows done so far in o.j), until ms is spent; true when the last row is done
  const rows = (o, n, fn, ms) => { const t0 = performance.now(); o.j = o.j || 0; while (o.j < n && performance.now() - t0 < ms) fn(o.j++); return o.j >= n; };
  const NR = {}, PO = {}, PS = {}, TW = {};
  const JOBS = [
    // the file, fetched while the steps go on (each step only asks whether it has come)
    () => {
      if (!L.fetching) {
        L.fetching = true;
        fetch(pkgUrl('data/scene.bin')).then(r => { if (!r.ok) throw new Error('scene.bin: ' + r.status); return r.arrayBuffer(); })
          .then(b => { L.buf = b; }, e => { L.err = e; console.warn('picnic: no scene', e); });
      }
      return !!(L.buf || L.err);
    },
    () => { makeU(); return true; },
    () => { const r = K.rng(1931); for (let i = 0; i < TAB.length; i++) TAB[i] = r(); return true; },   // (the noise's table)
    () => { if (L.buf) { L.head = parse(L.buf); for (const k of ['skin', 'hair', 'cloth']) geoOf(k); } return true; },
    () => {
      if (L.buf) {
        for (const k of ['blanket', 'gloss', 'craft']) geoOf(k);
        shadeOf('ground'); shadeOf('blanket');
        const G = L.maps.ground, B = L.maps.blanket;
        L.U.uShadeG.value = L.tex.ground; L.U.uShadeGBox.value.set(G.box[0], G.box[1], 1 / G.box[2], 1 / G.box[3]);
        L.U.uShadeB.value = L.tex.blanket; L.U.uShadeBBox.value.set(0, 0, 1 / B.box[2], 1 / B.box[3]);   // (the blanket's map is read by its rest uv)
      }
      return true;
    },
    ms => rows(NR, NZ, noiseRow, ms) && (L.U.uNoise.value = L.tex.noise = dataTex(nzData, NZ, NZ, true), true),
    ms => rows(PO, 256, pore.row, ms),
    ms => rows(PS, 256, pore.slope, ms) && (L.tex.pore = dataTex(pore.out, 256, 256, true), true),
    ms => rows(TW, 3 * 128 * 2, i => { const t = [linen, twill, knit][Math.floor(i / 256)], j = i % 256; if (j < 128) t.row(j); else t.slope(j - 128); }, ms) &&
      (L.tex.linen = dataTex(linen.out, 128, 128, true), L.tex.twill = dataTex(twill.out, 128, 128, true), L.tex.knit = dataTex(knit.out, 128, 128, true), true),
  ];
  // the load's prep: one job (or a slice of one) a call, true when all are done; more jobs (a set's own) after these. A
  // whole job runs well under 20 ms on a laptop (the load's rule: each step under about 60 ms in a headset)
  function prep(ms, more) {
    const all = more ? JOBS.concat(more) : JOBS;
    if (L.job >= all.length) return true;
    const t0 = performance.now(), done = all[L.job](Math.min(ms || 12, 12));   // (slices of 12 ms here: three or four times that in a headset)
    L.jobMs.push([L.job, Math.round(performance.now() - t0)]);   // (each call's time, for the test and the bench's notes)
    if (done) L.job++;
    return L.job >= all.length;
  }

  // ---- materials
  // a ShaderMaterial with the chunks pasted in, the shared uniforms merged (by reference) and the set's fade: solid at full
  // fade (K.solid: see-through only while the set fades), every program kept for the warm steps and the test
  function plMat(set, name, o) {
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, L.U, { uA: set.uA }, o.uniforms || {}),
      defines: o.defines || {},
      vertexShader: VS + o.vs,
      fragmentShader: FS + o.fs,
      side: o.side || THREE.FrontSide,
    });
    m.name = 'picnic.' + name;
    K.solid(m);
    set.mats.push(m); L.mats.push(m);
    return m;
  }
  // a hero mesh from scene.bin with its program (an empty one when the file could not be had)
  function hero(set, name, o, order) {
    const g = L.geo[name] || new THREE.BufferGeometry(), ub = g.userData.uvBox || [0, 0, 1, 1];
    const mat = plMat(set, name, Object.assign({}, o, { vs: HERO_VS, fs: HERO_IN + o.fs, uniforms: Object.assign({ uUvBox: { value: new THREE.Vector4(ub[0], ub[1], ub[2], ub[3]) } }, o.uniforms || {}) }));
    const mesh = new THREE.Mesh(g, mat);
    mesh.name = name; mesh.renderOrder = order;
    if (!L.geo[name]) mesh.visible = false;
    set.group.add(mesh);
    return mesh;
  }
  // the ground map read on the CPU (the grass's tufts): [sun, ao, pressure] at (x, z), each 0..1; beyond it the trees' sun
  function groundAt(x, z) {
    const G = L.maps.ground;
    if (!G) return [D.sunVisTrees(x, 0.02, z), 1, 1];
    const i = Math.floor((x - G.box[0]) / G.box[2] * G.w), j = Math.floor((z - G.box[1]) / G.box[3] * G.h);
    if (i < 0 || j < 0 || i >= G.w || j >= G.h) return [D.sunVisTrees(x, 0.02, z), 1, 1];
    const k = 4 * (j * G.w + i);
    return [G.data[k] / 255, G.data[k + 1] / 255, G.data[k + 2] / 255];
  }
  // breathing: in for 40 % of 4.6 s, out for the rest, eased (a function of t alone)
  const B = D.MOTION.breath, ease = x => x * x * (3 - 2 * x);
  const breath = t => { const f = ((t / B.T) % 1 + 1) % 1; return f < B.inn ? ease(f / B.inn) : 1 - ease((f - B.inn) / (1 - B.inn)); };
  // each frame (once, whichever set asks first): the time, the breath, the switches, the camera's frame
  function tick(t) {
    if (!L.U) return L.sw;
    const now = performance.now();
    L.U.uTime.value = t; L.U.uBreath.value = breath(t);
    if (now - L.last < 2) return L.sw;
    L.last = now;
    const lk = plSwitch('look'), plain = lk === 'plain' || lk === 0 || lk === '0';
    const on = k => (plain ? 0 : +plSwitch(k) ? 1 : 0);
    L.U.uSw.value.set(on('glint'), on('tone'), on('ao'), on('sss'));
    const g = Math.max(0, Math.min(2, +plSwitch('grass') || 0)), far = +plSwitch('far') ? 1 : 0;
    L.U.uSw2.value.set(on('detail'), g, far, 0);
    L.sw.grass = g; L.sw.far = far; L.sw.plain = plain;
    if (typeof GL !== 'undefined' && GL.world) { GL.world.updateWorldMatrix(true, false); L.U.uWorldInv.value.copy(GL.world.matrixWorld).invert(); }
    return L.sw;
  }
  return Object.assign(L, { VS, FS, HERO_VS, HERO_IN, prep, plMat, hero, groundAt, tick, breath, dataTex });
})();

// The meadow: the ground (a disc of 60 m about the scene's centre, the ground map inside 4 m, the trees' shade written
// into its vertices beyond), the grass (2,400 tufts of four blades within 3.5 m of the centre, none under the blanket,
// instanced, twice as many stored for the bench's picnic.grass 2), the flowers (daisies and clover, one mesh), the park
// (one mesh: the four near trees, each a tapered trunk with a root flare, bark ridges and four limbs under a crown of
// lumpy leaf clumps, and the tree line's three rows of crowns, paler and hazier with depth; it sways in the grass's
// wind) and the sky (drawn last; never in AR, where the room shows above the
// trees). Five programs, five draws, all opaque, drawn front to back by hand (renderOrder). Everything moving is a
// function of the time alone (the sway, the gusts). The heavy work is done in the load's steps before the set is made
// (MEADOW_JOBS, after PLOOK's), each a slice under 60 ms.
const MEADOW = { geo: {} };
const meadowY = (x, z) => { const r = Math.hypot(x - PICNIC_DATA.CENTRE[0], z - PICNIC_DATA.CENTRE[2]), k = r < 7 ? 0 : r > 14 ? 1 : ((r - 7) / 7) ** 2 * (3 - 2 * (r - 7) / 7); return k * (0.22 * Math.sin(0.21 * x + 0.6) * Math.sin(0.17 * z + 1.9) + 0.12 * Math.sin(0.43 * x - 0.31 * z)); };
// The park, one mesh made by two of the load's jobs (the near trees, then the tree line), drawn in the order its triangles
// are written: the trees nearest the seat first, each crown's clumps nearest first, then the tree line's rows from the
// front: what is hidden behind them fails the depth test before it is shaded. Each vertex: its colour and its sun past
// the trees (aCol: sunVisTrees for the near trees, the crowns' tops for the line), aLeaf (occlusion by the depth into the
// crown, how thin it is there for the light through it, 1 for leaves and 0 for bark, a haze of its own for the farther
// rows) and aSway (its reach in the wind, its phase). D.TREES and sunVisTrees as they are: the pool of sun, the bakes in
// scene.bin and the ground's shade are theirs. No cards and no see-through: every clump is a lumpy closed shape
const PARK = { pos: [], nrm: [], col: [], leaf: [], sway: [], idx: [] };
const parkV = (p, n, c, sun, lf, sw) => { const A = PARK; A.pos.push(p[0], p[1], p[2]); A.nrm.push(n[0], n[1], n[2]); A.col.push(c[0], c[1], c[2], sun); A.leaf.push(lf[0], lf[1], lf[2], lf[3]); A.sway.push(sw[0], sw[1]); return A.pos.length / 3 - 1; };
const parkN = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const parkS = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// a ball of 80 triangles (an icosahedron cut once): its 42 unit vertices and its faces, counter-clockwise from outside
const PARK_BALL = (() => {
  const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(parkN);
  const f0 = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  const mid = new Map(), m = (a, b) => { const k = Math.min(a, b) * 64 + Math.max(a, b); if (!mid.has(k)) { v.push(parkN([v[a][0] + v[b][0], v[a][1] + v[b][1], v[a][2] + v[b][2]])); mid.set(k, v.length - 1); } return mid.get(k); };
  const f = [];
  for (let i = 0; i < f0.length; i += 3) { const a = f0[i], b = f0[i + 1], c = f0[i + 2], ab = m(a, b), bc = m(b, c), ca = m(c, a); f.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca); }
  return { v, f };
})();
// a tube along a path of rings (each [centre, radius]) round an axis: its rings of n and the quads between them; rad(q, k) a
// radius of its own for a ring's vertex (the trunk's roots and bark), col, sun and the leaf and sway values by ring
function parkTube(rings, n, vert) {
  const ids = [];
  for (let k = 0; k < rings.length; k++) {
    const [c, a] = rings[k], b = rings[Math.min(k + 1, rings.length - 1)][0], p0 = rings[Math.max(k - 1, 0)][0];
    const ax = parkN([b[0] - p0[0], b[1] - p0[1], b[2] - p0[2]]), u = parkN(Math.abs(ax[1]) < 0.9 ? [ax[2], 0, -ax[0]] : [1, 0, 0]);
    const w = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]], row = [];
    for (let q = 0; q < n; q++) {
      const th = q / n * 2 * Math.PI, ct = Math.cos(th), st = Math.sin(th), d = [u[0] * ct + w[0] * st, u[1] * ct + w[1] * st, u[2] * ct + w[2] * st];
      row.push(vert(k, q, th, c, d, a));
    }
    ids.push(row);
  }
  for (let k = 0; k + 1 < ids.length; k++) for (let q = 0; q < n; q++) { const q1 = (q + 1) % n, a0 = ids[k], a1 = ids[k + 1]; PARK.idx.push(a0[q], a0[q1], a1[q1], a0[q], a1[q1], a1[q]); }
}
const MEADOW_JOBS = [
  // the ground: rings from the centre outwards (the inner 8 m first: picnic.far 0 draws only those), its far vertices
  // shaded by the trees (sunVisTrees), a weight for the ground map's reach
  () => {
    const D = PICNIC_DATA, C = D.CENTRE, NS = 48, NR = 64, pos = [C[0], 0, C[2]], sh = [D.sunVisTrees(C[0], 0.02, C[2]), 0], idx = [];
    for (let i = 1; i <= NR; i++) {
      const r = 60 * Math.pow(i / NR, 2.4);
      for (let s = 0; s < NS; s++) {
        const a = (s + 0.5 * (i % 2)) / NS * 2 * Math.PI, x = C[0] + r * Math.sin(a), z = C[2] + r * Math.cos(a);
        pos.push(x, meadowY(x, z), z); sh.push(D.sunVisTrees(x, 0.02, z), r);
      }
    }
    let near = 0;
    for (let s = 0; s < NS; s++) idx.push(0, 1 + s, 1 + (s + 1) % NS);
    for (let i = 1; i < NR; i++) {
      const a0 = 1 + (i - 1) * NS, b0 = 1 + i * NS;
      for (let s = 0; s < NS; s++) {
        const s1 = (s + 1) % NS;
        if (i % 2) idx.push(a0 + s, b0 + s, b0 + s1, a0 + s, b0 + s1, a0 + s1);
        else idx.push(a0 + s, b0 + s, a0 + s1, a0 + s1, b0 + s, b0 + s1);
      }
      if (60 * Math.pow(i / NR, 2.4) < 8) near = idx.length;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aShade', new THREE.Float32BufferAttribute(sh, 2));
    g.setIndex(idx); g.computeBoundingSphere();
    g.userData.near = near;
    MEADOW.geo.ground = g;
    return true;
  },
  // the grass: one tuft of four curved blades (each two quads and a tip: 5 triangles), and 2 x 2,400 tufts placed from a
  // seed (stored shuffled: any first share of them covers the meadow evenly), each with its sun, occlusion and pressure
  // read from the ground map here, on the CPU
  () => {
    const D = PICNIC_DATA, G = D.GRASS, C = D.CENTRE, B = D.BLANKET, r = K.rng(G.seed), pos = [], nrm = [], bl = [], idx = [];
    for (let b = 0; b < G.blades; b++) {
      const ph = r() * 2 * Math.PI, lean = 0.15 + 0.35 * r(), hb = 0.6 + 0.4 * r(), w0 = 0.035 + 0.02 * r(), straw = r() < 0.12 ? 1 : 0;
      const ox = 0.08 * (r() - 0.5), oz = 0.08 * (r() - 0.5), dx = Math.cos(ph), dz = Math.sin(ph), sx = -dz, sz = dx, base = pos.length / 3, kind = r() * 6.283;
      const at = s => [ox + dx * lean * s * s * hb, s * hb * (1 - 0.15 * lean * s), oz + dz * lean * s * s * hb];
      for (const s of [0, 0.4, 0.75]) {
        const c = at(s), w = w0 * Math.pow(1 - s, 0.8) * 0.5, n = [dx * (1 - 2 * lean * s) + 0.0, 2 * lean * s + 0.3, dz * (1 - 2 * lean * s)];
        pos.push(c[0] - sx * w, c[1], c[2] - sz * w, c[0] + sx * w, c[1], c[2] + sz * w);
        nrm.push(...n, ...n); bl.push(s, -1, kind, straw, s, 1, kind, straw);
      }
      const t = at(1);
      pos.push(...t); nrm.push(dx, 1, dz); bl.push(1, 0, kind, straw);
      for (const q of [0, 2]) idx.push(base + q, base + q + 2, base + q + 1, base + q + 1, base + q + 2, base + q + 3);
      idx.push(base + 4, base + 6, base + 5);
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('aBlade', new THREE.Float32BufferAttribute(bl, 4)); g.setIndex(idx);
    const n = 2 * G.n, iP = new Float32Array(4 * n), iC = new Float32Array(4 * n), bx0 = B.c[0] - B.w / 2, bx1 = B.c[0] + B.w / 2, bz0 = B.c[1] - B.d / 2, bz1 = B.c[1] + B.d / 2;
    for (let k = 0; k < n;) {
      const rr = G.r * Math.sqrt(r()), a = r() * 2 * Math.PI, x = C[0] + rr * Math.sin(a), z = C[2] + rr * Math.cos(a);
      if (x > bx0 && x < bx1 && z > bz0 && z < bz1) continue;   // (none under the blanket)
      const [sun, ao, press] = PLOOK.groundAt(x, z);
      if (press < 0.05) continue;
      // the ragged edge: tufts shrink to nothing between 3 and 3.5 m (scale, never alpha), the edge itself wavy
      const edge = 1 - K.smooth((rr - G.rIn - 0.25 * Math.sin(3 * a + 1.1) - 0.15 * Math.sin(7 * a)) / (G.r - G.rIn));
      iP.set([x, z, r() * 2 * Math.PI, (G.h[0] + (G.h[1] - G.h[0]) * r()) * edge], 4 * k);
      iC.set([r(), sun, ao, press], 4 * k);
      k++;
    }
    g.setAttribute('iP', new THREE.InstancedBufferAttribute(iP, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(iC, 4));
    g.instanceCount = G.n;
    MEADOW.geo.grass = g;
    return true;
  },
  // the flowers: daisies (a stalk, three leaves, a yellow heart and ten petals: 44 triangles) and clover (four trefoil
  // leaves on stalks: 52), one mesh in the scene's frame; each vertex its colour, its share of the height, its phase,
  // and the ground map's sun and occlusion at its root
  () => {
    const D = PICNIC_DATA, P = D.PLANTS, C = D.CENTRE, B = D.BLANKET, r = K.rng(P.seed), pos = [], nrm = [], col = [], sw = [], idx = [];
    const vert = (p, n, c, h, ph, s) => { pos.push(...p); nrm.push(...n); col.push(...c); sw.push(h, ph, s[0], s[1]); return pos.length / 3 - 1; };
    const tri = (a, b, c) => idx.push(a, b, c);
    const spot = () => {
      for (;;) {
        const rr = 0.9 + (P.r - 0.9) * Math.sqrt(r()), a = r() * 2 * Math.PI, x = B.c[0] + rr * 1.15 * Math.sin(a), z = B.c[1] + rr * Math.cos(a);
        const e = Math.max(Math.abs(x - B.c[0]) - B.w / 2, Math.abs(z - B.c[1]) - B.d / 2), d = Math.hypot(x - C[0], z - C[2]);
        if (e > 0.06 && d < P.r) return [x, z];
      }
    };
    for (let f = 0; f < P.daisies; f++) {
      const [x, z] = spot(), s = PLOOK.groundAt(x, z), ph = r() * 6.283, h = 0.07 + 0.07 * r(), lx = 0.02 * (r() - 0.5), lz = 0.02 * (r() - 0.5);
      const top = [x + lx, h, z + lz], green = [0.08, 0.16, 0.035];
      // the stalk: a thin three-sided prism, two segments
      const ring = (y, t) => [0, 1, 2].map(k => { const a = k / 3 * 6.283; return vert([x + lx * t + 0.0015 * Math.cos(a), y, z + lz * t + 0.0015 * Math.sin(a)], [Math.cos(a), 0, Math.sin(a)], green, t, ph, s); });
      const r0 = ring(0, 0), r1 = ring(h * 0.5, 0.5), r2 = ring(h, 1);
      for (const [a, b] of [[r0, r1], [r1, r2]]) for (let k = 0; k < 3; k++) { const k1 = (k + 1) % 3; tri(a[k], b[k], b[k1]); tri(a[k], b[k1], a[k1]); }
      // three leaves at the root
      for (let l = 0; l < 3; l++) {
        const a = r() * 6.283, L = 0.03 + 0.02 * r(), dx = Math.cos(a), dz = Math.sin(a);
        const v0 = vert([x, 0.004, z], [0, 1, 0], green, 0.1, ph, s), v1 = vert([x + dx * L * 0.5 - dz * 0.006, 0.012, z + dz * L * 0.5 + dx * 0.006], [0, 1, 0], green, 0.2, ph, s);
        const v2 = vert([x + dx * L, 0.008, z + dz * L], [0, 1, 0], green, 0.3, ph, s), v3 = vert([x + dx * L * 0.5 + dz * 0.006, 0.012, z + dz * L * 0.5 - dx * 0.006], [0, 1, 0], green, 0.2, ph, s);
        tri(v0, v1, v2); tri(v0, v2, v3);
      }
      // the flower: a yellow heart (six triangles) and ten white petals, facing up and a little towards the sun
      const up = [0.25 * D.SUN.dir[0], 1, 0.25 * D.SUN.dir[2]], yel = [0.75, 0.52, 0.04], wht = [0.86, 0.85, 0.80];
      const c0 = vert([top[0], top[1] + 0.002, top[2]], up, yel, 1, ph, s), hr = 0.004, pr = 0.011 + 0.004 * r();
      const hs = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * 6.283; return vert([top[0] + hr * Math.cos(a), top[1] + 0.001, top[2] + hr * Math.sin(a)], up, yel, 1, ph, s); });
      for (let k = 0; k < 6; k++) tri(c0, hs[(k + 1) % 6], hs[k]);
      for (let k = 0; k < 10; k++) {
        const a = (k + 0.3 * r()) / 10 * 6.283, ca = Math.cos(a), sa = Math.sin(a), w = 0.0022;
        const p0 = vert([top[0] + hr * 0.8 * ca - w * sa, top[1], top[2] + hr * 0.8 * sa + w * ca], up, wht, 1, ph, s);
        const p1 = vert([top[0] + hr * 0.8 * ca + w * sa, top[1], top[2] + hr * 0.8 * sa - w * ca], up, wht, 1, ph, s);
        const p2 = vert([top[0] + pr * ca, top[1] - 0.002, top[2] + pr * sa], up, wht, 1, ph, s);
        tri(p0, p2, p1); tri(p0, p1, p2);
      }
    }
    for (let f = 0; f < P.clover; f++) {
      const [x, z] = spot(), s = PLOOK.groundAt(x, z), ph = r() * 6.283, green = [0.06, 0.15, 0.03];
      for (let l = 0; l < 4; l++) {
        const a = r() * 6.283, d = 0.02 * r(), h = 0.03 + 0.03 * r(), px = x + d * Math.cos(a), pz = z + d * Math.sin(a), top = [px, h, pz];
        const s0 = vert([px - 0.001, 0, pz], [1, 0, 0], green, 0, ph, s), s1 = vert([px + 0.001, 0, pz], [1, 0, 0], green, 0, ph, s), s2 = vert(top, [1, 0, 0], green, 1, ph, s);
        tri(s0, s2, s1); tri(s0, s1, s2);
        const c = vert(top, [0, 1, 0], green, 1, ph, s);
        for (let q = 0; q < 3; q++) {
          const b = a + q / 3 * 6.283, L = 0.011 + 0.003 * r(), cb = Math.cos(b), sb = Math.sin(b), w = 0.006;
          const e1 = vert([top[0] + cb * L * 0.6 - sb * w, h + 0.002, top[2] + sb * L * 0.6 + cb * w], [0, 1, 0], green, 1, ph, s);
          const e2 = vert([top[0] + cb * L, h + 0.003, top[2] + sb * L], [0, 1, 0], [0.09, 0.19, 0.045], 1, ph, s);
          const e3 = vert([top[0] + cb * L * 0.6 + sb * w, h + 0.002, top[2] + sb * L * 0.6 - cb * w], [0, 1, 0], green, 1, ph, s);
          tri(c, e3, e2); tri(c, e2, e1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aSw', new THREE.Float32BufferAttribute(sw, 4));
    g.setIndex(idx); g.computeBoundingSphere();
    MEADOW.geo.plants = g;
    return true;
  },
  // the near trees (D.TREES: where each stands, its crown's height and size, its trunk), nearest the seat first: a crown of
  // lumpy leaf clumps round an egg (its silhouette broken up by their sizes and reach, its underside open on the limbs),
  // a dark core inside it, a trunk with its taper, root flare and bark ridges, four main limbs up into the crown. One tree
  // a call (a step of the load), each from a seed of its own
  () => {
    const D = PICNIC_DATA, B = PARK_BALL, seat = [0, 1.6, 0];
    const trees = D.TREES.map((t, i) => Object.assign({ i }, t)).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
    // each tree its own leaves (a lime's fresh green, an oak's darker olive, a cooler green, a yellower one) and bark
    const LEAF = [[0.060, 0.105, 0.026], [0.046, 0.082, 0.030], [0.052, 0.096, 0.040], [0.072, 0.100, 0.024]];
    const BARK = [[0.085, 0.072, 0.058], [0.070, 0.060, 0.050], [0.090, 0.082, 0.070], [0.078, 0.064, 0.050]];
    {
      const t = trees[PARK.k = PARK.k || 0], r = K.rng(61 + 7 * t.i);
      // (the egg: the crown's ball, a little deeper below its middle than above, as a park tree's crown hangs)
      const y0 = meadowY(t.x, t.z), C = [t.x, t.h, t.z], hb = t.h - 0.8 * t.r, leaf = LEAF[t.i % 4], bark = BARK[t.i % 4];
      const Ey = y => (y < C[1] ? 0.95 : 0.84) * t.r;
      const lean = [0.04 * (r() - 0.5), 0.04 * (r() - 0.5)], axis = y => [t.x + lean[0] * (y - y0), t.z + lean[1] * (y - y0)];
      // (the bark's furrows are read along one way across the trunk, square to the way from the seat: no seam where it is seen)
      const across = Math.atan2(t.x, -t.z);
      // the crown's own measures at p: how far out in the egg (1 its surface), its normal there
      const eggR = p => Math.hypot((p[0] - C[0]) / t.r, (p[1] - C[1]) / Ey(p[1]), (p[2] - C[2]) / t.r);
      const eggN = p => parkN([(p[0] - C[0]) / (t.r * t.r), (p[1] - C[1]) / (Ey(p[1]) ** 2), (p[2] - C[2]) / (t.r * t.r)]);
      const sunAt = (p, n, o) => D.sunVisTrees(p[0] + n[0] * o, p[1] + n[1] * o, p[2] + n[2] * o);
      // the clumps: places on the egg from a spiral (none on its lowest part), each pushed out a share of the way, sized
      // and lumped by the seed; sorted nearest the seat first
      const N = 46, cl = [];
      for (let k = 0; k < N; k++) {
        const y = 1 - 2 * (k + 0.5) / N;
        if (y < -0.8) continue;
        const a = k * 2.39996 + 0.6 * r(), s = Math.sqrt(1 - y * y), d = parkN([s * Math.cos(a) + 0.2 * (r() - 0.5), y + 0.12 * (r() - 0.5), s * Math.sin(a) + 0.2 * (r() - 0.5)]);
        const reach = 0.62 + 0.22 * r() + (y > 0.3 ? 0.05 : 0), rc = t.r * (0.21 + 0.13 * r()) * (y < -0.3 ? 0.85 : 1);
        const c = [C[0] + d[0] * t.r * reach, C[1] + d[1] * Ey(C[1] + d[1]) * reach, C[2] + d[2] * t.r * reach];
        cl.push({ c, d, rc, ph: r() * 6.283, w: [0.15 * r(), 0.15 * r(), 0.12 * r(), r() * 6.283, r() * 6.283, r() * 6.283], tint: 0.85 + 0.3 * r(), yel: r() * 0.35 });
      }
      cl.sort((a, b) => Math.hypot(a.c[0] - seat[0], a.c[1] - seat[1], a.c[2] - seat[2]) - Math.hypot(b.c[0] - seat[0], b.c[1] - seat[1], b.c[2] - seat[2]));
      const sway = p => Math.min(1, Math.max(0, (p[1] - hb) / (2 * t.r))) * 0.85 + 0.15;
      const ball = (c0, rc, out, lump, col, core, ph) => {
        const keep = [], ids = new Map();
        for (let i = 0; i < B.f.length; i += 3) {
          const a = B.v[B.f[i]], b = B.v[B.f[i + 1]], cc = B.v[B.f[i + 2]], m = [a[0] + b[0] + cc[0], a[1] + b[1] + cc[1], a[2] + b[2] + cc[2]];
          if (out && (m[0] * out[0] + m[1] * out[1] + m[2] * out[2]) / 3 < -0.2) continue;   // (its inner side, hidden in the crown)
          keep.push(B.f[i], B.f[i + 1], B.f[i + 2]);
        }
        for (const v of keep) {
          if (ids.has(v)) continue;
          const u = B.v[v], L = 1 + lump[0] * Math.sin(3.1 * u[0] + lump[3]) * Math.sin(2.7 * u[2] + lump[4]) + lump[1] * Math.sin(4.3 * u[1] + lump[5]) + lump[2] * Math.sin(5.9 * u[0] - 4.7 * u[2] + lump[3]);
          const p = [c0[0] + u[0] * rc * L, c0[1] + u[1] * rc * L * (u[1] < 0 ? 0.7 : 0.92), c0[2] + u[2] * rc * L];
          const ne = eggN(p), n = parkN([0.38 * u[0] + 0.62 * ne[0], 0.38 * u[1] + 0.62 * ne[1], 0.38 * u[2] + 0.62 * ne[2]]), e = eggR(p);
          // occlusion: deeper in the egg darker, a clump's underside and the crown's lower part darker; thin at its rim
          const occ = core ? 0.22 : (0.22 + 0.78 * parkS(0.55, 1.1, e)) * (0.78 + 0.22 * (0.5 + 0.5 * u[1])) * (0.72 + 0.28 * parkS(-0.9, 0.5, (p[1] - C[1]) / Ey(p[1])));
          ids.set(v, parkV(p, n, col, sunAt(p, ne, 0.3), [occ, core ? 0 : parkS(0.86, 1.14, e), 1, 0], [sway(p), ph + 0.8 * (u[0] + u[2])]));
        }
        for (const v of keep) PARK.idx.push(ids.get(v));
      };
      for (const k of cl) {
        const c = [leaf[0] * k.tint * (1 + k.yel), leaf[1] * k.tint * (1 + 0.4 * k.yel), leaf[2] * k.tint];
        ball(k.c, k.rc, k.d, k.w, c, false, k.ph);
      }
      // the trunk: rings from below the ground to the crown's middle, tapering; buttress roots at the foot (five lobes),
      // bark ridges round it, a lean of its own
      const th0 = r() * 6.283, rings = [];
      for (const f of [-0.3, 0, 0.1, 0.22, 0.38, 0.6, 0.95, 1.5, 2.2, 3.0]) if (y0 + f < hb) rings.push(y0 + f);
      rings.push(hb, hb + 0.35 * (t.h - hb), t.h - 0.1 * t.r);
      const radAt = y => t.tr * (y < hb ? 1.2 - 0.4 * (y - y0) / (hb - y0) : 0.8 - 0.5 * (y - hb) / (t.h - hb));
      parkTube(rings.map(y => { const a = axis(y); return [[a[0], y, a[1]], radAt(y)]; }), 16, (k, q, th, c, d) => {
        const y = c[1], fl = Math.exp(-Math.max(0, y - y0) / 0.3), lobe = Math.pow(0.5 + 0.5 * Math.cos(5 * (th - th0)), 3);
        const ridge = 1 + 0.06 * Math.sin(11 * th + 1.4 * Math.sin(1.3 * y)) * (1 - 0.6 * fl);
        const rad = radAt(y) * (1 + fl * (0.3 + 1.3 * lobe)) * ridge, rad2 = radAt(y + 0.08) * (1 + Math.exp(-Math.max(0, y + 0.08 - y0) / 0.3) * (0.3 + 1.3 * lobe)) * ridge;
        const p = [c[0] + d[0] * rad, y, c[2] + d[2] * rad], n = parkN([d[0], (rad - rad2) / 0.08, d[2]]);
        const occ = Math.min(0.55 + 0.45 * parkS(-0.15, 1.6, y - y0), y > hb ? 0.5 : 1);
        return parkV(p, n, bark, sunAt(p, n, 0.1), [occ, 0, 0, 0], [y > hb ? 0.25 * sway(p) : 0, across]);
      });
      // the main limbs: from the trunk up and out into the crown, bending upwards, thinning
      for (let l = 0; l < 4; l++) {
        const yb = hb - 0.1 * t.r + 0.35 * t.r * r(), az = th0 + l * 1.57 + 0.5 * (r() - 0.5), el = 0.55 + 0.4 * r(), len = t.r * (0.55 + 0.2 * r()), a = axis(yb), R = [];
        for (let s = 0; s <= 4; s++) {
          const f = s / 4, e = el + 0.35 * f, h = Math.cos(e) * len * f, p = [a[0] + Math.cos(az) * h, yb + Math.sin(el) * len * f + 0.15 * len * f * f, a[1] + Math.sin(az) * h];
          R.push([p, t.tr * (0.5 - 0.38 * f)]);
        }
        parkTube(R, 6, (k, q, th, c, d, rad) => { const p = [c[0] + d[0] * rad, c[1] + d[1] * rad, c[2] + d[2] * rad]; return parkV(p, d, bark, sunAt(p, d, 0.1), [0.45 + 0.25 * k / 4, 0, 0, 0], [sway(p) * 0.6, across]); });
      }
      // the core: a dark ball in the crown's middle, what the gaps between the clumps show
      ball([C[0], C[1] - 0.05 * t.r, C[2]], 0.7 * t.r, null, [0.12, 0.1, 0.08, 1.1, 2.3, 0.7], [leaf[0] * 0.8, leaf[1] * 0.8, leaf[2] * 0.8], true, r() * 6.283);
    }
    PARK.trees = PARK.idx.length / 3;
    return ++PARK.k >= trees.length;
  },
  // the tree line: three rows of crowns round the ring at the data's distance (lineR), the front row's tops the data's line
  // (lineH: the tall stand in the sun's sector and the gap the sun comes through), the two behind it taller, paler and
  // hazier; each row a band of columns whose top is its crowns' domes, its faces bulging towards the centre as each
  // dome does, its normals the domes', its occlusion deeper low down and between crowns; the gap kept clear in every row
  // (below the sun's way through it, so the pool of sun stays where the bakes put it). One row a call; the mesh after the last
  () => {
    const D = PICNIC_DATA, ri = PARK.row = PARK.row || 0, r = K.rng(67 + 13 * ri), TAN = D.SUN.dir[1] / Math.hypot(D.SUN.dir[0], D.SUN.dir[2]), gw = D.LINE.gapW / 2 / D.LINE.gapR;
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TAU = 2 * Math.PI;
    const ROWS = [
      { dR: -1.5, hk: [0.9, 1.08], w: [6, 11], n: 500, lv: [0, 0.35, 0.6, 0.8, 0.93, 1], haze: 0, pale: 0 },
      { dR: 6, hk: [1.0, 1.22], w: [7, 13], n: 330, lv: [-1, 0.84, 1], haze: 0.06, pale: 0.12 },
      { dR: 15, hk: [1.05, 1.32], w: [9, 16], n: 250, lv: [-1, 0.86, 1], haze: 0.13, pale: 0.25 },
    ];
    const HUE = [[0.040, 0.070, 0.026], [0.050, 0.075, 0.024], [0.036, 0.062, 0.034], [0.056, 0.072, 0.023], [0.045, 0.060, 0.030], [0.054, 0.064, 0.028]];
    const row = ROWS[ri], front = PARK.front;   // (the front row's top by column: the rows behind start below it)
    {
      // the crowns along the ring
      const cr = [];
      for (let az = -Math.PI; az < Math.PI;) {
        // (a taller crown is a wider one: the tall stand's old trees, not small domes on a wall)
        // (behind the tall stand, no more than a little taller than it)
        const H0 = D.lineH(az), T = H0 * Math.min(row.hk[0] + (row.hk[1] - row.hk[0]) * r(), H0 > 14 ? 1.1 : 2), R = D.lineR(az) + row.dR;
        const hw = (row.w[0] + (row.w[1] - row.w[0]) * r()) / 2 * Math.max(1, T / 11), rc = Math.min(hw * (0.65 + 0.3 * r()), 0.42 * T);
        const h = HUE[Math.floor(r() * HUE.length)], k = 0.85 + 0.3 * r();
        cr.push({ az, hw, T, rc, col: [h[0] * k, h[1] * k, h[2] * k], ph: [r() * 6.283, r() * 6.283] });
        az += hw / R * (1.05 + 0.5 * r());
      }
      const top = (az, R) => {   // the highest dome over az, and which
        let best = -1, bi = 0;
        for (let i = 0; i < cr.length; i++) {
          const c = cr[i], u = wrap(az - c.az) * R / c.hw;
          if (u <= -1 || u >= 1) continue;
          // (the dome's top lumpy: the clusters of leaves along its outline)
          const y = c.T - c.rc + c.rc * Math.sqrt(1 - u * u) * (1 + 0.06 * Math.sin(7 * u + c.ph[0]) + 0.03 * Math.sin(13 * u + c.ph[1]));
          if (y > best) { best = y; bi = i; }
        }
        return [best, bi];
      };
      const cols = [], tops = [];
      for (let a = 0; a < row.n; a++) {
        const az = a / row.n * TAU - Math.PI, R0 = D.lineR(az) + row.dR, sx = Math.sin(az), cz = Math.cos(az);
        let [T, bi] = top(az, R0);
        const c = cr[bi], g0 = meadowY(R0 * sx, R0 * cz) - 0.5;
        if (T < 0) T = D.lineH(az) * row.hk[0];
        // the gap: the front row no higher than the data's line there, the rows behind below the sun's way at their distance
        const gd = Math.abs(wrap(az - D.GAP)), gk = 1 - parkS(1.0 * gw, 2.2 * gw, gd);
        if (gk > 0) T = Math.min(T, T + ((ri ? R0 * TAN - 1.2 : D.lineH(az) + 0.3) - T) * gk);
        tops.push(T);
        // the band's levels: from the ground (the front row) or from below the front row's top (the rows behind)
        const y0 = ri ? Math.min(0.55 * T, 0.8 * front(az) * R0 / (D.lineR(az) + ROWS[0].dR)) : g0;
        const col = [];
        for (let j = 0; j < row.lv.length; j++) {
          const f = row.lv[j] < 0 ? 0 : row.lv[j], y = j === 0 ? y0 : y0 + (T - y0) * f;
          // the dome's frame here: across (u) and up (v) in its own measures, its depth towards the centre (nz)
          const u = Math.max(-1, Math.min(1, wrap(az - c.az) * R0 / c.hw)), v = (y - (c.T - c.rc)) / c.rc, inD = [-sx, 0, -cz], tg = [cz, 0, -sx];
          // (below the dome, the wood's edge under the crowns: facing the centre, a little down, bulging as the dome's foot)
          const low = parkS(-0.2, -0.75, v), nz = Math.sqrt(Math.max(0.05, 1 - u * u - Math.max(v, -0.4) ** 2));
          const nd = parkN([0.5 * u, 0.7 * v + 0.15, nz + 0.5]), nl = parkN([nd[0] * (1 - low), nd[1] * (1 - low) - 0.08 * low, nd[2] * (1 - low) + low]);
          const n = parkN([nl[0] * tg[0] + nl[2] * inD[0], nl[1], nl[0] * tg[2] + nl[2] * inD[2]]);
          const bulge = (nz * (1 - low) + 0.5 * low) * c.hw * 0.4, R = R0 - bulge;
          const p = [R * sx, y, R * cz];
          const occ = (0.4 + 0.6 * parkS(-1.1, 0.7, v)) * (1 - 0.3 * (1 - low) * parkS(0.8, 1, Math.abs(u)));
          const thin = 0.8 * parkS(0.55, 0.95, v) * (1 - low);
          const sun = 0.3 + 0.7 * parkS(-0.7, 0.55, v);
          // (each crown its own hue; low down, under the crowns, one dark green of the wood's edge)
          const cc = [c.col[0] + (0.034 - c.col[0]) * low, c.col[1] + (0.052 - c.col[1]) * low, c.col[2] + (0.030 - c.col[2]) * low];
          const pc = [cc[0] + (0.08 - cc[0]) * row.pale, cc[1] + (0.10 - cc[1]) * row.pale, cc[2] + (0.09 - cc[2]) * row.pale];
          col.push(parkV(p, n, pc, sun, [occ, thin, 2, row.haze], [0.8 * parkS(0.5, 1, f), c.az * 7.1 + 2.3 * ri]));
        }
        cols.push(col);
      }
      for (let a = 0; a < row.n; a++) {
        const p = cols[a], q = cols[(a + 1) % row.n];
        for (let k = 0; k + 1 < p.length; k++) PARK.idx.push(p[k], q[k + 1], q[k], p[k], p[k + 1], q[k + 1]);
      }
      // (the gap's two sides, a sheer cut in the data's line, broken by leaf clumps hanging over them; above the sun's way)
      if (!ri) for (const sd of [-1, 1]) {
        const ea = D.GAP + sd * 1.17 * gw, H = D.lineH(ea + sd * 0.4 * gw);
        for (let y = 18 + 1.2 * r(); y < H - 0.8;) {
          const rc = 1.1 + 0.5 * r(), az = ea + sd * (0.4 + 0.3 * r()) / 40, R = D.lineR(az) + row.dR - 0.5, sx = Math.sin(az), cz = Math.cos(az);
          const c0 = [R * sx, y, R * cz], inD = [-sx, 0, -cz], h = HUE[Math.floor(r() * HUE.length)], ph = r() * 6.283, ids = [];
          for (const u of PARK_BALL.v) {
            const L = 1 + 0.14 * Math.sin(3.1 * u[0] + ph) * Math.sin(2.7 * u[2] + 1.3 * ph) + 0.1 * Math.sin(4.3 * u[1] + ph);
            const q = [c0[0] + u[0] * rc * L, c0[1] + u[1] * rc * L * (u[1] < 0 ? 0.7 : 0.92), c0[2] + u[2] * rc * L];
            const n = parkN([0.6 * u[0] + 0.4 * inD[0], 0.6 * u[1], 0.6 * u[2] + 0.4 * inD[2]]), up = 0.5 + 0.5 * u[1];
            ids.push(parkV(q, n, h, 0.4 + 0.5 * up, [0.55 + 0.4 * up, 0.5 * up, 2, 0], [0.5, ph + 0.8 * (u[0] + u[2])]));
          }
          for (let i = 0; i < PARK_BALL.f.length; i++) PARK.idx.push(ids[PARK_BALL.f[i]]);
          y += 1.6 + 1.2 * r();
        }
      }
      if (!ri) PARK.front = az => { const f = ((az + Math.PI) / TAU * row.n % row.n + row.n) % row.n, i = Math.floor(f), j = (i + 1) % row.n, s = f - i; return tops[i] * (1 - s) + tops[j] * s; };
    }
    if (++PARK.row < ROWS.length) return false;
    const A = PARK, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(A.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(A.nrm, 3));
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(A.col, 4)); g.setAttribute('aLeaf', new THREE.Float32BufferAttribute(A.leaf, 4));
    g.setAttribute('aSway', new THREE.Float32BufferAttribute(A.sway, 2)); g.setIndex(A.idx); g.computeBoundingSphere();
    g.userData.trees = A.trees;
    for (const k of ['pos', 'nrm', 'col', 'leaf', 'sway', 'idx']) A[k] = [];   // (the arrays are the geometry's now)
    MEADOW.geo.park = g;
    MEADOW.geo.sky = new THREE.SphereGeometry(300, 24, 12);
    return true;
  },
];
SETS.meadow = function (K) {
  const { THREE } = K, D = PICNIC_DATA;
  const set = K.newSet('meadow'), G = MEADOW.geo, P = PLOOK;
  const mesh = (g, m, order, cull) => { const o = new THREE.Mesh(g, m); o.renderOrder = order; o.frustumCulled = cull !== false; set.group.add(o); return o; };
  // the grass: bent with the square of its height, swaying (two sines and a gust front), its normals pushed upwards (a
  // soft mat, not knife edges); root to tip in colour, the ground map's terms, blades glowing towards the sun
  const grass = mesh(G.grass, P.plMat(set, 'grass', { side: THREE.DoubleSide, vs: `
attribute vec4 aBlade, iP, iC;
varying vec3 vP, vV, vN;
varying vec4 vB, vC;
void main() {
  float c = cos(iP.z), s = sin(iP.z), press = iC.w;
  vec3 q = position;
  q = vec3(c * q.x - s * q.z, q.y * mix(0.3, 1.0, press), s * q.x + c * q.z) * iP.w;
  vec3 root = vec3(iP.x, 0.0, iP.y), p = root + q + plSway(root, aBlade.x, aBlade.z + 3.1 * iP.x + 2.3 * iP.y) * (iP.w * 9.0 * press);
  vec3 n = vec3(c * normal.x - s * normal.z, normal.y, s * normal.x + c * normal.z);
  vN = normalize(mix(normalize(n), vec3(0.0, 1.0, 0.0), 0.6));
  vP = p; vV = plCam() - p; vB = aBlade; vC = iC;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`, fs: `
varying vec3 vP, vV, vN;
varying vec4 vB, vC;
void main() {
  float h = vB.x;
  vec3 alb = mix(vec3(0.030, 0.045, 0.014), vec3(0.075, 0.15, 0.030), smoothstep(0.0, 0.5, h));
  alb = mix(alb, vec3(0.17, 0.24, 0.05), smoothstep(0.5, 1.0, h));
  alb = mix(alb, vec3(0.26, 0.21, 0.09), vB.w) * (0.75 + 0.5 * vC.x) * mix(0.7, 1.0, vC.w);
  float sun = mix(1.0, vC.y, uSw.z), ao = mix(1.0, vC.z * mix(0.45, 1.0, h), uSw.z);
  vec3 N = normalize(vN), V = normalize(vV);
  vec3 col = alb * (uSunCol * plWrap(dot(N, uSunDir), vec3(0.3)) * sun + plHemi(N, ao));
  if (uSw.w > 0.5) col += alb * uSunCol * plTrans(N, uSunDir, V, 0.002, vec3(0.9, 1.1, 0.3)) * sun * h * 1.5;
  gl_FragColor = vec4(plTone(col), uA);
}` }), 8, false);
  // the flowers: as the grass; the petals and leaves lit through from behind
  const plants = mesh(G.plants, P.plMat(set, 'plants', { side: THREE.DoubleSide, vs: `
attribute vec3 aCol;
attribute vec4 aSw;
varying vec3 vP, vV, vN, vCol;
varying vec4 vS;
void main() {
  vec3 p = position + plSway(position, aSw.x, aSw.y) * 0.8;
  vP = p; vV = plCam() - p; vN = normal; vCol = aCol; vS = aSw;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`, fs: `
varying vec3 vP, vV, vN, vCol;
varying vec4 vS;
void main() {
  vec3 N = normalize(vN), V = normalize(vV);
  N = dot(N, V) < 0.0 ? -N : N;
  float sun = mix(1.0, vS.z, uSw.z), ao = mix(1.0, vS.w * mix(0.6, 1.0, vS.x), uSw.z);
  vec3 col = vCol * (uSunCol * plWrap(dot(N, uSunDir), vec3(0.25)) * sun + plHemi(N, ao));
  if (uSw.w > 0.5) col += vCol * uSunCol * plTrans(N, uSunDir, V, 0.002, vec3(1.0)) * sun;
  gl_FragColor = vec4(plTone(col), uA);
}` }), 7);
  // the ground: the noise twice (the second turned and warped by the first), soil and thatch under the blades near the
  // centre, a mown lawn with faint stripes further out, the ground map inside 4 m and the trees' shade beyond
  const ground = mesh(G.ground, P.plMat(set, 'ground', { vs: `
attribute vec2 aShade;
varying vec3 vP, vV;
varying vec2 vShade;
void main() {
  vP = position; vV = plCam() - position; vShade = aShade;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`, fs: `
uniform sampler2D uShadeG;
uniform vec4 uShadeGBox;
varying vec3 vP, vV;
varying vec2 vShade;
void main() {
  vec2 st = (vP.xz - uShadeGBox.xy) * uShadeGBox.zw, e2 = min(st, 1.0 - st);
  float wm = smoothstep(0.0, 0.08, min(e2.x, e2.y));
  vec4 sh = texture2D(uShadeG, clamp(st, 0.0, 1.0));
  float sun = mix(1.0, mix(vShade.x, sh.r, wm), uSw.z), ao = mix(1.0, mix(1.0, sh.g, wm), uSw.z), press = mix(1.0, sh.b, wm);
  vec4 n = plN2(vP.xz * 0.21);
  float d = length(vP.xz - vec2(${D.CENTRE[0].toFixed(3)}, ${D.CENTRE[2].toFixed(3)}));
  vec3 thatch = mix(vec3(0.050, 0.045, 0.022), vec3(0.075, 0.090, 0.030), n.g);
  vec3 lawn = mix(vec3(0.050, 0.10, 0.026), vec3(0.085, 0.14, 0.040), n.g) * (1.0 + 0.06 * sin(vP.x * 1.9 + vP.z * 0.8));
  vec3 alb = mix(thatch, lawn, smoothstep(2.4, 3.6, d)) * (0.8 + 0.4 * n.b) * mix(0.7, 1.0, press);
  vec3 col = alb * (uSunCol * uSunDir.y * sun + plHemi(vec3(0.0, 1.0, 0.0), ao));
  gl_FragColor = vec4(plTone(col), uA);
}` }), 9);
  // the park: the crowns swaying in the grass's wind (its direction, its gusts' front and speed: a gust crosses the meadow
  // and then the trees), a slow swing and a quick flutter by each vertex's reach; one noise lookup (the bark's furrows
  // along the trunk, the leaves' light and dark); the low sun wrapped round the crowns where it reaches them (sunVisTrees),
  // the sky on the shade side (cool) by the occlusion into the crown, the light through the leaves where the sun is behind
  // them (strongest at a crown's thin rim), the warm rim on its side, then the evening haze by the distance (warm towards
  // the sun, cooler across), more for the farther rows. Plain (the bench's look plain) keeps only the sun and the sky
  const park = mesh(G.park, P.plMat(set, 'park', { vs: `
attribute vec4 aCol, aLeaf;
attribute vec2 aSway;
varying vec3 vV, vN;
varying vec4 vC, vL;
varying vec2 vU;
vec3 parkSway(vec3 p, float w, float ph) {
  vec2 wd = normalize(vec2(${D.MOTION.wind.dir[0].toFixed(3)}, ${D.MOTION.wind.dir[2].toFixed(3)}));
  float gust = pow(0.5 + 0.5 * sin(1.3 * (dot(p.xz, wd) - ${D.MOTION.wind.speed.toFixed(3)} * uTime)), 6.0);
  float s = 0.05 * sin(0.9 * uTime + 0.13 * ph) + 0.03 * sin(1.6 * uTime + 0.29 * ph) + 0.12 * gust;
  return (vec3(wd.x, 0.0, wd.y) * s + normal * (0.012 * sin(4.3 * uTime + ph) * (0.4 + gust))) * w;
}
void main() {
  vec3 p = position + parkSway(position, aSway.x, aSway.y);
  vV = plCam() - p; vN = normal; vC = aCol; vL = aLeaf;
  vU = mix(vec2(dot(position.xz, vec2(cos(aSway.y), sin(aSway.y))) * 1.1, position.y * 0.05), vec2(position.x + 0.4 * position.y, position.z - 0.4 * position.y) * 0.13, min(aLeaf.z, 1.0));
  if (aLeaf.z > 1.5) vU = vec2(position.x + position.z, position.y + 0.3 * (position.x - position.z)) * 0.02;   // (the tree line: masses of crowns at 40 m)
  vL.z = min(aLeaf.z, 1.0);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`, fs: `
varying vec3 vV, vN;
varying vec4 vC, vL;
varying vec2 vU;
void main() {
  vec3 N = normalize(vN), V = normalize(vV);
  float lf = vL.z, nl = dot(N, uSunDir), ao = mix(1.0, vL.x, uSw.z), sun = mix(1.0, vC.a, uSw.z);
  vec4 n = plN(vU);
  vec3 alb = vC.rgb * mix(0.45 + 1.1 * smoothstep(0.3, 0.7, n.g), (0.7 + 0.6 * n.b) * (0.8 + 0.4 * n.g), lf);
  vec3 col = alb * (uSunCol * plWrap(nl, vec3(0.35, 0.28, 0.2) * lf) * sun + plHemi(N, ao) * (1.0 + 0.5 * lf));
  if (uSw.w > 0.5) {
    float edge = 1.0 - abs(dot(N, V)), back = pow(clamp(dot(-V, uSunDir), 0.0, 1.0), 3.0);
    col += alb * vec3(1.6, 1.8, 0.6) * uSunCol * back * vL.y * (0.85 * sun + 0.06) * (0.5 + edge) * lf;
    col += alb * uSunCol * pow(edge, 3.0) * max(nl + 0.4, 0.0) * 0.9 * sun;
  }
  vec2 h = normalize(-vV.xz + vec2(1e-5)), hs = normalize(uSunDir.xz);
  float side = 0.5 + 0.5 * dot(h, hs);
  col = mix(col, mix(uHorCool, uHorWarm, side * side * 0.7) * 0.25, clamp((1.0 - exp(-length(vV) / 400.0)) * 0.6 + vL.w, 0.0, 0.6));
  gl_FragColor = vec4(plTone(col), uA);
}` }), 10);
  // the sky: the same function the reflections read (plSky), the sun's disc and glow; last, behind everything
  const sky = mesh(G.sky, P.plMat(set, 'sky', { side: THREE.BackSide, vs: `
varying vec3 vV;
void main() {
  vV = position - plCam();
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`, fs: `
varying vec3 vV;
void main() {
  vec3 R = normalize(vV);
  gl_FragColor = vec4(plTone(mix(uGndCol * 0.6, plSky(R, 0.014), smoothstep(-0.02, 0.01, R.y))), uA);
}` }), 11, false);
  const nearN = G.ground.userData.near, allN = G.ground.index.count, nG = D.GRASS.n;
  return Object.assign(set, {
    params: { meadow_a: 1 },
    update(S, t) {
      const sw = PLOOK.tick(t);
      G.grass.instanceCount = Math.round(nG * sw.grass);
      grass.visible = sw.grass > 0;
      G.ground.setDrawRange(0, sw.far ? allN : nearN);
      park.visible = !!sw.far;
      // (no sky in AR: the room shows above the trees; decision 2a)
      sky.visible = !!sw.far && !(typeof XR !== 'undefined' && XR.on && XR.mode === 'immersive-ar');
    },
    // (the label's point: the middle of the blanket's near edge, where the tufts lie pressed flat, seen from the seat and
    // from the page's view in the grass)
    anchors: { edge: [D.BLANKET.c[0], 0.02, D.BLANKET.c[1] + D.BLANKET.d / 2 + 0.03] },
    labels: [],
    // the page's views: standing at the seat (eye 1.6 m), kneeling beside the face (0.55 m from it), in the grass (0.25 m
    // up, across the blanket's edge); never turned (no spin: the sets keep the scene's frame)
    cam: { default: [9.5, 43.6, 2.10, -0.25, 0.15, -1.5], kneel: [23, 52, 0.55, -0.54, 0.27, -1.31], grass: [29, 6, 1.45, -0.40, 0.12, -1.45] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Standing'], ['kneel', 'Kneeling'], ['grass', 'In the grass']] }],
    explore() { return { rug_a: 1, person_a: 1 }; },
  });
};
// the load's prep before the set is made: PLOOK's jobs (scene.bin, the noise, the tiles, the shade maps), then the meadow's
SETS.meadow.prep = ms => PLOOK.prep(ms, MEADOW_JOBS);

// The rug: the blanket (lying on the grass, pressed under the body, one corner turned over, a short fringe on its short
// sides) and the picnic things on it, three meshes from data/scene.bin (src/data/gen_scene.mjs) with three programs:
// blanket (the tartan worked out in the shader, the twill tile, the blanket's shade map), gloss (the bottle, the apples,
// the mug and the sunglasses: one program, a branch on the region) and craft (the wicker basket, its weave and bump from
// a formula; the paperback). The sunglasses are on the face: the sky in the lenses.
SETS.rug = function (K) {
  const { THREE } = K, D = PICNIC_DATA, P = PLOOK, set = K.newSet('rug');
  // the blanket: our own sett (in the dive picnic's family of red, cream and green) both ways, the twill's mask saying
  // which thread is on top; its lines smoothed over a pixel's width there (vFoot, no derivatives); the wool's sheen at
  // grazing angles; the shade map's sun and contact (the turned corner and the fringe: their own baked terms); the
  // bottle's green caustic in its shadow
  const blanket = P.hero(set, 'blanket', { side: THREE.DoubleSide, defines: { PL_FRINGE: 1 }, uniforms: { uTwill: { value: P.tex.twill || null } }, fs: `
uniform sampler2D uShadeB, uTwill;
uniform vec4 uShadeBBox;
float plBand(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
vec3 plSett(float x, float w) {
  float q = fract(x / 0.32) * 0.32;
  vec3 cream = vec3(0.80, 0.66, 0.42), c = vec3(0.40, 0.018, 0.016);
  c = mix(c, vec3(0.022, 0.11, 0.040), plBand(q, 0.030, 0.100, w));
  c = mix(c, cream, plBand(q, 0.200, 0.262, w));
  c = mix(c, vec3(0.008, 0.008, 0.012), plBand(q, 0.150, 0.158, w));
  return mix(c, cream, plBand(q, 0.296, 0.301, w));
}
void main() {
  vec3 N = normalize(vN);
  N = gl_FrontFacing ? N : -N;
  vec3 V = normalize(vV), T = normalize(vT - N * dot(vT, N));
  float reg = plReg(), wool = step(reg, 20.5);
  vec4 tw = texture2D(uTwill, vUv * 42.0), sh = texture2D(uShadeB, vUv * uShadeBBox.zw);
  float sun = mix(1.0, mix(vBake.g, sh.r, wool), uSw.z), ao = mix(1.0, mix(vBake.r, sh.g, wool), uSw.z);
  N = plBump(N, T, (tw.rg - 0.5) * 2.0, 0.3);
  float w = max(vFoot, 0.0006);
  vec3 alb = reg > 21.5 ? vTint.rgb * vTint.rgb : mix(plSett(vUv.y, w), plSett(vUv.x, w), tw.a);
  alb *= 0.8 + 0.4 * tw.b;
  float nl = dot(N, uSunDir), nv = clamp(dot(N, V), 0.0, 1.0);
  vec3 col = alb * (uSunCol * plWrap(nl, vec3(0.25)) * sun + plHemi(N, ao));
  col += alb * uSunCol * sun * pow(1.0 - nv, 4.0) * 0.35 * smoothstep(-0.2, 0.3, nl);
  col += vec3(0.20, 0.55, 0.18) * uSunCol * sh.b * 0.3 * wool;
  gl_FragColor = vec4(plTone(col), uA);
}` }, 6);
  // the glossy things: lit, the green glass lit through from behind, and the glint (the world and the sun reflected, per
  // eye); the lenses (roughness 0.05) the clearest
  const gloss = P.hero(set, 'gloss', { fs: `
void main() {
  vec3 N = normalize(vN), V = normalize(vV);
  float reg = plReg(), rough = max(vMisc.g, 0.05), glass = 1.0 - step(30.5, reg);
  vec3 alb = vTint.rgb * vTint.rgb;
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  vec3 col = alb * (uSunCol * max(dot(N, uSunDir), 0.0) * sun + plHemi(N, ao)) * (1.0 - 0.6 * glass);
  if (uSw.w > 0.5) col += glass * alb * uSunCol * plTrans(N, uSunDir, V, 0.002, vec3(1.0)) * 1.2;
  if (uSw.x > 0.5) col += plGlint(N, V, rough, mix(0.045, 0.04, glass), ao, sun);
  gl_FragColor = vec4(plTone(col), uA);
}` }, 4);
  // the wicker (weavers 8 mm apart over and under stakes 2.5 cm apart: the height and its slope from the formula) and the
  // book (its pages' edges striped, to their mean where a stripe is smaller than a pixel)
  const craft = P.hero(set, 'craft', { fs: `
void main() {
  vec3 N = normalize(vN), V = normalize(vV), T = normalize(vT - N * dot(vT, N));
  float reg = plReg(), rough = vMisc.g;
  vec3 alb = vTint.rgb * vTint.rgb;
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  float fv = vUv.y / 0.008, row = floor(fv), fu = vUv.x / 0.025 + 0.5 * row, pv = fract(fv);
  vec4 nz = plN(vec2(row * 0.137, vUv.x * 0.3));
  if (reg < 40.5) {
    float ov = sin(PL_PI * fu), h = sin(PL_PI * pv) * (0.75 + 0.25 * ov);
    vec2 sl = vec2(sin(PL_PI * pv) * 0.25 * PL_PI * cos(PL_PI * fu) / 0.025, PL_PI * cos(PL_PI * pv) * (0.75 + 0.25 * ov) / 0.008) * 0.0012;
    N = plBump(N, T, sl, 1.0);
    alb *= (0.7 + 0.5 * nz.g) * (0.55 + 0.45 * h);
  } else if (reg > 41.5) alb *= 1.0 - 0.12 * sin(vP.y * 9000.0) * (1.0 - smoothstep(0.0002, 0.0008, vFoot));
  vec3 col = alb * (uSunCol * plWrap(dot(N, uSunDir), vec3(0.15)) * sun + plHemi(N, ao));
  col += uSunCol * sun * plSpec(N, V, uSunDir, max(rough, 0.3)) * plFres(0.04, dot(V, normalize(V + uSunDir))) * uSw.x;
  gl_FragColor = vec4(plTone(col), uA);
}` }, 5);
  const b = D.THINGS.bottle;
  return Object.assign(set, {
    params: { rug_a: 1 },
    update(S, t) { PLOOK.tick(t); },
    anchors: { bottle: [b.at[0], D.BLANKET.y + b.h * 0.75, b.at[1]], blanket: [D.BLANKET.c[0], D.BLANKET.y, D.BLANKET.c[1]] },
    labels: [],
    cam: { default: [9.5, 43.6, 2.10, -0.25, 0.15, -1.5] },
    controls: [],
    explore() { return {}; },
    meshes: { blanket, gloss, craft },
  });
};

// The person, asleep on their back on the blanket, life size: skin (the body, the face sculpted with closed lids under
// the sunglasses, the ears, the hands with their knuckles and nails, the feet with their toes), hair (a short crop with
// its flow) and cloth (a linen shirt with its placket, collar, seams and hems, chino shorts, the knit jumper as a pillow),
// three meshes from data/scene.bin (src/data/gen_scene.mjs) with three programs. The skin: the generator's paint (warmer
// nose, cheeks, ears, knuckles and knees, paler palms and soles, the lips' vermilion, the brows; the T-zone's lower
// roughness), varied by the noise, the pore tile through the baked uv and tangent, light wrapped per channel and widened by
// curvature, light through the ears and fingers, the sun's lobe and an oil lobe on the T-zone, the world reflected, the
// nails smooth and glossy; the hair: two shifted highlights along the strand and a coloured rim; the cloth: a tile per
// fabric, wrapped, a grazing sheen, glossy buttons. Breathing (4.6 s, in for 40 %) moves the chest, the belly and the
// shirt over them along the normal, the hand and forearm on the belly straight up, by a baked weight: a function of the
// time alone.
SETS.person = function (K) {
  const { THREE } = K, D = PICNIC_DATA, P = PLOOK, set = K.newSet('person');
  const skin = P.hero(set, 'skin', { defines: { PL_BREATH: 1 }, uniforms: { uPore: { value: P.tex.pore || null } }, fs: `
uniform sampler2D uPore;
void main() {
  vec3 N = normalize(vN), V = normalize(vV), L = uSunDir, T = normalize(vT - N * dot(vT, N));
  float reg = plReg(), rough = vMisc.g;
  vec3 alb = vTint.rgb * vTint.rgb;
  vec4 nz = plN(vUv * 6.0);
  alb *= 0.93 + 0.14 * mix(nz.r, nz.g, 0.5);
  // (the flush, the lips and the brows are in the paint) wet parts a little darker and redder; the nails no pores
  alb *= mix(vec3(1.0), vec3(0.94, 0.86, 0.86), vTint.a);
  if (uSw2.x > 0.5 && abs(reg - 5.0) > 0.5) {
    vec4 pr = texture2D(uPore, vUv * 40.0);
    N = plBump(N, T, (pr.rg - 0.5) * 2.0, 0.22);
    alb *= 0.94 + 0.12 * pr.b;
  }
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z), thick = vBake.b * 0.03, curv = vBake.a * 2.0 - 1.0, nl = dot(N, L);
  vec3 diff = vec3(max(nl, 0.0)) * sun, trans = vec3(0.0);
  if (uSw.w > 0.5) {
    diff = plWrap(nl, vec3(0.35, 0.15, 0.10) * (1.0 + 1.5 * clamp(curv * 4.0, 0.0, 1.0))) * sun;
    trans = plTrans(N, L, V, thick, vec3(1.0, 0.32, 0.16)) * (0.35 + 0.65 * sun);
  }
  vec3 col = alb * (uSunCol * (diff + trans) + plHemi(N, ao));
  float r = max(rough, 0.25), tz = (reg > 0.5 && reg < 1.5) || (reg > 6.5 && reg < 7.5) ? smoothstep(0.40, 0.32, rough) : 0.0;
  col += uSunCol * sun * (plSpec(N, V, L, r) * plFres(0.028, dot(V, normalize(V + L))) + tz * 0.15 * plSpec(N, V, L, max(r * 0.5, 0.12)));
  if (uSw.x > 0.5) col += plEnv(reflect(-V, N), r) * plFres(0.028, dot(N, V)) * ao * (rough < 0.35 ? 1.0 : 0.5);
  gl_FragColor = vec4(plTone(col), uA);
}` }, 1);
  const hair = P.hero(set, 'hair', { fs: `
void main() {
  vec3 N = normalize(vN), V = normalize(vV), L = uSunDir, Tn = normalize(vT - N * dot(vT, N));
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  vec4 nz = plN(vec2(vUv.x * 60.0, vUv.y * 1.5));
  float sh = (nz.g - 0.5) * 0.3;
  vec3 H = normalize(L + V), T1 = normalize(Tn + N * (sh + 0.08)), T2 = normalize(Tn + N * (sh - 0.06));
  float h1 = dot(T1, H), h2 = dot(T2, H);
  float s1 = pow(sqrt(max(1.0 - h1 * h1, 0.0)), 180.0), s2 = pow(sqrt(max(1.0 - h2 * h2, 0.0)), 30.0);
  vec3 alb = vTint.rgb * vTint.rgb * (0.7 + 0.6 * nz.b) * mix(0.6, 1.0, ao);
  vec3 col = alb * (uSunCol * plWrap(dot(N, L), vec3(0.25)) * sun + plHemi(N, ao));
  col += uSunCol * sun * (0.12 * s1 + 0.25 * s2 * alb * 4.0) * smoothstep(-0.1, 0.3, dot(N, L)) * uSw.x;
  col += alb * uSunCol * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0) * max(dot(-V, L) + 0.3, 0.0) * 0.8 * ao;
  gl_FragColor = vec4(plTone(col), uA);
}` }, 2);
  const cloth = P.hero(set, 'cloth', { defines: { PL_BREATH: 1 }, uniforms: { uLinen: { value: P.tex.linen || null }, uTwill: { value: P.tex.twill || null }, uKnit: { value: P.tex.knit || null } }, fs: `
uniform sampler2D uLinen, uTwill, uKnit;
void main() {
  vec3 N = normalize(vN), V = normalize(vV), T = normalize(vT - N * dot(vT, N));
  float reg = plReg(), rough = vMisc.g, nv = clamp(dot(N, V), 0.0, 1.0);
  vec3 alb = vTint.rgb * vTint.rgb;
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  vec4 tl;
  if (reg < 10.5) tl = textureLod(uLinen, vUv / 0.02, plLod(0.02, nv));
  else if (reg < 11.5) tl = textureLod(uTwill, vUv / 0.03, plLod(0.03, nv));
  else tl = textureLod(uKnit, vUv / 0.06, plLod(0.06, nv));
  float btn = step(12.5, reg);
  N = plBump(N, T, (tl.rg - 0.5) * 2.0, 0.5 * (1.0 - btn));
  alb *= mix(0.78 + 0.4 * tl.b, 1.0, btn);
  float nl = dot(N, uSunDir);
  vec3 col = alb * (uSunCol * plWrap(nl, vec3(0.25)) * sun + plHemi(N, ao));
  col += alb * uSunCol * sun * pow(1.0 - nv, 3.0) * 0.3 * smoothstep(-0.2, 0.3, nl);
  if (uSw.x > 0.5 && btn > 0.5) col += plGlint(N, V, rough, 0.045, ao, sun);
  gl_FragColor = vec4(plTone(col), uA);
}` }, 3);
  // where the labels point: the lenses' middle and the ear towards the seat, from the meshes themselves
  const centroid = (g, test) => {
    if (!g || !g.attributes.aMisc) return null;
    const m = g.attributes.aMisc.array, p = g.attributes.position.array, s = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < m.length / 4; i++) if (test(m[4 * i], p[3 * i], p[3 * i + 1], p[3 * i + 2])) { s[0] += p[3 * i]; s[1] += p[3 * i + 1]; s[2] += p[3 * i + 2]; n++; }
    return n ? s.map(v => v / n) : null;
  };
  const lens = centroid(P.geo.gloss, r => r === 33) || [-0.55, 0.31, -1.31];
  const earZ = centroid(P.geo.skin, r => r === 3), ear = (earZ && centroid(P.geo.skin, (r, x, y, z) => r === 3 && z > earZ[2])) || [-0.52, 0.21, -1.25];
  return Object.assign(set, {
    params: { person_a: 1 },
    update(S, t) { PLOOK.tick(t); },
    anchors: { lenses: lens, ear },
    labels: [],
    cam: { default: [9.5, 43.6, 2.10, -0.25, 0.15, -1.5] },
    controls: [],
    explore() { return {}; },
    meshes: { skin, hair, cloth },
  });
};

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"here","name":"In the park","a":0,"b":16},{"key":"close","name":"Come closer","a":16,"b":32},{"key":"made","name":"How it is made","a":32,"b":48}],"start":{},"ev":[{"t":0,"on":"camera","what":"cam","set":"meadow","view":"default"},{"t":0.2,"on":"meadow","what":"show","dur":1.5},{"t":0.2,"on":"rug","what":"show","dur":1.5},{"t":0.2,"on":"person","what":"show","dur":1.5},{"t":0.6,"on":"panel","what":"line","line":"here.title"},{"t":1.6,"on":"panel","what":"line","line":"here.lede"},{"t":8,"on":"panel","what":"line","line":"here.scale"},{"t":16,"on":"camera","what":"cam","set":"meadow","view":"default"},{"t":16.6,"on":"panel","what":"line","line":"close.title"},{"t":17.5,"on":"panel","what":"line","line":"close.step"},{"t":18,"on":"labels","what":"label","set":"person","at":"lenses","html":"{lbl.lenses}","dur":6,"cls":"cyn","note":"the sunglasses on the face"},{"t":19.5,"on":"camera","what":"cam","set":"meadow","view":"kneel"},{"t":21,"on":"labels","what":"label","set":"person","at":"ear","html":"{lbl.ear}","dur":6,"cls":"amb"},{"t":24,"on":"camera","what":"cam","set":"meadow","view":"kneel"},{"t":25,"on":"labels","what":"label","set":"meadow","at":"edge","html":"{lbl.edge}","dur":6,"cls":"cyn"},{"t":26,"on":"labels","what":"label","set":"rug","at":"bottle","html":"{lbl.bottle}","dur":6,"cls":"amb"},{"t":27,"on":"camera","what":"cam","set":"meadow","view":"grass"},{"t":32,"on":"camera","what":"cam","set":"meadow","view":"grass"},{"t":32.6,"on":"panel","what":"line","line":"made.title"},{"t":33.5,"on":"panel","what":"line","line":"made.sun"},{"t":36,"on":"camera","what":"cam","set":"meadow","view":"default"},{"t":39,"on":"panel","what":"line","line":"made.credit"},{"t":43,"on":"panel","what":"line","line":"made.go"},{"t":48,"on":"camera","what":"cam","set":"meadow","view":"default"}],"fp":"c644280f","narration":{"sync":[[0,0],[48,48]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.here":{"en":"In the park"},"ch.close":{"en":"Come closer"},"ch.made":{"en":"How it is made"},"here.lede":{"en":"A park in the evening. One person, asleep on a blanket, in the last of the sun."},"here.scale":{"en":"This is the scale you live at."},"close.title":{"en":"Come closer"},"close.step":{"en":"Step closer, or kneel beside them. Nothing moves away."},"lbl.lenses":{"en":"<b>The sky</b> in the lenses"},"lbl.ear":{"en":"<b>Sunlight</b> through the ear"},"lbl.edge":{"en":"<b>Grass</b> pressed flat"},"lbl.bottle":{"en":"<b>The tree line</b> in the glass"},"made.title":{"en":"How it is made"},"made.sun":{"en":"One low sun; every shadow was worked out before you arrived."},"made.credit":{"en":"The look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code."},"made.go":{"en":"Explore"},"tab.scenes":{"en":"Scene"},"tab.look":{"en":"Look"},"scene.meadow":{"en":"The picnic"},"scene.meadow.about":{"en":"One person asleep on a blanket in a park, life size, in the evening sun."},"x.in":{"en":"In it: a person in a linen shirt and shorts, sunglasses on, head on a rolled jumper; a tartan blanket, a basket, a bottle, apples, a mug and a book; {0} tufts of grass, {1} daisies and {2} clumps of clover; trees round the park."},"x.credit":{"en":"The look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code of theirs is copied."},"x.look.sub":{"en":"This device only: nothing here is shared with a room."},"x.look":{"en":"Look"},"x.look.full":{"en":"Full"},"x.look.plain":{"en":"Plain"},"x.grass":{"en":"Grass"},"x.grass.full":{"en":"Full"},"x.grass.half":{"en":"Half"},"x.grass.none":{"en":"None"},"x.detail":{"en":"Skin detail"},"x.far":{"en":"Far park"},"x.on":{"en":"On"},"x.off":{"en":"Off"},"x.look.note":{"en":"Plain turns off the glints, the tone curve, the baked shadows, the light through skin and the pores, all at once. Far park off leaves out the trees, the far ground and the sky."}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['meadow', 'rug', 'person'];

//#from e2_scene
//#use head GL
// The picnic's scene: no three.js lights are used by its sets (each of its eleven programs lights itself from PLOOK's
// uniforms, sets/look.js), but the shared engine still keeps one sky light and a sun (the headset's labels and panels are
// built-in materials), and the stars, hidden: the picnic has its own sky (xrStars~2). The camera stands where you stand:
// a wide view, near enough for kneeling beside the face and lying in the grass.
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.03, 400);
  Object.assign(GL, { renderer, scene, camera, canvas });
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  const LIT = THREE.COMPAT ? THREE.COMPAT.LIGHT : 1;   // (pi on r187, whose lights are physical; three-compat.js)
  scene.add(new THREE.HemisphereLight(0xdde8ff, 0x1a2233, 0.85 * LIT));
  GL.sun = new THREE.DirectionalLight(0xffffff, 0.85 * LIT);
  scene.add(GL.sun); scene.add(GL.sun.target);
  // (the engine's stars, never shown here: the sky is the meadow's)
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute([0, 150, 0], 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1], 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
  scene.add(GL.stars); GL.stars.visible = false;
  GL.sets = {};
}
//#use FRAME frameOf buildSet sceneJoin PRIME primeCheck primeStep BUILD buildMs buildTurn updateSets~3 _vd viewDir narrowK lowK
//#use _yA keepCamera
// life size on the page too: the view never stands far behind where you stand, nor under the ground (the tutorial's)
function applyCamera(v) {
  viewDir(v, _vd); _vt.set(v[3], v[4], v[5]);
  GL.camera.position.copy(_vt).addScaledVector(_vd, v[2] * Math.min(GL.fit || 1, 1.25));
  GL.camera.position.y = Math.max(GL.camera.position.y, 0.12);
  GL.camera.up.set(0, 1, 0); GL.camera.lookAt(_vt);
}
// a small screen held sideways keeps its framing (resize)
const STRIP_FIT = 0;
//#use resize LV updateLight
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view and bake it back with
// node tools/engine/bake.mjs <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The
// narration as data"): the story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there,
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script").
// The words are data too: text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)";
// tools/packages/AUTHORING.md, section 15), each by its key in each of the story's languages ("langs": ["en"]: a language
// more is a column more, every key in it, and the build refuses a key without it), read here by T('<key>', ...values)
// ({0}, {1} ... filled in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = {};
// A globe story (the Earth as a set, labels pinned to places and faded behind it, a legend; needs 320): start from the
// globe template instead, tools/packages/template-globe (tools/packages/AUTHORING.md, section 13, "A globe story")
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text (the Scene pane's)
const FACTS = PICNIC_DATA.facts;

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). Panel lines only (no narration, no sound): the
// park, coming closer (its four labels are timeline events), how it is made with the credit, then explore.
function storyHTML() {
  return {
    here: `<h1 data-line="here.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="here.lede">${T('here.lede')}</p>
      <p data-line="here.scale" class="amber">${T('here.scale')}</p>`,
    close: `<h2 data-line="close.title">${T('close.title')}</h2>
      <p data-line="close.step">${T('close.step')}</p>`,
    made: `<h2 data-line="made.title">${T('made.title')}</h2>
      <p data-line="made.sun">${T('made.sun')}</p>
      <p class="credits" data-line="made.credit">${T('made.credit')}</p>
      <p data-line="made.go"><button class="btn primary" id="btnGoExplore" type="button">${T('made.go')}</button></p>`,
  };
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: the picnic as one scene, in two tabs: Scene (the page's views, what is in it, the credit) and Look (this
// device's own look: full or plain, the grass, the skin's pores, the far park). The rest is shared: the group
// @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"; tools/packages/AUTHORING.md, section 5)
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang)
const SCENES = [
  ['meadow', T('scene.meadow'), T('scene.meadow.about')],
];
// two tabs: the scene (its page views, what is in it, the credit) and the look, this device's own (never in the state)
const TABS = [['scenes', T('tab.scenes')], ['look', T('tab.look')]];
// the shared state beyond the tab, the scene and the sets' controls: nothing (the picnic has no outcome of its own to
// share: the template's state as it is; tools/engine/SPEC.md, "XDEF")
const XDEF = {};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// The Look tab: this device's look (PLOOK.X, sets/look.js: the whole look full or plain, the grass, the skin's pores, the
// far park), read every frame through the bench's A/B switch (a bench job overrides it for its run). Never in
// collab.state(), XDEF or a room key: each person judges the look on their own device. [field, words, [value, words]]
const LOOK_ROWS = [
  ['look', 'x.look', [['full', 'x.look.full'], ['plain', 'x.look.plain']]],
  ['grass', 'x.grass', [[1, 'x.grass.full'], [0.5, 'x.grass.half'], [0, 'x.grass.none']]],
  ['detail', 'x.detail', [[1, 'x.on'], [0, 'x.off']]],
  ['far', 'x.far', [[1, 'x.on'], [0, 'x.off']]],
];
function setLook(k, v) {
  if (PLOOK.X[k] === v) return;
  PLOOK.X[k] = v; PLOOK.last = -1;   // (the switches read again at the next frame)
  renderAll();
}
// what the headset panel's signature adds: this device's look, so the panel is drawn again when it changes
const sigMainXS = () => LOOK_ROWS.map(([k]) => PLOOK.X[k]);
// each tab's pane described once, a list of rows (or a function giving one, so its words follow the state), from which the
// page's pane and the headset's are both drawn (tools/packages/AUTHORING.md, section 5). The Scene tab: the shared rows
// (sceneRows: the scene's words and its views, the views on the page only: in a headset you stand where you stand), what
// is in it (its numbers from the data) and the credit, then the language switch where the story has more than one
// language (langRows: none with one). The Look tab: one row of chips a switch, this device's own
const PANES = {
  scenes: () => [
    ...sceneRows().map(r => (r.ctl ? Object.assign({}, r, { only: 'page' }) : r)),
    { note: T('x.in', num(FACTS.tufts), num(PICNIC_DATA.PLANTS.daisies), num(PICNIC_DATA.PLANTS.clover)), room: 60, lines: 5 },
    { note: T('x.credit'), room: 60, lines: 3 },
    ...langRows(),
  ],
  look: () => [
    { sub: T('x.look.sub'), px: 23, lines: 2, gap: 12 },
    ...LOOK_ROWS.map(([k, w, opts]) => ({ head: T(w), chips: () => opts.map(([v, n]) => ({ id: `look:${k}:${v}`, label: T(n), on: PLOOK.X[k] === v, act: () => setLook(k, v) })), px: 22, h: 52, gap: 12 })),
    { note: T('x.look.note'), room: 60, lines: 3 },
  ],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS STEP orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
// nothing to pick: a story with things to pick drops these four (-pickWith -pickPos -pickText -choosePick), writing its own
//#use pickWith pickPos pickText choosePick
//#use _rc pickAt bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
// The picnic lies on your floor, life size (after the tutorial's guide): the set's frame hangs under the rig (set from
// your head when the place was set, level), its floor the floor plane's height where the session reports planes (the
// plane labelled floor, the largest; else the lowest large plane facing up over a metre below your head; read once a
// second until found, kept, moved only if it moves more than 5 cm), else a standing eye height (1.6 m) below where your
// head was. The same in VR and AR; views do not move it, and this never moves GL.rig itself (xrPlace's life size: true,
// the floating placing skipped). A seated wearer whose session gives the floor sees the ground at the floor, not 0.4 m low.
const XRF = { y: null, t: 0 };
function xrPlaceLife(v) {
  XR.R = 1; XR.hitR = 1; XR.target.set(0, 0, 0);
  const y = XRF.y === null ? -1.6 : XRF.y - GL.rig.position.y;
  GL.world.quaternion.identity();
  GL.world.scale.setScalar(1);
  GL.world.position.set(0, y, 0);
  XR.globeBase.set(0, y, 0);
  return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode xrFreeOn xrSig xrWalking xrPanels
//#use xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf xrQ xrSceneRot xrPanelPose
//#use xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw labelSprite labelSign
//#use dropSprite hideLabelXR placeLabelXR xrLabelH~2 xrTip~2 xrController xrLetGo buzz xrPress xrPressScene
// every press on the scene is the picnic's and does nothing: no globe to turn here (S3: the shared xrPressScene asks this
// first)
function xrPressOwn() { return true; }
//#use xrRelease xrReleaseScene~2 xrGrab xrGrabScene~2 _gq carry xrCarryScene xrResize
// where the ray meets the floor (the meadow's ground, y 0 in the set's frame), else nothing (S4: the shared xrPoint asks
// this once no panel is nearer; dist is the ray's length in the set's frame)
const _xgo = new THREE.Vector3(), _xdd = new THREE.Vector3(), _xgm = new THREE.Matrix4();
function xrSceneHit(c) {
  const s = GL.sets.meadow;
  if (!s) return null;
  _xgm.copy(s.group.matrixWorld).invert();
  _xgo.copy(c.o).applyMatrix4(_xgm); _xdd.copy(c.d).transformDirection(_xgm);
  if (_xdd.y < -0.05) {
    const k = -_xgo.y / _xdd.y;
    if (k > 0 && k < 8) return { kind: 'floor', point: _xp.copy(_xdd).multiplyScalar(k).add(_xgo).applyMatrix4(s.group.matrixWorld).clone(), dist: k };
  }
  return null;
}
//#use xrPoint xrDrag
// the thumbsticks spin and zoom nothing here: the picnic lies on your floor, life size
function xrSticks() { return false; }

//#use _xUp xrBegin
// once the head's pose is read: the floor from the session's planes (once a second until found)
function xrPosed(frame, ref, pose) {
  if (!pose || !frame || !ref) return;
  const now = performance.now();
  if (XRF.y !== null && now - XRF.t < 1000) return;
  XRF.t = now;
  let planes = null;
  try { planes = frame.detectedPlanes; } catch (e) { planes = null; }   // (Chromium throws where the feature is off)
  if (!planes || typeof planes.forEach !== 'function') return;
  const headY = XR.head.y;
  let best = null;
  planes.forEach(pl => {
    let pose2 = null, poly = null, lab = '';
    try { pose2 = frame.getPose(pl.planeSpace, ref); poly = pl.polygon; lab = String(pl.semanticLabel || '').toLowerCase(); } catch (e) { return; }
    if (!pose2 || !poly || poly.length < 3 || pl.orientation === 'vertical') return;
    const y = pose2.transform.position.y;
    let a = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p.x * q.z - q.x * p.z; }
    a = Math.abs(a) / 2;
    const score = lab === 'floor' ? 1e6 + a : y < headY - 1 && a > 1 ? -y : -Infinity;
    if (score > -Infinity && (!best || score > best.s)) best = { s: score, y };
  });
  if (best && (XRF.y === null || Math.abs(best.y - XRF.y) > 0.05)) XRF.y = best.y;
}
//#use xrPointed xrUpdate xrExtraAlpha xrMsg xrStart xrOnReset xrEnterScene xrOn
// a session begins: its floor is found afresh
xrOn('enter', () => { XRF.y = null; XRF.t = 0; });
//#use xrOnEnter
// no stars: the park has a sky of its own (and none in AR)
//#use xrStars~2
//#use XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded
// it is over: found afresh next time
xrOn('end', () => { XRF.y = null; });
//#use xrOnEnd
//#use xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
// under the story: what the trigger and the grip do here, the picnic's own hint (as the tutorial's): the picnic lies on
// your floor, life size, and is never carried; the grip moves only the panel (tools/packages/AUTHORING.md, "Life size").
// A whole copy of tools/engine/defaults/e6_panels.js with this one line changed, not an //#extend file:
// tools/engine/test-extend.mjs holds the stories that extend a default to its own list
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons. Grip: carry ' + (XR.free ? 'and turn ' : '') + 'this panel; the sticks push and spin it.');   // (carry, v270)
//#use drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
});
