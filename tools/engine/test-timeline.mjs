// node tools/engine/test-timeline.mjs [--keep]
// The timeline as data (step 16, slice P1-9; tools/engine/SPEC.md, "The timeline as data"), in Node: reading and writing
// it (tools/engine/timeline.mjs, which runs the story's own TL_KINDS and tlNorm from tools/engine/e3_story.js) and baking a
// copy's timing back (tools/engine/bake.mjs), writing only into a folder of the system's temporary files (a made-up app
// holding hello's src/timeline.json), which it removes when it ends (--keep leaves it; the last line names it):
// - norm: events sorted by time (ties in their order), fields in their kind's order, times and lengths to the millisecond,
//   a show's or hide's length 1 when unsaid, a lane kind's on filled in; refused, each with its reason: no such kind, a
//   missing or unknown field, a time out of range, a $value the story does not give, a bad lane;
// - check: hello's file has no fault; a file's faults named (its form, an unknown field, chapters that overlap, start, an
//   event by its place);
// - the fingerprint: the same for the same timeline in another key order, spacing, event order or about; another for an
//   event moved by a millisecond; format writes hello's file byte for byte, and its output reads back to the same print;
//   the build's line (pasteText) found again (extract) with that print, and hello's main.js holds its file's;
// - bake: the differences printed (moved, added, removed) and nothing written by --dry; --check says not yet, then holds;
//   the file written in its one form with the copy's events; a copy's layout.json, its arrangement or its timeline read;
//   from the relay (an in-process one: the password sent as a header, never printed; 401 and 404 said); refused with
//   nothing written: a copy made on another timeline, an event that is not one, a set, param, panel line or $value the
//   story's own timeline does not name, a panel line twice, a copy of another story, a copy with no timing.
import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { FILE, KINDS, norm, check, fp, read, pasteText, extract, format } from './timeline.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const KEEP = process.argv.includes('--keep');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + String(more).slice(0, 600) : '')); } };
const J = x => JSON.stringify(x);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'timeline-'));

// ---- norm
{
  const r = norm([
    { t: 2, on: 'a', what: 'show' },
    { t: 1.00049, on: 'p', what: 'ramp', to: 1, from: 0, dur: 2.00049 },
    { t: 1, what: 'line', line: 'x.title', dur: 3 },
    { t: 1, what: 'cue', name: 'pop' },
    { t: 0, on: 'p', what: 'key', v: '$L1' },
  ]);
  ok(!r.bad.length, 'norm: a good list has no fault', J(r.bad));
  ok(J(r.ev.map(e => e.what)) === J(['key', 'ramp', 'line', 'cue', 'show']), 'norm: sorted by time, ties in their order', J(r.ev));
  ok(J(r.ev[1]) === J({ t: 1, on: 'p', what: 'ramp', dur: 2, from: 0, to: 1 }), 'norm: fields in the kind\'s order, to the millisecond', J(r.ev[1]));
  ok(r.ev[4].dur === 1, 'norm: a show\'s length 1 when unsaid');
  ok(r.ev[2].on === 'panel' && r.ev[3].on === 'sound', 'norm: a lane kind\'s on filled in', J(r.ev));
  const bad = norm([
    { t: 1, on: 'a', what: 'fly' }, { t: 1, on: 'p', what: 'ramp', from: 0 }, { t: 1, on: 'a', what: 'show', colour: 1 },
    { t: -1, on: 'a', what: 'show' }, { t: 40000, on: 'a', what: 'show' }, { t: 1, on: 'p', what: 'key', v: '$NOPE' },
    { t: 1, on: 'camera2', what: 'cam', set: 'x' }, { t: 1, on: '1bad', what: 'show' }, 'x', { t: 1, what: 'line', line: 'a b' },
  ], new Set(['L1']));
  ok(bad.ev.length === 0 && bad.bad.length === 10, 'norm: ten bad events, ten faults', J(bad));
  const why = Object.fromEntries(bad.bad.map(b => [b.i, b.why]));
  ok(/is none of show, hide/.test(why[0]) && /dur, to: missing/.test(why[1]) && /colour: no field of a show/.test(why[2]) && /^t: /.test(why[3]) && /^t: /.test(why[4])
    && /^v: "\$NOPE" is not one/.test(why[5]) && /on: camera for a cam/.test(why[6]) && /on: a set/.test(why[7]) && why[8] === 'not an event' && /^line: /.test(why[9]), 'norm: each fault\'s reason', J(why));
  ok(J(Object.keys(KINDS)) === J(['show', 'hide', 'ramp', 'key', 'jump', 'cam', 'label', 'line', 'cue']), 'the kinds a timeline holds', J(Object.keys(KINDS)));
}

