// ================================================================ EXPLORE ==
// Explore mode, two tabs. Scenes: each scene (a set) with its own controls. Organs: pick one, or point at it: what it is made of, what the study found in it with age, and where
// else in the story it can be looked at. Pointing also names a layer of the wall, a district of the slice, a tissue's tower.
// The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"), less the parts this story writes itself.
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')], ['organ', T('tab.organ')]];
const TK = (a, k) => T(a + k.replace(/ /g, '-')), ORG = ATLAS.rows.flat().sort(), oName = i => TK('org.', ORG[i]), isOrg = i => Number.isInteger(i) && i >= 0 && i < ORG.length, isTow = i => Number.isInteger(i) && i >= 0 && i < MICRO_DATA.facts.tissues;
// the shared state beyond the tab, the scene and the controls: the organ picked and the tower picked (-1 none)
const XDEF = {
  org: { first: -1, kind: 'int', ok: i => i === -1 || isOrg(i), set: (i, ui) => setOrg(i, ui) },
  tow: { first: -1, kind: 'int', ok: i => i === -1 || isTow(i), set: (i, ui) => setTow(i, ui) },
};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const orgChips = (f = () => true) => ORG.map((o, i) => ({ id: 'org:' + i, label: oName(i), on: X.org === i, col: '#ffb43b', act: () => setOrg(X.org === i ? -1 : i, true) })).filter((c, i) => f(i));
// an organ's districts, the largest first: [the study's name, its type of tissue, its share of the slice]
const partsOf = i => { const A = GL.sets.atlas, sh = A && A.share[ORG[i]], n = A && A.organs.indexOf(ORG[i]); return sh ? Object.keys(sh).map(k => [k, A.doms.find(d => d[0] === k && d[2] === n)[1], sh[k]]).sort((a, b) => b[2] - a[2]) : []; };
const towersOf = i => (TOWERS.list || []).map((t, k) => [k, t]).filter(([, t]) => GL.sets.atlas.organs[t.organ] === ORG[i]);
// (the study's own names of its tissues, spelt as the story spells)
const tName = k => TOWERS.list[k].name.replace('Esophagus', 'Gullet').replace(' - ', ': ');
const exOf = d => { const e = MICRO_DATA.examples.find(q => q.domain === d); return [e.from.toFixed(1), e.to.toFixed(1)]; };
// what the study found in this organ with age, each in a sentence
const GUT = ['Colon', 'Small Intestine', 'Stomach', 'Esophagus'], AGE_NOTE = ['Colon', 'Skin', 'Fallopian Tube', 'Artery', 'Heart', 'Testis', 'Liver', 'Uterus'];
const withAge = i => { const o = ORG[i], v = []; if (o === 'Ovary') v.push(T('f.Ovary', ...exOf('corpus albicans'))); if (o === 'Pituitary') v.push(T('f.Pituitary', ...exOf('adenohypophysis'))); if (GUT.includes(o)) v.push(T('f.gut', ...exOf('submucosa'))); if (AGE_NOTE.includes(o)) v.push(TK('f.', o)); if (ATLAS.grp[1].includes(o)) v.push(T('f.most')); if (ATLAS.grp[2].includes(o)) v.push(T('f.least')); return v.length ? v.join(' ') : T('f.none'); };
const PANES = {
  organ: () => {
    if (!isOrg(X.org)) return [{ sub: { page: T('o.sub'), xr: T('o.sub.xr') } }, { chips: () => orgChips() }, { note: T('o.note'), room: 40, lines: 3 }];
    const i = X.org, o = ORG[i], q = partsOf(i), own = { Ovary: 'ovary', Pituitary: 'pituitary', Heart: 'heart', Artery: 'artery', Colon: 'wall' }[o], tw = towersOf(i);
    const see = [{ id: 'see:atlas', label: T('o.atlas'), on: X.scene === 'atlas' && ctlValue('atlas', ctlOf('atlas', 'type')) === '0', act: () => { setCtl('atlas', 'type', '0'); openScene('atlas'); nearOrg(); } }];
    if (own) see.push({ id: 'see:' + own, label: T(own === 'wall' ? 'o.wall' : 'o.grow'), on: X.scene === own, act: () => { if (own !== 'wall') setCtl(own, 'age', ageNext(own)); openScene(own); } });
    for (const [k, t] of tw) see.push({ id: 'see:tow' + k, label: tw.length > 1 ? T('o.towers', tName(k)) : T('o.tower'), on: X.scene === 'towers' && X.tow === k, act: () => { X.tow = -1; setTow(k, true); } });
    return [{ title: oName(i) }, { head: T('o.made'), chips: () => q.map(([d, ty, s], j) => ({ id: 'ty:' + j, label: TK('d.', d) + ' ' + Math.round(100 * s) + ' %', on: X.scene === 'atlas' && +ctlValue('atlas', ctlOf('atlas', 'type')) === ty, col: ATLAS.pal[ty], act: () => { const c = ctlValue('atlas', ctlOf('atlas', 'type')); setCtl('atlas', 'type', +c === ty ? '0' : String(ty)); openScene('atlas'); } })) }, { sub: T('o.type') }, { head: T('o.age') }, { sub: withAge(i) }, { head: T('o.see'), chips: () => see }, { head: T('o.other'), chips: () => orgChips(k => k !== i) }];
  },
  scenes: () => [...sceneRows(), ...langRows()],
};
const ageNext = k => { const c = ctlOf(k, 'age'), o = c.options; return o[o.length - 1][0]; };
//#use @explore-std -openScene -STEP -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['atlas_pick', 'atlas_type', 'towers_pick']);
// (sound effects: a control changed)
function ctlSound(k, key, v) { if (k === 'city' && key === 'see' && APP.mode === 'explore' && X.scene === k && !XR.on && !SWAP.on) flyTo(view(k, v === 'net' ? 'net' : 'default'), 1.6); if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else if (key === 'age' && k !== 'towers') sfxAct('grow', k, null, { dur: 1.6 }); else sfxAct('step', k, null); }
// what the picks add to the scenes' own controls (the one picked before stays named while its light goes)
let orgWas = 0, towWas = 0, typeWas = 0;
function exploreMore(tg, c) {
  swapStep(tg);
  if (X.scene === 'atlas') { const t = tg.atlas_type; if (t) typeWas = t; else tg.atlas_type = typeWas; if (isOrg(X.org)) orgWas = GL.sets.atlas.organs.indexOf(ORG[X.org]) + 1; tg.atlas_pick = orgWas; tg.atlas_lift = isOrg(X.org) && !t ? 1 : 0; }
  else if (X.scene === 'towers') { if (isTow(X.tow)) towWas = X.tow + 1; tg.towers_pick = towWas; tg.towers_only = isTow(X.tow) ? 1 : 0; }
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
  const vn = viewCam(X.scene) || 'default', v = SWAP.v || view(X.scene, vn), f = fitShift(X.scene, vn); SWAP.on = false; SWAP.v = null; orbit.cur = [v[0] - 7, v[1], v[2] * 1.13, v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
// --------------------------------------------------------------- actions --
// (in a headset nothing flies: the organ picked rises where it stands)
function nearOrg() { if (XR.on || !isOrg(X.org)) return; const A = GL.sets.atlas, v = A.near(A.organs.indexOf(ORG[X.org])); v[2] *= 1.5; if (SWAP.on) SWAP.v = v; else flyTo(v, 1.7); }
function setOrg(i, ui) {
  i = isOrg(i) ? i : -1; if (i === X.org) return; X.org = i;
  if (ui) { sfxAct(i >= 0 ? 'rise' : 'step', X.scene, null); if (X.tab === 'scenes') showTab('organ'); if (i >= 0) { setCtl('atlas', 'type', '0'); if (X.scene !== 'atlas') openScene('atlas'); nearOrg(); } else if (X.scene === 'atlas' && !XR.on && !SWAP.on) flyTo(view('atlas', 'default'), 1.7); }
  renderAll();
}
function setTow(i, ui) { i = isTow(i) ? i : -1; if (i === X.tow) return; X.tow = i; if (ui) { sfxAct(i >= 0 ? 'spark' : 'step', 'towers', null); if (X.scene !== 'towers') openScene('towers'); } renderAll(); }
function tabPicked(k) { if (k === 'organ' && X.scene !== 'atlas' && !isOrg(X.org)) openScene('atlas'); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at: an organ's island, a tissue's tower, a district of the slice or a layer of the wall
const PICK = { r: new THREE.Ray(), m: new THREE.Matrix4(), DW: ['', 'lining', 'soft', 'muscle', 'lymph', '', 'soft'] };
function pickWith(rc) {
  const k = X.scene; if (APP.mode !== 'explore' || !GL.sets[k] || GL.sets[k].uA.value < .5) return null; const M = GL.sets[k]; PICK.r.copy(rc.ray).applyMatrix4(PICK.m.copy(M.group.matrixWorld).invert()); const O = PICK.r.origin, D = PICK.r.direction; let best = null, near = 1e9;
  if (k === 'atlas') { for (let i = 0; i < ORG.length; i++) { const h = M.home[M.organs.indexOf(ORG[i])]; for (let s = 0; s < 3; s++) { const t = (h[1] + .32 - .16 * s - O.y) / D.y, x = O.x + D.x * t - h[0], z = O.z + D.z * t - h[2]; if (t > 0 && t < near && x * x + z * z < (s < 2 ? .19 : .31)) { near = t; best = { k: 'org', i }; } } } return best; }
  if (k === 'towers') { for (let i = 0; i < M.list.length; i++) { const b = M.list[i]; let a = 0, e = 1e9; for (const [o, d, lo, hi] of [[O.x, D.x, b.x - b.w / 2, b.x + b.w / 2], [O.y, D.y, -1.15, b.top - 1.1], [O.z, D.z, b.z - b.d / 2, b.z + b.d / 2]]) { const p = (lo - o) / d, q = (hi - o) / d; a = Math.max(a, Math.min(p, q)); e = Math.min(e, Math.max(p, q)); } if (e > a && a < near) { near = a; best = { k: 'tow', i }; } } return best; }
  const C = GL.sets.city; if (!C) return null; let d = 0;
  if (k === 'city') { const t = (.22 - O.y) / D.y; if (t > 0) { const x = O.x + D.x * t, z = O.z + D.z * t; d = C.district(x, z); best = { k: 'dis', i: d, p: [x, .5, z] }; } }
  else if (k === 'wall') { const t = (M.face - O.z) / D.z, x = O.x + D.x * t, y = O.y + D.y * t; if (t > 0 && D.z < 0 && Math.abs(y) < 1.3) { d = C.district(x, -y); best = { k: 'dis', i: d, p: [x, y + .12, M.face + .05] }; } }
  return d ? best : null;
}
function pickPos(h) { return !h ? null : h.k === 'org' ? GL.sets.atlas.at(GL.sets.atlas.organs.indexOf(ORG[h.i])) : h.k === 'tow' ? GL.sets.towers.at(h.i) : h.p; }
const pickText = h => ((h.k === 'org' && h.i === X.org) || (h.k === 'tow' && h.i === X.tow) ? [T('o.back'), ''] : h.k === 'org' ? [oName(h.i), partsOf(h.i).slice(0, 2).map(q => TK('d.', q[0])).join(', ')] : h.k === 'tow' ? [tName(h.i), T('o.towsub')] : [T('w.' + PICK.DW[h.i]), T('w.' + PICK.DW[h.i] + '.what')]);
function choosePick(h) {
  if (!h) return; if (h.k === 'org') setOrg(h.i === X.org ? -1 : h.i, true); else if (h.k === 'tow') setTow(h.i === X.tow ? -1 : h.i, true);
  else if (X.scene === 'city') { const c = String([0, 1, 2, 3, 4, 0, 2][h.i]), on = ctlValue('city', ctlOf('city', 'only')) === c; if (!['map', 'net'].includes(ctlValue('city', ctlOf('city', 'see')))) setCtl('city', 'see', 'map'); setCtl('city', 'only', on ? '0' : c); }
  else if (X.scene === 'wall') { const c = ctlOf('wall', 'see'); setCtl('wall', 'see', ctlValue('wall', c) === 'map' ? 'live' : 'map'); }
}
const XR_PICK_SET = 'atlas';
// the names: the organ picked, the tower picked
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; const k = X.scene, add = (set, at, b, sub = '', cls = '') => { const el = labelEl(`<b>${esc(b)}</b>${sub}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, sub, cls] }); };
  if (k === 'atlas' && isOrg(X.org)) add(k, () => pickPos({ k: 'org', i: X.org }), oName(X.org), '', 'amb');
  if (k === 'towers' && isTow(X.tow) && TOWERS.list) add(k, () => GL.sets.towers.at(X.tow), tName(X.tow), T('o.towsub'), 'amb');
}
