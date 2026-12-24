// The gate's probes (src/notes/G.md, src/SPEC.md section 7): one still test at a time in place of the fall, in the story's own
// materials (D3.mat), for a headset's frame time. A helpers file, not a set. The bench's switch dive3.probe names one
// (HOST.bench.ab, only in a bench job; '' by default); the harness takes &probe=<name>. Nothing is made before one is asked
// for, and all of it is let go when none is, so the fall is then as it was. Meant for around you (the seat's place): on a page
// the shells fill the view too, the loaves may lie beside it. Names (DIVE_PROBES):
//   empty                 nothing: the floor, the story's own panel alone (with dive3.fill 1 or 500 beside it, a plain layer)
//   dry gloss leaf wet lacquer water haze glass     that family on a shell round your head: the whole eye, drawn once
//   lamp                  20,000 lights over the view, the most a level may have
//   loaf.near loaf.far loaf.low     hollow bent loaves cut by a level plane: under you, the same three times as far and as
//                         large, and just under your eyes, seen along; green pins stand half in each cut face. With .whole
//                         after it: the same loaves uncut
//   tris                  150,000 triangles in 22 draws and 10 programs
const DPROBE = { on: '', g: null, now: null, made: {} };
const PB_R = 8;   // the shells' radius, units (2.9 m: behind the panel, so what the panel costs is in the floor and in every probe alike)

