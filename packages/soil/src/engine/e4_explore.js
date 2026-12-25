// ================================================================ EXPLORE ==
// Explore mode: the trial's field at any date with its measures (Field), the soil block's sketch with its three switches
// (Nitrogen), the cloud of kinds and the nitrifiers (Microbes), the co-occurrence network, its modules, a threshold, the
// shuffle and the split (Network); or any scene with its own controls (Scenes). Every number shown is looked up in
// SOIL_DATA (through SDATA and the sets' api()) or read off the slides (said so): nothing is computed here.
const SCENES = [
  ['soil', 'Soil', 'The cut-away block of soil with its wheat: fertiliser, the nitrogen\'s flows, a soil pore with the relay\'s microbes, the halo of the BNI wheat\'s roots and the chromosome. A sketch, not data.'],
  ['web', 'Globe', 'From the lab in Vienna to the field trial in Japan (the arc ends at JIRCAS\'s home in Tsukuba: the trial\'s site and year are not given).'],
  ['field', 'Field', `The trial's ${FACTS.plots} plots: two wheats, three regimes, ${FACTS.reps} plots of each, over ${FACTS.dates} dates; the leaves by their measured chlorophyll, nitrate under the plots, the jars' N2O and the ${FACTS.samples} samples. The plots' layout is illustrative.`],
  ['net', 'Microbes', `About ${thousands(FACTS.kinds)} kinds of microbe as a cloud (the ${fmt(FACTS.common)} common ones in its core) and the network of the ${fmt(FACTS.nodes)} that rise and fall together: its modules, a threshold, its halves.`],
];
//#use SCENE_SHORT
// the panes' closing notes, the same on the page and in the headset (a pane's intro may be shorter in the headset)
const NOTE = {
  field: show => (show === 'n2o' ? `Two measurements, an open question: the data's own value is "the potential amount of produced nitrous oxide" (one number per sample, unit not given); the jars' peaks are read off the slides (N2O in ppm over a 20 to 22 day incubation of each date's soil). Over the season in fertilised soil the data gives ${FACTS.n2oMeta[0].toFixed(2)} against ${FACTS.n2oMeta[1].toFixed(2)} (${pTxt(FACTS.n2oMeta[2])}); the slides' model finds the wheat line significant on days ${FACTS.days[0]} to ${FACTS.days[3]}.`
    : show === 'chl' ? `Chlorophyll (SPAD) on days ${FACTS.days[0]} to ${FACTS.days[2]} is the data's; day ${FACTS.days[4]} is read off the slides (the data's last values match them, so their dates are an open question), and the slides show none on day ${FACTS.days[3]}.`
    : `Group means of ${FACTS.reps} plots (one sample is missing); p from the data's test of the two wheats at that date. ${show === 'ph' ? 'pH was not measured on every date.' : 'Ammonium and nitrate in mg N per kg dry soil.'}`),
  nitrogen: 'A sketch, not data: the soil block, its flows and their shares are a drawing. The BNI wheat\'s roots slow the relay\'s first step; the synthetic inhibitor DCD does it everywhere in the soil.',
  microbes: `Kinds are amplicon sequence variants (ASVs) from 16S rRNA gene reads, numbered by abundance among all ${fmt(FACTS.kinds)}; the cloud holds every common kind and a sample of the rest, its places a drawing (abundance inwards, each phylum a sector). Of the ${fmt(FACTS.common)} common kinds only ${word(FACTS.byLine)} differ between the wheats: a ${D.common.lineKinds.map(k => `${k.genus}, more under the ${k.more === 'BNI' ? 'BNI' : 'control'} wheat`).join(', and a ')} (q about ${D.common.lineKinds[0].q.toFixed(2)}).`,
  network: `Built for this story, not the authors' analysis: correlation, not interaction. Links join kinds whose centred log-ratios rise and fall together across the ${FACTS.samples} samples (Spearman's ρ of at least 0.6, false discovery rate under 5 %); modules by the Louvain method (their number depends on the run: about ${word(FACTS.big)} big ones). The links mostly reflect the fertiliser and the plots: with the plots' means taken out, ${fmt(FACTS.residual.plot.links)} are left. No hub is a keystone.`,
};
const TABS = [['field', 'Field'], ['nitrogen', 'Nitrogen'], ['microbes', 'Microbes'], ['network', 'Network'], ['scenes', 'Scenes']];
// the tour's web set: only its globe (with the engine's hop), so its own controls (the internet, the ties) stay out
const HIDE_CTL = { web: ['view', 'ties'] };
const OWN_CTL = {};
const isNum = () => false;
//#use allCtl ctlsOf~2
// a control the panes offer now: a set may say when one applies (when(values)), so none sits there doing nothing; the
// shared state keeps every control (ctlsOf) all the same
const ctlShown = (k, c) => !c.when || c.when(Object.fromEntries(allCtl(k).map(x => [x.key, ctlValue(k, x)])));
// whether a scene's slider applies now (the threshold, in the network)
const numShown = (k, key) => key === 'rho' && k === 'net' && netView() !== 'cloud';
//#use numOf
// the shared state beyond the tab, the scene and the controls, described once (XDEF: each field's first value, its kind and
// check, its setter, called with ui false as a room's state arrives): the module picked (-1 none), the threshold (0.6 to
// 0.8; setRho rounds it as the slider does, so state() reports what was applied), the shuffle (0 or 1), the kind picked
// (-1 none) and the group of plots picked (-1 none; line * 3 + regime)
const XDEF = {
  mod: { first: -1, kind: 'int', ok: m => m >= -1 && m < D.net.mods.length, set: m => selectModule(m, false) },
  rho: { first: 0.6, kind: 'num', ok: r => r >= 0.6 && r <= 0.8, set: r => setRho(r, false) },
  shuf: { first: 0, kind: 'int', in: [0, 1], set: s => setShuffle(s === 1, false) },
  kind: { first: -1, kind: 'int', ok: i => i >= -1 && i < (api('net').n || 1), set: i => selectKind(i, false) },
  plot: { first: -1, kind: 'int', ok: g => g >= -1 && g <= 5, set: g => selectPlot(g, false) },
};
//#use XKEYS xFirst
// (explore opens on the field at day 70, chlorophyll, both wheats; each scene starts on the story's own choices)
const X = { tab: 'field', scene: 'field', t0: 0, turn: 'on',
  ctl: { soil: { view: 'default', fert: 'on', wheat: 'bni', dcd: 'off' }, field: { view: 'default', date: '4', show: 'chl', line: 'both', fert: 'all' },
    net: { view: 'net', colour: 'module', by: 'line' } },
  ...xFirst() };
