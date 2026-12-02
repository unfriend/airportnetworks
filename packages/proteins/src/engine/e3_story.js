//#use head
// ================================================================== STORY ==
// Narration timing: [time in the recording, original story cue]. The story's
// animation is stretched or squeezed between these points so each cue lands on
// the matching sentence. The story is narrated by a synthetic voice
// (packages/proteins/audio/narration.mp3, Kokoro's af_heart): node
// tools/voice/narrate.mjs proteins writes this table and NARRATION_ENDS from
// the recording it makes (each stretch lasts the longer of 1.1 times its story
// time and its line's audio plus a pause); run it again after the text changes
// (see tools/voice/README.md).
const NARRATION_SYNC = [
  [0, 0], [1.32, 1.2], [6.1, 3.6], [20.73, 11.3],     // Intro
  [21.5, 12], [22.8, 13.18], [24.67, 13.2], [25.33, 13.8], [41.6, 20],  // Proteins
  [50.4, 28], [51.7, 29.18], [53.9, 29.2], [64.68, 38], [70.92, 43], [80.41, 47.3],  // Interactions
  [81.18, 48], [82.48, 49.18], [83.87, 49.2], [94.27, 56],  // Hubs
  [109.67, 70], [110.96, 71.18], [112.91, 71.2], [118.55, 75], [131.25, 81], [144.73, 89.3],  // Essential
  [145.5, 90], [146.8, 91.18], [148.36, 91.2], [149.02, 91.8], [160.74, 94.8], [160.98, 95.02],
  [163.65, 95.04], [164.16, 95.5], [167.87, 95.52], [168.11, 95.74], [170.09, 95.76],
  [170.34, 95.98], [172.64, 96], [172.89, 96.22], [174.36, 96.24], [174.6, 96.46], [176.91, 96.48],
  [177.15, 96.7], [179.87, 96.72], [180.11, 96.94], [182.07, 96.96],  // Modules
  [200.82, 114], [202.12, 115.18], [203.99, 115.2], [211.85, 119],  // Disease modules
  [234.95, 140], [236.25, 141.18], [238.15, 141.2], [238.81, 141.8], [246.21, 144], [262.71, 159],
  [274.18, 167.3],                                    // Drug targets
  [274.95, 168], [276.25, 169.18], [277.87, 169.2], [278.53, 169.8], [286.13, 171.2], [289.75, 174],
  [302.95, 186], [313.05, 195], [313.71, 195.6], [324.61, 197.3],  // Robustness
  [325.38, 198], [326.7, 199.2], [328.51, 199.4], [329.17, 200], [335.63, 200.6], [348.17, 212],  // Recap
];
// where each chapter's words end in the recording (seconds by chapter key): the slideshow lets the voice finish there
const NARRATION_ENDS = { title: 20.5, nodes: 46.7, edges: 80.2, degree: 106.75, essential: 144.5, communities: 184.05, disease: 231.5, paths: 273.95, robustness: 324.4, outro: 344.35 };
//#use storyT narrT T_END
const CH = [
  { key: 'title', name: 'Intro', a: 0, b: 12 },
  { key: 'nodes', name: 'Proteins', a: 12, b: 28 },
  { key: 'edges', name: 'Interactions', a: 28, b: 48 },
  { key: 'degree', name: 'Hubs', a: 48, b: 70 },
  { key: 'essential', name: 'Essential', a: 70, b: 90 },
  { key: 'communities', name: 'Modules', a: 90, b: 114 },
  { key: 'disease', name: 'Disease modules', a: 114, b: 140 },
  { key: 'paths', name: 'Drug targets', a: 140, b: 168 },
  { key: 'robustness', name: 'Robustness', a: 168, b: 198 },
  { key: 'outro', name: 'Recap', a: 198, b: 212 },
];
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the set's (DEF): none; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// (the story's own lists beside the engine's: the drug path's steps, the camera's waypoints)
Object.assign(ST, { hopEnds: [], cam: [] });
// no view is nudged clear of the side panel (FIT), none stands further back on a phone held upright (NARROW)
const FIT = {}, NARROW = {};
//#use narrowOf anchorOf

