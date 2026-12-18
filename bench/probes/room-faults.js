// A bench probe (tools/bench/SPEC.md 10 and 47): the two small faults of the modularity and code review's row 6 (v374), on
// headsets in a group's bench room (SPEC 37), for bench/plans/room-faults.json. A script step cannot do this: it never runs
// in a shared room. args are data, each checked here; no text a job sends is run. A check that passes returns { ok: true,
// said, lines, ... } (said first, so the step's line in show reads it; lines: one 'ok ...' a check with the numbers it read);
// one that fails throws a short why with its numbers (the step's error). Never the room's code or a password in what it
// returns. The update order's lines name the order in their field order (v383); on an older shell in their n (orderOf).
// args.do:
// - 'hook' (every member, before any order): HOST.collab.reloadTest(fn) set, so no headset really reloads: fn keeps what
//   would have reloaded (the order's id and the moment). The session marks an order leaves (roomReloadSeen, roomReload) are
//   read first, to be put back. An order heard after this page's job ended is obeyed as the shell would (a reload). A
//   watcher is the whole job's finally: once HOST.bench.hold() says the job is over (ended, failed or cancelled before
//   'clean'), the busy and extras' wraps come off and the ship lands at once, and 12 s on (an order heard before the end has
//   passed its wait by then) the hook comes off and the marks are put back, so a job that dies between steps never leaves
//   a headset that ignores a real order.
// - 'busy' (the seers, in the studio), args.sec: HOST.cur.busy wrapped for the test (pretend: no real busy state of the
//   studio can be started and thrown away with nothing written: an upload, a conversion and a save write to the relay, and
//   a recording moves the item, plays a sound, may open the microphone and set its record down): busy from now until
//   args.sec s after this page's next 'room reload' line (args.sec 0: never, until the wrap's own end, 90 s on); the
//   studio's own answer is kept (or-ed in). Taken off by the 'case' step's finally, 'clean', or by itself after 90 s.
// - 'order' (the actor): Update the room pressed twice, as the headset menu's button does (HOST.collab.roomReload.ask, its
//   reloadAsk: the first press arms it, the second sends), waited for until the log says it was asked; a second order
//   waits until 21 s after this page's first (an order within 20 s of the last from here is dropped).
// - 'case' (every member), args.want 'ends' or 'never', args.sec: this page's lines since the last case: one 'room
//   reload' (its 'in', at least 3 s in a headset session) written -1,000 to 5,000 ms after the order was made (the order's
//   stamp against the line's moment, both on the relay's clock), one 'room reload now', the hook called once with that order, and
//   the mark roomReload written with it. Where this page was busy (its 'busy' wrap): 'ends', 'room reload now' within
//   1,000 ms after the busy state ended (never before); 'never', 'room reload now' 28 to 36 s after its wait began (the
//   line's moment plus its 'in'). Elsewhere: 'room reload now' within 1,000 ms of the end of its own wait. Its finally:
//   the wrap off, and the marks the order left put back as they were before 'hook' (roomReload removed: at the next
//   load within 10 minutes it would be taken for a reload by an order, checked against the order's release, reloaded again
//   up to twice where the site serves another shell, and keep this headset's circle; roomReloadSeen as before: its at
//   would make this headset skip a real order within 30 s, its ids are the test's own).
// - 'extra' (every member): the spaceships (HOST.extras.start('ships'), loading it as the shell does), one of its hooks the
//   shell calls by itself (frame, out or presIn: the first this page has not had fail before) wrapped to throw on every
//   call for a moment, each throw with its own words (so the console note's memory of a why, which a same why would meet,
//   is not what keeps it to one): exactly one 'extra hook failed' line with that hook and key in window.__collabLog; then the room's
//   own call into the extras (HOST.extras.presIn, from shared.js's presence) wrapped to throw: exactly one line, hook
//   presIn, key ''. Each guard logs a key and hook once for the page's life: a hook that already failed on this page is
//   not judged again (judged false, said). Both wraps taken off in a finally; the ship landed as the wearer lands it (the
//   right stick's double click, HOST.extras.press('stick2')), else stopped.
// - 'clean' (every member, at the end; never fails): reloadTest(null), any wrap off, the marks put back, the ship landed.
HOST.bench.probe('room-faults', async (api, args) => {
  const A = args && typeof args === 'object' ? args : {};
  const DOS = ['hook', 'busy', 'order', 'case', 'extra', 'clean'], what = DOS.includes(A.do) ? A.do : '';
  if (!what) throw new Error('args.do: one of ' + DOS.join(', '));
  const C = HOST.collab, G = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const fail = why => { throw new Error(String(why).slice(0, 195)); };
  const waitFor = async (fn, ms) => { try { await api.until(fn, ms); return true; } catch (e) { if (String(e && e.message) === 'the probe\'s wait timed out') return false; throw e; } };
  // (the room log's lines since a moment, by their time; an order's id: a line's order since v383, its n on an older shell,
  // whose order lines carried the id over the line's number: a headset may run the older shell for a few minutes after a
  // push, while it fetches this probe fresh)
  const LOG = () => window.__collabLog || [], mark = () => Math.floor(performance.now());
  const orderOf = e => (e.order !== undefined ? e.order : e.n);
  const since = (t0, ev) => LOG().filter(e => e && e.t >= t0 && e.ev === ev);
  const ses = k => G(() => sessionStorage.getItem(k), null);
  const sesSet = (k, v) => G(() => { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); return true; }, false);
  // (this page's own record of the probe, kept between its steps and jobs: the hooks it made fail live as long as the guards'
  // memory of them, the page)
  const X = window.__roomFaults || (window.__roomFaults = { used: {}, got: [], marks: null, from: 0, pressed: 0, wrap: null, ship: false, hookAt: 0, endT: 0, watch: 0, undo: [] });
  const lines = [], okLine = t => lines.push('ok ' + t), bad = [];
  const check = (good, t) => { if (good) okLine(t); else bad.push('failed ' + t); return good; };
  const done = (said, o) => Object.assign({ ok: true, said, lines }, o || {});
  // (the busy wrap off, where it is still ours)
  const unwrap = () => {
    const W = X.wrap;
    if (!W) return '';
    X.wrap = null;
    if (W.cur && W.cur.busy === W.fn) { if (W.own) W.cur.busy = W.orig; else delete W.cur.busy; return 'busy wrap off'; }
    return 'busy wrap gone with its story';
  };
  // (the session marks as they were before 'hook')
  const marksBack = () => {
    const M = X.marks;
    if (!M) return '';
    const rr = ses('roomReload'), sn = ses('roomReloadSeen');
    if (rr !== M.rr) sesSet('roomReload', M.rr);
    if (sn !== M.seen) sesSet('roomReloadSeen', M.seen);
    return (rr !== M.rr ? 'roomReload ' + (M.rr == null ? 'removed' : 'put back') : 'roomReload as it was') + ', ' + (sn !== M.seen ? 'roomReloadSeen put back' : 'roomReloadSeen as it was');
  };
  const shipDown = async () => {
    const XS = HOST.extras;
    if (!X.ship || !XS) return '';
    X.ship = false;
    if (XS.running() !== 'ships') return 'the ship had landed';
    G(() => XS.press('stick2', 'bench'));
    if (await waitFor(() => XS.running() !== 'ships', 3000)) return 'the ship landed (the stick clicked twice)';
    G(() => XS.stop('bench'));
    return 'the ship stopped';
  };

  if (what === 'clean') {
    const did = [];
    if (C && typeof C.reloadTest === 'function') { G(() => C.reloadTest(null)); did.push('reloadTest off'); }
    X.hookAt = 0; clearInterval(X.watch); X.watch = 0;
    did.push(unwrap(), marksBack(), await shipDown());
    for (const u of X.undo || []) G(u);
    X.undo = [];
    return done(did.filter(Boolean).join('; '), {});
  }

  if (!C || !C.code) fail('not in a room');
  const R = C.roomReload;

  if (what === 'hook') {
    if (typeof C.reloadTest !== 'function' || !R || typeof R.ask !== 'function') fail('HOST.collab has no reloadTest or roomReload here: no order may go out');
    if (!X.hookAt) X.marks = { rr: ses('roomReload'), seen: ses('roomReloadSeen') };
    X.got = []; X.from = mark(); X.pressed = 0; X.hookAt = performance.now(); X.endT = 0;
    const at = X.hookAt;
    C.reloadTest(v => {
      // (an order heard while this job ran: kept, nothing reloads; one heard after the job ended, or after this hook was
      // replaced: what the shell does without a test hook, shared.js reloadGo)
      const heard = LOG().filter(e => e && e.ev === 'room reload' && orderOf(e) === (v && v.n)).pop(), t = heard ? heard.t : performance.now();
      if (X.hookAt === at && !(X.endT && t > X.endT)) { X.got.push({ n: v && v.n, at: v && +v.at, t: Math.round(performance.now()) }); return; }
      G(() => C.reloadTest(null));
      if (HOST.live && HOST.live.reload) HOST.live.reload('room'); else location.reload();
    });
    // (the job's own finally, should it end before 'clean': once HOST.bench.hold() says no job runs, the busy wrap and the
    // extras' wraps off at once, the ship down; 12 s on, when an order heard before the end has passed its wait, the hook
    // off and the session marks put back)
    clearInterval(X.watch);
    X.watch = setInterval(() => {
      if (X.hookAt !== at) { clearInterval(X.watch); X.watch = 0; return; }
      if (G(() => HOST.bench.hold(), false)) return;
      if (!X.endT) { X.endT = performance.now(); unwrap(); for (const u of X.undo.splice(0)) G(u); shipDown().catch(() => {}); return; }
      if (performance.now() - X.endT < 12000) return;
      G(() => C.reloadTest(null)); marksBack(); X.hookAt = 0; clearInterval(X.watch); X.watch = 0;
    }, 1000);
    return done('reloadTest set: an order reloads nothing here', { marks: { roomReload: X.marks.rr != null, seen: X.marks.seen != null } });
  }

  if (what === 'busy') {
    if (HOST.curKey !== 'studio' || !HOST.cur) fail('the studio is not open here (' + (HOST.curKey || 'no story') + ')');
    unwrap();
    const cur = HOST.cur, own = Object.prototype.hasOwnProperty.call(cur, 'busy'), orig = cur.busy;
    const real = !!G(() => orig.call(cur), false), sec = Math.max(0, Math.min(20, +A.sec || 0));
    const W = { cur, own, orig, t0: mark(), ms: sec * 1000, until: performance.now() + 90000, end: null, calls: 0 };
    W.fn = function () {
      W.calls++;
      const mine = !!G(() => orig.call(cur), false);
      if (performance.now() > W.until) return mine;
      if (W.ms && W.end === null) { const L = since(W.t0, 'room reload')[0]; if (L) W.end = L.t + W.ms; }
      return mine || W.end === null || performance.now() < W.end;
    };
    cur.busy = W.fn;
    X.wrap = W;
    if (!G(() => HOST.cur.busy(), false)) { unwrap(); fail('HOST.cur.busy() does not answer true through the wrap'); }
    return done('busy (pretend) ' + (sec ? 'until ' + sec + ' s after the order is heard' : 'for good (90 s at most)') + '; the studio itself: ' + (real ? 'busy' : 'not busy'), { pretend: true, real, sec });
  }

  if (what === 'order') {
    if (!X.hookAt) fail('no reloadTest set here: no order');
    if (X.pressed) { const w = X.pressed + 21000 - performance.now(); if (w > 0) await api.wait(w); }
    const n0 = mark();
    const a1 = R.ask('bench'), armed = !!R.armed();
    const a2 = R.ask('bench');
    X.pressed = performance.now();
    if (a1 !== false || !armed || a2 !== true) fail('Update the room: first press ' + a1 + ' (armed ' + armed + '), second ' + a2);
    await waitFor(() => since(n0, 'room reload asked').length || since(n0, 'room reload dropped').length || since(n0, 'room reload failed').length, 10000);
    const L = since(n0, 'room reload asked')[0];
    if (!L) fail('no order went out: ' + JSON.stringify(since(n0, 'room reload dropped').concat(since(n0, 'room reload failed'))[0] || 'no line in 10 s').slice(0, 150));
    okLine('order ' + orderOf(L) + ' sent (' + L.via + ', ' + L.members + ' in the room' + (L.endpoint ? ', the relay\'s endpoint' : '') + ')');
    return done('Update the room pressed twice: order ' + orderOf(L) + ' to ' + L.members + ' members', { n: orderOf(L), via: L.via, members: L.members, endpoint: !!L.endpoint });
  }

  if (what === 'case') {
    const want = A.want === 'never' ? 'never' : 'ends', from = X.from, W = X.wrap;
    try {
      if (!X.hookAt) fail('no reloadTest set here');
      // (the hook called: the order heard and this page's wait over; 'never' waits up to 36 s more)
      const got = await waitFor(() => X.got.length > 0, want === 'never' && W ? 90000 : 45000);
      await api.wait(300);
      const RL = since(from, 'room reload'), NW = since(from, 'room reload now'), SK = since(from, 'room reload skipped');
      const r = RL[0], nw = NW[0], hk = X.got.slice();
      check(got && hk.length === 1, 'the test hook called ' + hk.length + ' time' + (hk.length === 1 ? '' : 's') + (hk[0] ? ' (order ' + hk[0].n + ')' : ''));
      check(RL.length === 1 && !SK.length, '\'room reload\' ' + RL.length + ', skipped ' + SK.length + (SK[0] ? ' (' + SK[0].why + ')' : ''));
      if (!r || !nw) fail([...bad, 'room reload ' + !!r + ', room reload now ' + !!nw].join('; '));
      const sess = !!r.session, start = r.t + (+r.in || 0);
      check(orderOf(nw) === orderOf(r) && hk[0] && hk[0].n === orderOf(r), 'one order throughout: ' + orderOf(r));
      check(!sess || r.in >= 3000, 'in ' + r.in + ' ms' + (sess ? ' (a headset session: at least 3000)' : ''));
      // (the order heard at once: 'room reload' is written as the order arrives (shared.js reloadIn), so its moment on the
      // relay's clock less the order's own stamp (made on the actor's copy of that clock) is how long the order took to come)
      const rel = typeof C.now === 'function' ? G(() => C.now(), null) : null, made = hk[0] && hk[0].at;
      const lag = rel != null && made > 0 ? Math.round(rel - (performance.now() - r.t) - made) : null;
      if (lag === null) okLine('not timed: no order stamp or relay clock here');
      else check(lag >= -1000 && lag <= 5000, '\'room reload\' ' + lag + ' ms after the order was made (the relay\'s clock, -1000 to 5000)');
      const mk = G(() => JSON.parse(ses('roomReload')), null);
      check(!!mk && mk.n === orderOf(r), 'the mark roomReload written with order ' + (mk && mk.n));
      const waited = nw.t - start, out = { want, in: r.in, session: sess, heardT: r.t, nowT: nw.t, waited, lag };
      if (W) {
        // (when busy ended, from the line itself where the shell never asked busy() after the line: a shell that did not wait)
        if (W.ms && W.end === null) { const L = since(W.t0, 'room reload')[0]; if (L) W.end = L.t + W.ms; }
        out.busyEnd = W.end; out.calls = W.calls; out.pretend = true;
        if (want === 'ends') {
          const after = W.end === null ? null : nw.t - W.end;
          out.after = after;
          if (W.end !== null && W.end <= start) okLine('not judged: the busy state ended ' + (start - W.end) + ' ms before the wait began');
          else check(after !== null && after >= -1 && after <= 1000, 'busy studio: \'room reload now\' ' + after + ' ms after busy ended (0 to 1000), ' + waited + ' ms after its wait began');
        } else check(waited >= 28000 && waited <= 36000, 'busy for good: \'room reload now\' ' + waited + ' ms after its wait began (28000 to 36000)');
      } else check(waited >= -20 && waited <= 1000, 'not busy: \'room reload now\' ' + waited + ' ms after its wait of ' + r.in + ' ms (0 to 1000)');
      if (bad.length) fail(bad.join('; '));
      return done((W ? (want === 'ends' ? 'busy, then not: ' : 'busy for good: ') : 'not busy: ') + 'room reload now ' + waited + ' ms after its wait of ' + r.in + ' ms' + (W && want === 'ends' && out.after != null ? ', ' + out.after + ' ms after busy ended' : ''), out);
    } finally {
      unwrap(); marksBack();
      X.got = []; X.from = mark();
    }
  }

  if (what === 'extra') {
    const XS = HOST.extras;
    if (!XS || !XS.meta('ships')) fail('no extra ships here');
    const H = ['frame', 'out', 'presIn'], earlier = (h, key) => LOG().some(e => e && e.ev === 'extra hook failed' && e.hook === h && e.key === key);
    const why = XS.start('ships', 'bench');
    X.ship = true;
    const shipApi = await waitFor(() => !!XS.get('ships'), 20000) ? XS.get('ships') : null;
    if (!shipApi) fail('the spaceships did not load in 20 s' + (why ? ' (' + why + ')' : ''));
    const flying = await waitFor(() => XS.running() === 'ships', 3000);
    okLine('the spaceships loaded' + (flying ? ', flying' : ', not flying: ' + String(G(() => shipApi.whyNot(), '') || why || 'no answer').slice(0, 80)));
    const out = { flying };
    try {
      // (one of the extra's own hooks, called by the shell by itself)
      const h = H.find(k => !X.used['x:' + k] && !earlier(k, 'ships'));
      if (!h) okLine('not judged: frame, out and presIn of ships have failed on this page before (the guard logs each once; reload the page to judge again)');
      else {
        X.used['x:' + h] = true;
        const orig = shipApi[h], msg = 'room-faults test throw ' + Date.now().toString(36);
        let calls = 0;
        const fn = function () { calls++; throw new Error(msg + ' #' + calls); };
        const off = () => { if (shipApi[h] === fn) shipApi[h] = orig; };
        X.undo.push(off);
        const n0 = mark();
        shipApi[h] = fn;
        try { await waitFor(() => calls >= 20, 8000); } finally { off(); }
        const L = since(n0, 'extra hook failed').filter(e => e.hook === h && e.key === 'ships');
        out.hook = { hook: h, calls, lines: L.length };
        check(calls >= 2 && L.length === 1 && String(L[0].e || '').includes(msg), 'the extra\'s own hook ' + h + ' threw ' + calls + ' times: ' + L.length + ' line' + (L.length === 1 ? '' : 's') + ' \'extra hook failed\' (hook ' + h + ', key ships)');
      }
      // (the room's own call into the extras: a presence heard, shared.js)
      if (X.used['r:presIn'] || earlier('presIn', '')) okLine('not judged: the room\'s call presIn failed on this page before (logged once a page)');
      else {
        X.used['r:presIn'] = true;
        const orig = XS.presIn, msg = 'room-faults room throw ' + Date.now().toString(36);
        let calls = 0;
        const fn = function () { calls++; throw new Error(msg + ' #' + calls); };
        const off = () => { if (XS.presIn === fn) XS.presIn = orig; };
        X.undo.push(off);
        const n0 = mark();
        XS.presIn = fn;
        try { await waitFor(() => calls >= 10, 8000); } finally { off(); }
        const L = since(n0, 'extra hook failed').filter(e => e.hook === 'presIn' && e.key === '');
        out.room = { hook: 'presIn', calls, lines: L.length };
        check(calls >= 2 && L.length === 1 && String(L[0].e || '').includes(msg), 'the room\'s call presIn threw ' + calls + ' times: ' + L.length + ' line' + (L.length === 1 ? '' : 's') + ' \'extra hook failed\' (hook presIn, key \'\')');
      }
    } finally {
      for (const u of X.undo.splice(0)) G(u);
      out.landed = await shipDown();
    }
    if (bad.length) fail(bad.join('; '));
    return done('extra hook failed: ' + (out.hook ? out.hook.hook + ' once in ' + out.hook.calls + ' throws' : 'own hook not judged') + ', ' + (out.room ? 'presIn once in ' + out.room.calls : 'the room\'s call not judged'), out);
  }
  fail('nothing to do');
});
