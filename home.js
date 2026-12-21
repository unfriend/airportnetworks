// Built by tools/home/build.mjs from tools/home/ and the shared engine parts (tools/engine/): do not edit by hand.
// The shell's own headset Stories screen, HOST.home (docs/agents/shell.md; docs/stories-screen/plan-step2.md).
(function () {
'use strict';
const H = {};   // (the home's own state, home.src.js; named here so the stand-ins can read its rig)
// ---- stand-ins for what the pasted parts expect of a story (tools/home/build.mjs)
const XR = { landN: 0, fontOK: 0, clear: true, inStory: false, stories: true, main: null, foot: null, panels: [],
  land: [], landGroup: null, landRev: -1, panelMeshes: [] };
const GL = { get renderer() { return HOST.renderer; }, get rig() { return H.rig; } };
let XR_HERE = '';
// (Back to the story, and a press on its own card: v270, hosted in a story's frame, that story's way back (its hook's back,
// xrLandingClose); bare, no story behind the cards: nothing. The cards set no P.fb or P.tick, so panelTick never fades;
// (v273) their light alone is sent as bands (P.hb: the pasted panelSend and panelPatch)
function xrLandingClose() { if (H.mode === 'hosted' && typeof H.back === 'function') H.back(); }
function panelFade() { return null; }
// The parts of tools/engine/e5_xr.js the home pastes (tools/home/build.mjs): what a shared room's circles say of the cards.
// a headset in a shared room (the shell's HOST.room): no Stories screen there, a story runs only at its station (reached
// by walking into its circle), and away from one it is hidden, not pointable, paused and silent. A shell without
// HOST.room.away: as before (only at a station is the story the station's)
const xrRoomOnly = () => !!(HOST.room && HOST.room.away && HOST.room.inRoom());
// an All stories circle in a shared room (the shell's HOST.room: cards, its live station shows its cards; allHere, it is
// one, its cards or a story picked there): the single-player Stories screen there, a card picking for everyone at the
// circle, and the story panel's Stories button back to the cards for them. A shell without them: as before
const xrCards = () => !!(HOST.room && HOST.room.cards && HOST.room.cards());
// The parts of tools/engine/e6_panels.js the home pastes (tools/home/build.mjs): the panel kit, then the cards and their drawing.

// ------------------------------------------------------------ VR panels --
// The HTML side panel can't be shown inside a headset, so it is redrawn on a
// canvas texture. Each draw records clickable regions for the controller ray.
const VC = { bg: 'rgba(8,15,28,0.95)', ink: '#e7eef8', muted: '#95a6bd', faint: '#6c7d94', line: 'rgba(149,166,189,0.22)',
  chip: 'rgba(149,166,189,0.13)', chipHi: 'rgba(149,166,189,0.30)', on: 'rgba(70,217,255,0.20)', cyan: '#46d9ff',
  magenta: '#ff5ad9', violet: '#b3a4ff', teal: '#38e6c7', amber: '#ffb43b', red: '#ff5a4b', green: '#3ee08f' };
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
const cssColor = s => { const m = /var\(--(\w+)\)/.exec(s || ''); return m ? VC[m[1]] || VC.ink : s || VC.ink; };
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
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
// draws wrapped text (textBaseline top), returns its height
function textBlock(ctx, text, x, y, maxW, px, lh, color, weight, maxLines) {
  setFont(ctx, vfont(px, weight));
  ctx.fillStyle = color || VC.ink;
  let L = wrapLines(ctx, text, maxW);
  if (maxLines && L.length > maxLines) { L = L.slice(0, maxLines); L[maxLines - 1] += '…'; }
  L.forEach((l, k) => ctx.fillText(l, x, y + k * lh));
  return L.length * lh;
}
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
function panelPaint(ctx, P) {
  rr(ctx, 0, 0, P.w, P.h, 26);
  ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)';
  ctx.fill();
  P.draw(ctx, P);
}
let FADECV = null;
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

// ------------------------------------------------------- headset landing --
// The Stories screen in the headset: a title panel and one card per story,
// in two rows on an arc in front of you while the story itself is hidden.
// Its heights over your eyes (the rig): the header's middle, and the middles of the cards' two rows (0.461 m tall,
// 0.05 m apart, the upper one's top 0.03 m under the header), so it reaches from 0.56 m above your eyes to 0.61 m below
// hb: the bands of a card (640 x 820) its light is drawn in, its outline and colour bar (drawLandCard; panelTick, v273)
const XR_LAND = { head: 0.475, rows: [0.13, -0.38], hb: [[0, 0, 640, 32], [0, 788, 640, 32], [0, 32, 32, 756], [608, 32, 32, 756]] };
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
// ================================================================ HOST.home ==
// The headset's Stories screen drawn by the shell (v268; the owner, 3 December 2026: "do the shell owning the headset
// layer"; docs/stories-screen/plan-step2.md, 2). Enter VR or AR from the start page (HOST.bare) opens it with no story
// loaded, 'bare': its own scene, camera, frame (the rig), stars, two rays and the cards of the set on show (the pasted
// xrLandingCards, drawn by the pasted drawLandCard), all in the renderer's reference space and drawn by its own frame loop
// (marked shell: HOST.loading.wrap gives it the shell's frame wrappers, never a story's chime or fade). A card pressed starts
// its story (HOST.go); HOST.run hands the session over (leave: the place and the controllers, as a story change hands them)
// and the story opens in it at the same place, as from the landing before. The session ended here: HOST.bare.leave (exit).
// (v294, R2) In a joined shared room too: the cards hide away from every station (loop: xrRoomOnly) and show at an All
// stories circle; walking into a circle loads its story through the room (shared.js goTo, HOST.go), handed over as a card's.
// The shared room's menu hangs in its scene (shared.js, HOST.stage()); shared.js's ray and press reach the cards
// (HOST.home.ray, press), the release acts here (release). Nothing of it is in any state(), room key or log key (no FORMAT).
// (v270, slice 2: docs/stories-screen/plan-slice2.md, 4.0 and S1) 'hosted': a story's Stories button shows these same cards
// in that story's frame. The story calls hosted(hook) as the last line of its xrBegin, each frame of a session (its rays
// have asked HOST.collab.ray, and through it ray() here, by then); the cards hang on the story's rig (hook.rig()), are lit
// where its rays point (hook.hover(i): the point homeRay returned) and drawn by its render. The story's own trigger presses
// (xrPress, HOST.collab.press, press() here); the release is this file's selectend listener's (release(), the only call
// that fires a card). The cards are kept for the session (D12), taken off a story's
// rig before it is disposed (detach(), HOST.teardown) and freed at the session's end. A story of an older release never
// calls hosted(): the home stays 'off' with it and draws its own cards. (v271) While the screen is closed the cards are
// drawn and sent to the graphics chip in the background, one step every few frames (warmTick; H.warm false: not), so the first
// opening in a session that began inside a story, or after the other set of cards was on show, is as quick as the next.
Object.assign(H, {
  mode: 'off', s: null, scene: null, cam: null, rig: null, stars: null, rc: null, hits: [], vis: [], rays: [],
  gFor: null, gpair: 0, src: [null, null], hov: [null, null], hvo: [null, null], res: [null, null], pt: [null, null],
  armed: [null, null], wantPress: [false, false], asked: [false, false], keyK: [-2, -2], keyId: ['', ''],
  needRecenter: false, placed: false, show: false, msg: '', msgAt: 0, hiddenAt: 0, frames: 0, listeners: 0, fov: false,
  ref: null, onVis: null, onEnd: null, onReset: null,
  back: null, keptFor: null, onKeptEnd: null, hostedN: 0, wasShow: false,   // (v270: hosted mode)
  warm: true, wCur: null, wAt: 0, wLast: 0, wMin: 0, wGap: 0, wUp: null, wK: 0, wSweep: 0, wDraws: 0, wUploads: 0,   // (v271: warm)
  wWhy: '', sel: [false, false],   // (v271: why the last due step waited, a pinch or grip held)
  wHeld: [0, 0], wHold: null,   // (v272: when each hand's unbroken hold was first seen, 0 none; the hold limit's test and bench value, null WARM.hold)
  wPrime: null, wPrimes: 0,   // (v273: the card drawn unseen this frame, put back at the next; how many so far)
  empty: false,   // (the bench's idle page, tools/bench/SPEC.md 48: bare with nothing of the Stories screen drawn, the stars neither)
  own: [false, false], unEmpty: false,   // (SPEC 48: the shell's own thing under each ray last frame; the cards back after a press at one)
});
const FRESH = 250;   // (ms: a hover older than this is gone; a press and its release must find the same card's region)
const AWAY_MS = 3000;   // (the headset off for longer: a new wearer, placed in front again; as XR_AWAY_MS)
// (v271) the cards drawn and sent to the graphics chip in the background while a story plays in a session and its Stories
// screen is closed, so its first opening has nothing left to do (warmStep). Measured on the Quest 3 (4 December 2026, a
// bench script on v270, a fresh page whose session began in airports, one sample each): a card's first draw on its canvas
// 1.1 to 1.3 ms, mostly on time (2 of 8 lone draws had a frame of 17 to 19 ms, near the quiet frames' noise); its upload
// alone 0.1 to 0.2 ms in the frame, on time; both in one frame 2.7 to 4.5 ms and a missed frame each (13.6 to 22.3 ms); a
// step every frame missed 2 frames in 8 (a gap of 6 frames not measured yet). So one step (a draw, or an upload) in a
// frame, the upload at least gap frames after its draw, each step in a frame that follows an on-time one, never while the
// story still builds or primes its own sets; wait ms after a story's first frame in the session; sweep ms between two
// looks at a drawn card whose signature may have changed (what it shows, hidden); (v272) hold ms: a trigger, grip or pinch
// held on a hand holds the warming back for at most this long of one unbroken hold, then no longer counts (handsBusy)
const WARM = { wait: 1500, gap: 6, slow: 1.5, sweep: 120, font: 5000, hold: 5000 };
// (v274) a lit card is sent whole, as in v272, unless a bench job sets the switch 'home.bands' (v273's way: only its outline's
// bands, P.hb). On the Quest 3 (4 December 2026, v273 as deployed, one session, arms in turn: docs/headset-runs-2026-12-03.md,
// part 10) the bands' sends were followed by a late frame (16 to 25 ms) and the whole sends were not. Read each frame, so it
// reaches cards already made; a Map lookup, nothing allocated; off on every page that is not a bench job's
const bands = () => !!(HOST.bench && typeof HOST.bench.ab === 'function' && HOST.bench.ab('home.bands', false));
const quietly = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
// (v289) the pasted vfont part forgets its text widths when a font loads (document.fonts' loadingdone): that listener was
// added as home.js ran, before any story, so no story's teardown records it; this second one, a function of its own added
// with HOST.quiet, holds even if it ever were, for the home lives as long as the shell
if (document.fonts && document.fonts.addEventListener) quietly(() => document.fonts.addEventListener('loadingdone', () => TXW.clear()));
// a hover still current: under FRESH ms old, or from this frame or the one before (a slow frame rate, a headless test)
const fresh = h => !!(h && (performance.now() - h.at < FRESH || h.fr >= H.frames - 1));

// ---- made once (a scene of its own, never a story's), with HOST.quiet set
function make() {
  if (H.scene) return;
  quietly(() => {
    H.scene = new THREE.Scene();
    H.cam = new THREE.PerspectiveCamera(70, 1, 0.05, 300);
    H.rig = new THREE.Group();
    H.scene.add(H.rig);
    // the stars, as a story's (1800 at 150 m, the headset's size: xrStars), with a seed of the home's own; only in VR
    let seed = 268;
    const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
    for (let i = 0; i < 1800; i++) {
      const z = rnd() * 2 - 1, t = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(rnd(), 3);
      sp.set([150 * r * Math.cos(t), 150 * z, 150 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
    H.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true }));
    H.scene.add(H.stars);
    H.rc = new THREE.Raycaster();
    H.head = new THREE.Vector3(); H.headQ = new THREE.Quaternion(); H.o = new THREE.Vector3(); H.d = new THREE.Vector3();
    H.fwd = new THREE.Vector3(0, 0, -1); H.up = new THREE.Vector3(0, 1, 0); H.eul = new THREE.Euler();
    // a ray per hand, as a story's (E5 xrController): the line, a small tip at the hand and the dot where it meets something.
    // In the home's scene, never on three.js's controller groups (HOST.teardown clears those)
    for (let i = 0; i < 2; i++) {
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]),
        new THREE.LineBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.55, depthTest: false, depthWrite: false }));
      line.renderOrder = 60;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshBasicMaterial({ color: 0x9fe8ff }));
      const dot = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false }));
      dot.renderOrder = 61;
      line.visible = tip.visible = dot.visible = false;
      H.scene.add(line, tip, dot);
      H.rays.push({ line, tip, dot });
      H.pt[i] = new THREE.Vector3();
      H.hvo[i] = { P: null, r: null, at: 0, fr: 0, point: H.pt[i] };
      H.res[i] = { dist: 0, point: H.pt[i], key: '' };
    }
  });
  loop.shell = true;   // (HOST.loading.wrap: the shell's frame wrappers, no chime, no fade, HOST.loading.built() stays false)
}

