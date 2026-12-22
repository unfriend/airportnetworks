// All the way in 3's own scale: packages/dive/src/sets/scale.js (which stays as it is) with three things mended for this
// story's light scenes. Every text carries a soft dark halo that fades slower than the text, and the spine, the ticks and
// the ruler lie on a soft dark strip: on the page and in AR (there instead of the older story's opaque plate). A small screen
// (phone: its shorter side under 500 px) starts the ladder below the chapter title, or beside it when it lies on its side,
// keeps every letter's cell at 20 px and leaves the faint sizes out.
//
// The scale (src/SPEC.md, section 6), always on screen, in the scene: children of GL.world (not of DIVE.root: it never
// tilts), in view units, facing you by yaw (the engine turns its group, diveFacing), over everything. Three draws (a
// fourth, the soft strips, on a page and in AR), no uploads after the load, nothing allocated a frame:
//   1. one LineSegments: the sliding tick ruler (18 decades x 9 ticks, 10^7 to 10^-10 m, placed in the shader from one
//      number, uLogL = log10 of the metres the ruler's window spans), its base, the ladder's spine and its 17 ticks;
//   2. one Points: the ladder's landmarks at their true log10 size and the bead at Z;
//   3. one Mesh of quads from the scale's own label texture (made once at load): the ruler's 18 values (at most two
//      shown, one decade apart), the ladder's 10^n m and the landmarks' names with their round sizes.
// Everything is placed in the vertex shaders from a handful of uniforms (the layout and Z): a page's layout follows its
// camera (the right edge of the view at the focus's depth, so a phone keeps the ladder on screen), a headset's is fixed.
// The ruler is true at any layout: its window is uLen view units long and uLogL = Z + log10(uLen / 2) (2 view units are
// 10^Z metres). Labels are text drawn once in a canvas; the shell's labels setting 'hidden' (a headset) hides the
// landmarks' names only. scaleReadout(Z) gives the HTML and canvas twins their words (engine/e2_scene.js, divePanel;
// e4_explore.js; e6_panels.js, xrHint).
//   SCALE: the nominal layout (view units); SCALE.lay the one drawn now ({ len, ry, lx, top, per, phone }, written each
//   frame by update). SCALE_MARKS: the landmarks ({ name, key, L, size, grey, off }), from FACTS (a key FACTS lacks is
//   left out, with a console warning). scaleLadY(L) and scaleLadZ(y): the ladder's height of a log10 size in the current
//   layout, and back (explore's bead drag and landmark clicks: WP9).
const SCALE = {
  win: 0.8, y: -0.74, nTop: 7, nBot: -9, top: 0.82, bot: -0.52,   // (the nominal page: ruler 0.8 of the view's 2 units, under the focus)
  xr: { len: 1.6, ry: -0.74, lx: 1.75, top: 0.85, bot: -0.75, ts: 1.3, rs: 1.5 },   // (a headset: the ladder beside the core, radius 1.5; rs: the ruler's values larger again, barely readable at 1.3)
  rulerH: 0.06, powH: 0.04, nameH: 0.045, gap: 0.5,  // (label heights, view units; gap: the names' least spacing, decades)
  calm: [1.5, 3],   // (the ladder's text by its distance from the bead, decades: full within calm[0], down to ticks only past calm[1]; a headset's)
  calmPage: [0.9, 2.0],   // (a page's: three or four names at full strength, the rest ticks; the art review's calmer ladder)
  // the soft shadow behind each name and value wherever the scene is light (the zoom review's dark plate, the art
  // review's soft ground, the craft review's scrim S6; made a shadow about each line of text, not one cloud, after the
  // first plate read as a dark smear): its strength by Z alone, in from Z 3.6 to 3.2 (the city's lights to the park),
  // out from -6.5 to -6.8 (the dark nucleoplasm; the Earth above and the nucleus's violet below are dark already: none
  // there), in again from -8.1 to -8.25 (the helix behind the ladder); a page's peak alpha. Drawn in each label's own
  // quad (no draw more, no quad more); dark on the dark wine of the re-keyed cells it barely shows, as meant.
  plate: { in: [3.6, 3.2], out: [-6.5, -6.8], end: [-8.1, -8.25], a: 0.3, ar: 0.45 },   // (ar: AR's, at every Z: the room may be light)
  halo: 0.85, strip: { page: 0.28, ar: 0.4 },   // (the halo round every text; the strips behind the spine and the ruler)
  lay: { len: 1.6, ry: -0.74, lx: 1.05, top: 0.82, per: 1.54 / 16, phone: 0, ts: 1, rs: 1, tk: 1 },
};
// the landmarks (section 6): name, FACTS key, grey (a mark off the path)
const SCALE_MARK_KEYS = [['the Earth', 'size_earth'], ['the Alps’ arc', 'alps_arc'], ['Vienna', 'size_city'],
  ['the ring road', 'ring_len'], ['the Ferris wheel', 'wheel_h'], ['a person', 'size_person'], ['the liver', 'size_liver'],
  ['a lobule', 'size_lobule'], ['a hair', 'hair', 1], ['the eye’s limit', 'eye_limit', 1], ['a liver cell', 'size_hepatocyte'],
  ['a red blood cell', 'rbc'], ['the nucleus', 'size_nucleus'], ['a mitochondrion', 'size_mito'],
  ['the limit of light', 'light_limit', 1], ['a nuclear pore', 'pore_w'], ['a nucleosome', 'nuc_w'], ['the double helix', 'size_helix']];