// ---- check, the fingerprint, format, the build's line
const HSRC = path.join(ROOT, 'packages', 'hello', 'src'), H = read(HSRC), HD = H.data;
{
  ok(H && !check(HD).length, 'check: hello\'s src/timeline.json has no fault', H && J(check(HD)));
  const f = check({ v: 2, chapters: [{ key: 'a', name: 'A', a: 0, b: 10 }, { key: 'b', name: 'B', a: 5, b: 20 }], start: { p: 'x' }, ev: [{ t: 1, on: 'a', what: 'fly' }], extra: 1 });
  ok(f.some(m => /^v: 1/.test(m)) && f.some(m => /^extra: no field/.test(m)) && f.some(m => /chapters\[1\] \(b\) starts before a ends/.test(m)) && f.some(m => /^start:/.test(m)) && f.some(m => /^ev\[0\] \(fly a 1 s\): what:/.test(m)), 'check: a file\'s faults named', J(f));
  const shuffled = JSON.parse(J(HD));
  // (events at one time keep their order: it is the order they are made in; the times' groups reversed, each event's keys too)
  const groups = [...new Set(shuffled.ev.map(e => e.t))].map(t => shuffled.ev.filter(e => e.t === t));
  shuffled.ev = groups.reverse().flat().map(e => Object.fromEntries(Object.entries(e).reverse()));
  shuffled.about = 'another about';
  ok(fp(shuffled) === fp(HD), 'fp: the same in another key order, event order (ties in theirs) and about');
  const moved = JSON.parse(J(HD)); moved.ev[5].t += 0.001;
  ok(fp(moved) !== fp(HD), 'fp: another for an event moved by a millisecond');
  ok(/^[0-9a-f]{8}$/.test(fp(HD)), 'fp: eight hex digits', fp(HD));
  ok(format(HD) === H.text, 'format: writes hello\'s file byte for byte (the file is in its one form)');
  ok(fp(JSON.parse(format(shuffled))) === fp(HD) && format(shuffled) === format(HD).replace(J(HD.about), J('another about')), 'format: another order written in the one form, read back to the same print');
  const x = extract('// x\n' + pasteText(HD) + 'more();\n');
  ok(x && x.fp === fp(HD) && J(x.ev) === J(norm(HD.ev).ev) && J(x.chapters) === J(HD.chapters) && J(x.start) === J(HD.start), 'pasteText and extract: the line found again, with its print', J(x && x.fp));
  const main = extract(fs.readFileSync(path.join(ROOT, 'packages', 'hello', 'main.js'), 'utf8'));
  ok(main && main.fp === fp(HD), 'hello\'s main.js holds its src/timeline.json (its print)', main && main.fp);
  ok(extract('const TIMELINE = {not json};') === null && extract('nothing') === null, 'extract: null where there is none');
  const bd = path.join(TMP, 'badsrc'); fs.mkdirSync(bd);
  fs.writeFileSync(path.join(bd, FILE), J(Object.assign({}, HD, { ev: HD.ev.concat([{ t: 3, on: 'p', what: 'ramp' }]) })));
  let msg = ''; try { read(bd); } catch (e) { msg = e.message; }
  ok(new RegExp(`^src/${FILE}:\\n  ev\\[${HD.ev.length}\\] \\(ramp p 3 s\\): dur, from, to: missing`).test(msg), 'read: a file with a fault throws with it (the build fails so)', msg);
  ok(read(path.join(TMP, 'none')) === null, 'read: null for a story with no file');
}

