// All the way in 3, lobule (S6): the liver as the cutting plane opens it. A carved, wet landscape of lobules, each about a
// millimetre across: channels full of blood run from the vessels at its corners in to a vein in its middle. The models are
// data/tissue.bin (src/models/tissue.mjs), in tenths of a millimetre from the focus; the cells beside the focus are cells.js.
//   lob.field   2,500 copies of one unrolled lobule: each corner of a copy asks the table uSides for its own lobule's outline, so
//               neighbours share their borders to the digit and no two are alike. Channels and cells are worked out for each pixel
//               from two pictures: lob.slope says how the ground tilts and how far the next channel's edge is, lob.plan what lies
//               there. Channels are at least so many pixels wide, and so never crawl or shimmer
// Its scale: everything rides in the plane, laid by uScale; the relief is a share of the view at first and the true one at the end.
const LOB_UM = .01, LOB_V0 = .12, LOB_VEIN = .65, LOB_ROWS = 2600;
// iPos: the middle's x, the lobule's number (its row in uSides), z; iQuat: turn and flip of its pattern, how deep it sits, its vein's
// size; iTint: tone; a: which pattern it wears, in fifths (1: our own lobule's, laid out flat; 2 to 4: three others, unrolled). uForm:
// how far the border falls, how unequal the tops are, how deep the vein is (units), how deep a channel is (um); uCalm: the relief goes
// near the focus, inside x to y units
const LOB_MOVE = LOB_RIM + `
uniform highp sampler2D uSides; uniform highp vec4 uForm; uniform highp vec3 uBox; uniform highp vec2 uCalm; uniform vec3 uWall, uPale, uDeep, uKey, uBodySky, uBodyRim, uBodyA, uBodyB, uKeyC, uFillA, uFillB, uWrapA, uWrapB; uniform vec2 uWrap; uniform vec4 uStrip; uniform sampler2D uSkin; uniform highp vec3 uSeat; uniform highp float uPix;
varying highp vec4 vUvs; varying vec4 vWay, vLob, vHalf; varying float vIsle;
uniform highp vec2 uRing, uRed;
vec3 lobSide(float a, float row) {
  float k = floor(a), y = (row + 0.5) / ${LOB_ROWS.toFixed(1)}; vec4 p = texture(uSides, vec2((k + 0.5) * 0.125, y)), q = texture(uSides, vec2((k + 1.5) * 0.125, y));
  a -= k; vec2 d = q.xy - p.xy; float l = length(d); return vec3(mix(p.xy, q.xy, a), a < 0.5 ? a * l / max(p.z, 0.35) : (1.0 - a) * l / max(q.z, 0.35));   // (z: how far along the border from the nearer island, in its size)
}
// (the skin over a place as liver.js draws it, light and all: that is wet and lies in the body's own light (BODY_FAR), this ground is dry, so its gloss is worked out here, a corner at a time)
vec3 lobSkin(vec2 c, vec3 n, vec3 V) {
  vec3 t = texture(uSkin, c * ${(1 / 600).toFixed(7)} + 0.5).rgb, H = normalize(V + uKey), R = n * (2.0 * max(dot(n, V), 0.0)) - V; float nl = dot(n, uKey), nh = dot(n, H), z = nh * nh * -0.852 + 1.0, e = 1.0 - max(dot(n, V), 0.0); e *= e; e *= e;
  vec3 spec = (uKeyC * (min(0.0161 / (z * z), 4.0) * max(nl, 0.0) * uCapsule.y) + uBodySky * ((0.04 + 0.5 * e) * (1.0 + 6.6 * clamp(1.0 - abs(dot(R, uStrip.xyz) - uStrip.w) / 0.35, 0.0, 1.0) * clamp(R.y * 1.4, 0.0, 1.0)))) * 0.15 + uBodyRim * e;
  return 2.0 * (t * t * uCapsule.x * vec3(1.0, uCapsule.z, 1.0) * (uKeyC * clamp(nl * uWrapA + uWrapB, 0.0, 1.0) * uCapsule.y + uBodyA + uBodyB * n.y) + spec) / (uKeyC * clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0) + uFillA + uFillB * n.y);
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float a = p.x, v = p.z, kind = floor(iTint.a * 5.0 + 0.5); vec3 e = lobSide(a, at.y);
  // (a border bends at its middle, the same way for both its sides; not our own lobule's, nor where the coarser copies begin, which have no corner there)
  { float m = fract(a), k = 1.0 - abs(2.0 * m - 1.0); vec2 o = at.xz + lobSide(floor(a) + 0.5, at.y).xy, b = o * uScale; k *= smoothstep(8.0, 10.5, length(o + vec2(3.4, 0.0))) * smoothstep(780.0, 1040.0, 14280.0 * uScale / length(vec3(b.x, uPlane, b.y) - uSeat)); k *= texture(uSides, vec2((floor(a) + 0.5) * 0.125, (at.y + 0.5) / ${LOB_ROWS.toFixed(1)})).w; e.xy += k * 0.42 * vec2(sin(o.y * 0.9 + 2.0 * sin(o.x * 0.7)), sin(o.x * 1.1 + 1.7 * sin(o.y * 0.6))); }
  float R = length(e.xy), w = ${LOB_VEIN.toFixed(2)} * 2.0 * iQuat.w; vec2 u = e.xy / R;
  float t = max(v - ${LOB_V0}, 0.0) * ${(1 / (1 - LOB_V0)).toFixed(5)}, r = v < ${LOB_V0} ? w * v * ${(1 / LOB_V0).toFixed(4)} : mix(w, R, t);
  vec2 c = at.xz + u * (r + (v > 0.995 ? 0.0006 / uScale * length(vec3(at.x * uScale, uPlane, at.z * uScale) - uSeat) : 0.0));   // (most of a pixel over its border: two that touch may be cut up differently, and what is under them would glint through)
 float calm = smoothstep(uCalm.x, uCalm.y, length(c) * uScale), f = uForm.x * calm, g = max(0.0, t * 1.42857 - 0.42857);
  c *= min(1.0, (uRing.x + 0.6) / (length(c) * uScale + 1e-6)); float past = max(0.0, length(c) * uScale - uRing.x), skin = lobRim(c), own = 1.0 - skin; f *= own; calm *= own;   // (past: how far under the skin round the cut, whose dome it follows down, a little further off where copies are just coming in, or they would blend over it)
  // (the vein: a floor, a wall, a lip a little over the ground round it)
  float x = vKind.x > 1.5 ? 0.0 : clamp((0.985 - r / w) * 2.6, 0.0, 1.0), deep = x * x * (3.0 - 2.0 * x) * own, y = (r / w - 1.03) * 9.0, lip = exp(-y * y) * own;
  g *= g * (3.0 - 2.0 * g); p = vec3(c.x - at.x, f * g + (0.35 + (past * uCap.w * (1.08 * uRing.x + 0.55 * past) + 0.04 * smoothstep(0.10, 0.22, past)) / uScale) * skin + uForm.y * calm * iQuat.z * (1.0 - g) + uForm.z * deep - uForm.z * 0.022 * lip, c.y - at.z);
  float s = uForm.z * (15.6 * x * (1.0 - x) * own - 0.4 * lip * y) / w; vec2 swell = u * (max(t * 1.42857 - 0.42857, 0.0) * (1.0 - max(t * 1.42857 - 0.42857, 0.0)) * 8.57 * (f - uForm.y * calm * iQuat.z) / max(R - w, 3.2)); n = normalize(vec3(swell.x - u.x * s, 1.0, swell.y - u.y * s) + vec3(c.x, 0.0, c.y) * (uScale * uCap.w * skin));
  vec3 W = vec3(c.x * uScale, uPlane, c.y * uScale), S = uSeat - W; float far = length(S); vec2 look = -uForm.w * S.xz / max(S.y, 0.4 * far), side = vec2(-u.y, u.x);
  float isle = texture(uSides, vec2((floor(a + 0.5) + 0.5) * 0.125, (at.y + 0.5) / ${LOB_ROWS.toFixed(1)})).z;   // (0: none there; what is added then ends half way along the side, where its neighbour may have one)
  vHalf.xyz = normalize(S / far + uKey + 0.12 * vec3(sin(uRed.y + 1.9 * c.y * uScale), 0.0, sin(uRed.y + 2.3 * c.x * uScale + 1.0))) * ((0.9 - 0.64 * deep) * own);   // (the gleam drifts a little, as on something wet that breathes; what it is scaled by is its strength, to the eighth)
  vIsle = vKind.x > 0.5 ? 9.0 : length(vec2(e.z, (R - r) * 1.25 / max(0.35, isle))) + (isle < 0.01 ? 6.0 * abs(2.0 * fract(a) - 1.0) : 1.0 - smoothstep(16.0, 36.0, 3427.0 * isle * uScale / far));   // (under a far island the ground stays whole: its edge is a share of a pixel, and one would see through it)
  if (kind < 1.5) { vWay = vec4(1.0, 0.0, 0.0, 1.0); vUvs.xy = (c * 100.0 - uBox.xy) / uBox.z; vUvs.zw = look / uBox.z; }
  else {
    float o = kind == 3.0 ? 1.0 : -1.0; vWay = vec4(u, side * iQuat.y);
    vUvs = vec4(iQuat.y * a * 0.125 + iQuat.x, 1.0 + 0.25 * (kind - 2.0) + 0.25 * clamp(o < 0.0 ? 1.0 - v : v, 0.006, 0.994), iQuat.y * dot(look, side) / (628.0 * max(r, w)), o * dot(look, u) * ${(0.0025 * (1 - LOB_V0)).toFixed(6)} / (R - w));
  }
  vWay *= 1.15 * (1.0 - 0.8 * deep) * own; vUvs.yw *= ${(1024 / 1792).toFixed(6)};
  vLob.x = 9.0 * clamp(1.2 * S.y / far, 0.28, 1.0) / max(far * uPix, 0.17); vLob.y = smoothstep(3.0, 8.0, vLob.x); vHalf.w = 0.5 + 0.25 * vLob.x; vLob.z = 0.12 + 0.88 * own; vLob.w = 0.5 - 0.5 * vLob.z;   // (under the skin the pattern is a breath)
    // (seen along the ground a channel's edge is softer: it would crawl in steps)
  float rim = smoothstep(0.55, 1.0, t), even = 0.5 + 0.5 * sin(c.x * 0.41 + 1.9 * sin(c.y * 0.23)) * sin(c.y * 0.37 + 1.7 * sin(c.x * 0.19 + 1.0)); vec3 tone = uWall * mix(1.62 + 0.6 * iTint.r, 1.45 + 0.5 * even, rim);   // (a border is plain here and hardly there, the same for both its sides)
  tone.gb *= mix(vec2(1.05 - 0.10 * iTint.r, 0.95 + 0.12 * fract(iTint.r * 7.0)), vec2(1.0), rim);   // (each lobule's own: browner towards its middle, some rosier)
  vCol.rgb = mix(mix(tone, 2.0 * uPale, 0.7 * lip), 2.0 * mix(uPale, uDeep, min(1.0, deep * 1.6)), smoothstep(0.0, 0.25, deep)); if (skin > 0.0) vCol.rgb = mix(vCol.rgb, lobSkin(c, n, S / far), skin);
  vCol.a = 1.0;
  vBake.x = 1.0 - 0.45 * deep - 0.22 * g * smoothstep(0.0, 0.6, f); vKind.y = uRing.y * (1.0 - 0.7 * deep); at.y = 0.0; q = vec4(0.0, 0.0, 0.0, 1.0);
}`;
// uChan: what is added to the way to a trunk's or branch's edge, and to any channel's (in 32 um; less: drawn wider, 2: not shown yet);
// z: the cells that stand as solids (cells.js) from this number on are left out of their ground (9: none yet); w: how light the blood is along a bank at the least. uRed: how far the
// pattern in the blood of the true channels shows; its way, and the drift of the gleam. The channels are painted deep: where one looks into them the picture is moved along the way one looks, so that the
// near bank hides a part of the blood and the far one shows its wall. Light: the kit's dry one, which leaves room for the pictures, with one
// lobe of the key as sheen (the wet family would cost 70 more a pixel)
const LOB_BODY = `
uniform sampler2D uPlan, uSlope; uniform highp vec4 uChan; uniform vec3 uBlood;
varying highp vec4 vUvs; varying vec4 vWay, vLob, vHalf; varying float vIsle;
void d3Body(inout Surf s, vec3 L) {
  vec4 g = texture(uSlope, vUvs.xy); float c = mix(g.b, clamp(vHalf.w - g.a * vLob.x, 0.0, 1.0), vLob.y) * vLob.z;
  vec4 t = texture(uPlan, vUvs.xy + vUvs.zw * c);
  if (t.b > uChan.z || vIsle < 0.5) discard;   // (there stand the cells themselves, or an island with its vessels)
  s.N.xz += vWay.xy * (g.r - 0.5) + vWay.zw * (g.g - 0.5);
  s.alb = (t.rgr * vLob.z + vLob.w) * mix(s.alb, uBlood * clamp(vHalf.w - t.a * vLob.x, uChan.w, 0.88), c);
  float h = dot(s.N, vHalf.xyz); h *= h; h *= h; h *= h; s.glow = s.alb * h;
}`;

