// The stand-in levels' own tools (the spine's builder's; no other set needs them): plain bodies made at load, in the file
// format's arrays, drawn through D3.mat, each part shown, born and morphed by its width on screen as the contract asks.
// src/build.mjs pastes this file only while a set still calls stStand or stParts; it goes with the last stand-in.

// ------------------------------------------------------------------------------------------------- a mesh --
const stS16 = x => Math.max(-32767, Math.min(32767, Math.round(x * 32767)));
function stOct(n) {   // a normal as two 16-bit numbers (octahedral), never adding up to exactly 32767 (the format's rule)
  const l = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) || 1, s = v => (v < 0 ? -1 : 1);
  let x = n[0] / l, y = n[1] / l;
  if (n[2] < 0) [x, y] = [(1 - Math.abs(y)) * s(x), (1 - Math.abs(x)) * s(y)];
  const o = [stS16(x), stS16(y)];
  if (Math.abs(o[0]) + Math.abs(o[1]) === 32767) o[0] += o[0] > 0 ? -1 : 1;
  return o;
}
const stUnit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const stCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const stDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// the byte that says a tube's axis t about the normal n (the format's one frame for the tangent)
function stTan(n, t) {
  const s = n[2] < 0 ? -1 : 1, k = -1 / (s + n[2]), m = n[0] * n[1] * k;
  const a = Math.atan2(stDot(t, [m, s + n[1] * n[1] * k, -n[1]]), stDot(t, [1 + s * n[0] * n[0] * k, s * m, -s * n[0]]));
  return Math.round(((a / (2 * Math.PI)) % 1 + 1) % 1 * 256) & 255;
}
// a generator run to its end at once
const stAll = g => { let r; do r = g.next(); while (!r.done); return r.value; };
// a mesh in the making. o of each shape: { col (linear rgb), ao, rough, cut ([this surface's signed radius, the solid's
// other], model units), thick (model units), part }
class StMesh {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.k = []; this.f = []; this.i = []; }
  v(p, n, o = {}) {
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]);
    const c = o.col || [.5, .5, .5]; this.c.push(c[0], c[1], c[2], o.rough === undefined ? .6 : o.rough);
    this.b.push(o.ao === undefined ? 1 : o.ao, 1, o.thick || 0, o.axis ? stTan(n, o.axis) : 0); this.k.push(o.cut ? o.cut[0] : 0, o.cut ? o.cut[1] : 0); this.f.push(o.part || 0);
    return this.p.length / 3 - 1;
  }
  t(a, b, c) {   // (turned to face the way its normals do)
    const P = this.p, N = this.n, q = i => [P[3 * i], P[3 * i + 1], P[3 * i + 2]], A = q(a), B = q(b), C = q(c);
    const f = stCross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]]);
    const d = f[0] * (N[3 * a] + N[3 * b] + N[3 * c]) + f[1] * (N[3 * a + 1] + N[3 * b + 1] + N[3 * c + 1]) + f[2] * (N[3 * a + 2] + N[3 * b + 2] + N[3 * c + 2]);
    if (d < 0) this.i.push(a, c, b); else this.i.push(a, b, c);
  }
  // rows of a ring each, joined: at(j, i) gives [p, n, o]; closed round
  rings(rows, sides, at, open = false) { return stAll(this.ringing(rows, sides, at, open)); }
  // (the same a few rows at a time, for a load step: yield* m.ringing(..); geoing() is geo's)
  *ringing(rows, sides, at, open = false) {
    const id = [], w = open ? sides + 1 : sides;
    for (let j = 0; j < rows; j++) { if (j % 2) yield; for (let i = 0; i < w; i++) id.push(this.v(...at(j, i))); }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < sides; i++) { if (!i && j % 4 === 3) yield; const a = j * w + i, b = j * w + (i + 1) % w, c = a + w, d = b + w; this.t(id[a], id[b], id[d]); this.t(id[a], id[d], id[c]); }
    return this;
  }
  // an ellipsoid, r a number or [x, y, z]; turn: v => v (a rotation)
  ball(...a) { return stAll(this.balling(...a)); }
  *balling(c, r, rows, sides, o = {}, turn = v => v) {
    const R = Array.isArray(r) ? r : [r, r, r], u = Array.isArray(r) ? null : r, s = o.inside ? -1 : 1;
    return yield* this.ringing(rows + 1, sides, (j, i) => {
      const a = Math.PI * j / rows, b = 2 * Math.PI * i / sides, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
      const q = turn([d[0] * R[0], d[1] * R[1], d[2] * R[2]]), n = turn(stUnit([d[0] / R[0], d[1] / R[1], d[2] / R[2]]));
      return [[c[0] + q[0], c[1] + q[1], c[2] + q[2]], n.map(x => x * s), Object.assign({ cut: u ? [u * s, 0] : undefined }, o, typeof o.col === 'function' ? { col: o.col(d) } : null)];
    });
  }
  // a tube along points (closed by round ends), r a number or a function of the place along it (0..1)
  tube(pts, r, sides, o = {}) {
    const n = pts.length, R = typeof r === 'function' ? r : () => r, T = pts.map((_, i) => stUnit([0, 1, 2].map(k => pts[Math.min(n - 1, i + 1)][k] - pts[Math.max(0, i - 1)][k])));
    let U = stUnit(stCross(T[0], Math.abs(T[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
    const rows = [], cap = 3;
    for (let i = 0; i < n; i++) {
      U = stUnit([0, 1, 2].map(k => U[k] - T[i][k] * stDot(U, T[i])));
      const V = stCross(T[i], U), q = R(n > 1 ? i / (n - 1) : 0), row = (off, k, along) => rows.push({ c: [0, 1, 2].map(j => pts[i][j] + T[i][j] * off * q), U, V, T: T[i], q: q * k, k, along });
      if (i === 0) for (let j = 0; j < cap; j++) { const a = Math.PI / 2 * j / cap; row(-Math.cos(a), Math.max(1e-3, Math.sin(a)), -Math.cos(a)); }
      row(0, 1, 0);
      if (i === n - 1) for (let j = cap - 1; j >= 0; j--) { const a = Math.PI / 2 * j / cap; row(Math.cos(a), Math.max(1e-3, Math.sin(a)), Math.cos(a)); }
    }
    return this.rings(rows.length, sides, (j, i) => {
      const w = rows[j], a = 2 * Math.PI * i / sides, d = [0, 1, 2].map(k => w.U[k] * Math.cos(a) + w.V[k] * Math.sin(a)), x = Math.sqrt(Math.max(0, 1 - w.along * w.along));
      return [[0, 1, 2].map(k => w.c[k] + d[k] * w.q), stUnit([0, 1, 2].map(k => d[k] * x + w.T[k] * w.along)), Object.assign({ cut: [w.q || 1e-6, 0], axis: w.T }, o, typeof o.col === 'function' ? { col: o.col(j / (rows.length - 1)) } : null)];
    });
  }
  // a flat many-sided face with sides: outline [[x, z]...] from y0 to y1; hole: a smaller outline of as many corners
  prism(out, y0, y1, o = {}, hole = null, bottom = false) {
    const n = out.length, up = [0, 1, 0], mid = out.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), side = o.side ? Object.assign({}, o, o.side) : o;
    const face = (y, nn) => {
      if (hole) for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [out[i], out[j], hole[j], hole[i]].map(p => this.v([p[0], y, p[1]], nn, o)); this.t(q[0], q[1], q[2]); this.t(q[0], q[2], q[3]); }
      else { const c = this.v([mid[0], y, mid[1]], nn, o), q = out.map(p => this.v([p[0], y, p[1]], nn, o)); for (let i = 0; i < n; i++) this.t(c, q[i], q[(i + 1) % n]); }
    };
    const wall = (L, s) => { for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n], e = [b[0] - a[0], b[1] - a[1]]; let nn = stUnit([e[1], 0, -e[0]]); const m = [(a[0] + b[0]) / 2 - mid[0], (a[1] + b[1]) / 2 - mid[1]]; if ((nn[0] * m[0] + nn[2] * m[1]) * s < 0) nn = nn.map(x => -x); const q = [[a, y0], [b, y0], [b, y1], [a, y1]].map(([p, y]) => this.v([p[0], y, p[1]], nn, side)); this.t(q[0], q[1], q[2]); this.t(q[0], q[2], q[3]); } };
    face(y1, up); if (bottom) face(y0, [0, -1, 0]); wall(out, 1); if (hole) wall(hole, -1);
    return this;
  }
  // the file format's arrays, the places as f32 (a box of 0 and 1), as FORMS.geo gives them
  geo() { return stAll(this.geoing()); }
  *geoing() {
    const n = this.p.length / 3, g = new THREE.BufferGeometry(), A = (name, a, k, norm) => g.setAttribute(name, new THREE.BufferAttribute(a, k, norm));
    let tm = 0; for (let i = 0; i < n; i++) tm = Math.max(tm, this.b[4 * i + 2]); tm = tm || 1; yield;
    // (aCut is a share of the box's longest side, and the box here is 1: a cut radius over 1 does not fit, so the box grows)
    let mx = 1; for (let i = 0; i < 2 * n; i++) mx = Math.max(mx, Math.abs(this.k[i]) * 1.001); yield;
    const pos = new Float32Array(3 * n), nrm = new Int16Array(2 * n), col = new Uint8Array(4 * n), bake = new Uint8Array(4 * n), kind = new Uint8Array(4 * n), uv = new Uint16Array(2 * n), cut = new Int16Array(2 * n);
    const by = x => Math.max(0, Math.min(255, Math.round(x * 255)));
    for (let i = 0; i < n; i++) {
      if (i % 256 === 255) yield;
      for (let k = 0; k < 3; k++) { pos[3 * i + k] = this.p[3 * i + k] / mx; col[4 * i + k] = by(Math.sqrt(Math.max(0, this.c[4 * i + k]))); }
      col[4 * i + 3] = by(this.c[4 * i + 3]);
      nrm.set(stOct([this.n[3 * i], this.n[3 * i + 1], this.n[3 * i + 2]]), 2 * i);
      bake[4 * i] = by(this.b[4 * i]); bake[4 * i + 1] = 255; bake[4 * i + 2] = by(this.b[4 * i + 2] / tm); bake[4 * i + 3] = this.b[4 * i + 3];
      kind[4 * i] = this.f[i]; cut[2 * i] = stS16(this.k[2 * i] / mx); cut[2 * i + 1] = stS16(this.k[2 * i + 1] / mx);
    }
    A('position', pos, 3, false); A('aN', nrm, 2, true); A('aCol', col, 4, true); A('aBake', bake, 4, true); A('aKind', kind, 4, true); A('aUv', uv, 2, true); A('aCut', cut, 2, true);
    g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    g.userData = { box: [[0, 0, 0], [mx, mx, mx]], thickMax: tm, tris: this.i.length / 3 };
    return g;
  }
}
// copies of a mesh: list of { p, s, q ([x, y, z, w]), tint (0..1 rgb as painted), win ([Z in, Z out]) }, in leaving order
const stCrowd = (g, list) => stAll(stCrowding(g, list));
function* stCrowding(g, list) {
  const L = list.slice().sort((a, b) => (a.win ? a.win[1] : -99) - (b.win ? b.win[1] : -99)), n = L.length, i = new THREE.InstancedBufferGeometry();
  const pos = new Float32Array(4 * n), quat = new Int16Array(4 * n), tint = new Uint8Array(4 * n), win = new Float32Array(2 * n);
  yield; for (let j = 0; j < n; j++) {
    const c = L[j]; if (j % 128 === 127) yield;
    pos.set([c.p[0], c.p[1], c.p[2], c.s === undefined ? 1 : c.s], 4 * j); quat.set((c.q || [0, 0, 0, 1]).map(stS16), 4 * j);
    tint.set((c.tint || [1, 1, 1]).map(x => Math.round(Math.max(0, Math.min(1, x)) * 255)).concat(255), 4 * j); win.set(c.win || [99, -99], 2 * j);
  }
  i.index = g.index; for (const k in g.attributes) i.setAttribute(k, g.attributes[k]);
  i.setAttribute('iPos', new THREE.InstancedBufferAttribute(pos, 4)); i.setAttribute('iQuat', new THREE.InstancedBufferAttribute(quat, 4, true));
  i.setAttribute('iTint', new THREE.InstancedBufferAttribute(tint, 4, true)); i.setAttribute('iWin', new THREE.InstancedBufferAttribute(win, 2));
  i.userData = Object.assign({}, g.userData, { n, win }); i.instanceCount = n;
  return i;
}
const stYaw = a => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const stLerp = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f), stSm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// a number 0..1 from a place (smooth, two octaves), for fields and marks on the land: nothing random
const stHash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function stNoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (stHash(i, j) * (1 - u) + stHash(i + 1, j) * u) * (1 - v) + (stHash(i, j + 1) * (1 - u) + stHash(i + 1, j + 1) * u) * v;
}

