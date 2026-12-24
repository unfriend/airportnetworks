import fs from 'node:fs';
import path from 'node:path';
import { SMOKE_ROOT, base, block, browser, errors, step } from './head.mjs';
import { fingerprint } from '../lib/fingerprint.mjs';
// The chooser (chooser.js, HOST.chooser, v405; the owner, 24 December 2026: "change the double press stick thing to show a
// menu where i can select planes or cat"): what the right stick clicked twice opens while two extras claim it, and the
// controls of the extras' slot (HOST.extras: 'stick2', 'a', 'b') with one and with two of them. Two extras of this test's
// own, never under extras/: the page's extras/index.json is answered here with 'pet' (a cat of boxes with a card) and
// 'kite' (no card), or with 'pet' alone, or the spaceships beside 'pet' where this checkout has them. A page of its own
// with a pretend VR headset (the spaceship block's: two controllers with gamepads, frames through the session's own
// requestAnimationFrame, the head off the origin at its seat, window.__xrSeat). What is expected in front of the head is
// computed from that pose. --only chooser

// The stand-in extras. window.__pet notes what each was asked; one that runs holds the right controller, as a cat would
export const PET = (key, card) => `HOST.extras.register('${key}', function (X) {
  'use strict';
  let L = null, on = false, o = null; const me = (window.__pet = window.__pet || {}).${key} = { input: [], start: [], stop: [], hot: 0, steps: 0, choosing: 0, cards: 0, why: '', refuse: '' };
  const HOLD = { claims: s => !!(on && s && s.handedness === 'right' && !s.hand), steers: s => !!(on && s && s.handedness === 'right'), why: 'Not while ${key} is out.', let: () => { on = false; } };
  const go = (v, quiet) => { on = v; if (v) X.hold(HOLD); else X.release(); if (L && L.notice && !quiet) L.notice(X.title, v ? 'Out.' : 'Away: ' + X.how() + '.', 3000); return true; };
  // (a cat of boxes, about 0.1 m long, sitting: only for the pictures and the hanging)
  function make() {
    const g = new THREE.Group(), A = new THREE.MeshBasicMaterial({ color: 0xe8a04c }), B = new THREE.MeshBasicMaterial({ color: 0xc27a2c }), W = new THREE.MeshBasicMaterial({ color: 0xfff3df }), K = new THREE.MeshBasicMaterial({ color: 0x20242c });
    const box = (m, w, h, d, x, y, z, rx) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.x = rx || 0; g.add(b); return b; };
    box(B, 0.036, 0.036, 0.056, 0, 0.036, -0.006); box(A, 0.034, 0.03, 0.03, 0, 0.072, 0.028); box(W, 0.016, 0.01, 0.006, 0, 0.064, 0.045);
    for (const s of [1, -1]) { box(A, 0.01, 0.024, 0.01, s * 0.011, 0.012, 0.014); box(A, 0.01, 0.024, 0.01, s * 0.011, 0.012, -0.026); const e = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.014, 4), B); e.position.set(s * 0.011, 0.093, 0.026); g.add(e); box(K, 0.005, 0.006, 0.002, s * 0.008, 0.075, 0.0435); }
    g.tail = box(B, 0.008, 0.05, 0.008, 0, 0.07, -0.036, -0.3);
    return g;
  }
  return {
    link(l) { L = l; }, running: () => on, whyNot: () => me.why || X.busy(),
    input(c) { me.input.push(c); if (c === 'stick2') { go(!on); return true; } return on && c === 'b'; },
    toggle(why) { me[on ? 'stop' : 'start'].push(why); return !on && me.refuse ? false : go(!on); },
    // (refuse: refused though whyNot said nothing, 'throw' by a throw, 'late' with the controllers taken already)
    start(why) { me.start.push(why); if (me.refuse === 'throw') throw new Error('stand-in'); if (me.refuse) { if (me.refuse === 'late') X.hold(HOLD); return 'Not in the mood.'; } if (!on) go(true); return ''; },
    stop(why) { me.stop.push(why); if (on) go(false, why === 'switch'); },
    menu: () => ({ label: X.title + (on ? ': put away' : ': bring out'), on }), frame() { if (X.choosing()) me.choosing++; },
    ${card ? "card() { me.cards++; if (me.late === 'throw') throw new Error('stand-in'); if (!o) o = make(); return { object: me.late ? null : o, step(dt, t, hot) { me.hot = hot; me.steps++; o.rotation.y = 0.45 + 0.25 * Math.sin(t * 0.8); o.tail.rotation.z = Math.sin(t * (2 + 4 * hot)) * 0.4; }, title: 'Cat', line: 'Stick walks it, A jumps, B meows' }; }," : ''}
  };
});
`;
// an index of these keys: 'pet' and 'kite' the two above, any other this checkout's own entry
const SRC = { pet: PET('pet', true), kite: PET('kite', false) };
const own = () => { try { return JSON.parse(fs.readFileSync(path.join(SMOKE_ROOT, 'extras', 'index.json'), 'utf8')).extras; } catch (e) { return []; } };
export const indexOf = keys => JSON.stringify({ api: 1, extras: keys.map(k => (SRC[k] ? { key: k, api: 1, title: k === 'pet' ? 'Cat' : 'Kite', desc: 'The chooser test\'s own.', entry: k + '.js', controls: ['stick2', 'a', 'b'], menu: { label: k === 'pet' ? 'Cat' : 'Kite', note: 'A stand-in.' }, load: 'xr', fp: fingerprint(SRC[k] + k), files: { [k + '.js']: fingerprint(SRC[k]) } } : own().find(e => e.key === k))).filter(Boolean) });
export async function stub(page, keys) {
  await page.unroute('**/extras/index.json*').catch(() => {});
  await page.route('**/extras/index.json*', r => r.fulfill({ contentType: 'application/json', body: indexOf(keys) }));
  for (const k of Object.keys(SRC)) await page.route('**/extras/' + k + '/' + k + '.js*', r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: SRC[k] }));
}
// In the page: the pretend headset (window.__w) and its frames (window.__wtick(n, ms)), a story on show
export function HEADSET() {
  const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion;
  const W = window.__w = { head: { p: [0, 1.6, 0], yaw: 0, pitch: 0 }, t: performance.now(), raf: [], last: null };
  const sp = name => ({ name, addEventListener() {}, removeEventListener() {} }), REF = W.ref = sp('local');
  REF.getOffsetReferenceSpace = T => Object.assign(sp('moved'), { base: REF, T });
  const into = (s, m) => (s === REF ? m.clone() : s && s.base === REF ? new M4().fromArray(s.T.matrix).invert().multiply(m) : null);
  const pose = m => { if (!m) return null; const p = new V3(), q = new Q(); m.decompose(p, q, new V3()); return { transform: { position: { x: p.x, y: p.y, z: p.z, w: 1 }, orientation: { x: q.x, y: q.y, z: q.z, w: q.w }, matrix: Float32Array.from(m.elements) }, views: [], emulatedPosition: false }; };
  const at = (p, yaw, pitch) => new M4().compose(new V3(...p), new Q().setFromEuler(new THREE.Euler(pitch || 0, yaw || 0, 0, 'YXZ')), new V3(1, 1, 1));
  const pad = () => ({ axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [{ pulse(v, ms) { W.buzz.push([v, ms]); return Promise.resolve(true); } }] });
  W.buzz = [];
  const src = (hand, x) => ({ handedness: hand, targetRayMode: 'tracked-pointer', targetRaySpace: sp(hand + 'ray'), gripSpace: sp(hand + 'grip'), gamepad: pad(), profiles: [] });
  const L = W.L = src('left'), R = W.R = src('right');
  const real = new Map();
  // a controller held at p, turned yaw and pitch (radians), in the head's seat's frame
  W.hold = (hand, p, yaw, pitch) => { const m = at(p, yaw, pitch); real.set(W[hand].gripSpace, m); real.set(W[hand].targetRaySpace, m.clone()); };
  // pointed at a point of the scene
  W.aim = (hand, p, to) => { const S = window.__xrSeat, a = S.p({ x: p[0], y: p[1], z: p[2] }), dx = to[0] - a.x, dy = to[1] - a.y, dz = to[2] - a.z; W.hold(hand, p, Math.atan2(-dx, -dz) - S.yaw, Math.atan2(dy, Math.hypot(dx, dz))); };
  W.hold('L', [-0.2, 1.1, -0.3], 0, -0.9); W.hold('R', [0.2, 1.1, -0.3], 0, -0.9);
  const seat = m => new M4().fromArray(window.__xrSeat.m(m.elements));
  W.headM = () => seat(at(W.head.p, W.head.yaw, W.head.pitch));
  W.frame = () => ({ session: W.s, getViewerPose: s => pose(into(s, W.headM())), getPose: (s, b) => (real.has(s) ? pose(into(b, seat(real.get(s)))) : null), getJointPose: () => null });
  const ls = {};
  W.s = { visibilityState: 'visible', renderState: {}, environmentBlendMode: 'opaque', enabledFeatures: [], inputSources: [L, R],
    addEventListener(type, fn) { (ls[type] = ls[type] || []).push(fn); }, removeEventListener() {}, requestAnimationFrame: cb => W.raf.push(cb),
    fire(type, e) { for (const fn of (ls[type] || []).slice()) { if (e && e.__stop) break; fn(e); } } };
  W.press = (src, type) => { const e = { type, inputSource: src, frame: W.last, __stop: false, stopImmediatePropagation() { this.__stop = true; } }; W.s.fire(type, e); return e; };
  HOST.renderer.xr.getReferenceSpace = () => REF;
  HOST.renderer.setAnimationLoop(null);
  HOST.session = W.s; HOST.mode = 'immersive-vr';
  // (what gets past the shell's own listener goes to the story's controllers, as three.js hands it on)
  const ctl = src => HOST.cur && HOST.cur.peek('XR.ctrls').find(c => c.i === W.s.inputSources.indexOf(src));
  for (const type of ['selectstart', 'select', 'selectend', 'squeezestart', 'squeeze', 'squeezeend']) W.s.addEventListener(type, e => { const c = ctl(e.inputSource); if (c) c.g.dispatchEvent({ type, data: e.inputSource }); });
  // the story's two controllers where the sources are, before its frame (three.js's part)
  W.feed = () => { for (const c of HOST.cur.peek('XR.ctrls')) { const s = W.s.inputSources[c.i], m = s && real.get(s.targetRaySpace); c.src = s || null; c.g.visible = !!m; if (m) { c.g.matrixAutoUpdate = false; c.g.matrix.copy(seat(m)); c.g.matrixWorldNeedsUpdate = true; } } };
  const enter = () => HOST.cur.peek('(XR.session = window.__w.s, XR.mode = "immersive-vr", xrEnterScene(), XR.stories = false, XR.inStory = true, APP.playing = false)');
  W.enter = enter; enter();
  window.__wtick = (n = 1, ms = 1000 / 60) => {
    for (let i = 0; i < n; i++) {
      // (the frame's time follows the page's clock, which the slot's sticks read: never behind it)
      W.t = Math.max(W.t + ms, performance.now());
      const f = W.last = W.frame();
      for (const cb of W.raf.splice(0)) cb(W.t, f);
      if (!HOST.cur) continue;
      W.feed();
      HOST.cur.peek(`(() => {
        xrBegin(window.__w.last, ${ms / 1000});
        const pn = performance.now(); let S;
        if (APP.mode === 'story') { const ts = storyT(APP.t); S = storyState(ts); xrPlace(storyCam(ts)); K.U.uTime.value = ts; updateSets(S, ts, 0.016, true); }
        else { S = exploreStep(0.016, pn); orbitStep(pn); xrPlace(orbit.cur); updateSets(S, pn / 1000, 0.016, false); }
        GL.scene.updateMatrixWorld(true); xrUpdate(S); GL.scene.updateMatrixWorld(true);
      })()`);
    }
  };
  window.__wtick(3);
}
// the story on show, its extras here, the pretend headset on
export async function openAt(page, url, key) {
  await page.goto('about:blank');
  await page.goto(url + 'index.html#' + key);
  await page.waitForFunction(k => typeof HOST !== 'undefined' && HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0 && !!XR.panelGroup'), key, { timeout: 60000 });
  await page.evaluate(() => HOST.mods.xr());
  await page.evaluate(HEADSET);
}

block('chooser', async () => {
  // (no service worker: it would answer extras/index.json itself, past the route)
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), cp = await ctx.newPage();
  cp.on('pageerror', e => errors.push('chooser: ' + (e.stack || e.message)));
  cp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('chooser: ' + m.text()); });
  const open = async keys => { await stub(cp, keys); await openAt(cp, base, 'qubits'); };
  const tick = (n, ms) => cp.evaluate(([n, ms]) => window.__wtick(n, ms), [n || 1, ms || 1000 / 60]);
  // (real time passes: the sticks' clicks are judged by the page's clock) ms of it, a frame every 20 ms or so
  const pass = ms => cp.evaluate(ms => new Promise(r => { const t0 = performance.now(), go = () => { window.__wtick(1); if (performance.now() - t0 > ms) r(); else setTimeout(go, 12); }; go(); }), ms);
  const btn = (hand, i, v) => cp.evaluate(([hand, i, v]) => { const b = window.__w[hand].gamepad.buttons[i]; b.value = v; b.pressed = v > 0.5; window.__wtick(1); }, [hand, i, v]);
  const tap = (hand, i, times) => cp.evaluate(([hand, i, times]) => { const b = window.__w[hand].gamepad.buttons[i]; for (let k = 0; k < times; k++) { b.pressed = true; b.value = 1; window.__wtick(1); b.pressed = false; b.value = 0; window.__wtick(1); } }, [hand, i, times || 1]);
  const stk = (x, y) => cp.evaluate(([x, y]) => { const a = window.__w.R.gamepad.axes; a[2] = x; a[3] = y; window.__wtick(1); }, [x || 0, y || 0]);
  const st = () => cp.evaluate(() => (HOST.chooser ? HOST.chooser.state() : null));
  const pet = () => cp.evaluate(() => JSON.parse(JSON.stringify(window.__pet || {})));
  const now = () => cp.evaluate(() => ({ run: HOST.extras.running(), holder: HOST.extras.holder(), menu: HOST.collab.menu, fps: HOST.xr.fps(), walk: HOST.xr.walk(), hold: HOST.extras.choosing() }));
  const note = () => cp.evaluate(() => { const n = HOST.collab.notes().slice(-1)[0] || {}; return [n.title || '', n.text || ''].join(': '); });
  const say = (bad, name) => { if (bad.length) errors.push(...bad.map(b => 'chooser: ' + name + ': ' + b)); };
  // opened and come to rest
  const up = async () => { await tap('R', 3, 2); await pass(700); return st(); };
  // the stage drawn to the page as a headset's picture is (its programs made); how many programs three.js has, their names
  const draw = () => cp.evaluate(() => { const r = HOST.renderer, x = r.xr.enabled, c = new THREE.PerspectiveCamera(70, 1.6, 0.05, 100), M = window.__w.headM(); M.decompose(c.position, c.quaternion, c.scale); r.xr.enabled = false; r.setRenderTarget(null); r.render(HOST.stage(), c); r.xr.enabled = x; return r.info.programs.map(p => p.cacheKey); });
  // opened with a picture every few frames of it: the programs made that were not there before it (0: no hitch of theirs)
  const fresh = async () => {
    await draw(); const a = await draw();
    await tap('R', 3, 2);
    for (let i = 0; i < 6; i++) { await pass(90); await draw(); }
    const b = await draw(), n = await cp.evaluate(() => HOST.renderer.info.render.calls);
    return { was: a.length, more: b.filter(k => !a.includes(k)).map(k => k.replace(/\s+/g, ' ').slice(0, 60)), up: (await st()).on, calls: n };
  };
  // the right stick clicked twice, ms from press to press by the page's clock
  const twice = ms => cp.evaluate(ms => new Promise(r => { const b = window.__w.R.gamepad.buttons[3], t0 = performance.now(), set = v => { b.pressed = v; b.value = v ? 1 : 0; window.__wtick(1); }; set(true); set(false);
    const go = () => { const d = performance.now() - t0; if (d < ms) { window.__wtick(1); setTimeout(go, 6); return; } set(true); set(false); r(d); }; go(); }), ms);
  const shut = async () => { if ((await now()).hold) { await tap('R', 5, 1); await pass(120); } };

  await step('chooser: the right stick clicked twice opens it with two extras to choose from: a plate each before the head, facing it, nothing started and no menu; drawn without an error, over the story', async () => {
    const bad = [];
    await open(['kite', 'pet']);
    const here = await cp.evaluate(() => ({ here: !!HOST.chooser, cl: HOST.extras.claimants('stick2'), how: HOST.extras.how('pet') }));
    if (!here.here || here.cl.join() !== 'kite,pet') bad.push('as the session began: the chooser here ' + here.here + ', claiming the double click: ' + here.cl);
    if (here.how !== 'click the right stick twice and choose it') bad.push('how(): ' + here.how);
    await draw(); await tick(170);
    const w = await st();
    if (!w.warm || w.shown || w.inScene || w.warmed.length !== 1 || !/Light/.test(w.warmed[0])) bad.push('its programs were not made ready, unseen, for the stage\'s lights in the session\'s first seconds: ' + JSON.stringify(w).slice(0, 260));
    const f = await fresh();
    if (!f.up || f.more.length) bad.push('opened for the first time it made ' + f.more.length + ' programs more (of ' + f.was + '): ' + f.more.join(' | ') + ', up ' + f.up);
    const s = await st(), n = await now();
    if (!s.on || !s.shown || !s.inScene || s.plates.length !== 2) bad.push('not up: ' + JSON.stringify(s).slice(0, 300));
    if (n.run || n.menu || !n.hold) bad.push('running ' + n.run + ', the menu ' + n.menu + ', choosing ' + n.hold);
    // (where: 0.62 m from the head along its yaw, a little below the eyes, side by side, each turned to the head)
    const g = await cp.evaluate(() => {
      const S = window.__xrSeat, H = S.p({ x: 0, y: 1.6, z: 0 }), P = HOST.chooser.parts(), out = [];
      P.root.updateMatrixWorld(true);
      for (const p of P.plates.slice(0, 2)) { const w = new THREE.Vector3().setFromMatrixPosition(p.g.matrixWorld), f = new THREE.Vector3(0, 0, 1).transformDirection(p.g.matrixWorld), to = new THREE.Vector3(H.x, H.y, H.z).sub(w).normalize();
        const d = [w.x - H.x, w.y - H.y, w.z - H.z], fw = [-Math.sin(S.yaw), -Math.cos(S.yaw)], rt = [Math.cos(S.yaw), -Math.sin(S.yaw)];
        out.push({ ahead: d[0] * fw[0] + d[2] * fw[1], side: d[0] * rt[0] + d[2] * rt[1], down: -d[1], face: f.dot(to) }); }
      return out;
    });
    if (!(g[0].side < -0.07 && g[1].side > 0.07) || g.some(p => Math.abs(Math.hypot(p.ahead, p.side) - 0.615) > 0.02 || Math.abs(p.down - 0.10) > 0.02 || p.face < 0.97)) bad.push('where the plates stand from the head: ' + JSON.stringify(g));
    if (s.pick !== 'kite' || !(s.plates[0].hot > 0.95) || !(s.plates[0].size > s.plates[1].size * 1.05) || s.plates[1].hot > 0.05) bad.push('the first picked, larger: ' + JSON.stringify(s.plates.map(p => [p.key, p.hot, p.size])));
    if (s.plates[1].title !== 'Cat' || !/meows/.test(s.plates[1].line) || !s.plates[1].mini || s.plates[0].title !== 'Kite' || s.plates[0].mini) bad.push('titles, lines and miniatures: ' + JSON.stringify(s.plates.map(p => [p.title, p.line, p.mini])));
    // (drawn: the page's console says a shader's error; the plates' patch of the picture changes)
    const d = await cp.evaluate(() => {
      const r = HOST.renderer, c = new THREE.PerspectiveCamera(60, 1.6, 0.05, 100), px = new Uint8Array(4 * 64 * 40), t = new THREE.WebGLRenderTarget(64, 40), G = HOST.chooser.parts().root, sum = () => { r.setRenderTarget(t); r.render(HOST.stage(), c); r.readRenderTargetPixels(t, 0, 0, 64, 40, px); r.setRenderTarget(null); return px.slice(); };
      const was = r.xr.enabled; r.xr.enabled = false;
      c.matrixAutoUpdate = false; c.matrix.copy(window.__w.headM()); c.matrixWorld.copy(c.matrix); c.matrix.decompose(c.position, c.quaternion, c.scale);
      const a = sum(); G.visible = false; const b = sum(); G.visible = true; r.xr.enabled = was; t.dispose();
      let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++;
      return n;
    });
    if (d < 250) bad.push('of the head\'s picture (64 x 40) only ' + d + ' pixels are the chooser\'s');
    say(bad, 'open');
  });

  await step('chooser: the stick moves the pick, a step a push, again while held, never past the end; a single click chooses, once its second could have come; nothing moves the wearer, the menu stays shut', async () => {
    const bad = [];
    await stk(0.9, 0); await tick(3);
    const a = await st(); await pass(150); const a2 = await st();
    if (a.pick !== 'pet' || a.picks !== 1 || a2.picks !== 1) bad.push('one push right: ' + a.pick + ', ' + a.picks + ' then ' + a2.picks + ' steps');
    await pass(500);
    const b = await st();
    if (b.pick !== 'pet' || b.picks !== 1) bad.push('held at the end: ' + b.pick + ', ' + b.picks);
    if (!(await cp.evaluate(() => window.__w.buzz.length))) bad.push('no tick in the hand as the pick moves');
    await stk(0, 0); await pass(300);
    if (!((await pet()).pet.hot > 0.9)) bad.push('the cat\'s card is not told it is picked: ' + (await pet()).pet.hot);
    await tap('R', 3, 1);
    const early = (await now()).run; await pass(520);
    const c = await now(), p = await pet();
    if (early) bad.push('a first click chose at once: the second one of a double click would come too late');
    if (c.run !== 'pet' || p.pet.start.join() !== 'chooser' || c.hold || p.pet.input.length) bad.push('clicked: running ' + c.run + ', ' + JSON.stringify(p.pet));
    await pass(300);
    const s = await st(), n = await now();
    if (s.shown || s.inScene || n.menu || n.walk) bad.push('after choosing: shown ' + s.shown + ', in the scene ' + s.inScene + ', the menu ' + n.menu);
    if (await cp.evaluate(() => localStorage.getItem('extraPick')) !== 'pet') bad.push('the choice is not kept');
    // pushed onto a plate and clicked at once, the stick held over: that plate, though the push would go on to a third
    await cp.evaluate(() => { HOST.extras.stop('test'); localStorage.setItem('extraPick', 'kite'); HOST.chooser.open(['kite', 'pet', 'kite'], 'test'); });
    await pass(600); await stk(0.95, 0); await tick(2); await tap('R', 3, 1); await pass(520);
    const h = await now(); await stk(0, 0);
    if (h.run !== 'pet' || h.hold || h.menu) bad.push('clicked with the stick pushed over: running ' + h.run + ', still up ' + h.hold);
    await cp.evaluate(() => { for (const k in window.__pet) window.__pet[k].start.length = window.__pet[k].stop.length = 0; });
    say(bad, 'the stick');
  });

  await step('chooser: with one out, its plate is picked and says so; meanwhile the one out hears nothing; the other one chosen by A swaps them, choosing the one out puts it away', async () => {
    const bad = [];
    const s = await up(), i0 = (await pet()).pet.input.length;
    if (s.pick !== 'pet' || !s.plates[1].out || s.plates[0].out) bad.push('the plates: ' + JSON.stringify(s.plates.map(p => [p.key, p.out])) + ', picked ' + s.pick);
    const cl = await cp.evaluate(() => { const R = window.__w.R, E = HOST.extras; return [E.steers(R), E.claims(R), E.claims(R, 'squeeze'), E.claims(R, 'select'), E.claims(window.__w.L)]; });
    if (cl.join() !== 'true,true,true,false,false') bad.push('the right controller while it is up (steers, any, squeeze, select; the left): ' + cl);
    if (!((await pet()).pet.choosing > 10)) bad.push('the extra out was not told of it (X.choosing)');
    await stk(-0.9, 0); await stk(0, 0); await pass(200);
    await tap('R', 4, 1); await pass(200);
    const n = await now(), p = await pet();
    if (n.run !== 'kite' || p.pet.stop.join() !== 'switch' || p.kite.start.join() !== 'chooser' || p.pet.input.length !== i0 || p.kite.input.length) bad.push('swapped by A: running ' + n.run + ', ' + JSON.stringify(p));
    if (!/^Kite: Out/.test(await note())) bad.push('the notice after a swap: ' + await note());
    await up(); await tap('R', 4, 1); await pass(200);
    const m = await now();
    if (m.run || m.holder || m.hold) bad.push('put away: running ' + m.run + ', held by ' + m.holder);
    // (the headset menu's rows, and by name, as the studio's goggles start one: one out at a time there too)
    const r = await cp.evaluate(() => { const E = HOST.extras, out = []; E.act('pet', 'menu'); out.push(E.running()); out.push(E.rows().map(r => r.key + ':' + r.on + ':' + r.why).join(' ')); E.act('kite', 'menu'); out.push(E.running(), E.get('pet').running()); E.start('pet', 'goggles'); out.push(E.running(), E.get('kite').running(), E.holder()); E.act('pet', 'menu'); out.push(E.running()); return out; });
    if (r.join('|') !== 'pet|kite:false: pet:true:|kite|false|pet|false|pet|') bad.push('by the menu\'s rows and by name: ' + r.join('|'));
    // refused as it starts (its words, a throw, by the menu's row): the one out stays out, with the controllers
    await cp.evaluate(() => { HOST.extras.start('kite', 'test'); window.__pet.kite.stop.length = 0; localStorage.setItem('extraPick', 'pet'); });
    for (const how of ['no', 'late', 'throw']) {
      await cp.evaluate(how => { window.__pet.pet.refuse = how; }, how);
      await up(); await stk(0.9, 0); await stk(0, 0); await pass(100); await tap('R', 4, 1); await pass(600);
      const z = await st(), q = await now(), kp = (await pet()).kite.stop;
      if (q.run !== 'kite' || q.holder !== 'kite' || kp.length || !z.on || !(z.plates.find(p => p.key === 'pet') || {}).no) bad.push('refused (' + how + '): running ' + q.run + ', held by ' + q.holder + ', the other told ' + kp + ', up ' + z.on + ', ' + JSON.stringify(z.plates.map(p => p.no)));
      await shut();
    }
    const rf = await cp.evaluate(() => { window.__pet.pet.refuse = 'no'; HOST.extras.act('pet', 'menu'); const o = [HOST.extras.running(), HOST.extras.start('pet', 'goggles'), HOST.extras.running(), HOST.extras.holder()]; window.__pet.pet.refuse = ''; HOST.extras.stop('test'); return o; });
    if (rf.join('|') !== 'kite|Not in the mood.|kite|kite') bad.push('refused by the menu\'s row and by name: ' + rf.join('|'));
    say(bad, 'one out');
  });

  await step('chooser: closed by B, by the right stick clicked twice again, after nine seconds unused, by the headset menu (the left stick\'s click), presenter mode and a story change; a click while it is up never opens the menu', async () => {
    const bad = [], end = async (what, fn, ms) => { const s = await up(); if (!s || !s.on) { bad.push(what + ': it did not open'); return; } await fn(); await pass(ms || 200); const z = await st(), n = await now(); if (z.on || z.shown || n.run) bad.push(what + ': up ' + z.on + '/' + z.shown + ', running ' + n.run); return z; };
    await end('B', () => tap('R', 5, 1));
    await end('twice', () => tap('R', 3, 2), 600);
    if ((await now()).menu) bad.push('the double click that closed it opened the menu');
    // (a slow double click, 330 ms: it closes, never a choice and then the menu)
    let gap = 0;
    const tw = await end('twice, slowly', async () => { gap = await twice(330); }, 700);
    if (gap < 390 && (tw.why !== 'twice' || (await now()).menu)) bad.push('clicked twice ' + Math.round(gap) + ' ms apart: closed by ' + tw.why + ', the menu ' + (await now()).menu);
    // (a click still waiting for its second as it closes otherwise: no menu; its second then: nothing either)
    await end('a click, then B', async () => { await tap('R', 3, 1); await pass(60); await tap('R', 5, 1); }, 700);
    if ((await now()).menu) bad.push('a click, then B: the menu opened');
    await end('a click, B, a click', async () => { await tap('R', 3, 1); await tap('R', 5, 1); await tap('R', 3, 1); }, 700);
    if ((await now()).menu) bad.push('a click, B, a click: the menu opened');
    await up(); await tap('R', 3, 1); await pass(60); await tap('R', 4, 1); await pass(700);
    const ca = await now(); await cp.evaluate(() => HOST.extras.stop('test'));
    if (!ca.run || ca.menu || ca.hold) bad.push('a click, then A: running ' + ca.run + ', the menu ' + ca.menu + ', still up ' + ca.hold);
    const s = await up();
    for (let k = 0; k < 5; k++) { await cp.evaluate(() => { window.__w.t += 2000; window.__wtick(1); }); if (k === 1) { await stk(0.9, 0); await stk(0, 0); } if (k === 3 && !(await st()).on) bad.push('closed 8 s after it opened though used at 4'); }
    if (!s.on) bad.push('idle: not open');
    for (let k = 0; k < 2; k++) await cp.evaluate(() => { window.__w.t += 2000; window.__wtick(1); });
    await pass(200);
    if ((await st()).on || (await st()).why !== 'idle') bad.push('left alone: ' + JSON.stringify(await st()).slice(0, 80));
    await end('the menu', async () => { await tap('L', 3, 1); await pass(500); if (!(await now()).menu) bad.push('the left stick clicked once: no menu'); });
    await up(); if ((await now()).menu) bad.push('the menu open stays open behind it');
    await shut();
    await end('presenter mode', () => cp.evaluate(() => HOST.extras.stop('presenter')));
    // (a story change: gone with the story's scene, and it opens in the next one)
    await up();
    await cp.evaluate(() => { HOST.go('soil'); });
    await cp.waitForFunction(() => HOST.curKey === 'soil' && HOST.cur && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0 && !!XR.panelGroup'), null, { timeout: 60000 });
    const z = await st();
    if (z.on || z.shown || z.inScene) bad.push('after a story change: ' + JSON.stringify(z).slice(0, 120));
    await cp.evaluate(() => { HOST.renderer.setAnimationLoop(null); window.__w.enter(); });
    const y = await up();
    if (!y.on || !y.inScene) bad.push('in the next story it did not open');
    await shut();
    say(bad, 'closing');
  });

  await step('chooser: a ray on a plate picks it and its trigger chooses, right or left, by hand too; the right trigger elsewhere does nothing; the story gets no press of it', async () => {
    const bad = [];
    const aimAt = (hand, k) => cp.evaluate(([hand, k]) => { const s = HOST.chooser.state(); window.__w.aim(hand, [hand === 'L' ? -0.2 : 0.2, 1.1, -0.2], k >= 0 ? s.plates[k].rest : [s.plates[0].rest[0], s.plates[0].rest[1] + 1.2, s.plates[0].rest[2]]); window.__wtick(3); }, [hand, k]);
    const trig = hand => cp.evaluate(hand => { const W = window.__w; W.press(W[hand], 'selectstart'); window.__wtick(1); W.press(W[hand], 'select'); W.press(W[hand], 'selectend'); window.__wtick(1); }, hand);
    // what the story's own ray says it is on, and whether a press reached the story's things
    const kind = hand => cp.evaluate(hand => { const c = HOST.cur.peek('XR.ctrls').find(c => c.i === (hand === 'L' ? 0 : 1)), h = c.hover; return (h ? h.kind : 'none') + ':' + c.ray.scale.z.toFixed(2) + (c.press || c.grab ? ':pressed' : ''); }, hand);
    const s = await up(), last = s.pick, k = s.plates.findIndex(p => p.key !== last);
    await aimAt('R', k);
    const a = await st();
    if (a.pick === last) bad.push('the right ray on a plate did not pick it');
    if (!/^shell:0\.[4-9]/.test(await kind('R'))) bad.push('the ray on a plate: ' + await kind('R'));
    await aimAt('R', -1);
    if (await kind('R') !== 'shell:0.60') bad.push('the right ray elsewhere: ' + await kind('R'));
    await trig('R');
    await cp.evaluate(() => { const W = window.__w; W.press(W.R, 'squeezestart'); window.__wtick(1); });
    if (!(await now()).hold || (await now()).run || /pressed/.test(await kind('R'))) bad.push('the right trigger or grip at nothing did something: ' + await kind('R'));
    await cp.evaluate(() => { const W = window.__w; W.press(W.R, 'squeezeend'); window.__wtick(1); });
    await aimAt('R', k); await trig('R'); await pass(100);
    const n = await now();
    if (n.run !== a.pick || n.hold) bad.push('the right trigger on a plate: running ' + n.run + ', still choosing ' + n.hold);
    await up(); await aimAt('L', k); await trig('L'); await pass(100);
    if ((await now()).run) bad.push('the left trigger on the plate of the one out did not put it away');
    // a tracked right hand: its pinch chooses (nothing else of a hand opens it)
    await up();
    await cp.evaluate(() => { const W = window.__w; W.H = { handedness: 'right', targetRayMode: 'tracked-pointer', hand: new Map(), targetRaySpace: W.R.targetRaySpace, gripSpace: W.R.gripSpace, profiles: [] }; W.keep = W.R; W.R = W.H; W.s.inputSources[1] = W.H; window.__wtick(2); });
    await aimAt('R', 0); await trig('R'); await pass(100);
    if ((await now()).run !== s.plates[0].key) bad.push('a pinch on a plate: running ' + (await now()).run);
    await cp.evaluate(() => { const W = window.__w; W.R = W.keep; W.s.inputSources[1] = W.R; W.hold('R', [0.2, 1.1, -0.3], 0, -0.9); W.hold('L', [-0.2, 1.1, -0.3], 0, -0.9); HOST.extras.stop('test'); window.__wtick(2); });
    say(bad, 'the rays');
  });

  await step('chooser: one that cannot come out says why on its plate and the chooser stays; a miniature that comes late is hung when it is there', async () => {
    const bad = [];
    await cp.evaluate(() => { window.__pet.pet.late = true; localStorage.setItem('extraPick', 'pet'); });
    const s = await up(), i = s.plates.findIndex(p => p.key === 'pet');
    if (s.pick !== 'pet' || s.plates[i].mini) bad.push('late: ' + JSON.stringify(s.plates[i]));
    const c0 = (await pet()).pet.cards; await pass(1000); const c1 = (await pet()).pet.cards - c0;
    if (c1 < 2 || c1 > 5) bad.push('a miniature not there yet was asked for ' + c1 + ' times in a second');
    await cp.evaluate(() => { window.__pet.pet.late = false; window.__pet.pet.why = 'It needs a sofa.'; }); await pass(300);
    if (!(await st()).plates[i].mini) bad.push('the late miniature was not hung');
    await tap('R', 4, 1); await pass(150);
    const z = await st();
    if (!z.on || z.plates[i].no !== 'It needs a sofa.' || (await now()).run) bad.push('refused: ' + JSON.stringify(z.plates[i]) + ', up ' + z.on);
    await cp.evaluate(() => { window.__pet.pet.why = ''; }); await shut();
    // (a card that throws: asked once an opening, a plain shape in its place)
    await cp.evaluate(() => { window.__pet.pet.late = 'throw'; window.__pet.pet.cards = 0; });
    const y = await up(), c2 = (await pet()).pet.cards;
    if (!y.on || y.plates[i].mini || c2 !== 1) bad.push('a card that throws was asked for ' + c2 + ' times, up ' + y.on);
    await cp.evaluate(() => { window.__pet.pet.late = false; }); await shut();
    say(bad, 'refusals');
  });

  await step('chooser: B is the running extra\'s: one press, one b; its double press shows no frame rate (Y\'s does); none with nothing out, one held as its controller appears, or while another holds the controllers; in developer mode it is judged as it is let go, a hold is the note\'s', async () => {
    const bad = [], bs = async () => (await pet()).pet.input.filter(c => c === 'b').length;
    const b0 = await bs();
    await tap('R', 5, 2); await pass(60);
    if (await bs() !== b0 || !(await now()).fps) bad.push('with nothing out, B twice: ' + (await bs() - b0) + ' passed on, the frame rate ' + (await now()).fps);
    await pass(500); await tap('R', 5, 2); await pass(500);
    if ((await now()).fps) bad.push('B twice again did not hide the frame rate');
    await cp.evaluate(() => { HOST.extras.start('pet', 'test'); window.__wtick(2); });
    await btn('R', 5, 1); const down = await bs() - b0; await btn('R', 5, 0); await tap('R', 5, 1); await pass(60);
    if (down !== 1 || await bs() - b0 !== 2 || (await now()).fps) bad.push('out, B twice: ' + down + ' as it went down, ' + (await bs() - b0) + ' in all, the frame rate ' + (await now()).fps);
    await tap('L', 5, 2); await pass(500);
    if (!(await now()).fps) bad.push('Y twice did not show the frame rate');
    await tap('L', 5, 2); await pass(500);
    // held down as its controller appears
    const n0 = await bs();
    await cp.evaluate(() => { const W = window.__w, o = W.R; W.s.inputSources.splice(1, 1); window.__wtick(2); const n = W.R = Object.assign({}, o, { gamepad: { axes: [0, 0, 0, 0], buttons: o.gamepad.buttons.map((b, i) => ({ pressed: i === 5 || i === 4, value: 0 })), hapticActuators: [] } }); W.s.inputSources.push(n); window.__wtick(2); for (const b of n.gamepad.buttons) b.pressed = false; window.__wtick(2); });
    if (await bs() !== n0) bad.push('a B held as its controller appeared was passed on');
    const a0 = (await pet()).pet.input.filter(c => c === 'a').length; await tap('R', 4, 1);
    if ((await pet()).pet.input.filter(c => c === 'a').length !== a0 + 1) bad.push('A did not go to the one out');
    // the notebook's hold (HOST.notes, developer mode), a stand-in: true from 450 ms down
    await cp.evaluate(() => { window.__notes = Object.getOwnPropertyDescriptor(HOST, 'notes'); window.__held = false; Object.defineProperty(HOST, 'notes', { configurable: true, writable: true, value: { can: s => !!s && !s.hand, hold(s, d, dn, t) { if (d && dn > 0 && t - dn >= 450) window.__held = true; const h = window.__held; if (!d) window.__held = false; return h; } } }); });
    const m0 = await bs();
    await btn('R', 5, 1); await pass(100); const m1 = await bs(); await btn('R', 5, 0); const m2 = await bs();
    if (m1 !== m0 || m2 !== m0 + 1) bad.push('developer mode, a short press: ' + (m1 - m0) + ' while down, ' + (m2 - m0) + ' once let go');
    await btn('R', 5, 1); await pass(600); await btn('R', 5, 0); await pass(60);
    if (await bs() !== m2) bad.push('developer mode, a hold was passed on too');
    // another holder (the VR goggles' flight): nothing
    await cp.evaluate(() => { HOST.extras.hold('flight', { claims: () => false, why: 'Not while the goggles are on.' }); window.__pet.pet.input.length = 0; });
    await cp.evaluate(() => { if (window.__notes) Object.defineProperty(HOST, 'notes', window.__notes); else delete HOST.notes; });
    await tap('R', 5, 1); await tap('R', 4, 1); await tap('R', 3, 2); await pass(200);
    if ((await pet()).pet.input.length || (await now()).hold) bad.push('while another holds the controllers: ' + (await pet()).pet.input + ', the chooser ' + (await now()).hold);
    if (!/Not while the goggles are on/.test(await note())) bad.push('the double click then says: ' + await note());
    await cp.evaluate(() => { HOST.extras.release('flight'); HOST.extras.stop('test'); });
    say(bad, 'A and B');
  });

  await step('chooser: a stage with other lights is made ready for anew; hidden and seen again it is still there, or gone after long; the session\'s end takes it and what was pending with it, and the next one opens it again', async () => {
    const bad = [];
    await open(['kite', 'pet']);
    await cp.evaluate(() => { localStorage.setItem('extraPick', 'pet'); });
    await tick(170);
    // (another scene on show, lit by other lights than the story's)
    await cp.evaluate(() => { const S = new THREE.Scene(); S.add(new THREE.PointLight(0xffffff, 1), new THREE.PointLight(0xffffff, 1)); window.__stage = Object.getOwnPropertyDescriptor(HOST, 'stage'); window.__s0 = HOST.stage(); HOST.stage = () => S; window.__wtick(3); });
    const w0 = await st(); await draw(); await tick(170);
    const w = await st(), f = await fresh();
    if (w0.warm || !w.warm || w.warmed.length !== 2 || w.warmed[0] === w.warmed[1]) bad.push('another stage\'s lights: ready at once ' + w0.warm + ', then ' + w.warm + ', ' + JSON.stringify(w.warmed));
    if (!f.up || f.more.length) bad.push('opened there it made ' + f.more.length + ' programs more: ' + f.more.join(' | ') + ', up ' + f.up);
    await cp.evaluate(() => { HOST.extras.detach(); Object.defineProperty(HOST, 'stage', window.__stage); window.__wtick(3); });
    await tick(130);
    const w2 = await st();
    if (!w2.warm || w2.warmed.length !== 2) bad.push('back in the first stage: ' + JSON.stringify([w2.warm, w2.warmed]));
    // hidden (the headset's own menu, taken off): no frames; seen again soon it is still up and works, after long it goes
    const see = v => cp.evaluate(v => { const W = window.__w; W.s.visibilityState = v; W.s.fire('visibilitychange', { type: 'visibilitychange', session: W.s }); }, v);
    await up(); await tap('R', 3, 1); await see('hidden'); await cp.waitForTimeout(700); await see('visible'); await cp.evaluate(() => { window.__w.t += 700; }); await tick(3);
    await pass(200);
    const a = await now();
    if (a.menu || !(a.run === 'pet' && !a.hold)) bad.push('a click, then hidden 0.7 s: running ' + a.run + ', up ' + a.hold + ', the menu ' + a.menu);
    await cp.evaluate(() => HOST.extras.stop('test'));
    await up(); await see('hidden'); await cp.evaluate(() => { window.__w.t += 1500; }); await see('visible'); await tick(3);
    if (!(await st()).on || !(await st()).shown) bad.push('hidden for 1.5 s: gone');
    await see('hidden'); await cp.evaluate(() => { window.__w.t += 60000; }); await see('visible'); await pass(300);
    const b = await st(), bn = await now();
    if (b.on || b.shown || b.why !== 'idle' || bn.run || bn.menu) bad.push('hidden for a minute: ' + JSON.stringify([b.on, b.shown, b.why, bn]));
    // the session's end, a click still waiting
    await up(); await tap('R', 3, 1);
    await cp.evaluate(() => { HOST.session = null; });
    const e = await cp.evaluate(() => { const S = HOST.chooser.state(), P = HOST.chooser.parts(); return { on: S.on, shown: S.shown, inScene: S.inScene, minis: P.plates.filter(p => p.obj).length, hold: HOST.extras.choosing(), run: HOST.extras.running() }; });
    if (e.on || e.shown || e.inScene || e.minis || e.hold || e.run) bad.push('the session ended: ' + JSON.stringify(e));
    await tick(5);
    await cp.evaluate(() => { HOST.session = window.__w.s; HOST.mode = 'immersive-vr'; }); await pass(700);
    const n = await now(), z = await st();
    if (n.menu || n.run || z.on) bad.push('the next session: the menu ' + n.menu + ', running ' + n.run + ', up ' + z.on);
    const y = await up();
    if (!y.on || !y.inScene || !y.plates[1].mini) bad.push('the next session: it did not open: ' + JSON.stringify(y).slice(0, 160));
    await shut();
    say(bad, 'stages and sessions');
  });

  await step('chooser: with one extra alone the double click is its own, as before: no chooser, its words the old ones', async () => {
    const bad = [];
    await open(['pet']);
    await tap('R', 3, 2); await pass(100);
    const n = await now(), p = await pet(), c = await cp.evaluate(() => [!!HOST.chooser, HOST.extras.how('pet'), HOST.extras.owner('stick2')]);
    if (n.run !== 'pet' || p.pet.input.join() !== 'stick2' || c[0] || c[1] !== 'click the right stick twice' || c[2] !== 'pet') bad.push('the double click: running ' + n.run + ', ' + p.pet.input + '; ' + JSON.stringify(c));
    await pass(400); await tap('R', 3, 2); await pass(500);
    if ((await now()).run || (await now()).menu) bad.push('again: running ' + (await now()).run + ', the menu ' + (await now()).menu);
    await tap('R', 3, 1); await pass(500);
    if (!(await now()).menu) bad.push('a single click no longer opens the menu');
    say(bad, 'alone');
  });

  await step('chooser: the spaceship beside another: its own miniature, launched by the trigger without a shot, flying straight on while the chooser is up, landed quietly when swapped', async () => {
    if (!own().some(e => e.key === 'ships')) { console.log('     (no spaceship extra in this copy: passed over)'); return; }
    const bad = [], ship = () => cp.evaluate(() => { const s = HOST.extras.get('ships').state(); return { on: s.flying, yaw: s.yaw, turn: s.turn, bolts: s.bolts.length }; });
    await open(['ships', 'pet']);
    await cp.evaluate(() => localStorage.removeItem('extraPick'));
    const s = await up();
    if (s.pick !== 'ships' || s.plates[0].title !== 'Spaceship' || !s.plates[0].mini || !/^Stick steers/.test(s.plates[0].line)) bad.push('its plate: ' + JSON.stringify(s.plates[0]));
    await cp.evaluate(() => { const W = window.__w; W.aim('R', [0.2, 1.1, -0.2], HOST.chooser.state().plates[0].rest); window.__wtick(2); const b = W.R.gamepad.buttons[0]; b.pressed = true; b.value = 1; W.press(W.R, 'selectstart'); window.__wtick(30); });
    const a = await ship();
    if (!a.on || a.bolts) bad.push('chosen by the trigger, still down: flying ' + a.on + ', ' + a.bolts + ' bolts');
    await cp.evaluate(() => { const W = window.__w, b = W.R.gamepad.buttons[0]; b.pressed = false; b.value = 0; W.press(W.R, 'selectend'); window.__wtick(5); b.pressed = true; b.value = 1; window.__wtick(10); b.pressed = false; b.value = 0; });
    if (!(await ship()).bolts) bad.push('the trigger pulled again fires nothing');
    await cp.evaluate(() => window.__w.hold('R', [0.2, 1.1, -0.3], 0, -0.9));
    if (!/land, or swap it\./.test(await note())) bad.push('the launch notice: ' + await note());
    await pass(1200); await up();
    const y0 = (await ship()).yaw; await stk(0.9, 0); await pass(200); const y1 = await ship(); await stk(0, 0);
    if (Math.abs(y1.yaw - y0) > 0.01 || y1.turn || !y1.on) bad.push('the stick steers the ship while the chooser is up: ' + JSON.stringify([y0, y1]));
    if ((await st()).pick !== 'pet') bad.push('the pick: ' + (await st()).pick);
    await tap('R', 4, 1); await pass(200);
    if ((await ship()).on || (await now()).run !== 'pet' || !/^Cat: Out/.test(await note())) bad.push('swapped: the ship ' + (await ship()).on + ', running ' + (await now()).run + ', the notice ' + await note());
    say(bad, 'the spaceship');
  });
  await ctx.close();
});
