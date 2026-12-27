// What moves the elbow: the arm's network at the size of the arm. Four muscles, a node on each; the two nerves that drive them, as they run down from the neck; and between the muscles that bend and the one that stretches a broken
// red line, since they pull against each other. By turns the one side pulls and lights up, and the other fades. Who is joined to whom: models/net_limb.json (reviews); the places and ways on both figures' arms: ours, by the
// arm's own three points (FITS.*.arm), so that all of it goes with either figure. Drawn with the body's network's own programs (SETS.net_body.look). Params: net_limb (its share), net_node, net_link, net_sel
SETS.net_limb = function (K) {
  const { THREE } = K, set = K.newSet('net_limb'), L = TRIP.level(set, SETS.net_limb.world), D = NETDATA.limb, U = NETKIT.uni(), n = D.nodes.length, id = k => D.nodes.findIndex(q => q[0] === k), LK = SETS.net_body.look, uOn = { value: new Float32Array(NETDATA.body.links.length) }, uLit = { value: new Float32Array(NETDATA.body.organs.length) }, uLook = { value: new THREE.Vector2(.62, 0) }, fig = {}, N = 12, rnd = NETKIT.dice(5);
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), PULL = '#ffb54a', RED = '#ff2212', TINT = { nerve: '#ffe9b0', bends: '#ff9d76', stretches: '#9db8ff' };
  // on the arm: how far down it (0 the shoulder, 1 the elbow), how far out to its side, how far to the front (m)
  const SPOT = { mc: [.13, -.020, .020], ra: [.24, -.016, -.026], bi: [.52, .004, .036], br: [.80, .012, .022], bd: [1.0, .034, .016], tr: [.55, .026, -.034] };
  for (const w of ['w', 'm']) {
    const F = FITS[w].arm, thick = w === 'w' ? 1 : 1.18, on = (s, x, z) => { const a = F.shoulder, b = F.elbow; return [a[0] + (b[0] - a[0]) * s - x * thick, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s + z * thick]; }, at = D.nodes.map(q => on(...SPOT[q[0]])), g = fig[w] = new THREE.Group(), neck = [F.shoulder[0] * .16, F.shoulder[1] + .075, -.030], pit = (x, y, z) => add(F.shoulder, [x, y, z]);
    // the ways, from the neck under the collarbone and through the armpit
    const V = { mc: [neck, pit(.082, .022, -.004), pit(.040, .000, .010), at[id('mc')]], ra: [add(neck, [.004, -.012, -.004]), pit(.080, .008, -.010), pit(.036, -.020, -.010), at[id('ra')]] }, to = { bi: [on(.32, -.010, .028)], br: [on(.40, -.008, .016), on(.62, .002, .020)], tr: [on(.38, .004, -.034)], bd: [on(.45, .020, -.030), on(.70, .036, -.010), on(.88, .038, .008)] };
    const rows = []; for (const k of ['mc', 'ra']) rows.push({ P: V[k], m: 12, col: PULL, w: [.0013, .0013, .0013], lane: .0040, slot: 7 + (k === 'ra'), seed: .2, from: 0 });
    D.links.forEach(([a, b, k], l) => { const A = at[id(a)], B = at[id(b)]; if (k > 0) rows.push({ P: [A, ...to[b], B], m: 7, col: PULL, w: [.0012, .0010, .0010], lane: .0030, slot: l, seed: .2, from: .30 });
      else { const c = add(A, B).map(v => v / 2), out = on(.72, .066, .004); rows.push({ P: [A, add(c.map((v, i) => v + (out[i] - v) * .45), [0, 0, 0]), B], m: 3, col: RED, w: [.0009, .0009, .0013], lane: .0022, slot: l, seed: .5 + 11 / 64, from: .55 }); } });
    const th = NETKIT.silk(set, rows.reduce((s, r) => s + r.m * N, 0), U, { ...LK.silk, uniforms: { uOn, uLook } }); let i = 0;
    for (const r of rows) { const Q = NETKIT.through(r.P, N); for (let h = 0; h < r.m; h++) { const a = 6.28 * h / r.m + rnd(), d = r.lane * (h ? 1 : 0) * (.6 + .4 * rnd()); i = NETKIT.lay(th, i, { pts: Q, off: Q.map((_, j) => { const s = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, j / N))), .6) * d; return [Math.cos(a + .35 * j) * s, Math.sin(a + .35 * j) * s * .5, Math.sin(a + .35 * j) * s]; }), w: r.w, col: FX.lin(r.col), light: .7, when: r.from + .02 * h, seed: r.seed, mid: [r.slot, 0, 0, 0] }); } }
    const pe = NETKIT.pearls(set, n, U, { ...LK.pearls, uniforms: { uLit, uLook } }); D.nodes.forEach((q, j) => NETKIT.pearl(pe, j, at[j], q[3] === 'nerve' ? .0062 : .0098, FX.lin(TINT[q[3]]), .55, .05 + .08 * j, j, 0));
    g.add(th, pe); L.g.add(g); set[w] = { th, pe, at };
  }
  // the names, beside their nodes, in the picture's own plane: what lies on the arm's inner side to its left or right as one sees it, and none on another
  const say = NETKIT.names(set, NETDATA.body.organs.length, U, { cols: 2, lines: NETDATA.body.organs.length }), now = D.nodes.map((q, k) => ({ k, c: [0, 0, 0], x: 0, y: 0, s: 1 })), ys = [], C = [[], []], _e = new THREE.Vector3(); set.group.add(say); let key = '';
  const seenAt = (r, p, o) => { const a = r.turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); o[0] = r.x + p[0] * c + p[2] * s; o[1] = r.y + p[1]; o[2] = r.z - p[0] * s + p[2] * c; return NAMES.seen(o, o); }, lit = new Float32Array(n);
  function tell(w, sel) {
    const r = ROOT[w], at = set[w].at, zs = NETKIT.seat(); let zn = -9; for (const q of now) { seenAt(r, at[q.k], q.c); zn = Math.max(zn, q.c[2]); } zn = Math.min(zs - 1.2, zn + .05); const mid = (now[2].c[0] + now[5].c[0]) / 2, is = w + sel + now.map(q => +(q.c[0] >= mid)).join('');
    if (is !== key) { key = is; C[0].length = C[1].length = 0; for (const q of now) { const j = +(D.nodes[q.k][0] === 'mc' || D.nodes[q.k][0] === 'bi' || (D.nodes[q.k][0] === 'br')); q.s = j ? 1 : -1; C[j].push(q); } for (const c of C) c.sort((a, b) => a.c[1] - b.c[1]); say.say(now.map(q => [D.nodes[q.k][1], q.c, 0, q.s, 1])); say.none(0); }
    const gap = NETKIT.room(say.uName.x, zs - zn, 1.12); for (const q of now) { const f = (zs - zn) / Math.max(.3, zs - q.c[2]); q.x = q.c[0] * f + q.s * ((D.nodes[q.k][3] === 'nerve' ? .0075 : .012) * U.uNetB.value.y / Math.pow(10, TRIP.own.lw) + .25 * say.uName.x); q.y = q.c[1] * f;
      // (on a narrow page a long name comes in as far as it must)
      if (!TRIP.view.xr) { const nx = x => _e.set(x, q.y, zn).applyMatrix4(set.group.matrixWorld).project(GL.camera).x, e1 = q.x + q.s * .50 * D.nodes[q.k][1].length * say.uName.x * Math.max(.35, Math.min(1.2, (zs - zn) / 3.6)), x0 = nx(e1), k1 = (nx(e1 + .1) - x0) / .1, over = Math.abs(x0) - .97; if (over > 0 && x0 * q.s > 0 && k1 > 0) q.x -= q.s * over / k1; } }
    C.forEach(c => { c.forEach((q, i) => { ys[i] = q.y; }); ys.length = c.length; NETKIT.apart(ys, gap); c.forEach((q, i) => { q.y = ys[i]; }); });
    now.forEach((q, i) => { const j = 4 * (say.base + i), A = say.at.iPos, f = lit[q.k]; A[j] = q.x; A[j + 1] = q.y; A[j + 2] = zn; say.at.iAux[j + 1] = Math.round(255 * (.35 + .65 * f)); }); say.visible = true; say.sent('iPos', 'iAux');
  }
  // the pull goes to and fro: which = 1 those that bend, 0 the one that stretches; the other side at half its light
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, turn = t => { const p = t % 6.4 / 6.4; return sm(p / .10) * (1 - sm((p - .44) / .10)); };
  return Object.assign(set, {
    params: { net_limb: 0, net_node: 0, net_link: 0, net_sel: '' }, U, facts: { nodes: D.nodes, links: D.links },
    hit(ray) { let best = null, least = 1; const w = TRIP.view.who || 'w', g = fig[w]; if (!g.visible) return null; g.updateWorldMatrix(true, false); const sc = g.matrixWorld.getMaxScaleOnAxis(); set[w].at.forEach((p, i) => { const v = new THREE.Vector3(...p).applyMatrix4(g.matrixWorld), d = Math.sqrt(ray.distanceSqToPoint(v)) / (sc * .022); if (d < least) { least = d; best = { sel: 'limb:' + D.nodes[i][0], at: v }; } }); return best; },
    update(S, t) {
      const a = S.net_limb || 0; if (!L.put(S) || a <= 0) { L.g.visible = say.visible = false; key = ''; return; }
      const V = TRIP.view, who = V.who || 'w', sel = /^limb:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30), f = turn(t), has = (l, k) => id(D.links[l][0]) === k || id(D.links[l][1]) === k, side = k => (D.nodes[k][3] === 'stretches' ? 1 - f : D.nodes[k][3] === 'bends' ? f : 1);
      for (let k = 0; k < n; k++) { lit[k] = sel < 0 ? .42 + .58 * side(k) : k === sel || D.links.some((q, l) => has(l, k) && has(l, sel)) ? 1 : .15; uLit.value[k] = a * (.4 + .6 * lit[k]); }
      D.links.forEach((q, l) => { uOn.value[l] = a * (sel < 0 ? (q[2] > 0 ? .30 + .70 * side(id(q[1])) : .75) : has(l, sel) ? 1 : .10); }); uOn.value[7] = a * (sel < 0 ? .45 + .55 * f : has(0, sel) || has(1, sel) ? 1 : .15); uOn.value[8] = a * (sel < 0 ? .45 + .55 * (1 - f) : has(2, sel) || has(3, sel) ? 1 : .15);
      u.x = S.net_node; u.y = S.net_link; b.x = Math.max(.5, Math.min(1.6, Math.pow(W / .4, .6))); b.y = Math.max(.6, Math.min(1.5, Math.pow(W / .4, .4))); b.z = V.xr ? 1.35 : 1; b.w = 1.25;
      say.uName.x = NETKIT.degrees(V.xr ? 1.25 : (GL.wide ? .62 : .80) * SEAT.z); say.uName.z = a; tell(who, sel); for (const w of ['w', 'm']) { fig[w].visible = w === who && ROOT[w].on > .01; if (fig[w].visible) figureAt(w, fig[w]); }
    },
  });
};
SETS.net_limb.world = { unit: 1, at: [0, 0, 0], lw: [-.2, -.3, -1.35, -1.5] };
