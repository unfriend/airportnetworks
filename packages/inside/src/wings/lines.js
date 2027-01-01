// Vienna's underground and trams over dive3's town, with the network switch on: from where the airline routes go (lw 4.4) down to where the lines go back into our hall (3.1). In the scope of the wing `vienna`
// (PL, FORMS, diveFoot; its light K), what they are: citynet.js. Laid on the ground the town stands on, bent with the Earth as it is, and seen through the roofs: no depth is asked, so nothing of it ever fights with a street.
//   LINES.prep(ms)            its file (data/net_city.bin); .bits() makes the set: LINES.root, drawn in five drawings: the ribbons, their stops, the trains, the lines' own signs (U1 to U6), and the names (sets/net_say.js)
//   LINES.put(P, V)           this frame (P: OUTSIDE.seen). a function of the width, the time and what is chosen: true while it shows
//   LINES.tints               the lines' colours, for the card: [[name, colour], ...], the trams last
//   LINES.pick(ray), .net     the station nearest to a ray (the world's), or -1; the network itself (CITYNET.open)
const LINES = (() => {
  const Z = { root: new THREE.Group(), net: null, part: 0 }, U = { uShow: v4(0, 0, 0, 0), uSize: v4(1, 1, 1, 1), uFar: v4(1, 1, 0, 0), uTime: { value: 0 }, uPlain: { value: 0 }, uSign: { value: null } }, MOST = 9; Z.root.name = 'vienna-lines'; Z.root.visible = false;
  // (the lines' own colours, as they are painted on the plans, a little deeper: the light in the middle of a line lifts them again. All the trams are one: a warm, quiet light)
  const TINT = { U6: '#8f5a2a', U1: '#e0161e', U2: '#9c55a8', U4: '#12984a' }, TRAM = '#dbb27a', FOOT = '#fff2dc', rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
  function v4(a, b, c, d) { return { value: new THREE.Vector4(a, b, c, d) }; }
  // (a page's lens finishes the whole picture by the film layer's curve: what is drawn here is finished, so there it is given as the light that will show as it is meant; as in globe.js)
  const HEAD = 'precision highp float;\nuniform highp vec4 uShow, uSize, uFar; uniform highp float uTime, uPlain;\n', OUT = `
vec3 unCurve(vec3 y) { y = max(y, 0.0); y = min(y, 0.78) + 0.13 * (1.0 - exp(-max(y - 0.78, 0.0) / 0.13)); vec3 b = 0.5 - 1.7 * y, a = 12.4 * (1.0 - y); return (sqrt(max(b * b + 0.744 * y * (1.0 - y), 0.0)) - b) / a; }
void give(vec3 c, float a) { if (a < 0.004) discard; gl_FragColor = vec4((uPlain > 0.5 ? unCurve(c) : c) * a, a); }\n`;
  const mat = (name, vs, fs) => { const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: HEAD + vs, fragmentShader: HEAD + OUT + fs, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, toneMapped: false }); m.name = 'city ' + name; return m; };
  // uShow: how much there is of it, how far from our hall it has come (0 to 1 of the whole), how much is left of what is not chosen, how far along the chosen way it is lit
  // uSize: half widths as seen from the seat, shares of the distance: an underground line, a tram's, a stop; how much of a tram there is.  uFar: how far off what one looks at is, a pixel's width as a share of the distance, how much of a tram's stop there is, and of the trains and the underground's lesser stops
  const WIDE = 'float wide(float w, float z) { float d = -z / uFar.x; return max(w * mix(1.0, d, 0.45), 0.75 * uFar.y * d) * uFar.x; }\n';
  const RIB = mat('lines', `
attribute vec4 aT, aC; attribute vec2 aW; varying vec4 vC; varying vec4 vX; varying float vU;
${WIDE}void main() {
  float under = step(0.5, aC.a) * step(aC.a, 0.95), foot = step(0.95, aC.a), on = step(0.5 / 255.0, aW.x), lit = on * smoothstep(uShow.w + 0.004, uShow.w - 0.02, aW.x), w0 = mix(uSize.y, uSize.x, under) * (1.0 - 0.45 * foot);
  vec4 v = modelViewMatrix * vec4(position, 1.0); vec3 t = (modelViewMatrix * vec4(aT.x, 0.0, aT.y, 0.0)).xyz, n = cross(normalize(t), normalize(v.xyz)); w0 = mix(w0, max(w0, 0.80 * uSize.x), lit);
  float core = wide(w0, v.z), all = core * (under > 0.5 || lit > 0.5 ? 1.9 : 2.2) + 1.2 * uFar.y * -v.z; v.xyz += n / max(length(n), 0.05) * (aT.z * all); gl_Position = projectionMatrix * v;
  float come = smoothstep(uShow.y + 0.001, uShow.y - 0.06, aW.y), a = uShow.x * come * mix(uSize.w, 1.0, max(under, lit)); a *= mix(1.0, lit, foot); if (a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vC = vec4(aC.rgb, a * mix(uShow.z, 1.0, lit)); vX = vec4(aT.z, all / core, core / (uFar.y * -v.z), aT.w * foot + lit * 1000.0 * (1.0 - foot)); vU = under;
}`, `
varying vec4 vC; varying vec4 vX; varying float vU;
void main() {
  // (a bright core, round as a tube of light is, and round it the roofs go darker: so it reads on a pale town and does not glare)
  float y = abs(vX.x) * vX.y, e = clamp((1.0 - y) * vX.z + 0.5, 0.0, 1.0), h = sqrt(max(1.0 - y * y, 0.0)), s = 1.0 - smoothstep(0.7, 1.0, abs(vX.x)); s *= s; vec3 c = vC.rgb * (0.84 + 0.36 * h) + vec3(0.12, 0.11, 0.10) * h * h * h * h * vU;
  if (vX.w > 500.0) c = mix(c, vec3(1.0, 0.97, 0.90), 0.35 * h * h); float a = vC.a; if (vX.w > 0.0 && vX.w < 500.0) a *= smoothstep(0.30, 0.42, abs(fract(vX.w) - 0.5) * 2.0);
  float d = 0.50 * s * a; give(mix(vec3(0.02, 0.022, 0.03), c, e * a / max(e * a + d * (1.0 - e * a), 0.001)), e * a + d * (1.0 - e * a));
}`);
  const DOT = mat('stops', `
attribute vec4 aP, aC; attribute vec2 aW; varying vec4 vC; varying vec3 vX;
void main() {
  vec4 v = modelViewMatrix * vec4(aP.xyz, 1.0); float k = aP.w, tram = step(k, 0.5), on = step(0.5 / 255.0, aW.x), lit = on * smoothstep(uShow.w + 0.004, uShow.w - 0.02, aW.x), d = -v.z / uFar.x, come = smoothstep(uShow.y - 0.01, uShow.y - 0.07, aW.y);
  float r = uSize.z * (k > 1.5 ? 1.0 + 0.22 * (k - 1.0) : k > 0.5 ? 0.66 : 0.40) * mix(1.0, d, 0.45) * uFar.x; r = max(r, 1.2 * uFar.y * -v.z) * (0.5 + 0.5 * come) * (1.0 + 0.25 * lit);
  float a = uShow.x * come * mix(1.0, max(uFar.z * (1.0 - smoothstep(1.3, 2.0, d)), lit), tram) * mix(1.0, max(uFar.w, lit), step(0.5, k) * step(k, 1.2)) * mix(uShow.z, 1.0, lit); vX = vec3(position.xy, r / (uFar.y * -v.z)); v.xy += position.xy * (r + 1.0 * uFar.y * -v.z); vX.xy *= 1.0 + uFar.y * -v.z / r; gl_Position = a < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; vC = vec4(aC.rgb, a * (1.0 + 4.0 * step(1.5, k)));
}`, `
varying vec4 vC; varying vec3 vX;
void main() {
  // (pale, with a dark rim; where one changes a ring of dark stands in it, as on every plan)
  float r = length(vX.xy), hub = step(1.0001, vC.a), a = vC.a / (1.0 + 4.0 * hub), e = clamp((1.0 - r) * vX.z + 0.5, 0.0, 1.0), rim = clamp((0.80 - r) * vX.z + 0.5, 0.0, 1.0), q = hub * clamp(1.0 - (abs(r - 0.44) - 0.09) * vX.z, 0.0, 1.0); vec3 c = mix(vec3(0.03, 0.035, 0.05), vC.rgb * (1.0 - 0.12 * r), rim); c = mix(c, vec3(0.05, 0.06, 0.09), 0.85 * q); give(c, e * a);
}`);
  const RUN = mat('trains', `
attribute vec4 aP, aD; attribute vec3 aC; varying vec4 vC; varying vec4 vX;
${WIDE}void main() {
  // (it runs on the right of its line: two that meet pass each other)
  vec4 v = modelViewMatrix * vec4(aP.xyz, 1.0); vec3 t = (modelViewMatrix * vec4(aD.xyz, 0.0)).xyz; t /= max(length(t), 1e-6); vec3 n = cross(t, normalize(v.xyz)); float l = length(n); n /= max(l, 0.05); float tram = step(aC.r + aC.g + aC.b, 0.0), w = wide(mix(uSize.x, uSize.y, tram), v.z), px = uFar.y * -v.z, h = max(mix(0.80, 1.05, tram) * w, 0.9 * px), far = mix(3.4, 2.3, tram) * h, soft = 2.2 * h + px;
  v.xyz += n * (mix(0.42, 0.55, tram) * w + position.y * (h + soft)) + t * (position.x * (far + soft)); float a = uShow.x * aP.w * uShow.y * uFar.w * mix(1.0, uSize.w, tram) * mix(uShow.z, 1.0, 0.12); gl_Position = a < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; vC = vec4(mix(aC, vec3(1.0, 0.76, 0.42), tram), a); vX = vec4(position.x * (far + soft), position.y * (h + soft), far - h, h) / h;
}`, `
varying vec4 vC; varying vec4 vX;
void main() {
  // (a short bright bar with round ends, its line's colour shining a little on the roofs round it)
  float d = length(vec2(max(abs(vX.x) - vX.z, 0.0), vX.y)), w = max(fwidth(d), 0.001), e = clamp((1.0 - d) / w + 0.5, 0.0, 1.0), g = max(1.0 - (d - 1.0) / 2.2, 0.0); g = d > 1.0 ? g * g * g * 0.42 : 0.42;
  float a = vC.a, k = e + (1.0 - e) * g; give(mix(vC.rgb, vec3(1.0, 0.98, 0.92), e * (0.92 - 0.25 * d)), k * a);
}`);
  // the lines' own signs, as on every plan: a small plate in the line's colour with its name. aP: where, how much of it there is; aC: its colour, which of the five it is
  const SIGN = mat('signs', `
attribute vec4 aP, aC; uniform highp vec4 uSignR; varying vec4 vC; varying vec4 vX;
void main() {
  vec4 v = modelViewMatrix * vec4(aP.xyz, 1.0); float h = uSignR.x * -v.z, a = uShow.x * aP.w; v.xy += position.xy * vec2(1.36, 1.0) * h * (0.6 + 0.4 * aP.w) * 1.1; gl_Position = a < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v;
  vC = vec4(aC.rgb, a); vX = vec4(position.xy * vec2(1.36, 1.0) * 1.1, (aC.a * 255.0 + 0.5 + 0.5 * position.x * 1.1) / 5.0, 0.5 + 0.5 * position.y * 1.1);
}`, `
uniform sampler2D uSign; varying vec4 vC; varying vec4 vX;
void main() {
  vec2 q = abs(vX.xy) - vec2(1.36, 1.0) + 0.36; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.36, w = max(fwidth(d), 0.002), e = clamp(0.5 - d / w, 0.0, 1.0), rim = clamp(0.5 - (d + 0.11) / w, 0.0, 1.0), t = texture2D(uSign, vX.zw).r * step(max(abs(vX.x) - 1.2, abs(vX.y) - 0.9), 0.0);
  give(mix(vec3(1.0), mix(vC.rgb * 0.92, vec3(1.0), t), rim), e * vC.a);
}`); U.uSignR = v4(.015, 0, 0, 0); SIGN.uniforms.uSignR = U.uSignR;
  let load = null, run = null, trains = null, rib = null, dots = null, sel = null, way = null, t0 = -1, young = -1, DOTS = null, tab = null, sat = 0, names = [], signs = null, plate = null, turn = 0;
  Z.prep = ms => (load = load || FORMS.load(['places', 'net_city']))(ms);
  // (where a place of the town lies, metres: the ground of sets/places.js, a step over it, and the bend of the Earth)
  const high = (e, n) => PL.ground(e, n) + 3 - (e * e + n * n) / 12742000;
  Z.bits = function* () {
    const tb = k => FORMS.table('net.' + k), N = Z.net = CITYNET.open(FORMS.table('net.city'), { xy: tb('xy'), link: tb('link'), pts: tb('pts'), who: tb('who'), far: tb('far'), state: tb('state') }); yield; N.facts(); yield;
    const m = N.links, order = Array.from({ length: m }, (_, i) => i).sort((a, b) => (N.L(a).kind === 0 ? 0 : N.L(a).kind) - (N.L(b).kind === 0 ? 0 : N.L(b).kind)), foot = { a: N.main[N.home], b: -1 }; let v = 0, c = 0; for (let i = 0; i < m; i++) { const l = N.L(i); v += 2 * l.count; c += 6 * (l.count - 1); } v += 4; c += 6;
    const P = new Float32Array(3 * v), T = new Float32Array(4 * v), C = new Uint8Array(4 * v), W = new Uint8Array(2 * v), I = new (v > 65535 ? Uint32Array : Uint16Array)(c), most = Math.max(...N.far), col = N.lines.filter(l => l.under).map(l => rgb(TINT[l.name] || l.colour)); tab = []; Z.most = most; let q = 0, x = 0; yield;
    const course = (id, XY, a, b, kind) => {
      const n = XY.length / 2, s = [0]; for (let k = 1; k < n; k++) s.push(s[k - 1] + Math.hypot(XY[2 * k] - XY[2 * k - 2], XY[2 * k + 1] - XY[2 * k - 1])); const L = s[n - 1], c = kind === 0 ? rgb(TRAM) : kind === CITYNET.WALK ? rgb(FOOT) : col[kind - 1], k8 = kind === 0 ? 0 : kind === CITYNET.WALK ? 255 : 160; tab[id] = [q, n, s];
      for (let k = 0; k < n; k++) { const u = Math.max(0, k - 1), w = Math.min(n - 1, k + 1), e = XY[2 * k], h = XY[2 * k + 1]; let dx = XY[2 * w] - XY[2 * u], dy = XY[2 * w + 1] - XY[2 * u + 1]; const l = Math.hypot(dx, dy) || 1, d = Math.min(1, Math.min(a + s[k], b + L - s[k]) / most); dx /= l; dy /= l;
        for (const side of [-1, 1]) { P.set([e, high(e, h), -h], 3 * q); T.set([dx, -dy, side, s[k] / 60 + .5], 4 * q); C.set([255 * c[0], 255 * c[1], 255 * c[2], k8], 4 * q); W[2 * q + 1] = Math.round(255 * d); q++; } if (k) I.set([q - 4, q - 3, q - 2, q - 2, q - 3, q - 1], x), x += 6; } };
    for (let j = 0; j < m; j++) { const i = order[j], l = N.L(i), XY = Array.from(N.xy.slice(2 * l.from, 2 * (l.from + l.count)), v => v / 2); course(i, XY, N.far[l.a], N.far[l.b], l.kind); if (j % 40 === 39) yield; }
    { const a = N.at(foot.a); course(m, [a[0], a[1], 0, 0], 0, 1e9, CITYNET.WALK); } yield;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aT', new THREE.BufferAttribute(T, 4)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aW', new THREE.BufferAttribute(W, 2, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); rib = new THREE.Mesh(g, RIB); yield;
    // ---- the stops: a tram's first, then the underground's, last where one changes; and last of all our hall
    const own = i => N.who[i], kindOf = i => { const s = own(i), main = N.main[s] === i; return main && N.change[s] ? N.change[s] : 0; }, L = Array.from({ length: N.points }, (_, i) => i).sort((a, b) => kindOf(a) - kindOf(b)), n = L.length + 1, D = new Float32Array(4 * n), E = new Uint8Array(4 * n), F = new Uint8Array(2 * n), at = [0, 0];
    DOTS = new Map(); L.forEach((p, i) => { N.at(p, at); D.set([at[0], high(at[0], at[1]), -at[1], kindOf(p)], 4 * i); const k = kindOf(p), c = k ? [1, .98, .93] : rgb('#f0d3a4'); E.set([255 * c[0], 255 * c[1], 255 * c[2], 255], 4 * i); F[2 * i + 1] = Math.round(255 * Math.min(1, N.far[p] / most)); DOTS.set(p, i); }); D.set([0, high(0, 0), 0, 1.45], 4 * (n - 1)); E.set([110, 235, 255, 255], 4 * (n - 1)); DOTS.set(-1, n - 1); yield;
    const quad = (n, A) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); for (const k in A) g.setAttribute(k, A[k]); g.instanceCount = n; return g; };
    dots = new THREE.Mesh(quad(n, { aP: new THREE.InstancedBufferAttribute(D, 4), aC: new THREE.InstancedBufferAttribute(E, 4, true), aW: new THREE.InstancedBufferAttribute(F, 2, true) }), DOT); yield;
    // ---- the trains
    run = CITYNET.run(N, high); yield; const B = new Float32Array(8 * run.n), Q = new Float32Array(4 * run.n), R = new Float32Array(4 * run.n), G = new Uint8Array(3 * run.n); run.put(0, B); for (let i = 0; i < run.n; i++) { const l = N.lines[B[8 * i + 7]]; if (l.under) G.set(rgb(TINT[l.name] || l.colour).map(v => 255 * v), 3 * i); }
    const aP = new THREE.InstancedBufferAttribute(Q, 4).setUsage(THREE.DynamicDrawUsage), aD = new THREE.InstancedBufferAttribute(R, 4).setUsage(THREE.DynamicDrawUsage); trains = new THREE.Mesh(quad(run.n, { aP, aD, aC: new THREE.InstancedBufferAttribute(G, 3, true) }), RUN); trains.at = { B, Q, R, aP, aD }; yield;
    // ---- the signs, and where each may stand: along its line, a place every two hundred metres
    { const c = document.createElement('canvas'); c.width = 640; c.height = 96; const x = c.getContext('2d'), L = N.lines.filter(l => l.under); x.fillStyle = '#000'; x.fillRect(0, 0, 640, 96); x.fillStyle = '#fff'; x.font = '700 78px B612, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; L.forEach((l, i) => x.fillText(l.name, 128 * i + 64, 76)); const t = U.uSign.value = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 2; yield;
      signs = L.map((l, i) => { const P = [], G = [], seen = []; let far = 1e9; for (const w of l.both[0].way) { const k = N.L(Math.abs(w) - 1); for (let q = 0; q < k.count; q++) { const j = w > 0 ? k.from + q : k.from + k.count - 1 - q, e = N.xy[2 * j] / 2, h = N.xy[2 * j + 1] / 2; if (seen.length) far += Math.hypot(e - seen[0], h - seen[1]); seen[0] = e; seen[1] = h; seen[2] = (N.far[k.a] + (N.far[k.b] - N.far[k.a]) * (j - k.from) / Math.max(1, k.count - 1)) / most; if (far >= 200) { far = 0; P.push(e, high(e, h), -h); G.push(seen[2]); } } } P.push(seen[0], high(seen[0], seen[1]), -seen[1]); G.push(seen[2]); return { P, G, n: P.length / 3, i: 0, to: 0, a: 0, none: true, x: 9, y: 9, line: N.lines.indexOf(l) }; });
      const S = new Uint8Array(4 * L.length); L.forEach((l, i) => S.set([...rgb(TINT[l.name] || l.colour).map(v => 255 * v), i], 4 * i)); const sP = new THREE.InstancedBufferAttribute(new Float32Array(4 * L.length), 4).setUsage(THREE.DynamicDrawUsage); plate = new THREE.Mesh(quad(L.length, { aP: sP, aC: new THREE.InstancedBufferAttribute(S, 4, true) }), SIGN); plate.at = sP; Z.tints = [...L.map(l => [l.name, TINT[l.name] || l.colour]), ['trams', TRAM]]; } yield;
    [[rib, 41], [dots, 43], [trains, 42], [plate, 44]].forEach(([o, r]) => { o.name = o.material.name; o.renderOrder = r; o.frustumCulled = false; Z.root.add(o); }); Z.tris = I.length / 3 + 2 * n + 2 * run.n;
  };
  // ---- a station chosen: its way to our hall
  const HOME = -1; Z.wayOf = s => (s === (way && way.s) ? way : (way = Object.assign(Z.net.way(s), { s })));
  function light(s) {
    const N = Z.net, W = rib.geometry.attributes.aW, D = dots.geometry.attributes.aW, w = W.array, d = D.array; for (let i = 0; i < w.length; i += 2) w[i] = 0; for (let i = 0; i < d.length; i += 2) d[i] = 0;
    if (s >= 0) { const Y = Z.wayOf(s), all = Y.long + 400, b8 = m => 1 + Math.round(253 * Math.min(1, m / all)), run = (i, dir, m) => { const [q, n, S] = tab[i], L = S[n - 1]; for (let k = 0; k < n; k++) w[4 * (k) + 2 * q] = w[4 * k + 2 * q + 2] = b8(m + (dir > 0 ? S[k] : L - S[k])); return L; }, dot = (p, m) => { const i = DOTS.get(p); d[2 * i] = Math.max(1, b8(m)); };
      dot(N.main[s], 0); for (const [i, dir, m] of Y.go) { const L = run(i, dir, m), l = N.L(i); dot(dir > 0 ? l.a : l.b, m); dot(dir > 0 ? l.b : l.a, m + L); } run(N.links, 1, Y.long); dot(HOME, all); }
    W.needsUpdate = D.needsUpdate = true;
  }
  // (fourth: the town's own name, which is no station)
  // ---- the names: a few where one looks from afar, more as one comes nearer; with a station chosen those of its way
  const AT = [0, 0], M = new THREE.Matrix4(), _p = new THREE.Vector3(), CHOSE = ['Praterstern', 'Karlsplatz', 'Spittelau', 'Westbahnhof', 'Stephansplatz', 'Schottenring', 'Landstraße', 'Längenfeldgasse', 'Volkstheater'];
  const spot = (s, o) => { if (s < 0) { AT[0] = AT[1] = 0; } else Z.net.at(Z.net.main[s], AT); _p.set(AT[0], high(AT[0], AT[1]), -AT[1]).applyMatrix4(M); o[0] = _p.x; o[1] = _p.y; o[2] = _p.z; o[3] = .018; };
  const plates = { key: '', n: 0, all: 0, at: (i, o) => spot(names[i][0], o), name: i => names[i][1], what: i => names[i][2], bare: i => !!names[i][3], a: 0, mode: 'near', lone: true, dt: 0, big: 1, room: [.62, 1.02, 1.12] };
  function say(lw, a, dt) {
    const N = Z.net; let key;
    if (sel >= 0) { key = 'way ' + sel; if (key !== plates.key) { const Y = Z.wayOf(sel); names = [[sel, N.names[sel], Y.legs.length ? 'take the ' + N.lines[Y.legs[0].line].name : ''], ...Y.legs.slice(1).map(l => [l.from, N.names[l.from], 'change to the ' + N.lines[l.line].name]), ...(sel === N.home ? [] : [[N.home, N.names[N.home], 'get off here']]), [HOME, 'Our hall', 'in the Prater']]; } }
    else { const n = lw > 4.08 ? 0 : lw > 3.78 ? 4 : lw > 3.52 ? 6 : 9; key = 'rest ' + n; if (key !== plates.key) { names = CHOSE.slice(0, n).map(w => [N.names.indexOf(w), w, '']); if (n > 4) names.push([HOME, 'Our hall', '']); if (!n) names.push([N.names.indexOf('Karlsplatz'), 'Vienna', '', true]); } }   // (from far off the town is one name, and no sign of a line: six signs, a station and the town lay on one another there)
    plates.key = key; plates.n = names.length; plates.all = names.length; plates.a = a; plates.dt = dt; if (a > .02) NETSAY.show(plates);
  }
  // the signs: each at an end of its line that is in view; where both lie behind a board, under a name or outside, as far along the line as it takes. One a frame looks for a better place; it slides there, or goes and comes again
  // (come: how far out from our hall the lines have grown; a sign waits for its line. near: none while the whole net is a small thing in the picture, where six of them stood on one another and on both names)
  function sign(xr, dt, come, near) {
    const D = NETKIT.seat(), h = U.uSignR.value.x * D, w = 1.36 * h, R = NETSAY.now, one = turn = (turn + 1) % signs.length, see = (S, j, o) => { _p.set(S.P[3 * j], S.P[3 * j + 1], S.P[3 * j + 2]).applyMatrix4(M); const f = D / Math.max(.3, D - _p.z); o[0] = _p.x * f; o[1] = _p.y * f; return D - _p.z < .3 ? 0 : Math.min(NETSAY.looks(o[0] - w, o[1] - h), NETSAY.looks(o[0] + w, o[1] + h), NETSAY.looks(o[0] + w, o[1] - h), NETSAY.looks(o[0] - w, o[1] + h)); };
    signs.forEach((S, i) => {
      see(S, S.i, A1); S.x = A1[0]; S.y = A1[1]; const fresh = S.none;
      if (i === one || fresh) {
        S.none = false; see(S, 0, A1); see(S, S.n - 1, B1); const ax = A1[0], ay = A1[1], bx = B1[0], by = B1[1]; let best = -1, least = 4;
        for (let j = 0; j < S.n; j++) { const v = see(S, j, A1), x = A1[0], y = A1[1]; let c = 6 * (1 - v) + .5 * Math.min(4, Math.hypot(x - ax, y - ay), Math.hypot(x - bx, y - by)) - (Math.abs(j - S.to) < 2 && !fresh ? .15 : 0); if (c >= least) continue;
          if (R) for (let k = 0; k < R.n; k++) { const a = R.W[k] / 2 + w + .015 - Math.abs(x - R.X[k]), b = R.H / 2 + h + .015 - Math.abs(y - R.Y[k]); if (a > 0 && b > 0) c += 1 + 9 * Math.min(a, b); if (Math.hypot(x - R.P[4 * k], y - R.P[4 * k + 1]) < 1.6 * h) c += .8; }
          for (const T of signs) if (T !== S && T.a > .01) { const d = Math.hypot((x - T.x) / 1.36, y - T.y); if (d < 2.6 * h) c += 2 * (2.6 * h - d) / h; } if (c < least) { least = c; best = j; } }
        S.ok = best >= 0; if (best >= 0) { S.to = best; if (fresh) S.i = best; }
      }
      const v = see(S, Math.round(S.to), B1), leap = Math.hypot(B1[0] - S.x, B1[1] - S.y) > .5, on = S.ok && !leap ? 1 : 0; void v; if (leap && S.a <= .01) S.i = S.to; else if (!leap) S.i += (S.to - S.i) * (1 - Math.exp(-dt / .2));
      S.a = Math.max(0, Math.min(1, S.a + (on ? dt / .3 : -dt / .15))); const j = Math.min(S.n - 1, Math.floor(S.i)), q = Math.min(S.n - 1, j + 1), f = S.i - j, own = (sel >= 0 && !Z.wayOf(sel).legs.some(l => l.line === S.line) ? 1 - .8 * sat : 1) * Math.max(0, Math.min(1, (come - S.G[j]) / .05)); for (let k = 0; k < 3; k++) plate.at.array[4 * i + k] = S.P[3 * j + k] * (1 - f) + S.P[3 * q + k] * f; plate.at.array[4 * i + 3] = S.a * own * plates.a * near; });
    plate.at.needsUpdate = true;
  }
  const A1 = [0, 0], B1 = [0, 0];
  Z.plateOf = i => (names[i] && names[i][0] >= 0 && !names[i][3] ? 'city:' + names[i][1] : '');
  // ---- this frame
  const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const at = (T, x) => { let i = 0; while (i < T.length - 2 && x < T[i + 1][0]) i++; const [a, p] = T[i], [b, s] = T[i + 1], k = Math.min(1, Math.max(0, (a - x) / (a - b))); return p + (s - p) * k; };
  const LEAN = [[4.3, 0], [4.0, .20], [3.7, .46], [3.4, .58]], LINE = [[4.9, .0055], [4.4, .0070], [4.0, .0088], [3.6, .0098], [3.2, .0105]], RAIL = [[4.9, .0010], [4.4, .0016], [4.0, .0026], [3.6, .0036], [3.2, .0048]], STOP = [[4.9, .006], [4.4, .0095], [4.0, .015], [3.6, .024], [3.2, .029]], TRAMS = [[4.75, .35], [4.3, .62], [3.9, .85], [3.5, 1]], TINY = [[4.05, 0], [3.8, .8], [3.6, 1]], MANY = [[4.5, 0], [4.3, .35], [4.0, 1]];
  Z.put = (P, V, unit, foot) => {
    const S = V.nets, a = S ? S.net_city * 1 : 0; Z.root.visible = false; if (!Z.net || !rib || !plate || !(a > .003)) { young = -1; if (signs) for (const s of signs) { s.none = true; s.a = 0; } if (sel !== null && sel >= 0) { sel = null; } return false; }
    const lw = V.lw, xr = V.xr, want = S.net_sel.startsWith('city:') ? Z.net.names.indexOf(S.net_sel.slice(5)) : -1; if (want !== sel) { sel = want; light(sel); t0 = V.t; } if (t0 > V.t) t0 = V.t - 9;
    const off = xr ? 2.8 : 3.6, far = off * GL.world.scale.x, px = (xr ? .00125 : 2 / (Math.max(1, GL.renderer.domElement.clientHeight || 800) * GL.camera.projectionMatrix.elements[5])), picked = sel >= 0;
    sat += ((picked ? 1 : 0) - sat) * (1 - Math.exp(-Math.min(.1, V.dt || .016) / .12)); if (Math.abs(sat - (picked ? 1 : 0)) < .004) sat = picked ? 1 : 0;
    Z.root.scale.setScalar(1 / unit); Z.root.position.set(0, foot / unit, 0); Z.root.visible = true;
    const k = (xr ? 1 : 1.12) / off, long = Math.min(1, (V.t - t0) / 1.6); const near = Math.min(.55, 2.2 * Math.pow(10, lw) / Z.most), grown = a < .6 ? near * a / .6 : near + (1 - near) * (a - .6) / .4;
    // (it comes as it grew: out from our hall, line by line, its stops with it; and it goes back into it the same way, never as a ghost of itself, nor its stops without their lines. near: the share of its length that is in the picture, which most of the time is for)
    U.uShow.value.set(ease(Math.min(1, a * 9)), Math.min(S.net_link, grown) * 1.08, 1 - .72 * sat, long * 1.02); U.uSize.value.set(at(LINE, lw) * k, at(RAIL, lw) * k, at(STOP, lw) * k, at(TRAMS, lw)); U.uFar.value.set(far, px, at(TINY, lw), at(MANY, lw)); U.uTime.value = V.t; U.uPlain.value = FX.u.uFin.value < .5 ? 1 : 0;
    const A = trains.at, n = run.put(V.t, A.B); for (let i = 0, j = 0; i < 4 * n; i += 4, j += 8) { A.Q[i] = A.B[j]; A.Q[i + 1] = A.B[j + 1]; A.Q[i + 2] = A.B[j + 2]; A.Q[i + 3] = A.B[j + 3]; A.R[i] = A.B[j + 4]; A.R[i + 1] = A.B[j + 5]; A.R[i + 2] = A.B[j + 6]; } A.aP.needsUpdate = A.aD.needsUpdate = true;
    Z.root.updateMatrixWorld(true); NETSAY.from(Z.root, M); say(lw, ease((a - .35) / .35) * Math.min(1, S.net_link * 1.4), V.dt); U.uSignR.value.x = xr ? .0155 : 13.5 * px; sign(xr, Math.min(.1, V.dt || .016), Math.min(S.net_link, grown) * 1.08, ease((4.08 - lw) / .14));
    // (in a headset the panel hangs over the left third of the town: all of it stands so far to the right and a little higher while the lines are lit: the more, the wider it spreads. By that alone, never by where one looks)
    if (xr) { const x = at(LEAN, lw); NETSAY.aim(x, .18 * x); } return true;
  };
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Vector3(), _i = new THREE.Matrix4();
  Z.pick = ray => {
    if (!Z.root.visible) return -1; const i = NETSAY.hit(ray); if (i >= 0 && names[i] && names[i][0] >= 0 && !names[i][3]) return names[i][0]; _i.copy(Z.root.matrixWorld).invert(); _o.copy(ray.origin).applyMatrix4(_i); _d.copy(ray.direction).transformDirection(_i); let best = -1, least = 1e9; const N = Z.net, tiny = U.uFar.value.z > .3;
    for (let s = 0; s < N.n; s++) { if (!N.change[s] && !tiny) continue; N.at(N.main[s], AT); _q.set(AT[0], high(AT[0], AT[1]), -AT[1]).sub(_o); const l = _q.length(), c = _q.dot(_d) / l; if (c <= .9) continue; const w = Math.sqrt(Math.max(0, 1 - c * c)) / (N.change[s] > 1 ? 1.5 : N.change[s] ? 1.2 : .8); if (w < .022 && w < least) { least = w; best = s; } } return best;
  };
  Z.dispose = () => { for (const m of [RIB, DOT, RUN, SIGN]) m.dispose(); if (U.uSign.value) U.uSign.value.dispose(); for (const o of [rib, dots, trains, plate]) if (o) o.geometry.dispose(); };
  return Z;
})();
