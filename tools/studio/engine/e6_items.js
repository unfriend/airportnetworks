//#from e4_explore

// ================================================================== ITEMS ==
// What is placed in the scene: objects (a model file placed once; one file may be placed many times), trigger cubes,
// sounds, cut-outs (a box that hides the part of one object's model inside it: e6b_cuts.js), groups (items that move
// together: e6c_groups.js), shapes (a cube, a ball, a cylinder or a plane, in a colour or hiding what is behind it) and
// empties (a point to place sounds at, seen only while editing: e6d_shapes.js). Any of them may be locked in place, and
// the scene has its settings (e6d_shapes.js); an object, a shape or an empty may move (a motion: e6e_motion.js, drawn over
// its placed pose, its record never changed), and so may a sound along a recorded path (e6f_path.js). Each has a record (as in
// layout.json, without its id), checked the same way wherever it comes from (the layout, the room, an edit here), so a
// record taken and given back is the same. Records are never changed in place:
// each change is a new record (the shared room keeps the old one to compare with).
const STU = {
  scene: '', listing: 'none', files: [], fileMap: new Map(), items: new Map(),
  saved: '', savedAt: 0, savedBy: '', layoutAt: 0, bad: 0, badWhy: [], badTex: 0, note: '', saveNote: '', upNote: '', saving: false, loadAsk: 0, draft: null, mine: 0,
  sel: '', hover: '', pick: null, edit: false, gen: 0, write: false, t0: performance.now(), seen: new Set(), act: 0, libRev: 0, rev: 0, head: null,
  follow: '', bones: '', bonePage: 0,   // (a sound picking an object to follow; its card's list of bones open, and its page)
  cutTo: '', whole: new Set(), cutF: new Set(), ray: null,   // (a cut-out picking the object it cuts; the cut-outs previewed whole here, and cut; the click that selected an object)
  gpick: null,   // (a group picking its members: { id, made, step })
  txp: null,   // (a cube picking an object, its material, a slot and a picture for its texture changes: { id, step, on, mat, slot, page }; e6i_tex.js)
  plp: null, badPlay: 0,   // (a cube picking what it starts: { id, step, on, what, clip, how, when, page }; the starts a layout lost: e6n_plays.js)
  stId: '', fresh: false,   // (the station whose state was applied last; a scene opened for a circle made for it: collabApply)
  settings: { others: 'shown', real: 'device' }, lockSaid: null, lobbyAt: 0,   // (the scene's settings: normSettings; a lock's refusal just said; the lobby)
  keyPick: '',   // (a cube picking the item it reacts to, its key: v140)
  livePick: '',   // (a live sound whose card lists the scene's sounds, to be a file again: v162)
  trkList: '', pupSlot: '',   // (the card's list of trackers open, for an item; a puppet's part whose trackers are listed: e6k_trk.js, e6l_puppet.js)
};
// a sound whose source is the room's live sound (v162: tools/output/SPEC.md "v162" 5), streamed by the output page: a
// reserved name no upload can make (no folder, no sound extension), never fetched or decoded (liveEmit)
const LIVE_FILE = '@live', isLive = it => !!(it && it.kind === 's' && it.rec.file === LIVE_FILE);
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000, r4 = v => Math.round(v * 1e4) / 1e4;
const nz = v => (v === 0 ? 0 : v);   // (no -0)
const fin = v => typeof v === 'number' && isFinite(v);
const okId = s => typeof s === 'string' && /^[a-z0-9]{6}$/.test(s);
const words = (s, n) => String(s).replace(/\s+/g, ' ').trim().slice(0, n);
const vecOf = (a, n, lim) => (Array.isArray(a) && a.length === n && a.every(v => fin(v) && Math.abs(v) <= lim) ? a : null);
// A record's checks. A field given with a wrong type makes the record bad (it is ignored, or dropped from a layout); a
// field left out takes its default; numbers are clamped and rounded (p to the mm, a turn to 4 decimals, a size to 4
// significant figures), and every check gives back what it is given once checked
function norm(kind, x, id) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const has = k => x[k] !== undefined;
  const name = d => (!has('name') ? d : typeof x.name === 'string' && x.name.trim() ? words(x.name, 60) : null);
  if (kind === 'g') {
    // a group: its name and its members by id (this scene's objects, sounds and cubes; ids that are not ids dropped, as a
    // cube's lists drop them; which of them are here, and in which group, is worked out where it is used: groupOf)
    if (!Array.isArray(x.items)) return null;
    const r = { name: name('Group'), items: [...new Set(x.items.filter(okId))].slice(0, GROUP_ITEMS) };
    // (a placed prefab's link, P5: normPf; a bad one makes the record bad, as any field does)
    const pf = normPf(x.pf);
    if (pf !== undefined) r.pf = pf;
    return lockOf(x, r);
  }
  if (kind === 'q') return normSeq(x, name, id);   // (a sequence: no place; e6s_seq.js)
  if (kind === 'n') return normNet(x, name, id);   // (a network: no place; e6zn_net.js)
  const p = vecOf(x.p, 3, 1000);
  if (!p) return null;
  const P = p.map(v => nz(r3(v)));
  const one = (k, list, d) => (!has(k) ? d : list.includes(x[k]) ? x[k] : null);
  if (kind === 'o') {
    if (!okFile(x.file)) return null;
    let q = [0, 0, 0, 1];
    if (has('q')) {
      const v = vecOf(x.q, 4, 2), n = v ? Math.hypot(...v) : 0;
      if (!v || n < 1e-6) return null;
      q = (Math.abs(n - 1) > 2e-3 ? v.map(c => c / n) : v).map(c => nz(r4(c)));
    }
    if (has('s') && !(fin(x.s) && x.s > 0)) return null;
    const s = has('s') ? +Math.min(1e4, Math.max(1e-4, x.s)).toPrecision(4) : 1;
    const r = { name: name(stem(x.file)), file: x.file, p: P, q, s, light: one('light', ['lit', 'scan'], 'lit'), clip: !has('clip') ? '' : typeof x.clip === 'string' ? x.clip.slice(0, 120) : null,
      anim: one('anim', ['loop', 'once', 'off', 'move'], 'loop'), start: one('start', ['always', 'shown'], 'always') };
    gaitKeep(x, r);   // (As it moves, v164: its standing clip and its stride's factor, kept only when set; e6y_walks.js)
    // its faces, kept only when set: both sides, or inside out (absent, or null: as in its file)
    if (x.faces != null) r.faces = ['both', 'inside'].includes(x.faces) ? x.faces : null;
    // its tint (#rrggbb, lower case) and brightness (a factor, 0.25 to 4, to 2 decimals; 1 is none), each kept only when
    // set (v125): its colours as loaded times the tint, times the brightness (applyTint); anything else makes it bad
    if (x.tint != null) r.tint = typeof x.tint === 'string' && /^#[0-9a-f]{6}$/i.test(x.tint) ? x.tint.toLowerCase() : null;
    if (x.bright != null) { if (!fin(x.bright) || x.bright <= 0) r.bright = null; else { const k = r2(Math.min(4, Math.max(0.25, x.bright))); if (k !== 1) r.bright = k; } }
    // its cut-outs locked (v124), kept only when set: true; absent, false or null: not; anything else makes it bad
    if (x.cutsLocked === true) r.cutsLocked = true; else if (x.cutsLocked != null && x.cutsLocked !== false) r.cutsLocked = null;
    if (x.behaviour != null) r.behaviour = normBehaviour(x.behaviour);   // (its behaviour, kept only when set: e6g_behave.js)
    if (x.motion != null) r.motion = normMotion(x.motion);   // (its motion, kept only when set: e6e_motion.js)
    if (x.path != null) r.path = normPath(x.path);   // (its recorded path, kept only when set: e6f_path.js)
    if (x.trk != null) r.trk = normTrk(x.trk);   // (the tracker it follows, kept only when set: e6k_trk.js)
    if (x.puppet != null) r.puppet = normPuppet(x.puppet);   // (worn with trackers, kept only when set: e6l_puppet.js)
    if (x.press != null) { const pr = normPressRec(x.press); if (pr === null) return null; if (pr) r.press = pr; }   // (what pressing and pointing at it do, kept only when it has an entry: e6t_press.js)
    if (x.stream != null) { const t = streamKeep(x.stream, kind); if (t === null) return null; if (t) r.stream = t; }   // (its streams to the output page, v158: e6v_stream.js)
    if (x.trail != null) { const t = trailKeep(x.trail); if (t === null) return null; r.trail = t; }   // (a trail of light behind it, v158: e6x_trails.js)
    return lockOf(x, showsOf(x, grabOf(x, r)));
  }
  if (kind === 'c') {
    const sz = has('size') ? vecOf(x.size, 3, 1000) : [1.2, 2, 1.2];
    if (!sz || (has('yaw') && !fin(x.yaw))) return null;
    let yaw = has('yaw') ? x.yaw : 0;
    if (Math.abs(yaw) > 3.1416) yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    // (its lists: any of this scene's items, other cubes too, v154: switched off and on; never itself, dropped as a bad id is)
    const ids = k => (!has(k) ? [] : Array.isArray(x[k]) ? [...new Set(x[k].filter(i => okId(i) && i !== id))].slice(0, 400) : null);
    const r = { name: name('Cube'), p: P, yaw: nz(r4(yaw)), size: sz.map(v => r3(Math.min(100, Math.max(0.05, v)))), mode: one('mode', ['while', 'stay'], 'while'), show: ids('show'), hide: ids('hide') };
    // the pictures it puts on objects while it is active for you, kept only when there are any (an entry that is not one
    // dropped, at most 16: e6i_tex.js); not a list (and not null) makes the record bad
    if (x.tex != null) { const t = Array.isArray(x.tex) ? normTex(x.tex) : null; if (!t) return null; if (t.length) r.tex = t; }
    // what it starts as you walk in or out, kept only when there is something (an entry that is not one dropped, at most
    // 16: e6n_plays.js); not a list (and not null) makes the record bad
    if (x.plays != null) { const t = Array.isArray(x.plays) ? normPlays(x.plays) : null; if (!t) return null; if (t.length) r.plays = t; }
    // what it sends to the output page (v157, e6u_send.js: the owner's opt-in; no send, nothing about it is ever sent), kept
    // only when there is an entry; not a list (and not null) makes the record bad
    if (x.send != null) { const t = sendKeep(x.send, 'c'); if (t === null) return null; if (t) r.send = t; }
    // works for everyone here (v137), kept only when set: true; absent, false or null: each person's own; anything else
    // makes it bad
    if (x.all === true) r.all = true; else if (x.all != null && x.all !== false) r.all = null;
    // the item it reacts to, its key (v140), kept only when set: an object's, a shape's or an empty's id; the cube is then
    // active while that item's middle is inside it, for everyone here (people walking in do nothing); anything else bad
    if (x.key != null) r.key = okId(x.key) ? x.key : null;
    if (x.stream != null) { const t = streamKeep(x.stream, kind); if (t === null) return null; if (t) r.stream = t; }   // (its streams to the output page, v158: e6v_stream.js)
    return lockOf(x, r);
  }
  if (kind === 's') {
    if (!okFile(x.file) || (has('vol') && !fin(x.vol)) || (has('r') && !fin(x.r)) || (has('loop') && typeof x.loop !== 'boolean')) return null;
    // what it follows, kept only when set: an object (on: its id), a bone of its model (bone: its name, '' or none the
    // whole model), at an offset (o: metres in the target's frame, turned but not scaled; [0, 0, 0] is none); a bone or
    // an offset with no object is dropped, whatever it is (checked only with an object)
    const on = has('on'), o = on && has('o') ? vecOf(x.o, 3, 1000) : null;
    if (on && (!okId(x.on) || (has('bone') && typeof x.bone !== 'string') || (has('o') && !o))) return null;
    const live = x.file === LIVE_FILE;
    const r ={ name: name(live ? 'Live sound' : stem(x.file)), file: x.file, p: P, vol: has('vol') ? r2(Math.min(2, Math.max(0, x.vol))) : 1, r: has('r') ? r2(Math.min(20, Math.max(0.1, x.r))) : 1.5,
      loop: has('loop') ? x.loop : true, start: one('start', ['always', 'shown'], 'always') };
    if (on) {
      r.on = x.on;
      const bone = has('bone') ? x.bone.slice(0, 120) : '';
      if (bone) r.bone = bone;
      const O = o ? o.map(v => nz(r3(v))) : null;
      if (O && O.some(v => v !== 0)) r.o = O;
    }
    // a voice recorded with an item's movement (v125, e6j_voice.js), kept only when set: the item whose recorded path it
    // plays with (sync: its id), where in its file that path's start is (skip: s, -10 to 600, to the ms; 0 none) and how
    // long of it plays (len: s, to 600, to the ms); a skip or a len without sync is dropped
    if (x.sync != null && !live) {   // (a live sound plays with nothing: sync, skip and len dropped)
      if (!okId(x.sync) || (has('skip') && !fin(x.skip)) || (has('len') && !(fin(x.len) && x.len > 0))) return null;
      r.sync = x.sync;
      const sk = has('skip') ? nz(r3(clamp(x.skip, -10, 600))) : 0;
      if (sk) r.skip = sk;
      if (has('len')) r.len = r3(Math.min(600, Math.max(0.001, x.len)));
    }
    if (x.path != null) r.path = normPath(x.path);   // (its recorded path: kept while it follows something, played once it does not)
    if (x.stream != null) { const t = streamKeep(x.stream, kind); if (t === null) return null; if (t) r.stream = t; }   // (its streams to the output page, v158: e6v_stream.js)
    if (x.trail != null) { const t = trailKeep(x.trail); if (t === null) return null; r.trail = t; }   // (a trail of light behind it, v158: e6x_trails.js)
    return lockOf(x, showsOf(x, r));
  }
  if (kind === 'x') {
    // a cut-out: the object it cuts (on, required), and its middle, turn and size in that object's frame, turned but not
    // scaled (metres): p to the mm, a full turn to 4 decimals, each side 1 cm to 50 m to the mm
    if (!okId(x.on)) return null;
    const q = has('q') ? quatOf(x.q) : [0, 0, 0, 1], sz = has('size') ? vecOf(x.size, 3, 1000) : [0.8, 2, 0.4];
    if (!q || !sz) return null;
    const r = { name: name('Cut-out'), on: x.on, p: P, q, size: sz.map(v => nz(r3(Math.min(50, Math.max(0.01, v))))) };
    return lockOf(x, r);
  }
  if (kind === 'p') {
    // a shape: cube, sphere, cylinder, plane or goggles (v197), a full turn, its size per axis (1 cm to 100 m, to the mm; a plane's z
    // kept but unused), its colour (#rrggbb, lower case) and its look: in its colour, or hiding what is behind it
    const q = has('q') ? quatOf(x.q) : [0, 0, 0, 1], sz = has('size') ? vecOf(x.size, 3, 1000) : null;
    if (!q || (has('size') && !sz) || (has('colour') && !(typeof x.colour === 'string' && /^#[0-9a-f]{6}$/i.test(x.colour)))) return null;
    const shape = one('shape', SHAPE_KINDS, 'cube');
    const r = { name: name('Shape'), shape, p: P, q, size: (sz || SHAPE_SIZE[shape] || [0.5, 0.5, 0.5]).map(v => nz(r3(Math.min(100, Math.max(0.01, v))))),
      colour: has('colour') ? x.colour.toLowerCase() : SHAPE_COL, look: one('look', ['colour', 'hide'], 'colour') };
    if (x.behaviour != null) r.behaviour = normBehaviour(x.behaviour);
    if (x.motion != null) r.motion = normMotion(x.motion);
    if (x.path != null) r.path = normPath(x.path);
    if (x.trk != null) r.trk = normTrk(x.trk);
    if (x.press != null) { const pr = normPressRec(x.press); if (pr === null) return null; if (pr) r.press = pr; }   // (e6t_press.js)
    if (x.stream != null) { const t = streamKeep(x.stream, kind); if (t === null) return null; if (t) r.stream = t; }   // (its streams to the output page, v158: e6v_stream.js)
    if (x.trail != null) { const t = trailKeep(x.trail); if (t === null) return null; r.trail = t; }   // (a trail of light behind it, v158: e6x_trails.js)
    // (v373, FORMAT networks-80: goggles may name the extra they start, HOST.extras, kept only when set; absent, '' or
    // 'flight': the shell's flight through the cell; anything else, or on another shape, makes it bad: e6z_goggles.js)
    if (x.game != null && x.game !== '' && x.game !== 'flight') { if (shape !== 'goggles' || typeof x.game !== 'string' || !/^[a-z][a-z0-9-]{1,30}$/.test(x.game)) return null; r.game = x.game; }
    return lockOf(x, showsOf(x, grabOf(x, r)));
  }
  if (kind === 'e') {
    // an empty: a point and a full turn (and a motion: a sound following it moves with it)
    const q = has('q') ? quatOf(x.q) : [0, 0, 0, 1];
    if (!q) return null;
    const r = { name: name('Empty'), p: P, q };
    if (x.behaviour != null) r.behaviour = normBehaviour(x.behaviour);
    if (x.motion != null) r.motion = normMotion(x.motion);
    if (x.path != null) r.path = normPath(x.path);
    if (x.trk != null) r.trk = normTrk(x.trk);
    if (x.stream != null) { const t = streamKeep(x.stream, kind); if (t === null) return null; if (t) r.stream = t; }   // (its streams to the output page, v158: e6v_stream.js)
    if (x.trail != null) { const t = trailKeep(x.trail); if (t === null) return null; r.trail = t; }   // (a trail of light behind it, v158: e6x_trails.js)
    return lockOf(x, showsOf(x, r));
  }
  if (kind === 'v') return normScreen(x, P, has, name, one);   // (a screen: e6q_screens.js)
  if (kind === 'd') return normPainting(x, P, has, name, one);   // (a painting: strokes drawn in the air, e6r_paint.js)
  if (kind === 'k') return normLink(x, P, has, name, one);   // (a link card, v297: e6zp_link.js)
  if (kind === 'w') return normDnet(x, P, has, name, one);   // (a data network, slice N2: e6zp_dnet.js)
  return null;
}
// in which sessions it shows (v137), kept only when set: 'ar' (only in AR) or 'vr' (only in VR, and on a page); absent or
// null: both; anything else makes it bad (shownHere)
function showsOf(x, r) {
  if (x.shows === 'ar' || x.shows === 'vr') r.shows = x.shows; else if (x.shows != null) r.shows = null;
  return r;
}
// anyone may move it (v140), kept only when set: true; absent, false or null: only while editing; anything else makes it
// bad. Objects and shapes (GRAB_KINDS): carried by a headset's grip or dragged along the floor on a page without editing
function grabOf(x, r) {
  if (x.grab === true) r.grab = true; else if (x.grab != null && x.grab !== false) r.grab = null;
  return r;
}
const GRAB_KINDS = ['o', 'p'];
// what a cube may react to as its key (v140): an object, a shape or an empty
const KEY_KINDS = ['o', 'p', 'e'];
// a lock is no reason not to move it here; the room's story lock is (editLocked), as is its own lock (lockWhy). A data
// network (V2, e6zp_dnet.js): anyone unless its record says only editing (grab 'edit')
const visitMove = it => !!(it && it.rec && (it.kind === 'w' ? it.rec.grab !== 'edit' : it.rec.grab && GRAB_KINDS.includes(it.kind)) && !editOn() && STU.scene && !editLocked() && !it.rec.locked && !it.rec.trk && !it.rec.puppet);
// a placed prefab's link (P5, e6zq_prefab.js; prefab.js has the plain parts): its prefab (scene, path, name), the version it
// holds (saved, the prefab file's) and one Undo kept out (kept), its pose (at, a place within 1 km as a record's is; yaw, a
// turn about the vertical; s, its size), each record its prefab placed (pids: the prefab's ids, ids: this scene's; a pair
// with either not an id, or named twice, dropped), unlinked (off: true). undefined: none; null: bad
const PF_STAMP = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{1,3})?Z$/, PF_IDS = 1000;
function normPf(x) {
  if (x === undefined || x === null) return undefined;
  if (typeof x !== 'object' || Array.isArray(x) || !okScene(x.scene) || !isPfPath(x.path)) return null;
  const stamp = v => typeof v === 'string' && PF_STAMP.test(v);
  if (!stamp(x.saved) || (x.kept !== undefined && !stamp(x.kept)) || (x.name !== undefined && typeof x.name !== 'string') || (x.off !== undefined && typeof x.off !== 'boolean')) return null;
  const at = vecOf(x.at, 3, 1000);
  if (!at || !fin(x.yaw) || !fin(x.s) || !(x.s > 0) || !Array.isArray(x.pids) || !Array.isArray(x.ids) || x.pids.length !== x.ids.length) return null;
  let yaw = x.yaw;
  if (Math.abs(yaw) > 3.1416) yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  const pids = [], ids = [], sp = new Set(), si = new Set();
  x.ids.forEach((id, i) => { const p = x.pids[i]; if (okId(id) && okId(p) && !si.has(id) && !sp.has(p) && ids.length < PF_IDS) { sp.add(p); si.add(id); pids.push(p); ids.push(id); } });
  const r = { scene: x.scene, path: x.path, name: x.name && x.name.trim() ? words(x.name, 60) : stem(x.path), saved: x.saved };
  if (x.kept) r.kept = x.kept;
  Object.assign(r, { at: at.map(v => nz(r3(v))), yaw: nz(r4(yaw)), s: Number(Math.min(1e4, Math.max(1e-4, x.s)).toPrecision(6)), pids, ids });
  if (x.off === true) r.off = true;
  return r;
}
// a record's lock, kept only when set (locked: true; absent, false or null: not locked; anything else makes it bad), last
// of its fields; and the record itself checked (null when a field was bad)
function lockOf(x, r) {
  if (Object.values(r).includes(null)) return null;
  if (x.locked !== undefined && x.locked !== null && typeof x.locked !== 'boolean') return null;
  if (x.locked === true) r.locked = true;
  return r;
}
// a turn as a record keeps it: four numbers, normalised, to 4 decimals (null: not a turn)
function quatOf(a) {
  const v = vecOf(a, 4, 2), n = v ? Math.hypot(...v) : 0;
  if (!v || n < 1e-6) return null;
  return (Math.abs(n - 1) > 2e-3 ? v.map(c => c / n) : v).map(c => nz(r4(c)));
}
const KIND_NAME = { o: 'object', c: 'trigger cube', s: 'sound', x: 'cut-out', g: 'group', p: 'shape', e: 'empty', v: 'screen', d: 'painting', q: 'sequence', n: 'network', k: 'link card', w: 'data network' };
const KIND_PLURAL = { o: 'objects', c: 'trigger cubes', s: 'sounds', x: 'cut-outs', g: 'groups', p: 'shapes', e: 'empties', v: 'screens', d: 'paintings', q: 'sequences', n: 'networks', k: 'link cards', w: 'data networks' };
// what a group may hold (a cut-out belongs to its object and moves with it), and at most how many ids its record keeps
const GROUP_KINDS = ['o', 's', 'c', 'p', 'e', 'v', 'd', 'k', 'w'], GROUP_ITEMS = 760;
// what a sound may follow: an object (its whole model or a bone), a shape or an empty (where it is)
const FOLLOW_KINDS = ['o', 'p', 'e'];
// (what may show only in AR or only in VR, v137: objects, sounds, shapes and empties)
const SHOWS_KINDS = ['o', 's', 'p', 'e', 'v', 'd', 'k', 'w'];
// shapes: the kinds, each's size when placed (a cube 50 cm, a ball 50 cm across, a cylinder 50 cm across and 1 m tall, a
// plane 1 m square, upright), and the colour one starts in
// (v197: and the VR goggles, 18 by 9 by 10 cm, worn in a headset: e6z_goggles.js; the four primitives are SHAPE_PRIMS, what
// a shape's card switches between)
const SHAPE_PRIMS = ['cube', 'sphere', 'cylinder', 'plane'], SHAPE_KINDS = SHAPE_PRIMS.concat(['goggles']);
const SHAPE_SIZE = { cube: [0.5, 0.5, 0.5], sphere: [0.5, 0.5, 0.5], cylinder: [0.5, 1, 0.5], plane: [1, 1, 0.01], goggles: [0.18, 0.09, 0.1] }, SHAPE_COL = '#c9d1dc';

// ------------------------------------------------------------ the items --
const BOX1 = new THREE.BoxGeometry(1, 1, 1), HIDDEN = new THREE.MeshBasicMaterial({ visible: false });
// an item placed or changed: its record taken (glide: from the room, it glides there unless carried here)
function putItem(id, kind, rec, o) {
  let it = STU.items.get(id);
  if (it && it.kind !== kind) { removeItem(id); it = null; }
  if (!it) {
    if ([...STU.items.values()].filter(x => x.kind === kind).length >= LIMITS[kind]) return null;
    it = makeItem(id, kind);
    STU.items.set(id, it);
  }
  const was = it.rec;
  it.rec = rec;
  STU.rev++;
  applyRec(it, was, !!(o && o.glide) && !!was);
  return it;
}
function makeItem(id, kind) {
  const it = { id, kind, rec: null, holder: null, a: 0, sa: 0, fa: 0, shown: false, heard: false, first: true, shownAt: performance.now(), gl: null, carry: false, act: false, since: 0, inside: false, ended: false };
  if (kind === 'o') {
    it.holder = new THREE.Group();
    it.slot = uwOwn(new THREE.Group()); it.slot.matrixAutoUpdate = false; it.holder.add(it.slot);   // (never moved: its identity matrix stands)
    it.grey = LOOKS.grey(); GL.items.add(it.grey.group);
    it.grey.group.updateMatrixWorld = walkShown;   // (hidden once its model is in: not walked, v235)
    it.grey.group.userData.id = id;
    it.greyHit = LOOKS.unseen(new THREE.Mesh(BOX1, HIDDEN)); it.greyHit.scale.setScalar(0.4); it.greyHit.position.y = 0.2; it.greyHit.userData.id = id;
    it.greyHit.updateMatrix(); it.greyHit.matrixAutoUpdate = false; uwOwn(it.greyHit);   // (v242: never moved in its group, so not made again at every walk; nor the proxy and its edges, set as a model is built)
    it.grey.group.add(it.greyHit);
    it.proxy = uwOwn(new THREE.Mesh(BOX1, HIDDEN)); it.proxy.userData.id = id; it.proxy.visible = false; it.proxy.matrixAutoUpdate = false;
    it.slot.add(it.proxy);
    it.hidBox = uwOwn(LOOKS.hidBox()); it.hidBox.matrixAutoUpdate = false; it.slot.add(it.hidBox);   // (its unseen box's edges, where a cube hides it from you while editing)
  } else if (kind === 'c') {
    it.look = LOOKS.cube(id);
    it.holder = it.look.body;
    it.look.fill.userData.id = id;
    for (const c of it.look.corners) c.userData.id = id;
    GL.edit.add(it.look.deco);
  } else if (kind === 'x') {
    it.look = LOOKS.cut(id);
    it.holder = it.look.body;
    it.look.hit.userData.id = id;
    for (const c of it.look.corners) c.userData.id = id;
    GL.edit.add(it.look.deco);
  } else if (kind === 'q' || kind === 'n') {
    // a sequence: no place and nothing to draw (its events act on other items; e6s_seq.js); nor a network (it draws its nodes'
    // rings and threads itself, e6zn_net.js)
    it.look = { col: SEQ_COL, drop() { /* nothing made */ } };
    it.holder = new THREE.Group();
  } else if (kind === 'g') {
    // a group: its pivot (the page's arrows hold it; the middle of its members, on the floor) and its box, drawn while
    // it is selected (e6c_groups.js)
    it.look = LOOKS.group(id);
    it.holder = new THREE.Group();
    GL.edit.add(it.look.deco);
  } else if (kind === 'p') {
    // a shape: its body is its holder (scaled to its size, turned as it is); its name and corners follow it (deco)
    it.look = LOOKS.shape(id);
    it.holder = it.look.body;
    it.look.mesh.userData.id = it.look.fill.userData.id = id;
    for (const c of it.look.corners) c.userData.id = id;
    GL.edit.add(it.look.deco);
  } else if (kind === 'v') {
    // a screen: its body is its holder (scaled to its width); its bar stands apart in the items' frame (e6q_screens.js)
    it.look = screenLook(id);
    it.holder = it.look.body;
    it.look.hit.userData.id = it.look.bar.userData.id = id;
    GL.edit.add(it.look.deco); GL.items.add(it.look.bar);
  } else if (kind === 'k') {
    // a link card: its body is its holder (scaled to its width), its name tag apart (e6zp_link.js)
    it.look = linkLook(id);
    it.holder = it.look.body;
    it.look.hit.userData.id = id;
    GL.edit.add(it.look.deco);
  } else if (kind === 'w') {
    // a data network: its body is its holder (scaled to its width), NETD's drawing inside it; its tag apart, its card and
    // the pointed-at node's name roots of their own in the items' frame (e6zp_dnet.js)
    it.look = dnetLook(id);
    it.holder = it.look.body;
    it.look.hit.userData.id = id;
    GL.edit.add(it.look.deco);
  } else if (kind === 'd') {
    // a painting: its strokes' meshes in its holder (scaled to its size), its box unseen (e6r_paint.js)
    it.look = paintLook(id);
    it.holder = it.look.body;
    it.look.hit.userData.id = id;
    GL.edit.add(it.look.deco);
  } else if (kind === 'e') {
    it.look = LOOKS.empty(id);
    it.holder = it.look.group;
    it.look.hit.userData.id = id;
  } else {
    it.look = LOOKS.speaker(id);
    it.holder = it.look.group;
    it.look.hit.userData.id = id;
    GL.edit.add(it.look.ring); GL.edit.add(it.look.link);
  }
  it.holder.userData.id = id;
  if (it.look && it.look.deco && it.look.deco !== it.holder) { it.holder.__deco = it.look.deco; it.look.deco.__of = id; }   // (v247: its look's root walked whenever it is: wkTouch, e2_scene.js)
  GL.items.add(it.holder);
  return it;
}
function removeItem(id) {
  const it = STU.items.get(id);
  if (!it) return;
  STU.items.delete(id); STU.rev++;
  if (it.kind === 'o') { mirDrop(it); dropModel(it); libRelease(it.E, id); it.grey.group.parent && it.grey.group.parent.remove(it.grey.group); it.grey.drop(); }
  else { if (it.kind === 'v') screenDrop(it); if (it.kind === 'd') paintDrop(it); if (it.kind === 'k') linkDrop(it); if (it.kind === 'w') dnetDrop(it); it.look.drop(); for (const k of ['deco', 'ring', 'link']) if (it.look[k]) GL.edit.remove(it.look[k]); }
  if (it.kind === 's') emitStop(it, true);
  if (it.kind === 'n') netDrop(it);   // (its outcome here: e6zn_net.js)
  if (it.tick) { GL.edit.remove(it.tick); it.tick.userData.drop(); }
  if (it.tag) { GL.edit.remove(it.tag); it.tag.userData.drop(); }   // (a model's tag: modelTag)
  if (it.holder.parent) it.holder.parent.remove(it.holder);
  if (GL.tc && (GL.tc.object === it.holder || (GL.tc.object === TCP && TCP.userData.id === id))) GL.tc.detach();
  ghostDrop(id);
  if (STU.sel === id) STU.sel = '';
  if (STU.hover === id) STU.hover = '';
  if (STU.follow === id) STU.follow = '';
  if (STU.cutTo === id) STU.cutTo = '';
  if (STU.txp && (STU.txp.id === id || STU.txp.on === id)) STU.txp = null;   // (a cube's texture pick, its cube or its object gone)
  if (STU.plp && (STU.plp.id === id || STU.plp.on === id)) STU.plp = null;   // (a cube's pick of what it starts: e6n_plays.js)
  if (STU.prp && (STU.prp.id === id || STU.prp.on === id)) STU.prp = null;   // (an item's pick of what a reaction acts on: e6t_press.js)
  STU.pr.delete(id); STU.prOwn.delete(id); PRESS.try.delete(id); PRESS.hv.delete(id); PRESS.last.delete(id);
  TRG.on.delete(it);
  if (STU.gpick && STU.gpick.id === id) STU.gpick = null;
  if (it.kind === 'g' && it.base) groupRelease(it);   // (a group gone while carried: its members let go)
  STU.whole.delete(id); STU.cutF.delete(id);
  STU.seen.delete(id);   // (a staying cube put back by Undo waits to be entered again)
  // (a hand holding it lets go: its change ends in the next headset frame, once nothing else is held, xrLost; the
  // page's arrows end theirs as the pointer comes up, TransformControls firing dragging-changed even when detached)
  for (const c of XR.ctrls || []) if (c.grab && c.grab.id === id) { c.grab = null; XR.lost = true; }
}
function clearItems() { for (const id of [...STU.items.keys()]) removeItem(id); emitAll(true); sndClear(); }
// where a record puts its item: its place, turn and scale (a cube's scale is its size; it stays level)
const _pp = new THREE.Vector3(), _pq = new THREE.Quaternion(), _ps = new THREE.Vector3(), _yUp = new THREE.Vector3(0, 1, 0);
function poseOf(it) {
  const r = it.rec;
  _pp.fromArray(r.p);
  if (it.kind === 'o') { _pq.fromArray(r.q); _ps.setScalar(r.s); }
  else if (it.kind === 'c') { _pq.setFromAxisAngle(_yUp, r.yaw); _ps.fromArray(r.size); }
  else if (it.kind === 'x') cutPose(it, _pp, _pq, _ps);   // (in the frame of the object it cuts: e6b_cuts.js)
  else if (it.kind === 'p') { _pq.fromArray(r.q); _ps.fromArray(r.size); }
  else if (it.kind === 'v' || it.kind === 'k' || it.kind === 'w') { _pq.fromArray(r.q); _ps.setScalar(r.w); }   // (a link card too: its width, e6zp_link.js; a data network, e6zp_dnet.js)
  else if (it.kind === 'd') { _pq.fromArray(r.q); _ps.setScalar(r.s); }
  else if (it.kind === 'e') { _pq.fromArray(r.q); _ps.set(1, 1, 1); }
  else { _pq.identity(); _ps.set(1, 1, 1); }
}
function applyRec(it, was, glide) {
  if (it.kind === 'g' || it.kind === 'q' || it.kind === 'n') return;   // (a group has no place of its own: its members have theirs; nor has a sequence or a network)
  if (glide && !it.carry) it.gl = { p: it.holder.position.clone(), q: it.holder.quaternion.clone(), s: it.holder.scale.clone(), t0: performance.now() };
  else if (!it.carry) { it.gl = null; poseOf(it); it.holder.position.copy(_pp); it.holder.quaternion.copy(_pq); it.holder.scale.copy(_ps); wkTouch(it.holder); }
  const r = it.rec;
  if (it.kind === 'o') {
    if (!was || was.file !== r.file) { itemFile(it); if (was) it.swNote = ''; }   // (a GLB switch's note on it: switchToGLB)
    if (!was || was.light !== r.light) applyLight(it);
    else {
      if (was.faces !== r.faces) applyFaces(it);
      if (was.tint !== r.tint || was.bright !== r.bright) applyTint(it);
    }
    if (!was || was.clip !== r.clip || was.anim !== r.anim || was.start !== r.start || was.idle !== r.idle) it.animKey = '';
  } else if (it.kind === 'c') it.look.name.userData.set(tagName(r), it.look.col, 0.085);
  else if (it.kind === 'x') it.look.name.userData.set('✂ ' + tagName(r), it.look.col, 0.075);
  else if (it.kind === 'p') it.look.set(r);   // (its tag, with its triangles: shapeStep)
  else if (it.kind === 'v') screenRec(it, was);   // (its playlist, look and width: e6q_screens.js)
  else if (it.kind === 'k') linkRec(it, was);   // (its words, address, picture and colour: e6zp_link.js)
  else if (it.kind === 'w') dnetRec(it, was, glide);   // (its tag; its data and look in its step; glide: from the room, its selection with it: e6zp_dnet.js)
  else if (it.kind === 'd') paintRec(it, was);   // (its strokes and words: e6r_paint.js)
  else if (it.kind === 'e') it.look.name.userData.set(tagName(r), it.look.col, 0.07);
  else {
    it.look.name.userData.set(tagName(r), it.look.col, 0.07);
    if (!was || was.file !== r.file) { emitStop(it, true); itemFile(it); }
    if (!was || was.loop !== r.loop || was.start !== r.start) { emitStop(it); it.ended = false; }
  }
}
// the file an item uses (once the scene's listing is known)
function itemFile(it) {
  if (isLive(it)) { it.F = null; return; }   // (the room's live sound: no file)
  if (STU.listing !== 'ok') return;
  if (it.kind === 'o') {
    const E = lib(it.rec.file);
    if (it.E !== E) { dropModel(it); libRelease(it.E, it.id); it.E = E; }
    E.users.add(it.id);
  } else if (it.kind === 's') it.F = isLive(it) ? null : snd(it.rec.file);   // (a live sound: no file, liveEmit)
}
function dropModel(it) {
  if (!it.model) return;
  for (const m of it.model.meshes) {
    for (const k of ['lit', 'scan']) for (const mat of [].concat(m.userData[k] || [])) mat.dispose();
    m.userData.lit = m.userData.scan = null;
    if (m.isSkinnedMesh && m.skeleton) m.skeleton.dispose();   // (a rigged clone's own bones' texture)
  }
  it.slot.remove(it.model.o);
  it.model = null; it.mixer = null; it.action = null; it.built = -1; it.animKey = ''; it.wIdle = null;   // (its standing action went with its mixer: e6y_walks.js)
  it.txOn = null; it.txSig = '';   // (a cube's pictures were on its materials, gone with them: e6i_tex.js)
  // (a clip a cube plays on it: its layers went with its mixer, and the run goes on by its clock on the new model: e6n_plays.js)
  it.tl = null; it.tAct = null;
  if (it.tr && it.tr.clip) it.tr.clip.layer = null;
}
function buildModel(it) {
  const E = it.E;
  dropModel(it);
  const c = libClone(E);
  it.slot.add(c.o);
  it.model = c; it.built = E.gen; it.aSet = -1; it.light = ''; it.animKey = '';
  c.o.userData.btSkip = true;   // (no look of the editing's under a model's own nodes: the looks' gathering passes over them, LOOKS.fill)
  it.mixer = E.clips.length ? new THREE.AnimationMixer(c.o) : null;
  // what the pointer finds: an unseen box round it (in its own units, so it turns and scales with it)
  const b = E.info.box;
  it.proxy.position.set((b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, (b[0][2] + b[1][2]) / 2);
  it.proxy.scale.set(Math.max(1e-4, b[1][0] - b[0][0]), Math.max(1e-4, b[1][1] - b[0][1]), Math.max(1e-4, b[1][2] - b[0][2]));
  it.hidBox.position.copy(it.proxy.position); it.hidBox.scale.copy(it.proxy.scale);
  it.proxy.updateMatrix(); it.hidBox.updateMatrix();   // (their matrices made here, the one place they change: matrixAutoUpdate off, v242)
  applyLight(it);
  if (cutsOn(it.id).length) cutPrep(it);   // (its cut-outs' addition to its materials, compiled with them below)
  warmModel(c.o);
  warmQueue(it);   // (a model a cube hides now, or one out of view, goes to the GPU before it shows: its pictures and triangles, a little a frame)
  if (it.fresh) placeFresh(it, it.fresh);
}
// its shaders compiled now (with the scene's lights, as when drawn), so a cube that shows it later does not stall the
// headset the moment it appears (a stand-in scene holds the lights and the model without taking them from their parents)
function warmModel(o) {
  const sc = new THREE.Scene();
  try { sc.children = GL.scene.children.filter(x => x.isLight).concat(o); GL.renderer.compile(sc, GL.camera); } catch (e) { /* compiled when first drawn */ }
  sc.children = [];
}
// A model goes to the GPU as soon as it is built, a little a frame (v137's lane D, studio-3), whether a cube hides it or it is out of view: else the frame that shows
// it uploads its geometry (a 400k-triangle scan, about 11 MB) and its pictures (a 4,096 px picture, 85 MB with its mipmaps)
// at once, a hitch of 50 to 150 ms on a Quest. Each frame, at most one picture (initTexture: its mipmaps too) or the next
// meshes up to about 150k triangles (drawn once, all together, into a 1 x 1 target of their own, never culled: the upload
// happens as a mesh is drawn); a model changed or removed meanwhile leaves the queue
const WUP = { q: [], rt: null, cam: null, sc: null, last: null, n: 0, texN: 0, drawN: 0, tris: 150000 };
function warmQueue(it) {
  if (!it.model || AWAY.freed || !(GL.renderer && GL.renderer.xr.isPresenting)) return;   // (a headset's hitch: a page's first view uploads as it draws)
  WUP.q = WUP.q.filter(w => w.it !== it);
  WUP.q.push({ it, model: it.model, texs: null, meshes: null });
}
function warmTextures(it) {
  const set = new Set();
  for (const m of it.model.meshes) for (const mat of [].concat(m.userData.lit || [])) for (const k of TEX_KEYS) { const t = mat && mat[k]; if (t && t.isTexture && t.image) set.add(t); }
  return [...set];
}
function warmUpStep() {
  if (!WUP.q.length || !GL.renderer || XR.stories) return;
  let w = WUP.q[0];
  while (w && (STU.items.get(w.it.id) !== w.it || w.it.model !== w.model || !w.it.model)) { WUP.q.shift(); w = WUP.q[0]; }
  if (!w) return;
  const R = GL.renderer;
  if (!w.texs) { w.texs = warmTextures(w.it); w.meshes = w.model.meshes.filter(m => m.geometry && m.visible !== false); }
  if (w.texs.length) { const t = w.texs.shift(); try { R.initTexture(t); WUP.texN++; } catch (e) { /* uploaded when first drawn */ } return; }
  const take = []; let tris = 0;
  while (w.meshes.length && (!take.length || tris < WUP.tris)) {
    const m = w.meshes.shift(), g = m.geometry;
    tris += (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3;
    take.push(m);
  }
  if (take.length) warmDraw(take);
  if (!w.meshes.length) { WUP.q.shift(); WUP.n++; }
}
function warmDraw(meshes) {
  const R = GL.renderer;
  if (!WUP.rt) { WUP.rt = new THREE.WebGLRenderTarget(1, 1); WUP.cam = new THREE.PerspectiveCamera(60, 1, 0.01, 100); WUP.sc = new THREE.Scene(); }
  const sc = WUP.sc, was = R.getRenderTarget(), xr = R.xr.enabled, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), cull = meshes.map(m => m.frustumCulled);
  try {
    sc.children = GL.scene.children.filter(x => x.isLight).concat(meshes);
    meshes.forEach(m => { m.frustumCulled = false; });
    R.xr.enabled = false; R.setRenderTarget(WUP.rt); R.render(sc, WUP.cam);
    WUP.drawN += meshes.length;
  } catch (e) { /* drawn (and uploaded) when first shown */ } finally {
    meshes.forEach((m, i) => { m.frustumCulled = cull[i]; });
    sc.children = [];
    R.setRenderTarget(was); R.xr.enabled = xr; R.setClearColor(cc, ca);
  }
}
function warmUpDispose() { WUP.q = []; if (WUP.rt) { WUP.rt.dispose(); WUP.rt = null; } for (const x of EW.keep) try { x.dispose(); } catch (e) { /* gone */ } EW.keep = []; }
// a file placed for the first time here: its units and up axis as its starting scale and turn, its lowest point on the
// floor with its middle where it was put, lit or as scanned, its first clip (stored in the record from then on)
function placeFresh(it, at) {
  it.fresh = null;
  const E = it.E;
  if (!E || !E.info) return;
  const g = E.guess, box = placedBox(E, g.q, g.s);
  const rec = norm('o', Object.assign({}, it.rec, {
    s: g.s, q: g.q, light: E.info.scan ? 'scan' : 'lit', clip: E.clips[0] ? E.clips[0].name : '',
    p: [at[0] - (box.min.x + box.max.x) / 2, -box.min.y, at[1] - (box.min.z + box.max.z) / 2],
  }));
  if (rec) putItem(it.id, 'o', rec);
  changed();
}
function applyLight(it) {
  if (!it.model) return;
  texOff(it);   // (its own pictures first, so a material as scanned made now takes its own colour picture: the cubes' go on again, e6i_tex.js)
  const mode = it.rec.light;
  for (const m of it.model.meshes) {
    if (mode === 'scan' && !m.userData.scan) m.userData.scan = Array.isArray(m.userData.lit) ? m.userData.lit.map(scanMat) : scanMat(m.userData.lit);
    m.material = mode === 'scan' ? m.userData.scan : m.userData.lit;
  }
  if (it.model.cut) cutMats(it);   // (as scanned, made just now: cut as the lit ones are)
  applyFaces(it);   // (and drawn on the sides its record says)
  applyTint(it);   // (in the colours its record says)
  it.light = mode; it.aSet = -1;
}
// its faces (rec.faces): as in its file (each material's own side, as loaded: side0), both sides, or inside out (only the
// back faces drawn, three.js turning their normals, so the light follows): on its own materials (each object's clones,
// libClone; lit and as scanned), so two objects of one file may differ; kept through a rebuild (buildModel, through
// applyLight) and with its cut-outs' addition (a new side compiles its program again, the addition with it)
const FACES = { both: THREE.DoubleSide, inside: THREE.BackSide };
function applyFaces(it) {
  if (!it.model) return;
  const f = FACES[it.rec.faces];
  for (const m of it.model.meshes) for (const k of ['lit', 'scan']) for (const mat of [].concat(m.userData[k] || [])) {
    if (mat.userData.side0 === undefined) mat.userData.side0 = mat.side;
    const want = f !== undefined ? f : mat.userData.side0;
    if (mat.side !== want) { mat.side = want; mat.needsUpdate = true; }
  }
}
// its tint and brightness (rec.tint, rec.bright; v125): each of its own materials' colour as loaded (col0, kept as each is
// cloned: libClone, scanMat) times the tint, times the brightness (three.js's colours may go past 1, which brightens a
// texture too); lit and as scanned, so two objects of one file may differ. Put on again whenever its model is built (a
// file changed on the relay, a switch to its GLB: through applyLight), and left alone by what changes its pictures
// (Change texture's and Fewer triangles' previews, a cube's texture changes), which never touch a material's colour
const _tint = new THREE.Color();
function applyTint(it) {
  if (!it.model) return;
  for (const m of it.model.meshes) for (const key of ['lit', 'scan']) for (const mat of [].concat(m.userData[key] || [])) tintMat(mat, it.rec);
}
// one material in a record's tint and brightness (an object's own; the viewer's copies of it too, e7f_viewer.js)
function tintMat(mat, r) {
  if (!mat.color || !mat.color.isColor) return;
  if (!mat.userData.col0) mat.userData.col0 = mat.color.toArray();
  mat.color.fromArray(mat.userData.col0);
  if (r.tint) mat.color.multiply(_tint.set(r.tint));
  if (r.bright && r.bright !== 1) mat.color.multiplyScalar(r.bright);
}
// an object's fade: its materials' own opacity times a (see-through and not hiding what is behind while it fades; only
// while not editing: editing, every material is its own, itemsStep)
function setObjAlpha(it, a) {
  if (Math.abs(a - it.aSet) < 1e-3) return;
  it.aSet = a;
  for (const m of it.model.meshes) for (const mat of [].concat(m.material)) {
    const b = mat.userData.base;
    if (!b) continue;
    if (a >= 0.999) { mat.transparent = b.t; mat.opacity = b.o; mat.depthWrite = b.d; } else { mat.transparent = true; mat.opacity = b.o * a; mat.depthWrite = false; }
  }
}
// its animation: the clip named in its record, looped, once (to its end, then held), off (its rest pose) or as it moves
// (v164, e6y_walks.js: its time follows the distance it covers, standing still when it stops), on the scene's clock (the
// same moment for everyone at a station) or from when a cube showed it to you; and over it, the clips a cube plays on it
// (v136, e6n_plays.js: blended in and out, its own animation getting the rest of the weight)
function animStep(it, now, clockS, dt) {
  const r = it.rec, E = it.E, mv = r.anim === 'move';
  if (!it.mixer || !E) { if (it.model && it.tr && it.tr.clip) trgDone(it, 'clip', it.tr.clip, 'missing'); return; }   // (a model with no animations: a cube's clip has nothing to play)
  // (v247, behfast: its key's words made only when its record changed or the key was cleared: they were made for every
  // model with animations every frame)
  const key = DEV.behfast && it.animKey && it.akR === r ? it.animKey : r.clip + '|' + r.anim + (mv ? '|' + (r.idle || '') : '');
  it.akR = r;
  if (key !== it.animKey) {
    it.animKey = key;
    it.mixer.stopAllAction();
    for (const [n, p, q, s] of it.model.rest) { n.position.copy(p); n.quaternion.copy(q); n.scale.copy(s); }
    it.animMv = true;   // (its nodes moved this frame: its inside walked, v245's still)
    const clip = r.anim !== 'off' ? E.clips.find(c => c.name === r.clip) : null;
    it.gait = mv && clip && clip.duration > 0 ? gaitInfo(it, clip) : null;   // (its walk: measured once a clip, its hips' travel taken out)
    it.action = clip ? it.mixer.clipAction(it.gait ? it.gait.clip : clip) : null;
    if (it.action) it.action.play();
    it.dur = clip ? clip.duration : 0;
    if (it.gait) gaitBegin(it); else it.wIdle = null;
  } else if (motionsPaused() && !(mv ? animHold(it, 'path') : animHold(it))) return;   // (Pause: it holds the frame it shows; e6h_ghost.js. A timeline's hold still shows: as it moves, its path's)
  // (held from a card's timeline, here or by someone at this circle: e6m_anim.js; as it moves, never: its moves set its time)
  const H = mv ? null : animHold(it), own = !!it.action && it.dur > 0;
  if (own && it.gait) gaitStep(it, now, clockS, dt || 0);
  else if (own) {
    let t = H ? animAt(it, H) : r.start === 'shown' ? (now - it.shownAt) / 1000 : clockS;
    if (!H) t = r.anim === 'loop' ? ((t % it.dur) + it.dur) % it.dur : Math.min(Math.max(0, t), it.dur - 1e-4);
    it.action.time = t;
  }
  // (a cube's clips on it: none named and none fading, nothing done; held from its timeline, its own clip alone shows)
  const w = (it.tgM & 1) || it.tl || (it.tr && it.tr.clip) ? trgClipStep(it, !!H) : 0;
  if (it.gait && it.action) gaitWeights(it, w);
  else if (it.action) it.action.setEffectiveWeight(1 - w);
  if (own || w > 0) { it.mixer.update(0); it.animMv = true; }
}
// the scene's clock (s): at a shared room's station the room's (the same moment everywhere), else since it opened
function sceneClock(now) {
  try { if (atStation() && HOST.collab.now) return HOST.collab.now() / 1000; } catch (e) { /* not in a room */ }
  return (now - STU.t0) / 1000;
}

// --------------------------------------------------------- trigger cubes --
// Each person's own by default (never shared): a cube is active for you while your head is inside it (the headset's head;
// on a page the camera in Walk view; nobody in Orbit view); a 'stay' cube, once entered, until the scene opens again or
// Reset what I have seen. For an item: the active cubes that list it in show (S) and in hide (H): shown if S has any and
// H none, hidden if H has any and S none, both: the one entered last decides (a 'stay' cube walked into again counts as
// entered again: the owner's show and hide pair of stay cubes works every time); neither: hidden if any cube shows it
// (it waits for its cube), else shown.
// A cube that works for everyone here (all: true, v137; the owner, 11 November 2026: "it should also be possible to have a
// cube that triggers things for everyone in the same studio scene") is active for every device at the station while any
// person's head is inside it (the heads the behaviours react to: behHeads, people in a headset at its circle, this device's
// own; outside a room this device's own head), a 'stay' one from the first time any head was inside (each device's memory,
// cleared as Reset what I have seen and the lobby clear it). Everything it does follows it (show, hide, its pictures, what
// it starts). Its entering and leaving are taken in the room's time from the heads' samples (h.ts), so every device puts
// them at the same room moment (c.inT, c.outT: on this device's clock for what a cube starts, e6n_plays.js), and "entered
// last" is decided alike everywhere: by the entry time (the room's), then by the cube's id
const _hp = new THREE.Vector3(), _kp = new THREE.Vector3();
function headPoint(out) {
  if (STU.head) return out.fromArray(STU.head);
  if (outPage()) return null;   // (the output page is never a person: e6u_send.js)
  if (xrAway()) return null;   // (away from its station in a room: the scene hidden, nobody in it)
  if (XR.on && GL.renderer.xr.isPresenting) { GL.world.updateWorldMatrix(true, false); return GL.world.worldToLocal(out.copy(XR.head)); }   // (its parents and itself: worldToLocal needs no more, the frame's own walk did the rest)
  if (APP.mode === 'explore' && X.view === 'walk') return out.copy(WALK.pos);
  return null;
}
function inCube(r, p) {
  const dx = p.x - r.p[0], dz = p.z - r.p[2], c = Math.cos(r.yaw), s = Math.sin(r.yaw);
  return Math.abs(c * dx - s * dz) <= r.size[0] / 2 && Math.abs(p.y - r.p[1]) <= r.size[1] / 2 && Math.abs(s * dx + c * dz) <= r.size[2] / 2;
}
// which session this device is in for an item's shows (v137): 'ar' (passthrough), 'vr' (a headset's VR, and a page, which
// shows what VR shows); STU.sess pretends one (tests)
const sessKind = () => STU.sess || (XR.on && !XR.clear ? 'ar' : 'vr');
// shown in this session (its record's shows: 'ar' only in AR, 'vr' only in VR and on a page; absent both)
const shownHere = it => !it.rec || !it.rec.shows || it.rec.shows === sessKind();
// the later of two entries (a cube's: { since, id }): by the entry time, then the id, the same on every device
const enteredLater = (a, b) => !b || a.since > b.since || (a.since === b.since && a.id > b.id);
const LISTS = { rev: -1, shown: new Set(), all: false };
const _trS = new Map(), _trH = new Map();
// ------------------------------------------------------ cubes that switch cubes --
// (v154; the owner, 16 November 2026: "can triggercubes now be disabled by other trigger cubes? can they also be disabled
// as part of a group?") A cube's show and hide lists, a sequence's show and hide events and a press's or hover's show and
// hide entries may name a cube (never itself): hidden, it is switched off (it reacts to no one: a head, heads or a key
// inside count for nothing, so it is not entered and what it shows, hides, changes and starts does not happen), shown,
// switched on. The rule is the items' (the same sources, entered last decides), so a cube some cube, sequence or press
// lists in show waits switched off until one shows it; each person's own unless what switches it is for everyone (a cube
// with all: true, a shared sequence or press). Switched off while it is active for you: as if you left it (the owner's
// choice: what it shows hides again, its loops and holds come off and its leave entries fire, as on leaving; what a stay
// cube made stays, and it is not entered again); switched on while you are inside: as if you walked in.
// Settled each frame before the cubes are worked out (cubeSwitch), from the frame before: passes over the cubes in the
// order of their ids, each deciding from the others as they stand, until a pass changes nothing (a chain settles in the
// same frame; two that switch each other off, walked into at once: the lower id off; one after the other: the first keeps
// the second off whatever their ids, as it switches the second off in the frame it is entered). A ring that cannot settle (three cubes each switching the next off: no answer is right) is held: the cubes
// still changing after as many passes as there are cubes that switch or are switched keep what they had, so nothing
// flickers, and every device with the same heads and the same frame before works out the same
const SW = { rev: -1, list: [], by: new Map(), n: 0, held: 0, passes: 0 };
function swRev() {
  if (SW.rev === STU.rev) return;
  SW.rev = STU.rev;
  SW.list = [...STU.items.values()].filter(c => c.kind === 'c').sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  SW.by = new Map();   // (a cube's id: the cubes that list it in show, s, and in hide, h)
  for (const c of SW.list) for (const [l, k] of [[c.rec.show, 's'], [c.rec.hide, 'h']]) for (const i of l) {
    const t = STU.items.get(i);
    if (!t || t.kind !== 'c' || i === c.id) continue;
    let e = SW.by.get(i);
    if (!e) SW.by.set(i, (e = { s: [], h: [] }));
    e[k].push(c);
  }
  const k = new Set();
  for (const [i, e] of SW.by) { k.add(i); for (const c of e.s.concat(e.h)) k.add(c.id); }
  SW.n = k.size;   // (how many cubes switch or are switched by cubes: the passes a frame may take)
}
// a source's moment for the rule: a sequence's or a press's its own; a cube's its entry (provisional while settling, c.ps)
const swLater = (a, b) => { if (!b) return true; const x = a.kind === 'c' ? a.ps : a.since, y = b.kind === 'c' ? b.ps : b.since; return x > y || (x === y && a.id > b.id); };
// active as the cubes stand while settling: inside and switched on, or a stay cube already entered
const swAct = c => (c.pn && c.raw) || (c.rec.mode === 'stay' && STU.seen.has(c.id));
// switched on or off now, and by what: the winner (the source that decides), null when none does
function swDecide(c, S, H) {
  let s = S.get(c.id) || null, h = H.get(c.id) || null;   // (the sequences' and the presses' first)
  const e = SW.by.get(c.id);
  if (e) { for (const y of e.s) if (swAct(y) && swLater(y, s)) s = y; for (const y of e.h) if (swAct(y) && swLater(y, h)) h = y; }
  const on = s || h ? (s && h ? s === h || swLater(s, h) : !!s) : !LISTS.shown.has(c.id);
  SW.w = on ? s : h;
  return on;
}
// the room moment a source's state changed this frame (what an everyone cube or a cube with a key it switches takes as the
// moment it is entered or left): a sequence's or a press's own; a cube's entry, else the moment its heads went in (entAt)
const swMoment = (w, Tr) => (w.kind !== 'c' ? w.since : w.act && !(w.raw && !w.wasIn) ? w.since : w.rec.all ? w.entAt : Tr);
function cubeSwitch(S, H, Tr, away) {
  swRev();
  const L = SW.list;
  for (const c of L) { c.onCh = false; if (c.on === undefined) { c.on = !LISTS.shown.has(c.id); c.offBy = null; } }
  if (away) return;   // (away from its station: each keeps what it had)
  if (!SW.by.size && !L.some(c => S.has(c.id) || H.has(c.id) || c.on === false || LISTS.shown.has(c.id))) return;   // (nothing switches a cube: all on, as ever)
  // (each one's moment as a source: an entry it keeps, else as one entered now, after every other: its heads' moment for an
  // everyone cube, ties by the id, as the cubes' own entries are given in that order)
  const now = Math.max(Tr, STU.act) + 1e-3;
  for (const c of L) { c.pn = c.on; c.ps = c.act && !(c.raw && !c.wasIn) ? c.since : c.rec.all ? c.entAt : now; }
  let held = null, ch = null;
  for (let round = 0; round <= L.length; round++) {
    for (let pass = 0; pass <= SW.n + 1; pass++) {
      ch = null;
      for (const c of L) { if (held && held.has(c)) continue; const on = swDecide(c, S, H); if (on !== c.pn) { c.pn = on; (ch || (ch = [])).push(c); } }
      SW.passes = pass + 1;
      if (!ch) break;
    }
    if (!ch) break;
    // (a ring that cannot settle: the cubes still changing keep what they had)
    held = held || new Set();
    for (const c of ch) { held.add(c); c.pn = c.on; }
  }
  SW.held = held ? held.size : 0;
  for (const c of L) {
    swDecide(c, S, H);
    const on = c.pn, w = SW.w;   // (as settled, and what decides it; one held keeps its state and what it was switched off by)
    if (held && held.has(c)) { if (c.on) c.offBy = null; continue; }
    if (on !== c.on) {
      // (the moment, for an everyone cube or one with a key: a winner's; switched on as its switcher stopped, the moment its
      // heads left; else the room's time now)
      const was = c.offBy;
      c.swAt = !(c.rec.all || c.rec.key) ? Tr : w ? swMoment(w, Tr) + (on ? 1e-3 : 0) : was && was.kind === 'c' && !was.raw && was.rec.all && STU.items.get(was.id) === was ? was.lvAt : Tr;
      c.on = on; c.onCh = true;
    }
    c.offBy = on ? null : w;   // (what keeps it off: a cube, a sequence's or a press's source; null: it waits for one to show it)
    c.onBy = on ? w : null;   // (and what switched it on: who did it, for the output page, e6u_send.js)
  }
}
// (v246) the cubes' outcome as it was: what each of the two maps holds, the records' revision, the items, away and the
// session's kind, kept in place (no garbage a frame)
const TRQ = { s: [], h: [], rev: -1, n: -1, away: null, sess: null, i: 0, ok: true };
// (each entry: the item, the source that shows or hides it, and that source's moment: which of two decides, enteredLater)
function trqPut(A, v, k) { const t = v ? v.since : undefined; if (A[TRQ.i] !== k || A[TRQ.i + 1] !== v || A[TRQ.i + 2] !== t) { TRQ.ok = false; A[TRQ.i] = k; A[TRQ.i + 1] = v; A[TRQ.i + 2] = t; } TRQ.i += 3; }
function trgSame(S, H, away, sess) {
  TRQ.ok = DEV.steps && TRQ.rev === STU.rev && TRQ.n === STU.items.size && TRQ.away === away && TRQ.sess === sess && TRQ.s.length === S.size * 3 && TRQ.h.length === H.size * 3;
  TRQ.rev = STU.rev; TRQ.n = STU.items.size; TRQ.away = away; TRQ.sess = sess;
  TRQ.i = 0; S.forEach((v, k) => trqPut(TRQ.s, v, k)); TRQ.s.length = TRQ.i;
  TRQ.i = 0; H.forEach((v, k) => trqPut(TRQ.h, v, k)); TRQ.h.length = TRQ.i;
  return TRQ.ok;
}
function triggerStep(now) {
  const hp = headPoint(_hp), S = _trS, H = _trH, away = !STU.head && xrAway();
  S.clear(); H.clear();   // (the two maps reused each frame)
  if (LISTS.rev !== STU.rev) {
    LISTS.rev = STU.rev; LISTS.shown = new Set(); LISTS.all = false;
    let hides = false;
    for (const c of STU.items.values()) { if (c.kind === 'c') { for (const i of c.rec.show) LISTS.shown.add(i); if (c.rec.all) LISTS.all = true; } else if (c.kind === 'q') { for (const e of c.rec.ev) if (e.what === 'show') LISTS.shown.add(e.on); } else if (c.kind === 'p' && c.rec.look === 'hide') hides = true; if (c.rec.press) for (const e of prEntries(c.rec.press)) if (e.what === 'show') LISTS.shown.add(e.on); }
    try { if (LISTS.hides !== hides || LISTS.hides === undefined) { LISTS.hides = hides; if (GL.sets && GL.sets.stage && GL.sets.stage.late) GL.sets.stage.late(!hides); } } catch (e) { /* the stage as it was */ }   // (the stage after the items unless a shape hides things)
  }
  // (the room's time now, and how far this device's clock for what cubes start is behind it: a room moment there is
  // ts - off; the heads only while a cube works for everyone)
  const Tr = behNow(), off = Tr - trgClock(), hs = LISTS.all && !away ? behHeads(Tr) : null, sess = sessKind();
  // the sequences' and the presses' show and hide first (one more source each, e6s_seq.js and e6t_press.js; they depend on
  // nothing the cubes work out this frame), so a cube they switch is switched in this frame
  seqShowHide(S, H, Tr);
  pressShowHide(S, H, Tr);
  swShowHide(S, H);   // (the output page's outside switches, sw.<id>: one more source, e6u_send.js)
  netShowHide(S, H);   // (a network's stand-ins not needed as nodes hidden: the last word on them, e6zn_net.js)
  swRev();
  // each cube's inside whether or not it is switched on (c.raw), and the room moments an everyone cube's heads give
  for (const c of SW.list) {
    let raw;
    c.entAt = c.lvAt = Tr;
    if (c.rec.key) {
      // (its key, v140: active while that item's middle, where it is drawn, is inside; the item's place is the room's, so
      // the same for everyone here, entered at the room's time now; away from the station it keeps its state, v149, so it is
      // not entered again, later than the others, as you come back)
      const k = STU.items.get(c.rec.key);
      raw = away ? !!c.raw : !!k && KEY_KINDS.includes(k.kind) && inCube(c.rec, itemTopInto(k, _kp, true));
      c.allIn = null;
    } else if (c.rec.all) {
      // (everyone here: any head inside; entered at the earliest sample of those inside now, left at the latest sample of
      // those inside before; a head gone from the list left now)
      const ins = hs ? hs.filter(h => inCube(c.rec, h.p)) : [], was = c.allIn || new Map(), now = new Map(ins.map(h => [h.id, h.ts]));
      raw = ins.length > 0;
      if (raw) c.entAt = Math.min(...ins.map(h => h.ts));
      else if (c.raw) { let at = 0; for (const id of was.keys()) { const h = hs && hs.find(x => x.id === id); at = Math.max(at, h ? h.ts : Tr); } c.lvAt = at; }
      c.allIn = now;
    } else {
      // (v246: tested again only when the head moved 3 mm since its last test, or the cube changed: steps)
      if (DEV.steps && hp && c.hpP && c.hpR === c.rec && Math.abs(hp.x - c.hpP.x) < 0.003 && Math.abs(hp.y - c.hpP.y) < 0.003 && Math.abs(hp.z - c.hpP.z) < 0.003) raw = !!c.raw;
      else { raw = !!hp && inCube(c.rec, hp); if (hp) { (c.hpP || (c.hpP = new THREE.Vector3())).copy(hp); c.hpR = c.rec; } else c.hpP = null; pC('cubes: heads tested'); }
      c.allIn = null;
    }
    c.raw = raw;
  }
  cubeSwitch(S, H, Tr, away);   // (which are switched on: v154)
  for (const c of SW.list) {
    // (inside: its head, heads or key inside and switched on; a switch is as walking in or out, at the switch's moment)
    const inside = c.raw && c.on !== false;
    let at = Tr;
    if (inside !== !!c.wasIn) at = c.onCh ? c.swAt : inside ? c.entAt : c.lvAt;
    c.inside = inside;
    if (inside && !c.wasIn) c.inT = at - off;
    else if (!inside && c.wasIn) c.outT = at - off;
    if (c.inside && c.rec.mode === 'stay') STU.seen.add(c.id);
    const act = c.inside || (c.rec.mode === 'stay' && STU.seen.has(c.id));
    // (entered, also again while it stays active: each person's own at this device's moment, kept after the last so that
    // two entered one after the other keep their order; everyone's at its room moment)
    if ((act && !c.act) || (c.inside && !c.wasIn)) { c.since = c.rec.all || c.rec.key ? at : Math.max(Tr, STU.act + 1e-3); STU.act = Math.max(STU.act, c.since); }
    c.act = act; c.wasIn = c.inside;
    if (!act) continue;
    for (const i of c.rec.show) if (enteredLater(c, S.get(i))) S.set(i, c);
    for (const i of c.rec.hide) if (enteredLater(c, H.get(i))) H.set(i, c);
  }
  // (v246: what is shown, and so heard, worked out again only when what shows and hides changed: the same cubes, sequences
  // and presses showing and hiding the same items, the same records and items, away and the kind of session as they were)
  const same = trgSame(S, H, away, sess);
  if (!same) pC('cubes: shown worked out');
  if (!same) for (const it of STU.items.values()) {
    if (it.kind === 'c' || it.kind === 'g' || it.kind === 'q' || it.kind === 'n') continue;
    // (away from its station nothing is shown: so what starts when shown starts from its beginning when you are back; an
    // item only for the other kind of session, v137: not shown here, it.notHere)
    const s = S.get(it.id), h = H.get(it.id);
    it.notHere = !!(it.rec.shows && it.rec.shows !== sess);
    const shown = !away && !it.notHere && (s || h ? (s && h ? s === h || enteredLater(s, h) : !!s) : !LISTS.shown.has(it.id));
    if (MOTION_ITEMS.includes(it.kind) && shown && (!it.shown || it.first)) { it.shownAt = now; it.ended = false; }   // (an animation's and a motion's start when shown)
    if (it.kind === 'x' && it.first) it.sa = shown ? 1 : 0;   // (a cut-out new here cuts, or not, at once: no half fade to wait for)
    // (an instant show or hide from a sequence: no fade this time)
    if (shown !== it.shown) { const w = s && h ? (enteredLater(s, h) ? s : h) : (s || h); if (w && w.cut) it.snap = true; }
    it.shown = shown; it.first = false;
  }
  // a sound is heard while it is shown for you and so is the object it follows (if any): one that starts 'shown' starts
  // from its beginning each time that turns on (a voice line as she appears)
  if (!same) for (const it of featOf('snd')) {
    if (it.kind !== 's') continue;
    const ob = followOf(it), heard = it.shown && (!ob || ob.shown);
    if (heard && !it.heard) { it.shownAt = now; it.ended = false; if (it.rec.start === 'shown' && !trgOn(it)) emitStop(it); }   // (one a cube starts: from its run's moment, e6n_plays.js)
    it.heard = heard;
  }
  seqFire(Tr);   // (what the sequences' events start, e6s_seq.js)
  pressStep(Tr);   // (what presses and pointing start, e6t_press.js)
  trgFire();   // (what the cubes start as you walk in or out: e6n_plays.js)
  sendStep(Tr);   // (this device's own cubes and pointing sent, and what the output page works out: e6u_send.js)
}
// why a cube is switched off for you, in words ('' while it is on, v154): what switched it off (a cube, a sequence, a press
// or pointing), or what it waits for (the first cube, sequence or press that would switch it on)
function swWhy(c) {
  if (!c || c.kind !== 'c' || c.on !== false) return '';
  const nm = w => { if (w && w.id === 'sw') return 'the output page'; const t = w && STU.items.get(w.id); return !t ? '' : t.kind === 'c' ? t.rec.name : t.kind === 'q' ? 'the sequence ' + t.rec.name : (w.hv ? 'pointing at ' : 'a press on ') + t.rec.name; };
  if (c.offBy) { const n = nm(c.offBy); return n ? 'Switched off by ' + n : 'Switched off'; }
  const e = SW.by.get(c.id), y = e && e.s[0];
  if (y) return `Switched off: it waits for ${y.rec.name} to switch it on`;
  for (const t of STU.items.values()) {
    if (t.kind === 'q' && t.rec.ev.some(x => x.what === 'show' && x.on === c.id)) return `Switched off: it waits for the sequence ${t.rec.name} to switch it on`;
    if (t.rec && t.rec.press && prEntries(t.rec.press).some(x => x.what === 'show' && x.on === c.id)) return `Switched off: it waits for ${t.rec.name} to be pressed or pointed at`;
  }
  return 'Switched off';
}
// why an item is hidden, in a tag's words: only for the other kind of session (v137), or a cube hides it from you
const hidWord = it => (it.notHere ? (it.rec.shows === 'ar' ? ' · AR only' : ' · VR only') : ' · hidden');
// what is shown for you with your head at p (the tests: [x, y, z] in the scene's frame, or null for nobody)
function shownFor(p) {
  STU.head = p ? p.slice(0, 3) : null;
  triggerStep(performance.now());
  return Object.fromEntries([...STU.items.values()].filter(it => it.kind !== 'c' && it.kind !== 'g' && it.kind !== 'q' && it.kind !== 'n').map(it => [it.id, it.shown]));
}
// (and each cube's switch worked out afresh from what switches it now: v154; its head tested afresh, v248: the skip of an
// unmoved head, v246, kept the cleared inside, so after the lobby a cube you stood in never fired again)
function resetSeen() { trgReset('seen'); STU.seen.clear(); for (const c of STU.items.values()) if (c.kind === 'c') { c.act = c.wasIn = c.raw = false; c.hpP = null; c.allIn = null; c.on = undefined; c.offBy = null; } dirty(true); }

// ------------------------------------------------------ sounds that follow --
// A sound may follow an object (rec.on: its id): its whole model (the object's holder, there from the first frame), a
// bone of it, or for a model with no bones a part its animation moves (rec.bone: its name as three.js gives it), at an
// offset (rec.o: metres in the target's frame, turned but not scaled). Every frame, once every object's animation has
// stepped, the sound's holder is put at the target's place plus its turn times the offset (soundStep); not while it is
// carried (the grip, the page's arrows). On this device a bone not found means the whole model, and an object not in the
// scene the sound's own place (rec.p). Names are matched as given, then leniently (lower case, letters and digits only),
// since three.js's loaders tidy them: "mixamorig:Head" is "mixamorigHead" once loaded, "Bip01 Head" "Bip01_Head"
const boneKey = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
// the short list of bones offered first, each where the model has one: matched by the end of its tidied name (Mixamo,
// 3ds Max's Biped, Unreal, Rigify's DEF-, VRM and Unity's humanoid), the first ending in that order of preference. Rigify
// numbers its spine: DEF-spine is the hips, .003 the chest, .004 and .005 the neck, .006 the head (matched only with its
// DEF- prefix: another rig's spine006 is not a head)
const BONE_SLOTS = [['Head', ['head', 'defspine006']], ['Neck', ['neck', 'neck01', 'neck1', 'defspine004', 'defspine005']],
  ['Chest', ['upperchest', 'chest', 'spine2', 'spine03', 'spine003']], ['Hips', ['hips', 'pelvis', 'defspine']],
  ['Left hand', ['lefthand', 'handleft', 'lhand', 'handl']], ['Right hand', ['righthand', 'handright', 'rhand', 'handr']],
  ['Left foot', ['leftfoot', 'footleft', 'lfoot', 'footl']], ['Right foot', ['rightfoot', 'footright', 'rfoot', 'footr']]];
// the bones a model offers, by name as loaded (its file's, the same in every clone), or with none the nodes its clips
// move ({ list, kind: 'bone' | 'part', depth, slots: [[label, name]] })
function bonesOf(E) {
  if (!E || !E.root) return { list: [], kind: 'bone', depth: new Map(), slots: [] };
  if (E.bones && E.bones.root === E.root) return E.bones;
  const list = [], depth = new Map();
  const walk = (n, d) => { if (n.isBone && n.name && !depth.has(n.name)) { depth.set(n.name, d); list.push(n.name); } for (const c of n.children) walk(c, d + 1); };
  walk(E.root, 0);
  let kind = 'bone';
  if (!list.length) {
    kind = 'part';
    for (const c of E.clips || []) for (const t of c.tracks) {
      let nn = '';
      try { nn = THREE.PropertyBinding.parseTrackName(t.name).nodeName; } catch (e) { continue; }
      if (nn && !depth.has(nn) && E.root.getObjectByName(nn)) { depth.set(nn, 0); list.push(nn); }
    }
  }
  const B = { root: E.root, list: list.slice(0, 400), kind, depth };
  // (the nearest the root first, then the shortest name: a head, not a forehead)
  B.slots = BONE_SLOTS.map(([lab, ends]) => {
    for (const e of ends) {
      const m = B.list.filter(nn => boneKey(nn).endsWith(e));
      if (m.length) return [lab, m.sort((a, b) => depth.get(a) - depth.get(b) || boneKey(a).length - boneKey(b).length)[0]];
    }
    return [lab, ''];
  }).filter(x => x[1]);
  return (E.bones = B);
}
// a bone's name in the short list's words where it is one of them (Head), else as it is
function boneLabel(ob, name) {
  const k = boneKey(name), hit = bonesOf(ob.E).slots.find(x => boneKey(x[1]) === k);
  return hit ? hit[0] : name;
}
// the node of an object's own clone (each clone has its own bones) by a bone's name, exactly or leniently; null: not found
function nodeOf(ob, name) {
  const M = ob && ob.model;
  if (!M || !name) return null;
  if (!M.names) {
    M.names = new Map(); M.keys = new Map();
    const put = nd => { if (!nd.name) return; if (!M.names.has(nd.name)) M.names.set(nd.name, nd); const k = boneKey(nd.name); if (k && !M.keys.has(k)) M.keys.set(k, nd); };
    M.o.traverse(nd => { if (nd.isBone) put(nd); });   // (bones first: a mesh of the same name gives way)
    M.o.traverse(nd => { if (!nd.isBone) put(nd); });
  }
  return M.names.get(name) || M.keys.get(boneKey(name)) || null;
}
// the object a sound follows (null: none, or not an object of this scene)
// (or a shape or an empty: its place and turn)
const followOf = it => { const o = it.kind === 's' && it.rec.on ? STU.items.get(it.rec.on) : null; return o && FOLLOW_KINDS.includes(o.kind) ? o : null; };
// the node it follows now: its bone, else the object's holder (null: it follows nothing here)
function followNode(it) {
  const o = followOf(it);
  return o ? (it.rec.bone && o.kind === 'o' && nodeOf(o, it.rec.bone)) || o.holder : null;
}
// the node to measure a following sound's offset against here: as it follows, but none while it names a bone and its
// model is not here yet (where that bone stands is not known, so only p is written: an offset measured against the
// holder would be read against the bone everywhere else). A model here without that bone lacks it everywhere (the same
// file), so the whole model is what everyone follows and is measured against
function measureNode(it) {
  const o = followOf(it);
  return !o || (it.rec.bone && o.kind === 'o' && !o.model) ? null : followNode(it);
}
// how much larger an object is shown than its record says: both grips write its size ten times a second, the room's
// size glides in, so between those its followers' offsets are scaled by this (1 at rest)
// (an object only: a shape's size is per axis, and its followers' offsets stay as they are)
const followK = o => (o && o.kind === 'o' && o.rec.s > 0 && o.holder.scale.x > 0 ? o.holder.scale.x / o.rec.s : 1);
// a node's place and turn in the scene's frame (the items' group's), its scale left out
const _wm = new THREE.Matrix4(), _ws = new THREE.Vector3(), _wp = new THREE.Vector3(), _wq = new THREE.Quaternion();
function nodePose(nd, p, q) {
  nd.updateWorldMatrix(true, false);
  _wm.copy(GL.items.matrixWorld).invert().multiply(nd.matrixWorld).decompose(p, q, _ws);
}
// where a sound on node nd with offset o is (the scene's frame)
function followPoint(nd, o, out) {
  nodePose(nd, _wp, _wq);
  return out.fromArray(o || [0, 0, 0]).applyQuaternion(_wq).add(_wp);
}
// where a following sound on node nd stands now (its offset scaled by followK while its object is being sized)
const _fk = [0, 0, 0];
function followAt(it, nd, out) {
  const ob = followOf(it), k = followK(ob) * (ob && ob.kind === 'o' ? motionK(ob) : 1), o = it.rec.o;   // (and as a pulse draws it: e6e_motion.js)
  if (o && k !== 1) { _fk[0] = o[0] * k; _fk[1] = o[1] * k; _fk[2] = o[2] * k; return followPoint(nd, _fk, out); }   // (v246: no array a frame)
  return followPoint(nd, o, out);
}
// the offset that keeps a sound at p (the scene's frame) on node nd, to the mm (k: its object shown k times its record's
// size, followK, so the record's offset is the one shown divided by k)
function offsetAt(nd, p, k) {
  nodePose(nd, _wp, _wq);
  return _ws.copy(p).sub(_wp).applyQuaternion(_wq.invert()).divideScalar(k || 1).toArray().map(v => nz(r3(v)));
}
// what a sound follows, in words: "Dancer · Head", "Dancer · Whole model" ('' nothing)
function followWords(it) {
  if (!it.rec.on) return '';
  const o = followOf(it);
  return !o ? 'an object not in the scene' : o.kind !== 'o' ? o.rec.name : o.rec.name + ' · ' + (it.rec.bone ? boneLabel(o, it.rec.bone) : 'Whole model');
}

// ----------------------------------------------------------- every frame --

const approach = (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));
// what a trigger cube hides from you, while editing (v131; the owner, 10 November 2026: "rooms that are not currently
// shown because a cube hides them could just be a empty square with a name", then "if i grab it it should show but just
// 100% not transparent"): a model or a coloured shape is not drawn at all (until v130 it was drawn at 0.3, so a room scan
// was a see-through layer over the whole view), its unseen box's edges (a shape: its own edges) and its tag ("Atelier ·
// 397k ▲ · hidden") instead; still pointed at, selected and carried through its unseen box. While this device holds it (a
// grip, both grips, Hold it, the sticks while carried, the page's arrows on it or its group, a group carried, its path
// recorded) it is drawn whole, its materials as they are; let go, its edges again. Editing it snaps (no fade through
// see-through); not editing, it fades in and out over 0.4 s as before
const heldHere = it => !!it.carry || recording(it);
// (v245) the per-item steps' lists: each step walks only the items of its kind (the sounds, the cut-outs, the groups, the
// objects; what can have a ghost), made again when a record changes (STU.rev, as the cubes' and behaviours' lists are) or
// an item comes or goes; a step whose list is empty costs nothing. The switch lists: false walks every item again
const FEAT = { rev: -1, n: -1, snd: [], cut: [], grp: [], obj: [], gh: [], cutNone: false, vis: 0 };
function feat() {
  if (FEAT.rev === STU.rev && FEAT.n === STU.items.size) return FEAT;
  FEAT.rev = STU.rev; FEAT.n = STU.items.size; FEAT.cutNone = false;
  FEAT.snd = []; FEAT.cut = []; FEAT.grp = []; FEAT.obj = []; FEAT.gh = [];
  for (const it of STU.items.values()) {
    const k = it.kind;
    if (k === 's') FEAT.snd.push(it); else if (k === 'x') FEAT.cut.push(it); else if (k === 'g') FEAT.grp.push(it); else if (k === 'o') FEAT.obj.push(it);
    if (k === 'o' || k === 'p' || k === 'e' || k === 's') FEAT.gh.push(it);
  }
  pC('lists: made again');
  return FEAT;
}
// (the items a step walks: its list, or every item with the switch lists: false; the step still checks the kind)
const featOf = k => (DEV.lists ? feat()[k] : STU.items.values());
// (v246) whether a holder stands as it did when k was last kept (its place, turn and size, or its matrix while set by
// hand, and its parent), keeping it now: the per-item steps that follow a holder (a model's tag, a cube's name and corners,
// a sound on what it follows, a behaviour following an item) work only when it moved. The switch steps: false works every
// frame as v245 did
function heldSame(H, k) {
  const p = H.position, q = H.quaternion, s = H.scale, a = H.matrixAutoUpdate;
  let same = DEV.steps && k[0] === (a ? 1 : 2) && k[1] === p.x && k[2] === p.y && k[3] === p.z && k[4] === q._x && k[5] === q._y && k[6] === q._z && k[7] === q._w && k[8] === s.x && k[9] === s.y && k[10] === s.z && k.par === H.parent;
  const e = H.matrix.elements;
  if (same && !a) for (let i = 0; i < 16; i++) if (k[11 + i] !== e[i]) { same = false; break; }
  if (same) return true;
  k[0] = a ? 1 : 2; k[1] = p.x; k[2] = p.y; k[3] = p.z; k[4] = q._x; k[5] = q._y; k[6] = q._z; k[7] = q._w; k[8] = s.x; k[9] = s.y; k[10] = s.z; k.par = H.parent;
  if (!a) for (let i = 0; i < 16; i++) k[11 + i] = e[i];
  return false;
}
const hk = () => new Float64Array(27);
// (v247, quiet) an item with nothing to do is passed over in the looks and fades loop: settled (its fades at their ends,
// no glide, snap, carry or recording, not drawn by the pose pipeline, a model built and still with no clip playing), and
// since then nothing it reads changed: the frame's key (editing, selection, pointer, corner, records, the switches, the
// pipeline's stages, Fewer triangles' preview, the session's kind, Pause, the cut-outs' previews) and its own (shown, here,
// inside and switched on for a cube, its model's build, a cube's clips on it, its holder's place). Each frame visited
// every item (some 70 in bliss-xp) to set the same numbers again. The switch quiet: false visits all as v246
const QG = { n: 0, K: [], L: [] };
function quietFrame(editing) {
  const K = QG.K, hc = STU.hotCorner;
  let n = 0;
  K[n++] = editing; K[n++] = STU.sel; K[n++] = STU.hover; K[n++] = hc ? hc.id : ''; K[n++] = hc ? hc.k : -1; K[n++] = STU.rev; K[n++] = DEV.raw; K[n++] = DEV.on;
  K[n++] = POSE.base; K[n++] = POSE.path; K[n++] = FT.id; K[n++] = FT.pv; K[n++] = sessKind(); K[n++] = MPAUSE.on; K[n++] = STU.whole.size; K[n++] = STU.cutF.size; K[n++] = XR.on; K[n++] = STU.items.size; K[n++] = PUP.line; K[n++] = REST.ids.size;
  K.length = n;
  const L = QG.L;
  let same = L.length === n;
  for (let i = 0; same && i < n; i++) if (K[i] !== L[i]) same = false;
  if (!same) { QG.n++; L.length = n; for (let i = 0; i < n; i++) L[i] = K[i]; }
}
function quietNow(it) {
  if (!it.qz || it.qg !== QG.n || it.carry || it.gl || it.snap || it.shown !== it.qs || it.notHere !== it.qn) return false;
  if (it.kind === 'c' && (it.inside !== it.qi || it.on !== it.qo)) return false;
  if (it.kind === 'o') { const E = it.E; if (!E || E.gen !== it.qe || E.state !== 'ready' || it.tl || (it.tgM & 1) || (it.tr && it.tr.clip) || it.mir) return false; }
  if (recording(it)) return false;
  if (it.qB && (it.qB.on || BEH.st.get(it.id) !== it.qB)) return false;   // (a behaviour at home: still there)
  return heldSame(it.holder, it.qK);
}
// (drawn by the pipeline but at its placed pose for as long as its behaviour stays at home: no motion, no path, no tracker,
// the behaviours' base stage, its behaviour's state not on; its holder's matrix then is its placed pose, compared each frame)
function quietBeh(it) {
  if (POSE.base !== behaveBase || !it.rec.behaviour || it.rec.motion || it.rec.trk || (POSE.path && pathOf(it))) return null;
  const B = BEH.st.get(it.id);
  return B && !B.on ? B : null;
}
// (after its work: whether it is settled, and what it was settled with)
function quietSet(it, aDone) {
  const E = it.E;
  const live = poseLive(it), qb = live ? quietBeh(it) : null;
  let ok = aDone && it.sa === (it.shown ? 1 : 0) && !it.gl && !it.snap && !it.carry && !recording(it) && (live ? !!qb : it.holder.matrixAutoUpdate && !it.mX) && it.kind !== 'd';
  it.qB = qb;
  if (ok && it.kind === 'o') ok = !!it.model && !!E && E.state === 'ready' && it.built === E.gen && it.holder.__sn > 2 && !it.mirG && !it.pupOn && !it.rec.puppet && !it.action && !it.gait && !(it.tgM & 1) && !it.tl && !(it.tr && it.tr.clip) && !it.animMv && !it.mir;
  it.qz = ok;
  if (!ok) return;
  it.qg = QG.n; it.qs = it.shown; it.qn = it.notHere; it.qi = it.inside; it.qo = it.on; it.qe = E ? E.gen : -1;
  heldSame(it.holder, it.qK || (it.qK = hk()));
}
function itemsStep(dt, now) {
  const editing = editOn(), clockS = sceneClock(now), fade = dt / 0.4;
  let q = pT(), pp = 0, pg = 0;   // (the profile's sections, when on: e2_scene.js)
  awayArm(); if (AWAY.freed) awayStep();   // (the away timer begun once; a model freed while away loaded again on the first frame back)
  paintTick(editing);   // (paint mode's frame: the stroke's new vertices sent, the build's slice begun; e6r_paint.js)
  q = pA('items: away, paint', q);
  if (DEV.loops.cubes) triggerStep(now);   // (v244: each loop of the frame's may be switched off, window.__studioDev: e2_scene.js)
  q = pA('items: trigger cubes (who is inside)', q);
  loopStep();   // (loops on the beat: a count-in, a recording begun and ended on the room's downbeats; e6w_loops.js)
  recStep();   // (a recording under way here: its samples, its end; e6f_path.js)
  streamStep();   // (Range from its movement, watching: e6v_stream.js)
  restScan();   // (what rests at its placed pose this frame: held here, or Pause; e6e_motion.js)
  q = pA('items: loops, recording, streams, rest', q);
  const L0 = DEV.loops, mk = DEV.models, qu = DEV.quiet && mk === 1 && !DEV.flat && L0.poses && L0.clips;
  let mi = 0, nq = 0;
  if (qu) quietFrame(editing);
  for (const it of STU.items.values()) {
    if (it.kind === 'g' || it.kind === 'q' || it.kind === 'n') continue;   // (groups once their members have their places: groupsStep; a sequence has nothing to draw, a network draws itself)
    if (!L0.fades) { if (L0.poses) poseStep(it, now, clockS); continue; }   // (the switch fades: false, the looks as they stand)
    if (qu && quietNow(it)) { nq++; continue; }   // (v247: nothing to do: quiet, above)
    let aDone = true;
    // a record from the room: it glides there (0.25 s), unless carried here (a sound that follows a model: soundStep; a
    // cut-out, in the frame of the object it cuts: cutStep)
    if (it.gl && !it.carry && !(it.kind === 's' && it.rec.on) && it.kind !== 'x') {
      const k = smooth((now - it.gl.t0) / 250);
      poseOf(it);
      it.holder.position.lerpVectors(it.gl.p, _pp, k);
      it.holder.quaternion.copy(it.gl.q).slerp(_pq, k);
      it.holder.scale.lerpVectors(it.gl.s, _ps, k);
      wkTouch(it.holder);
      if (k >= 1) it.gl = null;
    }
    const p0 = pT();
    if (L0.poses) poseStep(it, now, clockS);   // (its placed pose this frame's: drawn as its motion says, or at rest; e6e_motion.js)
    if (PRF.on) pp += performance.now() - p0;
    if (it.kind === 'd' || it.kind === 'w') { const vis = it.shown || (editing && heldHere(it)); it.hid = editing && !vis; it.a = vis ? 1 : 0; }   // (a painting snaps, as a hidden model does: e6r_paint.js; a data network too, its drawing has no fade: e6zp_dnet.js)
    else if (editing && (it.kind === 'o' || it.kind === 'p' || it.kind === 'v' || it.kind === 'k')) { it.hid = !it.shown && !heldHere(it); it.a = it.hid ? 0 : 1; }
    else {
      const tgt = it.kind === 'x' ? (editing && !cutsHid(it) ? 1 : 0) : it.kind === 'c' || it.kind === 'e' ? (editing ? 1 : 0) : it.shown ? 1 : 0;
      it.hid = false; it.a = approach(it.a, tgt, fade); aDone = it.a === tgt;
    }
    it.sa = approach(it.sa, it.shown ? 1 : 0, fade);
    if (it.snap) { it.snap = false; if (it.kind !== 'x' && it.kind !== 'c' && it.kind !== 'e') it.a = it.shown ? 1 : 0; it.sa = it.shown ? 1 : 0; }   // (an instant show or hide: e6s_seq.js)
    if (it.kind === 'o') {
      const E = it.E;
      if (E && E.state === 'ready' && it.built !== E.gen && pfTurn(it)) buildModel(it);   // (a placed prefab's models: a few a frame, e6zq_prefab.js)
      if (it.model) {
        setObjAlpha(it, editing ? 1 : it.a);
        it.model.o.visible = !it.hid; it.hidBox.visible = it.hid;
        it.holder.visible = it.hid || it.a > 0.002;
        if (mk > 1 && mi++ % mk) it.holder.visible = false;   // (the switch models: k, only every k-th model shown)
        else if (DEV.flat && FLAT.g && !it.flatSkip && !it.hid) it.model.o.visible = false;   // (the switch flat: drawn as FLAT's copies)
        // (hidden for you, its animation holds where it is, as when not editing)
        const p1 = pT();
        it.animMv = false;
        if (L0.clips && it.holder.visible && !it.hid && !pupStep(it, now, dt)) animStep(it, now, clockS, dt);   // (worn with trackers: its bones solved instead, e6l_puppet.js)
        if (PRF.on) pg += performance.now() - p1;
        if (it.mirG) it.mirG.g.visible = !!it.mir && !it.hid;   // (a mirror's pucks, e6l_puppet.js: gone with it)
      } else it.holder.visible = it.hidBox.visible = false;   // (no model: the grey box says it; an outline from the one dropped would linger)
      greyStep(it);
      modelTag(it, editing);
      // (v245, still: its holder's inside, a model's hundreds of nodes, not entered by the walks while it has stood as it is
      // three frames: e2_scene.js, walkNode. Never a model its animation moved this frame (animStep, it.animMv), worn (the puppet) or the mirror's
      // pucks; begun again when its model, or what of it is shown, changes)
      const sk = (it.model ? 1 : 0) | (it.model && it.model.o.visible ? 2 : 0) | (it.hidBox.visible ? 4 : 0) | (it.holder.visible ? 8 : 0);
      it.holder.__sn = it.model && !it.animMv && !it.mirG && !it.pupOn && !(it.rec && it.rec.puppet) && !DEV.flat && it.stM === it.model && it.stK === sk ? (it.holder.__sn || 0) + 1 : 0;
      if (it.stK !== sk) FEAT.vis++;   // (v246: its model or its unseen box's edges shown or hidden: the looks gathered again)
      it.stM = it.model; it.stK = sk;
      if (!(it.holder.__sn > 2)) wkTouch(it.holder);   // (v246: its inside changing, or not yet still: walked, e2_scene.js)
    } else if (it.kind === 'c') {
      const L = it.look, r = it.rec;
      it.holder.visible = L.deco.visible = it.a > 0.01;
      if (L.deco.visible) {
        // (v246: its name and corners placed again only when it moved, or was hidden till now)
        const moved = !heldSame(it.holder, it.dcK || (it.dcK = hk()));
        if (!it.dcV || moved) {
          L.deco.position.copy(it.holder.position); L.deco.quaternion.copy(it.holder.quaternion);
          const sz = it.holder.scale;
          L.name.position.set(0, sz.y / 2 + 0.04, 0);
          L.corners.forEach((c, k) => c.position.set((k & 1 ? 0.5 : -0.5) * sz.x, (k & 2 ? 0.5 : -0.5) * sz.y, (k & 4 ? 0.5 : -0.5) * sz.z));
          decoChk(L);
        }
        const off = it.on === false;   // (switched off for you, v154: drawn darker, its tag says so)
        L.look({ inside: it.inside, off, selected: STU.sel === it.id && editing, hot: STU.hover === it.id, hotCorner: STU.hotCorner && STU.hotCorner.id === it.id ? STU.hotCorner.k : -1 });
        if (it.tagR !== r || it.tagOff !== off) { it.tagR = r; it.tagOff = off; L.name.userData.set(tagName(r) + (r.mode === 'stay' ? ' · stays' : '') + (off ? ' · switched off' : ''), off ? '#6c7d94' : L.col, 0.085); }   // (its words built only when they change)
      }
      it.dcV = L.deco.visible;
    } else if (it.kind === 'p') shapeStep(it, editing);   // (e6d_shapes.js)
    else if (it.kind === 'd') paintItemStep(it, editing);   // (its meshes, built in slices; its look and tag: e6r_paint.js)
    else if (it.kind === 'e') { it.holder.visible = editing && it.a > 0.01; if (it.holder.visible) it.look.look({ hot: STU.hover === it.id, selected: STU.sel === it.id }); }
    wkChk(it.holder);   // (v246: its holder walked only when it moved: the roots, e2_scene.js)
    if (qu) quietSet(it, aDone); else it.qz = false;
  }
  if (qu) pC('quiet: items passed over', nq);
  q = pA('items: looks and fades loop', q); pMove('items: looks and fades loop', 'items: poses (motions, paths)', pp); pMove('items: looks and fades loop', 'items: clips (animation)', pg);
  warmEdit(editing ? 'edit' : 'sess'); warmEditStep();   // (a headset's first frames, or the first frames of editing there: what is drawn then, compiled a program a frame, once)
  warmUpStep();   // (a hidden model's pictures and triangles to the GPU, a little a frame)
  texStep();   // (the pictures the active cubes put on objects, once every object's model is built: e6i_tex.js)
  q = pA('items: warm-up, textures', q);
  // the cut-outs, once every object has its place this frame (each in its object's frame; what it cuts handed to the
  // object's materials: e6b_cuts.js), then the sounds, once every object's animation has stepped: a sound that follows a
  // model goes where its bone is now
  if (L0.cuts) cutsStep(editing, now);
  q = pA('items: cut-outs', q);
  if (L0.sounds) for (const it of featOf('snd')) if (it.kind === 's') { soundStep(it, editing, now); pC('sounds: items visited'); }
  q = pA('items: sounds (places, speakers)', q);
  if (L0.groups) groupsStep(editing);
  q = pA('items: groups', q);
  if (L0.screens) screensStep(editing, now, dt);   // (the screens' pictures, sounds and bars, once every item has its place: e6q_screens.js)
  if (L0.screens) linksStep(editing, now);   // (the link cards' looks and pictures, drawn again only when they change: e6zp_link.js)
  if (L0.screens) dnetsStep(editing, now);   // (the data networks: their data, NETD's frame, their selection, card and pointed-at name: e6zp_dnet.js)
  q = pA('items: screens', q);
  if (L0.edit) editStep(editing);
  q = pA('items: edit looks (outlines, links, ticks)', q);
  if (L0.ghosts) ghostStep(editing, now);   // (the ghosts at the placed poses, the page's arrows on them; e6h_ghost.js)
  q = pA('items: ghosts', q);
  if (L0.emitters) emitStep(now);
  pA('items: emitters (sound)', q);
}
// a sound: where it follows (gliding there from where it was when the room moved it), heard as far as it and what it
// follows are shown for you (its fade times its object's, the 0.4 s fades), and while editing its speaker, its ring at
// its full-volume distance and a faint line to what it follows (its labels, hovered or selected: "Voice → Dancer · Head")
const _sdp = new THREE.Vector3();
function soundStep(it, editing, now) {
  const r = it.rec, L = it.look, ob = followOf(it), n = r.on ? followNode(it) : null;
  // (v246: on what it follows, worked out again only when that, its record or its glide changed: what it follows stands
  // as it did (its holder, and a bone of it only while its model's inside is still), its node the same; still, its line
  // to it too)
  const still = !!n && !it.carry && !it.gl && it.sfR === r && it.sfN === n && it.sfE === editing && !!ob && heldSame(ob.holder, it.sfK || (it.sfK = hk())) && (n === ob.holder || ob.holder.__sn > 2) && followK(ob) === it.sfF;
  if (!still) { it.sfR = r; it.sfN = n; it.sfE = editing; it.sfF = ob ? followK(ob) : 1; if (ob) heldSame(ob.holder, it.sfK || (it.sfK = hk())); }
  else pC('steps: sounds kept');
  if (r.on && !it.carry && !still) {
    if (n) followAt(it, n, _pp); else _pp.fromArray(r.p);
    if (it.gl) { const k = smooth((now - it.gl.t0) / 250); it.holder.position.lerpVectors(it.gl.p, _pp, k); if (k >= 1) it.gl = null; }
    else it.holder.position.copy(_pp);
    wkChk(it.holder);
  }
  it.fa = it.sa * (ob ? ob.sa : 1);
  it.holder.visible = L.ring.visible = editing;
  L.link.visible = false;
  if (!editing) return;
  const at = it.holder.matrixAutoUpdate ? it.holder.position : _sdp.setFromMatrixPosition(it.holder.matrix);   // (where it is drawn: its recorded path)
  L.ring.position.set(at.x, 0.004, at.z);
  L.ring.scale.setScalar(r.r);
  wkChk(L.ring);
  const hot = STU.hover === it.id, sel = STU.sel === it.id;
  L.look({ hot, selected: sel, on: !!it.src && it.fa > 0.5 });   // (its labels, hovered or selected, say what it follows)
  if (n) {
    if (!still || !it.sfL) { nodePose(n, _wp, _wq); it.sfL = (it.sfL || new THREE.Vector3()).copy(_wp); } else _wp.copy(it.sfL);
    if (_wp.distanceTo(at) > 0.005) { L.link.userData.set(at, _wp); L.link.visible = true; }
  }
}
// a model not here yet: its grey box where it will stand (opaque; while editing also when a cube hides it from you), with
// its triangles when its GLB's record says them and what is happening to it
function greyStep(it) {
  const g = it.grey, E = it.E, show = !it.model && (it.a > 0.01 || it.hid);
  g.group.visible = show;
  if (!show) return;
  g.group.position.copy(it.holder.position); wkChk(g.group);
  const st = STU.listing !== 'ok' ? (STU.listing === 'missing' ? 'not on this device' : 'waiting') : !E || E.state === 'idle' ? (STU.fileMap.has(it.rec.file) ? 'waiting' : 'not in the scene\'s folder')
    : E.state === 'loading' ? `loading ${Math.round(E.p * 100)} %` : E.state === 'parsing' ? 'reading' : E.state === 'failed' ? 'cannot be read' : E.state === 'missing' ? 'not in the scene\'s folder' : '';
  g.name.userData.set(tagName(it.rec) + triWords(trisNow(it)) + (st ? ': ' + st : '') + (it.hid ? hidWord(it) : ''), E && E.state === 'failed' ? '#ff5a4b' : '#95a6bd', 0.075);
}
// the triangles in words for a tag (none: no count)
const triWords = n => (n > 0 ? ' · ' + kTris(n) + ' ▲' : '');
// a model's triangles now: while Fewer triangles previews it, the preview's; built, its own (counted once per model);
// not built yet, its file's (read), else its GLB's record's (as far as this page has read it: nothing is fetched for it)
function trisNow(it) {
  if (it.model && FT.id === it.id && FT.pv && FT.pv.model === it.model) return FT.pv.to;
  if (it.model) { if (it.trisM !== it.model) { it.trisM = it.model; it.trisN = trisOf(it.id); } return it.trisN; }
  if (it.E && it.E.info) return it.E.info.tris;
  const c = GLBREC.get(it.rec.file), f = STU.fileMap.get(it.rec.file);
  return c && !c.p && c.rec && f && c.at === f.at && c.rec.n > 0 ? c.rec.n : 0;
}
// while editing, a tag over every placed model (v131; the owner, 10 November 2026: "In edit mode show triangle count per
// item next to its name in space", "on every" model): its name and its triangles ("Atelier · 397k ▲"), "· hidden" while
// a cube hides it from you; not while it is pointed at or selected (the engine's label names it then, with its count).
// Made the first time it is shown, its words built and drawn again only when they change; each frame only its place
function modelTag(it, editing) {
  const on = editing && !!it.model && it.holder.visible && STU.hover !== it.id && STU.sel !== it.id;
  if (!on) { if (it.tag) it.tag.visible = false; return; }
  if (!it.tag) { it.tag = LOOKS.tag(30); GL.edit.add(it.tag); }
  const n = trisNow(it), h = !it.shown, hw = h ? hidWord(it) : '';
  if (it.tagR !== it.rec || it.tagN !== n || it.tagH !== hw) { it.tagR = it.rec; it.tagN = n; it.tagH = hw; it.tag.userData.set(tagName(it.rec) + triWords(n) + hw, h ? '#6c7d94' : '#9fb0c4', 0.075); }
  // (v246: placed again only when its holder or its model changed, or it was hidden: heldSame)
  const was = it.tag.visible;
  it.tag.visible = true;
  const moved = !heldSame(it.holder, it.tagK || (it.tagK = hk()));
  if (was && it.tagM === it.model && !moved) return;
  it.tagM = it.model;
  pC('steps: model tags placed');
  itemTopInto(it, it.tag.position, false); it.tag.position.y += 0.04;
  wkChk(it.tag);
}
// while editing: the selected object's outline, the lines from a selected cube to what it shows (green) and hides
// (red), and in Pick mode a tick over each item on the list
const _sb = new THREE.Box3(), _sv = new THREE.Vector3(), _sw = new THREE.Vector3(), _sm = new THREE.Matrix4(), EDT = { ticks: true };
function editStep(editing) {
  const sel = editing ? STU.items.get(STU.sel) : null, hov = editing && STU.hover !== STU.sel ? STU.items.get(STU.hover) : null;
  for (const [B, it] of [[GL.selBox, sel], [GL.hoverBox, hov]]) {
    const ok = it && ((it.kind === 'o' && (it.model ? it.proxy : it.grey.group.visible)) || (it.kind === 'p' && it.holder.visible));
    B.visible = !!ok;
    if (!ok) continue;
    const t = it.kind === 'p' ? it.holder : it.model ? it.proxy : it.greyHit;
    t.updateWorldMatrix(true, false);
    B.matrix.copy(t.matrixWorld); B.matrixWorldNeedsUpdate = true;
  }
  // an item flashed from a cube's card: its box pulses for 1.6 s, green if the cube shows it, red if it hides it, amber
  // for a picture the cube puts on it, blue for something it starts
  const fl = editing && STU.flash && performance.now() - STU.flash.at < FLASH_MS ? STU.items.get(STU.flash.id) : null, FB = GL.flashBox;
  FB.visible = !!fl;
  if (fl) {
    if (fl.kind === 'o') { const t = fl.model ? fl.proxy : fl.greyHit; t.updateWorldMatrix(true, false); FB.matrix.copy(t.matrixWorld); }
    else { const b = _flb.setFromObject(fl.holder); if (b.isEmpty()) b.setFromCenterAndSize(fl.holder.getWorldPosition(_sw), _fls.set(0.2, 0.2, 0.2)); b.getCenter(_sw); b.getSize(_fls).max(_flm); FB.matrix.compose(_sw, _flq, _fls); }
    FB.matrixWorldNeedsUpdate = true;
    const hid = sel && sel.kind === 'c' && sel.rec.hide.includes(fl.id) && !sel.rec.show.includes(fl.id);
    FB.material.color.setHex(STU.flash.tex ? 0xffc24a : STU.flash.play ? 0x5ab8ff : hid ? 0xff5a4b : 0x3ee08f);   // (amber: a picture the cube puts on it; blue: something it starts)
    FB.material.opacity = 0.35 + 0.65 * Math.abs(Math.cos((performance.now() - STU.flash.at) / FLASH_MS * Math.PI * 4));
  } else if (STU.flash && !editing) STU.flash = null;
  // a selected cube's lists
  const L = GL.links, pos = L.geometry.attributes.position, col = L.geometry.attributes.color, PA = pos.array, CA = col.array;
  let n = 0, lch = false;
  // (v243: a point written, and the lines sent, only where it changed: they were sent whole every frame)
  const put = (x, y, z, c) => { const b = n * 3; if (PA[b] !== x || PA[b + 1] !== y || PA[b + 2] !== z || CA[b] !== c[0] || CA[b + 1] !== c[1] || CA[b + 2] !== c[2]) { PA[b] = x; PA[b + 1] = y; PA[b + 2] = z; CA[b] = c[0]; CA[b + 1] = c[1]; CA[b + 2] = c[2]; lch = true; } n++; };
  if (sel && (sel.kind === 'c' || (sel.rec.press && sel.holder))) {
    // (a cube's lists; a selected item's press targets in violet: e6t_press.js)
    const LS = sel.kind === 'c' ? [[sel.rec.show, [0.24, 0.88, 0.56]], [sel.rec.hide, [1, 0.35, 0.29]], [[...new Set((sel.rec.tex || []).map(e => e.on))], [1, 0.76, 0.29]], [[...new Set((sel.rec.plays || []).map(e => e.on))], [0.35, 0.72, 1]]] : [[[...new Set(prEntries(sel.rec.press).map(e => e.on))].filter(i => i !== sel.id), [0.68, 0.45, 1]]];
    for (const [list, c] of LS) for (const id of list) {
      const t = STU.items.get(id);
      if (!t || n >= pos.count - 2) continue;
      itemTopInto(t, _sw, true);
      put(sel.holder.position.x, sel.holder.position.y, sel.holder.position.z, c);
      put(_sw.x, _sw.y, _sw.z, c);
    }
  }
  if (n !== L.geometry.drawRange.count) { L.geometry.setDrawRange(0, n); lch = true; }
  if (lch) pos.needsUpdate = col.needsUpdate = true;
  L.visible = n > 0;
  // ticks over what a cube's list holds while picking for it
  const P = editing && STU.pick ? STU.items.get(STU.pick.id) : null;
  // (v245: none to show and none shown, nothing walked)
  if (!P && !EDT.ticks && DEV.lists) return;
  EDT.ticks = !!P;
  for (const it of STU.items.values()) {
    if (it.kind === 'g' || it.kind === 'q' || it.kind === 'n') continue;   // (another cube on the list too, v154: switched on or off)
    const on = !!P && (P.rec.show.includes(it.id) || P.rec.hide.includes(it.id));
    if (on && !it.tick) { it.tick = LOOKS.tag(30); GL.edit.add(it.tick); }
    if (!it.tick) continue;
    it.tick.visible = on;
    if (!on) continue;
    const sh = P.rec.show.includes(it.id), cb = it.kind === 'c';
    it.tick.userData.set((sh ? (cb ? '✓ switched on by ' : '✓ shown by ') : cb ? '✕ switched off by ' : '✕ hidden by ') + P.rec.name, sh ? '#3ee08f' : '#ff5a4b', 0.075);
    itemTopInto(it, it.tick.position, false); it.tick.position.y += cb ? 0.16 : 0.1;   // (over a cube's own name)
  }
}
// what editing draws: the selected and the pointed-at object's outlines (over everything; opaque, v131), a cube's lines,
// and the box an item flashes in for 1.6 s from a cube's card (pulsing: the only see-through line while editing)
const FLASH_MS = 1600, _flb = new THREE.Box3(), _fls = new THREE.Vector3(), _flm = new THREE.Vector3(0.05, 0.05, 0.05), _flq = new THREE.Quaternion();
function editLooks() {
  const edges = new THREE.EdgesGeometry(BOX1);
  for (const [k, col, o] of [['selBox', 0x46d9ff, 1], ['hoverBox', 0x5d8b9b, 1], ['flashBox', 0x3ee08f, 0]]) {
    const B = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: col, transparent: !o, depthTest: false, depthWrite: false }));
    if (o) LOOKS.batched(B, 'line');   // (the two outlines drawn with the other lines; the flash, which pulses see-through, on its own)
    B.matrixAutoUpdate = false; B.visible = false; B.renderOrder = 8; B.frustumCulled = false;
    GL.scene.add(B); GL[k] = B; B.__own = true;
  }
  const g = new THREE.BufferGeometry(), n = 1600;
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  GL.links = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false }));
  GL.links.frustumCulled = false; GL.links.renderOrder = 8; GL.links.visible = false;
  GL.edit.add(GL.links);
  // the looks' tags and lines drawn together, each time the scene is drawn (LOOKS.batch: a few draws in place of one each)
  LOOKS.batch(GL.scene, GL.renderer, [GL.items, GL.edit], lookKey);
}
// (v246, STUDIO.bench.stale()) what the frame keeps from frame to frame checked against what it is kept from
function staleKept() {
  // (v248) the cubes whose kept inside (an unmoved head's skip, triggerStep) is not what testing the kept head gives now
  let cubes = 0;
  for (const c of STU.items.values()) if (c.kind === 'c' && c.hpP && c.hpR === c.rec && !c.rec.key && !c.rec.all && !!c.raw !== inCube(c.rec, c.hpP)) cubes++;
  return { looks: LOOKS.keptCheck(), cubes };
}
// (v246) what decides which of the editing looks in the two holders are shown, besides their roots' own shown or hidden
// and a look's own state (sets/looks.js, fill): kept in the looks' key, numbers and words in place
function lookKey(K, n) {
  const hc = STU.hotCorner;
  K[n++] = STU.rev; K[n++] = STU.sel; K[n++] = STU.hover; K[n++] = editOn() ? 1 : 0; K[n++] = hc ? hc.id : ''; K[n++] = hc ? hc.k : -1; K[n++] = FEAT.vis;
  return n;
}
// what editing draws the first time, compiled early (a link is 20 to 100 ms on a Quest: here in the first frame editing is on, in itemsStep, and as Edit is pressed, not in the frame that first draws a tag or a ghost): on a
// stand-in scene with the lights, one object for each program: the batched lines (vertex colours) and plain lines, the tags'
// shader, the ghosts' Lambert and flat Phong, plain meshes (rings, balls, outlines) and the shell's sheets (a map, both
// sides, which its menu and notices first draw in a session). The materials stay (a program is dropped with its last
// material), freed with the scene (warmUpDispose); never for a visitor's kiosk
const EW = { edit: false, sess: false, keep: [], q: [], geo: null };
// (what: 'edit', everything above; 'sess', only the plain meshes and the sheets, which a headset's first frames draw whether or
// not it is editing: the menu, the notices, the cards. Only in a headset session, where a link is a hitch; a page compiles as
// it draws. The programs go into a queue and are made one a frame, warmEditStep, so no frame carries all of them)
function warmEdit(what) {
  const edit = what !== 'sess';
  if ((edit ? EW.edit : EW.sess) || OPT.visit || !GL.renderer || !GL.scene || !GL.renderer.xr.isPresenting) return;
  if (edit) EW.edit = EW.sess = true; else EW.sess = true;
  try {
    if (!EW.geo) {
      const c = document.createElement('canvas'); c.width = c.height = 2;
      const lg = new THREE.BufferGeometry(), tg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0.001], 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1], 3));
      tg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.001, 0, 0, 0, 0.001, 0], 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
      tg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2));
      EW.geo = { lg, tg, tex: new THREE.CanvasTexture(c) };
      EW.keep.push(lg, tg, EW.geo.tex);
    }
    const G = EW.geo;
    const mk = [() => new THREE.MeshBasicMaterial({ map: G.tex, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), () => new THREE.MeshBasicMaterial({ color: 0x46d9ff }), () => new THREE.MeshBasicMaterial({ color: 0x46d9ff, side: THREE.DoubleSide })];
    if (edit) mk.push(() => new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex, transparent: true, depthTest: false, depthWrite: false })), () => new THREE.MeshBasicMaterial({ map: G.tex, transparent: true, alphaTest: 0.1 }),   // (v254: the hover's and the selection's labels, on top and in 3D: labelSprite, labelSign)
      () => new THREE.LineBasicMaterial({ vertexColors: true }), () => LOOKS.warmTag(), () => new THREE.MeshLambertMaterial({ color: GHOST.col }), () => LOOKS.warmInst(false), () => LOOKS.warmInst(true));   // (the batched lines, the tags and a ghost's Lambert: what editing a moving model draws; the flat Phong of a model with no normals waits for its first ghost)
    EW.q.push(...mk);
  } catch (e) { /* compiled when first drawn */ }
}
function warmEditStep() {
  if (!EW.q.length || !EW.geo || !GL.renderer || GL.gone) return;
  try {
    const r = EW.q.shift()(), m = r.isObject3D ? r.material : r, o = r.isObject3D ? r : m.isLineBasicMaterial ? new THREE.LineSegments(EW.geo.lg, m) : new THREE.Mesh(EW.geo.tg, m), sc = new THREE.Scene();   // (an instanced mesh comes made: LOOKS.warmInst)
    o.frustumCulled = false;
    sc.children = GL.scene.children.filter(x => x.isLight).concat(o);
    GL.renderer.compile(sc, GL.camera);
    sc.children = [];
    EW.keep.push(m);   // (a program is dropped with its last material: these stay until the scene goes)
  } catch (e) { /* compiled when first drawn */ }
}
// the top of an item (a label's place, a line's end), in the scene's frame; mid: its middle instead
function itemTopInto(it, out, mid) {
  if (it.kind === 'o') {
    const t = it.model ? it.proxy : it.greyHit;
    if (!BOX1.boundingBox) BOX1.computeBoundingBox();
    // (v243: from the local matrices up to the scene's frame, inScene; it made the world matrices from the scene's root up
    // and inverted the scene's, for every model's tag every editing frame)
    if (!inScene(t, _sm)) { t.updateWorldMatrix(true, false); _sm.copy(GL.world.matrixWorld).invert().multiply(t.matrixWorld); }
    _sb.copy(BOX1.boundingBox).applyMatrix4(_sm);
    out.set((_sb.min.x + _sb.max.x) / 2, mid ? (_sb.min.y + _sb.max.y) / 2 : Math.max(_sb.min.y, _sb.max.y), (_sb.min.z + _sb.max.z) / 2);
  } else if (it.kind === 'c') out.set(it.holder.position.x, it.holder.position.y + (mid ? 0 : it.holder.scale.y / 2), it.holder.position.z);
  else if (it.kind === 'p') { const b = shapeBox(it, _sb); out.set((b.min.x + b.max.x) / 2, mid ? (b.min.y + b.max.y) / 2 : b.max.y, (b.min.z + b.max.z) / 2); }
  else if (it.kind === 'v' || it.kind === 'k' || it.kind === 'w') { const b = it.kind === 'k' ? linkBox(it, _sb) : it.kind === 'w' ? dnetBox(it, _sb) : screenBox(it, _sb); out.set((b.min.x + b.max.x) / 2, mid ? (b.min.y + b.max.y) / 2 : b.max.y, (b.min.z + b.max.z) / 2); }
  else if (it.kind === 'd') { const b = paintBox(it, _sb); out.set((b.min.x + b.max.x) / 2, mid ? (b.min.y + b.max.y) / 2 : b.max.y, (b.min.z + b.max.z) / 2); }
  else if (it.kind === 'e') { if (it.holder.matrixAutoUpdate) out.copy(it.holder.position); else out.setFromMatrixPosition(it.holder.matrix); out.y += mid ? 0 : 0.2; }   // (where it is drawn: a motion)
  else if (it.kind === 'x') { out.copy(it.holder.position); if (!mid) out.y += cutHalfHeight(it); }
  else if (it.kind === 'g') { const b = groupBox(it, new THREE.Box3()); if (b.isEmpty()) out.set(0, -100, 0); else out.set((b.min.x + b.max.x) / 2, mid ? (b.min.y + b.max.y) / 2 : b.max.y + 0.04, (b.min.z + b.max.z) / 2); }
  else { if (it.holder.matrixAutoUpdate) out.copy(it.holder.position); else out.setFromMatrixPosition(it.holder.matrix); out.y += mid ? 0 : 0.14; }   // (a sound: where it is drawn, its path)
  return out;
}
// (v243) t's matrix in the scene's frame (GL.world's), into out: its own and its parents' up to the scene's frame, each
// composed first if it moved (wkMoved, e2_scene.js, so the next walk does not compose it again); null when t is not
// under the scene's frame
function inScene(t, out) {
  out.identity();
  for (let o = t; o !== GL.world; o = o.parent) {
    if (!o) return null;
    wkMoved(o);   // (composed if it moved)
    out.premultiply(o.matrix);
  }
  return out;
}
// a label's point (the engine's hover and selection labels: anchors in the stage's frame, which is the scene's)
function itemTop(id) {
  const it = STU.items.get(id);
  return it ? itemTopInto(it, new THREE.Vector3(), false).toArray() : [0, -100, 0];
}

