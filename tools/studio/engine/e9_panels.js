//#from e6_panels

// (T4) the panels' colours are the shared VC (it adds violet and teal, which no pane of the studio names)
//#use VC
// (v289, slice T1) the text code (v254 to v257: vfont's strings, setFont, the widths and lines remembered, TXW, fitText by
// halving, fitTitle, textBlock, vButton) is the shared one now, in tools/engine/e6_panels.js, which every story takes too;
// its counts are TXW.stats (TXW.count on), no longer the profile's text: and wrap: lines
//#use vfont cssColor rr wrapLines textBlock fitText fitTitle vButton
//#use swatch makePanel panelDepth
// redraw only when what the panel shows has changed (texture uploads are not free): the shared panelTick since T3 (v291;
// tools/engine/e6_panels.js, with the stories and the home), which the studio tells how it has always done it: the look
// every tick, a light in the frame it is pointed at while the card is idle (PANEL_SIG_FIRST); its timelines' bars and the
// colour picker on their own strips while the look is unchanged (barsTick, pickersTick, read there); only the button
// pointed at before and now painted again, each on a canvas of its own, and sent (v136: HOVER_PATCH, HOVER_OWN; the
// bench's switch engine.hover can turn it off); the pane under an unchanged header (XR.main.head, e8_xr.js)
const PANEL_SIG_FIRST = 1, HOVER_PATCH = 1, HOVER_OWN = 1;
//#use panelTick
// text fades alone (v137): only the rows of the elements whose fade moved are sent (panelFade, the shared one since T3);
// the studio paints the card whole under a fade, so its bands may reach the card's edges (FADE_WHOLE: tools/engine/hooks.mjs)
const FADE_WHOLE = 1;
//#use FADE FADECV panelFade
// (T3) the rows sent alone (panelSend, with the pane's flag) and a part of a panel sent to its texture (panelPatch): the
// shared ones, tools/engine/e6_panels.js
//#use panelSend panelPatch
//#use panelPaint

// ------------------------------------------------------------ main panel --
//#use sigMain
// explore mode's part of the main card's signature (the shared sigMain asks it): not the item pointed at in the scene,
// nothing on the panel shows it (v136, it redrew the whole card as a ray moved between items)
function sigMainX() { return ['x', audioLabel(), xrSig(), PSIG.on ? PSIG.s : paneSig(), animSig(true), X.scroll[X.tab] || 0, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : ''].join('|'); }
// the intro's: nothing more than the shared signature holds
function sigMainS() { return ''; }
// (v254) the main card's header, explore mode only (else null: the whole card): what drawMain draws above its line at
// y 104 (the buttons, the scene's name, the card's colour), so a change below it is painted and sent alone (panelTick)
const HEAD_IDS = ['sound', 'recenter', 'stories', 'mode'];
function sigHead(P) {
  if (XR.stories || APP.mode === 'story') return null;
  return [AUD && AUD.state !== 'none' ? audioLabel() + AUD.on() : '-', HOST.anchor.on, !!(HOST.room && HOST.room.placing()), xrRoomOnly(), xrAllHere(), STU.scene, XR.clear, XR.fontOK, HEAD_IDS.includes(P.hover) ? P.hover : ''].join('|');
}
const XR_HERE = 'studio';
//#use xrLandingClose drawStoriesPane
//#use drawMain
// (the shared drawMain asks these) the card's name: the scene's, or 'Your own scenes' in the intro and with no scene
function xrTitle() { return APP.mode === 'story' || !STU.scene ? 'Your own scenes' : STU.scene; }
// the mode button's words and width: back to the intro, or on to the scene
const XR_MODE_BTN = [['Intro', 110], ['To the scene', 186]];
function xrModeBtn(story) { return XR_MODE_BTN[story ? 1 : 0]; }
// under the intro's pane, the line and what the hands do (in a shared room the room's word on the grip; anchored, nothing
// moves); nothing under explore mode
function drawMainFoot(ctx, P, story) {
  if (!story) return;
  ctx.fillStyle = VC.line; ctx.fillRect(36, P.h - 96, P.w - 72, 2);
  textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons. Grip: ' + (XR.free ? 'move and turn' : 'move') + ' this panel.', 44, P.h - 74, P.w - 88, 22, 30, VC.faint);
}