// ---- the cards: the header (the home's own, with its say line) and one card per story of the set on show (pasted)
// (plan row AC) every story switched off at this shared room's circles (HOST.menu.none: no card at all): a line saying so
const noneHere = () => !!(HOST.menu && HOST.menu.none && HOST.menu.none());
function drawHead(ctx, P) {
  drawLandHead(ctx, P);
  const none = !H.msg && noneHere(), msg = H.msg || (none ? 'The host has switched every story off in this room for now.' : '');
  if (!msg) return;
  // (a line in place of the hint: why a card did not open, or what toBare was asked for, or that no story is here (AC);
  // hosted, left of Back to the story, which stays seen where it can be pressed: v270 review)
  const w = P.w - 80 - (P.regions.some(r => r.id === 'back') ? 346 : 0);
  ctx.clearRect(40, 120, w, 92);
  ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; ctx.fillRect(40, 120, w, 92);
  textBlock(ctx, msg, 48, 128, w - 16, 27, 38, none ? VC.ink : VC.amber, 700, 2);
}
// the cards off whatever holds them (a story's rig, the home's own) and hidden, kept for the next opening (v270)
function hideCards() {
  unprime();
  const g = XR.landGroup;
  if (g && g.parent) g.parent.remove(g);
  for (const P of XR.land) { P.want = false; P.mesh.visible = false; }   // (v274: its light kept as drawn, so warming finds nothing to draw again; hosted reads the rays again after the opening's frame)
}
// (v273) the card warmTick drew unseen in the last frame, as it was again (warmTick's prime step)
function unprime() { const P = H.wPrime; if (!P) return; H.wPrime = null; P.mesh.material.opacity = 1; P.mesh.frustumCulled = true; }
function freeCards() {
  unprime(); dropKept();
  for (const P of XR.land) {
    if (P.mesh.parent) P.mesh.parent.remove(P.mesh);
    P.tex.dispose(); P.mesh.geometry.dispose(); P.mesh.material.dispose();
    P.cv.width = P.cv.height = 0;   // (the canvas's memory too: built again at the next opening)
  }
  XR.land = []; XR.panels = []; XR.panelMeshes = []; XR.landRev = -1; XR.landN = 0;
  if (XR.landGroup && XR.landGroup.parent) XR.landGroup.parent.remove(XR.landGroup);
  XR.landGroup = null;
}
// built once for a session (v270: kept by leave, toBare and a change of story, D12): kept cards of the list as it is are
// only hung on the home's rig again (a story added meanwhile: its card joins, xrLandingCards)
function buildCards() {
  if (XR.land.length && XR.landGroup) {
    quietly(() => { if (XR.landGroup.parent !== H.rig) H.rig.add(XR.landGroup); if (XR.landRev !== HOST.listRev) xrLandingCards(); });
    return false;
  }
  freeCards();
  quietly(() => {
    XR.landGroup = new THREE.Group();
    H.rig.add(XR.landGroup);
    const head = makePanel(1400, 236, 1.02, drawHead, () => 'h' + XR.inStory + xrCards() + HOST.anchor.status() + HOST.list.length + xrLandTitle() + H.msg + (noneHere() ? 'n' : ''));
    head.mesh.position.set(0, XR_LAND.head, -1.22);
    XR.landGroup.add(head.mesh); XR.land.push(head); XR.panels.push(head);
    xrLandingCards();
  });
  return true;
}
// (v270) cards kept by leave() for a story of this session: freed at its end if no story took them (one of an older release
// never calls hosted), or at the next opening's own free
function keepFor(s) {
  dropKept();
  if (!s || !s.addEventListener) return;
  H.keptFor = s;
  H.onKeptEnd = () => { const was = H.keptFor; dropKept(); if (was === s && H.mode === 'off' && H.s === null) freeCards(); };
  quietly(() => s.addEventListener('end', H.onKeptEnd));
}
function dropKept() {
  if (H.keptFor && H.onKeptEnd) try { H.keptFor.removeEventListener('end', H.onKeptEnd); } catch (e) { /* the session went */ }
  H.keptFor = null; H.onKeptEnd = null;
}

