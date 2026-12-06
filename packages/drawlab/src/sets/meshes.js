// Meshes (src/README.md): up to 200 knots of triangles (three.js's TorusKnotGeometry, 64 x 8 segments: 1,024 triangles,
// 585 vertices, indexed) through the scene's ball, each turned at random, drawn three ways: each its own mesh and material
// (its own colour: a draw, a material's uniforms and a matrix each, as a story's separate parts are), all merged into one
// mesh (their vertices moved into place once, a colour a vertex: one draw, its range the rung's copies), or one mesh
// copied by the graphics card (an InstancedMesh, a matrix and a colour an instance: one draw).
const MESH_LAB = (() => {
  const N = LAB.top('meshes'), r = LAB.rng(6101), S = 0.11, D = { N, S, i: 0, mats: [], cols: [] };
  // the knot, its copies' places (a turn at random each) and colours, and the merged copy of them all, a copy a slice
  D.prep = ms => {
    if (!D.knot) {
      D.knot = new THREE.TorusKnotGeometry(0.5, 0.16, 64, 8); D.T = D.knot.index.count / 3; D.NV = D.knot.attributes.position.count;
      D.P = LAB.spread(N, 6102, 0.82, 0.3).p;
      D.mp = new Float32Array(3 * D.NV * N); D.mn = new Float32Array(3 * D.NV * N); D.mc = new Uint8Array(4 * D.NV * N); D.mi = new Uint32Array(3 * D.T * N);
      return false;
    }
    const t0 = performance.now(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), NM = new THREE.Matrix3(), SC = new THREE.Vector3(S, S, S);
    const kp = D.knot.attributes.position.array, kn = D.knot.attributes.normal.array, ki = D.knot.index.array, NV = D.NV, T = D.T;
    while (D.i < N) {
      const i = D.i++, m = new THREE.Matrix4().compose(V.fromArray(D.P, 3 * i), Q.setFromEuler(E.set(r() * 6.283, r() * 6.283, r() * 6.283)), SC);
      const c = LAB.hsl((i * 0.618034) % 1, 0.45, 0.6);
      D.mats.push(m); D.cols.push(c);
      NM.getNormalMatrix(m);
      for (let v = 0; v < NV; v++) {
        V.fromArray(kp, 3 * v).applyMatrix4(m); V.toArray(D.mp, 3 * (i * NV + v));
        V.fromArray(kn, 3 * v).applyMatrix3(NM).normalize(); V.toArray(D.mn, 3 * (i * NV + v));
        const o = 4 * (i * NV + v);
        D.mc[o] = Math.round(255 * c[0]); D.mc[o + 1] = Math.round(255 * c[1]); D.mc[o + 2] = Math.round(255 * c[2]); D.mc[o + 3] = 255;
      }
      for (let k = 0; k < 3 * T; k++) D.mi[3 * T * i + k] = ki[k] + i * NV;
      if (performance.now() - t0 > ms) break;
    }
    return D.i >= N;
  };
  return D;
})();
SETS.meshes = function (K) {
  const set = K.newSet('meshes'), D = MESH_LAB, N = D.N, C = new THREE.Color();
  const { knot, T, NV, mats, cols } = D;
  // each its own
  const own = mats.map((m, i) => {
    const o = new THREE.Mesh(knot, LAB.lit(null, cols[i]));
    o.matrixAutoUpdate = false; o.matrix.copy(m); o.visible = false; o.name = 'meshes:own';
    set.group.add(o);
    return o;
  });
  // merged: every copy's vertices moved into place, its normals turned, its colour a vertex; one index
  const mg = new THREE.BufferGeometry(), { mp, mn, mc, mi } = D;
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('normal', new THREE.BufferAttribute(mn, 3));
  mg.setAttribute('aCol', new THREE.BufferAttribute(mc, 4, true)); mg.setIndex(new THREE.BufferAttribute(mi, 1));
  mg.setDrawRange(0, 0);
  const merged = new THREE.Mesh(mg, LAB.lit({ LAB_VCOL: 1 }));
  merged.frustumCulled = false; merged.visible = false; merged.name = 'meshes:merged';
  set.group.add(merged);
  // instanced
  const inst = new THREE.InstancedMesh(knot, LAB.lit(), N);
  mats.forEach((m, i) => { inst.setMatrixAt(i, m); inst.setColorAt(i, C.setRGB(...cols[i])); });
  inst.count = 0; inst.frustumCulled = false; inst.visible = false; inst.name = 'meshes:inst';
  set.group.add(inst);
  LAB.extent(set);
  const st = { n: 0, way: 0 };
  return Object.assign(set, {
    params: LAB.params('meshes'),
    update(S) {
      const n = Math.round(S.meshes_n), w = Math.round(S.meshes_way);
      if (n === st.n && w === st.way && st.set) return;
      st.n = n; st.way = w; st.set = true;
      own.forEach((o, i) => { o.visible = w === 0 && i < n; });
      merged.visible = w === 1; mg.setDrawRange(0, w === 1 ? 3 * T * n : 0);
      inst.visible = w === 2; inst.count = w === 2 ? n : 0;
    },
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls('meshes'),
    explore: c => LAB.explore('meshes', c),
    api: () => ({
      say(S) {
        const n = Math.round(S.meshes_n), way = Math.round(S.meshes_way), d = way === 0 ? n : 1;
        return `${fmt(n)} knots of ${fmt(T)} triangles (${fmt(NV)} vertices), ${['each its own mesh and material', 'merged into one mesh', 'copied by the graphics card'][way]}: ${fmt(d)} draw${d === 1 ? '' : 's'} an eye, ${LAB.big(n * T)} triangles, ${LAB.big(n * NV)} vertices.`;
      },
      note: () => '',
    }),
  });
};
SETS.meshes.prep = ms => MESH_LAB.prep(ms);