//#use STY storyOpacity FADEB drawStoryPane
// (T4, v290) one element of the intro on the panel: the shared drawStoryEl (the stories' one copy: it adds violet and teal,
// a paragraph's data-xr, a point's own colour and a grid's parts, none of which the intro has); its points as before, three
// lines at most in amber
const XR_STEP_LINES = 3, XR_STEP_COL = 'var(--amber)';
//#use drawStoryEl


// explore: the Scene, Add, Item and Items panes, drawn from the same blocks as the page's (paneBlocks), without the
// page's own (Download, Upload, the arrows, Convert to GLB, the Upload tab); a pane taller than the panel scrolls with Up and More,
// or a stick pushed up or down while pointing at it (stickScroll)
function drawExplorePane(ctx, P, x, y, W) {
  let bx = x;
  if (X.tab === 'upload') X.tab = 'scene';   // (Upload is the page's: a headset has no files to drop)
  if (X.tab === 'paint' && !PAINT.on) X.tab = 'scene';
  const tabs = TABS.filter(t => t[0] !== 'upload' && (t[0] !== 'paint' || PAINT.on)), tw = Math.min(220, Math.floor((W - 12 * (tabs.length - 1)) / tabs.length));   // (five tabs while paint mode is on: narrower)
  for (const [k, n] of tabs) { vButton(ctx, P, 'tab:' + k, bx, y, tw, 56, n, () => pickTab(k), { on: X.tab === k, px: tw < 200 ? 21 : 24 }); bx += tw + 12; }
  y += 76;
  const blocks = paneBlocks(X.tab).filter(b => !b.page);
  let bottom = P.h - 26, total = 0;
  const hs = blocks.map(b => drawBlock(ctx, P, b, x, 0, W, 0, 1e9, true));
  for (const h of hs) total += h;
  if (CPKX.reveal) {   // (a picker just opened: scrolled into view, its button above it)
    CPKX.reveal = false;
    let acc = 0;
    for (const b of blocks) { if (b.picker) { X.scroll[X.tab] = Math.max(0, acc - 90); break; } acc += drawBlock(ctx, P, b, x, 0, W, 0, 1e9, true); }
  }
  const more = total > bottom - y;
  if (more) bottom -= 72;
  P.paneEnd = more ? P.h : Math.min(P.h, Math.ceil(y + total + 16));   // (v254: where its content ends, its strokes' padding with it: panelTick)
  const max = Math.max(0, total - (bottom - y)), off = X.scroll[X.tab] = clamp(X.scroll[X.tab] || 0, 0, max);
  X.scrollMax[X.tab] = max; X.scrollView = bottom - y;   // (how far the sticks may scroll it: stickScroll)
  ctx.save(); ctx.beginPath(); ctx.rect(x - 10, y - 4, W + 20, bottom - y + 8); ctx.clip();
  let yy = y - off;
  // (v254) a hover's patch (panelHover, P.win: the rows it shows) draws only the blocks within reach of its rows, the rest
  // stepped over by their heights (each block draws within its own rows; 24 px spare for strokes and glyphs)
  blocks.forEach((b, k) => { yy += !P.win || (yy + hs[k] + 24 > P.win[0] && yy - 24 < P.win[1]) ? drawBlock(ctx, P, b, x, yy, W, y - 4, bottom + 4, false) : hs[k]; });
  ctx.restore();
  if (more) {
    const step = Math.round((bottom - y) * 0.8), go = d => { X.scroll[X.tab] = clamp(off + d, 0, max); };
    ctx.fillStyle = VC.line; ctx.fillRect(x, bottom + 8, W, 2);
    vButton(ctx, P, 'scroll:up', x + W - 380, bottom + 18, 180, 50, '▲ Up', off > 0 ? () => go(-step) : null, { px: 22, color: off > 0 ? VC.ink : VC.faint });
    vButton(ctx, P, 'scroll:down', x + W - 188, bottom + 18, 188, 50, '▼ More', off < max ? () => go(step) : null, { px: 22, color: off < max ? VC.ink : VC.faint });
    setFont(ctx, vfont(20)); ctx.fillStyle = VC.faint; ctx.fillText(`${Math.round(100 * (off + bottom - y) / total)} % of this pane`, x, bottom + 32);
  }
}
const BC = { muted: 'muted', faint: 'faint', amber: 'amber', red: 'red', green: 'green' };
// one block of a pane at y (dry: only its height); its buttons pressable only where they show (between top and bottom)
function drawBlock(ctx, P, b, x, y, W, top, bottom, dry) {
  const inView = (yy, h) => !dry && yy >= top && yy + h <= bottom;
  const text = (t, px, lh, col, wt, max) => {
    setFont(ctx, vfont(px, wt));
    const L = wrapLines(ctx, t, W);
    const n = max ? Math.min(max, L.length) : L.length;
    if (!dry) { ctx.fillStyle = col; L.slice(0, n).forEach((l, k) => { if (y + k * lh + lh > top && y + k * lh < bottom) ctx.fillText(k === n - 1 && n < L.length ? l + '…' : l, x, y + k * lh); }); }
    return n * lh;
  };
  if (b.h !== undefined) {
    let h = 0;
    if (b.sub) { setFont(ctx, vfont(20, 700)); if (!dry) { ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, b.sub.toUpperCase(), W), x, y); } h += 30; }
    setFont(ctx, vfont(44, 700));
    if (!dry) { ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, b.h, W), x, y + h); }
    return h + 62;
  }
  if (b.p !== undefined) return text(b.p, b.c === 'faint' ? 21 : 24, b.c === 'faint' ? 29 : 33, VC[BC[b.c]] || VC.ink, 400) + 12;
  if (b.code !== undefined) {
    setFont(ctx, '400 21px ui-monospace, Menlo, monospace');
    if (!dry) { rr(ctx, x, y, W, 44, 6); ctx.fillStyle = VC.chip; ctx.fill(); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, b.code, W - 24), x + 12, y + 11); }
    return 56;
  }
  if (b.kv) {
    let h = 0;
    for (const [k, v] of b.kv) {
      setFont(ctx, vfont(20));
      if (!dry && y + h > top && y + h < bottom) { ctx.fillStyle = VC.faint; ctx.fillText(k, x, y + h + 3); }
      setFont(ctx, vfont(22));
      const L = wrapLines(ctx, String(v), W - 190).slice(0, 4);
      if (!dry) { ctx.fillStyle = VC.ink; L.forEach((l, i) => { const yy = y + h + i * 30; if (yy > top && yy + 30 < bottom) ctx.fillText(l, x + 190, yy); }); }
      h += Math.max(1, L.length) * 30 + 6;
    }
    return h + 8;
  }
  // a timeline's bar (e6m_anim.js): pointed at and pressed or dragged with the trigger, it holds the timeline there, paused,
  // for everyone at the circle (animScrub); while it shows in full, its strip is drawn again on its own as it moves
  if (b.bar) {
    const bh = drawBar(ctx, P, b.bar, x, y, W, dry);
    if (!dry && bh && inView(y, BAR.h)) {
      const x0 = x + BAR.pad, x1 = x + W - BAR.pad, ch = b.bar.ch, S = animBar(ch);
      P.regions.push({ id: b.bar.id, x: x0 - 24, y, w: x1 - x0 + 48, h: BAR.h, drag: px => (ch === 'seq' ? seqScrub((px - x0) / (x1 - x0)) : animScrub(ch, (px - x0) / (x1 - x0))) });
      P.bars = (P.bars || []).concat({ x, y, w: W, ch, id: b.bar.id, q: barQ(S), at: 0 });
    }
    return bh;
  }
  if (b.picker) return drawPicker(ctx, P, b.picker, x, y, W, dry, inView(y, CPKX.h));   // (the colour picker's block: e7h_colour.js)
  let h = 0;
  if (b.label) { setFont(ctx, vfont(20, 700)); if (!dry && y > top && y + 28 < bottom) { ctx.fillStyle = VC.muted; ctx.fillText(b.label, x, y); } h += 32; }
  if (b.row) {
    let cx = x, cy = y + h;
    const bh = 54;
    for (const t of b.row.filter(q => !q.page)) {
      setFont(ctx, vfont(22, t.on || t.primary ? 700 : 400));
      const w = Math.min(W, Math.max(110, Math.ceil(textW(ctx, t.label)) + 40 + (t.sw ? 34 : 0)));
      if (cx + w > x + W && cx > x) { cx = x; cy += bh + 10; }
      if (!dry) {
        const live = inView(cy, bh) && !t.dis, color = t.dis ? VC.faint : t.col === 'red' ? VC.red : t.warn ? VC.amber : undefined;
        vButton(ctx, P, t.id, cx, cy, w, bh, t.sw ? '' : t.label, live ? () => act(t.act, t.v) : null, { on: t.on, primary: t.primary && !t.dis, px: 22, color });
        // (a colour's button: its swatch, then its name)
        if (t.sw) {
          swatch(ctx, cx + 14, cy + 15, 24, t.sw); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(232,238,248,0.55)'; ctx.stroke();
          setFont(ctx, vfont(22, t.on ? 700 : 400)); ctx.fillStyle = color || VC.ink; ctx.textBaseline = 'middle';
          ctx.fillText(fitText(ctx, t.label, w - 62), cx + 48, cy + bh / 2 + 1); ctx.textBaseline = 'top';
        }
      }
      cx += w + 10;
    }
    return h + (cy - (y + h)) + bh + 14;
  }
  // a group's heading in the Items pane (a press selects the group): its colour, its name, how many it holds
  if (b.gh) {
    const t = b.gh, hh = 60, gy = y + h;
    if (!dry && gy + hh > top && gy < bottom) {
      vButton(ctx, P, t.id, x, gy, W, hh, '', inView(gy, hh) && !t.dis ? () => act(t.act, t.v) : null, { on: t.on, r: 10 });
      if (t.sel) { rr(ctx, x + 1, gy + 1, W - 2, hh - 2, 10); ctx.lineWidth = 4; ctx.strokeStyle = VC.cyan; ctx.stroke(); }
      if (t.col) { ctx.fillStyle = t.col; ctx.fillRect(x + 8, gy + 12, 6, hh - 24); }
      setFont(ctx, vfont(19)); const sw = Math.min(W * 0.4, textW(ctx, t.sub || ''));
      ctx.fillStyle = VC.muted; ctx.textAlign = 'right'; ctx.fillText(fitText(ctx, t.sub || '', W * 0.4), x + W - 18, gy + 20); ctx.textAlign = 'left';
      setFont(ctx, vfont(25, 700)); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, t.label + (t.lock ? '  🔒' : ''), W - sw - 70), x + 26, gy + 17);
    }
    return h + hh + 12;
  }
  // the Add pane's models and the Items pane's items: three cards a row, each its picture (fetched only once it is drawn:
  // e7e_pics.js), a tile drawn for what has no file, or a plain tile with the model's kind, its name and its lines; the
  // pane's Up and More page through them
  if (b.grid && b.grid.some(t => t.item)) return h + drawItemCards(ctx, P, b.grid, x, y + h, W, top, bottom, dry, inView);
  if (b.grid) {
    const cols = 3, gap = 14, cw = Math.floor((W - gap * (cols - 1)) / cols), ph = cw - 16, ch = ph + 98;
    b.grid.forEach((t, i) => {
      const cx = x + (i % cols) * (cw + gap), cy = y + h + Math.floor(i / cols) * (ch + gap);
      if (dry || cy + ch <= top || cy >= bottom) return;
      const live = inView(cy, ch) && !t.dis;
      if (t.dis) ctx.globalAlpha = 0.45;
      vButton(ctx, P, t.id, cx, cy, cw, ch, '', live ? () => act(t.act, t.v) : null, { on: t.on, r: 10 });
      const px = cx + 8, py = cy + 8, pic = cardPic(t);
      ctx.save(); rr(ctx, px, py, ph, ph, 7); ctx.fillStyle = '#0b1322'; ctx.fill(); ctx.clip();
      if (pic && pic.img) ctx.drawImage(pic.img, px, py, ph, ph);
      else { setFont(ctx, vfont(34, 700)); ctx.fillStyle = VC.faint; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.kind || '', px + ph / 2, py + ph / 2); }
      ctx.restore(); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      setFont(ctx, vfont(22, 700)); ctx.fillStyle = t.dis ? VC.faint : VC.ink; ctx.fillText(fitText(ctx, t.label + (t.warn ? '  ⚠' : ''), cw - 20), cx + 10, py + ph + 10);
      setFont(ctx, vfont(18)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, t.sub || '', cw - 20), cx + 10, py + ph + 40);
      if (t.sub2) { ctx.fillStyle = VC.faint; ctx.fillText(fitText(ctx, t.sub2, cw - 20), cx + 10, py + ph + 64); }
      ctx.globalAlpha = 1;
    });
    return h + Math.ceil(b.grid.length / cols) * (ch + gap) + 4;
  }
  if (b.list) {
    const rh = 58;
    for (const t of b.list) {
      const ry = y + h;
      if (!dry && ry + rh > top && ry < bottom) {
        const live = inView(ry, rh) && !t.dis, w = W;
        vButton(ctx, P, t.id, x, ry, w, rh - 6, '', live ? () => act(t.act, t.v) : null, { on: t.on, r: 8 });
        if (t.col) { ctx.fillStyle = t.col; ctx.fillRect(x + 4, ry + 8, 5, rh - 22); }
        setFont(ctx, vfont(23, t.on ? 700 : 400)); ctx.fillStyle = t.dis ? VC.faint : VC.ink;
        const sub = t.sub || '';
        ctx.fillText(fitText(ctx, t.label + (t.warn ? '  ⚠' : ''), w * 0.6 - 24), x + 20, ry + 14);
        setFont(ctx, vfont(19)); ctx.fillStyle = VC.muted; ctx.textAlign = 'right'; ctx.fillText(fitText(ctx, sub, w * 0.4 - 16), x + W - 14, ry + 17); ctx.textAlign = 'left';
      }
      h += rh;
    }
    return h + 10;
  }
  return 0;
}
// the Items pane's cards (paneBlocks' itemCard): three a row as the Add pane's, a row as tall as its tallest card. The face
// (its picture or tile, marks, name and lines) selects it, or picking picks it; under it its cut-outs' tags and, with a cube
// selected, Shows and Hides, each pressable only where it shows whole (so nothing out of the pane's view takes a press).
// The selected card has a clear border in the accent colour; one on a cube's list a green (shows) or red (hides) one, and
// a cut-out's tag likewise. A tag is the card's whole width, its own Shows and Hides on a row under it (beside it, at three
// a row, the tag's name had room for a few letters)
const CARD = { gap: 14, tag: 46, tagTicks: 44, ticks: 56 };
function drawItemCards(ctx, P, L, x, y0, W, top, bottom, dry, inView) {
  const cols = 3, cw = Math.floor((W - CARD.gap * (cols - 1)) / cols), ph = cw - 16, base = ph + 98;
  const extra = t => (t.tags || []).reduce((n, g) => n + CARD.tag + (g.ticks ? CARD.tagTicks : 0), 0) + (t.ticks ? CARD.ticks : 0);
  let cy = y0;
  for (let i = 0; i < L.length; i += cols) {
    const R = L.slice(i, i + cols), ch = base + Math.max(...R.map(extra));
    if (!dry && cy + ch > top && cy < bottom) R.forEach((t, k) => drawItemCard(ctx, P, t, x + k * (cw + CARD.gap), cy, cw, ph, base, ch, inView));
    cy += ch + CARD.gap;
  }
  return cy - y0 + 4;
}
function drawItemCard(ctx, P, t, cx, cy, cw, ph, base, ch, inView) {
  // (the face pressable where it shows whole: its region pushed here, the card's background drawn with no press of its own)
  vButton(ctx, P, t.id, cx, cy, cw, ch, '', null, { on: t.on, r: 10 });
  if (inView(cy, base) && !t.dis) P.regions.push({ id: t.id, x: cx, y: cy, w: cw, h: base, fn: () => act(t.act, t.v) });
  const edge = t.sel ? [VC.cyan, 5] : t.pk === 'show' ? [VC.green, 3] : t.pk === 'hide' ? [VC.red, 3] : null;
  if (edge) { rr(ctx, cx + 1.5, cy + 1.5, cw - 3, ch - 3, 10); ctx.lineWidth = edge[1]; ctx.strokeStyle = edge[0]; ctx.stroke(); }
  const px = cx + 8, py = cy + 8, pic = t.pic ? pvAny(t.pic) : null;
  ctx.save(); rr(ctx, px, py, ph, ph, 7); ctx.fillStyle = '#0b1322'; ctx.fill(); ctx.clip();
  if (pic && pic.img) ctx.drawImage(pic.img, px, py, ph, ph);
  else if (t.tile) ctx.drawImage(tileFor(t.tile), px, py, ph, ph);
  else { setFont(ctx, vfont(34, 700)); ctx.fillStyle = VC.faint; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.kind || '', px + ph / 2, py + ph / 2); }
  ctx.restore(); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  // its marks, at the picture's top right: locked in place, and moving (a motion, a recorded path or a behaviour)
  let mx = px + ph - 8;
  const mark = (s, col) => { setFont(ctx, vfont(19, 700)); const w = Math.ceil(textW(ctx, s)) + 18; mx -= w; rr(ctx, mx, py + 8, w, 34, 8); ctx.fillStyle = 'rgba(4,10,20,0.8)'; ctx.fill(); ctx.fillStyle = col; ctx.fillText(s, mx + 9, py + 16); mx -= 6; };
  if (t.moves) mark('moves', VC.cyan);
  if (t.lock) mark('🔒', VC.ink);
  setFont(ctx, vfont(22, 700)); ctx.fillStyle = t.dis ? VC.faint : VC.ink; ctx.fillText(fitText(ctx, t.label, cw - 20), cx + 10, py + ph + 10);
  setFont(ctx, vfont(18)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, t.sub || '', cw - 20), cx + 10, py + ph + 40);
  if (t.sub2) { ctx.fillStyle = VC.faint; ctx.fillText(fitText(ctx, t.sub2, cw - 20), cx + 10, py + ph + 64); }
  // Shows and Hides (a cube selected): two toggles side by side, the card's under its tags, a tag's under the tag
  const toggles = (L, v, tx, ty, tw, th, px2) => {
    const w = Math.floor((tw - 6) / 2);
    L.forEach(([l, on], k) => vButton(ctx, P, `tick:${l}:${v}`, tx + k * (w + 6), ty, w, th, l === 'show' ? 'Shows' : 'Hides', inView(ty, th) ? () => act('tick', `${l}:${v}`) : null, { on, px: px2, r: 8 }));
  };
  let ty = cy + base - 4;
  for (const g of t.tags || []) {
    const tw = cw - 16, th = CARD.tag - 8;
    vButton(ctx, P, g.id, cx + 8, ty, tw, th, g.label, inView(ty, th) ? () => act(g.act, g.v) : null, { on: g.on, px: 18, left: true, r: 8 });
    const ge = g.sel ? VC.cyan : g.pk === 'show' ? VC.green : g.pk === 'hide' ? VC.red : '';
    if (ge) { rr(ctx, cx + 8, ty, tw, th, 8); ctx.lineWidth = 3; ctx.strokeStyle = ge; ctx.stroke(); }
    ty += CARD.tag;
    if (g.ticks) { toggles(g.ticks, g.v, cx + 8, ty - 4, tw, CARD.tagTicks - 8, 16); ty += CARD.tagTicks; }
  }
  if (t.ticks) toggles(t.ticks, t.v, cx + 8, ty, cw - 16, CARD.ticks - 10, 19);
}
// ---- a timeline's bar on a headset's card (v128; the owner, 9 November 2026: "i could not see a timeline", in a headset,
// of a 1.3 s clip; and "please add timeline and play pause also for recorded items"): a track the card's width, the part
// played filled (cyan; amber while held paused), the playhead with its time over it (ringed while held), ticks at whole
// seconds while it is short (and tenths up to 3 s), its ends' times under it
const BAR = { h: 100, pad: 24 };
const barQ = S => (S ? Math.round(S.t * 10) + (S.held ? 'h' : '-') + +S.p : '');
function drawBar(ctx, P, b, x, y, W, dry) {
  const S = animBar(b.ch);
  if (!S) return 0;
  if (dry) return BAR.h + 14;
  const x0 = x + BAR.pad, x1 = x + W - BAR.pad, ty = y + 50, d = S.d, xp = x0 + (x1 - x0) * (d > 0 ? clamp(S.t / d, 0, 1) : 0);
  const col = S.held && !S.p ? VC.amber : VC.cyan, at = s => x0 + (x1 - x0) * s / d;
  rr(ctx, x0, ty - 5, x1 - x0, 10, 5); ctx.fillStyle = 'rgba(160,178,202,0.28)'; ctx.fill();
  if (xp - x0 >= 10) { rr(ctx, x0, ty - 5, xp - x0, 10, 5); ctx.fillStyle = col; ctx.fill(); }
  ctx.fillStyle = 'rgba(160,178,202,0.6)';
  if (d <= 3) for (let k = 1; k < d * 10 - 1e-6; k++) if (k % 10) ctx.fillRect(at(k / 10) - 0.5, ty - 8, 1, 16);
  const st = d <= 30 ? 1 : d <= 300 ? 10 : 60;
  for (let s = st; s < d - 1e-6; s += st) ctx.fillRect(at(s) - 1, ty - 15, 2, 30);
  ctx.beginPath(); ctx.arc(xp, ty, P.hover === b.id ? 18 : 15, 0, 7); ctx.fillStyle = col; ctx.fill();
  if (S.held) { ctx.lineWidth = 3; ctx.strokeStyle = VC.ink; ctx.stroke(); }
  if (S.held && !S.p) { ctx.fillStyle = '#04131c'; ctx.fillRect(xp - 5, ty - 6, 3, 12); ctx.fillRect(xp + 2, ty - 6, 3, 12); }
  setFont(ctx, vfont(22, 700)); ctx.fillStyle = col;
  const tt = S.t.toFixed(1) + ' s', tw = textW(ctx, tt);
  ctx.fillText(tt, clamp(xp - tw / 2, x, x + W - tw), y + 2);
  setFont(ctx, vfont(19)); ctx.fillStyle = VC.muted; ctx.fillText('0 s', x0 - 6, ty + 24);
  ctx.textAlign = 'right'; ctx.fillText(d.toFixed(1) + ' s', x1 + 6, ty + 24); ctx.textAlign = 'left';
  return BAR.h + 14;
}
// every frame the card is not drawn again: each bar shown in full drawn again on its strip when its tenth of a second (or
// its hold) has changed, at most ten times a second (on a small canvas of its own, BARCV, put on the card's in its place
// and sent to the texture as it is: the card's canvas is never read back); its timeline gone, the whole card again
let BARCV = null;
function barsTick(P, now) {
  if (now - (P.tb || 0) < 95) return;
  const ctx = P.ctx;
  for (const b of P.bars) {
    const S = animBar(b.ch), q = barQ(S);
    if (q === b.q) continue;
    P.tb = now; b.q = q;
    if (!S) { P.last = ''; return; }
    const rx = Math.max(0, Math.floor(b.x - 6)), ry = Math.max(0, Math.floor(b.y - 2)), rw = Math.min(P.w - rx, Math.ceil(b.w + 12)), rh = Math.min(P.h - ry, BAR.h + 4);
    const cv = BARCV = BARCV || document.createElement('canvas');
    if (cv.width !== rw || cv.height !== rh) { cv.width = rw; cv.height = rh; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, rw, rh); c.globalAlpha = 1; c.textBaseline = 'top'; c.textAlign = 'left';
    c.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; c.fillRect(0, 0, rw, rh);
    c.setTransform(1, 0, 0, 1, -rx, -ry);
    drawBar(c, P, b, b.x, b.y, b.w, false);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(rx, ry, rw, rh); ctx.drawImage(cv, rx, ry); ctx.restore();
    panelPatch(P, cv, rx, ry);
  }
}
// ------------------------------------------------------------ footer --
// (T3) the shared footer (sigFoot, drawFoot: tools/engine/e6_panels.js, the stories' since v236): its story mode the same
// as the studio's own was, but for the time, now after \u0001 in the signature (the same look, the same pixels), and the
// skipped chapters of an arrangement, which the studio has none of (arrFoot, its own: nothing); explore mode the studio's
// own words (sigFootX, drawFootX)
//#use sigFoot drawFoot
function arrFoot() {}
function sigFootX() { return footHint() + XR.clear; }
// explore: what the hands do here (in a shared room the room's word on the grip; anchored, nothing moves)
const footHint = () => (!editOn() ? (STU.scene ? 'Walk about: trigger cubes show and hide things as you go.' + (XR.clear ? ' Left stick: ' + (stickMode() === 'move' ? 'move' : 'walk') + '. Right stick: turn.' : '') : 'Pick a scene on the panel.')
  : HOST.room && HOST.room.inRoom() && HOST.anchor.locked('globe') ? HOST.room.gripHint
  : 'Trigger: select (pointing at nothing: none, or the model you stand in; a group\'s member: the group, again: the member). Grip: carry' + (XR.free ? ' and turn' : '') + '; both grips size an object, a cut-out or a group; a corner of a cube or a cut-out stretches it.' + (!XR.clear ? ' A stick on the panel scrolls it.' : stickMode() === 'move' ? ' Sticks: moving you, also carrying (click one twice: the studio\'s).' : ' Sticks: walk, turn (on the panel: scroll; carrying: steer, the panel: push away, spin; its hand\'s trigger swaps them).'));
function drawFootX(ctx, P) { textBlock(ctx, footHint(), 28, 40, P.w - 56, 23, 32, VC.muted, 400, 3); }


// ------------------------------------------------------------- narration --
