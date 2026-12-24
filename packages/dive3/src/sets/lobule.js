// All the way in 3, lobule (S6): the liver as the cutting plane opens it. A carved, wet landscape of lobules, each about a
// millimetre across: channels full of blood run from the vessels at its corners in to a vein in its middle. The models are
// data/tissue.bin (src/models/tissue.mjs), in tenths of a millimetre from the focus; the cells beside the focus are cells.js.
//   lob.field   2,900 copies of one unrolled lobule: each corner of a copy asks the table uSides for its own lobule's outline, so
//               neighbours share their borders to the digit and no two are alike. Channels, cells, the light on its low cushion and the well in its middle
//               are worked out for each pixel, so they are the same at every level: from two pictures (lob.slope says how the ground tilts and how far the
//               next channel's edge is, lob.plan what lies there) and from where the pixel lies from the vein's middle
// Its scale: everything rides in the plane, laid by uScale; the relief is a share of the view at first and the true one at the end.
const LOB_UM = .01, LOB_V0 = .12, LOB_VEIN = .65, LOB_ROWS = 3000;
// iPos: the middle's x, the lobule's number (its row in uSides), z; iQuat: turn and flip of its pattern, how deep it sits, its vein's
// size; iTint: tone, how wide it is in the mean (of 1.28 mm); a: which pattern it wears, in fifths (1: our own lobule's, laid out flat; 2 and 3: two others, round). uForm:
// how far the border falls, how unequal the tops are (units), how much its light says of that (a slope), how deep a channel is (um); uCalm: the relief goes
// near the focus, inside x to y units
const LOB_MOVE = LOB_EDGE.glsl + LOB_RIM + LOB_RISE + 'uniform vec3 uWall;' + LOB_TONE + `
uniform highp sampler2D uSides; uniform highp vec4 uForm; uniform highp vec3 uBox; uniform highp vec2 uCalm; uniform vec3 uPale, uKey, uBodySky, uBodyRim, uBodyA, uBodyB, uKeyC, uFillA, uFillB, uWrapA, uWrapB; uniform vec2 uWrap; uniform vec4 uStrip; uniform sampler2D uSkin; uniform highp vec3 uSeat;
varying highp vec4 vUvs; varying vec4 vWay, vLob, vHalf; float lobSeen = 1.0, lobSpot = 1.0;
uniform highp vec2 uRing, uRed;
vec3 lobSide(float a, float row) {
  float k = floor(a), y = (row + 0.5) / ${LOB_ROWS.toFixed(1)}; vec4 p = texture(uSides, vec2((k + 0.5) * 0.125, y)), q = texture(uSides, vec2((k + 1.5) * 0.125, y));
  a -= k; vec2 d = q.xy - p.xy; float l = length(d); return vec3(mix(p.xy, q.xy, a), a < 0.5 ? a * l / max(p.z, 0.35) : (1.0 - a) * l / max(q.z, 0.35));   // (z: how far along the border from the nearer island, in its size)
}
// (the skin over a place as liver.js draws it, light and all: that is wet and lies in the body's own light (BODY_FAR), this ground is dry, so its gloss is worked out here, a corner at a time;
// f: how much of its colour there is, g: how much of its gloss, which stays on top while the colour clears)
vec3 lobSkin(vec2 c, vec3 n, vec3 V, float f, float g, vec3 under) {
  vec3 t = texture(uSkin, c * ${(1 / 600).toFixed(7)} + 0.5).rgb, H = normalize(V + uKey), R = n * (2.0 * max(dot(n, V), 0.0)) - V; float nl = dot(n, uKey), nh = dot(n, H), z = nh * nh * -0.852 + 1.0, e = 1.0 - max(dot(n, V), 0.0); e *= e; e *= e;
  vec3 spec = (uKeyC * (min(0.0161 / (z * z), 4.0) * max(nl, 0.0) * uCapsule.y) + uBodySky * ((0.04 + 0.5 * e) * (1.0 + 6.6 * clamp(1.0 - abs(dot(R, uStrip.xyz) - uStrip.w) / 0.35, 0.0, 1.0) * clamp(R.y * 1.4, 0.0, 1.0)))) * 0.15 + uBodyRim * e;
  return under * (1.0 - f) + 2.0 * (t * t * (uCapsule.x * lobSpot) * vec3(1.0, uCapsule.z, 1.0) * (uKeyC * clamp(nl * uWrapA + uWrapB, 0.0, 1.0) * uCapsule.y + uBodyA + uBodyB * n.y) * f + spec * g) / (uKeyC * clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0) + uFillA + uFillB * n.y);
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float a = p.x, v = p.z, kind = floor(iTint.a * 5.0 + 0.5); vec3 e = lobSide(a, at.y);
  // (a border bends at its middle, the same way for both its sides; not our own lobule's, nor where the coarser copies begin, which have no corner there)
  { float m = fract(a), k = 1.0 - abs(2.0 * m - 1.0); vec2 o = at.xz + lobSide(floor(a) + 0.5, at.y).xy, b = o * uScale; k *= smoothstep(8.0, 10.5, length(o + vec2(3.4, 0.0))) * smoothstep(780.0, 1040.0, 14280.0 * uScale / length(vec3(b.x, uPlane, b.y) - uSeat)); k *= texture(uSides, vec2((floor(a) + 0.5) * 0.125, (at.y + 0.5) / ${LOB_ROWS.toFixed(1)})).w; e.xy += k * 0.42 * vec2(sin(o.y * 0.9 + 2.0 * sin(o.x * 0.7)), sin(o.x * 1.1 + 1.7 * sin(o.y * 0.6))); }
  // (from the vein's wall to the border: round about the vein, the outline's corners only further out: warp in tissue-plan.mjs)
  float R = length(e.xy), w = ${LOB_VEIN.toFixed(2)} * 2.0 * iQuat.w * max(0.04, lobShut(at.xz)), Rm = 12.8 * iTint.g; vec2 u = e.xy / R;
  float t = max(v - ${LOB_V0}, 0.0) * ${(1 / (1 - LOB_V0)).toFixed(5)}, Rc = min(Rm, 1.7 * R), r = v < ${LOB_V0} ? w * v * ${(1 / LOB_V0).toFixed(4)} : w + (mix(Rc, R, t * t * (3.0 - 2.0 * t)) - w) * t;
  vec2 c = at.xz + u * (r + (v > 0.995 ? (0.0006 * length(vec3(at.x * uScale, uPlane, at.z * uScale) - uSeat) + 0.10 * uCap.y * smoothstep(-0.3, 0.0, length(at.xz + e.xy) * uScale - uRing.x)) / uScale : 0.0));   // (most of a pixel over its border: two that touch may be cut up differently, and what is under them would glint through; more where they go down along the dome, all in the same skin)
  float calm = smoothstep(uCalm.x, uCalm.y, length(c) * uScale);
  c *= min(1.0, (uRing.x + 0.6) / (length(c) * uScale + 1e-6)); float past = max(0.0, length(c) * uScale - uRing.x), skin = lobRim(c), own = 1.0 - skin; calm *= own;   // (past: how far under the skin round the cut, whose dome it follows down, a little further off where copies are just coming in, or they would blend over it)
  float g = smoothstep(0.45, 1.0, t); p = vec3(c.x - at.x, (0.35 + (past * uCap.w * (1.08 * uRing.x + 0.55 * past) + 0.04 * smoothstep(0.10, 0.22, past)) / uScale) * skin + calm * (uForm.x * g + uForm.y * iQuat.z * (1.0 - g)), c.y - at.z);
  n = normalize(vec3(0.0, 1.0, 0.0) + vec3(c.x, 0.0, c.y) * (uScale * uCap.w * skin));
  vec3 W = uSeat - lobBent(vec3(c.x * uScale, uPlane, c.y * uScale)), S = lobFlat(W); float far = length(S); vec2 look = -uForm.w * S.xz / max(S.y, 0.4 * far);
  float isle = texture(uSides, vec2((floor(a + 0.5) + 0.5) * 0.125, (at.y + 0.5) / ${LOB_ROWS.toFixed(1)})).z;   // (0: none there; what is added then ends half way along the side, where its neighbour may have one)
  vHalf.xyz = normalize(W / far + uKey + 0.12 * vec3(sin(uRed.y + 1.9 * c.y * uScale), 0.0, sin(uRed.y + 2.3 * c.x * uScale + 1.0))) * (0.9 * own);   // (the gleam drifts a little, as on something wet that breathes; what it is scaled by is its strength, to the eighth)
  // (vHalf.w: under a half nothing is drawn: under an island with its vessels, though under a far one the ground stays whole, for its edge is a share of a pixel, and one would see through it; and where the solid cells have quite come through)
  vHalf.w = vKind.x > 0.5 ? 9.0 : length(vec2(e.z, (R - r) * 1.25 / max(0.35, isle))) + (isle < 0.01 ? 6.0 * abs(2.0 * fract(a) - 1.0) : 1.0 - smoothstep(16.0, 36.0, 3427.0 * isle * uScale / far)) + smoothstep(0.05, 0.35, length(c) * uScale - uBend.x);   // (and whole again where the islands go, on the piece's round edge)
  // (vWay: from the world to the picture and back, a turn and a flip)
  if (kind < 1.5) { vWay = vec4(1.0, 0.0, 0.0, 1.0); vUvs.xy = (c * 100.0 - uBox.xy) / uBox.z; vUvs.zw = look / uBox.z; }
  else {
    float o = 6.2831853 * iQuat.x; vWay = vec4(cos(o), -sin(o) * iQuat.y, sin(o), cos(o) * iQuat.y);
    vUvs.xy = vec2(0.25 + 0.5 * (kind - 2.0), 1.25) + (vWay.xz * u.x + vWay.yw * u.y) * ((r < w ? 65.0 * r / w : 65.0 + 455.0 * t) * ${(246 / 520 / 1024).toFixed(8)}); vUvs.zw = (vWay.xz * look.x + vWay.yw * look.y) * (4.55 / (Rc - w) * ${(246 / 520 / 1024).toFixed(8)});
  }
  vUvs.yw *= ${(1024 / 1536).toFixed(6)};
  // (vLob: how many pixels 32 um are, seen along the ground fewer, so that a channel's edge is softer there; its edge's middle; how much of the channels is seen
  // at all: thinner than about two pixels they go over into the colour of all of them together, .w; vKind.x, .z: as much of the cells' tints, and what stands for the rest)
  vLob.x = lobPx(S, far); float K = own * smoothstep(1.2, 10.0, vLob.x); vLob.y = 0.5 + 0.25 * vLob.x; vLob.z = K; vLob.w = 0.33 * own * smoothstep(1.02, 0.62, t) * (1.0 - K); vWay *= 1.15 * K; vKind.x = (0.12 + 0.88 * own) * (0.35 + 0.65 * K); vKind.z = 0.5 - 0.5 * vKind.x;
  // (a low cushion with a dip about its vein, and a rolled lip round that: here only as a tilt of the light)
  float rim = smoothstep(0.45, 1.0, t), even = lobEven(c), z = r / w, x = clamp(t * 2.2 - 1.2, 0.0, 1.0), y = clamp(1.28 - 0.28 * z, 0.0, 1.0), lip = clamp(3.0 - 2.0 * z, 0.0, 1.0) * smoothstep(0.6, 1.0, z) * own * smoothstep(3.0, 14.0, vLob.x * w * 3.1); vec3 tone = lobTone(c, t, iTint.r, rim, even), n0 = n;
  n.xz += u * (own * uForm.z * mix(0.7 + 0.3 * iTint.r, 0.62 + 0.5 * even, rim) * (6.75 * x * x * (1.0 - x) - 0.8 * y * y) - 0.75 * lip); n = normalize(n); tone = mix(tone, uPale, 0.7 * lip);
  // (through the skin each lobule is a faint speckle, a little lighter or darker, its middle darker; none along the cut's edge)
  lobSpot = 1.0 + (0.36 * (mix(iTint.r, even, rim) - 0.5) - 0.10 * (1.0 - rim) + 0.05 * rim) * (1.0 - smoothstep(0.1, 0.9, length(c) * uScale / uCap.x));
  vCol.rgb = tone; { float f = max(skin, uCap.y * uGloss); if (f > 0.0) vCol.rgb = lobSkin(c, n0, S / far, skin, f, tone); }
  float bend = length(c) * uScale - uBend.x;
  lobSeen = 1.0 - smoothstep(0.86, 0.76, uSolid) * smoothstep(0.4, 0.8, bend);   // (in AR what hangs down past the piece's round edge goes first, before the solid cells there stand free of it)
  if (kind < 1.5) { lobSeen *= 1.0 - lobRise(c * 100.0, vLob.x) * smoothstep(1.0, 0.86, t); vHalf.w = min(vHalf.w, 0.35 + 9.0 * lobSeen); }
  p.y += 0.34 / uScale * smoothstep(-0.7, 0.1, bend) * (kind < 1.5 ? smoothstep(1.0, 0.6, lobSeen) : smoothstep(0.93, 0.81, uSolid));   // (on that edge it draws in under the solid cells as it clears, its neighbours' with it: left where it was, it stood off them as a pale rim)
  vCol.a = 1.0; vBake.x = 1.0 - 0.22 * g * smoothstep(0.0, 0.5, uForm.x * calm); at.y = 0.0; q = vec4(0.0, 0.0, 0.0, 1.0);
}`;
// (lobSeen: how much of the ground there is over the solid cells: the share a level's change would give it, which the kit knows)
const LOB_THIN = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  vMelt = min(vMelt, lobSeen);\n}\n'); return m; };
// uChan.w: how light the blood is along a bank at the least. uRed: how far the
// pattern in the blood of the true channels shows; its way, and the drift of the gleam. The channels are painted deep: where one looks into them the picture is moved along the way one looks, so that the
// near bank hides a part of the blood and the far one shows its wall. Light: the kit's dry one, which leaves room for the pictures, with one
// lobe of the key as sheen (the wet family would cost 70 more a pixel).
const LOB_BODY = `
uniform sampler2D uPlan, uSlope; uniform highp vec4 uChan; uniform vec3 uBlood;
varying highp vec4 vUvs; varying vec4 vWay, vLob, vHalf;
void d3Body(inout Surf s, vec3 L) {
  if (vHalf.w < 0.5) discard;
  vec4 g = texture(uSlope, vUvs.xy); float c = clamp(vLob.y - g.a * vLob.x, 0.0, 1.0); vec4 t = texture(uPlan, vUvs.xy + vUvs.zw * c);
  s.N.xz += vWay.xy * (g.r - 0.5) + vWay.zw * (g.g - 0.5);
  s.alb = (t.rgr * vKind.x + vKind.z) * mix(s.alb, uBlood * clamp(vLob.y - t.a * vLob.x, uChan.w, 0.88), c * vLob.z + vLob.w);
  float h = dot(s.N, vHalf.xyz); h *= h; h *= h; h *= h; s.glow = s.alb * h;
}`;
// the wells of the central veins (lob.wells): a round lid each over its lobule's middle, and in it, for each pixel and each eye's own look, where that meets a round wall straight down (one square root; all in
// the vein's radii). The wall is lit by the key along its rim and darkens with the depth into red, the sooner the flatter you look in (lit all the way across, the side towards the key read as a ball); the channels that end on it pierce it: they are what the picture shows at the rim over that place.
// Under the liver's skin a well is closed, and it opens as that clears
const LOB_WELL = LOB_EDGE.glsl + LOB_RIM + `
uniform highp vec3 uBox, uSeat; uniform highp vec4 uForm; uniform highp vec2 uCalm, uRing; uniform highp float uPix, uPull;
varying highp vec4 vUvs; varying vec4 vWay, vLob; varying highp vec2 vMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float kind = floor(iTint.a * 5.0 + 0.5), w = ${LOB_VEIN.toFixed(2)} * 2.0 * iQuat.w * max(0.001, lobShut(at.xz)), skin = lobRim(at.xz), K, o = 6.2831853 * iQuat.x; vMid = p.xz; vec2 c = at.xz + p.xz * (w * (1.0 - skin));
  vec3 S = lobFlat(uSeat - lobBent(vec3(at.x * uScale, uPlane, at.z * uScale))); float far = length(S), z;
  p = vec3(c.x - at.x, 0.35 * skin + smoothstep(uCalm.x, uCalm.y, length(c) * uScale) * (1.0 - skin) * uForm.y * iQuat.z, c.y - at.z); n = vec3(0.0, 1.0, 0.0); at.y = 0.0; q = vec4(0.0, 0.0, 0.0, 1.0);
  if (kind < 1.5) { vUvs.xy = (at.xz * 100.0 - uBox.xy) / uBox.z; vWay = vec4(1.0, 0.0, 0.0, 1.0) * (w * 100.0 / uBox.z); }
  else { vUvs.xy = vec2(0.25 + 0.5 * (kind - 2.0), 1.25); vWay = vec4(cos(o), -sin(o) * iQuat.y, sin(o), cos(o) * iQuat.y) * ${(65 * 246 / 520 / 1024).toFixed(8)}; }
  vUvs.y *= ${(1024 / 1536).toFixed(6)}; vWay.zw *= ${(1024 / 1536).toFixed(6)};
  vLob.x = 9.0 * clamp(1.2 * S.y / far, 0.28, 1.0) / max(far * uPix, 0.17); vLob.y = 0.5 + 0.25 * vLob.x; z = vLob.x * w * 3.1; vLob.z = 0.72 * smoothstep(1.2, 10.0, vLob.x); vLob.w = 1.0 - smoothstep(1.5, 7.0, z);   // (z: how many pixels its radius is: a few, and it is no deep hole but a soft dark spot)
  vCol = vec4(1.0); vBake = vec4(1.0); vKind.y = 0.0;
}`, LOB_WELL_BODY = `
uniform sampler2D uPlan; uniform vec3 uDeep, uPale;
varying highp vec4 vUvs; varying vec4 vWay, vLob; varying highp vec2 vMid;
void d3Body(inout Surf s, vec3 L) {
  highp vec2 e = vV.xz / vV.y; highp float a = dot(e, e) + 1e-3, b = dot(vMid, e), h = (b + sqrt(max(b * b + a * (1.0 - dot(vMid, vMid)), 0.0))) / a; vec2 q = vMid - e * h;
  float d = texture(uPlan, vUvs.xy + vec2(dot(vWay.xy, q), dot(vWay.zw, q))).a, k = mix(1.0 / (1.0 + h * (2.2 + 2.0 * a)), 0.3, vLob.w), m = clamp(vLob.y - d * vLob.x, 0.0, 1.0) * vLob.z * k;
  s.alb = (uDeep + uPale * k) * (1.0 - m); s.N = vec3(-q.x, 0.35, -q.y); s.ao = k; s.sun = k;
}`;
// (what is given a pull stands a hair nearer to each eye along its own line of sight, uPull: the ground does not cover it, and it lies in the same place for both)
const LOB_FLATV = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  vV = lobFlat(vV);\n}\n'); return m; };   // (a well is worked out in its own upright, wherever it leans)
const LOB_PULLED = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  gl_Position.z += projectionMatrix[3][2] * uPull;\n}\n'); return m; };