// --------------------------------------------------------------- emitters --
// A sound placed at a point: played through the shell's one context (HOST.audio.fx()), each through an HRTF panner
// (inverse distance, full volume within r, rolloff 1, at most 50 m) and its own gain (vol) to the context's output. In
// a headset the listener is your head (the shell's HOST.sfx.listen puts it there too); on a page this camera. Silent
// while the context is not there (before a tap, hidden, the <audio> engine chosen) or this device's Sound button is off
// (they fade out, and are rebuilt on a new context); not the Sound effects or Narration switches: these are the scene's
// own sounds. 'always' loops start at the same moment for everyone at a station (the room's time modulo their length).
// A sound longer than 20 s is streamed (snd: it.F.stream): an <audio> element per emitter (crossOrigin anonymous, the
// relay's password as ?token=) through createMediaElementSource on the same context into its gain and panner; paused,
// not torn down, while the context is away or the device muted, and set to the right moment again when it comes back;
// on a new context (the shell's renew) a new element (an element can feed one context only)
const EM = { ctx: null, lis: false };
const _ep = new THREE.Vector3(), _eq = new THREE.Quaternion(), _ef = new THREE.Vector3(), _eu = new THREE.Vector3();
function emitStep(now) {
  const A = HOST.audio, ctx = A && A.fx ? A.fx() : null;
  if (ctx !== EM.ctx) {
    emitAll();
    // (a new context: streamed sounds made on another one go now, heard or not; none: they wait, paused, for it to return)
    if (ctx) for (const it of STU.items.values()) if (it.st && it.st.ctx !== ctx) streamDrop(it);
    sndForget(); EM.ctx = ctx;
  }
  if (!ctx) { liveEmit(null, now); return; }
  const quiet = !!(A && A.muted) || APP.mode !== 'explore' || sfxHidden() || !STU.scene;
  let any = false;
  for (const it of featOf('snd')) {
    if (it.kind !== 's') continue;
    const F = it.F;
    if (F && (F.state === 'bytes' || (F.state === 'ready' && F.ctx !== ctx))) sndDecode(F, ctx);
    const tg = trgSound(it), want = quiet ? 0 : it.fa * it.rec.vol * (tg == null ? 1 : tg);   // (its own fade times that of the object it follows; a cube's run on it: e6n_plays.js)
    if (it.ended && it.rec.sync && syncOf(it)) it.ended = false;   // (a voice playing with a path is never over: it starts with each pass)
    if (!it.src && want > 0.0005 && !it.ended && F && F.state === 'ready' && F.ctx === ctx) emitStart(it, ctx, F.buf, now, want);
    else if (!it.src && want > 0.0005 && !it.ended && F && F.state === 'stream' && !(now - (it.stFail || -1e9) < 2000)) streamStart(it, ctx, F, now, want);
    if (!it.src) continue;
    // (a voice that plays with a path: stopped at its end, and as a new pass begins, to start again with it: e6j_voice.js;
    // streamed, kept on the path's clock as it plays: syncStream)
    if (it.rec.sync && syncOf(it)) {
      const sy = syncAt(it, now, F ? F.dur : 0);
      if (!sy || sy.pass !== it.syncPass) { emitStop(it); continue; }
      if (it.st && it.src === it.st.el) syncStream(it, sy, now);
    }
    any = true;
    if (it.gt !== want) { try { it.gain.gain.setTargetAtTime(want, ctx.currentTime, 0.1); } catch (e) { /* closed */ } it.gt = want; }
    // (v246: from its place in the items' frame, not a walk from the scene's root up each frame; told only as it moves)
    const H = it.holder;
    if (H.matrixAutoUpdate) _ep.copy(H.position); else _ep.setFromMatrixPosition(H.matrix);
    _ep.applyMatrix4(GL.items.matrixWorld);
    if (!it.epAt || it.epPan !== it.pan || it.epAt.distanceToSquared(_ep) > 1e-8 || !DEV.steps) { setPos(it.pan, _ep); (it.epAt || (it.epAt = new THREE.Vector3())).copy(_ep); it.epPan = it.pan; }
    if (it.pan.refDistance !== it.rec.r) it.pan.refDistance = it.rec.r;
    if (want <= 0.0005) { if (!it.zeroAt) it.zeroAt = now; if (now - it.zeroAt > 700) emitStop(it); } else it.zeroAt = 0;
  }
  if (liveEmit(ctx, now)) any = true;   // (the room's live sound from the nearest live item)
  // the listener: your head in a headset, the camera on a page
  if (any) {
    if (XR.on && GL.renderer.xr.isPresenting) { _ep.copy(XR.head); _eq.copy(XR.headQ); } else { GL.camera.getWorldPosition(_ep); GL.camera.getWorldQuaternion(_eq); }
    listen(ctx, _ep, _eq);
    EM.lis = true;
  }
}
// The room's live sound (v162, tools/output/SPEC.md "v162" 5): a sound whose file is '@live' plays the stream the output
// page sends (shared.js "live sound: hearing"), from where it stands. The shown live item nearest the listener (switching
// only when another is 0.5 m nearer) claims the shell's node (HOST.collab.liveClaim('studio')): its own gain (vol, its fades
// as other emitters') and an HRTF panner as emitStart's. Every other live item is silent; with none shown, the scene not on
// show, away, another context or dispose, the claim is let go (liveRelease) and the stream plays everywhere at the shell's
// fixed level. Muted: the shell's node is at 0 already, so no mute of its own. Who hears it at all is the shell's (liveWant)
const LIVE = { id: '', node: null, lv: null };   // (the claimer, the shell's node it is linked to, its nodes: kept here too, so an item gone without emitStop leaves nothing linked)
const _lp = new THREE.Vector3(), _lq = new THREE.Vector3();
function liveOff() {
  const lv = LIVE.lv, it = STU.items.get(LIVE.id);
  if (lv) {
    if (LIVE.node) try { LIVE.node.disconnect(lv.g); } catch (e) { /* not linked */ }
    for (const n of [lv.g, lv.p]) try { n.disconnect(); } catch (e) { /* gone */ }
  }
  if (it) it.lv = null;
  if (LIVE.id || LIVE.node) { try { if (HOST.collab && HOST.collab.liveRelease) HOST.collab.liveRelease('studio'); } catch (e) { /* an older shell */ } }
  LIVE.id = ''; LIVE.node = null; LIVE.lv = null;
}
// each frame (from emitStep; ctx null: everything let go); true while a live item plays (the listener is set then)
function liveEmit(ctx, now) {
  const Co = HOST.collab, node = ctx && Co && Co.liveNode ? Co.liveNode() : null;
  if (!ctx || !node || node.context !== ctx || GL.gone || !STU.scene || APP.mode !== 'explore' || AWAY.st >= 1) { if (LIVE.id || LIVE.node) liveOff(); return false; }
  if (XR.on && GL.renderer.xr.isPresenting) _lq.copy(XR.head); else GL.camera.getWorldPosition(_lq);
  let best = null, bd = Infinity, cd = Infinity;
  for (const it of STU.items.values()) {
    if (!isLive(it) || !it.heard || !(it.fa > 0.0005)) continue;
    it.holder.getWorldPosition(_lp);
    const d = _lp.distanceTo(_lq);
    if (it.id === LIVE.id) cd = d;
    if (d < bd) { bd = d; best = it; }
  }
  if (best && LIVE.id && best.id !== LIVE.id && cd < Infinity && bd > cd - 0.5) best = STU.items.get(LIVE.id);   // (a handover only 0.5 m nearer)
  if (!best) { if (LIVE.id || LIVE.node) liveOff(); return false; }
  if (best.id !== LIVE.id || node !== LIVE.node || !best.lv) {
    liveOff();
    try {
      const g = ctx.createGain(), p = ctx.createPanner();
      g.gain.value = 0;
      p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = best.rec.r; p.rolloffFactor = 1; p.maxDistance = 50;
      best.holder.getWorldPosition(_lp); setPos(p, _lp);
      g.connect(p); p.connect(ctx.destination);
      if (!Co.liveClaim('studio')) { for (const n of [g, p]) try { n.disconnect(); } catch (e) { /* gone */ } return false; }
      node.connect(g);
      best.lv = LIVE.lv = { g, p, gt: -1 };
      LIVE.id = best.id; LIVE.node = node;
    } catch (e) { liveOff(); return false; }
  }
  const lv = best.lv, tg = trgSound(best), want = best.fa * best.rec.vol * (tg == null ? 1 : tg);
  if (lv.gt !== want) { try { lv.g.gain.setTargetAtTime(want, ctx.currentTime, 0.1); } catch (e) { /* closed */ } lv.gt = want; }
  best.holder.getWorldPosition(_lp);
  setPos(lv.p, _lp);
  if (lv.p.refDistance !== best.rec.r) lv.p.refDistance = best.rec.r;
  return true;
}
// (v299, as the shell's sound zone, index.html setP) a param's automation events cleared before it is set: .value is
// setValueAtTime(v, currentTime), and a context that does not render (a "running" one whose clock stands still, an unworn
// headset) keeps every one, each write walking them all. Only instant settings are written to these, so the sound is the same
const setP = (P, v) => { P.cancelScheduledValues(0); P.value = v; };
function setPos(n, p) {
  try { if (n.positionX) { setP(n.positionX, p.x); setP(n.positionY, p.y); setP(n.positionZ, p.z); } else n.setPosition(p.x, p.y, p.z); } catch (e) { /* an old engine */ }
}
function listen(ctx, p, q) {
  const L = ctx.listener;
  if (!L) return;
  _ef.set(0, 0, -1).applyQuaternion(q); _eu.set(0, 1, 0).applyQuaternion(q);
  try {
    if (L.positionX) {
      setP(L.positionX, p.x); setP(L.positionY, p.y); setP(L.positionZ, p.z);
      setP(L.forwardX, _ef.x); setP(L.forwardY, _ef.y); setP(L.forwardZ, _ef.z); setP(L.upX, _eu.x); setP(L.upY, _eu.y); setP(L.upZ, _eu.z);
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(_ef.x, _ef.y, _ef.z, _eu.x, _eu.y, _eu.z); }
  } catch (e) { /* an old engine */ }
}
// where a sound starts: a loop of 'always' in a room at the room's time, else from when the scene opened (or, 'shown',
// from when a cube showed it), modulo its length; a sound that does not loop and is over: -1
function emitOffset(it, dur, now) {
  if (trgOn(it)) return trgSoundAt(it, dur);   // (one a cube starts: from its run's start, e6n_plays.js)
  const r = it.rec;
  let t = r.start === 'shown' ? (now - it.shownAt) / 1000 : r.loop ? sceneClock(now) : (now - STU.t0) / 1000;
  if (r.loop) return ((t % dur) + dur) % dur;
  t = Math.max(0, t);
  return t < dur - 0.05 ? t : -1;
}
function emitStart(it, ctx, buf, now, want) {
  // (a voice that plays with a path: where its path will be as it starts, 20 ms on; none: it waits for the next start)
  const sync = !!(it.rec.sync && syncOf(it)), sy = sync ? syncAt(it, now + 20, buf.duration || 1) : null;
  if (sync && !sy) return;
  const off = sy ? Math.max(0, sy.at) : emitOffset(it, buf.duration || 1, now), tr = !sy && trgOn(it);
  if (off < 0) { it.ended = true; return; }
  try {
    const src = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createPanner();
    src.buffer = buf; src.loop = !sy && sLoop(it);
    g.gain.value = sy || tr ? want || 0 : 0;   // (a voice with a path, and a sound a cube starts, at its level at once: its first word is not faded in)
    p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = it.rec.r; p.rolloffFactor = 1; p.maxDistance = 50;
    it.holder.getWorldPosition(_ep); setPos(p, _ep);
    src.connect(g); g.connect(p); p.connect(ctx.destination);
    src.onended = () => { if (it.src !== src) return; emitStop(it); if (!sLoop(it) && !syncOf(it)) it.ended = true; };
    if (sy) {
      const when = ctx.currentTime + 0.02 + Math.max(0, -sy.at);   // (a voice that starts after its path: that much later)
      src.start(when, off, Math.max(0.05, sy.left - Math.max(0, -sy.at)));
      it.syncPass = sy.pass; it.syncLog = { c0: when, at: off, pass: sy.pass, skip: it.rec.skip || 0, e: sy.e };
    } else src.start(ctx.currentTime + 0.02, off);
    if (tr) it.trgLog = { at: off, loop: src.loop, c0: ctx.currentTime + 0.02, g0: g.gain.value };   // (for tests: e6n_plays.js)
    Object.assign(it, { src, gain: g, pan: p, gt: sy || tr ? want || 0 : -1, zeroAt: 0 });
  } catch (e) { it.ended = true; }
}
// stopped: a decoded sound's source goes; a streamed one is paused (drop: its element and nodes go too)
function emitStop(it, drop) {
  if (it.lv || (LIVE.id && LIVE.id === it.id)) liveOff();   // (the live item playing: its nodes go, the stream plays everywhere again until it claims once more)
  const s = it.src;
  if (it.st) {
    if (s) { it.src = null; try { it.st.gain.gain.setValueAtTime(0, it.st.ctx.currentTime); } catch (e) { /* closed */ } try { it.st.el.pause(); } catch (e) { /* gone */ } }
    if (drop) streamDrop(it);
    return;
  }
  if (!s) return;
  it.src = null;
  try { s.onended = null; s.stop(); } catch (e) { /* not started */ }
  for (const n of [s, it.gain, it.pan]) try { n.disconnect(); } catch (e) { /* gone */ }
  it.gain = it.pan = null;
}
// a streamed sound: its element (made once per context) set to the moment it should be at, and played. A voice with a
// path (sy) is set where its path is as its element can take a new moment (its metadata in), ahead by how late its last
// setting came in (S.lag; 50 ms to begin with), and at its level at once; syncStream keeps it there as it plays
function streamStart(it, ctx, F, now, want) {
  let S = it.st;
  if (S && (S.ctx !== ctx || S.url !== fileUrl(F.path, true))) { streamDrop(it); S = null; }   // (a new context, or R2's link read again)
  // (a voice that plays with a path: where its path is now; it waits until its moment in its file has come)
  const sync = !!(it.rec.sync && syncOf(it)), sy = sync ? syncAt(it, now, F.dur || 1) : null;
  if (sync && (!sy || sy.at < 0)) return;
  const off = sy ? sy.at : emitOffset(it, F.dur || 1, now), tr = !sy && trgOn(it);
  if (off < 0) { it.ended = true; return; }
  if (!S) {
    try {
      const el = new Audio();
      el.crossOrigin = 'anonymous'; el.preload = 'auto';
      const node = ctx.createMediaElementSource(el), g = ctx.createGain(), p = ctx.createPanner();
      g.gain.value = 0;
      p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = it.rec.r; p.rolloffFactor = 1; p.maxDistance = 50;
      node.connect(g); g.connect(p); p.connect(ctx.destination);
      el.addEventListener('ended', () => { if (it.st && it.st.el === el && it.src === el) { emitStop(it); if (!sLoop(it) && !syncOf(it)) it.ended = true; } });
      el.addEventListener('playing', () => { if (it.st && it.st.el === el) it.st.playAt = performance.now(); });
      // (R2: a signed link that may have lapsed (not read just now): the listing read again, and a new element 2 s later)
      el.addEventListener('error', () => { if (SRC.linkTtl > 0 && it.st && it.st.el === el && linksAge() > 60000) { emitStop(it, true); it.stFail = performance.now(); linksFresh(); } });
      const url = fileUrl(F.path, true);
      el.src = url;
      S = it.st = { el, node, gain: g, pan: p, ctx, file: F.path, url };
    } catch (e) { it.ended = true; return; }
  }
  const el = S.el;
  el.loop = !sy && sLoop(it);
  if (tr) { try { S.gain.gain.setValueAtTime(want || 0, ctx.currentTime); } catch (e) { /* closed */ } it.trgLog = { at: off, loop: el.loop, c0: ctx.currentTime, g0: want || 0 }; }   // (a sound a cube starts: at its level at once)
  if (sy) {
    it.syncPass = sy.pass; it.syncLog = { c0: ctx.currentTime, at: off, pass: sy.pass, skip: it.rec.skip || 0, e: sy.e };
    S.playAt = 0; S.chk = 0; S.fixAt = 0;
    try { S.gain.gain.setValueAtTime(want || 0, ctx.currentTime); } catch (e) { /* closed */ }
  }
  // (before its metadata an element ignores a new time: set once it has it; a voice with a path where its path is then)
  const seek = () => {
    try {
      const s2 = sy ? syncAt(it, performance.now(), F.dur || 1) : null;
      el.currentTime = s2 && s2.pass === sy.pass ? Math.max(0, s2.at + (S.lag != null ? S.lag : 0.05)) : off;
    } catch (e) { /* not seekable yet */ }
  };
  if (el.readyState >= 1) seek(); else el.addEventListener('loadedmetadata', seek, { once: true });
  const pr = el.play();
  if (pr && pr.catch) pr.catch(() => { if (it.src === el) { emitStop(it); it.stFail = performance.now(); } });   // (not allowed yet: again in 2 s)
  Object.assign(it, { src: el, gain: S.gain, pan: S.pan, gt: sy || tr ? want || 0 : -1, zeroAt: 0 });
}
// a streamed voice kept on its path's clock (the room's at a station, so every device hears it at the same moment): once it
// has played 150 ms, about twice a second its element's moment against where the path says it should be; more than 80 ms
// off, it is set there again, ahead by how late its last setting came in (S.lag, learnt from a setting checked within 3 s
// of it: at most 0.5 s). S.drift: the last difference (s; above 0 the element behind), S.fixes: how often it was set again
function syncStream(it, sy, now) {
  const S = it.st, el = S.el;
  if (el.paused || el.seeking || el.readyState < 3 || !S.playAt || now - S.playAt < 150 || now - (S.chk || 0) < 500) return;
  S.chk = now;
  const d = S.drift = sy.at - el.currentTime;
  if (Math.abs(d) <= 0.08) return;
  if (S.fixAt && now - S.fixAt < 3000) S.lag = clamp((S.lag != null ? S.lag : 0.05) + d, 0, 0.5);
  S.fixAt = now; S.fixes = (S.fixes || 0) + 1;   // (checked again half a second on, once it has taken the new moment)
  try { el.currentTime = Math.max(0, sy.at + (S.lag != null ? S.lag : 0.05)); } catch (e) { /* not seekable now */ }
}
function streamDrop(it) {
  const S = it.st;
  if (!S) return;
  it.st = null;
  if (it.src === S.el) { it.src = null; it.gain = it.pan = null; }
  try { S.el.pause(); S.el.removeAttribute('src'); S.el.load(); } catch (e) { /* gone */ }
  for (const n of [S.node, S.gain, S.pan]) try { n.disconnect(); } catch (e) { /* gone */ }
}
function emitAll(drop) { for (const it of STU.items.values()) if (it.kind === 's') emitStop(it, drop); if (drop) liveEmit(null, 0); }

