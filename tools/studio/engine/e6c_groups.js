
// ================================================================= GROUPS ==
// A group is a named set of items that move together (docs/agents/studio.md, "Groups"): objects, sounds, trigger cubes,
// shapes and empties (a cut-out belongs to its object and moves with it, so it is never a member). Its record: { name, items } (the
// members' ids). An item is in one group at most: an id two groups name stays in the one with the lower id (groupOf, the
// same on every device); no groups in groups; 50 a scene. A click (the trigger, a pinch) on a member selects its group,
// a second one on the same member, its group selected, that member alone (pressItem, e7_explore.js). A selected group
// moves, turns and sizes as one about its pivot (the mean of its members' middles, on the floor): turns about the
// vertical only (a cube stays level, an object's own turn and a cube's yaw gain it), sizes alike on every axis (places,
// an object's size with its cut-outs and the offsets of the sounds following it, a cube's size, a sound's reach). A
// sound in the group that follows an object in it simply follows; one that follows an object outside it moves as when
// carried by hand (its offset rewritten against its target, soundAt). Every move is one change: one Undo step, every
// member's record written together (one state in a room). A group left with fewer than 2 members (deleted, picked away)
// goes in the same change, unless it is picking its members now. While editing a selected group is drawn as a faint box
// round its members; its name is the selection's label
const GRP = { rev: -1, of: new Map() };
// member id -> its group (groups by id: the lower first, so an id two of them name stays in that one)
function groupMap() {
  if (GRP.rev === STU.rev) return GRP.of;
  GRP.rev = STU.rev; GRP.of = new Map();
  const gs = [...STU.items.values()].filter(g => g.kind === 'g').sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const g of gs) for (const id of g.rec.items) { const it = STU.items.get(id); if (it && GROUP_KINDS.includes(it.kind) && !GRP.of.has(id)) GRP.of.set(id, g); }
  return GRP.of;
}
function groupOf(id) { return groupMap().get(id) || null; }
// a group's members here, in its record's order
function members(g) { return g && g.kind === 'g' ? g.rec.items.map(id => STU.items.get(id)).filter(it => it && groupOf(it.id) === g) : []; }