// an island of vessels: drawn out one way or the other (iTint.g), its colours a picture, its hollows (uPort's alpha) left out; in
// them a tube each (vKind.x: which), laid where uTube0 to 4 say for the set of vessels it has (iTint.b, in fifths): [x, z, radius, wall]
const LOB_PORT = LOB_EDGE.glsl + `
uniform highp vec4 uForm; uniform highp vec2 uCalm; uniform highp float uPull; varying highp float vEnd; uniform highp mat4 uTube0, uTube1, uTube2, uTube3, uTube4;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = floor(iTint.b * 5.0 - 0.5), i = vKind.x; int v = int(k); vCol.rgb = aCol.rgb * aCol.rgb * iTint.r;
  if (i > 0.5 && i < 5.5) {
    vec4 T = i < 1.5 ? uTube0[v] : i < 2.5 ? uTube1[v] : i < 3.5 ? uTube2[v] : i < 4.5 ? uTube3[v] : uTube4[v];
    vec2 a = normalize(p.xz + 1e-5); float c = T.x * 9.0, o = T.z * 3.0 * (1.0 + (T.z > 0.2 ? 0.1 : 0.05) * ((2.0 * a.x * a.x - 1.0) * cos(c) - 2.0 * a.x * a.y * sin(c)));
    p = vec3(T.xy + p.xz * o, p.y * max(o, 0.35)).xzy; p.y += 0.032;
  }
  p.xz *= vec2(1.41421 * iTint.g, 0.70711 / iTint.g); vUv = (vUv + vec2(mod(k, 2.0), floor(k * 0.5))) * 0.5;
  // (a few pixels wide, near the horizon, it is as dark as the ground round it: a pale dot would glitter)
  float px = 3427.0 * at.w * uScale / length(vec3(at.x * uScale, uPlane, at.z * uScale) - uSeat); if (i > 0.5) p.y *= smoothstep(16.0, 36.0, px); vCol.rgb *= mix(vec3(0.74, 0.52, 0.50), vec3(1.0), smoothstep(14.0, 90.0, px)); vKind.y *= smoothstep(10.0, 40.0, px); if (i > 0.5) vCol.rgb = mix(vec3(0.26, 0.09, 0.09), vCol.rgb, smoothstep(12.0, 90.0, px));
  p.y += uForm.x * smoothstep(uCalm.x, uCalm.y, length(at.xz) * uScale) * 0.9 / at.w;
  vEnd = length(at.xz + p.xz * at.w) * uScale - uBend.x;   // (how far past the start of the piece's round edge: there it goes, as it has too few corners to roll over with the ground)
}`;
const LOB_PORT_BODY = `
uniform sampler2D uPort; varying highp float vEnd;
void d3Body(inout Surf s, vec3 L) { vec4 t = texture(uPort, vUv); d3Cov *= smoothstep(0.62, 0.22, vEnd); if (d3Cov <= 0.0) discard; if (vKind.x < 0.5) { d3Cov *= d3Edge(t.a - 0.5); if (d3Cov <= 0.0) discard; s.alb *= t.rgb * t.rgb; } }`;

