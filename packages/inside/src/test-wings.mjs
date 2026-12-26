// Every wing, there, away and back, twice, in one page and in little room: what stands at each place really stands there, whatever was let go before, and nothing of a wing let go is left behind.
//   node packages/inside/src/test-wings.mjs [--headset] [--big 100] [--only nose,heart] [--log <file>]      (some minutes; prints how long our work took by level with --long)
import fs from 'node:fs';
import { args } from '../../../tools/lib/args.mjs';
import { start } from '../../../tools/story/page.mjs';
const { values: V } = args({ tool: 'packages/inside/src/test-wings.mjs', usage: ['node packages/inside/src/test-wings.mjs [--headset] [--big <MB>] [--only <wing,..>]'], about: 'Every wing of Inside us there, away and back, twice.', flags: {
  headset: { type: 'boolean', help: 'as in a headset' }, big: { type: 'number', over: 0, value: '<MB>', default: 100, help: 'the room all wings may take' }, only: { type: 'string', value: '<wing,..>', help: 'these alone' }, log: { type: 'string', value: '<file>', help: 'each line there too, as it comes' },
  long: { type: 'boolean', help: 'what the work was spent on' }, at: { type: 'string', value: '<end@lw,..>', help: 'these places instead, one after another' }, limit: { type: 'number', over: 0, value: '<s>', default: 90, help: 'how long a place may take' },
} });
const T0 = Date.now(), say = t => { t = `${((Date.now() - T0) / 1000).toFixed(0).padStart(4)} s  ${t}`; console.log(t); if (V.log) fs.appendFileSync(V.log, t + '\n'); }; let bad = 0; const ok = (c, t) => { if (!c) bad++; say((c ? 'ok  ' : 'NO  ') + t); };
const app = await start(), pg = await app.page('inside', { w: 160, h: 100, scale: 1, bare: true, lens: 0, headset: V.headset ? 'vr' : '' }); if (pg.dead) { console.log(pg.errors.join('\n')); await app.end(); process.exit(1); }
await pg.put('__m', big => {
  /* global APP, BODY, HAND, WINGS, WING_LIST, WAYS, SEND, GL, bodyStand, TREE */
  if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; BODY.test = true; WINGS.BIG.page = WINGS.BIG.xr = big; WINGS.log = [];
  return {
    // where each wing shows its first level and its last
    places() { const o = {}; for (const n in WING_LIST) { const W = WING_LIST[n], S = Object.entries(W.sets).filter(([, s]) => !s.net), out = S.map(([, s]) => [s.fork || '', W.place ? (Math.min(s.lw[0], 6.9) + Math.max(s.lw[3], .5)) / 2 : 0, s.lw]); if (W.place) { o[n] = [...new Set(out.map(x => +x[1].toFixed(2)))].sort((a, b) => b - a).map(l => ['hall', l]); o[n] = [o[n][0], o[n][o[n].length - 1]]; continue; }
      const F = Object.keys(WAYS[W.organ].forks || {}), ends = F.length ? F.map(f => `w.${W.organ}.${f}`) : [`w.${W.organ}`]; o[n] = ends.map(e => [e, TREE.rail(e).bottom + .1]).concat([[ends[0], WAYS[W.organ].hand - .5]]); } return o; },
    go(e, l) { bodyStand(e, l); }, st: () => ({ left: BODY.wait(), at: WINGS.at, fail: [...WINGS.on.values()].filter(w => w.fail).map(w => w.name + ': ' + w.fail).join('; '), holds: [...WINGS.on.values()].filter(w => w.W).map(w => `${w.name} ${Math.round(w.mb)}`).join(', '), geo: GL.renderer.info.memory.geometries, tex: GL.renderer.info.memory.textures, sets: Object.keys(GL.sets).length }),
    async work(ms) { const t = performance.now(); let n = 0; while (BODY.wait() && performance.now() - t < ms) { WINGS.step(.011, BODY.xr, true, false); if (++n % 8 === 0) await new Promise(r => setTimeout(r, 1)); } window.__k.draw(null, .011); return n; }, sum: () => { const s = WINGS.sum(); WINGS.log.length = 0; return s; }, slow: () => WINGS.slow,
  };
}, V.big);
const stand = async (e, l) => { const t = Date.now(); let n = 0, s; await pg.p.evaluate(([e, l]) => { window.__m.go(e, l); window.__k.draw(null, .011); }, [e, l]); for (;;) { n += await pg.p.evaluate(() => window.__m.work(2500)); s = await pg.p.evaluate(() => window.__m.st()); if (!s.left || Date.now() - t > V.limit * 1000) break; } ok(!s.left && !s.fail, `${e} ${l.toFixed(2)}: ${s.left ? 'NEVER there, at ' + s.at : 'there'}, ${n} turns, ${((Date.now() - t) / 1000).toFixed(1)} s; holds ${s.holds || 'nothing'}; ${s.geo} geometries, ${s.tex} pictures${s.fail ? '; FAILED ' + s.fail : ''}`); if (V.long) for (const l of await pg.p.evaluate(() => window.__m.sum())) say('        ' + l); return s; };
if (V.at) { for (const q of V.at.split(',')) { const [e, l] = q.split('@'); await stand(e, Number(l)); } }
else {
  const P = await pg.p.evaluate(() => window.__m.places()), L = Object.keys(P).filter(n => !V.only || V.only.split(',').includes(n)), seen = {};
  for (let round = 0; round < 2; round++) for (const n of L) { for (const [e, l] of P[n]) seen[n + round + e + l] = await stand(e, l); await stand('hall', .02); }
  // (as much on the card the second time as the first: nothing is made that is not let go again; a wing standing more or less, so with some room)
  const N = L[L.length - 1], [e, l] = P[N][P[N].length - 1], a = seen[N + 0 + e + l], b = seen[N + 1 + e + l]; ok(b.geo <= a.geo * 1.25 + 20 && b.tex <= a.tex * 1.25 + 8, `nothing piles up: ${a.geo} geometries and ${a.tex} pictures at ${e} ${l.toFixed(2)} the first time, ${b.geo} and ${b.tex} the second`);
}
await app.end(); if (pg.errors.length) { bad++; say('THE PAGE SAID\n' + pg.errors.join('\n').slice(0, 3000)); } console.log(bad ? `test-wings: ${bad} not right` : 'test-wings: ok'); process.exit(bad ? 1 : 0);
