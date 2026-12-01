
// ------------------------------------------------------------ VR panels --
// The HTML side panel can't be shown inside a headset, so it is redrawn on a
// canvas texture. Each draw records clickable regions for the controller ray.
const VC = { bg: 'rgba(8,15,28,0.95)', ink: '#e7eef8', muted: '#95a6bd', faint: '#6c7d94', line: 'rgba(149,166,189,0.22)',
  chip: 'rgba(149,166,189,0.13)', chipHi: 'rgba(149,166,189,0.30)', on: 'rgba(70,217,255,0.20)', cyan: '#46d9ff',
  magenta: '#ff5ad9', amber: '#ffb43b', red: '#ff5a4b', green: '#3ee08f' };
// (v256) the same string for the same size and weight: setFont compares it with what it set last, and the memos key on it
const VFONT = new Map();
const vfont = (px, w) => { const k = px * 1000 + (+w || 400); let f = VFONT.get(k); if (f === undefined) VFONT.set(k, f = `${w || 400} ${px}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif`); return f; };
const cssColor = s => { const m = /var\(--(\w+)\)/.exec(s || ''); return m ? VC[m[1]] || VC.ink : s || VC.ink; };
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// (v254) a text's width remembered by the canvas's font and the words: a card's paint measured the same words again and
// again (the Item card: about 1,600 measureText calls a paint, 18,513 in 24 paints on the Quest, half its 9 ms), and a
// title at every size and a cut one character at a time. The same width measureText gives (so the same pixels); forgotten
// when a font loads (TXW.clear: document.fonts' loadingdone, the headset's font check) and past 20,000 words.
// (v256) Keyed on the font the code set (setFont), not on ctx.font: reading ctx.font makes Chromium write the font out
// again at every read (about 10 microseconds for vfont's long string on the Quest), and that read, its key's concatenation
// and lookup were 60 % of an Item pane's paint (13 to 22 ms) even when every width was remembered. Every ctx.font of the
// panels and the labels goes through setFont, which keeps the string on the context (__vf) with the canvas's size then
// (a canvas resized forgets its font); a font set any other way (the context's own font setter, tagged by setFont),
// ctx.restore() and a resize forget it, and textW then reads ctx.font once, as before: never a wrong width
const TXW = { m: new Map(), n: 0, w: new Map(), wn: 0, clear: () => { TXW.m.clear(); TXW.n = 0; TXW.w.clear(); TXW.wn = 0; } };
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', TXW.clear);
const FONTD = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
function fontTag(ctx) {
  ctx.__vt = 1;
  // (own properties of this context only: a font set past setFont, or a restore, forgets the one kept)
  Object.defineProperty(ctx, 'font', { configurable: true, get() { return Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font').get.call(this); }, set(v) { FONTD.set.call(this, v); this.__vf = undefined; } });
  ctx.restore = function () { CanvasRenderingContext2D.prototype.restore.call(this); this.__vf = undefined; };
  // (v257) ctx.reset() and a canvas's width or height set, even to the same value, reset the context's font: they forget it too
  if (typeof ctx.reset === 'function') ctx.reset = function () { CanvasRenderingContext2D.prototype.reset.call(this); this.__vf = undefined; };
  const c = ctx.canvas;
  if (typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement) for (const k of ['width', 'height']) {
    const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k);
    Object.defineProperty(c, k, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, v); ctx.__vf = undefined; } });
  }
}
// (v257) a font string the browser refuses leaves the context's font as it was: such a string is never kept (tried once
// each on a canvas of its own: the context's font after it differs from a known one before it only if it was taken)
const FONTOK = new Map();
let FONTCX = null;
function fontOK(f) {
  let ok = FONTOK.get(f);
  if (ok === undefined) {
    const c = FONTCX || (FONTCX = document.createElement('canvas').getContext('2d'));
    FONTD.set.call(c, '1px vfprobe'); const a = FONTD.get.call(c);
    FONTD.set.call(c, f); ok = FONTD.get.call(c) !== a;
    if (FONTOK.size < 500) FONTOK.set(f, ok);
  }
  return ok;
}
function setFont(ctx, f) {
  if (!ctx.__vt) fontTag(ctx);
  const c = ctx.canvas;
  if (ctx.__vf === f && ctx.__vw === c.width && ctx.__vh === c.height) return;
  FONTD.set.call(ctx, f);
  if (fontOK(f)) { ctx.__vf = f; ctx.__vw = c.width; ctx.__vh = c.height; } else ctx.__vf = undefined;
}
function fontOf(ctx) {
  const c = ctx.canvas;
  let f = ctx.__vf;
  if (f !== undefined && ctx.__vw === c.width && ctx.__vh === c.height) return f;
  f = ctx.font; pC('text: fonts read');
  if (ctx.__vt) { ctx.__vf = f; ctx.__vw = c.width; ctx.__vh = c.height; }
  return f;
}
function textW(ctx, s) {
  const f = fontOf(ctx);
  let m = TXW.m.get(f);
  if (m === undefined) TXW.m.set(f, m = new Map());
  let w = m.get(s);
  if (w !== undefined) { pC('text: widths remembered'); return w; }
  w = ctx.measureText(s).width;
  if (TXW.n >= 20000) { TXW.m.clear(); TXW.n = 0; TXW.m.set(f, m = new Map()); }
  m.set(s, w); TXW.n++; pC('text: widths measured');
  return w;
}
// (v256) a text's lines remembered by its font, the width and the words (TXW.w, cleared with the widths; past 3,000): a
// pane's dry pass (its blocks' heights) and its drawing wrap the same texts, and a second visit to an item wraps them again.
// The lines are kept frozen (callers slice them). A line's width is worked out as its words' widths and a space's added up;
// only where that sum is within WRAP.m px of the limit is the whole line measured, as before (the sum is not exact where a
// font kerns across a space), so the breaks are the same as measuring every line
const WRAP = { m: 3 };
function wrapLines(ctx, text, maxW) {
  const f = fontOf(ctx), s = String(text);
  let M = TXW.w.get(f);
  if (M === undefined) TXW.w.set(f, M = new Map());
  const k = maxW + '\u0000' + s;
  let lines = M.get(k);
  if (lines !== undefined) { pC('wrap: remembered'); return lines; }
  pC('wrap: worked out');
  const words = s.split(/\s+/).filter(Boolean), sp = words.length > 1 ? textW(ctx, ' ') : 0;
  lines = [];
  let cur = '', cw = 0;
  for (const w of words) {
    const ww = textW(ctx, w);
    if (!cur) { cur = w; cw = ww; continue; }
    const t = cur + ' ' + w;
    let tw = cw + sp + ww;
    if (tw > maxW - WRAP.m && tw <= maxW + WRAP.m) { tw = ctx.measureText(t).width; pC('wrap: lines measured'); }
    if (tw > maxW) { lines.push(cur); cur = w; cw = ww; } else { cur = t; cw = tw; }
  }
  if (cur) lines.push(cur);
  if (TXW.wn >= 3000) { TXW.w.clear(); TXW.wn = 0; TXW.w.set(f, M = new Map()); }
  M.set(k, Object.freeze(lines)); TXW.wn++;
  return lines;
}
// draws wrapped text (textBaseline top), returns its height
function textBlock(ctx, text, x, y, maxW, px, lh, color, weight, maxLines) {
  setFont(ctx, vfont(px, weight));
  ctx.fillStyle = color || VC.ink;
  let L = wrapLines(ctx, text, maxW);
  if (maxLines && L.length > maxLines) { L = L.slice(0, maxLines); L[maxLines - 1] += '…'; }
  L.forEach((l, k) => ctx.fillText(l, x, y + k * lh));
  return L.length * lh;
}
// cut short to fit with an ellipsis: the longest start of it (one character at least) that fits so, found by halving (v254;
// a character at a time before, a measure each), the same cut as the old loop from the end (should a longer start fit
// after a shorter one did not, that loop is run instead)
function fitText(ctx, text, maxW) {
  if (textW(ctx, text) <= maxW) return text;
  const fits = n => textW(ctx, text.slice(0, n) + '…') <= maxW;
  let lo = 1, hi = text.length;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (fits(m)) lo = m; else hi = m - 1; }
  if (lo < text.length && fits(lo + 1)) { lo = text.length; while (lo > 1 && !fits(lo)) lo--; }
  return text.slice(0, lo) + '…';
}
// a title (textBaseline top): its own size when it fits, else smaller to fit, down to min, on the same baseline;
// below that, with two, on two lines split where they are most even (as large as fits); else cut short at min.
// Returns its height: lh for one line, lh plus a line for two.
function fitTitle(ctx, text, x, y, maxW, px, lh, color, weight, min, two) {
  text = String(text); ctx.fillStyle = color || VC.ink;
  const size = L => {   // the largest size from px down to min at which every line fits, else 0
    setFont(ctx, vfont(px, weight));
    let s = Math.min(px, Math.floor(px * maxW / Math.max(...L.map(l => textW(ctx, l)))));
    for (; s >= min; s--) { setFont(ctx, vfont(s, weight)); if (L.every(l => textW(ctx, l) <= maxW)) return s; }
    return 0;
  };
  let s = size([text]);
  if (!s && two) {
    const wd = text.split(' ');
    let L = null, m = Infinity;
    setFont(ctx, vfont(px, weight));
    for (let k = 1; k < wd.length; k++) {
      const p = [wd.slice(0, k).join(' '), wd.slice(k).join(' ')], v = Math.max(...p.map(l => textW(ctx, l)));
      if (v < m) { m = v; L = p; }
    }
    if (L && (s = size(L))) {
      const y0 = y + Math.round((px - s) * 0.8), l2 = Math.round(lh * s / px);
      L.forEach((l, k) => ctx.fillText(l, x, y0 + k * l2));
      return lh + l2;
    }
  }
  s = s || min; setFont(ctx, vfont(s, weight));
  ctx.fillText(fitText(ctx, text, maxW), x, y + Math.round((px - s) * 0.8));   // (B612's baseline is 0.8 of its size down)
  return lh;
}
function vButton(ctx, P, id, x, y, w, h, label, fn, o = {}) {
  const hov = P.hover === id;
  if (P.drawn) P.drawn.push(id, x, y, w, h);   // (where it is drawn, lit when pointed at: panelHover)
  rr(ctx, x, y, w, h, o.r !== undefined ? o.r : 10);
  ctx.fillStyle = o.primary ? (hov ? '#8ce9ff' : VC.cyan) : o.on ? VC.on : hov ? VC.chipHi : VC.chip;
  ctx.fill();
  if (o.on || (hov && !o.primary)) { ctx.lineWidth = 2; ctx.strokeStyle = o.on ? VC.cyan : 'rgba(149,166,189,0.55)'; ctx.stroke(); }
  if (label) {
    setFont(ctx, vfont(o.px || 25, o.bold || o.on || o.primary ? 700 : 400));
    ctx.fillStyle = o.primary ? '#04131c' : o.color || VC.ink;
    ctx.textBaseline = 'middle';
    if (o.left) ctx.fillText(fitText(ctx, label, w - 28), x + 16, y + h / 2 + 1);
    else { ctx.textAlign = 'center'; ctx.fillText(fitText(ctx, label, w - 16), x + w / 2, y + h / 2 + 1); ctx.textAlign = 'left'; }
    ctx.textBaseline = 'top';
  }
  if (fn) P.regions.push({ id, x, y, w, h, fn });
}
function swatch(ctx, x, y, s, color) { rr(ctx, x, y, s, s, 4); ctx.fillStyle = color; ctx.fill(); }
function makePanel(w, h, mw, draw, sig) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = Math.min(8, GL.renderer.capabilities.getMaxAnisotropy());
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(mw, mw * h / w),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  mesh.renderOrder = 50;
  mesh.visible = false;
  // (its 2D context, and with it the canvas's memory, only at the first draw: a page that never enters a headset makes none, v226)
  const P = { w, h, cv, cx: null, get ctx() { return this.cx || (this.cx = cv.getContext('2d')); }, tex, mesh, draw, sig, regions: [], hover: null, last: '', t: 0, inScene: false };
  P.at = (x, y) => {
    for (let k = P.regions.length - 1; k >= 0; k--) {
      const r = P.regions[k];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  };
  return P;
}
// a story panel in the scene or on top, as the cards setting says: in 3D, it stands in the scene as the labels' signs do
// (depth-tested and writing depth, drawn first of the see-through things, its clear corners cut away), so what stands
// in front of it hides it and it hides what is behind it; otherwise it is drawn over everything. Set only when that
// changes (a new alphaTest needs the material built again)
function panelDepth(P, inScene) {
  if (P.inScene === inScene) return;
  const m = P.mesh.material;
  P.inScene = m.depthTest = m.depthWrite = inScene;
  m.alphaTest = inScene ? 0.1 : 0; m.needsUpdate = true;
  P.mesh.renderOrder = inScene ? -1 : 50;
}
// redraw only when what the panel shows has changed (texture uploads are not free); a timeline's bar (drawBar) moves on
// its own strip, not the whole card; and when only the button pointed at has changed (v136), only its old and new
// rectangles are drawn again and sent (panelHover), not the whole card (4.9 MB and its mipmaps for every button a ray
// crossed)
function panelTick(P, now, force) {
  if (!force && P.want === false && !((P === XR.main || P === XR.foot) && (!HOST.collab.mirroring || HOST.collab.mirroring()))) return;
  const sg = P.sig(), k = sg.indexOf('\u0001'), base = (k < 0 ? sg : sg.slice(0, k)) + '|' + XR.fontOK, fade = k < 0 ? '' : sg.slice(k), s = base + fade + '|' + P.hover;
  // (v257) a pane's second part waits for nothing but its pane: a hover that changed since its first part is patched after it
  // (panelHover, at its 60 ms), not put before it, so the rows below stay the old pane's no longer than a frame
  if (P.split && base === P.base) { panePart2(P); return; }
  if (s === P.last) { if (P.bars && P.bars.length) barsTick(P, now); if (P.pickers && P.pickers.length) pickersTick(P, now); return; }
  if (!force && now - P.t < 60) return;
  if (P.cap && !P.nd && !force && XR.landN >= 2) return;
  const same = P.last && base === P.base;
  if (same && fade === P.fade && panelHover(P, P.hov, P.hover)) { P.t = now; P.last = s; P.hov = P.hover; return; }
  const R = same && P.hover === P.hov && P.fb ? panelFade(P) : null;   // (text fades alone: only the rows that moved are sent)
  // (v254) the header as it stands (P.head: the main card's, explore mode only): unchanged since it was painted, only the
  // pane under it is painted again (clipped) and only its rows down to where its content ends, now or before, are sent
  // (panelSend: texSubImage2D, then the mipmaps), not the whole card: a selection (the Item pane), a tab, the pane's own
  // content. A selection's frame was a whole paint and a whole-card upload with its mipmaps on the Quest (17 to 37 ms
  // frames). Such a paint waits one frame (P.dfr): the press's own frame (the selection, its label, its outline) and the
  // paint's are then two frames, the card a frame (8 ms) later, which nobody sees beside the 60 ms a card may lag anyway
  const hd = !R && P.head ? P.head(P) : null, pane = hd !== null && hd === P.hd && !!P.last && P.nd > 0 && P.paneEnd > 0;   // (P.last emptied: the whole card asked for)
  if (pane && !P.dfr && !force) { P.dfr = 1; pC('panel: pane paints put off a frame'); return; }
  P.dfr = 0; P.t = now; P.split = null; P.part = pane ? 1 : 0;   // (a paint in two parts not yet done is dropped: this one is whole)
  P.last = s; P.base = base; P.fade = fade; P.hov = P.hover; P.fb = null;
  const ctx = P.ctx, y0 = pane ? P.paneY : 0, e0 = P.paneEnd, t0 = pT();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (pane) { ctx.save(); ctx.beginPath(); ctx.rect(0, y0, P.w, P.h - y0); ctx.clip(); }
  ctx.clearRect(0, y0, P.w, P.h - y0);
  ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  P.regions = []; P.bars = []; P.pickers = []; P.drawn = [];
  P.paneEnd = 0;   // (drawExplorePane says where its content ends; nothing said: none of it is sent alone)
  try { panelPaint(ctx, P); } finally { if (pane) ctx.restore(); P.part = 0; }
  P.hd = hd;
  P.nd = (P.nd || 0) + 1;
  pC(pane ? 'panel: pane paints' : 'panel: whole paints'); pC('panel: paint ms', PRF.on ? performance.now() - t0 : 0);
  if (P.cap && P.nd === 1) { XR.landN++; P.mesh.visible = P.want !== false; }   // (shown at its first draw even while the frame idles: xrUpdate, which shows it, does not run then)
  if (R) { if (R.length) panelSend(P, R); return; }
  if (pane) {
    pC('pane: paints');
    if (P.split) {   // (v256: its first part, sent; the rest next frame, panePart2)
      const S = P.split, y1 = Math.min(P.h, S.mid);
      S.e0 = e0; S.keep = [P.regions, P.bars, P.pickers, P.drawn];
      // (v257) until the second part, only what lies wholly above the middle may be pressed: the rows below still show the
      // pane before it, so a press there would act on a button nobody sees
      P.regions = P.regions.filter(r => r.y + r.h <= S.mid);
      P.paneEnd = Math.max(e0, P.paneEnd);   // (what the texture may still show below: a paint that starts again sends that far)
      if (y1 > y0) panelSend(P, [[0, y0, P.w, y1 - y0]], true);
      pC('pane: parts'); pC('panel: pane patches'); pC('panel: pane patch px', P.w * Math.max(0, y1 - y0));
      return;
    }
    const y1 = Math.min(P.h, Math.ceil(Math.max(e0, P.paneEnd || P.h)));
    if (y1 > y0) panelSend(P, [[0, y0, P.w, y1 - y0]], true);
    P.paned = (P.paned || 0) + 1;
    pC('panel: pane patches'); pC('panel: pane patch px', P.w * Math.max(0, y1 - y0));
    return;
  }
  P.tex.needsUpdate = true;
  P.full = (P.full || 0) + 1;
  pC('panel: whole uploads'); pC('panel: whole upload px', P.w * P.h);
}
// (v256) a pane's paint in two parts on two frames: an Item pane of an object was 5 to 31 ms of painting in one frame on the
// Quest (and its first visit after a scene opens 30 to 38 ms). When the pane's content shows at least SPLIT.h px of rows,
// drawExplorePane works out its blocks' heights and draws only the blocks from its top to about its middle (S.mid, where one
// block ends and the next begins, as a hover's patch draws only its rows: P.win), and panelTick sends those rows; the next frame (the same signature) draws the
// rest from the heights kept, clipped to the rows below the middle, and sends them. The canvas is then exactly what one paint
// makes (each part's rows drawn by the same draws; the 24 px each block may reach past its rows drawn in both). The regions,
// bars, pickers and lit rectangles are the two parts' together (the header's, tabs' and scroll buttons' drawn by both, kept
// once). Between the two the lower rows of the texture still show the pane before it, a frame: a hover's patch there sends
// what it draws (the new pane), and anything else that changes the card starts a whole paint again (P.split dropped). The
// card lags a frame more (it may lag 60 ms)
const SPLIT = { h: 500, edge: 60 };
function panePart2(P) {
  const S = P.split, ctx = P.ctx, y0 = S.mid, t0 = pT();
  if (!S.keep) { P.split = null; return; }   // (its first part did not finish)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, y0, P.w, P.h - y0); ctx.clip();
  ctx.clearRect(0, y0, P.w, P.h - y0);
  ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  const [r0, b0, p0, d0] = S.keep;
  P.regions = []; P.bars = []; P.pickers = []; P.drawn = [];
  P.paneEnd = 0; P.part = 2;
  try { panelPaint(ctx, P); } finally { ctx.restore(); P.part = 0; P.split = null; }
  // the two parts' together, each once (the same id at the same place), in the order a whole paint lists them
  const once = (a, b, key) => { const seen = new Set(), out = []; for (const x of a.concat(b)) { const k = key(x); if (!seen.has(k)) { seen.add(k); out.push(x); } } return out; };
  P.regions = once(r0, P.regions, r => r.id + '|' + r.x + '|' + r.y + '|' + r.w + '|' + r.h);
  P.bars = once(b0, P.bars, b => b.id + '|' + b.x + '|' + b.y);
  P.pickers = once(p0, P.pickers, p => JSON.stringify([p.id, p.x, p.y, p.w, p.h]));
  const d = [], seen = new Set();
  for (const a of [d0, P.drawn]) for (let k = 0; k < a.length; k += 5) { const q = a.slice(k, k + 5), key = q.join('|'); if (!seen.has(key)) { seen.add(key); d.push(...q); } }
  P.drawn = d;
  const y1 = Math.min(P.h, Math.ceil(Math.max(S.e0, P.paneEnd || P.h)));
  if (y1 > y0) panelSend(P, [[0, y0, P.w, y1 - y0]], true);
  P.paned = (P.paned || 0) + 1; P.parted = (P.parted || 0) + 1;
  pC('pane: parts'); pC('panel: pane patches'); pC('panel: pane patch px', P.w * Math.max(0, y1 - y0)); pC('panel: paint ms', PRF.on ? performance.now() - t0 : 0);
}
// text fades alone (v137; the part of a signature after \u0001, see sigMain): drawStoryPane keeps each element's band of
// rows and the fades it follows (P.fb). The card is drawn whole into its canvas as ever (so it is exactly what a full
// redraw makes), but only the rows of the elements whose fade moved are sent to the texture (panelSend, texSubImage2D
// and the mipmaps), not the whole card (1.2 MP for every step of every line's fade). Null: send it whole (most of it moved)
const FADE = { pad: 8, most: 0.85 };
let FADECV = null;
function panelFade(P) {
  const R = [];
  for (const b of P.fb) {
    let moved = false;
    for (const d of b.d) if (storyOpacity(d.el) !== d.q) moved = true;
    if (!moved) continue;
    const y0 = Math.max(0, Math.floor(b.y0 - FADE.pad)), y1 = Math.min(P.h, Math.ceil(b.y1 + FADE.pad)), last = R[R.length - 1];
    if (y1 <= y0) continue;
    if (last && y0 <= last[1] + last[3]) last[3] = Math.max(last[3], y1 - last[1]); else R.push([0, y0, P.w, y1 - y0]);
  }
  return R.reduce((n, r) => n + r[3], 0) > FADE.most * P.h ? null : R;
}
// the rows panelFade found, copied from the card's canvas to a small one and sent as they are
function panelSend(P, R, pane) {
  const cv = FADECV = FADECV || document.createElement('canvas');
  R.forEach((r, k) => {
    if (cv.width !== r[2] || cv.height !== r[3]) { cv.width = r[2]; cv.height = r[3]; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, r[2], r[3]); c.drawImage(P.cv, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    panelPatch(P, cv, r[0], r[1], k < R.length - 1);   // (its mipmaps made once, after the last)
  });
  if (!pane) P.faded = (P.faded || 0) + 1;
}
function panelPaint(ctx, P) {
  rr(ctx, 0, 0, P.w, P.h, 26);
  ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)';
  ctx.fill();
  P.draw(ctx, P);
}
// the button pointed at changed, nothing else (the same signature): the rectangles of what is drawn lit by it (its
// buttons, wherever the same id is drawn, and its regions: a card's face, a timeline's bar) before and after, padded a
// little for strokes and a playhead that grows, each drawn again by the same draw as the whole card on a small canvas of
// its own, clipped to it (so it is as a full redraw would make it; the regions, bars and buttons' places kept from the
// full draw, which the same signature lays out alike), put on the card's in its place and sent to the texture as it is,
// as a timeline's bar is (the card's canvas never read back). Near ones drawn as one. False: a full redraw instead
// (nothing known of the full draw yet, or most of the card lit: a Stories screen's card)
const HOV = { pad: 8, most: 0.35 };
let HOVCV = null;
function panelHover(P, a, b) {
  if (!P.drawn) return false;
  let R = [];
  const add = (x, y, w, h) => {
    const x0 = Math.max(0, Math.floor(x - HOV.pad)), y0 = Math.max(0, Math.floor(y - HOV.pad)), x1 = Math.min(P.w, Math.ceil(x + w + HOV.pad)), y1 = Math.min(P.h, Math.ceil(y + h + HOV.pad));
    if (x1 > x0 && y1 > y0) R.push([x0, y0, x1 - x0, y1 - y0]);
  };
  const ids = [a, b].filter(v => v !== null && v !== undefined);
  for (let k = 0; k < P.drawn.length; k += 5) if (ids.includes(P.drawn[k])) add(P.drawn[k + 1], P.drawn[k + 2], P.drawn[k + 3], P.drawn[k + 4]);
  for (const r of P.regions) if (ids.includes(r.id)) add(r.x, r.y, r.w, r.h);
  // two that overlap, or whose box together is not much more than the two (a row of buttons), drawn as one
  const join = (p, q) => { const x0 = Math.min(p[0], q[0]), y0 = Math.min(p[1], q[1]); return [x0, y0, Math.max(p[0] + p[2], q[0] + q[2]) - x0, Math.max(p[1] + p[3], q[1] + q[3]) - y0]; };
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const u = join(R[i], R[j]);
    if (u[2] * u[3] <= 1.5 * (R[i][2] * R[i][3] + R[j][2] * R[j][3])) { R[i] = u; R.splice(j, 1); i = -1; break; }
  }
  if (!R.length) return true;   // (nothing drawn by it: nothing to change)
  if (R.reduce((n, r) => n + r[2] * r[3], 0) > HOV.most * P.w * P.h) return false;
  const ctx = P.ctx, keep = [P.regions, P.bars, P.drawn, P.pickers], cv = HOVCV = HOVCV || document.createElement('canvas');
  try {
    R.forEach((r, k) => {
      const [rx, ry, rw, rh] = r;
      if (cv.width !== rw || cv.height !== rh) { cv.width = rw; cv.height = rh; }
      const c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, rw, rh); c.globalAlpha = 1; c.textBaseline = 'top'; c.textAlign = 'left';
      c.save(); c.beginPath(); c.rect(0, 0, rw, rh); c.clip(); c.setTransform(1, 0, 0, 1, -rx, -ry);
      P.regions = []; P.bars = []; P.drawn = null; P.pickers = []; P.win = [ry, ry + rh];
      panelPaint(c, P);
      P.win = null;
      c.restore();
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(rx, ry, rw, rh); ctx.drawImage(cv, rx, ry); ctx.restore();
      panelPatch(P, cv, rx, ry, k < R.length - 1);   // (its mipmaps made once, after the last)
    });
  } finally { [P.regions, P.bars, P.drawn, P.pickers] = keep; P.win = null; }
  P.hovPatched = (P.hovPatched || 0) + 1; P.hovRects = R;
  return true;
}

