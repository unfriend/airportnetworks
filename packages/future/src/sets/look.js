// The light and the materials (FX; SPEC.md, section 4): the film layer's (fxLight; tools/engine/SPEC.md, "The film layer", says what each maker takes) and what
// is this story's own. A helpers file, not a set.
// FX.front.set: a set that covers all the others while it goes (sets/crowd.js). As long as more than half of it is there, no thread of theirs says under the page's lens how near it is
// (focus). Straight to the screen (a headset) every other set is meanwhile said to be a hundred times as far off (behind), so that this one hides it whatever it stands in: a depth buffer
// wiped in the middle of a picture costs a headset one to two milliseconds
const FX = (() => {
  const front = { set: null }, there = () => front.set && front.set.group.visible;
  const light = fxLight({
    behind: set => (there() && front.set !== set && light.u.uFin.value > .5 ? .99 : 0),
    focus: () => !(there() && front.set.uA.value > .5),
  });
  return Object.assign(light, { front });
})();
if (typeof module !== 'undefined') module.exports = { FX };
