// stories set HOST.session when they start or take over a headset session; the sound system, the anchor and the
// shared room (shared.js) listen to it
(function () {
  let s = null;
  // (developer mode's card on the page closes as a session starts, as Later: the headset menu has its own page)
  Object.defineProperty(HOST, 'session', { get: () => s, set(v) { s = v; HOST.xr.watch(v); HOST.audio.watch(v); HOST.anchor.watch(v); if (HOST.room) HOST.room.watch(v); if (HOST.focus) HOST.focus.check(); if (v && HOST.dev) HOST.dev.close(); if (v && HOST.mods) HOST.mods.xr(); if (!v && HOST.live && HOST.live.xrOff) HOST.live.xrOff(); }, enumerable: true });
})();
// --------------------------------------------------------------- anchored placement --
// Anchored mode (the Anchor button on the headset Stories screen, or #anchor=on / #anchor=off in a
// link; remembered on this device): the scenes and panels stay at one spot in the real room, for
// every story. The stories hang the Stories screen, the story panel and the scene's placement point
// on one frame (their rig); while anchored, that frame follows a WebXR anchor, which keeps its place
// when the headset recentres or is taken off and put on again, and whose persistent handle brings it
// back after leaving VR or reloading (Meta Quest Browser: at most 8 per site, none in private
// browsing, gone when the site's data is cleared). Where the scene and the panel sit in the frame is
// saved with it. While anchored the grip moves nothing; Place again puts everything in front of you
// and anchors it there. Without anchors the place still holds until you leave the headset view.
HOST.anchor = (function () {
  // at its station in a shared room with an aligned room frame (shared.js), a story is placed there
  const room = () => !!(HOST.room && HOST.room.placing());
  // gen counts placements: a request (restore, create) still running when the place is dropped, placed
  // again or the session changes finds a newer gen when it settles, and throws its result away
  const N = { on: false, uuid: '', old: [], off: null, s: 1, pp: null, pr: 0, q: null, pq: null, session: null, anchor: null, want: '', busy: false,
    gen: 0, placed: false, restored: false, kind: '', note: '', last: null, since: 0, wait: 8000 };
  // the scene's turn and the panel's rotation (free moving) as [x, y, z, w]: from a story's xrPose (quaternions) or a
  // save (arrays); none (older saves, or nothing turned): null
  const quat = q => { const a = !q ? null : Array.isArray(q) ? q.slice(0, 4) : [q.x, q.y, q.z, q.w]; return a && a.length === 4 && a.every(Number.isFinite) ? a : null; };
  // (anchored placement: the one setting the room's reset never reaches, with the copy of three.js; xrPlace, where the
  // scene was placed, is remembered, no setting)
  HOST.settings.def({ key: 'anchor', store: 'xrAnchor', def: false, kind: 'bool', on: '1', off: '0', link: 'anchor', get: () => N.on, set: v => HOST.anchor.set(v) });
  N.on = HOST.settings.load('anchor');
  try {
    const s = JSON.parse(HOST.settings.raw('xrPlace') || 'null');
    if (s) Object.assign(N, { uuid: s.uuid || '', old: s.old || [], off: s.off || null, s: +s.s || 1, pp: s.pp || null, pr: +s.pr || 0, q: quat(s.q), pq: quat(s.pq) });
  } catch (e) { /* storage blocked */ }
  function store() {
    HOST.settings.save('anchor', N.on);
    HOST.settings.put('xrPlace', JSON.stringify({ uuid: N.uuid, old: N.old, off: N.off, s: N.s, pp: N.pp, pr: N.pr, q: N.q, pq: N.pq }));
  }
  // a saved handle we no longer need: delete it now, or at the start of the next headset session
  function forget(u) {
    if (!u) return;
    const s = N.session;
    if (s && s.deletePersistentAnchor) s.deletePersistentAnchor(u).catch(() => {});
    else { N.old.push(u); store(); }
  }
  function release(a) { try { a.delete(); } catch (e) { /* already gone */ } }
  function drop() {
    N.gen++; N.busy = false;
    if (N.anchor) release(N.anchor);
    N.anchor = null; N.last = null; N.placed = false; N.restored = false; N.kind = '';
    forget(N.uuid); N.uuid = '';
  }
  // the saved place cannot be found (yet): hold things where they are and keep the saved place for next time
  function lost() {
    N.placed = true; N.kind = 'session';
    N.note = 'The saved place was not found here. Place again to anchor everything where it is now.';
  }
  // the headset session started, was taken over by the next story (the same session) or ended
  function watch(s) {
    if (s === N.session) return;
    N.gen++;
    Object.assign(N, { session: s, anchor: null, last: null, placed: false, restored: false, busy: false, want: '', kind: '', note: '' });
    if (s && s.deletePersistentAnchor) for (const u of N.old.splice(0)) s.deletePersistentAnchor(u).catch(() => {});
    N.tidied = s ? tidy() : null;
    store();
    if (s && N.on) N.want = N.uuid ? 'restore' : 'create';
  }
  // handles nobody here knows any more (older versions, or lost on the way) take the browser's few slots (a new
  // one is refused with "Maximum number of anchors reached" when they are full): all but the placement's and the
  // room's go. The answer says what happened, for the room's log: { listed, deleted, failed: [reasons], left }
  function tidy() {
    const s = N.session;
    let all = null;
    try { all = s && s.persistentAnchors; } catch (e) { /* not here */ }
    if (!all || !s.deletePersistentAnchor || typeof all[Symbol.iterator] !== 'function') return Promise.resolve(null);
    const keep = new Set([N.uuid, ...(HOST.room && HOST.room.handles ? HOST.room.handles() : [])].filter(Boolean));
    const gone = [...all].filter(u => !keep.has(u));
    const del = u => { try { return Promise.resolve(s.deletePersistentAnchor(u)); } catch (e) { return Promise.reject(e); } };
    return Promise.all(gone.map(u => del(u).then(() => '', e => (e && (e.name + ': ' + e.message)) || 'refused'))).then(rs => {
      let left = null;
      try { left = [...s.persistentAnchors].length; } catch (e) { /* not here */ }
      return { listed: [...all].length, kept: keep.size, deleted: rs.filter(r => !r).length, failed: rs.filter(Boolean).slice(0, 3), left };
    });
  }
  function restore() {
    const s = N.session, g = N.gen;
    if (!s.restorePersistentAnchor) { N.want = 'create'; return; }
    N.busy = true; N.since = performance.now();
    let pr;
    try { pr = s.restorePersistentAnchor(N.uuid); } catch (e) { pr = Promise.reject(e); }
    Promise.resolve(pr).then(a => {
      if (!a) throw new Error('no anchor');
      if (g !== N.gen) { release(a); return; }
      N.anchor = a; N.restored = true; N.kind = 'restoring'; // it counts once the headset finds it in the room (frame)
    }).catch(() => { if (g === N.gen) lost(); })
      .finally(() => { if (g === N.gen) N.busy = false; });
  }
  // anchor the frame where it is now, with the scene and the panel where they are in it
  function create(f, ref) {
    const s = N.session, g = N.gen;
    let P = null;
    // (v268: no story but the shell's own Stories screen, HOST.home: its frame's place, the panel and scene at a story's defaults)
    try { P = (HOST.cur && typeof HOST.cur.xrPose === 'function' ? HOST.cur.xrPose() : null) || (!HOST.cur && HOST.home && HOST.home.mode === 'bare' && typeof HOST.home.xrPose === 'function' ? HOST.home.xrPose() : null); } catch (e) { HOST.storyFault('xrPose', e); }
    if (!P) { N.want = 'create'; return; }
    N.off = P.off.toArray(); N.s = +P.s || 1; N.pp = P.pp.toArray(); N.pr = P.pr; N.q = quat(P.rot); N.pq = quat(P.pq); N.placed = true; N.kind = 'session'; N.note = '';
    store();
    if (typeof f.createAnchor !== 'function' || typeof XRRigidTransform === 'undefined') return;
    N.busy = true;
    let pr;
    try {
      pr = f.createAnchor(new XRRigidTransform({ x: P.rp.x, y: P.rp.y, z: P.rp.z }, { x: P.rq.x, y: P.rq.y, z: P.rq.z, w: P.rq.w }), ref);
    } catch (e) { pr = Promise.reject(e); }
    Promise.resolve(pr).then(a => {
      if (!a) throw new Error('no anchor');
      if (g !== N.gen) { release(a); return; }
      N.anchor = a; N.kind = 'room';
      if (!a.requestPersistentHandle) return;
      return a.requestPersistentHandle().then(u => {
        if (g !== N.gen || N.session !== s) { forget(u); return; }
        if (N.uuid && N.uuid !== u) forget(N.uuid);
        N.uuid = u; N.kind = 'saved'; store();
      }, () => { /* private browsing: anchored until the headset view ends */ });
    }).catch(() => { /* no anchors in this session: the place holds until the headset view ends */ })
      .finally(() => { if (g === N.gen) N.busy = false; });
  }
  return {
    get on() { return N.on; },
    // switched on, it anchors where things are now; off, it forgets the place (things stay put, but can move again)
    set(on) {
      on = !!on;
      if (on === N.on) return;
      N.on = on; N.note = '';
      if (on) N.want = N.session ? 'create' : '';
      else { N.want = ''; drop(); }
      store();
    },
    // Place again: forget the place; the story puts everything in front of you, then it is anchored there
    again() {
      if (!N.on || N.pause) return;
      drop(); N.off = N.pp = N.q = N.pq = null; N.s = 1; N.pr = 0; N.note = ''; store();
      N.want = 'create';
    },
    // while true, a story must not re-place anything (headset taken off, recentring); also while it stands at
    // its station in a shared room (shared.js)
    held: () => (N.on && N.placed && !N.pause) || room(),
    // while true, the grip moves nothing: anchored; in a shared room away from its station or while this station's
    // story is locked (Lock this story; the circles lock never locks the scene or panel; at its station what the grip
    // moves goes out to the room, alike for everyone: shared.js), or the room's story lock holds for what kind names
    // ('panel' the panel, any other the scene: HOST.room.gripLocked(kind); no kind: either lock counts, so a story's grip
    // always names what it moves); the
    // shell's own things (kind 'shell': its panel, previews, marks) never move the scene behind them (the grip on a
    // station's preview moves that station)
    locked: kind => kind === 'shell' || (HOST.room && HOST.room.inRoom && HOST.room.inRoom() ? HOST.room.gripLocked(kind) : N.on),
    // the arrangement saved with the place: { off, s, pp, pr, q, pq } in the frame, or null (at a station: as the room
    // has it). q: the scene's turn, pq: the panel's rotation, [x, y, z, w] or null (none saved, or free moving off:
    // no turn, the panel upright at pr)
    saved() {
      if (room()) return HOST.room.saved();
      if (!N.on || !N.off || !N.pp || N.pause === true) return null;
      const fr = HOST.xr.free();
      return { off: N.off, s: N.s, pp: N.pp, pr: N.pr, q: fr ? N.q : null, pq: fr ? N.pq : null };
    },
    // once a frame from a story's headset loop, once the headset has a pose: the frame's pose in the room ({ p, yaw }), or null.
    // In a shared room with an aligned frame it is the story's station: its spot at eye height, facing its way.
    frame(f, ref) {
      const st = HOST.room && HOST.room.place(f);
      if (st) return st;
      if (!N.on || !N.session || !f || !ref || N.pause) return null;
      if (N.want && !N.busy) { const w = N.want; N.want = ''; if (w === 'restore') restore(); else create(f, ref); }
      if (!N.anchor) return null;
      const p = f.trackedAnchors && !f.trackedAnchors.has(N.anchor) ? null : f.getPose(N.anchor.anchorSpace, ref);
      if (!p) {
        // not found yet, or tracking lost: stay put; a saved place still not found after a while is reported
        if (N.kind === 'restoring' && performance.now() - N.since > N.wait) lost();
        return N.last;
      }
      if (N.restored && N.kind !== 'saved') { N.placed = true; N.kind = 'saved'; N.note = ''; }
      const t = p.transform.position, q = p.transform.orientation;
      // upright: only the anchor's turn about the vertical counts
      N.last = { p: [t.x, t.y, t.z], yaw: Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) };
      return N.last;
    },
    // lent to the headset bench (bench.js, v233: its fixed view carries the room, so an anchor's place would fight it):
    // true, the place is kept but holds nothing (held() false, frame() null, saved() null, Place again does nothing);
    // 'saved', the same but saved() answers (the job's last recentre, in front of the real head as a session starts);
    // false, as before. Nothing is dropped or stored: the switch and the saved place stay the owner's
    pause(v) { N.pause = v === true || v === 'saved' ? v : false; },
    paused: () => N.pause || false,
    // the shared room's anchor at mark A (shared.js), in the same budget of saved anchors per site: made at
    // pose p, q in space, its handle saved; the handle it replaces (old) is deleted
    keep(f, space, p, q, old) {
      const s = N.session;
      if (!s || !f || typeof f.createAnchor !== 'function' || typeof XRRigidTransform === 'undefined') return Promise.reject(new Error('no anchors here'));
      let pr;
      try { pr = f.createAnchor(new XRRigidTransform({ x: p.x, y: p.y, z: p.z }, { x: q.x, y: q.y, z: q.z, w: q.w }), space); } catch (e) { pr = Promise.reject(e); }
      return Promise.resolve(pr).then(a => {
        if (!a) throw new Error('no anchor');
        if (!a.requestPersistentHandle) return { anchor: a, uuid: '', err: 'no persistent handles here' };
        return a.requestPersistentHandle().then(u => {
          if (N.session !== s) { forget(u); return { anchor: a, uuid: '' }; }
          if (old && old !== u) forget(old);
          return { anchor: a, uuid: u };
        }, e => ({ anchor: a, uuid: '', err: (e && (e.name + ': ' + e.message)) || 'refused' }));   // (why, for the room's log)
      });
    },
    // a handle asked again for an anchor made earlier (its first request was refused: the store was full)
    handle(a) {
      const s = N.session;
      if (!s || !a || !a.requestPersistentHandle) return Promise.resolve({ uuid: '', err: 'no persistent handles here' });
      let pr;
      try { pr = a.requestPersistentHandle(); } catch (e) { pr = Promise.reject(e); }
      return Promise.resolve(pr).then(u => { if (N.session !== s) { forget(u); return { uuid: '' }; } return { uuid: u }; },
        e => ({ uuid: '', err: (e && (e.name + ': ' + e.message)) || 'refused' }));
    },
    // a saved handle no longer wanted (Forget calibration): deleted now, or at the start of the next session
    drop(u) { forget(u); },
    // the tidy-up of saved anchors at this session's start (a promise of its report), and one now
    tidied: () => N.tidied || Promise.resolve(null),
    tidy: () => (N.session ? tidy() : Promise.resolve(null)),
    // a saved anchor back by its handle (rejects when this session cannot restore it)
    find(u) {
      const s = N.session;
      if (!s || !s.restorePersistentAnchor || !u) return Promise.reject(new Error('no saved anchors here'));
      let pr;
      try { pr = s.restorePersistentAnchor(u); } catch (e) { pr = Promise.reject(e); }
      return Promise.resolve(pr).then(a => { if (!a) throw new Error('no anchor'); return a; });
    },
    // one line for the Stories screen in the headset
    status() {
      if (!N.on) return '';
      if (N.note) return N.note;
      if (!N.session) return 'Anchored: the scenes stay at one spot in the room.';
      if (N.kind === 'restoring' || (N.busy && !N.placed)) return 'Finding the saved place in the room...';
      if (N.busy || !N.placed) return 'Anchoring...';
      return {
        saved: 'Anchored in the room: everything stays here, also after you leave VR or reload. Place again to move it.',
        room: 'Anchored in the room until you leave VR (this browser cannot keep it longer). Place again to move it.',
        session: 'This headset gives no room anchors here: the place holds until you leave VR. Place again to move it.',
      }[N.kind] || '';
    },
    watch, state: () => N,
  };
})();
