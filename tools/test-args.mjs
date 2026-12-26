// tools/lib/args.mjs, the tools' declared flags (plan row MR, row 3): types, defaults, short flags, positionals, and each
// refusal (an unknown flag, a flag without its value, a value for a flag that takes none, no number, an argument where
// none is taken), in process and through a small tool run as a command (one line, the usage, exit 2; --help exit 0, whole
// into a pipe). Then each tool moved onto it refuses an unknown flag with exit 2 and prints its usage with --help.
//   node tools/test-args.mjs        (Node only, a few seconds; tools/test-own.mjs runs it)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { args, usageOf } from './lib/args.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let bad = 0, n = 0;
const ok = (c, what, more = '') => { n++; if (c) console.log('ok   ' + what); else { bad++; console.log('FAIL ' + what + (more ? '\n     ' + String(more).trim().split('\n').slice(0, 8).join('\n     ') : '')); } };
const SPEC = {
  tool: 'tools/x.mjs', usage: 'node tools/x.mjs [--check] [file ...]', about: 'A made-up tool.', positionals: '[file ...]', throw: true,
  flags: {
    check: { type: 'boolean', help: 'exits 1 when not current' },
    root: { type: 'string', value: '<dir>', help: 'another copy' },
    j: { type: 'number', short: 'j', value: '<k>', default: 1, help: 'k at a time' },
    old: { type: 'boolean', hidden: true },
  },
};
const P = a => args(SPEC, a);
const refused = a => { try { P(a); return ''; } catch (e) { return e.usage ? e.line : 'threw ' + e.message; } };

let r = P([]);
ok(r.values.check === false && r.values.root === undefined && r.values.j === 1 && r.values.old === false && r.positionals.length === 0, 'defaults: a boolean false, a string undefined, a number its default');
r = P(['--check', '--root', 'a b', '-j', '3', 'f1', 'f2']);
ok(r.values.check === true && r.values.root === 'a b' && r.values.j === 3 && r.positionals.join() === 'f1,f2', 'values, a short flag, a number, positionals');
r = P(['--root=x', '--j', '2']);
ok(r.values.root === 'x' && r.values.j === 2, '--flag=value and the long name of a short flag');
ok(refused(['--bogus']) === 'unknown flag --bogus', 'an unknown flag', refused(['--bogus']));
ok(refused(['-q']) === 'unknown flag -q', 'an unknown short flag', refused(['-q']));
ok(refused(['--root']) === '--root needs a value: --root <dir>', 'a flag without its value at the end', refused(['--root']));
ok(refused(['--root', '--check']) === '--root needs a value: --root <dir>', 'a flag without its value before another flag', refused(['--root', '--check']));
ok(refused(['--root=']) === '--root needs a value: --root <dir>', 'an empty value', refused(['--root=']));
ok(refused(['-j']) === '-j needs a value: -j <k>', 'a short flag without its value', refused(['-j']));
ok(refused(['-j', 'many']) === '-j needs a number, not many', 'a number that is none', refused(['-j', 'many']));
{
  const few = { tool: 't', flags: { every: { type: 'number', over: 0 }, runs: { type: 'number', least: 1, default: 1 } } }, no = a => { try { return args({ ...few, throw: true }, a).values; } catch (e) { return e.line; } };
  ok(no(['--every', '0']) === '--every needs a number over 0, not 0' && no(['--every', '-6']) === '--every needs a number over 0, not -6' && no(['--runs', '0']) === '--runs needs 1 or more, not 0', 'a number too small (over, least) is refused', [no(['--every', '0']), no(['--runs', '0'])]);
  ok(no(['--every', '.5', '--runs', '1']).every === .5 && no([]).runs === 1 && no([]).every === undefined, 'and one that is not is taken', no(['--every', '.5']));
}
ok(refused(['--check=1']) === '--check takes no value', 'a value for a flag that takes none', refused(['--check=1']));
let e2 = ''; try { args({ ...SPEC, positionals: false }, ['f1']); } catch (e) { e2 = e.line; }
ok(e2 === 'f1: this tool takes no such argument', 'a positional where the tool takes none', e2);
// (the second modularity review, row 1: a build reads --root itself, as the argument after it) separate: --flag=value refused
const SEP = { ...SPEC, flags: { ...SPEC.flags, root: { ...SPEC.flags.root, separate: true } } };
let e3 = ''; try { args(SEP, ['--check', '--root=/x']); } catch (e) { e3 = e.line; }
ok(e3 === '--root=/x: give its value as the argument after it, --root /x (the tool reads it only there)', 'separate: --flag=value refused, the form to write instead named', e3);
ok(args(SEP, ['--root', '/x']).values.root === '/x' && refused(['--root=/x']) === '', 'separate: its value as the argument after it taken; --flag=value still taken where separate is not set');
r = P(['--help']);
ok(r.help === true, '--help is known without being declared');
const U = usageOf(SPEC);
ok(/^usage: node tools\/x\.mjs \[--check\] \[file \.\.\.\]\nA made-up tool\.\nflags:\n  --check       exits 1 when not current\n  --root <dir>  another copy\n  -j <k>        k at a time$/.test(U) && !/--old/.test(U), 'the usage: its line, about, each flag with its value and help; hidden flags left out', U);

