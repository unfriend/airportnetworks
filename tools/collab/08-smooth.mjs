// --smooth only others' moves drawn smoothly (smoothRound: a raw socket turning a station's scene and its explore view,
// moving its panel, carrying another station and walking a person's head at 15 Hz with ts, a pretend headset there
// moving steadily, about DELAY behind, landing where it was let go; a grip there right after never pulled back; a value
// with no ts gliding; one for another story moving nothing; a held grip writing at most 16 place values a second);
import { FORMAT, check, def, open, ready, sleep, until, writer } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, frameFor, frames, walk, xrInstall } from './kit.mjs';

// ---- others' moves drawn smoothly (snapshot interpolation, shared.js's SMOOTH): a raw socket at a station (speaking as the
// follow-a-person test's pretend person does) turns the station's scene steadily about the vertical (90 degrees a second)
// at 15 Hz with ts and h, each send up to 25 ms late, then lets go; a pretend headset standing at that station records
// its scene's turn every frame. Pass: after 0.5 s no frame without motion while the writer turns, the speed per frame
// within 35 % of the writer's in at least 85 % of frames, about DELAY behind (within 80 ms), and landing exactly where it
// was let go with no overshoot, at the frame that reaches it (no glide on top). The same for the station's panel, another
// station carried by the grip (its ring), the explore view (the headset writing nothing meanwhile) and a person's head
// (0.5 m/s). A place or view with no ts still glides; a sample written for another story moves nothing; a grip here right
// after someone else let go is never pulled back to where they left it; a held grip on the headset writes at most 16
// place values a second
// a writer's move: every 66 ms for ms the value f(s since the start) at that moment, stamped with the relay's time (the
// relay runs on this machine: Date.now) and sent up to 25 ms late, as over a busy network; then, 66 ms on, once more
// without h (let go). send(v, ts, held)
async function drive(send, ms, f) {
  const t0 = Date.now(), held = [];
  const out = (v, ts, h) => setTimeout(() => send(v, ts, h), Math.random() * 25);
  for (let k = 1; k * 66 <= ms; k++) {
    await sleep(Math.max(0, t0 + k * 66 - Date.now()));
    const ts = Date.now();
    held.push(ts); out(f((ts - t0) / 1000), ts, true);
  }
  await sleep(Math.max(0, held[held.length - 1] + 66 - Date.now()));
  const end = Date.now(), last = f((end - t0) / 1000);
  out(last, end, false);
  await sleep(40);
  return { t0, held, end, last };
}
// a pretend headset's frames for ms, each recorded after it ran: [the time its frame drew others' moves for (the shell's
// tick), the relay's time then, the render time (what it drew), what] (what: 'rot' its scene's turn about the vertical,
// 'size' its size, 'view' its explore view's first component (the turn) as it stands, 'head:<id>' where it draws that
// person's head, x). (Its page renders the story in between, which takes long in software and varies, and a machine busy
// with other pages stalls now and then: the frame's own time is the one its moves were drawn for)
const record = (page, ms, what) => page.evaluate(async ([ms, what]) => {
  const X = window.__xr, out = [], t0 = performance.now();
  const get = () => {
    if (what === 'rot') { const q = HOST.cur.xrPose().rot; return 2 * Math.atan2(q.y, q.w); }
    if (what === 'size') return HOST.cur.xrPose().s;
    if (what === 'x') return HOST.cur.xrPose().off.x;
    if (what === 'panel') return HOST.cur.xrPose().pp.x;
    if (what === 'view') return HOST.cur.peek('orbit.cur[0]');
    if (what.startsWith('ring:')) { const o = HOST.collab.overlay().rings.get(what.slice(5)); return o ? o.g.position.x : null; }
    const o = HOST.collab.overlay().people.get(what.slice(5));
    return o && o.e ? o.e.p.x : null;
  };
  while (performance.now() - t0 < ms) {
    X.step();
    const S = HOST.collab.smooth();
    out.push([S.RT.at, HOST.collab.now() - (performance.now() - S.RT.at), S.RT.t, get()]);
    await new Promise(r => setTimeout(r, 16));
  }
  return out;
}, [ms, what]);
// frames on until the render time is past relay time T (at most ms)
const drawnPast = (page, T, ms) => until(page, T => { window.__xr.step(); return HOST.collab.smooth().RT.t > T; }, T, ms || 10000);
// how steadily a recording follows a writer whose value went x0 + rate * (s since t0) until its last held sample: the frames
// whose render time falls between 0.5 s in and that sample. Returns the frames, the share within 35 % of the writer's speed,
// the frames without motion, the median lag behind the writer (ms) and the speeds' 5th, 50th and 95th percentile (of rate)
function steadiness(rec, rate, t0, x0, lastHeld) {
  const win = rec.filter(f => f[2] >= t0 + 500 && f[2] <= lastHeld - 20);
  let ok = 0, still = 0, n = 0;
  const speeds = [];
  for (let i = 1; i < win.length; i++) {
    const dt = (win[i][0] - win[i - 1][0]) / 1000, dx = win[i][3] - win[i - 1][3];
    if (dt <= 0) continue;
    n++;
    if (Math.abs(dx) < 1e-6) still++;
    speeds.push(dx / dt / rate);
    if (Math.abs(dx / dt / rate - 1) <= 0.35) ok++;
  }
  const lags = win.map(f => f[1] - (t0 + (f[3] - x0) / rate * 1000));
  const med = a => { const b = a.slice().sort((p, q) => p - q); return b.length ? b[b.length >> 1] : NaN; };
  const sp = speeds.slice().sort((p, q) => p - q), pct = k => (sp.length ? sp[Math.min(sp.length - 1, Math.floor(k * sp.length))] : NaN);
  return { frames: n, share: n ? ok / n : 0, still, lag: med(lags), spread: [pct(0.05), med(speeds), pct(0.95)].map(v => +v.toFixed(2)) };
}
// an angle recorded in [-full/2, full/2] taken round to the turn nearest where the writer had it at the frame's render time
// (a frame after a stall can be more than half a turn on)
const turnNear = (rec, rate, t0, x0, end, full) => rec.map(f => {
  const want = x0 + rate * Math.min(Math.max(f[2] - t0, 0), end - t0) / 1000;
  return [f[0], f[1], f[2], f[3] + full * Math.round((want - f[3]) / full)];
});

