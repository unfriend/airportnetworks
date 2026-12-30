// What moves the elbow: the arm's network at the size of the arm. Four muscles, a node on each; the two nerves that drive them; and between the muscles that bend and the one that stretches a broken
// line, since they pull against each other. One line a link, in colours that no part of an arm has: orange, with a white edge and an arrow, to a muscle that bends, blue to the one that stretches, so that one sees the one nerve that serves both
// sides; magenta where two pull against each other. By turns the one side pulls and lights up, and the other fades. Who is joined to whom: models/net_limb.json (reviews); the places and ways on both figures' arms: ours, by the
// arm's own three points (FITS.*.arm), so that all of it goes with either figure. Drawn with the body's network's own programs (SETS.net_body.look). Params: net_limb (its share), net_node, net_link, net_sel
SETS.net_limb = function (K) {
  const { THREE } = K, set = K.newSet('net_limb'), L = TRIP.level(set, SETS.net_limb.world), D = NETDATA.limb, U = NETKIT.uni(), n = D.nodes.length, id = k => D.nodes.findIndex(q => q[0] === k), LK = SETS.net_body.look, uOn = { value: new Float32Array(NETDATA.body.links.length) }, uLit = { value: new Float32Array(NETDATA.body.organs.length) }, uLook = { value: new THREE.Vector2(.62, 0) }, fig = {}, N = 12, { BENDS, STRETCHES, NERVE, AGAINST } = NETMAP;
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), TINT = { nerve: NERVE, bends: BENDS, stretches: STRETCHES }, R = .0088;
  // on the arm: how far down it (0 the shoulder, 1 the elbow), how far out to its side, how far to the front (m)
  const SPOT = { mc: [.13, -.020, .020], ra: [.24, -.016, -.026], bi: [.52, .004, .036], br: [.80, .012, .022], bd: [1.0, .034, .016], tr: [.55, .026, -.034] };
  for (const w of ['w', 'm']) {
    const F = FITS[w].arm, thick = w === 'w' ? 1 : 1.18, on = (s, x, z) => { const a = F.shoulder, b = F.elbow; return [a[0] + (b[0] - a[0]) * s - x * thick, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s + z * thick]; }, at = D.nodes.map(q => on(...SPOT[q[0]])), g = fig[w] = new THREE.Group();
    // (over the arm, each by a place or two of its own, so that no two lie on one another)
    const to = { bi: [on(.32, -.010, .028)], br: [on(.40, -.008, .016), on(.62, .002, .020)], tr: [on(.38, .004, -.034)], bd: [on(.44, .002, -.004), on(.66, .010, .010), on(.86, .022, .018)] }, ends = [];
    const rows = D.links.map(([a, b, k]) => { const A = at[id(a)], B = at[id(b)]; if (k > 0) return { P: [A, ...to[b], B], col: TINT[D.nodes[id(b)][3]], w: .0026, seed: .2, from: .10 }; const c = add(A, B).map(v => v / 2), o = on(.72, .066, .004); return { P: [A, c.map((v, i) => v + (o[i] - v) * .45), B], col: AGAINST, w: .0020, seed: .5 + 11 / 64, from: .50 }; });
    const th = NETKIT.silk(set, 2 * rows.length * N, U, { ...LK.silk, move: '{ float u = uOn[int(iMid.x * 255.0 + 0.5)]; more = smoothstep(0.0, 0.5, u); col *= mix(0.60, 1.0, smoothstep(0.5, 1.0, u)); }' /* (what rests grows darker, not thinner: or its white edge would shine through its middle) */, sheen: .06, base: .8, lit: .12, uniforms: { uOn, uLook } }); let i = 0;
    rows.forEach((r, l) => { const Q = NETKIT.through(r.P, N); for (const e of [1.5, 1]) i = NETKIT.lay(th, i, { pts: Q, w: [r.w * e, r.w * e, r.w * e], col: FX.lin(e > 1 ? '#ffffff' : r.col), light: 1, when: r.from + .02 * l, seed: r.seed, mid: [l, 0, 0, 0] }); if (D.links[l][2] > 0) ends.push([Q[N], Q[N - 2], r.col, l]); });
    const pe = NETKIT.pearls(set, n, U, { ...LK.pearls, uniforms: { uLit, uLook } }); D.nodes.forEach((q, j) => NETKIT.pearl(pe, j, at[j], R, FX.lin(TINT[q[3]]), .55, .05 + .08 * j, j, 0));
    g.add(th, pe); L.g.add(g); set[w] = { th, pe, at, ends: ends.map(e => [e[0], e[1], FX.lin(e[2]), e[3]]) };
  }
  // the names, in two columns beside the arm (sets/net_say.js), and an arrow's head where a nerve's line comes to its muscle, in the picture's plane
  const say = NETKIT.names(set, 1, U, { cols: 2, lines: 2 * D.links.length }), _a = [0, 0, 0], _b = [0, 0, 0], lit = new Float32Array(n); set.group.add(say); say.say([['', [0, 0, 0], 0, 1, 0]]);
  const seenAt = (r, p, o) => { const a = r.turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); o[0] = r.x + p[0] * c + p[2] * s; o[1] = r.y + p[1]; o[2] = r.z - p[0] * s + p[2] * c; return NAMES.seen(o, o); };
  let who = 'w'; const DOES = D.nodes.map(q => (q[3] === 'bends' ? 'bends the elbow' : q[3] === 'stretches' ? 'stretches it' : D.links.some(l => l[0] === q[0] && l[2] > 0 && D.nodes[id(l[1])][3] === 'stretches') ? 'serves both sides' : 'serves two that bend')), plates = { key: 'limb', n, all: n, a: 0, dt: 0, name: i => D.nodes[i][1], what: i => DOES[i], col: i => FX.lin(TINT[D.nodes[i][3]]), lit: i => lit[i], at(i, to) { seenAt(ROOT[who], set[who].at[i], to); to[3] = R * U.uNetB.value.y / Math.pow(10, TRIP.own.lw); } };
  function tell(w, a, dt) {
    const r = ROOT[w], k9 = Math.pow(10, -TRIP.own.lw); who = w; set[w].ends.forEach(([p, q, col, l], i) => { seenAt(r, p, _a); seenAt(r, q, _b); let x = _b[0] - _a[0], y = _b[1] - _a[1]; const d = Math.hypot(x, y) || 1, R1 = 1.15 * R * U.uNetB.value.y * k9, h = 1.35 * R * U.uNetB.value.x * k9; x /= d; y /= d; const c = [_a[0] + x * R1, _a[1] + y * R1, _a[2] + R * k9]; for (const s of [-1, 1]) say.line(2 * i + (s > 0), c, [c[0] + h * (.90 * x - s * .43 * y), c[1] + h * (.90 * y + s * .43 * x), c[2]], .0015 * U.uNetB.value.x * k9, col, Math.min(1, uOn.value[l])); }); say.none(2 * set[w].ends.length); say.visible = true; say.sent('iPos', 'iTo', 'iCol');
    plates.key = 'limb' + w; plates.mode = TRIP.view.xr ? 'near' : undefined; plates.a = a; plates.dt = dt; NETSAY.show(plates);
  }
  // the pull goes to and fro: which = 1 those that bend, 0 the one that stretches; the other side at half its light
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, turn = t => { const p = t % 6.4 / 6.4; return sm(p / .10) * (1 - sm((p - .44) / .10)); };
  return Object.assign(set, {
    params: { net_limb: 0, net_node: 0, net_link: 0, net_sel: '' }, U, facts: { nodes: D.nodes, links: D.links },
    hit(ray) { let best = null, least = 1; const w = TRIP.view.who || 'w', g = fig[w]; if (!g.visible) return null; g.updateWorldMatrix(true, false); const sc = g.matrixWorld.getMaxScaleOnAxis(); set[w].at.forEach((p, i) => { const v = new THREE.Vector3(...p).applyMatrix4(g.matrixWorld), d = Math.sqrt(ray.distanceSqToPoint(v)) / (sc * .022); if (d < least) { least = d; best = { sel: 'limb:' + D.nodes[i][0], at: v }; } }); return best; },
    plateOf: i => 'limb:' + D.nodes[i][0],
    update(S, t, dt) {
      const a = S.net_limb || 0; if (!L.put(S) || a <= 0) { L.g.visible = say.visible = false; return; }
      const V = TRIP.view, at1 = V.who || 'w', sel = /^limb:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30), f = turn(t), has = (l, k) => id(D.links[l][0]) === k || id(D.links[l][1]) === k, side = k => (D.nodes[k][3] === 'stretches' ? 1 - f : D.nodes[k][3] === 'bends' ? f : 1);
      for (let k = 0; k < n; k++) { lit[k] = sel < 0 ? .60 + .40 * side(k) : k === sel || D.links.some((q, l) => has(l, k) && has(l, sel)) ? 1 : .15; uLit.value[k] = a * (.4 + .6 * lit[k]); }
      D.links.forEach((q, l) => { uOn.value[l] = a * (sel < 0 ? (q[2] > 0 ? .62 + .38 * side(id(q[1])) : .75) : has(l, sel) ? 1 : .10); });
      u.x = S.net_node; u.y = S.net_link; b.x = Math.max(.5, Math.min(1.6, Math.pow(W / .4, .6))); b.y = Math.max(.6, Math.min(1.5, Math.pow(W / .4, .4))); b.z = V.xr ? 1.35 : 1; b.w = 1.25;
      say.uName.z = a; tell(at1, a * Math.min(1, 1.5 * S.net_node), Math.min(.1, dt || .016)); for (const w of ['w', 'm']) { fig[w].visible = w === at1 && ROOT[w].on > .01; if (fig[w].visible) figureAt(w, fig[w]); }
    },
  });
};
SETS.net_limb.world = { unit: 1, at: [0, 0, 0], lw: [-.2, -.3, -1.35, -1.5] };
