//#from e1_head
// A flock: starlings at dusk, flying all around you, each following the seven nearest to it, so the flock is a
// network that changes from moment to moment. A short story, then the flock flies on for as long as you stay.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by packages/flock/src/build.mjs from the tour's kit and engine (adapted) and the set in packages/flock/src: edit those, not this file.
HOST.register('flock', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// ================================================================== SETS ==
// The one set: the flock, its sky and its land, life size (1 unit is 1 m), the
// viewer standing at the origin. The story drives it through its params.
const SETS = {};
// A murmuration: starlings at dusk, flying all around you. A live simulation: each bird matches the heading of its
// seven nearest neighbours (as starlings do, whatever the distance), keeps its distance, follows the flock's
// wandering roosts round the viewer, steers clear of the viewer's head and hands, and flees the falcons (up to four
// at once). Alarm passes from bird to neighbour, so a wave runs through the flock (the birds bank, and their wings
// show as dark bands).
// Life size: 1 unit is 1 m, the viewer stands at the origin, the ground is y = 0, the sun sets towards -z.
// The simulation is the one part of a set that is not a pure function of the params and the time: it runs on.
SETS.flock = function (K) {
  const { THREE, clamp, lerp, rng } = K;
  const set = K.newSet('flock');
  const TAU = Math.PI * 2;

  // ---------------------------------------------------------------- the sky, shared by the sky, the land and the birds
  const SUN = new THREE.Vector3(0.18, 0.045, -1).normalize();
  const SKY = `
uniform vec3 uSun;
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vno(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x), mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x), f.y); }
// dusk: deep blue overhead, a warm band low down (strongest towards the sun), the sun's glow, streaks of cloud
vec3 skyCol(vec3 d) {
  float y = max(d.y, 0.0), s = max(dot(d, uSun), 0.0);
  vec3 c = mix(vec3(0.33, 0.39, 0.6), vec3(0.07, 0.11, 0.26), pow(y, 0.55));
  float low = pow(1.0 - y, 6.0);
  c = mix(c, mix(vec3(0.82, 0.5, 0.48), vec3(1.0, 0.62, 0.36), s * s), low * (0.45 + 0.55 * s));
  c += vec3(1.0, 0.72, 0.45) * (pow(s, 900.0) * 3.0 + pow(s, 24.0) * 0.4 + pow(s, 5.0) * 0.12);
  float band = smoothstep(0.015, 0.06, y) * (1.0 - smoothstep(0.12, 0.3, y));
  if (band > 0.0) {
    vec2 q = vec2(atan(d.z, d.x) * 5.0, y * 38.0);
    float n = vno(q * vec2(1.0, 0.5)) * 0.6 + vno(q * vec2(2.3, 1.1) + 7.0) * 0.4;
    float cl = smoothstep(0.55, 0.8, n) * band;
    c = mix(c, mix(vec3(0.42, 0.33, 0.45), vec3(1.0, 0.6, 0.45), pow(s, 3.0)), cl * 0.75);
  }
  return c;
}
// the haze where the land meets the sky, in the direction d
// (it depends on the heading alone, so it is baked once into a 512 x 1 picture, colours at a quarter of their value)
uniform sampler2D uHaze;
vec3 hazeCol(vec3 d) { return texture2D(uHaze, vec2(atan(d.z, d.x) * 0.15915494 + 0.5, 0.5)).rgb * 4.0; }
`;
  // the haze as skyCol's formula gives it at y = 0.004 (below the cloud band, so no noise in it): JS twin of the shader's lines
  const HAZE = (() => {
    const N = 512, data = new Uint8Array(N * 4), mx = (a, b, t) => a + (b - a) * t;
    const sun = new THREE.Vector3(0.18, 0.045, -1).normalize();
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) / N * TAU - Math.PI, d = new THREE.Vector3(Math.cos(a), 0.004, Math.sin(a)).normalize();
      const y = Math.max(d.y, 0), s = Math.max(d.dot(sun), 0), low = Math.pow(1 - y, 6), py = Math.pow(y, 0.55);
      const A = [0.82, 0.5, 0.48], B = [1.0, 0.62, 0.36], c0 = [0.33, 0.39, 0.6], c1 = [0.07, 0.11, 0.26];
      const glow = Math.pow(s, 900) * 3 + Math.pow(s, 24) * 0.4 + Math.pow(s, 5) * 0.12, gc = [1.0, 0.72, 0.45];
      for (let k = 0; k < 3; k++) {
        let c = mx(c0[k], c1[k], py);
        c = mx(c, mx(A[k], B[k], s * s), low * (0.45 + 0.55 * s));
        c += gc[k] * glow;
        data[i * 4 + k] = Math.round(clamp(c * 0.25, 0, 1) * 255);
      }
      data[i * 4 + 3] = 255;
    }
    const t = new THREE.DataTexture(data, N, 1, THREE.RGBAFormat);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return t;
  })();
  const U = { uSun: { value: SUN }, uSky: { value: 1 }, uLag: { value: 0 }, uHaze: { value: HAZE } };
  const mat = o => { const m = new THREE.ShaderMaterial(o); set.mats.push(m); return m; };
  const BG = [];    // the sky, land, trees and reeds: opaque once the sky is fully in (the sky first in the list, drawn last)
  const ENV = [];   // the sky, the land, the trees and the reeds: hidden in passthrough, where your room takes their place

  // sky dome
  {
    const m = mat({
      uniforms: Object.assign({ uA: set.uA }, U), side: THREE.BackSide, depthWrite: false, transparent: true,
      vertexShader: `varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = vec4(p.xy, p.w * 0.99999, p.w); }`,
      fragmentShader: SKY + `uniform float uA, uSky; varying vec3 vD;
void main() { vec3 d = normalize(vD); gl_FragColor = vec4(skyCol(d), uA * uSky); }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), m);
    sky.renderOrder = -2; sky.frustumCulled = false; set.group.add(sky); ENV.push(sky);
    BG.push(sky);
  }
  // the land: a dark field running into the haze, a lake towards the sunset that mirrors the sky, a line of trees
  {
    const m = mat({
      uniforms: Object.assign({ uA: set.uA }, U), transparent: true, depthWrite: false,
      vertexShader: `varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: SKY + `uniform float uA, uSky, uTimeW; varying vec3 vW;
void main() {
  vec3 e = cameraPosition, v = vW - e; float dist = length(v.xz); vec3 d = normalize(v);
  float n = vno(vW.xz * 0.02) * 0.6 + vno(vW.xz * 0.11) * 0.3 + vno(vW.xz * 0.9) * 0.1;
  vec3 c = mix(vec3(0.035, 0.045, 0.04), vec3(0.075, 0.07, 0.055), n);
  // the lake: beyond 45 m towards the sun, its shore wandering
  float lk = smoothstep(0.0, 18.0, -vW.z - 45.0 - (vno(vW.xz * 0.012) - 0.5) * 70.0) * smoothstep(-260.0, -140.0, -abs(vW.x));
  if (lk > 0.0) {
    vec3 r = reflect(d, vec3(0.0, 1.0, 0.0)); r.xz += (vno(vW.xz * 0.6 + uTimeW * 0.4) - 0.5) * 0.02;
    vec3 w = skyCol(normalize(r)) * 0.72 + vec3(0.02, 0.025, 0.04);
    c = mix(c, w, lk);
  }
  c = mix(c, hazeCol(d), 1.0 - exp(-dist * 0.0035));
  gl_FragColor = vec4(c, uA * uSky);
}`,
    });
    m.uniforms.uTimeW = K.U.uTime;
    const g = new THREE.CircleGeometry(880, 96).rotateX(-Math.PI / 2);
    const land = new THREE.Mesh(g, m); land.renderOrder = -1; land.frustumCulled = false; set.group.add(land); ENV.push(land);
    BG.push(land);
    // the tree line: a ring of dark crowns of varying height, hazy with distance
    const R = rng(77), NS = 720, P = [], idx = [];
    for (let i = 0; i <= NS; i++) {
      const a = i / NS * TAU, r = 620 + 40 * Math.sin(a * 3 + 1);
      const hgt = Math.max(0, 6 + 10 * Math.sin(a * 7) * Math.sin(a * 13 + 2) + (R() - 0.5) * 8 + (Math.abs(Math.sin(a * 2.5)) < 0.15 ? -14 : 0));
      P.push(Math.cos(a) * r, -1, Math.sin(a) * r, Math.cos(a) * r, hgt, Math.sin(a) * r);
      if (i < NS) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
    }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); tg.setIndex(idx);
    const tm = mat({
      uniforms: Object.assign({ uA: set.uA }, U), transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: SKY + `uniform float uA, uSky; varying vec3 vW;
void main() { vec3 d = normalize(vW - cameraPosition); gl_FragColor = vec4(mix(vec3(0.03, 0.035, 0.05), hazeCol(d), 0.62), uA * uSky); }`,
    });
    const trees = new THREE.Mesh(tg, tm); trees.renderOrder = -1; trees.frustumCulled = false; set.group.add(trees); ENV.push(trees);
    BG.push(trees);
  }
  // reeds and grass round where you stand, swaying (a sense of scale, and ground under your feet)
  {
    const R = rng(5), NB = 2600, P = [], A = [];
    for (let i = 0; i < NB; i++) {
      const r = 2.2 + Math.pow(R(), 0.7) * 30, a = R() * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = (0.35 + R() * 0.9) * (r > 10 ? 1.4 : 1), w = 0.012 + R() * 0.02, lean = (R() - 0.5) * 0.5, ry = R() * TAU;
      const cx = Math.cos(ry) * w, cz = Math.sin(ry) * w, ph = R() * TAU;
      P.push(x - cx, 0, z - cz, x + cx, 0, z + cz, x + lean * h * 0.3, h, z + lean * h * 0.2);
      A.push(0, ph, 0, ph, 1, ph);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(A), 2));
    const m = mat({
      uniforms: Object.assign({ uA: set.uA, uTime: K.U.uTime }, U), transparent: true, side: THREE.DoubleSide,
      vertexShader: `attribute vec2 aS; uniform float uTime; varying vec3 vW; varying float vH;
void main() { vec3 p = position; float s = aS.x * aS.x;
  p.x += s * (0.06 * sin(uTime * 1.3 + aS.y + p.z * 0.2) + 0.05); p.z += s * 0.03 * sin(uTime * 1.1 + aS.y * 1.7);
  vW = (modelMatrix * vec4(p, 1.0)).xyz; vH = aS.x; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: SKY + `uniform float uA, uSky; varying vec3 vW; varying float vH;
void main() { vec3 d = normalize(vW - cameraPosition);
  vec3 c = mix(vec3(0.03, 0.035, 0.025), vec3(0.16, 0.12, 0.08), vH) + hazeCol(d) * 0.18 * vH;
  c = mix(c, hazeCol(d), 1.0 - exp(-length(vW.xz - cameraPosition.xz) * 0.0035));
  gl_FragColor = vec4(c, uA * uSky); }`,
    });
    const reeds = new THREE.Mesh(g, m); reeds.frustumCulled = false; set.group.add(reeds); ENV.push(reeds);
    BG.push(reeds);
  }

  // ---------------------------------------------------------------- the birds: a live simulation
  const MAXN = 400, KN = 7;                        // most birds; neighbours each bird follows
  const P = new Float32Array(MAXN * 3), V = new Float32Array(MAXN * 3), ACC = new Float32Array(MAXN * 3);
  const AL = new Float32Array(MAXN), AL2 = new Float32Array(MAXN), BK = new Float32Array(MAXN), PH = new Float32Array(MAXN), GR = new Float32Array(MAXN);
  const NB = new Int32Array(MAXN * KN), NBC = new Uint8Array(MAXN);
  const R = rng(1903);
  let N = 200;
  // (a bird's own wingbeat and lean are drawn once, at the start, the same on every device: a bird that joins later
  // takes its index's, so a shared room's flocks can match bird by bird, see align)
  const spawn = (i, c, first) => {
    const a = R() * TAU, r = 3 + R() * 6, e = (R() - 0.5) * 4;
    P[i * 3] = c[0] + Math.cos(a) * r; P[i * 3 + 1] = Math.max(4, c[1] + e); P[i * 3 + 2] = c[2] + Math.sin(a) * r;
    V[i * 3] = -Math.sin(a) * 9; V[i * 3 + 1] = 0; V[i * 3 + 2] = Math.cos(a) * 9;
    AL[i] = 0; BK[i] = 0; if (first) { PH[i] = R() * TAU; GR[i] = R(); }
  };
  for (let i = 0; i < MAXN; i++) spawn(i, [0, 9, -14], true);
  // the viewer (head and hands, in this set's frame; the engine updates them) and up to four falcons at once (MAXF, the
  // owner's choice; born: the order they came in)
  const ME = { head: [0, 1.6, 0], hands: [], c: [0, 0] };
  const MAXF = 4;
  const FALS = Array.from({ length: MAXF }, () => ({ on: false, p: [0, 0, 0], v: [0, 0, 0], t: 0, pass: 0, aim: null, born: 0 }));
  let NEXT = 30, BORN = 0;   // now and then: the next in (s); falcons so far

  // where the flock likes to be: a roost point in front of the viewer (towards the sunset) that wanders slowly
  // left and right, in and out, up and down, and every 88 s comes in low and close for about ten seconds, so the
  // flock flies round the viewer (first at 95 s of flight, none before 70 s: the middle of the story's last chapter
  // in its recording, NARRATION_SYNC, as the flock warms up for 6 s); two more points near it pull parts of the flock
  // aside, so it stretches and folds
  const roost = (k, t, out) => {
    const th = -Math.PI / 2 + 1.1 * Math.sin(t * 0.037) + 0.7 * Math.sin(t * 0.059 - 0.3) + t * 0.012, sw = t < 70 ? 0 : Math.pow(Math.max(0, Math.sin(t * 0.071 + 1.109)), 10);
    const r = lerp(16 + 3 * Math.sin(t * 0.061), 2, sw), h = lerp(9 + 3 * Math.sin(t * 0.083 + 2), 5, sw);
    if (!k) SW = sw;
    out[0] = ME.c[0] + Math.cos(th) * r; out[1] = h; out[2] = ME.c[1] + Math.sin(th) * r;
    if (k) {   // the satellites: 3-9 m off the main point, turning round it
      const a = t * (0.23 + 0.07 * k) * (k === 1 ? 1 : -1) + k * 2.4, o = 6 + 3 * Math.sin(t * 0.05 * k + k);
      out[0] += Math.cos(a) * o; out[1] += Math.sin(a * 0.7 + k) * o * 0.4; out[2] += Math.sin(a) * o;
    }
    return out;
  };
  // and the flock's whim: a heading that turns now left, now right (slow waves of turning), climbing and diving a
  // little, which the whole flock leans towards; so it wheels and doubles back instead of circling
  const whim = t => {
    const a = -Math.PI / 2 - 2.9 * Math.cos(t * 0.31) - 1.13 * Math.cos(t * 0.53 + 2) + 0.9 * Math.sin(t * 0.13);
    return [Math.cos(a), 0.18 * Math.sin(t * 0.27) + 0.1 * Math.sin(t * 0.71 + 1), Math.sin(a)];
  };
  const RT = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  let SW = 0;   // how far into a swoop
  // in a shared room another device's flock may lead this one (follow): its flight time is taken (tOff, so the roost
  // and the whim are the same) and the flock as a whole is steered to where that one is
  let tOff = 0, FOL = null, HUSH = false;   // HUSH: new at a station, listening for a leader before sending falcons
  // and its birds bird by bird: how far these are from the leading flock's as of its last snapshot (EP, EV: what is
  // still to be taken up; ALN: some is), see pack and align
  const VQ = 0.15, TAUA = 0.25, CAPA = 12, EP = new Float32Array(MAXN * 3), EV = new Float32Array(MAXN * 3);
  let ALN = 0;
  const CEN = [0, 9, -14];   // the middle of the flock's main body (centre())

  // a grid of cells round the viewer for the neighbour search (birds beyond its edge share the edge cells)
  const CS = 1.1, GX = 72, GY = 34, GZ = 72, NC = GX * GY * GZ, cnt = new Int32Array(NC), start = new Int32Array(NC), mark = new Int32Array(NC), ids = new Int32Array(MAXN), key = new Float64Array(MAXN);
  let stamp = 0;
  const gx = x => clamp(Math.floor((x - ME.c[0]) / CS) + GX / 2, 0, GX - 1), gy = y => clamp(Math.floor(y / CS), 0, GY - 1), gz = z => clamp(Math.floor((z - ME.c[1]) / CS) + GZ / 2, 0, GZ - 1);
  const bd = new Float32Array(KN), bj = new Int32Array(KN);
  // the 27 cells round a bird, nearest first, so most far ones can be skipped once seven close birds are found
  const ORD = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) ORD.push([dx, dy, dz, Math.abs(dx) + Math.abs(dy) + Math.abs(dz)]);
  ORD.sort((a, b) => a[3] - b[3]);
  function neighbours() {
    // the birds sorted by cell; only the cells in use are written (marked with this step's stamp)
    stamp++;
    for (let i = 0; i < N; i++) key[i] = ((gx(P[i * 3]) * GY + gy(P[i * 3 + 1])) * GZ + gz(P[i * 3 + 2])) * 4096 + i;
    const ks = key.subarray(0, N); ks.sort();
    for (let q = 0; q < N; q++) { const h = Math.floor(ks[q] / 4096); ids[q] = ks[q] - h * 4096; if (mark[h] !== stamp) { mark[h] = stamp; start[h] = q; cnt[h] = 0; } cnt[h]++; }
    for (let i = 0; i < N; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], cx = gx(x), cy = gy(y), cz = gz(z);
      // where the bird sits in its cell (for the distance to the cells round it)
      const fx = x - (ME.c[0] + (cx - GX / 2) * CS), fy = y - cy * CS, fz = z - (ME.c[1] + (cz - GZ / 2) * CS);
      let nb = 0;
      for (let o = 0; o < 27; o++) {
        const dx = ORD[o][0], dy = ORD[o][1], dz = ORD[o][2], ix = cx + dx, iy = cy + dy, iz = cz + dz;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= GX || iy >= GY || iz >= GZ) continue;
        if (nb === KN) {
          const ex = dx < 0 ? fx : dx > 0 ? CS - fx : 0, ey = dy < 0 ? fy : dy > 0 ? CS - fy : 0, ez = dz < 0 ? fz : dz > 0 ? CS - fz : 0;
          if (Math.max(ex, 0) ** 2 + Math.max(ey, 0) ** 2 + Math.max(ez, 0) ** 2 >= bd[KN - 1]) continue;
        }
        const h = (ix * GY + iy) * GZ + iz;
        if (mark[h] !== stamp) continue;
        for (let q = start[h], e = start[h] + cnt[h]; q < e; q++) {
          const j = ids[q]; if (j === i) continue;
          const ex = P[j * 3] - x, ey = P[j * 3 + 1] - y, ez = P[j * 3 + 2] - z, d2 = ex * ex + ey * ey + ez * ez;
          if (nb === KN && d2 >= bd[KN - 1]) continue;
          let k = nb < KN ? nb++ : KN - 1;
          while (k > 0 && bd[k - 1] > d2) { bd[k] = bd[k - 1]; bj[k] = bj[k - 1]; k--; }
          bd[k] = d2; bj[k] = j;
        }
      }
      NBC[i] = nb; for (let k = 0; k < nb; k++) NB[i * KN + k] = bj[k];
    }
  }
  // one step of the flock
  const V0 = 8.5, KR = 0.16, KH = 0.6, EDGE = 24;   // cruising speed; the pulls of the roost and the whim; how far the flock may roam
  function step(dt, t, S) {
    neighbours();
    for (let k = 0; k < 3; k++) roost(k, t, RT[k]);
    const hx = ME.head[0], hy = ME.head[1], hz = ME.head[2];
    let gcx = 0, gcy = 0, gcz = 0, gvx = 0, gvy = 0, gvz = 0;
    for (let i = 0; i < N; i++) { gcx += P[i * 3]; gcy += P[i * 3 + 1]; gcz += P[i * 3 + 2]; gvx += V[i * 3]; gvy += V[i * 3 + 1]; gvz += V[i * 3 + 2]; }
    gcx /= N; gcy /= N; gcz /= N; gvx /= N; gvy /= N; gvz /= N;
    // following: where the leading flock is now (sent with its velocity); far off (just joined) the flock moves
    // there at once, else every bird gets the same pull (a spring on the middle, damped by the velocity)
    let lx = 0, ly = 0, lz = 0;
    if (FOL) {
      const e = tSim - SIM - FOL.t0, ex = FOL.m[0] + FOL.v[0] * e - gcx, ey = FOL.m[1] + FOL.v[1] * e - gcy, ez = FOL.m[2] + FOL.v[2] * e - gcz;
      if (Math.hypot(ex, ey, ez) > 12) {
        for (let i = 0; i < MAXN; i++) { P[i * 3] += ex; P[i * 3 + 1] += ey; P[i * 3 + 2] += ez; V[i * 3] += FOL.v[0] - gvx; V[i * 3 + 1] += FOL.v[1] - gvy; V[i * 3 + 2] += FOL.v[2] - gvz; }
        gcx += ex; gcy += ey; gcz += ez; CEN[0] += ex; CEN[1] += ey; CEN[2] += ez; ALN = 0;   // (a snapshot's differences from before the move are stale)
      } else {
        lx = ex * 0.5 + (FOL.v[0] - gvx) * 0.8; ly = ey * 0.5 + (FOL.v[1] - gvy) * 0.8; lz = ez * 0.5 + (FOL.v[2] - gvz) * 0.8;
        const ll = Math.hypot(lx, ly, lz); if (ll > 10) { lx *= 10 / ll; ly *= 10 / ll; lz *= 10 / ll; }
      }
    }
    // the pull to the roost acts on the flock as a whole (on its middle), so the flock moves as one body
    const rpx = RT[0][0] - gcx, rpy = RT[0][1] - gcy, rpz = RT[0][2] - gcz, rpl = Math.hypot(rpx, rpy, rpz) + 1e-3, rpf = KR * (1 + 3 * SW) * Math.min(rpl, 30) / rpl, kh = KH * (1 - 0.8 * SW);   // in a swoop the roost wins
    const H = whim(t), hvx = H[0] * V0, hvy = H[1] * V0, hvz = H[2] * V0;
    for (let i = 0; i < N; i++) {
      const i3 = i * 3, x = P[i3], y = P[i3 + 1], z = P[i3 + 2], vx = V[i3], vy = V[i3 + 1], vz = V[i3 + 2];
      let ax = 0, ay = 0, az = 0;
      // the seven nearest: match their heading, keep a little apart, stay with them
      const nb = NBC[i];
      if (nb) {
        let mvx = 0, mvy = 0, mvz = 0, mx = 0, my = 0, mz = 0, amax = 0;
        for (let k = 0; k < nb; k++) {
          const j = NB[i * KN + k], j3 = j * 3, ex = x - P[j3], ey = y - P[j3 + 1], ez = z - P[j3 + 2], d2 = ex * ex + ey * ey + ez * ez + 1e-4;
          mvx += V[j3]; mvy += V[j3 + 1]; mvz += V[j3 + 2]; mx += P[j3]; my += P[j3 + 1]; mz += P[j3 + 2];
          if (d2 < 1.8) { const f = 2.6 * (1.8 - d2) / d2; ax += ex * f; ay += ey * f; az += ez * f; }
          if (AL[j] > amax) amax = AL[j];
        }
        const ia = 1 / nb, al = 1 + 2 * AL[i];
        ax += (mvx * ia - vx) * 2.2 * al; ay += (mvy * ia - vy) * 2.2 * al; az += (mvz * ia - vz) * 2.2 * al;
        ax += (mx * ia - x) * 1.0; ay += (my * ia - y) * 1.0; az += (mz * ia - z) * 1.0;
        // alarm passes from neighbour to neighbour, a little weaker each time, at the pace of a turn
        const tgt = Math.max(AL[i] * Math.exp(-dt * 0.9), amax * 0.93);
        AL2[i] = AL[i] + (tgt - AL[i]) * Math.min(1, dt * 14);
      } else AL2[i] = AL[i] * Math.exp(-dt * 0.9);
      // the roost and the whim; and a few birds lean towards a satellite instead (the lean changing slowly)
      const w = (GR[i] + t * 0.013) % 1, k = w < 0.8 ? 0 : w < 0.9 ? 1 : 2, rk = RT[k];
      ax += rpx * rpf + (rk[0] - RT[0][0]) * 0.3 + (hvx - vx) * kh; ay += rpy * rpf + (rk[1] - RT[0][1]) * 0.3 + (hvy - vy) * kh; az += rpz * rpf + (rk[2] - RT[0][2]) * 0.3 + (hvz - vz) * kh;
      // and the flock as a whole holds together (and goes where the leading one is)
      ax += (gcx - x) * 0.28 + lx; ay += (gcy - y) * 0.28 + ly; az += (gcz - z) * 0.28 + lz;
      // keep round the viewer: not too far, not too close, not too low
      const ox = x - ME.c[0], oz = z - ME.c[1], od = Math.hypot(ox, oz) + 1e-3;
      if (od > EDGE) { const f = (od - EDGE) * 1.2 / od; ax -= ox * f; az -= oz * f; }
      if (y < 3.5) ay += (3.5 - y) * 6; if (y > 34) ay -= (y - 34) * 2;
      // the viewer's head and hands: give them a wide berth
      const qx = x - hx, qy = y - hy, qz = z - hz, qd = Math.hypot(qx, qy, qz) + 1e-3;
      if (qd < 2.6) { const f = 40 * (2.6 - qd) / (2.6 * qd); ax += qx * f; ay += qy * f + (2.6 - qd) * 5; az += qz * f; }
      for (const hd of ME.hands) { const ux = x - hd[0], uy = y - hd[1], uz = z - hd[2], ud = Math.hypot(ux, uy, uz) + 1e-3; if (ud < 2.2) { const f = 30 * (2.2 - ud) / (2.2 * ud); ax += ux * f; ay += uy * f; az += uz * f; } }
      // the falcons: those they near flee (from each one within reach), and raise the alarm
      for (let k = 0; k < MAXF; k++) {
        const F = FALS[k]; if (!F.on) continue;
        const fx = x - F.p[0], fy = y - F.p[1], fz = z - F.p[2], fd = Math.hypot(fx, fy, fz) + 1e-3;
        if (fd < 8) { const f = 40 * (8 - fd) / (8 * fd); ax += fx * f; ay += fy * f; az += fz * f; AL2[i] = Math.max(AL2[i], 1 - fd / 8 * 0.5); }
      }
      // speed: back towards cruising, faster when alarmed
      const sp = Math.hypot(vx, vy, vz) + 1e-3, want = V0 * (1 + 0.35 * AL[i]);
      ax += vx / sp * (want - sp) * 1.5; ay += vy / sp * (want - sp) * 1.5 - vy * 0.6; az += vz / sp * (want - sp) * 1.5;
      ACC[i3] = ax; ACC[i3 + 1] = ay; ACC[i3 + 2] = az;
    }
    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      let ax = ACC[i3], ay = ACC[i3 + 1], az = ACC[i3 + 2];
      const al = Math.hypot(ax, ay, az), lim = 60 + 80 * AL2[i];
      if (al > lim) { ax *= lim / al; ay *= lim / al; az *= lim / al; }
      const vx = V[i3] + ax * dt, vy = V[i3 + 1] + ay * dt, vz = V[i3 + 2] + az * dt, sp = Math.hypot(vx, vy, vz), s = sp > 16 ? 16 / sp : sp < 5 ? 5 / sp : 1;
      // bank into turns (the sideways part of the acceleration), and roll hard when alarmed
      const fx = vx / sp, fz = vz / sp, side = (ax * -fz + az * fx) / 9.8;
      const roll = clamp(-side * 0.7, -1.2, 1.2) + AL2[i] * 0.95;   // alarmed birds all roll the same way: a dark band
      BK[i] += (roll - BK[i]) * Math.min(1, dt * 6);
      V[i3] = vx * s; V[i3 + 1] = vy * s; V[i3 + 2] = vz * s;
      P[i3] += V[i3] * dt; P[i3 + 1] += V[i3 + 1] * dt; P[i3 + 2] += V[i3 + 2] * dt;
      AL[i] = AL2[i];
    }
    centre();
    // each falcon: in fast from afar, one stoop straight through the thick of the flock, then up and away
    for (const F of FALS) {
      if (!F.on) continue;
      F.t += dt;
      let tx, ty, tz;
      const hunting = !F.pass && F.t < 6, through = F.pass && F.t < F.pass + 1.2;
      if (hunting) {   // home on the flock's main body (or where it was sent)
        tx = CEN[0]; ty = CEN[1]; tz = CEN[2];
        if (F.aim && F.t < 1.5) { tx = F.aim[0]; ty = F.aim[1]; tz = F.aim[2]; }
        if (Math.hypot(CEN[0] - F.p[0], CEN[1] - F.p[1], CEN[2] - F.p[2]) < 4) F.pass = F.t;
      } else if (through) { tx = F.p[0] + F.v[0]; ty = Math.max(F.p[1] + F.v[1], 6); tz = F.p[2] + F.v[2]; }
      else { tx = F.p[0] + F.v[0] * 3; ty = F.p[1] + 30; tz = F.p[2] + F.v[2] * 3; }
      const dx = tx - F.p[0], dy = ty - F.p[1], dz = tz - F.p[2], dl = Math.hypot(dx, dy, dz) + 1e-3, sp = hunting || through ? 26 : 18;
      for (let c = 0; c < 3; c++) { F.v[c] += ([dx, dy, dz][c] / dl * sp - F.v[c]) * Math.min(1, dt * 2.2); F.p[c] += F.v[c] * dt; }
      if (F.p[1] < 2) { F.p[1] = 2; F.v[1] = Math.max(F.v[1], 0); }   // never into the ground
      if (F.t > 10) { F.on = false; F.aim = null; }
    }
  }
  const count = () => FALS.reduce((n, F) => n + (F.on ? 1 : 0), 0);
  const newest = () => FALS.reduce((o, F) => (F.on && (!o || F.born > o.born) ? F : o), null);
  // a falcon from afar (aim: where it was sent, or null: the flock); none while four are in the air (false)
  function launch(aim) {
    if (count() >= MAXF) return false;
    const a = R() * TAU, from = aim ? Math.atan2(aim[2] - ME.c[1], aim[0] - ME.c[0]) + Math.PI * (0.7 + R() * 0.6) : a;
    const F = startFalcon({ p: [ME.c[0] + Math.cos(from) * 70, 30 + R() * 15, ME.c[1] + Math.sin(from) * 70], v: [-Math.cos(from) * 20, -4, -Math.sin(from) * 20], aim: aim || null });
    if (set.onLaunch) set.onLaunch({ p: F.p.slice(), v: F.v.slice(), aim: F.aim });   // in a shared room: the others' falcon too
    return true;
  }
  // a falcon from where it starts (p, v) and where it was sent (aim, or null: the flock): launched here, or by another
  // device in a shared room (then exactly the same falcon); beside any others, none while four are in the air (null),
  // except one from another device (far): it takes the place of the oldest, so devices that each launched a fourth at
  // once, or one still flying a falcon that has gone elsewhere, end with the same four (the newest)
  function startFalcon(f, far) {
    let F = FALS.find(x => !x.on);
    if (!F && far) F = FALS.reduce((o, x) => (!o || x.born < o.born ? x : o), null);
    if (!F) return null;
    F.p = f.p.slice(); F.v = f.v.slice(); F.on = true; F.t = 0; F.pass = 0; F.aim = f.aim ? f.aim.slice() : null; F.born = ++BORN;
    return F;
  }

  // drawing: one instanced batch of birds; a body and two pointed wings that flap and glide, banking with the bird
  function birdGeo(span, len) {
    // x right, y up, z forward; aW: 0 body, else the wing (sign the side, size how far out)
    const w = span / 2, L = len;
    const V3 = [
      [0, 0, 0.55 * L, 0], [0.07 * L, 0, 0.05 * L, 0], [-0.07 * L, 0, 0.05 * L, 0], [0, 0.06 * L, 0.1 * L, 0], [0, -0.05 * L, 0.05 * L, 0], [0, 0, -0.35 * L, 0],   // body
      [-0.13 * L, 0.0, -0.5 * L, 0], [0.13 * L, 0.0, -0.5 * L, 0],                                                                                         // a short, square tail
      [0.05 * L, 0, 0.24 * L, 0.25], [0.05 * L, 0, -0.2 * L, 0.25], [w * 0.5, 0, 0.1 * L, 0.6], [w, 0, -0.28 * L, 1],                                // right wing: broad, triangular
      [-0.05 * L, 0, 0.24 * L, -0.25], [-0.05 * L, 0, -0.2 * L, -0.25], [-w * 0.5, 0, 0.1 * L, -0.6], [-w, 0, -0.28 * L, -1],                         // left wing
    ];
    const T = [0, 1, 3, 0, 3, 2, 0, 4, 1, 0, 2, 4, 1, 5, 3, 3, 5, 2, 1, 4, 5, 2, 5, 4, 5, 6, 7,
      8, 9, 10, 9, 11, 10, 12, 14, 13, 13, 14, 15];
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V3.flatMap(v => v.slice(0, 3))), 3));
    g.setAttribute('aW', new THREE.BufferAttribute(new Float32Array(V3.map(v => v[3])), 1));
    g.setIndex(T);
    return g;
  }
  const birdMat = (flapHz, sheen) => mat({
    uniforms: Object.assign({ uA: set.uA, uTime: K.U.uTime }, U), transparent: true, side: THREE.DoubleSide,
    vertexShader: `attribute float aW; attribute vec3 iP, iV; attribute vec3 iB;
uniform float uTime, uLag; varying vec3 vW; varying float vSh, vRim;
void main() {
  vec3 f = normalize(iV + vec3(0.0, 1e-4, 0.0));
  vec3 r = normalize(cross(f, vec3(0.0, 1.0, 0.0)) + vec3(1e-5, 0.0, 0.0)), u = cross(r, f);
  float b = iB.x; vec3 r2 = r * cos(b) + u * sin(b), u2 = cross(r2, f);
  // flap and glide: fast beats, now and then a glide with the wings held out; faster when alarmed
  float glide = smoothstep(0.25, 0.75, sin(uTime * 0.9 + iB.z * 3.1));
  float ph = uTime * ${flapHz.toFixed(2)} * (1.0 + 0.5 * iB.y) + iB.z;
  float flap = sin(ph) * (1.0 - 0.85 * glide) - 0.12 * glide;
  vec3 p = position; float s = abs(aW);
  p.y += flap * 0.5 * s * abs(p.x) / max(s, 1e-3) * step(0.01, s);
  p.x *= 1.0 - 0.18 * flap * flap * step(0.5, s);
  vec3 w = iP + iV * uLag + r2 * p.x + u2 * p.y + f * p.z;
  vW = (modelMatrix * vec4(w, 1.0)).xyz;
  vec3 toE = normalize(cameraPosition - vW);
  vSh = abs(dot(u2, toE));          // how much of its wing area faces you (banking shows the dark side)
  vRim = 1.0 - vSh;
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
}`,
    fragmentShader: SKY + `uniform float uA; varying vec3 vW; varying float vSh, vRim;
void main() {
  vec3 d = normalize(vW - cameraPosition); float dist = length(vW - cameraPosition);
  vec3 c = mix(vec3(0.045, 0.04, 0.05), vec3(0.015, 0.012, 0.02), vSh);
  c += ${sheen} * vRim * 0.35 + skyCol(reflect(d, vec3(0.0, 1.0, 0.0))) * 0.05;
  c = mix(c, skyCol(d) * 0.9, 1.0 - exp(-dist * 0.004));   // further birds pale into the sky
  gl_FragColor = vec4(c, uA);
}`,
  });
  const bg = birdGeo(0.4, 0.22), iB = new Float32Array(MAXN * 3);
  const aP = new THREE.InstancedBufferAttribute(P, 3), aV = new THREE.InstancedBufferAttribute(V, 3), aB = new THREE.InstancedBufferAttribute(iB, 3);
  for (const a of [aP, aV, aB]) a.setUsage(THREE.DynamicDrawUsage);
  bg.setAttribute('iP', aP); bg.setAttribute('iV', aV); bg.setAttribute('iB', aB);
  const birds = new THREE.Mesh(bg, birdMat(7.5, 'vec3(0.16, 0.12, 0.22)'));
  birds.frustumCulled = false; birds.renderOrder = 2; set.group.add(birds);
  // the falcons: larger birds, longer pointed wings, slower deeper beats (one batch of up to four)
  const fg = birdGeo(1.0, 0.42), fP = new THREE.InstancedBufferAttribute(new Float32Array(MAXF * 3), 3), fV = new THREE.InstancedBufferAttribute(new Float32Array(MAXF * 3), 3), fB = new THREE.InstancedBufferAttribute(new Float32Array(MAXF * 3), 3);
  fg.setAttribute('iP', fP); fg.setAttribute('iV', fV); fg.setAttribute('iB', fB); fg.instanceCount = 0;
  for (const a of [fP, fV, fB]) a.setUsage(THREE.DynamicDrawUsage);
  const falcon = new THREE.Mesh(fg, birdMat(4.2, 'vec3(0.2, 0.17, 0.14)'));
  falcon.frustumCulled = false; falcon.renderOrder = 2; set.group.add(falcon);
  // the network: each bird to the seven it follows
  const lg = K.linesGeo(MAXN * KN), lm = K.lines(set, { additive: true }), net = new THREE.LineSegments(lg, lm);
  net.frustumCulled = false; net.renderOrder = 3; set.group.add(net);
  for (let i = 0; i < MAXN * KN * 2; i++) lg.attributes.aCol.array.set([0.35, 0.85, 1.0], i * 3);

  function draw(S) {
    for (let i = 0; i < N; i++) { iB[i * 3] = BK[i]; iB[i * 3 + 1] = AL[i]; iB[i * 3 + 2] = PH[i]; }
    bg.instanceCount = N;
    aP.needsUpdate = aV.needsUpdate = aB.needsUpdate = true;
    let nf = 0;
    for (const F of FALS) if (F.on) { fP.array.set(F.p, nf * 3); fV.array.set(F.v, nf * 3); fB.array.set([0, 0, 1.3 + F.born * 2.1], nf * 3); nf++; }
    falcon.visible = nf > 0; fg.instanceCount = nf;
    if (nf) fP.needsUpdate = fV.needsUpdate = fB.needsUpdate = true;
    const la = clamp(S.flock_links, 0, 1);
    net.visible = la > 0.01;
    if (net.visible) {
      const pa = lg.attributes.position.array, aa = lg.attributes.aA.array, hx = ME.head[0], hy = ME.head[1], hz = ME.head[2];
      let n = 0;
      for (let i = 0; i < N; i++) {
        const i3 = i * 3, dd = Math.hypot(P[i3] - hx, P[i3 + 1] - hy, P[i3 + 2] - hz), a = la * 0.55 * clamp(1.4 - dd / 40, 0.15, 1);
        for (let k = 0; k < NBC[i]; k++) {
          const j3 = NB[i * KN + k] * 3;
          pa[n * 6] = P[i3]; pa[n * 6 + 1] = P[i3 + 1]; pa[n * 6 + 2] = P[i3 + 2];
          pa[n * 6 + 3] = P[j3]; pa[n * 6 + 4] = P[j3 + 1]; pa[n * 6 + 5] = P[j3 + 2];
          aa[n * 2] = aa[n * 2 + 1] = a; n++;
        }
      }
      lg.setDrawRange(0, n * 2);
      lg.attributes.position.needsUpdate = true; lg.attributes.aA.needsUpdate = true;
    }
  }

  // ---------------------------------------------------------------- params, update, exports
  // the middle of the flock's main body: a few steps of mean shift (the birds within 9 m, from where the body was
  // last), so a flock split by the falcon is not looked for in the empty sky between its parts
  function middle() { let x = 0, y = 0, z = 0; for (let i = 0; i < N; i++) { x += P[i * 3]; y += P[i * 3 + 1]; z += P[i * 3 + 2]; } return [x / N, y / N, z / N]; }
  function centre() {
    let c = CEN;
    for (let it = 0; it < 2; it++) {
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (let i = 0; i < N; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
        if ((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 < 81) { sx += x; sy += y; sz += z; n++; }
      }
      c = n < N * 0.15 ? middle() : [sx / n, sy / n, sz / n];   // lost: start again from the middle of all
    }
    CEN[0] = c[0]; CEN[1] = c[1]; CEN[2] = c[2];
  }
  const params = { flock_a: 1, flock_birds: 200, flock_links: 0, flock_sky: 1, flock_falcon: 1, flock_hunt: 0 };
  let tLast = null, hunts = 0, tSim = 0, acc = 0;
  const SIM = 1 / 30;   // the flock moves in steps of a thirtieth of a second; between them the birds glide on (uLag)
  // fully in, these are drawn opaque (no blending, depth written): the land and trees first, the sky last at the far
  // plane, so it shades only what they leave open; fading, they blend as before
  let bgOp = null;
  function bgOpaque(on) {
    if (on === bgOp) return;
    bgOp = on;
    for (const o of BG) { o.material.transparent = !on; o.material.depthWrite = on; }
    BG[0].renderOrder = on ? 50 : -2;
  }
  function update(S, t, dt) {
    const sky = U.uSky.value = clamp(S.flock_sky, 0, 1);
    for (const m of ENV) m.visible = sky > 0.003;
    bgOpaque(sky * set.uA.value > 0.999);
    // without the sky (passthrough) the flock flies in your room, at a third of life size
    set.group.scale.setScalar(sky > 0.5 ? 1 : 0.3);
    // more or fewer birds: new ones join beside a bird already flying
    const want = clamp(Math.round(S.flock_birds), 50, MAXN);
    if (want > N) for (let i = N; i < want; i++) { const j = Math.floor(R() * N) * 3; spawn(i, [P[j], P[j + 1], P[j + 2]]); }
    N = want;
    // the story (or a button) sends a falcon each time flock_hunt passes a whole number (none while four are in the air)
    const h = Math.floor(S.flock_hunt + 1e-6);
    if (h > hunts && !FOL && !HUSH) launch(null);   // following: the leading device sends its falcons
    hunts = h;
    let d = dt === undefined ? (tLast === null ? 0 : t - tLast) : dt;
    tLast = t;
    d = clamp(d, 0, 0.1);
    // now and then a falcon comes on its own (while no other is in the air)
    if (S.flock_falcon > 0.5 && !count() && !FOL && !HUSH) { NEXT -= d; if (NEXT < 0) { launch(null); NEXT = 40 + R() * 40; } }
    const aligned = ALN && d > 0;
    if (aligned) aligning(d);   // (frame by frame, so the birds glide into step between the flock's steps)
    acc = Math.min(acc + d, 0.2);
    let stepped = false;
    while (acc >= SIM) { acc -= SIM; tSim += SIM; step(SIM, tSim + tOff, S); stepped = true; }
    if (stepped) draw(S); else if (aligned) aP.needsUpdate = aV.needsUpdate = true;
    U.uLag.value = acc;
  }
  // warm up, so the flock is already in the air when the scene first shows; then move it to its roost, in front
  for (let k = 0; k < 180; k++) { tSim += SIM; step(SIM, tSim, params); }
  {
    const c = middle();
    roost(0, tSim, RT[0]);
    for (let i = 0; i < MAXN; i++) { P[i * 3] += RT[0][0] - c[0]; P[i * 3 + 1] += RT[0][1] - c[1]; P[i * 3 + 2] += RT[0][2] - c[2]; }
    CEN[0] = RT[0][0]; CEN[1] = RT[0][1]; CEN[2] = RT[0][2]; centre();
  }
  draw(params);

  const anchors = { flock: () => [CEN[0], CEN[1] + 3, CEN[2]],   // 3 m above the body: where the camera aims
    falcon: () => { const F = newest(); return F ? [F.p[0], F.p[1] + 1.5, F.p[2]] : [0, -100, 0]; } };   // (the newest)
  const labels = [
    { text: ['Falcon', ''], at: 'falcon', cls: 'amb', alpha: () => { const F = newest(); return F && F.t < 6 ? 1 : 0; } },
  ];
  // views: [az, el, dist, tx, ty, tz]. Among them: standing in the field, looking a little up (the target is just in
  // front of your eyes, so the camera stands where you do); from afar: the whole flock round the spot you stood on
  const cam = {
    default: [0, -26, 0.25, 0, 1.6, 0],
    up: [30, -48, 0.25, 0, 1.6, 0],
    afar: [20, 6, 17, 0, 9, -4],
  };
  const controls = [
    { key: 'view', label: 'View', options: [['default', 'Follow the flock'], ['free', 'Look around'], ['afar', 'From afar']] },
    { key: 'birds', label: 'Birds', options: [['200', '200'], ['100', '100'], ['400', '400']] },
    { key: 'links', label: 'Network', options: [['off', 'Off'], ['on', 'Who follows whom']] },
    { key: 'falcon', label: 'Falcon', options: [['some', 'Now and then'], ['off', 'Off']] },
  ];
  function explore(c) {
    return { flock_birds: +c.birds || 200, flock_links: c.links === 'on' ? 1 : 0, flock_falcon: c.falcon === 'off' ? 0 : 1 };
  }
  // the engine tells the flock where you are (head and hands, in this set's frame), and sends a falcon where you point.
  // spot: at a station in a shared room the flock roosts round the station's spot (this frame's origin), the same
  // for everyone there, not round each viewer
  function see(head, hands, spot) {
    ME.head = head; ME.hands = hands || [];
    const cx = spot ? 0 : head[0], cz = spot ? 0 : head[2];
    ME.c[0] += (cx - ME.c[0]) * 0.02; ME.c[1] += (cz - ME.c[1]) * 0.02;
  }
  // shared rooms: this flock's flight (its time, middle and velocity), and another's to follow ({ t, m, v } as of
  // now, or null: this one leads; dt: the real time since the last call); hush: no falcons of its own for now
  // (both as drawn now: the flight's time, middle and velocity; another's as of the moment this flock is drawn at now,
  // which the steps that follow carry on)
  function flight() {
    const m = middle(); let x = 0, y = 0, z = 0;
    for (let i = 0; i < N; i++) { x += V[i * 3]; y += V[i * 3 + 1]; z += V[i * 3 + 2]; }
    const v = [x / N, y / N, z / N];
    return { t: tSim + tOff + acc, m: m.map((c, k) => c + v[k] * acc), v };
  }
  function follow(o, dt) {
    FOL = o ? { m: o.m, v: o.v, t0: tSim + acc } : null;
    if (!o) return;
    // another leader's time at once; a small drift eased away in real time (a slow device's steps fall behind)
    const d = o.t - (tSim + tOff + acc);
    tOff += Math.abs(d) > 2 ? d : d * (1 - Math.exp(-(dt || 0) / 0.8));
  }
  function hush(on) { HUSH = !!on; }
  // a falcon towards where you point (dir, from your head), or from anywhere; false while four are in the air
  function scatter(dir) {
    return launch(dir ? [ME.head[0] + dir[0] * 20, Math.max(6, ME.head[1] + dir[1] * 20), ME.head[2] + dir[2] * 20] : null);
  }
  // shared rooms: every bird as the leading device has it, a few times a second (pack: positions as drawn now, in cm
  // from the flock's middle, as 16-bit numbers; velocities in steps of VQ m/s, as 8-bit ones; 9 bytes a bird, in
  // base64), and on a follower each bird eased towards its counterpart (align, with the snapshot's age in s: only with
  // as many birds). The difference when it comes (the leader's birds carried on by their velocity for that age) is
  // taken up frame by frame (time constant TAUA, at most CAPA m/s, so no bird jumps), on top of the flock's own flight,
  // which is the same on both: so the two stay in step between snapshots. Far apart (most birds more than 2 m off, as
  // on joining) the birds are first paired afresh, each of the leader's with the nearest of ours not yet taken (ours
  // are only renumbered: nothing moves), so no bird crosses the flock to find its counterpart
  function pack() {
    const m = middle().map(x => Math.round(x * 100) / 100), b = new Uint8Array(N * 9), dv = new DataView(b.buffer);
    for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) {
      const q = i * 3 + c;
      dv.setInt16(i * 9 + c * 2, clamp(Math.round((P[q] + V[q] * acc - m[c]) * 100), -32767, 32767), true);
      dv.setInt8(i * 9 + 6 + c, clamp(Math.round(V[q] / VQ), -127, 127));
    }
    let s = ''; for (let k = 0; k < b.length; k += 4096) s += String.fromCharCode.apply(null, b.subarray(k, k + 4096));
    return { n: N, m, vq: VQ, d: btoa(s) };
  }
  function align(o, age) {
    if (!o || o.n !== N || typeof o.d !== 'string' || !Array.isArray(o.m) || o.m.length !== 3 || !o.m.every(x => Number.isFinite(x) && Math.abs(x) < 1e4) || !(o.vq > 0 && o.vq < 1)) return false;   // (from another device: never a value that overflows)
    let s; try { s = atob(o.d); } catch (e) { return false; }
    if (s.length !== N * 9) return false;
    const b = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) b[k] = s.charCodeAt(k);
    const dv = new DataView(b.buffer), e = clamp(age || 0, -0.5, 1), TP = new Float32Array(N * 3), TV = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) {
      const q = i * 3 + c, v = dv.getInt8(i * 9 + 6 + c) * o.vq;
      TP[q] = o.m[c] + dv.getInt16(i * 9 + c * 2, true) / 100 + v * e; TV[q] = v;
    }
    if (!TP.every(Number.isFinite)) return false;
    const off = () => { const d = []; for (let i = 0; i < N; i++) d.push(Math.hypot(TP[i * 3] - P[i * 3] - V[i * 3] * acc, TP[i * 3 + 1] - P[i * 3 + 1] - V[i * 3 + 1] * acc, TP[i * 3 + 2] - P[i * 3 + 2] - V[i * 3 + 2] * acc)); return d.sort((x, y) => x - y)[N >> 1]; };
    if (off() > 2) repair(TP);
    for (let q = 0; q < N * 3; q++) { EP[q] = TP[q] - (P[q] + V[q] * acc); EV[q] = TV[q] - V[q]; }
    ALN = 1;
    return true;
  }
  // each of the leader's birds (TP) paired with the nearest of ours not yet taken, ours renumbered to match
  function repair(TP) {
    const taken = new Uint8Array(N), to = new Int32Array(N), cp = (a, n) => a.slice(0, n);
    for (let i = 0; i < N; i++) {
      let best = -1, bd = Infinity;
      for (let j = 0; j < N; j++) {
        if (taken[j]) continue;
        const d = (P[j * 3] - TP[i * 3]) ** 2 + (P[j * 3 + 1] - TP[i * 3 + 1]) ** 2 + (P[j * 3 + 2] - TP[i * 3 + 2]) ** 2;
        if (d < bd) { bd = d; best = j; }
      }
      if (best < 0) best = taken.indexOf(0);   // (no distance to compare: the first not yet taken)
      taken[best] = 1; to[i] = best;
    }
    const p = cp(P, N * 3), v = cp(V, N * 3), al = cp(AL, N), bk = cp(BK, N);
    for (let i = 0; i < N; i++) {
      const j = to[i];
      for (let c = 0; c < 3; c++) { P[i * 3 + c] = p[j * 3 + c]; V[i * 3 + c] = v[j * 3 + c]; }
      AL[i] = al[j]; BK[i] = bk[j];
    }
  }
  // what is left of the differences taken up, a frame's worth (d: its time, s)
  function aligning(d) {
    const f = 1 - Math.exp(-d / TAUA), cap = CAPA * d;
    let left = 0;
    for (let i = 0; i < N; i++) {
      const q = i * 3;
      let dx = EP[q] * f, dy = EP[q + 1] * f, dz = EP[q + 2] * f;
      const l = Math.hypot(dx, dy, dz); if (l > cap) { dx *= cap / l; dy *= cap / l; dz *= cap / l; }
      P[q] += dx; P[q + 1] += dy; P[q + 2] += dz; EP[q] -= dx; EP[q + 1] -= dy; EP[q + 2] -= dz;
      for (let c = 0; c < 3; c++) { const w = EV[q + c] * f; V[q + c] += w; EV[q + c] -= w; }
      left = Math.max(left, Math.abs(EP[q]) + Math.abs(EP[q + 1]) + Math.abs(EP[q + 2]));
    }
    if (left < 0.005) ALN = 0;
  }
  return Object.assign(set, { params, update, anchors, labels, cam, controls, explore, see, scatter, falcon: startFalcon, flight, follow, hush, pack, align,
    // how many falcons are in the air (at most MAXF), and how many came so far
    birds: () => N, falconOn: () => count() > 0, falcons: count, most: MAXF, full: () => count() >= MAXF, arrivals: () => BORN, following: () => !!FOL,
    // (falcon: the newest, else the first place; falcons: all four places)
    state: () => ({ P, V, AL, N, NB, NBC, me: ME, falcon: newest() || FALS[0], falcons: FALS, lag: acc }) });   // (lag: how far past its last step it is drawn, s)
};

//#from e2_scene
//#use head GL
// the sets, in the order they appear in the story
const SET_ORDER = ['flock'];
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 2000);   // standing among the birds: a wide view, out to the sky
  Object.assign(GL, { renderer, scene, camera, canvas });
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  // lit sets (the computer, the complex, buildings ...) share one sky light and a light from over your shoulder
  scene.add(new THREE.HemisphereLight(0xdde8ff, 0x1a2233, 0.85));
  GL.sun = new THREE.DirectionalLight(0xffffff, 0.85);
  scene.add(GL.sun); scene.add(GL.sun.target);
  // stars
  const sr = K.rng(9), sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) {
    const z = sr() * 2 - 1, t = sr() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(sr(), 3);
    sp.set([150 * r * Math.cos(t), 150 * z, 150 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
  scene.add(GL.stars); GL.stars.visible = false;   // the flock has its own sky
  // the sets themselves: each built on its own, a step of the load (buildSet, LOAD)
  GL.sets = {};
}
//#use FRAME frameOf buildSet sceneJoin updateSets _vd viewDir
function applyCamera(v) {
  viewDir(v, _vd); _vt.set(v[3], v[4], v[5]);
  GL.camera.position.copy(_vt).addScaledVector(_vd, v[2] * (GL.fit || 1));
  GL.camera.position.y = Math.max(GL.camera.position.y, 0.4);   // never under the ground
  GL.camera.up.set(0, 1, 0); GL.camera.lookAt(_vt);
}
// a small screen held sideways keeps the framing this story had before the strip above the panel was fitted (resize)
const STRIP_FIT = 0;
//#use resize LV updateLight
// ----------------------------------------------------------- the flock --
// The flock is all round you. On a screen the camera, standing where you stand, turns to keep it in view as you
// would turn your head: it lets the flock wander a little first, and eases into and out of each turn, at up to
// 50 degrees a second. From afar it keeps the flock in the middle; flying out
// to a far view or back it keeps the flock framed and comes round to the view's own side at up to 60 degrees a
// second. keep: return the followed view as it is now (when you take over the camera).
const FOL = { az: null, el: -20, wa: 0, we: 0, tx: 0, ty: 8, tz: -10, vz: null, ve: 0 };
//#use lazy track
function followView(v, dt, keep) {
  dt = keep ? 0 : dt || 0;
  const c = GL.sets.flock.anchors.flock(), k = 1 - Math.exp(-dt * 1.2);
  const dx = c[0] - v[3], dy = c[1] - 3 - v[4], dz = c[2] - v[5], h = Math.hypot(dx, dz) + 1e-6;
  // the camera looks along -dir(az, el): it faces the flock at az = atan2(-dx, -dz), el = -atan(dy / h)
  let az = Math.atan2(-dx, -dz) / D2R;
  const el = clamp(-Math.atan2(dy, h) / D2R, -70, 8);
  if (FOL.az === null) { FOL.az = az; FOL.el = el; FOL.wa = FOL.we = 0; FOL.tx = c[0]; FOL.ty = c[1] - 3; FOL.tz = c[2]; }
  az += 360 * Math.round((FOL.az - az) / 360);
  // the dead zone: about half the way to the edge of the picture (narrow on a phone held upright)
  const hw = Math.atan(Math.tan(GL.camera.fov * D2R / 2) * GL.camera.aspect) / D2R;
  // below the picture's middle the side panel covers a narrow screen: there the flock is held a little higher
  track(FOL, 'az', 'wa', az, clamp(hw * 0.45, 6, 22), 2.5, 50, dt); track(FOL, 'el', 'we', el + (GL.wide || GL.bare ? 0 : 5), 6, 2.5, 30, dt);
  FOL.tx += (c[0] - FOL.tx) * k; FOL.ty += (c[1] - 3 - FOL.ty) * k; FOL.tz += (c[2] - FOL.tz) * k;
  // FOL.az winds on as the flock circles: blend from the turn nearest the view's own, or the camera whirls
  const fa = FOL.az + 360 * Math.round((v[0] - FOL.az) / 360);
  const w = smooth((v[2] - 0.6) / 2.4);   // 0 close up (turn to the flock), 1 from afar (aim at it)
  let va = fa + (v[0] - fa) * w;
  const ve = FOL.el + (v[1] - FOL.el) * w;
  if (keep || FOL.vz === null) { FOL.vz = va; FOL.ve = ve; }
  else {
    va += 360 * Math.round((FOL.vz - va) / 360);
    FOL.vz += clamp(va - FOL.vz, -60 * dt, 60 * dt); FOL.ve += clamp(ve - FOL.ve, -40 * dt, 40 * dt);
  }
  return [FOL.vz, FOL.ve, v[2], v[3] + (FOL.tx - v[3]) * w, v[4] + (FOL.ty - v[4]) * w, v[5] + (FOL.tz - v[5]) * w];
}
// the flock steers clear of you: your head and hands, in the flock's own frame. On a screen you stand at the
// middle of the field (not where the camera is: from afar the flock would follow the camera away). spot: at a
// station in a shared room (flockSync), where the flock roosts round the station's spot instead of round you
const _sv = new THREE.Vector3(), _sm = new THREE.Matrix4();
function tellFlock(xr, spot) {
  const s = GL.sets.flock;
  GL.world.updateMatrixWorld(true);
  _sm.copy(s.group.matrixWorld).invert();
  const head = xr ? _sv.copy(XR.head).applyMatrix4(_sm).toArray() : [0, 1.6, 0];
  const hands = xr ? XR.ctrls.filter(c => c.src && c.g.visible).map(c => _sv.copy(c.o).applyMatrix4(_sm).toArray()) : [];
  s.see(head, hands, spot);
}
//#from e3_story
//#use head
// ================================================================== STORY ==
// Narration timing: [time in the recording, original story cue]. The story's
// animation is stretched or squeezed between these points so each cue lands on
// the matching sentence. The story is narrated by a synthetic voice
// (packages/flock/audio/narration.mp3, Kokoro's af_heart): node tools/voice/narrate.mjs
// flock writes this table and NARRATION_ENDS from the recording it makes (each
// stretch lasts the longer of 1.1 times its story time and its line's audio
// plus a pause); run it again after the text changes (see
// tools/voice/README.md).
const NARRATION_SYNC = [
  [0, 0], [4.4, 4], [14.35, 10],                      // Intro
  [23.15, 18], [24.45, 19.18], [26.16, 19.2], [35.23, 25], [44.38, 32],  // Seven
  [53.18, 40], [54.47, 41.18], [55.95, 41.2], [66.13, 49], [72.07, 54],  // Wave
  [80.87, 62], [82.17, 63.18], [83.86, 63.2], [87.01, 65], [95.7, 71.3], [96.47, 72],  // Around you
];
// where each chapter's words end in the recording (seconds by chapter key): the slideshow lets the voice finish there
const NARRATION_ENDS = { title: 19.15, seven: 48.35, wave: 78.15, around: 95.5 };
//#use storyT narrT T_END
const CH = [
  { key: 'title', name: 'Intro', a: 0, b: 18 },
  { key: 'seven', name: 'Seven', a: 18, b: 40 },
  { key: 'wave', name: 'Wave', a: 40, b: 62 },
  { key: 'around', name: 'Around you', a: 62, b: 72 },
];
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the sets' (DEF): none here; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
// no view moved or set back for the side panel (view, FIT)
const FIT = {};
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view anchorOf
function buildStory() {
  const F = GL.sets.flock;
  const show = (k, t0, t1, t2, t3) => { ramp(k + '_a', t0, t1, 0, 1); if (t2 !== undefined) ramp(k + '_a', t2, t3, 1, 0); };
  // ------------------------------------------------------------ panel copy
  const html = {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--cyan)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--cyan)"/><circle cx="352" cy="36" r="4.5" fill="var(--cyan)" id="titleDot" opacity="0"/></svg>
      <h1 data-at="1.2">A flock</h1>
      <p class="lede" data-at="2.4">of starlings at dusk</p>
      <p data-at="4">Before they settle for the night, starlings gather in flocks of hundreds or thousands and sweep across the sky together. These ${fmt(F.birds())} fly all around you.</p>
      <p class="note" data-at="10">In a headset, look around: they never leave. On a screen the view follows them.</p>`,
    seven: `<h2 data-at="0.6">Seven neighbours</h2>
      <p data-at="1.2">No bird leads. Each one keeps track of about seven of its nearest neighbours, however near or far they are, and matches their heading and speed.</p>
      <p data-at="7" class="amber">Draw each bird's link to the seven it follows, and the flock is a network: every bird is a node, and every link is one bird watching another.</p>
      <p data-at="14">The links change from moment to moment, as birds change places.</p>
      <p class="credits" data-at="16">Ballerini et al., PNAS 2008: starlings follow a set number of neighbours, not all birds within a set distance.</p>`,
    wave: `<h2 data-at="0.6">A wave</h2>
      <p data-at="1.2">A falcon dives in. The birds nearest it turn away, their neighbours follow them, and theirs follow in turn, so a wave of turning runs through the whole flock.</p>
      <p data-at="9">The dark bands you see are birds banking together, with their wings edge on or full on to you.</p>
      <p data-at="14">Because every bird is linked to its neighbours, a turn can spread across the whole flock, however big it is.</p>
      <p class="credits" data-at="16">Cavagna et al., PNAS 2010; Procaccini et al., Animal Behaviour 2011. The flock here is a simulation. Narration: a synthetic voice (Kokoro).</p>`,
    around: `<h2 data-at="0.6">All around you</h2>
      <p data-at="1.2">The flock flies on for as long as you stay.</p>
      <p data-at="3">Change the number of birds, show who follows whom, or send a falcon by clicking the sky, or by pointing and pulling the trigger in a headset.</p>`,
  };
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });
  // ------------------------------------------------------------ keyframes and camera
  const wp = [];
  const cam = (t, k, name, spin, ease, nudge) => {
    const v = view(k, name);
    v[0] += spin || 0;
    if (nudge) for (let i = 0; i < nudge.length; i++) v[i] += nudge[i] || 0;
    wp.push([t, ...v, ease, k]);
  };
  const jump = (n, t, v0, v1) => { key(n, t - 0.01, v0); key(n, t, v1); };
  show('flock', 0, 1.5);
  key('flock_falcon', 0, 0);                        // in the story the falcon comes when the story says
  ramp('flock_links', C.seven.a + 7, C.seven.a + 9, 0, 1);
  ramp('flock_links', C.wave.a - 2, C.wave.a, 1, 0);
  jump('flock_hunt', C.wave.a + 1, 0, 1);
  // sound effects (sfxCue: story time, a sound, where it comes from, its options); the falcon's dive and the flock bursting
  // away, and the flock passing near you, are live (sfxLive in e4_explore.js), so the story's falcon is not cued
  sfxCue(C.seven.a + 6.8, 'grow', 'flock', 'flock', { dur: 2, pitch: 1.2, gain: 0.35 });   // each bird's seven links
  sfxCue(C.around.a + 0.3, 'rise', 'flock', 'flock', { gain: 0.4 });                        // all around you
  // standing among them (the camera turns to the flock); from afar while the wave runs; back among them
  cam(0, 'flock', 'default');
  cam(C.wave.a + 3, 'flock', 'default');
  cam(C.wave.a + 7, 'flock', 'afar');
  cam(C.wave.b - 4, 'flock', 'afar', 20, 'spin');
  cam(C.around.a + 2, 'flock', 'default');
  cam(C.around.b, 'flock', 'default');
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
}
//#use buildCamera~3 setYaw smoothSeg spinEase storyCam~2 LBL labelEl label buildSetLabels~2 setLabelAlpha _v labelPos
//#use _placed placeLabels~2 curCh updateStoryDOM~2 trackHTML buildTimeline ICON_PLAY ICON_PAUSE lastTick updateTimeline
//#from e4_explore
//#use head
// ================================================================ EXPLORE ==
// Explore mode: the flock flies on for as long as you stay. Its controls choose the view, how many birds, the
// network of who follows whom, and whether a falcon comes now and then; a click on the sky (or the trigger in a
// headset) sends one where you point.
const SCENES = [
  ['flock', 'Flock', 'Starlings at dusk, all around you. Each bird follows the seven nearest to it. Click the sky to send a falcon; drag to look around.'],
];
const TABS = [['scenes', 'Flock']];
const X = { tab: 'scenes', scene: 'flock', ctl: {}, t0: 0, turn: 'on' };
//#use XS
const orbit = { cur: [0, -26, 0.25, 0, 1.6, 0], from: null, to: null, t0: 0, dur: 1.6 };
//#use ctlValue
// the camera follows the flock unless you look around yourself
const following = () => APP.mode === 'story' || ctlValue('flock', GL.sets.flock.controls[0]) !== 'free';

