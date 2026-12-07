#!/usr/bin/env node
// Bake a story copy's timing back into the story (step 16, slice P1-9; tools/engine/SPEC.md, "The timeline as data"):
// the timeline the studio's lane view saved into a copy on the relay (the copy's arrangement, layout.json's story.timeline:
// { v: 1, from: the story's TIMELINE.fp, ev }) written into the story's packages/<key>/src/timeline.json, in its one form
// (tools/engine/timeline.mjs format). It reads only: the relay is never written (the copy, once the story is built with the
// timing, finds its `from` no longer the story's and plays the story's own, which is now the same).
//
//   node tools/engine/bake.mjs <key>                     the copy <key>-copy on the relay, baked into src/timeline.json
//   node tools/engine/bake.mjs <key> --copy <name>       another copy of the story
//   node tools/engine/bake.mjs <key> --file <f.json>     from a file: a copy's layout.json, its arrangement, or its timeline
//   ... --dry                                            the differences printed, nothing written
//   ... --check                                          exit 1 when src/timeline.json does not hold the copy's timing yet
//   ... --build                                          after writing: the story's build and the packages' scan
//   ... --relay <url>  --root <dir>                      another relay (else NOTES_RELAY, else the test place); another checkout
//
// The relay's password: BAKE_TOKEN or NOTES_TOKEN (never printed, written or put in an address). Refused, with the reason
// and nothing written: a copy made on another timeline of the story (its from is not the story's fingerprint now), an event
// that is not one (tools/engine/e3_story.js tlNorm says why), and an event the story could not play back from its file (a
// set, param, panel line or $value its own timeline does not name: such an event is the copy's, never the story's).
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { FILE, KINDS, norm, check, fp, read, format } from './timeline.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), has = f => args.includes(f), opt = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const die = (m, code) => { console.error(m); process.exit(code === undefined ? 2 : code); };
const key = args.find((a, i) => !a.startsWith('--') && !['--copy', '--file', '--relay', '--root'].includes(args[i - 1]));
if (!key || has('--help') || !/^[a-z][a-z0-9-]{0,30}$/.test(key)) die('Usage: node tools/engine/bake.mjs <key> [--copy <name>] [--file <layout|arrangement|timeline json>] [--dry] [--check] [--build] [--relay <url>] [--root <dir>]\nEnvironment: NOTES_RELAY (or --relay), BAKE_TOKEN or NOTES_TOKEN (the relay\'s password)');
const ROOT = path.resolve(opt('--root') || path.join(HERE, '..', '..'));
const SRC = path.join(ROOT, 'packages', key, 'src'), REL = path.relative(ROOT, path.join(SRC, FILE)).split(path.sep).join('/');
const COPY = opt('--copy') || key + '-copy';
const RELAY = String(opt('--relay') || process.env.NOTES_RELAY || 'https://stories.lab.lbi-netmed.com').replace(/\/+$/, '');
const TOKEN = process.env.BAKE_TOKEN || process.env.NOTES_TOKEN || '';

// ---- the story's own timeline
let own;
try { own = read(SRC); } catch (e) { die(`${key}: ${e.message}`); }
if (!own) die(`${key}: no src/${FILE}: its timeline is code, not data, and there is nothing to bake into (tools/engine/SPEC.md, "The timeline as data")`);
const OWN = own.data, ownFp = fp(OWN), ownEv = norm(OWN.ev).ev;

