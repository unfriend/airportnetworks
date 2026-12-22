// ================================================================== STORY ==
// The living network's content: the numbers it quotes, each chapter's words, what its timeline works out rather than
// places, and its camera. The rest is shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore
// mode"; the globe's camera: @globecam, "The globe parts"). The chapters, the camera, the light and the timed changes are
// data, src/timeline.json; the words too, src/text.json, read here by T('<key>', ...values). The recording is the airports
// story's (packages/airports), so the chapters, their times and what is said are too.
// no engine param of its own beside the set's, none at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
// what glides through its keys without stopping at each, on the recording's clock (glide, below): the sun and the long
// flight; the camera does too (globeCamAt)
const GLIDE = new Set(['world_sun', 'world_sunl', 'world_path']);
//#use @story-std -DEF_MORE -storyState -buildCamera -setYaw -storyCam -updateStoryDOM -MORPH -smoothSeg -spinEase
//#use @globecam -globeCamAt
//#use legendHTML
// no view stands further back on a phone held upright than the camera itself does (applyCamera, engine/e2_scene.js)
const NARROW = {};
// the network and its maths (the airports story's, pasted by build.mjs), and the numbers the story quotes (sets/data.js)
const { NET, A, bfs, bestPath, connectivity, permutation, km, matches, findAirport, STATS, HOP_DIST, COMM_NAMES, COMM_COLORS } = AIRNET;
const FACTS = AIRPORTS3D_DATA;
const PATH_COL = [0.72, 0.52, 1];   // (the shortest path's violet: the panel's)

// ---------------------------------------------------------------- gliding --
// Rows [story time, values ...] in time order as a smooth way through all of them: the k-th value at story time t. It
// passes every row without stopping and never goes beyond the two rows it is between (a height never dips under both; two
// rows alike are a rest), and starts and ends at rest. Its pace is the recording's, as the story's own clock is stretched
// to the voice; on a log scale where asked (a height: near the ground a step is a small one)
const glideV = (r, k, log) => (log ? Math.log(r[k]) : r[k]);
// the slope at row i: between its neighbours' (their weighted harmonic mean), none where the value turns round
function glideSlope(R, i, k, log) {
  const x0 = narrT(R[i - 1][0]), x1 = narrT(R[i][0]), x2 = narrT(R[i + 1][0]), v = glideV(R[i], k, log), h0 = x1 - x0, h1 = x2 - x1;
  const d0 = (v - glideV(R[i - 1], k, log)) / h0, d1 = (glideV(R[i + 1], k, log) - v) / h1, w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
  return d0 * d1 > 0 ? (w0 + w1) / (w0 / d0 + w1 / d1) : 0;
}
function glide(R, t, k, log) {
  const n = R.length - 1;
  if (!(t > R[0][0])) return R[0][k];
  if (t >= R[n][0]) return R[n][k];
  let i = 1;
  while (t > R[i][0]) i++;
  const x0 = narrT(R[i - 1][0]), h = narrT(R[i][0]) - x0, s = (narrT(t) - x0) / h, v0 = glideV(R[i - 1], k, log), v1 = glideV(R[i], k, log);
  const m0 = i > 1 ? h * glideSlope(R, i - 1, k, log) : 0, m1 = i < n ? h * glideSlope(R, i, k, log) : 0, q = 1 - s;
  const v = v0 * q * q * (1 + 2 * s) + m0 * s * q * q + v1 * s * s * (3 - 2 * s) - m1 * s * s * q;
  return log ? Math.exp(v) : v;
}
// the params at story time t, into out where given (the frame's own object, storyOwn: no new one a frame)
function storyState(t, out) {
  const s = out || {};
  for (const n in DEF) s[n] = GLIDE.has(n) && TR[n] ? glide(TR[n], t, 1) : evalTrack(n, t);
  return s;
}
function storyOwn() { return storyState.own || (storyState.own = {}); }
// the camera's globe view at story time t, [lat, lon, height, tilt, heading], gliding through its waypoints (ST.wp), into o
// where given (storyCam's, kept) or a new array; with no waypoint at all explore mode's first view
function globeCamAt(t, o) {
  const wp = ST.wp, any = wp && wp.length;
  o = o || [0, 0, 0, 0, 0];
  for (let k = 0; k < 5; k++) o[k] = any ? glide(wp, t, k + 1, k === 2) : GLOBE.explore[k];
  return o;
}

