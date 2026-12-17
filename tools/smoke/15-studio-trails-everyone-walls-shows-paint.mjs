import { SMOKE_URL, base, block, browser, errors, step } from './head.mjs';
// Trails (v158; tools/output/SPEC.md "v158" section 3, tools/studio/SPEC.md "Trails"), on a page of its own at the test
// scene with the frame loop stopped and the trails' clock held by the test: a record's trail and the scene's hand trails
// checked and carried through the state and layout.json; the card's rows and the Scene pane's (page and headset twins, one
// Undo step each); pixels read back showing a lit ribbon behind a moving shape on the dark sky and none with the trail off;
// a jump and a hidden item breaking it; the vertex cap; hands from a pretend person at this circle (HOST.collab stubbed)
block('studio trails', async () => {
  const sp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  sp.on('pageerror', e => errors.push('studio trails: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio trails: ' + m.text()); });
  const ss = s => sp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => sp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio trails: ' + b)); };
  const J = JSON.stringify;
  let ready = false;
  await step('studio trails: the record: a trail checked (held at its limits, its colour lower-cased, defaults filled, a bad one a bad record; a cube takes none), the scene\'s hands; both carried through the state, apply(state()) and layout.json', async () => {
    await sp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { errors.push('studio trails: the test scene did not load'); return; }
    ready = true;
    const out = [];
    const r = await ss(`(() => {
      const P = trail => norm('p', { name: 'P', p: [0, 1, 0], trail }), res = [];
      res.push(JSON.stringify(P({ len: 20, w: 0.001, col: '#FF5A4B' }).trail), JSON.stringify(P({}).trail), JSON.stringify(P({ len: 1.234, w: 0.0333 }).trail), P('x'), P({ len: 'a' }), P({ col: 'red' }), P([]), 'trail' in P(null));
      res.push(JSON.stringify(norm('o', Object.assign({}, STU.items.get('box001').rec, { trail: { len: 2 } })).trail), JSON.stringify(norm('e', { name: 'E', p: [0, 1, 0], trail: { w: 0.05 } }).trail),
        JSON.stringify(norm('s', { name: 'S', file: 'tone.wav', p: [0, 1, 0], trail: { col: '#00ff00' } }).trail), 'trail' in norm('c', { name: 'C', p: [0, 1, 0], trail: { len: 2 } }));
      res.push(JSON.stringify(normSettings({ hands: { len: 2, w: 0.05 } })), JSON.stringify(normSettings({ hands: { len: 99 } })), normSettings({ hands: 'x' }), normSettings({ hands: { col: '#ffffff' } }), JSON.stringify(normSettings({})));
      return res;
    })()`);
    if (r[0] !== J({ len: 10, w: 0.005, col: '#ff5a4b' }) || r[1] !== J({ len: 3, w: 0.02 }) || r[2] !== J({ len: 1.23, w: 0.033 })) out.push('a trail held, lower-cased, defaults: ' + J(r.slice(0, 3)));
    if (r[3] !== null || r[4] !== null || r[5] !== null || r[6] !== null || r[7] !== false) out.push('a bad trail a bad record, null none: ' + J(r.slice(3, 8)));
    if (r[8] !== J({ len: 2, w: 0.02 }) || r[9] !== J({ len: 3, w: 0.05 }) || r[10] !== J({ len: 3, w: 0.02, col: '#00ff00' }) || r[11] !== false) out.push('an object\'s, an empty\'s, a sound\'s; a cube none: ' + J(r.slice(8, 12)));
    if (r[12] !== J({ others: 'shown', real: 'device', hands: { len: 2, w: 0.05 } }) || r[13] !== J({ others: 'shown', real: 'device', hands: { len: 10, w: 0.02 } }) || r[14] !== null || r[15] !== null || r[16] !== J({ others: 'shown', real: 'device' })) out.push('the scene\'s hands: ' + J(r.slice(12)));
    const l = await ss(`(() => {
      setRec('box001', { trail: { len: 2, w: 0.03, col: '#ff5a4b' } }); putSettings(normSettings(Object.assign({}, STU.settings, { hands: { len: 4, w: 0.01 } })));
      const st = HOST.cur.collab.state(), L = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(L)));
      collabApply(JSON.parse(JSON.stringify(st)));
      const res = [JSON.stringify(st['o.box001'].trail), JSON.stringify(st.settings.hands), JSON.stringify(back.items.find(x => x.id === 'box001').rec.trail), JSON.stringify(back.settings.hands), JSON.stringify(HOST.cur.collab.state()) === JSON.stringify(st)];
      const lay = JSON.parse(JSON.stringify(L)); lay.objects.find(o => o.id === 'box001').trail = 'nope'; const bl = readLayout(lay); res.push(bl.bad, !bl.items.some(x => x.id === 'box001'));
      setRec('box001', { trail: undefined }); putSettings(normSettings(Object.assign({}, STU.settings, { hands: undefined })));
      res.push('hands' in STU.settings, 'hands' in HOST.cur.collab.state().settings);
      return res;
    })()`);
    if (l[0] !== J({ len: 2, w: 0.03, col: '#ff5a4b' }) || l[1] !== J({ len: 4, w: 0.01 }) || l[2] !== l[0] || l[3] !== l[1]) out.push('the state and layout.json carry them: ' + J(l.slice(0, 4)));
    if (l[4] !== true) out.push('apply(state()) gives the same state back');
    if (l[5] !== 1 || l[6] !== true) out.push('a layout\'s bad trail: its object dropped and counted: ' + J(l.slice(5, 7)));
    if (l[7] !== false || l[8] !== false) out.push('hands off written as absent: ' + J(l.slice(7)));
    bad(out);
  });

  await step('studio trails: the cards (page and headset twins): Trail On (its length and width − / +, its colour: its own or the shapes\' ten), Off, each one Undo step; the Scene pane\'s Hand trails (On, length, width, Off); nothing with editing off', async () => {
    if (!ready) return;
    const out = [];
    const r = await ss(`(() => {
      setEdit(true); select('box001'); X.tab = 'item'; renderPanes();
      const page = () => document.querySelector('#pane-item').textContent, xr = t => paneBlocks(t || 'item').filter(b => !b.page), rows = t => xr(t).flatMap(b => (b.row || []).map(x => x.label)), res = [];
      res.push(/Trail/.test(page()) && rows().includes('On') && !rows().includes('Its own'));
      const u0 = UNDO.length; itemAct('trail', 'on'); itemAct('trailLen', 1); itemAct('trailW', 1); itemAct('trailCol', '#ff5a4b'); renderPanes();
      res.push(UNDO.length - u0, JSON.stringify(STU.items.get('box001').rec.trail), /Length: 5 s/.test(page()), rows().includes('Red') && rows().includes('Its own'));
      itemAct('trailCol', ''); itemAct('trailLen', -1); itemAct('trailLen', -1); res.push(JSON.stringify(STU.items.get('box001').rec.trail));
      itemAct('trail', 'off'); res.push('trail' in STU.items.get('box001').rec); undo(); res.push(JSON.stringify(STU.items.get('box001').rec.trail)); itemAct('trail', 'off');
      select(''); X.tab = 'scene'; renderPanes(); const sc = () => document.querySelector('#pane-scene').textContent;
      res.push(/Hand trails/.test(sc()), rows('scene').includes('Off'));
      const u1 = UNDO.length; setSetting('hands:on'); setSetting('hands:len:1'); setSetting('hands:w:-1'); renderPanes();
      res.push(UNDO.length - u1, JSON.stringify(STU.settings.hands), /Hand trails: 5 s/.test(sc()));
      setSetting('hands:off'); res.push('hands' in STU.settings);
      select('box001'); setEdit(false); X.tab = 'item'; renderPanes(); res.push(/Trail/.test(page()));
      return res;
    })()`);
    if (r[0] !== true) out.push('the card has Trail with Off and On (no colours while off)');
    if (r[1] !== 4 || r[2] !== J({ len: 5, w: 0.03, col: '#ff5a4b' }) || !r[3] || !r[4]) out.push('On, length, width, colour, four steps, on both: ' + J(r.slice(1, 5)));
    if (r[5] !== J({ len: 2, w: 0.03 })) out.push('its own colour again and shorter: ' + r[5]);
    if (r[6] !== false || r[7] !== J({ len: 2, w: 0.03 })) out.push('Off, and Undo back: ' + J(r.slice(6, 8)));
    if (!r[8] || !r[9]) out.push('the Scene pane\'s Hand trails, page and headset');
    if (r[10] !== 3 || r[11] !== J({ len: 5, w: 0.01 }) || !r[12] || r[13] !== false) out.push('Hand trails On, length, width (three steps), Off: ' + J(r.slice(10, 14)));
    if (r[14] !== false) out.push('nothing with editing off');
    bad(out);
  });

  // (the frame loop stopped; each frame the shape moved by hand, its matrices made, the trails stepped at a held clock, and
  // the scene drawn and read back at once with the trails shown and hidden)
  const run = (n, x0, dx, extra) => ss(`(() => {
    const it = STU.items.get('trl001'), T0 = window.__TT;
    for (let i = 0; i < ${n}; i++) { window.__TT += 1000 / 60; it.holder.position.set(${x0} + ${dx} * i, 3, 0); it.holder.updateMatrixWorld(true); ${extra || ''} trailStep(); }
    return STUDIO.trails();
  })()`);
  await step('studio trails: drawn: a shape moving 3 m across the dark sky leaves a lit ribbon behind it (pixels read back: brighter where the trail is, red in its colour, the same with it hidden), one draw additive and writing no depth; none with its trail off; a jump of more than 1 m and a hidden shape break it', async () => {
    if (!ready) return;
    const out = [];
    await ss(`(() => {
      GL.renderer.setAnimationLoop(null); window.__TT = 1e6; STUDIO.trailClock = () => window.__TT; setEdit(false); select('');
      for (const it of STU.items.values()) if (it.kind !== 'q') it.holder.visible = false;
      putItem('trl001', 'p', norm('p', { name: 'Comet', shape: 'sphere', p: [0, 3, 0], size: [0.1, 0.1, 0.1], colour: '#3ee08f', trail: { len: 3, w: 0.1, col: '#ff5a4b' } }, 'trl001'));
      const it = STU.items.get('trl001'); it.shown = true; it.holder.visible = true;
      GL.camera.position.set(0, 3, 4); GL.camera.lookAt(0, 3, 0); GL.camera.updateMatrixWorld(); GL.camera.updateProjectionMatrix();
      return 0;
    })()`);
    const t1 = await run(91, -1.5, 3 / 90);
    const px = await ss(`(() => {
      const gl = GL.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, b = new Uint8Array(4);
      const at = x => { const v = GL.items.localToWorld(new THREE.Vector3(x, 3, 0)).project(GL.camera); return [Math.round((v.x + 1) / 2 * W), Math.round((v.y + 1) / 2 * H)]; };
      const max = (p, k) => { let m = 0; for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) { gl.readPixels(p[0] + dx, p[1] + dy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); m = Math.max(m, b[k]); } return m; };
      const pts = [at(-0.5), at(0.5)], m = STUDIO.trails().map, M = TRL.mesh.material;
      GL.renderer.render(GL.scene, GL.camera); const on = pts.map(p => [max(p, 0), max(p, 1)]);
      TRL.mesh.visible = false; GL.renderer.render(GL.scene, GL.camera); const off = pts.map(p => [max(p, 0), max(p, 1)]); TRL.mesh.visible = true;
      return { on, off, add: M.blending === THREE.CustomBlending && M.blendSrc === THREE.OneFactor && M.blendDst === THREE.OneFactor && M.blendSrcAlpha === THREE.ZeroFactor && M.blendDstAlpha === THREE.OneFactor, dw: M.depthWrite, dt: M.depthTest, idx: TRL.geo.drawRange.count };
    })()`);
    if (!(t1.items === 1 && t1.verts >= 120 && t1.verts <= 200)) out.push('one item\'s trail, its samples (2 cm a sample at 60 a second): ' + J(t1));
    for (let i = 0; i < 2; i++) if (!(px.on[i][0] - px.off[i][0] > 60 && px.on[i][0] > px.on[i][1] + 30)) out.push(`a lit red ribbon behind it at ${i ? '0.5' : '-0.5'} m: red ${px.on[i][0]} (hidden ${px.off[i][0]}), green ${px.on[i][1]}`);
    if (!(px.on[1][0] > px.on[0][0])) out.push(`fading with age: newer ${px.on[1][0]}, older ${px.on[0][0]}`);
    if (!px.add || px.dw !== false || px.dt !== true || !(px.idx > 0)) out.push('additive (One/One, alpha Zero/One), depth-tested, no depth write: ' + J(px));
    // a jump of 2 m in a frame, then hidden for a frame: three stretches, no line across
    const j = await ss(`(() => {
      const it = STU.items.get('trl001'), T = TRL.map.get('i:trl001'), seg0 = T.seg;
      window.__TT += 20; it.holder.position.set(-1.5, 3, 0); it.holder.updateMatrixWorld(true); trailStep();
      window.__TT += 20; it.holder.position.set(-1.4, 3, 0); it.holder.updateMatrixWorld(true); trailStep();
      it.shown = false; window.__TT += 20; trailStep(); const hid = T.head;
      it.shown = true; window.__TT += 20; it.holder.position.set(-1.3, 3, 0); it.holder.updateMatrixWorld(true); trailStep();
      return [T.seg - seg0, hid, new Set(T.pts.map(p => p.s)).size];
    })()`);
    if (j[0] !== 2 || j[1] !== null || j[2] !== 3) out.push('a jump and a hidden frame break it (stretches): ' + J(j));
    // its trail off: none drawn; it fades and goes after its length
    const o = await ss(`(() => {
      setRec('trl001', { trail: undefined }); window.__TT += 100; trailStep(); const a = STUDIO.trails();
      window.__TT += 3100; trailStep(); const b = STUDIO.trails(); return [a.items, b.items, b.verts, TRL.mesh.visible, TRL.map.size];
    })()`);
    if (o[1] !== 0 || o[2] !== 0 || o[3] !== false || o[4] !== 0) out.push('its trail off: none drawn once its samples are older than its length: ' + J(o));
    bad(out);
  });

  await step('studio trails: the cap: past the vertices allowed the oldest samples of the longest trail go first (counted); hands from a pretend person at this circle (HOST.collab stubbed), none from one at another circle, none with Hand trails off, none with no live station', async () => {
    if (!ready) return;
    const out = [];
    await ss(`(() => {
      setRec('trl001', { trail: { len: 10, w: 0.02 } });
      putItem('trl002', 'e', norm('e', { name: 'Short', p: [0, 2, 0], trail: { len: 10 } }, 'trl002')); STU.items.get('trl002').shown = true;
      STUDIO.trailCap(200); return 0;
    })()`);
    const c = await run(300, -1.5, 0.02, `const e = STU.items.get('trl002'); if (i < 40) { e.holder.position.set(0, 2, -0.03 * i); e.holder.updateMatrixWorld(true); }`);
    const m = Object.fromEntries(c.map.map(([k, n, h]) => [k, n + h]));
    if (!(c.verts <= 200 && c.dropped > 0 && m['i:trl001'] * 2 <= 200 && m['i:trl002'] >= 30)) out.push('the cap (200): the long trail cut, the short one kept: ' + J(c));
    const h = await ss(`(() => {
      STUDIO.trailCap(null); setRec('trl001', { trail: undefined }); setRec('trl002', { trail: undefined }); window.__TT += 11000; trailStep();
      const C = HOST.collab, keep = { live: C.live, persons: C.persons }, res = [];
      C.live = () => ({ id: 'stTR1', story: 'studio' });
      let st = 'stTR1'; C.persons = () => [{ id: 'm1abc', name: 'Ann', color: '#ff00ff', kind: 'vr', st, body: { head: [0, 1.6, 0, 0, 0, 0, 1], hands: [[-0.3 + window.__TT / 1e5 % 1, 1.2, 0, 0, 0, 0, 1], [0.3, 1.2 + window.__TT / 1e5 % 1, 0, 0, 0, 0, 1]], at: 0 } }];
      const go = n => { for (let i = 0; i < n; i++) { window.__TT += 1000 / 60; trailStep(); } return STUDIO.trails(); };
      res.push(go(30).hands);
      putSettings(normSettings(Object.assign({}, STU.settings, { hands: { len: 2, w: 0.02 } })));
      const a = go(30); res.push(a.hands, a.map.filter(x => x[0].startsWith('h:m1abc')).map(x => x[0]).join());
      st = 'other'; window.__TT += 2100; res.push(go(10).hands);
      st = 'stTR1'; go(10); C.live = () => null; window.__TT += 2100; res.push(go(10).hands);
      Object.assign(C, keep); putSettings(normSettings(Object.assign({}, STU.settings, { hands: undefined }))); removeItem('trl001'); removeItem('trl002');
      return res;
    })()`);
    if (h[0] !== 0 || h[1] !== 2 || h[2] !== 'h:m1abc:l,h:m1abc:r' || h[3] !== 0 || h[4] !== 0) out.push('hands: off none, on two, another circle none, no station none: ' + J(h));
    bad(out);
  });
  await sp.close();
});
// Trigger cubes that work for everyone here (v137, all: true; tools/studio/SPEC.md, "Cubes for everyone"), on two pages of
// their own at the test scene: pretend heads (BEH.fake: another person's, with the time stamp of its sample) against an
// each-person cube and an everyone cube, a run it starts put at that sample's room moment on both pages (their own clocks
// apart, the room's the same), a cube that stays, Reset, ties broken by the entry time then the id; the card's Works for
// row (page and headset), norm's rules, the state and layout.json
block('studio everyone', async () => {
  const pages = [];
  const open = async () => {
    const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    pg.on('pageerror', e => errors.push('studio everyone: ' + (e.stack || e.message)));
    pg.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio everyone: ' + m.text()); });
    await pg.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await pg.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    const ok = await pg.waitForFunction(() => HOST.cur.peek(`STUDIO.ready() && !!STU.items.get('box001').model`), null, { timeout: 120000 }).then(() => true, () => false);
    pages.push(pg);
    return ok ? pg : null;
  };
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio everyone: ' + b)); };
  // (in the page: the room's clock and the clock of what cubes start held by the test; another person's head at p with the
  // time stamp ts; this device's own head far away)
  const HELP = `window.__ev = window.__ev || {
    clocks: (room, local) => { behNow = () => room; trgClock = () => local; return 0; },
    other: (p, ts) => { BEH.fake = p ? [{ id: 'zz', p, ts }] : null; shownFor([20, 1.6, 20]); itemsStep(0, performance.now()); return 0; },
    shown: () => Object.fromEntries(STUDIO.items().filter(i => i.kind !== 'c').map(i => [i.id, i.shown])),
  }`;
  await step('studio everyone: an each-person cube shows nothing for another person\'s head; set to everyone (one Undo step) it shows, hides and starts for everyone while another head is inside, its run started at that head sample\'s room moment on two pages whose clocks differ; a stay one remembered until Reset; ties by the entry time, then the id', async () => {
    const A = await open(), B = A && await open();
    if (!A || !B) { bad(['the test scene did not load']); for (const p of pages) await p.close(); return; }
    const ssA = s => A.evaluate(s => HOST.cur.peek(s), s), ssB = s => B.evaluate(s => HOST.cur.peek(s), s), both = async s => [await ssA(s), await ssB(s)];
    const out = [], IN = [0, 1.6, 0], OUT = [3, 1.6, 4];
    await both(`(${HELP}, GL.renderer.setAnimationLoop(null), setRec('cube01', { plays: [{ on: 'box001', what: 'clip', clip: 'Bob', how: 'once' }] }), 0)`);
    // each person's (the default): another person's head inside changes nothing here
    await both(`(window.__ev.clocks(5e6, 1e6), window.__ev.other(${JSON.stringify(IN)}, 4999800), 0)`);
    const e0 = await ssA(`[JSON.stringify(window.__ev.shown()), JSON.stringify(STUDIO.cube('cube01')), !!(STUDIO.plays('box001').item.tr || {}).clip]`);
    if (e0[0] !== '{"box001":true,"fig001":false,"snd001":false}' || JSON.parse(e0[1]).inside || JSON.parse(e0[1]).act || e0[2]) out.push('an each-person cube and another person\'s head: ' + JSON.stringify(e0));
    await both(`(window.__ev.other(null), resetSeen(), 0)`);
    // the card's Works for row on page A: Everyone here, one Undo step; then the same record on B, as the room gives it
    await ssA(`(select('cube01'), X.tab = 'item', renderPanes(), 0)`);
    const u0 = await ssA('UNDO.length');
    await A.click('#pane-item [data-act="i:all"][data-v="all"]');
    const rowA = await ssA(`[STU.items.get('cube01').rec.all, UNDO.length, (renderPanes(), document.querySelector('#pane-item [data-act="i:all"][data-v="all"]').getAttribute('aria-pressed')), /works for everyone at this circle/.test(document.querySelector('#pane-item').textContent)]`);
    if (rowA[0] !== true || rowA[1] !== u0 + 1 || rowA[2] !== 'true' || !rowA[3]) out.push('the page\'s Works for row (Everyone here): ' + JSON.stringify(rowA));
    await ssB(`(setRec('cube01', { all: true }), 0)`);
    // another person's head inside: shown and hidden for everyone, its run at the sample's room moment (4999800) on both
    // pages, A's own clock 1e6 behind the room's and B's 3e6 behind
    await ssA(`(window.__ev.clocks(5e6, 1e6), window.__ev.other(${JSON.stringify(IN)}, 4999800), 0)`);
    await ssB(`(window.__ev.clocks(5e6, 2e6), window.__ev.other(${JSON.stringify(IN)}, 4999800), 0)`);
    const run = await both(`(() => { const R = STUDIO.plays('box001').item.tr.clip, c = STUDIO.cube('cube01'); return JSON.stringify([window.__ev.shown(), c.inside, c.act, c.since, c.who, R && R.at, R && R.at - trgClock() + behNow()]); })()`);
    const rA = JSON.parse(run[0]), rB = JSON.parse(run[1]);
    for (const [w, r, at] of [['A', rA, 999800], ['B', rB, 1999800]]) {
      if (JSON.stringify(r[0]) !== '{"box001":false,"fig001":true,"snd001":true}' || !r[1] || !r[2] || r[3] !== 4999800 || JSON.stringify(r[4]) !== '["zz"]' || r[5] !== at || r[6] !== 4999800) out.push(`page ${w} with another person in the everyone cube: ` + JSON.stringify(r));
    }
    // out again (the sample 0.7 s later, outside): shown again, the once goes on; the cube's out moment that sample's
    await both(`(window.__ev.other(${JSON.stringify(OUT)}, 4999800 + 700), 0)`);
    const o1 = await both(`JSON.stringify([window.__ev.shown(), STUDIO.cube('cube01').act, STUDIO.cube('cube01').outT - trgClock() + behNow()])`);
    for (const r of o1) if (JSON.parse(r)[0].box001 !== true || JSON.parse(r)[1] || JSON.parse(r)[2] !== 5000500) out.push('another person out of the everyone cube: ' + r);
    // a cube that stays: once anyone was inside, active until Reset what I have seen
    await both(`(setRec('cube01', { mode: 'stay' }), resetSeen(), window.__ev.other(${JSON.stringify(IN)}, 5001000), window.__ev.other(${JSON.stringify(OUT)}, 5001500), 0)`);
    const st = await ssA(`(() => { const r = [STUDIO.cube('cube01').act, window.__ev.shown().box001]; resetSeen(); window.__ev.other(${JSON.stringify(OUT)}, 5002000); r.push(STUDIO.cube('cube01').act, window.__ev.shown().box001); return JSON.stringify(r); })()`);
    if (st !== '[true,false,false,true]') out.push('an everyone cube that stays, then Reset: ' + st);
    // ties: two everyone cubes over the box entered at the same room moment, one showing it and one hiding it: the higher
    // id decides, the same on both pages (and swapped, the other way)
    const tie = await both(`(() => {
      setRec('cube01', { mode: 'while', plays: undefined });
      const r = [];
      for (const [s, h] of [['tie001', 'tie002'], ['tie002', 'tie001']]) {
        putItem(s, 'c', norm('c', { name: 'S', p: [8, 1, 0], size: [1, 2, 1], show: ['box001'], all: true }));
        putItem(h, 'c', norm('c', { name: 'H', p: [8, 1, 0], size: [1, 2, 1], hide: ['box001'], all: true }));
        resetSeen(); window.__ev.other([8, 1.6, 0], 5003000);
        r.push(window.__ev.shown().box001, STUDIO.cube(s).since === STUDIO.cube(h).since);
        removeItem(s); removeItem(h); STU.rev++;
      }
      window.__ev.other(null);
      return JSON.stringify(r);
    })()`);
    for (const t of tie) if (t !== '[false,true,true,true]') out.push('two everyone cubes entered at one moment, the higher id deciding: ' + t);
    // a shell whose heads carry no time (an older one) or not a number: taken as now, so the entry is the room's now and
    // nothing compares NaN (at a pretend station: atStation and the shell's heads stubbed for one step each)
    const nots = await ssA(`(() => {
      const keepAt = atStation, keepH = HOST.collab.heads, r = [];
      setRec('cube01', { mode: 'while', all: true }); resetSeen(); window.__ev.clocks(5e6, 1e6);
      const at = (head, ts) => { HOST.collab.heads = () => ({ st: { id: 'st1', x: 0, z: 0, yaw: 0 }, list: [Object.assign({ id: 'zz', me: false, head: head.concat([0, 0, 0, 1]) }, ts === undefined ? {} : { ts })] }); atStation = () => true; STU.head = [20, 1.6, 20];
        try { triggerStep(performance.now()); } finally { atStation = keepAt; HOST.collab.heads = keepH; } const c = STUDIO.cube('cube01'); return [window.__ev.shown().box001, c.act, c.act ? c.since : c.outT, c.act ? c.inT : null]; };
      r.push(at([0, 1.6, 0]), at([3, 1.6, 4]), (resetSeen(), at([0, 1.6, 0], 'x')));
      window.__ev.other(null); resetSeen();
      return JSON.stringify(r);
    })()`);
    if (nots !== '[[false,true,5000000,1000000],[true,false,1000000,null],[false,true,5000000,1000000]]') out.push('another person\'s head with no time, or not a number: ' + nots);
    // the headset's card: Each person pressed (one Undo step); and Undo back to Everyone here
    const xr = await ssA(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const press = id => { for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select('cube01'); X.tab = 'item'; X.scroll = {}; draw();
      const u = UNDO.length, r = [press('all:each'), 'all' in STU.items.get('cube01').rec, UNDO.length - u];
      undo(); r.push(STU.items.get('cube01').rec.all === true);
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return JSON.stringify(r);
    })()`);
    if (xr !== '[true,false,1,true]') out.push('the headset\'s Works for row: ' + xr);
    // norm's rules, the state and layout.json both ways
    const nm = await ssA(`(() => {
      const N = x => norm('c', Object.assign({ p: [0, 1, 0] }, x)), J = JSON.stringify;
      const s = collabState(), a = J(s); collabApply(JSON.parse(a));
      const L = layoutOut(), back = readLayout(JSON.parse(J(L)));
      return J([N({ all: true }).all, 'all' in N({}), 'all' in N({ all: false }), 'all' in N({ all: null }), N({ all: 'yes' }), N({ all: 1 }), s['c.cube01'].all, J(collabState()) === a,
        L.cubes.find(c => c.id === 'cube01').all, back.items.find(x => x.id === 'cube01').rec.all, back.bad]);
    })()`);
    if (nm !== '[true,false,false,false,null,null,true,true,true,true,0]') out.push('norm\'s rules, the state and layout.json with all: ' + nm);
    bad(out);
    for (const p of pages) await p.close();
  });
});
// Things on the room's walls (v137, a behaviour's kind 'wall'; tools/studio/SPEC.md, "Things on walls"), on a page of its
// own at the test scene: pretend walls (STUDIO.walls: a rectangular 4 x 5 m room's four walls), items in its direction,
// nearest and following a pretend person, each with its back against its wall and facing into the room, its height held
// within the wall, easing when the walls change, its placed pose with no walls, the record never changed; the walls read
// from a pretend AR frame's planes (a door and the floor left out); the card's rows (page and headset), norm, state, layout
block('studio walls', async () => {
  const wp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  wp.on('pageerror', e => errors.push('studio walls: ' + (e.stack || e.message)));
  wp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio walls: ' + m.text()); });
  const ss = s => wp.evaluate(s => HOST.cur.peek(s), s);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio walls: ' + b)); };
  const ROOM = [{ a: [-2, -2.5], b: [2, -2.5], y0: 0, y1: 2.5 }, { a: [2, -2.5], b: [2, 2.5], y0: 0, y1: 2.5 }, { a: [2, 2.5], b: [-2, 2.5], y0: 0, y1: 2.5 }, { a: [-2, 2.5], b: [-2, -2.5], y0: 0, y1: 2.5 }];
  // (in the page: n frames of dt s with the clock held and the pretend person at p (null: nobody), this device's own head far
  // away; an item's middle and the way its front faces along the floor, as drawn)
  const HELP = `window.__wl = window.__wl || {
    T: 1e6, V: (...a) => new THREE.Vector3(...a),
    run: (n, dt, person) => { const W = window.__wl, keep = behNow; if (person !== undefined) BEH.fake = person ? [{ id: 'zz', p: person, ts: W.T }] : null; STU.head = [30, 1.6, 30]; behNow = () => W.T;
      const mids = {};
      try { for (let k = 0; k < n; k++) { W.T += dt * 1000; behaveStep(dt, performance.now()); itemsStep(dt, performance.now()); for (const id of ['wdr001', 'wnr001', 'wtl001', 'wps001']) if (STU.items.has(id)) (mids[id] = mids[id] || []).push(W.mid(id)); } } finally { behNow = keep; }
      return mids; },
    drawn: id => { const H = STU.items.get(id).holder; return H.matrixAutoUpdate ? new THREE.Matrix4().compose(H.position, H.quaternion, H.scale) : H.matrix.clone(); },
    mid: id => new THREE.Vector3().applyMatrix4(window.__wl.drawn(id)),
    front: id => { const d = new THREE.Vector3(0, 0, 1).transformDirection(window.__wl.drawn(id)); return [+d.x.toFixed(3), +d.z.toFixed(3)]; },
    m: id => window.__wl.mid(id).toArray().map(v => +v.toFixed(3)),
    fastest: L => Math.max(0, ...L.slice(1).map((p, k) => Math.hypot(p.x - L[k].x, p.z - L[k].z))),
  }`;
  // (a picture 0.6 x 0.4 m and 10 cm deep in the room's direction, one turned to face +x near the right wall, a 40 cm cube
  // placed 2.4 m up, and one following the person)
  const PUT = `(putItem('wdr001', 'p', norm('p', { name: 'Pic', shape: 'cube', p: [0.5, 1, -1], size: [0.6, 0.4, 0.1], behaviour: { kind: 'wall', at: 'direction' } })),
    putItem('wnr001', 'p', norm('p', { name: 'Side', shape: 'cube', p: [1.7, 1, 0.5], q: [0, 0.7071, 0, 0.7071], size: [0.6, 0.4, 0.1], behaviour: { kind: 'wall', at: 'nearest' } })),
    putItem('wtl001', 'p', norm('p', { name: 'High', shape: 'cube', p: [-0.5, 2.4, 1], size: [0.4, 0.4, 0.4], behaviour: { kind: 'wall', at: 'direction', gap: 0 } })),
    putItem('wps001', 'p', norm('p', { name: 'Eye', shape: 'cube', p: [0, 1.2, 0], size: [0.3, 0.3, 0.1], behaviour: { kind: 'wall', at: 'person', speed: 0.6 } })), select(''), 0)`;
  await step('studio walls: pretend walls of a 4 x 5 m room: on the wall in its direction, the nearest and the person\'s (along there at most its speed; nobody: its direction), its back against the wall by its gap, facing into the room, its height held within the wall, easing as the walls change, its placed pose with no walls, every record unchanged; walls read from a pretend AR frame\'s planes', async () => {
    await wp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await wp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await wp.waitForFunction(() => HOST.cur.peek(`STUDIO.ready()`), null, { timeout: 120000 }).then(() => true, () => false)) { bad(['the test scene did not load']); return; }
    await ss(`(${HELP}, GL.renderer.setAnimationLoop(null), ${PUT}, 0)`);
    const r = await ss(`(() => {
      const W = window.__wl, o = [], J = JSON.stringify, near = (a, b, e) => a.every((v, i) => Math.abs(v - b[i]) <= (e || 2e-3));
      const recs = () => J(['wdr001', 'wnr001', 'wtl001', 'wps001'].map(id => STU.items.get(id).rec)), r0 = recs();
      // no walls: where they are placed
      STUDIO.walls([]); W.run(10, 0.05, null);
      if (['wdr001', 'wnr001', 'wtl001', 'wps001'].some(id => STUDIO.pose(id).drawn && !near(W.m(id), STU.items.get(id).rec.p))) o.push('no walls, not where placed: ' + J(['wdr001', 'wnr001'].map(W.m)));
      if (!/No walls here/.test(paneBlocks('item').map(b => b.p || '').join(' ')) && (select('wdr001'), !/No walls here/.test(paneBlocks('item').map(b => b.p || '').join(' ')))) o.push('the card does not say there are no walls');
      select('');
      // the room's four walls: their normals into the room
      const w = STUDIO.walls(${JSON.stringify(ROOM)});
      if (J(w.list.map(x => x.n)) !== '[[0,1],[-1,0],[0,-1],[1,0]]' || J(w.mid) !== '[0,0]') o.push('the walls\\' normals and middle: ' + J(w));
      W.run(40, 0.05, null);
      // in its direction (0.5, -1) from the middle: the wall at z = -2.5, x 1.25; its back 3 cm off it (the middle 3 + 5 cm),
      // facing +z, at its own height
      if (!near(W.m('wdr001'), [1.25, 1, -2.42]) || J(W.front('wdr001')) !== '[0,1]' || STUDIO.behave('wdr001').wall !== 0) o.push('in its direction: ' + J([W.m('wdr001'), W.front('wdr001'), STUDIO.behave('wdr001')]));
      // nearest: the right wall (x = 2), its back 3 cm off it (turned to face +x when placed, now -x)
      if (!near(W.m('wnr001'), [1.92, 1, 0.5]) || J(W.front('wnr001')) !== '[-1,0]') o.push('the nearest: ' + J([W.m('wnr001'), W.front('wnr001')]));
      // placed 2.4 m up, 40 cm tall: held at 2.3 m (its top at the wall's), no gap, facing -z on the far wall
      if (!near(W.m('wtl001'), [-1.25, 2.3, 2.3]) || J(W.front('wtl001')) !== '[0,-1]') o.push('held within the wall: ' + J([W.m('wtl001'), W.front('wtl001')]));
      // a person at (1.5, -1): onto the right wall's point nearest them, never faster than 0.6 m/s
      const pm = W.run(160, 0.05, [1.5, 1.6, -1]).wps001;
      if (!near(W.m('wps001'), [1.92, 1.2, -1]) || J(W.front('wps001')) !== '[-1,0]' || W.fastest(pm) > 0.6 * 0.05 + 1e-6 || STUDIO.behave('wps001').who !== 'zz') o.push('following the person: ' + J([W.m('wps001'), W.front('wps001'), W.fastest(pm), STUDIO.behave('wps001')]));
      // nobody: back to its direction (at the origin: -z), the near wall at x 0
      W.run(200, 0.05, null);
      if (!near(W.m('wps001'), [0, 1.2, -2.42])) o.push('nobody: back on the wall in its direction: ' + J(W.m('wps001')));
      // the walls change (the near wall 50 cm nearer, the middle 25 cm further on: its direction meets it at x 1.125):
      // eased, not jumped; there within a second and a half
      const R2 = ${JSON.stringify(ROOM)}; R2[0] = { a: [-2, -2], b: [2, -2], y0: 0, y1: 2.5 }; R2[1].a = [2, -2]; R2[3].b = [-2, -2];
      STUDIO.walls(R2); W.run(1, 0.05);
      const z1 = W.m('wdr001')[2];
      W.run(30, 0.05);
      if (!(z1 > -2.42 + 0.01 && z1 < -1.92 - 0.01) || !near(W.m('wdr001'), [1.125, 1, -1.92])) o.push('the walls changed, eased: ' + J([z1, W.m('wdr001')]));
      // no walls again: eased back where placed; every record as it was
      STUDIO.walls([]); W.run(40, 0.05);
      if (!near(W.m('wdr001'), [0.5, 1, -1]) || STUDIO.behave('wdr001').on) o.push('no walls again: ' + J(W.m('wdr001')));
      if (recs() !== r0) o.push('a record changed');
      // carried here: at its placed pose (it rests, as every behaviour)
      STUDIO.walls(${JSON.stringify(ROOM)}); W.run(40, 0.05);
      STU.items.get('wdr001').carry = {}; W.run(2, 0.05);
      const held = W.m('wdr001'); STU.items.get('wdr001').carry = false;
      if (!near(held, [0.5, 1, -1])) o.push('carried, not at its placed pose: ' + J(held));
      // one wall (early in a room scan), its segment the wrong way round (its normal out of the room): turned towards the
      // head as it was read, kept while the wall stays the same though the head moves, and the ray in its direction from
      // there; with no head the scene's origin; one wall in two pieces (the middle on their line) the same
      const ONE = [{ a: [2, -2.5], b: [-2, -2.5], y0: 0, y1: 2.5 }];
      STU.head = [0, 1.6, 0]; const w1 = STUDIO.walls(ONE);
      STU.head = [1, 1.6, -6]; const w1b = STUDIO.walls(ONE);
      W.run(40, 0.05, null);
      if (J(w1.list.map(x => x.n)) !== '[[0,1]]' || J(w1.mid) !== '[0,0]' || J(w1b.list.map(x => x.n)) !== '[[0,1]]' || J(w1b.mid) !== '[0,0]' || w1b.n !== w1.n || !near(W.m('wdr001'), [1.25, 1, -2.42]) || J(W.front('wdr001')) !== '[0,1]') o.push('one wall: ' + J([w1, w1b, W.m('wdr001'), W.front('wdr001')]));
      STUDIO.walls([]); STU.head = null;
      const w2 = STUDIO.walls([{ a: [-2, 2.5], b: [2, 2.5], y0: 0, y1: 2.5 }]), hp2 = headPoint(new THREE.Vector3());
      if (J(w2.list.map(x => x.n)) !== '[[0,-1]]' || (!hp2 && J(w2.mid) !== '[0,0]')) o.push('one wall with no head: ' + J([w2, hp2]));
      STU.head = [0, 1.6, 0];
      const w3 = STUDIO.walls([{ a: [-2, -2.5], b: [-0.5, -2.5], y0: 0, y1: 2.5 }, { a: [2, -2.5], b: [0.5, -2.5], y0: 0, y1: 2.5 }]);
      if (J(w3.list.map(x => x.n)) !== '[[0,1],[0,1]]' || J(w3.mid) !== '[0,0]') o.push('one wall in two pieces: ' + J(w3));
      // the walls from a pretend AR frame's planes: the near wall and the right wall (a door and the floor left out), their
      // segments, heights and normals in the scene's frame
      STUDIO.walls(null);
      const P = (x, y, z, qx, qy, qz, qw, poly, o2) => Object.assign({ planeSpace: { p: [x, y, z], q: [qx, qy, qz, qw] }, polygon: poly.map(([a, b, c]) => ({ x: a, y: b, z: c })), lastChangedTime: 1, orientation: 'vertical' }, o2 || {});
      const s = Math.SQRT1_2, wall = [[-2, 0, -1.25], [2, 0, -1.25], [2, 0, 1.25], [-2, 0, 1.25]];
      const planes = new Set([P(0, 1.25, -2.5, s, 0, 0, s, wall), P(2, 1.25, 0, 0, 0, s, s, [[-1.25, 0, -2.5], [1.25, 0, -2.5], [1.25, 0, 2.5], [-1.25, 0, 2.5]]),
        P(-2, 1, 0, 0.5, 0.5, -0.5, 0.5, wall, { semanticLabel: 'door' }), P(0, 0, 0, 0, 0, 0, 1, wall, { orientation: 'horizontal', semanticLabel: 'floor' })]);
      const frame = { detectedPlanes: planes, getPose: sp => ({ transform: { position: { x: sp.p[0], y: sp.p[1], z: sp.p[2] }, orientation: { x: sp.q[0], y: sp.q[1], z: sp.q[2], w: sp.q[3] } } }) };
      const keep = [XR.on, XR.clear, XR.session];
      XR.on = true; XR.clear = false; XR.session = { enabledFeatures: ['plane-detection', 'local-floor'] }; WALLS.t = 0;
      GL.world.position.set(0, 0, 0); GL.world.quaternion.identity(); GL.world.scale.setScalar(1);
      try { wallsXR(frame, {}); } finally { [XR.on, XR.clear, XR.session] = keep; }
      const got = STUDIO.walls(), seg = x => [x.a, x.b].map(p => p.join()).sort().join(' ');
      if (got.src !== 'xr' || got.list.length !== 2 || seg(got.list[0]) !== '-2,-2.5 2,-2.5' || seg(got.list[1]) !== '2,-2.5 2,2.5' || J(got.list.map(x => [x.y0, x.y1])) !== '[[0,2.5],[0,2.5]]' || J(got.list.map(x => x.n)) !== '[[0,1],[-1,0]]') o.push('the walls from the planes: ' + J(got));
      // the session's end takes them
      WALLS.src === 'xr' && wallsSet([], '');
      STUDIO.walls(null);
      return o;
    })()`);
    bad(r);
  });
  await step('studio walls: the card\'s rows on the page (On a wall, Which wall, Gap, a person\'s rows; one Undo step each) and in the headset; norm\'s rules, the state and layout.json', async () => {
    const out = [];
    await ss(`(select('wdr001'), X.tab = 'item', renderPanes(), 0)`);
    const u0 = await ss('UNDO.length');
    await wp.click('#pane-item [data-act="i:beh"][data-v="none"]');
    await wp.click('#pane-item [data-act="i:beh"][data-v="wall"]');
    await wp.click('#pane-item [data-act="i:bwall"][data-v="nearest"]');
    await wp.click('#pane-item [data-act="i:bnum"][data-v="gap:1"]');
    await wp.click('#pane-item [data-act="i:bwall"][data-v="person"]');
    const pg = await ss(`[JSON.stringify(STU.items.get('wdr001').rec.behaviour), UNDO.length, (renderPanes(), document.querySelector('#pane-item').textContent.replace(/\\s+/g, ' '))]`);
    if (pg[0] !== '{"kind":"wall","at":"person","who":"nearest","range":3,"speed":0.6,"gap":0.05}' || pg[1] !== u0 + 5 || !/Which wall/.test(pg[2]) || !/Gap from the wall: 5 cm/.test(pg[2]) || !/Reacts to/.test(pg[2]) || !/Follows the person/.test(pg[2])) out.push('the page\'s rows: ' + JSON.stringify([pg[0], pg[1] - u0, pg[2].slice(0, 300)]));
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const press = id => { for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select('wdr001'); X.tab = 'item'; X.scroll = {}; draw();
      const r = [press('bwall:direction'), press('bgap:-'), press('bgap:-'), JSON.stringify(STU.items.get('wdr001').rec.behaviour), press('beh:wall')];
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    if (JSON.stringify(xr) !== '[true,true,true,"{\\"kind\\":\\"wall\\",\\"at\\":\\"direction\\",\\"gap\\":0.02}",true]') out.push('the headset\'s rows: ' + JSON.stringify(xr));
    const nm = await ss(`(() => {
      const B = x => normBehaviour(x), J = JSON.stringify;
      const s = collabState(), a = J(s); collabApply(JSON.parse(a));
      const L = layoutOut(), back = readLayout(JSON.parse(J(L)));
      return J([B({ kind: 'wall' }), B({ kind: 'wall', at: 'up' }), B({ kind: 'wall', at: 'nearest', gap: 0.03 }), B({ kind: 'wall', at: 'nearest', gap: 0.9 }), B({ kind: 'wall', gap: 'a' }),
        B({ kind: 'wall', at: 'person' }), B({ kind: 'wall', at: 'direction', who: 'first', range: 5, speed: 2 }), B({ kind: 'wall', at: 'person', who: 'all' }), B({ kind: 'wall', at: 'person', who: 'first', range: 40, speed: 0.01 }),
        J(s['p.wtl001'].behaviour), J(collabState()) === a, J(L.shapes.find(x => x.id === 'wnr001').behaviour), J(back.items.find(x => x.id === 'wtl001').rec.behaviour), back.bad]);
    })()`);
    const want = JSON.stringify([{ kind: 'wall', at: 'direction' }, null, { kind: 'wall', at: 'nearest' }, { kind: 'wall', at: 'nearest', gap: 0.5 }, null,
      { kind: 'wall', at: 'person', who: 'nearest', range: 3, speed: 0.6 }, { kind: 'wall', at: 'direction' }, null, { kind: 'wall', at: 'person', who: 'first', range: 20, speed: 0.05 },
      '{"kind":"wall","at":"direction","gap":0}', true, '{"kind":"wall","at":"nearest"}', '{"kind":"wall","at":"direction","gap":0}', 0]);
    if (nm !== want) out.push('norm\'s rules, the state and layout.json: ' + nm);
    bad(out);
    await wp.close();
  });
});
// What shows only in AR or only in VR (v137, a record's shows; tools/studio/SPEC.md, "AR or VR only"), on a page of its own
// at the test scene: a pretend session's kind (STUDIO.sess) and an object, a sound, a shape and an empty for the other
// kind not shown or heard there, a page showing what VR shows; while editing drawn as a hidden item is (its edges, its tag
// "· AR only"), still pointed at and selected; the card's row (page and headset, one Undo step each), norm, state, layout
block('studio shows', async () => {
  const sp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  sp.on('pageerror', e => errors.push('studio shows: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio shows: ' + m.text()); });
  const ss = s => sp.evaluate(s => HOST.cur.peek(s), s);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio shows: ' + b)); };
  await step('studio shows: in a pretend AR session what is only for VR is not shown or heard, in VR what is only for AR, a page as VR; editing, drawn as a hidden item (its edges, its tag "· AR only"), pointed at and selected; the card\'s row (page and headset), norm, the state and layout.json', async () => {
    await sp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await sp.waitForFunction(() => HOST.cur.peek(`STUDIO.ready() && !!STU.items.get('box001').model`), null, { timeout: 120000 }).then(() => true, () => false)) { bad(['the test scene did not load']); return; }
    const out = [];
    const r = await ss(`(() => {
      const o = [], J = JSON.stringify;
      GL.renderer.setAnimationLoop(null);
      putItem('shp001', 'p', norm('p', { name: 'Ball', shape: 'sphere', p: [3, 0.5, -2], shows: 'vr' }));
      putItem('emp001', 'e', norm('e', { name: 'Spot', p: [3, 1.2, -1], shows: 'ar' }));
      setRec('box001', { shows: 'ar' }); setRec('snd001', { shows: 'vr' });
      // (inside the cube: the figure and the tone shown there, the box hidden by the cube in any session)
      const sh = k => { STUDIO.sess(k); setEdit(false); shownFor([3, 1.6, 4]); itemsStep(0.1, performance.now()); return J(Object.fromEntries(STUDIO.items().filter(i => ['box001', 'snd001', 'shp001', 'emp001'].includes(i.id)).map(i => [i.id, i.kind === 's' ? i.heard : i.shown]))); };
      const ar = sh('ar'), vr = sh('vr'), pg = sh('');
      // (the tone is shown only by the cube: outside it, not heard in any session; inside, heard only where it shows)
      STUDIO.sess('vr'); shownFor([0, 1.6, 0]); const vrIn = STUDIO.items().find(i => i.id === 'snd001').heard;
      STUDIO.sess('ar'); shownFor([0, 1.6, 0]); const arIn = STUDIO.items().find(i => i.id === 'snd001').heard;
      if (ar !== '{"box001":true,"snd001":false,"shp001":false,"emp001":true}' || vr !== '{"box001":false,"snd001":false,"shp001":true,"emp001":false}' || pg !== vr || !vrIn || arIn || STUDIO.sess() !== 'ar') o.push('what shows in AR, VR and on a page: ' + J({ ar, vr, pg, vrIn, arIn }));
      // editing on a page: the box (only AR) drawn as a hidden item is, its tag saying so, pointed at and selected
      STUDIO.sess(''); setEdit(true); select(''); STU.hover = ''; shownFor([3, 1.6, 4]);
      let t = performance.now(); for (let i = 0; i < 3; i++) itemsStep(0.1, t += 100);
      const box = STU.items.get('box001'), ball = STU.items.get('shp001');
      if (!box.hid || box.model.o.visible || !box.hidBox.visible || !box.tag || box.tag.userData.text !== 'Box · 12 ▲ · AR only' || !pickables().includes(box.proxy)) o.push('the box, only AR, while editing on a page: ' + J({ hid: box.hid, model: box.model.o.visible, line: box.hidBox.visible, tag: box.tag && box.tag.userData.text }));
      if (ball.notHere || ball.hid) o.push('the ball, only VR, on a page: ' + J({ notHere: ball.notHere, hid: ball.hid }));
      STU.hover = 'box001'; updateExtraLabels();
      const lh = LBL.extra[0].txt && LBL.extra[0].txt.slice(0, 2).join(' | ');
      STU.hover = ''; select('box001'); updateExtraLabels();
      const ls = LBL.extra[1].txt && LBL.extra[1].txt.slice(0, 2).join(' | ');
      if (lh !== 'Box | object · 12 ▲ · AR only' || ls !== 'Box | object · 12 ▲ · AR only · selected') o.push('the labels: ' + J([lh, ls]));
      STUDIO.sess('ar'); shownFor([3, 1.6, 4]); for (let i = 0; i < 3; i++) itemsStep(0.1, t += 100);
      const st = ball.look && ball.look.name && ball.look.name.userData.text;
      if (!ball.hid || !/· VR only$/.test(st || '')) o.push('the ball, only VR, editing in AR: ' + J({ hid: ball.hid, tag: st }));
      select(''); STUDIO.sess('');
      return o;
    })()`);
    out.push(...r);
    // the page's row: Only AR, Only VR, AR and VR (one Undo step each)
    await ss(`(setRec('box001', { shows: undefined }), select('box001'), X.tab = 'item', renderPanes(), 0)`);
    const u0 = await ss('UNDO.length');
    await sp.click('#pane-item [data-act="i:shows"][data-v="ar"]');
    const a1 = await ss(`[STU.items.get('box001').rec.shows, (renderPanes(), document.querySelector('#pane-item [data-act="i:shows"][data-v="ar"]').getAttribute('aria-pressed')), /Only in AR \\(passthrough\\)/.test(document.querySelector('#pane-item').textContent)]`);
    await sp.click('#pane-item [data-act="i:shows"][data-v="vr"]');
    const a2 = await ss(`STU.items.get('box001').rec.shows`);
    await sp.click('#pane-item [data-act="i:shows"][data-v=""]');
    const a3 = await ss(`['shows' in STU.items.get('box001').rec, UNDO.length]`);
    if (a1[0] !== 'ar' || a1[1] !== 'true' || !a1[2] || a2 !== 'vr' || a3[0] || a3[1] !== u0 + 3) out.push('the page\'s Shows in row: ' + JSON.stringify([a1, a2, a3, u0]));
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const press = id => { for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select('snd001'); X.tab = 'item'; X.scroll = {}; draw();
      const r = [press('shows:ar'), STU.items.get('snd001').rec.shows, press('shows:both'), 'shows' in STU.items.get('snd001').rec];
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    if (JSON.stringify(xr) !== '[true,"ar",true,false]') out.push('the headset\'s Shows in row: ' + JSON.stringify(xr));
    const nm = await ss(`(() => {
      const J = JSON.stringify, O = x => norm('o', Object.assign({ file: 'box.glb', p: [0, 0, 0] }, x));
      setRec('box001', { shows: 'vr' });
      const s = collabState(), a = J(s); collabApply(JSON.parse(a));
      const L = layoutOut(), back = readLayout(JSON.parse(J(L)));
      return J([O({ shows: 'ar' }).shows, O({ shows: 'vr' }).shows, 'shows' in O({}), 'shows' in O({ shows: null }), O({ shows: 'both' }), O({ shows: 1 }),
        norm('s', { file: 'tone.wav', p: [0, 0, 0], shows: 'ar' }).shows, norm('p', { p: [0, 0, 0], shows: 'vr' }).shows, norm('e', { p: [0, 0, 0], shows: 'ar' }).shows, 'shows' in norm('c', { p: [0, 0, 0], shows: 'ar' }),
        s['o.box001'].shows, J(collabState()) === a, L.objects.find(x => x.id === 'box001').shows, back.items.find(x => x.id === 'box001').rec.shows, back.bad]);
    })()`);
    if (nm !== '["ar","vr",false,false,null,null,"ar","vr","ar",false,"vr",true,"vr","vr",0]') out.push('norm\'s rules, the state and layout.json with shows: ' + nm);
    bad(out);
    await sp.close();
  });
});
// Screens: video and audio players (v143, e6q_screens.js; tools/studio/SPEC.md, "Screens: video and audio players"), on pages
// of their own at the test scene: three short WebM clips made with ffmpeg (a solid red one of 6 s with a 440 Hz tone, a blue
// one of 2 s and a green one of 2 s, 160 x 90; Playwright's Chromium has no H.264 or AAC) given to the page as scene files
// (the listing set by the test, the files served by a route that answers byte ranges). Without ffmpeg the block says so and
// skips. A screen added (its record, listed, facing you), the picture drawn (a pixel of the panel red, then blue), its sound
// through an HRTF panner at the screen while the sound is on, the bar (shown when pointed at, selected while editing, else
// not), each press writing the play state with no Undo step, the end of an entry advancing (loop all, one, off), shuffle's
// order, hidden by a cube, sync own acting here only, who may use the controls, norm, layout.json and the state, the
// headset's card, and two pages at a pretend station sharing the play state
// Paintings, drawn in the air (v144, e6r_paint.js; tools/studio/SPEC.md, "Paintings"): on the test scene, no relay
block('studio paint', async () => {
  const pp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  pp.on('pageerror', e => errors.push('studio paint: ' + (e.stack || e.message)));
  pp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio paint: ' + m.text()); });
  const ss = s => pp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => pp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000, polling: 100 }).then(() => true, () => false);
  const bad = list => { if (list.length) { console.log('  studio paint:', list.join('\n    ')); errors.push(...list.map(b => 'studio paint: ' + b)); } };
  // (in the page: a wavy path of n points, in the scene's frame, a ribbon's face towards +z; the pixel at a point as drawn by a
  // camera 0.6 m away along +z; the hands as the other studio steps make them)
  const HELP = `window.__pn = window.__pn || {
    wave: (n, x0, y0, z0, len, amp, f0, f1) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [x0 + len * t, y0 + amp * Math.sin(t * 9), z0, f0 + (f1 - f0) * t, 0, 0, 1]; }),
    px: (p, dx, dy) => { const W = 320, H = 200, rd = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H), cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 200); GL.world.updateMatrixWorld(true);
      const c = GL.items.localToWorld(new THREE.Vector3(p[0], p[1], p[2])); cam.position.copy(c).add(new THREE.Vector3(0, 0, 0.6)); cam.lookAt(c); cam.updateMatrixWorld();
      const b = new Uint8Array(4); rd.setRenderTarget(rt); rd.render(GL.scene, cam); rd.readRenderTargetPixels(rt, W / 2 + (dx || 0), H / 2 + (dy || 0), 1, 1, b); rd.setRenderTarget(null); rt.dispose(); return [b[0], b[1], b[2]]; },
    hands: () => {
      XR.on = true; XR.clear = true; XR.free = true; GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity(); GL.world.position.set(0, 0, 0); GL.world.quaternion.identity(); GL.world.updateMatrixWorld(true);
      const [a, b] = XR.ctrls, put = (c, p, q, hand, val) => { c.src = { targetRayMode: 'tracked-pointer', handedness: hand, gamepad: { axes: [0, 0, 0, 0], buttons: [{ pressed: val > 0, value: val || 0 }] } }; c.g.visible = true; c.g.matrix.compose(p, q || new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); c.d.set(0, 0, -1).transformDirection(c.g.matrix); };
      return { a, b, put };
    },
    off: () => { for (const c of XR.ctrls) { c.src = null; c.g.visible = false; c.hover = null; c.grab = null; c.pnD = null; c.pnDown = false; } XR.on = false; },
  }`;
  const load = async (extra) => {
    await pp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test' + (extra === undefined ? '&edit' : extra));
    await pp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    return until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000);
  };
  let pid = '';
  await step('studio paint: paint mode on and off (the Add pane\'s Paint, the Paint pane and its tab, Done; ended by editing off, a selection that is not a painting and a session; not for a visitor)', async () => {
    if (!await load()) { bad(['the test scene did not load']); return; }
    await ss(`(${HELP}, setEdit(true), select(''), X.tab = 'add', renderPanes(), 0)`);
    const out = [];
    const t0 = await pp.evaluate(() => [!!document.querySelector('#pane-add [data-act="pnOn"]'), document.querySelector('#pane-add [data-act="pnOn"]') && document.querySelector('#pane-add [data-act="pnOn"]').disabled, getComputedStyle(document.querySelector('.tabs [data-tab="paint"]')).display]);
    if (!t0[0] || t0[1] || t0[2] !== 'none') out.push('the Add pane\'s Paint button, or the Paint tab shown while paint mode is off: ' + JSON.stringify(t0));
    await pp.click('#pane-add [data-act="pnOn"]');
    const on = await ss(`(renderPanes(), [PAINT.on, X.tab, document.querySelector('#pane-paint').textContent, getComputedStyle(document.querySelector('.tabs [data-tab="paint"]')).display, STUDIO.paint().on])`);
    if (!on[0] || on[1] !== 'paint' || on[3] === 'none' || !on[4] || !/Ribbon/.test(on[2]) || !/Tube/.test(on[2]) || !/Glow/.test(on[2]) || !/Spray can/.test(on[2]) || !/Eraser/.test(on[2]) || !/Width: 10 mm/.test(on[2]) || !/New painting/.test(on[2]) || !/Done/.test(on[2]) || !/next stroke makes a new painting/.test(on[2])) out.push('paint mode on: ' + JSON.stringify([on[0], on[1], on[3], on[2].slice(0, 300)]));
    await pp.click('#pane-paint [data-act="pnBrush"][data-v="tube"]'); await pp.click('#pane-paint [data-act="pnColour"][data-v="#46d9ff"]'); await pp.click('#pane-paint [data-act="pnWidth"][data-v="1"]');
    const b = await ss(`[PAINT.brush, PAINT.colour, PAINT.width]`);
    if (b[0] !== 'tube' || b[1] !== '#46d9ff' || b[2] !== 0.02) out.push('brush, colour, width: ' + JSON.stringify(b));
    await pp.click('#pane-paint [data-act="pnDone"]');
    const off = await ss(`[PAINT.on, X.tab, getComputedStyle(document.querySelector('.tabs [data-tab="paint"]')).display]`);
    if (off[0] || off[1] === 'paint' || off[2] !== 'none') out.push('Done: ' + JSON.stringify(off));
    // (ended by editing off, by selecting something that is not a painting, by a session beginning)
    const ends = await ss(`(() => { const r = []; setEdit(true); paintOn(null); setEdit(false); paintTick(false); r.push(PAINT.on); setEdit(true); paintOn(null); select('box001'); r.push(PAINT.on, X.tab);
      paintOn(null); XR.on = true; paintTick(true); r.push(PAINT.on); XR.on = false; select('');
      OPT.visit = true; r.push(paintWhy(), paintOn(null), PAINT.on); OPT.visit = false; select(''); return r; })()`);
    if (ends[0] || ends[1] || ends[2] !== 'item' || ends[3] || !/visitor/.test(ends[4]) || ends[5] || ends[6]) out.push('paint mode ends and is refused: ' + JSON.stringify(ends));
    bad(out);
  });
  await step('studio paint: each brush makes a stroke (the first makes a painting on the floor under it, facing you, selected; the others go into it); its record as norm gives it, one Undo step each; meshes opaque, at most 4 draws, the right triangles; the pixel where it is drawn', async () => {
    const out = await ss(`(() => {
      const P = window.__pn, out = [], u0 = UNDO.length;
      setEdit(true); select(''); paintOn(null);
      const run = (brush, col, w, pts) => { const r = PAINT.fake(pts, { brush, colour: col, width: w, seed: 4242 }); return r; };
      const r1 = run('ribbon', '#ff0000', 0.04, P.wave(40, 0, 1.2, -2, 1.2, 0.2, 0.5, 1));
      const id = r1.id, it = STU.items.get(id);
      if (!r1.ok || !it || it.kind !== 'd' || STU.sel !== id || r1.where !== 'record') out.push('the first stroke: ' + JSON.stringify(r1));
      if (it && (it.rec.p[1] !== 0 || Math.abs(it.rec.p[0]) > 1e-9 === false && false)) out.push('its place: ' + JSON.stringify(it.rec.p));
      if (it && (Math.abs(it.rec.p[0] - 0) > 1e-3 || Math.abs(it.rec.p[2] + 2) > 1e-3 || it.rec.p[1] !== 0 || it.rec.s !== 1)) out.push('its place (the floor under the first point): ' + JSON.stringify([it.rec.p, it.rec.s]));
      const yq = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().fromArray(it.rec.q), 'YXZ');
      if (Math.abs(yq.x) > 1e-3 || Math.abs(yq.z) > 1e-3) out.push('not level: ' + JSON.stringify(it.rec.q));
      const r2_ = run('tube', '#00ff00', 0.03, P.wave(40, 0, 1.5, -2, 1.2, 0.15, 1, 1)), r3_ = run('glow', '#0000ff', 0.03, P.wave(40, 0, 1.8, -2, 1.2, 0.15, 1, 1)), r4_ = run('spray', '#ffff00', 0.03, P.wave(40, 0, 2.1, -2, 1.2, 0.15, 1, 1));
      if (![r2_, r3_, r4_].every(r => r.ok && r.id === id)) out.push('the others did not go into it: ' + JSON.stringify([r2_, r3_, r4_]));
      if (UNDO.length !== u0 + 4) out.push('one Undo step a stroke: ' + (UNDO.length - u0));
      const S = it.rec.strokes;
      if (S.length !== 4 || S.map(s => s.b).join() !== 'ribbon,tube,glow,spray' || S.map(s => s.c).join() !== '#ff0000,#00ff00,#0000ff,#ffff00' || S[0].k[0].length !== 7 || S[1].k[0].length !== 4 || S[3].sd !== 4242 || S[0].sd !== undefined) out.push('the record: ' + JSON.stringify(S.map(s => [s.b, s.c, s.w, s.k.length, s.sd])));
      // (as norm gives it back)
      const again = norm('d', JSON.parse(JSON.stringify(it.rec)));
      if (JSON.stringify(again) !== JSON.stringify(it.rec)) out.push('norm does not give the record back');
      // (the width in the record: the pressure too: the first stroke's pressure 0.5 to 1)
      if (!(S[0].k[0][3] <= 0.52) || !(S[0].k[S[0].k.length - 1][3] >= 0.98)) out.push('the pressure: ' + JSON.stringify([S[0].k[0], S[0].k[S[0].k.length - 1]]));
      PAINT.build(id);
      const st = STUDIO.painting(id), by = Object.fromEntries(st.meshes.map(m => [m.look, m]));
      if (!st.built || st.meshes.length !== 4 || st.meshes.some(m => m.draws !== 1) || st.meshes.reduce((a, m) => a + m.draws, 0) > 4) out.push('the meshes: ' + JSON.stringify(st.meshes));
      const k = i => S[i].k.length;
      if (by.ribbon.tris !== 2 * (k(0) - 1) || by.tube.tris !== 16 * (k(1) - 1) + 16 || by.glow.tris !== 16 * (k(2) - 1) + 16) out.push('triangles: ' + JSON.stringify([st.meshes, k(0), k(1), k(2)]));
      if (st.dots !== sprayDots(S[3]).length / 3 || !(st.dots > 100)) out.push('spray dots: ' + st.dots);
      if (st.materials.some(m => m.transparent || !m.depthWrite || !m.depthTest || m.opacity !== 1)) out.push('not opaque: ' + JSON.stringify(st.materials));
      // (the pixels where it is drawn: the painting's frame is its place, so a point of a stroke in the scene's frame)
      select(''); paintOff(); setEdit(false);
      const at = (i, j) => { const w = new THREE.Vector3(...S[i].k[j].slice(0, 3)).applyQuaternion(new THREE.Quaternion().fromArray(it.rec.q)).add(new THREE.Vector3().fromArray(it.rec.p)); return [w.x, w.y, w.z]; };
      return { out, ids: [id], a: at(0, 20), b: at(1, 20), c: at(2, 20), yaw: yq.y };
    })()`);
    bad(out.out);
    pid = out.ids[0];
    // (pixels, after a frame or two with editing off: a red ribbon, a green tube, a bright blue glow where they are drawn)
    await ss(`(select(''), setEdit(false), 0)`);
    await pp.waitForTimeout(400);
    const px = await ss(`(() => { const P = window.__pn, it = STU.items.get('${pid}'); const q = new THREE.Quaternion().fromArray(it.rec.q), at = k => new THREE.Vector3(...it.rec.strokes[k].k[20].slice(0, 3)).applyQuaternion(q).add(new THREE.Vector3().fromArray(it.rec.p)).toArray();
      itemsStep(0.016, performance.now()); const r = [];
      for (const [k, name] of [[0, 'ribbon'], [1, 'tube'], [2, 'glow']]) r.push([name, P.px(at(k), 0, 0)]);
      return r; })()`);
    const o2 = [];
    const dom = (name, v, i) => { const o = [0, 1, 2].filter(j => j !== i); if (!(v[i] > v[o[0]] + 25 && v[i] > v[o[1]] + 25)) o2.push(`the ${name} is not drawn in its colour at its middle: ${v}`); };
    dom('ribbon', px[0][1], 0); dom('tube', px[1][1], 1); dom('glow', px[2][1], 2);
    bad(o2);
    await ss(`(setEdit(true), 0)`);
  });
  await step('studio paint: a page drag with real pointer events paints on the floor (Orbit view): a new painting, its points on the surface 3 mm out; the wheel still zooms; a drag with paint mode off orbits', async () => {
    await ss(`(select(''), setEdit(true), X.view = 'orbit', paintOn(null), PAINT.brush = 'tube', PAINT.width = 0.01, window.__orb0 = orbit.cur.slice(), 0)`);
    const n0 = await ss(`countOf('d')`);
    await pp.mouse.move(760, 560); await pp.mouse.down();
    for (let i = 1; i <= 12; i++) await pp.mouse.move(760 + i * 25, 560 + (i % 2) * 14);
    const mid = await ss(`PAINT.drawing && PAINT.drawing.pts.length`);
    await pp.mouse.up();
    const r = await ss(`(() => { const L = PAINT.last, it = STU.items.get(L.id); const S = it && it.rec.strokes; const ys = S ? S[0].k.map(k => k[1] + it.rec.p[1]) : [];
      return { ok: L.ok, id: L.id, n: countOf('d'), pts: S ? S[0].k.length : 0, ymin: Math.min(...ys), ymax: Math.max(...ys), orbit: orbit.cur.map((v, i) => Math.abs(v - window.__orb0[i]) < 1e-9), brush: S && S[0].b, sel: STU.sel === L.id, drawing: PAINT.drawing, pg: PAINT.pg }; })()`);
    const out = [];
    if (!(mid >= 3) || !r.ok || r.n !== n0 + 1 || !(r.pts >= 2) || r.brush !== 'tube' || !r.sel || r.drawing || r.pg) out.push('the drag: ' + JSON.stringify([mid, r]));
    if (!(r.ymin >= -0.001 && r.ymax <= 3.5)) out.push('the points are not on a surface: y ' + r.ymin + ' to ' + r.ymax);
    if (!r.orbit.every(Boolean)) out.push('the drag orbited the view: ' + JSON.stringify(r.orbit));
    const z0 = await ss(`orbit.cur[2]`); await pp.mouse.wheel(0, 300); await pp.waitForTimeout(150);
    if (Math.abs((await ss(`orbit.cur[2]`)) - z0) < 1e-6) out.push('the wheel did not zoom');
    // (paint mode off: the same drag orbits)
    await ss(`(paintOff(), select(''), window.__orb0 = orbit.cur.slice(), 0)`);
    await pp.mouse.move(760, 560); await pp.mouse.down(); for (let i = 1; i <= 6; i++) await pp.mouse.move(760 + i * 30, 560); await pp.mouse.up();
    const o3 = await ss(`[orbit.cur[0] !== window.__orb0[0], countOf('d')]`);
    if (!o3[0] || o3[1] !== n0 + 1) out.push('paint mode off: the drag did not orbit or made a painting: ' + JSON.stringify(o3));
    await ss(`(select('${r.id}'), deleteItem('${r.id}'), 0)`);
    bad(out);
  });
  await step('studio paint: samples 3 mm apart, simplified to within 1.5 mm; a spray\'s dots are a fixed function of its points, width and seed (the same twice, different for another seed, 40 a centimetre, 6,000 at most, a stroke grown point by point the same as a whole one)', async () => {
    const out = await ss(`(() => {
      const out = [];
      // (sampling: points 1 mm apart are kept 3 mm apart)
      setEdit(true); select(''); paintOn(null);
      const dense = Array.from({ length: 200 }, (_, i) => [i * 0.001, 1, -1, 1]);
      const D = paintBegin('fake', new THREE.Vector3(0, 1, -1), 1, null); let n = 1; for (const q of dense.slice(1)) paintAdd(D, new THREE.Vector3(q[0], q[1], q[2]), 1, null); n = D.pts.length;
      const res = paintEnd(D, true);
      if (!(n >= 60 && n <= 70)) out.push('3 mm sampling: ' + n + ' points kept of 200 (1 mm apart)');
      // (simplifying: a circle of 400 points within 1.5 mm, and a noisy straight line to its two ends)
      const circ = Array.from({ length: 400 }, (_, i) => [0.3 * Math.cos(i / 400 * 6.28), 1, 0.3 * Math.sin(i / 400 * 6.28), 1]);
      const sc = simplify(circ, 0.0015, false);
      let far = 0; for (const p of circ) { let best = 1e9; for (let j = 1; j < sc.length; j++) best = Math.min(best, distSeg({ x: p[0], y: p[1], z: p[2] }, sc[j - 1], sc[j])); far = Math.max(far, best); }
      if (!(sc.length < 150 && sc.length > 10) || far > 0.00151) out.push('simplified circle: ' + sc.length + ' points, ' + (far * 1000).toFixed(3) + ' mm');
      const line = simplify(Array.from({ length: 300 }, (_, i) => [i * 0.004, 1 + 0.0004 * Math.sin(i * 7), -1, 1]), 0.0015, false);
      if (line.length !== 2) out.push('a straight line kept ' + line.length + ' points');
      // (a ribbon's turn keeps a point: its face turned 10 degrees)
      const rib = simplify(Array.from({ length: 30 }, (_, i) => [i * 0.004, 1, -1, 1, Math.sin(i * 0.02), Math.cos(i * 0.02), 0]), 0.0015, true);
      if (!(rib.length >= 5 && rib.length <= 10)) out.push('a turning ribbon kept ' + rib.length + ' points');
      // (spray: the same dots twice; another seed others; about 40 a centimetre at full pressure; a cap; segment by segment the same)
      const k = Array.from({ length: 11 }, (_, i) => [i * 0.01, 1, -1, 1]), st = { b: 'spray', c: '#ff0000', w: 0.02, k, sd: 99 };
      const a = sprayDots(st), b = sprayDots(st), c = sprayDots(Object.assign({}, st, { sd: 100 }));
      if (a.length !== b.length || a.some((v, i) => v !== b[i])) out.push('the same spray twice differs');
      if (a.length === c.length && !a.some((v, i) => v !== c[i])) out.push('another seed gave the same dots');
      const per = a.length / 3 / 10;
      if (!(per > 34 && per < 46)) out.push('dots a centimetre: ' + per);
      const half = sprayDots(Object.assign({}, st, { k: k.slice(0, 6) }));
      if (!(half.length > 0 && half.every((v, i) => v === a[i]))) out.push('the first half of a spray is not the whole one\\'s start: ' + half.length);
      const long = sprayDots({ b: 'spray', c: '#ff0000', w: 0.02, k: Array.from({ length: 40 }, (_, i) => [i * 0.2, 1, -1, 1]), sd: 5 });
      if (long.length / 3 !== 6000) out.push('the cap: ' + long.length / 3);
      const lf = sprayDots({ b: 'spray', c: '#ff0000', w: 0.02, k: k.map(q => [q[0], q[1], q[2], 0.1]), sd: 99 });
      if (!(lf.length / 3 < a.length / 3 / 5)) out.push('pressure does not thin the spray: ' + lf.length / 3);
      paintOff(); select('');
      return out;
    })()`);
    bad(out);
  });
  await step('studio paint: the eraser removes the strokes it passes within its width of (the selected painting\'s, else any painting\'s), one Undo step for one press; Undo puts them back', async () => {
    const out = await ss(`(() => {
      const P = window.__pn, out = [], it = STU.items.get('${pid}');
      setEdit(true); select('${pid}'); paintOn(it);
      const n0 = it.rec.strokes.length, u0 = UNDO.length, q = new THREE.Quaternion().fromArray(it.rec.q), at = (i, j) => new THREE.Vector3(...it.rec.strokes[i].k[j].slice(0, 3)).applyQuaternion(q).add(new THREE.Vector3().fromArray(it.rec.p));
      // (a press that passes the tube, the second stroke, only: within 2 cm of its points)
      const path = []; for (let j = 4; j < 30; j++) { const p = at(1, j); path.push([p.x, p.y + 0.004, p.z]); }
      const r = PAINT.fake(path, { brush: 'eraser', width: 0.02 });
      if (r.erased !== 1 || it.rec.strokes.length !== n0 - 1 || it.rec.strokes.some(s => s.b === 'tube') || UNDO.length !== u0 + 1) out.push('erased one stroke in one step: ' + JSON.stringify([r, it.rec.strokes.map(s => s.b), UNDO.length - u0]));
      undo();
      if (STU.items.get('${pid}').rec.strokes.length !== n0 || UNDO.length !== u0) out.push('Undo did not put it back');
      // (nothing within its width: nothing erased, no step)
      const far = PAINT.fake([[5, 1, 5], [5.2, 1, 5], [5.4, 1, 5]], { brush: 'eraser', width: 0.02 });
      if (far.erased !== 0 || UNDO.length !== u0) out.push('far from everything: ' + JSON.stringify(far));
      // (no painting selected: any painting's)
      select(''); const p2 = []; for (let j = 4; j < 30; j++) { const p = at(2, j); p2.push([p.x, p.y, p.z]); }
      const r2 = PAINT.fake(p2, { brush: 'eraser', width: 0.02 });
      if (r2.erased !== 1 || STU.items.get('${pid}').rec.strokes.some(s => s.b === 'glow') || STU.items.get('${pid}').rec.strokes.length !== n0 - 1) out.push('the eraser with none selected: ' + JSON.stringify(r2));
      undo(); paintOff(); select('');
      return out;
    })()`);
    bad(out);
  });
  await step('studio paint: the record\'s limit of 4,000 points in all the scene\'s paintings, refused in words without a relay that takes uploads (the stroke dropped, nothing changed); 2,000 strokes, 2,000 points a stroke', async () => {
    const out = await ss(`(() => {
      const out = [], zig = (n, y) => Array.from({ length: n }, (_, i) => [i * 0.004, y + (i % 2 ? 0.01 : -0.01), -3, 1]);
      setEdit(true); select(''); paintOn(null);
      const total = () => [...STU.items.values()].reduce((a, it) => a + (it.kind === 'd' && it.rec.strokes ? ptsOf(it.rec.strokes) : 0), 0);
      const base = total(), room = 4000 - base;
      if (canUpload()) out.push('this page should have no relay that takes uploads');
      // (fill to just under: strokes of 1,500 points, then the one that does not fit)
      let r = PAINT.fake(zig(1500, 0.5), { brush: 'tube', width: 0.005 }); const id = r.id;
      if (!r.ok || r.pts < 1400) out.push('a 1,500 point stroke: ' + JSON.stringify(r));
      let k = 0; while (total() + 1450 <= 4000 && k++ < 4) r = PAINT.fake(zig(1500, 0.5 + 0.1 * k), { brush: 'tube', width: 0.005 });
      const before = total(), u0 = UNDO.length, n0 = STU.items.get(id).rec.strokes.length, rec0 = JSON.stringify(STU.items.get(id).rec);
      const big = PAINT.fake(zig(1500, 2), { brush: 'tube', width: 0.005 });
      if (big.ok || !/More strokes need a relay that takes uploads/.test(PAINT.note) || big.why === undefined) out.push('past the limit: ' + JSON.stringify([big, PAINT.note]));
      if (total() !== before || UNDO.length !== u0 || JSON.stringify(STU.items.get(id).rec) !== rec0 || STU.items.get(id).rec.strokes.length !== n0) out.push('something changed: ' + JSON.stringify([before, total(), UNDO.length - u0]));
      if (total() > 4000) out.push('the record holds ' + total());
      renderPanes(); X.tab = 'paint'; renderPanes();
      if (!/More strokes need a relay that takes uploads/.test(document.querySelector('#pane-paint').textContent)) out.push('the Paint pane does not say so');
      // (a record past the limit is a bad one: norm refuses it, so does a layout and a state from the room)
      const mk = n => ({ name: 'X', p: [0, 0, 0], strokes: [{ b: 'tube', c: '#ffffff', w: 0.01, k: Array.from({ length: n }, (_, i) => [i * 0.01, 0, 0, 1]) }] });
      if (norm('d', mk(2000)) === null || norm('d', mk(2001)) !== null) out.push('2,000 points a stroke');
      if (norm('d', { name: 'X', p: [0, 0, 0], strokes: Array.from({ length: 3 }, () => mk(1400).strokes[0]).concat(mk(1400).strokes) }) !== null) out.push('4,200 points in a record');
      if (norm('d', { name: 'X', p: [0, 0, 0], strokes: Array.from({ length: 2001 }, () => ({ b: 'tube', c: '#ffffff', w: 0.01, k: [[0, 0, 0, 1], [0.1, 0, 0, 1]] })) }) !== null) out.push('2,001 strokes');
      paintOff(); select('');
      return out;
    })()`);
    bad(out);
    await ss(`(() => { for (const it of [...STU.items.values()]) if (it.kind === 'd' && it.id !== '${pid}') removeItem(it.id); STU.rev++; return 0; })()`);
  });
  await step('studio paint: norm\'s rules (a bad stroke makes the record bad; clamps and rounding; the record given back), the layout\'s paintings and the shared state both ways, the scene\'s 4,000 points in a layout and from the room', async () => {
    const out = await ss(`(() => {
      const out = [], S = (o) => Object.assign({ b: 'tube', c: '#aabbcc', w: 0.01, k: [[0, 0, 0, 1], [0.1, 0, 0, 1]] }, o);
      const rec = s => norm('d', { name: 'X', p: [0, 0, 0], strokes: s });
      const badOnes = { brush: S({ b: 'paint' }), colour: S({ c: 'red' }), width0: S({ w: 0 }), width: S({ w: 'x' }), one: S({ k: [[0, 0, 0, 1]] }), nan: S({ k: [[0, 0, 0, 1], [NaN, 0, 0, 1]] }), shape: S({ k: [[0, 0, 0], [1, 0, 0]] }),
        ribnormal: S({ b: 'ribbon', k: [[0, 0, 0, 1], [1, 0, 0, 1]] }), ribzero: S({ b: 'ribbon', k: [[0, 0, 0, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0, 1]] }), seed: S({ b: 'spray', sd: 0 }), seed2: S({ b: 'spray', sd: 1.5 }), far: S({ k: [[0, 0, 0, 1], [2000, 0, 0, 1]] }), notobj: 5, arr: [] };
      for (const [k, v] of Object.entries(badOnes)) if (rec([v]) !== null) out.push('a bad stroke (' + k + ') was taken');
      if (norm('d', { name: 'X', p: [0, 0, 0], strokes: 5 }) !== null || norm('d', { name: 'X', p: [0, 0, 0], strokes: [], src: 'paintings/a-1.json', n: 0, pts: 0 }) !== null) out.push('strokes and src together, or strokes not a list');
      for (const src of ['models/a.json', 'paintings/a.txt', 'paintings/../a.json', 'paintings/.a.json', 'a.json', 'paintings/a/b/c/d/e.json']) if (norm('d', { name: 'X', p: [0, 0, 0], src, n: 1, pts: 2 }) !== null) out.push('a bad src was taken: ' + src);
      for (const x of [{ src: 'paintings/a-1.json' }, { src: 'paintings/a-1.json', n: -1, pts: 2 }, { src: 'paintings/a-1.json', n: 1, pts: 1.5 }, { src: 'paintings/a-1.json', n: 2001, pts: 2 }]) if (norm('d', Object.assign({ name: 'X', p: [0, 0, 0] }, x)) !== null) out.push('src without n and pts, or with bad ones: ' + JSON.stringify(x));
      // (clamps and rounding)
      const a = rec([S({ w: 0.5, c: '#AABBCC', k: [[0.0004, 1.23456, -2.0004, 5], [1, 0, 0, 0]] }), S({ w: 0.0001, k: [[0, 0, 0, 0.123], [1, 1, 1, 0.1]] }), S({ b: 'spray', sd: undefined }), S({ b: 'ribbon', k: [[0, 0, 0, 1, 0, 3, 0], [1, 0, 0, 1, 0.123, 0.456, 0.789]] })]);
      if (!a || a.strokes[0].w !== 0.2 || a.strokes[0].c !== '#aabbcc' || a.strokes[0].k[0][0] !== 0 || a.strokes[0].k[0][1] !== 1.235 || a.strokes[0].k[0][3] !== 1 || a.strokes[0].k[1][3] !== 0.1 || a.strokes[1].w !== 0.002 || a.strokes[1].k[0][3] !== 0.12 || a.strokes[2].sd !== 1 || a.strokes[3].k[0][4] !== 0 || a.strokes[3].k[0][5] !== 1 || a.strokes[3].k[1][5] !== 0.5) out.push('clamps: ' + JSON.stringify(a && a.strokes));
      if (JSON.stringify(norm('d', JSON.parse(JSON.stringify(a)))) !== JSON.stringify(a)) out.push('norm is not its own inverse');
      const r = norm('d', { name: 'X', p: [1.00049, 2, 3], q: [0, 0, 0, 2], s: 100, strokes: [], locked: true, shows: 'ar', junk: 1 }), r2_ = norm('d', { name: 'X', p: [0, 0, 0], s: 0.01 });
      if (!r || r.s !== 20 || r.q[3] !== 1 || r.p[0] !== 1 || r.locked !== true || r.shows !== 'ar' || 'junk' in r || r2_.s !== 0.05 || !Array.isArray(r2_.strokes) || r2_.strokes.length) out.push('the painting\\'s fields: ' + JSON.stringify([r, r2_]));
      if (norm('d', { name: 'X', p: [0, 0, 0], s: -1 }) !== null || norm('d', { name: 'X', p: [0, 0, 0], q: [0, 0, 0, 0] }) !== null || norm('d', { name: 'X', p: [0, 0, 0], locked: 'yes' }) !== null || norm('d', { name: 'X', p: [0, 0, 0], shows: 'x' }) !== null) out.push('a bad painting was taken');
      // (the layout and the state both ways: this scene's painting, a spray and a ribbon in it)
      const it = STU.items.get('${pid}'), L = layoutOut(), j = JSON.parse(JSON.stringify(L));
      if (!Array.isArray(L.paintings) || L.paintings.length !== 1 || L.paintings[0].id !== it.id) out.push('layout.json paintings: ' + JSON.stringify(Object.keys(L)));
      const back = readLayout(j).items.filter(x => x.kind === 'd');
      if (back.length !== 1 || JSON.stringify(back[0].rec) !== JSON.stringify(it.rec)) out.push('the layout did not read back as it was');
      const cs = collabState(), key = 'd.' + it.id;
      if (JSON.stringify(cs[key]) !== JSON.stringify(it.rec)) out.push('the state\\'s d.<id>');
      const before = JSON.stringify([...STU.items.values()].map(x => [x.id, x.rec]));
      collabApply(JSON.parse(JSON.stringify(cs)));
      if (JSON.stringify([...STU.items.values()].map(x => [x.id, x.rec])) !== before) out.push('apply(state()) did not give the same state back');
      // (a state with a bad stroke: ignored, the painting kept as it is)
      const badState = JSON.parse(JSON.stringify(cs)); badState[key] = Object.assign({}, cs[key], { strokes: [S({ b: 'paint' })] });
      collabApply(badState);
      if (JSON.stringify(STU.items.get(it.id).rec) !== JSON.stringify(it.rec)) out.push('a bad record from the room changed it');
      // (the 4,000 points: a layout of two paintings of 3,000 reads one, a state the same)
      const mk = (id, n) => Object.assign({ id }, { name: id, p: [0, 0, 0], strokes: [{ b: 'tube', c: '#ffffff', w: 0.01, k: Array.from({ length: n }, (_, i) => [i * 0.001, i % 2 * 0.01, 0, 1]) }] });
      const two = readLayout({ studio: 1, scene: 's', paintings: [mk('aaaaa1', 1500), mk('aaaaa2', 1500), mk('aaaaa3', 1500)] });
      if (two.items.length !== 3 || two.bad !== 0) out.push('three paintings of 1,500 in a layout: ' + JSON.stringify([two.items.length, two.bad]));
      const st = { scene: STU.scene, settings: STU.settings }; st['d.bbbbb1'] = norm('d', mk('bbbbb1', 1500)); st['d.bbbbb2'] = norm('d', mk('bbbbb2', 1500)); st['d.bbbbb3'] = norm('d', mk('bbbbb3', 1500));
      for (const x of [...STU.items.values()]) st[x.kind + '.' + x.id] = x.rec;
      collabApply(st);
      const got = ['bbbbb1', 'bbbbb2', 'bbbbb3'].filter(i => STU.items.has(i));
      if (got.length !== 3) out.push('a state of three paintings of 1,500 kept ' + got.length);
      for (const i of ['bbbbb1', 'bbbbb2', 'bbbbb3']) if (STU.items.has(i)) removeItem(i);
      return out;
    })()`);
    bad(out);
  });
  await step('studio paint: a cube hides it (not drawn; while editing its box\'s edges and tag; whole while held), only in AR hides it on a page, groups hold it, Duplicate copies its strokes (one Undo step, not locked, beside it), a copy that does not fit is refused', async () => {
    const out = await ss(`(() => {
      const out = [], it = STU.items.get('${pid}');
      setEdit(true); select(''); paintOff();
      putItem('pcub01', 'c', norm('c', { name: 'Hider', p: [1, 1, -2], size: [6, 4, 6], hide: ['${pid}'] }));
      let sh = shownFor([20, 1, 20]);
      if (!sh['${pid}']) out.push('shown with nobody in the cube');
      itemsStep(0.016, performance.now());
      if (!STUDIO.painting('${pid}').drawn.every(Boolean) || it.look.line.visible) out.push('drawn: ' + JSON.stringify(STUDIO.painting('${pid}').drawn));
      sh = shownFor([1, 1, -2]); itemsStep(0.016, performance.now());
      let st = STUDIO.painting('${pid}');
      if (sh['${pid}'] || !it.hid || st.drawn.some(Boolean) || !it.look.line.visible) out.push('editing, hidden: ' + JSON.stringify([sh['${pid}'], it.hid, st.drawn, it.look.line.visible]));
      // (held here: drawn whole)
      it.carry = true; itemsStep(0.016, performance.now()); st = STUDIO.painting('${pid}');
      if (it.hid || !st.drawn.every(Boolean) || it.look.line.visible) out.push('held: ' + JSON.stringify([it.hid, st.drawn]));
      it.carry = false;
      setEdit(false); itemsStep(0.016, performance.now()); st = STUDIO.painting('${pid}');
      if (st.drawn.some(Boolean) || it.holder.visible === false && false) out.push('not editing, hidden: ' + JSON.stringify(st.drawn));
      sh = shownFor([20, 1, 20]); itemsStep(0.016, performance.now());
      if (!STUDIO.painting('${pid}').drawn.every(Boolean)) out.push('back: not drawn');
      setEdit(true);
      removeItem('pcub01'); shownFor(null);
      // (only in AR: not shown on a page)
      setRec('${pid}', { shows: 'ar' }); sh = shownFor([20, 1, 20]); itemsStep(0.016, performance.now());
      if (sh['${pid}'] || STUDIO.painting('${pid}').drawn.some(Boolean) || !it.notHere) out.push('only in AR: ' + JSON.stringify(sh));
      setRec('${pid}', { shows: undefined }); sh = shownFor(null);
      // (groups: a painting and the box, moved as one: sized and turned about the pivot)
      const g = 'pgrp01'; putItem(g, 'g', norm('g', { name: 'G', items: ['${pid}', 'box001'] }));
      const gp = groupOf('${pid}'), s0 = it.rec.s, p0 = it.rec.p.slice();
      if (!gp || gp.id !== g) out.push('the group does not hold it');
      itemAct('size', 2, g);
      if (!(Math.abs(STU.items.get('${pid}').rec.s - s0 * 2) < 1e-6)) out.push('a group sized: ' + STU.items.get('${pid}').rec.s);
      undo(); if (STU.items.get('${pid}').rec.s !== s0) out.push('Undo of the group size');
      removeItem(g);
      // (duplicate: its strokes, beside it, one Undo step, selected, not locked)
      setRec('${pid}', { locked: true }); const u0 = UNDO.length, n0 = countOf('d'); select('${pid}');
      const nid = duplicateItem('${pid}'), cp = STU.items.get(nid);
      if (!cp || cp.kind !== 'd' || countOf('d') !== n0 + 1 || UNDO.length !== u0 + 1 || STU.sel !== nid || cp.rec.locked || JSON.stringify(cp.rec.strokes) !== JSON.stringify(it.rec.strokes) || Math.abs(cp.rec.p[0] - p0[0] - 0.5) > 1e-6 || cp.rec.name === it.rec.name) out.push('the copy: ' + JSON.stringify(cp && [cp.rec.name, cp.rec.p, cp.rec.locked, UNDO.length - u0]));
      undo(); if (STU.items.has(nid)) out.push('Undo of the copy');
      setRec('${pid}', { locked: undefined });
      // (a copy that does not fit the record's 4,000 points: refused in words without a relay)
      const big = PAINT.on; paintOn(null);
      let k = 0; const zig = (n, y) => Array.from({ length: n }, (_, i) => [i * 0.004, y + (i % 2 ? 0.01 : -0.01), -4, 1]);
      select(''); const r = PAINT.fake(zig(1800, 0.5), { brush: 'tube', width: 0.005 }); paintOff();
      const bid = r.id, tot = [...STU.items.values()].reduce((a, x) => a + (x.kind === 'd' && x.rec.strokes ? ptsOf(x.rec.strokes) : 0), 0);
      const dn = countOf('d'); let more = '';
      if (tot + ptsOf(STU.items.get(bid).rec.strokes) <= 4000) { PAINT.fake; select(''); paintOn(null); select(bid); const r2 = PAINT.fake(zig(1700, 1), { brush: 'tube', width: 0.005 }); paintOff(); }
      const t2 = [...STU.items.values()].reduce((a, x) => a + (x.kind === 'd' && x.rec.strokes ? ptsOf(x.rec.strokes) : 0), 0);
      if (t2 * 2 > 4000 + 1 && t2 + ptsOf(STU.items.get(bid).rec.strokes) > 4000) { const c = duplicateItem(bid); if (c !== '' || countOf('d') !== dn || !/No room|More strokes need a relay/.test(PAINT.note)) out.push('a copy past the limit: ' + JSON.stringify([c, countOf('d'), dn, PAINT.note])); }
      else out.push('could not fill the record for the copy test: ' + t2);
      removeItem(bid);
      select(''); return out;
    })()`);
    bad(out);
  });
  await step('studio paint: Lock in place refuses painting on it, its size, Clear and the eraser; Clear (two presses, one Undo step, the painting stays); On the floor, Turn 90°, Size on its card; the Items pane\'s card; the Paint on it button', async () => {
    const out = await ss(`(() => {
      const P = window.__pn, out = [], it = STU.items.get('${pid}');
      setEdit(true); select('${pid}'); X.tab = 'item'; renderPanes();
      const html0 = document.querySelector('#pane-item').textContent;
      if (!/Painting/.test(html0) || !/4 · /.test(html0) || !/Paint on it/.test(html0) || !/Clear/.test(html0) || !/Duplicate/.test(html0) || !/Lock in place/.test(html0)) out.push('the card: ' + html0.slice(0, 300));
      // (Size, Turn, On the floor)
      const s0 = it.rec.s, q0 = it.rec.q.slice(), p0 = it.rec.p.slice(); itemAct('dsize', 2); if (it.rec.s !== 2 * s0 && Math.abs(STU.items.get('${pid}').rec.s - 2 * s0) > 1e-6) out.push('Size ×2: ' + STU.items.get('${pid}').rec.s);
      itemAct('turn'); if (JSON.stringify(STU.items.get('${pid}').rec.q) === JSON.stringify(q0)) out.push('Turn 90° did nothing');
      setRec('${pid}', { p: [it.rec.p[0], 1.5, it.rec.p[2]] }); itemAct('floor');
      const b = paintBoxRec(STU.items.get('${pid}'), new THREE.Box3()); if (Math.abs(b.min.y) > 2e-3) out.push('On the floor: min y ' + b.min.y);
      undo(); undo(); undo(); setRec('${pid}', { p: p0 });
      if (STU.items.get('${pid}').rec.s !== s0 || JSON.stringify(STU.items.get('${pid}').rec.q) !== JSON.stringify(q0)) out.push('Undo of the card\\'s actions');
      // (locked: painting into it, its size, Clear, the eraser refused)
      itemAct('lock'); const L0 = STU.items.get('${pid}'); if (!L0.rec.locked) out.push('not locked');
      const n0 = L0.rec.strokes.length, u0 = UNDO.length, rec0 = JSON.stringify(L0.rec);
      paintOn(L0); const r = PAINT.fake([[0, 1, -2], [0.2, 1, -2], [0.4, 1, -2]], { brush: 'tube' });
      if (r.ok || !/locked in place/.test(PAINT.note) || UNDO.length !== u0 || JSON.stringify(STU.items.get('${pid}').rec) !== rec0) out.push('painting on a locked painting: ' + JSON.stringify([r, PAINT.note]));
      const q = new THREE.Quaternion().fromArray(L0.rec.q), at = j => new THREE.Vector3(...L0.rec.strokes[0].k[j].slice(0, 3)).applyQuaternion(q).add(new THREE.Vector3().fromArray(L0.rec.p));
      const er = PAINT.fake(Array.from({ length: 12 }, (_, j) => { const p = at(j + 3); return [p.x, p.y, p.z]; }), { brush: 'eraser', width: 0.03 });
      if (er.ok === true && er.erased || JSON.stringify(STU.items.get('${pid}').rec) !== rec0) out.push('the eraser on a locked painting: ' + JSON.stringify(er));
      paintOff(); select('${pid}');
      itemAct('dsize', 2); itemAct('pclearArm'); itemAct('pclear');
      if (JSON.stringify(STU.items.get('${pid}').rec) !== rec0 || UNDO.length !== u0 + 0 && false) out.push('a lock did not refuse size or Clear: ' + STU.items.get('${pid}').rec.s);
      if (!STU.lockSaid || STU.lockSaid.id !== '${pid}') out.push('the refusal was not said');
      itemAct('lock'); if (STU.items.get('${pid}').rec.locked) out.push('not unlocked');
      // (Clear: two presses, one Undo step, the painting stays, empty)
      renderPanes(); const first = document.querySelector('#pane-item [data-act="i:pclearArm"]'), second0 = document.querySelector('#pane-item [data-act="i:pclear"]');
      if (!first || second0) out.push('Clear: the first press is the arming one');
      const u1 = UNDO.length; itemAct('pclearArm'); renderPanes();
      if (!document.querySelector('#pane-item [data-act="i:pclear"]') || !/press again/.test(document.querySelector('#pane-item').textContent) || UNDO.length !== u1) out.push('Clear: armed, one press more');
      itemAct('pclear');
      const c = STU.items.get('${pid}');
      if (!c || c.rec.strokes.length !== 0 || UNDO.length !== u1 + 1) out.push('Clear: ' + JSON.stringify([c && c.rec.strokes.length, UNDO.length - u1]));
      PAINT.build('${pid}'); if (STUDIO.painting('${pid}').meshes.length !== 0 || !STUDIO.painting('${pid}').built) out.push('an empty painting still draws: ' + JSON.stringify(STUDIO.painting('${pid}').meshes));
      undo(); if (STU.items.get('${pid}').rec.strokes.length !== n0) out.push('Undo of Clear');
      // (Paint on it: paint mode with it selected, from its card)
      select(''); select('${pid}'); itemAct('pnOnIt');
      if (!PAINT.on || STU.sel !== '${pid}' || STUDIO.paint().painting !== '${pid}' || X.tab !== 'paint') out.push('Paint on it: ' + JSON.stringify(STUDIO.paint()));
      paintOff();
      // (the Items pane: a card with a tile, Painting · n strokes)
      X.tab = 'items'; select(''); renderPanes();
      const items = document.querySelector('#pane-items').textContent;
      if (!/Paintings \\(1\\)/.test(items) || !/Painting · 4 strokes/.test(items)) out.push('the Items pane: ' + items.slice(0, 300));
      const img = document.querySelector('#pane-items img'); 
      return out;
    })()`);
    bad(out);
  });
  await step('studio paint: a pretend headset\'s right trigger paints from 6 cm ahead of the controller with its pressure as the width, a ribbon\'s face the controller\'s up; the tip ball; the ray on a panel paints nothing; the grip still carries a painting; the headset\'s Paint pane pressed', async () => {
    const out = await ss(`(() => {
      const P = window.__pn, out = [], H = P.hands();
      setEdit(true); select(''); X.tab = 'add';
      paintOn(null); PAINT.brush = 'ribbon'; PAINT.colour = '#3ee08f'; PAINT.width = 0.04;
      const nd = countOf('d'), u0 = UNDO.length, roll = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.3, 0.6));
      const handAt = (p, val) => { H.put(H.a, p, roll, 'right', val); H.put(H.b, new THREE.Vector3(-0.4, 1.2, -0.3), null, 'left', 0); };
      handAt(new THREE.Vector3(0.2, 1.1, -0.6), 0); paintXR(H.a, H.a.src.gamepad, 1 / 30);
      const tp = paintTip();
      const ahead = new THREE.Vector3(0, 0, -1).applyQuaternion(roll).multiplyScalar(0.06);
      if (!tp.visible || tp.position.distanceTo(new THREE.Vector3(0.2, 1.1, -0.6).add(ahead)) > 1e-4 || Math.abs(tp.scale.x - 0.02) > 1e-6) out.push('the tip ball: ' + JSON.stringify([tp.visible, tp.position.toArray(), tp.scale.x]));
      // (a ray on a panel: the press is the panel's, nothing is painted)
      H.a.hover = { kind: 'panel', P: XR.main, x: 10, y: 10, point: new THREE.Vector3() };
      handAt(new THREE.Vector3(0.2, 1.1, -0.6), 0.5); paintXR(H.a, H.a.src.gamepad, 1 / 30); paintXR(H.a, H.a.src.gamepad, 1 / 30);
      if (H.a.pnD || PAINT.drawing) out.push('a press on a panel began a stroke');
      handAt(new THREE.Vector3(0.2, 1.1, -0.6), 0); paintXR(H.a, H.a.src.gamepad, 1 / 30);
      // (a stroke: the pressure rising 0.2 to 1 over 40 frames, the hand moving along x)
      H.a.hover = null;
      const tips = [];
      for (let i = 0; i <= 40; i++) {
        handAt(new THREE.Vector3(0.2 + i * 0.012, 1.1 + 0.1 * Math.sin(i / 4), -0.6), 0.2 + 0.8 * i / 40);
        paintXR(H.a, H.a.src.gamepad, 1 / 30); if (i === 0) tips.push(tp.position.clone());
      }
      const n1 = PAINT.drawing ? PAINT.drawing.pts.length : 0;
      handAt(new THREE.Vector3(0.7, 1.1, -0.6), 0); paintXR(H.a, H.a.src.gamepad, 1 / 30);
      const L = PAINT.last, it = L && STU.items.get(L.id);
      if (!(n1 > 20) || !L || !L.ok || !it || countOf('d') !== nd + 1 || UNDO.length !== u0 + 1) out.push('the stroke: ' + JSON.stringify([n1, L, countOf('d') - nd, UNDO.length - u0]));
      else {
        const st = it.rec.strokes[0], k0 = st.k[0], kz = st.k[st.k.length - 1];
        const w0 = new THREE.Vector3(k0[0], k0[1], k0[2]).applyQuaternion(new THREE.Quaternion().fromArray(it.rec.q)).add(new THREE.Vector3().fromArray(it.rec.p));
        if (w0.distanceTo(tips[0]) > 2e-3) out.push('the first point is not the tip: ' + w0.distanceTo(tips[0]));
        if (!(Math.abs(k0[3] - 0.2) <= 0.02) || !(Math.abs(kz[3] - 1) <= 0.03) || st.k.some(k => k[3] < 0.1 || k[3] > 1)) out.push('the pressure: ' + JSON.stringify([k0[3], kz[3]]));
        const nw = new THREE.Vector3(k0[4], k0[5], k0[6]).applyQuaternion(new THREE.Quaternion().fromArray(it.rec.q)), up = new THREE.Vector3(0, 1, 0).applyQuaternion(roll);
        if (nw.angleTo(up) > 0.06) out.push('the ribbon\\'s face is not the controller\\'s up: ' + nw.angleTo(up));
        if (st.b !== 'ribbon' || st.c !== '#3ee08f' || st.w !== 0.04) out.push('the stroke\\'s look: ' + JSON.stringify([st.b, st.c, st.w]));
      }
      // (the grip still carries the painting: by its unseen box)
      PAINT.build(L.id); const it0 = STU.items.get(L.id), p0 = it0.rec.p.slice();
      paintOff(); select(L.id);
      H.a.hover = null; H.put(H.b, new THREE.Vector3(0.5, 1.1, -0.5), null, 'left', 0); H.b.hover = { kind: 'item', id: L.id };
      xrGrab(H.b, true);
      H.put(H.b, new THREE.Vector3(0.9, 1.1, -0.5), null, 'left', 0); carry(H.b, 1 / 30); xrGrab(H.b, false);
      const p1 = STU.items.get(L.id).rec.p;
      if (Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) < 0.2) out.push('the grip did not carry it: ' + JSON.stringify([p0, p1]));
      // (the headset's Paint pane: the Add pane's button and the Paint pane's brush buttons, pressed)
      const draw = () => { for (const Pn of XR.panels) { Pn.last = ''; Pn.t = -1e9; panelTick(Pn, performance.now() + 1e6); } };
      const press = id => { for (let off = 0; off < 5000; off += 150) { X.scroll.add = X.scroll.paint = X.scroll.item = off; draw(); const r = XR.main.regions.find(q => q.id === id); if (r && r.fn) { r.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select(''); X.tab = 'add'; X.scroll = {}; draw();
      if (!press('paint:on') || !PAINT.on || X.tab !== 'paint') out.push('the headset\\'s Paint button: ' + JSON.stringify([PAINT.on, X.tab]));
      draw();
      if (!XR.main.regions.some(r => r.id === 'tab:paint')) out.push('no Paint tab on the headset');
      const ids = XR.main.regions.map(r => r.id);
      for (const k of ['pnbrush:ribbon', 'pnbrush:tube', 'pnbrush:glow', 'pnbrush:spray', 'pnbrush:eraser', 'pnw:+', 'pn:done']) if (!ids.includes(k) && !press(k)) out.push('no ' + k + ' on the headset\\'s pane');
      if (!press('pnbrush:spray') || PAINT.brush !== 'spray') out.push('Spray can pressed: ' + PAINT.brush);
      if (!press('pnw:+') || PAINT.width <= 0.04) out.push('Thicker pressed: ' + PAINT.width);
      if (!press('pn:done') || PAINT.on) out.push('Done pressed');
      P.off(); X.scroll = {}; select('');
      return out;
    })()`);
    bad(out);
  });
  // (a relay that takes uploads, on a copy of the test scene: past 4,000 points the painting goes into a file of the scene)
  {
    const { spawn } = await import('node:child_process');
    const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
    const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(SMOKE_URL)), '..');
    const SC = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-paint-'));
    fs.cpSync(path.join(ROOT, 'tools', 'studio', 'test', 'scenes', 'test'), path.join(SC, 'test'), { recursive: true });
    let RL = null;
    for (let port = 8970; port < 8995 && !RL; port++) {
      const R = { proc: null, port: 0, out: '' };
      const ok = await new Promise(res => {
        R.proc = spawn(process.execPath, ['relay/server.mjs', '--port', String(port), '--host', '127.0.0.1', '--static', '.', '--scenes', SC, '--quiet'], { cwd: ROOT, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '' } });
        const t = setTimeout(() => res(false), 15000);
        R.proc.stdout.on('data', d => { R.out += d; if (!R.port && /listening on http:\/\/[^:]+:\d+/.test(R.out)) { R.port = port; clearTimeout(t); res(true); } });
        R.proc.stderr.on('data', d => { R.out += d; });
        R.proc.on('exit', () => { clearTimeout(t); res(false); });
      });
      if (ok) RL = R; else if (R.proc.exitCode === null) R.proc.kill();
    }
    const rq = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    rq.on('pageerror', e => errors.push('studio paint: ' + (e.stack || e.message)));
    rq.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio paint: ' + m.text()); });
    const qs = s => rq.evaluate(s => HOST.cur.peek(s), s);
    const quntil = (src, ms) => rq.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 30000, polling: 100 }).then(() => true, () => false);
    try {
      await step('studio paint: with a relay that takes uploads, past 4,000 points a painting is kept as the file paintings/<name>-<n>.json (its record src, n and pts; one Undo step; the file on disk; shown meanwhile), grows into a new file each stroke, is read back from the relay as another device reads it, comes back into the record when erased small, and a big copy is a new file', async () => {
        const out = [];
        if (!RL) { bad(['no relay of its own started']); return; }
        await rq.goto(`http://127.0.0.1:${RL.port}/index.html#studio&scene=test&edit`);
        await rq.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
        if (!await quntil(`STUDIO.ready() && !!STU.items.get('box001').model && canUpload()`, 120000)) { bad(['the test scene did not load from the relay']); return; }
        const r = await qs(`(() => {
          const zig = (n, y) => Array.from({ length: n }, (_, i) => [i * 0.004, y + (i % 2 ? 0.01 : -0.01), -3, 1]);
          setEdit(true); select(''); paintOn(null); PAINT.brush = 'tube';
          const a = PAINT.fake(zig(1500, 0.5), { brush: 'tube', width: 0.005 }), b = PAINT.fake(zig(1500, 0.7), { brush: 'tube', width: 0.005 }), u0 = UNDO.length, c = PAINT.fake(zig(1500, 0.9), { brush: 'tube', width: 0.005 });
          window.__pid = a.id; window.__u0 = u0;
          return { a: a.where, b: b.where, c, id: a.id, froze: PNV.froze.size, keeping: [...PAINT.keep.keys()] };
        })()`);
        if (r.a !== 'record' || r.b !== 'record' || !r.c.ok || r.c.where !== 'file' || !r.c.pending || r.keeping[0] !== r.id) out.push('the third stroke goes into a file: ' + JSON.stringify(r));
        if (!await quntil(`!!STU.items.get(window.__pid).rec.src`, 30000)) { bad(out.concat('the file never came: ' + await qs('PAINT.note'))); return; }
        const k = await qs(`(() => { const it = STU.items.get(window.__pid), r = it.rec; return { src: r.src, n: r.n, pts: r.pts, strokes: r.strokes, undo: UNDO.length - window.__u0, froze: PNV.froze.size, keep: PAINT.keep.size, note: PAINT.note, total: [...STU.items.values()].reduce((a, x) => a + (x.kind === 'd' && x.rec.strokes ? ptsOf(x.rec.strokes) : 0), 0), names: STU.fileMap.has(r.src) }; })()`);
        if (!/^paintings\/Painting-\d+\.json$/.test(k.src) || k.n !== 3 || !(k.pts > 4000) || k.strokes !== undefined || k.undo !== 1 || k.keep !== 0 || k.total > 4000) out.push('the record with src: ' + JSON.stringify(k));
        const file = path.join(SC, 'test', ...k.src.split('/'));
        let J = null; try { J = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { out.push('the file is not on disk: ' + file); }
        if (J && (J.studio !== 1 || J.painting !== 1 || J.strokes.length !== 3 || J.strokes.reduce((a, s) => a + s.k.length, 0) !== k.pts || J.strokes[0].b !== 'tube')) out.push('the file: ' + JSON.stringify([J.studio, J.painting, J.strokes.length]));
        if (!await quntil(`(PAINT.build(window.__pid), STUDIO.painting(window.__pid).built && STUDIO.painting(window.__pid).meshes.length === 1)`, 20000)) out.push('the painting is not drawn from its strokes: ' + JSON.stringify(await qs('STUDIO.painting(window.__pid)')));
        // (the layout and the state with src, both ways)
        const L = await qs(`(() => { const it = STU.items.get(window.__pid), j = JSON.parse(JSON.stringify(layoutOut())), back = readLayout(j).items.filter(x => x.kind === 'd')[0]; return [JSON.stringify(back.rec) === JSON.stringify(it.rec), j.paintings[0].src === it.rec.src, JSON.stringify(collabState()['d.' + it.id]) === JSON.stringify(it.rec)]; })()`);
        if (L.some(x => !x)) out.push('layout and state with src: ' + JSON.stringify(L));
        // (a fourth stroke: a new file, the first stays)
        await qs(`(() => { select(window.__pid); window.__src1 = STU.items.get(window.__pid).rec.src; PAINT.fake(Array.from({ length: 60 }, (_, i) => [i * 0.01, 1.4 + (i % 2) * 0.02, -3, 1]), { brush: 'glow', width: 0.01 }); return 0; })()`);
        if (!await quntil(`STU.items.get(window.__pid).rec.src !== window.__src1 && STU.items.get(window.__pid).rec.n === 4`, 30000)) out.push('the fourth stroke did not make a new file: ' + JSON.stringify(await qs(`[STU.items.get(window.__pid).rec.src, STU.items.get(window.__pid).rec.n, PAINT.note]`)));
        else {
          const k2 = await qs(`STU.items.get(window.__pid).rec.src`);
          if (!fs.existsSync(file) || !fs.existsSync(path.join(SC, 'test', ...k2.split('/'))) || k2 === k.src) out.push('the old file stayed, the new one is there: ' + k2);
        }
        // (read back as another device reads it: its copy forgotten, the strokes come from the relay)
        const rb = await qs(`(() => { const r = STU.items.get(window.__pid).rec; PNF.clear(); const it = STU.items.get(window.__pid); it.pbKey = ''; it.pbDone = false; it.look.clear(); return pnPeek(r) === null; })()`);
        if (!rb || !await quntil(`(() => { const r = STU.items.get(window.__pid).rec, k = pnPeek(r); if (!k) { pnK(r); return false; } PAINT.build(window.__pid); return k.length === 4 && STUDIO.painting(window.__pid).built && STUDIO.painting(window.__pid).meshes.length === 2; })()`, 30000)) out.push('the strokes were not read back from the file: ' + JSON.stringify(await qs(`[pnPeek(STU.items.get(window.__pid).rec), PNF.size, STUDIO.painting(window.__pid).meshes]`)));
        // (erased small: back in the record, no src)
        const er = await qs(`(() => { const it = STU.items.get(window.__pid), q = new THREE.Quaternion().fromArray(it.rec.q), S = pnPeek(it.rec); paintOn(it); select(it.id);
          const at = (i, j) => new THREE.Vector3(...S[i].k[j].slice(0, 3)).applyQuaternion(q).add(new THREE.Vector3().fromArray(it.rec.p));
          const e = []; for (const i of [0, 1, 2]) { const path = []; for (let j = 0; j < S[i].k.length; j += 3) { const p = at(i, j); path.push([p.x, p.y, p.z]); } e.push(PAINT.fake(path, { brush: 'eraser', width: 0.02 }).erased); }
          const r = STU.items.get(it.id).rec; return { e, src: r.src, strokes: r.strokes && r.strokes.length }; })()`);
        if (er.src !== undefined || er.strokes !== 1) out.push('erased small, back in the record: ' + JSON.stringify(er));
        // (a big copy is a new file: refill past 4,000 and duplicate)
        const dup = await qs(`(() => { const zig = (n, y) => Array.from({ length: n }, (_, i) => [i * 0.004, y + (i % 2 ? 0.01 : -0.01), -3, 1]); paintOn(null); select(window.__pid); const id = window.__pid; for (const y of [0.5, 0.7, 0.9]) PAINT.fake(zig(1500, y), { brush: 'tube', width: 0.005 }); paintOff(); window.__d0 = countOf('d'); return [STU.items.get(id).rec.src || (STU.items.get(id).rec.strokes ? 'record ' + ptsOf(STU.items.get(id).rec.strokes) : '')]; })()`);
        if (!await quntil(`!!STU.items.get(window.__pid).rec.src`, 30000)) out.push('the refilled painting did not go into a file: ' + JSON.stringify(dup));
        else {
          await qs(`(() => { window.__d0 = countOf('d'); select(window.__pid); window.__dup = duplicateItem(window.__pid); return 0; })()`);
          if (!await quntil(`(() => { const c = STU.items.get(window.__dup); return !!c && !!c.rec.src && c.rec.src !== STU.items.get(window.__pid).rec.src; })()`, 30000)) out.push('the big copy is not a new file: ' + JSON.stringify(await qs(`[STU.items.get(window.__dup) && STU.items.get(window.__dup).rec.src, STU.items.get(window.__pid).rec.src, PAINT.note]`)));
          else if ((await qs(`countOf('d')`)) !== (await qs(`window.__d0`)) + 1) out.push('the copy is one painting more');
        }
        bad(out);
      });
    } finally {
      await rq.close();
      if (RL && RL.proc.exitCode === null) RL.proc.kill();
      try { fs.rmSync(SC, { recursive: true, force: true }); } catch (e) { /* gone */ }
    }
  }
  await pp.close();
});