// the larger vessels, cut along (lob.vessels): drawn before the ground, then lob.mouths holds the ground off where they are open: it colours nothing
// and stands a hair nearer to each eye (uPull) along its own line of sight, so that what is missing lies in the same place for both. Where the liver's skin is
// still over them, or where they are but a few pixels wide, they are closed: drawn in to their middle line (vUv: the way from there; vKind.w: half as wide, quarter millimetres)
const LOB_VESSEL = LOB_RIM + `
uniform highp vec4 uForm; uniform highp vec2 uCalm, uRing; uniform highp float uPull; uniform highp vec3 uSeat;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec2 off = (vUv - 0.5) * 16.0, m = p.xz - off; float s = lobRim(m), far = length(vec3(m.x * uScale, uPlane, m.y * uScale) - uSeat), px = vKind.w * 5.0 * 1428.0 * uScale / far * min(1.0, 1.6 * (uSeat.y - uPlane) / far), k = (1.0 - smoothstep(0.1, 0.8, s)) * smoothstep(1.5, 5.0, px), b = smoothstep(12.0, 70.0, px); vKind.w = 0.0; if (uPull > 0.0) k *= smoothstep(0.35, 1.0, k);   // (what holds the ground off is narrower than a vessel that closes: never a gap beside it)
  vBake.x *= 0.7 + 0.3 * b; vKind.y *= 0.15 + 0.85 * b; n = normalize(mix(vec3(0.0, 1.0, 0.0), n, 0.25 + 0.75 * b)); vCol.rgb = mix(vCol.rgb, mix(vCol.rgb, vec3(0.24, 0.045, 0.055), 0.65), 1.0 - b);   // (a few pixels wide: one soft dark red line, no shine and no pale edges that glitter)
  p.xz = m + off * k; p.xz *= min(1.0, (uRing.x + 0.6) / (length(p.xz) * uScale + 1e-6));
  p.y = p.y * k + 0.35 * s + uForm.x * smoothstep(uCalm.x, uCalm.y, length(p.xz) * uScale) * 0.55 * (1.0 - s) + (uPull > 0.0 ? 0.0 : 4.0 * (1.0 - smoothstep(0.0, 0.12, k)));   // (closed: under the ground)
  { float past = max(0.0, length(p.xz) * uScale - uRing.x); p.y += past * uCap.w * (1.08 * uRing.x + 0.55 * past) / uScale; }   // (and under the liver's skin round the cut, as the ground is)
}`, LOB_PULLED = m => { m.vertexShader = m.vertexShader.replace(/}\s*$/, '  gl_Position.z += projectionMatrix[3][2] * uPull;\n}\n'); return m; };

