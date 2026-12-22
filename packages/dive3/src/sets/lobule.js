// All the way in 3, lobule (S6): the liver as the cutting plane opens it. A carved, wet landscape of lobules, each about a
// millimetre across: channels full of blood run from the vessels at its corners in to a vein in its middle. The models are
// data/tissue.bin (src/models/tissue.mjs), in tenths of a millimetre from the focus; the cells beside the focus are cells.js.
//   lob.field   2,500 copies of one unrolled lobule: each corner of a copy asks the table uSides for its own lobule's outline, so
//               neighbours share their borders to the digit and no two are alike. Channels and cells are worked out for each pixel
//               from a picture of distances (lob.plan), at least so many pixels wide, and so never crawl or shimmer
// Its scale: everything rides in the plane, laid by uScale; the relief is a share of the view at first and the true one at the end.
const LOB_UM = .01, LOB_V0 = .12, LOB_VEIN = .65, LOB_ROWS = 2600;
// iPos: the middle's x, the lobule's number (its row in uSides), z; iQuat: turn and flip of its pattern, how deep it sits, its vein's
// size; iTint: tone; a: small for our own lobule, which has a picture of its own. uForm: how far the border falls, how unequal the
// tops are, how deep the vein is (units); uCalm: the relief goes near the focus, inside x to y units
const LOB_MOVE = `
uniform highp sampler2D uSides; uniform highp vec4 uForm; uniform highp vec2 uCalm; uniform vec3 uWall, uInner, uPale, uDeep, uKey; uniform highp vec3 uSeat; uniform highp float uPix;
varying vec4 vWay, vLob; varying vec3 vHalf; varying highp vec2 vHol;
uniform highp vec2 uRing, uRed; uniform highp vec3 uHole;
vec3 lobSide(float a, float row) {
  float k = floor(a), y = (row + 0.5) / ${LOB_ROWS.toFixed(1)}; vec4 p = texture(uSides, vec2((k + 0.5) * 0.125, y)), q = texture(uSides, vec2((k + 1.5) * 0.125, y));
  return mix(p.xyz, q.xyz, a - k);
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float a = p.x, v = p.z; vec3 e = lobSide(a, at.y); float R = length(e.xy), w = ${LOB_VEIN.toFixed(2)} * 2.0 * iQuat.w; vec2 u = e.xy / R;
  float t = max(v - ${LOB_V0}, 0.0) * ${(1 / (1 - LOB_V0)).toFixed(5)}, r = v < ${LOB_V0} ? w * v * ${(1 / LOB_V0).toFixed(4)} : mix(w, R, t);
  vec2 c = at.xz + u * r; float calm = smoothstep(uCalm.x, uCalm.y, length(c) * uScale), f = uForm.x * calm;
  c += 0.5 * smoothstep(6.0, 16.0, length(c)) * vec2(sin(c.y * 0.61 + 1.3 * sin(c.x * 0.37)), sin(c.x * 0.67 + 1.7 * sin(c.y * 0.31) + 2.0));   // (borders bend; not beside the focus)
  c *= min(1.0, uRing.x / (length(c) * uScale + 1e-6));   // (past the cut's edge there is none: what would lie there is drawn in to it)
  vHol = uHole.z > 0.0 ? (c * 100.0 - uHole.xy) * uHole.z : vec2(9.0);
  float lip = clamp((0.155 - v) * 12.0, 0.0, 1.0), deep = lip * lip * (3.0 - 2.0 * lip);
  p = vec3(c.x - at.x, f * t * t * t + uForm.y * calm * iQuat.z + uForm.z * deep + 1.2 * e.z * e.z * smoothstep(0.74, 0.95, t) * smoothstep(0.36, 0.0, abs(fract(a + 0.5) - 0.5)), c.y - at.z);
  float s = uForm.z * lip * (1.0 - lip) * ${(72 * LOB_V0).toFixed(3)} / w;
  n = normalize(vec3(-u.x * s, 1.0, -u.y * s));
  vWay = vec4(u, vec2(-u.y, u.x) * iQuat.y); vec3 W = vec3(c.x * uScale, uPlane, c.y * uScale), S = uSeat - W;
  vLob = vec4(t, 3.0 * f / (R - w), (1.0 - v) * R * 5.236 + 4.0 * iTint.r - uRed.y, 10.0 / max(length(S) * uPix, 0.17)); vHalf = normalize(normalize(S) + uKey);
  vUv = vec2(iQuat.y * a * 0.125 + iQuat.x, 0.5 * (clamp(v, 0.002, 0.998) + (iTint.a < 0.5 ? 1.0 : 0.0)));
  vCol.rgb = mix(mix(mix(uInner, uWall, min(t * 1.5, 1.0)) * (1.5 + iTint.r * iTint.r), 2.0 * uPale, e.z * smoothstep(0.55, 1.0, t)), uDeep, deep); vCol.a = 1.0;
  vBake.x = 0.85 - 0.45 * deep; vKind.y = uRing.y * (1.0 - deep); at.y = 0.0; q = vec4(0.0, 0.0, 0.0, 1.0);
}`;
// uHole: the middle of the disc where the cells stand (um), one over its radius. uChan: what is added to the way to a trunk's or branch's edge, and
// to any channel's (in 32 um; less: drawn wider, 2: not shown yet). uRed: how far the pattern in the blood shows; its way. Light: the
// kit's dry one, which leaves room for the pictures, with one lobe of the key as sheen (the wet family would cost 70 more a pixel)
const LOB_BODY = `
uniform sampler2D uPlan, uSlope; uniform highp vec2 uChan, uRed; uniform vec3 uBlood;
varying vec4 vWay, vLob; varying vec3 vHalf; varying highp vec2 vHol;
void d3Body(inout Surf s, vec3 L) {
  if (dot(vHol, vHol) < 1.0) discard;   // (there stand the cells themselves: cells.js)
  vec4 t = texture(uPlan, vUv); vec3 g = texture(uSlope, vUv).rgb;
  float c = clamp(0.5 - min(t.a + uChan.y, g.b + uChan.x) * vLob.w, 0.0, 1.0);
  // (the cushion's slope for each pixel, so that a copy of 24 triangles is as round as one of 400, and the channels' shoulders)
  s.N.xz += vWay.xy * (vLob.x * vLob.x * vLob.y + g.r - 0.5) + vWay.zw * (g.g - 0.5); s.N = normalize(s.N);
  s.alb = t.rgb * (s.alb * (1.0 - c) + uBlood * (c * (1.0 + uRed.x * sin(vLob.z))));
  float h = dot(s.N, vHalf); h *= h; h *= h; h *= h; s.glow = uKeyC * (h * s.wet * s.alb.g);   // (none in the blood, little in the grooves)
}`;

