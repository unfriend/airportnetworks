// All the way in 3, lobule (S6): the liver as the cutting plane opens it. A carved, wet landscape of lobules, each about a
// millimetre across: channels full of blood run from the vessels at its corners in to a vein in its middle. The models are
// data/tissue.bin (src/models/tissue.mjs), in tenths of a millimetre from the focus; the cells beside the focus are cells.js.
//   lob.roof    the same lobules once more, hung over you: around you they are the other face of a cleft in the liver (LOB_ROOF)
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
uniform highp sampler2D uSides; uniform highp vec4 uForm; uniform highp vec3 uBox; uniform highp vec2 uCalm; uniform vec3 uPale, uKey, uBodySky, uBodyRim, uBodyA, uBodyB, uKeyC, uFillA, uFillB, uWrapA, uWrapB; uniform vec2 uWrap; uniform vec4 uStrip; uniform sampler2D uSkin; uniform highp vec3 uSeat; uniform float uRoofed; uniform vec3 uLamp;
varying highp vec4 vUvs; varying vec4 vWay, vLob, vHalf; float lobSeen = 1.0;
uniform highp vec2 uRing, uRed; uniform float uPlain;
vec3 lobSide(float a, float row) {
  float k = floor(a), y = (row + 0.5) / ${LOB_ROWS.toFixed(1)}; vec4 p = texture(uSides, vec2((k + 0.5) * 0.125, y)), q = texture(uSides, vec2((k + 1.5) * 0.125, y));
  a -= k; vec2 d = q.xy - p.xy; float l = length(d); return vec3(mix(p.xy, q.xy, a), a < 0.5 ? a * l / max(p.z, 0.35) : (1.0 - a) * l / max(q.z, 0.35));   // (z: how far along the border from the nearer island, in its size)
}
// (the skin over a place as liver.js draws it, light and all: that is wet and lies in the body's own light (BODY_FAR), this ground is dry, so its gloss is worked out here, a corner at a time;
// f: how much of its colour there is, g: how much of its gloss, which stays on top while the colour clears)
vec3 lobSkin(vec2 c, vec3 n, vec3 V, float f, float g, vec3 under) {
  vec3 t = texture(uSkin, c * ${(1 / 600).toFixed(7)} + 0.5).rgb, H = normalize(V + uKey), R = n * (2.0 * max(dot(n, V), 0.0)) - V; float nl = dot(n, uKey), nh = dot(n, H), z = nh * nh * -0.852 + 1.0, e = 1.0 - max(dot(n, V), 0.0); e *= e; e *= e;
  vec3 spec = (uKeyC * (min(0.0161 / (z * z), 4.0) * max(nl, 0.0) * uCapsule.y) + uBodySky * ((0.04 + 0.5 * e) * (1.0 + 6.6 * clamp(1.0 - abs(dot(R, uStrip.xyz) - uStrip.w) / 0.35, 0.0, 1.0) * clamp(R.y * 1.4, 0.0, 1.0)))) * 0.15 + uBodyRim * e;
  return under * (1.0 - f) + 2.0 * (t * t * uCapsule.x * vec3(1.0, uCapsule.z, 1.0) * (uKeyC * clamp(nl * uWrapA + uWrapB, 0.0, 1.0) * uCapsule.y + uBodyA + uBodyB * n.y) * f + spec * g) / (uKeyC * clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0) + uFillA + uFillB * n.y);
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float a = p.x, v = p.z, kind = floor(iTint.a * 5.0 + 0.5); vec3 e = lobSide(a, at.y);
  // (a border bends at its middle, the same way for both its sides; not our own lobule's, nor where the coarser copies begin, which have no corner there)
  { float m = fract(a), k = 1.0 - abs(2.0 * m - 1.0); vec2 o = at.xz + lobSide(floor(a) + 0.5, at.y).xy, b = o * uScale; k *= smoothstep(8.0, 10.5, length(o + vec2(3.4, 0.0))) * smoothstep(780.0, 1040.0, 14280.0 * uScale / length(vec3(b.x, uPlane, b.y) - uSeat)); k *= texture(uSides, vec2((floor(a) + 0.5) * 0.125, (at.y + 0.5) / ${LOB_ROWS.toFixed(1)})).w; e.xy += k * 0.75 * vec2(sin(o.y * 0.9 + 2.0 * sin(o.x * 0.7)), sin(o.x * 1.1 + 1.7 * sin(o.y * 0.6))); }
  // (from the vein's wall to the border: round about the vein, the outline's corners only further out: warp in tissue-plan.mjs)
  float R = length(e.xy), w = ${LOB_VEIN.toFixed(2)} * 2.0 * iQuat.w * max(0.04, lobShut(at.xz)), Rm = 12.8 * iTint.g; vec2 u = e.xy / R;
  float t = max(v - ${LOB_V0}, 0.0) * ${(1 / (1 - LOB_V0)).toFixed(5)}, Rc = min(Rm, 1.7 * R), r = v < ${LOB_V0} ? w * v * ${(1 / LOB_V0).toFixed(4)} : w + (mix(Rc, R, t * t * (3.0 - 2.0 * t)) - w) * t;
  vec2 c = at.xz + u * (r + (v > 0.995 ? ((uRoof.x > 0.0 ? 0.3 * uScale : 0.0) + 0.0006 * length(vec3(at.x * uScale, uPlane, at.z * uScale) - uSeat) + 0.10 * uCap.y * smoothstep(-0.3, 0.0, length(at.xz + e.xy) * uScale - uRing.x)) / uScale : 0.0));   // (most of a pixel over its border: two that touch may be cut up differently, and what is under them would glint through; more where they go down along the dome, all in the same skin)
  float calm = smoothstep(uCalm.x, uCalm.y, length(c) * uScale);
  c *= min(1.0, (uRing.x + 0.6) / (length(c) * uScale + 1e-6)); float past = max(0.0, length(c) * uScale - uRing.x), skin = lobRim(c), own = 1.0 - skin; calm *= own;   // (past: how far under the skin round the cut, whose dome it follows down, a little further off where copies are just coming in, or they would blend over it)
  float g = smoothstep(0.45, 1.0, t); p = vec3(c.x - at.x, (0.35 + (past * uCap.w * (1.08 * uRing.x + 0.55 * past) + 0.04 * smoothstep(0.10, 0.22, past)) / uScale) * skin + calm * (uForm.x * g + uForm.y * iQuat.z * (1.0 - g)), c.y - at.z); if (uRoof.x > 0.0 && v > 0.995) p.y += 0.3;   // (overhead each goes in a little behind its neighbours: no islands stand there over the corners)
  n = normalize(vec3(0.0, 1.0, 0.0) + vec3(c.x, 0.0, c.y) * (uScale * uCap.w * skin));
  vec3 W = uSeat - lobBent(vec3(c.x * uScale, uPlane, c.y * uScale)), S = lobFlat(W); float far = length(S); vec2 look = -uForm.w * S.xz / max(S.y, 0.4 * far);
  float isle = texture(uSides, vec2((floor(a + 0.5) + 0.5) * 0.125, (at.y + 0.5) / ${LOB_ROWS.toFixed(1)})).z;   // (0: none there; what is added then ends half way along the side, where its neighbour may have one)
  vHalf.xyz = normalize(W / far + uLamp + 0.12 * vec3(sin(uRed.y + 1.9 * c.y * uScale), 0.0, sin(uRed.y + 2.3 * c.x * uScale + 1.0))) * (0.9 * max(own, uCap.y * uGloss));   // (the gleam drifts a little, as on something wet that breathes; what it is scaled by is its strength, to the eighth)
  // (vHalf.w: under a half nothing is drawn: under an island with its vessels, though under a far one the ground stays whole, for its edge is a share of a pixel, and one would see through it; and where the solid cells have quite come through)
  vHalf.w = vKind.x > 0.5 || uRoof.x > 0.0 ? 9.0 : length(vec2(e.z, (R - r) * 1.25 / max(0.35, isle))) + (isle < 0.01 ? 6.0 * abs(2.0 * fract(a) - 1.0) : 1.0 - smoothstep(16.0, 36.0, 3427.0 * isle * uScale / far)) + smoothstep(-0.3, 0.0, lobPast(c));   // (and whole again where the islands go, at the piece's edge)
  // (vWay: from the world to the picture and back, a turn and a flip)
  if (kind < 1.5) { vWay = vec4(1.0, 0.0, 0.0, 1.0); vUvs.xy = (c * 100.0 - uBox.xy) / uBox.z; vUvs.zw = look / uBox.z; }
  else {
    float o = 6.2831853 * iQuat.x; vWay = vec4(cos(o), -sin(o) * iQuat.y, sin(o), cos(o) * iQuat.y);
    vUvs.xy = vec2(0.25 + 0.5 * (kind - 2.0), 1.25) + (vWay.xz * u.x + vWay.yw * u.y) * ((r < w ? 65.0 * r / w : 65.0 + 455.0 * t) * ${(246 / 520 / 1024).toFixed(8)}); vUvs.zw = (vWay.xz * look.x + vWay.yw * look.y) * (4.55 / (Rc - w) * ${(246 / 520 / 1024).toFixed(8)});
  }
  vUvs.yw *= ${(1024 / 1536).toFixed(6)};
  // (D3_EARLY: while the pattern is finer than a pixel the ground wears the liver's own marbling, sets/liver.js, the very same as beyond the cut's edge; uPlain: how plain that is, and after it the lobules' own)
