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
//   ... --check                                          exit 0 when src/timeline.json holds the copy's timing (also once
//                                                        baked and built), 1 when not yet
//   ... --build                                          after writing: the story's build and the packages' scan
//   ... --relay <url>  --root <dir>                      another relay (else NOTES_RELAY, else the test place); another checkout
//
// The relay's password: BAKE_TOKEN or NOTES_TOKEN (never printed, written or put in an address; a --relay address with a
// user or password in it is refused). Refused, with the reason and nothing written: a copy made on another timeline of the
// story (its from is not the story's fingerprint now) whose events are not the file's already, an event that is not one
// (tools/engine/e3_story.js tlNorm says why), an event the story could not play back from its file (a set shown or hidden,
// a param, a set named, a panel line or a $value its own timeline does not name: such an event is the copy's, never the
// story's), a label whose words bring markup the story's own labels do not have (a copy plays them cut down to text with
// <b>, <i> and <br>: tlNorm's trust), and a panel line timed twice. A note an event of the story's has stays the file's
// (the copy's events take the notes of the story's own they pair with; a note is never timing).
// Exit codes: 0 done (written, nothing to write, a dry run, or --check: the file holds the timing); 1 refused, or --check:
// not held yet, or the build after it failed; 2 a wrong call, no src/timeline.json, a faulty file, or the relay not reached
// or answering with an error.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { FILE, KINDS, norm, bare, check, fp, read, format } from './timeline.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), has = f => args.includes(f), opt = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const die = (m, code) => { console.error(m); process.exit(code === undefined ? 2 : code); };
const key = args.find((a, i) => !a.startsWith('--') && !['--copy', '--file', '--relay', '--root'].includes(args[i - 1]));
if (!key || has('--help') || !/^[a-z][a-z0-9-]{0,30}$/.test(key)) die('Usage: node tools/engine/bake.mjs <key> [--copy <name>] [--file <layout|arrangement|timeline json>] [--dry] [--check] [--build] [--relay <url>] [--root <dir>]\nEnvironment: NOTES_RELAY (or --relay), BAKE_TOKEN or NOTES_TOKEN (the relay\'s password)');
const ROOT = path.resolve(opt('--root') || path.join(HERE, '..', '..'));
const SRC = path.join(ROOT, 'packages', key, 'src'), REL = path.relative(ROOT, path.join(SRC, FILE)).split(path.sep).join('/');
const COPY = opt('--copy') || key + '-copy';
const RELAY = String(opt('--relay') || process.env.NOTES_RELAY || 'https://stories.lab.lbi-netmed.com').replace(/\/+$/, '');
// (the relay as printed: its address without a user or password, which an address never carries here: refused, unprinted)
let SHOWN = RELAY;
if (!opt('--file')) {
  let u;
  try { u = new URL(RELAY); } catch (e) { die('The relay\'s address (--relay or NOTES_RELAY) is not one'); }
  if (u.username || u.password) die('The relay\'s address (--relay or NOTES_RELAY) has a user or password in it: refused (the password goes in BAKE_TOKEN or NOTES_TOKEN)');
  SHOWN = (u.origin + u.pathname).replace(/\/+$/, '');
}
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
    where = `${COPY} on ${SHOWN}`;
    let r;
    try { r = await fetch(RELAY + '/api/scenes/' + encodeURIComponent(COPY), { headers: TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}, cache: 'no-store' }); } catch (e) { die(`Could not reach ${SHOWN}: ${e.message}`); }
    if (r.status === 401) die('The relay wants its password: set BAKE_TOKEN (or NOTES_TOKEN).');
    if (r.status === 404) die(`${COPY}: no such copy on ${SHOWN} (--copy names another)`);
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
// (shown: the sets a show or hide names; set: every set named, by a show, hide, camera move, label or cue)
const names = ev => {
  const N = { shown: new Set(), set: new Set(), param: new Set(Object.keys(OWN.start || {})), line: new Set(), val: new Set(), html: new Set() };
  for (const e of ev) {
    if (e.what === 'show' || e.what === 'hide') { N.shown.add(e.on); N.set.add(e.on); }
    else if (KINDS[e.what].lane) { if (e.set !== undefined) N.set.add(e.set); if (e.what === 'line') N.line.add(e.line); if (e.what === 'label') N.html.add(e.html); }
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
    if ((x.what === 'show' || x.what === 'hide') && !N.shown.has(x.on)) miss.push(`set ${x.on} shown or hidden`);
    if (!KINDS[x.what].lane && x.what !== 'show' && x.what !== 'hide' && !N.param.has(x.on)) miss.push(`param ${x.on}`);
    if (x.set !== undefined && !N.set.has(x.set)) miss.push(`set ${x.set}`);
    if (x.what === 'line' && !N.line.has(x.line)) miss.push(`panel line ${x.line}`);
    for (const f of KINDS[x.what].val || []) if (typeof x[f] === 'string' && !N.val.has(x[f])) miss.push(`value ${x[f]}`);
    if (miss.length) say(i, e, `${miss.join(', ')}: not in the story's own timeline, so not written back (add it to src/${FILE} by hand if the story has it)`);
    if (x.what === 'label' && norm([x], undefined, N.html).ev[0].html !== x.html) say(i, e, `its words bring markup the story's own labels do not have (${JSON.stringify(x.html.slice(0, 60))}): a copy plays them cut down to text, and only the story's own markup is written back`);
  });
  const lines = T.ev.filter(e => e && e.what === 'line').map(e => e.line), twice = [...new Set(lines.filter((l, i) => lines.indexOf(l) !== i))];
  const all = out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
  if (twice.length) all.push(`  panel line${twice.length > 1 ? 's' : ''} ${twice.join(', ')}: shown twice (a line comes in once)`);
  return all;
}
// the copy's events with the notes of the story's own they pair with (by everything but time, length and note, in time order),
// a note being words for the file's readers, never timing: a copy saved before a note changed does not bring the old one back.
// An event the story has no pair for (an Alt copy) keeps the copy's note
function withNotes(ev) {
  const by = new Map();
  for (const e of ownEv) { const k = ident(e); if (!by.has(k)) by.set(k, []); by.get(k).push(e); }
  return ev.map(e => {
    const q = by.get(ident(e)), o = q && q.shift();
    if (!o) return e;
    const r = Object.assign({}, e);
    delete r.note;
    if (o.note !== undefined) r.note = o.note;
    return r;
  });
}

