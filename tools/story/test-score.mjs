// The script of a story (tools/story/script.mjs, score.mjs, import.mjs, way.mjs, typed.mjs) without a browser or a voice: a small made-up story is read,
// laid out in time, made longer, imported again, and its faults planted one by one; the command runs on copies; and the two whole stories of
// tools/story/README.md are built word for word from what stands there. The scripts of the real stories: node tools/story/score.mjs --check.
// Everything is written in a folder of the test's own: nothing in the repository, which the last check holds.
//   node tools/story/test-score.mjs [--browser] [--keep]     (Node, some seconds; tools/test-own.mjs and the push tier run it. --browser: the README's two stories opened, played and
//                                                             explored as well, about two minutes, with PLAYWRIGHT_MODULE; --keep: the folder stays, and its name is said)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { root } from './lib.mjs';
import { args } from '../lib/args.mjs';
import { read, lay, words, guess, sentences, RATE, PACE, r2 } from './script.mjs';
import { typedIn } from './typed.mjs';
import { speeds, leaps } from './way.mjs';
import { partsOf } from '../engine/late.mjs';
import { lineFp } from '../voice/words.mjs';
import { check, canon } from '../engine/timeline.mjs';

const { values: O } = args({ tool: 'tools/story/test-score.mjs', usage: 'node tools/story/test-score.mjs [--browser] [--keep]', flags: { browser: { type: 'boolean', help: 'the README\'s two stories opened as well' }, keep: { type: 'boolean', help: 'the test\'s own folder stays' } } });
const TMP = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'score-test-'))), KEEP = O.keep; process.on('exit', () => { if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true }); else console.log(`kept: ${TMP}`); });
// (an app of its own: the folders are the repository's, looked at through a link; its files copies; packages/ the test's. The tools run from inside it, so whatever they write, they write there)
const APP = path.join(TMP, 'app'); fs.mkdirSync(path.join(APP, 'packages'), { recursive: true });
for (const e of fs.readdirSync(root, { withFileTypes: true })) if (e.isDirectory() ? !['packages', 'node_modules', 'relay', 'docs'].includes(e.name) && !e.name.startsWith('.') : e.isFile() && (O.browser ? /\.(js|json|html|css|webmanifest|png|svg|ico)$/ : /^(index\.html|version\.json|sw\.js)$/).test(e.name)) (e.isDirectory() ? fs.symlinkSync(path.join(root, e.name), path.join(APP, e.name), 'junction') : fs.copyFileSync(path.join(root, e.name), path.join(APP, e.name)));
// (links kept as they are would hide Playwright's own packages: its real place)
const PW = process.env.PLAYWRIGHT_MODULE, env = { ...process.env, ...(PW && /^(?:file:|[/\\]|\w:)/.test(PW) ? { PLAYWRIGHT_MODULE: pathToFileURL(fs.realpathSync(PW.startsWith('file:') ? fileURLToPath(PW) : PW)).href } : {}) };
const node = (file, ...a) => { const q = spawnSync(process.execPath, ['--preserve-symlinks', '--preserve-symlinks-main', path.join(APP, file), ...a], { cwd: APP, encoding: 'utf8', timeout: 400000, env }); return { code: q.status, text: q.stdout + q.stderr }; };
const F = (k, f) => path.join(APP, 'packages', k, f), get = f => fs.readFileSync(f, 'utf8'), put = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const ALL = () => fs.readdirSync(path.join(root, 'packages')).flatMap(k => ['src/script.mjs', 'src/timeline.json', 'src/text.json', 'src/voice.json', 'src/recording.json', 'src/sets/way.js', 'main.js'].map(f => path.join(root, 'packages', k, f))).concat(path.join(root, 'packages/index.json')).filter(f => fs.existsSync(f)).map(f => { const s = fs.statSync(f); return `${f} ${s.size} ${s.mtimeMs}`; }).join('\n'), BEFORE = ALL();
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
  // (one count: the voice is measured by the very pieces the script counts, each as the voice's own spelling has it)
  { const t = 'Some things, e.g. the wind, do it too. Look.'; ok(sentences(t).length === 2 && sentences('He asked: "Is it?" It was. Ärger gab es keinen.').length === 3 && !/\bre\.split\b|import re\b/.test(fs.readFileSync(path.join(root, 'tools/voice/sentences.py'), 'utf8')) && /P = todo\.map\(l => sentences\(l\.say\)\.map\(s => say\(s\)\)\)/.test(fs.readFileSync(path.join(root, 'tools/story/score.mjs'), 'utf8')), 'sentences: "e.g. the wind" ends none, and nobody counts them again', sentences(t)); }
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
    // (values: each with its chapter, its line and what belongs there)
    ['a lead written as words', S(s => { s.chapters[1].lead = '2'; }), /^sea: lead: "2": a number of seconds, 0 or more$/],
    ['a silence below nothing', S(s => { s.chapters[0].tail = -1; }), /^pond: tail: -1: a number of seconds/],
    ['a start that is no number', S(s => { s.chapters[0].start = { pond_day: 'late' }; }), /^pond: start\.pond_day: "late": a number/],
    ['a fade that runs back', on([0, 'show', 'pond', -2]), /^pond\.ring, \[0, "show", "pond" \.\.\.\]: a show is .*how long: seconds, 0 or more/],
    ['a label shorter than nothing', on([0, 'label', 'pond.ring', -2, 'x']), /^pond\.ring, \[0, "label".*a label is .*how long: seconds, 0 or more/],
    ['a movement until a moment gone by', on([0, 'move', 'pond_day', 'calm', 1]), /^pond\.ring, .*until "calm", [\d.]+ s before it begins$/],
    ['a movement past the end', S(s => { s.chapters[1].on.end = [[-.1, 'move', 'sea_wind', 30, 1]]; }), /^sea\.end, .*it still moves 29\.9 s after the story's end/],
    ['a movement to a word', on([0, 'move', 'pond_day', 1, 'abc']), /a move is \[when, 'move'/],
    ['one thing too many', on([0, 'jump', 'pond_day', 1, 'a note', 99]), /a jump is \[when, 'jump'/],
    ['a view\'s field misspelt', on([0, 'view', 'pond.wide', { spn: 4 }]), /a view is \[when, 'view', 'set\.view', \(\{ spin, ease, nudge \} or a note\)\]/],
    ['a label at no place', on([0, 'label', 'pond', 3, 'x']), /a label is \[when, 'label', 'set\.place'/],
    ['Say with a capital', S(s => { s.chapters[1].words += '\n Say = Hello.'; }), /^sea: "Say = Hello\.": the voice's words are written say = , in small letters$/],
    ['a way by another param', S(s => { s.way.param = 'view_at'; }), /^way\.param: "view_at": the way runs by trip_at/],
    ['a sound\'s place that is none', S(s => { s.sound = 'the pond'; }), /^sound: "the pond": 'set\.place'/],
  ];
  const lost = F.filter(([, L, re]) => !one(L, re)); ok(!lost.length, `${F.length} faults, each named once with its place`, lost.map(([w, L]) => [w, L.bad]));
  // (a place is a word, a point and a word: a note may have a point in it)
  const C = [[[0, 'sound', 'drop', 'a stone, about 1.5 m off'], 'pond', 'center', 'a stone, about 1.5 m off'], [[0, 'sound', 'drop', 'sea.edge', 'it falls'], 'sea', 'edge', 'it falls'], [[0, 'sound', 'drop', { gain: .5 }, 'at 1.5 m'], 'pond', 'center', 'at 1.5 m'], [[0, 'sound', 'drop', ''], undefined, undefined, undefined]].map(([it, ...w]) => [on(it), w, it]).filter(([L, w]) => { const e = L.ev.filter(e => e.what === 'cue').pop(); return L.bad.length || !L.ev.some(e => e.what === 'cue' && same([e.set, e.at, e.note], w)); });
  ok(!C.length, 'a sound: its place, or a note with a full stop in it', C.map(([L, , it]) => [it, L.bad]));
  const T = on([1.5, 'move', 'pond_day', 1, 0]); ok(!T.bad.length && T.told.some(x => /pond_day begins to move at .* before its last move has ended/.test(x)), 'a movement that begins before the last one of its param has ended is told', T.told);
  { const no = S(s => { for (const c of s.chapters) for (const k in c.on) c.on[k] = c.on[k].filter(it => it[1] !== 'view'); }), has = S(() => {}); ok(no.told.some(x => /no view when the story begins.*\[0, 'view', 'trip\.default'\]/.test(x)) && !has.told.some(x => /no view/.test(x)), 'a story with no view to begin with is told so', [no.told, has.told]); }
  ok(words('a = " two"\nb = x', 'c').lines[0].panel === ' two' && read({}).bad.length === 1, 'words in quotes keep the space they begin with; no chapters is a fault');
}
// ---- a second typed where a mark belongs
{
  const F = [['TRIP.pose(175)', 1], ['update(S) { const at = S.trip_at ?? 0; u.v = at > 290; }', 1], ['update(S) { const { a, trip_at } = S; u.v = trip_at > 290; }', 1], ['update(S) { const at = S.trip_at, k = smooth(at, 103, 105); }', 1], ['update(S) { const at = S.trip_at; u.v = K.win(at, 103, 110); }', 1], ['update(S) { const at = S.trip_at; u.v = at - .5 > 290; }', 1], ['update(S) { const at = S.trip_at; u.v = at - .5 > MARK.x; k = lerp(at, 0, 1); }', 0], ['update(S) { const at = S.trip_at || 0; u.v = at > 290 ? 1 : 0; }', 1], ['update(S) { const q = S.trip_at; u.v = sm(103, 104.6, q); }', 1], ['[130.9, 131.2].map(t => { TRIP.pose(t); })', 1], ['const a = S.trip_at - 280;', 1],
    ['TRIP.pose(MARK.low + 2.5)', 0], ['update(S) { const at = S.trip_at; u.v = at >= MARK.out ? 1 : at < 2 ? 3 : 0; } const at = 9, b = at > 7;', 0], ['TRIP.pose(999)', 0], ['TRIP.pose(175); // no story second: a test of the ruler', 0], ['// TRIP.pose(175)', 0]];
  const wrong = F.filter(([t, k]) => !!typedIn(t, 385).length !== !!k); ok(!wrong.length && typedIn('const VIEW = { low: { at: 175, w: 2 } };', 385, true).length === 1, 'a typed story second is found in ten shapes and in explore mode\'s, and a mark, a length, a comment is none', wrong);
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
// ---- the command itself, on a copy of a story that has all: a script, a voice, a way, a recording
{
  const K = 'soil3d', from = path.join(root, 'packages', K), score = (...a) => node('tools/story/score.mjs', K, ...a), f = x => F(K, 'src/' + x), swap = (x, a, b) => { const t = get(f(x)); if (!t.includes(a)) throw new Error(`${x}: no ${a}`); put(f(x), t.replace(a, b)); };
  for (const d of ['src', 'audio']) fs.cpSync(path.join(from, d), F(K, d), { recursive: true }); fs.copyFileSync(path.join(from, 'story.json'), F(K, 'story.json'));
  const FILES = ['timeline.json', 'text.json', 'sets/way.js'], was = FILES.map(x => get(f(x))), now = () => FILES.every((x, i) => get(f(x)) === was[i]);
  put(F('bare', 'story.json'), '{"key":"bare","title":"Bare"}'); const no = node('tools/story/score.mjs', 'bare'); ok(no.code !== 0 && /has no script/.test(no.text) && /--import/.test(no.text), 'a story without a script says how to get one', no.text);
  const t = score('--check'); ok(t.code === 0 && now(), 'a story in step: --check says so and writes nothing', t.text);
  // (--times and --way look)
  swap('text.json', 'It looks full.', 'It looked full.'); const T = score('--times'), W = score('--way'), C = score('--check');
  ok(T.code === 0 && /mark cast/.test(T.text) && /not what the script says yet \(src\/text\.json\), and nothing is written here/.test(T.text) && W.code === 0 && C.code === 1 && /src\/text\.json \(sack\./.test(C.text) && /It looked full\./.test(get(f('text.json'))), '--times lists the lines and the marks, --way the way; a file somebody edited stays as it is, and they say so', T.text.slice(-600) + C.text);
  const back = score(); ok(back.code === 0 && now(), 'the plain run writes the file back', back.text);
  // (a recording made for other times: said each time, and --check fails; the pause put back, all is as it was, the table too)
  const S = get(f('script.mjs')); swap('script.mjs', '[.7]', '[3]'); const p1 = score(), p2 = score(), p3 = score('--check'), said = /the recording \(audio\/narration\.mp3\) was made for other times: chapter sack runs from 0 to/;
  ok([p1, p2, p3].every(x => said.test(x.text)) && p1.code === 0 && p3.code === 1 && same(JSON.parse(get(f('timeline.json'))).narration.ends, {}), 'a pause made longer: the recording no longer fits, said at every run, and --check fails', [p1, p2, p3].map(x => x.text.slice(-700)).join('\n--\n'));
  put(f('script.mjs'), S); const p4 = score(), p5 = score('--check'); ok(p5.code === 0 && now() && !said.test(p4.text), 'the pause put back: the recording\'s table is back too', p5.text);
  // (within a chapter: its length stays, one line comes at another moment)
  { const rec = JSON.parse(get(f('recording.json'))); rec.langs.en.at.sack[1] = r2(rec.langs.en.at.sack[1] - .4); put(f('recording.json'), JSON.stringify(rec)); const q = score('--check'); ok(q.code === 1 && /made for other times: 1 line comes at another moment, first sack's/.test(q.text), 'a line that moved within its chapter is found too', q.text); put(f('recording.json'), get(path.join(from, 'src/recording.json'))); }
  // (a story still being made has no recording: no fault)
  fs.renameSync(F(K, 'audio/narration.mp3'), F(K, 'audio/away')); swap('script.mjs', '[.7]', '[3]'); const n1 = score(), n2 = score('--check'); ok(n2.code === 0 && !/recording \(audio/.test(n1.text), 'without a recording nothing is asked for', n2.text); fs.renameSync(F(K, 'audio/away'), F(K, 'audio/narration.mp3')); put(f('script.mjs'), S); score();
  // (sets/way.js: a file by another hand is left alone; a script that needs none any more empties it)
  put(f('sets/way.js'), 'const MARK = { mine: 1 };\n'); const h = score(); ok(h.code !== 0 && /src\/sets\/way\.js was not written by this tool/.test(h.text) && get(f('sets/way.js')) === 'const MARK = { mine: 1 };\n', 'a sets/way.js written by hand is not written over', h.text); put(f('sets/way.js'), was[2]);
  // (a slip of the pen, a broken file: a sentence with its line)
  put(f('script.mjs'), S.replace('export default {', 'export default {\n  start: { a: 1 \n  sound: 3,')); const e1 = score(); ok(e1.code !== 0 && /src\/script\.mjs:\d+: /.test(e1.text) && !/at async|node:internal/.test(e1.text), 'a script that is no JavaScript: its file and line', e1.text);
  put(f('script.mjs'), S.replace('export default {', 'const X = nowhere.at;\nexport default {')); const e2 = score(), ln = S.slice(0, S.indexOf('export default {')).split('\n').length; ok(e2.code !== 0 && e2.text.includes(`src/script.mjs:${ln}: nowhere is not defined`) && !/node:internal/.test(e2.text), 'a name it has not: likewise', e2.text); put(f('script.mjs'), S);
  const v = get(f('voice.json')); put(f('voice.json'), v.slice(0, 300)); const e3 = score(); put(f('voice.json'), '{"lines":{"sack.wheat":["x","2"]}}'); const e4 = score(); ok(e3.code !== 0 && /src\/voice\.json(:\d+)? is not JSON: /.test(e3.text) && !/node:internal/.test(e3.text + e4.text) && /src\/voice\.json: the line sack\.wheat is /.test(e4.text), 'a broken voice.json: likewise', e3.text + e4.text); put(f('voice.json'), v);
}
// ---- a small story of its own: a line an 'ev' brings in, two languages, a last mark dropped
{
  const K = 'tiny', f = x => F(K, 'src/' + x), run = (...a) => node('tools/story/score.mjs', K, ...a), script = (words, on = '') => `export default { chapters: [{ key: 'a', name: 'A', words: \`\n${words}\n\`, on: { begin: [[0, 'view', 'q.wide'], ${on}] } }] };\n`, X = () => JSON.parse(get(f('text.json')));
  put(F(K, 'story.json'), '{"key":"tiny","title":"Tiny"}');
  put(f('script.mjs'), script('one = One.\n  say = This is one. And more.', "[1, 'ev', { on: 'panel', what: 'line', line: 'a.extra' }], [2, 'mark', 'there']")); put(f('text.json'), JSON.stringify({ langs: ['en', 'de'], strings: { 'a.extra': { en: 'Extra', de: 'Mehr' } } }));
  const r1 = run(), r2_ = run(), r3 = run(); ok(X().strings['a.extra'] && X().strings['a.extra'].de === 'Mehr' && r3.code === 0 && /no words yet in another language, which the build will ask for: ch\.a \(de\)/.test(r1.text), 'a line an ev item brings in keeps its words, run after run', r2_.text + JSON.stringify(X().strings));
  { const x = X(); x.strings['a.one'].de = 'Eins.'; x.strings['a.one.say'].de = 'Das ist eins.'; x.strings['ch.a'].de = 'A'; put(f('text.json'), JSON.stringify(x)); }
  put(f('script.mjs'), script('one = One stone.\n  say = This is one. And more.', "[2, 'mark', 'there']")); const s1 = run(); ok(/1 line has new words, and still the old ones in the other language .*a\.one \(de: "Eins\."\)/.test(s1.text) && /taken out with their lines, in the other language too .*a\.extra \(de: "Mehr"\)/.test(s1.text) && X().strings['a.one'].de === 'Eins.' && !X().strings['a.extra'], 'new words in the first language, a line gone: the other language\'s are named', s1.text);
  put(f('script.mjs'), script('uno = One stone.\n  say = This is one. And more.', "[2, 'mark', 'there']")); const s2 = run(); ok(/the same words under another name, and their other language with them: a\.one is a\.uno, a\.one\.say is a\.uno\.say/.test(s2.text) && X().strings['a.uno'].de === 'Eins.' && X().strings['a.uno.say'].de === 'Das ist eins.', 'a line that only got another name takes its translation along', s2.text);
  put(f('script.mjs'), script('uno = One stone.\n  say = This is one. And more.')); const s3 = run(), s4 = run('--check'); ok(s4.code === 0 && !/MARK/.test(get(f('sets/way.js'))), 'the last mark dropped: sets/way.js is left with its first line alone, and --check is content', s3.text + s4.text);
}
// ---- a film story (the film starter, in a folder of its own): the panel's order, a script without a tempo, a stop, a place or a label's moments that are wrong
{
  const K = 'starter-film', from = path.join(root, 'packages', K), f = x => F(K, 'src/' + x), score = (...a) => node('tools/story/score.mjs', K, ...a), build = () => node(`packages/${K}/src/build.mjs`); fs.cpSync(from, F(K, ''), { recursive: true });
  const S = get(f('script.mjs')), order = () => Object.keys(JSON.parse(get(f('text.json'))).strings).filter(k => /^cell\.[a-z]+$/.test(k)).join(' '), was = order(), T0 = get(f('text.json'));
  const L = S.split('\n'), i = L.findIndex(l => /^ +hero = /.test(l)), j = L.findIndex(l => /^ +ferry = /.test(l)); put(f('script.mjs'), [...L.slice(0, i), ...L.slice(j, j + 2), ...L.slice(i, j), ...L.slice(j + 2)].join('\n'));
  const o1 = score('--check'), o2 = score(), now = order(), o3 = score('--check'); ok(j === i + 2 && was === 'cell.title cell.lede cell.hero cell.ferry cell.in cell.credits' && o1.code === 1 && o2.code === 0 && now === 'cell.title cell.lede cell.ferry cell.hero cell.in cell.credits' && o3.code === 0, 'two lines swapped in the script are swapped on the panel', [was, now, o3.text]);
  put(f('script.mjs'), S); score(); ok(get(f('text.json')) === T0 && !/nobody reads stop/.test(score('--check').text), 'swapped back, the file is as it was; explore mode reads every stop');
  { const X = JSON.parse(T0), E = Object.entries(X.strings), a = E.findIndex(e => e[0] === 'cell.hero'), b = E.findIndex(e => e[0] === 'cell.ferry'); [E[a], E[b]] = [E[b], E[a]]; put(f('text.json'), JSON.stringify({ ...X, strings: Object.fromEntries(E) })); const q = score('--check'); ok(q.code === 1 && /src\/text\.json \(the order of its lines, which is the panel's: cell\.ferry stands elsewhere in the script\)/.test(q.text), '--check refuses another order', q.text); put(f('text.json'), T0); }
  put(f('script.mjs'), S.split('\n').map(l => l.replace(/,? *\[[\d.]+, 'tempo', '[a-z]*'\]/g, '')).join('\n')); const t = score(), w = get(f('sets/way.js')), b = build(); ok(!/'tempo'/.test(get(f('script.mjs'))) && t.code === 0 && /^const TEMPO = \[\[0, ''\]\];$/m.test(w) && b.code === 0, 'a script that says no tempo: the ruler has one that tells nothing', [t.text, w, b.text]);
  put(f('script.mjs'), S); score(); const W = get(f('sets/world.js')); put(f('sets/world.js'), W.replace('WAY({ CELL, SITE,', 'WAY({ CELL,')); const p = score('--way'), pb = build();
  ok(p.code !== 0 && /src\/sets\/world\.js does not run by itself with sets\/way\.js: the way of the view: its place \d+, at [\d.]+ s, lacks what is looked at/.test(p.text) && !/node:internal|at rawAt/.test(p.text) && pb.code === 1 && /makes the way of the view without SITE/.test(pb.text), 'a place the script names and world.js lacks: a sentence, from --way and from the build', p.text + pb.text); put(f('sets/world.js'), W);
}
// ---- the two whole stories of tools/story/README.md, word for word: the starter it names, its blocks over it (the first line of each names the file), its commands
{
  const doc = fs.readFileSync(path.join(root, 'tools/story/README.md'), 'utf8').replace(/\r/g, '');
  fs.renameSync(path.join(APP, 'packages'), path.join(TMP, 'packages-before')); fs.mkdirSync(path.join(APP, 'packages'));   // (an app of these two alone)
  for (const [what, head] of [['the whole story', '### A whole story, file by file\n'], ['the way of the view', '### The way of the view\n']]) {
    const i = doc.indexOf(head), part = doc.slice(i, doc.indexOf('\n### ', i + 5)), make = /`node tools\/packages\/new\.mjs ([a-z]+) ([^`]*)`/.exec(part); if (i < 0 || !make) { ok(false, `tools/story/README.md, "${head.trim()}", names its starter`); continue; }
    const K = make[1], made = node('tools/packages/new.mjs', K, ...make[2].match(/"[^"]*"|\S+/g).map(x => x.replace(/"/g, '')), '--root', APP); if (made.code) { ok(false, `${what}: the starter`, made.text); continue; }
    const files = [];
    for (const [, code] of part.matchAll(/```(?:js|json)\n(\/\/ (?:src\/|story\.json)[\s\S]*?)```/g)) {
      const line = code.slice(0, code.indexOf('\n')), file = /^\/\/ ([\w./]+)/.exec(line)[1], text = code.slice(line.length + 1); files.push(file);
      if (/, the line of that name/.test(line)) { const q = /^\s*(?:const )?"?(\w+)"?/.exec(text)[1], t = get(F(K, file)), re = new RegExp(`^\\s*(?:const )?"?${q}"?\\s*[:=].*$`, 'm'); if (!re.test(t)) ok(false, `${what}: ${file} has a line ${q}`); put(F(K, file), t.replace(re, () => text.trimEnd())); } else put(F(K, file), text);
    }
    const s = node('tools/story/score.mjs', K), c = node('tools/story/score.mjs', K, '--check'), b = node(`packages/${K}/src/build.mjs`), x = node('tools/packages/scan.mjs', '--root', APP), k = node('tools/packages/check.mjs', `packages/${K}`);
    ok(files.length > 5 && s.code === 0 && !/^ {2}(?!node )/m.test(s.text.replace(/^ {2}\d+ lines? .*(not measured|guessed).*$/gm, '')) && c.code === 0 && b.code === 0 && !/warning/i.test(b.text) && x.code === 0 && k.code === 0, `${what}: ${files.length} files of the README, laid out, built and checked without a word against it`, [s, c, b, x, k].map(q => q.code + ' ' + q.text).join('\n--\n').slice(0, 3000));
    if (head.includes('way')) { const w = node('tools/story/score.mjs', K, '--way'); ok(w.code === 0 && /nowhere too fast, and no leap/.test(w.text), `${what}: nowhere too fast`, w.text); }
    const warned = k.text.split('\n').filter(l => /^warn /.test(l) && !/FILL IN/.test(l)); ok(!warned.length, `${what}: no warning but the starter's own FILL IN`, warned.join('\n'));
    if (O.browser) { const l = node('tools/packages/check.mjs', `packages/${K}`, '--load'), w = l.text.split('\n').filter(q => /^(warn|FAIL) /.test(q) && !/FILL IN/.test(q)); ok(l.code === 0 && !w.length, `${what}: opened, played and explored`, w.join('\n') || l.text.slice(-1500)); }
  }
}
ok(ALL() === BEFORE, 'nothing in the repository was written');
console.log(`${n - bad} of ${n} checks ${bad ? 'passed, ' + bad + ' FAILED' : 'passed'}`); process.exitCode = bad ? 1 : 0;
