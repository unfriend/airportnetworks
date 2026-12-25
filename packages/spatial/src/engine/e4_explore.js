// ================================================================ EXPLORE ==
// Explore mode: the cell and five tabs (Protein, Paths, Places, Moves, Proximity), the hand-written story's panes and their
// headset twins (draw*Pane, e6_panels.js); what the panes pick reaches the cell through its params (exploreStep)
const X = { scene: 'cell', ctl: {}, t0: 0, color: 'place', cell: 'on', routes: 0.7, sel: -1, selCopy: -1, path: null, count: 0, iso: -1, tab: 'protein',
  scen: new Array(MOVES.length).fill(0), moveT: new Array(MOVES.length).fill(-1), bait: -1, proxR: 0.09 };
// explore mode's params (the set's, eased towards what the panes ask: exploreStep), filled from DEF as the story is written
//#use XS
// the explore camera, a view [az, el, dist, tx, ty, tz] (the engine's): about the cell's middle (toView, e3_story.js)
const orbit = { cur: [130, 18, 4.4, 0, 0, 0], from: null, to: null, t0: 0, dur: 1.4 };
const CUE_S = 1.6, MOVE_S = 3.2;
// the cell has no controls of its own (the panes and the bar below are the story's): the engine's frame asks for its view
// by them all the same (viewCam: none, so its default)
//#use ctlsOf ctlValue ctlOf
const CAM_ALIAS = {}, API = {};
//#use camFor viewCam api NEXT

const scenNow = () => MOVES.map((_, k) => XS['cell_s' + k]);
// which copies are there (isThere, the model's) follows how far each move has gone in explore mode
const syncScen = () => { for (let k = 0; k < MOVES.length; k++) CM.SCEN[k] = XS['cell_s' + k]; };

function exploreStep(dt, now) {
  const k = 1 - Math.exp(-dt * 5);
  const pathOn = X.path && X.tab === 'path';
  const tg = { cell_wplace: X.color === 'place' ? 1 : 0, cell_wmulti: X.color === 'multi' ? 1 : 0, cell_wdeg: X.color === 'deg' ? 1 : 0,
    cell_shell: X.cell === 'on' ? 1 : X.cell === 'faint' ? 0.35 : 0,
    cell_route_a: X.routes * (pathOn ? 0.3 : 1), cell_focus: pathOn ? 1 : 0,
    cell_prox: X.tab === 'prox' && X.bait >= 0 ? 1 : 0, cell_prox_r: X.proxR };
  for (const n in tg) XS[n] = Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;   // (snapped at the end: pickMemo's key)
  if (X.path) XS.cell_path = Math.min(X.path.length - 1, XS.cell_path + dt * 1.6);
  XS.cell_selp = Math.min(1, XS.cell_selp + dt * 0.7);
  // what the panes pick, as the set's own params (they never ease)
  XS.cell_a = 1; XS.cell_x = 1; XS.cell_iso = X.iso; XS.cell_sel = X.sel; XS.cell_bait = X.bait;
  // moves: an optional cue (the signal), then the proteins travel
  let cue = -1;
  MOVES.forEach((m, j) => {
    const n = 'cell_s' + j, want = X.scen[j];
    if (want && X.moveT[j] >= 0) {
      const el = (now - X.moveT[j]) / 1000, hasCue = m.cueCopies.length > 1, start = hasCue ? CUE_S : 0;
      if (hasCue && el < CUE_S + 1.2) cue = j;
      if (el > start) XS[n] = Math.min(1, XS[n] + dt / MOVE_S);
    } else if (!want) XS[n] = Math.max(0, XS[n] - dt / (MOVE_S * 0.7));
  });
  if (cue !== X.cueOn) {
    X.cueOn = cue;
    const cc = cue >= 0 ? MOVES[cue].cueCopies : null;
    setHighlight('xcue', cc ? cc.slice(0, -1).map((c, i) => [c, cc[i + 1]]) : null, SIG, { radius: 0.004, fade: SIG_A, hops: cc ? cc.slice(0, -1).map((_, i) => i + 1) : null });
  }
  if (cue >= 0) {
    const el = (now - X.moveT[cue]) / 1000;
    XS.cell_cue = (MOVES[cue].cueCopies.length - 1) * clamp(el / CUE_S, 0, 1);
    XS.cell_cue_a = 1 - smooth((el - CUE_S - 0.4) / 0.8);
  }
  // (the travelling proteins of a move under way: the set draws them from cell_s0 ... cell_s6)
  syncScen();
  return XS;
}
function setMove(j, on) {
  if (!!X.scen[j] === !!on) return;
  X.scen[j] = on ? 1 : 0;
  // (sound effects: a move starts: a whoosh where its protein goes, a snap where a failing one is caught; undone: a swell)
  const mv = MOVES[j], tr = mv.travelers[0], fl = mv.fails[0];
  if (!on) sfxAct('rise', null, null, { dur: 1 });
  else if (tr) sfxAct('whoosh', null, tr[1], { dur: 1.6 });
  else if (fl) sfxAct('snap', null, fl[0]);
  X.moveT[j] = on ? performance.now() : -1;
  renderMoves();
  // paths and the selected protein may change once the proteins have moved
  clearTimeout(setMove.t);
  setMove.t = setTimeout(() => { if (X.sel >= 0) renderProtein(X.sel); if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], false); renderProx(); }, (CUE_S + MOVE_S) * 1000 + 200);
}
function attachSuggest(input, list, onPick) {
  let items = [], hi = -1;
  const close = () => { list.classList.remove('on'); input.setAttribute('aria-expanded', 'false'); hi = -1; };
  const render = () => {
    const q = input.value;
    items = /\s(to|-|–|>)\s/i.test(q) ? [] : matches(q, 8);
    if (!items.length) { close(); return; }
    list.innerHTML = items.map((i, k) => `<li role="option" data-i="${i}" aria-selected="${k === hi}"><b>${esc(NET.sym[i])}</b><span>${esc(NET.name[i])}, ${esc(NET.role[i])}</span><em>${esc(wherePlaces(i))}</em></li>`).join('');
    list.classList.add('on'); input.setAttribute('aria-expanded', 'true');
  };
  input.addEventListener('input', () => { hi = -1; render(); });
  input.addEventListener('focus', render);
  input.addEventListener('blur', () => setTimeout(close, 150));
  input.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (!items.length) return;
      hi = (hi + (ev.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; render(); ev.preventDefault();
    } else if (ev.key === 'Enter') {
      const pick = hi >= 0 ? items[hi] : null;
      close(); onPick(pick, input.value); ev.preventDefault();
    } else if (ev.key === 'Escape') close();
  });
  list.addEventListener('mousedown', ev => {
    const li = ev.target.closest('li');
    if (li) { ev.preventDefault(); close(); onPick(+li.dataset.i, input.value); }
  });
}
function runQuery(q) {
  const parts = q.split(/\s+(?:to|->|-|–|—|>)\s+/i);
  if (parts.length === 2) {
    const s = findProtein(parts[0]), t = findProtein(parts[1]);
    showTab('path');
    $('#pf').value = s >= 0 ? NET.sym[s] : parts[0]; $('#pt').value = t >= 0 ? NET.sym[t] : parts[1];
    runPath(s, t);
  } else {
    const i = findProtein(q);
    if (i >= 0) { showTab('protein'); selectProtein(i); } else renderProtein(-2, q);
  }
}

