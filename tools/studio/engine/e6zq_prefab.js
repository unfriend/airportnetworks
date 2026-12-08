// ================================================================ PREFABS ==
// Prefabs (docs/agents/studio.md, "Prefabs"; the owner, 7 December 2026: a group, or one item, saved; copies of it placed
// from a shelf). Slices P1 and P2: Save as prefab... on a group's card and on an item's (a page names it in a field, a
// headset on the shell's keypad), the file prefabs/<name>.json of the scene (a small layout.json: the same lists and
// records, plus prefab: 1, its name, when and where it was saved, the quarter turn that faced the one saving it, its box
// and the files it names), the Add pane's shelf (this scene's prefabs, then every other scene's under its name), placing
// one (1.5 m and half its depth in front of you, turned by quarter turns to face you, a new group named after it,
// selected, one Undo step; one from another scene copies the files it needs first) and Manage prefabs... (Remove: the
// relay moves the file into the scene's hidden .trash/). The records' fields that name items and files come from one
// table (PREF, prefab.js). Never in the room: the shelf, saving, removing, a prefab's name or file; placing writes the
// placed items' ordinary records, as Duplicate does.
const PFB = { cache: new Map(), rev: 0, others: null, othersAt: 0, othersBusy: false, othersGen: 0, othersP: null, othersErr: 0, othersAgain: false, othersT: 0,
  open: false, ask: '', askAt: 0,
  busy: '', note: '', noteC: 'muted', save: null, say: null, keyAsk: false, turnAt: -1, turnN: 0, q: [], reading: 0, revT: 0 };
const PF_TURN = 2;   // (the models a placed prefab clones a frame at most: a large placement builds across frames)
const PF_READS = 3;   // (the shelf's prefab files read at once, each up to 1 MB: many scenes' prefabs come in a few at a time)
const PF_MAX = 1 << 20;   // (a prefab's file at most: the relay's MAX_PREFAB)
const PF_RETRY = 5000;   // (the other scenes' list read again this long after a read of it failed: a relay restarting)
const pfKey = (scene, path) => scene + '\0' + path;
const pfName = s => words(String(s || ''), 60).replace(/^[. ]+|[. ]+$/g, '');
const pfPathOf = name => 'prefabs/' + safeSeg(pfName(name) || 'Prefab') + '.json';
// (whether Save as prefab... is offered: editing, a relay that takes uploads and knows prefabs, never a visitor or the
// bench's dry run)
const pfCanSave = () => canWrite() && !!SRC.prefabs && editOn() && !benchDry();
const pfSay = (id, text, c, left) => { PFB.say = { id, text: text || '', c: c || 'muted', left: left || '' }; dirty(true); };
function pfSig() { return [PFB.rev, PFB.busy, PFB.note, PFB.noteC, PFB.open, PFB.ask, PFB.keyAsk, PFB.save && [PFB.save.id, PFB.save.name, PFB.save.ask, PFB.save.busy].join(), PFB.say && [PFB.say.id, PFB.say.text, PFB.say.left].join(), PFB.others ? PFB.others.length : -1, PFB.othersBusy, !!SRC.prefabs].join('/'); }

// ------------------------------------------------------------- the eye --
// where you are, in the scene's frame: your head in a headset, the camera in Walk view and in Orbit view
const _pfe = new THREE.Vector3();
function pfEye(out) {
  GL.world.updateWorldMatrix(true, false);
  if (XR.on && GL.renderer.xr.isPresenting) return GL.world.worldToLocal(out.copy(XR.head));
  if (APP.mode === 'explore' && X.view === 'walk') return out.copy(WALK.pos);
  GL.camera.updateMatrixWorld();
  return GL.world.worldToLocal(out.setFromMatrixPosition(GL.camera.matrixWorld));
}

