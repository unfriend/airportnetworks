// The headset bench's store (tools/bench/SPEC.md, sections 4 and 5): jobs the cloud posts for a headset in bench mode, and
// what the headset sends back (its result, its pictures; the adb helper's frame statistics and device screenshots). Kept
// beside the notes in a folder or an R2 bucket, by the notes' rules: <id>/job.json, <id>/pic-<n>.jpg, <id>/devshot-<n>.<ext>,
// <id>/systrace-<i>.txt.gz and <id>/systrace-<i>-names.txt.gz (a system trace's raw text, SPEC 40.1), and preflight/last.json
// (the last preflight of each headset, SPEC 40.2); in memory only when the relay keeps no notes (a relay for a test). Node's own modules only. This file never logs: the
// callers log only the lines tools/bench/SPEC.md 4.4 allows (never a step's fields, a result, a report or a password).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { NOTE_ID } from './notes.mjs';
import { CROWD_MAX } from './crowd.mjs';

export const BENCH_DIR = '.bench', JOB = 'job.json';
export const HS = /^[a-z0-9]{8}$/;
export const MAX_JOB = 64 << 10, MAX_JOBS = 1000, MAX_QUEUED = 50, MAX_STEPS = 200, MAX_HELLO = 32 << 10, MAX_PROGRESS = 4 << 10,
  MAX_RESULT = 1 << 20, MAX_PIC = 1 << 20, MAX_PICS = 20, MAX_ADB = 512 << 10, MAX_DEVSHOT = 4 << 20, MAX_DEVSHOTS = 5;
// ended jobs are kept KEEP_ENDED ms, and the oldest ended go first while the jobs' bytes pass MAX_BYTES or a new job needs a
// place; the headsets and helpers the relay remembers (in memory only), and the long polls held at once
export const KEEP_ENDED = 14 * 24 * 3600 * 1000, MAX_BYTES = 1 << 30, MAX_HEADS = 32, MAX_POLLS = 16;
// (SPEC 40.1: a system trace's raw text and its names file, gzip-compressed, beside the step's reduced record. A 10 s trace is
// tens of MB of text; a 30 s one at atrace's largest buffer (96 MB) about 2 million lines, about 30 MB compressed: 48 MB a
// trace leaves room. Kept apart from the jobs' bytes, at most SYSRAW_ALL in all (the oldest go first) and KEEP_SYSRAW long)
export const MAX_SYSRAW = 48 << 20, MAX_SYSNAMES = 4 << 20, SYSRAW_ALL = 512 << 20, KEEP_SYSRAW = 7 * 24 * 3600 * 1000;
// (what each unpacks to, checked once as it comes (gzipCheck) and again by the cloud's tool as it unpacks: that 30 s trace is about
// 250 MB of text, so 1 GB leaves four times the room; the names of a few thousand threads are well under 1 MB. A gzip that unpacks
// past them, or is not whole, is refused: a small body that unpacks to tens of GB never reaches a disk. A relay that keeps no notes
// holds them in memory: SYSRAW_MEM in all there)
export const MAX_SYSTEXT = 1 << 30, MAX_SYSNAMESTEXT = 64 << 20, SYSRAW_MEM = 64 << 20;
export const SYSRAW_PARTS = ['raw', 'names'];
export const STATES = ['queued', 'running', 'done', 'failed', 'cancelled', 'expired'];
export const ENDED = new Set(['done', 'failed', 'cancelled', 'expired']);
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const KEYRE = /^[a-z][a-z0-9-]{0,31}$/, NAMERE = /^[\w .-]{1,80}$/;

// the commands a page runs (SPEC 5.2) and the adb helper's (9.4), each with the fields it takes besides cmd, label, soft
const PAGE_CMDS = {
  report: [], open: ['story', 'scene', 'src'], seek: ['chapter', 't', 'play'], play: [], pause: [], explore: ['tab'], set: ['name', 'value'],
  measure: ['sec', 'name'], rays: ['hand', 'preset', 'path', 'sec', 'press', 'measure', 'world', 'grip', 'axes'], pic: ['w', 'q'], probe: ['name', 'args'], wait: ['sec', 'until'], reload: [],   // (v270: rays' world, grip, axes)
  script: ['code', 'args', 'limit'],   // (SPEC 14: only on a relay with --bench-scripts, which relay/api/bench.mjs checks before this)
  view: ['mode'], ctl: ['key', 'value'],   // (v238, SPEC 16: the near and inside views; an explore control by its key)
  three: ['rev'],   // (v364, SPEC 44.3, plan row TJ: which three.js the device loads from its next page load; reload last)
  edit: ['do', 'sec', 'measure', 'hand', 'n'],   // (v241, SPEC 19: the studio's editing, with a pretend hand)
  // (SPEC 23, 25, 24: A/B in one job, the counts per chapter, a note's snapshot replayed)
  ab: ['name', 'a', 'b', 'sec', 'rounds', 'order', 'settle', 't', 'play', 'rays'], budget: ['sec', 'settle', 'chapters', 'explore', 'why'], replay: ['note', 'measure'],
  // (SPEC 32: a bench room on the headset, its second member in the page; no field ever carries a room code, an address,
  // a password or code to run: the code comes from POST /api/bench/rooms to the page alone)
  peer: ['do', 'story', 'id', 'dist', 'sec', 'want', 'n', 'life', 'mine', 'walk', 'here', 'layout', 'seed'], room: ['do', 'until', 'sec', 'want', 'all', 'by'],   // (v295: room calibrate's by, SPEC 32.10; v296: peer crowd's, SPEC 33)
  // (L4, SPEC 37: several headsets in one bench room, only in a group's job: the group's room, a sync point, Everyone into
  // one story, a pick at the All stories circle)
  group: ['do', 'name', 'sec', 'look', 'want', 'tol', 'story', 'off', 'scene'],
  // (HO, SPEC 41: bench mode's end moved twelve hours on without a reload; bench mode switched off, a job's last step)
  renew: [], benchoff: [],
};
// (HO, SPEC 41.3: the headset overview's own jobs, from: 'overview': one step a job, of these alone, each for one headset (hs),
// waiting at most OVERVIEW_TTL s; never a script, an overlay, A/B, preflight's fixes or any other step, so the password typed
// on a tablet cannot run code on a headset through the page. The relay also holds one at a time a headset and at most one
// every OVERVIEW_GAP ms (relay/api/bench.mjs))
export const OVERVIEW_STEPS = { adb: ['devshot', 'open', 'preflight'], page: ['renew', 'benchoff', 'reload'] };
export const OVERVIEW_TTL = 60, OVERVIEW_LIMIT = 120, OVERVIEW_GAP = 10000;
const OVERVIEW_FIELDS = new Set(['v', 'label', 'to', 'need', 'hs', 'ttl', 'limit', 'from', 'why', 'steps']);
// (L4, SPEC 37: a group of two to four page jobs, one a headset, posted together (POST /api/bench/groups) and tied by the
// relay: one bench room made for the group, sync points held by the relay; one member acts, the others see)
export const GROUP_MIN = 2, GROUP_MAX = 4, GID = /^g\d{8}-\d{6}-[a-z0-9]{4}$/, SYNC_NAME = /^[\w.-]{1,32}$/, ROLES = ['act', 'see'];
const GROUP_DO = { room: ['sec'], sync: ['name', 'sec', 'look', 'want', 'tol'], same: ['story', 'off'], pick: ['story', 'scene'] };
// (what a sync point with look compares between the members, SPEC 37.4)
export const SYNC_WANT = ['present', 'heard', 'drawn', 'story', 'st', 'mode', 'playing', 't', 'state', 'item'];
// (SPEC 32.4: each do of peer and room with the fields it takes; the conditions room wait knows; the fields of room state a
// check may compare, with plain values)
// (v296, SPEC 33: peer crowd, the relay's pretend people in the bench room; room people, what the headset draws of them)
const PEER_DO = { make: [], again: [], at: ['story', 'id', 'sec'], move: ['id', 'dist'], clear: [], seen: ['want'], crowd: ['n', 'life', 'mine', 'walk', 'here', 'layout', 'seed', 'sec'] };
const ROOM_DO = { home: [], join: ['all'], wait: ['until', 'sec'], state: [], check: ['want'], leave: [], keep: ['until', 'sec'], clean: [], calibrate: ['by', 'sec'], people: ['sec'] };
export const ROOM_UNTIL = ['idle', 'joined', 'welcomed', 'taken', 'aligned', 'at', 'story', 'cards', 'away', 'left', 'studio'];   // (L4: studio, SPEC 37.3)
export const ROOM_FIELDS = ['joined', 'via', 'status', 'welcomed', 'joinHow', 'endWhy', 'net', 'rstate', 'src', 'aligned', 'here', 'inRoom', 'away', 'cards', 'allHere', 'placing', 'mine', 'live',
  'story', 'busy', 'home', 'shown', 'same', 'pressJoined', 'pressWelcomed', 'kept', 'keptLeft', 'keptBench', 'listed', 'places', 'marker', 'guide', 'menu', 'saved', 'anchors'];
