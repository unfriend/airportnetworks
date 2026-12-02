//#use head
// ================================================================== STORY ==
// Narration timing: [time in your recording, original story cue]. The story's
// animation is stretched or squeezed between these points so each cue lands
// on the matching sentence. Edit here if you re-record.
const NARRATION_SYNC = [
  [0, 0], [4, 3.6],                                  // intro
  [16.8, 11], [18, 12.2], [30, 18.5],                // nodes
  [38.8, 26], [40, 27.2], [46, 29.6], [50, 36], [56, 41],     // edges, LHR-JFK at 0:46
  [61.8, 48], [63, 49.2], [66, 51], [74, 57.2],      // degree, Amsterdam at 1:06
  [77.8, 68], [79, 69.2], [95, 74.4],                // hubs
  [104.8, 86], [106, 87.2], [111, 90], [121, 107.6], [122, 109.4],  // shortest paths, Ushuaia-Tiksi from 1:51
  [137.8, 116], [139, 117.2], [145, 122], [150, 128.6], [158, 134.8],  // betweenness, Anchorage at 2:38
  [166.8, 142], [168, 143.2],                        // communities
  [179.8, 166], [181, 167.2], [189, 172], [197, 176], [203, 184], [210, 196], [213, 197.2],  // robustness
  [220, 204.6], [231.4, 216],                        // recap
];
// recording time -> original story time
// where each chapter's voice ends in packages/airports/audio/narration.mp3 (seconds; measured with ffmpeg's silencedetect at -38 dB,
// plus 0.1 s: the end of the words, not of the chapter, which can come earlier). A slideshow stop lets the voice
// finish there before the story waits (slideVoice). Betweenness's words end before its stop and the Recap has
// none. Measure again if you re-record.
const NARRATION_ENDS = { title: 17.15, nodes: 39.3, edges: 62.25, degree: 77.7, hubs: 105.6, paths: 137.4, communities: 180.55, robustness: 219.3 };
//#use storyT narrT T_END
const CH = [
  { key: 'title', name: 'Intro', a: 0, b: 11 },
  { key: 'nodes', name: 'Nodes', a: 11, b: 26 },
  { key: 'edges', name: 'Edges', a: 26, b: 48 },
  { key: 'degree', name: 'Degree', a: 48, b: 68 },
  { key: 'hubs', name: 'Hubs', a: 68, b: 86 },
  { key: 'paths', name: 'Shortest paths', a: 86, b: 116 },
  { key: 'betweenness', name: 'Betweenness', a: 116, b: 142 },
  { key: 'communities', name: 'Communities', a: 142, b: 166 },
  { key: 'robustness', name: 'Robustness', a: 166, b: 202 },
  { key: 'outro', name: 'Recap', a: 202, b: 216 },
];
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the set's (DEF): none; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// (the story's own lists beside the engine's: the path's hops, the camera's legs along it)
Object.assign(ST, { hopEnds: [], cam: [] });
// no view is nudged clear of the side panel (FIT), none stands further back on a phone held upright (NARROW)
const FIT = {}, NARROW = {};
//#use narrowOf anchorOf

