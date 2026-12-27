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
    const say = NETKIT.names(set, D.organs.length, U, { cols: 2 }), lead = NETKIT.silk(set, D.organs.length, U, { order: 48, sheen: 0, base: 1, lit: .1, last: 'D = P + V * (0.24 * sc);' }); lead.visible = false; g.add(gl, th, pe, lead, say); L.g.add(g); set[w] = { th, gl, pe, say, lead };
    // (close to one figure the other is out of sight: its drawings are left out. The names stand up to 40 cm beside it)
    { const P = spots.map(q => q.p), c = [0, 1, 2].map(k => (Math.min(...P.map(p => p[k])) + Math.max(...P.map(p => p[k]))) / 2), R = Math.max(...P.map(p => len(sub(p, c)))) + .42, S1 = new THREE.Sphere(new THREE.Vector3(...c), R); g.traverse(e => { if (e.isMesh) { e.geometry.boundingSphere = S1; e.frustumCulled = true; } }); }
  }
  const id = o => D.organs.indexOf(o), touch = (o, l) => D.links[l][0] === o || D.links[l][1] === o;
  // the names, a fine line from each to its node: every organ's while none is chosen, else its own and those it is linked to. On one figure only: the one whose body it is, or the one pointed at last. From the hall they
  // stand in two columns left and right of the body; nearer than that each beside its node, where no name lies on another
  let told = null, toldAt = 0, side = ''; const high = () => NETKIT.degrees(TRIP.view.xr ? 1.2 : .62), WHITE = FX.lin('#fff1dc'), tell = (i, near, W) => {
    const V = TRIP.view, at = V.organ ? V.who || 'w' : side || V.who || 'w', wide = W > .75, key = i + ' ' + near + at + wide; if (told === key && Math.abs(Math.log(W / toldAt)) < .12) return; told = key; toldAt = W; const gap = high() * (V.xr ? .68 : .86) * W / 2, one = i >= 0 ? i : near;
    for (const w of ['w', 'm']) {
      const f = set[w], all = w !== at ? [] : D.organs.map((o, k) => ({ k, P: D[w].at[o].map(mm), r: WIDE[o] })).filter(({ k }) => one < 0 || k === one || D.links.some(l => (l[0] === one && l[1] === k) || (l[1] === one && l[0] === k))), C = [[], []];
      // (on a page the panel stands left of them: all the names in the gap between the two, as the hall's own)
      const gapSide = wide && !V.xr ? +(w === 'w') : -1; if (gapSide >= 0) C[gapSide].push(...all); else if (wide) {
        // (each on its own side; an organ of which there are two fills the shorter column, and one near the middle moves over where the other is two names longer)
        for (const q of all.filter(q => q.P.length < 2)) C[+(q.P[0][0] >= 0)].push(q); for (const q of all.filter(q => q.P.length > 1)) C[+(C[1].length < C[0].length)].push(q);
        for (let n = 0; n < 9; n++) { const a = C[0].length > C[1].length + 1 ? 0 : C[1].length > C[0].length + 1 ? 1 : -1; if (a < 0) break; const q = C[a].reduce((x, y) => (Math.abs(y.P[0][0]) < Math.abs(x.P[0][0]) ? y : x)); C[a].splice(C[a].indexOf(q), 1); C[1 - a].push(q); }
      } else for (const q of all) C[+(q.P[0][0] >= 0)].push(q);
      const R = []; let n = 0;
      C.forEach((c, j) => {
        const s1 = j ? 1 : -1, y = []; for (const q of c) q.p = q.P.length > 1 && (q.P[1][0] >= 0) === !!j ? q.P[1] : q.P[0]; c.sort((a, b) => a.p[1] - b.p[1]); c.forEach(q => y.push(q.p[1]));
        for (let t = 0; t < 60; t++) for (let k = 1; k < c.length; k++) { const d = gap - (y[k] - y[k - 1]); if (d > 0) { y[k] += d / 2; y[k - 1] -= d / 2; } }
        c.forEach((q, k) => { const to = wide ? [s1 * (w === 'w' ? .275 : .315), y[k], .06] : [q.p[0] + s1 * q.r * .6, y[k], q.p[2] + .01], strong = one < 0 || q.k === one; R.push([D.names[q.k], to, 0, s1, strong ? 1 : .86]); if (len(sub(to, q.p)) > gap * .5) n = NETKIT.lay(f.lead, n, { pts: [q.p, to], w: .0011, col: WHITE, light: .7, when: .1, seed: .2 }); });
      });
      f.lead.geometry.instanceCount = n; f.lead.visible = n > 0; f.lead.sent(); f.say.say(R);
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
      const V = TRIP.view, near = id(V.organ), sel = /^body:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30); uLit.value.fill(0); tell(sel, o > .5 ? near : -1, W); const soft = Math.min(1, (dt || .016) * 9); for (const w of ['w', 'm']) { set[w].say.uName.z = Math.min(1, a + o); set[w].say.uName.x = high(); }
      for (let l = 0; l < D.links.length; l++) { const x = uOn.value[l] += ((a + o * +touch(near, l)) * (sel < 0 || touch(sel, l) ? 1 : .10) - uOn.value[l]) * soft; for (let c = 0; c < 2; c++) { const k = D.links[l][c]; uLit.value[k] = Math.max(uLit.value[k], x); } }
      uLook.value.set(S.hall_glass || 0, Math.max(S.w_open || 0, S.m_open || 0) * (1 - (S.hall_glass || 0))); u.x = S.net_node; u.y = S.net_link; b.x = Math.max(.5, Math.min(2.6, Math.pow(W / .9, .62))); b.y = Math.max(.5, Math.min(1.5, Math.pow(W / .9, .4))); b.z = V.xr ? 1.35 : 1; b.w = 1.15 + .45 * Math.min(1, W / 1.6);
      for (const w of ['w', 'm']) { const g = fig[w], r = ROOT[w]; g.visible = r.on > .01; if (g.visible) figureAt(w, g); }
    },
  });
};
SETS.net_body.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -2.4, -2.6] };
