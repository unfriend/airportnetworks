//#extend plain
// The default headset parts, with the search's keyboard and how large this story's scenes stand.
//#use xrPickSuggestion
// how large a scene stands (metres a unit) for a view from d units off: the shared law, a quarter larger (a scene 1.1 units round
// is about a metre across at arm's length and a half), levelling off at XR_MOST. The close views of this story (the slice of the cord, the end of
// a branch: 0.9 to 1.1 units off) want it: they stand at 0.9 to 1.1 m, and nothing of theirs comes nearer than 0.35 m to where you sat as the scene
// was placed (tools/story/seat.mjs measures it, and names what does)
const XR_MOST = 1.3;
const xrSize = d => Math.pow(Math.pow(1.25 * XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10), -6) + Math.pow(XR_MOST, -6), -1 / 6);
// a scene that is one flat sheet (the room's wall, the dewy web) hangs to the right of the panel: seen with its left side nearer, as some views have it, it
// would swing through the panel and hide the words. So in a headset its set turns such a view a few degrees the other way (xrTurn(v, q): the view, and what the headset makes of it, q.a how much the set is there; the
// page's pictures stay as they are), in step with its coming and going; src/panel.mjs measures what is left. The view itself is never written
const _xrV = [];
function xrAside(v) {
  _xrV.length = v.length; for (let i = 0; i < v.length; i++) _xrV[i] = v[i];
  for (const n of SET_ORDER) { const s = GL.sets[n]; if (s.xrTurn && s.group.visible) { _xrV.a = s.uA.value; s.xrTurn(v, _xrV); } } return _xrV;
}