// ------------------------------------------------------------ the pivot --
// the box round a group's members as they are shown now (the scene's frame): an object's own box (its unseen one; a model
// not here yet, the grey box's 0.4 m), a cube's, a sound's point; solid: its objects' only (On the floor: a cube is a
// volume to walk into and a sound a point, neither stands on the floor), all of them when it has none
const _gb = new THREE.Box3(), _gm = new THREE.Matrix4(), _gm2 = new THREE.Matrix4(), _gp = new THREE.Vector3(), _gsb = new THREE.Box3();
// (g: a group, or a list of items measured as one: a prefab of one item, e6zq_prefab.js)
const msOf = g => (Array.isArray(g) ? g : members(g));
function groupBox(g, out, solid) {
  out.makeEmpty();
  if (!BOX1.boundingBox) BOX1.computeBoundingBox();
  GL.items.updateWorldMatrix(true, false);
  _gm.copy(GL.items.matrixWorld).invert();
  const ms = msOf(g), objs = solid ? ms.filter(m => PF_SOLID.includes(m.kind)) : [];   // (solid: records.js, CAN.solid, as a prefab's picture draws)
  for (const it of objs.length ? objs : ms) {
    if (it.kind === 's') { out.expandByPoint(soundPoint(it, _gp)); continue; }
    if (it.kind === 'e') { out.expandByPoint(it.holder.position); continue; }
    if (it.K.box) { out.union(it.K.box(it, _gb)); continue; }   // (a shape, a screen, a painting, a link card, a data network: its own box)
    if (it.kind === 'o' && !it.model) { out.expandByPoint(it.holder.position); out.expandByPoint(_gp.copy(it.holder.position).setY(it.holder.position.y + 0.4)); continue; }
    const t = it.kind === 'o' ? it.proxy : it.holder;
    t.updateWorldMatrix(true, false);
    out.union(_gb.copy(BOX1.boundingBox).applyMatrix4(_gm2.multiplyMatrices(_gm, t.matrixWorld)));
  }
  return out;
}
// where a sound is now: carried or gliding, where it is shown; following something here, where that puts it (soundStep's
// rule, worked out now: right after an Undo its holder waits for the next frame); else its own place
function soundPoint(it, out) {
  const nd = it.carry || it.gl || !it.rec.on ? null : followNode(it);
  return nd ? followAt(it, nd, out) : it.carry || it.gl ? out.copy(it.holder.position) : out.fromArray(it.rec.p);
}
// the pivot: the mean of its members' middles as they are shown (an object's own box's middle, or its place while its model
// is not here; a cube's middle; a sound's point), on the floor (y = 0). A move, a turn about the vertical and a size about
// it carry every middle with its member, so the pivot stays where the group was turned or sized about (the middle of the
// box round them would not: after a turn that is not a quarter it moves, and the next turn or size about it shifted the
// group sideways)
function groupPivot(g, out) {
  const ms = msOf(g);
  out.set(0, 0, 0);
  if (!ms.length) return out;
  GL.items.updateWorldMatrix(true, false);
  _gm.copy(GL.items.matrixWorld).invert();
  for (const it of ms) {
    if (it.kind === 's') soundPoint(it, _gp);
    else if (it.kind === 'o' && it.model) { it.proxy.updateWorldMatrix(true, false); _gp.setFromMatrixPosition(_gm2.multiplyMatrices(_gm, it.proxy.matrixWorld)); }
    else _gp.copy(it.holder.position);
    out.add(_gp);
  }
  return out.divideScalar(ms.length).setY(0);
}
// where a move begins: the pivot, and each member as it stands (its record, and where it is shown: a sound that follows
// something sounds where that puts it); a sound that follows an object of the group rides with it
// its members and what their sounds follow: where a group is measured (each where it is placed, not where its motion draws
// it: e6e_motion.js)
const groupMeasured = g => members(g).flatMap(m => (m.kind === 's' && followOf(m) ? [m, followOf(m)] : [m]));
function groupBase(g) {
  const ms = members(g), ids = new Set(ms.map(m => m.id));
  for (const m of groupMeasured(g)) poseRest(m);   // (measured where they stand, not where their motions draw them: e6e_motion.js)
  return { id: g.id, P: groupPivot(g, new THREE.Vector3()), list: ms.map(m => ({ id: m.id, kind: m.kind, rec: JSON.parse(JSON.stringify(m.rec)),
    pos: m.kind === 's' ? soundPoint(m, new THREE.Vector3()) : m.holder.position.clone(), rides: m.kind === 's' && !!m.rec.on && ids.has(m.rec.on) && !!followOf(m) })),
    pf: g.rec.pf ? JSON.parse(JSON.stringify(g.rec.pf)) : null };   // (a linked copy's link: its pose moves with it, P5)
}

