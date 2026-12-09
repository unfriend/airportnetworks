//#use @panel
//#use sigMainS
// explore mode in the main panel's signature: everything its pane shows (drawn again only when this changes; no figure
// on it changes by itself from frame to frame, so the card is painted and sent only when a control or a scene's state does)
// (a scene's own state the panes show besides its controls, the hidden balls' buttons and table: its sigKey; its live
// line, changed four times a second, is left out and patched alone, livePatch below)
function sigMainX() {
  const s = GL.sets[X.scene];
  return ['x', audioLabel(), xrSig(), X.tab, X.scene, JSON.stringify(X.ctl), sayLine(), noteLine(), s && s.sigKey ? s.sigKey() : ''].join('|');
}
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js
function drawTabPane(ctx, P, x, y, W, bottom) { drawScenesPane(ctx, P, x, y, W, bottom); }
//#use flow head~2 vSlider stats
// one control as a row: its name on the left and its options as chips beside it (ctlRow's twin)
function drawCtlRow(ctx, P, c, x, y, W, bottom) {
  const L = 200;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, c.label, L - 14), x, y + 14);
  return y + flow(ctx, P, c.options.map(([v, n]) => ({ id: 'ctl:' + c.key + ':' + v, label: n, on: ctlValue(X.scene, c) === v, fn: () => setCtl(X.scene, c.key, v) })), x + L, y, W - L, bottom, { px: 22, h: 50 }) + 12;
}
// the scene control, what the scene is, what its rung draws, its note and its own controls (renderScenes' twin)
function drawScenesPane(ctx, P, x, y, W, bottom) {
  const sc = SCENES.find(s => s[0] === X.scene), cs = ctlsOf(X.scene).filter(c => ctlShown(X.scene, c)), lv = liveLine() !== '', tb = tableOf(), acts = actsOf(X.scene);
  y = drawCtlRow(ctx, P, cs[0], x, y, W, bottom) + 4;
  // (the hidden balls with a table: what the scene is left out and its say line shorter, so the table fits the card)
  if (!tb) y += textBlock(ctx, sc[2], x, y, W, 21, 29, VC.muted, 400, lv ? 2 : 3) + 8;
  y += textBlock(ctx, sayLine(), x, y, W, 23, 31, VC.ink, 700, tb ? 2 : lv ? 3 : 4) + 8;
  if (lv) y += liveBlock(P, x, y, W) + 8;
  y += textBlock(ctx, noteLine(), x, y, W, 20, 27, VC.muted, 400, 3) + 14;
  for (const c of cs.slice(1)) { if (y + 52 > bottom) break; y = drawCtlRow(ctx, P, c, x, y, W, bottom); }
  // (the table's title beside the buttons where it fits, a line saved: so the hidden balls' table of every cut, seven rows
  // with a+b1, still fits under them with the Pyramid row on show)
  let tx = -1;
  if (acts.length && y + 56 <= bottom) {
    const r0 = P.regions.length;
    const h = flow(ctx, P, acts.map(([id, n]) => ({ id: 'act:' + id, label: n, on: false, fn: () => sceneAct(X.scene, id) })), x, y + 4, W, bottom, { px: 22, h: 50 });
    // (where flow's chips end, read from the regions it drew, so its padding is not copied here: only when every chip is
    // on one row, with 240 left for the title)
    const last = P.regions[P.regions.length - 1];
    if (tb && h === 50 && P.regions.length - r0 === acts.length && x + W - (last.x + last.w + 16) >= 240) tx = last.x + last.w + 16;
    if (tx >= 0) { ctx.font = vfont(22, 700); ctx.fillStyle = VC.ink; ctx.textBaseline = 'middle'; ctx.fillText(fitText(ctx, tb.title, x + W - tx), tx, y + 4 + 26); ctx.textBaseline = 'top'; }
    y += h + 16;
  }
  if (tb && y + (tx >= 0 ? 30 : 60) <= bottom) {
    if (tx < 0) { ctx.font = vfont(22, 700); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, tb.title, W), x, y); y += 30; }
    const cw = [0.3, 0.16, 0.16, 0.16, 0.22];
    for (let i = 0; i < tb.rows.length && y + 26 <= bottom; i++) {
      let cx = x;
      ctx.font = vfont(20, i ? 400 : 700); ctx.fillStyle = i ? VC.ink : VC.muted;
      for (let j = 0; j < tb.rows[i].length; j++) { ctx.fillText(fitText(ctx, String(tb.rows[i][j]), cw[j] * W - 10), cx, y); cx += cw[j] * W; }
      y += 26;
    }
  }
}
// (the live line on the headset's main panel: painted with the card, then painted again over the card's own background and
// sent alone once a second, livePatch, a strip of some 1024 x 100, never the whole card; a line that now wraps to another
// number of lines has the whole card drawn again. Not while the scene measures a cut or the bench holds the page: their
// frames are being counted. Protein crowds' readPatch, the same way)
const LVP = { t: 0, cv: null };
function liveBlock(P, x, y, W) {
  P.lvN = (P.nd || 0) + 1;
  P.ctx.font = vfont(21, 400);
  const n = Math.min(3, wrapLines(P.ctx, liveLine(), W).length);
  P.lv = { x, y, W, n };
  return textBlock(P.ctx, liveLine(), x, y, W, 21, 29, VC.ink, 400, 3);
}
function livePatch() {
  const P = XR.main, now = performance.now(), s = GL.sets[X.scene];
  if (!P || !P.ctx || APP.mode !== 'explore' || !P.lv || P.lvN !== P.nd || now - LVP.t < 1000) return;
  if (s && s.busy && s.busy()) return;
  if (HOST.bench && HOST.bench.hold && HOST.bench.hold()) return;
  if (P.want === false && !(!HOST.collab.mirroring || HOST.collab.mirroring())) return;   // (not drawn now: panelTick's own rule)
  LVP.t = now;
  const ctx = P.ctx, b = P.lv, line = liveLine();
  ctx.font = vfont(21, 400);
  if (Math.min(3, wrapLines(ctx, line, b.W).length) !== b.n) { P.last = null; return; }
  const x0 = Math.max(0, Math.floor(b.x - 4)), x1 = Math.min(P.w, Math.ceil(b.x + b.W + 4)), y0 = Math.max(0, Math.floor(b.y - 3)), y1 = Math.min(P.h, Math.ceil(b.y + b.n * 29 + 3));
  if (x1 <= x0 || y1 <= y0) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
  rr(ctx, 0, 0, P.w, P.h, 26); ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; ctx.fill();   // (panelPaint's background)
  textBlock(ctx, line, b.x, b.y, b.W, 21, 29, VC.ink, 400, 3);
  ctx.restore();
  const cv = LVP.cv = LVP.cv || document.createElement('canvas');
  if (cv.width !== x1 - x0 || cv.height !== y1 - y0) { cv.width = x1 - x0; cv.height = y1 - y0; }
  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(P.cv, x0, y0, cv.width, cv.height, 0, 0, cv.width, cv.height);
  panelPatch(P, cv, x0, y0);
}

//#use sigFoot drawFoot drawFootX
