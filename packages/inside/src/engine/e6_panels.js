//#extend film -drawFootX -drawExplorePane -sigMainX -drawMain
// The explorer's strip (PANES.bar, e4_explore.js) is the panel's foot in a headset: drawn from its rows, as the page's is.
// (it is the lower end of the card: its board is drawn anew without the round upper corners, and what lies under its buttons is cut off)
const FOOT9 = 124; function drawFootX(ctx, P) { if (!P.low) footCut(P); ctx.clearRect(0, 0, P.w, P.h); const alone = xrPanels() !== 'shown'; rr(ctx, 0, alone ? 0 : -40, P.w, FOOT9 + (alone ? 0 : 40), 26); ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; ctx.fill(); drawPane('bar', ctx, P, 46, alone ? 14 : 8, P.w - 92, P.h); }
function footCut(P) { P.low = true; const g = P.mesh.geometry, s = 1 - FOOT9 / P.h, h = g.parameters.height, a = g.attributes.position, u = g.attributes.uv; for (const i of [2, 3]) { a.setY(i, -h / 2 + h * s); u.setY(i, s); } a.needsUpdate = u.needsUpdate = true; if (P.back) { P.back.mesh.scale.y = 1 - s; P.back.mesh.position.y = h * s / 2; } if (P.first) P.first(); }
// what the panel and its foot show, as a line each (BODY.told: engine/e4_explore.js, bodyMove, which keeps both still on a ride): they are painted and sent to the card again only when it changes. What follows \u0001 is
// the title alone: only its band (XR.main.tick) is sent, so a move by hand costs no whole panel
const sigMainX = () => ['x', audioLabel(), xrSig(), BODY.told, HAND.speed, BODY.sheet, BODY.knows, BODY.figure, !!BODY.flash, '\u0001' + BODY.head].join('|'), sigFootX = () => BODY.told + '|' + BODY.sheet + '|' + xrPanels();
// in place of Replay story
const xrModeBtn = story => (story ? null : [T('x.again'), 170]);
// the main panel as the engine draws it (drawMain), its row of buttons larger: letters of a good degree, buttons over two degrees high; the story's name only where they leave room for it. Its foot hangs on it without a seam (footCut), one board of the two
// (the card is no taller than what it says, and what it says stands at its lower end: the button for what comes next keeps its place from card to card, under the ray that pressed it, and what is over the card is free. Its picture stays as large as it was, clear above that: panelCut)
function drawMain(ctx, P) {
  const story = APP.mode === 'story', top = story || XR.stories ? 0 : Math.max(0, P.h - LOW9 - HEAD9 - exploreFit(P)[1]); panelCut(P, top); if (!story) { ctx.clearRect(0, 0, P.w, P.h); rr(ctx, 0, top, P.w, P.h - top + 40, 26); ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; ctx.fill(); }
  let x = P.w - 36; const HB = [], hb = (id, label, fn, o = {}) => { HB.push({ id, label, act: () => { BODY.knows = true; fn(); }, on: o.on }); };
  if (AUD && AUD.state !== 'none') hb('sound', audioLabel(), () => audioToggle(), { on: AUD.on() });
  if (!HOST.anchor.on) hb('recenter', 'Recenter', xrRecenterAsk);
  if (!(HOST.room && HOST.room.placing()) && !xrRoomOnly()) { if (xrHomeOK()) hb('stories', 'Stories', () => { XR.stories = true; XR.kbd.open = false; APP.playing = false; }); }
  else if (xrAllHere() && !XR.stories && xrHomeOK()) hb('stories', 'Stories', () => HOST.room.allBack(), 130);   // (130, the engine's width: the line is every story's; here the word sets the width)
  if (!XR.stories && !story) hb('mode', xrModeBtn(story)[0], () => APP.enterStory(0));
  { let px = 44, w; const wide = () => w.reduce((s, v) => s + v + 12, -12); do { px -= 2; setFont(ctx, vfont(px, 700)); w = HB.map(b => Math.round(textW(ctx, b.label)) + 36); } while (px > 28 && wide() > P.w - 72); HB.forEach((b, i) => { x -= w[i]; tileB(ctx, P, b, x, top + 18, w[i], 78, px); x -= 12; }); }
  if (x > 250) fitTitle(ctx, XR_TITLE, 40, top + 34, x - 40, 40, 46, VC.ink, 700, 30);
  ctx.fillStyle = VC.line; ctx.fillRect(36, top + 110, P.w - 72, 2); if (XR.stories) drawStoriesPane(ctx, P, 44, 136, P.w - 88); else if (story) drawStoryPane(ctx, P, 44, 136, P.w - 88); else drawExplorePane(ctx, P, 40, top + HEAD9 - 6, P.w - 80);
}
// a panel's mesh without the first `top` rows of its picture: neither seen there nor met by a ray (its back as well)
function panelCut(P, top) {
  if (P.cut === top) return; P.cut = top; const g = P.mesh.geometry, s = top / P.h, h = g.parameters.height, a = g.attributes.position, u = g.attributes.uv; for (const i of [0, 1]) { a.setY(i, h / 2 - h * s); u.setY(i, 1 - s); } a.needsUpdate = u.needsUpdate = true; P.mesh.userData.cut = s; if (P.back) { P.back.mesh.scale.y = Math.max(.01, 1 - s); P.back.mesh.position.y = -h * s / 2; } if (P.first) P.first();
}
// What a board hides is not worked out. The boards are drawn last, over everything, and let 3 % of it through: a tenth of the picture was lit, pixel by pixel, for nothing (.05 to .07 of the chip on a Quest 3, at every place). So before all else each board's own shape,
// without its round corners, goes into the depth alone, at the near end of it (depthRange: no material of its own, and nothing that stands nearer than the board comes through it either). r: how round its corners are, as a share of its breadth
function panelFirst(P, r = 26 / 1024) {
  const a = new THREE.BufferAttribute(new Float32Array(24), 3), g = new THREE.BufferGeometry(), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth, blending: THREE.NoBlending, fog: false })); g.setAttribute('position', a); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7]);
  P.first = () => { const p = P.mesh.geometry.attributes.position; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < p.count; i++) { x0 = Math.min(x0, p.getX(i)); x1 = Math.max(x1, p.getX(i)); y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); } const w = x1 - x0, e = w * .003, c = w * r; x0 += e; x1 -= e; y0 += e; y1 -= e; const on = y1 - y0 > 2 * c; m.scale.setScalar(on ? 1 : 0);
    [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]].forEach((v, i) => a.setXY(i, v[0], v[1])); a.needsUpdate = true; };
  m.name = 'what a board hides'; m.renderOrder = -1e4; m.frustumCulled = false; m.raycast = () => {}; m.onBeforeRender = R => R.getContext().depthRange(0, 0); m.onAfterRender = R => R.getContext().depthRange(0, 1); P.first(); P.mesh.add(m);
}
// one pane, so no strip of tabs over it. How tall it is: all its rows are laid out once where nobody sees it (exploreFit: [which of FITS_AT, how many rows of pixels]), and while they are longer than a card may be (TALL: it ends under your eyes) first the small print goes, which stands
// behind Sources too (LAID.bare), then all but the first two sentences and all but the first (LAID.cut, 1 and 2: Read on has them), and last the words are set a little smaller (LAID.z). A network's card has two sentences from the start, for it has more to press. What was found is kept: a panel says the same again and again
// (how far the lowest still passes the edge, over: test-cards.mjs asks it at every stop of every way)
const LOW9 = 14, HEAD9 = 128, TALL = 1130, FITS_AT = [[1, false, 0], [1, true, 0], [1, true, 1], [1, true, 2], [.94, true, 2], [.88, true, 2], [.82, true, 2], [.76, true, 2], [.70, true, 2]], FITTED = new Map(); let BLANK = null; drawExplorePane.over = 0; drawExplorePane.at = 0;
function exploreFit(P) {
  const most = (BODY.sheet ? P.h : Math.min(P.h, TALL)) - LOW9 - HEAD9, W = P.w - 92, is = sigMainX().split('\u0001')[0]; let f = FITTED.get(is);
  if (!f) {
    let k, b; if (!BLANK) { const c = document.createElement('canvas'); c.width = c.height = 4; BLANK = c.getContext('2d'); BLANK.textBaseline = 'top'; } const D = { w: P.w, h: P.h, regions: [], hover: null }, R = paneRows(X.tab).filter(r => r.draw && r.only !== 'page' && !(r.when && !r.when()));
    for (k = X.net && !NETSHOW.off && !BODY.sheet ? 2 : 0; k < FITS_AT.length; k++) { [LAID.z, LAID.bare, LAID.cut] = FITS_AT[k]; b = 0; LAID.gap = 0; for (const r of R) { D.regions.length = 0; b += r.draw(BLANK, D, 46, b, W) + (LAID.gap = r.gap || 0); } b -= LAID.gap; if (b <= most) break; } LAID.z = 1; LAID.bare = false; LAID.cut = 0; f = [Math.min(k, FITS_AT.length - 1), Math.min(b, most), Math.max(0, b - most)]; if (FITTED.size > 60) FITTED.clear(); FITTED.set(is, f);
  }
  drawExplorePane.at = f[0]; drawExplorePane.over = f[2]; return f;
}
function drawExplorePane(ctx, P, x, y, W) { [LAID.z, LAID.bare, LAID.cut] = FITS_AT[exploreFit(P)[0]]; drawTabPane(ctx, P, x + 6, y + 6, W - 12, P.h - LOW9); LAID.z = 1; LAID.bare = false; LAID.cut = 0; }
// the scene is all round one here, and grows as one goes in: nothing of it ever stands before the panels, whatever the cards setting says (each says it is as that setting has it, so the shared panelDepth leaves it alone)
// (what a hand points at is lit by a small picture laid over that button, sets/ladder.js: the panel itself hears nothing of it, so passing over its buttons costs no panel drawn anew, 11 to 21 ms each on the Quest 3)
// (and both lean back as a lectern does, square to the eyes that look down on them: LEAN, engine/e5_xr.js)
function panelsOver() { XR.main.tick = [40, 118, 944, 140]; { const f = XR.foot.mesh.position, y = -(XR.main.mesh.geometry.parameters.height + XR.foot.mesh.geometry.parameters.height) / 2; f.set(0, y * Math.cos(LEAN), -y * Math.sin(LEAN)); XR.main.mesh.rotation.x = XR.foot.mesh.rotation.x = -LEAN; } for (const P of [XR.main, XR.foot]) { P.lit = null; P.hover = null; Object.defineProperty(P, 'hover', { configurable: true, get: () => null, set(v) { P.lit = v; } }); panelDepth(P, false); Object.defineProperty(P, 'inScene', { get: () => XR.cm === 'fixed', set() {} }); panelFirst(P); } }
