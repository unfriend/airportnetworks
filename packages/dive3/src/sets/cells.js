// All the way in 3, among the cells (S6), a part of lobule.js: the plates of liver cells round the focus, cut flush by the plane;
// the channels between them with their lining, red cells that squeeze through one behind the other, a Kupffer cell. Our own cell
// stands in the cell's own set (sets/cell.js). Models: data/cells.bin (src/models/cells.mjs), in thousandths of a
// millimetre from the focus, laid by uScale like the ground; the red cells' ways are the anchor `ways` there.
// LOB_EDGE: where the ground ends and which way it lies; one text for all that stands in it (a material that has it: on1).
//   In AR it is a piece that stands in your room as a model of basalt does: some twenty columns, those past its outline (uPiece: about how far off that is, units; 1e6: no end) sunk to its foot and gone, one by one as they
//   pass outwards, so that its edge is the columns' own broken one; among the cells a piece of a plate, whole cells to its edge. It comes in from the horizon while the liver's skin leaves, keeps its size, and
//   from Z -4.45 it keeps to the same cells and passes outwards with them (they are drawn wider by then: CELL_WIN.wide)
//   uDell: round you, once you are among the cells (from Z -4.2), the ground is a dell: flat as far as our own cell and its neighbours, and from there on it rises on all sides, so that the plates stand round
//   you as walls with their channels and red cells. How far off it begins, how strongly it bends (one over its radius), up to which slope
const LOB_EDGE = {
  uPiece: { value: 1e6 }, uEdge: { value: new THREE.Vector4(1, 0, 0, 400) }, uDell: { value: new THREE.Vector3(1e6, 0, 0) }, FROM: -2.12, uFillA: { value: new THREE.Vector3() }, uSky: { value: new THREE.Vector3() }, uRim: { value: new THREE.Vector3() },
  warm(o, u, w, r, g, b) { const v = o.value.copy(u.value); v.x *= 1 + (r - 1) * w; v.y *= 1 + (g - 1) * w; v.z *= 1 + (b - 1) * w; },
  at(Z) {
    { const k = DIVE.xr && !DIVE.ar && Z < -4.2 ? Math.min(1, (-4.2 - Z) / .5) : 0, q = k * k * (3 - 2 * k); this.uDell.value.set(k ? Math.max(3.4, 34 * CELL_WIN.wide(Z) * 1e-6 / Math.pow(10, Z)) : 1e6, q / 5, 1.3); }
    this.uEdge.value.copy(D3.u.uEdge.value); const on = DIVE.ar && Z < this.FROM, k = Math.min(1, Math.max(0, (this.FROM - Z) / .5)); this.on = on;
    // (the piece's sides lie away from the lamp, in the light that comes from all round: in the body's own, a cool one, they would be violet)
    { const w = on ? k : 0, U = D3.u; this.warm(this.uFillA, U.uFillA, w, 2.6, 1.9, 1.05); this.warm(this.uSky, U.uSky, w, 1.3, 1.1, .8); this.warm(this.uRim, U.uRim, w, .8, .45, .2); }
    if (!on) { this.uPiece.value = 1e6; return; }
    const w = Math.pow(10, Math.max(0, -4.45 - Z)) * CELL_WIN.wide(Z); this.uPiece.value = 14 * Math.pow(2.15 / 14, k * k * (3 - 2 * k)) * w; this.uEdge.value.set(1, 0, 0, 400);
  },
  glsl: `
uniform highp float uPiece; uniform highp vec3 uDell; vec4 lobRoll = vec4(1.0, 0.0, 0.0, 0.0);
float lobOut(vec2 u) { float a = atan(u.y, u.x) + 0.14 * sin(2.0 * u.x + 1.0), g = mod(a + 7.0, 0.8976) - 0.4488; return uPiece * (0.95 + 0.05 * u.x * u.y) / cos(g); }   // (how far off the piece's edge is that way: seven sides, none like the next)
vec3 lobBent(vec3 P) {
  float r = length(P.xz); vec2 u = P.xz / max(r, 1e-4);
  if (uDell.y > 0.0) { float w = r - uDell.x; if (w <= 0.0) return P; float h = min(w * uDell.y, uDell.z), a = min(w, uDell.z / uDell.y), l = w - a, d = uPlane - P.y, q = h * h;
    float S = 1.0 - q / 6.0 * (1.0 - q / 20.0 * (1.0 - q / 42.0)), K = 0.5 * h * (1.0 - q / 12.0 * (1.0 - q / 30.0 * (1.0 - q / 56.0))), t = h * S, c = 1.0 - h * K;   // (S: a sine over its angle, K: one less a cosine over it, as sums: divided by next to nothing, as the dell begins, a card's own sine tears the ground)
    lobRoll = vec4(c, -t, u); return vec3(u * (uDell.x + a * S + l * c + d * t), uPlane + a * K + l * t - d * c).xzy; }
  return P;
}
float lobPast(vec2 m) { float l = length(m); return uPiece > 1e5 ? -9.0 : l * uScale - lobOut(m / max(l, 1e-4)); }   // (how far past the piece's outline a place is, units)
vec3 lobStand(vec3 n) { float a = dot(n.xz, lobRoll.zw); return vec3(n.xz + lobRoll.zw * (a * lobRoll.x + n.y * lobRoll.y - a), n.y * lobRoll.x - a * lobRoll.y).xzy; }
vec3 lobFlat(vec3 n) { float a = dot(n.xz, lobRoll.zw), y = n.y; return vec3(n.xz + lobRoll.zw * (a * lobRoll.x - y * lobRoll.y - a), y * lobRoll.x + a * lobRoll.y).xzy; }
`,
  // a material that goes round it: its point and its normal, once they stand in the scene's units (asked: its movement has asked already where the place over it in the plane goes, lobOn: how deep it lies goes along with that)
  on1(m, asked) { const a = m.vertexShader, L = /(vN = normalize\(vec3\((?:m\.x \* b, m\.y, m\.z \* b|vN\.x \* b, vN\.y, vN\.z \* b)\)\);)/g, b = a.replace(L, '$1 ' + (asked ? '{ float d = uPlane - vP.y; vP = lobOn - d * vec3(lobRoll.zw * lobRoll.y, lobRoll.x).xzy; }' : 'vP = lobBent(vP);') + ' vN = lobStand(vN);'); if ((a.match(L) || []).length !== 2) throw new Error('lobule: the look has moved its lines'); m.vertexShader = b.includes('vec3 lobBent(') ? b : b.replace('void main() {', () => this.glsl + 'void main() {'); Object.assign(m.uniforms, { uPiece: this.uPiece, uEdge: this.uEdge, uDell: this.uDell, uFillA: this.uFillA, uSky: this.uSky, uRim: this.uRim }); return m; },
};
// LOB_GLEAM: the liver's skin is wet: a lamp behind it glints on it, one sharp light that drifts a little as you breathe (liver.js). uLamp the way to that lamp, which goes over into the key while the skin opens:
// the lobules' softer sheen has it too
const LOB_GLEAM = {
  uLamp: { value: new THREE.Vector3(-.35, .62, -.70) },
  at(Z) { const t = Math.min(1, Math.max(0, (-1.75 - Z) / .4)); this.uLamp.value.set(-.35, .62, -.70).lerp(D3.u.uKey.value, t * t * (3 - 2 * t)); },
};
// LOB_FILM: how the liver's skin lets you through. The skin (liver.js) is a dome 6 mm over the focus; where the way from your eyes to the focus goes through it it grows thin and opens, and the hole's edge draws back
// from there as you come, until it has passed you on all sides: you sink through it. uHole: the hole's middle [x, z] and its radius, units; .w: how high the skin stands over the focus there. Under it, it is a
// roof: the sun comes through it (lob.sky, lobule.js), and where you came in it stays open, a brighter place behind you
const LOB_FILM = {
  uHole: { value: new THREE.Vector4(0, 0, 0, 1) }, OPENS: -1.54, TOP: 6e-3, UNDER: -2.26, EYE: { xr: [0, 1.944, 3.333], page: [-1.95, 2.87, .4] },
  at(Z) {
    const u = Math.pow(10, Z) / 2, e = DIVE.xr ? this.EYE.xr : this.EYE.page, R = PL.body.Rd, x = Math.min(1, Math.max(0, (this.OPENS - Z) / .8)); let k = this.TOP / e[1]; for (let i = 0; i < 3; i++) k = (this.TOP - (e[0] * e[0] + e[2] * e[2]) * k * k / (2 * R)) / e[1];   // (k: metres a unit where the skin is as high as your eyes)
    const r = 3.3 * (1 - (1 - x) * (1 - x)) * (DIVE.ar ? 1 + 5 * Math.min(1, Math.max(0, (-1.9 - Z) / .45)) ** 2 : 1); this.uHole.value.set(e[0] * k / u, e[2] * k / u, r > 0 ? r : Math.max(-1, 10 * (this.OPENS - Z)), (this.TOP - (e[0] * e[0] + e[2] * e[2]) * k * k / (2 * R)) / u);
  },
  // (how far outside the hole's edge a place [x, z] is, units: a soft round, no circle: the length of lobHole less its radius, so that a corner can hand it on; -1 while it is shut)
  glsl: `
uniform highp vec4 uHole;
vec2 lobHole(vec2 p) { p -= uHole.xy; return vec2(1.05 * p.x + 0.09 * p.y, 0.09 * p.x + 0.93 * p.y); }
float lobOpen(vec2 p) { return length(lobHole(p)) - uHole.z; }
`,
};
// LOB_TONE: the ground's own colour at a place [x, z] (tenths of a millimetre) in a lobule of this tone, under slow clouds; its darker middle and its paler rims are worked out for each pixel (LOB_BODY). One is browner, the next
// greyer or rosier, a little lighter or darker, as on any cut of a liver
const LOB_TONE = `
float lobEven(vec2 c) { return 0.5 + 0.5 * sin(c.x * 0.41 + 1.9 * sin(c.y * 0.23)) * sin(c.y * 0.37 + 1.7 * sin(c.x * 0.19 + 1.0)); }
vec3 lobTone(vec2 c, float tone, float even) {
  float slow = sin(c.x * 0.063 + 1.7 * sin(c.y * 0.041 + 0.6)) * sin(c.y * 0.055 + 1.4 * sin(c.x * 0.037)), hue = fract(tone * 7.0);
  return uWall * ((1.36 + 0.52 * tone + 0.24 * even) * (1.0 + 0.14 * slow)) * mix(vec3(0.90, 1.20, 1.18), vec3(1.05, 0.84, 0.84), hue);
}
`;
// The solid cells lie under the painted ones and come through: LOB_RISE says how much of a solid there is at a place [x, z] (um) where 32 um are px pixels wide. It comes with the front
// (uFront: how far from the focus, um) and goes again over a wide uneven zone towards the rim of the patch, and where a channel is thinner than about two pixels. The painted ground
// (lobule.js) lies over them and is clear by as much; where little of them shows they are low and dull, as it is
const LOB_RISE = `
uniform highp float uFront, uPix;
float lobRise(vec2 m, float px) { float r = length(m); return smoothstep(0.0, 130.0, uFront - r) * smoothstep(7.0, 22.0, px) * smoothstep(470.0, uPiece > 1e5 ? 330.0 : 430.0, r + 26.0 * sin(m.x * 0.047 + 1.3 * sin(m.y * 0.031)) * sin(m.y * 0.039 + 0.7)); }
float lobPx(vec3 S, float far) { return 9.0 * clamp(1.2 * S.y / far, 0.28, 1.0) / max(far * uPix, 0.17); }
`;
// (the same for our own cell, whose skin is the cell's own set's, as one number: it rises out of the painted ground with its neighbours)
const lobRisen = (Z, sm) => { const e = D3.u.uSeat.value, y = e.y - D3.u.uPlane.value, far = Math.hypot(e.x, y, e.z), pix = Math.pow(10, Z) / 740 * 1e6 / 3.86 / CELL_WIN.wide(Z); return sm(0, 130, 1150 * (-2.95 - Z)) * sm(7, 22, 9 * Math.min(1, Math.max(.28, 1.2 * y / far)) / Math.max(far * pix, .17)); };
// (uWhole: -1 the lining, 0 the floor; 1 the cells: each corner knows the middle of its cell (vKind.xz, four um a step), so that a cell past the piece's outline goes whole)
const CELL_MOVE = LOB_EDGE.glsl + LOB_RISE + `
uniform highp float uSink, uWhole; uniform highp vec4 uUnder;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec2 b = abs((p.xz - uUnder.xy) * uUnder.zw); if (max(b.x, b.y) < 0.97) p.y += 9.0;   // (the beds' floor goes down under our own cell: there is its hollow)
  if (uPiece < 1e5) {
    if (uWhole > 0.5) { vec2 m = (vKind.xz - 128.0) * 4.0; float o = smoothstep(-0.12, 0.08, lobPast(m) + 0.24 * (fract(m.x * 0.37 + m.y * 0.73) - 0.5)); p.xz = mix(p.xz, m, o); p.y = mix(p.y, 30.0, o); }
    else { float l = length(p.xz) * uScale, R = lobOut(p.xz / max(length(p.xz), 1e-3)) - 0.28; if (l > R) { p.xz *= R / l; p.y = uWhole < 0.0 ? p.y + 40.0 : max(p.y, 20.0); } }
  }
  vKind.x *= 1.0 - max(uWhole, 0.0);
  vec3 S = lobFlat(uSeat - lobBent(vec3(p.x * uScale, uPlane, p.z * uScale))); float k = lobRise(p.xz, lobPx(S, length(S)));
  p.y = p.y * (0.12 + 0.88 * k) + uSink + 2.5 * (1.0 - smoothstep(-20.0, 25.0, uFront - length(p.xz)));
  vUv.y += 0.012 * max(p.y - 3.0, 0.0);   // (the grain runs on down their sides)
  { float g = mix(0.46, 1.0, k); n = normalize(vec3(n.x * g, max(n.y, 0.3), n.z * g)); } vKind.y *= k; vBake.xy = mix(vec2(1.0), vBake.xy, k); vBake.z *= k;
}`;
// uFine: how near you are (CELL_WIN.fine, sets/cell.js): the same picture again, seven times as fine, and a broad dull gloss in place of the wet one.
// vKind.w: how much of the cells' insides show (cells.lids, a tint about a half); vKind.x: 255 along the middle of a channel's bottom, where the light comes up through the blood
const CELL_BODY = `
uniform sampler2D uLids; uniform highp vec2 uRed; uniform highp vec2 uTile; uniform vec3 uGlow, uTone; uniform vec4 uFine;
void d3Body(inout Surf s, vec3 L) {
  highp vec2 q = vUv * uTile; vec3 t = texture(uLids, q).rgb; float w = vKind.w;
  vec3 g = texture(uLids, q * 7.0).rgb; float f = uFine.x * g.g + uFine.y; s.alb *= uTone * (t * (2.0 * w * f) + (1.0 - w) * f); s.rough = max(s.rough, uFine.z); s.wet *= uFine.w; s.N.xz += (g.rb - 0.5) * w;   // (a matte grain: no glaze over it)
  s.glow = uGlow * (vKind.x * (1.0 + uRed.x * sin(vUv.x * 840.0 - uRed.y)));
}`;
// a copy in the blood. A red cell's place is its way (iPos.x: a row of uWays, 64 points of a channel), how far along it stood at
// first (iPos.y, um) and its depth; iQuat.x: the way's length, 0 for what stands still (then iPos is its place); iQuat.y: how far to one
// side of the way it goes; iQuat.w: its turn. iTint: its tone, how far it is tipped over (its face looks along the way it goes), how much it
// is bent (hollow in front, as the push from behind makes it). uFlow: how far all have gone (um); uWide: how wide one is a unit from
// your eyes (px): none is drawn too small to be a disc; uReach: where they end (um); uKup: a Kupffer cell each [x, z]: they go round it
const CELL_WAYS = 64, CELL_LEAN = LOB_EDGE.glsl + `
uniform highp sampler2D uWays; uniform highp float uFlow, uWide, uReach; uniform highp vec4 uKup;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp float w = iQuat.w, l = iQuat.x;
  if (l > 0.0) {
    highp float g = mod(iPos.y + uFlow, l), u = g / l * 63.0, i = min(floor(u), 62.0), row = (iPos.x + 0.5) / ${CELL_WAYS.toFixed(1)};
    highp vec2 A = texture(uWays, vec2((i + 0.5) / 64.0, row)).xy, B = texture(uWays, vec2((i + 1.5) / 64.0, row)).xy, m = mix(A, B, u - i), T = normalize(B - A), S = vec2(-T.y, T.x); w += atan(T.y, T.x);
    vec2 d = m - uKup.xy, e = m - uKup.zw; float o = iQuat.y < 0.0 ? -1.5 : 1.5, a = clamp(dot(d, S) + o, -1.0, 1.0), b = clamp(dot(e, S) + o, -1.0, 1.0), j = exp(-dot(d, d) / 90.0), k = exp(-dot(e, e) / 90.0);
    m += S * (iQuat.y + 2.0 * a * j + 2.0 * b * k);   // (on the side it goes on already, where the Kupffer cell sits in the middle of its way)
    float px = uWide / max(0.8, length(vec3(m.x * uScale, 1.7, m.y * uScale - 3.33)));
    at = vec4(m.x, iPos.z - 2.0 * (j + k), m.y, iPos.w * clamp(min(g, l - g) / 7.0, 0.0, 1.0) * clamp((uReach - length(m)) / 8.0, 0.0, 1.0) * smoothstep(9.0, 17.0, px) * clamp(-3.0 * lobPast(m), 0.0, 1.0));
  }
  q = vec4(0.0, sin(-0.5 * w), 0.0, cos(0.5 * w)); vec3 P = vec3(p.x, -p.y, p.z), N = n;
  if (l > 0.0) {
    float a = iTint.g * 1.5708, b = iTint.b, c = cos(a), s = sin(a), r = (iTint.r - 0.5) * 0.9;
    P.yz *= vec2(1.0 + 0.45 * iTint.g, 1.0 - 0.20 * iTint.g); N = vec3(N.x, N.y / (1.0 + 0.45 * iTint.g), N.z * (1.0 + 0.25 * iTint.g));   // (squeezed long by the channel, the more the tighter they go)
    P.y -= b * (0.10 * P.x * P.x + 0.05 * P.z * P.z + 0.16 * P.x); N = normalize(vec3(N.x + b * (0.20 * P.x + 0.16) * N.y, N.y, N.z + 0.10 * b * P.z * N.y));
    P.xy = vec2(c * P.x + s * P.y, c * P.y - s * P.x); N.xy = vec2(c * N.x + s * N.y, c * N.y - s * N.x); P.y += r * P.z; N.z -= r * N.y; N = normalize(N);
  }
  p = vec3(P.x, -P.y, P.z); n = N; vCol.rgb = aCol.rgb * aCol.rgb * ((0.8 + 0.4 * iTint.r) * (l > 0.0 ? exp2(-0.16 * max(iPos.z - 6.0, 0.0)) : 1.0));
  if (l > 0.0) { vCol.a = max(vCol.a, 0.5); vKind.y *= 0.45; }   // (a soft sheen, no button's glint)
  if (l == 0.0) vCol.rgb = mix(vec3(0.17, 0.035, 0.03), vCol.rgb, smoothstep(70.0, 330.0, uWide));   // (a Kupffer cell far off is a dim red place among others, and gets its own colour as it nears)
}`;

