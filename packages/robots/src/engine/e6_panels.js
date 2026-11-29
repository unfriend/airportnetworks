//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
// (v236) the gang's live numbers (the story's data-live, explore's liveLine) are not in the signatures: each change
// painted and uploaded the whole card (1.2 MP, 1 to 3 times a second, a missed frame each in a headset). livePatch
// paints and sends only their blocks, at most once a second
const sigMainS = () => (canCapture() ? roomLine() : '');   // (the room line)
// explore mode in the main panel's signature (sigMain)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.scene, JSON.stringify(X.ctl[X.scene] || {}), roomLine(), canCapture()].join('|');
}
// the live numbers as the panel shows them (updateLive keeps the story's elements' each frame)
const liveSig = () => (APP.mode === 'story' ? liveEls.map(L => L.v).join(';') : liveLine());
// a live block's rows, as a full paint of the card (or livePatch's own) drew them: P.lb, from the paint counted by P.lbN
function liveBlock(P, y0, y1) {
  if (P.lbN !== (P.nd || 0)) { P.lbN = P.nd || 0; P.lb = []; P.lv = liveSig(); }
  P.lb.push([y0, y1]);
}
// the blocks painted again over the card's own background, clipped to them (every drawing call runs, so they are what
// a full paint makes there, but for a few edge pixels of a shape the clip cuts through), and sent alone (panelSend); a block that now takes another number of rows
// has the whole card drawn again (the rows under it move). The rest of what the paint finds (P.fb, P.regions) stays the
// last full paint's, so its fades and buttons go on as panelTick knows them
const LVP = { t: 0 };
function livePatch() {
  const P = XR.main, now = performance.now();
  if (!P || !P.cx || !P.nd || P.lbN !== P.nd - 1 || !(P.lb && P.lb.length) || now - LVP.t < 1000) return;
  if (P.want === false && !(!HOST.collab.mirroring || HOST.collab.mirroring())) return;   // (not drawn now: panelTick's own rule)
  if (liveSig() === P.lv) return;
  LVP.t = now;
  const was = P.lb.map(b => b.join()).join('|'), fb = P.fb, rg = P.regions, R = [];
  for (const [y0, y1] of P.lb) {
    const a = Math.max(26, Math.floor(y0 - FADE.pad)), b = Math.min(P.h - 26, Math.ceil(y1 + FADE.pad)), last = R[R.length - 1];   // (clear of the rounded corners, whose edge a clipped paint smooths a little differently)
    if (b <= a) continue;
    if (last && a <= last[1] + last[3]) last[3] = Math.max(last[3], b - last[1]); else R.push([0, a, P.w, b - a]);
  }
  const ctx = P.ctx;
  P.lbN = -1; P.lb = null;   // (the paint below records the blocks again)
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath(); for (const r of R) ctx.rect(r[0], r[1], r[2], r[3]); ctx.clip();
  ctx.clearRect(0, 0, P.w, P.h);
  ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  P.regions = [];
  panelPaint(ctx, P);
  ctx.restore();
  P.fb = fb; P.regions = rg; P.lbN = P.nd - 1;
  if (!P.lb || P.lb.map(b => b.join()).join('|') !== was) { P.last = null; return; }   // (wrapped anew: the whole card, next tick)
  panelSend(P, R);
}
const XR_HERE = 'robots';
const XR_TITLE = 'Robot gang';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 3, XR_STEP_COL = 'var(--amber)';
//#use XR_STORIES XR_LAND xrLandingSetup xrLandingCards xrLandingClose drawLandHead drawLandCard drawStoriesPane
//#use drawMain
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons, or point at the floor to spill crumbs. Anchored: to move the panel, use Place again in the menu.' : 'Trigger (or pinch): use buttons, or point at the floor to spill crumbs. Grip: ' + (XR.free ? 'move and turn' : 'move') + ' this panel.');

//#use STY storyOpacity FADEB
function drawStoryPane(ctx, P, x, y, W) {
  const it = ST.items.find(i => i.ch === curCh) || ST.items[0];
  P.fb = [];   // (each element's band of rows and the fades it follows: panelFade)
  for (const el of it.sec.children) {
    const b = FADEB = { y0: y, y1: y, d: [] }; y = drawStoryEl(ctx, P, el, x, y, W, 1); b.y1 = y; P.fb.push(b);
    if (el.querySelector('[data-live]')) liveBlock(P, b.y0, b.y1);   // (a line with the gang's live numbers: livePatch)
  }
  FADEB = null;
  ctx.globalAlpha = 1;
  // a virtual room stands in for yours: say so, and offer the headset's room setup (where there is space for it)
  if (canCapture() && y + 150 < P.h - 110) {
    y += 10 + textBlock(ctx, roomLine(), x, y + 10, W, 24, 33, VC.amber, 400, 2) + 10;
    vButton(ctx, P, 'room:setup', x, y, 320, 56, 'Set up your room', roomCapture, { px: 24 });
  }
}
//#use drawStoryEl


// explore: the gang's pane, mirroring the HTML one (no view control: in a headset you look about yourself),
// with what the headset found of your room
function drawExplorePane(ctx, P, x, y, W) {
  const sc = SCENES[0], s = GL.sets.robots;
  ctx.font = vfont(30, 700); ctx.fillStyle = VC.ink; ctx.fillText(sc[1], x, y);
  y += 50;
  y += textBlock(ctx, 'Robot vacuums on your floor. Point at the floor and pull the trigger to spill crumbs there.', x, y, W, 25, 35, VC.muted, 400, 3) + 14;
  const rl = roomLine();
  if (rl) y += textBlock(ctx, rl, x, y, W, 24, 33, XRR.kind === 'real' ? VC.green : VC.amber, 400, 2) + 10;
  if (canCapture()) { vButton(ctx, P, 'room:setup', x, y, 320, 56, 'Set up your room', roomCapture, { px: 24 }); y += 72; }
  y += 6;
  const bottom = P.h - 34;
  for (const c of s.controls || []) {
    if (c.key === 'view') continue;   // in a headset you look around yourself
    if (y + 110 > bottom) break;
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(c.label, x, y);
    y += 36;
    let bx = x, by = y;
    ctx.font = vfont(24);
    for (const [v, n] of c.options) {
      const w = Math.max(110, ctx.measureText(n).width + 40);
      if (bx + w > x + W) { bx = x; by += 66; }
      vButton(ctx, P, 'ctl:' + c.key + ':' + v, bx, by, w, 56, n, () => setCtl(X.scene, c.key, v), { on: ctlValue(X.scene, c) === v, px: 24 });
      bx += w + 10;
    }
    y = by + 80;
  }
  if (y + 60 < bottom) {
    vButton(ctx, P, 'crumbs', x, y, 280, 60, 'Spill crumbs', spillCrumbs, { px: 24, primary: true });
    vButton(ctx, P, 'dust', x + 296, y, 240, 60, 'Dust again', dustAgain, { px: 24 });
    y += 84;
  }
  if (y + 30 < bottom) { liveBlock(P, y, y + 33); textBlock(ctx, liveLine(), x, y, W, 24, 33, VC.ink, 400, 1); }   // (livePatch)
}
//#use sigFoot~2
//#use drawFoot
// explore mode's footer (drawFoot)
function drawFootX(ctx, P) {
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('The gang stays for as long as you do.', 28, 58);
}


// ------------------------------------------------------------- narration --
