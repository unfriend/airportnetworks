// ================================================================ EXPLORE ==
// Explore mode: the globe and five tabs (Airport, Paths, Hubs, Communities, Closures) and the bar's Color, Pillars and
// Route lines, each described once (PANES: the page's panes and the headset's both drawn from it), and the shared state
// described once (XDEF: collabState, collabApply and the main panel's signature come from it). What the panes pick reaches
// the globe through its params (exploreStep) and its marks (setPathAttribute, setClosedAttributes, setHighlight).
// (7 December 2026: airports on the template; tools/engine/SPEC.md, "Panes and state described once")
const TABS = [['airport', 'Airport'], ['path', 'Paths'], ['hubs', 'Hubs'], ['communities', 'Communities'], ['closures', 'Closures']];
// the one scene, the globe (its set has no controls: the panes and the bar are the story's)
const SCENES = [['globe', 'Globe', 'The world\'s airports and their routes.']];
const COLORS = [['plain', 'Plain'], ['deg', 'Routes'], ['btw', 'Betweenness'], ['comm', 'Community']];
const PILLARS = [['off', 'Off'], ['deg', 'Routes'], ['btw', 'Betweenness']];
const MODES = [['btw', 'Most central first'], ['deg', 'Most routes first'], ['rnd', 'Random']];
const isAirport = i => Number.isInteger(i) && i >= 0 && i < NET.N;
// the shared state beyond the tab and the scene, described once (XDEF: its first value, its kind and check, its setter, which
// with ui false changes its field and redraws, nothing more): the closures first (the pick and the path are worked out
// with them), the airport picked (-1 none), the path's two ends (null: none; -1 an end not found), the hubs' order, the
// globe's colour, pillars and route lines, the community shown (-1 none). Airports go by their index in the network
const XDEF = {
  'closeMode closeK closed': { first: ['btw', 0, []], kind: ['str', 'int', 'int[]'], set: (m, k, c) => setClosures(m, k, c, false),
    ok: (x, n) => (n === 'closeMode' ? MODES.some(m => m[0] === x) : n === 'closeK' ? x >= 0 && x <= 300 : x.every(isAirport) && new Set(x).size === x.length) },
  sel: { first: -1, kind: 'int', ok: i => i === -1 || isAirport(i), set: i => selectAirport(i, false) },
  pathEnds: { first: null, kind: 'int[]|null', ok: p => p.length === 2 && p.every(i => i === -1 || isAirport(i)), set: p => (p ? runPath(p[0], p[1], false) : xrClearPath()) },
  hubsBy: { first: 'deg', kind: 'str', in: ['deg', 'btw'] },
  color: { first: 'plain', kind: 'str', in: COLORS.map(c => c[0]), set: v => setView('color', v) },
  pillars: { first: 'off', kind: 'str', in: PILLARS.map(c => c[0]), set: v => setView('pillars', v) },
  routes: { first: 0.65, kind: 'num', ok: r => r >= 0 && r <= 1.6, set: r => setRoutes(r) },
  iso: { first: -1, kind: 'int', ok: k => k >= -1 && k < COMM_NAMES.length },
};
//#use XKEYS xFirst
// each person's own beside it: the path found (path, its count of equally short routes, or why none: pathErr) and a query
// that matched no airport (qMiss); the Paths tab's ends being picked are XR.pf, XR.pt and XR.pick (e5_xr.js)
const X = { tab: 'airport', scene: 'globe', ctl: {}, t0: 0, ...xFirst(), path: null, count: 0, pathErr: null, qMiss: null };
// explore mode's params (the set's, eased towards what the panes ask: exploreStep), filled from DEF as the story is written
//#use XS
// the explore camera (@globe-orbit: a view [az, el, dist, tx, ty, tz] with the globe view's tilt and heading in cur[6] and
// cur[7]; flyTo(lat, lon, height), the page's drag and zoom, explore mode opened from the story's camera, its view in a
// shared room as [lat, lon, height above the surface, tilt, heading])
//#use @globe-orbit
const PERM = permutation(7);
let removed = new Uint8Array(NET.N);
const commColor = k => 'rgb(' + COMM_COLORS[k].map(v => Math.round(v * 255)).join(',') + ')';
const anyRemoved = () => removed.some(x => x);

// the globe has no controls of its own: the engine's frame asks for its view by them all the same (viewCam: none, so its
// default)
//#use ctlsOf ctlValue ctlOf
const CAM_ALIAS = {}, API = {};
//#use camFor viewCam api NEXT

