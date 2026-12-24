import fs from 'node:fs';
import path from 'node:path';
import { SMOKE_ROOT, base, block, browser, errors, step, stepRan } from './head.mjs';
import { openAt, stub } from './25a-chooser.mjs';
// The cat (extras/cat/, its README.md; the owner, 24 December 2026: "design a cat pet that can be controlled with the
// stick, a is jump, b is meow", "if the cat is not operated for some time it should start doing its own thing and chill
// and play around the player who spawned it"): the real extra, brought out through the real chooser, on the chooser
// block's pretend VR headset (25a-chooser.mjs: HEADSET, two controllers with gamepads, the head off the origin at its
// seat). The page's index lists it beside the spaceships (or, without them, beside the chooser block's stand-in 'kite').
// Where it should be is worked out from the head's pose (window.__xrSeat), never from the origin; where it is, from the
// numbers it has itself put through its group in the scene. Its time is stepped, not waited for: CLOCK below. --only cat

const listed = k => { try { return JSON.parse(fs.readFileSync(path.join(SMOKE_ROOT, 'extras', 'index.json'), 'utf8')).extras.some(e => e.key === k); } catch (e) { return false; } };
// In the page, after HEADSET: a clock that can be run on, the head's and the cat's places, real planes, a repeatable chance
function CLOCK() {
  const W = window.__w, real = performance.now.bind(performance); let off = 0, at = null;
  performance.now = () => (at === null ? real() + off : at);
  // s seconds of the page's clock in frames of the session (the shell's and the extras' part of one; the story stands
  // still), hz a second; each(t) is asked after every frame, true ends it early. Gives the seconds that went by
  W.run = (s, hz, each) => {
    const n = Math.max(1, Math.round(s * hz)); let k = 0, end = false; at = Math.ceil(performance.now());   // (whole milliseconds: at 50 a second the same steps each time)
   
    try { while (k < n && !end) { at += 1000 / hz; W.t = Math.max(W.t, at); const f = W.last = W.frame(); for (const cb of W.raf.splice(0)) cb(W.t, f); k++; end = !!(each && each(k / hz)); } } finally { off = at - real(); at = null; }
    return k / hz;
  };
  // the head on the floor's plan: where, and the way it looks (its own turn on top of its seat's)
  W.me = () => { const S = window.__xrSeat, p = S.p({ x: W.head.p[0], y: W.head.p[1], z: W.head.p[2] }), a = S.yaw + W.head.yaw; return { x: p.x, z: p.z, floor: p.y - 1.6, fx: -Math.sin(a), fz: -Math.cos(a) }; };
  // the cat in the scene, from the head: ahead of it, to its right, how far; its height over the floor; how squarely it
  // faces the head (1 straight at it); null when its group is not in the stage's scene
  const C = HOST.extras.get('cat'), v = new THREE.Vector3(), d = new THREE.Vector3();
  W.group = () => HOST.stage().getObjectByName('the cat') || null;
  W.cat = () => {
    const g = W.group(), s = C.state(), H = W.me(); if (!g || !s.p) return null;
    v.set(...s.p).applyMatrix4(g.matrix); d.set(Math.sin(s.yaw), 0, Math.cos(s.yaw)).transformDirection(g.matrix); const x = v.x - H.x, z = v.z - H.z, l = Math.hypot(x, z);
    return { x: v.x, z: v.z, ahead: x * H.fx + z * H.fz, side: -x * H.fz + z * H.fx, far: l, up: v.y - H.floor, face: -(d.x * x + d.z * z) / (l || 1) };
  };
  // how high its hips are, and its lowest paw (m, over what it stands on when it stands still: the differences count)
  W.high = () => { const B = C.debug.S.B; return { hips: B.G.P[C.debug.IX.hips][1], paw: Math.min(...B.feet.map(f => f.c.y)) }; };
  // the room's planes as an AR session lists them: [label, middle in the head's seat's frame, half its width and depth, turned, wall]
  W.planes = null; const f0 = W.frame, spaces = new Map();
  W.room = list => { spaces.clear(); W.planes = list && new Set(list.map(([label, p, w, h, yaw, wall]) => {
    const m = new THREE.Matrix4().makeRotationY(yaw || 0); if (wall) m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); m.setPosition(...p); const planeSpace = { name: label };
    spaces.set(planeSpace, Float32Array.from(window.__xrSeat.m(m.elements)));
    return { planeSpace, orientation: wall ? 'vertical' : 'horizontal', semanticLabel: label, polygon: [[-w, -h], [w, -h], [w, h], [-w, h]].map(q => ({ x: q[0], y: 0, z: q[1] })) };
  })); };
  // (a point of the scene in a plane's own frame)
  W.in = (label, x, y, z) => { for (const [s, m] of spaces) if (s.name === label) return new THREE.Vector3(x, y, z).applyMatrix4(new THREE.Matrix4().fromArray(m).invert()); return null; };
  W.frame = () => { const f = f0(), g = f.getPose; if (W.planes) f.detectedPlanes = W.planes; f.getPose = (s, b) => (spaces.has(s) ? { transform: { matrix: spaces.get(s), position: { x: spaces.get(s)[12], y: spaces.get(s)[13], z: spaces.get(s)[14] } } } : g(s, b)); return f; };
  // the same chance each time
  W.seed = n => { let s = n * 7919 + 1; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  // what is asked of the sounds
  W.heard = []; const play = HOST.sfx.play; HOST.sfx.play = (n, o) => { if (W.mute) return undefined; W.heard.push(n); return play.call(HOST.sfx, n, o); };
}

