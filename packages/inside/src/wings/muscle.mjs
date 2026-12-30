// The arm's muscle: the cut through the biceps down to single fibres and into one (ours: sets/mu_*.js, on the makers the heart's way has too: flesh*.js), and packages/muscle's nerve ending and motor protein at its two ends
// (its gap.js, its head.js: as they are, but for the motor's points of light).
export default {
  organ: 'muscle', giver: 'muscle', eager: true,
  files: ['own:fleshdata', 'own:flesh', 'own:flesh_file', 'own:flesh_unit', 'own:flesh_cell', 'own:flesh_near', 'own:flesh_rods', 'own:mu_arm', 'own:mu_cut', 'own:mu_fibre', 'own:mu_cell', 'own:mu_rods', 'head', 'own:mu_motor', 'gap', 'own:mu_gap', 'own:net_unit', 'own:net_arm', 'own:net_end'],
  data: ['head', 'gap'], allow: ['k', 'j'],
  // (the nerve's end is made on the page, beside a running picture: its long helpers a turn at a time, and its three sorts too, which one went on for up to 5 ms)
  cuts: { gap: ['split', 'nearFirst', 'aroundHole', 'sheetOf', 'opensOf', 'chan'] },
  edits: [
    ['gap', 'byNear = Array.from({ length: NS }, (_, i) => i).sort((a, b) => dist(a) - dist(b))', 'byNear = /*cut*/ FLESH.order(Float64Array.from({ length: NS }, (_, i) => dist(i)))'],
    ['gap', 'by3 = Array.from({ length: N_ }, (_, i) => i).sort((a, b) => P[4 * b + 2] - P[4 * a + 2] || a - b)', 'by3 = /*cut*/ FLESH.order(Float64Array.from({ length: N_ }, (_, i) => -P[4 * i + 2]))'],
    ['gap', 'last = Array.from({ length: NM }, (_, i) => i).sort((a, b) => Q[4 * b + 3] - Q[4 * a + 3] || a - b)', 'last = /*cut*/ FLESH.order(Float64Array.from({ length: NM }, (_, i) => -Q[4 * i + 3]))'],
    // (none of its points of light, 80,000 places to work out: mu_motor shows the one motor)
    ['head', "!!made('lights', litJob, Math.max(4, ms || 8)) && ", ''],
    // (our motor's thread runs on past the edges of the view: five lengths of it in place of three)
    ['head', 'i = c0 - 14 * L0; i < c0 + 14 + 14 * L0', 'i = c0 - 28 * L0; i < c0 + 14 + 28 * L0'],
    // (one pull, again and again: the middle one of the giver's three; as the muscle eases the thread slides back, and the motor takes hold of the same bead: flesh.js)
    ['head', 'const slid = turns => { const m = Math.floor(turns / 3), c = turns - 3 * m; return PER * m + SWING * (spring((c - .25) / .3) + spring((c - 1.25) / .3) + spring((c - 2.25) / .3)) + REST * step(2.55, 2.97, c); };', 'const slid = turns => SWING + FLESH.slide(turns);'],
    ['head', 'next = last ? -13 * (m + 1) + 13 * w : site - 2, idle', 'next = site, idle'],
    // (the two marks, a pull apart, and the line between them with its two points: they stand still from the first to the last; what moves is the motor and the bead)
    ['head', 'const MARK = 1, TICK = [4.6, 6.8]', 'const MARK = 0, TICK = [2.4, 7.4]'],
    ['head', 'NLINE, { minPx: .9, maxPx: 5,', 'NLINE, { minPx: 1.6, maxPx: 8,'],
    ['head', 'const p = state.p, s = spring((p - .25) / .3), m = mark * hold * (1 - step(.80, .95, p)), x0 = state.x - SWING * s + RISE * (state.site + MARK), far = x0 + SWING * s, wide = s01(3 * mark - 1.4) * m * step(.5, .9, s), y = TICK[1] - .55; lines.visible = m > .003; if (m <= .003) return 0;', 'const m = mark, x0 = 2 * RISE + RISE * (MARK - 2), y = TICK[1] - 1.1, e = x0 + SWING - .25; lines.visible = m > .003; if (m <= .003) return 0;'],
    ['head', 'line(0, x0, TICK[0], x0, TICK[1], .16, .85 * m); line(1, far, TICK[0], far, TICK[1], .16, m * step(.02, .2, s)); line(2, x0 + .3, y, lerp(x0 + .3, far - .3, s01(wide * 1.2)), y, .11, wide); line(3, far - .3, y, far - 1.0, y + .5, .11, wide * step(.7, 1, wide)); line(4, far - .3, y, far - 1.0, y - .5, .11, wide * step(.7, 1, wide));', 'line(0, x0, TICK[0], x0, TICK[1], .22, m); line(1, x0 + SWING, TICK[0], x0 + SWING, TICK[1], .22, m); line(2, x0 + .25, y, e, y, .18, .9 * m); line(3, e, y, e - .9, y + .6, .18, .9 * m); line(4, e, y, e - .9, y - .6, .18, .9 * m);'],
    // (the thread's own two strands of beads, a little apart in tone; the cords round it are seen beside them)
    ['head', "ALONE = ['#8fb0d0', '#5583b4']", "ALONE = ['#a9c1e2', '#7d9dca']"],
    ['head', 'p.yz *= 1.0 - 0.55 * uTone.w; ', ''],
    // (and they stand on it at any width, five lengths of them: they are what lets a motor take hold, or not)
    ['head', 'for (let k = -L0; k <= L0; k++) for (let j = 0; j < 2; j++)', 'for (let k = -2 * L0; k <= 2 * L0; k++) for (let j = 0; j < 2; j++)'],
    ['head', 'upto(cordA, solo > .99 ? 0 : ca); upto(cordB, solo > .99 ? 0 : cb);', 'upto(cordA, ca); upto(cordB, cb);'],
    // (the covering strand lies aside: 16 degrees further round into the thread's groove than it is measured under a motor, so that one sees the head's tip sit on its two beads; the strands' knots stand to either side of our motor, not on it (which bead one takes
    // hold of is chance); and each strand's two ends reach the next one's, as they do in life: the measured pieces end 2 nm short of one another)
    ['head', 'const cs = ((13 * w) % 14 + 14) % 14', 'const cs = ((13 * w + 6) % 14 + 14) % 14'],
    ['head', 'q = qX(${TWs} * iA + ${A0s}); p = turnBy(q, p); p.x += uFil.z + ${RISE} * iA;', 'if (pal < 2) { float e9 = 1.7 * (smoothstep(17.0, 25.0, p.x) - smoothstep(-7.0, -14.0, p.x)); q = qX(0.0866 * e9); p = turnBy(q, p); n = turnBy(q, n); p.x += e9; } q = qX(${TWs} * iA + ${A0s} - 0.28); p = turnBy(q, p); p.x += uFil.z + ${RISE} * iA;'],
    // (what the motor holds stays a thing: less glow in it and on it)
    ['head', 'vHot = 0.30 * uHold.y', 'vHot = 0.04 * uHold.y'],
    ['head', '4.6 * grip, 2.7 * grip, 1.4 * grip', '1.5 * grip, .85 * grip, .45 * grip'],
  ],
  sets: {
    mu_arm: { lw: [-.26, -.27, -2.62, -2.8] },
    mu_cut: { lw: [-1.0, -1.02, -3.5, -3.65] },
    mu_fibre: { lw: [-2.92, -3.04, -5.2, -5.35] },
    mu_cell: { lw: [-3.2, -3.35, -6.58, -6.78] },
    mu_rods: { lw: [-5.3, -5.5, -99, -100] },
    mu_motor: { lw: [-6.72, -6.74, -99, -100] },
    mu_gap: { lw: [-3.3, -3.5, -99, -100], fork: 'nerve' },
    net_unit: { lw: [-1.9, -2.0, -4.1, -4.25], net: true },
    net_small: { lw: [-5.65, -5.72, -6.9, -7.0], net: true },
    net_end: { lw: [-5.88, -6.0, -7.45, -7.6], fork: 'nerve', net: true },
  },
  twin: ['mu_arm', 'mu_cut', 'mu_fibre', 'mu_cell', 'mu_rods', 'mu_motor', 'mu_gap'],
  params(S, V, k) { if (k === 'mu_gap') S.mu_net = V.netOn || 0; if (k === 'mu_fibre') S.mu_held = V.nets ? (V.nets.net_unit || 0) * (V.nets.net_link || 0) : 0; if (k === 'mu_arm') S.mu_alone = V.nets && V.lw < -2.3 ? V.nets.net_unit || 0 : 0; if (k === 'mu_cut' || k === 'mu_arm') S.who = V.who; if (k === 'mu_cell' || k === 'mu_rods' || k === 'mu_motor') S.aside = V.fork === 'nerve' && V.lw < -5.4; },     // (on the way to the nerve's end the rods and the motor lie 64 thousandths of a millimetre aside, far out of the picture: they are not drawn)
};