function buildStory() {
  const { deg, code, city } = NET;
  const ams = A('AMS'), atl = A('ATL'), anc = A('ANC');
  const big = Array.from(deg).filter(d => d >= 129).length;
  let touch = 0;
  for (let e = 0; e < NET.E; e++) if (deg[NET.eu[e]] >= 129 || deg[NET.ev[e]] >= 129) touch++;
  const small = Array.from(deg).filter(d => d <= 2).length;
  const sp = bestPath(A('USH'), A('IKS'));
  const path = sp ? sp.path : null;
  ST.path = path;
  const L = path ? path.length - 1 : 0;

  // robustness numbers, computed live on the full network
  const none = new Uint8Array(NET.N);
  const base = connectivity(none).pairs, rnd = connectivity(NET.rndFlag).pairs;
  const tg = [25, 50, 75, 100].map(k => { const m = new Uint8Array(NET.N); NET.btwOrd.slice(0, k).forEach(i => { m[i] = 1; }); return connectivity(m).pairs; });
  ST.rob = { base, rnd, tg };

  // ------------------------------------------------------------ panel copy
  const bins = [[1, 1], [2, 2], [3, 4], [5, 8], [9, 16], [17, 32], [33, 64], [65, 128], [129, 256]];
  const counts = bins.map(([lo, hi]) => Array.from(deg).filter(d => d >= lo && d <= hi).length);
  const mx = Math.max(...counts), lmax = Math.log1p(NET.maxDeg);
  const degColor = x => { const c = x < 0.45 ? [[0.12, 0.34, 1], [0.16, 0.86, 1], x / 0.45] : x < 0.78 ? [[0.16, 0.86, 1], [1, 0.72, 0.18], (x - 0.45) / 0.33] : [[1, 0.72, 0.18], [1, 0.42, 0.12], (x - 0.78) / 0.22];
    return 'rgb(' + c[0].map((v, k) => Math.round(255 * (v + (c[1][k] - v) * c[2]))).join(',') + ')'; };
  const degBars = bins.map(([lo, hi], k) => `<div class="bar"><span class="v">${fmt(counts[k])}</span>
    <div class="fill" data-grow="${3.2 + 0.24 * k}" style="height:${(100 * counts[k] / mx).toFixed(1)}%;background:${degColor(Math.log1p(Math.sqrt(lo * hi)) / lmax)}"></div>
    <span class="k">${lo === hi ? lo : k === bins.length - 1 ? lo + '+' : lo + '–' + hi}</span></div>`).join('');
  const hm = Math.max(...HOP_DIST);
  const hopBars = HOP_DIST.slice(0, 10).map((f, k) => `<div class="bar"><span class="v">${f >= 0.01 ? Math.round(f * 100) + '%' : f > 0 ? '<1%' : ''}</span>
    <div class="fill" data-grow="${22.6 + 0.18 * k}" style="height:${(100 * f / hm).toFixed(1)}%;background:var(--violet)"></div><span class="k">${k + 1}</span></div>`).join('');
  const legend = COMM_NAMES.map((n, k) => `<li data-at="${4.8 + 0.24 * k}"><span class="sw" style="background:rgb(${COMM_COLORS[k].map(v => Math.round(v * 255)).join(',')})"></span>${k === 9 ? STATS.nComm - 9 + ' smaller clusters' : n}</li>`).join('');
  const kmUI = path ? fmt(Math.round(km(path[0], path[L]) / 10) * 10) : '';
  const html = {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--magenta)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--magenta)"/><circle cx="352" cy="36" r="4.5" fill="var(--magenta)" id="titleDot" opacity="0"/></svg>
      <h1 data-at="1.2">Network theory</h1>
      <p class="lede" data-at="2.4">told with the world's airline network</p>
      <p data-at="3.6">${fmt(NET.N)} airports and ${fmt(NET.E)} non-stop routes, plotted where they really are. Eight ideas, one story, then the network is yours to explore.</p>`,
    nodes: `<h2 data-at="0.6">Nodes</h2>
      <p data-at="1.2">Every airport is a node: a single point in the network. These are all ${fmt(NET.N)} airports with scheduled non-stop flights, each at its true position.</p>
      <p data-at="7.5">A network doesn't care what its nodes are. People, web pages, power stations and proteins all follow the same rules.</p>`,
    edges: `<h2 data-at="0.6">Edges</h2>
      <p data-at="1.2">A non-stop route between two airports is an edge, also called a link. London Heathrow to New York JFK is one edge.</p>
      <p data-at="10">All together, ${fmt(NET.E)} routes tie the airports into one network.</p>
      <p class="note" data-at="15">Each route counts once, whichever way you fly it, so this network is undirected.</p>`,
    degree: `<h2 data-at="0.6">Degree</h2>
      <p data-at="1.2">A node's degree is its number of edges. Amsterdam has ${deg[ams]}: direct flights to ${deg[ams]} airports.</p>
      <p data-at="9.2">Pillar height shows degree. The tallest towers are the great hubs.</p>`,
    hubs: `<h2 data-at="0.6">Hubs and heavy tails</h2>
      <p data-at="1.2">Degrees are wildly unequal. ${fmt(small)} airports have only one or two routes, while ${big} hubs have more than 128 each and take part in ${Math.round(100 * touch / NET.E)}% of all routes.</p>
      <p class="caption" data-at="3">Airports by number of routes</p>
      <div class="bars" data-at="3">${degBars}</div>
      <p data-at="6.4">Few hubs, many spokes: a heavy-tailed degree distribution, a signature shared by many real networks, from the web to protein interactions.</p>`,
    paths: `<h2 data-at="0.6">Shortest paths</h2>
      <p data-at="1.2">A shortest path uses the fewest edges between two nodes. ${path ? `${esc(city[path[0]])} to ${esc(city[path[L]])}: ${kmUI} km apart, yet only ${L} flights.` : ''}</p>
      <div class="big violet" data-at="4.2"><span id="flights">0</span><small id="flightsWord">flights</small></div>
      <p class="caption" data-at="22.4">Share of all airport pairs, by flights needed</p>
      <div class="bars" data-at="22.4">${hopBars}</div>
      <p data-at="23.4">On average any two airports are ${STATS.avgHops} flights apart, and ${Math.round(STATS.within6 * 100)}% of pairs need 6 or fewer: a small world. Even the most remote pair, ${STATS.diamPair[0]} to ${STATS.diamPair[1]}, needs only ${STATS.diameter}.</p>`,
    betweenness: `<h2 data-at="0.6">Betweenness</h2>
      <p data-at="1.2">Betweenness counts how many shortest paths pass through a node: who sits between everyone else. Watch the pillars switch from degree to betweenness.</p>
      <p data-at="12.6">Atlanta has ${deg[atl]} routes but ranks only #${NET.btwRank[atl]}, because most of them stay inside the US. Anchorage has just ${deg[anc]}, yet ranks #${NET.btwRank[anc]}: it is the bridge between remote Alaska and the rest of the world.</p>`,
    communities: `<h2 data-at="0.6">Communities</h2>
      <p data-at="1.2">Communities are groups of nodes linked densely to each other and sparsely to the rest. The Louvain algorithm found these from the route list alone. It never saw a map, yet it traced the world's regions.</p>
      <ul class="legend">${legend}</ul>`,
    robustness: `<h2 data-at="0.6">Robustness</h2>
      <p data-at="1.2">What happens when airports close? Track the share of airport pairs that can still reach each other.</p>
      <div class="big" data-at="3.2" id="robPct">${Math.round(base * 100)}%</div>
      <p class="caption" data-at="3.2">of airport pairs still connected</p>
      <div style="display:grid">
        <p data-at="6" data-out="17" style="grid-area:1/1">First we close 100 random airports: barely a dent. Most airports are small, so random failures rarely hit a hub.</p>
        <p data-at="18" style="grid-area:1/1">Now we close the 100 most central airports, the ones with the highest betweenness.</p>
      </div>
      <p data-at="31.2" class="amber">Robust to random failure, fragile under targeted attack: the price of relying on hubs.</p>`,
    outro: `<h2 data-at="0.6">Network theory</h2>
      <ul class="concepts" data-at="1.4">${CH.slice(1, 9).map(c => `<li>${c.name}</li>`).join('')}</ul>
      <p data-at="2.6">Now it's your turn. Search any airport, trace shortest paths, isolate communities, or close airports and watch what breaks.</p>
      <p data-at="3.4"><button class="btn primary" id="btnGoExplore" type="button">Explore the network</button></p>
      <p class="credits" data-at="4.2">Routes: OpenFlights.org (Open Database License), 2014 snapshot. Coastlines: Natural Earth (public domain). Statistics computed with NetworkX on the full graph.</p>`,
  };
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c.b - 0.05, o: -1 })),
      grow: Array.from(sec.querySelectorAll('[data-grow]')).map(el => ({ el, at: c.a + parseFloat(el.dataset.grow), s: -1 })) });
  });

  // ------------------------------------------------------------ timeline keys
  key('globe_a', 0, 1);   // (the globe is on show throughout: its fade, the engine's, at 1 from the start)
  let a = C.nodes.a;
  ramp('globe_nodes', a + 2, a + 10, 0, 1);
  a = C.edges.a;
  ramp('globe_ex', a + 3.6, a + 6.6, 0, 1); ramp('globe_ex_a', a + 17, a + 19, 1, 0); ramp('globe_routes', a + 8, a + 19, 0, 1);
  label(A('LHR'), '<b>LHR</b>London', 0, a + 3.8, a + 15, '');
  label(A('JFK'), '<b>JFK</b>New York', 0, a + 6.2, a + 15, '');
  a = C.degree.a; let b = C.degree.b;
  ramp('globe_route_a', a + 1, a + 3, 1, 0.35);
  ramp('globe_ams', a + 3, a + 7.2, 0, 1); ramp('globe_ams_a', a + 12, a + 14, 1, 0);
  ramp('globe_degh', a + 6, a + 11, 0, 1); ramp('globe_wdeg', a + 6, a + 9, 0, 1);
  label(ams, `<b>AMS</b>${deg[ams]}`, 'deg', a + 10.8, b - 0.6, 'amb');
  ['FRA', 'CDG', 'IST', 'LHR'].forEach((c, k) => label(A(c), `<b>${c}</b>${deg[A(c)]}`, 'deg', a + 11.6 + 0.6 * k, a + 15.2, 'amb'));
  ['ATL', 'ORD'].forEach((c, k) => label(A(c), `<b>${c}</b>${deg[A(c)]}`, 'deg', a + 16 + 0.6 * k, b - 0.6, 'amb'));
  b = C.hubs.b;
  key('globe_degh', b - 2, 1); key('globe_degh', b + 1.2, 0); ramp('globe_wdeg', b, b + 2, 1, 0);
  a = C.paths.a; b = C.paths.b;
  ramp('globe_focus', a + 1, a + 3, 0, 1); ramp('globe_focus', b - 2, b, 1, 0); ramp('globe_path_a', b - 2, b, 1, 0);
  ramp('globe_route_a', a + 1, a + 3, 0.35, 0.12); ramp('globe_route_a', b - 2, b, 0.12, 0.45);
  if (path) {
    const ang = path.slice(0, -1).map((p, k) => Math.acos(clamp(NET.P[3 * p] * NET.P[3 * path[k + 1]] + NET.P[3 * p + 1] * NET.P[3 * path[k + 1] + 1] + NET.P[3 * p + 2] * NET.P[3 * path[k + 1] + 2], -1, 1)));
    const w = ang.map(x => 0.35 + Math.sqrt(x)), sw = w.reduce((x, y) => x + y, 0), pause = 0.7;
    const dur = w.map(x => (17.6 - pause * (L - 1)) * x / sw);
    let t = a + 4;
    key('globe_path', t, 0);
    label(path[0], `<b>${code[path[0]]}</b>${esc(city[path[0]])}`, 0, a + 3.2, b - 1.2, 'vio');
    for (let k = 0; k < L; k++) {
      key('globe_path', t + dur[k], k + 1);
      ST.hopEnds.push(t + dur[k]);
      ST.cam.push([t, t + dur[k], path[k], path[k + 1]]);
      label(path[k + 1], `<b>${code[path[k + 1]]}</b>${esc(city[path[k + 1]])}`, 0, t + dur[k] - 0.2, b - 1.2, 'vio');
      t += dur[k] + pause;
    }
  }
  a = C.betweenness.a; b = C.betweenness.b;
  ramp('globe_degh', a + 1, a + 4, 0, 1); ramp('globe_wdeg', a + 1, a + 3, 0, 1);
  ramp('globe_degh', a + 6, a + 11, 1, 0); ramp('globe_btwh', a + 6, a + 11, 0, 1);
  ramp('globe_wdeg', a + 6, a + 10, 1, 0); ramp('globe_wbtw', a + 6, a + 10, 0, 1);
  ['CDG', 'LAX', 'FRA', 'ATL'].forEach((c, k) => label(A(c), `<b>${c}</b>#${NET.btwRank[A(c)]}`, 'btw', a + 11.2 + 0.6 * k, a + 16.8, 'grn'));
  label(anc, `<b>ANC</b>#${NET.btwRank[anc]} with ${deg[anc]} routes`, 'btw', a + 18.8, b - 0.8, 'grn');
  ramp('globe_anc', a + 19.2, a + 22.4, 0, 1); ramp('globe_anc_a', b - 1.6, b, 1, 0);
  ramp('globe_route_a', a + 17.2, a + 19.2, 0.45, 0.22); ramp('globe_route_a', b - 1, b + 1.6, 0.22, 0.9);
  key('globe_btwh', b - 1.2, 1); key('globe_btwh', b + 1.8, 0); ramp('globe_wbtw', b, b + 2, 1, 0);
  a = C.communities.a; b = C.communities.b;
  ramp('globe_wcomm', a + 2, a + 5, 0, 1); ramp('globe_wcomm', b, b + 2, 1, 0);
  a = C.robustness.a;
  ramp('globe_route_a', a + 1, a + 3, 0.9, 0.8);
  ramp('globe_rnd', a + 7.2, a + 10, 0, 1); ramp('globe_rnd', a + 14.8, a + 16.8, 1, 0);
  for (let k = 0; k < 4; k++) ramp('globe_tgt', a + 18.8 + 3 * k, a + 21 + 3 * k, k, k + 1);
  ST.robSteps = [[a + 3.2, base, 'cyan'], [a + 10, rnd, 'green'], [a + 16.8, base, 'cyan'],
    [a + 21, tg[0], 'amber'], [a + 24, tg[1], 'amber'], [a + 27, tg[2], 'red'], [a + 30, tg[3], 'red']];
  a = C.outro.a;
  ramp('globe_tgt', a + 0.8, a + 4.4, 4, 0);
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);

  // ------------------------------------------------------------ sound effects
  // (sfxCue: story time, a sound, where it comes from: an airport by index or code, none the globe; its options)
  sfxCue(C.title.a + 0.2, 'rise', null, null, { dur: 2.5, gain: 0.5 });                       // the globe appears
  sfxCue(C.nodes.a + 1.8, 'grow', null, null, { dur: 8, gain: 0.45 });                         // every airport lights up
  sfxCue(C.edges.a + 3.4, 'whoosh', null, 'LHR', { dur: 3, pitch: 1.2 });                      // London to New York draws
  sfxCue(C.edges.a + 6.6, 'link', null, 'JFK');                                                // and lands
  sfxCue(C.edges.a + 8, 'grow', null, null, { dur: 11, pitch: 0.8, gain: 0.35 });              // all the routes weave in
  sfxCue(C.degree.a + 3, 'grow', null, 'AMS', { dur: 4, pitch: 1.3, gain: 0.4 });              // Amsterdam's routes fan out
  sfxCue(C.degree.a + 6, 'rise', null, null, { dur: 5, pitch: 1.2 });                          // pillars grow by degree
  if (path) {
    sfxCue(C.paths.a + 3.2, 'pick', null, code[path[0]]);                                      // the path's first airport
    ST.hopEnds.forEach((t, k) => sfxCue(t, 'step', null, code[path[k + 1]], { pitch: Math.pow(2, 2 * k / 12), gain: 0.5, seq: true }));   // each flight lands, a tone higher
  }
  sfxCue(C.betweenness.a + 6, 'whoosh', null, null, { dur: 4, pitch: 0.8 });                   // the pillars switch to betweenness
  sfxCue(C.betweenness.a + 19.2, 'link', null, 'ANC', { pitch: 0.8 });                         // Anchorage, the bridge, lights up
  sfxCue(C.communities.a + 2, 'grow', null, null, { dur: 3, pitch: 0.7 });                     // the regions wash into colour
  sfxCue(C.robustness.a + 7.2, 'patter', null, null, { dur: 2.8, gain: 0.35 });                // 100 random airports close
  [1, 0.94, 0.89, 0.84].forEach((p, k) => sfxCue(C.robustness.a + 18.8 + 3 * k, 'knock', null, null, { pitch: p }));   // the most central, 25 at a time
  sfxCue(C.outro.a + 0.8, 'rise', null, null, { dur: 3.6, gain: 0.5 });                       // every airport opens again

  // ------------------------------------------------------------ highlights
  setHighlight('ex', [[A('LHR'), A('JFK')]], [0.85, 0.95, 1.0], { radius: 0.0034 });
  setHighlight('ams', NET.adj.slice(NET.adjS[ams], NET.adjS[ams + 1]).reduce((o, j) => (o.push([ams, j]), o), []),
    [1.0, 0.72, 0.22], { radius: 0.0016, spread: 0.5, seed: 5 });
  setHighlight('anc', NET.adj.slice(NET.adjS[anc], NET.adjS[anc + 1]).reduce((o, j) => (o.push([anc, j]), o), []),
    [0.30, 1.0, 0.58], { radius: 0.0020, spread: 0.5, seed: 6 });
  if (path) setHighlight('path', path.slice(0, -1).map((p, k) => [p, path[k + 1]]), PATH_COL,
    { radius: 0.0030, hops: path.slice(0, -1).map((_, k) => k + 1) });

  // ------------------------------------------------------------ camera
  const wp = [[0, 20, -48, 3.6, 0, 0], [11, 24, -28, 3.1, 0, 0], [25, 28, 2, 3.0, 0, 0],
    [30.2, 47, -38, 1.95, 0, 0], [34, 47, -38, 1.95, 0, 0], [45, 34, -12, 3.1, 0, 0], [48, 36, -6, 3.0, 0, 0],
    [52, 44, 10, 1.75, 42, 0], [61, 45, 14, 1.70, 45, 0], [65.6, 38, -84, 1.85, 42, 0], [68, 37, -80, 2.0, 38, 0],
    [71, 24, -55, 3.0, 22, 0], [86, 24, 15, 3.0, 22, 0]];
  const ll = v => [Math.asin(clamp(v[1], -1, 1)) / D2R, Math.atan2(-v[2], v[0]) / D2R];
  const pv = i => [NET.P[3 * i], NET.P[3 * i + 1], NET.P[3 * i + 2]];
  if (path) {
    const mid = (i, j) => { const p = pv(i), q = pv(j), m = p.map((x, k) => x + q[k]), n = Math.hypot(...m); return n > 1e-6 ? m.map(x => x / n) : p; };
    wp.push([C.paths.a + 3.2, ...ll(mid(path[0], path[1])), 1.7, 0, 0]);
    ST.cam.forEach(([t0, t1, i, j]) => {
      const th = Math.acos(clamp(pv(i).reduce((s, x, k) => s + x * pv(j)[k], 0), -1, 1));
      wp.push([(t0 + t1) / 2 + 0.6, ...ll(mid(i, j)), clamp(0.85 + 2.7 * Math.sin(th / 2), 1.55, 3.3), 0, 0]);
    });
    const cen = [0, 0, 0];
    path.forEach(i => pv(i).forEach((x, k) => { cen[k] += x; }));
    const cl = ll(cen.map(x => x / Math.hypot(...cen)));
    wp.push([C.paths.b - 1.2, cl[0] * 0.7, cl[1], 3.4, 0, 0]);
  }
  a = C.betweenness.a; b = C.betweenness.b;
  wp.push([a + 3, 40, -50, 3.0, 20, 0], [a + 16, 40, -56, 3.0, 20, 0], [a + 19.2, 55, -150, 2.05, 30, 0], [b, 53, -152, 2.15, 28, 0]);
  a = C.communities.a; b = C.communities.b;
  wp.push([a + 3, 24, -150, 3.15, 0, 0], [b, 16, 150, 3.15, 0, 0, 'east']);
  wp.push([C.robustness.a + 5, 34, 40, 3.0, 0, 0], [C.robustness.b, 34, -10, 3.0, 0, 0], [C.outro.b, 26, -55, 3.5, 0, 0]);
  wp.sort((x, y) => x[0] - y[0]);
  let prev = null;
  ST.wp = wp.map(w => {
    let lon = w[2];
    if (prev !== null) lon = w[6] === 'east' ? prev + (((w[2] - prev) % 360) + 360) % 360 : w[2] + 360 * Math.round((prev - w[2]) / 360);
    prev = lon;
    return [w[0], w[1], lon, w[3], w[4], w[5]];
  });
}
// the waypoints' camera at time t, [lat, lon, dist above the surface, tilt, heading], into o where given (storyCam's, kept:
// no new array a frame) or a new array
function camAt(t, o) {
  const wp = ST.wp;
  o = o || [0, 0, 0, 0, 0];
  if (t <= wp[0][0]) return camPut(o, wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const a = wp[i - 1], b = wp[i], x = smooth((t - a[0]) / (b[0] - a[0]));
      o[0] = a[1] + (b[1] - a[1]) * x; o[1] = a[2] + (b[2] - a[2]) * x; o[2] = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * x);
      o[3] = a[4] + (b[4] - a[4]) * x; o[4] = a[5] + (b[5] - a[5]) * x;
      return o;
    }
  }
  return camPut(o, wp[wp.length - 1]);
}
function camPut(o, w) { for (let k = 0; k < 5; k++) o[k] = w[k + 1]; return o; }
// [lat, lon, dist above the surface, tilt, heading] as the engine's view [az, el, dist, tx, ty, tz], looking at the
// globe's middle along that line (with the tilt and heading 0 the same picture: the surface point is on it), and back
// (into o where given, storyCam's kept array)
const toView = (c, o) => { o = o || new Array(6); o[0] = c[1] + 90; o[1] = c[0]; o[2] = c[2] + 1; o[3] = o[4] = o[5] = 0; return o; };
const fromView = v => [v[1], v[0] - 90, v[2] - 1, v[6] || 0, v[7] || 0];
// the story's view at time t (frame, the headset's xrPlace): then the narrow factor (1), FIT's shift and LOW's (none),
// and the hand-written story's [lat, lon, distance, tilt, heading] (v[12] to v[16]: the page's applyCamera,
// e2_scene.js). Tilted, the view's turn is the camera's own direction from the globe's middle, as the hand-written
// story's headset turned the globe (the side the camera looks from faces you; its size from the distance alone).
// (one kept array, written every frame: its users read it at once or copy it)
const _scC = new THREE.Vector3(), _camC = [0, 0, 0, 0, 0], _camV = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0];
function storyCam(t) {
  const c = camAt(t, _camC), v = toView(c, _camV);
  if (c[3] || c[4]) {
    _scC.copy(cameraPose(c[0], c[1], c[2], c[3], c[4]).C).normalize();
    v[0] = Math.atan2(_scC.x, _scC.z) / D2R; v[1] = Math.asin(clamp(_scC.y, -1, 1)) / D2R;
  }
  for (let k = 0; k < 5; k++) v[12 + k] = c[k];
  return v;
}
// the globe never turns to meet the camera (it is the only set)
const setYaw = () => 0;

