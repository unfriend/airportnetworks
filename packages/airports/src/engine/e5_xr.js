// the headset: the shared parts with xrOn (@xr-on: what a story hears of the headset)
//#use @xr-on
// the Paths tab's two ends being picked, on the globe, from the keyboard or in the page's From and To (pf, pt; pick: the
// one the next pick fills): each person's own, both sides alike
Object.assign(XR, { pf: -1, pt: -1, pick: 'from' });
// a suggestion pressed on the keyboard: the page's box shows it in the Airport tab, and searchPick (e4_explore.js) picks
// the airport there, or in the Paths tab the end that is next
//#use xrPickSuggestion
// what this story states to the shared headset parts instead of replacing them (docs/agents/shell.md, "What a story
// states and what it hears"), from its globe options (GLOBE: near 0.9, far 5 above the surface, dragLat): the globe's
// middle comes no nearer than 1.9 and goes no farther than 6, and a drag turns east-west over cos(latitude)
//#use globeXR
// a headset session begins: the Paths tab's ends from the page's path, the highlights' tubes thicker; it is over: the
// tubes as thin as the page has them
xrOn('enter', () => {
  if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; }
  GL.sets.globe.hlScale(1.4);
});
xrOn('end', () => GL.sets.globe.hlScale(1));
