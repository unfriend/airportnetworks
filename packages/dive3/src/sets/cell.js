// All the way in 3, cell (S7): inside one liver cell. One still piece, the cell carved open (cell.room of data/cell.bin,
// src/models/cell-lid.mjs), in millionths of a metre from the focus over 12.5: the fall is a pure zoom into it, so nothing here is
// cut by a shader, sinks, shrinks or is let go in sight. It leaves past the frame's edges, and at the end the air closes on it.
// Until Z -4.4 the cells' lids stand higher than their cut (PL.slab): so long the whole cell rides up there with them (uRide).
// THE WINDOW: the cell keeps its skin (cell.skin, src/models/cell-window.mjs), a cushion like its neighbours', and a round window opens in
// its top: the middle goes glassy, an opening with a soft lip widens (CELL_WIN: one text for the skin, which stands round it, and for
// all that is in the cell, which lies low and in its shade under the lip and comes up as the rim passes over it)
const CELL_WIN = {
  // uWin: how wide (under 0.7 an uneven oval, 1 the cell's own outline, over it what lies inside has all come up), how thick its lip (1: whole), how far the
  // skin has sunk (the cell's units), how plump it is, 0 as its neighbours, 1 (more swollen, its shoulders wider, higher on its far side). cwRim: how far the rim is from the middle that way (d: a direction, x and z)
  glsl: `
uniform highp vec4 uWin; uniform highp float uWide;
highp float cwOut(highp vec2 d) { highp vec2 b = abs(d) / vec2(0.99 - 0.075 * d.y, 1.095); b *= b; return inversesqrt(sqrt(dot(b, b))); }
highp float cwRim(highp vec2 d) { return uWin.x * mix(0.98 + 0.16 * d.x * d.y + 0.07 * d.x * (4.0 * d.x * d.x - 3.0) - 0.05 * d.y * (3.0 - 4.0 * d.y * d.y) + 0.05 * d.y, cwOut(d), smoothstep(0.92, 1.15, uWin.x)); }
`,
  T: [[-4.25, 0], [-4.32, .15], [-4.4, .32], [-4.5, .48], [-4.6, .6], [-4.7, .7], [-4.8, .80], [-4.9, .895], [-5.0, .985], [-5.1, 1.14], [-5.2, 1.42], [-5.3, 1.8]], to: -5.24,
  // how much wider than true everything round the nucleus is drawn, our own cell's outer half and its neighbours alike (sets/cells.js), growing from its first number at
  // its second: so you are in the cell, and its rim is past you, before the zoom alone would have brought you there
  WIDE: [.5, -4.57, -5.02], wide(Z) { const x = Math.min(1, Math.max(0, (this.WIDE[1] - Z) / (this.WIDE[1] - this.WIDE[2]))); return 1 + this.WIDE[0] * x * x * (3 - 2 * x); },
  // how much lower the cell's skin has come to stand than the plane its neighbours' tops ride in, um (what lies in it has come down by Z -4.4)
  down(Z) { const x = Math.min(1, Math.max(0, (-4.15 - Z) / .6)); return Math.max(0, 2e5 * Math.pow(10, Z) - 2.27) * x * x * (3 - 2 * x); },
  open(Z) {   // (through the table without a jump in its speed)
    const T = this.T, n = T.length - 1; if (Z >= T[0][0]) return 0; if (Z <= T[n][0]) return T[n][1]; let i = 0; while (Z < T[i + 1][0]) i++;
    const g = j => (j < 0 || j >= n ? 0 : (T[j + 1][1] - T[j][1]) / (T[j + 1][0] - T[j][0])), at = j => (j === 0 || j === n ? g(Math.min(j, n - 1)) : 2 * g(j - 1) * g(j) / (g(j - 1) + g(j))), w = T[i + 1][0] - T[i][0], x = (Z - T[i][0]) / w, y = 1 - x;
    return y * y * (1 + 2 * x) * T[i][1] + x * x * (1 + 2 * y) * T[i + 1][1] + x * y * w * (y * at(i) - x * at(i + 1));
  },
};
// what every corner carries: vKind.x the part (0 whole bodies, 1 rough ER, 2 the layer below, 3 sugar, 4 smooth ER, 5 Golgi, 6 and 7
// round things, 8 the skin, 9 opened bodies, 10 our stand-in for the nucleus), vKind.w on the rough ER how thick its ribosomes stand there.
// d3Move turns the two into what a pixel needs: x how much of the grain shows as light and shade, w how strong the ribosomes are.
// Under the skin the cell lies low (rise: models/cell-place.mjs has the same numbers; DROP: lower still towards the wall), and dim; inside the window it comes up to its place.
// uFold: near its last edge (uGone) the ground bends down, so that in AR it ends as the back of a hill and not as a cut
const ROOM_MOVE = CELL_WIN.glsl + `uniform highp float uRide, uUpto; uniform highp vec3 uSweep, uFold; uniform highp vec4 uDome; uniform vec4 uCalm; uniform vec2 uRibo;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp float back = 0.0; if (uSweep.z != 0.0) { highp float a = 2.0 * (uSweep.x - length(p) * uSweep.y); vMelt = uSweep.z > 0.0 ? a : 2.0 - a; back = uSweep.z > 0.0 ? 0.0 : clamp(5.0 * a - 4.0, 0.0, 1.0); }   // (the finer size comes in from the focus outwards: SWEEP)
  if (vKind.x > 9.5) p = mix(p, uDome.xyz, uDome.w);   // (it sinks into the real one, and is gone in there)
  vec3 V = (uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz; float er = step(0.5, vKind.x) * step(vKind.x, 1.5), c = max(uCalm.w, 0.85 * smoothstep(3.4, 5.4, length(V) * uFold.z)) * er;
  vCol.rgb = mix(vCol.rgb, uCalm.rgb, c); vBake.x = mix(vBake.x, 0.36, c); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.8 * c));
  float one = vKind.x < 0.5 || (vKind.x > 2.5 && vKind.x < 3.5) || (vKind.x > 5.5 && vKind.x < 6.5) || (vKind.x > 8.5 && vKind.x < 9.5) ? 1.0 : 0.0; highp vec2 mc = mix(p.xz, vUv * 2.56 - vec2(1.36, 1.28), one);
  { highp vec2 a = mc - vec2(NUCX, NUCZ); highp float l = length(a) + 1e-5, o = l / cwOut(a / l), g = 1.0 + (uWide - 1.0) * min(max(o - 0.45, 0.0) / 0.55, 1.0); p.xz = mix(p.xz, mc + (p.xz - mc) * g, one);
  highp vec2 k = vec2(1.0, a.y < 0.0 ? RN : RS), b = a * k; highp float r = sqrt(sqrt(dot(b * b, b * b))) + 1e-6, e = max(r - RFROM, 0.0), w = mix(RSIDE, RSEAT, smoothstep(RA, RB, mc.y / (length(mc) + 1e-6))), up1 = w * e * e / (e + RSOFT);
  p.y += one * (g - 1.0) * (p.y - up1 - 0.16);   // (a body drawn wider is drawn higher too, and stands on the ground as deep as before)
  if (uWin.x < 1.75) {
    highp float in1 = cwRim(a / l) - l, up = smoothstep(WLOW0, WLOW1, in1), low = 1.0 - up * uUpto;
    float hs = fract(sin(dot(floor(mc * 300.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    p.y -= low * up1 + (1.0 - up) * (DROP1 * smoothstep(0.34, 0.66, r) + DROP2 * smoothstep(0.66, 1.0, o)) + one * hs * BUMP * smoothstep(0.42, 0.6, r) * low; n = normalize(vec3(n.xz + b * b * b * k * (low * w * n.y * e * (e + 2.0 * RSOFT) / ((e + RSOFT) * (e + RSOFT) * r * r * r)), n.y).xzy);
    float lit = smoothstep(-0.10, 0.20, in1 + SHADE * dot(uKey.xz, a / l)); vCol.rgb *= mix(vec3(0.22, 0.30, 0.40), vec3(1.0), lit); vBake.xy *= 0.3 + 0.7 * lit;
  }
  p.xz += mc * (g - 1.0); mc *= g; }
  // (its satin, a corner at a time: a broad soft light where the lamp lies, a cool one along every edge that turns away. A pixel at
  // a time, D3's gloss, it is dearer by a half)
  V = normalize(V); float h = max(dot(n, normalize(V + uKey)), 0.0), g = 1.0 - max(dot(n, V), 0.0);
  h *= h; h *= h; h *= h; g *= g; vCol.rgb = vCol.rgb * (1.0 + 0.45 * h) + vec3(0.10, 0.17, 0.20) * (0.02 * h + g * g * vBake.x);
  // (at the edge the ground bends down; sheets bend with it, but a body tips over as one piece about its own middle, in vUv, and has shrunk into the ground before the edge comes: nothing is cut through)
  highp float d = length(vec3(mc.x, p.y * (1.0 - one), mc.y)) * uFold.x, o = smoothstep(0.62, 1.02, d); p.y -= o * o * uFold.y; o = one * smoothstep(0.78, 0.94, d); p.xz = mix(p.xz, mc, o); p.y -= 0.075 * (vKind.x > 2.5 && vKind.x < 3.5 ? o : one * smoothstep(0.48, 0.95, d)) - uRide;
  if (back > 0.0) p -= 0.03 * back * (uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz;   // (where the other size leaves it draws back along the ray, behind the finer one)
  vKind.x = vKind.x > 2.5 && vKind.x < 3.5 ? 1.15 : 0.24; vKind.w *= er * uRibo.x;
}`;
// (while the sheets are a pixel or two apart they are drawn calm, one soft tone: uCalm.
// the ribosomes: strewn dots, crowds and rows of them with bare places between, a read of the grain's sixth picture, whose own
// smaller sizes turn them into an even tone before they are two pixels wide)
const ROOM_BODY = `
void d3Body(inout Surf s, vec3 L) {
  vec4 r = texture(uGrain, vec3(vUv * vec2(42.4, 0.909), 6.0));
  s.alb *= 1.0 + vKind.x * (d3G.z - 0.5) + vKind.w * clamp(5.6 - 12.0 * r.w, 0.0, 1.0);
}`;
const ROOM_NUM = C => { const k = 12.5, at = C.nucleus.at.map(v => v * 1e6 / k), N = { NUCX: at[0], NUCZ: at[2], RFROM: 4.2 / k, RSOFT: 2.6 / k, RSIDE: .74, RSEAT: .06, RA: .25, RB: .92, RN: 12.5 / 11.6, RS: 12.5 / 16.5, DROP1: 1.3 / k, DROP2: 4.2 / k, BUMP: .8 / k, WLOW0: -.6 / k, WLOW1: 6.2 / k, SHADE: .10 }; return (D3.melt ? '' : 'float vMelt;') + ROOM_MOVE.replace(/\b(NUCX|NUCZ|RFROM|RSOFT|RSIDE|RSEAT|RA|RB|RN|RS|DROP1|DROP2|BUMP|WLOW0|WLOW1|SHADE)\b/g, m => { const v = N[m].toFixed(6); return v[0] === '-' ? '(' + v + ')' : v; }); };
// round the seat, in the closed view alone: soft shapes that stand out of the air's own colour by vKind.w, first overhead, then all round (uFar.x), gone by uFar.y; uFar.z: 1 while the cell still climbs in front
const ROOM_FARMOVE = `
uniform highp vec3 uFar; uniform highp vec4 uBall, uTurn;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float rim = mix(-0.95, mix(mix(0.12, -0.40, smoothstep(0.97, 1.0, uFar.x)), 0.10, smoothstep(0.5, -0.4, p.z)), uFar.z);   // (none is cut by the crest of the cell's far slope or by the neighbours, which fade into the air: they begin above them)
  vKind.w *= uFar.y * smoothstep(0.0, 1.0, uFar.x * 2.4 - 1.4 * (1.0 - max(p.y, 0.0))) * smoothstep(rim, rim + 0.28, p.y);
  p = uBall.xyz + uBall.w * (p + 2.0 * cross(uTurn.xyz, cross(uTurn.xyz, p) + uTurn.w * p));   // (round the seat, upright)
}`;
const ROOM_FARBODY = 'void d3Body(inout Surf s, vec3 L) { d3Hz = vec2(1.0 - vKind.w, 1.0); s.alb = vec3(0.0); s.wet = 0.0; s.glow = vCol.rgb; }';
// the skin (src/models/cell-window.mjs says what its corners carry). In the cell's units, WU of them a millionth of a metre. The cushion's height is the tissue's own
// sum (rise in models/tissue-plan.mjs), so it stands among its neighbours as one of them. uNew: how far it has risen out of the painted ground with
// them, and what it still lies lower; uGlass: how glassy, out to where, and how deep under it what shows lies, um; vGl: where the look goes on to under it, in the tint's picture, and how much of it shows
const SKIN_MOVE = CELL_WIN.glsl + `
uniform highp float uUp; uniform highp vec2 uNew; uniform highp vec3 uGlass; uniform vec3 uTone; varying vec4 vGl;
highp float cwDome(highp float r, highp float o, vec3 c, float w) {   // (c: how fast the outline comes nearer, how far south the ray goes, how far out the outline lies there: 1 its sides, 1.4 its corners)
  highp float s = max(o - r, 0.0) * c.x / WU, t = 1.0 - min(s / 11.0, 1.0), k = 1.0 - min(s / (2.5 + 2.0 * uWin.w), 1.0), b = (r - w) / WU - 0.5;
  return WU * (uWin.w * smoothstep(0.0, 6.0, s) * (1.4 - 1.1 * c.y * r) - 0.5 - 2.3 * t * t - 2.5 * (1.0 - sqrt(max(1.0 - k * k, 0.0))) - uWin.w * smoothstep(-1.5, 5.0, s) * (2.4 * smoothstep(1.02, 1.36, c.z * r / o) + 1.6 * smoothstep(0.7, 0.95, uWin.x) * smoothstep(1.02, 1.3, c.z) * smoothstep(0.5, 1.0, c.z * r / o)) + 0.24 * uWin.y * exp(-0.8 * b * b));
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp vec2 o = p.xz - vec2(NUCX, NUCZ); highp float ro = length(o), R; highp vec2 d = o / ro, a = vec2(-d.y, d.x), l = d; vec3 c = vec3(vUv.x, d.y, length(o * vec2(1.01, 0.92))); float T = WU * uWin.y, k;
  R = cwRim(d); k = (cwRim(normalize(d + 0.05 * a)) - cwRim(normalize(d - 0.05 * a))) * 10.0 / (R + 0.02);
  { highp float m = ro - 1.7 * WU, h = max(0.12 - abs(R - m), 0.0) / 0.12; k *= smoothstep(0.08, -0.08, R - m); R = min(R, m) - h * h * 0.03; }   // (it stops short of the outline)
  highp float r, y; float s;
  if (vKind.x > 2.5) { r = max(ro - 0.5 * WU, R) * (1.0 - vUv.y); y = cwDome(ro, ro, c, R) - p.y; }
  else if (vKind.x > 1.5) { r = min(R + vUv.y * 8.0 * T, ro - 0.3 * WU); y = cwDome(R + 0.42 * T, ro, c, R) + p.y / WU * T; if (p.y < -1.1 * WU) y = min(y, cwDome(r, ro, c, R) - 0.4 * T); l = normalize(d - k * a); n = normalize(vec3(l * n.x, n.y).xzy); }
  else if (vKind.x > 0.5) { r = ro + max(p.y - 6.2 * WU, 0.0); y = cwDome(ro, ro, c, R) - p.y; }
  else {
    r = mix(R + 0.86 * T, ro, p.y); y = cwDome(r, ro, c, R); l = normalize(mix(d, n.xz, smoothstep(0.3, 0.9, r / ro)));
    float g = (cwDome(min(r + 0.012, ro), ro, c, R) - cwDome(r - 0.012, ro, c, R)) / (min(r + 0.012, ro) - r + 0.012); n = normalize(vec3(-g * l, 1.0).xzy);
  }
  s = (ro - r) * c.x / WU; vKind.w = vKind.x < 0.5 ? smoothstep(1.1, 3.4, s) * (1.0 - 0.75 * uWin.y * exp(-max(r - R, 0.0) / WU * 1.1)) : 0.0;
  if (vKind.x < 0.5) vCol.rgb = mix(vCol.rgb * vec3(0.93, 0.92, 0.98), LIPC, max(0.44 * smoothstep(4.2, 1.4, s) * smoothstep(0.1, 0.9, s), 0.8 * uWin.y * exp(-max(r - R, 0.0) / WU * 1.6)));
  p.xz = (vec2(NUCX, NUCZ) + d * r) * uWide;
  vec3 V = (uCI * (vec4(cameraPosition, 1.0) - modelMatrix * vec4(p, 1.0))).xyz; vec2 u = d * r / (34.0 * WU), v = u - V.xz / max(V.y, 0.35 * length(V)) * (uGlass.z / 34.0);
  vUv = (u + vec2(0.4722, 0.4826)) * vec2(0.25, 0.5); vGl = vec4((v + vec2(0.4722, 0.4826)) * vec2(0.25, 0.5), length(v) * 34.0 / 3.9, vKind.x < 0.5 ? uGlass.x * (1.0 - smoothstep(0.55, 1.0, r / uGlass.y)) : 0.0);
  float h = 0.12 + 0.88 * uNew.x; p.y = PLANEC + uUp - uNew.y - uWin.z + y * h; n = normalize(vec3(n.x * h, n.y, n.z * h)); vCol.rgb *= uTone * (1.24 - 0.24 * uNew.x); vCol.a -= 0.18 * vGl.w; vKind.y = vKind.y * uNew.x * min(uTone.x, 1.0) + 0.35 * vGl.w;
}`;
const SKIN_BODY = `
uniform sampler2D uLids; varying vec4 vGl;
void d3Body(inout Surf s, vec3 L) {
  float w = vKind.w; s.alb *= texture(uLids, vUv).rgb * (2.0 * w) + (1.0 - w);
  s.alb = mix(s.alb, mix(vec3(0.27, 0.18, 0.46) * (1.08 - 0.6 * vGl.z), vec3(0.065, 0.39, 0.33) * texture(uLids, vGl.xy).r, clamp(4.0 * vGl.z - 3.5, 0.0, 1.0)), vGl.w);
}`;
const SKIN_NUM = (C, t) => { const k = 12.5, at = C.nucleus.at.map(v => v * 1e6 / k), N = { NUCX: at[0].toFixed(6), NUCZ: at[2].toFixed(6), WU: (1 / k).toFixed(6), PLANEC: (2.27 / k).toFixed(6), LIPC: 'vec3(' + D3.lin('#d39a8c').map(v => v.toFixed(5)) + ')' }; return t.replace(/\b(NUCX|NUCZ|WU|PLANEC|LIPC)\b/g, m => (N[m][0] === '-' ? '(' + N[m] + ')' : N[m])); };
SETS.cell = function (K) {
  const set = K.newSet('cell'), C = PL.cell, L = ZL(DIVE_LKEY.cell), U = Math.pow(10, L) / 2, UM = 1e-6 / U, u = D3.u, lin = D3.lin, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // (PLANE and reach are models/cell-place.mjs's: how far from the focus there still is cell, in view units)
  const PLANE = 2.27, NEAR = -6.1, TO = -6.8, reach = Z => (Z >= -5.19 ? 1e4 : 6.4 * Math.pow(10, .22 * Math.pow(Math.max(0, 1 - (-5.19 - Z) / .16), 2) - 1.02 * Math.pow((-5.19 - Z) / 1.56, 4.6))), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const FARR = 24, q0 = new THREE.Quaternion(), v0 = new THREE.Vector3(), uBall = V4(0, 0, 0, 1), uTurn = V4(0, 0, 0, 1), parts = [], uGone = { value: 1e4 }, uRide = { value: 0 }, uFold = { value: new THREE.Vector3(1e-4, 0, 1) }, uFar = { value: new THREE.Vector3() }, uUp = { value: 0 }, uWin = V4(0, 0, 0, 0), uUpto = { value: 0 }, uWide = { value: 1 }, uNew = { value: new THREE.Vector2(1, 0) }, uGlass = { value: new THREE.Vector3(0, 1, 0) }, uTone = { value: new THREE.Vector3(1, 1, 1) }, uLids = { value: null }, uDome = V4(...C.nucleus.at.map(v => v / U), 0), uRibo = { value: new THREE.Vector2() }, uCalm = V4(...lin('#1b404c'), 0);
  const keep = m => { set.mats.push(m); return m; };
  const add = p => { set.group.add(p.g); p.g.traverse(o => { if (o.isMesh) { o.renderOrder = p.order || 0; set.prime.push(o.geometry); } }); parts.push(p); return p; };
  function* build() {
    const skin = n => l => keep(D3.mat('dry', { geo: FORMS.geo(n, l), grain: true, move: ROOM_NUM(C), body: ROOM_BODY, leave: true, uniforms: { uGone, uRide, uUpto, uWin, uWide, uFold, uDome, uRibo, uCalm, uSweep: { value: new THREE.Vector3() }, uGrainK: { value: 18 }, uGrainA: { value: .4 } } })), room = FORMS.figure('cell.room', yield* diveMats('cell.room', skin('cell.room'))), near = FORMS.figure('cell.near', yield* diveMats('cell.near', skin('cell.near')));
    // SWEEP (with a look.js that has D3.melt; else one step): its two sizes together are more than a frame may hold, so they do not melt over all at once (FORMS.figure): from the place where
    // the finer takes over, a ring runs out from the focus in SW decades; inside it is the finer one, outside the other, and only in the
    // ring, WIDE of the cell's units wide, are both drawn. (Their triangles lie in patches of 32, the inner first; none reaches further out than .52: LONG and half of WIDE, from where the finer one is whole)
    // (on the page it counts as wider: the finer one comes sooner there, at Z -4.94, where no far shapes have to be paid for)
    const fine = FORMS.stats('cell.room').px[0], SW = .034, WIDE = .17, LONG = .435, far1 = G => { const a = G.userData.leave || [], o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = Math.min(1.7, reach(Math.min(-5.1901, a[i])) * Math.pow(10, a[i] - L)); return o; };
    const both = room.children, [m0, m1] = both, r0 = far1(m0.geometry), r1 = far1(m1.geometry), many = (a, r) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < r) lo = m + 1; else hi = m; } return 96 * lo; };
    add({ name: 'cell.room', g: room, get size() { return DIVE.xr ? 25 : 33; }, share: Z => Math.min(.95, .30 * Math.pow(10, 2 * (-4.45 - Z))), over: 1.35, order: 1, at: (Z, w) => {
      room.at(Z, uWin.value.x <= 0 || Z <= NEAR ? 0 : w >= fine ? 1e5 : 300); const q = Math.log10(w / fine) / SW, on = D3.melt && m0.visible && q < 1; for (const m of both) { m.material.uniforms.uSweep.value.set(0, 0, 0); if (!on && !m.visible) { m.geometry.setDrawRange(0, m.geometry.index.count); if (D3.melt) D3.melt(m.material, Infinity, -Infinity, 1); } } if (!on) return;
      const R = q * (1.85 + WIDE), n1 = m1.geometry.index.count, a = Math.min(m0.geometry.index.count, many(r0, R)), b = Math.min(n1, many(r1, R - WIDE - LONG)); m1.visible = true; m0.geometry.setDrawRange(0, a); m1.geometry.setDrawRange(b, n1 - b);
      m0.visible = a > 0; both.forEach((m, i) => { D3.melt(m.material, i ? 1 : .9, -Infinity, 1); m.material.uniforms.uSweep.value.set(R / WIDE, 1 / WIDE, i ? -1 : 1); D3.melting(m.material, true); }); room.draws = m0.visible ? 2 : 1; room.tris = (a + n1 - b) / 3;
    } }); m0.renderOrder = 1.01; yield;
    // (the same sheets by the nucleus in finer steps, once the rest has gone: a place kept to 0.2 nm would show)
    add({ name: 'cell.near', g: near, size: 4.5, at: (Z, w) => near.at(Z, Z > NEAR || Z <= TO ? 0 : w), share: Z => .5 * sm(-6.8, -6.1, Z), over: 1.35, order: 1 }); yield;
    uLids.value = FORMS.tex('cells.lids');
    const coat = FORMS.figure('cell.skin', yield* diveMats('cell.skin', l => keep(D3.mat('wet', { geo: FORMS.geo('cell.skin', l), morph: false, move: SKIN_NUM(C, SKIN_MOVE), body: SKIN_BODY, uniforms: { uUp, uWin, uWide, uNew, uGlass, uTone, uLids } }))));
    add({ name: 'cell.skin', g: coat, size: 25, at: (Z, w) => coat.at(Z, Z > -2.95 || Z < CELL_WIN.to ? 0 : w), share: Z => Math.min(.3, .1 * Math.pow(10, 2 * (-4.45 - Z))), order: 2 }); yield;
    // (kept off the page, whose camera never looks up there, and out of AR, where your room is what lies behind)
    const far = FORMS.figure('cell.far', yield* diveMats('cell.far', l => keep(D3.mat('dry', { geo: FORMS.geo('cell.far', l), move: ROOM_FARMOVE, body: ROOM_FARBODY, uniforms: { uFar, uBall, uTurn } }))));
    add({ name: 'cell.far', g: far, size: 0, wide: 1e3, share: () => .3, over: 1.1, order: 7, at: Z => {
      const on = DIVE.xr && !DIVE.ar && uFar.value.x > 0 && uFar.value.y > 0, k = Math.pow(10, L - Z); far.at(Z, on ? 1e3 : 0); if (!on) { uBall.value.set(0, 0, 0, 1); uTurn.value.set(0, 0, 0, 1); return; }
      q0.copy(set.group.quaternion).invert(); uTurn.value.set(q0.x, q0.y, q0.z, q0.w); v0.copy(u.uSeat.value).divideScalar(k).applyQuaternion(q0); uBall.value.set(v0.x, v0.y, v0.z, FARR / k);
    } });
  }
  const HERE = [0, 0, 0], HX = C.box.map(v => v / U);
  return Object.assign(set, {
    L, Lkey: DIVE_LKEY.cell, child: diveChild('cell'), files: ['cell'], far: null, labels: [], prime: [],
    build,
    update(S, t) {
      const Z = S.dz, s = Math.pow(10, L - Z) * UM;   // (view units a millionth of a metre)
      uGone.value = reach(Z); uRide.value = Math.max(0, u.uLid.value / s - PLANE) * UM; uUp.value = (Math.max(0, u.uPlane.value / s - PLANE) - CELL_WIN.down(Z)) * UM;
      const h = CELL_WIN.open(Z); uWide.value = CELL_WIN.wide(Z); uWin.value.set(h, Math.min(1, 3.2 * h), 6 * UM * sm(-4.99, -5.24, Z), sm(-3.6, -4.2, Z)); uUpto.value = sm(-4.92, -5.24, Z); uGlass.value.set(.85 * sm(-4.06, -4.24, Z) * (1 - sm(-4.36, -4.46, Z)), (3 + 4.5 * sm(-4.06, -4.3, Z)) * UM, (uUp.value - uRide.value) / UM + .9);
      { const a = 1150 * (-2.95 - Z), q = (x, y) => sm(x, y, a); uNew.value.set(q(0, 130), 2.5 * UM * (1 - q(-20, 25))); uTone.value.setScalar((1 + .12 * sm(-3.4, -4.0, Z)) * (1 - .62 * sm(-4.955, -5.05, Z))); }   // (behind the rim it goes into dusk, as the neighbours do)
      uDome.value.w = Z < -4.7 ? 1 : .045 * sm(-4.44, -4.56, Z); uCalm.value.w = .7 * (1 - (DIVE.xr ? sm(-4.25, -4.85, Z) : sm(-4.5, -4.95, Z))); uRibo.value.x = .85 * sm(-4.75, -5.05, Z);
      uFold.value.set(s / UM / uGone.value, (DIVE.ar ? .42 : .2) * uGone.value * UM / s * sm(-5.19, -5.5, Z), Math.min(1, Math.pow(10, Z + 4.7))); if (Z > -5.19) uFold.value.x = uFold.value.y = 0; else uFold.value.x *= 1 - .35 * (1 - sm(-5.19, -5.45, Z));
      uFar.value.set(sm(-4.72, -5.3, Z), 1 - sm(-5.7, -6.05, Z), 1 - sm(-5.4, -5.8, Z));
      for (const p of parts) p.at(Z, D3.px(HERE, p.size * s));
    },
    load(Z) { return parts.filter(p => p.g.draws).map(p => { let m = null; p.g.traverse(o => { if (!m && o.isMesh && o.visible) m = o.material; }); return { family: p.name === 'cell.skin' ? 'wet' : 'dry', name: p.name, share: p.share(Z), over: p.over || 1, ops: D3.ops(m).f }; }); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, s = Math.pow(10, L - Z) * UM;
      for (const p of parts) { c.draws += p.g.draws; c.tris += p.g.tris; const w = p.wide || D3.px(HERE, p.size * s), st = FORMS.stats(p.name), l = st.px || [8]; c.models.push({ name: p.name, px: w, level: p.g.draws ? Math.max(0, l.findIndex(q => w >= q)) : -1, levels: l.map((q, i) => ({ px: q, tris: st.tris ? st.tris[i] : 0 })), here: p.g.draws > 0 }); }
      return c;
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX[0], Math.abs(p[1]) - HX[1], Math.abs(p[2]) - HX[2]), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.cell, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * 1.13, view); },
  });
};
