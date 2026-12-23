//#extend -sigMainS -stats -drawFootX
// The default panel (tools/engine/defaults/e6_panels.js, its later changes reaching this story) with the story's own:
// three of its parts dropped above (the story's sigMainS below; stats~3 and drawFootX~2 in place of stats and drawFootX),
// and these lines after its last //#use line. The parts the rows of PANES draw with are added by the build.
// the story's own part of the main panel's signature (sigMain): the long flight's legs as they are counted, the share of
// pairs still connected as airports close
const sigMainS = () => (curCh && curCh.key === 'paths' ? $('#flights').textContent : curCh && curCh.key === 'robustness' ? $('#robPct').textContent + $('#robPct').className : '');
// explore mode's signature beyond XDEF's fields (sigMainX), each person's own: the Paths tab's ends being picked, the
// closures' curve once worked out, why no path, a query that matched nothing
const sigMainXS = () => [XR.pf, XR.pt, XR.pick, X.curve ? 1 : 0, X.pathErr || '', X.qMiss || ''];
// under the story: what the grip carries
const XR_CARRY = 'the globe';
// the on-panel keyboard for searching airports (the shared drawKeyboard, in place of the Airport and Paths panes while
// open): its hint names the end the Paths tab fills; two codes with TO between them are a route (pair), found with Find
// route; no digits, a Space key; each suggestion an airport's code, its city and country, its routes (searchItem)
const KBD = {
  hint: () => (X.tab === 'path' ? T('kbd.end', T(XR.pick === 'from' ? 'p.from' : 'p.to')) : T('kbd.hint')),
  get noun() { return T('kbd.noun'); }, get tip() { return T('kbd.tip'); },
  row: { x: 106, px: 23, cut: 300 }, digits: false, space: true,
  pair: { test: /\s(to|-|>)\s/i, get say() { return T('kbd.pair'); }, get label() { return T('kbd.go'); },
    go(q) { XR.kbd.open = false; XR.kbd.q = ''; runQuery(q); } },
};
// the airport's numbers wrapped, with the community's swatch (stats~3); explore mode's footer described once, PANES.bar:
// its buttons and its signature from it
//#use stats~3 drawFootX~2 sigFootX
