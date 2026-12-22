// All the way in 3, cell (S7): inside one liver cell. A crowd of mitochondria round the dome of the nucleus, the stacked
// sheets of the rough ER on its right and far side, tubes, the Golgi stack, stored sugar, fat, and the cell's own wall and
// floor. The models are data/cell.bin (src/models/cell.mjs), in thousandths of a millimetre from the focus.
// The room goes down like a lift: from Z -4.7 on the plane sinks, and all that stands in the room sinks with it and makes way
// for the dome, which comes up through the floor (models/cell-place.mjs says how; uWay). So nothing here is cut by a shader,
// born, shrunk or let go in sight: the opened mitochondria are opened models. They come in eight bodies with the same
// triangles, so one crowd draws them all: a copy reads its body's points from a table (uForm) by the corner's own number (its aUv).
// How the room goes: what stands on the floor goes down through it, a whole body at a time, as it came up; it is under the floor
// before the floor itself goes at uGone units (D3.leave), into the haze or, before your own room, thinner towards its edge
const CELL_SINK = `
uniform highp vec3 uDrop;   // one over the square of uGone, how deep a thing goes down, the square of the floor's depth under the focus
// (e: from the focus along the floor, l: how far the thing reaches: it is under before the floor's edge has come to its far end)
float cellSink(vec2 e, float l) { float r = length(e) + l; return -uDrop.y * smoothstep(0.08, 0.70, (r * r + uDrop.z) * uDrop.x); }
`;
const CELL_WAY = CELL_SINK + `
uniform highp vec4 uWay;   // the dome's middle x, z; how far things make way for it; how far the room has gone down
void cellWay(inout vec4 at, float l) { vec2 e = at.xz - uWay.xy; float r = length(e); at.xz += e * (uWay.z * clamp((12.0 - r) * 0.2, 0.0, 1.0) / r); at.y += uWay.w; at.y += cellSink(at.xz, l); }
vec3 cellHue(float h) { return mix(vec3(0.72, 0.84, 0.98), vec3(1.22, 1.06, 0.84), h) * (0.80 + 0.36 * fract(h * 5.7)); }
`;
// (tint: r which body and how long, g how it bows to the side, b its tone; as models/cell-place.mjs, openShape)
const OPEN_MOVE = CELL_WAY + `
uniform highp sampler2D uForm; uniform highp float uCorners;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = iTint.r * 8.0, v = min(floor(k), 7.0), l = 0.90 + 0.22 * (k - v);
  highp vec2 w = vec2((floor(aUv.x * 65535.0 + 0.5) + 0.5) / uCorners, (v + 0.5) * 0.0625); vec4 a = texture(uForm, w), b = texture(uForm, w + vec2(0.0, 0.5)); p = a.xyz; n = b.xyz; vBake.x = a.w;
  vUv = (vec2(mod(v, 2.0), floor(v * 0.5)) + p.xz / vec2(2.84, 1.065) + 0.5) * vec2(0.5, 0.25);
  float c = (iTint.g - 0.5) * 0.42 / (b.w * l); p.x *= l; p.z += c * p.x * p.x; n.x = n.x / l - 2.0 * c * p.x * n.z; n = normalize(n);
  at.xz += 0.012 * sin(uT * vec2(0.7, 0.62) + 40.0 * iTint.gb); cellWay(at, b.w * l * at.w);
  vCol.rgb = aCol.rgb * aCol.rgb; if (vKind.x < 0.5) vCol.rgb *= cellHue(iTint.b);
}`;
const OPEN_BODY = `
uniform sampler2D uPic;
void d3Body(inout Surf s, vec3 L) { if (vKind.x > 2.5 && vKind.x < 3.5) { s.alb = texture(uPic, vUv).rgb; s.wet = 0.12; s.rough = 0.62; } else s.alb *= 0.90 + 0.20 * d3G.z; }`;
// (tint: r kind and length, g how much it bends, b which way about its own axis; as loafShape)
const LOAF_MOVE = CELL_WAY + `
uniform highp vec4 uKH, uKR; uniform highp vec3 uSnake; uniform highp vec4 uLess;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = iTint.r * 3.0, i = min(floor(k), 2.0), l = uLess.x + uLess.y * (k - i);
  float H = (i < 0.5 ? uKH.x : i < 1.5 ? uKH.y : uKH.z) * l, R = i < 0.5 ? uKR.x : i < 1.5 ? uKR.y : uKR.z, c = i < 0.5 ? uSnake.x : i < 1.5 ? uSnake.y : uSnake.z;
  vec3 S = vec3(H / uKH.w, R / uKR.w, R / uKR.w); p *= S; n /= S;
  float tp = 0.13 * sin(6.2831853 * (7.3 * iTint.g + 3.1 * iTint.b)) / H; p.yz *= 1.0 + tp * p.x; n.x -= tp * dot(p.yz, n.yz);   // (one end fuller than the other)
  float a = iTint.b * 6.2831853; vec2 D = vec2(cos(a), sin(a)) * iTint.g * uLess.z / (H / l); c = c / (H / l);
  p.yz += D * ((1.0 + c * p.x) * p.x * p.x); n.x -= (2.0 + 3.0 * c * p.x) * p.x * dot(D, n.yz); n = normalize(n);
  at.xyz += 0.014 * sin(uT * vec3(0.7, 0.55, 0.62) + 40.0 * iTint.gbr); cellWay(at, H * at.w);
  vCol.rgb = aCol.rgb * aCol.rgb * cellHue(fract(iTint.g * 7.3 + iTint.b * 3.1));
}`;
const LOAF_BODY = 'void d3Body(inout Surf s, vec3 L) { s.alb *= 0.86 + 0.28 * d3G.z; }';
// the floor and the wall: heights 0 the floor's, 1 the cut's. On the floor a picture: at the lid's height the room itself from
// above, further down what shades it; the dome's own shade comes with the dome
const TUB_MOVE = `
uniform highp vec2 uLow; uniform highp vec4 uWay, uBoxC; uniform highp vec2 uMode, uDisc; uniform vec3 uNuc;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  p.y = p.y < 0.0 ? uLow.x - 0.56 : mix(uLow.x, uLow.y, p.y * 12.5);
  vec2 e = p.xz - uWay.xy; float r = length(e); vUv = (p.xz - e * (uWay.z * clamp(2.4 - 2.5 * r, 0.0, 1.0) / max(r, 0.01)) - uBoxC.xy) * uBoxC.zw;   // (the picture makes way with the things)
  if (vKind.x < 0.5) {
    vBake.z = 0.3 + (r * r - uMode.y) * 11.0;   // (the dome's own shade round its foot)
    float w = clamp(uDisc.x - r * r * uDisc.y, 0.0, 0.9); vCol.rgb = mix(vCol.rgb, uNuc, w); vBake.w = (1.0 - w) * uMode.x;   // (the dome under the floor, seen through it until it is out)
  }
}`;
const TUB_BODY = `
uniform sampler2D uPic; uniform highp vec4 uWay; uniform highp vec2 uMode;
void d3Body(inout Surf s, vec3 L) {
  if (vKind.x < 0.5) {
    if (vBake.z < 0.1) discard;   // (within the dome there is no floor)
    s.alb = mix(s.alb, texture(uPic, vUv).rgb, vBake.w);
    s.ao = min(vBake.z, 1.0); s.sun = s.ao; s.thin = 1.0;
  } else s.alb *= 0.86 + 0.28 * d3G.z;
  d3Hz.y *= clamp(2.1 - dot(vP, vP) * uWay.w, 0.0, 1.0);
}`;
// what stands in the room, in the cell's own unit
const ROOM_MOVE = CELL_SINK + `
uniform highp vec4 uWay;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec2 e = p.xz - uWay.xy; float r = length(e); p.xz += e * (uWay.z * clamp(2.4 - 2.5 * r, 0.0, 1.0) / r); p.y += uWay.w; p.y += cellSink(p.xz, 0.0);
  if (vKind.x < 0.5) vBake.z *= 0.40; else if (vKind.x < 4.5) vBake.z *= 0.25;
}`;
const ROOM_BODY = `
uniform sampler2D uPic; uniform vec3 uRibo;
void d3Body(inout Surf s, vec3 L) {
  s.alb *= 0.88 + 0.24 * d3G.z;
  vec3 w = texture(uPic, vUv * 22.857).rgb;   // (a sheet's ribosomes; the sugar's fine rosettes; all else looks at the tile's first corner, where b is 1)
  if (vKind.x < 0.5) s.alb = mix(s.alb, uRibo * w.g, w.r); else s.alb *= w.b;
}`;

