// The miniatures of the story package future (The future, remade): its scenes in small, for its card's icon and its
// stations (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/future/minis.js with the
// kit named below by node tools/lowpoly/build.mjs; the harness (tools/lowpoly/harness-a.html?pkg=future) shows them.
// kit: a
  const GOLD = '#ffb43b', WARM = '#ffe2ae', INK = '#1a1626', TINTS = ['#ffb43b', '#8fd0b0', '#e58a7a', '#9fb4f0', '#e9cf8a'];
  // a little network round a point: knots of beads on threads, front knots first
  function knots(b, C, R, r, o) {
    const P = [C], put = (p, c, s) => { b.add('glow', octa(s, p), c); P.push(p); return p; };
    b.add('glow', ico(o.big, C), WARM);
    for (let k = 0; k < o.arms; k++) {
      const a = k * 2.39996 + 0.5, y = 0.75 - 1.5 * (k + 0.5) / o.arms, s = Math.sqrt(1 - y * y), d = [s * Math.cos(a), y, s * Math.sin(a) * (o.flat || 1)], c = TINTS[k % 5];
      const m = put(add3(C, mul3(d, R * 0.5)), mix(c, WARM, 0.5), o.dot), t = add3(C, mul3(d, R * 0.9));
      b.add('glow', rod(C, m, o.w, o.w, 3), mix(c, WARM, 0.3).multiplyScalar(0.6));
      for (let i = 0; i < o.leaves; i++) { const q = put(add3(t, mul3(unit(r), R * 0.2)), c, o.dot); b.add('glow', rod(m, q, o.w, o.w, 3), mix(c, '#000000', 0.35)); }
    }
  }

  add('future.mac', 'The computer', 'The computer of the second chapter: a cream case with a handle, a slot and a keyboard, and on its screen the network its own parts make.', b => {
    const r = rng(4), CASE = '#e3dac4', SHADE = '#cfc4aa', out = (w, h, c) => { const p = []; for (const [x, y, a] of [[w - c, h - c, 0], [c - w, h - c, 1], [c - w, c - h, 2], [w - c, c - h, 3]]) for (let i = 0; i <= 2; i++) { const t = (a + i / 2) * Math.PI / 2; p.push([x + c * Math.cos(t), y + c * Math.sin(t)]); } return p; };
    b.add('solid', at(extrude(out(0.31, 0.38, 0.035), 0.5, { bt: 0.012, bs: 0.012, k: 1 }), [0, 0.46, -0.30]), CASE);
    b.add('solid', box(0.56, 0.06, 0.46, [0, 0.05, -0.05]), SHADE);
    // the screen in its frame, a dark glass with the network in it
    b.add('solid', at(extrude(out(0.245, 0.195, 0.03), 0.012, { hole: 0, bt: 0.004, bs: -0.004 }), [0, 0.575, 0.205]), SHADE);
    b.add('shiny', at(extrude(out(0.215, 0.165, 0.03), 0.006), [0, 0.575, 0.222]), INK);
    knots(b, [0, 0.575, 0.245], 0.155, r, { arms: 6, leaves: 3, big: 0.021, dot: 0.0125, w: 0.0036, flat: 0.12 });
    // the slot, a lamp, the handle's hollow, the vents
    b.add('solid', box(0.19, 0.014, 0.012, [0.1, 0.235, 0.216]), '#4b4336'); b.add('glow', box(0.022, 0.012, 0.012, [-0.19, 0.235, 0.216]), GOLD);
    b.add('solid', box(0.26, 0.02, 0.11, [0, 0.848, -0.12]), '#a89d84');
    for (let i = 0; i < 5; i++) b.add('solid', box(0.006, 0.012, 0.2, [-0.16 + 0.08 * i, 0.853, 0.08]), '#a89d84');
    // the keyboard, its keys in four rows, and the lead to it
    b.add('solid', at(extrude(out(0.31, 0.1, 0.02), 0.035, { bt: 0.006, bs: 0.006, k: 1 }), [0, 0.03, 0.42], [-Math.PI / 2 + 0.1, 0, 0]), CASE);
    for (let j = 0; j < 4; j++) { const n = j === 3 ? 3 : 10, w = j === 3 ? [0.1, 0.24, 0.1] : null; for (let i = 0; i < n; i++) { const x = w ? [-0.2, 0, 0.2][i] : -0.25 + 0.0555 * i; b.add('solid', box(w ? w[i] : 0.044, 0.02, 0.032, [x, 0.088 - 0.0045 * j, 0.352 + 0.044 * j], [0.1, 0, 0]), (i * 7 + j * 3) % 13 ? '#f1ead9' : '#d9cdb2'); } }
  });

  add('future.web', 'The wired Earth', 'The Earth at night: towns lit, cables between them over the sea, and one long friendship over the curve.', b => {
    const r = rng(9), R = 0.42, C = [0, 0.46, 0], ll = (la, lo, h) => { const a = la * Math.PI / 180, o = (lo - 20) * Math.PI / 180, k = R + (h || 0); return add3(C, [k * Math.cos(a) * Math.sin(o), k * Math.sin(a), k * Math.cos(a) * Math.cos(o)]); };
    // land by a coarse table of boxes of latitude and longitude: enough to read Europe, Africa and Arabia, the Americas' edge
    const LAND = [[36, 44, -10, 4], [43, 50, -5, 20], [50, 60, 5, 60], [58, 71, 5, 30], [38, 50, 14, 45], [50, 59, -6, 1], [5, 36, -16, 34], [-34, 6, 9, 41], [2, 12, 34, 51], [13, 32, 34, 58], [30, 75, 40, 140], [8, 32, 68, 90], [-55, 10, -80, -36], [28, 70, -125, -65], [-38, -12, 114, 153]];
    const land = (x, y, z) => { const v = mul3(add3([x, y, z], mul3(C, -1)), 1 / R), la = Math.asin(Math.max(-1, Math.min(1, v[1]))) * 57.3, lo = Math.atan2(v[0], v[2]) * 57.3 + 20; return LAND.some(q => la > q[0] && la < q[1] && lo > q[2] && lo < q[3]); };
    b.add('shiny', sph(R, 22, 12, C), (x, y, z) => (land(x, y, z) ? '#3a4636' : '#14294d'));
      const T = [[51.5, 0], [48.9, 2.4], [40.4, -3.7], [38.7, -9.1], [41.9, 12.5], [30, 31.2], [6.5, 3.4], [-33.9, 18.4], [52.5, 13.4], [59.3, 18], [41, 29], [36.8, 10.2], [14.7, -17.4], [-1.3, 36.8], [25.2, 55.3], [55.8, 37.6], [48.2, 16.4], [-26, 28], [9, 38.7], [43.3, 5.4]];
    for (const [la, lo] of T) b.add('glow', octa(0.0135, ll(la, lo, 0.004)), WARM);
    for (let i = 0; i < 24; i++) { const [la, lo] = T[Math.floor(r() * T.length)], p = [la + 9 * (r() - 0.5), lo + 12 * (r() - 0.5)]; b.add('glow', octa(0.006, ll(p[0], p[1], 0.002)), GOLD); }
    const arc = (a, c, h, w, k, n) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, q = norm3(add3(mul3(add3(ll(a[0], a[1]), mul3(C, -1)), 1 - t), mul3(add3(ll(c[0], c[1]), mul3(C, -1)), t))); p.push(add3(C, mul3(q, R + 0.004 + h * Math.sin(Math.PI * t)))); } for (let i = 0; i < n; i++) b.add('glow', rod(p[i], p[i + 1], w, w, 3), k); };
    for (const [i, j] of [[3, 12], [12, 6], [6, 7], [19, 11], [19, 5], [5, 14], [3, 0], [4, 10], [18, 14], [13, 7]]) arc(T[i], T[j], 0.012, 0.0032, GOLD, 4);
    arc(T[0], T[14], 0.13, 0.0042, WARM, 9); arc(T[3], T[7], 0.17, 0.0042, WARM, 9);
  });

  add('future.dna', 'DNA', 'The double helix: two threads wound round each other, a plate for every pair of letters.', b => {
    const N = 22, H = 0.92, R = 0.17, at2 = (i, s) => { const a = i * 0.6 + s, k = i / (N - 1); return [R * Math.cos(a), 0.04 + H * k, R * Math.sin(a)]; }, st = s => Array.from({ length: N }, (_, i) => at2(i, s));
    b.add('soft', tube(st(0), 40, 0.031, 5), '#f0a43a'); b.add('soft', tube(st(2.5), 40, 0.031, 5), '#eadbc4');
    for (let i = 0; i < N; i++) { const p = at2(i, 0), q = at2(i, 2.5), m = mul3(add3(p, q), 0.5), g = i % 5 === 1 || i % 7 === 3; b.add('soft', rod(p, m, 0.021, 0.021, 4), g ? '#c9b48a' : '#7f9cc0'); b.add('soft', rod(m, q, 0.021, 0.021, 4), g ? '#9fb39a' : '#a9bfd6'); }
  });

  add('future.atp', 'The machine', 'ATP synthase, a machine of thirteen kinds of protein: the ring that turns in the membrane, the shaft, the six-part head and the arm that holds it still.', b => {
    const r = rng(3), blob = (p, s, c, n) => { b.add('solid', sph(1, 7, 5, p, s), c); for (let i = 0; i < n; i++) { const d = unit(r); b.add('solid', sph(1, 5, 4, add3(p, [d[0] * s[0] * 0.55, d[1] * s[1] * 0.55, d[2] * s[2] * 0.55]), mul3(s, 0.62)), mix(c, '#ffffff', 0.05 + 0.1 * r())); } };
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = 0.095 * Math.cos(a), z = 0.095 * Math.sin(a); b.add('solid', rod([x, 0.02, z], [x, 0.27, z], 0.038, 0.038, 6, false), i % 2 ? '#d98a3c' : '#e6a357'); }
    blob([0, 0.40, 0], [0.036, 0.17, 0.036], '#c86a52', 0);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; blob([0.125 * Math.cos(a), 0.70, 0.125 * Math.sin(a)], [0.088, 0.165, 0.088], i % 2 ? '#7fae9c' : '#c9b27c', 2); }
    blob([0.04, 0.9, 0], [0.07, 0.05, 0.07], '#b48ec0', 0);
    b.add('solid', sph(1, 7, 5, [0.2, 0.15, 0], [0.075, 0.13, 0.085]), '#8a7fb8');
    b.add('solid', tube([[0.2, 0.2, 0], [0.27, 0.45, 0.02], [0.255, 0.72, 0], [0.1, 0.92, 0]], 12, 0.024, 5), '#9d8fce');
  });

  add('future.city', 'The city of proteins', 'The interactome as a city at dusk: every building a protein, the busiest the tallest, streets lit between them.', b => {
    const r = rng(12), G = 0.03, H = [];
    b.add('solid', cyl(0.49, 0.46, 0.04, 20, [0, 0.01, 0]), '#23304a');
    for (let q = 0; q < 6; q++) { const a = q * 1.0472 + 0.2, D = q ? 0.29 : 0, c = [D * Math.cos(a), D * Math.sin(a)], n = q ? 6 : 11; for (let i = 0; i < n; i++) { const d = 0.022 + 0.10 * Math.sqrt((i + 0.4) / n), t = i * 2.39996; H.push([c[0] + d * Math.cos(t), c[1] + d * Math.sin(t), q, (q ? 0.21 : 0.62) * Math.pow(q ? 0.74 : 0.78, i) + 0.05 + 0.03 * r()]); } }
    for (const [x, z, q, h] of H) { const w = 0.042 + 0.014 * r(), c = mix(q ? TINTS[q % 5] : '#e8d3ab', '#5b5670', 0.45); b.add('solid', box(w, h, w, [x, G + h / 2, z], [0, x * 3, 0]), c); if (h > 0.19) { b.add('solid', box(w * 0.55, 0.03, w * 0.55, [x, G + h + 0.015, z], [0, x * 3, 0]), c); b.add('glow', box(w * 1.03, h * 0.10, w * 0.5, [x, G + h * 0.62, z], [0, x * 3, 0]), GOLD); } }
    for (let q = 1; q < 6; q++) { const a = q * 1.0472 + 0.2, a2 = (q % 5 + 1) * 1.0472 + 0.2, p = [0.29 * Math.cos(a), G + 0.006, 0.29 * Math.sin(a)]; b.add('glow', rod([0, G + 0.006, 0], p, 0.007, 0.005, 4), GOLD); if (q < 5) b.add('glow', rod(p, [0.29 * Math.cos(a2), G + 0.006, 0.29 * Math.sin(a2)], 0.004, 0.004, 3), '#c98a3a'); }
  });

  add('future.crowd', 'One in twenty-seven', 'A crowd on a square, one person in it lit: one in twenty-seven of us lives with a rare disease.', b => {
    const r = rng(8), COAT = ['#6d5a48', '#3f5068', '#7a8794', '#a9977c', '#57684e', '#8c4a3c', '#c2b8a6', '#2f3647'], SKIN = ['#8a5a3c', '#e0b08c', '#c68e66', '#5d3b28'], HAIR = ['#2a201a', '#6b4a2e', '#cfc6ba', '#15120f'];
    b.add('solid', cyl(0.49, 0.47, 0.03, 18, [0, 0, 0]), '#5c5a66');
    b.add('glow', disc(0.13, 12, [0, 0.0165, 0], [-Math.PI / 2, 0, 0]), '#b02f6c');
    let n = 0;
    for (let i = 0; i < 60 && n < 27; i++) {
      const me = n === 0, a = i * 2.39996, d = me ? 0 : 0.12 + 0.33 * Math.sqrt(i / 38), f = ((a + 0.35) % 6.2832) / 1.5708;
      if (d > 0.46) break; if (!me && d < 0.34 && f > 0.35 && f < 1.55) continue;   // (nobody in front of her)
      const x = d * Math.cos(a), z = d * Math.sin(a), t = 6.28 * r(), k = 0.9 + 0.2 * r(), c = me ? '#ff5fa8' : COAT[n % 8], y = 0.015, K = me ? 'glow' : 'solid', p = (u, v, w) => [x + k * (u * Math.cos(t) + w * Math.sin(t)), y + k * v, z + k * (w * Math.cos(t) - u * Math.sin(t))];
      b.add(K, at(rod([0, 0, 0], [0, 0.12 * k, 0], 0.024 * k, 0.027 * k, 4), p(0, 0, 0), [0, t, 0], [1, 1, 0.7]), me ? '#c43a7e' : '#2b2d36');
      b.add(K, rod(p(0, 0.10, 0), p(0, 0.225, 0), 0.032, 0.025, 4, false), c);
      b.add('solid', octa(0.024 * k, p(0, 0.262, 0), [0.9, 1.15, 0.9]), SKIN[n % 4]); b.add('solid', octa(0.024 * k, p(0, 0.272, -0.006), [1, 0.9, 1]), HAIR[(n * 3) % 4]);
      n++;
    }
  });

  tris({ 'future.mac': 1196, 'future.web': 1184, 'future.dna': 1152, 'future.atp': 1176, 'future.city': 1044, 'future.crowd': 1164 });
