// The six machines of the switch (NETDATA.small: who, where, joined to whom; models/net_small.mjs): a few proteins with their names, on the real thing, joined where they are known to meet.
// Hung in a wing over the giver's own model by a file of a few lines there (sets/net_heart.js, net_nose.js ..):
//   SETS.net_small = K => netSmallSet(K, { TRIP, net: 'heart', world, pull, front })
//     world: as every level's, unit 1e-9: the machine's frame (models/net_small.mjs).   pull(t, lw): how far the discs have come nearer to the middle line than they lie in the data, nm (heart, arm).
//     front: nm by which the net is drawn before what covers it (a gate's rim, a rod's torn edge)
//   net_sel '<net>:<name>'     one of them, with those it is joined to
const NET_ROOMS = {
  heart: { disc: '#c9c2f2', rim: '#8fd0bf', spring: '#ffd08a', thin: '#a4c6f2', thick: '#f4997a', mid: '#ffe6bd' }, gate: { cargo: '#ffcf8c', out: '#8fd3c0', ring: '#c3bcf5', mesh: '#a9c4f5', in: '#eba3cc', home: '#f7ab86' },
  gene: { far: '#8fd0bf', near: '#ffd08a', bridge: '#c9c2f2', start: '#f4a58a', read: '#a4c6f2' }, ending: { nerve: '#ffd08a', felt: '#8fd0bf', skin: '#f4a58a', under: '#c9c2f2', deep: '#a4c6f2' }, synapse: { bubble: '#ffd08a', zone: '#f4b48c', from: '#ffe6bd', to: '#bfe0dc', mat: '#a9b8f5' },
}; NET_ROOMS.arm = NET_ROOMS.heart;
const netSmallSet = (K, o) => {
  const { THREE } = K, set = K.newSet(o.name || 'net_small'), L = (o.TRIP || TRIP).level(set, o.world), D = NETDATA.small[o.net], n = D.nodes.length, G = NETMAP.graph(n, D.links.map(l => l[0]), D.links.map(l => l[1])), U = NETKIT.uni(), rnd = NETKIT.dice(11), most = Math.max(...G.deg), pos = new Float32Array(3 * n), V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], half = o.net === 'heart' || o.net === 'arm', round = o.net === 'gate';
  let lo = [1e9, 1e9], hi = [-1e9, -1e9]; D.nodes.forEach((q, i) => { for (let c = 0; c < 3; c++) pos[3 * i + c] = q[3 + c]; for (let c = 0; c < 2; c++) { lo[c] = Math.min(lo[c], q[3 + c]); hi[c] = Math.max(hi[c], q[3 + c]); } }); const mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], far = Math.max(hi[0] - lo[0], hi[1] - lo[1]) / 2, one = far / 24;      // (one: a node of middling size, nm)
  FX.of(set).fog(4.5, .03); const uPull = { value: 0 }, uFront = { value: o.front || 0 }, tint = i => FX.lin(NET_ROOMS[o.net][D.nodes[i][7]]), when = p => .02 + .5 * Math.min(1, Math.hypot(p[0] - mid[0], p[1] - mid[1]) / far), size = i => one * (.62 + .85 * Math.sqrt(G.deg[i] / most)), more = { uPull, uFront }, HEAD = 'uniform float uPull, uFront;', ride = o.ride && { head: o.ride.head || '', uniforms: o.ride.uniforms, depth: o.ride.depth || '' };
  const pe = NETKIT.pearls(set, n, U, { ride, uniforms: more, head: HEAD, key: 1, shine: .7, lit: .8, move: 'P.x += iAux.z * uPull; r *= 1.0 + 0.3 * iAux.y * uNet.w;', last: 'D += F * (uFront * length(W[0].xyz));' }); for (let i = 0; i < n; i++) NETKIT.pearl(pe, i, V(i), size(i), tint(i), G.deg[i] ? .25 + .5 * G.deg[i] / most : .02, when(V(i)), 255 * D.nodes[i][6], 0);
  // a link: as many hairs as there are kinds of evidence for it, three at the most; each an arch towards you (at the gate away from its axis), coloured from the one place's colour into the other's
  let m = 0; for (const l of D.links) m += Math.min(3, l[2]); const link = new Uint16Array(m), th = NETKIT.silk(set, m, U, { sub: 8, mid: true, ride, base: .42, sheen: .8, lit: .75, uniforms: more, head: HEAD, move: 'A = iA.xyz; B = iB.xyz; A.x += iMid.x * uPull; B.x += iMid.y * uPull; col = mix(iOa.xyz, iOb.xyz, k);', last: 'D = P + V * (uFront * sc); { float mid1 = sin(3.14159 * s); on *= 1.0 - 0.35 * mid1 * mid1; }' });
  { let k = 0; D.links.forEach(([a, b, c], l) => {
    const p = V(a), q = V(b), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], s = Math.hypot(...d) || 1, t = d.map(v => v / s), N = Math.min(3, c); let up = [0, 0, 1]; if (round) { const x = p[0] + q[0], z = p[2] + q[2] + 30, r = Math.hypot(x, z) || 1; up = [x / r, 0, z / r]; }
    const e = up[0] * t[0] + up[1] * t[1] + up[2] * t[2]; up = up.map((v, i) => v - t[i] * e); const ul = Math.hypot(...up) || 1; up = up.map(v => v / ul); const x = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]], turn = (rnd() - .5) * .9, ca = tint(a).map(v => v * .85), cb = tint(b).map(v => v * .85);
    for (let h = 0; h < N; h++) { const y = turn + (h - (N - 1) / 2) * .34, z = .85 + .25 * rnd(), T = f => [0, 1, 2].map(i => t[i] + f * (up[i] * z + x[i] * y)), j = 4 * k, E = th.at, w = one * (.045 + .035 * N) * (h ? .7 : 1); E.iA.set([...p, w], j); E.iB.set([...q, w], j); E.iTa.set([...T(1), 0], j); E.iTb.set([...T(-1), 0], j); E.iOa.set([...ca, 0], j); E.iOb.set([...cb, 0], j); E.iCol.set([255, 255, 255, NETKIT.b8(.10 + .16 * N)], j); E.iAux.set([0, 255, 255 * Math.min(.6, when([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])), 255 * rnd()], j); E.iSee[k] = 255; E.iMid.set([255 * D.nodes[a][6], 255 * D.nodes[b][6], 0, 0], j); link[k++] = l; }
  }); }
  const say = NETKIT.names(set, n, U, { ride, uniforms: more, head: HEAD, high: .046, move: 'P.x += iAux.z * uPull;' }), tell = f => say.say(D.nodes.map((q, i) => [q[0], V(i), size(i) * 1.1, q[3] < mid[0] && half ? -1 : 1, f(i), 255 * q[6], 0])), weight = i => .62 + .38 * Math.sqrt(G.deg[i] / most); tell(weight);
  L.g.add(th, pe, say); let was = '', kept = 0;
  function choose(sel) { if (sel === was) return; was = sel; const i = sel.startsWith(o.net + ':') ? D.nodes.findIndex(q => q[0] === sel.slice(o.net.length + 1)) : -1; if (i < 0) { if (kept) tell(weight); kept = 0; return; } kept = 1; const mine = new Set([i]); for (let k = G.off[i]; k < G.off[i + 1]; k++) mine.add(G.to[k]); const w = U.uNet.value.w; NETKIT.choose(U, pe, th, k => mine.has(k), k => D.links[link[k]][0] === i || D.links[link[k]][1] === i); U.uNet.value.w = w; tell(k => (k === i ? 1 : mine.has(k) ? .85 : .10)); }
  return Object.assign(set, {
    params: { ['net_' + o.net]: 0, net_node: 0, net_link: 0, net_sel: '' }, U, pos, n, pe, th, say, G, trip: o.TRIP, world0: o.world, nameOf: i => o.net + ':' + D.nodes[i][0],
    // (where they are now, for the finger)
    seen() { if (!half) return pos; const p = this.now || (this.now = new Float32Array(3 * n)); p.set(pos); for (let i = 0; i < n; i++) p[3 * i] += D.nodes[i][6] * uPull.value; return p; },
    update(S, t, dt) {
      const a = S['net_' + o.net] || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = Math.min(FX.of(set).uMelt.value, a); choose(S.net_sel || ''); if (o.pull) uPull.value = o.pull(t, L.lw);
      const u = U.uNet.value, h = Math.min(.1, dt || .016); u.x = S.net_node; u.y = S.net_link; u.z = .14; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); const W = Math.pow(10, L.lw + .30) / (o.world.unit || 1e-9), big = Math.pow(W / (4.4 * far), .4); U.uNetB.value.x = big;
    },
  });
};
