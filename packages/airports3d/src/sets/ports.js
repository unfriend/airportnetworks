// The airports (src/SPEC.md): on the ground a small disc with a bright rim, by night a warm light, that opens into a tiny
// airfield as you lean in; over it a slender glass tower as high as the airport's routes, or its betweenness; the towers'
// shadows and beacons; the ring round the picked one, the red cross on a closed one; and the picking. The colours, who is
// closed and the sizes in pixels are the network's own (NETGL, sets/routes.js).
//   PORTS(W) -> { group, update, look, closed, onPath, tall(i), pick(ray) }
// Every part is drawn by instances in one order, the busiest airport first (PORTS.D.ord), so a part for the hubs alone is
// the same buffers with fewer instances.
const PORTS = W => {
  const { NET } = AIRNET, { PAGE, mat } = W, D = PORTS.D, { N } = NET, NU = NETGL.make(W), group = new THREE.Group();
  const OVER = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const inst = (a, w) => new THREE.InstancedBufferAttribute(a, w);
  const AT = { aP: inst(D.P, 4), aN: inst(D.N, 3), aV: inst(D.V, 4), aS: inst(D.S, 4), aC: inst(D.C, 2), aF: inst(D.F.slice(), 4) };
  const uSel = { value: -1 }, nu = u => Object.assign({ uSel }, NU, u);
  const geo = (pos, idx, n, names) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); if (idx) g.setIndex(idx);
    for (const k of names) g.setAttribute(k, AT[k]); g.instanceCount = n; return g;
  };
  const mesh = (name, g, m, order) => { const o = new THREE.Mesh(g, m); o.name = name; o.renderOrder = order; o.frustumCulled = false; group.add(o); return o; };
  // what every airport's program reads: aP its place and its ground's height, aN the ground's slope there; aV how many
  // routes (log), how central (root), both again as shares of the largest; aS its turn to light up, its own number, its
  // airfield's size, its runways (1 to 4) and their direction (0 to 1); aC its community, its index; aF closed at random, its
  // quarter of the most central, closed by hand, its place on the path (1 the first)
  const HEAD = NETGL.GLSL + `
attribute vec4 aP, aV, aS, aF; attribute vec3 aN; attribute vec2 aC; uniform float uSel; uniform samplerCube tCol;
struct Port { vec3 col; float bright, r, iso, reached; };
Port port() {
  Port o; o.col = mix(vec3(0.80, 0.90, 1.0), degRamp(aV.x), uWDeg); o.col = mix(o.col, btwRamp(aV.y), uWBtw); o.col = mix(o.col, uPal[int(aC.x + 0.5)], uWComm);
  o.reached = step(0.5, aF.w) * clamp((uPathProg - aF.w + 1.35) / 0.35, 0.0, 1.0) * uFocus;
  o.col = mix(o.col, vec3(0.74, 0.68, 1.0), o.reached); o.bright = mix(1.0, 0.26 + 0.98 * o.reached, uFocus);
  o.r = shut(aF.xyz, aS.y); o.iso = uIso < -0.5 ? 1.0 : abs(aC.x - uIso) < 0.5 ? 1.0 : 0.0; return o;
}
// a tower's height now: it grows in its own turn
float grow(float x) { float u = clamp(x * 1.3 - 0.3 * aS.y, 0.0, 1.0); return u * u * (3.0 - 2.0 * u); }
float towerH(float iso) { return (0.4 * aV.z * grow(uDegH) + 0.4 * aV.w * grow(uBtwH)) * iso; }
// (slimmer as you come near: from afar a tower must be some pixels wide to be seen)
float towerW(float d) { return (0.0011 + 0.0036 * sqrt(max(aV.z, aV.w))) * mix(0.42, 1.0, smoothstep(0.10, 1.5, d)); }
// a beacon: a soft flash every two seconds
float beacon() { float x = fract(uTime * 0.45 + aS.y * 3.0); return smoothstep(0.0, 0.07, x) * exp(-x * 3.5); }
void frame(vec3 p, out vec3 e, out vec3 n) { e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0)); n = cross(p, e); }
`;

  // ================= on the ground: the disc, the light, the airfield, the ring, the cross =================
  const ground = mat('airports', { uniforms: nu({}), more: OVER, side: THREE.DoubleSide,
    vs: HEAD + `
varying vec2 vQ; varying vec4 vC, vM, vK, vF; varying vec3 vL, vG;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vG = vec3(0.0); vQ = vec2(0.0); vC = vM = vK = vF = vec4(0.0); vL = vec3(0.0);
  float x = clamp((uReveal * 1.12 - aS.x) / 0.12, 0.0, 1.0);
  vec3 p = aP.xyz, P = p * (1.0 + aP.w + 0.0004), V = uEye - P; float d = length(V); vec3 v = V / d; float f = dot(p, v);
  if (x <= 0.0 || f < -0.02) return;
  Port o = port(); float unit = uPx.y * d, sel = step(abs(aC.y - uSel), 0.5), z = sqrt(aV.z);
  // it pops up a little too large, with a flash, and settles
  float y = x - 1.0, pop = 1.0 + 2.9 * y * y * y + 1.9 * y * y, flash = smoothstep(0.0, 0.25, x) * (1.0 - smoothstep(0.25, 1.0, x));
  float shutX = smoothstep(0.35, 0.85, o.r);
  // the disc: its size in the picture grows only slowly as you come near, so on the globe it draws in
  float rm = uPx.y * pow(d, 0.62) * 1.55 * (1.2 + 3.1 * z) * (1.0 - 0.10 * smoothstep(0.0, 0.15, dot(p, uSun))) * pop * (1.0 + 0.6 * o.reached) * (1.0 + 0.25 * sel);
  rm = max(rm, 1.1 * uPx.x * d);
  // the airfield opens when it is large enough in the picture to be read
  float open = smoothstep(7.0, 16.0, aS.z / unit) * x, cross_ = shutX * max(rm * 0.9, 3.4 * unit), rs = max(rm * 1.5 + 3.0 * unit, aS.z * 1.35 * open);
  float glow = 3.2 * rm + 1.5 * unit, Q = max(max(glow * (1.0 + flash), cross_ * 1.5), max(aS.z * 1.75 * step(0.001, open), sel * (rs + 3.0 * unit)));
  vec3 up = normalize(mix(p, aN, step(0.001, open))), e, n; frame(up, e, n);
  vQ = position.xy * Q; P += e * vQ.x + n * vQ.y;
  float mu = dot(p, uSun);
  vC = vec4(o.col, smoothstep(-0.02, 0.16, f) * o.bright * mix(0.10, 1.0, o.iso) * min(x * 3.0, 1.0) * mix(1.0, through(P, v), 1.0 - 0.6 * max(max(sel, o.reached), step(0.01, o.r))) * (1.0 - 0.45 * max(uDegH, uBtwH) * (1.0 - o.r) * (1.0 - sel)));
  vM = vec4(rm, uPx.x * d, open, flash); vK = vec4(o.r, cross_, sel * rs, clamp(max(uWDeg, max(uWBtw, max(uWComm, o.reached))), 0.0, 1.0)); vF = vec4(aS.z, aS.w, aS.y, z);
  vL = vec3(dot(uSun, e), dot(uSun, n), mu); vG = textureLod(tCol, p, 3.0).rgb; vG *= vG;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P + v * mix(0.0035, 0.0012, open), 1.0);
}`,
    fs: `
varying vec2 vQ; varying vec4 vC, vM, vK, vF; varying vec3 vL, vG;
float box2(vec2 q, vec2 h) { vec2 d = abs(q) - h; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
// points of light in a row along x, every s: how near the next one is
float row(float x, float s) { return abs(fract(x / s + 0.5) - 0.5) * s; }
void main() {
  float r = length(vQ), px = vM.y, night = smoothstep(0.10, -0.06, vL.z), day = 1.0 - night, rm = vM.x, open = vM.z;
  vec4 o = vec4(0.0);                                    // (light times its cover, cover)
  vec3 tint = vC.rgb, w = mix(vec3(1.0), tint, vK.w);
  float red = clamp(vK.x / 0.35, 0.0, 1.0), gone = smoothstep(0.35, 0.85, vK.x);
  // ---- the airfield
  if (open > 0.003 && r < vF.x * 1.7) {
    float F = vF.x, e = px / F, runs = floor(vF.y), ang = fract(vF.y) * 3.14159265, cs = cos(ang), sn = sin(ang); vec2 q = vec2(cs * vQ.x + sn * vQ.y, cs * vQ.y - sn * vQ.x) / F;
    vec3 L = sunLight(vL.z) * max(vL.z, 0.0) + skyLight(vL.z) * 1.1, c = vec3(0.0), li = vec3(0.0); float a = 0.0, near = 9.0, h = vF.z, W = 0.050;
    float par = runs > 2.5 || (runs > 1.5 && h < 0.55) ? 1.0 : 0.0;
    float ap = box2(q, vec2(0.30 + 0.12 * vF.w, 0.10 + 0.03 * vF.w)); near = ap;
    // the taxiways: one along the main runway, and its links
    float side = -0.17, tx = box2(q - vec2(0.0, side), vec2(0.74, 0.014)); vec2 ql = vec2(abs(abs(q.x) - 0.40) - 0.30, q.y + 0.24); tx = min(tx, box2(ql, vec2(0.014, 0.08)));
    if (par > 0.5) { tx = min(tx, box2(q - vec2(0.0, 0.17), vec2(0.70, 0.014))); tx = min(tx, box2(vec2(abs(abs(q.x) - 0.38) - 0.28, q.y - 0.24), vec2(0.014, 0.08))); }
    near = min(near, tx);
    float rw = 9.0; vec3 mark = vec3(0.0);
    for (int k = 0; k < 4; k++) {
      if (float(k) >= runs) break;
      // the runways: the first beside the buildings, then its twin on their other side or one across it, and so on
      vec2 u = q; float len = 0.92, off = -0.30;
      if (k == 1) { if (par > 0.5) { off = 0.30; len = 0.82; } else { off = 0.46; len = 0.66; float b = 1.05 + 0.5 * h; u = vec2(cos(b) * q.x + sin(b) * q.y, cos(b) * q.y - sin(b) * q.x); } }
      if (k > 1) { float b = k == 2 ? 0.95 + 0.4 * h : 2.20 - 0.3 * h; u = vec2(cos(b) * q.x + sin(b) * q.y, cos(b) * q.y - sin(b) * q.x); off = k == 2 ? 0.52 : -0.54; len = 0.72; u.x += 0.20; }
      u.y -= off; float s = box2(u, vec2(len, W)); near = min(near, s);
      if (s < rw) {
        rw = s; float ax = abs(u.x), ay = abs(u.y), g = 1.0 - smoothstep(0.35, 1.2, e / 0.006);
        float dash = smoothstep(e, 0.0, ay - 0.0045) * step(0.45, fract(u.x / 0.075)) * step(ax, len - 0.16);
        float bars = step(len - 0.10, ax) * step(ax, len - 0.035) * step(0.42, fract(ay / 0.0125)) * step(ay, W - 0.008);
        float rim = smoothstep(e, 0.0, abs(ay - W + 0.004) - 0.0018) * step(ax, len);
        mark = vec3(max(max(dash, bars), rim * 0.8) * g, 0.0, 0.0);
      }
      // by night: its edges in white, its ends green, and the lights that run in to it
      if (night > 0.01) {
        float dot_ = 0.011, x2 = row(u.x, 0.092), y2 = abs(abs(u.y) - W - 0.006), l = length(vec2(x2, y2)), on = step(abs(u.x), len), z = max(dot_, e * 0.75);
        li += vec3(1.0, 0.86, 0.62) * on * (exp(-l * l / (z * z)) * dot_ / z * 2.2 + 0.05 * exp(-y2 * 28.0));
        float en = length(vec2(abs(abs(u.x) - len - 0.012), row(u.y, 0.025))); li += vec3(0.25, 1.0, 0.45) * step(abs(u.y), W + 0.01) * exp(-en * en / (z * z)) * dot_ / z * 1.6;
        float far = u.x + len, run = -far; if (run > 0.02 && run < 0.40) {
          float m = floor(run / 0.05 + 0.5), l2 = length(vec2(run - m * 0.05, u.y)), go = fract(uTime * 0.9 + m * 0.125);
          li += vec3(0.85, 0.93, 1.0) * exp(-l2 * l2 / (z * z)) * dot_ / z * (0.5 + 3.5 * exp(-go * 9.0));
        }
      }
    }
    // the ground cleared round it, the paving, the runways, their paint
    float field = smoothstep(0.17, 0.02, near) * mix(0.70, 0.40, night); c = mix(vG * 0.72, vec3(0.085, 0.095, 0.060), 0.35); a = field;
    float t1 = smoothstep(e, -e, tx), t2 = smoothstep(e, -e, ap), t3 = smoothstep(e, -e, rw), t4 = smoothstep(e, -e, rw - 0.016);
    c = mix(c, vec3(0.105, 0.105, 0.10), t1); c = mix(c, vec3(0.185, 0.18, 0.168), t2); c = mix(c, vec3(0.25, 0.245, 0.23), t4); c = mix(c, vec3(0.040, 0.042, 0.047), t3); c = mix(c, vec3(0.62), mark.x * t3); a = max(a, max(t1, max(t2, t4)));
    if (night > 0.01) { li += vec3(1.0, 0.74, 0.42) * 0.30 * smoothstep(0.10, -0.06, ap); float tl = length(vec2(row(q.x, 0.06), abs(abs(q.y + 0.17) - 0.02))); li += vec3(0.10, 0.28, 1.0) * step(abs(q.x), 0.74) * exp(-tl * tl / (e * e + 0.00004)) * 0.7 * smoothstep(0.03, 0.012, e); }
    a *= open; o = vec4(finish(c * L + li * night * (1.0 - gone)) * a, a);
    float lum = clamp(dot(li, vec3(0.4)) * night, 0.0, 1.0) * open * (1.0 - gone); o.rgb += finish(li * night) * lum * 0.4;
  }
  // ---- the disc, seen from afar: white with a bright rim and a thin dark edge by day, a warm light by night
  float k = 1.0 - open, big = smoothstep(2.0, 4.0, rm / px);
  if (k > 0.003 || vM.w > 0.003) {
    vec2 sh = vL.xy / max(length(vL.xy), 1e-3) * min(length(vL.xy), 0.7) * rm * 0.35;
    float disc = clamp((rm - r) / px + 0.5, 0.0, 1.0), in_ = clamp((rm * 0.66 - r) / px + 0.5, 0.0, 1.0) * big;
    float edge = smoothstep(rm + 1.9 * px, rm, r) * 0.50 + 0.30 * smoothstep(rm * 1.5 + px, rm * 0.7, length(vQ + sh));
    vec3 dc = mix(vec3(0.985), mix(vec3(0.72, 0.77, 0.83), tint * 0.70, vK.w), in_); dc = mix(dc, w, vK.w * (1.0 - in_) * 0.92);
    vec4 dy = vec4(dc * disc, max(disc, edge * (1.0 - disc)));
    float g = max(1.0 - r / (rm * 3.2 + 1.5 * px), 0.0); vec3 warm = mix(vec3(1.0, 0.70, 0.36), tint, vK.w * 0.9);
    vec4 nt = vec4(mix(warm, vec3(1.0, 0.93, 0.80), 0.80 * smoothstep(rm, rm * 0.15, r)) * mix(disc, exp(-r * r / (rm * rm) * 1.3), 0.6) + warm * g * g * g * 0.50, disc * 0.6);
    vec4 m = mix(dy, nt, night); m = mix(m, vec4(vec3(1.0, 0.22, 0.12) * m.a, m.a), red * 0.9); m = mix(m, vec4(vec3(0.055, 0.05, 0.055) * disc, disc * 0.85), gone);
    m *= max(k, 0.0); o = m + o * (1.0 - m.a);
    // the flash as it lights up: a ring that runs out
    float fl = vM.w * smoothstep(0.35, 0.0, abs(r / (rm * 3.2) - 1.15 + vM.w)) * 0.55 + vM.w * g * g * 0.8; o.rgb += mix(vec3(1.0, 0.93, 0.80), tint, vK.w) * fl;
  }
  // ---- closed: a small red cross
  if (gone > 0.0) {
    vec2 c = vec2(vQ.x + vQ.y, vQ.y - vQ.x) * 0.70711; float R = vK.y, w1 = max(R * 0.17, 0.75 * px), s = min(max(abs(c.x) - w1, abs(c.y) - R), max(abs(c.y) - w1, abs(c.x) - R));
    float x = clamp(0.5 - s / px, 0.0, 1.0) * gone, u = clamp(1.6 - s / px, 0.0, 1.0) * gone * 0.45; o = mix(o, vec4(0.0, 0.0, 0.0, 1.0), u * (1.0 - x)); o = mix(o, vec4(0.96, 0.16, 0.10, 1.0), x);
  }
  // ---- the picked one: a ring in three parts, turning slowly
  if (vK.z > 0.0) {
    float R = vK.z, w1 = max(1.0 * px, R * 0.045), a = atan(vQ.y, vQ.x) + uTime * 0.35, arc = smoothstep(0.0, 0.06, 0.40 - abs(fract(a / 6.2831853 * 3.0) - 0.5));
    float x = clamp((w1 - abs(r - R)) / px + 0.5, 0.0, 1.0) * arc, u = smoothstep(4.5 * px + w1, 0.0, abs(r - R)) * 0.35;
    o = mix(o, vec4(0.55, 0.93, 1.0, 1.0), x); o.rgb += vec3(0.25, 0.75, 1.0) * u * (1.0 - x) * mix(1.0, 0.4, day);
  }
  gl_FragColor = o * (vC.a * uA);
}` });
  // its square: two triangles, or in a headset one larger round it
  const square = PAGE ? [[-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3]] : [[-1, -1, 0, 3, -1, 0, -1, 3, 0], [0, 1, 2]];
  mesh('airports', geo(square[0], square[1], N, ['aP', 'aN', 'aV', 'aS', 'aC', 'aF']), ground, 6.2);

  // ================= the towers: a shaft in three steps with a crown and a mast (the hubs), a plain one (the others) =================
  const HUBS = PAGE ? 340 : 160;
  const TFS = `
varying vec3 vP, vV, vN, vT; varying vec4 vC, vU;   // vU: across the face and up the tower in the globe's units, its half width, its height
void main() {
  vec3 n = normalize(vN), v = normalize(vV), p = normalize(vP); float mu = dot(p, uSun), night = smoothstep(0.12, -0.06, mu);
  vec3 tint = vC.rgb * vC.rgb; tint = mix(vec3(dot(tint, vec3(0.30, 0.55, 0.15))), tint, 0.80 + 0.20 * night); float alive = 1.0 - smoothstep(0.35, 0.9, vT.x), red = clamp(vT.x / 0.3, 0.0, 1.0) * alive, up = clamp(vU.y / vU.w, 0.0, 1.0);
  // floors and windows, each as fine as the picture can carry; every eighth floor a brighter band
  float fh = 0.0008, fy = vU.y / fh, wy = fwidth(fy), few = 1.0 - smoothstep(0.30, 0.85, wy), fx = vU.x / vU.z * 4.5, wx = fwidth(fx), fine = few * (1.0 - smoothstep(0.30, 0.8, wx));
  float slab = mix(0.80, smoothstep(0.5 + 0.8 * wy, 0.5 - 0.8 * wy, abs(fract(fy) - 0.5) + mix(0.08, 0.16, night)), few);
  float pane = mix(0.80, smoothstep(0.5, 0.5 - 1.2 * wx, abs(fract(fx) - 0.5) + mix(0.04, 0.10, night)), fine);
  float by = fy / 8.0, wb = fwidth(by), band = mix(0.16, smoothstep(mix(0.035, 0.07, night) + wb, mix(0.035, 0.07, night) - wb * 0.2, abs(fract(by) - 0.5)), 1.0 - smoothstep(0.05, 0.19, wb));
  float lamp = hash1(floor(fy) * 7.31 + floor(fx) * 3.17 + vT.y * 91.0), on = mix(0.66, step(0.34, lamp) * (0.55 + 0.9 * lamp), fine);
  float rib = smoothstep(0.86, 0.97, abs(vU.x / vU.z));
  // glass: what lies round it mirrored (the ground, the pale horizon, the sky), brighter towards its edge, tinted; the sun
  // on its frames and its glint; behind it the lit rooms
  float nl = max(dot(n, uSun), 0.0), fr = 0.05 + 0.95 * pow(1.0 - max(dot(n, v), 0.0), 4.0), roof = step(vT.z, -0.5);
  vec3 bend = (vec3(hash1(floor(fy * 0.5) + vT.y * 13.0), hash1(floor(fy * 0.5) + vT.y * 29.0), 0.5) - 0.5) * 0.10 * few, R = reflect(-v, normalize(n + bend + cross(p, n) * (vU.x / vU.z) * 0.22)), h = normalize(uSun + v);
  vec3 sun = sunLight(mu + 0.25 * vU.y), sky = skyLight(mu); float ry = dot(R, p);
  vec3 env = mix(mix(sky * vec3(0.55, 0.62, 0.66) + sun * 0.10, sky * 1.25 + sun * 0.17, smoothstep(-0.55, 0.0, ry)), sky * vec3(0.55, 0.85, 1.25), smoothstep(0.02, 0.60, ry)) * (0.80 + 1.0 * pow(max(dot(R, uSun) * 0.5 + 0.5, 0.0), 5.0));
  float glassy = slab * pane * (1.0 - roof); vec3 frame_ = mix(vec3(0.12), tint * 0.6, mix(0.85, 0.40, few));
  vec3 c = mix(frame_, tint * 0.10 + 0.004, glassy) * (sun * nl * 0.75 + sky * 0.95) + env * mix(mix(vec3(0.62), tint * 1.25 + 0.10, mix(0.80, 0.30, few)), vec3(1.0), fr) * (0.80 + 0.20 * fr) * glassy + tint * 0.02 * roof;
  float gl = pow(max(dot(normalize(n + bend * 0.5), h), 0.0), 260.0); c += sun * gl * 2.2 * glassy;
  c += tint * (0.02 + 0.70 * band + 0.55 * rib) * (1.0 - night) * (0.6 + 0.6 * up) * alive;
  vec3 room = mix(tint, vec3(1.0, 0.80, 0.52), 0.16) * slab * pane * on * (0.55 + 0.65 * up) + tint * (band * 0.95 + rib * 0.40) * (0.5 + 0.7 * up);
  c += room * (1.0 - roof) * alive * mix(0.10, 1.15, night) * vC.a; c = mix(c, c * 0.25 + vec3(0.55, 0.035, 0.02) * (0.3 + 0.7 * slab), red * 0.85); c *= mix(0.22, 1.0, alive) * mix(1.0, vC.a, 0.6);
  // the crown's lit rim, the mast's red lamp
  c += tint * max(vT.z, 0.0) * 1.3 * mix(0.35, 1.0, night) * alive; if (vN.x > 5.0) c = mix(vec3(0.16) * (sun * 0.35 + sky) + tint * 0.05, vec3(1.0, 0.05, 0.03) * (0.35 + 1.6 * vC.a), smoothstep(0.984, 0.988, up));
  gl_FragColor = vec4(finish(haze(c, p, v, mu, vU.y)), uA);
}`;
  // a: the corner's angle in turns; y: how high (0 to 1); r: how wide. position: (x, y, z) about the shaft; aE: the face's
  // normal's angle, across the face, a lid (1) or the crown's rim (2) or the mast (3)
  function shaft(sides, steps, mast) {
    const p = [], e = [], x = []; let n = 0; const T = Math.PI * 2 / sides, half = Math.cos(T / 2);
    const quad = (y0, r0, y1, r1, k, kind) => { const a0 = (k - 0.5) * T, a1 = (k + 0.5) * T, w0 = r0 / half, w1 = r1 / half; for (const [a, y, r, s] of [[a0, y0, w0, -1], [a1, y0, w0, 1], [a0, y1, w1, -1], [a1, y1, w1, 1]]) { p.push(Math.cos(a) * r, y, Math.sin(a) * r); e.push(k * T, s, kind); } x.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); n += 4; };
    for (let i = 0; i < steps.length; i++) {
      const [y0, r0, y1, r1, kind] = steps[i]; for (let k = 0; k < sides; k++) quad(y0, r0, y1, r1, k, kind || 0);
    }
    const [, , yt, rt] = steps[steps.length - 1]; const b = n; p.push(0, yt, 0); e.push(0, 0, 1); n++; for (let k = 0; k < sides; k++) { const a = (k - 0.5) * T; p.push(Math.cos(a) * rt / half, yt, Math.sin(a) * rt / half); e.push(0, 0, 1); n++; } for (let k = 0; k < sides; k++) x.push(b, b + 1 + (k + 1) % sides, b + 1 + k);
    if (mast) for (let k = 0; k < 3; k++) { const a0 = k * T * sides / 3, a1 = (k + 1) * T * sides / 3; for (const [a, y, r] of [[a0, yt, 0.075], [a1, yt, 0.075], [a0, 1, 0.022], [a1, 1, 0.022]]) { p.push(Math.cos(a) * r, y, Math.sin(a) * r); e.push((a0 + a1) / 2, 0, 3); } x.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); n += 4; }
    return { p, e, x };
  }
  const HUB = PAGE ? shaft(6, [[-0.02, 1, 0.60, 0.92], [0.60, 0.92, 0.602, 0.78, 1], [0.602, 0.78, 0.84, 0.73], [0.84, 0.73, 0.842, 0.58, 1], [0.842, 0.58, 0.935, 0.55], [0.935, 0.62, 0.950, 0.62, 2]], true)
    : shaft(4, [[-0.02, 1, 0.70, 0.90], [0.70, 0.90, 0.702, 0.70, 1], [0.702, 0.70, 0.94, 0.64]], true);
  const PLAIN = PAGE ? shaft(4, [[-0.05, 1, 1, 0.82]], false) : { p: [-1, -0.05, 0, 1, -0.05, 0, -1, 1, 0, 1, 1, 0], e: [0, -1, 9, 0, 1, 9, 0, -1, 9, 0, 1, 9], x: [0, 1, 2, 2, 1, 3] };
  const tower = (from, hubs) => mat(hubs ? 'towers' : 'small towers', { uniforms: nu({}), defines: hubs ? {} : { FROM: from }, side: THREE.DoubleSide, vs: HEAD + `
attribute vec3 aE; varying vec3 vP, vV, vN, vT; varying vec4 vC, vU;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vP = vV = vN = vT = vec3(0.0); vC = vU = vec4(0.0);
#ifdef FROM
  if (gl_InstanceID < FROM) return;
#endif
  Port o = port(); float h = towerH(o.iso); if (h < 0.0006) return;
  vec3 p = aP.xyz, e, n; frame(p, e, n); float a = aS.y * 6.2831853, cs = cos(a), sn = sin(a), w; vec3 x = e * cs + n * sn, z = n * cs - e * sn, B = p * (1.0 + aP.w); w = towerW(length(uEye - B)) * smoothstep(0.0, 0.012, h);
  if (aE.z > 8.0) { vec3 v = normalize(uEye - B); x = normalize(cross(p, v)); z = v; }
  vec3 P = B + (x * position.x + z * position.z) * w + p * position.y * h;
  // its colour: from the ramp's low end at its foot to its own at its top
  float y = clamp(position.y, 0.0, 1.0), low = mix(0.74, 1.0, y); vec3 c = o.col;
  c = mix(c, degRamp(aV.x * low), uWDeg * (1.0 - o.reached)); c = mix(c, btwRamp(aV.y * low), uWBtw * (1.0 - o.reached)); c = mix(c, uPal[int(aC.x + 0.5)], uWComm);
  vC = vec4(c, o.bright); vT = vec3(o.r, aS.y, aE.z > 1.5 && aE.z < 2.5 ? 1.0 : aE.z > 0.5 && aE.z < 1.5 ? -1.0 : 0.0); vU = vec4(aE.y * w * length(position.xz) * 0.866, y * h, w * 0.8, h);
  vN = aE.z > 8.0 ? z * 0.8 + x * aE.y * 0.6 : aE.z > 0.5 && aE.z < 1.5 ? p : x * cos(aE.x) + z * sin(aE.x);
  if (aE.z > 2.5 && aE.z < 8.0) { float k = smoothstep(0.10, 0.16, h); P = B + (x * position.x + z * position.z) * w * k + p * mix(0.94, position.y, k) * h; vN = vec3(9.0, 0.0, 0.0); vC.a = 0.25 + 0.75 * beacon(); }
  vP = P; vec4 q = modelMatrix * vec4(P, 1.0); vV = uEye - P; gl_Position = projectionMatrix * viewMatrix * q;
}`, fs: TFS });
  const towerGeo = (s, n) => { const g = geo(s.p, s.x, n, ['aP', 'aV', 'aS', 'aC', 'aF']); g.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(s.e), 3)); return g; };
  const hubs = mesh('towers', towerGeo(HUB, HUBS), tower(0, true), 3), small = mesh('small towers', towerGeo(PLAIN, N), tower(HUBS, false), 3);

  // ================= the hubs' long shadows on the ground, and their beacons' red haloes =================
  const SN = PAGE ? 10 : 4, sp = [], sx = [];
  for (let k = 0; k <= SN; k++) { sp.push(k / SN, -1, 0, k / SN, 1, 0); if (k < SN) sx.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 2, 2 * k + 1, 2 * k + 3); }
  { const b = sp.length / 3; sp.push(-1, -1, 1, 1, -1, 1, -1, 1, 1, 1, 1, 1); sx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const shade = mat('tower shadows', { uniforms: nu({}), more: OVER, side: THREE.DoubleSide, vs: HEAD + `
varying vec4 vX;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vX = vec4(0.0);
  Port o = port(); float h = towerH(o.iso); vec3 p = aP.xyz, P; if (h < 0.004) return;
  if (position.z < 0.5) {
    float mu = dot(p, uSun), day = smoothstep(0.03, 0.16, mu); if (day <= 0.0) return;
    vec3 s = normalize(p * mu - uSun); float w = towerW(length(uEye - p)), L = atan(h * sqrt(max(1.0 - mu * mu, 0.0)) / (mu + h)), t = position.x * min(L, 0.45);
    vec3 q = p * cos(t) + s * sin(t), sd = cross(q, s); float soft = w * 0.9 + t * 0.045;
    P = q * (1.0 + max(textureLod(tFlow, q, 0.0).b * 0.05, aP.w * (1.0 - position.x)) + 0.0010) + sd * position.y * (w * mix(1.0, 0.6, position.x) + soft);
    vX = vec4(position.y, position.x, day * o.iso * w / (w + 0.55 * soft), 0.0);
  } else {
    float k = smoothstep(0.10, 0.16, h); if (k <= 0.0) return;
    P = p * (1.0 + aP.w + h); vec3 v = uEye - P; float d = length(v); v /= d; vec3 a = normalize(cross(vec3(0.0, 1.0, 0.0), v)), b = cross(v, a);
    P += (a * position.x + b * position.y) * max(5.0 * uPx.y * d, 0.0045) + v * 0.004; vX = vec4(position.xy, k * (0.10 + 0.90 * beacon()), 1.0);
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.0);
}`, fs: `
varying vec4 vX;
void main() {
  if (vX.w > 0.5) { float g = max(1.0 - length(vX.xy), 0.0); gl_FragColor = vec4(vec3(1.0, 0.13, 0.08) * g * g * g * vX.z * uA, 0.0); return; }
  float q = 1.0 - vX.x * vX.x, a = q * q * vX.z * smoothstep(1.0, 0.55, vX.y) * 0.85 * uA; gl_FragColor = vec4(0.0, 0.004 * a, 0.012 * a, a);
}` });
  const shadows = mesh('tower shadows', geo(sp, sx, HUBS, ['aP', 'aV', 'aS', 'aC', 'aF']), shade, 1.5);

  // ================= the hubs' buildings, when you lean in: terminals with their piers, a control tower =================
  const BOX = [   // [x, y, half length, half depth, height, how large the airport must be]: in the airfield's own size, along its main runway
    [0, 0.012, 0.21, 0.022, 0.050, 0], [-0.12, -0.045, 0.012, 0.045, 0.030, 0.25], [0.02, -0.045, 0.012, 0.045, 0.030, 0.32], [0.16, -0.045, 0.012, 0.045, 0.030, 0.42],
    [-0.05, 0.062, 0.012, 0.040, 0.030, 0.5], [0.09, 0.062, 0.012, 0.040, 0.030, 0.5], [0.27, 0.05, 0.032, 0.028, 0.034, 0.3], [0.245, -0.03, 0.0085, 0.0085, 0.150, 0], [0.245, -0.03, 0.017, 0.017, 0.030, 0]];
  const bp = [], be = [], bx = []; BOX.forEach(([x, y, a, b, h, k], i) => {
    const y0 = i === 8 ? 0.145 : 0; let n = bp.length / 3;   // (the last is the control tower's cab, on its shaft)
    for (const [u, w, nx, ny] of [[[-1, -1], [1, -1], 0, -1], [[1, -1], [1, 1], 1, 0], [[1, 1], [-1, 1], 0, 1], [[-1, 1], [-1, -1], -1, 0]]) {
      for (const [c, z] of [[u, 0], [w, 0], [u, 1], [w, 1]]) { bp.push(x + c[0] * a, y + c[1] * b, y0 + z * h); be.push(nx, ny, 0, k); } bx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); n += 4;
    }
    for (const [u, w] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { bp.push(x + u * a, y + w * b, y0 + h); be.push(0, 0, 1, k); } bx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
  });
  const house = mat('terminals', { uniforms: nu({}), side: THREE.DoubleSide, more: { transparent: true }, vs: HEAD + `
attribute vec4 aE; varying vec3 vP, vV, vN; varying vec4 vX;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vP = vV = vN = vec3(0.0); vX = vec4(0.0);
  vec3 p = aP.xyz, B = p * (1.0 + aP.w + 0.0004); float d = length(uEye - B), F = aS.z, z = sqrt(aV.z), open = smoothstep(8.0, 16.0, F / (uPx.y * d)) * step(0.999, uReveal * 1.12 / (aS.x + 0.12));
  Port o = port(); open *= 1.0 - smoothstep(0.002, 0.015, towerH(o.iso)); if (open <= 0.0 || aE.w > z || o.iso < 0.5) return;
  float ang = fract(aS.w) * 3.14159265, cs = cos(ang), sn = sin(ang); vec3 up = normalize(aN), e, n; frame(up, e, n);
  vec3 x = e * cs + n * sn, y = n * cs - e * sn, P = B + (x * position.x + y * position.y) * F + p * (position.z * open * F - 0.0002);
  vP = P; vV = uEye - P; vN = x * aE.x + y * aE.y + up * aE.z; vX = vec4(position.xyz, o.r); if (abs(aE.x) > 0.5) vX.x = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P + normalize(vV) * 0.0013, 1.0);   // (the airfield's own step towards the eye)
}`, fs: `
varying vec3 vP, vV, vN; varying vec4 vX;
void main() {
  vec3 n = normalize(vN), v = normalize(vV), p = normalize(vP); float mu = dot(p, uSun), night = smoothstep(0.10, -0.06, mu), wall = 1.0 - smoothstep(0.3, 0.6, dot(n, p));
  float cab = step(0.145, vX.z) * wall, fz = vX.z / 0.0125, w = fwidth(fz), glass = mix(0.5, smoothstep(0.30 + w, 0.30 - w, abs(fract(fz) - 0.5)), 1.0 - smoothstep(0.4, 1.0, w)) * wall; glass = max(glass, cab);
  vec3 alb = mix(vec3(0.52, 0.53, 0.54), vec3(0.07, 0.10, 0.13), glass), sun = sunLight(mu), sky = skyLight(mu);
  vec3 c = alb * (sun * max(dot(n, uSun), 0.0) + sky * (0.65 + 0.35 * dot(n, p))) + glass * sky * 0.35 * (0.2 + pow(1.0 - max(dot(n, v), 0.0), 3.0));
  float lamp = 0.55 + 0.7 * hash1(floor(vX.x * 60.0) + floor(fz) * 9.0); c += night * (1.0 - smoothstep(0.35, 0.9, vX.w)) * (vec3(1.0, 0.76, 0.44) * glass * lamp * 1.7 + vec3(0.17, 0.125, 0.075) * (0.6 + 0.4 * dot(n, p)) + vec3(0.35, 0.8, 1.0) * cab * 0.6);
  gl_FragColor = vec4(finish(haze(c, p, v, mu, 0.0)), uA);
}` });
  const hg = geo(bp, bx, PAGE ? 420 : 140, ['aP', 'aN', 'aV', 'aS', 'aC', 'aF']); hg.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(be), 4));
  const houses = mesh('terminals', hg, house, 6.3);

  // ================= what the story and the panel ask =================
  const grow = (x, h) => { const u = Math.min(1, Math.max(0, x * 1.3 - 0.3 * h)); return u * u * (3 - 2 * u); };
  const tall = i => (NU.uIso.value > -0.5 && Math.abs(NET.comm[i] - NU.uIso.value) > 0.5 ? 0 : 0.4 * (NET.deg[i] / NET.maxDeg * grow(W.H.deg, D.h[i]) + NET.btw[i] / NET.maxBtw * grow(W.H.btw, D.h[i])));
  function closed(r) { let n = 0; const a = AT.aF.array; for (let k = 0; k < N; k++) { const v = r[D.ord[k]] ? 1 : 0; if (a[4 * k + 2] !== v) { a[4 * k + 2] = v; n++; } } if (n) AT.aF.needsUpdate = true; }
  function onPath(path) { const a = AT.aF.array; for (let k = 0; k < N; k++) a[4 * k + 3] = 0; if (path) path.forEach((i, k) => { a[4 * D.rank[i] + 3] = k + 1; }); AT.aF.needsUpdate = true; }
  // the airport nearest a ray (a THREE.Raycaster, world coordinates): the ray's angle to its place on the ground or to its
  // tower, whichever is nearer; big hubs win ties; none behind the globe
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _m = new THREE.Matrix4();
  function pick(ray) {
    _m.copy(W.set.group.matrixWorld).invert(); const o = _o.copy(ray.ray.origin).applyMatrix4(_m), d = _d.copy(ray.ray.direction).transformDirection(_m);
    const { P, deg, maxDeg } = NET, up = W.H.deg + W.H.btw > 0.002, oo = o.x * o.x + o.y * o.y + o.z * o.z, reach = 0.026, bias = up ? 0.0015 : 0.005; let best = -1, bs = Infinity;
    for (let i = 0; i < N; i++) {
      const px = P[3 * i], py = P[3 * i + 1], pz = P[3 * i + 2], h = up ? tall(i) : 0;
      if (px * o.x + py * o.y + pz * o.z < (h > 0.01 ? 1 - Math.sqrt(2 * h) * 0.9 : 1)) continue;
      // the point of the tower (its foot to its top) nearest the ray
      const r0 = 1 + W.gh[i] + 0.0015; let r = r0;
      if (h > 0.004) { const pd = px * d.x + py * d.y + pz * d.z, po = px * o.x + py * o.y + pz * o.z, od = o.x * d.x + o.y * d.y + o.z * d.z, q = 1 - pd * pd; r = q > 1e-6 ? Math.min(r0 + h, Math.max(r0, (po - pd * od) / q)) : r0 + h; }
      const vx = px * r - o.x, vy = py * r - o.y, vz = pz * r - o.z, t = vx * d.x + vy * d.y + vz * d.z; if (t <= 0) continue;
      const vv = vx * vx + vy * vy + vz * vz, ang = Math.sqrt(Math.max(0, vv - t * t)) / t; if (ang > reach) continue;
      const sc = ang - bias * Math.sqrt(deg[i] / maxDeg); if (sc >= bs) continue;
      if (h > 0.01) { const ov = o.x * vx + o.y * vy + o.z * vz; if (-ov > 0 && -ov < vv && oo - ov * ov / vv < 0.999) continue; }   // (its foot over the horizon, and this point of it behind the globe)
      bs = sc; best = i;
    }
    return best;
  }
  function update(S) {
    NETGL.update(NU, S); uSel.value = S.world_x > 0.5 ? S.world_sel : -1;
    group.visible = S.world_nodes > 0.0001 || S.world_degh + S.world_btwh > 0.002;
    hubs.visible = small.visible = shadows.visible = S.world_degh + S.world_btwh > 0.002;
  }
  return { group, update, look: () => { houses.visible = W.dist < 1.7; }, closed, onPath, tall, pick };
};

