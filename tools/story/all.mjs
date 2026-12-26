// Everything the story tools can say of a story on this machine, one summary, one exit code: is it built, its pictures on the
// page and from the headset's seat, its hand-overs frame by frame, what its moments cost, how near it comes, how it opens.
//   node tools/story/all.mjs <key> [--every 6] [--only shot,seat] [-j 2]
// Each tool's whole word is in <out>/<name>.txt, its pictures beside it. What does not depend on each other runs side by side,
// two at a time on four cores (a browser that draws in software takes two of them); the opening is a timing, so it runs alone,
// last. What only a headset can say is not here: node tools/bench/bench.mjs whole <key>, and gate.mjs for the materials.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { tool, root, outOf, shown, secs, fail } from './lib.mjs';

const { S, V } = tool({ name: 'all', usage: 'node tools/story/all.mjs <key> [--every 6] [--only shot,seat] [-j 2]',
  about: 'Every story tool that needs no headset, one summary, one exit code.',
  flags: {
    every: { type: 'number', value: '<s>', default: 6, help: 'cost and seat: a moment every so many seconds of the whole story (6)' }, only: { type: 'string', value: '<a,b>', help: 'of built, script, shot, headset, film, cost, seat, opening' },
    j: { type: 'number', short: 'j', value: '<n>', help: 'so many at a time (half the cores)' }, out: { type: 'string', value: '<dir>', help: 'where (packages/<key>/src/shots/all, which git ignores)' },
  } });
const out = outOf(S, V, 'all'), t0 = Date.now(), here = n => path.join(root, 'tools', 'story', n + '.mjs'), build = path.join(S.src, 'build.mjs');
const JOBS = {
  built: { f: build, a: ['--check'], says: 'main.js is what its sources build' },
  ...(fs.existsSync(path.join(S.src, 'script.mjs')) ? { script: { f: here('score'), a: [S.key, '--check'], says: 'its timeline is what its script says' } } : {}),
  cost: { f: here('cost'), a: [S.key, '--every', String(V.every), '--json', path.join(out, 'cost.json')] },   // (the longest first)
  film: { f: here('film'), a: [S.key, '--out', path.join(out, 'film')] },
  seat: { f: here('seat'), a: [S.key, '--every', String(V.every)] },
  shot: { f: here('shot'), a: [S.key, '--out', path.join(out, 'shot')] },
  headset: { f: here('shot'), a: [S.key, '--headset', '--out', path.join(out, 'headset')] },
  opening: { f: here('opening'), a: [S.key], alone: true },
};
const want = V.only ? V.only.split(',').map(s => s.trim()).filter(Boolean) : Object.keys(JOBS), odd = want.filter(n => !JOBS[n]);
if (odd.length || !want.length) fail(`--only ${V.only}: of ${Object.keys(JOBS).join(', ')}`);

const run = n => new Promise(done => {
  const J = JOBS[n], t = Date.now(); let text = '';
  if (!fs.existsSync(J.f)) { done({ n, ok: true, t: 0, last: `no ${shown(J.f)}: nothing to check` }); return; }
  const p = spawn(process.execPath, [J.f, ...J.a], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  p.stdout.on('data', d => { text += d; }); p.stderr.on('data', d => { text += d; });
  p.on('close', code => {
    fs.writeFileSync(path.join(out, n + '.txt'), `$ node ${shown(J.f)} ${J.a.join(' ')}\n${text}`);
    const L = text.split('\n').map(l => l.trimEnd()).filter(l => l.trim() && !/^ {2}\w+ \d+ of \d+, \d+ s; about/.test(l));
    const r = { n, ok: code === 0, t: (Date.now() - t) / 1000, last: code === 0 && J.says || (L[L.length - 1] || `(no output, exit ${code})`).trim(), bad: code === 0 ? [] : L.filter(l => /FAIL|NEAR|error|Error|not as|THE PAGE SAID/.test(l)).slice(0, 6) };
    console.log(line(r)); for (const l of r.bad) if (l.trim() !== r.last) console.log('             ' + l.trim().slice(0, 200)); done(r);
  });
});
const line = r => `${r.ok ? 'ok  ' : 'FAIL'} ${r.n.padEnd(8)} ${r.t.toFixed(0).padStart(4)} s  ${r.last.slice(0, 220)}`;
const J = Math.max(1, V.j || Math.floor(os.cpus().length / 2)), side = want.filter(n => !JOBS[n].alone).sort((a, b) => Object.keys(JOBS).indexOf(a) - Object.keys(JOBS).indexOf(b)), res = []; let next = 0;
console.log(`${S.sj.title} (${S.key}): ${want.length} things, ${J} at a time; each one's whole word in ${shown(out)}/`);
await Promise.all(Array.from({ length: J }, async () => { while (next < side.length) res.push(await run(side[next++])); }));
for (const n of want) if (JOBS[n].alone) res.push(await run(n));
const bad = res.filter(r => !r.ok);
console.log(`${res.length - bad.length} of ${res.length} ok in ${secs(t0)} (one after the other ${res.reduce((s, r) => s + r.t, 0).toFixed(0)} s)${bad.length ? ': ' + bad.map(r => r.n).join(', ') + ' failed' : ''}`);
process.exitCode = bad.length ? 1 : 0;
