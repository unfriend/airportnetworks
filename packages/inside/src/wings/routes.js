// Vienna's direct flights over the region's map, while the network switch is on: the picture from about 2,000 km down to 60 km wide, where the living globe has gone and dive3's
// Austria lies there. In the scope of the wing `globe` (its network: AIRNET, OpenFlights, ODbL), and the same curves (ARCS), so that the picked airport's lines on the globe go
// over into these where they stand. Nothing of the globe's files is needed for it. (heights drawn far too large, and sinking on the way down)
//   VIA.make() -> VIA.root; VIA.put(P, t, net): this frame (P: the trunk's pose, net: 0 to 1, the switch); VIA.ends: [{ i, code, city, th, at: [x, y, z] }] nearest first, places in the root's own frame
const VIA = (() => {
  const { NET, A } = AIRNET, HOME = A('VIE'), D2 = Math.PI / 180, SEG = 40, root = new THREE.Group(), O = OUTSIDE; root.name = 'vienna-routes'; root.visible = false;
  const spot = i => O.toHall(O.dir(NET.lat[i], NET.lon[i])), a0 = spot(HOME), ends = [...new Set(NET.adj.subarray(NET.adjS[HOME], NET.adjS[HOME + 1]))].map(i => { const b = spot(i); return { i, code: NET.code[i], city: NET.city[i], deg: NET.deg[i], b, th: ARCS.angle(a0, b), at: [b[0], b[1] - 1, b[2]] }; }).sort((p, q) => p.th - q.th);
  const U = { uT: { value: 0 }, uAll: { value: 0 }, uProg: { value: 1 }, uTall: { value: 1 }, uUnit: { value: 1 }, uWide: { value: new THREE.Vector3() }, uSize: { value: 1 }, uHome: { value: new THREE.Vector3(...a0) }, uSunH: { value: new THREE.Vector3(...O.toHall(O.sun)) }, uSeat: { value: new THREE.Vector3() } };
  // where a flight is at s, over the spot on the ground this frame stands on (the globe's own curve, ARCS; tall: how much of its height is left)
  const PLACE = `precision highp float;
uniform highp vec3 uHome, uSunH, uSeat, uWide; uniform highp float uT, uAll, uProg, uTall, uUnit, uSize;
float arcCruise(float th) { return min(0.030 + 0.050 * pow(th / 3.14159265, 0.8), 0.26 * th + 0.004); }
vec3 flight(vec3 B, float th, float s, float tall) {
  float sn = sin(th), w1 = sin((1.0 - s) * th) / sn, w2 = sin(s * th) / sn; vec3 g = w1 * uHome + w2 * B;
  float sh = 1.0 - pow(abs(2.0 * s - 1.0) + 1e-6, 2.0 + 2.0 * smoothstep(0.1, 0.8, th)); return g - vec3(0.0, 1.0, 0.0) + normalize(g) * (tall * arcCruise(th) * sh + 0.00004);
}
// (from the seat, never from the head: nothing of it comes near)
float clearOf(vec4 v) { return smoothstep(0.80, 1.30, distance(v.xyz, uSeat)); }
`;
  const mat = (name, vs, fs, o = {}) => { const m = new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: PLACE + vs, fragmentShader: `precision highp float;\nuniform highp float uAll, uT, uProg; uniform highp vec3 uSunH;\n` + fs, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide }, o)); m.name = 'via ' + name; return m; };
  const inst = (g, own) => { const n = ends.length, B = new Float32Array(4 * n), Q = new Float32Array(4 * n), r = AIRNET.mulberry(7); ends.forEach((e, k) => { B.set([...e.b, e.th], 4 * k); Q.set([r(), r(), Math.sqrt(e.deg / NET.maxDeg), k / n], 4 * k); }); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(Q, 4)); g.instanceCount = own || n; return g; };
  const ribbon = seg => { const p = [], x = []; for (let k = 0; k <= seg; k++) { const s = k / seg; p.push(s, -1, 0, s, 1, 0); if (k < seg) x.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 2, 2 * k + 1, 2 * k + 3); } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(x); return inst(g); };
  const LINE = tall => `
attribute vec4 aB, aQ; varying vec4 vX; varying vec2 vK;
void main() {
  // (more points near the airport, where the picture ends up)
  float s = position.x * position.x * (0.35 + 0.65 * position.x), e = 0.004 + 0.01 * s; vec3 p = flight(aB.xyz, aB.w, s, ${tall}), q = flight(aB.xyz, aB.w, min(s + e, 1.0) , ${tall}), o = flight(aB.xyz, aB.w, max(s - e, 0.0), ${tall});
  vec4 v = modelViewMatrix * vec4(p, 1.0); vec3 t = (modelViewMatrix * vec4(q - o, 0.0)).xyz, n = cross(normalize(t), normalize(v.xyz)); float l = length(n), w = max(uWide.x, uWide.y * -v.z);
  v.xyz += n / max(l, 0.05) * position.y * w; gl_Position = projectionMatrix * v; vX = vec4(position.y, s, aB.w, aQ.x); vK = vec2(clearOf(v), aQ.w);
}`;
  function make() {
    // ---- the line: a fine thread, light running out along it, a spark every some hundred kilometres
    const g = ribbon(SEG), top = new THREE.Mesh(g, mat('line', LINE('uTall'), `
varying vec4 vX; varying vec2 vK;
void main() {
  float q = 1.0 - vX.x * vX.x, s = vX.y, far = s * vX.z, go = uProg * 1.25 - 0.25 * vK.y, on = smoothstep(go + 0.001, go - 0.03, s); if (on <= 0.0) discard;
  float k = fract(far * 9.0 - uT * 0.055 + vX.w), run = exp(-k * 7.0) + 0.0, ends = smoothstep(0.0, 0.0025, far);
  float a = q * q * (0.50 + 0.50 * run) * on * uAll * vK.x * ends; if (a < 0.004) discard;
  vec3 c = mix(vec3(0.42, 0.90, 1.0), vec3(0.96, 1.0, 1.0), run); gl_FragColor = vec4(c * a, a * 0.82);
}`));
    // ---- its trace on the ground, straight under it
    const low = new THREE.Mesh(g, mat('trace', LINE('0.0'), `
varying vec4 vX; varying vec2 vK;
void main() { float q = 1.0 - vX.x * vX.x, go = uProg * 1.25 - 0.25 * vK.y, a = q * 0.34 * smoothstep(go + 0.001, go - 0.03, vX.y) * uAll * vK.x; if (a < 0.004) discard; gl_FragColor = vec4(vec3(0.02, 0.03, 0.05) * a, a); }`, { depthTest: false }));
    // ---- where each lands: a bead with its ring, flat on the ground
    const pg = new THREE.InstancedBufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1]), 3)); pg.setIndex([0, 2, 1, 1, 2, 3]); inst(pg);
    const ring = new THREE.Mesh(pg, mat('ring', `
attribute vec4 aB, aQ; varying vec2 vP; varying vec2 vK;
void main() { vec3 u = aB.xyz, e = normalize(cross(u, vec3(0.0, 0.0, 1.0))), n = cross(e, u); float r = (0.012 + 0.014 * aQ.z) * uSize / uUnit; vec4 v = modelViewMatrix * vec4(u - vec3(0.0, 1.0, 0.0) + u * 0.0003 + (e * position.x + n * position.z) * r, 1.0);
  gl_Position = projectionMatrix * v; vP = position.xz; float go = uProg * 1.25 - 0.25 * aQ.w; vK = vec2(smoothstep(0.93, 1.0, go) * clearOf(v), fract(uT * 0.22 + aQ.y)); }`, `
varying vec2 vP; varying vec2 vK;
void main() { float r = length(vP), w = fwidth(r) + 0.02, core = 1.0 - smoothstep(0.26, 0.26 + w, r), ring = 1.0 - smoothstep(0.05, 0.05 + w, abs(r - 0.52)), rip = (1.0 - smoothstep(0.0, 0.10, abs(r - 0.52 - 0.42 * vK.y))) * (1.0 - vK.y) * 0.35;
  float a = max(max(core, ring * 0.9), rip) * vK.x * uAll; if (a < 0.004) discard; gl_FragColor = vec4(mix(vec3(0.45, 0.90, 1.0), vec3(1.0), core) * a, a); }`, { depthTest: false }));
    // ---- and the planes that fly it, there and back
    const P = [], N = [], tri = (a, b, c) => { const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize(); for (const v of [a, b, c]) { P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); } }, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    { // (z ahead, y up, x to its left; one long: a body of six sides, swept wings, a tail)
      const rows = [[.50, .004, -.004], [.44, .034, 0], [.30, .050, 0], [-.18, .050, 0], [-.50, .010, .030]], at = (r, k) => { const [z, w, y] = rows[r], a = k * Math.PI / 3; return V3(w * Math.sin(a), y + w * Math.cos(a), z); };
      for (let r = 0; r + 1 < rows.length; r++) for (let k = 0; k < 6; k++) { tri(at(r, k), at(r + 1, k), at(r, k + 1)); tri(at(r, k + 1), at(r + 1, k), at(r + 1, k + 1)); }
      const fin = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); }; for (const s of [-1, 1]) { fin(V3(s * .03, -.015, .16), V3(s * .47, .025, -.12), V3(s * .47, .025, -.175), V3(s * .03, -.015, -.06)); fin(V3(s * .01, .03, -.38), V3(s * .17, .035, -.49), V3(s * .17, .035, -.525), V3(s * .01, .03, -.48)); } fin(V3(0, .04, -.34), V3(0, .19, -.49), V3(0, .19, -.54), V3(0, .04, -.49)); }
    const ag = new THREE.InstancedBufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); ag.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); inst(ag);
    const jets = new THREE.Mesh(ag, mat('planes', `
attribute vec4 aB, aQ; varying vec3 vN; varying float vA;
void main() {
  float f = fract(uT * 0.0009 / aB.w + aQ.x) , back = step(0.5, aQ.y), s = mix(f, 1.0 - f, back), e = 0.002 / aB.w; vec3 p = flight(aB.xyz, aB.w, s, uTall), t = flight(aB.xyz, aB.w, min(s + e, 1.0), uTall) - flight(aB.xyz, aB.w, max(s - e, 0.0), uTall);
  // (it lies flatter than its line climbs, which is drawn too steep)
  vec3 u = normalize(p + vec3(0.0, 1.0, 0.0)), z = normalize(t) * mix(1.0, -1.0, back); z = normalize(z - u * dot(z, u) * 0.35); vec3 x = normalize(cross(u, z)), y = cross(z, x); float far = s * aB.w, there = smoothstep(0.0, 0.006, min(far, aB.w - far)) * smoothstep(0.93, 1.0, uProg);
  float k = (0.046 + 0.018 * aQ.z) * uSize / uUnit * there; vec4 v = modelViewMatrix * vec4(p + (x * position.x + y * position.y + z * position.z) * k, 1.0); vN = x * normal.x + y * normal.y + z * normal.z; vA = there * clearOf(v); gl_Position = vA < 0.02 ? vec4(0.0, 0.0, 9.0, 1.0) : projectionMatrix * v;
}`, `
varying vec3 vN; varying float vA;
void main() { vec3 n = normalize(gl_FrontFacing ? vN : -vN); float l = max(dot(n, uSunH), 0.0), s = 0.5 + 0.5 * n.y; vec3 c = vec3(1.0, 0.86, 0.68) * l * 0.95 + vec3(0.46, 0.54, 0.66) * s; float a = vA * uAll; gl_FragColor = vec4(min(c, vec3(1.0)) * a, a); }`, { depthWrite: true }));
    [[low, 11], [ring, 11.5], [top, 12], [jets, 12.5]].forEach(([m, o]) => { m.name = m.material.name; m.renderOrder = o; m.frustumCulled = false; root.add(m); }); return root;
  }
  const q = new THREE.Quaternion(), v = new THREE.Vector3(), line = (r, x) => { for (let i = 0; i + 1 < r.length; i++) { const [a, p] = r[i], [b, s] = r[i + 1]; if (x >= b) return x >= a ? p : s + (p - s) * (x - b) / (a - b); } return r[r.length - 1][1]; };
  const TALL = [[6.4, 1], [5.9, .8], [5.4, .45], [5.0, .24], [4.6, .16]], IN = [6.42, 6.33], OUT = [4.95, 4.62];
  function put(P, t, net, px, seat) {
    const a = net * (1 - O.step((P.Z - IN[1]) / (IN[0] - IN[1]))) * O.step((P.Z - OUT[1]) / (OUT[0] - OUT[1])); root.visible = a > .003; if (!root.visible) return 0;
    const k = O.R / P.w; root.scale.setScalar(k); q.set(P.q[0], P.q[1], P.q[2], P.q[3]); root.quaternion.copy(q); root.position.set(-P.f[0], -P.f[1], -P.f[2]).multiplyScalar(1 / P.w).applyQuaternion(q);
    U.uT.value = t; U.uAll.value = a; U.uTall.value = line(TALL, P.Z); U.uUnit.value = k; U.uSize.value = P.xr ? .8 : 1; U.uWide.value.set(P.xr ? .0028 : 0, P.xr ? 0 : 1.55 * px, 0); if (seat) U.uSeat.value.copy(seat); return a;
  }
  // (the end of a flight nearest to a ray, THREE.Ray: its airport's number, or -1)
  const _b = new THREE.Vector3(); function pick(ray) { let best = -1, least = .022; for (const e of ends) { _b.set(e.at[0], e.at[1], e.at[2]).applyMatrix4(root.matrixWorld).sub(ray.origin); const l = _b.length(), c = _b.dot(ray.direction) / l, w = Math.sqrt(Math.max(0, 1 - c * c)); if (c > 0 && l > .8 && w < least) { least = w; best = e.i; } } return best; }
  return { HOME, ends, root, make, put, pick, U };
})();
