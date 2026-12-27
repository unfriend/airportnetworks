// The body's network: eleven organs, a node on each (one on each lung, kidney, adrenal gland, seat), and 25 links before both figures; the organ one is close to keeps its own alone, and one pointed at lights its own.
// The data: netdata.js (Geist and others, Med 2025); the ways: models/net_ways.mjs, round the middle and with few crossings. A link is a ribbon of strings that part a little and meet again in the node at each end, as many as it is strong
// (one, and eight times its strength): blue and whole where two organs take up more together, red and broken into dashes where the one takes up less. Drawn by us, not measured: the way a link takes. Params: net_body, net_organ (their shares), net_node, net_link, net_sel
SETS.net_body = function (K) {
  const { THREE } = K, set = K.newSet('net_body'), L = TRIP.level(set, SETS.net_body.world), D = NETDATA.body, U = NETKIT.uni(), N = 8, fig = {}, uOn = { value: new Float32Array(D.links.length) }, uLit = { value: new Float32Array(D.organs.length) };
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), mm = p => p.map(v => v / 1000);
  const BLUE = '#2a5eff', RED = '#ff2212', order = D.links.map((l, i) => i).sort((a, b) => Math.abs(D.links[b][2]) - Math.abs(D.links[a][2])), rank = []; order.forEach((l, i) => { rank[l] = i / (order.length - 1); });
  const uLook = { value: new THREE.Vector2(0, 0) }, NEAR = 'uniform vec2 uLook; ', many = r => 1 + Math.round(8 * Math.abs(r));   // (uLook: x how far the bodies are of glass, y how far they stand open)
  const WIDE = { thyroid: .03, lungs: .075, heart: .065, liver: .085, spleen: .045, pancreas: .035, kidneys: .045, adrenal: .02, intestine: .10, marrow: .045, muscle: .07 };
  for (const w of ['w', 'm']) {
    const F = D[w], g = fig[w] = new THREE.Group(), all = D.links.reduce((s, l) => s + many(l[2]), 0), spots = []; D.organs.forEach((o, k) => F.at[o].forEach((p, c) => spots.push({ k, c, p: add(mm(p), F.out[o][c], .004), pull: 0 })));
    const spot = (k, c) => spots.find(q => q.k === k && q.c === c), th = NETKIT.silk(set, all * N, U, { mid: true, sub: 5, dash: 4, sheen: .30, base: .5, lit: 1.0, uniforms: { uOn, uLook }, head: NEAR + 'uniform float uOn[' + D.links.length + '];',
      // (what runs behind the glass is seen through it, a little fainter: it takes its depth from a hand's breadth nearer)
      move: 'more = uOn[int(iMid.x * 255.0 + 0.5)]; { float fz = mix(A.z, B.z, k); more *= mix(0.40, 1.0, smoothstep(-0.10, 0.06, fz)); col *= mix(0.62, 1.12, smoothstep(-0.05, 0.13, fz)); }', last: 'D = P + V * ((0.16 * uLook.x + 0.05 * uLook.y) * sc);' });
    let i = 0; F.links.forEach((l, k) => {
      const [ka, kb, r] = D.links[k], A = spot(ka, l.c[0]), B = spot(kb, l.c[1]), P = l.p.map(mm); A.pull += Math.abs(r); B.pull += Math.abs(r); P[0] = A.p; P[8] = B.p; const Q = NETKIT.through(P, N), long = Q.reduce((s, p, j) => (j ? s + len(sub(p, Q[j - 1])) : 0), 0), n = many(r);
      for (let h = 0; h < n; h++) {
        // (its strings lie side by side across the way as one sees it from the front, the outer ones a little behind the inner)
        const at = h - (n - 1) / 2, off = Q.map((_, j) => { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(N, j + 1)], x = b[0] - a[0], y = b[1] - a[1], e = Math.hypot(x, y) || 1, s = Math.pow(Math.sin(Math.PI * j / N), .7) * .0031 * at; return [-y / e * s, x / e * s, -Math.abs(s) * .45]; });
        i = NETKIT.lay(th, i, { pts: Q, off, w: [.00055, .00055, .00095], col: FX.lin(r > 0 ? BLUE : RED), light: .75, when: .60 * rank[k] + .015 * h, seed: r < 0 ? .5 + Math.max(2, Math.round(long / .021)) / 64 : .2, mid: [k, 0, 0, 0] });
      }
    });
    // the organs themselves light up a little, from inside
    const gl = FX.glow(set, spots.length, { fall: 2.2, light: 1, order: 44, uniforms: { uLit, uNet: U.uNet }, head: 'uniform float uLit[' + D.organs.length + ']; uniform vec4 uNet;', move: 'light *= uLit[int(iPos.w)] * smoothstep(0.0, 1.0, uNet.x); r = fract(iPos.w) * 0.2;' });
    spots.forEach((q, j) => { gl.at.iPos.set([...add(q.p, F.out[D.organs[q.k]][q.c], -.024), q.k + WIDE[D.organs[q.k]] / .2], 4 * j); gl.at.iCol.set([255, 178, 132, 15], 4 * j); }); gl.material.depthTest = false;
    // the nodes, as large as the strength that meets in them
    const top = Math.max(...spots.map(q => q.pull)), pe = NETKIT.pearls(set, spots.length, U, { key: .95, shine: .5, lit: .8, uniforms: { uLit, uLook }, head: NEAR + 'uniform float uLit[' + D.organs.length + '];', move: 'more = min(1.0, uLit[int(iAux.z * 255.0 + 0.5)]) * (1.0 - 0.2 * uLook.y); r *= uNetB.y;', last: 'D += F * ((0.165 * uLook.x + 0.055 * uLook.y) * length(W[0].xyz) + 0.6 * r);' });
    spots.forEach((q, j) => NETKIT.pearl(pe, j, q.p, q.pull ? .0044 + .0080 * Math.sqrt(q.pull / top) : .0036, FX.lin('#ffe3c2'), .6, .02 + .25 * (1 - q.pull / top), q.k, 0));
    const say = NETKIT.names(set, D.organs.length, U, { high: .052 }); g.add(gl, th, pe, say); L.g.add(g); set[w] = { th, gl, pe, say };
    // (close to one figure the other is out of sight: its drawings are left out. The names stand up to a hand's breadth beside it)
    { const P = spots.map(q => q.p), c = [0, 1, 2].map(k => (Math.min(...P.map(p => p[k])) + Math.max(...P.map(p => p[k]))) / 2), R = Math.max(...P.map(p => len(sub(p, c)))) + .20, S1 = new THREE.Sphere(new THREE.Vector3(...c), R); g.traverse(e => { if (e.isMesh) { e.geometry.boundingSphere = S1; e.frustumCulled = true; } }); }
  }
  const id = o => D.organs.indexOf(o), touch = (o, l) => D.links[l][0] === o || D.links[l][1] === o;
  // the names of an organ and of those it is linked to, beside them: read on either figure from the side where there is room
  // (on one figure only: the one whose body it is, or the one pointed at last; no name lies on another: they give way up and down, by their height at the width one stands at)
  let told = null, toldAt = 0, side = ''; const high = () => (TRIP.view.xr ? .072 : .052), tell = (i, W) => {
    const V = TRIP.view, at = V.organ ? V.who || 'w' : side || V.who || 'w', key = i < 0 ? -1 : i + at; if (told === key && (i < 0 || Math.abs(Math.log(W / toldAt)) < .22)) return; told = key; toldAt = W; const gap = high() * W / 2 * 1.02;
    for (const w of ['w', 'm']) {
      const R = i < 0 || w !== at ? [] : D.organs.map((o, k) => { const p = mm(D[w].at[o][0]); return [D.names[k], p, WIDE[o] * .55, p[0] < 0 ? -1 : 1, k === i ? 1 : .86]; }).filter((_, k) => k === i || D.links.some(l => (l[0] === i && l[1] === k) || (l[1] === i && l[0] === k)));
      for (const s of [-1, 1]) { const C = R.filter(r => r[3] === s).sort((a, b) => a[1][1] - b[1][1]); for (let n = 0; n < 40; n++) for (let j = 1; j < C.length; j++) { const d = gap - (C[j][1][1] - C[j - 1][1][1]); if (d > 0) { C[j][1][1] += d / 2; C[j - 1][1][1] -= d / 2; } } }
      set[w].say.say(R);
    }
  };
  return Object.assign(set, {
    params: { net_body: 0, net_organ: 0, net_node: 0, net_link: 0, net_sel: '' }, U, uOn,
    // the organ a ray meets, on either figure: the one whose middle it passes nearest to, for its size
    hit(ray) {
      let best = null, least = 1.15; for (const w of ['w', 'm']) { const g = fig[w]; if (!g.visible) continue; g.updateWorldMatrix(true, false); const sc = g.matrixWorld.getMaxScaleOnAxis(); D.organs.forEach(o => { for (const p of D[w].at[o]) { const v = new THREE.Vector3(...mm(p)).applyMatrix4(g.matrixWorld), d = Math.sqrt(ray.distanceSqToPoint(v)) / (sc * WIDE[o]); if (d < least) { least = d; best = { sel: 'body:' + o, at: v }; side = w; } } }); }
      return best;
    },
    update(S, t, dt) {
      const a = S.net_body || 0, o = S.net_organ || 0; if (!L.put(S) || a + o <= 0) { L.g.visible = false; return; }
      const V = TRIP.view, near = id(V.organ), sel = /^body:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30); uLit.value.fill(0); tell(sel, W); const soft = Math.min(1, (dt || .016) * 9); for (const w of ['w', 'm']) { set[w].say.uName.z = U.uNet.value.x * a; set[w].say.uName.x = high(); }
      for (let l = 0; l < D.links.length; l++) { const x = uOn.value[l] += ((a + o * +touch(near, l)) * (sel < 0 || touch(sel, l) ? 1 : .10) - uOn.value[l]) * soft; for (let c = 0; c < 2; c++) { const k = D.links[l][c]; uLit.value[k] = Math.max(uLit.value[k], x); } }
      uLook.value.set(S.hall_glass || 0, Math.max(S.w_open || 0, S.m_open || 0) * (1 - (S.hall_glass || 0))); u.x = S.net_node; u.y = S.net_link; b.x = Math.max(.5, Math.min(2.6, Math.pow(W / .9, .62))); b.y = Math.max(.5, Math.min(1.5, Math.pow(W / .9, .4))); b.z = V.xr ? 1.35 : 1; b.w = 1.15 + .45 * Math.min(1, W / 1.6);
      for (const w of ['w', 'm']) { const g = fig[w], r = ROOT[w]; g.visible = r.on > .01; if (g.visible) figureAt(w, g); }
    },
  });
};
SETS.net_body.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -2.4, -2.6] };