// ---- as a command: one line and the usage, exit 2; --help exit 0, whole into a pipe
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'test-args-'));
const tool = path.join(T, 'x.mjs');
{ const F = { tilt: { type: 'number' }, ctl: { type: 'string', multiple: true }, check: { type: 'boolean' } }, V = (...a) => args({ tool: 't', flags: F, positionals: 'x', throw: true }, a).values;
  ok(V('--tilt', '-60').tilt === -60 && V('--tilt', '-.5', '--check').tilt === -.5 && V('--tilt=-3').tilt === -3, 'a number below nought is a value, not a flag');
  ok(JSON.stringify(V('--ctl', 'a=1', '--ctl', 'b=2').ctl) === '["a=1","b=2"]' && JSON.stringify(V().ctl) === '[]', 'multiple: every value of a flag given again, none: an empty list'); }
const spec = { ...SPEC }; delete spec.throw;
fs.writeFileSync(tool, `import { args } from ${JSON.stringify(pathToFileURL(path.join(HERE, 'lib', 'args.mjs')).href)};\n` +
  `const flags = ${JSON.stringify(spec.flags)};\n` +
  `flags.about = { type: 'boolean', help: 'x'.repeat(3000) };\n` +   // (a long usage: a pipe still gets all of it)
  `const r = args({ tool: 'tools/x.mjs', usage: ${JSON.stringify(spec.usage)}, positionals: '[file ...]', flags });\nconsole.log(JSON.stringify(r));\n`);
const run = (...a) => spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8' });
let c = run('--bogus');
ok(c.status === 2 && c.stdout.split('\n')[0] === 'tools/x.mjs: unknown flag --bogus' && /^usage: /m.test(c.stdout), 'command: an unknown flag prints one line and the usage, exit 2', c.stdout);
c = run('--root');
ok(c.status === 2 && c.stdout.split('\n')[0] === 'tools/x.mjs: --root needs a value: --root <dir>', 'command: a flag without its value, exit 2', c.stdout);
c = run('-h');
ok(c.status === 0 && /^usage: node tools\/x\.mjs/.test(c.stdout) && c.stdout.includes('x'.repeat(3000)), 'command: -h prints the usage, exit 0', c.stdout.slice(0, 200));
c = spawnSync('bash', ['-c', `"${process.execPath}" "${tool}" --help | wc -c`], { encoding: 'utf8' });
ok(+c.stdout.trim() > 3000, 'command: --help into a pipe is whole', c.stdout);
c = run('--check', 'a');
ok(c.status === 0 && JSON.parse(c.stdout).positionals[0] === 'a', 'command: a valid call goes on', c.stdout);
fs.rmSync(T, { recursive: true, force: true });

// ---- the tools moved onto it (their own --help and an unknown flag; nothing else runs)
const tools = [['tools/paste.mjs', '--help'], ['tools/release.mjs', '--help'], ['tools/engine/all.mjs', '--help'], ['tools/test-own.mjs', '--help'], ['tools/perf.mjs', '--help'], ['tools/checks.mjs', '--help'], ['tools/collab.mjs', '--help']];
for (const [t, h] of tools) {
  const f = path.join(HERE, '..', t);
  const u = spawnSync(process.execPath, [f, '--no-such-flag'], { encoding: 'utf8', timeout: 60000 });
  ok(u.status === 2 && u.stdout.split('\n')[0] === `${t}: unknown flag --no-such-flag`, `${t}: an unknown flag, exit 2`, u.stdout + u.stderr);
  const v = spawnSync(process.execPath, [f, h], { encoding: 'utf8', timeout: 60000 });
  ok(v.status === 0 && v.stdout.length > 40, `${t} ${h}: exit 0 with its usage`, v.stdout.slice(0, 300) + v.stderr.slice(0, 300));
}

console.log(`\n${n - bad} of ${n} passed`);
process.exitCode = bad ? 1 : 0;
