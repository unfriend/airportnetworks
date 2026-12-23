// STAND-IN. The interactome: every protein of the map a bead, a share of its links threads of light, laid out by data.js
// (FUTURE_DATA.place) until the real map comes. One material each, moved by the params in its shader, so a frame writes
// only uniforms. TP53 lies in the middle and is the first bead.
SETS.net = function (K) {
  const { THREE, v3, clamp, prog } = K, set = K.newSet('net'), A = STAND(K, set), D = FUTURE_DATA, N = D.net, P = D.place, J = D.join;
  const pos = i => [P.p[3 * i], P.p[3 * i + 1], P.p[3 * i + 2]], AMB = FX.lin('#ffb868'), IVO = FX.lin('#ffe9c8');
  const u = {}; for (const k of ['uGo', 'uFlat', 'uAtp', 'uRare', 'uIei', 'uHeat', 'uCand', 'uPick']) u[k] = { value: 0 }; u.uPath = { value: new Float32Array(10) };
  // which story groups a protein belongs to: x the named group (-1 none), y 1 near the disease gene, 2 near the drug's target,
  // 3 both, 4 ATP synthase, z 1 one of immunity's genes, w when the signal reaches it (-1 never)
  const on = new Float32Array(4 * N.N), hue = new Float32Array(3 * N.N), iei = new Float32Array(3 * N.N), rev = new Float32Array(N.N), flat = P.flat;
  const MC = D.mods.map(m => FX.lin(m.col)), IC = D.loom.right.map(c => FX.lin(c[3]));
  for (let i = 0; i < N.N; i++) { on[4 * i] = N.modOf[i]; on[4 * i + 3] = P.heat[i]; rev[i] = i === P.tp53 ? -0.2 : Math.min(1, v3.len(pos(i))); if (N.modOf[i] >= 0) hue.set(MC[N.modOf[i]], 3 * i); }
  for (const i of P.rareNb) on[4 * i + 1] = 1; for (const i of P.drugNb) on[4 * i + 1] = on[4 * i + 1] === 1 ? 3 : 2; on[4 * P.rare + 1] = 1; on[4 * P.drug + 1] = 2;
  D.atp.forEach(a => { if (a.i >= 0) on[4 * a.i + 1] = 4; });
  P.iei.forEach(g => { on[4 * g.i + 2] = 1; hue.set(IC[g.c], 3 * g.i); iei.set(v3.sub(g.p, pos(g.i)), 3 * g.i); });
  const HEAD = `uniform float uGo, uFlat, uAtp, uRare, uIei, uHeat, uCand, uPick; uniform float uPath[10];
vec4 mark(vec4 o, vec3 h) {   // a colour and how much of it
  float a = o.x < -0.5 ? 0.0 : uPath[int(o.x + 0.5)]; vec4 c = vec4(h, a);
  if (o.y > 3.5) c = mix(c, vec4(0.10, 0.75, 0.95, 1.0), uAtp); else if (o.y > 0.5) c = mix(c, vec4(o.y < 1.5 ? vec3(1.0, 0.08, 0.38) : o.y < 2.5 ? vec3(0.08, 0.80, 0.34) : vec3(0.95, 0.85, 0.75), 1.0), uRare);
  if (o.z > 0.5) c = mix(c, vec4(h, 1.0), uIei);
  if (o.w > -0.5) { float t = smoothstep(o.w, o.w + 0.15, uHeat); c = mix(c, vec4(1.0, 0.42 - 0.34 * o.w, 0.08, 1.0), t); if (o.w > 0.84 && o.w < 0.86) c = mix(c, vec4(1.0, 0.05, 0.38, 1.0), uCand); }
  return c; }
float quiet() {   // (how far the rest steps back while something is shown)
  return 1.0 - 0.82 * max(max(uAtp, uRare), max(max(uIei, uHeat), uPick)); }
vec3 put(vec3 p, vec3 g, vec2 f) { p += g * uIei; return mix(p, vec3(f.x, ${J.discY.toFixed(3)}, f.y), uFlat); }
`;
  // ---- the beads
  const B = A.beads(N.N, { rough: 0.4, glow: 2.2, uniforms: u, head: HEAD, move: `P = put(P, aIei, aFlat); vec4 c = mark(aOn, aHue); float q = quiet(); r *= smoothstep(0.0, 1.0, (uGo * 1.2 - aRev) / 0.2) * (1.0 + 0.9 * c.a) * (aRev < 0.0 ? 1.0 + 1.6 * (1.0 - smoothstep(0.0, 0.4, uGo)) : 1.0);   // (the first bead large while it is alone)
  col = mix(col * q, c.rgb, c.a); lit = mix(lit * q, 1.0, c.a); shade *= mix(q, 1.0, c.a);` });
  for (let i = 0; i < N.N; i++) { const p = pos(i), k = clamp(v3.len(p), 0, 1), d = N.deg[i]; B.put(i, p[0], p[1], p[2], 0.0017 + 0.00065 * Math.sqrt(d), v3.lerp(AMB, IVO, k), i === P.tp53 ? 1 : 0.42); }
  A.attr(B, 'aFlat', 2, flat); A.attr(B, 'aIei', 3, iei); A.attr(B, 'aOn', 4, on); A.attr(B, 'aHue', 3, hue); A.attr(B, 'aRev', 1, rev);
  // ---- the links drawn
  const L = N.drawn, nl = L.length, E = A.links(nl, { depth: false, light: 0.22, minPx: 0.7, uniforms: u, head: HEAD, move: `A = put(A, aIeiA, aFlatA); B = put(B, aIeiB, aFlatB); vec4 c = mark(aOn, aHue); float q = quiet();
  B = mix(A, B, smoothstep(0.0, 1.0, (uGo * 1.2 - aRev) / 0.2)); light *= step(aRev, uGo * 1.2); light = mix(light * q, 0.62, c.a); col = mix(col, c.rgb, c.a); Ta = Tb = B - A;` });
  const lf = new Float32Array(2 * nl), lg = new Float32Array(2 * nl), ga = new Float32Array(3 * nl), gb = new Float32Array(3 * nl), lo = new Float32Array(4 * nl), lh = new Float32Array(3 * nl), lr = new Float32Array(nl);
  for (let k = 0; k < nl; k++) {
    const e = L[k]; let a = N.la[e], b = N.lb[e]; if (rev[a] > rev[b]) { const t = a; a = b; b = t; }
    E.put(k, pos(a), pos(b), 0.0009, v3.lerp(AMB, IVO, 0.1), 0.15);
    for (let c = 0; c < 2; c++) { lf[2 * k + c] = flat[2 * a + c]; lg[2 * k + c] = flat[2 * b + c]; } for (let c = 0; c < 3; c++) { ga[3 * k + c] = iei[3 * a + c]; gb[3 * k + c] = iei[3 * b + c]; }
    const ma = N.modOf[a], same = ma >= 0 && ma === N.modOf[b], y = a === P.rare || b === P.rare ? 1 : a === P.drug || b === P.drug ? 2 : on[4 * a + 1] === 4 && on[4 * b + 1] === 4 ? 4 : 0, h = P.heat[a] >= 0 && P.heat[b] >= 0 && Math.min(P.heat[a], P.heat[b]) !== Math.max(P.heat[a], P.heat[b]);
    lo.set([same ? ma : -1, y, 0, h ? Math.max(P.heat[a], P.heat[b]) - 0.1 : -1], 4 * k); if (same) lh.set(MC[ma], 3 * k); lr[k] = rev[b];
  }
  A.attr(E, 'aFlatA', 2, lf); A.attr(E, 'aFlatB', 2, lg); A.attr(E, 'aIeiA', 3, ga); A.attr(E, 'aIeiB', 3, gb); A.attr(E, 'aOn', 4, lo); A.attr(E, 'aHue', 3, lh); A.attr(E, 'aRev', 1, lr);
  // ---- capsules that dock on three of immunity's clusters, and the light on the top gene
  const caps = A.copies(new THREE.CapsuleGeometry(0.35, 0.9, 6, 14), 3, { rough: 0.3, coat: 0.6 }), dock = [4, 1, 17].map(k => P.ieiAt[k]), halo = A.glow(2, { light: 1 });
  // ---- a protein picked in explore mode: its partners' links, or a route (api().show)
  const PICK = A.links(400, { light: 1, minPx: 1.1, order: 61 }), ball = A.beads(1, { rough: 0.3, glow: 2.6 }); let sel = -1; PICK.visible = ball.visible = false;
  const paths = Array.from({ length: 10 }, (_, k) => 'net_path' + k), stir = A.moved();
  function show(i, path) {
    sel = i; u.uPick.value = i >= 0 || path ? 1 : 0; const list = path && path.length > 1 ? path.slice(1).map((b, k) => [path[k], b]) : i >= 0 ? N.partners(i).slice(0, 400).map(j => [i, j]) : [];
    PICK.visible = list.length > 0; ball.visible = i >= 0; PICK.geometry.instanceCount = list.length;
    list.forEach(([a, b], k) => PICK.put(k, pos(a), pos(b), path ? 0.004 : 0.0015, path ? '#ffb43b' : '#6fd6ff', path ? 1 : 0.7)); PICK.sent();
    if (i >= 0) { const p = pos(i); ball.put(0, p[0], p[1], p[2], 0.022, '#ffe2a8', 1); ball.sent(); }
  }
  const anchors = { core: [0, 0, 0], bead: pos(P.tp53), atp: J.atp, rare: J.rare, treat: pos(P.drug), seed: pos(P.seeds[0]), causal: pos(P.cause), pick: () => (sel >= 0 ? pos(sel) : [0, 0, 0]) };
  P.modAt.forEach((p, k) => { anchors['mod' + k] = [p[0], p[1] + 0.16, p[2]]; }); P.ieiAt.forEach((p, k) => { anchors['iei' + k] = p; });
  const _w = new THREE.Vector3(), _q = new THREE.Vector3(), _m = new THREE.Matrix4();
  return Object.assign(set, {
    mood: { top: '#10131f', low: '#0a0909', pool: '#3a3142', size: 0.9, up: 0.05 },
    params: Object.assign({ net_reveal: 1, net_atp: 0, net_flat: 0, net_rare: 0, net_iei: 0, net_drugs: 0, net_heat: 0, net_cand: 0 }, Object.fromEntries(paths.map(k => [k, 0]))),
    update(S, t) {
      u.uGo.value = S.net_reveal; u.uFlat.value = S.net_flat; u.uAtp.value = S.net_atp; u.uRare.value = S.net_rare; u.uIei.value = S.net_iei; u.uHeat.value = S.net_heat; u.uCand.value = S.net_cand;
      for (let k = 0; k < 10; k++) u.uPath.value[k] = S[paths[k]];
      const d = S.net_drugs; caps.visible = d > 0.002; halo.visible = S.net_cand > 0.002 || S.net_rare > 0.002;
      if (caps.visible && stir(d)) { for (let k = 0; k < 3; k++) { const e = prog(d, 0.28 * k, 0.28 * k + 0.44), g = dock[k], f = 1.12 + 0.9 * (1 - e); caps.put(k, g[0] * f, g[1] * f, g[2] * f, 0.05 * Math.min(1, e * 6), '#3ee08f', k * 1.3 + 2 * (1 - e)); } caps.sent(); }
      if (halo.visible) { const c = anchors.causal, r = J.rare; halo.put(0, c[0], c[1], c[2], 0.2 * S.net_cand, '#ff2f6d', 0.9); halo.put(1, r[0], r[1], r[2], 0.16 * S.net_rare, '#ff2f6d', 0.8); halo.sent(); }
    },
    anchors,
    labels: D.mods.map((m, k) => ({ text: () => [T('mod.' + k), ''], at: 'mod' + k, cls: '', alpha: S => S['net_path' + k] * (1 - S.net_flat) })).concat([{ text: () => [sel >= 0 ? N.sym[sel] : '', ''], at: 'pick', cls: 'amb', alpha: () => (sel >= 0 ? 1 : 0) }]),
    cam: { default: [15, 10, 3.6, 0, 0, 0], bead: [-25, 8, 0.75, 0, 0, 0], paths: [-10, 8, 3.7, 0, 0, 0], screen: [0, 3, 3.9, 0, 0, 0], atp: [15, 8, 1.25, ...J.atp], flat: [8, 30, 3.3, 0, -0.2, 0], rare: [6, 8, 1.35, 0.04, 0, 0.45], iei: [-10, 6, 3.3, 0, 0, 0], heat: [4, 10, 2.5, 0, 0.08, 0.3], core: [20, 8, 2.2, 0, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['default', T('net.v.all')], ['atp', T('net.v.atp')], ['rare', T('net.v.rare')], ['heat', T('net.v.heat')], ['flat', T('net.v.flat')]] },
      { key: 'colour', label: T('ctl.colour'), options: [['paths', T('net.c.paths')], ['none', T('net.c.none')], ['iei', T('net.c.iei')]] },
      { key: 'drugs', label: T('ctl.drugs'), options: [['off', T('ctl.off')], ['on', T('ctl.on')]] }],
    explore(c) {
      const o = { net_atp: c.view === 'atp' ? 1 : 0, net_rare: c.view === 'rare' ? 1 : 0, net_heat: c.view === 'heat' ? 1 : 0, net_cand: c.view === 'heat' ? 1 : 0, net_flat: c.view === 'flat' ? 1 : 0, net_iei: c.colour === 'iei' ? 1 : 0, net_drugs: c.drugs === 'on' ? 1 : 0 };
      for (const k of paths) o[k] = c.colour === 'paths' && (c.view === 'default' || c.view === 'flat') ? 1 : 0;
      return o;
    },
    api: () => ({ show, pos, sel: () => sel, pick(rc) {   // the bead nearest a ray (world), within 2 hundredths of it
      set.group.worldToLocal(_w.copy(rc.ray.origin)); _q.copy(rc.ray.direction).transformDirection(_m.copy(set.group.matrixWorld).invert());
      let best = -1, bd = 1e9; const ox = _w.x, oy = _w.y, oz = _w.z, dx = _q.x, dy = _q.y, dz = _q.z, p = P.p;
      for (let i = 0; i < N.N; i++) { const x = p[3 * i] - ox, y = p[3 * i + 1] - oy, z = p[3 * i + 2] - oz, t = x * dx + y * dy + z * dz; if (t < 0.02) continue; const q = Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)), r = 0.006 + 0.004 * t + 0.0009 * Math.sqrt(N.deg[i]); if (q < r) { const s = t + 8 * q; if (s < bd) { bd = s; best = i; } } }
      return best;
    } }),
  });
};
// (the first set built: the studio's light and the grain are drawn before it, a slice a step)
SETS.net.prep = () => FX.prep();