// ------------------------------------------------------------ main panel --
function sigMain() {
  if (XR.stories) return 'stories' + audioLabel();
  if (APP.mode === 'story') {
    const it = ST.items.find(x => x.ch === curCh);
    let s = 's' + audioLabel() + xrSig() + (HOST.room && HOST.room.inRoom() ? 'r' + HOST.room.gripHint : '') + (curCh ? curCh.key : '');
    if (it) {
      for (const g of it.grow) s += Math.round(Math.max(0, g.s) * 6);
      if (curCh.key === 'title') s += $('#titleArc').getAttribute('stroke-dashoffset').slice(0, 3) + $('#titleDot').getAttribute('opacity').slice(0, 3);
      s += '\u0001';   // what follows is the text fades alone: panelFade draws only the bands that moved
      for (const e of it.els) s += Math.round(Math.max(0, e.o) * 3);
    }
    return s;
  }
  return ['x', audioLabel(), xrSig(), PSIG.on ? PSIG.s : paneSig(), animSig(true), X.scroll[X.tab] || 0, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : ''].join('|');   // (not the item pointed at in the scene: nothing on the panel shows it; v136, it redrew the whole card as a ray moved between items)
}
// (v254) the main card's header, explore mode only (else null: the whole card): what drawMain draws above its line at
// y 104 (the buttons, the scene's name, the card's colour), so a change below it is painted and sent alone (panelTick)
const HEAD_IDS = ['sound', 'recenter', 'stories', 'mode'];
function sigHead(P) {
  if (XR.stories || APP.mode === 'story') return null;
  return [AUD && AUD.state !== 'none' ? audioLabel() + AUD.on() : '-', HOST.anchor.on, !!(HOST.room && HOST.room.placing()), xrRoomOnly(), xrAllHere(), STU.scene, XR.clear, XR.fontOK, HEAD_IDS.includes(P.hover) ? P.hover : ''].join('|');
}
const XR_HERE = 'studio';
const XR_STORIES = HOST.list;
// ------------------------------------------------------- headset landing --
// The Stories screen in the headset: a title panel and one card per story,
// in two rows on an arc in front of you while the story itself is hidden.
// Its heights over your eyes (the rig): the header's middle, and the middles of the cards' two rows (0.461 m tall,
// 0.05 m apart, the upper one's top 0.03 m under the header), so it reaches from 0.56 m above your eyes to 0.61 m below
const XR_LAND = { head: 0.475, rows: [0.13, -0.38] };
function xrLandingSetup() {
  XR.land = [];
  XR.landGroup = new THREE.Group();
  GL.rig.add(XR.landGroup);
  // the header: the title, a hint and Back to the story (the sound, Sound check, Anchor, Exit, Recenter and Repeat are
  // in the shell's menu, which a stick's click opens)
  const head = makePanel(1400, 236, 1.02, drawLandHead, () => 'h' + XR.inStory + xrCards() + HOST.anchor.status() + HOST.list.length + xrLandTitle());
  head.mesh.position.set(0, XR_LAND.head, -1.22);
  XR.landGroup.add(head.mesh); XR.land.push(head); XR.panels.push(head);
  xrLandingCards();
}
// One card per story, 0.36 m wide, in two rows on one arc, as the All stories circle's icon has them: the first half of
// the stories (rounded up) in the upper row, in the list's order, the rest under them, a shorter row centred. In a row
// neighbours stand 0.381 m apart and the outer ones at most 62° to the side (eight: 0.306 rad apart at 1.25 m), never
// nearer than 1.25 m (a few stories stand closer together in angle). Built again when the shell's list of stories
// changes while the app runs (HOST.listRev: a story added in a release gets its card, and the shell's other set of cards,
// HOST.menu, v188: Experiments and back). The cards are the shell's set on show (a shell without HOST.menu: HOST.list)
const xrLandList = () => (HOST.menu ? HOST.menu.cards() : HOST.list);
// the Stories screen's title: the set on show, no count of stories (v188)
const xrLandTitle = () => (HOST.menu ? HOST.menu.title() : 'Network stories');
function xrLandingCards() {
  for (const P of XR.land.splice(1)) {
    XR.landGroup.remove(P.mesh); XR.panels.splice(XR.panels.indexOf(P), 1);
    P.tex.dispose(); P.mesh.geometry.dispose(); P.mesh.material.dispose();
  }
  const L = xrLandList(), n = L.length, per = Math.ceil(n / 2), d = Math.max(1.25, per > 1 ? 0.1905 / Math.sin(1.085 / (per - 1)) : 0), step = 2 * Math.asin(0.1905 / d);
  XR.landRev = HOST.listRev;
  L.forEach((s, k) => {
    const row = k < per ? 0 : 1, m = row ? n - per : per, a = (k - row * per - (m - 1) / 2) * step;
    const P = makePanel(640, 820, 0.36, (ctx, P) => drawLandCard(ctx, P, s), () => 'c' + (s.key === XR_HERE ? XR.inStory : '') + s.key);
    P.want = !!XR.stories;
    P.cap = true;   // (a card: shown once drawn, its first draw at most two a frame; panelTick)
    P.mesh.position.set(Math.sin(a) * d, XR_LAND.rows[row], -Math.cos(a) * d);
    P.mesh.rotation.y = -a;
    XR.landGroup.add(P.mesh); XR.land.push(P); XR.panels.push(P);
  });
  XR.panelMeshes = XR.panels.map(P => P.mesh);
}
// leave the Stories screen: back into this story (resumed, or started if it never ran)
function xrLandingClose() {
  XR.stories = false;
  // at a shared room's station the story goes on as the room has it: a restart here would restart it for everyone (in
  // a room a story runs only at its station, on the station's clock)
  if (!XR.inStory && !HOST.collab.mine() && !xrRoomOnly()) APP.enterStory(0);
  XR.inStory = true;
  if (APP.mode === 'story' && !xrRoomOnly()) APP.playing = true;
}
function drawLandHead(ctx, P) {
  setFont(ctx, vfont(58, 700)); ctx.fillStyle = VC.ink; ctx.fillText(xrLandTitle(), 48, 44);
  // anchored: where the place stands, in place of the hint
  const an = HOST.anchor.status();
  textBlock(ctx, an || 'The same ideas, very different networks. Point at a story and pull the trigger (or pinch).', 48, 128, 860, 27, 38, an ? VC.ink : VC.muted, 400, 2);
  // (the sound, Sound check, Anchor, Exit, Recenter or Place again, and Repeat are the shell's menu's, for every story)
  if (XR.inStory && !xrCards()) vButton(ctx, P, 'back', P.w - 44 - 294, 128, 294, 64, 'Back to the story', xrLandingClose, { px: 26 });
}
function drawLandCard(ctx, P, s) {
  const here = s.key === XR_HERE, id = 'card', hov = P.hover === id;
  // (v202: the colour bar clipped to the outline, its top corners rounded as the card's: square, it poked past them)
  rr(ctx, 8, 8, P.w - 16, P.h - 16, 22);
  ctx.lineWidth = 4; ctx.strokeStyle = hov ? s.col : here && XR.inStory ? 'rgba(70,217,255,0.6)' : 'rgba(140,170,210,0.3)'; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = s.col; ctx.fillRect(8, 8, P.w - 16, 10); ctx.restore();
  fitTitle(ctx, s.kick.toUpperCase(), 48, 64, P.w - 96, 28, 34, s.col, 700, 22);
  // a long title shrinks a little, else takes two lines and the description moves down (ending above the length)
  const dy = 112 + fitTitle(ctx, s.title, 46, 112, P.w - 94, 72, 78, VC.ink, 700, 58, true) + 32;
  textBlock(ctx, s.desc, 48, dy, P.w - 96, 31, 45, VC.muted, 400, Math.min(7, Math.floor((P.h - 243 - dy) / 45) + 1));
  setFont(ctx, vfont(26)); ctx.fillStyle = VC.faint; ctx.fillText(fitText(ctx, s.len, P.w - 96), 48, P.h - 196);
  const label = s.menu ? 'Open' : here && XR.inStory ? 'Resume' : 'Start';   // (a card of the shell's other set: HOST.go opens it)
  vButton(ctx, P, 'go', 48, P.h - 140, P.w - 96, 92, label, null, { primary: true, px: 34 });
  P.regions.push({ id, x: 0, y: 0, w: P.w, h: P.h, fn: () => (here && !xrCards() ? xrLandingClose() : HOST.go(s.key)) });
}
function drawStoriesPane(ctx, P, x, y, W) {
  y += textBlock(ctx, 'Choose a story', x, y, W, 46, 54, VC.ink, 700) + 6;
  y += textBlock(ctx, 'The same ideas, very different networks. Pick one; you stay in the headset view.', x, y, W, 25, 35, VC.muted) + 22;
  // fit the cards above the Back button (the list grew to four)
  const L = xrLandList(), h = Math.min(210, Math.floor((P.h - 96 - y) / L.length) - 18);
  for (const { key: k, kick, title, desc, col } of L) {
    const here = k === XR_HERE;
    vButton(ctx, P, 'story:' + k, x, y, W, h, '', () => { if (here && !xrCards()) XR.stories = false; else HOST.go(k); }, { on: here, r: 14 });
    let yw = 0;   // the kicker stops short of 'You are here' beside it
    if (here) { setFont(ctx, vfont(22)); ctx.fillStyle = VC.cyan; ctx.textAlign = 'right'; ctx.fillText('You are here', x + W - 26, y + 26); ctx.textAlign = 'left'; yw = textW(ctx, 'You are here') + 20; }
    fitTitle(ctx, kick.toUpperCase(), x + 26, y + 22, W - 52 - yw, 21, 26, col, 700, 17);
    fitTitle(ctx, title, x + 26, y + 54, W - 52, 38, 44, VC.ink, 700, 30);
    textBlock(ctx, desc, x + 26, y + 100, W - 52, 24, 33, VC.muted, 400, 2);
    y += h + 18;
  }
  if (!xrCards()) vButton(ctx, P, 'story:close', x, y + 4, 220, 60, 'Back', () => { XR.stories = false; }, { px: 25 });
}
function drawMain(ctx, P) {
  const story = APP.mode === 'story';
  let x = P.w - 36;
  const hb = (id, label, fn, w, o) => { x -= w; vButton(ctx, P, id, x, 26, w, 54, label, fn, o); x -= 12; };
  // (Exit is on the shell's Shared panel, at hand on the left controller)
  if (AUD && AUD.state !== 'none') hb('sound', audioLabel(), () => audioToggle(), 180, { on: AUD.on(), px: 23 });
  if (!HOST.anchor.on) hb('recenter', 'Recenter', xrRecenterAsk, 140); // anchored: nothing moves
  // in a shared room no Stories button: each station keeps its story, and another story is another station (walk into
  // its circle)
  if (!(HOST.room && HOST.room.placing()) && !xrRoomOnly()) hb('stories', 'Stories', () => { XR.stories = true; XR.kbd.open = false; APP.playing = false; }, 130);
  else if (xrAllHere() && !XR.stories) hb('stories', 'Stories', () => HOST.room.allBack(), 130);   // (an All stories circle: back to its cards, for everyone there)
  if (!XR.stories) hb('mode', story ? 'To the scene' : 'Intro', () => (story ? APP.enterExplore() : APP.enterStory(0)), story ? 186 : 110, { primary: story });
  // the scene's name, smaller when the buttons leave it less room
  fitTitle(ctx, story || !STU.scene ? 'Your own scenes' : STU.scene, 40, 36, x - 40, 30, 36, VC.ink, 700, 24);
  ctx.fillStyle = VC.line; ctx.fillRect(36, 104, P.w - 72, 2);
  if (XR.stories) drawStoriesPane(ctx, P, 44, 136, P.w - 88);
  else if (story) {
    drawStoryPane(ctx, P, 44, 136, P.w - 88);
    ctx.fillStyle = VC.line; ctx.fillRect(36, P.h - 96, P.w - 72, 2);
    textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons. Grip: ' + (XR.free ? 'move and turn' : 'move') + ' this panel.', 44, P.h - 74, P.w - 88, 22, 30, VC.faint);
  } else drawExplorePane(ctx, P, 40, 120, P.w - 80);
}