PORTS.D = {};
PORTS.prep = (() => {
  const { NET } = AIRNET, { N, P, deg, btw, maxDeg, maxBtw } = NET, D = PORTS.D; let step = 0, tri = 0, i0 = 0, cells = null, nrm = null, size = null;
  const G = 48, key = (x, y, z) => ((x + 1) * G | 0) * 10000 + ((y + 1) * G | 0) * 100 + ((z + 1) * G | 0);
  return ms => {
    const t0 = performance.now(), late = () => performance.now() - t0 > ms;
    if (step === 0) {   // their order, the busiest or most central first
      const w = i => Math.max(deg[i] / maxDeg, btw[i] / maxBtw); D.ord = Array.from({ length: N }, (_, i) => i).sort((a, b) => w(b) - w(a) || a - b); D.rank = new Int32Array(N); D.ord.forEach((i, k) => { D.rank[i] = k; });
      D.h = new Float32Array(N); for (let i = 0; i < N; i++) D.h[i] = NETGL.h1(i);
      nrm = Float32Array.from(P); cells = new Map(); for (let i = 0; i < N; i++) { const k = key(P[3 * i], P[3 * i + 1], P[3 * i + 2]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); }
      step = 1; return false;
    }
    if (step === 1) {   // how the ground lies under each: the slope of the drawn ground's triangle it stands on
      const g = LG.L.mesh; if (g) {
        const p = g.getAttribute('position').array, h = g.getAttribute('aH').array, x = g.index.array, m = x.length / 3, e = 0.003;
        const det = (px, py, pz, a, b) => px * (p[a + 1] * p[b + 2] - p[a + 2] * p[b + 1]) + py * (p[a + 2] * p[b] - p[a] * p[b + 2]) + pz * (p[a] * p[b + 1] - p[a + 1] * p[b]);
        for (; tri < m; tri++) {
          if (!(tri & 511) && late()) return false;
          const a = 3 * x[3 * tri], b = 3 * x[3 * tri + 1], c = 3 * x[3 * tri + 2], f = (k, q) => ((q + 1) * G | 0);
          const x0 = f(0, Math.min(p[a], p[b], p[c]) - e), x1 = f(0, Math.max(p[a], p[b], p[c]) + e), y0 = f(0, Math.min(p[a + 1], p[b + 1], p[c + 1]) - e), y1 = f(0, Math.max(p[a + 1], p[b + 1], p[c + 1]) + e), z0 = f(0, Math.min(p[a + 2], p[b + 2], p[c + 2]) - e), z1 = f(0, Math.max(p[a + 2], p[b + 2], p[c + 2]) + e);
          for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) for (let k = z0; k <= z1; k++) {
            const l = cells.get(i * 10000 + j * 100 + k); if (!l) continue;
            for (const q of l) {
              const px = P[3 * q], py = P[3 * q + 1], pz = P[3 * q + 2], u = det(px, py, pz, b, c), v = det(px, py, pz, c, a), w = det(px, py, pz, a, b);
              if (u < 0 || v < 0 || w < 0 || u + v + w <= 0 || px * p[a] + py * p[a + 1] + pz * p[a + 2] < 0) continue;
              const ra = 1 + h[a / 3], rb = 1 + h[b / 3], rc = 1 + h[c / 3], ex = p[b] * rb - p[a] * ra, ey = p[b + 1] * rb - p[a + 1] * ra, ez = p[b + 2] * rb - p[a + 2] * ra, gx = p[c] * rc - p[a] * ra, gy = p[c + 1] * rc - p[a + 1] * ra, gz = p[c + 2] * rc - p[a + 2] * ra;
              const nx = ey * gz - ez * gy, ny = ez * gx - ex * gz, nz = ex * gy - ey * gx, s = (nx * px + ny * py + nz * pz < 0 ? -1 : 1) / (Math.hypot(nx, ny, nz) || 1); nrm[3 * q] = nx * s; nrm[3 * q + 1] = ny * s; nrm[3 * q + 2] = nz * s;
            }
          }
        }
      }
      cells = null; size = new Float32Array(N); step = 2; return false;
    }
    if (step === 2) {   // each airfield's size: larger for the hubs, less where a busier one lies close by
      for (; i0 < N; i0++) {
        if (!(i0 & 31) && late()) return false;
        const i = D.ord[i0], x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2]; let f = 0.0026 + 0.0024 * Math.sqrt(deg[i] / maxDeg);
        for (let k = 0; k < i0; k++) { const j = D.ord[k], c = x * P[3 * j] + y * P[3 * j + 1] + z * P[3 * j + 2]; if (c < 0.9999) continue; const d = Math.sqrt(2 - 2 * c); if (d < 1.25 * size[j]) { f = 0; break; } f = Math.min(f, Math.max(0.42 * d, 0.95 * d - size[j])); }   // (one inside another's field stays a disc)
        size[i] = f;
      }
      const lmax = Math.log1p(maxDeg), rng = AIRNET.mulberry(11), gh = ARCS.make({}).gh;
      D.P = new Float32Array(4 * N); D.N = new Float32Array(3 * N); D.V = new Float32Array(4 * N); D.S = new Float32Array(4 * N); D.C = new Float32Array(2 * N); D.F = new Uint8Array(4 * N);
      D.ord.forEach((i, k) => {
        for (let c = 0; c < 3; c++) { D.P[4 * k + c] = P[3 * i + c]; D.N[3 * k + c] = nrm[3 * i + c]; } D.P[4 * k + 3] = gh[i];
        D.V.set([Math.log1p(deg[i]) / lmax, Math.sqrt(btw[i] / maxBtw), deg[i] / maxDeg, btw[i] / maxBtw], 4 * k);
        // the wave they light up in: round the globe from the Pacific eastwards, the large ones a little ahead of it
        const w = (((NET.lon[i] + 170) % 360 + 360) % 360) / 360, turn = 0.86 * w + 0.14 * rng() - 0.10 * Math.sqrt(deg[i] / maxDeg), n = deg[i] < 9 ? 1 : deg[i] < 40 ? 2 : deg[i] < 110 ? 3 : 4;
        D.S.set([Math.min(1, Math.max(0, turn)), D.h[i], size[i], n + 0.998 * rng()], 4 * k); D.C[2 * k] = NET.comm[i]; D.C[2 * k + 1] = i; D.F[4 * k] = NET.rndFlag[i]; D.F[4 * k + 1] = NET.wave[i];
      });
      nrm = size = null; step = 3;
    }
    return true;
  };
})();
