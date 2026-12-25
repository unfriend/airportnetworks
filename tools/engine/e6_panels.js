// Shared parts of the built stories' engine file e6_panels.js: see tools/engine/parts.mjs. Edit a part here, then
// rebuild every story that uses it (node tools/engine/all.mjs); node tools/engine/parts.mjs lists who uses what.
//#part head

//#part VC
// ------------------------------------------------------------ VR panels --
// The HTML side panel can't be shown inside a headset, so it is redrawn on a
// canvas texture. Each draw records clickable regions for the controller ray.
const VC = { bg: 'rgba(8,15,28,0.95)', ink: '#e7eef8', muted: '#95a6bd', faint: '#6c7d94', line: 'rgba(149,166,189,0.22)',
  chip: 'rgba(149,166,189,0.13)', chipHi: 'rgba(149,166,189,0.30)', on: 'rgba(70,217,255,0.20)', cyan: '#46d9ff',
  magenta: '#ff5ad9', violet: '#b3a4ff', teal: '#38e6c7', amber: '#ffb43b', red: '#ff5a4b', green: '#3ee08f' };
//#part vfont
// (v289, slice T1: the studio's text code, v254 to v257, shared by every story, the shell's Stories screen and the studio)
// The same string for the same size and weight: setFont compares it with what it set last, and the memos key on it. Only
// whole-number sizes in weight 400 or 700 are kept (all the panels ask for); any other is built each time, the same text.
const VFONT = new Map();
const vfont = (px, w) => {
  if (Number.isInteger(px) && (w === undefined || w === 400 || w === 700)) { const k = px * 1000 + (w || 400); let f = VFONT.get(k); if (f === undefined) VFONT.set(k, f = `${w || 400} ${px}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif`); return f; }
  return `${w || 400} ${px}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
};
// A text's width remembered by the font and the words (TXW.m), and a text's lines by the font, the width and the words
// (TXW.w): a panel's paint measured the same words again and again (the studio's Item card: about 1,600 measureText calls
// a paint, half its 9 ms on the Quest), and a story's panel makes 50 to 350 a paint. The same width measureText gives, so
// the same pixels. Forgotten when a font loads (document.fonts' loadingdone; xrEnterScene's font check and the home's,
// before XR.fontOK) and past 20,000 widths or 3,000 texts' lines. Keyed on the font the code set (setFont), not on
// ctx.font: reading ctx.font makes Chromium write the font out again at every read (about 10 microseconds for vfont's
// string on the Quest). A panel's context is tagged when it is made (makePanel): its own font setter keeps the string set
// (__vf, with the canvas's size then) and skips setting the same string again, as setFont does; ctx.restore(), ctx.reset()
// and a canvas's width or height set forget it (so does a context lost and restored); setAttribute('width') would not,
// and tools/packages/check.mjs refuses it. TXW.on: the bench's switch engine.text, read at each panelTick and labelPaint
// (0: every font set and every width measured, wrapLines and fitText as before v289, for an A/B on the headset). TXW.stats
// counts while TXW.count is set: font sets asked and skipped, widths asked and remembered, wraps asked and remembered.
// (Belt and braces, each alone enough as tools/engine/fontsame.mjs found: the canvas size kept with the font, besides the
// width and height setters; the loadingdone clear, besides xrEnterScene's and the home's. The shell takes a story's
// loadingdone listener back with its other listeners when the story goes: HOST_REC in index.html.)
const TXW = { m: new Map(), n: 0, w: new Map(), wn: 0, on: 1, count: 0, stats: { fontAsk: 0, fontSkip: 0, widthAsk: 0, widthHit: 0, wrapAsk: 0, wrapHit: 0 },
  clear: () => { TXW.m.clear(); TXW.n = 0; TXW.w.clear(); TXW.wn = 0; } };
if (typeof document !== 'undefined' && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', TXW.clear);
const FONTD = typeof CanvasRenderingContext2D === 'undefined' ? null : Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
// a 2D context of a page's canvas made known (true), or left as it is (false: an OffscreenCanvas, whose setter is its own)
function fontTag(ctx) {
  const c = ctx && ctx.canvas;
  if (!FONTD || typeof HTMLCanvasElement === 'undefined' || !(c instanceof HTMLCanvasElement) || !(ctx instanceof CanvasRenderingContext2D)) return false;
  ctx.__vt = 1;
  Object.defineProperty(ctx, 'font', { configurable: true, get() { return Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font').get.call(this); },
    set(v) {
      const cv = this.canvas;
      if (TXW.count) TXW.stats.fontAsk++;
      if (TXW.on && this.__vf === v && this.__vw === cv.width && this.__vh === cv.height) { if (TXW.count) TXW.stats.fontSkip++; return; }
      FONTD.set.call(this, v);
      if (typeof v === 'string' && fontOK(v)) { this.__vf = v; this.__vw = cv.width; this.__vh = cv.height; } else this.__vf = undefined;
    } });
  ctx.restore = function () { CanvasRenderingContext2D.prototype.restore.call(this); this.__vf = undefined; };
  if (typeof ctx.reset === 'function') ctx.reset = function () { CanvasRenderingContext2D.prototype.reset.call(this); this.__vf = undefined; };
  for (const k of ['width', 'height']) {
    const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k);
    Object.defineProperty(c, k, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, v); ctx.__vf = undefined; } });
  }
  c.oncontextrestored = () => { ctx.__vf = undefined; };   // (a handler, not a listener: the shell takes back a story's listeners)
  return true;
}
// a font string the browser refuses leaves the context's font as it was: such a string is never kept (tried once each on
// a canvas of its own: the context's font after it differs from a known one before it only if it was taken)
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
  if (TXW.count) TXW.stats.fontAsk++;
  if (!ctx.__vt && !fontTag(ctx)) { ctx.font = f; return; }
  const c = ctx.canvas;
  if (TXW.on && ctx.__vf === f && ctx.__vw === c.width && ctx.__vh === c.height) { if (TXW.count) TXW.stats.fontSkip++; return; }
  FONTD.set.call(ctx, f);
  if (typeof f === 'string' && fontOK(f)) { ctx.__vf = f; ctx.__vw = c.width; ctx.__vh = c.height; } else ctx.__vf = undefined;
}
// the font the memos key on: the one kept, else ctx.font read (and kept on a tagged context)
function fontOf(ctx) {
  const c = ctx.canvas;
  let f = ctx.__vf;
  if (f !== undefined && ctx.__vw === c.width && ctx.__vh === c.height) return f;
  f = ctx.font;
  if (ctx.__vt) { ctx.__vf = f; ctx.__vw = c.width; ctx.__vh = c.height; }
  return f;
}
// a text's width in the context's font (fk: that font, where the caller has just set it directly)
function textW(ctx, s, fk) {
  if (TXW.count) TXW.stats.widthAsk++;
  if (!TXW.on) return ctx.measureText(s).width;
  const f = fk !== undefined ? fk : fontOf(ctx);
  let m = TXW.m.get(f);
  if (m === undefined) TXW.m.set(f, m = new Map());
  let w = m.get(s);
  if (w !== undefined) { if (TXW.count) TXW.stats.widthHit++; return w; }
  w = ctx.measureText(s).width;
  if (TXW.n >= 20000) { TXW.m.clear(); TXW.n = 0; TXW.m.set(f, m = new Map()); }
  m.set(s, w); TXW.n++;
  return w;
}
// A line's width worked out as its words' widths and a space's added up; only where that sum is within WRAP.m px of the
// limit is the whole line measured (the sum is not exact where a font kerns across a space), so the breaks are the same as
// measuring every line. Only for a text all of whose characters are in WRAP.safe (Latin, Greek, Cyrillic, punctuation,
// symbols: no joiners, combining marks or other scripts, whose words shape apart differently, and no soft hyphen, which
// before an ellipsis kerns narrower than none, so a longer cut can fit where a shorter did not); any other text, and a cut
// (fitText), are measured as before v289
const WRAP = { m: 3, safe: /^[\s -~ -¬®-ɏͰ-ϿЀ-ӿḀ-ỿ‐-‧‰-⁞⁰-₟₠-₿℀-⏿①-⓿─-➿]*$/ };
//#part cssColor
const cssColor = s => { const m = /var\(--(\w+)\)/.exec(s || ''); return m ? VC[m[1]] || VC.ink : s || VC.ink; };
//#part rr
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
//#part wrapLines
// a text's lines at most maxW wide (v289: remembered by font, width and text, kept frozen: callers slice them)
function wrapLines(ctx, text, maxW) {
  if (TXW.count) TXW.stats.wrapAsk++;
  const s = String(text);
  if (!TXW.on) {   // (the bench's switch off: as before v289)
    const words = s.split(/\s+/).filter(Boolean), lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  const f = fontOf(ctx);
  let A = TXW.w.get(f);
  if (A === undefined) TXW.w.set(f, A = new Map());
  let B = A.get(maxW);
  if (B === undefined) A.set(maxW, B = new Map());
  let lines = B.get(s);
  if (lines !== undefined) { if (TXW.count) TXW.stats.wrapHit++; return lines; }
  const words = s.split(/\s+/).filter(Boolean);
  lines = [];
  let cur = '';
  if (WRAP.safe.test(s)) {
    const sp = words.length > 1 ? textW(ctx, ' ', f) : 0;
    let cw = 0;
    for (const w of words) {
      const ww = textW(ctx, w, f);
      if (!cur) { cur = w; cw = ww; continue; }
      const t = cur + ' ' + w;
      let tw = cw + sp + ww;
      if (tw > maxW - WRAP.m && tw <= maxW + WRAP.m) tw = ctx.measureText(t).width;
      if (tw > maxW) { lines.push(cur); cur = w; cw = ww; } else { cur = t; cw = tw; }
    }
  } else for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (cur && textW(ctx, t, f) > maxW) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  if (TXW.wn >= 3000) { TXW.w.clear(); TXW.wn = 0; TXW.w.set(f, A = new Map()); A.set(maxW, B = new Map()); }
  B.set(s, Object.freeze(lines)); TXW.wn++;
  return lines;
}
//#part textBlock
// draws wrapped text (textBaseline top), returns its height
function textBlock(ctx, text, x, y, maxW, px, lh, color, weight, maxLines) {
  setFont(ctx, vfont(px, weight));
  ctx.fillStyle = color || VC.ink;
  let L = wrapLines(ctx, text, maxW);
  if (maxLines && L.length > maxLines) { L = L.slice(0, maxLines); L[maxLines - 1] += '…'; }
  L.forEach((l, k) => ctx.fillText(l, x, y + k * lh));
  return L.length * lh;
}
//#part fitText
// cut short to fit with an ellipsis: the longest start of it (one character at least) that fits so, found by halving (v289,
// the studio's since v254; a character at a time before, a measure each), the same cut as the old loop from the end
// (should a longer start fit after a shorter one did not, that loop is run instead). The old loop as it was for a text
// that is no string, a width that is no finite number (NaN: the whole text and the ellipsis) and a text WRAP.safe does
// not take; a text that fits comes back as it was given
function fitText(ctx, text, maxW) {
  if (!TXW.on) {   // (the bench's switch off: as before v289)
    if (ctx.measureText(text).width <= maxW) return text;
    let t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }
  if (textW(ctx, text) <= maxW) return text;
  if (typeof text !== 'string' || !Number.isFinite(maxW) || !WRAP.safe.test(text)) {
    let t = text;
    while (t.length > 1 && textW(ctx, t + '…') > maxW) t = t.slice(0, -1);
    return t + '…';
  }
  const fits = n => textW(ctx, text.slice(0, n) + '…') <= maxW;
  let lo = 1, hi = text.length;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (fits(m)) lo = m; else hi = m - 1; }
  if (lo < text.length && fits(lo + 1)) { lo = text.length; while (lo > 1 && !fits(lo)) lo--; }
  return text.slice(0, lo) + '…';
}
//#part fitTitle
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
//#part vButton
function vButton(ctx, P, id, x, y, w, h, label, fn, o = {}) {
  const hov = P.hover === id;
  if (P.drawn) P.drawn.push(id, x, y, w, h);   // (the studio's: where it is drawn, lit when pointed at, its panelHover)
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
//#part swatch
function swatch(ctx, x, y, s, color) { rr(ctx, x, y, s, s, 4); ctx.fillStyle = color; ctx.fill(); }
//#part makePanel
function makePanel(w, h, mw, draw, sig) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = Math.min(8, GL.renderer.capabilities.getMaxAnisotropy());
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(mw, mw * h / w),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  mesh.renderOrder = 50;
  mesh.visible = false;
  // (its 2D context, and with it the canvas's memory, only at the first draw: a page that never enters a headset makes none, v226;
  // v289: made known to the text memo there, fontTag, so the story's own ctx.font lines skip a font already set too)
  const P = { w, h, cv, cx: null, get ctx() { if (!this.cx) { this.cx = cv.getContext('2d'); fontTag(this.cx); } return this.cx; }, tex, mesh, draw, sig, regions: [], hover: null, last: '', t: 0, inScene: false };
  P.at = (x, y) => {
    for (let k = P.regions.length - 1; k >= 0; k--) {
      const r = P.regions[k];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  };
  return P;
}
//#part panelDepth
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
// (plan row PB, 16 December 2026; the owner: "add a backside to it, can be single color, just so that we can easily find
// it when its facing away", "Plain back with title") a plain back for a story panel P (xrSetup: the main panel and the
// foot bar, each its own, so 'controls only' shows the bar's alone): a panel's own kind of mesh (makePanel), a quarter of
// its pixels, in the story's card colour (story.json's col; the studio's STORY_EXTRA col) with the story's name, drawn and
// sent to the card at the headset's first frame of the story (panelBackTick: a page that never enters a headset makes
// no canvas and sends nothing, as v226 has it for the panels; drawn before any turn round, so turning round sends
// nothing) and again only when the name changes (pass's language, the studio's scene).
// A child of P's mesh (hidden with it: Panels shown, controls only, hidden, cards hidden), turned half round a millimetre
// behind, never in XR.panels (no ray ever meets it, nothing pressed from behind; never ticked). Its texture and mesh go
// with the story's scene (the story's dispose walks GL.scene)
function panelBack(P) {
  const B = makePanel(P.w >> 2, P.h >> 2, P.mesh.geometry.parameters.width, (ctx, B) => {
    const m = HOST.meta && HOST.meta(XR_HERE), col = (m && m.col) || VC.cyan, w = B.w, h = B.h;
    const c = /^#([0-9a-f]{6})$/i.exec(col), n = c ? parseInt(c[1], 16) : 0xffffff;
    ctx.clearRect(0, 0, w, h); rr(ctx, 0, 0, w, h, 7); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = (0.2126 * (n >> 16) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255 > 0.45 ? '#04131c' : '#ffffff';
    let s = Math.min(40, Math.floor(h * 0.6));
    for (; s > 14; s--) { ctx.font = `700 ${s}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif`; if (ctx.measureText(B.t).width <= w - 24) break; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(B.t, w / 2, h / 2, w - 24);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  });
  B.mesh.rotation.y = Math.PI; B.mesh.position.z = -0.001;
  P.mesh.add(B.mesh); P.back = B; B.t = undefined; B.n = 0;
  return B;
}
// the back's name drawn on its canvas (first: sent to the card now, initTexture, rather than at its first showing)
function panelBackDraw(B, first) {
  B.t = panelBackTitle(); B.draw(B.ctx, B); B.tex.needsUpdate = true;
  if (first) try { GL.renderer.initTexture(B.tex); } catch (e) { /* sent at its first showing instead */ }
}
// the name on the backs: the story's xrTitle() where it states one (pass, the studio), else story.json's title
function panelBackTitle() {
  try { return String(typeof xrTitle === 'function' ? xrTitle() : typeof XR_TITLE === 'string' ? XR_TITLE : XR_HERE); } catch (e) { return ''; }
}
// each frame (xrUpdate, after the panels' visibility and depth, g's matrix current): the backs of the panels Ps, hung on
// the group g, shown only while the head (XR.head, the viewer: a camera mode phone's or the preview camera's too) is
// behind g's plane, so the front view draws nothing more; in 3D or on top as their panel (panelDepth). Drawn at the first
// frame (panelBack); the name looked at again as a back comes into view and every 32nd frame it is shown, not every
// frame, and drawn again only when it changed
function panelBackTick(g, Ps) {
  const e = g.matrixWorld.elements, h = XR.head;
  const behind = (h.x - e[12]) * e[8] + (h.y - e[13]) * e[9] + (h.z - e[14]) * e[10] < 0;
  for (let i = 0; i < Ps.length; i++) {
    const P = Ps[i], B = P.back;
    if (!B) continue;
    if (B.t === undefined) panelBackDraw(B, true);
    const was = B.mesh.visible;
    B.mesh.visible = behind && P.mesh.visible;
    if (!B.mesh.visible) continue;
    panelDepth(B, P.inScene);
    if ((was && (++B.n & 31)) || panelBackTitle() === B.t) continue;
    panelBackDraw(B, false);
  }
}
//#part panelTick
// redraw only when what the panel shows has changed (texture uploads are not free). Not while xrUpdate keeps it hidden (P.want false; v137;
// the menu's Story tab shows the story's two panels, so those go on while it does: HOST.collab.mirroring, and a shell
// without it keeps them going); a card of the Stories screen not drawn yet waits its turn, two first draws a frame at
// most (XR.landN, counted from xrUpdate), so opening the screen is not sixteen cards and 35 MB in one frame; and a text
// fade alone sends only the rows that moved (panelFade, panelSend); (v273) on a panel with P.hb (a Stories card: the bands
// its light, the outline, is drawn in), a change of what is pointed at alone is painted whole (a clipped stroke comes out a
// shade different) but sends only those bands, the rest being as it was: a card lit as the screen opened was a whole card
// sent in that frame, a missed frame on the Quest 3 with two of them.
// (T3, v291: one panelTick for the stories, the Stories screen and the studio, which had its own until then) The look is
// built every tick where a taker states PANEL_SIG_FIRST (the studio: a light comes in the frame it is pointed at while the
// card is idle, the 60 ms counted from the last paint) or a panel has bars or pickers ticking on their own (the studio's
// timelines and colour picker, barsTick and pickersTick, each on its own timer while the look is unchanged); else the
// throttle comes first (v236: an unchanged panel does not build its signature every frame). Then the ways to paint, in
// order: the band light (P.hb, the Stories screen's cards); the hover patch (the studio's since v136: only the buttons
// pointed at before and now sent, panelHover), where the switch 'engine.hover' is on (a bench switch, read each tick, SPEC
// 23.2; its default HOVER_PATCH, which the studio states 1 and the stories and the home leave off), the paint knew where
// its buttons are (P.drawn) and the panel does not opt out (panelHoverOK): where a taker states HOVER_OWN (the studio) each
// rectangle is painted on a canvas of its own, as since v136; elsewhere the card is painted whole, as ever, and only the
// rectangles are sent, so it is exactly a whole paint (a rectangle painted apart, or clipped on the card, came out a shade
// different, up to 4 levels in a few edge pixels, in the panel proof's sweep: T3); a text fade alone (only
// its rows sent: panelFade; painted clipped to them, or whole where FADE_WHOLE is stated); the pane under an unchanged
// header (P.head, stated by the studio's main card: v254, only the pane painted and sent, a frame later, P.dfr); the
// foot's clock band (P.tick); a whole paint. pC and PRF are the studio's profile, read where it has them (its clock
// pT not called by name: the ovary story's pT is a number's text)
// (the bench's switch engine.strips, read each tick, SPEC 23.2; the Cloud Forest test scene, plan row CF, 21 December 2026)
// A whole paint a chapter change asks for (the story's main card or foot, XR.main and XR.foot, whose signatures hold the
// chapter's key: the chapter on show in story mode differs from the one at the panel's last paint) no longer lands in the
// frame that first sees the change, where the chapter's sets change and build: it is put off one tick (P.stw), then the
// card is painted whole as ever and sent to its texture in strips of rows, one a tick, through panelSend's texSubImage2D
// (P.stq; the main card's 1,200 rows in 4 strips of 300; a value of 2 to 8 from a bench job, that many), its mipmaps
// made once, after the last strip: until then the card's smaller copies, which a panel seen from a little way off mostly
// samples, still hold the card before, so for those three ticks the old card shows with the new one coming through
// strip by strip, and the whole new card stands sharp from the fourth. The foot (176 rows, under 400) is put off one tick
// and then sent whole as ever, one send. Only a chapter change within story mode, a panel painted before and a texture on
// the card as last sent (WebGL2; panelSent): a first paint, entering or leaving explore mode, a press, a pointer, the
// sound's label, a panel shown again after being kept hidden (P.stc forgotten) and a forced paint go whole and at once,
// as ever. While strips are pending: the next one goes after each tick's look (panelTick, around panelLook), whether the
// panel is shown or not; a newer whole paint drops them and starts its own (put off a tick again when it is a chapter's,
// else sent whole; put off, the card is asked for whole at the next look, P.last emptied, so the half-sent card never
// stands as the last painted); a change of what is pointed at alone waits for the last strip before any of its work (its
// rectangles, or the whole paint it asks for where the hover patches are off), and a fade, the clock or a pane wait for
// it too (as the 60 ms throttle mostly makes them wait anyway); the switch set to 0 sends the card whole at once. The
// last strip stamps its frame (P.stf, the XRFrame xrBegin keeps in XR.xf), so Sharp text's whole write of the panel's
// layer (index.html, 07-sharp-text.js) waits from the put-off frame (P.stw) through the strips (P.stq) and that frame,
// and comes the frame after at the earliest, the foot's layer held with the main card's. The Stories screen's cards and the
// studio (one chapter) never meet it. Counted on the panel (P.stripsPut, P.stripSends, P.stripsCut) and in a taker's
// profile (pC: 'panel: whole paints put off a frame', 'panel: strip sends', 'panel: strip px', 'panel: strip cards',
// 'panel: strips cut short'). 0: today's way, byte for byte
function panelTick(P, now, force) {
  const q = P.stq;
  try { panelLook(P, now, force); } finally { if (q && P.stq === q) panelStrip(P); }
}
function panelLook(P, now, force) {
  TXW.on = HOST.bench && HOST.bench.ab ? HOST.bench.ab('engine.text', 1) : 1;   // (the bench's switch for the text memo, v289: read each tick, SPEC 23.2)
  const st = HOST.bench && HOST.bench.ab ? HOST.bench.ab('engine.strips', 0) : 0, sw = P.stw;   // (default 0 since networks-v400: the q3x A/B of 21 December 2026 lost by the missed-frame rule; the paint, not the upload, is the suspect)   // (the strips' switch, read each tick; sw: put off at the last tick)
  if (sw) P.stw = 0;
  if (P.upw && P.upw !== XR.xf) panelUp(P);   // (engine.split: a card painted whole in an earlier frame sent first, before this look's bands and outside the render)
  if (P.stq && !st) { P.stq = null; P.tex.needsUpdate = true; P.full = (P.full || 0) + 1; if (typeof pC === 'function') pC('panel: whole uploads'); }   // (switched off with strips to go: the card whole now)
  if (!force && P.want === false && !((P === XR.main || P === XR.foot) && (!HOST.collab.mirroring || HOST.collab.mirroring()))) { P.stc = null; return; }
  const first = (typeof PANEL_SIG_FIRST !== 'undefined' && !!PANEL_SIG_FIRST) || !!(P.bars && P.bars.length) || !!(P.pickers && P.pickers.length);
  if (!first && !force && now - P.t < 60) return;   // (the throttle before the signature: P.sig() builds a string each call)
  const sg = P.sig(), k = sg.indexOf('\u0001'), base = (k < 0 ? sg : sg.slice(0, k)) + '|' + XR.fontOK, s = base + (k < 0 ? '' : sg.slice(k)) + '|' + P.hover;
  if (s === P.last) {
    if (!first) { P.t = now; return; }   // (v236: the throttle counts from this look too, or an unchanged panel built its signature every frame)
    if (P.bars && P.bars.length && typeof barsTick === 'function') barsTick(P, now);
    if (P.pickers && P.pickers.length && typeof pickersTick === 'function') pickersTick(P, now);
    return;
  }
  if (first && !force && now - P.t < 60) return;
  if (P.cap && !P.nd && !force && XR.landN >= 2) return;
  const hp = typeof HOVER_PATCH !== 'undefined' ? HOVER_PATCH : 0, hov = HOST.bench && HOST.bench.ab ? HOST.bench.ab('engine.hover', hp) : hp;
  const pc = typeof pC === 'function' ? pC : null, lone = !!(P.nd && P.last && sg === P.sg && XR.fontOK === P.fo && P.hover !== P.hv);   // (what is pointed at alone changed)
  if (P.stq && !force && lone) return;   // (engine.strips: what is pointed at alone waits for the last strip, before any of its work)
  let H = null;   // (the hover patch's rectangles, where the card is painted whole and only they are sent)
  if (lone && !P.hb && hov && P.drawn && (typeof panelHoverOK === 'function' ? panelHoverOK(P) : true)) {
    if (typeof HOVER_OWN !== 'undefined' && HOVER_OWN) {   // (the studio's: each rectangle painted on a canvas of its own)
      const l0 = P.last, h0 = P.hv;
      let ok = false;
      P.last = s; P.hv = P.hover;   // (before the patch's paint, so a paint that empties P.last to ask for a whole card is heard)
      try { ok = panelHover(P, h0, P.hover); } finally { if (!ok) { P.last = l0; P.hv = h0; } }
      if (ok) { P.t = now; return; }
    } else {
      H = panelHover(P, P.hv, P.hover, true) || null;
      if (H && !H.length) { P.t = now; P.last = s; P.hv = P.hover; return; }   // (nothing drawn by it: nothing to change)
    }
  }
  const lit = lone && !!P.hb;
  const R = lit ? P.hb : H ? H : P.last && base === P.base && P.hover === P.hv ? (P.fb ? panelFade(P) : P.tick ? [P.tick] : null) : null;   // (P.tick: the foot's clock, v236)
  const clip = R && !H && P.fb && !(typeof FADE_WHOLE !== 'undefined' && FADE_WHOLE);
  // (v254) the header as it stands (P.head: the studio's main card, explore mode only): unchanged since it was painted, only
  // the pane under it is painted again (clipped) and only its rows down to where its content ends, now or before, are sent
  // (panelSend: texSubImage2D, then the mipmaps), not the whole card: a selection's frame was a whole paint and a whole-card
  // upload with its mipmaps on the Quest (17 to 37 ms frames). Such a paint waits one frame (P.dfr): the press's own frame
  // and the paint's are then two frames, the card a frame (8 ms) later, which nobody sees beside the 60 ms a card may lag
  const hd = !R && P.head ? P.head(P) : null, pane = hd !== null && hd === P.hd && !!P.last && P.nd > 0 && P.paneEnd > 0;   // (P.last emptied: the whole card asked for)
  if (P.stq && !force && (R || pane)) return;   // (engine.strips: a fade, the clock or a pane wait for the last strip)
  if (pane && !P.dfr && !force) { P.dfr = 1; if (pc) pc('panel: pane paints put off a frame'); return; }
  if (P.head) P.dfr = 0;
  // (engine.strips) the chapter on show, where this panel's signature holds it; ns: the strips this whole paint is sent in
  // (0: whole, now, as ever; 1: put off a tick, then whole)
  const ck = (P === XR.main || P === XR.foot) && typeof curCh !== 'undefined' && curCh && typeof APP !== 'undefined' && APP.mode === 'story' ? curCh.key : null;
  let ns = 0;
  if (!R && !pane) {
    if (P.stq) { P.stq = null; P.last = null; P.stripsCut = (P.stripsCut || 0) + 1; if (pc) pc('panel: strips cut short'); }   // (a newer whole card: the strips to go dropped; and, if it is put off below, the card asked for whole at the next look, whatever its signature then)
    if (st && !force && ck !== null && P.stc != null && ck !== P.stc && panelSent(P)) ns = P.h < 400 ? 1 : st >= 2 ? Math.min(8, Math.floor(st)) : 4;
    if (ns && !sw) { P.stw = 1; P.stripsPut = (P.stripsPut || 0) + 1; if (pc) pc('panel: whole paints put off a frame'); return; }
  }
  P.t = now;
  P.last = s; P.base = base; P.fb = null; P.sg = sg; P.fo = XR.fontOK; P.hv = P.hover; P.stc = ck;
  const ctx = P.ctx, y0 = pane ? P.paneY : 0, e0 = P.paneEnd, t0 = typeof PRF === 'object' && PRF.on ? performance.now() : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // (v236) a fade alone is painted only inside its bands too (clipped; the drawing calls all run, so P.regions and P.fb
  // come out whole): painting the whole 1.2 MP card for a fade was most of its cost in a headset. The foot's tick is
  // painted whole (small; a shape a clip cuts through is smoothed a little differently) and only its band sent
  if (clip) { ctx.save(); ctx.beginPath(); for (const r of R) ctx.rect(r[0], r[1], r[2], r[3]); ctx.clip(); }
  else if (pane) { ctx.save(); ctx.beginPath(); ctx.rect(0, y0, P.w, P.h - y0); ctx.clip(); }
  ctx.clearRect(0, y0, P.w, P.h - y0);
  ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  P.regions = [];
  if (hov || P.drawn) P.drawn = hov ? [] : null;   // (where each button is drawn: vButton, for the hover patch)
  if (first) { P.bars = []; P.pickers = []; }
  if (P.head) P.paneEnd = 0;   // (the pane says where its content ends; nothing said: none of it is sent alone)
  try { panelPaint(ctx, P); } finally { if (clip || pane) ctx.restore(); }
  if (P.head) P.hd = hd;
  P.nd = (P.nd || 0) + 1;
  if (pc) { pc(pane ? 'panel: pane paints' : 'panel: whole paints'); pc('panel: paint ms', typeof PRF === 'object' && PRF.on ? performance.now() - t0 : 0); }
  if (P.cap && P.nd === 1) XR.landN++;
  if (R) { if (R.length) panelSend(P, R, !!H); if (H) P.hovPatched = (P.hovPatched || 0) + 1; return; }
  if (pane) {
    if (pc) pc('pane: paints');
    const y1 = Math.min(P.h, Math.ceil(Math.max(e0, P.paneEnd || P.h)));
    if (y1 > y0) panelSend(P, [[0, y0, P.w, y1 - y0]], true);
    P.paned = (P.paned || 0) + 1;
    if (pc) { pc('panel: pane patches'); pc('panel: pane patch px', P.w * Math.max(0, y1 - y0)); }
    return;
  }
  if (ns > 1) {   // (engine.strips: the card a strip of rows a tick, the first now; panelStrip)
    const h = Math.ceil(P.h / ns), S = [];
    for (let y = 0; y < P.h; y += h) S.push([0, y, P.w, Math.min(h, P.h - y)]);
    P.stq = { R: S, i: 0 }; panelStrip(P);
    return;
  }
  // (engine.split) painted now, sent at the next frame's look (panelUp); the layer held this frame (P.stf)
  // (the switch read last, after the cheap tests: at every whole paint it could put off, so an ab step needs no reopening)
  if (!st && !force && XR.xf && (P === XR.main || P === XR.foot) && GL.renderer.xr && GL.renderer.xr.isPresenting && THREE.COMPAT && THREE.COMPAT.rev >= 150 && (HOST.bench && HOST.bench.ab ? HOST.bench.ab('engine.split', 0) : 0) && panelSent(P)) {   // (default 0 since networks-v402: the q3x A/B of 21 December 2026 across real chapter changes lost by the missed-frame rule, headset-runs part 126)
    P.upw = P.stf = XR.xf; P.splitsPut = (P.splitsPut || 0) + 1;
    if (pc) pc('panel: whole sends put off a frame');
    return;
  }
  if (P.upw) P.upw = null;   // (engine.split: a whole send now, in this frame's render, carries the newest canvas: nothing left pending)
  P.tex.needsUpdate = true;
  P.full = (P.full || 0) + 1;
  if (pc) { pc('panel: whole uploads'); pc('panel: whole upload px', P.w * P.h); }
}
// (the bench's switch engine.split, read at each whole paint it could put off, SPEC 23.2, default 0 since v402; the Cloud Forest
// test scene, plan row CF, 21 December 2026) A canvas painted and uploaded in one frame costs a frame on the Quest:
// Chrome rasters a 2D canvas later, in its GPU process, and the first thing that reads it (three.js's upload inside the
// eye render, then Sharp text's layer copy) waits for that raster in the middle of the frame. The q3x control of 21
// December 2026 (jobs 20261221-130440-r5kh, the picnic at 90 Hz, and -130652-gg55, airports at 120 Hz; the card's work
// forced in a paused story, the excess over six frames): painted alone, uploaded alone or copied to the layer alone, no
// missed frame; painted and uploaded in one frame, airports 8.1 ms against 0.9 with nothing done and a missed frame in
// 7 rounds of 8; uploaded before the render in the same frame, no better (9.2 ms); painted now and uploaded from the
// next frame, 1.4 ms (the picnic 2.6 against 2.2) and no missed frame. So a whole paint of the story's main card or
// foot (XR.main, XR.foot) in a headset session's frame (XR.xf, three.js presenting) is not sent in that frame's render:
// it is pending (P.upw, that frame's XRFrame), and the first look of a later frame sends it here, at its top, before
// the render and before any band that look sends (initTexture, as compileLate sends a late texture; panelPatch then
// finds the texture current). Both frames are stamped (P.stf), so Sharp text's whole write of the layer
// (07-sharp-text.js, held) waits through the paint's frame and the send's and comes the frame after at the earliest,
// the foot's held with the main card's: the eye buffer shows the new card a frame later, the layer two (8 to 22 ms; a
// band waits 60 ms anyway). A second whole paint while one is pending leaves the pending send to carry the newest
// canvas; one sent the old way (a forced paint) drops it. A panel not looked at in the next frame (the headset away:
// xrIdle looks at none) keeps it until its next look: nobody wears the headset then, and with Sharp text on the layer
// is what is seen (P.stf names one frame, so it holds the layer in that frame alone: a later frame without a look
// writes the layer as ever). A session's end forgets its last frame (XR.xf null, xrEnded), so a send still pending goes
// at the next look, whenever that is. Only with engine.strips at 0; as ever, whole and at once: a forced paint
// (panelTick(P, now, true)), a first paint or a texture not on the card as last sent (panelSent: WebGL1 too), three.js
// r128 (a developer's choice, kept as it was), outside a session, the Stories screen's cards and the studio (no XR.xf).
// An initTexture that throws leaves needsUpdate set: three.js sends the card inside this frame's render, as before.
// Counted on the panel (P.splitsPut; the sends in P.full) and in a taker's profile (pC: 'panel: whole sends put off a
// frame'). 0: today's way, byte for byte
function panelUp(P) {
  P.upw = null; P.stf = XR.xf || null; P.tex.needsUpdate = true;
  try { GL.renderer.initTexture(P.tex); } catch (e) { /* sent inside this frame's render instead, as before */ }
  P.full = (P.full || 0) + 1;
  if (typeof pC === 'function') { pC('panel: whole uploads'); pC('panel: whole upload px', P.w * P.h); }
}
// (engine.strips) the next strip of a card painted whole (P.stq), copied from its canvas and sent (panelSend:
// texSubImage2D), its mipmaps only after the last. A texture not on the card as last sent (a whole upload to come, a
// context lost) takes the canvas whole as it goes: the strips to go are dropped. The last stamps its frame (P.stf: the
// XRFrame, XR.xf), which Sharp text's layer write waits past, so the last strip and that write never share a frame
function panelStrip(P) {
  const Q = P.stq, r = Q.R[Q.i++], last = Q.i >= Q.R.length, ok = panelSent(P);
  if (last || !ok) P.stq = null;
  if (!ok) return;
  panelSend(P, [r], true, !last);
  if (last) P.stf = XR.xf || null;
  P.stripSends = (P.stripSends || 0) + 1;
  if (typeof pC === 'function') { pC('panel: strip sends'); pC('panel: strip px', r[2] * r[3]); if (last) pC('panel: strip cards'); }
}
// (engine.strips) the panel's texture on the card as the canvas was last sent (no whole upload to come), on WebGL2,
// where a part of a mipmapped card can be sent alone (panelPatch): else a whole paint goes whole, as ever
function panelSent(P) {
  try { const R = GL.renderer, pr = R.properties.get(P.tex); return !!(R.capabilities.isWebGL2 && pr && pr.__webglTexture && pr.__version === P.tex.version); } catch (e) { return false; }
}
// (T3: the studio's, v136; in panelTick's text, which every taker has, so a story's text that names only panelTick has it)
// the button pointed at changed, nothing else (the same signature): the rectangles of what is drawn lit by it (its
// buttons, wherever the same id is drawn, and its regions: a card's face, a timeline's bar) before and after, padded a
// little for strokes and a playhead that grows, each drawn again by the same draw as the whole card on a small canvas of
// its own, clipped to it (so it is as a full redraw would make it; the regions, bars and buttons' places kept from the
// full draw, which the same signature lays out alike), put on the card's in its place and sent to the texture as it is,
// as a timeline's bar is (the card's canvas never read back). Near ones drawn as one. False: a full redraw instead
// (nothing known of the full draw yet, or most of the card lit: a Stories screen's card). (T3) While a rectangle is drawn,
// P.ctx is its small canvas (a story's paint that draws through P.ctx, crowds' read-out, draws there) and every field of
// P is put back after (a story's own bookkeeping of the whole paint, robots' live rows and crowds' read-out, stays that
// paint's), but for P.last emptied, a story's paint asking for the whole card. With rects true it paints nothing and gives
// the rectangles (empty: nothing to change; false: most of the card), which panelTick sends after a whole paint
const HOV = { pad: 8, most: 0.35 };
let HOVCV = null;
function panelHover(P, a, b, rects) {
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
  if (!R.length) return rects ? R : true;   // (nothing drawn by it: nothing to change)
  if (R.reduce((n, r) => n + r[2] * r[3], 0) > HOV.most * P.w * P.h) return false;
  if (rects) return R;
  const ctx = P.ctx, cv = HOVCV = HOVCV || document.createElement('canvas');
  R.forEach((r, k) => {
    const [rx, ry, rw, rh] = r;
    if (cv.width !== rw || cv.height !== rh) { cv.width = rw; cv.height = rh; }
    const c = cv.getContext('2d'), keep = {};
    for (const q of Object.keys(P)) if (q !== 'ctx') keep[q] = P[q];
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, rw, rh); c.globalAlpha = 1; c.textBaseline = 'top'; c.textAlign = 'left';
    c.save(); c.beginPath(); c.rect(0, 0, rw, rh); c.clip(); c.setTransform(1, 0, 0, 1, -rx, -ry);
    P.regions = []; P.bars = []; P.drawn = null; P.pickers = []; P.win = [ry, ry + rh]; P.cx = c;
    try { panelPaint(c, P); } finally {
      const l = P.last;
      for (const q of Object.keys(P)) if (q !== 'ctx' && !(q in keep)) delete P[q];
      for (const q in keep) P[q] = keep[q];
      if (l === null) P.last = null;
      c.restore();
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(rx, ry, rw, rh); ctx.drawImage(cv, rx, ry); ctx.restore();
    panelPatch(P, cv, rx, ry, k < R.length - 1);   // (its mipmaps made once, after the last)
  });
  P.hovPatched = (P.hovPatched || 0) + 1; P.hovRects = R;
  return true;
}
//#part panelPaint
function panelPaint(ctx, P) {
  rr(ctx, 0, 0, P.w, P.h, 26);
  ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)';
  ctx.fill();
  P.draw(ctx, P);
}
//#part FADE
// text fades alone (v137; the part of a signature after \u0001, see sigMain): drawStoryPane keeps each element's band of
// rows and the fades it follows (P.fb). Only the rows of the elements whose fade moved are painted again (clipped to
// them: what a full redraw makes there, but for a few edge pixels of a shape the clip cuts through; v236) and sent to the texture (panelSend, texSubImage2D and
// the mipmaps), not the whole card (1.2 MP for every step of every line's fade). Null: paint and send it whole (most of it moved)
const FADE = { pad: 8, most: 0.85 };
//#part FADECV
let FADECV = null;
//#part panelFade
// (T3) the 26 rows clear of the card's rounded corners only where the fade is painted clipped; a taker that states
// FADE_WHOLE (the studio) paints the card whole under a fade and its bands may reach the card's edges
function panelFade(P) {
  const R = [], m = typeof FADE_WHOLE !== 'undefined' && FADE_WHOLE ? 0 : 26;
  for (const b of P.fb) {
    let moved = false;
    for (const d of b.d) if (storyOpacity(d.el) !== d.q) moved = true;
    if (!moved) continue;
    // (v236: clear of the card's rounded corners, 26 rows, whose edge a clipped paint smooths a little differently)
    const y0 = Math.max(m, Math.floor(b.y0 - FADE.pad)), y1 = Math.min(P.h - m, Math.ceil(b.y1 + FADE.pad)), last = R[R.length - 1];
    if (y1 <= y0) continue;
    if (last && y0 <= last[1] + last[3]) last[3] = Math.max(last[3], y1 - last[1]); else R.push([0, y0, P.w, y1 - y0]);
  }
  return R.reduce((n, r) => n + r[3], 0) > FADE.most * P.h ? null : R;
}
//#part panelSend
// the rows panelFade found (or the studio's pane, or a strip, pane true: not counted as a fade's), copied from the card's
// canvas to a small one and sent as they are; noMip: none of them followed by the mipmaps (engine.strips: a card's strips
// but the last)
function panelSend(P, R, pane, noMip) {
  const cv = FADECV = FADECV || document.createElement('canvas');
  R.forEach((r, k) => {
    if (cv.width !== r[2] || cv.height !== r[3]) { cv.width = r[2]; cv.height = r[3]; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, r[2], r[3]); c.drawImage(P.cv, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    panelPatch(P, cv, r[0], r[1], noMip || k < R.length - 1);   // (its mipmaps made once, after the last)
  });
  if (!pane) P.faded = (P.faded || 0) + 1;
}
//#part panelPatch
// a part of a panel (a canvas of its size, drawn at x, y on the panel's) sent to its texture on its own (texSubImage2D,
// then its mipmaps), not the whole card. A texture not on the GPU yet, or with the whole card still to go there, takes
// it as it goes; one without WebGL2 (a mipmapped texture of any size) is sent whole
function panelPatch(P, cv, x, y, noMip) {
  const R = GL.renderer, T = P.tex;
  try {
    const gl = R.getContext(), pr = R.properties.get(T), wt = pr && pr.__webglTexture;
    if (!wt || pr.__version !== T.version) return;   // (its upload to come carries the card as it is now)
    if (!R.capabilities.isWebGL2) { T.needsUpdate = true; return; }
    R.state.bindTexture(gl.TEXTURE_2D, wt);
    // (the pixel store as three.js sent the card whole. r187: through renderer.state, which keeps a record of it and sets
    // only what differs (a raw call behind it would leave the record wrong for its next upload), with no colour-space
    // conversion where the card's colours have the working space's primaries (none named, sRGB or linear sRGB: all ours),
    // as r187 sets for it whatever a resetState or an ImageBitmap's upload left. r128 keeps no record and sets the
    // conversion to none at each upload of its own, which a band sent after finds: its three raw calls, as before.
    // shared.js's sheetPatch the same)
    const S = R.state;
    if (S.pixelStorei) {
      const cm = THREE.ColorManagement, own = !T.colorSpace || cm.getPrimaries(T.colorSpace) === cm.getPrimaries(cm.workingColorSpace);
      S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, T.flipY); S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, T.premultiplyAlpha); S.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, own ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
    } else { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, T.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, T.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); }
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, T.flipY ? P.h - y - cv.height : y, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    if (!noMip && T.generateMipmaps && T.minFilter !== THREE.NearestFilter && T.minFilter !== THREE.LinearFilter) gl.generateMipmap(gl.TEXTURE_2D);
    P.patched = (P.patched || 0) + 1;
    P.patchPx = (P.patchPx || 0) + cv.width * cv.height;
    if (typeof pC === 'function') { pC('panel: patches'); pC('panel: patch px', cv.width * cv.height); }   // (the studio's profile)
  } catch (e) { T.needsUpdate = true; }
}

//#part XR_LAND
// ------------------------------------------------------- headset landing --
// The Stories screen in the headset: a title panel and one card per story,
// in two rows on an arc in front of you while the story itself is hidden.
// Its heights over your eyes (the rig): the header's middle, and the middles of the cards' two rows (0.461 m tall,
// 0.05 m apart, the upper one's top 0.03 m under the header), so it reaches from 0.56 m above your eyes to 0.61 m below
// hb: the bands of a card (640 x 820) its light is drawn in, its outline and colour bar (drawLandCard; panelTick, v273)
const XR_LAND = { head: 0.475, rows: [0.13, -0.38], hb: [[0, 0, 640, 32], [0, 788, 640, 32], [0, 32, 32, 756], [608, 32, 32, 756]] };
//#part xrLandingCards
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
    P.cap = true;   // (a card: shown once drawn, its first draw at most two a frame; panelTick)
    // (v274: no P.hb here, so a lit card is sent whole, as in v272. Only the shell's home.js gives cards XR_LAND.hb, and only
    // while a bench job's switch home.bands is on, v273's way; the landing fallback never does)
    P.mesh.position.set(Math.sin(a) * d, XR_LAND.rows[row], -Math.cos(a) * d);
    P.mesh.rotation.y = -a;
    XR.landGroup.add(P.mesh); XR.land.push(P); XR.panels.push(P);
  });
  XR.panelMeshes = XR.panels.map(P => P.mesh);
}
//#part xrLandingClose
// leave the Stories screen: back into this story (resumed, or started if it never ran)
function xrLandingClose() {
  XR.stories = false;
  // at a shared room's station the story goes on as the room has it: a restart here would restart it for everyone (in
  // a room a story runs only at its station, on the station's clock)
  if (!XR.inStory && !HOST.collab.mine() && !xrRoomOnly()) APP.enterStory(0);
  XR.inStory = true;
  if (APP.mode === 'story' && !xrRoomOnly()) APP.playing = true;
}
//#part drawLandHead
function drawLandHead(ctx, P) {
  setFont(ctx, vfont(58, 700)); ctx.fillStyle = VC.ink; ctx.fillText(xrLandTitle(), 48, 44);
  // anchored: where the place stands, in place of the hint
  const an = HOST.anchor.status();
  textBlock(ctx, an || 'The same ideas, very different networks. Point at a story and pull the trigger (or pinch).', 48, 128, 860, 27, 38, an ? VC.ink : VC.muted, 400, 2);
  // (the sound, Sound check, Anchor, Exit, Recenter or Place again, and Repeat are the shell's menu's, for every story)
  if (XR.inStory && !xrCards()) vButton(ctx, P, 'back', P.w - 44 - 294, 128, 294, 64, 'Back to the story', xrLandingClose, { px: 26 });
}
//#part drawLandCard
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
//#part drawStoriesPane
// the main panel while the Stories screen is open (its cards are the shell's, in front of you: HOST.home, v270; this pane
// shows in the shell's menu, its Story tab): what to do, and Back
function drawStoriesPane(ctx, P, x, y, W) {
  y += textBlock(ctx, 'Choose a story', x, y, W, 46, 54, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Point at a card in front of you.', x, y, W, 25, 35, VC.muted) + 22;
  if (!xrCards()) vButton(ctx, P, 'story:close', x, y + 4, 220, 60, 'Back', () => { XR.stories = false; }, { px: 25 });
}
//#part STY
// story: draw the current chapter straight from its HTML, with the same timing
const STY = {
  H1: { px: 84, lh: 90, w: 700, mb: 22 }, H2: { px: 62, lh: 70, w: 700, mb: 24 },
  p: { px: 35, lh: 50, mb: 20, c: 'ink' }, lede: { px: 39, lh: 52, mb: 24, c: 'muted' }, note: { px: 29, lh: 41, mb: 16, c: 'muted' },
  caption: { px: 25, lh: 34, mb: 12, c: 'muted' }, credits: { px: 24, lh: 34, mb: 12, c: 'muted' }, step: { px: 25, lh: 34, mb: 8, c: 'faint' },
};
//#part storyOpacity
function storyOpacity(el) {
  if (!XR.elInfo) { XR.elInfo = new Map(); ST.items.forEach(it => it.els.forEach(e => XR.elInfo.set(e.el, e))); }
  const e = XR.elInfo.get(el), q = e ? Math.round(Math.max(0, e.o) * 3) / 3 : 1;
  if (FADEB && e) FADEB.d.push({ el, q });   // (drawStoryPane: the fades this element's band follows, panelFade)
  return q;
}
//#part FADEB
let FADEB = null;
//#part sigMainS
// the story's own part of the main panel's signature (sigMain): '' (nothing beyond the chapter and its lines)
const sigMainS = () => '';
//#part sigMain
// ------------------------------------------------------------ main panel --
// what the main panel shows, so it is drawn again only when that changes: the story (and what the story's own
// sigMainS() adds: '' for most), or explore mode (the story's sigMainX())
function sigMain() {
  if (XR.stories) return 'stories' + audioLabel();
  if (APP.mode !== 'story') return sigMainX();
  const it = ST.items.find(x => x.ch === curCh);
  let s = 's' + audioLabel() + xrSig() + (HOST.room && HOST.room.inRoom() ? 'r' + HOST.room.gripHint : '') + (curCh ? curCh.key : '') + sigMainS();
  if (it) {
    for (const g of it.grow) s += Math.round(Math.max(0, g.s) * 6);
    // (the title's route arc as it grows, in the chapter that has it)
    const arc = it.sec.querySelector('#titleArc'), dot = it.sec.querySelector('#titleDot');
    if (arc && dot) s += arc.getAttribute('stroke-dashoffset').slice(0, 3) + dot.getAttribute('opacity').slice(0, 3);
    s += '\u0001';   // what follows is the text fades alone: panelFade draws only the bands that moved
    for (const e of it.els) s += Math.round(Math.max(0, e.o) * 3);
  }
  return s;
}
//#part xrHint
// under the story: what the trigger, the grip and the sticks while it carries do (in a shared room the room's own hint
// instead: drawMain); the sticks tilt only while moving freely (carry, v270). (S5) What the grip carries is the story's
// XR_CARRY where it states one ('the globe', 'the cell'), else the scene; drawn on a redraw only (drawMain)
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : (typeof XR_CARRY === 'string' ? 'Trigger (or pinch): use buttons. Grip: carry ' + XR_CARRY + '. Sticks: size and ' : 'Trigger (or pinch): use buttons. Grip: carry the scene. Sticks: size and ') + (XR.free ? 'tilt' : 'spin') + ', push and spin; trigger swaps them.');
//#part XR_HERE
// the station's story (slideshow, sound effects, shared rooms) and the panel's title: story.json's
const XR_HERE = KEY;
//#part XR_TITLE
// (the main panel's title, drawMain, where the story states no xrTitle(): story.json's title, else its key)
const XR_TITLE = (pkgMeta() || {}).title || KEY;
//#part drawMain
// the main panel: the buttons and the story's name (XR_TITLE) on top; under them the Stories screen, the story (with
// the story's xrHint() at its foot) or explore mode. (S5) A story may state xrTitle() (the name drawn, in place of
// XR_TITLE: pass's in its two languages) and drawMainFoot(ctx, P, story), drawn under the story's pane or explore mode's in
// place of the line and hint under the story (dive's surface buttons, pass's hint and language switch); drawn on a redraw
function drawMain(ctx, P) {
  const story = APP.mode === 'story';
  let x = P.w - 36;
  const hb = (id, label, fn, w, o) => { x -= w; vButton(ctx, P, id, x, 26, w, 54, label, fn, o); x -= 12; };
  // (Exit is on the shell's Shared panel, at hand on the left controller)
  if (AUD && AUD.state !== 'none') hb('sound', audioLabel(), () => audioToggle(), 180, { on: AUD.on(), px: 23 });
  if (!HOST.anchor.on) hb('recenter', 'Recenter', xrRecenterAsk, 140); // anchored: nothing moves
  // in a shared room no Stories button: each station keeps its story, and another story is another station (walk into
  // its circle); none either where the shell's home cannot show the Stories screen (xrHomeOK, v270)
  if (!(HOST.room && HOST.room.placing()) && !xrRoomOnly()) { if (xrHomeOK()) hb('stories', 'Stories', () => { XR.stories = true; XR.kbd.open = false; APP.playing = false; }, 130); }
  else if (xrAllHere() && !XR.stories && xrHomeOK()) hb('stories', 'Stories', () => HOST.room.allBack(), 130);   // (an All stories circle: back to its cards, for everyone there)
  if (!XR.stories) { const mb = typeof xrModeBtn === 'function' ? xrModeBtn(story) : null; hb('mode', mb ? mb[0] : story ? 'Explore now' : 'Replay story', () => (story ? APP.enterExplore() : APP.enterStory(0)), mb ? mb[1] : 186, { primary: story }); }   // (the studio's xrModeBtn: its own words and width)
  // the story's name, smaller when the buttons leave it less room
  fitTitle(ctx, typeof xrTitle === 'function' ? xrTitle() : XR_TITLE, 40, 36, x - 40, 30, 36, VC.ink, 700, 24);
  ctx.fillStyle = VC.line; ctx.fillRect(36, 104, P.w - 72, 2);
  if (XR.stories) drawStoriesPane(ctx, P, 44, 136, P.w - 88);
  else if (story) {
    drawStoryPane(ctx, P, 44, 136, P.w - 88);
    if (typeof drawMainFoot === 'function') drawMainFoot(ctx, P, story); else { ctx.fillStyle = VC.line; ctx.fillRect(36, P.h - 96, P.w - 72, 2); textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : xrHint(), 44, P.h - 74, P.w - 88, 22, 30, VC.faint); }
  } else { drawExplorePane(ctx, P, 40, 120, P.w - 80); typeof drawMainFoot === 'function' && drawMainFoot(ctx, P, story); }
}
//#part drawExplorePane
// explore: tabs and panes mirroring the HTML ones (a tab picked with the story's pickTab; its pane drawn by the
// story's drawTabPane). (S5) A story may state XR_TABS, an object of optional numbers and a function: px the tabs' font
// size (24), inset the underline's inset at each side (10), gap from the tabs' top to the pane (88), foot the room left
// under the pane (34), name(n) a tab's label from its name in TABS (the name itself); lbi's larger tabs, pass's labels
// in two languages and the language switch under its pane. Drawn on a redraw; nothing is made per call
function drawExplorePane(ctx, P, x, y, W) {
  const tw = W / TABS.length, tb = typeof XR_TABS === 'object' ? XR_TABS : null;
  TABS.forEach(([k, n], j) => {
    const on = X.tab === k, tx = x + j * tw, hov = P.hover === 'tab:' + k;
    if (hov && !on) { rr(ctx, tx + 4, y, tw - 8, 62, 8); ctx.fillStyle = VC.chip; ctx.fill(); }
    setFont(ctx, vfont(tb && tb.px || 24, on ? 700 : 400)); ctx.fillStyle = on ? VC.ink : VC.muted;
    ctx.textAlign = 'center'; ctx.fillText(tb && tb.name ? tb.name(n) : n, tx + tw / 2, y + 18); ctx.textAlign = 'left';
    if (on) { ctx.fillStyle = VC.cyan; ctx.fillRect(tx + (tb && tb.inset || 10), y + 58, tw - 2 * (tb && tb.inset || 10), 4); }
    P.regions.push({ id: 'tab:' + k, x: tx, y, w: tw, h: 64, fn: () => pickTab(k) });
  });
  ctx.fillStyle = VC.line; ctx.fillRect(x, y + 62, W, 2);
  y += tb && tb.gap || 88;
  drawTabPane(ctx, P, x, y, W, P.h - (tb && tb.foot || 34));
}
//#part drawStoryPane
// the chapter on show, element by element. (S5) A story may state storyElDrawn(P, el, b), told after each element with
// its band of rows (robots: a row with live numbers, liveBlock), and drawStoryEnd(ctx, P, x, y, W), drawn under the last
// element at y (robots: the room setup); drawn on a redraw
function drawStoryPane(ctx, P, x, y, W) {
  const it = ST.items.find(i => i.ch === curCh) || ST.items[0];
  P.fb = [];   // (each element's band of rows and the fades it follows: panelFade)
  for (const el of it.sec.children) { const b = FADEB = { y0: y, y1: y, d: [] }; y = drawStoryEl(ctx, P, el, x, y, W, 1); b.y1 = y; P.fb.push(b); typeof storyElDrawn === 'function' && storyElDrawn(P, el, b); }
  FADEB = null;
  ctx.globalAlpha = 1;
  typeof drawStoryEnd === 'function' && drawStoryEnd(ctx, P, x, y, W);
}
//#part XR_STEP_LINES
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
//#part drawStoryEl
// one element of the story's HTML on the headset's panel. Each story says how its points (ul.steps) look there:
// XR_STEP_LINES, a point's lines of text at most, and XR_STEP_COL, the colour of a point without one of its own (a CSS
// colour; '' is ink). A paragraph's data-xr, where it has one, is its text in a headset (the robots' room). A story may
// name the title arc's colour, XR_ARC_COL (a key of VC, such as 'teal', or a CSS colour); without one it is amber.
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
    const ac = typeof XR_ARC_COL === 'string' ? VC[XR_ARC_COL] || XR_ARC_COL : VC.amber;
    ctx.strokeStyle = ac; ctx.lineWidth = 3.3; ctx.lineCap = 'round';
    if (prog > 0.002) {
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
      for (let n = 1; n <= 48; n++) { const s = prog * n / 48; ctx.lineTo(bz(s, 0), bz(s, 1)); }
      ctx.stroke();
    }
    ctx.fillStyle = ac;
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
      const col = ['amber', 'magenta', 'violet', 'teal', 'green', 'red', 'cyan'].find(c => cl.contains(c));
      h = textBlock(ctx, el.dataset.xr || el.textContent, x, y, W, s.px, s.lh, col ? VC[col] : VC[s.c], s.w) + s.mb;
    }
  } else if (cl.contains('big')) {
    const col = ['magenta', 'violet', 'teal', 'cyan', 'green', 'amber', 'red'].find(c => cl.contains(c));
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
      setFont(ctx, vfont(50, 700)); ctx.fillStyle = b && b.dataset.col ? b.dataset.col : b && b.style.color && !/\(/.test(b.style.color) ? b.style.color : VC.amber; ctx.fillText(fitText(ctx, b ? b.textContent : '', cw - 16), x + k * cw, y);
      if (sm) textBlock(ctx, sm.textContent, x + k * cw, y + 68, cw - 16, 25, 32, VC.muted, 400, 2);
    });
    h = 68 + 64 + 18;
  } else if (tag === 'UL' && cl.contains('steps')) {
    // points with a bold name over a line of text, each fading in on its own
    let yy = y;
    for (const li of el.children) {
      ctx.globalAlpha = a * storyOpacity(li);
      const b = li.querySelector('b'), bold = b ? b.textContent : '', rest = li.textContent.slice(bold.length).trim();
      const col = li.dataset.col || cssColor(li.style.borderLeftColor || XR_STEP_COL);   // a point in its own colour (the HTML's is mixed for a light panel)
      const hh = 36 + textBlock(ctx, rest, x + 22, yy + 40, W - 22, 28, 38, VC.ink, 400, XR_STEP_LINES);
      ctx.fillStyle = col; ctx.fillRect(x, yy + 4, 5, hh);
      setFont(ctx, vfont(30, 700)); ctx.fillStyle = col; ctx.fillText(bold, x + 22, yy);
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
  } else if (tag === 'DIV' && el.style.display === 'grid') {
    // a grid of overlapping parts (one fades out as the next fades in)
    let mh = 0;
    for (const c of el.children) mh = Math.max(mh, drawStoryEl(ctx, P, c, x, y, W, a) - y);
    h = mh;
  } else if (tag === 'DIV') {
    // one part of such a grid: its paragraphs one under another
    let yy = y;
    for (const c of el.children) yy = drawStoryEl(ctx, P, c, x, yy, W, a);
    h = yy - y;
  } else if (el.textContent.trim()) {
    h = textBlock(ctx, el.textContent, x, y, W, 26, 38, VC.ink) + 14;
  }
  ctx.globalAlpha = 1;
  return y + h;
}


//#part head~2
const head = (ctx, x, y, t) => { setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.fillText(t, x, y); return 34; };
//#part vSlider
// a slider: a track from lo to hi, its knob at v; dragging it calls set(value)
function vSlider(ctx, P, id, x, y, w, v, lo, hi, col, set) {
  const f = clamp((v - lo) / (hi - lo), 0, 1);
  rr(ctx, x, y + 21, w, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.3)'; ctx.fill();
  rr(ctx, x, y + 21, w * f, 6, 3); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.arc(x + w * f, y + 24, P.hover === id ? 16 : 13, 0, 7); ctx.fillStyle = col; ctx.fill();
  P.regions.push({ id, x: x - 16, y, w: w + 32, h: 48, drag: px => set(lo + clamp((px - x) / w, 0, 1) * (hi - lo)) });
}
//#part sigFoot
// ----------------------------------------------------------- footer panel --
// (S5) the story's own terms where it states them, each in the place its own signature had it, so the string stays the
// one it was: sigFootS() after the story's 's' (pass: its language), sigFootX() after explore's 'x' in place of X.turn
// (the view keys of airports, proteins and spatial; cdk5's turn and inside; pass's language, turn and scene; the
// tutorial's practice); built each time panelTick looks (every 60 ms at most), so a stated term adds nothing a story's own
// line did not build
function sigFoot() {
  return APP.mode === 'story' ? (typeof sigFootS === 'function' ? 's' + sigFootS() : 's') + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t) : 'x' + (typeof sigFootX === 'function' ? sigFootX() : X.turn);
}
//#part drawFoot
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
    // this story's Slideshow switch, left of the clock (placed for the longest clock, so it never shifts), in the story's
    // language where it has the words, as the page's (slideDOM)
    const sx = x1 - textW(ctx, m(T_END) + ' / ' + m(T_END)) - 220;
    const sk = slidesOn() ? 'slides.on' : 'slides.off', sw = typeof T === 'function' ? T(sk) : sk;
    if (HOST.slides) vButton(ctx, P, 'slides', sx, 26, 198, 42, sw === sk ? 'Slideshow: ' + (slidesOn() ? 'on' : 'off') : sw, slideToggle, { on: slidesOn(), px: 20 });
    // slideshow: waiting at the end of a chapter, Next in the place of the chapter's name (the panel above has it)
    if (SLIDE.at >= 0) vButton(ctx, P, 'slideNext', x0, 16, 180, 48, 'Next', slideNext, { primary: true, px: 28 });
    else { setFont(ctx, vfont(27, 700)); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, CH[ci].name, (HOST.slides ? sx : x1 - 160) - 16 - x0), x0, 40); }
    rr(ctx, x0, ty, x1 - x0, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.28)'; ctx.fill();
    rr(ctx, x0, ty, (x1 - x0) * t / T_END, 6, 3); ctx.fillStyle = VC.cyan; ctx.fill();
    ctx.fillStyle = 'rgba(160,178,202,0.6)';
    for (const c of CH.slice(1)) ctx.fillRect(x0 + (x1 - x0) * c.na / T_END - 1, ty - 8, 2, 22);
    arrFoot(ctx, x0, x1, ty);   // (an arrangement's skipped chapters, greyed)
    ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * t / T_END, ty + 3, P.hover === 'track' ? 16 : 13, 0, 7); ctx.fillStyle = VC.cyan; ctx.fill();
    P.regions.push({ id: 'track', x: x0 - 10, y: 66, w: x1 - x0 + 20, h: 80, drag: px => APP.seek(clamp((px - x0) / (x1 - x0), 0, 1) * T_END) });
    return;
  }
  drawFootX(ctx, P);   // (explore mode: the story's own footer)
}
//#part drawFootX
// explore mode's footer: turn, zoom and the whole scene ((S5) the story's xrWhole() where it states one: cdk5 leaves
// standing inside first and flies to its map's view, lbi clears its side view). Its words are the story's bar.turn, bar.on,
// bar.off and bar.whole where it has them (as the page's turnBar), else in English; a longer word for Turn moves the rest on
function drawFootX(ctx, P) {
  const w = (k, en) => { const s = typeof T === 'function' ? T(k) : k; return s === k ? en : s; }, t = w('bar.turn', 'Turn');
  setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.fillText(t, 28, 58);
  const d = t === 'Turn' ? 0 : Math.max(0, Math.ceil(ctx.measureText(t).width) - 58);
  vButton(ctx, P, 'turn:on', 100 + d, 40, 90, 56, w('bar.on', 'On'), () => setTurn('on'), { on: X.turn === 'on', px: 22 });
  vButton(ctx, P, 'turn:off', 198 + d, 40, 90, 56, w('bar.off', 'Off'), () => setTurn('off'), { on: X.turn === 'off', px: 22 });
  ctx.fillText('Zoom', 330 + d, 58);
  vButton(ctx, P, 'z-', 404 + d, 40, 56, 56, '−', () => xrZoom(1.3), { px: 28 });
  vButton(ctx, P, 'z+', 466 + d, 40, 56, 56, '+', () => xrZoom(1 / 1.3), { px: 28 });
  vButton(ctx, P, 'home', 560 + d, 40, 230, 56, w('bar.whole', 'Whole scene'), () => (typeof xrWhole === 'function' ? xrWhole() : flyTo(view(X.scene, 'default'))), { px: 22 });
}
//#part FLOW_BOLD
// (flow: each chip measured in its own font, a lit one's bold; false, the muscle story's: in the font of the one before)
const FLOW_BOLD = true;
//#part flow
// buttons that wrap like the HTML chips: items -> { id, label, on, col, ink, icon, fn } (no fn: a plain chip; an icon is
// drawn by the story's flowIcon(ctx, it, x, y, h): the PET story's organs, the microanatomy story's organ models). Where
// a story's FLOW_BOLD is false (the muscle story's), a chip is measured in the font the one before it was drawn in.
function flow(ctx, P, items, x, y, W, maxY, o = {}) {
  const px = o.px || 22, h = o.h || 44, gap = 8;
  let cx = x, cy = y;
  setFont(ctx, vfont(px));
  for (const it of items) {
    if (FLOW_BOLD) setFont(ctx, vfont(px, it.on ? 700 : 400));   // (a lit chip's bold label is wider)
    const sw = it.icon ? h - 10 : it.col ? 22 : 0, w = Math.min(W, textW(ctx, it.label) + 26 + sw);
    if (cx + w > x + W) { cx = x; cy += h + gap; }
    if (cy + h > maxY) break;
    vButton(ctx, P, it.id, cx, cy, w, h, '', it.fn, { r: 6, on: it.on });
    if (it.icon) flowIcon(ctx, it, cx, cy, h);
    else if (it.col) swatch(ctx, cx + 12, cy + h / 2 - 7, 14, it.col);
    setFont(ctx, vfont(px, it.on ? 700 : 400)); ctx.fillStyle = it.ink || VC.ink; ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, it.label, w - 26 - sw), cx + 13 + sw, cy + h / 2 + 1); ctx.textBaseline = 'top';
    cx += w + gap;
  }
  return cy + h - y;
}
//#part stats
// rows of a name (muted) and its value (ink), as the HTML's dl.stats
function stats(ctx, x, y, W, rows) {
  let yy = y;
  for (const [k, v, more] of rows) {
    setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.fillText(k, x, yy + 3);
    setFont(ctx, vfont(25, 700)); ctx.fillStyle = VC.ink; ctx.fillText(v, x + 220, yy);
    if (more) { const w = textW(ctx, v); setFont(ctx, vfont(21)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, more, W - 240 - w), x + 236 + w, yy + 4); }
    yy += 38;
  }
  return yy - y;
}
//#part footNote
// a closing note in the room left, if any
const footNote = (ctx, text, x, y, W, bottom) => { if (y + 60 < bottom) textBlock(ctx, text, x, y, W, 21, 29, VC.faint, 400, Math.max(1, Math.min(4, Math.floor((bottom - y) / 29)))); };
//#part stats~2
// rows of a name (muted) and its value (ink), as the HTML's dl.stats
// (kw: the names' column, wider where they are long, as the windows of radii)
function stats(ctx, x, y, W, rows, kw = 220) {
  let yy = y;
  for (const [k, v, more] of rows) {
    setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, k, kw - 10), x, yy + 3);
    setFont(ctx, vfont(25, 700)); ctx.fillStyle = VC.ink; ctx.fillText(v, x + kw, yy);
    if (more) { const w = textW(ctx, v); setFont(ctx, vfont(21)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, more, W - kw - 20 - w), x + kw + 16 + w, yy + 4); }
    yy += 38;
  }
  return yy - y;
}
//#part numRow
// a slider the panes hold (a radius or an end of the window): its name, its value and the slider under them (a radius
// slides on the log ruler, as on the page)
function numRow(ctx, P, key, x, y, W) {
  const o = NUM[key], v = numOf(key);
  setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.fillText(o.label, x, y + 2);
  setFont(ctx, vfont(24, 700)); ctx.fillStyle = VC.ink; ctx.textAlign = 'right'; ctx.fillText(o.text(v), x + W, y); ctx.textAlign = 'left';
  vSlider(ctx, P, 'num:' + key, x + 14, y + 28, W - 28, sOf(o, v), o.log ? 0 : o.min, o.log ? 1000 : o.max, o.col, s => setNum(key, vOf(o, s), true));
  return 28 + 48 + 12;
}
//#part drawScenesPane
// the five scenes, and the chosen scene's own controls (its sliders too); explore's About at its foot, room kept for it
function drawScenesPane(ctx, P, x, y, W, bottom) {
  setFont(ctx, vfont(21));
  const end = bottom - 34 - wrapLines(ctx, ABOUT, W).length * 29;
  head(ctx, x, end, 'About');
  textBlock(ctx, ABOUT, x, end + 34, W, 21, 29, VC.faint);
  bottom = end - 16;
  const cw = (W - 12 * (SCENES.length - 1)) / SCENES.length;
  SCENES.forEach(([k, n], j) => vButton(ctx, P, 'scene:' + k, x + j * (cw + 12), y, cw, 56, SCENE_SHORT[k] || n, () => openScene(k), { on: X.scene === k, px: 22 }));
  y += 76;
  const sc = SCENES.find(s => s[0] === X.scene);
  y += textBlock(ctx, sc[2], x, y, W, 25, 35, VC.muted, 400, 4) + 18;
  for (const c of ctlsOf(X.scene).filter(c => ctlShown(X.scene, c))) {
    if (y + 110 > bottom) break;
    setFont(ctx, vfont(23)); ctx.fillStyle = VC.muted; ctx.fillText(c.label, x, y);
    y += 36;
    y += flow(ctx, P, c.options.map(([v, n]) => ({ id: 'ctl:' + c.key + ':' + v, label: n, on: ctlValue(X.scene, c) === v, fn: () => sceneCtl(X.scene, c.key, v) })), x, y, W, bottom, { px: 24, h: 56 }) + 24;
  }
  for (const key of Object.keys(NUM).filter(k => numShown(X.scene, k))) if (y + 90 < bottom) y += numRow(ctx, P, key, x, y, W);
}

//#part drawScenesPane~2
// the scenes, and the chosen scene's own controls (and the age, where the scene shows it)
function drawScenesPane(ctx, P, x, y, W, bottom) {
  const cw = (W - 12 * (SCENES.length - 1)) / SCENES.length;
  SCENES.forEach(([k, n], j) => vButton(ctx, P, 'scene:' + k, x + j * (cw + 12), y, cw, 56, SCENE_SHORT[k] || n, () => openScene(k), { on: X.scene === k, px: 22 }));
  y += 76;
  const sc = SCENES.find(s => s[0] === X.scene);
  y += textBlock(ctx, sc[2], x, y, W, 25, 35, VC.muted, 400, 4) + 18;
  for (const c of ctlsOf(X.scene).filter(c => ctlShown(X.scene, c))) {
    if (y + 110 > bottom) break;
    setFont(ctx, vfont(23)); ctx.fillStyle = VC.muted; ctx.fillText(c.label, x, y);
    y += 36;
    y += flow(ctx, P, c.options.map(([v, n]) => ({ id: 'ctl:' + c.key + ':' + v, label: n, on: ctlValue(X.scene, c) === v, fn: () => setCtl(X.scene, c.key, v) })), x, y, W, bottom, { px: 24, h: 56 }) + 24;
  }
  if (ageHere() && y + 70 < bottom) drawAge(ctx, P, x, y, W);
}
//#part sigFoot~2
function sigFoot() {
  return APP.mode === 'story' ? 's' + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t) : 'x';
}
//#part searchField
function searchField(ctx, P, x, y, W, text) {
  vButton(ctx, P, 'search', x, y, W, 66, '', () => { XR.kbd.open = true; XR.kbd.q = ''; }, { r: 10 });
  ctx.strokeStyle = VC.muted; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 32, y + 30, 11, 0, 7); ctx.moveTo(x + 40, y + 38); ctx.lineTo(x + 49, y + 47); ctx.stroke();
  setFont(ctx, vfont(25)); ctx.fillStyle = VC.faint; ctx.fillText(text, x + 66, y + 20);
}
//#part KROWS
// on-panel keyboard for searching genes
const KROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
//#part drawKeyboard
// (slice P1-8, step 15) the headset's keyboard for a search (XR.kbd: open, q, the text typed; the search row's button,
// searchField, opens it), in place of the pane while open, as endo, lbi and nmd drew it: a hint, the field, up to five of
// the story's matches(q, 5) each as searchItem(i, 'xr') gives it ([its name, a line, a note, the note's colour], a press
// picks it: the story's xrPickSuggestion(i)), the keys (KROWS, a row of digits, a dash, Clear, Delete) and Choose (the
// first) or Close. A story may state KBD, an object of optional fields: hint, the line above the field (words or a
// function; unstated 'Search with the keys below'); noun, in "No <noun> matches" (unstated "Nothing matches"); tip, a line
// while nothing is typed; row, the suggestion's line and note ({ x: 170, px: 22, cut: 420, note: 220 }: the line at x, its
// font, cut at W - cut, the note cut at note); digits: false (no row of digits); space: true (a Space key in place of the
// dash); pair, a query of two ({ test, say, label, go(q) }: when test matches the trimmed text, no suggestions, say in
// their place and the last key label, pressing go: lbi's routes). Drawn on a redraw (the story's sigMainX holds XR.kbd)
function drawKeyboard(ctx, P, x, y, W) {
  const kb = XR.kbd, KB = typeof KBD === 'object' && KBD ? KBD : {}, R = KB.row || {}, pr = KB.pair;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted;
  ctx.fillText(typeof KB.hint === 'function' ? KB.hint() : KB.hint || 'Search with the keys below', x, y);
  y += 36;
  rr(ctx, x, y, W, 70, 10); ctx.fillStyle = 'rgba(149,166,189,0.10)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = VC.cyan; ctx.stroke();
  ctx.font = vfont(32); ctx.fillStyle = kb.q ? VC.ink : VC.faint;
  ctx.fillText(kb.q || 'Type with the keys below', x + 20, y + 18);
  if (kb.q) { const w = textW(ctx, kb.q); ctx.fillStyle = VC.cyan; ctx.fillRect(x + 24 + w, y + 16, 3, 38); }
  y += 88;
  const route = !!pr && pr.test.test(kb.q.trim()), sug = route ? [] : matches(kb.q, 5);
  if (route) textBlock(ctx, pr.say, x, y, W, 25, 36, VC.muted);
  else if (kb.q && !sug.length) textBlock(ctx, KB.noun ? `No ${KB.noun} matches “${kb.q}”.` : `Nothing matches “${kb.q}”.`, x, y, W, 25, 36, VC.muted);
  else if (!kb.q && KB.tip) textBlock(ctx, KB.tip, x, y, W, 24, 34, VC.faint);
  sug.forEach((i, k) => {
    const yy = y + k * 60, it = searchItem(i, 'xr');
    vButton(ctx, P, 'sug:' + i, x, yy, W, 54, '', () => xrPickSuggestion(i), { r: 8 });
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(it[0], x + 16, yy + 14);
    ctx.font = vfont(R.px || 22); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, it[1], W - (R.cut || 420)), x + (R.x || 170), yy + 15);
    ctx.fillStyle = it[3] || VC.faint; ctx.textAlign = 'right'; ctx.fillText(fitText(ctx, it[2], R.note || 220), x + W - 16, yy + 15); ctx.textAlign = 'left';
  });
  const kw = 84, kh = 70, g = 9, ky0 = P.h - 34 - 4 * kh - 3 * g;
  KROWS.forEach((row, r) => {
    const rw = row.length * kw + (row.length - 1) * g, rx = x + (W - rw) / 2 - (r === 2 ? 50 : 0);
    [...row].forEach((ch, k) => vButton(ctx, P, 'key:' + ch, rx + k * (kw + g), ky0 + r * (kh + g), kw, kh, ch,
      () => { kb.q = (kb.q + ch).slice(0, 24); }, { px: 28 }));
    if (r === 2) vButton(ctx, P, 'key:back', rx + rw + g, ky0 + r * (kh + g), 2 * kw, kh, '⌫ Delete', () => { kb.q = kb.q.slice(0, -1); }, { px: 24 });
  });
  // (names with digits, SNAP25 or MYH7: a row of them above the letters)
  if (KB.digits !== false) {
    const rw0 = 10 * kw + 9 * g, rx0 = x + (W - rw0) / 2;
    [...'1234567890'].forEach((ch, k) => vButton(ctx, P, 'key:' + ch, rx0 + k * (kw + g), ky0 - kh - g, kw, kh, ch, () => { kb.q = (kb.q + ch).slice(0, 24); }, { px: 28 }));
  }
  const by = ky0 + 3 * (kh + g);
  if (KB.space) vButton(ctx, P, 'key:space', x + 40, by, 380, kh, 'Space', () => { if (kb.q && !kb.q.endsWith(' ')) kb.q += ' '; }, { px: 24 });
  else vButton(ctx, P, 'key:dash', x + 40, by, 380, kh, '- (dash)', () => { kb.q = (kb.q + '-').slice(0, 24); }, { px: 24 });
  vButton(ctx, P, 'key:clear', x + 432, by, 170, kh, 'Clear', () => { kb.q = ''; }, { px: 24 });
  vButton(ctx, P, 'key:done', x + 614, by, 290, kh, route ? pr.label : sug.length ? 'Choose ' + searchItem(sug[0], 'xr')[0] : 'Close', () => {
    if (route) pr.go(kb.q.trim()); else if (sug.length) xrPickSuggestion(sug[0]); else kb.open = false;
  }, { px: 24, primary: route || !!sug.length });
}
//#part sigMainX
// ------------------------------------------- the state and the panes described once --
// (slice P1-7, step 13) explore mode in the main panel's signature (sigMain), from the state described once: the tab, the
// scene, the controls and each field of XDEF (XKEYS, in its order), then what the story states in sigMainXS() (an array of
// terms its panes show beyond those: soil's XR.on; unstated: none), joined as the stories' own lines joined theirs; so a
// field added to XDEF reaches it by itself. Built each time panelTick looks (every 60 ms at most), one array as before
function sigMainX() {
  const a = ['x', audioLabel(), xrSig(), X.tab, X.scene, JSON.stringify(X.ctl)];
  for (const k of XKEYS) a.push(X[k]);
  if (typeof sigMainXS === 'function') for (const t of sigMainXS()) a.push(t);
  if (XR.kbd.open || XR.kbd.q) a.push(XR.kbd.open, XR.kbd.q);   // (step 15: a search row's keyboard, open or typed in)
  return a.join('|');
}
//#part drawPane
// a tab's pane described once (PANES), on the headset's panel: each row the twin of what renderPane writes on the page, with
// the headset's words where a row has two, and its numbers, each kind's defaults as most stories draw them (a row gives
// its own where it differs). A row's kind is the first it gives of chips or ctl, stats, num, sub, title, note and a custom
// row (draw); its head, where it gives one, is drawn first (head(), 34), above whatever the row is (a head alone: gap 0).
// sub textBlock(px 23, lh 32, muted, 400, lines 3) + gap 12; title textBlock(26, 34, ink or col, 700, 1) + 4; chips and ctl
// flow({ px 22, h 50 }) + 14, lines flowed on as one; stats stats(rows, kw) + 10; num numRow() (88); note, last:
// textBlock(21, 29, faint, 400, as many lines as fit, at most 4) where room (60) is left under it; a custom row's draw(ctx,
// P, x, y, W, bottom), its height. A row hidden by when(), or only: 'page', is not drawn. A colour (col) is a CSS colour or
// a key of VC. live and acts are the page's (a custom row's draw puts its own regions; a chip's act is its flow item's fn).
// (Step 15) A search row: searchField with its words (a press opens the keyboard) and 90 under it; while the keyboard is
// open (XR.kbd.open) a tab with a search row drawn here (not only: 'page', not hidden by when()) is the keyboard alone
// (drawKeyboard). (7 December 2026, airports on the template) ends (drawEnds, 116 + gap 0), list (drawList; gap 10), seg
// (drawSeg: a label and its buttons on a line, 56 high + gap 18; same: on the line of the seg row before it, after it),
// big (px 64, bold, its colour col; 80 + gap 0) and plot (drawPlot; gap 0); PANES.bar is the footer's (drawFootX~2).
// Drawn on a redraw
function drawPane(tab, ctx, P, x, y, W, bottom) {
  const rows = paneRows(tab);
  if (XR.kbd.open && rows.some(r => r.search !== undefined && r.only !== 'page' && !(r.when && !r.when()))) return drawKeyboard(ctx, P, x, y, W);
  let seg = null;
  for (const r of rows) {
    if (r.only === 'page' || (r.when && !r.when())) continue;
    const w = v => paneWords(v, 'xr'), g = d => (r.gap !== undefined ? r.gap : d), col = d => { const c = typeof r.col === 'function' ? r.col() : r.col; return c ? VC[c] || c : d; };
    if (r.seg !== undefined) {
      if (r.num) continue;
      const on = r.same && seg, sy = on ? seg.y : y;
      seg = { x: drawSeg(ctx, P, r, on ? seg.x + 22 : x, sy, W), y: sy };
      if (!on) y += (r.h || 56) + g(18);
      continue;
    }
    seg = null;
    if (r.head !== undefined) y += head(ctx, x, y, w(r.head));
    if (r.search !== undefined) { searchField(ctx, P, x, y, W, w(r.search)); y += 90 + g(0); }
    else if (r.ends) y += drawEnds(ctx, P, r, x, y, W) + g(0);
    else if (r.ctl || r.chips) {
      const items = [];
      for (const line of paneItems(r)) for (const it of line) items.push({ id: it.id, label: paneWords(it.label, 'xr'), on: it.on, col: it.col, ink: it.ink, icon: it.icon, fn: it.act });
      y += flow(ctx, P, items, x, y, W, bottom, { px: r.px || 22, h: r.h || 50 }) + g(14);
    } else if (r.list) y += drawList(ctx, P, r, x, y, W, bottom) + g(10);
    else if (r.stats) y += stats(ctx, x, y, W, typeof r.stats === 'function' ? r.stats() : r.stats, r.kw) + g(10);
    else if (r.big !== undefined) { setFont(ctx, vfont(r.px || 64, 700)); ctx.fillStyle = col(VC.ink); ctx.fillText(w(r.big), x, y); y += (r.h || 80) + g(0); }
    else if (r.plot) y += drawPlot(ctx, P, r, x, y, W, bottom) + g(0);
    else if (r.num) y += numRow(ctx, P, r.num, x, y, W) + g(0);
    else if (r.sub !== undefined) y += textBlock(ctx, w(r.sub), x, y, W, r.px || 23, r.lh || 32, col(VC.muted), r.weight || 400, r.lines || 3) + g(12);
    else if (r.title !== undefined) y += textBlock(ctx, w(r.title), x, y, W, r.px || 26, r.lh || 34, col(VC.ink), r.weight || 700, r.lines || 1) + g(4);
    else if (r.note !== undefined) { const lh = r.lh || 29; if (y + (r.room || 60) < bottom) y += textBlock(ctx, w(r.note), x, y, W, r.px || 21, lh, col(VC.faint), r.weight || 400, Math.max(1, Math.min(r.lines || 4, Math.floor((bottom - y) / lh)))) + g(0); }
    else if (r.draw) y += r.draw(ctx, P, x, y, W, bottom) + g(0);
    else if (r.head !== undefined) y += g(0);
  }
}
//#part stats~3
// rows of a name (muted) and its value (ink), as the HTML's dl.stats: [name, value, note, colour]: the value and its note
// each wrapped to two lines under one another, a swatch before the value where the row gives a colour (airports' airport;
// kw: the names' column)
function stats(ctx, x, y, W, rows, kw = 190) {
  let yy = y;
  for (const [k, v, more, sw] of rows) {
    setFont(ctx, vfont(23)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, k, kw - 10), x, yy + 3);
    let vx = x + kw;
    if (sw) { swatch(ctx, vx, yy + 5, 22, sw); vx += 34; }
    const hv = textBlock(ctx, v, vx, yy, W - (vx - x), 27, 36, VC.ink, 400, 2), hs = more ? textBlock(ctx, more, x + kw, yy + hv, W - kw, 21, 29, VC.muted, 400, 2) : 0;
    yy += hv + hs + 14;
  }
  return yy - y;
}
//#part drawList
// (7 December 2026) a list row in the headset (listHtml's twin): rows 52 high ('legend' 72; h), a row's background lit while
// it is on or pointed at, each row that acts a region (its id): 'rank' its number (faint, right-aligned), the name in bold,
// the line (muted, cut to fit), the note at the right; 'legend' a swatch, the name, the note at the right, the small line
// under (faint); 'hops' a line above each row, its number in the list's colour (col, a key of VC), the name in bold, the line,
// the note at the right. As many as fit above bottom, at most max; then more(n), the ones left out. Gives its height
function drawList(ctx, P, r, x, y, W, bottom) {
  const all = (typeof r.list === 'function' ? r.list('xr') : r.list) || [], look = r.look || 'rank', y0 = y, h = r.h || (look === 'legend' ? 72 : 52);
  const w = v => { const t = paneWords(v, 'xr'); return t === undefined ? '' : String(t); }, max = Math.min(all.length, paneWords(r.max, 'xr') || all.length), hc = VC[r.col] || r.col || VC.violet;
  let k = 0;
  for (; k < max; k++) {
    const it = all[k];
    if (y + h > bottom - (r.more && k < all.length - 1 ? 40 : 0)) break;
    if (look !== 'hops' && (it.on || (it.act && P.hover === it.id))) { rr(ctx, x - 8, y, W + 16, h, 8); ctx.fillStyle = it.on ? VC.on : VC.chip; ctx.fill(); }
    if (look === 'legend') {
      if (it.sw) swatch(ctx, x + 2, y + 13, 22, it.sw);
      setFont(ctx, vfont(25)); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, w(it.name), W - 260), x + 38, y + 9);
      setFont(ctx, vfont(21)); ctx.fillStyle = VC.muted; ctx.textAlign = 'right'; ctx.fillText(w(it.note), x + W, y + 12); ctx.textAlign = 'left';
      ctx.fillStyle = VC.faint; ctx.fillText(fitText(ctx, w(it.small), W - 38), x + 38, y + 41);
    } else if (look === 'hops') {
      ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
      setFont(ctx, vfont(24, 700)); ctx.fillStyle = hc; ctx.fillText(String(it.n !== undefined ? w(it.n) : k + 1), x, y + 12);
      ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, w(it.name), 196), x + 44, y + 12);
      setFont(ctx, vfont(21)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, w(it.line), W - 420), x + 250, y + 15);
      ctx.textAlign = 'right'; ctx.fillText(w(it.note), x + W, y + 15); ctx.textAlign = 'left';
    } else {
      setFont(ctx, vfont(21)); ctx.fillStyle = VC.faint; ctx.textAlign = 'right'; ctx.fillText(w(it.n), x + 34, y + 15); ctx.textAlign = 'left';
      setFont(ctx, vfont(25, 700)); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, w(it.name), 90), x + 54, y + 13);
      setFont(ctx, vfont(24)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, w(it.line), W - 330), x + 150, y + 14);
      ctx.fillStyle = VC.ink; ctx.textAlign = 'right'; ctx.fillText(w(it.note), x + W, y + 14); ctx.textAlign = 'left';
    }
    if (it.act) P.regions.push({ id: it.id, x, y, w: W, h, fn: it.act });
    y += look === 'hops' ? h : h + 4;
  }
  if (k < all.length && r.more) { setFont(ctx, vfont(21)); ctx.fillStyle = VC.muted; ctx.fillText(r.more(all.length - k), x + (look === 'hops' ? 44 : 0), y + 10); y += 40; }
  return y - y0;
}
//#part drawSeg
// (7 December 2026) a seg row in the headset (segHtml's twin, the footer's look): its label (muted, 22 px) at x, then its
// items as buttons on the same line, 56 high (h), each as wide as its words (or its own w; px 22, an item's own px), lit
// while on; the first of a line keeps 94 for its label, so the lines' buttons start together. Gives where it ends
function drawSeg(ctx, P, r, x, y, W) {
  const its = (typeof r.items === 'function' ? r.items() : r.items) || [], h = r.h || 56, t = paneWords(r.seg, 'xr');
  setFont(ctx, vfont(22)); ctx.fillStyle = VC.muted; ctx.fillText(t, x, y + h / 2 - 10);
  let bx = x + Math.max(r.same ? 0 : 94, textW(ctx, t) + 18);
  for (const it of its) {
    const px = it.px || r.px || 22, l = paneWords(it.label, 'xr');
    setFont(ctx, vfont(px));
    const bw = it.w || textW(ctx, l) + 44;
    vButton(ctx, P, it.id, bx, y, bw, h, l, it.act, { on: it.on, px });
    bx += bw + 8;
  }
  return bx - 8;
}
//#part drawPlot
// (7 December 2026) a plot row in the headset (plotHtml's twin): 150 high (h), the values 0 to 1 up and xs to max across,
// the level line at base, each line 3 wide in its colour (a key of VC or a CSS colour), the dashed line at mark; then the
// keys in their colours on a line (20 px). Gives its height (none drawn: 0)
function drawPlot(ctx, P, r, x, y, W) {
  const p = typeof r.plot === 'function' ? r.plot() : r.plot;
  if (!p) return 0;
  const y0 = y, ch = r.h || 150, sy = v => y + ch - v * (ch - 10), sx = k => x + Math.min(p.max, k) / p.max * W, cc = c => VC[c] || c;
  if (p.base !== undefined) { ctx.strokeStyle = VC.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, sy(p.base)); ctx.lineTo(x + W, sy(p.base)); ctx.stroke(); }
  for (const [ys, c] of p.lines) { ctx.strokeStyle = cc(c); ctx.lineWidth = 3; ctx.beginPath(); p.xs.forEach((k, j) => (j ? ctx.lineTo(sx(k), sy(ys[j])) : ctx.moveTo(sx(k), sy(ys[j])))); ctx.stroke(); }
  if (p.mark !== undefined) { ctx.setLineDash([6, 6]); ctx.strokeStyle = VC.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx(p.mark), y); ctx.lineTo(sx(p.mark), y + ch); ctx.stroke(); ctx.setLineDash([]); }
  y += ch + 10;
  if (r.keys) { setFont(ctx, vfont(20)); let lx = x; for (const [t, c] of r.keys) { const s = paneWords(t, 'xr'); ctx.fillStyle = cc(c); ctx.fillText(s, lx, y); lx += textW(ctx, s) + 22; } y += 40; }
  return y - y0;
}
//#part drawEnds
// (7 December 2026) an ends row in the headset (endsHtml's twin): the ends side by side as buttons 98 high, each its label
// (cyan with its hint while on) and what it holds (show(), else value(); a dash when empty), pressed: its act. Gives 116
function drawEnds(ctx, P, r, x, y, W) {
  const n = r.ends.length, bw = (W - 16 * (n - 1)) / n;
  r.ends.forEach((e, j) => {
    const bx = x + j * (bw + 16), on = !!(e.on && e.on()), v = e.show ? e.show() : e.value(), l = paneWords(e.label, 'xr');
    vButton(ctx, P, 'end:' + e.id, bx, y, bw, 98, '', e.act, { on });
    setFont(ctx, vfont(21)); ctx.fillStyle = on ? VC.cyan : VC.muted; ctx.fillText(on && e.hint ? l + ' ' + paneWords(e.hint, 'xr') : l, bx + 16, y + 14);
    setFont(ctx, vfont(28, 700)); ctx.fillStyle = v ? VC.ink : VC.faint; ctx.fillText(fitText(ctx, v || '—', bw - 32), bx + 16, y + 50);
  });
  return 116;
}
//#part drawFootX~2
// (7 December 2026) explore mode's footer described once: PANES.bar, its seg rows (the page's bar under the panel), drawn
// from 28, 22 (airports' Color, Pillars, Lines and Zoom)
function drawFootX(ctx, P) { drawPane('bar', ctx, P, 28, 22, P.w - 56, P.h); }
//#part sigFootX
// the footer's explore signature (sigFoot, after its 'x'), for PANES.bar: each seg row's label and its items' words and
// lit states, as drawFootX~2 shows them
const sigFootX = () => paneRows('bar').filter(r => r.only !== 'page' && !(r.when && !r.when())).map(r => paneWords(r.seg, 'xr') + ':' + ((typeof r.items === 'function' ? r.items() : r.items) || []).map(it => paneWords(it.label, 'xr') + (it.on ? '*' : '')).join(',')).join('|');
//#part drawTabPane
// explore mode's pane for each tab (drawExplorePane): the tab's rows in PANES (drawPane); a story with panes of its own
// too writes its own drawTabPane, calling drawPane(X.tab, ...) for the tabs it describes
function drawTabPane(ctx, P, x, y, W, bottom) { drawPane(X.tab, ctx, P, x, y, W, bottom); }
//#part drawMainFoot
// (T1) under the story on the headset's main panel (drawMain): the line and the hint, as drawMain draws them where a story
// states no drawMainFoot, and with more than one language (LANGS) the language switch at the hint's right, a button a
// language, lit for the one on show (setLang); under explore mode nothing, its switch being a row of its panes (langRows).
// So a story with one language draws exactly what it drew before
function drawMainFoot(ctx, P, story) {
  if (!story) return;
  const L = typeof LANGS !== 'undefined' && LANGS.length > 1 ? LANGS : [], bw = 78, sw = L.length ? L.length * (bw + 8) + 12 : 0;
  ctx.fillStyle = VC.line; ctx.fillRect(36, P.h - 96, P.w - 72, 2);
  textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : xrHint(), 44, P.h - 74, P.w - 88 - sw, 22, 30, VC.faint);
  L.forEach((l, i) => vButton(ctx, P, 'lang:' + l, P.w - 44 - (L.length - i) * (bw + 8) + 8, P.h - 82, bw, 56, l.toUpperCase(), () => setLang(l), { on: LANG === l, px: 24 }));
}
