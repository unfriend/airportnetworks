// Two qubits as two needles in balls of glass: up is 0, down is 1, and two of them spell a letter. Tilted, they hold a mix of all four, and every reading makes them jump to one letter;
// a marble in that letter's colour drops into its tube.
//   needles_a1, needles_a2   how far each needle leans, 0 (up) to 1 (down); needles_n: how many readings have been made (up to READS): in between the needles jump and swing back
//   needles_tubes 0 to 1: the four tubes are there
SETS.needles = function (K) {
  const { clamp } = K, set = K.newSet('needles'), G = new THREE.Group(), READS = 40, R = .40, X = [-.52, .52], Y = .40, sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)), Q4 = THREE.Quaternion, V3 = THREE.Vector3; set.group.add(G);
  // what the two hold: where the story's rule takes an A after .45 swaps a letter; each needle leans by how likely it is to be read as 1
  const mix = Array.from(MMATH.path(MMATH.DEFAULT, 0, MMATH.POINTS[1])), one = [mix[2] + mix[3], mix[1] + mix[3]], lean = one.map(p => 2 * Math.asin(Math.sqrt(p)) / Math.PI), read = []; for (let i = 0; i < READS; i++) read.push(MMATH.sample(mix, 5, i));
  const B = FORGE.make();   // what stands still
  B.use('walnut').at(0, -.60, .22, -Math.PI / 2, 0, 0); { const w = 1.36, d = .74, r = .16, o = []; for (const [cx, cy, a0] of [[w - r, d - r, 0], [-w + r, d - r, 1], [-w + r, -d + r, 2], [w - r, -d + r, 3]]) for (let k = 0; k <= 8; k++) { const a = (a0 + k / 8) * Math.PI / 2; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } B.extrude(o, [], .09, .014); }
  for (const x of X) {
    B.use('brass').at(x, 0, 0).lathe([[1e-5, -.555], [.19, -.555], [.19, -.535], [.165, -.520], [.10, -.505], [.040, -.47], [.026, -.40], [.026, -.20], [.040, -.17], [.040, -.15], [.028, -.13], [.036, -.095], [.115, -.060], [.14, -.045], [.14, -.030], [.10, -.028], [1e-5, -.02]], 56);
    B.at(x, Y, 0, Math.PI / 2, 0, 0).ring(R + .022, .012, 110, .016); B.at(x, Y, 0).ring(R + .022, .009, 110, .010);
    B.at(x, Y + R + .030, 0).lathe([[1e-5, .10], [.020, .095], [.026, .075], [.018, .058], [.022, .046], [.050, .034], [.056, .010], [.034, -.012], [1e-5, -.014]], 32); B.at(x, Y - R - .022, 0).lathe([[1e-5, .012], [.05, .008], [.062, -.012], [.05, -.03], [1e-5, -.03]], 32);
    B.use('steel').at().bar([x, Y, -R - .012], [x, Y, -.02], .0075, 14);   // (its axle comes from behind: nothing in front that could be taken for a second needle)

    for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, L = k % 18 === 0 ? .05 : k % 6 === 0 ? .032 : .018, r = R - .012; B.use(k % 6 ? 'steel' : 'brass').at(x + (r - L / 2) * Math.sin(a), Y + (r - L / 2) * Math.cos(a), -.0, 0, 0, -a).box(k % 18 ? .003 : .007, L, .003, .0008); }
  }
  // the four tubes' feet and collars, in front
  const TX = [-.66, -.22, .22, .66], TZ = .66, TR = .062, TH = .66, T0 = -.545, tubes = FORGE.make(); for (const x of TX) { tubes.use('brass').at(x, 0, TZ).lathe([[1e-5, T0 - .012], [.105, T0 - .012], [.105, T0 + .004], [.088, T0 + .016], [TR + .012, T0 + .022], [TR + .012, T0 + .060], [TR + .003, T0 + .064], [TR + .001, T0 + .02], [1e-5, T0 + .02]], 44); tubes.at(x, T0 + TH, TZ).lathe([[TR + .001, -.022], [TR + .012, -.022], [TR + .016, -.006], [TR + .030, .016], [TR + .026, .020], [TR + .006, .006], [TR + .001, -.022]], 44); }
  const SH = []; for (const x of X) SH.push([x, -.22, x, -.22, .17, .05, .92], [x, -.22, x, -.22, .12, .28, .50], [x + .06, -.26, x + .62, -.74, .03, .05, .58, 1], [x + .67, -.775, x + .67, -.775, .28, .16, .62]); for (const x of TX) SH.push([x, TZ - .22, x, TZ - .22, .095, .035, .92], [x + .03, TZ - .245, x + .46, TZ - .60, .045, .05, .50, 1], [x - .025, TZ - .015, x + .05, TZ - .015, .028, .030, .80]);
  FORGE.mesh(set, B, { parent: G, name: 'stand', shade: SH }); const tb = new THREE.Group(); G.add(tb); FORGE.mesh(set, tubes, { parent: tb, name: 'tubes' });
  // the needles: an ivory arrow, a brass boss, a round counterweight
  const ND = FORGE.make(); ND.use('blue').at(0, 0, 0).extrude([[-.012, -.02], [.012, -.02], [.0065, .235], [.034, .225], [0, R - .035], [-.034, .225], [-.0065, .235]], [], .010, .003); ND.extrude([[-.007, -.16], [.007, -.16], [.011, -.01], [-.011, -.01]], [], .008, .002); ND.use('blue').at(0, -.165, 0, Math.PI / 2, 0, 0).lathe([[1e-5, -.006], [.012, -.006], [.015, -.003], [.015, .003], [.012, .006], [1e-5, .006]], 24); ND.use('brass'); ND.at(0, 0, 0, Math.PI / 2, 0, 0).lathe([[1e-5, -.022], [.018, -.022], [.030, -.012], [.030, .012], [.018, .022], [1e-5, .022]], 32); ND.use('ruby').at(0, 0, .022).ball(.010, 8);
  const nd = FORGE.mesh(set, ND, { copies: 2, parent: G, name: 'needles' });
  const shell = r => new THREE.SphereGeometry(r, 64, 40), ball = shell(R); { const n = ball.attributes.position.count; ball.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(3 * n), 3)); ball.setAttribute('aUv', ball.attributes.uv); } for (const x of X) for (const m of FORGE.glass(set, ball, { parent: G, shine: .34 })) m.position.set(x, Y, 0);
  { const pts = [[TR, 0], [TR, TH - .03]], g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 48), n = g.attributes.position.count; g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(3 * n), 3)); g.setAttribute('aUv', g.attributes.uv); for (const x of TX) for (const m of FORGE.glass(set, g, { parent: tb })) m.position.set(x, T0 + .02, TZ); }
  // the marbles: each falls out of the light between the needles into its letter's tube and lies on those before it
  const MR = .0295, MD = TR - MR - .001, DY = Math.sqrt(4 * MR * MR - 3 * MD * MD) * .60, cnt = [0, 0, 0, 0], rest = read.map(l => { const k = cnt[l]++, a = k * 2.0944 + (k % 2) * .3; return new V3(TX[l] + MD * Math.cos(a), T0 + .024 + MR + k * DY, TZ + MD * Math.sin(a)); });
  const ballA = new Float32Array(4 * READS), tint = new Uint8Array(4 * READS), light = new Uint8Array(2 * READS).fill(235); read.forEach((l, i) => { const c = LK.rgb(ATOM.LCOL[l]); tint.set([...c.map(v => Math.round(Math.sqrt(v) * 255)), 0], 4 * i); }); const mb = LK.balls(set, { ball: ballA, tint, light }); tb.add(mb);
  // the letters at the tubes' feet, as the molecules they are, and the flash of a reading
  const LU = .115, let4 = ATOM.nuc(set, 4, { nm: LU, parent: tb, fresh: '#9aa4b8', old: '#747f97' }), names = LK.inks(set, { n: 4, text: ['A', 'C', 'G', 'T'], h: .042, near: .05 }, tb), cb = new V3(), lq = new Q4().setFromEuler(new THREE.Euler(0, 0, -1.15)), fl = LK.glows(set, { n: 3, size: 1, min: 2, core: .5, parent: G });
  for (let i = 0; i < 4; i++) let4.put(i, i, (TX[i] + .01) / LU, (T0 + .012) / LU, (TZ + .215) / LU, lq, 1, .8, 0, .6, 1); let4.done(); const names4 = () => { for (let i = 0; i < 4; i++) { cb.set(-.055, i % 2 ? .36 : .27, 0).applyQuaternion(lq); names.put(i, i, TX[i] + .01 + cb.x * LU, T0 + .012 + cb.y * LU, TZ + .215 + cb.z * LU, 1); } names.done(); }; names4();
  const signs = LK.signs(set, { list: X.flatMap(x => [['0', [x + .15, Y + R + .055, 0], 0], ['1', [x + .15, Y - R - .055, 0], 0]]), h: .16, col: '#dfe6f2' }, G);
  const q = new Q4(), zA = new V3(0, 0, 1), ang = [0, 0], bit = [0, 0]; set.uHz.value.set(4, .2, .4, 0);
  return Object.assign(set, { centres: X.map(x => [x, Y, 0]), R, tubesAt: TX.map(x => [x, T0 + TH / 2, TZ]), mix, read, counts: cnt, READS, lean,
    params: { needles_a: 0, needles_a1: lean[0], needles_a2: lean[1], needles_n: 0, needles_tubes: 1 },
    update(S, t) {
      const n = clamp(S.needles_n, 0, READS), i = Math.min(Math.floor(n), READS - 1), f = n - i, run = n > 0 && n < READS, calm = 1 - .72 * sm((n - 5) / 4), jump = run ? calm * sm(f / .07) * (1 - sm((f - .52) / .40)) : 0, l = read[i]; bit[0] = l >> 1; bit[1] = l & 1;
      for (let k = 0; k < 2; k++) { const base = k ? S.needles_a2 : S.needles_a1, sw = run && f > .52 ? .10 * Math.exp(-(f - .52) * 9) * Math.sin((f - .52) * 46) : 0, over = run && f < .5 ? .05 * Math.exp(-f * 22) * Math.sin(f * 70) : 0; ang[k] = base + (bit[k] - base) * jump + sw * (1 - jump) + over + .006 * Math.sin(t * (1.3 + .4 * k) + k * 2) * (1 - jump) * clamp(Math.min(base, 1 - base) * 6, 0, 1); q.setFromAxisAngle(zA, (k ? 1 : -1) * Math.PI * ang[k]); nd.put(k, X[k], Y, 0, q); fl.put(k, X[k], Y, .05, run ? .55 * calm * calm * Math.exp(-f * 9) : 0, .9); }
      nd.done(); fl.put(2, 0, Y, .1, 0, 1); fl.done();
      for (let k = 0; k < READS; k++) { const e = (n - k - .06) / .62, r = rest[k], j = 4 * k; if (e <= 0) { ballA[j + 3] = 0; continue; } ballA[j + 3] = MR; const top = T0 + TH + .02, m = clamp(e, 0, 1); if (m >= 1) { ballA[j] = r.x; ballA[j + 1] = r.y; ballA[j + 2] = r.z; continue; } const a = m / .55; if (a < 1) { const h = a * (2 - a); ballA[j] = r.x * h; ballA[j + 1] = Y - .05 + (top + .02 - Y + .05) * a * a + .22 * a * (1 - a); ballA[j + 2] = .10 + (r.z - .10) * h; } else { const b = (m - .55) / .45; ballA[j] = r.x; ballA[j + 1] = top + .02 + (r.y - top - .02) * b * b; ballA[j + 2] = r.z; } }
      mb.geometry.attributes.aBall.needsUpdate = true; const tv = clamp(S.needles_tubes, 0, 1); tb.visible = tv > .01; if (tb.visible) names.done(); tb.position.y = -.9 * (1 - sm(tv)); signs.on(0, 1); signs.on(1, 1); signs.on(2, 1); signs.on(3, 1);
    },
    anchors: { n1: [X[0], Y + R + .32, 0], n2: [X[1], Y + R + .32, 0], tubes: [0, T0 + TH + .36, TZ], A: [TX[0], T0 + TH + .30, TZ], C: [TX[1], T0 + TH + .30, TZ], G: [TX[2], T0 + TH + .30, TZ], T: [TX[3], T0 + TH + .30, TZ], word: [0, Y + R + .30, 0] },
    cam: { default: [-14, 14, 3.7, 0, .10, .1], close: [-10, 6, 2.75, -.06, .42, 0], one: [-16, 8, 2.15, X[0] + .10, .40, 0], tubes: [10, 20, 2.6, 0, -.05, .4] },
    controls: [{ key: 'let', label: 'The needles hold', options: [['0', 'A'], ['1', 'C'], ['2', 'G'], ['3', 'T'], ['mix', 'A mix']] }, { key: 'n', label: 'Read it', options: [['0', 'Not yet'], ['1', 'Once'], ['40', '40 times']] }],
    explore(c) { const m = c.let === 'mix', l = +c.let; return { needles_a1: m ? lean[0] : l >> 1, needles_a2: m ? lean[1] : l & 1, needles_n: m ? +c.n : 0, needles_tubes: 1 }; },
  });
};
SETS.needles.prep = () => LK.need('atoms') && LK.font();
