//#extend film -drawFootX -drawExplorePane
// The explorer's strip (PANES.bar, e4_explore.js) is the panel's foot in a headset: drawn from its rows, as the page's is.
//#use drawFootX~2 sigFootX
// what the panel shows beside the story's state: where one is, and why no network shows (engine/e4_explore.js, bodyMove)
const sigMainXS = () => [BODY.told, HAND.speed];
// in place of Replay story
const xrModeBtn = story => (story ? null : [T('x.again'), 170]);
// one pane, so no strip of tabs over it
function drawExplorePane(ctx, P, x, y, W) { drawTabPane(ctx, P, x + 6, y + 6, W - 12, P.h - 24); }
// the scene is all round one here, and grows as one goes in: nothing of it ever stands before the panels, whatever the cards setting says (each says it is as that setting has it, so the shared panelDepth leaves it alone)
function panelsOver() { for (const P of [XR.main, XR.foot]) { panelDepth(P, false); Object.defineProperty(P, 'inScene', { get: () => XR.cm === 'fixed', set() {} }); } }
