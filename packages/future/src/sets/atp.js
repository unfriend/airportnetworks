// STAND-IN. ATP synthase from its thirteen proteins: they come in at join.part, take their colours, assemble in a membrane
// (three alpha, three beta, eight c subunits), the rotor turns, threads join the parts, and the machine shrinks to one
// knot of light at its place in the map (join.atp).
SETS.atp = function (K) {
  const { THREE, v3, prog, smooth, lerp } = K, set = K.newSet('atp'), A = STAND(K, set), D = FUTURE_DATA, J = D.join, TAU = 2 * Math.PI, R = K.rng(13);
  const ROT = new THREE.Group(), FIX = new THREE.Group(); A.root.add(ROT); A.root.add(FIX);
  const blob = (w, h, d) => { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.09 * Math.sin(7 * x + 2) * Math.sin(6 * y) * Math.cos(8 * z); p.setXYZ(i, x * k * w, y * k * h, z * k * d); } g.computeVertexNormals(); g.deleteAttribute('uv'); return g; };
  const ring = (n, r, y, off) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + (off || 0); return [r * Math.sin(a), y, r * Math.cos(a)]; });
  // [colour, geometry, its copies' places in the machine, turns with the rotor, a helper that leaves]
  const HEADY = 0.46, part = [
    ['#d8953a', blob(0.12, 0.17, 0.12), ring(3, 0.17, HEADY)], ['#c8562f', blob(0.12, 0.17, 0.12), ring(3, 0.17, HEADY, TAU / 6)],
    ['#5b6470', blob(0.08, 0.1, 0.08), [[-0.55, 0.62, 0.1]], 0, 1], ['#5b6470', blob(0.08, 0.09, 0.08), [[0.58, 0.6, 0.1]], 0, 1],
    ['#3f8fc4', blob(0.05, 0.34, 0.05), [[0, 0.22, 0]], 1], ['#54b7a5', blob(0.08, 0.06, 0.08), [[0.05, -0.02, 0.03]], 1], ['#8fc46a', blob(0.06, 0.05, 0.06), [[-0.05, -0.05, 0.02]], 1],
    ['#8a6cc0', blob(0.035, 0.42, 0.035), [[0.33, 0.14, 0]]], ['#c56aa0', blob(0.1, 0.07, 0.1), [[0.17, 0.7, 0]]], ['#7a8cd8', blob(0.09, 0.16, 0.08), [[0.25, -0.32, 0]]],
    ['#e0b75a', blob(0.042, 0.16, 0.042), ring(3, 0.12, -0.32)], ['#e0b75a', blob(0.042, 0.16, 0.042), ring(3, 0.12, -0.32, 3 * TAU / 8)], ['#e0b75a', blob(0.042, 0.16, 0.042), ring(2, 0.12, -0.32, 6 * TAU / 8)],
  ];
  [10, 11, 12].forEach((k, n) => { part[k][2] = ring(8, 0.12, -0.32).slice(n * 3, n === 2 ? 8 : n * 3 + 3); part[k][3] = 1; });
  const u = { uTint: { value: 0 } }, HEAD = 'uniform float uTint;';
  const P = part.map(([col, geo, at, rot, off], k) => ({ col, at, rot, off, k, m: A.copies(geo, at.length, { rough: 0.45, coat: 0.25, wrap: 0.25, uniforms: u, head: HEAD, move: 'tint.rgb = mix(vec3(0.42, 0.38, 0.33), tint.rgb, uTint);' }, rot ? ROT : FIX) }));
  // ---- the membrane: two sheets of heads, with room for the machine, and the protons that cross it
  const lip = []; for (let i = 0; i < 1500; i++) { const r = 1.02 * Math.sqrt((i + 0.5) / 1500), a = i * 2.39996, x = r * Math.cos(a), z = r * Math.sin(a); if (Math.hypot(x, z) > 0.18 && Math.hypot(x - 0.25, z) > 0.11) lip.push([x, z, r]); }
  const heads = A.beads(lip.length * 2, { rough: 0.5, wrap: 0.4 }), PRO = 46, protons = A.glow(PRO, { light: 1.2 }), pr = Array.from({ length: PRO }, () => [R(), R(), R()]);
  // ---- the network: a node a part and the contacts between them
  const TIES = [[0, 1], [0, 4], [1, 4], [4, 5], [4, 6], [5, 6], [4, 10], [6, 10], [5, 11], [10, 11], [11, 12], [10, 12], [12, 9], [11, 9], [9, 7], [7, 8], [8, 0], [8, 1], [7, 0], [2, 1], [3, 0]];
  const node = part.map((q, k) => (q[3] ? [q[2][0][0] * 1.7 + 0.001, q[2][0][1], q[2][0][2] * 1.7] : q[2][0])), nodes = A.beads(13, { rough: 0.3, glow: 2.4 }), ties = A.links(TIES.length, { minPx: 1.2, light: 1.1, pulse: [0.6, 1, 60, 1.6] });
  TIES.forEach(([a, b], i) => ties.put(i, node[a], node[b], 0.005, '#ffb050', 1)); ties.sent();
  const core = A.glow(1, { light: 1.2 }), stir = A.moved(), stirM = A.moved(), stirN = A.moved();
  const anchors = { matrix: () => A.at(0, 0.3, 0), head: () => A.at(0, HEADY + 0.2, 0), stalk: () => A.at(0, 0.15, 0.05), ring: () => A.at(0, -0.32, 0.15), helper: () => A.at(-0.55, 0.62, 0.1), helper2: () => A.at(0.58, 0.6, 0.1), a: () => A.at(0.25, -0.32, 0.08), membrane: () => A.at(-0.8, -0.18, 0.4), knot: J.atp };
  for (let k = 0; k < 13; k++) anchors['part' + k] = J.part(k);
  return Object.assign(set, {
    mood: { top: '#0f1720', low: '#08090c', pool: '#27474a', size: 0.95, up: 0.05 },
    params: { atp_parts: 1, atp_colour: 1, atp_build: 1, atp_turns: 0, atp_flow: 0, atp_net: 0, atp_shrink: 0 },
    update(S, t) {
      const b = S.atp_build, n = S.atp_net, sh = smooth(S.atp_shrink), sc = A.lg(1, 0.06, sh); u.uTint.value = S.atp_colour;
      A.zoom(sc, 0, 0.1 * sh, 0, J.atp[0] * sh, J.atp[1] * sh, J.atp[2] * sh); ROT.rotation.y = S.atp_turns * TAU;
      if (stir(S.atp_parts, b, n)) for (const p of P) {
        const a = J.part(p.k), e = prog(b, 0.045 * p.k, 0.4 + 0.045 * p.k), away = p.off ? prog(b, 0.75, 1) : 0, s = smooth(S.atp_parts) * (1 - 0.72 * n) * (1 - away);
        p.at.forEach((q, i) => p.m.put(i, lerp(a[0], q[0], e), lerp(a[1], q[1] + 0.35 * away, e) + 0.12 * Math.sin(Math.PI * e), lerp(a[2], q[2], e) + 0.25 * Math.sin(Math.PI * e), s * (i ? prog(e, 0.1, 0.6) : 1), p.col, i / p.at.length * TAU * e)); p.m.sent();
      }
      const mem = prog(b, 0.15, 0.75) * (1 - prog(n, 0, 0.8)); heads.visible = mem > 0.002;
      if (heads.visible && stirM(mem)) { lip.forEach(([x, z, r], i) => { const s = 0.021 * prog(mem, 0.6 * r, 0.4 + 0.6 * r); heads.put(2 * i, x, -0.2, z, s, '#b98a68', 0); heads.put(2 * i + 1, x, -0.44, z, s, '#a4775a', 0); }); heads.sent(); }
      const fl = S.atp_flow; protons.visible = fl > 0.002;
      if (protons.visible) { for (let i = 0; i < PRO; i++) { const q = pr[i], w = (t * 0.22 + q[0]) % 1, th = q[1] * TAU, r = 0.12 + (w < 0.35 ? 0.55 * (1 - w / 0.35) : w > 0.7 ? 0.5 * (w - 0.7) / 0.3 : 0); protons.put(i, r * Math.cos(th) + 0.1, w < 0.35 ? -0.62 + 0.25 * w / 0.35 : w > 0.7 ? -0.22 + 0.3 * (w - 0.7) / 0.3 : lerp(-0.37, -0.22, (w - 0.35) / 0.35), r * Math.sin(th), 0.028, '#ffd27a', fl * Math.min(1, 8 * w, 8 * (1 - w))); } protons.sent(); }
      nodes.visible = ties.visible = n > 0.002; ties.material.uniforms.uGrow.value = n;
      if (nodes.visible && stirN(n)) { node.forEach((q, k) => nodes.put(k, q[0], q[1], q[2], 0.05 * n, part[k][0], 0.6)); nodes.sent(); }
      core.visible = sh > 0.4; if (core.visible) { core.put(0, 0, 0.1, 0, 1.5, '#ffc070', prog(sh, 0.4, 1)); core.sent(); }
    },
    anchors, labels: [],
    cam: { default: [-10, 6, 3.1, 0, 0.05, 0], parts: [0, 4, 3.6, 0, 0, 0], complex: [-10, 6, 3.1, 0, 0.05, 0], running: [-20, 8, 2.8, 0, 0.16, 0], network: [10, 8, 3.0, 0, 0.05, 0], top: [-10, 48, 2.8, 0, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['complex', T('atp.v.complex')], ['parts', T('atp.v.parts')], ['running', T('atp.v.running')], ['network', T('atp.v.network')]] }, { key: 'colour', label: T('ctl.colour'), options: [['parts', T('atp.c.parts')], ['plain', T('atp.c.plain')]] }],
    explore: c => ({ atp_parts: 1, atp_colour: c.colour === 'plain' ? 0 : 1, atp_build: c.view === 'parts' ? 0 : 1, atp_turns: c.view === 'running' ? c.t * 0.35 : 0, atp_flow: c.view === 'running' ? 1 : 0, atp_net: c.view === 'network' ? 1 : 0, atp_shrink: 0 }),
    api: () => ({ parts: part.length }),
  });
};
