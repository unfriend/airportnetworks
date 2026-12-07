// Balls (src/README.md): up to 400,000 balls at random through the ball of the scene, a fifth of it filled at the top
// rung, drawn three ways: spheres of triangles copied by the graphics card (an indexed icosphere of 20 or 80 triangles,
// each copy's middle, radius and colour per instance: one draw), or one point a ball shaded as a sphere with its true
// depth (ppicell's impostor, BALLS.mat, as Back into the cell and Protein crowds draw their crowds: one draw). A rung is
// how many of the same balls are drawn (the instances' count, the points' draw range): nothing is built or sent anew.
// Since step 10 the same balls, from the same two arrays (D.ball, D.col: BALLD's layout), are drawn by the shared part
// BALLD (its three ways: ico20, ico80, imp), unless the bench's switch drawlab.parts is 0 (LAB.parts): then the lab's own
// objects, as measured on 7 December 2026.
const BALLS_LAB = (() => {
  const N = LAB.top('balls'), R0 = 0.0075, r = LAB.rng(411);
  // per ball: its middle and radius (x, y, z, r), its colour (bytes, for the instances; floats, for the impostors)
  const D = { N, R0, ball: new Float32Array(4 * N), col: new Uint8Array(4 * N), colF: new Float32Array(3 * N), pos: new Float32Array(3 * N), rad: new Float32Array(N) };
  const pal = [[0.55, 0.72, 0.6], [0.76, 0.7, 0.55], [0.78, 0.62, 0.72], [0.55, 0.62, 0.8], [0.66, 0.7, 0.76], [0.85, 0.55, 0.45]];
  D.prep = LAB.slices(N, i => {
    let x, y, z;
    do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 0.95 * 0.95);
    const rr = R0 * (0.75 + 0.5 * r()), c = pal[Math.floor(r() * pal.length)], k = 0.85 + 0.3 * r();
    D.ball[4 * i] = D.pos[3 * i] = x; D.ball[4 * i + 1] = D.pos[3 * i + 1] = y; D.ball[4 * i + 2] = D.pos[3 * i + 2] = z; D.ball[4 * i + 3] = D.rad[i] = rr;
    for (let a = 0; a < 3; a++) { const v = Math.min(1, c[a] * k); D.colF[3 * i + a] = v; D.col[4 * i + a] = Math.round(255 * v); }
    D.col[4 * i + 3] = 255;
  });
  return D;
})();
SETS.balls = function (K) {
  const set = K.newSet('balls'), D = BALLS_LAB;
  // the two icospheres share one buffer of instances (one upload for both)
  const aBall = new THREE.InstancedBufferAttribute(D.ball, 4), aCol = new THREE.InstancedBufferAttribute(D.col, 4, true);
  const icos = [0, 1].map(detail => {
    const src = LAB.ico(detail), g = new THREE.InstancedBufferGeometry();
    g.setIndex(src.index); g.setAttribute('position', src.attributes.position);
    g.setAttribute('aBall', aBall); g.setAttribute('aCol', aCol);
    g.instanceCount = 0;
    const o = new THREE.Mesh(g, LAB.lit({ LAB_BALL: 1 }));
    o.frustumCulled = false; o.visible = false; o.name = 'balls:ico' + detail;
    o.userData.tris = src.index.count / 3; o.userData.verts = src.attributes.position.count;
    set.group.add(o);
    return o;
  });
  // the impostors: ppicell's material on one point a ball (its attributes: position, aRad, aCol, aPh, aMark)
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(D.pos, 3)); g.setAttribute('aRad', new THREE.BufferAttribute(D.rad, 1));
  g.setAttribute('aCol', new THREE.BufferAttribute(D.colF, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(new Float32Array(D.N), 1));
  g.setAttribute('aMark', new THREE.BufferAttribute(new Float32Array(D.N), 1));
  g.setDrawRange(0, 0);
  const U = { uT: { value: 0 }, uJig: { value: 0 }, uHalf: { value: 400 }, uMark: { value: 0 } };
  const imp = new THREE.Points(g, BALLS.mat(set, U));
  imp.frustumCulled = false; imp.visible = false; imp.name = 'balls:imp';
  set.group.add(imp);
  // the shared part: the same arrays, its three ways' objects made now, hidden until the switch says parts (each way's
  // program is compiled and its buffers sent only when it first draws: the first frame a way shows has that hitch, which
  // an ab step's settle leaves out of its numbers)
  const WAYN = ['ico20', 'ico80', 'imp'], part = BALLD.make({ n: D.N, count: 0, ball: D.ball, col: D.col, set, name: 'balls:part' });
  for (const w of WAYN) part.way(w);
  part.group.visible = false;
  set.group.add(part.group);
  LAB.finish(set);
  set.dispose = () => part.dispose();
  const st = { n: 0, way: 0, p: -1 };
  return Object.assign(set, {
    params: LAB.params('balls'),
    update(S) {
      const n = Math.round(S.balls_n), w = Math.round(S.balls_way), p = LAB.parts();
      if (p && (w !== st.way || p !== st.p)) part.way(WAYN[w] || 'imp');
      st.n = n; st.way = w; st.p = p;
      part.group.visible = !!p; part.count(p ? n : 0);
      for (let i = 0; i < 2; i++) { icos[i].visible = !p && w === i; icos[i].geometry.instanceCount = !p && w === i ? n : 0; }
      imp.visible = !p && w === 2; g.setDrawRange(0, !p && w === 2 ? n : 0);
      if (!p && w === 2) U.uHalf.value = BALLS.half();
    },
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls('balls'),
    explore: c => LAB.explore('balls', c),
    api: () => ({
      // what a rung draws, computed from the geometry: draws an eye, triangles and vertices, or points
      say(S) {
        const n = Math.round(S.balls_n), w = Math.round(S.balls_way), p = LAB.parts(), by = p ? ' Drawn by the shared part (BALLD).' : ' Drawn by the lab\'s own code.';
        if (w === 2) return `${fmt(n)} balls, one point each shaded as a sphere with its true depth: 1 draw an eye, ${LAB.big(n)} points; ${LAB.MB(n * (p ? 20 : 36))} of points.` + by;
        const o = icos[w];
        return `${fmt(n)} balls of ${o.userData.tris} triangles, copied by the graphics card: 1 draw an eye, ${LAB.big(n * o.userData.tris)} triangles, ${LAB.big(n * o.userData.verts)} vertices; ${LAB.MB(n * 20)} of instances.` + by;
      },
      note: () => '',
    }),
  });
};
SETS.balls.prep = ms => BALLS_LAB.prep(ms);
