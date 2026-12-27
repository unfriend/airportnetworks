// The six machines of the switch (NETDATA.small: who, where, joined to whom; models/net_small.mjs): a few proteins with their names, on the real thing, joined where they are known to meet.
// Hung in a wing over the giver's own model by a file of a few lines there (sets/net_heart.js, net_nose.js ..):
//   SETS.net_small.with = () => ({ TRIP, net: 'heart', world, pull, front });  SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); }
//     world: as every level's, unit 1e-9: the machine's frame (models/net_small.mjs).   pull(t, lw): how far the discs have come nearer to the middle line than they lie in the data, nm (heart, arm).
//     bend(x, y, z): where a place of the machine's frame lies on the real thing, where that is not straight (the gap between two nerve cells)
//     eye: the picture's right and up in the machine's frame, where one does not look at it straight on (or the machine's own: netdata.js): the names are fitted there
//     big: how much larger its names are drawn than at the focus, since it lies behind that (names keep their size to the eye)
//     front: nm by which the net is drawn before what covers it (a gate's rim, a rod's torn edge)
//   net_sel '<net>:<name>'     one of them, with those it is joined to
const NET_ROOMS = {
  heart: { disc: '#c9c2f2', rim: '#8fd0bf', spring: '#ffd08a', thin: '#a4c6f2', tip: '#cfe6ff', thick: '#f4997a', mid: '#ffe6bd' }, gate: { cargo: '#ffcf8c', out: '#8fd3c0', ring: '#c3bcf5', mesh: '#a9c4f5', in: '#eba3cc', home: '#f7ab86' },
  gene: { far: '#8fd0bf', near: '#ffd08a', bridge: '#c9c2f2', start: '#f4a58a', read: '#a4c6f2' }, ending: { nerve: '#ffd08a', felt: '#8fd0bf', skin: '#f4a58a', under: '#c9c2f2', deep: '#a4c6f2' }, synapse: { bubble: '#ffd08a', zone: '#f4b48c', from: '#ffe6bd', to: '#bfe0dc', mat: '#a9b8f5' },
}; NET_ROOMS.arm = NET_ROOMS.heart;
const netSmallSet = (K, o) => { const g = netSmallSet.bits(K, o); let r; do r = g.next(); while (!r.done); return r.value; };
// (the same in pieces, for a place that is on show while it is made)
netSmallSet.bits = function* (K, o) {
  const { THREE } = K, set = K.newSet(o.name || 'net_small'), L = (o.TRIP || TRIP).level(set, o.world), D = NETDATA.small[o.net], n = D.nodes.length, G = NETMAP.graph(n, D.links.map(l => l[0]), D.links.map(l => l[1])), U = NETKIT.uni(), rnd = NETKIT.dice(11), most = Math.max(...G.deg), pos = new Float32Array(3 * n), V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], half = o.net === 'heart' || o.net === 'arm', round = o.net === 'gate', E = o.eye || D.eye || [[1, 0, 0], [0, 1, 0]];
  let lo = [1e9, 1e9], hi = [-1e9, -1e9]; D.nodes.forEach((q, i) => { const at = o.bend ? o.bend(q[3], q[4], q[5]) : [q[3], q[4], q[5]]; for (let c = 0; c < 3; c++) pos[3 * i + c] = at[c]; for (let c = 0; c < 2; c++) { lo[c] = Math.min(lo[c], at[c]); hi[c] = Math.max(hi[c], at[c]); } }); const mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], far = Math.max(hi[0] - lo[0], hi[1] - lo[1]) / 2, one = far / 24;      // (one: a node of middling size, nm)
  FX.of(set).fog(4.5, .03); const uPull = { value: 0 }, uFront = { value: o.front || 0 }, tint = i => FX.lin(NET_ROOMS[o.net][D.nodes[i][7]]), when = p => .02 + .5 * Math.min(1, Math.hypot(p[0] - mid[0], p[1] - mid[1]) / far), size = i => one * (o.fat || 1) * (.62 + .85 * Math.sqrt(G.deg[i] / most)), uMain = { value: new THREE.Vector4(0, 0, 0, 0) }, more = { uPull, uFront, uMain }, HEAD = 'uniform float uPull, uFront; uniform vec4 uMain;', ride = o.ride && { head: o.ride.head || '', uniforms: o.ride.uniforms, depth: o.ride.depth || '' };
  const pe = NETKIT.pearls(set, n, U, { ride, uniforms: more, head: HEAD, clump: 1, key: 1, shine: .45, lit: .55, move: 'P.x += iAux.z * uPull; { float ch = iAux.y * uNet.w, main = uMain.w * uNet.w * step(distance(iPos.xyz, uMain.xyz), 1e-2); r *= 1.0 + 0.12 * ch + 0.36 * main; col = mix(col, vec3(1.0, 0.95, 0.82), 0.5 * main); lit = max(lit, 0.8 * main); }', last: 'D += F * (uFront * length(W[0].xyz));' }); for (let i = 0; i < n; i++) NETKIT.pearl(pe, i, V(i), size(i), tint(i), G.deg[i] ? .25 + .5 * G.deg[i] / most : .02, when(V(i)), 255 * D.nodes[i][6], 0);
  yield true;
  // a link: as many hairs as there are kinds of evidence for it, three at the most; each an arch towards you (at the gate away from its axis), coloured from the one place's colour into the other's
  let m = 0; for (const l of D.links) m += Math.min(3, l[2]); const link = new Uint16Array(m), th = NETKIT.silk(set, m, U, { sub: 14, mid: true, ride, base: .42, sheen: .8, lit: .75, uniforms: more, head: HEAD, move: 'A = iA.xyz; B = iB.xyz; A.x += iMid.x * uPull; B.x += iMid.y * uPull; col = mix(iOa.xyz, iOb.xyz, k); { float ch = uNet.w * iSee; wa *= 1.0 + 0.9 * ch; wb *= 1.0 + 0.9 * ch; light = min(1.0, light + 0.45 * ch); }', last: 'D = P + V * (uFront * sc); { float mid1 = sin(3.14159 * s); on *= 1.0 - 0.35 * mid1 * mid1; }' });
  yield true; { let k = 0; for (let l = 0; l < D.links.length; l++) { const [a, b, c] = D.links[l]; if (l % 25 === 24) yield true;
    const p = V(a), q = V(b), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], s = Math.hypot(...d) || 1, t = d.map(v => v / s), N = Math.min(3, c); let up = [0, 0, 1]; if (round) { const x = p[0] + q[0], z = p[2] + q[2] + 30, r = Math.hypot(x, z) || 1; up = [x / r, 0, z / r]; }
    const e = up[0] * t[0] + up[1] * t[1] + up[2] * t[2]; up = up.map((v, i) => v - t[i] * e); const ul = Math.hypot(...up) || 1; up = up.map(v => v / ul); const x = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]], turn = (rnd() - .5) * .9, ca = tint(a).map(v => v * .85), cb = tint(b).map(v => v * .85);
    for (let h = 0; h < N; h++) { const y = turn + (h - (N - 1) / 2) * .34, flat = 1.25 / (1 + .8 * s / far), z = (.85 + .25 * rnd()) * flat, T = f => [0, 1, 2].map(i => t[i] + f * (up[i] * z + x[i] * y)), j = 4 * k, E = th.at, w = one * (.045 + .035 * N) * (h ? .7 : 1); E.iA.set([...p, w], j); E.iB.set([...q, w], j); E.iTa.set([...T(1), 0], j); E.iTb.set([...T(-1), 0], j); E.iOa.set([...ca, 0], j); E.iOb.set([...cb, 0], j); E.iCol.set([255, 255, 255, NETKIT.b8(.10 + .16 * N)], j); E.iAux.set([0, 255, 255 * Math.min(.6, when([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])), 255 * rnd()], j); E.iSee[k] = 255; E.iMid.set([255 * D.nodes[a][6], 255 * D.nodes[b][6], 0, 0], j); link[k++] = l; }
  } }
  yield true;
  const say = NETKIT.names(set, n, U, { ride, uniforms: more, head: HEAD, high: .047, move: 'P.x += iAux.z * uPull;' }), flat = new Float32Array(2 * n), weight = i => .84 + .16 * Math.sqrt(G.deg[i] / most);
  // which names find room at a width: the best joined first, each beside its pearl and never on another name or pearl; the others wait until one comes nearer. vu: lengths of the machine in a view unit; free: a name may change its side
  const side = new Int8Array(n), want = new Float32Array(n), got = new Float32Array(n), order = [...pos.keys()].slice(0, n).sort((a, b) => G.deg[b] - G.deg[a]), wide = D.nodes.map(q => .20 + .45 * q[0].length); let fitted = 0, light = weight, first = -1, high = .046;      // (high: a name's line, view units; larger in a headset, which draws fewer dots to a degree)
  for (let i = 0; i < n; i++) for (let d = 0; d < 2; d++) flat[2 * i + d] = pos[3 * i] * E[d][0] + pos[3 * i + 1] * E[d][1] + pos[3 * i + 2] * E[d][2]; const axis = o.eye || D.eye ? D.nodes.reduce((s, _, i) => s + flat[2 * i] / n, 0) : mid[0];
  const put = new Float32Array(5 * n); let laid = 0, swing = 0;      // (the names laid so far: left, right, below, above, how far it goes with the disc; swing: how far the muscle pulls the discs at this width, nm: no two names or pearls may meet at rest nor at its shortest)
  function fits(i, s, h, force) {
    const R0 = size(i) * (i === first ? 1.7 : 1.2), w = wide[i] * h, beside = s === 1 || s === -1, l = flat[2 * i] + (s === 1 ? R0 + .2 * h : s === -1 ? -R0 - .2 * h - w : -.5 * w), r = l + w, lo = flat[2 * i + 1] + (beside ? 0 : Math.sign(s) * (R0 + .42 * h)) - .34 * h, hi = lo + .68 * h, j = 5 * laid, mine = D.nodes[i][6];
    if (!force) {
    for (let st = 0; st < (swing > 5 ? 2 : 1); st++) {
      for (let k = 0; k < j; k += 5) { const s1 = st * swing * (put[k + 4] - mine), x = s1 * E[0][0], y = s1 * E[1][0]; if (l < put[k + 1] + x && put[k] + x < r && lo < put[k + 3] + y && put[k + 2] + y < hi) return false; }
      for (let k = 0; k < n; k++) { if (k === i || light(k) < .2) continue; const s1 = st * swing * (D.nodes[k][6] - mine), R = size(k) * .8, u = flat[2 * k] + s1 * E[0][0], v = flat[2 * k + 1] + s1 * E[1][0]; if (u - R < r && l < u + R && v - R < hi && lo < v + R) return false; }
    }
    }
    put[j] = l; put[j + 1] = r; put[j + 2] = lo; put[j + 3] = hi; put[j + 4] = mine; laid++; return true;
  }
  function fit(vu, free) {
    fitted = vu; laid = 0; swing = 0; if (o.pull) { const lw = Math.log10(vu * (o.world.unit || 1e-9)); for (let t = 0; t < 12; t += .1) swing = Math.max(swing, o.pull(t, lw)); } const h = high * vu * (o.big || 1);
    for (let o1 = first >= 0 ? -1 : 0; o1 < n; o1++) {
      const i = o1 < 0 ? first : order[o1]; if (o1 >= 0 && i === first) continue; const l = light(i), pref = flat[2 * i] < axis - (half || o.eye ? 0 : .25 * far) ? -1 : 1; want[i] = 0; if (free) side[i] = pref; if (l < .2) continue;
      if (fits(i, side[i], h)) want[i] = l; else if (free) for (const s of [-pref, 2, -2]) if (fits(i, s, h)) { side[i] = s; want[i] = l; break; }
      if (!want[i] && o1 <= 0 && fits(i, side[i], h, true)) want[i] = l;      // (the chosen one, and the best joined of all, have their names in any case)
    }
  }
  const tell = f => { light = f; fit(fitted || 2.2 * far, true); say.say(D.nodes.map((q, i) => [q[0], V(i), size(i) * (i === first ? 1.7 : 1.2), side[i], got[i], 255 * q[6], 0])); }; tell(weight);
  yield true; L.g.add(th, pe, say); let was = '', kept = 0;
  function choose(sel) { if (sel === was) return; was = sel; const i = sel.startsWith(o.net + ':') ? D.nodes.findIndex(q => q[0] === sel.slice(o.net.length + 1)) : -1; first = i; if (i < 0) { if (kept) tell(weight); kept = 0; return; } kept = 1; uMain.value.set(...V(i), 1); const mine = new Set([i]); for (let k = G.off[i]; k < G.off[i + 1]; k++) mine.add(G.to[k]); const w = U.uNet.value.w; NETKIT.choose(U, pe, th, k => mine.has(k), k => D.links[link[k]][0] === i || D.links[link[k]][1] === i); U.uNet.value.w = w; tell(k => (k === i ? 1 : mine.has(k) ? .9 : 0)); }
  return Object.assign(set, {
    params: { ['net_' + o.net]: 0, net_node: 0, net_link: 0, net_sel: '', net_xr: 0 }, U, pos, n, pe, th, say, G, trip: o.TRIP, world0: o.world, nameOf: i => o.net + ':' + D.nodes[i][0],
    // (where they are now, for the finger)
    seen() { if (!half) return pos; const p = this.now || (this.now = new Float32Array(3 * n)); p.set(pos); for (let i = 0; i < n; i++) p[3 * i] += D.nodes[i][6] * uPull.value; return p; },
    update(S, t, dt) {
      const a = S['net_' + o.net] || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = a; choose(S.net_sel || ''); if (o.pull) uPull.value = o.pull(t, L.lw);
      const u = U.uNet.value, h = Math.min(.1, dt || .016); u.x = S.net_node; u.y = S.net_link; u.z = .14; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); const W = Math.pow(10, L.lw + .30) / (o.world.unit || 1e-9), big = Math.pow(W / (4.4 * far), .58); U.uNetB.value.x = big;
      const vu = Math.pow(10, L.lw) / (o.world.unit || 1e-9); const hi1 = NETKIT.degrees(S.net_xr ? 1.0 : .56); if (hi1 !== high) { high = say.uName.x = hi1; fitted = 1e-9; } if (Math.abs(Math.log(vu / fitted)) > .12) fit(vu, false);
      { let m = 0; for (let i = 0; i < n; i++) { const d = want[i] - got[i]; if (d) { got[i] = Math.abs(d) < .02 ? want[i] : got[i] + d * Math.min(1, 7 * h); say.at.iAux[4 * i + 1] = NETKIT.b8(got[i]); m = 1; } } if (m) say.sent('iAux'); }
    },
  });
};