// ------------------------------------------------------------------ panes --
const TABS = [['protein', 'Protein'], ['path', 'Paths'], ['places', 'Places'], ['moves', 'Moves'], ['prox', 'Proximity']];
const PATH_PRESETS = [['EGF', 'SRF', 'EGF to SRF'], ['TNF', 'RELA', 'TNF to NF-κB'], ['SCAP', 'CREBBP', 'SCAP to CBP']];
const PROX_PRESETS = ['LAMTOR1', 'SEC61B', 'NUP153', 'TOMM20', 'EGFR'];
const quickName = c => (NET.name[A(c)] === c ? c : `${c} ${NET.name[A(c)]}`);   // (a name that is the symbol is said once)
const QUICK = ['CTNNB1', 'RELA', 'TP53', 'KPNB1', 'CFTR', 'TARDBP'];
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="search"><input id="q" type="search" placeholder="Search a protein, or EGF to SRF" autocomplete="off" spellcheck="false" aria-label="Search proteins or a path" role="combobox" aria-expanded="false" aria-controls="qs"><ul class="sugg" id="qs" role="listbox"></ul></div>
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === 'protein'}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane${k === 'protein' ? ' on' : ''}" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  attachSuggest($('#q'), $('#qs'), (i, text) => {
    if (i !== null && i !== undefined) { $('#q').value = NET.sym[i]; showTab('protein'); selectProtein(i); } else runQuery(text);
  });
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  $('#pane-path').innerHTML = `
    <h3>Shortest paths</h3><p class="sub">Fewest steps between two proteins. A step is a binding, or a move from one place to another.</p>
    <div class="row"><div class="field"><label for="pf">From</label><input id="pf" autocomplete="off" spellcheck="false"><ul class="sugg" id="pfs"></ul></div>
    <div class="field"><label for="pt">To</label><input id="pt" autocomplete="off" spellcheck="false"><ul class="sugg" id="pts"></ul></div></div>
    <div class="actions"><button class="btn primary" type="button" id="pgo">Find shortest path</button>
    ${PATH_PRESETS.map(([s, t, n]) => `<button class="btn" type="button" data-pre="${s} ${t}">${n}</button>`).join('')}
    <button class="btn" type="button" id="prand">Random pair</button></div><div id="presult"></div>`;
  const pickField = id => (i, text) => { const v = i !== null && i !== undefined ? i : findProtein(text); if (v >= 0) $(id).value = NET.sym[v]; };
  attachSuggest($('#pf'), $('#pfs'), pickField('#pf'));
  attachSuggest($('#pt'), $('#pts'), pickField('#pt'));
  $('#pgo').addEventListener('click', () => runPath(findProtein($('#pf').value), findProtein($('#pt').value)));
  $('#pane-path').querySelectorAll('[data-pre]').forEach(b => b.addEventListener('click', () => {
    const [s, t] = b.dataset.pre.split(' ');
    $('#pf').value = s; $('#pt').value = t; runPath(A(s), A(t));
  }));
  $('#prand').addEventListener('click', () => {
    const r = Math.random, s = Math.floor(r() * NET.P), t = Math.floor(r() * NET.P);
    $('#pf').value = NET.sym[s]; $('#pt').value = NET.sym[t]; runPath(s, t);
  });
  renderProtein(-1); renderPlaces(); renderMoves(); renderProx(); renderPathResult();

  // view controls in the bottom bar
  const seg = (name, opts) => `<div class="seg" data-ctl="${name}" role="group" aria-label="${name}">${opts.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X[name] === v}">${n}</button>`).join('')}</div>`;
  $('#viewctl').innerHTML = `
    <div class="grp"><span>Colour</span>${seg('color', [['place', 'Place'], ['multi', 'Addresses'], ['deg', 'Partners'], ['plain', 'Plain']])}</div>
    <div class="grp"><span>Organelles</span>${seg('cell', [['on', 'On'], ['faint', 'Faint'], ['off', 'Off']])}</div>
    <div class="grp opt"><span>Interaction lines</span><input type="range" id="rta" min="0" max="1.6" step="0.05" value="${X.routes}" aria-label="Interaction line brightness"></div>`;
  $('#viewctl [data-v="multi"]').title = 'Number of places a protein is found in: grey one, amber two, teal three';
  $('#viewctl').addEventListener('click', ev => {
    const b = ev.target.closest('[data-v]');
    if (!b) return;
    setView(b.parentElement.dataset.ctl, b.dataset.v);
  });
  $('#rta').addEventListener('input', ev => { X.routes = +ev.target.value; });
}
function setView(name, v) {
  X[name] = v;
  document.querySelectorAll(`[data-ctl="${name}"] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  updateExtraLabels();
}
function showTab(k) {
  X.tab = k;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
  // (five tabs overflow a phone's panel: the row scrolls so the chosen one shows)
  const tb = $('#explore .tabs'), on = tb && tb.querySelector(`[data-tab="${k}"]`);
  if (on) { const r = on.getBoundingClientRect(), q = tb.getBoundingClientRect(); if (r.width && (r.left < q.left || r.right > q.right)) tb.scrollLeft += r.left - q.left - 8; }
  document.querySelectorAll('#explore .pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + k));
  if (k !== 'places' && X.iso >= 0) { X.iso = -1; renderPlaces(); }
  if (k === 'prox' && X.bait < 0) setBait(X.selCopy >= 0 ? X.selCopy : CP('LAMTOR1'), false);
  if (k === 'prox') renderProx();
  updateExtraLabels();
}
const chip = (p, c) => `<button type="button" data-i="${p}" title="${esc(NET.name[p])}, ${esc(NET.role[p])}">${c !== undefined ? `<span class="sw" style="background:${placeCss(c)}"></span>` : ''}${esc(NET.sym[p])}</button>`;
function renderProtein(i, q) {
  const pane = $('#pane-protein');
  if (i < 0) {
    pane.innerHTML = `${i === -2 ? `<p class="empty">No protein matches “${esc(q)}”. Try a gene symbol like TP53, or a name like insulin.</p>` : '<p class="empty">Search above, or click any protein in the cell, to see where it works and whom it meets there.</p>'}
      <div class="quick">${QUICK.map(c => `<button type="button" data-c="${c}">${esc(quickName(c))}</button>`).join('')}</div>`;
    pane.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => selectProtein(A(b.dataset.c))));
    return;
  }
  const { sym, name, role, pPlaces, pCopies, pDeg } = NET;
  const info = reachInfo(i), groups = partnersByPlace(i);
  const moves = MOVES.filter(m => [m.rest, m.on, m.gone, m.fail].join(' ').split(/\s+/).some(t => t.split('@')[0] === sym[i]));
  const where = pCopies[i].map(c => `<li><span class="sw" style="background:${placeCss(NET.cPlace[c])}"></span>${esc(placeName(NET.cPlace[c]))}${isThere(c) ? '' : ' <small>(not now)</small>'}</li>`).join('');
  pane.innerHTML = `<h3>${esc(sym[i])} ${esc(name[i])}</h3><p class="sub">${esc(role[i])}</p>
    <dl class="stats">
      <dt>Found in</dt><dd><ul class="wherelist">${where}</ul></dd>
      <dt>Partners</dt><dd>${pDeg[i]}<small>${pDeg[i] === 1 ? 'protein binds it' : 'proteins bind it'}</small></dd>
      <dt>Reach</dt><dd>${info.n ? `${info.avg.toFixed(2)} steps on average to ${fmt(info.n)} proteins<small>farthest: ${info.fd} steps, to ${esc(sym[info.far])}</small>` : 'No connections right now'}</dd>
      ${moves.length ? `<dt>Moves</dt><dd>${moves.map(m => `<button class="btn" type="button" data-mv="${m.key}" style="padding:3px 9px;font-size:13px;margin:0 6px 4px 0">${esc(m.name)}</button>`).join('')}</dd>` : ''}
    </dl>
    <div class="actions"><button class="btn" type="button" id="aPath">Find a path from here</button><button class="btn" type="button" id="aProx">Tag its neighbours</button></div>
    ${[...groups.entries()].map(([pl, l]) => `<p class="grp-h"><span class="sw" style="background:${placeCss(pl)}"></span>${l.length} in the ${esc(placeShort(pl))}${pPlaces[i].length > 1 || l.some(x => x.across >= 0) ? '' : ''}</p>
      <div class="chips">${l.map(x => chip(x.p, x.across >= 0 ? x.across : undefined)).join('')}</div>`).join('') || '<p class="empty">No interactions in this map.</p>'}`;
  pane.querySelectorAll('.chips').forEach(el => el.addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) selectProtein(+b.dataset.i); }));
  pane.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('click', () => { showTab('moves'); setMove(MV[b.dataset.mv], !X.scen[MV[b.dataset.mv]]); }));
  $('#aPath').addEventListener('click', () => { $('#pf').value = sym[i]; $('#pt').value = ''; showTab('path'); $('#pt').focus(); });
  $('#aProx').addEventListener('click', () => { setBait(X.selCopy >= 0 ? X.selCopy : pCopies[i][0]); showTab('prox'); });
}
function selectProtein(i, fly = true, copy) {
  X.sel = i;
  if (i >= 0) {
    const cs = NET.pCopies[i];
    X.selCopy = copy !== undefined ? copy : cs.find(isThere) ?? cs[0];
    if (fly) sfxAct('pick', null, X.selCopy);   // (sound effects: a protein picked)
    const pairs = [];
    for (const c of cs) for (let k = NET.adjS[c]; k < NET.adjS[c + 1]; k++) if (NET.adjT[k] === 0) pairs.push([c, NET.adj[k]]);
    setHighlight('sel', pairs, [0.30, 0.88, 1.0], { radius: 0.0016, spread: 0.5, seed: i + 1 });
    XS.cell_selp = 0;
    if (fly) {
      const cen = cs.reduce((s, c) => v3.add(s, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen);
      const spread = cs.length > 1 ? Math.max(...cs.map(c => v3.len(v3.sub(cpos(c), v3.mul(cen, 1 / cs.length))))) : 0;
      flyTo(la, lo, clamp(1.3 + 2.4 * spread, 1.3, 2.8));
    }
    if (fly && X.tab !== 'protein' && X.tab !== 'path') showTab('protein');
  } else { X.selCopy = -1; setHighlight('sel', null); }
  renderProtein(i);
  updateExtraLabels();
}
function runPath(s, t, fly = true) {
  const before = X.path ? X.path.join() : '';
  X.pathErr = null;
  if (s < 0 || t < 0) X.pathErr = 'Pick two proteins from the suggestions, for example EGF and SRF.';
  else if (s === t) X.pathErr = 'Pick two different proteins.';
  const res = X.pathErr ? null : bestPath(s, t);
  if (!X.pathErr && !res) X.pathErr = 'No path connects these proteins in this cell right now. Some paths open up once proteins move: try the Moves tab.';
  X.path = res ? res.path : null; X.count = res ? res.count : 0; X.pathEnds = [s, t];
  XS.cell_path = 0;
  setFocus(X.path, true);
  setHighlight('xpath', X.path ? X.path.slice(0, -1).map((p, k) => [p, X.path[k + 1]]) : null, SIG,
    { radius: 0.0042, fade: SIG_A, hops: X.path ? X.path.slice(0, -1).map((_, k) => k + 1) : null });
  renderPathResult(); updateExtraLabels();
  // (sound effects: a new path found: its steps one after another, a tone higher each, then a chime at its end)
  if (X.path && X.path.join() !== before) {
    const L = X.path.length - 1;
    for (let k = 0; k < L; k++) sfxAct('step', null, X.path[k + 1], { delay: 0.14 * k, force: true, pitch: Math.pow(2, 2 * k / 12), gain: 0.6 });
    sfxAct('ping', null, X.path[L], { delay: 0.14 * L + 0.05 });
  }
  if (X.path && fly) {
    const cen = X.path.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), n = X.path.length, m = v3.mul(cen, 1 / n);
    const spread = Math.max(...X.path.map(c => v3.len(v3.sub(cpos(c), m))));
    const [la, lo] = latLonOf(cen);
    flyTo(la, lo, clamp(1.2 + 3.0 * spread, 1.4, 3.6));
  }
}
function pathSteps(p) {
  const { sym, cProt, cPlace } = NET;
  return p.slice(0, -1).map((a, k) => {
    const b = p[k + 1];
    if (cProt[a] === cProt[b]) return { move: true, text: `<b>${esc(sym[cProt[a]])}</b> moves into the ${esc(placeShort(cPlace[b]))}`, sub: `${placeName(cPlace[a])} → ${placeName(cPlace[b])}`, a, b };
    const where = cPlace[a] === cPlace[b] ? `in the ${placeShort(cPlace[a])}` : `across ${placeShort(cPlace[a])} and ${placeShort(cPlace[b])}`;
    return { move: false, text: `<b>${esc(sym[cProt[a]])}</b> binds <b>${esc(sym[cProt[b]])}</b>`, sub: where, a, b };
  });
}
function renderPathResult() {
  const el = $('#presult');
  if (!el) return;
  if (X.pathErr) { el.innerHTML = `<p class="empty">${esc(X.pathErr)}</p>`; return; }
  if (!X.path) { el.innerHTML = '<p class="empty">Choose two proteins, or try one of the examples.</p>'; return; }
  const p = X.path, L = p.length - 1, steps = pathSteps(p), moves = steps.filter(s => s.move).length;
  const places = new Set(p.map(c => NET.cPlace[c]));
  el.innerHTML = `<div class="result teal">${L} ${L === 1 ? 'step' : 'steps'}</div>
    <p class="sub">${moves ? `${moves} of them ${moves === 1 ? 'a move' : 'moves'} between places. ` : ''}The path visits ${places.size} ${places.size === 1 ? 'place' : 'places'}.
    ${X.count > 1 ? `It is one of ${fmt(X.count)} equally short paths.` : 'It is the only path this short.'}</p>
    <ol class="hops teal">${steps.map(s => `<li><div>${s.text}<br><span>${esc(s.sub)}</span></div><span></span></li>`).join('')}</ol>`;
}
function placeCounts() {
  if (X.pc) return X.pc;
  const { NC, E, eu, ev, cPlace } = NET, rest = new Array(8).fill(0);
  const s = PLACES.map(() => ({ n: 0, inside: 0, across: 0, top: [] }));
  for (let c = 0; c < NC; c++) if (present(c, rest)) s[cPlace[c]].n++;
  for (let e = 0; e < E; e++) { const a = cPlace[eu[e]], b = cPlace[ev[e]]; if (a === b) s[a].inside++; else { s[a].across++; s[b].across++; } }
  const ord = Array.from({ length: NC }, (_, c) => c).sort((x, y) => NET.cDeg[y] - NET.cDeg[x]);
  for (const c of ord) { const t = s[cPlace[c]].top, sy = NET.sym[NET.cProt[c]]; if (t.length < 3 && !t.includes(sy)) t.push(sy); }
  return (X.pc = s);
}
function renderPlaces() {
  const s = placeCounts();
  $('#pane-places').innerHTML = `<h3>Places</h3>
    <p class="sub">The compartments of the model cell. Select one to isolate it and its interactions.</p>
    <ul class="legend places">${PLACES.map((pl, k) => `<li data-k="${k}" tabindex="0" role="button" aria-pressed="${X.iso === k}"><span class="sw" style="background:${placeCss(k)}"></span>${esc(pl[1])}<em>${fmt(s[k].n)} proteins</em>
      <small>${s[k].top.length ? `Hubs ${s[k].top.join(', ')}. ` : ''}${s[k].inside} interactions inside, ${s[k].across} across its boundary.</small></li>`).join('')}</ul>`;
  const toggle = li => {
    const k = +li.dataset.k;
    X.iso = X.iso === k ? -1 : k;
    if (X.iso >= 0) {
      setView('color', 'place');
      const cs = [];
      for (let c = 0; c < NET.NC; c++) if (NET.cPlace[c] === k) cs.push(c);
      const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen), m = v3.mul(cen, 1 / cs.length);
      const spread = Math.max(...cs.map(c => v3.len(v3.sub(cpos(c), m))));
      flyTo(la, lo, clamp(1.2 + 2.6 * spread, 1.3, 3.6));
    }
    renderPlaces();
  };
  $('#pane-places').querySelectorAll('[data-k]').forEach(li => {
    li.addEventListener('click', () => toggle(li));
    li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(li); } });
  });
}
function moveDelta(m) {
  const k = MV[m.key], prots = [...new Set([...m.travelers, ...m.fails].map(([f]) => NET.cProt[f]))];
  return prots.map(p => ({ p, ...ST.delta(p, k) }));
}
function renderMoves() {
  const pane = $('#pane-moves');
  if (!pane) return;
  pane.innerHTML = `<h3>Moves</h3><p class="sub">Proteins change place when the cell gets a signal, and in disease. Start a move and watch the network rewire.</p>
    <ul class="moves">${MOVES.map((m, k) => {
      const on = !!X.scen[k], d = moveDelta(m);
      return `<li class="${on ? 'on' : ''}"><div class="mh"><div><b>${esc(m.name)}</b>${m.disease ? '<span class="tag">disease</span>' : ''}<small>${esc(m.title)}</small></div>
        <button class="btn" type="button" data-k="${k}" aria-pressed="${on}">${on ? 'Undo' : m.disease ? 'Show' : 'Start'}</button></div>
        ${on ? `<p>${esc(m.text)}</p>${d.map(x => `<div class="delta"><b>${esc(NET.sym[x.p])}</b>${x.lost.length ? ` loses <span class="red">${x.lost.map(q => esc(NET.sym[q])).join(', ')}</span>` : ''}${x.lost.length && x.gained.length ? ',' : ''}${x.gained.length ? ` gains <span class="green">${x.gained.map(q => esc(NET.sym[q])).join(', ')}</span>` : ''}${!x.lost.length && !x.gained.length ? ' keeps its partners' : ''}</div>`).join('')}` : ''}</li>`;
    }).join('')}</ul>
    <div class="actions"><button class="btn" type="button" id="mvReset">Back to a resting cell</button></div>`;
  pane.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.k;
    setMove(k, !X.scen[k]);
    if (X.scen[k]) {
      const m = MOVES[k], cs = [...m.travelers.flat(), ...m.fails.flat(), ...m.cueCopies];
      const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen);
      flyTo(la, lo, 2.3);
    }
  }));
  $('#mvReset').addEventListener('click', () => MOVES.forEach((_, k) => setMove(k, false)));
}
function setBait(c, render = true) {
  X.bait = c;
  if (c >= 0) sfxAct('pulse', null, c, { pitch: 0.8 });   // (sound effects: the labelling bubble round a new bait)
  if (render) renderProx();
  updateExtraLabels();
  if (c >= 0) { const [la, lo] = latLonOf(cpos(c)); flyTo(la, lo, 1.25); }
}
// shared rooms: what everyone at the station sees alike: the tab, the view controls, the selected protein (and
// which copy), the path's two ends, the isolated place, the moves, the bait and its radius (the camera, the search
// box and the headset keyboard stay each person's own)
// shared rooms: the cell's view in a headset at a station (explore mode), which turns and sizes it in the room:
// shared (HOST.collab), so everyone there sees it alike; null while it flies somewhere (a pick, a view arriving)
function collabView() {
  if (APP.mode !== 'explore' || orbit.to) return null;
  const c = fromView(orbit.cur), r = (x, k) => Math.round(x * k) / k;
  return [r(c[0], 10), r((((c[1] + 180) % 360) + 360) % 360 - 180, 10), r(c[2], 100), r(c[3], 10), r(c[4], 10)];
}
// (the shape the hand-written story shared: [lat, lon, dist above the surface, tilt, heading]; the camera is a view here)
function collabSetView(v, now) {
  if (APP.mode !== 'explore' || !Array.isArray(v) || v.length !== 5 || !v.every(Number.isFinite)) return;
  if (v[2] < 0.35 || v[2] > 5) v = [v[0], v[1], clamp(v[2], 0.35, 5), v[3], v[4]];   // (the distance above the surface within the hand-written story's range)
  const c = orbit.cur, to = toView(v);
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  if (now) { orbit.cur = to; orbit.to = null; return; }   // someone else turning it: there at once (shared.js smooths it)
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: true });   // a short glide there
}
function collabState() {
  return { tab: X.tab, color: X.color, cell: X.cell, routes: X.routes, sel: X.sel, copy: X.selCopy,
    path: (X.path || X.pathErr) && X.pathEnds ? X.pathEnds.slice() : null, iso: X.iso, moves: X.scen.join(''), bait: X.bait, r: X.proxR };
}
// shows a shared state with the story's own setters (no camera flights), dependencies first; ignores what is not valid
function collabApply(v) {
  if (!v || typeof v !== 'object') return;
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x < hi, num = (x, lo, hi) => typeof x === 'number' && x >= lo && x <= hi;
  if (['place', 'multi', 'deg', 'plain'].includes(v.color) && X.color !== v.color) setView('color', v.color);
  if (['on', 'faint', 'off'].includes(v.cell) && X.cell !== v.cell) setView('cell', v.cell);
  if (num(v.routes, 0, 1.6) && X.routes !== v.routes) { X.routes = v.routes; $('#rta').value = v.routes; }
  if (num(v.r, 0.03, 0.16) && X.proxR !== v.r) { X.proxR = v.r; $('#pxr').value = v.r; renderProx(); }
  if (typeof v.moves === 'string' && /^[01]*$/.test(v.moves) && v.moves.length === MOVES.length)
    MOVES.forEach((_, j) => { const on = v.moves[j] === '1'; if (!!X.scen[j] !== on) setMove(j, on); });
  if (int(v.sel, -1, NET.P) && (v.sel < 0 || NET.pCopies[v.sel].includes(v.copy)) && (X.sel !== v.sel || (v.sel >= 0 && X.selCopy !== v.copy))) {
    selectProtein(v.sel, false, v.sel >= 0 ? v.copy : undefined);
    if (v.sel >= 0 && document.activeElement !== $('#q')) $('#q').value = NET.sym[v.sel];
  }
  const pe = v.path, cur = collabState().path;
  if (pe === null && cur) xrClearPath();
  else if (Array.isArray(pe) && pe.length === 2 && pe.every(x => int(x, -1, NET.P)) && !(cur && cur[0] === pe[0] && cur[1] === pe[1])) {
    XR.pf = pe[0]; XR.pt = pe[1]; XR.pick = 'to';
    if (pe[0] >= 0) $('#pf').value = NET.sym[pe[0]];
    if (pe[1] >= 0) $('#pt').value = NET.sym[pe[1]];
    runPath(pe[0], pe[1], false);
  }
  // the bait before the tab: opening Proximity without one picks one (and flies there)
  if (int(v.bait, -1, NET.NC) && X.bait !== v.bait) { X.bait = v.bait; renderProx(); updateExtraLabels(); }
  if (TABS.some(([k]) => k === v.tab) && X.tab !== v.tab) showTab(v.tab);
  if (int(v.iso, -1, PLACES.length) && X.iso !== v.iso) { X.iso = v.iso; renderPlaces(); }
}
function proxTagged() {
  const b = X.bait, out = [];
  if (b < 0) return out;
  const bp = NET.partners[NET.cProt[b]];
  for (let c = 0; c < NET.NC; c++) {
    if (c === b || !isThere(c)) continue;
    const d = v3.len(v3.sub(cpos(c), cpos(b)));
    if (d < X.proxR) out.push({ c, d, partner: bp.has(NET.cProt[c]), same: NET.cProt[c] === NET.cProt[b] });
  }
  return out.sort((x, y) => x.d - y.d);
}
function renderProx() {
  const pane = $('#pane-prox');
  if (!pane) return;
  if (!pane.dataset.built) {
    pane.dataset.built = 1;
    pane.innerHTML = `<h3>Proximity labelling</h3>
      <p class="sub">An enzyme fused to a bait protein tags every protein nearby. Pick a bait, then change how far the tags reach.</p>
      <div class="quick" id="pxq">${PROX_PRESETS.map(s => `<button type="button" data-c="${s}">${s} ${esc(placeShort(NET.cPlace[CP(s)]))}</button>`).join('')}</div>
      <label for="pxr" class="caption" style="display:block;margin-top:14px">Labelling radius</label>
      <input type="range" id="pxr" min="0.03" max="0.16" step="0.005" value="${X.proxR}" style="accent-color:var(--green)">
      <div id="pxres"></div>
      <p class="caption" style="margin-top:12px">Real labelling reaches about ten nanometres; the model draws it far larger.</p>`;
    $('#pxq').addEventListener('click', ev => { const b = ev.target.closest('[data-c]'); if (b) setBait(CP(b.dataset.c)); });
    $('#pxr').addEventListener('input', ev => { X.proxR = +ev.target.value; renderProx(); });
  }
  const el = $('#pxres');
  if (X.bait < 0) { el.innerHTML = '<p class="empty">Pick a bait above, or select a protein and press Tag its neighbours.</p>'; return; }
  const b = X.bait, t = proxTagged(), part = t.filter(x => x.partner).length;
  el.innerHTML = `<div class="result green">${t.length}</div><p class="sub">proteins tagged around <b>${esc(NET.sym[NET.cProt[b]])}</b> in the ${esc(placeShort(NET.cPlace[b]))}. ${!t.length ? 'Make the radius larger.' : part === t.length ? (part === 1 ? 'It binds the bait directly.' : 'All of them bind it directly.') : part ? `${part} of them bind it directly; the others are neighbours.` : 'None of them binds it directly: they are neighbours.'}</p>
    <ul class="prox-list">${t.slice(0, 40).map(x => `<li class="${x.partner ? 'pt' : ''}"><b>${esc(NET.sym[NET.cProt[x.c]])}</b><span>${esc(placeShort(NET.cPlace[x.c]))}</span></li>`).join('')}</ul>
    ${t.length > 40 ? `<p class="caption">and ${t.length - 40} more</p>` : ''}<p class="caption"><span class="teal">Teal</span>: direct partners of the bait.</p>`;
}
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  const add = (i, html, cls) => {
    const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '';
    LBL.extra.push({ kind: 'extra', el, set: 'cell', at: cpos(i), o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls] });
  };
  const { sym, cProt, cPlace } = NET;
  if (X.path && X.tab === 'path') X.path.forEach((c, k) => { if (k === 0 || cProt[c] !== cProt[X.path[k - 1]]) add(c, `<b>${sym[cProt[c]]}</b>${esc(placeShort(cPlace[c]))}`, 'tl'); });
  if (X.tab === 'prox' && X.bait >= 0) add(X.bait, `<b>${sym[cProt[X.bait]]}</b>bait`, 'grn');
  if (X.sel >= 0 && !(X.path && X.tab === 'path' && X.path.some(c => cProt[c] === X.sel)))
    NET.pCopies[X.sel].forEach(c => { if (isThere(c)) add(c, `<b>${sym[X.sel]}</b>${esc(placeShort(cPlace[c]))}`, 'cyn'); });
}
// a tab picked by hand (the headset's keyboard closes)
function pickTab(k) { XR.kbd.open = false; showTab(k); }