// ---- bake (into a made-up app: hello's src/timeline.json)
const APP = path.join(TMP, 'app'), ASRC = path.join(APP, 'packages', 'hello', 'src'), AF = path.join(ASRC, FILE);
fs.mkdirSync(ASRC, { recursive: true });
fs.copyFileSync(path.join(HSRC, FILE), AF);
const bake = (args, env) => spawnSync(process.execPath, [path.join(HERE, 'bake.mjs'), 'hello', '--root', APP, ...args], { encoding: 'utf8', env: Object.assign({}, process.env, { NOTES_TOKEN: '', BAKE_TOKEN: '' }, env || {}) });
const own = norm(HD.ev).ev, F = fp(HD), w = (n, o) => { const f = path.join(TMP, n); fs.writeFileSync(f, J(o)); return f; };
const ev = JSON.parse(J(own));
const iLine = ev.findIndex(e => e.what === 'line'), iCam = ev.findIndex(e => e.what === 'cam'), iRamp = ev.findIndex(e => e.what === 'ramp' && e.dur > 0);
ev[iLine].t += 1.5; ev[iCam].t += 0.25; ev[iRamp].dur += 0.5;
const copied = Object.assign({}, ev[iRamp], { t: ev[iRamp].t + 2 }), gone = ev.splice(ev.findIndex(e => e.what === 'cue'), 1)[0];
ev.push(copied);
const want = norm(ev).ev;
const arr = w('arr.json', { v: 1, key: 'hello', labels: { x: 1 }, timeline: { v: 1, from: F, ev } });
const before = fs.readFileSync(AF, 'utf8');
{
  const d = bake(['--file', arr, '--dry']);
  ok(d.status === 0 && fs.readFileSync(AF, 'utf8') === before, 'bake --dry: exit 0, nothing written', d.stdout + d.stderr);
  ok(/5 changes, \d+ events as they were/.test(d.stdout), 'bake --dry: the count of changes', d.stdout);
  ok(new RegExp(`moved    line ${own[iLine].line}: at ${own[iLine].t} s -> ${own[iLine].t + 1.5} s \\(\\+1\\.5 s\\)`).test(d.stdout), 'bake --dry: a moved line', d.stdout);
  ok(/moved    cam .*\(\+0\.25 s\)/.test(d.stdout) && new RegExp(`moved    ramp ${own[iRamp].on}: for ${own[iRamp].dur} s -> ${own[iRamp].dur + 0.5} s`).test(d.stdout), 'bake --dry: a moved camera, a longer ramp', d.stdout);
  ok(new RegExp(`added    ramp ${copied.on} at ${copied.t} s`).test(d.stdout) && new RegExp(`removed  cue ${gone.name} at ${gone.t} s`).test(d.stdout), 'bake --dry: an added and a removed event', d.stdout);
  ok(/not baked \(the copy's own, not timing\): labels/.test(d.stdout), 'bake: the copy\'s other edits named, not baked', d.stdout);
  const c1 = bake(['--file', arr, '--check']);
  ok(c1.status === 1 && /does not hold this timing yet/.test(c1.stderr), 'bake --check: exit 1 before', c1.stdout + c1.stderr);
  const b = bake(['--file', arr]);
  const after = fs.readFileSync(AF, 'utf8'), nd = JSON.parse(after);
  ok(b.status === 0 && /wrote .*timeline\.json \(fingerprint [0-9a-f]{8}\)/.test(b.stdout), 'bake: written', b.stdout + b.stderr);
  ok(J(nd.ev) === J(want) && J(nd.chapters) === J(HD.chapters) && J(nd.start) === J(HD.start) && nd.about === HD.about && after === format(nd), 'bake: the copy\'s events, the story\'s chapters, start and about, in the one form');
  const c2 = bake(['--file', arr, '--check']);
  ok(c2.status === 1 && /made on another timeline/.test(c2.stderr), 'bake --check after: the copy\'s from is no longer the story\'s (the story now holds its timing)', c2.stdout + c2.stderr);
  fs.writeFileSync(AF, before);
  // the three forms of a file, and --check holding once written
  for (const [n, o] of [['layout', { studio: 1, scene: 'hello-copy', story: { v: 1, key: 'hello', timeline: { v: 1, from: F, ev } } }], ['timeline', { v: 1, from: F, ev }]]) {
    const r = bake(['--file', w(n + '.json', o), '--dry']);
    ok(r.status === 0 && /5 changes/.test(r.stdout), `bake: a copy's ${n} read`, r.stdout + r.stderr);
  }
  const same = bake(['--file', w('same.json', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: own } }), '--check']);
  ok(same.status === 0 && /no change/.test(same.stdout) && /holds this timing/.test(same.stdout), 'bake --check: a timing equal to the story\'s holds', same.stdout + same.stderr);
}
// refused, nothing written
{
  const refuse = (n, o, re, what) => { const r = bake(['--file', w(n + '.json', o)]); ok(r.status === 1 && re.test(r.stderr) && fs.readFileSync(AF, 'utf8') === before, 'bake refuses ' + what, r.stdout + r.stderr); };
  refuse('old', { v: 1, key: 'hello', timeline: { v: 1, from: 'deadbeef', ev } }, /made on another timeline of hello \(fingerprint deadbeef; the story's src\/timeline\.json is now [0-9a-f]{8}\): nothing baked/, 'a copy made on another timeline');
  refuse('fly', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: ev.concat([{ t: 2, on: 'x', what: 'fly' }]) } }, /1 event cannot be written back into hello; nothing baked:\n {2}ev\[\d+\] \(fly x 2 s\): what: "fly" is none of/, 'an event that is not one');
  refuse('set', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: ev.concat([{ t: 2, on: 'nosuch', what: 'show' }, { t: 3, on: 'noparam', what: 'key', v: 1 }, { t: 4, what: 'line', line: 'no.line' }, { t: 5, what: 'cam', set: 'noset' }, { t: 6, on: Object.keys(HD.start)[0], what: 'key', v: '$NOVAL' }]) } },
    /5 events cannot.*set nosuch: not in the story's own timeline.*param noparam.*panel line no\.line.*set noset.*value \$NOVAL/s, 'a set, param, panel line, set and $value the story\'s own timeline does not name');
  refuse('twice', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: ev.concat([Object.assign({}, own[iLine], { t: 30 })]) } }, /panel line [\w.]+: shown twice/, 'a panel line twice');
  refuse('other', { v: 1, key: 'soil', timeline: { v: 1, from: F, ev } }, /a copy of soil, not of hello/, 'a copy of another story');
  refuse('none', { v: 1, key: 'hello', labels: {} }, /no timing/, 'a copy with no timing');
  const nf = spawnSync(process.execPath, [path.join(HERE, 'bake.mjs'), 'nostory', '--root', APP], { encoding: 'utf8' });
  ok(nf.status === 2 && /nostory: no src\/timeline\.json: its timeline is code, not data/.test(nf.stderr), 'bake refuses a story whose timeline is code', nf.stderr);
}
// from a relay: GET /api/scenes/<copy>, the password as a header only
{
  const SECRET = 'tok-' + Math.random().toString(36).slice(2), seen = [];
  const srv = http.createServer((q, s) => {
    seen.push([q.url, q.headers.authorization || '']);
    if (q.headers.authorization !== 'Bearer ' + SECRET) { s.writeHead(401); s.end('{"error":"password"}'); return; }
    if (q.url === '/api/scenes/hello-copy') { s.writeHead(200, { 'Content-Type': 'application/json' }); s.end(J({ name: 'hello-copy', layout: { studio: 1, story: { v: 1, key: 'hello', timeline: { v: 1, from: F, ev } } } })); return; }
    s.writeHead(404); s.end('{}');
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + srv.address().port;
  const run = (args, env) => new Promise(res => { const p = spawn(process.execPath, [path.join(HERE, 'bake.mjs'), 'hello', '--root', APP, '--relay', url, ...args], { env: Object.assign({}, process.env, { NOTES_TOKEN: '', BAKE_TOKEN: '' }, env || {}) }); let o = '', e = ''; p.stdout.on('data', d => { o += d; }); p.stderr.on('data', d => { e += d; }); p.on('close', status => res({ status, stdout: o, stderr: e })); });
  const r = await run(['--dry'], { BAKE_TOKEN: SECRET });
  ok(r.status === 0 && /the timing of hello-copy on http:\/\/127\.0\.0\.1:\d+ against/.test(r.stdout) && /5 changes/.test(r.stdout), 'bake: from the relay\'s copy <key>-copy', r.stdout + r.stderr);
  ok(!(r.stdout + r.stderr).includes(SECRET) && seen.every(([u]) => !u.includes(SECRET)), 'bake: the password never printed nor in an address');
  const n = await run(['--dry'], { NOTES_TOKEN: SECRET });
  ok(n.status === 0, 'bake: NOTES_TOKEN taken when BAKE_TOKEN is unset', n.stderr);
  const a = await run(['--dry']);
  ok(a.status === 2 && /wants its password: set BAKE_TOKEN/.test(a.stderr), 'bake: a 401 said', a.stderr);
  const m = await run(['--dry', '--copy', 'hello-copy-2'], { BAKE_TOKEN: SECRET });
  ok(m.status === 2 && /hello-copy-2: no such copy/.test(m.stderr), 'bake --copy: a copy not there said', m.stderr);
  const wr = await run([], { BAKE_TOKEN: SECRET });
  ok(wr.status === 0 && J(JSON.parse(fs.readFileSync(AF, 'utf8')).ev) === J(want) && seen.every(([u]) => !/layout|POST/.test(u)), 'bake: written from the relay, the relay only read', wr.stdout + wr.stderr);
  fs.writeFileSync(AF, before);
  srv.close();
}

if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true });
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (a made-up app in ${TMP}${KEEP ? ', kept' : ', removed'})`);
process.exit(fails ? 1 : 0);
