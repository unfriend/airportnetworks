// node tools/engine/test-timeline.mjs [--keep]
// The timeline as data (step 16, slice P1-9; tools/engine/SPEC.md, "The timeline as data"), in Node: reading and writing
// it (tools/engine/timeline.mjs, which runs the story's own TL_KINDS and tlNorm from tools/engine/e3_story.js) and baking a
// copy's timing back (tools/engine/bake.mjs), writing only into a folder of the system's temporary files (a made-up app
// holding hello's src/timeline.json), which it removes when it ends (--keep leaves it; the last line names it):
// - norm: events sorted by time (ties in their order), fields in their kind's order, times and lengths to the millisecond,
//   a show's or hide's length 1 when unsaid, a lane kind's on filled in; refused, each with its reason: no such kind, a
//   missing or unknown field, a time out of range, a $value the story does not give, a bad lane, an event past the 5000th;
//   a copy's label words (trust) kept when they are the story's own, else cut down to text with <b>, <i> and <br> (an
//   <img onerror> comes in as text);
// - check: hello's file has no fault; a file's faults named (its form, an unknown field, chapters that overlap, start's
//   param and value, an event by its place); storyFaults: hello's file against its text and sets has none; a panel line
//   the text lacks, a line timed twice and a set the story lacks are faults, a data-line no event times a warning;
// - the fingerprint: the same for the same timeline in another key order, spacing, event order, about or notes; another
//   for an event moved by a millisecond; format writes hello's file byte for byte (its notes kept), and its output reads
//   back to the same print; the build's line (pasteText) found again (extract) with that print and the notes, and hello's
//   main.js holds its file's;
// - the narration as data (the airports pilot): airports' file has no fault and is in its one form (format byte for byte,
//   its narration's pairs a chapter a line); its narration in the build's line (after the print, without its about) and
//   never in the print (a file without it the same print and its line as before; hello's line the story's own clock, as the
//   template's); a narration's faults named (a field,
//   a pair, times that do not rise, an end of a chapter the file lacks); narrationWrite replaces the sync and ends of a
//   copy of airports' file (its about and the rest kept), writes a two-language ends whole (the later of each chapter's, a
//   silent chapter left out), refuses a bad table and a file with no narration; and the
//   build's line read back is what the part tlNarration makes NARRATION_SYNC and NARRATION_ENDS of; (F6) a last pair that
//   is not the last chapter's end a fault, saying the pair to write; both templates' files hold the narration, the story's
//   own clock, in the one form; narrationWrite's dry run writes nothing, and narrationLines gives its narration's lines;
// - bake: the differences printed (moved, added, removed) and nothing written by --dry; --check says not yet, then, once
//   baked (the copy's from now the story's old print), holds, and a bake again writes nothing; the file written in its one
//   form with the copy's events and the file's own notes; a copy's layout.json, its arrangement or its timeline read; from
//   the relay (an in-process one: the password sent as a header, never printed; 401 and 404 said; an address with a user
//   or password in it refused, unprinted); refused with nothing written: a copy made on another timeline, an event that is
//   not one, a set, param, panel line or $value the story's own timeline does not name, a label with markup the story's own
//   labels lack, a panel line twice, a copy of another story, a copy with no timing.
import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { FILE, KINDS, norm, check, checkNarration, storyFaults, fp, read, pasteText, extract, format, narrationWrite, narrationLines } from './timeline.mjs';
import { parts } from './parts.mjs';
import vm from 'vm';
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
  ok(J(Object.keys(KINDS)) === J(['show', 'hide', 'ramp', 'key', 'jump', 'cam', 'globe', 'label', 'line', 'cue']), 'the kinds a timeline holds', J(Object.keys(KINDS)));
  const many = norm(Array.from({ length: 5002 }, (x, i) => ({ t: i / 100, on: 'a', what: 'show' })));
  ok(many.ev.length === 5000 && J(many.bad.map(b => b.i)) === J([5000, 5001]) && /more than 5000 events/.test(many.bad[0].why), 'norm: at most 5000 events, each further one refused', J(many.bad));
  // a copy's label words (trust: the story's own labels' words)
  const L = (html, t) => ({ t: t || 1, what: 'label', set: 's', at: 'p', html, dur: 2 });
  const own = '<span class="x">mine</span>', bad2 = '<img src=x onerror="alert(1)">', tr = new Set([own]);
  const lab = norm([L(own), L(bad2, 2), L('<b>Bold</b> &amp; <i>it</i><br/>&middot; <B onclick=x>no</B>', 3), L('<script>alert(1)</script>', 4)], undefined, tr).ev.map(e => e.html);
  ok(lab[0] === own, 'norm trust: the story\'s own label words kept, markup and all', lab[0]);
  ok(lab[1] === '&lt;img src=x onerror="alert(1)"&gt;' && !/<img/i.test(lab[1]), 'norm trust: an <img onerror> from a copy comes in as text', lab[1]);
  ok(lab[2] === '<b>Bold</b> &amp; <i>it</i><br>&middot; &lt;B onclick=x&gt;no</b>', 'norm trust: <b>, <i>, <br> and entities kept, a tag with attributes as text', lab[2]);
  ok(lab[3] === '&lt;script&gt;alert(1)&lt;/script&gt;', 'norm trust: a script from a copy as text', lab[3]);
  ok(norm([L(bad2)]).ev[0].html === bad2, 'norm without trust (the story\'s own data): the words as written');
}

