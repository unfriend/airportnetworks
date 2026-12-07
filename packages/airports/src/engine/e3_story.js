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
// where each chapter's voice ends in packages/airports/audio/narration.mp3 (seconds; measured with ffmpeg's silencedetect at -38 dB,
// plus 0.1 s: the end of the words, not of the chapter, which can come earlier). A slideshow stop lets the voice
// finish there before the story waits (slideVoice). Betweenness's words end before its stop and the Recap has
// none. Measure again if you re-record.
const NARRATION_ENDS = { title: 17.15, nodes: 39.3, edges: 62.25, degree: 77.7, hubs: 105.6, paths: 137.4, communities: 180.55, robustness: 219.3 };
//#use storyT narrT T_END
// the chapters and the placed changes are data, src/timeline.json (TIMELINE, pasted by the build; tools/engine/SPEC.md,
// "The timeline as data"): retimed in the studio on a copy and baked back; what is worked out stays code (buildStory, tlRun)
//#use TL_KINDS tlNorm tlChapters TLX
const CH = tlChapters();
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
      <h1 data-line="title.h">Network theory</h1>
      <p class="lede" data-line="title.lede">told with the world's airline network</p>
      <p data-line="title.count">${fmt(NET.N)} airports and ${fmt(NET.E)} non-stop routes, plotted where they really are. Eight ideas, one story, then the network is yours to explore.</p>`,
    nodes: `<h2 data-line="nodes.h">Nodes</h2>
      <p data-line="nodes.node">Every airport is a node: a single point in the network. These are all ${fmt(NET.N)} airports with scheduled non-stop flights, each at its true position.</p>
      <p data-line="nodes.rules">A network doesn't care what its nodes are. People, web pages, power stations and proteins all follow the same rules.</p>`,
    edges: `<h2 data-line="edges.h">Edges</h2>
      <p data-line="edges.edge">A non-stop route between two airports is an edge, also called a link. London Heathrow to New York JFK is one edge.</p>
      <p data-line="edges.all">All together, ${fmt(NET.E)} routes tie the airports into one network.</p>
      <p class="note" data-line="edges.note">Each route counts once, whichever way you fly it, so this network is undirected.</p>`,
    degree: `<h2 data-line="degree.h">Degree</h2>
      <p data-line="degree.def">A node's degree is its number of edges. Amsterdam has ${deg[ams]}: direct flights to ${deg[ams]} airports.</p>
      <p data-line="degree.pillars">Pillar height shows degree. The tallest towers are the great hubs.</p>`,
    hubs: `<h2 data-line="hubs.h">Hubs and heavy tails</h2>
      <p data-line="hubs.unequal">Degrees are wildly unequal. ${fmt(small)} airports have only one or two routes, while ${big} hubs have more than 128 each and take part in ${Math.round(100 * touch / NET.E)}% of all routes.</p>
      <p class="caption" data-line="hubs.caption">Airports by number of routes</p>
      <div class="bars" data-line="hubs.bars">${degBars}</div>
      <p data-line="hubs.tail">Few hubs, many spokes: a heavy-tailed degree distribution, a signature shared by many real networks, from the web to protein interactions.</p>`,
    paths: `<h2 data-line="paths.h">Shortest paths</h2>
      <p data-line="paths.def">A shortest path uses the fewest edges between two nodes. ${path ? `${esc(city[path[0]])} to ${esc(city[path[L]])}: ${kmUI} km apart, yet only ${L} flights.` : ''}</p>
      <div class="big violet" data-line="paths.count"><span id="flights">0</span><small id="flightsWord">flights</small></div>
      <p class="caption" data-line="paths.caption">Share of all airport pairs, by flights needed</p>
      <div class="bars" data-line="paths.bars">${hopBars}</div>
      <p data-line="paths.small">On average any two airports are ${STATS.avgHops} flights apart, and ${Math.round(STATS.within6 * 100)}% of pairs need 6 or fewer: a small world. Even the most remote pair, ${STATS.diamPair[0]} to ${STATS.diamPair[1]}, needs only ${STATS.diameter}.</p>`,
    betweenness: `<h2 data-line="betweenness.h">Betweenness</h2>
      <p data-line="betweenness.def">Betweenness counts how many shortest paths pass through a node: who sits between everyone else. Watch the pillars switch from degree to betweenness.</p>
      <p data-line="betweenness.atl">Atlanta has ${deg[atl]} routes but ranks only #${NET.btwRank[atl]}, because most of them stay inside the US. Anchorage has just ${deg[anc]}, yet ranks #${NET.btwRank[anc]}: it is the bridge between remote Alaska and the rest of the world.</p>`,
    communities: `<h2 data-line="communities.h">Communities</h2>
      <p data-line="communities.def">Communities are groups of nodes linked densely to each other and sparsely to the rest. The Louvain algorithm found these from the route list alone. It never saw a map, yet it traced the world's regions.</p>
      <ul class="legend">${legend}</ul>`,
    robustness: `<h2 data-line="robustness.h">Robustness</h2>
      <p data-line="robustness.q">What happens when airports close? Track the share of airport pairs that can still reach each other.</p>
      <div class="big" data-line="robustness.pct" id="robPct">${Math.round(base * 100)}%</div>
      <p class="caption" data-line="robustness.caption">of airport pairs still connected</p>
      <div style="display:grid">
        <p data-line="robustness.random" style="grid-area:1/1">First we close 100 random airports: barely a dent. Most airports are small, so random failures rarely hit a hub.</p>
        <p data-line="robustness.central" style="grid-area:1/1">Now we close the 100 most central airports, the ones with the highest betweenness.</p>
      </div>
      <p data-line="robustness.price" class="amber">Robust to random failure, fragile under targeted attack: the price of relying on hubs.</p>`,
    outro: `<h2 data-line="outro.h">Network theory</h2>
      <ul class="concepts" data-line="outro.concepts">${CH.slice(1, 9).map(c => `<li>${c.name}</li>`).join('')}</ul>
      <p data-line="outro.turn">Now it's your turn. Search any airport, trace shortest paths, isolate communities, or close airports and watch what breaks.</p>
      <p data-line="outro.go"><button class="btn primary" id="btnGoExplore" type="button">Explore the network</button></p>
      <p class="credits" data-line="outro.credits">Routes: OpenFlights.org (Open Database License), 2014 snapshot. Coastlines: Natural Earth (public domain). Statistics computed with NetworkX on the full graph.</p>`,
  };
  // the panel's sections and their timed lines (chapterSections, chapterItems), then the bars of the degrees and the hops,
  // which grow one after another (data-grow: their times worked out from their place; updateStoryDOM grows them)
