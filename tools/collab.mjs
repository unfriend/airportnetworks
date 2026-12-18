// Headless test of shared rooms: the runner of the rounds in tools/collab/ (what each round checks: docs/agents/testing.md,
// "Shared rooms"; the rules: docs/agents/shared-rooms.md; how to add a round: tools/collab/README.md; the finished plan it
// was built from: docs/history/plans/shared-space-plan.md, section 9).
//   node tools/collab.mjs [--shots <dir>]   (--list: every flag and what it runs; --list --checks: every check by round)
// It starts its own relay (relay/server.mjs --static .) on a free port, so no other server is needed. Needs Playwright as
// tools/smoke.mjs does (PLAYWRIGHT_MODULE, CHROMIUM_PATH). Exits 1 on any failure, 2 on a flag it does not take.
// The rounds are the files of tools/collab/ (NN-words.mjs), loaded in the order of their names after head.mjs (the run's
// state, check, round, the browser, the relays, the pages), stories.mjs (STORIES) and kit.mjs (the pretend headset). Each
// registers itself once: def(id, { flag, flagId, about, main, stories, options }, run). From those registrations come the
// flags (--list), the main run (every round marked main, in the order of the files: about 50 minutes), --stories (the
// rounds marked stories: the main part, then peer to peer, rooms on this network and room names) and the rounds run alone:
// a round's flag, or --round with its id, flag or file's words. Several given run each, in the order of their files
// (before 18 December 2026 only the first one given ran). The end prints every round with its time, and the count of
// failed rounds and checks. (Plan row MR, row 15: until then this file held every round, 14,498 lines.)
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { args as parseFlags, say } from './lib/args.mjs';
import { configure, defs, launchBrowser, startRelay, stopRelay, browser, fails, errors, rounds, round, shots } from './collab/head.mjs';
import { applyKeys } from './collab/stories.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'collab');
const FILES = fs.readdirSync(DIR).filter(n => /^\d\d-[a-z0-9-]+\.mjs$/.test(n)).sort();
for (const n of FILES) await import(pathToFileURL(path.join(DIR, n)).href);
// (in the order of their files; a file that registers nothing would drop its round unseen: refused)
const DEFS = defs.slice().sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
const silent = FILES.filter(n => !DEFS.some(d => d.file + '.mjs' === n));
if (silent.length) { say('tools/collab.mjs: ' + silent.join(', ') + ' registers no round (def): nothing ran', 2); process.exit(2); }
const word = d => d.file.replace(/^\d\d-/, '');
const names = d => [d.id, d.flagId, d.flag, word(d)].filter(Boolean);
// the flags: the runner's own, each round's (and its options), then --round, --keys, --list and --help. tools/lib/args.mjs
// reads them (each --word in the first column a flag, a string where <...> follows it): an unknown flag exits 2
const FLAGS = [
  ['(none)', 'the main run: rooms, per story in STORIES, the rounds marked main below, then peer to peer, rooms on this network and room names; about 15 min'],
  ['--shots <dir>', 'also save pictures into <dir>'],
  ['--quick', 'only the last story of STORIES in the per-story part'],
  ['--stories', 'only the main run\'s own part (rooms, per story in STORIES, the pretend headset, following a person in the main room), then peer to peer, nearby and room names; none of the named rounds between (main)'],
  ['--port <n>', 'run the relay on port n (default: any free port)'],
  ['--three <rev>', 'three.js stage 1: the pages\' /three.min.js answered with that copy and three-compat.js, the performer\'s Node three.js the same (128; 187, the default since the flip, routes nothing; THREE_REV likewise)'],
  ...DEFS.flatMap(d => (d.flag ? [['--' + d.flag, d.about]] : []).concat(d.options)),
  ['--round <id,...>', 'only those rounds, in the order of their files: a round\'s id, its flag without the dashes or its file\'s words (--list --checks names the ids)'],
  ['--keys <a,b>', 'only those stories in the per-story part (and the last, the pretend headset\'s); the main part\'s tail still runs'],
  ['--list [--checks]', 'print the flags (with --checks: every check\'s name per round) and exit'],
  ['--help', 'print the flags and exit'],
];
// (--design is taken only to say the round is gone; --check-docs: every round's flag has a row in testing.md, for
// tools/checks.mjs)
const OPT = parseFlags({
  tool: 'tools/collab.mjs', usage: 'node tools/collab.mjs [flags] (--list: every flag and its round)',
  flags: Object.assign(Object.fromEntries(FLAGS.flatMap(([f, what]) => [...f.matchAll(/--([\w-]+)( <[^>]+>)?/g)].map(m => [m[1], m[2] ? { type: 'string', value: m[2].trim(), help: what } : { type: 'boolean', help: what }]))),
    { design: { type: 'boolean', hidden: true }, 'check-docs': { type: 'boolean', hidden: true } }),
}).values;
const texts = () => ['head.mjs', 'kit.mjs', 'stories.mjs', ...FILES].map(n => [n, fs.readFileSync(path.join(DIR, n), 'utf8')]);
if (OPT.list || OPT.help) {
  const out = [];
  const w = Math.max(...FLAGS.map(f => f[0].length));
  if (!OPT.checks) for (const [f, what] of FLAGS) out.push(f.padEnd(w + 2) + what);
  else {
    // (a top-level function starts a group, a round's def another; a check's name is its first argument as written)
    const q = /\bcheck\((['"`])((?:\\.|(?!\1)[^\\])*)\1/g;
    let n = 0;
    for (const [file, text] of texts()) {
      let group = file === 'stories.mjs' ? 'STORIES (its entries\' more and effect checks, run in the per-story part)' : file, said = '';
      for (const line of text.split('\n')) {
        const g = /^(?:async )?function (\w+)\(/.exec(line) || /^def\('([^']+)'/.exec(line);
        if (g) group = g[1];
        for (const m of line.matchAll(q)) { if (said !== group) { out.push('round ' + group); said = group; } out.push('  check ' + m[2].replace(/\\(.)/g, '$1')); n++; }
      }
    }
    out.push(n + ' checks');
  }
  // (every flag the rounds read is in FLAGS: OPT.<name> or OPT['<name>'])
  const named = Object.keys(OPT);
  for (const [, text] of texts()) for (const m of text.matchAll(/\bOPT(?:\.(\w+)|\['([\w-]+)'\])/g)) if (!named.includes(m[1] || m[2])) out.push('note: --' + (m[1] || m[2]) + ' is read but not in FLAGS');
  say(out.join('\n'));
  process.exit(0);
}
// --check-docs: every flag a round registers (and its options) has a row in docs/agents/testing.md's table of rounds (a
// line that starts | `--flag), and every flag of the runner's own is named (`--flag) in its section "Shared rooms"
if (OPT['check-docs']) {
  const doc = fs.readFileSync(path.join(DIR, '..', '..', 'docs', 'agents', 'testing.md'), 'utf8');
  const sec = (/^## Shared rooms[^]*?(?=^## )/m.exec(doc) || [''])[0];
  const flagOf = row => (/^--[\w-]+/.exec(row[0]) || [])[0];
  const own = FLAGS.filter(r => !DEFS.some(d => (d.flag && r[0] === '--' + d.flag) || d.options.includes(r))).map(flagOf).filter(Boolean);
  const miss = DEFS.flatMap(d => (d.flag ? ['--' + d.flag] : []).concat(d.options.map(flagOf)))
    .filter(f => !new RegExp('^\\| [^|]*`' + f + '[ `]', 'm').test(doc))
    .concat(own.filter(f => !new RegExp('`' + f + '[ `]').test(sec)));
  say(miss.length ? 'tools/collab.mjs --check-docs: docs/agents/testing.md has no row (a round\'s flag) or no mention under "Shared rooms" (the runner\'s) for ' + miss.join(', ') : 'tools/collab.mjs --check-docs: every flag has its row');
  process.exit(miss.length ? 1 : 0);
}
// (--design ran the design room in a room until v217: the design room was parked then and deleted on 7 December 2026)
if (OPT.design) { console.error('--design: the design room was parked at v217 and deleted on 7 December 2026: there is no such round'); process.exit(2); }
// which rounds: those named (a flag, --round), each once, in the order of their files; else --stories's or the main run's
const want = OPT.round ? String(OPT.round).split(',').map(s => s.trim()).filter(Boolean) : [];
const unknown = want.filter(n => !DEFS.some(d => names(d).includes(n)));
if (unknown.length) { say(`tools/collab.mjs: --round: no round named ${unknown.join(', ')} (nothing ran). The rounds: ${DEFS.map(word).join(', ')}`); process.exit(2); }
const alone = DEFS.filter(d => (d.flag && OPT[d.flag]) || want.some(n => names(d).includes(n)));
const RUNS = alone.length ? alone.map(d => [d.flagId || d.id, d.run]) : DEFS.filter(d => (OPT.stories ? d.stories : d.main)).map(d => [d.id, d.run]);
// (--keys and --quick limit only the main part's per-story loop: said when the rounds chosen leave it out)
if ((OPT.keys || OPT.quick) && !RUNS.some(([, run]) => DEFS.some(d => d.file === '00-main' && d.run === run))) say('note: ' + [OPT.keys && '--keys', OPT.quick && '--quick'].filter(Boolean).join(' and ') + (OPT.keys && OPT.quick ? ' limit' : ' limits') + ' only the main part\'s per-story loop, and these rounds leave it out: nothing changes here');
configure(OPT);
const why = applyKeys(OPT);
if (why) { say('tools/collab.mjs: --keys: ' + why + ' (nothing ran)'); process.exit(2); }
const relayPort = OPT.port ? +OPT.port : 0;
await launchBrowser();
try {
  await startRelay(relayPort);
  if (shots) fs.mkdirSync(shots, { recursive: true });
  for (const [name, run] of RUNS) await round(name, run);
} catch (e) {
  // (only the relay's start, outside every round, ends up here)
  console.log('FAIL ' + (e.stack || e.message));
  fails.push('exception');
} finally {
  await browser.close();
  await stopRelay();
}
if (errors.length) { console.log('\npage errors:\n' + errors.join('\n\n')); fails.push('page errors'); }
// the rounds, one line each, and the last line says how many rounds and checks failed (a thrown error counts as one)
console.log('\nrounds:');
for (const r of rounds) console.log(`  ${r.ok ? 'ok  ' : 'FAIL'} ${r.name} (${r.s} s)${r.threw ? ', threw' : ''}`);
const badRounds = rounds.filter(r => !r.ok).length;
const threwN = rounds.filter(r => r.threw).length, checksN = fails.filter(f => !/ threw$/.test(f) && f !== 'page errors' && f !== 'exception').length;
if (fails.length) { console.log(`\n${badRounds} of ${rounds.length} rounds failed: ${checksN} checks failed, ${threwN} rounds threw${errors.length ? ', page errors' : ''}${fails.includes('exception') ? ', the relay did not start' : ''}`); process.exit(1); }
console.log(`\nall good (${rounds.length} rounds)`);