function exploreStep(dt) {
  const k = 1 - Math.exp(-dt * 5);
  const tg = { globe_wdeg: X.color === 'deg' ? 1 : 0, globe_wbtw: X.color === 'btw' ? 1 : 0, globe_wcomm: X.color === 'comm' ? 1 : 0,
    globe_degh: X.pillars === 'deg' ? 1 : 0, globe_btwh: X.pillars === 'btw' ? 1 : 0,
    globe_route_a: X.routes * (X.path && X.tab === 'path' ? 0.3 : 1), globe_focus: X.path && X.tab === 'path' ? 1 : 0,
    globe_rnd: 0, globe_tgt: 0 };
  for (const n in tg) XS[n] = Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;   // (snapped at the end: pickMemo's key)
  if (X.path) XS.globe_path = Math.min(X.path.length - 1, XS.globe_path + dt * 1.4);
  XS.globe_selp = Math.min(1, XS.globe_selp + dt * 0.7);
  // what the panes pick, as the set's own params (they never ease)
  XS.globe_a = 1; XS.globe_x = 1; XS.globe_iso = X.iso; XS.globe_sel = X.sel;
  return XS;
}
// ---------------------------------------------------------------- search --
// the search (a PANES search row in the Airport tab: the shared searchBox and attachSuggest on the page, the keyboard in the
// headset, whose Paths tab has a search row of its own there: a pick fills its From, then its To): the globe's
// matches(q, limit) (sets/model.js), each airport as its code, its city and country, its routes; two codes with TO (or a
// dash) between them are a route, which shows no suggestions (searchSkip) and is found by runQuery
const searchItem = i => [NET.code[i], `${NET.city[i]}, ${NET.country[i]}`, `${NET.deg[i]} routes`];
const searchSkip = /\s(to|-|–|>)\s/i;
// the '/' key brings up the search box in explore mode (the shared initKeys)
const SEARCH_KEY = '/';
// a pick (on the page or the headset's keyboard; i null: the text as typed): in the Paths tab an end, else the airport
function searchPick(i, text) {
  if (i === null || i === undefined) runQuery(text);
  else if (X.tab === 'path') xrSetPathEnd(i);
  else { selectAirport(i); if (X.tab !== 'airport') pickTab('airport'); }
}
function runQuery(q) {
  const parts = q.split(/\s+(?:to|->|-|–|—|>)\s+/i);
  if (parts.length === 2) { pickTab('path'); runPath(findAirport(parts[0]), findAirport(parts[1])); return; }
  const i = findAirport(q);
  if (i >= 0) { selectAirport(i); if (X.tab !== 'airport') pickTab('airport'); return; }
  selectAirport(-1, false); X.qMiss = q;
  pickTab('airport');
}
//#use searchBox attachSuggest
// --------------------------------------------------------------- actions --
// Each setter with ui false (a shared room's state arriving) changes its own field and redraws, nothing more; picked by
// hand (ui true) it also sounds, and flies the camera to what it picked
function setView(name, v) {
  X[name] = v;
  renderPane('bar'); updateExtraLabels();
}
const setRoutes = v => { X.routes = clamp(Math.round(v * 20) / 20, 0, 1.6); renderPane('bar'); };
function setHubsBy(b) { X.hubsBy = b; X.pillars = b; X.color = b; renderAll(); updateExtraLabels(); }
function toggleIso(k) { X.iso = X.iso === k ? -1 : k; if (X.iso >= 0) sfxAct('grow', null, null, { dur: 1.5, pitch: 0.7 }); X.color = 'comm'; renderAll(); }
// the airport picked, its routes lit (the ones the closures leave)
function selLight(i) {
  const nb = isAirport(i) ? Array.from(NET.adj.slice(NET.adjS[i], NET.adjS[i + 1])).filter(j => !removed[j] && !removed[i]) : null;
  setHighlight('sel', nb ? nb.map(j => [i, j]) : null, [0.30, 0.88, 1.0], { radius: 0.0015, spread: 0.5, seed: i + 1 });
}
// tab: picked by hand from a tab that does not show an airport, the Airport tab comes up (a hub's list keeps its tab)
function selectAirport(i, ui = true, tab = true) {
  if (!isAirport(i)) i = -1;
  X.sel = i; X.qMiss = null;
  selLight(i);
  if (i >= 0) {
    XS.globe_selp = 0;
    if (ui) {
      sfxAct('pick', 'globe', NET.code[i]);   // (sound effects: an airport picked)
      flyTo(NET.lat[i], NET.lon[i], Math.min(Math.max(orbit.cur[2] - 1, 1.6), 2.6));   // (flyTo takes the height above the surface; orbit.cur[2] is from the middle)
      if (tab && X.tab !== 'airport' && X.tab !== 'path') pickTab('airport');
    }
  }
  renderAll(); updateExtraLabels();   // (the picked airport's label, and the hubs' labels that skip it; a room's sel too)
}
// the shortest path from s to t (-1: an end not found), worked out with the closures; the Paths tab's ends follow it
function runPath(s, t, ui = true, draw = true) {
  const before = X.path ? X.path.join() : '';
  X.pathErr = null;
  if (s < 0 || t < 0) X.pathErr = 'Pick two airports from the suggestions, for example AMS and SYD.';
  else if (s === t) X.pathErr = 'Pick two different airports.';
  const res = X.pathErr ? null : bestPath(s, t, anyRemoved() ? removed : null);
  if (!X.pathErr && !res) X.pathErr = removed[s] || removed[t] ? 'One of these airports is closed. Reopen it in Closures.' : 'No route connects these airports' + (anyRemoved() ? ' with the current closures.' : '.');
  X.path = res ? res.path : null; X.count = res ? res.count : 0; X.pathEnds = [s, t];
  XR.pf = s; XR.pt = t; XR.pick = 'to';
  XS.globe_path = 0;
  if (APP.mode === 'explore') setPathAttribute(X.path); // the story shows its own (enterExplore sets this one)
  setHighlight('xpath', X.path ? X.path.slice(0, -1).map((p, k) => [p, X.path[k + 1]]) : null, PATH_COL,
    { radius: 0.0026, hops: X.path ? X.path.slice(0, -1).map((_, k) => k + 1) : null });
  // (sound effects: a new route found: its flights one after another, a tone higher each, then a chime at its end)
  if (ui && X.path && X.path.join() !== before) {
    const L = X.path.length - 1;
    for (let k = 0; k < L; k++) sfxAct('step', 'globe', NET.code[X.path[k + 1]], { delay: 0.14 * k, force: true, pitch: Math.pow(2, 2 * k / 12), gain: 0.6 });
    sfxAct('ping', 'globe', NET.code[X.path[L]], { delay: 0.14 * L + 0.05 });
  }
  if (ui && X.path) {
    const c = [0, 0, 0];
    X.path.forEach(i => { for (let k = 0; k < 3; k++) c[k] += NET.P[3 * i + k]; });
    const n = Math.hypot(...c) || 1, u = c.map(x => x / n);
    let spread = 0;
    X.path.forEach(i => { spread = Math.max(spread, Math.acos(clamp(u[0] * NET.P[3 * i] + u[1] * NET.P[3 * i + 1] + u[2] * NET.P[3 * i + 2], -1, 1))); });
    flyTo(Math.asin(clamp(u[1], -1, 1)) / D2R, Math.atan2(-u[2], u[0]) / D2R, clamp(0.9 + 3.2 * Math.sin(Math.min(spread, 1.5)), 1.4, 3.6));
  }
  if (draw) { renderAll(); updateExtraLabels(); }
}
function xrClearPath() {
  X.path = null; X.pathErr = null; X.count = 0; X.pathEnds = null;
  if (APP.mode === 'explore') setPathAttribute(null);
  setHighlight('xpath', null);
  renderAll();
}
// in the Paths tab a pick (on the globe, a suggestion) fills the end that is next (From, then To); both filled, the path
function xrSetPathEnd(i) {
  if (XR.pick === 'to') XR.pt = i;
  else { XR.pf = i; XR.pick = 'to'; }
  if (XR.pf >= 0 && XR.pt >= 0) runPath(XR.pf, XR.pt); else renderAll();
}
const xrPathPreset = (s, t) => runPath(s, t);
// the closures: the mode and how many close in its order, and those closed by hand (a list of airports)
function setClosures(m, k, c, ui = true) { X.closeMode = m; X.closeK = clamp(Math.round(k), 0, 300); X.closed = c; updateClosures(ui); }
const setCloseK = k => { k = clamp(Math.round(k), 0, 300); if (k !== X.closeK) setClosures(X.closeMode, k, X.closed); };
const toggleClosed = i => setClosures(X.closeMode, X.closeK, X.closed.includes(i) ? X.closed.filter(j => j !== i) : X.closed.concat(i));
const setClosed = list => setClosures(X.closeMode, X.closeK, list);
function updateClosures(ui = true) {
  const n0 = removed.reduce((n, x) => n + x, 0);
  removed = new Uint8Array(NET.N);
  const ord = X.closeMode === 'btw' ? NET.btwOrd : X.closeMode === 'deg' ? NET.degOrd : PERM;
  for (let k = 0; k < X.closeK; k++) removed[ord[k]] = 1;
  X.closed.forEach(i => { removed[i] = 1; });
  // (sound effects: airports closing, or opening again)
  const n1 = removed.reduce((n, x) => n + x, 0);
  if (ui) { if (n1 > n0) sfxAct('knock'); else if (n1 < n0) sfxAct('rise', null, null, { dur: 1 }); }
  if (APP.mode === 'explore') setClosedAttributes(removed); // the story shows none (enterExplore sets these)
  if (X.sel >= 0) { selLight(X.sel); XS.globe_selp = 0; }
  if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], ui, false);
  renderAll(); updateExtraLabels();
}
// the sliders the panes hold (NUM: the airports closed in the Closures tab, the route lines' brightness in the bar), set
// in place (paneInput, numRow): a slider dragged on the page is kept while the pane is written again round it
const NUM = { closeK: { label: 'Airports closed', min: 0, max: 300, step: 1, col: '#ff5a4b', text: v => v + (X.closed.length ? ` plus ${X.closed.length} by hand` : '') },
  routes: { label: 'Route line brightness', min: 0, max: 1.6, step: 0.05, col: '#46d9ff', text: v => v.toFixed(2) } };