// ------------------------------------------------------------------------------------------------ the parts --
// A level's parts, each one draw: { name, size (its width, level units; none: a ground, never small), at (its middle from
// the focus, level units), levels: [{ px, geo }] (finest first; px: from that width on), mat(level, geo) (a D3 material),
// from, to (Z: drawn for from >= Z > to), born (false: whole at once), min (px it starts at, 8 unless said), set(Z, uniforms, mesh), tris(Z) (where it draws a
// part of itself), share, over (test H's) }.
// What shows is a function of Z and the seat alone. Returns the contract's update, load and counts.
function stParts(set, L, parts, name = null) {
  const G = name ? new THREE.Group() : set.group, at = [0, 0, 0];
  if (name) { G.name = 'd3:' + name; set.group.add(G); }
  for (const p of parts) {
    p.meshes = p.levels.map((l, i) => {
      const o = new THREE.Mesh(l.geo, l.mat || p.mat(i, l.geo));   // (l.mat: made in a step before, stStand)
      o.name = p.name; o.frustumCulled = false; o.visible = false; o.renderOrder = p.order || 0;
      G.add(o); set.mats.push(o.material);
      return o;
    });
    p.size = p.size || Infinity; p.at = p.at || [0, 0, 0];   // (never the scratch one: px() writes it)
  }
  const px = (p, Z) => { const s = Math.pow(10, L - Z); at[0] = p.at[0] * s; at[1] = p.at[1] * s; at[2] = p.at[2] * s; return p.size === Infinity ? 1e6 : D3.px(at, p.size * s); };
  const level = (p, Z, w) => (w < (p.min || 8) || (p.from !== undefined && Z > p.from) || (p.to !== undefined && Z <= p.to) ? -1 : p.levels.findIndex(l => w >= l.px));
  const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  // what of a part is drawn: [level, how long it has been there, how long it is over its time] (decades), as D3.melt wants them. A part
  // that starts or ends at a Z of its own comes and goes the same way as a level does
  const D8 = (w, px) => Math.log10(w / px), shown = (p, Z, w) => {
    const k = level(p, Z, w), W = D3.meltW(Z), out = [], n = p.levels.length;
    if (k < 0) { if (p.to !== undefined && Z <= p.to && p.to - Z < W && w >= (p.min || 8)) { const i = p.levels.findIndex(l => w >= l.px); if (i >= 0) out.push([i, Infinity, p.to - Z]); } return out; }
    const by = p.size === Infinity ? Infinity : k < n - 1 ? D8(w, p.levels[k].px) : D8(w, p.min || 8), from = p.from === undefined ? Infinity : p.from - Z;
    out.push([k, Math.min(by, from), -Infinity]); if (k < n - 1 && by < W) out.push([k + 1, from, by]);
    return out;
  };
  const inWin = (g, Z) => { const w = g.userData.win; if (!w) return 1; const z = Z + D3.meltW(Z); let n = g.userData.n; while (n > 0 && w[2 * n - 1] >= z) n--; return n; };
  return {
    parts,
    update(S) {
      const Z = S.dz;
      for (const p of parts) {
        const w = px(p, Z), on = shown(p, Z, w);
        for (let i = 0; i < p.meshes.length; i++) {
          const o = p.meshes[i], q = on.find(x => x[0] === i); o.visible = !!q;
          if (!q) continue;
          const U = o.material.uniforms; D3.melt(o.material, q[1], q[2], D3.meltW(Z));
          U.uBorn.value = p.born === false || p.size === Infinity ? 1 : cl(Math.log10(w / 8) / 0.3);
          if (o.geometry.userData.win) o.geometry.instanceCount = inWin(o.geometry, Z);
          if (p.leave) U.uGone.value = D3.leave(Z, ...p.leave);   // (its material made with leave: true)
          if (p.set) p.set(Z, U, o, w);
        }
      }
    },
    load(Z) {
      const out = [];
      for (const p of parts) {
        const w = px(p, Z), k = level(p, Z, w);
        if (k < 0) continue;
        const m = p.meshes[k].material, d = m.userData.d3 || { family: p.family || 'dry' };
        const sh = typeof p.share === 'function' ? p.share(Z) : p.share !== undefined ? p.share : Math.min(.8, Math.PI / 4 * w * w / (1700 * 1700));
        out.push({ family: d.family, share: sh, over: p.over || 1, ops: D3.ops(m).f, name: p.name });
      }
      return out;
    },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] };
      for (const p of parts) {
        const w = px(p, Z), k = level(p, Z, w);
        const inZ = !((p.from !== undefined && Z > p.from) || (p.to !== undefined && Z <= p.to));
        if (p.size !== Infinity) c.models.push({ name: (name || set.key) + '.' + p.name, px: w, level: k, levels: p.levels.map(l => ({ tris: l.geo.userData.tris, px: l.px })), here: inZ });
        for (const [i] of shown(p, Z, w)) {
          const g = p.meshes[i].geometry, n = g.userData.win ? inWin(g, Z) : 1;
          if (!n) continue;
          c.draws++; c.tris += (p.tris ? p.tris(Z) : g.userData.tris) * n;
          if (p.meshes[i].material.transparent) c.glass += typeof p.share === 'function' ? p.share(Z) : p.share || .5;
        }
      }
      return c;
    },
  };
}
// the Z a level starts to draw at (diveOn's rule), where its parent leaves it its place
const stOnAt = key => ZL(DIVE_LKEY[key]) - Math.log10(8 / (2 * DIVE_PX));
// how far (m) something of `size` metres is from being `px` wide: the Z it is that wide at, at the focus
const stZAt = (size, px) => Math.log10(2 * size * DIVE_PX / px);
// metres from the focus in the person's frame P to a level's own, focus at 0 (the content's axes)
const stP = (p, unit) => diveRotP([p[0] - PL.body.Fo[0], p[1] - PL.body.Fo[1], p[2] - PL.body.Fo[2]]).map(v => v / unit);
const stAdd = (...L) => ({
  update(S, t) { for (const l of L) l.update(S, t); },
  load: Z => L.flatMap(l => l.load(Z)),
  counts: Z => L.map(l => l.counts(Z)).reduce((a, b) => ({ draws: a.draws + b.draws, tris: a.tris + b.tris, points: a.points + b.points, segs: a.segs + b.segs, glass: a.glass + b.glass, models: (a.models || []).concat(b.models || []) })),
});
// a whole stand-in set in the contract's shape: o { files, far, sdf, cover, parts(F, L) -> [the parts, or what stParts or a
// D3_* call gave] (a generator or not: `yield* stLanding(..)`, `yield* m.geoing()`), labels, drawn, rings() -> [k0, k1] (the land's rings it needs) }
function stStand(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey);
  let P = null;
  const F0 = () => set.F || [0, 0, 0];
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: o.files || [], far: o.far || null, prime: [], labels: o.labels || [], stand: true,
    *build(K2, F) {
      if (o.rings) yield* stRowsMade(...o.rings());
      const parts = yield* diveOf(o.parts(F, L, set)), own = parts.filter(p => p.levels), more = parts.filter(p => p.update);
      for (const p of own) for (let i = 0; i < p.levels.length; i++) { p.levels[i].mat = p.mat(i, p.levels[i].geo); yield; }
      P = stAdd(...(own.length ? [stParts(set, L, own)] : []), ...more);
      set.group.traverse(o => { if (o.geometry) set.prime.push(o.geometry); });
    },
    update(S, t) { P.update(S, t); },
    // (test H's: what lies behind another is not shaded, so a level is at most 1.1 of the view, less what its child covers)
    load(Z) {
      if (!P) return [];
      const l = P.load(Z), sum = l.reduce((a, b) => a + b.share * b.over, 0), c = DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key) + 1]];
      const most = 1.1 * (1 - (c && c.cover ? c.cover(Z, 2.5) : 0));
      if (sum > most) for (const x of l) x.share *= most / sum;
      return l;
    },
    counts: Z => (P ? P.counts(Z) : { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }),
    sdf: o.sdf || (p => Math.hypot(p[0], p[1], p[2]) - (o.reach || 1)), contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    // the share of the view's disc (radius `view`) the level covers: a ball's by default
    cover(Z, view = 1) { if (o.cover) return o.cover(Z, view); const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], F0()); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s * (o.reach || 1), view); },
  }, o.drawn ? { drawn: o.drawn } : null);
}

