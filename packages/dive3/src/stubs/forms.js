// FORMS, a stand-in for src/sets/forms.js (the loader of data/*.bin): the same names, nothing fetched. src/build.mjs takes
// this file only while that one is absent. Every model is one ball in three nested levels (1,280, 320 and 80 triangles)
// with every array of the file format, every crowd 100 copies of it on a golden spiral, every picture a grey 4 x 4, no
// anchor. Pasted in a scope of its own: FORMS is what comes out.
const LEVELS = [{ tris: 1280, px: 260 }, { tris: 320, px: 60 }, { tris: 80, px: 8 }];
const s16 = x => Math.max(-32767, Math.min(32767, Math.round(x * 32767)));
// a normal as two 16-bit numbers (octahedral), never adding up to exactly 32767 (the format's rule)
function oct(n) {
  const l = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]), s = v => (v < 0 ? -1 : 1);
  let x = n[0] / l, y = n[1] / l;
  if (n[2] < 0) [x, y] = [(1 - Math.abs(y)) * s(x), (1 - Math.abs(x)) * s(y)];
  const o = [s16(x), s16(y)];
  if (Math.abs(o[0]) + Math.abs(o[1]) === 32767) o[0] += o[0] > 0 ? -1 : 1;
  return o;
}
// the ball: an icosahedron split k times; each corner knows its place on the ball split once less
function ball(k) {
  const g = (1 + Math.sqrt(5)) / 2, unit = p => { const l = Math.hypot(...p); return p.map(v => v / l); };
  let P = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit), Q = P.map(p => p.slice());
  let T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < k; s++) {
    const mid = new Map(), next = [];
    Q = P.map(p => p.slice());
    const half = (a, b) => {
      const key = a < b ? a + ',' + b : b + ',' + a; let i = mid.get(key);
      if (i === undefined) { const m = [0, 1, 2].map(j => (P[a][j] + P[b][j]) / 2), l = Math.hypot(...m); i = P.length; P.push(m.map(v => v / l)); Q.push(m); mid.set(key, i); }
      return i;
    };
    for (const [a, b, c] of T) { const x = half(a, b), y = half(b, c), z = half(c, a); next.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); }
    T = next;
  }
  return { P, Q, T };
}
const MADE = [];
function geo(name, level = 0) {
  const lv = Math.max(0, Math.min(2, level));
  if (MADE[lv]) return MADE[lv];
  const { P, Q, T } = ball(3 - lv), n = P.length, g = new THREE.BufferGeometry(), q16 = v => Math.round((v + 1) / 2 * 65535);
  const A = (name, Arr, k, f, norm = true) => { const a = new Arr(n * k); for (let i = 0; i < n; i++) a.set(f(i), i * k); g.setAttribute(name, new THREE.BufferAttribute(a, k, norm)); };
  A('position', Uint16Array, 3, i => P[i].map(q16)); A('aN', Int16Array, 2, i => oct(P[i]));
  A('aFrom', Uint16Array, 3, i => Q[i].map(q16)); A('aFromN', Int16Array, 2, i => { const l = Math.hypot(...Q[i]); return oct(Q[i].map(v => v / l)); });
  A('aCol', Uint8Array, 4, () => [226, 226, 226, 140]); A('aBake', Uint8Array, 4, i => [Math.round(200 + 55 * P[i][1]), 255, 255, 0]);
  A('aKind', Uint8Array, 4, () => [0, 0, 0, 0]); A('aUv', Uint16Array, 2, i => [q16(P[i][0]), q16(P[i][2])]); A('aCut', Int16Array, 2, () => [s16(.5), 0]);
  g.setIndex(T.flat());
  g.userData = { box: [[-1, -1, -1], [2, 2, 2]], thickMax: 1, tris: T.length };
  return (MADE[lv] = g);
}
function crowd(name) {
  const n = 100, c = { of: name, n, pos: new Float32Array(4 * n), quat: new Int16Array(4 * n), tint: new Uint8Array(4 * n), win: new Float32Array(2 * n) };
  for (let i = 0; i < n; i++) {
    const r = 10 * Math.sqrt((i + .5) / n), a = i * Math.PI * (3 - Math.sqrt(5)), h = a / 2, s = .8 + .4 * ((i * 37 % 100) / 100);
    c.pos.set([r * Math.cos(a), 0, r * Math.sin(a), .5 * s], 4 * i); c.quat.set([0, s16(Math.sin(h)), 0, s16(Math.cos(h))], 4 * i);
    c.tint.set([230 - i % 40, 220, 215, 255], 4 * i); c.win.set([99, -99], 2 * i);
  }
  return c;
}
// a crowd's four arrays on a copy of a mesh's geometry (shared arrays, no second upload)
function onto(g, c) {
  const i = new THREE.InstancedBufferGeometry(); i.index = g.index;
  for (const k in g.attributes) i.setAttribute(k, g.attributes[k]);
  i.setAttribute('iPos', new THREE.InstancedBufferAttribute(c.pos, 4)); i.setAttribute('iQuat', new THREE.InstancedBufferAttribute(c.quat, 4, true));
  i.setAttribute('iTint', new THREE.InstancedBufferAttribute(c.tint, 4, true)); i.setAttribute('iWin', new THREE.InstancedBufferAttribute(c.win, 2));
  i.userData = g.userData; i.instanceCount = c.n;
  return i;
}
const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x), decades = (px, from) => Math.log10(Math.max(px, 1e-9) / from);
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; };
let TEX = null;
const FORMS = {
  stub: true, LEVELS, geo, crowd, onto,
  load: () => () => true,
  tex() { if (!TEX) { TEX = new THREE.DataTexture(new Uint8Array(64).fill(128).map((v, i) => (i % 4 === 3 ? 255 : v)), 4, 4); TEX.needsUpdate = true; } return TEX; },
  anchor: () => null, stats: () => ({}),
  // all levels of one model; at(Z, px): which shows, how far it is born (8 px on, over 0.3 decades) and morphed (0.2)
  figure(name, mat) {
    const G = new THREE.Group(), M = LEVELS.map((l, i) => { const g = geo(name, i), o = mesh(g, mat(i)); o.visible = false; G.add(o); return o; });
    G.at = (Z, px) => {
      const k = px < 8 ? -1 : LEVELS.findIndex(l => px >= l.px);
      for (let i = 0; i < M.length; i++) {
        const on = i === k; M[i].visible = on;
        if (on) { const U = M[i].material.uniforms; U.uBorn.value = cl(decades(px, 8) / .3); U.uMorph.value = i === 2 ? 1 : cl(decades(px, LEVELS[i].px) / .2); }
      }
      return k;
    };
    return G;
  },
  swarm(name, mat) {
    const G = new THREE.Group(), c = crowd(name), M = LEVELS.map((l, i) => { const o = mesh(onto(geo(name, i), c), mat(i)); o.visible = i === 2; G.add(o); return o; });
    G.at = Z => { let n = c.n; while (n > 0 && c.win[2 * n - 1] >= Z) n--; for (const o of M) o.geometry.instanceCount = n; return n; };
    return G;
  },
};
