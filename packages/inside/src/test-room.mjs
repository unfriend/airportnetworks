// Inside us in a shared room: a relay of its own, two pages A and B at one station, a third (C) that comes later. What one does the other sees, nothing is thrown back by its own echo, the newcomer is there at
// once, and the story's state() and apply() agree. Pages only, in software graphics, the scene itself not painted (the room's part needs no picture): two headsets, voices and real latency it cannot show.
//   node packages/inside/src/test-room.mjs [--trace]
import { args } from '../../../tools/lib/args.mjs';
import { base, peek, relayOff, relayOn, setPort, until } from '../../../tools/collab/head.mjs';
import { launch, setTestPage } from '../../../tools/lib/browser.mjs';
const { values: V } = args({ tool: 'packages/inside/src/test-room.mjs', usage: ['node packages/inside/src/test-room.mjs [--trace]'], about: 'Inside us in a shared room: three pages and a relay of their own.', flags: { trace: { type: 'boolean', help: 'say what each page stands at after every part' } } });
let bad = 0; const errors = [], t0 = Date.now(), ok = (c, t, more) => { if (!c) bad++; console.log((c ? '  ok    ' : '  FAIL  ') + t + (!c && more !== undefined ? ': ' + (typeof more === 'string' ? more : JSON.stringify(more)) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms)), part = s => console.log(`-- ${s} (${Math.round((Date.now() - t0) / 1000)} s)`);
const relay = await relayOn(['--static', '.', '--quiet']); setPort(relay.port);
const browser = await launch('rooms');
async function open(name, hash) {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 320 } }); await setTestPage(ctx);
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(name + ': ' + (e.stack || e.message))); p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(name + ': ' + m.text()); });
  await p.goto(base() + 'index.html' + hash, { timeout: 120000 }); await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 120000, polling: 100 }); return p;
}
// (the story is open and follows the room; then the scene is no longer painted, so that three pages run as fast as one; and a sample of where each stands, 20 times a second)
async function inStory(p, ms = 150000) {
  const there = await until(p, () => HOST.curKey === 'inside' && HOST.cur && HOST.cur.peek('typeof HAND !== "undefined" && typeof X !== "undefined"') && HOST.collab.internals().ready, null, ms);
  if (there) await peek(p, `(() => { const r = GL.renderer, raw = r.render; r.render = function (s, c) { if (s !== GL.scene) return raw.apply(this, arguments); s.updateMatrixWorld(); c.updateMatrixWorld(); };
    window.__tr = []; setInterval(() => window.__tr.push([HAND.lw, HAND.goal, X.lw, HAND.end, BODY.dark]), 50); HAND.speed = 'quick'; })()`);
  return there;
}
const at = p => peek(p, '({ mode: APP.mode, end: HAND.end, lw: HAND.lw, goal: HAND.goal, ride: HAND.riding, next: BODY.next, dark: BODY.dark, x: collabState() })');
const state = p => peek(p, 'JSON.stringify(collabState())');
const cut = p => p.evaluate(() => window.__tr.splice(0));
// (both at rest, at one place, and saying the same)
async function same(a, b, ms = 40000) {
  const end = Date.now() + ms; let A, B, still = 0;
  while (Date.now() < end) {
    await sleep(250); A = await at(a); B = await at(b);
    const rest = q => !q.ride && !q.next && q.dark < .02 && Math.abs(q.goal - q.lw) < .01;
    still = rest(A) && rest(B) && JSON.stringify(A.x) === JSON.stringify(B.x) && A.end === B.end && Math.abs(A.lw - B.lw) < .01 ? still + 1 : 0; if (still >= 3) return { yes: true, A, B };
  }
  return { yes: false, A, B };
}
const told = r => JSON.stringify({ A: [r.A.end, +r.A.lw.toFixed(3), r.A.x], B: [r.B.end, +r.B.lw.toFixed(3), r.B.x] });
// (lw as sampled: how far it went back against the way it was going, tenfolds)
const back = (L, dir) => { let worst = 0, far = L.length ? L[0] : 0; for (const x of L) { far = dir < 0 ? Math.min(far, x) : Math.max(far, x); worst = Math.max(worst, dir < 0 ? x - far : far - x); } return worst; };
const wheel = (p, dy) => peek(p, `GL.canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: ${dy}, clientX: innerWidth / 2, clientY: innerHeight / 2, bubbles: true, cancelable: true }))`);