const STID = /^[\w-]{1,32}$/, ROOMVAL = v => v === null || typeof v === 'boolean' || (typeof v === 'number' && isFinite(v)) || (typeof v === 'string' && /^[\w .:-]{0,40}$/.test(v));
// (SPEC 32.1: the main site and its relay by host name; one list, also read by tools/bench/cmd/lib.mjs. The page's own
// copy is bench.js's, the same two names)
export const MAIN_HOSTS = ['main.lab.lbi-netmed.com', 'stories.lbi-netmed.com'];
// the body of POST /api/bench/rooms: { hs, version, avoid? } (avoid: codes the page holds already, never made for it)
export function parseBenchRoom(b) {
  if (!isObj(b)) return { error: 'the body is { hs, version, avoid } (tools/bench/SPEC.md 32.1)' };
  for (const k of Object.keys(b)) if (!['hs', 'version', 'avoid'].includes(k)) return { error: `${k}: not a field of a bench room's asking` };
  if (typeof b.hs !== 'string' || !HS.test(b.hs)) return { error: 'hs: the headset\'s id (eight letters and digits)' };
  if (typeof b.version !== 'string' || !/^networks-\d{1,6}$/.test(b.version)) return { error: 'version: the page\'s FORMAT (networks-<n>)' };
  if (b.avoid !== undefined && (!Array.isArray(b.avoid) || b.avoid.length > 64 || !b.avoid.every(c => typeof c === 'string' && /^[A-Za-z]{3}$/.test(c)))) return { error: 'avoid: at most 64 room codes (three letters)' };
  return { hs: b.hs, version: b.version, avoid: (b.avoid || []).map(c => c.toUpperCase()) };
}
// (SPEC 27, 29: a trace timed to a page job's step; the screen recording, an experiment, the Quest's helper only; SPEC 38: the
// system trace, atrace and kgsl reduced on the helper's computer, timed like a trace)
// (SPEC 40.3: preflight, the bench day's settings read on the helper's headset, with fix the same fixes as fleet preflight --fix;
// name: the name the relay lists for that headset's helper, so its row is kept under it)
// (plan row OL, 16 December 2026: sleep, the headset let sleep as if taken off for sec seconds and woken, from a page job's step
// when job and step are given: SPEC 45)
const ADB_CMDS = { devshot: ['n'], enter: [], open: [], vrapi: ['from', 'to', 'sec', 'job'], trace: ['sec', 'job', 'step'], systrace: ['sec', 'job', 'step'], record: ['sec', 'how'], preflight: ['fix', 'name'], sleep: ['sec', 'how', 'job', 'step', 'after'] };
export const KINDS = ['quest', 'phone'];   // (SPEC 26.3: the device an adb helper drives; an older helper asks with none: quest)
// (L3, SPEC 36.4: the name the owner gave the headset an adb helper serves, as tools/bench/adb/adb.mjs takes it: a letter, then
// up to 15 letters, digits or -; listed beside the helper, so the cloud's --hs takes it. An older helper sends none)
export const HELPER_NAME = /^[a-z][a-z0-9-]{0,15}$/;
// (L5, SPEC 39.4: the fleet care numbers a helper sends with each ask for a job, numbers and fixed words only, each checked; a
// value out of its range is left out, never an error, so an older or newer helper is never refused. The Wi-Fi network's name
// and the apps' names never come)
// (HO, SPEC 39.4 and 41.2: the battery (bat, %; chg 1 charging, 0 not), the media volume (vol, % of its range; mute 1 or 0), how
// long ago the helper last looked (look, s; blook and vlook the battery's and the volume's own ages), the owner's mark from the fleet's own list on the owner's computer (own 1) and the
// device by a fixed word (dev)); HO fix, SPEC 41.5: held (1 only: the helper holds its reopen since bench mode was switched off
// from the overview, so the overview can say why once the silent page has left this list)
const FRONTS = ['page', 'browser', 'shell', 'other'], PROXES = ['close', 'open', 'none'], DEVS = ['quest-2', 'quest-3', 'quest-3s', 'quest-pro', 'other'];
export function parseCare(q) {
  const g = k => { const v = q.get(k); return v == null || v === '' ? null : v; };
  const n = (k, a, b, int) => { const v = g(k); if (v == null || !/^-?\d{1,4}(\.\d{1,2})?$/.test(v)) return undefined; const x = +v; return x >= a && x <= b && (!int || Number.isInteger(x)) ? x : undefined; };
  const yes = k => (g(k) === '1' ? true : g(k) === '0' ? false : undefined);
  const c = { heat: n('heat', -40, 150, true), soc: n('soc', -40, 200, true), therm: n('therm', 0, 6, true), rssi: n('rssi', -127, 0, true), free: n('free', 0, 4096), front: FRONTS.includes(g('front')) ? g('front') : undefined, prox: PROXES.includes(g('prox')) ? g('prox') : undefined,
    bat: n('bat', 0, 100, true), chg: yes('chg'), vol: n('vol', 0, 100, true), mute: yes('mute'), look: n('look', 0, 9999, true), blook: n('blook', 0, 9999, true), vlook: n('vlook', 0, 9999, true), own: g('own') === '1' ? true : undefined, dev: DEVS.includes(g('dev')) ? g('dev') : undefined,
    held: g('held') === '1' ? true : undefined };
  for (const k of Object.keys(c)) if (c[k] === undefined) delete c[k];
  return Object.keys(c).length ? c : null;
}
export const ABNAME = /^[a-z][a-z0-9-]{0,31}\.[a-z0-9-]{1,32}$/;   // (SPEC 23.2: the story's key, a dot, the switch)
export const VIEWS = ['fixed', 'near', 'inside', 'asis'];
const JOB_FIELDS = new Set(['v', 'label', 'to', 'need', 'hs', 'with', 'sound', 'limit', 'ttl', 'adb', 'from', 'why', 'steps', 'view', 'expect', 'kind']);
// (a plan's own fields that are no job's, dropped from a job that carries them: others and skip (SPEC 49, the second
// modularity review's row 5). A bench page still on the bench.js from before them, open when they came, posts them with its
// automatic plans until it reloads; the new page, bench.mjs and the overview leave them out)
const PLAN_ONLY = new Set(['others', 'skip']);
const FPRE = /^[0-9a-f]{4,16}$/;   // (v240: a package's fingerprint, or the start of one, that a job expects the site to serve)
const num = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;
// (a setting the bench borrows: a word, or two joined by a dot since v364, three.zdepth, SPEC 44.3)
const SETNAME = /^[a-zA-Z]{1,20}(\.[a-zA-Z]{1,20})?$/;
const prim = v => v === null || typeof v === 'boolean' || (typeof v === 'number' && isFinite(v)) || (typeof v === 'string' && v.length <= 80);