// ----------------------------------------------------------- capturing --
// what a prefab of it holds (it: a group, or one item a group may hold): its members (or it), each object's cut-outs, the
// sequences every event of which acts on these (or on another such sequence), each a clean copy (never locked in place,
// following no tracker, worn by nobody, a screen without its play; an object's cut-outs as locked as they were); then each
// reference to an item outside by OUT's rule (prefab.js: a list's entry left out, a field dropped, a record left out),
// in words. -> { recs (the scene's frame), left: [words], pivot, box, front, files } or { why }
function pfCapture(it) {
  const g = it && it.kind === 'g' ? it : null, ms = g ? members(g) : it && GROUP_KINDS.includes(it.kind) ? [it] : [];
  if (!ms.length) return { why: g ? 'It has no members here.' : 'Only an object, a sound, a cube, a shape, an empty, a screen, a painting, a link card or a data network is saved as a prefab.' };
  const take = new Map();
  for (const m of ms) { take.set(m.id, m); if (m.kind === 'o') for (const x of cutsOn(m.id)) take.set(x.id, x); }
  const where = g ? 'the group' : 'the prefab', left = [];
  const seqs = [...STU.items.values()].filter(q => q.kind === 'q' && q.rec.ev.length);
  for (let more = true; more;) { more = false; for (const q of seqs) if (!take.has(q.id) && q.rec.ev.every(e => take.has(e.on))) { take.set(q.id, q); more = true; } }
  // (a sequence that also acts on items outside stays behind, said)
  for (const q of seqs) if (!take.has(q.id) && q.rec.ev.some(e => take.has(e.on))) { const e = q.rec.ev.find(f => !take.has(f.on)); left.push(PREF.OUT['q ev[].on'].say(q.rec.name, pfNameOf(e.on), where)); }
  const clean = m => { const r = JSON.parse(JSON.stringify(m.rec)); delete r.locked; delete r.trk; delete r.puppet; if (m.kind === 'v') delete r.play; return r; };
  let recs = [...take.values()].map(m => ({ id: m.id, kind: m.kind, rec: clean(m) }));
  if (g) { const r = clean(g); r.items = ms.map(m => m.id); recs.push({ id: g.id, kind: 'g', rec: r }); }
  // (the references out, by rule, until none is left: a record left out may leave others pointing out)
  for (let round = 0; round < 8; round++) {
    const ids = new Set(recs.map(x => x.id)), outs = PREF.refsOut(recs, ids, { names: pfNameOf, where });
    if (!outs.length) break;
    const gone = new Set();
    for (const o of outs) {
      left.push(o.say);
      const x = recs.find(r => r.id === o.id);
      if (o.left === 'record') { gone.add(o.id); continue; }
      if (o.left === 'field') {
        // (a sound that followed something outside sounds where it does now: as deleting what it followed leaves it)
        if (x.kind === 's' && o.field === 'on') { const S = STU.items.get(x.id); if (S) x.rec.p = soundPoint(S, _pfe).toArray().map(r3); }
        for (const f of o.drop) delete x.rec[f];
        continue;
      }
      pfDropEntry(x.rec, o.field, o.to);
    }
    if (gone.size) recs = recs.filter(x => !gone.has(x.id));
  }
  // (each record as norm keeps it: one it no longer takes is left out, said)
  recs = recs.filter(x => { const r = norm(x.kind, Object.assign({ id: x.id }, x.rec), x.id); if (!r) { left.push(`${x.rec.name || KIND_NAME[x.kind]} could not be kept`); return false; } x.rec = r; if (x.kind === 'v') delete x.rec.play; return true; });
  // (its frame: the pivot, its members' middles on the floor where they are placed, not where their motions draw them; its
  // box; the quarter turn that faces you)
  const meas = ms.flatMap(m => (m.kind === 's' && followOf(m) ? [m, followOf(m)] : [m]));
  const P = new THREE.Vector3(), B = new THREE.Box3();
  atPlaced(meas, () => { groupPivot(ms, P); groupBox(ms, B); });
  const pivot = [r3(P.x), 0, r3(P.z)], sz = B.isEmpty() ? [0, 0, 0] : [B.max.x - B.min.x, B.max.y - B.min.y, B.max.z - B.min.z].map(r3);
  const eye = pfEye(new THREE.Vector3()), front = PREF.quarterOf(eye.x - pivot[0], eye.z - pivot[2]);
  const files = PREF.files(recs).map(f => f.folder
    ? { path: f.path, folder: true, bytes: STU.files.filter(x => x.path.startsWith(f.path + '/')).reduce((s, x) => s + x.bytes, 0) }
    : { path: f.path, bytes: (STU.fileMap.get(f.path) || { bytes: 0 }).bytes });
  return { recs, left: [...new Set(left)], pivot, box: sz, front, files, name: (g || it).rec.name };
}
const pfNameOf = id => { const it = STU.items.get(id); return it ? it.rec.name : 'an item'; };
// an entry naming id taken out of the list at path ('show[]': the id itself; 'tex[].on', 'press.do[].on': the entries whose
// field names it), and what is left empty dropped as readLayout drops it
function pfDropEntry(rec, path, id) {
  const segs = path.split('.'), i = segs.findIndex(s => s.endsWith('[]'));
  if (i < 0) return;
  let o = rec;
  for (const s of segs.slice(0, i)) { o = o && o[s]; if (!o || typeof o !== 'object') return; }
  const k = segs[i].slice(0, -2), rest = segs.slice(i + 1), L = o[k];
  if (!Array.isArray(L)) return;
  const at = e => rest.reduce((v, s) => (v && typeof v === 'object' ? v[s] : undefined), e);
  o[k] = L.filter(e => (rest.length ? at(e) : e) !== id);
  if (segs[0] === 'press' && o === rec.press) { const p = pressBuild(rec.press, {}); if (p) rec.press = p; else delete rec.press; return; }
  if (!o[k].length && (k === 'tex' || k === 'plays')) delete o[k];
}
// the prefab's file: a layout.json's lists in the prefab's frame (its pivot the origin, the scene's axes), one item a line
// as the relay writes a layout (relay/scenes.mjs, layoutText)
function pfFile(C, name) {
  const recs = PREF.toFrame(C.recs, C.pivot), by = HOST.collab && HOST.collab.joined && HOST.collab.name;
  const o = { studio: 1, prefab: 1, name, saved: new Date().toISOString() };
  if (by) o.by = String(by).slice(0, 40);
  Object.assign(o, { from: STU.scene, front: C.front, box: C.box });
  for (const [k, ln] of LAYOUT_LISTS) { const L = recs.filter(x => x.kind === k).map(x => Object.assign({ id: x.id }, x.rec)); if (L.length) o[ln] = L; }
  o.files = C.files.map(f => (f.folder ? { path: f.path, folder: true, bytes: f.bytes } : { path: f.path, bytes: f.bytes }));
  const lines = Object.entries(o).map(([k, v]) => '  ' + JSON.stringify(k) + ': ' + (Array.isArray(v) && v.length && v.every(x => x && typeof x === 'object') ? '[\n' + v.map(x => '    ' + JSON.stringify(x)).join(',\n') + '\n  ]' : JSON.stringify(v)));
  return '{\n' + lines.join(',\n') + '\n}\n';
}