// ------------------------------------------------------------------------------------------------- the land --
// One ground for the globe, the region, the city, the park and the picnic: rings about the focus's foot, a twelfth wider
// each, coloured by one function of the place, so each level's part of it meets the next without a seam. Metres in the
// content's frame (x east, y up, z south) from the focus; r along the ground.
const ST_RE = () => ZF('size_earth') / 2, ST_Q = 1.085, ST_N = 96;
const stRing = r => Math.round(Math.log(r) / Math.log(ST_Q));               // (the ring at about r metres)
const stFoot = () => PL.body.blanketTop - PL.body.Fo[2] - 0.012;            // (the ground under the focus, m)
let ST_MASK = null, ST_RIVER = null, ST_REF = null;
function stMasks() { if (ST_MASK) return false; ST_MASK = { land: geoMask(GEO.land), patch: geoMask(GEO.patch) }; ST_REF = geoLocal(PL.geo.spot[0], PL.geo.spot[1]); return true; }   // (true: made now, a load step of its own)
function stLandAt(e, n) {   // land 1, sea 0 at metres east and north of the spot
  stMasks();
  const x = e / 1000 + ST_REF[0], y = n / 1000 + ST_REF[1], P = GEO.patch, i = Math.round(x / P.km + P.w / 2), j = Math.round(P.h / 2 - y / P.km);
  if (i >= 1 && j >= 1 && i < P.w - 1 && j < P.h - 1) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += ST_MASK.patch[(j + b) * P.w + i + a] ? 1 : 0; return s / 9; }
  const g = geoLatLon(x, y), M = GEO.land, u = ((Math.round((g[1] + 180) / 360 * M.w) % M.w) + M.w) % M.w, v = Math.max(1, Math.min(M.h - 2, Math.round((90 - g[0]) / 180 * M.h)));
  let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += ST_MASK.land[(v + b) * M.w + ((u + a + M.w) % M.w)] ? 1 : 0;
  return s / 9;
}
function stRiver(e, n) {   // metres from the river's middle line (squares first, the root once: 180 pieces a corner of the land)
  if (!ST_RIVER) { const R = PL.danube().filter(p => Math.hypot(p[0], p[1]) < 9e5); ST_RIVER = new Float64Array(5 * Math.max(0, R.length - 1)); for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], x = b[0] - a[0], y = b[1] - a[1]; ST_RIVER.set([a[0], a[1], x, y, x * x + y * y || 1], 5 * i); } }
  let d = 1e18; const R = ST_RIVER;
  for (let i = 0; i < R.length; i += 5) { const u = e - R[i], v = n - R[i + 1], x = R[i + 2], y = R[i + 3]; let f = (u * x + v * y) / R[i + 4]; f = f < 0 ? 0 : f > 1 ? 1 : f; const p = u - f * x, q = v - f * y, k = p * p + q * q; if (k < d) d = k; }
  return Math.sqrt(d);
}
const ST_C = { sea: [.02, .06, .14], land: [.13, .17, .06], dry: [.26, .22, .11], town: [.26, .22, .19], grass: [.108, .176, .042], water: [.05, .10, .15], snow: [.7, .72, .76] };
function stLandCol(e, n) {
  const r = Math.hypot(e, n), k = stLandAt(e, n), g = stNoise(e / 5e5 + 3, n / 5e5 + 7), f = .5 * stNoise(e / 900 + 5, n / 900) + .5 * stNoise(e / 240, n / 240 + 9);
  let c = stLerp(stLerp(ST_C.land, ST_C.dry, stSm(.35, .8, g)), ST_C.grass, .5 * stSm(4e4, 8e3, r));
  if (r < 6e4) c = c.map(x => x * (.8 + .4 * f));
  const town = stSm(9500, 6500, Math.hypot(e + 2400, n + 700)) * stSm(1500, 2100, r); c = stLerp(c, ST_C.town.map(x => x * (.75 + .5 * f)), town);
  c = stLerp(c, ST_C.grass.map(x => x * (.7 + .6 * f)), stSm(2100, 1500, r));
  c = stLerp(ST_C.sea, c, k);
  if (r < 1.2e5) c = stLerp(c, ST_C.water, stSm(260, 150, stRiver(e, n)) * (r < 3e4 ? 1 : 1 - (r - 3e4) / 9e4));
  return c;
}
// the ground's height at metres from the spot, over the ground there, the Earth's curve apart
const stHigh = (e, n) => { const d = Math.hypot(e, n); return d < 4500 ? 0 : (PL.ground(e, n) - PL.ground(0, 0)) * PL.exag(d) * stSm(4500, 9000, d); };
// one ring of it, made once and kept: places (m, content's axes, from the focus), normals, colours. k null: the foot.
const ST_ROW = new Map();
const stRow = k => stAll(stRowing(k));
function* stRowing(k) {
  if (ST_ROW.has(k)) return ST_ROW.get(k);
  const R = ST_RE(), y0 = stFoot(), F = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]), r = k === null ? 0 : Math.min(Math.PI * R * .9999, Math.pow(ST_Q, k)), P = new Float64Array(3 * ST_N), N = new Float64Array(3 * ST_N), C = [];
  const at = (q, a) => { const e = q * Math.sin(a), n = q * Math.cos(a), th = q / R, h = R + stHigh(e, n), s = Math.sin(th) * h; return [s * Math.sin(a) - F[0], y0 + h * Math.cos(th) - R, -s * Math.cos(a) - F[2]]; };
  for (let i = 0; i < ST_N; i++) {
    if (i % 4 === 3) yield;
    const a = 2 * Math.PI * i / ST_N, p = at(r, a), up = stUnit([p[0] + F[0], p[1] - y0 + R, p[2] + F[2]]); let nn = up;
    if (r > 4500 && r < 9e4) { const t = at(r * 1.04, a), u = at(r, a + .04); nn = stUnit(stCross([t[0] - p[0], t[1] - p[1], t[2] - p[2]], [u[0] - p[0], u[1] - p[1], u[2] - p[2]])); if (stDot(nn, up) < 0) nn = nn.map(x => -x); }
    P.set(p, 3 * i); N.set(nn, 3 * i); C.push(stLandCol(r * Math.sin(a), r * Math.cos(a)));
  }
  const o = { P, N, C }; ST_ROW.set(k, o);
  return o;
}
// the rows of rings k0 (null: down to the foot itself) to k1, from the rim inwards, so a draw range drops what a child has
// taken over; stRowsMade makes them, a few corners at a time
const stRows = (k0, k1) => { const rows = []; for (let k = k1; k >= (k0 === null ? 0 : k0); k--) rows.push(k); if (k0 === null) rows.push(null); return rows; };
function* stRowsMade(k0, k1) { stMasks(); yield; for (const k of stRows(k0, k1)) if (!ST_ROW.has(k)) yield* stRowing(k); }
// the part of the land from ring k0 to k1, for a level: its unit in metres, its turn undone
function* stGround(key, k0, k1) {
  const m = new StMesh(), U = ZF(DIVE_LKEY[key]) / 2, qi = dqInv(DIVE.Q[key]), rows = stRows(k0, k1).map(stRow), v = (A, i) => dqRot(qi, [A[3 * i], A[3 * i + 1], A[3 * i + 2]]);
  yield* m.ringing(rows.length, ST_N, (j, i) => [v(rows[j].P, i).map(x => x / U), v(rows[j].N, i), { col: rows[j].C[i], rough: .8 }]);
  return yield* m.geoing();
}
// No triangle of a ground is smaller than a pixel: inside 36 px of the focus (ST_PIN units) every corner goes to the foot itself, so what is
// left there is one fan. Rings of a pixel and less, thousands of them on a few pixels, were the ragged black hole a Quest 3 showed at the
// focus from the Earth to the park (22 December 2026). A child's ground takes over once its own rim is past that
// and it is drawn at all (stHand: its key, the ring of its rim)
const ST_PIN = 36 / DIVE_PX, stHand = (key, k) => Math.min(stOnAt(key), Math.log10(2 * DIVE_PX * Math.pow(ST_Q, k) / 40));
const ST_PINNED = 'uniform highp vec4 uPin; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { vec3 d = p - uPin.xyz; if (dot(d, d) < uPin.w) p = uPin.xyz; }';
// a ground's part: whole while the child is not drawn yet (Z over `hand`), then without what lies inside ring k0
const stLand = (...a) => stAll(stLanding(...a));
function* stLanding(key, k0, k1, hand, share, o = {}) {
  const g = yield* stGround(key, hand === null ? k0 : hand === 99 ? k0 : null, k1), full = g.index.count, cut = 6 * ST_N * (k1 - k0), P = g.attributes.position, mx = g.userData.box[1][0], e = P.count - 1, uPin = { value: new THREE.Vector4(P.getX(e) * mx, P.getY(e) * mx, P.getZ(e) * mx, 0) }, L = ZL(DIVE_LKEY[key]), foot = hand !== 99 && (hand !== null || k0 === null);
  const n = Z => (hand !== null && Z <= hand - D3.meltW(Z) ? cut : full);   // (not before the child's ground has come in whole: under it there is nothing else)
  return Object.assign({ name: 'ground', levels: [{ px: 0, geo: g }], mat: (l, geo) => D3.mat('dry', { geo, pull: o.pull, move: ST_PINNED, uniforms: { uPin } }), share, tris: Z => n(Z) / 3, set(Z, U, mesh) { mesh.geometry.setDrawRange(0, n(Z)); uPin.value.w = foot ? Math.pow(ST_PIN * Math.pow(10, Z - L), 2) : 0; } }, o);
}