// one step's fields: an error in words naming the field, or ''
function stepError(s, i, to) {
  const at = `steps[${i}]`;
  if (!isObj(s)) return `${at}: an object { cmd, ... }`;
  const C = to === 'adb' ? ADB_CMDS : PAGE_CMDS;
  if (typeof s.cmd !== 'string' || !C[s.cmd]) return `${at}.cmd: one of ${Object.keys(C).join(', ')}`;
  for (const k of Object.keys(s)) if (k !== 'cmd' && k !== 'label' && k !== 'soft' && !C[s.cmd].includes(k)) return `${at}.${k}: not a field of ${s.cmd}`;
  if (s.label !== undefined && (typeof s.label !== 'string' || s.label.length > 80)) return `${at}.label: a string of at most 80 characters`;
  if (s.soft !== undefined && typeof s.soft !== 'boolean') return `${at}.soft: true or false`;
  const has = k => s[k] !== undefined;
  switch (s.cmd) {
    case 'open':
      if (to === 'adb') break;
      if (has('story') === has('scene')) return `${at}: a story or a scene`;
      if (has('story') && (typeof s.story !== 'string' || !KEYRE.test(s.story))) return `${at}.story: a story's key`;
      if (has('scene') && (typeof s.scene !== 'string' || !NAMERE.test(s.scene))) return `${at}.scene: a scene's name`;
      if (has('src') && s.src !== 'examples' && s.src !== 'relay') return `${at}.src: examples or relay`;
      break;
    case 'seek':
      if (has('chapter') === has('t')) return `${at}: a chapter or a time t`;
      if (has('chapter') && !(Number.isInteger(s.chapter) && s.chapter >= 0 && s.chapter < 200)) return `${at}.chapter: an index from 0`;
      if (has('t') && !num(s.t, 0, 36000)) return `${at}.t: story seconds`;
      if (has('play') && typeof s.play !== 'boolean') return `${at}.play: true or false`;
      break;
    case 'explore':
      if (has('tab') && !(Number.isInteger(s.tab) && s.tab >= 0 && s.tab < 50) && !(typeof s.tab === 'string' && /^[\w-]{1,30}$/.test(s.tab))) return `${at}.tab: an index or a tab's id`;
      break;
    case 'set':
      if (typeof s.name !== 'string' || !SETNAME.test(s.name)) return `${at}.name: a setting's name`;
      if (!prim(s.value) || s.value === null) return `${at}.value: a number, a string or true or false`;
      break;
    case 'three':
      if (!['128', '187', 'default'].includes(String(s.rev)) || (typeof s.rev !== 'string' && typeof s.rev !== 'number')) return `${at}.rev: 128, 187 or default`;
      break;
    case 'measure':
      if (!num(s.sec, 1, 600)) return `${at}.sec: 1 to 600`;
      if (has('name') && (typeof s.name !== 'string' || s.name.length > 40)) return `${at}.name: at most 40 characters`;
      break;
    case 'rays':
      if (has('hand') && s.hand !== 0 && s.hand !== 1) return `${at}.hand: 0 or 1`;
      if (has('preset') && !['sweep', 'circle', 'still'].includes(s.preset)) return `${at}.preset: sweep, circle or still`;
      if (has('preset') && has('path')) return `${at}: a preset or a path`;
      if (has('path')) {
        if (!Array.isArray(s.path) || !s.path.length || s.path.length > 600) return `${at}.path: 1 to 600 points`;
        for (const [j, p] of s.path.entries()) {
          const v3 = a => Array.isArray(a) && a.length === 3 && a.every(x => num(x, -100, 100)), v4 = a => Array.isArray(a) && a.length === 4 && a.every(x => num(x, -1.01, 1.01));
          if (!isObj(p) || !num(p.at, 0, 600) || !v3(p.p) || (p.q === undefined) === (p.look === undefined) || (p.q !== undefined && !v4(p.q)) || (p.look !== undefined && !v3(p.look))) return `${at}.path[${j}]: { at, p: [x, y, z], q: [x, y, z, w] or look: [x, y, z] }`;
        }
      }
      if (has('sec') && !num(s.sec, 0.5, 600)) return `${at}.sec: 0.5 to 600`;
      if (has('press')) {
        if (!Array.isArray(s.press) || s.press.length > 100) return `${at}.press: at most 100`;
        for (const [j, p] of s.press.entries()) if (!isObj(p) || !num(p.at, 0, 600) || typeof p.down !== 'boolean') return `${at}.press[${j}]: { at, down }`;
      }
      // (v270, SPEC 7: the pretend hand's grip, as press, and its stick from each at on: a carried scene steered, HS-3)
      if (has('grip')) {
        if (!Array.isArray(s.grip) || s.grip.length > 100) return `${at}.grip: at most 100`;
        for (const [j, p] of s.grip.entries()) if (!isObj(p) || !num(p.at, 0, 600) || typeof p.down !== 'boolean') return `${at}.grip[${j}]: { at, down }`;
      }
      if (has('axes')) {
        if (!Array.isArray(s.axes) || s.axes.length > 600) return `${at}.axes: at most 600`;
        for (const [j, p] of s.axes.entries()) if (!isObj(p) || !num(p.at, 0, 600) || !num(p.x, -1, 1) || !num(p.y, -1, 1) || Object.keys(p).some(k => !['at', 'x', 'y'].includes(k))) return `${at}.axes[${j}]: { at, x, y }, x and y -1 to 1`;
      }
      if (has('world') && typeof s.world !== 'boolean') return `${at}.world: true or false`;
      if (has('measure') && typeof s.measure !== 'boolean') return `${at}.measure: true or false`;
      break;
    case 'pic':
      if (has('w') && !num(s.w, 320, 1280)) return `${at}.w: 320 to 1280`;
      if (has('q') && !num(s.q, 0.5, 0.92)) return `${at}.q: 0.5 to 0.92`;
      break;
    case 'probe':
      if (typeof s.name !== 'string' || !KEYRE.test(s.name)) return `${at}.name: a probe's name (a-z, 0-9, -)`;
      if (has('args') && JSON.stringify(s.args).length > 8192) return `${at}.args: at most 8 KB`;
      break;
    case 'script':
      if (typeof s.code !== 'string' || !s.code.trim()) return `${at}.code: the body of an async function (api, args), as text`;
      if (has('args') && JSON.stringify(s.args).length > 8192) return `${at}.args: at most 8 KB`;
      if (has('limit') && !num(s.limit, 1, 3600)) return `${at}.limit: 1 to 3600 seconds`;
      break;
    case 'wait':
      if (has('sec') === has('until')) return `${at}: sec or until`;
      if (has('sec') && !num(s.sec, 0, 600)) return `${at}.sec: 0 to 600`;
      if (has('until') && s.until !== 'quiet') return `${at}.until: quiet`;
      break;
    case 'devshot':
      if (has('n') && !(Number.isInteger(s.n) && s.n >= 1 && s.n <= MAX_DEVSHOTS)) return `${at}.n: 1 to ${MAX_DEVSHOTS}`;
      break;
    case 'view':
      if (!['fixed', 'near', 'inside'].includes(s.mode)) return `${at}.mode: fixed, near or inside (as is is a whole job's view)`;
      break;
    case 'edit':
      if (!['on', 'off', 'undo', 'idle', 'point', 'select', 'cycle', 'cubes', 'move', 'size', 'panel'].includes(s.do)) return `${at}.do: on, off, undo, idle, point, select, cycle, cubes, move, size or panel`;
      if (has('sec') && !num(s.sec, 2, 600)) return `${at}.sec: 2 to 600`;
      if (has('measure') && typeof s.measure !== 'boolean') return `${at}.measure: true or false`;
      if (has('hand') && s.hand !== 0 && s.hand !== 1) return `${at}.hand: 0 or 1`;
      if (has('n') && !(Number.isInteger(s.n) && s.n >= 0 && s.n < 1000)) return `${at}.n: an index from 0`;
      break;
    case 'ctl':
      if (typeof s.key !== 'string' || !/^[\w-]{1,30}$/.test(s.key)) return `${at}.key: a control's key`;
      if (!prim(s.value) || s.value === null || typeof s.value === 'boolean') return `${at}.value: one of the control's values (a string or a number)`;
      break;
    case 'ab':
      if (typeof s.name !== 'string' || !ABNAME.test(s.name)) return `${at}.name: a switch's name (the story's key, a dot, the switch: crowds.grid)`;
      for (const k of ['a', 'b']) if (!has(k) || s[k] === null || !prim(s[k])) return `${at}.${k}: the switch's value (a number, true or false, or a string of at most 80 characters)`;
      if (has('sec') && !num(s.sec, 2, 120)) return `${at}.sec: 2 to 120`;
      if (has('rounds') && !(Number.isInteger(s.rounds) && s.rounds >= 1 && s.rounds <= 8)) return `${at}.rounds: 1 to 8`;
      if (has('order') && s.order !== 'abba' && s.order !== 'abab') return `${at}.order: abba or abab`;
      if (has('settle') && !num(s.settle, 0, 30)) return `${at}.settle: 0 to 30 seconds`;
      if (has('t') && !num(s.t, 0, 36000)) return `${at}.t: story seconds`;
      if (has('play') && typeof s.play !== 'boolean') return `${at}.play: true or false`;
      if (has('rays') && !['sweep', 'circle', 'still'].includes(s.rays)) return `${at}.rays: sweep, circle or still (a preset of the pretend rays)`;
      break;
    case 'budget':
      if (has('sec') && !num(s.sec, 1, 10)) return `${at}.sec: 1 to 10`;
      if (has('settle') && !num(s.settle, 0, 10)) return `${at}.settle: 0 to 10 seconds`;
      if (has('chapters') && s.chapters !== 'all' && !(Array.isArray(s.chapters) && s.chapters.length >= 1 && s.chapters.length <= 200 && s.chapters.every(c => Number.isInteger(c) && c >= 0 && c < 200))) return `${at}.chapters: all, or a list of chapter indices from 0`;
      if (has('explore') && typeof s.explore !== 'boolean') return `${at}.explore: true or false`;
      if (has('why') && typeof s.why !== 'boolean') return `${at}.why: true or false`;   // (SPEC 25.2: a stack line for the uploads' top rows)
      break;
    case 'replay':
      if (typeof s.note !== 'string' || !NOTE_ID.test(s.note)) return `${at}.note: a note's id (its snapshot is replayed)`;
      if (has('measure') && typeof s.measure !== 'boolean') return `${at}.measure: true or false`;
      break;
    case 'trace': case 'systrace':
      if (has('sec') && !num(s.sec, 1, 30)) return `${at}.sec: 1 to 30`;
      if (has('job') !== has('step')) return `${at}: job and step together (the page job's step it starts with), or neither`;
      if (has('job') && (typeof s.job !== 'string' || !NOTE_ID.test(s.job))) return `${at}.job: a page job's id`;
      if (has('step') && !(Number.isInteger(s.step) && s.step >= 0 && s.step < MAX_STEPS)) return `${at}.step: a step's index from 0`;
      break;
    case 'sleep':
      if (has('sec') && !num(s.sec, 5, 1800)) return `${at}.sec: 5 to 1800`;
      if (has('how') && !['prox', 'key'].includes(s.how)) return `${at}.how: prox or key`;
      if (has('after') && !num(s.after, 0, 120)) return `${at}.after: 0 to 120 seconds`;
      if (has('job') !== has('step')) return `${at}: job and step together (the page job's step it starts after), or neither`;
      if (has('job') && (typeof s.job !== 'string' || !NOTE_ID.test(s.job))) return `${at}.job: a page job's id`;
      if (has('step') && !(Number.isInteger(s.step) && s.step >= 0 && s.step < MAX_STEPS)) return `${at}.step: a step's index from 0`;
      break;
    case 'record':
      if (has('sec') && !num(s.sec, 1, 30)) return `${at}.sec: 1 to 30`;
      if (has('how') && !['auto', 'screenrecord', 'metacam'].includes(s.how)) return `${at}.how: auto, screenrecord or metacam`;
      break;
    case 'preflight':
      if (has('fix') && typeof s.fix !== 'boolean') return `${at}.fix: true or false`;
      if (has('name') && (typeof s.name !== 'string' || !HELPER_NAME.test(s.name))) return `${at}.name: the headset's name (a letter, then up to 15 letters, digits or -)`;
      break;
    case 'peer': {
      if (!Object.hasOwn(PEER_DO, s.do)) return `${at}.do: ${Object.keys(PEER_DO).join(', ')}`;
      for (const k of Object.keys(s)) if (k !== 'cmd' && k !== 'label' && k !== 'soft' && k !== 'do' && !PEER_DO[s.do].includes(k)) return `${at}.${k}: not a field of peer ${s.do}`;
      if (s.do === 'at' && (typeof s.story !== 'string' || !(s.story === 'all' || KEYRE.test(s.story)))) return `${at}.story: a story's key, or all (an All stories circle)`;
      if ((s.do === 'at' || s.do === 'move') && (typeof s.id !== 'string' || !STID.test(s.id))) return `${at}.id: the circle's id (letters, digits, _ and -, at most 32)`;
      if (has('sec') && !num(s.sec, 1, 60)) return `${at}.sec: 1 to 60`;
      if (has('dist') && !(num(s.dist, -10, 10) && s.dist !== 0)) return `${at}.dist: -10 to 10 metres, not 0`;
      // (v296, SPEC 33.2: the crowd's size and its people's parts; every field not given takes its default, never the step
      // before's)
      if (s.do === 'crowd') {
        if (!(Number.isInteger(s.n) && s.n >= 0 && s.n <= CROWD_MAX)) return `${at}.n: 0 to ${CROWD_MAX} people`;
        if (has('life') && !num(s.life, 10, 600)) return `${at}.life: 10 to 600 seconds`;
        for (const k of ['mine', 'walk', 'here']) if (has(k) && !num(s[k], 0, 1)) return `${at}.${k}: 0 to 1 (a share of the people)`;
        if (has('layout') && s.layout !== 'front' && s.layout !== 'ring') return `${at}.layout: front or ring`;
        if (has('seed') && !(Number.isInteger(s.seed) && s.seed >= 0 && s.seed <= 999999)) return `${at}.seed: 0 to 999999`;
      }
      if (has('want')) {
        if (!isObj(s.want) || !Object.keys(s.want).length) return `${at}.want: { present, st }`;
        for (const [k, v] of Object.entries(s.want)) {
          if (k === 'present' ? typeof v !== 'boolean' : k === 'st' ? !(v === '' || (typeof v === 'string' && STID.test(v))) : true) return `${at}.want.${k.slice(0, 20)}: present (true or false) or st (a circle's id, or '' for none)`;
        }
      }
      break;
    }
    case 'room': {
      if (!Object.hasOwn(ROOM_DO, s.do)) return `${at}.do: ${Object.keys(ROOM_DO).join(', ')}`;
      for (const k of Object.keys(s)) if (k !== 'cmd' && k !== 'label' && k !== 'soft' && k !== 'do' && !ROOM_DO[s.do].includes(k)) return `${at}.${k}: not a field of room ${s.do}`;
      if (has('all') && typeof s.all !== 'boolean') return `${at}.all: true or false`;
      if (s.do === 'wait' && !ROOM_UNTIL.includes(s.until)) return `${at}.until: ${ROOM_UNTIL.join(', ')}`;
      if (s.do === 'wait' && has('sec') && !num(s.sec, 1, 120)) return `${at}.sec: 1 to 120`;
      if (s.do === 'keep' && has('until') && !['welcomed', 'joined', 'none'].includes(s.until)) return `${at}.until: welcomed, joined or none`;
      if (s.do === 'keep' && has('sec') && !num(s.sec, 30, 600)) return `${at}.sec: 30 to 600 (the marker's life)`;
      // (v295, SPEC 32.10: by the pretend hand, or the bench's spots handed to the page; sec the readiness wait)
      if (s.do === 'calibrate' && has('by') && s.by !== 'hand' && s.by !== 'spots') return `${at}.by: hand or spots`;
      if (s.do === 'calibrate' && has('sec') && !num(s.sec, 1, 30)) return `${at}.sec: 1 to 30`;
      if (s.do === 'people' && has('sec') && !num(s.sec, 1, 30)) return `${at}.sec: 1 to 30`;   // (v296, SPEC 33.3)
      if (s.do === 'check') {
        if (!isObj(s.want) || !Object.keys(s.want).length || Object.keys(s.want).length > 12) return `${at}.want: 1 to 12 of room state's fields with plain values`;
        for (const [k, v] of Object.entries(s.want)) if (!ROOM_FIELDS.includes(k) || !ROOMVAL(v)) return `${at}.want.${k.slice(0, 20)}: one of ${ROOM_FIELDS.join(', ')}, with true, false, a number, null or a short plain string`;
      }
      break;
    }
    case 'group': {
      if (!Object.hasOwn(GROUP_DO, s.do)) return `${at}.do: ${Object.keys(GROUP_DO).join(', ')}`;
      for (const k of Object.keys(s)) if (k !== 'cmd' && k !== 'label' && k !== 'soft' && k !== 'do' && !GROUP_DO[s.do].includes(k)) return `${at}.${k}: not a field of group ${s.do}`;
      if (s.do === 'room' && has('sec') && !num(s.sec, 10, 300)) return `${at}.sec: 10 to 300 (how long the members wait for each other)`;
      if (s.do === 'sync') {
        if (typeof s.name !== 'string' || !SYNC_NAME.test(s.name) || s.name === 'room') return `${at}.name: the sync point's name (letters, digits, _ . -, at most 32; not room)`;
        if (has('sec') && !num(s.sec, 1, 300)) return `${at}.sec: 1 to 300`;
        if (has('look') && typeof s.look !== 'boolean') return `${at}.look: true or false`;
        if (has('want') && (!s.look || !Array.isArray(s.want) || !s.want.length || s.want.length > SYNC_WANT.length || new Set(s.want).size !== s.want.length || !s.want.every(w => SYNC_WANT.includes(w)))) return `${at}.want: with look, a list of ${SYNC_WANT.join(', ')}`;
        if (has('tol') && !num(s.tol, 0.05, 10)) return `${at}.tol: 0.05 to 10 story seconds`;
      }
      if (s.do === 'same') {
        if (has('story') === (s.off === true)) return `${at}: a story's key, or off: true`;
        if (has('off') && s.off !== true) return `${at}.off: true`;
        if (has('story') && (typeof s.story !== 'string' || !KEYRE.test(s.story) || s.story === 'studio')) return `${at}.story: a story's key (not the studio: group pick)`;
      }
      if (s.do === 'pick') {
        if (typeof s.story !== 'string' || !KEYRE.test(s.story)) return `${at}.story: a story's key, or studio`;
        if (has('scene') && (s.story !== 'studio' || typeof s.scene !== 'string' || !NAMERE.test(s.scene))) return `${at}.scene: a relay scene's name, only with story studio`;
      }
      break;
    }
    case 'vrapi':
      // (v238: from and to, ms on the headset's clock; or neither: the last sec seconds, 30 when not given, as the helper has them)
      if (has('from') !== has('to')) return `${at}: from and to (ms on the headset's clock) together, or neither (the last sec seconds, default 30)`;
      if (has('from') && (!num(s.from, 0, 1e14) || !num(s.to, 0, 1e14) || s.to < s.from)) return `${at}: from and to (ms on the headset's clock), to not before from`;
      if (has('sec') && (has('from') || !num(s.sec, 1, 1800))) return `${at}.sec: 1 to 1800 seconds, without from and to`;
      if (has('job') && (typeof s.job !== 'string' || !NOTE_ID.test(s.job))) return `${at}.job: a job's id (the statistics go onto that job)`;
      break;
  }
  return '';
}

