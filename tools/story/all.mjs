// Everything the story tools can say of a story on this machine, one summary, one exit code: is it built, its pictures on the
// page, on a phone and from the headset's seat, its hand-overs frame by frame, what its moments cost, how near it comes, how it opens.
//   node tools/story/all.mjs <key> [--every 3] [--only shot,seat] [-j 2]
// look: the tool is content, and names places somebody should look at (a pop, a moment with many triangles, a picture of nearly one colour):
// no failure, the exit code stays 0.
// A thing is ok when its tool exits 0 and has said its last word; one that says nothing at all, stops short, or falls silent and is
// stopped has failed, and the line says which (part.mjs).
// Each tool's whole word is in <out>/<name>.txt, its pictures beside it. What does not depend on each other runs side by side,
// two at a time on four cores (a browser that draws in software takes two of them); the opening is a timing, so it runs alone,
// last. What only a headset can say is not here: node tools/bench/bench.mjs whole <key>, and gate.mjs for the materials.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { tool, root, outOf, shown, secs, fail } from './lib.mjs';
import { part } from './part.mjs';

const { S, V } = tool({ name: 'all', usage: 'node tools/story/all.mjs <key> [--every 3] [--only shot,seat] [-j 2]',
  about: 'Every story tool that needs no headset, one summary, one exit code.',
  flags: {
    every: { type: 'number', over: 0, value: '<s>', default: 3, help: 'cost and seat: a moment every so many seconds of the whole story (3; seat looks finer where something is near)' }, only: { type: 'string', value: '<a,b>', help: 'of built, script, shot, phone, headset, film, cost, seat, opening' },
    j: { type: 'number', least: 1, short: 'j', value: '<n>', help: 'so many at a time (half the cores)' }, patience: { type: 'number', over: 0, value: '<s>', help: 'a thing that says nothing for so long is stopped (300; the opening, which has less to say, 600)' }, out: { type: 'string', value: '<dir>', help: 'where (packages/<key>/src/shots/all, which git ignores)' },
  } });
const out = outOf(S, V, 'all'), t0 = Date.now(), here = n => path.join(root, 'tools', 'story', n + '.mjs'), build = path.join(S.src, 'build.mjs');
const ONE = /^\(nearly one colour at .*/m, JOBS = {
  built: { f: build, a: ['--check'], ends: /^packages\//, says: 'main.js is what its sources build' },
  ...(fs.existsSync(path.join(S.src, 'script.mjs')) ? { script: { f: here('score'), a: [S.key, '--check'], says: 'its timeline is what its script says' } } : {}),
  cost: { f: here('cost'), a: [S.key, '--every', String(V.every), '--json', path.join(out, 'cost.json')], ends: /^\d+ moments in .* not a measurement$/, look: /over \d+,000 triangles|, [1-9]\d* over / },   // (the longest first)
  film: { f: here('film'), a: [S.key, '--out', path.join(out, 'film')], ends: /^\d+ frames in \d+ s: /, look: /places? to look at/ },
  seat: { f: here('seat'), a: [S.key, '--every', String(V.every)], ends: /^\d+ moments in .* only a headset shows$/ },
  shot: { f: here('shot'), a: [S.key, '--out', path.join(out, 'shot')], ends: /: \d+ pictures? in \d+ s$/, look: ONE },
  phone: { f: here('shot'), a: [S.key, '--phone', '--out', path.join(out, 'phone')], ends: /: \d+ pictures? in \d+ s$/, look: ONE },
  headset: { f: here('shot'), a: [S.key, '--headset', '--out', path.join(out, 'headset')], ends: /: \d+ pictures? in \d+ s$/ },
  opening: { f: here('opening'), a: [S.key], ends: /^opening of \S+: ok/, alone: true, quiet: 600 },
};
const want = V.only ? V.only.split(',').map(s => s.trim()).filter(Boolean) : Object.keys(JOBS), odd = want.filter(n => !JOBS[n]);
if (odd.length || !want.length) fail(`--only ${V.only}: of ${Object.keys(JOBS).join(', ')}`);

const run = async n => {
  const J = JOBS[n];
  const r = fs.existsSync(J.f) ? await part(J.f, J.a, { cwd: root, ends: J.ends, quiet: V.patience || J.quiet }) : { ok: false, code: 1, t: 0, text: '', why: `there is no ${shown(J.f)}`, lines: [] };
  fs.writeFileSync(path.join(out, n + '.txt'), `$ node ${shown(J.f)} ${J.a.join(' ')}\n${r.text}${r.why ? `\n(${r.why})\n` : ''}`);
  const L = r.lines, seen = r.ok && J.look && J.look.exec(J.look.multiline ? r.text : L[L.length - 1]), q = { n, ok: r.ok, look: !!seen, t: r.t, last: r.ok && J.says || seen && J.look.multiline && seen[0].replace(/^\(|\)$/g, '') || r.why || (L[L.length - 1] || `(no output, exit ${r.code})`).trim(), bad: r.ok ? [] : L.filter(l => /FAIL|NEAR|error|Error|not as|THE PAGE SAID/.test(l)).slice(0, 6) };
  console.log(line(q)); for (const l of q.bad) if (l.trim() !== q.last) console.log('             ' + l.trim().slice(0, 200)); return q;
};
process.stdout.on('error', () => {});   // (read by a pipe that has closed, | head: the files still get everything)
const line = r => `${r.look ? 'look' : r.ok ? 'ok  ' : 'FAIL'} ${r.n.padEnd(8)} ${r.t.toFixed(0).padStart(4)} s  ${r.last.slice(0, 220)}`;
const J = V.j || Math.max(1, Math.floor(os.cpus().length / 2)), side = want.filter(n => !JOBS[n].alone).sort((a, b) => Object.keys(JOBS).indexOf(a) - Object.keys(JOBS).indexOf(b)), res = []; let next = 0;
console.log(`${S.sj.title} (${S.key}): ${want.length} things, ${J} at a time; each one's whole word in ${shown(out)}/`);
await Promise.all(Array.from({ length: J }, async () => { while (next < side.length) res.push(await run(side[next++])); }));
for (const n of want) if (JOBS[n].alone) res.push(await run(n));
const bad = res.filter(r => !r.ok), look = res.filter(r => r.look).map(r => r.n);
console.log(`${res.length - bad.length} of ${res.length} ok in ${secs(t0)} (one after the other ${res.reduce((s, r) => s + r.t, 0).toFixed(0)} s)${bad.length ? ': ' + bad.map(r => r.n).join(', ') + ' failed' : ''}${look.length ? `; places to look at: ${look.join(', ')}` : ''}`);
process.exitCode = bad.length ? 1 : 0;
