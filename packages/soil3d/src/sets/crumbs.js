// The hall between the crumbs, and the one crumb our atom comes to rest on. Unit: a micrometre, round WORLD.SITE, which lies on top of that crumb. The crumb is one body whose rings close in on SITE evenly on a
// scale of tens, so that it has as much shape at a micrometre as at a millimetre (ROCK); its neighbours are lumps of a few sizes; water stands where they touch; fungus threads (4 micrometres) cross the hall.
// Animals: a springtail (1.2 mm) and a threadworm (0.7 mm) at MARK's moments.
//   CRUMB.height(x, z)   how high its ground lies at a place near SITE, micrometres (x, z too): what stands on it asks here (sets/microbes.js, sets/atom.js)
const CRUMB = (() => {
  // relief: noise at every size from a third of a micrometre up; least: nothing finer than this is asked for. A flat place round SITE, where the archaeon sits
  const height = (x, z, least = .12) => { const r = Math.hypot(x, z); let s = 0, l = 420, a = 46; for (let i = 0; i < 11 && l > least; i++) { const k = FORM.sm(l * .12, l * .9, r); s += a * k * FORM.noise(x / l + i * 5.3, i * 2.7, z / l) * FORM.sm(least, least * 2.5, l); l *= .47; a *= .50; } return s; };
  return { height, R: 1000 };
})();
SETS.crumbs = function (K) {
  const { THREE } = K, set = K.newSet('crumbs'), f = FX.of(set), L = TRIP.level(set, SETS.crumbs.world), R = FORM.rng(29), UM = 1e6, { SITE } = WORLD, C = CRUMB.R, sm = FORM.sm, at = p => p.map((v, i) => (v - SITE[i]) * UM);
  // ---- our crumb
  const NR = 84, NS = 64, P = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j < NS; j++) {
    const th = i ? 1.1e-4 * Math.pow(Math.PI / 1.1e-4, (i - 1) / (NR - 1)) : 0, a = j / NS * 6.28318 + .5 * (i & 1) * 6.28318 / NS, s = Math.sin(th), x = Math.cos(a) * s, z = Math.sin(a) * s, c = Math.cos(th), flat = C * th; let h = 0;
    if (i) { const g = .14 * flat, X = Math.cos(a) * flat, Z = Math.sin(a) * flat; h = th < 1.2 ? CRUMB.height(X, Z, Math.max(.12, g)) * (1 - sm(.7, 1.2, th)) : 0; h += 130 * sm(.35, 1.1, th) * FORM.fbm(x * 2.2 + 4, c * 2.2, z * 2.2, 4); }
    const q = C + h; P.push(x * q, c * q - C, z * q); if (i < NR) { const p = i * NS + j, k = i * NS + (j + 1) % NS, odd = i & 1; if (odd) I.push(p, k, k + NS, p, k + NS, p + NS); else I.push(p, k, p + NS, k, k + NS, p + NS); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const DARK = [.112, .074, .047], mine = FORM.join([{ geo: g, col: (x, y, z) => { const n = 1 + .3 * FORM.fbm(x * .004, y * .004, z * .004, 3); return DARK.map(v => v * n); }, mat: [.8, 0, 1, 1] }]);
  FORM.mesh(set, mine, FX.solid(set, { geo: mine, near: 1, earth: { tile: 0, bump: .65, min: -4.5 }, coat: .25 }), 'ours', 3);
  // ---- its neighbours: the hall's walls. Lumps of 0.25 to 1.9 mm on a shell round the hall's middle, open towards you
  const kinds = [[41, .42, .15, 3], [42, .5, 0, 2], [43, .30, .6, 1]].map(([s, l, fa, dt]) => FORM.stone({ detail: dt, seed: s, lump: l, facet: fa, squash: [1, .85, .95] })), put = [[], [], []], mid = [2300, 3000, -1400], rad = [4700, 4700, 3400], big = [], root = at(WORLD.rootAt(-.0412));
  for (let i = 0; i < 700 && big.length < 118; i++) {
    const y = 2 * R() - 1, a = 6.28318 * R(), s = Math.sqrt(1 - y * y), d = [s * Math.cos(a), y, s * Math.sin(a)]; if (d[2] > .28) continue; const r = 260 + 1650 * R() * R() * R(), p = d.map((v, c) => mid[c] + v * (rad[c] + r * .55));
    if (Math.hypot(p[0], p[1] + C, p[2]) < C * .80 + r || (p[1] > -r - 200 && Math.hypot(p[0], p[2]) < r + 420)) continue; if (Math.hypot(p[0] - root[0], p[2] - root[2]) < r + 260 && p[1] < 5000) continue; if (big.some(b => Math.hypot(p[0] - b.p[0], p[1] - b.p[1], p[2] - b.p[2]) < .72 * (r + b.s))) continue;
    const k = .78 + .5 * R(), o = { p, s: r, q: FORM.turned(R), c: i % 3 === 2 ? [.47 * k, .41 * k, .335 * k] : [.355 * k, .285 * k, .222 * k] }; big.push(o); put[r > 1150 || (r > 420 && Math.hypot(p[0], p[1], p[2]) < 2600) ? 0 : r > 430 ? 1 : 2].push(o);
  }
  // and grit: on our crumb, on theirs
  const grit = []; for (let i = 0; i < 150; i++) { const a = 6.28318 * R(), r = 14 * Math.pow(60, R()), x = r * Math.cos(a), z = r * Math.sin(a), s = r * (.035 + .08 * R()), y = Math.sqrt(Math.max(0, C * C - r * r)) - C + CRUMB.height(x, z, r * .1); if (x > -60 && x < 60 && z > -80 && z < 30 && r < 60) continue; const k = .8 + .6 * R(); grit.push({ p: [x, y + s * .2, z], s, q: FORM.turned(R), c: R() < .22 ? [.66, .62, .56] : [.38 * k, .31 * k, .24 * k] }); }
  const small = FORM.stone({ detail: 1, seed: 47, lump: .3, facet: .7 }); [...put.map((l, i) => [kinds[i], l, 'lumps' + i]), [small, grit, 'grit']].forEach(([k, l, n]) => { const G = FORM.copies(k, l); FORM.mesh(set, G, FX.solid(set, { geo: G, rough: .8, coat: .2, earth: { tile: n === 'lumps2' || n === 'grit' ? 2 : 0, bump: .6, min: -2 } }), n, 3); });
  // ---- water where they touch: a collar round the point of contact, hollow as water is there
  const W = []; for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length && W.length < 36; j++) { const a = big[i], b = big[j], d = b.p.map((v, c) => v - a.p[c]), l = Math.hypot(...d); if (l > 1.06 * (a.s + b.s)) continue; const u = d.map(v => v / l), m = a.p.map((v, c) => v + u[c] * a.s * l / (a.s + b.s)), r = Math.min(a.s, b.s) * (.5 + .16 * R()), h = r * .42, U = FORM.norm(FORM.cross(u, Math.abs(u[1]) > .8 ? [1, 0, 0] : [0, 1, 0])), V = FORM.cross(u, U);
    W.push({ geo: FORM.grid(14, 4, (s, t) => { const f0 = s * 6.28318, e = 2 * t - 1, q = r * (.80 + .34 * e * e), c = Math.cos(f0), n = Math.sin(f0); return [0, 1, 2].map(k => m[k] + u[k] * h * e + q * (c * U[k] + n * V[k])); }), col: [.35, .42, .45], mat: [.06, 0, 1, 1] }); }
  if (W.length) { const WG = FORM.join(W); FORM.mesh(set, WG, FX.glass(set, { geo: WG, side: THREE.DoubleSide, rough: .06, cover: .10, edge: .45, shine: 1.5 }), 'water', 45); }
  // ---- fungus threads
  const HY = []; for (let i = 0; i < 15; i++) { const a = big[Math.floor(R() * big.length)], b = big[Math.floor(R() * big.length)]; const q = [], s = R() * 50, n = 26; for (let k = 0; k <= n; k++) { const u = k / n; q.push([0, 1, 2].map(c => a.p[c] + (b.p[c] - a.p[c]) * u + 900 * Math.sin(Math.PI * u) * FORM.noise(u * 3.1 + s, c * 5, s))); } if (q.some(p => Math.hypot(p[0], p[1], p[2]) < 260)) continue; HY.push({ geo: FORM.tube(q, 3.6, { sides: 4, caps: false }), col: [.52, .48, .40], mat: [.4, 0, 1, 1] }); }
  { const q = []; for (let k = 0; k <= 60; k++) { const u = k / 60, x = 420 - 900 * u, z = -150 - 260 * u + 90 * FORM.noise(u * 4, 8, 1); q.push([x, Math.sqrt(Math.max(0, C * C - x * x - z * z)) - C + CRUMB.height(x, z, 30) + 4 + 26 * Math.max(0, FORM.noise(u * 6, 3, 3)), z]); } HY.push({ geo: FORM.tube(q, 2.1, { sides: 7, caps: false }), col: [.72, .68, .58], mat: [.4, 0, 1, 1] }); }
  const HG = FORM.join(HY); FORM.mesh(set, HG, FX.solid(set, { geo: HG, thin: .7, wrap: .5 }), 'threads', 3);
  // ---- the springtail: a body of rings, a head with two feelers, six legs, the fork under its tail; it walks across the wall of the hall
  const T = [], tb = (pts, r, sides, col = [.42, .40, .46], mt = [.45, 0, 1, 1]) => T.push({ geo: FORM.tube(pts, r, { sides }), col, mat: mt });
  tb([[-520, 0, 0], [-420, 25, 0], [-250, 55, 0], [-60, 70, 0], [120, 62, 0], [250, 42, 0], [300, 30, 0]], (u, i, a) => 118 * Math.sin(Math.PI * (.07 + .86 * u)) * (1 - .10 * Math.abs(Math.sin(u * 20))), 14); tb([[270, 20, 0], [330, 12, 0], [410, -12, 0], [455, -34, 0]], u => 82 * Math.sin(Math.PI * (.2 + .75 * u)), 12);
  for (const s of [-1, 1]) { tb([[410, 20, 34 * s], [500, 70, 90 * s], [600, 60, 130 * s], [700, 10, 170 * s]], u => 13 * (1 - .4 * u), 6); tb([[-420, -10, 26 * s], [-330, -78, 30 * s], [-140, -104, 22 * s]], u => 15 * (1 - .7 * u), 5); for (let k = 0; k < 3; k++) { const x = 210 - 150 * k; tb([[x, -20, 70 * s], [x + 18, -70, 140 * s], [x + 40, -128, 165 * s]], u => 15 * (1 - .55 * u), 5); } T.push({ geo: FORM.stone({ detail: 1, seed: 3, lump: 0 }), at: [392, 24, 50 * s], s: 15, col: [.02, .02, .02], mat: [.2, 0, 1, 1] }); }
  const TG = FORM.join(T), uTail = { value: new THREE.Vector4() }, tail = new THREE.Group(); L.g.add(tail); { const e = new THREE.Mesh(TG, FX.solid(set, { geo: TG, wrap: .4, thin: .3, coat: .3, grain: { tile: 3, scale: .006, bump: .5, col: .3 }, uniforms: { uTail }, head: 'uniform vec4 uTail;', move: 'if (p.y < -30.0 && abs(p.z) > 60.0) p.x += 26.0 * sin(uTail.x * 9.0 + floor(p.x / 150.0) * 2.1 + sign(p.z) * 1.57) * (-p.y / 128.0); if (p.x > 460.0) p.y += 14.0 * sin(uTail.x * 5.0 + p.x * 0.01);' })); e.frustumCulled = false; e.renderOrder = 2; e.name = 'springtail'; tail.add(e); }
  // ---- the threadworm, in the water's film: one smooth body, bending as it goes
  const wp = []; for (let i = 0; i <= 44; i++) wp.push([-340 + 680 * i / 44, 0, 0]); const WM = FORM.join([{ geo: FORM.tube(wp, u => 15 * Math.pow(Math.sin(Math.PI * Math.min(.985, .03 + .955 * u)), .45) * (1 - .35 * u * u), { sides: 9 }), col: [.80, .76, .68], mat: [.22, 0, 1, 1] }]), worm = new THREE.Group(); L.g.add(worm);
  { const e = new THREE.Mesh(WM, FX.solid(set, { geo: WM, thin: 1.2, wrap: .6, coat: .5, move: '{ float s = p.x * 0.0115 + 2.6 * uT, a = 62.0; float dy = a * sin(s); float sl = a * 0.0115 * cos(s); vec2 nn = normalize(vec2(-sl, 1.0)); p = vec3(p.x * 0.88 + nn.x * p.z, p.y, dy + nn.y * p.z); n = normalize(vec3(n.x + nn.x * n.z, n.y, nn.y * n.z)); }' })); e.frustumCulled = false; e.renderOrder = 2; e.name = 'threadworm'; worm.add(e); }
  const N1 = TRIP.names(L, [['tail', () => [tail.position.x, tail.position.y + 190, tail.position.z], MARK.about - .6, MARK.about + 3.4], ['nematode', () => [worm.position.x, worm.position.y - 160, worm.position.z], MARK.about + .2, MARK.about + 3.4], ['water', [2300, 5200, -1500], MARK.about - 6, MARK.about - 1.5], ['air', [4300, 3300, -900], MARK.about - 4, MARK.about - .8]]);
  return Object.assign(set, N1, { params: { trip_at: 0 }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      if (!L.put(S)) return; f.fog(7, .030); const t = S.trip_at, u = (t - MARK.about) / 5; uTail.value.x = t;
      tail.visible = t > MARK.about - 5 && t < MARK.about + 9; tail.position.set(2300 + 1500 * u, 2150 + 60 * Math.sin(2 * t), -900 + 500 * u); tail.rotation.set(.1, -.45, .12);
      worm.visible = tail.visible; worm.position.set(4700 - 500 * u, 1250, -400 + 60 * u); worm.rotation.set(.3, .5, -.35);
    } });
};
SETS.crumbs.world = { unit: 1e-6, at: WORLD.SITE, when: [[MARK.gone + 1.2, MARK.fly, .6, 0], [MARK.seep - 1.4, 1e4, .6, 0]], lw: [-1.62, -1.90, -7.0, -7.4] };
