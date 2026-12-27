//#extend film -drawFootX -drawExplorePane -sigMainX
// The explorer's strip (PANES.bar, e4_explore.js) is the panel's foot in a headset: drawn from its rows, as the page's is.
//#use drawFootX~2
// what the panel and its foot show, as a line each (BODY.told: engine/e4_explore.js, bodyMove, which keeps both still on a ride): they are painted and sent to the card again only when it changes. What follows \u0001 is
// the title alone: only its band (XR.main.tick) is sent, so a move by hand costs no whole panel
const sigMainX = () => ['x', audioLabel(), xrSig(), BODY.told, HAND.speed, BODY.sheet, BODY.knows, '\u0001' + BODY.head].join('|'), sigFootX = () => BODY.told + '|' + BODY.sheet;
// in place of Replay story
const xrModeBtn = story => (story ? null : [T('x.again'), 170]);
// one pane, so no strip of tabs over it
function drawExplorePane(ctx, P, x, y, W) { drawTabPane(ctx, P, x + 6, y + 6, W - 12, P.h - 24); }
// the scene is all round one here, and grows as one goes in: nothing of it ever stands before the panels, whatever the cards setting says (each says it is as that setting has it, so the shared panelDepth leaves it alone)
// (what a hand points at is lit by a small picture laid over that button, sets/ladder.js: the panel itself hears nothing of it, so passing over its buttons costs no panel drawn anew, 11 to 21 ms each on the Quest 3)
function panelsOver() { XR.main.tick = [40, 118, 944, 132]; for (const P of [XR.main, XR.foot]) { P.lit = null; P.hover = null; Object.defineProperty(P, 'hover', { configurable: true, get: () => null, set(v) { P.lit = v; } }); panelDepth(P, false); Object.defineProperty(P, 'inScene', { get: () => XR.cm === 'fixed', set() {} }); } }
