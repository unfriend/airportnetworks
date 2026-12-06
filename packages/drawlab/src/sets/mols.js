// Molecules at three distances (src/README.md): the crowd's five proteins of Back into the cell (ppicell's CROWD: tubulin,
// GAPDH, actin, calmodulin and ubiquitin, at its shares and colours, to scale against each other) spread through the
// scene's ball, each turned at random, as many as a rung asks. Far: each molecule its few coarse balls (ppicell's
// PPI_STRUCTS, 6 to 24 a molecule), one point a ball shaded as a sphere (BALLS.mat), all in one draw. Middle: each
// molecule the low-detail surface of its model (ppicell's models/*.mol, level 2), copied by the graphics card, one draw a
// kind. Near: the same with the full surfaces (level 0). The models are fetched from ppicell's package as it loads them
// (read only); one that cannot be had leaves its kind out, and the panel says so.
// MOL_INFO: each kind's title, credit and radius in angstroms, pasted from packages/ppicell/models/index.json by build.mjs
const MOL_INFO = /*@@MOL_INFO@@*/{};
const MOL_LAB = (() => {
  const KINDS = CROWD.KINDS.map(k => ({ key: k.key, share: k.share, c: k.c, coarse: PPI_STRUCTS[k.key].coarse.map(b => b.map(v => v / 10)) }));
  for (const k of KINDS) k.reach = Math.max(...k.coarse.map(b => Math.hypot(b[0], b[1], b[2]) + b[3]), (MOL_INFO[k.key] || [])[2] || 0);   // (angstroms)
  const REACH = Math.max(...KINDS.map(k => k.reach)), cum = []; let t = 0;
  for (const k of KINDS) cum.push(t += k.share);
  const urlOf = f => (HOST.pkgUrl ? HOST.pkgUrl('ppicell', 'models/' + f) : 'packages/ppicell/models/' + f);
  // one scene's molecules: N (its top rung) places through the ball, a kind each by the shares, a turn each; per: scene
  // units an angstrom, so the largest molecule reaches 0.42 of a cell's side from its middle (a cell each: none overlaps at
  // its own cell's middle; jittered places may touch); first[rung][k]: how many of kind k a rung shows
  // (made a slice a load step: the places, then the kinds and turns, a slice at a time)
  function make(key, seed) {
    const N = LAB.top(key), r = LAB.rng(seed), M = { key, N, kind: new Uint8Array(N), q: new Float32Array(4 * N), p: null, per: 0, i: 0, ready: false };
    M.step = ms => {
      if (M.ready) return true;
      const t0 = performance.now();
      if (!M.p) {
        const sp = LAB.spread(N, seed + 1, 0.9, 0.2);
        M.p = sp.p; M.per = 0.42 * sp.c / REACH;
        if (N > 3000) return false;   // (the places a step of their own)
      }
      while (M.i < N) {
        const i = M.i++, u = r() * t; let k = 0; while (cum[k] < u) k++;
        M.kind[i] = k;
        // a turn at random, every one alike likely (Shoemake's)
        const a = r(), b = r() * 2 * Math.PI, c = r() * 2 * Math.PI, s1 = Math.sqrt(1 - a), s2 = Math.sqrt(a);
        M.q[4 * i] = s1 * Math.sin(b); M.q[4 * i + 1] = s1 * Math.cos(b); M.q[4 * i + 2] = s2 * Math.sin(c); M.q[4 * i + 3] = s2 * Math.cos(c);
        if ((M.i & 1023) === 0 && performance.now() - t0 > ms) return false;
      }
      // each rung's count of every kind (a rung shows molecules 0 to n - 1)
      M.first = LAB.LADDER[key].map(n => { const f = KINDS.map(() => 0); for (let i = 0; i < n; i++) f[M.kind[i]]++; return f; });
      M.ready = true;
      return true;
    };
    return M;
  }
  const FAR = make('molfar', 7101), MID = make('molmid', 7201), NEAR = make('molnear', 7301);
  // the far scene's balls, filled a slice at a time once its places are made: every ball of molecule i, turned and placed
  const B = { n: 0, i: 0, done: false };
  FAR.balls = ms => {
    if (B.done) return true;
    if (!B.pos) {
      for (let i = 0; i < FAR.N; i++) B.n += KINDS[FAR.kind[i]].coarse.length;
      B.pos = new Float32Array(3 * B.n); B.rad = new Float32Array(B.n); B.col = new Float32Array(3 * B.n); B.at = new Uint32Array(FAR.N + 1); B.j = 0;
    }
    const t0 = performance.now(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), s = FAR.per;
    while (B.i < FAR.N) {
      const i = B.i++, k = KINDS[FAR.kind[i]], k2 = 0.85 + 0.3 * ((i * 0.618034) % 1);
      Q.fromArray(FAR.q, 4 * i); B.at[i] = B.j;
      for (const b of k.coarse) {
        V.set(b[0] * s, b[1] * s, b[2] * s).applyQuaternion(Q);
        B.pos.set([FAR.p[3 * i] + V.x, FAR.p[3 * i + 1] + V.y, FAR.p[3 * i + 2] + V.z], 3 * B.j);
        B.rad[B.j] = b[3] * s; B.col.set(k.c.map(v => Math.min(1, v * k2)), 3 * B.j);
        B.j++;
      }
      if ((B.i & 127) === 0 && performance.now() - t0 > ms) break;
    }
    if (B.i >= FAR.N) { B.at[FAR.N] = B.j; B.done = true; }
    return B.done;
  };
  FAR.B = B;
  // a kind's name for the panes ('ubiquitin'), and the models' credits
  const name = k => ((MOL_INFO[k] || [])[0] || k).replace(/ \(.*\)$/, '');
  const credits = () => 'From the Protein Data Bank: ' + KINDS.map(k => `${name(k.key)} ${(MOL_INFO[k.key] || [])[1] || ''}`).join(', ') + '.';
  return { KINDS, FAR, MID, NEAR, urlOf, name, credits };
})();