// a group of vessels: drawn out one way or the other (iTint.g), its colours and its outline a picture
const LOB_PORT = `
uniform highp float uSink;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { p.xz *= vec2(1.41421 * iTint.g, 0.70711 / iTint.g); p.y += uSink; vCol.rgb = vec3(iTint.r); }`;
const LOB_PORT_BODY = `
uniform sampler2D uPort;
void d3Body(inout Surf s, vec3 L) { vec4 t = texture(uPort, vUv); if (t.a < 0.5) discard; s.alb *= t.rgb * t.rgb; }`;

// a crowd whose coarsest level has the finer ones' program too (the kit gives it one more, to let a copy grow at its birth: here a
// lobule is uncovered by the cut and a group of vessels comes five pixels wide)
function lobOne(G) { for (const o of G.children) { o.material.defines.D3_GROWN = 1; o.material.needsUpdate = true; } return G; }

// a crowd at Z, without the copies at the end of each level's list that are not born yet (the kit's shader hides those, but their
// corners would still be worked out: 580,000 triangles of vessels at Z -2.6)
function lobAt(G, Z) {
  G.at(Z); G.tris = G.draws = 0;
  for (const o of G.children) { if (!o.visible) continue; const g = o.geometry, W = g.userData.win; let n = g.instanceCount; while (n > 0 && W[2 * n - 2] < Z) n--; g.instanceCount = n; o.visible = n > 0; if (n) { G.draws++; G.tris += n * g.userData.tris; } }
}

// how wide copy i of a crowd is at Z 0, `size` metres across, such that its levels change when it is that wide from the seat: a far
// copy nears the horizon as it grows and may never be wide enough for the finer ones
function lobWide(name, unit, size) {
  const c = FORMS.crowd(name), P = FORMS.stats(c.of).px, at = (i, p) => {
    const x = c.pos[4 * i] * unit, z = c.pos[4 * i + 2] * unit, q = Z => { const s = 2 / Math.pow(10, Z); return size(i) * s * 370 * 3.859 / Math.max(.8, Math.hypot(x * s, 1.7, z * s - 3.33)); };
    let a = -1, b = -5; if (q(b) < p) return 0; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (q(m) >= p) b = m; else a = m; } return p * Math.pow(10, b);
  };
  return i => at(i, P[0]) || .5 * at(i, P[1]) || 1e-9;
}

