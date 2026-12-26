// The script of a story (tools/story/script.mjs, score.mjs, import.mjs, way.mjs, typed.mjs) without a browser or a voice: a small made-up story is read,
// laid out in time, made longer, imported again, and its faults planted one by one. The scripts of the real stories: node tools/story/score.mjs --check.
//   node tools/story/test-score.mjs [--keep]     (Node, some seconds; tools/test-own.mjs and the push tier run it)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { root } from './lib.mjs';
import { read, lay, words, guess, sentences, RATE, PACE, r2 } from './script.mjs';
import { typedIn } from './typed.mjs';
import { speeds, leaps } from './way.mjs';
import { partsOf } from '../engine/late.mjs';
import { lineFp } from '../voice/words.mjs';
import { check, canon } from '../engine/timeline.mjs';

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'score-test-')), KEEP = process.argv.includes('--keep'); process.on('exit', () => { if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true }); });
let n = 0, bad = 0;
const ok = (yes, what, but) => { n++; if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'} ${what}${yes || but === undefined ? '' : '\n     ' + (typeof but === 'string' ? but : JSON.stringify(but)).slice(0, 900)}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), one = (L, re) => L.bad.length === 1 && re.test(L.bad[0]);

// ---- a story of two chapters, every kind of moment and of movement in it
const story = (more = '') => ({
  sound: 'pond.center', way: { param: 'trip_at', names: 'POND, flat' }, start: { pond_day: 0 },
  chapters: [
    { key: 'pond', name: 'The pond', words: `
        // a comment, and an empty line

        title @ begin+.33 = The pond
        calm = A pond is <b>quiet</b> in the morning.
          say = Look at this pond. It is early. Nothing moves yet.${more}  [1]
        ring = One stone.
          say = Then a stone falls in, and a ring runs out.
        credits @ ring+1 = Drawn by hand.
    `, on: {
      begin: [[0, 'show', 'pond', 1], [0, 'way', 'POND', 10, 'flat'], [0, 'view', 'pond.wide', { spin: 4, ease: 'spin' }]],
      calm: [[':3', 'move', 'pond_day', 2, 1, 'the sun'], ['>+.3', 'mark', 'still'], [1, 'way', 'POND', 10, 'flat']],
      ring: [[.5, 'sound', 'drop', { gain: .3 }, 'the stone'], [.5, 'mark', 'fell'], [1, 'move', 'pond_day', 'end', 2], [1.5, 'label', 'pond.ring', 3, '<b>a ring</b>'], [2, 'way', 'POND', 1, 'flat'], ['calm+.2', 'stop', 'edge']],
      end: [[-1, 'hide', 'pond', 1]],
    } },
    { key: 'sea', name: 'The sea', lead: 2, words: `
        all = = The same, only wider.
          say = The sea does the same, only wider.
        so =
          say = And so does the air.
    `, on: { all: [[-.5, 'show', 'sea', 1], [.2, 'tempo', 'fast'], [.3, 'jump', 'pond_day', 0], [.4, 'key', 'sea_wind', .5], ['pond.ring+9', 'ev', { on: 'camera', what: 'cam', set: 'sea', view: 'wide' }], [3, 'way', 'POND', 100, 'flat']] } },
  ],
});
const LEN = { 'pond.calm': [5.5, 1.98, 3.3], 'pond.ring': [4.4], 'sea.all': [3.3], 'sea.so': [2.2] }, V = (extra = 0) => k => (LEN[k] ? { len: LEN[k][0] + (k === 'pond.calm' ? extra : 0), starts: [...LEN[k].slice(1), ...(extra && k === 'pond.calm' ? [5.5] : [])] } : null);
{
  const L = lay(story(), V()), at = k => L.lines.find(l => l.name === k).t, ev = (w, on) => L.ev.find(e => e.what === w && (!on || e.on === on));
  const T = { v: 1, chapters: L.chapters, start: L.start, narration: { sync: [[0, 0], [L.end * RATE, L.end]], ends: {} }, ev: L.ev }; ok(!L.bad.length && !check(T).length, 'the small story is read without a fault, and its timeline is one the build takes', [L.bad, check(T)]);
  const calm = PACE.lead, ring = calm + 5.5 / RATE + PACE.after + 1, b = Math.ceil((ring + 4.4 / RATE + PACE.tail) * 2) / 2;
  ok(at('pond.calm') === r2(calm) && at('pond.ring') === r2(ring) && L.chapters[0].b === b && at('sea.all') === b + 2, 'the lead, the silence between two lines, a pause of a line\'s own, the tail, a chapter rounded up to half a second, a lead of a chapter\'s own', [at('pond.calm'), at('pond.ring'), L.chapters, at('sea.all')]);
  ok(at('pond.title') === .33 && at('pond.credits') === r2(ring + 1), 'a silent line at a moment of its own', [at('pond.title'), at('pond.credits')]);
  ok(ev('ramp', 'pond_day').t === r2(calm + (.3 + 3.3) / RATE) && L.marks.still === r2(calm + 5.5 / RATE + .3) && L.stops.edge === r2(calm + .2) && L.marks.fell === r2(ring + .5) && ev('hide').t === b - 1 && L.ev.find(e => e.what === 'cam' && e.set === 'sea').t === r2(ring + 9), '":3" is a line\'s third sentence, ">" its end, "calm+.2" another line, "end-1" the chapter\'s, "pond.ring+9" another chapter\'s', [L.marks, L.stops]);
  const second = L.ev.filter(e => e.what === 'ramp' && e.on === 'pond_day')[1]; ok(second.dur === r2(b - second.t) && second.from === 1 && second.to === 2, 'a movement as long as until the chapter\'s end, from where the last one left its param', second);
  ok(L.lines.find(l => l.name === 'sea.so').panel === '' && L.lines.find(l => l.name === 'sea.all').panel === '= The same, only wider.' && L.ev.some(e => e.what === 'cue' && e.set === 'pond' && e.at === 'center' && e.note === 'the stone'), 'a spoken line that leaves the panel as it is; an "=" among the words; a sound where the script says sounds stand');
  const way = L.ev.find(e => e.on === 'trip_at'); ok(way && way.dur === L.end && way.to === L.end && L.way.length === 4 && L.way.every((w, i) => !i || w.t > L.way[i - 1].t), 'the way, and the param it runs by: story seconds, over the whole story', [way, L.way]);

  // one sentence longer: 11 s of the recording are 10 of the story
  const M = lay(story(' And here is one more thing about it, which takes a while.'), V(11)), after = at('pond.calm') + 5.5 / RATE;
  const later = (a, b, t = x => x.t) => a.length === b.length && a.every((x, i) => (t(x) <= after + .001 && !(x.what === 'line' && x.line === 'pond.ring') ? r2(t(b[i])) === t(x) : r2(t(b[i]) - t(x)) === 10));
  const evs = L => L.ev.filter(e => e.on !== 'trip_at' && !(e.what === 'ramp' && e.t < 6)), strip = L => evs(L).map(({ t, ...e }) => e);
  ok(!M.bad.length && later(evs(L), evs(M)) && same(strip(L), strip(M)) && later(L.chapters.slice(1), M.chapters.slice(1), c => c.a) && r2(M.marks.fell - L.marks.fell) === 10 && r2(M.marks.still - L.marks.still) === 10 && later(L.way, M.way) && M.stops.edge === L.stops.edge, 'eleven seconds more in the first line: everything after it is the same, ten seconds later; what comes before stays', [L.marks, M.marks]);

  // the script's own clock: the recording's seconds
  const R = lay({ ...story(), clock: 'recording', pace: { lead: 1.1, after: 1.1, tail: 1.1, silent: .3 } }, V()); ok(R.lines.find(l => l.name === 'pond.calm').t === 1 && R.lines.find(l => l.name === 'pond.ring').t === r2((1.1 + 5.5 + 1.1 + 1) / RATE) && R.marks.fell === r2((1.1 + 5.5 + 1.1 + 1 + .5) / RATE), 'clock: \'recording\': every second of the script is the recording\'s, what comes out the story\'s', R.marks);
}
// ---- a line nobody has measured
{
  const L = lay(story(), k => (k === 'pond.calm' ? { len: 5.5 } : null)); ok(L.lines.find(l => l.name === 'sea.all').measured === false && L.lines.find(l => l.name === 'pond.calm').asked, 'a line not measured is guessed, and it says so; so is a sentence asked for where only the length is known');
  const F = path.join(root, 'packages'), real = fs.readdirSync(F).filter(k => fs.existsSync(path.join(F, k, 'src', 'voice.json')) && fs.existsSync(path.join(F, k, 'src', 'script.mjs'))), off = [];
  for (const k of real) { const S = (await import(path.join(F, k, 'src', 'script.mjs'))).default, T = JSON.parse(fs.readFileSync(path.join(F, k, 'src', 'voice.json'), 'utf8')).lines; for (const l of lay(S).lines) if (l.say && T[l.name]) off.push(guess(l.say) - T[l.name][1]); }
  const rms = Math.sqrt(off.reduce((s, x) => s + x * x, 0) / off.length), most = Math.max(...off.map(Math.abs)); ok(real.length > 0 && rms < .6 && most < 2.5, `what the guess is worth: ${off.length} measured lines of ${real.length} stories, off by ${rms.toFixed(2)} s as a rule, ${most.toFixed(2)} at most`, off.length);
  ok(sentences('It is 1.5 m. <b>Is it?</b> Yes!').length === 3, 'sentences: a point in a number ends none');
}
// ---- the faults a maker makes, one at a time
{
  const S = f => { const s = story(); f(s); return lay(s, V()); }, on = it => S(s => s.chapters[0].on.ring.push(it));
  const F = [
    ['a line without words', S(s => { s.chapters[0].words += '\n empty ='; }), /pond\.empty: a line without words/],
    ['a say without words', S(s => { s.chapters[0].words += '\n last = Words.\n say = <b></b>'; }), /say without words/],
    ['a line named twice', S(s => { s.chapters[0].words += '\n ring = Again.'; }), /two lines of that name/],
    ['words that are no line', S(s => { s.chapters[0].words += '\n just words'; }), /no line of words/],
    ['a movement on no line', S(s => { s.chapters[0].on.rong = []; }), /on\.rong: no line of that name \(there are begin, title, calm, ring, credits, end\)/],
    ['a kind nobody knows', on([0, 'mvoe', 'a', 1, 2]), /no kind "mvoe" \(there are move, /],
    ['a movement said wrong', on([0, 'move', 'a']), /a move is \[when, 'move', param, how long, to/],
    ['a moment nobody can read', on(['ring + soon', 'mark', 'x']), /is no moment/],
    ['a line of another name', on(['rang+1', 'mark', 'x']), /no line rang/],
    ['a sentence it has not', on([':4', 'mark', 'x']), /has 1 sentence$/],
    ['a moment after the end', on([400, 'mark', 'x']), /after the story's end/],
    ['a mark given twice', on([3, 'mark', 'fell']), /two of the name fell/],
    ['a way that runs back', on([1, 'way', 'POND', 5, 'flat']), /the way runs back: pond\.ring, \[1, "way", "POND" \.\.\.\] at .* after pond\.ring, \[2, "way"/],
    ['a field nobody knows', S(s => { s.chapters[0].word = ''; }), /pond: no field word/],
  ];
  const lost = F.filter(([, L, re]) => !one(L, re)); ok(!lost.length, `${F.length} faults, each named once with its place`, lost.map(([w, L]) => [w, L.bad]));
  const T = on([1.5, 'move', 'pond_day', 1, 0]); ok(!T.bad.length && T.told.some(x => /pond_day begins to move at .* before its last move has ended/.test(x)), 'a movement that begins before the last one of its param has ended is told', T.told);
  { const no = S(s => { for (const c of s.chapters) for (const k in c.on) c.on[k] = c.on[k].filter(it => it[1] !== 'view'); }), has = S(() => {}); ok(no.told.some(x => /no view when the story begins.*\[0, 'view', 'trip\.default'\]/.test(x)) && !has.told.some(x => /no view/.test(x)), 'a story with no view to begin with is told so', [no.told, has.told]); }
  ok(words('a = " two"\nb = x', 'c').lines[0].panel === ' two' && read({}).bad.length === 1, 'words in quotes keep the space they begin with; no chapters is a fault');
}
// ---- a second typed where a mark belongs
{
  const F = [['TRIP.pose(175)', 1], ['update(S) { const at = S.trip_at || 0; u.v = at > 290 ? 1 : 0; }', 1], ['update(S) { const q = S.trip_at; u.v = sm(103, 104.6, q); }', 1], ['[130.9, 131.2].map(t => { TRIP.pose(t); })', 1], ['const a = S.trip_at - 280;', 1],
    ['TRIP.pose(MARK.low + 2.5)', 0], ['update(S) { const at = S.trip_at; u.v = at >= MARK.out ? 1 : at < 2 ? 3 : 0; } const at = 9, b = at > 7;', 0], ['TRIP.pose(999)', 0], ['TRIP.pose(175); // no story second: a test of the ruler', 0], ['// TRIP.pose(175)', 0]];
  const wrong = F.filter(([t, k]) => !!typedIn(t, 385).length !== !!k); ok(!wrong.length && typedIn('const VIEW = { low: { at: 175, w: 2 } };', 385, true).length === 1, 'a typed story second is found in five shapes and in explore mode\'s, and a mark, a length, a comment is none', wrong);
}
// ---- the way: the engine's own part, with places of our own
{
  const wayPath = new Function(`${partsOf(fs.readFileSync(path.join(root, 'tools/engine/e1_head.js'), 'utf8'), 'e1_head').wayPath}\nreturn wayPath;`)(), up = [0, 0, 0, 1];
  const calm = wayPath([[0, [0, 0, 0], 100, up], [5, [0, 0, 0], 100, up], [15, [0, 0, 0], 1, up], [20, [0, 0, 0], 1, up]], {}), fast = wayPath([[0, [0, 0, 0], 100, up], [5, [0, 0, 0], 100, up], [6, [500, 0, 0], .01, up], [20, [500, 0, 0], .01, up]], {});
  const most = (T, k) => Math.max(...speeds(T, 20).map(x => x[k])); ok(most(calm, 'width') < .5 && !leaps(calm, 20).length && most(fast, 'width') > 1.25 && most(fast, 'go') > 2.4, 'a quiet way is quiet, and one that falls ten thousandfold in a second is found', [most(calm, 'width'), leaps(calm, 20).length, most(fast, 'width'), most(fast, 'go')]);
}
// ---- the command on a story of its own: import, write, check, a file somebody edited
{
  const K = 'score-test-' + process.pid, D = path.join(TMP, 'packages', K), src = path.join(D, 'src'); fs.mkdirSync(path.join(src, 'sets'), { recursive: true });
  // (a tree of its own: the tools are the repository's, the packages the test's)
  for (const f of ['tools']) fs.symlinkSync(path.join(root, f), path.join(TMP, f), 'junction');
  const L = lay({ ...story(), way: undefined, chapters: story().chapters.map(c => ({ ...c, on: Object.fromEntries(Object.entries(c.on).map(([k, l]) => [k, l.filter(i => !['way', 'mark', 'stop', 'tempo'].includes(i[1]))])) })) }, V());
  const lines = Object.fromEntries(L.lines.filter(l => l.say).map(l => [l.name, [lineFp(l.say), ...LEN[l.name]]]));
  ok(!L.bad.length, 'the same story without a way', L.bad);
  const { write } = await import('./import.mjs'), { lookup, voiceOf } = { voiceOf: () => ({}), lookup: () => V() }, St = { key: K, dir: D, src, sj: { title: 'The pond' }, tl: { v: 1, about: 'x', chapters: L.chapters, start: L.start, ev: L.ev, narration: { sync: [[0, 0], [1, 1]], ends: {} } } };
  fs.writeFileSync(path.join(src, 'text.json'), JSON.stringify({ langs: ['en'], strings: Object.fromEntries([...L.chapters.map(c => ['ch.' + c.key, { en: c.name }]), ...L.lines.flatMap(l => [[l.name, { en: l.panel }], ...(l.say ? [[l.name + '.say', { en: l.say }]] : [])])]) }));
  const log = console.log, said = []; console.log = x => said.push(x); let code; try { code = await write(St, {}, { voiceOf, lookup, speak: () => lines, voiceText: () => JSON.stringify({ lines }) }); } finally { console.log = log; }
  ok(code === 0 && said.some(x => /the same, event for event/.test(x)), 'a timeline without a script: --import writes one that gives it back, event for event', said.join('\n'));
  const S = (await import(path.join(src, 'script.mjs'))).default, B = lay(S, V()); ok(same(canon({ v: 1, ...B }).ev, canon({ v: 1, ...L }).ev) && B.lines.every((l, i) => l.say === L.lines.find(x => x.name === l.name).say), 'and the words with it', B.bad);
}
// ---- the command itself, on the repository's own stories
{
  const run = (...a) => { const r = spawnSync(process.execPath, [path.join(root, 'tools/story/score.mjs'), ...a], { cwd: root, encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr }; };
  const no = run('hello'); ok(no.code !== 0 && /has no script/.test(no.text) && /--import/.test(no.text), 'a story without a script says how to get one', no.text);
  const t = run('soil3d', '--times'); ok(t.code === 0 && /mark cast/.test(t.text) && /every file was already/.test(t.text), '--times lists the lines and the marks', t.text.slice(0, 500));
}
// ---- the example of tools/story/README.md runs as it stands there
{
  const doc = fs.readFileSync(path.join(root, 'tools/story/README.md'), 'utf8').replace(/\r/g, ''), ex = (doc.slice(doc.indexOf('## The script')).match(/```js\n(export default [\s\S]*?)```/) || [])[1];
  if (!ex) ok(false, 'tools/story/README.md, "The script", has an example'); else { const f = path.join(TMP, 'example.mjs'); fs.writeFileSync(f, ex); const L = lay((await import(f)).default); ok(!L.bad.length && !L.told.length && L.ev.length > 5, 'the example of the README is a script without a fault', [L.bad, L.told]); }
}
console.log(`${n - bad} of ${n} checks ${bad ? 'passed, ' + bad + ' FAILED' : 'passed'}`); process.exitCode = bad ? 1 : 0;
