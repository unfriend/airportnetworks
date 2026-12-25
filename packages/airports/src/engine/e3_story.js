//#use head
// ================================================================== STORY ==
// the narration's timing is data, src/timeline.json's narration (the human recording's: [time in the recording, story
// time] pairs and where each chapter's words end in it), which the shared part tlNarration makes NARRATION_SYNC and
// NARRATION_ENDS (tools/engine/SPEC.md, "The narration as data"): edit it there if you re-record
//#use tlNarration
//#use storyT narrT T_END
// the chapters and the placed changes are data, src/timeline.json (TIMELINE, pasted by the build; tools/engine/SPEC.md,
// "The timeline as data"): retimed in the studio on a copy and baked back; what is worked out stays code (buildStory, tlRun)
// the story's words (T1, the group @lang: tools/engine/SPEC.md, "Translations as data (T1)"): src/text.json, each by its key
// in each of the story's languages (English only: "langs": ["en"]), read by T('<key>', ...values), its numbers by num();
// before the chapters, whose names are its ch.<key> (tlChapters~2: chName)
//#use @lang
// (the chapters CH, then their times on the recording's clock: chNarrT)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH chNarrT
// the engine's own params beside the set's (DEF): none; none keyed at an even pace or on a log scale (evalTrack)
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// (the story's own lists beside the engine's: the path's hops, the camera's legs along it)
Object.assign(ST, { hopEnds: [], cam: [] });
// no view is nudged clear of the side panel (FIT), none stands further back on a phone held upright (NARROW)
const FIT = {}, NARROW = {};
//#use narrowOf anchorOf
// the community legend's lines (legendHTML: a swatch and words a line, each at its time); a swatch's colour as it is
// (explore's chips and stats)
//#use legendHTML swCol

// the numbers the panel's words quote, worked out once as the story is built (buildStory) and read by its text (storyHTML),
// which is written again when the language changes
const FIG = {};
// a bin of the degrees' chart by its ends. Where the page's panel is narrow (a small laptop, a phone) the wide ones ran into each other: there they break after the dash, and
// every label keeps two lines' height, so the bars still stand on one line
const binName = (lo, hi, last) => (lo === hi ? lo : last ? lo + '+' : lo + '–<wbr>' + hi);
// (a bar's height, f of the tallest: of what the number over it and the label under it leave, or the tall ones all came out alike)
const barHigh = f => `height:calc((100% - 50px) * ${f.toFixed(4)})`;
const BIN_CSS = '<style>@media (max-width: 480px), (min-width: 900px) and (max-width: 1240px) { .bars:has(> style) .k { white-space: normal; text-align: center; line-height: 1.15; min-height: 2.3em; } }</style>';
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
  // (the numbers the text quotes: FIG, read by storyHTML below. Only numbers are kept: a number shown is written by storyHTML,
  // in the language on show (num: 12,345 or 12.345), so the degrees' bars are a function it calls, and the path's length in
  // km a number)
  const bins = [[1, 1], [2, 2], [3, 4], [5, 8], [9, 16], [17, 32], [33, 64], [65, 128], [129, 256]];
  const counts = bins.map(([lo, hi]) => Array.from(deg).filter(d => d >= lo && d <= hi).length);
  const mx = Math.max(...counts), lmax = Math.log1p(NET.maxDeg);
  const degColor = x => { const c = x < 0.45 ? [[0.12, 0.34, 1], [0.16, 0.86, 1], x / 0.45] : x < 0.78 ? [[0.16, 0.86, 1], [1, 0.72, 0.18], (x - 0.45) / 0.33] : [[1, 0.72, 0.18], [1, 0.42, 0.12], (x - 0.78) / 0.22];
    return 'rgb(' + c[0].map((v, k) => Math.round(255 * (v + (c[1][k] - v) * c[2]))).join(',') + ')'; };
  FIG.degBars = () => BIN_CSS + bins.map(([lo, hi], k) => `<div class="bar"><span class="v">${num(counts[k])}</span>
    <div class="fill" data-grow="${3.2 + 0.24 * k}" style="${barHigh(counts[k] / mx)};background:${degColor(Math.log1p(Math.sqrt(lo * hi)) / lmax)}"></div>
    <span class="k">${binName(lo, hi, k === bins.length - 1)}</span></div>`).join('');
  const hm = Math.max(...HOP_DIST);
  FIG.hopBars = HOP_DIST.slice(0, 10).map((f, k) => `<div class="bar"><span class="v">${f >= 0.01 ? Math.round(f * 100) + '%' : f > 0 ? '<1%' : ''}</span>
    <div class="fill" data-grow="${22.6 + 0.18 * k}" style="${barHigh(f / hm)};background:var(--violet)"></div><span class="k">${k + 1}</span></div>`).join('');
  Object.assign(FIG, { ams, atl, anc, big, touch, small, path, L, base, pathKm: path ? Math.round(km(path[0], path[L]) / 10) * 10 : 0 });
  // the panel's sections and their timed lines from the story's words (panelWrite: storyPanel), then the bars of the
  // degrees and the hops, which grow one after another (storyItems below)