#ifdef D3_EARLY
  vUvs = vec4(c * ${(1 / 560).toFixed(8)} + 0.5, 0.0, 0.0);
#endif
  // (vLob: how many pixels 32 um are, seen along the ground fewer, so that a channel's edge is softer there; its edge's middle; how much of the channels is seen
  // at all: thinner than about two pixels they go over into the colour of all of them together, .w; vKind.x, .z: as much of the cells' tints, and what stands for the rest)
  vLob.x = lobPx(S, far); float K = own * smoothstep(1.2, 10.0, vLob.x); vLob.y = 0.5 + 0.25 * vLob.x; vLob.z = K; vLob.w = 0.33 * own * smoothstep(1.02, 0.62, t) * (1.0 - K) * uPlain; vWay *= 1.15 * K; vKind.x = (0.12 + 0.88 * own) * (0.35 + 0.65 * K) * uPlain; if (uRoof.x > 0.0) vKind.x *= 0.45;
#ifdef D3_EARLY
  vWay.x = -0.60 * uPlain; vKind.x = 0.75 * uPlain;
#endif
  vKind.z = 0.5 - 0.5 * vKind.x;
  // (a low cushion with a dip about its vein, and a rolled lip round that: here only as a tilt of the light)
  float rim = smoothstep(0.45, 1.0, t), even = lobEven(c), z = r / w, x = clamp(t * 2.2 - 1.2, 0.0, 1.0), y = clamp(1.28 - 0.28 * z, 0.0, 1.0), open = uRoof.x > 0.0 ? 0.0 : smoothstep(1.5, 7.0, vLob.x * w * 3.1), lip = clamp(3.0 - 2.0 * z, 0.0, 1.0) * smoothstep(0.6, 1.0, z) * own * open; vec3 tone = lobTone(c, t, iTint.r, rim, even), n0 = n;
  n.xz += u * (own * uForm.z * mix(0.7 + 0.3 * iTint.r, 0.62 + 0.5 * even, rim) * (6.75 * x * x * (1.0 - x) - 0.8 * y * y * open) - 0.75 * lip); n = normalize(n); tone = mix(tone, uPale, 0.4 * lip);
  // (vKind.w: how far out in its lobule a place is, for its colour: round about the vein, along the border at the border; each lobule's middle more or less dark, and not quite in the middle)
  vKind.w = mix(length(c - at.xz - Rm * 0.16 * (1.0 - open) * vec2(sin(iTint.r * 91.0), cos(iTint.r * 57.0))) / (0.95 * Rm) + 0.22 * fract(iTint.r * 7.3), t, smoothstep(0.45, 0.95, t)) - 0.16; vKind.y = own * smoothstep(0.42, 0.95, even);
  vCol.rgb = tone; { float f = max(skin, uCap.y * uGloss); if (f > 0.0) vCol.rgb = lobSkin(c, n0, S / far, skin, f, tone); }
  if (kind < 1.5) { lobSeen *= 1.0 - lobRise(c * 100.0, vLob.x) * smoothstep(1.0, 0.86, t); vHalf.w = min(vHalf.w, 0.35 + 9.0 * lobSeen); }
  // (the face over you gives way to the wall of cells behind it a few cells at a time, as what is left of the painted ground does in AR: uRoofed)
  if (uRoofed < 1.0) lobSeen *= smoothstep(0.0, 0.35, uRoofed + 0.5 * lobEven(c * (uScale > 1.0 ? 12.0 : 2.3) + 5.0) - 0.5);
  vCol.a = 1.0; vBake.x = 1.0 - 0.22 * g * smoothstep(0.0, 0.5, uForm.x * calm); at.y = 0.0; q = vec4(0.0, 0.0, 0.0, 1.0);
}`;
// (lobSeen: how much of the ground there is over the solid cells: the share a level's change would give it, which the kit knows)
const LOB_THIN = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  vMelt = min(vMelt, lobSeen);\n}\n'); return m; };
// uChan.w: how light the blood is along a bank at the least. uRed: how far the
// pattern in the blood of the true channels shows; its way, and the drift of the gleam. The channels are painted deep: where one looks into them the picture is moved along the way one looks, so that the
// near bank hides a part of the blood and the far one shows its wall. Light: the kit's dry one, which leaves room for the pictures, with one
// lobe of the key as sheen (the wet family would cost 70 more a pixel).
// uRamp: what a lobule's colour is times, from its middle (darker, redder, unevenly so, and right over its vein a deep red that shines through from below) to its border (paler, by vKind.y, in places): a row a depth (LOB_RAMP)
const LOB_BODY = `
uniform sampler2D uPlan, uSlope, uComb, uRamp; uniform highp vec4 uChan; uniform vec3 uBlood; uniform float uDeepOf; uniform vec4 uGleam;
varying highp vec4 vUvs; varying vec4 vWay, vLob, vHalf;
void d3Body(inout Surf s, vec3 L) {
  if (vHalf.w < 0.5) discard;
#ifdef D3_EARLY
  vec4 g = texture(uComb, vUvs.xy), r = texture(uRamp, vec2(vKind.w + 0.35 * g.a, uDeepOf)); s.N.xz += (g.rg - 0.5) * vWay.x;
  s.alb *= (g.baa * vKind.x + vKind.z) * (r.rgb + r.a * vKind.y);
  float h = max(dot(s.N, vHalf.xyz), 0.0); h *= h; h *= h; h *= h; s.glow = s.alb * (h * uGleam.w); h *= h; h *= h; h *= h; s.glow += uGleam.rgb * h;
#else
  vec4 g = texture(uSlope, vUvs.xy); float c = clamp(vLob.y - g.a * vLob.x, 0.0, 1.0); vec4 t = texture(uPlan, vUvs.xy + vUvs.zw * c), r = texture(uRamp, vec2(vKind.w + 0.35 * t.g, uDeepOf));
  s.N.xz += vWay.xy * (g.r - 0.5) + vWay.zw * (g.g - 0.5);
  s.alb = (vec3(t.rg, max(t.r, t.g)) * vKind.x + vKind.z) * mix(s.alb * (r.rgb + r.a * vKind.y), uBlood * clamp(vLob.y - t.a * vLob.x, uChan.w, 0.88), c * vLob.z + vLob.w);
  float h = dot(s.N, vHalf.xyz); h *= h; h *= h; h *= h; s.glow = s.alb * h;
#endif
}`;
// (the ramp: t across, a row each 0.1 of Z from -1.65: how plain it is that each lobule has a darker middle, that some borders are pale: none is a wall, for a person's lobules have none, and in places two run into one another; how much the vein under it shines through)
const LOB_RAMP = { FROM: -1.65, STEP: .1, W: 32, H: 17, at: Z => ((LOB_RAMP.FROM - Z) / LOB_RAMP.STEP + .5) / LOB_RAMP.H,
  make() {
    const { W, H } = LOB_RAMP, d = new Uint8Array(4 * W * H), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const Z = LOB_RAMP.FROM - LOB_RAMP.STEP * j, a = (1 - i / (W - 1)) ** 2, b = (i / (W - 1)) ** 4, x = 1.15 * sm(-1.70, -1.94, Z) * (1 - .55 * sm(-2.5, -3.1, Z)), y = sm(-1.75, -2.0, Z) * (1 - .6 * sm(-2.15, -2.9, Z)), z = .85 * sm(-1.85, -2.15, Z);
      for (let k = 0; k < 3; k++) d[4 * (j * W + i) + k] = Math.round(255 * Math.max(0, 1 - [.34, .60, .60][k] * a * x) * (1 - [.45, .80, .72][k] * a ** 4 * z)); d[4 * (j * W + i) + 3] = Math.round(255 * .19 * b * y);
    }
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.name = 'lob.ramp'; t.needsUpdate = true; return t;
  } };
// the mouths of the central veins (lob.wells): on the uncut and the far ground a vein is a soft dark red shine (LOB_MOVE). Where one is near enough to look into, a round lid lies over its lobule's middle, and
// in it, for each pixel and each eye's own look, stands where that meets the vein's wall (one square root; all in the vein's radii). It opens as one comes near (vWell.w: 0 to 1, by how many pixels wide it is): what was the
// shine sinks, and in most of them all the way down; some stay filled with blood (vWell.z: how deep that stands, in radii). None is cut quite across (vWell.xy: how far its way leans, a unit down), so each is drawn out one way, and none is
// quite round. The wall is lit along its rim and darkens with the depth into red, the sooner the flatter you look in; the channels that end on it pierce it: they are what the picture shows at the rim over that place.
const LOB_WELL = LOB_EDGE.glsl + LOB_RIM + `
uniform highp vec3 uBox, uSeat; uniform highp vec4 uForm; uniform highp vec2 uCalm, uRing; uniform highp float uPix, uPull;
varying highp vec4 vUvs, vWell; varying vec4 vWay, vLob; varying highp vec2 vMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float kind = floor(iTint.a * 5.0 + 0.5), w = ${LOB_VEIN.toFixed(2)} * 2.0 * iQuat.w * max(0.001, lobShut(at.xz)), skin = lobRim(at.xz), K, o = 6.2831853 * iQuat.x; vMid = p.xz;
  vec3 h = fract((iTint.r + iQuat.x) * vec3(7.31, 17.7, 41.3)); float A = 6.2831853 * h.x; vec2 T = vec2(cos(A), sin(A)); vec3 S = lobFlat(uSeat - lobBent(vec3(at.x * uScale, uPlane, at.z * uScale))); float far = length(S), z;
  vLob.x = 9.0 * clamp(1.2 * S.y / far, 0.28, 1.0) / max(far * uPix, 0.17); vLob.y = 0.5 + 0.25 * vLob.x; z = vLob.x * w * 3.1; vWell.w = smoothstep(7.0, 24.0, z) * (1.0 - skin);
  // (its outline: drawn out the way it leans, and a little out of round)
  float a = dot(p.xz, T), b = dot(p.xz, vec2(-T.y, T.x)), lean = 0.15 + 0.75 * h.y * h.y; vec2 c = at.xz + p.xz * (w * smoothstep(0.0, 0.35, vWell.w) * (0.92 + 0.10 * h.z + (0.32 * lean) * a * a + 0.07 * a * b * (4.0 * h.z - 1.0) + 0.08 * a * a * a));
  vWell.xy = T * lean; vWell.z = 9.0 * vWell.w * vWell.w; if (h.z < 0.42) vWell.z = min(vWell.z, 0.25 + 1.6 * h.z);
  p = vec3(c.x - at.x, 0.35 * skin + smoothstep(uCalm.x, uCalm.y, length(c) * uScale) * (1.0 - skin) * uForm.y * iQuat.z, c.y - at.z); n = vec3(0.0, 1.0, 0.0); at.y = 0.0; q = vec4(0.0, 0.0, 0.0, 1.0);
  if (kind < 1.5) { vUvs.xy = (at.xz * 100.0 - uBox.xy) / uBox.z; vWay = vec4(1.0, 0.0, 0.0, 1.0) * (w * 100.0 / uBox.z); }
  else { vUvs.xy = vec2(0.25 + 0.5 * (kind - 2.0), 1.25); vWay = vec4(cos(o), -sin(o) * iQuat.y, sin(o), cos(o) * iQuat.y) * ${(65 * 246 / 520 / 1024).toFixed(8)}; }
  vUvs.y *= ${(1024 / 1536).toFixed(6)}; vWay.zw *= ${(1024 / 1536).toFixed(6)}; vLob.z = 0.8 * smoothstep(1.2, 10.0, vLob.x); vLob.w = 0.0;
  vCol = vec4(1.0); vBake = vec4(1.0); vKind.y = 0.0;
}`, LOB_WELL_BODY = `
uniform sampler2D uPlan; uniform vec3 uDeep, uPale;
varying highp vec4 vUvs, vWell; varying vec4 vWay, vLob; varying highp vec2 vMid;
void d3Body(inout Surf s, vec3 L) {
  highp vec2 e = vV.xz / vV.y + vWell.xy; highp float a = dot(e, e) + 1e-3, b = dot(vMid, e), h = (b + sqrt(max(b * b + a * (1.0 - dot(vMid, vMid)), 0.0))) / a, g = min(h, vWell.z); vec2 q = vMid - e * g;
  float d = texture(uPlan, vUvs.xy + vec2(dot(vWay.xy, q), dot(vWay.zw, q))).a, k = 1.0 / (1.0 + g * (0.55 + 0.35 * a));
  // (its wall, or the blood that stands in it: a dark sheet a little lighter where the light falls in, drawn up along the wall)
  if (h <= vWell.z) { s.alb = (uDeep * 0.6 + uPale * k) * (1.0 - 0.75 * vLob.z * clamp(vLob.y - d * vLob.x, 0.0, 1.0)); s.N = normalize(vec3(-q.x, 0.35, -q.y)); }
  else { s.alb = uDeep * (0.32 + 0.5 * dot(q, q)); s.N = vec3(-0.5 * q.x, 0.8, -0.5 * q.y); }
  s.ao = 0.3 + 0.7 * k; s.sun = k;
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
  vEnd = lobPast(at.xz + p.xz * at.w);   // (how far past the start of the piece's edge: before it, it goes, as it has too few corners to be folded over with the ground)
}`;
const LOB_PORT_BODY = `
uniform sampler2D uPort; varying highp float vEnd;
void d3Body(inout Surf s, vec3 L) { vec4 t = texture(uPort, vUv); d3Cov *= smoothstep(0.0, -0.22, vEnd); if (d3Cov <= 0.0) discard; if (vKind.x < 0.5) { d3Cov *= d3Edge(t.a - 0.5); if (d3Cov <= 0.0) discard; s.alb *= t.rgb * t.rgb; } }`;

// What is over you (lob.roof): you stand in a cleft of the liver, and its other face is like the one you look down on: the same ground, its lobules, plates and channels, once more, upside down
// (LOB_EDGE's uRoof), from half a dozen units over the plane down to it a dozen units off, so that it rises round you out of the ground and closes overhead, dimmer, and in the distance in the same red dusk as the ground's own far end. It grows about the point over the
// focus, a little larger than the ground (MAG), so that it is as near as it looks; at the end its cells are as large as those of the wall in sets/around.js, which stands behind it by then: it gives way to that a few at a time. The same program and pictures as the ground, a level of its copies at a time, coarse.
// Its light comes from below, from where you are. Round you only: from the page nothing looks up, and in AR your room is over you.
const LOB_ROOF = { LEVELS: [5, 4, 3, 2, 1], PX: [0, 300, 560, 1050, 1900], from: -2.05, mag: Z => 1.15 + 1.25 * Math.min(1, Math.max(0, (Z + 4.2) / 2)) };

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
  // the radius (m) of the cut the plane makes in the liver's dome at Z: 0 until it reaches the dome's top
  const cutR = Z => { const h = dc + .4 * Math.pow(10, Z) / 2; return h < Rd ? Math.sqrt(Rd * Rd - h * h) : 0; }, FROM = Math.log10(2 * (Rd - dc) / .4), TO = -4.56;
  const V2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), V3 = h => ({ value: new THREE.Vector3(...D3.lin(h)) }), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  // (a channel two pixels wide has the colour of itself and its banks together; it deepens as it widens: thin dark lines would shimmer)
  const WALLS = { value: new THREE.Vector3() }, WALLA = new THREE.Vector3(...D3.lin('#944840')), WALLB = new THREE.Vector3(...D3.lin('#9e554c')), WALLC = new THREE.Vector3(...D3.lin('#965249')), BLOOD = { value: new THREE.Vector3() }, THINB = new THREE.Vector3(...D3.lin('#ae4a48')), DEEPB = new THREE.Vector3(...D3.lin('#74141c')), NEARB = new THREE.Vector3(...D3.lin('#5c1016'));   // (NEARB: as dark as the gaps between the cells that stand as solids, where the two meet)
  const N = { uScale: { value: 1 }, uField: { value: 1e6 }, uGone: { value: 1e4 }, uSides: { value: null }, uPlan: { value: null }, uSlope: { value: null }, uPort: { value: null }, uForm: V4(0, 0, 0, 0), uCalm: V2(0, 1e-3), uRing: V2(-1, 1), uCap: V4(1, 0, 0, 0), uCapsule: { value: new THREE.Vector3() }, uSkin: { value: null }, uPull: { value: 0 }, uGloss: { value: 0 }, uSink: { value: 0 }, uChan: V4(0, 0, 0, .3), uBox: { value: new THREE.Vector3() }, uPix: { value: 1 }, uMed: V4(0, 0, 0, 0), uTop: { value: new THREE.Vector3() }, uFront: { value: -1e6 }, // (how plain it is that each has a darker middle, x; that some borders are pale, y: none is a wall, for a person's lobules have none, and in places two run into one another; how much the vein under it shines through, z)
    uLamp: LOB_GLEAM.uLamp, uGleam: LOB_GLEAM.uGleam, uComb: { value: null }, uRamp: { value: LOB_RAMP.make() }, uDeepOf: { value: 0 }, uPlain: { value: 1 }, uRoofed: { value: 1 }, uRed: V2(1, 0), uWall: WALLS, uBlood: BLOOD, uDeep: V3('#74151f'), uPale: V3('#cf8e82') };
  { const m = { uniforms: { uFillA: 1, uFillB: 1, uSky: 1, uRim: 1 } }; BODY_FAR.own([m]); Object.assign(N, { uBodyA: m.uniforms.uFillA, uBodyB: m.uniforms.uFillB, uBodySky: m.uniforms.uSky, uBodyRim: m.uniforms.uRim }); }
  const RED3 = new THREE.Vector3(), RED4 = new THREE.Vector4();
  const BARE = -3.86, DOWN = new THREE.Vector3(1, -1, 1), TUBES = [0, 1, 2, 3, 4].map(() => ({ value: new THREE.Matrix4() }));
  let field = null, wells = null, groups = null, floor = null, cells = null, roof = null, early = null, late = null;
  function* sides() {   // the outlines as a picture of numbers: a row a lobule, its eight points (and the first again) from its middle, units, how large the island at it is (0: none), whether the side after it may bend
    const c = FORMS.crowd('lob.sides'), d = new Float32Array(4 * 9 * LOB_ROWS);
    for (let i = 0; i < c.n; i++) { if (i % 256 === 255) yield; const row = c.pos[4 * i], k = c.pos[4 * i + 1]; for (let j = 0; j < 2; j++) for (const o of k + j ? [k + j] : [0, 8]) { const at = 4 * (9 * row + o); d[at] = c.quat[4 * i + 2 * j] / 32767 * 14; d[at + 1] = c.quat[4 * i + 2 * j + 1] / 32767 * 14; d[at + 2] = 1.6 * c.tint[4 * i + j] / 255; } }
    // (w: 1 where the lobule beyond has the very same side, so that both may bend it: not beside a bed, nor where one has a corner more)
    { const f = FORMS.crowd('lob.field'), M = new Map(), on = (i, k) => { const r = f.pos[4 * i + 1], a = 4 * (9 * r + k), x = 2 * f.pos[4 * i] + d[a] + d[a + 4], z = 2 * f.pos[4 * i + 2] + d[a + 1] + d[a + 5]; return [a, Math.round(x * 10), Math.round(z * 10), Math.hypot(d[a + 4] - d[a], d[a + 5] - d[a + 1])]; };
      for (let i = 0; i < f.n; i++) for (let k = 0; k < 8; k++) { if (!k && i % 32 === 31) yield; const [a, x, z, l] = on(i, k); let o = null; for (let p = -1; p < 2 && !o; p++) for (let q = -1; q < 2 && !o; q++) { o = M.get((x + p) * 1e5 + z + q); if (o && Math.abs(o[1] - l) > .05) o = null; } if (o) d[a + 3] = d[o[0] + 3] = 1; else M.set(x * 1e5 + z, [a, l]); } }
    const e = new Float32Array(4 * 8 * LOB_ROWS); for (let r = 0; r < LOB_ROWS; r++) e.set(d.subarray(4 * 9 * r, 4 * (9 * r + 8)), 32 * r);
    const t = new THREE.DataTexture(e, 8, LOB_ROWS, THREE.RGBAFormat, THREE.FloatType); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'lobule outlines'; t.needsUpdate = true; return t;
  }
  // what stands over you at Z, s units a tenth of a millimetre on the ground (y: at first the ground is still a dome, whose horizon lies lower: what hangs over it reaches down behind that)
  function overhead(Z, s) {
    const on = DIVE.xr && !DIVE.ar && Z < LOB_ROOF.from && Z > AROUND.FROM - .2; roof.on = null; for (const o of roof.all) o.visible = false; if (!on) return;
    const k = sm(-3.4, -4.25, Z), y = 1.6 * (1 - sm(-2.3, -2.6, Z)), H = 5.6 + 2.6 * k, R = 12.5 + 2.5 * k - y, m = LOB_ROOF.mag(Z), u = roof.u, w = 10 * s * m, px = 1428 * w / (H - 1.4), at = LOB_ROOF.PX.filter(p => px >= p).length - 1, o = roof.on = roof.all[at];
    u.uScale.value = s * m; roof.bend.value.set(H, R); u.uRing.value.set(R + .5 + y, 1); u.uPix.value = N.uPix.value / m; u.uForm.value.set(0, 0, N.uForm.value.z, N.uForm.value.w);
    // (it comes out of the dusk while the body's wall goes; at the end it leaves a few cells at a time)
    u.uShare.value = 1 - .92 * sm(-2.1, -2.6, Z); u.uRoofed.value = Math.min(sm(LOB_ROOF.from, -2.2, Z), 1 - sm(AROUND.FROM - .02, AROUND.FROM - .2, Z)); D3.melting(o.material, u.uRoofed.value < 1);
    { const c = D3.u.uClose.value; u.uClose.value.set(Math.max(c.x, 11), Math.max(c.y, 20)); }   // (the air closes over the ground at 14 units before the wall of cells comes: what is overhead stays till that has taken its place)
    const dim = .62; u.uWall.value.copy(WALLS.value).multiplyScalar(dim); u.uBlood.value.copy(BLOOD.value).multiplyScalar(dim); u.uDeep.value.copy(N.uDeep.value).multiplyScalar(dim); u.uKey.value.copy(D3.u.uKey.value).multiply(DOWN); u.uFillB.value.copy(D3.u.uFillB.value).negate();
    // (only as many as reach the ground, the nearest first)
    const far = (R + .3 + y) / u.uScale.value; let lo = 0, hi = roof.far.length; while (lo < hi) { const q = (lo + hi) >> 1; if (roof.far[q] < far) lo = q + 1; else hi = q; }
    o.geometry.instanceCount = roof.n = lo; o.visible = lo > 0;   // (the backdrop stays behind it: about Z -2.25 the ground ends before the roof has come down to it)
  }
  // (a picture of numbers, not of colours)
  const plain = (n, wrap = THREE.RepeatWrapping) => { const t = FORMS.tex(n); if ('colorSpace' in t) t.colorSpace = THREE.NoColorSpace; else t.encoding = THREE.LinearEncoding; t.wrapS = wrap; t.anisotropy = 4; t.needsUpdate = true; return t; };   // (4: a lobule is squashed to thin lines from afar)
  return Object.assign(set, {
    L, Lkey, child: diveChild('lobule'), files: ['tissue', 'cells', 'organs'], far: null, labels: [], prime: [],
    *build(K2, F) {
      N.uSides.value = yield* sides(); yield; N.uComb.value = plain('organs.comb', THREE.MirroredRepeatWrapping); N.uPlan.value = plain('lob.plan'); N.uSlope.value = plain('lob.slope'); N.uPort.value = plain('lob.port'); { const t = N.uSkin.value = plain('lob.skin'); t.wrapS = THREE.ClampToEdgeWrapping; } { const a = FORMS.anchor('lob'); N.uBox.value.set(a.x, a.z, a.w); } FORMS.anchor('tubes').v.forEach((l, i) => TUBES[i].value.fromArray(l.flat())); yield;
      // (each copy's size is asked for many times over: worked out once, a few at a time)
      const wide = function* (name, size) { const q = lobWide(name, U0, size), c = FORMS.crowd(name), n = c.n, L = FORMS.levels(c.of), w = new Float64Array(n * L); for (let i = 0; i < n; i++) { if (i % 32 === 31) yield; for (let l = 0; l < L; l++) w[L * i + l] = q(i, l); } return (i, l) => w[L * i + l]; };
      const wf = yield* wide('lob.field', i => (i ? 1e-3 : 3e-3)); yield* FORMS.sort('lob.field', wf);
      field = lobOne(FORMS.swarm('lob.field', yield* diveMats('lob.field', l => { const m = D3.mat('dry', { geo: FORMS.geo('lob.tile', l), crowd: true, cut: 'ride', move: LOB_MOVE, body: LOB_BODY, uniforms: Object.assign({}, N) }); set.mats.push(m); return LOB_THIN(LOB_EDGE.on1(m)); }), wf));
      // (each level's second look, D3_EARLY, with the very numbers of the first but its own mark that it is melting: one of the two is drawn)
      late = field.children.map(o => o.material); early = late.map(a => { const m = a.clone(); m.uniforms = a.uniforms; m.userData = Object.assign({}, a.userData, { d3: Object.assign({}, a.userData.d3) }); m.defines = Object.assign({}, a.defines, { D3_EARLY: 1 }); set.mats.push(m); return m; }); yield;
      set.group.add(field); field.traverse(o => { if (o.isMesh) set.prime.push(o.geometry); }); yield;
      const ww = yield* wide('lob.wells', i => 2.6e-4 * FORMS.crowd('lob.wells').quat[4 * i + 3] / 32767); yield* FORMS.sort('lob.wells', ww);
      wells = lobOne(FORMS.swarm('lob.wells', yield* diveMats('lob.wells', l => { const m = LOB_FLATV(LOB_EDGE.on1(LOB_PULLED(D3.mat('dry', { geo: FORMS.geo('lob.well', l), crowd: true, cut: 'ride', move: LOB_WELL, body: LOB_WELL_BODY, uniforms: Object.assign({}, N, { uPale: V3('#99463f') }) })))); set.mats.push(m); return m; }), ww)); set.group.add(wells); wells.traverse(o => { if (o.isMesh) set.prime.push(o.geometry); }); yield;
      const mk = l => { const m = LOB_EDGE.on1(LOB_PULLED(D3.mat('wet', { geo: FORMS.geo('lob.group', l), crowd: true, cut: 'ride', grain: false, soft: true, move: LOB_PORT, body: LOB_PORT_BODY, uniforms: Object.assign({ uScale: N.uScale, uField: N.uField, uGone: N.uGone, uMed: N.uMed, uTop: N.uTop, uForm: N.uForm, uCalm: N.uCalm, uPort: N.uPort, uPull: N.uPull }, ...TUBES.map((u, i) => ({ ['uTube' + i]: u }))) }))); set.mats.push(m); return m; };
      const wg = yield* wide('lob.groups', i => 2.4e-4 * FORMS.crowd('lob.groups').pos[4 * i + 3]); yield* FORMS.sort('lob.groups', wg);
      groups = lobOne(FORMS.swarm('lob.groups', yield* diveMats('lob.groups', mk), wg)); set.group.add(groups); groups.traverse(o => { if (o.isMesh) { o.renderOrder += .04; set.prime.push(o.geometry); } }); yield;   // (.04: after the ground they come in over)
      { // the roof: the nearest lobules first, one level drawn at a time
        const c = FORMS.crowd('lob.field'), D = N.uSides.value.image.data, near = new Float64Array(c.n);   // (near: how far the nearest of a lobule is from the focus, 0 in our own)
        for (let i = 0; i < c.n; i++) { if (i % 256 === 255) yield; let r = 1e9, a = 0, b = 0; for (let k = 0; k < 8; k++) { const p = 32 * c.pos[4 * i + 1] + 4 * k, q = 32 * c.pos[4 * i + 1] + 4 * ((k + 1) % 8), x = c.pos[4 * i] + D[p], z = c.pos[4 * i + 2] + D[p + 1], X = D[q] - D[p], Y = D[q + 1] - D[p + 1], l = X * X + Y * Y, t = l > 1e-9 ? Math.min(1, Math.max(0, -(x * X + z * Y) / l)) : 0, e = x * Y - z * X; r = Math.min(r, Math.hypot(x + t * X, z + t * Y)); if (e > 1e-6) a++; else if (e < -1e-6) b++; } near[i] = a && b ? Math.max(0, r - .4) : 0; }
        const I = Array.from({ length: c.n }, (_, i) => i).filter(i => near[i] < 250).sort((a, b) => near[a] - near[b]), n = I.length, A = {}; yield;
        for (const [k, a, size] of [['iPos', c.pos, 4], ['iQuat', c.quat, 4], ['iTint', c.tint, 4]]) { const like = field.children[0].geometry.attributes[k], o = new a.constructor(size * n); I.forEach((i, j) => { for (let e = 0; e < size; e++) o[size * j + e] = a[size * i + e]; }); A[k] = new THREE.InstancedBufferAttribute(o, size, like.normalized); }
        A.iWin = new THREE.InstancedBufferAttribute(Float32Array.from({ length: 2 * n }, (_, i) => (i & 1 ? -99 : 9)), 2); yield;
        const u = Object.assign({}, N, { uScale: { value: 1 }, uForm: V4(0, 0, 0, 0), uCalm: V2(0, 1e-3), uRing: V2(13, 1), uCap: V4(1e6, 0, 0, 0), uPix: { value: 1 }, uFront: { value: -1e6 }, uWall: { value: new THREE.Vector3() }, uBlood: { value: new THREE.Vector3() }, uDeep: { value: new THREE.Vector3() }, uKey: { value: new THREE.Vector3() }, uFillB: { value: new THREE.Vector3() }, uShare: { value: 1 }, uClose: V2(1e3, 2e3), uRoofed: { value: 1 } }); u.uLamp = u.uKey;
        roof = { far: Float64Array.from(I, i => near[i]), u, bend: { value: new THREE.Vector2(6, 13) }, all: [], on: null, n: 0 };
        for (const l of LOB_ROOF.LEVELS) { const t = FORMS.geo('lob.tile', l), g = new THREE.InstancedBufferGeometry(); { const q = t.index.array.slice(); for (let i = 0; i < q.length; i += 3) { const a = q[i]; q[i] = q[i + 1]; q[i + 1] = a; } g.setIndex(new THREE.BufferAttribute(q, 1)); }   // (upside down: each triangle turned round)
          for (const k in t.attributes) g.setAttribute(k, t.attributes[k]); for (const k in A) g.setAttribute(k, A[k]); g.userData = Object.assign({}, t.userData, { leave: null }); g.boundingSphere = t.boundingSphere; g.instanceCount = 0;
          const m = LOB_THIN(LOB_EDGE.on1(D3.mat('dry', { geo: t, crowd: true, cut: 'ride', move: LOB_MOVE, body: LOB_BODY, uniforms: u }), roof.bend)); m.defines.D3_GROWN = 1; const o = new THREE.Mesh(g, m); o.name = 'lob.roof ' + l; o.frustumCulled = false; o.visible = false; o.renderOrder = .06; set.mats.push(m); set.group.add(o); set.prime.push(g); roof.all.push(o); yield; } }
      cells = yield* diveOf(D3_CELLS(set, K, F, N)); floor = N.floor;
    },
    update(S, t) {
      const Z = S.dz, s = U0 * 2 / Math.pow(10, Z) * CELL_WIN.wide(Z), on = Z < FROM && Z > TO && !(DIVE.ar && Z < BARE); field.visible = on; LOB_EDGE.at(Z); LOB_GLEAM.at(Z);   // (BARE: the piece in AR is solid cells all over by then; wide: near our cell all is drawn wider about the focus, the painted ground with the cells that stand on it)
      N.uScale.value = s;
      { const M = N.uMed.value, w = D3.u.uMed.value.w, k = w ? 0 : AROUND.dusk(Z), [r, g, b] = AROUND.RED; M.copy(D3.u.uMed.value).lerp(RED4.set(r, g, b, w), k); N.uTop.value.copy(D3.u.uTop.value).lerp(RED3.set(r, g, b), k); }   // (what is far off goes over into the air the liver's far wall wears, sets/around.js)
      const R = cutR(Z) / U0 * s, H = Math.pow(10, Z) / 2 / 370 * 1e6; N.uRing.value.set(Math.min(R, PL.lob.reach(Z)), 1);   // (nothing past where the air has closed, so that a large triangle's own haze is right there)
        // (H: um a pixel at the focus)
      const amp = Math.min(.5, .1 / s * sm(-1.5, -1.75, Z)) * (1 - .85 * sm(-2.5, -3.2, Z));
      N.uForm.value.set(amp, .25 * amp, .27 * sm(-1.6, -1.95, Z) * (1 - .9 * sm(-2.05, -3.0, Z)), 13);
      N.uSink.value = amp + .02 - 3.3;
      { const a = Math.max(.15 * sm(-2.2, -2.6, Z), 8.0 * s * sm(-2.6, -3, Z)); N.uCalm.value.set(a, a + .01 + 1.4 * sm(-2.2, -2.9, Z)); }
            BLOOD.value.copy(THINB).lerp(DEEPB, sm(-2.5, -3.15, Z)).lerp(NEARB, sm(-3.0, -3.5, Z));
      { const h = dc + .2 * Math.pow(10, Z); { const k = sm(-1.36, -1.6, Z); N.uCapsule.value.set(1 - .1 * k, 1 - .3 * sm(-1.35, -1.7, Z), (1 - .25 * k) / (1 - .1 * k)); } N.uCap.value.set(Math.max(1e-3, R), 1 - sm(-2.3, -2.6, Z), -1.9 + 5.4 * sm(-1.52, -2.04, Z) + 60 * sm(-1.92, -2.3, Z), .5 * Math.pow(10, Z) / h); }
      N.uGloss.value = 1 - sm(-1.8, -2.2, Z);
      { const e = Z > -1.94; N.uPlain.value = e ? 1 - sm(-1.72, -1.94, Z) : sm(-1.94, -2.12, Z); N.uDeepOf.value = LOB_RAMP.at(Z); for (const [i, o] of field.children.entries()) o.material = (e ? early : late)[i]; }   // (no channel is wider than a pixel till then)
      N.uChan.value.set(0, 0, 0, .42); N.uRoofed.value = DIVE.ar ? 1 - sm(BARE + .12, BARE, Z) : 1;
      WALLS.value.copy(WALLA).lerp(WALLB, sm(-2.0, -2.8, Z)).lerp(WALLC, sm(-2.95, -3.4, Z) * (DIVE.xr ? 1.5 : 1)); N.uPix.value = H / 3.86 / CELL_WIN.wide(Z); N.uPull.value = Math.min(.05, .006 + .05 * s);   // (red-brown as the organ is, rosier from near, and the solid cells' own tone where those stand)
      N.uRed.value.set(.24 - .24 * sm(-3.05, -3.4, Z), 52360 * 2.5e-5 * t % 6.2831853);
      overhead(Z, s);
      groups.visible = on && Z < -1.95; if (floor) floor.visible = on && Z < -1.6 && FORMS.trim(floor, Z) > 0; wells.visible = on && Z < -2.25; if (on) { lobAt(field, Z); if (wells.visible) lobAt(wells, Z); if (Z < -2.95) for (let l = 0; l < 2; l++) D3.melting(field.children[l].material, true);   // (it lies over the solid cells and lets them through)
        if (groups.visible) { for (const o of groups.children) o.material.transparent = !!o.material.userData.d3.melts; lobAt(groups, Z); for (const o of groups.children) o.material.transparent = true; } }   // (the islands' soft edges after the ground too, which blends while its levels change: or in AR your room shows in them)
      cells.update(S, t);
    },
    load(Z) { return (field && Z < FROM && Z > TO ? [{ family: 'dry', name: 'lob.field', share: Math.min(.75, .05 * Math.pow(10, 2.2 * (FROM - Z))) * (cells ? 1 - cells.share(Z) : 1), over: 1.15, ops: D3.ops(field.children[0].material).f }] : []).concat(roof && roof.on ? [{ family: 'dry', name: 'lob.roof', share: .34, over: 1.05, ops: D3.ops(roof.on.material).f }] : []).concat(cells ? cells.load(Z) : []); },
    counts(Z) {
      const c = cells ? cells.counts(Z) : { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!field) return c;
      const on = Z < FROM && Z > TO && !(DIVE.ar && Z < BARE), w = D3.px([0, .4, 0], 2e-3 / Math.pow(10, Z));
      if (on && Z < -2.95) c.glass++;   // (the painted ground over the solid cells)
      if (on) { for (const g of [field, wells, groups]) if (g.visible) { c.draws += g.draws; c.tris += g.tris; } if (floor && floor.visible) { c.draws++; c.tris += lobTris(floor); } if (roof && roof.on) { c.draws++; c.tris += roof.n * lobTris(roof.on); if (roof.on.material.transparent) c.glass++; } }
      const say = (name, w, on) => { const st = FORMS.stats(name), l = st.px.findIndex(q => w >= q); c.models.push({ name, px: w, level: on ? (l < 0 ? st.px.length - 1 : l) : -1, levels: st.px.map((q, i) => ({ px: q, tris: st.tris[i] })), here: on }); };
      say('lob.tile', w, on); if (groups) say('lob.group', D3.px([0, .4, 0], 2.4e-4 * 2 / Math.pow(10, Z)), on && groups.visible); return c;
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const q = Math.pow(10, L - Z), F = dqRot(DIVE.Q.lobule, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * q, q, view); },
  });
};
