// All the way in 3, lobule (S6): under the liver's skin its lobules stand as what they are, six-sided columns about a millimetre across, a causeway of
// them at different heights: channels full of blood run on each one's top from the vessels at its corners in to a vein in its middle, and down its sides.
// The models are data/tissue.bin (src/models/tissue.mjs), in tenths of a millimetre from the focus; the cells beside the focus are cells.js.
//   lob.field   copies of one unrolled lobule: each corner of a copy asks the table uSides for its own lobule's outline, so neighbours share their borders to the digit
//               and no two are alike, and how high its neighbours stand (LOB_LAND). Channels, cells, a few shadows and the mouth of the vein are worked out for each
//               pixel, so they are the same at every level: from two pictures (lob.slope says how the ground tilts and how far the next channel's edge is, lob.plan what lies there)
//   lob.group   the vessels at a corner, cut pipes in a sleeve of fibres, a little proud of the tissue (LOB_PORT)
//   lob.sky     the skin you came through, from inside, over your head (LOB_SKY)
// Its scale: everything rides in the plane, laid by uScale; heights are their own size, and the bowl round your seat a share of the view.
const LOB_V0 = .12, LOB_VEIN = .65, LOB_N = 2400, LOB_ROWS = 2 * LOB_N + 40;   // (LOB_N: lobules at the most, two rows each in the table; and 40 rows of eight groups)
// iPos: the middle's x, the lobule's number (its row in uSides), z; iQuat: turn and flip of its pattern, its vein's size (w); iTint: tone, how wide it is in the mean (of 1.28 mm); a: which pattern
// it wears, in fifths (1: our own lobule's, laid out flat; 2 and 3: two others, round). uForm: how high the bowl stands at our own column's middle (taken off, so that its top lies in the plane), how
// far the skin over them has gone (1: there is none), how much of their differences in height there is yet (nearly flush as the skin opens, a honeycomb of cushions; all of it by -2.5), how much of it all is left (round you it goes over into the air once the cells rise about your seat)
// lobTall: how high each column stands (its top over our own's, which lies in the plane; tenths of a millimetre), from the place of its middle alone, so that each side of a column knows how high
// its neighbour is: in terraces, a few beside one another nearly level and then a step, here and there one broken off lower. It never changes: the table holds it (sides, below). LOB_LAND adds the bowl: from where you sit they rise round you (uBowl: to the right,
// the left, the front, behind you, units a unit; in units of the view, from a column's middle: each keeps a level top)
const lobTall = (x, y) => {
  const sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, r = Math.hypot(x, y), q = 2.2 * Math.sin(.105 * x + 1.3 * Math.sin(.083 * y + .5)) * Math.cos(.098 * y + 1.1 * Math.sin(.071 * x)), k = Math.floor(q);
  return (3 * (k + sm(.3, .7, q - k)) + 1.1 * Math.sin(2.9 * x + 1.7 * y) - 5 * sm(.75, .92, Math.sin(1.7 * x - 2.6 * y + .4)) - 5 * sm(.55, .9, y / (r + 1e-3))) * (.3 + .7 * sm(12, 50, r)) * sm(5, 9, r);
};
const LOB_LAND = `
uniform highp vec4 uBowl, uForm, uFilm;
float lobSp(float v) { return 0.5 * (sqrt(v * v + 1.0) + v) - 0.5; }
float lobBowl(vec2 P) { float a = lobSp(P.x); return uBowl.x * a + uBowl.y * (a - P.x) + uBowl.z * lobSp(-P.y) + uBowl.w * (lobSp(P.y - 6.0) + 0.5); }
// (in AR: how far a column past the piece's outline has sunk to its foot, 1: gone. Ours never: it is cut along the outline)
float lobOff(vec2 m, float past) { return uPiece > 1e5 || dot(m, m) < 25.0 ? 0.0 : smoothstep(-0.4, 0.6, past + max(5.0 * uScale - 0.6, 0.0) + 0.22 * sin(1.7 * m.x + 2.3 * m.y)); }
// (between your seat and the text or the ladder, models/seat.mjs, whose foot is .3 over the plane at z .85, x -2.6 to 1.95: a column that reaches in there with a part of its top, w, stays under the way from your
//  eyes to that foot)
float lobUnder(vec2 P, float h) {
  float R = 7.8 * uScale, a = max(P.y - R, 0.85), w = smoothstep(-0.35, 0.0, min(min(P.y + R - 0.85, 3.3 - a), min(P.x + R + 2.6, 1.95 + R - P.x))) * uFilm.w;
  return mix(h, min(h, max(1.52 - 0.66 * (3.333 - a), 0.27)), w);
}
// (and nowhere through the skin over them: uFilm, how high that is over the plane above the focus, and how fast it goes down, units; .z: how deep the piece's foot lies; .w: 1 round your seat)
// (tall: its lobTall; off: its lobOff)
float lobHigh(vec2 m, float tall, float off) { vec2 P = m * uScale; return mix(lobUnder(P, min(tall * uForm.z * uScale + lobBowl(P) - uForm.x, uFilm.x - uFilm.y * dot(P, P))), -uFilm.z, off) / uScale; }
`;
// (what is seen of a column's side goes down to what is beyond it: to the piece's foot as soon as that one begins to go)
const LOB_DEEP = 'float lobDeep(vec2 m, float tall) { float o = lobOff(m, lobPast(m)); return mix(lobHigh(m, tall, o), -uFilm.z / uScale, smoothstep(0.0, 0.1, o)); }';
const LOB_MOVE = LOB_EDGE.glsl + LOB_RISE + LOB_LAND + LOB_DEEP + LOB_FILM.glsl + 'uniform vec3 uWall; uniform float uWet;' + LOB_TONE + `
uniform highp sampler2D uSides; uniform highp vec3 uBox; uniform vec3 uLamp;
varying highp vec4 vUvs; varying vec4 vWayA, vLob, vHalf; varying vec3 vWayB; float lobSeen = 1.0;
uniform highp vec2 uRed;
vec4 lobNum(float k, float row) { return texture(uSides, vec2(k * 0.125 + 0.0625, row)); }   // (the table: sides(), below)
highp vec3 lobOn = vec3(0.0);
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float a = p.x, v = p.z, plainly = vKind.x, kind = floor(iTint.a * 5.0 + 0.5), row = (at.y + 0.5) * ${(1 / LOB_ROWS).toFixed(9)}, two = row + ${(LOB_N / LOB_ROWS).toFixed(9)}, k = min(floor(a), 7.0), f = a - k; vec4 A = lobNum(k, row), B = lobNum(k + 1.0, row), C = lobNum(k, two);
  vec2 m = at.xz, e = mix(A.xy, B.xy, f), nE = normalize(C.xy + 1e-6);   // (C: the way to the middle of the lobule beyond this side, straight out over it, and how tall that is)
  // (how high it stands over what is beyond this side; at a corner over the lower of the two)
  float past = lobPast(m), off = lobOff(m, past), H = lobHigh(m, lobNum(0.0, two).w, off), Hn = lobDeep(m + C.xy, C.z);
  if (min(f, 1.0 - f) < 0.02) { C = lobNum(f < 0.5 ? k - 1.0 : k + 1.0, two); Hn = min(Hn, lobDeep(m + C.xy, C.z)); }
  bool hole = v < 0.11; float dH = H - Hn, R = length(e); vec2 u = e / R; nE = normalize(mix(u, nE, smoothstep(0.0, 0.14, min(f, 1.0 - f)))); vec3 Vm = uSeat - vec3(m.x * uScale, uPlane, m.y * uScale);
  float w = ${LOB_VEIN.toFixed(2)} * 2.0 * iQuat.w, Rm = 12.8 * iTint.g, Rg = R - 0.09, rho = plainly > 1.5 ? 0.0 : min(0.7, 0.13 * R);   // (plainly: how plain a level this is; from afar a flat top with a sharp edge. 1.01: places are stored rounded)
  float t = clamp((v - ${LOB_V0}) * ${(1 / (1 - LOB_V0)).toFixed(5)}, 0.0, 1.0), Rc = min(Rm, 1.7 * R), r = v < ${LOB_V0} ? w * v * ${(1 / LOB_V0).toFixed(4)} : min(w + (mix(Rc, R, t * t * (3.0 - 2.0 * t)) - w) * t, mix(R, Rg, t));
  // (y: how deep it lies under its own top: a round shoulder; the side, down to where the next one's top begins, and a little on into the dark between them)
  float x = rho > 0.0 ? max(0.0, 1.0 - (R - r) / rho) : 0.0, y = rho * (1.0 - sqrt(max(0.0, 1.0 - x * x))), side = v > 1.01 ? v - 1.0 : 0.0, open = (kind < 1.5 ? 1.0 - smoothstep(-0.4, 0.0, past) : 1.0) * (plainly > 0.5 ? 0.0 : smoothstep(440.0, 700.0, 14280.0 * uScale / length(Vm))), low = max(dH + 0.6 * rho, rho + 0.4), splay = side > 0.75 ? 0.25 : plainly > 1.5 && side > 0.4 ? 0.14 : 0.0; if (plainly > 1.5) low += 1.2; if (side > 0.0) y = side < 0.75 ? mix(rho > 0.0 ? rho * (1.0 - sqrt(max(0.0, 1.0 - (1.0 - 0.09 / rho) * (1.0 - 0.09 / rho)))) : 0.0, low, max(side - 0.02, 0.0) * 2.0833) : low + 3.0;
  if (v < 0.125) { r = w * (hole ? min(v * 40.0, 0.94) : 1.0); y = hole ? 2.6 * w * open : 0.16 * w * open; }
  vec2 tip = 0.10 * vec2(sin(iTint.r * 91.0), cos(iTint.r * 57.0)) * step(1.5, kind), P = u * (r + splay);   // (P: this corner's place from the middle; splay: far down each goes a little past the border, into its neighbour, so that nobody looks out between two: in AR your room would shine there)
  // (the piece in AR: our own column is cut along its outline, and once the cells are out it draws in under them; another one that goes is cut away from the outside in as it sinks, so that what is left of it always
  // leans on the piece; and nothing hangs lower than the piece's foot. cut: how far past the outline this place is)
  float cut = -9.0;
  if (uPiece < 1e5) {
    vec2 o = kind < 1.5 ? m + P : m; float l = length(o), s = 1e4, foot = uFilm.z / uScale + H; o /= max(l, 1e-3);
    if (kind < 1.5) { cut = lobOut(o); s = (cut - 0.5 * smoothstep(0.58, 0.39, uFilm.z)) / uScale; cut = min(l, s) * uScale - cut; } else { l = dot(P, o); if (off > 0.0) s = 1.4 * Rm * (1.0 - 2.0 * smoothstep(0.08, 1.0, off)); }
    if (l > s) { P -= o * (l - s); nE = o; low = max(low, foot); if (side > 0.0) y = mix(0.0, low, clamp(max(side - 0.02, 0.0) * 2.0833, 0.0, 1.0)); }
    y = min(y, foot);
  }
  vec2 c = m + P; p = vec3(P.x, y - H + dot(tip, P), P.y);
  // (its normal: up on the top, a little tilted; over the shoulder, which is softer in the light than in its form, a cushion from afar; straight out on the side)
  { float s1 = side > 0.0 ? 1.0 : hole ? 0.0 : max(x, mix(0.58, 0.40, uForm.z) * pow(max(0.0, 1.0 - (R - r) / (0.42 * R)), 1.4)); vec2 nT = side > 0.0 ? nE : normalize(mix(u, nE, plainly > 0.5 ? 0.2 : 0.7)); n = normalize(vec3(nT * s1, sqrt(max(0.0, 1.0 - s1 * s1)) + 1e-3).xzy + vec3(-tip.x, 0.0, -tip.y)); if (v < 0.125 && v > 0.01) n = normalize(vec3(-u.x, hole ? 0.2 : 1.2, -u.y) * vec3(open, 1.0, open)); }
  lobOn = lobBent(vec3(c.x * uScale, uPlane, c.y * uScale)); vec3 W = uSeat - vec3(lobOn.x, lobOn.y - p.y * uScale, lobOn.z), S = lobFlat(W); float far = length(S), fine = 1.0 / max(far * uPix, 0.17);
  vHalf = vec4(normalize(W / far + uLamp + 0.12 * vec3(sin(uRed.y + 1.9 * c.y * uScale), 0.0, sin(uRed.y + 2.3 * c.x * uScale + 1.0))) * 0.9,
    // (.w: how wet it shines: unevenly, the sides less; far off, where a column is less than some 20 pixels wide, not at all: it would glitter)
    uWet * smoothstep(20.0, 70.0, 1000.0 * fine) * (3.6 + 2.2 * sin(5.0 * c.x + 3.1 * sin(3.7 * c.y))) * (side > 0.75 || hole ? 0.0 : side > 0.0 ? 0.5 : 1.0));
  // (the pictures: on the side they run on downwards as on the top they run inwards: the plates that end at the border go down it, with the channels between them)
  vec2 look; bool down = side > 0.0; vec2 g = vec2(-u.y, u.x);
  if (down) {   // (a strip that closes on itself: along it as many whole times as make its cells their own size, down it stretched only where a side is very tall)
    float l1 = lobNum(1.0, two).w, turns = max(1.0, floor(l1 * ${(100 / 1180).toFixed(6)} + 0.5)), per = turns / l1, dn = ${(100 / 1180).toFixed(6)} * min(1.0, 4.2 / (low + 3.0));
    vUvs.xy = vec2((A.w + f * distance(A.xy, B.xy)) * per + iTint.r * 7.0, 1.5 + (y - rho) * dn); vWayA.xyz = vec3(g.x, 0.0, g.y); vWayB.xyz = vec3(0.0, -1.0, 0.0);
    float o = max(dot(W.xz, nE), 0.3 * far); vUvs.zw = 0.13 * vec2(-dot(W.xz, g) * per, W.y * dn) / o;
  } else {
    look = -13.0 * S.xz / max(S.y, 0.4 * far);
    if (kind < 1.5) { vWayA.xyz = vec3(1.0, 0.0, 0.0); vWayB.xyz = vec3(0.0, 0.0, 1.0); vUvs.xy = (c * 100.0 - uBox.xy) / uBox.z; vUvs.zw = look / uBox.z; }
    else {
      float o = 6.2831853 * iQuat.x; vec4 T = vec4(cos(o), -sin(o) * iQuat.y, sin(o), cos(o) * iQuat.y); vWayA.xyz = vec3(T.x, 0.0, T.y); vWayB.xyz = vec3(T.z, 0.0, T.w);
      vUvs.xy = vec2(0.25 + 0.5 * (kind - 2.0), 1.25) + (T.xz * u.x + T.yw * u.y) * ((v < ${LOB_V0} ? 65.0 * r / w : 65.0 + 455.0 * t) * ${(246 / 520 / 1024).toFixed(8)}); vUvs.zw = (T.xz * look.x + T.yw * look.y) * (4.55 / (Rc - w) * ${(246 / 520 / 1024).toFixed(8)});
    }
  }
  vUvs.yw *= ${(1024 / 1920).toFixed(6)};
  // (vLob: how many pixels 32 um are, seen along the ground fewer, so that a channel's edge is softer there; its edge's middle; how much of the channels is seen
  // at all: thinner than about two pixels they go over into the colour of all of them together, .w; vKind.x, .z: as much of the cells' tints, and what stands for the rest)
  vLob.x = 9.0 * clamp(1.2 * abs(dot(W, n)) / far, 0.28, 1.0) * fine; float K = smoothstep(1.0, 6.5, vLob.x); vLob.y = 0.5 + 0.25 * vLob.x; vLob.z = K; vLob.w = 0.33 * smoothstep(1.02, 0.62, t) * (1.0 - K); vWayA.xyz *= 1.15 * K; vWayB.xyz *= 1.15 * K; vKind.x = 0.35 + 0.65 * K; vKind.z = 0.5 - 0.5 * vKind.x;
  // (the sun: how high what stands on that side, the one its bearing s goes out over, reaches over this place, seen from it; vWayA.w: how much of the light comes in, unclamped)
  { float flat_ = length(uKey.xz), j = 0.0; vec2 s = uKey.xz / flat_, i8 = vec2(0.0625, row), b = texture(uSides, i8).xy; bool was = b.x * s.y > b.y * s.x;
    for (int i = 0; i < 8; i++) { i8.x += 0.125; b = texture(uSides, i8).xy; bool on = b.x * s.y > b.y * s.x; if (on && !was) j = float(i); was = on; }
    C = lobNum(j, two); b = m + C.xy; float r = length(C.xy); C.xy /= max(r, 1e-6);
    vWayA.w = 0.5 - 0.6 * (lobHigh(b, C.z, lobOff(b, lobPast(b))) + p.y - max(0.5 * r - dot(P, C.xy), 0.0) / max(dot(C.xy, s), 0.2) * uKey.y / flat_); }
  float even = lobEven(c); vec3 tone = lobTone(c, iTint.r, even);
  vKind.w = (side > 0.0 ? 0.9 : mix(length(P) / (0.95 * Rm) + 0.22 * fract(iTint.r * 7.3), t, smoothstep(0.45, 0.95, t))) - 0.16; vKind.y = smoothstep(0.42, 0.95, even);
  vCol.rgb = tone * (side > 0.75 ? vec3(1.10, 0.46, 0.42) : side > 0.0 ? vec3(0.92, 0.66, 0.64) : vec3(1.0)); vCol.a = 1.0; if (v < 0.125 && !hole) vCol.rgb = mix(tone, vec3(0.62, 0.36, 0.33), 0.55 * open);   // (the vein's own thin wall, a pale rim round its mouth)
  // (once you are among its cells the other columns stand back in the haze, their sides' channels soft and dim: as near as that they are a drawing, no tissue)
  if (kind > 1.5) { float o = smoothstep(0.6, 2.4, uScale); vCol.rgb *= 1.0 - 0.34 * o; if (side > 0.0) { o = smoothstep(0.5, 1.3, uScale); vLob.x *= 1.0 - 0.8 * o; vLob.y = 0.5 + 0.25 * vLob.x; vLob.z *= 1.0 - 0.8 * o; vLob.w += 0.12 * o; } }
  // (what light comes from all round: less at the foot of a higher neighbour, and down the side to where the next one's top is; none between them)
  vBake.x = side > 0.75 ? 0.60 : side > 0.0 ? mix(1.35, 1.15, smoothstep(0.0, 2.0, dH)) : 1.0 - (plainly > 2.5 ? 0.0 : 0.55) * smoothstep(plainly < 0.5 ? 1.0 + max(-dH, 0.0) : 0.09 * R, 0.0, R - r) * smoothstep(-0.2, 1.5, -dH); vBake.y = side > 0.75 ? 0.0 : side > 0.0 ? 0.85 : 1.0; if (side > 0.0) vBake.x *= 1.0 - 0.7 * smoothstep(0.7, 2.2, uScale); if (hole) { vBake.x = mix(1.0, 0.30, open); vBake.y = mix(1.0, 0.15, open); vLob.z *= 1.0 - 0.8 * open; vLob.w += 0.7 * open; }
  // (while the skin still lies over them the sun falls in through the hole in it alone: a round of light that widens, uForm.y how far that is over)
  { vec2 Q = c * uScale + uKey.xz / uKey.y * max(uFilm.x + p.y * uScale, 0.0); vBake.y *= mix(mix(0.52, 1.0, smoothstep(0.35, -0.35, lobOpen(Q))), 1.0, uForm.y);
    // (what the skin hides is not drawn)
    if (uForm.y < 0.01) { vec2 M = m * uScale, V = M + Vm.xz * max(uFilm.x, 0.0) / Vm.y; if (min(lobOpen(V), lobOpen(M)) > 0.15 + 0.18 * max(uHole.z, 0.0) + 9.0 * uScale) { p = vec3(0.0); lobOn = p; n = vec3(0.0, 1.0, 0.0); } } }
  // (it stays whole along the border, round the vein and in the field of fibres round a corner's vessels, where no cell stands: A.z, how large that is)
  if (kind < 1.5) lobSeen *= 1.0 - smoothstep(0.92, 1.2, min(distance(A.xy, P) / max(A.z, 0.01), distance(B.xy, P) / max(B.z, 0.01))) * lobRise(c * 100.0, vLob.x) * smoothstep(0.955, 0.90, t) * smoothstep(0.04, 0.10, t) * smoothstep(-0.1, -0.5, cut);
  lobSeen *= uForm.w;
  if (off > 0.98) { p = vec3(0.0); lobOn = p; }
  at.y = 0.0;
}`;
// (lobSeen: how much of the ground there is over the solid cells: the share a level's change would give it, which the kit knows)
const LOB_THIN = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  vMelt = min(vMelt, lobSeen);\n}\n'); return m; };
// The channels are painted deep: where one looks into them the picture is moved along the way one looks, so that the
// near bank hides a part of the blood and the far one shows its wall. Light: the kit's dry one, which leaves room for the pictures, with one
// lobe of the key as sheen (the wet family would cost 70 more a pixel).
// uRamp: what a lobule's colour is times, from its middle to its border: a row a depth (LOB_RAMP)
const LOB_BODY = `
uniform sampler2D uPlan, uSlope, uRamp; uniform vec3 uBlood; uniform highp float uDeepOf;
varying highp vec4 vUvs; varying vec4 vWayA, vLob, vHalf; varying vec3 vWayB;
void d3Body(inout Surf s, vec3 L) {
  vec4 g = texture(uSlope, vUvs.xy); float c = clamp(vLob.y - g.a * vLob.x, 0.0, 1.0); vec4 t = texture(uPlan, vUvs.xy + vUvs.zw * c), r = texture(uRamp, vec2(vKind.w + 0.35 * t.g, uDeepOf));
  s.N += vWayA.xyz * (g.r - 0.5) + vWayB * (g.g - 0.5); s.sun *= clamp(vWayA.w, 0.0, 1.0);
  s.alb = (vec3(t.rg, max(t.r, t.g)) * vKind.x + vKind.z) * mix(s.alb * (r.rgb + r.a * vKind.y), uBlood * clamp(vLob.y - t.a * vLob.x, 0.42, 0.88), c * vLob.z + vLob.w);
  float h = max(dot(s.N, vHalf.xyz), 0.0); h *= h; h *= h; h *= h; s.glow = (s.alb + h * h * t.g * vHalf.w) * (h * s.sun);
}`;
// (the ramp: t across, a row each 0.1 of Z from -1.65: how plain it is that each lobule has a darker middle, that some borders are pale: none is a wall, for a person's lobules have none, and in places two run into one another; how much the vein under it shines through)
const LOB_RAMP = { FROM: -1.65, STEP: .1, W: 32, H: 17, at: Z => ((LOB_RAMP.FROM - Z) / LOB_RAMP.STEP + .5) / LOB_RAMP.H,
  make() {
    const { W, H } = LOB_RAMP, d = new Uint8Array(4 * W * H), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const Z = LOB_RAMP.FROM - LOB_RAMP.STEP * j, a = (1 - i / (W - 1)) ** 2, b = (i / (W - 1)) ** 4, x = 1.15 * sm(-1.70, -1.94, Z) * (1 - .55 * sm(-2.5, -3.1, Z)), y = sm(-1.75, -2.0, Z) * (1 - .6 * sm(-2.15, -2.9, Z)), z = .85 * sm(-1.85, -2.15, Z);
      for (let k = 0; k < 3; k++) d[4 * (j * W + i) + k] = Math.round(255 * Math.max(0, 1 - [.36, .52, .50][k] * a * x) * (1 - [.50, .74, .68][k] * a ** 4 * z)); d[4 * (j * W + i) + 3] = Math.round(255 * .19 * b * y);
    }
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.name = 'lob.ramp'; t.needsUpdate = true; return t;
  } };