//#use panelWrite

  // ------------------------------------------------------------ highlights
  setHighlight('ex', [[A('LHR'), A('JFK')]], [0.85, 0.95, 1.0], { radius: 0.0034 });
  setHighlight('ams', NET.adj.slice(NET.adjS[ams], NET.adjS[ams + 1]).reduce((o, j) => (o.push([ams, j]), o), []),
    [1.0, 0.72, 0.22], { radius: 0.0016, spread: 0.5, seed: 5 });
  setHighlight('anc', NET.adj.slice(NET.adjS[anc], NET.adjS[anc + 1]).reduce((o, j) => (o.push([anc, j]), o), []),
    [0.30, 1.0, 0.58], { radius: 0.0020, spread: 0.5, seed: 6 });
  if (path) setHighlight('path', path.slice(0, -1).map((p, k) => [p, path[k + 1]]), PATH_COL,
    { radius: 0.0030, hops: path.slice(0, -1).map((_, k) => k + 1) });

  // ------------------------------------------------------------ timeline
  // the placed changes are src/timeline.json's (the globe's params, the camera's globe views, the labels on London and New
  // York, the panel's lines, the sound effects); the rest is worked out below, in tlRun's code, which runs again when a copy
  // of the story builds a timeline of its own. The camera's waypoints are globe views, [t, lat, lon, height above the
  // surface, tilt, heading] (@globecam: globeCam); a copy's camera event (cam: a set's named view, the engine's [az, el,
  // dist ...]) is the globe's view seen so, turned by spin degrees (globeSetCam)
  const wp = [];
  const cam = globeSetCam(wp), G = GL.sets.globe;
  tlRun(wp, cam, {}, () => {
    ST.hopEnds.length = 0; ST.cam.length = 0;
    // the labels on airports whose words come from the network (the shared label on the globe's point: G.at(i), the
    // airport on the ground, G.at(i, true) on top of its pillar)
    let a = C.degree.a, b = C.degree.b;
    label('globe', G.at(ams, true), `<b>AMS</b>${deg[ams]}`, a + 10.8, b - 0.6, 'amb');
    ['FRA', 'CDG', 'IST', 'LHR'].forEach((c, k) => label('globe', G.at(A(c), true), `<b>${c}</b>${deg[A(c)]}`, a + 11.6 + 0.6 * k, a + 15.2, 'amb'));
    ['ATL', 'ORD'].forEach((c, k) => label('globe', G.at(A(c), true), `<b>${c}</b>${deg[A(c)]}`, a + 16 + 0.6 * k, b - 0.6, 'amb'));
    // the shortest path's flights one after another, each as long as its arc (worked out from the path): the step param,
    // the airports' labels as each is reached, the camera's legs along it
    a = C.paths.a; b = C.paths.b;
    if (path) {
      const ang = path.slice(0, -1).map((p, k) => Math.acos(clamp(NET.P[3 * p] * NET.P[3 * path[k + 1]] + NET.P[3 * p + 1] * NET.P[3 * path[k + 1] + 1] + NET.P[3 * p + 2] * NET.P[3 * path[k + 1] + 2], -1, 1)));
      const w = ang.map(x => 0.35 + Math.sqrt(x)), sw = w.reduce((x, y) => x + y, 0), pause = 0.7;
      const dur = w.map(x => (17.6 - pause * (L - 1)) * x / sw);
      let t = a + 4;
      key('globe_path', t, 0);
      label('globe', G.at(path[0]), `<b>${code[path[0]]}</b>${esc(city[path[0]])}`, a + 3.2, b - 1.2, 'vio');
      for (let k = 0; k < L; k++) {
        key('globe_path', t + dur[k], k + 1);
        ST.hopEnds.push(t + dur[k]);
        ST.cam.push([t, t + dur[k], path[k], path[k + 1]]);
        label('globe', G.at(path[k + 1]), `<b>${code[path[k + 1]]}</b>${esc(city[path[k + 1]])}`, t + dur[k] - 0.2, b - 1.2, 'vio');
        t += dur[k] + pause;
      }
    }
    a = C.betweenness.a; b = C.betweenness.b;
    ['CDG', 'LAX', 'FRA', 'ATL'].forEach((c, k) => label('globe', G.at(A(c), true), `<b>${c}</b>#${NET.btwRank[A(c)]}`, a + 11.2 + 0.6 * k, a + 16.8, 'grn'));
    label('globe', G.at(anc, true), T('lbl.anc', NET.btwRank[anc], deg[anc]), a + 18.8, b - 0.8, 'grn');
    // the share of pairs still connected as airports close (updateStoryDOM): base until the random closures' ramp ends,
    // then each ramp's end brings its number (a step whose ramp a copy took out is left out)
    const end = e => (e ? e.t + e.dur : null), pct = TLX.lines.get('robustness.pct');
    ST.robSteps = [[pct ? pct.e.at : C.robustness.a, base, 'cyan'], [end(tlAt('globe_rnd', { from: 0, to: 1 })), rnd, 'green'],
      [end(tlAt('globe_rnd', { from: 1, to: 0 })), base, 'cyan'],
      ...tg.map((p, k) => [end(tlAt('globe_tgt', { from: k, to: k + 1 })), p, k < 2 ? 'amber' : 'red'])].filter(s => s[0] !== null);

    // ---------------------------------------------------------- sound effects
    // (sfxCue: story time, a sound, where it comes from: an airport on the globe set by its code, none the globe's middle;
    // its options; the placed ones are the data's)
    if (path) {
      sfxCue(C.paths.a + 3.2, 'pick', 'globe', code[path[0]]);                                    // the path's first airport
      ST.hopEnds.forEach((t, k) => sfxCue(t, 'step', 'globe', code[path[k + 1]], { pitch: Math.pow(2, 2 * k / 12), gain: 0.5, seq: true }));   // each flight lands, a tone higher
    }
    // all of them in time order, as the hand-written story made them (tlBuild puts the data's before the code's): a
    // copy's cue edits, kept by their place in this list, still find their cue
    SFXQ.cues.sort((x, y) => x.t - y.t);

    // ---------------------------------------------------------- camera
    // the placed globe views are the data's (globe events); the shortest path's are worked out from it: over the first
    // flight, then over each flight's middle, as high as its arc is long, then back over the path's middle
    const pv = i => [NET.P[3 * i], NET.P[3 * i + 1], NET.P[3 * i + 2]];
    if (path) {
      const mid = (i, j) => { const p = pv(i), q = pv(j), m = p.map((x, k) => x + q[k]), n = Math.hypot(...m); return n > 1e-6 ? m.map(x => x / n) : p; };
      globeCam(wp, C.paths.a + 3.2, [...globeLL(mid(path[0], path[1])), 1.7]);
      ST.cam.forEach(([t0, t1, i, j]) => {
        const th = Math.acos(clamp(pv(i).reduce((s, x, k) => s + x * pv(j)[k], 0), -1, 1));
        globeCam(wp, (t0 + t1) / 2 + 0.6, [...globeLL(mid(i, j)), clamp(0.85 + 2.7 * Math.sin(th / 2), 1.55, 3.3)]);
      });
      const cen = [0, 0, 0];
      path.forEach(i => pv(i).forEach((x, k) => { cen[k] += x; }));
      const cl = globeLL(cen);
      globeCam(wp, C.paths.b - 1.2, [cl[0] * 0.7, cl[1], 3.4]);
    }
  });
}
// Each chapter's text (the panel), from the story's words in the language on show (T: src/text.json) and the numbers
// buildStory worked out (FIG): written as the story is built (panelWrite) and again when the language changes (setLang)
function storyHTML() {
  const { deg, city } = NET, { ams, atl, anc, big, touch, small, path, L, base } = FIG;
  // (the communities' legend, a line each, one after another: legendHTML)
  const legend = legendHTML(COMM_NAMES.map((n, k) => [COMM_COLORS[k], k === 9 ? T('comm.more', STATS.nComm - 9) : n, 4.8 + 0.24 * k]));
  return {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--magenta)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--magenta)"/><circle cx="352" cy="36" r="4.5" fill="var(--magenta)" id="titleDot" opacity="0"/></svg>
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
      <p data-line="degree.def">${T('degree.def', deg[ams])}</p>
      <p data-line="degree.pillars">${T('degree.pillars')}</p>`,
    hubs: `<h2 data-line="hubs.h">${T('hubs.h')}</h2>
      <p data-line="hubs.unequal">${T('hubs.unequal', num(small), big, Math.round(100 * touch / NET.E))}</p>
      <p class="caption" data-line="hubs.caption">${T('hubs.caption')}</p>
      <div class="bars" data-line="hubs.bars">${FIG.degBars()}</div>
      <p data-line="hubs.tail">${T('hubs.tail')}</p>`,
    paths: `<h2 data-line="paths.h">${T('paths.h')}</h2>
      <p data-line="paths.def">${T('paths.def')} ${path ? T('paths.example', esc(city[path[0]]), esc(city[path[L]]), num(FIG.pathKm), L) : ''}</p>
      <div class="big violet" data-line="paths.count"><span id="flights">0</span><small id="flightsWord">${T('paths.flights')}</small></div>
      <p class="caption" data-line="paths.caption">${T('paths.caption')}</p>
      <div class="bars" data-line="paths.bars">${FIG.hopBars}</div>
      <p data-line="paths.small">${T('paths.small', STATS.avgHops, Math.round(STATS.within6 * 100), STATS.diamPair[0], STATS.diamPair[1], STATS.diameter)}</p>`,
    betweenness: `<h2 data-line="betweenness.h">${T('betweenness.h')}</h2>
      <p data-line="betweenness.def">${T('betweenness.def')}</p>
      <p data-line="betweenness.atl">${T('betweenness.atl', deg[atl], NET.btwRank[atl], deg[anc], NET.btwRank[anc])}</p>`,
    communities: `<h2 data-line="communities.h">${T('communities.h')}</h2>
      <p data-line="communities.def">${T('communities.def')}</p>
      ${legend}`,
    robustness: `<h2 data-line="robustness.h">${T('robustness.h')}</h2>
      <p data-line="robustness.q">${T('robustness.q')}</p>
      <div class="big" data-line="robustness.pct" id="robPct">${Math.round(base * 100)}%</div>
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
// the bars of the degrees and the hops grow one after another (data-grow: their times worked out from their place;
// updateStoryDOM grows them): each chapter's, once its panel is written (storyPanel)
function storyItems() { for (const it of ST.items) it.grow = Array.from(it.sec.querySelectorAll('[data-grow]')).map(el => ({ el, at: it.ch.a + parseFloat(el.dataset.grow), s: -1 })); }
// the timeline built from the data and the code above (tlRun), and a copy's laid in its place (tlApply, from the
// arrangement: tools/engine/SPEC.md, "A copy plays its timeline")
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
// the globe's camera (@globecam: globe views as waypoints, the longitude unwrapped the short way or east, eased; the
// story's view at time t with the globe view in v[12] to v[16]; the globe never turns; the labels fade as their airport
// slips behind the globe: labelFade, which the engine's placeLabels and placeLabelXR ask)
//#use @globecam
// the labels: the story's on the globe's points (an airport by its code in the data, 'LHR' or 'AMS.top'; G.at(i) in the
// code), shown from tIn to tOut, and the sets' (none)
// (label~2: a label's words may name the story's words, {<key>}, T1)
//#use LBL labelEl label~2 sfxSpan buildSetLabels setLabelAlpha~2 _v labelPos _placed placeLabels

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
    $('#flightsWord').textContent = T(n === 1 ? 'paths.flight' : 'paths.flights');
  }
  if (c.key === 'robustness') {
    let s = ST.robSteps[0];
    for (const x of ST.robSteps) if (t >= x[0]) s = x;
    const el = $('#robPct'), txt = Math.round(s[1] * 100) + '%';
    if (el.textContent !== txt) { el.textContent = txt; el.className = 'big ' + s[2]; }
  }
}
//#use trackHTML buildTimeline ICON_PLAY ICON_PAUSE lastTick updateTimeline
