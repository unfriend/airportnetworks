// ================================================================ EXPLORE ==
// Explore mode: the globe and six tabs (Airport, Paths, Hubs, Communities, Closures and Globe) and the bar's Colour, Towers
// and Route lines, each described once (PANES: the page's panes and the headset's both drawn from it), and the shared state
// described once (XDEF). What is chosen reaches the globe through its params (exploreMore) and its marks (the set's
// highlight, closed and onPath). The rest is shared: the group @explore-std, less what a globe does its own way
// (@globe-orbit, bindCanvas) and what this story picks. Its words are the story's (src/text.json), read where a pane is written.
const SCENES = [['world', T('scene.world'), T('scene.world.about')]];
const TABS = [['airport', T('tab.airport')], ['path', T('tab.path')], ['hubs', T('tab.hubs')], ['communities', T('tab.communities')], ['closures', T('tab.closures')], ['globe', T('tab.globe')]];
const COLORS = ['plain', 'deg', 'btw', 'comm'].map(v => [v, () => T('color.' + v)]);
const TOWERS = ['off', 'deg', 'btw'].map(v => [v, () => T('towers.' + v)]);
const MODES = ['btw', 'deg', 'rnd'].map(v => [v, () => T('mode.' + v)]);
const isAirport = i => Number.isInteger(i) && i >= 0 && i < NET.N;
// the clock's time and day as words: 13:15 UTC, 20 August (hour: 0 to 24 at Greenwich; day: 1 to 366, in this leap year)
const dayName = d => new Date(Date.UTC(2024, 0, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const clockName = h => { const m = Math.round(h * 60) % 1440; return T('g.hour.at', String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), dayName(X.day)); };
// The shared state beyond the tab and the scene, each field once (its first value, its kind and check, its setter, which
// with ui false changes its field and redraws, nothing more; num or toggle, its control; param, the set's param it drives):
// the closures first (the pick and the path are worked out with them), the airport picked (-1 none), the path's two ends
// (null none; -1 an end not found), the hubs' order, the globe's colour, towers and route lines, the community shown (-1
// none); then the Globe tab's: the time of day and the day, which place the sun (exploreMore), the clouds, the planes, the
// small life and the network brought forward. Airports go by their index in the network
const XDEF = {
  'closeMode closeK closed': { first: ['btw', 0, []], kind: ['str', 'int', 'int[]'], set: (m, k, c, ui) => setClosures(m, k, c, !!ui),
    num: [null, { label: () => T('cl.closed'), min: 0, max: 300, step: 1, col: '#ff5a4b', text: v => v + (X.closed.length ? T('cl.byHand', X.closed.length) : '') }, null],
    ok: (x, n) => (n === 'closeMode' ? MODES.some(m => m[0] === x) : n === 'closed' ? x.every(isAirport) && new Set(x).size === x.length : true) },
  sel: { first: -1, kind: 'int', ok: i => i === -1 || isAirport(i), set: i => selectAirport(i, false), param: 'world_sel' },
  pathEnds: { first: null, kind: 'int[]|null', ok: p => p.length === 2 && p.every(i => i === -1 || isAirport(i)), set: p => (p ? runPath(p[0], p[1], false) : xrClearPath()) },
  hubsBy: { first: 'deg', kind: 'str', in: ['deg', 'btw'] },
  color: { first: 'plain', kind: 'str', in: COLORS.map(c => c[0]), set: v => setView('color', v), param: v => ({ world_wdeg: +(v === 'deg'), world_wbtw: +(v === 'btw'), world_wcomm: +(v === 'comm') }) },
  pillars: { first: 'off', kind: 'str', in: TOWERS.map(c => c[0]), set: v => setView('pillars', v), param: v => ({ world_degh: +(v === 'deg'), world_btwh: +(v === 'btw') }) },
  routes: { first: 0.65, kind: 'num', num: { label: () => T('bar.routes'), min: 0, max: 1.6, step: 0.05, col: '#46d9ff', text: v => v.toFixed(2) }, set: r => setRoutes(r) },
  iso: { first: -1, kind: 'int', ok: k => k >= -1 && k < COMM_NAMES.length, set: k => { X.iso = k; updateExtraLabels(); }, param: 'world_iso' },
  hour: { first: 13.25, kind: 'num', num: { label: () => T('g.hour'), min: 0, max: 24, step: 0.25, col: '#ffb43b', text: clockName } },
  day: { first: 233, kind: 'int', ok: d => d >= 1 && d <= 366 },
  clouds: { first: true, kind: 'bool', toggle: () => T('g.clouds'), param: 'world_cloud' },
  planes: { first: true, kind: 'bool', toggle: () => T('g.planes'), param: 'world_planes' },
  small: { first: true, kind: 'bool', toggle: () => T('g.life'), param: 'world_life' },
  focus: { first: false, kind: 'bool', toggle: () => T('g.focus'), param: v => ({ world_dim: v ? 0.75 : 0 }) },
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 2;
//#use @explore-std -X -STEP -orbit -flyTo -orbitStep -exploreStep -flyNear -showView -collabView -collabSetView -renderAll -pickWith -pickPos -pickText -choosePick -updateExtraLabels -bindCanvas
// the explore camera: a view [az, el, dist, 0, 0, 0] with the globe view's tilt and heading in cur[6] and cur[7]; the
// page's zoom, explore mode opened from the story's camera, its view in a shared room
//#use @globe-orbit -flyTo~2 -orbitDrag
//#use renderAll~2
// what the panes' rows draw with: the search and its suggestions, numbers, lists, the bar, the curve, the path's two ends
//#use searchBox attachSuggest statsHtml~2 itemAttrs listHtml segHtml plotHtml endsHtml
// each person's own beside the shared state: the path found (path, its count of equally short routes, or why none: pathErr),
// when it and the picked airport's routes began to draw (pathT, selT), a query that matched no airport (qMiss); the Paths
// tab's ends being picked are XR.pf, XR.pt and XR.pick (engine/e5_xr.js)
const X = { tab: 'airport', scene: 'world', ctl: {}, t0: 0, ...xFirst(), path: null, count: 0, pathErr: null, pathT: 0, selT: 0, qMiss: null };
const PERM = permutation(7);
let removed = new Uint8Array(NET.N);
const commColor = k => 'rgb(' + COMM_COLORS[k].map(v => Math.round(v * 255)).join(',') + ')';
const anyRemoved = () => removed.some(x => x);

// ------------------------------------------------------ what the globe shows --
// params that jump to their value (what is picked, what draws itself on a clock of its own), the rest eased; the sun and
// the Earth's dimming more slowly than the network's look, as a cloud's shadow passes
const STEP = new Set(['world_sel', 'world_iso', 'world_path', 'world_selp', 'world_x', 'world_xrm']);
const SLOW = { world_sun: 1.6, world_sunl: 1.6, world_dim: 2.5, world_cloud: 2.5, world_planes: 2.5 };
// the tabs about every airport at once, where a path found earlier would only be in the way
const PATH_OFF = new Set(['hubs', 'communities']);
// what XDEF's fields cannot say as one param each: every airport and route there, the closures shown, the path and the
// picked airport's routes drawing themselves from the moment they were found (the routes put out while the Paths tab shows
// a path), the lines stepping back behind a path, and the sun where the clock puts it, reached the short way round
function exploreMore(tg) {
  const now = performance.now(), path = X.path && X.tab === 'path', s = AIRPORTS3D_DATA.sun(X.day, X.hour);
  Object.assign(tg, { world_nodes: 1, world_routes: 1, world_xrm: 1, world_x: 1, world_focus: path ? 1 : 0, world_route_a: X.routes * (path ? 0.3 : 1),
    world_path: X.path && !PATH_OFF.has(X.tab) ? clamp((now - X.pathT) / 700, 0, X.path.length - 1) : 0, world_selp: X.sel >= 0 && !path ? clamp((now - X.selT) / 1400, 0, 1) : 0,
    world_sun: XS.world_sun + (((s[0] - XS.world_sun) % 360) + 540) % 360 - 180, world_sunl: s[1] });
}
function exploreStep(dt, now) {
  const tg = exploreTargets(now);
  for (const n in DEF) {
    const d = tg[n] - XS[n];
    XS[n] = STEP.has(n) || Math.abs(d) < 1e-6 ? tg[n] : XS[n] + d * (1 - Math.exp(-dt * (SLOW[n] || 5)));   // (snapped at the end: a value still shrinking would change the picks' key every frame)
  }
  return XS;
}
// ---------------------------------------------------------------- search --
// the search (a PANES search row in the Airport tab: the shared searchBox and attachSuggest on the page, the keyboard in the
// headset, whose Paths tab has a search row of its own there: a pick fills its From, then its To): the network's
// matches(q, limit) (AIRNET), each airport as its code, its city and country, its routes; two codes with TO (or a
// dash) between them are a route, which shows no suggestions (searchSkip) and is found by runQuery
const searchItem = i => [NET.code[i], `${NET.city[i]}, ${NET.country[i]}`, T('n.routes', NET.deg[i])];
const searchSkip = /\s(to|-|–|>)\s/i;
// (the '/' key brings up the search box: the shared initKeys)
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
// --------------------------------------------------------------- actions --
// Each setter with ui false (a shared room's state arriving) changes its own field and redraws, nothing more; picked by
// hand (ui true) it also sounds, and flies the camera to what it picked
function setView(name, v) {
  X[name] = v;
  renderPane('bar'); updateExtraLabels();
}
const setRoutes = v => { X.routes = clamp(Math.round(v * 20) / 20, NUM.routes.min, NUM.routes.max); renderPane('bar'); };
function setHubsBy(b) { X.hubsBy = b; X.pillars = b; X.color = b; renderAll(); updateExtraLabels(); }
function toggleIso(k) { X.iso = X.iso === k ? -1 : k; if (X.iso >= 0) sfxAct('grow', null, null, { dur: 1.5, pitch: 0.7 }); X.color = 'comm'; renderAll(); updateExtraLabels(); }
const neighbours = i => Array.from(NET.adj.subarray(NET.adjS[i], NET.adjS[i + 1]));
// the airport picked, its routes lit (the ones the closures leave)
function selLight(i) {
  const nb = isAirport(i) ? neighbours(i).filter(j => !removed[j] && !removed[i]) : null;
  GL.sets.world.highlight('sel', nb ? nb.map(j => [i, j]) : null, [0.30, 0.88, 1], { radius: 0.0015, spread: 0.5, seed: i + 1 });
  X.selT = performance.now();
}
// tab: picked by hand from a tab that does not show an airport, the Airport tab comes up (a hub's list keeps its tab)
function selectAirport(i, ui = true, tab = true) {
  if (!isAirport(i)) i = -1;
  X.sel = i; X.qMiss = null;
  selLight(i);
  if (i >= 0 && ui) {
    sfxAct('pick', 'world', NET.code[i]);   // (sound effects: an airport picked)
    flyTo(NET.lat[i], NET.lon[i], clamp(orbit.cur[2] - 1, 0.9, 1.9), 34);
    if (tab && X.tab !== 'airport' && X.tab !== 'path') pickTab('airport');
  }
  renderAll(); updateExtraLabels();   // (the picked airport's label, and the hubs' labels that skip it; a room's sel too)
}
// the shortest path from s to t (-1: an end not found), worked out with the closures; the Paths tab's ends follow it
function runPath(s, t, ui = true, draw = true) {
  const before = X.path ? X.path.join() : '';
  X.pathErr = null;
  // (why none, as the key of its words: the Paths tab says it in the language on show)
  if (s < 0 || t < 0) X.pathErr = 'p.err.ends';
  else if (s === t) X.pathErr = 'p.err.same';
  const res = X.pathErr ? null : bestPath(s, t, anyRemoved() ? removed : null);
  if (!X.pathErr && !res) X.pathErr = removed[s] || removed[t] ? 'p.err.closed' : anyRemoved() ? 'p.err.noneClosed' : 'p.err.none';
  X.path = res ? res.path : null; X.count = res ? res.count : 0; X.pathEnds = [s, t];
  XR.pf = s; XR.pt = t; XR.pick = 'to';
  X.pathT = performance.now();
  if (APP.mode === 'explore') GL.sets.world.onPath(X.path);   // (the story shows its own: enterExplore sets this one)
  GL.sets.world.highlight('xpath', X.path ? X.path.slice(0, -1).map((p, k) => [p, X.path[k + 1]]) : null, PATH_COL,
    { radius: 0.0026, hops: X.path ? X.path.slice(0, -1).map((_, k) => k + 1) : null });
  // (sound effects: a new route found: its flights one after another, a tone higher each, then a chime at its end)
  if (ui && X.path && X.path.join() !== before) {
    const L = X.path.length - 1;
    for (let k = 0; k < L; k++) sfxAct('step', 'world', NET.code[X.path[k + 1]], { delay: 0.14 * k, force: true, pitch: Math.pow(2, 2 * k / 12), gain: 0.6 });
    sfxAct('ping', 'world', NET.code[X.path[L]], { delay: 0.14 * L + 0.05 });
  }
  if (ui && X.path) {
    // (the middle of its airports, from as far as they lie apart)
    const c = [0, 0, 0];
    X.path.forEach(i => { for (let k = 0; k < 3; k++) c[k] += NET.P[3 * i + k]; });
    const m = globeLL(c);
    let far = 0;
    X.path.forEach(i => { far = Math.max(far, globeKm(m[0], m[1], NET.lat[i], NET.lon[i]) / 6371); });
    flyTo(m[0], m[1], clamp(0.5 + 3 * Math.sin(Math.min(far, 1.4)), 0.7, 3.4), 26 * (1 - smooth(far / 0.9)));
  }
  if (draw) { renderAll(); updateExtraLabels(); }
}
function xrClearPath() {
  X.path = null; X.pathErr = null; X.count = 0; X.pathEnds = null;
  if (APP.mode === 'explore') GL.sets.world.onPath(null);
  GL.sets.world.highlight('xpath', null);
  renderAll();
}
// in the Paths tab a pick (on the globe, a suggestion) fills the end that is next (From, then To); both filled, the path
function xrSetPathEnd(i) {
  if (XR.pick === 'to') XR.pt = i;
  else { XR.pf = i; XR.pick = 'to'; }
  if (XR.pf >= 0 && XR.pt >= 0) runPath(XR.pf, XR.pt); else renderAll();
}
// the closures: the mode and how many close in its order, and those closed by hand (a list of airports)
function setClosures(m, k, c, ui = true) { X.closeMode = m; X.closeK = clamp(Math.round(k), NUM.closeK.min, NUM.closeK.max); X.closed = c; updateClosures(ui); }
const toggleClosed = i => setClosures(X.closeMode, X.closeK, X.closed.includes(i) ? X.closed.filter(j => j !== i) : X.closed.concat(i));
function updateClosures(ui = true) {
  const n0 = removed.reduce((n, x) => n + x, 0);
  removed = new Uint8Array(NET.N);
  const ord = X.closeMode === 'btw' ? NET.btwOrd : X.closeMode === 'deg' ? NET.degOrd : PERM;
  for (let k = 0; k < X.closeK; k++) removed[ord[k]] = 1;
  X.closed.forEach(i => { removed[i] = 1; });
  // (sound effects: airports closing, or opening again)
  const n1 = removed.reduce((n, x) => n + x, 0);
  if (ui) { if (n1 > n0) sfxAct('knock'); else if (n1 < n0) sfxAct('rise', null, null, { dur: 1 }); }
  if (APP.mode === 'explore') GL.sets.world.closed(removed);   // (the story shows none: enterExplore sets these)
  if (X.sel >= 0) selLight(X.sel);
  if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], ui, false);
  renderAll(); updateExtraLabels();
}
// the clock and the day as they are this moment (UTC), so the sun stands where it does
function setNow() {
  const d = new Date();
  X.day = (Date.UTC(2024, d.getUTCMonth(), d.getUTCDate()) - Date.UTC(2023, 11, 31)) / 864e5;   // (as dayName counts them)
  X.hour = d.getUTCHours() + d.getUTCMinutes() / 60;
  sfxAct('whoosh', null, null, { dur: 1.2, pitch: 0.7 });
  renderAll();
}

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
  const nb = neighbours(i).sort((a, b) => deg[b] - deg[a]);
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
// the airports by number of routes, the bin of hl routes lit (-1: none)
function degBarsHTML(hl) {
  const B = FACTS.bins, mx = Math.max(...B.map(b => b.n));
  return `<div class="bars">${B.map((b, k) => { const on = hl >= b.lo && hl <= b.hi; return `<div class="bar${on ? ' hl' : ''}"><span class="v">${num(b.n)}</span>
    <div class="fill" style="height:${(100 * b.n / mx).toFixed(1)}%;background:${on ? 'var(--cyan)' : 'var(--amber)'};opacity:${on ? 1 : 0.75}"></div>
    <span class="k">${binName(b, k === B.length - 1)}</span></div>`; }).join('')}</div>`;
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
  setFont(ctx, vfont(21)); ctx.fillStyle = VC.muted; ctx.fillText(T('n.more', nb.length - n), x, y + h + 8);
  return h + 38;
}
const B = { px: 23, h: 56 };   // (the headset's buttons in the panes)
const PANES = {
  airport: () => {
    const i = X.sel, { code, name, city, country, deg, btw, comm } = NET;
    const rows = [{ search: { page: T('a.search'), xr: T('a.search.xr') }, label: T('a.search.label') }];
    if (i < 0) return rows.concat([
      { sub: { page: X.qMiss ? T('a.miss', X.qMiss) : T('a.none'),
        xr: T('a.none.xr') }, px: 28, lh: 41, lines: 6, gap: 22 },
      { chips: QUICK.map(c => ({ id: 'quick:' + c, label: `${c} ${NET.city[A(c)]}`, act: () => selectAirport(A(c)) })), px: 23, h: 44 },
    ]);
    const info = airportInfo(i), closed = removed[i], nb = info.nb;
    return rows.concat([
      { title: `${code[i]} ${name[i]}`, px: 34, lh: 42, lines: 2 },
      { sub: `${city[i]}, ${country[i]}`, px: 25, lh: 34, lines: 1, gap: 18 },
      { stats: [[T('a.routes'), `${deg[i]}`, T('a.routes.note', num(NET.degRank[i]), num(NET.N))],
        [T('a.btw'), `${(btw[i] * 100).toFixed(2)}%`, T('a.btw.note', num(NET.btwRank[i]))],
        [T('a.comm'), COMM_NAMES[comm[i]], '', commColor(comm[i])],
        closed ? [T('a.reach'), T('a.closed')] : info.n > 1 ? [T('a.reach'), T('a.reach.avg', (info.sum / (info.n - 1)).toFixed(2), num(info.n - 1)), T('a.reach.far', info.farD, code[info.far], city[info.far])] : [T('a.reach'), T('a.reach.none')]] },
      { chips: [{ id: 'apath', label: T('a.findPath'), act: () => { xrClearPath(); XR.pf = i; XR.pt = -1; XR.pick = 'to'; pickTab('path'); } },
        { id: 'aclose', label: closed && X.closed.includes(i) ? T('a.reopen') : T('a.close'), act: () => toggleClosed(i) }], ...B },
      { head: T('a.direct', deg[i]) },
      { chips: nb.slice(0, 48).map(j => ({ id: 'nb:' + j, label: code[j], act: () => selectAirport(j) })), only: 'page' },
      { note: T('n.more', nb.length - 48), when: () => nb.length > 48, only: 'page' },
      { draw: (ctx, P, x, y, W, bottom) => nbChips(ctx, P, nb, x, y, W, bottom), only: 'xr', gap: 14 },
    ]);
  },
  path: () => {
    const { code, city } = NET, p = X.path, L = p ? p.length - 1 : 0, end = i => (i >= 0 ? code[i] : '');
    const rows = [
      { title: T('p.title'), px: 34, lh: 42 },
      { sub: T('p.sub'), gap: 18 },
      { ends: [['pf', T('p.from'), 'from'], ['pt', T('p.to'), 'to']].map(([id, label, k]) => ({ id, label, hint: T('p.hint'), value: () => end(XR[id]),
        show: () => (XR[id] >= 0 ? `${code[XR[id]]}  ${city[XR[id]]}` : ''), on: () => XR.pick === k, act: () => { XR.pick = k; },
        pick: (i, text) => { const v = i !== null && i !== undefined ? i : findAirport(text); if (v >= 0) { XR.pick = k; xrSetPathEnd(v); } } })) },
      { search: T('p.search'), only: 'xr' },
      { chips: [{ id: 'pgo', label: T('p.go'), act: () => runPath(findAirport($('#pf').value), findAirport($('#pt').value)) }], only: 'page' },
      { chips: [{ id: 'pre:USH:IKS', label: T('p.ex.ushIks'), act: () => runPath(A('USH'), A('IKS')) }, { id: 'pre:YZG:YPO', label: T('p.ex.remote'), act: () => runPath(A('YZG'), A('YPO')) },
        { id: 'prand', label: T('p.ex.random'), act: () => runPath(Math.floor(Math.random() * NET.N), Math.floor(Math.random() * NET.N)) }], ...B, gap: 24 },
    ];
    if (X.pathErr) rows.push({ sub: T(X.pathErr), px: 26, lh: 38 });
    else if (!p) rows.push({ sub: { page: T('p.choose'), xr: T('p.choose.xr') }, px: 26, lh: 38 });
    else {
      const direct = km(p[0], p[L]), flown = p.slice(0, -1).reduce((s, a, k) => s + km(a, p[k + 1]), 0);
      rows.push({ big: T(L === 1 ? 'p.flights.one' : 'p.flights', L), col: 'violet' },
        { sub: `${T('p.km', city[p[0]], city[p[L]], num(direct), num(flown))} ${X.count > 1 ? T('p.count', num(X.count)) : T('p.only')}`, lines: 4 },
        { list: p.slice(0, -1).map((a, k) => ({ n: k + 1, name: T('p.hop', code[a], code[p[k + 1]]), line: T('p.hop', city[a], city[p[k + 1]]), note: T('p.hop.km', num(km(a, p[k + 1]))) })),
          look: 'hops', col: 'violet', more: n => T(n === 1 ? 'p.more.one' : 'p.more', n) });
    }
    return rows;
  },
  hubs: () => {
    const by = X.hubsBy, ord = by === 'deg' ? NET.degOrd : NET.btwOrd, { code, city, deg, btw } = NET;
    return [
      { title: T('h.title'), px: 34, lh: 42 },
      { sub: T('h.sub', Math.round(FACTS.top * 100)), gap: 16 },
      { chips: [{ id: 'by:deg', label: T('h.byDeg'), on: by === 'deg', act: () => setHubsBy('deg') }, { id: 'by:btw', label: T('h.byBtw'), on: by === 'btw', act: () => setHubsBy('btw') }], ...B },
      { list: ord.slice(0, 15).map((i, k) => ({ id: 'hub:' + i, n: k + 1, name: code[i], line: city[i], note: by === 'deg' ? String(deg[i]) : (btw[i] * 100).toFixed(2) + '%', on: X.sel === i,
        act: () => { selectAirport(i, true, false); } })), max: { page: 15, xr: 12 } },
      { html: () => `<p class="caption" style="margin-top:18px">${T('hubs.caption')}${X.sel >= 0 ? T('h.marked', esc(code[X.sel])) : ''}</p>${degBarsHTML(X.sel >= 0 ? deg[X.sel] : -1)}`, only: 'page' },
    ];
  },
  communities: () => {
    const s = commStats();
    return [
      { title: T('c.title'), px: 34, lh: 42 },
      { sub: T('c.sub', STATS.nComm, STATS.q.toFixed(2)), gap: 14 },
      { list: COMM_NAMES.map((n, k) => ({ id: 'comm:' + k, name: k === 9 ? T('comm.more', STATS.nComm - 9) : n, note: T('n.airports', num(s[k].n)), sw: commColor(k), on: X.iso === k,
        small: k === 9 ? T('c.grouped') : T('c.small', s[k].hubs.join(', '), Math.round(100 * s[k].inside / s[k].touch)), act: () => toggleIso(k) })), look: 'legend' },
    ];
  },
  closures: () => {
    const r = closureInfo(), man = X.closed.map(i => ({ id: 'man:' + i, label: NET.code[i] + ' ✕', act: () => toggleClosed(i) }));
    return [
      { title: T('cl.title'), px: 34, lh: 42 },
      { sub: T('cl.sub'), lines: 2 },
      { chips: MODES.map(([m, n]) => ({ id: 'cm:' + m, label: n(), on: X.closeMode === m, act: () => setClosures(m, X.closeK, X.closed) })), ...B },
      { num: 'closeK' },
      { chips: [-10, -1, 1, 10].map(d => ({ id: 'k' + (d > 0 ? '+' : '') + d, label: (d > 0 ? '+' : '−') + Math.abs(d), act: () => setNum('closeK', X.closeK + d) })), only: 'xr', px: 22, h: 52 },
      { big: (r.pairs * 100).toFixed(1) + '%', col: r.pairs > 0.9 ? 'green' : r.pairs > 0.7 ? 'amber' : 'red', h: 72 },
      { sub: T('cl.pairs'), lines: 1 },
      { stats: [[T('cl.lcc'), `${(r.lcc * 100).toFixed(1)}%`, T('cl.lcc.note')], [T('cl.lost'), num(r.lost), T('cl.of', num(NET.E))]], only: 'page' },
      { stats: [[T('cl.lcc'), T('cl.lcc.xr', (r.lcc * 100).toFixed(1))], [T('cl.lost'), T('cl.lost.xr', num(r.lost), num(NET.E))]], only: 'xr' },
      { plot: () => { const cd = X.tab === 'closures' ? curveData() : X.curve; return cd && { xs: cd.ks, max: 300, base: 0.5, lines: [[cd.rnd, 'green'], [cd.deg, 'amber'], [cd.tgt, 'red']], mark: X.closeK }; },
        label: T('cl.plot'), keys: [[T('cl.plot.btw'), 'red'], [T('cl.plot.deg'), 'amber'], [T('cl.plot.rnd'), 'green']], tail: { page: T('cl.plot.tail'), xr: '' }, h: 120 },
      man.length ? { head: T('cl.hand'), chips: man } : { head: T('cl.hand'), sub: T('cl.hand.none'), lines: 1 },
      { chips: [{ id: 'reopen', label: T('cl.reopen'), act: () => setClosures(X.closeMode, 0, []) }], ...B },
    ];
  },
  // the globe itself: the sun by the clock (its slider, or Now), then the switches, each XDEF's (ctlRow) on one line
  globe: () => [
    { title: T('g.title'), px: 34, lh: 42 },
    { sub: T('g.sub'), gap: 18 },
    { field: 'hour' },
    { chips: [{ id: 'now', label: T('g.now'), act: setNow }], ...B },
    { sub: T('g.hint'), gap: 22 },
    { chips: ['clouds', 'planes', 'small', 'focus'].map(n => ctlRow({ toggle: n }).chips[0]), ...B, gap: 22 },
    { note: T('g.note') },
  ],
  // (the bar's words as it is drawn: a function, as the tabs')
  bar: () => [
    { seg: T('bar.color'), items: () => COLORS.map(([v, n]) => ({ id: 'color:' + v, label: n(), on: X.color === v, act: () => setView('color', v) })) },
    { seg: T('bar.towers'), items: () => TOWERS.map(([v, n]) => ({ id: 'pillars:' + v, label: n(), on: X.pillars === v, act: () => setView('pillars', v) })) },
    { seg: T('bar.lines'), num: 'routes', cls: 'opt', only: 'page' },
    { seg: T('bar.lines.xr'), same: true, only: 'xr', items: [{ id: 'rt-', label: '−', w: 56, px: 28, act: () => setRoutes(X.routes - 0.15) }, { id: 'rt+', label: '+', w: 56, px: 28, act: () => setRoutes(X.routes + 0.15) }] },
    { seg: T('bar.zoom'), same: true, only: 'xr', items: [{ id: 'z-', label: '−', w: 56, px: 28, act: () => xrZoom(1.3) }, { id: 'z+', label: '+', w: 56, px: 28, act: () => xrZoom(1 / 1.3) }] },
  ],
};
// a tab picked by hand, once shown (pickTab): the headset's keyboard closes, the look the tab talks about (the hubs'
// towers and colour, the communities' colour, the closures' none), and no community isolated outside its tab (the Globe
// tab changes nothing: it is about the same view's light); a shared room's tab arriving (collabApply) brings its look
function tabPicked(k) {
  XR.kbd.open = false;
  if (k === 'hubs' && X.pillars === 'off') { X.pillars = X.hubsBy; X.color = X.hubsBy; }
  if (k === 'communities') X.color = 'comm';
  if (k === 'closures' && X.color === 'comm') X.color = 'plain';
  if (k !== 'communities' && k !== 'globe') X.iso = -1;
  renderAll(); updateExtraLabels();
}
// the labels explore mode adds: the eight tallest towers (of the community isolated, if one is), the path's airports, the airport picked, each on its tower's top
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  const add = (i, html, cls) => {
    const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '', p = [0, 0, 0];   // (p: its place, kept)
    LBL.extra.push({ kind: 'extra', el, set: 'world', i, h: true, at: () => GL.sets.world.top(i, true, 0.006, p), o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls] });
  };
  const { code, city, deg } = NET;
  if (X.pillars !== 'off') (X.pillars === 'deg' ? NET.degOrd : NET.btwOrd).filter(i => X.iso < 0 || NET.comm[i] === X.iso).slice(0, 8).forEach(i => {
    if (i !== X.sel) add(i, `<b>${code[i]}</b>${X.pillars === 'deg' ? deg[i] : '#' + NET.btwRank[i]}`, X.pillars === 'deg' ? 'amb' : 'grn');
  });
  if (X.path && X.tab === 'path') X.path.forEach(i => add(i, `<b>${code[i]}</b>${esc(city[i])}`, 'vio'));
  if (X.sel >= 0 && !(X.path && X.tab === 'path' && X.path.includes(X.sel))) add(X.sel, `<b>${code[X.sel]}</b>${esc(city[X.sel])}`, 'cyn');
}