// lob.sky: the liver's skin from inside, over your head once you have come through it: thin, the sun behind it, so that it glows as a hand does before a lamp, brightest towards the sun; its vessels are dark in it,
// and where you came in it is open and brighter still. It lies 6 mm over the focus, so it goes up and away as the fall goes on, and fades
const LOB_SKY = LOB_FILM.glsl + `
varying vec3 vSky;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  p.y = uPlane / uScale - 60.0 + dot(p.xz, p.xz) * ${(1 / 1400).toFixed(8)}; vUv = p.xz * ${(1 / 560).toFixed(8)} + 0.5;
  vec3 D = vec3(p.x * uScale, uPlane - p.y * uScale, p.z * uScale) - uSeat; float d = length(D); D /= d; float k = max(dot(D, uKey), 0.0); vSky = vec3(0.40 + 0.35 * k + 0.9 * k * k * k * k, lobHole(p.xz * uScale));
  // (just through, it would lie a hand's breadth over your eyes: each place of it stands off along its own line of sight, 4.6 units at the least: it looks the same from there, nothing comes near and it stays behind the panel and the ladder)
  D = uSeat + D * sqrt(d * d + 21.0); p = vec3(D.x, uPlane - D.y, D.z) / uScale;
}`, LOB_SKY_BODY = `
uniform sampler2D uComb; uniform highp vec4 uHole; uniform vec3 uThin, uOpen; varying vec3 vSky;
void d3Body(inout Surf s, vec3 L) {
  vec3 c = texture(uComb, vUv).rgb; float e = length(vSky.yz) - uHole.z + 0.8 * (c.b - 0.5), k = smoothstep(0.56, -1.05, e); vec3 a = vec3(1.0) - vec3(0.38, 0.60, 0.74) * clamp(1.0 + e * uHole.w, 0.0, 1.0);
  s.alb = vec3(0.0); s.glow = mix(uThin * ((0.2 + 1.6 * c.b) * (0.86 + 0.28 * c.r) * vSky.x) * (vec3(1.0) - c.g * vec3(0.78, 0.92, 0.92)), uOpen * a, k);
}`;
// (what is given a pull stands a hair nearer to each eye along its own line of sight, uPull: the ground does not cover it, and it lies in the same place for both)
const LOB_PULLED = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  gl_Position.z += projectionMatrix[3][2] * uPull;\n}\n'); return m; };

