import { base, block, browser, errors, step } from './head.mjs';
// The studio's motions (tools/studio/SPEC.md, "Motions"), on pages of their own at the test scene, with a shape (turned and
// sized per axis), an empty, a sound following the empty and a cut-out on the box put in for these steps: each kind's
// drawn pose at two moments its formula (about its middle, in the scene's axes) over its placed pose, which stays as its
// record puts it; 'always' the same on two pages at one room time, 'shown' from its showing; the sound following the
// empty, the box's cut-out and a sound on the pulsing box coming along; going on while selected (or its group), resting while a sound or a
// cut-out on it is selected (their arrows on them where they are drawn, a drag of them not jumping) and while carried; selected and
// moving, a ghost where it is placed, the page's arrows on it, Pause (the Scene pane, a card, P), Start again;
// the cards' rows (page and headset), one Undo step each; the state and layout.json, bad values refused
block('studio motions', async () => {
  const mp = await browser.newPage({ viewport: { width: 1280, height: 800 } }), mp2 = await browser.newPage({ viewport: { width: 640, height: 400 } });
  for (const p of [mp, mp2]) {
    p.on('pageerror', e => errors.push('studio motions: ' + (e.stack || e.message)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio motions: ' + m.text()); });
  }
  const ss = (s, p) => (p || mp).evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms, p) => (p || mp).waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio motions: ' + b)); };
  // (in the page: the items these steps need; an item drawn at a scene clock T (and now); what each kind's formula says
  // its drawn middle, turn and scale are, from its record and its own middle, worked out here on its own)
  const PUT = `(putItem('mot001', 'p', norm('p', { name: 'Turned', shape: 'cube', p: [2, 0.5, -1], q: [0, 0.3827, 0, 0.9239], size: [0.4, 0.6, 0.2] })),
    putItem('emp001', 'e', norm('e', { name: 'Point', p: [0, 1.2, -1] })),
    putItem('sfl001', 's', norm('s', { name: 'Hum', file: 'tone.wav', p: [0, 1.4, -1], on: 'emp001', o: [0, 0.2, 0] })),
    putItem('cut001', 'x', norm('x', { name: 'Notch', on: 'box001', p: [0.1, 0.1, 0.25], size: [0.2, 0.2, 0.2] })), 0)`;
  const HELP = `window.__mo = window.__mo || {
    V: (...a) => new THREE.Vector3(...a),
    at: (id, T, now) => { const sc = sceneClock; sceneClock = () => T; try { itemsStep(0, now === undefined ? performance.now() : now); } finally { sceneClock = sc; } const H = STU.items.get(id).holder; H.updateWorldMatrix(true, false); return H; },
    // [drawn middle, turn, scale] and [placed (from its record)] for its own middle m (its holder's local frame)
    pose: (it, mat) => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); mat.decompose(p, q, s); return { mid: window.__mo.m(it).applyMatrix4(mat), q, s }; },
    m: it => (it.kind === 'o' && it.model ? it.proxy.position.clone() : new THREE.Vector3()),
    placed: it => { const r = it.rec, q = new THREE.Quaternion(...r.q), s = it.kind === 'o' ? new THREE.Vector3(r.s, r.s, r.s) : it.kind === 'p' ? new THREE.Vector3(...r.size) : new THREE.Vector3(1, 1, 1); return new THREE.Matrix4().compose(new THREE.Vector3(...r.p), q, s); },
    // what the formula says at T
    want: (it, T) => {
      const M = window.__mo, mo = it.rec.motion, A = M.V(...{ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[mo.axis]), u = M.V(...{ x: [0, 1, 0], y: [0, 0, 1], z: [1, 0, 0] }[mo.axis]);
      const ph = 2 * Math.PI * mo.speed / 60 * T, sn = Math.sin(ph), P = M.pose(it, M.placed(it)), R = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax, a);
      const w = { mid: P.mid.clone(), q: P.q.clone(), s: P.s.clone() }, deg = Math.PI / 180;
      if (mo.kind === 'spin') w.q.premultiply(R(A, ph));
      if (mo.kind === 'sway') w.q.premultiply(R(A, mo.amount * deg * sn));
      if (mo.kind === 'wobble') w.q.premultiply(R(u.clone().applyQuaternion(R(A, ph)), mo.amount * deg));
      if (mo.kind === 'bob') w.mid.addScaledVector(A, mo.amount * sn);
      if (mo.kind === 'pulse') w.s.multiplyScalar(1 + mo.amount * sn);
      if (mo.kind === 'orbit') w.mid.add(u.clone().applyQuaternion(R(A, ph)).multiplyScalar(mo.amount));
      return w;
    },
    // how far the drawn pose is from the formula's: [m, rad, scale]
    off: (it, T) => { const M = window.__mo, H = M.at(it.id, T), d = M.pose(it, H.matrixAutoUpdate ? M.placed(it) : H.matrix), w = M.want(it, T); return [d.mid.distanceTo(w.mid), d.q.angleTo(w.q), d.s.distanceTo(w.s)]; },
  }`;
  await step('studio motions: each kind\'s drawn pose at two moments is its formula (about its middle, in the scene\'s axes) over its placed pose, which stays as its record puts it; the empty\'s sound and the box\'s cut-out come along', async () => {
    for (const p of [mp, mp2]) {
      await p.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
      await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    }
    for (const p of [mp, mp2]) if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000, p)) { bad(['the test scene did not load']); return; }
    await ss(`(${HELP}, ${PUT}, select(''), 0)`);
    const r = await ss(`(() => {
      const M = window.__mo, out = [], T = [1.25, 7.3];
      const cases = [['mot001', { kind: 'spin', speed: 6 }], ['mot001', { kind: 'wobble', speed: 20, amount: 10, axis: 'x' }], ['mot001', { kind: 'bob', speed: 15, amount: 0.3, axis: 'z' }],
        ['mot001', { kind: 'pulse', speed: 30, amount: 0.2 }], ['mot001', { kind: 'orbit', speed: -4, amount: 0.5 }], ['mot001', { kind: 'sway', speed: 15, amount: 20, axis: 'z' }],
        ['box001', { kind: 'spin', speed: 12 }], ['box001', { kind: 'orbit', speed: 3, amount: 1, axis: 'x' }], ['emp001', { kind: 'bob', speed: 15, amount: 0.3 }], ['emp001', { kind: 'sway', speed: 9, amount: 30, axis: 'x' }]];
      for (const [id, mo] of cases) {
        const it = STU.items.get(id), rec0 = JSON.stringify(Object.assign({}, it.rec, { motion: undefined }));
        setRec(id, { motion: mo });
        for (const t of T) {
          const o = M.off(it, t);
          if (o[0] > 1e-5 || o[1] > 1e-4 || o[2] > 1e-5) out.push(id + ' ' + mo.kind + ' at ' + t + ' s: ' + o.map(v => v.toExponential(2)));
          // (its placed pose: its holder's place, turn and scale stay what its record puts)
          if (M.V().copy(it.holder.position).distanceTo(M.V(...it.rec.p)) > 1e-6) out.push(id + ' ' + mo.kind + ': its holder moved');
        }
        if (it.holder.matrixAutoUpdate) out.push(id + ' ' + mo.kind + ' is not drawn moving');
        if (JSON.stringify(Object.assign({}, it.rec, { motion: undefined })) !== rec0) out.push(id + ' ' + mo.kind + ': its record changed');
      }
      // the empty bobbing: the sound following it goes with it (where its offset puts it on the drawn empty)
      setRec('emp001', { motion: { kind: 'bob', speed: 15, amount: 0.3 } });
      M.at('emp001', 1);
      const want = 1.2 + 0.3 * Math.sin(2 * Math.PI * 15 / 60 * 1) + 0.2, f = STUDIO.follow('sfl001');
      if (!f || f.d > 1e-6 || Math.abs(STU.items.get('sfl001').holder.position.y - want) > 1e-5) out.push('the sound on the empty did not go with it: ' + JSON.stringify(f) + ' ' + want);
      // the box spinning: its cut-out comes along (its corners where the box's change puts its placed ones)
      setRec('box001', { motion: { kind: 'spin', speed: 12 } });
      const B = M.at('box001', 2), x = STU.items.get('cut001'), D = B.matrix.clone().multiply(M.placed(STU.items.get('box001')).invert());
      const pl = new THREE.Matrix4().compose(x.holder.position, x.holder.quaternion, x.holder.scale), cs = STUDIO.cut('cut001').corners;
      const far = Math.max(...cs.map((c, k) => M.V(k & 1 ? 0.5 : -0.5, k & 2 ? 0.5 : -0.5, k & 4 ? 0.5 : -0.5).applyMatrix4(pl).applyMatrix4(D).distanceTo(M.V(...c))));
      if (!(far < 1e-5) || x.holder.matrixAutoUpdate) out.push('the cut-out did not come along with the box: ' + far);
      // the box pulsing: a sound on its whole model goes where the box's change puts it at rest (its offset grown with it)
      const sb = addSound('tone.wav'); setRec(sb, { p: [0.4, 1.1, -1.6] }); setRec('box001', { motion: undefined }); M.at('box001', 2); itemAct('follow', 'box001', sb); select('');   // (a sound on it selected: it would rest)
      const r0 = STU.items.get(sb).holder.position.clone();
      setRec('box001', { motion: { kind: 'pulse', speed: 30, amount: 0.4 } });
      const P2 = M.at('box001', 0.5), D2 = P2.matrix.clone().multiply(M.placed(STU.items.get('box001')).invert()), dp = STU.items.get(sb).holder.position.distanceTo(r0.clone().applyMatrix4(D2));
      if (!(dp < 1e-5) || !(Math.abs(Math.cbrt(D2.determinant()) - 1.4) < 1e-6)) out.push('the sound on the pulsing box did not go with it: ' + dp);
      deleteItem(sb);
      // none: at rest, drawn where its record puts it
      setRec('box001', { motion: undefined }); M.at('box001', 2);
      if (!STU.items.get('box001').holder.matrixAutoUpdate || !STU.items.get('cut001').holder.matrixAutoUpdate) out.push('with no motion the box (or its cut-out) was still drawn moving');
      return out;
    })()`);
    bad(r);
  });
  await step('studio motions: \'always\' the same on two pages at one room time, \'shown\' from its showing (again from its beginning when shown again)', async () => {
    const out = [];
    await ss(`(${HELP}, ${PUT}, 0)`, mp2);
    const T = 1700000123.456, now = `(() => {
      const it = STU.items.get('mot001'), a = atStation, n = HOST.collab.now;
      setRec('mot001', { motion: { kind: 'wobble', speed: 17, amount: 25, axis: 'z' } });
      atStation = () => true; HOST.collab.now = () => ${T * 1000};
      try { itemsStep(0, performance.now()); return [it.holder.matrix.toArray(), window.__mo.off(it, sceneClock(performance.now()))[1]]; } finally { atStation = a; HOST.collab.now = n; }
    })()`;
    const [a, b] = [await ss(now), await ss(now, mp2)];
    const d = Math.max(...a[0].map((v, i) => Math.abs(v - b[0][i])));
    if (!(d < 1e-9) || !(a[1] < 1e-4)) out.push('always at one room time: the two pages differ by ' + d + ', the formula by ' + a[1]);
    const sh = await ss(`(() => {
      const M = window.__mo, it = STU.items.get('mot001'), c = STU.items.get('cube01'), o = [];
      setRec('cube01', { show: c.rec.show.concat('mot001') });
      setRec('mot001', { motion: { kind: 'spin', speed: 6, start: 'shown' } });
      shownFor(null);
      if (it.shown) o.push('not hidden before its cube');
      shownFor([0, 1, 0]);
      const t0 = it.shownAt, yaw = now => { M.at('mot001', 999, now); const q = new THREE.Quaternion(); it.holder.matrix.decompose(M.V(), q, M.V()); return new THREE.Euler().setFromQuaternion(q, 'YXZ').y; };
      const y0 = yaw(t0), y1 = yaw(t0 + 2500), base = Math.PI / 4;
      if (Math.abs(y0 - base) > 1e-3 || Math.abs(y1 - (base + Math.PI / 2)) > 1e-3) o.push('shown: not from its showing ' + [y0, y1]);
      it.shownAt = t0 - 5000;   // (as if shown five seconds before)
      shownFor(null); shownFor([0, 1, 0]);
      const t1 = it.shownAt, y2 = yaw(t1 + 1250);
      if (!(t1 >= t0) || Math.abs(y2 - (base + Math.PI / 4)) > 1e-3) o.push('shown again: not from its beginning ' + [t0, t1, y2]);
      shownFor(null); STU.head = null;
      return o;
    })()`);
    bad(out.concat(sh));
  });
  await step('studio motions: going on while selected (editing) and its group selected, resting while a sound on it is selected and while carried; moving again after; the cards\' rows (page and headset), one Undo step each', async () => {
    const out = await ss(`(() => {
      const M = window.__mo, o = [], mv = id => !STU.items.get(id).holder.matrixAutoUpdate, step = () => M.at('mot001', 3.3);
      setEdit(true); setRec('mot001', { motion: { kind: 'bob', speed: 15, amount: 0.3 } }); setRec('emp001', { motion: { kind: 'orbit', speed: 8, amount: 0.4 } }); select(''); step();
      if (!mv('mot001') || !mv('emp001')) o.push('not moving at first');
      select('mot001'); step();
      if (!mv('mot001') || !mv('emp001') || STUDIO.pose('mot001').rests) o.push('selected, it rested (or the empty did)');
      // (a sound on it selected: it rests, so the sound's arrows stand on it where it is placed)
      select('sfl001'); step();
      if (mv('emp001') || !mv('mot001')) o.push('a sound on the empty selected: the empty did not rest (or the shape did)');
      // (a sound on it carried: it rests, so the sound's place is measured where it is placed)
      STU.items.get('sfl001').carry = true; step();
      if (mv('emp001')) o.push('a sound on the empty carried: the empty did not rest');
      STU.items.get('sfl001').carry = false;
      change(() => putItem('grpmo1', 'g', norm('g', { name: 'Two', items: ['mot001', 'emp001'] }))); select('grpmo1'); step();
      if (!mv('mot001') || !mv('emp001')) o.push('their group selected: they rested');
      const gm = [STUDIO.ghost('mot001'), STUDIO.ghost('emp001')];
      if (!gm.every(g => g && g.shown)) o.push('their group selected: no ghosts for its moving members: ' + JSON.stringify(gm));
      // (the group's pivot where they are placed, not where they are drawn: it does not move as they do)
      { const g = STU.items.get('grpmo1'), P1 = g.holder.position.clone(); M.at('mot001', 4.1); if (g.holder.position.distanceTo(P1) > 1e-9) o.push('the group\\'s pivot moved with its members\\' motions'); }
      undo(); select(''); step();
      setEdit(false); select('mot001'); step();
      if (!mv('mot001')) o.push('editing off, it rested');
      setEdit(true); select('');
      // carried by a pretend headset's grip: rests while held, moves again let go (once not selected)
      XR.on = true; GL.world.updateMatrixWorld(true);
      const c = XR.ctrls[0], w = STU.items.get('mot001').holder.getWorldPosition(M.V());
      c.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: { axes: [0, 0, 0, 0], buttons: [] } }; c.g.visible = true; c.g.matrix.makeTranslation(w.x, w.y + 0.2, w.z + 0.4); c.o.setFromMatrixPosition(c.g.matrix);
      c.hover = { kind: 'item', id: 'mot001' }; xrGrab(c, true); select('emp001'); step();
      if (mv('mot001') || !STU.items.get('mot001').carry) o.push('carried, it did not rest');
      xrGrab(c, false); select(''); step();
      if (!mv('mot001')) o.push('let go, it did not move again');
      c.src = null; c.g.visible = false; c.hover = null; XR.on = false;
      return o;
    })()`);
    // the page's card: a shape with no motion given one, its speed, how far, its axis and when it starts, then none
    await ss(`(setRec('mot001', { motion: undefined }), select('mot001'), X.tab = 'item', renderPanes(), 0)`);
    const u0 = await ss('UNDO.length'), seq = [['motion:wobble', '{"kind":"wobble","speed":20,"amount":10,"axis":"y","start":"always"}'], ['mspeed:+', '"speed":30'], ['mamount:-', '"amount":5'],
      ['maxis:x', '"axis":"x"'], ['mstart:shown', '"start":"shown"'], ['motion:spin', '{"kind":"spin","speed":6,"amount":0,"axis":"x","start":"shown"}'], ['mrev', '"speed":-6']];
    for (const [id, want] of seq) {
      await ss('renderPanes()');
      await mp.click(`#pane-item [data-id="${id}"]`);
      const got = await ss(`JSON.stringify(STU.items.get('mot001').rec.motion)`);
      if (!got || !got.includes(want)) out.push('the page\'s card ' + id + ': ' + got);
    }
    await ss('renderPanes()');
    const said = await ss(`[/a ghost where it is placed/.test(document.querySelector('#pane-item').textContent), itemSub(STU.items.get('mot001'))]`);
    await mp.click('#pane-item [data-id="motion:none"]');
    const pg = await ss(`['motion' in STU.items.get('mot001').rec, UNDO.length]`).then(a => a.concat(said));
    if (pg[0] || pg[1] !== u0 + seq.length + 1 || !pg[2] || !/spins/.test(pg[3])) out.push('the page\'s Motion rows (one Undo step each, the rest said): ' + JSON.stringify([pg, u0]));
    // the headset's card: its rows pressed
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const press = id => { for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select('emp001'); X.tab = 'item'; X.scroll = {}; draw();
      const r = [press('motion:pulse'), JSON.stringify(STU.items.get('emp001').rec.motion), press('mamount:+'), JSON.stringify(STU.items.get('emp001').rec.motion), press('motion:none'), 'motion' in STU.items.get('emp001').rec];
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    if (!xr[0] || !/"kind":"pulse","speed":30,"amount":0.1/.test(xr[1]) || !xr[2] || !/"amount":0.15/.test(xr[3]) || !xr[4] || xr[5]) out.push('the headset\'s Motion rows: ' + JSON.stringify(xr));
    bad(out);
  });
  await step('studio motions: moving while editing, a ghost where it is placed, selected or not (v124; a big model only its box), none with editing off or once it rests; the page\'s arrows on the ghost (a drag moves its record, the item drawn there while dragged, moving again after); a pretend headset\'s grip on the ghost carrying it; Pause (the Scene pane, a card, P): everything at its placed pose, a clip held, nothing written to the room, editing off playing again; Start again; a cut-out on a spinning model and a sound on an orbiting empty selected: what they are on rests, their arrows on them, a drag not jumping; a cut-out made where a click met a moving model', async () => {
    const out = await ss(`(() => {
      const M = window.__mo, o = [], V = M.V, it = STU.items.get('mot001'), H = it.holder, placed = () => new THREE.Matrix4().compose(H.position, H.quaternion, H.scale);
      const same = (a, b, e) => a.every((v, i) => Math.abs(v - b[i]) <= (e || 1e-9));
      setEdit(true); select(''); setRec('emp001', { motion: undefined }); setRec('mot001', { motion: { kind: 'bob', speed: 15, amount: 1 } });
      M.at('mot001', 1);   // (a quarter of a bob: drawn 1 m above where it is placed)
      // (v124: while editing every item that moves has its ghost, selected or not; with editing off none)
      let g = STUDIO.ghost('mot001');
      if (!g || !g.shown || !same(g.at, placed().toArray())) o.push('editing, moving and not selected: no ghost at its placed pose: ' + JSON.stringify(g));
      setEdit(false); M.at('mot001', 1);
      if (STUDIO.ghost('mot001') || GH.size) o.push('editing off: a ghost stayed');
      setEdit(true); M.at('mot001', 1);
      select('mot001'); M.at('mot001', 1);
      g = STUDIO.ghost('mot001');
      if (!g || !g.shown || g.parts !== 1 || g.hits !== 1 || !same(g.at, placed().toArray()) || !STUDIO.pose('mot001').moving) o.push('selected and moving: no ghost at its placed pose: ' + JSON.stringify(g));
      // the page's arrows: on the ghost's stand-in; a drag goes into its placed pose (one Undo step), the item resting there meanwhile
      tcSetMode('translate');
      if (GL.tc.object !== TCP || TCP.position.distanceTo(H.position) > 1e-9) o.push('the arrows are not on the ghost');
      const u0 = UNDO.length, p0 = it.rec.p.slice();
      GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }); TCP.position.x += 0.5; GL.tc.dispatchEvent({ type: 'objectChange' });
      M.at('mot001', 1.5);
      if (Math.abs(it.rec.p[0] - p0[0] - 0.5) > 1e-6 || !STUDIO.pose('mot001').rests || STUDIO.pose('mot001').moving || H.position.distanceTo(TCP.position) > 1e-9) o.push('dragged: its record or where it is drawn: ' + JSON.stringify([it.rec.p, STUDIO.pose('mot001')]));
      GL.tc.dispatchEvent({ type: 'dragging-changed', value: false }); M.at('mot001', 1);
      const dr = new THREE.Vector3().setFromMatrixPosition(H.matrix);
      if (UNDO.length !== u0 + 1 || !STUDIO.pose('mot001').moving || Math.abs(dr.x - p0[0] - 0.5) > 1e-6 || Math.abs(dr.y - p0[1] - 1) > 1e-6 || GL.tc.object !== TCP || TCP.position.distanceTo(H.position) > 1e-9) o.push('let go, it did not move on from its new place: ' + JSON.stringify([UNDO.length - u0, dr]));
      undo(); M.at('mot001', 1);
      // a pretend headset's grip on the ghost (a ray at where it is placed, under where it is drawn): the item, carried from there
      XR.on = true; GL.world.updateMatrixWorld(true);
      const c = XR.ctrls[0], wp = GL.items.localToWorld(H.position.clone()), from = wp.clone().add(V(0, 0, 2));
      const rc = new THREE.Raycaster(from, V(0, 0, -1)), h = rayPick(rc);
      if (!h || h.id !== 'mot001' || !h.ghost) o.push('the ray on the ghost did not find the item: ' + JSON.stringify(h && [h.id, h.ghost]));
      c.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: { axes: [0, 0, 0, 0], buttons: [] } }; c.g.visible = true; c.g.matrix.makeTranslation(from.x, from.y, from.z); c.o.setFromMatrixPosition(c.g.matrix);
      c.hover = h ? { kind: 'item', id: h.id, point: h.point, ray: h.ray } : null; xrGrab(c, true);
      M.at('mot001', 1.2);
      if (!c.grab || c.grab.p0.distanceTo(wp) > 1e-6 || STUDIO.pose('mot001').moving) o.push('the grip on the ghost did not carry it from where it is placed');
      c.g.matrix.makeTranslation(from.x + 0.3, from.y, from.z); c.o.setFromMatrixPosition(c.g.matrix); carry(c, 1 / 30); xrGrab(c, false);
      M.at('mot001', 1);
      if (Math.abs(it.rec.p[0] - p0[0] - 0.3) > 1e-3 || !STUDIO.pose('mot001').moving) o.push('carried by its ghost and let go: ' + JSON.stringify(it.rec.p));
      undo(); c.src = null; c.g.visible = false; c.hover = null; XR.on = false; GL.world.updateMatrixWorld(true);
      // an object's ghost: a copy of its model (v131: opaque light grey, writing depth; its clip off: a model its clip moves
      // has its box's edges, below); a big one only its outline box; an empty's cross; a sound's speaker (its own path);
      // none of them see-through
      const bx0 = { anim: STU.items.get('box001').rec.anim, clip: STU.items.get('box001').rec.clip };
      setRec('box001', { motion: { kind: 'orbit', speed: 15, amount: 0.5 }, anim: 'off' }); select('box001'); M.at('box001', 1);
      const nm = (() => { let n = 0; STU.items.get('box001').model.o.traverse(x => { if (x.isMesh && x.visible) n++; }); return n; })();
      g = STUDIO.ghost('box001');
      if (!g || !g.shown || g.outline || g.parts !== nm || g.faces !== nm || g.see || !g.depth || g.col !== GHOST.col) o.push('an object\\'s ghost (its model\\'s ' + nm + ' meshes, opaque light grey, writing depth): ' + JSON.stringify(g));
      GHOST.tris = 1; ghostDrop('box001'); M.at('box001', 1); g = STUDIO.ghost('box001'); GHOST.tris = 100000; ghostDrop('box001'); M.at('box001', 1);
      if (!g || !g.outline || g.see) o.push('a big model\\'s ghost is not its opaque outline box: ' + JSON.stringify(g));
      setRec('emp001', { motion: { kind: 'orbit', speed: 15, amount: 0.5 } }); select('emp001'); M.at('emp001', 1); g = STUDIO.ghost('emp001');
      if (!g || !g.shown || g.parts !== 2 || g.see || !(STUDIO.ghost('box001') || {}).shown) o.push('an empty\\'s ghost (its cross and dot), the box\\'s kept while it moves: ' + JSON.stringify([g, STUDIO.ghost('box001')]));
      putItem('sgh001', 's', norm('s', { name: 'Walker', file: 'tone.wav', p: [1, 1.2, -1], path: { k: [[0, 0, 0, 0, 0, 0, 0, 1], [2, 1, 0, 0, 0, 0, 0, 1]] } })); select('sgh001'); M.at('sgh001', 1); g = STUDIO.ghost('sgh001');
      if (!g || !g.shown || g.parts !== 2 || g.see || !g.depth) o.push('a sound\\'s ghost (its speaker): ' + JSON.stringify(g));
      removeItem('sgh001'); setRec('emp001', { motion: undefined });
      select(''); M.at('box001', 1);
      if (!(STUDIO.ghost('box001') || {}).shown) o.push('deselected while editing, the moving box lost its ghost');
      setRec('box001', { motion: undefined, anim: 'off' }); M.at('box001', 1);
      if (STUDIO.ghost('box001')) o.push('its motion gone and its clip off (at rest), its ghost stayed');
      // (v125: a model its own clip moves has its ghost while editing, where it is placed, though its place stays)
      { const E = STU.items.get('box001').E, cl = E && E.clips[0] ? E.clips[0].name : '';
        if (cl) { setRec('box001', { anim: 'loop', clip: cl }); M.at('box001', 1); M.at('box001', 1.3);
          const gc = STUDIO.ghost('box001');
          if (!gc || !gc.shown || !same(gc.at, STU.items.get('box001').holder.matrix.toArray(), 1e-6)) o.push('its clip playing while editing: no ghost where it is placed: ' + JSON.stringify(gc));
          // (v131: where it is drawn, so only its box's edges, opaque lines: no faces to fight with the model's)
          else if (!gc.outline || gc.faces || gc.see) o.push('its clip playing while editing: its ghost is not its opaque outline box: ' + JSON.stringify(gc));
          // selected, it keeps it (its holder stays at its placed pose, so it is never far): the page's arrows on its holder,
          // where the ghost stands (tcTarget), and still after a moment of its clip
          select('box001'); M.at('box001', 1.6); M.at('box001', 1.9);
          const bh = STU.items.get('box001').holder, gs = STUDIO.ghost('box001');
          if (!gs || !gs.shown || !same(gs.at, bh.matrix.toArray(), 1e-6)) o.push('selected with its clip playing, its ghost went: ' + JSON.stringify(gs));
          if (GL.tc && (GL.tc.object !== bh || tcTarget(STU.items.get('box001')) !== bh)) o.push('selected with its clip playing, the arrows are not on its holder (its ghost)');
          // (v129: its ghost built again while its clip stands still: the model keeps its frame. The mixer writes no value
          // it wrote already, so putting the frame back by mixer.update(0) left it in its rest pose)
          { const bi = STU.items.get('box001'), enc = list => list.map(a => a.map(v => +v.toFixed(5)).join()).join('|');
            const pose = () => enc(bi.model.rest.map(([n]) => n.position.toArray().concat(n.quaternion.toArray()))), rest0 = enc(bi.model.rest.map(([, p, q]) => p.toArray().concat(q.toArray())));
            M.at('box001', 0.6); M.at('box001', 0.6); const p0 = pose();
            ghostDrop('box001'); M.at('box001', 0.6);
            if (p0 === rest0 || pose() !== p0 || !(STUDIO.ghost('box001') || {}).shown) o.push('its ghost built again with its clip standing still: the model left its frame for its rest pose: ' + JSON.stringify({ posed: p0 !== rest0, kept: pose() === p0, ghost: STUDIO.ghost('box001') })); }
          select(''); M.at('box001', 1);
          }
        else o.push('the box has no clip to check its ghost with'); }
      setRec('box001', { anim: 'off' }); M.at('box001', 1);
      setEdit(false); M.at('mot001', 1);
      if (GH.size) o.push('editing off, a ghost stayed: ' + [...GH.keys()]);
      setEdit(true); setRec('box001', bx0); M.at('box001', 1);
      return o;
    })()`);
    // Pause: the Scene pane's switch, a card's and P; everything at its placed pose, the box's clip held, nothing written
    await ss(`(setRec('box001', { motion: { kind: 'spin', speed: 30 } }), setRec('mot001', { motion: { kind: 'bob', speed: 15, amount: 1 } }), select(''), X.tab = 'scene', renderPanes(), window.__mo.at('box001', 1), window.__ps0 = JSON.stringify(collabState()), 0)`);
    await mp.click('#pane-scene [data-id="pause"]');
    const pz = await ss(`(() => {
      const M = window.__mo, o = [], b = STU.items.get('box001'), t1 = (M.at('box001', 2), b.action.time), t2 = (M.at('box001', 2.7), b.action.time);
      if (!MPAUSE.on || STUDIO.pose('box001').moving || STUDIO.pose('mot001').moving || !STUDIO.pose('box001').rests) o.push('paused, something moved');
      if (Math.abs(t1 - t2) > 1e-9) o.push('paused, the box\\'s clip went on: ' + [t1, t2]);
      if (!/Motions: paused/.test(document.querySelector('#pane-scene').textContent)) o.push('the Scene pane does not say paused');
      if (JSON.stringify(collabState()) !== window.__ps0) o.push('Pause wrote to the room');
      return o;
    })()`);
    await ss(`(select('mot001'), X.tab = 'item', renderPanes(), 0)`);
    await mp.click('#pane-item [data-id="mpause"]');
    const pz2 = await ss(`[MPAUSE.on, (window.__mo.at('mot001', 1), STUDIO.pose('mot001').moving), GL.tc.object === TCP]`);
    if (pz2[0] || !pz2[1] || !pz2[2]) pz.push('the card\'s switch did not play them again: ' + JSON.stringify(pz2));
    await mp.keyboard.press('p');
    const pz3 = await ss(`[MPAUSE.on, (window.__mo.at('mot001', 1), STUDIO.pose('mot001').moving), GL.tc.object === STU.items.get('mot001').holder]`);
    if (!pz3[0] || pz3[1] || !pz3[2]) pz.push('P did not pause them (the arrows back on the item): ' + JSON.stringify(pz3));
    const pz4 = await ss(`(setEdit(false), window.__mo.at('mot001', 1), setEdit(true), [MPAUSE.on, STUDIO.pose('mot001').moving, JSON.stringify(collabState()).length > 0])`);
    if (pz4[0] || !pz4[1]) pz.push('editing off did not play them again: ' + JSON.stringify(pz4));
    out.push(...pz);
    // Start again (a motion that starts when shown): its 'shown' clock from now; nothing recorded
    const sa = await ss(`(() => {
      setRec('mot001', { motion: { kind: 'bob', speed: 15, amount: 1, start: 'shown' } }); select('mot001'); X.tab = 'item'; renderPanes();
      const it = STU.items.get('mot001'), u = UNDO.length; it.shownAt = performance.now() - 9000;
      const b = document.querySelector('#pane-item [data-id="restart"]'); if (b) b.click();
      return [!!b, performance.now() - it.shownAt < 1500, UNDO.length === u];
    })()`);
    if (!sa.every(Boolean)) out.push('Start again on a motion that starts when shown: ' + JSON.stringify(sa));
    // a cut-out on the spinning box and a sound following the orbiting empty, selected: what they are on rests (they have no
    // ghost of their own), so their arrows are on them where they are drawn, and a drag moves them from there without a jump
    const ar = await ss(`(() => {
      const M = window.__mo, V = M.V, o = [], J = a => JSON.stringify(a), at = H => { H.updateWorldMatrix(true, false); return V().setFromMatrixPosition(H.matrixWorld); };
      setRec('mot001', { motion: undefined }); setRec('box001', { anim: 'off', motion: { kind: 'spin', speed: 15 } }); setRec('emp001', { motion: { kind: 'orbit', speed: 15, amount: 0.5 } });
      select(''); M.at('box001', 1);
      if (!STUDIO.pose('box001').moving || !STUDIO.pose('emp001').moving) o.push('not moving before the cut-out or the sound was selected');
      tcSetMode('translate');
      for (const [id, on] of [['cut001', 'box001'], ['sfl001', 'emp001']]) {
        const it = STU.items.get(id);
        select(id); M.at(on, 1); M.at(on, 1.7);
        const P = STUDIO.pose(on), a0 = at(it.holder);
        if (P.moving || !P.rests) o.push(id + ' selected: what it is on did not rest: ' + J(P));
        if (GL.tc.object !== it.holder || !it.holder.matrixAutoUpdate || STUDIO.ghost(id) || STUDIO.ghost(on)) o.push(id + ' selected: its arrows not on it where it is drawn: ' + J([GL.tc.object && GL.tc.object.userData.id, GL.tc.object === TCP, it.holder.matrixAutoUpdate, STUDIO.ghost(id), STUDIO.ghost(on)]));
        const u0 = UNDO.length;
        GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }); M.at(on, 2.2);
        const a1 = at(it.holder);
        it.holder.position.x += 0.1; GL.tc.dispatchEvent({ type: 'objectChange' }); M.at(on, 2.6);
        const a2 = at(it.holder);
        GL.tc.dispatchEvent({ type: 'dragging-changed', value: false }); M.at(on, 3);
        const a3 = at(it.holder);
        // (let go, at most the record's rounding to the mm away)
        if (a1.distanceTo(a0) > 1e-6 || a2.distanceTo(a0.clone().add(V(0.1, 0, 0))) > 1e-6 || a3.distanceTo(a2) > 0.0015 || UNDO.length !== u0 + 1) o.push(id + ' dragged, it jumped: ' + J([a0, a1, a2, a3, UNDO.length - u0]));
        if (UNDO.length > u0) undo();
      }
      select(''); M.at('box001', 1);
      if (!STUDIO.pose('box001').moving || !STUDIO.pose('emp001').moving) o.push('deselected, they did not move again');
      setRec('emp001', { motion: undefined }); setRec('box001', { anim: 'loop', motion: undefined }); select('');
      return o;
    })()`);
    out.push(...ar);
    // a cut-out where a click met the box as it was drawn then (spinning), in its own frame, whatever it does since
    const cu = await ss(`(() => {
      const M = window.__mo, V = M.V, o = [], b = STU.items.get('box001');
      setRec('box001', { anim: 'off', motion: { kind: 'spin', speed: 15 } }); select(''); M.at('box001', 1);   // (a quarter turn about its middle)
      GL.world.updateMatrixWorld(true);
      const mid = M.m(b).applyMatrix4(b.holder.matrixWorld), from = mid.clone().add(V(0.06, 0.03, 3)), rc = new THREE.Raycaster(from, V(0, 0, -1));
      const hs = modelHits(b.model.o, rc).filter(x => x.object.isMesh && x.object.visible);
      if (!hs.length) return ['the ray missed the drawn box'];
      const L = b.holder.worldToLocal(hs[0].point.clone()).multiplyScalar(b.rec.s);   // (in its own frame, turned but not scaled)
      pressItem('box001', rc.ray);
      M.at('box001', 1.6);   // (it spins on before Cut out a part is pressed)
      const n0 = [...STU.items.values()].filter(x => x.kind === 'x').length;
      itemAct('cut', null, 'box001');
      const x = [...STU.items.values()].filter(y => y.kind === 'x' && y.rec.on === 'box001').pop();
      if (!x || [...STU.items.values()].filter(y => y.kind === 'x').length !== n0 + 1) return ['no cut-out made'];
      const d = V(...x.rec.p).distanceTo(L);
      if (d > 0.001) o.push('the cut-out is not where the click met the moving box: ' + (d * 1000).toFixed(1) + ' mm off');
      undo(); setRec('box001', { anim: 'loop', motion: undefined }); setRec('mot001', { motion: undefined }); select('');
      return o;
    })()`);
    out.push(...cu);
    bad(out);
  });
  await step('studio motions: the state and layout.json carry a motion and give it back; a record without one as before; bad values refused, out of range held', async () => {
    const r = await ss(`(() => {
      const J = x => JSON.stringify(x), out = [];
      setRec('mot001', { motion: { kind: 'orbit', speed: -4.5, amount: 0.75, axis: 'z', start: 'shown' } }); setRec('box001', { motion: { kind: 'spin' } }); setRec('emp001', { motion: { kind: 'bob', amount: 0.05 } });
      const s = collabState(), a = J(s); collabApply(JSON.parse(a));
      if (J(collabState()) !== a || J(s['p.mot001'].motion) !== '{"kind":"orbit","speed":-4.5,"amount":0.75,"axis":"z","start":"shown"}' || J(s['o.box001'].motion) !== '{"kind":"spin","speed":6,"amount":0,"axis":"y","start":"always"}') out.push('the state: ' + J([s['p.mot001'], s['o.box001']]));
      const L = layoutOut(), back = readLayout(JSON.parse(J(L)));
      const got = id => J(back.items.find(x => x.id === id).rec.motion);
      if (back.bad || got('mot001') !== J(s['p.mot001'].motion) || got('emp001') !== '{"kind":"bob","speed":15,"amount":0.05,"axis":"y","start":"always"}' || 'motion' in L.objects.find(o => o.id === 'fig001')) out.push('layout.json: ' + J([back.bad, got('mot001'), got('emp001')]));
      const N = (k, m) => norm(k, Object.assign(k === 'o' ? { file: 'box.glb' } : {}, { p: [0, 0, 0], motion: m }));
      const res = [N('o', null) && !('motion' in N('o', null)), N('p', { kind: 'twirl' }), N('e', { kind: 'bob', speed: 'fast' }), N('o', { kind: 'bob', axis: 'w' }), N('p', { kind: 'spin', start: 'later' }), N('e', 'spin'),
        J(N('o', { kind: 'bob', amount: 99, speed: 0 }).motion), J(N('p', { kind: 'pulse', amount: -1, speed: -700 }).motion), J(N('e', { kind: 'wobble', amount: 12.345, speed: 7.777 }).motion), J(N('o', { kind: 'spin', amount: 5 }).motion), norm('c', { p: [0, 0, 0], motion: { kind: 'spin' } }).motion];
      const want = [true, null, null, null, null, null, '{"kind":"bob","speed":0.1,"amount":10,"axis":"y","start":"always"}', '{"kind":"pulse","speed":-600,"amount":0,"axis":"y","start":"always"}', '{"kind":"wobble","speed":7.78,"amount":12.3,"axis":"y","start":"always"}', '{"kind":"spin","speed":6,"amount":0,"axis":"y","start":"always"}', undefined];
      if (J(res) !== J(want)) out.push('norm\\'s rules: ' + J(res));
      const bl = readLayout({ studio: 1, shapes: [{ id: 'bbb222', p: [0, 0, 0], motion: { kind: 'spin' } }, { id: 'bbb333', p: [0, 0, 0], motion: { kind: 'jump' } }] });
      if (bl.bad !== 1 || bl.items.length !== 1) out.push('a bad motion in a layout: ' + J(bl));
      return out;
    })()`);
    bad(r);
    await mp.close(); await mp2.close();
  });
});
// The studio's recorded paths (tools/studio/SPEC.md, "Recorded paths"), on a page of its own at the test scene, with a
// shape, an empty and two sounds put in for these steps: a recording made by a pretend headset's grip (Record its movement
// armed, a grip on nothing; the hand moving and turning, the sticks turning and pushing; the recorder's clock the test's):
// its keys simplified, the pose at every sample's time within 5 mm and 1 degree of what was recorded, one Undo step, its
// place kept, playing at once; loop, once and back and forth at chosen times, its speed, When shown, a motion on top,
// moving or turning the item moving or turning its path, what follows it coming along; the refusals (too short, still,
// more than 600 keys, the scene's 6,000, the shared state's 224 KB, 120 s kept, a lock, a following sound, a group); a page's
// recording through the arrows and its card's buttons (one Undo step), the cards' rows on page and headset; the state and
// layout.json round trip, norm's rules, the scene's 6,000 in a layout and from the room, a GLB switch turning its keys
block('studio paths', async () => {
  const rp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  rp.on('pageerror', e => errors.push('studio paths: ' + (e.stack || e.message)));
  rp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio paths: ' + m.text()); });
  const ss = s => rp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => rp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio paths: ' + b)); };
  // (in the page: the items these steps need; a pretend right hand and left hand; an item drawn at a scene clock T (and
  // now); a pose's middle (an object's model's box's middle); the recorder's clock, the test's own)
  const PUT = `(putItem('pth001', 'p', norm('p', { name: 'Runner', shape: 'cube', p: [2, 0.5, -1], q: [0, 0.3827, 0, 0.9239], size: [0.4, 0.6, 0.2] })),
    putItem('pemp01', 'e', norm('e', { name: 'Spot', p: [0, 1.2, -1] })),
    putItem('psnd01', 's', norm('s', { name: 'Hum', file: 'tone.wav', p: [0, 1.4, -1], on: 'pth001', o: [0, 0.5, 0] })),
    putItem('psnd02', 's', norm('s', { name: 'Buzz', file: 'tone.wav', p: [-1, 1.4, -1] })), 0)`;
  const HELP = `window.__pa = window.__pa || {
    V: (...a) => new THREE.Vector3(...a), Q: (...a) => new THREE.Quaternion(...a),
    at: (id, T, now) => { const sc = sceneClock; sceneClock = () => T; try { itemsStep(0, now === undefined ? performance.now() : now); } finally { sceneClock = sc; } const H = STU.items.get(id).holder; return H.matrixAutoUpdate ? new THREE.Matrix4().compose(H.position, H.quaternion, H.scale) : H.matrix.clone(); },
    dec: m => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); return { p, q, s }; },
    mid: (it, p, q, s) => (it.kind === 'o' && it.model ? it.proxy.position.clone().multiply(s).applyQuaternion(q).add(p) : p.clone()),
    hands: () => {
      XR.on = true; XR.clear = true; XR.free = true; GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity(); GL.world.position.set(0, 0, 0); GL.world.quaternion.identity(); GL.world.updateMatrixWorld(true);
      const [a, b] = XR.ctrls, put = (c, p, q, hand, axes) => { c.src = { targetRayMode: 'tracked-pointer', handedness: hand, gamepad: { axes: axes || [0, 0, 0, 0], buttons: [] } }; c.g.visible = true; c.g.matrix.compose(p, q || new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); };
      return { a, b, put };
    },
    off: () => { for (const c of XR.ctrls) { c.src = null; c.g.visible = false; c.hover = null; c.grab = null; } XR.on = false; XR.rec = ''; },
    T: 1000, clock: () => { recClock = () => window.__pa.T; },
    // a recording by the pretend right hand: armed, a grip on nothing (the hand 0.7 m from it), n frames of 1/30 s (move(i, H,
    // w) sets the hands and sticks, w where the item stood), let go
    record: (id, n, move) => {
      const P = window.__pa, H = P.hands(); P.clock();
      select(id); itemAct('recArm');
      const armed = XR.rec === id, w = STU.items.get(id).holder.getWorldPosition(P.V());
      H.a.hover = null; H.put(H.a, w.clone().add(P.V(0.3, 0.2, 0.6)), null, 'right'); H.put(H.b, w.clone().add(P.V(-0.4, 0, 0.5)), null, 'left');
      xrGrab(H.a, true);
      const began = !!(REC && REC.id === id && REC.by === 'xr');
      for (let i = 1; i <= n && H.a.grab; i++) { P.T += 1000 / 30; move(i, H, w); carry(H.a, 1 / 30); }
      const held = !!H.a.grab;
      xrGrab(H.a, false);
      return { armed, began, held };
    },
  }`;
  await step('studio paths: a recording by a pretend headset\'s grip (Record its movement armed, a grip on nothing; the hand moving and turning, the left stick turning and the right pushing): simplified keys, the pose at every sample\'s time (between keys too) within 5 mm and 1 degree, one Undo step, its place kept, playing at once and on while selected', async () => {
    await rp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await rp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { bad(['the test scene did not load']); return; }
    await ss(`(${HELP}, ${PUT}, setEdit(true), select(''), 0)`);
    const r = await ss(`(() => {
      const P = window.__pa, out = [], it = STU.items.get('box001'), rec0 = JSON.stringify(it.rec), u0 = UNDO.length;
      const res = P.record('box001', 90, (i, H, w) => {
        const s = i / 30, q = P.Q().setFromEuler(new THREE.Euler(0.3 * Math.sin(2 * s), 0.5 * s, 0));
        H.put(H.a, w.clone().add(P.V(0.3 + 0.4 * Math.sin(1.7 * s), 0.2 + 0.2 * s, 0.6 - 0.3 * s)), q, 'right', i > 30 && i <= 50 ? [0, 0, 0, -0.8] : [0, 0, 0, 0]);
        H.put(H.b, w.clone().add(P.V(-0.4, 0, 0.5)), null, 'left', i > 55 && i <= 75 ? [0, 0, 0.7, 0] : [0, 0, 0, 0]);
      });
      if (!res.armed || !res.began || !res.held) out.push('the recording did not run: ' + JSON.stringify(res));
      const Pth = it.rec.path, S = RECLAST && RECLAST.S;
      if (!Pth || !S) return out.concat('no path written: ' + JSON.stringify(REC_NOTE));
      if (!(S.length >= 88 && Pth.k.length >= 3 && Pth.k.length < S.length / 2)) out.push('not simplified: ' + Pth.k.length + ' keys from ' + S.length + ' samples');
      if (Pth.k[0][0] !== 0 || Math.abs(Pth.k[Pth.k.length - 1][0] - 3) > 0.002 || Pth.play !== 'loop' || Pth.start !== 'always' || Pth.speed !== 1) out.push('the path: ' + JSON.stringify([Pth.k[0], Pth.k[Pth.k.length - 1], Pth.play, Pth.start, Pth.speed]));
      if (JSON.stringify(Object.assign({}, it.rec, { path: undefined })) !== rec0) out.push('its place changed: ' + JSON.stringify(it.rec.p));
      if (UNDO.length !== u0 + 1) out.push('not one Undo step: ' + (UNDO.length - u0));
      // every sample: where the path puts it (its placed pose, then the key between) against where it was
      const p0 = P.V(...it.rec.p), q0 = P.Q(...it.rec.q), s0 = P.V(it.rec.s, it.rec.s, it.rec.s), d = P.V(), q = P.Q();
      let far = 0, turn = 0, between = 0;
      for (const sm of S) {
        pathAt(Pth, sm[0], d, q);
        const pp = d.clone().applyQuaternion(q0).add(p0), pq = q0.clone().multiply(q), wp = P.V(sm[1], sm[2], sm[3]), wq = P.Q(sm[4], sm[5], sm[6], sm[7]);
        far = Math.max(far, P.mid(it, pp, pq, s0).distanceTo(P.mid(it, wp, wq, s0))); turn = Math.max(turn, pq.angleTo(wq));
        if (!Pth.k.some(k => Math.abs(k[0] - sm[0]) < 0.0006)) between++;
      }
      if (!(far <= 0.005) || !(turn <= Math.PI / 180) || between < 20) out.push('the path strays from the samples: ' + [far, turn * 180 / Math.PI, between]);
      // it moved: the hand's turn, the right stick's push and the left stick's turn are in it (its last key far from its first)
      const L = Pth.k[Pth.k.length - 1], lq = P.Q(L[4], L[5], L[6], L[7]);
      if (!(Math.hypot(L[1], L[2], L[3]) > 0.3) || !(lq.angleTo(P.Q()) > 1)) out.push('the movement is not in it: ' + JSON.stringify(L));
      // playing at once, though selected: drawn at a scene time between keys as the sample there
      const i = Math.floor(S.length * 0.6), sm = S[i], M = P.dec(P.at('box001', sm[0]));
      if (STU.sel !== 'box001' || !STUDIO.pose('box001').moving || STUDIO.pose('box001').rests) out.push('not playing at once: ' + JSON.stringify([STU.sel, STUDIO.pose('box001')]));
      const dm = P.mid(it, M.p, M.q, M.s).distanceTo(P.mid(it, P.V(sm[1], sm[2], sm[3]), P.Q(sm[4], sm[5], sm[6], sm[7]), s0));
      if (!(dm <= 0.005)) out.push('drawn at ' + sm[0] + ' s ' + (dm * 1000).toFixed(2) + ' mm from what was recorded');
      if (!/^Recorded 3\\.0 s in \\d+ keys/.test(REC_NOTE.text)) out.push('its note: ' + REC_NOTE.text);
      // selected again: it plays on
      select(''); select('box001'); P.at('box001', 1);
      if (!STUDIO.pose('box001').moving) out.push('selected again, it rested');
      undo();
      if ('path' in it.rec || JSON.stringify(it.rec) !== rec0) out.push('Undo did not take the recording back');
      P.off(); select('');
      return out;
    })()`);
    bad(r);
  });
  await step('studio paths: loop, once and back and forth at chosen times, its speed, When shown; a motion on top; moving or turning the item moves or turns its whole path; a sound following it, the box\'s cut-out and a sound\'s own path come along; a following sound\'s own path waits', async () => {
    const r = await ss(`(() => {
      const P = window.__pa, out = [], V = P.V, it = STU.items.get('pth001'), near = (a, b, e) => a.distanceTo(b) <= (e || 2e-4);   // (0.2 mm: a record's turn is a hair off unit length)
      const K = [[0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 1], [2, 1, 1, 0, 0, 0.7071, 0, 0.7071]];
      const want = (s, it2) => { const r = (it2 || it).rec, d = V(), q = P.Q(); pathAt(normPath({ k: K }), s, d, q); const Q0 = P.Q(...r.q).normalize(); return { p: d.applyQuaternion(Q0).add(V(...r.p)), q: Q0.multiply(q) }; };
      const check = (what, T, s, now) => { const M = P.dec(P.at('pth001', T, now)), w = want(s); if (!near(M.p, w.p) || M.q.angleTo(w.q) > 3e-4) out.push(what + ': at ' + T + ' s drawn ' + M.p.toArray().map(v => v.toFixed(4)) + ', wanted ' + w.p.toArray().map(v => v.toFixed(4))); };
      setRec('pth001', { path: { k: K } });
      check('loop', 0.5, 0.5); check('loop', 2.5, 0.5); check('loop', 3.25, 1.25);
      setRec('pth001', { path: { k: K, play: 'once' } }); check('once', 1.5, 1.5); check('once', 2.5, 2); check('once', 7, 2);
      setRec('pth001', { path: { k: K, play: 'bounce' } }); check('back and forth', 2.5, 1.5); check('back and forth', 4.5, 0.5); check('back and forth', 3.75, 0.25);
      setRec('pth001', { path: { k: K, speed: 2 } }); check('loop at ×2', 0.75, 1.5); check('loop at ×2', 1.25, 0.5);
      // when shown: from its showing (a cube shows it)
      const c = STU.items.get('cube01');
      setRec('cube01', { show: c.rec.show.concat('pth001') }); setRec('pth001', { path: { k: K, start: 'shown' } });
      shownFor(null); shownFor([0, 1, 0]);
      const t0 = it.shownAt;
      check('when shown', 999, 1.5, t0 + 1500); check('when shown', 999, 0.25, t0 + 2250);
      shownFor(null); STU.head = null; setRec('cube01', { show: c.rec.show.filter(x => x !== 'pth001') });
      // a motion on top: a bob of 0.3 m about y over the path
      setRec('pth001', { path: { k: K }, motion: { kind: 'bob', speed: 15, amount: 0.3 } });
      { const M = P.dec(P.at('pth001', 0.5)), w = want(0.5).p.add(V(0, 0.3 * Math.sin(2 * Math.PI * 15 / 60 * 0.5), 0)); if (!near(M.p, w)) out.push('a motion on top: ' + M.p.toArray() + ' ' + w.toArray()); }
      setRec('pth001', { motion: undefined });
      // moved: its whole path moves; turned (Turn 90°, one Undo step): its whole path turns
      const w0 = P.dec(P.at('pth001', 1.5)).p;
      setRec('pth001', { p: [2.5, 0.5, -1.2] });
      { const M = P.dec(P.at('pth001', 1.5)); if (!near(M.p, w0.clone().add(V(0.5, 0, -0.2)))) out.push('moved, its path did not move with it'); }
      const u0 = UNDO.length; itemAct('turn', null, 'pth001');
      { const M = P.dec(P.at('pth001', 1.5)), w = want(1.5); if (UNDO.length !== u0 + 1 || !near(M.p, w.p) || M.q.angleTo(w.q) > 3e-4 || near(M.p, w0.clone().add(V(0.5, 0, -0.2)), 0.1)) out.push('turned, its path did not turn with it: ' + M.p.toArray() + ' wanted ' + w.p.toArray()); }
      undo(); setRec('pth001', { p: [2, 0.5, -1] });
      // a sound following it goes with it (its offset on the drawn shape)
      { P.at('pth001', 1.5); const f = STUDIO.follow('psnd01'); if (!f || f.d > 1e-5 || !near(STU.items.get('psnd01').holder.position, P.dec(STU.items.get('pth001').holder.matrix).p.add(V(0, 0.5, 0).applyQuaternion(P.dec(STU.items.get('pth001').holder.matrix).q)), 1e-5)) out.push('the following sound did not go with it: ' + JSON.stringify(f)); }
      // a sound's own path (it only moves; its turn unused), and its emitter's place with it
      setRec('psnd02', { path: { k: [[0, 0, 0, 0, 0, 0, 0, 1], [2, 0, 0, -2, 0, 0.7071, 0, 0.7071]] } });
      { const M = P.at('psnd02', 1), w = STU.items.get('psnd02').holder.getWorldPosition(V()), g = GL.items.localToWorld(V(-1, 1.4, -2)); if (!near(P.dec(M).p, V(-1, 1.4, -2)) || P.dec(M).q.angleTo(P.Q()) > 1e-6 || !near(w, g, 1e-5)) out.push('a sound\\'s own path: ' + P.dec(M).p.toArray()); }
      // a following sound's own path waits (it follows the shape)
      setRec('psnd01', { path: { k: K } });
      { P.at('pth001', 1.5); const f = STUDIO.follow('psnd01'); if (!f || f.d > 1e-5 || pathOf(STU.items.get('psnd01'))) out.push('a following sound played its own path'); }
      setRec('psnd01', { path: undefined }); setRec('psnd02', { path: undefined });
      // the box with a path: its cut-out comes along (the box's change on its own placed pose)
      putItem('pcut01', 'x', norm('x', { name: 'Notch', on: 'box001', p: [0.1, 0.1, 0.25], size: [0.2, 0.2, 0.2] }));
      setRec('box001', { path: { k: K } });
      { const B = P.at('box001', 1.5), b = STU.items.get('box001').holder, D = B.clone().multiply(new THREE.Matrix4().compose(b.position, b.quaternion, b.scale).invert()), x = STU.items.get('pcut01').holder;
        const want2 = new THREE.Matrix4().compose(x.position, x.quaternion, x.scale).premultiply(D);
        if (x.matrixAutoUpdate || x.matrix.elements.some((v, i) => Math.abs(v - want2.elements[i]) > 1e-6)) out.push('the cut-out did not come along with the box'); }
      setRec('box001', { path: undefined }); removeItem('pcut01'); setRec('pth001', { path: undefined });
      P.at('pth001', 0);
      if (!it.holder.matrixAutoUpdate) out.push('with no path it was still drawn moving');
      return out;
    })()`);
    bad(r);
  });
  await step('studio paths: refused in words (too short, not moved, more than 600 keys, the scene\'s 6,000, a shared state past 224 KB, a locked item, a sound that follows something, a group); 120 s stops it and keeps it', async () => {
    const r = await ss(`(() => {
      const P = window.__pa, out = [], it = STU.items.get('pth001'), rec0 = JSON.stringify(it.rec), u0 = UNDO.length, V = P.V;
      const run = (n, move) => { REC_NOTE.text = ''; const res = P.record('pth001', n, move || (() => {})); return { res, path: 'path' in it.rec, note: REC_NOTE.text }; };
      let x = run(0);
      if (x.path || !/Too short/.test(x.note)) out.push('too short: ' + JSON.stringify(x));
      x = run(20);
      if (x.path || !/did not move/.test(x.note)) out.push('still: ' + JSON.stringify(x));
      // a jittery movement: more than 600 keys once simplified
      x = run(700, (i, H, w) => H.put(H.a, w.clone().add(V(0.3 + (i % 2 ? 0.02 : -0.02), 0.2 + i * 0.0005, 0.6)), null, 'right'));
      if (x.path || !/needs \\d[\\d,]* keys: a path holds 600 at most/.test(x.note)) out.push('more than 600 keys: ' + JSON.stringify(x));
      // the scene's 6,000: ten empties of 599 keys each
      const big = Array.from({ length: 599 }, (_, i) => [i * 0.1, 0, 0, i * 0.001, 0, 0, 0, 1]);
      for (let j = 0; j < 10; j++) putItem('pfull' + j, 'e', norm('e', { name: 'Full ' + j, p: [j, 2, 3], path: { k: big } }));
      const glide = (i, H, w) => H.put(H.a, w.clone().add(V(0.3 + i * 0.01, 0.2 + 0.2 * Math.sin(i / 5), 0.6)), null, 'right');
      x = run(60, glide);
      if (x.path || !/would hold [\\d,]+ keys: 6,000 at most/.test(x.note)) out.push('the scene\\'s 6,000: ' + JSON.stringify(x));
      // (nor is a copy of a path made past them: Duplicate refused, said; a group's Duplicate too)
      const nd = duplicateItem('pfull0'), nn = REC_NOTE.text;
      putItem('pgrp02', 'g', norm('g', { name: 'Two full', items: ['pfull1', 'pfull2'] }));
      if (nd || !/No room for the copy's recorded path/.test(nn) || !/No room for the copy's recorded path/.test(groupDupWhy(STU.items.get('pgrp02'))) || duplicateGroup(STU.items.get('pgrp02'))) out.push('a copy past the scene\\'s 6,000: ' + JSON.stringify([nd, nn]));
      removeItem('pgrp02');
      for (let j = 0; j < 10; j++) removeItem('pfull' + j);
      // a shared state past 224 KB (its limit lowered for the test)
      const was = PATH_MAX.state; PATH_MAX.state = JSON.stringify(collabState()).length + 100;
      x = run(60, glide);
      PATH_MAX.state = was;
      if (x.path || !/KB to share in a room/.test(x.note)) out.push('the shared state: ' + JSON.stringify(x));
      if (JSON.stringify(it.rec) !== rec0 || UNDO.length !== u0) out.push('a refused recording changed something: ' + (UNDO.length - u0));
      // 120 s: it stops by itself and is kept (its hand let go)
      x = run(3700, (i, H, w) => H.put(H.a, w.clone().add(V(0.32 + i * 0.0003, 0.2 + 0.2 * Math.sin(i / 300), 0.6)), null, 'right'));   // (2 cm off at once: no still start to cut)
      // (its slow drift's last centimetre, within 1 cm of where it ended, is cut as a still end: it loops)
      if (!x.path || x.res.held || !(it.rec.path.k[it.rec.path.k.length - 1][0] <= 120) || !(it.rec.path.k[it.rec.path.k.length - 1][0] > 119.4) || !/stopped at 120 s/.test(x.note)) out.push('120 s: ' + JSON.stringify([x.path, x.res, x.note, it.rec.path && it.rec.path.k.slice(-1)]));
      undo();
      // locked in place: Record its movement refused (and a page's Record); a sound that follows something; a group
      setRec('pth001', { locked: true }); select('pth001'); XR.on = true; itemAct('recArm'); XR.on = false;
      const lk = XR.rec; itemAct('rec');
      if (lk || REC || !STU.lockSaid || STU.lockSaid.id !== 'pth001') out.push('a locked item was armed or recorded');
      setRec('pth001', { locked: undefined });
      XR.on = true; select('psnd01'); itemAct('recArm'); XR.on = false;
      if (XR.rec || !/Stop following to record/.test(REC_NOTE.text)) out.push('a following sound: ' + REC_NOTE.text);
      putItem('pgrp01', 'g', norm('g', { name: 'Pair', items: ['pth001', 'pemp01'] }));
      if (!/A group has no recorded path/.test(recWhy(STU.items.get('pgrp01')))) out.push('a group: ' + recWhy(STU.items.get('pgrp01')));
      select('pgrp01'); X.tab = 'item'; renderPanes();
      if (!/A group has no recorded path/.test(document.querySelector('#pane-item').textContent)) out.push('the group\\'s card does not say it has none');
      removeItem('pgrp01'); select(''); P.off();
      while (UNDO.length > u0) undo();
      return out;
    })()`);
    bad(r);
  });
  await step('studio paths: a page\'s recording through the arrows (Record on the card, the Move arrows dragged, Turn 90° on its card, Stop), with its real timing, its still end cut, one Undo step, its place as it was, no sizing meanwhile, playing at once with its arrows on its ghost; the cards\' rows (page and headset), one Undo step each, Start again', async () => {
    const out = [];
    await ss(`(window.__pa.clock(), window.__pa.T = 5000, select('pth001'), X.tab = 'item', tcSetMode('translate'), renderPanes(), 0)`);
    const u0 = await ss('UNDO.length'), rec0 = await ss(`JSON.stringify(STU.items.get('pth001').rec)`);
    await rp.click('#pane-item [data-id="rec"]');
    const pg = await ss(`(() => {
      const P = window.__pa, it = STU.items.get('pth001'), H = it.holder, o = [], tc = GL.tc, s0 = it.rec.size.slice();
      if (!REC || REC.by !== 'page' || tc.object !== H) o.push('Record did not start with the arrows on it');
      // the Move arrows dragged 0.6 m along x over a second, then still for half a second, then Turn 90° on its card
      tc.dispatchEvent({ type: 'dragging-changed', value: true });
      for (let i = 1; i <= 30; i++) { P.T += 1000 / 30; H.position.x += 0.02; tc.dispatchEvent({ type: 'objectChange' }); recStep(); }
      tc.dispatchEvent({ type: 'dragging-changed', value: false });
      if (!REC) o.push('the end of the drag ended the recording');
      for (let i = 1; i <= 15; i++) { P.T += 1000 / 30; recStep(); }
      itemAct('psize', 2); itemAct('pgrow', '0:0.1');
      if (JSON.stringify(it.rec.size) !== JSON.stringify(s0)) o.push('sized while recording');
      tcSetMode('scale'); if (tc.mode !== 'translate') o.push('the Size arrows while recording'); tcSetMode('translate');
      itemAct('turn');
      for (let i = 1; i <= 15; i++) { P.T += 1000 / 30; recStep(); }
      X.tab = 'item'; renderPanes();
      return [o, !!document.querySelector('#pane-item [data-id="recstop"]'), /● Recording 2\\.0 s/.test(document.querySelector('#pane-item').textContent)];
    })()`);
    out.push(...pg[0]);
    if (!pg[1] || !pg[2]) out.push('the card while recording: ' + JSON.stringify(pg.slice(1)));
    await rp.click('#pane-item [data-id="recstop"]');
    const st = await ss(`(() => {
      const P = window.__pa, it = STU.items.get('pth001'), Pth = it.rec.path, o = [], V = P.V;
      if (REC || !Pth) return ['Stop did not keep it: ' + REC_NOTE.text];
      if (JSON.stringify(Object.assign({}, it.rec, { path: undefined })) !== ${JSON.stringify(rec0)}) o.push('its place is not as it was: ' + JSON.stringify(it.rec.p));
      // its real timing: 0.6 m along x by 1 s, held to 1.5 s, the quarter turn at 1.5 s, then still to 2 s: cut, as it loops
      // (it ends at the first sample after the turn, 1.533 s)
      const d = V(), q = P.Q(), Q0 = P.Q(...it.rec.q), p0 = V(...it.rec.p), atS = s => { pathAt(Pth, s, d, q); return [d.clone().applyQuaternion(Q0).add(p0), q.clone()]; };
      const [a1, b1] = atS(1), [a2, b2] = atS(1.49), [a3, b3] = atS(1.6), [a4] = atS(0.5), D = pathLen(Pth);
      if (a1.distanceTo(p0.clone().add(V(0.6, 0, 0))) > 0.005 || a2.distanceTo(a1) > 0.005 || b1.angleTo(P.Q()) > 0.02 || b2.angleTo(P.Q()) > 0.02 || Math.abs(b3.angleTo(P.Q()) - Math.PI / 2) > 0.02 || a4.distanceTo(p0.clone().add(V(0.3, 0, 0))) > 0.005 || Math.abs(D - 1.533) > 0.002)
        o.push('the path\\'s timing: ' + JSON.stringify([a1, a2, a4].map(v => v.toArray().map(x => x.toFixed(3))).concat([b2.angleTo(P.Q()), b3.angleTo(P.Q()), D])));
      // (its end far from its start: not joined, and the card says so)
      if (!REC_NOTE.join || !/^Its end is 60 cm and 90° from its start, so it jumps back each loop: record again and end at the ghost to close it\\. \\(0\\.5 s of stillness cut\\.\\)$/.test(REC_NOTE.join.text) || !REC_NOTE.join.keep) o.push('its join note: ' + JSON.stringify(REC_NOTE.join));
      itemsStep(0, performance.now());
      if (!STUDIO.pose('pth001').moving || GL.tc.object !== TCP || TCP.position.distanceTo(it.holder.position) > 1e-9) o.push('not playing at once, or its arrows not on its ghost');
      return o;
    })()`);
    out.push(...st);
    if (await ss('UNDO.length') !== u0 + 1) out.push('the page\'s recording was not one Undo step: ' + ((await ss('UNDO.length')) - u0));
    // the page's rows: Once, Back and forth, When shown, Faster, Slower, Start again, Delete recording
    const seq = [['pplay:once', '"play":"once"'], ['pplay:bounce', '"play":"bounce"'], ['pstart:shown', '"start":"shown"'], ['pspeed:+', '"speed":1.5'], ['pspeed:-', '"speed":1}'], ['pplay:loop', '"play":"loop"']];
    const u1 = await ss('UNDO.length');
    for (const [id, w] of seq) {
      await ss('renderPanes()');
      await rp.click(`#pane-item [data-id="${id}"]`);
      const got = await ss(`JSON.stringify(Object.assign({}, STU.items.get('pth001').rec.path, { k: undefined }))`);
      if (!got.includes(w)) out.push('the page\'s card ' + id + ': ' + got);
    }
    // Start again (it starts when shown): its 'shown' clock from now, drawn at its path's start then; nothing recorded
    await ss(`(STU.items.get('pth001').shownAt = performance.now() - 5000, renderPanes(), 0)`);
    const u2 = await ss('UNDO.length');
    await rp.click('#pane-item [data-id="restart"]');
    const sa = await ss(`(() => { const it = STU.items.get('pth001'), t = performance.now(), M = window.__pa.dec(window.__pa.at('pth001', 99, t)), d = new THREE.Vector3(), q = new THREE.Quaternion(); pathAt(it.rec.path, pathTime(it.rec.path, (t - it.shownAt) / 1000), d, q);
      const w = d.applyQuaternion(new THREE.Quaternion(...it.rec.q).normalize()).add(new THREE.Vector3(...it.rec.p)); return [t - it.shownAt, M.p.distanceTo(w), UNDO.length]; })()`);
    if (!(sa[0] >= 0 && sa[0] < 1500) || sa[1] > 1e-4 || sa[2] !== u2) out.push('Start again: ' + JSON.stringify([sa, u2]));
    await ss('renderPanes()'); await rp.click('#pane-item [data-id="recdel"]');
    const del = await ss(`['path' in STU.items.get('pth001').rec, UNDO.length]`);
    if (del[0] || del[1] !== u1 + seq.length + 1) out.push('Delete recording (one Undo step each): ' + JSON.stringify([del, u1]));
    await ss('undo()');
    // the headset's card: Record its movement armed and disarmed, Back and forth, Faster, Delete recording
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const find = id => { for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q) return q; } return null; };
      const press = id => { const q = find(id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } X.scroll = {}; return false; };
      select('pth001'); X.tab = 'item'; X.scroll = {}; draw();
      const r = [!find('rec'), press('recxr'), XR.rec, press('recxr'), XR.rec, press('pplay:bounce'), STU.items.get('pth001').rec.path.play, press('pspeed:+'), STU.items.get('pth001').rec.path.speed, press('recdel'), 'path' in STU.items.get('pth001').rec];
      XR.on = false; XR.rec = ''; select(''); X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    if (JSON.stringify(xr) !== JSON.stringify([true, true, 'pth001', true, '', true, 'bounce', true, 1.5, true, false])) out.push('the headset\'s rows: ' + JSON.stringify(xr));
    bad(out);
  });
  await step('studio paths: the recording\'s ghost and the loop join: a pretend headset\'s recording going 0.5 m away and back to 4 cm of its start (its ghost at the start pose all along, lit near the end with a tick and a pulse; its end snapped on, the still start and end cut, the seam smooth, the card\'s line, Keep it as recorded); one ending 40 cm away not joined; a back-and-forth one not cut or bent; a page\'s recording through the arrows ending at the ghost joined too', async () => {
    const r = await ss(`(() => {
      const P = window.__pa, out = [], V = P.V, it = STU.items.get('box001'), u0 = UNDO.length;
      const mid = (s, d, q) => (it.model ? it.proxy.position.clone().multiply(V(it.rec.s, it.rec.s, it.rec.s)) : V()).applyQuaternion(q).add(d);   // (its middle, in its placed frame)
      const at = s => { const d = V(), q = P.Q(); pathAt(it.rec.path, s, d, q); return mid(s, d, q); };
      // a recording by the pretend right hand (its haptics and the tick logged): the hand where where(i) puts it, frame by frame
      const pulses = [], ticks = [], keep = HOST.sfx && HOST.sfx.play;
      const run = (n, where, ghosts) => {
        const H = P.hands(); P.clock();
        select('box001'); itemAct('recArm');
        const w = it.holder.getWorldPosition(V()), g0 = w.clone().add(V(0.3, 0.2, 0.6));
        let i = 0;
        const put = p => { H.put(H.a, p, null, 'right'); H.a.src.gamepad.hapticActuators = [{ pulse: (s, ms) => pulses.push([s, ms, i]) }]; };
        if (HOST.sfx) HOST.sfx.play = (nm, o) => { ticks.push([nm, !!(o && o.force), i]); return null; };
        try {
          put(g0); H.b.src = null; H.b.g.visible = false; H.a.hover = null; xrGrab(H.a, true);
          for (i = 1; i <= n && H.a.grab; i++) { P.T += 1000 / 30; put(g0.clone().add(where(i))); carry(H.a, 1 / 30); itemsStep(0, performance.now()); if (ghosts) ghosts.push(STUDIO.ghost('box001')); }
          xrGrab(H.a, false);
        } finally { if (keep) HOST.sfx.play = keep; P.off(); }
      };
      // (12 frames still, a circle 0.5 m across at 2.5 s a turn, stopping 4.2 cm short of where it began, 12 frames still)
      const circ = (i, m) => { const k = Math.min(Math.max(i - 12, 0), m), th = 2 * Math.PI / 2.5 * k / 30; return V(0.25 - 0.25 * Math.cos(th), 0, -0.25 * Math.sin(th)); };
      const p0 = it.rec.p.slice(), q0 = it.rec.q.slice(), placed = new THREE.Matrix4().compose(V(...p0), P.Q(...q0), V(it.rec.s, it.rec.s, it.rec.s)).toArray(), ghosts = [];
      run(97, i => circ(i, 73), ghosts);
      const Pth = it.rec.path, S = RECLAST && RECLAST.S;
      if (!Pth || !S) return out.concat('no path: ' + REC_NOTE.text);
      // its ghost: at its start pose the whole recording, lit from where it came back within 5 cm (frame 85)
      const gOk = ghosts.length === 97 && ghosts.every(g => g && g.shown && g.at.every((v, j) => Math.abs(v - placed[j]) < 1e-9)), litAt = ghosts.findIndex(g => g && g.lit) + 1;
      if (!gOk || litAt !== 85 || !ghosts.slice(84).every(g => g.lit)) out.push('its ghost while recording: ' + JSON.stringify([ghosts.length, gOk, litAt]));
      if (!pulses.some(p => p[0] === 0.1 && p[2] === 85) || !ticks.some(t => t[0] === 'hover' && t[1] && t[2] === 85)) out.push('no pulse or tick as it lit: ' + JSON.stringify([pulses, ticks]));
      // the still start and end cut: 0.4 s each; it moves within 0.1 s and ends where it last moved (73 frames: 2.433 s)
      const D = pathLen(Pth), K = Pth.k, k0 = K[0], kL = K[K.length - 1], kq = e => P.Q(e[4], e[5], e[6], e[7]);
      if (Math.abs(D - 73 / 30) > 0.002 || at(0.1).distanceTo(at(0)) < 0.03) out.push('the still moments not cut: ' + JSON.stringify([D, at(0.1).distanceTo(at(0))]));
      // its last key is its first's pose; the seam: drawn just before its end and just after its start within 5 mm, its velocity over the last and first 0.05 s alike
      if (Math.hypot(kL[1] - k0[1], kL[2] - k0[2], kL[3] - k0[3]) > 1e-9 || kq(kL).angleTo(kq(k0)) > 1e-4) out.push('its last key is not its first\\'s pose: ' + JSON.stringify([k0, kL]));
      const seam = at(D - 0.002).distanceTo(at(0.002)), vb = at(D).sub(at(D - 0.05)).divideScalar(0.05), va = at(0.05).sub(at(0)).divideScalar(0.05);
      if (seam > 0.005 || vb.distanceTo(va) > 0.3 * Math.min(vb.length(), va.length()) || va.length() < 0.4) out.push('the seam: ' + JSON.stringify([seam, vb.toArray(), va.toArray()]));
      if (JSON.stringify(it.rec.p) !== JSON.stringify(p0) || UNDO.length !== u0 + 1) out.push('its place changed, or not one Undo step');
      const J = REC_NOTE.join;
      if (!J || !/^Loop closed: its end met its start \\(4 cm, 0° apart; 0\\.8 s of stillness cut\\)\\.$/.test(J.text) || !J.keep) out.push('its join note: ' + JSON.stringify(J));
      X.tab = 'item'; renderPanes();
      if (!document.querySelector('#pane-item [data-id="reckeep"]') || !/Loop closed/.test(document.querySelector('#pane-item').textContent)) out.push('the card does not say it, or offer Keep it as recorded');
      // Keep it as recorded: the raw recording, one Undo step (its first key where it began, still; its last 4.2 cm from it)
      document.querySelector('#pane-item [data-id="reckeep"]').click();
      { const K2 = it.rec.path.k, e = K2[K2.length - 1]; if (UNDO.length !== u0 + 2 || Math.abs(pathLen(it.rec.path) - 97 / 30) > 0.002 || Math.hypot(K2[0][1], K2[0][2], K2[0][3]) > 1e-9 || Math.abs(Math.hypot(e[1], e[2], e[3]) - 0.042) > 0.002) out.push('Keep it as recorded: ' + JSON.stringify([UNDO.length - u0, pathLen(it.rec.path), K2[0], e])); }
      undo(); undo();
      // one ending 40 cm away: not joined, and the card says so (no still part: nothing cut, nothing offered)
      run(30, i => V(Math.min(i, 25) * 0.02 - Math.max(0, i - 25) * 0.02, 0, 0));
      { const J2 = REC_NOTE.join, K2 = it.rec.path.k, e = K2[K2.length - 1]; if (!J2 || J2.text !== 'Its end is 40 cm from its start, so it jumps back each loop: record again and end at the ghost to close it.' || J2.keep || Math.abs(Math.hypot(e[1], e[2], e[3]) - 0.4) > 0.003 || Math.abs(pathLen(it.rec.path) - 1) > 0.002) out.push('one ending 40 cm away: ' + JSON.stringify([J2, e, pathLen(it.rec.path)])); }
      // a back-and-forth one recorded again (still at both ends, ending 40 cm away): kept as it was recorded, no line
      setRec('box001', { path: Object.assign({}, it.rec.path, { play: 'bounce' }) });
      run(60, i => V(Math.min(Math.max(i - 8, 0), 25) * 0.02 - Math.min(Math.max(i - 33, 0), 20) * 0.005, 0, 0));
      { const P2 = it.rec.path, K2 = P2.k, e = K2[K2.length - 1]; if (P2.play !== 'bounce' || REC_NOTE.join || Math.abs(pathLen(P2) - 2) > 0.002 || Math.hypot(K2[0][1], K2[0][2], K2[0][3]) > 1e-9 || Math.abs(Math.hypot(e[1], e[2], e[3]) - 0.4) > 0.003) out.push('a back-and-forth one cut or bent: ' + JSON.stringify([P2.play, REC_NOTE.join, pathLen(P2), K2[0], e])); }
      while (UNDO.length > u0) undo();
      return out;
    })()`);
    // a page's recording through the arrows: 0.3 m out and back to 2 cm, still 10 frames, Stop: joined
    const pg = await ss(`(() => {
      const P = window.__pa, it = STU.items.get('pth001'), H = it.holder, o = [], tc = GL.tc, u0 = UNDO.length;
      P.clock(); select('pth001'); X.tab = 'item'; tcSetMode('translate'); itemAct('rec');
      if (!REC || REC.by !== 'page' || tc.object !== H) return ['Record did not start with the arrows on it'];
      tc.dispatchEvent({ type: 'dragging-changed', value: true });
      for (let i = 1; i <= 29; i++) { P.T += 1000 / 30; H.position.x += i <= 15 ? 0.02 : -0.02; tc.dispatchEvent({ type: 'objectChange' }); recStep(); itemsStep(0, performance.now()); }
      tc.dispatchEvent({ type: 'dragging-changed', value: false });
      for (let i = 1; i <= 10; i++) { P.T += 1000 / 30; recStep(); itemsStep(0, performance.now()); }
      const g = STUDIO.ghost('pth001');
      if (!g || !g.shown || !g.lit) o.push('its ghost not lit at the end: ' + JSON.stringify(g));
      itemAct('recStop');
      const K = it.rec.path && it.rec.path.k, J = REC_NOTE.join;
      if (!K) return o.concat('Stop kept nothing: ' + REC_NOTE.text);
      const a = K[0], b = K[K.length - 1];
      if (Math.hypot(b[1] - a[1], b[2] - a[2], b[3] - a[3]) > 1e-9 || Math.abs(pathLen(it.rec.path) - 29 / 30) > 0.002 || !J || !/^Loop closed: its end met its start \\(2 cm, 0° apart; 0\\.3 s of stillness cut\\)\\.$/.test(J.text) || UNDO.length !== u0 + 1)
        o.push('the page\\'s recording not joined: ' + JSON.stringify([a, b, pathLen(it.rec.path), J, UNDO.length - u0]));
      while (UNDO.length > u0) undo();
      select('');
      return o;
    })()`);
    bad(r.concat(pg));
  });
  await step('studio paths: Stays on the floor (v130): the recorder\'s row on the page (off, then on, kept); a pretend headset\'s recording of the box started 0.5 m up and tilted, set down first, the hand lifting, tilting and turning it: drawn on the floor every frame, at every key a turn about the vertical alone and its lowest point on the floor, its place on the floor, one Undo step; an empty and a sound keep their height; a page\'s recording with the Turn arrows tilting it (no tilting rings, no up arrow, Stand up refused), the tilt dropped; cancelled, back where it was; the headset card\'s row; kept across a reload', async () => {
    const out = [];
    // the page's row: off by default, on once pressed (kept on this device)
    await ss(`(select('box001'), X.tab = 'item', renderPanes(), 0)`);
    const lab = async () => ((await rp.textContent('#pane-item [data-id="recfloor"]').catch(() => null)) || '').trim();
    const row0 = await lab();
    await rp.click('#pane-item [data-id="recfloor"]');
    await ss('renderPanes()');
    const row1 = await lab(), kept = await rp.evaluate(() => localStorage.getItem('studioRecFloor'));
    if (row0 !== 'Stays on the floor: off' || row1 !== 'Stays on the floor: on' || kept !== '1' || !await ss('FLOOR.on')) out.push('the page\'s row: ' + JSON.stringify([row0, row1, kept]));
    // (how far a turn is from a turn about the vertical alone since q0, in degrees: the swing of qd q0^-1)
    const SW = `const sw = (qd, q0) => { const d = qd.clone().normalize().multiply(q0.clone().normalize().invert()), n = Math.hypot(d.y, d.w), tw = n < 1e-9 ? new THREE.Quaternion() : new THREE.Quaternion(0, d.y / n, 0, d.w / n); return d.angleTo(tw) * 180 / Math.PI; };`;
    const r = await ss(`(() => {
      ${SW}
      const P = window.__pa, out = [], V = P.V, J = x => JSON.stringify(x), it = STU.items.get('box001');
      // (its lowest point at a pose: as On the floor measures it, objBox)
      const low = (pd, qd) => objBox(it, qd.toArray(), it.rec.s).min.y - it.rec.p[1] + pd.y;
      // the box 0.5 m up from the floor and tilted (asin 0.6 about x, then a turn about the vertical)
      const qT = P.Q().setFromEuler(new THREE.Euler(Math.asin(0.6), 0.3, 0, 'YXZ'));
      setRec('box001', { q: qT.toArray(), p: [-1, 0, -2] }); setRec('box001', { p: [-1, r3(0.5 - objBox(it).min.y), -2] });
      const up = J(it.rec), u0 = UNDO.length, lo0 = objBox(it).min.y;
      let seen = 0;
      const drawn = [];
      const res = P.record('box001', 90, (i, H, w) => {
        // (drawn as recorded: after each frame's carry, on the floor and turned only about the vertical)
        if (i > 1 && REC) { const h = it.holder, e = [Math.abs(h.position.y - REC.p0.y), sw(h.quaternion, REC.q0)]; seen++; if (e[0] > 1e-9 || e[1] > 1e-4) drawn.push(e); }
        const s = i / 30, q = P.Q().setFromEuler(new THREE.Euler(0.6 * Math.sin(2 * s), 0.8 * s, 0.4 * Math.sin(1.3 * s)));
        H.put(H.a, w.clone().add(V(0.3 + 0.4 * Math.sin(1.7 * s), 0.2 + 0.4 * s, 0.6 - 0.3 * s)), q, 'right', i > 30 && i <= 50 ? [0, 0, 0, -0.8] : [0, 0, 0, 0]);
        H.put(H.b, w.clone().add(V(-0.4, 0, 0.5)), null, 'left', i > 55 && i <= 75 ? [0, 0, 0.7, 0] : [0, 0, 0, 0]);
      });
      if (!res.armed || !res.began || !res.held) out.push('the recording did not run: ' + J(res));
      const Pth = it.rec.path;
      if (!Pth) { P.off(); return out.concat('no path written: ' + J(REC_NOTE)); }
      if (Math.abs(lo0 - 0.5) > 0.001 || !(RECLAST && RECLAST.floor && RECLAST.down)) out.push('not started 0.5 m up, or not on the floor: ' + J([lo0, RECLAST && RECLAST.floor]));
      if (seen < 80 || drawn.length) out.push('drawn off the floor while it recorded: ' + J([seen, drawn.slice(0, 3)]));
      // its place: set down (its lowest point on the floor), its turn and its x and z as they were; one Undo step
      const p0 = V(...it.rec.p), q0 = P.Q(...it.rec.q), lo = objBox(it).min.y;
      if (Math.abs(lo) > 0.001 || Math.abs(it.rec.p[1] - (JSON.parse(up).p[1] - 0.5)) > 0.001 || J(it.rec.q) !== J(JSON.parse(up).q) || it.rec.p[0] !== -1 || it.rec.p[2] !== -2) out.push('its place not set down on the floor: ' + J([it.rec.p, it.rec.q, lo]));
      if (UNDO.length !== u0 + 1) out.push('not one Undo step: ' + (UNDO.length - u0));
      // every key: a turn about the vertical alone (0.05 degrees), its lowest point on the floor (1 mm)
      let sMax = 0, lMax = 0;
      for (const k of Pth.k) {
        const qd = q0.clone().multiply(P.Q(k[4], k[5], k[6], k[7]).normalize()), pd = V(k[1], k[2], k[3]).applyQuaternion(q0).add(p0);
        sMax = Math.max(sMax, sw(qd, q0)); lMax = Math.max(lMax, Math.abs(low(pd, qd)));
      }
      if (!(sMax <= 0.05) || !(lMax <= 0.001) || Pth.k.length < 3) out.push('a key off the floor or tilted: ' + J([sMax, lMax * 1000, Pth.k.length]));
      // the movement is in it: along the floor and about the vertical (the lift and the tilt dropped)
      const L = Pth.k[Pth.k.length - 1], qL = q0.clone().multiply(P.Q(L[4], L[5], L[6], L[7]).normalize()), dL = V(L[1], L[2], L[3]).applyQuaternion(q0);
      if (!(Math.hypot(dL.x, dL.z) > 0.2) || !(qL.angleTo(q0) > 0.5)) out.push('the movement is not in it: ' + J(L));
      // drawn by its path at a scene time: on the floor too
      { const M = P.dec(P.at('box001', 1.7)); if (Math.abs(low(M.p, M.q)) > 0.001 || sw(M.q, q0) > 0.05) out.push('drawn off the floor: ' + J([low(M.p, M.q), sw(M.q, q0)])); }
      undo();
      if ('path' in it.rec || J(it.rec) !== up) out.push('Undo did not put it back up: ' + J(it.rec.p));
      // an empty and a sound keep their height (lifted and tilted by the hand)
      for (const id of ['pemp01', 'psnd02']) {
        const strip = rc => J(Object.assign({}, rc, { path: undefined })), x = STU.items.get(id), b0 = strip(x.rec), u1 = UNDO.length;
        P.record(id, 60, (i, H, w) => { const s = i / 30; H.put(H.a, w.clone().add(V(0.3 + 0.5 * s, 0.2 + 0.5 * s, 0.6)), P.Q().setFromEuler(new THREE.Euler(0.5 * s, 0.7 * s, 0.3 * s)), 'right'); H.b.src = null; H.b.g.visible = false; });
        const Q0 = P.Q(...(x.kind === 's' ? [0, 0, 0, 1] : x.rec.q)), K = x.rec.path && x.rec.path.k;
        if (!K) { out.push(id + ': no path: ' + REC_NOTE.text); continue; }
        const dy = Math.max(...K.map(k => Math.abs(V(k[1], k[2], k[3]).applyQuaternion(Q0).y))), s2 = x.kind === 's' ? 0 : Math.max(...K.map(k => sw(Q0.clone().multiply(P.Q(k[4], k[5], k[6], k[7]).normalize()), Q0)));
        const L2 = K[K.length - 1];
        if (dy > 0.001 || s2 > 0.05 || strip(x.rec) !== b0 || UNDO.length !== u1 + 1 || !(Math.hypot(L2[1], L2[3]) > 0.3)) out.push(id + ' did not keep its height: ' + J([dy, s2, x.rec.p, UNDO.length - u1, L2]));
        undo();
      }
      P.off(); select('');
      return out;
    })()`);
    out.push(...r);
    // a page's recording: the Turn arrows tilting it as they turn it, then the Move arrows lifting it; Stand up refused
    const pg = await ss(`(() => {
      ${SW}
      const P = window.__pa, it = STU.items.get('pth001'), H = it.holder, o = [], tc = GL.tc, V = P.V, J = x => JSON.stringify(x), u0 = UNDO.length, rec0 = J(it.rec);
      const lowS = (p, q) => shapeBox({ rec: Object.assign({}, it.rec, { p: p.toArray(), q: q.toArray() }) }, new THREE.Box3(), true).min.y;
      P.clock(); select('pth001'); X.tab = 'item'; tcSetMode('rotate'); itemAct('rec');
      if (!REC || REC.by !== 'page' || !REC.floor || tc.object !== H) return ['Record did not start on the floor with the arrows on it: ' + J([!!REC, REC && REC.floor])];
      const q0 = P.Q(...it.rec.q), p0y = it.rec.p[1], was = JSON.parse(rec0).p[1], want = r3(was - lowS(V(...JSON.parse(rec0).p), q0));
      // set down: its record and holder with its lowest point on the floor (as placed by the steps before, 0.2 m down: its middle 0.3 m up)
      if (Math.abs(lowS(V(...it.rec.p), q0)) > 0.001 || Math.abs(p0y - want) > 0.001 || !(was - p0y > 0.05) || Math.abs(H.position.y - p0y) > 1e-9) o.push('not set down: ' + J([it.rec.p, H.position.y]));
      if (tc.showX || tc.showZ || !tc.showY || tc.space !== 'world') o.push('the Turn arrows on the floor: ' + J([tc.showX, tc.showY, tc.showZ, tc.space]));
      tc.dispatchEvent({ type: 'dragging-changed', value: true });
      let wr = 0, wh = 0, wy = 0;
      for (let i = 1; i <= 30; i++) {
        P.T += 1000 / 30;
        H.quaternion.premultiply(P.Q().setFromAxisAngle(V(1, 0, 0), 0.02)).premultiply(P.Q().setFromAxisAngle(V(0, 1, 0), 0.03));
        tc.dispatchEvent({ type: 'objectChange' }); recStep();
        wr = Math.max(wr, sw(P.Q(...it.rec.q).normalize(), q0)); wh = Math.max(wh, sw(H.quaternion, q0)); wy = Math.max(wy, Math.abs(H.position.y - p0y), Math.abs(it.rec.p[1] - p0y));
      }
      tc.dispatchEvent({ type: 'dragging-changed', value: false });
      for (let i = 1; i <= 5; i++) { P.T += 1000 / 30; recStep(); }
      // Stand up refused while it records on the floor (and greyed)
      const qs = J(it.rec.q); itemAct('stand'); renderPanes();
      const sb = document.querySelector('#pane-item [data-id="stand"]');
      if (J(it.rec.q) !== qs || (sb && !sb.disabled)) o.push('Stand up while on the floor: ' + J([it.rec.q, sb && sb.disabled]));
      // the Move arrows: no up arrow; lifted as it moves along x, it stays at its height
      tcSetMode('translate');
      if (tc.showY || !tc.showX || !tc.showZ) o.push('the Move arrows on the floor: ' + J([tc.showX, tc.showY, tc.showZ]));
      tc.dispatchEvent({ type: 'dragging-changed', value: true });
      for (let i = 1; i <= 10; i++) { P.T += 1000 / 30; H.position.y += 0.05; H.position.x += 0.02; tc.dispatchEvent({ type: 'objectChange' }); recStep(); wy = Math.max(wy, Math.abs(H.position.y - p0y), Math.abs(it.rec.p[1] - p0y)); }
      tc.dispatchEvent({ type: 'dragging-changed', value: false });
      for (let i = 1; i <= 5; i++) { P.T += 1000 / 30; recStep(); }
      if (wr > 0.05 || wh > 1e-4 || wy > 1e-9) o.push('tilted or lifted as it recorded: ' + J([wr, wh, wy]));
      itemAct('recStop');
      const K = it.rec.path && it.rec.path.k;
      if (!K) return o.concat('Stop kept nothing: ' + REC_NOTE.text);
      const P0 = V(...it.rec.p), Q0 = P.Q(...it.rec.q);
      let sMax = 0, lMax = 0;
      for (const k of K) { const qd = Q0.clone().multiply(P.Q(k[4], k[5], k[6], k[7]).normalize()), pd = V(k[1], k[2], k[3]).applyQuaternion(Q0).add(P0); sMax = Math.max(sMax, sw(qd, Q0)); lMax = Math.max(lMax, Math.abs(lowS(pd, qd))); }
      const L = K[K.length - 1], qL = Q0.clone().multiply(P.Q(L[4], L[5], L[6], L[7]).normalize());
      if (sMax > 0.05 || lMax > 0.001 || Math.abs(qL.angleTo(Q0) - 0.9) > 0.02 || Math.abs(Math.hypot(L[1], L[2], L[3]) - 0.2) > 0.005) o.push('its keys: ' + J([sMax, lMax * 1000, qL.angleTo(Q0), L]));
      if (Math.abs(it.rec.p[1] - want) > 0.001 || J(it.rec.q) !== J(JSON.parse(rec0).q) || UNDO.length !== u0 + 1) o.push('its place, or not one Undo step: ' + J([it.rec.p, it.rec.q, UNDO.length - u0]));
      undo();
      if (J(it.rec) !== rec0) o.push('Undo did not put it back: ' + J(it.rec.p));
      // cancelled: back where it was before it was set down, nothing to undo
      select('box001'); const b0 = J(STU.items.get('box001').rec), u1 = UNDO.length; itemAct('rec');
      const set = STU.items.get('box001').rec.p[1];
      itemAct('recCancel');
      if (J(STU.items.get('box001').rec) !== b0 || UNDO.length !== u1 || !(set < JSON.parse(b0).p[1] - 0.4)) o.push('cancelled: ' + J([set, STU.items.get('box001').rec.p, UNDO.length - u1]));
      setRec('box001', { p: [-1, 0.25, -2], q: [0, 0, 0, 1] });
      tcSetMode('translate'); select('');
      return o;
    })()`);
    out.push(...pg);
    // the headset card's row: pressed off and on again
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const find = id => { for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q) return q; } return null; };
      const press = id => { const q = find(id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } X.scroll = {}; return false; };
      select('box001'); X.tab = 'item'; X.scroll = {}; draw();
      const r = [press('recfloor'), FLOOR.on, localStorage.getItem('studioRecFloor'), press('recfloor'), FLOOR.on, localStorage.getItem('studioRecFloor')];
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    if (JSON.stringify(xr) !== JSON.stringify([true, false, null, true, true, '1'])) out.push('the headset card\'s row: ' + JSON.stringify(xr));
    // kept across a reload: the page loaded again opens with it on, and turns it off (then the items the steps after need
    // put back, as the first step put them)
    try {
      await rp.reload();
      await rp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) out.push('the test scene did not load again');
      const on2 = await ss(`(select('box001'), X.tab = 'item', renderPanes(), FLOOR.on)`);
      const l2 = ((await rp.textContent('#pane-item [data-id="recfloor"]').catch(() => null)) || '').trim();
      await rp.click('#pane-item [data-id="recfloor"]');
      const off2 = [await ss('FLOOR.on'), await rp.evaluate(() => localStorage.getItem('studioRecFloor'))];
      if (!on2 || l2 !== 'Stays on the floor: on' || JSON.stringify(off2) !== '[false,null]') out.push('not kept across a reload: ' + JSON.stringify([on2, l2, off2]));
    } catch (e) { out.push('the reload: ' + e.message); }
    await ss(`(${HELP}, ${PUT}, setEdit(true), select(''), 0)`);
    bad(out);
  });
  // (whatever happened in that step, the steps after it record with Stays on the floor off)
  await rp.evaluate(() => { try { localStorage.removeItem('studioRecFloor'); HOST.cur.peek('(FLOOR.on = false, 0)'); } catch (e) {} }).catch(() => {});
  await step('studio paths: the state and layout.json carry a path and give it back; norm\'s rules (2 to 600 keys, the first at 0, strictly later, at most 120 s, 8 numbers a key; play, start, speed); the scene\'s 6,000 in a layout and from the room; a GLB switch turns its keys so it moves as before', async () => {
    const r = await ss(`(() => {
      const P = window.__pa, J = x => JSON.stringify(x), out = [], V = P.V;
      const K = [[0, 0, 0, 0, 0, 0, 0, 1], [1.5, 0.25, 0.125, -0.5, 0, 0.3827, 0, 0.9239]];
      setRec('pth001', { path: { k: K, play: 'bounce', start: 'shown', speed: 0.75 } }); setRec('pemp01', { path: { k: K } }); setRec('psnd02', { path: { k: K, speed: 3 } });
      const s = collabState(), a = J(s); collabApply(JSON.parse(a));
      if (J(collabState()) !== a || J(s['p.pth001'].path) !== J({ k: K, play: 'bounce', start: 'shown', speed: 0.75 }) || J(s['s.psnd02'].path) !== J({ k: K, play: 'loop', start: 'always', speed: 3 })) out.push('the state: ' + J(s['p.pth001']));
      const L = layoutOut(), back = readLayout(JSON.parse(J(L)));
      const got = id => J(back.items.find(x => x.id === id).rec.path);
      if (back.bad || got('pth001') !== J(s['p.pth001'].path) || got('pemp01') !== J(s['e.pemp01'].path) || got('psnd02') !== J(s['s.psnd02'].path) || 'path' in L.objects.find(o => o.id === 'fig001')) out.push('layout.json: ' + J([back.bad, got('pth001')]));
      const N = (k, path) => norm(k, Object.assign(k === 'o' || k === 's' ? { file: k === 'o' ? 'box.glb' : 'tone.wav' } : {}, { p: [0, 0, 0], path }));
      const long = n => Array.from({ length: n }, (_, i) => [i * 0.1, 0, 0, 0, 0, 0, 0, 1]);
      const res = [!('path' in N('o', null)), N('p', { k: K.slice(0, 1) }), N('e', { k: long(601) }), J(N('e', { k: long(600) }).path.k.length), N('o', { k: [[0.5, 0, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 1]] }), N('s', { k: [[0, 0, 0, 0, 0, 0, 0, 1], [0, 1, 0, 0, 0, 0, 0, 1]] }),
        N('p', { k: [[0, 0, 0, 0, 0, 0, 0, 1], [120.001, 1, 0, 0, 0, 0, 0, 1]] }), N('e', { k: [[0, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 1]] }), N('o', { k: [[0, 0, 0, NaN, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 1]] }), N('o', { k: [[0, 0, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 1]] }),
        N('p', { k: K, play: 'twice' }), N('e', { k: K, start: 'later' }), N('s', { k: K, speed: 'fast' }), N('o', 'path'),
        J(N('p', { k: [[0.0002, 0.12345, 0, 0, 0, 0, 0, 2], [1.0004, 0, 0, 0, 0.7071, 0, 0, 0.7071]], speed: 9 }).path), J(N('e', { k: K, speed: 0.1 }).path.speed), norm('c', { p: [0, 0, 0], path: { k: K } }).path, norm('x', { on: 'box001', p: [0, 0, 0], path: { k: K } }).path,
        J(N('s', { k: K }).path.play), !!pathOf({ kind: 's', rec: Object.assign(N('s', { k: K }), { on: 'pth001' }) })];
      const want = [true, null, null, '600', null, null, null, null, null, null, null, null, null, null, J({ k: [[0, 0.123, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0.7071, 0, 0, 0.7071]], play: 'loop', start: 'always', speed: 4 }), '0.25', undefined, undefined, '"loop"', false];
      if (J(res) !== J(want)) out.push('norm\\'s rules: ' + J(res));
      // the scene's 6,000: a layout whose paths pass them (the item past them bad), and a state from the room likewise
      const big = long(599), lay = { studio: 1, empties: Array.from({ length: 11 }, (_, j) => ({ id: 'qfull' + j, p: [j, 2, 3], path: { k: big } })) };
      const bl = readLayout(lay);
      if (bl.bad !== 1 || bl.items.length !== 10) out.push('a layout past 6,000 keys: ' + J([bl.bad, bl.items.length]));
      setRec('pth001', { path: undefined }); setRec('pemp01', { path: undefined }); setRec('psnd02', { path: undefined });
      const st = Object.assign(collabState(), Object.fromEntries(lay.empties.map(e => ['e.' + e.id, Object.assign({}, e, { id: undefined })])));
      collabApply(JSON.parse(J(st)));
      const nIn = [...STU.items.keys()].filter(id => /^qfull/.test(id)).length;
      if (nIn !== 10 || pathKeys('') !== 5990) out.push('a state past 6,000 keys: ' + J([nIn, pathKeys('')]));
      for (const id of [...STU.items.keys()]) if (/^qfull/.test(id)) removeItem(id);
      // a GLB switch: the figure (turned up from Z up) with a path, switched to a GLB holding it turned by r: it is drawn
      // where it was (its holder turned by r^-1 over the model turned by r), its keys turned
      setRec('fig001', { path: { k: K } });
      const before = P.dec(P.at('fig001', 1.2)), g = { s: 0.01, q: [-0.7071, 0, 0, 0.7071] }, u0 = UNDO.length;
      const n = switchToGLB('figure.fbx', 'models/figure-x.glb', g);
      const after = P.dec(P.at('fig001', 1.2)), r = P.Q(...g.q).normalize();
      if (n !== 1 || STU.items.get('fig001').rec.file !== 'models/figure-x.glb' || after.p.distanceTo(before.p) > 0.0015 || after.q.clone().multiply(r).angleTo(before.q) > 3e-4 || UNDO.length !== u0 + 1) out.push('a GLB switch: ' + J([n, after.p.distanceTo(before.p), after.q.clone().multiply(r).angleTo(before.q)]));
      undo(); setRec('fig001', { path: undefined });
      return out;
    })()`);
    bad(r);
    await until('STUDIO.ready()', 60000);
    await rp.close();
  });
});
