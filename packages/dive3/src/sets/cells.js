// All the way in 3, among the cells (S6), a part of lobule.js: the plates of liver cells round the focus, cut flush by the plane;
// the channels between them with their lining, red cells that squeeze through one behind the other, a Kupffer cell; and our own
// cell's piece, until the cell's own set takes it over. Models: data/cells.bin (src/models/cells.mjs), in thousandths of a
// millimetre from the focus, laid by uScale like the ground; the red cells' ways are PL.lob.channels.
const CELL_MOVE = `
uniform highp float uRise, uSink; uniform highp vec2 uRing;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { p.xz *= min(1.0, uRing.x / (length(p.xz) * uScale + 1e-6)); p.y = p.y * uRise + uSink; n = normalize(vec3(n.x * uRise, n.y, n.z * uRise)); }`;
// vKind.w: how much of the cells' insides show (cells.lids, a tint about a half); vKind.x: 1 on the channels' floor. uOwn: for our
// own cell, its set's picture of the same cut and how far it has come over this one
const CELL_BODY = `
uniform sampler2D uLids, uOwnPic; uniform highp vec2 uRed; uniform highp vec4 uOwn; uniform vec3 uGlow, uTone;
void d3Body(inout Surf s, vec3 L) {
  vec3 t = texture(uLids, vUv).rgb; float w = vKind.w;
  s.alb *= uTone * (t * (2.0 * w) + (1.0 - w));
  s.alb = mix(s.alb, texture(uOwnPic, (L.xz - uOwn.xy) * uOwn.z).rgb, uOwn.w * w);
  s.glow = uGlow * (vKind.x * (1.0 + uRed.x * sin(vUv.x * 84.0 - uRed.y)));
}`;
// a copy in the blood. A red cell's place is its way (iPos.x: a row of uWays, 64 points of a channel), how far along it stood at
// first (iPos.y, um) and its depth; iQuat.x: the way's length, 0 for what stands still (then iPos is its place); iQuat.w: its turn.
// iTint: its tone, how far it leans over (about the way it goes), how much it is bent. uFlow: how far all have gone (um); uWide: how
// wide one is a unit from your eyes (px): none is drawn too small to be a disc; uReach: where they end (um)
const CELL_WAYS = 40, CELL_LEAN = `
uniform highp sampler2D uWays; uniform highp float uFlow, uWide, uReach;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  highp float w = iQuat.w, l = iQuat.x;
  if (l > 0.0) {
    highp float g = mod(iPos.y + uFlow, l), u = g / l * 63.0, i = min(floor(u), 62.0), row = (iPos.x + 0.5) / ${CELL_WAYS.toFixed(1)};
    highp vec2 A = texture(uWays, vec2((i + 0.5) / 64.0, row)).xy, B = texture(uWays, vec2((i + 1.5) / 64.0, row)).xy, m = mix(A, B, u - i); w += atan(B.y - A.y, B.x - A.x);
    float px = uWide / max(0.8, length(vec3(m.x * uScale, 1.7, m.y * uScale - 3.33)));
    at = vec4(m.x, iPos.z, m.y, iPos.w * clamp(min(g, l - g) / 7.0, 0.0, 1.0) * clamp((uReach - length(m)) / 8.0, 0.0, 1.0) * smoothstep(9.0, 17.0, px));
  }
  q = vec4(0.0, sin(-0.5 * w), 0.0, cos(0.5 * w));
  float a = iTint.g * 1.5708, b = iTint.b, c = cos(a), s = sin(a); vec3 P = vec3(p.x, -p.y, p.z), N = n;
  P.y -= b * 0.075 * P.x * P.x; N = normalize(vec3(N.x + 0.15 * b * P.x * N.y, N.yz));
  P.yz = vec2(c * P.y - s * P.z, s * P.y + c * P.z); N.yz = vec2(c * N.y - s * N.z, s * N.y + c * N.z);
  p = vec3(P.x, -P.y, P.z); n = N; vCol.rgb = aCol.rgb * aCol.rgb * (0.7 + 0.6 * iTint.r);
}`;

