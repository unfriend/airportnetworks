// Every card at every place of every way, laid out as a headset's panel has it, the network off and on, and with each named ball of a network chosen: its lowest button ends before the panel does, no two places on a way have one title,
// and inside the nucleus nothing of the cell's map of proteins is left in the picture. In a browser (software drawing, some three minutes).
//   node packages/inside/src/test-cards.mjs [--ways w.heart,w.liver] [-v]
import { args } from '../../../tools/lib/args.mjs';
import { start } from '../../../tools/story/page.mjs';
const { values: V } = args({ tool: 'packages/inside/src/test-cards.mjs', usage: ['node packages/inside/src/test-cards.mjs [--ways <end,..>]'], about: 'Every card of Inside us ends before the panel does.', flags: { ways: { type: 'string', value: '<end,..>', help: 'only these' }, all: { type: 'boolean', short: 'v', help: 'say every place' } } });
const app = await start(), pg = await app.page('inside', { w: 480, h: 300, bare: true, headset: 'vr' }); if (pg.dead) { console.log(pg.errors.join('\n')); await app.end(); process.exit(1); }
await pg.put('__c', k => {
  /* global GL, XR, APP, BODY, X, HAND, TREE, WAYS, FITTED, FITS_AT, NETMAP, NETDATA, NETSHOW, WINGS, bodyStand, drawExplorePane, stopsOf, wordsNow, endOf */
  HOST.swap = () => {}; { const r = GL.renderer; r.render = s => { if (s === GL.scene) s.updateMatrixWorld(); }; }   // (only the panel is asked about, so the picture itself is not painted: a third of the time)
  if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; BODY.test = true; X.look = 'open'; BODY.open = 1; const cv = document.createElement('canvas'); cv.width = cv.height = 8; const c = cv.getContext('2d');
  return {
    ends: () => ['hall', ...Object.keys(WAYS).filter(o => !WAYS[o].short && WAYS[o].stops).flatMap(o => ['w.' + o, ...Object.keys(WAYS[o].forks || {}).map(f => `w.${o}.${f}`)])], stops: e => { X.net = true; const L = stopsOf(e).filter(s => s.key === 'body'); X.net = false; return [...stopsOf(e), ...L].filter(s => s.end === e || s.end === 'hall' || s.key === 'body').map(s => [s.key, s.lw, s.end]); },   // (her body or his: a place with the network on alone)
    stand(e, lw, net, key) { X.net = net; BODY.net = +net; BODY.knows = net || e !== 'hall'; X.sel = net && NETDATA.body.organs.includes(key) ? 'body:' + key : ''; BODY.sel = X.sel; bodyStand(e, lw, 0); }, busy: () => k.busy() || !!(BODY.wait && BODY.wait()),
    // (laid out where nobody sees it: how much too long, how small it had to be set, its title, what of the panel is a network's)
    fit(sel) { X.sel = sel === null ? BODY.sel : sel || ''; const P = { w: XR.main.w, h: XR.main.h, regions: [], hover: null }; FITTED.clear(); drawExplorePane(c, P, 40, 120, P.w - 80); const low = Math.max(0, ...P.regions.map(r => (r.y || 0) + (r.h || 0))), w = wordsNow(); return { over: Math.round(Math.max(drawExplorePane.over * +(drawExplorePane.at === FITS_AT.length - 1), low - P.h + 10)), at: drawExplorePane.at, z: FITS_AT[drawExplorePane.at][0], title: w.title, off: NETSHOW.off ? NETSHOW.off.why : '', net: Object.keys(NETSHOW.now).filter(q => NETSHOW.now[q] > .5).join(' ') }; },
    named() { const o = []; for (const n in NETMAP.PLAIN) if (NETSHOW.now['net_' + n] > .5) for (const q of NETDATA.small[n].nodes) o.push(n + ':' + q[0]); if (NETSHOW.now.net_map > .5) o.push(...NETMAP.WAY.who.map(q => 'map:' + q[0])); if (NETSHOW.now.net_body > .5) o.push(...NETDATA.body.organs.map(q => 'body:' + q)); if (NETSHOW.now.net_limb > .5) o.push(...NETDATA.limb.nodes.map(q => 'limb:' + q[0])); return o; },
    left(name) { const w = WINGS.on.get(WINGS.PLACE[endOf(HAND.end)[1]]), s = w && w.up[name], o = []; if (s) s.group.traverseVisible(m => { if (m.isMesh && m.material.visible !== false) o.push(m.name || 'a mesh'); }); let up = s && s.group; for (; up; up = up.parent) if (!up.visible) return []; return o; },
  };
}, {});
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('NO  ' + t); } else if (V.all) console.log('ok  ' + t); }, call = (f, ...a) => pg.p.evaluate(([f, a]) => window.__c[f](...a), [f, a]);
const settle = async net => { let calm = 0; for (let i = 0; i < 2500 && calm < 4; i++) { const b = await pg.p.evaluate(() => { window.__k.draw(null, .05); return window.__c.busy(); }); calm = b ? 0 : calm + 1; if (b) await pg.p.evaluate(() => new Promise(r => setTimeout(r, 15))); } for (let i = 0; i < (net ? 36 : 4); i++) await pg.p.evaluate(() => window.__k.draw(null, .05)); };
const want = V.ways ? V.ways.split(',') : await call('ends'); let least = 1, n = 0;
for (const e of want) {
  const T = { false: new Map(), true: new Map() };
  for (const [key, lw, end] of await call('stops', e)) {
    if (e !== 'hall' && end === 'hall') continue;
    for (const net of key === 'body' ? [true] : [false, true]) {
      await call('stand', key === 'body' ? end : e, lw, net, key); await settle(net); const r = await call('fit', null), id = `${e} ${lw} ${key}${net ? ', the network on' : ''}`; n++; least = Math.min(least, r.z); ok(r.over <= 0, `${id}: the card ends before the panel (${r.over} px too long, "${r.title}")`); if (V.all) console.log(`    ${id}: "${r.title}" at ${r.z}${r.net ? ', ' + r.net : ''}${net && r.off ? ', ' + r.off : ''}`);
      if (e !== 'hall') { const was = T[net].get(r.title); ok(!was || was === key, `${id}: a title of its own ("${r.title}", as at ${was})`); T[net].set(r.title, key); }
      if (net) { let worst = [0, '']; for (const s of await call('named')) { const q = await call('fit', s); n++; if (q.over > worst[0]) worst = [q.over, s]; } ok(!worst[0], `${id}: and with ${worst[1]} chosen (${worst[0]} px)`); await call('fit', ''); }
    }
  }
}
if (!V.ways || want.includes('w.liver')) for (const lw of [-5.56, -5.8, -6.1]) { await call('stand', 'w.liver', lw, true); await settle(true); const L = await call('left', 'net_map'); ok(!L.length, `w.liver ${lw}: nothing of the cell's map of proteins is in the picture (${L})`); }
if (pg.errors.length) { bad++; console.log('THE PAGE SAID\n' + pg.errors.join('\n').slice(0, 3000)); }
await app.end(); console.log(bad ? `test-cards: ${bad} of ${n} cards wrong` : `test-cards: ok (${n} cards, the words nowhere smaller than ${least})`); process.exit(bad ? 1 : 0);
