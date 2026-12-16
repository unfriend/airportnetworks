// Moving with the sticks in VR (v125: HOST.xr.walk, walking and walkWhy in index.html; a stick clicked twice, shared.js's
// sticks; the owner, 8 November 2026: "Add Movement in vr mode, maybe with sticks, switchable by double pressing a
// stick?"). In a page of its own with a pretend VR headset whose frames go first through the session's own
// requestAnimationFrame (the shell's hook, then its own callback) and then the story's frame with the same frame object,
// as three.js's would: a reference space that makes offset spaces, a new frame object each tick answering for the head,
// two controllers with gamepads and an anchor from where they really are. The frames' clock is the test's (60 a second);
// the clicks' is the page's (0.4 s for a double click)
if (runs('stick moving')) {
  const wp = await browser.newPage({ viewport: { width: 640, height: 400 } });
  wp.on('pageerror', e => errors.push('stick moving: ' + (e.stack || e.message)));
  wp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('stick moving: ' + m.text()); });
  const sx = s => wp.evaluate(s => HOST.cur.peek(s), s);
  const tick = (n, ms) => wp.evaluate(([n, ms]) => window.__wtick(n, ms), [n || 1, ms || 1000 / 60]);
  // (ready: what else to wait for inside the story before the pretend headset takes over, such as the studio's scene)
  const openW = async (key, hash, ready) => {
    await wp.goto('about:blank');
    await wp.goto(base + 'index.html#' + key + (hash || ''));
    await wp.waitForFunction(([k, r]) => typeof HOST !== 'undefined' && HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0 && !!XR.panelGroup' + (r ? ' && (' + r + ')' : '')), [key, ready || ''], { timeout: 60000 });
    await wp.evaluate(() => {
      const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion;
      // (the head starts at its seat, window.__xrSeat: off the origin and turned; the hands and the anchor are placed from
      // there, in the seat's frame)
      const S = window.__xrSeat, W = window.__w = { head: { p: [S.x, 1.6, S.z], yaw: S.yaw }, t: 5000, raf: [], last: null };
      const sp = name => ({ name, addEventListener() {}, removeEventListener() {} });
      const REF = W.ref = sp('local');
      REF.getOffsetReferenceSpace = T => Object.assign(sp('moved'), { base: REF, T });
      // a pose in a space: the reference space's own, or one offset from it (the inverse of its offset times the pose)
      const into = (s, m) => (s === REF ? m.clone() : s && s.base === REF ? new M4().fromArray(s.T.matrix).invert().multiply(m) : null);
      const pose = m => { if (!m) return null; const p = new V3(), q = new Q(); m.decompose(p, q, new V3()); return { transform: { position: { x: p.x, y: p.y, z: p.z, w: 1 }, orientation: { x: q.x, y: q.y, z: q.z, w: q.w }, matrix: Float32Array.from(m.elements) }, views: [], emulatedPosition: false }; };
      const at = (x, y, z, yaw) => new M4().compose(new V3(x, y, z), new Q().setFromAxisAngle(new V3(0, 1, 0), yaw || 0), new V3(1, 1, 1));
      const pad = () => ({ axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [] });
      const L = W.L = { handedness: 'left', targetRayMode: 'tracked-pointer', targetRaySpace: sp('Lray'), gripSpace: sp('Lgrip'), gamepad: pad() };
      const R = W.R = { handedness: 'right', targetRayMode: 'tracked-pointer', targetRaySpace: sp('Rray'), gripSpace: sp('Rgrip'), gamepad: pad() };
      W.anchor = sp('anchor');
      const seat = m => new M4().fromArray(S.m(m.elements));
      const real = W.real = new Map([[L.targetRaySpace, seat(at(-0.2, 1.1, -0.3))], [L.gripSpace, seat(at(-0.2, 1.1, -0.3))], [R.targetRaySpace, seat(at(0.2, 1.1, -0.3))], [R.gripSpace, seat(at(0.2, 1.1, -0.3))], [W.anchor, seat(at(0, 1, -2))]]);
      W.frame = () => ({ getViewerPose: s => pose(into(s, at(...W.head.p, W.head.yaw))), getPose: (s, b) => (real.has(s) ? pose(into(b, real.get(s))) : null), getJointPose: () => null });
      const ls = {};
      W.s = { visibilityState: 'visible', renderState: {}, environmentBlendMode: 'opaque', enabledFeatures: [], inputSources: [L, R],
        addEventListener(type, fn) { (ls[type] = ls[type] || []).push(fn); }, removeEventListener() {}, requestAnimationFrame: cb => W.raf.push(cb),
        fire(type, e) { for (const fn of ls[type] || []) fn(e); } };
      HOST.renderer.xr.getReferenceSpace = () => REF;
      HOST.renderer.setAnimationLoop(null);
      HOST.session = W.s; HOST.mode = 'immersive-vr';
      HOST.cur.peek('(XR.session = window.__w.s, XR.mode = "immersive-vr", xrEnterScene(), XR.stories = false, XR.inStory = true, APP.playing = false)');
      window.__wtick = (n = 1, ms = 1000 / 60) => {
        for (let i = 0; i < n; i++) {
          W.t += ms;
          const f = W.last = W.frame();
          for (const cb of W.raf.splice(0)) cb(W.t, f);
          if (W.pre) W.pre(f);   // (what three.js would do with the frame before the story's: the studio's controllers placed)
          HOST.cur.peek(`(() => {
            xrBegin(window.__w.last, ${ms / 1000});
            const hand = typeof xrPlaceGlobe === 'function', pn = performance.now();
            let S;
            if (APP.mode === 'story') { const ts = storyT(APP.t); S = storyState(ts); if (hand) xrPlaceGlobe(storyCam(ts)); else { xrPlace(storyCam(ts)); K.U.uTime.value = ts; updateSets(S, ts, 0.016, true); } }
            else { S = hand ? exploreStep(0.016) : exploreStep(0.016, pn); orbitStep(pn); if (hand) xrPlaceGlobe(orbit.cur); else { xrPlace(orbit.cur); updateSets(S, pn / 1000, 0.016, false); } }
            if (hand) applyUniforms(S, APP.mode === 'explore');
            GL.scene.updateMatrixWorld(true); xrUpdate(S); GL.scene.updateMatrixWorld(true);
          })()`);
        }
      };
      window.__wtick(3);
    });
  };
  // the head, a controller's ray and the anchor as three.js would see them now, in its reference space: positions and the
  // head's yaw (degrees, 0 facing -z, turning left positive)
  const SEEN = `(() => { const W = window.__w, f = W.last, p = x => x ? [x.transform.position.x, x.transform.position.y, x.transform.position.z] : null;
    const v = f.getViewerPose(W.ref), o = v.transform.orientation, fw = new THREE.Vector3(0, 0, -1).applyQuaternion(new THREE.Quaternion(o.x, o.y, o.z, o.w));
    return { head: p(v), yaw: Math.atan2(-fw.x, -fw.z) * 180 / Math.PI, ray: p(f.getPose(W.L.targetRaySpace, W.ref)), grip: p(f.getPose(W.R.gripSpace, W.ref)), anchor: p(f.getPose(W.anchor, W.ref)),
      story: HOST.cur.peek('XR.head.toArray()'), travel: HOST.xr.travel(), walking: HOST.xr.walking(), why: HOST.xr.walkWhy() }; })()`;
  const seen = () => wp.evaluate(s => eval(s), SEEN);
  const stick = (hand, x, y) => wp.evaluate(([hand, x, y]) => { const a = window.__w[hand].gamepad.axes; a[2] = x; a[3] = y; }, [hand, x, y]);
  // a stick's click (button 3) pressed and let go, once or twice in a row, one headset frame each (well within 0.4 s)
  const click = (hand, times) => wp.evaluate(([hand, times]) => { const b = window.__w[hand].gamepad.buttons[3];
    for (let k = 0; k < times; k++) { b.pressed = true; window.__wtick(1); b.pressed = false; window.__wtick(1); } }, [hand, times || 1]);
  const note = () => wp.evaluate(() => { const n = HOST.collab.notes().slice(-1)[0] || {}; return [n.title || '', n.text || ''].join(': '); });
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const noMove = t => !t.space && !t.x && !t.z && !t.yaw;   // (no travel: three.js's space is the real one)

  await step('stick moving: off by default; the left stick clicked twice turns it on and off (a notice, kept across a reload); one click opens the menu only after 0.4 s, two never', async () => {
    const bad = [];
    await openW('qubits');
    if (await wp.evaluate(() => HOST.xr.walk() || localStorage.getItem('xrWalk') !== null)) bad.push('not off by default');
    // one click: no menu at once, the menu 0.4 s later
    await click('L', 1);
    const m0 = await wp.evaluate(() => HOST.collab.menu);
    await wp.waitForTimeout(500); await tick(1);
    const m1 = await wp.evaluate(() => HOST.collab.menu);
    if (m0 || !m1) bad.push(`one click of the left stick: the menu open at once ${m0}, after 0.5 s ${m1}`);
    await wp.evaluate(() => HOST.collab.panelOpen(false)); await wp.waitForTimeout(500); await tick(1);
    // twice: on, its notice, and no menu, then or later
    await click('L', 2);
    // (its notice by its title: the session's own first notice, The menu, comes 2.5 s of real time in and may come after it
    // on a loaded machine, as the last notice)
    const on = await wp.evaluate(() => [HOST.xr.walk(), localStorage.getItem('xrWalk'), HOST.collab.menu]), n1 = await wp.evaluate(() => { const n = HOST.collab.notes().filter(x => /^Moving with the sticks/.test(x.title || '')).slice(-1)[0] || {}; return [n.title || '', n.text || ''].join(': '); });
    await wp.waitForTimeout(500); await tick(1);
    const m2 = await wp.evaluate(() => HOST.collab.menu);
    if (!(on[0] && on[1] === 'on' && !on[2] && !m2)) bad.push('the left stick clicked twice: ' + JSON.stringify({ on, menuLater: m2 }));
    if (!n1.startsWith('Moving with the sticks: on: Left stick: move. Right stick: turn.')) bad.push('its notice: ' + n1);
    // both sticks at once: one click, the menu once (open, not open and shut)
    await wp.evaluate(() => { const l = window.__w.L.gamepad.buttons[3], r = window.__w.R.gamepad.buttons[3]; l.pressed = r.pressed = true; window.__wtick(1); l.pressed = r.pressed = false; window.__wtick(1); });
    await wp.waitForTimeout(500); await tick(2);
    const both = await wp.evaluate(() => [HOST.collab.menu, HOST.xr.walk()]);
    if (!(both[0] && both[1])) bad.push('both sticks clicked at once: the menu open ' + both[0] + ', still moving ' + both[1]);
    await wp.evaluate(() => HOST.collab.panelOpen(false)); await wp.waitForTimeout(500); await tick(1);
    // kept across a reload; the left stick clicked twice turns it off (the right stick's double click is the spaceship's
    // since v132: the spaceship steps)
    await wp.reload(); await wp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.xr && HOST.curKey === 'qubits', null, { timeout: 60000 });
    if (!await wp.evaluate(() => HOST.xr.walk())) bad.push('not kept across a reload');
    await openW('qubits');
    await click('L', 2);
    const off = await wp.evaluate(() => [HOST.xr.walk(), localStorage.getItem('xrWalk')]), n2 = await note();
    if (off[0] || off[1] !== 'off' || !n2.startsWith('Moving with the sticks: off')) bad.push('the left stick clicked twice again: ' + JSON.stringify(off) + ' ' + n2);
    // two clicks 0.6 s apart: the menu twice (open, shut), never moving
    await wp.waitForTimeout(500);
    await click('L', 1); await wp.waitForTimeout(600); await tick(1);
    const a = await wp.evaluate(() => HOST.collab.menu);
    await click('L', 1); await wp.waitForTimeout(500); await tick(1);
    const b = await wp.evaluate(() => [HOST.collab.menu, HOST.xr.walk()]);
    if (!(a && !b[0] && !b[1])) bad.push('two clicks 0.6 s apart: ' + JSON.stringify({ first: a, second: b }));
    if (bad.length) errors.push(...bad.map(b => 'stick moving: ' + b));
  });

  await step('stick moving: the left stick moves you 1.5 m in a second where your head faces, the controllers with you, an anchor not; a flick of the right stick turns 30 degrees about your head', async () => {
    const bad = [];
    if (!await wp.evaluate(() => HOST.curKey === 'qubits' && !!window.__wtick)) await openW('qubits');
    await wp.evaluate(() => { HOST.xr.setWalk(true); HOST.xr.setTurn('steps'); HOST.xr.walkReset(); window.__w.head = { p: [0.3, 1.6, 0.2], yaw: 0.4 }; });   // (Turn: steps for the flicks; smooth, the default since v202, in the next step)
    await tick(2);
    const s0 = await seen();
    // forward, full push, 60 frames of 1/60 s
    await stick('L', 0, -1); await tick(60); await stick('L', 0, 0); await tick(1);
    const s1 = await seen(), want = [0.3 - 1.5 * Math.sin(0.4), 1.6, 0.2 - 1.5 * Math.cos(0.4)];
    if (!(s0.walking && dist(s1.head, want) < 0.05)) bad.push(`forward for a second: the head at ${s1.head.map(v => v.toFixed(3))}, not ${want.map(v => v.toFixed(3))} (walking ${s0.walking}, why '${s0.why}')`);
    if (dist(s1.story, s1.head) > 1e-3) bad.push('the story\'s head is not where three.js sees it: ' + JSON.stringify([s1.story, s1.head]));
    const moved = s1.head.map((v, k) => v - s0.head[k]);
    if (dist(s1.ray, s0.ray.map((v, k) => v + moved[k])) > 1e-3) bad.push('the left controller\'s ray did not come along: ' + JSON.stringify([s0.ray, s1.ray]));
    if (dist(s1.anchor, s0.anchor) > 1e-6) bad.push('the anchor moved: ' + JSON.stringify([s0.anchor, s1.anchor]));
    // half a push to the right: a quarter of the speed (the rate the push's square past the dead zone), to the right
    await stick('L', 0.6, 0); await tick(60); await stick('L', 0, 0); await tick(1);
    const s2 = await seen(), k = ((0.6 - 0.2) / 0.8) ** 2 * 1.5, right = [Math.cos(0.4), 0, -Math.sin(0.4)];
    if (dist(s2.head, s1.head.map((v, i) => v + right[i] * k)) > 0.03) bad.push(`a push of 0.6 to the right: ${dist(s2.head, s1.head).toFixed(3)} m, not ${k.toFixed(3)} m to the right`);
    // within the dead zone: nothing
    await stick('L', 0.15, -0.1); await tick(30); await stick('L', 0, 0); await tick(1);
    const s3 = await seen();
    if (dist(s3.head, s2.head) > 1e-6) bad.push('the dead zone moved you ' + dist(s3.head, s2.head));
    // the right stick: a flick right turns 30 degrees right about the head, held it turns no more; left turns back
    await stick('R', 0.9, 0); await tick(10);
    const s4 = await seen();
    await stick('R', 0, 0); await tick(1); await stick('R', -0.9, 0); await tick(1); await stick('R', 0, 0); await tick(1);
    const s5 = await seen(), d = (a, b) => ((a - b + 540) % 360) - 180;
    if (Math.abs(d(s4.yaw, s3.yaw) + 30) > 0.5 || dist(s4.head, s3.head) > 1e-3) bad.push(`a flick right: the head turned ${d(s4.yaw, s3.yaw).toFixed(2)} degrees and moved ${dist(s4.head, s3.head).toFixed(4)} m (not -30 about itself)`);
    if (Math.abs(d(s5.yaw, s3.yaw)) > 0.5 || dist(s5.head, s3.head) > 1e-3) bad.push(`and a flick left: ${d(s5.yaw, s3.yaw).toFixed(2)} degrees from before`);
    // turned, forward is the new facing: forward 0.5 s after a flick right
    await stick('R', 0.9, 0); await tick(1); await stick('R', 0, 0); await tick(1);
    const s6 = await seen();
    await stick('L', 0, -1); await tick(30); await stick('L', 0, 0); await tick(1);
    const s7 = await seen(), y6 = s6.yaw * Math.PI / 180, fw = [-Math.sin(y6), 0, -Math.cos(y6)];
    if (dist(s7.head, s6.head.map((v, i) => v + fw[i] * 0.75)) > 0.03) bad.push('forward after a turn is not where the head now faces: ' + JSON.stringify([s6, s7]));
    // the setting off: the sticks move nothing, and you stay where you moved to
    await wp.evaluate(() => HOST.xr.setWalk(false));
    await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await stick('R', 0.9, 0); await tick(2); await stick('R', 0, 0); await tick(1);
    const s8 = await seen();
    if (dist(s8.head, s7.head) > 1e-6 || Math.abs(d(s8.yaw, s7.yaw)) > 1e-3 || !s8.travel.space) bad.push('with the setting off: ' + JSON.stringify([s7.head, s8.head, s8.travel]));
    if (bad.length) errors.push(...bad.map(b => 'stick moving: ' + b));
  });

  await step('stick moving: Turn: smooth (the default, v202): the right stick turns you about your head as long as it is pushed, 90 degrees a second at full push, the push\'s square past a dead zone of 0.15, by the frame\'s time; the Settings tab\'s Turn row switches it; #turn= and xrTurn', async () => {
    const bad = [];
    const def = await wp.evaluate(() => { const v = localStorage.getItem('xrTurn'); localStorage.removeItem('xrTurn'); return v; });
    await openW('qubits', '&turn=smooth');
    await wp.evaluate(() => { HOST.xr.setWalk(true); HOST.xr.walkReset(); window.__w.head = { p: [0.3, 1.6, 0.2], yaw: 0.4 }; });
    await tick(2);
    const t0 = await seen(), d = (a, b) => ((a - b + 540) % 360) - 180;
    if (await wp.evaluate(() => HOST.xr.turn()) !== 'smooth' || def !== 'steps') bad.push('not smooth, or the last step\'s steps not stored: ' + JSON.stringify([await wp.evaluate(() => HOST.xr.turn()), def]));
    // full push right for 60 frames of 1/60 s: 90 degrees right, about the head
    await stick('R', 1, 0); await tick(60); await stick('R', 0, 0); await tick(1);
    const t1 = await seen();
    if (Math.abs(d(t1.yaw, t0.yaw) + 90) > 3 || dist(t1.head, t0.head) > 1e-3) bad.push(`a second at full push: turned ${d(t1.yaw, t0.yaw).toFixed(2)} degrees, moved ${dist(t1.head, t0.head).toFixed(4)} m (not -90 about itself)`);
    // half a push left for 60 frames: (0.5 - 0.15) / 0.85 squared of 90 degrees, to the left
    await stick('R', -0.5, 0); await tick(60); await stick('R', 0, 0); await tick(1);
    const t2 = await seen(), want = ((0.5 - 0.15) / 0.85) ** 2 * 90;
    if (Math.abs(d(t2.yaw, t1.yaw) - want) > 2) bad.push(`half a push left for a second: ${d(t2.yaw, t1.yaw).toFixed(2)} degrees, not ${want.toFixed(2)}`);
    // the dead zone: nothing
    await stick('R', 0.12, 0); await tick(30); await stick('R', 0, 0); await tick(1);
    const t3 = await seen();
    if (Math.abs(d(t3.yaw, t2.yaw)) > 1e-3) bad.push('the dead zone turned you ' + d(t3.yaw, t2.yaw));
    // the Settings tab's row: steps, stored; again: smooth
    const r = await wp.evaluate(async () => { HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); HOST.collab.menuTab('settings'); await new Promise(r => setTimeout(r, 300)); const out = []; for (let i = 0; i < 2; i++) { const b = HOST.collab.menuFind('turn'); out.push(b ? b.label : 'none'); if (b && b.fn) b.fn(); await new Promise(r => setTimeout(r, 100)); out.push(HOST.xr.turn() + '/' + localStorage.getItem('xrTurn')); } HOST.collab.panelOpen(false); return out.join('|'); });
    if (r !== 'Turn: smooth|steps/steps|Turn: steps|smooth/smooth') bad.push('the Settings tab\'s Turn row: ' + r);
    await wp.evaluate(() => HOST.xr.setTurn('steps'));   // (the steps below flick)
    if (bad.length) errors.push(...bad.map(b => 'stick moving: ' + b));
  });

  await step('stick moving: the airports\' explore spin and zoom wait while it applies, and work again once it is off; a carried globe follows only its carrying controller\'s stick in its side\'s role (left: size; right: up pushes away, v270), with no moving then', async () => {
    const bad = [];
    await openW('airports');
    await sx('(APP.enterExplore(), 0)'); await tick(3); await sx('(orbit.to = null, 0)');
    await wp.evaluate(() => { HOST.xr.setWalk(true); HOST.xr.walkReset(); });
    // the story's left controller is the session's left source, pointing down at the floor (at nothing)
    await sx(`(() => { const c = XR.ctrls[0]; c.src = window.__w.L; c.g.visible = true;
      c.g.matrix.compose(new THREE.Vector3(-0.2, 1.1, -0.3), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)), new THREE.Vector3(1, 1, 1));
      c.g.matrixWorld.copy(c.g.matrix); return 0; })()`);
    const o0 = await sx('orbit.cur.slice()'), t0 = await seen();
    await stick('L', 0.8, 0.5); await tick(20); await stick('L', 0, 0); await tick(1);
    const o1 = await sx('orbit.cur.slice()'), t1 = await seen();
    if (JSON.stringify(o1) !== JSON.stringify(o0) || dist(t1.head, t0.head) < 0.1) bad.push('walking: the explore view moved ' + JSON.stringify([o0, o1]) + ', you moved ' + dist(t1.head, t0.head).toFixed(3) + ' m');
    await wp.evaluate(() => HOST.xr.setWalk(false));
    await stick('L', 0.8, 0.5); await tick(20); await stick('L', 0, 0); await tick(1);
    const o2 = await sx('orbit.cur.slice()'), t2 = await seen();
    if (Math.abs(o2[0] - o1[0]) < 1 || Math.abs(o2[2] - o1[2]) < 1e-3 || dist(t2.head, t1.head) > 1e-6) bad.push('not walking: the explore view did not spin and zoom, or you moved: ' + JSON.stringify([o1, o2, dist(t2.head, t1.head)]));
    // the grip on the globe held (v270, T-16, D13/D14/D20): while you move with the sticks only the carrying controller's own
    // stick steers, in its side's role: the left one up sizes the globe up (its reach unchanged); you do not move
    await wp.evaluate(() => HOST.xr.setWalk(true));
    await sx('(XR.size = 1, XR.ctrls[0].hover = { kind: "globe", i: -1 }, xrGrab(XR.ctrls[0], true), 0)');
    await wp.evaluate(() => { window.__w.L.gamepad.buttons[1].pressed = true; window.__w.s.fire('squeezestart', { inputSource: window.__w.L }); });
    const r0 = await sx('XR.ctrls[0].grab ? [XR.ctrls[0].grab.reach, XR.size] : null'), t3 = await seen();
    await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await tick(1);
    const r1 = await sx('XR.ctrls[0].grab ? [XR.ctrls[0].grab.reach, XR.size] : null'), t4 = await seen();
    if (!(r0 && r0[0] === 1 && r0[1] === 1 && r1 && Math.abs(r1[0] - 1) < 1e-9 && r1[1] > 1.1) || dist(t4.head, t3.head) > 1e-6) bad.push(`the left grip held: [reach, size] ${JSON.stringify(r0)} -> ${JSON.stringify(r1)} (want the size up, the reach kept), you moved ${dist(t4.head, t3.head).toFixed(4)} m`);
    // let go (squeezeend; the button still reads pressed for a moment), the stick moves you again
    await sx('(xrGrab(XR.ctrls[0], false), 0)');
    await wp.evaluate(() => { window.__w.L.gamepad.buttons[1].pressed = false; window.__w.s.fire('squeezeend', { inputSource: window.__w.L }); });
    await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await tick(1);
    const t5 = await seen();
    if (dist(t5.head, t4.head) < 0.2) bad.push('let go, the stick did not move you again: ' + dist(t5.head, t4.head).toFixed(3));
    await sx('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[0].hover = null, 0)');
    // the right controller carrying: its stick up pushes the globe away (the reach grows), the size kept; you do not move
    await sx(`(() => { const c = XR.ctrls[1]; c.src = window.__w.R; c.g.visible = true;
      c.g.matrix.compose(new THREE.Vector3(0.2, 1.1, -0.3), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)), new THREE.Vector3(1, 1, 1));
      c.g.matrixWorld.copy(c.g.matrix); c.hover = { kind: "globe", i: -1 }; xrGrab(c, true); return 0; })()`);
    await wp.evaluate(() => { window.__w.R.gamepad.buttons[1].pressed = true; window.__w.s.fire('squeezestart', { inputSource: window.__w.R }); });
    const q0 = await sx('XR.ctrls[1].grab ? [XR.ctrls[1].grab.reach, XR.size] : null'), t6 = await seen();
    await stick('R', 0, -1); await tick(20); await stick('R', 0, 0); await tick(1);
    const q1 = await sx('XR.ctrls[1].grab ? [XR.ctrls[1].grab.reach, XR.size] : null'), t7 = await seen();
    if (!(q0 && q0[0] === 1 && q1 && q1[0] > 1.1 && Math.abs(q1[1] - q0[1]) < 1e-9) || dist(t7.head, t6.head) > 1e-6) bad.push(`the right grip held: [reach, size] ${JSON.stringify(q0)} -> ${JSON.stringify(q1)} (want the reach up: away; the size kept), you moved ${dist(t7.head, t6.head).toFixed(4)} m`);
    await sx('(xrGrab(XR.ctrls[1], false), 0)');
    await wp.evaluate(() => { window.__w.R.gamepad.buttons[1].pressed = false; window.__w.s.fire('squeezeend', { inputSource: window.__w.R }); });
    await sx('(XR.ctrls[1].src = null, XR.ctrls[1].g.visible = false, XR.ctrls[1].hover = null, XR.size = 1, 0)');
    if (bad.length) errors.push(...bad.map(b => 'stick moving: ' + b));
  });

  // (v270, T-12) a story's carried scene and panel with the sticks, as the studio's items since v269 (the owner, 3 December
  // 2026: the same in every story): airports in explore mode at the pretend headset's seat (off the origin, turned), the
  // right controller carrying the globe, moving with the sticks off. In the page: __sk.snap() (peeked in the story), the
  // scene's frame as placed (GL.world's turn in the room times the explore view's turn taken out: XR.rot times its facing,
  // D21), its middle (the placement point, and the view's target on it), the size, the reach, the panel; __sk.an(a, b),
  // what turned from a to b about which axis (the turn's axis against the placed frame's own axes as the code is meant to
  // choose them: upright nearest the vertical, facing nearest the line to the head; ties y, z, x), how far the middle
  // moved, the sense as seen from the head (the near side's and the top's way right), and the axis's angle from the content's
  // own pole (explore's el tips that, not the frame). A stick at 0.8 for 30 frames of 1/60 s: (0.6 / 0.8)^2 of 90 degrees a
  // second for 0.5 s, 0.4418 rad
  await step('stick moving: in a story a carried scene turns about its own axes (spin about its upright, tilt about the axis facing you, at el 0 and el 60; the middle kept), sizes within a quarter to four times, up pushes it away; the carrying trigger swaps the sticks with no jump and presses nothing; free moving off both spin and it stays; a panel pushes and spins, never sizes; the other stick\'s explore waits; a ship\'s stick reads nothing; flock carries only its panel; no allocation a frame', async () => {
    const bad = [];
    const SNAP = `(() => {
      const v = orbit.cur, D = Math.PI / 180, V = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), clamp(v[1], -85, 85) * D).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -v[0] * D));
      GL.scene.updateMatrixWorld(true);
      const Qw = GL.world.getWorldQuaternion(new THREE.Quaternion()), P = Qw.clone().multiply(V.clone().invert());
      const c = XR.ctrls.find(k => k.grab), G = c && c.grab;
      return { P: P.toArray(), Qw: Qw.toArray(), mid: GL.rig.localToWorld(XR.globeBase.clone().add(XR.globeOff)).toArray(), tgt: GL.world.localToWorld(XR.target.clone()).toArray(),
        size: XR.size, reach: G ? G.reach : null, target: G ? G.target : '', rot: XR.rot.toArray(), head: XR.head.toArray(), headQ: XR.headQ.toArray(), orbit: orbit.cur.slice(),
        pq: XR.panelGroup.getWorldQuaternion(new THREE.Quaternion()).toArray(), pp: XR.panelGroup.getWorldPosition(new THREE.Vector3()).toArray(), ps: XR.panelGroup.getWorldScale(new THREE.Vector3()).x,
        press: XR.ctrls.map(k => !!k.press), want: XR.ctrls.map(k => !!k.wantPress), held: !!orbit.held, sfx: SFXQ.n };
    })()`;
    const snap = () => sx(SNAP);
    const an = (a, b) => wp.evaluate(([a, b]) => window.__skAn(a, b), [a, b]);
    const R4 = x => Math.round(x * 1e4) / 1e4;
    const near = (x, want, rel) => Math.abs(x - want) <= rel * Math.abs(want);
    const WANT = 0.5625 * Math.PI / 2 * 0.5;   // (0.4418 rad)
    const run = async (hand, x, y, n) => { await stick(hand, x, y); await tick(n); await stick(hand, 0, 0); await tick(1); };
    const grip = (i, on, kind) => sx(`(() => { const c = XR.ctrls[${i}]; if (${on}) { c.hover = ${kind === 'panel' ? '{ kind: "panel", P: XR.main, x: 10, y: 10, point: XR.main.mesh.getWorldPosition(new THREE.Vector3()) }' : '{ kind: "globe", i: -1 }'}; xrGrab(c, true); } else xrGrab(c, false); return c.grab ? c.grab.target : ''; })()`);
    const squeeze = (hand, on) => wp.evaluate(([hand, on]) => { const W = window.__w; W[hand].gamepad.buttons[1].pressed = on; W.s.fire(on ? 'squeezestart' : 'squeezeend', { inputSource: W[hand] }); }, [hand, on]);
    const trig = (i, hand, on) => wp.evaluate(([i, hand, on]) => { const W = window.__w; W[hand].gamepad.buttons[0].pressed = on; W[hand].gamepad.buttons[0].value = on ? 1 : 0; HOST.cur.peek('XR.ctrls[' + i + '].g').dispatchEvent({ type: on ? 'selectstart' : 'selectend', data: W[hand] }); }, [i, hand, on]);
    // (the hands beside the head at its seat, pointing down at nothing: as three.js puts them, the seat's pose times theirs)
    const hands = () => sx(`(() => { const put = (c, s, x) => { c.src = s; c.g.visible = true; const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 1.1, -0.3), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)), new THREE.Vector3(1, 1, 1));
        c.g.matrix.fromArray(window.__xrSeat.m(m.elements)); c.g.matrixWorld.copy(c.g.matrix); };
      put(XR.ctrls[0], window.__w.L, -0.2); put(XR.ctrls[1], window.__w.R, 0.2); return 0; })()`);
    try {
      await openW('airports');
      await wp.evaluate(() => {
        window.__skAn = (a, b) => {
          const Q = x => new THREE.Quaternion().fromArray(x), V = x => new THREE.Vector3().fromArray(x), Y = new THREE.Vector3(0, 1, 0);
          const P0 = Q(a.P), D = Q(b.P).multiply(P0.clone().invert()).normalize();
          if (D.w < 0) D.set(-D.x, -D.y, -D.z, -D.w);
          const ang = 2 * Math.acos(Math.min(1, D.w)), s = Math.sqrt(Math.max(0, 1 - D.w * D.w)), u = s > 1e-12 ? new THREE.Vector3(D.x / s, D.y / s, D.z / s) : new THREE.Vector3();
          const e = [0, 1, 2].map(i => new THREE.Vector3(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(P0));
          const pick = (d, skip) => { let best = 1, bd = -1; for (const i of [1, 2, 0]) { if (i === skip) continue; const m = Math.abs(e[i].dot(d)); if (m > bd + 1e-9) { bd = m; best = i; } } return best; };
          const mid = V(a.mid), head = V(a.head), up = pick(Y, -1), toHead = head.clone().sub(mid).normalize(), face = pick(toHead, up);
          const right = new THREE.Vector3(1, 0, 0).applyQuaternion(Q(a.headQ)), hz = toHead.clone(); hz.y = 0; hz.normalize();
          const moved = p => p.clone().sub(mid).applyQuaternion(D).add(mid).sub(p).dot(right);
          const eU = e[up].clone().multiplyScalar(Math.sign(e[up].y) || 1), eU1 = eU.clone().applyQuaternion(D), pole = Y.clone().applyQuaternion(Q(a.Qw));
          return { ang, axUp: Math.abs(u.dot(e[up])), axFace: Math.abs(u.dot(e[face])), up, face, mid: V(b.mid).distanceTo(mid), tgt: V(b.tgt).distanceTo(V(a.tgt)),
            nearRight: moved(mid.clone().addScaledVector(hz, 0.2)), topRight: moved(mid.clone().addScaledVector(eU, 0.2)), lean: Math.abs(eU.angleTo(Y) - eU1.angleTo(Y)),
            pole: ang > 1e-9 ? Math.min(u.angleTo(pole), Math.PI - u.angleTo(pole)) : 0, toHead: Math.min(e[face].angleTo(toHead), Math.PI - e[face].angleTo(toHead)),
            vert: ang > 1e-9 ? Math.min(u.angleTo(Y), Math.PI - u.angleTo(Y)) : 0,
            far: V(b.mid).distanceTo(V(b.head)) - mid.distanceTo(head) };
        };
      });
      await sx('(APP.enterExplore(), 0)'); await tick(3);
      await sx('(orbit.to = null, orbit.cur[1] = 0, XR.size = 1, XR.globeOff.set(0, 0, 0), XR.rot.identity(), 0)');
      await wp.evaluate(() => { HOST.xr.setWalk(false); HOST.xr.setFree(true); });
      await hands(); await tick(3);
      if (await grip(1, true) !== 'globe') bad.push('the right grip did not take the globe');
      await squeeze('R', true); await tick(2);
      // the spin (the push stick's left and right): about its own upright, the middle kept, the near side right for x > 0
      let s0 = await snap();
      await run('R', 0.8, 0, 30);
      let s1 = await snap(), a = await an(s0, s1);
      if (!near(a.ang, WANT, 0.03) || a.axUp < 1 - 1e-6 || a.mid > 1e-6 || a.tgt > 1e-6 || a.lean > 1e-6 || !(a.nearRight > 0)) bad.push('spin (el 0): ' + JSON.stringify(a));
      // the tilt (the size stick's left and right, the other hand's): about its own axis facing you, clockwise as you see it
      s0 = await snap();
      await run('L', 0.8, 0, 30);
      s1 = await snap(); a = await an(s0, s1);
      if (!near(a.ang, WANT, 0.03) || a.axFace < 1 - 1e-6 || a.face === a.up || a.mid > 1e-6 || a.tgt > 1e-6 || !(a.topRight > 0) || a.toHead > 0.8) bad.push('tilt (el 0): ' + JSON.stringify(a));
      // the spin again, the frame tilted now: about its own upright, which leans, not the room's vertical (the review)
      s0 = await snap();
      await run('R', 0.8, 0, 30);
      s1 = await snap(); a = await an(s0, s1);
      if (!near(a.ang, WANT, 0.03) || a.axUp < 1 - 1e-6 || a.vert < 0.1 || a.mid > 1e-6 || !(a.nearRight > 0)) bad.push('spin with the frame tilted: about its own upright, not the room\'s vertical: ' + JSON.stringify(a));
      // at el 60 (explore's view pitched inside the frame): the spin still about the frame's upright, not the content's pole
      await grip(1, false); await sx('(orbit.cur[1] = 60, XR.rot.identity(), 0)'); await tick(3); await grip(1, true); await tick(1);
      s0 = await snap();
      await run('R', 0.8, 0, 30);
      s1 = await snap(); a = await an(s0, s1);
      if (!near(a.ang, WANT, 0.03) || a.axUp < 1 - 1e-6 || a.pole < 0.5 || a.mid > 1e-6 || a.tgt > 1e-6) bad.push('spin (el 60): about the placed frame\'s upright, not the content\'s pole: ' + JSON.stringify(a));
      await grip(1, false); await sx('(orbit.cur[1] = 0, XR.rot.identity(), 0)'); await tick(3); await grip(1, true); await tick(1);
      // the size (the size stick's up): twice in 1.5 s, the reach and the middle kept; it stops at four times, and at a quarter
      s0 = await snap();
      await run('L', 0, -1, 30);
      s1 = await snap(); a = await an(s0, s1);
      if (!near(s1.size / s0.size, Math.pow(2, 1 / 3), 0.01) || Math.abs(s1.reach - s0.reach) > 1e-9 || a.mid > 1e-6) bad.push('size up: ' + JSON.stringify({ size: [s0.size, s1.size], reach: [s0.reach, s1.reach], mid: a.mid }));
      await run('L', 0, -1, 240);
      const big = (await snap()).size;
      await run('L', 0, 1, 420);
      const small = (await snap()).size;
      if (big !== 4 || small !== 0.25) bad.push('the size stops at a quarter and four times: ' + JSON.stringify({ big, small }));
      await sx('(XR.size = 1, 0)'); await tick(2);
      // the push (the push stick's up): away from you, e^(1.5 x 0.5) the reach; down brings it back; the size kept
      s0 = await snap();
      await run('R', 0, -1, 30);
      s1 = await snap(); a = await an(s0, s1);
      if (!near(s1.reach / s0.reach, Math.exp(0.75), 0.02) || !(a.far > 0.1) || s1.size !== s0.size) bad.push('up pushes it away: ' + JSON.stringify({ reach: [s0.reach, s1.reach], far: a.far, size: [s0.size, s1.size] }));
      await run('R', 0, 1, 30);
      // the carrying hand's trigger held: no jump, the roles swapped (its stick's up sizes it, its left and right tilt it), and it
      // presses nothing
      await grip(1, false); await sx('(XR.globeOff.set(0, 0, 0), XR.rot.identity(), XR.size = 1, 0)'); await tick(2); await grip(1, true); await tick(1);
      s0 = await snap();
      await trig(1, 'R', true); await tick(2);
      s1 = await snap(); a = await an(s0, s1);
      if (a.ang > 1e-9 || a.mid > 1e-9 || s1.press[1] || s1.want[1]) bad.push('the carrying trigger pressed: a jump or a press ' + JSON.stringify({ ang: a.ang, mid: a.mid, press: s1.press, want: s1.want }));
      await run('R', 0, -1, 30);
      let s2 = await snap();
      if (!near(s2.size / s1.size, Math.pow(2, 1 / 3), 0.01) || Math.abs(s2.reach - s1.reach) > 1e-9) bad.push('the trigger held: the right stick\'s up did not size it: ' + JSON.stringify({ size: [s1.size, s2.size], reach: [s1.reach, s2.reach] }));
      await sx('(XR.size = 1, 0)'); await tick(1);
      s0 = await snap();
      await run('R', 0.8, 0, 30);
      s1 = await snap(); a = await an(s0, s1);
      if (!near(a.ang, WANT, 0.03) || a.axFace < 1 - 1e-6 || a.mid > 1e-6) bad.push('the trigger held: the right stick\'s left and right did not tilt it: ' + JSON.stringify(a));
      await trig(1, 'R', false); await tick(2);
      s2 = await snap();
      if (s2.press.some(Boolean) || s2.sfx !== s0.sfx || s2.held) bad.push('the carrying trigger let go: a press, a sound or a drag ' + JSON.stringify({ press: s2.press, sfx: [s0.sfx, s2.sfx], held: s2.held }));
      // a press begun before the grip (the trigger on the globe: explore's drag) is dropped as the carry begins: no click
      await grip(1, false); await tick(1);
      await sx(`(() => { const c = XR.ctrls[1]; GL.scene.updateMatrixWorld(true); const m = GL.rig.localToWorld(XR.globeBase.clone().add(XR.globeOff)), o = XR.head.clone().add(new THREE.Vector3(0, -0.4, 0));
        c.g.matrix.lookAt(o, m, new THREE.Vector3(0, 1, 0)); c.g.matrix.setPosition(o); c.g.matrixWorld.copy(c.g.matrix); return 0; })()`);
      await tick(2);
      const pre = await snap();
      await trig(1, 'R', true); await tick(2);
      const dragged = await snap();
      await grip(1, true); await tick(1);
      const took = await snap();
      await trig(1, 'R', false); await tick(2);
      const after = await snap();
      if (!dragged.press[1] || !dragged.held) bad.push('(set-up) the trigger on the globe did not start explore\'s drag: ' + JSON.stringify({ press: dragged.press, held: dragged.held, hover: await sx('XR.ctrls[1].hover && XR.ctrls[1].hover.kind') }));
      else if (took.press[1] || took.held || after.press[1] || after.held || after.sfx !== pre.sfx || took.target !== 'globe') bad.push('a press begun before the grip: not dropped, or a click as the trigger came up ' + JSON.stringify({ took: [took.press, took.held, took.target], after: [after.press, after.held], sfx: [pre.sfx, after.sfx] }));
      await hands(); await tick(1);
      // the other hand's explore stick waits while one carries; once nothing is carried it spins and zooms again
      s0 = await snap();
      await run('L', 0.8, 0.5, 20);
      s1 = await snap();
      await grip(1, false); await squeeze('R', false); await tick(2);
      const s3 = await snap();
      await run('L', 0.8, 0.5, 20);
      const s4 = await snap();
      if (JSON.stringify(s1.orbit) !== JSON.stringify(s0.orbit)) bad.push('the other stick moved explore\'s view while one carried: ' + JSON.stringify([s0.orbit, s1.orbit]));
      if (Math.abs(s4.orbit[0] - s3.orbit[0]) < 1) bad.push('nothing carried, the stick did not spin explore\'s view: ' + JSON.stringify([s3.orbit, s4.orbit]));
      // a controller a spaceship flies with: its stick steers nothing
      await sx('(XR.globeOff.set(0, 0, 0), XR.rot.identity(), XR.size = 1, 0)'); await tick(2);
      await grip(1, true); await squeeze('R', true); await tick(1);
      await wp.evaluate(() => HOST.mods && HOST.mods.xr && HOST.mods.xr());   // (ships.js, loaded on demand as a session's start would)
      await wp.waitForFunction(() => HOST.ships && typeof HOST.ships.claims === 'function', null, { timeout: 15000 }).catch(() => {});
      const ships = await wp.evaluate(() => { const was = HOST.ships; window.__shipsWas = was; HOST.ships = Object.assign(Object.create(was || null), { claims: s => s === window.__w.R }); return !!was; });
      s0 = await snap();
      await run('R', 0.8, -1, 30);
      s1 = await snap(); a = await an(s0, s1);
      await wp.evaluate(() => { HOST.ships = window.__shipsWas; });
      if (a.ang > 1e-9 || s1.reach !== s0.reach || s1.size !== s0.size) bad.push('a ship\'s stick steered the carry: ' + JSON.stringify({ ang: a.ang, reach: [s0.reach, s1.reach], size: [s0.size, s1.size], ships }));
      // no allocation a frame: THREE's vectors, turns and matrices made inside carry over 60 carried frames, the sticks pushed
      // or not (carry wrapped for the count, then put back)
      const made = async push => {
        await sx('(window.__carry0 = carry, carry = function (c, dt) { window.__inC = 1; try { return window.__carry0(c, dt); } finally { window.__inC = 0; } }, 0)');
        await wp.evaluate(() => { const T = THREE, n = window.__made = { n: 0 }; window.__keep = {}; for (const k of ['Vector3', 'Quaternion', 'Matrix4', 'Euler']) { const B = T[k]; window.__keep[k] = B; T[k] = class extends B { constructor(...a) { super(...a); if (window.__inC) n.n++; } }; } });
        try { if (push) { await stick('R', 0.8, -0.6); await stick('L', 0.7, -0.6); } await tick(60); }
        finally { await wp.evaluate(() => { for (const k in window.__keep) THREE[k] = window.__keep[k]; }); await sx('(carry = window.__carry0, 0)'); await stick('R', 0, 0); await stick('L', 0, 0); }
        return wp.evaluate(() => window.__made.n);
      };
      await tick(2);
      const m0 = await made(false), m1 = await made(true);
      if (m1 || m0) bad.push('the sticks made garbage a frame: THREE objects over 60 carried frames ' + JSON.stringify({ still: m0, pushed: m1 }));
      await grip(1, false); await sx('(XR.globeOff.set(0, 0, 0), XR.rot.identity(), XR.size = 1, 0)'); await tick(2);
      // Free moving off: both sticks' left and right spin it about its upright; XR.rot stays a pure yaw; the spin stays after
      // letting go; switched on mid-carry, nothing jumps
      await wp.evaluate(() => HOST.xr.setFree(false)); await tick(3);
      await grip(1, true); await tick(1);
      s0 = await snap();
      await run('R', 0.8, 0, 30);
      s1 = await snap(); a = await an(s0, s1);
      await run('L', 0.8, 0, 30);
      s2 = await snap();
      const b = await an(s1, s2), yaw = s2.rot;
      if (!near(a.ang, WANT, 0.03) || a.axUp < 1 - 1e-6 || a.mid > 1e-6 || a.lean > 1e-6 || !(a.nearRight > 0) || !near(b.ang, WANT, 0.03) || b.axUp < 1 - 1e-6 || Math.abs(yaw[0]) > 1e-9 || Math.abs(yaw[2]) > 1e-9) bad.push('free moving off: both sticks spin about the upright, XR.rot a pure yaw: ' + JSON.stringify({ a, b, rot: yaw.map(R4) }));
      await grip(1, false); await squeeze('R', false); await tick(5);
      const s5 = await snap(), kept = await an(s2, s5);
      if (kept.ang > 1e-6) bad.push('free moving off: the spin did not stay after letting go ' + JSON.stringify(kept));
      await grip(1, true); await squeeze('R', true); await tick(1);
      s0 = await snap();
      await wp.evaluate(() => HOST.xr.setFree(true)); await tick(3);
      s1 = await snap(); a = await an(s0, s1);
      if (a.ang > 1e-6 || a.mid > 1e-6) bad.push('Free moving switched on mid-carry: a jump ' + JSON.stringify(a));
      await grip(1, false); await squeeze('R', false); await tick(1);
      // the panel: up pushes it away, left and right spin it, never a size; with Free moving off its spin survives a new grip
      await sx('(XR.size = 1, 0)');
      if (await grip(1, true, 'panel') !== 'panel') bad.push('the right grip did not take the panel');
      await squeeze('R', true); await tick(1);
      s0 = await snap();
      await run('R', 0, -1, 30);
      s1 = await snap();
      await run('L', 0, -1, 30);
      s2 = await snap();
      const pd = s => Math.hypot(s.pp[0] - s.head[0], s.pp[1] - s.head[1], s.pp[2] - s.head[2]);
      if (!(pd(s1) > pd(s0) + 0.1) || Math.abs(s2.ps - s0.ps) > 1e-9 || s2.size !== 1) bad.push('the panel: up pushes it away, never a size ' + JSON.stringify({ d: [pd(s0), pd(s1)].map(R4), scale: [s0.ps, s2.ps], size: s2.size }));
      await run('R', 0, 1, 30);
      s0 = await snap();
      await run('R', 0.8, 0, 30);
      s1 = await snap();
      const pa = (x, y) => { const q0 = new Float64Array(x), q1 = new Float64Array(y), d = Math.abs(q0[0] * q1[0] + q0[1] * q1[1] + q0[2] * q1[2] + q0[3] * q1[3]); return 2 * Math.acos(Math.min(1, d)); };
      // (its turn about the room's vertical, the panel upright, and its near side, towards you, going right for x > 0)
      const pt = ab => wp.evaluate(([a, b]) => { const Q = x => new THREE.Quaternion().fromArray(x), V = x => new THREE.Vector3().fromArray(x);
        const D = Q(b.pq).multiply(Q(a.pq).invert()).normalize(), s = Math.sqrt(Math.max(0, 1 - D.w * D.w)), u = s > 1e-12 ? new THREE.Vector3(D.x, D.y, D.z).divideScalar(s) : new THREE.Vector3();
        const p = V(a.pp), toHead = V(a.head).sub(p); toHead.y = 0; toHead.normalize();
        const n = p.clone().addScaledVector(toHead, 0.2), right = new THREE.Vector3(1, 0, 0).applyQuaternion(Q(a.headQ));
        return { vert: Math.min(u.angleTo(new THREE.Vector3(0, 1, 0)), Math.PI - u.angleTo(new THREE.Vector3(0, 1, 0))), nearRight: n.clone().sub(p).applyQuaternion(D).add(p).sub(n).dot(right) }; }, ab);
      const ps1 = await pt([s0, s1]);
      if (!near(pa(s0.pq, s1.pq), WANT, 0.05) || ps1.vert > 1e-3 || !(ps1.nearRight > 0)) bad.push('the panel: the stick did not spin it about the vertical, its near side going right ' + JSON.stringify({ turn: R4(pa(s0.pq, s1.pq)), vert: R4(ps1.vert), nearRight: R4(ps1.nearRight) }));
      // (v270 review: Free moving switched off mid-carry, the panel upright: neither its place nor its yaw jumps)
      await wp.evaluate(() => HOST.xr.setFree(false)); await tick(3);
      s2 = await snap();
      const pm = Math.hypot(s2.pp[0] - s1.pp[0], s2.pp[1] - s1.pp[1], s2.pp[2] - s1.pp[2]);
      if (pa(s1.pq, s2.pq) > 1e-4 || pm > 1e-6) bad.push('the panel: Free moving switched off mid-carry, it turned or moved ' + JSON.stringify({ turn: pa(s1.pq, s2.pq), moved: pm }));
      await grip(1, false); await squeeze('R', false);
      await wp.evaluate(() => HOST.xr.setFree(false)); await tick(3);
      await grip(1, true, 'panel'); await squeeze('R', true); await tick(1);
      const t0 = await snap(), sp0 = await sx('XR.pSpin');
      await run('R', 0.8, 0, 30);
      s1 = await snap();
      const ps0 = await pt([t0, s1]);   // (v270 review: spun at all, and its sense, with Free moving off too)
      if (!near(pa(t0.pq, s1.pq), WANT, 0.05) || ps0.vert > 1e-3 || !(ps0.nearRight > 0)) bad.push('the panel, free moving off: the stick did not spin it about the vertical, its near side going right ' + JSON.stringify({ turn: R4(pa(t0.pq, s1.pq)), vert: R4(ps0.vert), nearRight: R4(ps0.nearRight) }));
      await grip(1, false); await squeeze('R', false); await tick(2);
      await grip(1, true, 'panel'); await squeeze('R', true); await tick(3);
      s2 = await snap();
      if (pa(s1.pq, s2.pq) > 1e-4 || Math.abs(s2.pq[0]) > 1e-6 || Math.abs(s2.pq[2]) > 1e-6) bad.push('the panel, free moving off: its spin did not survive a new grip, or it leans ' + JSON.stringify({ d: pa(s1.pq, s2.pq), q: s2.pq.map(R4) }));
      await grip(1, false); await squeeze('R', false);
      // (v270 review: the spin kept at letting go goes only when the panel is turned elsewhere: xrPanelPose given the yaw it
      // was let go at, a room's rounded echo of it or across the wrap at half a turn keeps XR.pSpin; a real turn drops it)
      const pk = await sx(`(() => { const s = XR.pSpin, y = XR.pYaw, p = XR.panelGroup.position.clone(), d = y - yawOf(XR.panelGroup.quaternion, 0);
        const t = (y0, y1) => { XR.pSpin = s; XR.pYaw = y0; xrPanelPose(p, y1); return XR.pSpin; };
        const r = { s, dy: Math.atan2(Math.sin(d), Math.cos(d)), echo: t(y, y + 0.0004), wrap: t(3.1410, -3.1410), turned: t(y, y + 0.3) };
        XR.pSpin = s; XR.pYaw = y; xrPanelPose(p, y); return r; })()`);
      if (!near(pk.s - sp0, WANT, 0.05) || Math.abs(pk.dy) > 1e-6 || pk.echo !== pk.s || pk.wrap !== pk.s || pk.turned !== 0) bad.push('the panel, free moving off: the kept spin (XR.pSpin, XR.pYaw at letting go) not kept on its own yaw\'s echo, or kept when turned elsewhere ' + JSON.stringify(pk));
      await wp.evaluate(() => HOST.xr.setFree(true)); await tick(2);
      await sx('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[1].src = null, XR.ctrls[1].g.visible = false, 0)');
      // flock, a life-size story: its scene is never carried (the grip on it takes nothing), its panel is, and spins
      await openW('flock');
      await wp.evaluate(() => { HOST.xr.setWalk(false); HOST.xr.setFree(true); });
      await hands(); await tick(2);
      const fg = await grip(1, true);
      await grip(1, false);
      const fp = await grip(1, true, 'panel');
      await squeeze('R', true); await tick(1);
      const f0 = await sx('XR.panelGroup.getWorldQuaternion(new THREE.Quaternion()).toArray()');
      await run('R', 0.8, 0, 30);
      const f1 = await sx('XR.panelGroup.getWorldQuaternion(new THREE.Quaternion()).toArray()');
      if (fg || fp !== 'panel' || !near(pa(f0, f1), WANT, 0.05)) bad.push('flock: the scene carried, or the panel not spun: ' + JSON.stringify({ scene: fg, panel: fp, turn: R4(pa(f0, f1)) }));
      await grip(1, false); await squeeze('R', false);
      await sx('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[1].src = null, XR.ctrls[1].g.visible = false, 0)');
      // the dive, not Around you (its scene carried then: xrGrabScene is diveSur()): its own stick zoom (diveSticks) reads nothing
      // while a controller carries (the right stick pushes the left hand's carry instead), and zooms again once nothing is; a
      // ladder press the trigger began before the grip is dropped as the carry begins: the ladder settles (no hold left, h 0),
      // no landmark glide when the trigger comes up (trigFree, the dive's xrReleaseScene). diveSticks called as its updateSets
      // would in a session (the pretend one does not present)
      await openW('dive');
      await wp.evaluate(() => { HOST.xr.setWalk(false); HOST.xr.setFree(true); });
      await sx('(APP.enterExplore(), DSUR.on = false, 0)'); await tick(3);
      await hands(); await tick(2);
      const dz = '[X.ze, X.zh, XR.ctrls[0].grab ? XR.ctrls[0].grab.reach : null, !!XR.ctrls[1].press]';
      const dg = await grip(0, true);
      await squeeze('L', true); await tick(1);
      const d0 = await sx(dz);
      await stick('R', 0, -1); await sx('(diveSticks(0.1), diveSticks(0.1), 0)'); await tick(20);
      const d1 = await sx(dz);
      await stick('R', 0, 0); await sx('(diveSticks(0.1), 0)'); await tick(1);
      if (dg !== 'globe' || d1[0] !== d0[0] || d1[1] || !(d1[2] > d0[2] * 1.5)) bad.push('the dive: its stick zoomed while the left hand carried, or the right stick did not push the carry away: ' + JSON.stringify({ grip: dg, before: d0, after: d1 }));
      await grip(0, false); await squeeze('L', false); await tick(1);
      const z0 = await sx('X.ze');
      await stick('R', 0, -1); await sx('(diveSticks(0.1), 0)'); const z1 = await sx('X.ze');
      await stick('R', 0, 0); await sx('(diveSticks(0.1), 0)');
      if (!(z1 > z0 || z1 < z0)) bad.push('the dive: nothing carried, its stick did not zoom (the check above cannot fail): ' + JSON.stringify([z0, z1]));
      await sx('(diveTarget(X.ze, 2), XR.ctrls[1].press = { kind: "ladder", h: { z: X.ze - 1, mark: -1 }, y0: X.ze, moved: false }, 0)');
      await trig(1, 'R', true);
      const l0 = await sx('[X.ze, X.zh]');
      const lg = await grip(1, true);
      await squeeze('R', true); await tick(1);
      await trig(1, 'R', false); await tick(2);
      const l1 = await sx('[X.ze, X.zh, !!XR.ctrls[1].press, XR.ctrls[1].wantPress]');
      if (lg !== 'globe' || l0[1] !== 1 || l1[0] !== l0[0] || l1[1] !== 0 || l1[2] || l1[3]) bad.push('the dive: a ladder press held into the grip did not settle, or glided on the trigger\'s release: ' + JSON.stringify({ grip: lg, before: l0, after: l1 }));
      await grip(1, false); await squeeze('R', false);
      await sx('(DSUR.on = true, XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[1].src = null, XR.ctrls[1].g.visible = false, 0)');
    } catch (e) { bad.push('threw: ' + String(e && e.stack || e).slice(0, 600)); }
    if (bad.length) errors.push(...bad.map(b => 'stick moving: in a story: ' + b));
  });
  // (v270, T-12b) the hint words that name the sticks fit their boxes (D17), broken into lines by the story's own wrapLines
  // in B612 (textBlock's way, measured in the page: Node has no canvas, and B612 is proportional): the generic xrHint and
  // the own hints of airports, proteins, spatial, flock, robots and tutorial, Free moving on and off, at 22 px in the main
  // panel's width less 88, two lines at most; the room's gripHint there and in the pass story's box (21 px, less 320 more,
  // three lines at most); the pass story's hints in English and German in its box, three lines at most
  await step('stick moving: the hints that name the sticks fit their boxes in both languages (two lines on the panel, three in the pass story\'s box)', async () => {
    const bad = [];
    const src = await wp.evaluate(() => fetch('shared.js').then(r => r.text()));
    const GRIP = ['Trigger (or pinch): use buttons. Grip: carry this panel for everyone. Sticks: push and spin.',
      'Trigger (or pinch): use buttons. Grip: carry the scene for everyone. Sticks: size and tilt, push and spin; trigger swaps them.',
      'Trigger (or pinch): use buttons. Grip: carry the scene for everyone. Sticks: size and spin, push and spin; trigger swaps them.'];
    for (const g of GRIP) { const [a, b] = g.split('Grip: '); if (!src.includes('Grip: ' + b.split(' Sticks:')[0]) || !src.includes(b.includes('size and') ? 'Sticks: size and \' + (freeNow() ? \'tilt\' : \'spin\') + \', push and spin; trigger swaps them.' : 'Sticks: push and spin.')) bad.push('gripHint\'s words in shared.js are not the ones measured: ' + g); }
    const fit = (key, hints, px, cut, max) => wp.evaluate(async ([key, hints, px, cut, max]) => {
      const P = s => HOST.cur.peek(s), vf = P('vfont');
      await document.fonts.load(vf(px)); await document.fonts.ready;
      const cv = document.createElement('canvas'), ctx = cv.getContext('2d'), wl = P('wrapLines'), W = P('XR.main.w') - 88 - cut;
      ctx.font = vf(px);
      return { b612: document.fonts.check(vf(px)), W, over: hints.map(t => [t, wl(ctx, t, W).length]).filter(x => x[1] > max) };
    }, [key, hints, px, cut, max]);
    for (const key of ['nmd', 'airports', 'proteins', 'spatial', 'flock', 'robots', 'tutorial', 'pass']) {
      await wp.goto('about:blank');
      await wp.goto(base + 'index.html#' + key);
      await wp.waitForFunction(k => typeof HOST !== 'undefined' && HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof ST !== "undefined" && !!XR.panelGroup && !!XR.main'), key, { timeout: 60000 });
      let hints;
      if (key === 'pass') hints = await sx('["xr.hint", "xr.hint.free", "xr.hint.fish", "xr.hint.fish.free", "xr.hint.fish.room", "xr.hint.anchor"].flatMap(k => STR[k].slice(0, 2))');
      else hints = await sx('(() => { const was = XR.free, out = []; try { XR.free = true; out.push(xrHint()); XR.free = false; out.push(xrHint()); } finally { XR.free = was; } return out; })()');
      const r = key === 'pass' ? await fit(key, hints.concat(GRIP), 21, 320, 3) : await fit(key, hints.concat(key === 'nmd' ? GRIP : []), 22, 0, 2);
      if (!r.b612 || r.over.length || hints.length < 2 || hints.some(h => typeof h !== 'string' || !/Sticks?|stick|Stick|Sticks/.test(h) && !/Anchored|Verankert|verankert/.test(h))) bad.push(key + ': ' + JSON.stringify({ b612: r.b612, width: r.W, over: r.over, n: hints.length }));
      if (key !== 'pass' && !hints.some(h => /stick/i.test(h))) bad.push(key + ': its hint names no sticks: ' + JSON.stringify(hints));
    }
    if (bad.length) errors.push(...bad.map(b => 'stick moving: hints: ' + b));
  });
  await step('stick moving: in a shared room elsewhere it moves you (moved and turned, the travel gone as the room is joined, and again as another is; the row pressable), in the room with the others nothing (back where you stand); nothing in AR or where the story moves you itself (ownSticks); the menu\'s row, greyed there; #walk=on and off', async () => {
    const bad = [];
    await openW('qubits');
    await wp.evaluate(() => { HOST.xr.setWalk(true); HOST.xr.walkReset(); });
    await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await tick(1);
    const s0 = await seen();
    if (!(s0.walking && s0.travel.space && Math.abs(s0.travel.z) + Math.abs(s0.travel.x) > 0.3)) bad.push('it did not move you first: ' + JSON.stringify(s0.travel));
    // the menu's row (Settings): on, pressable
    await wp.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); }); await tick(2);
    const row = () => wp.evaluate(() => { const r = HOST.collab.menuFind('walk'); return r ? (r.fn ? 'on' : 'greyed') : 'none'; });
    const r1 = await row();
    await wp.evaluate(() => { const r = HOST.collab.menuFind('walk'); if (r && r.fn) r.fn(); }); await tick(2);
    const w1 = await wp.evaluate(() => HOST.xr.walk());
    await wp.evaluate(() => { const r = HOST.collab.menuFind('walk'); if (r && r.fn) r.fn(); }); await tick(2);
    const w2 = await wp.evaluate(() => HOST.xr.walk());
    if (r1 !== 'on' || w1 || !w2) bad.push(`the menu's row: ${r1}, pressed ${w1}, again ${w2}`);
    // a shared room (v128; the owner, 9 November 2026: "should also work in shared rooms everywhere when the user is in vr
    // and not in the same room"), this headset elsewhere (HOST.collab.here() false: VR answered "Somewhere else", or not
    // yet): the travel goes as the room is joined (its frame is made from where you really stand), then the left stick
    // moves you 1.5 m where you face, a flick turns you 30 degrees, the row pressable; in the room with the others
    // (here() true: "In this room"): back where you stand and nothing moves, the row greyed
    // moved and turned just before the room is joined (a flick right too), so the join's reset has travel to take back
    await stick('R', 0.9, 0); await tick(3); await stick('R', 0, 0); await tick(1);
    const p0 = await seen(), dg = (a, b) => ((a - b + 540) % 360) - 180;
    // (where you really stand: the seat, window.__xrSeat, off the origin and turned: H0 and Y0; 1.5 m ahead of it, AHEAD)
    const [H0, Y0] = await wp.evaluate(() => [[window.__xrSeat.x, 1.6, window.__xrSeat.z], window.__xrSeat.deg]);
    const AHEAD = [H0[0] - 1.5 * Math.sin(Y0 * Math.PI / 180), 1.6, H0[2] - 1.5 * Math.cos(Y0 * Math.PI / 180)];
    if (noMove(p0.travel) || dist(p0.head, H0) < 0.3 || Math.abs(dg(p0.yaw, Y0) + 30) > 0.5) bad.push('not moved and turned before the room is joined: ' + JSON.stringify({ travel: p0.travel, head: p0.head, yaw: p0.yaw }));
    await wp.waitForTimeout(500);
    await wp.evaluate(() => { const C = HOST.collab; window.__room = { joined: Object.getOwnPropertyDescriptor(C, 'joined'), code: Object.getOwnPropertyDescriptor(C, 'code'), here: C.here };
      window.__code = 'WLK'; Object.defineProperty(C, 'joined', { get: () => true, configurable: true }); Object.defineProperty(C, 'code', { get: () => window.__code, configurable: true });
      window.__here = false; C.here = () => window.__here === true; });
    try {
      await tick(2);
      const e0 = await seen();
      if (e0.why !== '' || !e0.walking || !noMove(e0.travel) || dist(e0.head, H0) > 1e-6 || Math.abs(dg(e0.yaw, Y0)) > 1e-3) bad.push('a shared room joined, elsewhere: ' + JSON.stringify({ why: e0.why, walking: e0.walking, travel: e0.travel, head: e0.head, yaw: e0.yaw }) + ' (want it applying, the travel gone: back where you stand)');
      await stick('L', 0, -1); await tick(60); await stick('L', 0, 0); await tick(1);
      const e1 = await seen();
      if (dist(e1.head, AHEAD) > 0.05) bad.push('elsewhere in a room, forward for a second: the head at ' + e1.head.map(v => v.toFixed(3)) + ', not ' + AHEAD.map(v => v.toFixed(3)) + ' (1.5 m ahead of where you stand)');
      await stick('R', 0.9, 0); await tick(3); await stick('R', 0, 0); await tick(1);
      const e2 = await seen();
      if (Math.abs(dg(e2.yaw, e1.yaw) + 30) > 0.5 || dist(e2.head, e1.head) > 1e-3) bad.push(`elsewhere in a room, a flick right: turned ${dg(e2.yaw, e1.yaw).toFixed(2)} degrees, moved ${dist(e2.head, e1.head).toFixed(4)} m`);
      const er = await row();
      if (er !== 'on') bad.push('elsewhere in a room, the menu\'s row is ' + er + ', not pressable');
      // another room joined while moved (WLK to WLB, still elsewhere): the travel gone again, back where you stand; then
      // moved and turned once more, so answering "In this room" below has travel to take back
      await wp.evaluate(() => { window.__code = 'WLB'; }); await tick(2);
      const b0 = await seen();
      if (b0.why !== '' || !b0.walking || !noMove(b0.travel) || dist(b0.head, H0) > 1e-6 || Math.abs(dg(b0.yaw, Y0)) > 1e-3) bad.push('another room joined while moved: ' + JSON.stringify({ why: b0.why, walking: b0.walking, travel: b0.travel, head: b0.head, yaw: b0.yaw }) + ' (want the travel gone)');
      await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await stick('R', 0.9, 0); await tick(3); await stick('R', 0, 0); await tick(1);
      const b1 = await seen();
      if (noMove(b1.travel) || dist(b1.head, H0) < 0.3 || Math.abs(dg(b1.yaw, Y0) + 30) > 0.5) bad.push('in the other room, the sticks did not move and turn you: ' + JSON.stringify({ travel: b1.travel, head: b1.head, yaw: b1.yaw }));
      // answered "In this room": back where you stand, the sticks move nothing, two clicks say why, the row greyed
      await wp.waitForTimeout(500);
      await wp.evaluate(() => { window.__here = true; }); await tick(2);
      const h0 = await seen();
      await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await stick('R', 0.9, 0); await tick(2); await stick('R', 0, 0); await tick(1);
      const h1 = await seen();
      await click('L', 2);
      const hn = await note(), hr = await row(), hw = await wp.evaluate(() => HOST.xr.walk());
      if (h0.why !== 'room' || h0.walking || !noMove(h0.travel) || dist(h0.head, H0) > 1e-6 || Math.abs(dg(h0.yaw, Y0)) > 1e-3) bad.push('in the room with the others: not back where you stand: ' + JSON.stringify({ why: h0.why, travel: h0.travel, head: h0.head, yaw: h0.yaw }));
      if (dist(h1.head, h0.head) > 1e-6 || Math.abs(h1.yaw - h0.yaw) > 1e-3 || !noMove(h1.travel)) bad.push('in the room with the others, the sticks moved you: ' + JSON.stringify([h0.head, h1.head, h1.travel]));
      if (hn !== 'Moving with the sticks: Not while you are in the room with the others: there you walk for real.' || !hw) bad.push(`in the room with the others, two clicks said '${hn}' and left it ${hw ? 'on' : 'off'}`);
      if (hr !== 'none') bad.push('in the room with the others, the menu\'s row is ' + hr + ', not greyed');
      // elsewhere again: it applies again, from where you really stand
      await wp.evaluate(() => { window.__here = false; }); await tick(1);
      await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await tick(1);
      const e3 = await seen();
      if (e3.why !== '' || dist(e3.head, h1.head) < 0.3) bad.push('elsewhere again, the stick did not move you: ' + JSON.stringify({ why: e3.why, head: [h1.head, e3.head] }));
    } finally {
      await wp.evaluate(() => { const C = HOST.collab, S = window.__room; Object.defineProperty(C, 'joined', S.joined); Object.defineProperty(C, 'code', S.code); C.here = S.here; });
    }
    await tick(1);
    // each place where it does not apply: the sticks move nothing, two clicks say why, the row greyed (none: no region)
    const cases = [
      ['AR', () => { window.__w.s.environmentBlendMode = 'alpha-blend'; HOST.mode = 'immersive-ar'; }, () => { window.__w.s.environmentBlendMode = 'opaque'; HOST.mode = 'immersive-vr'; }, 'ar', 'Not in AR'],
      ['a page with its own sticks', () => { HOST.cur.ownSticks = true; }, () => { delete HOST.cur.ownSticks; }, 'own', 'Not here'],
      // (a shared room's with an older shared.js, which says nothing of here(): any room, as before v128)
      ['a shared room, an older shared.js', () => { window.__joined = Object.getOwnPropertyDescriptor(HOST.collab, 'joined'); window.__hereFn = HOST.collab.here; delete HOST.collab.here; Object.defineProperty(HOST.collab, 'joined', { get: () => true, configurable: true }); },
        () => { Object.defineProperty(HOST.collab, 'joined', window.__joined); HOST.collab.here = window.__hereFn; }, 'room', 'Not while you are in the room with the others'],
    ];
    const SEAT0 = await wp.evaluate(() => [window.__xrSeat.x, 1.6, window.__xrSeat.z]);   // (where you really stand: the seat)
    for (const [where, on, off, why, says] of cases) {
      await wp.waitForTimeout(500);
      const a = await seen();
      await wp.evaluate(on); await tick(1);
      await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await stick('R', 0.9, 0); await tick(2); await stick('R', 0, 0); await tick(1);
      const b = await seen();
      await click('L', 2);
      const n = await note(), r = await row(), w = await wp.evaluate(() => HOST.xr.walk());
      await wp.evaluate(off); await tick(1);
      const room = where.startsWith('a shared room');
      if (b.why !== why || b.walking) bad.push(`${where}: walkWhy '${b.why}', walking ${b.walking}`);
      if (room ? (b.travel.space || b.travel.x || b.travel.z || b.travel.yaw || dist(b.head, SEAT0) > 1e-6) : dist(b.head, a.head) > 1e-6 || Math.abs(b.yaw - a.yaw) > 1e-3)
        bad.push(`${where}: ${room ? 'not back where you stand' : 'the sticks moved you'}: ` + JSON.stringify([a.head, b.head, b.travel]));
      if (!n.startsWith('Moving with the sticks: ' + says) || !w) bad.push(`${where}: two clicks said '${n}' and left it ${w ? 'on' : 'off'}`);
      if (r !== 'none') bad.push(`${where}: the menu's row is ${r}, not greyed`);
    }
    await wp.evaluate(() => HOST.collab.panelOpen(false));
    // the studio switches its sticks with the setting (its returned object's sticks, in its own words), never ownSticks
    if (!await wp.evaluate(async () => { const t = await (await fetch('stories/studio.js')).text(); return /\n {2}sticks: \{\n {4}say: on => /.test(t) && /\n {4}note: '/.test(t) && !/\n {2}ownSticks: /.test(t); })) bad.push('the studio does not say sticks: { say, note } (or still says ownSticks)');
    // a link
    await openW('qubits', '&walk=off');
    const l1 = await wp.evaluate(() => HOST.xr.walk());
    await openW('qubits', '&walk=on');
    const l2 = await wp.evaluate(() => [HOST.xr.walk(), HOST.xr.walking()]);
    if (l1 || !l2[0] || !l2[1]) bad.push('#walk=off then on: ' + JSON.stringify([l1, l2]));
    await wp.evaluate(() => { try { localStorage.removeItem('xrWalk'); } catch (e) { /* storage blocked */ } });
    if (bad.length) errors.push(...bad.map(b => 'stick moving: ' + b));
  });

  // the studio (v125; the owner, 8 November 2026: "i want stick movement in studio mode too, just make it switchable with
  // the double stick click"): a stick clicked twice (the same setting, HOST.xr.walk) switches its sticks between its own
  // (walk, turn, steer what you carry) and moving you, also while something is carried, which comes along in the hand. The
  // studio moves you itself (its scene, XR.walk, as its own walk does), in a shared room too, so the shell's travel stays
  // as it is. The test scene, editing on; the pretend controllers pointing down at the floor in front, placed each frame
  // where the frame puts them, as three.js would
  const STU_HASH = '&scenes=tools/studio/test/scenes&scene=test&edit';
  const stuOpen = async () => {
    await openW('studio', STU_HASH, 'typeof STUDIO !== "undefined" && STUDIO.ready() && STU.items.has("box001") && !!STU.items.get("box001").model');
    await sx(`(() => { APP.enterExplore(); setEdit(true);
      const W = window.__w, V = THREE.Vector3, Q = THREE.Quaternion, M = THREE.Matrix4, down = new Q().setFromAxisAngle(new V(1, 0, 0), -Math.PI / 2);
      W.real.set(W.L.targetRaySpace, new M().compose(new V(-0.2, 1.1, -0.3), down, new V(1, 1, 1)));
      W.real.set(W.R.targetRaySpace, new M().compose(new V(0.2, 1.1, -0.3), down, new V(1, 1, 1)));
      XR.ctrls[0].src = W.L; XR.ctrls[1].src = W.R; XR.ctrls[0].g.visible = XR.ctrls[1].g.visible = true;
      W.pre = f => { for (const c of XR.ctrls.slice(0, 2)) { const p = c.src && f.getPose(c.src.targetRaySpace, W.ref); if (p) { c.g.matrix.fromArray(p.transform.matrix); c.g.matrixWorld.copy(c.g.matrix); } } };
      return 0; })()`);
    await tick(3);
  };
  // XR.walk, the head in the scene's frame (where you are in it) and its yaw there (degrees, turning left positive), the
  // box's place in three.js's space and in the scene and its yaw there, the right hand's place, the carry's reach, size
  // and turn, the sticks' mode (stickMode) and the card's line under Carry it
  const stuSeen = () => sx(`(() => { const it = STU.items.get('box001'), c = XR.ctrls[1], g = c.grab, B = [], V = THREE.Vector3; holdBlocks(it, B, false);
    GL.scene.updateMatrixWorld(true);
    const wq = GL.world.getWorldQuaternion(new THREE.Quaternion()).invert(), fw = new V(0, 0, -1).applyQuaternion(XR.headQ).applyQuaternion(wq);
    const bq = it.holder.getWorldQuaternion(new THREE.Quaternion()).premultiply(wq), bf = new V(0, 0, -1).applyQuaternion(bq);
    return { walk: [XR.walk.x, XR.walk.z, XR.walk.yaw], hs: GL.world.worldToLocal(XR.head.clone()).toArray(), hy: Math.atan2(-fw.x, -fw.z) * 180 / Math.PI,
      box: it.holder.getWorldPosition(new V()).toArray(), boxP: GL.world.worldToLocal(it.holder.getWorldPosition(new V())).toArray(), by: Math.atan2(-bf.x, -bf.z) * 180 / Math.PI,
      hand: new V().setFromMatrixPosition(c.g.matrix).toArray(), grab: g ? [g.target, g.id, g.reach, g.kz, g.sq ? g.sq.angleTo(new THREE.Quaternion()) : g.sth] : null, mode: stickMode(),
      card: B.map(b => b.p || '').join(' | ') }; })()`);
  const grabBox = on => sx(on ? `(XR.ctrls[1].hover = { kind: 'item', id: 'box001' }, xrGrab(XR.ctrls[1], true), window.__w.R.gamepad.buttons[1].pressed = true, window.__w.s.fire('squeezestart', { inputSource: window.__w.R }), XR.ctrls[1].grab ? XR.ctrls[1].grab.id : '')`
    : `(xrGrab(XR.ctrls[1], false), window.__w.R.gamepad.buttons[1].pressed = false, window.__w.s.fire('squeezeend', { inputSource: window.__w.R }), 0)`);
  // the menu's Moving with the sticks row (Settings): pressable, greyed or none
  const rowOK = async () => {
    await wp.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); });
    await tick(2);
    return wp.evaluate(() => { const r = HOST.collab.menuFind('walk'); HOST.collab.panelOpen(false); return r ? (r.fn ? 'on' : 'greyed') : 'none'; });
  };
  const rel = u => u.box.map((v, k) => v - u.hand[k]), dg = (x, y) => ((x - y + 540) % 360) - 180, flat = a => [a[0], 0, a[2]];
  const noTravel = t => !t.space && !t.x && !t.z && !t.yaw;
  // the studio's sticks, one way and the other, at the pretend headset as it stands (outside a room, or at a pretend
  // station): its own walk, two clicks to moving you (its words; nothing jumps), the left stick 1.5 m through the scene,
  // a flick right 30 degrees about the head, a carried box not steered but coming along in the hand (also through a
  // turn), two clicks back (nothing jumps), the box steered again; the shell's travel never moving; bad gathers what failed
  const stuBothWays = async (bad, where) => {
    await wp.evaluate(() => { HOST.xr.setWalk(false); });
    await tick(2);
    const w0 = await wp.evaluate(() => [HOST.xr.walk(), HOST.xr.walkWhy(), HOST.xr.walking(), HOST.xr.walkSelf(), typeof (HOST.cur.sticks && HOST.cur.sticks.say)]);
    if (w0[0] || w0[1] !== '' || w0[2] || w0[3] || w0[4] !== 'function') bad.push(where + ': the studio\'s sticks to start with: ' + JSON.stringify(w0) + ' (want off, why \'\', not walking, its sticks said)');
    const row0 = await rowOK();
    if (row0 !== 'on') bad.push(where + ': the menu\'s row in the studio is ' + row0 + ', not pressable');
    // its own: the left stick walks you through the scene (XR.walk), the shell moves nothing
    const a0 = await seen(), u0 = await stuSeen();
    await stick('L', 0, -1); await tick(60); await stick('L', 0, 0); await tick(1);
    const a1 = await seen(), u1 = await stuSeen();
    if (u1.mode !== 'own' || Math.abs(dist(flat(u1.hs), flat(u0.hs)) - 1.5) > 0.03 || dist(a1.head, a0.head) > 1e-6 || !noTravel(a1.travel)) bad.push(where + ': the studio\'s own walk: ' + JSON.stringify({ mode: u1.mode, hs: [u0.hs, u1.hs], head: [a0.head, a1.head], travel: a1.travel }));
    if (!/^Sticks: the studio's\. Carried, the sticks steer it: .*Click the left stick twice to move with them instead\.$/.test(u1.card.split(' | ').pop())) bad.push(where + ': the card under Carry it, the studio\'s: ' + u1.card);
    // clicked twice: moving you, its words; nothing jumps
    await click('L', 2);
    const n1 = await note(), a2 = await seen(), u2 = await stuSeen();
    if (!(await wp.evaluate(() => HOST.xr.walk() && HOST.xr.walkSelf())) || n1 !== 'Sticks: moving you: Left stick: move. Right stick: turn. Click the left stick twice for the studio\'s.') bad.push(where + ': clicked twice: ' + n1);
    if (u2.mode !== 'move' || !a2.walking || dist(a2.head, a1.head) > 1e-6 || dist(u2.walk, u1.walk) > 1e-9) bad.push(where + ': switching to moving moved something: ' + JSON.stringify({ mode: u2.mode, head: [a1.head, a2.head], walk: [u1.walk, u2.walk] }));
    if (!/^Sticks: moving you\. Carried, it comes along/.test(u2.card.split(' | ').pop())) bad.push(where + ': the card under Carry it, moving: ' + u2.card);
    if (await rowOK() !== 'on') bad.push(where + ': the menu\'s row, moving: greyed');
    // moving: the left stick 1.5 m through the scene in a second where the head faces, the right a 30 degree flick about
    // the head; three.js's head and the shell's travel as they were (the studio moves its scene)
    await stick('L', 0, -1); await tick(60); await stick('L', 0, 0); await tick(1);
    const a3 = await seen(), u3 = await stuSeen(), y2 = u2.hy * Math.PI / 180, fw = [-Math.sin(y2) * 1.5, 0, -Math.cos(y2) * 1.5];
    if (dist(flat(u3.hs), flat(u2.hs).map((v, k) => v + fw[k])) > 0.05 || dist(a3.head, a2.head) > 1e-6 || !noTravel(a3.travel)) bad.push(where + ': moving, the left stick: ' + JSON.stringify({ hs: [u2.hs, u3.hs], hy: u2.hy, head: [a2.head, a3.head], travel: a3.travel }));
    await stick('R', 0.9, 0); await tick(3); await stick('R', 0, 0); await tick(1);
    const u4 = await stuSeen();
    if (Math.abs(dg(u4.hy, u3.hy) + 30) > 0.5 || dist(flat(u4.hs), flat(u3.hs)) > 1e-3) bad.push(`${where}: moving, a flick right: turned ${dg(u4.hy, u3.hy).toFixed(2)} degrees in the scene and moved ${dist(flat(u4.hs), flat(u3.hs)).toFixed(4)} m (not -30 about the head)`);
    // the box carried (the grip held, as the shell hears it): the left stick moves you all the same, the right stick up
    // pushes nothing; the box stays in the hand, so it comes along through the scene; a flick turns it with you
    const g0 = await grabBox(true); await tick(2);
    const u5 = await stuSeen();
    await stick('L', 0, -1); await stick('R', 0, -1); await tick(60); await stick('L', 0, 0); await stick('R', 0, 0); await tick(2);
    const u6 = await stuSeen();
    if (g0 !== 'box001') bad.push(where + ': the grip did not take the box');
    if (Math.abs(dist(flat(u6.hs), flat(u5.hs)) - 1.5) > 0.05) bad.push(where + ': carrying, the left stick did not move you 1.5 m through the scene: ' + dist(flat(u6.hs), flat(u5.hs)).toFixed(3));
    if (!u6.grab || u6.grab[2] !== 1 || u6.grab[3] !== 1 || u6.grab[4] !== 0) bad.push(where + ': moving, the sticks steered the box: ' + JSON.stringify(u6.grab));
    if (dist(rel(u6), rel(u5)) > 1e-3 || Math.abs(dist(u6.boxP, u5.boxP) - 1.5) > 0.05) bad.push(where + ': the box did not come along in the hand: ' + JSON.stringify({ rel: [rel(u5), rel(u6)], scene: [u5.boxP, u6.boxP] }));
    await stick('R', 0.9, 0); await tick(3); await stick('R', 0, 0); await tick(2);
    const u7 = await stuSeen();
    if (dist(rel(u7), rel(u6)) > 1e-3 || Math.abs(dg(u7.by, u6.by) + 30) > 0.5) bad.push(`${where}: carrying, a flick right: the box ${dist(rel(u7), rel(u6)).toFixed(4)} m from where the hand holds it, turned ${dg(u7.by, u6.by).toFixed(2)} degrees in the scene (not -30 with you)`);
    // clicked twice again (still carrying): the studio's, its words; nothing jumps; the right stick up pushes the box away
    await click('L', 2);
    const n2 = await note(), a8 = await seen(), u8 = await stuSeen();
    if (await wp.evaluate(() => HOST.xr.walk()) || n2 !== 'Sticks: the studio\'s: Walk, turn, steer what you carry. Click the left stick twice to move with them.') bad.push(where + ': clicked twice again: ' + n2);
    if (u8.mode !== 'own' || dist(u8.walk, u7.walk) > 1e-9 || dist(u8.box, u7.box) > 1e-6 || !noTravel(a8.travel)) bad.push(where + ': switching back moved something: ' + JSON.stringify({ walk: [u7.walk, u8.walk], box: [u7.box, u8.box], travel: a8.travel }));
    await stick('R', 0, -1); await tick(30); await stick('R', 0, 0); await tick(1);
    const u9 = await stuSeen();
    if (!u9.grab || !(u9.grab[2] > 2) || dist(u9.walk, u8.walk) > 1e-9) bad.push(where + ': the studio\'s sticks again: the reach ' + (u9.grab && u9.grab[2]) + ', XR.walk ' + JSON.stringify([u8.walk, u9.walk]));
    await grabBox(false); await tick(1);
    await sx('(() => { while (UNDO.length) undo(); return 0; })()');
  };

  await step('stick moving: in the studio a stick clicked twice switches its sticks (its words, the row pressable): its own walk, then moving you through the scene (the left stick 1.5 m, the right a 30 degree flick, the shell\'s travel still); a carried box not steered but coming along in the hand; switched back, steering again; no jump either way; Recenter back where you stand', async () => {
    const bad = [];
    await stuOpen();
    await wp.evaluate(() => HOST.xr.walkReset());
    await stuBothWays(bad, 'outside a room');
    // Recenter: back where you stand in the scene (XR.walk none)
    await sx('(xrRecenterAsk(), 0)'); await tick(2);
    const r = await stuSeen();
    if (r.walk.some(v => Math.abs(v) > 1e-9)) bad.push('Recenter did not take the walk back: ' + JSON.stringify(r.walk));
    if (bad.length) errors.push(...bad.map(b => 'stick moving: ' + b));
  });

  // the studio's sticks on a carried thing (the owner, 3 December 2026: "the stick should always turn an item around its
  // own axis"; the carrying hand's trigger swaps the two sticks): the box tilted beforehand by 35 degrees (and turned 20),
  // free moving on, carried by the right hand at the pretend headset's seat (off the origin, turned 37 degrees). In the
  // page: __stk.pose(id), its turn and middle in three.js's space (the room); __stk.an(a, b, head), what turned from pose a
  // to b: its own upright axis and its own axis facing head (each chosen from a as the code is meant to: nearest the
  // vertical, then of the others nearest the line from its middle to the head; ties y, z, x), how far each moved in the
  // room, the sense of the turn about each (as signed: up, towards the head), the angle, how far the middle moved, the
  // upright axis's angle from the vertical and how far its top went to the right as seen from the head
  await step('stick moving: in the studio a carried thing turns about its own axes: the push stick\'s left and right spin it about its own upright axis, the size stick\'s tilt it about its own axis facing you (the axis and the middle kept, the rate, the sense); the carrying hand\'s trigger swaps the two sticks (no jump) and selects nothing; a cube and a group stay level; free moving off both spin, the tilt kept; the axes kept while both turn it; the swapped left stick pushes; a trigger pressed before the grip fires nothing; a path recorded on the floor only spins; one Undo step; locked refused; the card and the foot say it', async () => {
    const bad = [];
    await stuOpen();
    await wp.evaluate(() => { HOST.xr.setWalk(false); HOST.xr.setFree(true); });
    await tick(2);
    await sx(`(window.__stk = {
      pose(id) { const it = STU.items.get(id), V = THREE.Vector3, g = XR.ctrls[1].grab; GL.scene.updateMatrixWorld(true);
        return { q: it.holder.getWorldQuaternion(new THREE.Quaternion()).toArray(), m: GL.world.localToWorld(itemTopInto(it, new V(), true)).toArray(), head: XR.head.toArray(),
          sel: STU.sel, kz: g ? g.kz : null, reach: g ? g.reach : null, sq: g && g.sq ? g.sq.angleTo(new THREE.Quaternion()) : null }; },
      an(a, b, head) {
        const Q = THREE.Quaternion, V = THREE.Vector3, qa = new Q(...a.q).normalize(), qb = new Q(...b.q).normalize(), ma = new V(...a.m), mb = new V(...b.m), H = new V(...head), E = [new V(1, 0, 0), new V(0, 1, 0), new V(0, 0, 1)];
        const near = (d, skip) => { let i = -1, bd = -1; for (const k of [1, 2, 0]) { if (k === skip) continue; const v = Math.abs(E[k].clone().applyQuaternion(qa).dot(d)); if (v > bd + 1e-9) { bd = v; i = k; } }
          return { i, own: E[i].clone().multiplyScalar(E[i].clone().applyQuaternion(qa).dot(d) < 0 ? -1 : 1) }; };
        const up = near(new V(0, 1, 0), -1), face = near(H.clone().sub(ma).normalize(), up.i), d = qa.clone().invert().multiply(qb), dv = new V(d.x, d.y, d.z).multiplyScalar(d.w < 0 ? -1 : 1);
        const keep = x => x.own.clone().applyQuaternion(qa).distanceTo(x.own.clone().applyQuaternion(qb)), upA = up.own.clone().applyQuaternion(qa), upB = up.own.clone().applyQuaternion(qb);
        const right = ma.clone().sub(H).normalize().cross(new V(0, 1, 0)).normalize();
        return { dq: Math.min(new THREE.Vector4(...a.q).sub(new THREE.Vector4(...b.q)).length(), new THREE.Vector4(...a.q).add(new THREE.Vector4(...b.q)).length()), up: up.i, face: face.i, upKeep: keep(up), faceKeep: keep(face), upSense: Math.sign(dv.dot(up.own)), faceSense: Math.sign(dv.dot(face.own)), ang: qa.angleTo(qb), mid: ma.distanceTo(mb),
          vert: upA.angleTo(new V(0, 1, 0)), topRight: upB.sub(upA).dot(right) };
      } }, 0)`);
    const SEAT = await wp.evaluate(() => [window.__xrSeat.x, 1.6, window.__xrSeat.z]);   // (the head: the seat, never the origin)
    const pose = id => sx(`window.__stk.pose('${id || 'box001'}')`), an = (a, b) => sx(`window.__stk.an(${JSON.stringify(a)}, ${JSON.stringify(b)}, ${JSON.stringify(SEAT)})`);
    const RATE = Math.PI / 2 / 60 * 30;   // (30 frames at 60 a second, a full push: 90 degrees a second; 45 degrees)
    const trig = (on, at) => sx(`(window.__w.R.gamepad.buttons[0].pressed = ${on}, window.__w.R.gamepad.buttons[0].value = ${on ? 1 : 0}, XR.ctrls[${at === undefined ? 1 : at}].g.dispatchEvent({ type: '${on ? 'selectstart' : 'selectend'}' }), 0)`);
    const turned = (r, axis, sense, what) => {
      const k = axis === 'up' ? 'upKeep' : 'faceKeep', s = axis === 'up' ? 'upSense' : 'faceSense';
      if (!(r[k] < 1e-6 && r.mid < 1e-6 && Math.abs(r.ang - RATE) < 1e-4 && r[s] === sense)) bad.push(`${what}: its own ${axis === 'up' ? 'upright' : 'facing'} axis moved ${r[k]} in the room, the middle ${r.mid}, turned ${r.ang} (want ${RATE}), the sense ${r[s]} (want ${sense}): ` + JSON.stringify(r));
    };
    // tilted beforehand: 35 degrees about a level line, then 20 about the vertical
    await sx(`(change(() => setObj('box001', { q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 20 * Math.PI / 180).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0.4).normalize(), 35 * Math.PI / 180)).toArray() })), 0)`);
    await tick(2);
    const rec0 = await sx(`JSON.stringify(STU.items.get('box001').rec)`), u0 = await sx('UNDO.length');
    if (await grabBox(true) !== 'box001') bad.push('the grip did not take the box');
    await tick(2);
    const p0 = await pose();
    if (dist(p0.head, SEAT) > 1e-6) bad.push('the head is not at the seat: ' + JSON.stringify(p0.head));
    // 1. the push stick (the right) right: SPIN about its own upright axis, not the room's vertical
    await stick('R', 1, 0); await tick(30); await stick('R', 0, 0); await tick(1);
    const p1 = await pose(), r1 = await an(p0, p1);
    turned(r1, 'up', 1, 'the push stick right (spin)');
    if (!(r1.vert > 0.3)) bad.push('the spin\'s axis was the room\'s vertical (the box was tilted): ' + r1.vert);
    // 2. the size stick (the left, the other hand's: it carries nothing) right: TILT about its own axis facing the seat,
    // clockwise as seen from there (its top to the right)
    await stick('L', 1, 0); await tick(30); await stick('L', 0, 0); await tick(1);
    const p2 = await pose(), r2 = await an(p1, p2);
    turned(r2, 'face', -1, 'the size stick right (tilt)');
    if (!(r2.topRight > 0.05)) bad.push('the tilt did not take its top to the right as seen from the seat: ' + r2.topRight);
    // 3 and 4. the carrying hand's trigger held: no jump, nothing selected or cleared (its ray is on the floor); the right
    // stick alone now sizes (up) and tilts (right), the reach kept
    await trig(true); await tick(2);
    const p3 = await pose(), r3 = await an(p2, p3);
    if (r3.dq > 1e-9 || r3.mid > 1e-9) bad.push('the trigger going down moved it: ' + JSON.stringify(r3));
    if (p3.sel !== 'box001') bad.push('the carrying hand\'s trigger changed the selection: \'' + p3.sel + '\'');
    await stick('R', 0, -1); await tick(30); await stick('R', 0, 0); await tick(1);
    const p4 = await pose();
    if (!(Math.abs(p4.kz - Math.exp(Math.LN2 / 1.5 * 0.5)) < 1e-6) || Math.abs(p4.reach - p3.reach) > 1e-12) bad.push(`swapped, the right stick up did not size it (kz ${p4.kz}, reach ${p3.reach} -> ${p4.reach})`);
    await stick('R', 1, 0); await tick(30); await stick('R', 0, 0); await tick(1);
    const p5 = await pose(), r5 = await an(p4, p5);
    turned(r5, 'face', -1, 'swapped, the right stick right (tilt)');
    // the left stick, now the push stick: right spins it
    await stick('L', 1, 0); await tick(30); await stick('L', 0, 0); await tick(1);
    const p6 = await pose(), r6 = await an(p5, p6);
    turned(r6, 'up', 1, 'swapped, the left stick right (spin)');
    // and its up pushes it away, the size kept (the whole role swapped, not only the left and right)
    await stick('L', 0, -1); await tick(30); await stick('L', 0, 0); await tick(1);
    const p6b = await pose();
    if (!(p6b.reach > p6.reach * 2) || Math.abs(p6b.kz - p6.kz) > 1e-12) bad.push(`swapped, the left stick up did not push it away: reach ${p6.reach} -> ${p6b.reach}, kz ${p6.kz} -> ${p6b.kz}`);
    await trig(false); await tick(2);
    const p7 = await pose(), r7 = await an(p6b, p7);
    if (r7.dq > 1e-9 || r7.mid > 1e-9 || p7.sel !== 'box001') bad.push('the trigger coming up moved it or changed the selection: ' + JSON.stringify([r7, p7.sel]));
    // let go of the trigger: the right stick pushes (up) and spins (right) again
    await stick('R', 1, 0); await tick(30); await stick('R', 0, 0); await tick(1);
    const p8 = await pose(), r8 = await an(p7, p8);
    turned(r8, 'up', 1, 'the trigger up again, the right stick right (spin)');
    await stick('R', 0, -1); await tick(30); await stick('R', 0, 0); await tick(1);
    const p9 = await pose();
    if (!(p9.reach > p8.reach * 2) || Math.abs(p9.kz - p8.kz) > 1e-12) bad.push(`the trigger up again, the right stick up did not push it away: reach ${p8.reach} -> ${p9.reach}, kz ${p8.kz} -> ${p9.kz}`);
    // the latch (D): the tilt and the spin pushed together for a second (90 degrees each): each axis stays the one chosen as
    // its stick left the dead zone, never the same for both, though its own upright axis is another one by then (a choice
    // made afresh every frame would follow it); back in the dead zone, both let go
    const lat = `(() => { const g = XR.ctrls[1].grab, q = STU.items.get('box001').holder.getWorldQuaternion(new THREE.Quaternion()), u = new THREE.Vector3(); ownUp(q, u); return [g.spOn, g.tlOn, g.spA.toArray(), g.tlA.toArray(), u.toArray()]; })()`;
    await stick('L', 1, 0); await stick('R', 1, 0); await tick(1);
    const la0 = await sx(lat);
    await tick(59);
    const la1 = await sx(lat);
    await stick('L', 0, 0); await stick('R', 0, 0); await tick(1);
    const la2 = await sx(lat);
    if (!(la0[0] && la0[1] && la1[0] && la1[1]) || dist(la0[2], la1[2]) > 0 || dist(la0[3], la1[3]) > 0 || !(dist(la0[2], la0[3]) > 1) || !(dist(la1[4], la1[2]) > 1) || la2[0] || la2[1]) bad.push('the axes were not kept while both sticks turned it (or not let go after): ' + JSON.stringify([la0, la1, la2]));
    // 6. let go: one Undo step, its record the whole turn as shown (a peer sees what the carrier sees); Undo puts it back
    await grabBox(false); await tick(1);
    const w = await sx(`(() => { const it = STU.items.get('box001'); return [UNDO.length, new THREE.Quaternion(...it.rec.q).normalize().angleTo(it.holder.quaternion), it.rec.s]; })()`);
    if (w[0] !== u0 + 1) bad.push('the carry was not one Undo step: ' + (w[0] - u0));
    if (!(w[1] < 2e-4)) bad.push('its record does not hold the turn it shows: ' + w[1]);
    await sx('(undo(), 0)'); await tick(1);
    if (await sx(`JSON.stringify(STU.items.get('box001').rec)`) !== rec0) bad.push('Undo did not put the carry back');
    // 4. let go, the right trigger selects again (on the floor: none)
    await sx(`(select('box001'), 0)`); await trig(true); await tick(1); await trig(false); await tick(1);
    if (await sx('STU.sel') !== '') bad.push('let go, the right trigger did not select again (on the floor: none): \'' + (await sx('STU.sel')) + '\'');
    // 4 (more). the trigger pressed before the grip (the ray on the cube) and let go during the carry fires nothing, nor
    // does a trigger pulled during the carry with its ray on another item
    await trig(true);
    const c0 = await sx(`(XR.ctrls[1].hover = { kind: 'item', id: 'cube01' }, xrGrab(XR.ctrls[1], true), XR.ctrls[1].grab ? XR.ctrls[1].grab.id : '')`);
    await tick(1);
    const ts1 = await sx('STU.sel');
    await trig(false); await tick(1);
    const ts2 = await sx('STU.sel');
    await sx(`(XR.ctrls[1].hover = { kind: 'item', id: 'box001' }, 0)`); await trig(true); await trig(false); await tick(1);
    const ts3 = await sx('STU.sel');
    if (ts1 !== 'cube01' || ts2 !== ts1 || ts3 !== ts1) bad.push('the carrying hand\'s trigger (pressed before the grip, or on another item) changed the selection: ' + JSON.stringify([ts1, ts2, ts3]));
    // 5. a trigger cube: both sticks' left and right spin it, level
    const q0 = await pose('cube01');
    await stick('L', 1, 0); await tick(30); await stick('L', 0, 0); await stick('R', 1, 0); await tick(30); await stick('R', 0, 0); await tick(1);
    const q1 = await pose('cube01'), rc = await an(q0, q1);
    const lv = await sx(`(() => { const h = STU.items.get('cube01').holder.quaternion; return Math.hypot(h.x, h.z); })()`);
    if (c0 !== 'cube01' || lv > 1e-9 || rc.upKeep > 1e-9 || Math.abs(rc.ang - 2 * RATE) > 1e-4 || rc.upSense !== 1) bad.push('a cube under both sticks\' left and right: not spun level: ' + JSON.stringify({ c0, lv, rc }));
    await sx('(xrGrab(XR.ctrls[1], false), undo(), 0)'); await tick(1);
    // a group (the box and the cube): both sticks spin it about its pivot, level (its T.th), the members kept level
    const gr = await sx(`(() => { change(() => putItem('grpstk', 'g', norm('g', { name: 'Pair', items: ['box001', 'cube01'] }))); select(''); XR.ctrls[1].hover = { kind: 'item', id: 'box001' }; xrGrab(XR.ctrls[1], true);
      const g = STU.items.get('grpstk'); return [XR.ctrls[1].grab ? XR.ctrls[1].grab.target : '', g.T.th]; })()`);
    await tick(1);
    const gq0 = await pose();
    await stick('L', 1, 0); await tick(30); await stick('L', 0, 0); await stick('R', 1, 0); await tick(30); await stick('R', 0, 0); await tick(1);
    const gth = await sx(`STU.items.get('grpstk').T.th`), gq1 = await pose(), rg = await an(gq0, gq1);
    const glv = await sx(`(() => { const h = STU.items.get('cube01').holder.quaternion; return Math.hypot(h.x, h.z); })()`);
    // (the box turned with the group about the vertical only: its tilt from the vertical kept)
    if (gr[0] !== 'group' || Math.abs(gth - gr[1] - 2 * RATE) > 1e-4 || glv > 1e-6 || Math.abs(rg.ang - 2 * RATE) > 1e-3 || Math.abs(rg.vert - (await an(gq1, gq1)).vert) > 1e-6) bad.push('a group under both sticks\' left and right: ' + JSON.stringify({ gr, gth, glv, rg }));
    await sx('(xrGrab(XR.ctrls[1], false), undo(), undo(), 0)'); await tick(1);
    // free moving off: the tilted box spins about its own upright axis on both sticks, its tilt kept
    await wp.evaluate(() => HOST.xr.setFree(false)); await tick(1);
    if (await grabBox(true) !== 'box001') bad.push('free moving off, the grip did not take the box');
    await tick(1);
    const f0 = await pose();
    await stick('L', 1, 0); await tick(30); await stick('L', 0, 0); await tick(1);
    const f1 = await pose(), rf1 = await an(f0, f1);
    turned(rf1, 'up', 1, 'free moving off, the size stick right (spin)');
    await stick('R', 1, 0); await tick(30); await stick('R', 0, 0); await tick(1);
    const f2 = await pose(), rf2 = await an(f1, f2);
    turned(rf2, 'up', 1, 'free moving off, the push stick right (spin)');
    if (Math.abs(rf2.vert - rf1.vert) > 1e-6 || !(rf1.vert > 0.3)) bad.push('free moving off, the tilt was not kept: ' + [rf1.vert, rf2.vert]);
    // 7. the card under Carry it and the panel's foot say it (free moving off: the left stick spins too)
    const say = await sx(`[typeof holdSay === 'function' ? holdSay(STU.items.get('box001')) : '', footHint()]`);
    await grabBox(false); await tick(1);
    await sx('(undo(), 0)');
    await wp.evaluate(() => HOST.xr.setFree(true)); await tick(1);
    const sayOn = await sx(`typeof holdSay === 'function' ? holdSay(STU.items.get('box001')) : ''`), card = (await stuSeen()).card.split(' | ').pop();
    if (!/left or right spins it about its own upright line; the right stick .* spins it about its own upright line too\. Hold the trigger of the hand that carries it to swap the two sticks/.test(say[0])) bad.push('free moving off, the card says: ' + say[0]);
    if (!/left or right tilts it, its top to that side as you see it; .*left or right spins it about its own upright line\. Hold the trigger/.test(sayOn)) bad.push('free moving on, the card says: ' + sayOn);
    if (!/^Sticks: the studio's\. Carried, the sticks steer it: .*swap the two sticks.* Click the left stick twice to move with them instead\.$/.test(card)) bad.push('the card under Carry it: ' + card);
    if (!/carrying: steer, the panel: push away, spin; its hand's trigger swaps them/.test(say[1])) bad.push('the foot: ' + say[1]);   // (v270: the panel's sticks too, K-E4)
    // its path recorded with Stays on the floor (it turns only about the vertical there, recFloor): no tilt, the size stick
    // spins it too, and the card says so
    const ur = await sx('UNDO.length');
    await sx(`(select('box001'), FLOOR.on = true, XR.rec = 'box001', 0)`);
    const fr = await grabBox(true); await tick(1);
    await stick('L', 1, 0); await tick(10);
    const fl = await sx(`[!!REC && REC.id === 'box001' && REC.floor, XR.ctrls[1].grab ? [XR.ctrls[1].grab.spOn, XR.ctrls[1].grab.tlOn] : null, holdSay(STU.items.get('box001'))]`);
    await stick('L', 0, 0); await tick(1);
    await grabBox(false); await tick(1);
    await sx(`(FLOOR.on = false, 0)`);
    await sx(`(() => { while (UNDO.length > ${ur}) undo(); return 0; })()`); await tick(1);
    if (fr !== 'box001' || !fl[0] || !fl[1] || !fl[1][0] || fl[1][1] || !/the left stick up makes it larger and down smaller, left or right spins it about its own upright line;/.test(fl[2])) bad.push('recorded on the floor, the size stick did not spin it (or the card did not say so): ' + JSON.stringify([fr, fl]));
    // locked in place: the grip refused, the sticks never reach it
    await sx(`(change(() => setRec('box001', { locked: true })), 0)`);
    const lr = await sx(`JSON.stringify(STU.items.get('box001').rec)`), lu = await sx('UNDO.length');
    if (await grabBox(true) !== '') bad.push('the grip took a locked box');
    await stick('L', 1, 0); await stick('R', 1, -1); await tick(10); await stick('L', 0, 0); await stick('R', 0, 0);
    await grabBox(false); await tick(1);
    if (await sx(`JSON.stringify(STU.items.get('box001').rec)`) !== lr || await sx('UNDO.length') !== lu) bad.push('a locked box was changed by the sticks');
    await sx('(() => { while (UNDO.length) undo(); return 0; })()');
    if (bad.length) errors.push(...bad.map(b => 'stick moving: ' + b));
  });

  await step('stick moving: the studio at a pretend station in a shared room: the same both ways (moving applies there, the row pressable, the shell\'s travel still, the others seeing you where you really stand), the scene on the room\'s frame; Recenter there takes the walk back; in AR two clicks say why', async () => {
    const bad = [];
    if (!await wp.evaluate(() => HOST.curKey === 'studio' && !!window.__wtick)) await stuOpen();
    // a pretend station: joined, at the studio's circle (its spot 1 m to the right and 2 m ahead, turned 0.5 rad), the
    // room's frame the renderer's space, grips free, the station's Recenter answered
    await wp.evaluate(() => {
      const R = HOST.room, S = window.__stub = { joined: Object.getOwnPropertyDescriptor(HOST.collab, 'joined'), live: HOST.collab.live, frame: HOST.anchor.frame, room: { inRoom: R.inRoom, away: R.away, placing: R.placing, gripLocked: R.gripLocked, matrix: R.matrix, recenter: R.recenter } };
      Object.defineProperty(HOST.collab, 'joined', { get: () => true, configurable: true });
      HOST.collab.live = () => ({ id: 'st9', story: 'studio' });
      HOST.anchor.frame = () => ({ p: [1, 1.6, -2], yaw: 0.5, room: true });
      Object.assign(HOST.room, { inRoom: () => true, away: () => false, placing: () => true, gripLocked: () => false, matrix: () => new THREE.Matrix4(), recenter: () => { window.__recentered = (window.__recentered || 0) + 1; return true; } });
      HOST.xr.walkReset();
    });
    try {
      await tick(3);
      const st = await sx('[XR.atSt, XR.inRoom, xrAway(), GL.rig.position.toArray()]'), w = await wp.evaluate(() => [HOST.xr.walkWhy(), HOST.xr.travel()]);
      if (!st[0] || !st[1] || st[2] || dist(st[3], [1, 1.6, -2]) > 1e-6) bad.push('the pretend station: ' + JSON.stringify(st));
      if (w[0] !== '' || !noTravel(w[1])) bad.push('in a room: ' + JSON.stringify(w) + ' (want why \'\', no travel)');
      await stuBothWays(bad, 'at a station');
      // Recenter there: the station's (for everyone at its circle), and this headset's walk back
      await wp.evaluate(() => HOST.xr.setWalk(true));
      await stick('L', 0, -1); await tick(20); await stick('L', 0, 0); await tick(1);
      const r0 = await stuSeen();
      await sx('(xrRecenterAsk(), 0)'); await tick(2);
      const r1 = await stuSeen(), rc = await wp.evaluate(() => window.__recentered || 0);
      if (!r0.walk.some(v => Math.abs(v) > 0.1) || r1.walk.some(v => Math.abs(v) > 1e-9) || rc !== 1) bad.push('Recenter at the station: ' + JSON.stringify({ before: r0.walk, after: r1.walk, station: rc }));
      // in AR: two clicks say why, and nothing changes
      await wp.waitForTimeout(500);
      await wp.evaluate(() => { HOST.xr.setWalk(false); window.__w.s.environmentBlendMode = 'alpha-blend'; HOST.mode = 'immersive-ar'; });
      await click('L', 2);
      const n2 = await note(), w2 = await wp.evaluate(() => [HOST.xr.walk(), HOST.xr.walkWhy()]);
      await wp.evaluate(() => { window.__w.s.environmentBlendMode = 'opaque'; HOST.mode = 'immersive-vr'; });
      if (!n2.startsWith('Moving with the sticks: Not in AR') || w2[0] || w2[1] !== 'ar') bad.push('in AR: ' + JSON.stringify([n2, w2]));
    } finally {
      await wp.evaluate(() => { const S = window.__stub; Object.defineProperty(HOST.collab, 'joined', S.joined); HOST.collab.live = S.live; HOST.anchor.frame = S.frame; Object.assign(HOST.room, S.room); HOST.xr.setWalk(false); });
      await sx('(() => { while (UNDO.length) undo(); return 0; })()');
    }
    if (bad.length) errors.push(...bad.map(b => 'stick moving: ' + b));
  });

  // the limited menu (v214): in a room on this device the pretend headset's menu is limited (one page, its rows, no tabs);
  // both sticks held 2 s unlock it (Full menu) with no menu toggle, no moving with the sticks and no ship, a second hold
  // locks it, a short hold does nothing; the headset hidden locks it; the room's switch (menus) makes it full and puts a
  // row on the Circles tab (the dialog has its button); an unlock does not carry into the next room. --only 'stick moving: the limited menu'
  await step('stick moving: the limited menu in a shared room, the 2 s hold of both sticks, its locks and the room\'s switch', async () => {
    const bad = [];
    await openW('qubits');
    const lv = () => wp.evaluate(() => HOST.collab.menuLevel());
    const both = on => wp.evaluate(on => { for (const h of ['L', 'R']) window.__w[h].gamepad.buttons[3].pressed = on; window.__wtick(1); }, on);
    const ids = () => wp.evaluate(() => HOST.collab.menuIds());
    // both sticks held down for ms, with frames every 0.1 s as a headset draws them (a gap of more than 0.5 s restarts it)
    const holdFor = async ms => { await both(true); const t0 = Date.now(); while (Date.now() - t0 < ms) { await wp.waitForTimeout(100); await tick(1); } };
    const state = () => wp.evaluate(() => [HOST.collab.menu, HOST.xr.walk(), !!(HOST.ships && HOST.ships.flying && HOST.ships.flying())]);
    const room = async () => {
      await wp.evaluate(() => { HOST.collab.autoAll(false); HOST.collab.autoGuide(false); HOST.collab.autoWelcome(false); HOST.collab.setPeer('off'); HOST.collab.create(); });
      await wp.waitForFunction(() => HOST.collab.code && HOST.collab.local && HOST.collab.internals().welcomed, null, { timeout: 20000 });
      await wp.evaluate(() => HOST.collab.setHere(false)); await tick(2);
    };
    try {
      await wp.evaluate(() => HOST.collab.menuLevel({ force: false }));
      const l0 = await lv();
      if (l0.level !== 'full' || l0.why !== 'no room') bad.push('outside a room: ' + JSON.stringify(l0));
      await room();
      const l1 = await lv();
      if (l1.level !== 'limited' || l1.why !== 'room') bad.push('in a room: not limited by default ' + JSON.stringify(l1));
      await wp.evaluate(() => { HOST.collab.menuIdle(1e9); HOST.collab.panelOpen(true); }); await tick(2);
      const i1 = await ids();
      const want = ['set:sound', 'sfxvol', 'subs', 'realign', 'close'], miss = want.filter(k => !i1.includes(k));
      if (miss.length || i1.some(k => /^tab:/.test(k)) || i1.includes('settings') || i1.includes('devmode')) bad.push('the limited page: ' + JSON.stringify({ miss, ids: i1 }));
      if ((await wp.evaluate(() => HOST.collab.menuFind('lim:play'))) !== null) bad.push('Play not greyed with no story on show');
      // subtitles (v215): the row switches this headset alone (its own choice over the room's default), writing no room key
      // and nothing kept on the device; it stays (frames later); the room's default changed takes it back to the default
      const sb = await wp.evaluate(async () => {
        const k0 = JSON.stringify(HOST.collab.val('look') || null), ls0 = localStorage.getItem('xrSubs'), was = HOST.xr.subs(), r = HOST.collab.menuFind('subs');
        if (r) r.fn();
        await new Promise(res => setTimeout(res, 300));
        return { row: !!r, was, now: HOST.xr.subs(), own: HOST.collab.subsOwn(), kept: localStorage.getItem('xrSubs') === ls0, same: JSON.stringify(HOST.collab.val('look') || null) === k0, pend: HOST.collab.internals().pending.size };
      });
      await tick(10);
      const sb2 = await wp.evaluate(() => [HOST.xr.subs(), HOST.collab.subsOwn()]);
      const sd = await wp.evaluate(async () => {
        const d = HOST.xr.subsDefault(); HOST.xr.setSubsDefault(!d); await new Promise(res => setTimeout(res, 300));
        const o = { d, now: HOST.xr.subs(), own: HOST.collab.subsOwn(), key: (HOST.collab.val('look') || {}).subs };
        HOST.xr.setSubsDefault(d); await new Promise(res => setTimeout(res, 300)); o.back = HOST.xr.subs();
        return o;
      });
      if (!sb.row || sb.now === sb.was || sb.own !== sb.now || !sb.kept || !sb.same || sb.pend || sb2[0] !== sb.now || sb2[1] !== sb.now) bad.push('subtitles in a room, this headset\'s own: ' + JSON.stringify({ sb, sb2 }));
      if (sd.now !== !sd.d || sd.own !== null || sd.key !== !sd.d || sd.back !== sd.d) bad.push('subtitles in a room, the room\'s default: ' + JSON.stringify(sd));
      await wp.evaluate(() => HOST.xr.setSubs(true));   // (an own choice, gone with the next room: checked below)
      // a brief click of both sticks (together, then the second 0.1 s after the first): one click each, the menu once
      const btn = (h, on) => wp.evaluate(([h, on]) => { window.__w[h].gamepad.buttons[3].pressed = on; window.__wtick(1); }, [h, on]);
      await wp.evaluate(() => HOST.collab.panelOpen(false)); await wp.waitForTimeout(500); await tick(1);
      await both(true); await both(false); await wp.waitForTimeout(500); await tick(2);
      const bc1 = await state();
      await btn('L', true); await wp.waitForTimeout(100); await btn('R', true); await both(false); await wp.waitForTimeout(500); await tick(2);
      const bc2 = await state();
      if (!bc1[0] || bc2[0] || bc1[1] || bc2[1]) bad.push('a brief click of both sticks in a room: ' + JSON.stringify({ together: bc1, staggered: bc2 }));
      // the clicking controller gone with its stick down, then back: a new click still opens the menu
      await btn('L', true);
      await wp.evaluate(() => { window.__w.s.inputSources = [window.__w.R]; window.__wtick(1); }); await wp.waitForTimeout(500); await tick(2);
      await wp.evaluate(() => { window.__w.L.gamepad.buttons[3].pressed = false; window.__w.s.inputSources = [window.__w.L, window.__w.R]; window.__wtick(2); });
      await click('L', 1); await wp.waitForTimeout(500); await tick(2);
      const gone = await state();
      if (!gone[0]) bad.push('a click after its controller went with the stick down: no menu ' + JSON.stringify(gone));
      await wp.evaluate(() => HOST.collab.panelOpen(true)); await tick(2);
      // the hold: both sticks down, 2.1 s, then let go; nothing else happens (the menu stays open, no moving, no ship)
      const s0 = await state();
      await holdFor(1000);
      const mid = await lv();
      await holdFor(1100);
      const l2 = await lv(), n2 = await note();
      await both(false); await wp.waitForTimeout(500); await tick(2);
      const s1 = await state(), i2 = await ids();
      if (mid.level !== 'limited' || !mid.hold.eat) bad.push('1 s into the hold: ' + JSON.stringify(mid));
      if (l2.level !== 'full' || l2.why !== 'unlocked' || !n2.startsWith('Full menu')) bad.push('the hold: ' + JSON.stringify({ l2, n2 }));
      if (JSON.stringify(s0) !== JSON.stringify(s1)) bad.push('the hold counted as something else: ' + JSON.stringify({ before: s0, after: s1 }));
      if (!i2.includes('tab:settings') || !i2.includes('menus')) bad.push('unlocked: no tabs, or no Menus row on Circles ' + JSON.stringify(i2));
      // a short hold: nothing at all; a second 2 s hold: limited again
      await holdFor(500); await both(false); await wp.waitForTimeout(500); await tick(2);
      const l3 = await lv(), s2 = await state();
      if (l3.level !== 'full' || JSON.stringify(s2) !== JSON.stringify(s0)) bad.push('a short hold: ' + JSON.stringify({ l3, s2 }));
      // (both down, then no frames for 2.1 s: the first frame back starts the hold again, nothing yet)
      await both(true); await wp.waitForTimeout(2100); await tick(1);
      const lg = await lv();
      if (lg.level !== 'full') bad.push('a hold across a gap of frames fired at once: ' + JSON.stringify(lg));
      await both(false); await tick(1);
      await holdFor(2100); await both(false); await tick(1);
      const l4 = await lv(), n4 = await note();
      if (l4.level !== 'limited' || !n4.startsWith('Limited menu')) bad.push('the second hold: ' + JSON.stringify({ l4, n4 }));
      // unlocked again, then the headset taken off (its session hidden): limited
      await holdFor(2100); await both(false); await tick(1);
      await wp.evaluate(() => { const W = window.__w; W.s.visibilityState = 'hidden'; W.s.fire('visibilitychange', {}); W.s.visibilityState = 'visible'; W.s.fire('visibilitychange', {}); }); await tick(2);
      const l5 = await lv();
      if (l5.level !== 'limited' || l5.last !== 'hidden') bad.push('hidden: ' + JSON.stringify(l5));
      // the room's switch: full for every headset, the dialog's button says so; back to limited
      await wp.evaluate(() => HOST.collab.setMenus(true)); await tick(2);
      const l6 = await lv(), b6 = await wp.evaluate(() => !!document.querySelector('#shared [data-sh="menus"]'));   // (the dialog is not drawn during a session)
      if (l6.level !== 'full' || l6.why !== 'room' || !b6) bad.push('the room\'s switch: ' + JSON.stringify({ l6, b6 }));
      await wp.evaluate(() => HOST.collab.setMenus(false)); await tick(2);
      if ((await lv()).level !== 'limited') bad.push('the room\'s switch back: not limited');
      // unlocked, then into another room: limited there
      await holdFor(2100); await both(false); await tick(1);
      const l7 = await lv();
      await wp.evaluate(() => HOST.collab.leave()); await tick(1);
      const l8 = await lv();
      await room();
      const l9 = await lv();
      if (l7.level !== 'full' || l8.why !== 'no room' || l9.level !== 'limited' || l9.unlocked) bad.push('into another room: ' + JSON.stringify({ l7, l8, l9 }));
      const s9 = await wp.evaluate(() => [HOST.xr.subs(), HOST.collab.subsOwn(), HOST.xr.subsDefault()]);
      if (s9[0] !== s9[2] || s9[1] !== null) bad.push('subtitles: an own choice carried into the next room ' + JSON.stringify(s9));
    } finally {
      await wp.evaluate(() => { HOST.collab.panelOpen(false); HOST.collab.leave(); HOST.collab.menuIdle(20000); });
    }
    if (bad.length) errors.push(...bad.map(b => 'stick moving: the limited menu: ' + b));
  });

  // the same lines in every story and every page in STORY_EXTRA: the helper beside xrSig, the explore stick waiting on it,
  // and no story playing or pausing on A or X (button 4). Read in the program the shell runs (progIn: a story whose index
  // entry says engine put together as engine.js does when it opens). A made-up story whose program lacks the line proves the
  // step can fail (its key, __nowalk, is the one name expected in the list)
  await step('stick moving: every story keeps the xrWalking line; none plays or pauses on A or X', async () => {
    await progIn(wp);
    const miss = await wp.evaluate(async keys => {
      const prog = k => (k === '__nowalk' ? window.__prog(null, "HOST.register('__nowalk', function (HOST) { return {}; });") : window.__prog(k));
      return (await Promise.all(keys.map(async k => {
      const t = await prog(k), why = [];
      if (!t.includes('const xrWalking = () => !!(HOST.xr && HOST.xr.walking && HOST.xr.walking());')) why.push('no xrWalking line');
      if (/APP\.mode === 'explore' && !c\.press && !c\.grab(?! && !xrWalking\(\))/.test(t)) why.push('an explore stick not waiting on it');
      if (t.includes('buttons[4]')) why.push('button 4 still read');
      return why.length ? k + ': ' + why.join(', ') : '';
    }))).filter(Boolean);
    }, [...STORY_KEYS, ...EXTRA, '__nowalk']);
    const made = miss.filter(m => m.startsWith('__nowalk: ')), real = miss.filter(m => !m.startsWith('__nowalk: '));
    if (!made.length || !made[0].includes('no xrWalking line')) errors.push('stick moving: the check passed a made-up program with no xrWalking line (' + JSON.stringify(made) + ')');
    if (real.length) errors.push('stick moving: ' + real.join('; '));
  });
  await wp.close();
}
