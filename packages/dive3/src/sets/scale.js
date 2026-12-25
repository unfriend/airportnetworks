// All the way in 3's scale (src/SPEC.md, section 6): the ruler and the ladder of powers of ten, always on screen, drawn as one fine
// instrument at the edge of the view. It began as dive's (packages/dive/src/sets/scale.js, which stays as it is) and was
// made anew after the frame-by-frame look (22 December 2026): lines one pixel wide shimmered in every chapter, up to five names
// lay over the subject and each other, and around you its letters were five pixels high.
//
//   The ruler: true at the focus's distance. Zero at its left end, graduated evenly; the divisions grow apart as the scene
//   does, and the next finer ones come in between them once they stand 5 px apart, so it never thins to a hatch. The largest power of
//   ten it holds is drawn as a bar, its value over it at zero.
//   The ladder: a power of ten a tick, 10^7 m at the top to 10^-9 m, every third one named in plain units; the bead stands at the
//   width of the view, the way fallen so far is bright: it is the only marker. The landmarks are short ticks on the other side, at their
//   true sizes; of their names at most two show, never on each other: the one the words are at (SCALE_SAID) and, paler, the one
//   that comes next. A name lights up only while the bead stands at it.
//   Where: on a page the ladder stands at the right edge and the ruler under the view, clear of the story's panel (layout); in a
//   headset both are one block well to your right and under the horizon, turned to face you: the spine 35 degrees out, the ruler at its
//   foot, and one name alone, the one the words are at, large, on the spine's near side. No unit and no other name stands there.
//   Two more things of its letters stand by what they name, facing you: the goal's name (GOAL) and the gene's letters (TAPE).
//
// One draw, one program, no upload after the load, nothing allocated a frame; everything is placed in the vertex shader
// from a few uniforms, a pure function of Z (and of the head's place). Every line is a quad whose edge the shader softens over 1.5 real
// pixels (2.5 in an eye): at least SCALE.line px wide, by the picture's true height (uPx) and the camera that draws, an eye's too; what would be
// thinner is drawn that wide and fainter. The letters are kept as distances to their outline, not as pictures (23 December 2026: as pictures they came
// smaller and blurred to an eye, thin and grey over roofs and grass): so they are as sharp at every size, and their dark edge is as wide
// round a small word as round a large one. That edge and a soft shade beyond it lie under all of it, drawn first; no plate. Nothing is told
// by letters one can half see through: what matters less is a quieter colour, and just as solid.
//   SCALE: the nominal layout; SCALE.lay the one drawn now, written each frame by update (view units, in the group's plane).
//   SCALE_MARKS: the landmarks ({ name, key, L, size, grey }), from FACTS (a key FACTS lacks is left out, with a console warning).
//   scaleLadY(L), scaleLadZ(y): the ladder's height of a log10 size, and back. scaleHit(x, y, loose): what a point of the
//   group's plane lies on (engine/e4_explore.js). scaleReadout(Z): the words of the HTML and canvas twins.
const SCALE = {
  win: 0.6, y: -0.76, low: [104, 206], nTop: 7, nBot: -9, top: 0.82,   // (win: the ruler's half length on a page; y: how far under the focus; low: on a wide page, its place over the window's foot, CSS px, out of the middle: the name that waits under the ladder's foot, 50 px lower, stays over the timeline and the clock, in focus mode over the subtitles)
  // a headset: the block's middle (view units from the focus: 29 degrees to the right of you, 1.03 m off as the story's panel is, 10 degrees under
  // your eyes; the spine stands 35 degrees out, inside the picture of the left eye too, which ends at 40 while you look ahead; the longest name reaches in to 22; the
  // ladder's top is as high as your eyes, the ruler 24 degrees under them) and how far it leans back,
  // then in its own plane the ruler's half length and height, the spine, the ladder's top and foot, a letter's cell and the ruler's
  xr: { at: [1.368, 1.4444, 0.865], lean: -0.2, win: 0.297, ry: -0.706, lx: 0.297, top: 0.52, bot: -0.434, cell: 0.1, value: 0.106 },
  cell: 26, value: 30, tall: 15,   // (a page's: a line's cell, the ruler's, CSS px, a phone's 19 and 25; how many cells high its ladder is, standing on the ruler's line as the headset's does: as tall as the window it was a thin pole with nothing on it; the letters' size, a name's, is 0.7 of it, a number's 0.86 and a size's 0.8 of that)
  line: [1.6, 2.6], fine: [5, 14],  // (px: a line's least width on a page, in an eye; the least distance of two divisions, and where the finest are in full)
  shade: { page: 0.7, vr: 0.7, ar: 0.85 },   // (how dark the soft shade round lines and letters is, beyond their dark edge)
  grow: [0.1, 0.3],          // (px: how much bolder than drawn the letters are on a page, in an eye: light letters on a dark edge look thin)
  eye: [0.83, 2.92],         // (an eye's picture: 1 / tan of half its height, and the block's distance in units: only for which divisions show)
  lay: { len: 1.2, rx: -0.6, ry: -0.76, lx: 1.05, top: 0.215, per: 0.061, phone: 0, cell: 0.065, value: 0.075, u: 0.0025, side: 1 },
};
// the landmarks: name, FACTS key, grey (a mark off the path)
const SCALE_MARK_KEYS = [['the Earth', 'size_earth'], ['the Alps’ arc', 'alps_arc'], ['Vienna', 'size_city'],
  ['the ring road', 'ring_len'], ['the Ferris wheel', 'wheel_h'], ['a person', 'size_person'], ['the liver', 'size_liver'],
  ['a lobule', 'size_lobule'], ['the eye’s limit', 'eye_limit', 1], ['a liver cell', 'size_hepatocyte'],
  ['a red blood cell', 'rbc'], ['the nucleus', 'size_nucleus'], ['a mitochondrion', 'size_mito'],
  ['the limit of light', 'light_limit', 1], ['a nuclear pore', 'pore_w'], ['a nucleosome', 'nuc_w'], ['the double helix', 'size_helix']];
