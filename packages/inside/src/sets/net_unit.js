// The motor unit (the muscle's network at some millimetres): one nerve cell and the muscle fibres it holds, on the cut through the biceps (mu_cut.js). Its long branch comes from the nerve twig that lies cut across beside
// them, divides over the cut, and each twig ends on the end of one fibre: some in the bundle that stands out, the others in the bundles round it. They lie scattered among thousands that listen to other nerve cells, and draw
// together all at once. How many is measured (209 in the biceps, on average: Gath and Stalberg 1981); which ones and the ways are ours (models/net_unit.py, which writes them with the wound shut; here it is opened, as
// mu_cut's muWound does it: millimetres, the branch's own frame). What really happens in the depth between the bundles is lifted out before them, so that one sees it.
SETS.net_unit = function (K) {
  const { THREE } = K, set = K.newSet('net_unit'), L = TRIP.level(set, SETS.net_unit.world), D = NETDATA.unit, W = FLESH.file('mu_cut').meta.wound, U = NETKIT.uni(), rnd = NETKIT.dice(41), n = D.at.length, pos = new Float32Array(3 * n);
  const open = ([a, b, c]) => { const x = a / 1000, y = b / 1000, z = c / 1000, g = Math.pow(Math.max(0, 1 - x * x / (W[4] * W[4])), .8), s = Math.max(0, Math.min(1.2, (z + W[3]) / W[3])), w = Math.exp(-Math.abs(y) / W[2]); return [x + .05 * x * g * s * w, y - W[0] * g * Math.pow(s, 1.15) * w, z + W[1] * g * Math.pow(s, 1.5) * w]; };
  const P = D.at.map(open), mid = open(D.mid), root = open(D.root), add = (a, b, k) => a.map((v, i) => v + b[i] * k), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t); P.forEach((p, i) => pos.set(p, 3 * i)); root[2] -= 1.4;
  // which twigs run together: one branch goes up to the bundle that stands out, thirteen to the others, each to those that lie about its own middle
  const own = P.slice(0, D.here), out = P.slice(D.here), mean = L => L[0].map((_, c) => L.reduce((s, p) => s + p[c], 0) / L.length), top = mean(own), low = mean(out)[1], hubs = [], mine = P.map(() => 0);
  { let far = out[0]; for (let h = 0; h < 13; h++) { hubs.push([...far]); let d = -1; for (const p of out) { const q = Math.min(...hubs.map(o => Math.hypot(o[0] - p[0], o[2] - p[2]))); if (q > d) { d = q; far = p; } } } }
  for (let go = 0; go < 12; go++) { out.forEach((p, i) => { let d = 1e9; hubs.forEach((h, j) => { const q = Math.hypot(h[0] - p[0], h[2] - p[2]); if (q < d) { d = q; mine[D.here + i] = j + 1; } }); }); hubs.forEach((h, j) => { const M = out.filter((_, i) => mine[D.here + i] === j + 1); if (M.length) h.splice(0, 3, ...mean(M)); }); }
  // the fork lies behind and to the right of that bundle; from there the branches run low over the cut, round it and never through it, and rise a little before they part
  const RF = 1.7, AF = -.45, polar = (r, a, y) => [mid[0] + r * Math.cos(a), y, mid[2] + r * Math.sin(a)], fork = polar(RF, AF, low + .62), trunk = [root, add(root, [0, .5, .1], 1), [mix(root, fork, .5)[0], low + .95, mix(root, fork, .5)[2] - .25], fork];
  const branch = hubs.map(h => { const r = Math.hypot(h[0] - mid[0], h[2] - mid[2]), a = Math.atan2(h[2] - mid[2], h[0] - mid[0]); let d = a - AF; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); const R = t => Math.max(1.28, RF + (r - RF) * t), bow = .16 * Math.min(2.6, Math.abs(d) * 1.4 + Math.abs(r - RF)); return [.3, .6].map(t => polar(R(t), AF + d * t, low + (h[1] - low) * t + .55 + bow * Math.sin(Math.PI * t))).concat([[h[0], h[1] + .42, h[2]]]); });
  branch.unshift([polar(1.42, AF - .25, low + (top[1] - low) * .55), polar(1.0, AF - .3, top[1] + .62), [top[0] + .12, top[1] + .78, top[2] - .05]]);
  // the pull runs through it as it runs through the cut
  const uFall = { value: new THREE.Vector3(...MU.fall) }, uAxis = { value: new THREE.Vector3(...MU.axis) }, uPull = { value: new THREE.Vector3(1, 1, 0) }, more = { uFall, uAxis, uPull };
  const HEAD = 'uniform vec3 uFall, uAxis, uPull; vec3 nuPull(vec3 p) { vec3 d = p - uFall; float a = dot(d, uAxis); return uFall + (d - uAxis * a) * uPull.y + uAxis * (a * uPull.x); }';
  // each hair is one twig all the way from the nerve: together a cord, then branch by branch, at last each by itself down on to its own fibre
  const N = 10, th = NETKIT.silk(set, n * N, U, { sub: 4, sheen: .45, base: .42, lit: .6, uniforms: more, head: HEAD, move: 'A = nuPull(A); B = nuPull(B); light = min(1.0, light + 0.55 * uPull.z);', last: 'D = P + V * (0.10 * sc);' }); let at = 0;
  P.forEach((p, i) => {
    const B = branch[mine[i]], hub = B[2], a = 6.28 * rnd(), lane = .050 * Math.sqrt(rnd()), pts = [...trunk, ...B, add(mix(hub, p, .62), [0, .16, 0], 1), p], Q = NETKIT.through(pts, N);
    at = NETKIT.lay(th, at, { pts: Q, off: Q.map((_, j) => { const r = lane * (1 - .45 * j / N) * Math.min(1, 3 * (1 - j / N)); return [r * Math.cos(a + .5 * j), r * Math.sin(a + .5 * j), r * Math.sin(a + .5 * j + 1)]; }), w: [.013, .009], col: FX.lin(['#ffc67c', '#f7b066', '#ffd9a0'][i % 3]), light: .22 + .30 * rnd(), when: .02 + .30 * (mine[i] / 14) + .2 * rnd(), seed: rnd() });
  });
  const pe = NETKIT.pearls(set, n, U, { uniforms: more, head: HEAD, key: 1, shine: .5, lit: .8, move: 'P = nuPull(P); lit = min(1.0, lit + 0.6 * uPull.z); r *= uNetB.y * (1.0 + 0.22 * uPull.z);', last: 'D += F * (0.10 * length(W[0].xyz));' }); for (let i = 0; i < n; i++) NETKIT.pearl(pe, i, pos.subarray(3 * i, 3 * i + 3), .036, FX.lin('#ffcf8c'), .35, .16 + .30 * (mine[i] / 14) + .2 * rnd());
  // what is what: the bundle that stands out, one of its fibres, and where the branch comes from
  const near = out.reduce((b, p) => (p[2] > b[2] ? p : b), out[0]), edge = own.reduce((b, p) => (p[0] < b[0] ? p : b), own[0]), say = NETKIT.names(set, 3, U, { cols: 2, uniforms: more, head: HEAD, move: 'P = nuPull(P);' }); say.say([['one bundle', [edge[0] - .25, edge[1], edge[2]], .05, -1, .9], ['one fibre of this cell', near, .06, 1, .95], ['the cell\'s long branch', trunk[1], .10, 1, .9]]);
  L.g.add(th, pe, say); FX.of(set).fog(4.5, .03);
  return Object.assign(set, {
    params: { net_unit: 0, net_node: 0, net_link: 0, net_sel: '', net_xr: 0 }, U, pos, n, pe, th, facts: { fibres: n, here: D.here }, nameOf: i => 'unit:' + i,
    update(S, t) { const a = S.net_unit || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = a; const u = U.uNet.value, b = MU.beat(t, L.lw), w = Math.pow(10, L.lw + 3.3) / 8; u.x = S.net_node; u.y = S.net_link; uPull.value.set(b[0], b[1], MU.act(t)); U.uNetB.value.x = Math.max(.30, Math.min(1.8, Math.pow(w, .85))); U.uNetB.value.y = Math.max(.50, Math.min(1.9, Math.pow(w, .55))); say.uName.x = NETKIT.degrees(S.net_xr ? 1.1 : .62); say.uName.z = a * S.net_link; say.visible = w > .25 && w < 3; },
  });
};
SETS.net_unit.world = { unit: 1e-3, at: [0, 0, 0], q: [0, 0, 0, 1], lw: [-1.9, -2.0, -4.1, -4.25] };
SETS.net_unit.prep = ms => SETS.mu_cut.prep(ms);