function buildStory() {
  const { deg, code, city, N, E } = NET;
  const tp53 = A('TP53'), mdm2 = A('MDM2'), ctnnb1 = A('CTNNB1'), parp1 = A('PARP1'), bace1 = A('BACE1');
  const all = Array.from({ length: N }, (_, i) => i);
  const top10 = NET.degOrd.slice(0, 10), inTop = new Set(top10);
  let touch = 0;
  for (let e = 0; e < E; e++) if (inTop.has(NET.eu[e]) || inTop.has(NET.ev[e])) touch++;
  const small = all.filter(i => deg[i] <= 2).length;
  // essential proteins: mean number of partners, computed live
  const essL = all.filter(i => NET.ess[i]), othL = all.filter(i => !NET.ess[i]);
  const mean = l => l.reduce((s, i) => s + deg[i], 0) / l.length;
  const mEss = mean(essL), mOth = mean(othL);
  ST.ess = essL;
  // disease module: largest connected group of breast-cancer genes vs random sets of the same size
  const breast = PPI.disease.breast.map(A).filter(i => i !== undefined);
  const lccOf = set => {
    const inS = new Set(set), seen = new Set(); let best = 0;
    for (const s0 of set) {
      if (seen.has(s0)) continue;
      let n = 0; const st = [s0]; seen.add(s0);
      while (st.length) { const u = st.pop(); n++; for (let k = NET.adjS[u]; k < NET.adjS[u + 1]; k++) { const v = NET.adj[k]; if (inS.has(v) && !seen.has(v)) { seen.add(v); st.push(v); } } }
      best = Math.max(best, n);
    }
    return best;
  };
  const lcc = lccOf(breast);
  const rng = mulberry(11);
  let rs = 0; const TRIALS = 500;
  for (let t = 0; t < TRIALS; t++) {
    const pick = new Set(); while (pick.size < breast.length) pick.add(Math.floor(rng() * N));
    rs += lccOf([...pick]);
  }
  const rndLcc = rs / TRIALS;
  ST.breast = breast;
  // drug targets: distance to the breast-cancer module
  const inB = new Set(breast);
  const distTo = s => { const { dist } = bfs(s); return Math.min(...breast.map(b => dist[b])); };
  const dParp = distTo(parp1);
  let near = -1, nd = 1e9;
  { const { dist } = bfs(bace1); breast.forEach(b => { if (dist[b] >= 0 && dist[b] < nd) { nd = dist[b]; near = b; } }); }
  const sp = near >= 0 ? bestPath(bace1, near) : null;
  const path = sp ? sp.path : null;
  ST.path = path;
  const L = path ? path.length - 1 : 0;
  const parpLink = NET.adj.slice(NET.adjS[parp1], NET.adjS[parp1 + 1]).find(j => inB.has(j));

  // robustness, computed live
  const none = new Uint8Array(N);
  const base = connectivity(none).pairs, rnd = connectivity(NET.rndFlag).pairs;
  const tg = [5, 10, 15, 20].map(k => { const m = new Uint8Array(N); NET.btwOrd.slice(0, k).forEach(i => { m[i] = 1; }); return connectivity(m).pairs; });
  ST.rob = { base, rnd, tg };

  // ------------------------------------------------------------ panel copy
  const bins = [[1, 1], [2, 2], [3, 3], [4, 4], [5, 6], [7, 9], [10, 14], [15, 99]];
  const counts = bins.map(([lo, hi]) => Array.from(deg).filter(d => d >= lo && d <= hi).length);
  const mx = Math.max(...counts), lmax = Math.log1p(NET.maxDeg);
  const degColor = x => { const c = x < 0.45 ? [[0.12, 0.34, 1], [0.16, 0.86, 1], x / 0.45] : x < 0.78 ? [[0.16, 0.86, 1], [1, 0.72, 0.18], (x - 0.45) / 0.33] : [[1, 0.72, 0.18], [1, 0.42, 0.12], (x - 0.78) / 0.22];
    return 'rgb(' + c[0].map((v, k) => Math.round(255 * (v + (c[1][k] - v) * c[2]))).join(',') + ')'; };
  const degBars = bins.map(([lo, hi], k) => `<div class="bar"><span class="v">${fmt(counts[k])}</span>
    <div class="fill" data-grow="${3.2 + 0.24 * k}" style="height:${(100 * counts[k] / mx).toFixed(1)}%;background:${degColor(Math.log1p(Math.sqrt(lo * Math.min(hi, NET.maxDeg))) / lmax)}"></div>
    <span class="k">${lo === hi ? lo : k === bins.length - 1 ? lo + '+' : lo + '–' + hi}</span></div>`).join('');
  const legend = COMM_NAMES.map((n, k) => `<li data-at="${4.8 + 0.24 * k}"><span class="sw" style="background:rgb(${COMM_COLORS[k].map(v => Math.round(v * 255)).join(',')})"></span>${n}</li>`).join('');
  const pct = x => Math.round(x * 100);
  const more = mEss > mOth + 0.05 ? 'more' : 'about as many';
  const html = {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--magenta)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--magenta)"/><circle cx="352" cy="36" r="4.5" fill="var(--magenta)" id="titleDot" opacity="0"/></svg>
      <h1 data-at="1.2">Network medicine</h1>
      <p class="lede" data-at="2.4">told with the proteins in a human cell</p>
      <p data-at="3.6">Here are ${fmt(N)} proteins and ${fmt(E)} interactions, placed where they work in the cell. First come eight ideas about how health and disease play out on the molecular network, then the network is yours to explore.</p>`,
    nodes: `<h2 data-at="0.6">Proteins are nodes</h2>
      <p data-at="1.2">Every dot is a protein, one of the roughly 20,000 our genes encode. This map shows ${fmt(N)} well-studied ones, each placed where it mainly works: on the cell membrane, in the cytoplasm, or inside the nucleus, which is the inner sphere.</p>
      <p data-at="8">Proteins are nodes just like airports: the same rules of network theory apply.</p>`,
    edges: `<h2 data-at="0.6">Interactions are edges</h2>
      <p data-at="1.2">When two proteins physically bind, they share an edge. MDM2 binds the tumour suppressor p53 and marks it for destruction, keeping it in check.</p>
      <p data-at="10">All together, ${fmt(E)} interactions tie these proteins into one network.</p>
      <p class="note" data-at="15">Every interaction here was measured in experiments. Even so, maps like this are incomplete: many human protein interactions are still unknown.</p>`,
    degree: `<h2 data-at="0.6">Hubs</h2>
      <p data-at="1.2">Most proteins bind only a few partners, while a few hubs bind many. p53 has ${deg[tp53]} partners in this map, and beta-catenin has ${deg[ctnnb1]}.</p>
      <p class="caption" data-at="3" data-say="">Proteins by number of partners</p>
      <div class="bars" data-at="3" data-say="">${degBars}</div>
      <p data-at="8">${fmt(small)} proteins have one or two partners, while the 10 biggest hubs take part in ${pct(touch / E)} per cent of all interactions. The height of each spike shows how many partners a protein has.</p>`,
    essential: `<h2 data-at="0.6">Essential proteins</h2>
      <p data-at="1.2">Some proteins are essential: without them, almost no human cell can survive.</p>
      <p data-at="5">${essL.length} proteins in this map are essential, and they are highlighted. They have ${mEss.toFixed(1)} partners on average, and the others have ${mOth.toFixed(1)}: essential proteins tend to have ${more} partners.</p>
      <p class="note" data-at="11">In yeast, hubs turned out more likely to be essential, a pattern known as the centrality-lethality rule. Many essential proteins work in tight machines such as the proteasome and RNA polymerase.</p>`,
    communities: `<h2 data-at="0.6">Modules</h2>
      <p data-at="1.2">Proteins that work together are densely linked: molecular machines and signalling pathways form modules. A method called the Louvain algorithm found these ten from the interactions alone.</p>
      <ul class="legend">${legend}</ul>`,
    disease: `<h2 data-at="0.6">Disease modules</h2>
      <p data-at="1.2">Genes linked to the same disease are not scattered across the network. Here are the ${breast.length} breast cancer genes in this map.</p>
      <div class="big magenta" data-at="5">${lcc}<small>of ${breast.length} form one connected module</small></div>
      <p data-at="9">Pick ${breast.length} proteins at random, and their largest connected group has only ${rndLcc.toFixed(1)} proteins on average. Disease genes cluster in the same neighbourhood. This is the disease module, the idea at the heart of network medicine.</p>`,
    paths: `<h2 data-at="0.6">Drugs and distance</h2>
      <p data-at="1.2">Drugs work by binding target proteins. Network medicine asks how close a drug's targets sit to a disease module.</p>
      <p data-at="4">Tamoxifen and trastuzumab hit ESR1 and HER2, which sit inside the breast cancer module. Olaparib blocks PARP1, which sits ${dParp === 1 ? 'right next to it' : dParp + ' steps away'}.</p>
      <div class="big magenta" data-at="9" data-say=""><span id="flights">0</span><small id="flightsWord">steps</small></div>
      <p data-at="19">BACE1, a target of drugs tested against Alzheimer's disease, sits ${L} steps away. Drugs whose targets are close to a disease module are more likely to work against it.</p>`,
    robustness: `<h2 data-at="0.6">Robustness</h2>
      <p data-at="1.2">What happens when proteins fail, through mutations or drugs? Track the share of protein pairs that can still reach each other.</p>
      <div class="big" data-at="3.2" id="robPct">${pct(base)}%</div>
      <p class="caption" data-at="3.2">of protein pairs still connected</p>
      <div style="display:grid">
        <p data-at="6" data-out="17" style="grid-area:1/1">Knock out 20 random proteins, and ${pct(rnd)} per cent of pairs still connect. Most proteins have few partners, so random failures often miss the hubs.</p>
        <p data-at="18" style="grid-area:1/1">Now knock out the 20 most central proteins, the ones with the highest betweenness: they lie on the largest number of shortest paths between other proteins.</p>
      </div>
      <p data-at="27" class="amber">The network is robust to random failure, but fragile when hubs are hit. TP53, the biggest hub here, is also the most frequently mutated gene in human cancer.</p>`,
    outro: `<h2 data-at="0.6">Network medicine</h2>
      <ul class="concepts" data-at="1.4">${CH.slice(1, 9).map(c => `<li>${c.name}</li>`).join('')}</ul>
      <p data-at="2.6">Now it's your turn. Search any protein, trace paths between proteins, isolate modules, or knock out proteins and watch what breaks.</p>
      <p data-at="3.4"><button class="btn primary" id="btnGoExplore" type="button">Explore the network</button></p>
      <p class="credits" data-at="4.2">An illustrative, curated subnetwork of ${fmt(N)} proteins from well-documented interactions and complexes, not the complete human interactome. Essential genes: DepMap common essentials. Statistics computed with NetworkX. Ideas: Barabási, Gulbahce &amp; Loscalzo 2011; Menche et al. 2015; Guney et al. 2016. Narration: a synthetic voice (Kokoro).</p>`,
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
  key('cell_a', 0, 1);   // (the cell is on show throughout: its fade, the engine's, at 1 from the start)
  let a = C.nodes.a, b;
  ramp('cell_nodes', a + 2, a + 10, 0, 1);
  a = C.edges.a;
  ramp('cell_ex', a + 3, a + 6, 0, 1); ramp('cell_ex_a', a + 17, a + 19, 1, 0); ramp('cell_routes', a + 8, a + 19, 0, 1);
  label(tp53, '<b>TP53</b>p53', 0, a + 3.2, a + 16, '');
  label(mdm2, '<b>MDM2</b>keeps p53 in check', 0, a + 5.6, a + 16, '');
  a = C.degree.a; b = C.degree.b;
  ramp('cell_route_a', a + 1, a + 3, 1, 0.45);
  ramp('cell_ams', a + 2, a + 6, 0, 1); ramp('cell_ams_a', a + 12, a + 14, 1, 0);
  ramp('cell_degh', a + 6, a + 11, 0, 1); ramp('cell_wdeg', a + 6, a + 9, 0, 1);
  label(tp53, `<b>TP53</b>${deg[tp53]}`, 'deg', a + 3, b - 0.6, 'amb');
  NET.degOrd.filter(i => i !== tp53).slice(0, 5).forEach((i, k) => label(i, `<b>${code[i]}</b>${deg[i]}`, 'deg', a + 11.6 + 0.6 * k, b - 0.6, 'amb'));
  key('cell_degh', b - 1.5, 1); key('cell_degh', b + 1, 0); ramp('cell_wdeg', b - 1, b + 1, 1, 0);
  // essential proteins glow (focus), the rest dims
  a = C.essential.a; b = C.essential.b;
  ramp('cell_focus', a + 4.5, a + 6.5, 0, 1); ramp('cell_focus', b - 2, b, 1, 0);
  ['POLR2A', 'PCNA', 'CDK1', 'PSMA3'].forEach((c, k) => label(A(c), `<b>${c}</b>essential, ${deg[A(c)]} partners`, 0, a + 7 + 0.7 * k, b - 1, 'mag'));
  a = C.communities.a; b = C.communities.b;
  ramp('cell_wcomm', a + 2, a + 5, 0, 1); ramp('cell_wcomm', b - 1, b + 1, 1, 0);
  // disease module: breast cancer genes glow, their interactions light up
  a = C.disease.a; b = C.disease.b;
  ramp('cell_focus', a + 1.5, a + 3.5, 0, 1); ramp('cell_focus', b - 2, b, 1, 0);
  ramp('cell_route_a', a + 1, a + 3, 0.45, 0.15); ramp('cell_route_a', b - 2, b, 0.15, 0.45);
  ramp('cell_anc', a + 4, a + 8, 0, 1); ramp('cell_anc_a', b - 2, b, 1, 0);
  ['BRCA1', 'TP53', 'ESR1', 'ERBB2', 'PTEN'].forEach((c, k) => label(A(c), `<b>${c}</b>breast cancer`, 0, a + 3 + 0.6 * k, b - 1, 'mag'));
  // drug targets: PARP1 next to the module, then the path from BACE1
  a = C.paths.a; b = C.paths.b;
  ramp('cell_focus', a + 1, a + 3, 0, 1); ramp('cell_focus', b - 2, b, 1, 0); ramp('cell_path_a', b - 2, b, 1, 0);
  ramp('cell_route_a', a + 1, a + 3, 0.45, 0.12); ramp('cell_route_a', b - 2, b, 0.12, 0.6);
  ramp('cell_ex2', a + 4.5, a + 6.5, 0, 1); ramp('cell_ex2_a', a + 8, a + 9.5, 1, 0);
  label(parp1, '<b>PARP1</b>target of olaparib', 0, a + 4, a + 9, 'grn');
  ['ESR1', 'ERBB2'].forEach((c, k) => label(A(c), `<b>${c}</b>${c === 'ESR1' ? 'target of tamoxifen' : 'target of trastuzumab'}`, 0, a + 4.6 + 0.6 * k, a + 9, 'grn'));
  if (path) {
    const dur = 8.4 / L, pause = 0.25;
    let t = a + 10;
    key('cell_path', t, 0);
    label(path[0], `<b>${code[path[0]]}</b>${esc(city[path[0]])}`, 0, a + 9.6, b - 1.2, 'mag');
    for (let k = 0; k < L; k++) {
      key('cell_path', t + dur - pause, k + 1);
      ST.hopEnds.push(t + dur - pause);
      label(path[k + 1], `<b>${code[path[k + 1]]}</b>${esc(city[path[k + 1]])}`, 0, t + dur - pause - 0.2, b - 1.2, 'mag');
      t += dur;
    }
  }
  a = C.robustness.a;
  ramp('cell_route_a', a + 1, a + 3, 0.6, 0.8);
  ramp('cell_rnd', a + 7.2, a + 10, 0, 1); ramp('cell_rnd', a + 14.8, a + 16.8, 1, 0);
  for (let k = 0; k < 4; k++) ramp('cell_tgt', a + 18.8 + 2 * k, a + 20.4 + 2 * k, k, k + 1);
  ST.robSteps = [[a + 3.2, base, 'cyan'], [a + 10, rnd, rnd > 0.7 ? 'green' : 'amber'], [a + 16.8, base, 'cyan'],
    [a + 20.4, tg[0], 'amber'], [a + 22.4, tg[1], 'amber'], [a + 24.4, tg[2], 'red'], [a + 26.4, tg[3], 'red']];
  a = C.outro.a;
  ramp('cell_tgt', a + 0.8, a + 4.4, 4, 0);
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);

  // ------------------------------------------------------------ sound effects
  // (sfxCue: story time, a sound, where it comes from: a protein by index or gene symbol, none the cell; its options)
  sfxCue(C.title.a + 0.2, 'rise', null, null, { dur: 2.5, gain: 0.5 });                       // the network appears
  sfxCue(C.nodes.a + 1.8, 'grow', null, null, { dur: 8, gain: 0.45 });                         // every protein lights up
  sfxCue(C.edges.a + 3, 'whoosh', null, tp53, { dur: 3, pitch: 1.2 });                         // p53 to MDM2 draws
  sfxCue(C.edges.a + 6, 'link', null, mdm2);                                                   // and lands
  sfxCue(C.edges.a + 8, 'grow', null, null, { dur: 11, pitch: 0.8, gain: 0.35 });              // all the interactions weave in
  sfxCue(C.degree.a + 2, 'grow', null, tp53, { dur: 4, pitch: 1.3, gain: 0.4 });               // p53's partners fan out
  sfxCue(C.degree.a + 6, 'rise', null, null, { dur: 5, pitch: 1.2 });                          // spikes grow by partners
  sfxCue(C.essential.a + 4.5, 'pulse', null, 'POLR2A');                                        // the essential proteins glow
  sfxCue(C.communities.a + 2, 'grow', null, null, { dur: 3, pitch: 0.7 });                     // the modules wash into colour
  sfxCue(C.disease.a + 1.5, 'pulse', null, 'BRCA1', { pitch: 0.8 });                          // the breast cancer genes glow
  sfxCue(C.disease.a + 4, 'grow', null, 'BRCA1', { dur: 4, pitch: 1.2, gain: 0.4 });           // their links light: one module
  sfxCue(C.paths.a + 4.5, 'link', null, parp1, { pitch: 1.2 });                                // olaparib's target, next to it
  if (path) {
    sfxCue(C.paths.a + 9.6, 'pick', null, path[0]);                                            // the path's first protein
    ST.hopEnds.forEach((t, k) => sfxCue(t, 'step', null, path[k + 1], { pitch: Math.pow(2, 2 * k / 12), gain: 0.5, seq: true }));   // each step, a tone higher
  }
  sfxCue(C.robustness.a + 7.2, 'patter', null, null, { dur: 2.8, gain: 0.35 });                // 20 random proteins knocked out
  [1, 0.94, 0.89, 0.84].forEach((p, k) => sfxCue(C.robustness.a + 18.8 + 2 * k, 'knock', null, null, { pitch: p }));   // the most central, 5 at a time
  sfxCue(C.outro.a + 0.8, 'rise', null, null, { dur: 3.6, gain: 0.5 });                       // every protein back again

  // which proteins glow when the story focuses on a set
  ST.focusSets = { essential: essL, disease: breast, paths: path };

  // ------------------------------------------------------------ highlights
  setHighlight('ex', [[tp53, mdm2]], [0.85, 0.95, 1.0], { radius: 0.006 });
  setHighlight('ams', NET.adj.slice(NET.adjS[tp53], NET.adjS[tp53 + 1]).reduce((o, j) => (o.push([tp53, j]), o), []),
    [1.0, 0.72, 0.22], { radius: 0.003, spread: 0.5, seed: 5 });
  const bp = [];
  for (let e = 0; e < E; e++) if (inB.has(NET.eu[e]) && inB.has(NET.ev[e])) bp.push([NET.eu[e], NET.ev[e]]);
  setHighlight('anc', bp, [1.0, 0.45, 0.86], { radius: 0.004, spread: 0.6, seed: 6 });
  if (parpLink !== undefined) setHighlight('ex2', [[parp1, parpLink]], [0.30, 1.0, 0.58], { radius: 0.006 });
  if (path) setHighlight('path', path.slice(0, -1).map((p, k) => [p, path[k + 1]]), [1.0, 0.35, 0.86],
    { radius: 0.006, hops: path.slice(0, -1).map((_, k) => k + 1) });

  // ------------------------------------------------------------ camera: orbit the cell, lean in on the action
  const ll = v => [Math.asin(clamp(v[1], -1, 1)) / D2R, Math.atan2(-v[2], v[0]) / D2R];
  const pv = i => [NET.P[3 * i], NET.P[3 * i + 1], NET.P[3 * i + 2]];
  const dirOf = list => { const c = [0, 0, 0]; list.forEach(i => pv(i).forEach((x, k) => { c[k] += x; })); const n = Math.hypot(...c) || 1; return ll(c.map(x => x / n)); };
  const at = (t, list, d, tilt) => { const [la, lo] = dirOf(list); return [t, clamp(la, -60, 60), lo, d, tilt || 0, 0]; };
  // slow turn past a focus: shift the longitude, keep 'east' unwrapping so the sweep goes the short way
  const spinAround = (w, dLon, ease) => [w[0], w[1], w[2] + dLon, w[3], w[4], w[5], ease && 'east', ease];
  const wp = [[0, 18, 20, 3.4, 0, 0], [C.nodes.a, 14, 60, 3.0, 0, 0], [C.nodes.b - 2, 10, 140, 3.0, 0, 0],
    at(C.edges.a + 3, [tp53, mdm2], 2.1), at(C.edges.a + 15, [tp53, mdm2], 2.2), [C.edges.b, 20, 200, 3.0, 0, 0],
    at(C.degree.a + 3, [tp53], 2.4, 25), at(C.degree.b - 4, [tp53], 2.6, 25),
    [C.essential.a + 3, 10, 260, 3.0, 0, 0], [C.essential.b, 5, 330, 3.0, 0, 0],
    [C.communities.a + 2, 20, 330, 3.2, 0, 0], [C.communities.b, 15, 490, 3.2, 0, 0, 'east', 'spin'],
    spinAround(at(C.disease.a + 3, breast, 2.5), -30), spinAround(at(C.disease.b - 1, breast, 2.6), 30, 'spin'),
    at(C.paths.a + 3, [parp1, ...breast], 2.6)];
  if (path) wp.push(at(C.paths.a + 12, path, 2.6), at(C.paths.b - 2, path, 2.8));
  wp.push([C.robustness.a + 5, 25, 40, 3.1, 0, 0], [C.robustness.b, 20, 120, 3.1, 0, 0], [C.outro.b, 18, 200, 3.4, 0, 0]);
  wp.sort((x, y) => x[0] - y[0]);
  let prev = null;
  ST.wp = wp.map(w => {
    let lon = w[2];
    if (prev !== null) lon = w[6] === 'east' ? prev + (((w[2] - prev) % 360) + 360) % 360 : w[2] + 360 * Math.round((prev - w[2]) / 360);
    prev = lon;
    return [w[0], w[1], lon, w[3], w[4], w[5], w[7]];
  });
}
//#use smoothSeg spinEase
// the waypoints' camera at time t, [lat, lon, dist above the surface, tilt, heading], into o where given (storyCam's, kept:
// no new array a frame) or a new array
function camAt(t, o) {
  const wp = ST.wp;
  o = o || [0, 0, 0, 0, 0];
  if (t <= wp[0][0]) return camPut(o, wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const a = wp[i - 1], b = wp[i], x = (b[6] === 'spin' ? spinEase : smoothSeg)(t - a[0], b[0] - a[0]);
      o[0] = a[1] + (b[1] - a[1]) * x; o[1] = a[2] + (b[2] - a[2]) * x; o[2] = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * x);
      o[3] = a[4] + (b[4] - a[4]) * x; o[4] = a[5] + (b[5] - a[5]) * x;
      return o;
    }
  }
  return camPut(o, wp[wp.length - 1]);
}
function camPut(o, w) { for (let k = 0; k < 5; k++) o[k] = w[k + 1]; return o; }

