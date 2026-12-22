//#use @panel
// the story's own part of the main panel's signature (sigMain): the band's name and size at its foot (xrHint: it
// changes about 12 times a story, never each frame)
const sigMainS = () => xrHint();
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, diveBandAtZ(X.ze).key, xrHint()].join('|');
}
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
// under the story, the band that leads and its size (src/SPEC.md, section 6, "Canvas twin"): nothing that changes each
// frame or second is on any card (in a shared room the room's own hint takes its place there: drawMain)
const ZHINT = {}, xrHint = () => { const b = diveBandAtZ(DIVE.z); return ZHINT[b.key] || (ZHINT[b.key] = `${b.name}: ${diveSize(Math.pow(10, (b.z0 + b.z1) / 2))} across`); };
// the main panel is the engine's drawMain; under the story it draws the hint
//#use drawMain
function drawMainFoot(ctx, P, story) {
  if (!story) return;
  ctx.fillStyle = VC.line; ctx.fillRect(36, P.h - 96, P.w - 72, 2);
  textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : xrHint(), 44, P.h - 74, P.w - 88, 22, 30, VC.faint);
}

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js
function drawTabPane(ctx, P, x, y, W, bottom) {
  ({ scenes: drawScenesPane }[X.tab] || drawScenesPane)(ctx, P, x, y, W, bottom);
}
//#use flow head~2 vSlider stats
// out and in, a button a band (renderZoom's twin; the slider is the page's: in a headset, the ladder's bead; and the
// camera's effects are the page's alone, renderLens: a headset draws none)
function drawScenesPane(ctx, P, x, y, W, bottom) {
  const bw = (W - 12) / 2, b = diveBandAtZ(X.ze);
  vButton(ctx, P, 'z:out', x, y, bw, 52, '↑ Out to the Earth', () => { diveTarget(Z_TOP); renderAll(); }, { px: 22 });
  vButton(ctx, P, 'z:in', x + bw + 12, y, bw, 52, '↓ In to the helix', () => { diveTarget(Z_BOT); renderAll(); }, { px: 22 });
  y += 68;
  y += flow(ctx, P, DIVE_BANDS.map(c => ({ id: 'band:' + c.key, label: c.name, on: c === b, fn: () => { diveTarget((c.z0 + c.z1) / 2); renderAll(); } })), x, y, W, bottom, { px: 21, h: 50 }) + 16;
  if (y + 40 < bottom) textBlock(ctx, xrHint(), x, Math.max(y, bottom - 40), W, 22, 30, VC.faint, 400, 1);
}

//#use sigFoot drawFoot drawFootX