function D3_CELLS(set, K, F, N) {
  const U = 1e-6, FROM = -2.95, OUT = -5.5, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const V3 = h => ({ value: new THREE.Vector3(...D3.lin(h)) }), hold = { value: null };
  const u = { uScale: { value: 1 }, uField: N.uField, uGone: N.uGone, uRise: { value: 1 }, uSink: { value: 0 }, uRing: N.uRing, uLids: hold, uRed: N.uRed, uGlow: { value: new THREE.Vector3() }, uTone: { value: new THREE.Vector3(1, 1, 1) }, uOwnPic: hold, uOwn: { value: new THREE.Vector4(0, 0, 0, 0) } };
  const mine = Object.assign({}, u, { uOwnPic: { value: null }, uOwn: { value: new THREE.Vector4(0, 0, 0, 0) }, uTone: { value: new THREE.Vector3(1, 1, 1) } }), blood = { uScale: u.uScale, uField: N.uField, uGone: N.uGone, uWays: { value: null }, uFlow: { value: 0 }, uWide: { value: 0 }, uReach: { value: 0 } };
  const c = PL.cell, X0 = (c.at[0] - c.box[0]) / U, Z0 = (c.at[2] - c.box[2]) / U; mine.uOwn.value.set(X0, Z0, 1, 0);
  const uBox = (c.box[0] > c.box[2] ? c.box[0] : c.box[2]) * 2 / U;
  const BLOOD = V3('#c81a26').value.multiplyScalar(.5), SHOWN = N.uBlood.value.clone().multiplyScalar(.5);
  let block = null, ring = null, own = null, reds = [], kup = null, step = 0, R = 340;
  // a few copies with their numbers given once ([iPos, iQuat, iTint] each): a level a mesh, one of them drawn
  function crowd(name, list) {
    const st = FORMS.stats(name), P = st.px, n = list.length, all = P.map((q, l) => {
      const s = FORMS.geo(name, l), g = new THREE.InstancedBufferGeometry(); g.index = s.index; for (const k in s.attributes) g.setAttribute(k, s.attributes[k]);
      const put = (k, size, f) => g.setAttribute(k, new THREE.InstancedBufferAttribute(Float32Array.from({ length: size * n }, (_, i) => f(Math.floor(i / size), i % size)), size));
      put('iPos', 4, (i, c) => list[i][0][c]); put('iQuat', 4, (i, c) => list[i][1][c]); put('iTint', 4, (i, c) => list[i][2][c]); put('iWin', 2, (i, c) => (c ? -99 : 9));
      g.userData = Object.assign({}, s.userData); g.boundingSphere = s.boundingSphere; g.instanceCount = n;
      const m = D3.mat('wet', { geo: g, crowd: true, cut: 'ride', morph: false, grain: true, move: CELL_LEAN, uniforms: Object.assign({}, blood) }), o = new THREE.Mesh(g, m); set.mats.push(m); o.frustumCulled = false; o.visible = false; o.name = `${name} ${l}`; set.group.add(o); set.prime.push(g); return o;
    });
    return {
      show(px) { let i = -1; if (px >= P[P.length - 1] * .7) { i = P.findIndex(q => px >= q); if (i < 0) i = P.length - 1; } this.at = i; this.draws = i < 0 ? 0 : 1; this.tris = i < 0 ? 0 : n * st.tris[i]; all.forEach((o, l) => { o.visible = l === i; }); },
      at: -1, tris: 0, draws: 0,
    };
  }
  // the red cells: the channels as rows of a picture of numbers, as far out as they show, and each cell's own numbers; those in
  // the two channels beside our cell first
  const REDS = 128;
  function lay() {
    const h = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, d = new Float32Array(4 * 64 * CELL_WAYS), near = [], far = []; let row = 0;
    PL.lob.channels.forEach((l, k) => {
      let P = l.pts.map(p => [p[0] / U, p[1] / U]); const inn = P.map(p => Math.hypot(p[0], p[1]) < REDS), a = inn.indexOf(true), b = inn.lastIndexOf(true); if (a < 0 || row >= CELL_WAYS) return; P = P.slice(Math.max(0, a - 1), b + 2);
      const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = S[S.length - 1]; if (len < 12) return;
      for (let j = 0, i = 1; j < 64; j++) { const q = len * j / 63; while (i < S.length - 1 && S[i] < q) i++; const f = (q - S[i - 1]) / (S[i] - S[i - 1] || 1), o = 4 * (64 * row + j); d[o] = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f; d[o + 1] = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f; }
      const list = P.some(p => Math.hypot(p[0], p[1]) < 24) ? near : far;
      for (let s = 6 * h(k, 1), n = 0; s < len; n++) { const v = j => h(k * 37 + n, j), e = v(3), c = v(4); list.push([[row, s, 5.1 + .8 * e, .86 + .16 * c], [len, 0, 0, .5 * (v(2) - .5)], [e, .35 + .6 * v(2), .3 + .7 * c, 1]]); s += 8.5 + 9 * v(5) + (v(6) > .8 ? 11 : 0); }
      row++;
    });
    const t = new THREE.DataTexture(d, 64, CELL_WAYS, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.name = 'the red cells\u2019 ways'; t.needsUpdate = true; blood.uWays.value = t; return [near, far];
  }
  // (the lobules' floor and the beds of the wide veins wear the same material, so that they cost no program of their own)
  const solo = (name, uniforms) => { const g = FORMS.geo(name, 0), m = D3.mat('wet', { geo: g, cut: 'ride', grain: false, move: CELL_MOVE, body: CELL_BODY, uniforms }), o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; set.mats.push(m); set.group.add(o); set.prime.push(g); return o; };
  return {
    build() {   // (a part a load step)
      if (step === 0) { const t = FORMS.tex('cells.lids'); if ('colorSpace' in t) t.colorSpace = THREE.NoColorSpace; else t.encoding = THREE.LinearEncoding; t.needsUpdate = true; hold.value = mine.uOwnPic.value = t; block = solo('cells.block', u); own = solo('cells.own', mine); N.floor = solo('lob.floor', Object.assign({}, u, { uScale: N.uScale, uRise: { value: 1 }, uSink: N.uSink, uGlow: { value: new THREE.Vector3() }, uTone: { value: new THREE.Vector3(1, 1, 1) } })); ring = solo('lob.ring', Object.assign({}, u, { uScale: N.uScale })); { const a = FORMS.anchor('ring'); N.uHole.value.set(a.x, a.z, 0); R = a.R; } }
      else if (step === 1) for (const l of lay()) reds.push(crowd('cells.red', l)); else kup = crowd('cells.kupffer', [[21, -17.4, .1, .5], [-52, 19.5, 3.1, .4]].map(([x, z, way, tone]) => [[x, 6.9, z, 1], [0, 0, 0, way], [tone, 0, 0, 1]]));
      return ++step < 3;
    },
    update(S, t) {
      if (step < 3) return;
      const Z = S.dz, s = U * 2 / Math.pow(10, Z), on = Z < FROM && Z > OUT; u.uScale.value = s; N.uHole.value.z = on ? 1 / (R - 1.5) : 0;
      N.uBlood.value.copy(SHOWN).multiplyScalar(2 - 1.2 * sm(-2.6, -2.15, Z)); if (!on) { for (const o of [block, ring, own]) o.visible = false; for (const g of [...reds, kup]) g.show(0); return; }
      u.uRise.value = .12 + .88 * sm(FROM, FROM - .3, Z);
      const k = 1 - sm(-3.0, -3.45, Z); u.uGlow.value.copy(BLOOD).multiplyScalar(.16 + 1.15 * k); N.uBlood.value.copy(SHOWN).multiplyScalar(.8 + 1.2 * k);
      block.visible = ring.visible = true; FORMS.trim(block, Z); FORMS.trim(ring, Z);
      // our own cell: the cell's set has it from Z -4.06 on, with a picture of its own that this one turns into
      const pic = FORMS.has('tex', 'cell.lid'); if (pic && mine.uOwnPic.value === hold.value) { mine.uOwnPic.value = FORMS.tex('cell.lid'); mine.uOwn.value.set(X0, Z0, 1 / uBox, 0); }
      own.visible = Z > (pic ? -4.06 : -4.6); mine.uOwn.value.w = pic ? sm(-3.6, -4.0, Z) : 0; { const q = 1 - sm(-3, -3.35, Z), g = 1 + .3 * sm(-3.2, -3.7, Z), a = 1 - .15 * q, b = 1 - .03 * q; u.uTone.value.set(a, 1, b); mine.uTone.value.set(a * g, g, b * g); }   // (as red as the painted ground they come out of)
const far = D3.px([0, .4, 0], s); blood.uFlow.value = 4 * t; blood.uWide.value = 7.8 * s * 1428; blood.uReach.value = Math.min(REDS, 13 / s);   // (far: px a thousandth of a millimetre has at the focus)
      reds.forEach((g, i) => g.show(Z < -3.05 && Z > -5.2 ? (i ? Math.min(160, 7.8 * far * (Z < -4 ? .4 : 1)) : 7.8 * far) : 0)); kup.show(Z < -3.1 && Z > -5.2 ? 20 * far : 0);
    },
    share: Z => (Z < FROM ? Math.min(1, .3 * Math.pow(10, 2 * (-3.2 - Z))) : 0),   // (of the whole eye; the ground has the rest)
    load(Z) { return Z < FROM && Z > OUT ? [{ family: 'wet', name: 'cells.block', share: .95 * this.share(Z), over: 1.15, ops: D3.ops(block.material).f }] : []; },
    counts(Z) {
      const on = Z < FROM && Z > OUT, c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] };
      if (block && on) { for (const o of [block, ring, own]) if (o.visible) { c.draws++; c.tris += lobTris(o); } if (kup) for (const [g, name, d] of [...reds.map(g => [g, 'cells.red', 7.8]), [kup, 'cells.kupffer', 20]]) { c.draws += g.draws; c.tris += g.tris; if (g === reds[1]) continue; const st = FORMS.stats(name), w = D3.px([0, .4, 0], d * u.uScale.value), l = st.px.findIndex(q => w >= q); c.models.push({ name, px: w, level: g.at, levels: st.px.map((q, i) => ({ px: q, tris: st.tris[i] })), here: g.draws > 0 }); } }
      return c;
    },
  };
}
