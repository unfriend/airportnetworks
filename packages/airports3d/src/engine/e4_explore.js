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
    num: [null, { label: () => T('cl.closed'), min: 0, max: 300, step: 1, col: '#ff5a4b', text: v => { const n = X.closed.filter(i => !byCount(i, v)).length; return v + (n ? T('cl.byHand', n) : ''); } }, null],
    ok: (x, n) => (n === 'closeMode' ? MODES.some(m => m[0] === x) : n === 'closed' ? x.every(isAirport) && new Set(x).size === x.length : true) },
  sel: { first: -1, kind: 'int', ok: i => i === -1 || isAirport(i), set: i => selectAirport(i, false), param: 'world_sel' },
  pathEnds: { first: null, kind: 'int[]|null', ok: p => p.length === 2 && p.every(i => i === -1 || isAirport(i)), set: p => (p ? runPath(p[0], p[1], false) : xrClearPath()) },
  hubsBy: { first: 'deg', kind: 'str', in: ['deg', 'btw'] },
  color: { first: 'plain', kind: 'str', in: COLORS.map(c => c[0]), set: v => setView('color', v), param: v => ({ world_wdeg: +(v === 'deg'), world_wbtw: +(v === 'btw'), world_wcomm: +(v === 'comm') }) },
  pillars: { first: 'off', kind: 'str', in: TOWERS.map(c => c[0]), set: v => setView('pillars', v), param: v => ({ world_degh: +(v === 'deg'), world_btwh: +(v === 'btw') }) },
  tabLook: { first: false, kind: 'bool' },      // (the towers and the colour are the Hubs tab's own doing, and go with it; after the two: setting either takes it back)
  routes: { first: 0.8, kind: 'num', num: { label: () => T('bar.routes'), min: 0, max: 1.6, step: 0.05, col: '#46d9ff', text: v => v.toFixed(2) }, set: r => setRoutes(r) },
  iso: { first: -1, kind: 'int', ok: k => k >= -1 && k < COMM_NAMES.length, set: k => { X.iso = k; updateExtraLabels(); }, param: 'world_iso' },
  hour: { first: 14.25, kind: 'num', num: { label: () => T('g.hour'), min: 0, max: 24, step: 0.25, col: '#ffb43b', text: clockName } },
  day: { first: 266, kind: 'int', ok: d => d >= 1 && d <= 366 },
  clouds: { first: true, kind: 'bool', toggle: () => T('g.clouds'), param: v => ({ world_cloud: v ? 0.4 : 0 }) },
  planes: { first: true, kind: 'bool', toggle: () => T('g.planes'), param: 'world_planes' },
  small: { first: true, kind: 'bool', toggle: () => T('g.life'), param: 'world_life' },
  focus: { first: false, kind: 'bool', toggle: () => T('g.focus') },
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 3;
//#use @explore-std -X -STEP -orbit -flyTo -orbitStep -exploreStep -flyNear -showView -collabView -collabSetView -renderAll -pickWith -pickPos -pickText -choosePick -updateExtraLabels -bindCanvas
// the explore camera: a view [az, el, dist, 0, 0, 0] with the globe view's tilt and heading in cur[6] and cur[7]; explore
// mode opened from the story's camera, its view in a shared room (how the hands move it: "the globe in hand", below)
//#use @globe-orbit -flyTo~2 -orbitDrag -orbitStep~2 -orbitZoom
//#use renderAll~2
// what the panes' rows draw with: the search and its suggestions, numbers, lists, the bar, the curve, the path's two ends
//#use searchBox attachSuggest statsHtml~2 itemAttrs listHtml segHtml plotHtml endsHtml
// each person's own beside the shared state: the path found (path, its count of equally short routes, or why none: pathErr),
// when it and the picked airport's routes began to draw (pathT, selT; pathW: the seconds each leg takes, null 0.7 each), a query that matched no airport (qMiss), whether
// the towers up are the Hubs tab's own doing (tabLook); the Paths tab's ends being picked are XR.pf, XR.pt and XR.pick (engine/e5_xr.js)
const X = { tab: 'airport', scene: 'world', ctl: {}, t0: 0, ...xFirst(), path: null, count: 0, pathErr: null, pathT: 0, selT: 0, qMiss: null, pathW: null, pathLon: null };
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
// a path), the lines stepping back behind a path, the Earth stepping back a little behind what is chosen (not near the
// ground, which one came down to see; further with Focus on the network), and the sun where the clock puts it, reached the
// short way round. While the Paths tab shows a path on a page, the light is good enough to see it by: the clock's where
// that is day, else turned to the nearest that is, and it goes along with a flight (pathLon: the longitude looked at; each
// person's own, as the view is; the other tabs have the clock's light)
const pathAt = s => { const w = X.pathW, L = X.path.length - 1; if (!w) return clamp(s / 0.7, 0, L); for (let k = 0; k < L; k++) { if (s < w[k]) return k + Math.max(0, s) / w[k]; s -= w[k]; } return L; };
function exploreMore(tg) {
  const now = performance.now(), path = X.path && X.tab === 'path', s = AIRPORTS3D_DATA.sun(X.day, X.hour);
  if (TOUR.rows) X.pathLon = orbit.cur[0] - 90;
  const day = path && X.pathLon !== null && !XR.on ? near180(X.pathLon - s[0]) : 0, sun = s[0] + day - clamp(day, -40, 40);
  Object.assign(tg, { world_nodes: 1, world_routes: 1, world_xrm: 1, world_x: 1, world_focus: path ? 1 : 0, world_dim: X.focus ? 0.6 : (X.sel >= 0 || path || X.color !== 'plain' || X.pillars !== 'off' ? 0.28 : 0.1) * (XR.on ? 1 : smooth((orbit.cur[2] - 1.1) / 0.8)), world_route_a: X.routes * (path ? 0.3 : 1),
    world_path: X.path && !PATH_OFF.has(X.tab) ? pathAt((now - X.pathT) / 1000) : 0, world_selp: X.sel >= 0 && !path ? clamp((now - X.selT) / 1400, 0, 1) : 0,
    world_sun: XS.world_sun + near180(sun - XS.world_sun), world_sunl: s[1] });
}
function exploreStep(dt, now) {
  const tg = exploreTargets(now);
  for (const n in DEF) {
    const d = tg[n] - XS[n];
    XS[n] = STEP.has(n) || Math.abs(d) < 1e-6 ? tg[n] : XS[n] + d * (1 - Math.exp(-dt * (TOUR.rows ? 5 : SLOW[n] || 5)));   // (snapped at the end: a value still shrinking would change the picks' key every frame)
  }
  return XS;
}
// ---------------------------------------------------------------- search --
// the search (a PANES search row in the Airport tab: the shared searchBox and attachSuggest on the page, the keyboard in the
// headset, whose Paths tab has a search row of its own there: a pick fills its From, then its To): the network's
// matches(q, limit) (AIRNET), each airport as its code, its city and country, its routes; two codes with TO (or a
// dash) between them are a route, which shows no suggestions (searchSkip) and is found by runQuery
const routesN = n => T(n === 1 ? 'n.route' : 'n.routes', n);
const searchItem = i => [NET.code[i], `${NET.city[i]}, ${NET.country[i]}`, routesN(NET.deg[i])];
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
  X[name] = v; X.tabLook = false;
  renderPane('bar'); if (PHONE()) renderPane('globe'); updateExtraLabels();
}
const setRoutes = v => { X.routes = clamp(Math.round(v * 20) / 20, NUM.routes.min, NUM.routes.max); renderPane('bar'); };
function setHubsBy(b) { X.tabLook = X.tabLook || X.pillars === 'off'; X.hubsBy = b; X.pillars = b; X.color = b; renderAll(); updateExtraLabels(); }
// (shown alone, a community is flown to: the middle of its airports, from as far as most of them lie apart; the small ones
// together are everywhere, so the view stays)
function toggleIso(k) {
  X.iso = X.iso === k ? -1 : k; X.color = 'comm';
  if (X.iso >= 0) {
    sfxAct('grow', null, null, { dur: 1.5, pitch: 0.7 });
    const c = [0, 0, 0], own = [];
    for (let i = 0; i < NET.N; i++) if (NET.comm[i] === k) { own.push(i); for (let j = 0; j < 3; j++) c[j] += NET.P[3 * i + j] * NET.deg[i]; }
    const m = globeLL(c), far = own.map(i => globeKm(m[0], m[1], NET.lat[i], NET.lon[i]) / 6371).sort((a, b) => a - b)[Math.floor(own.length * 0.85)];
    if (k !== 9) flyTo(clamp(m[0], -60, 62), m[1], clamp(0.5 + 2.6 * Math.sin(Math.min(far, 1.2)), 0.7, 2.6), 14);
  }
  renderAll(); updateExtraLabels();
}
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
    // (from near the ground it stays near, a little higher for one far away; else from where most of its routes show)
    const h = orbit.cur[2] - 1, far = globeKm(orbit.cur[1], orbit.cur[0] - 90, NET.lat[i], NET.lon[i]) / 6371;
    flyTo(NET.lat[i], NET.lon[i], h < 0.5 ? Math.max(h, 0.07 + 0.43 * smooth(far / 0.8)) : clamp(h, 1, 1.5), 30);
    if (tab && X.tab !== 'airport' && X.tab !== 'path') pickTab('airport');
  }
  renderAll(); updateExtraLabels();   // (the picked airport's label, and the hubs' labels that skip it; a room's sel too)
}
// the shortest path from s to t (-1: an end not found), worked out with the closures; the Paths tab's ends follow it; fly:
// the view goes to it
function runPath(s, t, ui = true, draw = true, fly = ui) {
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
  // (a path worked out again, or from another person's hand, keeps its daylight, or gets that of the side it is seen from)
  X.pathW = null; if (!X.path || X.path.join() !== before || X.pathLon === null) X.pathLon = X.path && !XR.on ? pathView(X.path)[1] : null;
  if (fly && X.path) flyPath(X.path);
  if (draw) { renderAll(); updateExtraLabels(); }
}
// The view of a path: where the most of its way shows, its end above its start above the rest, from as far as that lies
// apart. A long one on a page is flown first: from its start along its legs, one after another as they draw, then out to
// that view (TOUR: ten rows a second, [lon + 90, lat, 1 + height, tilt], worked out as it begins; any hand on the globe
// ends it, the legs draw on)
const TOUR = { rows: null, n: 0, t0: 0 };
function pathView(p) {
  const L = p.length - 1, S = [], at = i => [NET.P[3 * i], NET.P[3 * i + 1], NET.P[3 * i + 2]];
  for (let k = 0; k < L; k++) for (let j = 0; j < 8; j++) { const q = flyAt(p[k], p[k + 1], j / 8); S.push(globeXYZ(q.lat, q.lon, 0)); }
  S.push(at(p[L]));
  let best = null, top = -1e9;
  const look = (la, lo) => {
    const m = globeXYZ(la, lo, 0); let n = 0, far = 0;
    S.forEach((q, j) => { const a = Math.acos(clamp(m[0] * q[0] + m[1] * q[1] + m[2] * q[2], -1, 1)); if (a > 1.2) return; far = Math.max(far, a); n += j === S.length - 1 ? 12 : j === 0 ? 10 : 1; });
    const v = n - 3 * far - Math.abs(la) * 0.004; if (v > top) { top = v; best = [la, lo, far]; }
  };
  const c = [0, 0, 0]; for (const q of S) for (let j = 0; j < 3; j++) c[j] += q[j];
  look(...globeLL(c));
  for (let la = -60; la <= 64; la += 4) for (let lo = -180; lo < 180; lo += 5) look(la, lo);
  const [la, lo, far] = best;
  return [la, lo, clamp(0.35 + 3 * Math.sin(Math.min(far, 1.4)), 0.4, 3.3), 30 * (1 - smooth(far / 0.9))];
}
function flyPath(p) {
  const to = pathView(p), L = p.length - 1, ang = p.slice(0, -1).map((i, k) => legAngle(i, p[k + 1])), all = ang.reduce((x, y) => x + y, 0);
  flyTo(...to); X.pathLon = to[1];
  if (XR.on || all < 1.1) return;
  const w = X.pathW = ang.map(a => 0.7 + 1.05 * a), D = w.reduce((x, y) => x + y, 0), lead = 2.2, tail = 2.6, n = Math.ceil((lead + D + tail) * 10) + 1, R = new Float32Array(n * 4);
  const f = orbit.cur.slice(), P = [];
  for (let i = 0; i < n; i++) { const x = Math.min(pathAt(i / 10 - lead), L - 1e-6), k = Math.floor(x), q = flyAt(p[k], p[k + 1], x - k); P.push([globeXYZ(q.lat, q.lon, 0), Math.log(0.8 + 0.75 * ang[k])]); }
  let lon = f[0];
  for (let i = 0; i < n; i++) {
    const c = [0, 0, 0]; let h = 0, sum = 0;
    for (let j = -12; j <= 12; j++) { const q = P[clamp(i + j, 0, n - 1)], g = Math.exp(-j * j / 45); for (let k = 0; k < 3; k++) c[k] += g * q[0][k]; h += g * q[1]; sum += g; }
    const m = globeLL(c), a = smooth(i / 10 / lead), b = smooth((i / 10 - lead - D + 0.5) / tail);
    lon += near180(m[1] + 90 - lon);
    const mix = (x, y, z) => { const u = x + (y - x) * a; return u + (z - u) * b; }, o0 = lon + near180(f[0] - lon), o1 = lon + near180(to[1] + 90 - lon), far = Math.abs(lon - o0) * D2R;
    R[4 * i] = mix(o0, lon, o1); R[4 * i + 1] = mix(f[1], clamp(m[0], -62, 70), to[0]);
    R[4 * i + 2] = 1 + Math.exp(mix(Math.log(f[2] - 1), h / sum, Math.log(to[2])) + 1.2 * Math.min(1, far) * a * (1 - a)); R[4 * i + 3] = mix(f[6] || 0, 24, to[3]);
  }
  const now = performance.now();
  Object.assign(TOUR, { rows: R, n, t0: now }); X.pathT = now + lead * 1000;   // (one clock for the camera and the plane)
}
// a frame of it, softly between its rows; false once it is over (a frame's own time can lie a moment before the click's:
// no row before the first, or the sun and the view would be no number from then on)
function tourStep(now) {
  const c = orbit.cur, R = TOUR.rows, x = Math.max(0, now - TOUR.t0) / 100, i = Math.floor(x), u = x - i, w0 = 0.5 * (1 - u) * (1 - u), w2 = 0.5 * u * u, w1 = 1 - w0 - w2;
  if (i >= TOUR.n - 1) return false;
  const a = 4 * Math.max(0, i - 1), b = 4 * i, d = 4 * (i + 1);
  for (let k = 0; k < 3; k++) c[k] = R[a + k] * w0 + R[b + k] * w1 + R[d + k] * w2;
  c[6] = R[a + 3] * w0 + R[b + 3] * w1 + R[d + 3] * w2; c[7] = (c[7] || 0) * 0.94;
  return true;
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
// the closures: the mode and how many close in its order, and those closed by hand (a list of airports); byCount: whether
// the first k of the order hold an airport
const closeOrd = () => (X.closeMode === 'btw' ? NET.btwOrd : X.closeMode === 'deg' ? NET.degOrd : PERM);
const byCount = (i, k = X.closeK) => { const o = closeOrd(); for (let j = 0; j < k; j++) if (o[j] === i) return true; return false; };
function setClosures(m, k, c, ui = true) { X.closeMode = m; X.closeK = clamp(Math.round(k), NUM.closeK.min, NUM.closeK.max); X.closed = c; updateClosures(ui); }
const toggleClosed = i => setClosures(X.closeMode, X.closeK, X.closed.includes(i) ? X.closed.filter(j => j !== i) : X.closed.concat(i));
function updateClosures(ui = true) {
  const n0 = removed.reduce((n, x) => n + x, 0);
  removed = new Uint8Array(NET.N);
  const ord = closeOrd();
  for (let k = 0; k < X.closeK; k++) removed[ord[k]] = 1;
  X.closed.forEach(i => { removed[i] = 1; });
  // (sound effects: airports closing, or opening again)
  const n1 = removed.reduce((n, x) => n + x, 0);
  if (ui) { if (n1 > n0) sfxAct('knock'); else if (n1 < n0) sfxAct('rise', null, null, { dur: 1 }); }
  if (APP.mode === 'explore') GL.sets.world.closed(removed);   // (the story shows none: enterExplore sets these)
  if (X.sel >= 0) selLight(X.sel);
  if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], ui, false, false);   // (the view stays on what closes)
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