// when the words come to each (story seconds, from engine/e3_story.js' lines and cues): its name is bright from then on
const SCALE_SAID = [['size_earth', 0], ['alps_arc', 22.8], ['size_city', 31], ['ring_len', 42.8], ['wheel_h', 53.4], ['size_person', 58],
  ['size_liver', 89.6], ['size_lobule', 111.6], ['rbc', 131.7], ['eye_limit', 134.5], ['size_hepatocyte', 139], ['size_mito', 149],
  ['size_nucleus', 158.8], ['light_limit', 181.8], ['nuc_w', 195], ['size_helix', 209.4]];
// a length in round words for the ladder: 2 significant figures (3 from 1,000 on), in the unit that keeps it >= 1
function scaleRound(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  const u = U.find(x => m >= x[0] * 0.999) || U[U.length - 1], v = m / u[0], r = +v.toPrecision(v >= 1000 ? 3 : 2);
  return diveNum(r) + ' ' + u[1];
}
const SCALE_MARKS = (() => {
  const out = [];
  for (const [name, key, grey] of SCALE_MARK_KEYS) {
    const f = FACTS[key];
    if (!f || !(f.n > 0)) { if (typeof console !== 'undefined') console.warn('dive scale: no FACTS.' + key + ' (' + name + ' left off the ladder)'); continue; }
    out.push({ name, key, L: Math.log10(f.n), size: scaleRound(f.n), grey: grey ? 1 : 0 });
  }
  return out;
})();
// the ladder's height (view units) of a log10 size, and back, in the layout drawn now
const scaleLadY = L => SCALE.lay.top - (SCALE.nTop - L) * SCALE.lay.per;
const scaleLadZ = y => SCALE.nTop - (SCALE.lay.top - y) / SCALE.lay.per;
// the read-out: [the band's name, 'This view: about 3 km across'] (at most 10 Hz on a page: the engine asks)
const scaleReadout = Z => [diveBandAtZ(Z).name, diveView(Math.pow(10, Z))];
// The names at Z: SCALE_NAMES[i] = [height, strength, brightness] of landmark i. One hands over to the next in the 1.4 s before the words
// reach it: the old one goes out, then the next slides from where it waited, clear of the old one, to its own place, then the one after it comes in, faint. By Z alone, so a jump and the walk of explore give the same.
const SCALE_NAMES = SCALE_MARKS.map(() => new Float64Array(3));
// In a headset (SCALE.lay.side under 0) there is only ever one: the old one goes out, then the next comes in on its own place.
const SCALE_WAIT = 0.82, SCALE_GAP = 2;     // (the coming one's strength; how far apart two names stand, cells: one is 1.45 high with its size)
const SCALE_TURN = (() => {
  const T = []; for (const [key, t] of SCALE_SAID) { const i = SCALE_MARKS.findIndex(m => m.key === key); if (i >= 0) T.push({ i, a: t ? diveZ(t - 1.4) : 99, b: t ? diveZ(t) : 98 }); }
  return T;
})();
const scaleSs = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const scaleLit = (Z, i) => 1 - scaleSs(Math.abs(Z - SCALE_MARKS[i].L), 0.3, 0.7);   // (how near the bead is to landmark i)
function scaleNames(Z) {
  SCALE_NAMES.forEach((n, i) => { n[0] = scaleLadY(SCALE_MARKS[i].L); n[1] = n[2] = 0; });   // (all of it by Z alone, the hidden ones' too)
  let c = 0; while (c + 1 < SCALE_TURN.length && Z < SCALE_TURN[c + 1].a) c++;
  const G = SCALE.lay, gap = SCALE_GAP * G.cell, T = SCALE_TURN[c], u = Math.max(0, Math.min(1, (T.a - Z) / (T.a - T.b)));
  const clear = (y, y0) => (Math.abs(y - y0) >= gap ? y : y0 + (y > y0 ? gap : -gap));   // (y, or as near it as leaves y0's name free)
  const me = SCALE_NAMES[T.i], y = scaleLadY(SCALE_MARKS[T.i].L), old = c ? SCALE_TURN[c - 1] : null, nx = SCALE_TURN[c + 1];
  me[0] = y; me[1] = 1; me[2] = scaleLit(Z, T.i);
  if (G.side < 0) { if (old && u < 1) { const o = SCALE_NAMES[old.i]; o[1] = 1 - scaleSs(u, 0, 0.45); o[2] = scaleLit(Z, old.i); me[1] = scaleSs(u, 0.45, 0.9); } return; }
  if (old && u < 1) {
    const y0 = scaleLadY(SCALE_MARKS[old.i].L), o = SCALE_NAMES[old.i], on = scaleSs(u, 0.35, 0.9);
    o[0] = y0; o[1] = 1 - scaleSs(u, 0, 0.45); o[2] = scaleLit(Z, old.i);
    me[0] = y + (clear(y, y0) - y) * (1 - scaleSs(u, 0.45, 0.85)); me[1] = SCALE_WAIT + (1 - SCALE_WAIT) * on; me[2] *= on;
  }
  if (nx) { const n = SCALE_NAMES[nx.i]; n[0] = clear(scaleLadY(SCALE_MARKS[nx.i].L), y); n[1] = SCALE_WAIT * (c ? scaleSs(u, 0.75, 1) : 1); n[2] = 0; }
}
// THE TAPE: the letters of the gene beside the double helix, each over its own base. When the words come to the gene (from) they light up one after the other
// along the strand, the last ten stay to be read, and as the last sentence begins (to) they stand still. run: the newest, counted from the first copied letter, at either
// end: the last ten are those between a page's panel and its ladder. TAPE_U: the newest now, and how bright it is: the bases light up by it too (sets/helix.js). By Z alone
const TAPE = { n: 12, keep: 10.5, run: [-13.5, 7.5], from: diveZ(215.7), to: diveZ(224.3), page: [22, 38], xr: [.07, .135] }, TAPE_U = { value: new THREE.Vector2(-99, 0) };   // (page, xr: a letter's size, least and most: CSS px, view units; it is as large as the step to the next in between)
const tapeAt = Z => { const u = (TAPE.from - Z) / (TAPE.from - TAPE.to), x = Math.max(0, Math.min(1, u)); return TAPE_U.value.set(u < 0 ? -99 : TAPE.run[0] + (TAPE.run[1] - TAPE.run[0]) * (1 - Math.pow(1 - x, 1.4)), 1 - scaleSs(u, 1, 1.3)); };
const TAPE_LIT = `float tapeOn(float x, float s) { return smoothstep(-0.5, 0.5, x) * (1.0 - smoothstep(${(TAPE.keep - 1).toFixed(1)}, ${TAPE.keep.toFixed(1)}, x)) * step(${TAPE.run[0].toFixed(1)}, s); }
`;   // (how much letter s shows, x: how far the newest is past it)
// THE GOAL: number 4's name by the place the fall goes to, with a hairline to it, from when the words come to it (its land lights up then: sets/nucleus.js) until the next chapter
const GOAL = { name: 'chromosome 4', from: [diveZ(175.6), diveZ(176.8)], to: [diveZ(186), diveZ(188)], at: [-0.30, 0.20], line: [-0.045, 0.03], xr: .094, tan: '#ecc4a0' };   // (at: where the name ends; line: where its hairline does; view units from the focus; xr: its letters round you, as large to the eye as the ladder's, which stand nearer; tan: its land's own, OURS in models/nucleus-chrom.mjs, a little lighter: the yellow is the ladder's alone)
// what a point of the group's plane lies on: { z, mark } or null: the ladder from its units to its names' far end (loose: any
// height beside it, while the bead is dragged); mark: the landmark whose shown name is there, or -1
function scaleHit(x, y, loose) {
  const G = SCALE.lay, c = G.cell; x = (x - G.lx) * G.side;   // (from the spine, towards the names)
  if (!loose && (x < -3 * c || x > 7 * c || y < scaleLadY(SCALE.nBot) - c || y > G.top + 2 * c)) return null;
  let mark = -1;
  if (x > 0.5 * c) { let best = 0.95 * c;   // (a name with its size under it)
     for (let i = 0; i < SCALE_MARKS.length; i++) { const n = SCALE_NAMES[i], e = Math.abs(y - n[0] + 0.4 * c); if (n[1] > 0.2 && e < best) { best = e; mark = i; } } }
  if (!loose && mark < 0 && x > 1.5 * c) return null;   // (beside the ladder, where no name stands)
  return { z: scaleLadZ(y), mark };
}

