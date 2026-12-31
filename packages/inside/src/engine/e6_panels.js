//#extend film -drawFootX -drawExplorePane -sigMainX -drawMain
// The explorer's strip (PANES.bar, e4_explore.js) is the panel's foot in a headset: drawn from its rows, as the page's is.
//#use drawFootX~2
// what the panel and its foot show, as a line each (BODY.told: engine/e4_explore.js, bodyMove, which keeps both still on a ride): they are painted and sent to the card again only when it changes. What follows \u0001 is
// the title alone: only its band (XR.main.tick) is sent, so a move by hand costs no whole panel
const sigMainX = () => ['x', audioLabel(), xrSig(), BODY.told, HAND.speed, BODY.sheet, BODY.knows, '\u0001' + BODY.head].join('|'), sigFootX = () => BODY.told + '|' + BODY.sheet;
// in place of Replay story
const xrModeBtn = story => (story ? null : [T('x.again'), 170]);
// the main panel as the engine draws it (drawMain), its row of buttons larger: letters of .8 degrees, buttons nearly two degrees high
// (the card is no taller than what it says, and what it says stands at its lower end: the button for what comes next keeps its place from card to card, under the ray that pressed it, and what is over the card is free. Its picture stays as large as it was, clear above that: panelCut)
function drawMain(ctx, P) {
  const story = APP.mode === 'story', top = story || XR.stories ? 0 : Math.max(0, P.h - 24 - 126 - exploreFit(P)[1]); panelCut(P, top); if (top) { ctx.clearRect(0, 0, P.w, P.h); rr(ctx, 0, top, P.w, P.h - top, 26); ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; ctx.fill(); }
  let x = P.w - 36; const hb = (id, label, fn, o) => { setFont(ctx, vfont(30, 700)); const w = Math.round(textW(ctx, label)) + 38; x -= w; vButton(ctx, P, id, x, top + 20, w, 70, label, fn, { px: 30, r: 14, ...o }); x -= 10; };
  if (AUD && AUD.state !== 'none') hb('sound', audioLabel(), () => audioToggle(), { on: AUD.on() });
  if (!HOST.anchor.on) hb('recenter', 'Recenter', xrRecenterAsk);
  if (!(HOST.room && HOST.room.placing()) && !xrRoomOnly()) { if (xrHomeOK()) hb('stories', 'Stories', () => { XR.stories = true; XR.kbd.open = false; APP.playing = false; }); }
  else if (xrAllHere() && !XR.stories && xrHomeOK()) hb('stories', 'Stories', () => HOST.room.allBack(), 130);   // (130, the engine's width: the line is every story's; here the word sets the width)
  if (!XR.stories && !story) hb('mode', xrModeBtn(story)[0], () => APP.enterStory(0));
  if (x > 170) fitTitle(ctx, XR_TITLE, 40, top + 36, x - 40, 34, 40, VC.ink, 700, 24);
  ctx.fillStyle = VC.line; ctx.fillRect(36, top + 104, P.w - 72, 2); if (XR.stories) drawStoriesPane(ctx, P, 44, 136, P.w - 88); else if (story) drawStoryPane(ctx, P, 44, 136, P.w - 88); else drawExplorePane(ctx, P, 40, top + 120, P.w - 80);
}
// a panel's mesh without the first `top` rows of its picture: neither seen there nor met by a ray (its back as well)
function panelCut(P, top) {
  if (P.cut === top) return; P.cut = top; const g = P.mesh.geometry, s = top / P.h, h = g.parameters.height, a = g.attributes.position, u = g.attributes.uv; for (const i of [0, 1]) { a.setY(i, h / 2 - h * s); u.setY(i, 1 - s); } a.needsUpdate = u.needsUpdate = true; P.mesh.userData.cut = s; if (P.back) { P.back.mesh.scale.y = Math.max(.01, 1 - s); P.back.mesh.position.y = -h * s / 2; }
}
// one pane, so no strip of tabs over it. How tall it is: all its rows are laid out once where nobody sees it (exploreFit: [which of FITS_AT, how many rows of pixels]), and while they are longer than the panel the words are set a little smaller (LAID.z), and before they grow too small
// for one eye the small print goes, which stands behind Sources too (LAID.bare). What was found is kept: a panel says the same again and again
// (how far the lowest still passes the edge, over: test-cards.mjs asks it at every stop of every way)
const FITS_AT = [[1, false], [.94, false], [.94, true], [.88, true], [.83, true], [.78, true], [.73, true]], FITTED = new Map(); let BLANK = null; drawExplorePane.over = 0; drawExplorePane.at = 0;
function exploreFit(P) {
  const most = P.h - 24 - 126, W = P.w - 92, is = sigMainX().split('\u0001')[0]; let f = FITTED.get(is);
  if (!f) {
    let k, b; if (!BLANK) { const c = document.createElement('canvas'); c.width = c.height = 4; BLANK = c.getContext('2d'); BLANK.textBaseline = 'top'; } const D = { w: P.w, h: P.h, regions: [], hover: null }, R = paneRows(X.tab).filter(r => r.draw && r.only !== 'page' && !(r.when && !r.when()));
    for (k = 0; k < FITS_AT.length; k++) { [LAID.z, LAID.bare] = FITS_AT[k]; b = 0; LAID.gap = 0; for (const r of R) { D.regions.length = 0; b += r.draw(BLANK, D, 46, b, W) + (LAID.gap = r.gap || 0); } b -= LAID.gap; if (b <= most) break; } LAID.z = 1; LAID.bare = false; f = [Math.min(k, FITS_AT.length - 1), Math.min(b, most), Math.max(0, b - most)]; if (FITTED.size > 60) FITTED.clear(); FITTED.set(is, f);
  }
  drawExplorePane.at = f[0]; drawExplorePane.over = f[2]; return f;
}
function drawExplorePane(ctx, P, x, y, W) { [LAID.z, LAID.bare] = FITS_AT[exploreFit(P)[0]]; drawTabPane(ctx, P, x + 6, y + 6, W - 12, P.h - 24); LAID.z = 1; LAID.bare = false; }
// the scene is all round one here, and grows as one goes in: nothing of it ever stands before the panels, whatever the cards setting says (each says it is as that setting has it, so the shared panelDepth leaves it alone)
// (what a hand points at is lit by a small picture laid over that button, sets/ladder.js: the panel itself hears nothing of it, so passing over its buttons costs no panel drawn anew, 11 to 21 ms each on the Quest 3)
// (and both lean back as a lectern does, square to the eyes that look down on them: LEAN, engine/e5_xr.js)
function panelsOver() { XR.main.tick = [40, 118, 944, 132]; { const f = XR.foot.mesh.position, y = f.y; f.set(0, y * Math.cos(LEAN), -y * Math.sin(LEAN)); XR.main.mesh.rotation.x = XR.foot.mesh.rotation.x = -LEAN; } for (const P of [XR.main, XR.foot]) { P.lit = null; P.hover = null; Object.defineProperty(P, 'hover', { configurable: true, get: () => null, set(v) { P.lit = v; } }); panelDepth(P, false); Object.defineProperty(P, 'inScene', { get: () => XR.cm === 'fixed', set() {} }); } }