const lobTris = o => (o.geometry.drawRange.count === Infinity ? o.geometry.index.count : Math.min(o.geometry.index.count, o.geometry.drawRange.count)) / 3;

SETS.lobule = function (K) {
  const set = K.newSet('lobule'), Lkey = DIVE_LKEY.lobule, L = ZL(Lkey), U0 = 1e-4;   // (a model unit, m)
  const Rd = PL.body.Rd, dc = PL.body.Fo[2] - PL.body.C[2], sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // the radius (m) of the cut the plane makes in the liver's dome at Z: 0 until it reaches the dome's top
  const cutR = Z => { const h = dc + .4 * Math.pow(10, Z) / 2; return h < Rd ? Math.sqrt(Rd * Rd - h * h) : 0; }, FROM = Math.log10(2 * (Rd - dc) / .4), TO = -4.45;
  const V2 = (x, y) => ({ value: new THREE.Vector2(x, y) }), V3 = h => ({ value: new THREE.Vector3(...D3.lin(h)) }), V4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const N = { uScale: { value: 1 }, uField: { value: 1e6 }, uGone: { value: 1e4 }, uSides: { value: null }, uPlan: { value: null }, uSlope: { value: null }, uPort: { value: null }, uForm: V4(0, 0, 0, 0), uCalm: V2(0, 1e-3), uRing: V2(-1, 1), uSink: { value: 0 }, uSinkG: { value: 0 }, uChan: V2(0, 0), uHole: { value: new THREE.Vector3(0, 0, 0) }, uPix: { value: 1 }, uRed: V2(1, 0), uWall: V3('#8e3a44'), uInner: V3('#5e1e2a'), uBlood: V3('#e43442'), uDeep: V3('#2a0a10'), uPale: V3('#94625a') };
  let field = null, groups = null, floor = null, cells = null;
  function sides() {   // the outlines as a picture of numbers: a row a lobule, its eight points (and the first again) from its middle, units, and how pale
    const c = FORMS.crowd('lob.sides'), d = new Float32Array(4 * 9 * LOB_ROWS);
    for (let i = 0; i < c.n; i++) { const row = c.pos[4 * i], k = c.pos[4 * i + 1]; for (let j = 0; j < 2; j++) for (const o of k + j ? [k + j] : [0, 8]) { const at = 4 * (9 * row + o); d[at] = c.quat[4 * i + 2 * j] / 32767 * 12; d[at + 1] = c.quat[4 * i + 2 * j + 1] / 32767 * 12; d[at + 2] = Math.pow(c.tint[4 * i + j] / 255, 2); } }
    const e = new Float32Array(4 * 8 * LOB_ROWS); for (let r = 0; r < LOB_ROWS; r++) e.set(d.subarray(4 * 9 * r, 4 * (9 * r + 8)), 32 * r);
    const t = new THREE.DataTexture(e, 8, LOB_ROWS, THREE.RGBAFormat, THREE.FloatType); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'lobule outlines'; t.needsUpdate = true; return t;
  }
  // (a picture of numbers, not of colours)
  const plain = n => { const t = FORMS.tex(n); if ('colorSpace' in t) t.colorSpace = THREE.NoColorSpace; else t.encoding = THREE.LinearEncoding; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; };   // (4: a lobule is squashed to thin lines from afar)
  return Object.assign(set, {
    L, Lkey, child: diveChild('lobule'), files: ['tissue', 'cells'], far: null, labels: [], prime: [],
    build(K2, F) {
      if (!N.uSides.value) { N.uSides.value = sides(); N.uPlan.value = plain('lob.plan'); N.uSlope.value = plain('lob.slope'); N.uPort.value = plain('lob.port'); return true; }
      if (!field) {
        field = lobOne(FORMS.swarm('lob.field', l => { const m = D3.mat('dry', { geo: FORMS.geo('lob.field', l), crowd: true, cut: 'ride', move: LOB_MOVE, body: LOB_BODY, uniforms: Object.assign({}, N) }); set.mats.push(m); return m; }, lobWide('lob.field', U0, i => (i ? 1e-3 : 3e-3))));
        set.group.add(field); field.traverse(o => { if (o.isMesh) set.prime.push(o.geometry); }); return true;
      }
      if (!groups) {
        const own = u => ({ uScale: N.uScale, uField: N.uField, uGone: N.uGone, uRing: N.uRing, uSink: u }), mk = (n, l, u) => { const m = D3.mat('wet', { geo: FORMS.geo(n, l), crowd: true, cut: 'ride', grain: false, move: LOB_PORT, body: LOB_PORT_BODY, uniforms: Object.assign(own(u), { uPort: N.uPort }) }); set.mats.push(m); return m; };
        groups = lobOne(FORMS.swarm('lob.groups', l => mk('lob.groups', l, N.uSinkG), lobWide('lob.groups', U0, i => 2.4e-4 * FORMS.crowd('lob.groups').pos[4 * i + 3])));
        set.group.add(groups);
        groups.traverse(o => { if (o.isMesh) set.prime.push(o.geometry); }); return true;
      }
      if (!cells) cells = D3_CELLS(set, K, F, N);
      return cells.build();
    },
    update(S, t) {
      const Z = S.dz, s = U0 * 2 / Math.pow(10, Z), on = Z < FROM && Z > TO; field.visible = on;
      N.uScale.value = s;
      const R = cutR(Z) / U0 * s, H = Math.pow(10, Z) / 2 / 370 * 1e6; N.uRing.value.set(R, 1);   // (H: um a pixel at the focus)
      const amp = Math.min(1.0, .11 / s * sm(-1.5, -1.75, Z)) * (1 - .85 * sm(-2.5, -3.2, Z));
      N.uForm.value.set(amp, .35 * amp, Math.min(.22 / s, 9) * sm(-1.75, -2.2, Z), 0);
      N.uSink.value = .6 * amp; N.uSinkG.value = .42 * amp * (1 - sm(-2.6, -2.95, Z));
      { const a = Math.max(.15 * sm(-2.2, -2.6, Z), 8.0 * s * sm(-2.6, -3, Z)); N.uCalm.value.set(a, a + .01 + 1.4 * sm(-2.2, -2.9, Z)); }
      const wide = p => Math.max(0, p * H / 2 - 5) + .45 * H;   // (.45: what the smaller copies of the picture lose of a thin line)
      N.uChan.value.set((-8 - wide(3) + 60 * sm(-2.2, -1.9, Z)) / 32, (-8 - wide(2.2) + 40 * sm(-2.58, -2.3, Z)) / 32);
      N.uPix.value = H / 3.86;
      N.uRed.value.set(.14 - .14 * sm(-3.05, -3.4, Z), 52360 * 2.5e-5 * t % 6.2831853);
      floor = N.floor; groups.visible = on && Z < -1.95; if (floor) floor.visible = on && FORMS.trim(floor, Z) > 0; if (on) { lobAt(field, Z); if (groups.visible) lobAt(groups, Z); } cells.update(S, t);
    },
    load(Z) { return (field && Z < FROM && Z > TO ? [{ family: 'dry', name: 'lob.field', share: Math.min(.75, .05 * Math.pow(10, 2.2 * (FROM - Z))) * (cells ? 1 - cells.share(Z) : 1), over: 1.15, ops: D3.ops(field.children[0].material).f }] : []).concat(cells ? cells.load(Z) : []); },
    counts(Z) {
      const c = cells ? cells.counts(Z) : { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }; if (!field) return c;
      const on = Z < FROM && Z > TO, w = D3.px([0, .4, 0], 2e-3 / Math.pow(10, Z));
      if (on) { for (const g of [field, groups]) if (g.visible) { c.draws += g.draws; c.tris += g.tris; } if (floor && floor.visible) { c.draws++; c.tris += lobTris(floor); } } 
      const say = (name, w, on) => { const st = FORMS.stats(name), l = st.px.findIndex(q => w >= q); c.models.push({ name, px: w, level: on ? (l < 0 ? st.px.length - 1 : l) : -1, levels: st.px.map((q, i) => ({ px: q, tris: st.tris[i] })), here: on }); };
      say('lob.tile', w, on); if (groups) say('lob.group', D3.px([0, .4, 0], 2.4e-4 * 2 / Math.pow(10, Z)), on && groups.visible); return c;
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const q = Math.pow(10, L - Z), F = dqRot(DIVE.Q.lobule, set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * q, q, view); },
  });
};
