// The workshop: the shapes and the materials of the story's instruments, brass, steel, enamel, walnut and glass. A helpers file, not a set.
//   FORGE.make()         a heap of triangles to add shapes to: lathe, extrude (its edges broken by a small bevel, as on any real part), gear (involute teeth), cam, rack, bar, ring, ball
//   FORGE.mesh(set, heap, o)   the heap as one mesh; o.copies: n of them, each placed by put(i, x, y, z, quaternion, size)
//                        o.shade: what darkens the wooden table: [x0, z0, x1, z1, radius, softness, strength, 1: a cast shadow that gets softer on its way], in the table's own frame
//   FORGE.glass(set, geo, o)   a glass shell: only what it mirrors and its darker edge
// Metal is nothing but what it mirrors: a small studio is worked out in the shader (a large soft box above, two tall ones at the sides, a dark floor), sharper or softer by how rough the
// part is, with the fine lines the lathe left running round it (aBr: the place across those lines).
const FORGE = (() => {
  const { FIN, LIGHT, HAZE } = LK.GLSL, V3 = THREE.Vector3;
  // what a part is made of: its colour (the mirror colour of a metal, the paint of anything else), how rough, whether a metal, how strong the lathe's lines
  const MAT = { brass: [.94, .60, .23, .17, 1, 1], steel: [.60, .61, .63, .16, 1, .6], blue: [.74, .71, .62, .24, 0, 0], copper: [.93, .52, .36, .22, 1, 1], enamel: [.50, .48, .43, .28, 0, 0], walnut: [.050, .021, .010, .40, 0, 0], ink: [.012, .012, .016, .4, 0, 0], ruby: [.60, .02, .05, .08, 0, 0] }, NAMES = Object.keys(MAT);
  function make() {
    const P = [], N = [], M = [], I = [], UV = []; let mat = 0, mx = new THREE.Matrix4(), nm = new THREE.Matrix3(), ao = 1; const v = new V3(), w = new V3();
    const H = {
      use(name, a = 1) { mat = NAMES.indexOf(name); ao = a; return H; },
      at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { mx.compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(s, s, s)); nm.getNormalMatrix(mx); return H; },
      set(m) { mx.copy(m); nm.getNormalMatrix(mx); return H; },
      vert(x, y, z, nx, ny, nz, br = 0, a = 1, u = 0, uv = 0) { v.set(x, y, z).applyMatrix4(mx); w.set(nx, ny, nz).applyMatrix3(nm).normalize(); P.push(v.x, v.y, v.z); N.push(w.x, w.y, w.z); M.push(mat, br, ao * a); UV.push(u, uv); return P.length / 3 - 1; },
      tri(a, b, c) { I.push(a, b, c); return H; },
      // a turned part: rows of [radius, height], round the y axis; a corner sharper than 30 degrees stays a corner
      lathe(rows, sides = 40, from = 0, to = Math.PI * 2) {
        const seg = []; for (let i = 0; i + 1 < rows.length; i++) { const dr = rows[i + 1][0] - rows[i][0], dy = rows[i + 1][1] - rows[i][1], l = Math.hypot(dr, dy); seg.push(l ? [dy / l, -dr / l] : [1, 0]); }
        let run = 0; for (let i = 0; i < seg.length; i++) { const q = seg[i], a = i && seg[i - 1][0] * q[0] + seg[i - 1][1] * q[1] > .86 ? [q[0] + seg[i - 1][0], q[1] + seg[i - 1][1]] : q, b = i + 1 < seg.length && seg[i + 1][0] * q[0] + seg[i + 1][1] * q[1] > .86 ? [q[0] + seg[i + 1][0], q[1] + seg[i + 1][1]] : q, l = Math.hypot(rows[i + 1][0] - rows[i][0], rows[i + 1][1] - rows[i][1]);
          for (let k = 0; k <= sides; k++) { const t = from + (to - from) * k / sides, c = Math.cos(t), s = Math.sin(t); const x = H.vert(rows[i][0] * c, rows[i][1], rows[i][0] * s, a[0] * c, a[1], a[0] * s, run), y = H.vert(rows[i + 1][0] * c, rows[i + 1][1], rows[i + 1][0] * s, b[0] * c, b[1], b[0] * s, run + l); if (k) I.push(x - 2, y - 2, x, x, y - 2, y); } run += l; }
        return H;
      },
      // a flat part of any outline (and holes), d thick (z from -d/2 to d/2), its edges broken by b
      extrude(outline, holes, d, b = .003, face) {
        const all = [outline, ...holes], inset = all.map(c => c.map((p, i) => { const q = c[(i + c.length - 1) % c.length], r = c[(i + 1) % c.length], a = [p[1] - q[1], q[0] - p[0]], e = [r[1] - p[1], p[0] - r[0]], la = Math.hypot(...a) || 1, le = Math.hypot(...e) || 1, m = [a[0] / la + e[0] / le, a[1] / la + e[1] / le], lm = Math.hypot(...m) || 1, k = Math.min(2.2, 2 / Math.max(.4, lm)); return [p[0] - m[0] / lm * b * k, p[1] - m[1] / lm * b * k]; }));
        const T = THREE.ShapeUtils.triangulateShape(inset[0].map(p => new THREE.Vector2(...p)), inset.slice(1).map(c => c.map(p => new THREE.Vector2(...p)))), flat = inset.flat(), fm = mat;
        for (const s of [1, -1]) { if (face && s > 0) mat = NAMES.indexOf(face); const o = flat.map(p => H.vert(p[0], p[1], s * d / 2, 0, 0, s, Math.hypot(...p), 1, p[0], p[1])); mat = fm; for (const t of T) s > 0 ? I.push(o[t[0]], o[t[1]], o[t[2]]) : I.push(o[t[0]], o[t[2]], o[t[1]]); }
        all.forEach((c, q) => { const m = c.length, E = c.map((p, i) => { const r = c[(i + 1) % m], e = [r[1] - p[1], p[0] - r[0]], l = Math.hypot(...e) || 1; return [e[0] / l, e[1] / l]; });
          for (let i = 0; i < m; i++) { const j = (i + 1) % m, e = E[i], pr = E[(i + m - 1) % m], nx = E[j], na = pr[0] * e[0] + pr[1] * e[1] > .80 ? [pr[0] + e[0], pr[1] + e[1]] : e, nb = nx[0] * e[0] + nx[1] * e[1] > .80 ? [nx[0] + e[0], nx[1] + e[1]] : e, A = c[i], B = c[j], a = inset[q][i], g = inset[q][j], ln = v2 => { const l = Math.hypot(...v2) || 1; return [v2[0] / l, v2[1] / l]; }, n1 = ln(na), n2 = ln(nb), h = d / 2 - b, wind = 1;
            const quad = (p1, z1, p2, z2, z3, z4, nz) => { const f = Math.sqrt(1 - nz * nz), x = H.vert(p1[0][0], p1[0][1], z1, n1[0] * f, n1[1] * f, nz, z1), y = H.vert(p1[1][0], p1[1][1], z1, n2[0] * f, n2[1] * f, nz, z1), r = H.vert(p2[0][0], p2[0][1], z2, n1[0] * f, n1[1] * f, nz, z2), s = H.vert(p2[1][0], p2[1][1], z2, n2[0] * f, n2[1] * f, nz, z2); I.push(x, y, r, y, s, r); };
            quad([A, B], -h, [A, B], h, 0, 0, 0); quad([A, B], h, [a, g], d / 2, 0, 0, .707); quad([a, g], -d / 2, [A, B], -h, 0, 0, -.707); } });
        return H;
      },
      // a toothed wheel: z teeth of module m; spokes: how many arms (0: a full disc), bore: its hole
      gear(z, m, d, o = {}) {
        const rp = m * z / 2, rb = rp * Math.cos(.349), ra = rp + m, rf = rp - 1.2 * m, inv = a => Math.tan(a) - a, half = r => Math.PI / (2 * z) + inv(.349) - inv(Math.acos(Math.min(1, rb / r))) - .012 / z * 3, r0 = Math.max(rb, rf), out = [], F = o.fine || 5, bore = o.bore || .012;
        for (let i = 0; i < z; i++) { const c = i / z * Math.PI * 2, pt = (r, a) => out.push([r * Math.cos(c + a), r * Math.sin(c + a)]); if (rf < rb) pt(rf, -half(r0) - .02 / z); for (let k = 0; k < F; k++) { const r = r0 + (ra - r0) * k / (F - 1); pt(r, -half(r)); } for (let k = F - 1; k >= 0; k--) { const r = r0 + (ra - r0) * k / (F - 1); pt(r, half(r)); } if (rf < rb) pt(rf, half(r0) + .02 / z); }
        const circ = (r, n) => Array.from({ length: n }, (_, k) => [r * Math.cos(-k / n * Math.PI * 2), r * Math.sin(-k / n * Math.PI * 2)]), holes = [circ(bore, 20)], sp = o.spokes === undefined ? (rf > .07 ? 5 : 0) : o.spokes, hub = Math.max(bore * 2.2, rf * .26), rim = rf - Math.max(.012, 1.6 * m);
        if (sp && rim > hub * 1.5) for (let s = 0; s < sp; s++) { const c = s / sp * Math.PI * 2, w = .010 + rf * .035, h = [], n = 9, a1 = Math.PI / sp - w / rim, a0 = Math.max(.05, Math.PI / sp - w * 1.5 / hub); for (let k = 0; k <= n; k++) { const a = a1 - 2 * a1 * k / n; h.push([rim * Math.cos(c + Math.PI / sp + a), rim * Math.sin(c + Math.PI / sp + a)]); } for (let k = 0; k <= 5; k++) { const a = -a0 + 2 * a0 * k / 5; h.push([hub * Math.cos(c + Math.PI / sp + a), hub * Math.sin(c + Math.PI / sp + a)]); } holes.push(h); }
        return H.extrude(out, holes, d, o.bevel || .0018);
      },
      cam(f, d, bore = .014, n = 120) { const circ = Array.from({ length: 18 }, (_, k) => [bore * Math.cos(-k / 18 * Math.PI * 2), bore * Math.sin(-k / 18 * Math.PI * 2)]); return H.extrude(Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2, r = f(k / n); return [r * Math.cos(a), r * Math.sin(a)]; }), [circ], d, .0018); },
      // a bar with teeth on its left side: from y0 to y1, w wide
      rack(y0, y1, w, m, d) { const p = Math.PI * m, n = Math.floor((y1 - y0) / p), o = [[w, y0], [w, y1], [0, y1]]; for (let i = n - 1; i >= 0; i--) { const y = y0 + (i + .5) * p; o.push([0, y + p * .38], [-2 * m, y + p * .14], [-2 * m, y - p * .14], [0, y - p * .38]); } o.push([0, y0]); return H.extrude(o, [], d, .0015); },
      box(w, h, d, b = .004) { return H.extrude([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], [], d, b); },
      // a round bar from a to b
      bar(a, b, r, sides = 16, cap = true) { const A = new V3(...a), B = new V3(...b), L = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize()), old = mx.clone(), m = new THREE.Matrix4().compose(A, q, new V3(1, 1, 1)); H.set(old.clone().multiply(m)); const e = Math.min(r * .3, .004); H.lathe(cap ? [[1e-5, 0], [r - e, 0], [r, e], [r, L - e], [r - e, L], [1e-5, L]] : [[r, 0], [r, L]], sides); return H.set(old); },
      // a round tube along a curve
      tube(curve, r, n = 60, sides = 12) { const f = curve.computeFrenetFrames(n, false), p = new V3(); let was = 0; for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, p); const at = P.length / 3; for (let k = 0; k <= sides; k++) { const a = k / sides * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), N_ = f.normals[i], B_ = f.binormals[i], x = N_.x * c + B_.x * s, y = N_.y * c + B_.y * s, z = N_.z * c + B_.z * s; H.vert(p.x + r * x, p.y + r * y, p.z + r * z, x, y, z, i / n * curve.getLength()); if (i && k) I.push(was + k - 1, at + k - 1, was + k, was + k, at + k - 1, at + k); } was = at; } return H; },
      // a ring lying in the plane across the y axis: R its radius, r how thick; flat: a square section with broken edges
      ring(R, r, sides = 72, flat) { const n = 12, rows = flat ? [[R - r, -flat], [R + r - .002, -flat], [R + r, -flat + .002], [R + r, flat - .002], [R + r - .002, flat], [R - r + .002, flat], [R - r, flat - .002], [R - r, -flat]] : Array.from({ length: n + 1 }, (_, k) => [R + r * Math.cos(k / n * Math.PI * 2 - Math.PI), r * Math.sin(k / n * Math.PI * 2 - Math.PI)]); return H.lathe(rows, sides); },
      ball(r, n = 14) { return H.lathe(Array.from({ length: n + 1 }, (_, k) => [Math.max(1e-5, r * Math.sin(k / n * Math.PI)), -r * Math.cos(k / n * Math.PI)]), n * 2); },
      geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return g; },
      get tris() { return I.length / 3; },
    }; return H;
  }
  // the studio, seen in a direction d (the scene's own frame); r: how blurred
  const ROOM = `uniform mat3 normalMatrix; vec3 toRoom(vec3 v) { return normalize(v * normalMatrix); }
float pane(vec3 d, vec3 k, vec3 u, vec2 half2, float r) { float f = dot(d, k); if (f < .02) return 0.; vec3 v = cross(k, u); vec2 q = abs(vec2(dot(d, u), dot(d, v)) / f) - half2; float w = .035 + r * 1.5; vec2 s = 1. - smoothstep(-w, w, q); return s.x * s.y * half2.x * half2.y / ((half2.x + w * .5) * (half2.y + w * .5)); }
vec3 room(vec3 d, float r) {
  vec3 c = mix(vec3(.020, .015, .014), vec3(.040, .058, .100), smoothstep(-.35 - r, .55 + r, d.y)) + vec3(.030, .024, .020) * smoothstep(.0, -.9, d.y);
  vec3 k = normalize(vec3(-.50, .76, .42)); c += vec3(6.6, 5.9, 4.9) * pane(d, k, normalize(cross(vec3(0., 1., 0.), k)), vec2(.62, .34), r);
  c += vec3(1.7, 2.3, 3.4) * pane(d, normalize(vec3(.95, .12, .22)), normalize(vec3(.22, 0., -.95)), vec2(.11, .95), r); c += vec3(1.3, 1.5, 1.9) * pane(d, normalize(vec3(-.93, .05, -.30)), normalize(vec3(-.30, 0., .93)), vec2(.09, .8), r);
  float f = smoothstep(-.35, 1., d.z), g = .5 + .5 * sin(d.x * 2.1 + 1.1 * d.y + .5); c += vec3(.46, .42, .37) * f * (.10 + .90 * smoothstep(-.75, .75, d.y)) * (.45 + .75 * g * g) + vec3(.60, .47, .33) * smoothstep(-.1, 1., -d.x) * smoothstep(-.7, .7, d.y); return c;   // (and the pale room behind you, brighter towards its ceiling)
}
`;
  const VERT = `attribute vec3 aM; attribute vec2 aUv; uniform vec3 uKey; varying vec3 vN, vP, vK, vY, vM; varying vec2 vU; ${HAZE}
#ifdef MANY
attribute vec4 iA, iQ;
vec3 rot(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
#endif
void main() { vec3 p = position, n = normal;
#ifdef MANY
  p = rot(iQ, p * iA.w) + iA.xyz; n = rot(iQ, n);
#endif
  vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vM = aM; vU = aUv; }`;
  const FRAG = `uniform float uA, uShine; uniform vec4 uMa[8]; uniform vec2 uMb[8]; varying vec3 vN, vP, vK, vY, vM; varying vec2 vU; ${FIN}${LIGHT}${ROOM}
#ifdef DIAL
uniform sampler2D uDial; uniform float uDr;
#endif
#ifdef SHADE
uniform vec4 uSh[SHADE], uShW[SHADE];
#endif
float h1(float n) { return fract(sin(n * 91.7) * 43758.5453); } float n1(float x) { float i = floor(x), f = x - i; return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)); }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  int k = int(vM.x + .5); vec4 A = uMa[k]; vec2 B = uMb[k]; vec3 V = normalize(-vP), N = normalize(vN); if (!gl_FrontFacing) N = -N; float r = A.w, ao = vM.z;
  if (B.y > 0.) { float w = fwidth(vM.y); vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1); vec3 g = (dFdx(vM.y) * r1 + dFdy(vM.y) * r2) * sign(det) / max(abs(det), 1e-12); float l = length(g); if (l > 0.) { g /= l; float a = n1(vM.y * 900.) - .5, b = n1(vM.y * 2600.) - .5; N = normalize(N + g * B.y * (.075 * a * (1. - smoothstep(.0003, .0011, w)) + .06 * b * (1. - smoothstep(.0001, .0004, w)))); } r += .05 * B.y * n1(vM.y * 170.); }   // (the lathe's lines)
  float nv = max(dot(N, V), 0.); vec3 R = toRoom(reflect(-V, N)), c;
  if (B.x > .5) { vec3 F = A.rgb + (max(vec3(1. - r), A.rgb) - A.rgb) * pow(1. - nv, 5.); c = F * room(R, r) * (.35 + .65 * ao) + A.rgb * .035; c += A.rgb * uLampC * max(0., 1. - dot(vLp, vLp)) * (.2 + .8 * max(dot(N, normalize(vLp + V * .05)), 0.)) * .6; }
  else { vec3 alb = A.rgb;
#ifdef DIAL
    if (k == 4) { vec4 t = texture2D(uDial, vU / uDr * .5 + .5); alb *= t.rgb; }
#endif
    if (k == 5) {
#ifdef SHADE
      { float sh = 1.; vec2 p = vec2(vU.x, -vU.y); for (int i = 0; i < SHADE; i++) { vec2 a = uSh[i].xy, d = uSh[i].zw - a; float h = clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0., 1.), q = max(length(p - a - d * h) - uShW[i].x, 0.) / (uShW[i].y * (1. + 1.6 * h * uShW[i].w)); sh *= 1. - uShW[i].z * exp(-q * q) * (1. - .45 * h * uShW[i].w); } ao *= sh; }
#endif
      float g = n1(vU.y * 60. + 3. * n1(vU.x * 7.)) * .6 + .4 * n1(vU.y * 210. + 5. * n1(vU.x * 9.)); alb *= .55 + .9 * g; }   // (walnut's grain)
    float F = .04 + .96 * pow(1. - nv, 5.) * (1. - r); c = lit(alb, N, V, vK, vY, ao, ao, ao, 0., .1) + F * room(R, r) * ao; }
  gl_FragColor = fin(dusk(veil(c * uShine), uA), 1.);
}`;
  const uniMat = () => ({ uMa: { value: NAMES.map(k => new THREE.Vector4(MAT[k][0], MAT[k][1], MAT[k][2], MAT[k][3])) }, uMb: { value: NAMES.map(k => new THREE.Vector2(MAT[k][4], MAT[k][5])) } });
  let face = null; function dial() {   // an enamelled dial: a fine line every 5 degrees, a longer one every 15, four numbers' places marked by a bar
    if (face) return face; const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.strokeStyle = '#14161c'; for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, L = i % 18 === 0 ? .20 : i % 3 === 0 ? .13 : .07; g.lineWidth = i % 18 === 0 ? 15 : i % 3 === 0 ? 8 : 4; g.beginPath(); g.moveTo(Math.cos(a) * S * .46, Math.sin(a) * S * .46); g.lineTo(Math.cos(a) * S * (.46 - L * .5), Math.sin(a) * S * (.46 - L * .5)); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.arc(0, 0, S * .47, 0, 7); g.stroke();
    face = new THREE.CanvasTexture(cv); face.anisotropy = 8; return face; }
  function mesh(set, heap, o = {}) {
    let g = heap.geo ? heap.geo() : heap, A = null, ib = null; if (o.copies) { const q = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.instanceCount = o.copies; g = q; A = new Float32Array(8 * o.copies); ib = new THREE.InstancedInterleavedBuffer(A, 8); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iQ', new THREE.InterleavedBufferAttribute(ib, 4, 4)); }
    const u = { ...uniMat(), uShine: { value: 1 }, ...(o.shade ? { uSh: { value: o.shade.map(s => new THREE.Vector4(s[0], s[1], s[2], s[3])) }, uShW: { value: o.shade.map(s => new THREE.Vector4(s[4], s[5], s[6], s[7] || 0)) } } : {}), ...(o.dial ? { uDial: { value: dial() }, uDr: { value: o.dial } } : {}) }, m = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, VERT, FRAG, u, { side: o.side, defines: Object.assign(o.copies ? { MANY: 1 } : {}, o.dial ? { DIAL: 1 } : {}, o.shade ? { SHADE: o.shade.length } : {}, soft ? { DISSOLVE: 1 } : {}) })); m.name = o.name || 'brass'; m.userData.u = u; if (o.parent) o.parent.add(m);
    return { m, u, put(i, x, y, z, q, s = 1) { const j = 8 * i; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = s; A[j + 4] = q.x; A[j + 5] = q.y; A[j + 6] = q.z; A[j + 7] = q.w; }, done() { ib.needsUpdate = true; } };
  }
  const GL_V = VERT.replace('varying vec2 vU;', 'varying vec2 vU;'), GL_F = `uniform float uA, uSide; uniform vec3 uTint; varying vec3 vN, vP, vK, vY, vM; varying vec2 vU; ${FIN}${LIGHT}${ROOM}
void main() { vec3 V = normalize(-vP), N = normalize(vN); float bk = step(dot(N, V), 0.); if (bk > .5) N = -N; float nv = max(dot(N, V), 0.), F = .04 + .96 * pow(1. - nv, 5.), e = pow(1. - nv, 2.2); vec3 c = room(toRoom(reflect(-V, N)), .055) * F * uSide * mix(1.5, .8, bk) + uTint * (.0015 + .05 * e); float a = mix(.02, .03, bk) + .22 * e;   // (which side of the shell this is, by its own direction: three.js turns gl_FrontFacing round for a back side)
 
  c = veil(c); if (uFin > .5) c = fin(c, 1.).rgb; gl_FragColor = vec4(c * uA, a * uA); }`;
  // a glass shell; the back of it is drawn first
  function glass(set, geo, o = {}) { const mk = side => { const u = { uSide: { value: o.shine || 1 }, uTint: { value: LK.V3(o.tint || [.55, .75, .95]) } }, m = new THREE.Mesh(geo, LK.mat(set, o.many ? '#define MANY\n' + VERT : VERT, GL_F, u, { side })); Object.assign(m.material, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); m.renderOrder = side === THREE.BackSide ? 8 : 9; if (side === THREE.FrontSide) m.material.depthWrite = true;   // (drawn last of all, its front leaving its depth: the page's lens would blur it like the dark behind)
    m.frustumCulled = false; m.name = 'glass'; (o.parent || set.group).add(m); return m; }; return [mk(THREE.BackSide), mk(THREE.FrontSide)]; }
  return { make, mesh, glass, MAT, ROOM, drop() { if (face) { face.dispose(); face = null; } } };
})();
