//#extend -xrExtraAlpha
// The default headset parts (tools/engine/defaults/e5_xr.js, its later changes reaching this story) and what this story
// states to them (docs/agents/shell.md, "What a story states and what it hears")
// how near and far the globe comes, and a drag that keeps the ground under the ray (from GLOBE); what the story hears of
// the headset (xrOn)
//#use globeXR xrOn
// how large the globe stands (its radius in metres) for a view from d radii off its middle: the shared law, a quarter
// larger (the whole globe nearly a metre across), levelling off at about two thirds of a metre, so the story's closest
// views never bring the ground or its planes to your face, nor the globe in front of the panel; with the towers up (at
// most 0.4 of the radius) a little under, so none comes nearer than 0.35 m to where you stood as the globe was placed (it
// hangs 1.25 m off)
const xrSize = d => {
  const H = GL.sets.world.W.H, up = clamp(H.deg + H.btw, 0, 1), most = 0.68 - 0.04 * up;
  return Math.pow(Math.pow(1.25 * XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10), -6) + Math.pow(most, -6), -1 / 6);
};
// a path's stops are named as its flight comes to each, as on the page
const xrExtraAlpha = L => hopIn(L);
// the ray ends on the ground: a ball as large as the globe, whatever the view
const xrHitR = () => 1.02;
// the Paths tab's two ends being picked, on the globe, from the keyboard or in the page's From and To (pf, pt; pick: the
// one the next pick fills): each person's own, both sides alike
Object.assign(XR, { pf: -1, pt: -1, pick: 'from' });
// a headset session begins: the Paths tab's ends from the page's path, the lit routes drawn thicker; it is over: as thin
// as the page has them
const sideLabels = on => { for (const L of ST.labels) if (L.side) { if (L.t0 === undefined) L.t0 = L.tIn; L.tIn = on ? L.t0 : Infinity; } };
xrOn('enter', () => {
  sideLabels(false);
  if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; }
  GL.sets.world.hlScale(1.4);
  if (APP.mode === 'explore') updateExtraLabels();   // (the hubs named with nothing chosen are the page's alone)
});
xrOn('end', () => { sideLabels(true); GL.sets.world.hlScale(1); HAND.k = 1; if (APP.mode === 'explore') updateExtraLabels(); });