//#use XS
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['field_jday', 'field_module', 'field_pick', 'field_show', 'field_line', 'field_fert', 'net_focus', 'net_splitBy', 'net_kind', 'soil_pick']);
//#use orbit ctlValue ctlOf
// a view option's camera: the one it stands for, or the cam view of the same name
const CAM_ALIAS = { soil: { pore: 'relay' }, net: {}, field: {} };
//#use camFor
// the control that chooses a scene's camera: its view
const VIEW_KEY = {};
//#use viewKey
const viewCam = k => { const c = ctlOf(k, viewKey(k)); return c ? camFor(k, ctlValue(k, c)) : k === 'web' ? 'globe' : null; };
//#use viewIs~3
// what the sets know (their api()): the field's plots and picking, the cloud's kinds, the network's modules and picking
const API = {};
//#use api NEXT
// what the panes choose, by name
const ctlv = (k, key) => { const c = ctlOf(k, key); return c ? ctlValue(k, c) : ''; };
const netView = () => ctlv('net', 'view');
const fieldDate = () => clamp(parseInt(ctlv('field', 'date'), 10) || 0, 0, 4);
const fieldShow = () => ctlv('field', 'show') || 'chl';
const SHOWS = ['chl', 'nh4', 'no3', 'n2o', 'ph'];
const BIG = D.net.mods.map((m, i) => i).filter(i => D.net.mods[i].n >= 100);
// a kind by its number (its abundance rank among all kinds): its index in the cloud, or -1 if the cloud does not hold it
function kindOfRank(r) {
  const R = SD.cloud.rank;
  let lo = 0, hi = R.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (R[m] < r) lo = m + 1; else hi = m; }
  return R[lo] === r ? lo : -1;
}

