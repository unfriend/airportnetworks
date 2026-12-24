// The family tree of a text, made of the text itself: DNA, atom by atom (ATOM). Its trunk is the ancestor's double helix. At every fork the helix opens: each of its two old strands
// goes on into one branch and gets a new partner there. The eight letters of the poster's ancestor (MUT_DATA.fig1) run up every branch over and over; at a swap (MMATH.familyTree: the
// swaps are simulated with the story's rule) the letter changes, and everything above carries the new one. All tips are of today, so they end at one height; a fork stands as high as its
// branches' lengths say (each lineage at its own pace).
//   tree_grow 0 to 1: it grows; tree_mark: how much the swapped letters glow; tree_path 0 to 1: two tips and their way down to the ancestor they share, the rest in the dark; tree_pick: one branch (1 to 14, 0 none)
//   tree_words: the texts at the tips and at the root; tree_abc: the letters' names round the swap that is looked at; tree_mach 0 to 1: a small brass machine sits on every branch; tree_run 0 to 1: one letter goes up from the root through all of them
SETS.tree = function (K) {
  const { clamp } = K, set = K.newSet('tree'), SEED = 237, TR = MMATH.familyTree(SEED), SC = 1.22, U = .0680, TW = ATOM.TWIST, RI = ATOM.RISE * U, V3 = THREE.Vector3, Q4 = THREE.Quaternion, WC = [3, 2, 1, 0], FL = new Q4(1, 0, 0, 0), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x));
  const G = new THREE.Group(); G.position.y = -.14; set.group.add(G); const TOP = Math.max(...TR.nodes.map(n => n.pos[1])), HY = [], kids = i => TR.branches.filter(b => b.from === i), rem = i => { const k = kids(i); return k.length ? k.reduce((s, b) => s + b.len + rem(b.to), 0) / k.length : 0; }, rise = i => { for (const b of kids(i)) { HY[b.to] = HY[i] + (TOP - HY[i]) * b.len / (b.len + rem(b.to)); rise(b.to); } }; HY[TR.root] = TR.nodes[TR.root].pos[1]; rise(TR.root);
  const pos = i => { const p = TR.nodes[i].pos; return new V3(p[0] * SC * 1.12, HY[i] * SC, p[2] * SC * 1.12); }, TRUNK = .62, y0 = pos(TR.root).y - TRUNK;
  // a branch's way: it leaves its parent already leaning over, so that the two part soon, and ends nearly upright
  const wayOf = b => { const B = TR.branches[b], a = pos(B.from), e = pos(B.to), d = e.clone().sub(a); return new THREE.CubicBezierCurve3(a, new V3(a.x + d.x * .30, a.y + d.y * .26, a.z + d.z * .30), new V3(e.x - d.x * .12, e.y - d.y * .42, e.z - d.z * .12), e); };
  const anc = [...MUT_DATA.fig1.ancestor].map(c => 'ACGT'.indexOf(c)), N8 = anc.length, zA = new V3(0, 0, 1), t0 = new V3(), t1 = new V3(), qt = new Q4(), rows = [], top = TOP * SC;
  // lays pairs along a curve: from (the frame the strand comes with), text from(i) at letter number i; gives back the last frame and number
  const run = (curve, len, q, n0, tan, each) => { const n = Math.max(3, Math.round(len / RI)), z = new V3(), p = new V3(); for (let k = 0; k < n; k++) { const u = (k + .5) / n; curve.getPointAt(u, p); curve.getTangentAt(u, z); qt.setFromUnitVectors(tan, z); q.premultiply(qt); tan.copy(z); q.multiply(new Q4().setFromAxisAngle(zA, TW)); each(k, n, u, p, q, n0 + k); } return n0 + n; };
  const ends = {}, add = (k, p, q, mark, tint, dim, part, free) => rows.push([k, p.x / U, p.y / U, p.z / U, q.clone(), mark, tint, dim, part, p.y, free]);
  { const a = pos(TR.root), line = new THREE.LineCurve3(new V3(a.x, y0, a.z), a), q = new Q4().setFromUnitVectors(zA, new V3(0, 1, 0)), tan = new V3(0, 1, 0), n = run(line, TRUNK, q, 0, tan, (k, m, u, p, f, i) => { const c = anc[i % N8]; add(c, p, f, 0, 0, 1, 0, 0); add(WC[c], p, f.clone().multiply(FL), 0, 0, 1, 0, 0); }); ends[TR.root] = { q: q.clone(), n, tan: tan.clone(), text: anc.slice() }; }
  const swaps = [], ways = TR.branches.map((B, b) => wayOf(b)), LENS_ = ways.map(w => w.getLength());
  TR.branches.forEach((B, b) => {
    const E = ends[B.from], sis = TR.branches.findIndex((q, k) => k !== b && q.from === B.from), side = b < sis ? 0 : 1, q = E.q.clone(), tan = E.tan.clone(), text = E.text.slice(), w = ways[b], w2 = ways[sis], L = LENS_[b], L2 = LENS_[sis], pm = new V3(), done = new Set(); let open = -1;
    const n = run(w, L, q, E.n, tan, (k, m, u, p, f, i) => {
      for (const mu of B.muts) if (!done.has(mu) && u >= mu.at && i % N8 === mu.site) { done.add(mu); text[mu.site] = mu.to; swaps.push({ b, at: u, p: p.clone(), site: mu.site, from: mu.from, to: mu.to }); }
      if (open < 0) { w2.getPointAt(Math.min(1, u * L / L2), pm); if (pm.distanceTo(p) > 2.25 * U) open = k; }
      const c = text[i % N8], ch = c !== anc[i % N8] ? 1 : 0, pr = open >= 0, old = side; add(c, p, f, ch, old ? 1 : 0, 1, b + 1, pr ? 0 : .6); if (!pr && old) rows.pop(); if (pr || old) add(WC[c], p, f.clone().multiply(FL), ch, old ? 0 : 1, 1, b + 1, pr ? 0 : .6);
    });
    for (const mu of B.muts) if (!done.has(mu)) { text[mu.site] = mu.to; swaps.push({ b, at: 1, p: w.getPointAt(1), site: mu.site, from: mu.from, to: mu.to }); }   // (a swap so close to the end that its letter does not come round again)
    ends[B.to] = { q: q.clone(), n, tan: tan.clone(), text };
  });
  const NN = rows.length, nuc = ATOM.nuc(set, NN, { nm: U, parent: G, old: '#4d566b', fresh: '#a29f98' }), yk = 60 / (top - y0); rows.forEach((r, i) => nuc.put(i, r[0], r[1], r[2], r[3], r[4], 1, r[10], r[5], r[6], r[7], 0, (r[9] - y0) * yk, r[8])); nuc.done();
  const sparks = LK.glows(set, { n: 2 * swaps.length, size: .30, col: '#fff1c9', min: 2, core: .7, parent: G, pull: .12 }); swaps.forEach((s, i) => sparks.col(i, ATOM.LCOL[s.to]));
  // the texts: at the root the ancestor's, at the tips today's; a letter that is no longer the ancestor's in its colour
  const word = i => { const T = ends[i].text; return T.map((c, k) => ['ACGT'[c], i !== TR.root && c === anc[k] ? '#8b95ab' : ATOM.LCOL[c]]); };
  // the machines, one on every branch, and the letter that goes up through them
  const SITE = 3, COL = FORGE.make(), Rm = .118; COL.use('enamel').at().lathe([[Rm - .001, -.019], [Rm - .001, .019]], 48); COL.use('brass'); for (const s of [-1, 1]) COL.at(0, s * .031, 0).lathe([[Rm - .001, -.012], [Rm + .004, -.012], [Rm + .004, .012], [Rm - .001, .012]], 48); COL.use('steel').at().bar([Rm - .01, .03, 0], [Rm + .062, .03, 0], .006, 10); COL.use('walnut').at(Rm + .058, .03, 0).lathe([[1e-5, -.004], [.011, -.002], [.014, .020], [.012, .046], [1e-5, .052]], 16); COL.use('brass'); for (const s of [-1, 1]) COL.at(0, s * .048, 0).lathe([[Rm - .030, -.007], [Rm + .010, -.007], [Rm + .014, -.004], [Rm + .014, .004], [Rm + .010, .007], [Rm - .030, .007], [Rm - .030, -.007]], 48); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; COL.use('ink').at((Rm + .0004) * Math.sin(a), k % 6 ? -.006 : 0, (Rm + .0004) * Math.cos(a), 0, a, 0).box(k % 6 ? .003 : .006, k % 6 ? .018 : .034, .001, .0002); } COL.use('brass').at(0, .066, 0, Math.PI / 2, 0, 0).gear(32, .0072, .018, { spokes: 0, bore: Rm - .030 });
  const mach = FORGE.mesh(set, COL, { copies: TR.branches.length, parent: G, name: 'machines' }), UM = .52, MP = [], MQ = [], mq = new Q4(), mq2 = new Q4(), yA = new V3(0, 1, 0);
  // the two tips that are shown to be cousins, and their ways down to the ancestor they share
  const up = i => { const o = []; for (let k = i; k !== TR.root; k = TR.nodes[k].parent) o.push(TR.nodes[k].branch); return o; }, tips = TR.nodes.filter(n => n.tip >= 0).map(n => n.id), ta = tips[0], tb = tips[3], A = up(ta), B = up(tb), PATH = new Set([...A.filter(b => !B.includes(b)), ...B.filter(b => !A.includes(b))]), met = TR.branches[A.filter(b => !B.includes(b)).pop()].from;
  ways.forEach((w, b) => { MP.push(w.getPointAt(UM)); MQ.push(new Q4().setFromUnitVectors(yA, w.getTangentAt(UM))); });
  const texts8 = LK.words(set, { h: .092, list: [[word(TR.root), [pos(TR.root).x, y0 - .10, pos(TR.root).z]], ...tips.map(t => { const p = pos(t); return [word(t), [p.x, p.y + .13, p.z]]; })] }, G);
  const pos0 = pos(TR.root), NR = TR.branches.length + 1, rb = new Float32Array(4 * NR), rt = new Uint8Array(4 * NR), runs = LK.balls(set, { ball: rb, tint: rt, light: new Uint8Array(2 * NR).fill(250), glow: .30 }), rink = LK.inks(set, { n: NR, text: ['A', 'C', 'G', 'T'], h: .10, near: .088 }, G), rgbL = ATOM.LCOL.map(LK.rgb); G.add(runs); runs.geometry.attributes.aTint.setUsage(THREE.DynamicDrawUsage); const rp = new V3();
  // how far along its way a branch is when the letters stand at height y
  const YT = ways.map(w => Array.from({ length: 33 }, (_, k) => w.getPointAt(k / 32).y)), uAt = (b, y) => { const a = YT[b]; for (let k = 1; k < 33; k++) if (a[k] >= y) return (k - 1 + (y - a[k - 1]) / Math.max(1e-6, a[k] - a[k - 1])) / 32; return 1; };
  const an = p => [p.x, p.y + G.position.y, p.z], pt = i => an(pos(i)), star = swaps.filter(s => TR.branches[s.b].depth === 1)[0] || swaps[0], who = nuc.u.uPart.value;
  // the letters' names round the swap that is looked at closely
  const CB = [[-.06, .27, 0], [-.05, .36, 0], [-.06, .27, 0], [-.05, .36, 0]].map(a => new V3(...a)), nearS = rows.filter(r => r[8] === star.b + 1 && Math.hypot(r[1] * U - star.p.x, r[2] * U - star.p.y, r[3] * U - star.p.z) < .26), abc = LK.inks(set, { n: nearS.length, text: ['A', 'C', 'G', 'T'], h: .25 * U, near: .68 * U }, G); let abcWas = -1;
  set.uHz.value.set(3.4, .20, .5, 0); set.uEdge.value.set(1.55, 2.1, .0);
  const anchors = { root: pt(TR.root), met: pt(met), swap: an(star.p) }; tips.forEach((t, i) => { const p = pt(t); anchors['tip' + i] = [p[0], p[1] + .25, p[2]]; });
  // which branch a ray (in the set's own space) comes nearest to, and where a branch's middle is
  const mids = ways.map(w => { const p = w.getPointAt(.55); return [p.x, p.y + G.position.y, p.z]; }), dots = []; ways.forEach((w, b) => { const n = Math.ceil(LENS_[b] / .04); for (let k = 0; k <= n; k++) { const p = w.getPointAt(k / n); dots.push([p.x, p.y + G.position.y, p.z, b]); } });
  const branchAt = (O, D) => { let best = -1, near = 1e9; for (const [x, y, z, b] of dots) { const u = (x - O.x) * D.x + (y - O.y) * D.y + (z - O.z) * D.z, a = O.x + D.x * u - x, e = O.y + D.y * u - y, f = O.z + D.z * u - z; if (u > 0 && a * a + e * e + f * f < .0075 && u < near) { near = u; best = b; } } return best; };
  return Object.assign(set, { tree: TR, mids, branchAt, swaps, atoms: NN, texts: i => ends[i].text.map(c => 'ACGT'[c]).join(''), tips, pair: [0, 3],
    params: { tree_a: 0, tree_grow: 1, tree_mark: 0, tree_path: 0, tree_pick: 0, tree_only: 0, tree_turn: 0, tree_words: 0, tree_abc: 0, tree_mach: 0, tree_run: 0 },
    update(S, t) {
      const near1 = 1 - .72 * clamp(S.tree_abc, 0, 1), g = clamp(S.tree_grow, 0, 1), y = y0 + g * (top - y0 + .1); nuc.u.uGrow.value = g > .999 ? 1e6 : (y - y0) * yk; nuc.u.uFront.value = g > .999 ? 0 : 1.1; nuc.u.uMark.value = 2.0 * S.tree_mark; G.rotation.y = S.tree_turn;
      const pk = Math.round(S.tree_pick), pa = clamp(S.tree_path, 0, 1), po = clamp(S.tree_only, 0, 1), mc = clamp(S.tree_mach, 0, 1); for (let b = 0; b < 15; b++) who[b] = (1 - .80 * mc) * (1 - .38 * clamp(S.tree_mark, 0, 1)) * (1 - .93 * pa * (b && PATH.has(b - 1) ? 0 : 1) - (pk ? (b === pk ? 0 : .955 * po) : 0));
      swaps.forEach((s, i) => { sparks.put(swaps.length + i, s.p.x, s.p.y, s.p.z, y > s.p.y ? 1.6 * near1 * S.tree_mark * who[s.b + 1] * (1 - mc) : 0, .34); const age = (y - s.p.y) * 2.6, on = age <= 0 ? 0 : 1; sparks.put(i, s.p.x, s.p.y, s.p.z, on * (S.tree_mark * .26 * near1 * who[s.b + 1] * (.8 + .2 * Math.sin(t * 1.7 + i)) + (g < .999 ? 1.1 * Math.exp(-age * 5) : 0)), 1 + (g < .999 ? 1.2 * Math.exp(-age * 5) : 0)); }); sparks.done();
      const wv = clamp(S.tree_words, 0, 1) * (1 - mc) * (g > .999 ? 1 : 0); texts8.on(0, wv * (1 - .85 * pa)); tips.forEach((n, i) => texts8.on(i + 1, wv * (pa && n !== ta && n !== tb ? 1 - .93 * pa : 1))); texts8.done(); set.lens = 1 - .8 * Math.max(wv, .8 * mc);
      const av = clamp(S.tree_abc, 0, 1); if (av !== abcWas) { abcWas = av; nearS.forEach((r, i) => { rp.copy(CB[r[0]]).applyQuaternion(r[4]); abc.put(i, r[0], r[1] * U + rp.x * U, r[2] * U + rp.y * U, r[3] * U + rp.z * U, av); }); abc.done(av > .01); }
      // the machines come up one after the other, from the root; each turns while its letter is in it
      mach.m.visible = mc > .01; const go = clamp(S.tree_run, 0, 1), yr = y0 + go * (top + .02 - y0); if (mc > .01) { MP.forEach((p, b) => { const f = sm(mc * 2 - (p.y - y0) / (top - y0)); mq.copy(MQ[b]).multiply(mq2.setFromAxisAngle(yA, b * 1.3 + 2.2 * sm((yr - p.y + .35) / .7))); mach.put(b, p.x, p.y, p.z, mq, Math.max(1e-4, f)); }); mach.done(); }
      runs.visible = go > 0 && mc > .01; if (runs.visible) { for (let b = 0; b < NR; b++) { const B = TR.branches[b], trunk = !B, a = trunk ? y0 : YT[b][0], e = trunk ? pos0.y : YT[b][32], last = !trunk && TR.nodes[B.to].tip >= 0, on = yr >= a && (yr < e || last) ? 1 : 0; let u = 0, l = anc[SITE]; if (trunk) rp.set(pos0.x, yr, pos0.z); else { u = uAt(b, Math.min(yr, e)); ways[b].getPointAt(u, rp); const from = ends[B.from].text[SITE], to = ends[B.to].text[SITE]; l = u < UM ? from : to; if (last) rp.y += .16 * sm((yr - e + .10) / .12); }
          const r = .086 * on * sm(mc * 3); rb[4 * b] = rp.x; rb[4 * b + 1] = rp.y; rb[4 * b + 2] = rp.z; rb[4 * b + 3] = r; for (let k = 0; k < 3; k++) rt[4 * b + k] = 255 * Math.sqrt(rgbL[l][k]); rink.put(b, l, rp.x, rp.y, rp.z, on); } runs.geometry.attributes.aBall.needsUpdate = runs.geometry.attributes.aTint.needsUpdate = true; } rink.done(runs.visible);
    },
    anchors,
    cam: { default: [-24, 18, 6.7, 0, .03, 0], fork: [-20, 6, 1.45, 0, pt(TR.root)[1] - .02, 0], low: [-30, -8, 3.6, 0, -.1, 0], swap: [-20, 8, .95, ...an(star.p)], crown: [-30, 24, 3.4, 0, .5, 0], path: [-10, 18, 6.3, 0, .10, 0] },
    controls: [{ key: 'mark', label: 'Swapped letters', options: [['on', 'Glow'], ['off', 'As they are']] }],
    explore(c) { return { tree_grow: 1, tree_mark: c.mark === 'off' ? 0 : 1, tree_path: 0, tree_words: 1 }; },
  });
};
SETS.tree.prep = () => LK.need('atoms');