// ---- check, the fingerprint, format, the build's line
const HSRC = path.join(ROOT, 'packages', 'hello', 'src'), H = read(HSRC), HD = H.data;
{
  ok(H && !check(HD).length, 'check: hello\'s src/timeline.json has no fault', H && J(check(HD)));
  const f = check({ v: 2, chapters: [{ key: 'a', name: 'A', a: 0, b: 10 }, { key: 'b', name: 'B', a: 5, b: 20 }], start: { p: 'x' }, ev: [{ t: 1, on: 'a', what: 'fly' }], extra: 1 });
  ok(f.some(m => /^v: 1/.test(m)) && f.some(m => /^extra: no field/.test(m)) && f.some(m => /chapters\[1\] \(b\) starts before a ends/.test(m)) && f.some(m => /^start\.p is "x": a number or a \$name/.test(m)) && f.some(m => /^ev\[0\] \(fly a 1 s\): what:/.test(m)), 'check: a file\'s faults named', J(f));
  const shuffled = JSON.parse(J(HD));
  // (events at one time keep their order: it is the order they are made in; the times' groups reversed, each event's keys too)
  const groups = [...new Set(shuffled.ev.map(e => e.t))].map(t => shuffled.ev.filter(e => e.t === t));
  shuffled.ev = groups.reverse().flat().map(e => Object.fromEntries(Object.entries(e).reverse()));
  shuffled.about = 'another about';
  ok(fp(shuffled) === fp(HD), 'fp: the same in another key order, event order (ties in theirs) and about');
  const noted = JSON.parse(J(HD)), ni = noted.ev.findIndex(e => e.note);
  noted.ev[ni].note = 'another note'; noted.ev[0].note = 'a new note';
  ok(ni >= 0 && fp(noted) === fp(HD), 'fp: the same with a note changed or added (a note is never timing: copies keep their timing)');
  ok(format(noted).includes('"note": "another note"') && format(noted).includes('"note": "a new note"'), 'format: the notes kept');
  const moved = JSON.parse(J(HD)); moved.ev[5].t += 0.001;
  ok(fp(moved) !== fp(HD), 'fp: another for an event moved by a millisecond');
  ok(/^[0-9a-f]{8}$/.test(fp(HD)), 'fp: eight hex digits', fp(HD));
  ok(format(HD) === H.text, 'format: writes hello\'s file byte for byte (the file is in its one form)');
  ok(fp(JSON.parse(format(shuffled))) === fp(HD) && format(shuffled) === format(HD).replace(J(HD.about), J('another about')), 'format: another order written in the one form, read back to the same print');
  const x = extract('// x\n' + pasteText(HD) + 'more();\n');
  ok(x && x.fp === fp(HD) && J(x.ev) === J(norm(HD.ev).ev) && J(x.chapters) === J(HD.chapters) && J(x.start) === J(HD.start) && x.ev.some(e => e.note), 'pasteText and extract: the line found again, with its print and the notes', J(x && x.fp));
  const main = extract(fs.readFileSync(path.join(ROOT, 'packages', 'hello', 'main.js'), 'utf8'));
  ok(main && main.fp === fp(HD), 'hello\'s main.js holds its src/timeline.json (its print)', main && main.fp);
  ok(extract('const TIMELINE = {not json};') === null && extract('nothing') === null, 'extract: null where there is none');
  const bd = path.join(TMP, 'badsrc'); fs.mkdirSync(bd);
  fs.writeFileSync(path.join(bd, FILE), J(Object.assign({}, HD, { ev: HD.ev.concat([{ t: 3, on: 'p', what: 'ramp' }]) })));
  let msg = ''; try { read(bd); } catch (e) { msg = e.message; }
  ok(new RegExp(`^src/${FILE}:\\n  ev\\[${HD.ev.length}\\] \\(ramp p 3 s\\): dur, from, to: missing`).test(msg), 'read: a file with a fault throws with it (the build fails so)', msg);
  ok(read(path.join(TMP, 'none')) === null, 'read: null for a story with no file');
  // storyFaults: the data against the story's own text and sets (what the build knows before a device does)
  const text = fs.readFileSync(path.join(HSRC, 'engine', 'e3_story.js'), 'utf8'), sets = ['ring', 'path'];
  const hf = storyFaults(HD, text, sets);
  ok(!hf.out.length && !hf.warn.length, 'storyFaults: hello\'s file against its text and sets has none', J(hf));
  const typo = JSON.parse(J(HD)), li = typo.ev.findIndex(e => e.what === 'line'), was = typo.ev[li].line;
  typo.ev[li].line = was + 'x'; typo.ev.push({ t: 50, what: 'line', line: 'small.go' }, { t: 3, on: 'nosuch', what: 'show' }, { t: 4, what: 'label', set: 'noset', at: 'side', html: 'x', dur: 1 });
  const tf = storyFaults(typo, text, sets), tj = tf.out.join('\n');
  ok(tf.out.length === 4 && new RegExp(`no panel line data-line="${was.replace('.', '\\.')}x"`).test(tj) && /small\.go is timed twice/.test(tj) && /no set nosuch/.test(tj) && /no set noset/.test(tj), 'storyFaults: a panel line the text lacks, a line timed twice, a set the story lacks (shown, labelled): faults', tj);
  ok(tf.warn.length === 1 && tf.warn[0].includes(`data-line="${was}"`) && /never shows/.test(tf.warn[0]), 'storyFaults: a data-line no event times is a warning', J(tf.warn));
  ok(!storyFaults(Object.assign({}, typo, { ev: typo.ev.filter(e => e.what !== 'line' || e.line !== was + 'x') }), text, []).out.some(m => /data-line|no set/.test(m)), 'storyFaults: a line made by ${...} from a quoted word (hello\'s step(\'short.links\', ...)) is the text\'s; no set list asks nothing of sets');
}

