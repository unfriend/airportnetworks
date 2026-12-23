// ================================================================ EXPLORE ==
// Explore mode, three tabs. Scenes: each scene (a set) with its own controls. Organs: pick one, or point at it: what it takes up, how it is measured, which others
// it goes with; see it in the body, in the networks, or put the crowd in its order. Networks: any of the paper's comparisons, side by side (looked up in PET_DATA).
// The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"), less the parts this story writes itself.
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')], ['organ', T('tab.organ')], ['net', T('tab.net')]];
// the comparisons: one network, or two side by side (their ids in PET_DATA.nets)
const PAIRS = [['full'], ['A_low', 'A_high'], ['B_low', 'B_high'], ['C_low', 'C_high'], ['dose_standard', 'dose_ultralow']], netNo = id => PET_DATA.nets.findIndex(n => n.id === id) + 1;
const isOrg = i => Number.isInteger(i) && i >= 0 && i < ORGANS.length, isPair = i => Number.isInteger(i) && i >= 0 && i < PAIRS.length;
// the shared state beyond the tab, the scene and the controls: the organ picked (-1 none) and the comparison
const XDEF = {
  org: { first: -1, kind: 'int', ok: i => i === -1 || isOrg(i), set: (i, ui) => setOrg(i, ui) },
  net: { first: 0, kind: 'int', ok: isPair, set: (i, ui) => setNet(i, ui) },
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const low = s => s.charAt(0).toLowerCase() + s.slice(1), oName = id => organ(id).short || organ(id).name, signed = w => (w > 0 ? '+' : '−') + Math.abs(w).toFixed(2), oNo = id => ORGANS.findIndex(o => o.id === id);
const linksOf = (id, n) => NETS[n].edges.filter(e => e[0] === id || e[1] === id).map(e => [e[0] === id ? e[1] : e[0], e[2]]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
const orgChips = (f = () => true) => ORGANS.map((o, i) => ({ id: 'org:' + i, label: oName(o.id), on: X.org === i, col: '#ffb43b', act: () => setOrg(X.org === i ? -1 : i, true) })).filter((c, i) => f(i));
const inCrowd = id => GL.sets.crowd && CROWD.ord.indexOf(id) + 1;
const PANES = {
  organ: () => {
    if (!isOrg(X.org)) return [{ sub: { page: T('o.sub'), xr: T('o.sub.xr') } }, { chips: () => orgChips() }, { note: T('o.note'), room: 40, lines: 3 }];
    const o = ORGANS[X.org], pr = PAIRS[X.net], nets = pr.filter(n => NETS[n].organs.includes(o.id)), best = nets.length ? linksOf(o.id, nets[0]) : [], cr = inCrowd(o.id), rows = [{ title: o.name }];
    rows.push({ stats: () => [[T('o.up'), o.suv.toFixed(o.suv < 1 ? 2 : 1) + ' ×', T('o.blood')], [T('o.links'), nets.length ? num(best.length) : '–', nets.length ? T('n.' + nets[0]) : T('o.notin')]] }, { sub: T('o.how', low(o.measure)) });
    if (best.length) rows.push({ head: T('o.with'), chips: () => best.slice(0, 8).map(([k, w]) => ({ id: 'org:' + oNo(k), label: oName(k) + ' ' + signed(w), on: false, col: w > 0 ? '#4aa8ff' : '#ff5a6e', act: () => setOrg(oNo(k), true) })) });
    rows.push({ head: T('o.see'), chips: () => [{ id: 'see:body', label: T('o.body'), on: X.scene === 'body', act: () => { setCtl('body', 'what', 'organs'); openScene('body'); } }, { id: 'see:web', label: T('o.web'), on: X.scene === 'web', act: () => openScene('web') }, ...(cr ? [{ id: 'see:crowd', label: T('o.crowd'), on: X.scene === 'crowd', act: () => { setCtl('crowd', 'by', String(cr)); setCtl('crowd', 'show', String(cr)); openScene('crowd'); } }] : [])] }, { head: T('o.other'), chips: () => orgChips(i => i !== X.org) });
    return rows;
  },
  net: () => {
    const p = PAIRS[X.net], S = n => { const t = NETS[n], less = t.edges.filter(e => e[2] < 0).length; return [T('n.' + n), t.density + ' %', T('n.count', num(t.edges.length), num(less))]; };
    return [{ sub: T('n.sub') }, { chips: () => PAIRS.map((q, i) => ({ id: 'net:' + i, label: T('n.p' + i), on: X.net === i, act: () => setNet(i, true) })) }, { stats: () => p.map(S) }, { sub: T('n.a' + X.net) }, { head: T('n.one'), chips: () => orgChips(i => p.some(n => NETS[n].organs.includes(ORGANS[i].id))) }, { note: T('n.note'), room: 40, lines: 3 }];
  },
  scenes: () => [...sceneRows(), ...langRows()],
};
// (two figures side by side need more room than one)
const viewCam = k => { const c = ctlOf(k, 'view'), v = c ? camFor(k, ctlValue(k, c)) : null; return k === 'web' && PAIRS[X.net][1] && v === 'default' ? 'two' : v; };
//#use @explore-std -viewCam -openScene -STEP -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['body_pick', 'body_was', 'body_swap', 'crowd_by', 'crowd_show', 'web_l', 'web_r', 'web_pick', 'web_gl', 'web_gr', 'flash_go']);
// (sound effects: a control changed)
function ctlSound(k, key, v) { if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else sfxAct('step', k, null); }
// what the picks add to the scenes' own controls
let netT = 0, orgT = 0, orgWas = 0;   // (when the net and the organ on show were picked, and the organ before)
function exploreMore(tg, c) {
  swapStep(tg); const n = performance.now();
  if (X.scene === 'body') { tg.body_pick = X.org + 1; tg.body_was = orgWas; tg.body_swap = clamp((n - orgT) / 1500, 0, 1); if (isOrg(X.org) && !tg.body_part) { tg.body_solid = tg.body_clear = tg.body_light = 1; } }
  else if (X.scene === 'web') { const p = PAIRS[X.net], g = clamp((n - netT) / 2600, .004, 1); tg.web_l = netNo(p[0]); tg.web_r = p[1] ? netNo(p[1]) : 0; tg.web_two = p[1] ? 1 : 0; tg.web_gl = tg.web_gr = g; tg.web_pick = isOrg(X.org) && p.some(m => NETS[m].organs.includes(ORGANS[X.org].id)) ? X.org + 1 : 0; }
  else if (X.scene === 'flash') tg.flash_go = ctlValue('flash', ctlOf('flash', 'step')) === '2' ? clamp(((n / 1000) % 9.5) / 8.2, 0, 1) : 0;
}
// Another scene: the one on show goes first, the camera moves in the dark and the new one comes with a short push in, as in the story (two at
// once would cut into each other). SWAP.on: the camera is still to come; SWAP.v: where to, if not the scene's own view
const SWAP = { on: false, v: null, a: SET_ORDER.map(k => [k, k + '_a']) };
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k; X.scene = k; X.t0 = performance.now(); if (k === 'web' && !same) netT = X.t0 + 600; if (fly && !same) { SWAP.on = true; SWAP.v = null; sfxAct('whoosh', k, null, { dur: .8 }); } renderAll();
}
function swapStep(tg) {
  let busy = false; for (let i = 0; i < SWAP.a.length; i++) { const [k, a] = SWAP.a[i]; if (k === X.scene || !(XS[a] > 0)) continue; if (XS[a] < .06) XS[a] = 0; else busy = true; }
  if (busy) { tg[X.scene + '_a'] = 0; return; } if (!SWAP.on) return;
  const vn = viewCam(X.scene) || 'default', v = SWAP.v || view(X.scene, vn), f = fitShift(X.scene, vn); SWAP.on = false; SWAP.v = null; orbit.cur = [v[0] - 7, v[1], v[2] * 1.13, v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
// --------------------------------------------------------------- actions --
function setOrg(i, ui) {
  i = isOrg(i) ? i : -1; if (i === X.org) return; orgWas = X.org + 1; orgT = performance.now(); X.org = i;
  if (ui) { sfxAct(i >= 0 ? 'clink' : 'step', X.scene, null); if (X.tab === 'scenes') showTab('organ'); if (i >= 0 && !['body', 'web', 'crowd'].includes(X.scene)) openScene('body'); if (i >= 0 && X.scene === 'crowd' && inCrowd(ORGANS[i].id)) setCtl('crowd', 'show', String(inCrowd(ORGANS[i].id))); }
  renderAll();
}
function setNet(i, ui) { if (!isPair(i) || i === X.net) return; const v = viewCam('web'); X.net = i; netT = performance.now(); if (ui) { sfxAct('grow', 'web', null, { dur: 2 }); if (X.scene !== 'web') openScene('web'); } if (X.scene === 'web' && viewCam('web') !== v && !SWAP.on && !XR.on) flyTo(view('web', viewCam('web') || 'default'), 1.8); renderAll(); }
function tabPicked(k) { if (k === 'net' && X.scene !== 'web') openScene('web'); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at: an organ: in the body the one in front, in the networks the nearest to the ray
const PICK = { r: new THREE.Ray(), v: new THREE.Vector3(), m: new THREE.Matrix4(), R: { brain: .075, thyroid: .03, lungs: .075, heart: .05, liver: .075, spleen: .04, pancreas: .035, kidneys: .04, adrenal: .02, intestine: .085, muscle: .085, marrow: .05, fat: .05 } };
function pickWith(rc) {
  const k = X.scene; if (APP.mode !== 'explore' || (k !== 'body' && k !== 'web') || !GL.sets[k] || GL.sets[k].uA.value < .5) return null; const M = GL.sets[k]; PICK.r.copy(rc.ray).applyMatrix4(PICK.m.copy(GL.sets[k].group.matrixWorld).invert()); let best = null, bd = 1;
  if (k === 'body') {   // (the first one the ray enters: what is in front hides what is behind)
    let near = 1e9; const O = PICK.r.origin, D = PICK.r.direction;
    for (const b of BODY.balls) { const id = ORGANS[b.o].id; if (id === 'fat' && X.org !== b.o && +ctlValue('body', ctlOf('body', 'apart')) < 1) continue; const p = M.at(id, b.s), h = BODY.home[id], x = b.c[0] + p[0] - h[0] - O.x, y = b.c[1] + p[1] - h[1] - O.y, z = b.c[2] + p[2] - h[2] - O.z, t = x * D.x + y * D.y + z * D.z, q = b.r * b.r - (x * x + y * y + z * z - t * t); if (q > 0 && t - Math.sqrt(q) < near) { near = t - Math.sqrt(q); best = { o: b.o, s: b.s, m: 0 }; } }
    return best;
  }
  for (let i = 0; i < ORGANS.length; i++) for (const s of k === 'web' ? (PAIRS[X.net][1] ? [-1, 1] : [0]) : [1, -1]) for (let m = 0; m < (k === 'web' ? 2 : 1); m++) { const id = ORGANS[i].id, p = M.at(id, s, m); if (!p) continue; const d = Math.sqrt(PICK.r.distanceSqToPoint(PICK.v.set(p[0], p[1], p[2]))) / PICK.R[id]; if (d < bd) { bd = d; best = { o: i, s, m }; } }
  return best;
}
function pickPos(h) { return h ? GL.sets[X.scene].at(ORGANS[h.o].id, h.s, h.m) : null; }
const pickText = h => [ORGANS[h.o].name, ORGANS[h.o].suv.toFixed(1) + ' × ' + T('o.blood')];
function choosePick(h) { if (h) setOrg(h.o === X.org ? -1 : h.o, true); }
const XR_PICK_SET = 'body';
// the names: the organ picked; over the crowd, what is seen in whose order, and whether the two go together; over two figures, which is which
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; const k = X.scene, add = (set, at, b, sub = '', cls = '') => { const el = labelEl(`<b>${esc(b)}</b>${sub}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, sub, cls] }); };
  if ((k === 'body' || k === 'web') && isOrg(X.org)) { const id = ORGANS[X.org].id; if (k === 'body') add(k, () => GL.sets.body.tag(id), ORGANS[X.org].name, '', 'amb'); else if (!PAIRS[X.net][1] && NETS[PAIRS[X.net][0]].organs.includes(id)) add(k, () => GL.sets.web.at(id), ORGANS[X.org].name, '', 'amb'); }
  if (k === 'web') PAIRS[X.net].forEach((n, i, p) => { if (p[1]) add(k, () => GL.sets.web.anchors[i ? 'right' : 'left'], T('n.' + n), NETS[n].density + ' %'); });
  if (k === 'crowd') { const by = +ctlValue('crowd', ctlOf('crowd', 'by')), sh = +ctlValue('crowd', ctlOf('crowd', 'show')), C = GL.sets.crowd, A = GL.sets.crowd.anchors; if (by) { add(k, () => A.left, T('lbl.dim')); add(k, () => A.right, T('lbl.bright')); } if (sh) { const r = by && by !== sh ? C.go(by, sh) : 0; add(k, () => A.middle, oName(CROWD.ord[sh - 1]), by && by !== sh ? T(r > .15 ? 'x.up' : r < -.15 ? 'x.down' : 'x.no', low(oName(CROWD.ord[by - 1]))) : '', 'amb'); } }
}
