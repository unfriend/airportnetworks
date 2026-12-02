// ================================================================ EXPLORE ==
// Explore mode: the cell and five tabs (Protein, Paths, Hubs, Modules, Knockouts), the hand-written story's panes and
// their headset twins (draw*Pane, e6_panels.js); what the panes pick reaches the cell through its params (exploreStep),
// the path and the knockouts through the model's attributes (setPathAttribute, setClosedAttributes)
const X = { scene: 'cell', ctl: {}, t0: 0, color: 'plain', pillars: 'off', routes: 0.65, sel: -1, path: null, count: 0, iso: -1,
  closeMode: 'btw', closeK: 0, manual: new Set(), tab: 'airport', hubsBy: 'deg' };
// explore mode's params (the set's, eased towards what the panes ask: exploreStep), filled from DEF as the story is written
//#use XS
// the explore camera, a view [az, el, dist, tx, ty, tz] (the engine's): the hand-written story's [lat 26, lon -55, 3.5 above
// the surface] (toView, e3_story.js)
const orbit = { cur: [35, 26, 4.5, 0, 0, 0], from: null, to: null, t0: 0, dur: 1.4 };
const PERM = permutation(7);
let removed = new Uint8Array(NET.N);
const commColor = k => 'rgb(' + COMM_COLORS[k].map(v => Math.round(v * 255)).join(',') + ')';
const anyRemoved = () => removed.some(x => x);
// the cell has no controls of its own (the panes and the bar below are the story's): the engine's frame asks for its view
// by them all the same (viewCam: none, so its default)
//#use ctlsOf ctlValue ctlOf
const CAM_ALIAS = {}, API = {};
//#use camFor viewCam api NEXT