// what stands at a corner (lob.group): a sleeve with pipes in it (aKind.x: which), laid where uTube0 to 4 say for the set of vessels it has (iTint.b, in fifths): [x, z, radius, wall]. It is as high as the middle one of the three
// columns round it (it runs on up in the groove between two of them, and stands free over the third), whose middles lie all as far off (iQuat.xz the way to one of them, iTint.rg the turns to the others), and goes down to under the lowest
const LOB_PORT = LOB_EDGE.glsl + LOB_LAND + `
uniform highp sampler2D uSides; uniform highp float uPull; uniform highp mat4 uTube0, uTube1, uTube2, uTube3, uTube4;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = floor(iTint.b * 5.0 - 0.5), i = vKind.x, h = fract(at.x * 0.731 + at.z * 0.377), st = 1.0 + 0.16 * (2.0 * fract(h * 17.0) - 1.0); int v = int(k); vCol.rgb = aCol.rgb * aCol.rgb * (0.88 + 0.2 * h) * (i < 0.5 ? vec3(0.70, 0.40, 0.35) : vec3(1.0));
  if (i > 0.5) {
    vec4 T = i < 1.5 ? uTube0[v] : i < 2.5 ? uTube1[v] : i < 3.5 ? uTube2[v] : i < 4.5 ? uTube3[v] : uTube4[v];
    vec2 a = normalize(p.xz + 1e-5); float c = T.x * 9.0, o = (T.z * vUv.x + T.w * 1.25 * vUv.y * step(1e-3, T.z)) * (1.0 + (T.z > 0.2 ? 0.1 : 0.05) * ((2.0 * a.x * a.x - 1.0) * cos(c) - 2.0 * a.x * a.y * sin(c)));
    p = vec3(T.x + a.x * o * step(1e-3, abs(p.x) + abs(p.z)), p.y * (p.y > 0.0 ? 0.4 + 2.2 * T.z : 0.6 + 1.2 * T.w + 0.6 * T.z), T.y + a.y * o * step(1e-3, abs(p.x) + abs(p.z))); vUv = p.xz * ${(1 / 2.84).toFixed(5)} + 0.5;
  }
  else { float a = atan(p.z, p.x), w = sin(9.0 * a + 2.0 * sin(3.0 * a + 20.0 * h)); p.xz *= 1.0 + 0.02 * w; vCol.rgb *= 0.90 + 0.12 * w; }   // (its fibres run up it)
  vec2 A = iQuat.xz * 14.0; float b = 6.2831853 * iTint.r, g = 6.2831853 * iTint.g, h0, h1, h2; vec2 m0 = at.xz + A, m1 = at.xz + vec2(A.x * cos(b) - A.y * sin(b), A.x * sin(b) + A.y * cos(b)), m2 = at.xz + vec2(A.x * cos(g) - A.y * sin(g), A.x * sin(g) + A.y * cos(g)); vec4 T = texture(uSides, vec2((mod(at.y, 8.0) + 0.5) * 0.125, (${(2 * LOB_N + .5).toFixed(1)} + floor(at.y * 0.125)) * ${(1 / LOB_ROWS).toFixed(9)})); vec3 o = vec3(lobOff(m0, lobPast(m0)), lobOff(m1, lobPast(m1)), lobOff(m2, lobPast(m2))); at.y = 0.0; h0 = lobHigh(m0, T.x, o.x); h1 = lobHigh(m1, T.y, o.y); h2 = lobHigh(m2, T.z, o.z);
  float H = max(min(h0, h1), min(max(h0, h1), h2)) - 9.0 * (1.0 - uForm.w), go = uForm.w < 0.01 ? 1.0 : 0.0;
  // (in AR it leaves with the last of its three columns, and till then stands as high as the highest that is left; at ours, which is cut along the outline, it goes as that passes it)
  if (uPiece < 1e5) { H = mix(H, max(h0, max(h1, h2)), smoothstep(0.02, 0.3, max(min(o.x, o.y), min(max(o.x, o.y), o.z)))); float e = smoothstep(-0.35, 0.0, lobPast(at.xz) + 0.5 * smoothstep(0.58, 0.39, uFilm.z)); o = smoothstep(vec3(0.0), vec3(0.16), o); go = min(dot(m0, m0) < 25.0 ? e : o.x, min(dot(m1, m1) < 25.0 ? e : o.y, dot(m2, m2) < 25.0 ? e : o.z)); }
  float low = (H - min(h0, min(h1, h2))) / at.w + 1.5; p.y = p.y > 1.0 ? low : p.y; if (uPiece < 1e5) p.y = min(p.y, (uFilm.z / uScale + H) / at.w); vBake.x *= p.y > 1.0 ? 1.0 : 0.62 + 0.38 * smoothstep(-0.2, 0.0, -p.y);
  p.xz *= vec2(1.41421 * 0.70711 * st, 1.0 / st); vUv = (clamp(vUv, 0.004, 0.996) + vec2(mod(k, 2.0), floor(k * 0.5))) * 0.5;
  // (a few pixels wide, near the horizon, it is as dark as the ground round it: a pale dot would glitter)
  float px = 3427.0 * at.w * uScale / length(vec3(at.x * uScale, uPlane, at.z * uScale) - uSeat); vCol.rgb *= i < 0.5 ? mix(vec3(0.66, 0.5, 0.48), vec3(1.0), smoothstep(14.0, 90.0, px)) : mix(vec3(0.40, 0.30, 0.30), vec3(1.0), smoothstep(40.0, 150.0, px)); vKind.y *= smoothstep(50.0, 130.0, px);
  p.y -= H / at.w + 0.06; q = vec4(0.0, iQuat.y, 0.0, iQuat.w) / length(iQuat.yw);
  p.xz *= 1.0 - go; if (go > 0.98) p = vec3(0.0);
}`;
const LOB_PORT_BODY = `
uniform sampler2D uPort;
void d3Body(inout Surf s, vec3 L) { vec4 t = texture(uPort, vUv); if (vKind.x < 0.5) d3Cov *= d3Edge(t.a - 0.5); if (d3Cov <= 0.0) discard; s.alb *= mix(vec3(1.0), t.rgb * t.rgb, vKind.w); }`;