// -------------------------------------------------------------- saving --
// Save as prefab... (a group's card, an item's): on a page a field (its name filled in) and Save it; in a headset the
// shell's keypad, or without one its name as it is. A name taken: on a page Save it again replaces it; in a headset the
// name is numbered (nothing replaced unasked). Not an edit of the scene: no Undo step (as Save and Make pictures)
async function pfAsk(id) {
  const it = STU.items.get(id);
  if (!it || !pfCanSave() || PFB.keyAsk) return;
  PFB.say = null;
  if (!XR.on) {
    PFB.save = PFB.save && PFB.save.id === id ? null : { id, name: pfName(it.rec.name), ask: '', busy: false };
    if (PFB.save) later(() => { const i = $('#stuPrefabName'); if (i) { i.focus(); i.select(); } }, 50);
    dirty(true);
    return;
  }
  let name = pfName(it.rec.name);
  if (HOST.collab && HOST.collab.keypad) {
    PFB.keyAsk = true; dirty(true);
    try { name = await HOST.collab.keypad({ title: 'Save as prefab', hint: 'Its name on the Add pane\'s shelf', value: name, max: 60 }); } catch (e) { name = null; } finally { PFB.keyAsk = false; dirty(true); }
    if (GL.gone || typeof name !== 'string' || !pfName(name)) return;
  }
  await pfSave(id, name, 'number');
}
// how: 'ask' (a page: a name taken asks Save it again, which replaces it), 'replace', 'number' (a headset: Door 2)
async function pfSave(id, name, how) {
  const it = STU.items.get(id);
  name = pfName(name);
  if (!it || !name || !pfCanSave() || (PFB.save && PFB.save.busy)) return null;
  const C = pfCapture(it);
  if (C.why) { pfSay(id, 'Not saved: ' + C.why, 'red'); return null; }
  let path = pfPathOf(name), replace = how === 'replace';
  if (STU.fileMap.has(path) && !replace) {
    if (how === 'number') { for (let n = 2; n < 100 && STU.fileMap.has(path); n++) path = pfPathOf(name + ' ' + n); name = stem(path); }
    else if (PFB.save && PFB.save.ask === path) replace = true;
    else { if (PFB.save) PFB.save.ask = path; pfSay(id, `A prefab named ${stem(path)} is there: press Save it again to replace it.`, 'amber'); return null; }
  }
  const text = pfFile(C, stem(path));
  if (text.length > PF_MAX) { pfSay(id, `Not saved: as a prefab it would be ${mb(text.length)}, and a prefab is at most 1 MB (a painting or a recorded path in its record is the usual cause).`, 'red'); return null; }
  const scene = STU.scene, gen = STU.gen, n = C.recs.filter(x => x.kind !== 'g').length;
  if (PFB.save) PFB.save.busy = true;
  pfSay(id, `Saving ${stem(path)}...`, 'muted');
  try {
    const j = await upSend(fileApi(scene, path, replace), new Blob([text], { type: 'application/json' }));
    if (gen !== STU.gen) return null;
    const out = (j && j.path) || path;
    PFB.save = null;
    pfSay(id, `Saved as the prefab ${stem(out)} (${n} item${n === 1 ? '' : 's'}): under Add, Prefabs.`, 'green', C.left.length ? 'Left out: ' + C.left.join('; ') + '.' : '');
    sfxAct('ping', 'stage', 'centre', { gain: 0.6 });
    STUDIO.prefabSaved = { path: out, text, left: C.left.slice() };
    refreshFiles(new Set([out]));
    return out;
  } catch (e) {
    if (gen !== STU.gen) return null;
    if (PFB.save) { PFB.save.busy = false; if (e.status === 409) PFB.save.ask = path; }
    pfSay(id, e.dry ? 'Not saved: the bench\'s dry run writes nothing.' : e.status === 409 ? `A prefab named ${stem(path)} came meanwhile: press Save it again to replace it.` : 'Not saved: ' + (e.status === 401 ? AUTH_NOTE : e.status === 403 ? 'this relay writes nothing (--scenes-readonly).' : e.status === 413 ? 'it is bigger than this relay takes.' : e.message), e.status === 409 ? 'amber' : 'red');
    return null;
  } finally { dirty(true); }
}
// its rows on a card (a group's, an item's): Save as prefab... and, on a page, the field; what the last save said
function pfCardBlocks(it, B) {
  if (!pfCanSave()) return;
  const S = PFB.save && PFB.save.id === it.id ? PFB.save : null;
  B.push({ label: 'Prefab', row: [{ id: 'pfsave', label: PFB.keyAsk ? 'Naming it...' : XR.on ? 'Save as prefab...' : 'Save as prefab' + (S ? ' ▾' : '...'), act: 'pfsave', v: it.id, on: !!S || PFB.keyAsk, dis: PFB.keyAsk }] });
  if (S && !XR.on) B.push({ page: true, input: { id: 'stuPrefabName', value: S.name, ph: 'The prefab\'s name' }, row: [{ id: 'pfput', label: S.busy ? 'Saving...' : S.ask && S.ask === pfPathOf(S.name) ? 'Save it again: replace' : 'Save it', act: 'pfput', primary: true, dis: S.busy || !pfName(S.name), col: S.ask && S.ask === pfPathOf(S.name) ? 'red' : '' }] });
  if (PFB.say && PFB.say.id === it.id) { if (PFB.say.text) B.push({ p: PFB.say.text, c: PFB.say.c }); if (PFB.say.left) B.push({ p: PFB.say.left, c: 'amber' }); }
  else B.push({ p: (it.kind === 'g' ? 'Its members' : 'It') + ' kept as a prefab of this scene: placed again from Add, here or in another scene, each copy on its own.', c: 'faint' });
}

