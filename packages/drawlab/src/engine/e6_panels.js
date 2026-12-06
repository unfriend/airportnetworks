//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
// the story's own part of the main panel's signature (sigMain): '' (nothing beyond the chapter and its lines)
const sigMainS = () => '';
// explore mode in the main panel's signature: everything its pane shows (drawn again only when this changes; no figure
// on it changes by itself from frame to frame, so the card is painted and sent only when a control or a scene's state does)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.scene, JSON.stringify(X.ctl), sayLine(), noteLine()].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title: story.json's
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).title || KEY;
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use xrLandingClose drawStoriesPane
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
  const sc = SCENES.find(s => s[0] === X.scene), cs = ctlsOf(X.scene).filter(c => ctlShown(X.scene, c));
  y = drawCtlRow(ctx, P, cs[0], x, y, W, bottom) + 4;
  y += textBlock(ctx, sc[2], x, y, W, 21, 29, VC.muted, 400, 3) + 8;
  y += textBlock(ctx, sayLine(), x, y, W, 23, 31, VC.ink, 700, 4) + 8;
  y += textBlock(ctx, noteLine(), x, y, W, 20, 27, VC.muted, 400, 3) + 14;
  for (const c of cs.slice(1)) { if (y + 52 > bottom) break; y = drawCtlRow(ctx, P, c, x, y, W, bottom); }
}

//#use sigFoot drawFoot drawFootX