// the controls a set's explore() reads: its own, and the time since they changed
function ctlArgs(k, now) {
  const c = { t: (now - X.t0) / 1000 };
  for (const ct of allCtl(k)) c[ct.key] = ctlValue(k, ct);
  return c;
}
// what the chosen scene and its controls ask for: that set fully in, every other set out; then what the panes pick
// (a plot group, a module, a threshold, the shuffle, a kind)
function exploreTargets(now = performance.now()) {
  const k = X.scene, s = GL.sets[k], tg = Object.assign({}, s.params);
  tg[k + '_a'] = 1;
  const c = ctlArgs(k, now);
  if (s.explore) Object.assign(tg, s.explore(c));
  // the globe: only the globe, turning from Vienna to Japan while the hop draws its arc
  if (k === 'web') Object.assign(tg, { web_net: 0, web_globe: K.prog(c.t, 0, 1.2), web_ties: 0, web_spin: SPIN.vienna + (SPIN.japan - SPIN.vienna) * K.prog(c.t, 1, 7),
    hop_a: 1, hop_t: K.prog(c.t, 1.2, 6.5) });
  // the field: a plot group picked by hand
  // (the group picked lit whatever the wheat and regime chosen: those only dim plots while none is picked)
  if (k === 'field' && X.plot >= 0) Object.assign(tg, { field_pick: X.plot, field_tags: 1, field_line: -1, field_fert: -1 });
  if (k === 'net') {
    Object.assign(tg, { net_rho: X.rho, net_shuffle: X.shuf, net_focus: X.mod, net_kind: X.kind });
    if (X.mod >= 0 && netView() !== 'cloud') tg.net_mods = 1;
    // the field lies under the cloud and the network (a module lights the plots where it thrives), dim while it splits
    const fs = GL.sets.field, fc = ctlArgs('field', now);
    fc.t = 1e3;
    Object.assign(tg, fs.params, fs.explore ? fs.explore(fc) : {}, { field_a: netView() === 'split' ? 0.2 : X.mod >= 0 ? 1 : 0.7, field_jars: 0, field_cores: 0,
      field_stack: 0, field_tags: 0, field_pick: -1, field_line: -1, field_fert: -1, field_module: X.mod, field_mlit: X.mod >= 0 && netView() !== 'cloud' ? 1 : 0 });
  }
  const out = {};
  for (const n in DEF) out[n] = n in tg ? tg[n] : n.endsWith('_a') ? 0 : XS[n];
  return out;
}
//#use exploreStep pushState openScene
function setCtl(k, key, v) {
  const c = ctlOf(k, key);
  if (!c || !c.options.some(o => o[0] === v)) return;
  if (ctlValue(k, c) !== v) ctlSound(k, key, v);
  (X.ctl[k] = X.ctl[k] || {})[key] = v;
  X.t0 = performance.now();
  // (a wheat or a regime chosen: the group picked by hand gives way to it)
  if (k === 'field' && (key === 'line' || key === 'fert')) X.plot = -1;
  // a view has its own best camera
  if (key === viewKey(k) && k === X.scene) { const n = camFor(k, v); flyTo(view(k, n || 'default')); }
  renderAll();
}
// (sound effects: a control changed: the jars bubble, the split swings out, a measure washes over the field, the soil
// block's flows change, a date steps on)
function ctlSound(k, key, v) {
  const o = key === viewKey(k) ? (v === 'jars' ? ['bubble', k, 'jars'] : ['whoosh', k, v === 'split' ? 'mid' : null, { dur: 0.7, pitch: 1.1 }])
    : k === 'soil' ? ['rush', k, 'nh4', { dur: 1.5, gain: 0.7 }] : key === 'show' ? ['grow', k, 'field', { dur: 1 }] : key === 'colour' ? ['grow', k, 'net', { dur: 1, pitch: 1.2 }]
    : key === 'by' ? ['whoosh', k, 'mid', { dur: 0.7 }] : key === 'date' ? ['step', k, 'field', { pitch: Math.pow(2, 2 * (+v) / 12) }] : ['step', k, null];
  sfxAct(...o);
}
//#use showView~2 flyTo orbitStep flyNear
// --------------------------------------------------------------- actions --
// Each setter changes its own field only when called with ui false (a shared room's state arriving); picked by
// hand (ui true) it also brings up the scene and the view that show it.
// the threshold of the links drawn (0.6 to 0.8, to the hundredth): only the strongest links, the stored ones a prefix
function setRho(v, ui = true) {
  const r = clamp(Math.round(+v * 100) / 100, 0.6, 0.8);
  if (!Number.isFinite(r) || r === X.rho) return;
  if (Math.floor(r * 50 + 1e-6) !== Math.floor(X.rho * 50 + 1e-6)) sfxAct('step', 'net', 'net', { pitch: Math.pow(2, (r - 0.6) * 5) });   // (sound effects: each 0.02 crossed)
  X.rho = r;
  if (ui) { if (X.scene !== 'net') openScene('net'); if (netView() === 'cloud') setCtl('net', 'view', 'net'); }
  syncNums();
}
const setNum = (key, v, ui) => ({ rho: setRho }[key] || (() => {}))(v, ui);
// a module (-1 none): its kinds lit, the rest dimmed, and the plots where it thrives lit below
function selectModule(m, ui = true) {
  const n = D.net.mods.length;
  const was = X.mod;
  X.mod = Number.isInteger(m) && m >= 0 && m < n ? m : -1;
  if (X.mod >= 0 && X.mod !== was) sfxAct('pulse', 'net', 'm' + X.mod);   // (sound effects: a module lit)
  if (ui && X.mod >= 0) {
    if (X.scene !== 'net') openScene('net');
    if (netView() !== 'net') setCtl('net', 'view', 'net');
    if (ctlv('net', 'colour') !== 'module') setCtl('net', 'colour', 'module');
  }
  renderAll();
}
const stepModule = d => { const n = D.net.mods.length; selectModule(X.mod < 0 ? (d > 0 ? 0 : n - 1) : (X.mod + d + n) % n); };
// the shuffle (0 the network, 1 the samples shuffled: not one link left)
function setShuffle(on, ui = true) {
  // (sound effects: the links snap and fall away; shuffled back, they come again)
  if ((on ? 1 : 0) !== X.shuf) { if (on) { sfxAct('snap', 'net', 'net'); sfxAct('patter', 'net', 'net', { dur: 1.5, delay: 0.1, gain: 0.6 }); } else sfxAct('rise', 'net', 'net', { dur: 1 }); }
  X.shuf = on ? 1 : 0;
  if (ui) { if (X.scene !== 'net') openScene('net'); if (netView() === 'cloud') setCtl('net', 'view', 'net'); }
  renderAll();
}
// the split: off (the whole network) or by wheat line, fertiliser or at random
function setSplit(by) {
  if (X.scene !== 'net') openScene('net');
  if (by === 'off') { if (netView() === 'split') setCtl('net', 'view', 'net'); }
  else { setCtl('net', 'by', by); if (netView() !== 'split') setCtl('net', 'view', 'split'); }
  renderAll();
}
// a kind of the cloud (-1 none): its bubble, its links and its numbers
function selectKind(i, ui = true) {
  const n = api('net').n || 0;
  const was = X.kind;
  X.kind = Number.isInteger(i) && i >= 0 && i < n ? i : -1;
  if (X.kind >= 0 && X.kind !== was) sfxAct('pick', 'net', api('net').pos ? api('net').pos(X.kind) : null);   // (sound effects: a kind picked, at it)
  if (ui && X.kind >= 0) {
    if (X.scene !== 'net') openScene('net');
    if (netView() === 'split') setCtl('net', 'view', api('net').nodeOf(X.kind) >= 0 ? 'net' : 'cloud');
    if (netView() === 'net' && api('net').nodeOf(X.kind) < 0) setCtl('net', 'view', 'cloud');
    NEXT.push(() => { if (X.scene !== 'net' || X.kind < 0) return; flyNear(api('net').pos(X.kind), Math.min(orbit.cur[2], 1.6)); });
  }
  renderAll();
}
// a group of plots (line * 3 + fert, -1 none): lit, the others dimmed, with tags of the measure on show
function selectPlot(g, ui = true) {
  const was = X.plot;
  X.plot = Number.isInteger(g) && g >= 0 && g < 6 ? g : -1;
  if (X.plot >= 0 && X.plot !== was) sfxAct('pick', 'field', X.plot < 3 ? 'bni' : 'ctrl');   // (sound effects: a group of plots picked)
  if (ui && X.plot >= 0 && X.scene !== 'field') openScene('field');
  renderAll();
}
// the field's measure picked by hand: N2O brings the jars into view (the data's N2O is the jars' soil, see NOTE.field)
function pickShow(v) {
  sceneCtl('field', 'show', v);
  if (v === 'n2o' && !viewIs('field', 'jars')) showView('field', 'jars');
}
//#use sceneCtl
// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the tab, the scene and every scene's controls (the soil
// block's switches, the field's view, date, measure, wheat and regime, the microbes' view, colour and split), then
// XDEF's fields: the module picked, the threshold, the shuffle, the kind picked and the group of plots picked; sent and
// taken by collabState and collabApply (a view arriving flies to its own camera as it does here). The camera is each
// person's own. No COLLAB_V: the state has none (adding one would change its JSON); the build refuses a changed shape
// until one is added.
//#use collabView collabSetView xOk xApply collabState collabApply

