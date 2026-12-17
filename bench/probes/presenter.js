// A bench probe (tools/bench/SPEC.md 10 and 43): presenter mode (plan row PR) and stories switched off at the circles (plan
// row AC) on headsets in a group's bench room (SPEC 37), for bench/plans/presenter.json. A script step cannot do this: it
// never runs in a shared room, the bench room too (bench.js scriptFn's strict hold). Every check reads the shell's own hooks
// (HOST.collab, HOST.room, HOST.menu, HOST.home) and the story's pointer through fixed expressions; no text a job sends is
// run: args are data (do, want, story, keys, playing), each checked here. A check that fails throws a short why (the step's
// error); one that passes returns { ok: true, said, ... }, said first, so the step's line in show reads it. args.do:
// - 'on' (the actor): Everyone into one story (args.story, default hello) with presenter mode on in the same write
//   (sameSet(key, { pres: true })), waited for until the room holds both and this headset presents.
// - 'roles' (every headset), args.want: 'actor' (the device that put everyone into the story, same.by, presents: on it
//   pres().me, not blocked, the sticks free; on every other pres() on, blocked, HOST.room.gripLocked() and sticksLocked()
//   true, the presenter that device and here; the log's last 'presenter: here' says me or other), 'handed' (the headset
//   'hand' chose presents: that one free, every other held by it, the actor too) or 'off' (presenter mode off while one
//   story still holds: nobody blocked, the sticks free, the log's last 'presenter: here' off).
// - 'press', args.want 'refused', 'acts' or 'auto': the pretend hand (hand 1, three.js's space) aimed from beside the head at
//   the story panel's mode button (Explore now, Replay story), held 2.5 s, its trigger at 1 s. Refused: the story's ray met
//   the shell's at the controller only (presRay: never the panel, drawn 0 long), the mode the same here and in the room's
//   clock, and a new 'presenter: refused' line in the log since the press (presSay logs it with its notice; the notice's
//   title alone proves nothing, presStep showed it as the headset was held). presSay says nothing for a tracked hand's
//   pinch or within 6 s of its last word: where session.inputSources[1] is a hand or a refusal was told less than 6 s
//   before, the refusal is not judged (judged: false) and the rest still is. Acts: the ray on the panel and drawn, the mode
//   changed here and in the room's clock. Auto (every seer after the hand-off): acts where this headset presents
//   (pres().me), refused elsewhere, the mode and the clock then not judged (the presenter presses at the same moment).
// - 'menu', args.want 'held' or 'free': the headset menu opened (HOST.collab.panelOpen), the pretend hand on one of its
//   buttons (the ray taken: the shell's hover a 'panel', the story's ray drawn to it), then down at the floor (held: the
//   short 0.6 m ray to nothing). Then the full menu for a moment (the test override, put back) and its Spaceship button:
//   no button to press on a held headset; on a free one a button. Judged only where the ship could fly here
//   (the ships' whyNot() empty, HOST.extras.get('ships'): a right controller connected); otherwise the button is greyed for that reason too, and the
//   step says 'Spaceship not judged' (ship.judged false). Nothing on the menu is pressed.
// - 'beam' (a held headset while the presenter sweeps its pretend ray): the presenter's ray drawn here (peopleDrawn().rays,
//   drawn within 2 s), this headset's own connected controllers' rays drawn 0 long (ownJudged false where none is
//   connected and shown: then the 'press refused' step's ray is the proof).
// - 'hidden' (the presenter while the others sweep theirs): from 2.5 s on, 20 frames: none of their rays drawn, at least
//   one left out (peopleDrawn().presHid).
// - 'hand' (the actor): presWho to the other headset whose room id sorts first (every headset works out the same one).
// - 'presoff' (the actor): presSet(false), waited for.
// - 'soff' (the actor): args.keys (story keys, default qubits and hello), each one the circles list (storiesOffList()),
//   switched off in one write (storiesOffSet([keys]): the room's list becomes exactly those), waited for.
// - 'cards' (every headset), args.want: 'off' (storiesOff() and cardsOff() are args.keys, HOST.menu.cards(), the set on
//   show, holds none of them; with args.playing that story still plays here at its circle; at the cards, the drawn arc,
//   HOST.home.cards(), holds none of them) or 'all' (nothing off: cardsOff() null, the keys of the set on show, HOST.menu.at:
//   main, or experiments after an Experiment such as hello, back in HOST.menu.cards() and, at the cards, in the drawn arc).
//   The arc is read only once it is rebuilt for the list on show: HOST.home.cards() names a card '' until then (home.js
//   cards(): XR.landRev behind HOST.listRev, which soffStep bumps), so at the cards a key on every card, as many as
//   HOST.menu.cards(), or the step waits and fails 'the drawn arc not rebuilt'.
// - 'pick' (a seer at the cards): args.story (default hello) picked at its All stories circle (allPickAt: false), then as
//   HOST.start asks first (allPick: taken, true where this headset is at that circle), nothing started: the circle still at
//   its cards, the story on show the same, the log's 'stories off: refused'.
// - 'showall' (the actor): storiesOffAll(), waited for.
// - 'clean' (the actor, at the end): one story released (presenter mode with it) and every story shown, whichever still
//   holds; never fails.
// Never the room's code or a password in what it returns (ids are the room's per-page member ids).
HOST.bench.probe('presenter', async (api, args) => {
  const A = args && typeof args === 'object' ? args : {}, KEY = /^[a-z][a-z0-9-]{0,31}$/;
  const DOS = ['on', 'roles', 'press', 'menu', 'beam', 'hidden', 'hand', 'presoff', 'soff', 'cards', 'pick', 'showall', 'clean'];
  const what = DOS.includes(A.do) ? A.do : '';
  if (!what) throw new Error('args.do: one of ' + DOS.join(', '));
  const C = HOST.collab, G = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  if (!C || !C.code) throw new Error('not in a room');
  const fail = why => { throw new Error(String(why).slice(0, 190)); };
  const r3 = v => Math.round(v * 1000) / 1000;
  // (api.until's time-out as false; a stop, the step's end or a cancel, goes on up)
  const waitFor = async (fn, ms) => { try { await api.until(fn, ms); return true; } catch (e) { if (String(e && e.message) === 'the probe\'s wait timed out') return false; throw e; } };
  const LOG = () => window.__collabLog || [], logN = () => LOG().n || 0;
  const since = (n0, ev) => LOG().filter(e => e && e.n > n0 && e.ev === ev).length;
  const lastOf = ev => { const L = LOG(); for (let i = L.length - 1; i >= 0; i--) if (L[i] && L[i].ev === ev) return L[i]; return null; };
  const lastAs = ev => String((lastOf(ev) || {}).as || '');
  const told = title => G(() => C.notes().some(n => n && n.title === title), false);
  const peek = (e, d) => G(() => api.peek(e), d);
  const me = () => C.id, sameV = () => G(() => C.same(), null);
  // (the headsets in the room: members in AR or VR; a name for the report)
  const heads = () => (G(() => C.members, []) || []).filter(m => m && m.id && (m.kind === 'ar' || m.kind === 'vr'));
  const nameOf = id => String((heads().find(m => m.id === id) || {}).name || '').slice(0, 32);
  // (the one 'hand' gives presenting to: of every headset but the one that put everyone into the story, the id first in
  // order; every headset works it out the same from the room's list)
  const target = () => { const s = sameV(); return s ? heads().map(m => m.id).filter(id => id !== s.by).sort()[0] || '' : ''; };
  const keysOf = v => (Array.isArray(v) && v.length && v.length <= 4 && v.every(k => typeof k === 'string' && KEY.test(k)) ? [...new Set(v)].sort() : ['hello', 'qubits']);
  const done = (said, o) => Object.assign({ ok: true, said, story: api.story() }, o || {});

  // ---- the roles: who presents, who is held
  const roles = () => {
    const p = G(() => C.pres(), null), s = sameV();
    return { id: me(), p: p ? { on: p.on === true, id: p.id, by: p.by, me: !!p.me, here: !!p.here, blocked: !!p.blocked } : null, same: s ? { story: s.story, st: s.st, by: s.by } : null,
      blocked: !!G(() => C.presBlocked(), false), grip: !!G(() => HOST.room.gripLocked(), false), sticks: !!G(() => HOST.room.sticksLocked(), false), as: lastAs('presenter: here') };
  };
  // (what is wrong with R for a headset that should present, or be held by presenter id)
  const asPresenter = R => [!R.p && 'presenter mode is not on here', R.p && !R.p.me && 'pres().me false', (R.blocked || (R.p && R.p.blocked)) && 'blocked', R.sticks && 'sticks locked', R.as !== 'me' && 'log as ' + (R.as || 'none')].filter(Boolean);
  const asHeld = (R, id) => [!R.p && 'presenter mode is not on here', R.p && R.p.me && 'pres().me true', R.p && R.p.id !== id && 'the presenter is ' + nameOf(R.p.id) + ', not ' + nameOf(id), R.p && !R.p.here && 'the presenter is not here',
    !(R.blocked && R.p && R.p.blocked) && 'not blocked', !R.grip && 'grip free', !R.sticks && 'sticks free', R.as !== 'other' && 'log as ' + (R.as || 'none')].filter(Boolean);
  if (what === 'roles') {
    const want = ['actor', 'handed', 'off'].includes(A.want) ? A.want : 'actor';
    const bad = R => {
      if (want === 'off') return [R.p && 'presenter mode still on (' + nameOf(R.p.id) + ')', R.blocked && 'blocked', R.sticks && 'sticks locked', R.as !== 'off' && 'log as ' + (R.as || 'none')].filter(Boolean);
      if (!R.same) return ['one story is not on'];
      const who = want === 'actor' ? R.same.by : target();
      if (!who) return ['no other headset to hand to'];
      return R.id === who ? asPresenter(R) : asHeld(R, who);
    };
    await waitFor(() => !bad(roles()).length, 8000);
    const R = roles(), b = bad(R), who = want === 'off' ? '' : want === 'actor' ? (R.same || {}).by : target();
    if (b.length) fail(want + ': ' + b.join('; '));
    const said = want === 'off' ? 'presenter mode off: not blocked, the sticks free' : R.id === who ? 'presents: not blocked, the sticks free' + (R.grip ? ' (the grip locked by its circle)' : ', the grip free')
      : 'held by ' + (want === 'actor' ? 'the actor' : 'the headset handed to') + ' (' + nameOf(who) + '): blocked, the grip and the sticks locked';
    return done(said, { want, me: R.id === who, presenter: R.p ? nameOf(R.p.id) : '', actor: R.same ? R.id === R.same.by : null, told: told('The presenter is pointing') || told('You are presenting'), roles: R });
  }

  // ---- the pretend hand, aimed from beside the head (0.25 m right, 0.3 m down, 0.2 m ahead, as the bench's presets)
  const ORIGIN = "(() => { const V = THREE.Vector3, fw = new V(0, 0, -1).applyQuaternion(XR.headQ); fw.y = 0; if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1); fw.normalize();"
    + " return XR.head.clone().add(new V(-fw.z * 0.25, -0.3, fw.x * 0.25)).addScaledVector(fw, 0.2).toArray(); })()";
  // (hand 1's controller in the story: what its ray met, how long it is drawn)
  const HAND = "(() => { const c = XR.ctrls[1]; return c ? { kind: c.hover ? c.hover.kind : null, ray: Math.round(c.ray.scale.z * 1000) / 1000, src: !!c.src } : null; })()";
  const clock = () => { const L = G(() => C.live(), null), v = L ? G(() => C.val('st.' + L.id + '.play'), null) : null; return v && typeof v === 'object' ? String(v.mode || '') : ''; };
  if (what === 'press') {
    // (auto: as this headset's role says, after the hand-off; the mode is then the presenter's to change at the same moment)
    const auto = A.want === 'auto', want = auto ? (G(() => C.pres().me, false) ? 'acts' : 'refused') : A.want === 'acts' ? 'acts' : 'refused';
    // (presSay, the refusal's log line and notice together: never for a tracked hand's pinch, and at most every 6 s)
    const handNow = () => !!G(() => HOST.session.inputSources[1].hand, false), lastRef = () => { const e = lastOf('presenter: refused'); return e ? performance.now() - e.t : Infinity; };
    const quiet0 = handNow() ? 'hand 1 is a tracked hand here (the shell tells no pinch)' : lastRef() < 7500 ? 'a refusal was told less than 6 s before' : '';
    // (the story panel's mode button on show: its middle in three.js's space, as tools/collab.mjs presRound aims at it)
    const PANEL = "(() => { const V = THREE.Vector3; for (const Q of XR.panels) { if (!Q || !Q.mesh || !Q.mesh.visible || !Q.regions) continue; const r = Q.regions.find(x => x.id === 'mode' && x.fn); if (!r) continue;"
      + " const g = Q.mesh.geometry.parameters; Q.mesh.updateMatrixWorld(true); return Q.mesh.localToWorld(new V(((r.x + r.w / 2) / Q.w - 0.5) * g.width, (0.5 - (r.y + r.h / 2) / Q.h) * g.height, 0)).toArray(); } return null; })()";
    const p = peek(PANEL, null), o = peek(ORIGIN, null);
    if (!p || !o) fail('no story panel with its mode button on show here' + (o ? '' : ' (no head pose)'));
    const mode0 = api.app().mode, clock0 = clock(), n0 = logN(), at = { o: o.map(r3), p: p.map(r3), d: r3(Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2])) };
    const run = api.rays({ hand: 1, world: true, sec: 2.5, path: [{ at: 0, p: o, look: p }, { at: 2.5, p: o, look: p }], press: [{ at: 1, down: true }, { at: 1.2, down: false }] });
    await api.wait(600);
    const seen = [];
    for (let k = 0; k < 6; k++) { await api.frames(1); seen.push(peek(HAND, null)); }
    const r = await run;
    const changed = () => api.app().mode !== mode0 && clock() === api.app().mode;
    if (want === 'acts') await waitFor(changed, 4000); else await api.wait(1500);
    const mode1 = api.app().mode, clock1 = clock(), refused = since(n0, 'presenter: refused'), onPanel = seen.filter(h => h && h.kind === 'panel').length, longest = Math.max(0, ...seen.map(h => (h ? h.ray : 0)));
    // (the notices shown since the press, by their log lines: a count, never the last few notices, which hold presStep's own)
    const noticed = LOG().filter(e => e && e.n > n0 && e.ev === 'notice' && (e.title === 'The presenter is pointing' || e.title === 'The host is presenting')).length;
    const quiet = quiet0 || (handNow() ? 'hand 1 is a tracked hand here (the shell tells no pinch)' : '');
    const out = { want, auto, mode0, mode1, clock0, clock1, onPanel, longest, kinds: [...new Set(seen.map(h => (h ? h.kind : 'none')))], pressed: r.pressed, frames: r.frames, refused, noticed, judged: want === 'refused' ? !quiet : true, quiet, at };
    if (!r.pressed) fail('the pretend trigger was never pressed (' + r.frames + ' frames)');
    if (want === 'refused') {
      const b = [onPanel && 'the ray met the panel ' + onPanel + ' of 6 frames', longest > 0.01 && 'its ray drawn ' + longest + ' m', !auto && mode1 !== mode0 && 'the mode went ' + mode0 + ' to ' + mode1, !auto && clock1 !== clock0 && 'the room\'s clock went ' + clock0 + ' to ' + clock1,
        !quiet && !refused && 'no new \'presenter: refused\' in the log (notices ' + noticed + ')'].filter(Boolean);
      if (b.length) fail('refused: ' + b.join('; ') + ' (rays met ' + out.kinds.join(', ') + ')');
      return done('the press refused: the ray met the shell\'s at the controller only, drawn 0 long; ' + (auto ? 'the mode not judged (the presenter pressed too)' : 'the mode stayed ' + mode0) + '; '
        + (quiet ? 'the refusal not judged: ' + quiet : '\'presenter: refused\' logged (' + refused + ')'), out);
    }
    const b = [!onPanel && 'the ray never met the panel (met ' + out.kinds.join(', ') + ')', longest <= 0.1 && 'its ray drawn ' + longest + ' m', mode1 === mode0 && 'the mode stayed ' + mode0, clock1 !== mode1 && 'the room\'s clock says ' + (clock1 || 'nothing')].filter(Boolean);
    if (b.length) fail('acts: ' + b.join('; '));
    return done('the press acted' + (auto ? ' (this headset presents now)' : '') + ': the ray on the panel, the mode ' + mode0 + ' to ' + mode1 + ' here and in the room\'s clock', out);
  }

  if (what === 'menu') {
    const want = A.want === 'free' ? 'free' : 'held', tab0 = G(() => C.menuTab(), ''), force0 = !!G(() => C.menuLevel().force, false), out = { want };
    try {
      C.panelOpen(true);
      await api.frames(4);
      out.open = !!C.menu;
      if (!out.open) fail('the menu did not open');
      const O = C.overlay(), S = O && O.panel, rg = S && S.regions && (S.regions.find(x => x.id === 'subs' && x.fn) || S.regions.find(x => x.fn));
      const o = peek(ORIGIN, null);
      if (!rg || !o) fail(rg ? 'no head pose' : 'the open menu has no button');
      out.button = String(rg.id).slice(0, 24);
      O.panelG.updateMatrixWorld(true);
      const pt = S.mesh.localToWorld(new THREE.Vector3(((rg.x + rg.w / 2) / S.w - 0.5) * S.mw, (0.5 - (rg.y + rg.h / 2) / S.vis) * S.mw * S.h / S.w, 0)).toArray();
      const floor = [o[0], o[1] - 3, o[2] + 0.3];
      // (on the button 0 to 1.3 s, turning down 1.3 to 1.5 s, at the floor to 2.8 s; nothing pressed)
      const run = api.rays({ hand: 1, world: true, sec: 2.8, path: [{ at: 0, p: o, look: pt }, { at: 1.3, p: o, look: pt }, { at: 1.5, p: o, look: floor }, { at: 2.8, p: o, look: floor }] });
      await api.wait(600);
      const onS = [];
      for (let k = 0; k < 4; k++) { await api.frames(1); const h = G(() => C.internals().hov.get(1), null); onS.push({ hov: h && h.target ? String(h.target.kind) : null, ray: (peek(HAND, null) || {}).ray || 0 }); }
      await api.wait(1100);
      const offS = [];
      for (let k = 0; k < 4; k++) { await api.frames(1); offS.push((peek(HAND, null) || {}).ray || 0); }
      await run;
      out.on = onS; out.off = offS;
      // the Spaceship button, on the full menu for a moment (the test override, put back below); since v373 the ships are
      // an extra (HOST.extras, extras/ships/, its menu row 'extra:ships'), before it the shell's module HOST.ships ('ship')
      const XS = HOST.extras;
      if (XS) { try { if (XS.ready) await XS.ready(3000); await XS.load('ships'); } catch (e) { /* not here: said below */ } }
      else if (!HOST.ships && HOST.mods) await HOST.mods.load('ships');
      const SH = XS ? G(() => XS.get('ships'), null) : HOST.ships;
      C.menuLevel({ force: true });
      await api.frames(2);
      const sr = G(() => C.menuFind(XS ? 'extra:ships' : 'ship'), null);
      out.ship = { has: !!sr, fn: !!(sr && sr.fn), whyNot: SH && SH.whyNot ? String(G(() => SH.whyNot(), '') || '').slice(0, 80) : 'no spaceship extra here' };
      out.ship.judged = !out.ship.whyNot;   // (where the ship could not fly anyway the button is greyed for that too: nothing proven)
    } finally {
      G(() => C.panelOpen(false));
      G(() => C.menuLevel({ force: force0 }));
      if (tab0) G(() => C.menuTab(tab0));
    }
    const took = out.on.some(s => s.hov === 'panel' && s.ray > 0.1), short = out.off.some(r => Math.abs(r - 0.6) < 0.02);
    const notJ = 'Spaceship not judged: ' + out.ship.whyNot;
    if (want === 'held') {
      const b = [!took && 'the menu did not take the ray (' + JSON.stringify(out.on) + ')', !short && 'off the menu no 0.6 m ray (' + out.off.join(', ') + ')', out.ship.has && 'the Spaceship button can be pressed'].filter(Boolean);
      if (b.length) fail('menu held: ' + b.join('; '));
      return done('the menu opened and took the ray, a 0.6 m ray off it; ' + (out.ship.judged ? 'the Spaceship button greyed though the ship could fly here' : notJ), out);
    }
    const b = [!took && 'the menu did not take the ray (' + JSON.stringify(out.on) + ')', out.ship.judged && !out.ship.fn && 'the Spaceship button greyed though the ship could fly'].filter(Boolean);
    if (b.length) fail('menu free: ' + b.join('; '));
    return done('the menu opened and took the ray; ' + (out.ship.judged ? 'the Spaceship button pressable' : notJ), out);
  }

  const drawn = () => { const n = G(() => C.peopleDrawn(), null); return n ? { rays: n.rays, presHid: n.presHid, shown: n.shown, age: n.age } : null; };
  if (what === 'beam') {
    const seen = await waitFor(() => { const n = drawn(); return !!n && n.rays >= 1 && n.age != null && n.age < 2000; }, 12000);
    const n = drawn(), own = peek("XR.ctrls.map(c => ({ i: c.i, src: !!c.src, vis: !!(c.g && c.g.visible), ray: Math.round(c.ray.scale.z * 1000) / 1000, hover: c.hover ? c.hover.kind : null }))", []) || [];
    const R = roles(), mine = own.filter(c => c.src && c.vis), long = mine.filter(c => c.ray > 0.01);
    if (!seen) fail('the presenter\'s ray was never drawn here in 12 s (' + JSON.stringify(n) + ')');
    if (long.length) fail('this headset\'s own ray drawn ' + long.map(c => c.ray + ' m').join(', '));
    if (!R.blocked) fail('this headset is not held');
    return done('the presenter\'s ray drawn here (' + n.rays + '); this headset\'s own rays ' + (mine.length ? 'drawn 0 long' : 'not judged (no controller of its own connected and shown)'), { drawn: n, own, ownJudged: mine.length > 0, presenter: R.p ? nameOf(R.p.id) : '' });
  }
  if (what === 'hidden') {
    await api.wait(2500);
    let fresh = 0, hid = 0, rays = 0;
    for (let k = 0; k < 20; k++) { await api.frames(1); const n = drawn(); if (n && n.age != null && n.age < 2000) { fresh++; hid = Math.max(hid, n.presHid || 0); rays = Math.max(rays, n.rays || 0); } }
    const R = roles();
    if (!R.p || !R.p.me) fail('this headset does not present');
    if (!fresh) fail('the others were not drawn here in 20 frames');
    if (rays) fail(rays + ' of the others\' rays drawn here while presenter mode holds');
    if (!hid) fail('none of the others\' rays left out (presHid 0): their rays did not come');
    return done('the others\' rays left out here (' + hid + ' hidden, none drawn)', { hid, rays, frames: fresh });
  }
  if (what === 'hand') {
    const p = G(() => C.pres(), null), t = target();
    if (!sameV() || !p) fail('presenter mode is not on');
    if (!t) fail('no other headset in the room');
    if (!C.presWho(t)) fail('presWho was refused');
    if (!await waitFor(() => { const q = C.pres(); return !!q && q.id === t && !q.me && q.blocked; }, 8000)) fail('the room did not take it: ' + JSON.stringify(roles()));
    return done('presenting handed to ' + nameOf(t), { to: nameOf(t), headsets: heads().length });
  }
  if (what === 'presoff') {
    if (!C.presSet(false)) fail('presSet(false) was refused');
    if (!await waitFor(() => !C.pres() && !C.presBlocked(), 8000)) fail('presenter mode did not end: ' + JSON.stringify(roles()));
    const v = G(() => C.val('pres'), null);
    return done('presenter mode switched off (one story still holds: ' + !!sameV() + ')', { key: v ? { on: v.on, byMe: v.by === me() } : null });
  }
  if (what === 'on') {
    const key = KEY.test(String(A.story || '')) ? A.story : 'hello';
    if (!HOST.stories().some(m => m.key === key)) fail('no such story here: ' + key);
    if (!C.sameSet(key, { pres: true })) fail('Everyone into one story was refused (developer mode is needed)');
    if (!await waitFor(() => { const s = C.same(), p = C.pres(); return !!s && s.story === key && s.by === me() && !!p && p.me; }, 10000)) fail('the room did not take it: ' + JSON.stringify(roles()));
    const v = G(() => C.val('pres'), null);
    return done('everyone into ' + key + ' with presenter mode on, this headset presenting', { st: (sameV() || {}).st, key: v ? { on: v.on, me: v.id === me(), byMe: v.by === me() } : null });
  }

  // ---- stories switched off at the circles
  const keys = keysOf(A.keys);
  // (the drawn arc's keys come from HOST.menu.cards() by place once the arc is rebuilt for it, '' before: so the arc counts
  // as read only with a key on every card and as many cards as the list on show; arcN says what was there)
  const cardsNow = () => {
    const v = G(() => C.storiesOff(), null), f = G(() => C.cardsOff(), null), up = !!G(() => HOST.room.cards(), false), L = G(() => C.live(), null);
    const menu = (G(() => HOST.menu.cards(), []) || []).map(c => c && c.key).filter(Boolean), raw = up ? (G(() => HOST.home.cards(), null) || []).slice(1).map(c => String((c && c.key) || '')) : null;
    const arcOk = !!raw && raw.length > 0 && raw.length === menu.length && raw.every(Boolean);
    return { off: v ? v.off.slice().sort() : null, byActor: v ? v.by === ((G(() => C.val('same'), null) || {}).by || '') : null, set: f && f.size ? [...f].sort() : null, at: String(G(() => HOST.menu.at, '') || ''),
      menu, up, arc: arcOk ? raw : null, arcN: raw ? raw.filter(Boolean).length + ' keyed of ' + raw.length : null,
      story: HOST.curKey || '', live: L ? { story: L.story, kind: L.kind } : null };
  };
  if (what === 'soff') {
    const list = G(() => C.storiesOffList(), []) || [], miss = keys.filter(k => !list.some(m => m && m.key === k));
    if (miss.length) fail('not a story the circles list here: ' + miss.join(', '));
    if (!C.storiesOffSet(keys)) fail('storiesOffSet([' + keys.join(', ') + ']) was refused');
    if (!await waitFor(() => { const v = C.storiesOff(); return !!v && v.off.slice().sort().join(' ') === keys.join(' '); }, 6000)) fail('the room did not take it: ' + JSON.stringify(G(() => C.storiesOff(), null)));
    return done('switched off at the circles in one write: ' + keys.join(', '), { keys });
  }
  if (what === 'showall') {
    if (!C.storiesOffAll()) fail('storiesOffAll() was refused');
    if (!await waitFor(() => { const v = C.storiesOff(); return (!v || !v.off.length) && !C.cardsOff(); }, 6000)) fail('a story stayed off: ' + JSON.stringify(G(() => C.storiesOff(), null)));
    return done('every story shown again (Show all)', {});
  }
  if (what === 'cards') {
    const want = A.want === 'all' ? 'all' : 'off', playing = KEY.test(String(A.playing || '')) ? A.playing : '';
    // (the cards on show are one set, HOST.menu.at's: main, or experiments after an Experiment such as hello; a key of the other
    // set is checked through cardsOff() and storiesOff() alone)
    const setOf = k => (G(() => HOST.stories().find(m => m.key === k), null) || {}).list === 'experiments' ? 'experiments' : 'main';
    const stale = c => c.up && !c.arc && 'the drawn arc not rebuilt (' + c.arcN + ' cards, ' + c.menu.length + ' in HOST.menu.cards())';
    const bad = c => {
      if (want === 'all') return [c.off && c.off.length && 'still off: ' + c.off.join(' '), c.set && 'cardsOff() ' + c.set.join(' '), keys.filter(k => setOf(k) === c.at && !c.menu.includes(k)).map(k => k + ' not in HOST.menu.cards()').join(', '),
        stale(c), c.arc && keys.filter(k => setOf(k) === c.at && !c.arc.includes(k)).map(k => k + ' not drawn at the arc').join(', '), keys.filter(k => !G(() => HOST.stories().some(m => m.key === k), false)).join(', ')].filter(Boolean);
      return [(c.off || []).join(' ') !== keys.join(' ') && 'storiesOff() ' + JSON.stringify(c.off), (c.set || []).join(' ') !== keys.join(' ') && 'cardsOff() ' + JSON.stringify(c.set), stale(c),
        keys.filter(k => c.menu.includes(k)).map(k => k + ' in HOST.menu.cards()').join(', '), c.arc && keys.filter(k => c.arc.includes(k)).map(k => k + ' drawn at the arc').join(', '),
        playing && !(c.story === playing && c.live && c.live.story === playing) && playing + ' no longer plays here (' + (c.story || 'none') + ')'].filter(Boolean);
    };
    await waitFor(() => !bad(cardsNow()).length, 8000);
    const c = cardsNow(), b = bad(c);
    if (b.length) fail(want + ': ' + b.join('; '));
    const back = keys.filter(k => setOf(k) === c.at), said = want === 'all' ? 'every card back (' + (back.length ? back.join(', ') + ' in the ' + c.at + ' set\'s cards' + (c.arc ? ' and the drawn arc' : '') : 'none of ' + keys.join(', ') + ' in the ' + c.at + ' set') + '; cardsOff() empty)'
      : keys.join(', ') + ' off here: not in the ' + c.at + ' set\'s cards' + (c.arc ? ' nor the drawn arc' : '') + (playing ? '; ' + playing + ' still plays here' : '');
    return done(said, { want, keys, n: c.menu.length, at: c.at, up: c.up, arc: c.arc ? c.arc.length : null, arcN: c.arcN, byActor: c.byActor, playing: c.story });
  }
  if (what === 'pick') {
    const key = KEY.test(String(A.story || '')) ? A.story : 'hello', L = G(() => C.live(), null);
    if (!L || L.kind !== 'all') fail('at no All stories circle');
    if (!G(() => C.storiesOff().off.includes(key), false)) fail(key + ' is not switched off here');
    const n0 = logN(), cur0 = HOST.curKey || '', story0 = L.story;
    const at = C.allPickAt(L.id, key), ap = C.allPick(key);
    await api.wait(1500);
    const L2 = G(() => C.live(), null), refused = since(n0, 'stories off: refused');
    const out = { key, allPickAt: at, allPick: ap, refused, told: told('Switched off here'), circle: L2 ? L2.story : null, was: story0, curKey: HOST.curKey || '' };
    const b = [at !== false && 'allPickAt answered ' + at, !(L2 && L2.id === L.id && L2.story === story0) && 'the circle went ' + story0 + ' to ' + (L2 ? L2.story : 'none'), (HOST.curKey || '') !== cur0 && 'the story on show went ' + (cur0 || 'none') + ' to ' + (HOST.curKey || 'none'),
      !refused && 'no refusal in the log'].filter(Boolean);
    if (b.length) fail('pick ' + key + ': ' + b.join('; '));
    return done('the pick of ' + key + ' refused (allPickAt false, allPick ' + ap + '), the circle still at ' + (story0 === 'all' ? 'its cards' : story0), out);
  }
  // 'clean': whatever still holds, put back (never fails: the job's end leaves the room anyway)
  const did = [];
  if (sameV()) { if (G(() => C.sameRelease(), false)) did.push('one story released'); else did.push('release refused'); }
  const so = G(() => C.storiesOff(), null);
  if (so && so.off.length) { if (G(() => C.storiesOffAll(), false)) did.push('every story shown'); else did.push('Show all refused'); }
  if (did.length) await waitFor(() => !C.same() && !C.pres() && !C.cardsOff(), 5000);
  return done(did.length ? did.join(', ') : 'nothing left to put back', { did, left: { same: !!sameV(), pres: !!G(() => C.pres(), null), off: (G(() => C.storiesOff(), null) || { off: [] }).off.length } });
});