// the hand-written story's camera, [lat, lon, dist above the surface, tilt, heading]: it looked at the point of the cell's
// surface at [lat, lon] from dist above it, tipped by tilt towards the south (heading turns that way round), up the north.
// As the engine's view [az, el, dist, tx, ty, tz] (toView) it looks along the same line at the point one unit beyond the
// surface point, from dist + 1 away: the same picture (and the same framing, as GL.fit stretches the engine's dist; the
// hand-written story stretched dist + 1 the same way). With no tilt that point is the cell's middle.
// (into o where given, storyCam's kept array; no arrays made on the way)
function toView(c, o) {
  const la = c[0] * D2R, lo = c[1] * D2R, ti = (c[3] || 0) * D2R, he = (c[4] || 0) * D2R;
  const cl = Math.cos(la), sl = Math.sin(la), co = Math.cos(lo), so = Math.sin(lo), ct = Math.cos(ti), st = Math.sin(ti), ch = Math.cos(he), sh = Math.sin(he);
  const U0 = cl * co, U1 = sl, U2 = -cl * so;   // the surface point's direction; north (N) and east (E) there
  const d0 = U0 * ct - (-sl * co * ch + -so * sh) * st, d1 = U1 * ct - (cl * ch + 0 * sh) * st, d2 = U2 * ct - (sl * so * ch + -co * sh) * st;
  o = o || new Array(6);
  o[0] = Math.atan2(d0, d2) / D2R; o[1] = Math.asin(clamp(d1, -1, 1)) / D2R; o[2] = c[2] + 1; o[3] = U0 - d0; o[4] = U1 - d1; o[5] = U2 - d2;
  return o;
}
// and back (the shared view keeps the hand-written story's shape): a view about the cell's middle has no tilt; one about
// another point is read as above, its heading 0
function fromView(v) {
  const d = viewDir(v, new THREE.Vector3()), t = [v[3], v[4], v[5]];
  if (Math.hypot(...t) < 1e-6) return [v[1], v[0] - 90, v[2] - 1, 0, 0];
  const u = [t[0] + d.x, t[1] + d.y, t[2] + d.z], n = Math.hypot(...u) || 1, U = u.map(x => x / n);
  const la = Math.asin(clamp(U[1], -1, 1)), lo = Math.atan2(-U[2], U[0]);
  const Nn = [-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)];
  const ti = Math.atan2(-(d.x * Nn[0] + d.y * Nn[1] + d.z * Nn[2]), d.x * U[0] + d.y * U[1] + d.z * U[2]);
  return [la / D2R, lo / D2R, v[2] - 1, ti / D2R, 0];
}
// the story's view at time t (frame, enterExplore, the headset's xrPlace), then the narrow factor (1) and FIT's shift (none)
// (one kept array, written every frame: its users read it at once or copy it)
const _camC = [0, 0, 0, 0, 0], _camV = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
function storyCam(t) { return toView(camAt(t, _camC), _camV); }
// the cell never turns to meet the camera (it is the only set)
const setYaw = () => 0;