// the two Kupffer cells: [x, z, the way their channel goes, tone], each on the middle of the channel nearest to a place
const kupsAt = () => [[24, -21.4, .5], [-52, 21, .4]].map(([x, z, tone]) => {
  let d = 1e9, o = null; for (const l of FORMS.anchor('ways').v) for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))), q = [a[0] + ux * t, a[1] + uz * t], e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; o = [...q, Math.atan2(uz, ux), tone]; } }
  return o;
});
function* D3_CELLS(set, K, F, N) {
  const U = 1e-6, FROM = -2.95, OUT = -5.2, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  yield; const KUP = kupsAt(), hold = { value: null }, V = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) });
  // (once you are inside the cell the neighbours go all together: on the page into the air's colour; in a headset behind our cell's own skin, which stands round you by then, sets/cell.js, a little dimmer, as the liver behind them is)
  const share = { value: 0 }, edge = LOB_EDGE.uEdge, leave = Z => { CELL_WIN.fine(Z, u.uFine.value); share.value = DIVE.ar ? 0 : (DIVE.xr ? .45 : 1) * sm(-4.98, -5.19, Z); LOB_EDGE.at(Z); };
  const u = { uUnder: { value: new THREE.Vector4(1e5, 1e5, 1, 1) }, uScale: { value: 1 }, uGone: N.uGone, uMed: N.uMed, uTop: N.uTop, uShare: share, uEdge: edge, uFront: N.uFront, uSink: { value: 0 }, uLids: hold, uTile: { value: new THREE.Vector2(1, 1) }, uRed: N.uRed, uGlow: V(0, 0, 0), uTone: V(1, 1, 1), uWhole: { value: 1 }, uPix: N.uPix, uFine: { value: new THREE.Vector4(0, 1, 0, 1) } };
  const low = Object.assign({}, u, { uTile: { value: new THREE.Vector2(5.1, 1) }, uUnder: { value: new THREE.Vector4(PL.cell.at[0] / U, PL.cell.at[2] / U, U / PL.cell.box[0], U / PL.cell.box[2]) }, uGlow: V(0, 0, 0), uTone: V(1, 1, 1), uWhole: { value: 0 } }), thin = Object.assign({}, u, { uWhole: { value: -1 }, uSink: { value: 0 } }), blood = { uScale: u.uScale, uGone: N.uGone, uMed: N.uMed, uTop: N.uTop, uShare: share, uEdge: edge, uWays: { value: null }, uFlow: { value: 0 }, uWide: { value: 0 }, uReach: { value: 0 }, uKup: { value: new THREE.Vector4(...KUP[0].slice(0, 2), ...KUP[1].slice(0, 2)) } };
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
    for (const [k, l] of FORMS.anchor('ways').v.entries()) { if (k % 16 === 15) yield; add(l, k, l.length < 14); }
    yield; for (const [row, { P, k, link, m }] of ways.sort((p, q) => p.m - q.m).slice(0, CELL_WAYS).entries()) {
      if (row % 16 === 15) yield;
      const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = S[S.length - 1]; if (len < 12) continue;
      for (let j = 0, i = 1; j < 64; j++) { const q = len * j / 63; while (i < S.length - 1 && S[i] < q) i++; const f = (q - S[i - 1]) / (S[i] - S[i - 1] || 1), o = 4 * (64 * row + j); d[o] = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f; d[o + 1] = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f; }
      const [list, at] = m < 24 && !link ? near : far;
      // (they come in trains, one pressed against the back of the next and folded by it, then a stretch with none or a loose one)
      for (let s = 6 * h(k, 1), n = 0, left = 1 + Math.floor(5 * h(k, 2)); s < len - 4; n++) { const v = j => h(k * 37 + n, j), e = v(3), c = v(4), t = left > 0; const low = m < 24 ? .25 * e : t ? v(10) ** 1.6 : v(10); list.push([[row, s, 5.0 + 10 * low, (link ? .78 : .86) + .14 * c], [len, (link ? .3 : t ? 1.0 : 2.0) * (v(7) - .5), 0, (t ? .5 : 1.2) * (v(2) - .5)], [e * (1 - low), t ? .56 + .3 * v(8) : .12 + .5 * v(8), t ? .7 + 1.5 * c : .3 + c, 1]]); at.push(m); s += t ? 3.7 + 1.3 * v(5) : 11 + 13 * v(5); if (--left < -1 - (v(6) > .6 ? 1 : 0)) left = 2 + Math.floor(4 * v(9)); else if (left === 0) s += 7; }
    }
    const t = new THREE.DataTexture(d, 64, CELL_WAYS, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'the red cells\u2019 ways'; t.needsUpdate = true; blood.uWays.value = t; return [near, far];
  }
  const solo = (name, uniforms, body = CELL_BODY, soft = false, move = CELL_MOVE) => { const g = FORMS.geo(name, 0), m = LOB_EDGE.on1(D3.mat('wet', { geo: g, cut: 'ride', grain: false, move, body, uniforms, soft })), o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; set.mats.push(m); set.group.add(o); set.prime.push(g); return o; };
  { const t = FORMS.tex('cells.lids'); if ('colorSpace' in t) t.colorSpace = THREE.NoColorSpace; else t.encoding = THREE.LinearEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; hold.value = t; }
  const block = solo('cells.block', u); yield; const bed = solo('cells.floor', low); yield; const sheet = solo('cells.lining', thin); yield;
  yield; const reds = []; for (const l of yield* lay()) reds.push(yield* crowd('cells.red', ...l)); const kup = yield* crowd('cells.kupffer', KUP.map(([x, z, way, tone]) => [[x, 8.8, z, 1], [0, 0, 0, way], [tone, 0, 0, 1]]), KUP.map(k => Math.hypot(k[0], k[1]) - 9)); yield;
  return {
    update(S, t) {
      const Z = S.dz, s = U * 2 / Math.pow(10, Z) * CELL_WIN.wide(Z); leave(Z); const on = Z < FROM && Z > OUT, all = [block, bed, sheet]; u.uScale.value = s;
      N.uFront.value = front(Z);
      if (!on) { for (const o of all) o.visible = false; for (const g of [...reds, kup]) g.show(0); return; }
      low.uGlow.value.copy(BLOOD).multiplyScalar(.0039 * .2 * (.45 + .55 * sm(-3, -3.6, Z))); low.uTone.value.setScalar(.92 + .08 * sm(-3.1, -3.5, Z));
      for (const o of [block, bed]) { o.visible = true; FORMS.trim(o, Z); }
      { const late = Z < -4.42 ? 2.5 : 0; block.renderOrder = late; bed.renderOrder = late * 1.02; }   // (after our own cell once it stands large before them: sets/cell.js's skin is the second; what it hides is not shaded)
      thin.uSink.value = 7.5 * (1 - sm(-3.35, -3.65, Z)) + CELL_WIN.down(Z) + 16 * sm(-4.58, -4.78, Z); sheet.visible = Z < -3.36 && Z > -4.78; if (sheet.visible) FORMS.trim(sheet, Z);   // (it rises out of the channels once it is two pixels wide, and goes down in them again when you are so near that it, a skin a tenth of a thousandth thick, would be a thick band)
      { const h = 1 - sm(-3.15, -3.6, Z); u.uTone.value.set(1, 1 + .03 * h, 1 + .05 * h); }   // (they come in as rosy as the painted ones round them, and our own cell's skin with them: sets/cell.js)
      const far = D3.px([0, .4, 0], s), reach = Math.min(REDS, (13 - 4.5 * sm(-4.75, -5.0, Z)) / s); blood.uFlow.value = 4 * t; blood.uWide.value = 7.8 * s * 1428; blood.uReach.value = reach;   // (far: px a thousandth of a millimetre has at the focus)
      reds.forEach((g, i) => g.show(Z < -3.05 && Z > -5.2 ? (i ? Math.min(105, .75 * 7.8 * far) : 7.8 * far) : 0, g.within(reach), D3.meltW(Z))); kup.show(Z < -3.1 && Z > -5.2 ? 20 * far : 0, kup.within(Z < -4.62 ? 40 : Math.max(reach, 60)), D3.meltW(Z));
    },
    share: Z => (Z < FROM ? Math.min(1, .3 * Math.pow(10, 2 * (-3.2 - Z))) : 0),   // (of the whole eye; the ground has the rest)
    load(Z) { return Z < FROM && Z > OUT ? [{ family: 'wet', name: 'cells.block', share: .95 * this.share(Z) * (1 - .6 * sm(-4.5, -4.9, Z)), over: 1.15, ops: D3.ops(block.material).f }] : []; },   // (our own cell, drawn before it, hides the rest: counted, it shows in 0.74 of the eye at -4.5, 0.35 at -4.9, 0.27 at -5.0, 0.12 at -5.1)
    counts(Z) {
      const on = Z < FROM && Z > OUT, c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] };
      if (on) { for (const o of [block, bed, sheet]) if (o.visible) { c.draws++; c.tris += lobTris(o); } for (const [g, name, d] of [...reds.map(g => [g, 'cells.red', 7.8]), [kup, 'cells.kupffer', 20]]) { c.draws += g.draws; c.tris += g.tris; if (g === reds[1]) continue; const st = FORMS.stats(name), w = D3.px([0, .4, 0], d * u.uScale.value), l = st.px.findIndex(q => w >= q); c.models.push({ name, px: w, level: g.at, levels: st.px.map((q, i) => ({ px: q, tris: st.tris[i] })), here: g.draws > 0 }); } }
      return c;
    },
  };
}
