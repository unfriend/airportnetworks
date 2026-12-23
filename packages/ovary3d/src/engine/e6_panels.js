//#extend -drawStoryPane -sigMainS
// The default headset panel (tools/engine/defaults/e6_panels.js), and the slider its field rows draw (Age, Its life), named here so that the build adds nothing
//#use numRow
// A chapter that says more than the panel holds (Two readers, with its five scores): when the first line that would not fit is due, the oldest paragraphs
// make room, whole ones, and the heading stays; so the panel is painted whole once more in such a chapter, and never a line is cut or runs into the foot.
// Measured once a chapter, by drawing it with nothing showing (the engine's own drawStoryEl, as ever)
const ROLL = { key: '', drop: 0, at: null };
function rollFor(ctx, P, it, x, y, W) {
  const key = it.ch.key + LANG + XR.fontOK; if (ROLL.key === key) return; Object.assign(ROLL, { key, drop: 0, at: null }); if (it.els.length < 7) return;
  const kids = [...it.sec.children], H = [], n = P.regions.length, most = P.h - 108; let end = y; for (const el of kids) { const to = drawStoryEl(ctx, P, el, x, end, W, 0); H.push(to - end); end = to; if (to > most && !ROLL.at) ROLL.at = it.els.filter(e => el === e.el || el.contains(e.el)); }
  P.regions.length = n; ctx.globalAlpha = 1; for (let over = end - most; over > 0 && ROLL.drop < kids.length - 2;) over -= H[++ROLL.drop];
}
const rolled = () => (ROLL.at && ROLL.at.some(e => e.o > 0) ? ROLL.drop : 0);
const sigMainS = () => (curCh && ROLL.key.startsWith(curCh.key) && rolled() ? 'v' + ROLL.drop : '');
function drawStoryPane(ctx, P, x, y, W) {
  const it = ST.items.find(i => i.ch === curCh) || ST.items[0]; P.fb = []; FADEB = null; rollFor(ctx, P, it, x, y, W); const k = rolled();   // (P.fb, FADEB: each element's band of rows and the fades it follows, as the engine's own keeps them: panelFade)
  [...it.sec.children].forEach((el, i) => { if (i && i <= k) return; const b = FADEB = { y0: y, y1: y, d: [] }; y = drawStoryEl(ctx, P, el, x, y, W, 1); b.y1 = y; P.fb.push(b); });
  FADEB = null; ctx.globalAlpha = 1;
}