// what is over you: no picture of anything, only light that comes down through tissue, warmest where the key stands, and in it soft lighter and darker places. They lie on a
// ceiling and grow about the point over the focus just as fast as the ground does, so you fall away from them as from everything else: two sizes at a time, each a fourfold growth long,
// one comes in while the other goes (uFall: how far along each is, and which it is). Hung at the end of all depth. uVault.x: how much of it there is; at 0, and along the horizon, it is the air's own colour;
// uVault.y: how plain the soft places are. They are smooth when the first wall of sets/around.js comes in, Z -4.32, which starts in this very light (LOB_GLOW, about the plane over the focus) and takes its place; till then it has sunk to AROUND.DUSK, so that
// the wall's things come out of it lit, not as dark shapes before a light. No haze lies over it (vHz). It is the backdrop while it is there, so that one is not drawn: its lowest ring hangs 36 degrees under the horizon, behind the ground's far end Not in AR: there your room is over you
const LOB_GLOW = `
vec3 lobGlow(vec3 D) { float k = max(dot(D, normalize(uKey)), 0.0); k *= k; return (vec3(0.088, 0.022, 0.021) + vec3(0.29, 0.092, 0.064) * k * k) * smoothstep(0.0, 0.55, D.y); }
`;
const LOB_VAULT = `
uniform highp vec2 uVault; uniform vec3 uKey; uniform highp vec4 uFall;${LOB_GLOW}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec3 D = normalize(p); float a = asin(clamp(D.y, 0.0, 1.0)); a = a < 0.0785 ? 8.0 * a - 0.628 : (a - 0.0785) * 1.0526; D = vec3(D.x, 0.0, D.z) * (cos(a) / max(length(D.xz), 1e-5)) + vec3(0.0, sin(a), 0.0);   // (its second ring is the horizon)
  highp vec2 P = D.xz * (2.2 / (max(D.y, 0.0) + 0.16)) + vec2(0.0, 3.3); vUv = P * (0.16 * exp2(-2.0 * uFall.x)) + uFall.z * vec2(0.37, 0.71); vKind = vec4(P * (0.16 * exp2(-2.0 * uFall.y)) + uFall.w * vec2(0.37, 0.71) + 0.5, sin(3.14159 * uFall.x), 0.0); vKind.z *= vKind.z;
  vCol.rgb = lobGlow(D) * uVault.x;
  p = vec3(D.x, 0.0, D.z) * (12.0 / uScale); p.y = -D.y * 12.0 / uScale;
}`, LOB_VAULT_BODY = `
uniform sampler2D uOver; uniform highp vec2 uVault;
void d3Body(inout Surf s, vec3 L) { float t = mix(texture(uOver, vKind.xy).r, texture(uOver, vUv).r, vKind.z); s.alb = vec3(0.0); s.glow = vFar.rgb + vCol.rgb * (1.0 + 1.3 * uVault.y * (t - 0.5)); }`;