block('cat', async () => {
  if (!listed('cat')) { stepRan(); console.log('skip cat: no cat extra in this copy (extras/cat/ is not listed in extras/index.json)'); return; }
  const SEED = +process.env.CAT_SEED || 5;   // (another life: CAT_SEED=7)
  const OTHER = listed('ships') ? 'ships' : 'kite';
  // (no service worker: it would answer extras/index.json itself, past the route)
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), cp = await ctx.newPage();
  cp.on('pageerror', e => errors.push('cat: ' + (e.stack || e.message)));
  // (the cat's own console lines too: its frame is in a try, and a throw there is a warning)
  cp.on('console', m => { if ((m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) || /^The cat/.test(m.text())) errors.push('cat: ' + m.text()); });
  const run = (s, hz) => cp.evaluate(([s, hz]) => window.__w.run(s, hz), [s, hz || 60]);
  // the right controller: a button down or up, pressed and let go so many times, the stick (y: pushed ahead is negative)
  const btn = (i, v) => cp.evaluate(([i, v]) => { const b = window.__w.R.gamepad.buttons[i]; b.pressed = !!v; b.value = v; window.__w.run(1 / 60, 60); }, [i, v]);
  const tap = async (i, times) => { for (let k = 0; k < (times || 1); k++) { await btn(i, 1); await btn(i, 0); } };
  const stk = (x, y) => cp.evaluate(([x, y]) => { const a = window.__w.R.gamepad.axes; a[2] = x; a[3] = y; }, [x || 0, y || 0]);
  const st = () => cp.evaluate(() => Object.assign(HOST.extras.get('cat').state(), { at: window.__w.cat() }));
  const now = () => cp.evaluate(() => ({ run: HOST.extras.running(), holder: HOST.extras.holder(), steers: HOST.extras.steers(window.__w.R), choosing: HOST.extras.choosing(), group: !!window.__w.group() }));
  const say = (bad, name) => { if (bad.length) errors.push(...bad.map(b => 'cat: ' + name + ': ' + b)); };
  const n2 = v => (typeof v === 'number' ? +v.toFixed(2) : v), js = o => JSON.stringify(o, (k, v) => n2(v));
  // through the chooser, by A: the plate of that extra. A stays down when asked to
  const choose = async (key, keep) => {
    await tap(3, 2); await run(0.8);
    const s = await cp.evaluate(() => HOST.chooser.state()), i = s.plates.findIndex(p => p.key === key), j = s.plates.findIndex(p => p.key === s.pick);
    if (!s.on || i < 0) { errors.push('cat: the chooser did not open with ' + key + ' in it: ' + js(s).slice(0, 200)); return; }
    if (i !== j) { await stk(i > j ? 0.9 : -0.9); await run(0.05); await stk(); await run(0.3); }
    await btn(4, 1); if (!keep) await btn(4, 0);
  };
  // until it is there and waits for you (after it was called): the seconds it took
  const come = () => cp.evaluate(() => window.__w.run(20, 60, () => { const s = HOST.extras.get('cat').state(); return s.does === 'attend' && s.step >= 1 && s.pose === 'sit' && s.v < 0.02; }));
  // what the story does with the right stick: pushed for a few whole frames in explore mode (spins and zooms), then with
  // moving with the sticks on (turns you): how far each went
  const story = () => cp.evaluate(() => {
    const W = window.__w, a = W.R.gamepad.axes, o = () => HOST.cur.peek('orbit.cur.slice()');
    HOST.cur.peek('(APP.mode === "explore" || APP.enterExplore(), 0)'); HOST.cur.peek('(X.turn = "off", 0)'); window.__wtick(3);   // (its own slow turning is not the stick's)
    const p = o(); a[2] = 0.8; a[3] = 0.6; window.__wtick(12); a[2] = a[3] = 0; window.__wtick(1); const q = o();
    HOST.xr.setWalk(true); window.__wtick(3); const y = HOST.xr.travel().yaw; a[2] = 0.9; window.__wtick(12); a[2] = 0; window.__wtick(1); const z = HOST.xr.travel().yaw; HOST.xr.walkReset(); HOST.xr.setWalk(false);
    return { scene: Math.abs(q[0] - p[0]) + Math.abs(q[2] - p[2]), turn: Math.abs(z - y) };
  });
  // the stage drawn to the page as the head sees it (looking down at the cat; alone: the cat's group of it alone, since the
  // story's things are made as they come into view); three.js's counts after
  const draw = alone => cp.evaluate(alone => {
    const r = HOST.renderer, x = r.xr.enabled, c = new THREE.PerspectiveCamera(70, 1.6, 0.05, 100), M = window.__w.headM(), g = window.__w.cat(), H = window.__w.me(); M.decompose(c.position, c.quaternion, c.scale); if (g) c.lookAt(g.x, H.floor + 0.2, g.z);
    const hid = alone ? HOST.stage().children.filter(o => o.visible && o !== window.__w.group()) : [];
    for (const o of hid) o.visible = false; r.xr.enabled = false; r.setRenderTarget(null); r.render(HOST.stage(), c); r.xr.enabled = x; for (const o of hid) o.visible = true;
    return { geometries: r.info.memory.geometries, textures: r.info.memory.textures, programs: r.info.programs.length, drawn: r.info.render.triangles > 6000 };
  }, !!alone);
  await stub(cp, [OTHER, 'cat']);
  await openAt(cp, base, 'qubits');
  await cp.evaluate(CLOCK);
  await cp.evaluate(() => { window.__w.seed(3); localStorage.removeItem('extraPick'); });
  await tap(3, 2);   // (the chooser asks for its card, and with it its files)
  await cp.waitForFunction(() => HOST.extras.get('cat').state().ready, null, { timeout: 30000 });
  await run(0.8); await tap(5, 1); await run(0.4);

  await step('cat: chosen in the chooser with A it comes trotting: out, near the wearer and before them, and that A does not make it jump; it ends within 2 m, sitting, facing them, with one meow', async () => {
    const bad = [], c = await cp.evaluate(() => { const p = HOST.extras.get('cat').card(); return p && { title: p.title, line: p.line, obj: !!p.object, step: typeof p.step }; });
    if (!c || !c.obj || c.title !== 'Cat' || !/jumps/.test(c.line)) bad.push('its plate in the chooser: ' + js(c));
    await cp.evaluate(() => { window.__w.head.yaw = 0.4; });   // (the head looks past the way its seat faces)
    await choose('cat', true); await run(0.1);
    const n = await now(), a = await st();
    if (n.run !== 'cat' || n.holder !== 'cat' || n.choosing || !n.group) bad.push('chosen: ' + js(n));
    if (!a.at || a.at.far < 1 || a.at.far > 3 || a.at.ahead < 0.8 || Math.abs(a.at.up) > 0.01) bad.push('where it comes from: ' + js(a.at));
    await run(0.8); const h = await st(); await btn(4, 0); await run(0.6);
    if (h.jumps || h.jump || (await st()).jumps) bad.push('the A that chose it, held for a second, made it jump: ' + js([h.jumps, (await st()).jumps]));
    if (!(h.v > 0.5)) bad.push('it does not come: ' + js([h.does, h.v]));
    const t = await come(), b = await st();
    if (b.does !== 'attend' || !b.at || b.at.far > 2 || b.at.far < 0.35 || !/sit|stand|greet/.test(b.pose) || b.at.face < 0.85) bad.push('after ' + n2(t) + ' s: ' + js([b.does, b.pose, b.at]));
    if (b.fade < 1 || b.meows < 1 || b.meows > 2) bad.push('shown ' + n2(b.fade) + ', meows as it comes: ' + b.meows);
    say(bad, 'called');
  });

  await step('cat: the stick pushed ahead walks it away from the wearer the way they look (the head turned from its seat), to the right it goes right; let go, it stops; further over is faster', async () => {
    const bad = [];
    // (it turns first, 0.7 s: measured from there)
    const push = async (x, y, s) => { await stk(x, y); await run(0.7); const a = (await st()).at; await run(s); const b = await st(); await stk(); return { ahead: b.at.ahead - a.ahead, side: b.at.side - a.side, v: b.v, does: b.does }; };
    const slow = await push(0, -0.5, 1);
    if (!(slow.ahead > 0.5) || Math.abs(slow.side) > 0.06 || slow.does !== 'led' || slow.v < 0.5 || slow.v > 1.1) bad.push('half over: ' + js(slow));
    await run(0.7); const r0 = await st(); await run(0.3); const r = await st();
    if (r.v > 0.01 || Math.hypot(r.at.x - r0.at.x, r.at.z - r0.at.z) > 0.01) bad.push('let go for a second it still goes: ' + js([r.v, r0.at, r.at]));
    const back = await push(0, 0.5, 1); await run(0.7);
    if (!(back.ahead < -0.5) || Math.abs(back.side) > 0.06) bad.push('pulled back: ' + js(back));
    const fast = await push(0, -1, 1); await run(0.8);
    if (!(fast.v > slow.v * 1.8) || fast.v > 2.6 || !(fast.ahead > slow.ahead)) bad.push('all the way over: ' + js([slow, fast]));
    const right = await push(0.9, 0, 0.8); await run(0.8);
    if (!(right.side > 0.6) || Math.abs(right.ahead) > 0.06) bad.push('to the right: ' + js(right));
    say(bad, 'the stick');
  });

  await step('cat: A jumps it (all four paws well off the floor and down again), held higher; B meows once a press; what is heard are its own sounds and no others', async () => {
    const bad = [];
    const jump = hold => cp.evaluate(hold => {
      const W = window.__w, b = W.R.gamepad.buttons[4], h0 = W.high(), n0 = HOST.extras.get('cat').state().jumps; let hips = 0, paw = 0; b.pressed = true; b.value = 1;
      const t = W.run(3, 90, t => { if (t >= hold) { b.pressed = false; b.value = 0; } const h = W.high(); hips = Math.max(hips, h.hips - h0.hips); paw = Math.max(paw, h.paw - h0.paw); return t > 0.6 && !HOST.extras.get('cat').state().jump; });
      W.run(0.9, 60); const h = W.high(), s = HOST.extras.get('cat').state();
      return { hips, paw, t, left: Math.max(Math.abs(h.hips - h0.hips), Math.abs(h.paw - h0.paw)), jump: s.jump, up: W.cat().up, n: s.jumps - n0 };
    }, hold);
    await run(0.4); await cp.evaluate(() => { window.__w.heard.length = 0; });
    const a = await jump(0.05), b = await jump(0.8);
    if (!(a.hips > 0.2) || !(a.paw > 0.15) || a.n !== 1) bad.push('a tap of A: ' + js(a));
    if (!(b.hips > a.hips + 0.1) || b.n !== 1) bad.push('A held: ' + js([a, b]));
    for (const j of [a, b]) if (j.jump || j.left > 0.03 || Math.abs(j.up) > 0.005 || j.t > 2) bad.push('it does not come back to the floor as it stood: ' + js(j));
    const hop = await cp.evaluate(() => window.__w.heard.slice());
    if (!hop.includes('cat-hop') || !hop.includes('cat-land') || hop.some(n => !/^cat-/.test(n))) bad.push('heard as it jumps: ' + [...new Set(hop)]);
    const m0 = (await st()).meows; await cp.evaluate(() => { window.__w.heard.length = 0; });
    await btn(5, 1); await run(0.4); await btn(5, 0); await run(0.6);
    const m = (await st()).meows - m0, hm = await cp.evaluate(() => window.__w.heard.slice());
    if (m !== 1 || hm.filter(n => /^cat-(meow|mew)\d$/.test(n)).length !== 1 || hm.some(n => !/^cat-/.test(n))) bad.push('B once: ' + m + ' meows, heard ' + hm);
    const no = await cp.evaluate(ns => ns.filter(n => !SFX_LIB.SOUNDS[n]), [...new Set([...hop, ...hm])]);
    if (no.length) bad.push('asked for sounds nobody defined: ' + no);
    say(bad, 'A and B');
  });

  await step('cat: while it is out the right stick is its own: the story\'s scene neither spins nor zooms (explore mode), the wearer is not turned (moving with the sticks); B twice shows no frame rate; the trigger and the ray stay the story\'s', async () => {
    const bad = [], s = await story();
    const cl = await cp.evaluate(() => { const R = window.__w.R, L = window.__w.L, E = HOST.extras; return [E.steers(R), E.claims(R, 'select'), E.claims(R, 'squeeze'), E.steers(L), E.claims(L)]; });
    if (cl.join() !== 'true,false,false,false,false') bad.push('held (the right stick; its trigger, its grip; the left stick, any): ' + cl);
    const ray = await cp.evaluate(() => { window.__wtick(2); const h = HOST.cur.peek('XR.ctrls').find(c => c.i === 1).hover; return h ? h.kind : ''; });
    if (ray === 'shell') bad.push('the right ray is taken from the story');
    if (s.scene > 0.001) bad.push('in explore mode the stick that walks the cat moves the story\'s scene too, by ' + n2(s.scene));
    if (s.turn > 0.001) bad.push('with moving with the sticks on, the stick that walks the cat turns the wearer too, by ' + n2(s.turn) + ' rad');
    await tap(5, 2); await run(0.5);
    if (await cp.evaluate(() => HOST.xr.fps())) bad.push('B twice shows the frame rate');
    say(bad, 'the controllers');
  });

  await step('cat: nothing is made once it has been out for two seconds: no geometry, material, texture, object or program, over half a minute of its life, walked, jumped and left alone', async () => {
    const bad = [], ids = () => cp.evaluate(() => [new THREE.BufferGeometry().id, new THREE.MeshBasicMaterial().id, new THREE.Texture().id, new THREE.Object3D().id]);
    await draw(true); await run(2); await draw(true);
    const d0 = await draw(true), a = await ids();
    let d = d0; for (let k = 0; k < 6; k++) { if (k === 1) await stk(0.3, -0.9); if (k === 2) { await stk(); await tap(4, 1); await tap(5, 1); } await run(k < 3 ? 1.5 : 8, 45); d = await draw(true); }
    const b = await ids(), f = await cp.evaluate(() => { const o = new THREE.PerspectiveCamera().id; return new THREE.PerspectiveCamera().id - o; });
    if (js(d) !== js(d0) || !d.drawn) bad.push('three.js holds more: ' + js(d0) + ' then ' + js(d));
    // (a probe of ids counts one itself; the pictures' own cameras, six)
    if (b[0] - a[0] !== 1 || b[1] - a[1] !== 1 || b[2] - a[2] !== 1 || b[3] - a[3] > 1 + 6 * f) bad.push('made meanwhile (geometries, materials, textures, objects, one of each and six cameras the test\'s): ' + b.map((v, i) => v - a[i]));
    say(bad, 'made');
  });

  await step('cat: left alone it lives by itself near the wearer: comes after them when they walk off, takes up several things of its own and never goes further than about 4 m; in a room with real furniture it stays off the wall and out of the sofa, and stands on what it climbs, never on air', async () => {
    const bad = [];
    // s seconds of its life, watched every frame: where it was, what it did (its numbers read as it keeps them, its frame
    // the floor's: state() makes too much for every frame). Called afresh with a new body and the same chance each time
    await cp.evaluate(() => {
      const W = window.__w, C = HOST.extras.get('cat'), S = C.debug.S, F = C.debug.F, top = { table: [0.46, 0.5, 0.35], couch: [0.42, 0.45, 0.95] };
      W.fresh = seed => { W.mute = true; HOST.extras.stop('test'); W.run(1.5, 50); S.B = C.debug.makeBody(); W.seed(seed); HOST.extras.start('cat', 'test'); W.run(0.1, 50); };
      W.furnish = () => { const p = W.head.p; W.room([['floor', [p[0], 0, p[2]], 3, 3, 0], ['table', [p[0] + 0.55, top.table[0], p[2] - 1.3], 0.5, 0.35, 0.3], ['couch', [p[0] - 1.5, top.couch[0], p[2] - 0.5], 0.45, 0.95, 0.1], ['wall', [p[0] + 1.9, 1.2, p[2]], 4, 1.2, Math.PI / 2, true]]); };
      W.live = s => {
        const o = { far: 0, does: {}, acts: {}, on: {}, sofa: 0, wall: 0, air: 0, planes: 0, n: 0, t: 0, jumps: 0 }, H = W.me(), s0 = W.planes ? Math.sign(W.in('wall', H.x, 1, H.z).y) : 0, t0 = Date.now(); let j = false, last = null;
        const what = t => [t, S.N.k, S.N.step, S.B.act && S.B.act.k, S.B.v, last];
        W.run(s, 50, t => {
          const B = S.B, x = B.x, z = B.z, y = B.y + F.floorY; o.n++; o.t = t; if (t < 4) return false;   // (the planes are read every 2.5 s)
          o.planes = S.planes; o.does[S.N.k] = (o.does[S.N.k] || 0) + 1 / 50; if (B.act) o.acts[B.act.k] = 1; if (B.jump && !j) { o.jumps++; last = [t, S.N.k]; } j = !!B.jump;
          const far = Math.hypot(x - H.x, z - H.z); if (far > o.far) { o.far = far; o.farAt = what(t); } if (B.jump || !W.planes) return false;
          const w = W.in('wall', x, 1, z), deep = -w.y * s0; if (Math.abs(w.x) < 4 && deep > o.wall) { o.wall = deep; o.wallAt = what(t); }
          const inn = (k, m) => { const q = W.in(k, x, y, z); return Math.abs(q.x) < top[k][1] - m && Math.abs(q.z) < top[k][2] - m; };
          if (B.y < 0.05) { if (inn('couch', 0.02) && !o.sofa++) o.sofaAt = what(t); }
          else { const k = Object.keys(top).find(k => Math.abs(B.y - top[k][0]) < 0.01); if (k && inn(k, -0.03)) o.on[k] = (o.on[k] || 0) + 1 / 50; else if (!o.air++) o.airAt = [what(t), B.y, W.in('table', x, y, z).toArray(), W.in('couch', x, y, z).toArray()]; }
          return false;
        });
        o.ms = (Date.now() - t0) / o.n; return o;
      };
    });
    const FAR = 4.5, at = '(second, what it did, step, act, speed, the last jump): ';
    // the wearer walks 4.6 m off: it comes after them, and ten minutes of its life there
    await cp.evaluate(n => { const W = window.__w; W.fresh(n); W.run(6, 50); W.head.p[0] += 1.8; W.head.p[2] -= 4.2; W.run(16, 50); }, SEED);
    const c = await st(), A = await cp.evaluate(() => window.__w.live(600));
    if (!(c.at.far < 3.2)) bad.push('the wearer walked 4.6 m: ' + js([c.does, c.at]));
    const did = Object.keys(A.does).filter(k => !/attend|come|led/.test(k));
    if (did.length < 5 || Object.keys(A.acts).length < 2) bad.push('in ten minutes it only did: ' + did + '; ' + Object.keys(A.acts));
    if (A.far > FAR) bad.push('it went ' + n2(A.far) + ' m away ' + at + js(A.farAt));
    // a table and a sofa before the head, a wall to its right, the floor: five lives of twelve minutes (what it does is
    // chance: a fault of one movement in a hundred shows in one of them). A paw's breadth into the wall and a pounce that
    // ends at the sofa's edge, put right in half a second, are let pass
    const Ls = [];
    for (let i = 1; i < 6; i++) Ls.push(await cp.evaluate(n => { const W = window.__w, was = HOST.mode; HOST.mode = 'immersive-ar'; W.furnish(); W.fresh(n); const o = W.live(720); HOST.mode = was; W.room(null); W.run(3, 50); W.mute = false; return o; }, SEED + i));
    for (const L of Ls) {
      if (L.planes !== 4) bad.push('of four real planes it knows ' + L.planes);
      if (L.far > FAR) bad.push('among the furniture it went ' + n2(L.far) + ' m away ' + at + js(L.farAt));
      if (L.sofa > 25) bad.push('it stood in the sofa for ' + n2(L.sofa / 50) + ' s, first ' + at + js(L.sofaAt));
      if (L.wall > 0.05) bad.push('it was ' + n2(L.wall) + ' m into the wall ' + at + js(L.wallAt));
      if (L.air) bad.push('it stood on air (or in a top) for ' + n2(L.air / 50) + ' s, first ' + at + 'its height, its place in the table\'s frame, in the sofa\'s: ' + js(L.airAt));
    }
    if (!Ls.some(L => L.on.table) || !Ls.some(L => L.on.couch)) bad.push('in an hour it never stood on ' + (Ls.some(L => L.on.table) ? 'the sofa' : 'the table'));
    if (process.env.SMOKE_SHOW) console.log('     ' + [A, ...Ls].map(js).join('\n     '));
    say(bad, 'its own life');
  });

  await step('cat: the headset menu\'s row says it is out and sends it home: it fades, nothing of it is left in the scene, and the controllers are the story\'s again', async () => {
    const bad = [], row = () => cp.evaluate(() => HOST.extras.rows().find(r => r.key === 'cat'));
    const a = await row(); if (!a.on || !/send it home/.test(a.label) || !/A jumps/.test(a.note)) bad.push('out, its row: ' + js(a));
    await cp.evaluate(() => { HOST.extras.act('cat', 'menu'); }); await run(0.1); const n = await now(), f = await st();
    if (n.run || n.holder || n.steers) bad.push('sent home: ' + js(n));
    await run(0.25); const g = await st(); if (!f.shown || !(g.fade < f.fade) || !g.shown) bad.push('it does not fade: ' + js([f.fade, g.fade, g.shown]));
    await run(1); const z = await st(), b = await row();
    if (z.shown || (await now()).group) bad.push('a second later: shown ' + z.shown + ', in the scene ' + (await now()).group);
    if (b.on || !/call it/.test(b.label)) bad.push('its row after: ' + js(b));
    const s = await story(); if (!(s.scene > 0.05) || !(s.turn > 0.05)) bad.push('the right stick is not the story\'s again: ' + js(s));
    say(bad, 'sent home');
  });

  await step('cat: from the cat to the other one and back through the chooser: one out at a time, at once, and the controllers belong to it', async () => {
    const bad = [], both = () => cp.evaluate(o => ({ cat: HOST.extras.get('cat').running(), other: HOST.extras.get(o).running(), holder: HOST.extras.holder(), group: !!window.__w.group(), steers: HOST.extras.steers(window.__w.R) }), OTHER);
    const want = (o, cat) => o.cat === cat && o.other === !cat && o.holder === (cat ? 'cat' : OTHER) && o.group === cat && o.steers;
    await choose('cat'); await run(0.3); const a = await both(); if (!want(a, true)) bad.push('the cat: ' + js(a));
    await choose(OTHER); await run(0.2); const b = await both(); if (!want(b, false)) bad.push('then ' + OTHER + ': ' + js(b));
    const j = (await st()).jumps; await btn(4, 1); await run(0.3); await btn(4, 0); await tap(5, 1); if ((await st()).jumps !== j || (await st()).jump) bad.push('put away, it still hears A');
    await choose('cat'); await run(0.3); const c = await both(), s = await st(); if (!want(c, true) || !s.shown || s.jump || s.jumps !== j) bad.push('and back: ' + js([c, s.shown, s.jumps - j]));
    say(bad, 'swapped');
  });

  await step('cat: a story change carries it over into the next scene, still out and still its own; the session\'s end takes it, and the next session begins without it', async () => {
    const bad = []; await come(); const a = await st();
    await cp.evaluate(() => { window.__old = HOST.stage(); HOST.go('soil'); });
    await cp.waitForFunction(() => HOST.curKey === 'soil' && HOST.cur && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0 && !!XR.panelGroup'), null, { timeout: 60000 });
    await cp.evaluate(() => { HOST.renderer.setAnimationLoop(null); window.__w.enter(); }); await run(0.3);
    const n = await now(), b = await st(), old = await cp.evaluate(() => window.__old === HOST.stage() || !!window.__old.getObjectByName('the cat'));
    if (n.run !== 'cat' || n.holder !== 'cat' || !n.group || !b.shown || old) bad.push('in the next story: ' + js([n, b.shown, old]));
    if (!b.at || Math.hypot(b.at.x - a.at.x, b.at.z - a.at.z) > 3 || b.at.far > 3) bad.push('there it is ' + js(b.at) + ', before ' + js(a.at));
    await stk(0, -0.6); await run(0.8); if (!((await st()).v > 0.4)) bad.push('there the stick does not walk it'); await stk(); await draw();
    await cp.evaluate(() => { HOST.session = null; }); const e = await cp.evaluate(() => ({ run: HOST.extras.running(), holder: HOST.extras.holder(), group: !!window.__w.group(), shown: HOST.extras.get('cat').state().shown }));
    if (e.run || e.holder || e.group || e.shown) bad.push('the session ended: ' + js(e));
    await cp.evaluate(() => { HOST.session = window.__w.s; HOST.mode = 'immersive-vr'; }); await run(0.5); const z = await now();
    if (z.run || z.group) bad.push('the next session begins with it: ' + js(z));
    say(bad, 'carried over');
  });

  await step('cat: someone else\'s cat, from the presence part this one sends: it stands where that says, walks, jumps and meows along, and goes when its part goes or falls silent; a broken part shows nothing', async () => {
    const bad = [];
    // (a room of two, pretended at the extra's own link: lined up, its frame turned and moved from the session's. What this
    // headset's cat sends, out(), comes back as somebody else's, 1.2 m to the side of it)
    await cp.evaluate(() => {
      const W = window.__w, C = HOST.extras.get('cat'), H = W.me(), M = new THREE.Matrix4().makeRotationY(0.8).setPosition(H.x + 0.4, H.floor, H.z - 0.7);
      C.link({ id: () => 'me', room: () => true, roomM: () => M, now: () => performance.now(), notice() {}, log() {}, changed() {}, camera: () => false, phone: () => false });
      for (const v of [null, 3, 'cat', {}, { p: [1, 2] }, { p: ['a', 0, 0, 0] }, { p: [0, 0, 9e9, 0] }]) C.presIn('bad', v, 0);
      W.side = 1.2; W.with = (s, hz, on) => { let k = 0, up = 0, gap = 0; const h0 = () => { const R = C.debug.OTHERS.get('ada'); return R ? R.B.G.P[C.debug.IX.hips][1] : 0; }, a = h0();
        W.run(s, hz, () => { if (on && k++ % 4 === 0) { const o = C.out(); if (o) { const q = JSON.parse(JSON.stringify(o)); q.p[0] += W.side; C.presIn('ada', q, performance.now()); } } const R = C.debug.OTHERS.get('ada'); if (R && C.debug.S.B) { up = Math.max(up, h0() - a); gap = Math.max(gap, Math.hypot(R.B.x - C.debug.S.B.x - W.side, R.B.z - C.debug.S.B.z)); } return false; });
        const R = C.debug.OTHERS.get('ada'), g = W.group(), b = C.debug.S.B; return { n: C.state().others, here: !!(R && g && R.K.g.parent === g), fade: R && R.fade, off: R && Math.hypot(R.B.x - b.x - W.side, R.B.z - b.z), yaw: R && Math.abs(Math.sin(R.B.yaw - b.yaw)), up, gap }; };
    });
    if ((await st()).others) bad.push('broken parts brought out ' + (await st()).others);
    await choose('cat'); await come(); await cp.evaluate(() => { HOST.extras.get('cat').debug.S.N.only = 'none'; });   // (it would go and greet its own echo: how two cats meet is collab.mjs --cat's)
    const w = (s, on) => cp.evaluate(([s, on]) => window.__w.with(s, 60, on), [s, on !== false]);
    const a = await w(1.2);
    if (a.n !== 1 || !a.here || !(a.fade > 0.99) || a.off > 0.05 || a.yaw > 0.1) bad.push('it stands: ' + js(a));
    const pt = await cp.evaluate(() => { const o = HOST.extras.get('cat').out(); return { keys: Object.keys(o), len: JSON.stringify(o).length }; });
    if (pt.len > 400 || !['lt', 'c', 'p', 'v', 'm'].every(k => pt.keys.includes(k))) bad.push('its part: ' + js(pt));
    if ((await cp.evaluate(() => HOST.extras.get('cat').person('ada'))) !== 'has a cat out') bad.push('the people list does not say so');
    await stk(0, -0.7); const b = await w(1.5); await stk(); const b2 = await w(1);
    if (b.gap > 0.5 || b2.off > 0.08) bad.push('walking along: ' + js([b, b2]));
    await cp.evaluate(() => { const b = window.__w.R.gamepad.buttons[4]; b.pressed = true; b.value = 1; }); const j = await w(0.1); await cp.evaluate(() => { const b = window.__w.R.gamepad.buttons[4]; b.pressed = false; b.value = 0; }); const j2 = await w(1.8);
    if (!(Math.max(j.up, j2.up) > 0.2) || j2.off > 0.1) bad.push('jumping along: ' + js([j, j2]));
    await cp.evaluate(() => { window.__w.heard.length = 0; }); await btn(5, 1); await btn(5, 0); await w(0.8);
    const m = await cp.evaluate(() => window.__w.heard.filter(n => /^cat-(meow|mew)\d$/.test(n)).length); if (m !== 2) bad.push('one meow each: ' + m);
    await draw();
    await cp.evaluate(() => HOST.extras.get('cat').presIn('ada', undefined, 0)); await w(1, false); const g = await w(0.1, false);
    if (g.n || g.here || !(await now()).group || !(await st()).shown) bad.push('its part gone: ' + js(g) + ', mine shown ' + (await st()).shown);
    await w(1); await w(6.5, false); if ((await st()).others) bad.push('silent for six seconds, it still stands there');
    say(bad, 'someone else\'s');
  });
  await ctx.close();
});