// ------------------------------------------------------- the globe in hand --
// fly the explore camera to look at [lat, lon] from height h over the surface, leaning back by tilt (none in a headset, where
// the globe itself is turned to you)
function flyTo(lat, lon, h, tilt) {
  const c = orbit.cur, to = globeToView([lat, lon, h]).concat([XR.on ? 0 : tilt || 0, 0]);
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: false });
}
// a page's drag by dx, dy pixels turns the globe under the pointer, whichever way the view heads: slower near the ground,
// a pixel as many degrees as it covers there
function orbitDrag(dx, dy) {
  const c = orbit.cur, k = 0.063 * (c[2] - 1) * 500 / Math.max(300, window.innerHeight), a = (c[7] || 0) * D2R, ca = Math.cos(a), sa = Math.sin(a);
  orbit.to = null;
  c[1] = clamp(c[1] + (dy * ca + dx * sa) * k, -84, 84);
  c[0] -= (dx * ca - dy * sa) * k / Math.max(0.2, Math.cos(c[1] * D2R));
}
// and with Shift, the right button or two fingers it leans the view back and turns its heading (up to 65 degrees, near the
// horizon)
function orbitLean(dx, dy) {
  const c = orbit.cur;
  orbit.to = null;
  c[6] = clamp((c[6] || 0) - dy * 0.2, 0, 65); c[7] = (c[7] || 0) + dx * 0.2;
}
function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map();
  let down = null, two = null;
  // (two fingers: how far apart they are and how high their middle is)
  const pair = () => { const [a, b] = [...pts.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  cv.addEventListener('pointerdown', ev => {
    orbit.held = true;
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: pts.size > 1, lean: ev.shiftKey || ev.button === 2 };
    if (pts.size === 2) two = pair();
  });
  cv.addEventListener('pointermove', ev => {
    const explore = APP.mode === 'explore';
    if (pts.has(ev.pointerId) && explore) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
      p[0] = ev.clientX; p[1] = ev.clientY;
      if (pts.size === 2 && two) {
        const q = pair();
        orbit.to = null; orbitZoom(two[0] / Math.max(1, q[0])); orbitLean(0, q[2] - two[2]);
        two = q; down.moved = true; return;
      }
      if (Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
      if (down.moved) (down.lean ? orbitLean : orbitDrag)(dx, dy);
      tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    const p = pickAt(ev.clientX, ev.clientY);
    cv.style.cursor = p ? 'pointer' : 'grab';
    if (p) {
      const [b, more] = pickText(p);
      tip.innerHTML = `<b>${esc(b)}</b>${esc(more)}`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
    }
    tip.style.opacity = p ? 1 : 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) two = null;
    if (APP.mode === 'explore' && down && !down.moved && !down.lean && ev.type === 'pointerup') choosePick(pickAt(ev.clientX, ev.clientY));
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  cv.addEventListener('contextmenu', ev => { if (APP.mode === 'explore') ev.preventDefault(); });
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null;
    orbitZoom(Math.exp(ev.deltaY * 0.0012));
  }, { passive: false });
}
// What a ray points at (a THREE.Raycaster in world coordinates; the mouse's and a controller's): an airport, as { i }, or
// null; where it is in the set's frame, on top of its tower (pickPos); its tip (pickText); a press on it (choosePick: in the
// Paths tab it fills the end that is next, From then To; elsewhere it picks the airport)
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const i = GL.sets.world.pick(rc);
  return i >= 0 ? { i } : null;
}
const _pickP = [0, 0, 0], pickPos = p => (p ? GL.sets.world.top(p.i, true, 0, _pickP) : null);   // (one kept array: read at once)
const pickText = p => [NET.code[p.i], `${NET.city[p.i]}, ${T('n.routes', NET.deg[p.i])}`];
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (X.tab === 'path') { xrSetPathEnd(p.i); return; }
  if ($('#q')) $('#q').value = NET.code[p.i];
  selectAirport(p.i);
}
// what a pick reads besides the ray: the towers' heights (pickMemo)
function pickSig(out) { out.push(XS.world_degh, XS.world_btwh); }