// a crowd whose coarsest level has the finer ones' program too (the kit gives it one more, to let a copy grow at its birth: here a
// lobule is uncovered by the cut and a group of vessels comes five pixels wide)
function lobOne(G) { for (const o of G.children) { o.material.defines.D3_GROWN = 1; o.material.needsUpdate = true; } return G; }

// a crowd at Z, without the copies at the end of each level's list that are not born yet (the kit's shader hides those, but their
// corners would still be worked out: 580,000 triangles of vessels at Z -2.6)
function lobAt(G, Z) {
  G.at(Z); G.tris = G.draws = 0;
  for (const o of G.children) { if (!o.visible) continue; const g = o.geometry, W = g.userData.win; let n = g.instanceCount; while (n > 0 && W[2 * n - 2] < Z) n--; g.instanceCount = n; o.visible = n > 0; if (n) { G.draws++; G.tris += n * g.userData.tris; } }
}

// how wide copy i of a crowd is at Z 0, `size` metres across, such that its levels change when it is that wide from the seat or on the page, whichever is nearer: a far
// copy nears the horizon as it grows and may never be wide enough for the finer ones
function lobWide(name, unit, size) {
  // (its way off is |s c - eye|, s: units a metre: how far it has to be for p pixels gives s by a square root, the first time it is as near: one under the seat is nearest then and
  // further off later on)
  const c = FORMS.crowd(name), P = FORMS.stats(c.of).px, EYE = [[0, 1.54, 3.33], [-1.95, 2.47, .4]], at = (i, p) => {
    const x = c.pos[4 * i] * unit, z = c.pos[4 * i + 2] * unit, d = size(i) * 1428 / p; let u = 0;
    for (const [a, h, b] of EYE) { const A = a * a + h * h + b * b, B = x * a + z * b, D = B * B - A * (x * x + z * z - d * d); if (D >= 0) u = Math.max(u, (B + Math.sqrt(D)) / A); }
    return 2 * u < 1e-5 ? 0 : p * Math.min(.1, 2 * u);
  };
  return (i, l) => at(i, P[l]) || 1e-9;
}

