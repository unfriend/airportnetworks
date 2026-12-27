// First visits, a frame at a time as a headset draws them, on a processor four times slower than this machine's: which steps of our own work are long, by name. A number of a headset itself is read there (WINGS.slow).
//   node packages/inside/src/test-ride.mjs [--to "w.nose.virus,w.liver@-4"] [--slow 4] [--page] [--all]
import { args } from '../../../tools/lib/args.mjs';
import { start } from '../../../tools/story/page.mjs';
const { values: V } = args({ tool: 'packages/inside/src/test-ride.mjs', usage: ['node packages/inside/src/test-ride.mjs [--to "<end[@lw],..>"] [--slow <n>]'], about: 'What is long in our own work on a ride of Inside us.', flags: {
  to: { type: 'string', value: '<end[@lw],..>', default: 'w.nose.virus,w.liver,w.heart', help: 'where to, one after another, each from the hall' }, slow: { type: 'number', over: 0, value: '<n>', default: 4, help: 'the processor so many times slower' }, page: { type: 'boolean', help: 'as on a page, not in a headset' }, all: { type: 'boolean', help: 'more of the list' }, pace: { type: 'string', value: '<calm|normal|quick>', default: 'normal', help: 'how fast' },
} });
const app = await start(), pg = await app.page('inside', { w: 200, h: 200, scale: 1, bare: true, lens: 0, headset: V.page ? '' : 'vr' }); if (pg.dead) { console.log(pg.errors.join('\n')); await app.end(); process.exit(1); }
await pg.put('__m', pace => {
  /* global APP, BODY, HAND, WINGS, STALLS, SEND, TREE, bodyStand, bodyGo */
  HOST.swap = () => {}; if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; HAND.speed = pace; STALLS.all = []; bodyStand('hall', TREE.home);
  return { go(e, l) { STALLS.all.length = 0; STALLS.clear(); bodyGo(e, l === null ? TREE.rail(e).bottom : l); }, home() { bodyStand('hall', TREE.home); },
    async run(ms) { const t = performance.now(); let n = 0; while (performance.now() - t < ms) { window.__k.draw(null, .011); n++; await new Promise(r => setTimeout(r, 0)); if (!HAND.riding && HAND.left < 1e-3 && !BODY.next && !(WINGS.plan && WINGS.plan.w)) return [n, 1, HAND.lw]; } return [n, 0, HAND.lw]; },
    told() { const by = new Map(); for (const [d, k] of STALLS.all) { const o = by.get(k) || [0, 0, 0]; o[0]++; o[1] += d; o[2] = Math.max(o[2], d); by.set(k, o); } return { by: [...by].sort((a, b) => b[1][2] - a[1][2]), slow: WINGS.slow }; } };
}, V.pace);
const c = await pg.p.context().newCDPSession(pg.p); await pg.p.evaluate(() => window.__m.run(3000)); await c.send('Emulation.setCPUThrottlingRate', { rate: V.slow });
for (const q of V.to.split(',')) {
  const [e, l] = q.split('@'); await pg.p.evaluate(() => { window.__m.home(); return window.__m.run(1500); }); await pg.p.evaluate(([e, l]) => window.__m.go(e, l === undefined ? null : +l), [e, l]);
  const t0 = Date.now(); let n = 0, at = 0; for (;;) { const r = await pg.p.evaluate(() => window.__m.run(4000)); n += r[0]; at = r[2]; if (r[1] || Date.now() - t0 > 150000) break; }
  const T = await pg.p.evaluate(() => window.__m.told()); console.log(`== ${q}: ${n} frames, at ${at.toFixed(2)}, ${((Date.now() - t0) / 1000).toFixed(0)} s; each step: times, ms together, the longest`);
  for (const [k, [m, s, x]] of T.by.slice(0, V.all ? 60 : 24)) console.log(`  ${String(m).padStart(5)} ${s.toFixed(0).padStart(6)} ${x.toFixed(0).padStart(5)}  ${k}`);
  for (const k in T.slow) for (const r of T.slow[k].slice(0, V.all ? 10 : 4)) console.log(`   ${k} ${r.lw}: ${r.ms} ms (script ${r.js}): ${r.ran}${r.out ? ' | ' + r.out : ''}`);
}
await app.end(); if (pg.errors.length) console.log('THE PAGE SAID\n' + pg.errors.join('\n').slice(0, 3000)); process.exit(pg.errors.length ? 1 : 0);