// ------------------------------------------------------------- moving --
// the members moved together from where they stood (B, groupBase): by t (the scene's frame), a turn th about the vertical
// and a size k, about the pivot (x' = P + t + turn(k (x - P))). With write their records take it (setObj: an object's
// cut-outs and the sounds following it keep their place on it as it is sized); a member being carried (the arrows, a
// grip) is shown there at once, its record written at most ten times a second and as it is let go. A value past what
// a record takes is held at the limit and said on the group's card (sizing back does not undo that; Undo does): a place
// too, within 1 km of the scene's origin (a record past it would be refused, and that member left behind unsaid)
const _gpy = new THREE.Vector3(0, 1, 0), _gpq = new THREE.Quaternion(), _gpv = new THREE.Vector3();
function groupAt(B, x, t, th, k, out) { return out.copy(x).sub(B.P).multiplyScalar(k).applyAxisAngle(_gpy, th).add(B.P).add(t); }
function groupMove(B, t, th, k, write) {
  const g = STU.items.get(B.id), held = [];
  if (!g || g.kind !== 'g') return;
  const lim = (v, a, b, it) => { const c = clamp(v, a, b); if (Math.abs(c - v) > 1e-9 && !held.includes(it.rec.name)) held.push(it.rec.name); return c; };
  const at = (x, it) => { const p = groupAt(B, x, t, th, k, new THREE.Vector3()); return p.set(lim(p.x, -1000, 1000, it), lim(p.y, -1000, 1000, it), lim(p.z, -1000, 1000, it)); };
  _gpq.setFromAxisAngle(_gpy, th);
  for (const m of B.list) {
    const it = STU.items.get(m.id), r = m.rec;
    if (!it || it.kind !== m.kind) continue;
    if (it.carry) wkTouch(it.holder);   // (v246: placed below: the roots, e2_scene.js)
    if (m.kind === 'o') {
      const p = at(_gpv.fromArray(r.p), it), q = _gpq.clone().multiply(new THREE.Quaternion().fromArray(r.q)).normalize(), s = lim(r.s * k, 1e-4, 1e4, it);
      if (write) setObj(it.id, { p: p.toArray(), q: q.toArray(), s });
      if (it.carry) { it.holder.position.copy(p); it.holder.quaternion.copy(q); it.holder.scale.setScalar(s); }
    } else if (m.kind === 'c') {
      const p = at(_gpv.fromArray(r.p), it), yaw = r.yaw + th, size = r.size.map(v => lim(v * k, 0.05, 100, it));
      if (write) setRec(it.id, { p: p.toArray(), yaw, size });
      if (it.carry) { it.holder.position.copy(p); it.holder.quaternion.setFromAxisAngle(_gpy, yaw); it.holder.scale.fromArray(size); }
    } else if (it.K.wmax) {
      // (a screen: its place and turn, its width, 0.2 to 20 m; a link card the same, 0.2 to 4 m wide; a data network, 0.2 to 20 m)
      const p = at(_gpv.fromArray(r.p), it), q = _gpq.clone().multiply(new THREE.Quaternion().fromArray(r.q)).normalize(), w = lim(r.w * k, 0.2, it.K.wmax, it);
      if (write) setRec(it.id, { p: p.toArray(), q: q.toArray(), w });
      if (it.carry) { it.holder.position.copy(p); it.holder.quaternion.copy(q); it.holder.scale.setScalar(w); }
    } else if (m.kind === 'd') {
      // (a painting: its place and turn, its size; its strokes are in its own frame)
      const p = at(_gpv.fromArray(r.p), it), q = _gpq.clone().multiply(new THREE.Quaternion().fromArray(r.q)).normalize(), sc = lim(r.s * k, 0.05, 20, it);
      if (write) setRec(it.id, { p: p.toArray(), q: q.toArray(), s: sc });
      if (it.carry) { it.holder.position.copy(p); it.holder.quaternion.copy(q); it.holder.scale.setScalar(sc); }
    } else if (m.kind === 'p' || m.kind === 'e') {
      // (a shape: its place, its turn and its size per axis; an empty: its place and turn)
      const p = at(_gpv.fromArray(r.p), it), q = _gpq.clone().multiply(new THREE.Quaternion().fromArray(r.q)).normalize(), size = m.kind === 'p' ? r.size.map(v => lim(v * k, 0.01, 100, it)) : null;
      if (write) setRec(it.id, Object.assign({ p: p.toArray(), q: q.toArray() }, size ? { size } : {}));
      if (it.carry) { it.holder.position.copy(p); it.holder.quaternion.copy(q); if (size) it.holder.scale.fromArray(size); }
    } else {
      const rr = lim(r.r * k, 0.1, 20, it);
      if (m.rides) { if (write) setRec(it.id, { r: rr }); continue; }   // (carried by its object)
      const p = at(m.pos, it);
      if (write) setRec(it.id, Object.assign(soundAt(it, p), { r: rr }));
      if (it.carry) it.holder.position.copy(p);
    }
  }
  // (a linked copy, P5: where its prefab's frame stands moves with it, so its next version is put where it stands now)
  if (write && B.pf && g.rec.pf) setRec(g.id, { pf: Object.assign({}, g.rec.pf, PREF.poseMoved(B.pf, [B.P.x, B.P.y, B.P.z], [t.x, t.y, t.z], th, k)) });
  if (write) g.note = held.length ? `Sized this far, ${held.join(', ')} ${held.length > 1 ? 'are' : 'is'} held at the limit (an object a ten-thousandth to 10,000 times, a cube's side 5 cm to 100 m, a shape's 1 cm to 100 m, a sound's full volume within 10 cm to 20 m, a place within 1 km of the scene's origin): sizing back does not undo that; Undo does.` : '';
}
// the group's lowest point onto the floor: its objects' and shapes' (a cube's volume, a sound's and an empty's point stand
// on nothing; a group of those alone, theirs)
function groupFloor(g) {
  for (const m of groupMeasured(g)) poseRest(m);   // (where they are placed)
  const b = groupBox(g, new THREE.Box3(), true);
  if (!b.isEmpty() && Math.abs(b.min.y) > 5e-4) groupMove(groupBase(g), new THREE.Vector3(0, -b.min.y, 0), 0, 1, true);
}
// a move by hand begins (the page's arrows, a grip): the members as they stand, carried until it ends (the room's records
// wait), one change; and ends: carried no more, each where its record puts it
function groupHold(g) {
  const B = g.base = groupBase(g);
  g.T = { t: new THREE.Vector3(), th: 0, k: 1 };
  beginChange([g.id].concat(B.list.map(m => m.id)));
  for (const m of B.list) if (!m.rides) { const it = STU.items.get(m.id); it.carry = true; it.gl = null; }
  g.carry = true;
  g.holder.position.copy(B.P); g.holder.quaternion.identity(); g.holder.scale.set(1, 1, 1); wkTouch(g.holder);
  return B;
}
function groupRelease(g, B) {
  B = B || g.base;
  if (g) { g.base = null; g.T = null; g.carry = false; }
  if (!B) return;
  for (const m of B.list) {
    const it = STU.items.get(m.id);
    if (!it || m.rides || it.kind !== m.kind) continue;
    it.carry = false;
    if (it.kind !== 's' || !it.rec.on) { poseOf(it); it.holder.position.copy(_pp); it.holder.quaternion.copy(_pq); it.holder.scale.copy(_ps); }
    wkTouch(it.holder);
  }
}