function exploreStep(dt) {
  const k = 1 - Math.exp(-dt * 5);
  const tg = { cell_wdeg: X.color === 'deg' ? 1 : 0, cell_wbtw: X.color === 'btw' ? 1 : 0, cell_wcomm: X.color === 'comm' ? 1 : 0,
    cell_degh: X.pillars === 'deg' ? 1 : 0, cell_btwh: X.pillars === 'btw' ? 1 : 0,
    cell_route_a: X.routes * (X.path && X.tab === 'path' ? 0.3 : 1), cell_focus: X.path && X.tab === 'path' ? 1 : 0,
    cell_rnd: 0, cell_tgt: 0 };
  for (const n in tg) XS[n] = Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;   // (snapped at the end: pickMemo's key)
  if (X.path) XS.cell_path = Math.min(X.path.length - 1, XS.cell_path + dt * 1.4);
  XS.cell_selp = Math.min(1, XS.cell_selp + dt * 0.7);
  // what the panes pick, as the set's own params (they never ease)
  XS.cell_a = 1; XS.cell_x = 1; XS.cell_iso = X.iso; XS.cell_sel = X.sel;
  return XS;
}
// ------------------------------------------------------------- search box --
function matches(q, limit) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const res = [];
  for (const i of NET.degOrd) {
    const c = NET.code[i].toLowerCase(), ci = NET.city[i].toLowerCase();
    let s = -1;
    if (c === q) s = 0; else if (c.startsWith(q)) s = 1; else if (ci.startsWith(q)) s = 2;
    else if (ci.includes(q) || NET.name[i].toLowerCase().includes(q) || NET.country[i].toLowerCase().startsWith(q)) s = 3;
    if (s >= 0) res.push([s, i]);
  }
  return res.sort((a, b) => a[0] - b[0]).slice(0, limit || 8).map(r => r[1]);
}
const findAirport = s => { const m = matches(s, 1); return m.length ? m[0] : -1; };
function attachSuggest(input, list, onPick) {
  let items = [], hi = -1;
  const close = () => { list.classList.remove('on'); input.setAttribute('aria-expanded', 'false'); hi = -1; };
  const render = () => {
    const q = input.value;
    items = /\s(to|-|–|>)\s/i.test(q) ? [] : matches(q, 8);
    if (!items.length) { close(); return; }
    list.innerHTML = items.map((i, k) => `<li role="option" data-i="${i}" aria-selected="${k === hi}"><b>${esc(NET.code[i])}</b><span>${esc(NET.city[i])}, ${esc(NET.country[i])}</span><em>${NET.deg[i]} partners</em></li>`).join('');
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
    const s = findAirport(parts[0]), t = findAirport(parts[1]);
    showTab('path');
    $('#pf').value = s >= 0 ? NET.code[s] : parts[0]; $('#pt').value = t >= 0 ? NET.code[t] : parts[1];
    runPath(s, t);
  } else {
    const i = findAirport(q);
    if (i >= 0) { showTab('airport'); selectAirport(i); } else renderAirport(-2, q);
  }
}
// ------------------------------------------------------------------ panes --
// the tabs (their keys are those the hand-written story shared: collabState)
const TABS = [['airport', 'Protein'], ['path', 'Paths'], ['hubs', 'Hubs'], ['communities', 'Modules'], ['closures', 'Knockouts']];
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="search"><input id="q" type="search" placeholder="Search a protein, or type TP53 to BRCA1" autocomplete="off" spellcheck="false" aria-label="Search proteins or a path" role="combobox" aria-expanded="false" aria-controls="qs"><ul class="sugg" id="qs" role="listbox"></ul></div>
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === 'airport'}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane${k === 'airport' ? ' on' : ''}" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  attachSuggest($('#q'), $('#qs'), (i, text) => {
    if (i !== null && i !== undefined) { $('#q').value = NET.code[i]; showTab('airport'); selectAirport(i); } else runQuery(text);
  });
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  $('#pane-path').innerHTML = `
    <h3>Shortest paths</h3><p class="sub">Fewest interaction steps between two proteins. Knocked-out proteins are avoided.</p>
    <div class="row"><div class="field"><label for="pf">From</label><input id="pf" autocomplete="off" spellcheck="false"><ul class="sugg" id="pfs"></ul></div>
    <div class="field"><label for="pt">To</label><input id="pt" autocomplete="off" spellcheck="false"><ul class="sugg" id="pts"></ul></div></div>
    <div class="actions"><button class="btn primary" type="button" id="pgo">Find shortest path</button>
    <button class="btn" type="button" data-pre="BACE1 BRCA1">BACE1 to BRCA1</button><button class="btn" type="button" data-pre="ORC6 TNF">Most remote pair</button>
    <button class="btn" type="button" id="prand">Random pair</button></div><div id="presult"></div>`;
  const pickField = id => (i, text) => { const v = i !== null && i !== undefined ? i : findAirport(text); if (v >= 0) $(id).value = NET.code[v]; };
  attachSuggest($('#pf'), $('#pfs'), pickField('#pf'));
  attachSuggest($('#pt'), $('#pts'), pickField('#pt'));
  $('#pgo').addEventListener('click', () => runPath(findAirport($('#pf').value), findAirport($('#pt').value)));
  $('#pane-path').querySelectorAll('[data-pre]').forEach(b => b.addEventListener('click', () => {
    const [s, t] = b.dataset.pre.split(' ');
    $('#pf').value = s; $('#pt').value = t; runPath(A(s), A(t));
  }));
  $('#prand').addEventListener('click', () => {
    const r = Math.random, s = Math.floor(r() * NET.N), t = Math.floor(r() * NET.N);
    $('#pf').value = NET.code[s]; $('#pt').value = NET.code[t]; runPath(s, t);
  });
  renderAirport(-1); renderHubs(); renderCommunities(); renderClosures(); renderPathResult();

  // view controls in the bottom bar
  const seg = (name, opts) => `<div class="seg" data-ctl="${name}" role="group" aria-label="${name}">${opts.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X[name] === v}">${n}</button>`).join('')}</div>`;
  $('#viewctl').innerHTML = `
    <div class="grp"><span>Color</span>${seg('color', [['plain', 'Plain'], ['deg', 'Partners'], ['btw', 'Betweenness'], ['comm', 'Module']])}</div>
    <div class="grp"><span>Pillars</span>${seg('pillars', [['off', 'Off'], ['deg', 'Partners'], ['btw', 'Betweenness']])}</div>
    <div class="grp opt"><span>Interaction lines</span><input type="range" id="rta" min="0" max="1.6" step="0.05" value="${X.routes}" aria-label="Interaction line brightness"></div>`;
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
  if (k === 'hubs' && X.pillars === 'off') { setView('pillars', X.hubsBy); setView('color', X.hubsBy); }
  if (k === 'communities') setView('color', 'comm');
  if (k === 'closures') { renderClosures(true); if (X.color === 'comm') setView('color', 'plain'); }
  if (k !== 'communities' && X.iso >= 0) { X.iso = -1; renderCommunities(); }
  updateExtraLabels();
}
function renderAirport(i, q) {
  const pane = $('#pane-airport');
  if (i < 0) {
    pane.innerHTML = `${i === -2 ? `<p class="empty">No protein matches “${esc(q)}”. Try a gene symbol like TP53, or a name like insulin.</p>` : '<p class="empty">Search above, or click any protein in the cell, to see its partners, rank and reach.</p>'}
      <div class="quick">${['TP53', 'BRCA1', 'EGFR', 'CTNNB1', 'APP', 'PSMA3'].map(c => `<button type="button" data-c="${c}">${c} ${esc(NET.city[A(c)])}</button>`).join('')}</div>`;
    pane.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => selectAirport(A(b.dataset.c))));
    return;
  }
  const { code, name, city, country, deg, btw, comm } = NET;
  const { dist, order, n } = bfs(i, anyRemoved() ? removed : null);
  let sum = 0, far = i;
  for (let q2 = 1; q2 < n; q2++) { const v = order[q2]; sum += dist[v]; if (dist[v] > dist[far] || (dist[v] === dist[far] && deg[v] > deg[far])) far = v; }
  const nb = Array.from(NET.adj.slice(NET.adjS[i], NET.adjS[i + 1])).sort((a, b) => deg[b] - deg[a]);
  const closed = removed[i];
  pane.innerHTML = `<h3>${esc(code[i])} ${esc(name[i])}</h3><p class="sub">${esc(city[i])}, ${esc(country[i])}</p>
    <dl class="stats">
      <dt>Partners</dt><dd>${deg[i]}<small>degree, rank ${fmt(NET.degRank[i])} of ${fmt(NET.N)}</small></dd>
      <dt>Betweenness</dt><dd>${(btw[i] * 100).toFixed(2)}%<small>of shortest paths between other proteins pass through, rank ${fmt(NET.btwRank[i])}</small></dd>
      <dt>Module</dt><dd><span class="sw" style="display:inline-block;vertical-align:-1px;margin-right:6px;background:${commColor(comm[i])}"></span>${COMM_NAMES[comm[i]]}</dd>
      <dt>Reach</dt><dd>${closed ? 'Knocked out' : n > 1 ? `${(sum / (n - 1)).toFixed(2)} steps on average to ${fmt(n - 1)} proteins<small>farthest: ${dist[far]} steps, to ${esc(code[far])} ${esc(city[far])}</small>` : 'No connections'}</dd>
    </dl>
    <div class="actions"><button class="btn" type="button" id="aPath">Find a path from here</button>
    <button class="btn" type="button" id="aClose">${closed && X.manual.has(i) ? 'Restore this protein' : 'Knock out this protein'}</button></div>
    <p class="caption">Binds ${deg[i]} proteins, biggest hubs first</p>
    <div class="chips">${nb.slice(0, 48).map(j => `<button type="button" data-i="${j}" title="${esc(city[j])}">${esc(code[j])}</button>`).join('')}${nb.length > 48 ? `<span class="caption">and ${nb.length - 48} more</span>` : ''}</div>`;
  pane.querySelector('.chips').addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) selectAirport(+b.dataset.i); });
  $('#aPath').addEventListener('click', () => { $('#pf').value = code[i]; $('#pt').value = ''; showTab('path'); $('#pt').focus(); });
  $('#aClose').addEventListener('click', () => {
    if (X.manual.has(i)) X.manual.delete(i); else X.manual.add(i);
    updateClosures(); renderAirport(i);
  });
}
function selectAirport(i, fly = true) {
  X.sel = i;
  if (i >= 0) {
    if (fly) sfxAct('pick', null, i);   // (sound effects: a protein picked)
    const nb = Array.from(NET.adj.slice(NET.adjS[i], NET.adjS[i + 1])).filter(j => !removed[j] && !removed[i]);
    setHighlight('sel', nb.map(j => [i, j]), [0.30, 0.88, 1.0], { radius: 0.0015, spread: 0.5, seed: i + 1 });
    XS.cell_selp = 0;
    if (fly) flyTo(NET.lat[i], NET.lon[i], Math.min(Math.max(orbit.cur[2] - 1, 1.6), 2.6));   // (flyTo takes the height above the surface; orbit.cur[2] is from the middle)
    if (fly && X.tab !== 'airport' && X.tab !== 'path') showTab('airport');
  } else setHighlight('sel', null);
  renderAirport(i);
  if (X.tab === 'hubs') renderHubs();
  updateExtraLabels();
}
function runPath(s, t) {
  const before = X.path ? X.path.join() : '';
  X.pathErr = null;
  if (s < 0 || t < 0) X.pathErr = 'Pick two proteins from the suggestions, for example TP53 and BRCA1.';
  else if (s === t) X.pathErr = 'Pick two different proteins.';
  const res = X.pathErr ? null : bestPath(s, t, anyRemoved() ? removed : null);
  if (!X.pathErr && !res) X.pathErr = removed[s] || removed[t] ? 'One of these proteins is knocked out. Restore it in Knockouts.' : 'No path connects these proteins' + (anyRemoved() ? ' with the current knockouts.' : '.');
  X.path = res ? res.path : null; X.count = res ? res.count : 0; X.pathEnds = [s, t];
  XS.cell_path = 0;
  if (APP.mode === 'explore') setPathAttribute(X.path); // the story shows its own (enterExplore sets this one)
  setHighlight('xpath', X.path ? X.path.slice(0, -1).map((p, k) => [p, X.path[k + 1]]) : null, [1.0, 0.35, 0.86],
    { radius: 0.0034, hops: X.path ? X.path.slice(0, -1).map((_, k) => k + 1) : null });
  renderPathResult(); updateExtraLabels();
  // (sound effects: a new path found: its steps one after another, a tone higher each, then a chime at its end)
  if (X.path && X.path.join() !== before) {
    const L = X.path.length - 1;
    for (let k = 0; k < L; k++) sfxAct('step', null, X.path[k + 1], { delay: 0.14 * k, force: true, pitch: Math.pow(2, 2 * k / 12), gain: 0.6 });
    sfxAct('ping', null, X.path[L], { delay: 0.14 * L + 0.05 });
  }
  if (X.path) {
    const c = [0, 0, 0];
    X.path.forEach(i => { for (let k = 0; k < 3; k++) c[k] += NET.P[3 * i + k]; });
    const n = Math.hypot(...c) || 1, u = c.map(x => x / n);
    let spread = 0;
    X.path.forEach(i => { spread = Math.max(spread, Math.acos(clamp(u[0] * NET.P[3 * i] + u[1] * NET.P[3 * i + 1] + u[2] * NET.P[3 * i + 2], -1, 1))); });
    flyTo(Math.asin(clamp(u[1], -1, 1)) / D2R, Math.atan2(-u[2], u[0]) / D2R, clamp(0.9 + 3.2 * Math.sin(Math.min(spread, 1.5)), 1.4, 3.6));
  }
}
function renderPathResult() {
  const el = $('#presult');
  if (!el) return;
  if (X.pathErr) { el.innerHTML = `<p class="empty">${esc(X.pathErr)}</p>`; return; }
  if (!X.path) { el.innerHTML = '<p class="empty">Choose two proteins, or try one of the examples.</p>'; return; }
  const p = X.path, L = p.length - 1, { code, city } = NET;
  el.innerHTML = `<div class="result magenta">${L} ${L === 1 ? 'step' : 'steps'}</div>
    <p class="sub">From ${esc(code[p[0]])} to ${esc(code[p[L]])} through ${L - 1} ${L === 2 ? 'protein' : 'proteins'} in between.
    ${X.count > 1 ? `It is one of ${fmt(X.count)} equally short paths.` : 'It is the only path this short.'}</p>
    <ol class="hops">${p.slice(0, -1).map((a, k) => `<li><div><b>${esc(code[a])}</b> binds <b>${esc(code[p[k + 1]])}</b><br><span>${esc(city[a])} · ${esc(city[p[k + 1]])}</span></div><span></span></li>`).join('')}</ol>`;
}
function degBarsHTML(hl) {
  const bins = [[1, 1], [2, 2], [3, 4], [5, 8], [9, 16], [17, 32], [33, 64], [65, 128], [129, 256]];
  const counts = bins.map(([lo, hi]) => Array.from(NET.deg).filter(d => d >= lo && d <= hi).length), mx = Math.max(...counts);
  return `<div class="bars">${bins.map(([lo, hi], k) => `<div class="bar${hl >= lo && hl <= hi ? ' hl' : ''}"><span class="v">${fmt(counts[k])}</span>
    <div class="fill" style="height:${(100 * counts[k] / mx).toFixed(1)}%;background:${hl >= lo && hl <= hi ? 'var(--cyan)' : 'var(--amber)'};opacity:${hl >= lo && hl <= hi ? 1 : 0.75}"></div>
    <span class="k">${lo === hi ? lo : k === 8 ? lo + '+' : lo + '–' + hi}</span></div>`).join('')}</div>`;
}
function renderHubs() {
  const by = X.hubsBy, ord = by === 'deg' ? NET.degOrd : NET.btwOrd, { code, city, deg, btw } = NET;
  const top = NET.degOrd.slice(0, 10).reduce((s, i) => s + deg[i], 0) / (2 * NET.E);
  $('#pane-hubs').innerHTML = `<h3>Hubs</h3>
    <p class="sub">The 10 biggest hubs (4% of these proteins) hold ${Math.round(top * 100)}% of all interaction ends.</p>
    <div class="seg" role="group" aria-label="Rank by" style="margin-bottom:12px"><button type="button" data-by="deg" aria-pressed="${by === 'deg'}">Most partners</button><button type="button" data-by="btw" aria-pressed="${by === 'btw'}">Highest betweenness</button></div>
    <ol class="rank">${ord.slice(0, 15).map((i, k) => `<li data-i="${i}"><i>${k + 1}</i><b>${esc(code[i])}</b><span>${esc(city[i])}</span><em>${by === 'deg' ? deg[i] : (btw[i] * 100).toFixed(2) + '%'}</em></li>`).join('')}</ol>
    <p class="caption" style="margin-top:18px">Proteins by number of partners${X.sel >= 0 ? `, with ${esc(code[X.sel])} marked` : ''}</p>${degBarsHTML(X.sel >= 0 ? deg[X.sel] : -1)}`;
  $('#pane-hubs').querySelectorAll('[data-by]').forEach(b => b.addEventListener('click', () => {
    X.hubsBy = b.dataset.by; setView('pillars', X.hubsBy); setView('color', X.hubsBy); renderHubs();
  }));
  $('#pane-hubs').querySelector('.rank').addEventListener('click', ev => { const li = ev.target.closest('[data-i]'); if (li) { selectAirport(+li.dataset.i); showTab('hubs'); } });
}
function renderCommunities() {
  if (!X.commStats) {
    const s = COMM_NAMES.map(() => ({ n: 0, inside: 0, touch: 0, hubs: [] }));
    for (let i = 0; i < NET.N; i++) s[NET.comm[i]].n++;
    for (let e = 0; e < NET.E; e++) {
      const a = NET.comm[NET.eu[e]], b = NET.comm[NET.ev[e]];
      s[a].touch++; if (a !== b) s[b].touch++; else s[a].inside++;
    }
    NET.degOrd.forEach(i => { const h = s[NET.comm[i]].hubs; if (h.length < 3) h.push(NET.code[i]); });
    X.commStats = s;
  }
  const s = X.commStats;
  $('#pane-communities').innerHTML = `<h3>Modules</h3>
    <p class="sub">Louvain found ${STATS.nComm} modules (modularity ${STATS.q.toFixed(2)}). Select one to isolate it in the cell.</p>
    <ul class="legend comm">${COMM_NAMES.map((n, k) => `<li data-c="${k}" tabindex="0" role="button" aria-pressed="${X.iso === k}"><span class="sw" style="background:${commColor(k)}"></span>${n}<em>${fmt(s[k].n)} proteins</em>
      <small>${`Hubs ${s[k].hubs.join(', ')}. ${Math.round(100 * s[k].inside / s[k].touch)}% of its interactions stay inside.`}</small></li>`).join('')}</ul>`;
  const toggle = li => { const k = +li.dataset.c; X.iso = X.iso === k ? -1 : k; if (X.iso >= 0) sfxAct('grow', null, null, { dur: 1.5, pitch: 0.7 }); setView('color', 'comm'); renderCommunities(); };
  $('#pane-communities').querySelectorAll('[data-c]').forEach(li => {
    li.addEventListener('click', () => toggle(li));
    li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(li); } });
  });
}
function curveData() {
  if (X.curve) return X.curve;
  const ks = [], tgt = [], deg = [], rnd = [];
  const perms = [PERM, permutation(11), permutation(12), permutation(13)];
  for (let k = 0; k <= 60; k += 2) {
    const m = new Uint8Array(NET.N), m2 = new Uint8Array(NET.N);
    for (let j = 0; j < k; j++) { m[NET.btwOrd[j]] = 1; m2[NET.degOrd[j]] = 1; }
    let r = 0;
    for (const p of perms) { const m3 = new Uint8Array(NET.N); for (let j = 0; j < k; j++) m3[p[j]] = 1; r += connectivity(m3).pairs; }
    ks.push(k); tgt.push(connectivity(m).pairs); deg.push(connectivity(m2).pairs); rnd.push(r / perms.length);
  }
  return (X.curve = { ks, tgt, deg, rnd });
}
function renderClosures(withCurve) {
  const pane = $('#pane-closures');
  if (!pane.dataset.built) {
    pane.dataset.built = 1;
    pane.innerHTML = `<h3>Knockouts</h3><p class="sub">Knock out proteins and see how much of the network still hangs together.</p>
      <div class="seg" role="group" aria-label="Which proteins go first" style="margin-bottom:14px">
        <button type="button" data-m="btw" aria-pressed="true">Most central first</button><button type="button" data-m="deg" aria-pressed="false">Most partners first</button><button type="button" data-m="rnd" aria-pressed="false">Random</button></div>
      <label for="kslider" class="caption" style="display:block">Proteins knocked out: <b id="kval">0</b></label>
      <input type="range" id="kslider" min="0" max="60" step="1" value="0">
      <div class="result" id="cres"></div><p class="sub">of protein pairs can still reach each other</p>
      <dl class="stats"><dt>Largest group</dt><dd id="clcc"></dd><dt>Interactions lost</dt><dd id="clost"></dd></dl>
      <svg class="curve" id="curve" viewBox="0 0 300 150" preserveAspectRatio="none" role="img" aria-label="Connected pairs as proteins are knocked out"></svg>
      <p class="caption"><span class="red">Most central first</span>, <span class="amber">most partners first</span> and <span class="green">random</span>, up to 60 knockouts.</p>
      <p class="caption">Knocked out by hand:</p><div class="closed" id="manual"></div>
      <div class="actions"><button class="btn" type="button" id="reopen">Restore all proteins</button></div>`;
    pane.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
      X.closeMode = b.dataset.m; pane.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); updateClosures();
    }));
    $('#kslider').addEventListener('input', ev => { X.closeK = +ev.target.value; updateClosures(); });
    $('#reopen').addEventListener('click', () => { X.closeK = 0; X.manual.clear(); $('#kslider').value = 0; updateClosures(); });
    $('#manual').addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) { X.manual.delete(+b.dataset.i); updateClosures(); } });
  }
  const r = connectivity(removed);
  $('#kval').textContent = X.closeK + (X.manual.size ? ` plus ${X.manual.size} by hand` : '');
  $('#cres').textContent = (r.pairs * 100).toFixed(1) + '%';
  $('#cres').className = 'result ' + (r.pairs > 0.9 ? 'green' : r.pairs > 0.7 ? 'amber' : 'red');
  $('#clcc').innerHTML = `${(r.lcc * 100).toFixed(1)}%<small>of proteins in one connected piece</small>`;
  $('#clost').innerHTML = `${fmt(r.lost)}<small>of ${fmt(NET.E)}</small>`;
  $('#manual').innerHTML = X.manual.size ? Array.from(X.manual).map(i => `<button type="button" data-i="${i}" aria-label="Restore ${esc(NET.code[i])}">${esc(NET.code[i])} ✕</button>`).join('') : '<span class="caption">none yet. Use Knock out this protein on any protein.</span>';
  if (withCurve || X.curve) {
    const cd = curveData(), y = v => (150 - v * 140).toFixed(1), xk = k => (k / 60 * 300).toFixed(1);
    const line = (arr, col) => `<polyline fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" points="${cd.ks.map((k, j) => xk(k) + ',' + y(arr[j])).join(' ')}"/>`;
    const k = Math.min(60, X.closeK);
    $('#curve').innerHTML = `<line x1="0" x2="300" y1="${y(0.5)}" y2="${y(0.5)}" stroke="var(--line)" vector-effect="non-scaling-stroke"/>
      ${line(cd.rnd, 'var(--green)')}${line(cd.deg, 'var(--amber)')}${line(cd.tgt, 'var(--red)')}
      <line x1="${xk(k)}" x2="${xk(k)}" y1="0" y2="150" stroke="var(--ink)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`;
  }
}
function updateClosures() {
  const n0 = removed.reduce((n, x) => n + x, 0);
  removed = new Uint8Array(NET.N);
  const ord = X.closeMode === 'btw' ? NET.btwOrd : X.closeMode === 'deg' ? NET.degOrd : PERM;
  for (let k = 0; k < X.closeK; k++) removed[ord[k]] = 1;
  X.manual.forEach(i => { removed[i] = 1; });
  // (sound effects: proteins knocked out, or restored)
  const n1 = removed.reduce((n, x) => n + x, 0);
  if (n1 > n0) sfxAct('knock'); else if (n1 < n0) sfxAct('rise', null, null, { dur: 1 });
  if (APP.mode === 'explore') setClosedAttributes(removed); // the story shows none (enterExplore sets these)
  renderClosures();
  if (X.sel >= 0) selectAirport(X.sel, false);
  if (X.path || X.pathErr) runPath(X.pathEnds[0], X.pathEnds[1]);
}
// shared rooms: what everyone at the station sees alike in explore mode (the tab, the view controls, the pick, the
// path, the closures, the community shown), by code; the camera, the headset's keyboard and which path end it
// fills next are each person's own. apply works in story mode too: it sets what explore mode will show.
const codeOf = i => (i >= 0 ? NET.code[i] : null);
const codeIndex = c => (typeof c === 'string' && NET.index.has(c) ? NET.index.get(c) : -1);
// shared rooms: the globe's view in a headset at a station (explore mode), which turns and sizes it in the room:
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
  return { tab: X.tab, color: X.color, pillars: X.pillars, routes: Math.round(X.routes * 20) / 20, hubsBy: X.hubsBy, iso: X.iso,
    closeMode: X.closeMode, closeK: X.closeK, closed: [...X.manual].map(codeOf), sel: codeOf(X.sel),
    path: X.path || X.pathErr ? X.pathEnds.map(codeOf) : null };
}
function collabApply(v) {
  if (!v || typeof v !== 'object') return;
  // the closures first: the pick and the path are worked out with them
  const mode = ['btw', 'deg', 'rnd'].includes(v.closeMode) ? v.closeMode : X.closeMode;
  const k = Number.isInteger(v.closeK) ? clamp(v.closeK, 0, +$('#kslider').max) : X.closeK;
  const man = Array.isArray(v.closed) ? [...new Set(v.closed.map(codeIndex).filter(i => i >= 0))] : [...X.manual];
  if (mode !== X.closeMode || k !== X.closeK || man.join() !== [...X.manual].join()) {
    X.closeMode = mode; X.closeK = k; $('#kslider').value = k;
    document.querySelectorAll('#pane-closures [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    X.manual.clear(); man.forEach(i => X.manual.add(i));
    updateClosures();
  }
  if (v.sel === null || codeIndex(v.sel) >= 0) { const i = codeIndex(v.sel); if (i !== X.sel) selectAirport(i); }
  const p = Array.isArray(v.path) && v.path.length === 2 ? v.path.map(codeIndex) : null, cur = X.path || X.pathErr ? X.pathEnds : null;
  if (p ? !cur || p[0] !== cur[0] || p[1] !== cur[1] : cur && v.path === null) {
    if (!p) xrClearPath();
    else {
      XR.pf = p[0]; XR.pt = p[1]; XR.pick = 'to';
      $('#pf').value = codeOf(p[0]) || ''; $('#pt').value = codeOf(p[1]) || '';
      runPath(p[0], p[1]);
    }
  }
  if (TABS.some(([k]) => k === v.tab) && v.tab !== X.tab) showTab(v.tab);
  if ((v.hubsBy === 'deg' || v.hubsBy === 'btw') && v.hubsBy !== X.hubsBy) { X.hubsBy = v.hubsBy; renderHubs(); }
  // after the tab: showing a tab sets the colour and pillars it needs
  if (['plain', 'deg', 'btw', 'comm'].includes(v.color) && v.color !== X.color) setView('color', v.color);
  if (['off', 'deg', 'btw'].includes(v.pillars) && v.pillars !== X.pillars) setView('pillars', v.pillars);
  if (Number.isFinite(v.routes)) {
    const r = clamp(Math.round(v.routes * 20) / 20, 0, 1.6);
    if (r !== Math.round(X.routes * 20) / 20) { X.routes = r; $('#rta').value = r; }
  }
  if (Number.isInteger(v.iso) && v.iso >= -1 && v.iso < COMM_NAMES.length && v.iso !== X.iso) { X.iso = v.iso; renderCommunities(); }
}
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  // (each on top of its protein's pillar, as the set says: labelAt)
  const add = (i, html, cls) => { const p = [0, 0, 0]; LBL.extra.push({ kind: 'extra', el: labelEl(html, cls), set: 'cell', at: () => GL.sets.cell.labelAt(i, 'deg', p), o: -1 }); };   // (p: its place, kept)
  const { code, city, deg, btw } = NET;
  if (X.pillars !== 'off') (X.pillars === 'deg' ? NET.degOrd : NET.btwOrd).slice(0, 8).forEach(i => {
    if (i !== X.sel) add(i, `<b>${code[i]}</b>${X.pillars === 'deg' ? deg[i] : '#' + NET.btwRank[i]}`, X.pillars === 'deg' ? 'amb' : 'grn');
  });
  if (X.path && X.tab === 'path') X.path.forEach(i => add(i, `<b>${code[i]}</b>${esc(city[i])}`, 'mag'));
  if (X.sel >= 0 && !(X.path && X.tab === 'path' && X.path.includes(X.sel))) add(X.sel, `<b>${code[X.sel]}</b>${esc(city[X.sel])}`, 'cyn');
}
// a tab picked by hand (the headset's keyboard closes)
function pickTab(k) { XR.kbd.open = false; showTab(k); }