// ------------------------------------------------------------ the shelf --
// a prefab's file, read once (again when its time changed, 10 s after a failed read, at once when its link changed):
// { state, j, at, url }. Reads wait in a queue, PF_READS at a time, each given up after 30 s (first: a placing's, to the
// queue's front; force: read again whatever the cache holds). Another scene's read that fails (on R2 its signed link may
// have lapsed) sends for the list again, at most once a minute, so the next try takes a fresh link
function pfRead(scene, f, first, force) {
  const k = pfKey(scene, f.path), c = PFB.cache.get(k), here = scene === STU.scene;
  if (c && c.state === 'loading') { if (first && c.go) { const i = PFB.q.indexOf(c); if (i > 0) { PFB.q.splice(i, 1); PFB.q.unshift(c); } } return c; }
  if (!force && c && c.at === f.at && c.state !== 'bad') return c;
  const url = here ? fileUrl(f.path) : fromUrl(scene, f);
  if (!force && c && c.at === f.at && c.url === url && performance.now() - c.failAt < 10000) return c;
  const e = { state: 'loading', at: f.at, url, j: null, err: '', failAt: 0, p: null, go: null };
  PFB.cache.set(k, e);
  e.p = new Promise(res => {
    e.go = () => {
      e.go = null; PFB.reading++;
      // (a read that hangs gives its place in the queue up after 30 s: said as could not be read, tried again 10 s on)
      const ac = new AbortController(), t = later(() => ac.abort(), 30000);
      getJSON(url, { cache: 'no-cache', signal: ac.signal }).then(j => {
        if (!j || j.studio !== 1 || j.prefab !== 1) throw new Error('it is not a prefab (a layout with "prefab": 1)');
        Object.assign(e, { state: 'ok', j });
      }).catch(err => {
        Object.assign(e, { state: 'bad', err: err.message, status: err.status || 0, failAt: performance.now() });
        if (!here && Date.now() - PFB.othersAt > 60000) pfOthersStale();
      }).then(() => { unlater(t); PFB.reading--; pfPump(); pfRev(); res(e); });
    };
  });
  if (first) PFB.q.unshift(e); else PFB.q.push(e);
  pfPump();
  return e;
}
function pfPump() { while (PFB.reading < PF_READS && PFB.q.length) PFB.q.shift().go(); }
// (the shelf drawn again after reads: at once when the last is in, else at most every 300 ms, so a burst of cards is not a
// burst of panel redraws in a headset)
function pfRev() {
  const now = () => { PFB.revT = 0; PFB.rev++; dirty(); };
  if (!PFB.q.length && !PFB.reading) { unlater(PFB.revT); now(); }
  else if (!PFB.revT) PFB.revT = later(now, 300);
}
// what a card says of it: its name, its items, its size, its biggest object's model (its picture), its files
function pfInfo(scene, f) {
  const c = pfRead(scene, f), j = c.j, nm = j && typeof j.name === 'string' && pfName(j.name) ? pfName(j.name) : stem(f.path);
  if (!j) return { name: nm, state: c.state, err: c.err, n: 0, box: null, files: [], bytes: 0, pic: '', need: {} };
  const need = {};
  for (const [k, ln] of LAYOUT_LISTS) if (Array.isArray(j[ln]) && k !== 'n') need[k] = j[ln].length;
  const files = Array.isArray(j.files) ? j.files.filter(x => x && okFile(x.path)).map(x => ({ path: x.path, bytes: +x.bytes || 0, folder: !!x.folder })) : [];
  const size = p => (files.find(x => x.path === p) || { bytes: 0 }).bytes;
  const objs = Array.isArray(j.objects) ? j.objects.filter(o => o && typeof o.file === 'string').sort((a, b) => size(b.file) - size(a.file)) : [];
  const box = Array.isArray(j.box) && j.box.length === 3 && j.box.every(v => typeof v === 'number' && v >= 0) ? j.box : null;
  return { name: nm, state: c.state, err: c.err, n: Object.entries(need).reduce((s, [k, v]) => s + (k === 'g' ? 0 : v), 0), box, files, bytes: files.reduce((s, x) => s + x.bytes, 0), pic: objs.length ? objs[0].file : '', need };
}
// why it cannot be placed here now, from its counts ('' it can): the scene's limits
function pfRoomWhy(I) {
  const k = Object.keys(I.need).find(q => I.need[q] && countOf(q) + I.need[q] > LIMITS[q]);
  return k ? `No room for ${I.name}: a scene holds ${LIMITS[k]} ${KIND_PLURAL[k]} at most.` : '';
}
const pfSize = b => (b && b.some(v => v > 0) ? `${metres(b[0]).replace(/ m$/, '')} × ${metres(b[1]).replace(/ m$/, '')} × ${metres(b[2])}` : '');
// every other scene's prefabs (P2): GET /api/prefabs, again after the watch told one changed
// (again also when its signed links, on R2, are half their life old, as this scene's files are: linksOld, e7c_direct.js).
// A read that failed keeps the list it had and is tried again PF_RETRY on (the shelf drawn again then: a relay that
// restarted once never leaves the shelf without other scenes); a change the watch told while a read was on its way marks
// the list stale again when that read is in (its answer may predate the change)
function pfOthers(force) {
  if (SRC.kind !== 'relay' || !SRC.prefabs || PFB.othersBusy) return PFB.others || [];
  const old = PFB.others && SRC.linkTtl > 0 && PFB.others.some(x => x.url) && Date.now() - PFB.othersAt > SRC.linkTtl * 500;
  const retry = PFB.othersErr && Date.now() - PFB.othersErr >= PF_RETRY;
  if (PFB.others && PFB.othersAt && !old && !force && !retry) return PFB.others;
  const gen = ++PFB.othersGen;
  let ok = false;
  PFB.othersBusy = true; PFB.othersAgain = false;
  PFB.othersP = getJSON(`${SRC.base}/api/prefabs`).then(j => {
    if (gen !== PFB.othersGen) return;
    PFB.others = (j && Array.isArray(j.prefabs) ? j.prefabs : []).filter(x => x && okScene(x.scene) && listedScene({ name: x.scene }) && isPfPath(x.path))
      .map(x => ({ scene: x.scene, path: x.path, bytes: +x.bytes || 0, at: +x.at || 0, ...(typeof x.url === 'string' && /^https?:\/\//.test(x.url) ? { url: x.url } : {}) }));
    ok = true;
  }).catch(() => { if (gen === PFB.othersGen && !PFB.others) PFB.others = []; }).then(() => {
    if (gen !== PFB.othersGen) return;
    PFB.othersBusy = false; PFB.othersErr = ok ? 0 : Date.now();
    PFB.othersAt = PFB.othersAgain ? 0 : Date.now(); PFB.othersAgain = false;
    unlater(PFB.othersT); PFB.othersT = ok ? 0 : later(() => { PFB.othersT = 0; PFB.rev++; dirty(true); }, PF_RETRY);
    PFB.rev++; dirty(true);
  });
  return PFB.others || [];
}
// (the list read again now, and waited for: a placing whose read of another scene's prefab failed; a read already on its
// way when asked may predate that failure, so the list is read once more after it)
async function pfOthersFresh() {
  const was = PFB.othersBusy;
  pfOthers(true); if (PFB.othersP) await PFB.othersP;
  if (was) { pfOthers(true); if (PFB.othersP) await PFB.othersP; }
}
// (the watch: a prefab of another scene added, changed or gone; read again when the shelf is shown next, or once the read
// on its way is in)
function pfOthersStale() { PFB.othersAt = 0; if (PFB.othersBusy) PFB.othersAgain = true; if (PFB.others) PFB.others = PFB.others.slice(); PFB.rev++; }
// the Add pane's shelf (after Models): this scene's prefabs as cards, Manage prefabs... (Remove), then other scenes'
function pfAddBlocks(B) {
  const mine = STU.files.filter(f => f.kind === 'prefab'), full = [];
  const card = (scene, f) => {
    const I = pfInfo(scene, f), here = scene === STU.scene, why = I.state === 'ok' ? pfRoomWhy(I) : '', busy = PFB.busy === scene + '/' + f.path;
    if (why) full.push(why);
    const lack = here ? 0 : I.files.filter(x => !x.folder && !STU.fileMap.has(x.path)).reduce((s, x) => s + x.bytes, 0) + I.files.filter(x => x.folder && !STU.files.some(y => y.path.startsWith(x.path + '/'))).reduce((s, x) => s + x.bytes, 0);
    return { id: 'pfadd:' + scene + '/' + f.path, label: I.name, title: (here ? '' : scene + ': ') + f.path, act: 'pfadd', v: scene + '/' + f.path,
      pic: here && I.pic && STU.fileMap.has(I.pic) ? [I.pic] : undefined, kind: 'PREFAB',
      sub: busy ? 'placing...' : I.state === 'ok' ? `${I.n} item${I.n === 1 ? '' : 's'}` + (pfSize(I.box) ? ' · ' + pfSize(I.box) : '') : I.state === 'bad' ? 'could not be read' : 'reading...',
      sub2: here ? '' : `from ${scene}` + (lack ? ` · brings about ${mb(lack)}` : ''), warn: I.state === 'bad', dis: I.state !== 'ok' || !!why || !!PFB.busy };
  };
  B.push({ label: `Prefabs (${mine.length})`, grid: mine.map(f => card(STU.scene, f)) });
  if (!mine.length) B.push({ p: 'No prefabs in this scene yet: Save as prefab... on a group\'s card (or an item\'s) keeps one here.', c: 'faint' });
  // (other scenes', each under its name: P2; a relay that knows prefabs)
  if (SRC.kind === 'relay' && SRC.prefabs) {
    const others = pfOthers().filter(x => x.scene !== STU.scene), by = new Map();
    for (const x of others) { if (!by.has(x.scene)) by.set(x.scene, []); by.get(x.scene).push(x); }
    for (const [s, L] of [...by].sort((a, b) => (a[0] < b[0] ? -1 : 1))) B.push({ label: `Prefabs in ${s} (${L.length})`, grid: L.sort((a, b) => (a.path < b.path ? -1 : 1)).map(f => card(s, f)) });
    if (others.length) B.push({ p: 'A prefab of another scene brings the files it needs into this one first (the same file here is used; another one by that name stays, and the prefab\'s goes under from-<scene>/).', c: 'faint' });
  }
  if (PFB.note) B.push({ p: PFB.note, c: PFB.noteC });
  for (const w of [...new Set(full)]) B.push({ p: w, c: 'amber' });
  // Manage prefabs... (who may write to the scene): Remove, two presses; the relay keeps it in the scene's .trash/
  if (mine.length && canWrite() && SRC.prefabs) {
    B.push({ row: [{ id: 'pfman', label: PFB.open ? 'Manage prefabs ▾' : 'Manage prefabs...', act: 'pfman', on: PFB.open }] });
    if (PFB.open) {
      const asked = PFB.ask && performance.now() - PFB.askAt < 4000 ? PFB.ask : '';
      B.push({ list: mine.map(f => { const I = pfInfo(STU.scene, f), sv = I.state === 'ok' && Date.parse(PFB.cache.get(pfKey(STU.scene, f.path)).j.saved); return { id: 'pfdel:' + f.path, label: asked === f.path ? `Press again to remove ${I.name}` : `Remove ${I.name}`, sub: f.path + (sv ? ' · saved ' + new Date(sv).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''), act: 'pfdel', v: f.path, col: 'red', on: asked === f.path, dis: !!PFB.busy }; }) },
        { p: 'Remove takes it off the shelf of every scene; the relay keeps the file in the scene\'s hidden .trash/ folder. What was placed from it stays.', c: 'faint' });
    }
  }
}

// ------------------------------------------------------------- placing --
// a press on a card: the prefab read (readLayout: every record checked as a layout's), the scene's limits, its files
// brought in first when it is another scene's (only once its records fit: nothing is copied for a placing refused), fresh
// ids (every reference through PREF.remap), turned and moved to stand in front of you facing you (PREF.fromFrame), named
// as new items are, written in one change() (one Undo step) with a new group named after it (two members or more),
// selected. -> the group's id (or the one item's), '' when nothing was placed
const pfOther = (scene, path) => (PFB.others || []).find(x => x.scene === scene && x.path === path);
async function pfPlace(scene, path) {
  if (!editOn() || STU.listing !== 'ok' || PFB.busy) return '';
  const here = scene === STU.scene;
  let f = here ? STU.fileMap.get(path) : pfOther(scene, path);
  if (!f || (!here && (SRC.kind !== 'relay' || !canCopy()))) return '';
  const gen = STU.gen, tag = scene + '/' + path;
  PFB.busy = tag; PFB.note = `Reading ${stem(path)}...`; PFB.noteC = 'muted'; dirty(true);
  try {
    let c = pfRead(scene, f, true);
    if (c.state === 'loading') await c.p;
    if (gen !== STU.gen) return '';
    // (another scene's that failed: its link may have lapsed (R2) or the file changed: the list read again, then once more)
    if (c.state !== 'ok' && !here) {
      await pfOthersFresh();
      if (gen !== STU.gen) return '';
      f = pfOther(scene, path);
      if (!f) throw new Error(`${stem(path)} is no longer in ${scene}`);
      c = pfRead(scene, f, true, true);
      if (c.state === 'loading') await c.p;
      if (gen !== STU.gen) return '';
    }
    if (c.state !== 'ok') throw new Error(`${stem(path)} could not be read (${c.err})`);
    const j = c.j, name = pfName(j.name) || stem(path), L = readLayout(j);
    let recs = L.items.filter(x => x.kind !== 'n'), extra = [];
    if (L.bad) extra.push(`${L.bad} of its items could not be read (${badSay(L.why, 1)})`);
    if (L.items.length !== recs.length) extra.push('its networks are left out (a network is a game of its scene)');
    if (!recs.some(x => GROUP_KINDS.includes(x.kind))) throw new Error(`${name} holds nothing to place`);
    // (the scene's limits first, so that a placing refused copies nothing)
    const why = pfFitWhy(recs, name);
    if (why) throw Object.assign(new Error(why), { full: true });
    // (another scene's: its files brought in, each where this scene has the same, else beside, else under from-<scene>/;
    // the limits once more when paths changed, the records' size with them: what came stays, and is said)
    if (!here) {
      const R = await pfBring(scene, recs, gen);
      if (!R || gen !== STU.gen) return '';
      recs = PREF.refile(recs, R.map);
      extra = extra.concat(R.words);
      const why2 = R.map.size ? pfFitWhy(recs, name) : '';
      if (why2) throw Object.assign(new Error(why2 + (R.copied ? ` The ${R.copied === 1 ? 'file' : R.copied + ' files'} copied from ${scene} stay in this scene.` : '')), { full: true });
    }
    // (where: in front of you as far as half its depth beyond 1.5 m, facing you by quarter turns)
    const front = [0, 1, 2, 3].includes(j.front) ? j.front : 0, box = Array.isArray(j.box) ? j.box : [0, 0, 0];
    const deep = (front % 2 ? +box[0] : +box[2]) || 0, at = frontAt(1.5 + Math.min(5, deep / 2)), eye = pfEye(new THREE.Vector3());
    const k = PREF.turnFor(front, eye.x - at[0], eye.z - at[1]);
    // (a sound's own recorded path kept as a file is in the scene's axes: turned into a new file first)
    if (k) for (const x of recs) if (x.kind === 's' && x.rec.path && x.rec.path.src) {
      x.rec.path = await pathFileTurned({ rec: { name: x.rec.name } }, x.rec.path, [0, Math.sin(k * Math.PI / 4), 0, Math.cos(k * Math.PI / 4)]);
      if (gen !== STU.gen) return '';
    }
    const id = pfPut(recs, name, [at[0], 0, at[1]], k);
    if (!id) throw new Error('it could not be placed');
    const n = recs.filter(x => x.kind !== 'g').length;
    PFB.note = `Placed ${name} (${n} item${n === 1 ? '' : 's'}) in front of you, selected.` + (extra.length ? ' ' + extra.join('; ') + '.' : '');
    PFB.noteC = extra.length ? 'amber' : 'green';
    STUDIO.prefabPlaced = { id, k, at: [at[0], 0, at[1]], words: PFB.note };
    return id;
  } catch (e) {
    if (gen !== STU.gen) return '';
    PFB.note = (e.full ? '' : 'Not placed: ') + (e.dry ? 'the bench\'s dry run writes nothing.' : e.status === 401 ? AUTH_NOTE : e.message);
    PFB.noteC = e.full ? 'amber' : 'red';
    return '';
  } finally { if (PFB.busy === tag) PFB.busy = ''; dirty(true); }
}
// why these records cannot be placed here now ('' they can): the scene's limits, its recorded paths' keys and its
// paintings' points, its sequences' events
function pfFitWhy(recs, name) {
  const need = {};
  for (const x of recs) need[x.kind] = (need[x.kind] || 0) + 1;
  const k = Object.keys(need).find(q => countOf(q) + need[q] > LIMITS[q]);
  if (k) return `No room for ${name}: a scene holds ${LIMITS[k]} ${KIND_PLURAL[k]} at most.`;
  const evs = recs.reduce((s, x) => s + (x.kind === 'q' ? x.rec.ev.length : 0), 0);
  if (evs && [...STU.items.values()].reduce((s, q) => s + (q.kind === 'q' ? q.rec.ev.length : 0), 0) + evs > SEQ_EV_SCENE) return `No room for ${name}: a scene's sequences hold ${fmt(SEQ_EV_SCENE)} events at most.`;
  const R = recs.map(x => x.rec);
  return paintCopyWhy(R) || pathCopyWhy(R);
}
// the records written: fresh ids, turned by k quarters about the frame's origin and moved to at, named as new items are, a
// group named after the prefab; one change(), selected. -> the group's id, the one item's, or ''
function pfPut(recs, name, at, k) {
  const used = new Set(), fresh = () => { let id; do id = newId(); while (used.has(id)); used.add(id); return id; }, map = new Map();
  for (const x of recs) map.set(x.id, fresh());
  const placed = PREF.fromFrame(PREF.remap(recs, map), at, k);
  const order = LAYOUT_LISTS.map(([q]) => q).filter(q => q !== 'g').concat(['g']);
  const base = n => String(n || '').replace(/ \d+$/, '');
  let gid = '', one = '';
  change(() => {
    for (const q of order) for (const x of placed) {
      if (x.kind !== q) continue;
      const r = Object.assign({}, x.rec, { name: q === 'g' ? nameFor(name) : nameFor(base(x.rec.name) || KIND_NAME[q]), locked: undefined });
      if (q !== 'x' && q !== 'g' && q !== 'q') { r.trk = undefined; r.puppet = undefined; }
      const nr = norm(q, r, x.id);
      if (!nr) continue;
      putItem(x.id, q, q === 'g' || q === 'x' || q === 'q' ? nr : streamFit(nr));
      if (q === 'g') gid = x.id; else if (GROUP_KINDS.includes(q) && !one) one = x.id;
      const it = STU.items.get(x.id);
      if (it && q === 'o') it.pfSlow = true;   // (its model cloned at most PF_TURN a frame: itemsStep)
    }
    // (a group of two members or more: one the prefab held, else a new one)
    const ms = placed.filter(x => GROUP_KINDS.includes(x.kind) && STU.items.has(x.id)).map(x => x.id);
    if (!gid && ms.length >= 2 && countOf('g') < LIMITS.g) { gid = fresh(); putItem(gid, 'g', norm('g', { name: nameFor(name), items: ms }, gid)); }
  });
  const sel = gid || one;
  if (sel) { select(sel); sfxAct('place', 'world', null); }
  return sel;
}
// may this object's model be cloned this frame (a placed prefab's: PF_TURN a frame, counted by the frame's number, ROOT.f,
// e2_scene.js; f: the tests' own)
function pfTurn(it, f = ROOT.f) {
  if (!it.pfSlow) return true;
  if (PFB.turnAt !== f) { PFB.turnAt = f; PFB.turnN = 0; }
  if (PFB.turnN >= PF_TURN) return false;
  PFB.turnN++; it.pfSlow = false;
  return true;
}

// ------------------------------------------------------- another scene's --
// the files a prefab of another scene names, brought into this one before it is placed: each file with what it brings (a
// glTF's .bin, an FBX's or OBJ's pictures and MTL: copySet), a data network's folder with every file under it. A set whose
// files this scene lacks or has the same of (by their content's sum) is copied to the same paths (the same ones used as
// they are); a set with a file by one of its names that holds something else goes under from-<scene>/ (originals:
// originals/from-<scene>/; a recording or a painting, which keep to their folders: numbered there), from-<scene> 2/ when
// that too is taken. -> { map (old path -> new), words } or null (said on the pane)
async function pfBring(from, recs, gen) {
  const scene = STU.scene, need = PREF.files(recs);
  if (!need.length) return { map: new Map(), words: [] };
  PFB.note = `Reading what ${from} has...`; dirty(true);
  const FJ = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(from)}`), ff = filesOf(FJ && FJ.files);
  if (gen !== STU.gen) return null;
  const sets = [], lost = [];
  for (const n of need) {
    if (n.folder) { const L = ff.filter(f => f.path.startsWith(n.path + '/') && f.kind !== 'preview').map(f => f.path); if (L.length) sets.push({ main: n.path, folder: true, list: L }); else lost.push(n.path); continue; }
    const f = ff.find(x => x.path === n.path);
    if (!f) { lost.push(n.path); continue; }
    const S = await copySet(from, f, ff);
    if (gen !== STU.gen) return null;
    sets.push({ main: n.path, folder: false, list: [n.path].concat(S.deps) });
  }
  // (the content sums of these paths, both scenes': ?sums=1&path=..., a few at a time)
  const sums = async (name, paths) => {
    const out = new Map();
    for (let i = 0; i < paths.length; i += 30) {
      const q = paths.slice(i, i + 30).map(p => 'path=' + encodeURIComponent(p)).join('&'), J = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(name)}?sums=1&${q}`);
      for (const x of (J && J.files) || []) if (x && paths.includes(x.path)) out.set(x.path, x.sha256 || x.md5 || '');
    }
    return out;
  };
  const all = [...new Set(sets.flatMap(s => s.list))], theirs = await sums(from, all);
  if (gen !== STU.gen) return null;
  const pre = i => safeSeg('from-' + from + (i > 1 ? ' ' + i : ''));
  const under = (p, i) => {
    if (i === 0) return p;
    if (/^(recordings|paintings)\//.test(p)) return '';   // (numbered in their folder, below)
    const q = /^originals\//i.test(p) ? 'originals/' + pre(i) + '/' + p.slice(10) : pre(i) + '/' + p;
    return q.split('/').length <= 5 && q.length <= 200 ? q : '';
  };
  const map = new Map(), copy = [], words = [];
  let moved = 0;
  for (const S of sets) {
    let chose = null;
    for (let i = 0; i < 6 && !chose; i++) {
      const to = S.list.map(p => under(p, i));
      if (to.some(q => !q)) continue;
      const mine = await sums(scene, to.filter(q => STU.fileMap.has(q)));
      if (gen !== STU.gen) return null;
      if (to.every((q, j) => !STU.fileMap.has(q) || (mine.get(q) && mine.get(q) === theirs.get(S.list[j])))) chose = to;
    }
    // (a recording or a painting, or a set too deep for a folder of its own: each file under a new name of its folder; a
    // data network's folder cannot be so)
    if (!chose && S.folder) throw new Error(`the folder ${S.main} could not be brought from ${from}: this scene has another by that name, and from-${from}/ would be too deep`);
    if (!chose) chose = S.list.map(p => freeName(p, q => STU.fileMap.has(q) || copy.some(c => c.to === q)));
    if (chose[0] !== S.list[0]) moved++;
    S.list.forEach((p, j) => { if (!STU.fileMap.has(chose[j]) && !copy.some(c => c.to === chose[j])) copy.push({ from: p, to: chose[j] }); });
    map.set(S.main, S.folder ? chose[0].slice(0, chose[0].length - (S.list[0].length - S.main.length)) : chose[0]);
  }
  for (const [i, c] of copy.entries()) {
    PFB.note = `Copying ${i + 1} of ${copy.length} files from ${from} (${baseName(c.from)})...`; dirty(true);
    try { await copyOne(scene, from, c.from, c.to); } catch (e) { if (e.status !== 409) throw new Error(`${baseName(c.from)} could not be copied from ${from} (${e.status === 403 ? 'this relay writes nothing' : e.status === 413 ? 'bigger than this relay takes' : e.message}); the files that came stay`); }
    if (gen !== STU.gen) return null;
    // (a model's picture for the Add pane, beside it when the other scene has one; never a reason the copy fails)
    if (ff.some(x => x.path === pvPath(c.from)) && pvFits(pvPath(c.to))) { try { await copyOne(scene, from, pvPath(c.from), pvPath(c.to), true); } catch (e) { /* Make pictures makes it again */ } }
  }
  if (copy.length) { await refreshFiles(new Set()); if (gen !== STU.gen) return null; }
  for (const [a, b] of [...map]) if (a === b) map.delete(a);
  if (copy.length) words.push(`${copy.length} file${copy.length === 1 ? '' : 's'} copied from ${from}`);
  if (moved) words.push(`${moved === 1 ? 'one' : moved} under from-${from}/, this scene having others by ${moved === 1 ? 'its name' : 'their names'}`);
  if (lost.length) words.push(`${from} lacks ${lost.slice(0, 3).join(', ')}${lost.length > 3 ? '...' : ''}`);
  STUDIO.prefabBrought = { map: Object.fromEntries(map), copied: copy.map(c => c.to), lost };
  return { map, words, copied: copy.length };
}

// -------------------------------------------------------------- removing --
// Remove (Manage prefabs..., two presses): POST .../remove, the relay moves it into the scene's .trash/
async function pfRemove(path) {
  if (!canWrite() || !SRC.prefabs || !isPfPath(path) || !STU.fileMap.has(path) || PFB.busy) return false;
  const now = performance.now();
  if (PFB.ask !== path || now - PFB.askAt > 4000) { PFB.ask = path; PFB.askAt = now; dirty(true); later(() => dirty(true), 4100); return false; }
  PFB.ask = ''; PFB.busy = 'remove:' + path;
  const gen = STU.gen, scene = STU.scene;
  try {
    await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(scene)}/remove`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path }) });
    if (gen !== STU.gen) return false;
    PFB.note = `Removed ${stem(path)} (kept in the scene's .trash/ folder on the relay).`; PFB.noteC = 'green';
    await refreshFiles(new Set([path]));
    return true;
  } catch (e) {
    if (gen === STU.gen) { PFB.note = 'Not removed: ' + (e.dry ? 'the bench\'s dry run writes nothing.' : e.status === 401 ? AUTH_NOTE : e.status === 403 ? 'this relay writes nothing (--scenes-readonly).' : e.message); PFB.noteC = 'red'; }
    return false;
  } finally { if (PFB.busy === 'remove:' + path) PFB.busy = ''; dirty(true); }
}

// ---------------------------------------------------------------- acts --
const PF_ACT = {
  pfsave: v => pfAsk(v),
  pfput: () => { if (PFB.save) pfSave(PFB.save.id, PFB.save.name, 'ask'); },
  pfadd: v => { const i = String(v).indexOf('/'); if (i > 0) pfPlace(v.slice(0, i), v.slice(i + 1)); },
  pfman: () => { PFB.open = !PFB.open; PFB.ask = ''; },
  pfdel: v => pfRemove(v),
};
// (a page's field: the name typed)
function pfInput(v) { if (PFB.save) { PFB.save.name = v; const b = $('#explore [data-act="pfput"]'); if (b) b.disabled = PFB.save.busy || !pfName(v); } }
// the tests' (STUDIO.prefab): the shelf as it stands, a capture, a save, a placing and a removing
const PF_API = {
  state: () => ({ busy: PFB.busy, note: PFB.note, noteC: PFB.noteC, say: PFB.say, save: PFB.save, open: PFB.open, ask: PFB.ask, canSave: pfCanSave(),
    mine: STU.files.filter(f => f.kind === 'prefab').map(f => Object.assign({ path: f.path }, pfInfo(STU.scene, f))),
    others: (PFB.others || []).map(f => ({ scene: f.scene, path: f.path, bytes: f.bytes })) }),
  capture: id => { const it = STU.items.get(id), C = it ? pfCapture(it) : { why: 'no such item' }; return C.why ? C : { recs: C.recs, left: C.left, pivot: C.pivot, box: C.box, front: C.front, files: C.files, text: pfFile(C, C.name) }; },
  save: (id, name, how) => pfSave(id, name, how || 'ask'),
  place: (path, scene) => pfPlace(scene || STU.scene, path),
  remove: path => pfRemove(path),
  others: () => { PFB.othersAt = 0; return pfOthers(); },
};