// ------------------------------------------------------- cell interaction --
const M4 = new THREE.Matrix4();
function pickCopy(mx, my) {
  const cam = GL.camera, e = M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  const w = window.innerWidth, h = window.innerHeight;
  let best = -1, bd = 196;
  for (let c = 0; c < NET.NC; c++) {
    if (!isThere(c) || (X.iso >= 0 && NET.cPlace[c] !== X.iso)) continue;
    const x = POS[3 * c], y = POS[3 * c + 1], z = POS[3 * c + 2];
    const W = e[3] * x + e[7] * y + e[11] * z + e[15];
    if (W <= 0) continue;
    const sx = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / W * 0.5 + 0.5) * w, sy = (-(e[1] * x + e[5] * y + e[9] * z + e[13]) / W * 0.5 + 0.5) * h;
    const d2 = (sx - mx) ** 2 + (sy - my) ** 2 - 40 * Math.sqrt(NET.cDeg[c] / NET.maxCDeg) - W * 2;
    if (d2 < bd) { bd = d2; best = c; }
  }
  return best;
}
function clickCopy(c) {
  if (X.tab === 'prox') { setBait(c); return; }
  $('#q').value = NET.sym[NET.cProt[c]];
  selectProtein(NET.cProt[c], true, c);
}
// fly the explore camera to look at [lat, lon] from dist above the cell's surface
function flyTo(lat, lon, dist) {
  const c = orbit.cur, to = toView([clamp(lat * 0.85, -70, 75), lon, dist]);
  orbit.from = c.slice();
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  orbit.to = to;
  orbit.t0 = performance.now(); orbit.fast = false;
}
// (the distance above the surface eases on a log scale, the rest evenly)
function orbitStep(now) {
  if (!orbit.to) return;
  const x = smooth((now - orbit.t0) / ((orbit.fast ? 0.25 : orbit.dur) * 1000)), f = orbit.from, t = orbit.to;   // fast: a view from the room
  orbit.cur = f.map((v, k) => (k === 2 ? 1 + Math.exp(Math.log(Math.max(v - 1, 1e-3)) + (Math.log(Math.max(t[k] - 1, 1e-3)) - Math.log(Math.max(v - 1, 1e-3))) * x) : v + (t[k] - v) * x));
  if (x >= 1) { orbit.to = null; orbit.fast = false; }
}
// the explore camera's distance above the cell's surface, times f (within 0.35 and 5, as the hand-written story's)
const orbitZoom = f => { orbit.cur[2] = 1 + clamp((orbit.cur[2] - 1) * f, 0.35, 5); };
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
      if (down && down.moved) {
        const k = 0.2 * (orbit.cur[2] - 1 + 0.35) / 3.4;
        orbit.to = null;
        orbit.cur[0] -= dx * k; orbit.cur[1] = clamp(orbit.cur[1] + dy * k, -80, 80);
      }
      tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    const c = pickCopy(ev.clientX, ev.clientY);
    cv.style.cursor = c >= 0 ? 'pointer' : 'grab';
    if (c >= 0) {
      const p = NET.cProt[c];
      tip.innerHTML = `<b>${esc(NET.sym[p])}</b>${esc(NET.role[p])}, ${esc(placeShort(NET.cPlace[c]))}`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
      tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') {
      const c = pickCopy(ev.clientX, ev.clientY);
      if (c >= 0) clickCopy(c);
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
// ---------------------------------------------------------- explore glue --
// ---------------------------------------------------------- the headset --
// What a ray points at (pickWith: a THREE.Raycaster in world coordinates): a protein's copy, as { copy }, or null;
// where it is in the set's frame (pickPos); its tip (pickText); and a press on it (choosePick: in the Paths tab it
// fills the highlighted end, From then To; elsewhere it picks the protein, or the bait in the Proximity tab)
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const c = GL.sets.cell.pick(rc, X.iso);
  return c >= 0 ? { copy: c } : null;
}
const _pickP = [0, 0, 0], pickPos = p => (p ? (_pickP[0] = POS[3 * p.copy], _pickP[1] = POS[3 * p.copy + 1], _pickP[2] = POS[3 * p.copy + 2], _pickP) : null);   // (one kept array: read at once)
const pickText = p => { const q = NET.cProt[p.copy]; return [NET.sym[q], `${NET.role[q]}, ${placeShort(NET.cPlace[p.copy])}`]; };
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (X.tab === 'path') { xrSetPathEnd(NET.cProt[p.copy]); return; }
  clickCopy(p.copy);
}
// what a pick reads besides the ray: the place shown alone and the moves (which copies are there: pickMemo)
function pickSig(out) { out.push(X.iso); for (let k = 0; k < MOVES.length; k++) out.push(XS['cell_s' + k]); }
// in the Paths tab, clicks in the cell fill the highlighted end (From, then To)
function xrSetPathEnd(p) {
  if (XR.pick === 'to') { XR.pt = p; $('#pt').value = NET.sym[p]; }
  else { XR.pf = p; $('#pf').value = NET.sym[p]; XR.pick = 'to'; }
  if (XR.pf >= 0 && XR.pt >= 0) runPath(XR.pf, XR.pt);
}
function xrPathPreset(s, t) {
  XR.pf = s; XR.pt = t; XR.pick = 'to';
  $('#pf').value = NET.sym[s]; $('#pt').value = NET.sym[t];
  runPath(s, t);
}
function xrClearPath() {
  X.path = null; X.pathErr = null; X.count = 0;
  setFocus(null); setHighlight('xpath', null);
  renderPathResult(); updateExtraLabels();
}
function xrPickSuggestion(p) {
  XR.kbd.open = false; XR.kbd.q = '';
  if (X.tab === 'path') xrSetPathEnd(p);
  else { $('#q').value = NET.sym[p]; showTab('protein'); selectProtein(p); }
}
function proteinInfo(p) {
  const k = p + '|' + scenNow().map(v => (v > 0.5 ? 1 : 0)).join('');
  if (XR.aiKey === k) return XR.ai;
  XR.aiKey = k; XR.ai = { reach: reachInfo(p), groups: partnersByPlace(p) };
  return XR.ai;
}