//#use @chapters
  for (const it of ST.items) it.grow = Array.from(it.sec.querySelectorAll('[data-grow]')).map(el => ({ el, at: it.ch.a + parseFloat(el.dataset.grow), s: -1 }));

  // ------------------------------------------------------------ highlights
  setHighlight('ex', [[A('LHR'), A('JFK')]], [0.85, 0.95, 1.0], { radius: 0.0034 });
  setHighlight('ams', NET.adj.slice(NET.adjS[ams], NET.adjS[ams + 1]).reduce((o, j) => (o.push([ams, j]), o), []),
    [1.0, 0.72, 0.22], { radius: 0.0016, spread: 0.5, seed: 5 });
  setHighlight('anc', NET.adj.slice(NET.adjS[anc], NET.adjS[anc + 1]).reduce((o, j) => (o.push([anc, j]), o), []),
    [0.30, 1.0, 0.58], { radius: 0.0020, spread: 0.5, seed: 6 });
  if (path) setHighlight('path', path.slice(0, -1).map((p, k) => [p, path[k + 1]]), PATH_COL,
    { radius: 0.0030, hops: path.slice(0, -1).map((_, k) => k + 1) });

  // ------------------------------------------------------------ timeline
  // the placed changes are src/timeline.json's (the globe's params, the panel's lines, the sound effects); the rest is
  // worked out below, in tlRun's code, which runs again when a copy of the story builds a timeline of its own. The camera's
  // waypoints are this story's own, [t, lat, lon, distance above the surface, tilt, heading] (camAt); a copy's camera
  // event (cam: a set's named view, the engine's [az, el, dist ...]) is the globe's view seen so, turned by spin degrees
  const wp = [];
  const cam = (t, k, name, spin) => { const v = view(k, name); wp.push([t, v[1], v[0] - 90 + (spin || 0), v[2] - 1, 0, 0]); };
  tlRun(wp, cam, {}, () => {
    ST.hopEnds.length = 0; ST.cam.length = 0;
    // the labels on airports (label: an airport, on top of its pillar or on the ground, its words from the network)
    let a = C.edges.a, b;
    label(A('LHR'), '<b>LHR</b>London', 0, a + 3.8, a + 15, '');
    label(A('JFK'), '<b>JFK</b>New York', 0, a + 6.2, a + 15, '');
    a = C.degree.a; b = C.degree.b;
    label(ams, `<b>AMS</b>${deg[ams]}`, 'deg', a + 10.8, b - 0.6, 'amb');
    ['FRA', 'CDG', 'IST', 'LHR'].forEach((c, k) => label(A(c), `<b>${c}</b>${deg[A(c)]}`, 'deg', a + 11.6 + 0.6 * k, a + 15.2, 'amb'));
    ['ATL', 'ORD'].forEach((c, k) => label(A(c), `<b>${c}</b>${deg[A(c)]}`, 'deg', a + 16 + 0.6 * k, b - 0.6, 'amb'));
    // the shortest path's flights one after another, each as long as its arc (worked out from the path): the step param,
    // the airports' labels as each is reached, the camera's legs along it
    a = C.paths.a; b = C.paths.b;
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
    ['CDG', 'LAX', 'FRA', 'ATL'].forEach((c, k) => label(A(c), `<b>${c}</b>#${NET.btwRank[A(c)]}`, 'btw', a + 11.2 + 0.6 * k, a + 16.8, 'grn'));
    label(anc, `<b>ANC</b>#${NET.btwRank[anc]} with ${deg[anc]} routes`, 'btw', a + 18.8, b - 0.8, 'grn');
    // the share of pairs still connected as airports close (updateStoryDOM): base until the random closures' ramp ends,
    // then each ramp's end brings its number (a step whose ramp a copy took out is left out)
    const end = e => (e ? e.t + e.dur : null), pct = TLX.lines.get('robustness.pct');
    ST.robSteps = [[pct ? pct.e.at : C.robustness.a, base, 'cyan'], [end(tlAt('globe_rnd', { from: 0, to: 1 })), rnd, 'green'],
      [end(tlAt('globe_rnd', { from: 1, to: 0 })), base, 'cyan'],
      ...tg.map((p, k) => [end(tlAt('globe_tgt', { from: k, to: k + 1 })), p, k < 2 ? 'amber' : 'red'])].filter(s => s[0] !== null);

    // ---------------------------------------------------------- sound effects
    // (sfxCue: story time, a sound, where it comes from: an airport by index or code, none the globe; its options; the
    // placed ones are the data's)
    if (path) {
      sfxCue(C.paths.a + 3.2, 'pick', null, code[path[0]]);                                    // the path's first airport
      ST.hopEnds.forEach((t, k) => sfxCue(t, 'step', null, code[path[k + 1]], { pitch: Math.pow(2, 2 * k / 12), gain: 0.5, seq: true }));   // each flight lands, a tone higher
    }
    // all of them in time order, as the hand-written story made them (tlBuild puts the data's before the code's): a
    // copy's cue edits, kept by their place in this list, still find their cue
    SFXQ.cues.sort((x, y) => x.t - y.t);

    // ---------------------------------------------------------- camera
    wp.push([0, 20, -48, 3.6, 0, 0], [11, 24, -28, 3.1, 0, 0], [25, 28, 2, 3.0, 0, 0],
      [30.2, 47, -38, 1.95, 0, 0], [34, 47, -38, 1.95, 0, 0], [45, 34, -12, 3.1, 0, 0], [48, 36, -6, 3.0, 0, 0],
      [52, 44, 10, 1.75, 42, 0], [61, 45, 14, 1.70, 45, 0], [65.6, 38, -84, 1.85, 42, 0], [68, 37, -80, 2.0, 38, 0],
      [71, 24, -55, 3.0, 22, 0], [86, 24, 15, 3.0, 22, 0]);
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
  });
}
// the camera's waypoints as the story's path (tlBuild calls it after the code above, with each timeline built): in time
// order, each longitude unwrapped to the nearest turn of the one before ('east': on eastward, the communities' sweep)
function buildCamera(wp) {
  wp.sort((x, y) => x[0] - y[0]);
  let prev = null;
  ST.wp = wp.map(w => {
    let lon = w[2];
    if (prev !== null) lon = w[6] === 'east' ? prev + (((w[2] - prev) % 360) + 360) % 360 : w[2] + 360 * Math.round((prev - w[2]) / 360);
    prev = lon;
    return [w[0], w[1], lon, w[3], w[4], w[5]];
  });
}
// the timeline built from the data and the code above (tlRun), and a copy's laid in its place (tlApply, from the
// arrangement: tools/engine/SPEC.md, "A copy plays its timeline")
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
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
//#use setLabelAlpha~2 _v labelPos _placed placeLabels
// how far a label shows: it fades out as it slips behind the globe (the engine's placeLabels and placeLabelXR ask;
// labelFade(null), once a page's frame: the camera in the globe's frame; labelFade(L, c): label L seen from c there)
const _lc = new THREE.Vector3(), _lm = new THREE.Matrix4();
function labelFade(L, c) {
  if (!L) return _lc.setFromMatrixPosition(GL.camera.matrixWorld).applyMatrix4(_lm.copy(GL.sets.globe.group.matrixWorld).invert());
  return GL.sets.globe.shows(anchorOf(L.set, L.at), c);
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
