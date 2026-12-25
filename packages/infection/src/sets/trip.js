// The way itself (trip_at: seconds along it) and its instrument: a ruler that is true at what you look at, a ladder of powers of ten from the Earth to a protein with a few things
// at their true sizes on it, and how fast time runs here. All one fine drawing at the edge of the view. It is All the way in 3's (packages/dive3/src/sets/scale.js at 80500f925,
// which says why everything in it is as it is), with its own landmarks, the pace of time added, and its letters painted while the story loads.
//   RULER: what is drawn (made once, before the set), RULER.prep(ms) paints the letters; SCALE: the layout; TRIP drives it (sets/world.js)
const SCALE = {
  win: 0.6, y: -0.76, low: [94, 186], nTop: 7, nBot: -9, top: 0.82,   // (win: the ruler's half length on a page; y: how far under the focus; low: on a wide page, its place over the window's foot, CSS px: just over the timeline, out of the middle; in focus mode, while the story runs, over the subtitles)
  // a headset: the block's middle (view units from the focus: 27 degrees to the right of you, 1.03 m off as the story's panel is, 9 degrees under
  // your eyes: the longest name ends 38 degrees out, inside the picture of the left eye too, which ends at 40 while you look ahead; further out its end was seen by one eye alone),
  // then in its own plane the ruler's half length and height, the spine, the ladder's top and foot, a letter's cell and the ruler's
  xr: { at: [1.296, 1.525, 0.827], win: 0.448, ry: -0.784, lx: -0.176, top: 0.76, bot: -0.336, cell: 0.092, value: 0.112 },
  cell: 26, value: 30, tall: 15,   // (a page's: a line's cell, the ruler's, CSS px, a phone's 19 and 25; how many cells high its ladder is, standing on the ruler's line as the headset's does: as tall as the window it was a thin pole with nothing on it; the letters' size, a name's, is 0.7 of it, a number's 0.86 and a size's 0.8 of that)
  line: [1.6, 2.6], fine: [5, 14],  // (px: a line's least width on a page, in an eye; the least distance of two divisions, and where the finest are in full)
  shade: { page: 0.7, vr: 0.7, ar: 0.85 },   // (how dark the soft shade round lines and letters is, beyond their dark edge)
  grow: [0.1, 0.3],          // (px: how much bolder than drawn the letters are on a page, in an eye: light letters on a dark edge look thin)
  eye: [0.83, 2.92],         // (an eye's picture: 1 / tan of half its height, and the block's distance in units: only for which divisions show)
  lay: { len: 1.2, rx: -0.6, ry: -0.76, lx: 1.05, top: 0.215, per: 0.061, phone: 0, cell: 0.065, value: 0.075, u: 0.0025, side: 1 },
};
// the landmarks: the key of its name (text.json, mark.*), its size in metres
let SCALE_MARKS = null, SCALE_NAMES = null, TEMPI = null, RULER = null;   // (made as the load asks for them: the words are not read yet when this file runs)
const scaleMarks = () => [['earth', 12.742e6], ['hop', 7.6e6], ['vienna', 3e4], ['fog', 300], ['plane', 64], ['person', 1.7], ['nose', .05], ['spit', 2e-5], ['cell', 9e-6], ['virus', 1.2e-7], ['hook', 1.35e-8]].map(([k, m]) => ({ key: k, name: T('mark.' + k), L: Math.log10(m), size: scaleRound(m) }));
function scaleRound(m) {
  const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, '\u00b5m'], [1e-9, 'nm']].find(x => m >= x[0] * .999), v = m / u[0]; return num(+v.toPrecision(v >= 1000 ? 3 : 2) >= 100 ? Math.round(+v.toPrecision(v >= 1000 ? 3 : 2)) : 0) === '0' ? +v.toPrecision(2) + ' ' + u[1] : num(+v.toPrecision(v >= 1000 ? 3 : 2)) + ' ' + u[1];
}
const scaleLadY = L => SCALE.lay.top - (SCALE.nTop - L) * SCALE.lay.per;
const scaleSs = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// The names at Z (log10 of the view's width in metres): SCALE_NAMES[i] = [height, strength, brightness]. The one whose size is nearest shows, and paler the next smaller one; half way between two the first goes out,
// then the second slides from where it waited to its own place. By Z alone, so a jump, a fall and a rise give the same
const SCALE_WAIT = .82, SCALE_GAP = 2, scaleLit = (Z, i) => 1 - scaleSs(Math.abs(Z - SCALE_MARKS[i].L), .3, .7);
function scaleNames(Z) {
  const M = SCALE_MARKS, G = SCALE.lay, gap = SCALE_GAP * G.cell; for (let i = 0; i < M.length; i++) { const n = SCALE_NAMES[i]; n[0] = scaleLadY(M[i].L); n[1] = n[2] = 0; }
  const turn = i => (M[i - 1].L + M[i].L) / 2, half = i => Math.min(.12, (M[i - 1].L - M[i].L) * .3);   // (where the names change over from i - 1 to i)
  let c = 0; while (c + 1 < M.length && Z < turn(c + 1) + half(c + 1)) c++;
  const u = c ? Math.max(0, Math.min(1, (turn(c) + half(c) - Z) / (2 * half(c)))) : 1, me = SCALE_NAMES[c], y = me[0]; me[1] = 1; me[2] = scaleLit(Z, c);
  if (c && u < 1) {
    const o = SCALE_NAMES[c - 1], y0 = o[0], on = scaleSs(u, .35, .9), far = Math.abs(y - y0) >= gap ? y : y0 - gap;
    o[1] = 1 - scaleSs(u, 0, .45); o[2] = scaleLit(Z, c - 1); me[0] = y + (far - y) * (1 - scaleSs(u, .45, .85)); me[1] = SCALE_WAIT + (1 - SCALE_WAIT) * on; me[2] *= on;
  }
  if (c + 1 < M.length) { const n = SCALE_NAMES[c + 1]; if (Math.abs(n[0] - y) < gap) n[0] = y - gap; n[1] = SCALE_WAIT * (c ? scaleSs(u, .75, 1) : 1); }
}
// explore mode on a page: the room the whole Earth has in the picture (wayRoom, engine/e4_explore.js): on: how much of it holds here; k: how much further the view stands back; x, y: how far the picture goes over, CSS px;
// ry: the ruler's place over the window's foot, CSS px; hide: how far the ladder steps back, where there is no width for both
TRIP.room = { on: 0, k: 1, x: 0, y: 0, ry: 0, hide: 0, set: false };
// how fast time runs: [story second from which it holds, its words' key ('': none)], by the score (sets/way.js, TEMPO)
const scaleTempi = () => [...new Set(TEMPO.map(p => p[1]).filter(Boolean))].map(k => ({ key: k, text: T('pace.' + k) }));
// how much of it shows: no ruler where nothing has a length (the map folded by days, the net of proteins); on a page the ladder stands in the picture, so it comes as the scale changes and goes
// once it stands still
const scaleOn = (t, v, xr) => {
  const out = (a, b) => Math.min(scaleSs(t, a, a + 1.2), 1 - scaleSs(t, b - 1.2, b)), d = 1 - Math.max(out(MARK.bare, MARK.fly + 2), out(MARK.net, MARK.out)), at = s => TRIP.rawAt(t + s).lw, a = at(-1.6), b = at(-.4), c = at(.9);
  return v.set(d, xr ? d : d * scaleSs(Math.abs(b - a) + Math.abs(c - b), .1, .4) * (1 - out(MARK.wave + 5.5, MARK.bare + 1)));   // (nor on the flat map, whose rings have their own kilometres)
};
function clockAt(t, v) {
  let i = 0; while (i + 1 < TEMPO.length && TEMPO[i + 1][0] <= t) i++;
  const ix = k => TEMPI.findIndex(p => p.key === k), u = scaleSs(t - TEMPO[i][0], 0, .8), a = i ? TEMPO[i - 1][1] : '', b = TEMPO[i][1];
  return a === b ? v.set(ix(b), b ? 1 : 0, -1, 0) : v.set(a ? ix(a) : -1, a ? 1 - Math.min(1, 2 * u) : 0, b ? ix(b) : -1, b ? Math.max(0, 2 * u - 1) : 0);
}