SETS.molfar = function (K) {
  const set = K.newSet('molfar'), M = MOL_LAB.FAR, B = M.B, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(B.pos, 3)); g.setAttribute('aRad', new THREE.BufferAttribute(B.rad, 1));
  g.setAttribute('aCol', new THREE.BufferAttribute(B.col, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(new Float32Array(B.n), 1));
  g.setAttribute('aMark', new THREE.BufferAttribute(new Float32Array(B.n), 1));
  g.setDrawRange(0, 0);
  const U = { uT: { value: 0 }, uJig: { value: 0 }, uHalf: { value: 400 }, uMark: { value: 0 } };
  const o = new THREE.Points(g, BALLS.mat(set, U));
  o.frustumCulled = false; o.name = 'molfar:balls';
  set.group.add(o);
  LAB.finish(set);
  const st = { n: 0 };
  return Object.assign(set, {
    params: LAB.params('molfar'),
    update(S) {
      const n = Math.min(M.N, Math.round(S.molfar_n));
      st.n = n; g.setDrawRange(0, B.at[n]); U.uHalf.value = BALLS.half();
    },
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls('molfar'),
    explore: c => LAB.explore('molfar', c),
    api: () => ({
      say(S) {
        const n = Math.min(M.N, Math.round(S.molfar_n)), b = B.at[n];
        if (!n) return `No molecules: nothing drawn but the lab's own frame.`;
        return `${fmt(n)} molecules of ${(b / Math.max(1, n)).toFixed(1)} balls on average, each ball one point shaded as a sphere: 1 draw an eye, ${LAB.big(b)} points; ${LAB.MB(b * 36)} of points.`;
      },
      note: () => MOL_LAB.credits(),
    }),
  });
};
SETS.molfar.prep = ms => (MOL_LAB.FAR.ready ? MOL_LAB.FAR.balls(ms) : (MOL_LAB.FAR.step(ms), false));   // (the balls from the next step on: a budget each)