// a crowd whose coarsest level has the finer ones' program too (the kit gives it one more, to let a copy grow at its birth: here a
// lobule is uncovered by the cut and a group of vessels comes five pixels wide)
function lobOne(G) { for (const o of G.children) { o.material.defines.D3_GROWN = 1; o.material.needsUpdate = true; } return G; }

// a crowd at Z, without the copies at the end of each level's list that are not born yet (the kit's shader hides those, but their
// corners would still be worked out: 580,000 triangles of vessels at Z -2.6)
// (far: nothing further off the focus than this, model units: what lies under the liver's skin beyond the hole. The lists run from the nearest outwards)
function lobAt(G, Z, far = 1e9) {
  G.at(Z); G.tris = G.draws = 0;
  for (const o of G.children) { if (!o.visible) continue; const g = o.geometry, W = g.userData.win; let n = g.instanceCount; const P = g.attributes.iPos.array; while (n > 0 && (W[2 * n - 2] < Z || P[4 * n - 4] * P[4 * n - 4] + P[4 * n - 2] * P[4 * n - 2] > far * far)) n--; g.instanceCount = n; o.visible = n > 0; if (n) { G.draws++; G.tris += n * g.userData.tris; } }
}

// how wide copy i of a crowd is at Z 0, `size` metres across, such that its levels change when it is that wide from the seat or on the page, whichever is nearer: a far
// copy nears the horizon as it grows and may never be wide enough for the finer ones
function lobWide(name, unit, size) {
  // (its way off is |s c - eye|, s: units a metre: how far it has to be for p pixels gives s by a square root, the first time it is as near: one under the seat is nearest then and
  // further off later on)
  const c = FORMS.crowd(name), P = FORMS.stats(c.of).px, EYE = [[0, 1.54, 3.33], [-1.95, 2.47, .4]], at = (i, p) => {
    const x = c.pos[4 * i] * unit, z = c.pos[4 * i + 2] * unit; let u = 0;
    for (const [a, h, b] of EYE) { const d = size(i) * 1428 / p; const A = a * a + h * h + b * b, B = x * a + z * b, D = B * B - A * (x * x + z * z - d * d); if (D >= 0) u = Math.max(u, (B + Math.sqrt(D)) / A); }
    return 2 * u < 1e-5 ? 0 : p * Math.min(.1, 2 * u);
  };
  return (i, l) => at(i, P[l]) || 1e-9;
}