const sOf = (o, v) => v, vOf = (o, s) => s;
const setNum = (key, v) => (key === 'closeK' ? setCloseK(v) : key === 'routes' ? setRoutes(v) : 0);
//#use numOf

// ------------------------------------------------------------ worked out --
// an airport's reach and the network's connectedness, worked out once while the closures stay as they are
const INFO = { aiKey: '', ai: null, ccKey: '', cc: null };
const closeKey = () => X.closeK + X.closeMode + X.closed.join(',');
function airportInfo(i) {
  const k = i + '|' + closeKey();
  if (INFO.aiKey === k) return INFO.ai;
  const { deg } = NET, { dist, order, n } = bfs(i, anyRemoved() ? removed : null);
  let sum = 0, far = i;
  for (let q = 1; q < n; q++) { const v = order[q]; sum += dist[v]; if (dist[v] > dist[far] || (dist[v] === dist[far] && deg[v] > deg[far])) far = v; }
  const nb = Array.from(NET.adj.slice(NET.adjS[i], NET.adjS[i + 1])).sort((a, b) => deg[b] - deg[a]);
  INFO.aiKey = k; INFO.ai = { n, sum, far, farD: dist[far], nb };
  return INFO.ai;
}
function closureInfo() {
  const k = closeKey();
  if (INFO.ccKey !== k) { INFO.ccKey = k; INFO.cc = connectivity(removed); }
  return INFO.cc;
}
function commStats() {
  if (X.commStats) return X.commStats;
  const s = COMM_NAMES.map(() => ({ n: 0, inside: 0, touch: 0, hubs: [] }));
  for (let i = 0; i < NET.N; i++) s[NET.comm[i]].n++;
  for (let e = 0; e < NET.E; e++) {
    const a = NET.comm[NET.eu[e]], b = NET.comm[NET.ev[e]];
    s[a].touch++; if (a !== b) s[b].touch++; else s[a].inside++;
  }
  NET.degOrd.forEach(i => { const h = s[NET.comm[i]].hubs; if (h.length < 3) h.push(NET.code[i]); });
  return (X.commStats = s);
}
// the connected pairs as airports close, three ways, up to 300 (worked out the first time the Closures tab shows)
function curveData() {
  if (X.curve) return X.curve;
  const ks = [], tgt = [], deg = [], rnd = [];
  const perms = [PERM, permutation(11), permutation(12), permutation(13)];
  for (let k = 0; k <= 300; k += 10) {
    const m = new Uint8Array(NET.N), m2 = new Uint8Array(NET.N);
    for (let j = 0; j < k; j++) { m[NET.btwOrd[j]] = 1; m2[NET.degOrd[j]] = 1; }
    let r = 0;
    for (const p of perms) { const m3 = new Uint8Array(NET.N); for (let j = 0; j < k; j++) m3[p[j]] = 1; r += connectivity(m3).pairs; }
    ks.push(k); tgt.push(connectivity(m).pairs); deg.push(connectivity(m2).pairs); rnd.push(r / perms.length);
  }
  return (X.curve = { ks, tgt, deg, rnd });
}
function degBarsHTML(hl) {
  const bins = [[1, 1], [2, 2], [3, 4], [5, 8], [9, 16], [17, 32], [33, 64], [65, 128], [129, 256]];
  const counts = bins.map(([lo, hi]) => Array.from(NET.deg).filter(d => d >= lo && d <= hi).length), mx = Math.max(...counts);
  return `<div class="bars">${bins.map(([lo, hi], k) => `<div class="bar${hl >= lo && hl <= hi ? ' hl' : ''}"><span class="v">${fmt(counts[k])}</span>
    <div class="fill" style="height:${(100 * counts[k] / mx).toFixed(1)}%;background:${hl >= lo && hl <= hi ? 'var(--cyan)' : 'var(--amber)'};opacity:${hl >= lo && hl <= hi ? 1 : 0.75}"></div>
    <span class="k">${lo === hi ? lo : k === 8 ? lo + '+' : lo + '–' + hi}</span></div>`).join('')}</div>`;
}

