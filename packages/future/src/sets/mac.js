// STAND-IN. A compact computer of 1984: case, tube, board, drive, keyboard and mouse as plain boxes, with chips and screws.
// mac_crt 1: the whole computer is so large that the picture on its glass is the network of the first chapter, in its place.
SETS.mac = function (K) {
  const { THREE, v3, prog, smooth, clamp } = K, set = K.newSet('mac'), A = STAND(K, set), D = FUTURE_DATA, J = D.join;
  const CREAM = '#cfc3a6', GREY = '#8d8a84', R = K.rng(84), PIC = 0.14, GLASS = [0, 0.17, 0.32];   // the picture's radius on the glass; its middle
  // ---- the pieces: [geometry, colour, home, where it hangs apart, how it is made]
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 20);
  const frame = K.merge([A.part(box(0.62, 0.11, 0.05), CREAM, 0, 0.375, 0), A.part(box(0.62, 0.36, 0.05), CREAM, 0, -0.25, 0), A.part(box(0.085, 0.4, 0.05), CREAM, -0.2675, 0.13, 0), A.part(box(0.085, 0.4, 0.05), CREAM, 0.2675, 0.13, 0), A.part(box(0.22, 0.012, 0.02), '#2a2826', 0.1, -0.2, 0.021)]);
  const back = K.merge([A.part(box(0.62, 0.02, 0.5), CREAM, 0, 0.42, 0), A.part(box(0.02, 0.86, 0.5), CREAM, -0.3, 0, 0), A.part(box(0.02, 0.86, 0.5), CREAM, 0.3, 0, 0), A.part(box(0.62, 0.86, 0.02), CREAM, 0, 0, -0.25)]);
  const PIECES = [
    ['front', frame, 0, [0, 0.03, 0.3], [0.1, 0.02, 0.98]], ['back', back, 0, [0, 0.03, 0.03], [-0.1, 0.1, -0.95]],
    ['tube', new THREE.CylinderGeometry(0.24, 0.05, 0.3, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2), '#4c5054', [0, 0.17, 0.13], [0, 0.5, 0.1]],
    ['board', box(0.5, 0.012, 0.4), '#2f7d4f', [0, -0.34, 0.03], [0, -0.38, 0.12]], ['drive', box(0.24, 0.1, 0.3), '#a9adb2', [0.14, -0.15, 0.12], [0.72, -0.12, 0.2]],
    ['power', box(0.05, 0.5, 0.36), '#3a6f8f', [-0.26, 0.05, 0.02], [-0.72, 0.28, 0]], ['yoke', new THREE.TorusGeometry(0.085, 0.032, 10, 24), '#b0642f', [0, 0.17, 0.02], [0.52, 0.52, -0.1]],
    ['speaker', cyl(0.05, 0.03).rotateX(Math.PI / 2), '#33312e', [-0.18, -0.2, 0.27], [-0.62, -0.18, 0.42]], ['keys', box(0.62, 0.05, 0.22), CREAM, [0, -0.41, 0.62], [-0.1, -0.72, 0.75]], ['mouse', box(0.1, 0.05, 0.16), CREAM, [0.46, -0.41, 0.62], [0.62, -0.6, 0.72]],
  ];
  const rack = new THREE.Group(); A.root.add(rack);
  const pc = PIECES.map(([, geo, col, a, b]) => ({ m: A.solid(geo, col ? { col, rough: 0.5 } : { rough: 0.62 }, rack), a, b }));
  // chips on the board and the screws, small copies that hang apart too
  const small = [];
  for (let i = 0; i < 16; i++) { const x = (i % 4 - 1.5) * 0.11, z = (Math.floor(i / 4) - 1.5) * 0.09 + 0.03; small.push({ k: 0, a: [x, -0.325, z], b: [x * 2.3, -0.2 + 0.1 * R(), z * 2.2 + 0.14] }); }
  for (let i = 0; i < 24; i++) { const s = K.unit(R); small.push({ k: 1, a: [(i % 2 ? 1 : -1) * 0.27, 0.36 - 0.7 * (Math.floor(i / 2) / 11), i % 4 < 2 ? 0.28 : -0.2], b: v3.mul(s, 0.78 + 0.25 * R()) }); }
  const chips = A.copies(box(1, 0.28, 0.5), 16, { col: '#1d1d1f', rough: 0.35 }, rack), screws = A.copies(cyl(0.3, 1.5), 24, { col: '#c9ccd0', rough: 0.25, metal: 1 }, rack);
  // ---- the picture on the glass: the network, small and flat
  const glass = A.solid(new THREE.SphereGeometry(1.1, 24, 12, 0, 2 * Math.PI, 0, 0.23).rotateX(Math.PI / 2), { col: '#08090b', rough: 0.12, coat: 1 }, rack);
  glass.position.set(GLASS[0], GLASS[1], GLASS[2] - 1.108); const np = 1400, pic = A.beads(np, { rough: 0.6, glow: 2.4 });
  const AMB = FX.lin('#ffb868'), IVO = FX.lin('#ffe9c8');
  for (let i = 0; i < np; i++) { const j = i ? Math.floor(i * 9.6) % D.net.N : D.place.tp53, p = [0, 1, 2].map(c => D.place.p[3 * j + c]); pic.put(i, GLASS[0] + PIC * p[0], GLASS[1] + PIC * p[1], GLASS[2] + 0.004, PIC * (0.006 + 0.0011 * Math.sqrt(D.net.deg[j])), v3.lerp(AMB, IVO, v3.len(p)), 0.6); }
  // ---- nodes and threads: a node a piece, then spread on a sphere, where the next chapter's cities stand
  const NN = 60, node = i => (i < pc.length ? pc[i].b : small[(i - pc.length) % small.length].b), ball = i => { const y = 1 - 2 * (i + 0.5) / NN, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [J.ball * q * Math.cos(a), J.ball * y, J.ball * q * Math.sin(a)]; };
  const nodes = A.beads(NN, { rough: 0.3, glow: 2.2 }), WIRES = [];
  for (let i = 1; i < NN; i++) WIRES.push([i, i < pc.length ? 3 : i < pc.length + 16 ? 3 : i % pc.length]); for (let i = 0; i < 34; i++) WIRES.push([Math.floor(R() * NN), Math.floor(R() * 10)]);
  const wires = A.links(WIRES.length, { minPx: 1, light: 1, pulse: [0.5, 1, 60, 1.5] }), W = Array.from({ length: NN }, () => [0, 0, 0]);
  const stir = A.moved(), stirN = A.moved(), at = [0, 0, 0], ex = { v: 0 };
  const hang = (a, b, e) => { at[0] = a[0] + (b[0] - a[0]) * e; at[1] = a[1] + (b[1] - a[1]) * e; at[2] = a[2] + (b[2] - a[2]) * e; return at; };
  const anchors = { screen: () => A.at(...GLASS), board: () => A.at(...hang(pc[3].a, pc[3].b, ex.v)), screws: () => A.at(0.3, 0.3, 0.1), wires: () => A.at(0, 0, 0.1), chip: () => A.at(...hang(small[5].a, small[5].b, ex.v)), tube: () => A.at(...hang(pc[2].a, pc[2].b, ex.v)), net: [0, 0, 0] };
  return Object.assign(set, {
    mood: { top: '#141a20', low: '#0a0c0e', pool: '#33434a', size: 0.95, up: 0.05 },
    params: { mac_crt: 0, mac_explode: 0, mac_wire: 0, mac_net: 0 },
    update(S) {
      const c = smooth(S.mac_crt), e = S.mac_explode, n = S.mac_net, gone = prog(n, 0.05, 0.6), go = prog(n, 0.55, 1); ex.v = smooth(e);
      const s = A.lg(1, 1 / PIC, c) * (1 + 1.12 / 3.9 * c); A.zoom(s, GLASS[0] * c, GLASS[1] * c, GLASS[2] * c, 0, 0, -1.12 * c);   // (the picture stands behind the map, as large as it from the screen view, so the glass hides none of it)
      rack.visible = gone < 0.999; pic.visible = e < 0.2 && rack.visible; glass.visible = rack.visible;
      if (stir(e, gone)) {
        pc.forEach((q, i) => { const p = hang(q.a, q.b, prog(e, 0.02 * i, 0.72 + 0.02 * i)); q.m.position.set(p[0], p[1], p[2]); q.m.rotation.y = 0.12 * Math.sin(i * 2.1) * e; q.m.scale.setScalar(Math.max(0.001, 1 - gone)); });
        const g = hang(PIECES[2][3], PIECES[2][4], prog(e, 0.04, 0.76)); glass.position.set(g[0], g[1], g[2] + GLASS[2] - 1.108 - PIECES[2][3][2]); glass.scale.setScalar(Math.max(0.001, 1 - gone));
        for (let i = 0; i < small.length; i++) { const q = small[i], p = hang(q.a, q.b, prog(e, 0.1 + 0.01 * i, 0.6 + 0.01 * i)), k = 1 - gone; if (q.k) screws.put(i - 16, p[0], p[1], p[2], 0.012 * k, null, i * 1.3 * e); else chips.put(i, p[0], p[1], p[2], 0.062 * k, null, 0.4 * Math.sin(i) * e); }
        chips.sent(); screws.sent();
      }
      const w = S.mac_wire; nodes.visible = wires.visible = w > 0.002; if (nodes.visible) wires.material.uniforms.uGrow.value = w;
      if (nodes.visible && stirN(w, n)) {
        for (let i = 0; i < NN; i++) { const a = node(i), b = ball(i), p = W[i]; for (let q = 0; q < 3; q++) p[q] = a[q] + (b[q] - a[q]) * go; nodes.put(i, p[0], p[1], p[2], 0.016 * clamp(w * 4 - (i % 9) * 0.25, 0, 1) * (1 + 0.4 * gone), '#ffc070', 0.3 + 0.7 * gone); }
        WIRES.forEach(([a, b], k) => wires.put(k, W[a], W[b], 0.0022, '#ffb050', 0.8 - 0.7 * go)); nodes.sent(); wires.sent();
      }
    },
    anchors, labels: [],
    cam: { default: [32, 13, 2.6, 0.02, -0.05, 0.12], screen: [0, 3, 3.9, 0, 0, 0], computer: [32, 13, 2.6, 0.02, -0.05, 0.12], apart: [14, 14, 4.7, 0, -0.08, 0.1], wiring: [-8, 10, 4.4, 0, -0.08, 0.1], network: [-12, 10, 4.1, 0, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['computer', T('mac.v.computer')], ['apart', T('mac.v.apart')], ['wiring', T('mac.v.wiring')], ['network', T('mac.v.network')]] },
      { key: 'crt', label: T('mac.crt'), options: [['off', T('mac.crt.off')], ['on', T('mac.crt.on')]] }],
    explore: c => { const k = ['computer', 'apart', 'wiring', 'network'].indexOf(c.view); return { mac_crt: c.crt === 'on' && k === 0 ? 1 : 0, mac_explode: k >= 1 ? 1 : 0, mac_wire: k >= 2 ? 1 : 0, mac_net: k === 3 ? 0.6 : 0 }; },
    api: () => ({ nodes: NN, ball }),
  });
};