// (HO, SPEC 41.3) an overview job's own limits, checked before its steps: '' or an error naming the field
function overviewError(b, to) {
  for (const k of Object.keys(b)) if (!OVERVIEW_FIELDS.has(k)) return `${k}: not a field of an overview job (only ${[...OVERVIEW_FIELDS].join(', ')})`;
  if (typeof b.hs !== 'string' || !HS.test(b.hs)) return 'hs: an overview job names its headset (eight letters and digits)';
  if (b.ttl !== undefined && b.ttl !== OVERVIEW_TTL) return `ttl: ${OVERVIEW_TTL} s for an overview job`;
  if (b.limit !== undefined && !num(b.limit, 1, OVERVIEW_LIMIT)) return `limit: 1 to ${OVERVIEW_LIMIT} seconds for an overview job`;
  if (b.need !== undefined && b.need !== 'any') return 'need: any for an overview job (none of its steps needs a session)';
  if (!Array.isArray(b.steps) || b.steps.length !== 1) return 'steps: one step for an overview job';
  const s = b.steps[0], ok = OVERVIEW_STEPS[to] || [];
  if (!isObj(s) || !ok.includes(s.cmd)) return `steps[0].cmd: ${ok.join(', ')} for an overview job ${to === 'adb' ? 'to the adb helper' : 'to the page'}`;
  for (const k of Object.keys(s)) if (k !== 'cmd' && k !== 'label' && !(s.cmd === 'devshot' && k === 'n') && !(s.cmd === 'preflight' && k === 'fix')) return `steps[0].${k}: not a field of an overview job's ${s.cmd}`;
  if (s.cmd === 'devshot' && s.n !== undefined && s.n !== 1) return 'steps[0].n: one screenshot (1) for an overview job';
  if (s.cmd === 'preflight' && s.fix !== undefined && s.fix !== false) return 'steps[0].fix: never for an overview job (it only reads the settings)';
  return '';
}
// the body of POST /api/bench/jobs: { error } naming the first bad field, or { job } (the posted fields, defaults filled)
export function parseJob(b, o) {
  if (!isObj(b)) return { error: 'the body is a JSON object (tools/bench/SPEC.md, 5.1)' };
  for (const k of Object.keys(b)) if (!JOB_FIELDS.has(k) && !PLAN_ONLY.has(k)) return { error: `${k}: not a field of a job` + (k === 'page' ? ' (a plan\'s page part is posted as a job of its own: tools/bench/bench.mjs run)' : '') };
  if (b.v !== undefined && b.v !== 1) return { error: 'v: 1 is the only version' };
  if (b.label !== undefined && (typeof b.label !== 'string' || b.label.length > 80)) return { error: 'label: a string of at most 80 characters' };
  const to = b.to === undefined ? 'page' : b.to;
  if (to !== 'page' && to !== 'adb') return { error: 'to: page or adb' };
  if (b.need !== undefined && !['xr', 'ar', 'vr', 'page', 'any'].includes(b.need)) return { error: 'need: xr, ar, vr, page or any' };
  if (b.hs !== undefined && b.hs !== '' && (typeof b.hs !== 'string' || !HS.test(b.hs))) return { error: 'hs: a headset\'s id (eight letters and digits) or empty' };
  if (b.with !== undefined) {
    if (!isObj(b.with) || Object.keys(b.with).length > 20) return { error: 'with: an object of at most 20 settings' };
    for (const [k, v] of Object.entries(b.with)) if (!SETNAME.test(k) || !prim(v) || v === null) return { error: `with.${k.slice(0, 20)}: a setting's name and a number, string or true or false` };
  }
  if (b.sound !== undefined && typeof b.sound !== 'boolean') return { error: 'sound: true or false' };
  if (b.view !== undefined && !VIEWS.includes(b.view)) return { error: 'view: fixed, near, inside or asis' };   // (v233, SPEC 15; v238 near and inside, 16)
  if (b.limit !== undefined && !num(b.limit, 1, 3600)) return { error: 'limit: 1 to 3600 seconds' };
  if (b.ttl !== undefined && !num(b.ttl, 1, 86400)) return { error: 'ttl: 1 to 86400 seconds' };
  if (b.adb !== undefined && typeof b.adb !== 'boolean') return { error: 'adb: true or false' };
  if (b.from !== undefined && b.from !== 'cloud' && b.from !== 'auto' && b.from !== 'overview') return { error: 'from: cloud, auto or overview' };
  if (b.from === 'overview') { const e = overviewError(b, to); if (e) return { error: e }; }
  if (b.expect !== undefined) {
    if (!isObj(b.expect) || Object.keys(b.expect).length > 40) return { error: 'expect: an object of at most 40 packages' };
    for (const [k, v] of Object.entries(b.expect)) if (!KEYRE.test(k) || typeof v !== 'string' || !FPRE.test(v)) return { error: `expect.${k.slice(0, 32)}: a story's key and its package fingerprint (4 to 16 hex digits)` };
  }
  if (b.why !== undefined && (typeof b.why !== 'string' || b.why.length > 120)) return { error: 'why: a string of at most 120 characters' };
  // (SPEC 26.3: which helper an adb job with no hs goes to; a page job goes by its hs)
  if (b.kind !== undefined && (to !== 'adb' || !KINDS.includes(b.kind))) return { error: to !== 'adb' ? 'kind: only for an adb job (a page job goes to a headset or phone by its hs)' : 'kind: quest or phone' };
  if (!Array.isArray(b.steps) || !b.steps.length || b.steps.length > MAX_STEPS) return { error: `steps: a list of 1 to ${MAX_STEPS} steps` };
  for (const [i, s] of b.steps.entries()) { const e = stepError(s, i, to); if (e) return { error: e }; }
  if (b.from === 'auto' && b.steps.some(s => s.cmd === 'script')) return { error: 'steps: an automatic plan never holds a script step' };
  // (L4, SPEC 37.1: group steps only in a group's job, which parseGroup checks further)
  const gi = b.steps.findIndex(s => s.cmd === 'group');
  if (gi >= 0 && !(o && o.group)) return { error: `steps[${gi}]: group steps only in a group's job (POST /api/bench/groups: tools/bench/bench.mjs run together)` };
  // (SPEC 5.2: reload ends a page job; SPEC 32.6: room and peer steps only in a job sent by hand, in AR, seen as is, and
  // room keep only just before a last reload)
  if (to === 'page' && b.steps.some((s, i) => s.cmd === 'reload' && i !== b.steps.length - 1)) return { error: 'steps: reload is a job\'s last step only (a plan with one in the middle is cut there: tools/bench/bench.mjs run)' };
  // (v364, SPEC 44.3: a three step only in a job whose last step is reload, so the page loads that copy at once; never in an
  // automatic plan)
  const ti = b.steps.findIndex(s => s.cmd === 'three');
  if (ti >= 0 && b.steps[b.steps.length - 1].cmd !== 'reload') return { error: `steps[${ti}]: three only in a job whose last step is reload (tools/bench/bench.mjs three)` };
  if (ti >= 0 && b.from === 'auto') return { error: 'steps: an automatic plan never holds a three step' };
  // (HO, SPEC 41.4: bench mode switched off ends a page job, and no automatic plan switches it off or moves its end)
  if (to === 'page' && b.steps.some((s, i) => s.cmd === 'benchoff' && i !== b.steps.length - 1)) return { error: 'steps: benchoff is a job\'s last step only (bench mode is off after it)' };
  if (b.from === 'auto' && b.steps.some(s => s.cmd === 'benchoff' || s.cmd === 'renew')) return { error: 'steps: an automatic plan never switches bench mode off or moves its end' };
  if (to === 'page' && b.steps.some(s => s.cmd === 'room' || s.cmd === 'peer' || s.cmd === 'group')) {
    if (b.from === 'auto') return { error: 'steps: an automatic plan never holds a room or peer step' };
    if (b.need !== 'ar') return { error: 'need: ar for a job with room, peer or group steps (a bench room is tried in AR)' };
    if (b.view !== 'asis') return { error: 'view: asis for a job with room, peer or group steps (the fixed view assumes no room)' };
    const k = b.steps.findIndex(s => s.cmd === 'room' && s.do === 'keep');
    if (k >= 0 && (k !== b.steps.length - 2 || b.steps[b.steps.length - 1].cmd !== 'reload')) return { error: `steps[${k}]: room keep only just before a last reload` };
  }
  const light = b.steps.every(s => s.cmd === 'report' || s.cmd === 'wait' || s.cmd === 'renew' || s.cmd === 'benchoff');
  const ov = b.from === 'overview';
  const job = {
    v: 1, label: b.label || b.steps.map(s => s.cmd).slice(0, 4).join(', '), to, need: b.need || (to === 'adb' || light || ov ? 'any' : 'xr'), hs: b.hs || '',
    with: b.with || {}, sound: !!b.sound, limit: b.limit || (ov ? OVERVIEW_LIMIT : 300), ttl: b.ttl || (ov ? OVERVIEW_TTL : 900), adb: ov ? false : b.adb !== false, from: b.from || 'cloud', why: b.why || '', view: b.view || 'fixed', steps: b.steps,
    ...(b.expect && Object.keys(b.expect).length ? { expect: b.expect } : {}), ...(to === 'adb' ? { kind: b.kind || 'quest' } : {}),
  };
  return { job };
}

