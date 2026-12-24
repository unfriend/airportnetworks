// Your own text: it lies on 46 threads, one of each kind from your mother and one from your father, drawn here as long as they are (the reference human genome's lengths, GRCh38, in million
// letters: 1 to 22 and X) and wound up into coils that stand in two rings. Seventy lights are letters that neither of your parents has; where they lie is drawn by lot, four in five of them on the
// father's threads (Jónsson and others, Nature 2017: some 70 a child, 80.4 % of them from the father).
//   you_new 0 to 1: the lights come on, one after the other
SETS.you = function (K) {
  const { clamp } = K, set = K.newSet('you'), G = new THREE.Group(), V3 = THREE.Vector3, HI = LK.hi(), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)); set.group.add(G);
  const LEN = [248, 242, 198, 190, 182, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51, 156], ORD = LEN.map((l, i) => i).sort((a, b) => LEN[b] - LEN[a]), FY = -.62, N = 70, rnd = K.rng(70), HS = 1.28 / 248, CR = .052, PITCH = .030, TR = .0105;
  class Coil extends THREE.Curve { constructor(x, z, h, a0, ln) { super(); Object.assign(this, { x, z, h, a0, ln }); } getPoint(t, o = new V3()) { const a = this.a0 + t * this.h / PITCH * Math.PI * 2, r = CR * (1 + .10 * Math.sin(t * 7 + this.a0)) * Math.min(1, .35 + 9 * Math.min(t, 1 - t)); return o.set(this.x + r * Math.cos(a) + .018 * Math.sin(t * 5 + this.a0 * 3) * this.h, FY + .02 + t * this.h, this.z + r * Math.sin(a) + .018 * Math.cos(t * 4 + this.a0) * this.h); } }
  // two rings: the mother's threads inside, the father's outside, the long ones at the back so that every one can be seen
  const place = (k, out) => { const side = k % 2 ? 1 : -1, s = Math.ceil(k / 2) / 11.5, a = side * s * Math.PI * .93, R = out ? 1.50 : 1.02; return [R * Math.sin(a), -R * Math.cos(a)]; }, coils = [];
  for (const out of [0, 1]) ORD.forEach((n, k) => { const l = LEN[n], [x, z] = place(k, out); coils.push(new Coil(x, z, l * HS, k * 1.7 + out, l)); coils[coils.length - 1].name = n < 22 ? String(n + 1) : 'X'; coils[coils.length - 1].fresh = 0; });
  for (const out of [0, 1]) { const H = FORGE.make().use('enamel'); coils.slice(23 * out, 23 * out + 23).forEach(c => { const turns = c.h / PITCH; c.arcLengthDivisions = Math.ceil(turns * 12); H.tube(c, TR, Math.ceil(turns * (HI ? 18 : 9)), HI ? 8 : 5); }); const m = FORGE.mesh(set, H, { parent: G, name: out ? 'father' : 'mother' }), c = LK.rgb(out ? '#4a78c2' : '#c07a58'); m.u.uMa.value[4].set(c[0], c[1], c[2], .93); }
  { const D = FORGE.make(); D.use('ink').at(0, FY, 0).lathe([[1.80, .001], [1e-5, .001]], 120); D.use('brass').at(0, FY, 0).lathe([[1.80, .001], [1.802, .012], [1.810, .016], [1.822, .012], [1.826, -.004], [1.815, -.036], [1.78, -.05], [1e-5, -.052]], 160); const m = FORGE.mesh(set, D, { parent: G, name: 'floor' }); m.u.uMa.value[6].set(.004, .005, .008, .6); }
  // the seventy
  const sum = LEN.reduce((a, b) => a + b, 0), spots = []; for (let i = 0; i < N; i++) { const out = i < Math.round(N * .8) ? 1 : 0; let v = rnd() * sum, k = 0; while (v > LEN[ORD[k]]) v -= LEN[ORD[k++]]; const c = coils[23 * out + k], p = c.getPoint(.04 + .92 * v / c.ln); c.fresh++; spots.push({ p, o: rnd(), a: Math.atan2(p.z - c.z, p.x - c.x) }); }
  const ball = new Float32Array(4 * N), tint = new Uint8Array(4 * N), beads = LK.balls(set, { ball, tint, light: new Uint8Array(2 * N).fill(255), glow: 1.2 }), gl = LK.glows(set, { n: N, size: .26, col: '#ffd27a', min: 2, core: .6, parent: G, pull: .06 }); G.add(beads); spots.forEach((s, i) => { ball.set([s.p.x, s.p.y, s.p.z, 0], 4 * i); tint.set([255, 226, 160, 0], 4 * i); });
  set.uHz.value.set(4.2, .2, .5, 0);
  // which thread a ray (in the set's own space) meets first: each stands upright, as a post
  const threadAt = (O, D) => { let best = -1, near = 1e9; coils.forEach((c, i) => { const a = D.x * D.x + D.z * D.z, u = ((c.x - O.x) * D.x + (c.z - O.z) * D.z) / Math.max(1e-6, a), x = O.x + D.x * u - c.x, z = O.z + D.z * u - c.z, y = O.y + D.y * u - FY; if (u > 0 && u < near && x * x + z * z < .0058 && y > 0 && y < c.h + .04) { near = u; best = i; } }); return best; };
  return Object.assign(set, { count: N, threads: coils.length, threadAt, thread: i => coils[i], topOf: i => [coils[i].x, FY + coils[i].h + .05, coils[i].z],
    params: { you_a: 0, you_new: 1, you_turn: 0 },
    lens: .4,   // (forty-six threads, near and far, and every one is counted: a small stop)
    update(S, t) {
      G.rotation.y = S.you_turn; const e = clamp(S.you_new, 0, 1); for (let i = 0; i < N; i++) { const s = spots[i], a = (e * 1.12 - s.o) / .12, v = sm(a); ball[4 * i + 3] = .021 * v; gl.put(i, s.p.x, s.p.y, s.p.z, v * (.42 + .12 * Math.sin(t * 1.3 + i * 2.4)) + (a > 0 && e < 1 ? 1.2 * Math.exp(-a * 2) : 0), 1); }
      beads.geometry.attributes.aBall.needsUpdate = true; gl.done();
    },
    anchors: { top: [0, 1.05, -1.2], new: spots.filter(s => s.p.z > .3).sort((a, b) => b.p.y - a.p.y)[0].p.toArray() },
    cam: { default: [-14, 20, 5.3, -.10, -.06, 0], near: [-46, 26, 4.5, .05, -.16, 0] },
    controls: [{ key: 'new', label: 'The new letters', options: [['1', 'Lit'], ['0', 'Dark']] }],
    explore(c) { return { you_new: c.new === '0' ? 0 : 1 }; },
  });
};
