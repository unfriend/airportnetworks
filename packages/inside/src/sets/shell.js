// STAND-IN (the shell's builder replaces this file whole): two people of the right height, of capsules, thinned out where they are opened. Params: SPEC.md, section 3; where each stands: ROOT (world.js).
SETS.shell = function (K) {
  const { THREE } = K, set = K.newSet('shell'), L = TRIP.level(set, SETS.shell.world), fig = {};
  FX.of(set).gain(.9, .9, .6);
  for (const w of ['w', 'm']) {
    const g = fig[w] = new THREE.Group(), T = FITS[w].tall, k = T / 1.74, share = { value: 1 }, face = { value: 1 }, ball = { value: new THREE.Vector4() }, whole = FX.solid(set, { col: w === 'w' ? '#e9e4dc' : '#dcdfe2', rough: .6, wrap: .3, near: 1, part: share }), front = FX.solid(set, { col: '#e9e4dc', rough: .6, wrap: .3, near: 1, part: face });
    const part = (r, h, x, y, z, m = whole, rz = 0) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(r * k, h * k, 8, 24), m); a.position.set(x * k, y * k, z * k); a.rotation.z = rz; g.add(a); return a; };
    const trunk = part(.15, .36, 0, 1.18, 0, front), head = part(.095, .07, 0, 1.6, .01, front); trunk.scale.z = .75; part(.055, .08, 0, 1.46, 0); part(.145, .1, 0, .93, 0).scale.z = .8;
    for (const s of [-1, 1]) { part(.048, .5, .235 * s, 1.14, 0, whole, .06 * s); part(.075, .72, .09 * s, .46, 0); part(.045, .1, .09 * s, .05, .05).rotation.x = Math.PI / 2; }
    L.g.add(g); Object.assign(g.userData, { share, face });
  }
  return Object.assign(set, {
    mood: { top: '#2a2d33', low: '#1c1e22', pool: '#5b6068', size: 1.4 }, params: Object.fromEntries(['w', 'm'].flatMap(w => ['open', 'glass', 'head', 'skull', 'arm'].map(k => [w + '_' + k, 0])).concat([['shell_a', 1]])),
    update(S) { if (!L.put(S)) return; for (const w of ['w', 'm']) { const g = fig[w], on = ROOT[w].on; g.visible = on > 0; if (!g.visible) continue; figureAt(w, g); g.userData.share.value = on * (1 - .75 * S[w + '_glass']) * (1 - .8 * L.win(-.7, -1.1)); g.userData.face.value = on * (1 - .85 * Math.max(S[w + '_open'], S[w + '_glass'], S[w + '_head'], S[w + '_skull'])); } },
  });
};
SETS.shell.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -1.35, -1.6] };