// (L4, SPEC 37.1) the body of POST /api/bench/groups: { v, label, members: [{ role, name, job }] }: { error } naming the first
// bad field, or { group: { v, label, members: [{ role, name, job }] } }, each job as parseJob gives it. Two to four members, each
// a page job for its own headset (hs), in AR, as is, from the cloud; exactly one acts; each holds one group room before any
// room join and sync point, no reload, no peer step and no room keep (the group's room is the relay's, made once for all), and
// every member the same sync points in the same order (the relay holds each until all have come); only the actor changes the
// room (group same and pick)
export function parseGroup(b) {
  if (!isObj(b)) return { error: 'the body is { v, label, members: [{ role, name, job }] } (tools/bench/SPEC.md 37.1)' };
  for (const k of Object.keys(b)) if (!['v', 'label', 'members'].includes(k)) return { error: `${k}: not a field of a group` };
  if (b.v !== undefined && b.v !== 1) return { error: 'v: 1 is the only version' };
  if (b.label !== undefined && (typeof b.label !== 'string' || b.label.length > 80)) return { error: 'label: a string of at most 80 characters' };
  if (!Array.isArray(b.members) || b.members.length < GROUP_MIN || b.members.length > GROUP_MAX) return { error: `members: ${GROUP_MIN} to ${GROUP_MAX} headsets` };
  const out = [], hs = new Set();
  let acts = 0, syncs = null;
  for (const [k, m] of b.members.entries()) {
    const at = `members[${k}]`;
    if (!isObj(m)) return { error: `${at}: { role, name, job }` };
    for (const f of Object.keys(m)) if (!['role', 'name', 'job'].includes(f)) return { error: `${at}.${f}: not a field of a group's member` };
    if (!ROLES.includes(m.role)) return { error: `${at}.role: act or see` };
    if (m.name !== undefined && m.name !== '' && (typeof m.name !== 'string' || !HELPER_NAME.test(m.name))) return { error: `${at}.name: the headset's name (a letter, then up to 15 letters, digits or -)` };
    const r = parseJob(m.job, { group: true });
    if (r.error) return { error: `${at}.job: ${r.error}` };
    const j = r.job, st = j.steps, isG = d => s => s.cmd === 'group' && s.do === d;
    if (j.to !== 'page') return { error: `${at}.job.to: page (each member is a headset's page)` };
    if (!j.hs) return { error: `${at}.job.hs: each member names its headset` };
    if (hs.has(j.hs)) return { error: `${at}.job.hs: two members on one headset` };
    hs.add(j.hs);
    if (j.from !== 'cloud') return { error: `${at}.job.from: cloud (a group is sent by hand)` };
    if (j.need !== 'ar' || j.view !== 'asis') return { error: `${at}.job: need ar and view asis (a group meets in a bench room)` };
    const bad = st.findIndex(s => s.cmd === 'reload' || s.cmd === 'peer' || (s.cmd === 'room' && s.do === 'keep'));
    if (bad >= 0) return { error: `${at}.job.steps[${bad}]: no reload, peer step or room keep in a group's job (the group's room is the relay's)` };
    const ri = st.findIndex(isG('room'));
    if (ri < 0 || st.filter(isG('room')).length !== 1) return { error: `${at}.job.steps: exactly one group room` };
    const early = st.findIndex((s, i) => i < ri && ((s.cmd === 'room' && s.do !== 'home' && s.do !== 'wait' && s.do !== 'state') || (s.cmd === 'group' && s.do !== 'room')));
    if (early >= 0) return { error: `${at}.job.steps[${early}]: after the group room (only room home, wait and state before it)` };
    const names = st.filter(isG('sync')).map(s => s.name);
    if (new Set(names).size !== names.length) return { error: `${at}.job.steps: a sync point named twice` };
    if (syncs === null) syncs = names;
    else if (names.join('\n') !== syncs.join('\n')) return { error: `${at}.job.steps: its sync points (${names.join(', ').slice(0, 120) || 'none'}) are not the first member's (${syncs.join(', ').slice(0, 120) || 'none'}): every member meets the same ones in the same order` };
    const actOnly = st.findIndex(s => s.cmd === 'group' && (s.do === 'same' || s.do === 'pick'));
    if (m.role === 'see' && actOnly >= 0) return { error: `${at}.job.steps[${actOnly}]: group ${st[actOnly].do} only in the member that acts` };
    if (m.role === 'act') acts++;
    out.push({ role: m.role, name: m.name || '', job: j });
  }
  if (acts !== 1) return { error: `members: exactly one acts (role act), ${acts} do` };
  return { group: { v: 1, label: b.label || out[0].job.label, members: out } };
}
// (L4, SPEC 37.2) a member's arrival at a sync point, or at the group's room: { hs, job, name, sec, look, wait } and for the
// room { hs, job, version, avoid, sec }; the look any JSON object of at most 8 KB, passed to the other members as it is
export const MAX_LOOK = 8 << 10;
export function parseArrive(b, room) {
  if (!isObj(b)) return { error: room ? 'the body is { hs, job, version, avoid, sec }' : 'the body is { hs, job, name, sec, look, wait }' };
  const F = room ? ['hs', 'job', 'version', 'avoid', 'sec', 'wait'] : ['hs', 'job', 'name', 'sec', 'look', 'wait'];
  for (const k of Object.keys(b)) if (!F.includes(k)) return { error: `${k}: not a field of ${room ? 'a group room\'s asking' : 'a sync'}` };
  if (typeof b.hs !== 'string' || !HS.test(b.hs)) return { error: 'hs: the headset\'s id' };
  if (typeof b.job !== 'string' || !NOTE_ID.test(b.job)) return { error: 'job: the member\'s job id' };
  if (b.sec !== undefined && !num(b.sec, 1, 300)) return { error: 'sec: 1 to 300' };
  if (b.wait !== undefined && !num(b.wait, 0, 25)) return { error: 'wait: 0 to 25 seconds' };
  const base = { hs: b.hs, job: b.job, sec: b.sec || (room ? 120 : 60), wait: b.wait === undefined ? 20 : b.wait };
  if (room) {
    const r = parseBenchRoom({ hs: b.hs, version: b.version, ...(b.avoid !== undefined ? { avoid: b.avoid } : {}) });
    if (r.error) return r;
    return { ...base, name: 'room', version: r.version, avoid: r.avoid };
  }
  if (typeof b.name !== 'string' || !SYNC_NAME.test(b.name) || b.name === 'room') return { error: 'name: the sync point\'s name' };
  if (b.look !== undefined && b.look !== null && (!isObj(b.look) || JSON.stringify(b.look).length > MAX_LOOK)) return { error: `look: an object of at most ${MAX_LOOK >> 10} KB` };
  return { ...base, name: b.name, look: b.look || null };
}