// ---- the narration as data (the airports pilot, 7 December 2026: src/timeline.json's narration, the part tlNarration)
{
  const ASRC0 = path.join(ROOT, 'packages', 'airports', 'src'), A = read(ASRC0), AD = A.data, N = AD.narration;
  ok(A && !check(AD).length, 'narration: airports\' src/timeline.json has no fault', A && J(check(AD)));
  ok(N && N.sync.length === 38 && Object.keys(N.ends).length === 8 && typeof N.about === 'string', 'narration: airports\' holds its sync (38 pairs), ends (8 chapters) and about', N && J({ n: N.sync.length }));
  ok(format(AD) === A.text, 'narration: format writes airports\' file byte for byte (its narration\'s pairs a chapter a line)');
  ok(/"sync": \[\n {6}\[0, 0\], \[4, 3\.6\],\n {6}\[16\.8, 11\]/.test(A.text), 'narration: a line a chapter (the intro\'s two pairs, then the nodes\')');
  const bare = Object.assign({}, AD); delete bare.narration;
  ok(fp(bare) === fp(AD), 'narration: never in the print (a new recording leaves every copy\'s saved timing standing)');
  const x = extract(pasteText(AD)), xb = extract(pasteText(bare));
  ok(x && J(x.narration) === J({ sync: N.sync, ends: N.ends }) && !('about' in x.narration) && J(Object.keys(x)) === J(['v', 'chapters', 'start', 'ev', 'fp', 'narration']), 'narration: in the build\'s line after the print, without its about', x && J(Object.keys(x)));
  ok(xb && !('narration' in xb) && pasteText(bare) === pasteText(AD).replace(/,"narration":\{.*\}\};$/m, '};'), 'narration: a file without one pastes its line as before');
  // (hello, on the template since 20 December 2026, holds the template's narration: no recording, the story's own clock)
  const hb = HD.chapters[HD.chapters.length - 1].b, hx = extract(pasteText(HD));
  ok(pasteText(HD) === pasteText(Object.assign({}, HD)) && hx && J(hx.narration) === J({ sync: [[0, 0], [hb, hb]], ends: {} }), 'narration: hello\'s line holds the story\'s own clock (no recording, as the template\'s)', hx && J(hx.narration));
  // (a file with no narration at all: hello's without it, for the cases below that need one)
  const HB = Object.assign({}, HD); delete HB.narration;
  const HBT = format(HB);
  // the part, as engine.js pastes it, from the build's line
  const run = vm.runInNewContext(parts('e3_story').get('tlNarration') + '\n({ s: NARRATION_SYNC, e: NARRATION_ENDS })', { TIMELINE: x });
  ok(J(run.s) === J(N.sync) && J(run.e) === J(N.ends) && run.s !== x.narration.sync && run.s[0] !== x.narration.sync[0] && run.e !== x.narration.ends, 'tlNarration: NARRATION_SYNC and NARRATION_ENDS the file\'s, copies of their own');
  const noEnds = vm.runInNewContext(parts('e3_story').get('tlNarration') + '\n({ e: NARRATION_ENDS })', { TIMELINE: { narration: { sync: [[0, 0], [1, 1]] } } });
  ok(J(noEnds.e) === '{}', 'tlNarration: no ends, NARRATION_ENDS {} (slideVoice 0)');
  const keys = AD.chapters.map(c => c.key);
  const nf = checkNarration({ sync: [[0, 0], [2, 1], [2, 3], [5, 2.5], [6], [-1, 7]], ends: { title: 3, nochapter: 1, nodes: -2 }, extra: 1, about: 3 }, keys);
  ok(nf.some(m => /^narration\.extra: no field/.test(m)) && nf.some(m => /^narration\.about: words/.test(m)) && nf.some(m => /^narration\.sync\[2\] \(2, 3\): both times after/.test(m))
    && nf.some(m => /^narration\.sync\[3\] \(5, 2\.5\): both times after/.test(m)) && nf.some(m => /^narration\.sync\[4\]: \[recording s, story s\]/.test(m)) && nf.some(m => /^narration\.sync\[5\]: /.test(m))
    && nf.some(m => /^narration\.ends\.nochapter: no chapter/.test(m)) && nf.some(m => /^narration\.ends\.nodes: a time of 0 or more/.test(m)) && nf.length === 8, 'checkNarration: each fault named', J(nf));
  ok(J(checkNarration({ sync: [[0, 0]] })) === J(['narration.sync: [[recording s, story s], ...], at least two pairs']) && checkNarration([]).length === 1, 'checkNarration: one pair, or no object, refused');
  ok(check(Object.assign({}, AD, { narration: { sync: [[0, 0], [1, 1]], ends: { nope: 1 } } })).some(m => /narration\.ends\.nope: no chapter nope/.test(m)), 'check: a file\'s narration checked against its chapters');
  // (F6: the last pair is the story's end: T_END is its recording time, so a sync that ends before or after the last
  // chapter's end cuts the story short or runs it on; within 0.01 s, as narrate.mjs and pace.mjs round their pairs)
  const lastB = AD.chapters[AD.chapters.length - 1].b, short = check(Object.assign({}, AD, { narration: { sync: [[0, 0], [100, 100]], ends: {} } }));
  ok(short.length === 1 && short[0] === `narration.sync ends at story 100 s, the last chapter (outro) at ${lastB} s: the last pair is the story's end (with no recording yet, the story's own clock: [[0, 0], [${lastB}, ${lastB}]]; node tools/voice/narrate.mjs <key> writes a voice's pairs, node tools/pace.mjs <url> --write <key> a reading pace's)`,
    'check: a narration whose last pair is not the last chapter\'s end is a fault, saying the pair to write', J(short));
  ok(check(Object.assign({}, AD, { narration: { sync: [[0, 0], [300, lastB + 5]] } })).length === 1 && !check(Object.assign({}, AD, { narration: { sync: [[0, 0], [300, lastB + 0.004]] } })).length,
    'check: a last pair past the end a fault too; one within 0.01 s none');
  // (the templates hold the narration from the start, the story's own clock, in the one form: F6)
  for (const t of ['template', 'template-globe']) {
    const tr = read(path.join(ROOT, 'tools', 'packages', t)), tn = tr && tr.data.narration, tb = tr && tr.data.chapters[tr.data.chapters.length - 1].b;
    ok(tr && !check(tr.data).length && format(tr.data) === tr.text && J(tn.sync) === J([[0, 0], [tb, tb]]) && J(tn.ends) === '{}' && /narrate\.mjs <key>/.test(tn.about),
      `the ${t}'s timeline.json holds the narration, the story's own clock ([[0, 0], [${tb}, ${tb}]], no ends), in the one form`, tr && J(tn));
  }
  // narrationWrite, into a copy of airports' file
  const wd = path.join(TMP, 'narr'); fs.mkdirSync(wd);
  fs.copyFileSync(path.join(ASRC0, FILE), path.join(wd, FILE));
  const ns = N.sync.map(p => [p[0] + 1, p[1]]); ns[0] = [0, 0];
  const txt = narrationWrite(wd, ns, { title: 18 }), back = read(wd).data;
  ok(txt === fs.readFileSync(path.join(wd, FILE), 'utf8') && J(back.narration.sync) === J(ns) && J(back.narration.ends) === J({ title: 18 }) && back.narration.about === N.about
    && J(back.ev) === J(AD.ev) && J(back.chapters) === J(AD.chapters) && back.about === AD.about && fp(back) === fp(AD), 'narrationWrite: the sync and ends replaced, the about and the rest of the file kept (the same print)');
  narrationWrite(wd, N.sync);
  ok(J(read(wd).data.narration.ends) === J({ title: 18 }), 'narrationWrite: ends left as they were when not given');
  // (dry: the text it would write, nothing written; narrationLines its narration's lines, as narrate.mjs --dry prints them)
  const pre = fs.readFileSync(path.join(wd, FILE), 'utf8'), dry = narrationWrite(wd, ns, { title: 19 }, true), nl = narrationLines(dry);
  ok(fs.readFileSync(path.join(wd, FILE), 'utf8') === pre && dry !== pre && nl[0] === '  "narration": {' && nl[nl.length - 1] === '  },' && nl.some(l => l === '    "ends": { "title": 19 }') && J(narrationLines(pre)) !== J(nl) && !narrationLines(HBT).length,
    'narrationWrite dry: the text it would write, nothing written; narrationLines: its narration\'s lines (none in a file without one)', nl.join('\n'));
  // (ends as narrate.mjs hands them over for a story in two languages: each chapter's the later of its languages, in the
  // chapters' order, a chapter where neither speaks left out; the whole object replaces the old, as NARRATION_ENDS's line)
  const byLang = { en: {}, de: {} }, two = {};
  keys.forEach((k, i) => { if (i === 2) return; byLang.en[k] = 20 + i; if (i % 2) byLang.de[k] = 20.5 + i; });
  for (const k of keys) { const e = ['en', 'de'].map(l => byLang[l][k]).filter(x => x !== undefined); if (e.length) two[k] = Math.max(...e); }   // (narrate.mjs's own rule)
  narrationWrite(wd, N.sync, two);
  const tw = read(wd);
  ok(J(tw.data.narration.ends) === J(two) && J(Object.keys(tw.data.narration.ends)) === J(keys.filter((k, i) => i !== 2)) && tw.data.narration.ends[keys[1]] === 21.5 && tw.data.narration.ends[keys[0]] === 20
    && !check(tw.data).length && tw.text === format(tw.data),
    'narrationWrite: a two-language ends (the later of each chapter\'s, one chapter silent) written whole, in its order, in the one form', J(tw.data.narration.ends));
  let m1 = ''; try { narrationWrite(wd, [[0, 0], [5, 5], [4, 6]]); } catch (e) { m1 = e.message; }
  ok(/the narration not written:\n {2}narration\.sync\[2\]/.test(m1) && J(read(wd).data.narration.sync) === J(N.sync), 'narrationWrite: a bad table refused, the file left as it was', m1);
  const hd = path.join(TMP, 'hellonarr'); fs.mkdirSync(hd); fs.writeFileSync(path.join(hd, FILE), HBT);
  let m2 = ''; try { narrationWrite(hd, N.sync); } catch (e) { m2 = e.message; }
  ok(/no narration in it/.test(m2) && fs.readFileSync(path.join(hd, FILE), 'utf8') === HBT, 'narrationWrite: a file with no narration refused (its tables are code)', m2);
  const main = extract(fs.readFileSync(path.join(ROOT, 'packages', 'airports', 'main.js'), 'utf8'));
  ok(main && main.fp === fp(AD) && J(main.narration) === J(x.narration), 'airports\' main.js holds its src/timeline.json, the narration too', main && main.fp);
  // a bake into a made-up app holding airports' file: the copy's events written, the narration kept as it was
  const BA = path.join(TMP, 'aapp'), BS = path.join(BA, 'packages', 'airports', 'src');
  fs.mkdirSync(BS, { recursive: true }); fs.copyFileSync(path.join(ASRC0, FILE), path.join(BS, FILE));
  const aev = JSON.parse(J(norm(AD.ev).ev)), li = aev.findIndex(e => e.what === 'line'); aev[li].t = Math.round((aev[li].t + 0.5) * 1000) / 1000;
  const af = path.join(TMP, 'aarr.json'); fs.writeFileSync(af, J({ v: 1, key: 'airports', timeline: { v: 1, from: fp(AD), ev: aev } }));
  const ab = spawnSync(process.execPath, [path.join(HERE, 'bake.mjs'), 'airports', '--root', BA, '--file', af], { encoding: 'utf8', env: Object.assign({}, process.env, { NOTES_TOKEN: '', BAKE_TOKEN: '' }) });
  const bd2 = read(BS);
  ok(ab.status === 0 && J(bd2.data.narration) === J(N) && J(bd2.data.ev) === J(norm(aev).ev) && bd2.text === format(bd2.data), 'bake: airports\' copy baked, its narration kept as it was, in the one form', ab.stdout + ab.stderr);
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
  ok(c2.status === 0 && /made on an earlier timeline/.test(c2.stdout) && /holds this timing/.test(c2.stdout), 'bake --check after the bake: the copy\'s from is the story\'s old print, and the file holds its timing (exit 0)', c2.stdout + c2.stderr);
  const b2 = bake(['--file', arr]);
  ok(b2.status === 0 && /already holds it: nothing written/.test(b2.stdout) && fs.readFileSync(AF, 'utf8') === after, 'bake again after the bake: nothing written (exit 0)', b2.stdout + b2.stderr);
  const b3 = bake(['--file', w('old2.json', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: own } })]);
  ok(b3.status === 1 && /made on another timeline/.test(b3.stderr) && fs.readFileSync(AF, 'utf8') === after, 'bake after the bake: a copy on the old timeline whose events the file does not hold is refused', b3.stdout + b3.stderr);
  fs.writeFileSync(AF, before);
  // notes: the file's own kept over a copy's stale one; an Alt copy keeps the copy's
  const nev = JSON.parse(J(ev)), nk = nev.findIndex(e => e.note);
  nev[nk].note = 'a stale note from the copy';
  const nb = bake(['--file', w('notes.json', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: nev } })]);
  const nd2 = JSON.parse(fs.readFileSync(AF, 'utf8'));
  ok(nb.status === 0 && !fs.readFileSync(AF, 'utf8').includes('a stale note') && J(nd2.ev.map(e => e.note || '')) === J(want.map(e => e.note || '')), 'bake: the file\'s own notes kept over a copy\'s stale one', nb.stdout + nb.stderr);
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
  refuse('fly', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: ev.concat([{ t: 2, on: 'x', what: 'fly' }]) } }, /1 fault: the copy's timing cannot be written back into hello; nothing baked:\n {2}ev\[\d+\] \(fly x 2 s\): what: "fly" is none of/, 'an event that is not one');
  refuse('set', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: ev.concat([{ t: 2, on: 'nosuch', what: 'show' }, { t: 3, on: 'noparam', what: 'key', v: 1 }, { t: 4, what: 'line', line: 'no.line' }, { t: 5, what: 'cam', set: 'noset' }, { t: 6, on: Object.keys(HD.start)[0], what: 'key', v: '$NOVAL' }]) } },
    /5 faults: .*set nosuch shown or hidden: not in the story's own timeline.*param noparam.*panel line no\.line.*set noset.*value \$NOVAL/s, 'a set, param, panel line, set and $value the story\'s own timeline does not name');
  const lb = ev.find(e => e.what === 'label');
  refuse('markup', { v: 1, key: 'hello', timeline: { v: 1, from: F, ev: ev.concat([Object.assign({}, lb, { t: 40, html: '<img src=x onerror="alert(1)">' })]) } }, /1 fault: .*\(label labels 40 s\): its words bring markup the story's own labels do not have/s, 'a label with markup the story\'s own labels do not have');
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
  const ui = spawnSync(process.execPath, [path.join(HERE, 'bake.mjs'), 'hello', '--root', APP, '--relay', url.replace('//', '//me:' + SECRET + '@'), '--dry'], { encoding: 'utf8', env: Object.assign({}, process.env, { NOTES_TOKEN: '', BAKE_TOKEN: '' }) });
  ok(ui.status === 2 && /has a user or password in it: refused/.test(ui.stderr) && !(ui.stdout + ui.stderr).includes(SECRET), 'bake --relay: an address with a user or password in it refused, never printed', ui.stdout + ui.stderr);
  const wr = await run([], { BAKE_TOKEN: SECRET });
  ok(wr.status === 0 && J(JSON.parse(fs.readFileSync(AF, 'utf8')).ev) === J(want) && seen.every(([u]) => !/layout|POST/.test(u)), 'bake: written from the relay, the relay only read', wr.stdout + wr.stderr);
  fs.writeFileSync(AF, before);
  srv.close();
}

if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true });
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (a made-up app in ${TMP}${KEEP ? ', kept' : ', removed'})`);
process.exit(fails ? 1 : 0);
