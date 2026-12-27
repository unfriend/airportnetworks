// A first ride, pressed as soon as the story stands: no graphics program may be made while the picture moves, across or in (sets/links.js): the view waits in the hall while they are, three seconds at most, and again before a level whose own are not there. A frame at a time in the pretend headset.
//   node packages/inside/src/test-links.mjs [--to "w.liver,w.nose.virus,w.nose.nucleus,w.heart,w.brain,hall@6.5"] [--net]
import { args } from '../../../tools/lib/args.mjs';
import { start } from '../../../tools/story/page.mjs';
const { values: V } = args({ tool: 'packages/inside/src/test-links.mjs', usage: ['node packages/inside/src/test-links.mjs [--to "<end[@lw],..>"] [--net]'], about: 'No graphics program is made, and no picture sent whole, while the view of Inside us moves.', flags: {
  to: { type: 'string', value: '<end[@lw],..>', default: 'w.liver,w.nose.virus,w.nose.nucleus,w.heart,w.brain,hall@6.5', help: 'where to, one after the other, each from the hall' }, net: { type: 'boolean', help: 'with the network on' }, trace: { type: 'boolean', help: 'the widths of the first frames' }, look: { type: 'number', over: 0, value: '<s>', help: 'so many seconds in the hall first, in which they are made softly' },
} });
const app = await start(); let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log((c ? '  ok    ' : '  FAIL  ') + t); };
const pg = await app.page('inside', { w: 200, h: 200, scale: 1, bare: true, lens: 0, headset: 'vr' }); if (pg.dead) { console.log(pg.errors.join('\n')); process.exit(1); }
  await pg.put('__m', () => {   // (nothing is painted: what is made is all that counts)
    /* global APP, BODY, HAND, WINGS, LINKS, SEND, GL, X, TREE, bodyStand, bodyGo */
    if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; LINKS.force = true; { const gl = GL.renderer.getContext(); for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) gl[k] = () => {}; } bodyStand('hall', TREE.home); const F = [], late = []; let was = 0, lw = 0, made0 = 0, room = null;
    // (a picture that goes to the card in the drawing itself comes whole, at its first use: a finer plate a set put into its numbers as the view narrowed, and told nobody of: o.userData.pics)
    { const r = GL.renderer, gl = r.getContext(), draw = r.render, st = gl.texStorage2D, im = gl.texImage2D; gl.texStorage2D = function (...a) { if (room) room.push([a[3], a[4]]); return st.apply(gl, a); }; gl.texImage2D = function (...a) { if (room && a.length > 6 && a[1] === 0) room.push([a[3], a[4]]); return im.apply(gl, a); };
      r.render = function (s, c) { if (s === SEND.sc || s !== GL.scene) return draw.call(r, s, c); room = []; try { draw.call(r, s, c); } finally { for (const [w, h] of room) if (w * h > 6e4) late.push([HAND.lw, w, h]); room = null; } }; }
    return { go(e, l, net) { F.length = late.length = 0; bodyStand('hall', TREE.home); made0 = LINKS.log.length; was = GL.renderer.info.programs.filter(p => p.name !== 'fx-threads-depth').length; lw = HAND.lw; X.net = !!net; HAND.speed = 'quick'; bodyGo(e, l === null ? TREE.rail(e).bottom : l); },
      async run(ms) { const t = performance.now(); while (performance.now() - t < ms) { const n0 = LINKS.log.length; window.__k.draw(null, HAND.held === null ? .05 : .011); const L = GL.renderer.info.programs, n = L.length - L.filter(p => p.name === 'fx-threads-depth').length; F.push([HAND.lw, Math.max(0, n - was), LINKS.log.length - n0, Math.abs(HAND.lw - lw) > 2e-4 || Math.abs(HAND.v) > 1e-3 ? 1 : 0, n > was ? L.slice(was - n).map(p => p.name + ' ' + WINGS.at).join(', ') : '']); was = n; lw = HAND.lw; await new Promise(r => setTimeout(r, 0)); if (F.length > 30 && !HAND.riding && HAND.left < 1e-3 && !BODY.next) return true; } return false; },
      soft: async s => { const t = performance.now(); while (performance.now() - t < s * 1000) { window.__k.draw(null, .011); await new Promise(r => setTimeout(r, 0)); } return LINKS.log.length; }, told: () => ({ F, late, missed: LINKS.missed.splice(0), log: LINKS.log.slice(made0), at: HAND.lw, end: HAND.end, where: WINGS.at }) };
  });
  await pg.p.evaluate(() => window.__m.soft(.3));
for (const q of V.to.split(',')) { const [e, l] = q.split('@');
  if (V.look) console.log(`   ${await pg.p.evaluate(s => window.__m.soft(s), V.look)} made softly in ${V.look} s`);
  await pg.p.evaluate(([e, l, net]) => window.__m.go(e, l === undefined ? null : +l, net), [e, l, V.net]); const t0 = Date.now(); while (!await pg.p.evaluate(() => window.__m.run(3000)) && Date.now() - t0 < 200000);
  const { F, late, missed, log, at, where } = await pg.p.evaluate(() => window.__m.told()), first = F.findIndex(f => f[3]), go = F.slice(first), moved = go.filter(f => f[3]), made = go.filter(f => f[1] && f[3]), stops = go.filter((f, i) => i && go[i - 1][3] && !f[3] && i < go.length - 2);
  console.log(`== ${q}: ${first} frames in the hall for ${log.length} programs (${log.reduce((s, x) => s + x[1], 0)} ms from asking to there on this machine), ${moved.length} frames of ride to ${at.toFixed(2)}`);
  if (V.trace) console.log('        ' + F.slice(0, first + 20).filter((f, i) => i % 4 === 0).map(f => `${f[0].toFixed(4)}${f[1] ? '+' + f[1] : ''}`).join(' '));
  ok(Math.abs(at - (l === undefined ? at : +l)) < .05 && moved.length > 60, 'it goes there' + (moved.length > 60 ? '' : `: it stands, at ${where}`)); ok(!missed.length, `each set's program was among those made ahead${missed.length ? ': not ' + missed.join(', ') : ''}`);
  ok(!made.length, `none made while the view moves${made.length ? `: ${made.reduce((s, f) => s + f[1], 0)}, at ${made.slice(0, 12).map(f => `${f[0].toFixed(2)} ${f[4]}`).join('; ')}` : ''}`); ok(!late.length, `no picture comes whole as it is first drawn${late.length ? ': ' + late.slice(0, 12).map(p => `${p[1]} x ${p[2]} at ${p[0].toFixed(2)}`).join('; ') : ''}`); console.log(`        ${stops.length} stops on the way${stops.length ? ' at ' + stops.map(f => f[0].toFixed(2)).join(' ') : ''}`);
}
if (pg.errors.length) { bad++; console.log(pg.errors.join('\n').slice(0, 1500)); }
await app.end(); console.log(bad ? `test-links: ${bad} not right` : 'test-links: ok'); process.exit(bad ? 1 : 0);
