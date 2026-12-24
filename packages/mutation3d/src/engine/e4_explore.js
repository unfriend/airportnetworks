// ================================================================ EXPLORE ==
// Explore mode, two tabs. Scenes: each scene (a set) with its own controls, and under the machine, the needles and the beds the numbers of what stands there. The tree: pick a branch, or
// point at it: the text it began with and the one it ended with, its swaps, its length; and from there to the machine with a letter and just that length.
// The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"), less the parts this story writes itself.
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')], ['tree', T('tab.tree')]];
const TREE3 = MM.familyTree(237), LET4 = ['A', 'C', 'G', 'T'], NBR = TREE3.branches.length, isBr = b => Number.isInteger(b) && b >= 0 && b < NBR, seqOf = n => TREE3.nodes[n].seq, pct = v => Math.round(100 * v) + ' %';
// the shared state beyond the tab, the scene and the controls: the branch picked (-1 none)
const XDEF = { br: { first: -1, kind: 'int', ok: i => i === -1 || isBr(i), set: (i, ui) => setBr(i, ui) } };
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const tipsOf = () => TREE3.branches.map((B, b) => [b, B]).filter(([, B]) => TREE3.nodes[B.to].tip >= 0);
const swapWords = B => (B.muts.length ? B.muts.map(m => T('t.swap', m.site + 1, LET4[m.from], LET4[m.to])).join(', ') : T('t.none'));
// the numbers under a scene's own controls
const cv = (k, c) => ctlValue(k, ctlOf(k, c));
function sceneNote() {
  const k = X.scene;
  if (k === 'machine') { const l = +cv(k, 'let'), t = cv(k, 't'), len = t === 'br' ? (isBr(X.br) ? TREE3.branches[X.br].len : .45) : +t, p = MM.path(MM.DEFAULT, l, len); return T('x.machine', LET4[l], ...LET4.map((c, i) => c + ' ' + pct(p[i]))); }
  if (k === 'needles') { const m = GL.sets.needles, v = cv(k, 'let'); if (v !== 'mix') return T('x.needles.pure', LET4[+v], +v >> 1, +v & 1); const n = +cv(k, 'n'), c = [0, 0, 0, 0]; for (let i = 0; i < n; i++) c[m.read[i]]++; return n ? T('x.needles.read', n, ...c) : T('x.needles.mix', ...Array.from(m.mix, pct)); }
  if (k === 'stem') { const n = cv(k, 'n') === 'q' ? 10 : +cv(k, 'n'); return n ? T('x.stem', n, num(MM.combos(n)), MM.qubits(n)) : T('x.stem.none'); }
  return k === 'tree' || k === 'copy' || k === 'fields' || k === 'rule' || k === 'you' ? T('x.' + k) : '';
}
const PANES = {
  tree: () => {
    const tips = tipsOf(), tipChips = tips.map(([b, B]) => ({ id: 'tip:' + b, label: seqOf(B.to), on: X.br === b, col: '#ffb43b', act: () => setBr(X.br === b ? -1 : b, true) }));
    if (!isBr(X.br)) return [{ sub: { page: T('t.sub'), xr: T('t.sub.xr') } }, { head: T('t.tips'), chips: () => tipChips }, { note: T('t.note'), room: 40, lines: 3 }];
    const B = TREE3.branches[X.br], from = seqOf(B.from);
    return [{ title: from + ' → ' + seqOf(B.to) }, { sub: swapWords(B) + '.' }, { head: T('t.len') }, { sub: T('t.lenis', B.len.toFixed(2), (B.len * 8).toFixed(1), B.muts.length) },
      { head: T('t.to'), chips: () => LET4.map((c, i) => ({ id: 'mach:' + c, label: c, col: ATOM.LCOL[i], on: X.scene === 'machine' && +cv('machine', 'let') === i && cv('machine', 't') === 'br', act: () => { setCtl('machine', 'let', String(i)); setCtl('machine', 't', 'br'); openScene('machine'); } })) },
      { sub: T('t.tomachine') }, { head: T('t.tips'), chips: () => tipChips }];
  },
  scenes: () => { const r = sceneRows(), n = sceneNote(); return [...r, ...(n ? [{ note: n, room: 40, lines: 3 }] : []), ...langRows()]; },
};
//#use @explore-std -openScene -STEP -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['copy_live', 'tree_pick']);
// (sound effects: a control changed)
// (letters linked: the needles stand beside the fold, so the view opens to hold them both)
const HOME = { machine: 'all' }, STEMV = { 1: 'small', 2: 'small', 3: 'small', 5: 'mid', 10: 'count', q: 'needles' }, homeOf = k => viewCam(k) || (k === 'stem' ? STEMV[ctlValue('stem', ctlOf('stem', 'n'))] : HOME[k]) || 'default';
function ctlSound(k, key, v) { if (k === 'stem' && key === 'n' && APP.mode === 'explore' && X.scene === k && !XR.on && !SWAP.on) flyTo(view(k, STEMV[v] || 'default'), 1.8); if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else if (k === 'machine') sfxAct('ratchet', k, null, { dur: .9 }); else if (k === 'needles' && key === 'n' && v !== '0') sfxAct('patter', k, null, { dur: 1.4 }); else if (k === 'stem' && key === 'n') sfxAct('grow', k, null, { dur: 1.2 }); else sfxAct('step', k, null); }
// what the picked branch adds to the scenes' own controls (the one picked before stays named while its light goes)
let brWas = 0;
function exploreMore(tg, c) {
  swapStep(tg); const M = GL.sets.machine; if (M) M.brLen = isBr(X.br) ? TREE3.branches[X.br].len : .45;
  if (X.scene === 'machine' && cv('machine', 't') === 'br') tg.machine_t = M.brLen;
  if (X.scene === 'tree') { if (isBr(X.br)) brWas = X.br + 1; tg.tree_pick = brWas; tg.tree_only = isBr(X.br) ? 1 : 0; }
}
// Another scene: the one on show goes first, the camera moves in the dark and the new one comes with a short push in, as in the story (two at
// once would cut into each other). SWAP.on: the camera is still to come; SWAP.v: where to, if not the scene's own view
const SWAP = { on: false, v: null, a: SET_ORDER.map(k => [k, k + '_a']) };
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k; X.scene = k; X.t0 = performance.now(); if (fly && !same) { SWAP.on = true; SWAP.v = null; sfxAct('whoosh', k, null, { dur: .8 }); } renderAll();
}
function swapStep(tg) {
  let busy = false; for (let i = 0; i < SWAP.a.length; i++) { const [k, a] = SWAP.a[i]; if (k === X.scene || !(XS[a] > 0)) continue; if (XS[a] < .06) XS[a] = 0; else busy = true; }
  if (busy) { tg[X.scene + '_a'] = 0; return; } if (!SWAP.on) return;
  const vn = homeOf(X.scene), v = SWAP.v || view(X.scene, vn), f = fitShift(X.scene, vn); SWAP.on = false; SWAP.v = null; orbit.cur = [v[0] - 7, v[1], v[2] * 1.13, v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
// --------------------------------------------------------------- actions --
function setBr(b, ui) {
  b = isBr(b) ? b : -1; if (b === X.br) return; X.br = b;
  if (ui) { sfxAct(b >= 0 ? 'link' : 'step', X.scene, null); if (X.tab === 'scenes' && b >= 0) showTab('tree'); if (X.scene !== 'tree') openScene('tree'); if (!XR.on) { const v = b >= 0 ? [-24, 8, 3.4, ...GL.sets.tree.mids[b].map((q, i) => q * (i === 1 ? .9 : .6))] : view('tree', 'default'); if (SWAP.on) SWAP.v = v; else flyTo(v, 1.7); } }
  renderAll();
}
function tabPicked(k) { if (k === 'tree' && X.scene !== 'tree' && !isBr(X.br)) openScene('tree'); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at: a part of the enzyme, a branch, a base, a needle or a tube, an old letter over the machine, the changing pair, a bed, a thread
const PICK = { r: new THREE.Ray(), m: new THREE.Matrix4() };
function pickWith(rc) {
  const k = X.scene; if (APP.mode !== 'explore' || !GL.sets[k] || GL.sets[k].uA.value < .5) return null; const M = GL.sets[k]; PICK.r.copy(rc.ray).applyMatrix4(PICK.m.copy(M.group.matrixWorld).invert()); const O = PICK.r.origin, D = PICK.r.direction; D.normalize();
  const ball = (list, r, kind) => { let best = null, near = 1e9; list.forEach((c, i) => { const u = (c[0] - O.x) * D.x + (c[1] - O.y) * D.y + (c[2] - O.z) * D.z, x = O.x + D.x * u - c[0], y = O.y + D.y * u - c[1], z = O.z + D.z * u - c[2]; if (u > 0 && u < near && x * x + y * y + z * z < r * r) { near = u; best = { k: kind, i, p: [c[0], c[1] + r * .8, c[2]] }; } }); return best; };
  if (k === 'copy') { const h = M.partAt(O, D); return h ? { k: 'part', i: h.i, p: h.p } : null; }
  if (k === 'tree') { const b = M.branchAt(O, D); return b < 0 ? null : { k: 'br', i: b, p: M.mids[b] }; }
  if (k === 'rule') return ball([0, 1, 2, 3].map(M.at), .27, 'base');
  if (k === 'needles') return ball(M.tubesAt, .16, 'tube') || ball(M.centres, M.R, 'needle');
  if (k === 'machine') return ball(M.heads, .13, 'old');
  if (k === 'stem') return ball([M.pairAt], .24, 'pair');
  if (k === 'you') { const i = M.threadAt(O, D); return i < 0 ? null : { k: 'thread', i, p: M.topOf(i) }; }
  if (k === 'fields') { const t = (M.beds[0][1] - O.y) / D.y; if (t > 0) for (let i = 0; i < 3; i++) { const b = M.beds[i], x = O.x + D.x * t - b[0], z = O.z + D.z * t - b[2]; if (x * x + z * z < M.R * M.R) return { k: 'bed', i, p: [b[0], b[1] + .22, b[2]] }; } }
  return null;
}
function pickPos(h) { return h ? h.p : null; }
const pickText = h => (h.k === 'br' ? (h.i === X.br ? [T('t.back'), ''] : [seqOf(TREE3.branches[h.i].from) + ' → ' + seqOf(TREE3.branches[h.i].to), T('t.nswaps', TREE3.branches[h.i].muts.length)]) : h.k === 'tube' || h.k === 'old' || h.k === 'base' ? [LET4[h.i], T('p.' + h.k + (h.k === 'base' ? h.i % 2 : ''))] : h.k === 'thread' ? [T(h.i < 23 ? 'p.mother' : 'p.father', GL.sets.you.thread(h.i).name), T('p.letters', GL.sets.you.thread(h.i).ln, GL.sets.you.thread(h.i).fresh)] : [T('p.' + h.k + h.i), T('p.' + h.k + h.i + '.what')]);
function choosePick(h) {
  if (!h) return; if (h.k === 'br') setBr(h.i === X.br ? -1 : h.i, true);
  else if (h.k === 'old') setCtl('machine', 'let', String(h.i));
  else if (h.k === 'tube') setCtl('needles', 'let', String(h.i));
  else if (h.k === 'needle') { const v = cv('needles', 'let'), l = v === 'mix' ? 0 : +v; setCtl('needles', 'let', String(v === 'mix' ? h.i ? 1 : 2 : l ^ (h.i ? 1 : 2))); }
  else if (h.k === 'pair') setCtl('stem', 'step', String((+cv('stem', 'step') + 1) % 3));
  else if (h.k === 'bed' && !XR.on) flyTo(view('fields', 'f' + (h.i + 1)), 1.7);
  else if (h.k === 'part') setCtl('copy', 'view', ['site', 'proof', 'default', 'ring'][h.i]);
}
const XR_PICK_SET = 'tree';
// the names: the branch picked
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; const k = X.scene, add = (set, at, b, sub = '', cls = '') => { const el = labelEl(`<b>${esc(b)}</b>${sub}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, sub, cls] }); };
  if (k === 'tree' && isBr(X.br)) { const B = TREE3.branches[X.br]; add(k, () => GL.sets.tree.mids[X.br], seqOf(B.from) + ' → ' + seqOf(B.to), '', 'amb'); }
}