async function smoothRound() {
  const K = 'qubits';
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  await A.evaluate(k => HOST.collab.add(k, { x: 0, z: 0, yaw: 0 }), K);
  await A.evaluate(() => HOST.collab.add('flock', { x: 3, z: 0, yaw: 0 }));   // (another station, carried by someone else)
  await until(A, () => HOST.collab.stations().length === 2 && !HOST.collab.internals().pending.size, null, 5000);
  const SS = await A.evaluate(() => HOST.collab.stations()), S = SS.find(s => s.story === K), S2 = SS.find(s => s.story === 'flock');
  const H = await open('#s=' + rc, { width: 320, height: 200 });
  await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 2, null, 20000);
  await ready(H, 'airports');
  const aId = await A.evaluate(() => HOST.collab.id);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  await H.evaluate(() => { HOST.room.sharedAlign(true); HOST.collab.dialog(false); });   // (a headset has no dialog open)
  await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  await frames(H, 300);
  const inS = await walk(H, S, K, 0, 150000);
  // (in explore mode: the view is shared there; the scene's place in both modes)
  await A.evaluate(id => HOST.collab.publish([['st.' + id + '.play', { mode: 'explore', t: 0, playing: false, at: Math.round(HOST.collab.now()) }]]), S.id);
  const expl = await until(H, () => { window.__xr.step(); return HOST.cur.peek('APP.mode') === 'explore' && !!HOST.cur.collab.view(); }, null, 15000);
  check('smooth: a pretend headset stands at a station in explore mode (a room of its own)', inS && expl, JSON.stringify({ inS, expl }));
  const W = writer(rc, 'spin' + Math.random().toString(36).slice(2, 7));
  await W.open;
  const hId = await H.evaluate(() => HOST.collab.id), DELAY = await H.evaluate(() => HOST.collab.smooth().SMOOTH.DELAY);
  const kPl = 'st.' + S.id + '.place', kV = 'st.' + S.id + '.view', W2 = Math.PI / 2;
  const mine = (from, to, k) => W.sets.filter(s => s.by === hId && s.at >= from && s.at <= to && s.batch.some(p => p[0] === k));
  const line = (what, st, more) => console.log(`      ${what}: ${st.frames} frames, ${(st.share * 100).toFixed(0)} % within 35 % of the writer's speed (5th, 50th, 95th percentile: ${st.spread.join(', ')} of it), ${st.still} without motion, ${st.lag.toFixed(0)} ms behind${more || ''}`);
  try {
    await frames(H, 600);
    // the scene turned steadily about the vertical, 90 degrees a second for 3 s, then let go
    const qAt = a => { const q = [0, Math.sin(a / 2), 0, Math.cos(a / 2)], k = q[3] < 0 ? -1 : 1; return q.map(c => Math.round(k * c * 10000) / 10000 + 0); };
    const recP = record(H, 4300, 'rot');
    await sleep(300);
    const sp = await drive((a, ts, h) => W.set(kPl, Object.assign({ x: 0, y: 0, z: 0, s: 1, q: qAt(a), story: K, ts }, h ? { h: 1 } : {})), 3000, s => s * W2);
    const r1 = await recP, a0 = r1[0][3];
    await drawnPast(H, sp.end + 30);
    const r1b = await record(H, 300, 'rot'), RR = turnNear(r1.concat(r1b), W2, sp.t0, a0, sp.end, 2 * Math.PI);
    const st1 = steadiness(RR, W2, sp.t0, a0, sp.held[sp.held.length - 1]);
    const endA = a0 + (sp.end - sp.t0) / 1000 * W2, fin = RR[RR.length - 1][3], over = Math.max(...RR.map(f => f[3])) - endA;
    // (landed at the frame whose render time reaches the let-go, not glided there: every frame from then on exactly there)
    const after1 = RR.filter(f => f[2] >= sp.end + 1), off1 = Math.max(...after1.map(f => Math.abs(f[3] - endA)));
    line('the scene\'s turn', st1, `; let go, ${((fin - endA) * 180 / Math.PI).toFixed(3)} degrees from where it was let go, ${(Math.max(0, over) * 180 / Math.PI).toFixed(3)} past it at most, ${(off1 * 180 / Math.PI).toFixed(3)} off at most in the ${after1.length} frames from the let-go's render time on`);
    check('smooth: a station\'s scene turned steadily by someone else turns steadily here (moving every frame, within 35 % of their speed in 85 % of frames, about DELAY behind) and lands where it was let go, no further, at the frame that reaches it',
      st1.frames >= 12 && st1.still === 0 && st1.share >= 0.85 && Math.abs(st1.lag - DELAY) <= 80 && Math.abs(fin - endA) < 0.003 && over < 0.003 && after1.length >= 2 && off1 < 0.003, JSON.stringify({ st1, endA, fin, over, off1, n: after1.length }));
    // someone else turns it for a second and lets go, and the headset grips it at once and lets go a moment later: it stays
    // where the headset left it (their samples dropped as the grip takes it, never put again once it is let go here)
    // (the headset's frames run on meanwhile, and it grips as soon as their let-go has come)
    // (its let-go, not the first turn's: the buffer that turn left, a let-go already, could start the grip before this
    // second turn had sent anything, and the case went untested while the check stayed green: so it waits for a let-go
    // stamped after this turn began, t1, and the check asks that the grip came after it)
    // (up to three tries: the grip must come while their samples are still being drawn, before the let-go has landed (DELAY
    // after it); a frame drawn in software can take longer than that, and then the case was not tried, so it is tried again)
    let rg = null, sr = null;
    for (let attempt = 0; attempt < 3 && !(rg && rg.had); attempt++) {
      const t1 = Date.now();
      const rgP = H.evaluate(async ([kPl, t1]) => {
        const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z), R = HOST.cur.peek('GL.rig');
        const at = p => X.aim(0, new THREE.Matrix4().compose(V(...p).applyMatrix4(R.matrixWorld), R.quaternion.clone(), V(1, 1, 1)));
        const grab = on => HOST.cur.peek(`(c => { if (${on}) c.hover = { kind: "globe", i: -1, point: c.o.clone() }; xrGrab(c, ${on}); })(XR.ctrls[0])`);
        const B = () => HOST.collab.smooth().BUF.get(kPl), w0 = performance.now();
        const ended = () => { const b = B(), l = b && b.s[b.s.length - 1]; return !!l && !l.h && l.ts > t1 && b.s.filter(q => q.ts > t1).length > 3; };
        while (!ended() && performance.now() - w0 < 8000) { X.step(); await new Promise(r => setTimeout(r, 4)); }
        const waited = ended();
        at([0.1, -0.2, -0.6]); X.step();
        const x0 = HOST.cur.xrPose().off.x, gripAt = Date.now();
        const had = HOST.collab.smooth().BUF.has(kPl);
        grab(true); X.step();
        const dropped = !HOST.collab.smooth().BUF.has(kPl);
        // (its frames back to back, without yielding: the page draws the story's own frames in software in between, which
        // can take a second, and the let-go must come well within their samples' second)
        const t0 = performance.now();
        for (let i = 1; i <= 10; i++) { at([0.1 + 0.03 * i, -0.2, -0.6]); X.step(); }
        grab(false); X.step();
        X.ctrl(0, null); X.step();
        return { x0, x1: HOST.cur.xrPose().off.x, had, dropped, ms: performance.now() - t0, gripAt, at: Date.now(), waited };
      }, [kPl, t1]);
      await sleep(200);
      sr = await drive((a, ts, h) => W.set(kPl, Object.assign({ x: 0, y: 0, z: 0, s: 1, q: qAt(a), story: K, ts }, h ? { h: 1 } : {})), 1000, s => s * W2);
      rg = await rgP;
    }
    const regrip = await record(H, 1500, 'x'), back = Math.max(...regrip.map(f => Math.abs(f[3] - rg.x1)));
    console.log(`      a grip right after someone else let go: gripped ${rg.gripAt - sr.end} ms after they let go, held ${rg.ms.toFixed(0)} ms, moved ${(rg.x1 - rg.x0).toFixed(3)} m, let go ${rg.at - sr.end} ms after them; then at most ${back.toFixed(4)} m from there in ${regrip.length} frames`);
    check('smooth: a grip here right after someone else let go drops their samples and stays where it is let go (never pulled back to theirs)',
      rg.waited && rg.gripAt >= sr.end && rg.had && rg.dropped && rg.x1 - rg.x0 > 0.2 && back < 0.005, JSON.stringify({ rg, back, end: sr.end }));
    // a sample written for another story (from before the station changed story) moves nothing: the relay refuses it
    const xNow = await H.evaluate(() => HOST.cur.xrPose().off.x);
    for (let i = 0; i < 4; i++) { W.set(kPl, { x: xNow + 1, y: 0, z: 0, s: 1, story: 'airports', ts: Date.now(), h: 1 }); await sleep(66); }
    await frames(H, 600);
    const xOther = await H.evaluate(() => HOST.cur.xrPose().off.x);
    check('smooth: a place written for another story moves nothing', Math.abs(xOther - xNow) < 0.001, JSON.stringify({ xNow, xOther }));
    // the station's panel moved steadily sideways (0.3 m/s) by someone else, then let go
    const recPn = record(H, 4300, 'panel');
    await sleep(300);
    const pp = await drive((x, ts, h) => W.set('st.' + S.id + '.panel', Object.assign({ x, y: 1.3, z: -0.7, yaw: 0, story: K, ts }, h ? { h: 1 } : {})), 3000, s => -0.3 + 0.3 * s);
    const rpn = await recPn;
    await drawnPast(H, pp.end + 30);
    const RP = rpn.concat(await record(H, 300, 'panel')), st4 = steadiness(RP, 0.3, pp.t0, -0.3, pp.held[pp.held.length - 1]);
    const pAfter = RP.filter(f => f[2] >= pp.end + 1), pOff = Math.max(...pAfter.map(f => Math.abs(f[3] - pp.last))), pOver = Math.max(...RP.map(f => f[3])) - pp.last;
    line('the panel', st4, `; lands ${pOff.toFixed(4)} m off at most in the ${pAfter.length} frames from the let-go on, ${Math.max(0, pOver).toFixed(4)} m past it at most`);
    check('smooth: the station\'s panel moved steadily by someone else moves steadily here (every frame, within 35 % in 85 % of frames, about DELAY behind) and lands where it was let go, no further',
      st4.frames >= 12 && st4.still === 0 && st4.share >= 0.85 && Math.abs(st4.lag - DELAY) <= 80 && pAfter.length >= 2 && pOff < 0.002 && pOver < 0.002, JSON.stringify({ st4, pOff, pOver, n: pAfter.length }));
    // another station carried by the grip (0.5 m/s) by someone else: its ring moves steadily here, and lands where it is put down
    const recSt = record(H, 4300, 'ring:' + S2.id);
    await sleep(300);
    const cs = await drive((x, ts, h) => W.set('st.' + S2.id, Object.assign({ story: 'flock', x, z: 0, yaw: 0, ts }, h ? { h: 1 } : {})), 3000, s => 3 + 0.5 * s);
    const rst = await recSt;
    await drawnPast(H, cs.end + 30);
    const RS = rst.concat(await record(H, 300, 'ring:' + S2.id)).filter(f => f[3] !== null), st5 = steadiness(RS, 0.5, cs.t0, 3, cs.held[cs.held.length - 1]);
    const sAfter = RS.filter(f => f[2] >= cs.end + 1), sOff = Math.max(...sAfter.map(f => Math.abs(f[3] - cs.last))), sOver = Math.max(...RS.map(f => f[3])) - cs.last;
    line('a station carried', st5, `; put down ${sOff.toFixed(4)} m off at most in the ${sAfter.length} frames from then on, ${Math.max(0, sOver).toFixed(4)} m past it at most`);
    check('smooth: a station carried by someone else moves steadily here (every frame, within 35 % in 85 % of frames, about DELAY behind) and lands where it is put down, no further',
      st5.frames >= 12 && st5.still === 0 && st5.share >= 0.85 && Math.abs(st5.lag - DELAY) <= 80 && sAfter.length >= 2 && sOff < 0.002 && sOver < 0.002, JSON.stringify({ st5, sOff, sOver, n: sAfter.length }));
    // a value with no ts (a write by hand, an older device): it glides in as before
    await A.evaluate(([k, s]) => HOST.collab.publish([[k, { x: 0.2, y: 0.1, z: -0.3, s: 0.5, story: s }]]), [kPl, K]);
    const rs = (await record(H, 1200, 'size')).map(f => f[3]);
    const between = rs.filter(v => v > 0.52 && v < 0.98).length, landed = await until(H, () => { window.__xr.step(); return HOST.cur.xrPose().s === 0.5; }, null, 8000);
    check('smooth: a place with no ts still glides in (sizes between, then exactly there)', between >= 3 && landed, JSON.stringify({ between, landed, last: rs[rs.length - 1] }));
    // the explore view turned steadily (90 degrees a second, its first component: the scene's turn), then let go; the
    // headset follows and writes nothing meanwhile
    const base = await H.evaluate(() => HOST.cur.collab.view()), norm = d => { const r = Math.round(d * 10) / 10; return Math.round((((r + 180) % 360 + 360) % 360 - 180) * 10) / 10; };
    const vAt = s => base.map((c, k) => (k ? c : norm(c + 90 * s)));
    const rvP = record(H, 4300, 'view'), vFrom = Date.now();
    await sleep(300);
    const sv = await drive((v, ts, h) => W.set(kV, Object.assign({ v, story: K, ts }, h ? { h: 1 } : {})), 3000, vAt);
    const rv = await rvP, v0 = rv[0][3];
    await drawnPast(H, sv.end + 30);
    await frames(H, 1200);
    const RV = turnNear(rv, 90, sv.t0, v0, sv.end, 360), st2 = steadiness(RV, 90, sv.t0, v0, sv.held[sv.held.length - 1]);
    const vEnd = await H.evaluate(() => HOST.cur.collab.view()), wroteV = mine(vFrom, Date.now(), kV).length;
    const vOver = Math.max(...RV.map(f => f[3])) - (v0 + 90 * (sv.end - sv.t0) / 1000);
    line('the explore view', st2, `; ends ${JSON.stringify(vEnd)} (let go at ${JSON.stringify(sv.last)}), ${wroteV} writes from the headset`);
    check('smooth: the explore view turned by someone else turns steadily here (every frame, within 35 % in 85 % of frames, about DELAY behind), ends exactly where it was let go, and the headset writes nothing meanwhile',
      st2.frames >= 12 && st2.still === 0 && st2.share >= 0.85 && Math.abs(st2.lag - DELAY) <= 80 && JSON.stringify(vEnd) === JSON.stringify(sv.last) && vOver < 0.15 && !wroteV, JSON.stringify({ st2, vEnd, last: sv.last, vOver, wroteV }));
    // a view with no ts (a write by hand, an older device): the story's own glide (its short glide started, not put there
    // at once; the pretend headset's page draws the story's own frames only now and then, so the glide is seen starting
    // rather than sampled), then exactly there, and nothing written back
    const vTo = vEnd.map((c, k) => (k ? c : norm(c + 60))), nFrom = Date.now();
    await A.evaluate(([k, v, s]) => HOST.collab.publish([[k, { v, story: s }]]), [kV, vTo, K]);
    const vGlide = await until(H, () => { window.__xr.step(); return !!HOST.cur.peek('orbit.to && orbit.fast'); }, null, 5000);
    const vLanded = await until(H, to => { window.__xr.step(); return JSON.stringify(HOST.cur.collab.view()) === JSON.stringify(to); }, vTo, 8000);
    await frames(H, 600);
    const wroteN = mine(nFrom, Date.now(), kV).length;
    check('smooth: a view with no ts still glides in (the story\'s glide, then exactly there) and the headset writes nothing back',
      vGlide && vLanded && !wroteN, JSON.stringify({ vGlide, vLanded, wroteN, vEnd, vTo }));
    // a person's head moving at 0.5 m/s (presence, 15 a second with ts), at this circle
    const hx = s => -1 + 0.5 * s, hp = (x, ts) => W.fx('p.' + W.id, { st: S.id, head: [S.x + x, 1.6, S.z - 1.2, 0, 0, 0, 1], hands: [], ts });
    const rhP = record(H, 4300, 'head:' + W.id);
    await sleep(300);
    const sh = await drive((x, ts) => hp(x, ts), 3000, hx);
    const rh = (await rhP).filter(f => f[3] !== null).map(f => [f[0], f[1], f[2], f[3] - S.x]);
    const st3 = steadiness(rh, 0.5, sh.t0, -1, sh.held[sh.held.length - 1]);
    line('a person\'s head', st3);
    check('smooth: a person\'s head moving at 0.5 m/s is drawn moving steadily (every frame, within 35 % in 85 % of frames, about DELAY behind)',
      st3.frames >= 12 && st3.still === 0 && st3.share >= 0.85 && Math.abs(st3.lag - DELAY) <= 80, JSON.stringify(st3));
    // a grip held on the scene here, the hand moving all the while: at most 16 place values in any second (one every 66 ms
    // at most), each with ts and h, and the last (let go) without h
    const gFrom = Date.now();
    const gr = await H.evaluate(async () => {
      const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z), R = HOST.cur.peek('GL.rig');
      const at = p => X.aim(0, new THREE.Matrix4().compose(V(...p).applyMatrix4(R.matrixWorld), R.quaternion.clone(), V(1, 1, 1)));
      const grab = on => HOST.cur.peek(`(c => { if (${on}) c.hover = { kind: "globe", i: -1, point: c.o.clone() }; xrGrab(c, ${on}); })(XR.ctrls[0])`);
      at([0.1, -0.2, -0.6]); X.step(); X.step();
      grab(true);
      const t0 = performance.now();
      let n = 0;
      // (2 s and at least 150 frames, at most 10 s: a machine busy with other pages stalls now and then)
      while ((performance.now() - t0 < 2000 || n < 150) && performance.now() - t0 < 10000) {
        const s = (performance.now() - t0) / 1000;
        at([0.1 + 0.25 * Math.sin(s * 3), -0.2, -0.6]); X.step(); n++;
        await new Promise(r => setTimeout(r, 4));
      }
      const held = HOST.cur.xrPose().held;
      grab(false); X.step(); X.step();
      X.ctrl(0, null); X.step();
      return { ms: performance.now() - t0, held, frames: n };
    });
    await sleep(500);
    const gw = mine(gFrom, Date.now(), kPl).map(s => s.batch.find(p => p[0] === kPl)[1]), hw = gw.filter(v => v.h === 1);
    // (the most in any second, and the closest two: a page that stalls in software writes fewer, never more)
    const hts = hw.map(v => v.ts), most = Math.max(0, ...hts.map(a => hts.filter(b => b >= a && b < a + 1000).length)), lastG = gw[gw.length - 1];
    const gap = Math.min(...hts.slice(1).map((b, i) => b - hts[i]));
    console.log(`      a held grip: ${hw.length} held writes in ${(gr.ms / 1000).toFixed(2)} s over ${gr.frames} frames, at most ${most} in any second, ${gap} ms apart at the closest; ${gw.length - hw.length} without h`);
    check('smooth: a grip held on the scene writes at most 16 place values a second, each with ts and h: 1, and the one on letting go without h',
      /globe/.test(gr.held) && hw.length >= 10 && most <= 16 && gap >= 60 && gw.every(v => Number.isFinite(v.ts)) && !!lastG && !lastG.h, JSON.stringify({ gr, n: gw.length, held: hw.length, most, gap, lastG }));
    // (v270, T-13: the sticks on a carried scene, plan-slice2.md 3.8) Free moving on: the push stick's left and right spin it
    // while carried, the trigger held its up sizes it, and the station's place carries both to the room (q and s, as the hand's
    // own turn and both grips' size always went). Free moving off: the spin is a pure yaw, sent in q (x and z exactly 0) and
    // taken back through roomQ: once let go the room's own value glides in, and the yaw stays (a refused q would ease it back to
    // none); a yaw another device writes arrives, a tilted q does not. A station reached later takes its place from the same
    // roomPlace (shared.js's placeSync), so that is not walked again here (a story reloaded in software). FORMAT unchanged
    const tf = Date.now(), free0 = await H.evaluate(() => HOST.xr.free());
    const stk = async free => H.evaluate(async free => {
      const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z), R = HOST.cur.peek('GL.rig'), P = HOST.cur.peek;
      const at = p => X.aim(0, new THREE.Matrix4().compose(V(...p).applyMatrix4(R.matrixWorld), R.quaternion.clone(), V(1, 1, 1)));
      const grab = on => P(`(c => { if (${on}) c.hover = { kind: "globe", i: -1, point: c.o.clone() }; xrGrab(c, ${on}); })(XR.ctrls[0])`);
      const wait = async n => { for (let i = 0; i < n; i++) { X.step(); await new Promise(r => setTimeout(r, 4)); } };
      HOST.xr.setFree(free); await wait(20);
      at([0.1, -0.2, -0.6]); X.step();
      const src = X.session.inputSources[0];   // (the right controller, X.aim's: a gamepad of its own now)
      src.gamepad = { axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [] };
      const pad = src.gamepad, run = async (x, y, trig, n) => { pad.axes[2] = x; pad.axes[3] = y; pad.buttons[0].pressed = trig; await wait(n); pad.axes[2] = pad.axes[3] = 0; pad.buttons[0].pressed = false; X.step(); };
      const ang = q => 2 * Math.acos(Math.min(1, Math.abs(q.w)));
      grab(true); X.step();
      const r0 = P('XR.rot.clone()'), s0 = P('XR.size');
      await run(0.8, 0, false, 60);
      const r1 = P('XR.rot.clone()'), spun = ang(r1.clone().multiply(r0.clone().invert()));
      if (free) await run(0, -1, true, 30);   // (the trigger held: the push stick sizes it)
      const size = P('XR.size'), rot = P('XR.rot.toArray()');
      grab(false); X.step();
      await wait(150);   // (its last write out, the quiet after it, then the room's own value glides in)
      const after = P('XR.rot.clone()');
      src.gamepad = null; X.ctrl(0, null); X.step();
      return { free: HOST.xr.free(), r0: r0.toArray(), spun, s0, size, rot, kept: ang(after.clone().multiply(r1.clone().invert())), after: after.toArray() };
    }, free);
    const lastPl = () => { const w = mine(tf, Date.now(), kPl).map(s => s.batch.find(p => p[0] === kPl)[1]); return w[w.length - 1] || null; };
    // (the angle between two turns, each made unit length first: a q sent is rounded to 4 decimals, a hair off unit length)
    const qa = (q, r) => { const U = x => { const n = Math.hypot(...x); return x.map(c => c / n); }, a = U(q), b = U(r); return 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))); };
    const on = await stk(true);
    await sleep(500);
    const wOn = lastPl();
    check('smooth: sticks on a carried scene (Free moving on): the spin and the size by the sticks reach the room in the station\'s place (q, s)',
      on.free && on.spun > 0.5 && on.size / on.s0 > 1.15 && !!wOn && !wOn.h && Array.isArray(wOn.q) && qa(wOn.q, on.rot) < 0.002 && Math.abs(wOn.s - on.size) < 0.002 && on.kept < 0.002, JSON.stringify({ on, wOn }));
    const off = await stk(false);
    await sleep(500);
    const wOff = lastPl();
    check('smooth: sticks on a carried scene (Free moving off): the spin a pure yaw in the station\'s q, kept once the room\'s own value has glided back in (roomQ takes it)',
      !off.free && off.spun > 0.5 && Math.abs(off.rot[0]) < 1e-9 && Math.abs(off.rot[2]) < 1e-9 && !!wOff && Array.isArray(wOff.q) && wOff.q[0] === 0 && wOff.q[2] === 0 && qa(wOff.q, off.rot) < 0.002 && off.kept < 0.002 && Math.abs(off.after[0]) < 1e-9 && Math.abs(off.after[2]) < 1e-9,
      JSON.stringify({ off, wOff }));
    // another device's place with Free moving off: a pure yaw arrives, a tilted turn does not (none: it faces you)
    const xyz = await H.evaluate(() => { const p = HOST.cur.xrPose(); return [p.off.x, p.off.y, p.off.z, p.s]; });
    const put = q => W.set(kPl, { x: xyz[0], y: xyz[1], z: xyz[2], s: xyz[3], q, story: K, ts: Date.now() });
    const rotNow = () => H.evaluate(() => HOST.cur.peek('XR.rot.toArray()'));
    put([0, Math.sin(0.15), 0, Math.cos(0.15)]);
    const yawIn = await until(H, () => { window.__xr.step(); const r = HOST.cur.peek('XR.rot'); return Math.abs(2 * Math.acos(Math.min(1, Math.abs(r.w))) - 0.3) < 0.003 && Math.abs(r.x) < 1e-9 && Math.abs(r.z) < 1e-9; }, null, 8000);
    const rYaw = await rotNow();
    put([Math.sin(0.15), 0, 0, Math.cos(0.15)]);
    const tiltOut = await until(H, () => { window.__xr.step(); const r = HOST.cur.peek('XR.rot'); return Math.abs(r.w) > 0.99999 && Math.abs(r.x) < 1e-9; }, null, 8000);
    const rTilt = await rotNow(), fmtNow = await H.evaluate(() => HOST.collab.format);
    check(`smooth: Free moving off, another device's pure yaw in a station's place arrives here, a tilted turn does not; the rooms' format unchanged (shared.js's own, ${FORMAT})`,
      yawIn && tiltOut && fmtNow === FORMAT, JSON.stringify({ yawIn, rYaw, tiltOut, rTilt, fmtNow }));
    await H.evaluate(f => HOST.xr.setFree(f), free0);
  } finally {
    W.close();
    await H.evaluate(() => window.__xr.end()).catch(() => {});
    for (const p of [A, H]) await p.context().close();
  }
}
// --------------------------------- others' moves drawn smoothly (a room of its own) --
def('smoothRound', { flag: 'smooth', about: 'only others\' moves drawn smoothly: smoothRound, in a room of its own (main)', main: true, stories: false }, () => smoothRound());
