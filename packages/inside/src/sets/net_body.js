// The body's network: eleven organs, 25 cords of silk before both figures; the organ one is close to keeps its own cords alone. The data: netdata.js (Geist and others, Med 2025); the ways of the cords: models/net_body.py.
// Drawn by us, not measured: the arcs, that a cord is spun of strands (the stronger the link the more), where on an organ it takes hold. Params: net_body, net_organ (their shares), net_node, net_link, net_sel
SETS.net_body = function (K) {
  const { THREE } = K, set = K.newSet('net_body'), L = TRIP.level(set, SETS.net_body.world), D = NETDATA.body, U = NETKIT.uni(), N = 8, fig = {}, uOn = { value: new Float32Array(D.links.length) };
  const RNG = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296, add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return a.map(v => v / l); };
  const BLUE = ['#5c92f2', '#3f74dc', '#86b2ff'], RED = ['#e8543c', '#c93a28', '#ff8468'], most = Math.max(...D.links.map(l => Math.abs(l[2])));
  const order = D.links.map((l, i) => i).sort((a, b) => Math.abs(D.links[b][2]) - Math.abs(D.links[a][2])), rank = []; order.forEach((l, i) => { rank[l] = i / (order.length - 1); });
  for (const w of ['w', 'm']) {
    const F = D[w], g = fig[w] = new THREE.Group(), strands = F.links.reduce((s, l) => s + l.a.length, 0), th = NETKIT.silk(set, strands * N, U, { mid: true, sub: 4, dash: 8, sheen: 1, uniforms: { uOn }, head: 'uniform float uOn[' + D.links.length + '];', move: 'more = uOn[int(iMid.x * 255.0 + 0.5)];' }), pe = NETKIT.pearls(set, 2 * strands, U, { uniforms: { uOn }, head: 'uniform float uOn[' + D.links.length + '];', move: 'more = uOn[int(iAux.z * 255.0 + 0.5)];' });
    let i = 0, q = 0;
    F.links.forEach((l, k) => {
      const [, , r] = D.links[k], rnd = RNG(k * 131 + 7), P = NETKIT.through(l.p.map(p => p.map(v => v / 1000)), N), s = Math.abs(r) / most, hue = r > 0 ? BLUE : RED, when = .62 * rank[k];
      let long = 0; for (let j = 1; j <= N; j++) long += Math.hypot(...sub(P[j], P[j - 1]));
      // a frame that goes along the way without turning, and the strands about it
      const T = P.map((p, j) => unit(sub(P[Math.min(N, j + 1)], P[Math.max(0, j - 1)]))), X = [unit(cross(T[0], [0, 0, 1]))]; for (let j = 1; j <= N; j++) { const a = X[j - 1], d = a[0] * T[j][0] + a[1] * T[j][1] + a[2] * T[j][2]; X.push(unit(add(a, T[j], -d))); }
      const n = l.a.length, ww = .0011, wide = .00042 + ww * .62 * Math.sqrt(n), arch = .05 + .16 * long, seed = r < 0 ? .5 + .5 * Math.min(1, long / .011 / 64) : .2;
      for (let j = 0; j < n; j++) {
        const a = l.a[j].map(v => v / 1000), b = l.b[j].map(v => v / 1000), th0 = 2 * Math.PI * (j / n + .1 * rnd()), out = j ? .55 + .45 * rnd() : .1, turns = (.5 + .12 * rnd()) * long / .16, off = [], lift = [], pts = [];
        for (let m = 0; m <= N; m++) {
          const u = m / N, ea = Math.pow(Math.max(0, 1 - u / .22), 2), eb = Math.pow(Math.max(0, 1 - (1 - u) / .22), 2), full = (1 - ea) * (1 - eb), t = th0 + turns * 2 * Math.PI * u, Y = cross(T[m], X[m]), R = wide * out * full * (.75 + .5 * Math.sin(Math.PI * u));
          off.push(add(add([0, 0, 0], X[m], R * Math.cos(t)), Y, R * Math.sin(t))); pts.push(add(add(P[m], sub(a, P[0]), ea), sub(b, P[N]), eb)); lift.push(arch * Math.pow(Math.sin(Math.PI * u), 1.3));
        }
        const c = hue[Math.floor(rnd() * 3)];
        i = NETKIT.lay(th, i, { pts, off, lift, w: [ww * .4, ww * .4, ww], col: c, light: .55 + .3 * s, when: when + .05 * rnd(), seed, mid: [k, 0, 0, 0] });
        NETKIT.pearl(pe, q++, a, .0017, c, .5, .55 * rnd(), k); NETKIT.pearl(pe, q++, b, .0017, c, .5, .55 * rnd(), k);
      }
    });
    g.add(th, pe); L.g.add(g); set[w] = { th, pe };
  }
  const id = o => D.organs.indexOf(o), touch = (o, l) => D.links[l][0] === o || D.links[l][1] === o; let was = '';
  return Object.assign(set, {
    params: { net_body: 0, net_organ: 0, net_node: 0, net_link: 0, net_sel: '' }, U, uOn,
    update(S) {
      const a = S.net_body || 0, o = S.net_organ || 0; if (!L.put(S) || a + o <= 0) { L.g.visible = false; return; }
      const V = TRIP.view, near = id(V.organ), sel = /^body:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30);
      for (let l = 0; l < D.links.length; l++) uOn.value[l] = (a + o * +touch(near, l)) * (sel < 0 || touch(sel, l) ? 1 : .2);
      u.x = S.net_node; u.y = S.net_link; b.x = Math.max(.8, Math.min(2.2, W / 1.1)); b.y = Math.min(1, W / 1.1);
      for (const w of ['w', 'm']) { const g = fig[w], r = ROOT[w]; g.visible = r.on > .01; if (g.visible) figureAt(w, g); }
    },
  });
};
SETS.net_body.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -2.4, -2.6] };