// story: draw the current chapter straight from its HTML, with the same timing
const STY = {
  H1: { px: 84, lh: 90, w: 700, mb: 22 }, H2: { px: 62, lh: 70, w: 700, mb: 24 },
  p: { px: 35, lh: 50, mb: 20, c: 'ink' }, lede: { px: 39, lh: 52, mb: 24, c: 'muted' }, note: { px: 29, lh: 41, mb: 16, c: 'muted' },
  caption: { px: 25, lh: 34, mb: 12, c: 'muted' }, credits: { px: 24, lh: 34, mb: 12, c: 'muted' }, step: { px: 25, lh: 34, mb: 8, c: 'faint' },
};
function storyOpacity(el) {
  if (!XR.elInfo) { XR.elInfo = new Map(); ST.items.forEach(it => it.els.forEach(e => XR.elInfo.set(e.el, e))); }
  const e = XR.elInfo.get(el), q = e ? Math.round(Math.max(0, e.o) * 3) / 3 : 1;
  if (FADEB && e) FADEB.d.push({ el, q });   // (drawStoryPane: the fades this element's band follows, panelFade)
  return q;
}
let FADEB = null;
function drawStoryPane(ctx, P, x, y, W) {
  const it = ST.items.find(i => i.ch === curCh) || ST.items[0];
  P.fb = [];   // (each element's band of rows and the fades it follows: panelFade)
  for (const el of it.sec.children) { const b = FADEB = { y0: y, y1: y, d: [] }; y = drawStoryEl(ctx, P, el, x, y, W, 1); b.y1 = y; P.fb.push(b); }
  FADEB = null;
  ctx.globalAlpha = 1;
}
function drawStoryEl(ctx, P, el, x, y, W, pa) {
  const a = pa * storyOpacity(el), tag = el.tagName.toUpperCase(), cl = el.classList;
  ctx.globalAlpha = a;
  let h = 0;
  if (tag === 'SVG') {
    // the title's route arc, drawn as it grows
    const k = 1.5, arc = el.querySelector('#titleArc'), dot = el.querySelector('#titleDot');
    const prog = arc ? clamp(1 - parseFloat(arc.getAttribute('stroke-dashoffset') || '1'), 0, 1) : 1;
    const dA = dot ? parseFloat(dot.getAttribute('opacity') || '0') : 1;
    const p0 = [x + 8 * k, y + 36 * k], c1 = [x + 180 * k, y - 16 * k], p1 = [x + 352 * k, y + 36 * k];
    const bz = (s, j) => (1 - s) * (1 - s) * p0[j] + 2 * (1 - s) * s * c1[j] + s * s * p1[j];
    ctx.strokeStyle = VC.amber; ctx.lineWidth = 3.3; ctx.lineCap = 'round';
    if (prog > 0.002) {
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
      for (let n = 1; n <= 48; n++) { const s = prog * n / 48; ctx.lineTo(bz(s, 0), bz(s, 1)); }
      ctx.stroke();
    }
    ctx.fillStyle = VC.amber;
    ctx.beginPath(); ctx.arc(p0[0], p0[1], 4.5 * k, 0, 7); ctx.fill();
    ctx.globalAlpha = a * Math.round(dA * 4) / 4;
    ctx.beginPath(); ctx.arc(p1[0], p1[1], 4.5 * k, 0, 7); ctx.fill();
    h = 44 * k + 8;
  } else if (tag === 'H1' || tag === 'H2') {
    const s = STY[tag];
    h = textBlock(ctx, el.textContent, x, y, W, s.px, s.lh, VC.ink, s.w) + s.mb;
  } else if (tag === 'P') {
    const btn = el.querySelector('button');
    if (btn) {
      if (a > 0.3) vButton(ctx, P, 'goExplore', x, y, 380, 68, btn.textContent, () => APP.enterExplore(), { primary: true, px: 27 });
      h = 68 + 22;
    } else {
      const s = cl.contains('lede') ? STY.lede : cl.contains('note') ? STY.note : cl.contains('caption') ? STY.caption
        : cl.contains('credits') ? STY.credits : cl.contains('step') ? STY.step : STY.p;
      const col = ['amber', 'magenta', 'green', 'red', 'cyan'].find(c => cl.contains(c));
      h = textBlock(ctx, el.textContent, x, y, W, s.px, s.lh, col ? VC[col] : VC[s.c], s.w) + s.mb;
    }
  } else if (cl.contains('big')) {
    const col = ['magenta', 'cyan', 'green', 'amber', 'red'].find(c => cl.contains(c));
    const small = el.querySelector('small'), all = el.textContent;
    const main = (small ? all.slice(0, all.length - small.textContent.length) : all).trim();
    setFont(ctx, vfont(96, 700)); ctx.fillStyle = col ? VC[col] : VC.ink;
    ctx.fillText(main, x, y + 2);
    if (small) { const w = textW(ctx, main); setFont(ctx, vfont(32)); ctx.fillStyle = VC.muted; ctx.fillText(small.textContent, x + w + 16, y + 52); }
    h = 112;
  } else if (cl.contains('bars')) {
    const bars = [...el.children], n = bars.length, gap = 8, bw = (W - gap * (n - 1)) / n, top = y + 28, bh = 150;
    bars.forEach((b, k) => {
      const v = b.querySelector('.v'), f = b.querySelector('.fill'), kk = b.querySelector('.k');
      const hp = parseFloat(f.style.height) || 0, m = /scaleY\(([\d.]+)\)/.exec(f.style.transform || '');
      const s = m ? Math.round(parseFloat(m[1]) * 6) / 6 : 1, full = bh * hp / 100, bx = x + k * (bw + gap);
      ctx.fillStyle = cssColor(f.style.background || f.style.backgroundColor);
      if (s > 0) ctx.fillRect(bx, top + bh - full * s, bw, full * s);
      setFont(ctx, vfont(21)); ctx.textAlign = 'center';
      ctx.fillStyle = VC.ink;
      if (v && v.textContent) ctx.fillText(v.textContent, bx + bw / 2, top + bh - full - 24);
      ctx.fillStyle = b.classList.contains('hl') ? VC.ink : VC.muted;
      if (kk) ctx.fillText(kk.textContent, bx + bw / 2, top + bh + 8);
      ctx.textAlign = 'left';
    });
    h = 28 + bh + 44;
  } else if (tag === 'UL' && cl.contains('legend')) {
    let yy = y;
    for (const li of el.children) {
      ctx.globalAlpha = a * storyOpacity(li);
      const sw = li.querySelector('.sw');
      swatch(ctx, x, yy + 10, 24, sw ? cssColor(sw.style.background) : VC.ink);
      setFont(ctx, vfont(30)); ctx.fillStyle = VC.ink;
      ctx.fillText(li.textContent.trim(), x + 40, yy + 5);
      yy += 46;
    }
    h = yy - y + 12;
  } else if (cl.contains('facts')) {
    // a row of big numbers, each fading in on its own
    const cells = [...el.children], cw = W / cells.length;
    cells.forEach((c, k) => {
      ctx.globalAlpha = a * storyOpacity(c);
      const b = c.querySelector('b'), sm = c.querySelector('small');
      setFont(ctx, vfont(50, 700)); ctx.fillStyle = VC.amber; ctx.fillText(fitText(ctx, b ? b.textContent : '', cw - 16), x + k * cw, y);
      if (sm) textBlock(ctx, sm.textContent, x + k * cw, y + 68, cw - 16, 25, 32, VC.muted, 400, 2);
    });
    h = 68 + 64 + 18;
  } else if (tag === 'UL' && cl.contains('steps')) {
    // points with a bold name over a line of text, each fading in on its own
    let yy = y;
    for (const li of el.children) {
      ctx.globalAlpha = a * storyOpacity(li);
      const b = li.querySelector('b'), bold = b ? b.textContent : '', rest = li.textContent.slice(bold.length).trim();
      const hh = 36 + textBlock(ctx, rest, x + 22, yy + 40, W - 22, 28, 38, VC.ink, 400, 3);
      ctx.fillStyle = VC.amber; ctx.fillRect(x, yy + 4, 5, hh);
      setFont(ctx, vfont(30, 700)); ctx.fillStyle = VC.amber; ctx.fillText(bold, x + 22, yy);
      yy += hh + 16;
    }
    h = yy - y + 8;
  } else if (tag === 'UL' && cl.contains('concepts')) {
    let cx = x, cy = y;
    setFont(ctx, vfont(27));
    for (const li of el.children) {
      const t = li.textContent, w = textW(ctx, t) + 28;
      if (cx + w > x + W) { cx = x; cy += 54; }
      rr(ctx, cx, cy, w, 46, 6); ctx.fillStyle = VC.chip; ctx.fill();
      ctx.fillStyle = VC.ink; ctx.fillText(t, cx + 14, cy + 9);
      cx += w + 9;
    }
    h = cy - y + 46 + 26;
  } else if (tag === 'DIV') {
    // a grid of overlapping paragraphs (one fades out as the next fades in)
    let mh = 0;
    for (const c of el.children) mh = Math.max(mh, drawStoryEl(ctx, P, c, x, y, W, a) - y);
    h = mh;
  } else if (el.textContent.trim()) {
    h = textBlock(ctx, el.textContent, x, y, W, 26, 38, VC.ink) + 14;
  }
  ctx.globalAlpha = 1;
  return y + h;
}