// ---- listeners (all under HOST.quiet; with no story HOST_REC records nothing, so each is removed by hand)
const srcAt = (s, i) => { try { return (s.inputSources && s.inputSources[i]) || null; } catch (e) { return null; } };
const collabPress = i => { try { if (HOST.collab && typeof HOST.collab.press === 'function') HOST.collab.press(i); } catch (e) { console.warn('The press was not taken:', e); } };
// three.js's two controller groups, once per renderer: where the hands' sources come from (connected, also the bench's
// pretend one), and the trigger (pressed on the next frame, once the ray has its fresh pose; released after the
// selectend listeners, in a microtask)
function listenControllers(r) {
  if (H.gFor === r) return;
  H.gFor = r; H.gpair++;
  quietly(() => {
    for (let i = 0; i < 2; i++) {
      const g = r.xr.getController(i);
      g.addEventListener('connected', e => { H.src[i] = (e && e.data) || null; });
      g.addEventListener('disconnected', () => { H.src[i] = null; H.armed[i] = H.hov[i] = null; H.wantPress[i] = false; H.sel[i] = false; });
      // (v270, hosted: the story's own selectstart and xrPress press, and its selectend presses first when the press is still
      // to come; the release here, a microtask after every selectend listener, is the only call that fires a card, D3)
      // (an emptied home, SPEC 48: a wearer's trigger brings the Stories screen back, the press taking no card; a trigger at the
      // shell's own thing (the menu, a calibration's mark: no card is drawn to be under it) is pressed as ever, the cards back
      // after it: 18 December 2026, the bench's calibration by hand on emptied pages lost its first press and took no spot B)
      g.addEventListener('selectstart', () => { H.sel[i] = true; if (H.mode === 'bare' && H.empty) { if (!H.own[i]) { H.empty = false; return; } H.unEmpty = true; } if (H.mode === 'bare') H.wantPress[i] = true; });
      g.addEventListener('selectend', () => {
        H.sel[i] = false;
        if (H.mode !== 'bare' && H.mode !== 'hosted') return;
        if (H.mode === 'bare' && H.wantPress[i]) { H.wantPress[i] = false; collabPress(i); }
        queueMicrotask(() => release(i));
      });
      // (v271) a pinch or a grip held, also a hand's (no gamepad): warming waits (handsBusy)
      g.addEventListener('squeezestart', () => { H.sel[i] = true; });
      g.addEventListener('squeezeend', () => { H.sel[i] = false; });
    }
  });
}
// the session's own listeners: bare, the end hands back to the start page (HOST.bare.leave) and a reset recentres; hosted
// (v270), the end frees the cards (the story ends the rest itself, xrEnded) and the story recentres itself
function listenSession(s, hosted) {
  H.onVis = () => {
    const v = s.visibilityState;
    if (v === 'hidden') { if (!H.hiddenAt) H.hiddenAt = performance.now(); }
    else if (v === 'visible' && H.hiddenAt) {
      const away = performance.now() - H.hiddenAt;
      H.hiddenAt = 0;
      if (away > AWAY_MS && !HOST.anchor.held()) H.needRecenter = true;   // (a new wearer: in front of them; an anchored place stays)
    }
  };
  H.onEnd = hosted ? () => { if (H.s === s) ended(); } : () => setTimeout(() => { if (HOST.bare && typeof HOST.bare.leave === 'function') HOST.bare.leave(); }, 0);
  H.onReset = () => { H.needRecenter = true; };
  quietly(() => {
    s.addEventListener('visibilitychange', H.onVis);
    s.addEventListener('end', H.onEnd);
    H.listeners = 2;
    if (hosted) return;
    const ref = HOST.renderer.xr.getReferenceSpace();
    if (ref && ref.addEventListener) { ref.addEventListener('reset', H.onReset); H.ref = ref; H.listeners++; }
  });
}
function unlisten() {
  const s = H.s;
  if (s && H.onVis) { s.removeEventListener('visibilitychange', H.onVis); s.removeEventListener('end', H.onEnd); }
  if (H.ref && H.onReset && H.ref.removeEventListener) H.ref.removeEventListener('reset', H.onReset);
  H.ref = null; H.onVis = H.onEnd = H.onReset = null; H.listeners = 0; H.hiddenAt = 0;
}
function hideRays() { for (const R of H.rays) R.line.visible = R.tip.visible = R.dot.visible = false; }
function clearHands() { for (let i = 0; i < 2; i++) { H.hov[i] = H.armed[i] = null; H.wantPress[i] = false; H.asked[i] = false; } }