// an island of vessels: drawn out one way or the other (iTint.g), its colours a picture, its hollows (uPort's alpha) left out; in
// them a tube each (vKind.x: which), laid where uTube0 to 4 say for the set of vessels it has (iTint.b, in fifths): [x, z, radius, wall]
const LOB_PORT = `
uniform highp vec4 uForm; uniform highp vec2 uCalm; uniform highp float uPull; uniform highp mat4 uTube0, uTube1, uTube2, uTube3, uTube4;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = floor(iTint.b * 5.0 - 0.5), i = vKind.x; int v = int(k); vCol.rgb = aCol.rgb * aCol.rgb * iTint.r;
  if (i > 0.5 && i < 5.5) {
    vec4 T = i < 1.5 ? uTube0[v] : i < 2.5 ? uTube1[v] : i < 3.5 ? uTube2[v] : i < 4.5 ? uTube3[v] : uTube4[v];
    vec2 a = normalize(p.xz + 1e-5); float c = T.x * 9.0, o = T.z * 3.0 * (1.0 + (T.z > 0.2 ? 0.1 : 0.05) * ((2.0 * a.x * a.x - 1.0) * cos(c) - 2.0 * a.x * a.y * sin(c)));
    p = vec3(T.xy + p.xz * o, p.y * max(o, 0.35)).xzy; p.y += 0.045;
  }
  p.xz *= vec2(1.41421 * iTint.g, 0.70711 / iTint.g); vUv = (vUv + vec2(mod(k, 2.0), floor(k * 0.5))) * 0.5;
  // (a few pixels wide, near the horizon, it is as dark as the ground round it: a pale dot would glitter)
  float px = 3427.0 * at.w * uScale / length(vec3(at.x * uScale, uPlane, at.z * uScale) - uSeat); if (i > 0.5) p.y *= smoothstep(16.0, 36.0, px); vCol.rgb *= mix(vec3(0.74, 0.52, 0.50), vec3(1.0), smoothstep(14.0, 90.0, px)); vKind.y *= smoothstep(10.0, 40.0, px); if (i > 0.5) vCol.rgb = mix(vec3(0.26, 0.09, 0.09), vCol.rgb, smoothstep(12.0, 90.0, px));
  p.y += uForm.x * smoothstep(uCalm.x, uCalm.y, length(at.xz) * uScale) * 0.9 / at.w;
}`;
const LOB_PORT_BODY = `
uniform sampler2D uPort;
void d3Body(inout Surf s, vec3 L) { vec4 t = texture(uPort, vUv); if (vKind.x < 0.5) { d3Cov *= d3Edge(t.a - 0.5); if (d3Cov <= 0.0) discard; s.alb *= t.rgb * t.rgb; } }`;

