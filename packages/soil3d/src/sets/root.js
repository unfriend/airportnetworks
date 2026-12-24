// The wheat's roots in and before the cut, and the hairs on the one that passes our crumb. Unit: a millimetre, round WORLD.SITE. That one's way is fixed (WORLD.rootAt): from the crown down past SITE to its
// tip just under it, where the dividing cell lies. Hairs: 12 micrometres thick, about a millimetre long, none near the tip (they are the youngest there); one of them runs on over our crumb.
// ROOTS.grow: the hairs and the fungus threads, grown in the hall's grid (sets/crumbs.js, HALL; micrometres): each goes its way through the air until it meets a crumb, then lies down on it and runs on along it.
const ROOTS = (() => {
  const { noise, norm, cross, sm } = FORM, S = WORLD.SITE, UM = 1e6;
  // one step after another from p in direction d: { path: [[x, y, z], ...], on: [how far it lies on something, 0 to 1], n: [away from that] }
  function creep(G, A, p, d, n, step, { near = 30, bend = .25, seed = 0, stick = .0, up = 0 } = {}) {
    const E = EARTH, path = [p], on = [0], ns = [[0, 1, 0]]; p = p.slice(); d = norm(d); const h = 90, a = (x, y, z) => E.pick(G, A, x, y, z);
    for (let i = 1; i <= n; i++) {
      d = norm([d[0] + bend * noise(i * .37 + seed, 1.7, seed), d[1] + bend * noise(i * .37 + seed, 5.1, seed) + up, d[2] + bend * noise(i * .37 + seed, 9.3, seed)]);
      const q = p.map((v, c) => v + d[c] * step), g = norm([a(q[0] + h, q[1], q[2]) - a(q[0] - h, q[1], q[2]), a(q[0], q[1] + h, q[2]) - a(q[0], q[1] - h, q[2]), a(q[0], q[1], q[2] + h) - a(q[0], q[1], q[2] - h)]), r = a(q[0], q[1], q[2]); let k = 0;
      if (r < near * 3) { const o = d[0] * g[0] + d[1] * g[1] + d[2] * g[2]; k = sm(near * 3, near, r); if (o < 0) d = norm(d.map((v, c) => v - g[c] * (o * 1.0 + stick) * (.4 + .6 * k))); if (r < near) for (let c = 0; c < 3; c++) q[c] += g[c] * Math.min(step * .6, near - r); }
      p = q; path.push(q); on.push(k); ns.push(g);
    }
    return { path, on, ns };
  }
  // a tube along such a way: tapering, flat where it lies on something
  function pipe(w, r, sides, flat = .5) {
    const g = FORM.tube(w.path, r, { sides, caps: true }), P = g.attributes.position.array; for (let i = 0; i < w.path.length; i++) { const k = flat * w.on[i]; if (k < .02) continue; const n = w.ns[i], c = w.path[i]; for (let j = 0; j < sides; j++) { const o = 3 * (i * sides + j), v = [P[o] - c[0], P[o + 1] - c[1], P[o + 2] - c[2]], h = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; for (let e = 0; e < 3; e++) P[o + e] = c[e] + (v[e] - n[e] * h) * (1 + .5 * k) + n[e] * h * (1 - k); } } g.computeVertexNormals(); return g;
  }
  function* grow(G, A, spots) {
    const R = FORM.rng(23), at = y => HALL.root(y), r0 = WORLD.ROOT_R * UM, hairs = [], sheath = [];
    for (let i = 0; i < 250; i++) {
      const y = -5800 + 11500 * Math.pow(R(), .8), a = 6.2832 * R(), c = at(y), d = [Math.cos(a), .08 + .3 * (R() - .5), Math.sin(a)], young = sm(-6200, -4000, y), len = (600 + 800 * R()) * young + 40; if (d[0] > .72 && Math.abs(y - 600) < 1000) continue;
      const n = Math.max(3, Math.round(len / 100)), p = c.map((v, k) => v + d[k] * r0 * .95), w = creep(G, A, p, d, n, len / n, { near: 10, bend: .22, seed: i * 3.7, up: .01 }), th = 5.4 + 1.6 * R(); hairs.push({ geo: pipe(w, (u, k) => th * (1.35 - .5 * sm(0, .12, u) - .18 * u) * (u > .97 ? .55 : 1) * (1 + .10 * noise(k * .9, i, 2)), 3), k: .85 + .3 * R(), old: sm(-3000, 5000, y) });
      // (the soil that sticks to them)
      for (let k = 1; k < n; k += 1) if (R() < .30 * young) { const q = w.path[k], s = 9 + 34 * R() * R(); sheath.push([q[0] + (R() - .5) * s, q[1] - s * .5, q[2] + (R() - .5) * s, s]); }
      if (i % 24 === 23) yield;
    }
    for (let i = 0; i < 210; i++) { const y = -4600 + 11000 * R(), a = 6.2832 * R(), c = at(y), s = 12 + 52 * R() * R() * R(); sheath.push([c[0] + Math.cos(a) * (r0 + s * .35), y, c[2] + Math.sin(a) * (r0 + s * .35), s]); }
    // the fungus: threads that part, wander across the pores, and run on over what they meet; here and there a drop on one
    const threads = [], drops = []; let left = 13; const run = (p, d, n, th, depth, seed) => {
      const w = creep(G, A, p, d, n, 95, { near: 9, bend: .20, seed, stick: .10 }), K = w.path.length; if (w.path.some(q => Math.hypot(q[0], q[1], q[2]) < 330 || q[2] > 450)) return;   // (they stay in the hall: before it you sit)
      threads.push({ geo: pipe(w, (u, k) => th * (1 - .45 * u) * (1 + .22 * noise(k * .7, seed, 4)), 3, .3), k: .8 + .4 * R() }); if (R() < .35) { const q = w.path[Math.floor(K * (.3 + .6 * R()))]; drops.push([q[0], q[1] - 5, q[2], 9 + 12 * R()]); }
      if (depth < 3) for (let k = 5; k < K - 4; k++) if (R() < .08) { const t = norm(w.path[k + 1].map((v, c) => v - w.path[k - 1][c])), s = norm(cross(t, [R() - .5, R() - .5, R() - .5])), f = .8 + .5 * R(); run(w.path[k], t.map((v, c) => v + s[c] * f), Math.round((K - k) * (.5 + .7 * R())) + 3, th * .82, depth + 1, seed + k * 1.3); k += 4; } };
    for (let i = 0; i < 300 && left > 0; i++) { const s = spots[Math.floor(R() * spots.length)]; if (Math.hypot(s[0] - 1500, s[1] - 1800) > 5200) continue; const n = [s[3], s[4], s[5]], had = threads.length; run([s[0] + n[0] * 12, s[1] + n[1] * 12, s[2] + n[2] * 12], n.map(v => v + .7 * (R() - .5)), 18 + Math.floor(26 * R()), 2.0 + 2.2 * R(), 0, i * 7.7); if (threads.length > had) left--; yield; }
    // written down in the sets' own units: the hairs in millimetres
    const H = FORM.join(hairs.map(h => ({ geo: h.geo, col: [.54 * h.k * (1 - .25 * h.old), .49 * h.k * (1 - .33 * h.old), .385 * h.k * (1 - .42 * h.old)], mat: [.34, 0, 1, 1] }))), a = H.attributes.position.array; for (let i = 0; i < a.length; i++) a[i] *= 1e-3; yield;
    return { hairs: H, threads: FORM.join(threads.map(h => ({ geo: h.geo, col: [.56 * h.k, .52 * h.k, .44 * h.k], mat: [.4, 0, 1, 1] }))), sheath, drops };
  }
  // the roots in the cut's wall (centimetres; sets/ground.js, CUTTING): from the crown down and out, each through the holes it finds, with side roots; they thin out, and none gets past the dark earth
  function* wander(front) {
    const R = FORM.rng(31), T = [];
    const run = (x, y, a, len, r, depth, seed) => { const n = Math.max(4, Math.round(len / (depth ? .34 : .42))), path = [], on = [], ns = []; let X = x, Y = y, d = a; for (let i = 0; i <= n; i++) { { let z = EDGE.face(X, Y) - .55; for (let e = -2; e <= 2; e++) z = Math.max(z, front(X + Math.cos(d) * e * .12, Y + Math.sin(d) * e * .12)); path.push([X, Y, z]); } on.push(0); ns.push([0, 0, 1]); d += (depth ? .42 : .26) * noise(i * .30 + seed, 2, seed) + .08 * noise(i * .8 + seed, 6, seed) + .10 * (a - d) + .12 * (-1.57 - d); X += Math.cos(d) * len / n; Y += Math.sin(d) * len / n; { const h = EDGE.hall(X, Y); if (h < 1.16 && Y > -7) { X = 3.18 + (X - 3.18) * 1.16 / h; Y = -4.35 + (Y + 4.35) * 1.16 / h; } } if (Y < -24.6 + 1.5 * noise(seed, 1, 1)) break; } if (path.length < 3) return;
      // (it lies on the wall and spans its holes; now and then it goes in behind a crumb)
      for (let e = 0; e < 2; e++) { let l = path[0][2]; for (let i = 1; i < path.length - 1; i++) { const c = path[i][2]; path[i][2] = Math.max(c - .02, .25 * l + .5 * c + .25 * path[i + 1][2]); l = c; } } for (let i = 0; i < path.length; i++) path[i][2] += r * .7 - .16 * sm(.45, .7, noise(i * .22, seed, 8)) - (depth || i > 1 ? 0 : i ? .16 : .5) - .10 * sm(path.length - 3, path.length, i);
      T.push({ geo: pipe({ path, on, ns }, (u, k) => r * (1 - .80 * u) * (1 + .12 * noise(k * .8, seed, 1)), depth ? 3 : 4), k: (.8 + .4 * R()) * [1, .80, .62][depth], old: r });
      if (depth < 2) for (let i = 2; i < path.length - 1; i++) if (R() < (depth ? .12 : .42)) { const s = R() < .5 ? -1 : 1; run(path[i][0], path[i][1], d + s * (.7 + .6 * R()), (depth ? 1.2 : 2.6) * (.5 + R()) * sm(-26, -14, path[i][1]) + .4, r * (.34 + .12 * R()), depth + 1, seed + i * 1.9); } };
    const from = [[-3.2, -.6], [-1.6, -.9], [.4, -.8], [2.4, -1.0], [4.8, -.9], [5.9, -2.6], [7.0, -.7], [9.6, -1.1], [12.4, -.8], [16.0, -1.0], [20.0, -.9], [-6.4, -.8], [-10, -1.0]];
    for (let i = 0; i < from.length; i++) { const [x, y] = from[i]; run(x, y - .95, -1.57 + .62 * (R() - .5) + (x < 3 ? .12 : 0), 13 + 11 * R(), .034 + .020 * R(), 0, i * 5.3 + 2); yield; }
    return FORM.join(T.map(t => ({ geo: t.geo, col: [.33 * t.k, .245 * t.k, .150 * t.k], mat: [.6, 0, .7, .75] })));
  }
  return { creep, pipe, grow, wander };
})();
SETS.root = function (K) {
  const { THREE } = K, set = K.newSet('root'), f = FX.of(set), L = TRIP.level(set, SETS.root.world), R = FORM.rng(23), MM = 1000, { SITE, ROOT_R, TIP, rootAt } = WORLD, sm = FORM.sm, uSeep = { value: 0 }, uSkin = { value: 1 };
  const at = p => p.map((v, i) => (v - SITE[i]) * MM), r0 = ROOT_R * MM, y1 = TIP[1], tipL = .55e-3;
  // ---- our root: its skin of long cells, cap at the end
  const ys = []; for (let i = 0; i <= 110; i++) { const u = i / 110; ys.push(u < .35 ? -.006 - .030 * (u / .35) : u < .8 ? -.036 - .0125 * ((u - .35) / .45) : -.0485 + (y1 + .0485) * Math.pow((u - .8) / .2, .75)); }
  const pts = ys.map(y => at(rootAt(y))), radius = (u, i, a) => { const y = ys[i], d = (y - y1) / tipL, end = d < 1 ? Math.sqrt(Math.max(0, 1 - (1 - d) * (1 - d))) : 1, cells = 1 + .035 * Math.cos(a * 11); return r0 * (y > -.03 ? 1 + 3 * sm(-.03, -.006, y) : 1) * end * cells; };
  // (living and pale near its tip, browner and rougher the older it is; a little yellow at the cap)
  const OUR = FORM.join([{ geo: FORM.tube(pts, radius, { sides: 32 }), col: (x, y, z) => { const o = sm(1, 30, y + 3 * FORM.noise(x * 3, y * .8, z * 3)), n = 1 + .10 * FORM.noise(x * 9, y * 2.2, z * 9) - .22 * o * Math.max(0, FORM.noise(x * 6, y * 3, z * 6 + 9)), c = sm(-8.1, -8.75, y); return [[.52, .33, .52], [.465, .24, .44], [.38, .145, .26]].map(q => ((q[0] + (q[1] - q[0]) * o) * (1 - c) + q[2] * c) * n); }, mat: [.40, 0, 1, 1] }]);
  // its cells: long narrow ones in files, each file a soft ridge, walls between them; light that comes through the rim, and the denser strand in the middle showing through
  const SKIN = `{ vec3 tg = normalize(vec3(-vN.z, 1e-4, vN.x)), V0 = normalize(vV); float a = atan(vN.z, vN.x), row = a * 7.00282, id = floor(row), x = fract(row) - 0.5, v = vR.y * 7.6 + 0.37 * id + 0.6 * sin(id * 2.4), pr = max(fwidth(row), 1e-4), px = max(fwidth(vR.y * 7.6), 1e-4), kr = 1.0 - smoothstep(0.22, 0.60, pr), e = abs(fract(v) - 0.5), w = smoothstep(0.5 - 0.025 - px, 0.5, e) * (1.0 - smoothstep(0.25, 0.6, px)), gr = smoothstep(0.26, 0.5, abs(x)), h = fract(sin(id * 12.98 + floor(v) * 78.2) * 43758.5);
    float nv = clamp(dot(m.n, V0), 0.0, 1.0); m.n = normalize(m.n + tg * (x * .30 * kr) + vec3(0.0, (fract(v) - 0.5) * 0.12 * kr, 0.0)); m.col *= 1.0 + kr * (0.10 * (h - 0.5) - 0.13 * gr - 0.16 * w); m.rough += 0.12 * h * kr;
    float r1 = 1.0 - nv; m.emi += m.col * vec3(0.62, 0.52, 0.40) * r1 * r1 * 1.0; m.col *= 1.0 - 0.13 * smoothstep(0.72, 0.98, nv); }`;
  FORM.mesh(set, OUR, FX.solid(set, { geo: OUR, part: uSkin, thin: .22, wrap: .08, coat: .25, grain: { tile: 3, scale: 5, bump: .25, col: .18 }, head: 'varying vec3 vR;', move: 'vR = p;', body: SKIN }), 'skin', 2);
  // ---- the hairs, the soil that sticks to them, the slime round the tip with the cells it sheds
  const HG = HALL.out.hairs; FORM.mesh(set, HG, FX.solid(set, { geo: HG, thin: .5, wrap: .3 }), 'hairs', 2);
  const SH = HALL.out.sheath.filter(p => p[3] > 13).slice(0, 430).map(p => { const k = .75 + .5 * R(), w = R(); return { p: [p[0] * 1e-3, p[1] * 1e-3, p[2] * 1e-3], s: p[3] * 1e-3, q: FORM.turned(R), c: (w < .16 ? [.70, .67, .61] : w < .5 ? [.46, .375, .29] : [.36, .285, .22]).map(v => v * k) }; });
  { const tip = at(TIP), n = 26; for (let i = 0; i < n; i++) { const a = 6.28 * R(), y = tip[1] + .9 * R() * R() - .05, q = at(rootAt(Math.max(TIP[1] + 1e-4, SITE[1] + y / MM))), d = (y - tip[1]) / .55, w = r0 * (d < 1 ? Math.sqrt(Math.max(.02, 1 - (1 - d) * (1 - d))) : 1) + .012 + .02 * R(); SH.push({ p: [q[0] + w * Math.cos(a), y, q[2] + w * Math.sin(a)], s: .012 + .008 * R(), q: FORM.turned(R), c: [.76, .71, .58] }); } }
  const SG = FORM.copies(EARTH.sand(21, { detail: 0, cuts: 9 }), SH); FORM.mesh(set, SG, FX.solid(set, { geo: SG, rough: .6 }), 'sheath', 2);
  { const p = [], n = 22; for (let i = 0; i <= n; i++) p.push(at(rootAt(y1 - 4e-5 + (2.5e-3) * Math.pow(i / n, 1.4)))); const G = FORM.tube(p, (u, i, a) => { const d = 2.5 * Math.pow(u, 1.4) / .55, e = d < 1 ? Math.sqrt(Math.max(.01, 1 - (1 - d) * (1 - d))) : 1; return r0 * e * (1.02 + (.17 + .08 * FORM.noise(i * .4, a * 1.2, 3)) * sm(1, .45, u)); }, { sides: 18 }), J = FORM.join([{ geo: G, col: [.42, .40, .32], mat: [.05, 0, 1, 1] }]); FORM.mesh(set, J, FX.glass(set, { geo: J, rough: .05, cover: .05, edge: .42, shine: 1.5, body: EARTH.SKYLIT }), 'slime', 46); }
  // ---- the hair that runs over our crumb, past SITE, some 45 micrometres to the side and touching the ground behind it: a living tube, its wall clear, a skin of cell sap along it, and grains that stream out on one side and back on the other
  const p0 = at(rootAt(SITE[1] + 1.6e-4)), d0 = FORM.norm([-.20 - p0[0], -.02, -.12 - p0[2]]), out = q => p0.map((v, c) => v + d0[c] * r0 * q), cr = new THREE.CatmullRomCurve3([out(.80), out(1.35), [-.20, .050, -.12], [-.06, .020, -.062], [.05, .010, -.050], [.20, -.012, -.060], [.34, -.045, -.10]].map(v => new THREE.Vector3(...v))), WAY = []; for (let i = 0; i <= 120; i++) { const v = cr.getPoint(i / 120); WAY.push([v.x, v.y, v.z]); }
  const cap = u => (u > .985 ? Math.sqrt(Math.max(.02, 1 - Math.pow((u - .985) / .015, 2))) : 1), wall = (u, i, a) => .0062 * (1 + .25 * sm(.14, 0, u) + 1.6 * sm(.055, .0, u) ** 2) * cap(u) * (1 + .05 * FORM.noise(i * .35, a, 5)), LG = FORM.join([{ geo: FORM.tube(WAY, wall, { sides: 16 }), col: [.50, .47, .38], mat: [.08, 0, 1, 1] }]), sap = []; for (let e = 0; e < 2; e++) sap.push({ geo: FORM.tube(WAY.map((p, i) => { const a = 3.14 * e + .055 * i + .8 * FORM.noise(i * .07, e, 1), q = .0039; return [p[0], p[1] + q * Math.cos(a), p[2] + q * Math.sin(a)]; }), (u, i) => .00075 * (1 + .6 * FORM.noise(i * .3, e, 7)) * cap(u), { sides: 5 }), col: [.30, .27, .19], mat: [.5, 0, .8, .9] }); { const n = 100, k = FORM.stone({ detail: 2, seed: 4, lump: .1, squash: [1.7, .8, .8] }); sap.push({ geo: k, at: WAY[n], s: .0032, col: [.52, .44, .27], mat: [.4, 0, .9, .9] }); }
  const SP = FORM.join(sap); FORM.mesh(set, SP, FX.solid(set, { geo: SP, thin: .5, wrap: .3 }), 'sap', 2); FORM.mesh(set, LG, FX.glass(set, { geo: LG, rough: .08, cover: .20, edge: .80, shine: 1.5, body: 'm.emi = vec3(0.24, 0.215, 0.16);' }), 'live', 46);
  const NG = 70, GR = FX.beads(set, NG, { rough: .4, thin: .5 }), gI = []; for (let i = 0; i < NG; i++) { gI.push({ s: R(), a: 6.28 * R(), r: .0007 + .0007 * R(), v: .8 + .4 * R() }); GR.at.iCol.set(R() < .3 ? [176, 164, 126, 0] : [150, 138, 106, 0], 4 * i); } GR.name = 'stream'; GR.sent(); L.g.add(GR);
  function stream(t) { for (let i = 0; i < NG; i++) { const g = gI[i], u = (((g.s + t * .011 * g.v) % 1) + 1) % 1, out = u < .5, s = (out ? 2 * u : 2 - 2 * u) * 117, k = Math.min(119, s | 0), f = s - k, a = WAY[k], b = WAY[k + 1], w = (out ? 0 : 3.14) + .055 * s + .5 * Math.sin(g.a), o = 4 * i; GR.at.iPos[o] = a[0] + (b[0] - a[0]) * f; GR.at.iPos[o + 1] = a[1] + (b[1] - a[1]) * f + .0036 * Math.cos(w); GR.at.iPos[o + 2] = a[2] + (b[2] - a[2]) * f + .0036 * Math.sin(w); GR.at.iPos[o + 3] = g.r; } GR.sent(); }
  // ---- the roots of the other plants along the trench: each its own tuft
  const OT = []; const run = (a, b, bend, r, s, sides) => { const n = sides > 3 ? 18 : 8, o = []; for (let i = 0; i <= n; i++) { const u = i / n; o.push([a[0] + (b[0] - a[0]) * u + bend * FORM.noise(u * 4, s, 0), a[1] + (b[1] - a[1]) * u, Math.min(b[2] + 1.2, a[2] + (b[2] - a[2]) * Math.pow(u, .5) + bend * .4 * FORM.noise(u * 5, s, 7))]); } return { geo: FORM.tube(o, u => r * (1 - .55 * u), { sides }), col: [.36, .295, .20], mat: [.55, 0, 1, 1] }; };
  const o0 = at([0, 0, 0]);
  for (let k = 0; k < 34; k++) { const px = -1500 + 6300 * (k + .3 * R()) / 34; if (Math.abs(px) < 200) continue; for (let i = 0; i < 5; i++) OT.push(run([o0[0] + px, o0[1] - 6, o0[2] - 30], [o0[0] + px + 240 * (R() - .5), o0[1] - 150 - 330 * R(), o0[2] + 1.6], 90, .4, k * 9 + i, 3)); }
  const TF = FORM.join(OT); FORM.mesh(set, TF, FX.solid(set, { geo: TF, thin: .2, wrap: .3 }), 'tufts', 2);
  // ---- what it lets out
  const N = 150, gl = FX.glow(set, N, { light: .07, fall: 4, uniforms: { uSeep }, head: 'uniform float uSeep;', move: 'float s0 = fract(iPos.x * 91.7 + iPos.y * 53.1), u = clamp(uSeep * 1.7 - 0.7 * s0, 0.0, 1.0); r *= 0.3 + 0.7 * u; light *= u * (0.8 + 0.2 * sin(uT * 0.7 + 9.0 * s0));' });
  for (let i = 0; i < N; i++) { const p = at(rootAt(-.0495 + .0095 * R())), a = 6.28 * R(), q = r0 * (1 + 2.2 * R()); gl.at.iPos.set([p[0] + q * Math.cos(a), p[1], p[2] + q * Math.sin(a), .10 + .26 * R()], 4 * i); gl.at.iCol.set([222, 202, 168, 255], 4 * i); } gl.sent(); gl.name = 'seep'; L.g.add(gl);
  const N1 = TRIP.names(L, [['root', at(rootAt(-.0408)), MARK.clings - 8.5, MARK.clings - 3.5], ['hair', [-.20, .06, -.12], MARK.clings - 6.5, MARK.clings - 2]]);
  return Object.assign(set, N1, { params: { trip_at: 0, root_seep: 0 }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) { if (!L.put(S)) return; f.fog(6, .035); uSeep.value = S.root_seep; uSkin.value = S.trip_at > MARK.graft - 6 && S.trip_at < MARK.seep ? sm(-3.60, -3.20, L.lw) : 1;   // (out of the cell and out through the skin: it closes behind us)
      gl.visible = S.root_seep > .005; for (const e of L.g.children) { const t = S.trip_at, dug = t > MARK.dig - 1 && t < MARK.jars; if (e.name === 'tufts') e.visible = dug; else if (e.name === 'skin') { e.visible = uSkin.value > .004; e.renderOrder = uSkin.value < .999 ? 70 : 2; }   // (while it closes it is laid over the cells' glass, not under it)
        else if (e.name !== 'seep') { const n = e.name, on = t > MARK.gone && !(t > MARK.fly && t < MARK.seep - 2.5); e.visible = on && (n === 'hairs' ? L.w < .0085 : n === 'sheath' ? L.w < .0045 : n === 'slime' ? L.w < .006 && t > MARK.graft : L.w < .0009); } } if (GR.visible) stream(S.trip_at); } });
};
SETS.root.prep = ms => HALL.prep(ms);
SETS.root.heavy = true;
SETS.root.world = { unit: 1e-3, at: WORLD.SITE, when: [[0, MARK.graft - 15, 0, 0], [MARK.graft - .2, 1e4, 0, 0]], lw: [-.1, -.35, -6.2, -6.6] };
