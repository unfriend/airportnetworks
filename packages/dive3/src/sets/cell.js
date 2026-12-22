// All the way in 3, cell (S7): inside one liver cell. A crowd of mitochondria round the dome of the nucleus, the stacked
// sheets of the rough ER on its right and far side, tubes, the Golgi stack, stored sugar, fat, and the cell's own wall and
// floor. The models are data/cell.bin (src/models/cell.mjs), in thousandths of a millimetre from the focus.
// The mitochondria: one straight bean (three levels) for them all, which LOAF_MOVE stretches and bends a copy at a time by the
// four bytes of its tint. While the plane is over one it is plain; from where the plane touches it it is another copy whose
// points slide onto the plane (CELL_CUT), and the flat face that makes asks a block of distances (cell.vol: a 3D picture) what
// the body is at each place: so the cut is whole at every angle, shows walls and folds, and costs no more than any other
// surface. The three placed ones have real folds and the kit's cut (cell.loaf.a, b, c).
const CELL_UM = 1e-6;
const CELL_SHAPE = `
uniform highp vec4 uKH, uKR;
varying highp vec4 vBd; varying highp vec4 vSc;
`;
// (tint: r kind and length, g how much it bends, b which way about its own axis; places.. as models/cell-place.mjs, loafShape)
const LOAF_MOVE = CELL_SHAPE + `
uniform highp vec3 uSnake; uniform highp vec4 uLess; uniform highp vec2 uLift;
#ifdef CELL_CUT
uniform highp vec2 uChord; varying highp float vFlat;
// along the body: how wide it is, how high over its middle line the plane runs, and how much of it the plane crosses there
float loafWide(float x, vec3 b) { float X = x / b.x, d = (X - 0.22) / 0.27, e = (X + 0.55) / 0.2; return b.y * (1.0 + b.z * x) * sqrt(max(0.0, 1.0 - pow(abs(X), 3.5))) * (1.0 - 0.125 * exp(-d * d) - 0.04 * exp(-e * e)) * (1.0 + 0.03 * X); }
float loafHigh(float x, vec4 w) { return w.x - w.y * x - w.z * (1.0 + w.w * x) * x * x; }
float loafOpen(float x, vec4 w, vec3 b) { return loafWide(x, b) - abs(loafHigh(x, w)); }
#endif
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = iTint.r * 3.0, i = min(floor(k), 2.0), l = uLess.x + uLess.y * (k - i);
  float H = (i < 0.5 ? uKH.x : i < 1.5 ? uKH.y : uKH.z) * l, R = i < 0.5 ? uKR.x : i < 1.5 ? uKR.y : uKR.z, c = i < 0.5 ? uSnake.x : i < 1.5 ? uSnake.y : uSnake.z;
#ifdef CELL_HERO
  vec3 S = vec3(l, 1.0, 1.0);
#else
  vec3 S = vec3(H / uKH.w, R / uKR.w, R / uKR.w);
#endif
  p *= S; n /= S;
  float tp = 0.13 * sin(6.2831853 * (7.3 * iTint.g + 3.1 * iTint.b)) / H; p.yz *= 1.0 + tp * p.x; n.x -= tp * dot(p.yz, n.yz);   // (one end fuller than the other)
  float a = iTint.b * 6.2831853; vec2 D = vec2(cos(a), sin(a)) * iTint.g * uLess.z / (H / l); c = c / (H / l);
  at.xyz += 0.014 * sin(uT * vec3(0.7, 0.55, 0.62) + 40.0 * iTint.gbr);
  // (once the plane is past its middle a body grows smaller about its lowest place, so what is left is always a body with an
  // open top and never a slice in the air; the last of it closes and is gone)
  vec3 up = vec3(2.0 * (q.x * q.y + q.w * q.z), 1.0 - 2.0 * (q.x * q.x + q.z * q.z), 2.0 * (q.y * q.z - q.w * q.x));
  float h = at.w * (R + (H - R) * abs(up.x)), lo = at.y - h, sm = clamp((uLift.y - lo) / (0.7 * h) - 0.42, 0.002, 1.0); at.y = lo + h * sm; at.w *= sm;
  // (and as the floor sinks past one it grows out of it about its highest place: a low round back, never a splinter)
  float hi = at.y + h * sm, gr = hi > 2.2 ? 1.0 : clamp((hi - uLift.x) / (1.5 * h), 0.002, 1.0); at.y = hi - h * sm * gr; at.w *= gr;
#ifdef CELL_CUT
  // The cut, without a pixel's worth of asking: in every ring round the body the points over the plane come down onto the
  // chord where the plane crosses it and the others share the arc left under it, so the edge runs through points and is the
  // true outline. uChord (each level's own): the angle of
  // the last point on the chord, and how many rings it has.
  float m = length(up.yz), C = (uLift.y - at.y) / at.w; vec2 u2 = up.yz / m, w = vec2(up.x / m, dot(u2, D)); vFlat = 0.0; C /= m;
  vec4 hi4 = vec4(C, w, c); vec3 pr = vec3(H, R, tp);
  // (the two ends of the cut, found from where it is widest; the ring nearest each end moves to it, the others share the way)
  float best = -1.0, x0 = 0.0; for (int j = 0; j < 5; j++) { float x = 0.4 * (float(j) - 2.0) * H, y = loafOpen(x, hi4, pr); if (y > best) { best = y; x0 = x; } }
  if (best > 0.0) {
    float a0 = -H, a1 = H, b0 = x0, b1 = x0; for (int j = 0; j < 7; j++) { float y = 0.5 * (a0 + b0), z = 0.5 * (a1 + b1); if (loafOpen(y, hi4, pr) > 0.0) b0 = y; else a0 = y; if (loafOpen(z, hi4, pr) > 0.0) b1 = z; else a1 = z; }
    float N = uChord.y, i0 = N / 3.14159265 * acos(-b0 / H), i1 = N / 3.14159265 * acos(-b1 / H), k0 = clamp(floor(i0 + 0.5), 1.0, N - 2.0), k1 = clamp(floor(i1 + 0.5), k0 + 1.0, N - 1.0), j = floor(N / 3.14159265 * acos(clamp(-p.x / H, -1.0, 1.0)) + 0.5);
    float x = -H * cos(3.14159265 / N * (j < k0 ? i0 * j / k0 : j > k1 ? N - (N - i1) * (N - j) / (N - k1) : mix(i0, i1, (j - k0) / (k1 - k0))));
    // (w1: the ring's middle width, the same for all its points; r: this point's own, dents and all)
    float w1 = loafWide(x, pr), r = length(p.yz) * w1 / max(loafWide(p.x, pr), 1e-5), cx = loafHigh(x, hi4), over = step(cx, -w1) * (step(j, k0 - 0.5) + step(k1 + 0.5, j)); if (over > 0.5) { x = x > x0 ? b1 : b0; cx = loafHigh(x, hi4); }
    float g = atan(p.z, p.y + 1e-6), A = abs(g), e = g < 0.0 ? -1.0 : 1.0, ph = acos(clamp(cx / max(w1, 1e-5), -1.0, 1.0)), on = step(A, uChord.x + 0.02), free = smoothstep(0.0, 0.5 * R, cx - w1);
    // (free: a ring the plane has not come to keeps its own places)
    float t = (1.0 - free) * (on > 0.5 ? A : A - (ph + (3.14159265 - ph) * (A - uChord.x) / (3.14159265 - uChord.x)));
    vec2 v = over > 0.5 ? vec2(cx, 0.0) : on > 0.5 && cx < w1 ? vec2(cx, w1 * sin(ph) * A / uChord.x) : r * vec2(cos(A - t), sin(A - t));
    if (on > 0.5 && cx < w1) t = 0.0;
    t *= e; n.yz = vec2(n.y * cos(t) + n.z * sin(t), n.z * cos(t) - n.y * sin(t)); v.y *= e;
    p = vec3(x, u2 * v.x + vec2(-u2.y, u2.x) * v.y); n.yz = u2 * n.y + vec2(-u2.y, u2.x) * n.z; vFlat = max(on, over) * step(cx, w1 + 0.03 * R);
  }
#endif
  p.yz += D * ((1.0 + c * p.x) * p.x * p.x); n.x -= (2.0 + 3.0 * c * p.x) * p.x * dot(D, n.yz); n = normalize(n);
  float hu = fract(iTint.g * 7.3 + iTint.b * 3.1); vCol.rgb = aCol.rgb * aCol.rgb * mix(vec3(0.80, 0.90, 0.98), vec3(1.16, 1.06, 0.92), hu);
  vBd = vec4(D, c, (i + 0.5) / 3.0); vSc = vec4(vec3(0.5 / H, 0.5 / R, 0.5 / (3.0 * R)) / uLess.w, tp);
}`;
// what the body is at the place on the cut: r how far from the nearest fold, g the light down there, b how pale, a how deep under the skin
const LOAF_AT = `
#ifdef GL_ES
#define VOL sampler3D
#else
#define VOL sampler2DArray
#endif
` + CELL_SHAPE + `
uniform highp VOL uVol; uniform sampler2D uPaint; highp vec4 qA; highp vec3 qC;
void loafAt(vec3 p) { p.yz = (p.yz - vBd.xy * ((1.0 + vBd.z * p.x) * p.x * p.x)) / (1.0 + vSc.w * p.x); qC = p * vSc.xyz + vec3(0.5, 0.5, vBd.w); qA = texture(uVol, qC); }
// (the walls and folds are drawn once, in a small picture by the two distances; its smaller levels soften the far ones)
void loafCut(inout Surf s) { vec4 c = texture(uPaint, qA.ar); s.alb = c.rgb * c.rgb * (c.a * qA.g + 1.0 - c.a); s.rough = 0.62; s.wet = 0.08; }
`;
// the few with real folds: the cut's own test. (The kinds lie one behind the other in the block: past its own third is another's.)
// 0.1333: the skin; 0.4034: 0.007 past the wall; 0.3: a fold's own face
const LOAF_IN = LOAF_AT + `
float d3In(vec3 d, vec3 N) { loafAt(vL + vLV * (d.y / vV.y)); return step(abs(qC.z - vBd.w), 0.1666) * step(0.1333, qA.a) * max(step(qA.a, 0.4034), step(qA.r, 0.3)); }`;
const HERO_BODY = 'void d3Body(inout Surf s, vec3 L) { if (d3Cut > 0.5) loafCut(s); }';
// the others: painted where their points lie on the plane
const LOAF_BODY = LOAF_AT + `
varying highp float vFlat;
void d3Body(inout Surf s, vec3 L) { if (vFlat > 0.998) { loafAt(L); loafCut(s); s.N = vec3(0.0, 1.0, 0.0); s.sun = 1.0; s.ao = 1.0; } }`;
// the floor and the wall: heights 0 the floor's, 1 the cut's
const TUB_MOVE = 'uniform highp vec2 uLow; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { p.y = p.y < 0.0 ? uLow.x - 0.56 : mix(uLow.x, uLow.y, p.y * 12.5); }';
// (one picture at a time: at the lid's height what the plane crosses there, going over into the plain floor as it sinks, then
// how much sky each place of the floor sees)
const TUB_BODY = 'uniform sampler2D uShade; uniform vec2 uMode; void d3Body(inout Surf s, vec3 L) { s.alb *= 0.80 + 0.4 * d3G.z; if (vKind.x < 0.5) { vec3 q = texture(uShade, vUv).rgb; float g = mix(1.0, q.r, uMode.y); s.ao = 0.25 + 0.75 * g; s.sun = 0.35 + 0.65 * g; s.alb = mix(s.alb, q, uMode.x); } }';
// what stands in the room. The sheets (part 0) are cut as they lean: a row over the plane slides down the lean to it, inner and
// outer face alike, so the rows end up on the true cut and the rim between them is its face. The microtubules (3) are pressed
// flat at the plane; the net, the Golgi stack, sugar and fat stand on the floor and sink with it, and are never cut.
const ROOM_MOVE = `
uniform highp vec2 uLow; uniform highp vec4 uDome; varying highp vec2 vFlat;   // (x: on the cut; y: how much of the ribosomes' dots)
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float o = p.y - uLow.y; vFlat = vec2(0.0);
  if (vKind.x < 0.5) { vBake.z *= 0.3; vFlat.y = 0.78 * smoothstep(0.75, 0.6, vKind.y); if (o > 0.0) { p.xz += normalize(p.xz - uDome.xy) * o * uDome.z; p.y = uLow.y; vFlat.x = 1.0; } }
  else if (vKind.x > 2.5 && vKind.x < 3.5) { if (o > 0.0) p.y = uLow.y; }
  else p.y += min(0.0, uLow.x - uDome.w);
}`;
const ROOM_BODY = `
uniform vec3 uRibo, uFaceA, uFaceB; varying highp vec2 vFlat;
void d3Body(inout Surf s, vec3 L) {
  s.alb = mix(s.alb * (0.86 + 0.28 * d3G.z), uRibo, vFlat.y * clamp(d3G.z * 6.0 - 3.0, 0.0, 1.0));
  if (vFlat.x > 0.998) { s.alb = abs(vUv.x - 0.5) < 0.2 ? uFaceB : uFaceA; s.N = vec3(0.0, 1.0, 0.0); s.sun = 1.0; s.ao = 1.0; }
}`;