//#use LBL labelEl sfxSpan buildSetLabels
// a story label on protein i, on top of its pillar when h says so ('deg'), shown from tIn to tOut (the hand-written
// story's: the set says where, labelAt)
function label(i, html, h, tIn, tOut, cls) {
  const p = [0, 0, 0];   // (its place, kept)
  ST.labels.push({ kind: 'story', el: labelEl(html, cls), set: 'cell', at: () => GL.sets.cell.labelAt(i, h, p), tIn, tOut, o: -1 });
}
//#use setLabelAlpha~2 _v labelPos _placed placeLabels

// ------------------------------------------------------------ panel update --
let curCh = null;
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    const fs = ST.focusSets && ST.focusSets[c.key];
    if (c.key === 'paths' || !fs) setPathAttribute(fs || null);
    else setFocusSet(fs);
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
    $('#flightsWord').textContent = n === 1 ? 'step' : 'steps';
  }
  if (c.key === 'robustness') {
    let s = ST.robSteps[0];
    for (const x of ST.robSteps) if (t >= x[0]) s = x;
    const el = $('#robPct'), txt = Math.round(s[1] * 100) + '%';
    if (el.textContent !== txt) { el.textContent = txt; el.className = 'big ' + s[2]; }
  }
}
//#use trackHTML buildTimeline ICON_PLAY ICON_PAUSE lastTick updateTimeline