// ---- shapes in the file format's arrays: at(u, v) -> { p, n, t (the tangent), col, rough, ao, thick (0..1), cut }
function pbSurf(M, nu, nv, at) {
  const b = M.p.length, unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const o = at(i / nu, j / nv); o.n = unit(o.n); o.t = unit(o.t); o.uv = [i / nu, j / nv]; M.p.push(o); }
  const face = (a, c, d) => {   // (turned to face the way its normals do)
    const A = M.p[a].p, B = M.p[c].p, C = M.p[d].p, x = [0, 1, 2].map(k => B[k] - A[k]), y = [0, 1, 2].map(k => C[k] - A[k]), n = [0, 1, 2].map(k => M.p[a].n[k] + M.p[c].n[k] + M.p[d].n[k]);
    if ((x[1] * y[2] - x[2] * y[1]) * n[0] + (x[2] * y[0] - x[0] * y[2]) * n[1] + (x[0] * y[1] - x[1] * y[0]) * n[2] < 0) M.i.push(a, d, c); else M.i.push(a, c, d);
  };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + 1, d = a + nu + 1, e = d + 1; face(a, c, e); face(a, e, d); }
  return M;
}
function pbGeo(M, thickMax = 1) {
  const n = M.p.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], u8 = v => Math.max(0, Math.min(255, Math.round(v * 255))), s16 = v => Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
  for (const o of M.p) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], o.p[k]); hi[k] = Math.max(hi[k], o.p[k]); }
  const size = lo.map((v, k) => Math.max(1e-6, hi[k] - v)), wide = Math.max(...size);
  const P = new Uint16Array(3 * n), N = new Int16Array(2 * n), C = new Uint8Array(4 * n), B = new Uint8Array(4 * n), K = new Uint8Array(4 * n), U = new Uint16Array(2 * n), T = new Int16Array(2 * n);
  M.p.forEach((o, i) => {
    const s = Math.abs(o.n[0]) + Math.abs(o.n[1]) + Math.abs(o.n[2]); let x = o.n[0] / s, y = o.n[1] / s;
    if (o.n[2] < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
    const e = [s16(x), s16(y)]; if (Math.abs(e[0]) + Math.abs(e[1]) === 32767) e[0] += e[0] > 0 ? -1 : 1;
    // (the tangent as an angle about the normal, in the format's one frame)
    const z = o.n[2] < 0 ? -1 : 1, k = -1 / (z + o.n[2]), m = o.n[0] * o.n[1] * k, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const an = Math.atan2(dot(o.t, [m, z + o.n[1] * o.n[1] * k, -o.n[1]]), dot(o.t, [1 + z * o.n[0] * o.n[0] * k, z * m, -z * o.n[0]])) / (2 * Math.PI), c = o.col || [.5, .5, .5], q = o.cut || [0, 0];
    P.set(o.p.map((v, j) => Math.round((v - lo[j]) / size[j] * 65535)), 3 * i); N.set(e, 2 * i);
    C.set([u8(Math.sqrt(c[0])), u8(Math.sqrt(c[1])), u8(Math.sqrt(c[2])), u8(o.rough === undefined ? .5 : o.rough)], 4 * i);
    B.set([u8(o.ao === undefined ? 1 : o.ao), 255, u8(o.thick === undefined ? 1 : o.thick), Math.round((an - Math.floor(an)) * 256) & 255], 4 * i);
    K.set([0, 255, 0, 0], 4 * i); U.set(o.uv.map(v => Math.round(v * 65535)), 2 * i); T.set(q.map(v => s16(v / wide)), 2 * i);
  });
  const g = new THREE.BufferGeometry(), put = (k, a, w) => g.setAttribute(k, new THREE.BufferAttribute(a, w, true));
  put('position', P, 3); put('aN', N, 2); put('aCol', C, 4); put('aBake', B, 4); put('aKind', K, 4); put('aUv', U, 2); put('aCut', T, 2);
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(M.i) : new Uint16Array(M.i), 1));
  g.userData = { box: [lo, size], thickMax };
  return g;
}
// copies of a shape: { p, s, yaw, roll, tint }
function pbCrowd(g, L) {
  const c = new THREE.InstancedBufferGeometry(), n = L.length, P = new Float32Array(4 * n), Q = new Int16Array(4 * n), T = new Uint8Array(4 * n), W = new Float32Array(2 * n), q = new THREE.Quaternion(), e = new THREE.Euler();
  c.index = g.index; for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.userData = g.userData; c.instanceCount = n;
  L.forEach((o, i) => { P.set([...o.p, o.s || 1], 4 * i); q.setFromEuler(e.set(o.roll || 0, o.yaw || 0, 0, 'YXZ')); Q.set([q.x, q.y, q.z, q.w].map(v => Math.round(v * 32767)), 4 * i); T.set((o.tint || [1, 1, 1]).map(v => Math.round(255 * Math.sqrt(v))).concat(255), 4 * i); W.set([99, -99], 2 * i); });
  const put = (k, a, w, z) => c.setAttribute(k, new THREE.InstancedBufferAttribute(a, w, z));
  put('iPos', P, 4, false); put('iQuat', Q, 4, true); put('iTint', T, 4, true); put('iWin', W, 2, false);
  return c;
}
const pbWave = (p, f, s = 0) => Math.sin(p[0] * f + s) * Math.sin(p[1] * f * 1.13 + 2 * s) + Math.sin(p[2] * f * .9 + 3 * s) * Math.sin(p[0] * f * 1.3 - s);
// a ball of any radius with a soft swell in it; inside: seen from its middle
const pbBall = (R, cols, o = {}) => (u, v) => {
  const a = 2 * Math.PI * u, b = Math.PI * v, d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], w = pbWave(d, 9, 1), k = Math.max(0, Math.min(1, .5 + .4 * pbWave(d, 5))), s = o.inside ? -1 : 1, c = o.c || [0, 0, 0];
  return { p: d.map((x, i) => c[i] + x * R), n: d.map((x, i) => s * x + .25 * Math.sin(7 * d[(i + 1) % 3] + 2 * i)), t: [-Math.sin(a), 0, Math.cos(a)], col: cols[0].map((x, i) => x + (cols[1][i] - x) * k), rough: (o.rough || .4) + .05 * w, ao: .8 + .1 * w, thick: .5 + .2 * w };
};