// the three curves, each named as its button is and in its colour; on the page with the words of its two axes round it
const curvePlot = () => { const cd = X.tab === 'closures' ? curveData() : X.curve; return cd && { xs: cd.ks, max: 300, base: 0.5, lines: [[cd.rnd, 'green'], [cd.deg, 'amber'], [cd.tgt, 'red']], mark: X.closeK }; };
const curveLook = () => ({ label: T('cl.plot'), head: T('cl.plot.y.xr'), keys: [[T('cl.plot.btw'), 'red'], [T('cl.plot.deg'), 'amber'], [T('cl.plot.rnd'), 'green']], tail: '', h: 120 });
function curveHtml() {
  const h = plotHtml({ plot: curvePlot, ...curveLook() }), k = h.indexOf('</svg>') + 6, small = 'font-size: 12px; color: var(--muted)', at = (y, w) => `<span style="position: absolute; right: 2px; top: ${y}; ${small}; background: var(--panel-solid); padding: 0 3px; border-radius: 3px; opacity: 0.85">${w}</span>`;
  if (k < 6) return '';
  return `${h.slice(k)}<div style="position: relative">${h.slice(0, k)}${at('0', '100%')}${at('calc(50% - 5px)', '50%')}</div><div style="display: flex; justify-content: space-between; ${small}"><span>${T('cl.plot.y0')}</span><span>${T('cl.plot.y1')}</span></div>`;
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
const BAR = () => XR.on || !PHONE();   // (the bar's own controls: a phone has them in the Globe tab)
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
        closed ? [T('a.reach'), T('a.closed')] : info.n === 2 ? [T('a.reach'), T('a.reach.one', code[info.far], city[info.far])] : info.n > 1 ? [T('a.reach'), T('a.reach.avg', (info.sum / (info.n - 1)).toFixed(2), num(info.n - 1)), T(info.farD === 1 ? 'a.reach.far.one' : 'a.reach.far', info.farD, code[info.far], city[info.far])] : [T('a.reach'), T('a.reach.none')]] },
      { chips: [{ id: 'apath', label: T('a.findPath'), act: () => { xrClearPath(); XR.pf = i; XR.pt = -1; XR.pick = 'to'; pickTab('path'); } },
        ...(byCount(i) ? [] : [{ id: 'aclose', label: closed ? T('a.reopen') : T('a.close'), act: () => toggleClosed(i) }])], ...B },      // (one that the Closures tab's count closes opens there)
      { head: T(deg[i] === 1 ? 'a.direct.one' : 'a.direct', deg[i]) },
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
        act: () => { selectAirport(i, true, false); } })), max: { page: 15, xr: 12 }, head: T('h.head.' + by) },
      { html: () => `<p class="caption" style="margin-top:18px">${T('hubs.caption')}${X.sel >= 0 ? T('h.marked', esc(code[X.sel])) : ''}</p>${degBarsHTML(X.sel >= 0 ? deg[X.sel] : -1)}`, only: 'page' },
    ];
  },
  communities: () => {
    const s = commStats();
    return [
      { title: T('c.title'), px: 34, lh: 42 },
      { sub: T('c.sub', STATS.nComm), gap: 14 },
      { list: COMM_NAMES.map((n, k) => ({ id: 'comm:' + k, name: k === 9 ? T('comm.more', STATS.nComm - 9) : n, note: T('n.airports', num(s[k].n)), sw: commColor(k), on: X.iso === k,
        small: k === 9 ? T('c.grouped') : T('c.small', s[k].hubs.join(', '), Math.round(100 * s[k].inside / s[k].touch)), act: () => toggleIso(k) })), look: 'legend' },
      { note: T('c.note', STATS.q.toFixed(2)), only: 'page' },
    ];
  },
  closures: () => {
    const r = closureInfo(), man = X.closed.map(i => ({ id: 'man:' + i, label: NET.code[i] + ' ✕', act: () => toggleClosed(i) }));
    return [
      { title: T('cl.title'), px: 34, lh: 42 },
      { sub: T('cl.sub'), lines: 2 },
      { chips: MODES.map(([m, n]) => ({ id: 'cm:' + m, label: n(), on: X.closeMode === m, act: () => setClosures(m, X.closeK, X.closed) })), ...B },
      { num: 'closeK' },
      { chips: [-10, -1, 1, 10].map(d => ({ id: 'k' + (d > 0 ? '+' : '') + d, label: (d > 0 ? '+' : '−') + Math.abs(d), act: () => setNum('closeK', X.closeK + d) })), px: 22, h: 52 },
      { big: (r.pairs * 100).toFixed(1) + '%', col: r.pairs > 0.9 ? 'green' : r.pairs > 0.7 ? 'amber' : 'red', h: 72 },
      { sub: T('cl.pairs'), lines: 1 },
      { plot: curvePlot, ...curveLook(), only: 'xr' }, { head: T('cl.plot.y'), html: () => curveHtml(), only: 'page' },
      { stats: [[T('cl.lcc'), `${(r.lcc * 100).toFixed(1)}%`, T('cl.lcc.note')], [T('cl.lost'), num(r.lost), T('cl.of', num(NET.E))]], only: 'page' },
      { stats: [[T('cl.lcc'), T('cl.lcc.xr', (r.lcc * 100).toFixed(1))], [T('cl.lost'), T('cl.lost.xr', num(r.lost), num(NET.E))]], only: 'xr' },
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
    // (a phone's bar has no room for them: the colour and the towers, here)
    { head: T('bar.color'), chips: COLORS.map(([v, n]) => ({ id: 'color:' + v, label: n(), on: X.color === v, act: () => setView('color', v) })), only: 'page', when: PHONE },
    { head: T('bar.towers'), chips: TOWERS.map(([v, n]) => ({ id: 'pillars:' + v, label: n(), on: X.pillars === v, act: () => setView('pillars', v) })), only: 'page', when: PHONE },
    { note: T('g.note') },
  ],
  // (the bar's words as it is drawn: a function, as the tabs')
  bar: () => [
    { html: () => `<span style="font-size: 14px; color: #dfe9f6">${esc(T('ph.hint'))}</span>`, only: 'page', when: PHONE },
    { seg: T('bar.color'), when: BAR, items: () => COLORS.map(([v, n]) => ({ id: 'color:' + v, label: n(), on: X.color === v, act: () => setView('color', v) })) },
    { seg: T('bar.towers'), when: BAR, items: () => TOWERS.map(([v, n]) => ({ id: 'pillars:' + v, label: n(), on: X.pillars === v, act: () => { if (X.tab === 'hubs' && v !== 'off') X.hubsBy = v; setView('pillars', v); renderAll(); } })) },
    { seg: T('bar.lines'), num: 'routes', cls: 'opt', only: 'page', when: BAR },
    { html: () => `<div class="grp" style="margin-left: auto"><button class="btn" type="button" data-act="replay">${esc(T('back.start'))}</button></div>`, acts: { 'data-act="replay"': () => APP.enterStory(0) }, only: 'page', when: () => !PHONE() && APP.left > 0 },
    { seg: T('bar.lines.xr'), same: true, only: 'xr', items: [{ id: 'rt-', label: '−', w: 56, px: 28, act: () => setRoutes(X.routes - 0.15) }, { id: 'rt+', label: '+', w: 56, px: 28, act: () => setRoutes(X.routes + 0.15) }] },
    { seg: T('bar.zoom'), same: true, only: 'xr', items: [{ id: 'z-', label: '−', w: 56, px: 28, act: () => xrZoom(1.3) }, { id: 'z+', label: '+', w: 56, px: 28, act: () => xrZoom(1 / 1.3) }] },
  ],
};
// a tab picked by hand, once shown (pickTab): the headset's keyboard closes, the look the tab talks about (the hubs'
// towers and colour, taken down again by the next tab if they were not asked for in the bar; the communities' colour, the
// closures' none), and no community isolated outside its tab (the Globe tab changes nothing: it is about the same view's
// light); a shared room's tab arriving (collabApply) brings its look. A tab about every airport at once, picked on a page
// from near the ground, goes back up to where the network shows
function tabPicked(k) {
  XR.kbd.open = false;
  if (X.tabLook && k !== 'hubs' && k !== 'globe') { X.tabLook = false; X.pillars = 'off'; if (X.color === X.hubsBy) X.color = 'plain'; }
  if (k === 'hubs' && X.pillars === 'off') { X.pillars = X.hubsBy; X.color = X.hubsBy; X.tabLook = true; }
  // (the hubs' towers stand up where most of them are: over Europe, North America or East Asia, whichever is nearest)
  if (!XR.on && k === 'hubs' && X.tabLook && !X.path) { const lo = near180(orbit.cur[0] - 90), at = [[51, 6], [41, -90], [36, 112]].reduce((a, b) => (Math.abs(near180(b[1] - lo)) < Math.abs(near180(a[1] - lo)) ? b : a)); flyTo(...at, 2.1, 34); }
  else if (!XR.on && orbit.cur[2] < 2.1 && (k === 'closures' || PATH_OFF.has(k))) flyTo(orbit.to ? orbit.to[1] : orbit.cur[1], (orbit.to || orbit.cur)[0] - 90, k === 'hubs' ? 1.5 : 2.1, k === 'hubs' ? 34 : 14);
  if (k === 'communities') X.color = 'comm';
  if (k === 'closures' && X.color === 'comm') X.color = 'plain';
  if (k !== 'communities' && k !== 'globe') X.iso = -1;
  renderAll(); updateExtraLabels();
}
// the biggest hubs, each the biggest within 3,400 km
const HUBS = NET.degOrd.slice(0, 100).reduce((a, i) => (a.every(j => km(i, j) > 3400) ? a.concat(i) : a), []);
// The key: what the colours and the towers mean, whenever one is on, over the bar beside the panel (over the sheet on a
// phone), and the communities' names over a phone's globe while the story tells of them; a phone's sheet peeking in, with
// the airport picked or the path found (a tap opens the shell's drawer, at the search box where nothing is picked). Both
// are this story's own, in #labels, and go with it
const KEYS = { el: null, peek: null, s: null, at: '' };
const PHONE = () => GL.bare || !GL.wide;
function keyDraw() {
  if (XR.on || !GL.renderer) return;
  const ex = APP.mode === 'explore', bare = GL.bare, box = $('#labels'), st = !ex && bare && curCh && curCh.key === 'communities';
  if (!KEYS.el || !KEYS.el.isConnected) {
    KEYS.el = document.createElement('div'); KEYS.peek = document.createElement('button'); KEYS.s = null;
    KEYS.el.style.cssText = 'position: absolute; display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: center; padding: 6px 12px; border-radius: 8px; background: rgba(3, 8, 16, 0.62); color: #dfe9f6; font-size: 13px; line-height: 1.35; max-width: min(34rem, calc(100vw - 24px)); box-sizing: border-box';
    KEYS.peek.type = 'button'; KEYS.peek.innerHTML = '<i style="display: block; width: 44px; height: 5px; margin: 0 auto 9px; border-radius: 3px; background: var(--faint)"></i><span></span>'; KEYS.w = null;
    KEYS.peek.style.cssText = 'position: absolute; left: 0; right: 0; bottom: var(--fc-bot); width: 100%; box-sizing: border-box; padding: 8px 16px 12px; border: 0; border-radius: 14px 14px 0 0; background: #0c1420; color: #e8eef7; --muted: #a4b3c7; --faint: #76869c; --line: rgba(160, 178, 202, 0.2); --chip: rgba(160, 178, 202, 0.12); font: inherit; font-size: 16px; pointer-events: auto; cursor: pointer';
    KEYS.peek.addEventListener('click', () => { if (X.tab !== 'airport' && X.sel < 0) pickTab('airport'); $('#fcCtl').click(); const q = $('#q'); if (q && X.tab === 'airport' && X.sel < 0) q.focus(); });
    box.append(KEYS.el, KEYS.peek);
  }
  const ramp = (c, a) => `<i style="display: inline-block; width: 74px; height: 8px; border-radius: 4px; margin: 0 7px; vertical-align: 1px; background: linear-gradient(to right, ${c.map((x, k) => `rgb(${x.map(v => Math.round(255 * v)).join(',')}) ${100 * a[k]}%`).join(', ')})"></i>`;
  const by = { deg: () => ramp(DEG_COLS, DEG_AT), btw: () => ramp([[0.10, 0.42, 0.38], [0.22, 0.95, 0.52], [0.92, 1, 0.95]], [0, 0.45, 1]) }, col = X.color, tow = X.pillars, out = [];
  if (by[col]) out.push(`<span>${esc(T('key.few'))}${by[col]()}${esc(T('key.many.' + col))}</span>`);
  if (col === 'comm' && !(X.tab === 'communities' && !bare)) COMM_NAMES.forEach((n, k) => { if (X.iso < 0 || X.iso === k) out.push(`<span><i style="display: inline-block; width: 10px; height: 10px; border-radius: 5px; margin-right: 6px; background: ${commColor(k)}"></i>${k === 9 ? T('comm.more', STATS.nComm - 9) : esc(n)}</span>`); });
  if (tow !== 'off') out.push(`<span>${esc(T('key.tower.' + tow))}</span>`);
  // (a phone's sheet says what was tapped, or the path found, and opens on the rest of it)
  if (ex && bare) {
    const p = X.tab === 'path' && X.path, i = X.sel, two = (b, w, more) => `<b style="font-weight: 700; margin-right: 6px">${esc(b)}</b>${esc(w)}<br><small style="font-size: 14px; color: var(--muted)">${esc(more)}</small>`;
    const w = p ? two(T('p.hop', NET.code[p[0]], NET.code[p[p.length - 1]]), '', T(p.length === 2 ? 'p.flights.one' : 'p.flights', p.length - 1)) : i >= 0 ? two(NET.code[i], `${NET.city[i]}, ${NET.country[i]}`, rankText(i)) : esc(T('ph.search'));
    if (w !== KEYS.w) { KEYS.w = w; const el = KEYS.peek.lastChild; el.innerHTML = w; el.style.cssText = 'display: block; text-align: left; box-sizing: border-box; min-height: 47px; line-height: 1.4; ' + (p || i >= 0 ? 'padding: 0 2px' : 'padding: 12px 14px; border: 1px solid var(--line); border-radius: 8px; background: var(--chip); color: var(--muted)'); }
  }
  const h = ex ? out.join('') : st ? COMM_NAMES.map((n, k) => `<span style="width: calc(${k % 2 ? 56 : 44}% - 6px); white-space: nowrap"><i style="display: inline-block; width: 9px; height: 9px; border-radius: 5px; margin-right: 6px; background: ${commColor(k)}"></i>${k === 9 ? T('comm.more', STATS.nComm - 9) : esc(n)}</span>`).join('') : '';
  const at = [ex, bare, GL.wide, window.innerWidth, window.innerHeight].join();
  if (h === KEYS.s && at === KEYS.at) return;
  KEYS.s = h; KEYS.at = at;
  KEYS.peek.style.display = ex && bare ? '' : 'none';
  const top = ex && bare ? KEYS.peek.getBoundingClientRect().top : $('#bar').getBoundingClientRect().top, pr = $('#panel').getBoundingClientRect();
  KEEP.foot = ex && bare ? top : 1e9;
  KEYS.el.style.display = h && (bare || GL.wide) ? 'flex' : 'none'; KEYS.el.innerHTML = h;
  KEYS.el.style.left = (GL.wide && !bare ? pr.right + 14 : 12) + 'px'; KEYS.el.style.bottom = st ? '' : (window.innerHeight - top + 10) + 'px';
  // (in the story, a phone's communities are named over the globe)
  Object.assign(KEYS.el.style, st ? { top: 'calc(var(--fc-top) + 58px)', right: '12px', maxWidth: 'none', background: 'none', padding: '0 2px', gap: '3px 12px', fontSize: '12px' } : { top: '', right: '', maxWidth: 'min(34rem, calc(100vw - 24px))', background: 'rgba(3, 8, 16, 0.62)', padding: '6px 12px', gap: '4px 16px', fontSize: '13px' });
  const r = KEYS.el.getBoundingClientRect(), b = KEEP.key; b[0] = r.left - 4; b[1] = r.top - 4; b[2] = r.width ? r.width + 8 : 0; b[3] = r.height + 8;
}
// the labels explore mode adds: the eight tallest towers (of the community isolated, if one is), the path's airports, the airport picked, each on its tower's top
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  const add = (i, html, cls, more) => {
    const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '', p = [0, 0, 0];   // (p: its place, kept)
    LBL.extra.push({ kind: 'extra', el, set: 'world', i, ...more, at: () => GL.sets.world.top(i, true, 0.006 * clamp((orbit.cur[2] - 1) / 0.9, 0.15, 1), p), o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls] });
  };
  const { code, city, deg } = NET;
  // (in a headset, which draws each label by itself, none too near a taller one's)
  const far = (a, i) => (!XR.on || a.every(j => km(i, j) > 1500) ? a.concat(i) : a);
  if (X.pillars !== 'off') (X.pillars === 'deg' ? NET.degOrd : NET.btwOrd).filter(i => X.iso < 0 || NET.comm[i] === X.iso).slice(0, 8).reduce(far, []).forEach(i => {
    if (i !== X.sel) add(i, `<b>${code[i]}</b>${X.pillars === 'deg' ? deg[i] : '#' + NET.btwRank[i]}`, X.pillars === 'deg' ? 'amb' : 'grn', { lead: true });
  });
  if (X.path && X.tab === 'path') X.path.forEach((i, k, p) => add(i, (k ? `${k} · ` : '') + `<b>${code[i]}</b>${esc(city[i])}<span class="bk">, ${esc(T('lbl.back'))}</span>`, 'vio', { hop: k, end: !XR.on && (k === 0 || k === p.length - 1) }));
  // (nothing chosen: a few big hubs named, one a region, to find one's way by and to pick; on the page alone, a headset
  // draws each label by itself)
  else if (!XR.on && X.sel < 0 && X.pillars === 'off' && X.iso < 0) HUBS.forEach(i => add(i, `<b>${code[i]}</b>${esc(city[i])}`));
  keyDraw();
  if (X.sel >= 0 && !(X.path && X.tab === 'path' && X.path.includes(X.sel))) add(X.sel, `<b>${code[X.sel]}</b>${esc(city[X.sel])}`, 'cyn', { lead: X.pillars !== 'off' });
}