// explore: the Scene, Add, Item and Items panes, drawn from the same blocks as the page's (paneBlocks), without the
// page's own (Download, Upload, the arrows, Convert to GLB, the Upload tab); a pane taller than the panel scrolls with Up and More,
// or a stick pushed up or down while pointing at it (stickScroll)
function drawExplorePane(ctx, P, x, y, W) {
  let bx = x;
  if (X.tab === 'upload') X.tab = 'scene';   // (Upload is the page's: a headset has no files to drop)
  if (X.tab === 'paint' && !PAINT.on) X.tab = 'scene';
  const tabs = TABS.filter(t => t[0] !== 'upload' && (t[0] !== 'paint' || PAINT.on)), tw = Math.min(220, Math.floor((W - 12 * (tabs.length - 1)) / tabs.length));   // (five tabs while paint mode is on: narrower)
  for (const [k, n] of tabs) { vButton(ctx, P, 'tab:' + k, bx, y, tw, 56, n, () => pickTab(k), { on: X.tab === k, px: tw < 200 ? 21 : 24 }); bx += tw + 12; }
  y += 76;
  const blocks = paneBlocks(X.tab).filter(b => !b.page);
  let bottom = P.h - 26, total = 0;
  const S = P.part === 2 && P.split && P.split.n === blocks.length ? P.split : null;   // (v256: the second part, its heights kept)
  const hs = S ? S.hs : blocks.map(b => drawBlock(ctx, P, b, x, 0, W, 0, 1e9, true));
  for (const h of hs) total += h;
  if (CPKX.reveal) {   // (a picker just opened: scrolled into view, its button above it)
    CPKX.reveal = false;
    let acc = 0;
    for (const b of blocks) { if (b.picker) { X.scroll[X.tab] = Math.max(0, acc - 90); break; } acc += drawBlock(ctx, P, b, x, 0, W, 0, 1e9, true); }
  }
  const more = total > bottom - y;
  if (more) bottom -= 72;
  P.paneEnd = more ? P.h : Math.min(P.h, Math.ceil(y + total + 16));   // (v254: where its content ends, its strokes' padding with it: panelTick)
  const max = Math.max(0, total - (bottom - y)), off = X.scroll[X.tab] = clamp(X.scroll[X.tab] || 0, 0, max);
  X.scrollMax[X.tab] = max; X.scrollView = bottom - y;   // (how far the sticks may scroll it: stickScroll)
  ctx.save(); ctx.beginPath(); ctx.rect(x - 10, y - 4, W + 20, bottom - y + 8); ctx.clip();
  let yy = y - off;
  // (v254) a hover's patch (panelHover, P.win: the rows it shows) draws only the blocks within reach of its rows, the rest
  // stepped over by their heights (each block draws within its own rows; 24 px spare for strokes and glyphs). (v256) A
  // pane whose content shows SPLIT.h px or more is painted in two parts (panePart2): the rows down to S.mid now, the rest
  // next frame
  let win = P.win;
  if (!win && P.part === 1 && Math.min(total, bottom - y) >= SPLIT.h) {
    // (split where one block ends and the next begins, the nearest such row to the middle of what shows: a shape crossing
    // the second part's clip is rasterised a hair otherwise near its edge, so none may)
    const mid0 = (P.paneY + P.paneEnd) / 2;
    let mid = 0, acc = y - off;
    for (let k = 0; k < hs.length - 1; k++) { acc += hs[k]; if (acc > y + SPLIT.edge && acc < Math.min(bottom, P.paneEnd) - SPLIT.edge && Math.round(acc) === acc && Math.abs(acc - mid0) < Math.abs(mid - mid0)) mid = acc; }
    if (mid) { P.split = { hs, n: blocks.length, mid }; win = [-Infinity, mid]; }
  } else if (!win && S) win = [S.mid, Infinity];
  blocks.forEach((b, k) => { yy += !win || (yy + hs[k] + 24 > win[0] && yy - 24 < win[1]) ? drawBlock(ctx, P, b, x, yy, W, y - 4, bottom + 4, false) : hs[k]; });
  ctx.restore();
  if (more) {
    const step = Math.round((bottom - y) * 0.8), go = d => { X.scroll[X.tab] = clamp(off + d, 0, max); };
    ctx.fillStyle = VC.line; ctx.fillRect(x, bottom + 8, W, 2);
    vButton(ctx, P, 'scroll:up', x + W - 380, bottom + 18, 180, 50, '▲ Up', off > 0 ? () => go(-step) : null, { px: 22, color: off > 0 ? VC.ink : VC.faint });
    vButton(ctx, P, 'scroll:down', x + W - 188, bottom + 18, 188, 50, '▼ More', off < max ? () => go(step) : null, { px: 22, color: off < max ? VC.ink : VC.faint });
    setFont(ctx, vfont(20)); ctx.fillStyle = VC.faint; ctx.fillText(`${Math.round(100 * (off + bottom - y) / total)} % of this pane`, x, bottom + 32);
  }
}
const BC = { muted: 'muted', faint: 'faint', amber: 'amber', red: 'red', green: 'green' };
// one block of a pane at y (dry: only its height); its buttons pressable only where they show (between top and bottom)
function drawBlock(ctx, P, b, x, y, W, top, bottom, dry) {
  const inView = (yy, h) => !dry && yy >= top && yy + h <= bottom;
  const text = (t, px, lh, col, wt, max) => {
    setFont(ctx, vfont(px, wt));
    const L = wrapLines(ctx, t, W);
    const n = max ? Math.min(max, L.length) : L.length;
    if (!dry) { ctx.fillStyle = col; L.slice(0, n).forEach((l, k) => { if (y + k * lh + lh > top && y + k * lh < bottom) ctx.fillText(k === n - 1 && n < L.length ? l + '…' : l, x, y + k * lh); }); }
    return n * lh;
  };
  if (b.h !== undefined) {
    let h = 0;
    if (b.sub) { setFont(ctx, vfont(20, 700)); if (!dry) { ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, b.sub.toUpperCase(), W), x, y); } h += 30; }
    setFont(ctx, vfont(44, 700));
    if (!dry) { ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, b.h, W), x, y + h); }
    return h + 62;
  }
  if (b.p !== undefined) return text(b.p, b.c === 'faint' ? 21 : 24, b.c === 'faint' ? 29 : 33, VC[BC[b.c]] || VC.ink, 400) + 12;
  if (b.code !== undefined) {
    setFont(ctx, '400 21px ui-monospace, Menlo, monospace');
    if (!dry) { rr(ctx, x, y, W, 44, 6); ctx.fillStyle = VC.chip; ctx.fill(); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, b.code, W - 24), x + 12, y + 11); }
    return 56;
  }
  if (b.kv) {
    let h = 0;
    for (const [k, v] of b.kv) {
      setFont(ctx, vfont(20));
      if (!dry && y + h > top && y + h < bottom) { ctx.fillStyle = VC.faint; ctx.fillText(k, x, y + h + 3); }
      setFont(ctx, vfont(22));
      const L = wrapLines(ctx, String(v), W - 190).slice(0, 4);
      if (!dry) { ctx.fillStyle = VC.ink; L.forEach((l, i) => { const yy = y + h + i * 30; if (yy > top && yy + 30 < bottom) ctx.fillText(l, x + 190, yy); }); }
      h += Math.max(1, L.length) * 30 + 6;
    }
    return h + 8;
  }
  // a timeline's bar (e6m_anim.js): pointed at and pressed or dragged with the trigger, it holds the timeline there, paused,
  // for everyone at the circle (animScrub); while it shows in full, its strip is drawn again on its own as it moves
  if (b.bar) {
    const bh = drawBar(ctx, P, b.bar, x, y, W, dry);
    if (!dry && bh && inView(y, BAR.h)) {
      const x0 = x + BAR.pad, x1 = x + W - BAR.pad, ch = b.bar.ch, S = animBar(ch);
      P.regions.push({ id: b.bar.id, x: x0 - 24, y, w: x1 - x0 + 48, h: BAR.h, drag: px => (ch === 'seq' ? seqScrub((px - x0) / (x1 - x0)) : animScrub(ch, (px - x0) / (x1 - x0))) });
      P.bars = (P.bars || []).concat({ x, y, w: W, ch, id: b.bar.id, q: barQ(S), at: 0 });
    }
    return bh;
  }
  if (b.picker) return drawPicker(ctx, P, b.picker, x, y, W, dry, inView(y, CPKX.h));   // (the colour picker's block: e7h_colour.js)
  let h = 0;
  if (b.label) { setFont(ctx, vfont(20, 700)); if (!dry && y > top && y + 28 < bottom) { ctx.fillStyle = VC.muted; ctx.fillText(b.label, x, y); } h += 32; }
  if (b.row) {
    let cx = x, cy = y + h;
    const bh = 54;
    for (const t of b.row.filter(q => !q.page)) {
      setFont(ctx, vfont(22, t.on || t.primary ? 700 : 400));
      const w = Math.min(W, Math.max(110, Math.ceil(textW(ctx, t.label)) + 40 + (t.sw ? 34 : 0)));
      if (cx + w > x + W && cx > x) { cx = x; cy += bh + 10; }
      if (!dry) {
        const live = inView(cy, bh) && !t.dis, color = t.dis ? VC.faint : t.col === 'red' ? VC.red : t.warn ? VC.amber : undefined;
        vButton(ctx, P, t.id, cx, cy, w, bh, t.sw ? '' : t.label, live ? () => act(t.act, t.v) : null, { on: t.on, primary: t.primary && !t.dis, px: 22, color });
        // (a colour's button: its swatch, then its name)
        if (t.sw) {
          swatch(ctx, cx + 14, cy + 15, 24, t.sw); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(232,238,248,0.55)'; ctx.stroke();
          setFont(ctx, vfont(22, t.on ? 700 : 400)); ctx.fillStyle = color || VC.ink; ctx.textBaseline = 'middle';
          ctx.fillText(fitText(ctx, t.label, w - 62), cx + 48, cy + bh / 2 + 1); ctx.textBaseline = 'top';
        }
      }
      cx += w + 10;
    }
    return h + (cy - (y + h)) + bh + 14;
  }
  // a group's heading in the Items pane (a press selects the group): its colour, its name, how many it holds
  if (b.gh) {
    const t = b.gh, hh = 60, gy = y + h;
    if (!dry && gy + hh > top && gy < bottom) {
      vButton(ctx, P, t.id, x, gy, W, hh, '', inView(gy, hh) && !t.dis ? () => act(t.act, t.v) : null, { on: t.on, r: 10 });
      if (t.sel) { rr(ctx, x + 1, gy + 1, W - 2, hh - 2, 10); ctx.lineWidth = 4; ctx.strokeStyle = VC.cyan; ctx.stroke(); }
      if (t.col) { ctx.fillStyle = t.col; ctx.fillRect(x + 8, gy + 12, 6, hh - 24); }
      setFont(ctx, vfont(19)); const sw = Math.min(W * 0.4, textW(ctx, t.sub || ''));
      ctx.fillStyle = VC.muted; ctx.textAlign = 'right'; ctx.fillText(fitText(ctx, t.sub || '', W * 0.4), x + W - 18, gy + 20); ctx.textAlign = 'left';
      setFont(ctx, vfont(25, 700)); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, t.label + (t.lock ? '  🔒' : ''), W - sw - 70), x + 26, gy + 17);
    }
    return h + hh + 12;
  }
  // the Add pane's models and the Items pane's items: three cards a row, each its picture (fetched only once it is drawn:
  // e7e_pics.js), a tile drawn for what has no file, or a plain tile with the model's kind, its name and its lines; the
  // pane's Up and More page through them
  if (b.grid && b.grid.some(t => t.item)) return h + drawItemCards(ctx, P, b.grid, x, y + h, W, top, bottom, dry, inView);
  if (b.grid) {
    const cols = 3, gap = 14, cw = Math.floor((W - gap * (cols - 1)) / cols), ph = cw - 16, ch = ph + 98;
    b.grid.forEach((t, i) => {
      const cx = x + (i % cols) * (cw + gap), cy = y + h + Math.floor(i / cols) * (ch + gap);
      if (dry || cy + ch <= top || cy >= bottom) return;
      const live = inView(cy, ch) && !t.dis;
      if (t.dis) ctx.globalAlpha = 0.45;
      vButton(ctx, P, t.id, cx, cy, cw, ch, '', live ? () => act(t.act, t.v) : null, { on: t.on, r: 10 });
      const px = cx + 8, py = cy + 8, pic = cardPic(t);
      ctx.save(); rr(ctx, px, py, ph, ph, 7); ctx.fillStyle = '#0b1322'; ctx.fill(); ctx.clip();
      if (pic && pic.img) ctx.drawImage(pic.img, px, py, ph, ph);
      else { setFont(ctx, vfont(34, 700)); ctx.fillStyle = VC.faint; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.kind || '', px + ph / 2, py + ph / 2); }
      ctx.restore(); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      setFont(ctx, vfont(22, 700)); ctx.fillStyle = t.dis ? VC.faint : VC.ink; ctx.fillText(fitText(ctx, t.label + (t.warn ? '  ⚠' : ''), cw - 20), cx + 10, py + ph + 10);
      setFont(ctx, vfont(18)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, t.sub || '', cw - 20), cx + 10, py + ph + 40);
      if (t.sub2) { ctx.fillStyle = VC.faint; ctx.fillText(fitText(ctx, t.sub2, cw - 20), cx + 10, py + ph + 64); }
      ctx.globalAlpha = 1;
    });
    return h + Math.ceil(b.grid.length / cols) * (ch + gap) + 4;
  }
  if (b.list) {
    const rh = 58;
    for (const t of b.list) {
      const ry = y + h;
      if (!dry && ry + rh > top && ry < bottom) {
        const live = inView(ry, rh) && !t.dis, w = W;
        vButton(ctx, P, t.id, x, ry, w, rh - 6, '', live ? () => act(t.act, t.v) : null, { on: t.on, r: 8 });
        if (t.col) { ctx.fillStyle = t.col; ctx.fillRect(x + 4, ry + 8, 5, rh - 22); }
        setFont(ctx, vfont(23, t.on ? 700 : 400)); ctx.fillStyle = t.dis ? VC.faint : VC.ink;
        const sub = t.sub || '';
        ctx.fillText(fitText(ctx, t.label + (t.warn ? '  ⚠' : ''), w * 0.6 - 24), x + 20, ry + 14);
        setFont(ctx, vfont(19)); ctx.fillStyle = VC.muted; ctx.textAlign = 'right'; ctx.fillText(fitText(ctx, sub, w * 0.4 - 16), x + W - 14, ry + 17); ctx.textAlign = 'left';
      }
      h += rh;
    }
    return h + 10;
  }
  return 0;
}
// the Items pane's cards (paneBlocks' itemCard): three a row as the Add pane's, a row as tall as its tallest card. The face
// (its picture or tile, marks, name and lines) selects it, or picking picks it; under it its cut-outs' tags and, with a cube
// selected, Shows and Hides, each pressable only where it shows whole (so nothing out of the pane's view takes a press).
// The selected card has a clear border in the accent colour; one on a cube's list a green (shows) or red (hides) one, and
// a cut-out's tag likewise. A tag is the card's whole width, its own Shows and Hides on a row under it (beside it, at three
// a row, the tag's name had room for a few letters)
const CARD = { gap: 14, tag: 46, tagTicks: 44, ticks: 56 };
function drawItemCards(ctx, P, L, x, y0, W, top, bottom, dry, inView) {
  const cols = 3, cw = Math.floor((W - CARD.gap * (cols - 1)) / cols), ph = cw - 16, base = ph + 98;
  const extra = t => (t.tags || []).reduce((n, g) => n + CARD.tag + (g.ticks ? CARD.tagTicks : 0), 0) + (t.ticks ? CARD.ticks : 0);
  let cy = y0;
  for (let i = 0; i < L.length; i += cols) {
    const R = L.slice(i, i + cols), ch = base + Math.max(...R.map(extra));
    if (!dry && cy + ch > top && cy < bottom) R.forEach((t, k) => drawItemCard(ctx, P, t, x + k * (cw + CARD.gap), cy, cw, ph, base, ch, inView));
    cy += ch + CARD.gap;
  }
  return cy - y0 + 4;
}
function drawItemCard(ctx, P, t, cx, cy, cw, ph, base, ch, inView) {
  // (the face pressable where it shows whole: its region pushed here, the card's background drawn with no press of its own)
  vButton(ctx, P, t.id, cx, cy, cw, ch, '', null, { on: t.on, r: 10 });
  if (inView(cy, base) && !t.dis) P.regions.push({ id: t.id, x: cx, y: cy, w: cw, h: base, fn: () => act(t.act, t.v) });
  const edge = t.sel ? [VC.cyan, 5] : t.pk === 'show' ? [VC.green, 3] : t.pk === 'hide' ? [VC.red, 3] : null;
  if (edge) { rr(ctx, cx + 1.5, cy + 1.5, cw - 3, ch - 3, 10); ctx.lineWidth = edge[1]; ctx.strokeStyle = edge[0]; ctx.stroke(); }
  const px = cx + 8, py = cy + 8, pic = t.pic ? pvAny(t.pic) : null;
  ctx.save(); rr(ctx, px, py, ph, ph, 7); ctx.fillStyle = '#0b1322'; ctx.fill(); ctx.clip();
  if (pic && pic.img) ctx.drawImage(pic.img, px, py, ph, ph);
  else if (t.tile) ctx.drawImage(tileFor(t.tile), px, py, ph, ph);
  else { setFont(ctx, vfont(34, 700)); ctx.fillStyle = VC.faint; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.kind || '', px + ph / 2, py + ph / 2); }
  ctx.restore(); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  // its marks, at the picture's top right: locked in place, and moving (a motion, a recorded path or a behaviour)
  let mx = px + ph - 8;
  const mark = (s, col) => { setFont(ctx, vfont(19, 700)); const w = Math.ceil(textW(ctx, s)) + 18; mx -= w; rr(ctx, mx, py + 8, w, 34, 8); ctx.fillStyle = 'rgba(4,10,20,0.8)'; ctx.fill(); ctx.fillStyle = col; ctx.fillText(s, mx + 9, py + 16); mx -= 6; };
  if (t.moves) mark('moves', VC.cyan);
  if (t.lock) mark('🔒', VC.ink);
  setFont(ctx, vfont(22, 700)); ctx.fillStyle = t.dis ? VC.faint : VC.ink; ctx.fillText(fitText(ctx, t.label, cw - 20), cx + 10, py + ph + 10);
  setFont(ctx, vfont(18)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, t.sub || '', cw - 20), cx + 10, py + ph + 40);
  if (t.sub2) { ctx.fillStyle = VC.faint; ctx.fillText(fitText(ctx, t.sub2, cw - 20), cx + 10, py + ph + 64); }
  // Shows and Hides (a cube selected): two toggles side by side, the card's under its tags, a tag's under the tag
  const toggles = (L, v, tx, ty, tw, th, px2) => {
    const w = Math.floor((tw - 6) / 2);
    L.forEach(([l, on], k) => vButton(ctx, P, `tick:${l}:${v}`, tx + k * (w + 6), ty, w, th, l === 'show' ? 'Shows' : 'Hides', inView(ty, th) ? () => act('tick', `${l}:${v}`) : null, { on, px: px2, r: 8 }));
  };
  let ty = cy + base - 4;
  for (const g of t.tags || []) {
    const tw = cw - 16, th = CARD.tag - 8;
    vButton(ctx, P, g.id, cx + 8, ty, tw, th, g.label, inView(ty, th) ? () => act(g.act, g.v) : null, { on: g.on, px: 18, left: true, r: 8 });
    const ge = g.sel ? VC.cyan : g.pk === 'show' ? VC.green : g.pk === 'hide' ? VC.red : '';
    if (ge) { rr(ctx, cx + 8, ty, tw, th, 8); ctx.lineWidth = 3; ctx.strokeStyle = ge; ctx.stroke(); }
    ty += CARD.tag;
    if (g.ticks) { toggles(g.ticks, g.v, cx + 8, ty - 4, tw, CARD.tagTicks - 8, 16); ty += CARD.tagTicks; }
  }
  if (t.ticks) toggles(t.ticks, t.v, cx + 8, ty, cw - 16, CARD.ticks - 10, 19);
}
// ---- a timeline's bar on a headset's card (v128; the owner, 9 November 2026: "i could not see a timeline", in a headset,
// of a 1.3 s clip; and "please add timeline and play pause also for recorded items"): a track the card's width, the part
// played filled (cyan; amber while held paused), the playhead with its time over it (ringed while held), ticks at whole
// seconds while it is short (and tenths up to 3 s), its ends' times under it
const BAR = { h: 100, pad: 24 };
const barQ = S => (S ? Math.round(S.t * 10) + (S.held ? 'h' : '-') + +S.p : '');
function drawBar(ctx, P, b, x, y, W, dry) {
  const S = animBar(b.ch);
  if (!S) return 0;
  if (dry) return BAR.h + 14;
  const x0 = x + BAR.pad, x1 = x + W - BAR.pad, ty = y + 50, d = S.d, xp = x0 + (x1 - x0) * (d > 0 ? clamp(S.t / d, 0, 1) : 0);
  const col = S.held && !S.p ? VC.amber : VC.cyan, at = s => x0 + (x1 - x0) * s / d;
  rr(ctx, x0, ty - 5, x1 - x0, 10, 5); ctx.fillStyle = 'rgba(160,178,202,0.28)'; ctx.fill();
  if (xp - x0 >= 10) { rr(ctx, x0, ty - 5, xp - x0, 10, 5); ctx.fillStyle = col; ctx.fill(); }
  ctx.fillStyle = 'rgba(160,178,202,0.6)';
  if (d <= 3) for (let k = 1; k < d * 10 - 1e-6; k++) if (k % 10) ctx.fillRect(at(k / 10) - 0.5, ty - 8, 1, 16);
  const st = d <= 30 ? 1 : d <= 300 ? 10 : 60;
  for (let s = st; s < d - 1e-6; s += st) ctx.fillRect(at(s) - 1, ty - 15, 2, 30);
  ctx.beginPath(); ctx.arc(xp, ty, P.hover === b.id ? 18 : 15, 0, 7); ctx.fillStyle = col; ctx.fill();
  if (S.held) { ctx.lineWidth = 3; ctx.strokeStyle = VC.ink; ctx.stroke(); }
  if (S.held && !S.p) { ctx.fillStyle = '#04131c'; ctx.fillRect(xp - 5, ty - 6, 3, 12); ctx.fillRect(xp + 2, ty - 6, 3, 12); }
  setFont(ctx, vfont(22, 700)); ctx.fillStyle = col;
  const tt = S.t.toFixed(1) + ' s', tw = textW(ctx, tt);
  ctx.fillText(tt, clamp(xp - tw / 2, x, x + W - tw), y + 2);
  setFont(ctx, vfont(19)); ctx.fillStyle = VC.muted; ctx.fillText('0 s', x0 - 6, ty + 24);
  ctx.textAlign = 'right'; ctx.fillText(d.toFixed(1) + ' s', x1 + 6, ty + 24); ctx.textAlign = 'left';
  return BAR.h + 14;
}
// every frame the card is not drawn again: each bar shown in full drawn again on its strip when its tenth of a second (or
// its hold) has changed, at most ten times a second (on a small canvas of its own, BARCV, put on the card's in its place
// and sent to the texture as it is: the card's canvas is never read back); its timeline gone, the whole card again
let BARCV = null;
function barsTick(P, now) {
  if (now - (P.tb || 0) < 95) return;
  const ctx = P.ctx;
  for (const b of P.bars) {
    const S = animBar(b.ch), q = barQ(S);
    if (q === b.q) continue;
    P.tb = now; b.q = q;
    if (!S) { P.last = ''; return; }
    const rx = Math.max(0, Math.floor(b.x - 6)), ry = Math.max(0, Math.floor(b.y - 2)), rw = Math.min(P.w - rx, Math.ceil(b.w + 12)), rh = Math.min(P.h - ry, BAR.h + 4);
    const cv = BARCV = BARCV || document.createElement('canvas');
    if (cv.width !== rw || cv.height !== rh) { cv.width = rw; cv.height = rh; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, rw, rh); c.globalAlpha = 1; c.textBaseline = 'top'; c.textAlign = 'left';
    c.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; c.fillRect(0, 0, rw, rh);
    c.setTransform(1, 0, 0, 1, -rx, -ry);
    drawBar(c, P, b, b.x, b.y, b.w, false);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(rx, ry, rw, rh); ctx.drawImage(cv, rx, ry); ctx.restore();
    panelPatch(P, cv, rx, ry);
  }
}
// a part of a panel (a canvas of its size, drawn at x, y on the panel's) sent to its texture on its own (texSubImage2D,
// then its mipmaps), not the whole card (a bar's strip ten times a second: some 400 KB, not the card's 4.9 MB). A texture
// not on the GPU yet, or with the whole card still to go there, takes it as it goes; one without WebGL2 (a mipmapped
// texture of any size) is sent whole
function panelPatch(P, cv, x, y, noMip) {
  const R = GL.renderer, T = P.tex;
  try {
    const gl = R.getContext(), pr = R.properties.get(T), wt = pr && pr.__webglTexture;
    if (!wt || pr.__version !== T.version) return;   // (its upload to come carries the card as it is now)
    if (!R.capabilities.isWebGL2) { T.needsUpdate = true; return; }
    R.state.bindTexture(gl.TEXTURE_2D, wt);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, T.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, T.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, T.flipY ? P.h - y - cv.height : y, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    if (!noMip && T.generateMipmaps && T.minFilter !== THREE.NearestFilter && T.minFilter !== THREE.LinearFilter) gl.generateMipmap(gl.TEXTURE_2D);
    P.patched = (P.patched || 0) + 1;
    P.patchPx = (P.patchPx || 0) + cv.width * cv.height;
    pC('panel: patches'); pC('panel: patch px', cv.width * cv.height);
  } catch (e) { T.needsUpdate = true; }
}
function sigFoot() {
  return APP.mode === 'story' ? 's' + Math.floor(APP.t) + APP.playing + (curCh ? curCh.key : '') + slideSig() : 'x' + footHint() + XR.clear;
}
// explore: what the hands do here (in a shared room the room's word on the grip; anchored, nothing moves)
const footHint = () => (!editOn() ? (STU.scene ? 'Walk about: trigger cubes show and hide things as you go.' + (XR.clear ? ' Left stick: ' + (stickMode() === 'move' ? 'move' : 'walk') + '. Right stick: turn.' : '') : 'Pick a scene on the panel.')
  : HOST.room && HOST.room.inRoom() && HOST.anchor.locked('globe') ? HOST.room.gripHint
  : 'Trigger: select (pointing at nothing: none, or the model you stand in; a group\'s member: the group, again: the member). Grip: carry' + (XR.free ? ' and turn' : '') + '; both grips size an object, a cut-out or a group; a corner of a cube or a cut-out stretches it.' + (!XR.clear ? ' A stick on the panel scrolls it.' : stickMode() === 'move' ? ' Sticks: moving you, also carrying (click one twice: the studio\'s).' : ' Sticks: walk, turn (on the panel: scroll; carrying: steer).'));
