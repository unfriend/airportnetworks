// The airports (src/SPEC.md): each a small bead of light, a pearl by day and warm white by night, that gives way to a tiny
// airfield as you lean in; over it a slender needle of glass as high as the airport's routes, or its betweenness; the
// needles' shadows and beacons; the ring round the picked one; the flare, the ring of light over the ground and the red cross
// of a closing one; and the picking. The ten first needles are broad and bright, the next hundred slimmer, the rest faint. The airfields and their buildings lie on the ground, under the clouds; the beads shine through thin ones. The
// colours, who is closed and the sizes in pixels are the network's own (NETGL, sets/routes.js).
//   PORTS(W) -> { group, update, look, closed, onPath, tall(i), pick(ray) }
// Every part is drawn by instances in one order, the busiest airport first (PORTS.D.ord), so a part for the hubs alone is
// the same buffers with fewer instances.
const PORTS = W => {
  const TALL = 0.35, EDGE = [-0.025, 0.095], RING = { of: 50, n: AIRNET.NET.maxDeg / 50 };   // the tallest tower, radii; over which looks along the ground towers come up at the globe's edge; a tower's rings, one for so many routes
  const { NET } = AIRNET, { PAGE, mat } = W, D = PORTS.D, { N } = NET, NU = NETGL.make(W), group = new THREE.Group();
  const OVER = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const inst = (a, w) => new THREE.InstancedBufferAttribute(a, w);
  const AT = { aP: inst(D.P, 4), aN: inst(D.N, 3), aV: inst(D.V, 4), aS: inst(D.S, 4), aC: inst(D.C, 4), aF: inst(D.F.slice(), 1) };
  const uSel = { value: -1 }, uTall = { value: TALL }, nu = u => Object.assign({ uSel, uTall }, NU, u);
  const geo = (pos, idx, n, names) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); if (idx) g.setIndex(idx);
    for (const k of names) g.setAttribute(k, AT[k]); g.instanceCount = n; return g;
  };
  const mesh = (name, g, m, order) => { const o = new THREE.Mesh(g, m); o.name = name; o.renderOrder = order; o.frustumCulled = false; group.add(o); return o; };
  // what every airport's program reads: aP its place and its ground's height, aN the ground's slope there; aV how many
  // routes (log), how central (root), both again as shares of the largest; aS its turn to light up, its own number, its
  // airfield's size, its runways (1 to 4) and their direction (0 to 1); aC its community, its index, its standing
  // among the towers by routes and by betweenness (1 the ten first, 0 from the five hundredth on); aF its place on
  // the path (1 the first, 0 none)
  const HEAD = NETGL.GLSL + `
attribute vec4 aP, aV, aS; attribute float aF; attribute vec3 aN; attribute vec4 aC; uniform float uSel, uTall;
struct Port { vec3 col; float bright, r, off, left, iso, reached; };
Port port() {
  Port o; o.col = mix(vec3(0.80, 0.90, 1.0), degRamp(aV.x), uWDeg); o.col = mix(o.col, btwRamp(aV.y), uWBtw); o.col = mix(o.col, uPal[int(aC.x + 0.5)], uWComm);
  o.reached = step(0.5, aF) * clamp((uPathProg - aF + 1.35) / 0.35, 0.0, 1.0) * uFocus;
  o.col = mix(o.col, vec3(0.74, 0.68, 1.0), o.reached); o.bright = mix(1.0, 0.26 + 0.98 * o.reached, uFocus);
  vec3 q = net(aC.y); o.r = q.x; o.off = q.y; o.left = q.z; o.iso = uIso < -0.5 ? 1.0 : abs(aC.x - uIso) < 0.5 ? 1.0 : 0.0; return o;
}
// a tower's height now: it grows in its own turn
float grow(float x) { float u = clamp(x * 1.3 - 0.3 * aS.y, 0.0, 1.0); return u * u * (3.0 - 2.0 * u); }
float towerH(float iso) { return uTall * (aV.z * grow(uDegH) + aV.w * grow(uBtwH)) * iso; }
// its standing among them now: the ten tallest broad and bright, the next hundred slim and quieter, the rest thin and faint
float first() { return max(aC.z * uDegH, aC.w * uBtwH) / max(max(uDegH, uBtwH), 1e-3); }
// (slimmer as you come near: from afar a tower must be some pixels wide to be seen)
float towerW(float d, float k) { return (0.0008 + 0.0014 * k + 0.0032 * k * k * k * k) * mix(0.42, 1.0, smoothstep(0.10, 1.5, d)) * mix(0.22, 1.0, uTall / ${TALL.toFixed(2)}); }
// (on a page a tower whose foot goes round the edge of the globe sinks and goes with it: left standing, they would bristle
// from the horizon; in a headset the globe is a thing in the room, and what stands on it stays)
float over(vec3 p) { vec3 B = uEye - p * (1.0 + aP.w); return max(uPx.z, smoothstep(${EDGE[0].toFixed(3)}, ${EDGE[1].toFixed(3)}, dot(p, B) / length(B))); }
// a beacon: a soft flash every two seconds
float beacon() { float x = fract(uTime * 0.45 + aS.y * 3.0); return smoothstep(0.0, 0.07, x) * exp(-x * 3.5); }
// it lights up in its turn; and how wide its airfield is in the picture: it comes in on the ground below the bead, and the bead
// gives way once it can be read
float lit() { return clamp((uReveal * 1.12 - aS.x) / 0.12, 0.0, 1.0); }
// (many times life size from afar, or none would be seen; the nearer the viewer, the nearer to its true size)
float field(float d) { return aS.z * mix(0.40, 1.0, smoothstep(0.03, 0.34, d)); }
float wide(float d) { return field(d) / (uPx.y * d); }
void frame(vec3 p, out vec3 e, out vec3 n) { e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0)); n = cross(p, e); }
`;

  // ================= the marks: a bead, by night a warm light; the flash as it lights up; the picked one's ring; a closing =================
  const square = PAGE ? [[-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3]] : [[-1, -1, 0, 3, -1, 0, -1, 3, 0], [0, 1, 2]];   // (a headset's: one triangle round it)
  const marks = mat('airports', { uniforms: nu({}), more: OVER, side: THREE.DoubleSide,
    vs: HEAD + `
varying vec2 vQ, vX; varying vec4 vC, vM, vK; varying vec3 vL;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vQ = vX = vec2(0.0); vC = vM = vK = vec4(0.0); vL = vec3(0.0);
  float x = lit(); vec3 p = aP.xyz, P = p * (1.0 + aP.w + 0.0004), V = uEye - P; float d = length(V); vec3 v = V / d; float f = dot(p, v);
  if (x <= 0.0 || f < -0.02) return;
  Port o = port(); float unit = uPx.y * d, sel = step(abs(aC.y - uSel), 0.5), z = mix(sqrt(aV.z), aV.y, uWBtw), told = max(uWDeg, uWBtw) * uXrm, up = towerH(o.iso);   // (coloured by betweenness, they are as large as that; explore's colours make them larger)
  // it pops up a little too large, with a flash, and settles
  float y = x - 1.0, pop = 1.0 + 2.9 * y * y * y + 1.9 * y * y, flash = smoothstep(0.0, 0.25, x) * (1.0 - smoothstep(0.25, 1.0, x));
  // as it closes it flares, glows while its routes burn back into it, and goes out under a red cross
  float flare = smoothstep(0.0, 0.08, o.r) * (1.0 - 0.45 * smoothstep(0.10, 0.45, o.r)) * (1.0 - smoothstep(0.80, 1.0, o.r)), gone = smoothstep(0.78, 1.0, o.r);
  float rm = max(beadR(d, z) * (1.0 + told * (0.30 + 0.75 * z)) * pop * (1.0 + 0.5 * o.reached) * (1.0 + 0.25 * sel) * (1.0 + 0.45 * o.off), (0.9 + 0.7 * o.off) * uPx.x * d), open = smoothstep(11.0, 26.0, wide(d)) * x;
  float cross_ = gone * (4.8 + 6.2 * z) * unit, rs = max(rm * 1.5 + 3.0 * unit, field(d) * 1.35 * open), glow = 3.2 * rm + 1.5 * unit;
  float Q = max(max(glow * (1.0 + flash + 1.2 * flare), cross_ * 3.0), sel * (rs + 3.0 * unit));
  vec3 e, n; frame(p, e, n); vQ = position.xy * Q; P += e * vQ.x + n * vQ.y;
  // (a picked one, one on the path and one that is closed are seen through the clouds)
  float clear = max(max(sel, o.reached), step(0.01, o.r));
  vC = vec4(o.col, smoothstep(-0.02, 0.16, f) * o.bright * mix(0.10, 1.0, o.iso) * min(x * 3.0, 1.0) * mix(through(P, v), 1.0, clear * 0.85) * (o.r > 0.0 ? 1.0 : mix(0.30, 1.0, o.left) * (1.0 - 0.10 * o.off)));   // (it shines with the routes it still has)
  vM = vec4(rm, uPx.x * d, (1.0 - open) * (1.0 - 0.55 * smoothstep(0.002, 0.02, up)), flash); vK = vec4(flare, gone, sel * rs, clamp(max(uWDeg, max(uWBtw, max(uWComm, o.reached))), 0.0, 1.0));
  vL = vec3(dot(uSun, e), dot(uSun, n), dot(p, uSun)); vX = vec2(cross_, o.off * step(o.r, 0.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P + v * mix(0.0035, 0.0012, open), 1.0);
}`,
    fs: `
varying vec2 vQ, vX; varying vec4 vC, vM, vK; varying vec3 vL;
void main() {
  float r = length(vQ), px = vM.y, rm = vM.x, t = r / rm, night = 1.0 - smoothstep(-0.10, 0.28, vL.z), w = vK.w, big = smoothstep(1.5, 4.0, rm / px);
  vec3 tint = vC.rgb, amber = mix(vec3(1.0, 0.70, 0.36), tint, w * 0.9);
  float edge = max(px, 0.30 * rm), disc = clamp((rm - r) / edge + 0.5, 0.0, 1.0), g = max(1.0 - r / (rm * 3.2 + 1.5 * px), 0.0);
  // by day: a small round bead, warm white with an amber rim, lit from the sun's side, its soft shadow away from it
  float lam = clamp(dot(vec3(vQ / rm, sqrt(max(1.0 - t * t, 0.0))), vL), 0.0, 1.0);
  vec3 dc = mix(mix(vec3(1.0, 0.975, 0.92), tint, w * 0.92), mix(vec3(1.0, 0.74, 0.36), tint * 0.60, w), smoothstep(0.55, 1.10, t)) * mix(1.0, 0.80 + 0.28 * lam, big);
  vec2 q = vQ + vL.xy * rm * 0.8; float sh = 0.55 * exp(-dot(q, q) / (rm * rm * 1.7 + px * px)) * (1.0 - disc);
  vec4 dy = vec4(dc * disc + amber * g * g * g * 0.10, max(disc, sh));
  // by night: a light, whiter than the towns' and set off from their glow by a little dark round it
  vec4 nt = vec4(mix(amber, mix(vec3(1.0, 0.96, 0.88), tint, 0.55 * w), 1.0 - smoothstep(0.55 - 0.35 * w, 1.15, t)) * mix(disc, exp(-t * t * 1.3), 0.45) + amber * g * g * g * 0.42, max(disc * 0.95, 0.62 * exp(-t * t * 0.35) * (1.0 - g * g * 0.4)));
  vec4 o = mix(dy, nt, night) * (vM.z * (1.0 - vK.y));
  o.rgb = mix(o.rgb, (0.15 * o.a + dot(o.rgb, vec3(0.3, 0.6, 0.1))) * ${NETGL.COLD} * 1.45, 0.95 * vX.y);   // (cut off from the rest: cold)
  // the flash as it lights up: a ring that runs out
  o.rgb += mix(vec3(1.0, 0.93, 0.80), tint, w) * vM.w * ((1.0 - smoothstep(0.0, 0.35, abs(r / (rm * 3.2) - 1.15 + vM.w))) * 0.55 + g * g * 0.8);
  // it closes: a flare of red, white at its heart
  if (vK.x > 0.0) { float R = rm * 3.2 + 1.5 * px, l = max(1.0 - r / (R * (1.0 + 1.2 * vK.x)), 0.0); l *= l; o = mix(o, vec4(0.0), 0.7 * vK.x); o += vec4(mix(vec3(0.95, 0.09, 0.04), vec3(1.0, 0.66, 0.42), l * l) * l * 1.35, l * mix(0.8, 0.2, night)) * vK.x; }
  // closed: a red cross where its light was, an ember's glow round it, and the glow of its town gone
  if (vK.y > 0.0) {
    vec2 c = vec2(vQ.x + vQ.y, vQ.y - vQ.x) * 0.70711; float R = vX.x, w1 = max(R * 0.13, 0.65 * px), s = min(max(abs(c.x) - w1, abs(c.y) - R), max(abs(c.y) - w1, abs(c.x) - R));
    float x = clamp(0.5 - s / px, 0.0, 1.0) * vK.y, u = (1.0 - smoothstep(0.3, 2.4, r / R)) * vK.y * mix(0.42, 0.80, night), l = max(1.0 - r / (R * 3.0), 0.0); o = mix(o, vec4(0.0, 0.0, 0.0, 1.0), u); o.rgb += vec3(0.62, 0.07, 0.03) * l * l * vK.y * mix(0.10, 0.34, night); o = mix(o, vec4(0.93, 0.20, 0.11, 1.0), x);
  }
  // the picked one: a ring in three parts, turning slowly
  if (vK.z > 0.0) {
    float R = vK.z, w1 = max(1.0 * px, R * 0.045), a = atan(vQ.y, vQ.x) + uTime * 0.35, arc = smoothstep(0.0, 0.06, 0.40 - abs(fract(a / 6.2831853 * 3.0) - 0.5));
    float x = clamp((w1 - abs(r - R)) / px + 0.5, 0.0, 1.0) * arc, u = (1.0 - smoothstep(0.0, 4.5 * px + w1, abs(r - R))) * 0.35;
    o = mix(o, vec4(0.55, 0.93, 1.0, 1.0), x); o.rgb += vec3(0.25, 0.75, 1.0) * u * (1.0 - x) * mix(0.4, 1.0, night);
  }
  gl_FragColor = o * (vC.a * uA);
}` });
  mesh('airports', geo(square[0], square[1], N, ['aP', 'aV', 'aS', 'aC', 'aF']), marks, 6.2);

  // ================= an airport closes: a ring of light runs out from it over the ground, the wider the busier it was =================
  // its instances: the story's two rows of a hundred, then up to 64 that explore closes at once; drawn only while one runs
  const RS = PAGE ? 72 : 40, RN = 264, rp = [], rx = [], rP = new Float32Array(4 * RN), rK = new Float32Array(3 * RN), ringAt = (k, i, kind) => { for (let c = 0; c < 4; c++) rP[4 * k + c] = D.P[4 * D.rank[i] + c]; rK[3 * k] = i; rK[3 * k + 1] = Math.sqrt(NET.deg[i] / NET.maxDeg); rK[3 * k + 2] = kind; };
  for (let k = 0; k <= RS; k++) { const a = 2 * Math.PI * k / RS; rp.push(Math.cos(a), Math.sin(a), 0, Math.cos(a), Math.sin(a), 1); if (k < RS) rx.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 2, 2 * k + 1, 2 * k + 3); }
  { const { rnd, tgt } = NETGL.rows(); rnd.forEach((i, k) => ringAt(k, i, 0)); tgt.forEach((i, k) => ringAt(100 + k, i, 1)); }
  const ringG = new THREE.InstancedBufferGeometry(); ringG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rp), 3)); ringG.setIndex(rx); ringG.setAttribute('aP', inst(rP, 4)); ringG.setAttribute('aK', inst(rK, 3)); ringG.instanceCount = 200;
  const ringM = mat('closing rings', { uniforms: nu({}), more: OVER, side: THREE.DoubleSide, vs: NETGL.GLSL + `
attribute vec4 aP; attribute vec3 aK; varying vec3 vX;   // aK: the airport's index, the root of its share of the most routes, which row (0 random, 1 the most central, 2 explore's)
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vX = vec3(0.0);
  int k = int(aK.x + 0.5); vec4 n = state(k, 0) * 255.0, a = state(k, 2);
  float r = aK.z < 0.5 ? turn(uRnd, (n.x - 1.0) / 99.0, ${NETGL.ROW.rnd.toFixed(2)}) : aK.z < 1.5 ? central(n.y) : uXrm * mix(a.x, 1.0, turn(uXt.x, a.w, uXt.y)), x = r / 0.86;
  if (x <= 0.0 || x >= 1.0) return;
  vec3 p = aP.xyz, e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0)), m = cross(p, e);
  float R = (0.022 + 0.150 * aK.y) * (1.0 - (1.0 - x) * (1.0 - x)), W = R * mix(0.60, 0.20, x), t = R - W * (1.0 - position.z);
  vec3 q = p * cos(t) + (e * position.x + m * position.y) * sin(t), P = q * (1.0 + max(textureLod(tFlow, q, 0.0).b * 0.05, 0.0) + 0.0035), v = uEye - P; float d = length(v), f = dot(q, v) / d;
  vX = vec3(position.z, (1.0 - x) * smoothstep(0.0, 0.10, x) * (0.40 + 0.60 * aK.y) * smoothstep(0.0, 0.20, f) * uLoud, smoothstep(-0.14, 0.12, dot(q, uSun)));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.0);
}`, fs: `
varying vec3 vX;
void main() {
  // a sharp front, amber, and red dying away behind it
  float y = vX.x, a = y * y * y * (1.0 - smoothstep(0.88, 1.0, y)) * vX.y * uA;
  gl_FragColor = vec4(mix(vec3(0.95, 0.12, 0.04), vec3(1.0, 0.72, 0.38), y * y * y * y) * a, a * mix(0.0, 0.75, vX.z));
}` });
  const rings = mesh('closing rings', ringG, ringM, 6.3); let sent = false;
  function closed(r) {
    if (!NETGL.closed(W, r)) return;
    W.shut.rings.forEach((i, k) => ringAt(200 + k, i, 2)); ringG.instanceCount = 200 + W.shut.rings.length; ringG.attributes.aP.needsUpdate = ringG.attributes.aK.needsUpdate = true;
  }

  // ================= the airfields, as you lean in: on the ground, under the air and the clouds =================
  const field = mat('airfields', { uniforms: nu({}), more: OVER, side: THREE.DoubleSide,
    vs: HEAD + `
varying vec2 vQ; varying vec4 vF, vM; varying vec3 vG, vP, vV; varying vec2 vS;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vG = vP = vV = vec3(0.0); vQ = vS = vec2(0.0); vF = vM = vec4(0.0);
  vec3 p = aP.xyz, P = p * (1.0 + aP.w + 0.0004); float d = length(uEye - P), open = smoothstep(4.0, 9.0, wide(d)) * step(0.999, lit())${PAGE ? '' : ' * (1.0 - smoothstep(0.02, 0.25, uDegH + uBtwH))'}; if (open <= 0.0) return;
  Port o = port(); vec3 e, n; frame(normalize(aN), e, n); vQ = position.xy * 1.45; P += (e * vQ.x + n * vQ.y) * field(d); vP = P; vV = uEye - P;
  float mu = dot(p, uSun); vec3 cs = cloudAt(normalize(p + (uSun - p * mu) * (0.0105 / max(mu, 0.16))));   // (the clouds' shadow falls on it as on the ground)
  vF = vec4(aS.w, aS.y, sqrt(aV.z), uPx.x * d / field(d)); vM = vec4(open * mix(0.10, 1.0, o.iso), 1.0 - smoothstep(0.35, 0.75, o.r), 1.0 - 0.56 * smoothstep(0.10, 0.9, cloudy(textureLod(tSky, cs, 1.0).b, cs)) * smoothstep(0.0, 0.12, mu), mu);
  vG = textureLod(tCol, p, 3.0).rgb; vG *= vG;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P + normalize(vV) * 0.0012, 1.0);
}`,
    fs: `
varying vec2 vQ; varying vec4 vF, vM; varying vec3 vG, vP, vV;
float box2(vec2 q, vec2 h) { vec2 d = abs(q) - h; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
// points of light in a row along x, every s: how near the next one is
float row(float x, float s) { return abs(fract(x / s + 0.5) - 0.5) * s; }
void main() {
  float mu = vM.w, night = 1.0 - smoothstep(-0.08, 0.12, mu), e = vF.w, runs = floor(vF.x), ang = fract(vF.x) * 3.14159265, cs = cos(ang), sn = sin(ang), h = vF.y;
  vec2 q = vec2(cs * vQ.x + sn * vQ.y, cs * vQ.y - sn * vQ.x); vec3 li = vec3(0.0); float W = max(0.022, 0.50 * e);
  float par = runs > 2.5 || (runs > 1.5 && h < 0.55) ? 1.0 : 0.0, ap = box2(q, vec2(0.26 + 0.12 * vF.z, 0.08 + 0.04 * vF.z)), near = ap;
  // the taxiways: one along the main runway, and its links
  float tx = min(box2(q - vec2(0.0, -0.17), vec2(0.70, 0.010)), box2(vec2(abs(abs(q.x) - 0.40) - 0.28, q.y + 0.24), vec2(0.010, 0.08)));
  if (par > 0.5) tx = min(tx, min(box2(q - vec2(0.0, 0.17), vec2(0.66, 0.010)), box2(vec2(abs(abs(q.x) - 0.38) - 0.26, q.y - 0.24), vec2(0.010, 0.08))));
  near = min(near, tx); float rw = 9.0;
  for (int k = 0; k < 4; k++) {
    if (float(k) >= runs) break;
    // the runways: the first beside the buildings, then its twin on their other side or one across it, and so on
    vec2 u = q; float len = 0.92, off = -0.30;
    if (k == 1) { if (par > 0.5) { off = 0.30; len = 0.82; } else { off = 0.46; len = 0.66; float b = 1.05 + 0.5 * h; u = vec2(cos(b) * q.x + sin(b) * q.y, cos(b) * q.y - sin(b) * q.x); } }
    if (k > 1) { float b = k == 2 ? 0.95 + 0.4 * h : 2.20 - 0.3 * h; u = vec2(cos(b) * q.x + sin(b) * q.y, cos(b) * q.y - sin(b) * q.x); off = k == 2 ? 0.52 : -0.54; len = 0.72; u.x += 0.20; }
    u.y -= off; rw = min(rw, box2(u, vec2(len, W)));
    // by night: its edges in white, its ends green, and the lights that run in to it
    if (night > 0.01) {
      float dot_ = 0.009, x2 = row(u.x, 0.092), y2 = abs(abs(u.y) - W - 0.006), l = length(vec2(x2, y2)), on = step(abs(u.x), len), z = max(dot_, e * 0.75);
      li += vec3(1.0, 0.82, 0.55) * on * (exp(-l * l / (z * z)) * dot_ / z * 1.1 + 0.035 * exp(-y2 * 28.0));
      float en = length(vec2(abs(abs(u.x) - len - 0.012), row(u.y, 0.025))); li += vec3(0.25, 1.0, 0.45) * step(abs(u.y), W + 0.01) * exp(-en * en / (z * z)) * dot_ / z * 1.6;
      float run = -u.x - len; if (run > 0.02 && run < 0.40) {
        float m = floor(run / 0.05 + 0.5), l2 = length(vec2(run - m * 0.05, u.y)), go = fract(uTime * 0.9 + m * 0.125);
        li += vec3(0.85, 0.93, 1.0) * exp(-l2 * l2 / (z * z)) * dot_ / z * (0.3 + 2.0 * exp(-go * 9.0));
      }
    }
  }
  near = min(near, rw);
  // mown grass round it, the paving, the runways worn grey: near the ground's own colour, as from orbit
  float s = max(0.8 * e, 0.008), t1 = (1.0 - smoothstep(-s, s, tx)) * 0.55, t2 = (1.0 - smoothstep(-s, s, ap)) * 0.80, t3 = (1.0 - smoothstep(-s, s, rw)) * 0.90, a = (1.0 - smoothstep(0.0, 0.16, near)) * 0.45;
  vec3 c = mix(vG * 1.12, vec3(0.105, 0.120, 0.060), 0.25), pave = mix(vec3(0.27, 0.265, 0.245), vG, 0.2);   // (concrete pale among green, asphalt dark on sand)
  c = mix(c, pave * 0.80, t1); c = mix(c, pave * 1.1, t2); c = mix(c, mix(pave, vec3(0.085, 0.087, 0.092), smoothstep(0.10, 0.24, dot(vG, vec3(0.3, 0.6, 0.1)))), t3); a = max(a, max(t1, max(t2, t3)));
  vec3 v = normalize(vV), p = normalize(vP), L = sunLight(mu) * max(mu, 0.0) * vM.z + skyLight(mu) * 1.05;
  if (night > 0.01) { li += vec3(1.0, 0.74, 0.42) * 0.30 * (1.0 - smoothstep(-0.06, 0.10, ap)); float tl = length(vec2(row(q.x, 0.06), abs(abs(q.y + 0.17) - 0.02))); li += vec3(0.10, 0.28, 1.0) * step(abs(q.x), 0.70) * exp(-tl * tl / (e * e + 0.00004)) * 0.7 * (1.0 - smoothstep(0.012, 0.03, e)); li *= night * vM.y; }
  float lum = clamp(dot(li, vec3(0.4)), 0.0, 1.0);
  gl_FragColor = vec4(finish(dimmed(haze(c * L + li, p, v, mu, 0.0))) * a + finish(li) * lum * (0.4 + 0.6 * (1.0 - a)), a) * (vM.x * uA);
}` });
  const fields = mesh('airfields', geo(square[0], square[1], N, ['aP', 'aN', 'aV', 'aS', 'aC', 'aF']), field, 2.1);

  // ================= the towers: a needle of coloured glass, its edges cut (the hubs), a plain one (the others) =================
  const HUBS = PAGE ? 340 : 160, SMALL = PAGE ? N : D.ord.findIndex(i => Math.max(NET.deg[i] / NET.maxDeg, NET.btw[i] / NET.maxBtw) < 2.5 / NET.maxDeg);   // (a headset leaves out the stubs of one or two routes, a pixel high: their marks stand for them)
  const TFS = `
varying vec3 vP, vV, vN; varying vec4 vC, vU, vK;   // vK: its standing, how far from its middle line the look passes (in half widths), how near the picture's near edge, its rings' places; vU: across the face (-1 to 1), how high over its foot, its height, how far it is closed
void main() {
  vec3 n = normalize(vN), v = normalize(vV), p = normalize(vP); float mu = dot(p, uSun), night = 1.0 - smoothstep(-0.10, 0.14, mu), y = clamp(vU.y / vU.z, 0.0, 1.0);
  vec3 tint = vC.rgb * vC.rgb; tint = mix(vec3(dot(tint, vec3(0.30, 0.55, 0.15))), tint, 0.80 + 0.20 * night);
  float alive = 1.0 - smoothstep(0.35, 0.9, vU.w), red = clamp(vU.w / 0.3, 0.0, 1.0) * alive;
  // seen from near by it is a rod of glass: a clear body, its cut edges bright, a thread of light up its middle, a fine ring
  // etched every ${RING.of} routes (or fifth of the most central one's height); from afar, a few pixels wide, all of that is one light
  float w = fwidth(vU.x), wide = 1.0 - smoothstep(0.12, 0.60, w), edge = smoothstep(1.0 - max(1.5 * w, 0.10), 1.0, abs(vU.x)) * (1.0 - smoothstep(0.4, 1.0, w));
  float core = exp(-vK.y * vK.y * 22.0) * wide, e1 = fwidth(vK.w) + 1e-4, ring = (1.0 - smoothstep(0.0035 + 0.5 * e1, 0.0035 + 1.5 * e1, abs(fract(vK.w + 0.5) - 0.5))) * step(0.5, vK.w) * wide * (1.0 - smoothstep(0.10, 0.30, e1));
  // by day: sunlight that comes in on the lit side and glows in the glass, less of it on the shaded one; what stands round
  // it mirrored (the ground, the pale horizon, the sky), more towards a glancing look; the sun's own glint
  vec3 sun = sunLight(mu + 0.25 * vU.y), sky = skyLight(mu + 0.10 * vU.y), R = reflect(-v, n);
  float hd = 0.5 + 0.5 * dot(n, normalize(uSun - p * mu + 1e-4)), fr = 0.05 + 0.95 * pow(1.0 - max(dot(n, v), 0.0), 5.0), ry = dot(R, p), gl = pow(max(dot(R, uSun), 0.0), 90.0);
  vec3 env = mix(mix(sky * vec3(0.40, 0.46, 0.48) + sun * 0.06, sky * 1.3 + sun * 0.20, smoothstep(-0.55, 0.0, ry)), sky * vec3(0.55, 0.85, 1.25), smoothstep(0.02, 0.60, ry));
  // (light gathers along the glass: brighter up the lit side, a paler streak within each face)
  float streak = vU.x + 0.9 * dot(cross(p, n), v); streak = exp(-streak * streak * 9.0);
  hd *= hd; vec3 c = tint * (sun * (0.035 + (0.24 + 0.34 * streak) * hd * mix(0.55, 1.25, y)) + sky * (0.25 + 0.35 * streak)) * (1.0 - 0.45 * core) + env * (0.02 + 0.98 * fr) + sun * gl * 1.6;
  c += (tint + 0.12) * edge * (sun * 0.10 + sky * 0.35) + (tint * 0.5 + 0.10) * ring * (sun * 0.12 + sky * 0.40);
  // by night: lit from within, faint at the foot and bright at the tip
  float y2 = y * y, body = 0.10 + 0.80 * y2; body = mix(body, 0.045 + 0.16 * y2 + (0.22 + 1.00 * y) * core * core + (0.16 + 0.75 * y) * edge + (0.10 + 0.50 * y) * ring + 0.10 * exp(-vU.y * 60.0), wide);
  c += (tint * (body + 0.9 * smoothstep(0.90, 1.0, y)) + vec3(1.0, 0.86, 0.62) * 0.35 * y2 * mix(y2, core * core + 0.4 * edge, wide)) * (0.75 + 0.25 * abs(vU.x)) * mix(0.10, 1.25, night) * vC.a * alive;
  c = mix(c, c * 0.25 + vec3(0.60, 0.035, 0.02) * (0.3 + 0.7 * y), red * 0.85) * mix(0.18, 1.0, alive) * mix(0.45, 1.0, vC.a) * mix(0.35, 1.0, smoothstep(0.0, 0.014, vU.y));   // (and darker where it meets the ground)
  // (one sees the ground through it, most at the foot; and where it comes up to the viewer's own eye it ends softly, not cut open)
  float solid = mix(mix(0.30, 0.86, smoothstep(0.0, 0.45, y)), mix(0.22, 0.52, smoothstep(0.0, 0.6, y)), wide);
  gl_FragColor = vec4(finish(haze(c, p, v, mu, vU.y * 0.5)), uA * vK.z * mix(0.55, 1.0, vK.x) * mix(solid, 1.0, max(max(min(fr * 2.0 + gl, 1.0), max(red, edge)), max(0.75 * core * core, 0.7 * ring))));
}`;
  // cut: how much of each corner is cut off (0: four plain sides). position: the shaft's corner across it, how high (0 to 1);
  // aE: the face's normal's angle, across the face, its slope at the tip
  function needle(cut) {
    const p = [], e = [], x = []; let n = 0; const H = Math.PI / 2, F = [], b = 1 - cut;
    for (let k = 0; k < 4; k++) { const c = Math.round(Math.cos(k * H)), s = Math.round(Math.sin(k * H)), at = (u, w) => [u * c - w * s, u * s + w * c]; F.push([k * H, at(1, -b), at(1, b)]); if (cut) F.push([(k + 0.5) * H, at(1, b), at(b, 1)]); }
    for (const [a, l, r] of F) {
      for (const [y, w] of [[-0.02, 1.1], [0.945, 0.44]]) for (const [q, s] of [[l, -1], [r, 1]]) { p.push(q[0] * w, y, q[1] * w); e.push(a, s, 0); } x.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); n += 4;
      for (const [q, s, w, y] of [[l, -1, 0.44, 0.945], [r, 1, 0.44, 0.945], [l, 0, 0, 1]]) { p.push(q[0] * w, y, q[1] * w); e.push(a, s, 0.45); } x.push(n, n + 1, n + 2); n += 3;
    }
    return { p, e, x };
  }
  const HUB = needle(0.22), PLAIN = PAGE ? needle(0) : { p: [-1.1, -0.05, 0, 1.1, -0.05, 0, -0.45, 1, 0, 0.45, 1, 0], e: [0, -1, 9, 0, 1, 9, 0, -1, 9, 0, 1, 9], x: [0, 1, 2, 2, 1, 3] };
  const tower = (from, hubs) => mat(hubs ? 'towers' : 'small towers', { uniforms: nu({}), defines: hubs ? {} : { FROM: from }, more: { transparent: true }, vs: HEAD + `
attribute vec3 aE; varying vec3 vP, vV, vN; varying vec4 vC, vU, vK;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vP = vV = vN = vec3(0.0); vC = vU = vK = vec4(0.0);
#ifdef FROM
  if (gl_InstanceID < FROM) return;
#endif
  vec3 p = aP.xyz, e, n; Port o = port(); float seen = over(p), h = towerH(o.iso) * seen; if (h < 0.0006) return;
  frame(p, e, n); float a = aS.y * 6.2831853, cs = cos(a), sn = sin(a), w; vec3 x = e * cs + n * sn, z = n * cs - e * sn, B = p * (1.0 + aP.w); float k = first(), far = length(uEye - B); w = towerW(far, k) * smoothstep(0.0, 0.012, h);
  if (aE.z > 8.0) { vec3 v = normalize(uEye - B); x = normalize(cross(p, v)); z = v; }
  vec3 P = B + (x * position.x + z * position.z) * w + p * position.y * h;
  // its colour: from the ramp's low end at its foot to its own at its top
  float y = clamp(position.y, 0.0, 1.0), low = mix(0.60, 1.0, y); vec3 c = o.col;
  c = mix(c, degRamp(aV.x * low), uWDeg * (1.0 - o.reached)); c = mix(c, btwRamp(aV.y * low), uWBtw * (1.0 - o.reached)); c = mix(c, uPal[int(aC.x + 0.5)], uWComm);
  // (with no colour chosen a tower still has its own ramp's: what its height says)
  float plain = 1.0 - max(max(uWDeg, uWBtw), max(uWComm, o.reached)), byB = uBtwH / max(uDegH + uBtwH, 1e-3);
  c = mix(c, mix(degRamp(aV.x * low), btwRamp(aV.y * low), byB), 0.85 * plain);
  // (the lesser ones, and those whose foot is round the edge of the globe, step back)
  k = mix(0.30, 1.0, smoothstep(0.0, 0.85, k)) * mix(0.35, 1.0, smoothstep(-0.10, 0.10, dot(p, uEye - B) / far)) * seen;
  vC = vec4(c, o.bright * k); vU = vec4(aE.y, y * h, h, o.r);
  vN = aE.z > 8.0 ? z * 0.8 + x * aE.y * 0.6 : x * cos(aE.x) + z * sin(aE.x) + p * aE.z;
  vP = P; vec4 q = modelMatrix * vec4(P, 1.0); vV = uEye - P; gl_Position = projectionMatrix * viewMatrix * q;
  float nearest = projectionMatrix[3][2] / (projectionMatrix[2][2] - 1.0); vK = vec4(k, aE.z > 8.0 ? aE.y : dot(x * position.x + z * position.z, normalize(cross(p, uEye - B))) / (position.y > 0.9 ? 0.44 : 1.1), 0.0, position.y * h / uTall * ${RING.n.toFixed(4)});
  vK.z = clamp((gl_Position.w / nearest - 1.0) * 1.1, 0.0, 1.0);
}`, fs: TFS });
  const towerGeo = (s, n) => { const g = geo(s.p, s.x, n, ['aP', 'aV', 'aS', 'aC', 'aF']); g.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(s.e), 3)); return g; };
  const hubs = mesh('towers', towerGeo(HUB, HUBS), tower(0, true), 3), small = mesh('small towers', towerGeo(PLAIN, SMALL), tower(HUBS, false), 3);

  // ================= the hubs' long shadows on the ground, and their beacons' red haloes =================
  const SN = PAGE ? 10 : 3, sp = [], sx = [];
  for (let k = 0; k <= SN; k++) { sp.push(k / SN, -1, 0, k / SN, 1, 0); if (k < SN) sx.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 2, 2 * k + 1, 2 * k + 3); }
  { const b = sp.length / 3; sp.push(-1, -1, 1, 1, -1, 1, -1, 1, 1, 1, 1, 1); sx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const shade = mat('tower shadows', { uniforms: nu({}), more: OVER, side: THREE.DoubleSide, vs: HEAD + `
varying vec4 vX; varying float vF;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vX = vec4(0.0); vF = 0.0;
  Port o = port(); vec3 p = aP.xyz, P; float h = towerH(o.iso) * over(p); if (h < 0.004) return;
  if (position.z < 0.5) {
    float mu = dot(p, uSun), day = smoothstep(0.03, 0.16, mu); if (day <= 0.0) return;
    vec3 s = normalize(p * mu - uSun); float w = towerW(length(uEye - p), first()), L = atan(h * sqrt(max(1.0 - mu * mu, 0.0)) / (mu + h)), t = position.x * min(L, 0.45);
    vec3 q = p * cos(t) + s * sin(t), sd = cross(q, s); float soft = w * 0.9 + t * 0.045;
    P = q * (1.0 + max(textureLod(tFlow, q, 0.0).b * 0.05, aP.w * (1.0 - position.x)) + 0.0010) + sd * position.y * (w * mix(1.0, 0.6, position.x) + soft);
    vX = vec4(position.y, position.x, day * o.iso * mix(0.35, 1.0, first()) * w / (w + 0.55 * soft), 0.0);
  } else {
    float k = smoothstep(0.25, 0.40, h / uTall); if (k <= 0.0) return;
    P = p * (1.0 + aP.w + h); vec3 v = uEye - P; float d = length(v); v /= d; vec3 a = normalize(cross(vec3(0.0, 1.0, 0.0), v)), b = cross(v, a);
    P += (a * position.x + b * position.y) * max(4.0 * uPx.y * d, 0.0130 * uTall) + v * 0.004; float dim_ = 1.0 - 0.8 * smoothstep(-0.05, 0.15, dot(p, uSun)); vX = vec4(position.xy, k * (0.10 + 0.90 * beacon()) * dim_, 1.0);
    vF = k * step(0.99, first()) * dim_ * (1.0 - smoothstep(0.1, 0.6, o.r));   // (and a steady light on the ten tallest, the ones that are named)
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.0);
}`, fs: `
varying vec4 vX; varying float vF;
void main() {
  if (vX.w > 0.5) { float g = max(1.0 - length(vX.xy), 0.0); g *= g * g; gl_FragColor = vec4((vec3(1.0, 0.13, 0.08) * vX.z + vec3(1.0, 0.80, 0.50) * (0.35 + 1.2 * g * g) * vF) * g * uA, 0.0); return; }
  float q = 1.0 - vX.x * vX.x, a = q * q * vX.z * (1.0 - smoothstep(0.30, 1.0, vX.y)) * 0.55 * uA; gl_FragColor = vec4(0.0, 0.004 * a, 0.012 * a, a);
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
attribute vec4 aE; varying vec3 vP, vV, vN; varying vec4 vX; varying float vC;
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vP = vV = vN = vec3(0.0); vX = vec4(0.0); vC = 1.0;
  vec3 p = aP.xyz, B = p * (1.0 + aP.w + 0.0004); float d = length(uEye - B), F = field(d), z = sqrt(aV.z), open = smoothstep(7.0, 15.0, wide(d)) * step(0.999, lit());
  Port o = port(); open *= 1.0 - smoothstep(0.002, 0.015, towerH(o.iso)); if (open <= 0.0 || aE.w > z || o.iso < 0.5) return;
  float ang = fract(aS.w) * 3.14159265, cs = cos(ang), sn = sin(ang); vec3 up = normalize(aN), e, n; frame(up, e, n);
  vec3 x = e * cs + n * sn, y = n * cs - e * sn, P = B + (x * position.x + y * position.y) * F + p * (position.z * open * F - 0.0002);
  vP = P; vV = uEye - P; vN = x * aE.x + y * aE.y + up * aE.z; vX = vec4(position.xyz, o.r); if (abs(aE.x) > 0.5) vX.x = position.y;
  float mu = dot(p, uSun); vec3 q = cloudAt(normalize(p + (uSun - p * mu) * (0.0105 / max(mu, 0.16)))); vC = 1.0 - 0.56 * smoothstep(0.10, 0.9, cloudy(textureLod(tSky, q, 1.0).b, q)) * smoothstep(0.0, 0.12, mu);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(P + normalize(vV) * 0.0013, 1.0);   // (the airfield's own step towards the eye)
}`, fs: `
varying vec3 vP, vV, vN; varying vec4 vX; varying float vC;
void main() {
  vec3 n = normalize(vN), v = normalize(vV), p = normalize(vP); float mu = dot(p, uSun), night = 1.0 - smoothstep(-0.06, 0.10, mu), wall = 1.0 - smoothstep(0.3, 0.6, dot(n, p));
  float cab = step(0.145, vX.z) * wall, fz = vX.z / 0.0125, w = fwidth(fz), glass = mix(0.5, 1.0 - smoothstep(0.30 - w, 0.30 + w, abs(fract(fz) - 0.5)), 1.0 - smoothstep(0.4, 1.0, w)) * wall; glass = max(glass, cab);
  vec3 alb = mix(vec3(0.52, 0.53, 0.54), vec3(0.07, 0.10, 0.13), glass), sun = sunLight(mu) * vC, sky = skyLight(mu);
  vec3 c = alb * (sun * max(dot(n, uSun), 0.0) + sky * (0.65 + 0.35 * dot(n, p))) + glass * sky * 0.35 * (0.2 + pow(1.0 - max(dot(n, v), 0.0), 3.0));
  float lamp = 0.55 + 0.7 * hash1(floor(vX.x * 60.0) + floor(fz) * 9.0); c += night * (1.0 - smoothstep(0.35, 0.9, vX.w)) * (vec3(1.0, 0.76, 0.44) * glass * lamp * 1.7 + vec3(0.17, 0.125, 0.075) * (0.6 + 0.4 * dot(n, p)) + vec3(0.35, 0.8, 1.0) * cab * 0.6);
  gl_FragColor = vec4(finish(haze(dimmed(c), p, v, mu, 0.0)), uA);
}` });
  const hg = geo(bp, bx, PAGE ? 420 : 140, ['aP', 'aN', 'aV', 'aS', 'aC', 'aF']); hg.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(be), 4));
  const houses = mesh('terminals', hg, house, 2.2);

  // ================= what the story and the panel ask =================
  const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const grow = (x, h) => { const u = Math.min(1, Math.max(0, x * 1.3 - 0.3 * h)); return u * u * (3 - 2 * u); };
  const over = i => { if (W.xr) return 1; const p = NET.P, e = W.eye, r = 1 + W.gh[i], x = e.x - p[3 * i] * r, y = e.y - p[3 * i + 1] * r, z = e.z - p[3 * i + 2] * r; return smooth(EDGE[0], EDGE[1], (p[3 * i] * x + p[3 * i + 1] * y + p[3 * i + 2] * z) / Math.sqrt(x * x + y * y + z * z)); };   // (as over() above)
  const tall = i => (NU.uIso.value > -0.5 && Math.abs(NET.comm[i] - NU.uIso.value) > 0.5 ? 0 : uTall.value * over(i) * (NET.deg[i] / NET.maxDeg * grow(W.H.deg, D.h[i]) + NET.btw[i] / NET.maxBtw * grow(W.H.btw, D.h[i])));
  function onPath(path) { const a = AT.aF.array; a.fill(0); if (path) path.forEach((i, k) => { a[D.rank[i]] = k + 1; }); AT.aF.needsUpdate = true; }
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
  let seenAt = 0;
  function update(S) {
    // in explore, on a page, the towers are the lower the nearer the viewer is: the tallest a quarter of the picture's height
    // or so (never in a headset, where nothing gives way to a head)
    { const f = 0.74 * Math.max(W.dist - 1, 0.01), t = performance.now(), to = S.world_x > 0.5 && !W.xr ? TALL * f / Math.pow(1 + f * f * f * f, 0.25) : TALL; uTall.value = S.world_x > 0.5 ? uTall.value + (to - uTall.value) * (1 - Math.exp((seenAt - t) / 200)) : to; seenAt = t; }
    NETGL.update(NU, S, W); uSel.value = S.world_x > 0.5 ? S.world_sel : -1;
    group.visible = S.world_nodes > 0.0001 || S.world_degh + S.world_btwh > 0.002;
    hubs.visible = small.visible = shadows.visible = S.world_degh + S.world_btwh > 0.002;
    rings.visible = !sent || (S.world_rnd > 0 && S.world_rnd < 1) || S.world_tgt % 1 > 0 || (S.world_xrm > 0.5 && NU.uXt.value.x < 1); sent = true;   // (drawn once, showing nothing, so that its program is ready)
  }
  return { group, update, look: () => { houses.visible = fields.visible = W.dist < 1.75 && (PAGE || W.H.deg + W.H.btw < 0.25); }, closed, onPath, tall, pick };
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
        const i = D.ord[i0], x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2]; let f = 0.0017 + 0.0017 * Math.sqrt(deg[i] / maxDeg);
        for (let k = 0; k < i0; k++) { const j = D.ord[k], c = x * P[3 * j] + y * P[3 * j + 1] + z * P[3 * j + 2]; if (c < 0.9999) continue; const d = Math.sqrt(2 - 2 * c); if (d < 1.25 * size[j]) { f = 0; break; } f = Math.min(f, Math.max(0.42 * d, 0.95 * d - size[j])); }   // (one inside another's field stays a disc)
        size[i] = f;
      }
      const lmax = Math.log1p(maxDeg), rng = AIRNET.mulberry(11), gh = ARCS.make({}).gh, standing = r => Math.max(0, Math.min(1, 1 - Math.log(r / 10) / Math.log(50)));
      D.P = new Float32Array(4 * N); D.N = new Float32Array(3 * N); D.V = new Float32Array(4 * N); D.S = new Float32Array(4 * N); D.C = new Float32Array(4 * N); D.F = new Float32Array(N);
      D.ord.forEach((i, k) => {
        for (let c = 0; c < 3; c++) { D.P[4 * k + c] = P[3 * i + c]; D.N[3 * k + c] = nrm[3 * i + c]; } D.P[4 * k + 3] = gh[i];
        D.V.set([Math.log1p(deg[i]) / lmax, Math.sqrt(btw[i] / maxBtw), deg[i] / maxDeg, btw[i] / maxBtw], 4 * k);
        // the wave they light up in: round the globe from the Pacific eastwards, the large ones a little ahead of it
        const w = (((NET.lon[i] + 170) % 360 + 360) % 360) / 360, turn = 0.86 * w + 0.14 * rng() - 0.10 * Math.sqrt(deg[i] / maxDeg), n = deg[i] < 9 ? 1 : deg[i] < 40 ? 2 : deg[i] < 110 ? 3 : 4;
        D.S.set([Math.min(1, Math.max(0, turn)), D.h[i], size[i], n + 0.998 * rng()], 4 * k); D.C.set([NET.comm[i], i, standing(NET.degRank[i]), standing(NET.btwRank[i])], 4 * k);
      });
      nrm = size = null; step = 3;
    }
    return true;
  };
})();
