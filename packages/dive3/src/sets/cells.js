// All the way in 3, among the cells (S6), a part of lobule.js: the plates of liver cells round the focus, cut flush by the plane;
// the channels between them with their lining, red cells that squeeze through one behind the other, a Kupffer cell; and our own
// cell's lid, which opens over the cell itself (CELL_LID, sets/cell.js). Models: data/cells.bin (src/models/cells.mjs), in thousandths of a
// millimetre from the focus, laid by uScale like the ground; the red cells' ways are PL.lob.channels.
// LOB_EDGE: in AR what stands before you is a piece with an end, not a ground up to the horizon: flat to uBend.x units from the focus, then rolled over a round edge
// (uBend.y its radius) into a side that goes down uBend.z and lets go into your room (uEdge, the look's far band, here our own). Everything of this stretch goes round it by its
// way along the ground, the liver's own skin too while there is some. It comes in from the horizon while the skin leaves, and from Z -4.45 it keeps to the same cells and passes outwards with them
const LOB_EDGE = {
  uBend: { value: new THREE.Vector4(1e6, 1, 1, 0) }, uEdge: { value: new THREE.Vector4(1, 0, 0, 400) }, FROM: -2.12,
  at(Z) {
    const e = this.uEdge.value.copy(D3.u.uEdge.value), on = DIVE.ar && Z < this.FROM, k = Math.min(1, Math.max(0, (this.FROM - Z) / .5)), a = .8, D = 1.25; this.on = on; if (!on) { this.uBend.value.set(1e6, 1, 1, 0); return; }
    const r = 14 * Math.pow(2.05 / 14, k * k * (3 - 2 * k)) * Math.pow(10, Math.max(0, -4.45 - Z)), q = h => (r + a * Math.sin(h)) * (r + a * Math.sin(h)) + (.4 + a - a * Math.cos(h)) * (.4 + a - a * Math.cos(h)), A = q(.8), B = q(1.75), d = 1 / (B - A); this.uBend.value.set(r, a, D, 0); e.x = B * d; e.y = d;   // (it lets go while it rolls over, from 45 degrees on: no hard outline)
  },
  glsl: `
uniform highp vec4 uBend; vec4 lobRoll = vec4(1.0, 0.0, 0.0, 0.0);
vec3 lobBent(vec3 P) {
  float r = length(P.xz), w = r - uBend.x; if (w <= 0.0) return P;
  float h = min(w / uBend.y, 1.5708), k = max(uBend.y + P.y - uPlane, 0.05); lobRoll = vec4(cos(h), sin(h), P.xz / r);
  float o = w - h * uBend.y; return vec3(lobRoll.zw * (o > uBend.z ? 0.0 : uBend.x + k * lobRoll.y), uPlane - uBend.y + k * lobRoll.x - min(o, uBend.z)).xzy;   // (what lies further on is all in one point under it)
}
float lobShut(vec2 m) { return 1.0 - smoothstep(-0.5, 0.0, length(m) * uScale - uBend.x); }   // (a vein over which the edge comes has closed before: a hole that rolls over it is cut to a corner)
vec3 lobStand(vec3 n) { float a = dot(n.xz, lobRoll.zw); return vec3(n.xz + lobRoll.zw * (a * lobRoll.x + n.y * lobRoll.y - a), n.y * lobRoll.x - a * lobRoll.y).xzy; }
vec3 lobFlat(vec3 n) { float a = dot(n.xz, lobRoll.zw); return vec3(n.xz + lobRoll.zw * (a * lobRoll.x - n.y * lobRoll.y - a), n.y * lobRoll.x + a * lobRoll.y).xzy; }
`,
  // a material that goes round it: its point and its normal, once they stand in the scene's units
  on1(m) { const a = m.vertexShader, b = a.replace(/(vN = normalize\(vec3\((?:m\.x \* k, m\.y, m\.z \* k|vN\.x \* b, vN\.y, vN\.z \* b)\)\);)/g, '$1 vP = lobBent(vP); vN = lobStand(vN);'); if (a === b) throw new Error('lobule: the look has moved its line'); m.vertexShader = b.includes('vec3 lobBent(') ? b : b.replace('void main() {', () => this.glsl + 'void main() {'); Object.assign(m.uniforms, { uBend: this.uBend, uEdge: this.uEdge }); return m; },
};
// LOB_RIM: how much of the liver's own skin still lies over a place [x, z] (tenths of a millimetre), 1 along the edge of the cut the plane
// makes in the dome: there the ground is flat, in the skin's colour and tilted as the dome is, so the cut has no edge. Inside, the skin clears evenly from the
// middle outwards, a wide soft slope with no shape of its own (uCap: the cut's radius, how far this counts, how far it has cleared, the dome's slope a unit; uCapsule: how light it is, how much of the sun is left, how much green;
// uGloss: how much of its gloss stays on top of what has cleared)
const LOB_RIM = `uniform highp vec4 uCap; uniform vec3 uCapsule; uniform float uGloss;
float lobRim(vec2 m) { float r = length(m) * uScale; return uCap.y * max(smoothstep(0.50, 0.97, r / uCap.x), smoothstep(0.0, 2.4, r - uCap.z)); }`;
// LOB_TONE: the ground's own colour at a place [x, z] (tenths of a millimetre), t of the way from the vein to the border, in a lobule of this tone
const LOB_TONE = `
vec3 lobTone(vec2 c, float t, float tone, float rim, float even) {
  vec3 q = uWall * mix(1.62 + 0.6 * tone, 1.62 + 0.5 * even, rim) * mix(vec3(0.86, 0.74, 0.74), vec3(1.0), smoothstep(0.0, 0.55, t));   // (a border is plain here and hardly there, the same for both its sides)
  q.gb *= mix(vec2(1.05 - 0.10 * tone, 0.95 + 0.12 * fract(tone * 7.0)), vec2(1.0), rim); return q;   // (each lobule's own: browner towards its middle, some rosier)
}
float lobEven(vec2 c) { return 0.5 + 0.5 * sin(c.x * 0.41 + 1.9 * sin(c.y * 0.23)) * sin(c.y * 0.37 + 1.7 * sin(c.x * 0.19 + 1.0)); }
`;
// The solid cells lie under the painted ones and come through: LOB_RISE says how much of a solid there is at a place [x, z] (um) where 32 um are px pixels wide. It comes with the front
// (uFront: how far from the focus, um; uSolid: 1, and in AR less once the piece's rim is among them: there they stand whole up to it) and goes again over a wide uneven zone towards the rim of the patch, and where a channel is thinner than about two pixels. The painted ground
// (lobule.js) lies over them and is clear by as much; where little of them shows they are low and dull, as it is
const LOB_RISE = `
uniform highp float uFront, uPix, uSolid;
float lobRise(vec2 m, float px) { float r = length(m) * uSolid; return smoothstep(0.0, 130.0, uFront - r) * smoothstep(7.0, 22.0, px / (uSolid * uSolid)) * smoothstep(236.0, 112.0, r + 26.0 * sin(m.x * 0.047 + 1.3 * sin(m.y * 0.031)) * sin(m.y * 0.039 + 0.7)); }
float lobPx(vec3 S, float far) { return 9.0 * clamp(1.2 * S.y / far, 0.28, 1.0) / max(far * uPix, 0.17); }
`;
// (uPaint 0: no painted ground over it: the floor under it all)
const CELL_MOVE = LOB_EDGE.glsl + LOB_RISE + `
uniform highp float uSink, uPaint; uniform highp vec2 uRing; uniform highp vec4 uUnder;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec2 b = abs((p.xz - uUnder.xy) * uUnder.zw); if (max(b.x, b.y) < 0.97) p.y += 9.0;   // (the beds' floor goes down under our own cell: there is its hollow)
  p.xz *= min(1.0, (uRing.x - 0.02) / (length(p.xz) * uScale + 1e-6));   // (it ends inside the cut)
  vec3 S = lobFlat(uSeat - lobBent(vec3(p.x * uScale, uPlane, p.z * uScale))); float k = mix(1.0, lobRise(p.xz, lobPx(S, length(S))), uPaint);
  p.y = p.y * (0.12 + 0.88 * k) + 14.0 * (1.0 - k * k) * smoothstep(-0.45, 0.1, length(p.xz) * uScale - uBend.x) + uSink + 2.5 * (1.0 - smoothstep(-20.0, 25.0, uFront - length(p.xz))) + (1.0 - uPaint) * smoothstep(1.0, 0.85, uSolid) * 0.36 / uScale * smoothstep(-0.7, 0.1, length(p.xz) * uScale - uBend.x);   // (the last: the floor draws in under the solid cells' round edge as the painted ground does, or it stands off them as a violet rim)
  { float g = mix(0.46, 1.0, k); n = normalize(vec3(n.x * g, max(n.y, 0.3), n.z * g)); } vKind.y *= k; vBake.xy = mix(vec2(1.0), vBake.xy, k); vBake.z *= k;
}`;
// vKind.w: how much of the cells' insides show (cells.lids, a tint about a half); vKind.x: 255 along the middle of a channel's bottom, where the light comes up through the blood
const CELL_BODY = `
uniform sampler2D uLids; uniform highp vec2 uRed; uniform highp vec2 uTile; uniform vec3 uGlow, uTone;
void d3Body(inout Surf s, vec3 L) {
  highp vec2 q = vUv * uTile; vec3 t = texture(uLids, q).rgb; float w = vKind.w;
  s.alb *= uTone * (t * (2.0 * w) + (1.0 - w)); s.N.xz += (texture(uLids, q * 3.7).rb - 0.5) * w;   // (a matte grain: no glaze over it)
  s.glow = uGlow * (vKind.x * (1.0 + uRed.x * sin(vUv.x * 840.0 - uRed.y)));
}`;
// our own cell's lid: the same, without the channel's glow, and with the hole it opens by (CELL_LID: sets/cell.js)
const OWN_MOVE = () => 'uniform highp vec3 uOpen; uniform highp vec4 uBoxC;' + CELL_LID.glsl + CELL_MOVE.replace(/}\s*$/, 'vKind.x = cellHole((p.xz - uBoxC.xy) * uBoxC.zw, uOpen); }');
const OWN_BODY = () => CELL_LID.glsl + `
uniform sampler2D uLids; uniform highp vec2 uTile; uniform vec3 uTone;
void d3Body(inout Surf s, vec3 L) {
  d3Cov *= d3Edge(vKind.x); if (d3Cov <= 0.0) discard;
  float w = vKind.w; s.alb = cellEdge(s.alb * uTone * (texture(uLids, vUv * uTile).rgb * (2.0 * w) + (1.0 - w)), vKind.x);
}`;
// a copy in the blood. A red cell's place is its way (iPos.x: a row of uWays, 64 points of a channel), how far along it stood at
// first (iPos.y, um) and its depth; iQuat.x: the way's length, 0 for what stands still (then iPos is its place); iQuat.y: how far to one
// side of the way it goes; iQuat.w: its turn. iTint: its tone, how far it is tipped over (its face looks along the way it goes), how much it
// is bent (hollow in front, as the push from behind makes it). uFlow: how far all have gone (um); uWide: how wide one is a unit from
// your eyes (px): none is drawn too small to be a disc; uReach: where they end (um); uKup: a Kupffer cell each [x, z]: they go round it
const CELL_WAYS = 64, CELL_LEAN = `
uniform highp sampler2D uWays; uniform highp float uFlow, uWide, uReach; uniform highp vec4 uKup;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp float w = iQuat.w, l = iQuat.x;
  if (l > 0.0) {
    highp float g = mod(iPos.y + uFlow, l), u = g / l * 63.0, i = min(floor(u), 62.0), row = (iPos.x + 0.5) / ${CELL_WAYS.toFixed(1)};
    highp vec2 A = texture(uWays, vec2((i + 0.5) / 64.0, row)).xy, B = texture(uWays, vec2((i + 1.5) / 64.0, row)).xy, m = mix(A, B, u - i), T = normalize(B - A), S = vec2(-T.y, T.x); w += atan(T.y, T.x);
    vec2 d = m - uKup.xy, e = m - uKup.zw; float a = dot(d, S), b = dot(e, S), j = exp(-dot(d, d) / 90.0), k = exp(-dot(e, e) / 90.0);
    m += S * (iQuat.y + (a < 0.0 ? -2.0 : 2.0) * j + (b < 0.0 ? -2.0 : 2.0) * k);
    float px = uWide / max(0.8, length(vec3(m.x * uScale, 1.7, m.y * uScale - 3.33)));
    at = vec4(m.x, iPos.z - 2.0 * (j + k), m.y, iPos.w * clamp(min(g, l - g) / 7.0, 0.0, 1.0) * clamp((uReach - length(m)) / 8.0, 0.0, 1.0) * smoothstep(9.0, 17.0, px));
  }
  q = vec4(0.0, sin(-0.5 * w), 0.0, cos(0.5 * w)); vec3 P = vec3(p.x, -p.y, p.z), N = n;
  if (l > 0.0) {
    float a = iTint.g * 1.5708, b = iTint.b, c = cos(a), s = sin(a), r = (iTint.r - 0.5) * 0.9;
    P.y -= b * 0.07 * P.x * P.x; N = normalize(vec3(N.x + 0.14 * b * P.x * N.y, N.yz));
    P.xy = vec2(c * P.x + s * P.y, c * P.y - s * P.x); N.xy = vec2(c * N.x + s * N.y, c * N.y - s * N.x); P.y += r * P.z; N.z -= r * N.y; N = normalize(N);
  }
  p = vec3(P.x, -P.y, P.z); n = N; vCol.rgb = aCol.rgb * aCol.rgb * (0.8 + 0.4 * iTint.r);
  if (l == 0.0) vCol.rgb = mix(vec3(0.17, 0.035, 0.03), vCol.rgb, smoothstep(70.0, 330.0, uWide));   // (a Kupffer cell far off is a dim red place among others, and gets its own colour as it nears)
}`;

