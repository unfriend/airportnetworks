// the headset: the shared parts with xrOn (@xr-on: what a story hears of the headset)
//#use @xr-on
// the Paths tab's two ends picked on the globe (pf, pt; pick: the one the next press fills), an airport's reach and the
// network's connectedness, worked out once for the panes while the closures stay as they are (aiKey, ai; ccKey, cc)
Object.assign(XR, { pf: -1, pt: -1, pick: 'from', aiKey: '', ai: null, ccKey: '', cc: null });
// what this story states to the shared headset parts instead of replacing them (docs/agents/shell.md, "What a story
// states and what it hears"): the globe's middle comes no nearer than 1.9 (0.9 above its surface) and goes no farther than
// 6 (5 above it), for the thumbstick, the footer's Zoom and where explore mode's view is placed (a view shared from a page
// may be closer: the globe would come to your face); and a drag turns east-west over cos(latitude), as on a globe
const XR_NEAREST = 1.9, XR_FARTHEST = 6, XR_DRAG_LAT = true;
// a headset session begins: the Paths tab's ends from the page's path, the highlights' tubes thicker; it is over: the
// tubes as thin as the page has them
xrOn('enter', () => {
  if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; }
  GL.sets.globe.hlScale(1.4);
});
xrOn('end', () => GL.sets.globe.hlScale(1));
