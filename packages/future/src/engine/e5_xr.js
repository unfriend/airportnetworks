//#extend plain -labelWords
// (the districts' plates in their own colours, as on the page: engine/e3_story.js, labelEl)
for (let k = 0; k < 10; k++) { const c = hoodOf('hd' + k); LBL_STYLE['hd' + k] = [paler(c), c]; }
function labelWords(L) {
  if (L.txt) return L.txt;
  const b = L.el.querySelector('b'), bold = b ? b.textContent : '';
  return [bold, L.el.textContent.slice(bold.length).trim(), Object.keys(LBL_STYLE).find(k => k && L.el.classList.contains(k)) || ''];
}
// The default headset parts, and the Proteins tab's two ends being picked (pf, pt, by the protein's index; pick: the one the
// next pick fills): each person's own, set from the page, the map or the headset's keyboard alike.
Object.assign(XR, { pf: -1, pt: -1, pick: 'from' });
//#use xrPickSuggestion
// how large a scene stands (metres a unit) for a view from d units off: the shared law, a quarter larger (a scene 1.1 units round
// is about a metre across at arm's length and a half), levelling off at XR_MOST, so a close view (the flight into the planet, one
// person in the square) brings nothing nearer than 0.35 m to where you sat as the scene was placed (tools/story/seat.mjs measures it)
const XR_MOST = 0.7;
const xrSize = d => Math.pow(Math.pow(1.25 * XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10), -6) + Math.pow(XR_MOST, -6), -1 / 6);
// the square and its people hang a little lower, or the nearest of them would stand under your chin: a set says how much of that it
// wants (low, 0 to 1). It comes quickly, and lets go slowly once they are gone, so the network that takes their place does not jump.
// (xrStand is asked once the scene is placed; nobody stands inside one here)
function xrStand(dt) {
  let w = 0; for (const k of ['city', 'crowd']) { const S = GL.sets[k]; if (S && S.group.visible) w = Math.max(w, (S.low || 0) * Math.min(1, 9 * S.uA.value)); }
  XR.low = XR.low === undefined || !dt ? w : w + (XR.low - w) * Math.exp(-dt / (w > XR.low ? 0.15 : 0.7));
  GL.world.position.y -= 0.3 * XR.low * XR.size;
  return false;
}