const lobTris = o => (o.geometry.drawRange.count === Infinity ? o.geometry.index.count : Math.min(o.geometry.index.count, o.geometry.drawRange.count)) / 3;

SETS.lobule = function (K) {
  const set = K.newSet('lobule'), Lkey = DIVE_LKEY.lobule, L = ZL(Lkey), U0 = 1e-4;   // (a model unit, m)
  const Rd = PL.body.Rd, dc = PL.body.Fo[2] - PL.body.C[2], sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // the radius (m) of the cut the plane makes in the liver's dome at Z: 0 until it reaches the dome's top
  const cutR = Z => { const h = dc + .4 * Math.pow(10, Z) / 2; return h < Rd ? Math.sqrt(Rd * Rd - h * h) : 0; }, FROM = Math.log10(2 * (Rd - dc) / .4), TO = -4.56;
  const V2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), V3 = h => ({ value: new THREE.Vector3(...D3.lin(h)) }), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  // (a channel two pixels wide has the colour of itself and its banks together; it deepens as it widens: thin dark lines would shimmer)
  const WALLS = { value: new THREE.Vector3() }, WALLA = new THREE.Vector3(...D3.lin('#9d4f4a')), WALLB = new THREE.Vector3(...D3.lin('#b06262')), WALLC = new THREE.Vector3(...D3.lin('#9b5452')), BLOOD = { value: new THREE.Vector3() }, THINB = new THREE.Vector3(...D3.lin('#ae4a48')), DEEPB = new THREE.Vector3(...D3.lin('#7c1420')), NEARB = new THREE.Vector3(...D3.lin('#b42a33'));   // (NEARB: as light as the beds between the cells that stand as solids, where the two meet)
  const N = { uScale: { value: 1 }, uField: { value: 1e6 }, uGone: { value: 1e4 }, uSides: { value: null }, uPlan: { value: null }, uSlope: { value: null }, uPort: { value: null }, uForm: V4(0, 0, 0, 0), uCalm: V2(0, 1e-3), uRing: V2(-1, 1), uCap: V4(1, 0, 0, 0), uCapsule: { value: new THREE.Vector3() }, uSkin: { value: null }, uPull: { value: 0 }, uVault: V2(0, 0), uFall: V4(0, 0, 0, 0), uGloss: { value: 0 }, uSink: { value: 0 }, uChan: V4(0, 0, 0, .3), uBox: { value: new THREE.Vector3() }, uPix: { value: 1 }, uMed: V4(0, 0, 0, 0), uTop: { value: new THREE.Vector3() }, uFront: { value: -1e6 }, uSolid: { value: 1 }, uRed: V2(1, 0), uWall: WALLS, uBlood: BLOOD, uDeep: V3('#74151f'), uPale: V3('#cf8e82') };
  { const m = { uniforms: { uFillA: 1, uFillB: 1, uSky: 1, uRim: 1 } }; BODY_FAR.own([m]); Object.assign(N, { uBodyA: m.uniforms.uFillA, uBodyB: m.uniforms.uFillB, uBodySky: m.uniforms.uSky, uBodyRim: m.uniforms.uRim }); }
  const RED3 = new THREE.Vector3(), RED4 = new THREE.Vector4();
  const TUBES = [0, 1, 2, 3, 4].map(() => ({ value: new THREE.Matrix4() }));
  let field = null, wells = null, groups = null, floor = null, cells = null, vault = null;
  function* sides() {   // the outlines as a picture of numbers: a row a lobule, its eight points (and the first again) from its middle, units, how large the island at it is (0: none), whether the side after it may bend
    const c = FORMS.crowd('lob.sides'), d = new Float32Array(4 * 9 * LOB_ROWS);
    for (let i = 0; i < c.n; i++) { if (i % 256 === 255) yield; const row = c.pos[4 * i], k = c.pos[4 * i + 1]; for (let j = 0; j < 2; j++) for (const o of k + j ? [k + j] : [0, 8]) { const at = 4 * (9 * row + o); d[at] = c.quat[4 * i + 2 * j] / 32767 * 14; d[at + 1] = c.quat[4 * i + 2 * j + 1] / 32767 * 14; d[at + 2] = 1.6 * c.tint[4 * i + j] / 255; } }
    // (w: 1 where the lobule beyond has the very same side, so that both may bend it: not beside a bed, nor where one has a corner more)
    { const f = FORMS.crowd('lob.field'), M = new Map(), on = (i, k) => { const r = f.pos[4 * i + 1], a = 4 * (9 * r + k), x = 2 * f.pos[4 * i] + d[a] + d[a + 4], z = 2 * f.pos[4 * i + 2] + d[a + 1] + d[a + 5]; return [a, Math.round(x * 10), Math.round(z * 10), Math.hypot(d[a + 4] - d[a], d[a + 5] - d[a + 1])]; };
      for (let i = 0; i < f.n; i++) for (let k = 0; k < 8; k++) { if (!k && i % 32 === 31) yield; const [a, x, z, l] = on(i, k); let o = null; for (let p = -1; p < 2 && !o; p++) for (let q = -1; q < 2 && !o; q++) { o = M.get((x + p) * 1e5 + z + q); if (o && Math.abs(o[1] - l) > .05) o = null; } if (o) d[a + 3] = d[o[0] + 3] = 1; else M.set(x * 1e5 + z, [a, l]); } }
    const e = new Float32Array(4 * 8 * LOB_ROWS); for (let r = 0; r < LOB_ROWS; r++) e.set(d.subarray(4 * 9 * r, 4 * (9 * r + 8)), 32 * r);
    const t = new THREE.DataTexture(e, 8, LOB_ROWS, THREE.RGBAFormat, THREE.FloatType); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'lobule outlines'; t.needsUpdate = true; return t;
  }
  // (a picture of numbers, not of colours)
  const plain = n => { const t = FORMS.tex(n); if ('colorSpace' in t) t.colorSpace = THREE.NoColorSpace; else t.encoding = THREE.LinearEncoding; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; };   // (4: a lobule is squashed to thin lines from afar)
  return Object.assign(set, {
    L, Lkey, child: diveChild('lobule'), files: ['tissue', 'cells'], far: null, labels: [], prime: [],
    *build(K2, F) {
      N.uSides.value = yield* sides(); yield; N.uPlan.value = plain('lob.plan'); N.uSlope.value = plain('lob.slope'); N.uPort.value = plain('lob.port'); { const t = N.uSkin.value = plain('lob.skin'); t.wrapS = THREE.ClampToEdgeWrapping; } { const a = FORMS.anchor('lob'); N.uBox.value.set(a.x, a.z, a.w); } FORMS.anchor('tubes').v.forEach((l, i) => TUBES[i].value.fromArray(l.flat())); yield;
      // (each copy's size is asked for many times over: worked out once, a few at a time)
      const wide = function* (name, size) { const q = lobWide(name, U0, size), c = FORMS.crowd(name), n = c.n, L = FORMS.levels(c.of), w = new Float64Array(n * L); for (let i = 0; i < n; i++) { if (i % 32 === 31) yield; for (let l = 0; l < L; l++) w[L * i + l] = q(i, l); } return (i, l) => w[L * i + l]; };
      const wf = yield* wide('lob.field', i => (i ? 1e-3 : 3e-3)); yield* FORMS.sort('lob.field', wf);
      field = lobOne(FORMS.swarm('lob.field', yield* diveMats('lob.field', l => { const m = D3.mat('dry', { geo: FORMS.geo('lob.tile', l), crowd: true, cut: 'ride', move: LOB_MOVE, body: LOB_BODY, uniforms: Object.assign({}, N) }); set.mats.push(m); return LOB_THIN(LOB_EDGE.on1(m)); }), wf));
      set.group.add(field); field.traverse(o => { if (o.isMesh) set.prime.push(o.geometry); }); yield;
      const ww = yield* wide('lob.wells', i => 2.6e-4 * FORMS.crowd('lob.wells').quat[4 * i + 3] / 32767); yield* FORMS.sort('lob.wells', ww);
      wells = lobOne(FORMS.swarm('lob.wells', yield* diveMats('lob.wells', l => { const m = LOB_FLATV(LOB_EDGE.on1(LOB_PULLED(D3.mat('dry', { geo: FORMS.geo('lob.well', l), crowd: true, cut: 'ride', move: LOB_WELL, body: LOB_WELL_BODY, uniforms: Object.assign({}, N, { uPale: V3('#99463f') }) })))); set.mats.push(m); return m; }), ww)); set.group.add(wells); wells.traverse(o => { if (o.isMesh) set.prime.push(o.geometry); }); yield;
      const mk = l => { const m = LOB_EDGE.on1(LOB_PULLED(D3.mat('wet', { geo: FORMS.geo('lob.group', l), crowd: true, cut: 'ride', grain: false, soft: true, move: LOB_PORT, body: LOB_PORT_BODY, uniforms: Object.assign({ uScale: N.uScale, uField: N.uField, uGone: N.uGone, uMed: N.uMed, uTop: N.uTop, uForm: N.uForm, uCalm: N.uCalm, uPort: N.uPort, uPull: N.uPull }, ...TUBES.map((u, i) => ({ ['uTube' + i]: u }))) }))); set.mats.push(m); return m; };
      const wg = yield* wide('lob.groups', i => 2.4e-4 * FORMS.crowd('lob.groups').pos[4 * i + 3]); yield* FORMS.sort('lob.groups', wg);
      groups = lobOne(FORMS.swarm('lob.groups', yield* diveMats('lob.groups', mk), wg)); set.group.add(groups); groups.traverse(o => { if (o.isMesh) { o.renderOrder += .04; set.prime.push(o.geometry); } }); yield;   // (.04: after the ground they come in over)
      { const g = FORMS.geo('lob.vault', 0), m = D3.mat('dry', { geo: g, cut: 'ride', move: LOB_VAULT, body: LOB_VAULT_BODY, uniforms: { uScale: N.uScale, uField: { value: 1e6 }, uGone: { value: 1e4 }, uVault: N.uVault, uFall: N.uFall, uOver: { value: plain('lob.vault') } } }); m.uniforms.uOver.value.wrapT = THREE.RepeatWrapping;
        m.vertexShader = m.vertexShader.replace(/}\s*$/, '  gl_Position.z = gl_Position.w * 0.99999; vHz = vec2(0.0, 1.0);\n}\n'); vault = new THREE.Mesh(g, m); vault.name = 'lob.vault'; vault.frustumCulled = false; vault.renderOrder = .06; set.mats.push(m); set.group.add(vault); set.prime.push(g); yield; }
      cells = yield* diveOf(D3_CELLS(set, K, F, N)); floor = N.floor;
    },
    update(S, t) {
      const Z = S.dz, s = U0 * 2 / Math.pow(10, Z) * CELL_WIN.wide(Z), on = Z < FROM && Z > TO; field.visible = on; LOB_EDGE.at(Z);   // (wide: near our cell all is drawn wider about the focus, the painted ground with the cells that stand on it)
      N.uScale.value = s;
      { const M = N.uMed.value, w = D3.u.uMed.value.w, k = w ? 0 : AROUND.dusk(Z), [r, g, b] = AROUND.RED; M.copy(D3.u.uMed.value).lerp(RED4.set(r, g, b, w), k); N.uTop.value.copy(D3.u.uTop.value).lerp(RED3.set(r, g, b), k); }   // (what is far off goes over into the air the liver's far wall wears, sets/around.js)
      const R = cutR(Z) / U0 * s, H = Math.pow(10, Z) / 2 / 370 * 1e6; N.uRing.value.set(Math.min(R, PL.lob.reach(Z)), 1);   // (nothing past where the air has closed, so that a large triangle's own haze is right there)
        // (H: um a pixel at the focus)
      const amp = Math.min(.5, .1 / s * sm(-1.5, -1.75, Z)) * (1 - .85 * sm(-2.5, -3.2, Z));
      N.uForm.value.set(amp, .25 * amp, .27 * sm(-1.6, -1.95, Z) * (1 - .9 * sm(-2.5, -3.3, Z)), 8.6);
      N.uSink.value = amp + .02 - 3.3;
      { const a = Math.max(.15 * sm(-2.2, -2.6, Z), 8.0 * s * sm(-2.6, -3, Z)); N.uCalm.value.set(a, a + .01 + 1.4 * sm(-2.2, -2.9, Z)); }
            BLOOD.value.copy(THINB).lerp(DEEPB, sm(-2.5, -3.15, Z)).lerp(NEARB, sm(-3.0, -3.5, Z));
      { const h = dc + .2 * Math.pow(10, Z); { const k = sm(-1.36, -1.6, Z); N.uCapsule.value.set(1 - .1 * k, 1 - .3 * sm(-1.35, -1.7, Z), (1 - .25 * k) / (1 - .1 * k)); } N.uCap.value.set(Math.max(1e-3, R), 1 - sm(-2.3, -2.6, Z), -1.9 + 5.4 * sm(-1.52, -2.04, Z) + 60 * sm(-1.92, -2.3, Z), .5 * Math.pow(10, Z) / h); }
      N.uGloss.value = 1 - sm(-1.8, -2.2, Z); { const k = -Z * 1.66096 + .5, a = k - Math.floor(k), b = k + .5 - Math.floor(k + .5); N.uFall.value.set(a, b, Math.floor(k) % 16, Math.floor(k + .5) % 16); }
      N.uChan.value.set(0, 0, 0, .42 + .22 * sm(-3.1, -3.6, Z));
      WALLS.value.copy(WALLA).lerp(WALLB, sm(-2.0, -2.8, Z)).lerp(WALLC, sm(-2.95, -3.4, Z) * (DIVE.xr ? 1.5 : 1)); N.uPix.value = H / 3.86 / CELL_WIN.wide(Z); N.uPull.value = Math.min(.05, .006 + .05 * s);   // (red-brown as the organ is, rosier from near, and the solid cells' own tone where those stand)
      N.uRed.value.set(.24 - .24 * sm(-3.05, -3.4, Z), 52360 * 2.5e-5 * t % 6.2831853);
      N.uVault.value.set(DIVE.xr && !DIVE.ar && Z >= AROUND.FROM ? sm(-2.2, -2.5, Z) * (1 - (1 - AROUND.DUSK) * sm(-3.8, AROUND.FROM, Z)) : 0, 1 - sm(-3.95, -4.28, Z)); vault.visible = N.uVault.value.x > 0; if (vault.visible && DIVE.bg) DIVE.bg.visible = false;   // (from the page nothing looks up. Not before the body's wall has gone, Z -2.2: dark as the air by then, it would stand before the light)
      groups.visible = on && Z < -1.95; if (floor) floor.visible = on && Z < -1.6 && FORMS.trim(floor, Z) > 0; wells.visible = on; if (on) { lobAt(field, Z); lobAt(wells, Z); if (Z < -2.95) for (let l = 0; l < 2; l++) D3.melting(field.children[l].material, true);   // (it lies over the solid cells and lets them through)
        if (groups.visible) { for (const o of groups.children) o.material.transparent = !!o.material.userData.d3.melts; lobAt(groups, Z); for (const o of groups.children) o.material.transparent = true; } }   // (the islands' soft edges after the ground too, which blends while its levels change: or in AR your room shows in them)
      cells.update(S, t);
    },
    load(Z) { return (field && Z < FROM && Z > TO ? [{ family: 'dry', name: 'lob.field', share: Math.min(.75, .05 * Math.pow(10, 2.2 * (FROM - Z))) * (cells ? 1 - cells.share(Z) : 1), over: 1.15, ops: D3.ops(field.children[0].material).f }] : []).concat(cells ? cells.load(Z) : []); },
    counts(Z) {
      const c = cells ? cells.counts(Z) : { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!field) return c;
      const on = Z < FROM && Z > TO, w = D3.px([0, .4, 0], 2e-3 / Math.pow(10, Z));
      if (on && Z < -2.95) c.glass++;   // (the painted ground over the solid cells)
      if (on) { for (const g of [field, wells, groups]) if (g.visible) { c.draws += g.draws; c.tris += g.tris; } for (const o of [floor, vault]) if (o && o.visible) { c.draws++; c.tris += lobTris(o); } } 
      const say = (name, w, on) => { const st = FORMS.stats(name), l = st.px.findIndex(q => w >= q); c.models.push({ name, px: w, level: on ? (l < 0 ? st.px.length - 1 : l) : -1, levels: st.px.map((q, i) => ({ px: q, tris: st.tris[i] })), here: on }); };
      say('lob.tile', w, on); if (groups) say('lob.group', D3.px([0, .4, 0], 2.4e-4 * 2 / Math.pow(10, Z)), on && groups.visible); return c;
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const q = Math.pow(10, L - Z), F = dqRot(DIVE.Q.lobule, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * q, q, view); },
  });
};