// a headset's hello: { hs, report } (the report any JSON object, its size checked by the caller; the rest of it is the page's
// word, shown by the overview as text only). HO, SPEC 41.2: the fields the overview reads as numbers are checked here: until
// and endsIn (ms) numbers or left out, depth { s, n, ago } with s one of four words, a whole n and ago in ms, else left out
const DEPTH_S = ['granted', 'none', 'less', 'noar'];
export function parseHello(b) {
  if (!isObj(b) || typeof b.hs !== 'string' || !HS.test(b.hs)) return { error: 'hs: the headset\'s id (eight letters and digits)' };
  if (b.report !== undefined && !isObj(b.report)) return { error: 'report: an object' };
  const R = b.report || {};
  for (const k of ['until', 'endsIn']) if (R[k] !== undefined && !num(R[k], 0, 1e15)) delete R[k];
  if (R.depth !== undefined && R.depth !== null) {
    const d = R.depth;
    R.depth = isObj(d) && DEPTH_S.includes(d.s) ? Object.assign({ s: d.s }, num(d.n, 0, 1e9) && Number.isInteger(d.n) ? { n: d.n } : {}, num(d.ago, -1, 1e10) ? { ago: d.ago } : {}) : null;
  }
  return { hs: b.hs, report: R };
}
export function parseProgress(b) {
  if (!isObj(b) || typeof b.hs !== 'string' || !(HS.test(b.hs) || b.hs === 'adb')) return { error: 'hs: the headset\'s id' };
  return { hs: b.hs, step: Number.isInteger(b.step) ? b.step : -1, of: Number.isInteger(b.of) ? b.of : 0, note: typeof b.note === 'string' ? b.note.slice(0, 200) : '' };
}
// (R1, SPEC 32.3: what a job's end did with its bench room: { kept: true } after room keep and reload, else what went and
// what of it was still on the page; short words only, never a code or a line)
const words = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' && /^[a-z]{1,12}$/.test(x)).slice(0, 8) : []);
const roomEnd = e => (e.kept === true ? { kept: true } : { went: words(e.went), held: words(e.held) });
// (SPEC 35: the real input sources' presses during the job, counted, never stopped: two whole numbers)
const presses = p => ({ select: num(p.select, 0, 1e6) && Number.isInteger(p.select) ? p.select : 0, squeeze: num(p.squeeze, 0, 1e6) && Number.isInteger(p.squeeze) ? p.squeeze : 0 });
export function parseResult(b) {
  if (!isObj(b) || typeof b.hs !== 'string' || !(HS.test(b.hs) || b.hs === 'adb')) return { error: 'hs: the headset\'s id' };
  if (typeof b.ok !== 'boolean') return { error: 'ok: true or false' };
  if (b.why !== undefined && typeof b.why !== 'string') return { error: 'why: a string' };
  if (b.steps !== undefined && (!Array.isArray(b.steps) || b.steps.length > MAX_STEPS + 1)) return { error: 'steps: a list' };
  if (b.report !== undefined && b.report !== null && !isObj(b.report)) return { error: 'report: an object' };
  if (b.view !== undefined && b.view !== null && !isObj(b.view)) return { error: 'view: an object' };
  if (b.stale !== undefined && typeof b.stale !== 'string') return { error: 'stale: a string' };
  return { result: { hs: b.hs, ok: b.ok, why: String(b.why || '').slice(0, 300), ...(b.stale ? { stale: b.stale.slice(0, 200) } : {}), t0: num(b.t0, 0, 1e14) ? b.t0 : 0, t1: num(b.t1, 0, 1e14) ? b.t1 : 0, steps: b.steps || [], report: b.report || null, view: b.view || null, ...(isObj(b.roomEnd) ? { roomEnd: roomEnd(b.roomEnd) } : {}), ...(isObj(b.presses) ? { presses: presses(b.presses) } : {}) } };
}
// (SPEC 26.4: a phone's helper attaches its battery and thermal rows as phone, vrapi null)
export function parseAdb(b) {
  if (!isObj(b)) return { error: 'the body is { vrapi, phone, notes }' };
  if (b.vrapi !== null && b.vrapi !== undefined && !isObj(b.vrapi)) return { error: 'vrapi: an object or null' };
  if (b.phone !== null && b.phone !== undefined && !isObj(b.phone)) return { error: 'phone: an object or null' };
  return { adb: { vrapi: b.vrapi || null, ...(b.phone ? { phone: b.phone } : {}), notes: typeof b.notes === 'string' ? b.notes.slice(0, 2000) : '', at: Date.now() } };
}