// --------------------------------------------------------- membership --
// a group's members it may no longer hold (one it named moved into another): the groups left with fewer than 2 go (not
// the one picking its members now: it may take more)
function groupTidy(gs) {
  for (const h of gs) if (STU.items.get(h.id) === h && members(h).length < 2 && !(STU.gpick && STU.gpick.id === h.id)) removeItem(h.id);
}
// after an Undo (undoList): a group it left with one member was picking its members before that step (Done, or one taken
// out while picking): it picks again (selected, its card in the pick mode; made just now when the step below makes it, so
// Done with that one item still takes it back as if never made); any other group it touched (itself or a member) left
// with fewer than 2 goes (not one picking; one left so by the room alone stays, as after any room state)
function groupUndone(list) {
  const ids = new Set(list.map(u => u.id));
  const low = [...STU.items.values()].filter(h => h.kind === 'g' && (ids.has(h.id) || h.rec.items.some(i => ids.has(i))) && members(h).length < 2 && !(STU.gpick && STU.gpick.id === h.id));
  const back = !STU.gpick && editOn() ? low.find(h => members(h).length === 1 && list.some(u => u.id === h.id)) : null;
  for (const h of low) if (h !== back) removeItem(h.id);
  if (!back) return;
  const top = UNDO[UNDO.length - 1], made = !!top && top.some(u => u.id === back.id && !u.before);
  select(back.id);
  STU.gpick = { id: back.id, made, step: made ? top : null };
}
// an item out of every group that names it (but except)
function groupLeave(id, except) {
  const gs = [...STU.items.values()].filter(h => h.kind === 'g' && h.id !== except && h.rec.items.includes(id));
  for (const h of gs) setRec(h.id, { items: h.rec.items.filter(i => i !== id) });
  groupTidy(gs);
}
// Make a group... (an item's card, within its change): a group of that item, selected, picking its members
function makeGroup(id) {
  const it = STU.items.get(id);
  if (!it || !GROUP_KINDS.includes(it.kind) || !canAdd('g')) return '';
  const gid = newId();
  groupLeave(id);
  if (!putItem(gid, 'g', norm('g', { name: nameFor('Group'), items: [id] }))) return '';
  select(gid);
  STU.gpick = { id: gid, made: true, step: null };
  return gid;
}
// picking a group's members: an item pointed at (a click, the trigger, a pinch; a cut-out stands for its object) goes in,
// or out if it is in (one change each); one in another group moves into this one
function groupToggle(gid, id) {
  const g = STU.items.get(gid);
  let it = STU.items.get(id);
  if (!g || g.kind !== 'g' || !it || !editOn()) return;
  if (it.kind === 'x') it = cutObj(it);
  if (!it || !GROUP_KINDS.includes(it.kind)) return;
  const inIt = groupOf(it.id) === g, mid = it.id;
  change(() => {
    if (inIt) setRec(gid, { items: g.rec.items.filter(i => i !== mid) });
    else { groupLeave(mid, gid); setRec(gid, { items: g.rec.items.filter(i => i !== mid).concat(mid) }); }
  });
  sfxAct(inIt ? 'snap' : 'link', 'world', null);
}
// picking ends (Done, another selection, Escape, editing off): a group of fewer than 2 goes; one made just now with
// nothing done since is taken back as if never made (the group its item left with it)
function gpickEnd() {
  const G = STU.gpick;
  STU.gpick = null;
  dirty(true);
  const g = G && STU.items.get(G.id);
  if (!g || g.kind !== 'g' || members(g).length >= 2) return;
  if (G.made && G.step && UNDO[UNDO.length - 1] === G.step && !SNAP) { UNDO.pop(); undoList(G.step); return; }
  change(() => removeItem(g.id));
}

