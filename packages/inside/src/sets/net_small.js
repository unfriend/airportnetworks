// The six machines of the switch (NETDATA.small: who, where, joined to whom; models/net_small.mjs): a few proteins with their names, on the real thing, joined where they are known to meet.
// Hung in a wing over the giver's own model by a file of a few lines there (sets/net_heart.js, net_nose.js ..):
//   SETS.net_small.with = () => ({ TRIP, net: 'heart', world, pull, front });  SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); }
//     world: as every level's, unit 1e-9: the machine's frame (models/net_small.mjs).   pull(t, lw): how far the discs have come nearer to the middle line than they lie in the data, nm (heart, arm).
//     bend(x, y, z): where a place of the machine's frame lies on the real thing, where that is not straight (the gap between two nerve cells)
//     eye: the picture's right and up in the machine's frame, where one does not look at it straight on (or the machine's own: netdata.js)
//     front: nm by which the net is drawn before what covers it (a gate's rim, a rod's torn edge)
//     fill: [least, most]: the net stands before its place so much larger or smaller than it is that it fills what is free of the view, about its own middle; none: as large as the thing itself
//     fall: how far down the view may lean for it in a headset, view units (.6; less where the thing stands best over the panel and the scale)
//     whole: true: with a path, the links between the others that have a name are drawn full too
//     rest: how much is left of those that are not of the story while nobody is chosen (.30), fine: how thick their threads are (.11), all: true: the links between two of them are drawn too
//     big: how much larger the names are in a headset
//   Closer than a machine fits the view (D.close: from which width to which, and where each stands then) every ball glides along its own part to where that can still be seen: of each there are many in life, and the picture shows one
//     mid: the place about which it grows or shrinks to fill the view (none: its own middle)
//     draw: (p) => p: who works far from where the story is, drawn nearer to it (the picture's frame, nm)
//     bands: [{ x: [a, b], y: [c, d], z, col, a: how thick, say, m: 1 it goes with the disc }]  a soft tinted band behind the net where the place itself has a line or a gap (all in the picture's frame, nm); say: its word, over it
//   One line for a link. The handful that tells the story (NETMAP.PLAIN: a name, and what it does) is drawn large and joined by thick bright lines, and each of them has its plate (sets/net_say.js); all the others and all their links
//   are there too, small and faint, and say their codes when pointed at or chosen, with those they are joined to.
//   A net with a path (NETMAP.PATH: who hands the message to whom) numbers its names, and a light runs along it from one to the next.
//   net_sel '<net>:<name>'     one of them, with those it is joined to
const netSmallSet = (K, o) => { const g = netSmallSet.bits(K, o); let r; do r = g.next(); while (!r.done); return r.value; };
// (the same in pieces, for a place that is on show while it is made)
netSmallSet.bits = function* (K, o) {
  const { THREE } = K, set = K.newSet(o.name || 'net_small'), L = (o.TRIP || TRIP).level(set, o.world), D = NETDATA.small[o.net], n = D.nodes.length, G = NETMAP.graph(n, D.links.map(l => l[0]), D.links.map(l => l[1])), U = NETKIT.uni(), rnd = NETKIT.dice(11), pos = new Float32Array(3 * n), V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], half = o.net === 'heart' || o.net === 'arm', round = o.net === 'gate', gene = o.net === 'gene', BALL = gene ? .030 : .024, E = o.eye || D.eye || [[1, 0, 0], [0, 1, 0]];
  D.nodes.forEach((q, i) => { const p = o.bend ? o.bend(q[3], q[4], q[5]) : [q[3], q[4], q[5]]; pos.set(o.draw ? o.draw(p) : p, 3 * i); });
  // (its middle, and how far it reaches from there to the right and up, as one looks at it)
  const dot = (p, e) => p[0] * e[0] + p[1] * e[1] + p[2] * e[2], ends = [0, 1].map(c => { const v = D.nodes.map((_, i) => dot(V(i), E[c])); return [Math.min(...v), Math.max(...v)]; }), mid3 = o.mid || [0, 1, 2].map(c => { let a = 1e9, b = -1e9; for (let i = 0; i < n; i++) { a = Math.min(a, pos[3 * i + c]); b = Math.max(b, pos[3 * i + c]); } return (a + b) / 2; }), HW = (ends[0][1] - ends[0][0]) / 2, HH = (ends[1][1] - ends[1][0]) / 2, far = Math.max(HW, HH), one = far / 24;      // (one: a node of middling size, nm)
  const uPull = { value: 0 }, uFront = { value: o.front || 0 }, uWave = { value: new THREE.Vector2(-9, 0) }, tint = i => FX.lin(NETMAP.ROOMS[o.net][D.nodes[i][7]]), PLAIN = NETMAP.PLAIN[o.net], PATH = NETMAP.PATH[o.net], find = c => D.nodes.findIndex(q => q[0] === c), TOLD = (PATH ? [...PATH.who, ...Object.keys(PLAIN).filter(c => !PATH.who.includes(c))] : Object.keys(PLAIN)).map(find), told = new Set(TOLD), near = new Set([...TOLD, ...(NETMAP.KIN[o.net] || []).map(find)]), WAY = PATH ? PATH.who.map(find) : [], stepOf = (a, b) => { for (let k = 1; k < WAY.length; k++) if ((WAY[k - 1] === a && WAY[k] === b) || (WAY[k - 1] === b && WAY[k] === a)) return k; return 0; }, BAND = o.bands || [], when = p => .02 + .5 * Math.min(1, Math.hypot(p[0] - mid3[0], p[1] - mid3[1]) / far), size = i => one * (o.fat || 1) * (told.has(i) ? 1.55 : near.has(i) ? 1.05 : .60), uMain = { value: new THREE.Vector4(0, 0, 0, 0) }, uRest = { value: 1 }, uSize = { value: 1 }, more = { uPull, uFront, uMain, uWave, uRest, uSize }, HEAD = 'uniform float uPull, uFront, uRest, uSize; uniform vec4 uMain; uniform vec2 uWave;', ride = o.ride && { head: o.ride.head || '', uniforms: o.ride.uniforms, depth: o.ride.depth || '' };
  FX.of(set).fog(4.5, .03);
  // (those of the story stand clear of each other: two whose balls would lie on one another in the picture are moved apart in its plane, by no more than that; with the discs of a thread only across it)
  if (!D.hand) { const gap = o.fill ? .38 * far : .135 * Math.pow(10, NETMAP.bestOf(o.net, '', 0) - .30) * 1e9, s0 = half ? .25 : 1, q = TOLD.map(i => [dot(V(i), E[0]), dot(V(i), E[1])]), q0 = q.map(p => p.slice());
    for (let go = 0; go < 80; go++) { let any = false; for (let a = 0; a < q.length; a++) for (let b = 0; b < a; b++) { let x = q[a][0] - q[b][0], y = q[a][1] - q[b][1], r = Math.hypot(x, y); if (r >= gap) continue; any = true; if (r < 1e-3 * gap) { x = ((a % 2) - .5) * gap; y = .3 * gap; r = Math.hypot(x, y); } const f = .5 * (gap - Math.min(r, gap * .999)) / r * .6; q[a][0] += x * f * s0; q[b][0] -= x * f * s0; q[a][1] += y * f; q[b][1] -= y * f; } if (!any) break; }
    TOLD.forEach((i, k) => { for (let c = 0; c < 3; c++) pos[3 * i + c] += (q[k][0] - q0[k][0]) * E[0][c] + (q[k][1] - q0[k][1]) * E[1][c]; }); }
  // (uRest: how much of those that are not of the story is left while nobody is chosen; a chosen one's partners grow to a size one can point at)
  const pe = NETKIT.pearls(set, n, U, { ride, uniforms: more, head: HEAD, clump: 1, key: 1, shine: .45, lit: .55, move: 'P.x += iAux.z * uPull; { float ch = iAux.y * uNet.w, main = uMain.w * step(distance(iPos.xyz, uMain.xyz), 1e-2); more = mix(uRest, 1.0, max(iAux.w, ch)); r *= uSize * mix(1.0, 1.75, ch * (1.0 - iAux.w)) * (1.0 + 0.30 * main); col = mix(col, vec3(1.0, 0.97, 0.88), 0.55 * main); lit = max(lit, main); }', last: 'D += F * (uFront * length(W[0].xyz));' }); for (let i = 0; i < n; i++) NETKIT.pearl(pe, i, V(i), size(i), tint(i), near.has(i) ? .60 : .15, when(V(i)), 255 * D.nodes[i][6], near.has(i) ? 255 : 0);
  yield true;
  // a link: one thread, an arch towards you (at the gate away from its axis), coloured from the one place's colour into the other's. One of the story is thick and bright (iMid's fourth); one of the path is laid the way the message goes (iMid's third: which step of it), and in dashes where it goes on over others that are not here
  const LINK = D.links.map((l, i) => { const st = stepOf(l[0], l[1]); return st && WAY[st - 1] !== l[0] ? [l[1], l[0], st, i] : [l[0], l[1], st, i]; }); for (let k = 1; k < WAY.length; k++) if (!LINK.some(l => l[2] === k)) LINK.push([WAY[k - 1], WAY[k], k, -1]);
  LINK.forEach(l => { l[4] = l[2] || ((!PATH || o.whole) && near.has(l[0]) && near.has(l[1])) ? 1 : 0; }); LINK.sort((a, b) => a[4] - b[4]);      // (those of the story last: they lie over the rest)
  const th = NETKIT.silk(set, LINK.length, U, { sub: 14, mid: true, dash: 9, ride, base: .50, sheen: .7, lit: .9, uniforms: more, head: HEAD, move: 'A = iA.xyz; B = iB.xyz; A.x += iMid.x * uPull; B.x += iMid.y * uPull; col = mix(iOa.xyz, iOb.xyz, k); { float ch = uNet.w * iSee; more = mix(uRest * (iMid.w > 0.002 && iMid.w < 0.02 ? 0.0 : 1.0), 1.0, max(iMid.w, ch)); float w9 = mix(1.0, 1.9, ch * (1.0 - iMid.w)); wa *= w9; wb *= w9; light = min(1.0, light + 0.45 * ch); float st = iMid.z * 16.0, wq = st - 1.0 + k - uWave.x, wv = st > 0.5 ? uWave.y * exp(-9.0 * wq * wq) : 0.0; light += 1.4 * wv; col = mix(col, vec3(1.0), 0.75 * wv); wa *= 1.0 + 0.5 * wv; wb *= 1.0 + 0.5 * wv; }', last: 'D = P + V * (uFront * sc);' });
  const LEAN = LINK.map(l => (rnd() - .5) * (l[4] ? .3 : .7)), string = k => {
    const [a, b, , , bold] = LINK[k], p = V(a), q = V(b), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], s = Math.hypot(...d) || 1, t = d.map(v => v / s); let up = gene ? [0, 1, .3] : [0, 0, 1]; if (round) { const x = p[0] + q[0], z = p[2] + q[2] + 30, r = Math.hypot(x, z) || 1; up = [x / r, 0, z / r]; }
    const e = up[0] * t[0] + up[1] * t[1] + up[2] * t[2]; up = up.map((v, i) => v - t[i] * e); const ul = Math.hypot(...up) || 1; up = up.map(v => v / ul); const x = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]], y = LEAN[k], z = (bold ? .5 : 1.05) / (1 + .8 * s / far), T = f => [0, 1, 2].map(i => t[i] + f * (up[i] * z + x[i] * y)), j = 4 * k, E = th.at; E.iA.set(p, j); E.iB.set(q, j); E.iTa.set(T(1), j); E.iTb.set(T(-1), j);
  };
  yield true; LINK.forEach(([a, b, st, by, bold], k) => {
    const p = V(a), q = V(b), ca = tint(a).map(v => v * .9), cb = tint(b).map(v => v * .9), j = 4 * k, E = th.at, w = one * (bold ? (st ? .62 : .36) : o.fine || .11); string(k); E.iA[j + 3] = E.iB[j + 3] = w; E.iOa.set([...ca, 0], j); E.iOb.set([...cb, 0], j); E.iCol.set([255, 255, 255, NETKIT.b8(bold ? (st ? .62 : .85) : o.fine ? .55 : .30)], j); E.iAux.set([0, 255, 255 * Math.min(.6, when([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])), by < 0 ? 255 : 0], j); E.iSee[k] = 255; E.iMid.set([255 * D.nodes[a][6], 255 * D.nodes[b][6], Math.round(255 * st / 16), bold ? 255 : told.has(a) || told.has(b) || o.all ? 0 : 2], j);      // (2: a link between two that are not of the story: only when one of them is chosen)
  });
  // ---- the bands: the disc, the middle line, the gap: a soft tint over the place itself, under the net
  const glow = BAND.length ? netBands(THREE, BAND) : null, inn = new THREE.Group(), dna = gene ? netDna(set, { ride, uniforms: more, head: HEAD, last: 'D = P + V * (uFront * sc);' }) : null; if (glow) inn.add(glow); if (dna) inn.add(dna); inn.add(th, pe); L.g.add(inn); yield true;
  // ---- the names: the story's, or with one chosen its own and those it is joined to (the panel lists the same)
  const MOST = 12, sm = v => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v)); let was = null, kept = 0, wave = 0, first = -1, NOW = TOLD, m = null, mine = null; const mat = new THREE.Matrix4(), FREE = [0, 0];
  const lit = new Float32Array(MOST).fill(1), plates = { key: o.net, mode: 'near', get fall() { return TRIP.view.xr ? o.fall : undefined; }, get big() { return TRIP.view.xr ? o.big || 1 : 1; }, n: 0, all: n, a: 0, dt: 0,
    name: i => { const c = D.nodes[NOW[i]][0], w = PLAIN[c]; return first >= 0 ? (w && w[0].toUpperCase() !== c && i ? `${c}, ${w[0]}` : c) : WAY.length && i < WAY.length ? `${i + 1}  ${w[0]}` : w[0]; }, what: i => { const w = PLAIN[D.nodes[NOW[i]][0]]; const own = D.nodes[NOW[i]][8]; return first < 0 ? w[1] : i ? '' : own ? `${w ? w[0] + ', ' : ''}holds on to ${NETMAP.nf(own)} of ours` : w ? (w[0].toUpperCase() !== D.nodes[NOW[0]][0] ? w[0] + ', ' : '') + w[1] : ''; },
    col: i => tint(NOW[i]), lit: i => lit[i], at(i, to) { const k = i < NOW.length ? NOW[i] : i - NOW.length, e = m.elements, x = pos[3 * k] + D.nodes[k][6] * uPull.value, y = pos[3 * k + 1], z = pos[3 * k + 2]; to[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; to[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; to[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; to[3] = size(k) * uSize.value * m.size; } };
  // (closer than all of it fits the view: each ball glides along its own part, D.close)
  const NEAR = D.close, P0 = NEAR && pos.slice(), P1 = NEAR && Float32Array.from(NEAR.at.flat()); let slid = 0;
  function glide(lw) {
    if (!NEAR) return; const k = sm((NEAR.lw[0] - lw) / (NEAR.lw[0] - NEAR.lw[1])); if (k === slid || (k > 0 && k < 1 && Math.abs(k - slid) < .002)) return; slid = k;
    for (let i = 0; i < 3 * n; i++) pos[i] = P0[i] + (P1[i] - P0[i]) * k; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pe.at.iPos[4 * i + c] = pos[3 * i + c]; for (let i = 0; i < LINK.length; i++) string(i); pe.sent('iPos'); th.sent('iA', 'iB', 'iTa', 'iTb'); if (first >= 0) uMain.value.set(...V(first), 1);
  }
  // (how much larger than it is: as the eye at its seat sees it, near parts larger; three steps are enough)
  function fitted(m1, F) {
    const e = m1.elements, D1 = NETKIT.seat(); let k = 1;
    for (let go = 0; go < 4; go++) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const x = mid3[0] + (pos[3 * i] - mid3[0]) * k, y = mid3[1] + (pos[3 * i + 1] - mid3[1]) * k, z = mid3[2] + (pos[3 * i + 2] - mid3[2]) * k, f = D1 / Math.max(.4, D1 - (e[2] * x + e[6] * y + e[10] * z + e[14])), a = f * (e[0] * x + e[4] * y + e[8] * z + e[12]), b = f * (e[1] * x + e[5] * y + e[9] * z + e[13]); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } k = Math.max(o.fill[0], Math.min(o.fill[1], k * Math.min(2 * F[0] / (x1 - x0), 2 * F[1] / (y1 - y0)))); }
    return k;
  }
  // (o.hold: on a page, a narrow one above all, those with a name are kept in what is free of the picture: the whole net draws together a little, and moves over, no further than it must)
  const hold = { k: 1, x: 0, y: 0, on: false }, home = new THREE.Vector3();      // (home: where the net stands in its place, o.home, or its middle)
  function held(h) {
    inn.scale.setScalar(1); inn.position.copy(o.home ? home.copy(o.home()) : home.set(0, 0, 0)); const m1 = NETSAY.from(inn, mat);
    const B = NETSAY.room(), e = m1.elements, D1 = NETKIT.seat(), c = [0, 0, 0]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const i of NOW) { const p = V(i), f = D1 / Math.max(.4, D1 - (e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14])), a = f * (e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12]), b = f * (e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13]); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); for (let j = 0; j < 3; j++) c[j] += p[j] / NOW.length; }
    const [px, py] = o.hold, k = Math.max(.45, Math.min(1, (B[2] - B[0] - 2 * px) / Math.max(1e-3, x1 - x0), (B[3] - B[1] - 2 * py) / Math.max(1e-3, y1 - y0))), at = (lo, hi, q0, q1) => { const m0 = (q0 + q1) / 2, w = k * (q1 - q0) / 2; return Math.max(Math.min(m0, hi - w), Math.min((lo + hi) / 2, lo + w)) - m0; }, x = at(B[0] + px, B[2] - px, x0, x1), y = at(B[1] + py, B[3] - py, y0, y1), q = hold.on ? 1 - Math.exp(-h / .12) : 1, s2 = m1.size * m1.size; hold.on = true; hold.k += (k - hold.k) * q; hold.x += (x - hold.x) * q; hold.y += (y - hold.y) * q;
    inn.scale.setScalar(hold.k); inn.position.set(...[0, 1, 2].map(j => c[j] * (1 - hold.k) + (e[4 * j] * hold.x + e[4 * j + 1] * hold.y) / s2)).applyQuaternion(inn.quaternion).add(home); return hold.k;
  }
  function choose(sel) {
    if (sel === was) return; was = sel; const i = sel.startsWith(o.net + ':') ? find(sel.slice(o.net.length + 1)) : -1, w = U.uNet.value.w; first = i; uMain.value.w = 0; uWave.value.y = 0; kept = i >= 0 ? 1 : 0; mine = null; NOW = TOLD;
    if (i >= 0) { mine = new Set([i]); uMain.value.set(...V(i), 1); for (let k = G.off[i]; k < G.off[i + 1]; k++) mine.add(G.to[k]); const by = k => (told.has(k) ? 1000 : 0) + G.deg[k]; NOW = [i, ...[...mine].filter(k => k !== i).sort((a, b) => by(b) - by(a))].slice(0, MOST); NETKIT.choose(U, pe, th, k => mine.has(k), k => LINK[k][3] >= 0 && (LINK[k][0] === i || LINK[k][1] === i)); U.uNet.value.w = w; }
    plates.key = o.net + '|' + (i >= 0 ? sel : ''); plates.n = NOW.length; plates.all = NOW.length + n; lit.fill(1);
  }
  return Object.assign(set, {
    params: { ['net_' + o.net]: 0, net_node: 0, net_link: 0, net_sel: '', net_xr: 0 }, U, pos, n, pe, th, G, told: TOLD, trip: o.TRIP, world0: o.world, nameOf: i => o.net + ':' + D.nodes[i][0], plateOf: i => (NOW[i] === undefined ? '' : o.net + ':' + D.nodes[NOW[i]][0]),
    // (where they are now, for the finger)
    seen() { if (!half) return pos; const p = this.now || (this.now = new Float32Array(3 * n)); p.set(pos); for (let i = 0; i < n; i++) p[3 * i] += D.nodes[i][6] * uPull.value; return p; },
    update(S, t, dt) {
      const a = S['net_' + o.net] || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; hold.on = false; return; } FX.of(set).uMelt.value = sm(a / .12); choose(S.net_sel || ''); glide(L.lw); if (o.pull) uPull.value = o.pull(t, L.lw);      // (it comes and goes as solid things do: the balls grow from nothing, the threads run from ball to ball, and a name comes once its ball is there)
      const u = U.uNet.value, h = Math.min(.1, dt || .016), way = WAY.length > 0 && first < 0; const node = S.net_node * sm(a / .5), link = S.net_link * sm((a - .2) / .6), said = sm((a - .55) / .4); u.x = node; u.y = link; u.z = .10; if (dna) dna.uNet.value.set(1, Math.min(1, 1.3 * node), 1, 0); uRest.value = first < 0 ? o.rest || .30 : .10; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); if (glow) glow.show(a * Math.min(1, 2 * node) * .9, uPull.value);
      // (the message: some eight tenths of a second from one to the next, then a rest)
      if (WAY.length) { wave = link < .98 || !way ? -1 : (wave + h / .8) % (WAY.length + 2.5); uWave.value.set(wave, way ? 1 : 0); if (way) { const r = Math.round(wave), f = r >= 0 && r < WAY.length ? Math.exp(-9 * (wave - r) ** 2) : 0; if (f > .02) uMain.value.set(...V(WAY[r]), .7 * f); else uMain.value.w = 0; for (let i = 0; i < WAY.length; i++) lit[i] = .55 + .45 * Math.exp(-3 * (wave - i) ** 2); } }
      const W = Math.pow(10, L.lw) / (o.world.unit || 1e-9), F = o.fill && NETSAY.free(FREE), still = o.hold && !TRIP.view.xr, k = F ? fitted(NETSAY.from(L.g, mat), F) : still ? held(h) : 1; if (!still && (hold.on || inn.scale.x !== k)) { hold.on = false; inn.scale.setScalar(k); inn.position.set(mid3[0] * (1 - k), mid3[1] * (1 - k), mid3[2] * (1 - k)); }      // (W: a view unit, nm)
      U.uNetB.value.x = uSize.value = BALL * W / (k * one);      // (a node is as large to the eye at every width)
      m = NETSAY.from(inn, mat); plates.a = said * Math.min(1, link * 1.4); plates.dt = h; if (plates.a > .004) NETSAY.show(plates);
    },
  });
};
// The start of the gene as it is, for what sits on it: the double helix, straight across the view and lit, x along it, 0 where the reading starts: two strands (2 nm across, a turn 3.4: textbook) and the rungs between them. Broken where the ten
// thousand letters between the gene and FOXA2's own piece are left out. What is turned away lies under what is turned to you, for it all lies on one plane of depth
function netDna(set, o) {
  const X = [[-61, -51.2], [-47.8, 31]], TURN = 3.4, S = TURN / 9, L = [], at = (x, w) => { const a = 6.2832 * x / TURN + w; return [x, .92 * Math.cos(a), .92 * Math.sin(a)]; }, U = NETKIT.uni();
  for (const [a, b] of X) { for (const w of [0, 2.5]) for (let x = a; x < b - S / 2; x += S) { const p = at(x, w), q = at(x + S, w), z = (p[2] + q[2]) / 2; L.push({ z, pts: [p, q], w: [.36, .36], col: z < 0 ? '#a97b4c' : '#ffe0ae', light: z < 0 ? .10 : .60, when: 0, seed: 0 }); } for (let x = a + .2; x < b; x += TURN / 5) { const p = at(x, 0), q = at(x, 2.5); L.push({ z: 0, pts: [p, q], w: [.17, .17], col: '#d8c4ff', light: .35, when: 0, seed: 0 }); } }
  for (let k = 0; k < 3; k++) L.push({ z: 0, pts: [[-50.5 + k * .95, 0, 0], [-50.1 + k * .95, 0, 0]], w: [.30, .30], col: '#ffe0ae', light: .5, when: 0, seed: 0 });
  L.sort((a, b) => a.z - b.z); const e = NETKIT.silk(set, L.length, U, Object.assign({ sheen: .5, base: .45, lit: .8, order: 45.5 }, o)); let k = 0; for (const q of L) k = NETKIT.lay(e, k, q); e.uNet = U.uNet; e.name = 'net-dna'; return e;
}
// The bands behind a net: each a strip whose tint fades to nothing at its rims, all one drawing without a light of its own, over what stands there. show(share, pull)
function netBands(THREE, L) {
  const P = [], C = [], M = [], I = [], E = [0, .28, .72, 1], F = [0, 1, 1, 0], g = new THREE.BufferGeometry();
  for (const b of L) { const c = FX.lin(b.col), o = P.length / 3; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { P.push(b.x[0] + (b.x[1] - b.x[0]) * E[x], b.y[0] + (b.y[1] - b.y[0]) * E[y], b.z || 0); C.push(...c, b.a * F[x] * F[y]); M.push(b.m || 0); } for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const k = o + 4 * y + x; I.push(k, k + 1, k + 5, k, k + 5, k + 4); } }
  const p0 = Float32Array.from(P); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I);
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), e = new THREE.Mesh(g, m); e.name = 'net-bands'; e.renderOrder = 45; e.frustumCulled = false; let was = 0;
  e.show = (a, pull) => { e.visible = a > .01; m.opacity = a; if (Math.abs(pull - was) < .5) return; was = pull; const q = g.attributes.position; for (let i = 0; i < M.length; i++) if (M[i]) q.array[3 * i] = p0[3 * i] + pull; q.needsUpdate = true; };
  return e;
}
