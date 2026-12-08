//#extend -sigMainS -XR_TITLE -stats -drawFootX
// The default panel (tools/engine/defaults/e6_panels.js, its later changes reaching this story) with the story's own:
// four of its parts dropped above (the story's sigMainS and XR_TITLE below; stats~3 and drawFootX~2 in place of stats and
// drawFootX), these lines after its last //#use line, and the parts the rows of PANES draw with added by the build
// (numRow, drawList, drawSeg, drawPlot, drawEnds, searchField, KROWS and drawKeyboard: tools/engine/SPEC.md, "Extending a
// default" and "The row parts the build adds").
// the title arc magenta in a headset, as the hand-written story drew it (the shared VC has the shortest paths' violet)
const XR_ARC_COL = 'magenta';
// the story's own part of the main panel's signature (sigMain): the path's flights as they are counted, the share of
// pairs still connected as airports close
const sigMainS = () => (curCh && curCh.key === 'paths' ? $('#flights').textContent : curCh && curCh.key === 'robustness' ? $('#robPct').textContent + $('#robPct').className : '');
// explore mode's signature beyond XDEF's fields (sigMainX), each person's own: the Paths tab's ends being picked, the
// closures' curve once worked out, why no path, a query that matched nothing
const sigMainXS = () => [XR.pf, XR.pt, XR.pick, X.curve ? 1 : 0, X.pathErr || '', X.qMiss || ''];
// the panel's title: the story's name as its page shows it
const XR_TITLE = (pkgMeta() || {}).brand || 'Network theory';
// under the story: what the trigger and the grip do (the globe, in the hand-written story's words: the shared hint, S5)
const XR_CARRY = 'the globe';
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
// the airport's stats wrapped, with the community's swatch (stats~3); explore mode's footer described once, PANES.bar
// (colour, pillars, the route lines' brightness and zoom): its buttons and its signature from it
//#use stats~3 drawFootX~2 sigFootX
