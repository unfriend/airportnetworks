// The room test's stories (tools/collab/README.md): STORIES, the per-story part's table, and the stories a pretend headset
// walks between. applyKeys(OPT) keeps the stories --quick and --keys ask for (the runner calls it once every round file has
// loaded, so a round that takes its story at load keeps it).
// Adding a story: give it its hooks (the plan's section 7, as the flock has them), then an entry in STORIES:
//   change / back: code (run with HOST.cur.peek) that changes the story's shared explore state, and changes it
//                  again differently (both must change what collab.state() returns); or each a function of the page,
//                  async p => ..., which does it itself (p.evaluate) and may answer an object the main run reads: from
//                  change { s0 (the state before), what (what it set) } or { none (why the story has no shared state) }
//                  or { why (why it found nothing to set): a failure }; from back { why (it could not) }. autoEntry's are
//                  such functions, and an entry with auto: true is held to its state coming back exactly (s0)
//   effect (optional): quiet stops the story's own effects, idle is true when none is playing, send causes one
//                  (calling HOST.collab.effect), seen is true on the other page once it plays there
//   more (optional): async (A, B, C) => more checks of its own, after the effect (A changed things, B and C follow)
//   sound (optional): the sound effects the effect plays on the others (their SFXQ.log), e.g. the flock's falcon
// The first entry starts on every page's Stories screen with its story already loaded (Follow must close it);
// the last is the station page A follows last, so it is the pretend headset's (HEADSET_STORY).
// A story on a set of cards with no entry here gets one made from its shared state (autoEntry, below: the second
// modularity review, row 5), so a new story has a round from its first day; write it one here where it says more.
import fs from 'fs';
import path from 'path';
import { stories as storiesOf } from '../stories.mjs';
import { check, peek, root, sleep, until } from './head.mjs';

