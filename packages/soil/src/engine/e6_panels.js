//#use @panel
const sigMainS = () => '';
// explore mode in the main panel's signature (sigMain): the tab, the scene, the controls and XDEF's fields (the part),
// then what the panes show beyond them: whether a headset session is on
function sigMainXS() { return [XR.on]; }
//#use sigMainX
const XR_HERE = 'soil';
const XR_TITLE = 'Holding on to nitrogen';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use xrLandingClose drawStoriesPane
//#use xrHint drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js); the Scenes tab
// (and a tab PANES does not describe) the shared one
function drawTabPane(ctx, P, x, y, W, bottom) { if (PANES[X.tab]) drawPane(X.tab, ctx, P, x, y, W, bottom); else drawScenesPane(ctx, P, x, y, W, bottom); }
//#use drawPane flow head~2 vSlider stats~2 numRow
// the headset's half of PANES' own rows (e4_explore.js): the nitrifiers' rows, each in two lines (its name and shares, the
// lines' shares under them), as far as room is left
function drawGuilds(ctx, P, x, y, W, bottom) {
  const y0 = y;
  ctx.font = vfont(21);
  for (const [n, v, more] of guildRows()) {
    if (y + 60 > bottom) break;
    ctx.font = vfont(22, 700); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, n, W * 0.48), x, y);
    ctx.font = vfont(22); ctx.fillText(v, x + W * 0.5, y);
    ctx.font = vfont(19); ctx.fillStyle = VC.muted; ctx.fillText(more, x + W * 0.5, y + 27);
    y += 58;
  }
  return y + 8 - y0;
}
// a pick in words (the field's group of plots, a kind): its name in px and col with None beside it, then its numbers; its
// height with the gap after it
function drawPicked(ctx, P, x, y, W, name, px, col, id, fn, rows, gap) {
  const h = textBlock(ctx, name, x, y, W - 140, px, 34, col, 700, 1) + 4;
  vButton(ctx, P, id, x + W - 120, y + h - 44, 120, 40, 'None', fn, { px: 20, r: 6 });
  return h + stats(ctx, x, y + h, W, rows) + gap;
}
//#use drawScenesPane sigFoot drawFoot drawFootX