// what the controls ask for
function exploreTargets(now = performance.now()) {
  const s = GL.sets[X.scene], tg = Object.assign({}, s.params);
  tg[X.scene + '_a'] = 1;
  const c = { t: (now - X.t0) / 1000 };
  for (const ct of s.controls || []) c[ct.key] = ctlValue(X.scene, ct);
  if (s.explore) Object.assign(tg, s.explore(c));
  const out = {};
  for (const n in DEF) out[n] = n in tg ? tg[n] : n.endsWith('_a') ? 0 : XS[n];
  return out;
}
const STEP = new Set(['flock_birds', 'flock_hunt']);   // counts jump, they do not ease
function exploreStep(dt, now) {
  const tg = exploreTargets(now), k = 1 - Math.exp(-dt * 3.5);
  for (const n in DEF) XS[n] = STEP.has(n) ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;
  const fo = GL.sets.flock.falcons();
  if (fo !== X.fo) { X.fo = fo; renderScenes(); }   // the falcon button follows the falcons (four in the air: no more)
  // looking around by yourself, the view drifts slowly round unless you are steering it
  if (X.turn === 'on' && !following() && !orbit.to && !orbit.held) { X.sway = (X.sway || 0) + dt; orbit.cur[0] += dt * 4 * Math.cos(X.sway * 0.2); }
  return XS;
}
//#use openScene~2
function setCtl(k, key, v) {
  const s = GL.sets[k], c = (s.controls || []).find(x => x.key === key);
  if (key === 'birds' && ctlValue(k, c) !== v) sfxAct('flutter', 'flock', 'flock', { dur: 0.9 });   // (sound effects: more birds, or fewer)
  (X.ctl[k] = X.ctl[k] || {})[key] = v;
  X.t0 = performance.now();
  if (key === 'view' && s.cam && s.cam[v]) flyTo(view(k, v));
  if (c) renderScenes();
}
// send a falcon (dir: where you point, in the flock's frame; none: from anywhere); in a shared room the others
// at this station see the same falcon (the set's onLaunch, see flockSync); true if one went
function sendFalcon(dir) {
  if (!GL.sets.flock.scatter(dir || null)) return false;
  renderScenes();
  return true;
}
// shared rooms: the flock belongs to the station. Everyone there says where their flock is, twice a second (a quiet
// effect, flock); the one there longest leads (since: when it came, in the relay's time; a page back from a pause, a
// hidden tab, counts as new; ties by member id): the others take its flight time and steer their flock to it (the
// set's follow), and it also sends its every bird three times a second while anyone else is there (birds: the set's
// pack, about 2.5 KB for 200 birds), which the others take their birds into step with (the set's align, only from the
// one they follow and with as many birds); only it sends falcons of its own (the story's, now and then; a page new
// there listens 1.5 s first); a falcon anyone sends goes to everyone, exactly as it starts (falcon), up to four in the
// air at once. Positions are in the set's frame, whose origin is the station's spot on every device; times (at) are the
// relay's at the frame they were drawn in (FSY.at: this page's latest; what this page sends goes after the frame's
// step, flockSend). True while at a station (the flock then roosts round its spot)
const FSY = { heard: new Map(), sent: 0, last: 0, since: 0, from: 0, packed: 0, pa: 0, pt: 0, pace: 1, lead: '', on: false, at: 0 };
//#use r2 earlier
function flockSync() {
  const s = GL.sets.flock, L = HOST.collab.live(), on = !!(L && L.story === HOST.curKey && HOST.collab.joined);
  const pn = performance.now(), gap = FSY.last ? pn - FSY.last : 0;
  FSY.last = pn;
  s.onLaunch = f => HOST.collab.effect('falcon', f);
  FSY.on = on;
  if (!on) { FSY.heard.clear(); FSY.since = 0; FSY.lead = ''; FSY.at = FSY.pa = 0; FSY.pace = 1; s.hush(false); if (s.following()) s.follow(null); return false; }
  // (the flock as it is now was drawn in the frame before: at FSY.at; this frame's step brings it to now)
  const now = HOST.collab.now(), was = FSY.at || now, me = { id: HOST.collab.id || '', since: FSY.since };
  FSY.at = now;
  if (!FSY.since || gap > 1500) { FSY.since = me.since = Math.round(now); FSY.from = pn; }
  let lead = null;
  for (const [k, v] of FSY.heard) if (pn - v.got > 2000) FSY.heard.delete(k); else if (earlier(v, me) && (!lead || earlier(v, lead))) lead = v;
  FSY.lead = lead ? lead.id : '';
  s.hush(pn - FSY.from < 1500);
  if (lead) { const age = clamp((was - lead.at) / 1000, 0, 2) * lead.pace; s.follow({ t: lead.t + age, m: lead.m.map((x, j) => x + lead.v[j] * age), v: lead.v }, Math.min(gap, 1000) / 1000); }
  else if (s.following()) s.follow(null);
  return true;
}
// what this page sends from a station, after the frame's step (so where things are drawn now, at FSY.at): its flock
// twice a second, and leading with someone else here, every bird three times a second
function flockSend() {
  if (!FSY.on) return;
  const s = GL.sets.flock, pn = performance.now(), at = Math.round(FSY.at), id = HOST.collab.id || '';
  // (its pace: simulated seconds a second of the relay's clock, measured over a second; 1 unless its frames come
  // slower than ten a second, when its steps fall behind: the others carry what it sends on at that pace)
  const z = s.state(), sim = z.t + (z.lag || 0);
  if (!FSY.pa || FSY.at - FSY.pa > 1000) { if (FSY.pa) FSY.pace = clamp((sim - FSY.pt) / ((FSY.at - FSY.pa) / 1000), 0.1, 1.2); FSY.pa = FSY.at; FSY.pt = sim; }
  const pace = Math.round((FSY.pace || 1) * 100) / 100;
  if (pn - FSY.sent > 500) {
    FSY.sent = pn;
    const f = s.flight();
    HOST.collab.effect('flock', { id, since: FSY.since, at, pace, t: Math.round(f.t * 1000) / 1000, m: r2(f.m), v: r2(f.v) }, true);
  }
  if (!FSY.lead && FSY.heard.size && pn - FSY.packed > 333) { FSY.packed = pn; HOST.collab.effect('birds', Object.assign({ id, at, pace }, s.pack()), true); }
}
// sound effects, live (the shared block's sfxStep calls this every frame, story and explore mode alike, unless the story is
// hidden): each falcon's dive and, 0.4 s later, the flock bursting away, heard on every device as it sees that falcon
// (the story's, Now and then, one you send, one from another device: all found by watching the falcon start), and the
// flock passing near you (its middle coming within 7 m of your head after being more than 10 m off; at most every 6 s)
const SFL = { fo: 0, far: true, near: 0 };
function sfxLive() {
  const s = GL.sets.flock, fo = s.arrivals(), pn = performance.now();
  if (fo > SFL.fo && s.falconOn()) { sfxPlay('whoosh', 'flock', 'falcon', { pitch: 1.4, dur: 1.1 }); sfxPlay('flutter', 'flock', 'flock', { delay: 0.4, dur: 0.9 }); }   // (a falcon arriving: at the newest)
  SFL.fo = fo;
  const h = s.state().me.head, f = s.anchors.flock(), d = Math.hypot(f[0] - h[0], f[1] - h[1], f[2] - h[2]);
  if (d > 10) SFL.far = true;
  else if (d < 7 && SFL.far && pn - SFL.near > 6000) { SFL.far = false; SFL.near = pn; sfxPlay('flutter', 'flock', 'flock', { gain: clamp(1.25 - d / 7, 0.3, 1) * 0.8 }); }
}
// what another device at the station sent: where its flock is, its every bird (from the one this page follows), or a
// falcon
const v3ok = a => Array.isArray(a) && a.length === 3 && a.every(x => Number.isFinite(x) && Math.abs(x) < 1e4);   // (from another device: bounded)
function flockEffect(type, d, by) {
  if (!d || typeof d !== 'object') return;
  // (who sent it: the relay's word for it when the shell passes it on, not what the data says)
  if (typeof by === 'string' && by) { if (d.id !== undefined && d.id !== by) return; d = Object.assign({}, d, { id: by }); }
  if (type === 'flock' && typeof d.id === 'string' && d.id.length < 64 && Number.isFinite(d.since) && Number.isFinite(d.at) && Number.isFinite(d.t) && v3ok(d.m) && v3ok(d.v)) {
    FSY.heard.set(d.id, { id: d.id, since: d.since, at: d.at, t: d.t, m: d.m, v: d.v, pace: d.pace > 0 && d.pace <= 1.2 ? d.pace : 1, got: performance.now() });
  } else if (type === 'birds' && typeof d.id === 'string' && d.id && d.id === FSY.lead && Number.isFinite(d.at) && FSY.at) {
    GL.sets.flock.align(d, clamp((FSY.at - d.at) / 1000, -0.5, 1) * (d.pace > 0 && d.pace <= 1.2 ? d.pace : 1));   // (to where this flock is drawn: at FSY.at)
  } else if (type === 'falcon' && v3ok(d.p) && v3ok(d.v) && (d.aim === null || v3ok(d.aim))) {
    GL.sets.flock.falcon(d, true); renderScenes();
  }
}
// shared rooms: the controls everyone at the station sees alike (the view is each person's own camera)
const SHARED_CTL = ['birds', 'links', 'falcon'];
//#use collabView~2 collabSetView~2
function collabState() {
  return Object.fromEntries(GL.sets.flock.controls.filter(c => SHARED_CTL.includes(c.key)).map(c => [c.key, ctlValue('flock', c)]));
}
function collabApply(v) {
  for (const c of GL.sets.flock.controls) {
    const x = v && v[c.key];
    if (SHARED_CTL.includes(c.key) && c.options.some(o => o[0] === x) && ctlValue('flock', c) !== x) setCtl('flock', c.key, x);
  }
}
//#use flyTo orbitStep
function buildExplore() {
  $('#explore').innerHTML = `<div class="pane on" id="pane-scenes" role="region" aria-label="The flock"></div>`;
  $('#pane-scenes').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.ctl) setCtl(X.scene, b.dataset.ctl, b.dataset.v);
    else if (b.dataset.falcon !== undefined) sendFalcon(null);
  });
  renderScenes();
  $('#viewctl').innerHTML = `<div class="grp"><span>Drift</span><div class="seg" data-ctl="turn" role="group" aria-label="Drift">${[['on', 'On'], ['off', 'Off']].map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X.turn === v}">${n}</button>`).join('')}</div></div>`;
  $('#viewctl').addEventListener('click', ev => { const b = ev.target.closest('[data-v]'); if (b) setTurn(b.dataset.v); });
}
//#use setTurn showTab~2
function renderScenes() {
  const pane = $('#pane-scenes');
  if (!pane) return;
  const sc = SCENES.find(s => s[0] === X.scene), s = GL.sets[X.scene], busy = s.full && s.full();
  pane.innerHTML = `<h3>${esc(sc[1])}</h3><p class="sub">${esc(sc[2])}</p>
    ${(s.controls || []).map(c => `<p class="grp-h">${esc(c.label)}</p><div class="chips">${c.options.map(([v, n]) => `<button type="button" data-ctl="${c.key}" data-v="${v}" aria-pressed="${ctlValue(X.scene, c) === v}"${ctlValue(X.scene, c) === v ? ' style="background:var(--cyan);color:#04131c"' : ''}>${esc(n)}</button>`).join('')}</div>`).join('')}
    <div class="actions"><button class="btn primary" type="button" data-falcon${busy ? ' disabled' : ''}>${busy ? 'Four falcons already' : 'Send a falcon'}</button></div>`;
}
//#use updateExtraLabels
// ----------------------------------------------------------- canvas input --
const _rc = new THREE.Raycaster(), _m2 = new THREE.Vector2(), _inv = new THREE.Matrix4(), _rd = new THREE.Vector3();
// the direction a click points, in the flock's frame
function rayDir(mx, my) {
  _m2.set(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1);
  _rc.setFromCamera(_m2, GL.camera);
  _inv.copy(GL.sets.flock.group.matrixWorld).invert();
  return _rd.copy(_rc.ray.direction).transformDirection(_inv).toArray();
}
function bindCanvas() {
  const cv = GL.canvas, pts = new Map();
  let down = null, pinch = 0;
  cv.style.cursor = 'grab';
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: false };
    orbit.held = true;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    if (!pts.has(ev.pointerId) || APP.mode !== 'explore') return;
    const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0) orbit.cur[2] = clamp(orbit.cur[2] * pinch / d, 0.2, 60);
      pinch = d; down.moved = true; return;
    }
    if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
    if (down && down.moved) {
      // dragging takes the camera from the flock: from then on you look around yourself
      if (following()) { orbit.cur = followView(orbit.cur, 0, true); setCtl('flock', 'view', 'free'); }
      orbit.to = null;
      // close up you stand still and turn your head (drag the sky along); from afar you circle the flock
      const near = orbit.cur[2] < 1, s = near ? -0.18 : 0.25;
      orbit.cur[0] += dx * (near ? 0.18 : -0.25); orbit.cur[1] = clamp(orbit.cur[1] + dy * s, -80, 80);
    }
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') sendFalcon(rayDir(ev.clientX, ev.clientY));
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null;
    orbit.cur[2] = clamp(orbit.cur[2] * Math.exp(ev.deltaY * 0.0012), 0.2, 60);
  }, { passive: false });
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
// The flock is life size round you: the land under your feet (the frame hangs at your head, so the land is a
// standing eye height below it: the reference space is 'local', so the floor is not known), the sunset ahead of
// where you faced when the place was set; views do not move it (xrPlace's life size: true, the floating placing skipped).
function xrPlaceLife(v) {
  XR.R = 1; XR.hitR = 1; XR.target.set(0, 0, 0);
  const eye = 1.6;
  GL.world.quaternion.identity();
  GL.world.scale.setScalar(1);
  GL.world.position.set(0, -eye, 0);
  XR.globeBase.set(0, -eye, 0);
  return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode xrFreeOn xrSig xrWalking xrPanels
//#use xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf xrQ xrSceneRot xrPanelPose
//#use xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw labelSprite labelSign
//#use dropSprite hideLabelXR placeLabelXR xrLabelH~2 xrTip~2 xrController xrLetGo buzz xrPress xrPressScene
// the trigger on the sky sends a falcon where you point (S3: the shared xrPressScene asks this first; every press is
// the flock's, so it says true to all: no globe to turn here)
function xrPressOwn(c, h) {
  if (h.kind !== 'sky' || XR.stories) return true;
  c.press = { kind: 'sky' };
  _sm.copy(GL.sets.flock.group.matrixWorld).invert();
  if (sendFalcon(_xb.copy(c.d).transformDirection(_sm).toArray())) buzz(c, 0.5, 40);
  return true;
}
//#use xrRelease xrReleaseScene~2 xrGrab xrGrabScene~2 _gq carry xrCarryScene xrResize
function xrPoint(c, dt) {
  const g = c.g;
  if (!c.src || !g.visible) { c.hover = null; c.dot.visible = false; xrLetGo(c); return; }   // (a controller gone lets go)
  c.o.setFromMatrixPosition(g.matrix);
  c.d.set(0, 0, -1).transformDirection(g.matrix);
  let hit = null, dist = 2.5;
  // panels first: they are drawn on top of everything
  XR.raycaster.set(c.o, c.d);
  // (the panels on show gathered into one kept array and their hits into another, each frame: no new arrays or closures)
  const pv = XR.pvis || (XR.pvis = []), hs = XR.phits || (XR.phits = []);
  pv.length = 0; hs.length = 0;
  for (const m of XR.panelMeshes) if (m.visible) pv.push(m);
  XR.raycaster.intersectObjects(pv, false, hs);
  // then the shared room's own things (its panel, the other stations, a calibration), if nearer than a panel
  const sh = HOST.collab.ray(c.i, c.o, c.d, hs.length ? hs[0].distance : Infinity);
  if (sh && sh.panel && XR[sh.panel]) { const P = XR[sh.panel]; hit = { kind: 'panel', P, x: sh.u * P.w, y: (1 - sh.v) * P.h, point: sh.point, menu: true }; dist = sh.dist; }   // (this panel in the shell's menu, its Story tab)
  else if (sh) { hit = sh; dist = sh.dist; }
  else if (xrAway()) hit = null;   // away from its station in a shared room: nothing of the story to point at
  else if (hs.length) {
    const h = hs[0];
    let P = null;
    for (const q of XR.panels) if (q.mesh === h.object) { P = q; break; }
    hit = { kind: 'panel', P, x: h.uv.x * P.w, y: (1 - h.uv.y) * P.h, point: h.point };
    dist = h.distance;
  } else if (!XR.stories) {
    // anywhere else is the sky (the dot sits far out along the ray)
    hit = { kind: 'sky', point: _xp.copy(c.d).multiplyScalar(6).add(c.o).clone() };
    dist = 6;
  }
  c.hover = hit;
  // a soft tick as the ray comes onto a button of the story's panels (as on the shell's menu)
  const hr = hit && hit.kind === 'panel' && hit.P.at(hit.x, hit.y), hk = hr && hr.fn ? XR.panels.indexOf(hit.P) + '.' + hr.id : '';
  if (hk && hk !== c.hk) sfxPlay('hover', 'world', hit.point);
  c.hk = hk;
  if (c.wantPress && !trigOnly(c)) { c.wantPress = false; xrPress(c); }   // (a controller carrying the panel: its trigger only swaps the sticks, trigOnly)
  if (c.grab) carry(c, dt);
  if (c.press && c.press.kind === 'panel' && c.press.r.drag && hit && hit.kind === 'panel' && hit.P === c.press.P) c.press.r.drag(hit.x, hit.y);
  c.ray.scale.z = dist;
  if (hit) {
    c.dot.visible = true;
    c.dot.position.copy(hit.point);
    c.dot.lookAt(XR.head);
    c.dot.scale.setScalar(0.005 * Math.max(0.3, c.dot.position.distanceTo(XR.head)));
  } else c.dot.visible = false;
}

//#use _xUp xrBegin xrPosed xrPointed xrUpdate xrExtraAlpha xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars~2
//#use XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
const sigMainS = () => '';
// explore mode in the main panel's signature (sigMain)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.scene, JSON.stringify(X.ctl[X.scene] || {}), GL.sets.flock.falcons()].join('|');
}
const XR_HERE = 'flock';
const XR_TITLE = 'Flock';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 3, XR_STEP_COL = 'var(--amber)';
//#use xrLandingClose drawStoriesPane
//#use drawMain
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons, or point at the sky to send a falcon. Grip: carry ' + (XR.free ? 'and turn ' : '') + 'this panel; the sticks push and spin it.');   // (carry, v270)

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
// explore: the flock's pane, mirroring the HTML one
function drawExplorePane(ctx, P, x, y, W) {
  const sc = SCENES[0], s = GL.sets.flock, busy = s.full();
  ctx.font = vfont(30, 700); ctx.fillStyle = VC.ink; ctx.fillText(sc[1], x, y);
  y += 50;
  y += textBlock(ctx, 'Starlings at dusk, all around you. Each bird follows the seven nearest to it. Point at the sky and pull the trigger to send a falcon.', x, y, W, 25, 35, VC.muted, 400, 4) + 18;
  const bottom = P.h - 34;
  for (const c of s.controls || []) {
    if (c.key === 'view') continue;   // in a headset you look around yourself
    if (y + 110 > bottom) break;
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(c.label, x, y);
    y += 36;
    let bx = x, by = y;
    ctx.font = vfont(24);
    for (const [v, n] of c.options) {
      const w = Math.max(110, ctx.measureText(n).width + 40);
      if (bx + w > x + W) { bx = x; by += 66; }
      vButton(ctx, P, 'ctl:' + c.key + ':' + v, bx, by, w, 56, n, () => setCtl(X.scene, c.key, v), { on: ctlValue(X.scene, c) === v, px: 24 });
      bx += w + 10;
    }
    y = by + 80;
  }
  if (y + 60 < bottom) vButton(ctx, P, 'falcon', x, y, 300, 60, busy ? 'Four falcons already' : 'Send a falcon', () => sendFalcon(null), { px: 24, on: busy });
}
//#use sigFoot~2
//#use drawFoot
// explore mode's footer (drawFoot)
function drawFootX(ctx, P) {
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('The flock flies on for as long as you stay.', 28, 58);
}


// ------------------------------------------------------------- narration --
//#from e7_app
//#use AUD audioInit
const narrationFile = () => HOST.pkgUrl('flock', 'audio/narration.mp3');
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
    let best = 'flock', ba = 0;
    for (const k of SET_ORDER) if (S[k + '_a'] > ba + 0.01) { ba = S[k + '_a']; best = k; }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = followView(v, 0, true); orbit.to = null;   // as the camera was, following the flock
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of s.controls || []) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    X.ctl.flock.falcon = 'some'; X.ctl.flock.view = 'default';   // the story keeps its falcon to itself; explore lets them come
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    renderScenes();
    updateExtraLabels();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow
function frame(now, xrFrame) {
  const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
  lastNow = now;
  const xr = XR.on && GL.renderer.xr.isPresenting;
  if (xr) xrBegin(xrFrame, dt);
  if (xrIdle(xr, dt)) return;   // (away from every station a second: only the rays, the quiet narration and the render)
  let S, tSet;
  const t0 = APP.t;
  const was = APP.mode === 'story' && APP.playing;   // (sound effects: the story was playing as the frame began)
  if (APP.mode === 'story' && APP.playing) {
    APP.t += dt;
    audioFollow();
    arrSkip();   // (an arrangement's skipped chapters: playing jumps over them)
  }
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts); tSet = ts;
    if (xr) xrPlace(storyCam(ts)); else applyCamera(followView(storyCam(ts), dt));
    updateStoryDOM(ts);
    updateTimeline(APP.t, APP.playing);
  } else {
    const pn = performance.now();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    orbitStep(xr ? pn : now);
    if (xr) xrPlace(orbit.cur); else applyCamera(following() ? followView(orbit.cur, dt) : orbit.cur);
  }
  K.U.uTime.value = (performance.now() / 1000) % 3600;   // wings and reeds move on while the story is paused
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  if (XR.on && !XR.clear) S = Object.assign({}, S, { flock_sky: 0 });   // passthrough: the birds fly in your room
  tellFlock(xr, flockSync());
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  flockSend();   // (shared rooms: after the flock's step, so what goes out is where it is drawn now)
  if (xr) xrUpdate(S);
  GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}
//#use applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  LBL.storyAll = ST.labels.concat(LBL.sets);
  LBL.exploreAll = () => LBL.sets.concat(LBL.extra);
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  (GL.mo = new MutationObserver(applyTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('#btnMode').addEventListener('click', () => (APP.mode === 'story' ? APP.enterExplore() : APP.enterStory(0)));
  document.addEventListener('click', ev => { if (ev.target.id === 'btnGoExplore') APP.enterExplore(); });
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
  });
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
  if (hp.has('explore')) {
    APP.enterExplore();
    // #flock&explore&view=afar&birds=400&links=on&falcon=off (any control by its key); &hunt sends a falcon
    if (hp.get('scene')) openScene(hp.get('scene'), false);
    orbit.cur = view(X.scene, 'default'); orbit.to = null;
    // controls after the default view, so a control's own view wins
    const s = GL.sets[X.scene];
    for (const c of s.controls || []) if (hp.get(c.key)) setCtl(X.scene, c.key, hp.get(c.key));
    if (hp.has('hunt')) sendFalcon(null);
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
  }
  GL.renderer.setAnimationLoop(frame); // also drives the headset's frame loop
  if (HOST.session && GL.renderer.xr.isPresenting) xrAdopt();
  LOAD.t = setTimeout(() => $('#loading').classList.add('gone'), 120);   // (dispose clears it: a story picked meanwhile keeps its loading screen)
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state the explore controls; the flock's flight and
  // the falcon are effects (flockSync)
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    effect: flockEffect,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('NET.N')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