// ---- the materials: no haze (the numbers alone: the text is the same), the grain and, where the family may read twice, a picture
const pbClear = () => ({ uHaze: { value: new THREE.Vector4(0, 0, 100, 1) }, uClose: { value: new THREE.Vector2(1e5, 1e6) } });
const PB_TONE = 's.alb *= 0.86 + 0.28 * d3G.z; s.rough += (d3G.w - 0.5) * 0.3;';
const pbBody = (tone, pic) => `void d3Body(inout Surf s, vec3 L) {\n${pic ? '  vec4 w = texture(uNoise, vUv * vec2(9.0, 5.0)); s.alb *= 0.6 + 0.8 * w.x;\n' : ''}#ifdef D3_GRAIN\n  ${tone}\n#endif\n}\n`;
const PB_FAM = {   // each family as the levels will ask for it: colours, roughness, grain, its options
  dry: { cols: ['#a83a30', '#84261f'], rough: .9, grain: 2, two: true }, gloss: { cols: ['#24507f', '#c08a5c'], rough: .42, grain: 7, two: true, o: { gloss: true } },
  leaf: { cols: ['#5d7a30', '#a4ac48'], rough: .6, grain: 3 }, wet: { cols: ['#a03a3c', '#7a2430'], rough: .28, grain: 5, two: true },
  lacquer: { cols: ['#b7a8dc', '#ffb25e'], rough: .3, grain: 7 }, water: { cols: ['#1c3f63', '#3c6a72'], rough: .1 }, glass: { cols: ['#ffd8c0', '#b8d4ff'], rough: .1 },
};
const pbCols = f => PB_FAM[f].cols.map(D3.lin);
function pbMat(f, geo, k = 3, o = {}) {
  const F = PB_FAM[f], u = Object.assign(pbClear(), { uGrainK: { value: k }, uGrainA: { value: .2 } }, o.uniforms), own = Object.assign({ geo }, F.o, o, { uniforms: u });
  if (F.grain) { own.grain = F.grain; own.grainUv = false; }
  if (!own.body && f !== 'water' && f !== 'glass') own.body = pbBody(f === 'leaf' ? 's.alb *= 0.62 + 0.76 * d3G.z;' : f === 'lacquer' ? '' : f === 'gloss' ? 's.alb *= 0.86 + 0.28 * d3G.z;' : PB_TONE, F.two);
  return D3.mat(f === 'gloss' ? 'dry' : f, own);
}
const pbMesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; return o; };