SETS.cell = function (K) {
  const set = K.newSet('cell'), C = PL.cell, L = ZL(DIVE_LKEY.cell), U = Math.pow(10, L) / 2, UM = 1e-6 / U, u = D3.u, lin = D3.lin;
  // (these are models/cell-place.mjs's: PLANE, FLOOR, GONE, domeR, wayOf)
  const PLANE = 2.27, DEEP = 1.6, GONE = [-5.05, -6.35, 11.5, .62], FROM = -4.06, TO = -6.35, DX = C.nucleus.at[0] * 1e6, DY = C.nucleus.at[1] * 1e6, NR = C.nucleus.r * 1e6;
  const domeR = y => Math.sqrt(Math.max(0, NR * NR - Math.pow(Math.max(0, y - DY), 2)));
  const R2 = Math.pow(domeR(.67) * UM, 2);
  const V2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), V3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const parts = [], uGone = { value: 1e4 }, uDrop = V3(0, 0, 0), uDropC = V3(0, 0, 0), uWay = V4(DX, C.nucleus.at[2] * 1e6, 0, 0), uWayF = V4(DX * UM, C.nucleus.at[2] * 1e6 * UM, 0, 0), uWayC = V4(DX * UM, C.nucleus.at[2] * 1e6 * UM, 0, 0), uLow = V2(0, 1), uFloor = { value: null }, uMode = V2(0, 0), uDisc = V2(0, 0), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // a level's eight bodies as one table: a row a body its points (and the light there), eight rows on its normals (and its half length)
  const O0 = [0, 0, 0], HALF = [0.92, 1.30, 0.66, 1.02, 1.18, 0.80, 0.96, 0.72], tables = [];
  function* table(l) {
    const n = FORMS.geo('cell.open', l).attributes.position.count, d = new Float32Array(4 * n * 16);
    for (let v = 0; v < 8; v++) {
      const g = FORMS.geo(v ? 'cell.open.' + v : 'cell.open', l), A = g.attributes, P = A.position.array, N = A.aN.array, B = A.aBake.array, [lo, size] = g.userData.box; if (A.position.count !== n) throw new Error('cell.open: body ' + v + ' has other corners');
      for (let i = 0; i < n; i++) {
        if (i % 256 === 255) yield;
        const o = 4 * (v * n + i), q = o + 32 * n; for (let k = 0; k < 3; k++) d[o + k] = lo[k] + P[3 * i + k] / 65535 * size[k]; d[o + 3] = B[4 * i] / 255;
        let x = Math.max(-1, N[2 * i] / 32767), y = Math.max(-1, N[2 * i + 1] / 32767), z = 1 - Math.abs(x) - Math.abs(y); const t = Math.max(-z, 0); x += x < 0 ? t : -t; y += y < 0 ? t : -t; const w = Math.hypot(x, y, z) || 1; d[q] = x / w; d[q + 1] = y / w; d[q + 2] = z / w; d[q + 3] = HALF[v];
      }
    }
    const t = new THREE.DataTexture(d, n, 16, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'cell bodies ' + l; t.needsUpdate = true; return { value: t };
  }
  // a copy's px at Z 0. The few round the focus, which the page comes close to, change level early, one by one (the finest from Z -5.09 to -5.13);
  // the others by how long they are from the headset's seat, the less the further off to the side, or a little from the page's.
  // (A copy is on a level's list from the first one's time on, drawn or not, so the waves are kept apart)
  const px0 = (name, long) => { const c = FORMS.crowd(name), cl = (v, a, b) => Math.min(b, Math.max(a, v)); return i => {
    if (Math.hypot(c.pos[4 * i], c.pos[4 * i + 2]) < 4.5) return 850 * Math.pow(10, -5.09 - .04 * (i * .618 % 1));
    const len = 2 * long(c.tint[4 * i] / 255) * c.pos[4 * i + 3]; let q = 0, Z = -5;
    for (let j = 0; j < 8; j++) { const w = Math.pow(10, Z) / 2 * 1e6, x = c.pos[4 * i] / w, y = c.pos[4 * i + 1] / w, z = c.pos[4 * i + 2] / w, d = Math.max(.8, Math.hypot(x, y - 1.94, z - 3.33)), k = (-(y - 1.94) * 1.94 - (z - 3.33) * 3.33) / d / 3.854, see = k > .72 ? 1 : k > .3 ? .5 + .5 * (k - .3) / .42 : .5 * cl((k + .3) / .6, 0, 1); q = len / .5e6 * 370 * 3.859 * Math.max(.8 * see / d, .6 / Math.max(.8, Math.hypot(x + 1.98, y - 2.87, z))); Z = .5 * Z + .5 * Math.log10(q / 300); }
    return q; }; };
  const every = m => { m.defines.D3_GROWN = 1; set.mats.push(m); return m; }, keep = m => { set.mats.push(m); return m; };
  const add = p => { if (p.crowd) p.g.scale.setScalar(UM); set.group.add(p.g); p.g.traverse(o => { if (o.isMesh) { o.renderOrder = p.order || 0; set.prime.push(o.geometry); } }); parts.push(p); return p; };
  const KH = [.62, .92, 1.30], KR = [.345, .40, .35];
  function* build() {
    while (tables.length < 3) { tables.push(yield* table(tables.length)); yield; }
    uFloor.value = FORMS.tex('cell.lid'); FORMS.tex('cell.ribo').wrapS = FORMS.tex('cell.ribo').wrapT = THREE.RepeatWrapping;
    const X0 = (C.at[0] - C.box[0]) / U, Z0 = (C.at[2] - C.box[2]) / U;
    const tub = FORMS.figure('cell.tub', yield* diveMats('cell.tub', l => keep(D3.mat('wet', { geo: FORMS.geo('cell.tub', l), grain: true, haze: 'pixel', move: TUB_MOVE, body: TUB_BODY, leave: true, uniforms: { uGone, uLow, uPic: uFloor, uLater: { value: FORMS.tex('cell.floor') }, uMode, uNuc: { value: lin('#a898c0') }, uDisc, uWay: uWayF, uBoxC: V4(X0, Z0, U / (2 * C.box[0]), U / (2 * C.box[2])), uGrainK: { value: 37.5 } } })))); yield;   // (uLater: no uniform of the shader's; it sends the second picture to the card with the first)
    add({ name: 'cell.tub', g: tub, size: 25, at: (Z, w) => tub.at(Z, Z > (GL.sets.lobule && GL.sets.lobule.stand ? -3.3 : FROM) || Z <= -5.86 ? 0 : w),   // (its floor has gone down by then; the lobule's stand-in has no picture of this cell: it lies there from -3.3 itself)
       share: Z => Math.min(.36, .15 * Math.pow(10, 2 * (-4.6 - Z))) * (Z < -5.75 ? .25 : Z < -5.5 ? .6 : 1), order: 5 });   // (after all that stands in it: it is the dearest here)
    const px1 = px0('cell.opens', r => { const k = r * 8, v = Math.min(7, Math.floor(k)); return HALF[v] * (.90 + .22 * (k - v)); }); yield* FORMS.sort('cell.opens', px1);
    const opens = FORMS.swarm('cell.opens', yield* diveMats('cell.opens', l => every(D3.mat('wet', { geo: FORMS.geo('cell.open', l), crowd: true, grain: 6, move: OPEN_MOVE, body: OPEN_BODY, uniforms: { uDrop, uWay, uForm: tables[l], uCorners: { value: tables[l].value.image.width }, uPic: { value: FORMS.tex('cell.faces') }, uGrainA: { value: .35 } } }))), px1); yield;
    add({ name: 'cell.opens', g: opens, size: 2.0, crowd: 'cell.open', at: Z => opens.at(Z), share: Z => Math.min(.16, .06 * Math.pow(10, 2 * (-4.6 - Z))), over: 1.3, order: 2 });
    // (the coarsest level is given itself to grow from: one program for all three)
    const far = FORMS.geo('cell.loaf', 2); if (!far.attributes.aFrom) { far.setAttribute('aFrom', far.attributes.position); far.setAttribute('aFromN', far.attributes.aN); }
    const px2 = px0('cell.loaves', r => { const k = r * 3, i = Math.min(2, Math.floor(k)); return KH[i] * (.86 + .30 * (k - i)); }); yield* FORMS.sort('cell.loaves', px2);
    const loaves = FORMS.swarm('cell.loaves', yield* diveMats('cell.loaves', l => every(D3.mat('wet', { geo: FORMS.geo('cell.loaf', l), crowd: true, grain: 6, move: LOAF_MOVE, body: LOAF_BODY, uniforms: { uDrop, uWay, uKH: V4(...KH, KH[1]), uKR: V4(...KR, KR[1]), uSnake: V3(0, .10, -.55), uLess: V4(.86, .30, .34, 0), uGrainA: { value: .35 } } }))), px2); yield;
    add({ name: 'cell.loaves', g: loaves, size: 1.8, crowd: 'cell.loaf', at: Z => loaves.at(Z), share: Z => Math.min(.12, .05 * Math.pow(10, 2 * (-4.6 - Z))), over: 1.2, order: 1 });
    const ribo = lin('#4a3f86'), room = FORMS.figure('cell.er', yield* diveMats('cell.er', l => keep(D3.mat('wet', { geo: FORMS.geo('cell.er', l), grain: true, move: ROOM_MOVE, body: ROOM_BODY, uniforms: { uDrop: uDropC, uWay: uWayC, uPic: { value: FORMS.tex('cell.ribo') }, uGrainK: { value: 18 }, uGrainA: { value: .4 }, uRibo: V3(...ribo.map(v => v * 1.75)) } }))));
    add({ name: 'cell.er', g: room, size: 9, at: (Z, w) => room.at(Z, Z > -4.35 || Z <= TO ? 0 : w), share: () => .12, over: 1.4, order: 1 });
  }
  const HX = C.box.map(v => v / U);
  return Object.assign(set, {
    L, Lkey: DIVE_LKEY.cell, child: diveChild('cell'), files: ['cell'], far: 'cell.lid', labels: [], prime: [],
    build,
    update(S, t) {
      const Z = S.dz, s = Math.pow(10, L - Z) * UM, plane = u.uCut.value / s, cut = PLANE - Math.log(1 + Math.exp(1.5 * (PLANE - .4 / s))) / 1.5, tide = (u.uLid.value - (u.uCut.value - u.uTide.value)) / s + cut - plane, way = .5 * (domeR(cut - DEEP) - domeR(PLANE - DEEP));
      const low = tide - 2.5 * (1 - sm(-5.9, -5.66, Z)) / s;   // (once it is bare the floor itself goes down, or its edge would cut across the dome)
      uGone.value = D3.leave(Z, ...GONE); { const g = uGone.value / s, h = cut - tide + 1.1; uDrop.value.set(1 / (g * g), h, tide * tide); uDropC.value.set(1 / (g * g * UM * UM), h * UM, tide * tide * UM * UM); uWayF.value.w = u.uMed.value.w * 2.2 / (uGone.value * uGone.value); }   // (its edge thins out before your own room only)
      uLow.value.set(low, plane).multiplyScalar(UM);
      uWay.value.z = way; uWay.value.w = cut - PLANE; uWayC.value.z = uWayF.value.z = way * UM; uWayC.value.w = uWay.value.w * UM;
      const d = cut - tide; uMode.value.set(d < .32 ? 1 - sm(0, .32, d) : sm(.32, 1.0, d) * .97, Math.sign(1.5 - tide) * Math.pow((tide > 1.5 ? 9 : domeR(low)) * UM, 2)); uFloor.value = FORMS.tex(d < .32 ? 'cell.lid' : 'cell.floor');
      { const m = uMode.value, k = .96 * Math.exp((DY + NR - Math.max(low, .67)) / .75) * (d < .32 ? 1 - m.x : 1); uDisc.value.set(k, k / R2); }   // (as the lid has it: the dimmer the deeper)
      for (const p of parts) p.at(Z, D3.px(O0, p.size * s));
    },
    load(Z) { return parts.filter(p => p.g.draws).map(p => { let m = null; p.g.traverse(o => { if (!m && o.isMesh && o.visible) m = o.material; }); return { family: 'wet', name: p.name, share: p.share(Z), over: p.over || 1, ops: D3.ops(m).f }; }); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, s = Math.pow(10, L - Z) * UM;
      for (const p of parts) { c.draws += p.g.draws; c.tris += p.g.tris; const w = D3.px([0, 0, 0], p.size * s), st = FORMS.stats(p.crowd || p.name), l = st.px || [12]; c.models.push({ name: p.name, px: w, level: p.g.draws ? Math.max(0, l.findIndex(q => w >= q)) : -1, levels: l.map((q, i) => ({ px: q, tris: st.tris ? st.tris[i] : 0 })), here: p.g.draws > 0 }); }
      return c;
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX[0], Math.abs(p[1]) - HX[1], Math.abs(p[2]) - HX[2]), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q.cell, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * 1.13, view); },
  });
};
