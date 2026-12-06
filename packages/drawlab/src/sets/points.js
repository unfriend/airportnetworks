// Points (src/README.md): up to 100,000 nodes of the made-up network (LAB.NET), one point each, sized by the node (most
// small, a few large, as degree is: LAB.NET.size), drawn two ways: a soft glow added up (2.4 times the node, see-through,
// no depth written: the network parts' glow) or opaque discs (the corners left out, written to depth), each at the
// network's own sizes or three times them (more pixels each). One draw; a rung is its range.
SETS.points = function (K) {
  const set = K.newSet('points'), NET = LAB.NET, N = LAB.top('points'), g = new THREE.BufferGeometry(), NODE = [0.012, 0.04];
  g.setAttribute('position', new THREE.BufferAttribute(NET.pos.subarray(0, 3 * N), 3));
  g.setAttribute('aCol', new THREE.BufferAttribute(NET.col.subarray(0, 4 * N), 4, true));
  g.setAttribute('aSize', new THREE.BufferAttribute(NET.size.subarray(0, N), 1));
  g.setDrawRange(0, 0);
  const U = () => ({ uHalfH: { value: 400 }, uMaxPt: { value: 64 }, uK: { value: 1 }, uNode: { value: new THREE.Vector2(NODE[0], NODE[1]) }, uA: { value: 0.15 } });
  const glow = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U(), vertexShader: LAB.DOT_V, fragmentShader: LAB.GLOW_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  const disc = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U(), vertexShader: LAB.DOT_V, fragmentShader: LAB.DISC_F }));
  glow.material.uniforms.uK.value = 2.4;
  for (const o of [glow, disc]) { o.frustumCulled = false; o.visible = false; o.name = 'points:' + (o === glow ? 'glow' : 'disc'); set.group.add(o); }
  LAB.extent(set);
  const st = { n: 0, way: 0, big: 0 };
  return Object.assign(set, {
    params: LAB.params('points'),
    update(S) {
      const n = Math.round(S.points_n), w = Math.round(S.points_way), b = Math.round(S.points_size), o = w ? disc : glow, u = o.material.uniforms;
      u.uHalfH.value = LAB.halfH(); u.uMaxPt.value = LAB.caps().maxPt;
      if (n === st.n && w === st.way && b === st.big && st.set) return;
      Object.assign(st, { n, way: w, big: b, set: true });
      glow.visible = !w; disc.visible = !!w; g.setDrawRange(0, n);
      for (const m of [glow.material, disc.material]) m.uniforms.uNode.value.set(NODE[0] * (b ? 3 : 1), NODE[1] * (b ? 3 : 1));
    },
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls('points'),
    explore: c => LAB.explore('points', c),
    api: () => ({
      say(S) {
        const n = Math.round(S.points_n), way = Math.round(S.points_way), k = (Math.round(S.points_size) ? 3 : 1) * (way ? 1 : 2.4), mm = v => (v * k * LAB.M * 1000).toFixed(1);
        return `${fmt(n)} nodes, ${way ? 'opaque discs written to depth' : 'a glow each, added up, no depth written'}, ${mm(NODE[0])} to ${mm(NODE[1])} mm across in a headset: 1 draw an eye, ${LAB.big(n)} points; ${LAB.MB(n * 20)} of points.`;
      },
      note: () => `The chip draws points up to ${fmt(LAB.caps().maxPt)} pixels.`,
    }),
  });
};
SETS.points.prep = ms => LAB.NET.step(ms);