// ---- SPEC 40: the helper's output straight to the relay (the owner, 9 December 2026)
// (40.1) a system trace's raw text and its names file, by the adb job's step: their file names, the gzip magic, and which of
// them to delete (r.sysraw: [{ i, part, bytes, at }] on each job): those older than KEEP_SYSRAW, then the oldest while all
// of them and `extra` more pass cap (SYSRAW_ALL; SYSRAW_MEM in memory); `keep` ({ id, i, part }) is the one about to be written
// over: never counted or chosen. [{ id, i, part, bytes }]
export const sysrawName = (i, part) => `systrace-${i}${part === 'names' ? '-names' : ''}.txt.gz`;
export const isGzip = buf => !!buf && buf.length >= 18 && buf[0] === 0x1f && buf[1] === 0x8b && buf[2] === 8;
// a gzip body unpacked once, its text counted and let go, never kept: { bytes } when it is whole (zlib checks its trailer's CRC and
// length) and at most max bytes of text; { error, over } past max (stopped there); { error } when it is not whole gzip
export function gzipCheck(buf, max) {
  return new Promise(done => {
    const z = zlib.createGunzip();
    let n = 0, end = false;
    const fin = r => { if (end) return; end = true; done(r); };
    z.on('data', c => { n += c.length; if (n > max) { fin({ error: `it unpacks to more than ${max >= 1 << 30 ? (max / (1 << 30)) + ' GB' : (max >> 20) + ' MB'} of text`, over: true }); z.destroy(); } });
    z.on('end', () => fin({ bytes: n }));
    z.on('error', e => fin({ error: 'it is not whole gzip (' + (e.code || 'unreadable') + ')' }));
    z.end(buf);
  });
}
export function sysrawPrune(list, now, extra = 0, keep = null, cap = SYSRAW_ALL) {
  const same = (r, e) => keep && r.id === keep.id && e.i === keep.i && e.part === keep.part;
  const all = [];
  for (const r of list) for (const e of Array.isArray(r.sysraw) ? r.sysraw : []) if (!same(r, e)) all.push({ id: r.id, i: e.i, part: e.part, bytes: +e.bytes || 0, at: +e.at || 0 });
  all.sort((a, b) => a.at - b.at);
  let total = all.reduce((a, e) => a + e.bytes, 0);
  const out = [];
  for (const e of all) {
    if (!(now - e.at > KEEP_SYSRAW || total + extra > cap)) break;
    out.push({ id: e.id, i: e.i, part: e.part, bytes: e.bytes }); total -= e.bytes;
  }
  return out;
}
// (40.2) preflight's table, a row a headset, as fleet preflight on the owner's computer or a helper's preflight step posts it
// (POST /api/bench/preflight { rows }): numbers, true or false and fixed words only. A cell { ok, say } is a short text of
// fixed words, numbers and a version, each cell's of its own form (PF_FORM, as tools/bench/adb/fleet.mjs pfRead writes it; a
// text of another form, but of the allowed characters, is kept as '?', so no cell keeps free text such as a network's name,
// whoever posts it); the Wi-Fi only { ok, on, connected, rssi, same }, never a string, so the network's name has no place to
// go; the problems, the fixes made and refused and the settings it could not read as the keys alone. Unknown fields are left
// out; a bad value is an error naming it. The relay keeps the newest row of each headset
export const PF_CELLS = ['dnd', 'vol', 'timeout', 'saver', 'camera', 'prox', 'browser', 'guardian'], PF_KEYS = [...PF_CELLS, 'wifi'];
export const MAX_PREFLIGHT = 64 << 10, PREFLIGHT_ID = 'preflight', PREFLIGHT_FILE = 'last.json';
const PF_SAY = /^[\w .,:%()/+?-]{0,80}$/, triOk = v => v === true || v === false || v === null;
export const PF_FORM = {
  dnd: /^(?:unknown|ON|off)$/,
  saver: /^(?:unknown|ON|off)$/,
  vol: /^(?:unknown|(?:MUTED, )?\d{1,4}\/\d{1,4} \(\d{1,3} %(?:, LOW|, LOUD)?\))$/,
  timeout: /^(?:unknown|\d{1,9} min|\d{1,9} s \(SHORT\))$/,
  camera: /^(?:unknown \(no com\.oculus\.browser\)|not asked for|(?:CAMERA|HEADSET_CAMERA|USE_SCENE)(?: NOT granted)?(?:, (?:CAMERA|HEADSET_CAMERA|USE_SCENE)(?: NOT granted)?){0,2})$/,
  prox: /^(?:not reported|held|[A-Z_]{1,12} \(not held\))$/,
  browser: /^(?:\?|NOT installed|\d{1,6}(?:\.\d{1,9}){0,6})$/,
  guardian: /^(?:not reported|paused|on)$/,
};
export function parsePreflight(b, now = Date.now()) {
  if (!isObj(b) || !Array.isArray(b.rows) || !b.rows.length || b.rows.length > MAX_HEADS) return { error: `the body is { rows: [...] }, 1 to ${MAX_HEADS} rows (tools/bench/SPEC.md 40.2)` };
  const rows = [];
  for (const [k, x] of b.rows.entries()) {
    const at = `rows[${k}]`;
    if (!isObj(x)) return { error: `${at}: an object` };
    if (typeof x.name !== 'string' || !(HELPER_NAME.test(x.name) || HS.test(x.name))) return { error: `${at}.name: the headset's name (a letter, then up to 15 letters, digits or -) or its page's id` };
    if (!num(x.at, 0, now + 86400000)) return { error: `${at}.at: when it was read, ms` };
    if (typeof x.fix !== 'boolean') return { error: `${at}.fix: true or false` };
    if (x.how !== 'fleet' && x.how !== 'job') return { error: `${at}.how: fleet (on the owner's computer) or job (a step from the cloud)` };
    if (x.job !== undefined && (typeof x.job !== 'string' || !NOTE_ID.test(x.job))) return { error: `${at}.job: a job's id` };
    const row = { name: x.name, at: x.at, got: now, fix: x.fix, how: x.how, ...(x.job ? { job: x.job } : {}) };
    for (const c of PF_CELLS) {
      const v = x[c];
      if (v === undefined || v === null) { row[c] = null; continue; }
      if (!isObj(v) || !triOk(v.ok) || typeof v.say !== 'string' || !PF_SAY.test(v.say)) return { error: `${at}.${c}: { ok: true, false or null, say: at most 80 letters, digits, spaces and . , : % ( ) / + ? - _ }` };
      row[c] = { ok: v.ok, say: PF_FORM[c].test(v.say) ? v.say : '?' };
    }
    const w = x.wifi;
    if (w === undefined || w === null) row.wifi = null;
    else {
      if (!isObj(w)) return { error: `${at}.wifi: { ok, on, connected, rssi, same }` };
      for (const f of ['ok', 'on', 'connected', 'same']) if (w[f] !== undefined && !triOk(w[f])) return { error: `${at}.wifi.${f}: true, false or null (numbers and true or false only: never the network's name)` };
      if (w.rssi !== undefined && w.rssi !== null && !(Number.isInteger(w.rssi) && w.rssi >= -127 && w.rssi <= 0)) return { error: `${at}.wifi.rssi: dBm, -127 to 0, or null` };
      row.wifi = { ok: w.ok ?? null, on: w.on ?? null, connected: w.connected ?? null, rssi: w.rssi ?? null, same: w.same ?? null };
    }
    for (const f of ['problems', 'fixed', 'refused', 'unknown']) {
      const L = x[f] === undefined ? [] : x[f];
      if (!Array.isArray(L) || L.length > PF_KEYS.length || !L.every(y => PF_KEYS.includes(y))) return { error: `${at}.${f}: a list of ${PF_KEYS.join(', ')}` };
      row[f] = [...new Set(L)];
    }
    rows.push(row);
  }
  return { rows };
}
// the rows kept ({ name: row }) with new rows in: one a headset, the newest; past KEEP_ENDED gone; at most MAX_HEADS (the
// oldest go)
export function mergePreflight(kept, rows, now = Date.now()) {
  const m = new Map(Object.entries(isObj(kept) ? kept : {}).filter(([, r]) => isObj(r) && now - (+r.got || 0) <= KEEP_ENDED));
  for (const r of rows) m.set(r.name, r);
  return Object.fromEntries([...m.entries()].sort((a, b) => (b[1].got || 0) - (a[1].got || 0)).slice(0, MAX_HEADS));
}