// ------------------------------------------------------------------ words --
// a colour from the scale of the towers' (few routes to many), for the bars of the Hubs chapter
const DEG_COLS = [[0.12, 0.34, 1], [0.16, 0.86, 1], [1, 0.72, 0.18], [1, 0.42, 0.12]], DEG_AT = [0, 0.45, 0.78, 1];
function degColor(x) {
  const k = x < DEG_AT[1] ? 0 : x < DEG_AT[2] ? 1 : 2, s = clamp((x - DEG_AT[k]) / (DEG_AT[k + 1] - DEG_AT[k]), 0, 1);
  return 'rgb(' + DEG_COLS[k].map((v, i) => Math.round(255 * (v + (DEG_COLS[k + 1][i] - v) * s))).join(',') + ')';
}
const binName = (b, last) => (b.lo === b.hi ? b.lo : last ? b.lo + '+' : b.lo + '–' + b.hi);
// a bar of a chapter's bars: its number, its height (a percentage), its colour, its name, and when it grows (data-grow:
// seconds into its chapter; updateStoryDOM)
const barHTML = (v, h, col, name, at) => `<div class="bar"><span class="v">${v}</span>
    <div class="fill" data-grow="${at}" style="height:${h.toFixed(1)}%;background:${col}"></div><span class="k">${name}</span></div>`;
// Each chapter's text, a function of the language on show. A line carries a name, data-line="<chapter>.<name>": its line
// event in timeline.json says when it comes in. The headset's panel cannot scroll, so no chapter shows more than fits
function storyHTML() {
  const { deg, city, btwRank } = NET, F = FACTS, p = F.path, L = p.length - 1, atl = A('ATL'), anc = A('ANC');
  const mx = Math.max(...F.bins.map(b => b.n)), lmax = Math.log1p(NET.maxDeg), hm = Math.max(...HOP_DIST);
  const degBars = F.bins.map((b, k) => barHTML(num(b.n), 100 * b.n / mx, degColor(Math.log1p(Math.sqrt(b.lo * b.hi)) / lmax), binName(b, k === F.bins.length - 1), 3.2 + 0.24 * k)).join('');
  const hopBars = HOP_DIST.slice(0, 10).map((f, k) => barHTML(f >= 0.01 ? Math.round(f * 100) + '%' : f > 0 ? '<1%' : '', 100 * f / hm, 'var(--violet)', k + 1, 22.6 + 0.18 * k)).join('');
  // (the communities' legend, a line each, one after another)
  const legend = legendHTML(COMM_NAMES.map((n, k) => [COMM_COLORS[k], k === 9 ? T('comm.more', STATS.nComm - 9) : n, 4.8 + 0.24 * k]));
  return {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--amber)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--amber)"/><circle cx="352" cy="36" r="4.5" fill="var(--amber)" id="titleDot" opacity="0"/></svg>
      <h1 data-line="title.h">${T('title.h')}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.count">${T('title.count', num(NET.N), num(NET.E))}</p>`,
    nodes: `<h2 data-line="nodes.h">${T('nodes.h')}</h2>
      <p data-line="nodes.node">${T('nodes.node', num(NET.N))}</p>
      <p data-line="nodes.rules">${T('nodes.rules')}</p>`,
    edges: `<h2 data-line="edges.h">${T('edges.h')}</h2>
      <p data-line="edges.edge">${T('edges.edge')}</p>
      <p data-line="edges.all">${T('edges.all', num(NET.E))}</p>
      <p class="note" data-line="edges.note">${T('edges.note')}</p>`,
    degree: `<h2 data-line="degree.h">${T('degree.h')}</h2>
      <p data-line="degree.def">${T('degree.def', deg[A('AMS')])}</p>
      <p data-line="degree.pillars">${T('degree.pillars')}</p>`,
    hubs: `<h2 data-line="hubs.h">${T('hubs.h')}</h2>
      <p data-line="hubs.unequal">${T('hubs.unequal', num(F.small), F.big, Math.round(100 * F.touch))}</p>
      <p class="caption" data-line="hubs.caption">${T('hubs.caption')}</p>
      <div class="bars" data-line="hubs.bars">${degBars}</div>
      <p data-line="hubs.tail">${T('hubs.tail')}</p>`,
    paths: `<h2 data-line="paths.h">${T('paths.h')}</h2>
      <p data-line="paths.def">${T('paths.def')} ${T('paths.example', esc(city[p[0]]), esc(city[p[L]]), num(F.pathKm), L)}</p>
      <div class="big violet" data-line="paths.count"><span id="flights">0</span><small id="flightsWord">${T('paths.flights')}</small></div>
      <p class="caption" data-line="paths.caption">${T('paths.caption')}</p>
      <div class="bars" data-line="paths.bars">${hopBars}</div>
      <p data-line="paths.small">${T('paths.small', STATS.avgHops, Math.round(STATS.within6 * 100), STATS.diamPair[0], STATS.diamPair[1], STATS.diameter)}</p>`,
    betweenness: `<h2 data-line="betweenness.h">${T('betweenness.h')}</h2>
      <p data-line="betweenness.def">${T('betweenness.def')}</p>
      <p data-line="betweenness.atl">${T('betweenness.atl', deg[atl], btwRank[atl], deg[anc], btwRank[anc])}</p>`,
    communities: `<h2 data-line="communities.h">${T('communities.h')}</h2>
      <p data-line="communities.def">${T('communities.def')}</p>
      ${legend}`,
    robustness: `<h2 data-line="robustness.h">${T('robustness.h')}</h2>
      <p data-line="robustness.q">${T('robustness.q')}</p>
      <div class="big" data-line="robustness.pct" id="robPct">${Math.round(F.rob.base * 100)}%</div>
      <p class="caption" data-line="robustness.caption">${T('robustness.caption')}</p>
      <div style="display:grid">
        <p data-line="robustness.random" style="grid-area:1/1">${T('robustness.random')}</p>
        <p data-line="robustness.central" style="grid-area:1/1">${T('robustness.central')}</p>
      </div>
      <p data-line="robustness.price" class="amber">${T('robustness.price')}</p>`,
    outro: `<h2 data-line="outro.h">${T('outro.h')}</h2>
      <ul class="concepts" data-line="outro.concepts">${CH.slice(1, 9).map(c => `<li>${c.name}</li>`).join('')}</ul>
      <p data-line="outro.turn">${T('outro.turn')}</p>
      <p data-line="outro.go"><button class="btn primary" id="btnGoExplore" type="button">${T('outro.go')}</button></p>
      <p class="credits" data-line="outro.credits">${T('outro.credits')}</p>`,
  };
}
// the bars grow one after another (data-grow), each chapter's once its panel is written (storyPanel)
function storyItems() { for (const it of ST.items) it.grow = Array.from(it.sec.querySelectorAll('[data-grow]')).map(el => ({ el, at: it.ch.a + parseFloat(el.dataset.grow), s: -1 })); }