// ---- the copy's timing: a file, or the copy on the relay
async function timing() {
  let j, where;
  if (opt('--file')) {
    where = opt('--file');
    try { j = JSON.parse(fs.readFileSync(where, 'utf8').replace(/^﻿/, '')); } catch (e) { die(`${where}: ${e.message}`); }
  } else {
    where = `${COPY} on ${RELAY}`;
    let r;
    try { r = await fetch(RELAY + '/api/scenes/' + encodeURIComponent(COPY), { headers: TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}, cache: 'no-store' }); } catch (e) { die(`Could not reach ${RELAY}: ${e.message}`); }
    if (r.status === 401) die('The relay wants its password: set BAKE_TOKEN (or NOTES_TOKEN).');
    if (r.status === 404) die(`${COPY}: no such copy on ${RELAY} (--copy names another)`);
    if (!r.ok) die(`${where}: HTTP ${r.status}`);
    try { j = (await r.json()).layout; } catch (e) { die(`${where}: not JSON`); }
  }
  // a layout.json ({ studio, story }), an arrangement ({ v, key, timeline }) or a timeline ({ v, from, ev })
  const A = j && j.story && typeof j.story === 'object' ? j.story : j && typeof j.key === 'string' ? j : null;
  if (A && A.key !== key) die(`${where}: a copy of ${A.key}, not of ${key}`, 1);
  const T = A ? A.timeline : j;
  if (!T) die(`${where}: no timing (the copy's timeline was never saved, or was taken out because it equalled the story's own)`, 1);
  if (typeof T !== 'object' || T.v !== 1 || typeof T.from !== 'string' || !Array.isArray(T.ev)) die(`${where}: its timeline is not { v: 1, from, ev }`);
  return { T, A, where };
}

// ---- what cannot go back into the story: events norm refuses, and ones naming what the story's own timeline never names
const names = ev => {
  const N = { set: new Set(), param: new Set(Object.keys(OWN.start || {})), line: new Set(), val: new Set() };
  for (const e of ev) {
    if (e.what === 'show' || e.what === 'hide') N.set.add(e.on);
    else if (KINDS[e.what].lane) { if (e.set !== undefined) N.set.add(e.set); if (e.what === 'line') N.line.add(e.line); }
    else N.param.add(e.on);
    for (const f of KINDS[e.what].val || []) if (typeof e[f] === 'string') N.val.add(e[f]);
  }
  for (const v of Object.values(OWN.start || {})) if (typeof v === 'string') N.val.add(v);
  return N;
};
function refusals(T) {
  const out = [], N = names(ownEv), r = norm(T.ev), say = (i, e, why) => out.push([i, `  ev[${i}]${e && typeof e === 'object' ? ` (${[e.what, e.on, typeof e.t === 'number' ? e.t + ' s' : ''].filter(Boolean).join(' ')})` : ''}: ${why}`]);
  for (const b of r.bad) say(b.i, T.ev[b.i], b.why);
  T.ev.forEach((e, i) => {
    if (r.bad.some(b => b.i === i)) return;
    const x = norm([e]).ev[0], miss = [];
    if ((x.what === 'show' || x.what === 'hide') && !N.set.has(x.on)) miss.push(`set ${x.on}`);
    if (!KINDS[x.what].lane && x.what !== 'show' && x.what !== 'hide' && !N.param.has(x.on)) miss.push(`param ${x.on}`);
    if (x.set !== undefined && !N.set.has(x.set)) miss.push(`set ${x.set}`);
    if (x.what === 'line' && !N.line.has(x.line)) miss.push(`panel line ${x.line}`);
    for (const f of KINDS[x.what].val || []) if (typeof x[f] === 'string' && !N.val.has(x[f])) miss.push(`value ${x[f]}`);
    if (miss.length) say(i, e, `${miss.join(', ')}: not in the story's own timeline, so not written back (add it to src/${FILE} by hand if the story has it)`);
  });
  const lines = T.ev.filter(e => e && e.what === 'line').map(e => e.line), twice = [...new Set(lines.filter((l, i) => lines.indexOf(l) !== i))];
  if (twice.length) out.push([1e9, `  panel line${twice.length > 1 ? 's' : ''} ${twice.join(', ')}: shown twice (a line comes in once)`]);
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}

