// STAND-IN. A loom: 173 threads, one a gene of the paper, from nine spools (what doctors see) to nineteen (what the
// molecules say). loom_left 0: the genes lie as beads in the map's clusters (place.iei), where the net's chapter leaves
// them; 1: wound on the left spools, each trailing its thread. loom_hi lights one category, 0 none.
SETS.loom = function (K) {
  const { THREE, prog, smooth, lerp } = K, set = K.newSet('loom'), A = STAND(K, set), L = FUTURE_DATA.loom, IEI = FUTURE_DATA.place.iei;
  const X = 0.78, NG = IEI.length, nl = L.left.length, nr = L.right.length, U = 0.0084, H = 1.62;
  const rack = (list, x) => { const gap = (H - NG * U) / (list.length - 1); let y = H / 2; return list.map(c => { const o = { x, top: y, y: y - c[2] * U / 2, h: c[2] * U, col: c[3] }; y -= o.h + gap; return o; }); };
  const SL = rack(L.left, -X), SR = rack(L.right, X), G = [], byC = L.right.map(() => []), used = new Array(nl).fill(0); IEI.forEach((g, i) => byC[g.c].push(i));
  // the genes in order: category by category for the left slots, cluster by cluster for the right ones
  for (let c = 0; c < nr; c++) { let n = 0; for (let r = 0; r < nl; r++) for (let k = 0; k < L.M[r][c]; k++, n++) { const i = byC[c][n]; G.push({ r, c, p: IEI[i].p, sr: n }); } }
  G.sort((a, b) => a.r - b.r || a.c - b.c).forEach(g => { g.sl = used[g.r]++; g.a = [-X + 0.03, SL[g.r].top - (g.sl + 0.5) * U, 0.028]; g.b = [X - 0.03, SR[g.c].top - (g.sr + 0.5) * U, 0.028]; });
  const wood = { col: '#6b4a33', rough: 0.55 }, spool = new THREE.CylinderGeometry(0.03, 0.03, 1, 20), spools = (S, m) => S.map(s => { const e = A.solid(spool, { col: s.col, rough: 0.6 }); e.position.set(s.x, s.y, 0); e.scale.y = s.h; e.userData.h = s.h; return e; });
  const left = spools(SL), right = spools(SR), posts = [-X, X].map(x => { const g = new THREE.Group(); A.root.add(g); for (const [w, h, d, y, z] of [[0.05, H + 0.24, 0.05, 0, -0.07], [0.09, 0.05, 0.36, -H / 2 - 0.13, 0], [0.09, 0.04, 0.12, H / 2 + 0.1, -0.04]]) { const e = A.solid(new THREE.BoxGeometry(w, h, d), wood, g); e.position.set(x, y, z); } return g; });
  const u = { uHi: { value: 0 } }, HEAD = 'uniform float uHi;', HI = 'float cat = floor(iAux.w * 9.0 + 0.5); float mine = uHi < 0.5 ? 1.0 : 1.0 - smoothstep(0.3, 0.6, abs(cat - uHi)); light *= mix(0.10, 1.0, mine);';
  const warp = A.threads(G.map(g => ({ w: 0.0021, light: 0.85, free: (g.r + 1) / 9, seed: g.r / 9, col: L.left[g.r][3], pts: Array.from({ length: 25 }, (_, i) => { const v = i / 24, e = smooth(v); return [lerp(g.a[0], g.b[0], v), lerp(g.a[1], g.b[1], e), 0.028 + 0.14 * Math.sin(Math.PI * v) * Math.sin(g.r * 1.9 + g.c * 0.7)]; }) })), { minPx: 0.8, uniforms: u, head: HEAD, move: HI });
  const trail = A.links(NG, { minPx: 0.8, light: 0.8 }), beads = A.beads(NG, { rough: 0.35, glow: 2, uniforms: u, head: HEAD, move: 'float cat = floor(iAux.y * 9.0 + 0.5); float mine = uHi < 0.5 ? 1.0 : 1.0 - smoothstep(0.3, 0.6, abs(cat - uHi)); shade *= mix(0.2, 1.0, mine); lit *= mine;' });
  G.forEach((g, i) => { beads.at.iAux[4 * i + 1] = Math.round(255 * (g.r + 1) / 9); }); const stir = A.moved(), stirL = A.moved();
  const anchors = { left: [-X, H / 2 + 0.1, 0], right: [X, H / 2 + 0.1, 0], middle: [0, 0, 0.05] }; SL.forEach((s, k) => { anchors['left' + k] = [s.x - 0.03, s.y, 0]; }); SR.forEach((s, k) => { anchors['right' + k] = [s.x + 0.03, s.y, 0]; });
  return Object.assign(set, {
    mood: { top: '#1c1716', low: '#0c0a0a', pool: '#4d3b33', size: 1.05, up: 0 },
    params: { loom_left: 1, loom_right: 1, loom_flow: 1, loom_hi: 0 },
    update(S) {
      const a = S.loom_left, b = S.loom_right; u.uHi.value = Math.round(S.loom_hi); warp.visible = S.loom_flow > 0.002; warp.material.uniforms.uGrow.value = S.loom_flow;
      if (stir(a, S.loom_flow)) { G.forEach((g, i) => { const e = prog(a, 0.55 * i / NG, 0.45 + 0.55 * i / NG), y = lerp(g.p[1], g.a[1], e), x = lerp(g.p[0], g.a[0], e), z = lerp(g.p[2], g.a[2], e) + 0.25 * Math.sin(Math.PI * e), w = Math.max(0, e - 0.22), q = [lerp(g.p[0], g.a[0], w), lerp(g.p[1], g.a[1], w), lerp(g.p[2], g.a[2], w) + 0.25 * Math.sin(Math.PI * w)]; beads.put(i, x, y, z, lerp(0.014, 0.0048, e), L.right[g.c][3], 0.8 - 0.5 * e); trail.put(i, q, [x, y, z], 0.0018, L.right[g.c][3], e > 0.001 && e < 0.999 ? 0.7 : 0); }); beads.sent(); trail.sent(); }
      if (stirL(a, b)) for (const [S2, m, v] of [[left, posts[0], a], [right, posts[1], b]]) { const f = prog(v, 0, 0.35); m.visible = f > 0.002; m.scale.y = Math.max(0.001, f); S2.forEach((e, k) => { const q = prog(v, 0.2 + 0.4 * k / S2.length, 0.6 + 0.4 * k / S2.length); e.visible = q > 0.002; e.scale.set(q, Math.max(0.001, e.userData.h * q), q); }); }
    },
    anchors,
    labels: L.left.map((c, k) => ({ text: () => [T('loom.l' + k), ''], at: 'left' + k, cls: '', alpha: S => prog(S.loom_left, 0.85, 1) * (S.loom_hi > 0.5 && Math.round(S.loom_hi) !== k + 1 ? 0.25 : 1) }))
      .concat(L.right.map((c, k) => ({ c, k })).filter(o => o.c[2] > 6).map(({ k }) => ({ text: () => [T('loom.r' + k), ''], at: 'right' + k, cls: '', alpha: S => prog(S.loom_right, 0.85, 1) }))),
    cam: { default: [-8, 5, 4.0, 0, 0, 0], wide: [-8, 5, 4.0, 0, 0, 0], left: [-26, 6, 2.6, -0.4, 0, 0], right: [24, 6, 2.6, 0.4, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['wide', T('loom.v.wide')], ['left', T('loom.v.left')], ['right', T('loom.v.right')]] }, { key: 'hi', label: T('loom.hi'), options: [['0', T('ctl.none')]].concat(L.left.map((c, k) => [String(k + 1), T('loom.l' + k)])) }],
    explore: c => ({ loom_left: 1, loom_right: 1, loom_flow: 1, loom_hi: parseInt(c.hi, 10) || 0 }),
    api: () => ({ threads: G.length }),
  });
};