// the two Kupffer cells: [x, z, the way their channel goes, tone], each on the middle of the channel nearest to a place
const kupsAt = () => [[24, -21.4, .5], [-52, 21, .4]].map(([x, z, tone]) => {
  let d = 1e9, o = null; for (const l of PL.lob.channels) for (let i = 0; i + 1 < l.pts.length; i++) { const [a, b] = [l.pts[i], l.pts[i + 1]].map(p => [p[0] * 1e6, p[1] * 1e6]), ux = b[0] - a[0], uz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))), q = [a[0] + ux * t, a[1] + uz * t], e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; o = [...q, Math.atan2(uz, ux), tone]; } }
  return o;
});
function* D3_CELLS(set, K, F, N) {
  const U = 1e-6, FROM = -2.95, OUT = -5.2, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const KUP = kupsAt(), hold = { value: null }, V = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) });
  // (once you are inside the cell the neighbours go all together, before the red cells do: into the air's colour, and in AR into your room, from
  // outside in to our cell's wall, by an edge of their own: uEdge, as D3.apply writes it)
  const share = { value: 0 }, edge = LOB_EDGE.uEdge, leave = Z => {
    share.value = DIVE.ar ? 0 : sm(-4.98, -5.19, Z); LOB_EDGE.at(Z); if (!DIVE.ar || Z > -4.8) return;
    const e = Math.sqrt(edge.value.x / edge.value.y), i = Math.sqrt((edge.value.x - 1) / edge.value.y) / e, k = sm(-4.8, -5.19, Z), a = e * Math.pow(3 / e, k), b = a * (i + (.6 - i) * Math.min(1, 3 * k)), d = 1 / (a * a - b * b); edge.value.x = a * a * d; edge.value.y = d;
  };
  const u = { uUnder: { value: new THREE.Vector4(1e5, 1e5, 1, 1) }, uScale: { value: 1 }, uField: N.uField, uGone: N.uGone, uShare: share, uEdge: edge, uFront: N.uFront, uSink: { value: 0 }, uRing: { value: new THREE.Vector2(1e6, 1) }, uLids: hold, uTile: { value: new THREE.Vector2(1, 1) }, uRed: N.uRed, uGlow: V(0, 0, 0), uTone: V(1, 1, 1), uPaint: { value: 1 }, uPix: N.uPix, uSolid: N.uSolid };
  const mine = Object.assign({}, u, { uTone: V(1, 1, 1), uOpen: { value: new THREE.Vector3() }, uBoxC: { value: new THREE.Vector4(PL.cell.at[0] / U, PL.cell.at[2] / U, U / PL.cell.box[0], U / PL.cell.box[2]) } }), low = Object.assign({}, u, { uTile: { value: new THREE.Vector2(5.1, 1) }, uUnder: mine.uBoxC, uGlow: V(0, 0, 0), uTone: V(1, 1, 1) }), thin = Object.assign({}, u, { uSink: { value: 0 } }), blood = { uScale: u.uScale, uField: N.uField, uGone: N.uGone, uShare: share, uEdge: edge, uWays: { value: null }, uFlow: { value: 0 }, uWide: { value: 0 }, uReach: { value: 0 }, uKup: { value: new THREE.Vector4(...KUP[0].slice(0, 2), ...KUP[1].slice(0, 2)) } };
  const front = Z => 1150 * (FROM - Z);   // (um from the focus: up to there the cells have risen out of the painted ground, ours first)
  const BLOOD = new THREE.Vector3(...D3.lin('#c81a26')).multiplyScalar(.5);
  // a few copies with their numbers given once ([iPos, iQuat, iTint] each): a level a mesh, one of them drawn
  function* crowd(name, list, one) {
    const st = FORMS.stats(name), P = st.px, n = list.length, reach = one, all = []; for (let l = 0; l < P.length; l++) {
      yield; const s = FORMS.geo(name, l), g = new THREE.InstancedBufferGeometry(); g.index = s.index; for (const k in s.attributes) g.setAttribute(k, s.attributes[k]);
      const put = (k, size, f) => g.setAttribute(k, new THREE.InstancedBufferAttribute(Float32Array.from({ length: size * n }, (_, i) => f(Math.floor(i / size), i % size)), size));
      put('iPos', 4, (i, c) => list[i][0][c]); put('iQuat', 4, (i, c) => list[i][1][c]); put('iTint', 4, (i, c) => list[i][2][c]); put('iWin', 2, (i, c) => (c ? -99 : 9));
      g.userData = Object.assign({}, s.userData); g.boundingSphere = s.boundingSphere; g.instanceCount = n;
      const m = LOB_EDGE.on1(D3.mat('wet', { geo: g, crowd: true, cut: 'ride', morph: false, grain: true, move: CELL_LEAN, uniforms: Object.assign({}, blood) })), o = new THREE.Mesh(g, m); set.mats.push(m); o.frustumCulled = false; o.visible = false; o.renderOrder = .01 * (P.length - 1 - l); o.name = `${name} ${l}`; set.group.add(o); set.prime.push(g); all.push(o);
    }
    return {
      show(px, only = n, w = .015) {   // (w: D3.meltW. Just after a finer level has taken over the one before is still drawn: they melt over)
        const last = P.length - 1; let i = -1; if (only && px >= P[last] * .7) { i = P.findIndex(q => px >= q); if (i < 0) i = last; }
        const here = i >= 0 && i < last ? Math.log10(px / P[i]) : Infinity; this.at = i; this.draws = this.tris = 0;
        all.forEach((o, l) => { const old = l === i + 1 && i >= 0 && here < w; o.visible = l === i || old; if (!o.visible) return; o.geometry.instanceCount = only; D3.melt(o.material, old ? Infinity : here, old ? here : -Infinity, w); this.draws++; this.tris += only * st.tris[l]; });
      },
      at: -1, tris: 0, draws: 0,
      within(r) { let k = 0; while (k < n && reach[k] < r) k++; return k; },   // (how many of them, nearest first, may show within r um)
    };
  }
  // the red cells: the channels and the cross links as rows of a picture of numbers, as far out as they show, the nearest first, and
  // each cell's own numbers; those in the two channels beside our cell apart, one level finer
  const REDS = 120;
  function* lay() {
    const h = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, d = new Float32Array(4 * 64 * CELL_WAYS), near = [[], []], far = [[], []], ways = [];
    const add = (P, k, link) => { const inn = P.map(p => Math.hypot(p[0], p[1]) < REDS), a = inn.indexOf(true), b = inn.lastIndexOf(true); if (a >= 0) { P = P.slice(Math.max(0, a - 1), b + 2); let m = 1e9; for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < 9; j++) m = Math.min(m, Math.hypot(...[0, 1].map(c => P[i][c] + (P[i + 1][c] - P[i][c]) * j / 8))); ways.push({ P, k, link, m }); } };
    for (const [k, l] of PL.lob.channels.entries()) { if (k % 16 === 15) yield; add(l.pts.map(p => [p[0] / U, p[1] / U]), k, false); }
    for (const [k, l] of PL.lob.links.entries()) { if (k % 64 === 63) yield; const a = [l.a[0] / U, l.a[1] / U], b = [l.b[0] / U, l.b[1] / U], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = [0, 1].map(c => (b[c] - a[c]) / q * 6); if (Math.hypot(a[0] + b[0], a[1] + b[1]) < 150) add([a.map((x, c) => x - e[c]), b.map((x, c) => x + e[c])], 100 + k, true); }
    yield; for (const [row, { P, k, link, m }] of ways.sort((p, q) => p.m - q.m).slice(0, CELL_WAYS).entries()) {
      if (row % 16 === 15) yield;
      const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = S[S.length - 1]; if (len < 12) continue;
      for (let j = 0, i = 1; j < 64; j++) { const q = len * j / 63; while (i < S.length - 1 && S[i] < q) i++; const f = (q - S[i - 1]) / (S[i] - S[i - 1] || 1), o = 4 * (64 * row + j); d[o] = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f; d[o + 1] = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f; }
      const [list, at] = m < 24 && !link ? near : far;
      // (they come in trains, one pressed against the back of the next and folded by it, then a stretch with none or a loose one)
      for (let s = 6 * h(k, 1), n = 0, left = 1 + Math.floor(5 * h(k, 2)); s < len - 4; n++) { const v = j => h(k * 37 + n, j), e = v(3), c = v(4), t = left > 0; list.push([[row, s, 5.0 + .9 * e, (link ? .78 : .86) + .14 * c], [len, (link ? .3 : t ? 1.0 : 2.0) * (v(7) - .5), 0, (t ? .5 : 1.2) * (v(2) - .5)], [e, t ? .56 + .3 * v(8) : .12 + .5 * v(8), t ? .7 + 1.5 * c : .3 + c, 1]]); at.push(m); s += t ? 3.7 + 1.3 * v(5) : 11 + 13 * v(5); if (--left < -1 - (v(6) > .6 ? 1 : 0)) left = 2 + Math.floor(4 * v(9)); else if (left === 0) s += 7; }
    }
    const t = new THREE.DataTexture(d, 64, CELL_WAYS, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'the red cells\u2019 ways'; t.needsUpdate = true; blood.uWays.value = t; return [near, far];
  }
  // (the floor under the lobules wears the same material, so that it costs no program of its own)
  const solo = (name, uniforms, body = CELL_BODY, soft = false, move = CELL_MOVE) => { const g = FORMS.geo(name, 0), m = LOB_EDGE.on1(D3.mat('wet', { geo: g, cut: 'ride', grain: false, move, body, uniforms, soft })), o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; set.mats.push(m); set.group.add(o); set.prime.push(g); return o; };
  { const t = FORMS.tex('cells.lids'); if ('colorSpace' in t) t.colorSpace = THREE.NoColorSpace; else t.encoding = THREE.LinearEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; hold.value = t; }
  const block = solo('cells.block', u); yield; const bed = solo('cells.floor', low); yield; const sheet = solo('cells.lining', thin); yield; const own = solo('cells.own', mine, OWN_BODY(), true, OWN_MOVE()); yield;
  // (and it is only a colour: drawn first and just under the ground, with no depth, so that no crack or far island's hollow shows what is behind the liver, in AR your room)
  N.floor = solo('lob.floor', Object.assign({}, u, { uScale: N.uScale, uFront: { value: 1e6 }, uSink: N.uSink, uPaint: { value: 0 }, uRing: N.uRing, uTile: { value: new THREE.Vector2(130, 260) }, uGlow: V(0, 0, 0), uTone: V(1, 1, 1) })); N.floor.renderOrder = -.07; N.floor.material.depthWrite = false;
  yield; const reds = []; for (const l of yield* lay()) reds.push(yield* crowd('cells.red', ...l)); const kup = yield* crowd('cells.kupffer', KUP.map(([x, z, way, tone]) => [[x, 8.8, z, 1], [0, 0, 0, way], [tone, 0, 0, 1]]), KUP.map(k => Math.hypot(k[0], k[1]) - 9)); yield;
  return {
    update(S, t) {
      const Z = S.dz, s = U * 2 / Math.pow(10, Z); leave(Z); const on = Z < FROM && Z > OUT, all = [block, bed, sheet, own]; u.uScale.value = s; 
      N.uFront.value = front(Z); N.uSolid.value = DIVE.ar ? 1 - .42 * sm(-3.68, -3.92, Z) : 1;
      if (!on) { for (const o of all) o.visible = false; for (const g of [...reds, kup]) g.show(0); return; }
      low.uGlow.value.copy(BLOOD).multiplyScalar(.0039 * .2 * (.45 + .55 * sm(-3, -3.6, Z))); low.uTone.value.setScalar(.92 + .08 * sm(-3.1, -3.5, Z));
      for (const o of [block, bed]) { o.visible = true; FORMS.trim(o, Z); }
      thin.uSink.value = 7.5 * (1 - sm(-3.35, -3.65, Z)); sheet.visible = Z < -3.36; if (sheet.visible) FORMS.trim(sheet, Z);   // (it rises out of the channels once it is two pixels wide)
      // our own cell's lid: from Z -4.13 it opens over the cell's own set, by the same hole
      CELL_LID.hole(CELL_LID.open(Z), mine.uOpen.value); own.visible = Z > CELL_LID.to; { const h = 1 - sm(-3.15, -3.6, Z), k = 1 + .12 * sm(-3.4, -4.0, Z); u.uTone.value.set(1, 1 + .03 * h, 1 + .17 * h); mine.uTone.value.copy(u.uTone.value).multiplyScalar(k); }   // (they come in as rosy as the painted ones round them)
      const far = D3.px([0, .4, 0], s), reach = Math.min(REDS, 13 / s); blood.uFlow.value = 4 * t; blood.uWide.value = 7.8 * s * 1428; blood.uReach.value = reach;   // (far: px a thousandth of a millimetre has at the focus)
      reds.forEach((g, i) => g.show(Z < -3.05 && Z > -5.2 ? (i ? Math.min(105, .75 * 7.8 * far) : 7.8 * far) : 0, g.within(reach), D3.meltW(Z))); kup.show(Z < -3.1 && Z > -5.2 ? 20 * far : 0, kup.within(Z < -4 ? 40 : reach), D3.meltW(Z));
    },
    share: Z => (Z < FROM ? Math.min(1, .3 * Math.pow(10, 2 * (-3.2 - Z))) : 0),   // (of the whole eye; the ground has the rest)
    load(Z) { return Z < FROM && Z > OUT ? [{ family: 'wet', name: 'cells.block', share: .95 * this.share(Z), over: 1.15, ops: D3.ops(block.material).f }] : []; },
    counts(Z) {
      const on = Z < FROM && Z > OUT, c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] };
      if (on) { for (const o of [block, bed, sheet, own]) if (o.visible) { c.draws++; c.tris += lobTris(o); } for (const [g, name, d] of [...reds.map(g => [g, 'cells.red', 7.8]), [kup, 'cells.kupffer', 20]]) { c.draws += g.draws; c.tris += g.tris; if (g === reds[1]) continue; const st = FORMS.stats(name), w = D3.px([0, .4, 0], d * u.uScale.value), l = st.px.findIndex(q => w >= q); c.models.push({ name, px: w, level: g.at, levels: st.px.map((q, i) => ({ px: q, tris: st.tris[i] })), here: g.draws > 0 }); } }
      return c;
    },
  };
}
