//#use @panel
// the title arc magenta in a headset, as the hand-written story drew it (the shared VC has the shortest paths' violet)
const XR_ARC_COL = 'magenta';
// the story's own part of the main panel's signature (sigMain): the path's flights as they are counted, the share of
// pairs still connected as airports close
const sigMainS = () => (curCh && curCh.key === 'paths' ? $('#flights').textContent : curCh && curCh.key === 'robustness' ? $('#robPct').textContent + $('#robPct').className : '');
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes), from the
// state described once (XDEF), and beyond it each person's own: the Paths tab's ends being picked, the closures' curve
// once worked out, why no path, a query that matched nothing
//#use sigMainX
const sigMainXS = () => [XR.pf, XR.pt, XR.pick, X.curve ? 1 : 0, X.pathErr || '', X.qMiss || ''];
// the station's story (slideshow, sound effects, shared rooms) and the panel's title (the story's name as its page shows it)
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).brand || 'Network theory';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): none in this story
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use xrLandingClose drawStoriesPane
// under the story: what the trigger and the grip do (the globe, in the hand-written story's words: the shared hint, S5)
const XR_CARRY = 'the globe';
//#use xrHint drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane), with the row kinds they use (the airport's stats wrapped, with the community's swatch: stats~3)
//#use drawTabPane drawPane flow head~2 vSlider numRow stats~3 drawList drawSeg drawPlot drawEnds searchField
// the on-panel keyboard for searching airports (the shared drawKeyboard, in place of the Airport and Paths panes while
// open: their search rows): its hint names the end the Paths tab fills; two codes with TO between them are a route (pair),
// found with Find route; no digits, a Space key; each suggestion an airport's code, its city and country, its routes
// (searchItem, e4_explore.js)
const KBD = {
  hint: () => (X.tab === 'path' ? `Search the ${XR.pick === 'from' ? 'From' : 'To'} airport` : 'Search an airport by code or city'),
  noun: 'airport', tip: 'Tip: type two codes with TO between them, like AMS TO SYD, to find a route.',
  row: { x: 106, px: 23, cut: 300 }, digits: false, space: true,
  pair: { test: /\s(to|-|>)\s/i, say: 'Press Find route for the shortest path between these two airports.', label: 'Find route',
    go(q) { XR.kbd.open = false; XR.kbd.q = ''; runQuery(q); } },
};
//#use KROWS drawKeyboard

// ----------------------------------------------------------- footer panel --
// explore mode's footer described once: PANES.bar (colour, pillars, the route lines' brightness and zoom), and its
// signature from it
//#use sigFoot drawFoot drawFootX~2 sigFootX
