//#extend -xrHint
// under the story: what the trigger and the grip do here. The picnic lies on your floor, life size, and is never carried
// (the grip moves only the panel, as the tutorial's; tools/packages/AUTHORING.md: a life-size story never moves GL.rig)
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons. Grip: carry ' + (XR.free ? 'and turn ' : '') + 'this panel; the sticks push and spin it.');   // (carry, v270)
