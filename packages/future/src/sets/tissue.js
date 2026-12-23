// STAND-IN. A thin stained section of stomach wall on a glass slide: glands on top, loose tissue with vessels, muscle below.
// tissue_block: it rises into the block it was cut from. Cells join into a network, markers colour them by type, and each
// leaves as a point; forty-two of the points stand at join.embed, where the last chapter's people begin.
SETS.tissue = function (K) {
  const { THREE, v3, prog, smooth, lerp } = K, set = K.newSet('tissue'), A = STAND(K, set), J = FUTURE_DATA.join, R = K.rng(410), W = 1.9, H = 1.1, D = 0.62, NT = FUTURE_DATA.facts.team;
  const LAYER = [['#a5447f', 0.5], ['#d98fae', 0.16], ['#c2566f', -0.5]], edge = x => 0.07 + 0.05 * Math.sin(3 * x + 1), low = x => -0.22 + 0.04 * Math.sin(4 * x);   // the borders between the three
  // ---- the block: the section's face as a slab whose depth grows, coloured by layer in the shader (glands as tubes, vessels, fibres)
  const u = { uDepth: { value: 0.02 }, uQuiet: { value: 0 } };
  const slab = A.solid(new THREE.BoxGeometry(W, H, 1, 1, 1, 1).translate(0, 0, -0.5), { col: '#ffffff', rough: 0.5, wrap: 0.35, coat: 0.15, uniforms: u, head: 'uniform float uDepth, uQuiet; varying vec3 vT;', move: 'p.z *= uDepth; vT = p;',
    body: `float hi = 0.07 + 0.05 * sin(3.0 * vT.x + 1.0), lo = -0.22 + 0.04 * sin(4.0 * vT.x); vec3 C;
  if (vT.y > hi) { vec2 g = vec2(fract(vT.x * 11.0) - 0.5, fract(vT.z * 11.0) - 0.5); float d = abs(vT.z) > uDepth - 0.004 || abs(vT.z) < 0.004 ? abs(g.x) : length(g); C = mix(vec3(0.93, 0.78, 0.84), vec3(0.47, 0.16, 0.38), smoothstep(0.10, 0.2, d) * (1.0 - smoothstep(0.40, 0.48, d))); }
  else if (vT.y > lo) { float f = sin(vT.x * 60.0 + 9.0 * sin(vT.y * 22.0)) * 0.5 + 0.5; C = mix(vec3(0.90, 0.66, 0.74), vec3(0.95, 0.84, 0.87), f); vec2 q = vec2(mod(vT.x + 0.3, 0.6) - 0.3, vT.y + 0.075); float r = length(q * vec2(1.0, 1.3)); C = mix(vec3(0.70, 0.09, 0.10), mix(vec3(0.62, 0.25, 0.42), C, smoothstep(0.075, 0.085, r)), smoothstep(0.058, 0.064, r)); }
  else { float f = sin(vT.y * 95.0 + 3.0 * sin(vT.x * 7.0)) * 0.5 + 0.5; C = mix(vec3(0.70, 0.28, 0.38), vec3(0.86, 0.50, 0.56), f); }
  m.col = C * C * mix(1.0, 0.10, uQuiet);` });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, H + 0.24, 0.02), null); glass.material = FX.glass(set, { geo: glass.geometry, col: '#cfe2ea', cover: 0.05, edge: 0.4, rough: 0.05 }); A.root.add(glass);
  // ---- the cells: on the face, thicker where the layers are, each with a type and a place among the points
  const TYPE = ['#ff9f5a', '#5ad1ff', '#ff5f8f', '#8ee06a', '#c58bff', '#ffe08a'], C = [], N = 1100;
  for (let i = 0; i < N; i++) { const x = (R() - 0.5) * W * 0.98, y = (R() - 0.5) * H * 0.97, t = y > edge(x) ? (R() < 0.75 ? 0 : 5) : y > low(x) ? [1, 2, 3][Math.floor(R() * 3)] : R() < 0.85 ? 4 : 1, a = t / 6 * 2 * Math.PI + 0.4, r = 0.21 * Math.sqrt(R()), b = R() * 2 * Math.PI; C.push({ x, y, z: 0.012 + 0.03 * R(), t, e: i < NT ? J.embed(i) : [0.62 * Math.cos(a) + r * Math.cos(b), 0.42 * Math.sin(a) + r * Math.sin(b), 0.3 * (R() - 0.5)], q: R() }); }
  const cells = A.beads(N, { rough: 0.4, coat: 0.2, glow: 1.6 }), tie = []; for (let i = 0; i < N; i++) { const L = []; for (let j = 0; j < N; j++) if (j !== i) { const d = Math.hypot(C[i].x - C[j].x, C[i].y - C[j].y); if (d < 0.085) L.push([d, j]); } L.sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, j]) => { if (i < j) tie.push([i, j]); }); }
  const net = A.links(tie.length, { minPx: 0.8, light: 0.8 }); tie.forEach(([a, b], k) => net.put(k, [C[a].x, C[a].y, C[a].z], [C[b].x, C[b].y, C[b].z], 0.0016, '#ffc98a', 0.8)); net.sent();
  const NUC = FX.lin('#5a2f7a'), COL = TYPE.map(FX.lin), stir = A.moved(), mix = [0, 0, 0], colOf = (t, m) => { const c = COL[t]; for (let i = 0; i < 3; i++) mix[i] = lerp(NUC[i], c[i], m); return mix; };
  return Object.assign(set, {
    mood: { top: '#1d1519', low: '#0c090b', pool: '#523a46', size: 1.05, up: 0 },
    params: { tissue_block: 0, tissue_graph: 0, tissue_mark: 0, tissue_embed: 0 },
    update(S) {
      const e = S.tissue_embed, b = smooth(S.tissue_block), gone = prog(e, 0, 0.55); u.uDepth.value = lerp(0.02, D, b); u.uQuiet.value = 0.85 * Math.max(prog(S.tissue_graph, 0, 0.7), S.tissue_mark);
      slab.position.set(0, -2.4 * gone * gone, 0.0); slab.visible = glass.visible = gone < 0.99; glass.position.set(0, slab.position.y, -u.uDepth.value - 0.014);
      const g = S.tissue_graph, m = S.tissue_mark; cells.visible = g > 0.002; net.visible = g > 0.002 && e < 0.5; net.material.uniforms.uGrow.value = g; net.material.uniforms.uLine.value.y = 0.8 * (1 - prog(e, 0, 0.35));
      if (cells.visible && stir(g, m, e)) { for (let i = 0; i < N; i++) { const c = C[i], q = prog(e, 0.4 * c.q, 0.6 + 0.4 * c.q), s = Math.sin(Math.PI * q); cells.put(i, lerp(c.x, c.e[0], q), lerp(c.y, c.e[1], q) + 0.1 * s, lerp(c.z, c.e[2], q) + 0.35 * s, 0.0125 * prog(g, 0.5 * c.q, 0.4 + 0.5 * c.q) * (i < NT ? lerp(1, 1.76, q) : lerp(1, 0.75, q)), null, 0.15 + 0.6 * m); const k = colOf(c.t, m), I = cells.at.iCol; for (let j = 0; j < 3; j++) I[4 * i + j] = Math.round(255 * Math.sqrt(i < NT ? lerp(k[j], [1, 0.71, 0.35][j], q) : k[j])); } cells.sent(); }
    },
    anchors: { mucosa: [-0.62, 0.36, 0.03], submucosa: [0.3, -0.07, 0.03], muscle: [-0.45, -0.4, 0.03], zoom: [0.1, 0.05, 0.03], vessel: [0, -0.075, 0.03], embed: [0, 0, 0], gland: [0.32, 0.3, 0.03] }, labels: [],
    cam: { default: [-14, 10, 3.6, 0, 0, 0], section: [-6, 6, 3.4, 0, 0, 0], block: [-26, 20, 3.9, 0, -0.05, -0.2], zoom: [-4, 6, 1.35, 0.1, 0.05, 0], mark: [8, 5, 2.4, 0, 0, 0], embed: [4, 10, 3.4, 0, -0.08, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['section', T('tissue.v.section')], ['block', T('tissue.v.block')], ['zoom', T('tissue.v.zoom')], ['embed', T('tissue.v.embed')]] }, { key: 'cells', label: T('cells.label'), options: [['stain', T('tissue.c.stain')], ['graph', T('tissue.c.graph')], ['mark', T('tissue.c.mark')]] }],
    explore: c => ({ tissue_block: c.view === 'block' || c.view === 'zoom' ? 1 : 0, tissue_graph: c.cells !== 'stain' || c.view === 'embed' ? 1 : 0, tissue_mark: c.cells === 'mark' || c.view === 'embed' ? 1 : 0, tissue_embed: c.view === 'embed' ? 1 : 0 }),
    api: () => ({ cells: N, links: tie.length }),
  });
};
