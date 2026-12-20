// The test of tools/docs/rules.mjs (the rules a script can check): node tools/docs/test-rules.mjs
// It writes a small pretend repository into a folder of the system's temporary folder (os.tmpdir(); tools/test-own.mjs
// gives each test its own and removes a passed test's), with copies of toc.mjs and now.mjs, runs rules.mjs there on a
// clean tree (no warning), then breaks one rule at a time and expects that check's warning. Exit 1 on a failure.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOL = path.join(HERE, 'rules.mjs');
let fails = 0, n = 0;
const ok = (c, what, out) => { n++; if (!c) { fails++; console.log('FAIL ' + what + (out ? '\n' + out : '')); } };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-rules-'));
const W = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
const R = f => fs.readFileSync(path.join(dir, f), 'utf8');
const run = (...a) => spawnSync(process.execPath, [TOOL, '--root', dir, '--now', '2026-12-15T09:00:00Z', ...a], { encoding: 'utf8' });

W('tools/docs/toc.mjs', fs.readFileSync(path.join(HERE, 'toc.mjs'), 'utf8').replace(/const DEF = \[[^\]]*\]/, "const DEF = ['testing']"));
W('tools/docs/now.mjs', fs.readFileSync(path.join(HERE, 'now.mjs'), 'utf8'));
W('CLAUDE.md', ['# CLAUDE.md', '', '**No approval prompts** (the owner, 18 November 2026). Never these:', '',
  '- No `rm`, `unlink`, `git clean`, `git reset --hard`, `git push --force`, `git branch -D`, `git worktree',
  '  remove --force` or `git checkout -- <file>`.', '- No `git stash`, `kill`, `pkill`, a bare `sleep`, `bench.mjs cancel` or a bare `--blocks`.', '',
  '**The machine and the checkout**', '', '- The owner says "put the current dev on main" (11 December 2026).', ''].join('\n'));
W('AGENTS.md', ['# AGENTS.md', '', '## Detail files', '', '| File | Covers |', '| --- | --- |', '| `docs/agents/testing.md` | tests |', '',
  '## Rules', '', '- Tests live in `tools/docs/` (the owner, 7 November 2026).', ''].join('\n'));
W('docs/agents/testing.md', '# Testing\n\n## One\n\nText.\n\n## Two\n\nMore.\n');
W('docs/now.md', '# Now\n\n## Steps\n\n- **2026-12-15 08:00 UTC** A fresh step.\n');
W('docs/plan-2026-12-08.md', '# Plan\n#### Frozen as of 14 December 2026 (plan row RP): see docs/plan.md.\nText.\n');
W('.claude/hooks/guard.mjs', '// judges against CLAUDE.md ("No approval prompts", "The machine and the checkout")\nconst WHY = {\n' +
  ['rm', 'git-clean', 'reset-hard', 'push-force', 'branch-D', 'worktree-force', 'checkout-dirty', 'stash', 'kill', 'sleep', 'bench-cancel', 'smoke-blocks']
    .map(r => `  '${r}': 'x',`).join('\n') + '\n};\n');
// (the pasted files: tools/paste.mjs and one part for each of its two built files, in step)
W('tools/paste.mjs', fs.readFileSync(path.join(HERE, '..', 'paste.mjs'), 'utf8'));
W('tools/lib/args.mjs', fs.readFileSync(path.join(HERE, '..', 'lib', 'args.mjs'), 'utf8'));   // (paste.mjs's flags, plan row MR)
for (const [f, d, p, t] of [['shared.js', 'tools/shell/shared', '01-a.js', 'a\n'], ['index.html', 'tools/shell/index', '01-a.html', '<p>\n']]) { W(f, t); W(d + '/' + p, t); }
// (the package docs, read by refs, stale and pointers: a guide whose facts match the pretend tree, and what it points to)
W('sw.js', "const VERSION = 'networks-v9';\n");
W('three-r187.min.js', 'new'); W('three.min.js', 'new'); W('three-r128.min.js', 'old');
W('tools/engine/e1_head.js', '//#part a\nconst a = 1;\n//#part b\nconst b = 2;\n');
W('tools/packages/DRAWING.md', '# Drawing\n\n## Budgets (7 December 2026)\n\nText.\n');
W('tools/packages/AUTHORING.md', ['# Guide', '', '## 1. Words', '', '**A part.** The engine\'s 2 parts, in `tools/engine/e1_head.js:3`;',
  'a set\'s `THREE` is three.js r187.', '(The miniatures: three.js r128, which r187 runs too.) The app as it is at networks-v9.', '',
  '## 2. More', '', 'See section 1, "A part", `DRAWING.md`, "Budgets", and `docs/agents/testing.md`, section 9, "One"', '(no such section: the whole file).', ''].join('\n'));