// ---- the differences, event by event: an event's identity is everything but its time and length, paired in time order
const ident = e => JSON.stringify(Object.assign({}, e, { t: 0, dur: 0 }));
const fmtS = x => (Math.round(x * 1000) / 1000) + ' s';
const desc = e => `${e.what} ${e.what === 'line' ? e.line : e.what === 'cue' ? e.name : e.what === 'cam' ? (e.view || 'default') : e.what === 'label' ? String(e.html).replace(/<[^>]*>/g, '').slice(0, 30) : e.on}`;
function diff(a, b) {
  const by = new Map(), out = [];
  a.forEach(e => { const k = ident(e); if (!by.has(k)) by.set(k, { a: [], b: [] }); by.get(k).a.push(e); });
  b.forEach(e => { const k = ident(e); if (!by.has(k)) by.set(k, { a: [], b: [] }); by.get(k).b.push(e); });
  let same = 0;
  for (const { a: A, b: B } of by.values()) {
    for (let i = 0; i < Math.max(A.length, B.length); i++) {
      const x = A[i], y = B[i];
      if (x && y) {
        const ch = [];
        if (x.t !== y.t) ch.push(`at ${fmtS(x.t)} -> ${fmtS(y.t)} (${y.t > x.t ? '+' : ''}${fmtS(y.t - x.t)})`);
        if (x.dur !== y.dur) ch.push(`for ${x.dur === undefined ? '-' : fmtS(x.dur)} -> ${y.dur === undefined ? '-' : fmtS(y.dur)}`);
        if (ch.length) out.push([y.t, `  moved    ${desc(y)}: ${ch.join(', ')}`]); else same++;
      } else if (y) out.push([y.t, `  added    ${desc(y)} at ${fmtS(y.t)}${y.dur !== undefined ? ' for ' + fmtS(y.dur) : ''}`]);
      else out.push([x.t, `  removed  ${desc(x)} at ${fmtS(x.t)}`]);
    }
  }
  return { lines: out.sort((p, q) => p[0] - q[0]).map(p => p[1]), same };
}

const { T, A, where } = await timing();
if (T.from !== ownFp) die(`${where}: its timing was made on another timeline of ${key} (fingerprint ${T.from}; the story's src/${FILE} is now ${ownFp}): nothing baked. Open the copy's Timing in the studio again (it starts from the story's own) and save, then bake.`, 1);
const bad = refusals(T);
if (bad.length) die(`${where}: ${bad.length} event${bad.length > 1 ? 's' : ''} cannot be written back into ${key}; nothing baked:\n${bad.join('\n')}`, 1);
const ev = norm(T.ev).ev, next = Object.assign({}, OWN, { ev }), text = format(next), d = diff(ownEv, ev);
const now = fs.readFileSync(path.join(SRC, FILE), 'utf8');
console.log(`${key}: the timing of ${where} against src/${FILE} (${ownFp}): ${d.lines.length ? d.lines.length + ' change' + (d.lines.length > 1 ? 's' : '') : 'no change'}, ${d.same} event${d.same === 1 ? '' : 's'} as they were`);
for (const l of d.lines) console.log(l);
if (check(next).length) die(`the baked timeline would not be one:\n${check(next).map(m => '  ' + m).join('\n')}`);
// (what the copy holds besides its timing stays the copy's: named, never baked)
const rest = A ? Object.keys(A).filter(k => !['v', 'key', 'timeline'].includes(k) && A[k] != null && !(typeof A[k] === 'object' && !Object.keys(A[k]).length)) : [];
if (rest.length) console.log(`  not baked (the copy's own, not timing): ${rest.join(', ')}`);
if (has('--check')) {
  if (now === text) { console.log(`${REL} holds this timing`); process.exit(0); }
  die(`${REL} does not hold this timing yet (node tools/engine/bake.mjs ${key}${opt('--copy') ? ' --copy ' + COPY : ''} writes it)`, 1);
}
if (has('--dry')) { console.log(now === text ? `(dry run: ${REL} already holds it)` : `(dry run: ${REL} not written)`); process.exit(0); }
if (now === text) { console.log(`${REL} already holds it: nothing written`); process.exit(0); }
fs.writeFileSync(path.join(SRC, FILE), text);
console.log(`wrote ${REL} (fingerprint ${fp(next)})`);
if (has('--build')) {
  for (const cmd of [[path.join(SRC, 'build.mjs')], [path.join(ROOT, 'tools', 'packages', 'scan.mjs')]]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, stdio: 'inherit' });
    if (r.status !== 0) die(`${path.relative(ROOT, cmd[0])} failed`, 1);
  }
  console.log(`built ${key}: its copy ${COPY} now plays the story's own timeline (the same timing; its saved timing is dropped as made on another timeline)`);
} else console.log(`next: node packages/${key}/src/build.mjs && node tools/packages/scan.mjs (or --build), then commit src/${FILE}, main.js and packages/index.json`);