// ---------------------------------------------------------------- away --
// While this headset is away from the studio's station (in the lobby: xrAway) the frame idles after a second (e8_xr.js), so
// nothing else would ever stop what still runs, and a big scene would keep its memory for as long as the headset sits in
// the lobby. A timer of its own (the frame is not there to count): `stop` after away, every sound's source and the
// screens' elements stopped and paused (not left to the emitters' own 0.7 s after their fade, which the idle frame cuts
// short); `drop` later (20 s), the streams' elements and the screens' elements and textures let go (they come back by
// themselves as the headset does); `free` later still (2 minutes), the models' GPU copies and memory (geometries, textures,
// the parsed file's pictures) and the decoded sounds: the records, the layout, the small looks and the file list stay, so
// nothing is written to the room, no Undo step is made and Unsaved changes never moves. Back at the station every model is
// loaded again as on opening the scene (a grey box and its loading line meanwhile) and the sounds decoded as they are wanted.
// Never while work on this device is under way (a recording, an upload, a conversion, a preview, a stroke, a scan): it waits.
// The times are in ms; STUDIO.away({ stop, drop, free, force }) sets them for tests (force: true or false stands in for xrAway)
const AWAY = { stop: 600, drop: 20000, free: 120000, force: null, t0: 0, st: 0, freed: false, timer: 0, frees: 0, wakes: 0, freedAt: 0 };
const awayNow = () => !!STU.scene && !GL.gone && (AWAY.force !== null ? !!AWAY.force : xrAway());
function awayBusy() {
  try { return !!(REC || UP.busy || CV.busy || NS.making || FT.busy || FT.saving || FT.pv || CT.busy || CT.saving || PV.make || VW.open || PAINT.drawing || SCAN.busy); } catch (e) { return false; }
}
function awayFree() {
  for (const E of LIB.values()) {
    if (!E.root || E.state !== 'ready') continue;
    for (const id of E.users) { const it = STU.items.get(id); if (it && it.model) { if (GH.has(id)) ghostDrop(id); dropModel(it); } }
    disposeTree(E.root, true);
    E.root = null; E.state = 'idle'; E.gen++; E.decoded = [];
  }
  sndForget();
  AWAY.freed = true; AWAY.frees++; AWAY.freedAt = performance.now();
  STU.libRev++;   // (the panes' lines say 'waiting' meanwhile; nothing else of the scene changes)
}
function awayWake() {
  AWAY.freed = false; AWAY.wakes++;
  for (const E of LIB.values()) if (E.users.size && E.state === 'idle' && STU.fileMap.has(E.path)) libLoad(E);
  for (const it of STU.items.values()) if (it.kind === 's') it.F = isLive(it) ? null : snd(it.rec.file);   // (decoded again as it is wanted)
  STU.libRev++; dirty();
}
function awayStep() {
  const now = performance.now();
  if (!awayNow()) {
    if (AWAY.t0 || AWAY.freed) { const was = AWAY.freed; AWAY.t0 = 0; AWAY.st = 0; if (was) awayWake(); }
    return;
  }
  if (!AWAY.t0) AWAY.t0 = now;
  const d = now - AWAY.t0;
  if (AWAY.st < 1 && d >= AWAY.stop) {
    AWAY.st = 1;
    emitAll(false);
    for (const it of STU.items.values()) if (it.kind === 'v' && it.sv) { try { it.sv.el.pause(); } catch (e) { /* gone */ } }
  }
  if (AWAY.st < 2 && d >= AWAY.drop) {
    AWAY.st = 2;
    for (const it of STU.items.values()) { if (it.kind === 's' && it.st) streamDrop(it); else if (it.kind === 'v') svDrop(it); }
  }
  if (AWAY.st < 3 && d >= AWAY.free && !awayBusy()) { AWAY.st = 3; awayFree(); }
}
// the poll: every 100 ms (cheap: one test) from the scene's first frame; the frame calls awayStep too once it is back, so the
// first frame back already loads what was freed
function awayArm() {
  if (AWAY.timer) return;
  const tick = () => { AWAY.timer = later(tick, 100); awayStep(); };
  AWAY.timer = later(tick, 100);
}