// ------------------------------------------------------- globe interaction --
const M4 = new THREE.Matrix4();
function pickAirport(mx, my) {
  const cam = GL.camera, e = M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  const { P } = NET, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, w = window.innerWidth, h = window.innerHeight;
  let best = -1, bd = 196;
  for (let i = 0; i < NET.N; i++) {
    const r = NET.R[i] + CM.GL.attr.aHDeg[i] * XS.cell_degh + CM.GL.attr.aHBtw[i] * XS.cell_btwh;
    const x = P[3 * i] * r, y = P[3 * i + 1] * r, z = P[3 * i + 2] * r;
    const W = e[3] * x + e[7] * y + e[11] * z + e[15];
    const sx = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / W * 0.5 + 0.5) * w, sy = (-(e[1] * x + e[5] * y + e[9] * z + e[13]) / W * 0.5 + 0.5) * h;
    const d2 = (sx - mx) ** 2 + (sy - my) ** 2 - 6 * Math.sqrt(NET.deg[i] / NET.maxDeg) * 14;
    if (d2 < bd) { bd = d2; best = i; }
  }
  return best;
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
    const i = pickAirport(ev.clientX, ev.clientY);
    cv.style.cursor = i >= 0 ? 'pointer' : 'grab';
    if (i >= 0) {
      tip.innerHTML = `<b>${esc(NET.code[i])}</b>${esc(NET.city[i])}, ${NET.deg[i]} partners`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
      tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') {
      const i = pickAirport(ev.clientX, ev.clientY);
      if (i >= 0) { $('#q').value = NET.code[i]; selectAirport(i); }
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
// ---------------------------------------------------------- the headset --
// What a ray points at (pickWith: a THREE.Raycaster in world coordinates): a protein, as { i }, or null; where its label
// stands in the set's frame (pickPos: on its pillar); its tip (pickText); and a press on it (choosePick: in the Paths tab
// it fills the highlighted end, From then To; elsewhere it picks the protein)
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const i = GL.sets.cell.pick(rc);
  return i >= 0 ? { i } : null;
}
const _pickP = [0, 0, 0], pickPos = p => (p ? GL.sets.cell.labelAt(p.i, 'deg', _pickP) : null);   // (one kept array: read at once)
const pickText = p => [NET.code[p.i], `${NET.city[p.i]}, ${NET.deg[p.i]} partners`];
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (X.tab === 'path') { xrSetPathEnd(p.i); return; }
  $('#q').value = NET.code[p.i];
  selectAirport(p.i);
}
// what a pick reads besides the ray: the pillars' heights (pickMemo)
function pickSig(out) { out.push(XS.cell_degh, XS.cell_btwh); }
// in the Paths tab, globe clicks fill the highlighted end (From, then To)
function xrSetPathEnd(i) {
  if (XR.pick === 'to') { XR.pt = i; $('#pt').value = NET.code[i]; }
  else { XR.pf = i; $('#pf').value = NET.code[i]; XR.pick = 'to'; }
  if (XR.pf >= 0 && XR.pt >= 0) runPath(XR.pf, XR.pt);
}
function xrPathPreset(s, t) {
  XR.pf = s; XR.pt = t; XR.pick = 'to';
  $('#pf').value = NET.code[s]; $('#pt').value = NET.code[t];
  runPath(s, t);
}
function xrClearPath() {
  X.path = null; X.pathErr = null; X.count = 0;
  if (APP.mode === 'explore') setPathAttribute(null);
  setHighlight('xpath', null);
  renderPathResult(); updateExtraLabels();
}
function xrPickSuggestion(i) {
  XR.kbd.open = false; XR.kbd.q = '';
  if (X.tab === 'path') xrSetPathEnd(i);
  else { $('#q').value = NET.code[i]; showTab('airport'); selectAirport(i); }
}
function xrSetK(k) {
  k = clamp(Math.round(k), 0, 60);
  if (k === X.closeK) return;
  X.closeK = k; $('#kslider').value = k;
  updateClosures();
}
function airportInfo(i) {
  const k = i + '|' + X.closeK + X.closeMode + [...X.manual].join(',');
  if (XR.aiKey === k) return XR.ai;
  const { deg } = NET, { dist, order, n } = bfs(i, anyRemoved() ? removed : null);
  let sum = 0, far = i;
  for (let q = 1; q < n; q++) { const v = order[q]; sum += dist[v]; if (dist[v] > dist[far] || (dist[v] === dist[far] && deg[v] > deg[far])) far = v; }
  const nb = Array.from(NET.adj.slice(NET.adjS[i], NET.adjS[i + 1])).sort((a, b) => deg[b] - deg[a]);
  XR.aiKey = k; XR.ai = { n, sum, far, farD: dist[far], nb };
  return XR.ai;
}
function closureInfo() {
  const k = X.closeK + X.closeMode + [...X.manual].join(',');
  if (XR.ccKey !== k) { XR.ccKey = k; XR.cc = connectivity(removed); }
  return XR.cc;
}