function pbShell(f) {
  if (f === 'haze') {   // the spine's own backdrop, its medium shown in AR too (diveProbe gives it the colour)
    const g = new THREE.SphereGeometry(1, 24, 16); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 };
    const m = D3.mat('haze', { geo: g, uniforms: { uMed: { value: new THREE.Vector4() } } });
    return { parts: [pbMesh(g, m, 'haze')], tick() { const a = D3.u.uMed.value; m.uniforms.uMed.value.set(a.x, a.y, a.z, 0); } };
  }
  const g = pbGeo(pbSurf({ p: [], i: [] }, 64, 40, pbBall(PB_R, pbCols(f), { inside: true, rough: PB_FAM[f].rough })));
  return { parts: [pbMesh(g, pbMat(f, g, .75), f)] };
}
function pbLamp() {
  const n = 20000, P = new Float32Array(3 * n), C = new Uint8Array(4 * n), K = new Uint8Array(4 * n), lo = Math.cos(65 * Math.PI / 180);   // (spread evenly within 65 degrees of straight ahead)
  for (let i = 0; i < n; i++) { const z = lo + (1 - lo) * (i + .5) / n, r = Math.sqrt(1 - z * z), a = i * 2.399963; P.set([PB_R * r * Math.cos(a), PB_R * r * Math.sin(a), -PB_R * z], 3 * i); C.set([255, 224, 178, 90 + (i * 97) % 166], 4 * i); }
  const g = new THREE.BufferGeometry(), put = (k, a, w, z) => g.setAttribute(k, new THREE.BufferAttribute(a, w, z)); put('position', P, 3, false); put('aCol', C, 4, true); put('aKind', K, 4, true);
  const dot = new THREE.Vector4(.3, 16, 16, .5), m = D3.mat('lamp', { uniforms: Object.assign(pbClear(), { uDot: { value: dot }, uLamps: { value: 1 } }) }), o = new THREE.Points(g, m);
  o.name = 'lamp'; o.frustumCulled = false;
  return { parts: [o], tick() { dot.y = dot.z = Math.max(2, .0095 * 2 * D3.u.uPx.value); } };   // (a light a fixed share of the picture's height, whatever the resolution)
}
// the loaves: a capsule along x, bent upwards, hollow (the plan's work/loaf.glsl; the inside test unbends the place on the cut)
const PB_LOAF = { h: .24, r: .19, w: .05, k: [.55, -.35], cut: .04 }, PB_IN = `uniform vec3 uBend;
float d3In(vec3 d, vec3 N) {
  vec3 q = vL + vLV * (d.y / vV.y);
  q.y -= (uBend.x + uBend.y * q.x) * q.x * q.x;
  q.x = max(abs(q.x) - uBend.z, 0.0);
  float w = dot(q, q); d3Q = w;
  return d3Soft(min(w - vCut.y * vCut.y, vCut.z * vCut.z - w));
}`;
// (units: how far the cut lies under your eyes, how large the loaves are, how many times as large as the near ones, their rows)
const PB_LIE = { near: { y: 1.1, s: 1.7, k: 1, rows: 5 }, far: { y: 3.3, s: 5.1, k: 3, rows: 5 }, low: { y: .38, s: 1.7, k: 1, rows: 2 } };
function pbLoaves(where, whole) {
  const { h, r, w, k, cut } = PB_LOAF, L = PB_LIE[where], M = { p: [], i: [] }, cols = ['#d9822b', '#f0b060'].map(D3.lin);
  const skin = (R, sg, col) => (u, v) => {
    const a = 2 * Math.PI * u, s = (v - .5) * 2 * (h + R * Math.PI / 2), b = Math.max(0, Math.min(1.5707, (Math.abs(s) - h) / R)), g = Math.sign(s), x = g * (Math.min(Math.abs(s), h) + R * Math.sin(b)), q = R * Math.cos(b), n = [g * Math.sin(b), Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a)];
    const sl = 2 * k[0] * x + 3 * k[1] * x * x;   // (the bend leans the normal: the outward one of a sheared body)
    return { p: [x, q * Math.cos(a) + (k[0] + k[1] * x) * x * x, q * Math.sin(a)], n: [n[0] - sl * n[1], n[1], n[2]].map(v => v * sg), t: [1, sl, 0], col, rough: .3, thick: 1, cut: [sg * R, sg < 0 ? r : r - w] };
  };
  pbSurf(M, 28, 30, skin(r, 1, cols[0])); pbSurf(M, 28, 30, skin(r - w, -1, cols[1]));
  // (rows of them, the middle one ahead of you; every other one rolled a little, the rest level with a pin at each side of the wall)
  const list = [], pins = [], y = -cut;
  for (let j = 0; j < L.rows; j++) for (let i = -2; i <= 2; i++) {
    const odd = (i + j + 4) % 2 === 1, yaw = .35 * Math.sin(3 * i + 2 * j), p = [(i * .95 + (j % 2) * .3) * L.s, -L.y + y * L.s, (-.35 - j * .62) * L.s];
    list.push({ p, s: L.s, yaw, roll: odd ? .22 : 0, tint: [.85 + .15 * Math.sin(i + 3 * j), .8, .8] });
    if (!odd) for (const z of [-1, 1]) { const q = z * Math.sqrt((r - w / 2) * (r - w / 2) - cut * cut); pins.push({ p: [p[0] + q * Math.sin(yaw) * L.s, -L.y, p[2] + q * Math.cos(yaw) * L.s], s: L.s }); }
  }
  const g = pbCrowd(pbGeo(M, w), list), uCut = { value: 0 }, U = { uCut, uBend: { value: new THREE.Vector3(k[0], k[1], h) }, uCap: { value: new THREE.Vector4(...D3.lin('#7a3a18'), 1) }, uCapL: { value: new THREE.Vector4(...D3.lin('#ffd9a0'), .008 * L.k) } };
  // (the family's own body for a cut: the face and its line; the whole one has the tone alone, both the same grain)
  const o = whole ? { side: THREE.DoubleSide, body: pbBody(PB_TONE) } : { cut: 'cap', inside: PB_IN, uniforms: U, body: `void d3Body(inout Surf s, vec3 L) {\n#ifdef D3_GRAIN\n  ${PB_TONE}\n#endif\n  if (d3Line()) s.alb = uCapL.rgb; else if (d3Cut > 0.5) s.alb = uCap.rgb;\n}\n` };
  const pg = pbCrowd(pbGeo(pbSurf({ p: [], i: [] }, 12, 8, pbBall(.016, [[0, .5, 0], [0, .5, 0]]))), pins), pm = pbMat('dry', pg, 1, { body: 'void d3Body(inout Surf s, vec3 L) { s.alb = vec3(0.0); s.glow = vec3(0.0, 1.5, 0.0); }' });
  const loaf = pbMesh(g, pbMat('wet', g, 4, o), 'loaf'), pin = pbMesh(pg, pm, 'pins'); pin.renderOrder = 1;
  return { parts: [loaf, pin], tick(s) { uCut.value = s.y - L.y; } };
}
function pbTris() {
  const parts = [], kinds = ['dry', 'gloss', 'leaf', 'wet', 'lacquer'], turn = 2.399963, geo = {};
  // where the k-th of n things lies: over the view's lower middle, on a slope that rises away from you
  const at = (k, n) => { const r = Math.sqrt((k + .5) / n), a = k * turn, x = 3.3 * r * Math.cos(a), y = 2.9 * r * Math.sin(a); return [x, y - .5, -3.6 - .55 * y]; };
  for (let i = 0; i < 22; i++) {
    const f = kinds[i % 5], many = i % 2 === 1, key = f + many;
    const g = geo[key] = geo[key] || pbGeo(pbSurf({ p: [], i: [] }, many ? 31 : 62, many ? 10 : 55, pbBall(many ? .24 : .52, pbCols(f), { rough: PB_FAM[f].rough })));
    const q = many ? pbCrowd(g, Array.from({ length: 11 }, (_, k) => ({ p: at(11 * i + k, 242), s: .9 + .2 * Math.sin(k), yaw: k }))) : g;
    const o = pbMesh(q, pbMat(f, q, 3), 'tris ' + i); if (!many) o.position.set(...at(i, 22));
    parts.push(o);
  }
  return { parts };
}
// each probe: how it is made and how many times over it draws the eye, counted in software for an eye of a Quest 3's shape
// (test P counts them again): over the pixels its shader works on, glass its see-through layers
const DIVE_PROBES = { empty: { make: () => ({ parts: [] }), over: 0 } };
for (const f of ['dry', 'gloss', 'leaf', 'wet', 'lacquer', 'water', 'haze', 'glass']) DIVE_PROBES[f] = { make: () => pbShell(f), over: 1, glass: f === 'glass' ? 1 : 0 };
DIVE_PROBES.lamp = { make: pbLamp, over: 1.48 };
// (cut: hidden or not, every triangle's pixels are worked on, since a cut writes its own depth; whole: only what shows)
// seen: what of it shows; add: what a cut that lies across the view costs over the line (measured on a Quest 3, 22 December 2026)
for (const [w, a, b, add] of [['near', 1.32, .48, 1.3], ['far', 1.32, .48, 1.3], ['low', 2.13, .7, 0]]) { DIVE_PROBES['loaf.' + w] = { make: () => pbLoaves(w, false), over: a, seen: b, add }; DIVE_PROBES['loaf.' + w + '.whole'] = { make: () => pbLoaves(w, true), over: b }; }
DIVE_PROBES.tris = { make: pbTris, over: .51 };

