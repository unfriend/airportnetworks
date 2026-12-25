// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls, and something to do in it with the pointer or the controller's ray.
//   the school    you are the shark: it swims after your pointer; a fish pressed gets a fright; how far the last warning got is said below
//   the world     press an airport: the outbreak starts there; the map, or the days
//   the skin      press a cell: it passes the message on
//   in a cell     step by step, or press a protein; RAS stuck, the medicine
//   you           press somebody: they light a candle, and it is passed on by as many as you say
// The rest is shared: the group @explore-std (tools/engine/SPEC.md, "The standard story and explore mode"), less the parts this story writes itself.
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')]];
const NALL = SCHOOL.N, isOne = i => Number.isInteger(i) && i >= 0 && i < NALL;
// the shared state beyond the scene and the controls: the airport it starts from (-1 Vienna, the story's own run), who lights the first candle (0, the one in the middle, by itself as the scene opens; -1 nobody)
const XDEF = { ap: { first: -1, kind: 'int', ok: i => i === -1 || isOne(i), set: (i, ui) => setPort(i, ui) }, who: { first: 0, kind: 'int', ok: i => i === -1 || isOne(i), set: (i, ui) => setWho(i, ui) } };
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const cv = (k, c) => ctlValue(k, ctlOf(k, c));
// what has come of it: words under a scene's controls
const SEEN = { n: 0, s: 0, id: 0, at: 0, pick: null };
function sceneNote() {
  const k = X.scene, S = GL.sets[k];
  if (k === 'sea') return SEEN.n && SEEN.n < 300 ? T(SEEN.n === 1 ? 'x.sea.one' : 'x.sea.few', num(SEEN.n)) : SEEN.n ? T('x.sea', num(SEEN.n), num(NALL), SEEN.s.toFixed(1).replace('.', T('x.point'))) : T('x.sea.none');
  if (k === 'world') { const c = d => num(S.count(d)); return cv(k, 'day') === 'no' ? T('x.world.none') : T('x.world', cityName(S.OUT.start), c(10), c(20), c(30)); }
  if (k === 'you') { const q = S.now(); return isOne(X.who) && q.run ? (q.told ? T('x.you', num(q.run.count), num(NALL)) : T('x.you.wait')) : T(XR.on ? 'x.you.none.xr' : 'x.you.none'); }
  if (k === 'relay' && SEEN.pick) return T('p.' + SEEN.pick) + '. ' + T('p.' + SEEN.pick + '.what');
  return T('x.' + k);
}
// the bar under the page's panel (the engine's: Turn, On, Off) in the language on show: written again with the labels, as a tab is shown and as the language changes
function barWords() {
  const g = document.querySelector('#viewctl [data-ctl="turn"]'); if (!g) return;
  g.previousElementSibling.textContent = T('bar.turn'); g.setAttribute('aria-label', T('bar.turn')); g.querySelectorAll('button').forEach(b => { b.textContent = T('bar.' + b.dataset.v); });
}
// a city's name in the language on show: the data's are English (the table: packages/pass/src/sets/globe.js, the cities one is likely to pick)
const CITY_DE = { Vienna: 'Wien', Munich: 'München', Cologne: 'Köln', Rome: 'Rom', Milan: 'Mailand', Prague: 'Prag', Warsaw: 'Warschau', Moscow: 'Moskau', Brussels: 'Brüssel', Copenhagen: 'Kopenhagen', Lisbon: 'Lissabon', Athens: 'Athen', Venice: 'Venedig', Naples: 'Neapel', Belgrade: 'Belgrad', Bucharest: 'Bukarest', Kiev: 'Kiew', Beijing: 'Peking', Cairo: 'Kairo', Tokyo: 'Tokio', Geneva: 'Genf', Zurich: 'Zürich', Florence: 'Florenz', 'Mexico City': 'Mexiko-Stadt', Singapore: 'Singapur', 'Cape Town': 'Kapstadt', Krakow: 'Krakau', 'St. Petersburg': 'Sankt Petersburg', Delhi: 'Delhi', Bangkok: 'Bangkok', Havana: 'Havanna', Tunis: 'Tunis', Tehran: 'Teheran', Bratislava: 'Bratislava', Ljubljana: 'Ljubljana' };
const cityName = i => { const c = GL.sets.world.city[i]; return (LANG === 'de' && CITY_DE[c]) || c; };
const FROM = ['VIE', 'JFK', 'DXB', 'PEK', 'SYD', 'GRZ'];
const PANES = {
  scenes: () => {
    const k = X.scene, W = GL.sets.world, r = sceneRows(), n = sceneNote();
    if (k === 'sea') r.push({ chips: () => [{ id: 'scare', label: T('x.scare'), on: false, act: () => { GL.sets.sea.scare(-1); sfxAct('flutter', 'sea', 'mid', { dur: 1.2 }); } }] });
    if (k === 'world') r.push({ head: T('x.from'), chips: () => FROM.map(c => { const i = W.find(c); return { id: 'from:' + c, label: cityName(i), on: W.OUT.start === i, act: () => setPort(i, true) }; }) });
    if (k === 'you') r.push({ chips: () => [{ id: 'light', label: T(cv('you', 'what') === 'rumour' ? 'x.start.rumour' : 'x.start.light'), on: false, act: () => setWho(isOne(X.who) ? X.who : 0, true) }] });
    return [...r, ...(n ? [{ note: n, room: 40, lines: 4 }] : []), ...langRows()];
  },
};
//#use @explore-std -openScene -STEP -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
// params that jump to their new value instead of easing towards it: they are clocks and places of their own (SLEW below moves the slow ones)
const SLEW = { relay_go: [1.05, 5], relay_drug: [.24, 2], skin_mound: [.13, 2], skin_cure: [.35, 2], skin_h: [4, 40] }, SLK = Object.keys(SLEW), SLV = {};
const STEP = new Set([...SLK, 'sea_x', 'sea_y', 'sea_z', 'sea_k', 'sea_steer', 'sea_rate', 'sea_shark', 'sea_warn', 'world_day', 'skin_cut']);
// (each scene's own view; in the cell the view goes with the step)
const HOME = { sea: 'front', relay: 'all', you: 'crowd' }, STEPV = { 0: 'all', 1: 'rec', 2: 'kin', 4: 'ras', 5: 'raf', 7: 'erk', 8: 'ras', run: 'all' }, homeOf = k => (k === 'relay' ? (cv(k, 'ras') === 'stuck' ? 'ras' : STEPV[cv(k, 'step')]) : k === 'skin' && cv(k, 'what') === 'stuck' ? 'stuck' : k === 'world' && cv(k, 'map') === 'days' ? 'days' : HOME[k]) || 'default';
// the view a scene opens on: the globe with the airport it starts from in front
const homeView = k => (k === 'world' && cv(k, 'map') === 'map' && GL.sets.world ? portView(isOne(X.ap) ? X.ap : GL.sets.world.find('VIE')) : view(k, homeOf(k)));
function ctlSound(k, key, v) {
  if (APP.mode === 'explore' && X.scene === k) { SEEN.pick = null; if (k === 'you') NEXT.push(() => { if (GL.sets.you && isOne(X.who)) setWho(X.who, false, true); }); if (((k === 'relay' && key !== 'drug') || (k === 'skin' && key === 'what') || (k === 'world' && key === 'map')) && !XR.on && !SWAP.on) NEXT.push(() => { if (X.scene === k && !SWAP.on) flyTo(homeView(k), 1.8); }); }
  if (k === 'skin' && v === 'heal') sfxAct('rush', k, null, { dur: .7 }); else if (k === 'world') sfxAct('whoosh', k, null, { dur: .7 }); else sfxAct('step', k, null);
}
// the shark's way: after the pointer (or the controller's ray); left alone for a while, or by itself: a round that goes through the school now and then
const HUNT = { x: 0, y: 0, last: -1e9, ray: new THREE.Ray(), m: new THREE.Matrix4(), at: new THREE.Vector3() };
function hunt(tg, now) {
  const G = GL.sets.sea.group, me = cv('sea', 'shark') === 'me'; let ray = null;
  if (me && XR.on) { for (const c of XR.ctrls) if (c.src && c.src.handedness === 'right' && c.src.targetRayMode !== 'screen' && !(c.hover && c.hover.kind === 'panel')) { HUNT.ray.set(c.o, c.d); ray = HUNT.ray; } }
  else if (me && now - HUNT.last < 7000) { _m2.set(HUNT.x / window.innerWidth * 2 - 1, 1 - HUNT.y / window.innerHeight * 2); _rc.setFromCamera(_m2, GL.camera); HUNT.ray.copy(_rc.ray); ray = HUNT.ray; }
  if (ray) { ray.applyMatrix4(HUNT.m.copy(G.matrixWorld).invert()); ray.direction.normalize(); const u = Math.max(.5, -ray.origin.dot(ray.direction)); HUNT.at.copy(ray.direction).multiplyScalar(u).add(ray.origin); if (HUNT.at.length() > 5.5) HUNT.at.setLength(5.5); HUNT.at.y = clamp(HUNT.at.y, -2.6, 2.6); }
  else { const t = now / 1000; HUNT.at.set(4.2 * Math.sin(t * .31), .7 * Math.sin(t * .23), 4.2 * Math.sin(t * .43 + 1.1)); }
  tg.sea_x = HUNT.at.x; tg.sea_y = HUNT.at.y; tg.sea_z = HUNT.at.z;
}
let moreT = 0, moreK = '';
function exploreMore(tg) {
  const now = performance.now(), dt = clamp((now - moreT) / 1000, 0, .1), k = X.scene; moreT = now; swapStep(tg);
  if (k === 'sea') { hunt(tg, now); const w = SCHOOL.wave; if (w.id !== SEEN.id && SCHOOL.time - w.t1 > .45 && w.n > 0 && now - SEEN.at > 900) { SEEN.id = w.id; SEEN.n = w.n; SEEN.s = w.tn - w.t0; SEEN.at = now; renderPanes(); } }
  if (k === 'world') GL.sets.world.want(X.ap);
  if (k === 'you') { const q = GL.sets.you.now(); if (q.run && !q.told && q.t0 >= 0 && q.t - q.t0 > q.run.last + .8) { q.told = true; renderPanes(); } if (isOne(X.who) && !q.run) setWho(X.who, false, true); }
  if (k === 'relay' && tg.relay_go < .02 && cv(k, 'step') === 'run' && XS.relay_go > 7.5) SLV.relay_go = 0;
  if (moreK !== k) { moreK = k; for (const n of SLK) SLV[n] = XS[n]; }
  for (let i = 0; i < SLK.length; i++) { const n = SLK[i], v = tg[n]; if (v === undefined) continue; const s = SLV[n] === undefined ? v : SLV[n], r = SLEW[n]; SLV[n] = tg[n] = s + clamp(v - s, -r[1] * dt, r[0] * dt); }
}
// Another scene: the one on show goes first, the camera moves in the dark and the new one comes with a short push in, as in the story (two at
// once would cut into each other). SWAP.on: the camera is still to come; SWAP.v: where to, if not the scene's own view
const SWAP = { on: false, v: null, a: SET_ORDER.map(k => [k, k + '_a']) };
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k; X.scene = k; $('#tip').style.opacity = 0; X.t0 = performance.now(); SEEN.pick = null; if (fly && !same) { SWAP.on = true; SWAP.v = null; sfxAct('whoosh', k, null, { dur: .8 }); } renderAll();
}
function swapStep(tg) {
  let busy = false; for (let i = 0; i < SWAP.a.length; i++) { const [k, a] = SWAP.a[i]; if (k === X.scene || !(XS[a] > 0)) continue; if (XS[a] < .06) XS[a] = 0; else busy = true; }
  if (busy) { tg[X.scene + '_a'] = 0; return; } if (!SWAP.on) return;
  const vn = homeOf(X.scene), v = SWAP.v || homeView(X.scene), f = fitShift(X.scene, vn); SWAP.on = false; SWAP.v = null; orbit.cur = [v[0] - 7, v[1], v[2] * 1.13, v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
// --------------------------------------------------------------- actions --
// the globe turned so that airport i faces you
const portView = i => { const P = GL.sets.world.P, v = view('world', 'default'); return [Math.atan2(P[3 * i], P[3 * i + 2]) * 180 / Math.PI, clamp(Math.asin(P[3 * i + 1]) * 57.3 * .6 + 6, -35, 45), v[2], v[3], v[4], v[5]]; };
function setPort(i, ui) { i = isOne(i) ? i : -1; if (GL.sets.world && i === GL.sets.world.find('VIE')) i = -1; if (i === X.ap && !ui) return; X.ap = i; if (ui) { X.t0 = performance.now(); sfxAct('knock', 'world', null, { vol: .7 }); if (X.scene !== 'world') openScene('world'); if (!XR.on && cv('world', 'map') === 'map') { const v = portView(i < 0 ? GL.sets.world.find('VIE') : i); if (SWAP.on) SWAP.v = v; else flyTo(v, 1.9); } } if (GL.sets.world) GL.sets.world.want(i); renderAll(); }
// (again: with the same one, when how many pass it on has changed)
function setWho(i, ui, again) { i = isOne(i) ? i : -1; if (i === X.who && !ui && !again) return; X.who = i; const Y = GL.sets.you; if (Y) { if (i < 0) Y.story(); else Y.start(i, +cv('you', 'share') / 100, cv('you', 'what') === 'rumour' ? 1 : 0); } if (ui) { sfxAct('spark', 'you', null, { vol: .8 }); if (X.scene !== 'you') openScene('you'); } renderAll(); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at
const PICK = { r: new THREE.Ray(), m: new THREE.Matrix4() };
function pickWith(rc) {
  const k = X.scene, M = GL.sets[k]; if (APP.mode !== 'explore' || !M || M.uA.value < .5) return null; PICK.r.copy(rc.ray).applyMatrix4(PICK.m.copy(M.group.matrixWorld).invert()); const O = PICK.r.origin, D = PICK.r.direction.normalize();
  if (k === 'sea') { if (cv(k, 'shark') !== 'no') return null; const i = M.fishAt(O, D); return i < 0 ? null : { k: 'fish', i, p: M.at(i) }; }
  if (k === 'world') { const i = M.portAt(O, D); return i < 0 ? null : { k: 'port', i, p: M.at(i, 1.02) }; }
  if (k === 'skin') { const p = M.groundAt(O, D), i = p ? M.cellAt(p[0], p[2]) : -1; return i < 0 ? null : { k: 'cell', i, p }; }
  if (k === 'relay') { const h = M.partAt(O, D); return h ? { k: 'prot', i: 0, w: h.w, p: h.p } : null; }
  if (k === 'you') { const i = M.who(O, D); return i < 0 ? null : { k: 'one', i, p: M.hand(i, .9) }; }
  return null;
}
function pickPos(h) { return h ? h.p : null; }
const pickText = h => {
  if (h.k === 'prot') return [T('p.' + h.w), T('p.' + h.w + '.what')];
  if (h.k === 'port') { const W = GL.sets.world, d = W.OUT.at[h.i]; return [W.city[h.i], cv('world', 'day') === 'no' ? T('p.port.start') : h.i === W.OUT.start ? T('p.port.here') : d < 1e5 ? T('p.port.day', num(Math.floor(d)), num(Math.round(W.kmFrom(h.i) / 10) * 10)) : T('p.port.never')]; }
  return h.k === 'one' ? [T(h.i ? 'p.one' : 'p.one.you'), T('p.one.what')] : [T('p.' + h.k), T('p.' + h.k + '.what')];
};
function choosePick(h) {
  if (!h) return;
  if (h.k === 'fish') { GL.sets.sea.scare(h.i); sfxAct('flutter', 'sea', null, { dur: 1.2 }); }
  else if (h.k === 'port') setPort(h.i, true);
  else if (h.k === 'cell') { GL.sets.skin.tap(h.p[0], h.p[2]); sfxAct('pulse', 'skin', null); }
  else if (h.k === 'one') setWho(h.i, true);
  else if (h.k === 'prot') { SEEN.pick = h.w; sfxAct('pick', 'relay', null); if (!XR.on) flyTo([orbit.cur[0], orbit.cur[1], Math.min(orbit.cur[2], 2.6), h.p[0], h.p[1] - .2, h.p[2]], 1.6); renderPanes(); }
}
// the names that stay: where the outbreak started; the protein pressed
function updateExtraLabels() {
  barWords();
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; const k = X.scene, add = (set, at, b, sub = '', cls = '') => { const el = labelEl(`<b>${esc(b)}</b>${sub}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, sub, cls] }); };
  if (k === 'world' && GL.sets.world) add(k, () => GL.sets.world.at(GL.sets.world.OUT.start, 1.02), cityName(isOne(X.ap) ? X.ap : GL.sets.world.find('VIE')), '', '');
  if (k === 'relay' && SEEN.pick) add(k, SEEN.pick, T('p.' + SEEN.pick), '', 'amb');
}
window.addEventListener('pointermove', ev => { if (ev.target === GL.canvas) { HUNT.x = ev.clientX; HUNT.y = ev.clientY; HUNT.last = performance.now(); } }); window.addEventListener('pointerdown', ev => { if (ev.target === GL.canvas) { HUNT.x = ev.clientX; HUNT.y = ev.clientY; HUNT.last = performance.now(); } });