// a length in round words for the ladder: 2 significant figures (3 from 1,000 on), in the unit that keeps it >= 1
function scaleRound(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  const u = U.find(x => m >= x[0] * 0.999) || U[U.length - 1], v = m / u[0], r = +v.toPrecision(v >= 1000 ? 3 : 2);
  return r.toLocaleString('en-GB') + ' ' + u[1];
}
// the names spread apart so none overlaps (at least gap decades between neighbours), each moved as little as it can;
// the dots stay at their true sizes. o: the offsets (decades), written into the given array (no allocation: a page
// re-spreads them on a resize, when its letters take more or fewer decades of the ladder)
function scaleSpread(M, gap, o) {
  const n = M.length, ord = scaleSpread.ord && scaleSpread.ord.length === n ? scaleSpread.ord : (scaleSpread.ord = M.map((m, i) => i).sort((a, b) => M[b].L - M[a].L));
  const p = scaleSpread.p && scaleSpread.p.length === n ? scaleSpread.p : (scaleSpread.p = new Float64Array(n));
  for (let j = 0; j < n; j++) p[j] = M[ord[j]].L;
  for (let it = 0; it < 2000; it++) {
    let moved = 0;
    for (let j = 0; j + 1 < n; j++) {
      const d = gap - (p[j] - p[j + 1]);
      if (d > 1e-9) { p[j] += d / 2; p[j + 1] -= d / 2; moved = 1; }
    }
    if (n && p[n - 1] < SCALE.nBot - 0.2) { p[n - 1] = SCALE.nBot - 0.2; moved = 1; }   // (none below the ladder's foot: over the ruler's values)
    if (!moved) break;
  }
  for (let j = 0; j < n; j++) o[ord[j]] = p[j] - M[ord[j]].L;
  scaleSpread.o = o;
  return o;
}
const SCALE_MARKS = (() => {
  const out = [];
  for (const [name, key, grey] of SCALE_MARK_KEYS) {
    const f = FACTS[key];
    if (!f || !(f.n > 0)) { if (typeof console !== 'undefined') console.warn('dive scale: no FACTS.' + key + ' (' + name + ' left off the ladder)'); continue; }
    out.push({ name, key, L: Math.log10(f.n), size: scaleRound(f.n), grey: grey ? 1 : 0, off: 0 });
  }
  scaleSpread(out, SCALE.gap, out.map(() => 0));
  out.forEach((m, i) => { m.off = scaleSpread.o[i]; });
  return out;
})();
// the ladder's height (view units) of a log10 size, and back, in the layout drawn now
const scaleLadY = L => SCALE.lay.top - (SCALE.nTop - L) * SCALE.lay.per;
const scaleLadZ = y => SCALE.nTop - (SCALE.lay.top - y) / SCALE.lay.per;
// the read-out: [the band's name, 'the view: about 3 km across'] (at most 10 Hz on a page: the engine asks)
const scaleReadout = Z => [diveBandAtZ(Z).name, 'the view: ' + diveSize(Math.pow(10, Z)) + ' across'];