// ------------------------------------------------------ what is worked out --
// The long flight, Ushuaia to Tiksi, on the recording's clock (seconds): it takes off as the voice names it and
// lands while the voice draws the lesson from it; each leg as long as its arc asks, a short stop between two. The big
// plane's camera flies with it: from behind (heading: this share of the way it flies), leaning back, higher over a longer
// leg, looking past the plane (ahead: this share of its height, along the view), which so stands a third from the
// picture's foot with the way before it in view
const FLY = { from: 109.4, to: 130.4, stop: 0.3, heading: 0.3, tilt: [48, 40], height: [0.66, 0.75], ahead: 0.17 };
// how far along a leg the plane is (0 to 1) at shares of its time
const FLY_PACE = [[0, 0], [0.15, 0.07], [0.85, 0.93], [1, 1]];
// the way from a to b [lat, lon] at share s: the place, and the bearing there (degrees from north, eastward)
function flyAt(i, j, s) {
  const P = NET.P, a = [P[3 * i], P[3 * i + 1], P[3 * i + 2]], b = [P[3 * j], P[3 * j + 1], P[3 * j + 2]];
  const th = legAngle(i, j), at = s => { const x = Math.sin((1 - s) * th), y = Math.sin(s * th); return a.map((v, k) => (x * v + y * b[k]) / Math.sin(th)); };
  const p = at(s), q = at(s + 0.01), ll = globeLL(p), c = Math.cos(ll[1] * D2R), n = Math.sin(ll[1] * D2R);
  return { lat: ll[0], lon: ll[1], to: Math.atan2(-(q[0] - p[0]) * n - (q[2] - p[2]) * c, (q[1] - p[1]) / Math.cos(ll[0] * D2R)) / D2R };
}
const legAngle = (i, j) => km(i, j) / 6371;
// where the story's code adds to the timeline what the network decides (run again when a copy builds a timeline of its own)
function storyTimed() {
  const W = GL.sets.world, { code, city, deg, btwRank } = NET, p = FACTS.path, L = p.length - 1;
  const tower = (c, words, a, b, cls) => label('world', W.at(A(c), true), `<b>${c}</b>${words}`, a, b, cls);
  // the towers named as they grow: Europe's by their routes, then North America's; by their rank once they show betweenness
  tower('AMS', deg[A('AMS')], C.degree.a + 4, C.hubs.a + 0.6, 'amb');
  ['FRA', 'CDG', 'IST', 'LHR'].forEach((c, k) => tower(c, deg[A(c)], C.degree.a + 11 + 0.8 * k, C.hubs.a + 0.4, 'amb'));
  ['ATL', 'ORD'].forEach((c, k) => tower(c, deg[A(c)], C.hubs.a + 2.4 + 0.4 * k, C.hubs.a + 8, 'amb'));
  // (Atlanta twice: its routes, then, as its tower sinks, its rank)
  tower('ATL', deg[A('ATL')], C.betweenness.a + 3.6, C.betweenness.a + 6.6, 'amb');
  tower('ATL', '#' + btwRank[A('ATL')], C.betweenness.a + 9.6, C.betweenness.a + 17.6, 'grn');
  label('world', W.at(A('ANC'), true), T('lbl.anc', btwRank[A('ANC')], deg[A('ANC')]), C.betweenness.a + 18.8, C.betweenness.b - 0.8, 'grn');
  // the long flight's legs: the path's param (GLIDE), a label and a tone as each airport is reached, the camera's way
  const ang = p.slice(0, -1).map((i, k) => legAngle(i, p[k + 1])), w = ang.map(x => 0.25 + Math.pow(x, 0.8)), sw = w.reduce((x, y) => x + y, 0);
  const secs = FLY.to - FLY.from - FLY.stop * (L - 1), out = C.paths.b - 1.2;
  let r = FLY.from;
  // (when London to New York is drawn, by the set's clock: its plane has landed then, and flies back)
  const ex = tlAt('world_ex', { from: 0, to: 1 }); if (ex && 'world_ex_t' in DEF) key('world_ex_t', 0, narrT(ex.t + ex.dur));
  ST.hopEnds = [];
  label('world', W.at(p[0]), `<b>${code[p[0]]}</b>${esc(city[p[0]])}`, storyT(r) - 1.2, out, 'vio');
  sfxCue(storyT(r) - 1, 'pick', 'world', code[p[0]]);
  p.slice(0, -1).forEach((i, k) => {
    const j = p[k + 1], d = secs * w[k] / sw, t1 = storyT(r + d), long = ang[k] > 0.7;
    // (an even pace but for the first and last sixth of it, where it gathers and loses speed)
    for (const [s, x] of FLY_PACE) key('world_path', storyT(r + d * s), k + x);
    ST.hopEnds.push(t1);
    label('world', W.at(j), `<b>${code[j]}</b>${esc(city[j])}`, t1 - 0.2, out, 'vio');
    sfxCue(t1, 'step', 'world', code[j], { pitch: Math.pow(2, 2 * k / 12), gain: 0.5, seq: true });
    // (looking past the plane at place c, the view turned by to, e: how far up into the leg's own height)
    const cam = (t, c, to, e) => {
      const h = FLY.height[0] + FLY.height[1] * ang[k] * (0.4 + 0.6 * e), he = to * FLY.heading, a = FLY.ahead * h / D2R;
      globeCam(TLX.wp, storyT(t), [Math.min(c.lat + a * Math.cos(he * D2R), 78), c.lon + a * Math.sin(he * D2R) / Math.cos(c.lat * D2R), h, FLY.tilt[0] + (FLY.tilt[1] - FLY.tilt[0]) * (long ? e : 0), he]);
    };
    for (const s of long ? [0.15, 0.32, 0.5, 0.68, 0.85] : [0.2, 0.5, 0.8]) { const c = flyAt(i, j, 0.07 + 0.86 * (s - 0.15) / 0.7); cam(r + d * s, c, c.to, long ? 1 - Math.abs(2 * s - 1) : 1); }
    // (it lands: the view with it, turning towards the next leg)
    if (k < L - 1) { const c = flyAt(i, j, 0.99); cam(r + d + FLY.stop / 2, c, (c.to + flyAt(j, p[k + 2], 0.05).to) / 2, long ? 0 : 0.4); }
    r += d + FLY.stop;
  });
  globeCam(TLX.wp, storyT(FLY.from - 1.4), [NET.lat[p[0]] + 5, NET.lon[p[0]] + 1, 0.55, 52, 12]);
  // the share of pairs still connected as airports close (updateStoryDOM): what it was until the random closures' ramp
  // ends, then each ramp's end brings its number (a step whose ramp a copy took out is left out)
  const end = e => (e ? e.t + e.dur : null), pct = TLX.lines.get('robustness.pct'), R = FACTS.rob;
  ST.robSteps = [[pct ? pct.e.at : C.robustness.a, R.base, 'cyan'], [end(tlAt('world_rnd', { from: 0, to: 1 })), R.rnd, 'green'],
    [end(tlAt('world_rnd', { from: 1, to: 0 })), R.base, 'cyan'],
    ...R.tgt.map((v, k) => [end(tlAt('world_tgt', { from: k, to: k + 1 })), v, k < 2 ? 'amber' : 'red'])].filter(s => s[0] !== null);
  SFXQ.cues.sort((x, y) => x.t - y.t);   // (all of them in time order, whoever made them)
}
// the story's lit routes: London to New York, every route of Amsterdam's and of Anchorage's, the long flight's legs
function storyRoutes() {
  const W = GL.sets.world, p = FACTS.path, fan = i => Array.from(NET.adj.subarray(NET.adjS[i], NET.adjS[i + 1]), j => [i, j]);
  W.highlight('ex', [[A('LHR'), A('JFK')]], [0.85, 0.95, 1], { radius: 0.0034 });
  W.highlight('ams', fan(A('AMS')), [1, 0.72, 0.22], { radius: 0.0016, spread: 0.5, seed: 5 });
  W.highlight('anc', fan(A('ANC')), [0.30, 1, 0.58], { radius: 0.0020, spread: 0.5, seed: 6 });
  W.highlight('path', p.slice(0, -1).map((i, k) => [i, p[k + 1]]), PATH_COL, { radius: 0.0030, hops: p.slice(0, -1).map((_, k) => k + 1) });
  ST.path = p;
}
// the lit routes, then the panel's sections from storyHTML() and everything timed (@story-end: the data's events, then
// storyTimed); a copy's camera event (a set's named view) is the globe's view seen so (globeSetCam)
function buildStory() {
  storyRoutes();
//#use @story-end -cam -storyRun
  const wp = [];
  tlRun(wp, globeSetCam(wp), {}, storyTimed);
}
// the chapter on show, its lines and bars, the flights counted, the share still connected
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    ST.items.forEach(it => it.sec.classList.toggle('on', it.ch === c));
    curCh = c;
    $('#panel').scrollTop = 0;
  }
  const it = ST.items.find(x => x.ch === c);
  let fresh = null;
  for (const e of it.els) {
    const o = Math.round(fadeVal(t, e.at, e.out, 0.6) * 100) / 100;
    if (o !== e.o) {
      if (e.o <= 0 && o > 0 && !e.el.classList.contains('credits')) fresh = e.el;
      e.el.style.opacity = o; e.o = o; e.el.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }
  // on a short (phone) panel, scroll just far enough that a line that has just appeared is not below the fold, the
  // chapter's heading whole or out of sight, never cut in half
  if (fresh) {
    const p = $('#panel'), pr = p.getBoundingClientRect(), over = fresh.getBoundingClientRect().bottom - (pr.bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) {
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = pr.top + p.clientTop + over;
      p.scrollTo({ top: p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), behavior: 'smooth' });
    }
  }
  for (const g of it.grow) {
    const s = Math.round(smooth((t - g.at) / 1.2) * 100) / 100;
    if (s !== g.s) { g.el.style.transform = `scaleY(${s})`; g.s = s; }
  }
  if (c.key === 'title') {
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
  if (c.key === 'paths') {
    let n = 0;
    for (const x of ST.hopEnds) if (t >= x) n++;
    const el = $('#flights');
    if (el.textContent !== String(n)) { el.textContent = n; $('#flightsWord').textContent = T(n === 1 ? 'paths.flight' : 'paths.flights'); }
  }
  if (c.key === 'robustness') {
    let s = ST.robSteps[0];
    for (const x of ST.robSteps) if (t >= x[0]) s = x;
    const el = $('#robPct'), txt = Math.round(s[1] * 100) + '%';
    if (el.textContent !== txt) { el.textContent = txt; el.className = 'big ' + s[2]; }
  }
}