// --------------------------------------------------------- duplicate --
// why a group cannot be copied now ('' it can): the scene's limits, its copies and its objects' cut-outs counted
function groupDupWhy(g) {
  const ms = members(g), need = Object.assign(RECS.zeroOf('copied'), { g: 1, q: pfOwnSeqs(g).length });   // (records.js: CAN.copied, in layout order, then its prefab's own sequences)
  if (!ms.length) return 'It has no members here.';
  for (const m of ms) { need[m.kind]++; if (m.kind === 'o') need.x += cutsOn(m.id).length; }
  const k = Object.keys(need).find(q => need[q] && countOf(q) + need[q] > LIMITS[q]);
  if (!k && paintCopyWhy(ms.map(m => m.rec))) return paintCopyWhy(ms.map(m => m.rec));   // (its paintings' points in records: 4,000 in all, e6r_paint.js)
  return k ? `No room for its copy: a scene holds ${LIMITS[k]} ${KIND_PLURAL[k]} at most.` : pathCopyWhy(ms.map(m => m.rec));   // (and its members' recorded paths: e6f_path.js)
}
// every member copied as a new group, beside it (along x, past its width): an object's cut-outs onto its copy (still locked
// when they were: the copy is not locked in place, its cut-outs as they were); a cube in the group lists the copies of what
// it listed in the group (the rest as it was), and its key, when that is in the group, is the key's copy; a sound that follows an object in the
// group follows its copy; each copy also joins the lists of the cubes outside the group its original is in (as cubeCopy),
// and a picture a cube puts on an object of the group goes on its copy too (a cube of the group: on the copy instead). A
// linked copy's duplicate is a linked copy of the same prefab (P5): its own copies of the sequences its prefab placed (each
// acting on the duplicate's items, never gaining events for them), its link through the new ids, its pose moved with it
function duplicateGroup(g) {
  if (!editOn() || groupDupWhy(g)) return '';
  const ms = members(g), ids = new Set(ms.map(m => m.id)), b = atPlaced(groupMeasured(g), () => groupBox(g, new THREE.Box3())), seqs = pfOwnSeqs(g);
  const d = new THREE.Vector3(b.isEmpty() ? 1 : r3(b.max.x - b.min.x + 0.5), 0, 0), add = v => v.map((x, i) => x + d.getComponent(i));
  const used = new Set(), fresh = () => { let id; do id = newId(); while (used.has(id)); used.add(id); return id; };
  const map = new Map(), base = n => nameFor(n.replace(/ \d+$/, '')), nid = fresh();
  change(() => {
    for (const m of ms) { map.set(m.id, fresh()); if (m.kind === 'o') for (const x of cutsOn(m.id)) map.set(x.id, fresh()); }
    for (const q of seqs) map.set(q.id, fresh());
    // (copies are never locked, follow no tracker and are worn by nobody: they are new, to be put where they go)
    for (const m of ms) if (m.kind === 'o') {
      putItem(map.get(m.id), 'o', streamFit(norm('o', Object.assign({}, m.rec, { name: base(m.rec.name), p: add(m.rec.p), locked: undefined, trk: undefined, puppet: undefined }))));
      for (const x of cutsOn(m.id)) putItem(map.get(x.id), 'x', norm('x', Object.assign({}, x.rec, { on: map.get(m.id), name: base(x.rec.name), locked: undefined })));
    }
    for (const m of ms) if (m.kind !== 'o' && TURNED_KINDS.includes(m.kind)) putItem(map.get(m.id), m.kind, streamFit(norm(m.kind, Object.assign({}, m.rec, { name: base(m.rec.name), p: add(m.rec.p), locked: undefined, trk: undefined, card: undefined }))));   // (a data network's copy: its card beside it, V2)
    const mapL = l => [...new Set(l.map(i => map.get(i) || i))];
    // (a cube of the group puts its pictures on the copies of its group's objects, others' on the same: e6i_tex.js)
    // (and what it starts, on the copies of its group's items, others' on the same: e6n_plays.js)
    const mapT = l => (l ? l.map(e => Object.assign({}, e, { on: map.get(e.on) || e.on })) : undefined);
    // (and a cube of the group whose key is in the group reacts to the key's copy: a copied lock opens with its own copied
    // key, the owner, 7 December 2026; a key outside the group stays its key)
    for (const m of ms) if (m.kind === 'c') putItem(map.get(m.id), 'c', streamFit(norm('c', Object.assign({}, m.rec, { name: base(m.rec.name), p: add(m.rec.p), show: mapL(m.rec.show), hide: mapL(m.rec.hide), tex: mapT(m.rec.tex), plays: mapT(m.rec.plays), key: m.rec.key && map.get(m.rec.key) || m.rec.key, locked: undefined }))));
    for (const m of ms) if (m.kind === 's') {
      const r = m.rec, nr = Object.assign({}, r, { name: base(r.name), p: add(r.p), locked: undefined });
      if (r.on && ids.has(r.on)) nr.on = map.get(r.on);   // (it follows the copy of its object: the same bone and offset)
      else if (r.on) { const nd = measureNode(m), at = m.holder.position.clone().add(d); nr.p = at.toArray(); if (nd) nr.o = offsetAt(nd, at, followK(followOf(m))); }   // (what it followed, beside where it is)
      if (r.sync && ids.has(r.sync)) nr.sync = map.get(r.sync);   // (a voice plays with the copy's recorded path: e6j_voice.js)
      putItem(map.get(m.id), 's', streamFit(norm('s', nr)));   // (streams as far as the scene's 64 go: e6v_stream.js)
    }
    // (a copy's press entries naming the group's items name their copies; others' presses naming a member gain one for its copy: e6t_press.js)
    const mapP = l => (l ? l.map(e => Object.assign({}, e, { on: map.get(e.on) || e.on })) : undefined);
    for (const m of ms) if ((m.kind === 'o' || m.kind === 'p') && m.rec.press) { const pr = m.rec.press; setRec(map.get(m.id), { press: pressBuild(pr, { do: mapP(pr.do), hover: mapP(pr.hover) }) }); }
    // (a copy whose behaviour follows an item of the group follows that item's copy: e6g_behave.js)
    for (const m of ms) { const b = m.rec.behaviour; if (b && b.target && ids.has(b.target)) setRec(map.get(m.id), { behaviour: Object.assign({}, b, { target: map.get(b.target) }) }); }
    for (const c of [...STU.items.values()]) {
      if (c.kind !== 'c' || ids.has(c.id) || used.has(c.id)) continue;
      const more = l => l.concat([...map].filter(([a]) => l.includes(a)).map(([, z]) => z));
      const sh = more(c.rec.show), hi = more(c.rec.hide);
      if (sh.length !== c.rec.show.length || hi.length !== c.rec.hide.length) setRec(c.id, { show: sh, hide: hi });
      // (and a picture it puts on an object of the group, on that object's copy too, beside it)
      if (c.rec.tex && c.rec.tex.some(e => map.has(e.on))) setRec(c.id, { tex: texWithCopies(c.rec.tex, e => map.get(e.on) || '') });
      // (and what it starts on an item of the group, on that item's copy too, beside it: e6n_plays.js)
      if (c.rec.plays && c.rec.plays.some(e => map.has(e.on))) setRec(c.id, { plays: withCopies(c.rec.plays, e => map.get(e.on) || '', PLAY_MAX) });
    }
    for (const it of [...STU.items.values()]) {
      const pr = it.rec.press;
      if (!pr || ids.has(it.id) || used.has(it.id) || !PRESS_KINDS.includes(it.kind) || !prEntries(pr).some(e => map.has(e.on))) continue;
      setRec(it.id, { press: pressBuild(pr, { do: pr.do && withCopies(pr.do, e => map.get(e.on) || '', PRESS_MAX), hover: pr.hover && withCopies(pr.hover, e => map.get(e.on) || '', PRESS_MAX) }) });
    }
    // (and what a sequence outside the group does to an item of the group, to that item's copy too: e6s_seq.js; a linked
    // copy's own sequences are copied instead, acting on the copies)
    for (const q of seqs) putItem(map.get(q.id), 'q', norm('q', Object.assign({}, q.rec, { name: base(q.rec.name), ev: q.rec.ev.map(e => Object.assign({}, e, { on: map.get(e.on) || e.on })), locked: undefined })));
    for (const q of [...STU.items.values()]) if (q.kind === 'q' && !used.has(q.id) && !seqs.includes(q) && q.rec.ev.some(e => map.has(e.on))) setRec(q.id, { ev: withCopies(q.rec.ev, e => map.get(e.on) || '', SEQ_EV_MAX) });
    putItem(nid, 'g', norm('g', Object.assign({ name: base(g.rec.name), items: ms.map(m => map.get(m.id)) }, g.rec.pf ? { pf: PREF.linkCopy(g.rec.pf, map, [d.x, 0, d.z]) } : {})));
  });
  select(nid);
  sfxAct('place', 'world', null);
  return nid;
}

