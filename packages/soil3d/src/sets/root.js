// The wheat's roots in and before the cut, and the hairs on the one that passes our crumb. Unit: a millimetre, round WORLD.SITE. That one's way is fixed (WORLD.rootAt): from the crown down past SITE to its
// tip just under it, where the dividing cell lies. Hairs: 12 micrometres thick, about a millimetre long, none near the tip (they are the youngest there); one of them runs on over our crumb.
//   root_seep   0 to 1: what the new wheat's root lets out, a faint green-gold haze round it (drawn, not measured)
SETS.root = function (K) {
  const { THREE } = K, set = K.newSet('root'), f = FX.of(set), L = TRIP.level(set, SETS.root.world), R = FORM.rng(23), MM = 1000, { SITE, ROOT_R, TIP, rootAt } = WORLD, sm = FORM.sm, uSeep = { value: 0 }, uSkin = { value: 1 };
  const at = p => p.map((v, i) => (v - SITE[i]) * MM), r0 = ROOT_R * MM, y1 = TIP[1], tipL = .55e-3;
  // ---- our root: its skin of long cells, cap at the end
  const ys = []; for (let i = 0; i <= 110; i++) { const u = i / 110; ys.push(u < .35 ? -.006 - .030 * (u / .35) : u < .8 ? -.036 - .0125 * ((u - .35) / .45) : -.0485 + (y1 + .0485) * Math.pow((u - .8) / .2, .75)); }
  const pts = ys.map(y => at(rootAt(y))), radius = (u, i, a) => { const y = ys[i], d = (y - y1) / tipL, end = d < 1 ? Math.sqrt(Math.max(0, 1 - (1 - d) * (1 - d))) : 1, cells = 1 + .035 * Math.cos(a * 11); return r0 * (y > -.03 ? 1 + 3 * sm(-.03, -.006, y) : 1) * end * cells; };
  const OUR = FORM.join([{ geo: FORM.tube(pts, radius, { sides: 32 }), col: (x, y) => { const k = 1 - .25 * sm(12, 34, y); return [.50 * k, .43 * k, .31 * k]; }, mat: [.42, 0, 1, 1] }]);
  const SKIN = '{ float a = atan(vN.z, vN.x), row = a * 11.0 / 6.28318 * 2.0, id = floor(row), v = vR.y * 6.5 + 0.37 * id; vec2 e = vec2(abs(fract(row) - 0.5), abs(fract(v) - 0.5)); float px = max(fwidth(vR.y * 6.5), 1e-4), k = smoothstep(0.36, 0.5, e.x) * 0.6 + smoothstep(0.5 - 0.02 - px, 0.5, e.y) * 0.5 * smoothstep(0.5, 0.1, px); m.col *= 1.0 - 0.38 * k; m.rough += 0.2 * k; }';
  FORM.mesh(set, OUR, FX.solid(set, { geo: OUR, part: uSkin, thin: .45, wrap: .45, grain: { tile: 3, scale: 5, bump: .4, col: .25 }, head: 'varying vec3 vR;', move: 'vR = p;', body: SKIN }), 'skin', 2);
  // ---- the hairs
  const hair = (o, dir, len, r, bend, sides, n) => { const q = [], s = R() * 99; for (let i = 0; i <= n; i++) { const u = i / n; q.push([0, 1, 2].map(c => o[c] + dir[c] * len * u + bend * u * u * FORM.noise(u * 2.3 + s, c * 7, s))); } return FORM.tube(q, (u, i) => r * (u > .93 ? Math.sqrt(Math.max(.02, 1 - Math.pow((u - .93) / .07, 2))) : 1) * (1 + .5 * Math.exp(-u * 30)), { sides, caps: true }); };
  const HR = []; for (let i = 0; i < 210; i++) { const y = -.0478 + .0115 * Math.pow(R(), .8), a = 6.28318 * R(), p = at(rootAt(y)), d = FORM.norm([Math.cos(a), .10 + .35 * (R() - .5), Math.sin(a)]), len = (1.25 * R() * .6 + .65) * sm(-.0482, -.0462, y) + .03; if (d[0] > .72 && Math.abs(y + .0414) < .0010) continue; HR.push({ geo: hair(p.map((v, c) => v + d[c] * r0 * .94), d, len, .0062, .28, 3, 6), col: [.56, .51, .40], mat: [.30, 0, 1, 1] }); }
  // the one that runs over our crumb, past SITE, some 45 micrometres to the side and touching the ground behind it
  { const p = at(rootAt(SITE[1] + 1.6e-4)), d0 = FORM.norm([1, .05, .12]), a = p.map((v, c) => v + d0[c] * r0 * .94), q = [a, [-.42, .11, -.30], [-.20, .050, -.12], [-.06, .020, -.062], [.05, .010, -.050], [.20, -.012, -.060], [.34, -.045, -.10]], c = []; const cr = new THREE.CatmullRomCurve3(q.map(v => new THREE.Vector3(...v))); for (let i = 0; i <= 60; i++) { const v = cr.getPoint(i / 60); c.push([v.x, v.y, v.z]); } HR.push({ geo: FORM.tube(c, u => .0062 * (u > .97 ? Math.sqrt(Math.max(.02, 1 - Math.pow((u - .97) / .03, 2))) : 1), { sides: 14 }), col: [.56, .51, .40], mat: [.28, 0, 1, 1] }); }
  const HG = FORM.join(HR); FORM.mesh(set, HG, FX.solid(set, { geo: HG, thin: .5, wrap: .5 }), 'hairs', 2);
  // ---- the other roots in the cut and before it
  const OT = []; const run = (a, b, bend, r, s, sides) => { const n = sides > 3 ? 18 : 8, o = []; for (let i = 0; i <= n; i++) { const u = i / n; o.push([a[0] + (b[0] - a[0]) * u + bend * FORM.noise(u * 4, s, 0), a[1] + (b[1] - a[1]) * u, Math.min(b[2] + 1.2, a[2] + (b[2] - a[2]) * Math.pow(u, .5) + bend * .4 * FORM.noise(u * 5, s, 7))]); } return { geo: FORM.tube(o, u => r * (1 - .55 * u), { sides }), col: [.36, .295, .20], mat: [.55, 0, 1, 1] }; };
  const o0 = at([0, 0, 0]); for (let i = 0; i < 13; i++) { const x = -260 + 520 * R(), d = -110 - 190 * R(); if (x > 18 && x < 52) continue; OT.push(run([o0[0] + 14 * (R() - .5), o0[1] - 14, o0[2] - 34], [o0[0] + x, o0[1] + d, o0[2] + 1.4], 60, .24 + .14 * R(), i, 5)); }
  const own = OT.length;   // (more plants along the trench: each its own tuft of roots)
  for (let k = 0; k < 34; k++) { const px = -1500 + 6300 * (k + .3 * R()) / 34; if (Math.abs(px) < 200) continue; for (let i = 0; i < 5; i++) OT.push(run([o0[0] + px, o0[1] - 6, o0[2] - 30], [o0[0] + px + 240 * (R() - .5), o0[1] - 150 - 330 * R(), o0[2] + 1.6], 90, .4, k * 9 + i, 3)); }
  const TF = FORM.join(OT.splice(own)); FORM.mesh(set, TF, FX.solid(set, { geo: TF, thin: .2, wrap: .3 }), 'tufts', 2);
  const OG = FORM.join(OT); FORM.mesh(set, OG, FX.solid(set, { geo: OG, thin: .2, wrap: .3 }), 'others', 2);
  // ---- what it lets out
  const N = 150, gl = FX.glow(set, N, { light: .17, fall: 4, uniforms: { uSeep }, head: 'uniform float uSeep;', move: 'float s0 = fract(iPos.x * 91.7 + iPos.y * 53.1), u = clamp(uSeep * 1.7 - 0.7 * s0, 0.0, 1.0); r *= 0.3 + 0.7 * u; light *= u * (0.8 + 0.2 * sin(uT * 0.7 + 9.0 * s0));' });
  for (let i = 0; i < N; i++) { const p = at(rootAt(-.0495 + .0095 * R())), a = 6.28 * R(), q = r0 * (1 + 2.2 * R()); gl.at.iPos.set([p[0] + q * Math.cos(a), p[1], p[2] + q * Math.sin(a), .10 + .26 * R()], 4 * i); gl.at.iCol.set([186, 214, 120, 255], 4 * i); } gl.sent(); gl.name = 'seep'; L.g.add(gl);
  const N1 = TRIP.names(L, [['root', at(rootAt(-.0408)), MARK.clings - 8.5, MARK.clings - 3.5], ['hair', [-.20, .06, -.12], MARK.clings - 6.5, MARK.clings - 2]]);
  return Object.assign(set, N1, { params: { trip_at: 0, root_seep: 0 }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) { if (!L.put(S)) return; f.fog(6, .035); uSeep.value = S.root_seep; uSkin.value = S.trip_at > MARK.graft - 6 && S.trip_at < MARK.seep ? sm(-4.25, -3.75, L.lw) : 1;   // (out of the cell and out through the skin: it closes behind us)
      gl.visible = S.root_seep > .005; for (const e of L.g.children) if (e.name === 'tufts') e.visible = L.w > .05; else if (e.name === 'others') e.visible = L.w > 2e-4 && L.w < .5; else if (e.name === 'hairs') e.visible = L.w < .03; } });
};
SETS.root.world = { unit: 1e-3, at: WORLD.SITE, lw: [-.1, -.35, -6.2, -6.6] };