// ------------------------------------------------------------------ edits --
// Editing is this device's own (studioEdit), never in the state; refused while the station's story is locked (Lock
// this story) and never offered with &visit. Every change is recorded for Undo (this device's last 30): an undo writes
// the item's record as it was, removes what was added or puts back what was deleted
const UNDO = [];
function editLocked() {
  try {
    const st = HOST.collab && HOST.collab.live && HOST.collab.live();
    if (!st || st.story !== XR_HERE) return false;
    if (HOST.collab.stationLock && HOST.collab.stationLock(st.id)) return true;
    return !!(XR.on && HOST.room && HOST.room.placing && HOST.room.placing() && HOST.anchor.locked('globe'));
  } catch (e) { return false; }
}
// (a camera, a phone's camera mode or the desktop preview camera (v156), shows the scene as people see it: never editing,
// whatever this device's own Edit is; guarded, an older shell has no cameraMode)
const camShows = () => { try { return !!(HOST.collab && HOST.collab.cameraMode && HOST.collab.cameraMode()); } catch (e) { return false; } };
const editOn = () => STU.edit && !OPT.visit && !camShows() && !!STU.scene && !editLocked();
function setEdit(on) {
  if (OPT.visit) return;
  STU.edit = !!on;
  if (on) { warmEdit('edit'); pfFollowSoon(PF_LATER); }   // (an editor's linked copies behind their prefabs follow: P5)
  store.set('studioEdit', STU.edit ? '1' : null);
  if (!STU.edit) { cpkCancel(); STU.qprev = null; STU.pick = null; STU.txp = null; STU.plp = null; STU.prp = null; STU.follow = ''; STU.cutTo = ''; STU.keyPick = ''; if (STU.gpick) gpickEnd(); STU.whole.clear(); STU.cutF.clear(); select(''); }   // (Preview is editing's only)
  sfxAct(STU.edit ? 'pick' : 'click', 'stage', 'centre');
  dirty(true);
}
let SNAP = null;
// (the scene's settings are in a change as one more entry, SET_ID: Undo takes them back as it does an item's record)
const SET_ID = '@set';
const snapOne = id => { if (id === SET_ID) return ['set', JSON.stringify(STU.settings)]; const it = STU.items.get(id); return it ? [it.kind, JSON.stringify(it.rec)] : null; };
const snapNow = ids => new Map((ids || [...STU.items.keys(), SET_ID]).map(id => [id, snapOne(id)]));
// a change begins (a drag: only its items) and ends: what changed goes on the Undo list as one step
// (a change begun while another is open, the other hand carrying something else: its items join the open one)
function beginChange(ids) {
  pC('undo snapshots begun');
  if (!SNAP) { SNAP = { ids: ids || null, before: snapNow(ids) }; return; }
  if (!SNAP.ids) return;
  const more = (ids || [...STU.items.keys(), SET_ID]).filter(id => !SNAP.before.has(id));
  for (const [id, b] of snapNow(more)) SNAP.before.set(id, b);
  if (ids) SNAP.ids.push(...more); else SNAP.ids = null;
}
function endChange() {
  if (!SNAP) return;
  const { ids, before } = SNAP;
  SNAP = null;
  const listOf = () => {
    const list = [];
    for (const [id, b] of before) {
      if (id === SET_ID) { if (JSON.stringify(STU.settings) !== b[1]) list.push({ id, kind: 'set', before: JSON.parse(b[1]) }); continue; }
      const it = STU.items.get(id);
      if (!b) { if (it) list.push({ id, kind: it.kind, before: null }); continue; }
      if (!it || it.kind !== b[0] || JSON.stringify(it.rec) !== b[1]) list.push({ id, kind: b[0], before: JSON.parse(b[1]) });
    }
    if (!ids) for (const [id, it] of STU.items) if (!before.has(id)) list.push({ id, kind: it.kind, before: null });
    return list;
  };
  let list = listOf();
  // (a linked copy changed here by hand is unlinked in the same step, said once: pfHand, e6zq_prefab.js)
  if (list.length && pfHand(list, before)) list = listOf();
  if (list.length) { UNDO.push(list); if (UNDO.length > 30) UNDO.shift(); pC('undo steps'); pfStepped(list); }
  changed();
}
function change(fn, ids) { const outer = !!SNAP; if (!outer) beginChange(ids); try { fn(); } finally { if (!outer) endChange(); } }
function undo() {
  if (SNAP) return;
  const list = UNDO.pop();
  if (!list) return;
  undoList(list);
  sfxAct('rise', 'stage', 'centre', { dur: 0.5, gain: 0.5 });
}
// a step taken back: each item's record as it was, what was added removed, what was deleted put back (a group picking its
// members picks on, unless this took it away: removeItem); a group it left with fewer than 2 members picks again, or goes
// (groupUndone, e6c_groups.js)
function undoList(list) {
  for (const u of list.slice().reverse()) {
    // (a screen's play state is never taken back by Undo: what the bar did since stays, v143)
    if (u.kind === 'v' && u.before) { const cur = STU.items.get(u.id); if (cur && cur.kind === 'v') u.before = Object.assign({}, u.before, { play: cur.rec.play }); }
    // (nor a data network's card's place, which anyone moves: V2, e6zp_dnet.js; a move to the circle's step takes it back with
    // its network: circleBack, e6d_shapes.js)
    if (u.kind === 'w' && u.before) { const cur = STU.items.get(u.id), b = Object.assign({}, u.before); delete b.card; if (cur && cur.kind === 'w' && cur.rec.card) b.card = u.circ ? circleBack(cur.rec.card, u.circ, u.before.card) : cur.rec.card; u.before = b; }
    if (u.kind === 'set') putSettings(u.before); else if (u.before) putItem(u.id, u.kind, u.before); else removeItem(u.id);
  }
  for (const it of STU.items.values()) { if (it.cutNote) it.cutNote = ''; if (it.note) it.note = ''; }   // (a cut-out, or a group's member, held at a limit by a sizing: undone)
  groupUndone(list);
  changed();
}
// what changed here: the panes (soon), the draft (a second later)
function changed() { STU.rev++; draftSoon(); dirty(); }
function setRec(id, patch) {
  pC('record writes');
  const it = STU.items.get(id);
  if (!it) return null;
  const rec = norm(it.kind, Object.assign({}, it.rec, patch), id);   // (a field patched to undefined goes)
  return rec ? putItem(id, it.kind, rec) : null;
}
// an object's record changed by an edit here (its size steps, both grips, the page's arrows): the sounds that follow it
// keep their place on it as it is sized, their offsets scaled by its size's ratio since the change began, and so do its
// cut-outs (their middles and sizes; their records as they were then join the change: one Undo step); never for a record
// from the room, which carries theirs
function setObj(id, patch) {
  const it = STU.items.get(id), s0 = it ? it.rec.s : 0, r = setRec(id, patch);
  if (r && it.kind === 'o' && it.rec.s !== s0) scaleFollowers(it);
  return r;
}
// (each value kept within what a record takes, so the record is never refused: a cut-out's side 1 cm to 50 m, a place
// or an offset within 1 km; one held at a limit is said on the object's card, cutNote, since sizing back cannot undo it)
function scaleFollowers(ob) {
  const fs = [...STU.items.values()].filter(x => (x.kind === 's' || x.kind === 'x') && x.rec.on === ob.id);
  ob.cutNote = '';
  if (!fs.length || !SNAP) return;
  beginChange(fs.map(x => x.id));
  const was = id => { const b = SNAP.before.get(id); return b && b[1] ? JSON.parse(b[1]) : null; }, b0 = was(ob.id);
  if (!b0 || !(b0.s > 0)) return;
  const k = ob.rec.s / b0.s, held = [], lim = (v, a, b, f) => { const c = clamp(v, a, b); if (c !== v && !held.includes(f.rec.name)) held.push(f.rec.name); return c; };
  for (const f of fs) {
    const fb = was(f.id);
    if (!fb || fb.on !== ob.id) continue;
    if (f.kind === 'x') setRec(f.id, { p: fb.p.map(v => lim(v * k, -1000, 1000, f)), size: fb.size.map(v => lim(v * k, 0.01, 50, f)) });
    else if (fb.o) setRec(f.id, { o: fb.o.map(v => lim(v * k, -1000, 1000, f)) });
  }
  if (held.length) ob.cutNote = `Sized this far, ${held.join(', ')} ${held.length > 1 ? 'are' : 'is'} held at the limit (a cut-out's side 1 cm to 50 m, within 1 km of the model): sizing back does not undo that; Undo does.`;
}
// a sound's place written from where it is now (p) and, following something there, its offset against it as it is now
// (its bone's model not here yet: p alone, measureNode)
function soundAt(it, pos) {
  const nd = it.rec.on ? measureNode(it) : null;
  return nd ? { p: pos.toArray(), o: offsetAt(nd, pos, followK(followOf(it))) } : { p: pos.toArray() };
}
const newId = () => { let id; do { id = Array.from({ length: 6 }, () => '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 36)]).join(''); } while (STU.items.has(id)); return id; };
function nameFor(base) {
  base = words(base, 54) || 'Item';
  const names = new Set([...STU.items.values()].map(it => it.rec.name));
  if (!names.has(base)) return base;
  for (let n = 2; ; n++) if (!names.has(base + ' ' + n)) return base + ' ' + n;
}
const countOf = k => [...STU.items.values()].filter(it => it.kind === k).length;
const canAdd = k => editOn() && STU.listing === 'ok' && countOf(k) < LIMITS[k];
// 1.5 m in front of you on the floor, in the scene's frame: your head in a headset, the camera in Walk view, the
// middle of the view in Orbit view
const _fh = new THREE.Vector3(), _fd = new THREE.Vector3();
function frontAt(d) {
  d = d === undefined ? 1.5 : d;
  if (XR.on && GL.renderer.xr.isPresenting) {
    GL.world.updateWorldMatrix(true, false);
    GL.world.worldToLocal(_fh.copy(XR.head));
    _fd.set(0, 0, -1).applyQuaternion(XR.headQ).applyQuaternion(GL.world.getWorldQuaternion(_eq).invert());
  } else if (APP.mode === 'explore' && X.view === 'walk') { _fh.copy(WALK.pos); _fd.set(-Math.sin(WALK.yaw), 0, -Math.cos(WALK.yaw)); }
  else { const v = orbit.cur; return [v[3], v[5]]; }
  _fd.y = 0;
  if (_fd.lengthSq() < 1e-6) _fd.set(0, 0, -1);
  _fd.normalize();
  return [_fh.x + _fd.x * d, _fh.z + _fd.z * d];
}
function addModel(path) {
  if (!canAdd('o') || !STU.fileMap.has(path)) return '';
  const at = frontAt(), id = newId(), E = lib(path);
  change(() => {
    const it = putItem(id, 'o', norm('o', { name: nameFor(stem(path)), file: path, p: [at[0], 0, at[1]] }));
    if (!it) return;
    if (E.state === 'ready' && E.info) placeFresh(it, at); else it.fresh = at;
  });
  select(id);
  sfxAct('place', 'world', null);
  return id;
}
// the room scan, placed where it was taken (e6p_scan.js): at the scene's origin, no turn, size 1 (its vertices are in the
// scene's frame), shown only in VR (in AR the real room is there), selected; one Undo step
function addScan(path) {
  if (!canAdd('o') || !STU.fileMap.has(path)) return '';
  const id = newId();
  change(() => putItem(id, 'o', norm('o', { name: nameFor('Room scan'), file: path, p: [0, 0, 0], q: [0, 0, 0, 1], s: 1, shows: 'vr' })));
  select(id);
  sfxAct('place', 'world', null);
  return id;
}
function addSound(path) {
  if (!canAdd('s') || !STU.fileMap.has(path)) return '';
  const at = frontAt(), id = newId();
  change(() => putItem(id, 's', norm('s', { name: nameFor(stem(path)), file: path, p: [at[0], 1.2, at[1]] })));
  select(id);
  sfxAct('place', 'world', null);
  return id;
}
// a sound that plays the room's live sound (v162): the output page's stream, from where it stands
function addLive() {
  if (!canAdd('s')) return '';
  const at = frontAt(), id = newId();
  change(() => putItem(id, 's', norm('s', { name: nameFor('Live sound'), file: LIVE_FILE, p: [at[0], 1.2, at[1]] })));
  select(id);
  sfxAct('place', 'world', null);
  return id;
}
function addCube() {
  if (!canAdd('c')) return '';
  const at = frontAt(), id = newId();
  change(() => putItem(id, 'c', norm('c', { name: nameFor('Cube'), p: [at[0], 1, at[1]], size: [1.2, 2, 1.2] })));
  select(id);
  sfxAct('place', 'world', null);
  return id;
}
function deleteItem(id) {
  const it = STU.items.get(id);
  if (!editOn() || !it) return;
  if (lockWhy(it, true)) { lockRefused(it); return; }   // (locked in place: e6d_shapes.js)
  // (a group: every member with it, in the same step)
  const list = it.kind === 'g' ? members(it).map(m => m.id).concat(id) : [id];
  let gone = new Set();
  change(() => { gone = deleteItems(list); });
  if (STU.pick && gone.has(STU.pick.id)) STU.pick = null;
  sfxAct('snap', 'stage', 'centre');
}
// items deleted together (within a change): an object's cut-outs go with it; the cubes that list them let them go (and the
// pictures they put on them); the sounds that follow a deleted object and stay stand where they are, following nothing;
// the groups that hold them let them go, and one left with fewer than 2 members goes too (not the one picking its members
// now). Undo brings all back
function deleteItems(list) {
  const gone = new Set();
  for (const id of list) { gone.add(id); for (const x of cutsOn(id)) gone.add(x.id); }
  const out = l => l.filter(i => !gone.has(i));
  for (const c of [...STU.items.values()]) if (c.kind === 'c' && !gone.has(c.id) && (c.rec.show.some(i => gone.has(i)) || c.rec.hide.some(i => gone.has(i)))) setRec(c.id, { show: out(c.rec.show), hide: out(c.rec.hide) });
  // (and the pictures they put on a deleted object: e6i_tex.js)
  for (const c of [...STU.items.values()]) if (c.kind === 'c' && !gone.has(c.id) && c.rec.tex && c.rec.tex.some(e => gone.has(e.on))) { const t = c.rec.tex.filter(e => !gone.has(e.on)); setRec(c.id, { tex: t.length ? t : undefined }); }
  // (and what they start on a deleted item: e6n_plays.js)
  for (const c of [...STU.items.values()]) if (c.kind === 'c' && !gone.has(c.id) && c.rec.plays && c.rec.plays.some(e => gone.has(e.on))) { const t = c.rec.plays.filter(e => !gone.has(e.on)); setRec(c.id, { plays: t.length ? t : undefined }); }
  seqDeleted(gone);   // (and the events of the sequences that name them: e6s_seq.js)
  pressDeleted(gone);   // (and the entries of the presses that name them: e6t_press.js)
  netDeleted(gone);   // (and what the networks name: their stand-ins, stone, board, arch, bench, event entries; e6zn_net.js)
  for (const f of [...STU.items.values()]) if (f.kind === 's' && !gone.has(f.id) && gone.has(f.rec.on)) setRec(f.id, { on: undefined, bone: undefined, o: undefined, p: f.holder.position.toArray() });
  const gs = [...STU.items.values()].filter(g => g.kind === 'g' && !gone.has(g.id) && g.rec.items.some(i => gone.has(i)));
  for (const g of gs) setRec(g.id, { items: out(g.rec.items) });
  for (const g of gone) removeItem(g);
  groupTidy(gs);
  return gone;
}
function duplicateItem(id) {
  const it = STU.items.get(id);
  if (!it || !canAdd(it.kind)) return '';
  if (it.kind === 'x') return duplicateCut(it);   // (beside it, on the same object: e6b_cuts.js)
  if (it.kind === 'g') return duplicateGroup(it);   // (every member, as a new group beside it: e6c_groups.js)
  if (it.kind === 'q') return duplicateSequence(it);   // (its events, not playing: e6s_seq.js)
  if (it.kind === 'n') return duplicateNetwork(it);   // (its settings only: two a scene, each its own game; e6zo_board.js)
  if (it.kind === 'd') return duplicatePainting(it);   // (its strokes copied, in the record or a new file: e6r_paint.js)
  const pw = pathCopyWhy([it.rec]);   // (its recorded path: the scene's 6,000 keys and the shared state's room; e6f_path.js)
  if (pw) { recSay(it.id, pw, 'amber'); return ''; }
  const nid = newId(), o = it.rec.o || [0, 0, 0];
  // (a sound that follows something: its copy follows it too, nudged as the copy is, in its offset; an object's copy
  // takes none of its sounds, but its cut-outs, each onto the copy where it is on the object)
  change(() => {
    // (a copy is never locked in place, follows no tracker and is worn by nobody: it is new, to be put where it goes; an
    // object's cut-outs stay locked on its copy as on it, as a group's Duplicate and a placed prefab keep them: the owner,
    // 7 December 2026, "it is what a duplicate should do"; a data network's copy has its card beside it, V2)
    STREAMCUT = 0;
    putItem(nid, it.kind, streamFit(norm(it.kind, Object.assign({}, it.rec, { name: nameFor(it.rec.name.replace(/ \d+$/, '')), p: [it.rec.p[0] + (it.kind === 'w' ? r2(it.rec.w + 0.3) : 0.5), it.rec.p[1], it.rec.p[2]], locked: undefined, trk: undefined, puppet: undefined, card: undefined },
      it.kind === 's' && it.rec.on ? { o: [o[0] + 0.5, o[1], o[2]] } : {}))));   // (its streams only as far as the scene's 64 go: e6v_stream.js)
    // (each cut-out's copy in the cube lists its original is in: a door a cube opens opens in the copy too, cubeCopy)
    if (it.kind === 'o') for (const x of cutsOn(id)) { const xid = newId(); if (countOf('x') < LIMITS.x && putItem(xid, 'x', norm('x', Object.assign({}, x.rec, { on: nid, name: nameFor(x.rec.name.replace(/ \d+$/, '')), locked: undefined })))) cubeCopy(x.id, xid); }
    // (a picture a cube puts on the object goes on its copy too, an entry beside the original's: e6i_tex.js)
    if (it.kind === 'o') texCopy(id, nid);
    // (and what a cube starts on it, on its copy too, beside the original's: e6n_plays.js)
    if (PLAY_ITEMS.includes(it.kind)) { playCopy(id, nid); seqCopy(id, nid); pressCopy(id, nid); }   // (and in every sequence: e6s_seq.js; and the presses: e6t_press.js)
    // (a cube's copy is switched as it is, v154: in every cube list, sequence and press its original is in, so one that waits
    // for a cube to switch it on waits too)
    if (it.kind === 'c') { cubeCopy(id, nid); seqCopy(id, nid); pressCopy(id, nid); }
  });
  select(nid);
  if (STREAMCUT) recSay(nid, `The copy has ${STREAMCUT === (it.rec.stream || []).length ? 'none' : 'only some'} of its streams: the scene has ${STREAM_SCENE}, the most it takes.`, 'amber');
  sfxAct('place', 'world', null);
  return nid;
}
// an object's box as placed now (its turn and scale), in the scene's frame
function objBox(it, q, s) {
  if (!it.E || !it.E.info) return null;
  const b = placedBox(it.E, q || it.rec.q, s === undefined ? it.rec.s : s);
  return b.translate(_sv.fromArray(it.rec.p));
}
// the item pane's actions (page and headset alike)
const _tq = new THREE.Quaternion(), _tq2 = new THREE.Quaternion();
// the objects a tint or a brightness goes on: an object, or a group's objects
const tintOf = it => (it.kind === 'o' ? [it] : it.kind === 'g' ? members(it).filter(m => m.kind === 'o') : []);
const ITEM_ACT = {
  light: (it, v) => setRec(it.id, { light: v }),
  anim: (it, v) => setRec(it.id, { anim: v }),
  start: (it, v) => setRec(it.id, { start: v }),
  clip: it => { const cl = it.E && it.E.clips ? it.E.clips.map(c => c.name) : []; if (!cl.length) return; const i = cl.indexOf(it.rec.clip); setRec(it.id, { clip: cl[(i + 1) % cl.length] }); },
  // a quarter turn about the vertical, or about x (standing up a model lying on its back), about its middle (a group:
  // about its pivot, the vertical only)
  turn: it => turnAbout(it, _tq.setFromAxisAngle(_yUp, Math.PI / 2)),
  stand: it => turnAbout(it, _tq.setFromAxisAngle(_ax, -Math.PI / 2)),
  floor: it => { if (it.kind === 'g') { groupFloor(it); return; } const b = it.kind === 'd' ? paintBoxRec(it, new THREE.Box3()) : it.kind === 'p' ? shapeBox(it, new THREE.Box3(), true) : objBox(it); if (b) setRec(it.id, { p: [it.rec.p[0], it.rec.p[1] - b.min.y, it.rec.p[2]] }); },
  // its faces: as in its file, both sides or inside out (an object's own: applyFaces)
  faces: (it, v) => { if (it.kind === 'o') setRec(it.id, { faces: v === 'both' || v === 'inside' ? v : undefined }); },
  // its tint ('' none) and brightness (×0.8, ×1.25, held at 25 % and 400 %; 'reset' 100 %): an object's own, or every
  // object of a group selected, in one step (tintOf)
  tint: (it, v) => { const t = v ? String(v).toLowerCase() : ''; if (t && !/^#[0-9a-f]{6}$/.test(t)) return; for (const o of tintOf(it)) setRec(o.id, { tint: t || undefined }); },
  bright: (it, v) => { const k = v === 'reset' ? 0 : +v; if (v !== 'reset' && !(k > 0)) return; for (const o of tintOf(it)) setRec(o.id, { bright: k ? r2(Math.min(4, Math.max(0.25, (o.rec.bright || 1) * k))) : undefined }); },
  // sizes about its foot (the middle of its lowest side stays where it is); the sounds that follow it keep their place on it
  // (a group: every member, about its pivot)
  size: (it, k) => {
    if (it.kind === 'g') { if (+k > 0) groupMove(groupBase(it), new THREE.Vector3(), 0, +k, true); return; }
    const b0 = objBox(it), s = Math.min(1e4, Math.max(1e-4, it.rec.s * k));
    if (!b0) { setObj(it.id, { s }); return; }
    const b1 = objBox(it, null, s), dx = (b0.min.x + b0.max.x - b1.min.x - b1.max.x) / 2, dz = (b0.min.z + b0.max.z - b1.min.z - b1.max.z) / 2;
    setObj(it.id, { s, p: [it.rec.p[0] + dx, it.rec.p[1] + b0.min.y - b1.min.y, it.rec.p[2] + dz] });
  },
  dup: it => duplicateItem(it.id),
  del: it => deleteItem(it.id),
  // a cube: 10 cm more or less on one side (its foot stays on its height), while inside or once entered, its lists
  grow: (it, v) => {
    const [ax, d] = v.split(':'), i = +ax, size = it.rec.size.slice(), p = it.rec.p.slice();
    size[i] = Math.max(0.1, r3(size[i] + (+d))); if (i === 1) p[1] = r3(p[1] + (size[1] - it.rec.size[1]) / 2);
    setRec(it.id, { size, p });
  },
  mode: (it, v) => setRec(it.id, { mode: v }),
  // who a cube works for (v137): each person's own (no field), or everyone here (all: true)
  all: (it, v) => { if (it.kind === 'c' && (v === 'all') !== !!it.rec.all) setRec(it.id, { all: v === 'all' ? true : undefined }); },
  // what a cube reacts to (v140): people (no field) or an item, its key (key: its id); picking it by pointing (keyPick)
  key: (it, v) => { STU.keyPick = ''; if (it.kind !== 'c') return; const k = v && STU.items.get(v); if (!v || (k && KEY_KINDS.includes(k.kind))) setRec(it.id, { key: v || undefined }); },
  keyPick: it => { if (it.kind === 'c') STU.keyPick = STU.keyPick === it.id ? '' : it.id; },
  // who may move it (v140): only while editing (no field), or anyone (grab: true), also a visitor and without editing
  grab: (it, v) => { if (GRAB_KINDS.includes(it.kind) && (v === 'any') !== !!it.rec.grab) setRec(it.id, { grab: v === 'any' ? true : undefined }); },
  // in which sessions an item shows (v137): AR and VR (no field), only AR, only VR
  shows: (it, v) => { const w = v === 'ar' || v === 'vr' ? v : undefined; if (SHOWS_KINDS.includes(it.kind) && w !== it.rec.shows) setRec(it.id, { shows: w }); },
  pickFor: (it, v) => { STU.pick = STU.pick && STU.pick.id === it.id && STU.pick.list === v ? null : { id: it.id, list: v }; STU.txp = null; STU.plp = null; STU.prp = null; },   // (one pick at a time: its texture pick and its pick of what it starts end, e6i_tex.js, e6n_plays.js)
  // a cube's list on its card: an item flashed in the scene (1.6 s), its card opened, or taken off the list
  flash: (it, id) => { STU.flash = STU.items.has(id) ? { id, at: performance.now() } : null; },
  open: (it, id) => { if (STU.items.has(id)) select(id); },
  unlist: (it, v) => { const [l, id] = v.split(':'); if (l === 'show' || l === 'hide') setRec(it.id, { [l]: it.rec[l].filter(x => x !== id) }); },
  // a sound: its volume and its full-volume distance in steps, looping or not
  vol: (it, d) => { const S = [0, 0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2], i = S.findIndex(x => x >= it.rec.vol - 1e-6); setRec(it.id, { vol: S[clamp((i < 0 ? S.length - 1 : i) + (+d), 0, S.length - 1)] }); },
  reach: (it, d) => { const S = [0.25, 0.5, 1, 1.5, 2, 3, 5, 8, 12, 20], i = S.findIndex(x => x >= it.rec.r - 1e-6); setRec(it.id, { r: S[clamp((i < 0 ? S.length - 1 : i) + (+d), 0, S.length - 1)] }); },
  loop: (it, v) => setRec(it.id, { loop: v === 'on' }),
  // a sound's source (v162): the room's live sound, or a file again (the one it had, kept in memory only, or one picked
  // from the scene's sounds on its card: livePick)
  live: (it, v) => {
    if (it.kind !== 's') return;
    if (v === 'on' && !isLive(it)) { it.lastFile = it.rec.file; STU.livePick = ''; setRec(it.id, { file: LIVE_FILE }); }
    else if (v === 'off' && isLive(it)) { if (it.lastFile && STU.fileMap.has(it.lastFile)) setRec(it.id, { file: it.lastFile }); else STU.livePick = STU.livePick === it.id ? '' : it.id; }
  },
  liveFile: (it, path) => { STU.livePick = ''; if (it.kind === 's' && typeof path === 'string' && path !== LIVE_FILE && STU.fileMap.has(path)) setRec(it.id, { file: path }); },
  // a sound: what it follows, from where it is now (an object, then one of its bones; a shape or an empty; the offset
  // worked out here), onto it (no offset), or nothing (where it is now); picking it by pointing (followPick), the card's
  // list of bones
  follow: (it, oid) => {
    const o = STU.items.get(oid);
    STU.follow = '';
    // (the object it follows already: nothing changes, its bone kept; Whole model is one of the bone choices)
    if (it.kind === 's' && o && FOLLOW_KINDS.includes(o.kind) && it.rec.on !== oid) { poseRest(o); setRec(it.id, { on: oid, bone: undefined, o: offsetAt(o.holder, it.holder.position, followK(o)) }); }   // (against where it stands, not where a motion draws it)
  },
  bone: (it, name) => {
    const o = followOf(it), nd = name ? nodeOf(o, name) : o && o.holder;
    if (o) poseRest(o);
    if (nd) setRec(it.id, { bone: name || undefined, o: offsetAt(nd, it.holder.position, followK(o)) });   // (a bone this model lacks: refused)
  },
  // (measured where what it follows is placed, not where a motion draws it: e6e_motion.js)
  onto: it => { const ob = followOf(it), nd = followNode(it); if (ob) poseRest(ob); if (nd) setRec(it.id, { o: undefined, p: followPoint(nd, null, new THREE.Vector3()).toArray() }); },
  unfollow: it => { const ob = followOf(it), nd = !it.carry && followNode(it); if (ob) poseRest(ob); setRec(it.id, { on: undefined, bone: undefined, o: undefined, p: (nd ? followAt(it, nd, new THREE.Vector3()) : it.holder.position).toArray() }); },
  followPick: it => { if (it.kind === 's') STU.follow = STU.follow === it.id ? '' : it.id; },
  bones: it => { STU.bones = STU.bones === it.id ? '' : it.id; STU.bonePage = 0; },
  bonePage: (it, d) => { STU.bonePage = Math.max(0, STU.bonePage + (+d || 0)); },
  // Hold it (a headset's card): the next grip carries it wherever it points (holdHover), or not
  hold: it => { XR.hold = XR.hold === it.id || !XR.on ? '' : it.id; XR.rec = ''; },
};
const PANE_ONLY = ['pnOnIt', 'pclearArm', 'keyPick', 'pickFor', 'followPick', 'bones', 'bonePage', 'cutPick', 'preview', 'gpick', 'flash', 'open', 'hold', 'rec', 'recStop', 'recCancel', 'recArm', 'restart'];   // (the card's own state, or this device's: no change to record)
function itemAct(act, v, id) {
  const it = STU.items.get(id || STU.sel);
  if (!it || !ITEM_ACT[act] || !(editOn() || dnViewAct(it, act))) return;   // (V2: a data network's view anyone may change, editing off: e6zp_dnet.js)
  if (lockStops(it, act)) { lockRefused(it); return; }   // (locked in place: it does not move, turn, size or go; e6d_shapes.js)
  if (recStops(it, act)) return;   // (recording a path here: it is not sized meanwhile; e6f_path.js)
  if (PANE_ONLY.includes(act)) { ITEM_ACT[act](it, v); dirty(true); return; }
  if (act === 'mkgroup' && STU.gpick) gpickEnd();   // (another group's picking ends first, in a step of its own)
  change(() => ITEM_ACT[act](it, v));
  if (act === 'mkgroup' && STU.gpick && STU.gpick.made && !STU.gpick.step) STU.gpick.step = UNDO[UNDO.length - 1];   // (the step that made it: Done with one member takes it back)
  sfxAct(act === 'del' ? 'snap' : act === 'follow' || act === 'cutOn' || act === 'mkgroup' ? 'link' : 'click', 'world', null);
}
function turnAbout(it, q) {
  if (it.kind === 'x') { cutTurn(it); return; }   // (a quarter turn about its own upright: e6b_cuts.js)
  if (it.kind === 'g') { groupMove(groupBase(it), new THREE.Vector3(), Math.PI / 2, 1, true); return; }   // (about its pivot: e6c_groups.js)
  if (it.kind === 'p' || it.kind === 'e' || it.kind === 'v' || it.kind === 'd' || it.kind === 'k' || it.kind === 'w') { setRec(it.id, { q: _tq2.copy(q).multiply(_pq.fromArray(it.rec.q)).normalize().toArray() }); return; }   // (about its own middle: its place)
  if (it.kind !== 'o') { if (it.kind === 'c') setRec(it.id, { yaw: it.rec.yaw + Math.PI / 2 }); return; }
  const b = objBox(it), mid = b ? b.getCenter(new THREE.Vector3()) : new THREE.Vector3().fromArray(it.rec.p);
  const nq = _tq2.copy(q).multiply(_pq.fromArray(it.rec.q)).normalize(), p = new THREE.Vector3().fromArray(it.rec.p).sub(mid).applyQuaternion(q).add(mid);
  setRec(it.id, { q: nq.toArray(), p: p.toArray() });
}
// a cube's list (show or hide) with an item in it, or out of it (in one list of a cube at most)
function toggleLink(cubeId, list, id) { toggleLinks(cubeId, list, [id]); }
// several at once (a group's members): out of the list when all of them are in it, else all in it (one change)
function toggleLinks(cubeId, list, ids) {
  const c = STU.items.get(cubeId);
  ids = ids.filter(i => i !== cubeId && STU.items.has(i) && SEQ_SHOW.includes(STU.items.get(i).kind));   // (another cube too, v154: never itself, a group or a sequence)
  if (!c || c.kind !== 'c' || !ids.length || !editOn()) return;
  const other = list === 'show' ? 'hide' : 'show', on = ids.every(i => c.rec[list].includes(i)), not = l => l.filter(i => !ids.includes(i));
  change(() => setRec(cubeId, { [list]: on ? not(c.rec[list]) : not(c.rec[list]).concat(ids), [other]: not(c.rec[other]) }));
  sfxAct(on ? 'snap' : 'link', 'world', null);
}
// select an item (its card), or none
function select(id) {
  id = STU.items.has(id) ? id : '';
  if (id === STU.sel) return;
  if (CPK.open && CPK.open.id && CPK.open.id !== id) cpkCancel();   // (a colour picker belongs to the item on the card: e7h_colour.js)
  if (REC && REC.by === 'page' && REC.id !== id) { if (REC.beat) loopCancel('selected'); else recEnd(true); }   // (a page's recording: kept as Stop keeps it; on the beat cancelled, as it ends only at its end downbeat; e6f_path.js)
  STU.sel = id;
  if (STU.pick && STU.pick.id !== id) STU.pick = null;   // (picking belongs to the cube on the card)
  if (STU.txp && STU.txp.id !== id) STU.txp = null;   // (and its texture pick)
  if (STU.plp && STU.plp.id !== id) STU.plp = null;   // (and its pick of what it starts)
  if (STU.prp && STU.prp.id !== id) STU.prp = null;   // (and an item's pick of what a reaction acts on: e6t_press.js)
  if (STU.qprev && STU.qprev.id !== id) STU.qprev = null;   // (a sequence's preview ends with its selection: e6s_seq.js)
  if (STU.qsel >= 0 && STU.sel !== id) STU.qsel = -1;
  if (STU.follow && STU.follow !== id) STU.follow = '';   // (and to the sound)
  if (STU.cutTo && STU.cutTo !== id) STU.cutTo = '';   // (and to the cut-out)
  if (STU.keyPick && STU.keyPick !== id) STU.keyPick = '';   // (and to the cube picking its key)
  if (STU.gpick && STU.gpick.id !== id) gpickEnd();   // (and to the group: one left with one member goes)
  if (id && typeof X !== 'undefined') X.tab = 'item';
  paintSelected(id);   // (paint mode: a painting keeps the Paint pane, anything else ends it; e6r_paint.js)
  tcAttach();
  dirty(true);
}

// --------------------------------------------------------- shared rooms --
// What everyone at the station sees alike: the scene's name, its settings and one top-level field per item (its record:
// o.<id>, c.<id>, s.<id>, x.<id>, g.<id>, p.<id>, e.<id>), so two people changing two items at once both keep theirs.
// Never the camera, triggers, editing, the selection or sound.
// Life size in a headset: no view to share.
//#use collabView~2 collabSetView~2
// What the shell polls (statePoll; undefined: nothing to send). A scene opened 'fresh' for a circle made for it whose
// saved layout this device has not read yet, nothing placed here and no item from the room: nothing yet. Its name
// alone, sent then, could reach the relay after another device's layout and empty the circle for everyone (seen in
// v157's end-to-end round; v179); the device that reads the layout first sends it, and the others take the room's.
const freshWait = () => STU.fresh && STU.write && !!STU.scene && !STU.items.size;
function collabState() { exLeave(); return freshWait() ? undefined : roomState(); }
// the station's state as this device has it (also the studio's own size checks: paths, paintings). The same object again
// while every value in it is the same one (v223, audit row E: the shell polls it every frame and a scene's records reach
// 2 MB; it turns into text only a new object, or the same one once a second: shared.js statePoll). Records, settings and
// the qr, pr, sw and bt values are never changed in place, only replaced (putItem, collabApply, the setters), so the same
// values mean the same text. Never change what it returns (a caller that adds a key copies it first: recFinish)
const RSM = { refs: [], n: 0, s: null };
function roomState() {
  exLeave();   // (an example open here as this device came to the circle: back to the relay first, so what the shell polls is
  // never the example's, though the studio's frame has not come yet; e7g_examples.js)
  // what it is made of, in order: compared with last time's, value by value (no text, no new object while nothing changed)
  const R = RSM.refs;
  let n = 0, same = !!RSM.s;
  const ref = v => { if (same && (n >= RSM.n || R[n] !== v)) same = false; R[n++] = v; };
  ref(STU.scene); ref(STU.settings);
  for (const it of STU.items.values()) { ref(it); ref(it.rec); }
  for (const [id, v] of STU.qr) if (seqRec(id)) { ref(id); ref(v); }
  for (const [id, v] of STU.pr) if (STU.items.has(id)) { ref(id); ref(v); }
  for (const [id, v] of STU.sw) { const it = STU.items.get(id); if (it && SW_KINDS.includes(it.kind)) { ref(id); ref(v); } }
  for (const [id, v] of STU.nr) if (netRec(id)) { ref(id); ref(v); }
  for (const [id, v] of STU.wr) { const w = dnRec(id); if (w && !dnOwn(w)) { ref(id); ref(v); } }
  ref(STU.bt || null);
  if (same && n === RSM.n) return RSM.s;
  R.length = RSM.n = n;
  const s = { scene: STU.scene, settings: STU.settings };
  for (const it of STU.items.values()) s[it.kind + '.' + it.id] = it.rec;
  for (const [id, v] of STU.qr) if (seqRec(id)) s['qr.' + id] = v;   // (a sequence's shared play state: e6s_seq.js)
  for (const [id, v] of STU.pr) if (STU.items.has(id)) s['pr.' + id] = v;   // (an item's press stamp: e6t_press.js)
  for (const [id, v] of STU.sw) { const it = STU.items.get(id); if (it && SW_KINDS.includes(it.kind)) s['sw.' + id] = v; }   // (an outside switch: e6u_send.js)
  for (const [id, v] of STU.nr) if (netRec(id)) s['nr.' + id] = v;   // (a network's outcome: its game, nodes and threads, e6zn_net.js)
  for (const [id, v] of STU.wr) { const w = dnRec(id); if (w && !dnOwn(w)) s['wr.' + id] = v; }   // (a data network's selection, unless each person's own: e6zp_dnet.js)
  if (STU.bt) s.bt = STU.bt;   // (the room's beat)
  return (RSM.s = s);
}
// A station whose state names a scene and holds no item at all (a circle the shell made for that scene, "Studio: <scene>",
// or one whose scene was just picked elsewhere): every device there opens the scene and writes its saved layout alike
// (the same records, so nothing doubles), as the one-scene rule does (chooseScene), also one that had that scene open
// already at another station or outside the room; items from the room before that layout is read here are the room's
// (STU.fresh: no layout written over them)
const ITEM_KEY = /^[ocsxgpevdqnkw]\.[a-z0-9]{6}$/;
const stationId = () => { try { const st = HOST.collab && HOST.collab.live && HOST.collab.live(); return st && st.story === XR_HERE ? String(st.id || '') : ''; } catch (e) { return ''; } };
function collabApply(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return;
  exLeave();   // (an example open here as this device came to the circle: back to the relay first; e7g_examples.js)
  const items = Object.keys(v).some(k => ITEM_KEY.test(k)), sid = stationId(), moved = sid !== STU.stId;
  STU.stId = sid;
  const ok = typeof v.scene === 'string' && (v.scene === '' || okScene(v.scene)), fresh = ok && !!v.scene && !items;
  if (ok && (v.scene !== STU.scene || (moved && fresh))) openScene(v.scene, fresh ? 'fresh' : 'room', true);
  else if (items && STU.write && STU.fresh) STU.write = false;
  // the scene's settings: as the room has them (absent, as in a circle the shell made for a scene: as a new scene's,
  // until the saved layout is read; a bad value: ignored, kept as they are)
  if (!fresh || items || v.settings !== undefined) { const S = normSettings(v.settings); if (S) putSettings(S); }
  const keep = new Set(), n = { o: 0, c: 0, s: 0, x: 0, g: 0, p: 0, e: 0, v: 0, d: 0, q: 0, n: 0, k: 0, w: 0 };
  let evs = 0;   // (the sequences' events: 2,000 a scene)
  let sts = 0;   // (the streams: 64 a scene, v158)
  let keys = 0, ppts = 0;   // (the recorded paths' keys: 6,000 a scene, in the state's order; a record past them is a bad one; paintings: only new ones are held to 4,000 points in records, readers keep what they are given)
  for (const k of Object.keys(v)) {
    const m = /^([ocsxgpevdqnkw])\.([a-z0-9]{6})$/.exec(k);
    if (!m || keep.has(m[2])) continue;
    const it = STU.items.get(m[2]);
    let rec = n[m[1]] < LIMITS[m[1]] ? norm(m[1], v[k], m[2]) : null;
    if (rec && m[1] === 'q' && evs + rec.ev.length > SEQ_EV_SCENE) rec = null;
    if (rec && rec.path && keys + pathN(rec.path) > PATH_MAX.scene) rec = null;
    if (!rec) { if (it && it.kind === m[1]) keep.add(m[2]); continue; }   // (a bad record: ignored, the item kept as it is)
    streamCap(rec, sts); if (rec.stream) sts += rec.stream.length;   // (the streams: 64 a scene, those past it dropped; e6v_stream.js)
    keep.add(m[2]); n[m[1]]++; if (m[1] === 'q') evs += rec.ev.length; if (rec.path) keys += pathN(rec.path); if (rec.strokes) ppts += ptsOf(rec.strokes);
    if (it && it.kind === m[1] && JSON.stringify(it.rec) === JSON.stringify(rec)) continue;
    putItem(m[2], m[1], rec, { glide: true });
  }
  for (const id of [...STU.items.keys()]) if (!keep.has(id)) removeItem(id);
  // (the sequences' play states: as the room has them; one it has not is gone here; a bad one ignored: e6s_seq.js)
  const qk = new Set();
  for (const k of Object.keys(v)) {
    const m = /^qr\.([a-z0-9]{6})$/.exec(k);
    if (!m) continue;
    qk.add(m[1]);
    const val = normQr(v[k]);
    if (val && seqRec(m[1])) { const o = STU.qr.get(m[1]); if (!o || JSON.stringify(o) !== JSON.stringify(val)) STU.qr.set(m[1], val); } else if (!val) qk.add(m[1]);
  }
  for (const id of [...STU.qr.keys()]) if (!qk.has(id)) STU.qr.delete(id);
  // (the items' press stamps: as the room has them; one it has not is gone here; a bad one ignored: e6t_press.js)
  const pk = new Set();
  for (const k of Object.keys(v)) {
    const m = /^pr\.([a-z0-9]{6})$/.exec(k);
    if (!m) continue;
    pk.add(m[1]);
    const val = normPr(v[k]);
    if (val && STU.items.has(m[1])) { const o = STU.pr.get(m[1]); if (!o || JSON.stringify(o) !== JSON.stringify(val)) STU.pr.set(m[1], val); } else if (!val) pk.add(m[1]);
  }
  for (const id of [...STU.pr.keys()]) if (!pk.has(id)) STU.pr.delete(id);
  // (the networks' outcomes: as the room has them; one it has not is gone here; a bad one ignored: e6zn_net.js. On the
  // referee an older echo may stand over its fresher write until that one comes back: its linger timers stay, so the
  // threads it lost are written again a step later)
  const nk = new Set();
  for (const k of Object.keys(v)) {
    const m = /^nr\.([a-z0-9]{6})$/.exec(k);
    if (!m) continue;
    nk.add(m[1]);
    const val = normNr(v[k]);
    if (val && netRec(m[1])) { const o = STU.nr.get(m[1]); if (!o || JSON.stringify(o) !== JSON.stringify(val)) STU.nr.set(m[1], val); }
  }
  for (const id of [...STU.nr.keys()]) if (!nk.has(id)) STU.nr.delete(id);
  // (the data networks' selections: as the room has them; one it has not is gone here; a bad one ignored, as is one for a
  // network whose selection is each person's own (a late echo: never the room's, roomState never sends it): e6zp_dnet.js.
  // As with the networks' outcomes above, an apply that comes between a press here and its publishing may take that
  // selection back: it is pressed again)
  const wk = new Set();
  for (const k of Object.keys(v)) {
    const m = /^wr\.([a-z0-9]{6})$/.exec(k);
    if (!m) continue;
    wk.add(m[1]);
    const val = normWr(v[k]), w = dnRec(m[1]);
    if (val && w && !dnOwn(w)) { const o = STU.wr.get(m[1]); if (!o || JSON.stringify(o) !== JSON.stringify(val)) STU.wr.set(m[1], val); }
  }
  for (const id of [...STU.wr.keys()]) if (!wk.has(id)) STU.wr.delete(id);
  // (the outside switches and the beat, v157: as the room has them; an id not in the scene, or a bad one, ignored: e6u_send.js)
  const swk = new Set();
  for (const k of Object.keys(v)) {
    const m = /^sw\.([a-z0-9]{6})$/.exec(k), it = m && STU.items.get(m[1]);
    if (!m || !it || !SW_KINDS.includes(it.kind)) continue;
    const val = normSw(v[k]);
    if (!val) continue;
    swk.add(m[1]);
    const o = STU.sw.get(m[1]);
    if (!o || JSON.stringify(o) !== JSON.stringify(val)) STU.sw.set(m[1], val);
  }
  for (const id of [...STU.sw.keys()]) if (!swk.has(id)) STU.sw.delete(id);
  const bt = normBt(v.bt);
  if (!bt) STU.bt = null; else if (!STU.bt || JSON.stringify(STU.bt) !== JSON.stringify(bt)) STU.bt = bt;
  dirty();
}
function studioEffect(type, data, by) {
  if (type === 'beh') behaveHeard(data, by);   // (a behaviour's driver's samples: e6g_behave.js)
  else if (type === 'anim') animHeard(data, by);   // (a timeline's hold at this circle: e6m_anim.js)
  else if (type === 'send') { loopHeard(data); sendHeard(data, by); }   // (and recorded as an event on the beat, v158: e6w_loops.js)   // (a person walked into a cube or pointed at an item with sends: only the output page listens, e6u_send.js)
  else if (type === 'gog') gogHeard(data, by);   // (v203: someone's VR goggles' flight, for the game screens here: e6z_goggles.js)
}
