// tools/paste.mjs's rules, on a small tree of its own in the system's temporary folder (plan row MR, row 3; the review's
// tools-7): the order of the parts (a part put between two, 01a-words.js), a part that does not end with a newline, an
// edit of the built file taken into its parts (inside a part, and lines added where two parts meet), a change across two
// parts refused with nothing written, the parts edited (the built file written from them), rewrite() as tools/release.mjs
// uses it, --where, and the declared flags (an unknown flag or --root without its folder: exit 2).
//   node tools/test-paste.mjs        (Node and git; a few seconds; tools/test-own.mjs runs it)
// Exit 1 when a check fails. The tree is removed at the end, kept and named when a check failed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { partsOf, paste, adoptText, rewrite, sideOf, TARGETS } from './paste.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), TOOL = path.join(HERE, 'paste.mjs');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'test-paste-'));
let bad = 0, n = 0;
const ok = (c, what, more = '') => { n++; if (c) console.log('ok   ' + what); else { bad++; console.log('FAIL ' + what + (more ? '\n     ' + String(more).trim().split('\n').slice(0, 6).join('\n     ') : '')); } };
const W = (f, t) => { fs.mkdirSync(path.dirname(path.join(T, f)), { recursive: true }); fs.writeFileSync(path.join(T, f), t); };
const R = f => fs.readFileSync(path.join(T, f), 'utf8');
const run = (...a) => spawnSync(process.execPath, [TOOL, '--root', T, ...a], { encoding: 'utf8' });
const git = (...a) => execFileSync('git', ['-C', T, '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const D = TARGETS['shared.js'];   // tools/shell/shared
const parts = () => fs.readdirSync(path.join(T, D)).sort().filter(f => f !== 'README.md');
const built = () => parts().map(f => R(D + '/' + f)).join('');

// ---- the tree: three parts of shared.js, one of index.html, all in step and committed
W(D + '/01-head.js', 'a1\na2\na3\n');
W(D + '/02-body.js', 'b1\nb2\nb3\n');
W(D + '/03-tail.js', 'c1\nc2\n');
W(D + '/README.md', 'not pasted\n');
W(TARGETS['index.html'] + '/01-page.html', '<p>\n');
W('shared.js', built());
W('index.html', '<p>\n');
git('init', '-q'); git('add', '-A'); git('commit', '-q', '-m', 'in step');

// ---- the order: a part put between two goes between them (01a after 01, before 02), README.md is not pasted
let P = partsOf(T, 'shared.js');
ok(P.map(p => p.name).join(' ') === '01-head.js 02-body.js 03-tail.js' && paste(P) === R('shared.js'), 'the parts pasted in name order give the built file; README.md is not a part');
let r = run('--check');
ok(r.status === 0 && /shared\.js is in step with its 3 parts/.test(r.stdout), '--check: in step, exit 0', r.stdout + r.stderr);
W(D + '/01a-mid.js', 'm1\n');
P = partsOf(T, 'shared.js');
ok(P.map(p => p.name).join(' ') === '01-head.js 01a-mid.js 02-body.js 03-tail.js' && paste(P) === 'a1\na2\na3\nm1\nb1\nb2\nb3\nc1\nc2\n', 'a part named 01a-words.js goes between 01 and 02');
r = run('--check', 'shared.js');
ok(r.status === 1 && /the parts were edited: run node tools\/paste\.mjs/.test(r.stdout), '--check after a new part: out of step, the parts were edited, exit 1', r.stdout);
r = run('shared.js');
ok(r.status === 0 && R('shared.js') === built() && /wrote shared\.js from its 4 parts/.test(r.stdout), 'a run writes the built file from the parts', r.stdout);
git('add', '-A'); git('commit', '-q', '-m', 'a part between');

// ---- a part that does not end with a newline (a part is whole lines; the last may)
W(D + '/02-body.js', 'b1\nb2\nb3');
r = run('--check', 'shared.js');
ok(r.status === 1 && /02-body\.js does not end with a newline/.test(r.stdout), 'a part (not the last) without its final newline is refused, exit 1', r.stdout);
r = run('shared.js');
ok(r.status === 1 && R('shared.js') === 'a1\na2\na3\nm1\nb1\nb2\nb3\nc1\nc2\n', 'nothing is written while a part lacks its newline', r.stdout);
W(D + '/02-body.js', 'b1\nb2\nb3\n');
W(D + '/03-tail.js', 'c1\nc2');   // (the last part may end without one)
r = run('shared.js');
ok(r.status === 0 && R('shared.js').endsWith('c2'), 'the last part may end without a newline', r.stdout);
W(D + '/03-tail.js', 'c1\nc2\n'); run('shared.js');
git('add', '-A'); git('commit', '-q', '-m', 'whole lines');

// ---- an edit of the built file taken into its parts
W('shared.js', 'a1\na2\na3\nm1\nb1\nB2\nb3\nc1\nc2\n');
P = partsOf(T, 'shared.js');
ok(sideOf(T, 'shared.js', P, R('shared.js')) === 'built', 'sideOf: the built file alone was edited since the last commit');
r = run('--check');
ok(r.status === 1 && /shared\.js itself was edited/.test(r.stdout), '--check names the built file as the side edited', r.stdout);
r = run('shared.js');
ok(r.status === 0 && R(D + '/02-body.js') === 'b1\nB2\nb3\n' && R(D + '/01-head.js') === 'a1\na2\na3\n' && /took the edit of shared\.js into its parts: tools\/shell\/shared\/02-body\.js/.test(r.stdout), 'a run takes an edit inside one part into that part alone', r.stdout);
ok(run('--check', 'shared.js').status === 0, 'then in step');
git('add', '-A'); git('commit', '-q', '-m', 'adopted');
// (lines added where two parts meet go to the end of the earlier one)
W('shared.js', 'a1\na2\na3\nNEW\nm1\nb1\nB2\nb3\nc1\nc2\n');
r = run('--adopt', 'shared.js');
ok(r.status === 0 && R(D + '/01-head.js') === 'a1\na2\na3\nNEW\n' && R(D + '/01a-mid.js') === 'm1\n', 'lines added where two parts meet go to the end of the earlier part', r.stdout);
git('add', '-A'); git('commit', '-q', '-m', 'added between');

// ---- a change across two parts is refused, nothing written
const before = parts().map(f => R(D + '/' + f));
W('shared.js', 'a1\na2\nX\nY\nm1\nb1\nB2\nb3\nc1\nc2\n');   // (a3 and NEW, both of 01-head, become X and Y)
r = run('--adopt', 'shared.js');
ok(r.status === 0 && R(D + '/01-head.js') === 'a1\na2\nX\nY\n', 'a change of two lines inside one part is taken (the control case)', r.stdout);
git('add', '-A'); git('commit', '-q', '-m', 'inside one');
const kept = parts().map(f => R(D + '/' + f));
W('shared.js', 'a1\na2\nX\nZ\nZ\nB2\nb3\nc1\nc2\n');   // (Y of 01-head, m1 of 01a-mid and b1 of 02-body replaced together)
r = run('--adopt', 'shared.js');
ok(r.status === 1 && /change across tools\/shell\/shared\/01-head\.js and tools\/shell\/shared\/01a-mid\.js and tools\/shell\/shared\/02-body\.js/.test(r.stdout), '--adopt refuses a change across parts, exit 1, naming them', r.stdout);
ok(parts().map(f => R(D + '/' + f)).join('\u0000') === kept.join('\u0000'), 'nothing of the parts written after the refusal');
ok(adoptText(partsOf(T, 'shared.js'), R('shared.js')).P === null, 'adoptText: no parts for a change across parts');
ok(before.length === 4, 'four parts throughout');
r = run('--from-parts', 'shared.js');
ok(r.status === 0 && R('shared.js') === kept.join(''), '--from-parts writes the built file from the parts', r.stdout);

// ---- both edited since the last commit: nothing written, the two choices named
W(D + '/03-tail.js', 'c1\nc2\nc3\n');
W('shared.js', R('shared.js').replace('b3\n', 'B3\n'));
r = run('shared.js');
ok(r.status === 1 && /both it and its parts were edited/.test(r.stdout) && /--adopt shared\.js/.test(r.stdout) && R(D + '/03-tail.js') === 'c1\nc2\nc3\n', 'both sides edited: nothing written, exit 1, --adopt and --from-parts named', r.stdout);
r = run('--from-parts', 'shared.js');
ok(r.status === 0 && R('shared.js') === built(), '--from-parts settles it');
git('add', '-A'); git('commit', '-q', '-m', 'settled');

// ---- rewrite(): a writer's change (release.mjs's stamp) lands in the part that holds the text
const res = rewrite(T, 'shared.js', t => t.replace('B2\n', 'STAMP 2\n'));
ok(res.parts.join() === D + '/02-body.js' && R(D + '/02-body.js').includes('STAMP 2\n') && R('shared.js') === built(), 'rewrite() makes the change in the part that holds the text, then pastes', JSON.stringify(res.parts));
W('shared.js', R('shared.js') + 'x\n');
let threw = '';
try { rewrite(T, 'shared.js', t => t); } catch (e) { threw = e.message; }
ok(/out of step with its parts/.test(threw), 'rewrite() refuses a built file out of step with its parts', threw);
run('--from-parts', 'shared.js');

// ---- --where: a built line's part and its line in that part
r = run('--where', 'shared.js:4');
ok(r.status === 0 && r.stdout.trim() === 'shared.js:4 is tools/shell/shared/01-head.js:4', '--where names the part and the line in it', r.stdout);
r = run('--where', 'shared.js:5');
ok(r.status === 0 && r.stdout.trim() === 'shared.js:5 is tools/shell/shared/01a-mid.js:1', '--where: the first line of the next part', r.stdout);
r = run('--where', 'shared.js:999');
ok(r.status === 0 && /past the end of shared\.js/.test(r.stdout), '--where past the end says so', r.stdout);
ok(run('--where').status === 2, '--where without a line: exit 2');

// ---- a stray file in a parts folder, the declared flags
W(D + '/notes.txt', 'x\n');
r = run('--check', 'shared.js');
ok(r.status === 1 && /notes\.txt is neither a part/.test(r.stdout), 'a stray file in the parts folder is refused', r.stdout);
fs.renameSync(path.join(T, D, 'notes.txt'), path.join(T, 'notes.txt'));
ok(run('--check').status === 0, 'in step again (both files)');
r = run('--bogus');
ok(r.status === 2 && /^tools\/paste\.mjs: unknown flag --bogus\nusage: /.test(r.stdout), 'an unknown flag: one line, the usage, exit 2', r.stdout);
r = spawnSync(process.execPath, [TOOL, '--check', '--root'], { encoding: 'utf8' });
ok(r.status === 2 && /--root needs a value: --root <dir>/.test(r.stdout), '--root without its folder: exit 2', r.stdout);
ok(run('--check', '--list').status === 2, 'two modes at once: exit 2');
ok(run('nope.js').status === 2, 'a file that is no built file: exit 2');
r = run('--help');
ok(r.status === 0 && /--from-parts/.test(r.stdout) && /--where/.test(r.stdout), '--help prints the declared flags, exit 0', r.stdout);

console.log(`\n${n - bad} of ${n} passed`);
if (bad) console.log(`(the tree is kept: ${T})`);
else fs.rmSync(T, { recursive: true, force: true });
process.exitCode = bad ? 1 : 0;