// ------------------------------------------------------- the globe in hand --
// The view in explore mode is orbit.cur: [lon + 90, lat, 1 + height, 0, 0, 0, tilt, heading]. On a page the pointer holds the
// ground: a drag keeps the place that was gripped under it, whatever the height, the lean and the heading, and let go on
// the move the globe turns on and comes to rest; the wheel and a pinch come down towards what is under the pointer, down to
// GLOBE.zoom[0] over the ground; the arrow keys, + and - do the same. As the view comes down it leans back by itself
// (leanAt), so that near the ground the horizon and the mountains show.
// HAND: the ground held (on; the pointer's x, y; the place's lat, lon), the turn's speed (vo, vl: degrees a second in
// longitude and latitude, measured while dragging, then dying away), the height the wheel asks for (z, its logarithm; null:
// none), the keys down, eased (kx, ky, kz), what the land under the view asks of it (handGround: g, free, k) and the view a
// frame ago
const HAND = { on: false, x: 0, y: 0, lat: 0, lon: 0, drag: false, vo: 0, vl: 0, z: null, keys: {}, kx: 0, ky: 0, kz: 0, g: 0, free: 90, k: 1, at: 0, o0: 0, l0: 0, mx: 0, my: 0 };
const near180 = d => ((d % 360) + 540) % 360 - 180;
// how far the view leans back by itself at height h: upright over the whole globe, near the horizon at the ground
const leanAt = h => 70 * clamp(1 - Math.log(h / GLOBE.zoom[0]) / Math.log(2.8 / GLOBE.zoom[0]), 0, 1);
const LEAN_MAX = 76;
// everything the hands were doing stops (a flight begins, the story comes back)
function handStop() { TOUR.rows = null; Object.assign(HAND, { on: false, vo: 0, vl: 0, z: null, kx: 0, ky: 0, kz: 0 }); }
// fly the explore camera to look at [lat, lon] from height h over the surface, leaning back by tilt or as far as that height
// does by itself (none in a headset, where the globe itself is turned to you). A far flight climbs on its way (hop), so that
// the globe is seen to turn, and takes longer
function flyTo(lat, lon, h, tilt) {
  handStop();
  const c = orbit.cur, xr = XR.on, to = globeToView([lat, lon, h]).concat([xr ? 0 : Math.max(tilt || 0, leanAt(h)), 0]);
  c[7] = near180(c[7] || 0);
  to[0] = c[0] + near180(to[0] - c[0]);
  const h0 = Math.max(c[2] - 1, 1e-3), a = Math.hypot(to[1] - c[1], (to[0] - c[0]) * Math.cos((to[1] + c[1]) / 2 * D2R)) * D2R;
  const hop = xr ? 0 : Math.max(0, Math.log(Math.min(3, 0.03 + 1.6 * a)) - Math.log(h0 * h) / 2);
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: false, hop, dur: xr ? 1.4 : clamp(0.9 + 0.7 * a + 0.3 * Math.abs(Math.log(h / h0)) + 0.3 * hop, 1, 3.6) });
}
// a flight's step (the height on a log scale, its climb on the way; written into orbit.cur, no new array a frame); with none,
// on a page, what the hands left moving
function orbitStep(now) {
  const c = orbit.cur, dt = clamp((now - HAND.at) / 1000, 0, 0.1); HAND.at = now;
  if (!XR.on) handGround(dt);
  if (!orbit.to) { TOUR.rows = null; if (!XR.on) handStep(dt); return; }
  if (TOUR.rows) { if (tourStep(now)) return; TOUR.rows = null; for (let k = 0; k < c.length; k++) c[k] = orbit.to[k] || 0; orbit.to = null; return; }
  const x = smooth((now - orbit.t0) / ((orbit.fast ? 0.25 : orbit.dur) * 1000)), f = orbit.from, t = orbit.to;   // fast: a view from the room
  const up = XR.on || orbit.fast ? 0 : 4 * x * (1 - x), hop = up * (orbit.hop || 0);   // (up: how far into its climb, more upright the higher it goes)
  for (let k = 0; k < f.length; k++) if (k !== 2) c[k] = (f[k] + ((t[k] || 0) - f[k]) * x) * (k === 6 ? 1 - 0.8 * up * Math.min(1, orbit.hop || 0) : 1);
  const a = Math.log(Math.max(f[2] - 1, 1e-3)), b = Math.log(Math.max(t[2] - 1, 1e-3));
  c[2] = 1 + Math.exp(a + (b - a) * x + hop);
  if (x >= 1) { orbit.to = null; orbit.fast = false; orbit.hop = 0; }
}
// what the land asks of a view near it, each eased, none of it far out: how much higher the view stands (g: on the land it
// looks at, higher still where the eye would come too near a mountain), how far it may lean before a mountain on the way
// stands before the place looked at (free, degrees); applyCamera reads both. And the lit routes drawn thinner the nearer
// one is (k), or they would fill the picture
const _hgP = [0, 0, 0];
function handGround(dt) {
  const c = orbit.cur, h = c[2] - 1, w = 1 - smooth((h - 0.3) / 0.7), land = GL.sets.world.W.height, ez = 1 - Math.exp(-dt * 4); let g = 0, free = 90;
  if (w > 0 && land) {
    const la = c[1], lo = c[0] - 90, ti = Math.min(c[6] || 0, HAND.free) * D2R, he = (c[7] || 0) * D2R, far = h * Math.sin(ti), eo = Math.max(0.1, Math.cos(la * D2R)) * D2R;
    // (the land x radians back from the place looked at, towards the eye)
    const back = x => land(globeXYZ(clamp(la - x * Math.cos(he) / D2R, -89, 89), lo - x * Math.sin(he) / eo, 0, 1, _hgP));
    const at = back(0); let rise = 0;
    for (let x = 0.006; x < Math.min(far, 0.2); x *= 1.5) rise = Math.max(rise, (back(x) - x * x / 2 - at) / x);
    free = Math.max(35, 84 - Math.atan(rise) / D2R);
    g = w * Math.max(at, back(far) + 0.014 - h * Math.cos(ti) - far * far / 2);
  }
  HAND.g += (g - HAND.g) * ez; HAND.free += (free - HAND.free) * ez;
  const k = clamp(Math.pow(h / 0.9, 0.85), 0.07, 1);
  if (Math.abs(k - HAND.k) > 0.02 * k || (k === 1 && HAND.k !== 1)) { HAND.k = k; GL.sets.world.hlScale(k); }
}
// the ground under a point of the page: its [lat, lon] into _gu, and how steeply it is looked at (1: straight down; 0: the
// globe's edge or past it)
const _gu = [0, 0];
function groundUnder(x, y) {
  for (let k = 0; k < 3; k++) EXV[k] = orbit.cur[k];
  applyCamera(EXV); GL.camera.updateMatrixWorld();
  _m2.set(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1); _rc.setFromCamera(_m2, GL.camera);
  const o = _rc.ray.origin, d = _rc.ray.direction, R = 1 + HAND.g, b = o.dot(d), q = b * b - o.dot(o) + R * R;
  if (q <= 0 || b >= 0) return 0;
  const s = -b - Math.sqrt(q), px = o.x + d.x * s, py = o.y + d.y * s, pz = o.z + d.z * s;
  _gu[0] = Math.asin(clamp(py / R, -1, 1)) / D2R; _gu[1] = Math.atan2(-pz, px) / D2R;
  return Math.sqrt(q) / R;
}
// the hand on the ground at x, y: it grips what is there (not near the globe's edge or a pole, where a small move would turn
// the globe far) ...
function grip(x, y) { HAND.x = x; HAND.y = y; HAND.on = groundUnder(x, y) > 0.3 && Math.abs(_gu[0]) < 78; if (HAND.on) { HAND.lat = _gu[0]; HAND.lon = _gu[1]; } return HAND.on; }
// ... and the globe is turned until that place is under x, y again (false: it cannot be). up (1: all of it): the share of
// the move north or south that is made: a hand going sideways over the whole globe spins it, as one would a globe on a
// table, and does not tip it towards a pole, though the place held goes along a curve; the place now under the hand is
// then the one held
function keepGrip(x, y, up = 1) {
  const c = orbit.cur, o0 = c[0], l0 = c[1];
  for (let pass = 0; pass < (up < 1 ? 2 : 1); pass++) {
    if (pass) c[1] = l0 + (c[1] - l0) * up;
    for (let k = 0; k < 5; k++) {
      if (groundUnder(x, y) < 0.22 || Math.abs(_gu[0]) > 80) { c[0] = o0; c[1] = l0; return false; }
      const da = pass ? 0 : HAND.lat - _gu[0], dl = near180(HAND.lon - _gu[1]);
      c[0] += dl; c[1] = clamp(c[1] + da, -84, 84);
      if (Math.abs(da) + Math.abs(dl) < 1e-3) break;
    }
  }
  if (up < 1) HAND.lat = _gu[0];
  return true;
}
// turn the globe by dx, dy pixels, whichever way the view heads: as many degrees a pixel as it covers at the view's middle
function orbitTurn(dx, dy) {
  const c = orbit.cur, k = 32.9 * (c[2] - 1) / Math.max(300, window.innerHeight), a = (c[7] || 0) * D2R, ca = Math.cos(a), sa = Math.sin(a);
  c[1] = clamp(c[1] + (dy * ca + dx * sa) * k, -84, 84);
  c[0] -= (dx * ca - dy * sa) * k / Math.max(0.2, Math.cos(c[1] * D2R));
}
// a drag by dx, dy pixels to x, y: the ground held goes with the pointer; past the globe's edge it turns as it would there
// (far out, how much it goes north or south is how much the hand itself does: mx, my, its last moves)
function orbitDrag(dx, dy, x, y) {
  const H = HAND;
  orbit.to = null; H.z = null;
  H.mx = 0.8 * H.mx + Math.abs(dx); H.my = 0.8 * H.my + Math.abs(dy);
  const up = 1 - (1 - smooth((H.my / Math.max(1, Math.hypot(H.mx, H.my)) - 0.25) / 0.45)) * smooth((orbit.cur[2] - 1.3) / 0.6);
  if (HAND.on && keepGrip(x, y, up)) return;
  orbitTurn(dx, dy); grip(x, y);
}
// and with Shift, the right button or two fingers it leans the view back and turns its heading
function orbitLean(dx, dy) {
  const c = orbit.cur;
  orbit.to = null;
  c[6] = clamp((c[6] || 0) - dy * 0.2, 0, LEAN_MAX); c[7] = (c[7] || 0) + dx * 0.2;
}
// the height over the ground set to h, the lean following it (what the hands added to it stays, and fades on the way out,
// as a heading does)
function setHeight(h) {
  const c = orbit.cur, h0 = c[2] - 1, out = h > h0 ? Math.pow(h0 / h, 0.8) : 1;
  h = clamp(h, GLOBE.zoom[0], GLOBE.zoom[1]);
  c[6] = clamp(leanAt(h) + ((c[6] || 0) - leanAt(h0)) * out, 0, LEAN_MAX); c[7] = near180(c[7] || 0) * out; c[2] = 1 + h;
  // (and far out no pole faces you)
  const over = Math.abs(c[1]) - 84 + 44 * smooth((h - 0.8) / 1.6);
  if (out < 1 && over > 0) c[1] -= Math.sign(c[1]) * over * (1 - out);
}
// a frame of what the hands left moving: the wheel's height reached softly, the place under the pointer kept there; the
// keys; the globe turning on after a throw
function handStep(dt) {
  const H = HAND, c = orbit.cur, K = H.keys;
  if (H.z !== null) {
    const l = Math.log(c[2] - 1), d = H.z - l, end = Math.abs(d) < 0.002;
    setHeight(Math.exp(end ? H.z : l + d * (1 - Math.exp(-dt * 9))));
    if (H.on && !H.drag) H.on = (d < 0 || c[2] < 1.9) && keepGrip(H.x, H.y);   // (on the way out only near the ground: farther, the globe comes back to the middle)
    if (end) { H.z = null; if (!H.drag) H.on = false; }
  }
  const ez = 1 - Math.exp(-dt * 8), h = c[2] - 1;
  H.kx += ((K.r || 0) - (K.l || 0) - H.kx) * ez; H.ky += ((K.u || 0) - (K.d || 0) - H.ky) * ez; H.kz += ((K.o || 0) - (K.i || 0) - H.kz) * ez;
  if (Math.abs(H.kx) + Math.abs(H.ky) > 1e-3) { const v = dt * window.innerHeight * 0.45 * Math.min(1, 1.8 / h); if (K.s) orbitLean(H.kx * 200 * dt, -H.ky * 200 * dt); else orbitTurn(-H.kx * v, H.ky * v); }
  if (Math.abs(H.kz) > 1e-3) setHeight(h * Math.exp(H.kz * 1.5 * dt));
  if (dt <= 0) return;
  if (H.drag) {
    const e = 1 - Math.exp(-dt * 16);
    H.vo += ((c[0] - H.o0) / dt - H.vo) * e; H.vl += ((c[1] - H.l0) / dt - H.vl) * e;
  } else if (H.vo || H.vl) {
    // (no faster than about a screen's height a second, whatever the height)
    const most = 45 * Math.min(h, 2.2), v = Math.hypot(H.vo * Math.cos(c[1] * D2R), H.vl), f = v > most ? most / v : 1, e = Math.exp(-dt * 2.8);
    c[0] += H.vo * f * dt; c[1] = clamp(c[1] + H.vl * f * dt, -84, 84); H.vo *= f * e; H.vl *= f * e;
    if (v < 0.02 * h) H.vo = H.vl = 0;
  }
  H.o0 = c[0]; H.l0 = c[1];
}
const HAND_KEYS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', '+': 'i', '=': 'i', '-': 'o', _: 'o' };
function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map();
  let down = null, two = null;
  // (two fingers: how far apart they are, their middle, the way from one to the other, and how far they have twisted: a
  // small twist is only a hand's way of pinching)
  const pair = () => { const [a, b] = [...pts.values()]; return { d: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, a: Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R, tw: 0 }; };
  cv.addEventListener('pointerdown', ev => {
    orbit.held = true;
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: pts.size > 1, lean: ev.shiftKey || ev.button === 2, slop: ev.pointerType === 'touch' ? 9 : 4 };
    if (APP.mode !== 'explore') return;
    HAND.vo = HAND.vl = 0; HAND.z = null; HAND.drag = pts.size < 2; HAND.mx = HAND.my = 0; HAND.o0 = orbit.cur[0]; HAND.l0 = orbit.cur[1];
    if (pts.size === 2) { two = pair(); grip(two.x, two.y); } else grip(ev.clientX, ev.clientY);
  });
  cv.addEventListener('pointermove', ev => {
    const explore = APP.mode === 'explore';
    if (pts.has(ev.pointerId) && explore) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
      if (pts.size === 2 && two) {
        p[0] = ev.clientX; p[1] = ev.clientY;
        const q = pair(), t = near180(q.a - two.a);
        q.tw = two.tw + t; orbit.to = null; down.moved = true;
        setHeight((orbit.cur[2] - 1) * two.d / q.d);
        if (HAND.on) HAND.on = keepGrip(q.x, two.y);
        if (Math.abs(q.tw) > 12) orbit.cur[7] -= t;
        orbitLean(0, q.y - two.y); grip(q.x, q.y);
        two = q; return;
      }
      if (!down.moved && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) <= down.slop) return;   // (a click's own shake)
      p[0] = ev.clientX; p[1] = ev.clientY; down.moved = true;
      if (down.lean) orbitLean(dx, dy); else orbitDrag(dx, dy, ev.clientX, ev.clientY);
      cv.style.cursor = 'grabbing'; tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    let p = pickAt(ev.clientX, ev.clientY);
    cv.style.cursor = p ? 'pointer' : 'grab';
    if (p && p.i === X.sel) p = null;   // (the airport picked has its label)
    if (p) {
      const [b, more] = pickText(p);
      tip.innerHTML = LBL.extra.some(L => L.i === p.i && L.o > 0.5) ? esc(rankText(p.i)) : `<b>${esc(b)}</b>${esc(more)}`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
    }
    tip.style.opacity = p ? 1 : 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) two = null;
    HAND.drag = false;
    if (APP.mode === 'explore' && down) {
      if (!down.moved && !down.lean && ev.type === 'pointerup') { HAND.vo = HAND.vl = 0; const p = pickAt(ev.clientX, ev.clientY); tip.style.opacity = 0; if (p) choosePick(p); else if (X.tab === 'airport' && X.sel >= 0) { if ($('#q')) $('#q').value = ''; selectAirport(-1); } }
      // (one finger of two lifted: the other holds the ground from here, without a throw)
      if (pts.size === 1) { const [x, y] = [...pts.values()][0]; HAND.vo = HAND.vl = 0; HAND.drag = true; HAND.o0 = orbit.cur[0]; HAND.l0 = orbit.cur[1]; grip(x, y); }
      if (down.lean || ev.type !== 'pointerup') HAND.vo = HAND.vl = 0;
    }
    cv.style.cursor = 'grab';
    if (!pts.size) { down = null; orbit.held = HAND.on = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  cv.addEventListener('contextmenu', ev => { if (APP.mode === 'explore') ev.preventDefault(); });
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null; HAND.vo = HAND.vl = 0;
    // (a wheel that counts lines or pages; a trackpad's pinch, which comes as small steps with Ctrl)
    const d = clamp(ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 400 : 1), -240, 240) * (ev.ctrlKey ? 0.009 : 0.0018);
    if (HAND.z === null || !HAND.on || Math.hypot(ev.clientX - HAND.x, ev.clientY - HAND.y) > 3) grip(ev.clientX, ev.clientY);
    HAND.z = clamp((HAND.z === null ? Math.log(orbit.cur[2] - 1) : HAND.z) + d, Math.log(GLOBE.zoom[0]), Math.log(GLOBE.zoom[1]));
    tip.style.opacity = 0;
  }, { passive: false });
  // a double click comes down on the place clicked
  cv.addEventListener('dblclick', ev => {
    if (APP.mode !== 'explore' || !groundUnder(ev.clientX, ev.clientY)) return;
    const [la, lo] = _gu, h = clamp((orbit.cur[2] - 1) * 0.4, GLOBE.zoom[0], 1.2); flyTo(la, lo, h, leanAt(h));
  });
  // the keys: the arrows turn the globe (with Shift they lean and turn the view), + and - come closer and go back; not while
  // typing, nor on a control that uses them itself
  document.addEventListener('keydown', ev => {
    const k = HAND_KEYS[ev.key]; HAND.keys.s = ev.shiftKey;
    if (!k || APP.mode !== 'explore' || XR.on || HOST.picking || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest('input, textarea, select, dialog, [role="tab"], [role="slider"]')) return;
    HAND.keys[k] = 1; orbit.to = null; HAND.z = null; HAND.vo = HAND.vl = 0; ev.preventDefault();
  });
  document.addEventListener('keyup', ev => { HAND.keys.s = ev.shiftKey; const k = HAND_KEYS[ev.key]; if (k) HAND.keys[k] = 0; });
  window.addEventListener('blur', () => { HAND.keys = {}; });
}
// What a ray points at (a THREE.Raycaster in world coordinates; the mouse's and a controller's): an airport, as { i }, or
// null; where it is in the set's frame, on top of its tower (pickPos); its tip (pickText); a press on it (choosePick: in the
// Paths tab it fills the end that is next, From then To; elsewhere it picks the airport)
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const i = GL.sets.world.pick(rc);
  return i >= 0 ? { i } : null;
}
// (what a named hub's tip adds to its label, and a phone's sheet: its routes and its rank by them)
const rankText = i => T('tip.rank', routesN(NET.deg[i]), num(NET.degRank[i]), num(NET.N));
const _pickP = [0, 0, 0], pickPos = p => (p ? GL.sets.world.top(p.i, true, 0, _pickP) : null);   // (one kept array: read at once)
const pickText = p => [NET.code[p.i], `${NET.city[p.i]}, ${routesN(NET.deg[p.i])}`];
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (X.tab === 'path') { xrSetPathEnd(p.i); return; }
  if ($('#q')) $('#q').value = NET.code[p.i];
  selectAirport(p.i);
}
// what a pick reads besides the ray: the towers' heights (pickMemo)
function pickSig(out) { out.push(XS.world_degh, XS.world_btwh); }
