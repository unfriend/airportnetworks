// The test of tools/docs/now.mjs (the running record's step lines moved out after 24 hours): node tools/docs/test-now.mjs
// It writes a small pretend repository into a folder of the system's temporary folder (os.tmpdir(); tools/test-own.mjs
// gives each test its own and removes a passed test's) and runs now.mjs there with a fixed --now. Exit 1 on a failure.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const TOOL = path.join(path.dirname(fileURLToPath(import.meta.url)), 'now.mjs');
let fails = 0, n = 0;
const ok = (c, what) => { n++; if (!c) { fails++; console.log('FAIL ' + what); } };
const run = (root, ...a) => spawnSync(process.execPath, [TOOL, '--root', root, ...a], { encoding: 'utf8' });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-now-'));
fs.mkdirSync(path.join(dir, 'docs', 'history'), { recursive: true });
const NOW = path.join(dir, 'docs', 'now.md'), H12 = path.join(dir, 'docs', 'history', 'steps-2026-12.md');
const H11 = path.join(dir, 'docs', 'history', 'steps-2026-11.md');
const page = [
  '# Where things stand', '', 'Status text.', '',
  '## Steps', '', 'One line a step, newest first.', '',
  '- **2026-12-15 08:00 UTC** Fresh step.',
  '- **2026-12-14 10:30 UTC** Old step one,',
  '  going on over a second line.',
  '- **2026-12-14 09:00 UTC** Old step two.',
  '- **2026-11-30 23:50 UTC** A step of November.',
  '',
  '## After', '', 'Text after the section.', ''].join('\n');
fs.writeFileSync(NOW, page);

// --check and --dry write nothing
let r = run(dir, '--check', '--now', '2026-12-15T12:00:00Z');
ok(r.status === 1, '--check exits 1 with old steps: ' + r.status);
ok(/older than 24 hours.*Old step one/.test(r.stdout), '--check names an old step');
ok(!/Fresh step/.test(r.stdout), '--check leaves a fresh step out');
r = run(dir, '--dry', '--now', '2026-12-15T12:00:00Z');
ok(r.status === 0 && /would move/.test(r.stdout), '--dry says what would move');
ok(fs.readFileSync(NOW, 'utf8') === page && !fs.existsSync(H12), '--check and --dry change nothing');
r = run(dir, '--check', '--now', '2026-12-14T12:00:00Z');
ok(r.status === 1 && /2026-11-30/.test(r.stdout) && !/Old step/.test(r.stdout), 'only steps over 24 hours count');

// the move
r = run(dir, '--now', '2026-12-15T12:00:00Z');
ok(r.status === 0, 'the move exits 0: ' + r.stdout + r.stderr);
const after = fs.readFileSync(NOW, 'utf8');
ok(after.includes('- **2026-12-15 08:00 UTC** Fresh step.'), 'the fresh step stays');
ok(!after.includes('Old step') && !after.includes('going on over') && !after.includes('November'), 'the old steps leave docs/now.md');
ok(after.includes('One line a step, newest first.') && after.includes('## After\n\nText after the section.'), 'the rest of the page stays');
const h = fs.readFileSync(H12, 'utf8');
ok(h.startsWith('# Steps, December 2026'), 'the month file has its title');
ok(/## 14 December 2026\n\n- \*\*2026-12-14 10:30 UTC\*\* Old step one,\n  going on over a second line.\n- \*\*2026-12-14 09:00 UTC\*\* Old step two./.test(h), 'the day heading, newest first, the continuation line with its step');
ok(fs.existsSync(H11) && /## 30 November 2026\n\n- \*\*2026-11-30 23:50 UTC\*\* A step of November./.test(fs.readFileSync(H11, 'utf8')), 'a step goes to its own month');
r = run(dir, '--check', '--now', '2026-12-15T12:00:00Z');
ok(r.status === 0, '--check is green after the move');

// a second move on another day: the newer day first, nothing written twice
fs.writeFileSync(NOW, after.replace('- **2026-12-15 08:00 UTC** Fresh step.', '- **2026-12-15 08:00 UTC** Fresh step.\n- **2026-12-14 10:30 UTC** Old step one,\n  going on over a second line.'));
r = run(dir, '--now', '2026-12-16T09:00:00Z');
const h2 = fs.readFileSync(H12, 'utf8');
ok(h2.indexOf('## 15 December 2026') >= 0 && h2.indexOf('## 15 December 2026') < h2.indexOf('## 14 December 2026'), 'the newer day comes first');
ok(h2.split('Old step one').length === 2, 'a step already there is not written twice');
ok(!fs.readFileSync(NOW, 'utf8').includes('Fresh step'), 'the second move empties the section');
r = run(dir, '--now', '2026-12-16T09:00:00Z');
ok(r.status === 0 && fs.readFileSync(H12, 'utf8') === h2, 'a run with nothing old changes nothing');

// a bullet without a stamp; a page without the section
fs.writeFileSync(NOW, '# X\n\n## Steps\n\n- no stamp here\n');
r = run(dir, '--check', '--now', '2026-12-16T09:00:00Z');
ok(r.status === 1 && /no stamp it can read/.test(r.stdout), '--check fails a bullet without a stamp');
fs.writeFileSync(NOW, '# X\n\nNo section.\n');
r = run(dir, '--check');
ok(r.status === 2, 'no Steps section: exit 2');

console.log(`${n - fails} of ${n} checks passed${fails ? '' : ' (test-now)'}`);
process.exit(fails ? 1 : 0);
