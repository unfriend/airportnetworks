//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
// the story's own part of the main panel's signature (sigMain): the scale read-out at its foot (xrHint)
const sigMainS = () => xrHint();
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.scene, JSON.stringify(X.ctl), xrHint()].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title: story.json's
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).title || KEY;
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use XR_STORIES XR_LAND xrLandingSetup xrLandingCards xrLandingClose drawLandHead drawLandCard drawStoriesPane
// under the story, the scale read-out (src/SPEC.md, "The read-out"): the stop that leads, its size and its count (in a
// shared room the room's own hint takes its place there: drawMain; the thread's label shows it in the scene as well)
const ZHINT = {}, xrHint = () => { const k = ZOOM.now.stop; return ZHINT[k] || (ZHINT[k] = (r => `${r[0]}: ${r[1]} · ${r[2]}`)(zoomReadout(k))); };
//#use drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js
function drawTabPane(ctx, P, x, y, W, bottom) {
  ({ scenes: drawScenesPane }[X.tab] || drawScenesPane)(ctx, P, x, y, W, bottom);
}
//#use flow head~2 vSlider stats
// the stops (out and in along the thread, then all of them), the read-out, the chosen stop's own controls (renderScenes'
// twin)
function drawScenesPane(ctx, P, x, y, W, bottom) {
  const up = zoomUp(X.scene), down = zoomDown(X.scene), bw = (W - 12) / 2;
  if (up) vButton(ctx, P, 'up:' + up, x, y, bw, 52, '↑ Out: ' + SCENE_SHORT[up], () => openScene(up), { px: 22 });
  if (down) vButton(ctx, P, 'down:' + down, x + bw + 12, y, bw, 52, '↓ In: ' + SCENE_SHORT[down], () => openScene(down), { px: 22 });
  y += 68;
  y += flow(ctx, P, SCENES.map(([k]) => ({ id: 'scene:' + k, label: SCENE_SHORT[k], on: X.scene === k, fn: () => openScene(k) })), x, y, W, bottom, { px: 21, h: 50 }) + 16;
  const sc = SCENES.find(s => s[0] === X.scene);
  y += textBlock(ctx, sc[2], x, y, W, 24, 33, VC.muted, 400, 3) + 16;
  for (const c of ctlsOf(X.scene).filter(c => ctlShown(X.scene, c))) {
    if (y + 110 > bottom) break;
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(c.label, x, y);
    y += 36;
    y += flow(ctx, P, c.options.map(([v, n]) => ({ id: 'ctl:' + c.key + ':' + v, label: n, on: ctlValue(X.scene, c) === v, fn: () => setCtl(X.scene, c.key, v) })), x, y, W, bottom, { px: 24, h: 56 }) + 24;
  }
  if (y + 40 < bottom) textBlock(ctx, xrHint(), x, Math.max(y, bottom - 40), W, 22, 30, VC.faint, 400, 1);
}

//#use sigFoot drawFoot drawFootX
