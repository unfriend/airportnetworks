//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
// the story's own part of the main panel's signature (sigMain): '' (nothing beyond the chapter and its lines)
const sigMainS = () => '';
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes). The
// read-out's live figures (readLine, cullLine: frame rate, ms) change every frame: they are left out (v235: a tick once a
// second; v236: not even that), and readPatch paints and sends only their block, once a second
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.scene, JSON.stringify(X.ctl), whatLine(), !!(api('crowds').held && api('crowds').held())].join('|');
}
// (v236) the read-out's block on the headset's main panel: its lines painted again over the card's own background and
// sent alone (panelPatch, a strip of some 1024 x 130), not the whole card painted and uploaded (1.2 MP: a missed frame
// each second in a headset). Its blocks are those the card's last full paint drew (readBlock); a block that now wraps to
// another number of lines has the whole card drawn again (the rows under it move)
const RDP = { t: 0, cv: null };
function readBlock(P, f, x, y, W, px, lh, col, max) {
  if (P.rdN !== (P.nd || 0) + 1) { P.rdN = (P.nd || 0) + 1; P.rd = []; }
  P.ctx.font = vfont(px, 400);
  const n = Math.min(max, wrapLines(P.ctx, f(), W).length);
  P.rd.push({ f, x, y, W, px, lh, col, max, n });
  return textBlock(P.ctx, f(), x, y, W, px, lh, col, 400, max);
}
function readPatch() {
  const P = XR.main, now = performance.now();
  if (!P || !P.ctx || APP.mode !== 'explore' || !P.rd || P.rdN !== P.nd || now - RDP.t < 1000) return;
  if (P.want === false && !(!HOST.collab.mirroring || HOST.collab.mirroring())) return;   // (not drawn now: panelTick's own rule)
  RDP.t = now;
  const ctx = P.ctx, B = P.rd;
  for (const b of B) { ctx.font = vfont(b.px, 400); if (Math.min(b.max, wrapLines(ctx, b.f(), b.W).length) !== b.n) { P.last = null; return; } }
  const x0 = Math.max(0, Math.floor(Math.min(...B.map(b => b.x)) - 4)), x1 = Math.min(P.w, Math.ceil(Math.max(...B.map(b => b.x + b.W)) + 4));
  const y0 = Math.max(0, Math.floor(Math.min(...B.map(b => b.y)) - 3)), y1 = Math.min(P.h, Math.ceil(Math.max(...B.map(b => b.y + b.n * b.lh)) + 3));
  if (x1 <= x0 || y1 <= y0) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
  rr(ctx, 0, 0, P.w, P.h, 26); ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; ctx.fill();   // (panelPaint's background)
  for (const b of B) textBlock(ctx, b.f(), b.x, b.y, b.W, b.px, b.lh, b.col, 400, b.max);
  ctx.restore();
  const cv = RDP.cv = RDP.cv || document.createElement('canvas');
  if (cv.width !== x1 - x0 || cv.height !== y1 - y0) { cv.width = x1 - x0; cv.height = y1 - y0; }
  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(P.cv, x0, y0, cv.width, cv.height, 0, 0, cv.width, cv.height);
  panelPatch(P, cv, x0, y0);
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title: story.json's
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).title || KEY;
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use XR_STORIES XR_LAND xrLandingSetup xrLandingCards xrLandingClose drawLandHead drawLandCard drawStoriesPane
//#use xrHint drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js
function drawTabPane(ctx, P, x, y, W, bottom) {
  ({ scenes: drawScenesPane, cull: drawCullPane }[X.tab] || drawScenesPane)(ctx, P, x, y, W, bottom);
}
//#use flow head~2 vSlider stats
// a tab's controls (ctlRows' twin): each a row, its name on the left and its options as chips beside it
function drawCtlRows(ctx, P, tab, x, y, W, bottom) {
  const L = 250;
  for (const c of ctlsOf(X.scene).filter(c => ctlShown(X.scene, c) && (c.tab === 'cull') === (tab === 'cull'))) {
    if (y + 52 > bottom) break;
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, c.label, L - 14), x, y + 14);
    y += flow(ctx, P, c.options.map(([v, n]) => ({ id: 'ctl:' + c.key + ':' + v, label: n, on: ctlValue(X.scene, c) === v, fn: () => setCtl(X.scene, c.key, v) })), x + L, y, W - L, bottom, { px: 22, h: 50 }) + 12;
  }
  return y;
}
// the balls: the read-out, what is in the scene and the controls (renderScenes' twin)
function drawScenesPane(ctx, P, x, y, W, bottom) {
  y += readBlock(P, readLine, x, y, W, 23, 31, VC.ink, 4) + 8;
  y += textBlock(ctx, whatLine(), x, y, W, 21, 29, VC.muted, 400, 3) + 14;
  drawCtlRows(ctx, P, 'scenes', x, y, W, bottom);
}
// the culling: what the tab is, the read-out, what each switch leaves out, the switches and Hold (renderCull's twin)
function drawCullPane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, CULL_INTRO, x, y, W, 21, 29, VC.muted, 400, 2) + 8;
  y += readBlock(P, readLine, x, y, W, 23, 31, VC.ink, 4) + 8;
  y += readBlock(P, cullLine, x, y, W, 21, 29, VC.muted, 4) + 14;
  y = drawCtlRows(ctx, P, 'cull', x, y, W, bottom);
  if (y + 52 > bottom) return;
  const held = !!(api('crowds').held && api('crowds').held());
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Hold the culling', x, y + 14);
  y += flow(ctx, P, [{ id: 'hold:1', label: 'Hold here', on: held, fn: () => setHold(true) }, { id: 'hold:0', label: 'Follow me', on: !held, fn: () => setHold(false) }], x + 250, y, W - 250, bottom, { px: 22, h: 50 }) + 12;
  if (y + 30 < bottom) textBlock(ctx, 'Held, the cells are judged from where you were: walk or turn away and see what is left out. Yours alone.', x, y, W, 21, 29, VC.muted, 400, 2);
}

//#use sigFoot drawFoot drawFootX
