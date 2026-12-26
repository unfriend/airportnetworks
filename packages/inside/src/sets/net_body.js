// The body's network: eleven organs and 25 skeins of silk before both figures; the organ one is close to keeps its own alone. The data: netdata.js (Geist and others, Med 2025); the ways: models/net_body.py.
// Each link is spun of hairs, as many as it is strong (60 times its strength): they leave the one organ spread over its face, gather to a cord, and spread again on the other. Together: pale blue, whole. Opposite: rose, every hair broken into long
// pieces with soft ends. Drawn by us, not measured: the way a cord takes, where on an organ its hairs take hold. Params: net_body, net_organ (their shares), net_node, net_link, net_sel
SETS.net_body = function (K) {
  const { THREE } = K, set = K.newSet('net_body'), L = TRIP.level(set, SETS.net_body.world), D = NETDATA.body, U = NETKIT.uni(), AT = [0, .12, .30, .5, .70, .88, 1], N = AT.length - 1, fig = {}, uOn = { value: new Float32Array(D.links.length) }, uLit = { value: new Float32Array(D.organs.length) };
  const RNG = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return a.map(v => v / l); }, mm = p => p.map(v => v / 1000), sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const BLUE = ['#86b2f4', '#6f9dea', '#a6c8fb', '#8fbcf6'], ROSE = ['#f0857a', '#e06a62', '#f7a596', '#ea9184'];
  const order = D.links.map((l, i) => i).sort((a, b) => Math.abs(D.links[b][2]) - Math.abs(D.links[a][2])), rank = []; order.forEach((l, i) => { rank[l] = i / (order.length - 1); });
  const G = 'uniform vec2 uLook; uniform float uMuch, uOn[' + D.links.length + '];', uMuch = { value: 1 }, uLook = { value: new THREE.Vector2(0, 0) };   // (uLook: x how far the bodies are of glass, y how far they stand open)
  const WIDE = { thyroid: .03, lungs: .075, heart: .065, liver: .085, spleen: .045, pancreas: .035, kidneys: .045, adrenal: .02, intestine: .10, marrow: .045, muscle: .07 };
  for (const w of ['w', 'm']) {
    const F = D[w], g = fig[w] = new THREE.Group(), many = F.links.reduce((s, l) => s + l.a.length + 1, 0);
    const th = NETKIT.silk(set, many * N, U, { mid: true, sub: 4, dash: 4, sheen: .8, base: .42, lit: .35, uniforms: { uOn, uMuch, uLook }, head: G, move: 'much = uMuch; more = uOn[int(iMid.x * 255.0 + 0.5)]; phase = iMid.y; { float fz = mix(A.z, B.z, k); more *= mix(0.22, 1.0, smoothstep(-0.13, 0.06, fz)); col *= mix(0.62, 1.30, smoothstep(-0.05, 0.17, fz)); more *= mix(1.0, 0.62 * mix(iMid.z, iMid.w, k), uLook.y); }',
      // (what runs behind the glass is seen through it, a little fainter: the hairs take their depth from a hand's breadth nearer)
      last: 'D = P + V * (0.16 * sc * uLook.x); { float e9 = min(s, 1.0 - s); on *= smoothstep(-0.01, 0.17, e9); }' });
    // (hairs of every link by turns, so that fewer of them, where both figures stand in a headset, are still every link)
    const S = []; F.links.forEach((l, k) => { S.push([0, k, -1]); for (let j = 0; j < l.a.length; j++) S.push([(j + .5) / l.a.length, k, j]); }); S.sort((a, b) => a[0] - b[0]); let i = 0; const made = F.links.map((l, k) => {
      const P = NETKIT.through(l.p.map(mm), 40), long = P.reduce((s, p, j) => (j ? s + len(sub(p, P[j - 1])) : 0), 0), T = P.map((p, j) => unit(sub(P[Math.min(40, j + 1)], P[Math.max(0, j - 1)]))), X = [unit(cross(T[0], [0, 0, 1]))];
      for (let j = 1; j <= 40; j++) { const a = X[j - 1], d = a[0] * T[j][0] + a[1] * T[j][1] + a[2] * T[j][2]; X.push(unit(add(a, T[j], -d))); }
      const from = (o, p) => { const Q = F.at[D.organs[o]].map(mm), j = Q.length > 1 && len(sub(Q[1], p)) < len(sub(Q[0], p)) ? 1 : 0; return [Q[j], F.out[D.organs[o]][j]]; };
      return { l, P, T, X, long, r: D.links[k][2], arch: Math.min(.042, .008 + .10 * long), A: from(D.links[k][0], P[0]), B: from(D.links[k][1], P[40]), rnd: RNG(k * 977 + 5) };
    });
    // (a cord takes hold of an organ on the side it comes from, its hairs open like a hand laid on it: never a burst all round)
    const fold = (p, [c, nrm], q) => { const d = unit(sub(q, c)), v = sub(p, c), x = v[0] * d[0] + v[1] * d[1] + v[2] * d[2], y = add(v, d, -x); return add(add(add(c, d, x < 0 ? -.35 * x : x), y, .44), cross(nrm, y), .24); };
    for (const [, k, j] of S) {
      const M = made[k], { l, P, T, X, long, r, arch, rnd } = M, n = l.a.length, hue = r > 0 ? BLUE : ROSE, core = j < 0, a = core ? add(M.A[0], M.A[1], .004) : fold(mm(l.a[j]), M.A, P[13]), b = core ? add(M.B[0], M.B[1], .004) : fold(mm(l.b[j]), M.B, P[27]), turn = 2 * Math.PI * rnd(), R = core ? 0 : .0011 * Math.sqrt(n) * Math.sqrt(rnd()) * (rnd() < .1 ? 2.1 : 1), spin = (.8 + .5 * rnd()) * long / .3, w1 = 2 * Math.PI * rnd(), w2 = 2 * Math.PI * rnd(), pts = [], off = [], lift = [];
      // a hair starts straight out of the organ's face, leans over to the cord and runs along it on a lane of its own
      const out = (p, [c, nrm]) => unit(add(sub(p, c), nrm, .06)), na = out(a, M.A), nb = out(b, M.B), high = .003 + .005 * rnd(), hides = [];
      // (combed flat: where the first bend would run through the organ it is pushed out onto its round)
      const lie = (p, [c], e) => { const v = sub(p, c), r = len(sub(e, c)) * 1.04 + high, q = len(v) || 1; return q < r ? add(c, v, r / q) : p; };
      AT.forEach((t, m) => {
        const q = Math.round(40 * t), Y = cross(T[q], X[q]), wob = 1 + .5 * Math.sin(w1 + 5 * t), c = turn + spin * 2 * Math.PI * t + .7 * Math.sin(w2 + 4 * t), ease = .55 + 1.7 * Math.pow(Math.abs(2 * t - 1), 2.2); let p = P[q];
        const ka = m === 0 ? 1 : m === 1 ? .40 : 0, kb = m === N ? 1 : m === N - 1 ? .40 : 0; if (ka) { p = add(p, sub(add(a, na, m ? high : 0), p), ka); if (m) p = lie(p, M.A, a); } if (kb) { p = add(p, sub(add(b, nb, m < N ? high : 0), p), kb); if (m < N) p = lie(p, M.B, b); }
        { let f = 1; D.organs.forEach((o, c) => { if (c === D.links[k][0] || c === D.links[k][1]) return; for (const e of F.at[o]) f = Math.min(f, sm((Math.hypot(p[0] - e[0] / 1000, p[1] - e[1] / 1000) / WIDE[o] - .55) / .75)); }); hides.push(Math.round(255 * (.22 + .78 * f))); }
        const f = (1 - ka) * (1 - kb) * R * ease * wob; pts.push(p); off.push(add([X[q][0] * f * Math.cos(c), X[q][1] * f * Math.cos(c), X[q][2] * f * Math.cos(c)], Y, f * Math.sin(c))); lift.push(arch * Math.pow(Math.sin(Math.PI * t), 1.4));
      });
      const thick = .00030 * (.7 + .6 * rnd()), pieces = Math.max(2, Math.round(long / .062));
      i = NETKIT.lay(th, i, { pts, off, lift, w: core ? [.0002, .0002, .0011 + .0016 * Math.abs(r)] : [thick * .28, thick * .28, thick], col: hue[core ? 0 : Math.floor(rnd() * 4)], light: core ? .9 : .3 + .5 * rnd(), when: .60 * rank[k] + .10 * rnd(), seed: r < 0 ? .5 + pieces / 64 : .2, mid: [k, Math.round(255 * (.18 * rnd())), 0, 0] }); for (let m = 0; m < N; m++) { const j = 4 * (i - N + m); th.at.iMid[j + 2] = hides[m]; th.at.iMid[j + 3] = hides[m + 1]; }
    }
    // the organs themselves light up a little, from inside
    const spots = []; D.organs.forEach((o, k) => F.at[o].forEach((p, j) => spots.push([k, add(mm(p), F.out[o][j], -.02)]))); const gl = FX.glow(set, spots.length, { fall: 2.2, light: 1, order: 57, uniforms: { uLit, uNet: U.uNet }, head: 'uniform float uLit[' + D.organs.length + ']; uniform vec4 uNet;', move: 'light *= uLit[int(iPos.w)] * smoothstep(0.0, 1.0, uNet.x); r = ' + 'fract(iPos.w) * 0.2;' });
    spots.forEach(([k, p], j) => { gl.at.iPos.set([...p, k + WIDE[D.organs[k]] / .2], 4 * j); gl.at.iCol.set([255, 178, 132, 17], 4 * j); }); gl.material.depthTest = false;
    // the nodes: a bead on each organ (one on each lung, each kidney) where its cords meet, as large as the strength they bring together
    const pull = D.organs.map((_, k) => D.links.reduce((s, l) => s + (l[0] === k || l[1] === k ? Math.abs(l[2]) : 0), 0)), top = Math.max(...pull), pe = NETKIT.pearls(set, spots.length, U, { key: .95, shine: .5, lit: .75, uniforms: { uLit, uLook }, head: 'uniform float uLit[' + D.organs.length + ']; uniform vec2 uLook;', move: 'more = min(1.0, uLit[int(iAux.z * 255.0 + 0.5)]) * (1.0 - 0.25 * uLook.y); r *= uNetB.x;', last: 'D += F * (0.165 * length(W[0].xyz) * uLook.x + 0.6 * r);' });
    { let j = 0; D.organs.forEach((o, k) => F.at[o].forEach((p, c) => NETKIT.pearl(pe, j++, add(mm(p), F.out[o][c], .004), (.0032 + .0060 * Math.sqrt(pull[k] / top)) / (F.at[o].length > 1 ? 1.2 : 1), FX.lin('#ffd2a0'), .55, .02 + .25 * (1 - pull[k] / top), k, 0))); }
    const say = NETKIT.names(set, D.organs.length, U, { high: .052 }); g.add(gl, th, pe, say); L.g.add(g); set[w] = { th, gl, pe, say };
  }
  const id = o => D.organs.indexOf(o), touch = (o, l) => D.links[l][0] === o || D.links[l][1] === o, whole = set.w.th.geometry.instanceCount;
  // the names of an organ and of those it is linked to, beside them: read on either figure from the side where there is room
  // (no name lies on another: they give way up and down, by their height at the width one stands at)
  let told = null, toldAt = 0; const tell = (i, W) => {
    if (told === i && (i < 0 || Math.abs(Math.log(W / toldAt)) < .22)) return; told = i; toldAt = W; const gap = .052 * W / 2 * 1.02;
    for (const w of ['w', 'm']) {
      const R = i < 0 ? [] : D.organs.map((o, k) => { const p = mm(D[w].at[o][0]); return [D.names[k], p, WIDE[o] * .55, p[0] < 0 ? -1 : 1, k === i ? 1 : .86]; }).filter((_, k) => k === i || D.links.some(l => (l[0] === i && l[1] === k) || (l[1] === i && l[0] === k)));
      for (const s of [-1, 1]) { const C = R.filter(r => r[3] === s).sort((a, b) => a[1][1] - b[1][1]); for (let n = 0; n < 40; n++) for (let j = 1; j < C.length; j++) { const d = gap - (C[j][1][1] - C[j - 1][1][1]); if (d > 0) { C[j][1][1] += d / 2; C[j - 1][1][1] -= d / 2; } } }
      set[w].say.say(R);
    }
  };
  return Object.assign(set, {
    params: { net_body: 0, net_organ: 0, net_node: 0, net_link: 0, net_sel: '' }, U, uOn,
    // the organ a ray meets, on either figure: the one whose middle it passes nearest to, for its size
    hit(ray) {
      let best = null, least = 1.15; for (const w of ['w', 'm']) { const g = fig[w]; if (!g.visible) continue; g.updateWorldMatrix(true, false); const sc = g.matrixWorld.getMaxScaleOnAxis(); D.organs.forEach(o => { for (const p of D[w].at[o]) { const v = new THREE.Vector3(...mm(p)).applyMatrix4(g.matrixWorld), d = Math.sqrt(ray.distanceSqToPoint(v)) / (sc * WIDE[o]); if (d < least) { least = d; best = { sel: 'body:' + o, at: v }; } } }); }
      return best;
    },
    update(S) {
      const a = S.net_body || 0, o = S.net_organ || 0; if (!L.put(S) || a + o <= 0) { L.g.visible = false; return; }
      const V = TRIP.view, near = id(V.organ), sel = /^body:/.test(S.net_sel || '') ? id(S.net_sel.slice(5)) : -1, u = U.uNet.value, b = U.uNetB.value, W = Math.pow(10, V.lw + .30); uLit.value.fill(0); tell(sel, W); for (const w of ['w', 'm']) set[w].say.uName.z = U.uNet.value.x * a;
      for (let l = 0; l < D.links.length; l++) { const x = uOn.value[l] = (a + o * +touch(near, l)) * (sel < 0 || touch(sel, l) ? 1 : .2); for (let c = 0; c < 2; c++) { const k = D.links[l][c]; uLit.value[k] = Math.max(uLit.value[k], x); } }
      uLook.value.set(S.hall_glass || 0, Math.max(S.w_open || 0, S.m_open || 0) * (1 - (S.hall_glass || 0))); u.x = S.net_node; u.y = S.net_link; b.x = Math.max(1, Math.min(1.7, W / .8)); b.y = Math.min(1, W / .8);
      const both = V.xr && ROOT.w.on > .01 && ROOT.m.on > .01; uMuch.value = Math.max(1, Math.min(3, W / .7)) * (both ? 2 : 1); for (const w of ['w', 'm']) { const g = fig[w], r = ROOT[w]; g.visible = r.on > .01; if (g.visible) figureAt(w, g); set[w].th.geometry.instanceCount = N * Math.round(set[w].th.at.iSee.length / N * (both ? .3 : 1) * (1 - .4 * uLook.value.y)); }
    },
  });
};
SETS.net_body.world = { unit: 1, at: [0, 0, 0], lw: [2.2, 1.6, -2.4, -2.6] };