SETS.scale = function (K) {
  const { THREE } = K, set = K.newSet('scale'), col = K.rgb(DCOL.scale), lit = K.rgb(DCOL.lit), faint = K.rgb(DCOL.faint);
  const NT = SCALE.nTop, ND = 18, NP = SCALE.nTop - SCALE.nBot + 1, MK = SCALE_MARKS, NM = Math.max(1, MK.length), NG = 121;
  const v3 = c => new THREE.Color(c[0], c[1], c[2]);
  // (uR: the ruler's left end, height, length, log10 of the metres it spans; uL: the ladder's spine, top, a decade, the foot's;
  // uL.w: how strong the landmarks' ticks with no name are; uG: the finest divisions' distance as a share of the ruler, in px, a px of the layout in units, the names' strength;
  // uT: a line's cell, the ruler's, the shade, 1 a phone (no units), 2 a headset (none either, and the names on the spine's left); uN: the names; uSharp: how much bolder the letters are, a line's least width and half its soft edge, px)
  const U = {
    uZ: DIVE.u.uZ, uR: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4() }, uT: { value: new THREE.Vector4() },
    uN: { value: Array.from({ length: NM }, () => new THREE.Vector3()) }, uCol: { value: v3(col) }, uLit: { value: v3(lit) }, uGrey: { value: v3(faint) }, uA: set.uA, uPx: K.U.uPx, uMap: { value: null }, uSharp: { value: new THREE.Vector3(0, SCALE.line[0], 0.75) },
    uTape: TAPE_U, uB: { value: Array.from({ length: TAPE.n }, () => new THREE.Vector4(0, 0, 0, -1)) }, uRow: { value: new THREE.Vector2() }, uGoal: { value: new THREE.Vector2() }, uF: { value: new THREE.Vector3() }, uX: { value: new THREE.Vector3(1, 0, 0) }, uY: { value: new THREE.Vector3(0, 1, 0) },
  };
  // ---- the parts, each a quad: aK (kind, a, b, under: 1 its dark edge and shade), aC (the corner, -1 to 1), aW (a text's width and height, in its letters' size), uv
  //   0 a division: a = its number;  1 the ruler's edge;  2 the bar to 10^a m;  3 the ladder's spine: a = 0 fallen, 1 to come;
  //   4 its tick at 10^a m;  5 a landmark's tick: a = its log10, b = its number;  6 the bead;  7 a name's hairline: b;
  //   8 the bar's value: a;  9 a tick's value: a;  10 a landmark's name: b;  11 its size: b;  12 the tape's letter: a = its place in the row, b = which of A, T, G, C;  13 the goal's name;  14 its hairline
  const P = [];
  for (const under of [1, 0]) {
    const p = (k, a, b) => P.push({ k, a: a || 0, b: b || 0, under });
    p(1); for (let i = 0; i < NG; i++) p(0, i); for (let i = 0; i < ND; i++) p(2, NT - i);
    p(3, 0); p(3, 1); for (let i = 0; i < NP; i++) p(4, NT - i);
    MK.forEach((m, i) => p(7, m.L, i)); MK.forEach((m, i) => p(5, m.L, i)); p(6); p(14);
  }
  // ---- the texts, one picture: the round values, each name and each name's size, as distances to their outline (0.5 on it, more inside, RIM px of the
  // picture to either end). They are measured, placed and painted by set.words, a generator the load runs (else the first update does), so not before the
  // app's letters have come: one after the other on a small canvas and each read back at once. A browser keeps what is drawn on a canvas and paints it when
  // the turn is over: all of them in one go held a Quest 3's page up for 31 to 48 ms, in front of the loading card. Being
  // read, a canvas that is kept in the page's own memory (willReadFrequently) paints there and then, inside the turn
  const TW = 1024, TH = 1024, EM = 36, RIM = 13, UP = 30, DOWN = 9, HIGH = UP + DOWN + 2 * RIM, doc = typeof document !== 'undefined' && document.createElement ? document : null;
  const font = w => `${w} ${EM}px B612, system-ui, sans-serif`;
  let WIDE = 5.5, now = false;   // (WIDE: the longest name's width, cells; now: no waiting for the letters, the first picture is due)
  const pix = doc ? new Uint8Array(TW * TH) : new Uint8Array([0]), tex = new THREE.DataTexture(pix, doc ? TW : 1, doc ? TH : 1, THREE.RedFormat);
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = !doc; U.uMap.value = tex;
  const text = (k, a, b, str, w) => { for (const under of [1, 0]) P.push({ k, a, b, under, str, w }); };
  DIVE_RULER.forEach((t, i) => { const n = NT - i; text(8, n, 0, t, 700); if (n >= SCALE.nBot && n % 3 === 0) text(9, n, 0, t, 700); });
  MK.forEach((m, i) => { text(10, m.L, i, m.name, 700); text(11, m.L, i, m.size, 400); });
  for (let j = 0; j < TAPE.n; j++) ['A', 'T', 'G', 'C'].forEach((c, i) => text(12, j, i, c, 700));   // (of the four at a place one shows)
  text(13, 0, 0, GOAL.name, 700);
  P.sort((p, q) => q.under - p.under);   // (every edge and shade first, then every line and letter: none lies on another's)
  const NQ = P.length, aC = new Float32Array(NQ * 12), aK = new Float32Array(NQ * 16), aW = new Float32Array(NQ * 8), uv = new Float32Array(NQ * 8), ix = [];
  P.forEach((q, i) => {
    aC.set([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 12 * i);
    for (let j = 0; j < 4; j++) aK.set([q.k, q.a, q.b, q.under], 16 * i + 4 * j);
    ix.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  });
  // how far each point of a line of squares lies from the nearest marked one: the lower hull of parabolas (Felzenszwalb and Huttenlocher), squares of px
  const far = 1e12, fF = new Float64Array(TW), fV = new Int32Array(TW), fZ = new Float64Array(TW + 1);
  const hull = (g, o, st, n) => {
    let k = 0; for (let q = 0; q < n; q++) fF[q] = g[o + q * st]; fV[0] = 0; fZ[0] = -Infinity; fZ[1] = Infinity;
    for (let q = 1; q < n; q++) { let s; for (;;) { const v = fV[k]; s = (fF[q] - fF[v] + q * q - v * v) / (2 * (q - v)); if (s > fZ[k]) break; k--; } fV[++k] = q; fZ[k] = s; fZ[k + 1] = Infinity; }
    k = 0; for (let q = 0; q < n; q++) { while (fZ[k + 1] < q) k++; const d = q - fV[k]; g[o + q * st] = d * d + fF[fV[k]]; }
  };
  const words = (function* () {
    if (!doc) return;
    if (doc.fonts && doc.fonts.load) { const L = [font(400), font(700)], t0 = performance.now(); for (const f of L) doc.fonts.load(f).catch(() => {}); while (!now && !L.every(f => doc.fonts.check(f)) && performance.now() - t0 < 3000) yield 'wait'; }
    const cv = doc.createElement('canvas'); cv.width = 512; cv.height = HIGH; const cx = cv.getContext('2d', { willReadFrequently: true }), out = new Float64Array(512 * HIGH), inn = new Float64Array(512 * HIGH), done = new Map(); cx.textBaseline = 'alphabetic';
    let x = 0, y = 0; WIDE = 4;
    for (let i = 0; i < NQ; i++) {
      const q = P[i]; if (!q.str) continue; const key = q.w + q.str; let r = done.get(key);
      if (!r) {
        cx.font = font(q.w); const w = Math.min(512, Math.ceil(cx.measureText(q.str).width) + 2 * RIM); if (w === 512) console.warn('dive scale: a name is wider than its canvas: ' + q.str);
        if (x + w > TW) { x = 0; y += HIGH; } r = [x, y, w]; x += w; done.set(key, r); if (y + HIGH > TH) { console.warn('dive scale: the letters\' picture is too small'); break; }
        cx.clearRect(0, 0, 512, HIGH); cx.fillStyle = '#fff'; cx.fillText(q.str, RIM, RIM + UP); const d = cx.getImageData(0, 0, w, HIGH).data, N = w * HIGH;
        for (let j = 0; j < N; j++) { const a = d[4 * j + 3] / 255, e = 0.5 - a; out[j] = a <= 0 ? far : a >= 1 ? 0 : e > 0 ? e * e : 0; inn[j] = a >= 1 ? far : a <= 0 ? 0 : e < 0 ? e * e : 0; }
        yield;
        for (const g of [out, inn]) { for (let j = 0; j < w; j++) { hull(g, j, w, HIGH); if (j % 100 === 99) yield; } yield; for (let j = 0; j < HIGH; j++) { hull(g, j * w, 1, w); if (j % 25 === 24) yield; } yield; }
        for (let j = 0; j < N; j++) pix[TW * (TH - 1 - r[1] - (j / w | 0)) + r[0] + j % w] = Math.max(0, Math.min(255, Math.round(255 * (0.5 - (Math.sqrt(out[j]) - Math.sqrt(inn[j])) / (2 * RIM)))));
        yield;
      }
      const a = r[0] / TW, b = 1 - (r[1] + HIGH) / TH, c = (r[0] + r[2]) / TW, e = 1 - r[1] / TH; uv.set([a, b, c, b, c, e, a, e], 8 * i);
      for (let j = 0; j < 4; j++) aW.set([r[2] / EM, HIGH / EM], 8 * i + 2 * j);
      if (q.k === 10) WIDE = Math.max(WIDE, 0.7 * (r[2] - 2 * RIM) / EM);
    }
    tex.needsUpdate = true; geo.attributes.aW.needsUpdate = geo.attributes.uv.needsUpdate = true;
  })();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(aC, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(aK, 4)); geo.setAttribute('aW', new THREE.BufferAttribute(aW, 2)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(ix);

  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aK; attribute vec2 aW;
uniform float uZ, uPx; uniform vec3 uSharp; uniform vec4 uR, uL, uG, uT; uniform vec3 uN[${NM}]; uniform vec3 uCol, uLit, uGrey, uF, uX, uY; uniform vec4 uB[${TAPE.n}]; uniform vec2 uTape, uRow, uGoal;   // (uB: where the row's letters stand and which each is; uRow: the first's number, a letter's size; uGoal: how large the goal's name is, and how much it shows; uF, uX, uY: the focus, and right and up as you look at it)
varying vec4 vC, vS; varying vec3 vT;                 // vC: its colour, or -1, a px of the layout in real ones and how far the shade goes: the dark under it; vS: across and along the line, half its width and length, px, or a text's px of its picture in a real one; vT: uv, 1 a text
const vec2 EDGE = vec2(${(RIM / EM).toFixed(4)}, ${((RIM + DOWN) / EM).toFixed(4)});   // (a text's own corner: how far left of its first letter and under its line, in its size)
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
float ladY(float L) { return uL.y - (${NT.toFixed(1)} - L) * uL.z; }
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
${TAPE_LIT}const vec3 TAN = vec3(${new THREE.Color(GOAL.tan).toArray().map(v => v.toFixed(3)).join(', ')}), LETTER[4] = vec3[4](${HELIX_LETTERS.map(h => 'vec3(' + new THREE.Color(h).lerp(new THREE.Color('#ffffff'), .25).toArray().map(v => v.toFixed(3)).join(', ') + ')').join(', ')});
vec3 O = vec3(0.0), X = vec3(1.0, 0.0, 0.0), Y = vec3(0.0, 1.0, 0.0);   // (where a part's own plane stands: the group's, but for what stands by a thing)
vec4 at(vec2 v) { return projectionMatrix * modelViewMatrix * vec4(O + X * v.x + Y * v.y, 1.0); }
void main() {
  float k = aK.x, px = uG.z, side = uT.w > 1.5 ? -1.0 : 1.0, a = 1.0, wide = 0.0, round = 0.0; vec2 A = vec2(0.0), B = vec2(0.0); vec3 c = uCol, quiet = mix(uGrey, uCol, 0.7); vT = vec3(uv, 0.0); vS = vec4(0.0);
  if (k > 7.5 && k < 13.5) {                          // the texts
    float e = 0.7 * uT.x; vec2 p;   // (e: the letters' size; p: where its line begins)
    if (k < 8.5) {                                    // (over the bar's own end, at zero, where it stands still: letters that slide with a division crawl. One value turns into the next in its place, in a sixth of a second or less: the ruler never stands there without a number)
      float s = pow(10.0, aK.y - uR.w); a = ss(0.0895, 0.0911, s) * (1.0 - ss(0.895, 0.911, s)); e = 0.7 * uT.y; p = vec2(uR.x, uR.y + 21.0 * px);
    } else if (k < 9.5) {
      a = 1.0 - min(uT.w, 1.0); c = quiet; e *= 0.86; p = vec2(uL.x - 13.0 * px - (aW.x - 2.0 * EDGE.x) * e, ladY(aK.y) - 0.385 * e);
    } else if (k > 12.5) {
      a = uGoal.y * uG.w; e = uGoal.x; O = uF; X = uX; Y = uY; c = TAN; p = vec2(${GOAL.at[0].toFixed(3)} - (aW.x - 2.0 * EDGE.x) * e, ${GOAL.at[1].toFixed(3)} - 0.35 * e);
    } else if (k > 11.5) {
      vec4 b = uB[int(aK.y + 0.5)]; float s = uRow.x + aK.y, x = uTape.x - s; a = abs(b.w - aK.z) < 0.5 ? tapeOn(x, s) * uG.w : 0.0; O = b.xyz; X = uX; Y = uY; e = uRow.y; p = e * vec2(EDGE.x - 0.5 * aW.x, -0.35);
      c = mix(LETTER[int(aK.z + 0.5)], vec3(1.0, 0.98, 0.93), uTape.y * exp2(-0.9 * max(x, 0.0)));
    } else {                                          // (a name on its own height, its size under it)
      vec3 n = uN[int(aK.z + 0.5)]; a = ss(0.0, 0.8, n.y) * uG.w; p = vec2(uL.x + side * 21.0 * px, n.x - 0.385 * e);
      if (k < 10.5) c = mix(mix(quiet, uCol, ss(0.82, 1.0, n.y)), uLit, n.z); else { c = mix(quiet, uLit, 0.8 * n.z); p.y -= 1.12 * e; e *= 0.8; }
      if (side < 0.0) p.x -= (aW.x - 2.0 * EDGE.x) * e;
    }
    if (a < 0.004) { gl_Position = OUT; return; }
    vec4 q = at(p + e * (0.5 * aW - EDGE)); float u = q.w / (uPx * projectionMatrix[1][1]);   // (u: a real pixel here, in units)
    vS = vec4(u * ${EM}.0 / e, 0.0, 0.0, 0.0); vC = aK.w > 0.5 ? vec4(-1.0, px / u, min(5.2 * px / u, ${(RIM - 1).toFixed(1)} / vS.x), a) : vec4(c, a); vT.z = 1.0;
    gl_Position = at(p + e * (0.5 * (position.xy + 1.0) * aW - EDGE)); return;
  }
  if (k < 0.5) {                                      // a division: i of the finest that show; S: how far apart its own kind stand, px: what it is as tall and as strong as
    float i = aK.y, s = i * uG.x, t10 = step(abs(mod(i + 0.5, 10.0) - 0.5), 0.1), t100 = step(abs(mod(i + 0.5, 100.0) - 0.5), 0.1), five = step(abs(mod(i + 0.5, 5.0) - 0.5), 0.1);
    float S = i < 0.5 ? 1e4 : uG.y * (t100 > 0.5 ? 100.0 : t10 > 0.5 ? 10.0 : 1.0), mid = five * (1.0 - t10);
    a = mix(ss(${SCALE.fine[0]}.0 + 1.0, ${SCALE.fine[1]}.0, S), ss(${SCALE.fine[0]}.0, ${SCALE.fine[1] - 5}.0, S), mid) * (1.0 - ss(0.9, 1.0, s)) * 0.8;
    if (s > 1.0) a = 0.0;
    float h = mix(5.0, 11.0, ss(1.0, 2.2, log(S) * 0.4342945)) * (1.0 + 0.45 * mid);
    A = vec2(uR.x + uR.z * s, uR.y); B = A + vec2(0.0, h * px);
  } else if (k < 1.5) { A = uR.xy; B = A + vec2(uR.z, 0.0); a = 0.75; }
  else if (k < 2.5) {
    float s = pow(10.0, aK.y - uR.w); a = ss(0.086, 0.094, s) * (1.0 - ss(0.88, 0.97, s)); A = uR.xy;   // (the next, ten times shorter, comes in as it goes)
    B = A + vec2(uR.z * min(s, 1.0), 0.0); wide = 3.2;
  } else if (k < 3.5) {
    float b = ladY(clamp(uZ, ${SCALE.nBot.toFixed(1)}, ${(NT + 0.3).toFixed(1)}));
    A = vec2(uL.x, aK.y < 0.5 ? ladY(${(NT + 0.3).toFixed(1)}) : b); B = vec2(uL.x, aK.y < 0.5 ? b : ladY(${SCALE.nBot.toFixed(1)})); a = 0.9; if (aK.y > 0.5) c = mix(uGrey, uCol, 0.15);   // (what lies ahead is a quieter colour, no fainter)
  } else if (k < 4.5) {
    float big = step(abs(mod(aK.y + 9.5, 3.0) - 0.5), 0.1); A = vec2(uL.x, ladY(aK.y)); B = A - vec2(side * (big > 0.5 ? 9.0 : 5.0) * px, 0.0); a = 0.9; if (aK.y < uZ) c = mix(uGrey, uCol, big > 0.5 ? 0.4 : 0.15);
  } else if (k < 5.5) {
    vec3 n = uN[int(aK.z + 0.5)]; A = vec2(uL.x, ladY(aK.y)); B = A + vec2(side * 6.0 * px, 0.0); c = mix(aK.y > uZ || n.y > 0.5 ? uCol : quiet, uLit, n.z * n.y); a = max(0.8 * uL.w, 0.9 * n.y);
  } else if (k < 6.5) { A = B = vec2(uL.x, ladY(uZ)); c = uLit; round = 12.0; }
  else if (k > 13.5) { a = 0.9 * uGoal.y * uG.w; O = uF; X = uX; Y = uY; A = vec2(${(GOAL.at[0] + .02).toFixed(3)}, ${GOAL.at[1].toFixed(3)}); B = vec2(${GOAL.line.map(v => v.toFixed(3)).join(', ')}); c = TAN; }
  else {                                              // from the dot to its name, wherever that waits
    vec3 n = uN[int(aK.z + 0.5)]; a = ss(0.0, 0.8, n.y) * uG.w; A = vec2(uL.x + side * 5.0 * px, ladY(aK.y)); B = vec2(uL.x + side * 16.5 * px, n.x); c = mix(mix(quiet, uCol, ss(0.82, 1.0, n.y)), uLit, n.z);
  }
  if (a < 0.004) { gl_Position = OUT; return; }
  // the quad: the line, its soft edge and, under it, the shade. u: a real pixel of this picture at this place, in units; a line is as wide
  // as the layout asks and never under uSharp.y of them
  vec4 q = at(0.5 * (A + B));
  float u = q.w / (uPx * projectionMatrix[1][1]), hw = 0.5 * (round > 0.0 ? max(round * px / u, 3.5) : max(max(wide, 1.3) * px / u, uSharp.y));
  vec2 d = B - A; float l = length(d), hl = 0.5 * l / u, e = aK.w > 0.5 ? max(5.2 * px / u, 3.2) : uSharp.z + 0.25;
  d = l > 1e-9 ? d / l : vec2(1.0, 0.0); vec2 o = vec2((hw + e) * position.y, (hl + (round > 0.0 ? hw : 0.0) + e) * position.x);
  vS = vec4(o, hw, round > 0.0 ? -e : hl); vC = aK.w > 0.5 ? vec4(-1.0, px / u, e, a) : vec4(c, a);
  gl_Position = at(0.5 * (A + B) + u * (d * o.y + vec2(-d.y, d.x) * o.x));
}`, fragmentShader: `uniform sampler2D uMap; uniform float uA; uniform vec3 uSharp; uniform vec4 uT; varying vec4 vC, vS; varying vec3 vT;
const vec3 DARK = vec3(0.02, 0.03, 0.05);
void main() {
  // the distance to its edge, px: a letter's, a ball's, or a box's
  float d = vT.z > 0.5 ? (0.5 - texture2D(uMap, vT.xy).r) * ${(2 * RIM).toFixed(1)} / vS.x - uSharp.x : vS.w < 0.0 ? length(vS.xy) - vS.z : max(abs(vS.x) - vS.z, abs(vS.y) - vS.w);
  if (vC.r < 0.0) {                                   // the dark under it: an edge as wide everywhere, and a soft shade beyond it
    float r = vC.g, s = clamp(1.0 - d / vC.b, 0.0, 1.0); s = max(0.88 * (1.0 - smoothstep(0.55 * r, 2.0 * r, d)), uT.z * s * s);
    gl_FragColor = vec4(DARK, s * pow(vC.a, 0.75) * uA); return;
  }
  float e = uSharp.z * (vT.z > 0.5 ? 0.7 : 1.0); gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(-e, e, d)) * uA);
}` });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'scale'; mesh.frustumCulled = false; mesh.renderOrder = 100;
  set.mats.push(mat); set.group.add(mesh);

  const _sm = new THREE.Matrix4(), _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), side = { w: 0, h: 0, bare: null, x: 0 };
  // the story's panel on a wide page: its right edge, CSS px (asked for once a size of the page)
  function panelX(w, h) {
    const bare = !!GL.bare; if (side.w === w && side.h === h && side.bare === bare) return side.x;
    const p = GL.wide && !bare && doc && doc.getElementById('panel'), r = p && p.getBoundingClientRect(); if (r && !r.width) return 0;   // (not laid out yet: asked again)
    side.w = w; side.h = h; side.bare = bare; return (side.x = r && r.left < w / 2 ? r.right : 0);
  }
  // the layout, into SCALE.lay, in the group's plane; returns the ruler's length in px (which divisions show)
  function layout() {
    const G = SCALE.lay, c = typeof GL !== 'undefined' && GL.camera, g = set.group;
    if (DIVE.xr || !c || !c.projectionMatrix) {
      const X = SCALE.xr, xr = DIVE.xr;
      // (it stands where it stands, in the room, and turns on its own middle to face your head: XR.head, in GL.world's frame, only read)
      let hx = 0, hz = DIVE.seat.ahead / DIVE.seat.m;
      if (xr) {
        if (typeof XR !== 'undefined' && XR.on && GL.rig && GL.world) { _sm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _s0.copy(XR.head).applyMatrix4(_sm); hx = _s0.x; hz = _s0.z; }
        g.position.set(X.at[0], X.at[1], X.at[2]); hx -= X.at[0]; hz -= X.at[2];
        g.rotation.set(X.lean, hx * hx + hz * hz > 0.02 ? Math.atan2(hx, hz) : 0, 0, 'YXZ');   // (square to your look)
      }
      G.len = 2 * X.win; G.rx = -X.win; G.ry = X.ry; G.lx = X.lx; G.top = X.top; G.per = (X.top - X.bot) / (NT - SCALE.nBot); G.phone = xr ? 2 : 0; G.side = xr ? -1 : 1; G.cell = X.cell; G.value = X.value; G.u = X.cell / SCALE.cell;
      return G.len * (typeof XR !== 'undefined' && XR.viewH || 1600) * 0.5 * SCALE.eye[0] / SCALE.eye[1];
    }
    // (the view's edges at the focus's depth, in the group's own units: the focus and a unit right and up projected, with
    // this frame's matrices: the engine has updated the page camera's matrixWorld; a page at rest draws nothing more, so
    // last frame's would leave a resize half done; nothing asked of a headset's eyes: this is the page's branch)
    G.side = 1; g.position.set(0, 0, 0); g.updateWorldMatrix(true, false);
    _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(g.matrixWorld);
    _s0.set(0, 0, 0).applyMatrix4(_sm); _s1.set(1, 0, 0).applyMatrix4(_sm); _s2.set(0, 1, 0).applyMatrix4(_sm);
    const bx = _s1.x - _s0.x, by = _s2.y - _s0.y;
    if (!(bx > 1e-6 && by > 1e-6)) return 400;
    const w = typeof innerWidth === 'number' ? innerWidth : 1280, h = typeof innerHeight === 'number' ? innerHeight : 800, u = 2 / (by * h);   // (u: a CSS px in units)
    // (a phone's chapter title stands in the middle down to 104 px: upright, the ladder starts below it; on its side, where there is
    // width and no height, it stands right of the title, from under the top bar to over the subtitles)
    const phone = w < 640 || h < 500 ? 1 : 0, lying = phone && w > h, xR = (1 - _s0.x) / bx, xL = (-1 - _s0.x) / bx, yT = (1 - _s0.y) / by;
    const cell = SCALE.cell * (phone ? 0.73 : 1) * u, right = xR - (phone ? 6 : 14) * u, names = WIDE * cell + 5 * u;   // (the longest name's width, and what stands between it and the ladder beside the 16 px below)
    G.cell = cell; G.value = SCALE.value * (phone ? 0.83 : 1) * u; G.u = u; G.phone = phone; G.ry = phone ? SCALE.y : Math.min(SCALE.y + 0.12, (-1 - _s0.y) / by + SCALE.low[GL.bare ? 1 : 0] * u);
    G.lx = Math.min(lying ? 330 * u : xR, right - names - 16 * u);
    // the ruler: under the focus, as long as leaves the panel and the ladder's units free
    const from = Math.max(xL + 24 * u, phone ? -9 : panelX(w, h) * 2 / (bx * w) + xL + 28 * u), to = phone ? xR - 24 * u : G.lx - 4.6 * cell;
    G.len = Math.min(2 * SCALE.win, Math.max(0.5, to - from)); G.rx = Math.max(from, Math.min(to - G.len, -0.5 * G.len));
    G.top = lying ? yT - 72 * u : phone ? yT - 128 * u : Math.min(G.ry + SCALE.tall * cell, SCALE.top, yT - 84 * u);
    G.per = Math.max(0.02, (G.top - (lying ? yT - (h - 174) * u : phone ? SCALE.y + 60 * u : G.ry)) / (NT - SCALE.nBot));
    return G.len / u;
  }
  // the focus, and right and up as you look at it (its picture's on a page, from your seat round you), and the row of letters: each straight over its base (or under it), clear of the helix, in the group's own frame
  const _tq = new THREE.Quaternion(), _ti = new THREE.Quaternion(), _tt = new THREE.Vector3(), _tn = new THREE.Vector3(), _tx = new THREE.Vector3(), _ty = new THREE.Vector3();
  function facing() {
    if (DIVE.xr) { _tx.set(1, 0, 0); _ty.set(0, DNA_SEAT[2], -DNA_SEAT[1]).normalize(); } else { const e = GL.camera.matrixWorld.elements; _tx.set(e[0], e[1], e[2]); _ty.set(e[4], e[5], e[6]); }
    _ti.copy(set.group.quaternion).invert(); U.uF.value.copy(set.group.position).negate().applyQuaternion(_ti); U.uX.value.copy(_tx).applyQuaternion(_ti); U.uY.value.copy(_ty).applyQuaternion(_ti);
  }
  function row(Z) {
    const f = tapeAt(Z).x, H = DIVE.sets.helix, B = U.uB.value; if (f < -90 || !H || !H.group.visible) { for (const b of B) b.w = -1; return; }
    const A = FORMS.anchor('dna.way'), k = 1 / dnaUnit(Z), u = DIVE.xr ? 1 : SCALE.lay.u, ends = DIVE.xr ? TAPE.xr : TAPE.page, e = Math.max(ends[0] * u, Math.min(ends[1] * u, 0.36 * k)), first = Math.ceil(f - TAPE.keep - 0.5);
    _tq.copy(DIVE.root.quaternion).multiply(H.group.quaternion); _tn.copy(_ty).multiplyScalar((DIVE.xr ? -1 : 1) * (1.3 * k + 0.7 * e));   // (round you under it: over it stands the reader, as pale as they are)
    for (let j = 0; j < TAPE.n; j++) { const o = 8 * (first + j - HELIX_FROM); _tt.set(A[o], A[o + 1], A[o + 2]).multiplyScalar(k).applyQuaternion(_tq).add(_tn).sub(set.group.position).applyQuaternion(_ti); B[j].set(_tt.x, _tt.y, _tt.z, A[o + 7] % 4); }
    U.uRow.value.set(first, e);
  }
  return Object.assign(set, {
    params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [], words,
    cam: { default: [0, 0, 3.5, 0, 0, 0] },
    prime: [geo, tex],
    update(S) {
      if (!tex.version) { now = true; for (const x of words); }   // (nobody has painted the words yet)
      const Z = S.dz, G = SCALE.lay, long = layout(), lg = Z + Math.log10(G.len / 2);   // (2 view units are 10^Z m: the ruler spans len / 2 of that)
      // the finest divisions that show: the smallest power of ten whose steps stand at least fine[0] px apart
      const m = Math.ceil(Math.log10(SCALE.fine[0] / long) + lg - 1e-9), step = Math.pow(10, m - lg);
      U.uR.value.set(G.rx, G.ry, G.len, lg); U.uL.value.set(G.lx, G.top, G.per, scaleSs(G.per / G.u, 18, 28));
      if (DIVE.xr) U.uSharp.value.set(SCALE.grow[1], SCALE.line[1], 1.25); else U.uSharp.value.set(SCALE.grow[0], SCALE.line[0], 0.75);   // (a page's lines and letters stand still and may be sharp; a head never does: the widths and edges that swing least as a line crosses pixels)
      const lm = typeof XR !== 'undefined' && XR && XR.lm;
      U.uG.value.set(step, step * long, G.u, DIVE.xr && lm === 'hidden' ? 0 : 1);
      U.uT.value.set(G.cell, G.value, DIVE.xr ? (DIVE.ar ? SCALE.shade.ar : SCALE.shade.vr) : SCALE.shade.page, G.phone);
      facing(); row(Z); U.uGoal.value.set(DIVE.xr ? GOAL.xr : 0.7 * G.cell, scaleSs(-Z, -GOAL.from[0], -GOAL.from[1]) * (1 - scaleSs(-Z, -GOAL.to[0], -GOAL.to[1]))); scaleNames(Z); for (let i = 0; i < MK.length; i++) { const n = SCALE_NAMES[i]; U.uN.value[i].set(n[0], n[1], n[2]); }
    },
    counts() { return { draws: 1, tris: 2 * NQ, points: 0, segs: 0 }; },
  });
};
