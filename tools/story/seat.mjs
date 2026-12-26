// How near a built story comes to your face in a headset: an eye at the seat looks all six ways and says what is nearest.
// The house rule: nothing nearer than 0.35 m to where your head was as the scene was placed (docs/agents/stories.md, "A free head").
//   node tools/story/seat.mjs <key> [--at 30,95 | --every 4] [--near .6]
// With --every it looks finer where something is near: the gap between two moments is halved, and halved again down to a third of
// a second, while one of its ends is nearer than 0.35 m and a tenth of a metre more for each second of the gap (a skin came to
// 0.33 m between two moments six seconds apart, and nothing said so).
// Every surface counts, clear and faint ones too; the backdrop does not, nor points, lines and labels. Exits 1 on a page error
// and where something is nearer than the rule, or than what the story agreed to there (tools.json, seat.agreed); what is no
// surface at all, a veil of fog about the seat, a story names (seat.not). Against false readings it does what the six film
// stories' own copies had each found out:
//   what a drawing cuts away near your seat goes by this eye, not the page's camera (FX.u.uSeat);
//   the story stands as in a session, its own turn for a headset with it (page.mjs, seated: frameView, frameSets);
//   one pixel alone is the arithmetic of a sheet seen along its edge, or a speck of dust: its neighbour must say much the same
//   (a lone pixel inside the rule is told, and is no failure);
//   what is near is looked at twice more, the eye turned by a hair, and the farthest answer counts: in a triangle thin as a
//   thread one pixel's distance can come out wrong, a thing that is there is there all three times;
//   what a see-through material leaves wholly clear is not there, a thing that has faded out before it is put away.
// How it looks: near.mjs.
import { tool, fill, timesOf, finer, told, secs } from './lib.mjs';
import { start } from './page.mjs';
import { LOOKER } from './near.mjs';

const { S, V } = tool({ name: 'seat', usage: 'node tools/story/seat.mjs <key> [--at 30,95 | --every 4] [--near .6]',
  about: 'The nearest thing to the viewer\'s face, as the headset places the story (0.35 m is the house rule).',
  flags: {
    at: { type: 'string', value: '<s,s>', help: 'story seconds, or a:b:n (none: the story\'s own, else each chapter\'s middle)' },
    every: { type: 'number', over: 0, value: '<s>', help: 'the whole story, a moment every so many seconds, and finer where something is near' }, near: { type: 'number', over: 0, value: '<m>', default: .6, help: 'names what is nearer than this (0.6)' },
  } });
const t0 = Date.now(), app = await start(), pg = await app.page(S.key, { w: 480, h: 270, bare: true, lens: 0 });
const quit = async code => { await app.end(); if (pg.errors.length) console.log('THE PAGE SAID\n' + pg.errors.join('\n').slice(0, 3000)); process.exit(pg.errors.length ? 1 : code); };
if (pg.dead) await quit(1);
if (!S.chapters.length) fill(S, await pg.facts());
const no = (S.decl.seat || {}).not || []; await pg.put('__look', LOOKER, { not: no.map(n => n.name) });
const T = timesOf(S, V), left = new Map(no.map(n => [n.name, [0, 0]])), done = told('moment', T.length), agreed = (S.decl.seat || {}).agreed || []; let low = { d: 1e3 }, bad = [];
const look = async s => {
  await pg.at(s); const b = await pg.p.evaluate(near => window.__k.seated(false, 1760, (S, t) => { window.__k.lit(S, t); return window.__look(near); }), V.near), a = agreed.find(a => s >= a.from && s <= a.to); if (b.d < low.d) low = { ...b, s };
  for (const n in b.gone) { const l = left.get(n); l[0] = Math.max(l[0], b.gone[n]); l[1]++; }
  const ok = b.d >= .35 || (a && b.d >= a.least); if (!ok) bad.push(+s.toFixed(2));
  console.log(`${String(+s.toFixed(2)).padStart(7)} s  ${b.d > 50 ? 'nothing' : b.d.toFixed(2) + ' m ' + b.way.padEnd(7)}  a view unit is ${b.R.toFixed(2)} m${b.who ? '   ' + b.who : ''}${b.lone < .35 && b.d >= .35 ? `   (a speck, one pixel wide, at ${b.lone.toFixed(2)} m)` : ''}${b.d >= .35 ? '' : ok ? `   (agreed to ${a.least} m: ${a.why})` : '   TOO NEAR'}`); done(); return b.d;
};
const D = []; for (const s of T) D.push([s, await look(s)]);
const more = V.every === undefined ? 0 : await finer(D, look);
bad.sort((a, b) => a - b);
// (what the story asked not to count, and how much that was: a name that fits nothing any more leaves the rule as it is, and nobody would know)
for (const n of no) { const [most, times] = left.get(n.name); console.log(times ? `(not counted: ${n.name}, ${most} drawing${most > 1 ? 's' : ''}, at ${times} of ${T.length + more} moments: ${n.why})` : `(tools.json, seat.not: nothing on show at ${V.every ? 'any moment of the whole story' : 'these moments'} is called ${n.name}${V.every ? ': the name has changed, or the entry can go' : ''})`); }
const idle = V.every ? no.filter(n => !left.get(n.name)[1]).map(n => n.name) : [];
console.log(`${T.length + more} moments in ${secs(t0)}; nearest ${low.d > 50 ? 'nothing' : `${low.d.toFixed(2)} m at ${+low.s.toFixed(2)} s`}${bad.length ? `; TOO NEAR at ${bad.join(', ')} s` : ', the rule 0.35 m kept'}${idle.length ? `; seat.not names nothing with ${idle.join(', ')}` : ''}. How it feels: only a headset shows`);
await quit(bad.length ? 1 : 0);
