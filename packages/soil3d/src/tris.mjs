// How many triangles each drawing of each set sends to the card at a story second (build first). cost.mjs says what they cost; this says whose they are.
// usage: node packages/soil3d/src/tris.mjs "3,17,60" [--least 1000]
// (as a page draws it; as a headset draws it, with the cost beside it: node tools/story/cost.mjs soil3d --at 3,17,60 --whose)
import { start } from '../../../tools/story/page.mjs';
import { args } from '../../../tools/lib/args.mjs';
const { values: { least }, positionals: rest } = args({ tool: 'packages/soil3d/src/tris.mjs', usage: 'node packages/soil3d/src/tris.mjs "3,17,60" [--least 1000]', about: 'How many triangles each drawing of each set sends to the card.', positionals: '<s,s>', flags: { least: { type: 'number', value: '<n>', default: 500, help: 'named from so many triangles on (500)' } } });
const app = await start(), pg = await app.page('soil3d', { w: 480, h: 270, bare: true, lens: 0 });
for (const s of (rest[0] || '').split(',').map(Number)) {
  await pg.at(s); const l = await pg.p.evaluate(() => HOST.cur.peek(`(() => { const o = []; for (const k in GL.sets) { const g = GL.sets[k].group; if (!g.visible) continue; g.traverseVisible(e => { if (!e.isMesh || !e.geometry) return; const G = e.geometry, n = Math.min(G.drawRange.count, G.index ? G.index.count : G.attributes.position.count) / 3 * (G.isInstancedBufferGeometry ? G.instanceCount : 1); o.push([k + '.' + (e.name || '?'), Math.round(n)]); }); } return o; })()`));
  console.log(`${s} s: ${Math.round(l.reduce((a, b) => a + b[1], 0) / 1000)}k in ${l.length}  ` + l.filter(x => x[1] >= least).sort((a, b) => b[1] - a[1]).map(x => `${x[0]} ${(x[1] / 1000).toFixed(1)}`).join(', '));
}
for (const e of pg.errors) console.log(e); await app.end();