const STORIES = {
  airports: {
    // (on the template: one setter a field, the state the shared XDEF form)
    change: "(showTab('closures'), setNum('closeK', 20), setView('color', 'btw'))",
    back: "(setClosed([A('LHR')]), showTab('communities'), X.iso = 3, X.hubsBy = 'btw', setRoutes(1.1), renderAll())",
  },
  proteins: {
    change: "(selectAirport(A('TP53')), showTab('communities'), X.iso = 3, renderCommunities(), xrSetK(20), setView('pillars', 'btw'))",
    back: "(X.manual.add(A('EGFR')), updateClosures(), xrPathPreset(A('BACE1'), A('BRCA1')), showTab('path'), X.hubsBy = 'btw', renderHubs(), setView('color', 'deg'), X.routes = 1.1)",
  },
  spatial: {
    change: "setView('color', 'deg'); setMove(MV.nfkb, true); runPath(A('EGF'), A('SRF'))",
    back: "showTab('prox'); setBait(CP('NUP153')); X.proxR = 0.12; selectProtein(A('RELA'), false)",
  },
  lbi: {
    change: "openScene('atp'); setCtl('atp', 'view', 'network')",
    back: "showTab('protein'); selectProtein(findProtein('TP53')); xrPathPreset(findProtein('TP53'), findProtein('BRCA1'))",
  },
  nmd: {
    change: "selectGroup(5); togglePick(5, 13); runWalk(5); setCtl('tower', 'show', 'walk')",
    back: "addMine(findGene('TTN')); addMine(findGene('DES')); runWalk('mine'); knockRandom(10); showTab('layers')",
  },
  endo: {
    change: "selectEndo(2); showTab('method'); showStep(0); setK(8)",
    back: "showTab('genes'); selectGene(GL.sets.net.api().geneIndex('SNAP25')); setCtl('net', 'walkers', 'on'); setK(3)",
  },
  pet: {
    change: "showNet('A_high'); selectOrgan('liver'); setCtl('scan', 'view', 'inside')",
    back: "showNet('C_high'); selectOrgan('muscle'); setCtl('scan', 'view', 'ring')",
  },
  micro: {
    change: "selectOrgan('Ovary'); setAge(70); setStep(3)",
    back: "selectDomain('submucosa'); showTab('domains'); setCtl('hier', 'view', 'contacts')",
  },
  qubits: {
    change: "sceneCtl('cube', 'net', '2'); selectBrick('X2X1'); setCtl('cube', 'bits', '2')",
    back: "setSum(6); setCtl('cube', 'alg', '0'); showTab('depth'); sceneCtl('chart', 'view', 'circuit')",
  },
  pass: {
    // (and the school's place at the station, sea: moved with the grip there, the same for everyone)
    change: "pickTab('outbreak'); setStart('LHR'); setOut('inc', 3); setOut('cut', 50); selectCity('SYD'); XR.lifeSt.set(0.4, -0.3, 1.25)",
    back: "selectProtein('RELA'); setMove('nfkb'); setFishK(3); setFishN(450); pickTab('fish'); XR.lifeSt.set(-1.5, 0.2, 0)",
    effect: { quiet: "setCtl('fish', 'shark', 'off')", idle: '!GL.sets.fish.sharkOn()', send: 'sendShark(null)', seen: 'GL.sets.fish.sharkOn()' },
    // up to four sharks (the owner, 1 November 2026): A and B being the shark, both their sharks swim on C, each in its
    // owner's colour; and the school is shared fish by fish: every page records its fish as drawn in each frame (the
    // frame's relay time, FSY.at), and each frame of a follower is compared with the leader's two round it
    async more(A, B, C) {
      const ids = await Promise.all([A, B].map(p => p.evaluate(() => HOST.collab.id)));
      for (const [k, p] of [A, B].entries()) {
        await peek(p, 'setShark(true)');
        await p.evaluate(k => { window.__steer = setInterval(() => { const f = HOST.cur.peek('GL.sets.fish'), c = f.state().centre, t = performance.now() / 1000; f.steer([c[0] + 2.5 * Math.cos(t * 0.8 + k * 3), c[1] + 0.3 * k, c[2] + 2.5 * Math.sin(t * 0.8 + k * 3)]); }, 50); }, k);
      }
      const farOn = 'GL.sets.fish.state().sharks.filter(H => H.on && H.kind === "far")';
      const two = await until(C, ([ids, q]) => HOST.cur.peek(q).map(H => H.who + (/^#/.test(H.col) ? '' : '?')).sort().join() === ids.slice().sort().join(), [ids, farOn], 8000);
      check('pass: two people being the shark: both their sharks swim on a third page, each in its owner\'s colour', two, JSON.stringify(await peek(C, `${farOn}.map(H => [H.who, H.col])`)));
      const meds = [];
      // (smaller pages while it records: three drawing the sea in software here can fall to a frame a second, too few to keep a leader)
      const size = A.viewportSize();
      for (const p of [A, B, C]) await p.setViewportSize({ width: 320, height: 200 });
      await sleep(2000);
      await Promise.all([A, B, C].map(p => p.evaluate(() => { const R = window.__rec = { f: [], id: HOST.collab.id }; const tick = () => { if (window.__rec !== R) return; const at = HOST.cur.peek('FSY.at'), s = HOST.cur.peek('GL.sets.fish');
        if (at && (!R.f.length || R.f[R.f.length - 1].at !== at)) { const z = s.state(), l = z.lag || 0; R.f.push({ at, lead: HOST.cur.peek('FSY.lead'), P: Array.from(z.P.subarray(0, z.N * 3), (x, i) => x + z.V[i] * l) }); }
        requestAnimationFrame(tick); }; requestAnimationFrame(tick); })));
      await sleep(10000);
      const recs = await Promise.all([A, B, C].map(p => p.evaluate(() => { const R = window.__rec; window.__rec = null; return R; })));
      for (const p of [A, B, C]) await p.setViewportSize(size);
      // (the leader: the page the others follow in most of their frames; only its frames while it leads and theirs while
      // they follow it count, as pages drawing a frame every few seconds here can lose the lead for a moment)
      const votes = {}; for (const r of recs) for (const x of r.f) if (x.lead) votes[x.lead] = (votes[x.lead] || 0) + 1;
      const lid = Object.keys(votes).sort((x, y) => votes[y] - votes[x])[0];
      const L = recs.find(r => r.id === lid), Lf = L ? L.f.filter(x => !x.lead) : [];
      // (and a follower's frames only once it has followed it for 3 s on end: after losing it, it glides back at 4 m/s)
      const steady = F => { let t0 = null; return F.f.filter(x => { if (x.lead !== lid) { t0 = null; return false; } if (t0 === null) t0 = x.at; return x.at - t0 >= 3000; }); };
      if (L) for (const F of recs.filter(r => r !== L)) for (const f of steady(F)) {
        const k = Lf.findIndex((a, j) => j + 1 < Lf.length && a.at <= f.at && Lf[j + 1].at >= f.at), a = Lf[k], b = Lf[k + 1];
        if (k < 0 || a.P.length !== f.P.length || b.at - a.at > 1500) continue;
        const u = b.at > a.at ? (f.at - a.at) / (b.at - a.at) : 0, d = [];
        for (let i = 0; i < f.P.length / 3; i++) d.push(Math.hypot(...[0, 1, 2].map(c => f.P[i * 3 + c] - (a.P[i * 3 + c] + (b.P[i * 3 + c] - a.P[i * 3 + c]) * u))));
        meds.push(d.sort((x, y) => x - y)[d.length >> 1]);
      }
      const ms = meds.sort((x, y) => x - y), mm = ms[ms.length >> 1];
      // (pages too slow to keep a leader here, a frame every few seconds, are said so and not judged)
      // (but followers that drew frames enough, three a second, and still seldom held one leader for 3 s on end are
      // judged: a leader that keeps changing is a failure, not a slow machine; below about 1.5 a second it changes here)
      const plenty = !!L && recs.filter(r => r !== L).every(r => r.f.length >= 30);
      if (ms.length < 4) console.log(`     (pass: ${plenty ? 'frames enough but' : 'too few frames:'} ${ms.length} steady follower frames in 10 s (frames per page ${recs.map(r => r.f.length).join(', ')})${plenty ? '' : ', not judged'})`);
      check('pass: the school is shared fish by fish (with two sharks in it): a follower\'s fish within 0.5 m of the leader\'s (median)', !!L && (ms.length < 4 ? !plenty : mm < 0.5),
        `median over ${ms.length} follower frames ${mm === undefined ? '-' : mm.toFixed(3)} m, 90th percentile ${ms.length ? ms[Math.floor(ms.length * 0.9)].toFixed(3) : '-'} m`);
      for (const p of [A, B]) await p.evaluate(() => { clearInterval(window.__steer); HOST.cur.peek('setShark(false)'); });
      check('pass: let go, their sharks swim off on the third page', await until(C, q => !HOST.cur.peek(q).length, farOn, 6000));
    },
  },
  ovary: {
    change: "selectKind('follicle'); setAge(60); setMethod('seg')",
    back: "showTab('scenes'); openScene('section'); setCtl('section', 'view', 'kinds'); selectKind('vessel')",
  },
  mutation: {
    change: "pickTab('rule'); sceneCtl('rule', 'model', 'even'); sceneCtl('rule', 'start', 'C'); setTime(0.8)",
    // (the pair favour picked by hand turns the stem's numbers to this example, computed live)
    back: "pickTab('tree'); sceneCtl('tree', 'seed', '3'); selectBranch(4); setW(20)",
  },
  topo: {
    change: "pickTab('cohort'); sceneCtl('cohort', 'dim', '0'); showView('cohort', 'space'); selectSlide(16); setR(30, false)",
    back: "pickTab('cells'); sceneCtl('map', 'delta', '100'); selectCell(1233); setMR(4.8); setFrom(10); setTo(20)",
  },
  soil: {
    // (the network: a module, a threshold, split by wheat line; then the field: a date, its nitrate, a group of plots)
    change: "pickTab('network'); selectModule(2); setRho(0.72); setSplit('line')",
    back: "pickTab('field'); sceneCtl('field', 'date', '2'); pickShow('no3'); selectPlot(4)",
  },
  cdk5: {
    // (the NTRK2 scene with a protein and the pathway lit; then the landscape with a disease term)
    change: "openScene('ntrk2'); selectProt(CDATA.find('NTRK2')); setPath(0)",
    back: "pickTab('diseases'); openScene('disease'); selectProt(-1); setPath(-1); selectTerm(0)",
  },
  exposome: {
    // (a substance and a group's tab; then a country on the globe, with no substance)
    change: "pickTab('substances'); selectSub(XDATA.label.indexOf('Cadmium'), false); setCtl('cloud', 'col', '0')",
    back: "pickTab('countries'); selectSub(-1, false); openScene('globe'); selectCountry(XDATA.countries.findIndex(c => c.name === 'Italy'), false)",
  },
  robots: {
    change: "setCtl('robots', 'rule', 'chain'); setCtl('robots', 'robots', '12')", back: "setCtl('robots', 'trails', 'on'); setCtl('robots', 'links', 'on')",
    effect: { quiet: '0', idle: "(window.__c0 = GL.sets.robots.anchors.crumbs().join(), true)", send: 'spillCrumbs()', seen: "GL.sets.robots.anchors.crumbs().join() !== window.__c0" },
    sound: ['patter'],   // (sound effects: crumbs spilled on one page patter on the others)
    // the pile lands at the same spot everywhere, and a dusty floor again (a counter, not state) dusts the others' too
    async more(A, B) {
      const pile = p => peek(p, 'GL.sets.robots.anchors.crumbs().join()');
      const [a, b] = [await pile(A), await pile(B)];
      check('robots: the crumbs land at the same spot on the others', a === b, `A ${a}, B ${b}`);
      const d0 = await peek(A, 'Math.floor(XS.robots_dust || 0)');
      await peek(B, 'dustAgain()');
      check('robots: a dusty floor again on one page dusts the others', await until(A, d => HOST.cur.peek('Math.floor(XS.robots_dust || 0)') === d + 1, d0, 5000),
        `A from ${d0} to ${await peek(A, 'XS.robots_dust')}`);
    },
  },
  // the tutorial (v173): practice's network as the room's state; a signal is an effect (pulse on every page)
  tutorial: {
    change: "setCtl('guide', 'net', 'badge')", back: "setCtl('guide', 'net', 'grown')",
    effect: { quiet: '0', idle: '!GL.sets.guide.signalOn()', send: 'sendSignal(0)', seen: 'GL.sets.guide.signalOn()' },
    sound: ['pulse'],
  },
  flock: {
    change: "setCtl('flock', 'birds', '400')", back: "setCtl('flock', 'birds', '100')",
    effect: { quiet: "setCtl('flock', 'falcon', 'off')", idle: '!GL.sets.flock.falconOn()', send: 'sendFalcon(null)', seen: 'GL.sets.flock.falconOn()' },
    sound: ['whoosh', 'flutter'],   // (sound effects: each falcon's dive and the flock bursting away, on every page)
    // the flock belongs to the station: the same falcon everywhere; one page leads, the others take its flight time
    // and fly with its flock (positions in the set's frame, the same on every page)
    async more(A, B, C) {
      const fal = p => peek(p, 'GL.sets.flock.falconOn() ? GL.sets.flock.state().falcon.p.slice() : null');
      const [fa, fb] = await Promise.all([fal(A), fal(B)]);
      check('flock: the falcon flies the same way on the others', !!fa && !!fb && Math.hypot(fa[0] - fb[0], fa[1] - fb[1], fa[2] - fb[2]) < 10, `A ${fa}, B ${fb}`);
      await sleep(3000);
      for (const p of [A, B, C]) await until(p, () => !HOST.cur.peek('GL.sets.flock.falconOn()'), null, 15000);   // scattered birds gather again
      await sleep(3000);
      const fl = p => peek(p, '(() => { const s = GL.sets.flock, f = s.flight(); return { lead: !s.following(), t: f.t, m: f.m }; })()');
      const f = await Promise.all([A, B, C].map(fl)), d = (a, b) => Math.hypot(a.m[0] - b.m[0], a.m[1] - b.m[1], a.m[2] - b.m[2]);
      const show = JSON.stringify(f.map(x => ({ lead: x.lead, t: +x.t.toFixed(2), m: x.m.map(v => +v.toFixed(1)) })));
      check('flock: one page at the station leads, the others follow it', f.filter(x => x.lead).length === 1, show);
      check('flock: every page flies on the leader\'s flight time', Math.max(...f.map(x => x.t)) - Math.min(...f.map(x => x.t)) < 0.6, show);
      check('flock: the flocks fly together (their middles within 5 m)', d(f[0], f[1]) < 5 && d(f[0], f[2]) < 5, show);
      // up to four falcons (the owner, 1 November 2026): two sent at once from two pages fly on the third; and the birds
      // are shared bird by bird: every page records its birds as drawn in each frame (the frame's relay time, FSY.at),
      // and each frame of a follower is compared with the leader's two round it
      await peek(A, 'sendFalcon(null)'); await peek(B, 'sendFalcon([0, 0.4, -1])');
      check('flock: two falcons at once, sent from two pages, fly on the third', await until(C, () => HOST.cur.peek('GL.sets.flock.falcons()') === 2, null, 5000), String(await peek(C, 'GL.sets.flock.falcons()')));
      const meds = [];
      // (smaller pages while it records: three drawing the sky in software here can fall to a frame a second, too few to keep a leader)
      const size = A.viewportSize();
      for (const p of [A, B, C]) await p.setViewportSize({ width: 320, height: 200 });
      await sleep(2000);
      await Promise.all([A, B, C].map(p => p.evaluate(() => { const R = window.__rec = { f: [], id: HOST.collab.id }; const tick = () => { if (window.__rec !== R) return; const at = HOST.cur.peek('FSY.at'), s = HOST.cur.peek('GL.sets.flock');
        if (at && (!R.f.length || R.f[R.f.length - 1].at !== at)) { const z = s.state(), l = z.lag || 0; R.f.push({ at, lead: HOST.cur.peek('FSY.lead'), P: Array.from(z.P.subarray(0, z.N * 3), (x, i) => x + z.V[i] * l) }); }
        requestAnimationFrame(tick); }; requestAnimationFrame(tick); })));
      await sleep(10000);
      const recs = await Promise.all([A, B, C].map(p => p.evaluate(() => { const R = window.__rec; window.__rec = null; return R; })));
      for (const p of [A, B, C]) await p.setViewportSize(size);
      // (the leader: the page the others follow in most of their frames; only its frames while it leads and theirs while
      // they follow it count, as pages drawing a frame every few seconds here can lose the lead for a moment)
      const votes = {}; for (const r of recs) for (const x of r.f) if (x.lead) votes[x.lead] = (votes[x.lead] || 0) + 1;
      const lid = Object.keys(votes).sort((x, y) => votes[y] - votes[x])[0];
      const L = recs.find(r => r.id === lid), Lf = L ? L.f.filter(x => !x.lead) : [];
      // (and a follower's frames only once it has followed it for 3 s on end: after losing it, it glides back at 4 m/s)
      const steady = F => { let t0 = null; return F.f.filter(x => { if (x.lead !== lid) { t0 = null; return false; } if (t0 === null) t0 = x.at; return x.at - t0 >= 3000; }); };
      if (L) for (const F of recs.filter(r => r !== L)) for (const fr of steady(F)) {
        const k = Lf.findIndex((a, j) => j + 1 < Lf.length && a.at <= fr.at && Lf[j + 1].at >= fr.at), a = Lf[k], b = Lf[k + 1];
        if (k < 0 || a.P.length !== fr.P.length || b.at - a.at > 1500) continue;
        const u = b.at > a.at ? (fr.at - a.at) / (b.at - a.at) : 0, dd = [];
        for (let i = 0; i < fr.P.length / 3; i++) dd.push(Math.hypot(...[0, 1, 2].map(c => fr.P[i * 3 + c] - (a.P[i * 3 + c] + (b.P[i * 3 + c] - a.P[i * 3 + c]) * u))));
        meds.push(dd.sort((x, y) => x - y)[dd.length >> 1]);
      }
      const ms = meds.sort((x, y) => x - y), mm = ms[ms.length >> 1];
      // (pages too slow to keep a leader here, a frame every few seconds, are said so and not judged)
      // (but followers that drew frames enough, three a second, and still seldom held one leader for 3 s on end are
      // judged: a leader that keeps changing is a failure, not a slow machine; below about 1.5 a second it changes here)
      const plenty = !!L && recs.filter(r => r !== L).every(r => r.f.length >= 30);
      if (ms.length < 4) console.log(`     (flock: ${plenty ? 'frames enough but' : 'too few frames:'} ${ms.length} steady follower frames in 10 s (frames per page ${recs.map(r => r.f.length).join(', ')})${plenty ? '' : ', not judged'})`);
      check('flock: the birds are shared bird by bird (two falcons passing): a follower\'s birds within 0.5 m of the leader\'s (median)', !!L && (ms.length < 4 ? !plenty : mm < 0.5),
        `median over ${ms.length} follower frames ${mm === undefined ? '-' : mm.toFixed(3)} m, 90th percentile ${ms.length ? ms[Math.floor(ms.length * 0.9)].toFixed(3) : '-'} m`);
    },
  },
};
// the stories a pretend headset walks between: its own (the last in STORIES, whose station has an explore clock and
// stored state; the flock's sky catches every ray, so its rays have a length), another, one whose card it points at
// (the trigger there runs nothing: stations are walk-in only) and one it moves by its card
// a story's entry made from its shared state (the second modularity review, row 5), for a story on a set of cards with
// none above: change applies on page A a copy of collab.state() with one field set to another value the story's own
// checks take (from the last of the open scene's controls to the first, its other option, then each field of the state:
// a flag turned over, a number moved, another of the values XDEF allows; then another tab, another scene), the first
// that changes what state() returns; back applies the state from before on page B (set a field, see it on the others,
// apply it back: the state from before must come back exactly, AGENTS.md's apply(state()) gives the same state()). A
// control with no options (a number or a flag in a story's own ctl) is tried too: apply takes it or the state stays (the
// engine's collabApply takes only a control's options). Each is applied straight on page A with collab.apply, not by the
// story's own controls (the shell publishes what state() then gives, its poll). The kinds come from src/shape.json where
// the build records one (else from the values). A story whose collab.state() gives nothing (undefined or null: the shell
// sends none) has no shared state and says so; one with no collab.state or apply at all (hooks every story keeps), and one
// where no such change is found, fail the round (with each apply's error, where one threw): write it an entry above
const AUTO_CHANGE = kinds => {
  const C = HOST.cur && HOST.cur.collab, J = JSON.stringify;
  const pk = s => { try { return HOST.cur.peek(s); } catch (e) { return undefined; } };
  if (!C || typeof C.state !== 'function' || typeof C.apply !== 'function') return { why: 'it has no collab.state and apply, hooks every story keeps (AGENTS.md)' };
  const s0 = C.state();
  if (s0 === undefined || s0 === null) return { none: `its collab.state() gives ${s0}` };
  if (!s0 || typeof s0 !== 'object') return { why: 'its state is no object: ' + J(s0) };
  const was = J(s0), cands = [], other = (xs, x) => (xs || []).filter(o => o !== x).slice(0, 1);
  const ctl = s0.ctl && typeof s0.ctl === 'object' ? s0.ctl : {};
  for (const sc of Object.keys(ctl).sort((a, b) => (b === s0.scene) - (a === s0.scene))) {
    const opts = pk(`(sc => (typeof ctlsOf === 'function' ? ctlsOf(sc) : typeof GL !== 'undefined' && GL.sets && GL.sets[sc] && GL.sets[sc].controls || []).map(c => [c.key, (c.options || []).map(o => o[0])]))(${J(sc)})`) || [];
    for (const [k, os] of opts.slice().reverse()) if (k in (ctl[sc] || {})) for (const o of other(os, ctl[sc][k])) cands.push([['ctl', sc, k], o]);
    // (a control of the state with no options found: a flag turned over, a number moved, if apply takes it)
    for (const [k, x] of Object.entries(ctl[sc] || {})) if (!opts.some(o => o[0] === k && o[1].length)) for (const v of typeof x === 'boolean' ? [!x] : Number.isFinite(x) ? [x * 0.5, x * 1.5, x + 1, x - 1] : []) if (v !== x) cands.push([['ctl', sc, k], v]);
  }
  for (const k of Object.keys(s0)) {
    if (['v', 'tab', 'scene', 'ctl'].includes(k)) continue;
    const x = s0[k], kd = String(kinds[k] || (typeof x === 'boolean' ? 'bool' : Number.isInteger(x) ? 'int' : typeof x === 'number' ? 'num' : typeof x === 'string' ? 'str' : '')).replace(/\|null$/, '');
    const ins = pk(`typeof XDEF !== 'undefined' && XDEF[${J(k)}] && XDEF[${J(k)}].in || null`);
    const tries = ins ? other(ins, x) : kd === 'bool' && typeof x === 'boolean' ? [!x] : kd === 'int' && Number.isInteger(x) ? [x + 1, x - 1, 0, 1]
      : kd === 'num' && Number.isFinite(x) ? [x * 0.5, x * 1.5, x + 1, x - 1] : x === null && kd === 'int' ? [0, 1] : [];
    for (const v of tries.filter(v => v !== x)) cands.push([[k], v]);
  }
  for (const [f, list] of [['tab', 'TABS'], ['scene', 'SCENES']]) {
    const xs = pk(`typeof ${list} !== 'undefined' && Array.isArray(${list}) ? ${list}.map(t => Array.isArray(t) ? t[0] : t) : null`);
    if (f in s0) for (const v of other(xs, s0[f])) cands.push([[f], v]);
  }
  const threw = [];
  for (const [at, v] of cands) {
    const t = JSON.parse(was);
    at.slice(0, -1).reduce((o, n) => o[n], t)[at[at.length - 1]] = v;
    try { C.apply(t); } catch (e) { threw.push(`${at.join('.')} = ${J(v)}: ${(e && e.message) || e}`); continue; }
    if (J(C.state()) !== was) return { s0, what: at.join('.') + ' = ' + J(v) };
  }
  return { why: `no change of its state found (${cands.length} tried: ${cands.map(c => c[0].join('.')).join(', ') || 'none'}${threw.length ? `; apply threw for ${threw.length}: ${threw.slice(0, 3).join('; ').slice(0, 400)}` : ''})` };
};
const autoEntry = key => {
  let kinds = {};
  try { kinds = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, 'packages', key, 'src', 'shape.json'), 'utf8')).fields || []); } catch (e) { /* no record: the values' own kinds */ }
  const E = {
    auto: true,
    change: async p => { const r = await p.evaluate(AUTO_CHANGE, kinds); E.s0 = r.s0; return r; },
    // (nothing to bring back when change found nothing: its check has failed already; an apply that throws is said, one red
    // check, not the whole run thrown)
    back: async p => (E.s0 === undefined ? { why: 'no change was made' } : p.evaluate(s => { try { HOST.cur.collab.apply(s); return null; } catch (e) { return { why: 'apply threw: ' + ((e && e.message) || e) }; } }, E.s0)),
  };
  return E;
};
// the icon each story's own record names (its story.json, or its stories/list.js entry; a page of STORY_EXTRA too), by key:
// what the icon checks want, whatever the page made of it ('' none: the fallback shape)
const iconsNamed = () => { const S = storiesOf(root); return Object.fromEntries(S.all.concat(S.listed).map(s => [s.key, (s.meta && s.meta.icon) || ''])); };
// the stories that are there (tools/stories.mjs: stories/list.js and the app's own story packages, v171, v185): an entry
// here for a story no longer there is left out; every story on a set of cards (S.listed: an Experiments story or one with
// no order too) without an entry gets one made from its shared state (autoEntry), before the last (the pretend headset's).
// A story moved into a package stays in: the same key, the same hooks
const prune = () => {   // (called by applyKeys, so --list and --help print no note)
  const S = storiesOf(root);
  const there = S.all.map(s => s.key).concat(S.listedKeys);
  for (const k of Object.keys(STORIES)) if (!there.includes(k)) { console.log(`note: ${k} is not one of the app's stories: its round is left out`); delete STORIES[k]; }
  const none = S.listedKeys.filter(k => !STORIES[k]);
  if (!none.length) return;
  const last = Object.keys(STORIES).at(-1), keep = last === undefined ? null : STORIES[last];
  if (keep) delete STORIES[last];
  for (const k of none) STORIES[k] = autoEntry(k);
  if (keep) STORIES[last] = keep;
};
const HEADSET_STORY = 'flock', OTHER_STORY = 'spatial', PICK_STORY = 'proteins', MOVE_STORY = 'nmd';   // (PICK_STORY: its card is pointed at)
// --quick: only the last story of STORIES in the per-story part; --keys <a,b>: only those (and the last, the pretend
// headset's, which the main part's tail walks to). Called by the runner once every round file has loaded
const applyKeys = OPT => {
  prune();
  if (OPT.keys) {
    const want = String(OPT.keys).split(',').map(k => k.trim()).filter(Boolean), all = Object.keys(STORIES), last = all[all.length - 1];
    const none = want.filter(k => !all.includes(k));
    if (none.length) return 'no STORIES entry for ' + none.join(', ') + ' (the keys: ' + all.join(', ') + ')';
    for (const k of all) if (!want.includes(k) && k !== last) delete STORIES[k];
  }
  if (OPT.quick) for (const k of Object.keys(STORIES).slice(0, -1)) delete STORIES[k];
  return '';
};
export { HEADSET_STORY, MOVE_STORY, OTHER_STORY, PICK_STORY, STORIES, applyKeys, iconsNamed };