// ---- the place: in front of your head (as xrRecenter), or where the anchor holds it (HOST.anchor.frame)
function recenterNow() {
  const yaw = H.eul.setFromQuaternion(H.headQ, 'YXZ').y;
  H.rig.position.copy(H.head);
  H.rig.quaternion.setFromAxisAngle(H.up, yaw);
  H.placed = true;
}
// the arrangement a story's xrPose gives (2.1 of the plan), every vector a THREE object: HOST.anchor.create's fallback
// with no story (it calls toArray on off and pp) and the hand-over (xrAdopt copies off into a Vector3); null before the
// rig is placed. Anchored: the scene and the panel where the saved place has them; else a story's defaults
function xrPose() {
  if (!H.placed || !H.rig) return null;
  let A = null;
  try { A = HOST.anchor && HOST.anchor.saved ? HOST.anchor.saved() : null; } catch (e) { A = null; }
  const v3 = (a, x, y, z) => { const v = new THREE.Vector3(x, y, z); if (a && a.isVector3) v.copy(a); else if (Array.isArray(a) && a.length >= 3 && a.slice(0, 3).every(Number.isFinite)) v.fromArray(a); return v; };
  const q4 = a => (a && a.isQuaternion ? a.clone() : Array.isArray(a) && a.length === 4 && a.every(Number.isFinite) && a.some(x => x) ? new THREE.Quaternion().fromArray(a).normalize() : null);
  const yawQ = y => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), y);
  const P = { rp: H.rig.position.clone(), rq: H.rig.quaternion.clone(), s: 1, held: '' };
  if (A) {
    P.off = v3(A.off, 0, 0, 0); P.s = +A.s || 1; P.pp = v3(A.pp, -0.56, 0.04, -0.86); P.pr = +A.pr || 0;
    P.rot = q4(A.q) || new THREE.Quaternion(); P.pq = q4(A.pq) || yawQ(P.pr);
  } else {
    P.off = new THREE.Vector3(0, 0, 0); P.pp = new THREE.Vector3(-0.56, 0.04, -0.86); P.pr = Math.atan2(0.56, 0.86);
    P.rot = new THREE.Quaternion(); P.pq = yawQ(P.pr);
  }
  return P;
}

// ---- the frame (HOST.renderer's animation loop while bare; 2.2 of the plan)
function loop(t, f) {
  if (!f || H.mode !== 'bare' || HOST.session !== H.s) return;
  const r = HOST.renderer, now = performance.now();
  let ref = null, vp = null;
  try { ref = r.xr.getReferenceSpace(); vp = ref ? f.getViewerPose(ref) : null; } catch (e) { vp = null; }
  if (vp) {
    const p = vp.transform.position, q = vp.transform.orientation;
    H.head.set(p.x, p.y, p.z); H.headQ.set(q.x, q.y, q.z, q.w);
    if (H.needRecenter) { if (!HOST.anchor.held()) recenterNow(); H.needRecenter = false; }   // (an anchored place stays put)
    let A = null;
    try { A = HOST.anchor.frame(f, ref); } catch (e) { A = null; }
    if (A) { H.rig.position.fromArray(A.p); H.rig.quaternion.setFromAxisAngle(H.up, A.yaw); H.placed = true; }
  }
  if (!H.fov) {   // (this session's fixed foveation, as a story's first xrBegin sets it; HOST.xr.layerStep after the frame)
    const bl = H.s.renderState && H.s.renderState.baseLayer;
    if (bl) { H.fov = true; try { if ('fixedFoveation' in bl) bl.fixedFoveation = 0.5; } catch (e) { /* not supported */ } }
  }
  // in a shared room away from every station nothing of the Stories screen shows (the room has circles, not cards), but at
  // an All stories circle, whose cards it is
  const roomOnly = xrRoomOnly(), cards = xrCards();
  H.show = (!roomOnly || cards) && !H.empty;
  XR_HERE = ''; XR.inStory = false;
  H.rig.updateMatrixWorld(true);
  // the rays: from three.js's controller groups (their matrix, as xrPoint), the sources from their connected events (never
  // session.inputSources here: a headset on a desk has none, the bench's pretend hand is announced only to the groups).
  // HOST.collab.ray asks the menu, the Update question and (shared.js) the cards; its answer is the dot
  for (let i = 0; i < 2; i++) {
    const g = r.xr.getController(i), s = H.src[i], R = H.rays[i];
    H.asked[i] = false;
    if (!(s && g.visible && s.targetRayMode !== 'screen')) { R.line.visible = R.tip.visible = R.dot.visible = false; H.hov[i] = null; H.own[i] = false; continue; }
    H.o.setFromMatrixPosition(g.matrix);
    H.d.set(0, 0, -1).transformDirection(g.matrix);
    let sh = null;
    try { sh = HOST.collab && typeof HOST.collab.ray === 'function' ? HOST.collab.ray(i, H.o, H.d, Infinity) : null; } catch (e) { sh = null; }
    H.own[i] = !!sh && !H.show;   // (no card drawn: what answered is the shell's own)
    if (!(sh && H.asked[i] && sh.point === H.pt[i])) H.hov[i] = null;   // (the menu, or the Update question, in front: not a card)
    const dist = sh && Number.isFinite(sh.dist) ? sh.dist : 2.5;
    R.line.position.copy(H.o); R.line.quaternion.setFromUnitVectors(H.fwd, H.d); R.line.scale.set(1, 1, Math.max(0.001, dist));
    R.tip.position.copy(H.o);
    R.line.visible = R.tip.visible = true;
    if (sh && sh.point) {
      R.dot.position.copy(sh.point); R.dot.lookAt(H.head);
      R.dot.scale.setScalar(0.005 * Math.max(0.3, R.dot.position.distanceTo(H.head)));
      R.dot.visible = true;
    } else R.dot.visible = false;
    if (H.wantPress[i]) { H.wantPress[i] = false; collabPress(i); }
  }
  if (H.unEmpty && !H.wantPress[0] && !H.wantPress[1]) { H.unEmpty = false; H.empty = false; }   // (the press made: the cards back)
  // the cards: built again when the list changes (a release's new story, the other set of cards), lit where a ray is,
  // drawn when what they show changes, two first draws a frame at most (panelTick)
  if (XR.landRev !== HOST.listRev) quietly(xrLandingCards);
  XR.landN = 0;
  const hb = bands() ? XR_LAND.hb : null;   // (v274: whole, or the bench's bands)
  for (let j = 0; j < XR.land.length; j++) {   // (indexed: for...of made garbage a frame, M5)
    const P = XR.land[j];
    let hv = null;
    for (let i = 0; i < 2; i++) { const h = H.hov[i]; if (h && h.P === P && h.r && fresh(h)) hv = h.r.id; }
    P.hover = hv; P.want = H.show;
    if (P.cap) P.hb = hb;
    panelTick(P, now);
    P.mesh.visible = H.show && (!P.cap || P.nd > 0);
    if (!P.onDrawn) P.mesh.onAfterRender = P.onDrawn = () => { P.wUsed = P.tex.version; };   // (v273: drawn by the renderer as it is now; one out of view is not drawn, nor marked)
  }
  H.stars.visible = XR.clear && !H.empty;
  if (H.msg && now - H.msgAt > 12000) H.msg = '';
  H.frames++;
  r.render(H.scene, H.cam);
}

