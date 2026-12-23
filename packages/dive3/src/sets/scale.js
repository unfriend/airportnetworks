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
//   headset both are one block 30 degrees to the right of the focus, over the slab, turned to face you where it stands.
//
// One draw, one program, no upload after the load, nothing allocated a frame; everything is placed in the vertex shader
// from a few uniforms, a pure function of Z (and of the head's place). Every line is a quad whose edge the shader softens over 1.5 real
// pixels (2.5 in an eye): at least SCALE.line px wide, by the picture's true height (uPx) and the camera that draws, an eye's too; what would be
// thinner is drawn that wide and fainter. A soft dark shade goes under lines and letters, no plate.
//   SCALE: the nominal layout; SCALE.lay the one drawn now, written each frame by update (view units, in the group's plane).
//   SCALE_MARKS: the landmarks ({ name, key, L, size, grey }), from FACTS (a key FACTS lacks is left out, with a console warning).
//   scaleLadY(L), scaleLadZ(y): the ladder's height of a log10 size, and back. scaleHit(x, y, loose): what a point of the
//   group's plane lies on (engine/e4_explore.js). scaleReadout(Z): the words of the HTML and canvas twins.
const SCALE = {
  win: 0.6, y: -0.76, low: 76, nTop: 7, nBot: -9, top: 0.82,   // (win: the ruler's half length on a page; y: how far under the focus; low: on a wide page, its place over the window's foot, CSS px: just over the timeline, out of the middle)
  // a headset: the block's middle (view units from the focus: 30 degrees to the right of you, 1.32 m off, 9 degrees under your eyes),
  // then in its own plane the ruler's half length and height, the spine, the ladder's top and foot, a letter's cell and the ruler's
  xr: { at: [1.8, 1.42, 0.2], win: 0.6, ry: -0.98, lx: -0.2, top: 0.95, bot: -0.42, cell: 0.125, value: 0.15 },
  cell: 22, value: 25,       // (a page's: a line's cell, the ruler's, CSS px; the letters are 0.7 of it)
  line: [1.6, 2.6], fine: [5, 14],  // (px: a line's least width on a page, in an eye; the least distance of two divisions, and where the finest are in full)
  shade: { page: 0.8, vr: 0.72, ar: 0.95 },   // (how dark the shade under lines and letters is)
  eye: [0.863, 3.75],        // (an eye's picture: 1 / tan of half its height, and the block's distance in units: only for which divisions show)
  lay: { len: 1.2, rx: -0.6, ry: -0.76, lx: 1.05, top: 0.82, per: 0.0987, phone: 0, cell: 0.055, value: 0.0625, u: 0.0025, side: 1 },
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
const SCALE_WAIT = 0.82;     // (the coming one's strength)
const SCALE_TURN = (() => {
  const T = []; for (const [key, t] of SCALE_SAID) { const i = SCALE_MARKS.findIndex(m => m.key === key); if (i >= 0) T.push({ i, a: t ? diveZ(t - 1.4) : 99, b: t ? diveZ(t) : 98 }); }
  return T;
})();
const scaleSs = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const scaleLit = (Z, i) => 1 - scaleSs(Math.abs(Z - SCALE_MARKS[i].L), 0.3, 0.7);   // (how near the bead is to landmark i)
function scaleNames(Z) {
  for (const n of SCALE_NAMES) n[1] = 0;
  let c = 0; while (c + 1 < SCALE_TURN.length && Z < SCALE_TURN[c + 1].a) c++;
  const G = SCALE.lay, gap = 1.95 * G.cell, T = SCALE_TURN[c], u = Math.max(0, Math.min(1, (T.a - Z) / (T.a - T.b)));
  const clear = (y, y0) => (Math.abs(y - y0) >= gap ? y : y0 + (y > y0 ? gap : -gap));   // (y, or as near it as leaves y0's name free)
  const me = SCALE_NAMES[T.i], y = scaleLadY(SCALE_MARKS[T.i].L), old = c ? SCALE_TURN[c - 1] : null, nx = SCALE_TURN[c + 1];
  me[0] = y; me[1] = 1; me[2] = scaleLit(Z, T.i);
  if (old && u < 1) {
    const y0 = scaleLadY(SCALE_MARKS[old.i].L), o = SCALE_NAMES[old.i], on = scaleSs(u, 0.35, 0.9);
    o[0] = y0; o[1] = 1 - scaleSs(u, 0, 0.45); o[2] = scaleLit(Z, old.i);
    me[0] = y + (clear(y, y0) - y) * (1 - scaleSs(u, 0.45, 0.85)); me[1] = SCALE_WAIT + (1 - SCALE_WAIT) * on; me[2] *= on;
  }
  if (nx) { const n = SCALE_NAMES[nx.i]; n[0] = clear(scaleLadY(SCALE_MARKS[nx.i].L), y); n[1] = SCALE_WAIT * (c ? scaleSs(u, 0.75, 1) : 1); n[2] = 0; }
}
// what a point of the group's plane lies on: { z, mark } or null: the ladder from its units to its names' far end (loose: any
// height beside it, while the bead is dragged); mark: the landmark whose shown name is there, or -1
function scaleHit(x, y, loose) {
  const G = SCALE.lay, c = G.cell;
  if (!loose && (x < G.lx - 3 * c || x > G.lx + 7 * c || y < scaleLadY(SCALE.nBot) - c || y > G.top + 2 * c)) return null;
  let mark = -1;
  if (x > G.lx + 0.5 * c) { let best = 0.95 * c; for (let i = 0; i < SCALE_MARKS.length; i++) { const n = SCALE_NAMES[i], e = Math.abs(y - n[0]); if (n[1] > 0.2 && e < best) { best = e; mark = i; } } }
  if (!loose && mark < 0 && x > G.lx + 1.5 * c) return null;   // (beside the ladder, where no name stands)
  return { z: scaleLadZ(y), mark };
}

SETS.scale = function (K) {
  const { THREE } = K, set = K.newSet('scale'), col = K.rgb(DCOL.scale), lit = K.rgb(DCOL.lit), faint = K.rgb(DCOL.faint);
  const NT = SCALE.nTop, ND = 18, NP = SCALE.nTop - SCALE.nBot + 1, MK = SCALE_MARKS, NM = Math.max(1, MK.length), NG = 121;
  const v3 = c => new THREE.Color(c[0], c[1], c[2]);
  // (uR: the ruler's left end, height, length, log10 of the metres it spans; uL: the ladder's spine, top, a decade, the foot's;
  // uL.w: how strong the landmarks' ticks with no name are; uG: the finest divisions' distance as a share of the ruler, in px, a px of the layout in units, the names' strength;
  // uT: a line's cell, the ruler's, the shade, a phone; uN: the names; uSharp: the letters' mip bias, a line's least width and half its soft edge, px)
  const U = {
    uZ: DIVE.u.uZ, uR: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4() }, uT: { value: new THREE.Vector4() },
    uN: { value: Array.from({ length: NM }, () => new THREE.Vector3()) }, uCol: { value: v3(col) }, uLit: { value: v3(lit) }, uGrey: { value: v3(faint) }, uA: set.uA, uPx: K.U.uPx, uMap: { value: null }, uSharp: { value: new THREE.Vector3(0, SCALE.line[0], 0.75) },
  };
  // ---- the parts, each a quad: aK (kind, a, b, under: 1 the shade), aC (the corner, -1 to 1), aW (a text's shape, its cells high), uv
  //   0 a division: a = its number;  1 the ruler's edge;  2 the bar to 10^a m;  3 the ladder's spine: a = 0 fallen, 1 to come;
  //   4 its tick at 10^a m;  5 a landmark's tick: a = its log10, b = its number;  6 the bead;  7 a name's hairline: b;
  //   8 the bar's value: a;  9 a tick's value: a;  10 a landmark's name: b
  const P = [];
  for (const under of [1, 0]) {
    const p = (k, a, b) => P.push({ k, a: a || 0, b: b || 0, under });
    p(1); for (let i = 0; i < NG; i++) p(0, i); for (let i = 0; i < ND; i++) p(2, NT - i);
    p(3, 0); p(3, 1); for (let i = 0; i < NP; i++) p(4, NT - i);
    MK.forEach((m, i) => p(7, m.L, i)); MK.forEach((m, i) => p(5, m.L, i)); p(6);
  }
  // ---- the texts, one picture: the round values, and each name over its size. Their places are found here; they are painted by set.words, a
  // generator the load runs (else the first update does), one after the other on a small canvas and each read back at once. A browser keeps what is drawn on a canvas and paints it when
  // the turn is over: all 52 with their soft shades in one go held a Quest 3's page up for 31 to 48 ms, in front of the loading card. Being
  // read, a canvas that is kept in the page's own memory (willReadFrequently) paints there and then, inside the turn
  const TW = 1024, TH = 512, PAD = 10, doc = typeof document !== 'undefined' && document.createElement ? document : null, INK = [];
  let cv = null, cx = null, x = 0, y = 0, row = 0;
  if (doc) { cv = doc.createElement('canvas'); cv.width = 512; cv.height = 74; cx = cv.getContext('2d', { willReadFrequently: true }); cx.textBaseline = 'alphabetic'; cx.lineJoin = 'round'; }
  const font = (px, w) => `${w} ${px}px B612, system-ui, sans-serif`, measure = (str, px, w) => (cx ? (cx.font = font(px, w), cx.measureText(str).width) : str.length * px * 0.55);
  // (white letters over a soft dark shade: first the shade, twice, wide and close, then the letters)
  const ink = (str, x, y, px, w, c) => { cx.font = font(px, w); cx.fillStyle = cx.shadowColor = cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.globalAlpha = 0.8; cx.shadowBlur = 9; cx.strokeText(str, x, y); cx.shadowBlur = 4; cx.strokeText(str, x, y); cx.globalAlpha = 1; cx.shadowBlur = 0; cx.fillStyle = c; cx.fillText(str, x, y); };
  const cell = (w, h) => { if (x + w > TW) { x = 0; y += row; row = 0; } const r = [x, y, w, h]; x += w; row = Math.max(row, h); return r; };
  const vals = DIVE_RULER.map((t, i) => { const w = Math.ceil(measure(t, 28, 600)) + 2 * PAD, r = cell(w, 40); INK.push([r, [t, PAD, 30, 28, 600, '#fff']]); return { n: NT - i, r }; });
  const names = MK.map(m => { const w = Math.ceil(Math.max(measure(m.name, 28, 600), measure(m.size, 23, 400))) + 2 * PAD, r = cell(w, 74); INK.push([r, [m.size, PAD, 60, 23, 400, '#e4e4e4'], [m.name, PAD, 32, 28, 600, '#fff']]); return r; });
  if (y + row > TH && typeof console !== 'undefined') console.warn('dive scale: the label texture is too small');
  // (plain bytes, its last row first as a picture's are on the card: so they go there in strips, as the scenes' pictures do)
  const pix = cv ? new Uint8Array(4 * TW * TH) : new Uint8Array([255, 255, 255, 255]), tex = new THREE.DataTexture(pix, cv ? TW : 1, cv ? TH : 1, THREE.RGBAFormat);
  tex.generateMipmaps = !!cv; tex.minFilter = cv ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.needsUpdate = !cv; U.uMap.value = tex;
  const words = (function* () {
    if (!cv) return;
    for (const [r, ...L] of INK) {
      if (r[2] > cv.width) console.warn('dive scale: a name is wider than its canvas'); cx.clearRect(0, 0, cv.width, cv.height); for (const l of L) ink(...l);
      const w = Math.min(r[2], cv.width), d = cx.getImageData(0, 0, w, r[3]).data; for (let j = 0; j < r[3]; j++) pix.set(d.subarray(4 * w * j, 4 * w * (j + 1)), 4 * (TW * (TH - 1 - r[1] - j) + r[0]));
      yield;
    }
    tex.needsUpdate = true; cv = cx = null;
  })();
  const text = (k, a, b, r) => P.push({ k, a, b, under: 0, asp: r[2] / 40, h: r[3] / 40, uv: [r[0] / TW, 1 - (r[1] + r[3]) / TH, (r[0] + r[2]) / TW, 1 - r[1] / TH] });
  for (const v of vals) text(8, v.n, 0, v.r);
  for (const v of vals) if (v.n >= SCALE.nBot && v.n <= NT && v.n % 3 === 0) text(9, v.n, 0, v.r);
  names.forEach((r, i) => text(10, MK[i].L, i, r));
  const WIDE = Math.max(4, ...names.map(r => r[2] / 40)), NQ = P.length, aC = new Float32Array(NQ * 12), aK = new Float32Array(NQ * 16), aW = new Float32Array(NQ * 8), uv = new Float32Array(NQ * 8), ix = [];
  P.forEach((q, i) => {
    aC.set([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 12 * i); const t = q.uv || [0, 0, 0, 0]; uv.set([t[0], t[1], t[2], t[1], t[2], t[3], t[0], t[3]], 8 * i);
    for (let j = 0; j < 4; j++) { aK.set([q.k, q.a, q.b, q.under], 16 * i + 4 * j); aW.set([q.asp || 0, q.h || 0], 8 * i + 2 * j); }
    ix.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(aC, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(aK, 4)); geo.setAttribute('aW', new THREE.BufferAttribute(aW, 2)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(ix);

  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aK; attribute vec2 aW;
uniform float uZ, uPx; uniform vec3 uSharp; uniform vec4 uR, uL, uG, uT; uniform vec3 uN[${NM}]; uniform vec3 uCol, uLit, uGrey;
varying vec4 vC, vS; varying vec3 vT;                 // vS: across and along the line, half its width and length, px; vT: uv, 1 a text
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
float ladY(float L) { return uL.y - (${NT.toFixed(1)} - L) * uL.z; }
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
void main() {
  float k = aK.x, px = uG.z, a = 1.0, wide = 0.0, round = 0.0; vec2 A = vec2(0.0), B = vec2(0.0); vec3 c = uCol; vT = vec3(uv, 0.0); vS = vec4(0.0);
  if (k > 7.5) {                                      // the texts
    float h = uT.x, w; vec2 p;
    if (k < 8.5) {                                    // (over the bar's own end, at zero, where it stands still: letters that slide with a division crawl. One value turns into the next in its place, in a sixth of a second or less: the ruler never stands there without a number)
      float s = pow(10.0, aK.y - uR.w); a = ss(0.0895, 0.0911, s) * (1.0 - ss(0.895, 0.911, s)); h = uT.y; w = h * aW.x;
      p = vec2(uR.x - 0.25 * h + 0.5 * (position.x + 1.0) * w, uR.y + 15.0 * px + 0.5 * (position.y + 1.0) * h);
    } else if (k < 9.5) {
      a = 0.8 * (1.0 - uT.w); h *= 0.86; w = h * aW.x; p = vec2(uL.x - 13.0 * px - 0.5 * (1.0 - position.x) * w + 0.25 * h, ladY(aK.y) + 0.5 * position.y * h);
    } else {
      vec3 n = uN[int(aK.z + 0.5)]; a = n.y * uG.w; c = mix(uCol, uLit, n.z); w = h * aW.x; h *= aW.y;
      p = vec2(uL.x + 16.0 * px + 0.5 * (position.x + 1.0) * w, n.x + 0.5 * position.y * h - 0.36 * uT.x);   // (its own line at its height, its size under it)
    }
    if (a < 0.004) { gl_Position = OUT; return; }
    vC = vec4(c, a); vT.z = 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0); return;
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
    A = vec2(uL.x, aK.y < 0.5 ? ladY(${(NT + 0.3).toFixed(1)}) : b); B = vec2(uL.x, aK.y < 0.5 ? b : ladY(${SCALE.nBot.toFixed(1)})); a = aK.y < 0.5 ? 0.8 : 0.45;
  } else if (k < 4.5) {
    float big = step(abs(mod(aK.y + 9.5, 3.0) - 0.5), 0.1); A = vec2(uL.x, ladY(aK.y)); B = A - vec2((big > 0.5 ? 9.0 : 5.0) * px, 0.0); a = (aK.y > uZ ? 0.9 : 0.6) * (big > 0.5 ? 1.0 : 0.7);
  } else if (k < 5.5) {
    vec3 n = uN[int(aK.z + 0.5)]; A = vec2(uL.x, ladY(aK.y)); B = A + vec2(6.0 * px, 0.0); c = mix(uCol, uLit, n.z * n.y); a = max((aK.y > uZ ? 0.8 : 0.5) * uL.w, 0.9 * n.y);
  } else if (k < 6.5) { A = B = vec2(uL.x, ladY(uZ)); c = uLit; round = 12.0; }
  else {                                              // from the dot to its name, wherever that waits
    vec3 n = uN[int(aK.z + 0.5)]; a = 0.8 * n.y * uG.w; A = vec2(uL.x + 5.0 * px, ladY(aK.y)); B = vec2(uL.x + 18.0 * px, n.x); c = mix(uCol, uLit, n.z);
  }
  if (a < 0.004) { gl_Position = OUT; return; }
  // the quad: the line, its soft edge and, under it, the shade. u: a real pixel of this picture at this place, in units; a line is as wide
  // as the layout asks and never under uSharp.y of them
  vec4 q = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B), 0.0, 1.0);
  float u = q.w / (uPx * projectionMatrix[1][1]), hw = 0.5 * (round > 0.0 ? max(round * px / u, 3.5) : max(max(wide, 1.3) * px / u, uSharp.y));
  vec2 d = B - A; float l = length(d), hl = 0.5 * l / u, e = aK.w > 0.5 ? 1.0 + 7.0 * px / u : uSharp.z + 0.25;
  d = l > 1e-9 ? d / l : vec2(1.0, 0.0); vec2 o = vec2((hw + e) * position.y, (hl + (round > 0.0 ? hw : 0.0) + e) * position.x);
  vS = vec4(o, hw, round > 0.0 ? -e : hl); vC = vec4(aK.w > 0.5 ? vec3(-e) : c, a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B) + u * (d * o.y + vec2(-d.y, d.x) * o.x), 0.0, 1.0);
}`, fragmentShader: `uniform sampler2D uMap; uniform float uA; uniform vec3 uSharp; uniform vec4 uT; varying vec4 vC, vS; varying vec3 vT;
const vec3 DARK = vec3(0.03, 0.04, 0.06);
void main() {
  if (vT.z > 0.5) {                                   // letters over their shade: the shade fades a little later than they do, so a faint name keeps its edge on a light ground
    vec4 t = texture2D(uMap, vT.xy, uSharp.x); float w = max(t.r, max(t.g, t.b)) * t.a * vC.a, s = t.a * uT.z * 1.35 * pow(vC.a, 0.75), o = 1.0 - (1.0 - min(s, 1.0)) * (1.0 - w);
    gl_FragColor = vec4(mix(DARK, vC.rgb, w / max(o, 1e-3)), o * uA); return;
  }
  // the distance to the line's edge, px: a ball's, or a box's
  float d = vS.w < 0.0 ? length(vS.xy) - vS.z : max(abs(vS.x) - vS.z, abs(vS.y) - vS.w);
  if (vC.r < 0.0) { float s = 1.0 - clamp(d / -vC.r, 0.0, 1.0); gl_FragColor = vec4(DARK, uT.z * s * s * pow(vC.a, 0.75) * uA); }
  else gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(-uSharp.z, uSharp.z, d)) * uA);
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
        g.rotation.set(-0.21, hx * hx + hz * hz > 0.02 ? Math.atan2(hx, hz) : 0, 0, 'YXZ');   // (leaning back 12 degrees, square to your look)
      }
      G.len = 2 * X.win; G.rx = -X.win; G.ry = X.ry; G.lx = X.lx; G.top = X.top; G.per = (X.top - X.bot) / (NT - SCALE.nBot); G.phone = 0; G.cell = X.cell; G.value = X.value; G.u = X.cell / SCALE.cell;
      return G.len * (typeof XR !== 'undefined' && XR.viewH || 1600) * 0.5 * SCALE.eye[0] / SCALE.eye[1];
    }
    // (the view's edges at the focus's depth, in the group's own units: the focus and a unit right and up projected, with
    // this frame's matrices: the engine has updated the page camera's matrixWorld; a page at rest draws nothing more, so
    // last frame's would leave a resize half done; nothing asked of a headset's eyes: this is the page's branch)
    g.position.set(0, 0, 0); g.updateWorldMatrix(true, false);
    _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(g.matrixWorld);
    _s0.set(0, 0, 0).applyMatrix4(_sm); _s1.set(1, 0, 0).applyMatrix4(_sm); _s2.set(0, 1, 0).applyMatrix4(_sm);
    const bx = _s1.x - _s0.x, by = _s2.y - _s0.y;
    if (!(bx > 1e-6 && by > 1e-6)) return 400;
    const w = typeof innerWidth === 'number' ? innerWidth : 1280, h = typeof innerHeight === 'number' ? innerHeight : 800, u = 2 / (by * h);   // (u: a CSS px in units)
    // (a phone's chapter title stands in the middle down to 104 px: upright, the ladder starts below it; on its side, where there is
    // width and no height, it stands right of the title, from under the top bar to over the subtitles)
    const phone = w < 640 || h < 500 ? 1 : 0, lying = phone && w > h, xR = (1 - _s0.x) / bx, xL = (-1 - _s0.x) / bx, yT = (1 - _s0.y) / by;
    const cell = SCALE.cell * (phone ? 0.86 : 1) * u, right = xR - (phone ? 6 : 14) * u, names = (WIDE + 0.9) * cell;   // (the longest name's width, from the ladder on)
    G.cell = cell; G.value = SCALE.value * u; G.u = u; G.phone = phone; G.ry = phone ? SCALE.y : Math.min(SCALE.y + 0.12, (-1 - _s0.y) / by + SCALE.low * u);
    G.lx = lying ? Math.min(330 * u, right - names) : right - names - 16 * u;
    // the ruler: under the focus, as long as leaves the panel and the ladder's units free
    const from = Math.max(xL + 24 * u, phone ? -9 : panelX(w, h) * 2 / (bx * w) + xL + 28 * u), to = phone ? xR - 24 * u : G.lx - 4.6 * cell;
    G.len = Math.min(2 * SCALE.win, Math.max(0.5, to - from)); G.rx = Math.max(from, Math.min(to - G.len, -0.5 * G.len));
    G.top = lying ? yT - 72 * u : phone ? yT - 128 * u : Math.min(SCALE.top, yT - 84 * u);
    G.per = Math.max(0.02, (G.top - (lying ? yT - (h - 150) * u : phone ? SCALE.y + 60 * u : G.ry)) / (NT - SCALE.nBot));
    return G.len / u;
  }
  return Object.assign(set, {
    params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [], words,
    cam: { default: [0, 0, 3.5, 0, 0, 0] },
    prime: [geo, tex],
    update(S) {
      if (!tex.version) for (const x of words);   // (nobody has painted the words yet)
      const Z = S.dz, G = SCALE.lay, long = layout(), lg = Z + Math.log10(G.len / 2);   // (2 view units are 10^Z m: the ruler spans len / 2 of that)
      // the finest divisions that show: the smallest power of ten whose steps stand at least fine[0] px apart
      const m = Math.ceil(Math.log10(SCALE.fine[0] / long) + lg - 1e-9), step = Math.pow(10, m - lg);
      U.uR.value.set(G.rx, G.ry, G.len, lg); U.uL.value.set(G.lx, G.top, G.per, scaleSs(G.per / G.u, 18, 28));
      if (DIVE.xr) U.uSharp.value.set(0.7, SCALE.line[1], 1.25); else U.uSharp.value.set(-0.5, SCALE.line[0], 0.75);   // (a page's lines and letters stand still and may be sharp; a head never does: the widths and edges that swing least as a line crosses pixels)
      const lm = typeof XR !== 'undefined' && XR && XR.lm;
      U.uG.value.set(step, step * long, G.u, DIVE.xr && lm === 'hidden' ? 0 : 1);
      U.uT.value.set(G.cell, G.value, DIVE.xr ? (DIVE.ar ? SCALE.shade.ar : SCALE.shade.vr) : SCALE.shade.page, G.phone);
      scaleNames(Z); for (let i = 0; i < MK.length; i++) { const n = SCALE_NAMES[i]; U.uN.value[i].set(n[0], n[1], n[2]); }
    },
    counts() { return { draws: 1, tris: 2 * NQ, points: 0, segs: 0 }; },
  });
};