// ------------------------------------------------------------------ panes --
// each tab described once (PANES), each a function of the state: the page's pane (renderPane) and the headset's (drawPane)
// both come from it, each row with its words for each side where they differ and the headset's sizes where they are not
// the defaults; PANES.bar is the bar under the panel on the page and the footer in the headset
const QUICK = ['AMS', 'ATL', 'ANC', 'DXB', 'SYD', 'USH'];
// the headset's direct flights: as many chips as fit above the pane's foot, then how many are left (as before the panes
// were described once: 72 for a big hub, then 'and 99 more'); the page shows 48 and its own note
function nbChips(ctx, P, nb, x, y, W, bottom) {
  const max = bottom - 34;
  let cx = x, cy = y, n = 0;
  setFont(ctx, vfont(23));
  for (const j of nb) {
    const w = Math.min(W, textW(ctx, NET.code[j]) + 26);
    if (cx + w > x + W) { cx = x; cy += 52; }
    if (cy + 44 > max) break;
    cx += w + 8; n++;
  }
  const h = n ? flow(ctx, P, nb.slice(0, n).map(j => ({ id: 'nb:' + j, label: NET.code[j], fn: () => selectAirport(j) })), x, y, W, max, { px: 23, h: 44 }) : 0;
  if (n >= nb.length) return h;
  setFont(ctx, vfont(21)); ctx.fillStyle = VC.muted; ctx.fillText(`and ${nb.length - n} more`, x, y + h + 8);
  return h + 38;
}
const B = { px: 23, h: 56 };   // (the headset's buttons in the panes)
const PANES = {
  airport: () => {
    const i = X.sel, { code, name, city, country, deg, btw, comm } = NET;
    const rows = [{ search: { page: 'Search an airport, or type AMS to SYD', xr: 'Search an airport or city' }, label: 'Search airports or a route' }];
    if (i < 0) return rows.concat([
      { sub: { page: X.qMiss ? `No airport matches “${X.qMiss}”. Try a three-letter code like LHR, or a city name.` : 'Search above, or click any airport on the globe, to see its routes, rank and reach.',
        xr: 'Point at any airport on the globe and pull the trigger (or pinch) to see its routes, rank and reach. Drag the globe to turn it, push the thumbstick to spin and zoom, hold the grip to move it (both grips: resize it).' }, px: 28, lh: 41, lines: 6, gap: 22 },
      { chips: QUICK.map(c => ({ id: 'quick:' + c, label: `${c} ${NET.city[A(c)]}`, act: () => selectAirport(A(c)) })), px: 23, h: 44 },
    ]);
    const info = airportInfo(i), closed = removed[i], nb = info.nb;
    return rows.concat([
      { title: `${code[i]} ${name[i]}`, px: 34, lh: 42, lines: 2 },
      { sub: `${city[i]}, ${country[i]}`, px: 25, lh: 34, lines: 1, gap: 18 },
      { stats: [['Routes', `${deg[i]}`, `degree, rank ${fmt(NET.degRank[i])} of ${fmt(NET.N)}`],
        ['Betweenness', `${(btw[i] * 100).toFixed(2)}%`, `of shortest paths between other airports pass through, rank ${fmt(NET.btwRank[i])}`],
        ['Community', COMM_NAMES[comm[i]], '', commColor(comm[i])],
        closed ? ['Reach', 'Closed'] : info.n > 1 ? ['Reach', `${(info.sum / (info.n - 1)).toFixed(2)} flights on average to ${fmt(info.n - 1)} airports`, `farthest: ${info.farD} flights, to ${code[info.far]} ${city[info.far]}`] : ['Reach', 'No connections']] },
      { chips: [{ id: 'apath', label: 'Find a path from here', act: () => { xrClearPath(); XR.pf = i; XR.pt = -1; XR.pick = 'to'; pickTab('path'); } },
        { id: 'aclose', label: closed && X.closed.includes(i) ? 'Reopen this airport' : 'Close this airport', act: () => toggleClosed(i) }], ...B },
      { head: `Direct flights to ${deg[i]} airports, biggest first` },
      { chips: nb.slice(0, 48).map(j => ({ id: 'nb:' + j, label: code[j], act: () => selectAirport(j) })), only: 'page' },
      { note: `and ${nb.length - 48} more`, when: () => nb.length > 48, only: 'page' },
      { draw: (ctx, P, x, y, W, bottom) => nbChips(ctx, P, nb, x, y, W, bottom), only: 'xr', gap: 14 },
    ]);
  },
  path: () => {
    const { code, city } = NET, p = X.path, L = p ? p.length - 1 : 0, end = i => (i >= 0 ? code[i] : '');
    const rows = [
      { title: 'Shortest paths', px: 34, lh: 42 },
      { sub: 'Fewest flights between any two airports. Closed airports are avoided.', gap: 18 },
      { ends: [['pf', 'From', 'from'], ['pt', 'To', 'to']].map(([id, label, k]) => ({ id, label, hint: '(pick on the globe)', value: () => end(XR[id]),
        show: () => (XR[id] >= 0 ? `${code[XR[id]]}  ${city[XR[id]]}` : ''), on: () => XR.pick === k, act: () => { XR.pick = k; },
        pick: (i, text) => { const v = i !== null && i !== undefined ? i : findAirport(text); if (v >= 0) { XR.pick = k; xrSetPathEnd(v); } } })) },
      { search: 'Search the airport for the end that is lit', only: 'xr' },
      { chips: [{ id: 'pgo', label: 'Find shortest path', act: () => runPath(findAirport($('#pf').value), findAirport($('#pt').value)) }], only: 'page' },
      { chips: [{ id: 'pre:USH:IKS', label: 'Ushuaia to Tiksi', act: () => xrPathPreset(A('USH'), A('IKS')) }, { id: 'pre:YZG:YPO', label: 'Most remote pair', act: () => xrPathPreset(A('YZG'), A('YPO')) },
        { id: 'prand', label: 'Random pair', act: () => xrPathPreset(Math.floor(Math.random() * NET.N), Math.floor(Math.random() * NET.N)) }], ...B, gap: 24 },
    ];
    if (X.pathErr) rows.push({ sub: X.pathErr, px: 26, lh: 38 });
    else if (!p) rows.push({ sub: { page: 'Choose two airports, or try one of the examples.', xr: 'Point at two airports on the globe, or try one of the examples.' }, px: 26, lh: 38 });
    else {
      const direct = km(p[0], p[L]), flown = p.slice(0, -1).reduce((s, a, k) => s + km(a, p[k + 1]), 0);
      rows.push({ big: `${L} ${L === 1 ? 'flight' : 'flights'}`, col: 'violet' },
        { sub: `${city[p[0]]} and ${city[p[L]]} are ${fmt(direct)} km apart; this routing flies ${fmt(flown)} km. ${X.count > 1 ? `It is one of ${fmt(X.count)} equally short routes.` : 'It is the only route this short.'}`, lines: 4 },
        { list: p.slice(0, -1).map((a, k) => ({ n: k + 1, name: `${code[a]} to ${code[p[k + 1]]}`, line: `${city[a]} to ${city[p[k + 1]]}`, note: `${fmt(km(a, p[k + 1]))} km` })),
          look: 'hops', col: 'violet', more: n => `and ${n} more ${n === 1 ? 'flight' : 'flights'}` });
    }
    return rows;
  },
  hubs: () => {
    const by = X.hubsBy, ord = by === 'deg' ? NET.degOrd : NET.btwOrd, { code, city, deg, btw } = NET;
    const top = NET.degOrd.slice(0, 32).reduce((s, i) => s + deg[i], 0) / (2 * NET.E);
    return [
      { title: 'Hubs', px: 34, lh: 42 },
      { sub: `The 32 biggest airports (1% of all) hold ${Math.round(top * 100)}% of all route ends.`, gap: 16 },
      { chips: [{ id: 'by:deg', label: 'Most routes', on: by === 'deg', act: () => setHubsBy('deg') }, { id: 'by:btw', label: 'Highest betweenness', on: by === 'btw', act: () => setHubsBy('btw') }], ...B },
      { list: ord.slice(0, 15).map((i, k) => ({ id: 'hub:' + i, n: k + 1, name: code[i], line: city[i], note: by === 'deg' ? String(deg[i]) : (btw[i] * 100).toFixed(2) + '%', on: X.sel === i,
        act: () => { selectAirport(i, true, false); } })), max: { page: 15, xr: 12 } },
      { html: () => `<p class="caption" style="margin-top:18px">Airports by number of routes${X.sel >= 0 ? `, with ${esc(code[X.sel])} marked` : ''}</p>${degBarsHTML(X.sel >= 0 ? deg[X.sel] : -1)}`, only: 'page' },
    ];
  },
  communities: () => {
    const s = commStats();
    return [
      { title: 'Communities', px: 34, lh: 42 },
      { sub: `Louvain found ${STATS.nComm} communities (modularity ${STATS.q.toFixed(2)}). Select one to isolate it on the globe.`, gap: 14 },
      { list: COMM_NAMES.map((n, k) => ({ id: 'comm:' + k, name: k === 9 ? STATS.nComm - 9 + ' smaller clusters' : n, note: `${fmt(s[k].n)} airports`, sw: commColor(k), on: X.iso === k,
        small: k === 9 ? 'Grouped together here' : `Hubs ${s[k].hubs.join(', ')}. ${Math.round(100 * s[k].inside / s[k].touch)}% of its routes stay inside.`, act: () => toggleIso(k) })), look: 'legend' },
    ];
  },
  closures: () => {
    const r = closureInfo(), man = X.closed.map(i => ({ id: 'man:' + i, label: NET.code[i] + ' ✕', act: () => toggleClosed(i) }));
    return [
      { title: 'Closures', px: 34, lh: 42 },
      { sub: 'Close airports and see how much of the network still hangs together.', lines: 2 },
      { chips: MODES.map(([m, n]) => ({ id: 'cm:' + m, label: n, on: X.closeMode === m, act: () => setClosures(m, X.closeK, X.closed) })), ...B },
      { num: 'closeK' },
      { chips: [-10, -1, 1, 10].map(d => ({ id: 'k' + (d > 0 ? '+' : '') + d, label: (d > 0 ? '+' : '−') + Math.abs(d), act: () => setCloseK(X.closeK + d) })), only: 'xr', px: 22, h: 52 },
      { big: (r.pairs * 100).toFixed(1) + '%', col: r.pairs > 0.9 ? 'green' : r.pairs > 0.7 ? 'amber' : 'red', h: 72 },
      { sub: 'of airport pairs can still reach each other', lines: 1 },
      { stats: [['Largest group', `${(r.lcc * 100).toFixed(1)}%`, 'of airports in one connected piece'], ['Routes lost', fmt(r.lost), `of ${fmt(NET.E)}`]], only: 'page' },
      { stats: [['Largest group', `${(r.lcc * 100).toFixed(1)}% of airports`], ['Routes lost', `${fmt(r.lost)} of ${fmt(NET.E)}`]], only: 'xr' },
      { plot: () => { const cd = X.tab === 'closures' ? curveData() : X.curve; return cd && { xs: cd.ks, max: 300, base: 0.5, lines: [[cd.rnd, 'green'], [cd.deg, 'amber'], [cd.tgt, 'red']], mark: X.closeK }; },
        label: 'Connected pairs as airports close', keys: [['Most central first', 'red'], ['most routes first', 'amber'], ['random', 'green']], tail: { page: ', up to 300 closures.', xr: '' }, h: 120 },
      man.length ? { head: 'Closed by hand', chips: man } : { head: 'Closed by hand', sub: 'None yet. Use Close this airport on any airport.', lines: 1 },
      { chips: [{ id: 'reopen', label: 'Reopen all airports', act: () => setClosures(X.closeMode, 0, []) }], ...B },
    ];
  },
  bar: [
    { seg: 'Color', items: () => COLORS.map(([v, n]) => ({ id: 'color:' + v, label: n, on: X.color === v, act: () => setView('color', v) })) },
    { seg: 'Pillars', items: () => PILLARS.map(([v, n]) => ({ id: 'pillars:' + v, label: n, on: X.pillars === v, act: () => setView('pillars', v) })) },
    { seg: 'Route lines', num: 'routes', cls: 'opt', only: 'page' },
    { seg: 'Lines', same: true, only: 'xr', items: [{ id: 'rt-', label: '−', w: 56, px: 28, act: () => setRoutes(X.routes - 0.15) }, { id: 'rt+', label: '+', w: 56, px: 28, act: () => setRoutes(X.routes + 0.15) }] },
    { seg: 'Zoom', same: true, only: 'xr', items: [{ id: 'z-', label: '−', w: 56, px: 28, act: () => xrZoom(1.3) }, { id: 'z+', label: '+', w: 56, px: 28, act: () => xrZoom(1 / 1.3) }] },
  ],
};
//#use PANE_ACT paneWords paneRows paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter
//#use chip statsHtml~2 itemAttrs listHtml segHtml plotHtml endsHtml
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  // one click and one input handler for the panes and the bar: each button a pane wrote does what its row says, each
  // slider sets its value in place (paneClick, paneInput); Enter on a community's row as a click (paneEnter)
  for (const el of [$('#explore'), $('#viewctl')]) { el.addEventListener('click', paneClick); el.addEventListener('input', paneInput); }
  $('#explore').addEventListener('keydown', paneEnter);
  renderAll();
  showTab(X.tab);
}
//#use showTab
// a tab picked by hand (the headset's keyboard closes): the look it talks about (the hubs' pillars and colour, the
// communities' colour, the closures' none), and no community isolated outside its tab; a shared room's tab arriving
// (collabApply: showTab) brings its look with it
function pickTab(k) {
  XR.kbd.open = false;
  showTab(k);
  if (k === 'hubs' && X.pillars === 'off') { X.pillars = X.hubsBy; X.color = X.hubsBy; }
  if (k === 'communities') X.color = 'comm';
  if (k === 'closures' && X.color === 'comm') X.color = 'plain';
  if (k !== 'communities') X.iso = -1;
  renderAll(); updateExtraLabels();
}
function renderAll() { renderPanes(); }
// shared rooms: what everyone at a station sees alike in explore mode, from the state described once (XDEF: the tab, the
// scene, then its fields); the camera, the headset's keyboard and the Paths tab's ends being picked are each person's own.
// v: the shape of this state (7 December 2026: 1, the first described once; FORMAT networks-68)
const COLLAB_V = 1;
//#use xOk xApply collabState collabApply
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  const add = (i, html, cls) => {
    const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '', p = [0, 0, 0];   // (p: its place, kept)
    LBL.extra.push({ kind: 'extra', el, set: 'globe', i, h: 'deg', at: () => GL.sets.globe.top(i, 'deg', 0.004, p), o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls] });
  };
  const { code, city, deg } = NET;
  if (X.pillars !== 'off') (X.pillars === 'deg' ? NET.degOrd : NET.btwOrd).slice(0, 8).forEach(i => {
    if (i !== X.sel) add(i, `<b>${code[i]}</b>${X.pillars === 'deg' ? deg[i] : '#' + NET.btwRank[i]}`, X.pillars === 'deg' ? 'amb' : 'grn');
  });
  if (X.path && X.tab === 'path') X.path.forEach(i => add(i, `<b>${code[i]}</b>${esc(city[i])}`, 'vio'));
  if (X.sel >= 0 && !(X.path && X.tab === 'path' && X.path.includes(X.sel))) add(X.sel, `<b>${code[X.sel]}</b>${esc(city[X.sel])}`, 'cyn');
}