// ---- the members (HOST.home; 2.1 of the plan)
// VR clears to the scene's colour with stars; AR (or a see-through blend) clears transparent, the room behind; and the
// cards' font (both modes)
function sessionLook(s) {
  XR.clear = !(s.environmentBlendMode && s.environmentBlendMode !== 'opaque') && HOST.mode !== 'immersive-ar';
  if (document.fonts && !XR.fontOK) {
    // (v289: the pasted text memo's widths, measured in a stand-in font until now, forgotten in the same tick)
    Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => { TXW.clear(); XR.fontOK = 1; }).catch(() => {});
  }
}
function enterBare(s, why) {
  const r = HOST.renderer;
  if (!s || s !== HOST.session || HOST.cur || HOST.curKey || H.mode === 'bare' || !r) return false;
  make();
  listenControllers(r);
  if (H.mode === 'hosted') { unlisten(); hideCards(); }   // (v270, toBare from a story: the hosted session's listeners go, its cards stay)
  dropKept();
  H.s = s; H.back = null;
  for (let i = 0; i < 2; i++) H.src[i] = (HOST.inputs && HOST.inputs[i]) || srcAt(s, i) || null;
  clearHands();
  sessionLook(s);
  let bg = '';
  try { bg = getComputedStyle(document.documentElement).getPropertyValue('--scene').trim(); } catch (e) { /* no style */ }
  if (XR.clear) r.setClearColor(new THREE.Color(bg || '#040912'), 1); else r.setClearColor(0x000000, 0);
  HOST.landingVR = false;
  XR.inStory = false; XR_HERE = '';
  buildCards();
  // the place: where the story before had its frame (toBare), else in front of you at the first frame
  const p = HOST.xrPose, ok = v => !!(v && ['x', 'y', 'z'].every(k => Number.isFinite(v[k])));
  if (p && ok(p.rp) && p.rq && Number.isFinite(p.rq.w)) {
    H.rig.position.set(p.rp.x, p.rp.y, p.rp.z); H.rig.quaternion.set(p.rq.x, p.rq.y, p.rq.z, p.rq.w);
    H.placed = true; H.needRecenter = false;
  } else { H.rig.position.set(0, 0, 0); H.rig.quaternion.identity(); H.placed = false; H.needRecenter = true; }
  H.fov = false; H.msg = ''; H.frames = 0; H.show = false; H.empty = false; H.unEmpty = false;
  listenSession(s);
  H.mode = 'bare';
  r.setAnimationLoop(loop);
  HOST.setUrl(true, 'now');   // (v273: at once, as the session starts; later in a session the address waits for its end)
  if (why) say(why);
  return true;
}
// the hand-over (HOST.run, before its teardown: 2.5 of the plan): the place and the controllers for the story, as a story
// change hands them (HOST.xrPose, HOST.inputs), then nothing of the home left in the session
function leave() {
  if (H.mode !== 'bare') return false;
  const s = H.s;
  HOST.xrPose = xrPose();
  HOST.inputs = [H.src[0] || null, H.src[1] || null];
  HOST.landingVR = false;   // (else the story's xrEnterScene opens on its own cards)
  done(true);   // (v270: the cards kept for the story's Stories button, hosted, D12)
  if (XR.land.length) keepFor(s);
  return true;
}
// the session ended on the home (HOST.bare.leave): no place written; (v270) or, hosted, the cards freed
function exit() {
  if (H.mode === 'hosted') { ended(); return true; }
  if (H.mode !== 'bare') return false;
  done();
  H.src[0] = H.src[1] = null;
  return true;
}
function done(keep) {
  unlisten();
  try { if (HOST.collab && typeof HOST.collab.detach === 'function') HOST.collab.detach(); } catch (e) { /* no overlay */ }
  try { if (HOST.extras && typeof HOST.extras.detach === 'function') HOST.extras.detach(); } catch (e) { /* no extras */ }
  hideRays();
  if (keep) hideCards(); else freeCards();
  clearHands();
  H.mode = 'off'; H.s = null; H.msg = ''; H.show = false; H.back = null; H.empty = false; H.unEmpty = false;
}
// (v270) a hosted session's end (its end listener, or exit): the cards off the story's rig and freed, the home 'off'. The
// story ends its own things (xrEnded); the menu's overlay and the extras are the story's to hand over then, not the home's
function ended() {
  unlisten(); dropKept();
  H.wCur = null; H.wUp = null; H.sel[0] = H.sel[1] = false; H.wHeld[0] = H.wHeld[1] = 0;   // (v271: nothing of the last story or its cards held)
  hideCards(); freeCards(); clearHands();
  H.mode = 'off'; H.s = null; H.msg = ''; H.show = false; H.back = null; H.src[0] = H.src[1] = null;
}
// (v270, S1) each frame of a story in a session, the last line of its xrBegin (after its xrPoint loop): the Stories screen
// hosted in that story's frame. hook (the story's XR_HOME, docs/stories-screen/plan-slice2.md 4.0): open() whether its
// Stories screen is up, inStory() whether a story runs behind it, rig() the frame to hang the cards on, back() its way back
// (xrLandingClose), hover(i) the point its controller i's ray found (homeRay's own vector when it is on a card). Renders
// nothing (the story's frame does); allocates nothing a frame. False when it did nothing (no story, no session, bare)
function hosted(hook) {
  const s = HOST.session, r = HOST.renderer;
  if (!hook || !HOST.cur || !s || !r || H.mode === 'bare') return false;
  if (H.s !== s) {   // once a session (a story started it, or took it from the home or from a story before)
    make();
    listenControllers(r);   // (once a renderer: the release; quietly, so no story's teardown takes it)
    if (H.s) unlisten();
    dropKept();
    H.s = s;
    listenSession(s, true);
    sessionLook(s);
    for (let i = 0; i < 2; i++) H.src[i] = srcAt(s, i) || (HOST.inputs && HOST.inputs[i]) || null;
    clearHands();
    H.msg = ''; H.frames = 0; H.hostedN++; H.wasShow = false;
    H.wCur = null; H.wLast = 0; H.wMin = 0; H.wUp = null; H.wGap = 0; H.sel[0] = H.sel[1] = false; H.wHeld[0] = H.wHeld[1] = 0;   // (v271: warming starts afresh in a new session)
  }
  // the cards built at the story's first session frame, as its own xrSetup built them, never on a press (R-H7); kept ones
  // (leave, a story before) reused
  const open = !!hook.open();
  if (!XR.landGroup) buildCards();
  // (1) the cards on this story's rig, this story's card the one here
  const rig = hook.rig(), g = XR.landGroup;
  if (g && rig && g.parent !== rig) quietly(() => rig.add(g));
  H.mode = 'hosted'; XR_HERE = HOST.curKey || ''; XR.inStory = !!hook.inStory(); H.back = hook.back;
  // (2) up while the story's Stories screen is, never in a shared room away from every station but at an All stories circle
  const away = xrRoomOnly() && !xrCards();
  H.show = open && !away;
  // (3) a card lit only where the story's ray took this file's answer (its point is the home's own vector)
  for (let i = 0; i < 2; i++) if (!(H.asked[i] && hook.hover(i) === H.pt[i])) H.hov[i] = null;
  // (4) the cards: built again when the list changes, lit, drawn when what they show changes (two first draws a frame)
  if (XR.landRev !== HOST.listRev && XR.landGroup) quietly(xrLandingCards);
  XR.landN = 0;
  const now = performance.now();
  unprime();   // (v273: warmTick's unseen draw lasts one frame)
  // (v274) hb: whole, or the bench's bands. flip: the frame the screen opens in. The rays cannot reach hidden cards, so the
  // light read while the screen is closed, and in that frame, is always none: a card lit when the screen last closed was
  // drawn dark (in that frame, or by warming's look while closed) and lit again 60 ms later (the throttle), two draws and
  // two sends an opening, each followed by a late frame with the bands (part 10; sent whole, the second was on time in 4 of
  // 5, so this saves work rather than a late frame). So a hidden card keeps its light as last drawn, and in the frame the
  // screen opens in the cards stay as they are and are looked at the next frame, whatever the throttle, where the rays are
  // (a card whose look changed while hidden shows its old look one frame longer)
  const hb = bands() ? XR_LAND.hb : null, flip = H.show && !H.wasShow;
  for (let j = 0; j < XR.land.length; j++) {   // (indexed: for...of made garbage a frame, M5)
    const P = XR.land[j];
    let hv = null;
    for (let i = 0; i < 2; i++) { const h = H.hov[i]; if (h && h.P === P && h.r && fresh(h)) hv = h.r.id; }
    if (H.show && !flip) P.hover = hv;
    P.want = H.show;
    if (P.cap) P.hb = hb;
    if (flip && P.nd) P.t = 0; else panelTick(P, now);
    P.mesh.visible = H.show && (!P.cap || P.nd > 0);
    if (!P.onDrawn) P.mesh.onAfterRender = P.onDrawn = () => { P.wUsed = P.tex.version; };   // (v273: drawn by the renderer as it is now; one out of view is not drawn, nor marked)
  }
  if (H.msg && now - H.msgAt > 12000) H.msg = '';
  // (5) the next frame's rays ask afresh
  H.asked[0] = H.asked[1] = false;
  H.frames++;
  H.wasShow = H.show;
  warmTick(s, now, away);
  return true;
}
// (v271) a card's texture on the graphics chip as its canvas is now (three.js's own record of it, as panelPatch reads it)
function onGpu(P) {
  try { const pr = HOST.renderer.properties.get(P.tex); return !!(pr && pr.__webglTexture) && pr.__version === P.tex.version; } catch (e) { return false; }
}
// (v271) a trigger or grip held on either hand, a gamepad's or a pinch's (the session's select and squeeze events): a
// press or a carry may be on (the story's own; the home cannot see its carry). (v272) Only for WARM.hold ms of one
// unbroken hold on that hand, from when a due step first saw it: on the Quest 3 lying unworn (4 December 2026) a hand's
// button 0 read pressed for good (why not known), so v271 never warmed there; a longer hold is
// taken as stuck or forgotten (warming during a real carry measured about +0.3 to 0.5 ms of p95 for its 1.5 s)
function handsBusy(now) {
  const lim = H.wHold != null ? H.wHold : WARM.hold;
  let busy = false;
  for (let i = 0; i < 2; i++) {
    const g = H.src[i] && H.src[i].gamepad, b = g && g.buttons;
    if (!(H.sel[i] || (b && ((b[0] && b[0].pressed) || (b[1] && b[1].pressed))))) { H.wHeld[i] = 0; continue; }
    if (!H.wHeld[i]) H.wHeld[i] = now;
    if (now - H.wHeld[i] < lim) busy = true;
  }
  return busy;
}
// a story that is still loading (the loading card is up; its fade after is through within the wait), not handed its frame
// yet, or still building or priming its own sets between frames (the engine's GL.jobPend and PRIME.q, each 1 ms a frame in
// a headset: e2_scene.js), as the story's info.building() says (the declared hook: the shell's legacyInfo for an older
// story). Allocates nothing
function storyBusy() {
  const L = HOST.loading, c = HOST.cur;
  if (HOST.busy || !c) return 'story';
  try { if (L && typeof L.built === 'function' && !L.built()) return 'story'; } catch (e) { return 'story'; }
  try { if (c.info && c.info.building()) return 'build'; } catch (e) { /* not building */ }
  return '';
}
// (v271) each hosted frame, the Stories screen closed: at most one step of warming the cards (WARM). The first opening
// before it is through takes over as before (two first draws a frame, panelTick). Its draw is panelTick's own, as the
// opening would draw the card (P.want held up for the call), so the card shows exactly as today; nothing of it is in a
// state() or the room. Not in a shared room away from every station but an All stories circle (away: the cards cannot
// show there). The step due is found first, the rest read only then: once every card is warm a frame reads 17 cards'
// records and nothing else. H.warm false: nothing done before an opening (v270's way)
function warmTick(s, now, away) {
  const dt = H.wLast ? now - H.wLast : 0;
  H.wLast = now; H.wGap++;
  if (dt > 0.5) H.wMin = H.wMin ? Math.min(dt, H.wMin * 1.02) : dt;   // (the shortest frame of late: it creeps up 2 % a frame)
  if (HOST.cur !== H.wCur) { H.wCur = HOST.cur; H.wAt = now + WARM.wait; H.wUp = null; H.wHeld[0] = H.wHeld[1] = 0; }   // (a story's first frame here)
  if (H.show || away) H.wHeld[0] = H.wHeld[1] = 0;   // (v272: a hold's clock starts afresh after a Stories visit, away or a swap)
  if (H.warm === false || H.show || away || !XR.land.length || !XR.landGroup || now < H.wAt || H.wGap < WARM.gap) return;
  // the step due: an upload of the card drawn gap frames ago, as its canvas is now; else the first card round the arch not
  // drawn yet, or drawn and not sent; else, now and then, the next card looked at again
  let P = H.wUp, sweep = false;
  if (P && !(XR.land.includes(P) && P.nd && !onGpu(P))) P = H.wUp = null;
  if (!P) for (let i = 0; i < XR.land.length; i++) { const Q = XR.land[i]; if (!Q.wBad && (!Q.nd || !onGpu(Q) || Q.wUsed !== Q.tex.version)) { P = Q; break; } }   // (indexed: M5)
  if (!P) { if (now < H.wSweep) return; sweep = true; P = XR.land[H.wK % XR.land.length]; if (P.wBad) { H.wK++; return; } }
  const fr = s && s.frameRate > 0 ? 1000 / s.frameRate : 0, per = Math.max(H.wMin, 0.9 * fr);
  if (!(dt > 0 && dt < per * WARM.slow + 1)) { H.wWhy = 'late'; return; }   // (only after a frame that came on time)
  if (!XR.fontOK && now < H.wAt + WARM.font) { H.wWhy = 'font'; return; }   // (the cards' font first, as the opening would draw them)
  if (handsBusy(now)) { H.wWhy = 'hands'; return; }
  const sb = storyBusy();
  if (sb) { H.wWhy = sb; return; }
  H.wWhy = '';
  if (sweep) { H.wSweep = now + WARM.sweep; H.wK++; }
  if (P.nd && !onGpu(P)) { H.wUp = null; quietly(() => HOST.renderer.initTexture(P.tex)); H.wUploads++; H.wGap = 0; return; }
  // (v273) sent and never drawn by the renderer as it is now: drawn once, unseen (opacity 0, nothing written, wherever the
  // head looks), in this frame's render; hosted() puts it back at the next. On the Quest 3 a fresh page's first opening drew
  // all seventeen for the first time in one frame (the render 3.4 to 3.8 ms, the frame after 25 to 27 ms; part 9)
  if (P.nd && !sweep && P.wUsed !== P.tex.version) {
    const m = P.mesh; m.material.opacity = 0; m.frustumCulled = false; m.visible = true;
    P.wUsed = P.tex.version; H.wPrime = P; H.wPrimes++; H.wGap = 0; return;
  }
  const nd = P.nd || 0;
  P.want = true;
  // (a card whose draw throws is left out from then on, the others warmed; its signature forgotten, so the opening tries it)
  try { panelTick(P, now); } catch (e) { P.wBad = true; P.last = null; console.warn('A Stories card was not drawn:', e); } finally { P.want = false; }
  if ((P.nd || 0) !== nd) { H.wUp = P; H.wDraws++; H.wGap = 0; }
}
// (v270) the cards off rig (a story's, before it is disposed: HOST.teardown, its xrEnded) or off whatever holds them, and
// hidden; never freed (the next story's first hosted() hangs them on its rig). Not while bare: the home's own
function detach(rig) {
  const g = XR.landGroup;
  H.wCur = null; H.wUp = null;   // (v271: the story going is not held; the next one's first frames wait before warming)
  if (H.mode === 'bare' || (rig && g && g.parent !== rig)) return false;
  hideCards(); clearHands();
  H.show = false; H.back = null; H.msg = '';   // (a reason said about a card, failed, goes with the story it was said over: v270 review)
  return true;
}
// (v270, a test seam) the kept cards: the header ('head') and one a story, each with a hash of its canvas's pixels ('' not
// drawn yet) and whether it shows; parts().land holds the panels themselves
function cards() {
  const L = HOST.menu ? HOST.menu.cards() : HOST.list, same = XR.landRev === HOST.listRev;
  const hash = P => {
    if (!P.cx || !P.cv.width) return '';
    const d = P.cx.getImageData(0, 0, P.cv.width, P.cv.height).data;
    let h = 2166136261;
    for (let i = 0; i < d.length; i += 4) h = Math.imul(h ^ (d[i] | d[i + 1] << 8 | d[i + 2] << 16 | d[i + 3] << 24), 16777619) >>> 0;
    return P.cv.width + 'x' + P.cv.height + ':' + h;
  };
  return XR.land.map((P, k) => ({ key: !k ? 'head' : same && L[k - 1] ? L[k - 1].key : '', hash: hash(P), visible: !!P.mesh.visible }));
}
// (tests and the bench, D13) the story on show put away and the home opened in the same session, where the story's frame
// stood; refused in a joined room, while a story loads, with no session
function toBare(why) {
  const s = HOST.session;
  if (!s || H.mode === 'bare' || HOST.busy || (HOST.collab && HOST.collab.joined) || !HOST.renderer) return false;
  if (HOST.cur) HOST.teardown();   // (v270: which takes a hosted screen's cards off the story's rig, detach; enterBare keeps them)
  HOST.curKey = '';
  if (document.getElementById('picker').hidden && HOST.openPicker) HOST.openPicker();   // (no story: the page's Stories screen, as at the start)
  return enterBare(s, why);
}
// (the bench's idle page, tools/bench/SPEC.md 48; the owner, 18 December 2026: "in an empty space so that they do not constantly
// run hot") bare with nothing of the Stories screen drawn, nor the stars: in AR the room alone, in VR the scene's colour; the
// menu and the rays stay the shell's. Until the next story, a new bare entry, or a wearer's trigger. Only while bare
function empty(on) {
  if (H.mode !== 'bare') return false;
  H.empty = on !== false;
  return true;
}
function say(text) { H.msg = String(text || ''); H.msgAt = performance.now(); }
// a ray at the cards (shared.js's ray only, after its own things): { dist, point, key } or null. The point is this hand's
// own vector (the loop knows the cards won by it); key changes as the ray moves to another card or region (its hover tick)
function ray(i, o, d) {
  i = i === 1 ? 1 : 0;
  if ((H.mode !== 'bare' && H.mode !== 'hosted') || !H.show || !XR.land.length || !H.rc) return null;
  H.asked[i] = true;
  const vis = H.vis, hits = H.hits;
  vis.length = 0; hits.length = 0;
  for (const P of XR.land) if (P.mesh.visible) vis.push(P.mesh);
  H.rc.set(o, d); H.rc.far = 30;
  H.rc.intersectObjects(vis, false, hits);
  const h = hits[0];
  if (!h || !h.uv) { H.hov[i] = null; return null; }
  let k = 0;
  while (k < XR.land.length && XR.land[k].mesh !== h.object) k++;
  const P = XR.land[k];
  if (!P) { H.hov[i] = null; return null; }
  const rg = P.at(h.uv.x * P.w, (1 - h.uv.y) * P.h), V = H.hvo[i], id = rg ? rg.id : '';
  H.pt[i].copy(h.point);
  V.P = P; V.r = rg; V.at = performance.now(); V.fr = H.frames;
  H.hov[i] = V;
  const res = H.res[i];
  if (H.keyK[i] !== k || H.keyId[i] !== id) { H.keyK[i] = k; H.keyId[i] = id; res.key = 'h:' + k + ':' + id; }
  res.dist = h.distance;
  return res;
}
// the trigger down on a card (shared.js's press, its hover the home's): armed when the ray is on a region that acts
function press(i) {
  i = i === 1 ? 1 : 0;
  const h = H.hov[i];
  if ((H.mode !== 'bare' && H.mode !== 'hosted') || !fresh(h) || !h.r || typeof h.r.fn !== 'function') return false;
  H.armed[i] = { P: h.P, id: h.r.id };
  H.msg = '';
  return true;
}
// the trigger up: the card acts if the ray is still on the region it went down on (a soft buzz and click, as a story's)
function release(i) {
  i = i === 1 ? 1 : 0;
  const a = H.armed[i], h = H.hov[i];
  H.armed[i] = null;
  if (!a || (H.mode !== 'bare' && H.mode !== 'hosted') || !H.show || !fresh(h) || h.P !== a.P || !h.r || h.r.id !== a.id || typeof h.r.fn !== 'function') return false;
  try { const g = H.src[i] && H.src[i].gamepad, ha = g && g.hapticActuators; if (ha && ha[0] && ha[0].pulse) ha[0].pulse(0.3, 18); } catch (e) { /* no haptics */ }
  const S = HOST.sfx, n = S && S.count ? S.count() : 0, pt = h.point;
  h.r.fn();
  try { if (S && S.play && (!S.count || S.count() === n)) S.play('click', { at: [pt.x, pt.y, pt.z] }); } catch (e) { /* no sound */ }
  return true;
}
// Recenter (the menu's row in bare mode): in front of you again; anchored, Place again (as a story's xrRecenterAsk)
function recenter() {
  if (HOST.anchor && HOST.anchor.on) HOST.anchor.again();
  H.needRecenter = true;
  return true;
}
function state() {
  const R = H.rig, y = R ? H.eul.setFromQuaternion(R.quaternion, 'YXZ').y : 0;
  return { mode: H.mode, api: 2, shown: (H.mode === 'bare' || H.mode === 'hosted') && H.show, empty: H.mode === 'bare' && H.empty, cards: XR.land.length, drawn: XR.land.filter(P => P.nd > 0).length, landN: XR.landN,
    rig: R ? [R.position.x, R.position.y, R.position.z, y] : null, src: [!!H.src[0], !!H.src[1]], armed: [!!H.armed[0], !!H.armed[1]],
    msg: H.msg, listeners: H.listeners, gpair: H.gpair, frames: H.frames, placed: H.placed,
    on: XR.landGroup && XR.landGroup.parent ? (XR.landGroup.parent === H.rig ? 'home' : 'story') : '', kept: !!H.keptFor, hostedN: H.hostedN,
    // (v271) the warming: on (the switch), done (cards drawn and on the graphics chip) of the cards, its steps so far, why
    // the last step due waited ('' none: late, font, hands, story, build), cards whose draw failed
    warm: { on: H.warm !== false, done: XR.land.filter(P => P.nd > 0 && onGpu(P)).length, of: XR.land.length, draws: H.wDraws, uploads: H.wUploads,
      used: XR.land.filter(P => P.nd > 0 && P.wUsed === P.tex.version).length, primes: H.wPrimes,   // (v273: drawn by the renderer as they are, the unseen draws so far)
      why: H.wWhy, bad: XR.land.filter(P => P.wBad).length } };
}

HOST.home = {
  ok: true, api: 2,
  get mode() { return H.mode; },
  get scene() { return H.scene; },
  get warm() { return H.warm !== false; },
  set warm(v) { H.warm = v !== false; },   // (v271's switch, for the bench: false draws nothing before an opening, as v270)
  // (v272, tests and the bench) the hold limit in ms (WARM.hold); a number of 0 or more sets it (Infinity: v271's way, any
  // hold blocks), anything else puts WARM.hold back
  get warmHold() { return H.wHold != null ? H.wHold : WARM.hold; },
  set warmHold(v) { const n = typeof v === 'number' ? v : NaN; H.wHold = n >= 0 ? n : null; },
  enterBare, leave, exit, toBare, empty, say, ray, press, release, recenter, xrPose, state, hosted, detach, cards,
  shown: () => (H.mode === 'bare' || H.mode === 'hosted') && H.show,
  hovered: i => fresh(H.hov[i === 1 ? 1 : 0]),
  parts: () => ({ scene: H.scene, cam: H.cam, rig: H.rig, land: XR.land }),
};
})();
