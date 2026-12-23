// The egg: one human egg in its clear shell, the corona standing on it, the loose cloud round that (src/README.md, "egg", has the contract).
//   egg_near   0 only its rim is lit, from behind, a small thing in the dark .. 1 fully seen
//   egg_cloud  0 the bare egg .. 1 the corona and the loose cloud (they come from the shell outwards)
//   egg_far    0 here .. 1 a point of light at the place it has inside the ovary (OVARY3D_DATA.place.egg, the organ's own frame)
// A stand-in: models/egg.mjs.
SETS.egg = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('egg'), geo = n => MODELS.geo('egg', n), G = new THREE.Group(), fx = FX.of(set), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  set.group.add(G);
  const add = m => { G.add(m); m.frustumCulled = false; return m; }, wet = { tile: 3, scale: 6, bump: .12, col: .16, rough: .15 };
  const cell = add(new THREE.Mesh(geo('cell'), FX.solid(set, { geo: geo('cell'), wrap: .6, thin: .7, coat: .5, grain: wet, body: 'float nv = max(dot(m.n, V), 0.0); m.col *= mix(vec3(1.0, 0.72, 0.5), vec3(0.72, 0.70, 0.74), nv * nv);' }))); cell.name = 'cell';
  const polar = add(new THREE.Mesh(geo('polar'), FX.solid(set, { geo: geo('polar'), wrap: .5, thin: .5, coat: .5 }))); polar.position.set(.26, .39, .13);
  const zona = add(new THREE.Mesh(geo('zona'), FX.glass(set, { geo: geo('zona'), cover: .03, edge: .5, shine: 1.1 }))); zona.renderOrder = 56;
  // the corona: two rows of drops standing on the shell, then loose ones; a round window left open towards the default view
  const N = 620, g = FX.inst(geo('drop'), N), P = g.attributes.iPos.array, Q = g.attributes.iQuat.array, C = g.attributes.iTint.array, r = K.rng(3), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), eye = new THREE.Vector3(-.31, .16, .94).normalize();
  let n = 0; for (let i = 0; n < N && i < 5000; i++) {
    const L = i % 5, lay = L < 2 ? 0 : L < 4 ? 1 : 2, y = 1 - 2 * r(), a = r() * 6.2832, s = Math.sqrt(1 - y * y); d.set(s * Math.cos(a), y, s * Math.sin(a)); if (d.dot(eye) > (lay === 2 ? .80 : .66) - .1 * r()) continue;
    const R = lay === 0 ? .565 : lay === 1 ? .68 + .05 * r() : .84 + .34 * r() * r(), size = lay === 0 ? .15 : .13 - .02 * r(); P.set([d.x * R, d.y * R, d.z * R, size], 4 * n);
    if (lay) d.add(new THREE.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(lay * .7)).normalize(); q.setFromUnitVectors(up, d); Q.set([q.x, q.y, q.z, q.w], 4 * n); const c = 205 + 50 * r(); C.set([c, c, c, 255 * (lay === 0 ? .25 * r() : lay === 1 ? .25 + .3 * r() : .55 + .45 * r())], 4 * n); n++;
  }
  g.instanceCount = n; const uCloud = { value: 1 };
  const crown = add(new THREE.Mesh(g, FX.solid(set, { geo: g, wrap: .6, thin: .4, coat: .4, uniforms: { uCloud }, head: 'uniform float uCloud;', move: 'float k = smoothstep(tint.a * 0.8, tint.a * 0.8 + 0.2, uCloud); at.w *= k; at.xyz *= mix(0.86, 1.0, k) + 0.012 * sin(uT * 0.7 + 9.0 * at.x + 7.0 * at.y) * tint.a;' })));
  const halo = FX.glow(set, 1, { light: 1.2, fall: 9 }); halo.at.iPos.set([0, 0, 0, .5]); halo.at.iCol.set([255, 226, 170, 0]); set.group.add(halo);
  const E = OVARY3D_DATA.place.egg;
  return Object.assign(set, {
    mood: { top: '#0d1016', low: '#07080c', pool: '#2a2a33', size: .9, up: .05 },
    params: { egg_near: 1, egg_cloud: 1, egg_far: 0 },
    update(S, t) {
      const f = st(0, 1, S.egg_far), nr = clamp(S.egg_near, 0, 1), s = Math.pow(.012, f) * (1 + .006 * Math.sin(t * .8)); G.scale.setScalar(s); G.position.set(E[0] * f, E[1] * f, E[2] * f); G.rotation.set(0, .05 * Math.sin(t * .13), 0);
      fx.gain(1.05 * st(.1, 1, nr), lerp(.05, .95, nr), lerp(.55, 1, nr), 1); uCloud.value = S.egg_cloud; crown.visible = S.egg_cloud > .002 && f < .97; zona.visible = polar.visible = f < .9;
      const h = halo.at; h.iPos.set([G.position.x, G.position.y, G.position.z, lerp(1.5, .20, st(.2, 1, f))]); h.iCol[3] = 255 * st(.35, .95, f); halo.visible = h.iCol[3] > 0; if (halo.visible) halo.sent();
    },
    anchors: { cell: [0, 0, .42], zona: [.40, .38, .14], polar: [.26, .39, .13], corona: [.62, -.42, .2], light: E, center: [0, 0, 0] },
    labels: [],
    // (far: the join with the ovary, its view `whole`: the same six numbers)
    cam: { default: [-18, 9, 3.6, 0, 0, 0], small: [-30, 6, 6.4, 0, 0, 0], near: [-12, 10, 2.3, 0, 0, 0], far: [-14, 8, 5.0, .12, .12, 0] },
    controls: [],
    explore: () => ({ egg_near: 1, egg_cloud: 1, egg_far: 0 }),
    api: () => ({ cells: n }),
  });
};
SETS.egg.prep = ms => MODELS.prep('egg', ms);