// ---- the differences, event by event: an event's identity is everything but its time, length and note, paired in time order
const ident = e => { const r = Object.assign({}, e, { t: 0, dur: 0 }); delete r.note; return JSON.stringify(r); };
const fmtS = x => (Math.round(x * 1000) / 1000) + ' s';
// (a globe event: its view's name, or the first three numbers of its ll, [lat, lon, height], and 'east' where it goes so)
const desc = e => `${e.what} ${e.what === 'line' ? e.line : e.what === 'cue' ? e.name : e.what === 'cam' ? (e.view || 'default') : e.what === 'label' ? String(e.html).replace(/<[^>]*>/g, '').slice(0, 30)
  : e.what === 'globe' ? (e.view || (Array.isArray(e.ll) ? '[' + e.ll.slice(0, 3).join(', ') + ']' : '?')) + (e.way ? ' ' + e.way : '') : e.on}`;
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
// (held: the copy's events are the file's already, notes aside; so after a bake and the build, when the copy's from is the
// story's old fingerprint: --check holds, a bake again writes nothing)
const cn = norm(T.ev), held = !cn.bad.length && JSON.stringify(bare(cn.ev)) === JSON.stringify(bare(ownEv));
if (T.from !== ownFp) {
  if (held) {
    console.log(`${key}: the timing of ${where} was made on an earlier timeline of the story (fingerprint ${T.from}), and src/${FILE} (${ownFp}) holds it: its events are the file's`);
    console.log(has('--check') ? `${REL} holds this timing` : has('--dry') ? `(dry run: ${REL} already holds it)` : `${REL} already holds it: nothing written`);
    process.exit(0);
  }
  die(`${where}: its timing was made on another timeline of ${key} (fingerprint ${T.from}; the story's src/${FILE} is now ${ownFp}): nothing baked. Open the copy's Timing in the studio again (it starts from the story's own) and save, then bake.`, 1);
}
const bad = refusals(T);
if (bad.length) die(`${where}: ${bad.length} fault${bad.length > 1 ? 's' : ''}: the copy's timing cannot be written back into ${key}; nothing baked:\n${bad.join('\n')}`, 1);
const ev = withNotes(cn.ev), next = Object.assign({}, OWN, { ev }), text = format(next), d = diff(ownEv, ev);
const now = fs.readFileSync(path.join(SRC, FILE), 'utf8');
console.log(`${key}: the timing of ${where} against src/${FILE} (${ownFp}): ${d.lines.length ? d.lines.length + ' change' + (d.lines.length > 1 ? 's' : '') : 'no change'}, ${d.same} event${d.same === 1 ? '' : 's'} as they were`);
for (const l of d.lines) console.log(l);
if (check(next).length) die(`the baked timeline would not be one:\n${check(next).map(m => '  ' + m).join('\n')}`);
// (what the copy holds besides its timing stays the copy's: named, never baked)
const rest = A ? Object.keys(A).filter(k => !['v', 'key', 'timeline'].includes(k) && A[k] != null && !(typeof A[k] === 'object' && !Object.keys(A[k]).length)) : [];
if (rest.length) console.log(`  not baked (the copy's own, not timing): ${rest.join(', ')}`);
if (has('--check')) {
  if (held) { console.log(`${REL} holds this timing`); process.exit(0); }
  die(`${REL} does not hold this timing yet (node tools/engine/bake.mjs ${key}${opt('--copy') ? ' --copy ' + COPY : ''} writes it)`, 1);
}
if (has('--dry')) { console.log(now === text ? `(dry run: ${REL} already holds it)` : `(dry run: ${REL} not written)`); process.exit(0); }
if (now === text) { console.log(`${REL} already holds it: nothing written`); process.exit(0); }
// (26 December 2026) a story told by a script: its timeline is written from there, and would lose this at the next change of a word
if (fs.existsSync(path.join(SRC, 'script.mjs'))) die(`${key} has a script (${path.relative(ROOT, path.join(SRC, 'script.mjs')).split(path.sep).join('/')}), which writes its timeline: nothing baked. Make the changes listed above there, then node tools/story/score.mjs ${key} (tools/story/README.md, "The script")`, 1);
fs.writeFileSync(path.join(SRC, FILE), text);
console.log(`wrote ${REL} (fingerprint ${fp(next)})`);
if (has('--build')) {
  for (const cmd of [[path.join(SRC, 'build.mjs')], [path.join(ROOT, 'tools', 'packages', 'scan.mjs')]]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, stdio: 'inherit' });
    if (r.status !== 0) die(`${path.relative(ROOT, cmd[0])} failed`, 1);
  }
  console.log(`built ${key}: its copy ${COPY} now plays the story's own timeline (the same timing; its saved timing is dropped as made on another timeline)`);
} else console.log(`next: node packages/${key}/src/build.mjs && node tools/packages/scan.mjs (or --build), then commit src/${FILE}, main.js and packages/index.json`);
