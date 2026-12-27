// which materials got a program and were never let go when a wing is put away: node mats.mjs <root> <wing> [visits]
import path from 'node:path';
const R = process.argv[2], n = process.argv[3] || 'liver', V = +(process.argv[4] || 1), { start } = await import(path.join(R, 'tools/story/page.mjs')), app = await start(), pg = await app.page('inside', { w: 160, h: 100, scale: 1, bare: true, lens: 0, headset: 'vr' }); if (pg.dead) { console.log(pg.errors); process.exit(1); }
await pg.put('__l', () => {
  HOST.swap = () => {}; if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; BODY.test = true; { const gl = GL.renderer.getContext(); for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) gl[k] = () => {}; } WINGS.step = () => {}; let job = null;
  const reg = new Map(), set = Map.prototype.set; Map.prototype.set = function (k, v) { if (k && k.isMaterial && !reg.has(k)) { set.call(reg, k, 1); k.addEventListener('dispose', () => reg.delete(k)); } return set.call(this, k, v); };
  return { async whole(n, ms) { job = job || WINGS.whole(n); const t = performance.now(); while (performance.now() - t < ms) { if (SEND.q.length) sendTurn(5e6); const r = job.next(); if (r.done) { job = null; return true; } if (r.value === LOAD_WAIT) await new Promise(q => setTimeout(q, 5)); } return false; },
    put(n) { const had = reg.size, on = new Set(), alt = new Set(); GL.scene.traverse(o => { for (const m of [].concat(o.material || [])) on.add(m); for (const m of [].concat(o.userData.alt || [])) alt.add(m); }); const how = new Map([...reg.keys()].map(m => [m, on.has(m) ? 'on a thing' : alt.has(m) ? 'alt' : 'nowhere'])); WINGS.drop(n); return { had, left: [...reg.keys()].map(m => `${m.name || '?'} ${m.type} ${how.get(m) || 'new'}`) }; } };
});
for (let i = 0; i < V; i++) { while (!await pg.p.evaluate(n => window.__l.whole(n, 2000), n)); const r = await pg.p.evaluate(n => window.__l.put(n), n); console.log(n, i, 'with a program', r.had, 'left', r.left.length, r.left.slice(0, 30).join(' | ')); }
await app.end(); process.exit(0);
