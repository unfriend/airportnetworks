// ================================================== CANVAS SCREENS, THE BOARD, THE NETWORK'S CARD ==
// (v259, Small World: docs/agents/studio.md, "Networks")

// ------------------------------------------------------------ canvas screens --
// A picture drawn on a canvas and put on materials (the goggles' GameScreen, e6z_goggles.js; a network's board, below):
// its canvas and texture made once (mipmapped, as a screen's card: e6q_screens.js scrTex), drawn again only when what it
// says changes, so nothing is sent to the card in a frame where nothing changed.
function cvsMake(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return { cv, tex: scrTex(cv), draws: 0 }; }
// its size changed (a board's shape): a new canvas and texture, the old texture let go (rare: the record changed)
function cvsSize(S, w, h) {
  if (S.cv.width === w && S.cv.height === h) return false;
  S.tex.dispose();
  const c = cvsMake(w, h); S.cv = c.cv; S.tex = c.tex;
  return true;
}
// a model's materials named as re says (its own clone's, lit and as scanned), found once a model (cache: a WeakMap by model)
function cvsModelMats(it, re, cache) {
  const m = it.model;
  if (!m || !m.meshes) return NET_NONE;
  let L = cache.get(m);
  if (L) return L;
  L = [];
  for (const n of m.meshes) for (const k of ['lit', 'scan']) for (const x of [].concat(n.userData[k] || [])) if (x && re.test(x.name || '') && !L.includes(x)) L.push(x);
  cache.set(m, L);
  return L;
}
const cvsPut = (m, tex) => { if (m.map !== tex) { m.map = tex; m.needsUpdate = true; } };
const CVS_FONT = '"Segoe UI", Arial, sans-serif';
// one line at px (smaller, down to min, until it fits w), at x, y (align as the context's)
function cvsFit(x, s, px, wt, col, at, y, w, min) {
  let f = px;
  x.font = `${wt} ${f}px B612, ${CVS_FONT}`;
  while (x.measureText(s).width > w && f > (min || 18)) { f -= 2; x.font = `${wt} ${f}px B612, ${CVS_FONT}`; }
  x.fillStyle = col; x.fillText(s, at, y);
  return f;
}
// words into lines no wider than w at the context's font
function cvsWrap(x, s, w) {
  const out = [];
  let cur = '';
  for (const word of s.split(' ')) {
    const t = cur ? cur + ' ' + word : word;
    if (cur && x.measureText(t).width > w) { out.push(cur); cur = word; } else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}

// ----------------------------------------------------------------- the board --
// A network's board (its record's board: a shape, a screen or an object) shows the words netBoard(id) gives (line 0 the
// heading), drawn again only when their rev moves on (the timers: once a second) and, while weaving or shortcutting, the
// time left as a thin bar, at most twice a second. On a shape its body shows the picture (unlit, read from both sides; not
// one that hides things); on a screen its panel (its playlist paused meanwhile); on an object its materials named Board.
// Each device draws its own: nothing is sent. Big B612 type, readable from 4 m on a 2 m board.
const NETB = new Map();   // (network id -> { S: its canvas, target, kind, mats, rev, bar, tick, draws })
const NETB_NAME = /^(net)?board$/i, NETB_MATS = new WeakMap(), NETB_BAR = 500;
const NETB_COL = { idle: '#46d9ff', count: '#ffd166', weave: '#7ae582', one: '#ffc933', spark: '#ffffff', shortcut: '#ff6b6b', spark2: '#ffffff', end: '#b388ff' };
// the picture's size for its board: the long side 1024, the other by the shape's front or a screen's 16:9 (objects 2:1)
function netbSize(t) {
  let a = 2;
  if (t.kind === 'p') a = t.rec.shape === 'sphere' || t.rec.shape === 'cylinder' ? 2 : t.rec.size[0] / Math.max(1e-3, t.rec.size[1]);
  else if (t.kind === 'v') a = 16 / 9;
  a = clamp(a, 0.5, 4);
  const w = a >= 1 ? 1024 : Math.round(1024 * a / 8) * 8, h = a >= 1 ? Math.round(1024 / a / 8) * 8 : 1024;
  return [Math.max(256, w), Math.max(256, h)];
}
// an unlit material for a shape's board: the picture read the right way round from behind too
function netbMat(tex) {
  const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false });
  // (r187: the map's own coordinates are vMapUv, and a picture is read as it is, no mapTexelToLinear; r128: vUv, through it)
  m.onBeforeCompile = R187 ? sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\nvec4 texelColor = texture2D( map, gl_FrontFacing ? vMapUv : vec2( 1.0 - vMapUv.x, vMapUv.y ) );\ndiffuseColor *= texelColor;\n#endif'); }
    : sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\nvec4 texelColor = texture2D( map, gl_FrontFacing ? vUv : vec2( 1.0 - vUv.x, vUv.y ) );\ntexelColor = mapTexelToLinear( texelColor );\ndiffuseColor *= texelColor;\n#endif'); };
  m.customProgramCacheKey = () => 'netboard';
  return m;
}
// the board's picture let go of its target (the record changed, the item or the network gone)
function netbRelease(B) {
  const t = B.target;
  if (t && t.kind === 'p' && t.look && t.look.mesh.material === B.mat) t.look.mesh.material = B.prev || t.look.mesh.material;
  if (t && t.kind === 'v' && t.netBoard === B.S.tex) { t.netBoard = null; t.look.cardSig = ''; }
  if (B.mats) for (const [m, map] of B.mats) if (m.map === B.S.tex) { m.map = map; m.needsUpdate = true; }
  B.target = null; B.mats = null; B.prev = null; B.kind = '';
}
function netbDrop(id) {
  const B = NETB.get(id);
  if (!B) return;
  netbRelease(B);
  B.S.tex.dispose(); if (B.mat) B.mat.dispose();
  NETB.delete(id);
}
// once a frame after netStep: each network's board on its target, drawn again when its words or its bar change
function netBoardStep() {
  if (!NETB.size && !netItems().length) return;
  // (a board whose network is gone let go: looked at only when the items change)
  if (NETB.size && NETB.rev !== STU.rev) { NETB.rev = STU.rev; for (const id of [...NETB.keys()]) if (!netRec(id)) netbDrop(id); }
  const Tr = netClock();
  for (const it of netItems()) {
    const t = it.rec.board ? STU.items.get(it.rec.board) : null, ok = t && NET_BOARD_KINDS.includes(t.kind) && !(t.kind === 'p' && t.rec.look === 'hide');
    let B = NETB.get(it.id);
    if (!ok) { if (B) netbDrop(it.id); continue; }
    if (!B) { const [w, h] = netbSize(t); B = { S: cvsMake(w, h), mat: null, target: null, kind: '', mats: null, prev: null, rev: -1, bar: -2, tick: -1, nd: null, words: null, draws: 0, szRec: null }; NETB.set(it.id, B); }
    if (B.target !== t) { netbRelease(B); B.target = t; B.kind = t.kind; B.rev = -1; }
    // (its size from the record, worked out only when the target's record changes: a new picture only when the shape's
    // front changes)
    if (B.szRec !== t.rec) { B.szRec = t.rec; const wh = netbSize(t); B.w = wh[0]; B.h = wh[1]; }
    if (cvsSize(B.S, B.w, B.h)) { if (B.mat) { B.mat.map = B.S.tex; B.mat.needsUpdate = true; } if (t.kind === 'v') t.netBoard = null; if (B.mats) for (const m of B.mats.keys()) cvsPut(m, B.S.tex); B.rev = -1; }
    // (the picture onto the target)
    if (t.kind === 'p') {
      if (!B.mat) B.mat = netbMat(B.S.tex);
      const mesh = t.look.mesh;
      if (mesh.material !== B.mat) { B.prev = mesh.material; mesh.material = B.mat; }
    } else if (t.kind === 'v') { if (t.netBoard !== B.S.tex) t.netBoard = B.S.tex; }
    else {
      const L = cvsModelMats(t, NETB_NAME, NETB_MATS);
      if (L.length) { if (!B.mats) B.mats = new Map(); for (const m of L) { if (!B.mats.has(m)) B.mats.set(m, m.map); cvsPut(m, B.S.tex); } }
    }
    // (its words asked for only when they could have changed: the outcome, a quarter second on or the bar's step; no words
    // made a frame. The bar: half seconds left, stepping with the timer's whole seconds, so 2 drawings a second at most)
    const D = netDerive(it), tick = Math.floor(Tr / 250), ph = netPhase(D, Tr);
    const bar = ph === 'weave' ? Math.ceil((D.s1 - Tr) / NETB_BAR) : ph === 'shortcut' ? Math.ceil((D.s2 - Tr) / NETB_BAR) : -1;
    if (B.nd !== D || B.tick !== tick || B.bar !== bar) { B.nd = D; B.tick = tick; B.words = netBoard(it.id, Tr); }
    if (B.words && (B.rev !== B.words.rev || B.bar !== bar)) { B.rev = B.words.rev; B.bar = bar; netbDraw(B, it, D, ph, Tr); }
  }
}
// the picture: a dark board, a band in the phase's colour, the heading big (the count's number filling it), the lines
// under it wrapped, the time left at the top right and as a bar along the foot
function netbDraw(B, it, D, ph, Tr) {
  const c = B.S.cv, x = c.getContext('2d'), W = c.width, H = c.height, S = Math.min(W, 2 * H) / 1024, m = Math.round(48 * S);
  let L = B.words.lines.slice();
  const col = L[0] === 'ONE WORLD' ? NETB_COL.one : NETB_COL[ph] || NETB_COL.idle;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#111c30'); g.addColorStop(1, '#060a12');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = col; x.fillRect(0, 0, W, Math.round(14 * S));
  x.textBaseline = 'alphabetic';
  if (ph === 'count') {
    x.textAlign = 'center';
    cvsFit(x, L[0], Math.round(Math.min(H * 0.72, 380 * S)), '700', col, W / 2, H / 2 + Math.min(H * 0.72, 380 * S) * 0.36, W - 2 * m);
    B.S.tex.needsUpdate = true; B.draws++; B.S.draws++;
    return;
  }
  // (the timer: the last line when it is a time)
  const timer = netbTime(L[L.length - 1]) ? L.pop() : '';
  const hp = Math.round(118 * S);
  x.textAlign = 'left';
  const hf = cvsFit(x, L[0], hp, '700', col, m, m + hp * 0.9, W - 2 * m - (timer ? 220 * S : 0), 40 * S);
  if (timer) { x.textAlign = 'right'; cvsFit(x, timer, Math.round(84 * S), '700', '#f2f6fc', W - m, m + hp * 0.82, 260 * S); }
  // (the lines: wrapped; smaller until they fit above the bar)
  const top = m + hf * 0.9 + 40 * S, foot = H - m - (timer ? 40 * S : 0);
  let fs = Math.round(56 * S), rows;
  for (;;) {
    x.font = `600 ${fs}px B612, ${CVS_FONT}`;
    rows = [];
    L.slice(1).forEach((s, k) => { for (const r of cvsWrap(x, s, W - 2 * m)) rows.push([r, k]); rows.push(null); });
    rows.pop();
    const hh = rows.reduce((a, r) => a + (r ? fs * 1.22 : fs * 0.45), 0);
    if (top + hh <= foot || fs <= 26 * S) break;
    fs -= 2;
  }
  x.textAlign = 'left';
  let y = top + fs;
  for (const r of rows) {
    if (!r) { y += fs * 0.45; continue; }
    x.fillStyle = /^Room best/.test(r[0]) ? '#ffc933' : r[1] === 0 ? '#eef4fc' : '#b8c6dc';
    x.fillText(r[0], m, y);
    y += fs * 1.22;
  }
  // (the time left as a bar: the phase's whole length, emptying)
  if (timer) {
    const len = (ph === 'weave' ? it.rec.weave : it.rec.shortcut) * 1000, f = clamp(B.bar * NETB_BAR / len, 0, 1), bh = Math.round(16 * S), by = H - m - bh;
    x.fillStyle = '#1f2c42'; x.fillRect(m, by, W - 2 * m, bh);
    x.fillStyle = col; x.fillRect(m, by, Math.round((W - 2 * m) * f), bh);
  }
  B.S.tex.needsUpdate = true; B.draws++; B.S.draws++;
}
const netbTime = s => typeof s === 'string' && /^\d+:\d\d$/.test(s);
function netbDispose() { for (const id of [...NETB.keys()]) netbDrop(id); }
// for tests: what each board shows (its target, picture size, words drawn, its bar's step, how often it was drawn)
const netBoardPics = () => Object.fromEntries([...NETB].map(([id, B]) => [id, { target: B.target ? B.target.id : '', kind: B.kind, w: B.S.cv.width, h: B.S.cv.height, rev: B.rev, bar: B.bar, lines: B.words ? B.words.lines.slice() : [], draws: B.draws, mats: B.mats ? B.mats.size : 0 }]));

