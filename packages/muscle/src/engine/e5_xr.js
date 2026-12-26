//#extend plain
// The default headset parts, with the search's keyboard and how large this story's scenes stand.
//#use xrPickSuggestion
// how large a scene stands (metres a unit) for a view from d units off: the shared law, a quarter larger (a scene 1.1 units round
// is about a metre across at arm's length and a half), levelling off at XR_MOST. The close views of this story (the slice of the cord, the end of
// a branch: 0.9 to 1.1 units off) want it: they stand at 0.9 to 1.1 m, and nothing of theirs comes nearer than 0.35 m to where you sat as the scene
// was placed (tools/story/seat.mjs measures it, and names what does)
const XR_MOST = 1.3;
const xrSize = d => Math.pow(Math.pow(1.25 * XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10), -6) + Math.pow(XR_MOST, -6), -1 / 6);
