import { BLOCK, EXTRA, ONLY, SMOKE_URL, STORY_KEYS, base, block, browser, errors, group, page, progIn, smokeStep, step } from './head.mjs';
// The headset's settings (the shell's menu, for every story; in a shared room the room's), two of them independent of
// each other: the scenes' small labels on top (sprites over everything; the default), in 3D (upright signs in the
// scene, depth-tested, turned to you) or hidden; the cards (the story panels here) in 3D (in the scene as the labels'
// signs are; the default), on top (over everything, as before) or hidden (no story panel at all, in story and explore
// mode; A or X does nothing since v125, the menu's Story tab plays); and free moving (the grip holds the scene and the
// panel like a real object, what you hold staying in your hand). Kept across a reload (a device's old labels choice, under the old key, left behind), set by a
// link. In a page of its own (its own storage, as a new device), with a pretend headset whose frames the test drives: a
// scene story (qubits), a life-size one (flock) and the globe story (airports)
// (its steps have mixed names: it runs without --only, with --block or --only 'headset settings', every step then)
group('headset settings', { timeout: 1500 }, async () => { if (!((BLOCK || !ONLY || ONLY === 'headset settings'))) return;
  const step = (name, fn) => smokeStep(name, fn, true);
  const sp = await browser.newPage({ viewport: { width: 640, height: 400 } });
  sp.on('pageerror', e => errors.push('settings: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('settings: ' + m.text()); });
  const sx = s => sp.evaluate(s => HOST.cur.peek(s), s);
  const tick = n => sp.evaluate(n => window.__tick(n), n || 1);
  const qa = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180 / Math.PI;   // degrees between two turns
  const setLook = (l, f, c) => sp.evaluate(([l, f, c]) => { if (l) HOST.xr.setLabels(l); if (c) HOST.xr.setCards(c); if (f !== undefined && f !== null) HOST.xr.setFree(f); }, [l, f, c]);
  const setCards = c => setLook(null, null, c);
  const head = (p, yaw) => sp.evaluate(([p, yaw]) => { window.__head = { p, q: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)] }; }, [p, yaw || 0]);
  // a story with the pretend headset: its own frame loop stopped; one headset frame as its frame() runs it while
  // presenting, then the shell's own frame callback (where the menu is drawn)
  const openXR = async (key, hash) => {
    await sp.goto('about:blank');
    await sp.goto(base + 'index.html#' + key + (hash || ''));
    await sp.waitForFunction(k => typeof HOST !== 'undefined' && HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0 && !!XR.panelGroup'), key, { timeout: 30000 });
    await sp.evaluate(() => HOST.mods.xr());   // (occlusion.js and the extras, loaded on demand since v226, as a session's start would)
    await sp.evaluate(() => {
      // (window.__head is in the seat's frame, window.__xrSeat: the steps move and turn it from there; __headW() is where the
      // headset has it, off the origin and turned)
      window.__head = { p: [0, 1.6, 0], q: [0, 0, 0, 1] };
      window.__headW = () => { const S = window.__xrSeat, h = window.__head, p = S.p({ x: h.p[0], y: h.p[1], z: h.p[2] }), q = S.q({ x: h.q[0], y: h.q[1], z: h.q[2], w: h.q[3] }); return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] }; };
      const pose = () => { const h = window.__headW(); return { transform: { position: { x: h.p[0], y: h.p[1], z: h.p[2] }, orientation: { x: h.q[0], y: h.q[1], z: h.q[2], w: h.q[3] } } }; };
      window.__frame = { getViewerPose: pose };
      window.__raf = [];
      HOST.renderer.xr.getReferenceSpace = () => ({});
      HOST.renderer.setAnimationLoop(null);
      window.__s = { visibilityState: 'visible', renderState: {}, environmentBlendMode: 'opaque', enabledFeatures: [], inputSources: [],
        addEventListener() {}, removeEventListener() {}, requestAnimationFrame: cb => window.__raf.push(cb) };
      HOST.session = window.__s;
      HOST.cur.peek('(XR.session = window.__s, XR.mode = "immersive-vr", xrEnterScene(), XR.stories = false, XR.inStory = true, APP.playing = false)');
      window.__tick = (n = 1) => {
        for (let i = 0; i < n; i++) {
          HOST.cur.peek(`(() => {
            xrBegin(window.__frame, 0.016);
            const hand = typeof xrPlaceGlobe === 'function', pn = performance.now();   // (the globe stories, airports and proteins, place their scene so)
            let S;
            if (APP.mode === 'story') { const ts = storyT(APP.t); S = storyState(ts); if (hand) xrPlaceGlobe(storyCam(ts)); else { xrPlace(storyCam(ts)); K.U.uTime.value = ts; updateSets(S, ts, 0.016, true); } }
            else { S = hand ? exploreStep(0.016) : exploreStep(0.016, pn); orbitStep(pn); if (hand) xrPlaceGlobe(orbit.cur); else { xrPlace(orbit.cur); updateSets(S, pn / 1000, 0.016, false); } }
            if (hand) applyUniforms(S, APP.mode === 'explore');
            GL.scene.updateMatrixWorld(true); xrUpdate(S); GL.scene.updateMatrixWorld(true);
          })()`);
          for (const cb of window.__raf.splice(0)) cb(performance.now(), window.__frame);
        }
      };
      window.__tick(3);
    });
  };
  // the scene's labels as the headset shows them: sprites on top, signs in 3D (depth-tested, upright, turned to you)
  const LABELS = `(() => {
    const look = P => { const m = P.mesh.material; return { vis: P.mesh.visible, dt: m.depthTest, dw: m.depthWrite, at: m.alphaTest, ro: P.mesh.renderOrder, v: m.version }; };
    const all = [...ST.labels, ...(LBL.sets || []), ...LBL.extra], q = new THREE.Quaternion(), up = new THREE.Vector3();
    const sp = all.filter(L => L.sprite && L.sprite.visible), sg = all.filter(L => L.sign && L.sign.visible);
    const face = L => { const c = L.sign.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(L.sign.getWorldQuaternion(q)), h = XR.head.clone().sub(c);
      n.y = 0; h.y = 0; return h.length() < 0.01 ? 0 : n.angleTo(h) * 180 / Math.PI; };
    return { sprites: sp.length, signs: sg.length, onTop: sp.every(L => !L.sprite.material.depthTest), inDepth: sg.every(L => L.sign.material.depthTest),
      q: sg.map(L => L.sign.getWorldQuaternion(q).toArray()), up: Math.min(1, ...sg.map(L => up.set(0, 1, 0).applyQuaternion(L.sign.getWorldQuaternion(q)).y)),
      face: Math.max(0, ...sg.map(face)), main: XR.main.mesh.visible, foot: XR.foot.mesh.visible, panels: [XR.main, XR.foot].map(look), land: HOST.home.parts().land.map(look) };   // (v270: the Stories screen's cards are the shell's, hosted)
  })()`;
  const labels = () => sx(LABELS);
  // the story panels (text, foot) in each cards mode: on top as before (drawn over everything), in 3D in the scene as
  // the labels' signs are (depth-tested, writing depth, drawn first of the see-through things, the clear corners cut
  // away), hidden not drawn at all; the Stories screen's panels stay on top in every mode
  const PANEL = { face: p => p.vis && !p.dt && !p.dw && !p.at && p.ro === 50, fixed: p => p.vis && p.dt && p.dw && p.at > 0 && p.ro === -1, hidden: p => !p.vis };
  const landOnTop = L => L.land.length > 0 && L.land.every(p => !p.dt && !p.dw && !p.at && p.ro === 50);
  // what a controller 0.6 m in front of a story panel, pointed at its middle, hovers ('panel:main', 'panel:foot', or
  // whatever else it reaches)
  const pointAt = async which => {
    await sx(`(() => { const P = XR.${which}, c = XR.ctrls[0]; GL.scene.updateMatrixWorld(true);
      const p = P.mesh.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(P.mesh.getWorldQuaternion(new THREE.Quaternion()));
      c.src = { targetRayMode: 'tracked-pointer', gamepad: null }; c.g.visible = true;
      c.g.matrix.compose(p.clone().addScaledVector(n, 0.6), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), n.clone().negate()), new THREE.Vector3(1, 1, 1));
      c.g.matrixWorld.copy(c.g.matrix); return 0; })()`);
    await tick(1);
    const h = await sx(`(h => h ? h.kind + (h.kind === 'panel' ? (h.P === XR.main ? ':main' : h.P === XR.foot ? ':foot' : ':other') : '') : 'none')(XR.ctrls[0].hover)`);
    await sx('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[0].hover = null, 0)'); await tick(1);
    return h;
  };
  const pointBoth = async () => [await pointAt('main'), await pointAt('foot')];
  // A or X (xr-standard button 4) pressed and let go on a controller: nothing since v125 (the owner, 8 November 2026:
  // "Dont use a and x on controllers for play pause in stories"); gives whether the story plays afterwards
  const aOrX = async () => {
    const btn = on => sx(`(() => { const c = XR.ctrls[0]; c.src = { targetRayMode: 'tracked-pointer', gamepad: { axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4].map(i => ({ pressed: i === 4 && ${on}, touched: false, value: 0 })) } }; c.g.visible = true; return 0; })()`);
    await btn(true); await tick(1); await btn(false); await tick(1);
    const now = await sx('APP.playing');
    await sx('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[0].hover = null, 0)'); await tick(1);
    return now;
  };
  // play and pause through the menu's Story tab: its copy of the story's foot panel, the play button there pointed at by
  // a controller's ray and pressed (the story's own button, through the copy); gives [pointed at it, playing after]
  const tabPlay = async () => {
    await sp.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuTab('story'); });
    await tick(3);
    // (the foot bar drawn again in story mode before it is aimed at: its regions follow its next drawing, which a loaded
    // machine's frames can leave for a few; 30 frames at most)
    for (let k = 0; k < 30 && !await sx("XR.foot.regions.some(x => x.id === 'play' && x.fn)"); k++) await tick(1);
    const aim = `(() => { const O = HOST.collab.overlay(), F = XR.foot, r = F.regions.find(x => x.id === 'play' && x.fn);
      if (!r || !O.mirror.foot.visible) return 'no ' + (!r ? 'play button on the foot bar (' + F.regions.map(x => x.id).join(' ') + ')' : 'copy of the foot bar shown (menu ' + HOST.collab.menu + ', tab ' + HOST.collab.menuTab() + ')');
      GL.scene.updateMatrixWorld(true);
      const at = O.mirror.foot.localToWorld(new THREE.Vector3((r.x + r.w / 2) / F.w - 0.5, 0.5 - (r.y + r.h / 2) / F.h, 0)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(O.mirror.foot.getWorldQuaternion(new THREE.Quaternion()));
      const c = XR.ctrls[0]; c.src = { targetRayMode: 'tracked-pointer', gamepad: null }; c.g.visible = true;
      c.g.matrix.compose(at.clone().addScaledVector(n, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), n.clone().negate()), new THREE.Vector3(1, 1, 1));
      c.g.matrixWorld.copy(c.g.matrix); return true; })()`;
    let ok = await sx(aim);
    await tick(2); if (ok === true) ok = await sx(aim); await tick(1);   // (aimed again where the menu has settled)
    const hov = await sx(`(h => !!h && h.kind === 'panel' && h.P === XR.foot && !!h.menu && (XR.foot.at(h.x, h.y) || {}).id === 'play' ? true :
      'the ray on ' + (h ? h.kind + (h.P === XR.foot ? ' foot' : h.P === XR.main ? ' main' : '') + (h.menu ? ' (the menu\\'s copy)' : '') : 'nothing'))(XR.ctrls[0].hover)`);
    await sx('(XR.ctrls[0].wantPress = true, 0)'); await tick(1);
    await sx(`(XR.ctrls[0].g.dispatchEvent({ type: 'selectend' }), 0)`); await tick(1);
    const now = await sx('APP.playing');
    await sx('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[0].hover = null, 0)');
    await sp.evaluate(() => HOST.collab.panelOpen(false)); await tick(1);
    return [ok === true ? hov : ok, now];
  };
  // the controller i at p (in the seat's frame, as the head: the rig stands at the head, facing its -z), turned yaw and
  // pitched, in degrees; put where the headset has it through the seat
  const ctrl = (i, p, yaw, pitch) => sx(`(() => { const c = XR.ctrls[${i}]; c.src = { targetRayMode: 'tracked-pointer', gamepad: null }; c.g.visible = true;
    const S = window.__xrSeat, at = S.p({ x: ${p[0]}, y: ${p[1]}, z: ${p[2]} }), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(${(pitch || 0) * Math.PI / 180}, ${(yaw || 0) * Math.PI / 180} + S.yaw, 0, 'YXZ'));
    c.g.matrix.compose(new THREE.Vector3(at.x, at.y, at.z), q, new THREE.Vector3(1, 1, 1));
    c.g.matrixWorld.copy(c.g.matrix); })()`);
  const grab = (i, kind, on) => sx(`(c => { c.hover = ${kind === 'panel' ? '{ kind: "panel", P: XR.main }' : `{ kind: "${kind}", i: -1 }`}; xrGrab(c, ${on}); return !!c.grab; })(XR.ctrls[${i}])`);
  // (lq: the world's turn in the rig, which hangs at the head turned as it faced when placed: a life-size story's world is
  // not turned in it, whatever way the seat faces; sq: that turn, the seat's yaw about the vertical, which the world's own
  // turn in the room (wq) must be, so a turn of the rig or of anything above the world shows too)
  const POSE = `(() => { GL.scene.updateMatrixWorld(true); const sy = window.__xrSeat ? window.__xrSeat.yaw : 0; return { wq: GL.world.getWorldQuaternion(new THREE.Quaternion()).toArray(), lq: GL.world.quaternion.toArray(), sq: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), sy).toArray(), rot: XR.rot.toArray(),
    pq: XR.panelGroup.quaternion.toArray(), up: new THREE.Vector3(0, 1, 0).applyQuaternion(XR.panelGroup.quaternion).y }; })()`;

  // each mode of each setting, at the moment with the most labels (the flock: explore mode with a falcon): the labels
  // follow Labels only, the story panels Cards only
  const labelModes = async key => {
    const bad = [];
    if (key === 'flock') {   // (the falcon's label shows once it is on its way)
      await setLook('face', null, 'fixed'); await sx('(APP.enterExplore(), sendFalcon([0.2, 0.1, -1]), 0)');
      for (let k = 0; k < 100 && !(await labels()).sprites; k++) await tick(1);
    }
    else {
      await setLook('face', null, 'fixed'); await tick(1);
      const t = await sp.evaluate(() => { let bt = 0, bn = -1;
        for (let t = 5; t < HOST.cur.peek('T_END'); t += 5) {
          HOST.cur.peek(`(APP.seek(${t}), APP.playing = false)`); window.__tick(1);
          const n = HOST.cur.peek('[...ST.labels, ...(LBL.sets || [])].filter(L => L.sprite && L.sprite.visible).length');
          if (n > bn) { bn = n; bt = t; }
        }
        return bt; });
      await sx(`(APP.seek(${t}), APP.playing = false)`);
    }
    const story = await sx('APP.mode') === 'story', where = story ? 'story' : 'explore';
    // the defaults: labels on top, the story panels in 3D
    await setLook('face', null, 'fixed'); await tick(3);
    const F = await labels();
    if (!(F.sprites > 0 && !F.signs && F.onTop)) bad.push(`labels on top: ${F.sprites} sprites (over everything: ${F.onTop}), ${F.signs} signs`);
    if (!F.panels.every(PANEL.fixed)) bad.push(`labels on top, cards in 3D (${where}): the story panels are not in the scene: ${JSON.stringify(F.panels)}`);
    // cards hidden, labels on top: the labels stay; neither panel drawn or pointable; A or X does nothing (v125), the
    // menu's Story tab plays
    await setCards('hidden'); await tick(3);
    const CH = await labels(), hitCH = await pointBoth();
    if (!(CH.sprites === F.sprites && CH.onTop && !CH.signs)) bad.push(`cards hidden: the labels went (${CH.sprites} sprites for ${F.sprites}, ${CH.signs} signs)`);
    if (CH.main || CH.foot || hitCH.some(h => h.startsWith('panel'))) bad.push(`cards hidden (${where}): text panel shown ${CH.main}, foot ${CH.foot}, a ray at each hovers ${hitCH}`);
    if (!landOnTop(CH)) bad.push('cards hidden: the Stories screen\'s panels are not on top: ' + JSON.stringify(CH.land));
    if (story) {
      const was = await sx('APP.playing'), ax = await aOrX(), [tab, now] = await tabPlay();
      await sx('(APP.playing = false, 0)'); await tick(1);
      if (!(was === false && ax === false)) bad.push(`cards hidden: A or X played or paused the story (${was} -> ${ax})`);
      if (!(tab === true && now === true)) bad.push(`cards hidden: the menu's Story tab did not play it (its play button pointed at through the copy: ${tab}, playing ${now})`);
    }
    // cards on top, labels on top: the panels over everything as before
    await setCards('face'); await tick(3);
    const CF = await labels(), hitCF = await pointBoth();
    if (!CF.panels.every(PANEL.face) || !landOnTop(CF)) bad.push(`cards on top (${where}): the story panels are not drawn over everything as before: ${JSON.stringify(CF.panels)}`);
    if (hitCF.join() !== 'panel:main,panel:foot') bad.push(`cards on top (${where}): a ray at each story panel's middle hovers ${hitCF}`);
    // labels in 3D, cards still on top: signs for the labels, the panels as they were
    await setLook('fixed'); await tick(3);
    const D0 = await labels();
    if (!(D0.signs === CF.sprites && !D0.sprites && D0.inDepth && D0.up > 1 - 1e-6 && D0.face < 1)) bad.push(`labels in 3D: ${D0.signs} signs for ${CF.sprites} labels, ${D0.sprites} sprites, depth-tested ${D0.inDepth}, upright ${D0.up}, turned to you within ${D0.face} deg`);
    if (!D0.panels.every(PANEL.face)) bad.push(`labels in 3D, cards on top (${where}): the story panels changed with the labels: ${JSON.stringify(D0.panels)}`);
    // cards in 3D too
    await setCards('fixed'); await tick(3);
    const D1 = await labels();
    if (!(D1.signs === D0.signs && D1.inDepth)) bad.push(`cards in 3D: the labels' signs changed with the cards (${D0.signs} -> ${D1.signs})`);
    if (!D1.panels.every(PANEL.fixed)) bad.push(`cards in 3D (${where}): the story panels are not in the scene: ${JSON.stringify(D1.panels)}`);
    if (!landOnTop(D1)) bad.push('in 3D: the Stories screen\'s panels are not on top: ' + JSON.stringify(D1.land));
    // the head moves 0.67 m sideways and turns: each sign turns to it again, upright
    await head([0.6, 1.6, 0.3], 0.5); await tick(3);
    const D2 = await labels();
    if (!(D2.signs === D1.signs && D2.inDepth && D2.up > 1 - 1e-6 && D2.face < 1)) bad.push(`in 3D, the head moved sideways: ${D2.signs} signs, turned to you within ${D2.face} deg (turned ${Math.max(0, ...D2.q.map((q, i) => qa(q, D1.q[i] || q))).toFixed(2)} deg), upright ${D2.up}`);
    // (the panels' materials are built again only when the mode changes, not every frame)
    if (!D2.panels.every((p, i) => p.v === D1.panels[i].v)) bad.push(`in 3D: the story panels' materials were built again with no change of mode (${D1.panels.map(p => p.v)} -> ${D2.panels.map(p => p.v)})`);
    await head([0, 1.6, 0]); await tick(1);
    // the pointer reaches each panel in 3D (the ray order is as on top)
    const hitD = await pointBoth();
    if (hitD.join() !== 'panel:main,panel:foot') bad.push(`cards in 3D (${where}): a ray at each story panel's middle hovers ${hitD}`);
    // labels hidden, cards in 3D: no labels; both panels drawn and pointable
    await setLook('hidden'); await tick(3);
    const H = await labels(), hitH = await pointBoth();
    if (H.sprites || H.signs) bad.push(`labels hidden (${where}): ${H.sprites + H.signs} labels`);
    if (!H.panels.every(PANEL.fixed) || hitH.join() !== 'panel:main,panel:foot') bad.push(`labels hidden (${where}): the story panels went with them (${JSON.stringify(H.panels)}, a ray at each hovers ${hitH})`);
    // in explore mode: cards hidden there too (no panel, nothing to point at), and back again in 3D and on top
    if (story) { await sx('APP.enterExplore()'); await tick(3); }
    await setLook('face', null, 'hidden'); await tick(3);
    const HX = await labels(), hitX = await pointBoth();
    if (HX.main || HX.foot || hitX.some(h => h.startsWith('panel'))) bad.push(`cards hidden in explore mode: its panels ${HX.main} ${HX.foot}, a ray at a hidden panel hovers ${hitX}`);
    await setCards('fixed'); await tick(3);
    const B1 = await labels();
    if (!B1.panels.every(PANEL.fixed)) bad.push(`cards in 3D again (explore): the story panels are not back in the scene: ${JSON.stringify(B1.panels)}`);
    await setCards('face'); await tick(3);
    const B2 = await labels(), hitB = await pointBoth();
    if (!B2.panels.every(PANEL.face) || !landOnTop(B2)) bad.push(`cards on top again (explore): the story panels are not drawn over everything: ${JSON.stringify(B2.panels)}`);
    if (hitB.join() !== 'panel:main,panel:foot') bad.push(`cards on top again (explore): a ray at each story panel's middle hovers ${hitB}`);
    await setCards('fixed');
    // the pointer's tip stays a sprite on top in every mode
    const tip = await sx(`(() => { const L = { set: typeof SET_ORDER !== 'undefined' ? SET_ORDER[0] : '', at: [0, 0, 0], i: 0, txt: ['Tip', 'here', 'tip'] }, was = XR.tip, out = [];
      XR.tip = L; for (const m of ['fixed', 'hidden', 'face']) { XR.lm = m; placeLabelXR(L, 1, XS); out.push(!!(L.sprite && L.sprite.visible) && !L.sign); }
      dropSprite(L); XR.tip = was; XR.lm = xrLabelMode(); return out; })()`);
    if (!tip.every(Boolean)) bad.push(`the pointer's tip is not a sprite in every mode (${tip})`);
    return bad;
  };
  // free moving with the grip: a scene story's scene turns with the hand (what you hold stays in it), stays when let
  // go, and faces you again with free moving off; the panel tilts with the hand. A life-size story moves only its panel
  const freeMoving = async key => {
    const bad = [], life = key === 'flock';
    await setLook('fixed', true);
    await sx(`(APP.enterExplore(), orbit.to = null, typeof setTurn === 'function' && setTurn('off'), xrRecenter(), 0)`); await tick(3);
    if (life) {
      await ctrl(0, [0.25, 1.4, -0.9]); await tick(1);
      if (await grab(0, 'sky', true)) bad.push('the grip took the sky');
      const w0 = await sx(POSE);
      if (qa(w0.lq, [0, 0, 0, 1]) > 1e-6 || qa(w0.wq, w0.sq) > 0.01) bad.push(`the flock's world is turned (in the rig ${qa(w0.lq, [0, 0, 0, 1]).toFixed(4)} deg, in the room ${qa(w0.wq, w0.sq).toFixed(4)} deg from the head's facing)`);
    } else {
      await ctrl(0, [0.25, 1.4, -0.9]); await tick(1);
      const g = await grab(0, 'globe', true), p0 = await sx(POSE);
      await sx('(GL.scene.updateMatrixWorld(true), window.__held = GL.world.worldToLocal(XR.ctrls[0].o.clone()), 0)');
      // the hand turns 90 degrees about the vertical as it moves
      for (let k = 1; k <= 6; k++) { await ctrl(0, [0.25 + 0.05 * k, 1.4 + 0.02 * k, -0.9 + 0.03 * k], 15 * k); await tick(1); }
      const p1 = await sx(POSE), d = await sx('(GL.scene.updateMatrixWorld(true), GL.world.localToWorld(window.__held.clone()).distanceTo(XR.ctrls[0].o))');
      const want = await sx(`new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2).multiply(new THREE.Quaternion().fromArray(${JSON.stringify(p0.wq)})).toArray()`);
      if (!g || Math.abs(qa(p0.wq, p1.wq) - 90) > 0.05 || qa(p1.wq, want) > 0.05 || d > 0.01)
        bad.push(`the hand turned 90 degrees: the scene turned ${qa(p0.wq, p1.wq).toFixed(3)} deg (${qa(p1.wq, want).toFixed(3)} from 90 about the vertical), the point held ${(d * 100).toFixed(2)} cm from the hand`);
      // let go, it stays
      await grab(0, 'globe', false); await ctrl(0, [0, 1.2, -0.3], -40); await tick(4);
      const p2 = await sx(POSE);
      if (qa(p2.wq, p1.wq) > 0.01) bad.push(`let go, the scene turned on by ${qa(p2.wq, p1.wq).toFixed(3)} deg`);
      const pr = await sx('HOST.cur.xrPose().rot.toArray()');
      if (qa(pr, p2.rot) > 1e-6) bad.push('xrPose().rot is not the scene\'s turn');
      // free moving off: no turn of its own, and it faces you again (from where it is, as before free moving)
      await setLook(null, false); await tick(2);
      const p3 = await sx(`(() => { const g = XR.globeBase.clone().add(XR.globeOff).negate().normalize(), f = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), g);
        return { rot: XR.rot.toArray(), w: GL.world.quaternion.toArray(), old: f.multiply(_xq).toArray() }; })()`);
      if (qa(p3.rot, [0, 0, 0, 1]) > 1e-6 || qa(p3.w, p3.old) > 1e-3) bad.push(`free moving off: a turn of ${qa(p3.rot, [0, 0, 0, 1]).toFixed(3)} deg left, ${qa(p3.w, p3.old).toFixed(4)} deg from facing you`);
      // ...and with it off a grab turns nothing
      await ctrl(0, [0.25, 1.4, -0.9]); await tick(1); await grab(0, 'globe', true);
      for (let k = 1; k <= 3; k++) { await ctrl(0, [0.25 + 0.05 * k, 1.4, -0.9], 30 * k); await tick(1); }
      if (qa(await sx('XR.rot.toArray()'), [0, 0, 0, 1]) > 1e-6) bad.push('free moving off, the grip turned the scene');
      await grab(0, 'globe', false);
      await setLook(null, true); await tick(1);
    }
    // the panel held and turned (20 degrees, pitched 30) tilts with the hand and stays so; free moving off, upright again
    await ctrl(0, [-0.4, 1.5, -0.7]); await tick(1); await grab(0, 'panel', true);
    await ctrl(0, [-0.35, 1.55, -0.7], 20, 30); await tick(2);
    await grab(0, 'panel', false); await tick(3);
    const pn = await sx(POSE), tilt = Math.acos(Math.min(1, pn.up)) * 180 / Math.PI, pq = await sx('HOST.cur.xrPose().pq.toArray()');
    if (!(tilt > 25 && tilt < 35) || qa(pq, pn.pq) > 1e-6) bad.push(`the panel held and turned tilts ${tilt.toFixed(2)} deg (xrPose().pq ${qa(pq, pn.pq).toFixed(4)} deg from it)`);
    if (life) { const w1 = await sx(POSE); if (qa(w1.lq, [0, 0, 0, 1]) > 1e-6 || qa(w1.wq, w1.sq) > 0.01) bad.push(`the flock's world turned with the panel (in the rig ${qa(w1.lq, [0, 0, 0, 1]).toFixed(4)} deg, in the room ${qa(w1.wq, w1.sq).toFixed(4)} deg from the head's facing)`); }
    await setLook(null, false); await tick(2);
    if (Math.abs((await sx(POSE)).up - 1) > 1e-6) bad.push('free moving off, the panel does not stand upright again');
    await setLook(null, true);
    await sx('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[0].hover = null, 0)');
    return bad;
  };

  // a new device (also one that chose its labels under the old key): labels on top and cards in 3D; the menu's buttons
  // go round (Labels: in 3D, hidden, on top; Cards: on top, hidden, in 3D; Moving: free, facing you), the story
  // following, and the choice is kept across a reload; a link sets them
  await step('headset settings: labels on top and cards in 3D by default; the menu\'s buttons go round, kept across a reload, set by a link', async () => {
    const bad = [];
    await openXR('qubits');
    await sp.evaluate(() => localStorage.setItem('xrLabels', 'hidden'));   // (an older version's choice: left behind)
    await openXR('qubits');
    const d0 = await sp.evaluate(() => [HOST.xr.labels(), HOST.xr.cards(), HOST.xr.free(), HOST.cur.peek('XR.lm'), HOST.cur.peek('XR.cm'), HOST.cur.peek('XR.free'), localStorage.getItem('xrLabels2'), localStorage.getItem('xrCards')]);
    if (d0.join() !== 'face,fixed,true,face,fixed,true,,') bad.push('the defaults are not labels on top, cards in 3D and free moving: ' + JSON.stringify(d0));
    await sp.evaluate(() => HOST.collab.panelOpen(true)); await tick(2);
    const press = async id => { await tick(2); const ok = await sp.evaluate(id => { const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); return !!(r && r.fn); }, id); await tick(2); return ok; };
    const seen = [], seenC = [];
    for (let k = 0; k < 3; k++) { if (!await press('labels')) { bad.push('no Labels button in the menu'); break; } seen.push(await sp.evaluate(() => HOST.xr.labels() + '/' + HOST.cur.peek('XR.lm') + '/' + HOST.xr.cards())); }
    if (seen.join() !== 'fixed/fixed/fixed,hidden/hidden/fixed,face/face/fixed') bad.push('Labels went ' + seen.join(', ') + ' (not in 3D, hidden, on top, with the story following and the cards staying)');
    for (let k = 0; k < 3; k++) { if (!await press('cards')) { bad.push('no Cards button in the menu'); break; } seenC.push(await sp.evaluate(() => HOST.xr.cards() + '/' + HOST.cur.peek('XR.cm') + '/' + HOST.xr.labels())); }
    if (seenC.join() !== 'face/face/face,hidden/hidden/face,fixed/fixed/face') bad.push('Cards went ' + seenC.join(', ') + ' (not on top, hidden, in 3D, with the story following and the labels staying)');
    if (!await press('free') || await sp.evaluate(() => HOST.xr.free() || HOST.cur.peek('XR.free'))) bad.push('Moving did not turn free moving off');
    await press('labels'); await press('labels'); await press('cards');   // (labels hidden, cards on top)
    await sp.reload(); await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.xr && HOST.curKey === 'qubits', null, { timeout: 30000 });
    const kept = await sp.evaluate(() => [HOST.xr.labels(), HOST.xr.cards(), HOST.xr.free()]);
    if (kept.join() !== 'hidden,face,false') bad.push('not kept across a reload: ' + kept);
    await sp.goto('about:blank'); await sp.goto(base + 'index.html#qubits&labels=fixed&cards=hidden&free=on');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.xr && HOST.curKey === 'qubits', null, { timeout: 30000 });
    const link = await sp.evaluate(() => [HOST.xr.labels(), HOST.xr.cards(), HOST.xr.free(), HOST.xr.sig()]);
    if (link.join() !== 'fixed,hidden,true,fixed/hidden+') bad.push('#labels=fixed&cards=hidden&free=on gave ' + link);
    await setLook('face', true, 'fixed');
    if (bad.length) errors.push(...bad.map(b => 'settings: ' + b));
  });
  for (const key of ['qubits', 'flock', 'airports']) await step(`${key}: labels and the story panels (cards) each on top, in 3D and hidden in the headset, independently; free moving with the grip`, async () => {
    await openXR(key);
    const bad = (await labelModes(key)).concat(await freeMoving(key));
    if (bad.length) errors.push(...bad.map(b => `${key}: ${b}`));
  });
  // subtitles, the third setting: off by default (nothing drawn); on through the menu's row, kept across a reload, set by
  // a link; the strip shows the words of the line on show, changes as the clock moves on (within a line too), holds while
  // paused and shows nothing in explore mode; it stays for a small turn of the head and follows a larger one with lag;
  // the pass story's in German. Every story gives its line (the caption hook)
  await step('subtitles in the headset: off by default; on through the menu, kept, set by a link; the line on show in step with the clock; following the head with lag; German', async () => {
    const bad = [];
    const SUB = () => sp.evaluate(() => { const S = HOST.collab.overlay().sub, U = HOST.collab.subtitles.state(), m = S.mesh.material;
      return { vis: S.mesh.visible, text: S.text, want: S.want, id: S.wantId, op: m.opacity, top: !m.depthTest && S.mesh.renderOrder > 50, dir: U.dir.toArray() }; });
    const settle = async (n = 8) => { for (let k = 0; k < n; k++) { await sp.waitForTimeout(50); await tick(1); } };
    const at = async (t, n) => { await sx(`(APP.seek(${t}), APP.playing = false)`); await settle(n); return SUB(); };
    // the chapter on show's words, as its panel shows them (every word of a caption is there)
    const inPanel = async s => { const all = await sx(`(() => { const s = storyT(APP.t), c = CH.find(x => s >= x.a && s < x.b) || CH[CH.length - 1]; return ST.items.find(x => x.ch === c).sec.textContent.replace(/\\s+/g, ' '); })()`);
      return !!s && s.split(' ').every(w => all.includes(w.replace(/:$/, ''))); };
    const press = async id => { await tick(2); const ok = await sp.evaluate(id => { const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); return !!(r && r.fn); }, id); await tick(2); return ok; };
    const deg = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180 / Math.PI;
    const seatYaw = await sp.evaluate(() => window.__xrSeat.yaw);   // (the head turned from the seat's own turn)
    const ahead = yaw => { const d = 16 * Math.PI / 180; yaw += seatYaw; return [-Math.sin(yaw) * Math.cos(d), -Math.sin(d), -Math.cos(yaw) * Math.cos(d)]; };
    await openXR('qubits');
    // off by default: nothing drawn at a line
    const s0 = await at(60);
    if (await sp.evaluate(() => HOST.xr.subs()) || s0.vis || s0.want) bad.push('subtitles are not off by default: ' + JSON.stringify(s0));
    // on through the menu's row (the story goes on drawing nothing of its own for it)
    await sp.evaluate(() => HOST.collab.panelOpen(true));
    if (!await press('subs') || !await sp.evaluate(() => HOST.xr.subs())) bad.push('the menu\'s Subtitles row did not turn them on');
    await sp.evaluate(() => HOST.collab.panelOpen(false));
    const s1 = await at(60);
    if (!(s1.vis && s1.op > 0.99 && s1.top && s1.text && s1.text === s1.want && await inPanel(s1.text))) bad.push('on, no caption of the line on show at 60 s: ' + JSON.stringify(s1));
    // the clock moving on: captions change, each from the line on show, a line in several captions one after the other
    const seen = [];
    for (let t = 1; t < 200; t += 1) { await sx(`(APP.seek(${t}), APP.playing = false)`); await tick(1); const u = await SUB(); if (u.want && (!seen.length || seen[seen.length - 1].want !== u.want)) seen.push(Object.assign(u, { t, ok: await inPanel(u.want) })); }
    const within = seen.some((u, i) => i && u.id.split(':')[0] === seen[i - 1].id.split(':')[0]);
    if (seen.length < 12 || !seen.every(u => u.ok) || !within) bad.push(`over 200 s: ${seen.length} captions, all from the panel's words ${seen.every(u => u.ok)}, a line cut in several ${within}: ` + JSON.stringify(seen.filter(u => !u.ok).slice(0, 3)));
    if (seen.some(u => u.want.length > 90 && u.want.includes(' '))) bad.push('a caption longer than two lines: ' + seen.find(u => u.want.length > 90).want);
    // paused, it holds
    const h0 = await at(60), t0 = await sx('APP.t');
    await settle(20);
    const h1 = await SUB();
    if (!(h1.text === h0.text && h1.vis && h1.op > 0.99 && await sx('APP.t') === t0)) bad.push('paused, the caption did not hold: ' + JSON.stringify([h0.text, h1.text, h1.op]));
    // a small turn of the head leaves it where it is; a larger one is followed, with lag
    await head([0, 1.6, 0], 0); await settle(30);
    const f0 = await SUB();
    await head([0, 1.6, 0], 10 * Math.PI / 180); await settle(10);
    const f1 = await SUB();
    if (deg(f1.dir, f0.dir) > 0.01) bad.push(`a 10 degree turn of the head moved the caption ${deg(f1.dir, f0.dir).toFixed(3)} deg`);
    await head([0, 1.6, 0], 40 * Math.PI / 180); await settle(1);
    const f2 = await SUB();
    await settle(40);
    const f3 = await SUB();
    if (!(deg(f2.dir, f0.dir) > 0.01 && deg(f2.dir, ahead(40 * Math.PI / 180)) > 10 && deg(f3.dir, ahead(40 * Math.PI / 180)) < 2)) bad.push(`a 40 degree turn: after a moment ${deg(f2.dir, ahead(0.698)).toFixed(1)} deg off the new view (it should lag), after 2 s ${deg(f3.dir, ahead(0.698)).toFixed(2)} deg`);
    await head([0, 1.6, 0], 0); await settle(40);
    // explore mode, the Stories screen: nothing
    await sx('APP.enterExplore()'); await settle(10);
    const x1 = await SUB();
    if (x1.vis || x1.want) bad.push('a caption in explore mode: ' + JSON.stringify(x1));
    if (await sx('(() => { APP.enterStory(0); APP.playing = false; const w = XR.stories; XR.stories = true; const c = xrCaption(); XR.stories = w; return c; })()') !== null) bad.push('the caption hook gives a line on the Stories screen');
    // kept across a reload, and a link sets it
    await sp.reload(); await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.xr && HOST.curKey === 'qubits', null, { timeout: 30000 });
    if (!await sp.evaluate(() => HOST.xr.subs() && HOST.xr.sig().endsWith('s'))) bad.push('subtitles on were not kept across a reload');
    await sp.evaluate(() => HOST.xr.setSubs(false));
    await sp.goto('about:blank'); await sp.goto(base + 'index.html#qubits&subs=on');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.xr && HOST.curKey === 'qubits', null, { timeout: 30000 });
    if (!await sp.evaluate(() => HOST.xr.subs())) bad.push('#subs=on did not turn them on');
    // the pass story's captions in the device's language (its panel is), English after the switch
    await openXR('pass', '&lang=de');
    const d1 = await at(20), de = await sx('LANG');
    await sx('setLang("en", false)'); await settle(10);
    const e1 = await SUB();
    if (!(de === 'de' && d1.vis && await sx('(setLang("de", false), 0)') === 0 && d1.text && e1.text && d1.text !== e1.text)) bad.push(`the pass story: German ${JSON.stringify(d1.text)}, English ${JSON.stringify(e1.text)}`);
    await sx('setLang("de", false)'); await settle(2);
    if (!await inPanel(d1.text)) bad.push('the pass story\'s German caption is not its panel\'s words: ' + d1.text);
    // the globe stories too, and the hook in all sixteen
    await openXR('airports');
    const a1 = await at(140);
    if (!(a1.vis && await inPanel(a1.text))) bad.push('the airports at 140 s: no caption of its line: ' + JSON.stringify(a1));
    // (in the program the shell runs: progIn)
    await progIn(sp);
    const miss = await sp.evaluate(async keys => (await Promise.all(keys.map(async k => /caption: ?xrCaption/.test(await window.__prog(k)) ? '' : k))).filter(Boolean),
      STORY_KEYS);
    if (miss.length) bad.push('no caption hook in ' + miss.join(', '));
    await sp.evaluate(() => HOST.xr.setSubs(false));
    if (bad.length) errors.push(...bad.map(b => 'subtitles: ' + b));
  });
  // the All stories circle's hook lines (v104): the same in every story and the studio (its cards as the
  // Stories screen, a card picking for the circle, the story panel's Stories button back to its cards). Since v270 the cards
  // are the shell's (home.js: a card's pick and its header's Back there), each story and the studio call it last in xrBegin
  // (xrHome) and ask for it before opening their Stories screen (xrHomeOK), and the carrying controller's trigger presses
  // nothing (trigOnly; the studio's own trigOnly in its own lines)
  await step('every story keeps the All stories hook lines', async () => {
    const lines = ['const xrCards = () => !!(HOST.room && HOST.room.cards && HOST.room.cards());', 'const xrAllHere = () => !!(HOST.room && HOST.room.allHere && HOST.room.allHere());',
      'if (xrCards() && !XR.stories && xrHomeOK()) { XR.stories = true; XR.inStory = false; XR.kbd.open = false; APP.playing = false; }',
      'if (XR.stories && !xrCards() && (roomOnly || (HOST.collab.mine() && HOST.room.placing()))) xrLandingClose();',
      "else if (xrAllHere() && !XR.stories && xrHomeOK()) hb('stories', 'Stories', () => HOST.room.allBack(), 130);",
      'if (xrAway() || xrCards()) { APP.playing = false; SLIDE.tail = null; }',
      "if (!xrCards()) vButton(ctx, P, 'story:close', ",
      'const xrHomeOK = () => !!(HOST.home && HOST.home.api >= 2 && typeof HOST.home.hosted === \'function\');',
      'function xrHome() { if (xrHomeOK()) try { HOST.home.hosted(XR_HOME); } catch (e) {', '\n  xrHome();', 'c.wantPress = !trigOnly(c);'];
    const own = { studio: ['if (c.wantPress) { c.wantPress = false; if (!trigOnly(c)) { xrPress(c);'] }, every = ['if (c.wantPress && !trigOnly(c))'];
    const home = ['const xrCards = () => !!(HOST.room && HOST.room.cards && HOST.room.cards());', 'fn: () => (here && !xrCards() ? xrLandingClose() : HOST.go(s.key)) });',
      "if (XR.inStory && !xrCards()) vButton(ctx, P, 'back', "];
    // (in the program the shell runs: progIn)
    await progIn(sp);
    const miss = await sp.evaluate(async ([keys, lines, own, every, home]) => (await Promise.all(keys.map(async k => {
      const t = await window.__prog(k);
      // (a story that draws its panel itself, inside, has the line in its own text, which its build stores without the
      // spaces, tools/engine/slim.mjs: a line of one row is looked for without them too)
      const sq = s => s.replace(/\s+/g, ''), bare = sq(t);
      const m = (k === 'home' ? home : lines.concat(own[k] || every)).filter(l => !t.includes(l) && (l.includes('\n') || !bare.includes(sq(l))));
      // (xrLandingSetup: no engine part since v292, a guard against its return; the other two are the home's, never a story's)
      const gone = k === 'home' ? [] : ['function xrLandingCards(', 'function xrLandingSetup(', 'function drawLandCard('].filter(l => t.includes(l));
      return m.length || gone.length ? k + ': ' + (m.length ? m.length + ' missing (' + m.map(l => l.slice(0, 40)).join(' | ') + ')' : '') + (gone.length ? ' the landing\'s own ' + gone.join(' ') : '') : '';
    }))).filter(Boolean), [[...STORY_KEYS, ...EXTRA, 'home'], lines, own, every, home]);
    if (miss.length) errors.push('the All stories hook lines are missing in ' + miss.join(', '));
  });
  // focus mode's framing line (v106): every story frames its scene for the whole page while HOST.focus() is true
  await step('every story keeps the focus mode framing lines', async () => {
    const lines = ['GL.bare = !!(HOST.focus && HOST.focus());', 'if (GL.bare) camera.setViewOffset(w, h, 0, 0.05 * h, w, h);'];
    await progIn(sp);   // (in the program the shell runs)
    const miss = await sp.evaluate(async ([keys, lines]) => (await Promise.all(keys.map(async k => { const t = await window.__prog(k); const m = lines.filter(l => !t.includes(l)); return m.length ? k + ': ' + m.length : ''; }))).filter(Boolean),
      [[...STORY_KEYS, ...EXTRA], lines]);
    if (miss.length) errors.push('the focus mode framing lines are missing in ' + miss.join(', '));
  });
  // panels per story, the menu's row for the story on show: shown (as ever), controls only (the foot bar alone: the text
  // and explore panel neither drawn nor pointable) or hidden (neither; A or X does nothing, the menu's Story tab plays), in story and explore mode;
  // each story its own, kept across a reload, set by a link for the story it opens; cards hidden
  // still hides both, labels hidden neither; no row on the Stories screen, whose panels stay
  await step('panels per story in the headset: shown, controls only, hidden through the menu; each story its own, kept, set by a link; cards hidden hides both', async () => {
    const bad = [];
    const press = async id => { await tick(2); const ok = await sp.evaluate(id => { const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); return !!(r && r.fn); }, id); await tick(2); return ok; };
    const row = () => sp.evaluate(() => { const r = HOST.collab.menuFind('panels'); return !!(r && r.fn); });
    const vis = async () => { await tick(2); return sx('(XR.main.mesh.visible ? "main" : "-") + "," + (XR.foot.mesh.visible ? "foot" : "-")'); };
    const want = { shown: 'main,foot', controls: '-,foot', hidden: '-,-' }, hits = { shown: 'panel:main,panel:foot', controls: 'x,panel:foot', hidden: 'x,x' };
    const pointed = async () => (await pointBoth()).map(h => (h.startsWith('panel') ? h : 'x')).join();
    const free = () => sx('(XR.ctrls[0].src = null, XR.ctrls[0].g.visible = false, XR.ctrls[0].hover = null, 0)');
    const ready = k => sp.waitForFunction(k => typeof HOST !== 'undefined' && HOST.panels && HOST.curKey === k, k, { timeout: 30000 });
    await openXR('qubits');
    if (!(await sp.evaluate(() => HOST.panels.get('qubits')) === 'shown' && await vis() === want.shown)) bad.push('not shown by default: ' + await vis());
    // the menu's row goes round, the story following at once
    await sp.evaluate(() => HOST.collab.panelOpen(true));
    for (let k = 0; k < 40 && !await row(); k++) { await sp.waitForTimeout(50); await tick(1); }   // (a busy machine: the menu drawn with its row)
    const seen = [];
    for (let k = 0; k < 3; k++) { if (!await press('panels')) { bad.push('no Panels row in the menu: ' + JSON.stringify(await sp.evaluate(() => [!!HOST.session, HOST.curKey, HOST.busy, HOST.onStories, HOST.room.away(), HOST.collab.code, HOST.collab.menuIds().slice(0, 12)]))); break; } seen.push(await sp.evaluate(() => HOST.panels.get('qubits')) + '/' + await vis()); }
    if (seen.join(' ') !== 'controls/-,foot hidden/-,- shown/main,foot') bad.push('the menu\'s Panels row went ' + seen.join(' ') + ' (not controls only, hidden, shown, with the panels following)');
    // on the Stories screen: no row (no story on show), and its panels stay whatever this story's are
    await sp.evaluate(() => HOST.panels.set('qubits', 'hidden'));
    // (a card shows once drawn, and the headset draws at most one card a frame: frames until all are, 60 at most; three
    // were too few for every card, red at the origin too before row K)
    await sx('(XR.stories = true, 0)'); await tick(3);
    // (v270, T-7: the cards are the shell's, HOST.home's hosted ones)
    const allShown = 'HOST.home.parts().land.length > 0 && HOST.home.parts().land.every(P => P.mesh.visible)';
    for (let k = 0; k < 60 && !await sx(allShown); k++) await tick(1);
    const land = await sx(allShown);
    if (await row() || !land) bad.push(`on the Stories screen: a Panels row ${await row()}, its panels shown ${land}`);
    await sx('(XR.stories = false, APP.enterStory(0), APP.playing = false, 0)'); await tick(3);
    await sp.evaluate(() => HOST.collab.panelOpen(false)); await tick(2);
    // each value in story and explore mode: what shows and what the pointer reaches; while hidden A or X does nothing and
    // the menu's Story tab plays
    for (const m of ['shown', 'controls', 'hidden']) {
      await sp.evaluate(m => HOST.panels.set('qubits', m), m);
      await sx('(APP.mode === "story" || APP.enterStory(0), APP.playing = false, 0)');
      const v = await vis(), h = await pointed();
      if (v !== want[m] || h !== hits[m]) bad.push(`${m} (story): ${v}, the pointer at each panel ${h}`);
      if (m === 'hidden') {
        const was = await sx('APP.playing'), ax = await aOrX(), [tab, now] = await tabPlay();
        await sx('(APP.playing = false, 0)'); await free(); await tick(1);
        if (!(was === false && ax === false)) bad.push(`hidden: A or X played or paused the story (${was} -> ${ax})`);
        if (!(tab === true && now === true)) bad.push(`hidden: the menu's Story tab did not play it (its play button pointed at through the copy: ${tab}, playing ${now})`);
      }
      await sx('APP.enterExplore()'); await tick(3);
      const vx = await vis(), hx = await pointed();
      if (vx !== want[m] || hx !== hits[m]) bad.push(`${m} (explore): ${vx}, the pointer at each panel ${hx}`);
    }
    // cards hidden still hides both, whatever the panels; back again with cards in 3D; labels hidden hides neither
    await sp.evaluate(() => HOST.panels.set('qubits', 'controls'));
    await setCards('hidden');
    const ch = await vis();
    await setCards('fixed');
    const cf = await vis();
    await setLook('hidden');
    const lh = await vis();
    await setLook('face');
    if (ch !== '-,-' || cf !== '-,foot' || lh !== '-,foot') bad.push(`cards hidden with controls only: ${ch}; cards in 3D again: ${cf}; labels hidden: ${lh}`);
    // each story its own: the flock and the airports shown, the flock then hidden; the qubits' stays
    await openXR('flock');
    const fl = await vis();
    await sp.evaluate(() => HOST.collab.panelOpen(true));
    await press('panels'); await press('panels');
    await sp.evaluate(() => HOST.collab.panelOpen(false));
    const fl2 = [await sp.evaluate(() => [HOST.panels.get('flock'), HOST.panels.get('qubits'), HOST.panels.get('airports')].join()), await vis()];
    if (fl !== want.shown || fl2.join(' ') !== 'hidden,controls,shown -,-') bad.push(`each story its own: the flock at first ${fl}, after two presses ${fl2.join(' ')} (flock, qubits, airports)`);
    // kept across a reload, per story
    await sp.reload(); await ready('flock');
    const kept = await sp.evaluate(() => ['qubits', 'flock', 'airports', 'soil'].map(k => HOST.panels.get(k)).join());
    if (kept !== 'controls,hidden,shown,shown') bad.push('not kept per story across a reload: ' + kept);
    // a link sets it for the story it opens (a globe story and the others read it alike; the design
    // room here until v217, parked)
    await openXR('airports', '&panels=controls');
    const al = [await sp.evaluate(() => ['airports', 'qubits', 'flock'].map(k => HOST.panels.get(k)).join()), await vis()];
    if (al.join(' ') !== 'controls,controls,hidden -,foot') bad.push('#airports&panels=controls gave ' + al.join(' '));
    await openXR('soil', '&panels=hidden');
    const dl = [await sp.evaluate(() => ['soil', 'airports'].map(k => HOST.panels.get(k)).join()), await vis()];
    if (dl.join(' ') !== 'hidden,controls -,-') bad.push('#soil&panels=hidden gave ' + dl.join(' '));
    await sp.evaluate(() => HOST.panels.set('soil', 'shown'));
    if (await vis() !== want.shown) bad.push('the soil story shown again: ' + await vis());
    // the same lines in every story and the studio (in the program the shell runs: progIn)
    await progIn(sp);
    const miss = await sp.evaluate(async keys => (await Promise.all(keys.map(async k => { const s = await window.__prog(k);
      // (the studio's line goes on with `&& !gogHide()`, the VR goggles' own, since v203: the shared part is what is checked)
      return s.includes("const pm = xrPanels(), pv = !land && !away && XR.cm !== 'hidden'") && s.includes('HOST.panels.sig(XR_HERE)') &&
        s.includes("const xrCardMode = () => (HOST.xr && HOST.xr.cards ? HOST.xr.cards() : xrLabelMode());") && s.includes("XR.lm = xrLabelMode(); XR.cm = xrCardMode();") &&
        s.includes("panelDepth(XR.main, XR.cm === 'fixed'); panelDepth(XR.foot, XR.cm === 'fixed');") ? '' : k; }))).filter(Boolean),
    [...STORY_KEYS, ...EXTRA]);
    if (miss.length) bad.push('no panels or cards lines in ' + miss.join(', '));
    await sp.evaluate(() => { try { localStorage.removeItem('xrPanels'); } catch (e) { /* storage blocked */ } });
    if (bad.length) errors.push(...bad.map(b => 'panels: ' + b));
  });
  // the frame-rate read-out (HOST.xr.fps, this headset's own): off by default; on through the menu's Settings row, kept
  // across a reload, set by a link; while on, drawn low in the view and a little to the left (fixed to the head, over the
  // story), with the frame rate and, from the story's frames drawn through the shell's measure (HOST.perf), its triangles
  // and draw calls; nothing drawn when off
  await step('the frame-rate read-out in the headset: off by default; on through the menu, kept, set by a link; the story\'s triangles and draw calls, low in the view', async () => {
    const bad = [];
    // (where it is in the head's view: the head as the headset has it, __headW, its turn taken off)
    const FP = () => sp.evaluate(() => { const S = HOST.collab.overlay().fps, m = S.mesh.material, p = S.mesh.position, h = window.__headW(), v = new THREE.Vector3(p.x - h.p[0], p.y - h.p[1], p.z - h.p[2]).applyQuaternion(new THREE.Quaternion(...h.q).invert()), d = v.toArray(), l = Math.hypot(...d);
      return { vis: S.mesh.visible, text: S.text, top: !m.depthTest && S.mesh.renderOrder === 52, down: Math.asin(-d[1] / l) * 180 / Math.PI, left: Math.atan2(-d[0], -d[2]) * 180 / Math.PI, dist: l }; });
    const press = async id => { await tick(2); const ok = await sp.evaluate(id => { const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); return !!(r && r.fn); }, id); await tick(2); return ok; };
    await openXR('qubits');
    const f0 = await FP();
    if (await sp.evaluate(() => HOST.xr.fps()) || f0.vis) bad.push('not off by default: ' + JSON.stringify(f0));
    await sp.evaluate(() => HOST.collab.panelOpen(true));
    if (!await press('fps') || !await sp.evaluate(() => HOST.xr.fps())) bad.push('the menu\'s Frame rate row did not turn it on');
    await sp.evaluate(() => HOST.collab.panelOpen(false));
    // (the pretend session's own loop is stopped: its frames drawn here through the shell's measure, as the renderer's loop
    // does, from the pretend head at a moment with a scene on show, until a second's numbers are in: the story's (HOST.perf,
    // its second counted from the first frame drawn here) and the shell's frame rate, the read-out's first line, which the
    // shell measures over a second of its own frames from the session's first (shared.js tick, FPS): the session here is
    // under a second old when this starts, and the first of these frames is slow, so the story's second ends first and the
    // read-out still says Measuring then)
    await sx('(APP.seek(60), APP.playing = false)');
    await sp.evaluate(async () => {
      const cam = new THREE.PerspectiveCamera(90, 1.6, 0.05, 200), h = window.__headW();
      cam.position.set(...h.p); cam.quaternion.set(...h.q);
      const f = HOST.perf.wrap(() => HOST.renderer.render(HOST.cur.peek('GL.scene'), cam)), t0 = performance.now();
      const measured = () => HOST.perf.stats() && HOST.perf.stats().n > 1 && /^\d+ fps/.test(HOST.collab.overlay().fps.text || '');
      while (performance.now() - t0 < 30000 && !measured()) { window.__tick(1); f(performance.now()); await new Promise(r => setTimeout(r, 25)); }
      window.__tick(1);
    });
    const st = await sp.evaluate(() => HOST.perf.stats()), f1 = await FP();
    const tri = f1.text && /([\d,]+) triangles · (\d+) draw calls · code ([\d.]+) ms/.exec(f1.text), fp = f1.text && /^(\d+) fps(?: of \d+ Hz)? · ([\d.]+) ms a frame, worst ([\d.]+) ms/.exec(f1.text);
    if (!(st && st.tri > 50 && st.calls > 2 && st.js > 0 && st.n > 1)) bad.push('the story\'s frames were not measured: ' + JSON.stringify(st));
    if (!(f1.vis && f1.top && tri && +tri[1].replace(/,/g, '') > 50 && +tri[2] > 2 && fp && +fp[1] > 0 && +fp[3] >= +fp[2])) bad.push('the read-out does not show plausible numbers: ' + JSON.stringify(f1));
    if (!(Math.abs(f1.down - 22) < 1 && Math.abs(f1.left - 14) < 1 && Math.abs(f1.dist - 1) < 0.01)) bad.push('the read-out is not about 22 degrees down and 14 to the left, 1 m away: ' + JSON.stringify(f1));
    // turned with the head: still in the same place in the view
    await head([0, 1.6, 0], 0.7); await tick(2);
    const f2 = await sp.evaluate(() => { const S = HOST.collab.overlay().fps, p = S.mesh.position, h = window.__headW(), q = new THREE.Quaternion(...h.q).invert(), d = new THREE.Vector3(p.x - h.p[0], p.y - h.p[1], p.z - h.p[2]).applyQuaternion(q).normalize(); return [Math.asin(-d.y) * 180 / Math.PI, Math.atan2(-d.x, -d.z) * 180 / Math.PI]; });
    if (Math.abs(f2[0] - 22) > 1 || Math.abs(f2[1] - 14) > 1) bad.push('it does not stay put in the view as the head turns: ' + JSON.stringify(f2));
    await head([0, 1.6, 0], 0);
    // kept across a reload, a link turns it off, and off nothing is drawn
    await sp.reload(); await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.xr && HOST.curKey === 'qubits', null, { timeout: 30000 });
    if (!await sp.evaluate(() => HOST.xr.fps() && localStorage.getItem('xrFps') === 'on')) bad.push('the read-out on was not kept across a reload');
    await openXR('qubits', '&fps=off');
    const f3 = await FP();
    if (await sp.evaluate(() => HOST.xr.fps()) || f3.vis) bad.push('#fps=off did not turn it off: ' + JSON.stringify(f3));
    await openXR('qubits', '&fps=on'); await tick(2);
    const f4 = await FP();
    await sp.evaluate(() => HOST.xr.setFps(false)); await tick(2);
    const f5 = await FP();
    if (!f4.vis || f5.vis) bad.push('#fps=on, then off: ' + JSON.stringify([f4.vis, f5.vis]));
    if (bad.length) errors.push(...bad.map(b => 'frame rate: ' + b));
  });
  // the frame-rate read-out on a double press of B or Y (v119: button 5 of either controller, two presses within 0.4 s;
  // no story uses it): B twice turns it on (a notice says so), Y twice off again; one press, or two 0.6 s apart, nothing;
  // a button held as its controller appears counts nothing
  await step('the frame-rate read-out: a double press of B or Y turns it on and off; one press, two slow ones or a held button nothing', async () => {
    const bad = [];
    if (!await sp.evaluate(() => HOST.curKey === 'qubits' && !!window.__tick && !!HOST.session)) await openXR('qubits');
    await sp.evaluate(() => HOST.xr.setFps(false));
    // a pretend controller (index i of the session's input sources) with button 5 (B on the right, Y on the left); seq: its
    // states, one headset frame each, in one go (two presses within 0.4 s however slowly the page draws)
    const ctl = (i, hand, held) => sp.evaluate(([i, hand, held]) => { window.__s.inputSources[i] = { handedness: hand, targetRayMode: 'tracked-pointer', gamepad: { axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(k => ({ pressed: k === 5 && held, touched: false, value: 0 })) } }; window.__tick(1); }, [i, hand, held]);
    const seq = (i, states) => sp.evaluate(([i, states]) => { const b = window.__s.inputSources[i].gamepad.buttons[5]; for (const v of states) { b.pressed = v; window.__tick(1); } }, [i, states]);
    // (its notice: the latest of the frame rate's own, not the last of all: the session's first notice, The menu, comes
    // 2.5 s of real time in and can land after it on a loaded machine); since: only the notices after the last one seen by
    // mark() (the shell keeps the last eight, the same objects)
    const mark = () => sp.evaluate(() => { window.__nmark = HOST.collab.notes().slice(-1)[0] || null; });
    const st = since => sp.evaluate(since => { const N = HOST.collab.notes(), k = since ? N.indexOf(window.__nmark) : -1; return { on: HOST.xr.fps(), note: (N.slice(k + 1).filter(n => /^Frame rate/.test(n.title || '')).slice(-1)[0] || {}).title || '' }; }, !!since);
    await ctl(0, 'right', false); await ctl(1, 'left', false);
    await seq(0, [true, false]); await tick(2);
    const s1 = await st();
    if (s1.on) bad.push('one press of B turned it on');
    await sp.waitForTimeout(500);
    await seq(0, [true, false]); await sp.waitForTimeout(600); await seq(0, [true, false]); await tick(1);
    const s2 = await st();
    if (s2.on) bad.push('two presses of B 0.6 s apart turned it on');
    await sp.waitForTimeout(500);
    await mark();
    await seq(0, [true, false, true, false]); await tick(2);
    const s3 = await st(true), f3 = await sp.evaluate(() => HOST.collab.overlay().fps.mesh.visible);
    if (!(s3.on && s3.note === 'Frame rate: on' && f3)) bad.push('a double press of B did not turn it on (with its notice, the read-out drawn): ' + JSON.stringify([s3, f3]));
    await sp.waitForTimeout(500);
    await mark();
    await seq(1, [true, false, true, false]); await tick(2);
    const s4 = await st(true);
    if (s4.on || s4.note !== 'Frame rate: off') bad.push('a double press of Y did not turn it off: ' + JSON.stringify(s4));
    // held as its controller appears: let go, pressed once, nothing (that first one was no press)
    await sp.waitForTimeout(500);
    await sp.evaluate(() => { window.__s.inputSources.length = 0; HOST.xr.setFps(false); window.__tick(1); });
    await ctl(0, 'right', true);
    await seq(0, [true, false, true, false]); await tick(1);
    const s5 = await st();
    if (s5.on) bad.push('a B held as its controller appeared counted as a press');
    await sp.evaluate(() => { window.__s.inputSources.length = 0; HOST.xr.setFps(false); window.__tick(1); });
    if (bad.length) errors.push(...bad.map(b => 'frame rate by B or Y: ' + b));
  });
  // a keypad for a word in the headset's menu (HOST.collab.keypad; the studio names scenes with it): a word typed, Delete
  // and OK give it (the menu it opened closing again); OK greyed while empty; Back gives null, and so does another tab;
  // without a headset session there is no keypad (null at once)
  await step('the headset keypad: typed, Delete and OK give the word; Back and another tab give null; none without a headset', async () => {
    const bad = [];
    const kp = o => sp.evaluate(o => { window.__kpv = undefined; HOST.collab.keypad(o).then(v => { window.__kpv = v; }); }, o);
    const press = async id => { await tick(1); const ok = await sp.evaluate(id => { const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); return !!(r && r.fn); }, id); return ok; };
    const got = () => sp.evaluate(() => [window.__kpv, HOST.collab.menu]);
    if (!await sp.evaluate(() => HOST.curKey === 'qubits' && !!window.__tick && !!HOST.session)) await openXR('qubits');   // (the step before left it so)
    await kp({ title: 'Name the scene', hint: 'Lower-case letters, digits, space and _ . -', value: '', max: 40 });
    await tick(2);
    const ids = await sp.evaluate(() => HOST.collab.menuIds().filter(i => i.startsWith('kp:')));
    const want = [...'abcdefghijklmnopqrstuvwxyz0123456789'].map(c => 'kp:' + c).concat('kp:space', 'kp:_', 'kp:.', 'kp:-', 'kp:back');
    if (want.some(i => !ids.includes(i)) || ids.includes('kp:ok') || ids.includes('kp:del')) bad.push('the keypad\'s keys (OK and Delete greyed while empty): ' + ids.join(' '));
    if (!(await got())[1]) bad.push('the menu did not open for the keypad');
    for (const k of ['a', 't', 'e', 'l', 'i', 'e', 'r', 'space', '2', '2']) if (!await press('kp:' + k)) { bad.push('no key ' + k); break; }
    await press('kp:del');
    await press('kp:ok'); await tick(1);
    const v1 = await got();
    if (v1[0] !== 'atelier 2' || v1[1]) bad.push('typing "atelier 22", Delete and OK gave ' + JSON.stringify(v1) + ' (the menu should close again)');
    await kp({ title: 'Another' }); await tick(2);
    await press('kp:x'); await press('kp:back'); await tick(1);
    const v2 = await got();
    if (v2[0] !== null || v2[1]) bad.push('Back did not give null and close the menu: ' + JSON.stringify(v2));
    await kp({ title: 'A third' }); await tick(2);
    await press('kp:y'); await press('tab:settings'); await tick(1);
    const v3 = await got();
    if (v3[0] !== null) bad.push('another tab did not give null: ' + JSON.stringify(v3));
    await sp.evaluate(() => HOST.collab.panelOpen(false));
    const v4 = await page.evaluate(() => HOST.collab.keypad({ title: 'x' }));
    if (v4 !== null) bad.push('without a headset session it gave ' + JSON.stringify(v4));
    if (bad.length) errors.push(...bad.map(b => 'keypad: ' + b));
  });
  // (plan row PL, 16 December 2026: no pass-only shell code) the limited menu's language row: a button a language for a
  // story that states two or more (its langs hook: the pass story), each named in itself, a press switching the story on
  // this device (its LANG and passLang) and never its collab.state(); none for a story that states one language (airports:
  // the engine's return, its src/text.json) or none at all (the flock: its own return)
  await step('the headset menu\'s language buttons: one a language, named in itself, for a story that states them; none for the others', async () => {
    const bad = [];
    const lim = () => sp.evaluate(() => { const C = HOST.collab; C.panelOpen(true); C.menuIdle(1e9); C.menuLevel({ limited: true }); window.__tick(3);
      const ids = C.menuIds(), L = ids.filter(i => /^lim:lang:/.test(i)); return { L, labels: L.map(i => { const r = C.menuFind(i); return r && r.label; }), page: ids.includes('subs') && !ids.some(i => /^tab:/.test(i)) }; });
    const press = id => sp.evaluate(id => { const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); window.__tick(3); return !!(r && r.fn); }, id);
    const done = () => sp.evaluate(() => { HOST.collab.menuLevel({ limited: false }); HOST.collab.panelOpen(false); window.__tick(1); });
    await openXR('pass', '&lang=en');
    const st0 = await sx('JSON.stringify(collabState())');
    const p1 = await lim();
    if (!p1.page || p1.L.join() !== 'lim:lang:en,lim:lang:de' || p1.labels.join() !== 'English,Deutsch') bad.push('pass: ' + JSON.stringify(p1));
    if (!await press('lim:lang:de') || await sx('LANG') !== 'de' || await sp.evaluate(() => localStorage.getItem('passLang')) !== 'de') bad.push('pass: Deutsch pressed, the story in ' + await sx('LANG'));
    if (await sx('JSON.stringify(collabState())') !== st0) bad.push('pass: the language reached collab.state()');
    if (!await press('lim:lang:en') || await sx('LANG') !== 'en') bad.push('pass: English pressed, the story in ' + await sx('LANG'));
    // (the review of plan row PL) a story with many languages: three a row above four, at most nine with the one on show
    // among them (here the eleventh): three rows of buttons, 76 px apart, so the rows below stay on the panel; the hook
    // stood in for a moment on pass, its own put back
    const many = await sp.evaluate(() => {
      const C = HOST.collab, cur = HOST.cur, own = cur.langs, ls = ['en', 'de', 'fr', 'it', 'es', 'nl', 'pt', 'sv', 'da', 'fi', 'pl'];
      cur.langs = () => ({ list: ls, on: 'pl', set: () => {} });
      try { window.__tick(3); const ids = C.menuIds().filter(i => /^lim:lang:/.test(i)), rs = ids.map(i => C.menuFind(i));
        return { n: ids.length, pl: ids.includes('lim:lang:pl'), cols: new Set(rs.slice(0, 3).map(r => r.x)).size, rows: [...new Set(rs.map(r => r.y))].map(y => y - rs[0].y).join() }; } finally { cur.langs = own; window.__tick(3); }
    });
    if (many.n !== 9 || !many.pl || many.cols !== 3 || many.rows !== '0,76,152') bad.push('eleven languages: ' + JSON.stringify(many) + ' (9 shown, the one on show among them, three a row, three rows 76 px apart)');
    await done();
    for (const k of ['airports', 'flock']) {
      await openXR(k);
      const o = await lim();
      if (o.L.length || !o.page) bad.push(k + ': ' + JSON.stringify(o));
      await done();
    }
    if (bad.length) errors.push(...bad.map(b => 'language buttons: ' + b));
  });
  // The shell's settings as one table (HOST.settings; the modularity and code review, plan row MR, row 9): every def is
  // named in one row of the room's reset or in its skip list (anchors and the copy of three.js only); each def moved off its
  // default through its owner's setter leaves airports' and the studio's collab.state() as they were, and only a def of the
  // room's scope changes the look; the reset (HOST.collab.defaults, as a device the room's reset reaches) brings every def
  // back to its default but the two skipped, which it leaves as they were (the owner, 17 December 2026: *Every true
  // setting*). Talk is not turned on here (no microphone in a test): its row is the collab round's
  await step('the settings\' table: every def in one reset row or skipped; each moved, collab.state() unchanged and only the room\'s look moves the look; the reset brings back all but anchors and three.js', async () => {
    const bad = [];
    const move = () => sp.evaluate(() => {
      const S = HOST.settings, J = JSON.stringify, out = [], moved = [];
      const ALT = { hz: 120, volume: 0.25, narrRoom: { code: 'ZZZ', vg: 0, on: true }, slidesPer: { qubits: true }, panels: { qubits: 'hidden' }, talkRoom: 'ZZZ' };
      const st = () => J(HOST.cur.collab.state()), look = () => J([HOST.xr.labels(), HOST.xr.cards(), HOST.xr.free(), HOST.xr.sfx()]);
      for (const d of S.list()) {
        if (d.key === 'talk') continue;
        const alt = d.key in ALT ? ALT[d.key] : d.kind === 'bool' ? !d.def : d.values ? d.values.find(v => J(v) !== J(d.def)) : undefined;
        if (alt === undefined) { out.push(d.key + ': no value off its default'); continue; }
        const s0 = st(), l0 = look();
        try { S.set(d.key, alt); } catch (e) { out.push(d.key + ': its setter threw ' + e.message); continue; }
        const v = S.get(d.key);
        if (J(v) !== J(alt)) out.push(d.key + ': set to ' + J(alt) + ', reads ' + J(v));
        else moved.push(d.key);
        if (st() !== s0) out.push(d.key + ': collab.state() changed');
        if (look() !== l0 && d.scope !== 'room') out.push(d.key + ' (scope ' + d.scope + '): the look changed');
        if (S.raw(d.store) === null) out.push(d.key + ': nothing stored');
      }
      return { out, moved, n: S.list().length };
    });
    // airports: every def through its setter, then the room's reset as this device takes it
    await openXR('airports');
    const a = await move();
    if (a.out.length) bad.push('airports: ' + a.out.join('; '));
    if (a.moved.length !== a.n - 1) bad.push('airports: moved ' + a.moved.length + ' of ' + (a.n - 1) + ' (all but Talk)');
    const r = await sp.evaluate(() => {
      const S = HOST.settings, J = JSON.stringify, rows = HOST.collab.defaultsList(), skip = HOST.collab.defaultsSkip().map(s => s.key), out = [];
      for (const d of S.list()) { const n = rows.filter(r => r.keys.includes(d.store)).length + (skip.includes(d.store) ? 1 : 0); if (n !== 1) out.push(d.store + ' in ' + n + ' rows or the skip list'); }
      if (J(skip.slice().sort()) !== J(['threeRev', 'xrAnchor'])) out.push('the skip list: ' + J(skip));
      const ok = HOST.collab.defaults('reset');
      for (const d of S.list()) {
        const at = J(d.value) === J(d.def);
        if (skip.includes(d.store) ? at : !at) out.push(d.key + (skip.includes(d.store) ? ' (skipped) went back to its default' : ' not back: ' + J(d.value) + ', its default ' + J(d.def)));
      }
      S.set('anchor', false); S.put('threeRev', null);   // (the two skipped: put back by hand)
      return { ok, out, rows: rows.length, notice: (HOST.collab.defaultsState().last || {}).why };
    });
    if (!r.ok || r.out.length || r.notice !== 'reset') bad.push('the reset: ' + JSON.stringify(r));
    // the studio: every def again, its collab.state() unchanged
    await sp.goto('about:blank'); await sp.goto(base + 'index.html#studio');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab && HOST.loading && HOST.loading.ran, null, { timeout: 60000 });
    const s = await move();
    if (s.out.length) bad.push('the studio: ' + s.out.join('; '));
    await sp.evaluate(() => { HOST.collab.defaults('reset'); HOST.settings.set('anchor', false); HOST.settings.put('threeRev', null); });
    if (bad.length) errors.push(...bad.map(b => 'settings table: ' + b));
  });
  await sp.close();
});
// The frame rate (v136; the owner, 11 November 2026: "make sure that we get a good framerate everywhere, even in the
// lobby with only the stations visible i could not reach 90fps"). A pretend Quest (FPS_FAKE: three.js r128's own WebXR
// path, a layer with a framebuffer of its own, two controllers; its session lists 72, 80, 90 and 120 Hz and records what
// updateTargetFrameRate is asked, and its layer what fixedFoveation is set to; every texture upload counted per frame),
// in a page of its own: the refresh rate asked for as a session starts (90; the highest listed at or below the setting,
// else the lowest), the Debug tab's Refresh rate row going round and asking again, kept across a reload, #hz=72, a
// session without the API greyed; the read-out's words and colour by the target; in a room on this device with every
// story's station and four more, the station cards: their title and how many people are there only (v137), drawn once
// each and again only when that count changes (never as their stories play or pause, as one is pointed at or carried:
// its edge lights instead), at most one card drawn (and sent to the GPU) a frame, their back faces hidden while the head
// is known; the menu: the Debug tab's read-outs sent line by
// line (the whole menu not sent as the frame rate changes; the row on the GPU the canvas's), the people's stations in
// the signature only on Circles; the Foveation and Resolution rows
// (FPS_FAKE: tools/lib/fakexr.mjs, which tools/perf.mjs and tools/bench/test.mjs import too)
// engine (v276; docs/agents/shell.md, "Stories put together when they open"): airports' main.js is its own code and the
// shell puts the program together with engine.js when it opens. In a page of its own: a story without engine (the first
// the index lists with none, lbi since every other built story took the form) opened first never loads engine.js;
// airports then loads it, and the program the page ran (the Blob its
// loader made, caught at URL.createObjectURL) has the fingerprint of the whole program its build writes in Node from the
// same sources (packages/airports/src/build.mjs --full -), its own text the index's; an engine whose api is below the
// story's gives the refusal sentence and leaves the page usable (airports opens again once the engine fits); (the v276
// review) a new text of airports while the site serves a newer shell is refused, and an engine.js that did not come is
// said as a failed load and asked for again at once. (The first batch, after the pilot; all of them since the second) every
// other story in the form (the index's engine entries) put together by the page's engine.js is its build's whole
// program, by fingerprint. With no story left without engine, the page opens on the start page instead and step 1 is
// said as not run. (7 December 2026) The globe's land is a file of its own, globe-land.js (tools/engine/pack.mjs's AWAY):
// the start page fetches it not, airports fetches it once beside engine.js, the page finds the same stories needing it as
// Node does (pack.mjs's awayFor, every story), an engine story without the globe (the tutorial) never fetches it, and one
// that did not come is said as a failed load of the globe story and asked for again at once; and (25 December 2026) the same of
// the film layer, film-layer.js, which airports does not fetch and only the film stories name. (The declared hook, the
// modularity review's row 7) airports' info is the engine's (v 1), ppicell's the shell's seam (legacyInfo, v 0); on each
// building() is false once loaded and follows GL.jobPend set and put back by hand (PRIME's queue likewise on endo and
// drawlab, the stories of each path that take PRIME), every member is the peek it stands
// for, and openStories gives the Stories screen the old string gave (its answer xrHomeOK()), the same on both paths. (23
// December 2026) A story whose index entry says aside (HOST.loadAside; hello here, told so by the test) runs from an address the
// service worker answers, no server asked and nothing left in the cache; no room in the cache, a worker that does not
// find it or no worker at all: from the Blob, as every other story; a program that throws is said once, in the same words;
// one that does not say aside never does; no two loads share an address, another tab's copy is left alone, one an hour old goes
block('engine', async () => {
  await step('engine: airports put together by the shell when it opens, the same program as its build writes, every other story in the form put together as its build, no engine.js for a story without engine, an engine too old refused', async () => {
    const { execFileSync } = await import('node:child_process'), path = await import('node:path'), fs = await import('node:fs');
    const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(SMOKE_URL)), '..');
    const whole = execFileSync(process.execPath, [path.join(ROOT, 'packages', 'airports', 'src', 'build.mjs'), '--full', '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const { fingerprint: fpOf } = await import(path.join(ROOT, 'tools', 'lib', 'fingerprint.mjs'));
    const want = fpOf(whole);
    const { awayFor } = await import(path.join(ROOT, 'tools', 'engine', 'pack.mjs'));
    const IDX = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'index.json'), 'utf8'));
    // (a story without engine to open first: the first listed one the index has, '' when every story is in the form)
    const PLAIN = ((IDX.packages || IDX).find(o => o && !o.engine && o.list !== 'hidden') || {}).key || '';
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), ep = await ctx.newPage(), out = [];
    ep.on('pageerror', e => out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    ep.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text().slice(0, 200)); });
    try {
      await ep.goto(base + 'index.html?nosw' + (PLAIN ? '#' + PLAIN + '&t=0' : ''));
      const built = k => ep.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), k, { timeout: 180000 });
      if (PLAIN) await built(PLAIN); else await ep.waitForFunction(() => typeof HOST !== 'undefined' && !!(HOST.packages && HOST.packages.get('airports')), null, { timeout: 60000 });   // (HOST is the page's const, never self.HOST)
      const asked = () => ep.evaluate(() => performance.getEntriesByType('resource').filter(e => /\/engine\.js(\?|$)/.test(e.name)).length);
      const askedFilm = pg => (pg || ep).evaluate(() => performance.getEntriesByType('resource').filter(e => /\/film-layer\.js(\?|$)/.test(e.name)).length);
      const askedLand = pg => (pg || ep).evaluate(() => performance.getEntriesByType('resource').filter(e => /\/globe-land\.js(\?|$)/.test(e.name)).length);
      // 1. a story without engine: engine.js neither loaded nor fetched
      const one = await ep.evaluate(k => ({ engine: !!HOST.engine, loaded: HOST.mods.loaded(), plain: (HOST.packages.get(k) || {}).engine, air: (HOST.packages.get('airports') || {}).engine }), PLAIN);
      if (one.engine || one.loaded.includes('engine') || (await asked())) out.push(`1. ${PLAIN || 'the start page'} (no engine) loaded engine.js: ${JSON.stringify(one)}, fetched ${await asked()} times`);
      if (one.plain !== undefined || one.air !== 1) out.push(`1. the index entries' engine: ${PLAIN || '(none)'} ${one.plain}, airports ${one.air} (want none and 1)`);
      if (one.loaded.includes('globeLand') || (await askedLand())) out.push(`1. ${PLAIN || 'the start page'} fetched globe-land.js ${await askedLand()} times`);
      if (one.loaded.includes('filmLayer') || (await askedFilm())) out.push(`1. ${PLAIN || 'the start page'} fetched film-layer.js ${await askedFilm()} times`);
      console.log(`  engine: step 1 opened ${PLAIN ? PLAIN + ', a story without engine' : 'the start page: no story is left without engine'}`);
      // 2. airports: engine.js loaded, the Blob the loader ran is the whole program
      await ep.evaluate(() => {
        const mk = URL.createObjectURL;
        window.__blobs = [];
        URL.createObjectURL = function (b) { const u = mk.call(URL, b); if (b && /javascript/.test(b.type || '')) window.__blobs.push({ u, b }); return u; };
        window.__mkURL = mk;
      });
      await ep.evaluate(() => HOST.start('airports'));
      await built('airports');
      const two = await ep.evaluate(async () => {
        URL.createObjectURL = window.__mkURL;
        const B = window.__blobs, pk = HOST.packages.get('airports');
        const own = await (await fetch(pk.base + 'main.js?v=' + pk.fp)).text();
        const ran = B.length ? await B[B.length - 1].b.text() : '', cut = ran.lastIndexOf('\n//# sourceURL=');
        const prog = cut >= 0 ? ran.slice(0, cut) : ran;
        return { n: B.length, ranFp: HOST.fingerprint(prog), tail: ran.slice(cut + 1, cut + 200), assembledFp: HOST.fingerprint(HOST.engine.assemble(own, HOST.engine.parts, HOST.engine.kit)),
          ownFp: HOST.fingerprint(own), indexFp: pk.files['main.js'], hostFp: HOST.fp.airports, api: HOST.engine.api, loaded: HOST.mods.loaded(),
          from: /^\/\/#from /m.test(own), key: HOST.cur.peek('KEY'), revoked: await fetch(B.length ? B[B.length - 1].u : 'blob:none').then(() => false, () => true),
          away: HOST.mods.away(own), land: !!(HOST.globeLand && HOST.engine.parts.e2_scene && HOST.engine.parts.e2_scene.GLOBE_LAND === HOST.globeLand.parts.e2_scene.GLOBE_LAND) };
      });
      if (two.n !== 1) out.push(`2. airports' loader made ${two.n} script Blobs, want 1`);
      if (two.ranFp !== want) out.push(`2. the program the page ran has fingerprint ${two.ranFp}, the build's whole program ${want}`);
      if (two.assembledFp !== want) out.push(`2. HOST.engine.assemble(the fetched main.js) gives ${two.assembledFp}, want ${want}`);
      if (!/^\/\/# sourceURL=http.*\/packages\/airports\/main\.js\?v=[0-9a-f]{16}$/.test(two.tail)) out.push(`2. the program's sourceURL line: ${JSON.stringify(two.tail)}`);
      if (two.ownFp !== two.indexFp || two.hostFp !== two.ownFp) out.push(`2. fingerprints: own text ${two.ownFp}, index ${two.indexFp}, HOST.fp ${two.hostFp} (want all the same)`);
      if (two.api !== 1 || !two.loaded.includes('engine') || !two.from || two.key !== 'airports') out.push(`2. ${JSON.stringify({ api: two.api, loaded: two.loaded, from: two.from, key: two.key })}`);
      if (!two.revoked) out.push('2. the program\'s Blob URL was not revoked after the load');
      const landN = await askedLand();
      if (JSON.stringify(two.away) !== '["globeLand"]' || !two.land || !two.loaded.includes('globeLand') || landN !== 1) out.push(`2. the globe's land: airports names ${JSON.stringify(two.away)}, its parts joined ${two.land}, loaded ${JSON.stringify(two.loaded)}, globe-land.js fetched ${landN} times (want ["globeLand"], true, loaded, once)`);
      if (two.loaded.includes('filmLayer') || (await askedFilm())) out.push(`2. airports, no film story, fetched film-layer.js ${await askedFilm()} times`);
      console.log(`  engine: whole program ${whole.length} characters, fingerprint ${want}; the page ran ${two.ranFp}; own text ${two.ownFp}`);
      // 2b. every other story in the form (the index's engine entries): its main.js, as the page fetches it, put together
      // by this page's engine.js is the whole program its build writes in Node (opening each is check.mjs --load's)
      const late = (IDX.packages || IDX).filter(o => o && o.engine && o.key !== 'airports').map(o => o.key), wants = {};
      for (const k of late) wants[k] = fpOf(execFileSync(process.execPath, [path.join(ROOT, 'packages', k, 'src', 'build.mjs'), '--full', '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }));
      const awayWant = {}, globes = [];
      for (const k of late) { awayWant[k] = awayFor(fs.readFileSync(path.join(ROOT, 'packages', k, 'main.js'), 'utf8')); if (awayWant[k].includes('globeLand')) globes.push(k); }
      const films = late.filter(k => awayWant[k].includes('filmLayer'));
      // (the files of parts kept apart that these stories name, as HOST.loadLate would fetch them beside engine.js)
      const apart = await ep.evaluate(async ms => { const r = {}; for (const m of ms) r[m] = !!(await HOST.mods.load(m, true)); return r; }, [...new Set(late.flatMap(k => awayWant[k]))]);
      if (Object.values(apart).includes(false)) out.push(`2b. a file of parts kept apart did not load: ${JSON.stringify(apart)}`);
      const twoB = await ep.evaluate(async keys => {
        const r = {};
        for (const k of keys) {
          const pk = HOST.packages.get(k);
          if (!pk) { r[k] = { missing: true }; continue; }
          const own = await (await fetch(pk.base + 'main.js?v=' + pk.fp)).text();
          let fp = null;
          try { fp = HOST.fingerprint(HOST.engine.assemble(own, HOST.engine.parts, HOST.engine.kit)); } catch (e) { fp = 'threw: ' + e.message; }
          r[k] = { fp, own: HOST.fingerprint(own), index: pk.files['main.js'], engine: pk.engine, from: /^\/\/#from /m.test(own), away: HOST.mods.away(own) };
        }
        return r;
      }, late);
      for (const k of late) {
        const g = twoB[k] || {};
        if (g.missing) { out.push(`2b. ${k} is not in the page's index`); continue; }
        if (g.fp !== wants[k]) out.push(`2b. ${k}: HOST.engine.assemble(its main.js) gives ${g.fp}, its build's whole program ${wants[k]}`);
        if (g.own !== g.index || g.engine !== 1 || !g.from) out.push(`2b. ${k}: ${JSON.stringify(g)}`);
        if (JSON.stringify(g.away) !== JSON.stringify(awayWant[k])) out.push(`2b. ${k}: the page's HOST.mods.away names ${JSON.stringify(g.away)}, Node's awayFor ${JSON.stringify(awayWant[k])}`);
      }
      if (!globes.includes('pass') || !globes.includes('exposome')) out.push(`2b. the stories that take the globe's land: ${globes.join(', ')} (want pass and the exposome among them)`);
      if (!films.includes('muscle') || !films.includes('future')) out.push(`2b. the stories that take the film layer: ${films.join(', ')} (want the living muscle and the future among them)`);
      console.log(`  engine: ${late.length} more stories put together as their builds' whole programs: ${late.join(', ') || 'none'}`);
      // 3. an engine whose api is below the story's: refused with the sentence, the page usable, airports again once it fits
      const three = await ep.evaluate(async () => {
        await HOST.start('tutorial');
        const pk = HOST.packages.get('airports');
        delete HOST.loaded.airports; pk.engine = 2;
        await HOST.start('airports');
        const line = (document.getElementById('ldLine') || {}).textContent || '';
        const r = { line, cur: HOST.curKey, busy: !!HOST.busy };
        pk.engine = 1;
        return r;
      });
      if (!/The Airports story needs a newer version of the app/.test(three.line)) out.push(`3. an engine of api 1 for a story asking 2 said ${JSON.stringify(three.line)}`);
      if (three.busy) out.push(`3. the page stayed busy after the refusal: ${JSON.stringify(three)}`);
      await ep.evaluate(() => HOST.start('airports'));
      await built('airports');
      // 4. (v276 review) the site serves a newer shell (HOST.live.behind): a new text of airports is not put together with
      // this page's older parts, it is refused with the sentence; the text already run here is still taken
      const four = await ep.evaluate(async () => {
        const was = HOST.live.behind, fp = HOST.fp.airports, r = {};
        HOST.live.behind = () => true;
        try { r.same = await HOST.load('airports', true); } catch (e) { r.same = e.message; }
        HOST.fp.airports = '0000000000000000';
        try { await HOST.load('airports', true); r.other = 'ran'; } catch (e) { r.other = e.message; }
        HOST.live.behind = was; HOST.fp.airports = fp;
        return r;
      });
      if (four.same !== false) out.push(`4. the text already run, fetched fresh while the shell is behind, gave ${JSON.stringify(four.same)} (want false)`);
      if (!/The Airports story needs a newer version of the app/.test(four.other)) out.push(`4. a new text while the shell is behind gave ${JSON.stringify(four.other)}`);
      // 5. (v276 review) engine.js not fetched (a 404 here, offline alike): said as a load that failed, not as an app too
      // old, and asked for again at once at the next opening
      const p5 = await ctx.newPage();
      p5.on('pageerror', e => out.push('5. page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
      await p5.route(/\/engine\.js(\?|$)/, r => r.fulfill({ status: 404, body: 'gone' }));
      await p5.goto(base + 'index.html?nosw' + (PLAIN ? '#' + PLAIN + '&t=0' : ''));
      if (PLAIN) await p5.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), PLAIN, { timeout: 180000 });
      else await p5.waitForFunction(() => typeof HOST !== 'undefined' && !!(HOST.packages && HOST.packages.get('airports')), null, { timeout: 60000 });
      const five = await p5.evaluate(async () => { await HOST.start('airports'); return { line: (document.getElementById('ldLine') || {}).textContent || '', busy: !!HOST.busy, failed: HOST.mods.failed('engine') }; });
      if (!/Could not load the airports story/.test(five.line) || five.busy || !five.failed) out.push(`5. engine.js a 404: ${JSON.stringify(five)}`);
      await p5.unroute(/\/engine\.js(\?|$)/);
      await p5.evaluate(() => HOST.start('airports'));
      await p5.waitForFunction(() => HOST.curKey === 'airports' && HOST.cur && HOST.cur.peek('LOAD.done'), null, { timeout: 180000 }).catch(() => out.push('5. airports did not open at once once engine.js came back'));
      console.log(`  engine: shell behind: the same text ${JSON.stringify(four.same)}, another ${JSON.stringify(four.other)}; engine.js a 404: ${JSON.stringify(five.line)}`);
      // 6. (7 December 2026) the globe's land: an engine story without the globe (the tutorial) never fetches globe-land.js;
      // one that did not come (a 404 here, offline alike) is said as a failed load of airports, not as an app too old, and
      // asked for again at once at the next opening
      const p6 = await ctx.newPage();
      p6.on('pageerror', e => out.push('6. page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
      await p6.route(/\/globe-land\.js(\?|$)/, r => r.fulfill({ status: 404, body: 'gone' }));
      await p6.goto(base + 'index.html?nosw' + (PLAIN ? '#' + PLAIN + '&t=0' : ''));
      if (PLAIN) await p6.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), PLAIN, { timeout: 180000 });
      else await p6.waitForFunction(() => typeof HOST !== 'undefined' && !!(HOST.packages && HOST.packages.get('airports')), null, { timeout: 60000 });
      await p6.evaluate(() => HOST.start('tutorial'));
      await p6.waitForFunction(() => HOST.curKey === 'tutorial' && HOST.cur && HOST.cur.peek('LOAD.done'), null, { timeout: 180000 });
      const six = await p6.evaluate(() => ({ loaded: HOST.mods.loaded(), engine: !!HOST.engine, land: !!(HOST.engine && HOST.engine.parts.e2_scene && HOST.engine.parts.e2_scene.GLOBE_LAND) }));
      const sixN = await askedLand(p6);
      if (!six.engine || six.land || six.loaded.includes('globeLand') || sixN) out.push(`6. the tutorial: ${JSON.stringify(six)}, globe-land.js fetched ${sixN} times (want engine.js only, no land)`);
      const sixB = await p6.evaluate(async () => { await HOST.start('airports'); return { line: (document.getElementById('ldLine') || {}).textContent || '', busy: !!HOST.busy, failed: HOST.mods.failed('globeLand'), cur: HOST.curKey }; });
      if (!/Could not load the airports story/.test(sixB.line) || sixB.busy || !sixB.failed) out.push(`6. globe-land.js a 404: ${JSON.stringify(sixB)}`);
      await p6.unroute(/\/globe-land\.js(\?|$)/);
      await p6.evaluate(() => HOST.start('airports'));
      await p6.waitForFunction(() => HOST.curKey === 'airports' && HOST.cur && HOST.cur.peek('LOAD.done'), null, { timeout: 180000 }).catch(() => out.push('6. airports did not open at once once globe-land.js came back'));
      // (and the film layer: the tutorial and airports have not fetched it; a 404 is said as a failed load of the film story, and the file is there for the next try)
      const filmN = await askedFilm(p6), film = films.includes('exposome3d') ? 'exposome3d' : films[0];
      if (filmN) out.push(`6. the tutorial and airports fetched film-layer.js ${filmN} times`);
      await p6.route(/\/film-layer\.js(\?|$)/, r => r.fulfill({ status: 404, body: 'gone' }));
      const sixC = await p6.evaluate(async k => { await HOST.start(k); return { line: (document.getElementById('ldLine') || {}).textContent || '', busy: !!HOST.busy, failed: HOST.mods.failed('filmLayer') }; }, film);
      if (!/^Could not load the .+ story/.test(sixC.line) || sixC.busy || !sixC.failed) out.push(`6. film-layer.js a 404: ${JSON.stringify(sixC)}`);
      await p6.unroute(/\/film-layer\.js(\?|$)/);
      await p6.evaluate(k => { HOST.start(k); }, film);
      await p6.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), film, { timeout: 180000 }).catch(() => out.push(`6. ${film} did not open at once once film-layer.js came back`));
      const sixD = await p6.evaluate(() => { const m = HOST.filmLayer; return !!(m && HOST.engine.parts.e1_head.MODELS === m.parts.e1_head.MODELS); });
      if (!sixD) out.push('6. film-layer.js did not come, or its parts did not join the engine\'s, at the next opening');
      console.log(`  engine: film-layer.js a 404 for ${film}: ${JSON.stringify(sixC.line)}; the stories that take the film layer: ${films.join(', ')}`);
      console.log(`  engine: the tutorial fetched globe-land.js ${sixN} times; globe-land.js a 404: ${JSON.stringify(sixB.line)}; the stories that take the land: ${globes.concat('airports').join(', ')}`);
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'engine: ' + o));
  });
  await step('engine: a story aside runs from the service worker\'s answer, from the Blob where that cannot be, and leaves nothing behind', async () => {
    const out = [], asked = [], ctx = await browser.newContext({ viewport: { width: 640, height: 400 } }), sp = await ctx.newPage();
    sp.on('pageerror', e => { if (!/boom aside/.test(e.message)) out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')); });
    ctx.on('response', r => { if (/aside\.js/.test(r.url())) asked.push(`${r.status()}${r.fromServiceWorker() ? ' worker' : ' server'}`); });
    const go = (how, aside) => sp.evaluate(async ([how, aside]) => {
      const pk = HOST.packages.get('hello'), L = HOST.loadSrc, P = Cache.prototype.put, A = HOST.engine && HOST.engine.assemble, ran = [], r = {};
      if (aside) pk.aside = true; else delete pk.aside;
      HOST.loadSrc = function (...q) { ran.push(/^blob:/.test(q[3]) ? 'blob' : String(q[3]).replace(/^.*\/packages\//, '').replace(/=[^&]*/g, '=')); return L.apply(this, q); };
      if (how === 'full') Cache.prototype.put = function (k, v) { return /aside\.js/.test(String(k.url || k)) ? Promise.reject(new DOMException('full', 'QuotaExceededError')) : P.call(this, k, v); };
      if (how === 'lost') Cache.prototype.put = function (k, v) { return /aside\.js/.test(String(k.url || k)) ? Promise.resolve() : P.call(this, k, v); };
      if (how === 'throws') HOST.engine.assemble = () => "throw new Error('boom aside');";
      delete HOST.loaded.hello; delete HOST.factories.hello;
      try { r.ok = await HOST.load('hello'); } catch (e) { r.no = e.message; } finally { HOST.loadSrc = L; Cache.prototype.put = P; if (A) HOST.engine.assemble = A; }
      r.ran = ran; r.has = typeof HOST.factories.hello === 'function';
      for (let i = 0; i < 40; i++) { r.left = (await (await caches.open('networks-packages')).keys()).filter(q => /aside\.js/.test(q.url)).length; if (!r.left) break; await new Promise(q => setTimeout(q, 50)); }
      r.sw = !!(navigator.serviceWorker && navigator.serviceWorker.controller); return r;
    }, [how, aside]);
    try {
      await sp.goto(base + 'index.html');
      await sp.waitForFunction(() => typeof HOST !== 'undefined' && navigator.serviceWorker && !!navigator.serviceWorker.controller && !!(HOST.packages && HOST.packages.get('hello')), null, { timeout: 60000 });
      const say = [], want = async (name, how, aside, ran, n) => {
        const k = asked.length, r = await go(how, aside), a = asked.slice(k); say.push(`${name}: ${r.ran.map(x => x.replace(/^hello\//, '')).join(', ')}`);
        if (JSON.stringify(r.ran.map(x => (x === 'blob' ? x : /^hello\/aside\.js\?v=&n=/.test(x) ? 'aside' : x))) !== JSON.stringify(ran) || !r.sw || r.left) out.push(`7. ${name}: ${JSON.stringify(r)}`);
        if (how === 'throws' ? !/file did not run \(.*boom aside/.test(r.no) || r.has : r.ok !== true || !r.has) out.push(`7. ${name}: ${JSON.stringify(r)}`);
        if (n && !a.some(x => x === '200 worker') || a.some(x => x === '200 server')) out.push(`7. ${name}: aside.js answered ${JSON.stringify(a)}`);
      };
      await want('not aside', '', false, ['blob']);
      await want('aside', '', true, ['aside'], 1);
      await want('no room', 'full', true, ['blob']);
      await want('not found by the worker', 'lost', true, ['aside', 'blob']);
      await want('a program that throws', 'throws', true, ['aside']);
      await want('aside again after it', '', true, ['aside'], 1);
      // (the cache is every tab's: another load's copy stays, on its way through it; one an hour old, left by a page closed in the middle, goes)
      const other = await sp.evaluate(async () => {
        const c = await caches.open('networks-packages'), pk = HOST.packages.get('hello'), at = (ms, w) => new URL(`${pk.base}aside.js?v=${pk.fp}&n=${ms.toString(36)}-${w}`, location.href).href, now = Date.now();
        await c.put(at(now, 'tab'), new Response('1')); await c.put(at(now - 2 * 36e5, 'old'), new Response('1'));
        const L = HOST.loadSrc, seen = []; HOST.loadSrc = function (...q) { seen.push(q[3]); return L.apply(this, q); };
        pk.aside = true;
        try { for (let i = 0; i < 2; i++) { delete HOST.loaded.hello; delete HOST.factories.hello; await HOST.load('hello'); } } finally { HOST.loadSrc = L; }
        const left = async () => (await c.keys()).filter(q => /aside\.js/.test(q.url)).map(q => q.url.replace(/^.*-/, '')).sort().join();
        for (let i = 0; i < 40 && await left() !== 'tab'; i++) await new Promise(q => setTimeout(q, 50));
        const r = { left: await left(), two: new Set(seen).size, all: seen.length }; await c.delete(at(now, 'tab')); return r;
      });
      if (JSON.stringify(other) !== JSON.stringify({ left: 'tab', two: 2, all: 2 })) out.push(`7. two loads beside another tab's: ${JSON.stringify(other)}`);
      await sp.evaluate(() => HOST.start('hello'));
      await sp.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && HOST.cur.peek('LOAD.done'), null, { timeout: 60000 }).catch(() => out.push('7. hello, run from aside, did not open'));
      console.log('  engine: a story aside: ' + say.join('; '));
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'engine: ' + o));
  });
  // (the declared hook, the modularity review's row 7) what the shell reads of a story: airports through the engine's
  // storyReturn (info.v 1), ppicell through the shell's seam, legacyInfo (v 0); on each, building() seen true while its
  // sets build and false once loaded, every member the same as the peek it stands for, and openStories giving the same
  // Stories screen (its answer, XR.stories and XR.inStory) as the string the shell ran before, on both paths alike
  await step('engine: the declared hook, info and openStories, on the engine\'s path (airports) and the seam\'s (ppicell)', async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), hp = await ctx.newPage(), out = [];
    hp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    try {
      await hp.goto(base + 'index.html?nosw');
      await hp.waitForFunction(() => typeof HOST !== 'undefined' && !!(HOST.packages && HOST.packages.get('airports') && HOST.packages.get('ppicell')), null, { timeout: 60000 });
      const seen = {};
      for (const k of ['airports', 'ppicell']) {
        // building() each frame from the moment the story's object is made until 30 frames after it is loaded and building
        // no more (its sets built between frames, GL.jobPend, or waiting for the card, PRIME's queue: a fast desktop may
        // build them all within its load steps, so the frames that saw it are counted, not asked for); then a set made to
        // build by hand (GL.jobPend set, as buildTurn sets it) is seen at once, and gone once it is put back: the member
        // reads the story's live state on both paths (the seam keeps GL, never its value)
        seen[k] = await hp.evaluate(async k => {
          const was = HOST.cur, r = { key: k, on: 0, off: 0, doneOff: 0 }, t0 = performance.now();
          const started = HOST.start(k);
          await new Promise(res => { const tick = () => {
            const c = HOST.cur !== was && HOST.curKey === k ? HOST.cur : null;
            if (c && c.info) {
              const b = c.info.building(), done = !!c.peek('LOAD.done');
              if (b) r.on++; else r.off++;
              if (done && !b) r.doneOff++; else r.doneOff = 0;
            }
            if (r.doneOff >= 30 || performance.now() - t0 > 120000) res(); else requestAnimationFrame(tick); };
            tick(); });
          await started;
          const c = HOST.cur;
          r.v = c.info && c.info.v;
          r.endBuilding = c.info.building();
          const jp = c.peek('GL.jobPend');
          c.peek('GL.jobPend = true'); r.forced = c.info.building();
          c.peek('GL.jobPend = ' + JSON.stringify(jp)); r.after = c.info.building();
          const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
          r.members = { chapters: c.info.chapters() === c.peek('CH'), end: c.info.end() === c.peek('T_END'), chapterEnds: same(c.info.chapterEnds(), c.peek('CH.map(c => narrT(c.b))')),
            camera: c.info.camera() === c.peek('GL.camera'), inXR: c.info.inXR() === !!c.peek('XR.on'), stories: c.info.stories() === !!c.peek('XR.stories'), inStory: c.info.inStory() === !!c.peek('XR.inStory') };
          // openStories against the string the shell ran before (HOST.putPlace), from a closed Stories screen, each way
          const OLD = b => '{ const k = typeof xrHomeOK !== \'function\' || xrHomeOK(); XR.stories = k; XR.inStory = !k || ' + b + '; } XR.stories';
          const shut = () => c.peek('XR.stories = false, XR.inStory = false');
          r.open = [];
          for (const b of [false, true]) {
            shut(); const a = c.openStories(b), as = c.peek('[XR.stories, XR.inStory]');
            shut(); const o = !!c.peek(OLD(b)), os = c.peek('[XR.stories, XR.inStory]');
            r.open.push({ b, a, as, o, os });
          }
          shut();
          r.homeOK = !!c.peek('xrHomeOK()');   // (the shell's Stories screen hosted: openStories opens it, else the story's own panel)
          return r;
        }, k);
      }
      const A = seen.airports, P = seen.ppicell;
      if (A.v !== 1) out.push(`airports' info.v is ${A.v} (want 1: the engine's storyReturn)`);
      if (P.v !== 0) out.push(`ppicell's info.v is ${P.v} (want 0: the shell's seam, legacyInfo)`);
      for (const r of [A, P]) {
        if (!r.forced || r.after) out.push(`${r.key}: building() with a set made to build ${r.forced}, a frame later ${r.after} (want true, then false once put back)`);
        if (r.doneOff < 30 || r.endBuilding) out.push(`${r.key}: building() not false once loaded (${JSON.stringify({ doneOff: r.doneOff, end: r.endBuilding })})`);
        const bad = Object.keys(r.members).filter(m => !r.members[m]);
        if (bad.length) out.push(`${r.key}: info.${bad.join(', info.')} not the same as the peek it stands for`);
        for (const o of r.open) if (o.a !== r.homeOK) out.push(`${r.key}: openStories(${o.b}) answered ${o.a}, xrHomeOK() is ${r.homeOK}`);
        for (const o of r.open) if (o.a !== o.o || JSON.stringify(o.as) !== JSON.stringify(o.os)) out.push(`${r.key}: openStories(${o.b}) gave ${o.a} ${JSON.stringify(o.as)}, the old string ${o.o} ${JSON.stringify(o.os)}`);
      }
      if (JSON.stringify(A.open) !== JSON.stringify(P.open)) out.push(`openStories on the two paths differs: airports ${JSON.stringify(A.open)}, ppicell ${JSON.stringify(P.open)}`);
      // airports and ppicell take no PRIME: its queue is asked of one story on each path that does (endo through info,
      // drawlab through the seam), an entry pushed and taken off within one task, so no frame primes it
      const pq = {};
      for (const k of ['endo', 'drawlab']) pq[k] = await hp.evaluate(async k => {
        await HOST.start(k); const c = HOST.cur, r = { v: c.info && c.info.v, has: !!c.peek('typeof PRIME !== \'undefined\'') };
        // (GL.jobPend and the queue emptied for the read and put back as they were, all within one task)
        if (r.has) { c.peek('window.__pq = [GL.jobPend, PRIME.q.splice(0)], GL.jobPend = false');
          r.none = c.info.building(); c.peek('PRIME.q.push({ smoke: 1 })'); r.on = c.info.building();
          c.peek('PRIME.q.length = 0, PRIME.q.push(...window.__pq[1]), GL.jobPend = window.__pq[0], delete window.__pq'); }
        return r; }, k);
      for (const [k, want] of [['endo', 1], ['drawlab', 0]]) { const r = pq[k];
        if (r.v !== want || !r.has || r.none || !r.on) out.push(`${k}: building() with an entry in PRIME's queue: ${JSON.stringify(r)} (want v ${want}, PRIME there, false with the queue empty, true with an entry)`); }
      console.log(`  engine: the declared hook: airports v ${A.v}, building ${A.on} frames (of ${A.on + A.off}) then false, a set made to build ${A.forced}, put back ${A.after}; ppicell v ${P.v}, building ${P.on} frames (of ${P.on + P.off}) then false, ${P.forced} then ${P.after}; openStories ${JSON.stringify(A.open.map(o => [o.a, o.as]))} on both; PRIME's queue: endo (v ${pq.endo.v}) ${pq.endo.none} then ${pq.endo.on}, drawlab (v ${pq.drawlab.v}) ${pq.drawlab.none} then ${pq.drawlab.on}`);
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'engine: ' + o));
  });
});