// ------------------------------------------------------------- the card --
// The network's card (netBlocks, page and headset twins: the same blocks drawn by both): the summary, Start (presses its
// stone, as anyone may) and Forget; editing, the steppers for near, hold and fill, its parts (stone, board, arch, bench and
// stand-ins, picked from a list), Lock, Duplicate (its settings only) and Delete. Never with &visit (editOn is false there).
const NETC = { pick: null, page: 0 };   // (pick: { id, role } while a part is being picked on the card: this device's own)
const NET_ROLES = [['start', 'Stone'], ['board', 'Board'], ['arch', 'Arch'], ['bench', 'Bench'], ['nodes', 'Stand-ins']];
const netRoleKinds = role => netKinds(role);
// Start: its stone pressed (the referee starts a game on it), when there is a stone that can be and no game is under way
function netCanStart(it) {
  const st = it.rec.start && STU.items.get(it.rec.start), p = st && st.rec.press;
  if (!st || !PRESS_KINDS.includes(st.kind) || !p || !(p.do && p.do.length) || p.who === 'own') return false;
  const ph = netPhase(netDerive(it), netClock());
  return ph === 'idle' || ph === 'end';
}
function netStart(id) { const it = netRec(id); if (!it || editLocked() || !netCanStart(it)) return false; return pressFire(it.rec.start); }
// the editing rows (ed: editing here; dis: greyed)
function netEditBlocks(it, B, dis) {
  const r = it.rec, ld = dis || !!r.locked, st = (k, d, l) => ({ id: `net${k}:${d}`, label: l, act: 'i:net' + k, v: d, dis: ld });
  B.push({ label: `Near: ${r.near.toFixed(1)} m (how close two must stand)`, row: [st('Near', -0.5, '−0.5'), st('Near', -0.1, '−0.1'), st('Near', 0.1, '+0.1'), st('Near', 0.5, '+0.5')] });
  B.push({ label: `Hold: ${r.hold.toFixed(1)} s (how long they linger for a thread)`, row: [st('Hold', -0.5, '−0.5'), st('Hold', -0.1, '−0.1'), st('Hold', 0.1, '+0.1'), st('Hold', 0.5, '+0.5')] });
  B.push({ label: `Fill: ${r.fill} node${r.fill === 1 ? '' : 's'} (stand-ins make up the rest)`, row: [st('Fill', -1, '−1'), st('Fill', 1, '+1')] });
  // its parts: what each names, and a list to pick from
  const nm = i => { const t = i && STU.items.get(i); return t ? t.rec.name : 'none'; };
  B.push({ label: 'Parts', kv: [['Stone', nm(r.start)], ['Board', nm(r.board)], ['Arch', nm(r.arch)], ['Bench', nm(r.bench)], ['Stand-ins', `${r.nodes.length} of ${NET_MAX}`]] });
  const P = NETC.pick && NETC.pick.id === it.id ? NETC.pick : null;
  B.push({ row: NET_ROLES.map(([k, l]) => ({ id: 'netpick:' + k, label: l + '...', act: 'i:netPick', v: k, on: !!P && P.role === k, dis: ld })) });
  if (P) {
    const kinds = netRoleKinds(P.role), cands = [...STU.items.values()].filter(t => t.id !== it.id && kinds.includes(t.kind));
    if (P.role === 'nodes') {
      const full = r.nodes.length >= NET_MAX;
      sqPaged(B, `Stand-ins: objects, shapes, empties (${cands.length})`, cands.map(t => { const k = r.nodes.indexOf(t.id); return { id: 'netn:' + t.id, label: (k >= 0 ? `✓ ${k + 1}. ` : '') + t.rec.name, sub: KIND_NAME[t.kind], act: 'i:netNode', v: t.id, on: k >= 0, dis: ld || (k < 0 && full) }; }), NETC.page, 'netPg');
      B.push({ p: 'Press to add or take out. They are used in this order: the first fill of them stand in while nobody else is there.', c: 'faint' });
    } else {
      const rows = [{ id: 'netr:', label: 'None', sub: '', act: 'i:netRole', v: '', on: !r[P.role], dis: ld }].concat(cands.map(t => ({ id: 'netr:' + t.id, label: t.rec.name, sub: KIND_NAME[t.kind], act: 'i:netRole', v: t.id, on: r[P.role] === t.id, dis: ld })));
      sqPaged(B, { start: 'The stone: a shape or object pressed to play', board: 'The board: a shape, screen or object (its materials named Board)', arch: 'The arch: a trigger cube walked through to join', bench: 'The bench: a trigger cube to watch from' }[P.role] + ` (${cands.length})`, rows, NETC.page, 'netPg');
    }
  }
  const s = r.start && STU.items.get(r.start), p = s && s.rec.press;
  if (s && (!p || !(p.do && p.do.length) || p.who === 'own')) B.push({ p: `${s.rec.name} needs a press for everyone with at least one entry (its own card, Press) to start a game.`, c: 'amber' });
  if (!r.start) B.push({ p: 'No stone: threads still form, but no game can start.', c: 'faint' });
  if (!r.arch) B.push({ p: 'No arch: everyone at the circle is a node (unless on the bench).', c: 'faint' });
  const b = r.board && STU.items.get(r.board);
  if (b && b.kind === 'o' && b.model && !cvsModelMats(b, NETB_NAME, NETB_MATS).length) B.push({ p: `${b.rec.name} has no material named Board: the board's words show on none of it.`, c: 'amber' });
  if (b && b.kind === 'p' && b.rec.look === 'hide') B.push({ p: `${b.rec.name} hides things: the board's words do not show on it.`, c: 'amber' });
}
// a stepper's new value, held at the record's limits (normNet rounds)
const netNudge = (it, k, d, lo, hi) => { if (it.kind === 'n' && !it.rec.locked) setRec(it.id, { [k]: clamp(it.rec[k] + (+d || 0), lo, hi) }); };
Object.assign(ITEM_ACT, {
  netNear: (it, d) => netNudge(it, 'near', d, 0.3, 3),
  netHold: (it, d) => netNudge(it, 'hold', d, 0.3, 10),
  netFill: (it, d) => netNudge(it, 'fill', d, 0, NET_MAX),
  netPick: (it, v) => { if (it.kind !== 'n') return; NETC.pick = NETC.pick && NETC.pick.id === it.id && NETC.pick.role === v ? null : NET_ROLES.some(([k]) => k === v) ? { id: it.id, role: v } : null; NETC.page = 0; },
  netPg: (it, d) => { NETC.page = Math.max(0, NETC.page + (+d || 0)); },
  netRole: (it, v) => {
    const P = NETC.pick;
    if (it.kind !== 'n' || it.rec.locked || !P || P.id !== it.id || P.role === 'nodes') return;
    const t = v && STU.items.get(v);
    if (v && (!t || !netRoleKinds(P.role).includes(t.kind) || v === it.id)) return;
    setRec(it.id, { [P.role]: v || undefined });
    NETC.pick = null;
  },
  netNode: (it, v) => {
    const t = STU.items.get(v);
    if (it.kind !== 'n' || it.rec.locked || !t || !NET_NODE_KINDS.includes(t.kind)) return;
    const n = it.rec.nodes, k = n.indexOf(v);
    if (k < 0 && n.length >= NET_MAX) return;
    setRec(it.id, { nodes: k >= 0 ? n.filter(i => i !== v) : n.concat([v]) });
  },
});
PANE_ONLY.push('netPick', 'netPg');
Object.assign(NET_ACT, { netStart: v => netStart(v) });   // (Start, which anyone may press, as the stone: e7_explore.js act)
// Add > Network: one with the defaults (near 1.1 m, hold 1.5 s, fill 8), its parts picked on its card
function addNetwork() {
  if (!canAdd('n')) return '';
  const id = newId();
  change(() => putItem(id, 'n', norm('n', { name: nameFor('Network') }, id)));
  select(id);
  NETC.pick = null;
  sfxAct('place', 'world', null);
  return id;
}
// Duplicate: its settings only (a second game of its own: its stand-ins, stone, board, arch, bench and events stay the
// first one's, so the two never show and hide the same stand-ins)
function duplicateNetwork(it) {
  if (!canAdd('n')) return '';
  const r = it.rec, nid = newId();
  change(() => putItem(nid, 'n', norm('n', { name: nameFor(r.name.replace(/ \d+$/, '')), near: r.near, hold: r.hold, fill: r.fill, beat: r.beat, weave: r.weave, shortcut: r.shortcut }, nid)));
  select(nid);
  sfxAct('place', 'world', null);
  return nid;
}
const NET_ADD = 'People become a network: two who linger close get a thread, islands take colours, and a game (its stone pressed) sends a spark along the threads. Pick its stand-ins, stone, board, arch and bench on its card. Who stands close to whom is shared with this room until the next game.';