//#use chip
// a slider the panes hold (the threshold), with its value; it changes in place, so a drag is not cut short by a redraw
const NUM = { rho: { label: 'Rising together at least', min: 0.6, max: 0.8, step: 0.01, col: CYAN, text: v => `ρ ${v.toFixed(2)}` } };
const sOf = (o, v) => v, vOf = (o, s) => s;
const slider = key => { const o = NUM[key], v = numOf(key);
  return `<p class="grp-h">${o.label} <b data-numv="${key}" style="margin-left:auto;color:var(--ink)">${esc(o.text(v))}</b></p>
    <input type="range" data-num="${key}" min="${o.min}" max="${o.max}" step="${o.step}" value="${sOf(o, v)}" aria-label="${o.label}" style="accent-color:${o.col}">`; };
//#use statsHtml
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  // one click handler for the panes: each button a pane wrote does what its row says, the Scenes pane's scenes and
  // controls theirs (paneClick)
  $('#explore').addEventListener('click', paneClick);
  // the sliders change in place, so a drag is not cut short by a redraw (paneInput)
  $('#explore').addEventListener('input', paneInput);
  renderAll();
  $('#viewctl').innerHTML = `<div class="grp"><span>Turn</span><div class="seg" data-ctl="turn" role="group" aria-label="Turn">${[['on', 'On'], ['off', 'Off']].map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X.turn === v}">${n}</button>`).join('')}</div></div>`;
  $('#viewctl').addEventListener('click', ev => {
    const b = ev.target.closest('[data-v]'), seg = b && b.closest('[data-ctl]');
    if (seg && seg.dataset.ctl === 'turn') setTurn(b.dataset.v);
  });
  showTab(X.tab);
}
//#use setTurn showTab
// a tab picked by hand brings up the scene it talks about (a shared room's tab arriving does not: its scene comes with it)
function pickTab(k) {
  showTab(k);
  if (k === 'field' && X.scene !== 'field') openScene('field');
  if (k === 'nitrogen' && X.scene !== 'soil') openScene('soil');
  if (k === 'microbes') { if (X.scene !== 'net') openScene('net'); if (netView() !== 'cloud') setCtl('net', 'view', 'cloud'); if (ctlv('net', 'colour') === 'module') setCtl('net', 'colour', 'phylum'); }
  if (k === 'network') { if (X.scene !== 'net') openScene('net'); if (netView() === 'cloud') setCtl('net', 'view', 'net'); }
  renderAll();
}
function renderAll() { renderPanes(); renderScenes(); updateExtraLabels(); }
// the numbers that follow a slider, redrawn in place (the sliders themselves keep still while dragged)
function syncNums() {
  for (const k in NUM) {
    document.querySelectorAll(`[data-numv="${k}"]`).forEach(el => { el.textContent = NUM[k].text(numOf(k)); });
    document.querySelectorAll(`input[data-num="${k}"]`).forEach(el => { if (document.activeElement !== el) el.value = sOf(NUM[k], numOf(k)); });
  }
  const live = { network: () => statsHtml(netInfo().rows) };
  for (const k in live) document.querySelectorAll(`[data-live="${k}"]`).forEach(el => { el.innerHTML = live[k](); });
}

// ----------------------------------------------------------------- field --
const MEASURE = { chl: ['Chlorophyll', 'SPAD', 1], nh4: ['Ammonium', 'mg N/kg', 1], no3: ['Nitrate', 'mg N/kg', 1], n2o: ['N2O', 'potential, unit not given', 2], ph: ['pH', '', 2] };
const dateTxt = t => `Day ${FACTS.days[t]} · ${FACTS.stages[t]}`;
// a measure of one group at a date, as the panes print it: { v (the mean or the slides' reading), p, how }
function measureOf(key, line, fert, time) {
  if (key === 'chl') {
    if (time === 4) return { v: SD.chl70(fert, line).v, p: null, how: 'read off the slides' };
    if (time === 3) return { v: null, p: null, how: `none on day ${FACTS.days[3]}` };
  }
  const m = SD.meta(key, line, fert, time), tst = SD.lineTest(key, fert, time);
  return { v: m.mean, sd: m.sd, n: m.n, p: tst ? tst[2] : null, how: '' };
}
// the Field pane in words (both panels): the measure at the date for each regime, BNI against control, or one group picked
function fieldInfo() {
  const show = fieldShow(), t = fieldDate(), [name, unit, dp] = MEASURE[show];
  const rows = [0, 1, 2].map(f => {
    const b = measureOf(show, 0, f, t), c = measureOf(show, 1, f, t);
    return [FERT_NAME[f], `${num(b.v, dp)} · ${num(c.v, dp)}`, b.how || pTxt(b.p)];
  });
  // the jars' peaks for the date (read off the slides) with the data's N2O
  const jars = show === 'n2o' ? [0, 1, 2].map(f => { const pk = D.figs.n2o.peaks[t][f]; return [FERT_NAME[f], `${num(pk[0], 2)} · ${num(pk[1], 2)} ppm`, D.figs.n2o.p[t][f]]; }) : null;
  let pick = null;
  if (X.plot >= 0) {
    const line = Math.floor(X.plot / 3), fert = X.plot % 3, me = measureOf(show, line, fert, t), other = measureOf(show, 1 - line, fert, t);
    pick = { head: `${LINE_NAME[line]}, ${FERT_NAME[fert].toLowerCase()}`, col: LINE_COL[line], rows: [
      [name, me.v === null ? '–' : `${num(me.v, dp)}${unit && show !== 'n2o' ? ' ' + unit : ''}`, me.how || (me.sd !== undefined && me.sd !== null ? `± ${num(me.sd, dp)}, ${me.n} plots` : '')],
      [LINE_NAME[1 - line], num(other.v, dp), other.how || pTxt(me.p)]] };
  }
  return { head: `${name} · ${dateTxt(t)}`, sub: `BNI wheat · control wheat${unit && show !== 'n2o' ? ` (${unit})` : show === 'n2o' ? ' (the data: potential, unit not given)' : ''}`, rows, jars, pick };
}
const DATE_OPTS = () => ctlOf('field', 'date').options;

// -------------------------------------------------------------- microbes --
// the nitrifiers' shares of reads by regime and by wheat line (both panels)
function guildRows() {
  return D.guilds.keys.map(k => { const G = D.guilds[k]; return [G.name, `${G.byFert.map(v => v.toFixed(2)).join(' · ')} %`, `BNI ${G.byLine[0].toFixed(2)} · control ${G.byLine[1].toFixed(2)}`]; });
}
// (on the page each in two lines too: beside its name a guild's five numbers have no room in the panel or on a phone)
const guildsHtml = () => `<dl class="stats" style="display:block">${guildRows().map(([k, v, more]) => `<dt>${esc(k)}</dt><dd style="margin:0 0 8px;white-space:nowrap;font-variant-numeric:tabular-nums">${esc(v)}<small style="margin-left:12px">${esc(more)}</small></dd>`).join('')}</dl>`;
// a kind picked, in words (both panels)
function kindInfo() {
  if (X.kind < 0 || !api('net').info) return null;
  const I = api('net').info(X.kind), sh = I.share;
  const rows = [['Phylum', I.phylum], ['In samples', `${I.prev} of ${I.samples}`], ['Share of reads', `${sh >= 0.01 ? sh.toFixed(sh >= 1 ? 1 : 2) : sh.toPrecision(1)} %`, 'on average']];
  if (I.guild) rows.push(['Nitrifier', I.guild]);
  rows.push(['Differs by', I.differs ? (I.differs.length ? I.differs.join(', ') : 'none found') : 'not tested', I.differs ? 'fertiliser, date, wheat line or plot' : 'a rare kind']);
  rows.push(['Network', I.node >= 0 ? `${fmt(I.links)} links${I.module >= 0 ? `, module ${I.module + 1}` : ''}` : 'not in it']);
  return { head: `Kind ${fmt(I.rank)}${I.name ? ' · ' + I.name : ''}`, rows };
}

// --------------------------------------------------------------- network --
// a module in words (both panels): its size, phyla, best-known genera, what its ups and downs go with, its nitrifiers
const R2W = [['fert', 'fertiliser'], ['time', 'date'], ['line', 'wheat line'], ['plot', 'plot']];
function moduleInfo(m) {
  const M = D.net.mods[m];
  if (!M) return null;
  const GSHORT = { aoa: 'archaea', nsp: 'Nitrosospira', nsm: 'Nitrosomonas', nit: 'Nitrospira', mnd: 'of unknown role' };
  const gk = Object.entries(M.guilds || {}).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${GSHORT[k] || D.guilds[k].name}`);
  return { head: `Module ${m + 1} · ${fmt(M.n)} kinds`, col: SLOOK.module(m), rows: [
    ['Follows', api('net').follows ? api('net').follows(m) : '', R2W.map(([k, w]) => `${w} ${pct(M.r2[k])}`).join(', ')],
    ['Phyla', M.phyla.map(([p, n]) => `${p} ${n}`).join(', ')],
    ['Best known', M.top.map(([g]) => g).join(', ')],
    ['Nitrifiers', gk.length ? gk.join(', ') : 'none']] };
}
// the network at the threshold, the shuffle and the split, in words (both panels)
function netInfo() {
  const A = api('net'), sp = D.net.splits, cut = SD.net.cut(X.rho), v = netView(), by = ctlv('net', 'by');
  const rows = [['Links', X.shuf ? `${fmt(D.net.null.links)} (shuffled)` : fmt(cut), X.shuf ? 'each kind\'s samples shuffled on its own' : `of ${fmt(FACTS.links)} at 0.60`],
    ['Kinds', A.nodesAt ? fmt(A.nodesAt(X.rho)) : '', 'with a link']];
  if (v === 'split') {
    const L = by === 'fert' ? sp.fert.map((s, i) => [FERT_NAME[i], `${fmt(s.links)} links`, `${s.samples} samples`]) : by === 'random' ? [['Half A', `${fmt(sp.random[0][0])} links`, '59 samples'], ['Half B', `${fmt(sp.random[0][1])} links`, '60 samples']]
      : sp.line.map((s, i) => [LINE_NAME[i], `${fmt(s.links)} links`, `${s.samples} samples`]);
    rows.push(...L);
    if (by !== 'fert') rows.push(['Apart', fmt(by === 'random' ? Math.abs(sp.random[0][0] - sp.random[0][1]) : sp.lineDiff), `random halves: ${fmt(sp.randomDiff[0])} to ${fmt(sp.randomDiff[1])}`]);
  }
  return { rows };
}
const SPLIT_OPTS = [['off', 'Off'], ['line', 'Wheat line'], ['fert', 'Fertiliser'], ['random', 'At random']];
const splitNow = () => (netView() === 'split' ? ctlv('net', 'by') : 'off');