// the soft shadow behind the labels on a page (on), and in a headset's VR ball (off until a bench A/B: more blended pixels
// in the labels' draw; around you the ladder is hidden while the story plays; in AR it always stands).
// The switches are the shadow only: the calmer page ladder (calmPage) and the labels' draw order stay either way
const DX_PLATE_PAGE = true, DX_PLATE_VR = false;
SETS.scale = function (K) {
  const { THREE } = K, set = K.newSet('scale'), col = K.rgb(DCOL.scale), lit = K.rgb(DCOL.lit), faint = K.rgb(DCOL.faint);
  const NT = SCALE.nTop, ND = 18, NP = SCALE.nTop - SCALE.nBot + 1, MK = SCALE_MARKS;
  // the layout and Z: every shader reads these (written by update; nothing else changes a frame)
  const U = {
    uLogL: { value: 7.3 + Math.log10(0.8) }, uZ: DIVE.u.uZ, uLen: { value: 1.6 }, uRY: { value: SCALE.y }, uLX: { value: 1.05 },
    uTop: { value: SCALE.top }, uPer: { value: (SCALE.top - SCALE.bot) / 16 }, uD3: { value: 9 }, uNames: { value: 1 }, uPhone: { value: 0 }, uTS: { value: 1 }, uRS: { value: 1 }, uTk: { value: 1 }, uEv: { value: 1 }, uHalo: { value: SCALE.halo }, uStrip: { value: 0 }, uCalm: { value: new THREE.Vector2(SCALE.calm[0], SCALE.calm[1]) }, uPlA: { value: 0 }, uOff: { value: new Float32Array(Math.max(1, MK.length)) },
    uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uLit: { value: new THREE.Color(lit[0], lit[1], lit[2]) },
    uGrey: { value: new THREE.Color(faint[0], faint[1], faint[2]) }, uA: set.uA, uPx: K.U.uPx,
  };
  const LAD = `uniform float uLogL, uZ, uLen, uRY, uLX, uTop, uPer, uD3, uNames, uPhone, uTS, uRS, uTk, uEv, uPlA; uniform vec2 uCalm;
uniform float uOff[${Math.max(1, MK.length)}];
float ladY(float L) { return uTop - (${NT.toFixed(1)} - L) * uPer; }
// (calm: 1 within uCalm.x decades of the bead, down to 0 past uCalm.y (SCALE.calm a headset's, calmPage a page's): by Z,
// never by time)
float calm(float L) { return 1.0 - smoothstep(uCalm.x, uCalm.y, abs(uZ - L)); }
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
`;
  const mat = (vs, fs, extra) => new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: LAD + vs, fragmentShader: fs, transparent: true, depthTest: false, depthWrite: false }, extra || {}));

  // ---- 1. the lines: aA = (kind, a, b); position.y the tick's height (ruler ticks)
  //   kind 0 a ruler tick: a = n, b = k (k x 10^n m); 1 the ruler's base: a = 0 or 1 (its ends); 2 the ladder's spine:
  //   a = its end's log10 size; 3 a ladder tick: a = n, b = 0 or 1 (its ends)
  const nSeg = ND * 9 + 1 + 1 + NP, lpos = new Float32Array(nSeg * 6), la = new Float32Array(nSeg * 6);
  let s = 0;
  const seg = (y0, y1, a0, a1) => { lpos.set([0, y0, 0, 0, y1, 0], 6 * s); la.set(a0.concat(a1), 6 * s); s++; };
  for (let i = 0; i < ND; i++) for (let k = 1; k <= 9; k++) seg(0, k === 1 ? 0.07 : k === 5 ? 0.05 : 0.035, [0, NT - i, k], [0, NT - i, k]);
  seg(0, 0, [1, 0, 0], [1, 1, 0]);
  seg(0, 0, [2, NT + 0.5, 0], [2, SCALE.nBot - 0.2, 0]);
  for (let i = 0; i < NP; i++) seg(0, 0, [3, NT - i, 0], [3, NT - i, 1]);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  lg.setAttribute('aA', new THREE.BufferAttribute(la, 3));
  const lm = mat(`attribute vec3 aA; varying float vA;
void main() {
  vec3 p = vec3(0.0); vA = 1.0;
  if (aA.x < 0.5) {
    // (10^n m sits at u = 10^(n - uLogL) of the window; k x 10^n at k u: born at the zero end, sliding right)
    float u = pow(10.0, aA.y - uLogL), x = aA.z * u;
    vA = aA.z > 1.5 ? 0.6 * smoothstep(0.015, 0.04, u) : smoothstep(0.003, 0.012, u);
    if (x > 1.0 || vA < 0.002) { gl_Position = OUT; return; }
    p = vec3(-0.5 * uLen + uLen * x, uRY + position.y * uTk, 0.0);
  } else if (aA.x < 1.5) { p = vec3(-0.5 * uLen + uLen * aA.y, uRY, 0.0); vA = 0.9; }
  else if (aA.x < 2.5) { p = vec3(uLX, ladY(aA.y), 0.0); vA = 0.45; }
  else { p = vec3(uLX + 0.024 * uTk * aA.z, ladY(aA.y), 0.0); vA = 0.7; }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`, `uniform vec3 uCol; uniform float uA; varying float vA; void main() { gl_FragColor = vec4(uCol, vA * uA); }`);
  const lines = new THREE.LineSegments(lg, lm);

  // ---- 2. the points: aP = (kind, L, grey): kind 0 a landmark at its L, 1 the bead at Z
  const NPt = MK.length + 1, ppos = new Float32Array(NPt * 3), pa = new Float32Array(NPt * 3);
  MK.forEach((m, i) => pa.set([0, m.L, m.grey], 3 * i));
  pa.set([1, 0, 0], 3 * MK.length);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(ppos, 3));
  pg.setAttribute('aP', new THREE.BufferAttribute(pa, 3));
  const pm = mat(`attribute vec3 aP; uniform float uPx; varying vec4 vC; uniform vec3 uCol, uLit, uGrey;
void main() {
  float bead = aP.x, L = bead > 0.5 ? uZ : aP.y, d = abs(uZ - aP.y), near = bead > 0.5 ? 1.0 : exp(-d * d / 0.12);
  float a = aP.z > 0.5 ? 0.6 : (aP.y > uZ ? 0.9 : 0.45);   // (passed ones stay lit, coming ones dim; grey marks off the path)
  vec3 c = aP.z > 0.5 ? uGrey : mix(uCol, uLit, near);
  // (far from the bead a landmark's dot is a faint tick)
  a = max(a, near) * mix(0.4, 1.0, calm(aP.y));
  vC = vec4(bead > 0.5 ? uLit : c, bead > 0.5 ? 1.0 : a);
  vec4 mv = modelViewMatrix * vec4(uLX, ladY(L), 0.0, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = (bead > 0.5 ? 0.045 : 0.017 + 0.012 * near) * uTk * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01);
}`, `uniform float uA; varying vec4 vC;
void main() { vec2 c = gl_PointCoord - 0.5; float r = dot(c, c); if (r > 0.25) discard; gl_FragColor = vec4(r > 0.13 ? vC.rgb * 0.25 : vC.rgb, vC.a * uA); }`);
  const points = new THREE.Points(pg, pm);

  // ---- 3. the labels: one texture of every text (drawn once here), one quad each
  //   aL = (kind, n or L, a landmark's index into uOff (its name's offset, decades), grey); kind 0 a ruler value, 1 a
  //   ladder 10^n m, 2 a landmark
  const texts = [];
  DIVE_RULER.forEach((t, i) => texts.push({ t, kind: 0, n: NT - i, h: SCALE.rulerH }));
  for (let i = 0; i < NP; i++) texts.push({ pow: NT - i, kind: 1, n: NT - i, h: SCALE.powH });
  MK.forEach((m, i) => texts.push({ t: m.name + ' · ' + m.size, kind: 2, n: m.L, off: i, grey: m.grey, h: SCALE.nameH }));
  const TW = 1024, TH = 512, RH = 40, PAD = 8, doc = typeof document !== 'undefined' && document.createElement ? document : null;
  let cv = null, cx = null;
  if (doc) { cv = doc.createElement('canvas'); cv.width = TW; cv.height = TH; cx = cv.getContext('2d'); }
  const FONT = (px, w) => `${w || 600} ${px}px B612, system-ui, sans-serif`;
  const SUP = String.fromCharCode(8315), measure = (str, px) => (cx ? (cx.font = FONT(px), cx.measureText(str).width) : str.length * px * 0.55);
  const ink = (str, x, y, px) => { cx.font = FONT(px); cx.shadowBlur = 8; cx.strokeText(str, x, y); cx.shadowBlur = 0; cx.fillText(str, x, y); };   // (the halo soft outwards, the letters sharp)
  if (cx) { cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = 6; cx.strokeStyle = 'rgba(0,0,0,0.75)'; cx.fillStyle = '#ffffff'; cx.shadowColor = '#000'; }
  let x = 0, y = 0;
  for (const L of texts) {
    // (10^n m: the exponent drawn small and raised, a real minus)
    const ex = L.pow !== undefined ? (L.pow < 0 ? SUP : '') + Math.abs(L.pow) : '';
    const w = Math.ceil(L.pow !== undefined ? measure('10', 28) + measure(ex, 19) + measure(' m', 28) + 2 : measure(L.t, 28)) + 2 * PAD;
    if (x + w > TW) { x = 0; y += RH; }
    if (cx) {
      if (L.pow !== undefined) {
        const w10 = measure('10', 28), we = measure(ex, 19);
        ink('10', x + PAD, y + RH / 2 + 2, 28); ink(ex, x + PAD + w10 + 1, y + RH / 2 - 7, 19); ink(' m', x + PAD + w10 + we + 2, y + RH / 2 + 2, 28);
      } else ink(L.t, x + PAD, y + RH / 2 + 1, 28);
    }
    L.uv = [x / TW, 1 - (y + RH) / TH, (x + w) / TW, 1 - y / TH]; L.asp = w / RH;
    x += w;
  }
  if (y + RH > TH && typeof console !== 'undefined') console.warn('dive scale: the label texture is too small');
  const tex = cv ? new THREE.CanvasTexture(cv) : new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  tex.generateMipmaps = !!cv; tex.minFilter = cv ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; tex.needsUpdate = true;
  U.uMap = { value: tex };
  const NQ = texts.length, qpos = new Float32Array(NQ * 12), quv = new Float32Array(NQ * 8), qa = new Float32Array(NQ * 16), qw = new Float32Array(NQ * 8), qi = [];
  texts.forEach((L, i) => {
    const [u0, v0, u1, v1] = L.uv;
    qpos.set([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 12 * i);
    quv.set([u0, v0, u1, v0, u1, v1, u0, v1], 8 * i);
    for (let j = 0; j < 4; j++) { qa.set([L.kind, L.n, L.off || 0, L.grey || 0], 16 * i + 4 * j); qw.set([L.asp, L.h], 8 * i + 2 * j); }
    qi.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  });
  const qg = new THREE.BufferGeometry();
  qg.setAttribute('position', new THREE.BufferAttribute(qpos, 3));
  qg.setAttribute('uv', new THREE.BufferAttribute(quv, 2));
  qg.setAttribute('aL', new THREE.BufferAttribute(qa, 4));
  qg.setAttribute('aW', new THREE.BufferAttribute(qw, 2));
  qg.setIndex(qi);
  const qm = mat(`attribute vec4 aL; attribute vec2 aW; varying vec2 vUv, vQ; varying vec4 vC; uniform vec3 uCol, uLit, uGrey;
void main() {
  vUv = uv; vQ = position.xy; float h = aW.y * uTS, w = aW.x * h, a = 1.0; vec3 c = uCol, p;
  if (aL.x < 0.5) {
    // (a ruler value over its tick: in while the tick is 0.08 to 0.1 along, out from 0.8 to its end: the next value,
    // a decade down, is at a tenth of the way, so the two ramps are one and the same and their alphas sum to 1: a value
    // is always on the ruler at full strength, never a dip at the relabel)
    float u = pow(10.0, aL.y - uLogL);
    a = smoothstep(0.08, 0.1, u) * (1.0 - smoothstep(0.8, 1.0, u));
    h *= uRS; w *= uRS;   // (a headset's ruler values larger again)
    p = vec3(-0.5 * uLen + uLen * u + (position.x - 0.5) * w, uRY + 0.075 + 0.007 * uTS + position.y * h, 0.0);
  } else if (aL.x < 1.5) {
    // (10^n m: full near the bead, faint far from it; a phone leaves the faint ones to their ticks)
    a = 0.75 * mix(0.55 * (1.0 - uPhone), 1.0, calm(aL.y)); c = uGrey;
    if (mod(aL.y + 20.0, uEv) > 0.5) a = 0.0;   // (a short ladder: every second or third only)
    p = vec3(uLX + 0.03 * uTS + position.x * w, ladY(aL.y) + (position.y - 0.5) * h, 0.0);
  } else {
    // (a landmark's name: the nearest brightest, passed ones lit, coming ones dim; full only near the bead, gone past
    // calm[1] decades (the ladder calm: ticks and the bead only far off); on a phone the two nearest only)
    float d = abs(uZ - aL.y), near = exp(-d * d / 0.12), f = calm(aL.y);
    a = max(aL.w > 0.5 ? 0.6 : (aL.y > uZ ? 0.85 : 0.42), near) * uNames;
    a *= mix(1.0, clamp((uD3 - d) / 0.15, 0.0, 1.0), uPhone);
    c = aL.w > 0.5 ? uGrey : mix(uCol, uLit, near);
    a *= f;
    p = vec3(uLX - 0.03 * uTS - w + position.x * w, ladY(aL.y + uOff[int(aL.z + 0.5)]) + (position.y - 0.5) * h, 0.0);
  }
  if (a < 0.002) { gl_Position = OUT; return; }
  vC = vec4(c, a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`, `uniform sampler2D uMap; uniform float uA, uPlA, uHalo; varying vec2 vUv, vQ; varying vec4 vC;
const vec3 PLATE = vec3(0.035, 0.045, 0.065);
void main() {
  // (the texture: white letters in a soft black halo. The letters as strong as the label, the halo as its square root: a faint
  // label keeps a dark edge on cream skin or a light room)
  vec4 t = texture2D(uMap, vUv); float ink = max(t.r, max(t.g, t.b)) * t.a * vC.a, ed = t.a * uHalo * sqrt(vC.a);
  // (the soft shadow (SCALE.plate): a dark lozenge in the label's own cell, soft to nothing at its edges, as strong as the
  // label squared, so faint names and ticks carry next to none; the text over it)
  vec2 q = vQ; float hA = uPlA * vC.a * vC.a * smoothstep(0.0, 0.22, q.x) * smoothstep(1.0, 0.78, q.x) * smoothstep(0.0, 0.4, q.y) * smoothstep(1.0, 0.6, q.y);
  float dk = 1.0 - (1.0 - ed) * (1.0 - hA), oa = ink + dk * (1.0 - ink);
  if (oa < 0.004) discard;
  gl_FragColor = vec4((vC.rgb * ink + PLATE * dk * (1.0 - ink)) / oa, oa * uA); }`);
  const labels = new THREE.Mesh(qg, qm);

  // ---- the soft strips: one behind the ruler's base and ticks, one behind the ladder's spine, ticks and dots (aR = (which,
  // corner x, corner y)), dark along the line and soft to nothing at every edge; on a page and in AR
  const ra = new Float32Array([0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1]);
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3));
  rg.setAttribute('aR', new THREE.BufferAttribute(ra, 3));
  rg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const rm = mat(`attribute vec3 aR; varying vec2 vQ; varying vec2 vS;
void main() {
  vec2 lo = aR.x < 0.5 ? vec2(-0.5 * uLen - 0.08, uRY - 0.045 * uTk) : vec2(uLX - 0.04 * uTk, ladY(${(SCALE.nBot - 0.2).toFixed(1)}) - 0.06);
  vec2 hi = aR.x < 0.5 ? vec2(0.5 * uLen + 0.08, uRY + 0.09 * uTk) : vec2(uLX + 0.055 * uTk, ladY(${(SCALE.nTop + 0.5).toFixed(1)}) + 0.06);
  vQ = aR.yz; vS = (hi - lo) / (aR.x < 0.5 ? vec2(0.08, 0.045 * uTk) : vec2(0.04 * uTk, 0.06));   // (the soft edges' widths)
  gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(lo, hi, vQ), 0.0, 1.0);
}`, `uniform float uA, uStrip; varying vec2 vQ, vS;
void main() { vec2 q = clamp(min(vQ, 1.0 - vQ) * vS, 0.0, 1.0); q = q * q * (3.0 - 2.0 * q); gl_FragColor = vec4(0.035, 0.045, 0.065, uStrip * q.x * q.y * uA); }`);
  const plate = new THREE.Mesh(rg, rm);
  plate.visible = false;

  // (the labels' draw holds the soft shadows, so it goes first; its text meets the lines and dots nowhere)
  plate.renderOrder = 100; labels.renderOrder = 100.5; lines.renderOrder = 101; points.renderOrder = 102;
  for (const o of [plate, lines, points, labels]) o.frustumCulled = false;
  set.mats.push(lm, pm, qm, rm);
  set.group.add(plate, lines, points, labels);
  const dist = new Float64Array(MK.length);
  let lastGap = -1;
  const _sm = new THREE.Matrix4(), _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3();
  // the layout: a headset's is fixed; a page's follows its camera (the view's right edge at the focus's depth, so the
  // ladder stays on screen beside the panel or on a phone; a narrow view shortens the ruler, which stays true)
  function layout() {
    const Ly = SCALE.lay, c = typeof GL !== 'undefined' && GL.camera, xr = DIVE.xr;
    if (xr || !c || !c.projectionMatrix) {
      const X = SCALE.xr;
      Ly.len = X.len; Ly.ry = X.ry; Ly.lx = xr ? X.lx : 1.05; Ly.top = xr ? X.top : SCALE.top; Ly.per = ((xr ? X.top - X.bot : SCALE.top - SCALE.bot)) / (NT - SCALE.nBot); Ly.phone = 0; Ly.ts = xr ? X.ts : 1; Ly.rs = xr ? X.rs : 1; Ly.tk = 1;
      return;
    }
    // (the view's edges at the focus's depth, in the scale's own units: the focus and a unit right and up projected, with
    // this frame's matrices: the engine has updated the page camera's matrixWorld; a page at rest draws nothing more, so
    // last frame's would leave a resize half done; nothing asked of a headset's eyes: this is the page's branch)
    set.group.updateWorldMatrix(true, false);
    _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(set.group.matrixWorld);
    _s0.set(0, 0, 0).applyMatrix4(_sm); _s1.set(1, 0, 0).applyMatrix4(_sm); _s2.set(0, 1, 0).applyMatrix4(_sm);
    const bx = _s1.x - _s0.x, by = _s2.y - _s0.y;
    if (!(bx > 1e-6 && by > 1e-6)) return;
    const xR = (1 - _s0.x) / bx, yT = (1 - _s0.y) / by;
    // (a name's cell at least 20 px tall, its letters 14: a phone's view units are few pixels; a phone shows only the two
    // nearest names. Its chapter title stands in the middle down to 104 px: upright, the ladder starts below it; on its side,
    // where there is width and no height, the ladder stands right of the title, from under the top bar to over the subtitles)
    const wpx = typeof innerWidth === 'number' ? innerWidth : 1280, hpx = typeof innerHeight === 'number' ? innerHeight : 800, pxu = by * hpx / 2;
    const phone = wpx < 640 || hpx < 500 ? 1 : 0, side = phone && wpx > hpx, ts = Math.max(1, Math.min(6, 20 / (SCALE.nameH * pxu)));
    const lx = side ? Math.min(300 / pxu, xR - 60 / pxu) : Math.min(1.05, xR - 0.2 * ts);
    Ly.lx = lx; Ly.phone = phone; Ly.ry = SCALE.y; Ly.ts = ts; Ly.rs = 1; Ly.tk = phone ? Math.sqrt(ts) : 1;
    Ly.len = Math.max(0.6, Math.min(2 * SCALE.win, 2 * (lx - 0.12)));
    Ly.top = side ? yT - 66 / pxu : phone ? yT - 122 / pxu : Math.min(SCALE.top, yT - 0.14);
    const bot = side ? yT - (hpx - 150) / pxu : SCALE.y + 0.14 + (SCALE.rulerH + SCALE.nameH / 2) * ts;   // (the ladder's foot and its names above the ruler's values)
    Ly.per = Math.max(0.02, (Ly.top - bot) / (NT - SCALE.nBot));
  }
  return Object.assign(set, {
    params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    cam: { default: [0, 0, 3.5, 0, 0, 0] },
    prime: [lg, pg, qg, rg, tex],
    update(S) {
      const Z = S.dz, Ly = SCALE.lay;
      layout();
      U.uLen.value = Ly.len; U.uLogL.value = Z + Math.log10(Ly.len / 2);   // (2 view units are 10^Z m: the window spans len / 2 of that)
      U.uRY.value = Ly.ry; U.uLX.value = Ly.lx; U.uTS.value = Ly.ts; U.uRS.value = Ly.rs; U.uTk.value = Ly.tk;
      // (the names' least spacing: their letters' height in decades of the ladder drawn now, never under SCALE.gap)
      const gap = Math.max(SCALE.gap, 0.62 * SCALE.nameH * Ly.ts / Ly.per), off = U.uOff.value;
      if (!Ly.phone && Math.abs(gap - lastGap) > 0.005) { lastGap = gap; scaleSpread(MK, gap, off); }
      U.uEv.value = Math.max(1, Math.ceil(0.7 * SCALE.powH * Ly.ts / Ly.per - 0.05));
      U.uTop.value = Ly.top; U.uPer.value = Ly.per; U.uPhone.value = Ly.phone;
      // (the third-nearest landmark's distance in decades: a phone shows the names nearer than it, fading as it passes)
      for (let i = 0; i < MK.length; i++) dist[i] = Math.abs(Z - MK[i].L);
      let a = 1e9, b = 1e9, c3 = 1e9, ia = -1, ib = -1;
      for (let i = 0; i < MK.length; i++) { const d = dist[i]; if (d < a) { c3 = b; b = a; ib = ia; a = d; ia = i; } else if (d < b) { c3 = b; b = d; ib = i; } else if (d < c3) c3 = d; }
      // (a phone's two names stand at their true sizes, apart from each other only: as the second comes in or goes)
      if (Ly.phone) {
        lastGap = -1; for (let i = 0; i < off.length; i++) off[i] = 0;
        scaleSpread.o = off;
        if (ib >= 0) {
          const up = MK[ia].L > MK[ib].L || (MK[ia].L === MK[ib].L && ia < ib) ? ia : ib, dn = up === ia ? ib : ia, d = 0.75 * SCALE.nameH * Ly.ts / Ly.per - (MK[up].L - MK[dn].L);
          if (d > 0) { const w = 0.5 * d * Math.min(1, Math.max(0, (c3 - b) / 0.15)); off[up] = w; off[dn] = -w; }
        }
      }
      U.uD3.value = Math.min(c3, 9);
      const lm2 = typeof XR !== 'undefined' && XR && XR.lm;
      U.uNames.value = DIVE.xr && lm2 === 'hidden' ? 0 : 1;
      // (AR: the room shows behind the scale, whatever its colour, so the strips and the shadows stand at every Z; DIVE.ar: a
      // headset's AR, not drawn as VR by the bench's dive.asvr. VR: neither, its scenes' dark ground is the backdrop)
      const ar = !!(DIVE.xr && DIVE.ar), P = SCALE.plate, ss = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
      // (the soft shadow: on a page; in a headset's VR ball only with DX_PLATE_VR (more blended area: bench A/B first))
      const pk = ss(Z, P.in[0], P.in[1]) * (1 - ss(Z, P.out[0], P.out[1])) + ss(Z, P.end[0], P.end[1]);
      const pOn = DIVE.xr ? DX_PLATE_VR && !DIVE.sur.on : DX_PLATE_PAGE;
      U.uPlA.value = ar ? P.ar : pOn ? P.a * pk : 0;
      U.uStrip.value = ar ? SCALE.strip.ar : DIVE.xr ? 0 : SCALE.strip.page;
      plate.visible = U.uStrip.value > 0;
      const cm = DIVE.xr ? SCALE.calm : SCALE.calmPage; U.uCalm.value.set(cm[0], cm[1]);
    },
    counts() { return { draws: plate.visible ? 4 : 3, tris: 2 * NQ + (plate.visible ? 4 : 0), points: NPt, segs: nSeg }; },
  });
};