SETS.cell = function (K) {
  const set = K.newSet('cell'), C = PL.cell, L = ZL(DIVE_LKEY.cell), U = Math.pow(10, L) / 2, um = CELL_UM / U, u = D3.u, lin = D3.lin;
  const GONE = [-5.2, -5.69, 17, 1.6], FROM = -4.06, TO = -5.7;
  const parts = [], uGone = { value: 1e4 }, uLift = { value: new THREE.Vector2(0, 1) }, uLow = { value: new THREE.Vector2(0, 1) }, uShade = { value: null }, uMode = { value: new THREE.Vector2(0, 0) }, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const c3 = h => { const c = lin(h); return { value: c.isColor || c.r !== undefined ? new THREE.Vector3(c.r, c.g, c.b) : Array.isArray(c) ? new THREE.Vector3(...c) : c }; };
  let vol = null;
  // the paint of a cut by its two distances, as models/cell-loaf.mjs, paint: across, how deep under the skin; down, how far from
  // the nearest fold; the square root of the colour, and 1 where nothing solid is
  function cellPaint() {
    const w = 512, h = 256, d = new Uint8Array(4 * w * h), P = ['#a9d8c6', '#7a3518', '#ffdc9c', '#cf6f2b', '#f0b05a'].map(k => c3(k).value.toArray()), st = (x, q) => Math.min(1, Math.max(0, x / q + .5)), mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const deep = (i + .5) / w * .30 - .04, f = (j + .5) / h * .20 - .06, in3 = st(deep - .074, .0012);
      const wall = mx(mx(P[0], P[1], st(deep - .024, .0012)), mx(P[2], P[4], Math.min(1, Math.max(0, (deep - .044) * 40))), st(deep - .044, .0012)), fold = mx(mx(P[1], P[2], st(f + .0195, .0012)), mx(P[4], P[3], sm(0, .06, f)), st(f, .0012));
      mx(wall, fold, in3).forEach((v, k) => { d[4 * (j * w + i) + k] = Math.round(255 * Math.sqrt(v)); }); d[4 * (j * w + i) + 3] = Math.round(255 * in3 * st(f, .0012));
    }
    const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.name = 'cell paint'; t.needsUpdate = true; return t;
  }
  // the block of distances out of its letters (models/cell-loaf.mjs, letters): a kind a call
  function cellBlock(k) {
    const a = FORMS.anchor('cell.vol'), n = a.nx * a.ny * a.nz, s = a.b[k], o = vol.d.subarray(4 * n * k);
    for (let c = 0, j = 0; c < 4; c++) for (let i = 0; i < n; i++, j++) { let z = s.charCodeAt(j) - 35; if (z > 57) z--; const v = z & 1 ? -(z + 1) / 2 : z / 2; o[4 * i + c] = (v + (i % a.nx ? o[4 * i - 4 + c] : 0)) & 255; }
  }
  const px = um_ => D3.px([0, 0, 0], um_);
  // a crowd's px at Z 0, where it stands (its way from the seat at the Z it is about 150 px wide)
  const px0 = name => { const c = FORMS.crowd(name); return i => { const T = c.tint, k = T[4 * i] / 255 * 3, kd = Math.min(2, Math.floor(k)), len = 2 * [.60, .90, 1.25][kd] * (.86 + .30 * (k - kd)) * c.pos[4 * i + 3]; let q = 0, Z = -5; for (let j = 0; j < 6; j++) { const w = Math.pow(10, Z) / 2 * 1e6, d = Math.min(Math.hypot(c.pos[4 * i] / w, c.pos[4 * i + 1] / w - 1.94, c.pos[4 * i + 2] / w - 3.33), Math.hypot(c.pos[4 * i] / w + 1.98, c.pos[4 * i + 1] / w - 2.87, c.pos[4 * i + 2] / w)); q = len / .5e6 * 370 * 3.859 / Math.max(.8, d); Z = Math.log10(q / 150); } return q; }; };
  function loafUni(more) {
    return Object.assign({ uGone, uLift, uVol: vol.tex, uPaint: vol.paint, uKH: { value: new THREE.Vector4(.60, .90, 1.25, .90) }, uKR: { value: new THREE.Vector4(.345, .40, .35, .40) }, uSnake: { value: new THREE.Vector3(0, .10, -.55) }, uLess: { value: new THREE.Vector4(.86, .30, .20, 1.06) } }, more);
  }
  const every = (m, is) => { m.defines.D3_GROWN = 1; if (is) m.defines[is] = 1; set.mats.push(m); return m; };
  const add = (p) => { if (p.crowd) p.g.scale.setScalar(um); set.group.add(p.g); p.g.traverse(o => { if (o.isMesh) { o.renderOrder = p.order || 0; set.prime.push(o.geometry); } }); parts.push(p); return p; };
  function build() {
    if (!vol) { const a = FORMS.anchor('cell.vol'), d = new Uint8Array(4 * a.nx * a.ny * a.nz * 3), T = THREE.Data3DTexture || THREE.DataTexture3D, t = new T(d, a.nx, a.ny, 3 * a.nz); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.name = 'cell vol'; vol = { d, tex: { value: t }, paint: { value: cellPaint() }, k: 0 }; return true; }
    if (vol.k < 3) { cellBlock(vol.k++); if (vol.k === 3) vol.tex.value.needsUpdate = true; return true; }
    uShade.value = FORMS.tex('cell.lid');
    const tub = FORMS.figure('cell.tub', l => { const m = D3.mat('wet', { geo: FORMS.geo('cell.tub', l), grain: true, move: TUB_MOVE, body: TUB_BODY, leave: true, uniforms: { uGone, uLow, uShade, uMode, uGrainK: { value: 37.5 } } }); set.mats.push(m); return m; });
    add({ name: 'cell.tub', g: tub, size: 25, at: (Z, w) => tub.at(Z, Z > FROM || Z <= TO ? 0 : w), cut: false, share: Z => Math.min(.55, .15 * Math.pow(10, 2 * (-4.6 - Z))) * (Z < -5.5 ? .5 : 1), order: 0 });
    for (const [name, cut] of [['cell.loaves.whole', false], ['cell.loaves.cut', true]]) {
      const g = FORMS.swarm(name, l => every(D3.mat('wet', { geo: FORMS.geo('cell.loaf', l), crowd: true, grain: cut ? undefined : 6, move: LOAF_MOVE, leave: true, uniforms: loafUni(cut ? { uChord: { value: new THREE.Vector2([6 / 14, 4 / 9, 1 / 3][l] * Math.PI, [12, 9, 7][l]) } } : null), body: cut ? LOAF_BODY : undefined }), cut ? 'CELL_CUT' : null), px0(name));
      add({ name, g, size: 1.8, crowd: 'cell.loaf', at: Z => g.at(Z), share: Z => Math.min(.14, .05 * Math.pow(10, 2 * (-4.6 - Z))), over: 1.2, order: 1 });
    }
    const room = FORMS.figure('cell.er', l => { const m = D3.mat('wet', { geo: FORMS.geo('cell.er', l), grain: true, move: ROOM_MOVE, body: ROOM_BODY, leave: true, uniforms: { uGone, uLow, uDome: { value: new THREE.Vector4(-2.88 / 12.5, 0, .62, .67 / 12.5) }, uGrainK: { value: 18 }, uRibo: c3('#4a4390'), uFaceA: c3('#ddd6f4'), uFaceB: c3('#7463b4') } }); set.mats.push(m); return m; });
    add({ name: 'cell.er', g: room, size: 9, at: (Z, w) => room.at(Z, Z > -4.35 || Z <= TO ? 0 : w), cut: false, share: () => .10, over: 1.4, order: 1 });
    for (const k of ['a', 'b', 'c']) {
      const n = 'cell.loaf.' + k, g = FORMS.swarm('cell.heroes.' + k, l => every(D3.mat('wet', { geo: FORMS.geo(n, l), crowd: true, move: LOAF_MOVE, leave: true, cut: 'cap', inside: LOAF_IN, body: HERO_BODY, uniforms: loafUni() }), 'CELL_HERO'));
      add({ name: n, g, size: { a: 1.1, b: 1.8, c: 2.5 }[k], crowd: n, at: Z => g.at(Z), cut: true, share: () => .02, over: 2.5, order: 2 });
    }
    return false;
  }
  const HX = C.box.map(v => v / U);
  return Object.assign(set, {
    L, Lkey: DIVE_LKEY.cell, child: diveChild('cell'), files: ['cell'], far: 'cell.lid', labels: [], prime: [],
    build,
    update(S, t) {
      const Z = S.dz, s = Math.pow(10, L - Z) * um;
      uGone.value = D3.leave(Z, ...GONE);
      uLift.value.set((u.uLid.value - (u.uCut.value - u.uTide.value)) / s, u.uCut.value / s); uLow.value.copy(uLift.value).multiplyScalar(um);
      const y = uLift.value.x, d = uLift.value.y - y; uMode.value.set(1 - sm(0, .32, d), sm(.32, 1.2, d)); uShade.value = FORMS.tex(d < .32 ? 'cell.lid' : 'cell.floor');
      for (const p of parts) p.at(Z, D3.px([0, 0, 0], p.size * s));
    },
    load(Z) { return parts.filter(p => p.g.draws).map(p => { let m = null; p.g.traverse(o => { if (!m && o.isMesh && o.visible) m = o.material; }); const o = { family: 'wet', name: p.name, share: p.share(Z), over: p.over || 1, ops: D3.ops(m).f }; if (p.cut) o.cut = 'cap'; return o; }); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, s = Math.pow(10, L - Z) * um;
      for (const p of parts) { c.draws += p.g.draws; c.tris += p.g.tris; const w = D3.px([0, 0, 0], p.size * s), st = FORMS.stats(p.crowd || p.name), l = st.px || [12]; c.models.push({ name: p.name, px: w, level: p.g.draws ? Math.max(0, l.findIndex(q => w >= q)) : -1, levels: l.map((q, i) => ({ px: q, tris: st.tris ? st.tris[i] : 0 })), here: p.g.draws > 0 }); }
      return c;
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX[0], Math.abs(p[1]) - HX[1], Math.abs(p[2]) - HX[2]), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.cell, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * 1.13, view); },
  });
};
