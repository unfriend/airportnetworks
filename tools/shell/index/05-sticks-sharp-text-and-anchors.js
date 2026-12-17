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
  W.turn = 'smooth';
  try { W.on = localStorage.getItem('xrWalk') === 'on'; const t = localStorage.getItem('xrTurn'); if (TURNS.includes(t)) W.turn = t; } catch (e) { /* storage blocked */ }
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
        if (HOST.extras && HOST.extras.claims(src)) { W.flick.set(src, false); continue; }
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
    setWalk(on) { W.on = !!on; try { localStorage.setItem('xrWalk', W.on ? 'on' : 'off'); } catch (e) { /* storage blocked */ } },
    // how the right stick turns you (v202): 'smooth' (the default) or 'steps' (30 degrees a flick); this headset's own
    turn: () => W.turn,
    setTurn(m) { if (!TURNS.includes(m)) return; W.turn = m; try { localStorage.setItem('xrTurn', m); } catch (e) { /* storage blocked */ } },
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
// ------------------------------------------------------------- sharp text (v174, on by default v175) --
// Sharp text (the owner, 20 November 2026, after the rendering lab's composition layers: "a trick to make text
// supersharp in vr and ar on quest"; tried on a Quest in v174, "the sharp text works ... all of them do it so just use
// the cheapest one per default"; v177: "sharp text is also important in ar, it is ok that it does not hide in that case,
// also make the menu use the sharp text feature"): the story's two panels (its text and its play bar, HOST.cur.panels(),
// 1024 x 1200 and 1024 x 176 in every story) and the shell's menu (HOST.collab.sharpMenu(), 720 x 1920, only its top
// rows shown) as WebXR quad layers. A layer is the headset compositor's own: it samples the panel's
// canvas once, at the display's resolution, as it warps the picture for the lenses. A panel in the scene is drawn into
// the eye buffer first (at its resolution, its scale and fixed foveation) and that picture is warped again.
// This headset's own (xrSharp2, a new key in v175 so every device starts once on the new default; #sharp=...). On by
// default only in Quest Browser, where it was tried (v176: its half extents are its own, so a browser that follows the
// spec would show the text in the middle quarter of a dark panel); elsewhere off until set, then with full extents:
//  - 'layer' (the default, the cheapest): behind the scene. The panel's own material erases the eye buffer where it is,
//    by the canvas's alpha (a hole), so what stands in front of it (Cards: in 3D) or is drawn over it (on top: the menu,
//    the rays and their dots) still covers it
//  - 'text': the same with quality 'text-optimized' (the compositor's own filter for reading, where it has one: extra
//    work for the compositor every frame)
//  - 'front': in front of everything, the panel drawn into nothing in the eye buffer (no hole; it covers the rays, their
//    dots and the menu: a fallback for a headset that ignored the eye buffer's alpha)
//  - 'off': the panels as ever. Off as a session starts asks for nothing new
// Any other value asks for the 'layers' feature as a session starts (request); when the session has it, the three quad
// layers its value needs (the text, the bar and the menu: behind for layer and text, in front for front) go into the one
// updateRenderState three.js makes, with its XRWebGLLayer (the spec allows it in renderState.layers; layers added later
// blacked out the lab's WebGPU view). In that session layer, text and off switch live; to or from front, from the next.
// three.js r128 reads renderState.baseLayer every frame, null once layers are set: this session's renderState answers
// with its XRWebGLLayer then (shim). Each frame after the story's (HOST.loading.wrap) a layer is placed from its panel's
// world matrix in the space three.js's poses are in (poseSpace), and written (texSubImage2D, flipped, premultiplied, the
// GL state put back) only when the panel was drawn again (P.nd), every 100 ms at most; its material changes from the
// next frame, and it goes out of sight a frame after its panel is drawn as ever again, so the hole and the layer never
// part. Width and height are half the panel's (Quest Browser takes half extents, as the lab found; #sharpsize=full for
// the spec's full ones). In AR a layer behind the scene is not covered by the real world's occlusion. Tried on a Quest
// in v174 (sharper in every value); the rest is in docs/agents/shell.md, "Sharp text".
Object.assign(HOST.xr, (function () {
  const MODES = ['off', 'layer', 'text', 'front'], GAP = 100;
  // (Quest Browser: on by default and half extents; any other browser: off until set, and the spec's full extents)
  const QUEST = /OculusBrowser/, def = ua => (QUEST.test(ua || '') ? 'layer' : 'off');
  const SH = { v: def(navigator.userAgent), full: !QUEST.test(navigator.userAgent), s: null, space: null, binding: null, gl: null, L: [], order: '', mats: new Set(), rs: new WeakMap(), err: '',
    n: 0, ms: 0, sum: 0, cnt: 0, at: 0, pause: 0, clean: true };
  const orderOf = v => (v === 'front' ? 'front' : 'behind');
  try {
    const v = localStorage.getItem('xrSharp2'), z = localStorage.getItem('xrSharpSize');
    if (MODES.includes(v)) SH.v = v;
    if (z === 'full' || z === 'half') SH.full = z === 'full';
  } catch (e) { /* storage blocked */ }
  const can = () => typeof XRWebGLBinding === 'function' && typeof XRRigidTransform === 'function' && typeof XRWebGLBinding.prototype.createQuadLayer === 'function';
  const msg = e => String((e && e.message) || e).slice(0, 80);
  const log = (ev, o) => { try { if (HOST.collab && HOST.collab.log) HOST.collab.log(ev, o); } catch (e) { /* no log */ } };
  const live = () => !!(SH.gl && SH.s && SH.s === HOST.session);
  // as a session starts (request, before a story gives it to three.js): a space to make the layers in, and the session's
  // updateRenderState taken, so the layers go in with three.js's own first call ({ baseLayer }); refused, as three.js asked
  async function prep(s) {
    if (SH.s) reset();
    SH.err = '';
    if (!s || SH.v === 'off' || !can()) return;
    if (!Array.from(s.enabledFeatures || []).includes('layers')) { SH.err = 'no layers in this session'; log('sharp text', { err: SH.err }); return; }
    try { SH.space = await s.requestReferenceSpace('local'); } catch (e) { SH.err = 'no space: ' + msg(e); return; }
    SH.s = s;
    const orig = s.updateRenderState;
    s.updateRenderState = function (st) {
      // (a later { baseLayer }, as a second setSession would make, replaces the list: the layers are gone, the holes too)
      if (SH.s === s && SH.gl && st && st.baseLayer && st.baseLayer !== SH.gl) { drop('a new base layer'); return orig.call(s, st); }
      if (SH.s === s && !SH.gl && st && st.baseLayer && !st.layers) {
        const list = make(s, st.baseLayer);
        if (list) {
          const n = { layers: list };
          for (const k of Object.keys(st)) if (k !== 'baseLayer') n[k] = st[k];
          try { orig.call(s, n); SH.gl = st.baseLayer; shim(s); log('sharp text', { layers: SH.L.length, v: SH.v }); return; } catch (e) {
            SH.err = 'layers refused: ' + msg(e); SH.L = []; SH.binding = null; log('sharp text', { err: SH.err });
          }
        }
      }
      return orig.call(s, st);
    };
    const q = HOST.quiet; HOST.quiet = true;   // (the shell's own listener: a story change never takes it)
    try { s.addEventListener('end', () => { if (SH.s === s) reset(); }); } finally { HOST.quiet = q; }
  }
  // the layers the value needs: the story's two panels and the menu (each the size of its canvas, RGBA8: its colours as
  // they are, where SRGB8_ALPHA8 showed them too dark in the lab), out of sight until shown; the session's list: behind
  // three.js's layer, or in front of it (v174 made four, for comparing in one session; v175 two; v177 three, the menu's)
  function make(s, base) {
    try {
      const gl = HOST.renderer.getContext(), b = new XRWebGLBinding(s, gl);
      const one = (which, order, w, h) => {
        const init = { space: SH.space, viewPixelWidth: w, viewPixelHeight: h, layout: 'mono' };
        if (typeof gl.RGBA8 === 'number') init.colorFormat = gl.RGBA8;
        return { which, order, w, h, layer: b.createQuadLayer(init), P: null, on: false, out: false, has: false, nd: -1, at: 0, fail: 0, retry: 0 };
      };
      // (v177: the shell's menu too, behind the scene only, after the panels' so the compositor draws it over them; in
      // front it would cover the Story tab's mirrors, the notices and the rays that point at it, so there it stays as ever)
      const order = orderOf(SH.v), L = [one('main', order, 1024, 1200), one('foot', order, 1024, 176)];
      if (order === 'behind') L.push(one('menu', order, 720, 1920));
      for (const x of L) away(x);
      SH.binding = b; SH.L = L; SH.order = order;
      const ls = L.map(x => x.layer);
      return order === 'front' ? [base].concat(ls) : ls.concat([base]);
    } catch (e) { SH.err = 'no quad layers: ' + msg(e); log('sharp text', { err: SH.err }); return null; }
  }
  // out of sight: a millimetre wide, a kilometre under the floor
  function away(L) {
    try { L.layer.transform = new XRRigidTransform({ x: 0, y: -1000, z: 0 }); L.layer.width = L.layer.height = 0.001; } catch (e) { /* gone with its session */ }
    L.out = true; L.on = false; L.has = false;
  }
  function shim(s) {
    const d = typeof XRSession === 'function' && Object.getOwnPropertyDescriptor(XRSession.prototype, 'renderState');
    if (!d || !d.get) return;
    Object.defineProperty(s, 'renderState', { configurable: true, get() {
      const r = d.get.call(s);
      if (!r || r.baseLayer || SH.s !== s || !SH.gl) return r;
      let w = SH.rs.get(r);
      if (!w) { w = { baseLayer: SH.gl, depthNear: r.depthNear, depthFar: r.depthFar, inlineVerticalFieldOfView: r.inlineVerticalFieldOfView, layers: r.layers }; SH.rs.set(r, w); }
      return w;
    } });
  }
  // a panel's material: 'hole' erases the eye buffer by its alpha (dst * (1 - a)), 'none' draws nothing, null as it was
  const BL = ['blending', 'blendEquation', 'blendSrc', 'blendDst', 'blendEquationAlpha', 'blendSrcAlpha', 'blendDstAlpha'];
  function blend(m, kind) {
    const u = m.userData;
    if (!kind) { if (u.sharp) { for (const k of BL) m[k] = u.sharp.o[k]; u.sharp = null; } SH.mats.delete(m); return; }
    if (!u.sharp) { const o = {}; for (const k of BL) o[k] = m[k]; u.sharp = { o, kind: '' }; SH.mats.add(m); }
    if (u.sharp.kind === kind) return;
    u.sharp.kind = kind;
    const dst = kind === 'hole' ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor;
    Object.assign(m, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendEquationAlpha: THREE.AddEquation,
      blendSrc: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDst: dst, blendDstAlpha: dst });
  }
  function reset() {
    for (const m of [...SH.mats]) blend(m, null);
    SH.s = SH.gl = SH.binding = SH.space = null; SH.L = []; SH.n = 0; SH.order = '';
  }
  // the session's layers no longer usable (still its session): the panels drawn as ever, nothing more tried
  function drop(why) {
    for (const m of [...SH.mats]) blend(m, null);
    SH.s = SH.gl = SH.binding = null; SH.L = []; SH.n = 0; SH.order = ''; SH.err = why; log('sharp text', { err: why });
  }
  // a layer that could not be placed or written: its panel back in the eye buffer at once (no hole without the layer);
  // after 90 failures in a row (getSubImage throws until the layers took effect; a system menu may hold it longer)
  // tried again every 2 s, not given up for the session
  function fail(L, what, e) {
    L.fail++; L.has = false;
    if (L.fail >= 90) L.retry = performance.now() + 2000;
    if (L.fail === 90) { SH.err = what + ': ' + msg(e); log('sharp text', { err: SH.err, which: L.which, order: L.order }); }
  }
  const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _u = new THREE.Vector3();
  // shown: it and every parent up to a scene visible
  const shown = o => { for (let n = 0; o && n < 64; o = o.parent, n++) { if (!o.visible) return false; if (o.isScene) return true; } return false; };
  // each frame after the story's (none: nothing on show, as while the next story builds)
  function step(f, none) {
    if (!f || !live()) return;
    const now = performance.now();
    SH.clean = SH.mats.size === 0;   // (the frame just drawn had no hole: what a picture of the eye buffer needs, sharpPause)
    // (the panels and the menu as they are drawn now, whatever the value: one not drawn at all goes out of sight at once,
    // one drawn as ever again a frame later; none while the next story builds)
    let sp = null, mn = null;
    const want0 = SH.v !== 'off' && now >= SH.pause;
    if (!none && HOST.cur && typeof HOST.cur.panels === 'function') { try { sp = HOST.cur.panels(); } catch (e) { sp = null; } }
    if (!none && HOST.collab && typeof HOST.collab.sharpMenu === 'function') { try { mn = HOST.collab.sharpMenu(); } catch (e) { mn = null; } }   // (the shell's menu, v177)
    const space = HOST.xr.poseSpace ? HOST.xr.poseSpace() : null, front = SH.v === 'front', want = new Map();
    // (writes further apart while they are slow: 100 ms, or 20 times a write's mean time)
    const gap = Math.max(GAP, SH.ms * 20);
    let n = 0;
    for (const L of SH.L) {
      const P = L.which === 'menu' ? mn : sp && sp[L.which], m = P && P.mesh && P.mesh.material;
      const drawn = !!(m && P.cv && m.visible !== false && shown(P.mesh));
      // (plan row PB: in front, a panel seen from behind, its plain back shown, puts its layer out of sight: the eye buffer
      // under a layer in front could not show the back if the compositor drew a quad's back face, which the spec forbids
      // but no headset has shown us; behind the scene the opaque back covers the layer whatever the compositor does)
      const on = drawn && want0 && !(front && P.back && P.back.mesh && P.back.mesh.visible) && !!space && P.cv.width === L.w && P.cv.height === L.h && (L.order === 'front') === front && (L.fail < 90 || now >= L.retry);
      if (!on) {
        // (not drawn at all, a panel hidden or the menu closed: out of sight at once; drawn as ever again from the next
        // frame: out of sight a frame later, so the hole and the layer go together)
        if (!drawn) { if (!L.out) away(L); L.on = false; } else if (L.on) L.on = false; else if (!L.out) away(L);
        continue;
      }
      if (L.P !== P) { L.P = P; L.nd = -1; L.has = false; }
      L.on = true; L.out = false;
      const ly = L.layer, g = (P.mesh.geometry && P.mesh.geometry.parameters) || {}, k = SH.full ? 1 : 0.5;
      P.mesh.matrixWorld.decompose(_p, _q, _s);
      // (a mesh that shows only its canvas's top rows, crop of it, as the menu does: the layer holds the whole canvas, so
      // its quad is the whole canvas's, its top edge where the mesh's is; the rows below are clear in the canvas)
      const crop = P.f > 0 && P.f < 1 ? P.f : 1, sh = Math.abs((g.height || 1) * _s.y), gh = sh / crop;
      if (crop < 1) _p.addScaledVector(_u.set(0, 1, 0).applyQuaternion(_q), sh / 2 - gh / 2);
      try {
        if (ly.space !== space) ly.space = space;
        ly.transform = new XRRigidTransform({ x: _p.x, y: _p.y, z: _p.z }, { x: _q.x, y: _q.y, z: _q.z, w: _q.w });
        ly.width = Math.max(0.001, Math.abs((g.width || 1) * _s.x) * k);
        ly.height = Math.max(0.001, gh * k);
        if ('quality' in ly) { const qv = SH.v === 'text' ? 'text-optimized' : 'default'; if (ly.quality !== qv) ly.quality = qv; }
      } catch (e) { fail(L, 'place', e); continue; }
      // (written when it has nothing, when the compositor asks, at once when the menu was drawn again whole (its texture's
      // version: a tab, a page), else when its canvas changed and the gap has passed: 50 ms for the menu's patches, its
      // buttons' light as you point, 100 ms for the panels; longer while writes are slow)
      const nd = P.nd || 0, redraw = !!ly.needsRedraw, whole = P.nv !== undefined && P.nv !== L.nv;
      const g2 = L.which === 'menu' ? Math.max(50, SH.ms * 10) : gap;
      if (!L.has || redraw || whole || (L.nd !== nd && now - L.at >= g2)) write(L, P, f, nd, now);
      if (L.has) { want.set(m, L.order === 'front' ? 'none' : 'hole'); n++; }   // (the hole only once the layer has the panel)
    }
    for (const m of [...SH.mats]) if (!want.has(m)) blend(m, null);
    for (const [m, kind] of want) blend(m, kind);
    SH.n = n;
  }
  // the panel's canvas into the layer's texture for this frame (getSubImage throws until the updateRenderState that added
  // the layer took effect: tried again on later frames, given up after 90)
  function write(L, P, f, nd, now) {
    const gl = HOST.renderer.getContext(), t0 = performance.now();
    let sub;
    try { sub = SH.binding.getSubImage(L.layer, f); } catch (e) { fail(L, 'getSubImage', e); return; }
    const w2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const was = [gl.getParameter(gl.TEXTURE_BINDING_2D), gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL),
      gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL), gl.getParameter(gl.UNPACK_ALIGNMENT)];
    // (UNPACK_ROW_LENGTH is put back to 0, WebGL's own value, not read: no file of this app leaves it set between frames
    // (the shell's files, the stories, the studio and three.js r128, whose copyTextureToTexture3D puts its own back,
    // searched in December 2026; a new part or a newer three.js that sets it must put it back too), and Chromium's GL
    // client keeps no copy of it, so its read waited for the GPU process to run the whole frame's commands, 1.5 ms on
    // average and up to 5 ms a write in q3u's traces at v346: plan row M2b, single-frame hitches. Every other value read
    // here is answered in the page (Blink's own copies; the GL client's copies of UNPACK_ALIGNMENT and UNPACK_SKIP_*,
    // which it never sends to the GPU process). The bench's switch sharp.read, 1: read as before, for one A/B job; read
    // each write)
    const rr = HOST.bench && HOST.bench.ab ? HOST.bench.ab('sharp.read', 0) : 0;
    const was2 = w2 ? [rr ? gl.getParameter(gl.UNPACK_ROW_LENGTH) : 0, gl.getParameter(gl.UNPACK_SKIP_PIXELS), gl.getParameter(gl.UNPACK_SKIP_ROWS), gl.getParameter(gl.PIXEL_UNPACK_BUFFER_BINDING)] : null;
    try {
      if (w2) { gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); }
      gl.bindTexture(gl.TEXTURE_2D, sub.colorTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      const vp = sub.viewport || { x: 0, y: 0 };
      gl.texSubImage2D(gl.TEXTURE_2D, 0, vp.x || 0, vp.y || 0, gl.RGBA, gl.UNSIGNED_BYTE, P.cv);
      L.nd = nd; L.nv = P.nv; L.has = true; L.at = now; L.fail = 0;
    } catch (e) { fail(L, 'write', e); } finally {
      gl.bindTexture(gl.TEXTURE_2D, was[0]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, was[1]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, was[2]);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, was[3]); gl.pixelStorei(gl.UNPACK_ALIGNMENT, was[4]);
      if (was2) { gl.pixelStorei(gl.UNPACK_ROW_LENGTH, was2[0]); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, was2[1]); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, was2[2]); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, was2[3]); }
    }
    SH.sum += performance.now() - t0; SH.cnt++;
    if (now - SH.at > 2000) { SH.ms = SH.cnt ? SH.sum / SH.cnt : 0; SH.sum = SH.cnt = 0; SH.at = now; }
  }
  return {
    // the value (sharps(): the four, in the order of the Settings tab's row); sharpState() what this session has ({ v, can, live,
    // layers, order: 'behind' or 'front' (the session's layers), dropped: why the VR ladder dropped the layers, or '',
    // next: the value needs the next session, shown, err, ms: a write's mean time, size }); sharpAsk, sharpPrep and
    // sharpStep for request and the frames
    sharp: () => SH.v,
    sharps: () => MODES.slice(),
    setSharp(v) {
      if (!MODES.includes(v) || v === SH.v) return;
      SH.v = v;
      try { localStorage.setItem('xrSharp2', v); } catch (e) { /* storage blocked */ }
      if (v !== 'off' && HOST.xr.layersAgain) HOST.xr.layersAgain();   // (set by hand: the layers asked for again, after the VR ladder dropped them)
      if (HOST.session) log('sharp text', { v, live: live() });
    },
    setSharpSize(v) { SH.full = v === 'full'; try { localStorage.setItem('xrSharpSize', SH.full ? 'full' : 'half'); } catch (e) { /* storage blocked */ } },
    // (v328, the room's settings reset) this browser's default value and size again
    sharpDefaults() { HOST.xr.setSharp(def(navigator.userAgent)); HOST.xr.setSharpSize(QUEST.test(navigator.userAgent) ? 'half' : 'full'); },
    // the default for a browser (its user agent): 'layer' in Quest Browser, else 'off'
    sharpDefault: ua => def(ua),
    sharpAsk: () => SH.v !== 'off' && can(),
    // the panels drawn as ever in the eye buffer for a moment (the developer notebook's pictures read it back): true once
    // the frame just drawn had no hole, so the picture can be taken now; asked again each frame while it waits
    sharpPause() { SH.pause = performance.now() + 600; return !live() || SH.clean; },
    sharpPrep: prep,
    sharpStep: step,
    sharpState: () => ({ v: SH.v, can: can(), live: live(), layers: live() ? SH.L.length : 0, order: live() ? SH.order : '', dropped: HOST.xr.layersDropped ? HOST.xr.layersDropped() : '',
      next: live() && SH.v !== 'off' && orderOf(SH.v) !== SH.order, shown: live() ? SH.n : 0, err: SH.err, ms: Math.round(SH.ms * 10) / 10, size: SH.full ? 'full' : 'half' }),
  };
})());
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
  try {
    N.on = localStorage.getItem('xrAnchor') === '1';
    const s = JSON.parse(localStorage.getItem('xrPlace') || 'null');
    if (s) Object.assign(N, { uuid: s.uuid || '', old: s.old || [], off: s.off || null, s: +s.s || 1, pp: s.pp || null, pr: +s.pr || 0, q: quat(s.q), pq: quat(s.pq) });
  } catch (e) { /* storage blocked */ }
  function store() {
    try {
      localStorage.setItem('xrAnchor', N.on ? '1' : '0');
      localStorage.setItem('xrPlace', JSON.stringify({ uuid: N.uuid, old: N.old, off: N.off, s: N.s, pp: N.pp, pr: N.pr, q: N.q, pq: N.pq }));
    } catch (e) { /* storage blocked */ }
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
    try { P = (HOST.cur && HOST.cur.xrPose()) || (!HOST.cur && HOST.home && HOST.home.mode === 'bare' && typeof HOST.home.xrPose === 'function' ? HOST.home.xrPose() : null); } catch (e) { /* story not ready */ }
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
// a file's fingerprint (a 64-bit hash of its text, as hex): the same function in tools/release.mjs (version.json) and
// relay/server.mjs (--watch), so the three agree on what a story file is
HOST.fingerprint = function (s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
};
// A story's file, run as a script, which registers its factory (HOST.register); its fingerprint noted (HOST.fp, compared
// with version.json and the relay's --watch). A story package's usual start (v219) loads its main.js?v=<the package's
// fp> as a script element, so the browser compiles it off the main thread and keeps the compiled code, and the service
// worker answers that address from its cache (sw.js): its fingerprint is the index's for main.js (tools/packages/scan.mjs
// hashes the text as HOST.fingerprint does). A fresh load (a swap, a story updated meanwhile, the relay's --watch) and a
// page that is not a package (the studio) fetch the text past every cache, hash it and run it as inline script, so a
// fresh copy is compared with the one running. Resolves true when a new file ran, false when a fresh fetch brought the
// file already running. A file that does not register (a syntax error while it is being edited) is refused, and the
// factory before it stays.
HOST.fp = {};
HOST.load = function (key, fresh) {
  if (!fresh && this.loaded[key]) return this.loaded[key];
  // (a story package: its folder's main.js, the index's fingerprint of the whole folder in its address, HOST.packages)
  const pk = this.packages.get(key), url = pk ? pk.base + 'main.js?v=' + pk.fp : 'stories/' + key + '.js';
  if (pk && pk.refused) return Promise.reject(new Error(`The ${pk.title} story needs a newer version of the app`));
  const own = pk && !fresh && /^[0-9a-f]{16}$/.test(pk.files['main.js'] || '');
  // (v276: a package whose index entry says engine is put together when it opens, HOST.loadLate; any other as before)
  const p = pk && pk.engine ? this.loadLate(key, pk, url, fresh) : own ? this.loadSrc(key, pk, url) : (async () => {
    let txt;
    try {
      const r = await fetch(fresh ? url + (pk ? '&' : '?') + 'fresh=' + Date.now() : url, { cache: fresh ? 'no-store' : 'default' });
      if (!r.ok) throw new Error(String(r.status));
      txt = await r.text();
    } catch (e) { throw new Error('Could not load the ' + key + ' story'); }
    const fp = this.fingerprint(txt), was = this.factories[key];
    // (a package whose main.js is the same but another of its files changed is run again: its data's addresses changed)
    if (fresh && was && fp === this.fp[key] && (!pk || this.packages.ran(key) === pk.fp)) return false;
    delete this.factories[key];
    let err = '';
    const onErr = ev => { err = (ev.error && ev.error.message) || ev.message || 'an error'; };
    this.quiet = true;
    try { window.addEventListener('error', onErr); } finally { this.quiet = false; }
    const s = document.createElement('script');
    s.textContent = txt + '\n//# sourceURL=' + new URL(url, location.href).href;
    document.body.appendChild(s); s.remove();
    window.removeEventListener('error', onErr);
    if (!this.factories[key]) {
      if (was) this.factories[key] = was;
      throw new Error(`The ${key} story's file did not run (${err || 'it registered no story'})`);
    }
    this.fp[key] = fp;
    if (pk) this.packages.ran(key, pk.fp);
    return true;
  })();
  this.loaded[key] = p;
  p.catch(() => { if (this.loaded[key] === p) delete this.loaded[key]; });   // (asked again next time)
  return p;
};
// (HOST.load's usual path for a package: a script element; its handlers are properties and its error listener the
// shell's, so a story change takes neither. src and fp: HOST.loadLate's, the put-together program's Blob URL and the
// fingerprint of the story's own text)
HOST.loadSrc = function (key, pk, url, src, fp) {
  return new Promise((res, rej) => {
    const was = this.factories[key];
    delete this.factories[key];
    let err = '';
    const s = document.createElement('script'), abs = new URL(url, location.href).href;
    const onErr = ev => { if (!ev.filename || ev.filename === abs || (src && ev.filename === src)) err = (ev.error && ev.error.message) || ev.message || 'an error'; };
    const done = () => { window.removeEventListener('error', onErr); s.onload = s.onerror = null; s.remove(); };
    const q = this.quiet;
    this.quiet = true;
    try { window.addEventListener('error', onErr); } finally { this.quiet = q; }
    s.async = true; s.src = src || url;
    s.onload = () => {
      done();
      if (!this.factories[key]) {
        if (was) this.factories[key] = was;
        rej(new Error(`The ${key} story's file did not run (${err || 'it registered no story'})`));
        return;
      }
      this.fp[key] = fp || pk.files['main.js'];
      this.packages.ran(key, pk.fp);
      res(true);
    };
    s.onerror = () => { done(); if (was && !this.factories[key]) this.factories[key] = was; rej(new Error('Could not load the ' + key + ' story')); };
    document.body.appendChild(s);
  });
};
// (v276) A story put together when it opens (its index entry's engine, story.json's; docs/agents/shell.md, "Stories put
// together when they open"): its main.js is its own code with //#from and //#use lines, fetched as text (at the usual
// path's address, which the service worker answers, or past every cache when fresh); engine.js comes through HOST.mods
// and puts the program together (HOST.engine.assemble), which runs as a script element whose src is a Blob URL, so its
// compile stays off the frame as loadSrc's does. No engine, or one whose api is below the story's, is the refusal of a
// story too new for this app. HOST.fp is the fingerprint of the story's own text, so a live update compares as before.
// (v276 review) The program is only as good as its parts: a story's own text newer than this page's engine.js (the site
// serves a newer shell, HOST.live.behind) waits for the page to take it, unless it is the text already run here; an
// engine.js that did not come (offline, a 404) is said as such and asked for again at the next opening, not as an app
// too old. The fingerprint is computed only for a fresh load (else it is the index's, which hashes the same text), and
// the program goes into the Blob in pieces, so the main thread does no more than it must. Not yet measured on the Quest
HOST.loadLate = async function (key, pk, url, fresh) {
  let txt;
  try {
    const r = await fetch(fresh ? url + '&fresh=' + Date.now() : url, { cache: fresh ? 'no-store' : 'default' });
    if (!r.ok) throw new Error(String(r.status));
    txt = await r.text();
  } catch (e) { throw new Error('Could not load the ' + key + ' story'); }
  const fp = fresh ? this.fingerprint(txt) : pk.files['main.js'];
  if (fresh && this.factories[key] && fp === this.fp[key] && this.packages.ran(key) === pk.fp) return false;
  const newer = () => new Error(`The ${pk.title} story needs a newer version of the app`);
  if (fp !== this.fp[key] && this.live && this.live.behind && this.live.behind()) throw newer();
  // (7 December 2026) the files of parts engine.js keeps apart that this text names (the globe's land), fetched beside it
  const need = this.mods.away(txt);
  const [E, ...L] = await Promise.all([this.mods.load('engine', true)].concat(need.map(m => this.mods.load(m, true))));
  if ((!E && this.mods.failed('engine')) || need.some((m, i) => !L[i] && this.mods.failed(m))) throw new Error('Could not load the ' + key + ' story');
  if (!E || typeof E.assemble !== 'function' || !(E.api >= pk.engine) || L.some(l => !l)) throw newer();
  this.mods.join();
  let prog;
  try { prog = E.assemble(txt, E.parts, E.kit); } catch (e) { throw new Error(`The ${key} story's file did not run (${e.message})`); }
  const src = URL.createObjectURL(new Blob([prog, '\n//# sourceURL=' + new URL(url, location.href).href], { type: 'text/javascript' }));
  try { return await this.loadSrc(key, pk, url, src, fp); } finally { URL.revokeObjectURL(src); }
};
