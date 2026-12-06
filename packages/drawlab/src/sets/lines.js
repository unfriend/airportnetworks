// Lines (src/README.md): up to 60,000 links of a made-up network (LAB.NET's first 30,000 nodes, four in five links
// within a cluster, the rest anywhere; in a random order, so a rung's links are spread over the whole network), drawn two
// ways: lines one pixel wide (LineSegments: two vertices a link) or ribbons turned about their own line to face the eye
// (four vertices and six indices a link, LAB.RIB_V), each either added up (a soft glow, no depth written) or opaque
// (written to depth). One draw either way; a rung is the draw's range.
const LINK_LAB = (() => {
  const N = LAB.top('lines'), NN = 30000, r = LAB.rng(8101);
  const D = { N, NN, a: new Uint32Array(N), b: new Uint32Array(N), i: 0, byCl: null };
  // the buffers, filled once the links are chosen: lines (two vertices a link, its ends' colours) and ribbons (four
  // vertices a link, each end twice, a side each: the other end, the side and end, the colours; six indices)
  const NP = LAB.NET.pos, NC = LAB.NET.col;
  Object.assign(D, { lp: new Float32Array(6 * N), lc: new Uint8Array(8 * N), rp: new Float32Array(12 * N), ro: new Float32Array(12 * N),
    rs: new Float32Array(8 * N), rc: new Uint8Array(16 * N), ri: new Uint32Array(6 * N), f: 0 });
  const fill = i => {
    const a = D.a[i], b = D.b[i];
    for (let j = 0; j < 3; j++) { D.lp[6 * i + j] = NP[3 * a + j]; D.lp[6 * i + 3 + j] = NP[3 * b + j]; }
    for (let j = 0; j < 4; j++) { D.lc[8 * i + j] = NC[4 * a + j]; D.lc[8 * i + 4 + j] = NC[4 * b + j]; }
    for (let k = 0; k < 4; k++) {
      const e = k >> 1, p = e ? b : a, q = e ? a : b, o = 12 * i + 3 * k;
      for (let j = 0; j < 3; j++) { D.rp[o + j] = NP[3 * p + j]; D.ro[o + j] = NP[3 * q + j]; }
      D.rs[8 * i + 2 * k] = (k & 1) ? 1 : -1; D.rs[8 * i + 2 * k + 1] = e;
      for (let j = 0; j < 4; j++) D.rc[16 * i + 4 * k + j] = NC[4 * p + j];
    }
    const v = 4 * i, o = 6 * i;
    D.ri[o] = v; D.ri[o + 1] = v + 3; D.ri[o + 2] = v + 1; D.ri[o + 3] = v; D.ri[o + 4] = v + 2; D.ri[o + 5] = v + 3;   // (turned to the eye: front facing)
  };
  D.prep = ms => {
    const t0 = performance.now(), cl = LAB.NET.cl;   // (one budget for the network's slice and the links')
    if (!LAB.NET.step(ms)) return false;
    if (!D.byCl) {
      D.byCl = LAB.NET.C.map(() => []);
      for (let i = 0; i < NN; i++) D.byCl[cl[i]].push(i);
    }
    while (D.i < N) {
      const i = D.i++, a = Math.floor(r() * NN), own = D.byCl[cl[a]];
      let b = r() < 0.8 && own.length > 1 ? own[Math.floor(r() * own.length)] : Math.floor(r() * NN);
      if (b === a) b = (a + 1) % NN;
      D.a[i] = a; D.b[i] = b;
      if ((i & 255) === 0 && performance.now() - t0 > ms) return false;
    }
    while (D.f < N) { fill(D.f++); if ((D.f & 255) === 0 && performance.now() - t0 > ms) return false; }
    return true;
  };
  return D;
})();
SETS.lines = function (K) {
  const set = K.newSet('lines'), D = LINK_LAB, NP = LAB.NET.pos, NC = LAB.NET.col, W = 0.006;
  const lg = new THREE.BufferGeometry(), rg = new THREE.BufferGeometry(), { lp, lc, rp, ro, rs, rc, ri } = D;
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('aCol', new THREE.BufferAttribute(lc, 4, true));
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rg.setAttribute('aOther', new THREE.BufferAttribute(ro, 3));
  rg.setAttribute('aSE', new THREE.BufferAttribute(rs, 2)); rg.setAttribute('aCol', new THREE.BufferAttribute(rc, 4, true));
  rg.setIndex(new THREE.BufferAttribute(ri, 1));
  lg.setDrawRange(0, 0); rg.setDrawRange(0, 0);
  // the two blends of each: added (a soft glow, see-through, no depth written) or opaque (written to depth)
  const ADD = 0.2;
  const mk = (vs, fs, add, U) => new THREE.ShaderMaterial({ uniforms: Object.assign({ uA: { value: add ? ADD : 1 } }, U || {}), vertexShader: vs, fragmentShader: fs,
    transparent: add, depthWrite: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
  const objs = [];
  for (const add of [true, false]) {
    const l = new THREE.LineSegments(lg, mk(LAB.LINE_V, LAB.LINE_F, add));
    const rb = new THREE.Mesh(rg, mk(LAB.RIB_V, LAB.RIB_F, add, { uW: { value: W }, uSoft: { value: add ? 1 : 0 } }));
    for (const o of [l, rb]) { o.frustumCulled = false; o.visible = false; o.name = 'lines:' + (o === l ? 'line' : 'ribbon') + (add ? ':add' : ':opaque'); set.group.add(o); }
    objs.push([l, rb]);
  }
  // the nodes the links join, small opaque points (one draw, every way alike), as a network shows them
  const ng = new THREE.BufferGeometry();
  ng.setAttribute('position', new THREE.BufferAttribute(NP.subarray(0, 3 * D.NN), 3));
  ng.setAttribute('aCol', new THREE.BufferAttribute(NC.subarray(0, 4 * D.NN), 4, true));
  ng.setAttribute('aSize', new THREE.BufferAttribute(LAB.NET.size.subarray(0, D.NN), 1));
  const nu = { uHalfH: { value: 400 }, uMaxPt: { value: 64 }, uK: { value: 1 }, uNode: { value: new THREE.Vector2(0.004, 0.01) } };
  const nodes = new THREE.Points(ng, new THREE.ShaderMaterial({ uniforms: nu, vertexShader: LAB.DOT_V, fragmentShader: LAB.DISC_F }));
  nodes.frustumCulled = false; nodes.name = 'lines:nodes';
  set.group.add(nodes);
  LAB.finish(set);
  const st = { n: 0, way: 0, add: 0 };
  return Object.assign(set, {
    params: LAB.params('lines'),
    update(S) {
      const n = Math.round(S.lines_n), w = Math.round(S.lines_way), b = Math.round(S.lines_blend);
      nu.uHalfH.value = LAB.halfH(); nu.uMaxPt.value = LAB.caps().maxPt;
      if (n === st.n && w === st.way && b === st.add && st.set) return;
      Object.assign(st, { n, way: w, add: b, set: true });
      objs.forEach((pair, bi) => pair.forEach((o, wi) => { o.visible = bi === b && wi === w; }));
      lg.setDrawRange(0, w === 0 ? 2 * n : 0); rg.setDrawRange(0, w === 1 ? 6 * n : 0);
    },
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls('lines'),
    explore: c => LAB.explore('lines', c),
    api: () => ({
      say(S) {
        const n = Math.round(S.lines_n), way = Math.round(S.lines_way), bl = Math.round(S.lines_blend) ? 'opaque, written to depth' : 'added up, no depth written';
        return way === 0 ? `${fmt(n)} links as lines one pixel wide, ${bl}: 1 draw an eye (and the nodes' 1), ${LAB.big(2 * n)} vertices; ${LAB.MB(n * 32)} of lines.`
          : `${fmt(n)} links as ribbons ${(W * LAB.M * 1000).toFixed(1)} mm wide in a headset, turned to face you, ${bl}: 1 draw an eye (and the nodes' 1), ${LAB.big(2 * n)} triangles, ${LAB.big(4 * n)} vertices; ${LAB.MB(n * 168)} of ribbons.`;
      },
      note: () => `Between ${fmt(D.NN)} nodes of a made-up network (four in five links within a cluster).`,
    }),
  });
};
SETS.lines.prep = ms => LINK_LAB.prep(ms);