// the middle and near scenes: one copied model a kind (molInstanced), lod its level of detail
function molLabSet(K, key, M, lod) {
  const set = K.newSet(key), kinds = MOL_LAB.KINDS, Q = new THREE.Quaternion(), P = new THREE.Vector3(), C = new THREE.Color();
  const parts = kinds.map((k, ki) => {
    const total = M.first[M.first.length - 1][ki], h = MOLS.m[k.key] && MOLS.m[k.key].head;
    const inst = molInstanced(set, k.key, { look: 'surface', lod, count: Math.max(1, total), scale: M.per });
    const L = h && h.looks.surface && h.looks.surface[lod];
    if (!inst.mesh.isInstancedMesh) return { ki, mesh: null, t: 0, v: 0, why: (MOLS.m[k.key] && MOLS.m[k.key].err) || 'not loaded' };
    let j = 0;
    const m = Math.max(...k.c);
    for (let i = 0; i < M.N; i++) if (M.kind[i] === ki) {
      inst.setAt(j, P.fromArray(M.p, 3 * i), Q.fromArray(M.q, 4 * i));
      inst.mesh.setColorAt(j, C.setRGB(k.c[0] / m, k.c[1] / m, k.c[2] / m));
      j++;
    }
    inst.mesh.count = 0; inst.mesh.name = key + ':' + k.key;
    set.group.add(inst.mesh);
    return { ki, mesh: inst.mesh, t: L ? L.t : 0, v: L ? L.v : 0 };
  });
  LAB.finish(set);
  const st = { n: 0, r: 0 }, none = kinds.map(() => 0);
  // each kind's count at a count of the ladder (none: none)
  const counts = n => { const r = LAB.rung(key, n); return r < 0 ? none : M.first[r]; };
  return Object.assign(set, {
    params: LAB.params(key),
    update(S) {
      const n = Math.round(S[key + '_n']), f = counts(n);
      st.n = n; st.r = LAB.rung(key, n);
      for (const p of parts) if (p.mesh) p.mesh.count = f[p.ki];
    },
    // (for the bench's ready check: every kind's model in)
    ready: () => parts.every(p => p.mesh),
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls(key),
    explore: c => LAB.explore(key, c),
    api: () => ({
      say(S) {
        const n = Math.round(S[key + '_n']), f = counts(n), on = parts.filter(p => p.mesh && f[p.ki] > 0);
        if (!on.length) return `No molecules: nothing drawn but the lab's own frame.`;
        const tris = on.reduce((s, p) => s + f[p.ki] * p.t, 0), verts = on.reduce((s, p) => s + f[p.ki] * p.v, 0);
        const each = on.map(p => `${fmt(f[p.ki])} ${MOL_LAB.name(kinds[p.ki].key)} of ${fmt(p.t)}`).join(', ');
        return `${fmt(n)} molecules, ${lod ? 'low-detail' : 'full'} surfaces (${each} triangles), copied by the graphics card: ${on.length} draw${on.length === 1 ? '' : 's'} an eye, ${LAB.big(tris)} triangles, ${LAB.big(verts)} vertices.`;
      },
      note() {
        const miss = parts.filter(p => !p.mesh);
        return (miss.length ? `Not drawn: ${miss.map(p => MOL_LAB.name(kinds[p.ki].key)).join(', ')} (the model could not be loaded: ${miss[0].why}). ` : '') + MOL_LAB.credits();
      },
    }),
  });
}
const molLabPrep = M => ms => M.step(ms) && molReady(MOL_LAB.urlOf, MOL_LAB.KINDS.map(k => k.key));
SETS.molmid = function (K) { return molLabSet(K, 'molmid', MOL_LAB.MID, 2); };
SETS.molmid.prep = molLabPrep(MOL_LAB.MID);
SETS.molnear = function (K) { return molLabSet(K, 'molnear', MOL_LAB.NEAR, 0); };
SETS.molnear.prep = molLabPrep(MOL_LAB.NEAR);