// ------------------------------------------------------- globe interaction --
const M4 = new THREE.Matrix4();
function pickAirport(mx, my) {
  const cam = GL.camera, e = M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  const { P } = NET, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, w = window.innerWidth, h = window.innerHeight;
  let best = -1, bd = 196;
  for (let i = 0; i < NET.N; i++) {
    const r = 1 + LIFT + AM.GL.attr.aHDeg[i] * XS.globe_degh + AM.GL.attr.aHBtw[i] * XS.globe_btwh;
    const x = P[3 * i] * r, y = P[3 * i + 1] * r, z = P[3 * i + 2] * r;
    if (P[3 * i] * cx + P[3 * i + 1] * cy + P[3 * i + 2] * cz < 1.0) continue;
    const W = e[3] * x + e[7] * y + e[11] * z + e[15];
    const sx = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / W * 0.5 + 0.5) * w, sy = (-(e[1] * x + e[5] * y + e[9] * z + e[13]) / W * 0.5 + 0.5) * h;
    const d2 = (sx - mx) ** 2 + (sy - my) ** 2 - 6 * Math.sqrt(NET.deg[i] / NET.maxDeg) * 14;
    if (d2 < bd) { bd = d2; best = i; }
  }
  return best;
}
function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map();
  let down = null, pinch = 0;
  cv.addEventListener('pointerdown', ev => {
    orbit.held = true;
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: false };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    const explore = APP.mode === 'explore';
    if (pts.has(ev.pointerId) && explore) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch > 0) orbitZoom(pinch / d);
        pinch = d; down.moved = true; return;
      }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
      if (down && down.moved) orbitDrag(dx, dy);
      tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    const i = pickAirport(ev.clientX, ev.clientY);
    cv.style.cursor = i >= 0 ? 'pointer' : 'grab';
    if (i >= 0) {
      tip.innerHTML = `<b>${esc(NET.code[i])}</b>${esc(NET.city[i])}, ${NET.deg[i]} routes`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
      tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') {
      const i = pickAirport(ev.clientX, ev.clientY);
      if (i >= 0) choosePick({ i });
    }
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null;
    orbitZoom(Math.exp(ev.deltaY * 0.0012));
  }, { passive: false });
}
// ---------------------------------------------------------- the headset --
// What a ray points at (pickWith: a THREE.Raycaster in world coordinates): an airport, as { i }, or null; where it is in
// the set's frame, on top of its pillar (pickPos); its tip (pickText); and a press on it, or a click on the page
// (choosePick: in the Paths tab it fills the end that is next, From then To; elsewhere it picks the airport)
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const i = GL.sets.globe.pick(rc);
  return i >= 0 ? { i } : null;
}
const _pickP = [0, 0, 0], pickPos = p => (p ? GL.sets.globe.top(p.i, 'deg', 0, _pickP) : null);   // (one kept array: read at once)
const pickText = p => [NET.code[p.i], `${NET.city[p.i]}, ${NET.deg[p.i]} routes`];
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (X.tab === 'path') { xrSetPathEnd(p.i); return; }
  if ($('#q')) $('#q').value = NET.code[p.i];
  selectAirport(p.i);
}
// what a pick reads besides the ray: the pillars' heights (pickMemo)
function pickSig(out) { out.push(XS.globe_degh, XS.globe_btwh); }
