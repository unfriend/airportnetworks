import { EXTRA, STORY_KEYS, base, block, browser, errors, progIn, smokeStep } from './head.mjs';
import { OCCL_FAKE } from '../lib/fakexr.mjs';
block('occlusion', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  const op = await ctx.newPage();
  op.on('pageerror', e => errors.push('occlusion: ' + (e.stack || e.message)));
  op.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('occlusion: ' + m.text()); });
  await op.addInitScript(OCCL_FAKE);
  const ready = k => op.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.collab.scene(), k, { timeout: 30000 }).then(() => op.evaluate(() => HOST.mods.xr()));   // (occlusion.js on demand since v226: as a session's start loads it)
  // the magenta test plane, 1.2 m by 0.8 m, 0.8 m ahead of the head in the story's scene (its root is the headset's space,
  // where the seat puts the head off the origin, turned: window.__xrSeat), facing it
  const plane = () => op.evaluate(() => { const sc = HOST.cur.collab.scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshBasicMaterial({ color: 0xff00ff, toneMapped: false, fog: false }));
    const S = window.__xrSeat, p = S.p({ x: 0, y: S.H, z: -0.8 });
    m.position.set(p.x, p.y, p.z); m.rotation.y = S.yaw; m.name = 'occlusion test'; sc.add(m); return 0; });
  // the plane on the left and the right of each eye's middle, above the eyes (clear of the notice and the menu)
  const PTS = [[0, 0.3, 0.62], [0, 0.7, 0.62], [1, 0.3, 0.62], [1, 0.7, 0.62]];
  const mag = px => px[0] > 200 && px[1] < 70 && px[2] > 200 && px[3] > 200;
  const shows = async (what, want, frames) => {
    const px = await op.evaluate(([pts, n]) => window.__occl.look(pts, n), [PTS, frames || 3]), got = px.map(mag).map(b => (b ? 1 : 0)).join('');
    if (got !== want) errors.push(`occlusion: ${what}: the plane shows ${got} (left and right of each eye), not ${want}: ` + JSON.stringify(px));
  };
  const st = () => op.evaluate(() => HOST.occlusion.state());
  await step('occlusion: on by default (the live depth, the room scan left out since v195), Smooth edges on (v196), nothing stored', async () => {
    await op.goto(base + 'index.html#airports&labels=hidden&cards=hidden');
    await ready('airports');
    const s0 = await op.evaluate(() => [HOST.occlusion.own(), HOST.occlusion.mode(), HOST.occlusion.over(), localStorage.getItem('xrOccl'), HOST.occlusion.smooth(), localStorage.getItem('xrOcclSmooth'), HOST.occlusion.say('depth')]);
    if (s0.join() !== 'depth,depth,,,true,,yes') errors.push('occlusion: the default is ' + JSON.stringify(s0));
  });
  await step('occlusion: AR asks for depth sensing (GPU first, unsigned-short first, the depth seen from the eye)', async () => {
    await op.evaluate(() => HOST.cur.peek('xrStart("immersive-ar")'));
    await op.waitForFunction(() => window.__occl.session && window.__occl.session.cbs.size && HOST.session === window.__occl.session, null, { timeout: 20000 });
    await op.evaluate(() => window.__occl.step(4));
    const r = await op.evaluate(() => window.__occl.inits);
    const ds = r[0] && r[0].init.depthSensing, f = r[0] && r[0].init.optionalFeatures;
    if (r.length !== 1 || !ds || ds.usagePreference.join() !== 'gpu-optimized,cpu-optimized' || ds.dataFormatPreference.join() !== 'unsigned-short,luminance-alpha,float32' || ds.matchDepthView !== true)
      errors.push('occlusion: the AR request: ' + JSON.stringify(r));
    const want = await op.evaluate(() => HOST.xr.features('immersive-ar').concat('depth-sensing').join());   // (a desktop's page: no phone's overlay)
    if (!f || f.join() !== want) errors.push('occlusion: the AR features: ' + f + ' (want ' + want + ')');
  });
  await step('occlusion: people (depth): the plane hidden where the real world is nearer, drawn where it is farther, both eyes; read as a depth buffer\'s', async () => {
    await plane();
    await op.evaluate(() => HOST.occlusion.set('depth'));
    // (the probe that decides the reading looks first when the page is a second old, then at most once a second:
    // occlusion.js times it on performance.now() from a probeAt of 0, the page's start. This page is fresh, and on a fast
    // machine the session's first seven frames all came before its first second, so the probe had not looked yet (8
    // December 2026, v324 and v326: red every few runs, the last of seven frames 925 ms into the page). Frames for up to 3
    // s of real time until it has decided, as a headset's frames keep coming; the check below is unchanged)
    const wait = await op.evaluate(async () => { const n = await window.__occl.runUntil(() => { const s = HOST.occlusion.state(); return !!(s.depth && s.depth.decided); }, 3000); return { n, ms: Math.round(performance.now()) }; });
    await shows('depth, near on the left', '0101');
    const s = await st();
    if (!s.quad || s.roomShown || !s.inScene || !s.depth || !s.depth.enabled || s.depth.used !== 'window' || !s.depth.decided || s.depth.eyes.join() !== 'true,true' || !(s.depth.probe && s.depth.probe.buf))
      errors.push('occlusion: depth state (after ' + wait.n + ' frames, the page ' + wait.ms + ' ms old) ' + JSON.stringify(s));
    await op.evaluate(() => { window.__occl.near = 4; window.__occl.far = 0.5; });
    await shows('depth, near on the right', '1010');
    // an eye without depth this frame: nothing hidden in it
    await op.evaluate(() => { window.__occl.near = 0.5; window.__occl.far = 4; window.__occl.drop = 'right'; });
    await shows('the right eye without depth', '0111');
    await op.evaluate(() => { window.__occl.drop = null; });
    // nearer than the plane but by less than the bias: not hidden (a thing standing on a real surface)
    await op.evaluate(() => { window.__occl.near = 0.78; });
    await shows('the real world 2 cm nearer than the plane', '1111');
    await op.evaluate(() => { window.__occl.near = 0.5; });
  });
  await step('occlusion: room: the scan\'s wall hides what stands behind it, depth never paused (v124) and not resumed before a sleep; off: nothing hidden; both: both', async () => {
    const p0 = await op.evaluate(() => window.__occl.pauses);
    await op.evaluate(() => { HOST.occlusion.set('room'); window.__occl.near = window.__occl.far = 4; });
    await shows('room, the wall on the left', '0101');
    const s = await st(), p1 = await op.evaluate(() => window.__occl.pauses);
    if (s.quad || !s.roomShown || !s.room || s.room.planes !== 1 || s.room.built < 1 || p1 !== p0) errors.push('occlusion: room state ' + JSON.stringify(s) + ' pauses ' + p0 + ' -> ' + p1);
    await op.evaluate(() => { HOST.occlusion.set('off'); window.__occl.near = window.__occl.far = 0.5; });
    await shows('off, the real world near everywhere', '1111');
    if ((await st()).root) errors.push('occlusion: off still draws its objects');
    await op.evaluate(() => { HOST.occlusion.set('both'); window.__occl.near = 4; window.__occl.far = 0.5; });
    await shows('both: the wall on the left, people on the right', '0000');
    const r = await op.evaluate(() => [window.__occl.pauses, window.__occl.resumes]);
    if (r[0] || r[1]) errors.push('occlusion: depth sensing paused (it runs for the whole session since v124) or resumed before any sleep: ' + r);
  });
  await step('occlusion: the menu is never hidden (the real world nearer everywhere)', async () => {
    await op.evaluate(() => { window.__occl.near = window.__occl.far = 0.3; HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); });
    await op.evaluate(() => window.__occl.step(4));
    const at = await op.evaluate(() => {   // the menu's middle in the left eye (90 degree views, the eye 3.2 cm to the left)
      // (in the head's frame: the seat's place and turn taken off, window.__xrSeat)
      const Z = window.__xrSeat, Sm = new THREE.Matrix4().fromArray(Z.m(new THREE.Matrix4().elements, Z.H)).invert();
      const m = HOST.collab.overlay().panel.mesh, p = m.getWorldPosition(new THREE.Vector3()).applyMatrix4(Sm);
      return [0, 0.5 + (p.x + 0.032) / -p.z / 2, 0.5 + p.y / -p.z / 2, m.material.depthTest];
    });
    const px = await op.evaluate(pts => window.__occl.look(pts, 2), [at.slice(0, 3), [0, 0.7, 0.62]]);
    if (!(px[0][3] > 200) || mag(px[0]) || at[3] !== false) errors.push('occlusion: the menu at ' + JSON.stringify(at) + ' drawn as ' + JSON.stringify(px[0]));
    if (mag(px[1])) errors.push('occlusion: the plane drawn with the real world nearer everywhere');
    // its row (v195): yes -> yes, with the room scan -> room scan only -> nothing -> yes, kept on the headset; its words
    const seq = await op.evaluate(() => { HOST.occlusion.set('depth'); window.__occl.step(1); const out = [HOST.occlusion.own()]; for (let k = 0; k < 4; k++) { const r = HOST.collab.menuFind('occl'); if (r && r.fn) r.fn(); window.__occl.step(1); out.push(HOST.occlusion.own() + ':' + localStorage.getItem('xrOccl')); } return out; });
    if (seq.join() !== 'depth,both:both,room:room,off:off,depth:depth') errors.push('occlusion: the menu row went ' + seq.join());
    const says = await op.evaluate(() => ['depth', 'both', 'room', 'off'].map(m => HOST.occlusion.say(m)).join('|'));
    if (says !== 'yes|yes, with the room scan|room scan only|nothing') errors.push('occlusion: the row\'s words ' + says);
    // Smooth edges' row, in AR beside it: on (the default since v196), off, on, kept on the headset
    const sm = await op.evaluate(() => { const out = []; for (let k = 0; k < 2; k++) { const r = HOST.collab.menuFind('occlsmooth'); out.push(r ? r.label || '' : 'none'); if (r && r.fn) r.fn(); window.__occl.step(1); out.push(HOST.occlusion.smooth() + ':' + localStorage.getItem('xrOcclSmooth')); } return out; });
    if (sm.join() !== 'Smooth edges: on,false:off,Smooth edges: off,true:on') errors.push('occlusion: the Smooth edges row went ' + sm.join());
    await op.evaluate(() => HOST.collab.panelOpen(false));
  });
  // Smooth edges (v195): the fake's depth has a hard step at the middle of each eye (near on the left, far on the right). A
  // row of pixels across it (each eye, at the test points' height) says where the plane (0.8 m, hidden where the real
  // world is nearer than 0.76 m) starts to show. Off: at the texel's edge whatever the far side's depth (nearest, as
  // before v195). On: the depth blended between the two texels, so the edge moves with the far side's depth (with 0.3 m
  // and 4 m it falls 0.12 of the way between the texels' middles, with 0.3 m and 0.9 m 0.77 of the way: about 0.64 of a
  // texel apart), within a texel of the hard edge, and every other pixel as off; a side with no depth (zero) is not
  // blended (the nearest texel: the edge as off)
  // (Smooth edges' helpers: a row of the layer's pixels at the test points' height, the plane's pixels as 1; the row with
  // the mode at depth, smoothing on or off and the fake's near and far sides; each eye's edge, the first pixel showing the
  // plane in that eye's half; the edge moving by at least 0.4 of a texel when the far side goes from 4 m to 0.9 m)
  const row = () => op.evaluate(() => {
    const F = window.__occl; F.step(3);
    const gl = HOST.renderer.getContext(), L = F.session.renderState.baseLayer, W = L.framebufferWidth, H = L.framebufferHeight, prev = gl.getParameter(gl.FRAMEBUFFER_BINDING), px = new Uint8Array(W * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, L.framebuffer); gl.readPixels(0, Math.floor(0.62 * H), W, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, prev);
    let s = ''; for (let i = 0; i < W; i++) s += px[i * 4] > 200 && px[i * 4 + 1] < 70 && px[i * 4 + 2] > 200 && px[i * 4 + 3] > 200 ? '1' : '0';
    return s;
  });
  const at = async (sm, near, far) => { await op.evaluate(([sm, near, far]) => { HOST.occlusion.set('depth'); HOST.occlusion.setSmooth(sm); window.__occl.near = near; window.__occl.far = far; }, [sm, near, far]); const s = await row(); return { s, mat: (await st()).mat }; };
  // each eye's edge: the first pixel showing the plane in that eye's half (the near side hides it), in pixels
  const edges = s => [0, 1].map(e => s.slice(e * s.length / 2, (e + 1) * s.length / 2).indexOf('1'));
  const blends = async () => { const a = edges((await at(true, 0.3, 4)).s), b = edges((await at(true, 0.3, 0.9)).s), o = edges((await at(false, 0.3, 4)).s); return { a, b, o, ok: [0, 1].every(e => b[e] - a[e] >= 2 && Math.abs(a[e] - o[e]) <= 6 && Math.abs(b[e] - o[e]) <= 6) }; };
  await step('occlusion: Smooth edges: off as before; on, the depth blended across a hard step and the same away from it; no blend with a tap of no depth', async () => {
    const off4 = await at(false, 0.3, 4), off9 = await at(false, 0.3, 0.9), on4 = await at(true, 0.3, 4), on9 = await at(true, 0.3, 0.9);
    const offN = await at(false, 0.1, 0.5), onN = await at(true, 0.1, 0.5), back = await at(false, 0.3, 4);
    const tex = off4.s.length / 2 / 64, E = { off4: edges(off4.s), off9: edges(off9.s), on4: edges(on4.s), on9: edges(on9.s) };
    // the same as off outside a texel round the hard edge
    const away = (a, b, ed) => { for (let i = 0; i < a.length; i++) { const e = i < a.length / 2 ? ed[0] : a.length / 2 + ed[1]; if (Math.abs(i - e) > tex + 1 && a[i] !== b[i]) return false; } return true; };
    const why = [];
    if (off4.mat !== 'nearest' || on4.mat !== 'smooth' || back.mat !== 'nearest') why.push('materials ' + [off4.mat, on4.mat, back.mat]);
    if (E.off4.join() !== E.off9.join() || E.off4.some(e => e < 1)) why.push('off: the edge moved with the far side\'s depth (nearest)');
    if (back.s !== off4.s) why.push('off again: not as before');
    for (const e of [0, 1]) {
      if (!(E.on9[e] - E.on4[e] >= Math.max(2, tex * 0.4))) why.push('eye ' + e + ': on, the edge did not move with the far side\'s depth (no blend)');
      if (Math.abs(E.on4[e] - E.off4[e]) > tex + 1 || Math.abs(E.on9[e] - E.off4[e]) > tex + 1) why.push('eye ' + e + ': on, the edge more than a texel from the hard one');
    }
    if (!away(on4.s, off4.s, E.off4) || !away(on9.s, off9.s, E.off4)) why.push('on: pixels away from the step differ from off');
    if (onN.s !== offN.s || offN.s.indexOf('1') < 0) why.push('a side with no depth: on differs from off (it must not be blended)');
    if (process.env.OCCL_SMOOTH_SAY) console.log('smooth edges: ' + JSON.stringify({ tex, E }));
    if (why.length) errors.push('occlusion: Smooth edges: ' + why.join('; ') + ' ' + JSON.stringify({ tex, E, off4: off4.s, on4: on4.s, on9: on9.s, offN: offN.s, onN: onN.s }));
    await op.evaluate(() => { HOST.occlusion.setSmooth(false); window.__occl.near = 0.5; window.__occl.far = 4; });
  });
  // After a sleep (v131): the fake's session hidden and visible again, its depth dead until resumed, a binding made after
  // or never, its bindings made before throwing, its planes without a pose or given again, its textureType changed; the
  // times shortened (wake 0.6 s, no depth 0.4 s, no pose 0.4 s, the watchdog's first gap 0.3 s; the tries counted on until