function makeRuler() {
  SCALE_MARKS = scaleMarks(); SCALE_NAMES = SCALE_MARKS.map(() => new Float64Array(3)); TEMPI = scaleTempi();
  const VALUES = ['10,000 km', '1,000 km', '100 km', '10 km', '1 km', '100 m', '10 m', '1 m', '10 cm', '1 cm', '1 mm', '100 \u00b5m', '10 \u00b5m', '1 \u00b5m', '100 nm', '10 nm', '1 nm', '0.1 nm'];
  const NT = SCALE.nTop, ND = 18, NP = SCALE.nTop - SCALE.nBot + 1, MK = SCALE_MARKS, NM = MK.length, NG = 121;
  // ---- the parts, each a quad: aK (kind, a, b, under: 1 its dark edge and shade), aC (the corner, -1 to 1), aW (a text's width and height, in its letters' size), uv
  //   0 a division: a = its number;  1 the ruler's edge;  2 the bar to 10^a m;  3 the ladder's spine: a = 0 fallen, 1 to come;
  //   4 its tick at 10^a m;  5 a landmark's tick: a = its log10, b = its number;  6 the bead;  7 a name's hairline: b;
  //   8 the bar's value: a;  9 a tick's value: a;  10 a landmark's name: b;  11 its size: b
  const P = [];
  for (const under of [1, 0]) {
    const p = (k, a, b) => P.push({ k, a: a || 0, b: b || 0, under });
    p(1); for (let i = 0; i < NG; i++) p(0, i); for (let i = 0; i < ND; i++) p(2, NT - i);
    p(3, 0); p(3, 1); for (let i = 0; i < NP; i++) p(4, NT - i);
    MK.forEach((m, i) => p(7, m.L, i)); MK.forEach((m, i) => p(5, m.L, i)); p(6);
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
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = !doc;
  const text = (k, a, b, str, w) => { for (const under of [1, 0]) P.push({ k, a, b, under, str, w }); };
  VALUES.forEach((t, i) => { const n = NT - i; text(8, n, 0, t, 700); if (n >= SCALE.nBot && n % 3 === 0) text(9, n, 0, t, 700); });
  MK.forEach((m, i) => { text(10, m.L, i, m.name, 700); text(11, m.L, i, m.size, 400); });
  TEMPI.forEach((p, i) => text(12, 0, i, p.text, 400));   // (how fast time runs)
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
  function* words() {
    if (!doc) return;
    if (doc.fonts && doc.fonts.load) { const L = [font(400), font(700)], t0 = performance.now(); for (const f of L) doc.fonts.load(f).catch(() => {}); while (!now && !L.every(f => doc.fonts.check(f)) && performance.now() - t0 < 3000) yield 'wait'; }
    const cv = doc.createElement('canvas'); cv.width = 512; cv.height = HIGH; const cx = cv.getContext('2d', { willReadFrequently: true }), out = new Float64Array(512 * HIGH), inn = new Float64Array(512 * HIGH), done = new Map(); cx.textBaseline = 'alphabetic';
    let x = 0, y = 0; WIDE = 4;
    for (let i = 0; i < NQ; i++) {
      const q = P[i]; if (!q.str) continue; const key = q.w + q.str; let r = done.get(key);
      if (!r) {
        cx.font = font(q.w); const w = Math.min(512, Math.ceil(cx.measureText(q.str).width) + 2 * RIM); if (w === 512) console.warn('infection ruler: a name is wider than its canvas: ' + q.str);
        if (x + w > TW) { x = 0; y += HIGH; } r = [x, y, w]; x += w; done.set(key, r); if (y + HIGH > TH) { console.warn('infection ruler: the letters\' picture is too small'); break; }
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
    tex.needsUpdate = true;
  }
  let job = null, done = false;
  function prep(ms) { if (done) return true; job = job || words(); const end = performance.now() + (ms || 3); let r; do r = job.next(); while (!r.done && r.value !== 'wait' && performance.now() < end); return (done = !!r.done); }
  return { NT, NM, NQ, RIM, DOWN, EM, tex, aC, aK, aW, uv, ix, wide: () => WIDE, prep, all() { now = true; while (!prep(50)) { /* (nobody asked for the letters before) */ } } };
}
const ruler = () => RULER || (RULER = makeRuler());

SETS.trip = function (K) {
  const { THREE } = K, R = ruler(), set = K.newSet('trip'), v3 = c => { const [r, g, b] = K.rgb(c); return { value: new THREE.Color(r, g, b) }; }; let inXR = false; if (!R.prep(1)) R.all();
  // (uR: the ruler's left end, height, length, log10 of the metres it spans; uL: the ladder's spine, top, a decade, the foot's; uG: the finest divisions; uT: a line's cell, the ruler's, the shade, a phone; uN: the names;
  // uSharp: how much bolder the letters are, a line's least width and half its soft edge, px; uClock: which words of time, how strong, twice)
  const U = { uZ: { value: 0 }, uR: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4() }, uT: { value: new THREE.Vector4() }, uClock: { value: new THREE.Vector4(-1, 0, -1, 0) }, uOn: { value: new THREE.Vector2(1, 1) }, uUp: { value: 0 },
    uN: { value: Array.from({ length: R.NM }, () => new THREE.Vector3()) }, uCol: v3('#e8f1ff'), uLit: v3('#ffd27a'), uGrey: v3('#8fa3bd'), uA: set.uA, uPx: K.U.uPx, uMap: { value: R.tex }, uSharp: { value: new THREE.Vector3(0, SCALE.line[0], .75) } };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(R.aC, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(R.aK, 4)); geo.setAttribute('aW', new THREE.BufferAttribute(R.aW, 2)); geo.setAttribute('uv', new THREE.BufferAttribute(R.uv, 2)); geo.setIndex(R.ix);
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aK; attribute vec2 aW;
uniform float uZ, uPx; uniform vec3 uSharp; uniform vec4 uR, uL, uG, uT, uClock; uniform vec2 uOn; uniform float uUp; uniform vec3 uN[${R.NM}]; uniform vec3 uCol, uLit, uGrey;
varying vec4 vC, vS; varying vec3 vT;                 // vC: its colour, or -1, a px of the layout in real ones and how far the shade goes: the dark under it; vS: across and along the line, half its width and length, px, or a text's px of its picture in a real one; vT: uv, 1 a text
const vec2 EDGE = vec2(${(R.RIM / R.EM).toFixed(4)}, ${((R.RIM + R.DOWN) / R.EM).toFixed(4)});   // (a text's own corner: how far left of its first letter and under its line, in its size)
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
float ladY(float L) { return uL.y - (${R.NT.toFixed(1)} - L) * uL.z; }
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
float on(float k) { return k < 2.5 || (k > 7.5 && k < 8.5) ? uOn.x : k > 11.5 ? 1.0 : uOn.y; }   // (the ruler, the ladder; how fast time runs is always said)
void main() {
  float k = aK.x, px = uG.z, a = 1.0, wide = 0.0, round = 0.0; vec2 A = vec2(0.0), B = vec2(0.0); vec3 c = uCol, quiet = mix(uGrey, uCol, 0.7); vT = vec3(uv, 0.0); vS = vec4(0.0);
  if (k > 7.5) {                                      // the texts
    float e = 0.7 * uT.x; vec2 p;   // (e: the letters' size; p: where its line begins)
    if (k < 8.5) {                                    // (over the bar's own end, at zero, where it stands still: letters that slide with a division crawl. One value turns into the next in its place, in a sixth of a second or less: the ruler never stands there without a number)
      float s = pow(10.0, aK.y - uR.w); a = ss(0.0895, 0.0911, s) * (1.0 - ss(0.895, 0.911, s)); e = 0.7 * uT.y; p = vec2(uR.x, uR.y + 21.0 * px);
    } else if (k > 11.5) {                            // (how fast time runs: over the ruler's right end, its own end there)
      a = (abs(aK.z - uClock.x) < 0.5 ? uClock.y : 0.0) + (abs(aK.z - uClock.z) < 0.5 ? uClock.w : 0.0); a *= 1.0 - uT.w; c = quiet; e *= 0.92; p = uOn.x > 0.5 ? vec2(uR.x + uR.z - (aW.x - 2.0 * EDGE.x) * e, uR.y + (22.0 + uUp) * px) : vec2(uR.x, uR.y);   // (over the ruler's end; where there is no ruler, in its corner)
    } else if (k < 9.5) {
      a = 1.0 - uT.w; c = quiet; e *= 0.86; p = vec2(uL.x - 13.0 * px - (aW.x - 2.0 * EDGE.x) * e, ladY(aK.y) - 0.385 * e);
    } else {                                          // (a name on its own height, its size under it)
      vec3 n = uN[int(aK.z + 0.5)]; a = ss(0.0, 0.8, n.y) * uG.w; p = vec2(uL.x + 21.0 * px, n.x - 0.385 * e);
      if (k < 10.5) c = mix(mix(quiet, uCol, ss(0.82, 1.0, n.y)), uLit, n.z); else { c = mix(quiet, uLit, 0.8 * n.z); p.y -= 1.12 * e; e *= 0.8; }
    }
    a *= on(k); if (a < 0.004) { gl_Position = OUT; return; }
    vec4 q = projectionMatrix * modelViewMatrix * vec4(p + e * (0.5 * aW - EDGE), 0.0, 1.0); float u = q.w / (uPx * projectionMatrix[1][1]);   // (u: a real pixel here, in units)
    vS = vec4(u * ${R.EM}.0 / e, 0.0, 0.0, 0.0); vC = aK.w > 0.5 ? vec4(-1.0, px / u, min(5.2 * px / u, ${(R.RIM - 1).toFixed(1)} / vS.x), a) : vec4(c, a); vT.z = 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p + e * (0.5 * (position.xy + 1.0) * aW - EDGE), 0.0, 1.0); return;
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
    float b = ladY(clamp(uZ, ${SCALE.nBot.toFixed(1)}, ${(R.NT + 0.3).toFixed(1)}));
    A = vec2(uL.x, aK.y < 0.5 ? ladY(${(R.NT + 0.3).toFixed(1)}) : b); B = vec2(uL.x, aK.y < 0.5 ? b : ladY(${SCALE.nBot.toFixed(1)})); a = 0.9; if (aK.y > 0.5) c = mix(uGrey, uCol, 0.15);   // (what lies ahead is a quieter colour, no fainter)
  } else if (k < 4.5) {
    float big = step(abs(mod(aK.y + 9.5, 3.0) - 0.5), 0.1); A = vec2(uL.x, ladY(aK.y)); B = A - vec2((big > 0.5 ? 9.0 : 5.0) * px, 0.0); a = 0.9; if (aK.y < uZ) c = mix(uGrey, uCol, big > 0.5 ? 0.4 : 0.15);
  } else if (k < 5.5) {
    vec3 n = uN[int(aK.z + 0.5)]; A = vec2(uL.x, ladY(aK.y)); B = A + vec2(6.0 * px, 0.0); c = mix(aK.y > uZ || n.y > 0.5 ? uCol : quiet, uLit, n.z * n.y); a = max(0.8 * uL.w, 0.9 * n.y);
  } else if (k < 6.5) { A = B = vec2(uL.x, ladY(uZ)); c = uLit; round = 12.0; }
  else {                                              // from the dot to its name, wherever that waits
    vec3 n = uN[int(aK.z + 0.5)]; a = ss(0.0, 0.8, n.y) * uG.w; A = vec2(uL.x + 5.0 * px, ladY(aK.y)); B = vec2(uL.x + 16.5 * px, n.x); c = mix(mix(quiet, uCol, ss(0.82, 1.0, n.y)), uLit, n.z);
  }
  a *= on(k); if (a < 0.004) { gl_Position = OUT; return; }
  // the quad: the line, its soft edge and, under it, the shade. u: a real pixel of this picture at this place, in units; a line is as wide
  // as the layout asks and never under uSharp.y of them
  vec4 q = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B), 0.0, 1.0);
  float u = q.w / (uPx * projectionMatrix[1][1]), hw = 0.5 * (round > 0.0 ? max(round * px / u, 3.5) : max(max(wide, 1.3) * px / u, uSharp.y));
  vec2 d = B - A; float l = length(d), hl = 0.5 * l / u, e = aK.w > 0.5 ? max(5.2 * px / u, 3.2) : uSharp.z + 0.25;
  d = l > 1e-9 ? d / l : vec2(1.0, 0.0); vec2 o = vec2((hw + e) * position.y, (hl + (round > 0.0 ? hw : 0.0) + e) * position.x);
  vS = vec4(o, hw, round > 0.0 ? -e : hl); vC = aK.w > 0.5 ? vec4(-1.0, px / u, e, a) : vec4(c, a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B) + u * (d * o.y + vec2(-d.y, d.x) * o.x), 0.0, 1.0);
}`, fragmentShader: `uniform sampler2D uMap; uniform float uA; uniform vec3 uSharp; uniform vec4 uT; varying vec4 vC, vS; varying vec3 vT;
const vec3 DARK = vec3(0.02, 0.03, 0.05);
void main() {
  // the distance to its edge, px: a letter's, a ball's, or a box's
  float d = vT.z > 0.5 ? (0.5 - texture2D(uMap, vT.xy).r) * ${(2 * R.RIM).toFixed(1)} / vS.x - uSharp.x : vS.w < 0.0 ? length(vS.xy) - vS.z : max(abs(vS.x) - vS.z, abs(vS.y) - vS.w);
  if (vC.r < 0.0) {                                   // the dark under it: an edge as wide everywhere, and a soft shade beyond it
    float r = vC.g, s = clamp(1.0 - d / vC.b, 0.0, 1.0); s = max(0.88 * (1.0 - smoothstep(0.55 * r, 2.0 * r, d)), uT.z * s * s);
    gl_FragColor = vec4(DARK, s * pow(vC.a, 0.75) * uA); return;
  }
  float e = uSharp.z * (vT.z > 0.5 ? 0.7 : 1.0); gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(-e, e, d)) * uA);
}` });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'ruler'; mesh.frustumCulled = false; mesh.renderOrder = 100;
  set.mats.push(mat); set.group.add(mesh);

  const _sm = new THREE.Matrix4(), _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), _q0 = new THREE.Quaternion(), side = { w: 0, h: 0, bare: null, x: 0 }, foot = { w: 0, h: 0, at: 0, y: 0 };
  // the story's panel on a wide page: its right edge, CSS px (asked for once a size of the page)
  function panelX(w, h) {
    const bare = !!GL.bare; if (side.w === w && side.h === h && side.bare === bare) return side.x;
    const p = GL.wide && !bare && typeof document !== 'undefined' && document.getElementById('panel'), r = p && p.getBoundingClientRect(); if (r && !r.width) return 0;   // (not laid out yet: asked again)
    side.w = w; side.h = h; side.bare = bare; return (side.x = r && r.left < w / 2 ? r.right : 0);
  }
  // and on a phone held upright its upper edge, CSS px from the window's foot (it opens and closes: asked for twice a second)
  function panelY(w, h) {
    const t = performance.now(); if (foot.w === w && foot.h === h && t - foot.at < 500) return foot.y; const p = !GL.bare && typeof document !== 'undefined' && document.getElementById('panel'), r = p && p.getBoundingClientRect();
    foot.w = w; foot.h = h; foot.at = t; return (foot.y = r && r.width > .8 * w && r.top > .3 * h ? h - r.top : 0);
  }
  // the layout, into SCALE.lay, in the group's plane; returns the ruler's length in px (which divisions show)
  function layout() {
    const G = SCALE.lay, c = typeof GL !== 'undefined' && GL.camera, g = set.group;
    if (inXR || !c || !c.projectionMatrix) {
      const X = SCALE.xr, xr = inXR;
      // (it stands where it stands, in the room, and turns on its own middle to face your head: XR.head, in GL.world's frame, only read)
      let hx = 0, hz = 3.6;
      if (xr) {
        if (typeof XR !== 'undefined' && XR.on && GL.rig && GL.world) { _sm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _s0.copy(XR.head).applyMatrix4(_sm); hx = _s0.x; hz = _s0.z; }
        g.position.set(X.at[0], X.at[1], X.at[2]); hx -= X.at[0]; hz -= X.at[2];
        g.rotation.set(-0.21, hx * hx + hz * hz > 0.02 ? Math.atan2(hx, hz) : 0, 0, 'YXZ');   // (leaning back 12 degrees, square to your look)
      }
      G.len = 2 * X.win; G.rx = -X.win; G.ry = X.ry; G.lx = X.lx; G.top = X.top; G.per = (X.top - X.bot) / (R.NT - SCALE.nBot); G.phone = 0; G.cell = X.cell; G.value = X.value; G.u = X.cell / SCALE.cell;
      return G.len * (typeof XR !== 'undefined' && XR.viewH || 1600) * 0.5 * SCALE.eye[0] / SCALE.eye[1];
    }
    // (the view's edges at the focus's depth, in the group's own units: the focus and a unit right and up projected, with
    // this frame's matrices: the engine has updated the page camera's matrixWorld; a page at rest draws nothing more, so
    // last frame's would leave a resize half done; nothing asked of a headset's eyes: this is the page's branch)
    g.position.set(0, 0, 0); g.parent.getWorldQuaternion(_q0).invert(); g.quaternion.setFromRotationMatrix(c.matrixWorld).premultiply(_q0); g.updateWorldMatrix(true, false);   // (square to the page, however far explore mode's drag has turned the view)
    _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(g.matrixWorld);
    _s0.set(0, 0, 0).applyMatrix4(_sm); _s1.set(1, 0, 0).applyMatrix4(_sm); _s2.set(0, 1, 0).applyMatrix4(_sm);
    const bx = _s1.x - _s0.x, by = _s2.y - _s0.y;
    if (!(bx > 1e-6 && by > 1e-6)) return 400;
    const w = typeof innerWidth === 'number' ? innerWidth : 1280, h = typeof innerHeight === 'number' ? innerHeight : 800, u = 2 / (by * h);   // (u: a CSS px in units)
    // (a phone's chapter title stands in the middle down to 104 px: upright, the ladder starts below it; on its side, where there is
    // width and no height, it stands right of the title, from under the top bar to over the subtitles)
    const phone = w < 640 || h < 500 ? 1 : 0, lying = phone && w > h, xR = (1 - _s0.x) / bx, xL = (-1 - _s0.x) / bx, yT = (1 - _s0.y) / by;
    const cell = SCALE.cell * (phone ? 0.73 : 1) * u, right = xR - (phone ? 6 : 14) * u, names = R.wide() * cell + 5 * u;   // (the longest name's width, and what stands between it and the ladder beside the 16 px below)
    G.cell = cell; G.value = SCALE.value * (phone ? 0.83 : 1) * u; G.u = u; G.phone = phone; const ex = typeof APP !== 'undefined' && APP.mode === 'explore', ft = (-1 - _s0.y) / by, O = TRIP.room;
    G.ry = phone ? Math.max(SCALE.y, lying && !ex ? -9 : ft + ((panelY(w, h) || (ex ? 56 : 0)) + 16) * u) : Math.min(SCALE.y + 0.12, ft + SCALE.low[GL.bare && !ex ? 1 : 0] * u);
    if (ex && O.on) G.ry += (ft + O.ry * u - G.ry) * O.on;   // (explore mode, the whole Earth: right under it)
    G.lx = Math.min(lying ? 330 * u : xR, right - names - 16 * u);
    // the ruler: under the focus, as long as leaves the panel and the ladder's units free
    const from = Math.max(xL + 24 * u, phone ? -9 : panelX(w, h) * 2 / (bx * w) + xL + 28 * u), to = phone ? xR - 24 * u : G.lx - 4.6 * cell;
    G.len = Math.min(2 * SCALE.win, Math.max(0.5, to - from)); G.rx = Math.max(from, Math.min(to - G.len, -0.5 * G.len));
    G.top = lying ? yT - 72 * u : phone ? yT - (ex ? 72 : 128) * u : Math.min(G.ry + SCALE.tall * cell, SCALE.top, yT - 84 * u);
    G.per = Math.max(0.02, (G.top - (lying ? yT - (h - 174) * u : phone ? G.ry + 60 * u : G.ry)) / (R.NT - SCALE.nBot));
    TRIP.ladder = phone ? 0 : (((G.lx - 3.4 * cell) * bx + _s0.x) * .5 + .5) * w;   // (its left edge with its numbers, CSS px: the labels keep clear of it, e3_story.js)
    return G.len / u;
  }
  return Object.assign(set, { params: { trip_at: 0 }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      inXR = typeof XR !== 'undefined' && !!XR.on; const ar = inXR && !XR.clear, p = TRIP.pose(S.trip_at || 0), Z = p.lw + .30103, G = SCALE.lay, long = layout(), lg = p.lw + Math.log10(G.len);   // (Z: the width of two view units, what the picture holds)
      const m = Math.ceil(Math.log10(SCALE.fine[0] / long) + lg - 1e-9), step = Math.pow(10, m - lg);   // (the finest divisions that show: the smallest power of ten whose steps stand at least fine[0] px apart)
      U.uZ.value = Z; U.uR.value.set(G.rx, G.ry, G.len, lg); U.uL.value.set(G.lx, G.top, G.per, scaleSs(G.per / G.u, 18, 28)); const w = inXR ? 1 : 0; U.uSharp.value.set(SCALE.grow[w], SCALE.line[w], w ? 1.25 : .75);
      U.uG.value.set(step, step * long, G.u, inXR && XR.lm === 'hidden' ? 0 : 1); U.uT.value.set(G.cell, G.value, inXR ? (ar ? SCALE.shade.ar : SCALE.shade.vr) : SCALE.shade.page, G.phone);
      clockAt(S.trip_at || 0, U.uClock.value); { const ex = typeof APP !== 'undefined' && APP.mode === 'explore'; scaleOn(S.trip_at || 0, U.uOn.value, inXR || ex); if (ex && !inXR) U.uOn.value.y *= 1 - TRIP.room.hide; if (ex) U.uClock.value.y = U.uClock.value.w = 0; }   // (in your own hands the story's time stands still)
      U.uUp.value = !inXR && long < 340 ? 26 : 0; scaleNames(Z); for (let i = 0; i < R.NM; i++) { const n = SCALE_NAMES[i]; U.uN.value[i].set(n[0], n[1], n[2]); }
    } });
};
SETS.trip.prep = ms => ruler().prep(ms) && FX.prep();
// (on a page the picture's middle stands half way between the panel and the ladder: the page's own shift is enough)
SETS.trip.fit = { default: [0, 0, 0, 0, 0, 0] };