const lobTris = o => (o.geometry.drawRange.count === Infinity ? o.geometry.index.count : Math.min(o.geometry.index.count, o.geometry.drawRange.count)) / 3;

SETS.lobule = function (K) {
  const set = K.newSet('lobule'), Lkey = DIVE_LKEY.lobule, L = ZL(Lkey), U0 = 1e-4;   // (a model unit, m)
  const Rd = PL.body.Rd, dc = PL.body.Fo[2] - PL.body.C[2], sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const TO = -4.56, LAST = -4.36;
  const V2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), V3 = h => ({ value: new THREE.Vector3(...D3.lin(h)) }), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  // (a channel two pixels wide has the colour of itself and its banks together; it deepens as it widens: thin dark lines would shimmer)
  const WALLS = { value: new THREE.Vector3() }, WALLA = new THREE.Vector3(...D3.lin('#7e463e')), WALLB = new THREE.Vector3(...D3.lin('#8a5048')), WALLC = new THREE.Vector3(...D3.lin('#935246')), BLOOD = { value: new THREE.Vector3() }, THINB = new THREE.Vector3(...D3.lin('#ae4a48')), DEEPB = new THREE.Vector3(...D3.lin('#74141c')), NEARB = new THREE.Vector3(...D3.lin('#5c1016'));   // (NEARB: as dark as the gaps between the cells that stand as solids, where the two meet)
  const N = { uScale: { value: 1 }, uGone: { value: 1e4 }, uSides: { value: null }, uPlan: { value: null }, uSlope: { value: null }, uPort: { value: null }, uForm: V4(0, 0, 0, 1), uFormP: V4(0, 0, 0, 1), uWet: { value: 1 }, uBowl: V4(0, 0, 0, 0), uFilm: V4(9, 0, 1, 0), uHole: LOB_FILM.uHole, uThin: { value: new THREE.Vector3() }, uOpen: { value: new THREE.Vector3() }, uPull: { value: 0 }, uBox: { value: new THREE.Vector3() }, uPix: { value: 1 }, uMed: V4(0, 0, 0, 0), uTop: { value: new THREE.Vector3() }, uFront: { value: -1e6 },
    uLamp: LOB_GLEAM.uLamp, uComb: { value: null }, uRamp: { value: LOB_RAMP.make() }, uDeepOf: { value: 0 }, uRed: V2(1, 0), uWall: WALLS, uBlood: BLOOD };
  const RED3 = new THREE.Vector3(), RED4 = new THREE.Vector4(), BOWLS = { ar: [0, 0, 0, 0], xr: [.36, .36, .17, .34], page: [.30, .02, .10, .10] }, sp = v => .5 * (Math.sqrt(v * v + 1) + v) - .5;   // (sp: lobSp)
  const BARE = -3.86, DOWN = new THREE.Vector3(1, -1, 1), TUBES = [0, 1, 2, 3, 4].map(() => ({ value: new THREE.Matrix4() }));
  let field = null, groups = null, sky = null, cells = null;
  // the table, a picture of numbers, eight a row: a lobule's own row: its corners from its middle, units, how large the island at each is (0: none), how far round the outline it is up to there; LOB_N further on the sides after
  // them: the way to the middle of the lobule beyond (ours, mirrored in the side: so the plan is made, tissue-plan.mjs), how tall that one is (lobTall), and w: how tall this one is, how long its outline is, by turns;
  // from 2 * LOB_N on, a number a group of vessels (its iPos.y): how tall the three round it are
  function* sides() {
    const c = FORMS.crowd('lob.sides'), f = FORMS.crowd('lob.field'), v = FORMS.crowd('lob.groups'), d = new Float32Array(32 * LOB_ROWS);
    for (let i = 0; i < c.n; i++) { if (i % 256 === 255) yield; const a = 32 * c.pos[4 * i] + 4 * c.pos[4 * i + 1]; for (let j = 0; j < 2; j++) { d[a + 4 * j] = c.quat[4 * i + 2 * j] / 32767 * 14; d[a + 4 * j + 1] = c.quat[4 * i + 2 * j + 1] / 32767 * 14; d[a + 4 * j + 2] = 1.6 * c.tint[4 * i + j] / 255; } }
    for (let i = 0; i < f.n; i++) {
      if (i % 128 === 127) yield; const o = 32 * f.pos[4 * i + 1], own = lobTall(f.pos[4 * i], f.pos[4 * i + 2]); let l = 0;
      for (let k = 0; k < 8; k++) { const a = o + 4 * k, b = o + 4 * ((k + 1) & 7), s = a + 32 * LOB_N, x = d[b + 1] - d[a + 1], y = d[a] - d[b], g = 2 * (d[a] * x + d[a + 1] * y) / Math.max(x * x + y * y, 1e-6); d[a + 3] = l; l += Math.hypot(x, y); d[s] = g * x; d[s + 1] = g * y; d[s + 2] = lobTall(f.pos[4 * i] + g * x, f.pos[4 * i + 2] + g * y); d[s + 3] = own; }
      for (let k = 1; k < 8; k += 2) d[o + 32 * LOB_N + 4 * k + 3] = l;
    }
    for (let i = 0; i < v.n; i++) { const a = [v.quat[4 * i] / 32767 * 14, v.quat[4 * i + 2] / 32767 * 14]; v.pos[4 * i + 1] = i; for (let j = 0; j < 3; j++) { const b = j ? 2 * Math.PI * v.tint[4 * i + j - 1] / 255 : 0; d[64 * LOB_N + 4 * i + j] = lobTall(v.pos[4 * i] + a[0] * Math.cos(b) - a[1] * Math.sin(b), v.pos[4 * i + 2] + a[0] * Math.sin(b) + a[1] * Math.cos(b)); } }
    const t = new THREE.DataTexture(d, 8, LOB_ROWS, THREE.RGBAFormat, THREE.FloatType); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'lobule outlines'; t.needsUpdate = true; return t;
  }
  // (a picture of numbers, not of colours)
  const plain = (n, wrap = THREE.RepeatWrapping) => { const t = FORMS.tex(n); if ('colorSpace' in t) t.colorSpace = THREE.NoColorSpace; else t.encoding = THREE.LinearEncoding; t.wrapS = wrap; t.anisotropy = 4; t.needsUpdate = true; return t; };   // (4: a lobule is squashed to thin lines from afar)
  const here = Z => Z < LOB_FILM.OPENS && Z > (DIVE.xr && !DIVE.ar ? LAST : TO) && !(DIVE.ar && Z < BARE), over = Z => DIVE.xr && !DIVE.ar && Z < -2.18 && Z > -3.7;   // (over: the skin over you is there)
  return Object.assign(set, {
    L, Lkey, child: diveChild('lobule'), files: ['tissue', 'cells', 'organs'], far: null, labels: [], prime: [],
    *build(K2, F) {
      N.uSides.value = yield* sides(); yield; N.uPlan.value = plain('lob.plan'); N.uSlope.value = plain('lob.slope'); N.uPort.value = plain('lob.port'); { const a = FORMS.anchor('lob'); N.uBox.value.set(a.x, a.z, a.w); } FORMS.anchor('tubes').v.forEach((l, i) => TUBES[i].value.fromArray(l.flat())); yield;
      // (each copy's size is asked for many times over: worked out once, a few at a time)
      const wide = function* (name, size) { const q = lobWide(name, U0, size), c = FORMS.crowd(name), n = c.n, L = FORMS.levels(c.of), w = new Float64Array(n * L); for (let i = 0; i < n; i++) { if (i % 32 === 31) yield; for (let l = 0; l < L; l++) w[L * i + l] = q(i, l); } return (i, l) => w[L * i + l]; };
      const wf = yield* wide('lob.field', i => (i ? 1e-3 : 3e-3)); yield* FORMS.sort('lob.field', wf);
      field = lobOne(FORMS.swarm('lob.field', yield* diveMats('lob.field', l => { const m = D3.mat('dry', { geo: FORMS.geo('lob.tile', l), crowd: true, still: true, bare: true, cut: 'ride', move: LOB_MOVE, body: LOB_BODY, uniforms: Object.assign({}, N) }); set.mats.push(m); return LOB_THIN(LOB_EDGE.on1(m, true)); }), wf));
      set.group.add(field); field.traverse(o => { if (o.isMesh) set.prime.push(o.geometry); }); yield;
      const mk = l => { const m = LOB_EDGE.on1(LOB_PULLED(D3.mat('wet', { geo: FORMS.geo('lob.group', l), crowd: true, cut: 'ride', grain: false, soft: true, move: LOB_PORT, body: LOB_PORT_BODY, uniforms: Object.assign({ uScale: N.uScale, uGone: N.uGone, uMed: N.uMed, uTop: N.uTop, uForm: N.uFormP, uBowl: N.uBowl, uFilm: N.uFilm, uSides: N.uSides, uPort: N.uPort, uPull: N.uPull }, ...TUBES.map((u, i) => ({ ['uTube' + i]: u }))) }))); set.mats.push(m); return m; };
      const wg = yield* wide('lob.groups', i => 2.4e-4 * FORMS.crowd('lob.groups').pos[4 * i + 3]); yield* FORMS.sort('lob.groups', wg);
      groups = lobOne(FORMS.swarm('lob.groups', yield* diveMats('lob.groups', mk), wg)); set.group.add(groups); groups.traverse(o => { if (o.isMesh) { o.renderOrder += .04; set.prime.push(o.geometry); } }); yield;   // (.04: after the ground they come in over)
      { const g = FORMS.geo('lob.sky', 0), m = D3.mat('dry', { geo: g, cut: 'ride', side: THREE.BackSide, move: LOB_SKY, body: LOB_SKY_BODY, uniforms: { uScale: N.uScale, uGone: N.uGone, uMed: N.uMed, uTop: N.uTop, uHole: N.uHole, uComb: N.uComb, uThin: N.uThin, uOpen: N.uOpen } }); N.uComb.value = FORMS.tex('organs.comb');
        sky = new THREE.Mesh(g, m); sky.name = 'lob.sky'; sky.frustumCulled = false; sky.visible = false; sky.renderOrder = .06; set.mats.push(m); set.group.add(sky); set.prime.push(g); yield; }
      cells = yield* diveOf(D3_CELLS(set, K, F, N));
    },
    update(S, t) {
      const Z = S.dz, s = U0 * 2 / Math.pow(10, Z) * CELL_WIN.wide(Z), on = here(Z); field.visible = on; LOB_EDGE.at(Z); LOB_GLEAM.at(Z);   // (BARE: the piece in AR is solid cells all over by then; wide: near our cell all is drawn wider about the focus, the painted ground with the cells that stand on it)
      N.uScale.value = s;
      { const M = N.uMed.value, w = D3.u.uMed.value.w, k = w ? 0 : AROUND.dusk(Z), R = AROUND.RED; M.copy(D3.u.uMed.value).lerp(RED4.set(R[0], R[1], R[2], w), k); N.uTop.value.copy(D3.u.uTop.value).lerp(RED3.set(R[0], R[1], R[2]), k); }   // (what is far off goes over into the air the liver's far wall wears, sets/around.js)
      const H = Math.pow(10, Z) / 2 / 370 * 1e6;   // (um a pixel at the focus)
      { const b = N.uBowl.value.fromArray(DIVE.ar ? BOWLS.ar : DIVE.xr ? BOWLS.xr : BOWLS.page).multiplyScalar(sm(-1.9, -2.5, Z)), x = -3.4288 * s; N.uForm.value.set(b.x * sp(x) + b.y * sp(-x), sm(-2.0, -2.45, Z), .16 + .84 * sm(-1.65, -2.55, Z), DIVE.xr && !DIVE.ar ? 1 - sm(-4.2, LAST, Z) : 1); N.uWet.value = (1 - .45 * sm(-2.4, -3.0, Z)) * (1 - sm(-3.1, -3.65, Z)); { const q = N.uFormP.value.copy(N.uForm.value); if (!DIVE.ar) q.w = 1 - sm(-3.98, -4.16, Z); } }
      { const u = Math.pow(10, Z) / 2; LOB_FILM.at(Z); N.uFilm.value.set(Z < -3 ? 1e3 : (Rd - dc - 3e-4) / u - .4 - .04, Z < -3 ? 0 : .54 * u / Rd, 1.1 - .75 * sm(-3.2, -3.8, Z), DIVE.xr && !DIVE.ar ? 1 : 0); }
      sky.visible = over(Z); { const a = 1 - sm(-2.35, -3.5, Z), b = sm(-2.3, -2.75, Z) * a; N.uThin.value.set(.92, .13, .032).multiplyScalar(a); N.uOpen.value.set(1.5, .60, .20).multiplyScalar(b).add(RED3.copy(N.uTop.value).multiplyScalar(1 - b)); }
      BLOOD.value.copy(THINB).lerp(DEEPB, sm(-2.5, -3.15, Z)).lerp(NEARB, sm(-3.0, -3.5, Z));
      N.uDeepOf.value = LOB_RAMP.at(Z);
      WALLS.value.copy(WALLA).lerp(WALLB, sm(-2.0, -2.8, Z)).lerp(WALLC, sm(-2.95, -3.4, Z) * (DIVE.xr ? 1.5 : 1)); N.uPix.value = H / 3.86 / CELL_WIN.wide(Z); N.uPull.value = Math.min(.05, .006 + .05 * s);   // (red-brown as the organ is, rosier from near, and the solid cells' own tone where those stand)
      N.uRed.value.set(.24 - .24 * sm(-3.05, -3.4, Z), 52360 * 2.5e-5 * t % 6.2831853);
      groups.visible = on && Z < -1.95; const H4 = LOB_FILM.uHole.value, far = Z < -2.2 ? 1e9 : (Math.hypot(H4.x, H4.y) + 1.35 * H4.z + .3) / s + 9; if (on) { lobAt(field, Z, far); if (Z < -2.95) for (let l = 0; l < 2; l++) D3.melting(field.children[l].material, true);   // (it lies over the solid cells and lets them through)
        if (groups.visible) { for (const o of groups.children) o.material.transparent = !!o.material.userData.d3.melts; lobAt(groups, Z, far); for (const o of groups.children) o.material.transparent = true; } }   // (the islands' soft edges after the ground too, which blends while its levels change: or in AR your room shows in them)
      cells.update(S, t);
    },
    load(Z) {
      const dry = (name, share, over, m) => ({ family: 'dry', name, share, over, ops: D3.ops(m).f }), l = cells ? cells.load(Z) : []; if (!field) return l;
      if (here(Z)) l.push(dry('lob.field', .8 * sm(LOB_FILM.OPENS, -1.95, Z) * (cells ? 1 - cells.share(Z) : 1), 1.15, field.children[0].material)); if (over(Z)) l.push(dry('lob.sky', .3, 1, sky.material)); return l;
    },
    counts(Z) {
      const c = cells ? cells.counts(Z) : { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!field) return c;
      const on = here(Z), w = D3.px([0, .4, 0], 2e-3 / Math.pow(10, Z));
      if (on && Z < -2.95) c.glass++;   // (the painted ground over the solid cells)
      if (on) { for (const g of [field, groups]) if (g.visible) { c.draws += g.draws; c.tris += g.tris; } if (sky.visible) { c.draws++; c.tris += lobTris(sky); } }
      const say = (name, w, on) => { const st = FORMS.stats(name), l = st.px.findIndex(q => w >= q); c.models.push({ name, px: w, level: on ? (l < 0 ? st.px.length - 1 : l) : -1, levels: st.px.map((q, i) => ({ px: q, tris: st.tris[i] })), here: on }); };
      say('lob.tile', w, on); if (groups) say('lob.group', D3.px([0, .4, 0], 2.4e-4 * 2 / Math.pow(10, Z)), on && groups.visible); return c;
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const q = Math.pow(10, L - Z), F = dqRot(DIVE.Q.lobule, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * q, q, view); },
  });
};