function drawFoot(ctx, P) {
  if (APP.mode === 'story') {
    const playing = APP.playing, bx = 28, by = 40;
    vButton(ctx, P, 'play', bx, by, 96, 96, '', () => APP.togglePlay(), { r: 48 });
    ctx.fillStyle = VC.ink;
    if (playing) { ctx.fillRect(bx + 34, by + 30, 10, 36); ctx.fillRect(bx + 52, by + 30, 10, 36); }
    else { ctx.beginPath(); ctx.moveTo(bx + 38, by + 26); ctx.lineTo(bx + 38, by + 70); ctx.lineTo(bx + 72, by + 48); ctx.closePath(); ctx.fill(); }
    const t = APP.t, ci = Math.max(0, CH.findIndex(c => t >= c.na && t < c.nb));
    const tri = (cx, cy, dir) => { ctx.beginPath(); ctx.moveTo(cx - 9 * dir, cy - 13); ctx.lineTo(cx - 9 * dir, cy + 13); ctx.lineTo(cx + 9 * dir, cy); ctx.closePath(); ctx.fill(); };
    vButton(ctx, P, 'prev', 140, 52, 78, 72, '', () => APP.seek(t > CH[ci].na + 2 || ci === 0 ? CH[ci].na : CH[ci - 1].na));
    ctx.fillStyle = VC.ink; tri(171, 88, -1); ctx.fillRect(184, 75, 5, 26);
    vButton(ctx, P, 'next', 228, 52, 78, 72, '', () => APP.seek(ci < CH.length - 1 ? CH[ci + 1].na : T_END - 0.01));
    ctx.fillStyle = VC.ink; tri(262, 88, 1); ctx.fillRect(271, 75, 5, 26);
    const x0 = 344, x1 = P.w - 40, ty = 100;
    const m = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.textAlign = 'right'; ctx.fillText(m(t) + ' / ' + m(T_END), x1, 44); ctx.textAlign = 'left';
    // this story's Slideshow switch, left of the clock (placed for the longest clock, so it never shifts)
    const sx = x1 - textW(ctx, m(T_END) + ' / ' + m(T_END)) - 220;
    if (HOST.slides) vButton(ctx, P, 'slides', sx, 26, 198, 42, 'Slideshow: ' + (slidesOn() ? 'on' : 'off'), slideToggle, { on: slidesOn(), px: 20 });
    // slideshow: waiting at the end of a chapter, Next in the place of the chapter's name (the panel above has it)
    if (SLIDE.at >= 0) vButton(ctx, P, 'slideNext', x0, 16, 180, 48, 'Next', slideNext, { primary: true, px: 28 });
    else { setFont(ctx, vfont(27, 700)); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, CH[ci].name, (HOST.slides ? sx : x1 - 160) - 16 - x0), x0, 40); }
    rr(ctx, x0, ty, x1 - x0, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.28)'; ctx.fill();
    rr(ctx, x0, ty, (x1 - x0) * t / T_END, 6, 3); ctx.fillStyle = VC.cyan; ctx.fill();
    ctx.fillStyle = 'rgba(160,178,202,0.6)';
    for (const c of CH.slice(1)) ctx.fillRect(x0 + (x1 - x0) * c.na / T_END - 1, ty - 8, 2, 22);
    ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * t / T_END, ty + 3, P.hover === 'track' ? 16 : 13, 0, 7); ctx.fillStyle = VC.cyan; ctx.fill();
    P.regions.push({ id: 'track', x: x0 - 10, y: 66, w: x1 - x0 + 20, h: 80, drag: px => APP.seek(clamp((px - x0) / (x1 - x0), 0, 1) * T_END) });
    return;
  }
  textBlock(ctx, footHint(), 28, 40, P.w - 56, 23, 32, VC.muted, 400, 3);
}


// ------------------------------------------------------------- narration --
