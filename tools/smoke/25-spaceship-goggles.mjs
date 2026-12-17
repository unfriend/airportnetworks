// The spaceships (v132; since v373 an extra, extras/ships/, run by the shell's slot HOST.extras: SHIP below is its api,
// HOST.extras.get('ships'); the owner, 10 November 2026: "if we double click the right stick in ar or vr mode we get a
// little spaceship that we can control with the right controllers position in space"). In a page of its own with the
// stick moving steps' pretend VR headset (its frames through the session's own requestAnimationFrame, so the shell's hook
// steps the ship before the story's frame; 60 frames a second on the test's clock, which the ship's relay time follows
// here: SHIP.testClock), two controllers with gamepads whose grips the test turns. A copy without the extra (its folder
// gone, or not listed in extras/index.json) passes this block over with one line saying so. --only spaceship
const SHIPS_HERE = runs('spaceship') || runs('goggles') ? await fetch(base + 'extras/index.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(j => !!(j && Array.isArray(j.extras) && j.extras.some(m => m && m.key === 'ships')), () => false) : false;
// (passed over, the block counts as run and its line starts 'skip ', which tools/smoke-all.mjs reads as skipped, not EMPTY)
if (runs('spaceship') && !SHIPS_HERE) { stepsRun++; console.log('skip spaceship: no spaceship extra in this copy (extras/ships/ is not listed in extras/index.json)'); }
if (runs('spaceship') && SHIPS_HERE) {
  const sp = await browser.newPage({ viewport: { width: 640, height: 400 } });
  sp.on('pageerror', e => errors.push('spaceship: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('spaceship: ' + m.text()); });
  const tick = (n, ms) => sp.evaluate(([n, ms]) => window.__wtick(n, ms), [n || 1, ms || 1000 / 60]);
  const secs = s => tick(Math.round(s * 60));
  const openS = async key => {
    await sp.goto('about:blank');
    await sp.goto(base + 'index.html#' + key);
    await sp.waitForFunction(k => typeof HOST !== 'undefined' && HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0 && !!XR.panelGroup'), key, { timeout: 60000 });
    await sp.evaluate(() => HOST.mods.xr());   // (occlusion.js and the extras, loaded on demand since v226, as a session's start would)
    // (SHIP: the spaceship extra's api, in the page)
    await sp.evaluate(() => { if (!Object.getOwnPropertyDescriptor(window, 'SHIP')) Object.defineProperty(window, 'SHIP', { get: () => HOST.extras.get('ships'), configurable: true }); });
    await sp.waitForFunction(() => !!SHIP, null, { timeout: 15000 });
    await sp.evaluate(() => {
      const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion;
      const W = window.__w = { head: { p: [0, 1.6, 0], yaw: 0 }, t: 5000, raf: [], last: null, planes: null };
      const sp = name => ({ name, addEventListener() {}, removeEventListener() {} });
      const REF = W.ref = sp('local');
      REF.getOffsetReferenceSpace = T => Object.assign(sp('moved'), { base: REF, T });
      const into = (s, m) => (s === REF ? m.clone() : s && s.base === REF ? new M4().fromArray(s.T.matrix).invert().multiply(m) : null);
      const pose = m => { if (!m) return null; const p = new V3(), q = new Q(); m.decompose(p, q, new V3()); return { transform: { position: { x: p.x, y: p.y, z: p.z, w: 1 }, orientation: { x: q.x, y: q.y, z: q.z, w: q.w }, matrix: Float32Array.from(m.elements) }, views: [], emulatedPosition: false }; };
      const at = (x, y, z, yaw) => new M4().compose(new V3(x, y, z), new Q().setFromAxisAngle(new V3(0, 1, 0), yaw || 0), new V3(1, 1, 1));
      const pad = () => ({ axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [{ pulse(v, ms) { (W.buzz = W.buzz || []).push([v, ms]); return Promise.resolve(true); } }] });
      const L = W.L = { handedness: 'left', targetRayMode: 'tracked-pointer', targetRaySpace: sp('Lray'), gripSpace: sp('Lgrip'), gamepad: pad() };
      const R = W.R = { handedness: 'right', targetRayMode: 'tracked-pointer', targetRaySpace: sp('Rray'), gripSpace: sp('Rgrip'), gamepad: pad() };
      const real = W.real = new Map([[L.targetRaySpace, at(-0.2, 1.1, -0.3)], [L.gripSpace, at(-0.2, 1.1, -0.3)], [R.targetRaySpace, at(0.2, 1.1, -0.3)], [R.gripSpace, at(0.2, 1.1, -0.3)]]);
      // a controller's grip and ray held at p, turned (degrees) about the vertical, then up, then rolled right about its own forward axis
      W.hold = (hand, p, yaw, pitch, roll) => { const m = new M4().compose(new V3(...p), new Q().setFromEuler(new THREE.Euler((pitch || 0) * Math.PI / 180, (yaw || 0) * Math.PI / 180, -(roll || 0) * Math.PI / 180, 'YXZ')), new V3(1, 1, 1)); real.set(W[hand].gripSpace, m); real.set(W[hand].targetRaySpace, m.clone()); };
      // (W.head and W.hold are in the seat's frame: the headset has them off the origin and turned, window.__xrSeat)
      const seat = m => new M4().fromArray(window.__xrSeat.m(m.elements));
      W.frame = () => {
        const f = { getViewerPose: s => pose(into(s, seat(at(...W.head.p, W.head.yaw)))), getPose: (s, b) => (real.has(s) ? pose(into(b, seat(real.get(s)))) : null), getJointPose: () => null };
        if (W.planes) f.detectedPlanes = W.planes;
        return f;
      };
      const ls = {};
      W.s = { visibilityState: 'visible', renderState: {}, environmentBlendMode: 'opaque', enabledFeatures: [], inputSources: [L, R],
        addEventListener(type, fn) { (ls[type] = ls[type] || []).push(fn); }, removeEventListener() {}, requestAnimationFrame: cb => W.raf.push(cb),
        fire(type, e) { for (const fn of (ls[type] || []).slice()) { if (e && e.__stop) break; fn(e); } } };
      // a press as a session fires it: a plain event whose stopImmediatePropagation the listeners after it then miss
      W.press = (src, type) => { const e = { type, inputSource: src, frame: W.last, __stop: false, stopImmediatePropagation() { this.__stop = true; } }; W.s.fire(type, e); return e; };
      HOST.renderer.xr.getReferenceSpace = () => REF;
      HOST.renderer.setAnimationLoop(null);
      HOST.session = W.s; HOST.mode = 'immersive-vr';
      // (what three.js and the stories would hear: a listener after the shell's own)
      W.heard = [];
      for (const type of ['selectstart', 'select', 'selectend', 'squeezestart', 'squeeze', 'squeezeend']) W.s.addEventListener(type, e => W.heard.push([e.inputSource.handedness, type]));
      HOST.cur.peek('(XR.session = window.__w.s, XR.mode = "immersive-vr", xrEnterScene(), XR.stories = false, XR.inStory = true, APP.playing = false)');
      SHIP.testClock(true);
      window.__wtick = (n = 1, ms = 1000 / 60) => {
        for (let i = 0; i < n; i++) {
          W.t += ms;
          const f = W.last = W.frame();
          for (const cb of W.raf.splice(0)) cb(W.t, f);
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
  const st = () => sp.evaluate(() => SHIP.state());
  const click = (hand, times) => sp.evaluate(([hand, times]) => { const b = window.__w[hand].gamepad.buttons[3];
    for (let k = 0; k < times; k++) { b.pressed = true; window.__wtick(1); b.pressed = false; window.__wtick(1); } }, [hand, times || 1]);
  const btn = (hand, i, v) => sp.evaluate(([hand, i, v]) => { const b = window.__w[hand].gamepad.buttons[i]; b.value = v; b.pressed = v > 0.5; }, [hand, i, v]);
  const hold = (hand, p, yaw, pitch, roll) => sp.evaluate(a => window.__w.hold(...a), [hand, p, yaw || 0, pitch || 0, roll || 0]);
  // the right stick pushed (x: +1 right; y: -1 up, forward), as xr-standard gives it in axes 2 and 3
  const stk = (x, y) => sp.evaluate(([x, y]) => { const a = window.__w.R.gamepad.axes; a[2] = x; a[3] = y; }, [x || 0, y || 0]);
  const note = () => sp.evaluate(() => { const n = HOST.collab.notes().slice(-1)[0] || {}; return [n.title || '', n.text || ''].join(': '); });
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const D = 180 / Math.PI, turnBy = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
  // launched with the right controller level at (0.2, 1.1, -0.3), the head at (0, 1.6, 0) facing -z; frozen drones
  const fresh = async key => {
    await openS(key || 'qubits');
    await hold('R', [0.2, 1.1, -0.3]);
    await sp.evaluate(() => { SHIP.debug.freeze(true); SHIP.launch(true); });
    await tick(2);
  };

  await step('spaceship: the right stick clicked twice launches (a notice, no menu), the left stick twice still moves you, both at once one menu; a tracked right hand is refused; the ship 0.5 m ahead of the controller, flying where the head faces', async () => {
    const bad = [];
    await openS('qubits');
    await hold('R', [0.2, 1.1, -0.3]);
    await click('R', 2); await tick(2);
    const s0 = await st(), n0 = await note();
    await sp.waitForTimeout(500); await tick(1);
    const m0 = await sp.evaluate(() => HOST.collab.menu);
    if (!s0.flying || m0) bad.push('the right stick twice: flying ' + s0.flying + ', the menu ' + m0);
    if (!/^Spaceship: Right stick: left and right turn, forward dives, back climbs\. Trigger: shoot/.test(n0)) bad.push('the launch notice: ' + n0);
    // (the controller held at (0.2, 1.1, -0.3) in the seat's frame, window.__xrSeat: the headset has it off the origin and
    // turned, and the ship 0.5 m ahead of it, facing as the head does)
    const SEAT = await sp.evaluate(() => { const S = window.__xrSeat, a = S.p({ x: 0.2, y: 1.1, z: -0.8 }), b = S.p({ x: 0.2, y: 1.2, z: -0.8 }); return { ahead: [a.x, a.y, a.z], at: [b.x, b.y, b.z], yaw: S.yaw }; });
    const want = SEAT.ahead, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    if (dist(s0.p, want) > 0.1 || Math.abs(wrap(s0.yaw - SEAT.yaw)) > 0.01 || Math.abs(s0.pitch) > 0.01) bad.push('the ship at ' + s0.p.map(v => v.toFixed(3)) + ' yaw ' + s0.yaw.toFixed(3) + ', not 0.5 m ahead of the controller at ' + want.map(v => v.toFixed(3)) + ' facing as the head, ' + SEAT.yaw.toFixed(3));
    await click('L', 2); await tick(1);
    const w = await sp.evaluate(() => HOST.xr.walk());
    if (!w) bad.push('the left stick twice did not turn moving with the sticks on');
    await click('L', 2); await tick(1);
    await sp.evaluate(() => { const l = window.__w.L.gamepad.buttons[3], r = window.__w.R.gamepad.buttons[3]; l.pressed = r.pressed = true; window.__wtick(1); l.pressed = r.pressed = false; window.__wtick(1); });
    await sp.waitForTimeout(500); await tick(2);
    const both = await sp.evaluate(() => [HOST.collab.menu, SHIP.flying(), HOST.xr.walk()]);
    if (!(both[0] && both[1] && !both[2])) bad.push('both sticks at once (the menu open, still flying, not moving): ' + JSON.stringify(both));
    await sp.evaluate(() => HOST.collab.panelOpen(false)); await sp.waitForTimeout(500); await tick(1);
    await click('R', 2); await tick(2);
    const s1 = await st(), n1 = await note();
    if (s1.flying || !/^Spaceship landed/.test(n1)) bad.push('the right stick twice again: flying ' + s1.flying + ', ' + n1);
    // a tracked hand as the right input source: refused, saying it needs a controller
    await sp.evaluate(() => { const W = window.__w; W.s.inputSources[1] = { handedness: 'right', targetRayMode: 'tracked-pointer', hand: new Map(), targetRaySpace: W.R.targetRaySpace, gripSpace: W.R.gripSpace }; SHIP.launch(true); window.__wtick(2); });
    const s2 = await st(), n2 = await note();
    if (s2.flying || !/^Spaceship: It needs a controller in your right hand/.test(n2)) bad.push('a tracked right hand: flying ' + s2.flying + ', ' + n2);
    await sp.evaluate(() => { const W = window.__w; W.s.inputSources[1] = W.R; });
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  // the controller's tilt steers nothing since v133 (the owner, 11 November 2026: "remove the controller motion steering
  // from the ships for now, its not working well anyway"): the stick alone
  await step('spaceship: the controller\'s tilt steers nothing (rolled 40 degrees, nose up 40, turned 75: straight and level); the stick full right all the way round, banking; pulled back it climbs to its ceiling and is held there, released it flies level', async () => {
    const bad = [];
    await fresh();
    for (const [name, yaw, pitch, roll] of [['rolled 40 degrees right', 0, 0, 40], ['rolled 40 degrees left', 0, 0, -40], ['nose up 40 degrees', 0, 40, 0], ['nose down 40 degrees', 0, -40, 0], ['turned 75 degrees about the vertical', 75, 0, 0]]) {
      await sp.evaluate(() => SHIP.debug.place([0, 1.5, 0], 0, 0));
      await hold('R', [0.2, 1.1, -0.3], yaw, pitch, roll); await tick(20);
      const a = await st(); await secs(0.5); const b = await st();
      if (Math.abs(turnBy(a.yaw, b.yaw)) > 0.002 || Math.abs(b.pitch) > 0.01 || Math.abs(b.bank) > 0.01 || Math.abs(b.p[1] - a.p[1]) > 0.01) bad.push(name + ': the ship turned ' + (turnBy(a.yaw, b.yaw) * D).toFixed(2) + ' degrees, its pitch ' + (b.pitch * D).toFixed(1) + ', its bank ' + (b.bank * D).toFixed(1) + ', its height ' + a.p[1].toFixed(3) + ' then ' + b.p[1].toFixed(3));
    }
    await hold('R', [0.2, 1.1, -0.3]);
    // the stick full right: a full turn in about 2.6 s, round and back to where it began, banking into it
    await sp.evaluate(() => SHIP.debug.place([0, 1.5, 0], 0, 0));
    await stk(1, 0); await tick(20);
    let turned = 0, last = (await st()).yaw;
    for (let k = 0; k < 14; k++) { await tick(12); const y = (await st()).yaw; turned += -turnBy(last, y); last = y; }
    if (Math.abs(turned * D - 140 * 14 * 12 / 60) > 8) bad.push('the stick full right: turned ' + (turned * D).toFixed(0) + ' degrees in 2.8 s, not ' + (140 * 2.8).toFixed(0));
    const bk = await st();
    if (Math.abs(bk.bank * D - 50) > 1) bad.push('its bank at full turn: ' + (bk.bank * D).toFixed(1) + ' degrees, not 50');
    // pulled back: it climbs at 60 degrees until its ceiling, held there; released, it flies level
    await sp.evaluate(() => SHIP.debug.place([0, 0.5, 0], 0, 0));
    await stk(0, 1); await secs(1.2);
    const g = await st();
    if (Math.abs(g.pitch * D - 60) > 1) bad.push('pulled back: its pitch ' + (g.pitch * D).toFixed(1) + ', not 60');
    await secs(2.5);
    const h = await st();
    if (Math.abs(h.p[1] - 3.0) > 0.01) bad.push('climbing: its height ' + h.p[1].toFixed(3) + ', not held at the ceiling of 3 m');
    await stk(0, 0); await secs(1.5);
    const i1 = await st(); await secs(0.5); const i2 = await st();
    if (Math.abs(i2.pitch) > 0.01 || Math.abs(i2.p[1] - i1.p[1]) > 0.01) bad.push('released: pitch ' + (i2.pitch * D).toFixed(2) + ', height ' + i1.p[1].toFixed(3) + ' then ' + i2.p[1].toFixed(3));
    // nothing of the tilt left: no steering setting, no tilt in the API or the state
    const gone = await sp.evaluate(() => { const S = SHIP, x = S.state(); return [typeof S.steer, typeof S.angles, typeof S.steering, typeof S.setSteering, 'neutral' in x, 'roll' in x.ctrl, 'steering' in x, localStorage.getItem('xrShipSteer'), S.steerWords()]; });
    if (JSON.stringify(gone) !== JSON.stringify(['undefined', 'undefined', 'undefined', 'undefined', false, false, false, null, 'Right stick: left and right turn, forward dives, back climbs.'])) bad.push('what is left of the tilt: ' + JSON.stringify(gone));
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  // the right thumbstick (v133; the owner, 11 November 2026: "right joystick should control left right with left right and
  // up down with up down", then "the pitch of the up down should be reversed like in flightsim"): a dead zone of 0.15, past
  // it the push's share to the power 1.5; forward dives and back climbs
  await step('spaceship: the right stick steers: full right turns right at 140 degrees a second, full left left, 0.5 at the shaped rate, 0.1 nothing; pulled back climbs to 60 degrees, pushed forward dives, released level', async () => {
    const bad = [];
    await fresh();
    // the turn rate (degrees a second to the right) over a second from the middle of the arena, the bank settled first
    const rateOf = async x => {
      await sp.evaluate(() => SHIP.debug.place([0, 1.5, 0], 0, 0));
      await stk(x, 0); await tick(20);
      const a = await st(); await secs(1); const b = await st();
      return -turnBy(a.yaw, b.yaw) * D;
    };
    const shaped = Math.pow(0.35 / 0.85, 1.5) * 140;
    const cases = [['full right', 1, 140], ['full left', -1, -140], ['0.5 right', 0.5, shaped], ['0.1 right (the dead zone)', 0.1, 0]];
    for (const [name, x, want] of cases) {
      const r = await rateOf(x);
      if (Math.abs(r - want) > 3) bad.push(name + ': ' + r.toFixed(1) + ' degrees a second, not ' + want.toFixed(1));
    }
    const s0 = await st();
    if (!s0.stick || s0.stick.x !== 0.1 || s0.stick.k !== 0) bad.push('the state\'s stick: ' + JSON.stringify(s0.stick));
    // pulled back (+1) climbs to 60 degrees; pushed forward (-1) dives, as a flight simulator's stick; released, level again
    await sp.evaluate(() => SHIP.debug.place([0, 0.6, 0], 0, 0)); await stk(0, 1); await secs(1.2);
    const u = await st();
    if (Math.abs(u.pitch * D - 60) > 1 || !(u.p[1] > 0.9)) bad.push('the stick pulled back: pitch ' + (u.pitch * D).toFixed(1) + ', height ' + u.p[1].toFixed(2) + ' (from 0.6)');
    await sp.evaluate(() => SHIP.debug.place([0, 2.6, 0], 0, 0)); await stk(0, -1); await secs(1.2);
    const dn = await st();
    if (Math.abs(dn.pitch * D + 60) > 1 || !(dn.p[1] < 2.3)) bad.push('the stick pushed forward: pitch ' + (dn.pitch * D).toFixed(1) + ', height ' + dn.p[1].toFixed(2) + ' (from 2.6)');
    await sp.evaluate(p => SHIP.debug.place([0, 1.5, 0], 0, p), dn.pitch); await stk(0, 0); await secs(1.5);
    const lv = await st();
    if (Math.abs(lv.pitch) > 0.01 || Math.abs(lv.turn) > 1e-9) bad.push('released: pitch ' + (lv.pitch * D).toFixed(2) + ', turn ' + lv.turn);
    // the mapping and the axes read
    const m = await sp.evaluate(() => { const S = SHIP; return [S.stick(0.5, 0).turn, S.stick(0.1, -0.1).turn, S.stick(0, -1).pitch, S.stick(0, 1).pitch, S.stick(1, 0).bank,
      S.axes({ axes: [0.3, -0.4] }), S.axes({ axes: [0.9, 0.9, NaN, 1] }), S.axes(null), S.STICK]; });
    if (Math.abs(m[0] - shaped) > 1e-9 || m[1] !== 0 || m[2] !== -60 || m[3] !== 60 || m[4] !== 50 ||
      JSON.stringify(m.slice(5, 8)) !== JSON.stringify([[0.3, -0.4], [0, 1], [0, 0]]) || m[8].dz !== 0.15 || m[8].expo !== 1.5) bad.push('the mapping: ' + JSON.stringify(m));
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: no Steering row (the stick alone); the Settings tab fits; a right-stick click pushed past 0.5 counts for nothing, at its middle it lands', async () => {
    const bad = [];
    await fresh();
    const ids = await sp.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); window.__wtick(2); const r = HOST.collab.menuFind('extra:ships'); return [HOST.collab.menuIds().includes('shipsteer'), r ? r.label : '']; });
    if (ids[0] || ids[1] !== 'Spaceship: land') bad.push('the Settings tab: a Steering row ' + ids[0] + ', the Spaceship row ' + JSON.stringify(ids[1]));
    const vis = await sp.evaluate(() => HOST.collab.menuVis());
    console.log('    the Settings tab with a ship flying: ' + vis + ' px of 1920');
    if (!(vis > 1500 && vis < 1900)) bad.push('the Settings tab is ' + vis + ' px tall (of 1920: little margin left)');
    const tall = await sp.evaluate(() => window.__collabLog.filter(e => e.ev === 'menu too tall').map(e => e.tab + ' ' + e.y));
    if (tall.length) bad.push('a menu tab taller than its canvas (v265): ' + tall.join(', '));
    await sp.evaluate(() => { HOST.collab.panelOpen(false); SHIP.launch(false); window.__wtick(2); }); await tick(2);
    // clicks of the right stick while flying: pushed past 0.5 nothing (two within 0.4 s neither land nor open the menu)
    await hold('R', [0.2, 1.1, -0.3]);
    await sp.evaluate(() => { SHIP.debug.freeze(true); SHIP.launch(true); window.__wtick(2); });
    // (the ignored click is logged at most once a second, counted from the page's start: a fresh page reaches this within it)
    await sp.waitForFunction(() => performance.now() > 1100, null, { timeout: 5000 });
    const ign0 = await sp.evaluate(() => window.__collabLog.filter(e => e.ev === 'steer stick click ignored').length);
    await stk(0.8, -0.2); await click('R', 2); await stk(0, 0);
    await sp.waitForTimeout(500); await tick(2);
    const a = await sp.evaluate(() => [SHIP.flying(), HOST.collab.menu, window.__collabLog.filter(e => e.ev === 'steer stick click ignored').length]);
    if (!a[0] || a[1] || a[2] < ign0 + 1 || a[2] > ign0 + 2) bad.push('two clicks pushed: flying ' + a[0] + ', the menu ' + a[1] + ', logged ' + (a[2] - ign0) + ' (once or twice: at most once a second)');
    // one pushed, then one at its middle at once: the second a single click (the menu), never paired with the first
    await stk(0, -0.9); await click('R', 1); await stk(0.2, 0.1); await click('R', 1); await stk(0, 0);
    await sp.waitForTimeout(500); await tick(2);
    const b = await sp.evaluate(() => [SHIP.flying(), HOST.collab.menu]);
    if (!b[0] || !b[1]) bad.push('a pushed click then one at its middle: flying ' + b[0] + ', the menu ' + b[1] + ' (one menu, still flying)');
    await sp.evaluate(() => HOST.collab.panelOpen(false)); await sp.waitForTimeout(500); await tick(1);
    // two at its middle (within 0.5): it lands
    await stk(0.3, 0.3); await click('R', 2); await stk(0, 0); await tick(2);
    if ((await st()).flying) bad.push('two clicks at the stick\'s middle did not land');
    // down (destroyed, the new ship to come): a pushed stick's clicks count as ever, so two land it
    await sp.evaluate(() => { SHIP.launch(true); window.__wtick(2); }); await tick(2);
    const dn = await sp.evaluate(() => { SHIP.debug.hurt(1000); return SHIP.down(); });
    await stk(0.8, 0); await click('R', 2); await stk(0, 0); await tick(2);
    if (!dn || (await st()).flying) bad.push('down, two pushed clicks did not land (down ' + dn + ')');
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: speed: cruise 1.2 m/s, half grip slower, full grip slowly backwards; A boosts to 3.2 m/s for 0.8 s, then recharges for 4 s; braking ends a boost', async () => {
    const bad = [];
    await fresh();
    await sp.evaluate(() => SHIP.debug.place([0, 1.5, 0], 0, 0));
    await secs(0.5);
    const a = await st();
    if (Math.abs(a.speed - 1.2) > 1e-6) bad.push('cruise: ' + a.speed);
    await btn('R', 1, 0.5); await secs(1); const b = await st();
    if (Math.abs(b.speed - 1.2 * (1 - 0.4)) > 0.01) bad.push('half grip: ' + b.speed.toFixed(3) + ' m/s, not 0.72');
    await btn('R', 1, 1); await secs(1); const c = await st();
    if (Math.abs(c.speed + 0.5) > 0.01) bad.push('full grip: ' + c.speed.toFixed(3) + ' m/s, not -0.5');
    // at most 2.5 m/s2: from -0.5 back to cruise takes 0.68 s
    await btn('R', 1, 0); await tick(15); const c2 = await st();
    if (Math.abs(c2.speed - (-0.5 + 2.5 * 0.25)) > 0.03) bad.push('let go, after 0.25 s: ' + c2.speed.toFixed(3) + ' m/s (at most 2.5 m/s2)');
    await secs(1);
    await btn('R', 4, 1); await tick(2); const d = await st();
    await btn('R', 4, 0);
    if (Math.abs(d.speed - 3.2) > 1e-6 || !(d.boost.t > 0)) bad.push('A: ' + d.speed + ' m/s, boost ' + JSON.stringify(d.boost));
    await secs(0.7); const e = await st();
    await secs(0.2); const f = await st();
    if (Math.abs(e.speed - 3.2) > 1e-6 || f.boost.t > 0 || f.speed > 3.2) bad.push('the boost after 0.7 s ' + e.speed + ', after 0.9 s ' + f.speed + ' ' + JSON.stringify(f.boost));
    await btn('R', 4, 1); await tick(2); await btn('R', 4, 0); const g = await st();
    if (g.boost.t > 0) bad.push('A again at once boosted (no recharge)');
    await secs(3); await btn('R', 4, 1); await tick(1); await btn('R', 4, 0); const h = await st();
    if (h.boost.t > 0) bad.push('A after 3 s of recharge boosted');
    await secs(1.2); await btn('R', 4, 1); await tick(1); await btn('R', 4, 0); await tick(1); const i = await st();
    if (!(i.boost.t > 0)) bad.push('A after 4 s of recharge did not boost: ' + JSON.stringify(i.boost));
    await btn('R', 1, 0.3); await tick(2); const j = await st();
    await btn('R', 1, 0);
    if (j.boost.t > 0) bad.push('braking did not end the boost');
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: the trigger fires at most 5 bolts a second from the nose, at 8 m/s plus the ship\'s speed, each gone after 1.25 s', async () => {
    const bad = [];
    await fresh();
    await sp.evaluate(() => { SHIP.debug.place([0, 1.5, 0], 0, 0); SHIP.debug.freeze(true); });
    await tick(2);
    const b0 = (await st()).bolts.filter(b => b.pilot === 'me' || b.by !== 'drone').length;
    await btn('R', 0, 1); await secs(1); await btn('R', 0, 0); await tick(1);
    const s1 = await st(), mine = s1.bolts.filter(b => b.by !== 'drone');
    if (mine.length - b0 < 5 || mine.length - b0 > 6) bad.push('the trigger held a second: ' + (mine.length - b0) + ' bolts, not 5 (or 6 at the edges)');
    if (mine.some(b => Math.abs(b.v - 9.2) > 0.01)) bad.push('their speed: ' + mine.map(b => b.v).join() + ', not 8 + 1.2');
    const old = mine[0];
    if (old && Math.abs(-old.p[2] - (0.12 + 1.2 * 0) - 9.2 * old.age / 1000) > 0.25) bad.push('the first bolt at ' + old.p.map(v => v.toFixed(2)) + ' after ' + old.age + ' ms');
    await secs(1.3);
    const s2 = await st();
    if (s2.bolts.filter(b => b.by !== 'drone').some(b => b.age > 1250)) bad.push('a bolt older than 1.25 s still flies');
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: alone, 3 targets and 2 drones; two bolts destroy a target (40 health); a drone\'s bolt takes the shield first (refilling after 2 s), then the health (never refilling)', async () => {
    const bad = [];
    await fresh();
    const s0 = await st();
    if (s0.targets.length !== 3 || s0.drones.length !== 2 || !s0.lead || s0.leader !== s0.me) bad.push('alone: ' + s0.targets.length + ' targets, ' + s0.drones.length + ' drones, leading ' + s0.lead);
    await sp.evaluate(() => { const H = SHIP.debug; H.place([0, 1.5, 0], 0, 0); H.target('t1', { p: [0, 1.5, -2.0], v: [0, 0, 0] }); H.drone('d1', { p: [3, 1, 3] }); H.drone('d2', { p: [-3, 1, 3] }); });
    await btn('R', 0, 1); await tick(14); await btn('R', 0, 0); await secs(0.5);
    const s1 = await st(), t1 = s1.targets.find(t => t.id === 't1');
    if (!t1 || t1.a || (s1.kills[s1.me] || {}).bots !== 1) bad.push('two bolts at a target: ' + JSON.stringify(t1) + ', kills ' + JSON.stringify(s1.kills));
    // a drone's bolt from 0.6 m ahead, coming at it
    const hit = () => sp.evaluate(() => { const s = SHIP.state(), f = [-Math.sin(s.yaw), 0, -Math.cos(s.yaw)]; SHIP.debug.bolt([s.p[0] + f[0] * 0.6, s.p[1], s.p[2] + f[2] * 0.6], [-f[0], 0, -f[2]], 6, 'd1'); });
    await hit(); await tick(10);
    const s2 = await st(), buzz = await sp.evaluate(() => window.__w.buzz || []);
    if (s2.shield !== 90 || s2.health !== 100) bad.push('a drone\'s bolt: shield ' + s2.shield + ', health ' + s2.health + ' (not 90 and 100)');
    if (!buzz.some(([v, ms]) => v === 0.4 && ms === 60)) bad.push('no buzz on the right controller: ' + JSON.stringify(buzz));
    await secs(1.8); const s3 = await st();
    await secs(0.7); const s4 = await st();
    if (Math.abs(s3.shield - 90) > 1e-6 || s4.shield !== 100) bad.push('the shield refilling: after 1.9 s ' + s3.shield.toFixed(1) + ', after 2.6 s ' + s4.shield.toFixed(1) + ' (not 90, then 100)');
    await sp.evaluate(() => SHIP.debug.hurt(95, 'drone'));
    await hit(); await tick(10);
    const s5 = await st();
    if (Math.abs(s5.shield) > 1e-6 || s5.health !== 95) bad.push('past the shield: shield ' + s5.shield + ', health ' + s5.health + ' (not 0 and 95)');
    await secs(3); const s6 = await st();
    if (s6.health !== 95 || Math.abs(s6.shield - 28) > 2.5) bad.push('3.2 s later: health ' + s6.health + ' (never refills), shield ' + s6.shield.toFixed(1) + ' (refilled from 2 s after the hit on: about 28)');
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: pickups (times shortened): each kind taken by flying through it: boost recharging in 1 s for its time, rapid fire 10 a second for its time, a reinforced shield to 150 used first and never refilled; one fading after its life; at most 2 at once', async () => {
    const bad = [];
    await fresh();
    await sp.evaluate(() => { SHIP.times({ boostUp: 3000, rapid: 2000 }); SHIP.debug.next(1e9); SHIP.debug.clearPicks(); });
    const through = async kind => {
      await sp.evaluate(k => { const H = SHIP.debug; H.place([0, 1.5, 0], 0, 0); H.pickup(k, [0, 1.5, -0.4]); }, kind);
      await secs(0.5);
      return st();
    };
    const b = await through('b');
    if (!(b.boostUp > 2000) || b.pickups.length) bad.push('the boost pickup: ' + JSON.stringify({ up: b.boostUp, picks: b.pickups }));
    await btn('R', 4, 1); await tick(1); await btn('R', 4, 0); await secs(1.1); const b1 = await st();
    if (!(b1.boost.t > 0)) bad.push('with the boost pickup a boost lasts 1.2 s: ' + JSON.stringify(b1.boost));
    await secs(0.2); await secs(1.05); await btn('R', 4, 1); await tick(1); await btn('R', 4, 0); await tick(1); const b2 = await st();
    if (!(b2.boost.t > 0)) bad.push('with the boost pickup it recharges in 1 s: ' + JSON.stringify(b2.boost));
    await secs(2); const b3 = await st();
    if (b3.boostUp > 0) bad.push('the boost pickup did not run out after its time');
    const r = await through('r');
    if (!(r.rapid > 1000)) bad.push('the rapid fire pickup: ' + r.rapid);
    await sp.evaluate(() => SHIP.debug.place([0, 1.5, 0], 0, 0));
    const r0 = await st(), n0 = r0.bolts.length;
    await btn('R', 0, 1); await secs(1); await btn('R', 0, 0); await tick(1);
    const r1 = await st(), n1 = r1.bolts.length;
    // (flaky, 5 and 8 bolts seen once each: rapid fire off for all or part of the second. What the ship's state and its log
    // said then is printed with it, so the next red names its cause)
    if (n1 - n0 < 10 || n1 - n0 > 11) bad.push('rapid fire for a second: ' + (n1 - n0) + ' bolts, not 10: ' + JSON.stringify({ rapid: [r0.rapid, r1.rapid], on: [r0.on, r1.on], flying: [r0.flying, r1.flying], health: [r0.health, r1.health],
      bolts: r1.bolts.slice(-12).map(B => [B.by, B.dr]), log: await sp.evaluate(() => (window.__collabLog || []).filter(l => /^ship|drone|pickup/.test(l.ev || '')).slice(-8)) }));
    await secs(1.2); const r2 = await st();
    if (r2.rapid > 0) bad.push('rapid fire did not run out after its time');
    const s = await through('s');
    if (s.extra !== 50 || s.shield !== 100) bad.push('the reinforced shield: ' + s.shield + ' + ' + s.extra);
    await sp.evaluate(() => SHIP.debug.hurt(20, 'drone'));
    const s1 = await st();
    if (s1.extra !== 30 || s1.shield !== 100) bad.push('a hit with the reinforced shield: ' + s1.shield + ' + ' + s1.extra + ' (the extra used first: 100 + 30)');
    await secs(3); const s2 = await st();
    if (s2.extra !== 30) bad.push('the extra refilled: ' + s2.extra);
    // a pickup's life: gone (faded) after it; at most two at once
    await sp.evaluate(() => { SHIP.debug.pickup('b', [3, 1.5, 3], 1500); });
    await secs(1); const l1 = await st(); await secs(0.7); const l2 = await st();
    if (l1.pickups.length !== 1 || l2.pickups.length) bad.push('a pickup living 1.5 s: after 1 s ' + l1.pickups.length + ', after 1.7 s ' + l2.pickups.length);
    // (the ship down meanwhile, so it takes none)
    await sp.evaluate(() => { SHIP.times({ pickMin: 100, pickMax: 200 }); SHIP.debug.hurt(250, 'drone'); SHIP.debug.next(0); });
    let most = 0;
    for (let k = 0; k < 10; k++) { await tick(10); most = Math.max(most, (await st()).pickups.length); }
    if (most !== 2) bad.push('pickups now and then: at most ' + most + ' at once, not 2');
    await sp.evaluate(() => SHIP.times(null));
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: destroyed at 0 health (Destroyed by a drone, the strip counting down), a new ship with full shield and health 5 s later, at the controller', async () => {
    const bad = [];
    await fresh();
    await sp.evaluate(() => SHIP.debug.hurt(250, 'drone'));
    await tick(2);
    const a = await st(), n = await note();
    if (!a.down || a.killer !== 'drone' || !/^Destroyed by a drone/.test(n) || !a.drawn || a.drawn.ships !== 0 || !a.drawn.hud) bad.push('destroyed: ' + JSON.stringify({ down: a.down, killer: a.killer, n, drawn: a.drawn }));
    await hold('R', [0.2, 1.2, -0.3], 0, 15, 0);
    await secs(4.8); const b = await st();
    await secs(0.4); const c = await st();
    if (!b.down || c.down || c.shield !== 100 || c.health !== 100 || Math.abs(c.pitch) > 0.01) bad.push('5 s later (the controller nosed up 15 degrees: level all the same): ' + JSON.stringify({ at48: b.down, down: c.down, shield: c.shield, health: c.health, pitch: c.pitch }));
    const near = await sp.evaluate(() => { const v = window.__xrSeat.p({ x: 0.2, y: 1.2, z: -0.8 }); return [v.x, v.y, v.z]; });   // (the controller's, in the seat's frame)
    if (dist(c.p, near) > 0.4) bad.push('the new ship at ' + c.p.map(v => v.toFixed(2)) + ', not at the controller (' + near.map(v => v.toFixed(2)) + ')');
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: the right controller is the ship\'s while it flies: its presses reach nothing after the shell\'s guard, its ray points at nothing (the menu under it not pointed at), the left controller as ever; the right stick turns nothing while moving with the sticks, the left still moves you', async () => {
    const bad = [];
    await fresh();
    await sp.evaluate(() => { window.__w.heard.length = 0; const W = window.__w; for (const t of ['selectstart', 'select', 'selectend', 'squeezestart', 'squeeze', 'squeezeend']) { W.press(W.R, t); W.press(W.L, t); } });
    const h1 = await sp.evaluate(() => window.__w.heard.slice());
    if (h1.some(([h]) => h === 'right') || h1.filter(([h]) => h === 'left').length !== 6) bad.push('flying, what the listeners after the shell heard: ' + JSON.stringify(h1));
    // its ray at the open menu: pointing at nothing; the left's there points at it
    await sp.evaluate(() => HOST.collab.panelOpen(true)); await tick(3);
    const r = await sp.evaluate(() => {
      const m = HOST.collab.overlay().panel.mesh, c = m.getWorldPosition(new THREE.Vector3()), o = new THREE.Vector3(0.2, 1.1, -0.3), d = c.clone().sub(o).normalize();
      const a = HOST.collab.ray(1, o, d, Infinity), b = HOST.collab.ray(0, o, d, Infinity);
      return { right: a && [a.kind, a.dist, !!a.panel], left: b && [b.kind, b.dist > 0.05], hov: [!!HOST.collab.internals().hov.get(1), !!HOST.collab.internals().hov.get(0)] };
    });
    if (!r.right || r.right[0] !== 'shell' || r.right[1] !== 0 || r.right[2] || r.hov[0] || !r.left || !r.left[1] || !r.hov[1]) bad.push('the rays at the menu: ' + JSON.stringify(r));
    await sp.evaluate(() => HOST.collab.panelOpen(false));
    // landed: its presses heard again
    await sp.evaluate(() => { SHIP.launch(false); window.__wtick(2); window.__w.heard.length = 0; window.__w.press(window.__w.R, 'selectstart'); window.__w.press(window.__w.R, 'selectend'); });
    const h2 = await sp.evaluate(() => window.__w.heard.slice());
    if (h2.filter(([h]) => h === 'right').length !== 2) bad.push('landed, the right controller\'s presses: ' + JSON.stringify(h2));
    // a press begun before the launch (the trigger and the grip that launched it): its end gets through, a new one does not
    await sp.evaluate(() => { const W = window.__w; W.heard.length = 0; W.press(W.R, 'selectstart'); W.press(W.R, 'squeezestart'); SHIP.launch(true); window.__wtick(2);
      for (const t of ['select', 'selectend', 'squeeze', 'squeezeend', 'selectstart', 'select', 'selectend']) W.press(W.R, t); });
    const h3 = await sp.evaluate(() => (SHIP.state().flying ? window.__w.heard.filter(([h]) => h === 'right').map(x => x[1]) : 'not flying'));
    if (JSON.stringify(h3) !== JSON.stringify(['selectstart', 'squeezestart', 'select', 'selectend', 'squeeze', 'squeezeend'])) bad.push('a press begun before the launch, what was heard of it and of the next: ' + JSON.stringify(h3));
    await sp.evaluate(() => { SHIP.launch(false); window.__wtick(2); });
    // moving with the sticks: flying, a flick of the right stick turns nothing; the left moves you
    await sp.evaluate(() => { HOST.xr.setWalk(true); HOST.xr.walkReset(); SHIP.launch(true); window.__wtick(2); });
    const t0 = await sp.evaluate(() => HOST.xr.travel());
    await sp.evaluate(() => { const a = window.__w.R.gamepad.axes; a[2] = 0.9; window.__wtick(10); a[2] = 0; window.__wtick(2); });
    const t1 = await sp.evaluate(() => HOST.xr.travel());
    await sp.evaluate(() => { const a = window.__w.L.gamepad.axes; a[3] = -1; window.__wtick(30); a[3] = 0; window.__wtick(2); });
    const t2 = await sp.evaluate(() => HOST.xr.travel());
    if (Math.abs(t1.yaw - t0.yaw) > 1e-9) bad.push('flying, the right stick turned you ' + ((t1.yaw - t0.yaw) * D).toFixed(1) + ' degrees');
    if (Math.hypot(t2.x - t1.x, t2.z - t1.z) < 0.5) bad.push('flying, the left stick did not move you: ' + JSON.stringify([t1, t2]));
    await sp.evaluate(() => { HOST.xr.setWalk(false); HOST.xr.walkReset(); });
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: in a story\'s explore mode the right stick spins and zooms nothing while the ship flies, and again once it has landed', async () => {
    const bad = [];
    await fresh('airports');
    await sp.evaluate(() => HOST.cur.peek('(APP.enterExplore(), 0)')); await tick(3);
    await sp.evaluate(() => HOST.cur.peek(`(() => { orbit.to = null; const c = XR.ctrls[1]; c.src = window.__w.R; c.g.visible = true;
      c.g.matrix.compose(new THREE.Vector3(0.2, 1.1, -0.3), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)), new THREE.Vector3(1, 1, 1));
      c.g.matrixWorld.copy(c.g.matrix); return 0; })()`));
    const orb = () => sp.evaluate(() => HOST.cur.peek('orbit.cur.slice()'));
    const push = async () => { await sp.evaluate(() => { const a = window.__w.R.gamepad.axes; a[2] = 0.8; a[3] = 0.5; window.__wtick(20); a[2] = 0; a[3] = 0; window.__wtick(1); }); };
    const o0 = await orb(); await push(); const o1 = await orb();
    if (!(await st()).flying || JSON.stringify(o1) !== JSON.stringify(o0)) bad.push('flying, the explore view moved: ' + JSON.stringify([o0, o1]));
    await sp.evaluate(() => { SHIP.launch(false); window.__wtick(2); });
    await push(); const o2 = await orb();
    if (Math.abs(o2[0] - o1[0]) + Math.abs(o2[1] - o1[1]) < 1 || Math.abs(o2[2] - o1[2]) < 1e-3) bad.push('landed, the right stick did not spin and zoom the explore view: ' + JSON.stringify([o1, o2]));
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: a headset whose game is not in a room\'s frame takes no one\'s ship or bolts (they are in room coordinates)', async () => {
    const bad = [];
    await fresh();
    const r = await sp.evaluate(() => {
      const n = Math.round(performance.now());
      SHIP.presIn('zz', { lt: 1, p: [0, 1.2, -1], q: [0, 0, 0, 1], s: 100, h: 100 }, n);
      SHIP.fxIn({ e: [{ k: 'b', i: 1, o: [0, 1.2, -1], d: [0, 0, 1], v: 8, t: Math.round(SHIP.state().rt || n) }] }, 'zz');
      window.__wtick(2);
      const s = SHIP.state();
      return { frame: s.frame, remote: s.remote.length, bolts: s.bolts.filter(b => b.pilot === 'zz').length, pilots: s.pilots, leader: s.leader, me: s.me };
    });
    if (r.frame !== 'own' || r.remote || r.bolts || r.pilots.length !== 1 || r.leader !== r.me) bad.push(JSON.stringify(r));
    if (bad.length) errors.push(...bad.map(b => 'spaceship: not in a room\'s frame: ' + b));
  });

  await step('spaceship: the menu\'s Spaceship row launches and lands; a story change keeps it flying, hung in the next story\'s scene; the session\'s end lands it', async () => {
    const bad = [];
    await openS('qubits');
    await hold('R', [0.2, 1.1, -0.3]);
    const press = id => sp.evaluate(id => { HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); window.__wtick(2); const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); return !!(r && r.fn); }, id);
    if (!await press('extra:ships')) bad.push('no Spaceship row to press');
    await tick(2);
    const a = await st();
    if (!a.flying) bad.push('the row did not launch');
    await sp.evaluate(() => HOST.collab.panelOpen(true)); await tick(2);
    const lbl = await sp.evaluate(() => { const r = HOST.collab.menuFind('extra:ships'); return r ? r.label || r.text || '' : ''; });
    await press('extra:ships'); await tick(2);
    if ((await st()).flying) bad.push('the row did not land (' + lbl + ')');
    await press('extra:ships'); await tick(2);
    // another story: still flying, drawn in its scene
    await sp.evaluate(() => HOST.go('flock'));
    const ok = await sp.waitForFunction(() => HOST.curKey === 'flock' && !HOST.busy && HOST.cur && HOST.cur.peek('typeof LOAD !== "undefined" && LOAD.done'), null, { timeout: 60000 }).then(() => true, () => false);
    if (ok) { await sp.evaluate(() => HOST.cur.peek('xrAdopt()')); await tick(3); }
    const b = await st();
    if (!ok || !b.flying || !b.drawn || !b.drawn.inScene || b.drawn.ships !== 1) bad.push('after a story change: ' + JSON.stringify({ ok, flying: b.flying, drawn: b.drawn }));
    await sp.evaluate(() => { window.__w.s.fire('end', {}); window.__wtick(1); });
    if ((await st()).flying) bad.push('the session\'s end did not land it');
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });

  await step('spaceship: no edge along the floor (v139: it flies on past 5 m, its heading kept) and the shared set\'s middle follows it; in AR a pretend wall of the room scan does not stop it (v139); the strip over the controller and the arrow when it is out of view; nothing see-through, under 600 triangles', async () => {
    const bad = [];
    await fresh();
    // heading out along +x from the launch spot, level, the set moving: it flies on past where the arena's edge was
    // (5 m), never turned back, and the set's middle comes after it
    const c = (await st()).c;
    await sp.evaluate(c => { SHIP.debug.place([c[0], 1.5, c[1]], -Math.PI / 2, 0); SHIP.debug.freeze(false); }, c);
    let far = 0, inward = false;
    for (let k = 0; k < 40; k++) {
      await tick(10);
      const s = await st(), dx = s.p[0] - c[0], dz = s.p[2] - c[1], r = Math.hypot(dx, dz);
      far = Math.max(far, r);
      if (r > 1 && (-Math.sin(s.yaw) * dx - Math.cos(s.yaw) * dz) < 0) inward = true;
    }
    const sf = await st(), gap = sf.setC ? Math.hypot(sf.p[0] - sf.setC[0], sf.p[2] - sf.setC[1]) : -1, moved = sf.setC ? Math.hypot(sf.setC[0] - c[0], sf.setC[1] - c[1]) : 0;
    await sp.evaluate(() => SHIP.debug.freeze(true));
    if (far < 6 || inward) bad.push('past the old edge: the furthest ' + far.toFixed(3) + ' m, turned back ' + inward);
    if (!sf.setC || moved < 3 || gap > 4) bad.push('the set\'s middle: moved ' + moved.toFixed(2) + ' m, ' + gap.toFixed(2) + ' m behind the ship (' + JSON.stringify(sf.setC) + ')');
    // the strip and the arrow: the head turned away from the ship
    const h0 = await st();
    await sp.evaluate(() => { window.__w.head.yaw = Math.PI; }); await tick(2);
    const h1 = await st();
    await sp.evaluate(() => { window.__w.head.yaw = 0; }); await tick(2);
    if (!h1.drawn.hud || !h1.drawn.arrow) bad.push('looking away: the strip ' + h1.drawn.hud + ', the arrow ' + h1.drawn.arrow + ' (before: ' + JSON.stringify(h0.drawn) + ')');
    // in AR: a wall 1 m ahead along +x, its plane facing -x; flown into it, it flies on through it (v139: the room scan's
    // walls are not reliable, so nothing real stops a ship)
    await sp.evaluate(() => {
      const W = window.__w, sp = { name: 'wall', addEventListener() {}, removeEventListener() {} };
      HOST.mode = 'immersive-ar'; W.s.environmentBlendMode = 'alpha-blend'; W.s.enabledFeatures = ['plane-detection'];
      const m = new THREE.Matrix4().compose(new THREE.Vector3(1.0, 1.5, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2), new THREE.Vector3(1, 1, 1));
      W.real.set(sp, m);
      W.planes = new Set([{ planeSpace: sp, polygon: [{ x: -2, y: 0, z: -2 }, { x: 2, y: 0, z: -2 }, { x: 2, y: 0, z: 2 }, { x: -2, y: 0, z: 2 }], orientation: 'vertical', semanticLabel: 'wall' }]);
      SHIP.debug.place([0, 1.5, 0], -Math.PI / 2, 0);
      window.__wtick(1);
    });
    let maxX = 0;
    for (let k = 0; k < 15; k++) { await tick(6); maxX = Math.max(maxX, (await st()).p[0]); }
    const w = await st();
    if (maxX < 1.5 || -Math.sin(w.yaw) < 0.9) bad.push('the wall: the furthest x ' + maxX.toFixed(3) + ', heading x ' + (-Math.sin(w.yaw)).toFixed(2) + ' (stopped or turned by the wall)');
    await sp.evaluate(() => { const W = window.__w; W.planes = null; HOST.mode = 'immersive-vr'; W.s.environmentBlendMode = 'opaque'; W.s.enabledFeatures = []; });
    // additive light only: its colour added, the layer's alpha kept (v134: no black halo round the glows in AR)
    const look = await sp.evaluate(() => SHIP.debug.materials().map(m => ({ t: m.type, tr: !!m.transparent, op: m.opacity, add: m.blending === THREE.CustomBlending && m.blendSrc === THREE.OneFactor && m.blendDst === THREE.OneFactor, keep: m.blendSrcAlpha === THREE.ZeroFactor && m.blendDstAlpha === THREE.OneFactor, old: m.blending === THREE.AdditiveBlending })));
    const see = look.filter(m => (m.tr && !(m.add && m.keep)) || m.op < 1 || m.old);
    if (see.length || !look.some(m => m.add)) bad.push('see-through materials (or additive ones that write alpha): ' + JSON.stringify(see));
    // the glows and the shield's ring drawn over a see-through background (alpha 0, as in AR): light added, the alpha
    // left at 0 everywhere, its square's corners too (until v134 the whole square went opaque: a black halo)
    const px = await sp.evaluate(() => {
      const mats = SHIP.debug.materials(), gm = mats.find(m => m.type === 'ShaderMaterial' && /gl_PointCoord/.test(m.fragmentShader)), rm = mats.find(m => m.type === 'MeshBasicMaterial' && m.blending === THREE.CustomBlending);
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const r = new THREE.WebGLRenderer({ canvas: c, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
      r.setClearColor(0x000000, 0);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1], 3)); g.setAttribute('aColor', new THREE.Float32BufferAttribute([1, 0.8, 0.4], 3)); g.setAttribute('aSize', new THREE.Float32BufferAttribute([0.5], 1));
      const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.01, 10);
      sc.add(new THREE.Points(g, gm));
      const ring = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), rm); ring.position.set(0.4, 0.4, -1); sc.add(ring);
      r.render(sc, cam);
      const gl = r.getContext(), a = new Uint8Array(64 * 64 * 4); gl.readPixels(0, 0, 64, 64, gl.RGBA, gl.UNSIGNED_BYTE, a);
      let maxA = 0; for (let i = 3; i < a.length; i += 4) maxA = Math.max(maxA, a[i]);
      const at = (x, y) => Array.from(a.slice((y * 64 + x) * 4, (y * 64 + x) * 4 + 4));
      const out = { maxA, mid: at(32, 32), ring: at(52, 52) };
      r.dispose(); try { r.forceContextLoss(); } catch (e) { /* gone */ }
      return out;
    });
    if (px.maxA !== 0 || !(px.mid[0] > 100) || !(px.ring[2] > 100)) bad.push('the glows over a see-through background (alpha 0 everywhere, light added): ' + JSON.stringify(px));
    const tris = (await st()).drawn.tris;
    if (!(tris > 50 && tris < 600)) bad.push('the ship has ' + tris + ' triangles');
    if (bad.length) errors.push(...bad.map(b => 'spaceship: ' + b));
  });
  await sp.close();
}

// The VR goggles (v197; flight.js, HOST.flight, the shell's own game, and the studio's shape of kind 'goggles',
// tools/studio/engine/e6z_goggles.js). In the studio's test scene: the Add pane adds a pair, its record and card; a pretend
// VR headset (the session's frames handed to the shell's hook and the studio's xrBegin by hand, as the spaceship's steps
// do) takes them with the grip and brings them to the face: on, the scene and the panels hidden, nothing written, the
// goggles back in place, the spaceship refused; the grip pressed near the face and pulled away takes them off. Then the
// game on a page (HOST.flight.debug.page: the page's camera as the head): the ppicell package's proteins, a scan, a link
// followed, the bubble's fade and pause. SHOTS=<dir> saves pictures there. --only goggles
if (runs('goggles')) {
  const sp = await browser.newPage({ viewport: { width: 640, height: 400 } });
  sp.on('pageerror', e => errors.push('goggles: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('goggles: ' + m.text()); });
  const ss = s => sp.evaluate(s => HOST.cur.peek(s), s);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'goggles: ' + b)); };
  const shot = async name => { if (process.env.SHOTS) await sp.screenshot({ path: process.env.SHOTS.replace(/\/?$/, '/') + name + '.png' }); };
  await sp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&view=walk');
  await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
  await sp.waitForFunction(() => HOST.cur.peek('STUDIO.ready()'), null, { timeout: 120000 }).catch(() => null);
  await step('goggles: the Add pane\'s VR goggles (their record, card and tile); a pretend headset takes them with the grip and puts them on at the face (the scene and panels hidden, nothing written, back in place, the spaceship refused), the grip pulled from the face takes them off', async () => {
    const out = [];
    await ss('(STU.edit = true, X.tab = "add", renderPanes(), 0)');
    const id = await ss(`addShape('goggles')`);
    const r = await ss(`STU.items.get('${id}').rec`);
    if (!r || r.shape !== 'goggles' || r.p[1] !== 1 || r.size.join() !== '0.18,0.09,0.1') out.push('the record: ' + JSON.stringify(r));
    const card = await ss('(renderPanes(), document.querySelector("#stuPane") ? document.querySelector("#stuPane").textContent : document.body.textContent)');
    if (!/take them with the grip and bring them to your face/.test(card)) out.push('the card does not say how to put them on');
    if (await ss(`(norm('p', { shape: 'goggles', p: [0, 1, 0] }) || {}).shape`) !== 'goggles') out.push('a record of goggles is not kept');
    await ss(`(() => { const g = STU.items.get('${id}').holder.getWorldPosition(new THREE.Vector3()); STU.edit = false; WALK.pos.set(g.x - 0.1, 1.6, g.z - 0.4); WALK.yaw = Math.PI + 0.22; WALK.pitch = -Math.atan2(1.6 - g.y, 0.42); GL.camera.fov = 50; GL.camera.updateProjectionMatrix(); })()`);
    if (process.env.SHOTS) { const t = await sp.addStyleTag({ content: 'body > *:not(canvas):not(#gl){visibility:hidden !important}' }); await sp.waitForTimeout(1500); await shot('goggles-studio'); await t.evaluate(e => e.remove()); }
    await sp.waitForFunction(() => !!HOST.flight, null, { timeout: 20000 }).catch(() => out.push('flight.js was not loaded for a scene with goggles'));
    // a pretend VR session: the head at its seat (window.__xrSeat: off the origin, turned), the right controller with a
    // gamepad; the hand's places at the face are given as they were for a head at (0, 1.6, 0.6) facing -z, and W.at puts
    // them by the head where the seat has it
    await sp.evaluate(() => {
      const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion;
      const S = window.__xrSeat, sp0 = S.p({ x: 0, y: 1.6, z: 0 }), W = window.__g = { head: new V3(sp0.x, sp0.y, sp0.z), hq: new Q(...['x', 'y', 'z', 'w'].map(k => S.q({ x: 0, y: 0, z: 0, w: 1 })[k])), t: 1000, raf: [], real: new Map() };
      W.at = (x, y, z) => { const v = S.p({ x, y, z: z - 0.6 }); return new V3(v.x, v.y, v.z); };
      const spc = name => ({ name });
      const pad = () => ({ axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [{ pulse() { return Promise.resolve(true); } }] });
      W.R = { handedness: 'right', targetRayMode: 'tracked-pointer', targetRaySpace: spc('Rray'), gripSpace: spc('Rgrip'), gamepad: pad() };
      W.L = { handedness: 'left', targetRayMode: 'tracked-pointer', targetRaySpace: spc('Lray'), gripSpace: spc('Lgrip'), gamepad: pad() };
      const pose = (p, q) => ({ transform: { position: { x: p.x, y: p.y, z: p.z }, orientation: { x: q.x, y: q.y, z: q.z, w: q.w } } });
      W.frame = { getViewerPose: () => pose(W.head, W.hq), getPose: s => (W.real.has(s) ? pose(W.real.get(s), new Q()) : null) };
      W.s = { visibilityState: 'visible', renderState: {}, environmentBlendMode: 'opaque', enabledFeatures: [], inputSources: [W.L, W.R], addEventListener() {}, removeEventListener() {}, requestAnimationFrame: cb => W.raf.push(cb) };
      W.ref = { ls: [], addEventListener(t, fn) { if (t === 'reset') this.ls.push(fn); }, removeEventListener(t, fn) { this.ls = this.ls.filter(f => f !== fn); } }; W.getRef = HOST.renderer.xr.getReferenceSpace; HOST.renderer.xr.getReferenceSpace = () => W.ref;
      HOST.session = W.s; HOST.mode = 'immersive-vr';
      HOST.cur.peek('(STU.edit = false, XR.session = window.__g.s, XR.mode = "immersive-vr", xrEnterScene(), XR.stories = false, XR.inStory = true, 0)');
      // the right hand at p (renderer space), its controller in the studio's XR.ctrls[1]
      W.hand = p => { W.real.set(W.R.gripSpace, p.clone()); HOST.cur.peek(`(() => { const c = XR.ctrls[1]; c.src = window.__g.R; c.g.visible = true; c.g.matrix.makeTranslation(${p.x}, ${p.y}, ${p.z}); c.g.matrixWorld.copy(c.g.matrix); })()`); };
      W.tick = n => { for (let i = 0; i < (n || 1); i++) { W.t += 1000 / 60; HOST.flight.frame(W.s, W.t, W.frame); HOST.cur.peek('(xrBegin(window.__g.frame, 1 / 60), xrUpdate(exploreStep(1 / 60, performance.now())), settingsStep(), gogStep(1 / 60))'); } };
      W.tick(3);
    });
    const g0 = await ss(`STU.items.get('${id}').holder.getWorldPosition(new THREE.Vector3()).toArray()`);
    // the grip on them where they stand
    await sp.evaluate(([x, y, z]) => { window.__g.hand(new THREE.Vector3(x, y, z)); window.__g.tick(1); }, g0);
    const wr = await ss(`wearable(STU.items.get('${id}'))`);
    if (!wr) out.push('a pair shown with editing off is not wearable in a headset');
    await ss(`(XR.ctrls[1].hover = { kind: 'item', id: '${id}' }, xrGrab(XR.ctrls[1], true), 0)`);
    const gr = await ss('XR.ctrls[1].grab && XR.ctrls[1].grab.wear');
    if (!gr) out.push('the grip did not take them to wear');
    const rev0 = await ss('STU.rev');
    // carried half way: not on yet, nothing written
    await sp.evaluate(([x, y, z]) => { const g = window.__g; g.hand(new THREE.Vector3((x + g.head.x) / 2, (y + g.head.y) / 2, (z + g.head.z) / 2)); g.tick(2); }, g0);
    if (await sp.evaluate(() => HOST.flight.on())) out.push('on before they reached the face');
    // at the face: on, the hand let go, the goggles back in place
    await sp.evaluate(() => { const g = window.__g; g.R.gamepad.buttons[1].pressed = true; g.hand(window.__g.at(0.02, 1.58, 0.5)); g.tick(3); });
    const s1 = await sp.evaluate(() => [HOST.flight.on(), HOST.flight.owner(), HOST.flight.shown()]);
    if (!s1[0] || s1[1] !== 'studio') out.push('not on at the face: ' + JSON.stringify(s1));
    const back = await ss(`STU.items.get('${id}').holder.getWorldPosition(new THREE.Vector3()).toArray()`);
    if (Math.hypot(back[0] - g0[0], back[1] - g0[1], back[2] - g0[2]) > 1e-4) out.push('the goggles are not back where they stand');
    if (await ss('STU.rev') !== rev0) out.push('wearing wrote the item (STU.rev changed)');
    if (await ss('!!XR.ctrls[1].grab')) out.push('the hand still holds them');
    const hid = await ss('[GL.world.visible, XR.main.mesh.visible, XR.foot.mesh.visible]');
    if (hid.some(Boolean)) out.push('the scene or its panels still shown while the game is drawn: ' + hid);
    // (the controllers the game's through the shell's slot, v373: its holder; the spaceship extra, where it is here, refused)
    const held = await sp.evaluate(async () => { const S = HOST.extras.get('ships') || (HOST.extras.meta('ships') && await HOST.extras.load('ships') ? HOST.extras.get('ships') : null); return [HOST.extras.holder(), S ? S.whyNot() : null]; });
    if (held[0] !== 'flight') out.push('the controllers are not the goggles\' game\'s (the shell\'s holder: ' + JSON.stringify(held[0]) + ')');
    if (held[1] !== null && !/Not while you wear the VR goggles/.test(held[1])) out.push('the spaceship is not refused while they are on: ' + held[1]);
    if (SHIPS_HERE && held[1] === null) out.push('the spaceship extra is listed but did not load');
    if (!await sp.evaluate(() => HOST.flight.claims(window.__g.R))) out.push('the right controller is not the game\'s');
    if (await sp.evaluate(() => HOST.flight.state().grip) !== 0) out.push('the grip that carried them is a throttle before it is let go');
    // the same grip still held, pulled away: nothing (it must be let go first)
    await sp.evaluate(() => { const g = window.__g; g.hand(window.__g.at(0.3, 1.2, 0.1)); g.tick(2); });
    if (!await sp.evaluate(() => HOST.flight.on())) out.push('the grip that put them on took them off without being let go');
    // let go, pressed again at the face, pulled away: off
    await sp.evaluate(() => { const g = window.__g; g.R.gamepad.buttons[1].pressed = false; g.tick(1); g.hand(window.__g.at(0.05, 1.55, 0.5)); g.R.gamepad.buttons[1].pressed = true; g.tick(2); g.hand(window.__g.at(0.35, 1.3, 0.2)); g.tick(2); g.R.gamepad.buttons[1].pressed = false; g.tick(2); });
    const s2 = await sp.evaluate(() => HOST.flight.on());
    if (s2) out.push('the grip pulled from the face did not take them off');
    if (!await ss('GL.world.visible')) out.push('the scene not shown again once they are off');
    // (v198) on again, then the reference space's reset (a recentre): off, and the listener gone
    await sp.evaluate(([x, y, z, id]) => { const g = window.__g; g.hand(new THREE.Vector3(x, y, z)); g.tick(1); HOST.cur.peek("(XR.ctrls[1].hover = { kind: 'item', id: '" + id + "' }, xrGrab(XR.ctrls[1], true), 0)"); g.hand(window.__g.at(0.02, 1.58, 0.5)); g.tick(3); }, [...g0, id]);
    const on3 = await sp.evaluate(() => [HOST.flight.on(), window.__g.ref.ls.length]);
    if (!on3[0] || on3[1] !== 1) out.push('on again with one reset listener: ' + JSON.stringify(on3));
    await sp.evaluate(() => { const g = window.__g; for (const fn of g.ref.ls.slice()) fn({ type: 'reset' }); g.tick(2); });
    const rc = await sp.evaluate(() => [HOST.flight.on(), window.__g.ref.ls.length, (HOST.collab.notes().slice(-1)[0] || {}).text || '']);
    if (rc[0] || rc[1] !== 0 || !/origin/.test(rc[2])) out.push('a recentre did not take them off (on, listeners, notice): ' + JSON.stringify(rc));
    await sp.evaluate(() => { const g = window.__g; HOST.cur.peek('xrEnded()'); HOST.session = null; HOST.renderer.xr.getReferenceSpace = g.getRef; });
    bad(out);
  });
  // (v373) goggles naming an extra: the record's game, kept on goggles only; the card's They start row offers the flight and
  // every extra listed here (the spaceships where they are), and says when the one named is not on this device
  await step('goggles: a pair naming an extra (the record\'s game): kept on goggles only; the card offers the flight and the extras listed here, and says when the one named is not here', async () => {
    const out = [];
    const k = await ss(`[(norm('p', { shape: 'goggles', p: [0, 1, 0], game: 'ships' }) || {}).game, norm('p', { shape: 'cube', p: [0, 1, 0], game: 'ships' }), 'game' in (norm('p', { shape: 'goggles', p: [0, 1, 0], game: 'flight' }) || { game: 1 }), norm('p', { shape: 'goggles', p: [0, 1, 0], game: 'Not A Key' })]`);
    if (k[0] !== 'ships' || k[1] !== null || k[2] !== false || k[3] !== null) out.push('the record\'s game (kept, on a cube, flight, a bad key): ' + JSON.stringify(k));
    const id = await ss(`(STU.edit = true, X.tab = "add", renderPanes(), addShape('goggles'))`);
    const card = () => ss(`(select('${id}'), X.tab = 'item', renderPanes(), document.querySelector("#stuPane") ? document.querySelector("#stuPane").textContent : document.body.textContent)`);
    const c0 = await card();
    if (!/They start/.test(c0) || !/The flight/.test(c0) || (SHIPS_HERE && !/Spaceships/.test(c0))) out.push('the card\'s They start row (the flight' + (SHIPS_HERE ? ', the spaceships' : '') + '): ' + c0.slice(0, 300));
    await ss(`(itemAct('game', 'ships', '${id}'), 0)`);
    const g1 = await ss(`STU.items.get('${id}').rec.game`), c1 = await card();
    if (g1 !== 'ships') out.push('the row did not set the game: ' + JSON.stringify(g1));
    if (SHIPS_HERE && !/to start Spaceships/.test(c1)) out.push('the card does not say they start the spaceships: ' + c1.slice(0, 300));
    await ss(`(itemAct('game', 'nothere', '${id}'), 0)`);
    const c2 = await card();
    if (!/which is not on this device/.test(c2)) out.push('a game not here is not said: ' + c2.slice(0, 300));
    await ss(`(itemAct('game', '', '${id}'), 0)`);
    if (await ss(`'game' in STU.items.get('${id}').rec`)) out.push('the flight again did not drop the game from the record');
    await ss(`(itemAct('del', null, '${id}'), STU.edit = false, 0)`);
    bad(out);
  });
  await step('goggles: the game on a page (the preview): the ppicell package\'s proteins and links, a scan, a link followed, a few draw calls, the bubble\'s fade (0.3 to 0.5 m) and pause (0.4 m), off again', async () => {
    const out = [];
    await ss('(WALK.pos.set(0, 1.6, 4), WALK.yaw = 0, WALK.pitch = 0, GL.camera.fov = 85, GL.camera.updateProjectionMatrix(), 0)');
    await sp.evaluate(() => HOST.flight.debug.page(true));
    // (worn at the page's next frame, where the head is known; the proteins may be built already by the headset's step above)
    if (!await sp.waitForFunction(() => HOST.flight.state().on && HOST.flight.state().data === 'ready' && HOST.flight.state().drawn && HOST.flight.state().drawn.prot > 0, null, { timeout: 60000 }).then(() => true, () => false)) { out.push('the cell did not load: ' + JSON.stringify(await sp.evaluate(() => HOST.flight.state()))); bad(out); return; }
    const st = () => sp.evaluate(() => HOST.flight.state());
    const s0 = await st(), pd = await sp.evaluate(() => fetch('packages/ppicell/src/sets/data.js').then(r => r.text()).then(t => { const J = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); const pl = Uint8Array.from(atob(J.pl), c => c.charCodeAt(0)); let n = 0; for (let i = 0; i < pl.length; i += 2) if (pl[i] | pl[i + 1]) n++; return n; }));
    if (s0.world.N !== pd) out.push(`${s0.world.N} proteins drawn, the data places ${pd}`);
    if (!s0.drawn.root || !s0.drawn.inScene) out.push('the game is not drawn in the scene');
    await sp.addStyleTag({ content: 'body > *:not(canvas):not(#gl){visibility:hidden !important}' });
    await sp.waitForTimeout(600); await shot('goggles-cell');
    // a scan: the trigger on the protein in the sights
    await sp.evaluate(() => HOST.flight.debug.input({ trig: false }));
    await sp.waitForTimeout(200);
    await sp.evaluate(() => HOST.flight.debug.input({ trig: true }));
    await sp.waitForTimeout(400);
    await sp.evaluate(() => HOST.flight.debug.input({ trig: false }));
    await sp.waitForTimeout(400);
    const s1 = await st();
    if (!s1.game || s1.game.scanned !== 1 || s1.game.cur < 0 || s1.game.next < 0 || !s1.drawn.links || !s1.drawn.guide) out.push('the scan: ' + JSON.stringify([s1.game, s1.drawn]));
    await shot('goggles-scan');
    // flown to the next partner: the link followed
    await sp.evaluate(() => { const s = HOST.flight.state(), P = HOST.flight.world().pos, n = s.game.next; HOST.flight.debug.place([P[n * 3], P[n * 3 + 1], P[n * 3 + 2] + 1.2], 0); });
    await sp.waitForTimeout(400);
    const s2 = await st();
    if (s2.game.followed !== 1 || s2.game.cur !== s1.game.next) out.push('flying to the next partner did not follow the link: ' + JSON.stringify(s2.game));
    await shot('goggles-follow');
    // (v203) the grips: each a throttle (one squeezed half speed, both full), let go the ship coasts to a stop; either stick steers
    await sp.evaluate(() => HOST.flight.debug.input({ grip: 1 }));
    await sp.waitForTimeout(1500);
    const th1 = await st();
    await sp.evaluate(() => HOST.flight.debug.input({ grip: 1, lgrip: 1, lx: 1 }));
    await sp.waitForTimeout(1500);
    const th2 = await st();
    await sp.evaluate(() => HOST.flight.debug.input({}));
    await sp.waitForTimeout(800);
    const th3 = await st();
    if (th1.thrust !== 0.5 || !(th1.game.v > 0.2 && th1.game.v <= 1.001) || th2.thrust !== 1 || !(th2.game.v > th1.game.v) || th2.game.yaw === th1.game.yaw || th3.thrust !== 0 || !(th3.game.v < th2.game.v))
      out.push('the throttles: ' + JSON.stringify([th1, th2, th3].map(s => [s.thrust, s.game.v, s.game.yaw])));
    const calls = await sp.evaluate(() => HOST.renderer.info.render.calls);
    if (calls > 40) out.push(calls + ' draw calls');
    // the bubble: faded half way at 0.4 m (and paused), gone at 0.6 m (the scene back), back at the seat
    await sp.evaluate(() => HOST.flight.debug.head([0, 0, 0.45]));
    await sp.waitForTimeout(400);
    const b1 = await st(); await shot('goggles-bubble');
    if (!(b1.fade > 0.05 && b1.fade < 0.5 && b1.paused)) out.push('0.45 m away: fade ' + b1.fade + ', paused ' + b1.paused);
    const t1 = b1.game.t;
    await sp.evaluate(() => HOST.flight.debug.head([0, 0, 0.6]));
    await sp.waitForTimeout(400);
    const b2 = await st();
    if (b2.fade !== 0 || b2.game.t !== t1 || !await ss('GL.world.visible')) out.push('0.6 m away: fade ' + b2.fade + ', the clock ' + (b2.game.t - t1) + ' s on, the scene ' + await ss('GL.world.visible'));
    await sp.evaluate(() => HOST.flight.debug.head(null));
    await sp.waitForTimeout(400);
    const b3 = await st();
    if (b3.fade !== 1 || b3.paused || !(b3.game.t > t1)) out.push('back at the seat: ' + JSON.stringify([b3.fade, b3.paused]));
    // (v198) the headset's pose lost: after 0.3 s faded out and paused; back, on again
    await sp.evaluate(() => HOST.flight.debug.lost(true));
    await sp.waitForTimeout(700);
    const l1 = await st();
    if (l1.fade !== 0 || !l1.paused) out.push('no pose: fade ' + l1.fade + ', paused ' + l1.paused);
    await sp.evaluate(() => HOST.flight.debug.lost(false));
    await sp.waitForTimeout(400);
    const l2 = await st();
    if (l2.fade !== 1 || l2.paused) out.push('the pose back: fade ' + l2.fade + ', paused ' + l2.paused);
    await sp.evaluate(() => HOST.flight.debug.page(false));
    await sp.waitForTimeout(300);
    if (await sp.evaluate(() => HOST.flight.on()) || !await ss('GL.world.visible')) out.push('not off again');
    bad(out);
  });
  await sp.close();
}
// Real-world occlusion in AR (HOST.occlusion, occlusion.js) with a pretend AR headset (its frames driven by the test
// through three.js r128's own WebXR path), its depth a real WebGL2 texture array made in the page, a new one each frame
// (window depth with no far plane, 1 - 0.1 / metres, as a Quest 3 gives it; near on the left half of each eye, far on
// the right), and a pretend room scan (a wall 0.6 m ahead on the left). A magenta test plane 0.8 m ahead in the story's
// scene, read back from the layer's own framebuffer: hidden where the real world is nearer, drawn where it is farther,
// in both eyes; the room's wall hiding what stands behind it; the menu never hidden; the setting's default 'depth' (v195),
// the menu's row going round, Smooth edges (v195, on by default since v196: the depth blended along the fake's hard step, the same away from it; off the old shader), #occl=off, a story's own (cleared with the story), a story change in the session; the
// session's request (depth sensing asked for in AR, the ladder: a TypeError naming 'unsigned-short' asked again without
// it, another refusal without depth) and VR as ever; the new session line in every story. After a sleep (v131): a short
// hide changing nothing, a long one with the depth dead until resumed, depth dying with no sleep, a binding from before
// that throws, the room's planes with no pose and given again, depth that never comes back (the tries' cap, the Debug
// line, one notice), a changed textureType; the WebGL context lost and restored
function OCCL_FAKE() {
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const tr = (x, y, z) => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const rotX = (a, x, y, z) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, x, y, z, 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov * Math.PI / 360); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const DW = 64, DH = 64, WN = 0.1;
  // (v131, after a sleep: dead, depth that stops coming, { until: 'resume' | 'binding' | 'never', at }: brought back by
  // resumeDepthSensing, by a binding made after it died, or never; active, the session's depthActive; gen, a binding's
  // generation: one made before it moved on throws; unposed, plane spaces without a pose; tt, the depth's textureType)
  const F = window.__occl = { o: { refuseUS: false, failDepth: false, cpu: false }, session: null, time: 0, texs: [], texArr: true, texFrame: -1, frameNo: 0, made: 0, near: 0.5, far: 4, drop: null, inits: [], pauses: 0, resumes: 0,
    dead: null, active: true, gen: 0, bindings: 0, unposed: false, tt: 'texture-array' };
  const toWin = m => 1 - WN / m;   // (a depth buffer's value with no far plane)
  // (the head, its eyes, the controllers and the planes, all in the head's frame, through the seat: window.__xrSeat, see
  // XR_SEAT; perf.mjs reads this function without a seat: the origin, as before)
  const seat = () => window.__xrSeat || { m: m => m, H: 0, pose: null };
  const pose = m => { const S = seat(); return { transform: S.pose ? S.pose(m) : { matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }; };
  const head = m => { const S = seat(); return S.m(m, S.H); };
  // a wall 0.6 m ahead, from 3 m to the left to the middle, from the floor (1.6 m down) to 1 m above the eyes (newPlanes:
  // the same wall as a new set of objects, as a room scan given again)
  const wall = () => new Set([{ planeSpace: { matrix: rotX(Math.PI / 2, 0, -1.6, -0.6) }, polygon: [{ x: -3, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -2.6 }, { x: -3, y: 0, z: -2.6 }], orientation: 'vertical', semanticLabel: 'wall', lastChangedTime: 1 }]);
  F.planes = wall();
  F.newPlanes = () => { F.planes = wall(); };
  const space = o => Object.assign({ addEventListener() {}, removeEventListener() {} }, o);
  class Session extends EventTarget {
    constructor(mode, feats) {
      super(); this.mode = mode; this.renderState = { depthNear: 0.1, depthFar: 1000, baseLayer: null }; this.inputSources = []; this.visibilityState = 'visible';
      this.environmentBlendMode = mode === 'immersive-ar' ? 'alpha-blend' : 'opaque'; this.enabledFeatures = feats; this.cbs = new Map(); this.n = 0;
      if (feats.includes('depth-sensing')) { this.depthUsage = F.o.cpu ? 'cpu-optimized' : 'gpu-optimized'; this.depthDataFormat = 'float32'; }
    }
    get depthActive() { return this.depthUsage ? F.active : undefined; }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    async requestReferenceSpace(type) { return space({ type, floor: type === 'local-floor' }); }
    requestAnimationFrame(cb) { const id = ++this.n; this.cbs.set(id, cb); return id; }
    cancelAnimationFrame(id) { this.cbs.delete(id); }
    pauseDepthSensing() { F.pauses++; F.active = false; }
    resumeDepthSensing() { F.resumes++; F.active = true; if (F.dead && F.dead.until === 'resume') F.dead = null; }
    async end() { if (this.ended) return; this.ended = true; this.dispatchEvent(new Event('end')); }
  }
  // (taken for a headset's session, whose listeners outlive a story, as three.js's own do on a real one)
  window.XRSession = Session;
  WebGL2RenderingContext.prototype.makeXRCompatible = function () { return Promise.resolve(); };
  window.XRWebGLLayer = class { constructor(s, gl) {
    // a framebuffer of its own, as a headset's layer has (colour and depth)
    const W = this.framebufferWidth = gl.drawingBufferWidth, H = this.framebufferHeight = gl.drawingBufferHeight;
    const pf = gl.getParameter(gl.FRAMEBUFFER_BINDING), pr = gl.getParameter(gl.RENDERBUFFER_BINDING), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    for (const [fmt, att] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL_ATTACHMENT]]) {
      const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, fmt, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, att, gl.RENDERBUFFER, rb);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, pf); gl.bindRenderbuffer(gl.RENDERBUFFER, pr);
    this.framebuffer = fb; this.antialias = true; }
    getViewport(v) { const w = this.framebufferWidth / 2; return { x: v.eye === 'left' ? 0 : w, y: 0, width: w, height: this.framebufferHeight }; } };
  window.XRWebGLBinding = class {
    constructor(s, gl) { this.s = s; this.gl = gl; this.id = ++F.bindings; this.gen = F.gen; }
    getDepthInformation(view) {
      if (!this.s.depthUsage) throw new DOMException('Depth sensing is not enabled for this session', 'InvalidStateError');
      if (this.gen !== F.gen) throw new DOMException('This binding was made before the depth started again', 'InvalidStateError');
      if (F.dead && (F.dead.until !== 'binding' || this.id <= F.dead.at)) return null;
      if (F.drop === view.eye) return null;
      // a new real texture array each frame (window depth), the last one taken back; or, with textureType 'texture', a
      // texture of its own for each eye
      const arr = F.tt !== 'texture';
      if (F.texFrame !== F.frameNo || F.texArr !== arr) {
        const gl = this.gl, T2 = arr ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, prev = gl.getParameter(arr ? gl.TEXTURE_BINDING_2D_ARRAY : gl.TEXTURE_BINDING_2D);
        const fy = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), pm = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL), L = arr ? 2 : 1, d = new Float32Array(DW * DH * L);
        for (let l = 0; l < L; l++) for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) d[l * DW * DH + y * DW + x] = toWin(x < DW / 2 ? F.near : F.far);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        const made = (arr ? [0] : [0, 1]).map(() => {
          const t = gl.createTexture(); gl.bindTexture(T2, t);
          if (arr) gl.texImage3D(T2, 0, gl.R32F, DW, DH, 2, 0, gl.RED, gl.FLOAT, d); else gl.texImage2D(T2, 0, gl.R32F, DW, DH, 0, gl.RED, gl.FLOAT, d);   // (its filter left as made: the shell sets nearest)
          return t;
        });
        gl.bindTexture(T2, prev); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, fy); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm);
        for (const t of F.texs) gl.deleteTexture(t);
        F.texs = made; F.texArr = arr; F.texFrame = F.frameNo; F.made++;
      }
      const e = view.eye === 'left' ? 0 : 1;
      return { texture: arr ? F.texs[0] : F.texs[e], textureType: arr ? 'texture-array' : 'texture', imageIndex: arr ? e : 0, width: DW, height: DH, rawValueToMeters: 1,
        normDepthBufferFromNormView: { matrix: ident() }, depthNear: WN, depthFar: Infinity };
    }
  };
  const views = [-0.032, 0.032].map((x, i) => ({ eye: i ? 'right' : 'left', projectionMatrix: persp(90, 1, 0.05, 100), transform: null, x }));
  F.frame = () => (views.forEach(v => { v.transform = pose(head(tr(v.x, 0, 0))).transform; }), {
    session: F.session,
    getViewerPose: () => Object.assign(pose(head(ident())), { views }),
    getPose: s => (s && s.floor ? pose(tr(0, seat().H - 1.6, 0)) : s && s.matrix ? (F.unposed ? null : pose(head(s.matrix))) : null),
    detectedPlanes: F.planes, detectedMeshes: new Set(),
    // CPU depth (a phone's): metres in an array of its own, rows from the top
    getDepthInformation: v => {
      if (F.session.depthUsage !== 'cpu-optimized') throw new DOMException('Depth sensing is not enabled for the CPU', 'InvalidStateError');
      if (F.drop === v.eye) return null;
      const d = new Float32Array(DW * DH); for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) d[y * DW + x] = x < DW / 2 ? F.near : F.far;
      return { data: d.buffer, width: DW, height: DH, rawValueToMeters: 1, normDepthBufferFromNormView: { matrix: ident() } };
    },
  });
  F.step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      F.time += 1000 / 72; F.frameNo++;
      const cbs = [...F.session.cbs.values()]; F.session.cbs.clear();
      const fr = F.frame();
      for (const cb of cbs) cb(F.time, fr);
    }
  };
  // frames for a while of real time (the occlusion's clock is performance.now()), or until a test in the page holds
  F.runUntil = async (fn, ms) => { const t0 = performance.now(); let n = 0; do { F.step(1); n++; await new Promise(r => setTimeout(r, 5)); } while (!(fn && fn()) && performance.now() - t0 < ms); return n; };
  F.run = ms => F.runUntil(null, ms);
  // the session hidden for sec seconds, then visible again (a sleep; no frames meanwhile), and what the sleep did by then
  // (o.dead: the depth dead until 'resume', a 'binding' made after, or 'never'; o.active false: depthActive false; o.gen:
  // the bindings made before throw; o.unposed: plane spaces without a pose; o.planes: a new set of planes; o.tt)
  F.vis = v => { F.session.visibilityState = v; F.session.dispatchEvent(new Event('visibilitychange')); };
  F.sleep = async (sec, o = {}) => {
    F.vis('hidden');
    await new Promise(r => setTimeout(r, sec * 1000));
    if (o.dead) F.dead = { until: o.dead, at: F.bindings };
    if (o.active === false) F.active = false;
    if (o.gen) F.gen++;
    if (o.unposed) F.unposed = true;
    if (o.planes) F.newPlanes();
    if (o.tt) F.tt = o.tt;
    F.vis('visible');
  };
  // pixels of the layer's own framebuffer right after a frame: [eye, x, y], fractions of that eye's viewport from its
  // bottom left
  F.look = (pts, frames = 2) => {
    F.step(frames);
    const gl = HOST.renderer.getContext(), L = F.session.renderState.baseLayer, W = L.framebufferWidth, H = L.framebufferHeight, out = new Uint8Array(4), prev = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER, L.framebuffer);
    const px = pts.map(([eye, x, y]) => { gl.readPixels(Math.floor((eye * 0.5 + x * 0.5) * W), Math.floor(y * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out); return Array.from(out); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, prev);
    return px;
  };
  Object.defineProperty(navigator, 'xr', { configurable: true, value: {
    isSessionSupported: async () => true, addEventListener() {}, removeEventListener() {},
    requestSession: async (mode, init) => {
      const ds = init.depthSensing;
      F.inits.push(JSON.parse(JSON.stringify({ mode, init })));
      if (F.o.refuseUS && ds && ds.dataFormatPreference.includes('unsigned-short')) throw new TypeError(`Failed to read the 'dataFormatPreference' property from 'XRDepthStateInit': The provided value 'unsigned-short' is not a valid enum value of type XRDepthDataFormat.`);
      if (F.o.failDepth && ds) throw new DOMException('The requested session configuration is not supported', 'NotSupportedError');
      let feats = (init.optionalFeatures || []).slice();
      if (!ds) feats = feats.filter(f => f !== 'depth-sensing');
      const s = new Session(mode, ['viewer', 'local', ...feats]);
      if (!F.session || F.session.ended) F.session = s;
      return s;
    } } });
}