// --------------------------------------------------------- every frame --
// a selected group (editing): its pivot where the arrows hold it (not while it moves), and its faint box round its members
function groupsStep(editing) {
  for (const g of featOf('grp')) {   // (v245: the groups' list)
    if (g.kind !== 'g') continue;
    const sel = editing && STU.sel === g.id, L = g.look;
    if (!sel && !g.carry) { L.deco.visible = false; continue; }
    // (its pivot and box where its members are placed: they move on while it is selected, and their ghosts show there)
    const ms = g.carry ? [] : groupMeasured(g);
    if (!g.carry) { atPlaced(ms, () => groupPivot(g, g.holder.position)); g.holder.quaternion.identity(); g.holder.scale.set(1, 1, 1); wkChk(g.holder); }
    if (!sel) { L.deco.visible = false; continue; }
    const b = atPlaced(ms, () => groupBox(g, _gsb));
    L.deco.visible = sel && !b.isEmpty();
    if (!L.deco.visible) continue;
    const m = 0.04;   // (a little outside its members)
    L.deco.position.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2);
    L.box.scale.set(b.max.x - b.min.x + 2 * m, b.max.y - b.min.y + 2 * m, b.max.z - b.min.z + 2 * m);
    if (wkDiff(L.deco) || wkDiff(L.box)) wkTouch(L.deco);   // (v247: walked when its place or size changed: e2_scene.js)
  }
}

