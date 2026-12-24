// ------------------------------------------------------------- moving with the sticks in VR --
// (the owner, 8 November 2026: "Add Movement in vr mode, maybe with sticks, switchable by double pressing a stick?";
// 9 November 2026, after trying it: "should also work in shared rooms everywhere when the user is in vr and not in the
// same room")
// This headset's own, never a room's and never in a story's state: walk() / setWalk(on), kept as xrWalk, off by default,
// #walk=on|off in a link, the left stick clicked twice (shared.js, sticks) or the menu's Settings row. walking() is true while it
// applies now: a VR session (in AR you walk for real), not in a shared room's real room with the others (the room's frame
// and the others' view of you need where you really stand there) and with a story on show that does not move you itself
// (a page that walks you with its own sticks says ownSticks: true in its returned object); walkWhy() says why not ('ar',
// 'room', 'own', 'none': no XRRigidTransform, '' it applies; 'session' outside one). In a shared room (v128) it applies to
// a headset elsewhere (HOST.collab.here() false: VR answered "Somewhere else", or not answered yet): its room is its own
// floor, made from where three.js has its head as it joined (shared.js, ownFrame), so the room stays put in three.js's
// space while the sticks move the head through it, and the others see you move (your presence, the circles you walk
// into, the sound zone all follow the head three.js has). It is 'room' for a headset in the room with the others (AR,
// or VR answered "In this room") and in a room on this device alone (C.local, where here() is true by design: its
// circles stand on this headset's real floor, and the room goes to a relay as soon as one answers, where the others
// line up with that floor). An older shared.js without here(): any room, as before. A page that switches its sticks with
// this setting says so with sticks in its returned object ({ say(on), note }; the studio, v125: its own sticks while it is
// off, moving you while it is on): it moves you itself while the setting applies (walkSelf()), by these numbers, also in a shared room (its scene
// moves, as its own stick walk does, so the others see you where you really stand), so the shell's travel stays as it is
// meanwhile; say(on) gives the double click's notice and note the menu row's line in the page's words. The left stick
// moves you along the floor where your head faces (1.5 m/s at full push, a dead zone of 0.2, the rate the push's square
// past it); the right stick turns you about your head: smoothly (v202, the default: up to 90 degrees a second at full
// push, a dead zone of 0.15, the rate the push's square past it; Turn: smooth, HOST.xr.turn(), xrTurn in localStorage,
// this headset's own) or 30 degrees on a flick (Turn: steps, as until v202: again once it is back under 0.3). A
// controller whose grip is held keeps its stick for the story (a carried scene's reach) and moves you not at all
// meanwhile. three.js r128 has no setReferenceSpace, so on every frame of the
// session the shell answers three.js's questions in its reference space from one offset by the travel (getViewerPose,
// getPose of an input source's ray or grip, getJointPose and fillPoses), as the frame's own methods put on that frame
// object before any callback reads it (a Proxy fails WebXR's brand checks); the offset space is made again only when the
// travel changes. Other spaces are left alone: an anchor's pose stays in the real room (an anchored place stays put and
// you move past it), as do HOST.room's own spaces (its local-floor and shared space: the room's frame keeps their real
// numbers, so the circles stay put as you move past them; what checks your head against them, the floor's origin
// moving and the PC's trackers' history, takes the travel back first, toReal). The travel stays when the setting is
// turned off (you stay where you moved to), and goes at the session's end, when a shared room is joined (the frame of a
// headset elsewhere is then made from where you really stand) and while this headset is in the room with the others; a
// reset of the room's floor with its transform (a recentre, waking) moves the travel with the room (shift), so you stay
// where you were in it. Stories need nothing for it: their head,
// controllers, rays, the menu, the sounds' listener and the subtitles all follow three.js's space; their own stick use
// (an explore view's spin and zoom) waits while walking() is true (xrWalking, the same line in every story).
// The headset bench's fixed view (v233, bench.js; tools/bench/SPEC.md 15) uses the same seam with a whole rigid offset in
// place of the travel: benchView(true) takes the head's real pose on the next frame and answers three.js from a space
// whose origin is 1.6 m under the head along its own up, turned with it, so the head reads level at (0, 1.6, 0) facing -z
// however the headset lies (pitched, rolled, at any height); the travel is kept and comes back with benchView(false).
// benchShift (v238) moves the head inside that space (the bench's near and inside views): the same rigid offset, moved
Object.assign(HOST.xr, (function () {
  const DZ = 0.2, SPEED = 1.5, TURN = Math.PI / 6, FLICK = 0.6, BACK = 0.3, TDZ = 0.15, RATE = Math.PI / 2, TURNS = ['smooth', 'steps'];
  // (sm: the travel the offset space was made for, which toReal takes back; room: the shared room's code last seen)
  const W = { on: false, sess: null, base: null, space: null, sm: null, dirty: false, was: false, t: 0, M: { x: 0, z: 0, yaw: 0 }, room: '', grips: new Set(), flick: new WeakMap(),
    bv: null, bvWant: null,   // (bv: the bench's fixed view, { p, q } of its space's origin in three.js's own; bvWant: a placement asked for)
    bvShift: null,   // (v238: the head moved in the fixed view, { x, y, z } metres in its space: the near and inside views, bench.js; q, its turn: the replay)
    mv: { on: false, fixed: false, has: false, r: [0, 0, 0, 0, 0, 0, 1], m: 0, deg: 0, n: 0 } };   // (mv: the bench's watch on the head during a measured stretch, v234)
  HOST.settings.def({ key: 'walk', store: 'xrWalk', def: false, kind: 'bool', on: 'on', off: 'off', link: 'walk', get: () => W.on, set: v => HOST.xr.setWalk(v) });
  HOST.settings.def({ key: 'turn', store: 'xrTurn', def: 'smooth', kind: 'pick', values: ['smooth', 'steps'], link: 'turn', get: () => W.turn, set: v => HOST.xr.setTurn(v) });
  W.on = HOST.settings.load('walk'); W.turn = HOST.settings.load('turn');
  const HOOKED = new WeakSet(), DRESSED = new WeakSet(), RAW = new WeakMap(), _q = new THREE.Quaternion(), _f = new THREE.Vector3(), _r = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0);
  const ref = () => { try { return HOST.renderer ? HOST.renderer.xr.getReferenceSpace() : null; } catch (e) { return null; } };
  const inRoom = () => !!(HOST.collab && HOST.collab.joined);
  // in a shared room in the real room with the others, or in a room on this device alone (shared.js's here()): there you
  // walk for real. A headset elsewhere moves with the sticks in a room too (v128); a shared.js without here(): any room
  const roomHere = () => inRoom() && (typeof HOST.collab.here !== 'function' || !!HOST.collab.here());
  const moved = () => !!(W.M.x || W.M.z || W.M.yaw);
  // the page on show's word on its sticks (the studio's: it switches them with this setting and moves you itself), or null
  const page = () => { const p = HOST.cur && HOST.cur.sticks; return p && typeof p === 'object' ? p : null; };
  function why() {
    const s = HOST.session, pg = page();
    if (!s) return 'session';
    if (W.bv) return 'bench';   // (the bench's fixed view: no travel while a job holds the view)
    if (HOST.mode === 'immersive-ar' || (s.environmentBlendMode && s.environmentBlendMode !== 'opaque')) return 'ar';
    if (pg) return '';   // (such a page moves you itself: its scene, in a shared room too; no travel needed)
    if (roomHere()) return 'room';
    if (HOST.cur && HOST.cur.ownSticks) return 'own';
    if (typeof XRRigidTransform !== 'function') return 'none';
    return '';
  }
  const walking = () => W.on && !why();
  // the page on show moves you itself now (its sticks: the studio's): the shell's travel stays as it is
  const self = () => walking() && !!page();
  function reset(r) {
    if (moved()) console.info('moving with the sticks: back where you stand (' + r + ')');
    W.M = { x: 0, z: 0, yaw: 0 }; W.space = null; W.sm = null; W.dirty = false;
  }
  // the offset space for the travel M (real -> three.js's: a move p along the floor after a turn yaw about the vertical):
  // its origin in three.js's space is M's inverse, rotY(-yaw) translate(-p); made again only when M or the base changed
  function make() {
    if (!W.dirty) return;
    const M = W.M;
    W.dirty = false; W.space = null; W.sm = null;
    if (W.bv && W.base && typeof XRRigidTransform === 'function' && typeof W.base.getOffsetReferenceSpace === 'function') {
      try { W.space = W.base.getOffsetReferenceSpace(new XRRigidTransform(W.bv.p, W.bv.q)); } catch (e) { W.space = null; console.warn('the bench\'s fixed view: no offset space', e); }
      return;   // (toReal takes nothing back meanwhile: the bench is never in a shared room)
    }
    if (!W.base || (!M.x && !M.z && !M.yaw) || typeof XRRigidTransform !== 'function' || typeof W.base.getOffsetReferenceSpace !== 'function') return;
    const c = Math.cos(M.yaw), s = Math.sin(M.yaw);
    try { W.space = W.base.getOffsetReferenceSpace(new XRRigidTransform({ x: -(M.x * c - M.z * s), y: 0, z: -(M.x * s + M.z * c) }, { x: 0, y: Math.sin(-M.yaw / 2), z: 0, w: Math.cos(-M.yaw / 2) })); } catch (e) { W.space = null; console.warn('moving with the sticks: no offset space', e); }
    if (W.space) W.sm = { x: M.x, z: M.z, yaw: M.yaw };
  }
  // a point (and a turn) where three.js has it, back in the real space the sticks moved you from, in place: three.js's =
  // translate(x, z) rotY(yaw) real, so real = rotY(-yaw) (three.js's - (x, z)). Only the travel the offset space now answers
  // with (none: as it is). shared.js checks your head against the real floor's origin and keeps the PC's trackers' history
  // with it
  function toReal(v, q) {
    const T = W.space && W.sm;
    if (!T || !v) return v;
    const c = Math.cos(T.yaw), s = Math.sin(T.yaw), x = v.x - T.x, z = v.z - T.z;
    v.x = x * c - z * s; v.z = x * s + z * c;
    if (q) q.premultiply(_r.setFromAxisAngle(_y, -T.yaw));
    return v;
  }
  // the real space's coordinates moved under you (a reset of the room's floor with its transform, old -> new: a recentre,
  // or waking; shared.js's floorReset): the travel moves with them, T M T^-1 for T = translate(tx, tz) rotY(yaw), so where it
  // put you stays where it was in the room (the same turn; the move t + rotY(yaw) p - rotY(M.yaw) t)
  function shift(yaw, tx, tz) {
    if (!moved() || ![yaw, tx, tz].every(Number.isFinite)) return;
    const M = W.M, c = Math.cos(yaw), s = Math.sin(yaw), c2 = Math.cos(M.yaw), s2 = Math.sin(M.yaw);
    const x = tx + (M.x * c + M.z * s) - (tx * c2 + tz * s2), z = tz + (-M.x * s + M.z * c) - (-tx * s2 + tz * c2);
    M.x = x; M.z = z; W.dirty = true; make();
  }
  // an input source's ray or grip, or a hand's joint (their poses move with you; an anchor's, a plane's or the room's do not)
  function moves(space) {
    if (!space) return false;
    if (space.jointName !== undefined) return true;
    try { const L = W.sess.inputSources; for (let i = 0; i < L.length; i++) { const x = L[i]; if (x && (x.targetRaySpace === space || x.gripSpace === space)) return true; } } catch (e) { /* gone */ }   // (by index: no iterator made for every pose asked)
    return false;
  }
  // a frame's own methods, answering for three.js's reference space from the moved one (once per frame object: the Quest's
  // browser hands the session's callbacks one XRFrame object for every frame, v234, so a frame dressed once stays dressed;
  // RAW keeps its own getViewerPose for benchPlace)
  function dress(f) {
    if (DRESSED.has(f)) return;
    DRESSED.add(f);
    const gv = f.getViewerPose, gp = f.getPose, gj = f.getJointPose, fp = f.fillPoses;
    if (typeof gv === 'function') RAW.set(f, gv);
    const sub = b => (W.space && b && b === W.base ? W.space : b);
    if (typeof gv === 'function') f.getViewerPose = space => { const vp = gv.call(f, sub(space)); if (vp && HOST.xr.aqView) try { HOST.xr.aqView(vp); } catch (e) { /* never in the way */ } if (vp && W.mv.on && space === W.base) moveSee(vp); return vp; };   // (v145: the view's scale for the automatic quality; v234: the bench's watch on the head)
    if (typeof gp === 'function') f.getPose = (space, base) => gp.call(f, space, W.space && base === W.base && moves(space) ? W.space : base);
    if (typeof gj === 'function') f.getJointPose = (joint, base) => gj.call(f, joint, sub(base));
    if (typeof fp === 'function') f.fillPoses = (spaces, base, out) => fp.call(f, spaces, sub(base), out);
  }
  const pressed = (gp, i) => !!(gp && gp.buttons && gp.buttons[i] && gp.buttons[i].pressed);
  // once per frame, before any callback reads a pose: the sticks move and turn the travel
  function step(s, f, dt) {
    const r = ref();
    if (!r || s !== HOST.session) return;
    if (r !== W.base) { W.base = r; W.dirty = true; }   // (a new reference space: the offset made again from it)
    if (W.bv) { make(); return; }   // (the bench's fixed view: the sticks move nothing while it holds)
    // a shared room joined (or another): the frame of a headset elsewhere is made from where three.js has its head as it
    // joins (shared.js, ownFrame), from where you really stand; in the room with the others there is no travel at all
    const code = inRoom() ? String(HOST.collab.code || '?') : '';
    if (code !== W.room) { if (code && moved()) reset('a shared room joined'); W.room = code; }
    if (roomHere()) { if (moved()) reset('in the room with the others'); return; }
    // (a page that moves you itself, the studio, starts from where you really stand: travel left by a story before it goes)
    if (page() && moved()) reset('the page on show moves you itself');
    make();
    // (the VR goggles on, flight.js: the sticks are the game's, and you stay where you sit)
    if (!walking() || self() || (HOST.flight && HOST.flight.on && HOST.flight.on())) { W.was = false; return; }   // (off, or the page on show moves you itself)
    if (!W.was) { W.was = true; W.flick = new WeakMap(); }   // (a stick turns you once it has been back at rest)
    let vp = null;
    try { vp = f.getViewerPose(r); } catch (e) { /* not this frame */ }
    if (!vp) return;
    const p = vp.transform.position, o = vp.transform.orientation;
    _f.set(0, 0, -1).applyQuaternion(_q.set(o.x, o.y, o.z, o.w)); _f.y = 0;
    if (_f.lengthSq() < 1e-8) _f.set(0, 0, -1);   // (looking straight down or up: -z)
    _f.normalize();
    const M = W.M, fx = _f.x, fz = _f.z;
    let list = [];
    try { list = s.inputSources || []; } catch (e) { /* gone */ }
    for (let li = 0; li < list.length; li++) {
      const src = list[li], gp = src && !src.hand && src.gamepad;
      if (!gp || !gp.axes || gp.axes.length < 4) continue;
      if (W.grips.has(src) || pressed(gp, 1)) { W.flick.set(src, false); continue; }   // (its grip held: the stick is the story's)
      const ax = +gp.axes[2] || 0, ay = +gp.axes[3] || 0;
      if (src.handedness === 'left') {
        const m = Math.hypot(ax, ay);
        if (m <= DZ || !dt) continue;
        const k = Math.min(1, (m - DZ) / (1 - DZ)), v = SPEED * k * k * dt, u = ax / m, w = -ay / m;   // (u right, w forward)
        M.x += (-fz * u + fx * w) * v; M.z += (fx * u + fz * w) * v; W.dirty = true;
      } else if (src.handedness === 'right') {
        // (held by an extra, HOST.extras: a spaceship flying, the right controller the ship's, its thumb on A; the left
        // stick still moves you. The holder may be the VR goggles' flight too, but they never reach here: the step
        // returned above while HOST.flight.on(), as before v373)
        if (HOST.extras && HOST.extras.claims(src, 'stick')) { W.flick.set(src, false); continue; }
        let th = 0;
        if (W.turn === 'smooth') {   // (v202: as long as it is pushed, by the frame's time; a flick needs the stick back at rest after)
          W.flick.set(src, false);
          const a = Math.abs(ax);
          if (a <= TDZ || !dt) continue;
          const k = Math.min(1, (a - TDZ) / (1 - TDZ));
          th = -Math.sign(ax) * RATE * k * k * dt;
        } else {
          if (Math.abs(ax) < BACK) { W.flick.set(src, true); continue; }
          if (Math.abs(ax) < FLICK || W.flick.get(src) !== true) continue;
          W.flick.set(src, false);
          th = ax > 0 ? -TURN : TURN;
        }
        // a turn about the head (where three.js has it now), right for a push to the right
        const c = Math.cos(th), sn = Math.sin(th), px = M.x - p.x, pz = M.z - p.z;
        M.x = p.x + px * c + pz * sn; M.z = p.z - px * sn + pz * c; M.yaw += th; W.dirty = true;
      }
    }
    make();
  }
  // the bench's watch on the head during a measured stretch (v234; the owner: "be sure to recenter again once I placed the
  // headset stable on a table"): from the pose three.js reads anyway (the dressed getViewerPose, its own space), how far the
  // head went from where it was placed: in the fixed view that is (0, 1.6, 0) level, the offset space being rigid, so a move
  // there is the real one; as is, the first pose seen. Plain numbers, nothing made a frame
  function moveSee(vp) {
    const M = W.mv, p = vp.transform.position, o = vp.transform.orientation, R = M.r;
    if (!M.has) { M.has = true; if (!M.fixed) { R[0] = p.x; R[1] = p.y; R[2] = p.z; R[3] = o.x; R[4] = o.y; R[5] = o.z; R[6] = o.w; } }
    const d = Math.hypot(p.x - R[0], p.y - R[1], p.z - R[2]), c = Math.min(1, Math.abs(o.x * R[3] + o.y * R[4] + o.z * R[5] + o.w * R[6])), a = 2 * Math.acos(c) * 180 / Math.PI;
    if (d > M.m) M.m = d;
    if (a > M.deg) M.deg = a;
    M.n++;
  }
  // the bench's fixed view placed from this frame's real head, read through the frame's own getViewerPose (never the
  // dressed one, which answers from the fixed view already placed): its space's origin is the head's pose moved 1.6 m
  // along the head's own down, so the head reads (0, 1.6, 0), level, facing -z. (v233 waited for a frame not yet dressed:
  // on the Quest, whose frame object is the same every frame, none ever came once the sticks' setting had dressed it, v234)
  function benchPlace(s, f) {
    const A = W.bvWant, r = ref(), gv = RAW.get(f) || f.getViewerPose;
    if (!A || !r || s !== HOST.session || typeof gv !== 'function') return;
    A.n = (A.n || 0) + 1;   // (frames seen while asked: none in 3 s is 'no session frame came', some without a pose 'no viewer pose')
    let vp = null;
    try { vp = gv.call(f, r); } catch (e) { /* not this frame */ }
    if (!vp) return;
    const p = vp.transform.position, o = vp.transform.orientation, t = performance.now();
    // (v234: placed only once the head has lain still, moving less than S.cm and S.deg over S.ms, from that still pose; given
    // up after S.max and placed anyway, said as still: false. The window starts again from wherever the head went)
    if (A.still) {
      const S = A.still, R = A.r || (A.r = [0, 0, 0, 0, 0, 0, 1]);
      const d = A.got ? Math.hypot(p.x - R[0], p.y - R[1], p.z - R[2]) : 1e9, c = A.got ? Math.min(1, Math.abs(o.x * R[3] + o.y * R[4] + o.z * R[5] + o.w * R[6])) : 0;
      if (!A.got || d > S.cm / 100 || 2 * Math.acos(c) * 180 / Math.PI > S.deg) { R[0] = p.x; R[1] = p.y; R[2] = p.z; R[3] = o.x; R[4] = o.y; R[5] = o.z; R[6] = o.w; A.tw = t; }
      A.got = true;
      A.isStill = t - A.tw >= S.ms;
      if (!A.isStill && t - A.t0 < S.max) return;
    }
    A.got = true;
    W.bvWant = null;
    if (typeof XRRigidTransform !== 'function' || typeof r.getOffsetReferenceSpace !== 'function') { A.res({ err: 'no offset reference spaces here' }); return; }
    const q = new THREE.Quaternion(o.x, o.y, o.z, o.w).normalize(), e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
    W.bv = bvOf({ x: p.x, y: p.y, z: p.z }, { x: q.x, y: q.y, z: q.z, w: q.w });
    W.base = r; W.dirty = true; make();
    const R2D = 180 / Math.PI, k = v => Math.round(v * 1000) / 1000;
    A.res(W.space ? Object.assign({ real: { x: k(p.x), y: k(p.y), z: k(p.z), yaw: k(e.y * R2D), pitch: k(e.x * R2D), roll: k(e.z * R2D) } }, A.still ? { still: !!A.isStill, wait: Math.round((t - A.t0) / 100) / 10 } : {}) : { err: 'no offset space' });
    if (!W.space) W.bv = null;
  }
  // the fixed view's space from the real head h (position) and its turn q: its origin 1.6 m under the head along the head's
  // own down, less the head's move (bvShift, v238: the head then reads at (0, 1.6, 0) plus that move, still level): origin =
  // h + q (0, -1.6, 0) - q shift. With the shift's turn t (bench.js's replay, SPEC 24.4) the space turns by its inverse
  // (O = q t^-1), so the head reads turned by t there: h (the head's place) and hq (its own turn) kept for the next shift
  function bvOf(h, q) {
    const S = W.bvShift, Q = new THREE.Quaternion(q.x, q.y, q.z, q.w);
    if (S && S.q) Q.multiply(new THREE.Quaternion(S.q[0], S.q[1], S.q[2], S.q[3]).invert());
    const d = new THREE.Vector3(S ? -S.x : 0, -1.6 - (S ? S.y : 0), S ? -S.z : 0).applyQuaternion(Q);
    return { h, hq: q, p: { x: h.x + d.x, y: h.y + d.y, z: h.z + d.z }, q: { x: Q.x, y: Q.y, z: Q.z, w: Q.w } };
  }
  function frame(s, t, f) {
    if (!f || typeof f !== 'object') return;
    if (W.bvWant) benchPlace(s, f);
    // (v145: dressed only while the travel is on or could be, the bench's fixed view holds, or the automatic quality asks
    // for a smaller view: a frame no one needs to answer for is left as it is)
    if (W.space || W.on || W.bv || W.mv.on || (HOST.xr.aqDress && HOST.xr.aqDress())) dress(f);
    if (t === W.t) return;
    if (HOST.xr.aqFrame) try { HOST.xr.aqFrame(s, t, f); } catch (e) { /* never in the way */ }
    const dt = W.t && t > W.t ? Math.min(0.1, (t - W.t) / 1000) : 0;
    W.t = t;
    step(s, f, dt);
    // the extras (HOST.extras: the spaceships among them), once a frame with the frame dressed, before any callback draws it
    if (HOST.extras) HOST.extras.frame(s, t, f);
    // the VR goggles' game (flight.js, loaded on demand), likewise
    if (HOST.flight && HOST.flight.frame) HOST.flight.frame(s, t, f);
    // the takes (takes.js, v304: a take recorded, the takes played as figures), likewise
    if (HOST.takes && HOST.takes.frame) try { HOST.takes.frame(s, t, f); } catch (e) { console.warn('takes:', e); }
  }
  // the session's frames, seen first (its requestAnimationFrame on the session itself: three.js's loop and the shell's
  // own callbacks go through it), and its grips
  function hook(s) {
    if (s !== W.sess) { benchOff('a new session'); W.mv.on = false; reset('a new session'); W.sess = s || null; W.t = 0; W.grips.clear(); }
    if (!s || HOOKED.has(s) || typeof s.requestAnimationFrame !== 'function') return;
    HOOKED.add(s);
    const raf = s.requestAnimationFrame;
    s.requestAnimationFrame = function (cb) {
      return raf.call(s, (t, f) => { try { frame(s, t, f); } catch (e) { console.warn('moving with the sticks:', e); } return cb(t, f); });
    };
    const q = HOST.quiet;
    HOST.quiet = true;   // (the shell's own listeners: a story change must not take them)
    try {
      if (typeof s.addEventListener === 'function') {
        s.addEventListener('squeezestart', e => { if (e && e.inputSource) W.grips.add(e.inputSource); });
        s.addEventListener('squeezeend', e => { if (e && e.inputSource) W.grips.delete(e.inputSource); });
        s.addEventListener('inputsourceschange', e => { for (const x of (e && e.removed) || []) W.grips.delete(x); });
        s.addEventListener('end', () => { if (W.sess === s) { reset('the session ended'); W.grips.clear(); } });
      }
    } catch (e) { /* a session without events */ } finally { HOST.quiet = q; }
  }
  // the bench's fixed view let go (the travel's space made again on the next frame); a placement still asked is answered
  function benchOff(why) {
    if (W.bvWant) { const A = W.bvWant; W.bvWant = null; A.res({ err: why }); }
    W.bvShift = null;
    if (W.bv) { W.bv = null; W.space = null; W.sm = null; W.dirty = true; }
  }
  const watch0 = HOST.xr.watch;
  return {
    watch(s) { hook(s); return watch0(s); },
    walk: () => W.on,
    setWalk(on) { W.on = !!on; HOST.settings.save('walk', W.on); },
    // how the right stick turns you (v202): 'smooth' (the default) or 'steps' (30 degrees a flick); this headset's own
    turn: () => W.turn,
    setTurn(m) { if (!TURNS.includes(m)) return; W.turn = m; HOST.settings.save('turn', m); },
    walking, walkWhy: why, walkSelf: self, toReal, travelShift: shift,
    // for tests: where the sticks have moved you ({ x, z, yaw }: three.js's space from the real one), and back to none
    travel: () => Object.assign({ space: !!W.space }, W.M),
    walkReset: () => reset('asked'),
    // the space three.js's poses are in now (and so its world: no story's camera has a parent): the travel's offset
    // space while the sticks have moved you, else three.js's own (Sharp text places its layers in it, v174)
    poseSpace: () => { const r = ref(); return W.space && r && W.base === r ? W.space : r; },
    // the headset bench's fixed view (bench.js, v233): on, placed again from the head's real pose on a session frame
    // (a promise of { real: { x, y, z, yaw, pitch, roll } } in three.js's own space, degrees; or { err }); off, let go.
    // still (v234): { ms, cm, deg, max }: placed only once the head has lain still that long, or after max ms anyway; the
    // answer then says still (true or false) and wait (seconds)
    benchView(on, still) {
      if (!on) { benchOff('let go'); return Promise.resolve({ off: true }); }
      if (!HOST.session || HOST.session !== W.sess) return Promise.resolve({ err: 'no headset session' });
      if (W.bvWant) W.bvWant.res({ err: 'asked again' });
      const S = still && still.ms > 0 ? { ms: +still.ms, cm: +still.cm || 1, deg: +still.deg || 1, max: Math.max(+still.ms, +still.max || 20000) } : null;
      return new Promise(res => {
        const A = W.bvWant = { still: S, t0: performance.now(), tw: 0, got: false, res: v => { clearInterval(A.t); res(v); } };
        // (no frame in 3 s, or none with a pose: failed as before; frames that stop while it waits for stillness likewise)
        A.t = setInterval(() => {
          if (W.bvWant !== A) { clearInterval(A.t); return; }
          const e = performance.now() - A.t0;
          if (e < (A.got && S ? S.max + 3000 : 3000)) return;
          W.bvWant = null;
          A.res({ err: A.got ? 'the session frames stopped while the headset was not yet still' : A.n ? 'no viewer pose in ' + A.n + ' session frames' : 'no session frame came' });
        }, 250);
      });
    },
    benchViewOn: () => !!W.bv,
    // the head moved inside the fixed view (v238, the bench's near and inside views): v { x, y, z } metres in the fixed view's
    // space, so the head reads at (0, 1.6, 0) plus v, still level and facing -z; null, back at (0, 1.6, 0). Kept by every
    // placement of the job (the head's real pose re-read), let go with the view. true when the fixed view holds.
    // v.q (SPEC 24.4, the bench's replay): the head's turn in that space as [x, y, z, w] (or { x, y, z, w }), made in the
    // same one placement: the head then reads at that place, turned so; nothing per frame
    benchShift(v) {
      const q = v && v.q ? (Array.isArray(v.q) ? v.q : [v.q.x, v.q.y, v.q.z, v.q.w]).map(Number) : null;
      const qn = q && q.length === 4 && q.every(Number.isFinite) ? Math.hypot(...q) : 0;
      W.bvShift = v && [v.x, v.y, v.z].every(Number.isFinite) ? Object.assign({ x: +v.x, y: +v.y, z: +v.z }, qn > 1e-6 ? { q: q.map(c => c / qn) } : {}) : null;
      if (!W.bv) return false;
      W.bv = bvOf(W.bv.h, W.bv.hq || W.bv.q); W.dirty = true; make();
      return !!W.space;
    },
    benchShiftOf: () => (W.bvShift ? Object.assign({}, W.bvShift, W.bvShift.q ? { q: W.bvShift.q.slice() } : {}) : null),
    // the bench's watch on the head during a measured stretch (v234): on, from now (in the fixed view from the placed head,
    // as is from the first pose); off, { m, deg, n } how far it went at most (metres, degrees) in n poses read, or null
    benchMove(on) {
      const M = W.mv, was = M.on && M.n ? { m: Math.round(M.m * 1000) / 1000, deg: Math.round(M.deg * 10) / 10, n: M.n } : null;
      M.on = !!on && !!HOST.session; M.fixed = !!W.bv; M.has = false; M.m = 0; M.deg = 0; M.n = 0;
      if (M.fixed) { const R = M.r, S = W.bvShift || { x: 0, y: 0, z: 0 }, q = S.q || [0, 0, 0, 1]; R[0] = S.x; R[1] = 1.6 + S.y; R[2] = S.z; R[3] = q[0]; R[4] = q[1]; R[5] = q[2]; R[6] = q[3]; }
      return on ? null : was;
    },
    benchMoveOn: () => W.mv.on,
  };
})());
