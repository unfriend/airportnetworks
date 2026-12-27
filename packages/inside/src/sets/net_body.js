// The body's network: eleven organs, a node on each (one on each lung, kidney, adrenal gland, seat), and 25 links before both figures; the organ one is close to keeps its own alone, and one pointed at lights its own.
// The data: netdata.js (Geist and others, Med 2025); the ways: models/net_ways.mjs, round the middle and with few crossings. A link is a ribbon of strings that part a little and meet again in the node at each end, as many as it is strong
// (one, and eight times its strength): blue and whole where two organs take up more together, red and broken into dashes where the one takes up less. Drawn by us, not measured: the way a link takes. Params: net_body, net_organ (their shares), net_node, net_link, net_sel
SETS.net_body = function (K) {
  const { THREE } = K, set = K.newSet('net_body'), L = TRIP.level(set, SETS.net_body.world), D = NETDATA.body, U = NETKIT.uni(), N = 8, fig = {}, uOn = { value: new Float32Array(D.links.length) }, uLit = { value: new Float32Array(D.organs.length) };
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), mm = p => p.map(v => v / 1000);
  const BLUE = '#2a5eff', RED = '#ff2212', order = D.links.map((l, i) => i).sort((a, b) => Math.abs(D.links[b][2]) - Math.abs(D.links[a][2])), rank = []; order.forEach((l, i) => { rank[l] = i / (order.length - 1); });
  const uLook = { value: new THREE.Vector2(0, 0) }, LK = SETS.net_body.look, many = r => 1 + Math.round(8 * Math.abs(r));   // (uLook: x how far the bodies are of glass, y how far they stand open)
  const WIDE = { thyroid: .03, lungs: .075, heart: .065, liver: .085, spleen: .045, pancreas: .035, kidneys: .045, adrenal: .02, intestine: .10, marrow: .045, muscle: .07 };
  for (const w of ['w', 'm']) {
    const F = D[w], g = fig[w] = new THREE.Group(), all = D.links.reduce((s, l) => s + many(l[2]), 0), spots = []; D.organs.forEach((o, k) => F.at[o].forEach((p, c) => spots.push({ k, c, p: add(mm(p), F.out[o][c], .004), pull: 0 })));
    const spot = (k, c) => spots.find(q => q.k === k && q.c === c), th = NETKIT.silk(set, all * N, U, { ...LK.silk, uniforms: { uOn, uLook } });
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
    const top = Math.max(...spots.map(q => q.pull)), pe = NETKIT.pearls(set, spots.length, U, { ...LK.pearls, uniforms: { uLit, uLook } });
    spots.forEach((q, j) => NETKIT.pearl(pe, j, q.p, q.pull ? .0044 + .0080 * Math.sqrt(q.pull / top) : .0036, FX.lin('#ffe3c2'), .6, .02 + .25 * (1 - q.pull / top), q.k, 0));
    g.add(gl, th, pe); L.g.add(g); set[w] = { th, gl, pe };
    // (close to one figure the other is out of sight: its drawings are left out)
    { const P = spots.map(q => q.p), c = [0, 1, 2].map(k => (Math.min(...P.map(p => p[k])) + Math.max(...P.map(p => p[k]))) / 2), R = Math.max(...P.map(p => len(sub(p, c)))) + .06, S1 = new THREE.Sphere(new THREE.Vector3(...c), R); g.traverse(e => { if (e.isMesh) { e.geometry.boundingSphere = S1; e.frustumCulled = true; } }); }
  }
  const id = o => D.organs.indexOf(o), touch = (o, l) => D.links[l][0] === o || D.links[l][1] === o;
  // the names, a fine line from each to its node: every organ's while none is chosen, else its own and those it is linked to. On one figure only: the one whose body it is, or the one pointed at last. From the hall they
  // stand in two columns left and right of the body; nearer than that each beside its node. In the picture's own units, all on one plane before the body, each at its node's height as one sees it from the seat, as far
  // as the others in its column leave it room: so no name lies on another, however one stands to them
  const say = NETKIT.names(set, D.organs.length, U, { cols: 2, lines: D.organs.length }), WHITE = FX.lin('#fff1dc'), off = new Float64Array(D.organs.length), _m = new THREE.Matrix4(), _r = new THREE.Ray(), _v = new THREE.Vector3(), C = [[], []], ys = []; set.group.add(say); let key = '', now = [], side = '', was = '', zAt = 0;
  const seenAt = (r, p, o) => { const a = r.turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); o[0] = r.x + p[0] * c + p[2] * s; o[1] = r.y + p[1]; o[2] = r.z - p[0] * s + p[2] * c; return NAMES.seen(o, o); };
  function tell(i, near, W, dt) {
    const V = TRIP.view, w = V.organ ? V.who || 'w' : side || V.who || 'w', r = ROOT[w], u = Math.pow(10, TRIP.own.lw), zs = NETKIT.seat(), wide = W > (key.endsWith('wide') ? .7 : .78), one = i >= 0 ? i : near, is = w + one + ' ' + Math.round((r.turn || 0) / 15) + (wide ? 'wide' : ''), ax = seenAt(r, [0, 1, 0], _x); if (r.on <= .01) { say.visible = false; return; } const x0 = ax[0], z0 = ax[2];
    const anew = !key || side !== was; was = side; if (is !== key) {
      // (which names, and on which side: told anew only then. Each on its own side; an organ of which there are two fills the shorter column, and one near the middle moves over where the other is two names longer)
      const first = !key; key = is; const all = D.organs.map((o, k) => ({ k, P: D[w].at[o].map(mm), c: [0, 0, 0], x: 0, y: 0, s: 1 })).filter(({ k }) => one < 0 || k === one || D.links.some(l => (l[0] === one && l[1] === k) || (l[1] === one && l[0] === k))), T1 = [[], []], half = p => +(seenAt(r, p, _x)[0] >= x0), mid = q => Math.abs(seenAt(r, q.P[0], _x)[0] - x0);
      // (the panel stands left of them: hers, and on a page his too, all in the gap between the two, as the hall's own)
      if (wide && (w === 'w' || !V.xr)) T1[+(w === 'w')].push(...all); else {
        for (const q of all) if (q.P.length < 2) T1[half(q.P[0])].push(q); for (const q of all) if (q.P.length > 1) T1[+(T1[1].length < T1[0].length)].push(q);
        for (let n = 0; n < 9; n++) { const a = T1[0].length > T1[1].length + 1 ? 0 : T1[1].length > T1[0].length + 1 ? 1 : -1; if (a < 0) break; const q = T1[a].reduce((x, y) => (mid(y) < mid(x) ? y : x)); T1[a].splice(T1[a].indexOf(q), 1); T1[1 - a].push(q); }
      }
      now = []; T1.forEach((c, j) => { C[j] = c; for (const q of c) { q.s = j ? 1 : -1; if (q.P.length > 1) q.P.sort((a, b) => (half(b) === j) - (half(a) === j)); now.push(q); } c.sort((a, b) => a.P[0][1] - b.P[0][1]); });
      say.say(now.map(q => [D.names[q.k], q.c, 0, q.s, one < 0 || q.k === one ? 1 : .86])); say.none(now.length); if (first) off.fill(NaN);
    }
    let zn = z0; for (const q of now) { seenAt(r, q.P[0], q.c); zn = Math.max(zn, q.c[2]); } zn = zAt = Math.min(zs - 1.2, zn + .05); const gap = NETKIT.room(say.uName.x, zs - zn, 1.12), soft = Math.min(1, dt * 7);
    for (const c of C) {
      c.forEach((q, j) => { const f = (zs - zn) / Math.max(.3, zs - q.c[2]); q.x = q.c[0] * f; ys[j] = q.y = q.c[1] * f; }); ys.length = c.length; NETKIT.apart(ys, gap);
      c.forEach((q, j) => { const d = ys[j] - q.y; off[q.k] = off[q.k] === off[q.k] ? off[q.k] + (d - off[q.k]) * soft : d; const x1 = wide ? x0 * (zs - zn) / (zs - z0) + q.s * (w === 'w' ? .275 : .315) / u : q.x + q.s * (.5 * WIDE[D.organs[q.k]] / u + .02); q.x = x1; q.y += off[q.k]; });
    }
    roomFor(zn, zs, wide, dt, anew, one);
    now.forEach((q, i) => { const j = 4 * (say.base + i), A = say.at.iPos; A[j] = q.x; A[j + 1] = q.y; A[j + 2] = zn; _x[0] = q.x; _x[1] = q.y; _x[2] = zn; const far = Math.hypot(q.x - q.c[0], q.y - q.c[1]) / gap; say.line(i, q.c, _x, .0021, WHITE, .85 * KEEP[q.k] * Math.max(0, Math.min(1, 2.5 * far - 1))); say.at.iAux[j + 1] = Math.round(255 * KEEP[q.k] * (one < 0 || q.k === one ? 1 : .86)); }); say.visible = true; say.sent('iPos', 'iTo', 'iCol', 'iAux');
  }
  const _x = [0, 0, 0];
  // which names have room: from the middle of the picture outwards, each that lies on none already there; close to a body none that hangs far below or above one's eyes either. The others wait. (seen from the seat, five times a second)
  const KEEP = new Float64Array(D.organs.length), HAS = new Uint8Array(D.organs.length), BOX = now => now.map(() => new Float64Array(5)); let boxes = [], turns = [], looked = 0;
  function roomFor(zn, zs, wide, dt, fresh, one) {
    const t = performance.now(), d = zs - zn; if (fresh || boxes.length !== now.length) { boxes = BOX(now); turns = now.map((_, i) => i); looked = 0; }
    if (t - looked > 200) {
      looked = t; TAGS.look(); now.forEach((q, i) => { const B = boxes[i], r = Math.hypot(q.x, q.y, d), h = say.uName.x * Math.max(.35, Math.min(1.2, r / 3.6)), more = HAS[q.k] ? 0 : .12 * h, x0 = q.x + q.s * .2 * h, x1 = q.x + q.s * (.2 + .48 * D.names[q.k].length) * h, v = .40 * h * r / d + more; B[0] = Math.min(x0, x1) / d - more / d; B[1] = Math.max(x0, x1) / d + more / d; B[2] = (q.y - v) / d; B[3] = (q.y + v) / d; B[4] = Math.hypot(q.x, q.y) - (HAS[q.k] ? .08 : 0) - (q.k === one ? 9 : 0); });
      turns.sort((a, b) => boxes[a][4] - boxes[b][4]); for (let a = 0; a < turns.length; a++) { const B = boxes[turns[a]]; let ok = wide || Math.abs(now[turns[a]].y / d) < (HAS[now[turns[a]].k] ? .62 : .58); if (ok && TAGS.board(B[0], B[2], B[1], B[3])) ok = false; for (let b = 0; ok && b < a; b++) { const C1 = boxes[turns[b]]; if (HAS[now[turns[b]].k] && B[0] < C1[1] && B[1] > C1[0] && B[2] < C1[3] && B[3] > C1[2]) ok = false; } HAS[now[turns[a]].k] = +ok; }
    }
    for (const q of now) { const k = q.k; KEEP[k] = fresh ? HAS[k] : Math.max(0, Math.min(1, KEEP[k] + (HAS[k] ? dt / .25 : -dt / .2))); }
  }
  return Object.assign(set, {
    params: { net_body: 0, net_organ: 0, net_node: 0, net_link: 0, net_sel: '' }, U, uOn,
    // the organ a ray meets, on either figure: the one whose middle it passes nearest to, for its size
    hit(ray) {
      let best = null, least = 1.15; for (const w of ['w', 'm']) { const g = fig[w]; if (!g.visible) continue; g.updateWorldMatrix(true, false); const sc = g.matrixWorld.getMaxScaleOnAxis(); D.organs.forEach(o => { for (const p of D[w].at[o]) { const v = new THREE.Vector3(...mm(p)).applyMatrix4(g.matrixWorld), d = Math.sqrt(ray.distanceSqToPoint(v)) / (sc * WIDE[o]); if (d < least) { least = d; best = { sel: 'body:' + o, at: v }; side = w; } } }); }
      // (or a name)
      if (say.visible) { _m.copy(set.group.matrixWorld).invert(); _r.copy(ray).applyMatrix4(_m); for (const q of now) { if (KEEP[q.k] < .5) continue; for (let i = 0; i < 3; i++) { const d = Math.sqrt(_r.distanceSqToPoint(_v.set(q.x + q.s * (.05 + .11 * i), q.y, zAt))) / .055; if (d < least) { least = d; best = { sel: 'body:' + D.organs[q.k], at: new THREE.Vector3(...q.c).applyMatrix4(set.group.matrixWorld) }; } } } }
      return best;
    },
    update(S, t, dt) {
      const a = S.net_body || 0, o = S.net_organ || 0; if (!L.put(S) || a + o <= 0) { L.g.visible = say.visible = false; key = ''; return; }
      const V = TRIP.view, near = id(V.organ), sel = /^body:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30); uLit.value.fill(0); const soft = Math.min(1, (dt || .016) * 9);
      for (let l = 0; l < D.links.length; l++) { const x = uOn.value[l] += ((a + o * +touch(near, l)) * (sel < 0 || touch(sel, l) ? 1 : .10) - uOn.value[l]) * soft; for (let c = 0; c < 2; c++) { const k = D.links[l][c]; uLit.value[k] = Math.max(uLit.value[k], x); } }
      uLook.value.set(S.hall_glass || 0, Math.max(S.w_open || 0, S.m_open || 0) * (1 - (S.hall_glass || 0))); u.x = S.net_node; u.y = S.net_link; b.x = Math.max(.5, Math.min(2.6, Math.pow(W / .9, .62))); b.y = Math.max(.5, Math.min(1.5, Math.pow(W / .9, .4))); b.z = V.xr ? 1.35 : 1; b.w = 1.15 + .45 * Math.min(1, W / 1.6);
      say.uName.x = NETKIT.degrees(V.xr ? 1.25 : (GL.wide ? .62 : .80) * SEAT.z); say.uName.z = Math.min(1, a + o); tell(sel, o > .5 ? near : -1, W, dt || .016);
      for (const w of ['w', 'm']) { const g = fig[w], r = ROOT[w]; g.visible = r.on > .01; if (g.visible) figureAt(w, g); }
    },
  });
};
SETS.net_body.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -2.4, -2.6] };
// how its threads and pearls are drawn: the arm's (net_limb.js) are drawn by the same two programs, so these are the same words. uOn: how much of each link, uLit: of each node; uLook: x, y how far before the body they take their depth
// (what runs behind the glass is seen through it, a little fainter: it takes its depth from a hand's breadth nearer)
SETS.net_body.look = {
  silk: { mid: true, sub: 5, dash: 4, sheen: .30, base: .5, lit: 1.0, head: 'uniform vec2 uLook; uniform float uOn[' + NETDATA.body.links.length + '];', move: 'more = uOn[int(iMid.x * 255.0 + 0.5)]; { float fz = mix(A.z, B.z, k); more *= mix(0.40, 1.0, smoothstep(-0.10, 0.06, fz)); col *= mix(0.62, 1.12, smoothstep(-0.05, 0.13, fz)); }', last: 'D = P + V * ((0.16 * uLook.x + 0.05 * uLook.y) * sc);' },
  pearls: { key: .95, shine: .5, lit: .8, head: 'uniform vec2 uLook; uniform float uLit[' + NETDATA.body.organs.length + '];', move: 'more = min(1.0, uLit[int(iAux.z * 255.0 + 0.5)]) * (1.0 - 0.2 * uLook.y); r *= uNetB.y;', last: 'D += F * ((0.165 * uLook.x + 0.055 * uLook.y) * length(W[0].xyz) + 0.6 * r);' },
};