// a script step's code as the listing and the tool name it: its length and a short hash (sha256, 12 hex), never the text
export const codeTag = code => ({ bytes: Buffer.byteLength(String(code)), sha: crypto.createHash('sha256').update(String(code)).digest('hex').slice(0, 12) });
// a job's row in the listing (a script step's code only as its length and hash: GET /api/bench/jobs/<id> gives the text)
export const summary = r => {
  const sc = (r.steps || []).map((s, i) => (s && s.cmd === 'script' ? { i, ...codeTag(s.code) } : null)).filter(Boolean);
  return { id: r.id, label: r.label, state: r.state, why: r.why || '', at: r.at, ended: r.ended || 0, hs: r.hs || '', steps: r.steps.length, ok: r.result ? !!r.result.ok : null, from: r.from, to: r.to, need: r.need, ...(r.to === 'adb' ? { kind: r.kind || 'quest' } : {}), ...(sc.length ? { scripts: sc } : {}), ...(r.lost ? { lost: true } : {}), ...(r.group ? { group: r.group } : {}) };
};
// the bytes a job keeps: its pictures, device screenshots, result and helper's lines (rb and ab: their JSON's length,
// stamped as they are posted)
export const bytesOf = r => [...(r.pics || []), ...(r.devshots || [])].reduce((a, e) => a + (e.bytes || 0), 0) + (r.rb || 0) + (r.ab || 0);
// which ended jobs to delete (oldest ended first): those ended over KEEP_ENDED ago, then as many more as it takes to leave
// `room` places under MAX_JOBS and `extra` bytes under MAX_BYTES. Queued and running jobs are never chosen.
export function prune(list, now, room = 0, extra = 0, keepId = '') {
  const ended = list.filter(r => ENDED.has(r.state) && r.id !== keepId).sort((a, b) => (a.ended || a.at) - (b.ended || b.at));
  let n = list.length, bytes = list.reduce((a, r) => a + bytesOf(r), 0);
  const out = [];
  for (const r of ended) {
    if (!(now - (r.ended || r.at) > KEEP_ENDED || n + room > MAX_JOBS || bytes + extra > MAX_BYTES)) break;
    out.push(r.id); n--; bytes -= bytesOf(r);
  }
  return { ids: out, n, bytes };
}
// may this job go to this asker? (to: page with the page's session kind, or the adb helper; hs: none or the same; an adb
// job for no headset in particular only to a helper of its kind, SPEC 26.3: quest when either says none)
export function fits(r, ask) {
  if (r.state !== 'queued') return false;
  if (r.hs && r.hs !== ask.hs) return false;
  if (ask.role === 'adb') return r.to === 'adb' && (!!r.hs || (r.kind || 'quest') === (ask.kind || 'quest'));
  if (r.to !== 'page') return false;
  const xr = ask.xr;
  return r.need === 'any' || r.need === 'page' || (r.need === 'xr' && (xr === 'vr' || xr === 'ar')) || r.need === xr;
}

// the queue's order (v240): a job from the cloud is handed out before any queued job from 'auto' (a headset's own plan after
// an update), whatever was asked first; otherwise first in, first out (by the ms it was asked: an id names only its second)
// (HO, SPEC 41.3: the overview's one-step jobs before both: a screenshot asked on a tablet waits for no plan)
const RANK = { overview: 0, cloud: 1, auto: 2 }, rank = r => RANK[r.from] ?? 1;
export const order = (a, b) => (rank(a) - rank(b)) || ((+a.at || 0) - (+b.at || 0)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

// (SPEC 34.3) a page job running for a headset whose page asks for work again: lost, failed at once with LOST_WHY. A page
// asks only while it runs no job (bench.js's loop waits for its job's end, the result's post included: its guard on B.job
// and B.ending, which this rule needs, and a loop that took over gives back what an older one was handed), so the page that
// took the job (its boot, the ms on the headset's clock it was loaded, named in its asks) asking again has dropped it: the
// result's post failed while the relay restarted. Another page of the headset (a reload: its boot later) only once the
// job has had no word for LOST_MS (its page posts progress every 10 s), so a second tab still running it is never cut. A
// page that names no boot (from before this) never, as before: the sweep's limit and a minute still end such a job. The
// loss is the relay's reading, taken back should the page still post the job's result, or hand it back unbegun (relay/api/bench.mjs)
export const LOST_MS = 30000, LOST_WHY = 'lost: the headset dropped it (a reload or a relay restart), no step failed';
export function lost(r, boot, now) {
  if (!r || r.state !== 'running' || r.to !== 'page' || r.cancel || !(boot > 0)) return false;
  if (r.boot === boot) return true;
  return now - Math.max(+r.taken || 0, (r.progress && +r.progress.at) || 0) > LOST_MS;
}

// ---- the stores: a folder, an R2 bucket under a prefix, or memory (a relay that keeps no notes). Each keeps whole files
// under the job's id: be.ids(), be.put(id, name, buf), be.get(id, name), be.drop(id, name), be.del(id). Preflight's rows
// (SPEC 40.2) are a file under PREFLIGHT_ID, which is no job's id: ids() lists only job ids, so no job is read from it
export const picName = n => `pic-${n}.jpg`;
export const devshotName = (n, type) => `devshot-${n}.${type === 'image/png' ? 'png' : 'jpg'}`;
export function benchFolderStore(root) {
  const dirOf = id => path.join(root, id);
  return {
    where: root,
    async ids() {
      let ents = [];
      try { ents = await fs.promises.readdir(root, { withFileTypes: true }); } catch { return []; }
      return ents.filter(e => e.isDirectory() && NOTE_ID.test(e.name)).map(e => e.name);
    },
    async put(id, name, buf) {
      await fs.promises.mkdir(dirOf(id), { recursive: true });
      const f = path.join(dirOf(id), name), tmp = f + '.tmp-' + crypto.randomBytes(4).toString('hex');
      await fs.promises.writeFile(tmp, buf);
      await fs.promises.rename(tmp, f);
    },
    async get(id, name) { try { return await fs.promises.readFile(path.join(dirOf(id), name)); } catch { return null; } },
    async drop(id, name) { await fs.promises.rm(path.join(dirOf(id), name), { force: true }); },   // (one file of a job: SPEC 40.1)
    async del(id) {
      if (!(await fs.promises.stat(dirOf(id)).catch(() => null))) return false;
      await fs.promises.rm(dirOf(id), { recursive: true, force: true });
      return true;
    },
  };
}
export function benchR2Store(RX, prefix) {
  const key = (id, rel) => `${prefix}${id}/${rel}`;
  return {
    where: 'r2:' + prefix,
    async ids() {
      const r = await RX.listAll(prefix, { limit: 50000 }), out = new Set();
      for (const o of r.keys) { const rest = o.key.slice(prefix.length), i = rest.indexOf('/'); if (i > 0 && NOTE_ID.test(rest.slice(0, i)) && rest.slice(i + 1) === JOB) out.add(rest.slice(0, i)); }
      return [...out];
    },
    put: (id, name, buf) => RX.put(key(id, name), buf, { type: name.endsWith('.json') ? 'application/json' : name.endsWith('.png') ? 'image/png' : name.endsWith('.gz') ? 'application/gzip' : 'image/jpeg' }),
    get: (id, name) => RX.get(key(id, name)),
    drop: (id, name) => RX.del(key(id, name)),
    async del(id) {
      const r = await RX.listAll(key(id, ''));
      if (!r.keys.length) return false;
      await RX.delMany(r.keys.map(o => o.key));
      return true;
    },
  };
}
export function benchMemoryStore() {
  const M = new Map();
  return {
    where: 'memory',
    ids: async () => [...M.keys()],
    // (a Buffer kept as it is: every caller hands over one of its own, and a raw trace of tens of MB is not held twice)
    async put(id, name, buf) { if (!M.has(id)) M.set(id, new Map()); M.get(id).set(name, Buffer.isBuffer(buf) ? buf : Buffer.from(buf)); },
    async get(id, name) { const m = M.get(id); return (m && m.get(name)) || null; },
    async drop(id, name) { const m = M.get(id); if (m) m.delete(name); },
    async del(id) { return M.delete(id); },
  };
}

// The jobs over a store: every record in memory (at most MAX_JOBS), read from the store once at first use (so a restart
// keeps them, a running job's result among them), each change written through. Writes to one job run in turn
export function benchJobs(be) {
  let all = null, loading = null;
  const chain = new Map();
  const serial = (id, fn) => {
    const run = (chain.get(id) || Promise.resolve()).catch(() => {}).then(fn);
    chain.set(id, run);
    return run.finally(() => { if (chain.get(id) === run) chain.delete(id); });
  };
  async function load() {
    if (all) return all;
    if (!loading) loading = (async () => {
      const m = new Map();
      for (const id of await be.ids()) {
        const b = await be.get(id, JOB);
        let r = null; try { r = b ? JSON.parse(String(b)) : null; } catch { r = null; }
        if (r && r.id === id && STATES.includes(r.state)) m.set(id, r);
      }
      all = m;
      return m;
    })().finally(() => { loading = null; });
    return loading;
  }
  const write = r => be.put(r.id, JOB, Buffer.from(JSON.stringify(r)));
  return {
    where: be.where, load,
    async list() { return [...(await load()).values()].sort((a, b) => (a.id < b.id ? 1 : a.id > b.id ? -1 : 0)); },
    async get(id) { return (await load()).get(id) || null; },
    async add(r) { await load(); all.set(r.id, r); await write(r); return r; },
    // change a record: fn(r) returns false to leave it as it was; the record (changed or not), or null when there is none
    update: (id, fn) => serial(id, async () => { const r = (await load()).get(id); if (!r) return null; if (fn(r) === false) return r; await write(r); return r; }),
    putFile: (id, name, buf) => be.put(id, name, buf),
    getFile: (id, name) => be.get(id, name),
    dropFile: (id, name) => be.drop(id, name),
    del: id => serial(id, async () => { await load(); const had = all.delete(id); const gone = await be.del(id); return had || gone; }),
  };
}
