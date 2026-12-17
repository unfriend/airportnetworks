import { base, block, browser, errors, step } from './head.mjs';
// Networks (Small World, v259; docs/agents/studio.md "Networks", engine/e6zn_net.js): eight stand-ins on a ring 2.5 m
// across, a stone, a board, an arch and a bench, put into the test scene through readLayout (as Upload would); pretend
// people (BEH.fake: their heads, '@' and the id as nodes), the clock held (behNow and trgClock; netClock follows behNow),
// this page the referee (outside a room: this device). The record's checks, two a scene and the layout round trip; people
// through the arch and on the bench, fill showing and hiding stand-ins; a thread after hold and not before, not beyond near;
// islands and the hub, the drawing's counts; a game by the stone played through (count, a press during it ignored, the
// weave counting from its start, the spark's reach, the shortcut refused 2 hops away and taken 3 away, one each, the far
// marks, the second spark, the end), the board's words at every 100 ms of it and its events; the outcome's shape,
// apply(state()), nothing in layout.json, the draft or Undo; Forget; a known web given as the room's outcome (a device that
// is not the referee: it writes nothing): islands, hub, the spark's start, reach and hops, far, ONE WORLD and the room's best
block('studio network', async () => {
  const wp = await browser.newPage({ viewport: { width: 640, height: 400 } });
  wp.on('pageerror', e => errors.push('studio network: ' + (e.stack || e.message)));
  wp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio network: ' + m.text()); });
  const ss = s => wp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => wp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio network: ' + b)); };
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const J = JSON.stringify, T0 = 1e6;
  // (the stand-ins on a ring of 2.5 m: neighbours 1.9 m apart, never near; the arch x -1 to 1, z 3.7 to 4.3, 2.4 m tall; the
  // bench x 1.3 to 2.1, z 0.1 to 0.9, by the people's spots, so one sitting there stands 0.9 m from a node)
  const RING = Array.from({ length: 8 }, (_, k) => ({ id: 'kpr00' + (k + 1), name: 'Keeper ' + (k + 1), shape: 'cylinder', p: [+(2.5 * Math.cos(k * Math.PI / 4)).toFixed(3), 0.6, +(2.5 * Math.sin(k * Math.PI / 4)).toFixed(3)], size: [0.3, 1.2, 0.3] }));
  const KP = RING.map(k => k.id), NETREC = { id: 'net001', name: 'Small World', weave: 10, shortcut: 10, nodes: KP, start: 'stn001', board: 'brd001', arch: 'arc001', bench: 'bnc001', on: [{ ev: 'link', on: 'stn001', what: 'motion', how: 'once' }] };
  const LAY = { studio: 1, scene: 'test', saved: '2026-12-02T00:00:00Z', objects: [], sounds: [], cuts: [], groups: [], empties: [],
    cubes: [{ id: 'arc001', name: 'Arch', p: [0, 1.2, 4], yaw: 0, size: [2, 2.4, 0.6], mode: 'while', show: [], hide: [] }, { id: 'bnc001', name: 'Bench', p: [1.7, 0.9, 0.5], yaw: 0, size: [0.8, 1.8, 0.8], mode: 'while', show: [], hide: [] }],
    shapes: RING.concat([{ id: 'stn001', name: 'Stone', shape: 'cylinder', p: [0, 0.25, 0], size: [0.6, 0.5, 0.6], press: { do: [{ on: 'stn001', what: 'motion', how: 'once' }] }, motion: { kind: 'pulse', speed: 60, amount: 0.1, axis: 'y', start: 'always' } },
      { id: 'brd001', name: 'Board', shape: 'plane', p: [0, 1.5, -4], size: [2, 1, 0.01] }]),
    networks: [NETREC], settings: { others: 'shown', real: 'device' } };
  // (in the page: frames at room moment T with the people's heads ([id, x, z, y?] in the scene's frame, 1.6 m up unless
  // given), every 100 ms from T to T2 in walk; the board's words and the phase kept each time they change)
  const HELP = `window.__nw = window.__nw || {
    boards: [], phases: [], go: (T, heads) => { const W = window.__nw; window.__T = T; BEH.fake = heads ? heads.map(h => ({ id: h[0], p: [h[1], h[3] || 1.6, h[2]], yaw: 0.4 })) : null;
      itemsStep(0.05, performance.now()); netStep(); const b = STUDIO.netBoard('net001').lines.join(' / '), ph = STUDIO.net('net001').phase;
      if (b !== W.boards[W.boards.length - 1]) W.boards.push(b); if (ph !== W.phases[W.phases.length - 1]) W.phases.push(ph); return 0; },
    walk: (T, T2, heads) => { for (let t = T; t <= T2; t += 100) window.__nw.go(t, heads); return 0; },
    s: () => STUDIO.net('net001'),
    links: () => STUDIO.net('net001').links.map(l => l[0] + '-' + l[1] + (l[3] ? '!' : '')).join(),
    nodes: () => STUDIO.net('net001').nodes.map(n => n.id).join(),
    far: () => STUDIO.net('net001').nodes.filter(n => n.far).map(n => n.id).join(),
    // the room's outcome as another device writes it (null: none)
    room: v => { const s = Object.assign({}, HOST.cur.collab.state()); if (v) s['nr.net001'] = v; else delete s['nr.net001']; collabApply(s); return 0; },
  }`;

  await step('studio network: the record: defaults, numbers held at their limits and rounded, nodes each once (12 at most, never its own id), a part or number that is not one a bad record, event entries checked; readLayout drops what names an item it lacks or of the wrong kind, and a third network; layout.json gives it back; two a scene', async () => {
    const out = [];
    await wp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await wp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && STU.listing === 'ok'`, 120000)) { bad(['the test scene did not load']); return; }
    await ss(`(${HELP}, behNow = () => window.__T, trgClock = () => window.__T, window.__T = ${T0}, STU.head = [20, 1.6, 20, 0], 0)`);
    const r = await ss(`(() => {
      const N = x => norm('n', x, 'net001'), S = x => JSON.stringify(N(x)), o = {};
      o.def = S({}); o.lim = S({ near: 9, hold: 0.01, fill: 40, beat: 0.1, weave: 1, shortcut: 999 }); o.lim2 = S({ near: 0.1, hold: 99, fill: -3, beat: 9, weave: 9999, shortcut: 1 });
      o.round = S({ near: 1.234, hold: 1.456, fill: 3.6, weave: 30.4 });
      o.nodes = N({ nodes: ['kpr001', 'kpr001', 'net001', 'BAD!', 5].concat(Array.from({ length: 14 }, (_, i) => 'zz' + (1000 + i))) }).nodes.join();
      o.bad = [N({ near: 'x' }), N({ nodes: 'kpr001' }), N({ start: 'BAD!' }), N({ arch: 'net001' }), N({ on: 'x' }), N({ locked: 'yes' })];
      o.on = JSON.stringify(N({ on: [{ ev: 'bogus', on: 'stn001', what: 'motion' }, { ev: 'link', on: 'stn001', what: 'motion' }, { ev: 'link', on: 'stn001', what: 'motion', how: 'stop' }, { ev: 'spark', on: 'stn001', what: 'motion', how: 'loop' },
        { ev: 'hop', on: 'kpr001', what: 'clip' }, { ev: 'end', on: 'kpr001', what: 'clip', clip: 'Bow', how: 'once' }, { ev: 'one', on: 'snd001', what: 'show' }, { ev: 'far', on: 'snd001', what: 'sound', how: 'stop' }] }).on);
      o.order = Object.keys(N({ locked: true, on: [{ ev: 'end', on: 'stn001', what: 'motion' }], bench: 'bnc001', arch: 'arc001', board: 'brd001', start: 'stn001', nodes: ['kpr001'], name: 'X' })).join();
      // (a layout whose network names an item it lacks, a cube as its board, a shape as its bench, a clip on a shape; a third network)
      const L = JSON.parse(JSON.stringify(${J(LAY)})), n0 = L.networks[0];
      n0.nodes = n0.nodes.concat(['nope01', 'arc001']); n0.board = 'arc001'; n0.bench = 'stn001'; n0.on = n0.on.concat([{ ev: 'spark', on: 'stn001', what: 'clip', clip: 'x' }]);
      L.networks.push({ id: 'net002', name: 'B' }, { id: 'net003', name: 'C' });
      const T = readLayout(L), t0 = T.items.find(x => x.id === 'net001').rec;
      o.tidy = [t0.nodes.join(), t0.board, t0.bench, JSON.stringify(t0.on), T.bad, T.items.filter(x => x.kind === 'n').map(x => x.id).join()];
      // the real one in: its items put as Upload puts them
      const R = readLayout(JSON.parse(JSON.stringify(${J(LAY)})));
      for (const x of R.items) putItem(x.id, x.kind, x.rec);
      o.bad2 = R.bad; o.rec = JSON.stringify(STU.items.get('net001').rec);
      const lo = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(lo))).items.find(x => x.id === 'net001');
      o.lay = [JSON.stringify(lo.networks) === JSON.stringify([Object.assign({ id: 'net001' }, STU.items.get('net001').rec)]), !!back && JSON.stringify(back.rec) === o.rec];
      setEdit(true); o.can = [LIMITS.n, canAdd('n')]; putItem('net002', 'n', norm('n', { name: 'Second' }, 'net002')); o.can.push(canAdd('n')); removeItem('net002'); o.can.push(canAdd('n'));
      return o; })()`);
    if (r.def !== '{"name":"Network","near":1.1,"hold":1.5,"fill":8,"beat":1.2,"weave":45,"shortcut":25,"nodes":[]}') out.push('the defaults: ' + r.def);
    if (r.lim !== '{"name":"Network","near":3,"hold":0.3,"fill":12,"beat":0.4,"weave":10,"shortcut":120,"nodes":[]}' || r.lim2 !== '{"name":"Network","near":0.3,"hold":10,"fill":0,"beat":4,"weave":300,"shortcut":5,"nodes":[]}') out.push('held at the limits: ' + r.lim + ' ' + r.lim2);
    if (r.round !== '{"name":"Network","near":1.23,"hold":1.46,"fill":4,"beat":1.2,"weave":30,"shortcut":25,"nodes":[]}') out.push('rounded: ' + r.round);
    if (r.nodes !== 'kpr001,' + Array.from({ length: 11 }, (_, i) => 'zz' + (1000 + i)).join()) out.push('nodes each once, 12 at most, not its own id nor one that is no id: ' + r.nodes);
    if (r.bad.some(x => x !== null)) out.push('a number, nodes, a part, its own id, on or locked that is not one makes a bad record: ' + J(r.bad));
    if (r.on !== '[{"ev":"link","on":"stn001","what":"motion","how":"once"},{"ev":"end","on":"kpr001","what":"clip","clip":"Bow","how":"once"},{"ev":"far","on":"snd001","what":"sound","how":"stop"}]') out.push('event entries: an unknown event, a loop, a clip without a name, a show and a second entry for an event, item and what dropped: ' + r.on);
    if (r.order !== 'name,near,hold,fill,beat,weave,shortcut,nodes,start,board,arch,bench,on,locked') out.push('the fields in order: ' + r.order);
    if (r.tidy[0] !== KP.join() || r.tidy[1] !== undefined || r.tidy[2] !== undefined || r.tidy[3] !== '[{"ev":"link","on":"stn001","what":"motion","how":"once"}]' || r.tidy[4] !== 1 || r.tidy[5] !== 'net001,net002') out.push('readLayout drops an item it lacks, a cube as the board, a shape as the bench, a clip on a shape, and a third network (one bad): ' + J(r.tidy));
    if (r.bad2 !== 0 || r.rec !== J({ name: 'Small World', near: 1.1, hold: 1.5, fill: 8, beat: 1.2, weave: 10, shortcut: 10, nodes: KP, start: 'stn001', board: 'brd001', arch: 'arc001', bench: 'bnc001', on: NETREC.on })) out.push('the scene read: ' + J([r.bad2, r.rec]));
    if (!r.lay[0] || !r.lay[1]) out.push('layout.json carries the network and gives it back: ' + J(r.lay));
    if (J(r.can) !== '[2,true,false,true]') out.push('two a scene (LIMITS.n, canAdd with one, two, one again): ' + J(r.can));
    bad(out);
  });

  await step('studio network: people and stand-ins: with nobody the eight stand-ins are the nodes; four walking through the arch become nodes and hide four stand-ins (people + stand-ins = fill); one who sits on the bench leaves (a stand-in back); one who never walked through it is none', async () => {
    const out = [];
    const r = await ss(`(() => {
      const W = window.__nw, o = {}, sh = ids => ids.map(i => +STU.items.get(i).shown).join('');
      setEdit(false); W.u0 = UNDO.length; W.key0 = keyOf(); W.walk(${T0}, ${T0 + 2000}, null);
      let s = W.s(); o.alone = [W.nodes(), s.hidden.join(), s.links.length, s.comps, s.hub, s.referee, s.phase, sh(${J(KP)})];
      W.walk(${T0 + 2100}, ${T0 + 2600}, [['a1', -0.75, 4], ['a2', -0.25, 4], ['a3', 0.25, 4], ['b1', 0.75, 4], ['c1', -0.6, -1.8]]);
      s = W.s(); o.arch = [W.nodes(), s.hidden.join(), sh(${J(KP)}), s.nodes.filter(n => n.kind === 'person').length];
      W.walk(${T0 + 2700}, ${T0 + 4000}, [['a1', 0.8, 0.6], ['a2', -0.8, 0.6], ['a3', 0, -1], ['b1', 1.7, 0.5, 1.2], ['c1', -0.6, -1.8]]);
      s = W.s(); o.bench = [W.nodes(), s.hidden.join(), sh(${J(KP)}), s.links.length];
      return o; })()`);
    if (J(r.alone) !== J([KP.join(), '', 0, 8, '', 'me', 'idle', '11111111'])) out.push('nobody: the eight stand-ins are the nodes, all shown, no thread, eight islands, no hub, this page the referee, idle: ' + J(r.alone));
    if (J(r.arch) !== J(['kpr001,kpr002,kpr003,kpr004,@a1,@a2,@a3,@b1', 'kpr005,kpr006,kpr007,kpr008', '11110000', 4])) out.push('four through the arch: people after the stand-ins kept, four stand-ins hidden, c1 (never through it) none: ' + J(r.arch));
    if (J(r.bench) !== J(['kpr001,kpr002,kpr003,kpr004,@a1,@a2,@a3,kpr005', 'kpr006,kpr007,kpr008', '11111000', 0])) out.push('b1 on the bench leaves and a stand-in comes back; nobody near: no thread: ' + J(r.bench));
    bad(out);
  });

  const T1 = T0 + 5000;
  const LING = [['a1', 0.8, 0.6], ['a2', -0.2, 0.6], ['a3', 0.8, -0.6], ['b1', 1.7, 0.5, 1.2], ['c1', -0.6, -1.8]];
  await step('studio network: lingering: two people 1 m apart get a thread after hold (1.5 s), not before, its moment when the hold was met; one 1.2 m away (beyond near) and one on the bench 0.9 m away get none; a third joining makes one island of three, the hub the one with two threads (its crown drawn), the drawing one ring and a band a thread each', async () => {
    const out = [];
    const r = await ss(`(() => {
      const W = window.__nw, o = {};
      W.walk(${T1}, ${T1 + 1400}, ${J(LING)}); o.before = W.links();
      W.walk(${T1 + 1500}, ${T1 + 1800}, ${J(LING)}); o.after = [W.links(), W.s().links.map(l => l[2]).join()];
      W.walk(${T1 + 1900}, ${T1 + 3500}, ${J(LING)}); o.still = W.links();
      const L2 = ${J(LING)}.map(h => h[0] === 'a3' ? ['a3', -0.2, -0.4] : h);
      W.walk(${T1 + 3600}, ${T1 + 5600}, L2);
      const s = W.s(), c = id => s.nodes.find(n => n.id === id).comp;
      o.isl = [W.links(), s.comps, s.hub, c('@a1') === c('@a3') && c('@a1') !== c('kpr001'), JSON.stringify(s.drawn), NET.root.children.length,
        NET.log.filter(x => x[0] === 'ev' && x[1].t >= ${T1}).map(x => x[1].ev).join()];
      return o; })()`);
    if (r.before !== '') out.push('no thread before hold: ' + r.before);
    if (r.after[0] !== '@a1-@a2' || r.after[1] !== String(T1 + 1500)) out.push('a thread after hold, its moment the hold met: ' + J(r.after));
    if (r.still !== '@a1-@a2') out.push('1.2 m apart (beyond near), and one on the bench: no thread: ' + r.still);
    if (r.isl[0] !== '@a1-@a2,@a2-@a3' || r.isl[1] !== 6 || r.isl[2] !== '@a2' || !r.isl[3]) out.push('a third joining: one island of three among six, the hub a2: ' + J(r.isl));
    if (r.isl[4] !== '{"rings":12,"threads":2,"sparks":0,"crown":1}' || r.isl[5] !== 4) out.push('drawn: 8 rings and a band a thread end (12), 2 threads, the crown; four meshes made once: ' + J(r.isl.slice(4, 6)));
    if (r.isl[6] !== 'link,merge,link,merge') out.push('the events: a link and a merge each time: ' + r.isl[6]);
    bad(out);
  });

  // a game by the stone, played through with the referee here: the moments (ms after the press) from the threads woven
  // (a1-a2, a2-a3, a3-kpr005: the spark from a1, the least-linked with the lowest id, 3 hops; a1's shortcut to kpr005, 3 hops
  // away: 2 hops the second time)
  const T3 = T1 + 7000, X1 = T3 + 3000 + 10000 + 4 * 1200 + 5000, S2 = X1 + 10000, E = S2 + 3 * 1200 + 5000, DONE = E + 20000;
  const P = (o) => LING.map(h => (o[h[0]] ? [h[0], ...o[h[0]]] : h));
  const WV = P({ a3: [-0.2, -0.4] }), WV2 = P({ a3: [-1.6, -0.2] }), SC1 = P({ a1: [-1.0, -0.9], a3: [-1.6, -0.2] }), SC2 = P({ a1: [-2.5, -0.8], a3: [-0.2, -0.4] }), SC3 = P({ a1: [-1.2, 1.2], a3: [-0.2, -0.4] });
  await step('studio network: a game by the stone: game 1 at the press, the threads cleared, a press during it taken and ignored; the weave counts lingering from its start; the spark from the least-linked (lowest id) reaches 4 of 8 in 3 hops; shortcutting, 2 hops away refused and 3 away taken (one each), the far marks; the second spark 2 hops; the end; idle with the threads kept; the board\'s words at every 100 ms and the events in order', async () => {
    const out = [];
    const a = await ss(`(() => { const W = window.__nw; W.walk(${T3 - 300}, ${T3 - 100}, ${J(WV)}); W.boards.length = 0; W.phases.length = 0; window.__T = ${T3}; const ok = pressFire('stn001'); W.walk(${T3}, ${T3 + 300}, ${J(WV)});
      const s = W.s(); return [ok, JSON.stringify(s.out && { g: s.out.g, at: s.out.at, pn: s.out.pn, links: s.out.links.length }), s.phase, s.board.lines.join(' / ')]; })()`);
    if (a[0] !== true || a[1] !== J({ g: 1, at: T3, pn: 1, links: 0 }) || a[2] !== 'count' || a[3] !== '3') out.push('the stone pressed: game 1 at its moment, the threads cleared, counting: ' + J(a));
    await nap(300);
    const b = await ss(`(() => { const W = window.__nw; W.walk(${T3 + 400}, ${T3 + 400}, ${J(WV)}); window.__T = ${T3 + 450}; const ok = pressFire('stn001'); W.walk(${T3 + 500}, ${T3 + 4400}, ${J(WV)}); const s = W.s();
      const o = [ok, s.out.g, s.out.at, s.out.pn, W.links()]; W.walk(${T3 + 4500}, ${T3 + 4800}, ${J(WV)}); return o.concat([W.links(), W.s().links.map(l => l[2]).join(), W.s().board.lines.join(' / ')]); })()`);
    if (J(b.slice(0, 5)) !== J([true, 1, T3, 2, '']) || b[5] !== '@a1-@a2,@a2-@a3' || b[6] !== `${T3 + 4500},${T3 + 4500}` || b[7] !== 'WEAVE / Get the whole room into one colour. / 6 colours left. / 0:09') out.push('a press while counting taken (pn 2) and ignored; those who stood together all along joined a hold after the weave began, not before: ' + J(b));
    const c = await ss(`(() => { const W = window.__nw; W.walk(${T3 + 4900}, ${T3 + 12900}, ${J(WV2)}); const s = W.s(); const o = [W.links(), JSON.stringify(s.times)];
      W.walk(${T3 + 13000}, ${X1}, ${J(SC1)}); STUDIO.netFake({ me: '@a1' }); const s1 = W.s(); o.push(JSON.stringify(s1.spark1), W.far(), s1.phase);
      W.walk(${X1 + 100}, ${X1 + 2600}, ${J(SC1)}); o.push(W.links());
      W.walk(${X1 + 2700}, ${X1 + 4500}, ${J(SC2)}); o.push(W.links(), W.s().links.filter(l => l[3]).map(l => l[2]).join(), W.far());
      W.walk(${X1 + 4600}, ${S2 - 100}, ${J(SC3)}); o.push(W.links());
      W.walk(${S2}, ${E + 100}, ${J(SC3)}); const s2 = W.s(); o.push(JSON.stringify(s2.spark2), s2.phase);
      W.walk(${E + 200}, ${DONE + 200}, ${J(SC3)}); const s3 = W.s(); o.push(s3.phase, s3.links.length, s3.best);
      o.push(W.boards, W.phases.join(), NET.log.filter(x => x[0] === 'ev' && x[1].t >= ${T3} && x[1].ev !== 'link' && x[1].ev !== 'merge').map(x => x[1].ev + ':' + x[1].k).join(' '));
      STUDIO.netFake({ me: null }); return o; })()`);
    const [lk, times, sp1, far1, ph1, ref2, lk2, tsc, far2, lk3, sp2, ph2, ph3, nl, best, boards, phases, evs] = c;
    if (lk !== '@a1-@a2,@a2-@a3,@a3-kpr005') out.push('the woven web: ' + lk);
    // (the moments as the weave ends: the second spark, with no shortcut yet, would take 3 hops too; E and DONE once it is made)
    const tw = { at: T3, s1: T3 + 13000, x1: X1, s2: S2, e: S2 + 4 * 1200 + 5000, done: S2 + 4 * 1200 + 5000 + 20000 };
    if (times !== J(tw)) out.push('the moments: ' + times + ' want ' + J(tw));
    if (sp1 !== J({ start: '@a1', h: 3, n: 4, N: 8, d: [-1, -1, -1, -1, 0, 1, 2, 3] }) || ph1 !== 'shortcut') out.push('the first spark from a1 (least linked, lowest id): 4 of 8 in 3 hops: ' + J([sp1, ph1]));
    if (far1 !== 'kpr001,kpr002,kpr003,kpr004,kpr005') out.push('far for a1: 3 hops or more, or another island: ' + far1);
    if (ref2 !== lk) out.push('lingering 2 s by a3 (2 hops away): no shortcut: ' + ref2);
    if (lk2 !== lk + ',@a1-kpr005!' || tsc !== String(X1 + 2700 + 1500) || far2 !== '') out.push('by kpr005 (3 hops away): a shortcut, its moment, no more far marks: ' + J([lk2, tsc, far2]));
    if (lk3 !== lk2) out.push('a second shortcut for a1 (by kpr004) refused: ' + lk3);
    if (sp2 !== J({ start: '@a1', h: 2, n: 4, N: 8, d: [-1, -1, -1, -1, 0, 1, 2, 1] }) || ph2 !== 'end') out.push('the second spark: 4 of 8 in 2 hops, then the end: ' + J([sp2, ph2]));
    if (ph3 !== 'idle' || nl !== 4 || best !== -1) out.push('idle after, the threads kept, no best (nobody reached all): ' + J([ph3, nl, best]));
    // (the weave's colours left: the room's islands (the outcome's), 8, then 6 as a1-a2-a3 join, 5 with kpr005; the shortcuts'
    // words this device's own: not a node yet (Watch the shortcuts.; the pretend own node set just after), far ones for a1,
    // then its shortcut made)
    const left = (h, a, b) => Array.from({ length: a - b + 1 }, (_, i) => `${h} / 0:${String(a - i).padStart(2, '0')}`), WT = 'WEAVE / Get the whole room into one colour.', SC = 'SHORTCUT / ';
    const want = ['3', '2', '1', ...left(WT + ' / 8 colours left.', 10, 9), ...left(WT + ' / 6 colours left.', 9, 7), ...left(WT + ' / 5 colours left.', 7, 1), 'SPARK / It travels only along threads.', 'SPARK / It reached 4 of 8 in 3 hops. / 4 never heard of it.',
      SC + 'Watch the shortcuts. / 0:10', ...left(SC + 'One new thread each, to someone glowing red. They are far from you in the web.', 10, 6), ...left(SC + 'Your shortcut is made.', 6, 1),
      'SPARK / It travels only along threads.', 'SPARK / It reached 4 of 8 in 2 hops. / 4 never heard of it.',
      '3 hops, then 2. / A few shortcuts make a small world.', 'SMALL WORLD / Stand close to someone and a thread joins you. / Press the stone to play.'];
    if (J(boards) !== J(want)) out.push('the board\'s words through the game: ' + J(boards));
    if (phases !== 'count,weave,spark,shortcut,spark2,end,idle') out.push('the phases: ' + phases);
    if (evs !== 'count:3 spark:1 hop:1 hop:2 hop:3 far:0 spark:2 hop:-1 hop:-2 end:0') out.push('the events in order: ' + evs);
    bad(out);
  });

  await step('studio network: the room\'s outcome { g, at, pn, nodes, links } (people as @ and their id, no names); apply(state()) gives state(); nothing of it in layout.json, the draft or Undo, the records unchanged; Forget clears the threads and the game, keeps the nodes, writes no Undo step', async () => {
    const out = [];
    const r = await ss(`(() => {
      const s1 = HOST.cur.collab.state(), v = s1['nr.net001'], o = [Object.keys(v).join(), JSON.stringify(v.nodes), v.links.length];
      HOST.cur.collab.apply(JSON.parse(JSON.stringify(s1))); o.push(JSON.stringify(HOST.cur.collab.state()) === JSON.stringify(s1));
      const lay = JSON.stringify(layoutOut()); draftNow(); const dr = store.get(draftKey()) || '';
      o.push(/@a1|"links"|"nr\\.|"pn"/.test(lay), /@a1|"links"|"pn"/.test(dr), dr.length > 0, UNDO.length === window.__nw.u0, keyOf() === window.__nw.key0);
      const u = UNDO.length; o.push(STUDIO.netForget('net001')); window.__nw.go(window.__T + 100, null);
      const s = window.__nw.s(); o.push(JSON.stringify(s.out && { g: s.out.g, at: s.out.at, links: s.out.links.length }), s.phase, s.nodes.length, UNDO.length - u, s.board.lines[0]);
      return o; })()`);
    if (r[0] !== 'g,at,pn,nodes,links' || r[1] !== J(['kpr001', 'kpr002', 'kpr003', 'kpr004', '@a1', '@a2', '@a3', 'kpr005']) || r[2] !== 4) out.push('the outcome\'s fields and nodes: ' + J(r.slice(0, 3)));
    if (r[3] !== true) out.push('apply(state()) gives state() back');
    if (r[4] !== false || r[5] !== false || r[6] !== true) out.push('nothing of the outcome in layout.json or the draft (written): ' + J(r.slice(4, 7)));
    if (r[7] !== true || r[8] !== true) out.push('no Undo step and the records unchanged through the game: ' + J(r.slice(7, 9)));
    if (r[9] !== true || r[10] !== J({ g: 1, at: 0, links: 0 }) || r[11] !== 'idle' || r[12] !== 8 || r[13] !== 0 || r[14] !== 'SMALL WORLD') out.push('Forget: no threads, no game, the nodes kept, no Undo step: ' + J(r.slice(9)));
    bad(out);
  });

  // a known web as the room's outcome, written by another device (the referee 'zz'): a chain kpr001 to kpr005 with kpr006 on
  // kpr002, and kpr007-kpr008 apart; then the ring of eight
  const TG = DONE + 30000, TG2 = TG + 70000, TG3 = TG2 + 62000, lk = (a, b, t, s) => ['kpr00' + a, 'kpr00' + b, t, s || 0];
  const WEB = { g: 7, at: TG, nodes: KP, links: [lk(1, 2, TG + 4000), lk(2, 3, TG + 4000), lk(3, 4, TG + 4000), lk(4, 5, TG + 4000), lk(2, 6, TG + 4000), lk(7, 8, TG + 4000)], best: 5 };
  await step('studio network: a known web from the room (this device not the referee: it writes nothing): two islands, the hub, the drawing; the spark from the least-linked (lowest id) reaches 6 of 8 in 4 hops; far for kpr001 while shortcutting; with its shortcut 2 hops; the end with the room\'s best; the ring of eight: ONE WORLD (the spark 5 s after it), 4 hops then 4 (not already small: more than 3), the best 4, its constellation 2.8 m across; a star: no shortcuts and no second spark, already small; a star with a tail: this device\'s own shortcut words (nobody far, Watch the shortcuts. for one not a node, red ones, its shortcut made), never in the room; the weave\'s colours left; two islands and a singleton laid out apart, the same twice; a path of 12\'s sky rings shrunk apart', async () => {
    const out = [];
    const r = await ss(`(() => {
      const W = window.__nw, o = {}, w0 = NET.log.filter(x => x[0] === 'write').length, B = () => W.s().board.lines.join(' / ');
      STUDIO.netFake({ ref: 'zz', me: 'kpr001' }); W.go(${TG - 1000}, null); W.room(${J(WEB)}); W.go(${TG + 3500}, null); W.go(${TG + 3500}, null);
      let s = W.s(); o.weave = [s.phase, s.comps, s.hub, s.referee, B(), JSON.stringify(s.drawn), s.hidden.length];
      W.go(${TG + 13600}, null); s = W.s(); o.spark = [s.phase, JSON.stringify(s.spark1), s.drawn.sparks];
      W.go(${TG + 18400}, null); o.reach = B();
      W.go(${TG + 24500}, null); o.far = [W.s().phase, W.far()]; o.farB = B();
      W.room(${J(Object.assign({}, WEB, { links: WEB.links.concat([lk(1, 5, TG + 25000, 1)]) }))}); W.go(${TG + 25500}, null); o.far.push(W.far()); o.farB2 = B();
      W.go(${TG + 34100}, null); s = W.s(); o.sp2 = [s.phase, JSON.stringify(s.spark2), JSON.stringify(s.times)];
      W.go(${TG + 42700}, null); o.end = [W.s().phase, B()];
      W.room(${J({ g: 8, at: TG2, nodes: KP, links: KP.map((k, i) => [k, KP[(i + 1) % 8], TG2 + 4000, 0]), best: 5 })}); W.go(${TG2 + 3500}, null); o.one = [W.s().comps, B()];
      W.go(${TG2 + 41100}, null); s = W.s(); o.ring = [s.phase, JSON.stringify([s.spark1.h, s.spark1.n, s.spark2.h, s.bestNew]), B()];
      // (its constellation: the hub kpr001 in the middle, 4 hop rings 0.35 m apart, so 2.8 m across, two nodes a ring but the last)
      { const L = netLayout(netDerive(netRec('net001'))), rr = KP => KP.map((k, i) => +Math.hypot(L.x[i], L.z[i]).toFixed(2)); o.lay = rr(${J(KP)}); }
      W.room(${J({ g: 9, at: TG3, nodes: KP, links: KP.slice(1).map(k => ['kpr001', k, TG3 + 4000, 0]), best: 4 })}); W.go(${TG3 + 3500}, null); W.go(${TG3 + 9100}, null); W.go(${TG3 + 17700}, null); s = W.s();
      o.star = [s.phase, JSON.stringify(s.times), B(), NET.log.filter(x => x[0] === 'ev' && x[1].t >= ${TG3}).map(x => x[1].ev).filter(e => e !== 'link' && e !== 'merge' && e !== 'one').join()];
      // (a star with a tail: kpr001 the middle, linked to each of kpr002 to kpr007, and kpr007 to kpr008; kpr002 and kpr008 3
      // hops apart, so the shortcuts run, but nobody is far from kpr001: its own words; one who is not a node: Watch the
      // shortcuts.; kpr002 sees red)
      const TG4 = ${TG3 + 40000};
      W.room(${J({ g: 10, at: TG3 + 40000, nodes: KP, links: KP.slice(1, 7).map(k => ['kpr001', k, TG3 + 44000, 0]).concat([['kpr007', 'kpr008', TG3 + 44000, 0]]) })}); W.go(TG4 + 3500, null); W.go(TG4 + 20000, null);
      o.near = [W.s().phase, B()]; STUDIO.netFake({ ref: 'zz', me: '@nobody' }); W.go(TG4 + 20100, null); o.near.push(B()); STUDIO.netFake({ ref: 'zz', me: 'kpr002' }); W.go(TG4 + 20200, null); o.near.push(B(), W.far());
      o.nearState = /Nobody|shortcut is made|glowing/.test(JSON.stringify(HOST.cur.collab.state()));
      o.wrote = NET.log.filter(x => x[0] === 'write').length - w0; o.out = JSON.stringify(W.s().out);
      // (the constellation of two islands and a singleton: a chain kpr001 to kpr004, a chain kpr005 to kpr007, kpr008 alone:
      // every node its own place, two fresh layouts of the same outcome equal; a path of 12 (hub its second node, 10 rings
      // 0.14 m apart): the sky rings shrunk so no two neighbours' outermost bands touch)
      // (the room's clock left where it was: the next step walks on from TG3 + 70 s)
      W.room(${J({ g: 11, at: TG3 + 60300, nodes: KP, links: [[1, 2], [2, 3], [3, 4], [5, 6], [6, 7]].map(([a, b]) => ['kpr00' + a, 'kpr00' + b, TG3 + 64300, 0]) })});
      { const D = netDerive(netRec('net001')), a = netLayout(Object.assign({}, D, { lay: null })), b = netLayout(Object.assign({}, D, { lay: null }));
        let md = 1e9; for (let i = 0; i < D.N; i++) for (let j = i + 1; j < D.N; j++) md = Math.min(md, Math.hypot(a.x[i] - a.x[j], a.z[i] - a.z[j]));
        o.isl = [D.ncomp, D.N, +md.toFixed(3), JSON.stringify([...a.x, ...a.z, a.k]) === JSON.stringify([...b.x, ...b.z, b.k])]; }
      { const N = 12, adj = new Uint8Array(N * N), deg = new Int8Array(N);
        for (let i = 0; i + 1 < N; i++) { adj[i * N + i + 1] = adj[(i + 1) * N + i] = 1; deg[i]++; deg[i + 1]++; }
        const L = netLayout({ N, hub: 1, adj, deg }), r = i => NET_SKY_RING * L.k * (NET_RING_R + NET_BAND * deg[i]);
        let worst = 1e9; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) worst = Math.min(worst, Math.hypot(L.x[i] - L.x[j], L.z[i] - L.z[j]) - r(i) - r(j));
        o.path = [+L.k.toFixed(3), +worst.toFixed(3)]; }
      STUDIO.netFake({ ref: null, me: null }); return o; })()`);
    if (J(r.weave) !== J(['weave', 2, 'kpr002', 'zz', 'WEAVE / Get the whole room into one colour. / 2 colours left. / 0:10', '{"rings":20,"threads":6,"sparks":0,"crown":1}', 0])) out.push('weaving: two islands, the hub kpr002, the referee elsewhere, every stand-in shown and drawn (8 rings and 12 bands, 6 threads, the crown): ' + J(r.weave));
    if (r.spark[0] !== 'spark' || r.spark[1] !== J({ start: 'kpr001', h: 4, n: 6, N: 8, d: [0, 1, 2, 3, 4, 2, -1, -1] }) || r.spark[2] !== 1) out.push('the spark from kpr001 (least linked, lowest id), one spark crossing at half a beat: ' + J(r.spark));
    if (r.reach !== 'SPARK / It reached 6 of 8 in 4 hops. / 2 never heard of it.') out.push('after its last hop: ' + r.reach);
    if (J(r.far) !== J(['shortcut', 'kpr004,kpr005,kpr007,kpr008', ''])) out.push('far for kpr001: 3 hops or more and the other island; none once it has a shortcut: ' + J(r.far));
    if (r.sp2[0] !== 'spark2' || r.sp2[1] !== J({ start: 'kpr001', h: 2, n: 6, N: 8, d: [0, 1, 2, 2, 1, 2, -1, -1] }) || r.sp2[2] !== J({ at: TG, s1: TG + 13000, x1: TG + 24000, s2: TG + 34000, e: TG + 42600, done: TG + 62600 })) out.push('the second spark with the shortcut: 2 hops; the moments: ' + J(r.sp2));
    if (r.farB !== 'SHORTCUT / One new thread each, to someone glowing red. They are far from you in the web. / 0:10' || r.farB2 !== 'SHORTCUT / Your shortcut is made. / 0:09') out.push('the board for kpr001: red ones far from it, then its shortcut made: ' + J([r.farB, r.farB2]));
    const NB = 'SHORTCUT / Nobody is far from you. / Help two others meet. / 0:09';
    if (J(r.near) !== J(['shortcut', NB, 'SHORTCUT / Watch the shortcuts. / 0:09', 'SHORTCUT / One new thread each, to someone glowing red. They are far from you in the web. / 0:09', 'kpr008']) || r.nearState !== false) out.push('a star with a tail while shortcutting: nobody far from its middle (its own words), Watch the shortcuts. for one who is not a node, kpr002 sees kpr008 red; none of it in the room: ' + J([r.near, r.nearState]));
    if (J(r.end) !== J(['end', '4 hops, then 2. / A few shortcuts make a small world. / Room best: 5 hops'])) out.push('the end, the room\'s best from the outcome: ' + J(r.end));
    if (J(r.one) !== J([1, 'ONE WORLD / Get the whole room into one colour. / 0:06'])) out.push('the ring of eight while weaving: ONE WORLD, the spark 5 s after the thread that made it: ' + J(r.one));
    if (J(r.lay) !== J([0, 0.35, 0.7, 1.05, 1.4, 1.05, 0.7, 0.35])) out.push('the ring\'s constellation: the hub in the middle, a ring a hop, 2.8 m across: ' + J(r.lay));
    if (J(r.ring) !== J(['end', '[4,8,4,4]', '4 hops, then 4. / It reached 8 of 8 in 4 hops. / Room best: 4 hops'])) out.push('the ring\'s end: every node reached in 4 hops twice (more than 3: not already small), the best 4: ' + J(r.ring));
    if (J(r.star) !== J(['end', J({ at: TG3, s1: TG3 + 9000, x1: TG3 + 17600, s2: TG3 + 17600, e: TG3 + 17600, done: TG3 + 37600 }), '2 hops, then 2. / The web was already small. / Room best: 2 hops', 'spark,end']))
      out.push('a star (nobody 3 hops from anybody): the weave ends 5 s after one world, no shortcuts and no second spark, already small: ' + J(r.star));
    if (r.wrote !== 0) out.push('a device that is not the referee writes nothing: ' + r.wrote + ' writes ' + r.out);
    if (!(r.isl[0] === 3 && r.isl[1] === 8 && r.isl[2] > 0.1 && r.isl[3])) out.push('two islands and a singleton: 3 islands of 8 nodes, every node its own place (the nearest two more than 0.1 m apart), two layouts equal: ' + J(r.isl));
    if (!(r.path[0] < 1 && r.path[1] > 0)) out.push('a path of 12 in the sky: the rings shrunk (k under 1) and no two nodes\' outermost bands touching: ' + J(r.path));
    bad(out);
  });

  await step('studio network: fill: 3 with nobody in shows the first three stand-ins and hides five; 0 hides them all and draws nothing', async () => {
    const r = await ss(`(() => {
      const W = window.__nw, T = ${TG3 + 70000}, o = [], sh = () => ${J(KP)}.map(i => +STU.items.get(i).shown).join('');
      STUDIO.netForget('net001'); setRec('net001', { fill: 3 }); W.walk(T, T + 1000, null); o.push(W.nodes(), W.s().hidden.join(), sh());
      setRec('net001', { fill: 0 }); W.walk(T + 1100, T + 2000, null); o.push(W.nodes(), sh(), NET.root.visible);
      return o; })()`);
    if (J(r) !== J(['kpr001,kpr002,kpr003', 'kpr004,kpr005,kpr006,kpr007,kpr008', '11100000', '', '00000000', false])) bad(['fill 3, then 0: ' + J(r)]);
  });

  await wp.close();
});
// Sends to the output page (v157; tools/output/SPEC.md, tools/studio/SPEC.md "Sends to the output page (MIDI and OSC)"):
// the send entries' checks (a cube's, a press's, a sequence's, a motion's beat; a layout's bad ones counted), the cards'
// rows on both twins and their Undo steps, the events HOST.cur.out gives a listener (a press stamp, a sequence's start, an
// 'at' and its stop, an everyone cube entered by a pretend head, the effect 'send'), this device's own cube sending the
// effect (a spy) and one without sends not, act() for each do, sw and bt in the state, and a motion on the beat
block('studio sends', async () => {
  const sp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  sp.on('pageerror', e => errors.push('studio sends: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio sends: ' + m.text()); });
  const ss = s => sp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => sp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio sends: ' + b)); };
  const J = JSON.stringify, T0 = 1e6;
  // (in the page: one frame at the held time T with your head at h; the events a listener got; what this block made taken away)
  const HELP = `window.__sx = window.__sx || {
    at: (T, h) => { window.__T = T; STU.head = (h || [20, 1.6, 20]).slice(0, 3); itemsStep(0.1, performance.now()); return 0; },
    evs: () => { const e = window.__sxe.splice(0); return e.map(x => [x.ev, x.id, x.who, x.at, x.t === undefined ? null : x.t, x.send.length, x.try || 0].join(':')); },
    clean: () => {
      for (const it of [...STU.items.values()]) if (/^sx/.test(it.id)) removeItem(it.id);
      for (const id of ['box001', 'fig001', 'cube01']) if (STU.items.has(id)) setRec(id, { press: undefined, send: undefined, all: undefined, motion: undefined });
      STU.qr.clear(); STU.pr.clear(); STU.sw.clear(); STU.bt = null; PRESS.last.clear(); SEQ.last.clear(); SENDS.last.clear(); SENDS.win.length = 0; SENDS.hov.clear();
      BEH.fake = null; SENDS.spy = null; trgReset('t'); resetSeen(); window.__sx.at(window.__T); window.__sxe.length = 0; return 0;
    },
  }`;
  await step('studio sends: the record: a cube\'s, a press\'s and a sequence\'s send entries checked (a wrong on, note and cc both, a note of 128, a hold on leaving, a bad address and a duplicate dropped; t only for at; channel 1 not written; at most 8; not a list a bad record), a press with only sends kept, a motion\'s beat; the state and layout.json carry them; a layout\'s bad entries counted and said on the Scene pane', async () => {
    await sp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { errors.push('studio sends: the test scene did not load'); return; }
    await ss(`(${HELP}, GL.renderer.setAnimationLoop(null), behNow = () => window.__T, trgClock = () => window.__T, window.__T = ${T0}, window.__sxe = [], window.__sxoff = STUDIO.out.listen(e => window.__sxe.push(e)), 0)`);
    const out = [];
    const r = await ss(`(() => {
      const C = send => norm('c', { name: 'C', p: [0, 1, 0], send }), B = STU.items.get('box001').rec, O = press => norm('o', Object.assign({}, B, { press }));
      const many = Array.from({ length: 9 }, (_, i) => ({ on: 'enter', note: i }));
      return [JSON.stringify(C([{ on: 'enter' }, { on: 'enter' }, { on: 'press' }, { on: 'leave', note: 36, cc: 7 }, { on: 'leave', note: 128 }, { on: 'enter', note: 36, ch: 1, val: 100, hold: true },
        { on: 'leave', note: 40, hold: true }, { on: 'enter', osc: '/a//b' }, { on: 'enter', osc: '/my/addr', t: 3 }, { on: 'on', cc: 7, val: 64, ch: 0 }]).send),
        C(many).send.length, C('x'), 'send' in C([]), 'send' in C([{ on: 'start' }]),
        JSON.stringify(norm('q', { name: 'Q', send: [{ on: 'at', t: 1.234 }, { on: 'at' }, { on: 'start', note: 60 }] }, 'sxq001').send),
        JSON.stringify(O({ send: [{ on: 'press' }] }).press), JSON.stringify(O({ who: 'own', send: [{ on: 'hover', cc: 1 }] }).press), 'press' in O({ send: [{ on: 'enter' }] }), O({ send: 5 }),
        JSON.stringify(normMotion({ kind: 'spin', beat: 2 })), normMotion({ kind: 'spin', beat: 3 })];
    })()`);
    if (r[0] !== '[{"on":"enter"},{"on":"enter","note":36,"val":100,"hold":true},{"on":"enter","osc":"/my/addr"},{"on":"on","cc":7,"val":64,"ch":0}]') out.push('a cube\'s entries checked: ' + r[0]);
    if (r[1] !== 8 || r[2] !== null || r[3] !== false || r[4] !== false) out.push('at most 8, not a list a bad record, none kept absent: ' + J(r.slice(1, 5)));
    if (r[5] !== '[{"on":"at","t":1.23},{"on":"start","note":60}]') out.push('a sequence\'s: ' + r[5]);
    if (r[6] !== '{"send":[{"on":"press"}]}' || r[7] !== '{"send":[{"on":"hover","cc":1}],"who":"own"}' || r[8] !== false || r[9] !== null) out.push('a press with only sends kept, who own after: ' + J(r.slice(6, 10)));
    if (r[10] !== '{"kind":"spin","speed":6,"amount":0,"axis":"y","start":"always","beat":2}' || r[11] !== null) out.push('a motion\'s beat: ' + J(r.slice(10)));
    const l = await ss(`(() => {
      window.__sx.clean(); setRec('cube01', { send: [{ on: 'enter', note: 36 }] }); setRec('box001', { press: { send: [{ on: 'press' }] } });
      const st = HOST.cur.collab.state(), L = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(L)));
      const lay = JSON.parse(JSON.stringify(L)); lay.cubes.find(c => c.id === 'cube01').send.push({ on: 'press' }, { on: 'enter', note: 999 }); lay.objects.find(o => o.id === 'box001').press.send.push({ on: 'enter' });
      const bl = readLayout(lay); STU.badSend = bl.sendBad; X.tab = 'scene'; renderPanes();
      const said = /3 of the sends to the output page in layout\\.json could not be read/.test(document.querySelector('#pane-scene').textContent); STU.badSend = 0;
      return [JSON.stringify(st['c.cube01'].send), JSON.stringify(st['o.box001'].press), JSON.stringify(back.items.find(x => x.id === 'cube01').rec.send), JSON.stringify(back.items.find(x => x.id === 'box001').rec.press), bl.sendBad, said];
    })()`);
    if (l[0] !== '[{"on":"enter","note":36}]' || l[1] !== '{"send":[{"on":"press"}]}' || l[2] !== l[0] || l[3] !== l[1]) out.push('the state and layout.json carry them: ' + J(l.slice(0, 4)));
    if (l[4] !== 3 || !l[5]) out.push('a layout\'s bad entries counted and said on the Scene pane: ' + J(l.slice(4)));
    bad(out);
  });

  await step('studio sends: the cards (page and headset twins): a cube\'s Sends to the output page On (walking in and out, one Undo step), Add a send... (a note, held, one step) with the page\'s fields only on the page, Try (the effect with try), ✕ (one step), Off; an object\'s Sends under its press; a sequence\'s At ... s; a motion\'s On the beat; Undo of STUDIO.sendSet', async () => {
    const out = [];
    const r = await ss(`(() => {
      window.__sx.clean(); setEdit(true); select('cube01'); X.tab = 'item'; renderPanes();
      const page = () => document.querySelector('#pane-item').textContent, xr = () => paneBlocks('item').filter(b => !b.page), rows = () => xr().flatMap(b => (b.row || []).map(x => x.label));
      const res = [/Sends to the output page/.test(page()) && rows().includes('On'), /Only that someone walked in or out goes to the room/.test(page())];
      const u0 = UNDO.length; itemAct('sxOn', 'on'); renderPanes();
      res.push(UNDO.length - u0, JSON.stringify(STU.items.get('cube01').rec.send), page().includes('Walking in · OSC /studio/cube/cube01/enter · no MIDI'), rows().includes('Walking out · OSC /studio/cube/cube01/leave · no MIDI'));
      itemAct('sxPick'); itemAct('sxMidi', 'note'); itemAct('sxN', -12); itemAct('sxCh', 'person'); itemAct('sxHold', 'on'); renderPanes();
      res.push(!!document.querySelector('#stuSendNum') && !!document.querySelector('#stuSendOsc'), !xr().some(b => b.input), rows().includes('Hold until they walk out') || xr().some(b => b.label === 'Hold until they walk out'));
      const u1 = UNDO.length; itemAct('sxAdd'); renderPanes();
      res.push(UNDO.length - u1, JSON.stringify(STU.items.get('cube01').rec.send[2]), page().includes('Walking in · OSC /studio/cube/cube01/enter · note 48, channel by person, held while inside'));
      const spy = []; SENDS.spy = (t, d, q) => { spy.push([t, d.id, d.ev, d.try || 0, q]); return true; }; window.__T += 1000; itemAct('sxTry', 1); SENDS.spy = null;
      res.push(JSON.stringify(spy));
      const u2 = UNDO.length; itemAct('sxDel', 2); res.push(UNDO.length - u2, STU.items.get('cube01').rec.send.length);
      itemAct('sxOn', 'off'); res.push('send' in STU.items.get('cube01').rec);
      // an object's press, a sequence, a motion
      const u3 = UNDO.length, got = STUDIO.sendSet('box001', [{ on: 'press', note: 60 }, { on: 'hover' }]); select('box001'); renderPanes();
      res.push(UNDO.length - u3, JSON.stringify(got), page().includes('When pressed · OSC /studio/item/box001/press · note 60, channel 1'), rows().includes('As pointing begins · OSC /studio/item/box001/hover · no MIDI'));
      undo(); res.push('press' in STU.items.get('box001').rec);
      putItem('sxq001', 'q', norm('q', { name: 'Intro', len: 2, send: [{ on: 'at', t: 0.5 }] }, 'sxq001')); select('sxq001'); renderPanes();
      res.push(page().includes('At 0.50 s · OSC /studio/seq/sxq001/at · no MIDI'), rows().includes('At 0.50 s · OSC /studio/seq/sxq001/at · no MIDI'));
      setRec('box001', { motion: { kind: 'spin', speed: 6 } }); select('box001'); renderPanes();
      const u4 = UNDO.length; itemAct('mbeat', '2'); renderPanes();
      res.push(UNDO.length - u4, STU.items.get('box001').rec.motion.beat, /On the beat/.test(page()) && rows().includes('¼'), /Follows the room's beat/.test(page()));
      select(''); setEdit(false);
      return res;
    })()`);
    if (r[0] !== true || r[1] !== true) out.push('the cube\'s card says Sends to the output page and what goes out: ' + J(r.slice(0, 2)));
    if (r[2] !== 1 || r[3] !== '[{"on":"enter"},{"on":"leave"}]' || !r[4] || !r[5]) out.push('On: walking in and out, one step, its rows on both twins: ' + J(r.slice(2, 6)));
    if (!r[6] || !r[7] || !r[8]) out.push('Add a send...: the page\'s fields only on the page, Hold until they walk out: ' + J(r.slice(6, 9)));
    if (r[9] !== 1 || r[10] !== '{"on":"enter","note":48,"ch":0,"hold":true}' || !r[11]) out.push('Add: one step, the entry, its words: ' + J(r.slice(9, 12)));
    if (r[12] !== '[["send","cube01","leave",1,false]]') out.push('Try sends the effect with try: ' + r[12]);
    if (r[13] !== 1 || r[14] !== 2 || r[15] !== false) out.push('✕ one step, Off takes the list away: ' + J(r.slice(13, 16)));
    if (r[16] !== 1 || r[17] !== '[{"on":"press","note":60},{"on":"hover"}]' || !r[18] || !r[19] || r[20] !== false) out.push('an object\'s Sends, STUDIO.sendSet one step and Undo: ' + J(r.slice(16, 21)));
    if (!r[21] || !r[22]) out.push('a sequence\'s At ... s on both twins: ' + J(r.slice(21, 23)));
    if (r[23] !== 1 || r[24] !== 2 || !r[25] || !r[26]) out.push('a motion\'s On the beat: ' + J(r.slice(23)));
    bad(out);
  });

  await step('studio sends: a listener on STUDIO.out: a press stamp gives press with its by (a member\'s name as their id); a sequence\'s start, an at and its stop; an everyone cube entered by a pretend head gives enter with that head\'s id and leave 0.3 s after; the effect send gives the event with who its by (a bad one ignored); nothing old replayed', async () => {
    const r = await ss(`(() => {
      window.__sx.clean(); const T = ${T0} + 10000, res = [];
      const d0 = Object.getOwnPropertyDescriptor(HOST.collab, 'members');
      Object.defineProperty(HOST.collab, 'members', { configurable: true, get: () => [{ id: 'm1abc', name: 'Ann' }] });
      STU.pr.set('fig001', { n: 1, at: T - 60000, by: 'Ann' }); window.__sx.at(T); res.push(window.__sx.evs());   // (an old stamp: nothing)
      STU.pr.set('box001', { n: 1, at: T, by: 'Ann' }); window.__sx.at(T + 16); res.push(window.__sx.evs());
      putItem('sxq001', 'q', norm('q', { name: 'Intro', len: 2, send: [{ on: 'at', t: 0.5 }, { on: 'stop', note: 1 }] }, 'sxq001')); window.__sx.at(T + 20);
      seqCmd('sxq001', 'start', T + 100, 'test'); window.__sx.at(T + 116); window.__sx.at(T + 700); window.__sx.at(T + 2200); res.push(window.__sx.evs());
      setRec('cube01', { all: true, send: [{ on: 'enter' }, { on: 'leave', cc: 3 }] }); window.__sx.at(T + 3000);
      BEH.fake = [{ id: 'zz', p: [0, 1.6, 0], ts: T + 3010 }]; window.__sx.at(T + 3016); BEH.fake = null; window.__sx.at(T + 3100); window.__sx.at(T + 3300); res.push(window.__sx.evs()); window.__sx.at(T + 3500); res.push(window.__sx.evs());
      // (an everyone cube's enters are this device's own to work out, never taken from the room: e6u_send.js's sendHeard; the
      // effect is heard for a cube that is each person's own, as the cube is again here)
      studioEffect('send', { id: 'cube01', ev: 'enter', at: T + 3900 }, 'm2xyz'); setRec('cube01', { all: undefined });
      studioEffect('send', { id: 'cube01', ev: 'enter', at: T + 4000 }, 'm2xyz'); studioEffect('send', { id: 'nope01', ev: 'enter', at: 1 }, 'm2xyz'); studioEffect('send', { id: 'box001', ev: 'stop', at: 1 }, 'm2xyz');
      studioEffect('send', { id: 'sxq001', ev: 'at', at: T + 4100, t: 0.5, try: 1 }, 'm2xyz'); res.push(window.__sx.evs());
      Object.defineProperty(HOST.collab, 'members', d0);
      return res;
    })()`);
    const T = T0 + 10000, want = [[], [`press:box001:m1abc:${T}::0:0`], [`start:sxq001::${T + 100}::0:0`, `at:sxq001::${T + 600}:0.5:1:0`, `stop:sxq001::${T + 2100}::1:0`],
      [`enter:cube01:zz:${T + 3010}::1:0`], [`leave:cube01:zz:${T + 3100}::1:0`], [`enter:cube01:m2xyz:${T + 4000}::1:0`, `at:sxq001:m2xyz:${T + 4100}:0.5:1:1`]];
    if (J(r) !== J(want)) bad(['the events: ' + J(r) + ' wanted ' + J(want)]);
  });

  await step('studio sends: this device walking into its own cube with sends calls the effect send (a spy: enter as it walks in, leave 0.3 s after it walks out, in again within that nothing), a cube without sends never; pointing with hover entries sends hover and unhover (quiet); at most 10 a second, the rest dropped and counted', async () => {
    const r = await ss(`(() => {
      window.__sx.clean(); const T = ${T0} + 20000, spy = [], res = [];
      SENDS.spy = (t, d, q) => { spy.push([t, d.id, d.ev, d.at, q ? 1 : 0].join(':')); return true; };
      setRec('cube01', { send: [{ on: 'enter', note: 36 }, { on: 'leave' }] }); putItem('sxc001', 'c', norm('c', { name: 'Plain', p: [6, 1, 6], size: [1, 2, 1] }, 'sxc001'));
      const IN = [0, 1.6, 0], OUT = [20, 1.6, 20];
      window.__sx.at(T, OUT); window.__sx.at(T + 100, IN); window.__sx.at(T + 200, OUT); window.__sx.at(T + 300, IN); window.__sx.at(T + 400, OUT); window.__sx.at(T + 600, OUT); window.__sx.at(T + 800, OUT);
      window.__sx.at(T + 900, [6, 1.6, 6]); window.__sx.at(T + 1500, OUT);
      res.push(spy.splice(0));
      setRec('box001', { press: { send: [{ on: 'hover' }, { on: 'unhover' }] } }); STUDIO.hover('box001'); window.__sx.at(T + 2000); STUDIO.hover(''); window.__sx.at(T + 2100); window.__sx.at(T + 2400); STUDIO.hover(null);
      res.push(spy.splice(0));
      const d0 = SENDS.dropped; for (let k = 0; k < 12; k++) { window.__T = T + 5000 + k * 10; sendFx({ id: 'cube01', ev: 'e' + k, at: window.__T }); }
      res.push(spy.length, SENDS.dropped - d0, STUDIO.out.sends().dropped === SENDS.dropped);
      SENDS.spy = null; return res;
    })()`);
    const T = T0 + 20000, want = [[`send:cube01:enter:${T + 100}:0`, `send:cube01:leave:${T + 400}:0`], [`send:box001:hover:${T + 2000}:1`, `send:box001:unhover:${T + 2100}:1`], 10, 2, true];
    if (J(r) !== J(want)) bad(['own cube and pointing sent, the rate: ' + J(r) + ' wanted ' + J(want)]);
  });

  await step('studio sends: act(): press writes pr (refused within 250 ms, for an own press, for a cube), start/stop/toggle/rewind write qr (refused for an own sequence and an item), show/hide/flip/clear write sw (refused for a sequence), beat writes bt (refused outside 20 to 300, removed by 0); sw hides and shows an object (0.4 s fade) and switches a cube off (its card says by the output page); the state carries sw and bt and apply gives them back; a motion on the beat follows bt\'s phase', async () => {
    const out = [];
    const r = await ss(`(() => {
      window.__sx.clean(); const T = ${T0} + 30000, A = a => { const x = STUDIO.out.act(a); return x.ok ? 'ok' : x.why; }, res = [];
      window.__sx.at(T);
      setRec('box001', { press: { send: [{ on: 'press' }] } }); setRec('fig001', { press: { do: [{ on: 'fig001', what: 'show' }], who: 'own' } });
      putItem('sxq001', 'q', norm('q', { name: 'Intro', len: 4 }, 'sxq001')); putItem('sxq002', 'q', norm('q', { name: 'Own', len: 4, sync: 'own' }, 'sxq002'));
      res.push([A({ do: 'press', id: 'box001' }), (STU.pr.get('box001') || {}).n, A({ do: 'press', id: 'box001' }), A({ do: 'press', id: 'fig001' }), A({ do: 'press', id: 'cube01' }), A({ do: 'jump' })]);
      res.push([A({ do: 'start', id: 'sxq001' }), STU.qr.get('sxq001').on, A({ do: 'toggle', id: 'sxq001' }), STU.qr.get('sxq001').on, A({ do: 'toggle', id: 'sxq001' }), STU.qr.get('sxq001').on, A({ do: 'rewind', id: 'sxq001' }), STU.qr.get('sxq001').t,
        A({ do: 'start', id: 'sxq002' }), A({ do: 'stop', id: 'box001' })]);
      const dI = Object.getOwnPropertyDescriptor(HOST.collab, 'id'), dJ = Object.getOwnPropertyDescriptor(HOST.collab, 'joined');
      Object.defineProperty(HOST.collab, 'id', { configurable: true, get: () => 'outpg1' }); Object.defineProperty(HOST.collab, 'joined', { configurable: true, get: () => true });
      res.push([A({ do: 'hide', id: 'box001' }), JSON.stringify(STU.sw.get('box001')), A({ do: 'show', id: 'sxq001' })]);
      window.__sx.at(T + 200); const a1 = +STU.items.get('box001').a.toFixed(2); window.__sx.at(T + 600); res.push([STU.items.get('box001').shown, a1 > 0 && a1 < 1]);
      window.__T = T + 700; res.push([A({ do: 'flip', id: 'box001' }), STU.sw.get('box001').on]); window.__sx.at(T + 800); res.push(STU.items.get('box001').shown);
      res.push([A({ do: 'hide', id: 'cube01' })]); window.__sx.at(T + 900); res.push([STUDIO.cube('cube01').on, STUDIO.cube('cube01').why]);
      res.push([A({ do: 'clear', id: 'cube01' }), STU.sw.has('cube01')]); window.__sx.at(T + 1000); res.push(STUDIO.cube('cube01').on);
      res.push([A({ do: 'beat', bpm: 10 }), A({ do: 'beat', bpm: 120, at: T }), JSON.stringify(STU.bt), JSON.stringify(STUDIO.out.beat())]);
      const st = HOST.cur.collab.state(); res.push([JSON.stringify(st['sw.box001']), JSON.stringify(st.bt), 'sw.cube01' in st]);
      st['sw.fig001'] = { on: 1, at: T, by: 'x' }; st['sw.zzzzzz'] = { on: 1, at: T, by: 'x' }; st['sw.sxq001'] = { on: 0, at: T }; st['sw.box001'] = { on: 2, at: T };
      collabApply(st); res.push([[...STU.sw.keys()].join(), JSON.stringify(STU.bt)]);
      const s2 = HOST.cur.collab.state(); collabApply(s2); res.push(JSON.stringify(HOST.cur.collab.state()) === JSON.stringify(s2));
      res.push([A({ do: 'beat', bpm: 0 }), STU.bt]);
      Object.defineProperty(HOST.collab, 'id', dI); Object.defineProperty(HOST.collab, 'joined', dJ);
      return res;
    })()`);
    if (J(r[0]) !== J(['ok', 1, 'pressed less than 250 ms ago', 'its press is each person\'s own', 'no such item', 'not an action'])) out.push('press: ' + J(r[0]));
    if (J(r[1]) !== J(['ok', true, 'ok', false, 'ok', true, 'ok', -1, 'it plays for each person on their own', 'not a sequence'])) out.push('sequences: ' + J(r[1]));
    if (r[2][0] !== 'ok' || !/^\{"on":0,"at":\d+,"by":"outpg1"\}$/.test(r[2][1]) || r[2][2] !== 'not an object, shape, empty, sound or cube') out.push('show and hide write sw with this device\'s member id: ' + J(r[2]));
    if (J(r[3]) !== '[false,true]') out.push('sw hides the box with a fade: ' + J(r[3]));
    if (J(r[4]) !== '["ok",1]' || r[5] !== true) out.push('flip shows it again: ' + J(r.slice(4, 6)));
    if (r[6][0] !== 'ok' || J(r[7]) !== J([false, 'Switched off by the output page'])) out.push('sw switches a cube off: ' + J(r.slice(6, 8)));
    if (J(r[8]) !== '["ok",false]' || r[9] !== true) out.push('clear: ' + J(r.slice(8, 10)));
    const T = T0 + 30000;
    if (r[10][0] !== 'the bpm is outside 20 to 300' || r[10][1] !== 'ok' || r[10][2] !== J({ bpm: 120, at: T, bar: 4, by: 'outpg1' }) || r[10][3] !== r[10][2]) out.push('beat (with its bar, v158): ' + J(r[10]));
    if (!/"on":1/.test(r[11][0] || '') || r[11][1] !== J({ bpm: 120, at: T, bar: 4, by: 'outpg1' }) || r[11][2] !== false) out.push('the state carries sw and bt: ' + J(r[11]));
    if (r[12][0] !== 'fig001' || r[12][1] !== J({ bpm: 120, at: T, bar: 4, by: 'outpg1' })) out.push('apply: a good sw kept, an unknown id, a sequence and a bad value ignored: ' + J(r[12]));
    if (r[13] !== true) out.push('apply(state()) gives the same state back');
    if (J(r[14]) !== '["ok",null]') out.push('beat 0 removes it at once: ' + J(r[14]));
    // a motion on the beat: a spin of one turn a beat at 120 bpm, half a turn at 250 ms past a beat, a whole one at 500 ms
    const m = await ss(`(() => {
      window.__sx.clean(); const T = ${T0} + 40000;
      putItem('sxs001', 'p', norm('p', { name: 'Spinner', shape: 'cube', p: [3, 1, -3], size: [0.3, 0.3, 0.3], motion: { kind: 'spin', speed: 60, beat: 1 } }, 'sxs001'));
      STU.bt = { bpm: 120, at: T, by: '' }; const c = t => { window.__T = t; itemsStep(0, performance.now()); const d = STUDIO.pose('sxs001').drawn; return d ? +(d[0] / Math.hypot(d[0], d[1], d[2])).toFixed(3) : null; };
      const res = [c(T + 250), c(T + 500), c(T + 125)];
      STU.bt = null; return res;
    })()`);
    if (m[0] !== -1 || m[1] !== 1 || !(Math.abs(m[2]) < 0.01)) out.push('a motion on the beat follows bt\'s phase (cos of the turn at 250, 500, 125 ms): ' + J(m));
    bad(out);
  });
  await ss(`(window.__sx.clean(), window.__sxoff && window.__sxoff(), 0)`).catch(() => 0);
  await sp.close();
});
// Streams on a card (v158; tools/output/SPEC.md "v158" section 2, tools/studio/SPEC.md "Streams on a card"), on a page of its
// own at the test scene: the record's checks (normStream), the state and layout.json both ways (a layout's bad entries and
// those past the scene's 64 counted and said), HOST.cur.out's list(), value() and pose() for a cube, the cards (page and
// headset twins: Add a stream..., Try through the effect send with ev 'stream', ✕, the Items card's line), and Range from
// its movement on a bobbing shape
block('studio streams', async () => {
  const sp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  sp.on('pageerror', e => errors.push('studio streams: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio streams: ' + m.text()); });
  const ss = s => sp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => sp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio streams: ' + b)); };
  const J = JSON.stringify;
  let ready = false;
  await step('studio streams: the record: entries checked (a v it does not take, count off a cube, cc and note both, 14-bit past cc 31, a bad range, smooth, hz and address dropped; defaults not written; at most 8; an exact duplicate dropped; not a list a bad record); the state and layout.json carry them; a layout\'s bad entries and those past the scene\'s 64 counted and said', async () => {
    await sp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { errors.push('studio streams: the test scene did not load'); return; }
    ready = true;
    const out = [];
    const r = await ss(`(() => {
      const B = STU.items.get('box001').rec, O = stream => norm('o', Object.assign({}, B, { stream })), C = stream => norm('c', { name: 'C', p: [0, 1, 0], stream });
      return [JSON.stringify(O([{ v: 'speed', cc: 21, ch: 1, hz: 30, smooth: 0, min: 0, max: 3 }, { v: 'nope' }, { v: 'count', cc: 1 }, { v: 'y', cc: 1, note: 2 }, { v: 'y', cc: 40, wide: true },
        { v: 'y', min: 1, max: 1 }, { v: 'y', smooth: 0.99 }, { v: 'near', hz: 30 }, { v: 'near', hz: 15 }, { v: 'y', osc: '/a//b' }, { v: 'y', note: 36, at: 0.5, val: 100, vel: 'speed', ch: 3 }, { v: 'x', cc: 2, wide: true, curve: 'inv', min: -1, max: 1, smooth: 0.5, hz: 60, osc: '/my/x' },
        { v: 'speed', cc: 21 }, { v: 'shown', note: 60, at: 0.3, val: 90 }]).stream),
        O(Array.from({ length: 10 }, (_, i) => ({ v: 'x', cc: i }))).stream.length, O('x'), 'stream' in O([]), JSON.stringify(C([{ v: 'count', hz: 15 }, { v: 'count', hz: 20 }]).stream),
        JSON.stringify(norm('p', { name: 'P', p: [0, 1, 0], stream: [{ v: 'motion', osc: '/m' }] }).stream), JSON.stringify(norm('e', { name: 'E', p: [0, 1, 0], stream: [{ v: 'path' }] }).stream),
        JSON.stringify(norm('s', { name: 'S', file: 'tone.wav', p: [0, 1, 0], stream: [{ v: 'near', cc: 7 }] }).stream)];
    })()`);
    if (r[0] !== J([{ v: 'speed', cc: 21 }, { v: 'near', hz: 15 }, { v: 'y', note: 36, vel: 'speed', ch: 3 }, { v: 'x', min: -1, max: 1, curve: 'inv', smooth: 0.5, hz: 60, cc: 2, wide: true, osc: '/my/x' }, { v: 'shown', note: 60, at: 0.3, val: 90 }])) out.push('the entries checked: ' + r[0]);
    if (r[1] !== 8 || r[2] !== null || r[3] !== false) out.push('at most 8, not a list a bad record, none kept absent: ' + J(r.slice(1, 4)));
    if (r[4] !== J([{ v: 'count', hz: 15 }]) || r[5] !== J([{ v: 'motion', osc: '/m' }]) || r[6] !== J([{ v: 'path' }]) || r[7] !== J([{ v: 'near', cc: 7 }])) out.push('a cube\'s count (hz at most 15), a shape\'s, an empty\'s and a sound\'s: ' + J(r.slice(4)));
    const l = await ss(`(() => {
      setRec('box001', { stream: [{ v: 'y', cc: 7 }] }); setRec('cube01', { stream: [{ v: 'count', note: 40 }] });
      const st = HOST.cur.collab.state(), L = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(L)));
      const lay = JSON.parse(JSON.stringify(L)); lay.objects.find(o => o.id === 'box001').stream.push({ v: 'nope' }, { v: 'y', cc: 1, note: 1 });
      lay.shapes = Array.from({ length: 9 }, (_, i) => ({ id: 'stp00' + i, name: 'S' + i, shape: 'cube', p: [i, 0.5, 4], stream: Array.from({ length: 8 }, (_, k) => ({ v: 'x', cc: k })) }));
      const bl = readLayout(lay), kept = bl.items.reduce((n, x) => n + (x.rec.stream ? x.rec.stream.length : 0), 0); STU.badStream = bl.streamBad; X.tab = 'scene'; renderPanes();
      const said = /streams to the output page in layout\\.json could not be read/.test(document.querySelector('#pane-scene').textContent); STU.badStream = 0;
      const s2 = HOST.cur.collab.state(); collabApply(s2);
      return [JSON.stringify(st['o.box001'].stream), JSON.stringify(st['c.cube01'].stream), JSON.stringify(back.items.find(x => x.id === 'box001').rec.stream), bl.streamBad, kept, said, JSON.stringify(HOST.cur.collab.state()) === JSON.stringify(s2)];
    })()`);
    if (l[0] !== J([{ v: 'y', cc: 7 }]) || l[1] !== J([{ v: 'count', note: 40 }]) || l[2] !== l[0]) out.push('the state and layout.json carry them: ' + J(l.slice(0, 3)));
    if (l[3] !== 2 + 10 || l[4] !== 64 || !l[5]) out.push('a layout\'s bad entries (2) and those past 64 (10) counted and said: ' + J(l.slice(3, 6)));
    if (l[6] !== true) out.push('apply(state()) gives the same state back');
    bad(out);
  });

  await step('studio streams: HOST.cur.out: list() carries stream ([] none), value() of size, shown, clip, path, motion, near and count (null for the kinematic ones and an unknown id), pose() of a cube its middle; beat() with its bar', async () => {
    if (!ready) return;
    const out = [];
    const r = await ss(`(() => {
      GL.renderer.setAnimationLoop(null); window.__T = 5e6; behNow = () => window.__T; trgClock = () => window.__T;
      const O = HOST.cur.out, L = O.list(), res = [];
      res.push(JSON.stringify(L.find(x => x.id === 'box001').stream), JSON.stringify(L.find(x => x.id === 'fig001').stream));
      putItem('stp001', 'p', norm('p', { name: 'Pulser', shape: 'cube', p: [3, 1, -3], size: [0.3, 0.3, 0.3], motion: { kind: 'pulse', speed: 60, amount: 0.2 },
        path: { k: [[0, 0, 0, 0, 0, 0, 0, 1], [4, 1, 0, 0, 0, 0, 0, 1]], play: 'loop' } }, 'stp001'));
      STU.head = [3, 1.6, -1]; itemsStep(0, performance.now());
      // (the scene's clock outside a room: since the scene opened; at 0.25 s into a pulse of one a second its size is 1.2)
      const t = (performance.now() - STU.t0) / 1000;
      res.push(O.value('stp001', 'size'), +((t * 1) % 1).toFixed(2), O.value('stp001', 'motion'), O.value('stp001', 'path'), +(((t % 4) / 4)).toFixed(2), O.value('stp001', 'shown'), O.value('stp001', 'near'),
        O.value('stp001', 'x'), O.value('nope01', 'size'), O.value('cube01', 'count'), O.value('box001', 'clip'));
      STU.head = [0, 1.6, 0]; itemsStep(0, performance.now()); res.push(O.value('cube01', 'count'), O.value('cube01', 'shown'));
      res.push(JSON.stringify(O.pose('cube01')), JSON.stringify(O.beat()));
      STU.bt = { bpm: 120, at: 5e6, by: '' }; res.push(JSON.stringify(O.beat()), O.beatMs(), O.beatPos(5e6 + 1500), O.barPos(5e6 + 4000)); STU.bt = null;
      removeItem('stp001'); STU.head = null;
      return res;
    })()`);
    if (r[0] !== J([{ v: 'y', cc: 7 }]) || r[1] !== '[]') out.push('list() carries stream: ' + J(r.slice(0, 2)));
    const size = 1 + 0.2 * Math.sin(2 * Math.PI * r[3]);
    if (!(Math.abs(r[2] - size) < 0.02) || !(Math.abs(r[4] - r[3]) < 0.02 || Math.abs(Math.abs(r[4] - r[3]) - 1) < 0.02)) out.push(`size ${r[2]} wanted ${size.toFixed(3)} and the motion's phase ${r[4]} wanted ${r[3]}`);
    if (!(Math.abs(r[5] - r[6]) < 0.02) || r[7] !== 1 || !(Math.abs(r[8] - Math.hypot(r[5] * 1 , 0.6, 2)) < 0.3)) out.push('the path\'s phase, shown, near: ' + J(r.slice(5, 9)));
    if (r[9] !== null || r[10] !== null || r[11] !== 0 || !(r[12] >= 0 && r[12] <= 1)) out.push('null for the kinematic ones and an unknown id, count outside, a clip\'s phase: ' + J(r.slice(9, 13)));
    if (r[13] !== 1 || r[14] !== 1) out.push('count with the head inside the cube, shown: ' + J(r.slice(13, 15)));
    const pc = JSON.parse(r[15] || 'null');
    if (!pc || J(pc.p) !== '[0,1,0]') out.push('pose() of a cube: its middle: ' + r[15]);
    if (r[16] !== 'null' || r[17] !== J({ bpm: 120, at: 5e6, by: '', bar: 4 }) || r[18] !== 500 || r[19] !== 3 || r[20] !== 2) out.push('beat() with its bar, and the beat in numbers: ' + J(r.slice(16)));
    bad(out);
  });

  await step('studio streams: the cards (page and headset twins): Add a stream... (Speed, a controller, one Undo step) with the page\'s address field only on the page; its row\'s words; the Items card\'s line; Try sends the effect send with ev stream and its v, which a listener hears as ev stream with its entries; ✕ one step; a cube\'s People inside; nothing for a visitor or with editing off', async () => {
    if (!ready) return;
    const out = [];
    const r = await ss(`(() => {
      setRec('box001', { stream: undefined }); setRec('cube01', { stream: undefined }); setEdit(true); select('box001'); X.tab = 'item'; renderPanes();
      const page = () => document.querySelector('#pane-item').textContent, xr = () => paneBlocks('item').filter(b => !b.page), rows = () => xr().flatMap(b => (b.row || []).map(x => x.label)), res = [];
      res.push(/Streams/.test(page()) && rows().includes('Add a stream...'));
      itemAct('stPick'); itemAct('stV', 'speed'); itemAct('stOut', 'cc'); itemAct('stN', 1); renderPanes();
      res.push(!!document.querySelector('#stuStreamOsc'), !xr().some(b => b.input), rows().includes('Speed') && rows().includes('Range from its movement'));
      const u0 = UNDO.length; itemAct('stAdd'); renderPanes();
      res.push(UNDO.length - u0, JSON.stringify(STU.items.get('box001').rec.stream), page().includes('Speed → CC 21 ch 1'), rows().some(l => l.startsWith('Speed → CC 21 ch 1')));
      X.tab = 'items'; renderPanes(); res.push(/streams 1/.test(document.querySelector('#pane-items').textContent)); X.tab = 'item';
      const spy = []; SENDS.spy = (t, d, q) => { spy.push([t, d.id, d.ev, d.v, d.try || 0]); return true; }; window.__T += 1000; itemAct('stTry', 0); SENDS.spy = null;
      res.push(JSON.stringify(spy));
      const got = [], off = STUDIO.out.listen(e => got.push(e)); studioEffect('send', { id: 'box001', ev: 'stream', at: window.__T, try: 1, v: 'speed' }, 'm1abc'); studioEffect('send', { id: 'box001', ev: 'stream', at: window.__T, try: 1, v: 'y' }, 'm1abc'); off();
      res.push(JSON.stringify(got.map(e => [e.ev, e.id, e.who, e.v, e.stream, e.try])));
      const u1 = UNDO.length; itemAct('stDel', 0); res.push(UNDO.length - u1, 'stream' in STU.items.get('box001').rec);
      select('cube01'); renderPanes(); itemAct('stPick'); renderPanes(); res.push(rows().includes('People inside')); select('box001'); renderPanes(); itemAct('stPick'); renderPanes(); res.push(rows().includes('People inside')); STU.stp = null;
      setEdit(false); renderPanes(); res.push(/Add a stream/.test(page())); select('');
      return res;
    })()`);
    if (r[0] !== true) out.push('the card has Streams and Add a stream...');
    if (!r[1] || !r[2] || !r[3]) out.push('the pick: the address field only on the page, the values on both: ' + J(r.slice(1, 4)));
    if (r[4] !== 1 || r[5] !== J([{ v: 'speed', cc: 21 }]) || !r[6] || !r[7]) out.push('Add: one step, the entry, its words on both: ' + J(r.slice(4, 8)));
    if (r[8] !== true) out.push('the Items card says streams 1');
    if (r[9] !== J([['send', 'box001', 'stream', 'speed', 1]])) out.push('Try sends the effect: ' + r[9]);
    if (r[10] !== J([['stream', 'box001', 'm1abc', 'speed', [{ v: 'speed', cc: 21 }], 1]])) out.push('a listener hears the stream\'s Try (one with no entry for its v ignored): ' + r[10]);
    if (r[11] !== 1 || r[12] !== false) out.push('✕ one step: ' + J(r.slice(11, 13)));
    if (r[13] !== true || r[14] !== false) out.push('People inside on a cube only: ' + J(r.slice(13, 15)));
    if (r[15] !== false) out.push('nothing with editing off');
    bad(out);
  });

  await step('studio streams: Range from its movement: a shape bobbing 0.2 m about 1 m watched for 5 s takes 0.78 to 1.22 (its least and most, widened by 5 %)', async () => {
    if (!ready) return;
    await ss(`(() => {
      behNow = () => performance.now() + 4e6; trgClock = () => performance.now();
      putItem('stb001', 'p', norm('p', { name: 'Bobber', shape: 'sphere', p: [3, 1, -3], size: [0.3, 0.3, 0.3], motion: { kind: 'bob', speed: 60, amount: 0.2 } }, 'stb001'));
      setEdit(true); select('stb001'); itemAct('stPick'); itemAct('stV', 'y'); itemAct('stWatch'); return 0;
    })()`);
    // (frames as fast as the page draws them, for 5.3 s of real time: the watch takes each frame's height)
    await ss(`(() => { const t0 = performance.now(); while (performance.now() - t0 < 5300) itemsStep(0.01, performance.now()); return 0; })()`);
    const done = await until(`!STW.w && STU.stp && /Range from its movement/.test(STU.stp.note)`, 3000);
    const r = await ss(`(() => { const P = STU.stp; const res = [P && P.min, P && P.max, P && P.note]; STU.stp = null; removeItem('stb001'); setEdit(false); select(''); return res; })()`);
    if (!done || !(Math.abs(r[0] - 0.78) < 0.02 && Math.abs(r[1] - 1.22) < 0.02)) bad(['the range watched: ' + J(r)]);
  });
  await sp.close();
});
// Loops on the beat (v158; tools/output/SPEC.md "v158" section 4, tools/studio/SPEC.md "Loops on the beat"), on a page of its
// own at the test scene with the room's clock, the clock of what cubes start and the loops' clock held by the test: the room's
// beat with bars, a path's and a sequence's beats checked and carried, a path on the beat drawn at known beat positions (and
// stretched with the tempo), Record on the beat (a count-in from the next downbeat, the samples by beat position, stopped at
// the end downbeat, one Undo step), a sequence locked to the bar, press and send events (shown alike, heard by the output
// page from nobody), and Record events (quantised to the grid, overdub, started on the beat at the end)
block('studio loops', async () => {
  const sp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  sp.on('pageerror', e => errors.push('studio loops: ' + (e.stack || e.message)));
  sp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio loops: ' + m.text()); });
  const ss = s => sp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => sp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio loops: ' + b)); };
  const J = JSON.stringify, T0 = 2e6;
  // (in the page: the clocks held at T; beat b of the room's beat at 120 bpm from T0 is T0 + 500 b ms; a frame at beat b)
  const HELP = `window.__lp = window.__lp || {
    m: b => ${T0} + 500 * b,
    at: b => { window.__T = window.__lp.m(b); itemsStep(0, performance.now()); return 0; },
    x: id => { const d = STUDIO.pose(id).drawn; return d ? +d[12].toFixed(4) : null; },
  }`;
  let ready = false;
  await step('studio loops: the room\'s beat with bars (act beat with bar, refused outside 1 to 16; absent the room\'s or 4; beat() gives it; a bt without bar read as 4 and given back as it was); a path\'s sync and beats and a sequence\'s beats and its press and send events checked and carried by the state and layout.json', async () => {
    await sp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { errors.push('studio loops: the test scene did not load'); return; }
    ready = true;
    await ss(`(${HELP}, GL.renderer.setAnimationLoop(null), behNow = () => window.__T, trgClock = () => window.__T, loopClock = () => window.__T, window.__T = ${T0}, 0)`);
    const out = [];
    const r = await ss(`(() => {
      const A = a => { const x = STUDIO.out.act(a); return x.ok ? 'ok' : x.why; }, res = [];
      const dI = Object.getOwnPropertyDescriptor(HOST.collab, 'id'), dJ = Object.getOwnPropertyDescriptor(HOST.collab, 'joined');
      Object.defineProperty(HOST.collab, 'id', { configurable: true, get: () => 'outpg1' }); Object.defineProperty(HOST.collab, 'joined', { configurable: true, get: () => true });
      BEAT.last = -1e9; res.push(A({ do: 'beat', bpm: 120, at: ${T0}, bar: 17 }), A({ do: 'beat', bpm: 120, at: ${T0} }), JSON.stringify(STU.bt));
      BEAT.last = -1e9; res.push(A({ do: 'beat', bpm: 100, at: ${T0}, bar: 3 }), JSON.stringify(STU.bt)); BEAT.last = -1e9; res.push(A({ do: 'beat', bpm: 90, at: ${T0} }), STU.bt.bar, JSON.stringify(STUDIO.out.beat()));
      Object.defineProperty(HOST.collab, 'id', dI); Object.defineProperty(HOST.collab, 'joined', dJ);
      const st = HOST.cur.collab.state(); st.bt = { bpm: 120, at: ${T0}, by: 'x' }; collabApply(st); res.push(JSON.stringify(STU.bt), JSON.stringify(HOST.cur.collab.state().bt), STUDIO.out.beat().bar, btBar());
      st.bt = { bpm: 120, at: ${T0}, bar: 0, by: 'x' }; collabApply(st); res.push(STU.bt);
      const K = [[0, 0, 0, 0, 0, 0, 0, 1], [2, 1, 0, 0, 0, 0, 0, 1]];
      res.push(JSON.stringify(normPath({ k: K, sync: 'beat', beats: 8 })), normPath({ k: K, sync: 'beat' }), normPath({ k: K, beats: 4 }), normPath({ k: K, sync: 'beat', beats: 0 }), normPath({ k: K, sync: 'beat', beats: 257 }), normPath({ k: K, sync: 'bar', beats: 4 }),
        JSON.stringify(normPath({ src: 'recordings/a.json', len: 3, n: 40, sync: 'beat', beats: 16 })));
      res.push(JSON.stringify(norm('q', { name: 'Q', len: 2, beats: 4, ev: [{ t: 0.5, on: 'box001', what: 'press' }, { t: 1, on: 'cube01', what: 'send', ev: 'enter' }, { t: 1, on: 'cube01', what: 'send', ev: 'press' }, { t: 1.5, on: 'cube01', what: 'send' }] }, 'lpq000')),
        norm('q', { name: 'Q', beats: 0 }, 'lpq000'), norm('q', { name: 'Q', beats: 1.5 }, 'lpq000'));
      putItem('lpq001', 'q', norm('q', { name: 'Q', len: 2, beats: 4, ev: [{ t: 0.5, on: 'box001', what: 'press' }] }, 'lpq001'));
      setRec('box001', { path: { k: K, sync: 'beat', beats: 8 } });
      const s2 = HOST.cur.collab.state(), L = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(L)));
      res.push(JSON.stringify(s2['o.box001'].path), JSON.stringify(s2['q.lpq001']), JSON.stringify(back.items.find(x => x.id === 'box001').rec.path) === JSON.stringify(s2['o.box001'].path), JSON.stringify(back.items.find(x => x.id === 'lpq001').rec) === JSON.stringify(s2['q.lpq001']));
      removeItem('lpq001'); setRec('box001', { path: undefined }); STU.bt = null;
      return res;
    })()`);
    if (r[0] !== 'bar 1 to 16' || r[1] !== 'ok' || r[2] !== J({ bpm: 120, at: T0, bar: 4, by: 'outpg1' })) out.push('act beat with bar refused outside 1 to 16, else 4: ' + J(r.slice(0, 3)));
    if (r[3] !== 'ok' || r[4] !== J({ bpm: 100, at: T0, bar: 3, by: 'outpg1' }) || r[5] !== 'ok' || r[6] !== 3 || r[7] !== J({ bpm: 90, at: T0, bar: 3, by: 'outpg1' })) out.push('bar given, then absent: the room\'s: ' + J(r.slice(3, 8)));
    if (r[8] !== J({ bpm: 120, at: T0, by: 'x' }) || r[9] !== r[8] || r[10] !== 4 || r[11] !== 4 || r[12] !== null) out.push('a bt without bar read as 4 and given back as it was; a bad bar ignored: ' + J(r.slice(8, 13)));
    if (r[13] !== J({ k: [[0, 0, 0, 0, 0, 0, 0, 1], [2, 1, 0, 0, 0, 0, 0, 1]], play: 'loop', start: 'always', speed: 1, sync: 'beat', beats: 8 }) || r.slice(14, 19).some(x => x !== null) || r[19] !== J({ src: 'recordings/a.json', len: 3, n: 40, play: 'loop', start: 'always', speed: 1, sync: 'beat', beats: 16 })) out.push('a path\'s sync and beats, both or neither, 1 to 256: ' + J(r.slice(13, 20)));
    if (r[20] !== J({ name: 'Q', len: 2, ev: [{ t: 0.5, on: 'box001', what: 'press' }, { t: 1, on: 'cube01', what: 'send', ev: 'enter' }], beats: 4 }) || r[21] !== null || r[22] !== null) out.push('a sequence\'s beats and its press and send events: ' + J(r.slice(20, 23)));
    if (!/"sync":"beat","beats":8/.test(r[23]) || !/"beats":4/.test(r[24]) || r[25] !== true || r[26] !== true) out.push('the state and layout.json carry them: ' + J(r.slice(23)));
    bad(out);
  });

  await step('studio loops: a path on the beat: its moment ((beatPos mod beats) / beats) × its length at known beat positions, stretched with the tempo; without the room\'s beat as before; the card\'s On the beat (+ a bar, Fit, Off: one Undo step each)', async () => {
    if (!ready) return;
    const out = [];
    const r = await ss(`(() => {
      // (a shape whose path goes 1 m along x in 2 s, on the beat over 4 beats: at 120 bpm a loop is 2 s)
      putItem('lps001', 'p', norm('p', { name: 'Looper', shape: 'cube', p: [0, 1, 4], size: [0.2, 0.2, 0.2], path: { k: [[0, 0, 0, 0, 0, 0, 0, 1], [2, 1, 0, 0, 0, 0, 0, 1]], sync: 'beat', beats: 4 } }, 'lps001'));
      STU.bt = { bpm: 120, at: ${T0}, bar: 4, by: '' }; const res = [], X = () => window.__lp.x('lps001');
      for (const b of [1, 2, 3.5, 5, 9]) { window.__lp.at(b); res.push(X()); }
      STU.bt = { bpm: 60, at: ${T0}, bar: 4, by: '' }; window.__T = ${T0} + 1000; itemsStep(0, performance.now()); res.push(X());   // (60 bpm: beat 1 at 1 s, a quarter of the loop)
      STU.bt = null; window.__T = ${T0} + 1000; itemsStep(0, performance.now()); res.push(STUDIO.out.value('lps001', 'path'));
      STU.bt = { bpm: 120, at: ${T0}, bar: 4, by: '' }; window.__lp.at(1); res.push(STUDIO.out.value('lps001', 'path'));
      setEdit(true); select('lps001'); renderPanes(); const rows = () => paneBlocks('item').filter(b => !b.page).flatMap(b => (b.row || []).map(x => x.label));
      res.push(rows().includes('+ a bar') && rows().includes('Fit') && rows().includes('4 bars'));
      const u0 = UNDO.length; itemAct('pbeat', '+'); res.push(UNDO.length - u0, STU.items.get('lps001').rec.path.beats);
      itemAct('pbeat', 'fit'); res.push(STU.items.get('lps001').rec.path.beats); itemAct('pbeat', 'off'); res.push('sync' in STU.items.get('lps001').rec.path, 'beats' in STU.items.get('lps001').rec.path);
      undo(); res.push(STU.items.get('lps001').rec.path.beats);
      setEdit(false); select(''); removeItem('lps001'); STU.bt = null;
      return res;
    })()`);
    const want = [0.25, 0.5, 0.875, 0.25, 0.25, 0.25];
    if (r.slice(0, 6).some((x, i) => !(Math.abs(x - want[i]) < 0.002))) out.push('the path\'s place at beats 1, 2, 3.5, 5, 9 (120 bpm) and beat 1 at 60 bpm (x from 0 at 0 m): ' + J(r.slice(0, 6)) + ' wanted ' + J(want));
    if (!(r[6] >= 0 && r[6] <= 1) || !(Math.abs(r[7] - 0.25) < 0.01)) out.push('its phase: without the beat its clock\'s, with it the beat\'s: ' + J(r.slice(6, 8)));
    if (r[8] !== true || r[9] !== 1 || r[10] !== 8 || r[11] !== 4 || r[12] !== false || r[13] !== false || r[14] !== 4) out.push('the card\'s On the beat: ' + J(r.slice(8)));
    bad(out);
  });

  await step('studio loops: Record on the beat (a page, 1 bar at 120 bpm): it counts in to the next downbeat (in 3, in 2...; a step at each beat), records from it exactly 4 beats by beat position, stops itself at the end downbeat and writes a path that loops on the beat (play loop, sync beat, beats 4, 2 s), one Undo step; it then plays at known beat positions; the tempo changed meanwhile turns its keys into the tempo at its end', async () => {
    if (!ready) return;
    const out = [];
    const r = await ss(`(() => {
      putItem('lpr001', 'p', norm('p', { name: 'Taped', shape: 'cube', p: [0, 1, 4], size: [0.2, 0.2, 0.2] }, 'lpr001'));
      STU.bt = { bpm: 120, at: ${T0}, bar: 4, by: '' }; setEdit(true); select('lpr001'); X.tab = 'item'; renderPanes();
      const res = [], H = STU.items.get('lpr001').holder, page = () => document.querySelector('#pane-item').textContent, steps = [];
      const sp = SFXQ.log.length;
      window.__lp.at(1.3); const u0 = UNDO.length; itemAct('lpRec', 1); renderPanes();
      res.push(JSON.stringify(STUDIO.loops()), /Counting in: in 3/.test(page()));
      for (let b = 1.4; b < 4; b += 0.1) window.__lp.at(+b.toFixed(2));
      res.push(STUDIO.loops().phase, SFXQ.log.slice(sp).filter(x => x[0] === 'step').length);
      // (from the downbeat at beat 4 to beat 8: moved 0.25 m along x a beat, a frame each 1/30 s)
      for (let f = 0; f <= 60; f++) { const b = 4 + f / 15; H.position.x = (b - 4) * 0.25; window.__lp.at(b); if (f === 30) { renderPanes(); res.push(STUDIO.loops().phase, /Recording on the beat: bar 1 of 1/.test(page())); } }
      res.push(STUDIO.loops().armed, UNDO.length - u0);
      const P = STU.items.get('lpr001').rec.path;
      res.push(JSON.stringify({ play: P.play, sync: P.sync, beats: P.beats }), P.k[0][0], P.k[P.k.length - 1][0], JSON.stringify(STU.items.get('lpr001').rec.p));
      select(''); renderPanes(); for (const b of [9, 10, 11]) { window.__lp.at(b); res.push(window.__lp.x('lpr001')); }
      // (again at 120 bpm to start with, the room's beat at 60 bpm from beat 6 on: its keys turned into 60 bpm's seconds, 4 s)
      setRec('lpr001', { path: undefined, p: [0, 1, 4] }); select('lpr001'); window.__lp.at(1.3); itemAct('lpRec', 1);
      for (let b = 1.4; b < 4; b += 0.1) window.__lp.at(+b.toFixed(2));
      for (let f = 0; f <= 30; f++) { const b = 4 + f / 15; H.position.x = (b - 4) * 0.25; window.__lp.at(b); }
      STU.bt = { bpm: 60, at: ${T0} + 3000 - 6000, bar: 4, by: '' };   // (60 bpm from here, beat 6 at the same moment)
      for (let f = 1; f <= 60; f++) { const b = 6 + f / 30; H.position.x = (b - 4) * 0.25; window.__T = ${T0} + 3000 + (b - 6) * 1000; itemsStep(0, performance.now()); }
      const Q = STU.items.get('lpr001').rec.path; res.push(STUDIO.loops().armed, Q && Q.k[Q.k.length - 1][0], Q && Q.beats);
      setEdit(false); select(''); removeItem('lpr001'); STU.bt = null;
      return res;
    })()`);
    const L0 = JSON.parse(r[0]);
    if (!L0.armed || L0.phase !== 'count' || L0.kind !== 'path' || L0.from !== 4 || L0.to !== 8 || r[1] !== true) out.push('armed: counting in to the next downbeat (beat 4), to beat 8, the card says in 3: ' + J(r.slice(0, 2)));
    if (r[2] !== 'count' || r[3] !== 2) out.push('still counting in before the downbeat, a step at beats 2 and 3 of the count-in: ' + J(r.slice(2, 4)));
    if (r[4] !== 'rec' || r[5] !== true) out.push('the card says bar 1 of 1 while it records: ' + J(r.slice(4, 6)));
    if (r[6] !== false || r[7] !== 1) out.push('stopped at the end downbeat, one Undo step: ' + J(r.slice(6, 8)));
    if (r[8] !== J({ play: 'loop', sync: 'beat', beats: 4 }) || r[9] !== 0 || r[10] !== 2 || r[11] !== '[0,1,4]') out.push('its path: loop, on the beat, 4 beats, keys 0 to 2 s, its place where it began: ' + J(r.slice(8, 12)));
    const want = [0.25, 0.5, 0.75];
    if (r.slice(12, 15).some((x, i) => !(Math.abs(x - want[i]) < 0.01))) out.push('it plays at beats 9, 10, 11 where it was at beats 5, 6, 7: ' + J(r.slice(12, 15)) + ' wanted ' + J(want));
    if (r[15] !== false || !(Math.abs(r[16] - 4) < 0.002) || r[17] !== 4) out.push('the tempo changed meanwhile: its keys in 60 bpm\'s seconds (4 s), still 4 beats: ' + J(r.slice(15)));
    bad(out);
  });

  await step('studio loops: a downbeat moment rounded to whole ms at 123 bpm (a little before it) still counts as that downbeat; selecting another item mid-recording cancels a page\'s recording on the beat (nothing written); a copy takes only the streams the scene\'s 64 still take', async () => {
    if (!ready) return;
    const out = [];
    const r = await ss(`(() => {
      const res = [];
      STU.bt = { bpm: 123, at: ${T0}, bar: 4, by: '' };
      const m = Math.round(beatMoment(4));   // (0.00045 of a beat before the downbeat)
      putItem('lpb001', 'q', norm('q', { name: 'Q', len: 2, beats: 4, ev: [] }, 'lpb001'));
      const L = seqLock(STU.items.get('lpb001'), { at: m, on: true, src: 'x' });
      res.push(L && L.sb, nextDownbeat(m));
      removeItem('lpb001');
      // (a page's Record on the beat, then another item selected while it records)
      STU.bt = { bpm: 120, at: ${T0}, bar: 4, by: '' };
      putItem('lpr002', 'p', norm('p', { name: 'Taped', shape: 'cube', p: [0, 1, 4], size: [0.2, 0.2, 0.2] }, 'lpr002'));
      setEdit(true); select('lpr002'); window.__lp.at(1.3); const u0 = UNDO.length; itemAct('lpRec', 1);
      for (let b = 1.4; b < 5; b += 0.1) window.__lp.at(+b.toFixed(2));
      res.push(STUDIO.loops().phase, !!REC);
      select('box001'); window.__lp.at(5.2);
      res.push(STUDIO.loops().armed, !!REC, !!STU.items.get('lpr002').rec.path, UNDO.length - u0, !!SNAP);
      select(''); removeItem('lpr002');
      // (eight shapes of eight streams: the scene's 64; a copy of one has none of them)
      const ids = [];
      for (let i = 0; i < 8; i++) { const id = 'lps00' + i; ids.push(id); putItem(id, 'p', norm('p', { name: 'S' + i, shape: 'cube', p: [i, 1, 0], size: [0.2, 0.2, 0.2], stream: [0, 1, 2, 3, 4, 5, 6, 7].map(c => ({ v: 'y', cc: c + 20 })) }, id)); }
      const n0 = streamCount(), nid = duplicateItem('lps000');
      res.push(n0, !!nid, nid && STU.items.get(nid).rec.stream === undefined, streamCount());
      const st = HOST.cur.collab.state(); collabApply(st); res.push(JSON.stringify(HOST.cur.collab.state()) === JSON.stringify(st));
      for (const id of ids.concat(nid ? [nid] : [])) removeItem(id);
      setEdit(false); STU.bt = null;
      return res;
    })()`);
    if (r[0] !== 4 || r[1] !== 8) out.push('at 123 bpm a moment rounded to the downbeat at beat 4: the sequence starts at 4, the next downbeat is 8: ' + J(r.slice(0, 2)));
    if (r[2] !== 'rec' || r[3] !== true) out.push('recording on the beat by the page: ' + J(r.slice(2, 4)));
    if (r[4] !== false || r[5] !== false || r[6] !== false || r[7] !== 0 || r[8] !== false) out.push('another item selected: cancelled, no path, no Undo step, no change left open: ' + J(r.slice(4, 9)));
    if (r[9] !== 64 || r[10] !== true || r[11] !== true || r[12] !== 64 || r[13] !== true) out.push('a copy past the scene\'s 64 streams has none, and apply(state()) gives the state back: ' + J(r.slice(9)));
    bad(out);
  });

  await step('studio loops: a sequence on the beat runs locked to the bar (its start rounded down to a downbeat, stretched with the tempo); its press event shows what the press shows and starts its runs alike here, and the output page hears press and the send event from nobody', async () => {
    if (!ready) return;
    const out = [];
    const r = await ss(`(() => {
      STU.bt = { bpm: 120, at: ${T0}, bar: 4, by: '' }; const res = [], m = window.__lp.m;
      setRec('box001', { press: { do: [{ on: 'fig001', what: 'show' }, { on: 'box001', what: 'clip', clip: 'Bob', how: 'once' }], send: [{ on: 'press', note: 60 }] } });
      setRec('cube01', { send: [{ on: 'enter', note: 36 }] });
      putItem('lpq002', 'q', norm('q', { name: 'Beats', len: 2, loop: 'loop', beats: 4, ev: [{ t: 0.5, on: 'box001', what: 'press' }, { t: 1, on: 'cube01', what: 'send', ev: 'enter' }] }, 'lpq002'));
      const got = [], off = STUDIO.out.listen(e => got.push([e.ev, e.id, e.who, e.at, e.send.length].join(':')));
      window.__lp.at(5); STU.qr.set('lpq002', { n: 1, on: true, at: m(5.3), t: 0, ts: m(5.3), by: '' }); window.__lp.at(5.3);
      res.push(+STUDIO.seq('lpq002').u.toFixed(3), STU.items.get('fig001').shown);
      window.__lp.at(6); res.push(+STUDIO.seq('lpq002').u.toFixed(3), STU.items.get('fig001').shown, !!(STUDIO.plays('box001').item.tr || {}).clip);
      window.__lp.at(6.5); window.__lp.at(7); window.__lp.at(9.1); res.push(STUDIO.seq('lpq002').cycle, +STUDIO.seq('lpq002').u.toFixed(3));
      STU.bt = { bpm: 60, at: ${T0}, bar: 4, by: '' }; window.__T = ${T0} + 9000 + 500; itemsStep(0, performance.now()); res.push(+STUDIO.seq('lpq002').u.toFixed(3));
      off(); res.push(JSON.stringify(got));
      removeItem('lpq002'); STU.qr.clear(); setRec('box001', { press: undefined }); setRec('cube01', { send: undefined }); trgReset('t'); resetSeen(); STU.bt = null;
      return res;
    })()`);
    // (started at beat 5.3: its start beat 4, so at beat 5.3 it is 1.3 beats in, 0.65 s; at beat 6, 1 s; at beat 9.1 cycle 1 and 0.55 s;
    // at 60 bpm, beat 9.5 is 0.75 s into cycle 1)
    if (!(Math.abs(r[0] - 0.65) < 0.002) || r[1] !== true) out.push('locked to the bar from its downbeat, its press event (at 0.5 s, passed) showing the figure: ' + J(r.slice(0, 2)));
    if (!(Math.abs(r[2] - 1) < 0.002) || r[3] !== true || r[4] !== true) out.push('at beat 6: 1 s, the figure shown, the press\'s clip running on the box: ' + J(r.slice(2, 5)));
    if (r[5] !== 1 || !(Math.abs(r[6] - 0.55) < 0.002) || !(Math.abs(r[7] - 0.75) < 0.002)) out.push('looping on the beat, stretched with the tempo: ' + J(r.slice(5, 8)));
    const T = n => T0 + 500 * n, want = [`enter:cube01::${T(6)}:1`, `press:box001::${T(9)}:1`];
    if (r[8] !== J(want) && !(JSON.parse(r[8]).includes(want[0]) && JSON.parse(r[8]).includes(want[1]))) out.push('the output page hears the send event and the press, from nobody: ' + r[8] + ' wanted ' + J(want));
    bad(out);
  });

  await step('studio loops: Record events (1 bar, grid 1/4, overdub off): counted in to the next downbeat, a press stamp, an outside switch, a person walking into a cube with sends and another sequence started recorded at their beat positions quantised to the grid, as seconds at the tempo then; a clip event kept, an old press event gone; its length the bar, 4 beats, looped, started on the beat at the end; one Undo step; overdub on keeps what it had; nothing recorded before its first downbeat', async () => {
    if (!ready) return;
    const out = [];
    const r = await ss(`(() => {
      STU.bt = { bpm: 120, at: ${T0}, bar: 4, by: '' }; const res = [], m = window.__lp.m;
      setRec('box001', { press: { send: [{ on: 'press' }] } }); setRec('cube01', { send: [{ on: 'enter' }] });
      putItem('lpq003', 'q', norm('q', { name: 'Taped', len: 3, ev: [{ t: 0.2, on: 'box001', what: 'clip', clip: 'Bob', how: 'once' }, { t: 0.4, on: 'box001', what: 'press' }] }, 'lpq003'));
      putItem('lpq004', 'q', norm('q', { name: 'Other', len: 1 }, 'lpq004'));
      setEdit(true); select('lpq003'); X.tab = 'item'; renderPanes(); itemAct('lpGrid', 1); itemAct('lpOver', 'off');
      window.__lp.at(2.5); const u0 = UNDO.length; itemAct('lpEv', 1);
      STU.pr.set('box001', { n: 1, at: m(3), by: 'Ann' }); window.__lp.at(3.2);   // (in the count-in: not recorded)
      window.__lp.at(4.01);
      STU.pr.set('box001', { n: 2, at: m(5.1), by: 'Ann' }); window.__lp.at(5.2);
      STU.sw.set('fig001', { on: 0, at: m(6.2), by: 'x' }); window.__lp.at(6.3);
      studioEffect('send', { id: 'cube01', ev: 'enter', at: m(6.9) }, 'm1abc'); window.__lp.at(7);
      STU.qr.set('lpq004', { n: 1, on: true, at: m(7.4), t: 0, ts: m(7.4), by: '' }); window.__lp.at(7.5);
      res.push(STUDIO.loops().got); window.__lp.at(8);
      const q = STU.items.get('lpq003').rec;
      res.push(STUDIO.loops().armed, UNDO.length - u0, JSON.stringify(q.ev), q.len, q.beats, q.loop, JSON.stringify(STU.qr.get('lpq003') && [STU.qr.get('lpq003').on, STU.qr.get('lpq003').at]));
      // (overdub on, grid 1/16: a press at beat 9.3 added to what it has)
      itemAct('lpOver', 'on'); itemAct('lpGrid', 0.25); window.__lp.at(8.5); itemAct('lpEv', 1); window.__lp.at(12.01);
      STU.pr.set('box001', { n: 3, at: m(13.3), by: 'Ann' }); window.__lp.at(13.4); window.__lp.at(16);
      const q2 = STU.items.get('lpq003').rec; res.push(q2.ev.length, JSON.stringify(q2.ev.filter(e => e.what === 'press')));
      setEdit(false); select(''); removeItem('lpq003'); removeItem('lpq004'); STU.qr.clear(); STU.pr.clear(); STU.sw.clear(); setRec('box001', { press: undefined }); setRec('cube01', { send: undefined }); STU.bt = null;
      return res;
    })()`);
    if (r[0] !== 4) out.push('four events got while it records (none from the count-in): ' + r[0]);
    const ev = [{ t: 0.2, on: 'box001', what: 'clip', clip: 'Bob', how: 'once' }, { t: 0.5, on: 'box001', what: 'press' }, { t: 1, on: 'fig001', what: 'hide' }, { t: 1.5, on: 'cube01', what: 'send', ev: 'enter' }, { t: 1.5, on: 'lpq004', what: 'seq', how: 'once' }];
    if (r[1] !== false || r[2] !== 1 || r[3] !== J(ev) || r[4] !== 2 || r[5] !== 4 || r[6] !== 'loop' || r[7] !== J([true, T0 + 4000])) out.push('the events recorded, quantised, its length, beats and loop, one step, started at the end downbeat: ' + J(r.slice(1, 8)) + ' wanted ' + J(ev));
    if (r[8] !== 6 || r[9] !== J([{ t: 0.5, on: 'box001', what: 'press' }, { t: 0.63, on: 'box001', what: 'press' }])) out.push('overdub keeps what it had, grid 1/16: ' + J(r.slice(8)));
    bad(out);
  });
  await sp.close();
});
