// The numbers the story says and shows, held against the data they come from.
//   node packages/soil3d/src/test-data.mjs        (after build.mjs)
// 1. the trial's data are the old story's own files (packages/soil/src/sets/data.js, sdata.js), whole and unchanged, in the built story: nothing is worked out anew
// 2. what the panel says (TRIAL.facts, sets/data.js) is what the data say, looked up here a second way
// 3. what the voice says in round numbers is true of them;  4. what must never be said is not said;  5. what is drawn by number is drawn by that number
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { isDeepStrictEqual as same } from 'node:util'; import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8'), old = f => read('../../soil/src/sets/' + f); let bad = 0;
const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'NO  '} ${what}${more !== '' ? ': ' + more : ''}`); };
const b64 = s => Buffer.from(s, 'base64').toString('binary'), run = (text, names) => new Function('atob', text + `\n;return {${names}};`)(b64);
const { SOIL_DATA: D, SDATA: S, TRIAL: T } = run([old('data.js'), old('sdata.js'), read('sets/data.js')].join('\n'), 'SOIL_DATA, SDATA, TRIAL'), F = T.facts;
// ---- 1
{ const text = execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--full', '-'], { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }), at = text.indexOf('const SOIL_DATA'), end = text.indexOf('\n', at), line = text.slice(at, end).replace(/;?\s*$/, ''), was = old('data.js'), a = was.indexOf('const SOIL_DATA'), b = was.slice(a, was.indexOf('\n', a) < 0 ? undefined : was.indexOf('\n', a)).replace(/;?\s*$/, '');
  const val = s => new Function(s.replace(/^const SOIL_DATA\s*=/, 'return '))(); ok('the data in the built story are the old story\'s', at > 0 && same(val(line), val(b)), `${(b.length / 1024).toFixed(0)} KB`); }
// ---- 2
const st = JSON.parse(read('text.json')).strings, say = k => st[k + '.say'].en, shows = k => st[k].en, meta = (k, l, f, t) => S.meta(k, l, f, t).mean;
ok('plots', F.plots === 24 && F.plots === D.design.plots, F.plots); ok('samples', F.samples === D.src.samples, F.samples);
ok('leaf green, hungry, day 70', F.green[0] === Math.round(S.chl70(0, 0).v) && F.green[1] === Math.round(S.chl70(0, 1).v), F.green.join(' against ')); ok('nitrate, fed, day 24', Math.abs(meta('no3', 0, 1, 2) - F.no3[0]) <= .5 && Math.abs(meta('no3', 1, 1, 2) - F.no3[1]) <= .5, F.no3.join(' against ') + ', p ' + F.no3p);
ok('the common kinds that answer the fertiliser are those the data mark', T.kinds.fert.reduce((a, b) => a + b, 0) === F.byFert && F.byFert === D.diff?.fert || F.byFert === D.common.diff.fert, `${F.byFert} of ${F.common}`); ok('two answer the wheat', T.kinds.line.length === 2 && F.byLine === 2);
// ---- 3
const frac = F.byFert / F.common; ok('"a hundred thousand" kinds', /about a hundred thousand/.test(say('crowd.lights')) && Math.abs(F.kinds / 1e5 - 1) < .01, F.kinds); ok('"about half of the common ones"', /about half/.test(say('crowd.feed')) && Math.abs(frac - .5) < .03, frac.toFixed(3));
ok('"out of more than three thousand"', /more than three thousand/.test(say('crowd.two')) && F.common > 3000 && F.common < 4000, F.common); ok('"a third less nitrate"', /a third less/.test(say('trial.nitrate')) && Math.abs(1 - meta('no3', 0, 1, 2) / meta('no3', 1, 1, 2) - 1 / 3) < .03, (1 - meta('no3', 0, 1, 2) / meta('no3', 1, 1, 2)).toFixed(3));
ok('"less than a third of the laughing gas"', /less than a third/.test(say('trial.jar')) && T.jar[0] / T.jar[1] < 1 / 3, (T.jar[0] / T.jar[1]).toFixed(3)); ok('the field\'s own nitrous oxide shows no clear difference', +F.n2op > .05, 'p ' + F.n2op);
ok('"Twenty-four plots", "seventy days"', /[Tt]wenty-four plots/.test(say('trial.plots')) && /seventy days/.test(say('trial.days')) && D.design.times[4].day === 70); ok('shuffled, no link is left', F.nullLinks === 0); ok('the wheat line explains under 1 per cent of any big group', F.lineR2 < .01, F.lineR2);
{ const n = 1e-3 / .78e-6; ok('"more than a thousand of them would make a millimetre"', /More than a thousand/.test(say('relay.archaeon')) && n > 1000 && n < 2000, Math.round(n)); }
// ---- 4
const all = Object.entries(st).map(([k, v]) => [k, v.en || '']); for (const [name, re] of [['a hub or a keystone', /\bkeystone|\bhubs?\b/i], ['an interaction', /\binteract/i], ['the wheat changes the microbiome', /changes the (microbiome|crowd|microbes)/i], ['the line changes nothing', /changes nothing|no effect/i], ['a kind\'s own number in the data', /\bASV/i], ['an address', /\S@\S/]]) { const k = all.find(([, v]) => re.test(v)); ok('nowhere: ' + name, !k, k ? k[0] : ''); }
ok('links are said not to be working together', /doesn't mean they work together/.test(say('crowd.hang')) && /not working together/.test(shows('crowd.hang'))); ok('the hedge stays', /aren't proof/.test(say('one.hints')) && /not yet proof/.test(shows('one.hints'))); ok('with the authors\' permission', /permission/.test(st['trial.credits'].en));
// ---- 5
ok('20,000 kinds hang there', F.drawn === D.cloud.n && D.cloud.n === 20000, D.cloud.n); { const src = read('sets/trial.js'); ok('a speck of gas for each hundredth of a part per million', /TRIAL\.jar\.map\(v => Math\.round\(v \* 100\)\)/.test(src), T.jar.map(v => Math.round(v * 100)).join(' and ')); ok('the nitrate\'s lights go by its milligrams', /no3\.map\(v => Math\.round\(v \* each\)\)/.test(src)); }
console.log(bad ? `test-data: ${bad} wrong` : 'test-data: all as the data say'); process.exit(bad ? 1 : 0);