// the step that brings them back steadily); what the shell's log says
  // (v145: 'frame times' lines carry a frame count in their own n, so they are left out of the log's counter)
  const logN = () => op.evaluate(() => (window.__collabLog || []).reduce((m, e) => (e.ev === 'frame times' ? m : Math.max(m, e.n)), 0));
  const logSince = n => op.evaluate(n => (window.__collabLog || []).filter(e => e.n > n && /^(occlusion|webgl)/.test(e.ev)), n);
  const fake = () => op.evaluate(() => { const F = window.__occl; return { pauses: F.pauses, resumes: F.resumes, bindings: F.bindings }; });
  // (plan row OL, 16 December 2026: occlusion's events in the run log, notes.js's runEvent, each { ev: 'occl', what, ... }: a
  // run recording stood in for from here to the context's loss (HOST.notes's running and runEvent alone, the rest its own))
  const runEvs = (what) => op.evaluate(w => (window.__occlRun || []).filter(e => !w || e.what === w), what);
  await op.evaluate(() => { const real = HOST.notes; window.__occlRun = []; window.__occlNotes = real; HOST.notes = Object.assign(real ? Object.create(real) : {}, { running: () => true, runEvent: (ev, o) => { if (ev === 'occl') window.__occlRun.push(Object.assign({ ev }, o)); return true; } }); });
  await step('occlusion: a short hide changes nothing (v131: no renew, no resume, no new binding)', async () => {
    await op.evaluate(() => { HOST.occlusion.times({ wake: 600, lost: 400, room: 400, every: 300, calm: 1e9, look: 50 }); HOST.occlusion.set('depth'); const F = window.__occl; F.near = 0.5; F.far = 4; });
    await shows('before any sleep', '0101');
    const s0 = await st();
    if (s0.renews || s0.roomRenews || s0.resumes || s0.redecides || s0.bindings !== 1 || s0.depthActive !== true || !(s0.lastDepthAt > 0) || s0.hiddenAt)
      errors.push('occlusion: before any sleep ' + JSON.stringify(s0));
    const n0 = await logN();
    await op.evaluate(() => window.__occl.sleep(0.1));
    await shows('after a short hide', '0101');
    const s = await st(), L = await logSince(n0), F = await fake();
    if (s.renews || s.resumes || s.bindings !== 1 || F.pauses || F.resumes || !(s.hidLast >= 50 && s.hidLast < 600) || s.hiddenAt || L.length)
      errors.push('occlusion: a short hide: ' + JSON.stringify({ s, L, F }));
  });
  await step('occlusion: a long sleep, the depth dead until resumed: asked again at once (logged), resumed, the plane hidden again in both eyes', async () => {
    const n0 = await logN();
    await op.evaluate(() => window.__occl.sleep(0.8, { dead: 'resume', active: false }));
    await shows('after a long sleep', '0101');
    const s = await st(), L = await logSince(n0), F = await fake();
    const rn = L.find(e => e.ev === 'occlusion renew'), bk = L.find(e => e.ev === 'occlusion back' && e.what === 'depth');
    if (s.renews !== 1 || s.resumes !== 1 || F.resumes !== 1 || F.pauses || s.bindings !== 2 || s.depthActive !== true || s.depth.eyes.join() !== 'true,true' || s.tries.depth !== 0
      || !rn || rn.why !== 'wake' || !(rn.hidden >= 790) || rn.depthActive !== false || rn.room || !bk || bk.why !== 'wake')
      errors.push('occlusion: after a long sleep ' + JSON.stringify({ s, L, F }));
    // (the run log has them too, and the Debug line's state granted again, with the depth's age)
    const R = await runEvs(), rr = R.find(e => e.what === 'renew' && e.why === 'wake'), rb = R.find(e => e.what === 'back' && e.of === 'depth' && e.why === 'wake'), rs = R.filter(e => e.what === 'state');
    if (!rr || !(rr.hidden >= 790) || !rb || !rs.length || rs[rs.length - 1].st !== 'granted' || !(rs[rs.length - 1].ago >= 0) || s.status.st !== 'granted')
      errors.push('occlusion: a long sleep in the run log ' + JSON.stringify({ R, status: s.status }));
  });
  await step('occlusion: the depth dies with no sleep: the watchdog asks again (a new binding), the plane hidden again', async () => {
    const n0 = await logN();
    await op.evaluate(() => { const F = window.__occl; F.dead = { until: 'binding', at: F.bindings }; });
    await op.evaluate(() => window.__occl.runUntil(() => HOST.occlusion.state().renews >= 2, 6000));
    await shows('the depth back by a new binding', '0101');
    const s = await st(), L = await logSince(n0), F = await fake();
    const rn = L.find(e => e.ev === 'occlusion renew'), bk = L.find(e => e.ev === 'occlusion back' && e.what === 'depth');
    if (s.renews !== 2 || s.resumes !== 1 || F.resumes !== 1 || s.bindings !== 3 || s.tries.depth !== 1 || !rn || rn.why !== 'depth lost' || !(rn.ago >= 400) || !bk)
      errors.push('occlusion: the depth dying ' + JSON.stringify({ s, L, F }));
  });
  await step('occlusion: a binding from before the depth started again throws on every frame: asked again after its frames in a row (a new binding), the plane hidden again', async () => {
    const n0 = await logN(), e0 = (await st()).depth.errors;
    // (only the throws ask; 6 frames in a row here, 30 on a headset: frames drawn in software are slow)
    await op.evaluate(() => { HOST.occlusion.times({ lost: 1e9, throws: 6 }); window.__occl.gen++; });
    await op.evaluate(() => window.__occl.runUntil(() => HOST.occlusion.state().renews >= 3, 40000));
    await op.evaluate(() => HOST.occlusion.times({ lost: 400, throws: 30 }));
    await shows('the depth back after the throws', '0101');
    const s = await st(), L = await logSince(n0);
    const rn = L.find(e => e.ev === 'occlusion renew');
    if (s.renews !== 3 || s.bindings !== 4 || s.tries.depth !== 2 || !(s.depth.errors - e0 >= 12) || !rn || rn.why !== 'depth throws' || !/before the depth started again/.test(rn.err) || !L.some(e => e.ev === 'occlusion back'))
      errors.push('occlusion: the throws ' + JSON.stringify({ s, L, e0 }));
  });
  await step('occlusion: the room\'s planes with no pose: the room built again (logged), nothing hidden; planes given again: the wall hides again', async () => {
    await op.evaluate(() => { HOST.occlusion.set('room'); const F = window.__occl; F.near = F.far = 4; });
    await shows('the room before', '0101');
    const n0 = await logN(), s0 = await st();
    await op.evaluate(() => { window.__occl.unposed = true; });
    await op.evaluate(() => window.__occl.runUntil(() => HOST.occlusion.state().roomRenews >= 1, 6000));
    await shows('the room with no pose', '1111');
    const s1 = await st();
    await op.evaluate(() => { const F = window.__occl; F.unposed = false; F.newPlanes(); });
    await shows('the room given again', '0101');
    const s = await st(), L = await logSince(n0), ev = L.map(e => e.ev + (e.ev === 'occlusion room' ? ':' + e.posed : e.ev === 'occlusion back' ? ':' + e.what : ''));
    const iNone = ev.indexOf('occlusion room:0'), iRenew = L.findIndex(e => e.ev === 'occlusion renew' && e.why === 'room' && e.room), iBack = ev.indexOf('occlusion back:room'), iSome = ev.lastIndexOf('occlusion room:1');
    if (s1.posed !== 0 || s.posed !== 1 || s.roomRenews < 1 || s.renews !== s0.renews || s.room.planes !== 1 || !(s.room.built >= s0.room.built + 2) || s.tries.room < 1
      || !(iNone >= 0 && iNone < iRenew && iRenew < iBack && iRenew < iSome))
      errors.push('occlusion: the room with no pose ' + JSON.stringify({ s0, s1, s, ev }));
  });
  await step('occlusion: the depth and the room back steadily: their tries start afresh (logged)', async () => {
    const n0 = await logN(), s0 = await st();
    await op.evaluate(() => { HOST.occlusion.set('both'); HOST.occlusion.times({ calm: 300 }); const F = window.__occl; F.near = 0.5; F.far = 4; F.dead = null; F.unposed = false; });
    await op.evaluate(() => window.__occl.runUntil(() => { const t = HOST.occlusion.state().tries; return !t.depth && !t.room; }, 8000));
    const s = await st(), L = await logSince(n0), sd = L.find(e => e.ev === 'occlusion steady' && e.what === 'depth'), sr = L.find(e => e.ev === 'occlusion steady' && e.what === 'room');
    if (s0.tries.depth !== 2 || !(s0.tries.room >= 1) || s.tries.depth || s.tries.room || !sd || sd.tries !== 2 || !(sd.ms >= 300) || !sr || sr.tries !== s0.tries.room || s.renews !== s0.renews || L.some(e => e.ev === 'occlusion renew'))
      errors.push('occlusion: back steadily ' + JSON.stringify({ s0: s0.tries, s: s.tries, L }));
  });
  await step('occlusion: depth that never comes back: the tries stop at the cap, the Debug line says to enter AR again, one notice', async () => {
    await op.evaluate(() => { HOST.occlusion.set('depth'); HOST.occlusion.times({ lost: 100, every: 50 }); const F = window.__occl; F.near = 0.5; F.far = 4; F.dead = { until: 'never' }; });
    const n0 = await logN();
    await op.evaluate(() => window.__occl.runUntil(() => HOST.occlusion.state().gaveUp.depth, 45000));
    const s = await st(), line = await op.evaluate(() => HOST.occlusion.line());
    await op.evaluate(() => window.__occl.run(800));
    const s2 = await st(), L = await logSince(n0), told = await op.evaluate(() => HOST.collab.notes().filter(x => x.title === 'The real world no longer hides things').length);
    const RG = await runEvs();
    if (RG.filter(e => e.what === 'gave up' && e.of === 'depth').length !== 1 || !RG.some(e => e.what === 'state' && e.st === 'gave up' && e.why === 'depth') || !RG.some(e => e.what === 'state' && e.st === 'stopped') || s.status.st !== 'gave up')
      errors.push('occlusion: gave up in the run log ' + JSON.stringify({ RG: RG.slice(-14), status: s.status }));
    if (!s.gaveUp.depth || s.tries.depth !== 6 || !s.told || s2.renews !== s.renews || s2.tries.depth !== 6 || !/depth stopped \d+ s ago: leave AR and enter again/.test(line) || told !== 1
      || L.filter(e => e.ev === 'occlusion gave up').length !== 1 || L.filter(e => e.ev === 'occlusion renew').length !== 6)
      errors.push('occlusion: never back ' + JSON.stringify({ s, s2, line, told, L: L.map(e => e.ev + ':' + (e.why || e.what || '')) }));
    await shows('no depth: nothing hidden', '1111');
    // it comes back by itself after all: drawn again, the line plain again
    const n1 = await logN();
    await op.evaluate(() => { window.__occl.dead = null; });
    await shows('the depth back by itself', '0101');
    const s3 = await st(), line3 = await op.evaluate(() => HOST.occlusion.line()), L3 = await logSince(n1);
    if (s3.gaveUp.depth || /leave AR/.test(line3) || !L3.some(e => e.ev === 'occlusion back' && e.what === 'depth'))
      errors.push('occlusion: back after giving up ' + JSON.stringify({ s3, line3, L3 }));
  });
  await step('occlusion: the depth\'s textureType changes (a texture per eye): decided afresh, the plane hidden in both eyes; and back', async () => {
    await op.evaluate(() => HOST.occlusion.times({ lost: 400, every: 300 }));
    const n0 = await logN(), r0 = (await st()).redecides;
    await op.evaluate(() => { window.__occl.tt = 'texture'; });
    await shows('one texture per eye', '0101', 4);
    await op.evaluate(() => window.__occl.runUntil(() => HOST.occlusion.state().depth.decided, 10000));   // (the probe: at most once a second)
    const s = await st(), L = await logSince(n0);
    if (s.redecides !== r0 + 1 || !s.depth.kind || s.depth.kind.arr !== false || !/^texture\|/.test(s.depth.shape) || !s.depth.decided || s.depth.used !== 'window' || s.depth.eyes.join() !== 'true,true'
      || !L.some(e => e.ev === 'occlusion renew' && e.why === 'shape' && /^texture-array\|/.test(e.from) && /^texture\|/.test(e.to)))
      errors.push('occlusion: a texture per eye ' + JSON.stringify({ s, L }));
    // Smooth edges with a texture per eye (v195): blended as with the texture array
    const bt = await blends();
    if (!bt.ok) errors.push('occlusion: Smooth edges with a texture per eye: ' + JSON.stringify(bt));
    await op.evaluate(() => { HOST.occlusion.setSmooth(false); const F = window.__occl; F.near = 0.5; F.far = 4; });
    await op.evaluate(() => { window.__occl.tt = 'texture-array'; });
    await shows('a texture array again', '0101', 4);
    const s2 = await st(), F = await fake();
    if (s2.redecides !== r0 + 2 || !s2.depth.kind || !s2.depth.kind.arr || F.pauses) errors.push('occlusion: a texture array again ' + JSON.stringify({ s2, F }));
    await op.evaluate(() => { const F = window.__occl; F.dead = null; F.unposed = false; HOST.occlusion.times(null); HOST.occlusion.set('both'); });
  });
  await step('occlusion: a story\'s own (a scene that says never), cleared when the story changes; hung in the next story\'s scene', async () => {
    await op.evaluate(() => { HOST.occlusion.scene('off'); window.__occl.near = 0.5; window.__occl.far = 4; });
    const s = await st();
    if (s.mode !== 'off' || s.over !== 'off' || s.own !== 'both') errors.push('occlusion: a story\'s own: ' + JSON.stringify(s));
    await shows('a story\'s own: off', '1111');
    await op.evaluate(() => HOST.go('flock'));   // (the design room until v217, parked)
    for (let k = 0; k < 400 && !(await op.evaluate(() => HOST.curKey === 'flock' && HOST.cur && !!HOST.cur.collab.scene() && HOST.loading.ran)); k++) await op.evaluate(() => window.__occl.step(1));
    await op.evaluate(() => window.__occl.step(4));
    await plane();
    const s2 = await st();
    if (s2.over !== null || s2.mode !== 'both' || !s2.inScene) errors.push('occlusion: after a story change ' + JSON.stringify(s2));
    await shows('the flock: the wall and people on the left', '0101');
    await op.evaluate(() => HOST.occlusion.scene(true));
    if ((await st()).mode !== 'depth') errors.push('occlusion: scene(true) is not the live depth alone (v195)');
    await op.evaluate(() => HOST.occlusion.scene('both'));
    if ((await st()).mode !== 'both') errors.push('occlusion: scene(\'both\') is not the depth and the room');
    await op.evaluate(() => HOST.occlusion.scene(null));
    // (the mode's changes in the run log, with what changed them: the scene's own, the story change that forgot it, the menu)
    await op.evaluate(() => { HOST.occlusion.set('room'); HOST.occlusion.set('both'); });
    const M = (await runEvs('mode')).map(e => e.by + ':' + e.was + '>' + e.mode);
    const want = ['scene:both>off', 'story change:off>both', 'scene:both>depth', 'scene:depth>both', 'menu:both>room', 'menu:room>both'];
    if (want.some(w => !M.includes(w)) || M.includes('scene:both>both')) errors.push('occlusion: the mode\'s changes in the run log ' + JSON.stringify(M));
  });
  await step('occlusion: the session ends: nothing of it drawn on the page', async () => {
    await op.evaluate(() => window.__occl.session.end());
    await op.waitForTimeout(300);
    const s = await st();
    if (s.session || s.root || s.quad) errors.push('occlusion: after the session ' + JSON.stringify(s));
    const R = await runEvs('state');
    if (!R.length || R[R.length - 1].st !== 'none') errors.push('occlusion: the session\'s end in the run log ' + JSON.stringify(R.slice(-3)));
  });
  await step('occlusion: the WebGL context lost and restored (v131): logged, occlusion\'s own GL objects forgotten; a new session\'s depth hides the plane after it', async () => {
    const n0 = await logN();
    const r = await op.evaluate(async () => {
      const x = HOST.renderer.getContext().getExtension('WEBGL_lose_context');
      if (!x) return { no: true };
      const before = HOST.occlusion.state().gl, wait = async f => { for (let k = 0; k < 60 && !f(); k++) await new Promise(res => setTimeout(res, 50)); };
      x.loseContext();
      await wait(() => HOST.occlusion.state().lost);
      const lost = HOST.occlusion.state().lost;
      x.restoreContext();
      await wait(() => !HOST.occlusion.state().lost);
      return { before, lost, after: HOST.occlusion.state() };
    });
    if (r.no) { errors.push('occlusion: no WEBGL_lose_context here'); return; }
    const L = await logSince(n0);
    if (!r.before.vao || !r.before.probe || !r.lost || r.after.lost || r.after.restored !== 1 || r.after.gl.vao || r.after.gl.probe || r.after.gl.progs
      || !L.some(e => e.ev === 'webgl context lost') || !L.some(e => e.ev === 'webgl context restored'))
      errors.push('occlusion: the context lost and restored ' + JSON.stringify({ r, L }));
    // a new AR session on the restored context: the probe's objects made again, the plane hidden where the real world is nearer
    await op.evaluate(() => { HOST.occlusion.set('depth'); const F = window.__occl; F.near = 0.5; F.far = 4; });
    await op.evaluate(() => HOST.cur.peek('xrStart("immersive-ar")'));
    await op.waitForFunction(() => window.__occl.session && !window.__occl.session.ended && window.__occl.session.cbs.size && HOST.session === window.__occl.session, null, { timeout: 20000 });
    await op.evaluate(() => window.__occl.step(4));
    await plane();
    await shows('a session after the context came back', '0101');
    const s = await st();
    if (!s.gl.vao || !s.gl.probe || !s.depth || !s.depth.decided || s.renews) errors.push('occlusion: a session after the context came back ' + JSON.stringify(s));
    // (a session's start in the run log: the mode, what it was given; then the stand-in run ends)
    const SE = await runEvs('session'), se = SE[SE.length - 1];
    if (!se || se.mode !== 'depth' || se.depth !== true || se.usage !== 'gpu-optimized' || se.by !== 'menu') errors.push('occlusion: the session\'s start in the run log ' + JSON.stringify(SE));
    await op.evaluate(() => { HOST.notes = window.__occlNotes; HOST.occlusion.times({ look: 250 }); });
    // (ended as the page's own, at any age: a fraction of a second old, a plain end would be a strike on AR's ladder, v249;
    // two in a row step it down, v327)
    await op.evaluate(() => { HOST.occlusion.set('both'); return HOST.xr.endOwn(window.__occl.session); });
    await op.waitForTimeout(300);
  });
  await step('occlusion: CPU depth (as a phone gives it, in metres): the plane hidden where the real world is nearer', async () => {
    // (v249, AR's own ladder: an AR session the page ends within its first 1.5 s counts as one that closed by itself, a
    // strike, and two in a row (v327) make the next AR ask for no depth, kept in localStorage's xrSteps for the next page too.
    // This block's short sessions end as the page's own, HOST.xr.endOwn, so the ladder is still at its start here)
    const lad = await op.evaluate(() => HOST.xr.line());
    if (lad.includes('AR asks for')) errors.push('occlusion: AR\'s ladder stepped down before the CPU depth\'s session: ' + lad);
    await op.evaluate(() => { const F = window.__occl; F.o.cpu = true; F.near = 0.5; F.far = 4; HOST.occlusion.set('depth'); });
    await op.evaluate(() => HOST.cur.peek('xrStart("immersive-ar")'));
    await op.waitForFunction(() => window.__occl.session && !window.__occl.session.ended && window.__occl.session.cbs.size && HOST.session === window.__occl.session, null, { timeout: 20000 });
    await op.evaluate(() => window.__occl.step(4));
    await plane();
    await shows('CPU depth, near on the left', '0101');
    const s = await st();
    if (!s.quad || s.depth.usage !== 'cpu-optimized' || s.depth.used !== 'metres') errors.push('occlusion: CPU depth state ' + JSON.stringify(s));
    // Smooth edges with CPU depth (metres, v195): blended likewise
    const bc = await blends();
    if (!bc.ok) errors.push('occlusion: Smooth edges with CPU depth: ' + JSON.stringify(bc));
    await op.evaluate(() => HOST.occlusion.setSmooth(false));
    await op.evaluate(() => { window.__occl.o.cpu = false; HOST.occlusion.set('both'); return HOST.xr.endOwn(window.__occl.session); });   // (the page's own end: AR's ladder kept at its start for the next page)
  });
  // a link sets it; the session's ladder (a page of its own, no story's session)
  await step('occlusion: #occl=off; a stored Smooth edges off stays off (v196); the request\'s ladder (a TypeError naming unsigned-short, another refusal), VR as ever', async () => {
    await op.goto('about:blank');
    await op.goto(base + 'index.html#stories&occl=off');
    await op.waitForFunction(() => typeof HOST !== 'undefined' && HOST.mods && HOST.mods.loaded().includes('occlusion'), null, { timeout: 20000 });   // (fetched for the link's #occl, v226)
    const o = await op.evaluate(() => [HOST.occlusion.own(), localStorage.getItem('xrOccl'), HOST.occlusion.smooth(), localStorage.getItem('xrOcclSmooth')]);
    if (o.join() !== 'off,off,false,off') errors.push('occlusion: #occl=off (and Smooth edges stored off) gave ' + o);
    const r = await op.evaluate(async () => {
      const F = window.__occl, out = { ladder: HOST.xr.line() };   // (AR's ladder at its start, as the block's sessions leave it: or no depth is asked for)
      F.o.refuseUS = true;
      let s = await HOST.xr.request('immersive-ar'); out.us = F.inits.map(i => i.init.depthSensing && i.init.depthSensing.dataFormatPreference.join('|')); out.usOK = !!s; await s.end();
      F.inits = []; F.o.refuseUS = false; F.o.failDepth = true;
      s = await HOST.xr.request('immersive-ar'); out.fail = F.inits.map(i => [!!i.init.depthSensing, i.init.optionalFeatures.includes('depth-sensing')].join('|')); out.failOK = !!s; await s.end();
      F.inits = []; F.o.failDepth = false;
      s = await HOST.xr.request('immersive-vr'); out.vr = F.inits.map(i => JSON.stringify(i.init)); out.vrWant = JSON.stringify({ optionalFeatures: HOST.xr.features('immersive-vr') }); await s.end();
      return out;
    });
    if (r.us.join() !== 'unsigned-short|luminance-alpha|float32,luminance-alpha|float32' || !r.usOK) errors.push('occlusion: a TypeError for unsigned-short: ' + JSON.stringify(r.us) + ' (' + r.ladder + ')');
    if (r.fail.join() !== 'true|true,false|false' || !r.failOK) errors.push('occlusion: another refusal: ' + JSON.stringify(r.fail));
    if (r.vr.length !== 1 || r.vr[0] !== r.vrWant) errors.push('occlusion: VR asked ' + JSON.stringify(r.vr) + ', not ' + r.vrWant);
    await op.evaluate(() => { HOST.occlusion.set('both'); });
  });
  // (v327) AR's ladder stepped down (the owner's Quest 3: an early close then counted at once): no depth asked for; the
  // Debug tab's Real world line and the Settings row's note say why (no line while the mode hides nothing); the row's press
  // asks for everything again and keeps the mode (as Sharp text's after a drop), the note then says to enter AR again, the
  // next press steps the mode as ever, and the next session asks for depth again
  await step('occlusion: while AR\'s ladder asks for less (v327) no depth is asked for, the Debug tab\'s line and the Real world hides row\'s note say why; the row\'s press puts AR back at the start and keeps the mode, the note says to enter AR again, the next press steps the mode; the next session asks for depth', async () => {
    await op.evaluate(() => localStorage.setItem('xrSteps', JSON.stringify({ ua: navigator.userAgent, vr: 0, open: 0, note: '', lay: 0, noLayers: 0, layFail: 0, lv: 2, ar: 1, arOpen: 0, arNote: 'AR closed by itself after 4.7 s', arFail: 0, arHid: 0, av: 2 })));
    await op.goto('about:blank');
    await op.goto(base + 'index.html#airports&labels=hidden&cards=hidden');
    await ready('airports');
    const go = async () => {
      await op.evaluate(() => { window.__occl.inits = []; return HOST.cur.peek('xrStart("immersive-ar")'); });
      await op.waitForFunction(() => window.__occl.session && !window.__occl.session.ended && window.__occl.session.cbs.size && HOST.session === window.__occl.session, null, { timeout: 20000 });
      await op.evaluate(() => window.__occl.step(4));
    };
    await op.evaluate(() => HOST.occlusion.set('depth'));
    await go();
    const r = await op.evaluate(async () => {
      const O = HOST.occlusion, F = window.__occl, own0 = O.own();
      const out = { asked: F.inits.map(i => [!!i.init.depthSensing, i.init.optionalFeatures.includes('depth-sensing'), i.init.optionalFeatures.includes('plane-detection')].join('|')),
        line: O.line(), note: O.note(own0), less: O.less(), why: (O.state().depth || {}).why, own0 };
      O.set('off'); out.offLess = O.less(); out.offNote = O.note('off'); O.set(own0);   // (nothing to hide: no line)
      HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); HOST.collab.menuTab('settings');
      const press = () => { F.step(1); const b = HOST.collab.menuFind('occl'); if (b && b.fn) b.fn(); F.step(1); return !!(b && b.fn); };
      out.found = press();
      const x = JSON.parse(localStorage.getItem('xrSteps') || '{}');
      Object.assign(out, { own1: O.own(), less1: O.less(), note1: O.note(O.own()), arLess: HOST.xr.arLess(), x: [x.ar, x.arNote, x.arFail].join('|'), ar: HOST.xr.features('immersive-ar').join() });
      press();
      HOST.collab.panelOpen(false);
      Object.assign(out, { own2: O.own(), less2: O.less() });
      await HOST.xr.endOwn(F.session);
      await F.runUntil(() => !HOST.session, 2000);
      return out;
    });
    const LESS = 'Off here: AR asks for less since a session closed early. Press to ask for everything again.', AGAIN = 'Asked for everything again: leave AR and enter again.';
    if (r.asked.join() !== 'false|false|false') errors.push('occlusion: AR stepped down still asked for depth or the room scan: ' + JSON.stringify(r.asked));
    if (!/ · no depth \(AR asks for less: AR closed by itself after 4\.7 s\)/.test(r.line) || r.why !== 'not asked for: AR asks for less') errors.push('occlusion: the Debug tab\'s line while AR asks for less: ' + JSON.stringify([r.line, r.why]));
    if (r.less !== LESS || !r.note.startsWith(LESS + ' ') || r.offLess || r.offNote !== 'Nothing real hides a scene.') errors.push('occlusion: the row\'s note while AR asks for less: ' + JSON.stringify([r.note, r.less, r.offLess, r.offNote]));
    if (!r.found || r.own0 !== 'depth' || r.own1 !== 'depth' || r.less1 !== AGAIN || !r.note1.startsWith(AGAIN + ' ') || r.arLess || r.x !== '0||0' || !/plane-detection,mesh-detection,shared/.test(r.ar) || r.own2 !== 'both' || r.less2 !== AGAIN)
      errors.push('occlusion: the Real world hides row\'s press while AR asks for less: ' + JSON.stringify(r));
    await op.waitForFunction(() => !HOST.session, null, { timeout: 8000 }).catch(() => errors.push('occlusion: the session stepped down did not end'));
    await go();
    const a = await op.evaluate(() => { const F = window.__occl, i = F.inits[0]; const o = { depth: !!(i && i.init.depthSensing), line: HOST.occlusion.line(), less: HOST.occlusion.less() }; return HOST.xr.endOwn(F.session).then(() => o); });
    if (!a.depth || /AR asks for less/.test(a.line) || a.less) errors.push('occlusion: the next session after the row\'s press: ' + JSON.stringify(a));
    await op.waitForFunction(() => !HOST.session, null, { timeout: 8000 }).catch(() => 0);
    await op.evaluate(() => { HOST.occlusion.set('both'); });
  });
  // (v327's fix) the room scan with nothing posed at its first merge (no planes or meshes yet, or a session without the
  // room scan): the merged mesh had no buffers to write and threw on every frame ("Occlusion: the room: Cannot read
  // properties of undefined (reading 'array')", the owner's log of 8 December 2026). A fresh page (the merged mesh is
  // made once a page), the mode both, the fake's room empty; then its wall comes and is merged as ever
  await step('occlusion: the room scan with nothing in it at first (v327\'s fix): no "Occlusion: the room" warning, the merge counted with nothing drawn; the wall merged once it comes', async () => {
    const warns = [], w = m => { if (/Occlusion: the room/.test(m.text())) warns.push(m.text()); };
    op.on('console', w);
    try {
      await op.goto('about:blank');
      await op.goto(base + 'index.html#airports&labels=hidden&cards=hidden');
      await ready('airports');
      await op.evaluate(() => { window.__occl.planes = new Set(); HOST.occlusion.set('both'); return HOST.cur.peek('xrStart("immersive-ar")'); });
      await op.waitForFunction(() => window.__occl.session && !window.__occl.session.ended && window.__occl.session.cbs.size && HOST.session === window.__occl.session, null, { timeout: 20000 });
      const r = await op.evaluate(async () => {
        const F = window.__occl;
        F.step(6);
        const a = HOST.occlusion.state().room;
        F.newPlanes(); F.step(6);
        const b = HOST.occlusion.state().room;
        await HOST.xr.endOwn(F.session);   // (the page's own end: AR's ladder kept at its start)
        await F.runUntil(() => !HOST.session, 2000);
        return { a, b };
      });
      if (warns.length || !r.a || r.a.planes || !(r.a.merges >= 1) || r.a.verts || !r.b || r.b.planes !== 1 || !(r.b.merges > r.a.merges) || r.b.verts !== 4)
        errors.push('occlusion: the room scan with nothing in it at first: ' + JSON.stringify({ warns, r }));
    } finally { op.off('console', w); }
  });
  await step('every story asks for its session through HOST.xr.request', async () => {
    const line = 'session = await (HOST.xr.request ? HOST.xr.request(mode) : navigator.xr.requestSession(mode, { optionalFeatures: HOST.xr.features(mode) }));';
    await progIn(op);   // (in the program the shell runs)
    const miss = await op.evaluate(async ([keys, line]) => (await Promise.all(keys.map(async k => ((await window.__prog(k)).includes(line) ? '' : k)))).filter(Boolean), [[...STORY_KEYS, ...EXTRA], line]);
    if (miss.length) errors.push('the session line is missing in ' + miss.join(', '));
  });
  await ctx.close();
});
// (v228) the shell's lock on a headset's eyes (--only 'eye lock'): under the pretend headset above, three.js r128's own
// WebXRManager poses its ArrayCamera and two eye cameras; a draw hook put in the story's scene that calls every
// recomposing method on the eye camera it is handed (and the scene's hook on the ArrayCamera) must leave each where three.js
// put it, in VR, after a change of story in the same session (xrAdopt) and in AR. Without the lock (index.html,
// makeRenderer) the eyes land at the space's origin: the exposome's bug of v212 to v225, done on purpose
block('eye lock', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  const ep = await ctx.newPage();
  ep.on('pageerror', e => errors.push('eye lock: ' + (e.stack || e.message)));
  ep.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('eye lock: ' + m.text()); });
  await ep.addInitScript(OCCL_FAKE);
  const ready = k => ep.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.collab.scene(), k, { timeout: 30000 });
  const start = async mode => {
    await ep.evaluate(m => HOST.cur.peek(`xrStart("${m}")`), mode);
    await ep.waitForFunction(() => window.__occl.session && !window.__occl.session.ended && window.__occl.session.cbs.size && HOST.session === window.__occl.session, null, { timeout: 20000 });
    await ep.evaluate(() => window.__occl.step(4));
  };
  // three probes in the story's scene, drawn for each eye: the first (opaque, drawn first) notes the eye's pose as three.js
  // left it, the second calls every recomposing method on it, the last (see-through, drawn last) compares; the scene's own
  // hook does the same to the ArrayCamera at once. Then frames, the probes taken out, and what moved
  const check = (what, mode) => step(`eye lock: ${what}: a draw hook calling getWorldDirection, getWorldPosition, lookAt, updateMatrixWorld ... on the eye camera leaves the eyes where three.js put them`, async () => {
    const r = await ep.evaluate(() => {
      const sc = HOST.cur.collab.scene(), F = window.__occl, R = { eyes: new Set(), arr: 0, bad: [], read: [] }, was = new Map();
      const same = (a, b) => a.elements.every((v, i) => Math.abs(v - b.elements[i]) < 1e-9);
      const v = new THREE.Vector3(), q = new THREE.Quaternion(), d = new THREE.Vector3();
      const meddle = c => {
        c.getWorldDirection(d); c.getWorldPosition(v); c.getWorldQuaternion(q); c.getWorldScale(v);
        c.lookAt(1, 2, 3); c.position.set(0, 0, 0); c.updateMatrix(); c.updateMatrixWorld(true); c.updateWorldMatrix(true, true);
        return d;
      };
      const name = c => (c.isArrayCamera ? 'array' : 'eye ' + c.layers.mask);
      const tri = () => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
      const probe = (order, transparent, fn) => { const m = new THREE.Mesh(tri(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent })); m.frustumCulled = false; m.renderOrder = order; m.onBeforeRender = (rd, s, c) => fn(c); m.name = 'eye lock probe'; sc.add(m); return m; };
      const ps = [
        probe(-1e9, false, c => { R.eyes.add(c); was.set(c, [c.matrixWorld.clone(), c.matrixWorldInverse.clone()]); }),
        probe(0, false, c => { const dir = meddle(c), w = was.get(c); if (w && dir.distanceTo(new THREE.Vector3(0, 0, -1).transformDirection(w[0])) > 1e-6) R.read.push(name(c)); }),
        probe(1e9, true, c => { const w = was.get(c); if (!w || !same(c.matrixWorld, w[0]) || !same(c.matrixWorldInverse, w[1])) R.bad.push(name(c)); }),
      ];
      const own = Object.prototype.hasOwnProperty.call(sc, 'onBeforeRender'), hook = sc.onBeforeRender;
      sc.onBeforeRender = function (rd, s, c, ...a) {
        if (c.isArrayCamera) { R.arr++; const w = c.matrixWorld.clone(); meddle(c); if (!same(c.matrixWorld, w)) R.bad.push('array'); }
        return hook.call(this, rd, s, c, ...a);
      };
      try { F.step(3); } finally { for (const p of ps) sc.remove(p); if (own) sc.onBeforeRender = hook; else delete sc.onBeforeRender; }
      return { eyes: [...R.eyes].map(name).sort().join(), arr: R.arr, bad: [...new Set(R.bad)].join(), read: [...new Set(R.read)].join(), presenting: HOST.renderer.xr.isPresenting, locked: HOST.xrEyes ? HOST.xrEyes.size : 0, settled: HOST.xrSettled };
    });
    // (three.js stage 1, TJ: the story's frames left the renderer drawing into the headset, on either copy: the shell's mend unused)
    if (r.settled !== 0) errors.push(`eye lock: ${what}: HOST.xrSettled is ${r.settled} after the story's frames, not 0 (a frame left the renderer drawing elsewhere than the headset)`);
    if (!r.presenting || r.eyes !== 'eye 3,eye 5' || r.arr < 3) errors.push(`eye lock: ${what}: the probes did not see a headset's two eyes and its ArrayCamera (${mode}): ` + JSON.stringify(r));
    if (r.locked !== 3) errors.push(`eye lock: ${what}: the shell holds ${r.locked} of a headset's cameras, not its ArrayCamera and two eyes (HOST.xrEyes, makeRenderer)`);
    if (r.bad) errors.push(`eye lock: ${what}: a draw hook moved the headset's ${r.bad} (the scene would stick to the head): ` + JSON.stringify(r));
    if (r.read) errors.push(`eye lock: ${what}: getWorldDirection on the ${r.read} did not read the pose three.js wrote: ` + JSON.stringify(r));
  });
  await step('eye lock: a pretend headset in VR (airports)', async () => {
    await ep.goto(base + 'index.html#airports&labels=hidden&cards=hidden');
    await ready('airports');
    await start('immersive-vr');
  });
  await check('VR', 'immersive-vr');
  await step('eye lock: another story in the same session (proteins, xrAdopt)', async () => {
    await ep.evaluate(() => HOST.go('proteins'));
    await ep.evaluate(() => window.__occl.runUntil(() => HOST.curKey === 'proteins' && HOST.cur && HOST.cur.collab.scene() && HOST.session === window.__occl.session, 30000));
    await ready('proteins');
    await ep.evaluate(() => window.__occl.step(4));
  });
  await check('VR after a change of story', 'immersive-vr');
  await step('eye lock: the session ended, then AR', async () => {
    await ep.evaluate(() => window.__occl.session.end());
    await ep.waitForFunction(() => !HOST.renderer.xr.isPresenting, null, { timeout: 10000 });
    await start('immersive-ar');
  });
  await check('AR', 'immersive-ar');
  // (v228) a frame that leaves the renderer drawing elsewhere than the headset (xr.enabled off, a render target set) is put
  // back by the shell right after it (index.html, makeRenderer: settle), so the headset's picture never freezes
  // (three.js stage 1, TJ: the headset is the null target on r128 and r187's own XR render target, which r187 binds again at
  // each frame with a pose; the mend counted once, HOST.xrSettled)
  await step('eye lock: a session\'s frame that leaves xr.enabled off and a render target set is put back after it', async () => {
    const r = await ep.evaluate(() => {
      const R = HOST.renderer, rt = new THREE.WebGLRenderTarget(4, 4), n0 = HOST.xrSettled;
      R.xr.enabled = false; R.setRenderTarget(rt);
      window.__occl.step(1);
      const t = R.getRenderTarget(), out = [R.xr.enabled, t === null || !!t.isXRRenderTarget, HOST.xrSettled - n0];
      window.__occl.step(1); rt.dispose();
      return out;
    });
    if (r.join() !== 'true,true,1') errors.push('eye lock: after a frame left the renderer drawing elsewhere: xr.enabled, render target put back, frames mended = ' + r.join());
  });
  await ctx.close();
});
// A phone's AR session (v125, --only 'phone ar'): a pretend Android phone (Chrome's user agent, touch, a pretend
// navigator.xr offering immersive-ar that records what it is asked for; the story's own xrStart through three.js r128's
// WebXR path, frames driven here; screen taps as Chrome makes them: a transient 'screen' input source, selectstart, a
// frame, select and selectend). The request asks for dom-overlay with #xrPhone as its root; the round menu button only in
// the session, inside the window's top right; beforexrselect cancelled on the button and the sheet and not elsewhere; the
// sheet's rows acting as the headset menu's and showing their state; The full menu opening the 3D menu; Close; Exit AR
// ending the session; the welcome's words for a phone; a headset's user agent asking for nothing new; without the overlay,
// two quick screen taps at nothing opening and closing the 3D menu, two slow ones and two at the menu not; while AR asks
// for less (v327), the sheet's Real world hides row saying so and its press asking for everything again
function PHONE_FAKE() {
  try { localStorage.setItem('arInvite', 'shown'); } catch (e) { /* storage blocked */ }
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const tr = (x, y, z) => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov * Math.PI / 360); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const F = window.__phone = { o: { overlay: true }, session: null, time: 0, inits: [], ends: 0 };
  // (the phone, its views and a tap's ray, in the phone's frame, through the seat: window.__xrSeat, see XR_SEAT; held 1.6 m up)
  const seat = () => window.__xrSeat || { m: m => m, H: 0, pose: null };
  const pose = (m, q) => { const S = seat(); return { transform: S.pose ? S.pose(m) : { matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: q || { x: 0, y: 0, z: 0, w: 1 } } }; };
  const head = m => { const S = seat(); return S.m(m, S.H); };
  const space = o => Object.assign({ addEventListener() {}, removeEventListener() {} }, o);
  class Session extends EventTarget {
    constructor(mode, feats, overlay) {
      super(); this.mode = mode; this.renderState = { depthNear: 0.1, depthFar: 1000, baseLayer: null }; this.inputSources = []; this.visibilityState = 'visible';
      this.environmentBlendMode = mode === 'immersive-ar' ? 'alpha-blend' : 'opaque'; this.enabledFeatures = feats; this.cbs = new Map(); this.n = 0;
      if (overlay) this.domOverlayState = { type: 'screen' };
    }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    async requestReferenceSpace(type) { return space({ type, floor: type === 'local-floor' }); }
    requestAnimationFrame(cb) { const id = ++this.n; this.cbs.set(id, cb); return id; }
    cancelAnimationFrame(id) { this.cbs.delete(id); }
    async end() { if (this.ended) return; this.ended = true; F.ends++; this.dispatchEvent(new Event('end')); }
  }
  window.XRSession = Session;
  WebGL2RenderingContext.prototype.makeXRCompatible = function () { return Promise.resolve(); };
  window.XRWebGLLayer = class { constructor(s, gl) { this.framebufferWidth = gl.drawingBufferWidth; this.framebufferHeight = gl.drawingBufferHeight; this.framebuffer = null; this.antialias = true; }
    getViewport(v) { const w = this.framebufferWidth / 2; return { x: v.eye === 'left' ? 0 : w, y: 0, width: w, height: this.framebufferHeight }; } };
  const views = [-0.032, 0.032].map((x, i) => ({ eye: i ? 'right' : 'left', projectionMatrix: persp(70, 0.5, 0.05, 100), transform: null, x }));
  F.frame = () => (views.forEach(v => { v.transform = pose(head(tr(v.x, 0, 0))).transform; }), {
    session: F.session,
    getViewerPose: () => Object.assign(pose(head(ident())), { views }),
    getPose: s => (s && s.ray ? pose(head(s.ray), s.q) : s && s.floor ? pose(tr(0, seat().H - 1.6, 0)) : null),
  });
  F.step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      F.time += 1000 / 60;
      const cbs = [...F.session.cbs.values()]; F.session.cbs.clear();
      const fr = F.frame();
      for (const cb of cbs) cb(F.time, fr);
    }
  };
  // a tap on the screen as Chrome makes one: a transient 'screen' input source whose ray goes from the phone along dir (the
  // phone's view), selectstart, a frame (the story points its ray), select and selectend, the source gone, a frame
  F.tap = dir => {
    const s = F.session, d = new THREE.Vector3().fromArray(dir).normalize(), m = new THREE.Matrix4().lookAt(new THREE.Vector3(), d, Math.abs(d.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0));
    const q = new THREE.Quaternion().setFromRotationMatrix(m), src = { targetRayMode: 'screen', handedness: 'none', profiles: ['generic-touchscreen'], gamepad: null,
      targetRaySpace: space({ ray: Float32Array.from(m.elements), q: { x: q.x, y: q.y, z: q.z, w: q.w } }) };
    const ev = (type, o) => { const e = new Event(type); Object.assign(e, o); s.dispatchEvent(e); };
    s.inputSources = [src];
    ev('inputsourceschange', { session: s, added: [src], removed: [] });
    ev('selectstart', { inputSource: src, frame: F.frame() });
    F.step(1);
    ev('select', { inputSource: src, frame: F.frame() });
    ev('selectend', { inputSource: src, frame: F.frame() });
    s.inputSources = [];
    ev('inputsourceschange', { session: s, added: [], removed: [src] });
    return performance.now();
  };
  Object.defineProperty(navigator, 'xr', { configurable: true, value: {
    isSessionSupported: async m => m === 'immersive-ar' || m === 'immersive-vr', addEventListener() {}, removeEventListener() {},
    requestSession: async (mode, init) => {
      const r = init.domOverlay && init.domOverlay.root;
      F.inits.push({ mode, feats: (init.optionalFeatures || []).slice(), root: r ? r.id || '?' : '', depth: !!init.depthSensing });
      // (refusals asked for by a step, in turn: { name, msg, overlay: only a request with the overlay })
      const no = (F.o.fails || [])[0];
      if (no && (!no.overlay || r)) { F.o.fails.shift(); throw new DOMException(no.msg || 'Refused', no.name); }
      const feats = (init.optionalFeatures || []).filter(f => f !== 'depth-sensing' && (f !== 'dom-overlay' || (F.o.overlay && r)));
      const s = new Session(mode, ['viewer', 'local', ...feats], feats.includes('dom-overlay'));
      F.session = s;
      return s;
    } } });
}
block('phone ar', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
  const QUEST = 'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/40.2.0.4.30 SamsungBrowser/4.0 Chrome/130.0.0.0 VR Safari/537.36';
  const device = async ua => {
    const phone = ua === ANDROID, ctx = await browser.newContext({ viewport: phone ? { width: 412, height: 860 } : { width: 800, height: 600 }, userAgent: ua, isMobile: phone, hasTouch: phone });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('phone ar: ' + (e.stack || e.message)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('phone ar: ' + m.text()); });
    await p.addInitScript(PHONE_FAKE);
    await p.goto(base + 'index.html#airports');
    await p.waitForFunction(() => HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene() && HOST.collab && HOST.collab.phone, null, { timeout: 40000 });
    return { ctx, p };
  };
  const start = p => p.evaluate(() => { const F = window.__phone; F.inits.length = 0; return HOST.cur.peek('xrStart("immersive-ar")'); })
    .then(() => p.waitForFunction(() => window.__phone.session && !window.__phone.session.ended && HOST.session === window.__phone.session && HOST.mode === 'immersive-ar', null, { timeout: 20000 }))
    .then(() => p.evaluate(() => window.__phone.step(4)));
  // frames for a while (real time passes: the welcome waits 2.5 s into the session)
  const frames = async (p, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { await p.evaluate(() => window.__phone.step(1)); await p.waitForTimeout(40); } };
  const ph = p => p.evaluate(() => HOST.collab.phone());
  const press = (p, id) => p.click(`#xrPhone [data-xp="${id}"]`);
  const BEHIND = [0, 0.3, 1];   // (a tap on the screen whose ray goes nowhere: nothing of the story or the shell there)
  const { ctx, p } = await device(ANDROID);
  await step('phone ar: no menu button on the page; the AR request asks for dom-overlay with #xrPhone as its root (depth sensing still); the round button in the session, in the top right corner', async () => {
    const s0 = await ph(p);
    if (s0.button || s0.root || s0.ar) errors.push('phone ar: before the session ' + JSON.stringify(s0));
    await start(p);
    const r = await p.evaluate(() => window.__phone.inits), s = await ph(p);
    const ask = r[0] || {};
    if (r.length !== 1 || ask.mode !== 'immersive-ar' || ask.root !== 'xrPhone' || ask.feats.filter(f => f === 'dom-overlay').length !== 1 || !ask.feats.includes('depth-sensing') || !ask.depth)
      errors.push('phone ar: the request ' + JSON.stringify(r));
    const [x, y, w, h] = s.rect || [];
    if (!s.ar || !s.shown || !s.overlaid || !s.button || s.open || s.sheet || !(w >= 44 && w <= 60 && h === w && x + w <= 412 - 6 && x + w >= 412 - 30 && y >= 6 && y <= 30))
      errors.push('phone ar: in the session ' + JSON.stringify(s));
    const look = await p.evaluate(() => { const b = document.querySelector('#xrPhone .xp-btn'), r = document.getElementById('xrPhone'), cs = getComputedStyle(b);
      return { root: getComputedStyle(r).pointerEvents, btn: cs.pointerEvents, radius: cs.borderRadius, icon: !!b.querySelector('svg path'), label: b.getAttribute('aria-label'), at: document.elementFromPoint(206, 430) === r || r.contains(document.elementFromPoint(206, 430)) }; });
    if (look.root !== 'none' || look.btn !== 'auto' || look.radius !== '50%' || !look.icon || look.label !== 'Menu' || look.at) errors.push('phone ar: the overlay ' + JSON.stringify(look));
    // (the notice The menu comes 2.5 s of real time into the session only if the 3D menu is closed then (shared.js, the
    // session's start): the steps below open it (The full menu), so it is waited for here, before they run, and checked in
    // the welcome's step; on a fast run The full menu was open at 2.5 s and there was no notice)
    await p.waitForFunction(() => HOST.collab.notes().some(x => x.title === 'The menu'), null, { timeout: 15000 }).catch(() => {});
  });
  await step('phone ar: beforexrselect cancelled on the button and the sheet, not on the root or the page', async () => {
    await press(p, 'menu');
    const r = await p.evaluate(() => {
      const fire = n => { const e = new Event('beforexrselect', { bubbles: true, cancelable: true }); n.dispatchEvent(e); return e.defaultPrevented; };
      const q = s => document.querySelector(s);
      return { btn: fire(q('#xrPhone .xp-btn')), sheet: fire(q('#xrPhone .xp-sheet')), row: fire(q('#xrPhone .xp-rows [data-xp="subs"]')), head: fire(q('#xrPhone .xp-head h2')),
        root: fire(q('#xrPhone')), body: fire(document.body), canvas: fire(q('canvas')) };
    });
    if (!r.btn || !r.sheet || !r.row || !r.head || r.root || r.body || r.canvas) errors.push('phone ar: beforexrselect cancelled ' + JSON.stringify(r));
  });
  await step('phone ar: the sheet\'s rows act as the headset menu\'s and show their state (Sound, Narration, Sound effects, Subtitles, Slideshow, Frame rate, Labels, Cards, Panels, Real world hides, Smooth edges, Recenter)', async () => {
    const s = await ph(p);
    const ids = s.rows.map(r => r.id).join();
    if (!s.open || !s.sheet || ids !== 'exit,recenter,sound,voice,sfx,subs,slides,fps,labels,cards,panels,occl,occlsmooth,full') errors.push('phone ar: the sheet ' + JSON.stringify(s));
    const big = await p.evaluate(() => [...document.querySelectorAll('#xrPhone .xp-sheet button')].filter(b => b.getBoundingClientRect().height < 44).map(b => b.textContent));
    if (big.length) errors.push('phone ar: buttons under 44 px tall: ' + big);
    // what HOST says, and what the row says (its text and aria-pressed)
    const HOSTSAYS = {
      sound: () => !HOST.audio.muted, voice: () => HOST.xr.voice(), sfx: () => HOST.sfx.on(), subs: () => HOST.xr.subs(), slides: () => !!HOST.slides.global(), fps: () => HOST.xr.fps(),
      labels: () => HOST.xr.labels(), cards: () => HOST.xr.cards(), panels: () => HOST.panels.get('airports'), occl: () => HOST.occlusion.own(), occlsmooth: () => HOST.occlusion.smooth() };
    const read = id => p.evaluate(([id, f]) => { const v = (0, eval)('(' + f + ')')(); const r = HOST.collab.phone().rows.find(x => x.id === id); return { v, r }; }, [id, HOSTSAYS[id].toString()]);
    const SAY = { fixed: 'in 3D', hidden: 'hidden', face: 'on top' }, PS = { shown: 'shown', controls: 'controls only', hidden: 'hidden' };
    const words = { sound: v => 'Sound: ' + (v ? 'on' : 'off'), voice: v => 'Narration: ' + (v ? 'on' : 'off'), sfx: v => 'Sound effects: ' + (v ? 'on' : 'off'), subs: v => 'Subtitles: ' + (v ? 'on' : 'off'),
      slides: v => 'Slideshow: ' + (v ? 'on' : 'off'), fps: v => 'Frame rate: ' + (v ? 'on' : 'off'), labels: v => 'Labels: ' + SAY[v], cards: v => 'Cards: ' + SAY[v], panels: v => 'Panels: ' + PS[v], occlsmooth: v => 'Smooth edges: ' + (v ? 'on' : 'off') };
    const lit = { labels: v => v !== 'hidden', cards: v => v !== 'hidden', panels: v => v === 'shown', occl: v => v !== 'off' };
    const NEXT = { labels: { face: 'fixed', fixed: 'hidden', hidden: 'face' }, cards: { fixed: 'face', face: 'hidden', hidden: 'fixed' }, panels: { shown: 'controls', controls: 'hidden', hidden: 'shown' }, occl: { depth: 'both', both: 'room', room: 'off', off: 'depth' } };
    for (const id of ['sound', 'voice', 'sfx', 'subs', 'slides', 'fps', 'labels', 'cards', 'panels', 'occl', 'occlsmooth']) {
      const a = await read(id);
      await press(p, id);
      const b = await read(id), want = NEXT[id] ? NEXT[id][a.v] : !a.v;
      const text = id === 'occl' ? 'Real world hides: ' + await p.evaluate(v => HOST.occlusion.say(v), b.v) : words[id](b.v);
      const on = String(lit[id] ? lit[id](b.v) : !!b.v);
      if (b.v !== want || !b.r || b.r.text !== text || b.r.on !== on) errors.push(`phone ar: the ${id} row: ${JSON.stringify(a)} -> ${JSON.stringify(b)} (want ${JSON.stringify(want)}, "${text}", ${on})`);
    }
    const rc = await p.evaluate(() => { HOST.cur.peek('XR.needRecenter = false'); return 0; }).then(() => press(p, 'recenter')).then(() => p.evaluate(() => HOST.cur.peek('XR.needRecenter')));
    if (rc !== true) errors.push('phone ar: Recenter did not recentre (XR.needRecenter ' + rc + ')');
    // the headset menu's own rows say the same (the menu's Settings tab drawn with them)
    const m = await p.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); const ids = HOST.collab.menuIds(); HOST.collab.panelOpen(false); return ids; });
    for (const id of ['exit', 'recenter', 'set:sound', 'voice', 'sfx', 'subs', 'slides', 'fps', 'labels', 'cards', 'panels', 'occl', 'occlsmooth']) if (!m.includes(id)) errors.push('phone ar: the headset menu has no ' + id + ' row');
  });
  await step('phone ar: The full menu opens the 3D menu (the sheet closes), its row then says so and closes it; Close and the button close the sheet', async () => {
    const s0 = await ph(p);
    if (!s0.open) await press(p, 'menu');
    await press(p, 'full');
    await p.evaluate(() => window.__phone.step(2));
    const s1 = await ph(p);
    if (!s1.menu || s1.open || s1.sheet || !s1.button) errors.push('phone ar: The full menu ' + JSON.stringify(s1));
    const by = await p.evaluate(() => (window.__collabLog || []).filter(l => l.ev === 'menu').slice(-1)[0]);
    if (!by || by.by !== 'phone' || by.open !== true) errors.push('phone ar: the menu opened by ' + JSON.stringify(by));
    await press(p, 'menu');
    const s2 = await ph(p), fr = s2.rows.find(r => r.id === 'full');
    if (!fr || fr.text !== 'Close the full menu' || fr.on !== 'true') errors.push('phone ar: the full menu\'s row while it is open ' + JSON.stringify(fr));
    await press(p, 'full');
    const s3 = await ph(p);
    if (s3.menu) errors.push('phone ar: Close the full menu left it open');
    await press(p, 'close');
    const s4 = await ph(p);
    await press(p, 'menu'); const s5 = await ph(p);
    await press(p, 'menu'); const s6 = await ph(p);
    if (s4.open || s4.sheet || !s5.open || !s5.sheet || s6.open || s6.sheet || !s6.button) errors.push('phone ar: Close and the button ' + JSON.stringify([s4, s5, s6].map(s => [s.open, s.sheet, s.button])));
    const ex = await p.evaluate(() => document.querySelector('#xrPhone .xp-btn').getAttribute('aria-expanded'));
    if (ex !== 'false') errors.push('phone ar: the button\'s aria-expanded ' + ex);
  });
  await step('phone ar: the welcome says how a phone points and opens the menu (no controller drawn); the notice too', async () => {
    // (the session began with the welcome off, as in every test: the notice The menu said it, 2.5 s in; waited for in the
    // first step, before the 3D menu was opened)
    await p.waitForFunction(() => HOST.collab.notes().some(x => x.title === 'The menu'), null, { timeout: 15000 }).catch(() => {});   // (slow drawing: the notice may come late)
    const n = await p.evaluate(() => HOST.collab.notes().filter(x => x.title === 'The menu').map(x => x.text));
    if (n.slice(-1)[0] !== 'Tap the round button at the top right for the menu.') errors.push('phone ar: the notice The menu said ' + JSON.stringify(n));
    const w = await p.evaluate(() => { HOST.collab.autoWelcome(true); return HOST.collab.welcome(); });
    await frames(p, 2900);
    const w1 = await p.evaluate(() => HOST.collab.welcome());
    if (!w1.shown || !w1.phone || !/Tap: point at a thing and press it\./.test(w1.text) || !/The round button, top right: the menu\./.test(w1.text) || /Trigger|stick/.test(w1.text))
      errors.push('phone ar: the welcome ' + JSON.stringify({ w, w1 }));
    await p.evaluate(() => HOST.collab.autoWelcome(false));
  });
  await step('phone ar: Exit AR ends the session; the button gone', async () => {
    await press(p, 'menu');
    await press(p, 'exit');
    await p.waitForFunction(() => !HOST.session, null, { timeout: 10000 });
    const s = await ph(p), e = await p.evaluate(() => window.__phone.ends);
    if (s.button || s.root || s.sheet || s.ar || e !== 1) errors.push('phone ar: after Exit ' + JSON.stringify({ s, ends: e }));
  });
  await step('phone ar: without the overlay, two quick taps on the screen at nothing open and close the 3D menu; two slow ones, and two at the menu, do not', async () => {
    await p.evaluate(() => { window.__phone.o.overlay = false; });
    await start(p);
    const s = await ph(p), ask = await p.evaluate(() => window.__phone.inits[0]);
    if (s.overlaid || s.button || s.shown || !s.ar || !ask || ask.root !== 'xrPhone') errors.push('phone ar: without the overlay ' + JSON.stringify({ s, ask }));
    const two = (gap, dir) => p.evaluate(async ([gap, dir]) => { const F = window.__phone, a = F.tap(dir); if (gap) await new Promise(r => setTimeout(r, gap)); const b = F.tap(dir); F.step(1); return [Math.round(b - a), HOST.collab.menu]; }, [gap, dir || BEHIND]);
    const r1 = await two(0), r2 = await two(0);
    if (r1[0] >= 400 || r2[0] >= 400) errors.push('phone ar: two taps took ' + r1[0] + ' and ' + r2[0] + ' ms (too slow a machine to judge)');
    else if (!r1[1] || r2[1]) errors.push('phone ar: two quick taps: the menu ' + r1[1] + ', again ' + r2[1]);
    const by = await p.evaluate(() => (window.__collabLog || []).filter(l => l.ev === 'menu').slice(-2).map(l => l.open + ':' + l.by).join());
    if (by !== 'true:tap,false:tap') errors.push('phone ar: the menu by the taps: ' + by);
    await p.waitForTimeout(500);
    const r3 = await two(600);
    if (r3[1]) errors.push('phone ar: two slow taps (' + r3[0] + ' ms apart) opened the menu');
    // the menu open: two quick taps at it (its left margin, no button there) leave it open
    await p.waitForTimeout(500);
    await p.evaluate(() => { HOST.collab.panelOpen(true); window.__phone.step(3); });
    // (a tap's direction is in the phone's frame: the menu's point with the seat's place and turn taken off, window.__xrSeat)
    const at = await p.evaluate(() => { const m = HOST.collab.overlay().panel.mesh, w = m.geometry.parameters.width, Z = window.__xrSeat, Sm = new THREE.Matrix4().fromArray(Z.m(new THREE.Matrix4().elements, Z.H)).invert();
      return m.localToWorld(new THREE.Vector3(-w * 0.49, 0, 0)).applyMatrix4(Sm).toArray(); });
    const r4 = await p.evaluate(at => { const F = window.__phone, a = F.tap(at), hv = HOST.collab.internals().hov.get(0), b = F.tap(at); F.step(1); return [Math.round(b - a), HOST.collab.menu, hv && hv.target && hv.target.kind]; }, at);
    if (!r4[1] || r4[2] !== 'panel') errors.push('phone ar: two quick taps at the menu (' + at.map(v => v.toFixed(2)) + ', ' + r4[0] + ' ms apart, pointing at ' + r4[2] + ') closed it');
    await p.evaluate(() => HOST.collab.panelOpen(false));
    await p.evaluate(() => window.__phone.session.end());
    await p.waitForFunction(() => !HOST.session, null, { timeout: 10000 });
    await p.evaluate(() => { window.__phone.o.overlay = true; });
  });
  await step('phone ar: the overlay refused once (not the person\'s or the browser\'s own): asked again at once without it, depth kept; AR starts without the button and two quick taps open the menu; refused again without it, the page says to tap Enter AR again', async () => {
    await p.evaluate(() => { window.__phone.o.fails = [{ overlay: true, name: 'NotSupportedError', msg: 'No overlay here' }]; });
    await start(p);
    const r = await p.evaluate(() => window.__phone.inits), s = await ph(p);
    const lg = await p.evaluate(() => (window.__collabLog || []).filter(l => l.ev === 'phone AR asks again without the overlay').map(l => l.e));
    if (r.length !== 2 || r[0].root !== 'xrPhone' || !r[0].feats.includes('dom-overlay') || !r[0].depth || r[1].root || r[1].feats.includes('dom-overlay') || !r[1].depth || !r[1].feats.includes('depth-sensing'))
      errors.push('phone ar: the overlay refused, the requests ' + JSON.stringify(r));
    if (!s.ar || s.overlaid || s.button || s.shown || s.root || s.asking || lg.slice(-1)[0] !== 'No overlay here') errors.push('phone ar: the overlay refused, in the session ' + JSON.stringify({ s, lg }));
    const two = () => p.evaluate(async dir => { const F = window.__phone, a = F.tap(dir), b = F.tap(dir); F.step(1); return [Math.round(b - a), HOST.collab.menu]; }, BEHIND);
    await p.waitForTimeout(500);
    const t1 = await two(), t2 = await two();
    if (t1[0] >= 400 || t2[0] >= 400) errors.push('phone ar: two taps took ' + t1[0] + ' and ' + t2[0] + ' ms (too slow a machine to judge)');
    else if (!t1[1] || t2[1]) errors.push('phone ar: the overlay refused, two quick taps: the menu ' + t1[1] + ', again ' + t2[1]);
    await p.evaluate(() => window.__phone.session.end());
    await p.waitForFunction(() => !HOST.session, null, { timeout: 10000 });
    // refused again without it (as when the tap's activation has gone): no session, nothing of the button, the note on the page
    const f = await p.evaluate(async () => {
      const F = window.__phone; F.inits.length = 0;
      F.o.fails = [{ overlay: true, name: 'NotSupportedError', msg: 'No overlay here' }, { name: 'SecurityError', msg: 'The requested session requires user activation.' }];
      await HOST.cur.peek('xrStart("immersive-ar")');
      const m = document.getElementById('xrmsg');
      return { n: F.inits.length, left: F.o.fails.length, session: !!HOST.session, text: m.textContent, shown: m.style.display, ph: HOST.collab.phone() };
    });
    if (f.n !== 2 || f.left || f.session || f.shown !== 'block' || !/^Could not start AR: it was refused with the menu button \(No overlay here\) and again without it \(The requested session requires user activation\.\)\. Tap Enter AR again\.$/.test(f.text) ||
      f.ph.root || f.ph.button || f.ph.asking)
      errors.push('phone ar: refused again without the overlay ' + JSON.stringify(f));
    // the person's own refusal at the first ask: not asked again, the browser's words as they were
    const g = await p.evaluate(async () => {
      const F = window.__phone; F.inits.length = 0;
      F.o.fails = [{ overlay: true, name: 'NotAllowedError', msg: 'The user denied it.' }];
      await HOST.cur.peek('xrStart("immersive-ar")');
      return { n: F.inits.length, session: !!HOST.session, text: document.getElementById('xrmsg').textContent };
    });
    if (g.n !== 1 || g.session || g.text !== 'Could not start AR: The user denied it.') errors.push('phone ar: the person\'s own refusal ' + JSON.stringify(g));
    await p.evaluate(() => { window.__phone.o.fails = []; window.__phone.inits.length = 0; });
  });
  await ctx.close();
  await step('phone ar: a headset\'s browser asks for nothing new (no dom-overlay, no root) and shows no menu button', async () => {
    const { ctx: c2, p: q } = await device(QUEST);
    await start(q);
    const r = await q.evaluate(() => window.__phone.inits), s = await ph(q);
    if (r.length !== 1 || r[0].feats.includes('dom-overlay') || r[0].root || s.button || s.root || s.ar) errors.push('phone ar: in a headset ' + JSON.stringify({ r, s }));
    await c2.close();
  });
  // (v327) AR's ladder stepped down on this device (xrSteps, by its user agent): the sheet's Real world hides row says so
  // first; its press asks for everything again and keeps the mode (as the headset menu's), then says to enter AR again
  await step('phone ar: while AR asks for less (v327) the sheet\'s Real world hides row says so; its press puts AR back at the start and keeps the mode, then says to enter AR again', async () => {
    const { ctx: c3, p: q } = await device(ANDROID);
    await q.evaluate(() => localStorage.setItem('xrSteps', JSON.stringify({ ua: navigator.userAgent, vr: 0, open: 0, note: '', lay: 0, noLayers: 0, layFail: 0, lv: 2, ar: 1, arOpen: 0, arNote: 'AR closed by itself after 4.7 s', arFail: 0, arHid: 0, av: 2 })));
    await q.reload();
    await q.waitForFunction(() => HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene() && HOST.collab && HOST.collab.phone, null, { timeout: 40000 });
    await start(q);
    await q.evaluate(() => { HOST.occlusion.set('depth'); HOST.collab.phoneSheet(true); window.__phone.step(2); });
    const look = () => q.evaluate(() => { const b = document.querySelector('#xrPhone [data-xp="occl"]'), n = b && b.nextElementSibling, x = JSON.parse(localStorage.getItem('xrSteps') || '{}');
      return { text: b && b.textContent, note: n && n.classList.contains('xp-note') ? n.textContent : '', own: HOST.occlusion.own(), less: HOST.xr.arLess(), x: [x.ar, x.arNote, x.arFail].join('|') }; });
    const LESS = 'Off here: AR asks for less since a session closed early. Press to ask for everything again.', AGAIN = 'Asked for everything again: leave AR and enter again.';
    const a = await look();
    await press(q, 'occl');
    const b = await look();
    if (!a.note.startsWith(LESS + ' ') || a.own !== 'depth' || a.less !== 'AR closed by itself after 4.7 s') errors.push('phone ar: the Real world hides row while AR asks for less ' + JSON.stringify(a));
    if (b.own !== 'depth' || b.text !== 'Real world hides: yes' || b.less || b.x !== '0||0' || !b.note.startsWith(AGAIN + ' ')) errors.push('phone ar: the Real world hides row\'s press while AR asks for less ' + JSON.stringify(b));
    await q.evaluate(() => { localStorage.removeItem('xrSteps'); return window.__phone.session && window.__phone.session.end(); });
    await c3.close();
  });
});