try {
  part('two pages');
  const A = await open('A', '#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 20000);
  const code = await A.evaluate(() => HOST.collab.code), sid = await A.evaluate(() => HOST.collab.add('inside', { x: 0, z: -2, yaw: 0 }));
  const B = await open('B', '#s=' + code);
  await until(B, id => HOST.collab.status === 'open' && !!HOST.collab.station(id), sid, 30000);
  for (const p of [A, B]) await p.evaluate(i => HOST.collab.follow(i), sid);
  const inA = await inStory(A), inB = await inStory(B); ok(inA && inB, 'both open the story at the station');
  if (!inA || !inB) throw new Error('the story did not open');
  await peek(A, 'APP.enterExplore()'); ok(await until(B, () => HOST.cur.peek('APP.mode') === 'explore', null, 20000), 'explore on one is explore on the other');
  let r = await same(A, B); ok(r.yes, 'both stand in the hall and say the same', told(r));

  part('A presses Liver'); await cut(B);
  await peek(A, "goPress('liver')"); r = await same(A, B, 90000);
  ok(r.yes && r.B.end === 'w.liver' && r.A.end === 'w.liver', 'B ends at the liver, at the same lw', told(r));
  let tr = await cut(B); ok(back(tr.map(s => s[0]), -1) < .02, 'B rides in without a jump back', back(tr.map(s => s[0]), -1));
  ok(await peek(B, "!WINGS.failed('liver') && !WINGS.busy(HAND.end, HAND.lw)"), "B's liver files are there");

  part('what is switched on');
  const change = async (name, doit, sees) => { await peek(A, doit); const got = await until(B, s => HOST.cur.peek(s), sees, 20000); r = await same(A, B, 60000); ok(got && r.yes, name, told(r)); };
  await change('glass is glass at B', "bodyGo('hall', TREE.home); bodyLook('glass')", "X.look === 'glass' && HAND.end === 'hall'");
  await change('opened', "bodyLook('open')", "X.look === 'open'");
  await change('closed again', "bodyLook('closed')", "X.look === 'closed'");
  await change('the network on', 'bodyNet(true)', 'X.net === true && BODY.net > .2');
  await change('a chosen dot', "netPress('body:liver')", "X.sel === 'body:liver'");
  await change('the man', "bodyWho('m')", "X.who === 'm'");
  await change('the woman', "bodyWho('w')", "X.who === 'w'");
  await change('the network off', 'bodyNet(false)', "X.net === false && X.sel === ''");

  part('by hand'); await peek(A, "bodyGo('w.liver', restOf('liver'))"); r = await same(A, B, 90000); ok(r.yes, 'back at the liver', told(r));
  for (const [from, to, name] of [[A, B, 'A'], [B, A, 'B']]) {
    await cut(from); await cut(to); const before = (await at(from)).goal;
    for (let i = 0; i < 8; i++) { await wheel(from, -60); await sleep(130); }
    r = await same(A, B, 60000); const F = await cut(from), T2 = await cut(to), bf = back(F.map(s => s[0]), -1), bt = back(T2.map(s => s[0]), -1);
    ok(r.yes && r.A.lw < before - .15, name + ' zooms in with the wheel: both end there', told(r)); ok(bf < .02, name + ' is never thrown back by its own echo', bf); ok(bt < .05, 'the other follows without going back', bt);
  }
  part('a turn by hand');
  await peek(A, 'HAND.turn(20, 0)'); r = await same(A, B, 30000); const az = p => peek(p, 'HAND.user.azT');
  ok(r.yes && Math.abs(await az(A) - await az(B)) < 1.5 && Math.abs(await az(A)) > 10, 'B looks from the same side', [await az(A), await az(B), r.A.x.tw, r.B.x.tw]);
  part('two hands at once'); await cut(A); await cut(B);
  for (let i = 0; i < 8; i++) { await Promise.all([wheel(A, -60), wheel(B, 60)]); await sleep(130); }
  r = await same(A, B, 60000); ok(r.yes, 'both end in one common place', told(r));
  await cut(A); await cut(B); await sleep(2500);
  for (const [p, n] of [[A, 'A'], [B, 'B']]) { const L = (await cut(p)).map(s => s[2]); ok(L.length > 3 && Math.max(...L) - Math.min(...L) < .002, n + ' stays there: no ping-pong', [Math.min(...L), Math.max(...L)]); }

  part('a third comes, A deep in the brain');
  await peek(A, "bodySkip('w.brain', -6.4)"); r = await same(A, B, 90000); ok(r.yes && r.A.end.startsWith('w.brain') && Math.abs(r.A.lw + 6.4) < .02, 'A is there, and B with it', told(r));
  await cut(A); await cut(B);
  const C = await open('C', '#s=' + code); await until(C, id => HOST.collab.status === 'open' && !!HOST.collab.station(id), sid, 30000); await C.evaluate(i => HOST.collab.follow(i), sid);
  ok(await inStory(C), 'C opens the story'); r = await same(A, C, 90000); ok(r.yes, 'C stands where A stands', told(r));
  tr = await cut(C); const mid = tr.filter(s => s[0] < -.3 && s[0] > -6.3);
  ok(!mid.length, 'at once, not by a ride through everything', `${mid.length} samples on the way, ${mid.slice(0, 6).map(s => s[0].toFixed(2)).join(' ')}`);
  for (const [p, n] of [[A, 'A'], [B, 'B']]) { const L = (await cut(p)).map(s => s[0]); ok(L.every(x => Math.abs(x + 6.4) < .02), n + ' is not moved by the newcomer', [Math.min(...L), Math.max(...L)]); }

  part('out to the Earth and Start again');
  await peek(A, "bodySkip('hall', TREE.TOP)"); r = await same(A, B, 90000); ok(r.yes && r.B.lw > 5, 'B goes out to the Earth with A', told(r));
  await A.evaluate(() => document.getElementById('btnMode').click());
  ok(await until(B, () => HOST.cur.peek('APP.mode') === 'story', null, 15000), "Start again on one is the story from the start on the other");
  for (const [p, n] of [[A, 'A'], [B, 'B']]) ok(await until(p, () => HOST.cur.peek("HAND.end === 'hall' && Math.abs(HAND.lw - TREE.home) < .05 && !BODY.next && BODY.dark < .02 && !BODY.veil.visible"), null, 30000), n + ' is back in the hall, nothing dark', await at(p));
  await peek(A, 'APP.enterExplore()'); r = await same(A, B, 40000); ok(r.yes && r.B.mode === 'explore' && r.B.end === 'hall', 'explore again, the same', told(r));

  part('state() and apply()');
  // (on the newcomer, which from here on is in no room)
  await C.evaluate(() => HOST.collab.leave());
  const PLACES = [['hall', null], ['hall', 1.9], ['w.liver', -3], ['w.nose.virus', -7.1], ['w.brain', -6.4], ['w.heart', -4], ['m.lungs', null], ['m.kidneys', null]];
  // (each time put back in the hall first, as a newcomer: the value from the room then stands one there, without the ride)
  const fresh = "bodyStand('hall', TREE.home); X.at = 'hall'; X.lw = TREE.home; BODY.put = false; BODY.age = 0", rest = () => until(C, () => HOST.cur.peek('!BODY.next && BODY.dark < .02 && !HAND.riding && Math.abs(HAND.goal - HAND.lw) < .01'), null, 60000);
  for (const [end, lw] of PLACES) {
    const s = await peek(C, `(() => { const [e, l] = ${JSON.stringify([end, lw])}, o = endOf(e)[1], v = l === null ? (o ? restOf(o) : TREE.home) : l; ${fresh}; collabApply({ ...collabState(), at: e, lw: v, who: e[0] === 'm' ? 'm' : 'w', tw: 0, tm: 0 }); return JSON.stringify(collabState()); })()`);
    await rest(); await sleep(150);
    const s2 = await peek(C, `(() => { ${fresh}; collabApply(${s}); return JSON.stringify(collabState()); })()`); await sleep(150); await rest(); await sleep(300);
    const s3 = await state(C), W = JSON.parse(s);
    ok(s2 === s && s3 === s && W.at === end, `apply(state()) gives state() again at ${end} ${W.lw}`, `${s} / ${s2} / ${s3}`);
  }
  const was = await state(C);
  const broke = await peek(C, `(() => { const s = collabState(), out = []; for (const [n, v] of [['lw NaN', { lw: NaN }], ['lw 1e9', { lw: 1e9 }], ['lw -1e9', { lw: -1e9 }], ['an end that does not exist', { at: 'w.toes' }], ['look 7', { look: 7 }], ['who x', { who: 'x' }], ['net 1', { net: 1 }], ['sel 3', { sel: 3 }], ['tw 1e9', { tw: 1e9, tm: 1e9 }], ['an unknown field', { zoom: 'quick', sheet: 'options' }]]) { collabApply({ ...s, ...v }); if (JSON.stringify(collabState()) !== ${JSON.stringify(was)}) out.push(n + ' -> ' + JSON.stringify(collabState())); collabApply(s); } for (const v of [null, 3, 'x', {}, { v: COLLAB_V + 1, look: 'glass' }]) collabApply(v); if (JSON.stringify(collabState()) !== ${JSON.stringify(was)}) out.push('not a state -> ' + JSON.stringify(collabState())); return out; })()`);
  ok(!broke.length, 'unknown and broken fields are ignored', broke);
  const dev = await peek(C, "(() => { HAND.speed = 'calm'; BODY.sheet = 'options'; BODY.knows = true; SEAT.z = 1.7; paneled(); return JSON.stringify(collabState()); })()");
  ok(dev === was && Object.keys(JSON.parse(dev)).sort().join() === 'at,look,lw,net,sel,tm,tw,v,who', 'nothing per device is in state()', dev);
} catch (e) { bad++; console.log('  FAIL  the run stopped: ' + (e.stack || e.message)); }
ok(!errors.length, 'no page error on any of the three', errors.join('\n').slice(0, 1500));
await browser.close(); await relayOff(relay);
console.log(bad ? `test-room: ${bad} not right (${Math.round((Date.now() - t0) / 1000)} s)` : `test-room: ok (${Math.round((Date.now() - t0) / 1000)} s)`); process.exit(bad ? 1 : 0);
