// The six machines of the switch (NETDATA.small: who, where, joined to whom; models/net_small.mjs): a few proteins with their names, on the real thing, joined where they are known to meet.
// Hung in a wing over the giver's own model by a file of a few lines there (sets/net_heart.js, net_nose.js ..):
//   SETS.net_small.with = () => ({ TRIP, net: 'heart', world, pull, front });  SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); }
//     world: as every level's, unit 1e-9: the machine's frame (models/net_small.mjs).   pull(t, lw): how far the discs have come nearer to the middle line than they lie in the data, nm (heart, arm).
//     bend(x, y, z): where a place of the machine's frame lies on the real thing, where that is not straight (the gap between two nerve cells)
//     eye: the picture's right and up in the machine's frame, where one does not look at it straight on (or the machine's own: netdata.js): the names are fitted there
//     big: how much larger its names are drawn than at the focus, since it lies behind that (names keep their size to the eye)
//     front: nm by which the net is drawn before what covers it (a gate's rim, a rod's torn edge)
//     grow: a width, nm: seen from farther the net stands before its place larger than it is, as if one were that near
//     bands: [{ x: [a, b], y: [c, d], z, col, a: how thick, say, m: 1 it goes with the disc }]  a soft tinted band behind the net where the place itself has a line or a gap, with its name over it, or on the side `side` of `at` (all in the picture's frame, nm)
//   One line for a link and one size for a ball: neither says how much. Who has a name at rest, in plain words, is NETMAP.PLAIN's; the others say theirs (their codes) when pointed at or chosen, with those they are joined to.
//   A net with a path (NETMAP.PATH: who hands the message to whom) shows it bright, with a light that runs along it, and the rest faint.
//   net_sel '<net>:<name>'     one of them, with those it is joined to
const netSmallSet = (K, o) => { const g = netSmallSet.bits(K, o); let r; do r = g.next(); while (!r.done); return r.value; };
// (the same in pieces, for a place that is on show while it is made)
netSmallSet.bits = function* (K, o) {
  const { THREE } = K, set = K.newSet(o.name || 'net_small'), L = (o.TRIP || TRIP).level(set, o.world), D = NETDATA.small[o.net], n = D.nodes.length, G = NETMAP.graph(n, D.links.map(l => l[0]), D.links.map(l => l[1])), U = NETKIT.uni(), rnd = NETKIT.dice(11), most = Math.max(...G.deg), pos = new Float32Array(3 * n), V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], half = o.net === 'heart' || o.net === 'arm', round = o.net === 'gate', E = o.eye || D.eye || [[1, 0, 0], [0, 1, 0]];
  let lo = [1e9, 1e9], hi = [-1e9, -1e9]; D.nodes.forEach((q, i) => { const at = o.bend ? o.bend(q[3], q[4], q[5]) : [q[3], q[4], q[5]]; for (let c = 0; c < 3; c++) pos[3 * i + c] = at[c]; for (let c = 0; c < 2; c++) { lo[c] = Math.min(lo[c], at[c]); hi[c] = Math.max(hi[c], at[c]); } }); const mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], far = Math.max(hi[0] - lo[0], hi[1] - lo[1]) / 2, one = far / 24;      // (one: a node of middling size, nm)
  FX.of(set).fog(4.5, .03); const uPull = { value: 0 }, uFront = { value: o.front || 0 }, uWave = { value: new THREE.Vector2(-9, 0) }, tint = i => FX.lin(NETMAP.ROOMS[o.net][D.nodes[i][7]]), PLAIN = NETMAP.PLAIN[o.net] || {}, PATH = NETMAP.PATH[o.net], WAY = PATH ? PATH.who.map(c => D.nodes.findIndex(q => q[0] === c)) : [], BY = new Set([...WAY, ...(PATH ? PATH.also.map(c => D.nodes.findIndex(q => q[0] === c)) : [])]), stepOf = (a, b) => { for (let k = 1; k < WAY.length; k++) if ((WAY[k - 1] === a && WAY[k] === b) || (WAY[k - 1] === b && WAY[k] === a)) return k; return 0; }, BAND = o.bands || [], when = p => .02 + .5 * Math.min(1, Math.hypot(p[0] - mid[0], p[1] - mid[1]) / far), size = () => one * (o.fat || 1), uMain = { value: new THREE.Vector4(0, 0, 0, 0) }, more = { uPull, uFront, uMain, uWave }, HEAD = 'uniform float uPull, uFront; uniform vec4 uMain; uniform vec2 uWave;', ride = o.ride && { head: o.ride.head || '', uniforms: o.ride.uniforms, depth: o.ride.depth || '' };
  const pe = NETKIT.pearls(set, n, U, { ride, uniforms: more, head: HEAD, clump: 1, key: 1, shine: .45, lit: .55, move: 'P.x += iAux.z * uPull; { float ch = iAux.y * uNet.w, main = uMain.w * uNet.w * step(distance(iPos.xyz, uMain.xyz), 1e-2); r *= 1.0 + 0.12 * ch + 0.36 * main; col = mix(col, vec3(1.0, 0.95, 0.82), 0.5 * main); lit = max(lit, 0.8 * main); }', last: 'D += F * (uFront * length(W[0].xyz));' }); for (let i = 0; i < n; i++) NETKIT.pearl(pe, i, V(i), size(i), tint(i), G.deg[i] ? .45 : .10, when(V(i)), 255 * D.nodes[i][6], 0);
  yield true;
  // a link: one thread, an arch towards you (at the gate away from its axis), coloured from the one place's colour into the other's. One of the path is thicker, laid the way the message goes (iMid's third: which step of it), and in dashes where it goes on over others that are not here
  const LINK = D.links.map((l, i) => { const st = stepOf(l[0], l[1]); return st && WAY[st - 1] !== l[0] ? [l[1], l[0], st, i] : [l[0], l[1], st, i]; }); for (let k = 1; k < WAY.length; k++) if (!LINK.some(l => l[2] === k)) LINK.push([WAY[k - 1], WAY[k], k, -1]);
  const th = NETKIT.silk(set, LINK.length, U, { sub: 14, mid: true, dash: 9, ride, base: .46, sheen: .7, lit: .8, uniforms: more, head: HEAD, move: 'A = iA.xyz; B = iB.xyz; A.x += iMid.x * uPull; B.x += iMid.y * uPull; col = mix(iOa.xyz, iOb.xyz, k); { float ch = uNet.w * iSee * (1.0 - uWave.y); wa *= 1.0 + 0.5 * ch; wb *= 1.0 + 0.5 * ch; light = min(1.0, light + 0.45 * ch); float st = iMid.z * 16.0, wq = st - 1.0 + k - uWave.x, wv = st > 0.5 ? uWave.y * exp(-9.0 * wq * wq) : 0.0; light += 1.4 * wv; col = mix(col, vec3(1.0), 0.75 * wv); wa *= 1.0 + 0.5 * wv; wb *= 1.0 + 0.5 * wv; }', last: 'D = P + V * (uFront * sc);' });
  yield true; LINK.forEach(([a, b, st, by], k) => {
    const p = V(a), q = V(b), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], s = Math.hypot(...d) || 1, t = d.map(v => v / s); let up = [0, 0, 1]; if (round) { const x = p[0] + q[0], z = p[2] + q[2] + 30, r = Math.hypot(x, z) || 1; up = [x / r, 0, z / r]; }
    const e = up[0] * t[0] + up[1] * t[1] + up[2] * t[2]; up = up.map((v, i) => v - t[i] * e); const ul = Math.hypot(...up) || 1; up = up.map(v => v / ul); const x = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]], y = (rnd() - .5) * (st ? .3 : .7), z = 1.05 / (1 + .8 * s / far), T = f => [0, 1, 2].map(i => t[i] + f * (up[i] * z + x[i] * y)), ca = tint(a).map(v => v * .85), cb = tint(b).map(v => v * .85);
    const j = 4 * k, E = th.at, w = one * (st ? .36 : .21); E.iA.set([...p, w], j); E.iB.set([...q, w], j); E.iTa.set([...T(1), 0], j); E.iTb.set([...T(-1), 0], j); E.iOa.set([...ca, 0], j); E.iOb.set([...cb, 0], j); E.iCol.set([255, 255, 255, NETKIT.b8(st ? .75 : .42)], j); E.iAux.set([0, 255, 255 * Math.min(.6, when([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])), by < 0 ? 255 : 0], j); E.iSee[k] = 255; E.iMid.set([255 * D.nodes[a][6], 255 * D.nodes[b][6], Math.round(255 * st / 16), 0], j);
  });
  // ---- the bands: the disc, the middle line, the gap: a soft tint over the place itself, under the net
  const glow = BAND.length ? netBands(THREE, BAND) : null;
  yield true;
  const say = NETKIT.names(set, n + BAND.length, U, { cols: 2, ride, uniforms: more, head: HEAD, high: .047, move: 'P.x += iAux.z * uPull;' }), flat = new Float32Array(2 * n), named = i => (PLAIN[D.nodes[i][0]] ? 1 : 0), text = i => { const c = D.nodes[i][0], w = PLAIN[c]; return !w ? c : first < 0 ? w : i === first && !w.startsWith(c) ? `${c}, ${w}` : i === first ? w : c; };
  // which names find room at a width: the best joined first, each beside its pearl and never on another name or pearl; the others wait until one comes nearer. vu: lengths of the machine in a view unit; free: a name may change its side
  const side = new Int8Array(n), want = new Float32Array(n), got = new Float32Array(n), order = [...pos.keys()].slice(0, n).sort((a, b) => WAY.includes(b) - WAY.includes(a) || G.deg[b] - G.deg[a]), wide = new Float32Array(n), shown = new Uint8Array(n).fill(1); let fitted = 0, light = named, first = -1, high = .046;      // (high: a name's line, view units; larger in a headset, which draws fewer dots to a degree)
  for (let i = 0; i < n; i++) for (let d = 0; d < 2; d++) flat[2 * i + d] = pos[3 * i] * E[d][0] + pos[3 * i + 1] * E[d][1] + pos[3 * i + 2] * E[d][2]; const axis = o.eye || D.eye ? D.nodes.reduce((s, _, i) => s + flat[2 * i] / n, 0) : mid[0];
  const put = new Float32Array(5 * n); let laid = 0, swing = 0;      // (the names laid so far: left, right, below, above, how far it goes with the disc; swing: how far the muscle pulls the discs at this width, nm: no two names or pearls may meet at rest nor at its shortest)
  // (nor under a board of ours, nor cut by the picture's edge: sets/tags.js. Looked at twice a second; what changed there lays the names anew)
  const open = (i, s) => !TAGS.free || !looked || TAGS.free(inn, pos[3 * i] + D.nodes[i][6] * uPull.value, pos[3 * i + 1], pos[3 * i + 2], size(i) * 1.2, s, text(i).length, high); let looked = 0, seenAs = '';
  function look() { TAGS.look(true); looked = 1; let s = ''; for (let i = 0; i < n; i++) if (light(i) >= .2) s += open(i, 1) ? (open(i, -1) ? 3 : 1) : open(i, -1) ? 2 : 0; if (s === seenAs) return; seenAs = s; tell(light); }
  function fits(i, s, h, force) {
    const R0 = size(i) * (i === first ? 1.5 : 1.2), w = wide[i] * h, beside = s === 1 || s === -1, l = flat[2 * i] + (s === 1 ? R0 + .2 * h : s === -1 ? -R0 - .2 * h - w : -.5 * w), r = l + w, lo = flat[2 * i + 1] + (beside ? 0 : Math.sign(s) * (R0 + .42 * h)) - .34 * h, hi = lo + .68 * h, j = 5 * laid, mine = D.nodes[i][6];
    if (!force) {
    if (!open(i, s)) return false;
    for (let st = 0; st < (swing > 5 ? 2 : 1); st++) {
      for (let k = 0; k < j; k += 5) { const s1 = st * swing * (put[k + 4] - mine), x = s1 * E[0][0], y = s1 * E[1][0]; if (l < put[k + 1] + x && put[k] + x < r && lo < put[k + 3] + y && put[k + 2] + y < hi) return false; }
      for (let k = 0; k < n; k++) { if (k === i || !shown[k]) continue; const s1 = st * swing * (D.nodes[k][6] - mine), R = size(k) * .8, u = flat[2 * k] + s1 * E[0][0], v = flat[2 * k + 1] + s1 * E[1][0]; if (u - R < r && l < u + R && v - R < hi && lo < v + R) return false; }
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
  const tell = f => { light = f; for (let i = 0; i < n; i++) wide[i] = .20 + .45 * text(i).length; fit(fitted || 2.2 * far, true); say.say(D.nodes.map((q, i) => [text(i), V(i), size(i) * (i === first ? 1.5 : 1.2), side[i], got[i], 255 * q[6], 0]).concat(BAND.map(b => [b.say, b.at || [(b.x[0] + b.x[1]) / 2, b.y[1], b.z || 0], one * .6, b.side || 2, .85, b.m ? 255 : 0, 0]))); }; tell(named);
  yield true; const inn = new THREE.Group(); if (glow) inn.add(glow); inn.add(th, pe, say); L.g.add(inn); let was = null, kept = 0, wave = 0, due = .3;
  function choose(sel) {
    if (sel === was) return; was = sel; const i = sel.startsWith(o.net + ':') ? D.nodes.findIndex(q => q[0] === sel.slice(o.net.length + 1)) : -1, w = U.uNet.value.w; first = i; uMain.value.w = 0; uWave.value.y = 0; kept = i >= 0 || PATH ? 1 : 0; if (!kept) { shown.fill(1); tell(named); return; }
    const mine = i < 0 ? BY : new Set([i]); if (i >= 0) { uMain.value.set(...V(i), 1); for (let k = G.off[i]; k < G.off[i + 1]; k++) mine.add(G.to[k]); }
    for (let k = 0; k < n; k++) shown[k] = mine.has(k) ? 1 : 0; NETKIT.choose(U, pe, th, k => mine.has(k), k => (i >= 0 ? LINK[k][3] >= 0 && (LINK[k][0] === i || LINK[k][1] === i) : LINK[k][2] > 0 || (mine.has(LINK[k][0]) && mine.has(LINK[k][1])))); U.uNet.value.w = w; tell(i < 0 ? named : k => (mine.has(k) ? 1 : 0));
  }
  return Object.assign(set, {
    params: { ['net_' + o.net]: 0, net_node: 0, net_link: 0, net_sel: '', net_xr: 0 }, U, pos, n, pe, th, say, G, trip: o.TRIP, world0: o.world, bands: BAND.length, nameOf: i => o.net + ':' + D.nodes[i][0],
    // (where they are now, for the finger)
    seen() { if (!half) return pos; const p = this.now || (this.now = new Float32Array(3 * n)); p.set(pos); for (let i = 0; i < n; i++) p[3 * i] += D.nodes[i][6] * uPull.value; return p; },
    update(S, t, dt) {
      const a = S['net_' + o.net] || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = a; choose(S.net_sel || ''); if (o.pull) uPull.value = o.pull(t, L.lw);
      const u = U.uNet.value, h = Math.min(.1, dt || .016); u.x = S.net_node; u.y = S.net_link; u.z = first < 0 ? .42 : .14; if (glow) glow.show(a * Math.min(1, 2 * S.net_node) * .9, uPull.value);
      if (PATH) { wave = S.net_link < 1 || first >= 0 ? -1 : (wave + h / .8) % (WAY.length + 2.5); uWave.value.set(wave, first < 0 ? 1 : 0); if (first < 0) { const r = Math.round(wave), f = r >= 0 && r < WAY.length ? Math.exp(-9 * (wave - r) ** 2) : 0; if (f > .02) uMain.value.set(...V(WAY[r]), .6 * f); else uMain.value.w = 0; } } u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); const W0 = Math.pow(10, L.lw + .30) / (o.world.unit || 1e-9), more1 = o.grow ? Math.max(1, W0 / o.grow) : 1, W = W0 / more1, big = Math.pow(W / (4.4 * far), .58); if (inn.scale.x !== more1) inn.scale.setScalar(more1); U.uNetB.value.x = big;
      const vu = W / 2; const hi1 = NETKIT.degrees(S.net_xr ? 1.2 : .62); if (hi1 !== high) { high = say.uName.x = hi1; fitted = 1e-9; } if (Math.abs(Math.log(vu / fitted)) > .12) fit(vu, false); if (TAGS.look && (due -= h) < 0) { due = .5; look(); }
      { let m = 0; for (let i = 0; i < n; i++) { const d = want[i] - got[i]; if (d) { got[i] = Math.abs(d) < .02 ? want[i] : got[i] + d * Math.min(1, 7 * h); say.at.iAux[4 * i + 1] = NETKIT.b8(got[i]); m = 1; } } if (m) say.sent('iAux'); }
    },
  });
};
// The bands behind a net: each a strip whose tint fades to nothing at its rims, all one drawing without a light of its own, over what stands there. show(share, pull)
function netBands(THREE, L) {
  const P = [], C = [], M = [], I = [], E = [0, .28, .72, 1], F = [0, 1, 1, 0], g = new THREE.BufferGeometry();
  for (const b of L) { const c = FX.lin(b.col), o = P.length / 3; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { P.push(b.x[0] + (b.x[1] - b.x[0]) * E[x], b.y[0] + (b.y[1] - b.y[0]) * E[y], b.z || 0); C.push(...c, b.a * F[x] * F[y]); M.push(b.m || 0); } for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const k = o + 4 * y + x; I.push(k, k + 1, k + 5, k, k + 5, k + 4); } }
  const p0 = Float32Array.from(P); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I);
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), e = new THREE.Mesh(g, m); e.name = 'net-bands'; e.renderOrder = 45; e.frustumCulled = false; let was = 0;
  e.show = (a, pull) => { e.visible = a > .01; m.opacity = a; if (Math.abs(pull - was) < .5) return; was = pull; const q = g.attributes.position; for (let i = 0; i < M.length; i++) if (M[i]) q.array[3 * i] = p0[3 * i] + pull; q.needsUpdate = true; };
  return e;
}