// Each frame, after diveApply: name the probe on show ('' none), scale the ruler's group (out of the way meanwhile). What it
// hides is shown again by the next diveApply, so leaving one leaves nothing behind.
function diveProbe(name, scale) {
  name = String(name || '');
  if (!name && !DPROBE.on) return;
  if (name !== DPROBE.on) {
    DPROBE.on = name; if (DPROBE.now) DPROBE.now.g.visible = false; DPROBE.now = null;
    if (!name) {
      if (DPROBE.g) { DIVE.root.remove(DPROBE.g); DPROBE.g.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); }
      DPROBE.g = null; DPROBE.made = {}; return;
    }
    if (!DIVE_PROBES[name]) console.warn('dive3.probe: no probe ' + name + ' (' + Object.keys(DIVE_PROBES).join(', ') + ')');
    else {
      if (!DPROBE.g) { DPROBE.g = new THREE.Group(); DPROBE.g.name = 'd3:probe'; DIVE.root.add(DPROBE.g); }
      let p = DPROBE.made[name];
      if (!p) { p = DPROBE.made[name] = DIVE_PROBES[name].make(); p.g = new THREE.Group(); p.g.name = name; for (const o of p.parts) p.g.add(o); DPROBE.g.add(p.g); }
      p.g.visible = true; DPROBE.now = p;
    }
  }
  for (const k of DIVE_CHAIN) DIVE.sets[k].group.visible = false;
  if (DIVE.bg) DIVE.bg.visible = false;
  if (AROUND.group) AROUND.group.visible = false;
  if (scale) scale.visible = false;
  if (!DPROBE.now) return;
  const s = D3.u.uSeat.value; DPROBE.g.position.copy(s);   // (about the placed seat, never the live head)
  if (DPROBE.now.tick) DPROBE.now.tick(s);
}
// the probe on show in numbers, with what the plan's cost line expects of it, ms an eye (for the bench's script and test P)
function diveProbeSay() {
  const d = DIVE_PROBES[DPROBE.on], p = DPROBE.now; if (!d || !p) return null;
  let draws = 0, tris = 0, points = 0; const progs = new Set(), mats = [];
  for (const o of p.parts) { const g = o.geometry, m = o.material, n = g.index ? g.index.count : g.attributes.position.count, k = g.isInstancedBufferGeometry ? g.instanceCount : 1; draws++; if (o.isPoints) points += n; else tris += n / 3 * k; progs.add(m.vertexShader + m.fragmentShader + JSON.stringify(m.defines) + m.side); if (o.name !== 'pins') mats.push(m); }
  const c = mats.map(m => D3.ops(m)), l = mats.map(m => D3.limit(m)), mean = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0), ops = mean(c.map(x => x.f));
  // (the cost line measured on a Quest 3: SPEC.md, section 9; a light counts as a triangle)
  const work = d.seen ? d.seen + .65 * (d.over - d.seen) : d.over, at = o => .006 * work * o + 1.5 * (tris + points) / 1e5 + (d.add || 0);
  return { name: DPROBE.on, draws, tris, points, programs: progs.size, over: d.over, work, add: d.add || 0, ops: Math.round(ops), limit: Math.round(mean(l.map(x => x.f))), reads: Math.max(0, ...c.map(x => x.reads)), ms: +at(ops).toFixed(2), most: +at(mean(l.map(x => x.f))).toFixed(2), held: c.every((x, i) => x.f <= l[i].f && x.reads <= l[i].reads) };
}