//#use LBL labelEl sfxSpan buildSetLabels
// a story label on airport i, on top of its pillar (h: 'deg' or 'btw') or on the ground (h 0), shown from tIn to tOut;
// its words kept for the headset's sprite (txt: the bold name, the rest and its colour, violet among them)
function label(i, html, h, tIn, tOut, cls) {
  const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '';
  const p = [0, 0, 0];   // (its place, kept)
  ST.labels.push({ kind: 'story', el, set: 'globe', i, h, at: () => GL.sets.globe.top(i, h, 0.004, p), tIn, tOut, o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls || ''] });
}
//#use setLabelAlpha~2 _v labelPos _placed
// how far a label shows from a camera at c in the globe's frame: it fades out as it slips behind the globe
const labelShows = (L, c) => GL.sets.globe.shows(anchorOf(L.set, L.at), c);
// the engine's placeLabels, and each label faded as it slips behind the globe (the camera in the globe's frame: _lc)
const _lc = new THREE.Vector3(), _lm = new THREE.Matrix4();
function placeLabels(list, alphaOf) {
  _placed.length = 0;
  const vis = [], W = window.innerWidth, H = window.innerHeight;
  if (LRECT.f !== (window.__frames || 0)) labelRead();
  const pr = LRECT.pr, barTop = LRECT.bar;
  _lc.setFromMatrixPosition(GL.camera.matrixWorld).applyMatrix4(_lm.copy(GL.sets.globe.group.matrixWorld).invert());
  for (const L of list) {
    let o = alphaOf(L), x = 0, y = 0;
    if (o > 0.001) o *= labelShows(L, _lc);
    o = Math.round(o * 100) / 100;
    if (o > 0) {
      labelPos(L, _v).applyMatrix4(GL.world.matrixWorld).project(GL.camera);
      if (_v.z > 1 || Math.abs(_v.x) > 1.2 || Math.abs(_v.y) > 1.2) o = 0;
    }
    if (o > 0) {
      // (on a narrow screen a label's long rest is left out: the panel says it, and the scene there is small)
      if (L.nar !== !GL.wide) { L.nar = !GL.wide; const sx = L.el.querySelector('.sx'); if (sx) sx.style.display = L.nar ? 'none' : ''; L.w = 0; }
      if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
      const sx = (_v.x * 0.5 + 0.5) * W;
      x = sx + 9; y = (-_v.y * 0.5 + 0.5) * H - 11;
      if (pr.width && y + L.h > pr.top && y < pr.bottom && x < pr.right + 6) {
        // a point just beside the panel keeps its label next to the panel; one behind it shows none
        if (GL.wide && sx > pr.right - 40) x = pr.right + 6; else o = 0;
      }
      if (y + L.h > barTop - 4 || y < 50) o = 0;
      x = Math.max(6, Math.min(x, W - L.w - 6));
    }
    if (o !== L.o) { L.el.style.opacity = o; L.o = o; }
    if (o <= 0) continue;
    vis.push([L, x, y]);
  }
  vis.sort((p, q) => p[2] - q[2]);
  for (const [L, x, y0] of vis) {
    let y = y0;
    for (let pass = 0; pass < 6; pass++) {
      const hit = _placed.find(r => x < r[0] + r[2] && r[0] < x + L.w && y < r[1] + r[3] && r[1] < y + L.h);
      if (!hit) break;
      y = hit[1] + hit[3] + 2;
    }
    _placed.push([x, y, L.w, L.h]);
    L.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
}

//#use curCh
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
  // on a short (phone) panel, scroll just far enough that a line that has just appeared is not below the fold
  if (fresh) {
    const p = $('#panel'), over = fresh.getBoundingClientRect().bottom - (p.getBoundingClientRect().bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) p.scrollTo({ top: p.scrollTop + over, behavior: 'smooth' });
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
    const n = ST.hopEnds.filter(x => t >= x).length;
    $('#flights').textContent = n;
    $('#flightsWord').textContent = n === 1 ? 'flight' : 'flights';
  }
  if (c.key === 'robustness') {
    let s = ST.robSteps[0];
    for (const x of ST.robSteps) if (t >= x[0]) s = x;
    const el = $('#robPct'), txt = Math.round(s[1] * 100) + '%';
    if (el.textContent !== txt) { el.textContent = txt; el.className = 'big ' + s[2]; }
  }
}
//#use trackHTML buildTimeline ICON_PLAY ICON_PAUSE lastTick updateTimeline