spawnSync(process.execPath, [path.join(dir, 'tools/docs/toc.mjs')], { encoding: 'utf8' });

// the clean tree: no warning, exit 0 even with --strict
let r = run();
ok(r.status === 0 && /no warnings/.test(r.stdout), 'clean tree has no warning', r.stdout + r.stderr);
ok(run('--strict').status === 0, 'clean tree --strict exits 0');
ok(run('--only', 'nope').status === 2, 'an unknown check is a usage error');
ok(run('--bogus').status === 2, 'an unknown argument is a usage error');
ok(run('--list').stdout.split('\n').filter(Boolean).length === 11, '--list names eleven checks');

// one break a check: [name, break it, undo it, the warning expected]
const keep = {};
const swap = (f, a, b) => { keep[f] = keep[f] ?? R(f); W(f, R(f).replace(a, b)); };
const undo = f => { W(f, keep[f]); delete keep[f]; };
const cases = [
  ['size', () => swap('AGENTS.md', '# AGENTS.md', '# AGENTS.md\n\n' + 'x'.repeat(47 * 1024)), () => undo('AGENTS.md'), /warn size: .*over 46 KB/],
  ['toc', () => swap('docs/agents/testing.md', 'More.', 'More.\n\n## Three\n'), () => undo('docs/agents/testing.md'), /warn toc: .*testing\.md/],
  ['toc default list', () => W('docs/agents/extra.md', '# Extra\n\n## A\n'), () => fs.renameSync(path.join(dir, 'docs/agents/extra.md'), path.join(dir, 'extra.md.off')), /warn toc: docs\/agents\/extra\.md has headings/],
  ['detail', () => W('docs/agents/extra.md', '# Extra\n'), () => fs.renameSync(path.join(dir, 'docs/agents/extra.md'), path.join(dir, 'extra2.md.off')), /warn detail: docs\/agents\/extra\.md/],
  ['dated new', () => W('docs/handover-2026-12-15.md', '# H\n#### Frozen\n'), () => fs.renameSync(path.join(dir, 'docs/handover-2026-12-15.md'), path.join(dir, 'h.off')), /warn dated: docs\/handover-2026-12-15\.md is a new dated page/],
  ['dated unfrozen', () => swap('docs/plan-2026-12-08.md', '#### Frozen', 'Was'), () => undo('docs/plan-2026-12-08.md'), /warn dated: docs\/plan-2026-12-08\.md has no frozen line/],
  ['now', () => swap('docs/now.md', '2026-12-15 08:00', '2026-12-13 08:00'), () => undo('docs/now.md'), /warn now: /],
  ['refs', () => swap('AGENTS.md', '`tools/docs/`', '`tools/nowhere.mjs`'), () => undo('AGENTS.md'), /warn refs: AGENTS\.md:\d+ names `tools\/nowhere\.mjs`/],
  ['refs gone', () => W('stories/design.js', '//'), () => fs.renameSync(path.join(dir, 'stories'), path.join(dir, 'stories.off')), /warn refs: stories\/design\.js exists again/],
  ['never claude', () => swap('CLAUDE.md', '`git stash`, ', ''), () => undo('CLAUDE.md'), /warn never: CLAUDE\.md's never-list no longer holds `git stash`/],
  ['never softened', () => swap('CLAUDE.md', '- No `git stash`', '- Avoid `git stash`'), () => undo('CLAUDE.md'), /warn never: CLAUDE\.md names `git stash` only in an item that no longer forbids it/],
  ['never hook', () => swap('.claude/hooks/guard.mjs', "  'sleep': 'x',\n", ''), () => undo('.claude/hooks/guard.mjs'), /warn never: the guard hook has no rule sleep/],
  ['never heading', () => swap('CLAUDE.md', '**The machine and the checkout**', '**The box**'), () => undo('CLAUDE.md'), /warn never: .*heading "The machine and the checkout"/],
  ['quotes attribution', () => swap('AGENTS.md', '(the owner, 7 November 2026)', '(the owner, after a test)'), () => undo('AGENTS.md'), /warn quotes: AGENTS\.md:\d+ attributes to the owner without a date/],
  ['pasted', () => swap('shared.js', 'a', 'b'), () => undo('shared.js'), /warn pasted: shared\.js is out of step with its parts/],
  ['quotes undated', () => swap('CLAUDE.md', ' (11 December 2026)', ''), () => undo('CLAUDE.md'), /warn quotes: CLAUDE\.md:\d+ quotes "put the current dev on main"/],
  ['refs in a package doc', () => swap('tools/packages/AUTHORING.md', '`docs/agents/testing.md`', '`docs/agents/gone.md`'), () => undo('tools/packages/AUTHORING.md'), /warn refs: tools\/packages\/AUTHORING\.md:\d+ names `docs\/agents\/gone\.md`/],
  ['stale three.js', () => swap('tools/packages/AUTHORING.md', 'is three.js r187.', 'is three.js r128.'), () => undo('tools/packages/AUTHORING.md'), /warn stale: tools\/packages\/AUTHORING\.md:6 says three\.js r128: the app's is r187/],
  ['stale parts', () => swap('tools/packages/AUTHORING.md', "engine's 2 parts", "engine's 401 parts"), () => undo('tools/packages/AUTHORING.md'), /warn stale: tools\/packages\/AUTHORING\.md:5 counts 401 engine parts: .* hold 2 \/\/#part lines/],
  ['stale version', () => swap('tools/packages/AUTHORING.md', 'at networks-v9', 'at networks-v8'), () => undo('tools/packages/AUTHORING.md'), /warn stale: .*as it is at networks-v8: sw\.js's VERSION is networks-v9/],
  ['pointers own section', () => swap('tools/packages/AUTHORING.md', 'section 1, "A part"', 'section 2, "A part"'), () => undo('tools/packages/AUTHORING.md'), /warn pointers: tools\/packages\/AUTHORING\.md:11 points to "A part" in section 2 of tools\/packages\/AUTHORING\.md/],
  ['pointers a file beside', () => swap('tools/packages/DRAWING.md', '## Budgets', '## Costs'), () => undo('tools/packages/DRAWING.md'), /warn pointers: .*points to "Budgets" of tools\/packages\/DRAWING\.md/],
  ['pointers no file', () => swap('tools/packages/AUTHORING.md', '`DRAWING.md`, "Budgets"', '`DRAWN.md`, "Budgets"'), () => undo('tools/packages/AUTHORING.md'), /warn pointers: .*points to DRAWN\.md, which is neither beside it nor from the root/],
  ['pointers a line past the end', () => swap('tools/packages/AUTHORING.md', 'e1_head.js:3', 'e1_head.js:30'), () => undo('tools/packages/AUTHORING.md'), /warn pointers: .*names tools\/engine\/e1_head\.js:30, past its end \(4 lines\)/],
];
for (const [name, brk, fix, want] of cases) {
  brk();
  r = run();
  ok(want.test(r.stdout) && r.status === 0, `${name}: warns`, r.stdout);
  ok(run('--strict').status === 1, `${name}: --strict exits 1`);
  fix();
  r = run();
  ok(/no warnings/.test(r.stdout), `${name}: clean again once mended`, r.stdout);
}
// a quoted heading of a doc is a citation, not a quote
swap('AGENTS.md', '- Tests live', '- The owner\'s words are in `docs/agents/testing.md` ("One more heading here").\n- Tests live');
W('docs/agents/testing.md', R('docs/agents/testing.md').replace('## One', '## One more heading here'));
spawnSync(process.execPath, [path.join(dir, 'tools/docs/toc.mjs')], { encoding: 'utf8' });
ok(/no warnings/.test(run('--only', 'quotes').stdout), 'a quoted heading is not an undated quote', run('--only', 'quotes').stdout);

console.log(`${n - fails} of ${n} passed`);
process.exit(fails ? 1 : 0);
