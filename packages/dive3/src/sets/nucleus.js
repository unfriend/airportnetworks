// All the way in 3, the nucleus (Z -4.4 to -7.5): the envelope with its pores, opened from the top by the plane, and in it the
// chromosomes, places that fill it and lie against each other, number 4 the pale warm one: mounds of clumps of one beaded chain, channels between
// them, a dark ground. Models: models/nucleus.mjs, nucleus-chrom.mjs, nucleus-crumb.mjs (a unit the nucleus's radius, from the focus). Look: 04-cell.md, 4 and 7; notes/S8.md.
// Only the envelope's wall has the cut's material, and of it only the band the plane is in. The filling is never cut: its top goes
// down with the plane. A pore goes as a whole before the plane comes to it.
// The chromatin is one material that gets clearer: the ground wears a picture of all its clumps from above; each clump rises out of it as a relief
// that wears a picture of its own beads; near by it opens into those very beads, spools with the thread round them; then the DNA itself.
const NUC_R = 4e-6, NUC_NM = 1 / 4000, nucBand = (xr, Z) => (!xr || Z < -6.24 ? .36 : Z < -5.98 ? .2 : .12);   // (how far under the plane the wall needs the cut's material: a line of sight that enters between its skins must leave them within it; from afar sooner than close by or on a page, where you look down along the wall)
const nucSink = Z => { const x = Math.min(1, Math.max(0, (-5.45 - Z) / .30)); return x * x * (3 - 2 * x); };   // (how far the ground round the focus has sunk from the plane down to the DNA)
const nucRide = (x, z) => { const t = Math.min(1, Math.max(0, (Math.hypot(x, z) - .075) / .15)); return t * t * (3 - 2 * t); };   // (how much of the plane's height a place of the ground goes along with)
const nucH = Z => { const h = Math.min(.4 * Math.pow(10, Z) / 2, 2.27e-6) / NUC_R, d = Math.max(0, .3745 - h), x = Math.min(1, Math.max(0, (-5.22 - Z) / .34)); return h + d - d * d / (d + .195 * (1 - x * x * (3 - 2 * x)) + 1e-9); };
// (the plane over the focus, model units: PL.slab's cut. Down into the very top of the ball it comes slower than that until Z -5.56, or the opening would spring up: a plane cuts a ball's top open the faster the smaller the hole is)
// uH: that height; uDeep: how fast it gets dark under the plane; uFine: how fine a pixel is; uEye: where your eyes are (nucEye)
const NUC_U = { uH: { value: 1 }, uDeep: { value: .07 }, uFine: { value: 1e-3 }, uMid: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3() }, uThin: { value: 1e5 }, uDusk: { value: 0 }, uLip: { value: new THREE.Vector3(0, 1, .07) }, uLift: { value: 0 }, uGone: { value: 1e4 }, uSink: { value: 0 }, uNear: { value: 3.95 }, uRoom: { value: 0 }, uLast: { value: 1 }, uHaze: { value: new THREE.Vector4() }, uOpen: { value: 0 }, uFour: { value: 0 } };   // (uHaze: the look's own, but none in AR: before your room the far end of things thins out in its own colour, it does not go dark)
// All chromatin, one text; its pictures (nucGrain) hold the normal, how open a place is and, so that every outline is the beads' own, where
// something is (vKind.y: from where on: 0.5 its edge, nearer 1 only its middle). The bed (part 0) and the clumps on it (part 9) go down with
// the plane (once that is inside the wall's dome): all of it, but round the focus none (nucRide; the bed has a tenth of it in aCut.x),
// which sinks from Z -5.45 to -5.75, uSink, until the piece round the DNA stands in a hollow. Where the wall stands at that height the bed ends: what lies further out is drawn in under its inner face, and along the wall it leaves a moat, in which the pores' baskets hang.
// A clump: a net whose corners are a row of the table uForm (aCut.x: which one; nanometres), turned to face where you sit; iQuat: how it
// lies on its picture, its make (a 32nd each; from 12 on what swims in the channels), how its mound slopes (twice seven bits: light falls on it as on that), how far the wall is from a true ball there. It rises out of the
// bed, small and dark first (iPos.w below 0: born here, not only come nearer).
// A bead (part 10, aCut.x: which of its clump's) is a card on the clump's relief at that bead's own place, which wears the picture of a spool seen from where its axis points: each clump opens into
// them when a bead of it is some ten pixels wide on the screen (nucNear), one clump after the other, and the relief under them goes dull.
// A pore from afar (part 11): its own form's picture on a card.
// uLast: how much light there still is on all of it before it goes, clump by clump (from Z -6.94 to -7.1). uDusk: how far all of it round the focus has gone down into dusk behind the DNA, which the eye is to follow. uLift: the hollow's ground stays higher than the cell's own floor (PL.slab's tide) until the cell has gone
// uOpen: round you the ground opens at its end from under the DNA outwards, as everything grows that way: how far, in units (nucOpen). Its clumps go one by one along that rim, the bed is drawn back
// a little before it. (Each at a moment of its own, as on a page, where the dark hides it: before your room that was a torn cloth, and then a grey film)
const nucOpen = Z => 10 * Math.pow(Math.max(0, (-6.88 - Z) / .23), 1.15);
// a pore as the plane comes near it: how much of it there still is, all of it at once
const NUC_WHOLE = `// (what lies outside the wall goes into the dark as far off as the cell round it does, whose last pieces stand before it: sets/cell.js, reach)
float nucOut(vec3 P, float unit) { float g = uGone * uGone; return 1.0 - smoothstep(0.30 * g, 0.72 * g, dot(P, P) / (unit * unit)); }
` + 'float nucWhole(float up) { return smoothstep(0.0185, 0.031, up); }\n';
const NUC_CHROM = NUC_WHOLE + `attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine, uDusk, uLift, uSink, uNear, uRoom, uLast, uOpen, uFour; uniform vec3 uMid, uEye, uLip; uniform highp sampler2D uForm;
float nucNear(vec3 c, float s, float j) { return smoothstep(9.6 + j, 12.6 + j, uNear * s / distance(c, uEye)); }   // (j: the later the less it lies on top)
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float w = vKind.x, k = min(uH, uLip.z), tuck = 0.0, mine = 0.0, hot = 0.0, R0 = ${((4000 - 27) / 4000).toFixed(6)}, low = 0.30, blue = 0.25; vBake.zw = vec2(1.0, 0.0); vKind.y = 0.5;
  if (w > 10.5) {
    float all = at.w; at.w *= nucWhole(uH - at.y); vec3 up = d3Turn(q, vec3(0.0, 1.0, 0.0)); at.xyz += up * (all - at.w) * 0.0062; vUv = vec2(${(1 - 84 / 512).toFixed(6)}) + p.xz * ${(4000 * 168 / 148 / 512).toFixed(5)};   // (it shrinks on the wall, it does not sink into it)
    if (dot(up, at.xyz + uMid) < 0.0) { low = 0.45; blue = 0.62; } else { low = 1.0; blue = 1.0; float o = nucOut(at.xyz, uFine * 308.33); vCol.rgb *= o; vCol.a = mix(1.0, vCol.a, o); }
  } else if (w > 8.5) {
    mine = step(abs(abs(iTint.w - 0.855) - 0.095), 0.012); float row = floor(iQuat.y * 32.0 + 0.5), v = floor(iQuat.z * 32767.0 + 0.5), a = iQuat.x * 3.1415927; vec2 cell = vec2(1.0 / NUC_COLS, 1.0 / NUC_ROWS), S = (vec2(floor(v / 128.0), mod(v, 128.0)) - 63.0) / 42.0;
    float ride = smoothstep(0.075, 0.225, length(at.xz)), g = mix(1.0, ride, uSink), mo = iPos.w > 0.0 ? 1.0 : smoothstep(0.0, 0.14, iWin.x - uZ), in_ = mo;
    at.w = abs(at.w); at.y += g * min(uH, 0.335) - 0.05 * (1.0 - mo) * (1.0 - mo) - 0.045 * uDusk * (1.0 - ride); vec3 X = at.xyz + uMid, Y = normalize(vec3(0.0, 0.15, 0.0) + 0.85 * normalize(uEye - at.xyz));
    float wall = smoothstep(0.0, 0.014, R0 * (1.0 + 0.1 * iQuat.w) - 0.02 * smoothstep(0.2, 0.36, uH) * g - length(X) - 0.008); in_ *= wall; at.w *= min(1.0, 4.0 * in_) * mix(0.55, 1.0, in_); at.y -= 0.024 * (1.0 - in_) * (1.0 - in_); vCol.rgb *= mix(0.60, 1.0, mo) * mix(0.20, 1.0, wall * wall);   // (where the wall leaves it room. What has little, and what is new, comes up small out of the dark: no bright crumb)
    vec4 u = normalize(vec4(Y.z, 0.0, -Y.x, 1.0 + Y.y)), b = vec4(0.0, sin(a), 0.0, cos(a)); q = vec4(u.w * b.xyz + b.w * u.xyz + cross(u.xyz, b.xyz), u.w * b.w - dot(u.xyz, b.xyz));
    float near = row > 11.5 || iTint.w < 0.9 ? 0.0 : nucNear(at.xyz, at.w, w > 9.5 ? aCut.y : 2.0); n = d3Turn(vec4(-q.xyz, q.w), normalize(0.55 * Y + normalize(vec3(S.x, 1.0, S.y))));
    if (w > 9.5) {
      vec4 T = textureLod(uForm, (vec2(aCut.x, row) + 0.5) * cell, 0.0), B = textureLod(uForm, (vec2(aCut.x + 1.0, row) + 0.5) * cell, 0.0); float c = cos(B.x * 1.5707963), s = sin(B.x * 1.5707963), pic = floor(B.y); vec2 f = 2.0 * aUv - 1.0;
      vec4 o = vec4(0.0, s, 0.0, c); n = d3Turn(vec4(-o.xyz, o.w), n + vec3(B.z, 0.0, B.w) * 0.8); at.xyz += d3Turn(q, T.xyz * ${(1 / 4000).toFixed(6)}) * at.w; q = vec4(q.w * o.xyz + o.w * q.xyz + cross(q.xyz, o.xyz), q.w * o.w - dot(q.xyz, o.xyz));
      p = vec3(f.x, 0.0, f.y) * T.w * ${(8.4 / 5.6 / 4000).toFixed(8)}; vUv = (vec2(mod(pic, 6.0), floor(pic / 6.0)) * 56.0 + 28.0 + f * 27.0) / 512.0 + vec2(0.0, ${((512 - 112) / 512).toFixed(6)}); vKind.z = 225.0; vKind.y = mix(1.02, 0.5, near);
      float ao = (B.y - pic) * 1.0204; vBake.xy = vec2(0.10 + 0.88 * ao, 0.04 + 0.94 * ao); if (T.w < 0.1 || near < 0.02) at.w = 0.0;
    } else {
      vec4 T = textureLod(uForm, (vec2(aCut.x, row) + 0.5) * cell, 0.0), A = textureLod(uForm, (vec2(NUC_AT, row) + 0.5) * cell, 0.0);       p = T.xyz * ${(1 / 4000).toFixed(6)}; vUv = A.xy + T.xz * A.z; vKind.z = 224.0 + A.w; hot = iTint.w < 0.9 ? 1.0 : smoothstep(6.0, -26.0, T.y); vBake.xy *= mix(0.62, 1.0, smoothstep(-26.0, 16.0, T.y)) * mix(1.0, 0.80, near);
    }
    vCol.rgb *= mix(vec3(1.0), mix(mix(vec3(0.40, 0.38, 0.52), vec3(0.46, 0.36, 0.38), mine * uFour), vec3(0.62, 0.58, 0.74), uRoom), uDusk * (1.0 - 0.6 * ride));
  } else {
    mine = smoothstep(0.83, 0.89, vCol.a); hot = 1.0; float W = max(uBox1.x, max(uBox1.y, uBox1.z)), r = 10.0 * W * aCut.x, u = smoothstep(0.186, 0.008, r) * uSink, R = R0 * (1.0 + W * aCut.y) - 0.02 * smoothstep(0.2, 0.36, uH); p.y += (1.0 - r) * uLift * uSink - 0.0395 * u - 0.045 * uDusk * (1.0 - r); r = mix(1.0, r, uSink); p.y += r * min(uH, 0.335);
    // (it goes down, and into dusk, where its clumps have come up: where one is wide enough on the screen; round the focus, where a second layer of them lies under the first, under that one too)
    tuck = smoothstep(13.5, 24.0, 45.6 / distance(p, uEye)); p.y -= (0.024 + 0.066 * uSink * smoothstep(0.36, 0.22, length(p.xz))) * tuck + uRoom * 370.0 * uFine * smoothstep(5.2, 7.4, length(p.xz) / (uFine * 308.33));   // (uRoom: in AR its far end goes down behind the last clumps: they are the rim that stands before your room)
    p.xz *= max(1.0, uOpen * uFine * 308.33 / max(length(p.xz), 1e-6));
    vec2 X = p.xz + uMid.xz; float l = length(X), y = p.y + uMid.y, d = sqrt(max(R * R - y * y, 0.0)) - l, o = smoothstep(1.3, 0.1, d / k), m = o * r; tuck = max(tuck, uSink * o); p.y -= 0.8 * k * m; y -= 0.8 * k * m;
    vBake.xy *= mix(1.0, 0.22, smoothstep(2.2, 0.4, d / k) * r); d = sqrt(max(R * R - y * y, 0.0)) - l + 0.002; if (d < 0.0) p.xz += X * (d / l);
    n = normalize(n + vec3(X.x, 0.0, X.y) / l * (2.2 * m * (1.0 - m) * step(0.0, d))); vBake.w = 1.0 - smoothstep(0.35, 0.8, abs(n.y)); vKind.z = 32.0 * floor(7.0 * (1.0 - vBake.w) + 0.5) + mod(vKind.z, 32.0);
  }
  // near light, far dark and blue: what lies deep is dusk, but never nothing
  float y = at.y + d3Turn(q, p).y * at.w, e = max(exp2(-max(uH - y, 0.0) / uDeep), max(0.40 * uRoom, 0.62 * mine * uFour)); vBake.xy *= mix(low, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.50, 0.42, 1.0), vCol.rgb, blue + (1.0 - blue) * e);
  // (number 4, once it is named, is lit from inside: the deeper between its clumps, the more; the others stand back a little)
  mine *= uFour; if (w < 10.5) { vCol.rgb *= mix(vec3(1.0 - 0.25 * uFour), mix(vec3(1.40, 1.12, 0.96), vec3(2.6, 1.32, 0.66), hot), mine); vBake.xy *= 1.0 + 0.8 * mine * hot; vBake.w = max(vBake.w, (0.15 + 0.5 * hot) * mine); }
  if (w < 10.5) vCol.rgb *= uLast * mix(vec3(1.0), vec3(0.09, 0.075, 0.16), tuck * (1.0 - 0.8 * mine));
}`;
// what is thin on a pore (part 3: aFrom its own middle line, aCut.x how thick) and its lip (part 4); whole pieces of the
// wall come through here too. A thin thing is never finer than two pixels: it is drawn wider and let go into the dark by as much
const NUC_MOVE = NUC_WHOLE + `attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine, uRoom; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float W = max(uBox1.x, max(uBox1.y, uBox1.z)), w = vKind.x, px = 760.0 / distance(at.xyz, uSeat * uFine * ${(370 / 1.2).toFixed(2)}); vBake.zw = vec2(1.0, 0.0);
  float all = at.w; if (w > 2.5) at.w *= nucWhole(uH - at.y);
  if (w > 2.5 && w < 3.5) { vec3 c = d3Place(aFrom); float g = max(1.0, 1.0 / max(1e-3, aCut.x * W * at.w * px)); p = c + (p - c) * min(g, 2.5); vCol.rgb *= mix(0.45, 1.0, 1.0 / g); }
  if (w > 3.5) at.xyz += d3Turn(q, vec3(0.0, 1.0, 0.0)) * (all - at.w) * 0.0062;   // (it shrinks on the wall, it does not sink into it)
  vec3 P = at.xyz + d3Turn(q, p) * at.w; bool in_ = w > 1.5 && w < 2.5;
  if (w > 2.5) in_ = p.y < 0.0; if (in_) vCol.rgb *= vec3(1.75, 1.95, 1.4) * (1.0 + 1.5 * uRoom); else if (w > 2.5) at.w *= smoothstep(0.03, 0.30, nucOut(at.xyz, uFine * 308.33));   // (outside they are gone before the dark has all of the wall: no black crumbs on its edge)
  if (w > 0.5 && w < 2.5) vBake.xy = mix(vec2(1.0), vBake.xy, nucWhole(uH - d3Place(aFrom).y));
  // what lies deep is dark and blue, but never nothing: the bowl is full
  float e = max(exp2(-max(uH - P.y, 0.0) / uDeep), 0.45 * uRoom), f = in_ ? 0.45 : 1.0;   // (in AR no dusk: it would stand before your room as a black shape)
  vBake.xy *= mix(f, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, in_ ? 0.62 : 1.0)); if (!in_) { float o = nucOut(P, uFine * 308.33); vCol.rgb *= o; vKind.y *= o; vCol.a = mix(1.0, vCol.a, o); }
}`;
const _nucQ = new THREE.Quaternion();
const NUC_SOFT = 'void d3Body(inout Surf s, vec3 L) { float k = max(d3G.z, vBake.w); s.ao *= k; s.sun *= k; d3Cov *= d3Edge(d3G.w - vKind.y); if (d3Cov < 0.02) discard; }';   // (the picture's normal is the look's own grain; z: how open a place is, vBake.w: how little of that counts; w: how far inside the edge)
const NUC_BODY = 'void d3Body(inout Surf s, vec3 L) { s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; float k = min(1.0, 3.0 * d3G.w); s.wet *= k; s.sun *= k; }';
// the wall's own inside test. A place on the cut lies in the plane, so all is asked in the plane's own two directions, from the
// nucleus's middle: n, its height over the middle of the wall (uWav: the wall is no true ball, so how far out it stands there); nucD:
// n squared. aFrom: the pore whose shade a place lies in, which goes with it before the plane is there
const NUC_CUTMOVE = NUC_WHOLE + `attribute vec3 aFrom; varying vec4 vQ; uniform float uH, uDeep, uInv, uFine, uThin, uRoom; uniform vec3 uMid, uLip; uniform highp sampler2D uWav;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vBake.xy = mix(vec2(1.0), vBake.xy, nucWhole(uH - d3Place(aFrom).y));
  vec3 P = p + uMid;
  float f = 385.0 / (uFine * length(p / uInv - uSeat)) * length(P) / max(0.04, length(P.xz)) / (2.0 * uLip.y), t = uThin * mix(1.0, 0.5, smoothstep(0.55, 0.8, uLip.y)), l = smoothstep(t, 2.1 * t, f), g = max(f, 1.6e5); vQ = vec4(P.x, P.z, l * g, mix(0.30, 0.5 - 1.71e-5 * g, l)); vBake.w = 4e-6 * p.y / uInv + 3e-5; vBake.z = 0.20 * smoothstep(4.5e5, 1.1e6, f); vCol.rgb *= 1.5; if (vKind.x < 1.5) { float g = nucOut(p, uInv); vCol.rgb *= g; vKind.y *= g; vCol.a = mix(1.0, vCol.a, g); }
  if (vKind.x > 1.5) { float e = max(exp2(-max(uH - p.y, 0.0) / uDeep), 0.45 * uRoom); vCol.rgb *= 1.0 + 1.5 * uRoom; vBake.xy *= mix(0.45, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, 0.62));
    // (the inner face's vCol.a is no roughness: the wave over it, for its body: nucN without a second read of the picture)
    float h = uH + uMid.y, s = dot(P.xz, P.xz) + h * h; vCol.a = textureLod(uWav, P.xz * inversesqrt(s) * ${(1 / 1.8).toFixed(5)} + 0.5, 0.0).x; }
}`;
const NUC_IN = `varying vec4 vQ; uniform float uInv, uH, uRoom; uniform vec3 uMid, uLip; uniform highp sampler2D uWav; float nucD;
float nucN(vec2 p) { float h = uH + uMid.y, s = dot(p, p) + h * h; return uLip.x + uLip.y * (s + s * texture2D(uWav, p * inversesqrt(s) * ${(1 / 1.8).toFixed(5)} + 0.5).x - 1.0); }
float d3In(vec3 d, vec3 N) { vec2 p = vQ.xy + d.xz * uInv; float n = nucN(p); nucD = n * n; return clamp(1.0 + (4.2e-5 - nucD) / max(4.0 * uLip.y * abs(n) * dot(abs(p), d3Pw * uInv), 1e-12), 0.0, 1.0); }`;
// (on the cut: two thin membranes, a step lighter than the skin, and the violet space between them, darkest in its middle; far off,
// where a membrane would be finer than two pixels, one even violet)
const NUC_CUTBODY = `void d3Body(inout Surf s, vec3 L) {
  d3Cov *= d3Hz.y; d3Hz.y = 1.0;   // (in AR it is laid over what is there by its share: what lets go far off is a part of that share, or its light would go twice as fast as it does, a dark box before your room)
  if (d3Cut > 0.5) { float k = clamp(nucD * vQ.z + vQ.w, 4e3 * nucD, 0.66); k -= vBake.z * max(0.0, 1.0 - 2.2e11 * (nucD - 2.6e-5) * (nucD - 2.6e-5)); s.alb = vec3(k * vec2(0.54, 0.40), k); s.wet = 0.0; s.glow = vec3(0.018, 0.013, 0.034); gl_FragDepth -= vBake.w; }   // (of all the back faces that draw one place of the cut the nearest one has it)
  else { if (uRoom > 0.5 && !gl_FrontFacing) discard;   // (in AR the wall's far end is see-through: only its near side, or the far one shows through it as bands)
    s.alb *= d3G.w; if (vKind.x > 1.5) { s.rough = 0.70; float h = uH + uMid.y, k = dot(vQ.xy, vQ.xy) + h * h; if (uLip.x + uLip.y * (k + k * vCol.a - 1.0) < -0.0066) discard; } }
}`;
// the pictures of all things in here, one array of four: 0 and 1 the clumps and, in two corners of 1, a pore from above and the bead from its sides; 2 the whole
// ground from above; 3 the look's own fine grain. For what NUC_BODY lights w: how light a place is (2/3: as painted), z: how open
function* nucGrain() {
  const G = D3.u.uGrain.value; if (!G.isDataArrayTexture) return G;
  const M = G.image.width, N = 512, one = 4 * N * N, d = new Uint8Array(4 * one), g = G.image.data;
  // (a picture's bytes: the file's Worker has given them, or, where there is none, they are read back from it)
  const bytes = (im, h = N) => { if (im.data && im.width === N && im.height === h) return im.data; const c = document.createElement('canvas'); c.width = N; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); if (im.data) { const e = document.createElement('canvas'); e.width = im.width; e.height = im.height; e.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.data), im.width, im.height), 0, 0); im = e; } x.drawImage(im, 0, 0, N, h); return x.getImageData(0, 0, N, h).data; };
  yield;   // (the look's own, twice as fine)
  for (let y = 0; y < N; y++) {
    if (y % 3 === 2) yield; const k = 6, b = (y + .5) * M / N - .5, j = Math.floor(b), v = b - j, J0 = 4 * M * (k * M + (j + M) % M), J1 = 4 * M * (k * M + (j + 1) % M);
    for (let x = 0; x < N; x++) {
      const a = (x + .5) * M / N - .5, i = Math.floor(a), u = a - i, i0 = 4 * ((i + M) % M), i1 = 4 * ((i + 1) % M), o = 3 * one + 4 * (y * N + x), A = (1 - u) * (1 - v), B = u * (1 - v), C = (1 - u) * v, D = u * v;
      for (let e = 0; e < 3; e++) d[o + e] = g[J0 + i0 + e] * A + g[J0 + i1 + e] * B + g[J1 + i0 + e] * C + g[J1 + i1 + e] * D;
      d[o + 3] = Math.round((.8 * 255 + .4 * d[o + 2]) / 1.5); d[o + 2] = 255;
    }
  }
  yield; const cover = bytes(FORMS.tex('nuc.cover.nrm').image, 2 * N);
  for (const [k, name] of ['nuc.clumpsA', 'nuc.clumpsB', 'nuc.map'].entries()) {
    yield; const p = bytes(FORMS.tex(name + '.nrm').image), o = k * one; yield;
    for (let i = 0; i < one; i += 4) { if (i % 32768 === 0) yield; d[o + i] = 255 - p[i]; d[o + i + 1] = p[i + 1]; d[o + i + 2] = p[i + 2]; d[o + i + 3] = k < 2 ? cover[o + i] : 255; }
  }
  const t = new THREE.DataArrayTexture(d, N, N, 4); for (const k of ['format', 'type', 'wrapS', 'wrapT', 'minFilter', 'magFilter', 'generateMipmaps']) t[k] = G[k]; t.anisotropy = 4; t.name = 'nucleus grain'; t.needsUpdate = true; return t;
}
// THE LID. Where the plane has just come through the dome's top its cut through the wall is no ring but one wide flat place, and what lies under it is hidden. So as long
// as the opening is small the cut shows as a lip, never wider than two fifths of it nor than NUC_LIP, with both membranes in it, and all further in is open (NUC_IN, NUC_CUTBODY): n, a place's height
// over the wall's middle, is stretched about its outer face. top: how high the dome stands; out: [x, y]: n = x + y (2 n), z: how wide the moat between the wall and the chromatin is
const NUC_LIP = 135, nucLid = (top, h, out) => { const a = 25.9, d = Math.max(.5, (top - h) * 4000 + a), R = Math.sqrt(8000 * d), w = Math.min(.40 * R, NUC_LIP), n = Math.max(-a, a - (1 - (1 - w / R) ** 2) * d), k = 2 * a / (a - n); out.set(a / 4000 * (1 - k), k / 2, Math.min(.07, .012 + .10 * R / 4000)); };
// where your eyes are, model units from the focus (u: a view unit): round you the seat, on a page the camera with its slow turn
const nucEye = (xr, Z, u, out) => { const a = -diveAz(Z) * Math.PI / 180, c = 3.5 * Math.cos(55 * Math.PI / 180); out[0] = xr ? 0 : c * Math.sin(a) * u; out[1] = (xr ? DNA_SEAT[1] : 3.5 * Math.sin(55 * Math.PI / 180)) * u; out[2] = (xr ? DNA_SEAT[2] : c * Math.cos(a)) * u; return out; };
// on a page: whether a thing at x, y, z (r: half its size) lies outside the picture (a wide one, and a little more on every side), e: the eye
const offPage = (e, x, y, z, r) => { const l = Math.hypot(e[0], e[1], e[2]), k = Math.hypot(e[0], e[2]), a = x - e[0], b = y - e[1], c = z - e[2], d = -(a * e[0] + b * e[1] + c * e[2]) / l, s = (a * e[2] - c * e[0]) / k, u = (b * k * k - e[1] * (a * e[0] + c * e[2])) / (k * l); return d < -r || Math.abs(s) - r > .72 * d || Math.abs(u) - r > .34 * d; };
// a few copies out of many: the card is given only those there now. For every step of the fall (NUC_STEP decades) their list is
// made at the load, all lists one behind the other in the same arrays, and a step's geometry reads its own part: nothing is
// written again on the way. A copy's level changes where a step begins, so a list ends with those whose time ran out there: they are drawn
// for D3.meltW(Z) more, while the next level comes in over them (look.js, "a change of level")
// the wall and its pores in AR: from Z -6.86 to -7.14, as the ground opens, they let go from far off inwards, until the thread is alone (a violet slab hung in the room till -7.5)
const NUC_ROOM = { uEdge: { value: new THREE.Vector4() } };
const NUC_STEP = .12, NUC_FOUR = [diveZ(174.6), diveZ(176.6)];   // (NUC_FOUR: the words come to number 4)
function* nucRun(name, src, items, at, mat, order, all = null) {   // (all(copy, Z): a step's list the nearest first by this distance)
  const n = items.length, tris = src.userData.tris, L = [], G = []; if (!n) return null; let top = -99, end = 99; for (const e of items) { top = Math.max(top, e[1]); end = Math.min(end, e[2]); }
  const N = Math.ceil((top - end) / NUC_STEP) + 1, from = [], past = []; for (let b = 0; b < N; b++) { const m = top - (b + .5) * NUC_STEP, h = m + NUC_STEP; from.push(L.length); for (const e of items) if (all ? e[1] >= m - NUC_STEP / 2 && e[2] <= m + NUC_STEP / 2 : e[1] >= m && e[2] <= m) L.push(e); if (all) { const d = new Map(L.slice(from[b]).map(e => [e, all(e[0], m)])); L.push(...L.splice(from[b]).sort((p, q) => d.get(p) - d.get(q))); } past.push(L.length - from[b]); for (const e of items) if (all ? e[2] > m + NUC_STEP / 2 && e[2] <= m + NUC_STEP * .75 : e[2] > m && e[1] >= h && e[2] <= h) L.push(e); yield; } from.push(L.length); if (!L.length) return null;
  const A = {}; for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * L.length); for (let j = 0; j < L.length; j++) { if (j % 256 === 255) yield; a.set(fn(L[j][0], L[j]), w * j); } A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
  for (let b = 0; b < N; b++) { if (b % 4 === 3) yield; const g = new THREE.InstancedBufferGeometry(); g.name = `${name} ${b}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], from[b] * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = from[b + 1] - from[b]; G.push(g); }
  yield; const q = new THREE.Mesh(G[0], mat(G[0])); q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  return { q, G, n, tris, now: Z => { const b = Math.floor((top - Z) / NUC_STEP); return b < 0 || b >= N ? [] : L.slice(from[b], b + 1 < N ? from[b + 1] : L.length); }, has: (i, Z) => { const b = Math.floor((top - Z) / NUC_STEP); return b >= 0 && b < N && L.slice(from[b], from[b] + past[b]).some(e => e[0] === i); }, mid: Z => top - (Math.floor((top - Z) / NUC_STEP) + .5) * NUC_STEP, at(Z) {
    const b = Math.floor((top - Z) / NUC_STEP), on = all ? true : top - b * NUC_STEP - Z < D3.meltW(Z), c = b < 0 || b >= N ? 0 : on ? from[b + 1] - from[b] : past[b];
    q.visible = c > 0; if (c) { q.geometry = G[b]; G[b].instanceCount = c; D3.melting(q.material, on && !all); }   // (all: some copy changes at any time. They stay whole, their share of a pixel's samples does the melting: blended, a soft edge would keep what was behind it before the next copy came)
  } };
}
// the clumps' nets: rings and sides of each, and how many corners that is (models/nucleus-crumb.mjs, NETS)
const NUC_NETS = [[3, 14], [2, 10], [1, 8]], NUC_CORNERS = NUC_NETS.map(([r, s]) => 1 + r * s), NUC_AT = NUC_CORNERS.reduce((a, b) => a + b, 0), NUC_BEADS = 170;   // (NUC_AT: the table's column of where a make's picture is; after it two for each of its NUC_BEADS uppermost beads)
const NUC_LOAD = {
  cut: Object.assign([[0, 0, 0, 0, 0, 0, 0, .02, .06, .12, .14, .18, .25, .31, .36, .27, .31, .29, .2, .17, .22, .3, .16, .18, .15, .17, .15, .14, .14, .12, .11, .05, 0], [0, 0, 0, 0, 0, 0, 0, .05, .14, .28, .31, .38, .53, .71, .85, .65, .64, .65, .48, .5, .58, .64, .54, .53, .47, .44, .35, .25, .23, .2, .19, .08, 0]], { z: -4.5 }),
  skin: Object.assign([[0, .01, .01, .02, .03, .05, .08, .08, .07, .04, .03, .13, .1, .06, .04, .05, .01, .01, .01, 0, 0, 0, .01, .02, .01, .01, .01, 0, 0, 0, 0, 0, 0], [0, .01, .02, .02, .04, .07, .1, .12, .13, .09, .05, .2, .15, .11, .08, .08, .04, .03, .03, .03, .02, .02, .02, .02, .01, .01, .01, 0, 0, 0, 0, 0, 0]], { z: -4.5 }),
  bed: Object.assign([[0, 0, 0, 0, 0, 0, 0, .02, .07, .13, .16, .2, .25, .33, .36, .37, .43, .45, .47, .51, .53, .56, .57, .57, .54, .54, .51, .35, .23, .2, .05, .01, 0], [0, 0, 0, 0, .01, .01, .02, .03, .06, .13, .18, .21, .29, .47, .7, .8, .99, 1.13, 1.22, 1.34, 1.35, 1.24, 1.25, 1.26, 1.24, 1.33, 1.14, .83, .42, .36, .1, .01, 0]], { z: -4.5 }),
};
SETS.nucleus = function (K) {
  const set = K.newSet('nucleus'), Lkey = DIVE_LKEY.nucleus, L = ZL(Lkey), NCUT = { value: .4 }, INV = { value: 1 }, OFF = -7.62, LAST = -7.10;   // (LAST: from there on the thread is alone: the ground and its clumps have gone)
  let P = [], cutM = null, table = null, TOP = 0;
  // a mesh of the file as a crowd of one, so that all share one program; its patches of 32 lie from the top down: lo, hi, their
  // lowest and highest corner (of the part each belongs to)
  const one = g => { const o = new THREE.InstancedBufferGeometry(); o.index = g.index; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); const put = (k, a, w, n) => o.setAttribute(k, new THREE.InstancedBufferAttribute(a, w, n)); put('iPos', new Float32Array([0, 0, 0, 1]), 4); put('iQuat', new Int16Array([0, 0, 0, 32767]), 4, true); put('iTint', new Uint8Array([255, 255, 255, 255]), 4, true); put('iWin', new Float32Array([99, -99]), 2); o.instanceCount = 1; o.userData = Object.assign({}, g.userData); o.boundingSphere = g.boundingSphere; return o; };
  // where its patches of 32 triangles lie: from the top down, as the file has them (lo, hi: the lowest and the highest corner, of the
  // part each belongs to; both only fall), and a second list of the same ones from the focus out (near: how far each begins)
  const heights = function* (g) {
    const I = g.index.array, A = g.attributes, [b0, b1] = g.userData.box, at = (a, i, k) => { const v = a.array[3 * i + k]; return b0[k] + (a.normalized ? v / 65535 : v) * b1[k]; }, n = Math.ceil(I.length / 96), lo = new Float32Array(n), hi = new Float32Array(n), d = new Float32Array(n), far = new Float32Array(n), own = new Float32Array(3 * n);
    for (let c = 0; c < n; c++) { if (c % 16 === 15) yield; let a = 9, b = -9, e = 9, x = 0; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) { const v = I[i], m = at(A.position, v, 1); a = Math.min(a, m); b = Math.max(b, m); const q = Math.hypot(at(A.position, v, 0), at(A.position, v, 1), at(A.position, v, 2)); e = Math.min(e, q); x = Math.max(x, q); } far[c] = x; lo[c] = a; own[3 * c] = a; hi[c] = own[3 * c + 1] = b; d[c] = own[3 * c + 2] = e; }
    yield; for (let c = 1; c < n; c++) lo[c] = Math.min(lo[c], lo[c - 1]); for (let c = n - 2; c >= 0; c--) hi[c] = Math.max(hi[c], hi[c + 1]);
    const gone = c => far[c] < .054, O = Array.from({ length: n - 1 }, (_, i) => i).sort((p, q) => gone(q) - gone(p) || d[p] - d[q]), past = O.filter(gone).length, J = new I.constructor(96 * (n - 1)), near = Float32Array.from(O, (i, k) => (k < past ? 0 : d[i])); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k));   // (the last patch, a short one and the lowest of all, is left out)
    return { n, lo, hi, own, all: I.length, near, past, index: new THREE.BufferAttribute(J, 1) };
  };
  const first = (a, n, h) => { let l = 0, r = n; while (l < r) { const m = (l + r) >> 1; if (a[m] < h) r = m; else l = m + 1; } return l; };   // (of a falling list, the first under h)
  const within = (a, r) => { let l = 0, q = a.length; while (l < q) { const m = (l + q) >> 1; if (a[m] <= r) l = m + 1; else q = m; } return l; };
  const outward = (g, H) => { const o = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(H.index); o.instanceCount = 1; o.userData = g.userData; o.boundingSphere = g.boundingSphere; return o; };
  const mesh = (name, geo, mat, order) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; m.visible = false; m.renderOrder = order; set.group.add(m); set.mats.push(m.material); set.prime.push(geo); return m; };
  // the one plain material (its two uniforms by thing: how large its grain is, how deep)
  // (D3_GROWN: a copy does not grow in, it comes in over the level before it)
  const grown = m => { m.defines.D3_GROWN = 1; return m; };
  let grain = null; const plain = (geo, k, deep) => grown(D3.mat('dry', { geo, gloss: true, crowd: true, morph: false, grain: true, grainUv: true, move: NUC_MOVE, body: NUC_BODY, uniforms: { ...NUC_U, ...NUC_ROOM, uGrain: { value: grain }, uGrainK: { value: k }, uGrainA: { value: deep } } }));
  const chrom = geo => grown(D3.mat('dry', { geo, soft: true, crowd: true, morph: false, grain: true, grainUv: true, move: NUC_CHROM.replace(/NUC_COLS/g, table.value.image.width + '.0').replace(/NUC_AT/g, NUC_AT + '.0').replace('NUC_ROWS', table.value.image.height + '.0'), body: NUC_SOFT, uniforms: { ...NUC_U, uForm: table, uGrain: { value: grain }, uGrainK: { value: 1 }, uGrainA: { value: 1.35 } } }));
  const range = (m, a, b) => { m.visible = b > a; if (b > a) m.geometry.setDrawRange(a, b - a); };
  // what is drawn: between the plane and the dark (from the top down), or all this side of the haze (from the focus out),
  // whichever is less
  const HAZE = 14.2, reach = Z => HAZE * Math.pow(10, Z) / 2 / NUC_R;
  // a mesh of chromatin, its patches of 32 triangles from the focus out: those are drawn that lie this side of the haze, and a third further (it is
  // measured from your seat, and in AR a patch that ends before the haze does shows its corners)
  // in AR the far end of the ground and of the wall thins out into your room: their light and alpha are written as they are, with no blending (counted in samples the far
  // end stood in stripes), and before all else, so that the soft edge of a clump finds something whole behind it and lets no room through
  const inRoom = (m, order) => { const ar = !!DIVE.ar, k = m.material, d = k.userData.d3; m.renderOrder = ar ? order / 10 : order; if (d.room !== ar && !d.melts) { d.room = ar; k.alphaToCoverage = !ar && d.soft; k.blending = ar ? THREE.NoBlending : d.soft ? THREE.CustomBlending : THREE.NormalBlending; } };
  const bed = function* (name, from, to, order) {
    const src = FORMS.geo(name), g = one(src), I = src.index.array, A = src.attributes.position, [b0, b1] = src.userData.box, at = (i, k) => b0[k] + (A.normalized ? A.array[3 * i + k] / 65535 : A.array[3 * i + k]) * b1[k], n = Math.ceil(I.length / 96), near = new Float32Array(n);
    for (let c = 0; c < n; c++) { if (c % 32 === 31) yield; let e = 9; for (let i = 96 * c; i < Math.min(I.length, 96 * c + 96); i++) e = Math.min(e, Math.hypot(at(I[i], 0), at(I[i], 1), at(I[i], 2))); near[c] = e; }
    yield; const O = Array.from({ length: n - (I.length % 96 ? 1 : 0) }, (_, i) => i).sort((p, q) => near[p] - near[q]), J = new I.constructor(96 * O.length), N = Float32Array.from(O, c => near[c]); O.forEach((c, k) => J.set(I.subarray(96 * c, 96 * c + 96), 96 * k)); g.setIndex(new THREE.BufferAttribute(J, 1)); g.setAttribute('iWin', new THREE.InstancedBufferAttribute(new Float32Array([99, to + .06]), 2)); yield;
    const m = mesh(name, g, chrom(g), order); let live = 0;
    return { name, m, at(Z) { const c = Z > from || Z <= to ? 0 : 96 * within(N, 1.35 * reach(Z)); range(m, 0, c); live = c / 3; inRoom(m, order); if (Z < to + .06) D3.melting(m.material, true); }, counts: () => ({ draws: live ? 1 : 0, tris: live }), hide() { m.visible = false; live = 0; } };
  };
  // a net of the table as a geometry: nothing but the numbers of its corners (models/nucleus-crumb.mjs, NETS)
  const net = l => {
    const [rings, sides] = NUC_NETS[l], from = NUC_CORNERS.slice(0, l).reduce((a, b) => a + b, 0), n = 1 + rings * sides, idx = [], at = (j, i) => (j ? 1 + (j - 1) * sides + i % sides : 0); for (let i = 0; i < sides; i++) idx.push(0, at(1, i + 1), at(1, i)); for (let j = 1; j < rings; j++) for (let i = 0; i < sides; i++) idx.push(at(j, i), at(j, i + 1), at(j + 1, i), at(j, i + 1), at(j + 1, i + 1), at(j + 1, i));
    const g = new THREE.BufferGeometry(), full = (w, T, v) => { const a = new T(w * n); for (let i = 0; i < n; i++) a.set(v(i), w * i); return a; }, put = (k, w, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, norm)); put('position', 3, new Float32Array(3 * n)); put('aN', 2, full(2, Int16Array, () => [0, 32767]), true); put('aUv', 2, new Uint8Array(2 * n), true); put('aCol', 4, new Uint8Array(4 * n).fill(255), true); put('aBake', 4, full(4, Uint8Array, () => [255, 255, 0, 0]), true); put('aKind', 4, full(4, Uint8Array, () => [9, 0, 224, 0]), true); put('aCut', 2, full(2, Float32Array, i => [from + i, 0]));
    g.name = 'nuc.net ' + l; g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2); return g;
  };
  // a clump's own beads as a geometry: cards of two triangles, the most open first (aCut.x: the bead's first column of the table, y: how much later than the first it comes, pixels)
  const cards = m => {
    const n = 4 * m, g = new THREE.BufferGeometry(), idx = [], full = (w, T, v) => { const a = new T(w * n); for (let i = 0; i < n; i++) a.set(v(i), w * i); return a; }, put = (k, w, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, norm)); for (let j = 0; j < m; j++) idx.push(4 * j, 4 * j + 2, 4 * j + 1, 4 * j + 1, 4 * j + 2, 4 * j + 3);
    put('position', 3, new Float32Array(3 * n)); put('aN', 2, full(2, Int16Array, () => [0, 32767]), true); put('aUv', 2, full(2, Uint8Array, i => [255 * (i & 1), 255 * (i >> 1 & 1)]), true); put('aCol', 4, new Uint8Array(4 * n).fill(255), true); put('aBake', 4, full(4, Uint8Array, () => [255, 255, 0, 0]), true); put('aKind', 4, full(4, Uint8Array, () => [10, 0, 225, 0]), true); put('aCut', 2, full(2, Float32Array, i => [NUC_AT + 1 + 2 * (i >> 2), 4 * (i >> 2) / NUC_BEADS]));
    g.name = 'nuc.beads'; g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2); return g;
  };
  // copies of the makes: each wears the net its own width on the screen asks for (px: from where on each is drawn, finest first; nm: how wide
  // one is; as the ground opens the finest net takes the narrower ones too, so the last few need no draw of their own)
  const clumps = function* (name, nm, px, nets) {
    const c = FORMS.crowd(name), G = [...nets.map(net), cards(NUC_BEADS), cards(60)], R = [], E = [0, 0, 0], OPEN = [10.6, 9.6].map(v => v * nm / 12.2), hash = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }, W = nm / 4000 * 370, by = c.quat instanceof Float32Array ? 1 : 32767, last = px.length - 1;
    for (const xr of [true, false]) {
      const I = G.map(() => []), wide = W * (xr ? .85 * Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5);   // (round you a step coarser: there most of them are seen aslant)
      const off = (i, Z) => { const e = nucEye(xr, Z, Math.pow(10, Z) / 2 / NUC_R, E); const d = Math.hypot(e[0] - c.pos[4 * i], e[1] - c.pos[4 * i + 1], e[2] - c.pos[4 * i + 2]); return xr && d > 8.5 * Math.pow(10, Z) / 2 / NUC_R ? -d : d; };   // (the nearest first; but round you those far off before all others and from behind forwards: in AR no ground lies behind their soft edges, and a sample keeps the alpha it was first given)
      for (let i = 0; i < c.n; i++) {
        if (i % 4 === 3) yield; const at = px.map(() => null), x = c.pos[4 * i], y = c.pos[4 * i + 1], z = c.pos[4 * i + 2], s = c.pos[4 * i + 3], k = nucRide(x, z), low = c.tint[4 * i + 3] < 200; let end = null, born = true, open = [null, null];
        for (let Z = -4.9; Z > OFF && end === null; Z -= .03) {
          const u = Math.pow(10, Z) / 2 / NUC_R, h = y + (1 + (k - 1) * nucSink(Z)) * Math.min(nucH(Z), .335), e = nucEye(xr, Z, u, E), P = wide * s / Math.max(1e-6, Math.hypot(e[0] - x, e[1] - h, e[2] - z)) * (xr && z > 3.5 * u ? .35 : 1) * (low ? .6 : 1);   // (what lies behind you, coarser)
          if (Z > -5.4 && ((4000 - 27) / 4000) * (1 + .1 * c.quat[4 * i + 3] / by) + .014 - .02 * k * Math.min(1, Math.max(0, (nucH(Z) - .2) / .16)) < Math.hypot(x + set.F[0], h + set.F[1], z + set.F[2])) { if (P >= px[last]) born = false; continue; }   // (still outside the wall, where it has no size: it grows as the wall leaves it room; a step of this loop sooner than that)
          if (xr ? Math.hypot(x, h, z) - .03 > (low ? 5.5 : 9.5) * u || z - .035 > (low ? 3.5 : 9.5) * u : offPage(e, x, h, z, .035)) { if (at.some(v => v !== null) || Z < -6.6) end = Z; else if (P >= px[last]) born = false; continue; }
          px.forEach((q, l) => { if (at[l] === null && P >= q * (l ? 1 : 1 - .6 * Math.min(1, Math.max(0, (-6.8 - Z) / .3)))) at[l] = Z; }); if (!low) OPEN.forEach((q, l) => { if (open[l] === null && P >= (xr ? 1.32 : 1) * q) open[l] = Z; });
        }
        if (end === null) end = LAST + .16 * hash(i); if (xr) { const d = Math.hypot(x, z); let Z = -6.88; while (Z > LAST - .02 && nucOpen(Z) * Math.pow(10, Z) / 2 / NUC_R < d) Z -= .004; end = Math.max(end, Z - .02 * hash(i)); }   // (the rim has come to it: nucOpen)
        if (open[1] !== null && open[1] > end) { const b = open[0] === null ? end : Math.max(end, open[0]); I[last + 2].push([i, open[1] + .03, b, false]); if (b > end) I[last + 1].push([i, b, end, false]); } let one = born; for (let l = last; l >= 0; l--) { if (at[l] === null) continue; const b = Math.max(end, ...at.slice(0, l).filter(v => v !== null)); if (at[l] > b) { I[l].push([i, at[l], b, one]); one = false; } }
      }
      const arrays = { iPos: [4, (i, e) => [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2], c.pos[4 * i + 3] * (e[3] ? -1 : 1)]], iQuat: [4, i => c.quat.subarray(4 * i, 4 * i + 4), c.quat.constructor, true], iTint: [4, i => c.tint.subarray(4 * i, 4 * i + 4), c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]] };
      for (let l = 0; l < G.length; l++) { yield; const r = yield* nucRun(`${name} ${l}${xr ? '' : ' page'}`, G[l], I[l], arrays, chrom, l > last ? .99 : 1 + .01 * (last - l), off); if (r) { r.xr = xr; r.level = l; R.push(r); set.group.add(r.q); set.mats.push(r.q.material); set.prime.push(...r.G); } }
    }
    return { m: R[0].q, at(Z) { for (const r of R) if (r.xr === !!DIVE.xr) r.at(Z); else r.q.visible = false; }, counts: () => dnaSum(R), hide() { for (const r of R) r.q.visible = false; }, R,
      // (the nearest one of the finest net there: how wide it is on the screen at the step its net was chosen by)
      models(Z) {
        const xr = !!DIVE.xr, q = -4.9 - .03 * Math.floor((-4.9 - Z) / .03 - 1e-6), u = Math.pow(10, q) / 2 / NUC_R, e = nucEye(xr, q, u, E), most = { name, px: 0, level: -1, here: false, levels: px.map((v, l) => ({ px: v, tris: G[l].userData.tris })) };
        for (const r of R) if (r.xr === xr && r.level <= last) for (const [i, a, b] of r.now(Z)) if (Z <= a && Z > b) {
          const x = c.pos[4 * i], z = c.pos[4 * i + 2], h = c.pos[4 * i + 1] + (1 + (nucRide(x, z) - 1) * nucSink(q)) * Math.min(nucH(q), .335), w = W * (xr ? .85 * Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5) * c.pos[4 * i + 3] / Math.hypot(e[0] - x, e[1] - h, e[2] - z) * (c.tint[4 * i + 3] < 200 ? .6 : 1);
          if (w > most.px && !(xr && z > 3.5 * u)) { most.px = w; most.level = r.level; most.here = true; }
        }
        return [most];
      } };
  };
  // the wall's patches once few of them are left: a list for every .08 decades, first those the plane is in (or nearly), then those
  // wholly under it; none that lies over it or behind the haze. All lists in one index: only the range drawn moves
  const steps = function* (u, H) {
    const I = u.index.array, D = .08, top = -5.9, L = [], at = [[], []]; for (const xr of [1, 0]) for (let Z = top; Z > -7.7; Z -= D) { yield; const h0 = nucH(Z), h1 = nucH(Z - D), r = reach(Z) * (xr ? 1.3 : 1), A = [], B = []; for (let c = 0; c < H.n; c++) if (H.own[3 * c] < h0 && H.own[3 * c + 2] < r) (H.own[3 * c + 1] > h1 - nucBand(xr, Z) ? A : B).push(c); const q = [L.length * 96]; L.push(...A); q.push(L.length * 96); L.push(...B); q.push(L.length * 96); at[xr].push(q); }
    const J = new I.constructor(96 * L.length); for (let k = 0; k < L.length; k++) { if (k % 512 === 511) yield; const c = L[k]; J.set(I.subarray(96 * c, Math.min(I.length, 96 * c + 96)), 96 * k); } H = Object.assign({}, H, { index: new THREE.BufferAttribute(J, 1) });
    return { top, g: outward(u, H), w: outward(u, H), at: Z => at[DIVE.xr ? 1 : 0][Math.min(at[0].length - 1, Math.max(0, Math.floor((top - Z) / D)))] };
  };
  const wall = function* () {
    const src = FORMS.geo('nuc.shell'), H = yield* heights(src), g = one(src), u = one(src), W = yield* steps(u, H), whole = mesh('nuc.shell', g, plain(g, 88, .34), 3); let live = [0, 0]; set.prime.push(W.g, W.w);
    yield; const P = FORMS.crowd('nuc.waves').pos, T = new Uint16Array(9216); TOP = 0; yield;
    for (let i = 0; i < 9216; i++) { if (i % 1024 === 1023) yield; const x = 1.8 * ((i % 96 + .5) / 96 - .5), z = 1.8 * ((Math.floor(i / 96) + .5) / 96 - .5), q = 1 - x * x - z * z; T[i] = THREE.DataUtils.toHalfFloat(P[i]); if (q > 0) TOP = Math.max(TOP, Math.sqrt(q / (1 + P[i])) - set.F[1]); }
    const wv = new THREE.DataTexture(T, 96, 96, THREE.RedFormat, THREE.HalfFloatType); wv.minFilter = wv.magFilter = THREE.LinearFilter; wv.needsUpdate = true; yield;
    cutM = D3.mat('dry', { geo: u, gloss: true, morph: false, crowd: true, grain: true, grainUv: true, cut: 'cap', inside: NUC_IN, move: NUC_CUTMOVE, body: NUC_CUTBODY, uniforms: { ...NUC_U, ...NUC_ROOM, uCut: NCUT, uWav: { value: wv }, uInv: INV, uHollow: { value: new THREE.Vector2(1, 1) }, uGrain: { value: grain }, uGrainK: { value: 88 }, uGrainA: { value: .34 } } });
    yield; const cut = mesh('nuc.shell cut', u, cutM, 4);
    return {
      at(Z, h) {
        inRoom(whole, 3); D3.melting(cutM, !!DIVE.ar);   // (the cut's own edge is a share of a pixel: it is laid over what is there)
        const a = 96 * first(H.lo, H.n, h), b = Math.max(a, 96 * first(H.hi, H.n, h - nucBand(DIVE.xr, Z)));
        if (H.hi[0] < h) { whole.geometry = g; range(cut, 0, 0); range(whole, 0, H.all); live = [0, H.all / 3]; } else if (Z < W.top) { const q = W.at(Z); cut.geometry = W.g; whole.geometry = W.w; range(cut, q[0], q[1]); range(whole, q[1], q[2]); live = [(q[1] - q[0]) / 3, (q[2] - q[1]) / 3]; } else { cut.geometry = u; whole.geometry = g; range(cut, a, b); range(whole, b, H.all); live = [(b - a) / 3, (H.all - b) / 3]; }
      },
      m: whole, counts: () => ({ draws: (live[0] > 0) + (live[1] > 0), tris: live[0] + live[1] }), hide() { cut.visible = whole.visible = false; live = [0, 0]; },
    };
  };
  // the pores (levels 0 and 1, where a side of theirs is turned your way) and what they are from afar (2), of that also one on the inner face. px: from which width on the screen on
  const pores = function* () {
    const c = FORMS.crowd('nuc.pores'), R = [], q = new THREE.Quaternion(), X = new THREE.Quaternion(1, 0, 0, 0), px = [210, 105, 1.5], SIZE = 105 / 4000, E = [0, 0, 0];
    // I[level]: [[copy (+ c.n: its inner side), from, to], ..]
    const runs = function* (xr) {
      const I = px.map(() => []), last = new Map(), D = NUC_STEP, put = (l, id, Z) => { const k = 65536 * l + id, r = last.get(k), a = px[l] < 5 ? D * .75 : D / 2; if (r && r[2] < Z + D) r[2] = Z - a; else { const e = [id, Z + a, Z - a]; last.set(k, e); I[l].push(e); } }, F = set.F;
      // (a list holds for a whole step: what the plane has not passed at its beginning)
      for (let Z = -4.3 - D; Z > -7.5; Z -= D) {   // (before that a pore is under two pixels wide)
        yield; const u = Math.pow(10, Z) / 2 / NUC_R, h0 = nucH(Z + D / 2), e = nucEye(xr, Z, u, E), reach = 12.5 * u, wide = SIZE * 370 * (xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5);
        for (let i = 0; i < c.n; i++) {
          if (i % 256 === 255) yield; const x = c.pos[4 * i], y = c.pos[4 * i + 1], z = c.pos[4 * i + 2]; if (y + .0185 > h0 || x * x + y * y + z * z > reach * reach) continue;
          const d0 = e[0] - x, d1 = e[1] - y, d2 = e[2] - z, d = Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2), P = wide / d, f = (x + F[0]) * d0 + (y + F[1]) * d1 + (z + F[2]) * d2;
          if (P >= px[1]) { if (!(xr && z > 3.5 * u)) put(P >= px[0] ? 0 : 1, i, Z); continue; }
          if (f > -.13 * d && P >= px[2]) put(2, i, Z); if (f < .008 && P >= 6) put(2, i + c.n, Z);
        }
      } return I;
    };
    const turned = i => q.set(c.quat[4 * i], c.quat[4 * i + 1], c.quat[4 * i + 2], c.quat[4 * i + 3]).normalize(), wide = !(c.quat instanceof Float32Array) ? 32767 : 1;
    const arrays = { iPos: [4, i => (i < c.n ? c.pos.subarray(4 * i, 4 * i + 4) : [c.pos[4 * (i - c.n)], c.pos[4 * (i - c.n) + 1], c.pos[4 * (i - c.n) + 2], 1])], iQuat: [4, i => (i < c.n ? c.quat.subarray(4 * i, 4 * i + 4) : turned(i - c.n).multiply(X).toArray().map(x => Math.round(x * wide))), c.quat.constructor, wide > 1], iTint: [4, i => { const t = c.tint.subarray(4 * (i % c.n), 4 * (i % c.n) + 4); return i < c.n ? t : [t[0] * .90, t[1] * .90, t[2] * .92, t[3]]; }, c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]] };
    for (const xr of [true, false]) { const J = yield* runs(xr); for (const [l, I] of J.entries()) {
      yield; const r = yield* nucRun(`nuc.pores ${l}${xr ? '' : ' page'}`, FORMS.geo(c.of, l), I, arrays, l > 1 ? chrom : g => plain(g, 1, .34), l > 1 ? 3.02 : 1 + .01 * (3 - l)); if (r) { r.xr = xr; r.level = l; R.push(r); set.group.add(r.q); set.mats.push(r.q.material); set.prime.push(...r.G); }
    } }
    return { at(Z) { for (const r of R) if (r.xr === !!DIVE.xr) r.at(Z); else r.q.visible = false; }, counts: () => dnaSum(R), hide() { for (const r of R) r.q.visible = false; }, R,
      // (the largest one there now, as its step has it)
      models(Z) {
        const xr = !!DIVE.xr, m = -4.3 - NUC_STEP * Math.round((-4.3 - Z) / NUC_STEP - 1e-6), e = nucEye(xr, m, Math.pow(10, m) / 2 / NUC_R, E), most = { name: 'nuc.pore', px: 0, level: -1, here: false, levels: px.map((v, l) => ({ px: v, tris: FORMS.geo(c.of, l).userData.tris })) };
        for (const r of R) if (r.xr === xr) for (const [i, a, b] of r.now(Z)) if (i < c.n && Z <= a && Z > b) { const w = SIZE * 370 * (xr ? Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) : 3.5) / Math.hypot(e[0] - c.pos[4 * i], e[1] - c.pos[4 * i + 1], e[2] - c.pos[4 * i + 2]); if (w > most.px) { most.px = w; most.level = r.level; most.here = true; } }
        return [most];
      } };
  };
  const FROM = -4.2, EYE = [0, 0, 0], ease = (Z, a, b) => { const x = Math.min(1, Math.max(0, (a - Z) / (a - b))); return x * x * (3 - 2 * x); };
  return Object.assign(set, {
    L, Lkey, child: diveChild('nucleus'), files: ['nucleus'], far: null, prime: [], labels: [], mats: [],
    *build() {
      grain = yield* nucGrain(); NUC_U.uMid.value.set(...set.F); yield; const T = FORMS.crowd('nuc.forms'), rows = T.n / (NUC_AT + 1 + 2 * NUC_BEADS); table = { value: new THREE.DataTexture(Float32Array.from(T.pos), T.n / rows, rows, THREE.RGBAFormat, THREE.FloatType) }; table.value.needsUpdate = true;
      P = []; for (const make of [bed('nuc.bed', -5.09, LAST - .06, 2), clumps('nuc.heaps', 180, [215, 102, 17], [0, 1, 2]), wall(), pores()]) { P.push(yield* make); yield; }
    },
    update(S) {
      const Z = S.dz, h = nucH(Z), s = Math.pow(10, L - Z), e = nucEye(!!DIVE.xr, Z, Math.pow(10, Z) / 2 / NUC_R, EYE); NUC_U.uEye.value.set(e[0], e[1], e[2]);
      NUC_U.uHaze.value.copy(D3.u.uHaze.value); if (DIVE.ar) NUC_U.uHaze.value.x = 0; NUC_ROOM.uEdge.value.copy(D3.u.uEdge.value); if (DIVE.ar) NUC_ROOM.uEdge.value.y *= Math.pow(16, 2 * ease(Z, -6.86, -7.14)); NUC_U.uH.value = h; NUC_U.uLift.value = .03 * (1 - ease(Z, -6.2, -6.34)); NUC_U.uSink.value = nucSink(Z); nucLid(TOP, h, NUC_U.uLip.value); NUC_U.uLast.value = DIVE.ar ? 1 : 1 - .72 * ease(Z, -6.72, -7.0); NUC_U.uRoom.value = DIVE.ar ? 1 : 0; NUC_U.uNear.value = DIVE.xr ? 3.08 : 3.95; NUC_U.uOpen.value = DIVE.xr ? 1.15 * nucOpen(Z) : 0; NUC_U.uGone.value = Z >= -5.19 || DIVE.ar ? 1e4 : 6.4 * Math.pow(10, -1.02 * Math.pow((-5.19 - Z) / 1.56, 4.6)); NUC_U.uDusk.value = ease(Z, -6.12, -6.52) + .15 * ease(Z, -6.7, -7.1); NUC_U.uFour.value = ease(Z, NUC_FOUR[0], NUC_FOUR[1]) * (1 - .8 * ease(Z, -6.2, -6.6)); NUC_U.uThin.value = DIVE.xr ? 1.7e5 : 1e5; NUC_U.uDeep.value = .06 + .3 * h; INV.value = 1 / s; NCUT.value = h * NUC_R * 2 / Math.pow(10, Z); NUC_U.uFine.value = 1.2 / (370 * s);
      for (const p of P) if (Z > FROM || Z <= OFF) p.hide(); else p.at(Z, h);
    },
    // round you, all counted in pictures of 150 x 157 at every .1 decades: the wall's cut band (every triangle, hidden ones too: a
    // cut thing hides nothing early) and the rest as the depth lets it through, the chromatin's lumps with its bed, the pores with the skin;
    // what shows of each, and how often it is drawn
    load(Z) {
      const at = (T, k) => { const x = Math.min(T[0].length - 1.001, Math.max(0, (T.z - Z) * 10)), i = Math.floor(x); return T[k][i] + (T[k][i + 1] - T[k][i]) * (x - i); };
      return [['cap', NUC_LOAD.cut, cutM], ['none', NUC_LOAD.skin, P[2].m.material], ['none', NUC_LOAD.bed, P[0].m.material]].map(([cut, T, m], i) => { const share = Math.max(0, at(T, 0)), all = Math.max(0, at(T, 1)); return Object.assign({ family: 'dry', name: ['nuc.shell cut', 'nuc.shell', 'nuc.bed'][i], share, over: share > 1e-3 ? all / share : 1, ops: D3.ops(m).f }, i ? null : { cut }); }).filter(r => r.share > 0);
    },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; for (const p of P) { const q = p.counts(); c.draws += q.draws; c.tris += q.tris; if (p.models && Z <= FROM && Z > OFF) c.models.push(...p.models(Z)); } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.nucleus, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
};