// what is over you: the same tissue from beneath, dim and out of focus, the light coming through where the key stands. Hung at the end of all depth, always the same way off: it
// does not grow as you fall. uVault: how much of it there is; at 0, and along the horizon, it is the air's own colour. Not in AR: there your room is over you
const LOB_VAULT = `
uniform highp float uVault; uniform vec3 uKey;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec3 D = normalize(p); float k = max(dot(D, normalize(uKey)), 0.0); k *= k; vUv = D.xz * (0.42 / (D.y + 0.30));
  vCol.rgb = vec3(0.150, 0.040, 0.038) * (uVault * smoothstep(0.03, 0.62, D.y)) + vec3(0.34, 0.105, 0.075) * (uVault * smoothstep(0.02, 0.35, D.y) * k * k * k);
  p = vec3(D.x, 0.0, D.z) * (12.0 / uScale); p.y = -D.y * 12.0 / uScale;
}`, LOB_VAULT_BODY = `
uniform sampler2D uOver;
void d3Body(inout Surf s, vec3 L) { float t = texture(uOver, vUv).r; s.alb = vec3(0.0); s.glow = vFar.rgb + vCol.rgb * (t * t * 3.0); }`;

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
  return i => at(i, P[1]) || (P.length > 3 ? .5 * at(i, P[2]) : 0) || 1e-9;   // (right for the second level; the finest comes a little early, so its limit is set high)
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
  const N = { uScale: { value: 1 }, uField: { value: 1e6 }, uGone: { value: 1e4 }, uSides: { value: null }, uPlan: { value: null }, uSlope: { value: null }, uPort: { value: null }, uForm: V4(0, 0, 0, 0), uCalm: V2(0, 1e-3), uRing: V2(-1, 1), uCap: V4(1, 0, 0, 0), uCapsule: { value: new THREE.Vector3() }, uSkin: { value: null }, uPull: { value: 0 }, uVault: { value: 0 }, uSink: { value: 0 }, uChan: V4(0, 0, 9, .3), uBox: { value: new THREE.Vector3() }, uPix: { value: 1 }, uRed: V2(1, 0), uWall: WALLS, uBlood: BLOOD, uDeep: V3('#520e18'), uPale: V3('#a05c56') };
  { const m = { uniforms: { uFillA: 1, uFillB: 1, uSky: 1, uRim: 1 } }; BODY_FAR.own([m]); Object.assign(N, { uBodyA: m.uniforms.uFillA, uBodyB: m.uniforms.uFillB, uBodySky: m.uniforms.uSky, uBodyRim: m.uniforms.uRim }); }
  const TUBES = [0, 1, 2, 3, 4].map(() => ({ value: new THREE.Matrix4() }));
  let field = null, groups = null, floor = null, cells = null, vault = null, trees = [];
  function* sides() {   // the outlines as a picture of numbers: a row a lobule, its eight points (and the first again) from its middle, units, how large the island at it is (0: none), whether the side after it may bend
    const c = FORMS.crowd('lob.sides'), d = new Float32Array(4 * 9 * LOB_ROWS);
    for (let i = 0; i < c.n; i++) { if (i % 256 === 255) yield; const row = c.pos[4 * i], k = c.pos[4 * i + 1]; for (let j = 0; j < 2; j++) for (const o of k + j ? [k + j] : [0, 8]) { const at = 4 * (9 * row + o); d[at] = c.quat[4 * i + 2 * j] / 32767 * 12.8; d[at + 1] = c.quat[4 * i + 2 * j + 1] / 32767 * 12.8; d[at + 2] = 1.6 * c.tint[4 * i + j] / 255; } }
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
      const wide = function* (name, size) { const q = lobWide(name, U0, size), w = new Float64Array(FORMS.crowd(name).n); for (let i = 0; i < w.length; i++) { if (i % 64 === 63) yield; w[i] = q(i); } return i => w[i]; };
      const wf = yield* wide('lob.field', i => (i ? 1e-3 : 3e-3)); yield* FORMS.sort('lob.field', wf);
      field = lobOne(FORMS.swarm('lob.field', yield* diveMats('lob.field', l => { const m = D3.mat('dry', { geo: FORMS.geo('lob.tile', l), crowd: true, cut: 'ride', move: LOB_MOVE, body: LOB_BODY, uniforms: Object.assign({}, N) }); set.mats.push(m); return m; }), wf));
      set.group.add(field); field.traverse(o => { if (o.isMesh) set.prime.push(o.geometry); }); yield;
      const mk = l => { const m = LOB_PULLED(D3.mat('wet', { geo: FORMS.geo('lob.group', l), crowd: true, cut: 'ride', grain: false, soft: true, move: LOB_PORT, body: LOB_PORT_BODY, uniforms: Object.assign({ uScale: N.uScale, uField: N.uField, uGone: N.uGone, uForm: N.uForm, uCalm: N.uCalm, uPort: N.uPort, uPull: N.uPull }, ...TUBES.map((u, i) => ({ ['uTube' + i]: u }))) })); set.mats.push(m); return m; };
      const wg = yield* wide('lob.groups', i => 2.4e-4 * FORMS.crowd('lob.groups').pos[4 * i + 3]); yield* FORMS.sort('lob.groups', wg);
      groups = lobOne(FORMS.swarm('lob.groups', yield* diveMats('lob.groups', mk), wg)); set.group.add(groups); groups.traverse(o => { if (o.isMesh) { o.renderOrder += .04; set.prime.push(o.geometry); } }); yield;   // (.04: after the ground they come in over)
      for (const [name, pull, order] of [['lob.mouths', .03, -.06], ['lob.vessels', 0, -.05], ['lob.mouths', .03, -.04]]) {   // (first the mouths' own dark red with no depth, so that a vessel's end or a closed one never shows what is behind the liver; then the vessels; then the mouths' depth alone)
        const g = FORMS.geo(name, 0), m = LOB_PULLED(D3.mat('wet', { geo: g, cut: 'ride', grain: false, move: LOB_VESSEL, uniforms: { uScale: N.uScale, uField: N.uField, uGone: N.uGone, uForm: N.uForm, uCalm: N.uCalm, uRing: N.uRing, uCap: N.uCap, uCapsule: N.uCapsule, uPull: { value: pull } } })), o = new THREE.Mesh(g, m);
        o.name = name; o.frustumCulled = false; o.renderOrder = order; m.colorWrite = order < -.045; m.depthWrite = order > -.055; set.mats.push(m); set.group.add(o); set.prime.push(g); trees.push(o); yield;
      }
      { const g = FORMS.geo('lob.vault', 0), m = D3.mat('dry', { geo: g, cut: 'ride', move: LOB_VAULT, body: LOB_VAULT_BODY, uniforms: { uScale: N.uScale, uField: { value: 1e6 }, uGone: { value: 1e4 }, uVault: N.uVault, uOver: { value: plain('lob.vault') } } }); m.uniforms.uOver.value.wrapT = THREE.RepeatWrapping;
        m.vertexShader = m.vertexShader.replace(/}\s*$/, '  gl_Position.z = gl_Position.w * 0.99999;\n}\n'); vault = new THREE.Mesh(g, m); vault.name = 'lob.vault'; vault.frustumCulled = false; vault.renderOrder = .06; set.mats.push(m); set.group.add(vault); set.prime.push(g); yield; }
      cells = yield* diveOf(D3_CELLS(set, K, F, N)); floor = N.floor;
    },
    update(S, t) {
      const Z = S.dz, s = U0 * 2 / Math.pow(10, Z), on = Z < FROM && Z > TO; field.visible = on;
      N.uScale.value = s;
      const R = cutR(Z) / U0 * s, H = Math.pow(10, Z) / 2 / 370 * 1e6; N.uRing.value.set(Math.min(R, PL.lob.reach(Z)), 1);   // (nothing past where the air has closed, so that a large triangle's own haze is right there)
        // (H: um a pixel at the focus)
      const amp = Math.min(.5, .1 / s * sm(-1.5, -1.75, Z)) * (1 - .85 * sm(-2.5, -3.2, Z));
      N.uForm.value.set(amp, .25 * amp, Math.min(.16 / s, 2.2) * sm(-1.85, -2.25, Z), 8.6);
      N.uSink.value = amp + .02 - 3.3;
      { const a = Math.max(.15 * sm(-2.2, -2.6, Z), 8.0 * s * sm(-2.6, -3, Z)); N.uCalm.value.set(a, a + .01 + 1.4 * sm(-2.2, -2.9, Z)); }
            BLOOD.value.copy(THINB).lerp(DEEPB, sm(-2.5, -3.15, Z)).lerp(NEARB, sm(-3.0, -3.5, Z));
      { const h = dc + .2 * Math.pow(10, Z); { const k = sm(-1.36, -1.6, Z); N.uCapsule.value.set(1 - .1 * k, 1 - .3 * sm(-1.35, -1.7, Z), (1 - .25 * k) / (1 - .1 * k)); } N.uCap.value.set(Math.max(1e-3, R), 1 - sm(-2.3, -2.6, Z), -.95 + 1.75 * sm(-1.54, -1.95, Z), .5 * Math.pow(10, Z) / h); }
      N.uChan.value.set(1, -8 / 32, 9, .42 + .22 * sm(-3.1, -3.6, Z));
      WALLS.value.copy(WALLA).lerp(WALLB, sm(-2.0, -2.8, Z)).lerp(WALLC, sm(-2.95, -3.4, Z) * (DIVE.xr ? 1.5 : 1)); N.uPix.value = H / 3.86; N.uPull.value = Math.min(.05, .006 + .05 * s);   // (red-brown as the organ is, rosier from near, and the solid cells' own tone where those stand)
      N.uRed.value.set(.24 - .24 * sm(-3.05, -3.4, Z), 52360 * 2.5e-5 * t % 6.2831853);
      N.uVault.value = DIVE.xr && !DIVE.ar ? sm(-1.95, -2.3, Z) * (1 - sm(-3.95, -4.25, Z)) : 0; vault.visible = N.uVault.value > 0;   // (from the page nothing looks up)
      groups.visible = on && Z < -1.95; for (const o of trees) o.visible = on && Z < -1.6 && FORMS.trim(o, Z) > 0; if (floor) floor.visible = on && Z < -1.6 && FORMS.trim(floor, Z) > 0; if (on) { lobAt(field, Z); if (groups.visible) { for (const o of groups.children) o.material.transparent = !!o.material.userData.d3.melts; lobAt(groups, Z); for (const o of groups.children) o.material.transparent = true; } }   // (the islands' soft edges after the ground too, which blends while its levels change: or in AR your room shows in them)
      cells.update(S, t);
    },
    load(Z) { return (field && Z < FROM && Z > TO ? [{ family: 'dry', name: 'lob.field', share: Math.min(.75, .05 * Math.pow(10, 2.2 * (FROM - Z))) * (cells ? 1 - cells.share(Z) : 1), over: 1.15, ops: D3.ops(field.children[0].material).f }] : []).concat(cells ? cells.load(Z) : []); },
    counts(Z) {
      const c = cells ? cells.counts(Z) : { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!field) return c;
      const on = Z < FROM && Z > TO, w = D3.px([0, .4, 0], 2e-3 / Math.pow(10, Z));
      if (on) { for (const g of [field, groups]) if (g.visible) { c.draws += g.draws; c.tris += g.tris; } for (const o of [floor, vault, ...trees]) if (o && o.visible) { c.draws++; c.tris += lobTris(o); } } 
      const say = (name, w, on) => { const st = FORMS.stats(name), l = st.px.findIndex(q => w >= q); c.models.push({ name, px: w, level: on ? (l < 0 ? st.px.length - 1 : l) : -1, levels: st.px.map((q, i) => ({ px: q, tris: st.tris[i] })), here: on }); };
      say('lob.tile', w, on); if (groups) say('lob.group', D3.px([0, .4, 0], 2.4e-4 * 2 / Math.pow(10, Z)), on && groups.visible); return c;
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const q = Math.pow(10, L - Z), F = dqRot(DIVE.Q.lobule, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * q, q, view); },
  });
};