// ------------------------------------------------------------- the panes --
// Each tab's pane described once (PANES): the page's pane and the headset's both come from its rows, each row with its
// words for each side where they differ and the headset's sizes where they are not the defaults (tools/engine/SPEC.md,
// "Panes and state described once"); a tab's rows are a function, so its words follow the state. The Scenes tab is the
// shared one (renderScenes, and drawScenesPane through drawTabPane in e6_panels.js).
// (a control's chips in the headset are named <scene>:<key>:<value>; the field's chips and the network's are smaller)
const cid = (k, key) => v => k + ':' + key + ':' + v;
const FIELD_O = { px: 21, h: 44, gap: 8 }, NET_O = { px: 22, h: 48, gap: 8 };
const WHEAT = { ctl: ['field', 'line'], id: cid('field', 'line'), sw: v => (v === '0' ? LINE_COL[0] : v === '1' ? LINE_COL[1] : null) };
const REGIME = { ctl: ['field', 'fert'], id: cid('field', 'fert'), sw: v => (v === 'all' ? null : FERT_COL[+v]) };
// (the colours the microbes are drawn by, offered in the pane's own order)
const COLOUR = opts => ({ ctl: ['net', 'colour'], opts, id: v => 'col:' + v });
const PANES = {
  field: () => {
    const I = fieldInfo();
    return [
      { sub: { page: `The trial's ${FACTS.plots} plots: the BNI wheat and the control wheat, each with no fertiliser, with fertiliser and with fertiliser + DCD, ${word(FACTS.reps)} plots of each. Click a plot (or point at it and pull the trigger) to pick its group.`,
        xr: `The trial's ${FACTS.plots} plots: two wheats, three regimes, ${word(FACTS.reps)} plots of each. Point at a plot and pull the trigger to pick its group.` }, lines: 2, gap: 8 },
      { head: 'Date', ctl: ['field', 'date'], id: cid('field', 'date'), ...FIELD_O },
      { head: 'Show', ctl: ['field', 'show'], id: cid('field', 'show'), act: pickShow, ...FIELD_O },
      // (the page asks wheat and regime one after the other, the headset in one flow)
      { head: 'Wheat', ...WHEAT, only: 'page' },
      { head: 'Regime', ...REGIME, only: 'page' },
      { head: 'Wheat and regime', chips: () => [paneCtl(WHEAT), paneCtl(REGIME)], only: 'xr', ...FIELD_O },
      { head: 'View', ctl: ['field', 'view'], id: cid('field', 'view'), on: v => X.scene === 'field' && ctlv('field', 'view') === v, act: v => showView('field', v),
        attrs: v => `data-act="view" data-v="field:${v}"`, ...FIELD_O, gap: 12 },
      { title: I.head, gap: 2 },
      { sub: I.sub, px: 21, lh: 28, lines: 1, gap: 6 },
      { stats: I.rows, gap: 6 },
      { head: 'The jars\' peaks (read off the slides): BNI · control', when: () => !!I.jars },
      { stats: I.jars, when: () => !!I.jars, gap: 6 },
      // (the group picked: its name, None beside it in the headset, and its numbers; in the headset only where room is left)
      { when: () => !!I.pick, acts: { 'data-act="plot" data-v="none"': () => selectPlot(-1) },
        html: () => `<h3 style="color:${inkCol(I.pick.col)}">${esc(I.pick.head)}</h3>${statsHtml(I.pick.rows)}<div class="chips">${chip('data-act="plot" data-v="none"', 'None', false)}</div>`,
        draw: (ctx, P, x, y, W, bottom) => (y + 140 < bottom ? drawPicked(ctx, P, x, y, W, I.pick.head, 25, I.pick.col, 'plot:none', () => selectPlot(-1), I.pick.rows, 6) : 0) },
      { note: NOTE.field(fieldShow()) },
    ];
  },
  nitrogen: () => [
    { sub: 'A sketch, not data: the soil block with fertiliser, the BNI wheat\'s roots and the synthetic inhibitor. Switch them, and watch where the nitrogen goes.', px: 24, lh: 34, gap: 14 },
    // (each of the soil block's switches; its view lit only while the block is the scene)
    ...ctlsOf('soil').map(c => ({ head: c.label, ctl: ['soil', c.key], id: cid('soil', c.key), on: v => (c.key !== 'view' || X.scene === 'soil') && ctlValue('soil', c) === v, px: 23, h: 54 })),
    { chips: [{ id: 'replay', label: 'Replay the flows', act: () => { X.t0 = performance.now(); } }], px: 23, h: 54, gap: 18 },
    { note: NOTE.nitrogen },
  ],
  microbes: () => {
    const K2 = kindInfo();
    return [
      { sub: { page: `About ${thousands(FACTS.kinds)} kinds of microbe in this soil, as a cloud: the ${fmt(FACTS.common)} common ones (${pct(FACTS.readShare)} of the reads) in its core. Click a kind (or point at it and pull the trigger) to pick it.`,
        xr: `About ${thousands(FACTS.kinds)} kinds of microbe as a cloud: the ${fmt(FACTS.common)} common ones (${pct(FACTS.readShare)} of the reads) in its core. Point at a kind and pull the trigger to pick it.` }, gap: 10 },
      { head: 'Colour', chips: () => paneCtl(COLOUR([['phylum', 'Phylum'], ['guild', 'Nitrifiers']]))
        .concat([{ id: 'crowd', label: 'The crowd', on: X.scene === 'net' && netView() === 'cloud', act: () => showView('net', 'cloud'), attrs: 'data-act="view" data-v="net:cloud"' }]), gap: 12 },
      { head: 'The nitrifiers\' share of reads: not fertilised · fertilised · + DCD' },
      // (the nitrifiers' rows: in the headset each in two lines, drawGuilds)
      { html: guildsHtml, draw: drawGuilds },
      // (the kind picked: its name, None beside it in the headset, and its numbers)
      { when: () => !!K2, acts: { 'data-act="kind" data-v="none"': () => selectKind(-1) },
        html: () => `<h3>${esc(K2.head)}</h3>${statsHtml(K2.rows)}<div class="chips">${chip('data-act="kind" data-v="none"', 'None', false)}</div>`,
        draw: (ctx, P, x, y, W) => drawPicked(ctx, P, x, y, W, K2.head, 26, VC.cyan, 'kind:none', () => selectKind(-1), K2.rows, 8) },
      { sub: 'No kind picked.', when: () => !K2, px: 22, lh: 30, lines: 1, gap: 8 },
      { note: NOTE.microbes },
    ];
  },
  network: () => {
    const M = X.mod >= 0 ? moduleInfo(X.mod) : null, at = r => fmt(FACTS.thresholds.find(x => x.rho === r).links);
    return [
      { sub: { page: `The ${fmt(FACTS.nodes)} kinds that rise and fall together across the ${FACTS.samples} samples. Pick a module to light the plots where it thrives; shuffle the samples; split the samples in two.`,
        xr: `The ${fmt(FACTS.nodes)} kinds that rise and fall together across the ${FACTS.samples} samples. Pick a module to light the plots where it thrives.` }, lines: 2, gap: 8 },
      { head: 'Colour', ...COLOUR([['module', 'Module'], ['phylum', 'Phylum'], ['guild', 'Nitrifiers']]), ...NET_O },
      { head: 'Module', chips: () => BIG.map(m => ({ id: 'mod:' + m, label: `${m + 1}`, col: SLOOK.module(m), on: X.mod === m, act: () => selectModule(m) }))
        .concat([{ id: 'mod:prev', label: '‹', act: () => stepModule(-1) }, { id: 'mod:next', label: '›', act: () => stepModule(1) }, { id: 'mod:none', label: 'None', on: X.mod < 0, act: () => selectModule(-1) }]), ...NET_O },
      { title: M && M.head, col: M && M.col, when: () => !!M, px: 25, lh: 33, gap: 2 },
      { stats: M && M.rows, kw: 170, when: () => !!M, gap: 4 },
      { num: 'rho' },
      { sub: `At 0.55, ${at(0.55)} links; at 0.5, ${at(0.5)}: too many to draw.`, only: 'page' },
      { chips: () => [{ id: 'shuf', label: X.shuf ? 'Unshuffle' : 'Shuffle the samples', on: !!X.shuf, act: () => setShuffle(!X.shuf) }], ...NET_O },
      { head: 'Split by', chips: () => SPLIT_OPTS.map(([v, n]) => ({ id: 'split:' + v, label: n, on: splitNow() === v, act: () => setSplit(v) })), ...NET_O },
      // (the network's numbers, written again in place as the threshold slides: syncNums)
      { stats: () => netInfo().rows, kw: 200, gap: 6, live: 'network' },
      { note: NOTE.network },
    ];
  },
};
//#use PANE_ACT paneWords paneRows paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput
//#use renderScenes updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene on show: { kind } (a kind of the cloud or
// the network) or { plot } (a plot of the field), or null
// what can be picked (the engine's pickMemo, v224): the scene and explore's params, from which alone the field and the
// microbes place what they pick
function pickSig(out) { out.push(X.scene); for (const n in XS) out.push(XS[n]); }
function pickWith(rc) {
  if (APP.mode !== 'explore' || !['field', 'net'].includes(X.scene)) return null;
  const A = api(X.scene);
  let r = null;
  try { r = A.pick ? A.pick(rc) : null; } catch (e) { return null; }
  if (r === null || r === undefined) return null;
  if (X.scene === 'net') return r.kind === 'kind' ? { kind: r.i } : null;
  const p = typeof r === 'number' ? r : r.plot !== undefined ? r.plot : r.p !== undefined ? r.p : r.i;
  return Number.isInteger(p) && p >= 0 && p < FACTS.plots ? { plot: p } : null;
}
//#use pickAt
// where a pick is, in its set's own frame (for the headset's ray and tip), or null (then where the ray meets the scene)
function pickPos(p) {
  if (p.kind !== undefined && api('net').pos) return api('net').pos(p.kind);
  if (p.plot !== undefined && api('field').plotXZ) { const q = api('field').plotXZ(p.plot); return [q[0], 0.06, q[2]]; }
  return null;
}
function pickText(p) {
  if (p.kind !== undefined) return api('net').kindText ? api('net').kindText(p.kind) : ['', ''];
  if (p.plot !== undefined) {
    const o = SD.ofPlot(p.plot), [name, , dp] = MEASURE[fieldShow()];
    return [LINE_NAME[o.line], ` · ${FERT_NAME[o.fert].toLowerCase()} · ${name === 'N2O' || name === 'pH' ? name : name.toLowerCase()} ${num(plotValue(p.plot), dp)}`];
  }
  return ['', ''];
}
// a plot's own value of the measure on show at the date (the data's; chlorophyll's last date from the slides, its group's)
function plotValue(p) {
  const o = SD.ofPlot(p), show = fieldShow(), t = fieldDate();
  if (show === 'chl' && t >= 3) return measureOf(show, o.line, o.fert, t).v;
  const v = SD.value(show, SD.slot(o.line, o.fert, t, o.rep));
  return v === null || v === undefined ? measureOf(show, o.line, o.fert, t).v : v;
}
// a click (or the trigger) on a kind picks it (again: none); on a plot, its group (again: none)
function choosePick(p) {
  if (!p) return;
  if (p.kind !== undefined) {
    if (X.tab !== 'microbes' && X.tab !== 'network') showTab(netView() === 'cloud' ? 'microbes' : 'network');
    selectKind(p.kind === X.kind ? -1 : p.kind, false);
  } else if (p.plot !== undefined) {
    const o = SD.ofPlot(p.plot), g = o.line * 3 + o.fert;
    if (X.tab !== 'field') showTab('field');
    selectPlot(g === X.plot ? -1 : g, false);
  }
}
//#use bindCanvas
