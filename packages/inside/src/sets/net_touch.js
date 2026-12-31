// The nerve cell as a network: 900 of the 10,893 places where other cells touch it, small and cool, and from each of them the way along the cell's own branches to its body, warm: a river of threads, thicker the more of the places lie
// beyond them. A light runs along them in to the body, all day long, the way a signal goes (three at a time, one after the other; without it the threads were one with the gold branches they lie on). Real: the cell, the places, the ways (The living neuron's data/neuron.bin, packages/cdk5live: H01, Shapson-Coe et al., Science 2024, CC BY 4.0). Ours: that they are drawn as threads. Whose the touches are nobody knows.
// Over the brain's own cell (br_cell.js), in its frame. Params: net_touch (its share), net_node, net_link, net_sel 'touch:512': that one place and its way
SETS.net_touch = function (K) { const it = SETS.net_touch.bits(K); let r; while (!(r = it.next()).done); return r.value; };
SETS.net_touch.bits = function* (K) {
  const { THREE } = K, set = K.newSet('net_touch'), L = TRIP.level(set, SETS.net_touch.world), G = BR.cel('cdk5live', 'neuron'), H = G.head, M = MODELS.meta('br_cell'), U = NETKIT.uni(), pos = SETS.br_cell.touch(), n = pos.length / 3, W = G.array('way'), from = G.array('from'), nw = W.length / 4, rnd = NETKIT.dice(5);
  const own = k => [M.soma[0] - (W[4 * k] - H.at[0]) / H.unit, M.soma[1] + (W[4 * k + 1] - H.at[1]) / H.unit, M.soma[2] - (W[4 * k + 2] - H.at[2]) / H.unit], P = []; for (let k = 0; k < nw; k++) { P.push(own(k)); if (k % 1500 === 1499) yield true; } yield true;
  const next = k => W[4 * k + 3], gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dn = new Float32Array(nw), many = new Uint16Array(nw), kids = new Uint16Array(nw); for (let k = 1; k < nw; k++) { dn[k] = dn[next(k)] + gap(P[k], P[next(k)]); kids[next(k)]++; if (k % 2500 === 2499) yield true; } yield true;
  for (let i = 0; i < n; i++) for (let k = from[i]; ; k = next(k)) { many[k]++; if (k === 0) { if (i % 150 === 149) yield true; break; } }
  const V = i => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], far = new Float32Array(n); let most = 0; for (let i = 0; i < n; i++) { far[i] = dn[from[i]] + gap(V(i), P[from[i]]); most = Math.max(most, far[i]); }
  yield true;
  // the ways, each stretch of branch once: from the farthest place in to where another way has been already, then the next farthest; a step of some five micrometres
  const seen = new Uint8Array(nw), ways = [], order = Array.from({ length: n }, (_, i) => i).sort((a, b) => far[b] - far[a]); seen[0] = 1;
  let far1 = 0; for (const i of order) { if (++far1 % 120 === 0) yield true; const Q = []; let k = from[i]; if (seen[k]) continue; while (!seen[k]) { seen[k] = 1; const l = Q[Q.length - 1]; if (!Q.length || gap(P[l], P[k]) > 5 || kids[k] > 1) Q.push(k); k = next(k); } Q.push(k); if (Q.length > 1) ways.push(Q.reverse()); }
  const hairs = Q => { const m = many[Q[1]]; return m > 70 ? 5 : m > 25 ? 3 : m > 8 ? 2 : 1; }; let total = n; for (const Q of ways) total += hairs(Q) * (Q.length - 1); yield true;
  // (a headset has some five thousandths of a second a turn for all of this: each piece ends well under them)
  FX.of(set).fog(4.2, .05);
  const HEAD = 'uniform vec4 uSee;', uSee = { value: new THREE.Vector4(1, 1, 0, 0) }, more = { uSee }, rad = k => .30 * Math.pow(many[k], .40), WARM = ['#ffd596', '#ffc27a', '#ffe6bf', '#f9b56c'], end = new Int32Array(total), when = d => .62 * Math.pow(d / most, .8);
  const th = NETKIT.silk(set, total, U, { sub: 1, mid: true, base: .5, sheen: .9, lit: .7, uniforms: more, head: HEAD, move: '{ float ch = uNet.w * iSee, w9 = uSee.x * (1.0 + 1.6 * ch); wa *= w9; wb *= w9; light = min(1.0, light + 0.5 * ch); float q9 = fract(mix(iMid.y, iMid.z, k) * 3.0 + uSee.z) - 0.5, wv = exp(-70.0 * q9 * q9) * (1.0 - uNet.w) * uSee.w; light += 1.5 * wv; col = mix(col, vec3(0.62, 0.86, 1.0), 0.85 * wv); wa *= 1.0 + 0.9 * wv; wb *= 1.0 + 0.9 * wv; }', last: 'D = P + V * ((26.0 + iMid.x * 14.0) * sc);' }); let at = 0;
  yield true; let done = 0; for (const Q of ways) {
    if ((done += hairs(Q) * Q.length) > 160) { done = 0; yield true; } const N = hairs(Q), pts = Q.map(k => P[k]);
    // (the branch's own small corners are worn off, its ends stay)
    for (let n = 0; n < 3; n++) for (let j = 1, l = pts[0]; j < pts.length - 1; j++) { const p = pts[j]; pts[j] = [0, 1, 2].map(c => .5 * p[c] + .25 * (l[c] + pts[j + 1][c])); l = p; }
    for (let h = 0; h < N; h++) {
      const a0 = 2 * Math.PI * (h / N + .1 * rnd()), off = Q.map((k, j) => { const r = N < 2 ? 0 : rad(k) * .62 * (.75 + .30 * Math.sin(2.4 * h + dn[k] / 21)), a = a0 + dn[k] / 34, T = [0, 1, 2].map(c => pts[Math.min(j + 1, pts.length - 1)][c] - pts[Math.max(0, j - 1)][c]), l = Math.hypot(...T) || 1, t = T.map(v => v / l), u = [t[1], -t[0], 0], ul = Math.hypot(...u) || 1, x = u.map(v => v / ul), y = [t[1] * x[2] - t[2] * x[1], t[2] * x[0] - t[0] * x[2], t[0] * x[1] - t[1] * x[0]]; return x.map((v, c) => r * (Math.cos(a) * v + Math.sin(a) * y[c])); }), a = at;
      at = NETKIT.lay(th, at, { pts, off, w: 1, col: WARM[Math.floor(rnd() * 4)], light: .35 + .35 * rnd(), when: Math.min(.6, when(dn[Q[0]])), seed: rnd(), mid: [0, 0, 0, 0] });
      for (let j = 0; j < Q.length - 1; j++) { const w = k => rad(k) / Math.sqrt(N) * .62; th.at.iA[4 * (a + j) + 3] = w(Q[Math.max(1, j)]) * (j ? 1 : .2); th.at.iB[4 * (a + j) + 3] = w(Q[j + 1]); th.at.iMid.set([Math.min(255, 255 * (1.5 + 2.6 * rad(Q[j + 1])) / 14), 255 * dn[Q[j]] / most, 255 * dn[Q[j + 1]] / most, 0], 4 * (a + j)); end[a + j] = Q[j + 1]; }
    }
  }
  yield true;
  // (and the last step from the branch out to the place itself, on its thorn)
  for (let i = 0; i < n; i++) { if (i % 150 === 149) yield true; const a = at; at = NETKIT.lay(th, at, { pts: [P[from[i]], V(i)], w: .20, col: '#ffdca6', light: .4, when: Math.min(.6, when(far[i])), seed: .3, mid: [255 * 2 / 14, 255 * dn[from[i]] / most, 255 * far[i] / most, 0] }); end[a] = -1 - i; } yield true;
  const pe = NETKIT.pearls(set, n, U, { uniforms: more, head: HEAD, key: 1, shine: .6, lit: .8, move: 'r *= uSee.y * (1.0 + 1.2 * iAux.y * uNet.w);', last: 'D += F * (41.0 * length(W[0].xyz));' }); yield true; for (let i = 0; i < n; i++) { if (i % 200 === 199) yield true; NETKIT.pearl(pe, i, V(i), .72 + .25 * rnd(), FX.lin(['#a9c8ff', '#c3d6ff', '#8fb4f2'][Math.floor(3 * rnd())]), .35, Math.min(.66, when(far[i])), 0, 0); } yield true;
  L.g.add(th, pe); let was = '', kept = 0, one = -1, m1 = null;
  // (the names: the cell's body, and one of the places with its way: the chosen, or one to the right of the body, clear of the panel and of the scale of sizes; sets/net_say.js)
  const mat = new THREE.Matrix4(), _p = new THREE.Vector3(), right = i => { const p = V(i); return Math.hypot(p[0] - P[0][0] - 52, p[1] - P[0][1] + 6, .3 * (p[2] - P[0][2])); }, shown = order.reduce((b, i) => (right(i) < right(b) ? i : b), 0), WARM1 = FX.lin('#ffd596'), COLD1 = FX.lin('#c3d6ff'), plates = { key: 'touch', mode: 'near', n: 2, all: 62, a: 0, dt: 0, name: i => (i ? 'one touch' : 'the cell\'s body'), what: i => (i ? 'another cell meets it here' : 'every touch is felt here'), col: i => (i ? COLD1 : WARM1), at(i, to) { const k = one >= 0 ? one : shown, q = i > 1 ? V(Math.floor((i - 2) * n / 60)) : i ? V(k) : P[0]; _p.set(q[0], q[1], q[2]).applyMatrix4(m1); to[0] = _p.x; to[1] = _p.y; to[2] = _p.z; to[3] = (i ? 1.6 * uSee.value.y : 9) * m1.size; } };
  function choose(sel) { if (sel === was) return; was = sel; const i = /^touch:\d+$/.test(sel) ? +sel.slice(6) : -1; one = i >= 0 && i < n ? i : -1; plates.key = 'touch|' + one; if (one < 0) { kept = 0; return; } kept = 1; const mine = new Set(); for (let k = from[i]; k; k = next(k)) mine.add(k); const w = U.uNet.value.w; NETKIT.choose(U, pe, th, k => k === i, k => end[k] === -1 - i || mine.has(end[k])); U.uNet.value.w = w; }
  return Object.assign(set, {
    params: { net_touch: 0, net_node: 0, net_link: 0, net_sel: '' }, U, pos, n, pe, th, far, near: .012, nameOf: i => 'touch:' + i, facts: { all: H.incoming, shown: n },
    update(S, t, dt) {
      const a = S.net_touch || 0; if (!L.put(S) || a <= 0) { L.g.visible = false; return; } FX.of(set).uMelt.value = a; choose(S.net_sel || '');
      // (seen from farther the threads and the places are drawn stouter, or the river would be finer than a pixel; near by they take their own size, a place that of a real one, some half a micrometre)
      const u = U.uNet.value, h = Math.min(.1, dt || .016), w = Math.pow(10, L.lw + 6.30); u.x = S.net_node; u.y = S.net_link; u.z = .10; u.w += Math.max(-h / .3, Math.min(h / .3, kept - u.w)); uSee.value.x = Math.max(.26, Math.min(2.2, Math.pow(w / 260, w < 260 ? .95 : .55))); uSee.value.y = Math.max(.45, Math.min(5.0, Math.pow(w / 170, .82))); m1 = NETKIT.say.from(L.g, mat); plates.a = a * S.net_link * (w > 90 ? 1 : 0); plates.dt = h; uSee.value.z = t * .42 % 1; uSee.value.w = Math.max(0, Math.min(1, 2 * S.net_link - 1)); NETKIT.say.show(plates);
    },
  });
};
SETS.net_touch.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-2.4, -2.7, -4.8, -5.05] };
SETS.net_touch.prep = ms => SETS.br_cell.prep(ms);