// the card's actions (page and headset alike): Make a group... (an item's card), Add or remove items... (the group's: a
// pick mode, this device's own), Ungroup (the group goes, its members stay)
Object.assign(ITEM_ACT, {
  mkgroup: it => { if (GROUP_KINDS.includes(it.kind)) makeGroup(it.id); },
  gpick: g => { if (g.kind !== 'g') return; if (STU.gpick && STU.gpick.id === g.id) gpickEnd(); else STU.gpick = { id: g.id, made: false, step: null }; },
  ungroup: g => { if (g.kind === 'g') removeItem(g.id); },
});
// a group's hooks in the registry of kinds (kinds.js; plan row MR, row 12, step 3b): what the shared code once asked with
// its letter, g. It has no place of its own (its members have theirs), and no card in the Items pane's grids (a heading
// of its own there): no rec, box or tile
kindOn('g', {
  // its pivot (the page's arrows hold it; the middle of its members, on the floor) and its box, drawn while it is selected
  make(it, id) {
    it.look = LOOKS.group(id);
    it.holder = new THREE.Group();
    GL.edit.add(it.look.deco);
  },
  sub(it) { const n = members(it).length; return `${n} item${n === 1 ? '' : 's'}` + (STU.gpick && STU.gpick.id === it.id ? ' · picking' : ''); },
  blocks(it, B, dis, mv, ed) { groupBlocks(it, B, dis, ed); return true; },   // (its card whole: e7_explore.js)
  noplace: true,
});
