//#extend -drawStoryPane
// The default headset panel (tools/engine/defaults/e6_panels.js), and the slider its field rows draw (Age, Its life), named here so that the build adds nothing
//#use numRow
// The panel holds the chapter's name and what is said now, nothing else: a paragraph (or a list that comes in point by point, with what belongs to it) goes half
// a second before the next comes in and takes its place under the heading (partsOf: the same groups on the page's card, engine/e2_scene.js, PAGECARD). Each group's
// band of rows lies at the same height, so a change of words paints and sends that band alone, never the whole card. How tall each is is measured once a
// chapter, by drawing it with nothing showing (the engine's own drawStoryEl).
function partsOf(it) {
  if (it.parts) return it.parts; const G = it.parts = []; let g = null;
  for (const c of [...it.sec.children].slice(1)) { const els = it.els.filter(e => c === e.el || c.contains(e.el)), l = els[0] && els[0].el.dataset.line; if (!g || !l || !PART.test(l)) G.push(g = { kids: [], els: [], gone: false, h: null }); g.kids.push(c); g.els.push(...els); }
  G.forEach((q, i) => { const n = G[i + 1], at = n && Math.min(...n.els.map(e => e.at)); if (n && isFinite(at)) for (const e of q.els) e.out = Math.min(e.out, at - 0.4); });
  return G;
}
let PARTS_AT = '';
function drawStoryPane(ctx, P, x, y, W) {
  const it = ST.items.find(i => i.ch === curCh) || ST.items[0], G = partsOf(it), key = it.ch.key + LANG + XR.fontOK, n = P.regions.length; P.fb = [];   // (P.fb, FADEB: each group's band of rows and the fades it follows, as the engine's own keeps them: panelFade)
  { const b = FADEB = { y0: y, y1: y, d: [] }; y = drawStoryEl(ctx, P, it.sec.children[0], x, y, W, 1); b.y1 = y; P.fb.push(b); }
  if (PARTS_AT !== key) { FADEB = null; for (const g of G) g.h = g.kids.reduce((q, el) => { q.push(drawStoryEl(ctx, P, el, x, q[q.length - 1], W, 0)); return q; }, [y]); P.regions.length = n; PARTS_AT = key; }
  for (const g of G) { const b = FADEB = { y0: g.h[0], y1: g.h[g.h.length - 1], d: [] }, on = g.els.reduce((m, e) => Math.max(m, storyOpacity(e.el)), 0); FADEB = null; if (on > 0 || !g.els.length) g.kids.forEach((el, i) => drawStoryEl(ctx, P, el, x, g.h[i], W, 1)); P.fb.push(b); }
  ctx.globalAlpha = 1;
}
