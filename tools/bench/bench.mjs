#!/usr/bin/env node
// The headset bench's tool for the cloud (tools/bench/SPEC.md, section 8): see which headsets listen, send a job (one step,
// or a plan file) and wait for its result, list and read results, fetch pictures, cancel, delete; play whole stories and read
// them as one table (whole, SPEC 20); the shorter loop (SPEC 21 to 29): overlay, ab, budget, replay, checks, --trace, --phone
// (their parts in tools/bench/cmd/). Node 22, no packages.
// NOTES_RELAY (default the test place) and NOTES_TOKEN (the relay's password; never printed, written or put in an
// address), as tools/notes/notes.mjs takes them.
// Exits: 0 done, 1 a job failed or a usage error, 2 the relay refused (401; 404: this relay has no bench; a script job on a
// relay without --bench-scripts), 3 no headset
// is listening (checked before sending, and again when a wait ends with the job still queued).
import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { RELAY, HERE, ROOT, die, sleep, call, cell, table, parseVal, clean, planJobs, refusal, scriptSteps, withOthers, onMain, QUEUED, gunzipTo, SYSRAW_TEXT_MAX, SYSNAMES_TEXT_MAX } from './cmd/lib.mjs';
import { abJob, abMd, recordOf } from './cmd/ab.mjs';
import { budgetJob, budgetMd, budgetWrite, budgetStale, readBase, BASE, sizeOf } from './cmd/budget.mjs';
import { replayJob, replayMd, noteOk } from './cmd/replay.mjs';
import { checksCmd } from './cmd/checks.mjs';
import { overlayCmd, overlayLine } from './cmd/overlay.mjs';
import { ORDERS, ARM_REV, REVS, whatOf, stateNew, stateClash, nextDue, threeAbMd } from './cmd/three.mjs';
import { traceLine, traceMd, systraceLine, systraceMd, recordLine, recordMd, phoneMd, crowdLine, crowdMd, careLine, sysrawLine, preflightMd, preflightLine } from './cmd/show.mjs';
import { groupBody, groupRefusal, groupLine, groupMd, groupOf, jobHz, pickScenes, sceneNote } from './cmd/group.mjs';

const NOSCRIPTS = 'This relay runs no scripts: a script step needs a relay started with --bench-scripts (relay/README.md; never the main site\'s relay).';
const NOBODY = 'No headset is listening: put bench mode on at the headset (developer mode, Debug tab).';
// the settings a job with a session borrows unless --with says otherwise (v234; the owner: "maybe we also need to switch off
// the occlusion to get consistent results"), the same as the shipped plans' "with": occlusion off (its depth is the real
// desk in front of the lenses), the automatic quality off (it steps foveation, the view's scale and 72 Hz by itself), the
// refresh rate asked at 120 Hz, the frame-rate read-out off (a draw of its own), the story's own foveation (not a value
// chosen by hand on the Debug tab). Not resolution (scale: only from the next session) nor anything that never changes by itself
const FAIR = { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' };

// ---- small formatting
const ago = s => (s < 90 ? s + ' s' : s < 5400 ? Math.round(s / 60) + ' min' : Math.round(s / 3600) + ' h');
const secs = (a, b) => (a && b ? ((b - a) / 1000).toFixed(1) : '-');

// ---- the headsets
async function heads() { return call('/api/bench'); }
function statusMd(s) {
  const L = [];
  // (v238: the release this page runs, and what the site serves when that differs: the page has not reloaded into it yet;
  // the helper beside it, or one that has not read the page's id yet, asking as adb, when this is the only headset)
  // (v244: a page that reports the served shell's id says it runs that shell when the ids match: the site's release then,
  // though the shell's own number is older, version.json's shell being the last release that changed it)
  const rel = R => (R.servedShell && R.shell && R.servedShell === R.shell.id && R.served ? R.served
    : R.release && R.served && R.served !== R.release ? `${R.release} (the site serves ${R.served}: not reloaded yet)` : R.release);
  // (SPEC 26.3: each helper's kind, quest or phone; SPEC 26.5: the page's wake lock when it says)
  // (L3, SPEC 36.4: the name its own helper goes by, which --hs also takes; '-' none)
  // (SPEC 44.1, v364: three, the three.js the page runs and its repairs, and what it asks for from its next load when that differs)
  // (the developer tools as folders, plan row MR, row 10, step 6: bench, last, the bench the page runs, benchCell)
  // (SPEC 48.3: a story a wearer opened, kept until the next job, says so in its cell: <key> (by hand))
  const rows = s.headsets.map(h => { const R = h.report || {}; return [h.hs, nameOf(s, h.hs) || '-', ago(h.ago), h.phase, h.why, h.xr || 'page', [R.device, R.model].filter(Boolean).join(' ') || null, R.story && R.empty && R.empty.kept ? R.story + ' (by hand)' : R.story, R.mode, rel(R), threeCell(R.three), R.battery, R.wake, h.job, h.adb ? ago(h.adb.ago) + adbWords(h.adb) : '-', benchCell(R.mods, R)]; });
  L.push(rows.length ? table(['headset', 'name', 'seen', 'phase', 'why', 'session', 'device', 'story', 'mode', 'release', 'three', 'battery', 'wake', 'job', 'adb helper', 'bench'], rows) : 'No headset seen in the last ten minutes.');
  // (SPEC 34: each headset's long run after a release, as its last report said it)
  const lr = s.headsets.map(h => [h.hs, h.report && h.report.long]).filter(([, g]) => g && typeof g === 'object' && g.n !== undefined).map(([hs, g]) => `${hs}: ${clean(String(g.plan || ''))} after shell ${clean(String(g.n || '?'))}, ` +
    (g.done ? (g.why ? 'stopped (' + clean(String(g.why)) + ')' : `all ${cell(g.of)} parts posted`) : (+g.k ? `${cell(g.k)} of ${cell(g.of)} parts posted, ` : 'not begun, ') + (+g.left > 0 ? `waits ${Math.ceil(+g.left / 60)} more min of quiet` : g.session ? `waits for a ${clean(String(g.session))} session` : 'next part when idle')));
  if (lr.length) L.push('', 'The long run (posted by itself only when the headset is quiet, SPEC 34): ' + lr.join('; ') + '.');
  // (HO fix 2, SPEC 41.5: a helper holding its reopen since bench mode was switched off from the overview (held) keeps the bench
  // page closed: said, with how to open it: by a job to it while it asks as its page's id (saved with the hold), else by hand;
  // only while it was heard within HELD_AGO, as the overview says it)
  const heldNote = a => (!heldNow(a) ? '' : a.hs === 'adb' ? ', held: it keeps the bench page closed since bench mode was switched off from the overview and has no page id to be reached by (open it on the owner\'s computer: node tools/bench/adb/adb.mjs open --serial <its address>)'
    : `, held: it keeps the bench page closed since bench mode was switched off from the overview (node tools/bench/bench.mjs send open --to adb --hs ${a.name ? clean(a.name) : a.hs}, or the overview's Bench mode on, opens it)`);
  if (s.adb && s.adb.length) L.push('', 'The adb helper' + (s.adb.length > 1 ? 's' : '') + ': ' + s.adb.map(a => (a.name ? clean(a.name) + ' ' : '') + (a.hs === 'adb' ? 'asking as adb (it has not read the page\'s id)' : 'beside ' + a.hs + (s.headsets.some(h => h.hs === a.hs) ? '' : ' (no page of that id listed)')) + ` (${a.kind || 'quest'}), ` + ago(a.ago) + ' ago' + heldNote(a)).join('; ') + '.');
  // (L5, SPEC 39.4: each helper's last fleet care numbers, flagged where one needs a look)
  const care = (s.adb || []).filter(a => a.care && typeof a.care === 'object').map(a => careLine(a, s.now)).filter(Boolean);
  if (care.length) L.push('', 'Fleet care (each helper\'s last look, L5): ' + care.join('; ') + '.');
  L.push('', `Jobs: ${s.queued} queued, ${s.running} running. Script jobs: ${s.scripts ? 'on (--bench-scripts)' : 'off'}.`);
  return L.join('\n');
}
// (SPEC 44.1) a report's three as the status table's cell: r128 or r187 with three-compat.js's repairs, '(asks 128)' when the
// device asks for another from its next load (since the flip, step 10: '187-fallback': r128 asked for, not loaded, tried
// again at the next load; '187-failed': not loaded twice, r187 until chosen again; before it the same with '128-fallback'
// and '128-failed' for r187, said only by a page that runs r128: on a page after the flip they are the default), '-' for a
// page before v364
function threeCell(t) {
  if (!t || typeof t !== 'object' || !t.rev) return '-';
  const rev = clean(String(t.rev)).slice(0, 8), want = clean(String(t.want || '')).slice(0, 16);
  return `r${rev}` + (t.repairs != null ? ` (${cell(t.repairs)} repairs)` : '') + (/^(128|187)-fa/.test(want) ? (want.slice(0, 3) !== rev ? '' : `, r${rev === '187' ? 128 : 187} did not load` + (/-failed$/.test(want) ? ' twice' : ' (tried again next load)')) : want && want !== rev ? `, asks r${want}` : '');
}
// (the developer tools as folders, plan row MR, row 10, step 6) the status table's bench column: which bench the page runs,
// from its report's mods (HOST.mods.loaded(): a developer tool the extras' slot gave as <global>@<its folder's fingerprint>):
// the first 8 characters of extras/bench/'s fp in extras/index.json, so a change inside extras/bench/ alone (no release) is
// seen to have reached the headset; 'shell' for a page from before the move (bench.js a shell module), '-' none said
// (SPEC 46.3: and, while the site serves other extras than the page runs, the page's own words for it, extrasStale)
function benchCell(mods, R) {
  if (!Array.isArray(mods)) return '-';
  const m = mods.map(x => /^bench@([0-9a-f]{16})$/.exec(String(x))).find(Boolean), x = R && typeof R.extrasStale === 'string' && R.extrasStale ? ' (' + R.extrasStale.slice(0, 120) + ')' : '';
  return (m ? m[1].slice(0, 8) : mods.includes('bench') ? 'shell' : '-') + x;
}
// (HO fix round, SPEC 41.5: a helper's held counts only while it was heard within 30 s, the overview's limit (headsets.js
// SEEN_OK), so status, --hs and the overview say held of the same helpers; a helper gone quiet holds nothing any more)
const HELD_AGO = 30, heldNow = a => !!(a && a.care && a.care.held && a.ago <= HELD_AGO);
// (the status table's adb column: the helper's kind when a phone, as adb when it has not read the page's id; HO fix 2, SPEC 41.5:
// held while it keeps the bench page closed since bench mode was switched off from the overview)
const adbWords = a => { const w = [a.kind === 'phone' ? 'phone' : '', a.as === 'adb' ? 'as adb' : '', heldNow(a) ? 'held' : ''].filter(Boolean); return w.length ? ' (' + w.join(', ') + ')' : ''; };
// (L3, SPEC 36.4) the name a page's own helper goes by (the adb helper's --name, which fleet watch gives each), '' none; and
// --hs's value as a page's id: an id as it is, else the page whose helper has that name
const NAME_RE = /^[a-z][a-z0-9-]{0,15}$/;
const nameOf = (s, hs) => { const a = (s.adb || []).filter(x => x.hs === hs && x.name).sort((x, y) => x.ago - y.ago)[0]; return a ? clean(a.name) : ''; };
// (fix round: the name's newest entry, as nameOf takes it; the relay keeps one a name, and an older entry, such as one from
// before its page's id changed, is never taken over the newest)
function hsByName(s, v) {
  if (/^[a-z0-9]{8}$/.test(v)) return v;
  const a = (s.adb || []).filter(x => x.name === v).sort((x, y) => x.ago - y.ago)[0];
  if (a && /^[a-z0-9]{8}$/.test(a.hs)) return a.hs;
  // (its bench page not open or not read yet: the helper opens it by itself when it starts and after two minutes without one,
  // adb.mjs's watch; at once from the owner's computer with the helper's open at the address fleet list shows. HO fix 2, SPEC
  // 41.5: not while it holds its reopen since bench mode was switched off from the overview (held): then it opens nothing by
  // itself, and with no page id nothing addressed to it by name reaches it, so only the open on the owner's computer. HO fix
  // round: held only while heard within HELD_AGO; a helper not heard since may have stopped, said so, with no word on what it does)
  if (a && a.ago > HELD_AGO) die(`--hs ${v}: its helper asked as adb (it had not read its page's id) and was last heard ${ago(a.ago)} ago: it may have stopped or lost the relay. ` +
    `On the owner's computer: node tools/bench/adb/adb.mjs fleet list (each helper and its address), and fleet watch if it is not running; then status again. ` +
    `To open the bench page at once: node tools/bench/adb/adb.mjs open --serial <its address, as fleet list shows it> (or Quest Browser by hand).`, 3);
  if (heldNow(a)) die(`--hs ${v}: its helper keeps the bench page closed since bench mode was switched off from the overview (held), and it has not read the page's id (it asks as adb: ` +
    `its hold was kept without the page's id, and the relay's list gave it none), so nothing sent by name reaches it and it opens nothing by itself. ` +
    `To open the bench page, on the owner's computer: node tools/bench/adb/adb.mjs open --serial <its address, as fleet list shows it> (or Quest Browser by hand); the helper then reads the page's id and the hold ends.`, 3);
  if (a) die(`--hs ${v}: its helper has not read its page's id yet (it asks as adb): its bench page is not open, still loading, or the helper has just started. ` +
    `The helper opens the bench page by itself (when it starts, and again after two minutes without one): wait until status shows it beside a page, or use the page's id. ` +
    `To open it at once, on the owner's computer: node tools/bench/adb/adb.mjs open --serial <its address, as fleet list shows it> (or Quest Browser by hand).`, 3);
  const names = [...new Set((s.adb || []).filter(x => x.name).map(x => x.name + (x.hs === 'adb' ? ' (no page read yet)' : ' = ' + x.hs)))].sort();
  die(`--hs ${v}: no adb helper goes by that name. ` + (names.length ? 'Named: ' + names.join(', ') + '.' : 'None is named (on the owner\'s computer: node tools/bench/adb/adb.mjs fleet watch).'), 3);
}
// a headset that asked within the last minute (the one named, or any); a page switched off (its last hello, phase off: the
// overview's Bench mode off, HO, SPEC 41.4) asks for nothing more and is not counted
const listening = (s, hs) => s.headsets.filter(h => h.ago <= 60 && h.phase !== 'off' && (!hs || h.hs === hs));
// (why a named headset is not listening, when it is listed with bench mode off: said so, with how to put it on again)
const offNote = (s, hs) => { const h = hs && s.headsets.find(x => x.hs === hs && x.ago <= 60 && x.phase === 'off'); return h ? ` (bench mode is off on ${hs}${h.why ? ': ' + clean(String(h.why)).slice(0, 60) : ''}; to put it on again: node tools/bench/bench.mjs send open --to adb --hs ${hs}, or the overview's Bench mode on)` : ''; };
// the adb helper asked within the last minute (it asks every 20 s while it watches)
const helping = (s, hs, kind) => (s.adb || []).filter(a => a.ago <= 60 && (!hs || a.hs === hs) && (!kind || (a.kind || 'quest') === kind));
const NOHELPER = 'The adb helper is not listening: on the owner\'s computer, node tools/bench/adb/adb.mjs --watch (tools/bench/adb/README.md).';

// the job's view (SPEC 15) in one line: how the headset lay, whether the fixed view held, and the story's frame from the head
function viewLine(v) {
  if (!v || (!v.applied && v.y === undefined && !v.why)) return '';
  const lay = (v.y !== undefined ? `the headset lay at ${v.y} m, pitch ${v.pitch}, roll ${v.roll} degrees` : 'no pose') +
    (v.still === true ? `, placed once it lay still (after ${v.wait} s)` : v.still === false ? `, placed while it STILL MOVED (gave up after ${v.wait} s)` : '') +
    (v.notStill && v.still !== false ? `; ${v.notStill} placement${v.notStill > 1 ? 's' : ''} before it lay still` : '');
  const at = (w, what) => (w ? `; ${what} ${w.d} m away, bearing ${w.bearing}, elevation ${w.elev}` + (w.yaw !== undefined ? `, turned ${w.yaw}` : '') + ' degrees' + (w.s !== undefined && w.s !== 1 ? `, scale ${w.s}` : '') : '');
  const rig = at(v.world, 'the scene') + at(v.rig, 'its frame');
  const N = v.near, near = N ? `; the head moved ${N.move} m toward the scene's ${N.by === 'ball' ? `ball (${N.r} m round, ${N.d0} m away)` : 'root (no ball)'}, now ${N.d} m from its centre` + (N.deg ? `, it fills ${N.deg} degrees` : v.mode === 'inside' ? ', inside it' : '') : '';
  return `View: ${v.applied ? viewName(v).toLowerCase() : v.mode === 'asis' ? 'AS IS (asked)' : 'AS IS (' + (v.why || 'not applied') + ')'} (${lay}${near}${rig})`;
}

// a segment's view in a word (v238): FIXED, NEAR, INSIDE, or AS IS when no fixed view held
const viewName = v => (!v ? '-' : !v.applied ? 'AS IS' : v.mode === 'near' ? 'NEAR' : v.mode === 'inside' ? 'INSIDE' : 'FIXED');
const MOVED = { m: 0.02, deg: 2 };   // (show flags a segment the head left by more than this, v234)
// a job's "with" from --with (name=value,...; 'asis' alone or among them: none of FAIR) over FAIR for a job that needs a
// session (need xr, ar or vr, given or the relay's default: xr unless every step is a report or a wait)
function withOf(need, steps) {
  const given = {}, toks = O.with ? O.with.split(',').filter(Boolean) : [];
  let asis = false;
  for (const kv of toks) { if (kv === 'asis') { asis = true; continue; } const i = kv.indexOf('='); if (i < 1) die('Usage: --with name=value,name=value (or asis: none of the defaults)'); given[kv.slice(0, i)] = parseVal(kv.slice(i + 1)); }
  const n = need || (steps.every(s => s.cmd === 'report' || s.cmd === 'wait') ? 'any' : 'xr');
  const w = Object.assign({}, !asis && /^(xr|ar|vr)$/.test(n) ? FAIR : {}, given);
  return Object.keys(w).length ? w : undefined;
}
// (a plan's steps cut into jobs: cmd/lib.mjs's planJobs, cutPlan and splitPics, SPEC 8 and 32.5; each job checked by refusal)

// ---- a job's record as Markdown
const SEGCOLS = ['step', 'view', 'story', 's', 'frames', 'mean', 'p50', 'p95', 'p99', 'worst', 'missed', 'stall', 'calls', 'tris k', 'js', 'lines', 'pts', 'tex', 'geo', 'prog', 'heap', 'q', 'errs'];
const segRow = (label, g) => [label, viewName(g.view), g.story, g.dur, g.n, g.mean, g.p50, g.p95, g.p99, g.max, g.miss, g.stall, g.calls, g.tri != null ? Math.round(g.tri / 1000) : null, g.js, g.lines, g.pts, g.tex, g.geo, g.prog, g.heap, g.q, g.errs];
function figures(s) {
  const o = s.out || {};
  switch (s.cmd) {
    case 'report': return `${o.release || ''} ${o.xr ? o.xr.toUpperCase() : 'page'} ${o.hz ? o.hz + ' Hz' : ''} ${o.story || ''} ${o.mode || ''} battery ${cell(o.battery)}`.replace(/\s+/g, ' ').trim() + (o.inputs ? '; inputs: ' + clean(String(o.inputs.line || '')) : '');
    // (the adb helper's open, v239: its address and how; before, its step read as a page's open with no story: ": load - ms")
    case 'open': if (o.url) return `the adb helper ${o.how === 'reloaded' ? 'reloaded the open page at' : 'opened'} ${o.url}`;
      return `${o.key || ''}${o.scene ? ' ' + o.scene : ''}${o.fp ? ' ' + o.fp : ''}: load ${cell(o.load)} ms, build ${cell(o.build)} ms${o.was ? ' (already open)' : ''}${o.stale ? '; ' + o.stale : ''}${o.extras ? '; ' + o.extras : ''}${o.index ? '; ' + o.index : ''}`;
    case 'seek': return `${o.mode} chapter ${cell(o.chapter)} t ${cell(o.t)}${o.playing ? ' playing' : ''}`;
    case 'play': case 'pause': return `t ${cell(o.t)}${o.playing ? ' playing' : ' paused'}`;
    case 'explore': return `tab ${cell(o.tab)} of ${(o.tabs || []).join(', ') || 'none'}`;
    case 'set': return `${o.name}: ${cell(o.was)} -> ${cell(o.now)}`;
    case 'view': return o.view ? viewLine(o.view).replace(/^View: /, '') : '';
    case 'ctl': return `${o.scene} ${o.key}: ${cell(o.was)} -> ${cell(o.now)}`;
    case 'measure': return `${o.n} frames, mean ${o.mean} ms, p95 ${o.p95} ms, ${cell(o.miss)} missed`;
    case 'rays': return `${o.frames} frames, ${cell(o.hovers)} hovering, ${o.pressed || 0} presses` + (o.gripped ? `, ${o.gripped} grips` : '') + (o.seg ? `; mean ${o.seg.mean} ms, js ${o.seg.js} ms` : '');
    case 'edit': return (o.edit !== undefined ? `editing ${o.was ? 'on' : 'off'} -> ${o.edit ? 'on' : 'off'}` : o.undo && o.frames === undefined ? `undo ${o.undo.join(' -> ')}${o.id ? ', ' + o.id + (o.back ? ' back as it was' : ' NOT back') : ''}`
      : `${o.frames} frames, ${cell(o.hovers)} hovering, ${o.pressed || 0} presses${o.gripped ? ', ' + o.gripped + ' grips' : ''}${o.name ? '; ' + o.name : ''}${o.reached ? '; ' + o.reached + ' in reach' : ''}${o.far != null ? '; moved ' + Math.round(o.far * 100) + ' cm' : ''}${o.sel !== undefined ? '; selected ' + (o.sel || 'nothing') : ''}`) + (o.scrolled ? `; its pane scrolled ${o.scrolled} times to the button` : '') + (o.seg ? `; mean ${o.seg.mean} ms, js ${o.seg.js} ms` : '');
    case 'pic': return `picture ${o.n}: ${o.w} x ${o.h}, ${Math.round((o.bytes || 0) / 1024)} KB`;
    case 'probe': case 'script': return clean(JSON.stringify(o).slice(0, 160));
    case 'wait': return `${o.waited} s`;
    case 'ab': return o.arms ? `A ${cell(o.a)}: ${cell(o.arms.a && o.arms.a.missPerSec)} missed/s, ${cell(o.arms.a && o.arms.a.mean)} ms; B ${cell(o.b)}: ${cell(o.arms.b && o.arms.b.missPerSec)} missed/s, ${cell(o.arms.b && o.arms.b.mean)} ms (${cell(o.order)})` : '';
    case 'budget': return o.chapters ? `${o.story}: ${o.chapters.length} chapters${o.explore ? ' and explore' : ''}, ${cell(o.views)} views, eye ${cell(o.eyeW)} x ${cell(o.eyeH)}${o.run ? `; run: up ${cell(o.run.upKB)} KB, ${cell(o.run.progs)} programs` : ''}${o.run && Array.isArray(o.run.by) && o.run.by[0] ? `; top: ${o.run.by[0].fn} ${o.run.by[0].src} ${sizeOf(o.run.by[0])} ${cell(o.run.by[0].n)} calls ${cell(o.run.by[0].KB)} KB` : ''}${o.warm ? (o.warm.held ? '; the cards\' warming held' : o.warm.was === 'off' ? '; the cards\' warming already off' : '') : ''}` : '';
    case 'replay': return o.story ? `${o.story} ${o.fpSame === false ? '(fingerprint NOT as recorded)' : '(as recorded)'}; ${o.same ? 'same state' : 'state DIFFERS'}${o.err ? `; ${cell(o.err.mm)} mm, ${cell(o.err.deg)} degrees` : ''}` : '';
    case 'trace': return traceLine(o);
    case 'systrace': return systraceLine(o);   // (SPEC 38)
    case 'preflight': return preflightLine(o);   // (SPEC 40.3)
    case 'record': return recordLine(o);
    // (v296, SPEC 33.5: a crowd's and room people's own figures)
    case 'room': case 'peer': return o.do === 'crowd' || o.do === 'people' ? crowdLine(o) : roomLine(s.cmd, o);
    case 'group': return groupLine(o);   // (L4, SPEC 37)
    default: return s.out ? JSON.stringify(s.out).slice(0, 120) : '';
  }
}
// (SPEC 32.4) a room or peer step's line: what it did, the state's fields that matter, the differences of a check
function roomLine(cmd, o) {
  const st = o.state || {}, b = v => (v === true ? 'yes' : v === false ? 'no' : cell(v));
  const S = o.state ? `story ${cell(st.story)}, home ${cell(st.home)}, joined ${b(st.joined)}${st.via ? ' via ' + clean(st.via) : ''}, welcomed ${b(st.welcomed)}, aligned ${b(st.aligned)}${st.src ? ' (' + clean(st.src) + ')' : ''}, at ${cell(st.mine)}, away ${b(st.away)}, cards ${b(st.cards)}, same session ${b(st.same)}` +
    (st.saved !== undefined ? `, saved ${cell(st.saved || 'none')}, new anchors ${cell(st.anchors)}` : '') : '';
  // (v295, SPEC 32.10: room calibrate's own: how, the phase before, lined up in, the marks off the spots, the head, anchors)
  const cal = o.do === 'calibrate' ? [o.by ? 'by ' + clean(o.by) : '', o.already ? 'already ' + clean(o.already) : '', o.was ? 'was ' + clean(o.was.rstate) : '', o.alignMs != null ? 'lined up in ' + o.alignMs + ' ms' : '',
    Array.isArray(o.err) ? 'spots off ' + o.err.map(cell).join('/') + ' mm' : '', o.head ? 'head ' + b(o.head.seen) : '', o.anchors ? 'new anchors ' + cell(o.anchors.new) : ''] : [];
  const head = [cmd + ' ' + (o.do || ''), ...cal, o.until ? 'until ' + clean(o.until) : '', o.ms != null ? o.ms + ' ms' : '', o.status ? 'relay ' + o.status : '', o.welcomeMs != null ? 'welcomed in ' + o.welcomeMs + ' ms' : '',
    o.members != null && typeof o.members === 'number' ? o.members + ' members' : '', o.wrote ? `circle ${clean(o.wrote.id)} (${clean(o.wrote.story)}) at ${cell(o.wrote.x)}, ${cell(o.wrote.z)}` : '', o.present != null ? 'headset ' + (o.present ? 'present' : 'gone') : '',
    o.removed && o.removed.length ? 'removed ' + o.removed.map(clean).join(', ') : '', o.remains && o.remains.length ? 'REMAINS ' + o.remains.map(clean).join(', ') : ''].filter(Boolean).join(', ');
  return [head, S, o.diff && o.diff.length ? 'DIFFERS: ' + o.diff.map(clean).join('; ') : ''].filter(Boolean).join('; ');
}
function showMd(r) {
  const L = [`# Bench job ${r.id}: ${r.label}`, ''];
  const R = (r.result && r.result.report) || {};
  // (SPEC 34.3: a job the headset dropped, a reload or a relay restart, said as lost with the step it had reached: no step's fault)
  L.push(`- State: **${r.lost ? 'lost' : r.state}**${r.why ? ' (' + r.why + ')' : ''}; ${r.steps.length} steps; asked ${new Date(+r.at || 0).toISOString().slice(0, 19).replace('T', ' ')} UTC` + (r.taken ? `, taken ${secs(r.at, r.taken)} s later by ${r.hs}` : '') + (r.ended ? `, ended after ${secs(r.taken || r.at, r.ended)} s` : '') + (r.asked ? `; why: ${r.asked}` : ''));
  if (r.group) L.push(groupOf(r));   // (L4, SPEC 37: a member of a group, its report by the group's id)
  if (r.result && r.result.stale) L.push(`- **${r.result.stale}** (the page could not reload yet: at most once in ten minutes)`);
  if (r.expect) L.push(`- Expected packages: ${Object.entries(r.expect).map(([k, v]) => k + ' ' + String(v).slice(0, 8)).join(', ')}`);
  // (v246: the studio file the page ran, by its build stamp, against the one expected)
  const sr = r.result && r.result.report && r.result.report.studio, se = r.expect && r.expect.studio;
  if (sr && sr.build) L.push(`- Studio running: build ${String(sr.build).slice(0, 8)}${se ? (String(sr.build).startsWith(se) ? ' (as expected)' : ' (STALE: expected ' + String(se).slice(0, 8) + ')') : ''}`);
  // (the rate read before the job borrowed its settings, and the one it ran at when that differs: L4's fix, jobHz)
  const ran = R.release ? jobHz(r) : null, hzSay = ran && +R.hz > 0 && ran !== +R.hz ? `${cell(R.hz)} Hz before the job, ${ran} Hz in it` : `${cell(R.hz)} Hz`;
  if (R.release) L.push(`- ${[R.device, R.model, R.browser].filter(Boolean).join(', ')}; release ${R.release} (served ${cell(R.served)}); ${R.xr ? R.xr.toUpperCase() : 'a page'} at ${hzSay}${R.eyeW ? `, eye ${R.eyeW} x ${R.eyeH}` : ''}; battery ${cell(R.battery)} %`);
  const sc = r.steps.map((s, i) => (s && s.cmd === 'script' ? `step ${i + 1}: ${Buffer.byteLength(String(s.code || ''))} B, sha256 ${createHash('sha256').update(String(s.code || '')).digest('hex').slice(0, 12)}` : '')).filter(Boolean);
  if (sc.length) L.push(`- Script code: ${sc.join('; ')} (the text: show --json)`);
  // (SPEC 35: the session's inputs as the job began, and the real sources' presses during it, counted: a job before has none)
  const PR = r.result && r.result.presses;
  if (R.inputs || PR) L.push(`- Inputs: ${R.inputs ? clean(String(R.inputs.line || '')) : 'not read (no headset session)'}${PR ? `; real presses ${(PR.select || 0) + (PR.squeeze || 0)} (select ${cell(PR.select)}, squeeze ${cell(PR.squeeze)})` : ''}`);
  if (R.settings) L.push(`- Settings before the job: ${Object.entries(R.settings).map(([k, v]) => k + ' ' + cell(v)).join(', ')}`);
  // (a relay before v233 keeps no view in the result: the last step that recorded one)
  const vl = viewLine((r.result && r.result.view) || (((r.result && r.result.steps) || []).map(s => s.out && (s.out.view || (s.out.seg && s.out.seg.view))).filter(Boolean).pop()));
  if (vl) L.push('- ' + vl);
  if (r.progress && r.state === 'running') L.push(`- Now: step ${r.progress.step + 1} of ${r.progress.of} (${r.progress.note})`);
  if (r.lost) L.push(`- Lost ${r.progress ? `at step ${r.progress.step + 1} of ${r.progress.of} (${r.progress.note})` : 'before its first step'}: the page dropped it, no step failed. Send it again if it is still wanted.`);
  const steps = (r.result && r.result.steps) || [];
  if (steps.length) {
    L.push('', table(['#', 'cmd', 'ok', 's', 'figures', 'error'], steps.map(s => [s.i + 1, s.cmd + (s.label ? ' (' + s.label + ')' : ''), s.ok ? 'yes' : 'NO', secs(s.t0, s.t1), figures(s), s.err || ''])));
    const segs = [];
    for (const s of steps) {
      if (s.cmd === 'measure' && s.out && s.out.n !== undefined) segs.push([`${s.i + 1} measure${s.out.key ? ' ' + s.out.key : ''}`, s.out]);
      if (s.cmd === 'rays' && s.out && s.out.seg) segs.push([`${s.i + 1} rays`, s.out.seg]);
      if (s.cmd === 'edit' && s.out && s.out.seg) segs.push([`${s.i + 1} ${s.out.seg.key || 'edit'}`, s.out.seg]);
      if (s.cmd === 'probe' && s.out && s.out.frame && s.out.pick) segs.push([`${s.i + 1} probe picks`, Object.assign({ story: s.out.story }, s.out.frame)]);
    }
    // (flags: as is; the headset moved more than 2 cm or 2 degrees from where it was placed; occlusion on or the automatic
    // quality on as it was measured, v234: not comparable with the plans' figures)
    const moved = g => !!(g.view && g.view.moved && (g.view.moved.m > MOVED.m || g.view.moved.deg > MOVED.deg));
    const occl = g => !!((g.occl && g.occl !== 'off') || g.auto === true);
    for (const sg of segs) { const g = sg[1], f = []; if (g.view && !g.view.applied) f.push('AS IS'); if (moved(g)) f.push('MOVED'); if (occl(g)) f.push('NOT COMPARABLE'); if (f.length) sg[0] += ' ' + f.join(' '); }
    const bare = l => l.replace(/( AS IS| MOVED| NOT COMPARABLE)+$/, '');
    if (segs.length) L.push('', '## Measured', '', table(SEGCOLS, segs.map(([l, g]) => segRow(l, g))));
    const cr = crowdMd(r);   // (v296, SPEC 33.5)
    if (cr) L.push('', cr);
    const asis = segs.filter(([, g]) => g.view && !g.view.applied);
    if (asis.length) L.push('', `Measured as is (no fixed view: what was in sight depended on how the headset lay): ${asis.map(([l]) => bare(l)).join(', ')}.`);
    const mv = segs.filter(([, g]) => moved(g));
    if (mv.length) L.push('', `The headset moved while measuring (more than ${MOVED.m * 100} cm or ${MOVED.deg} degrees from where it was placed; the view was not the same throughout): ${mv.map(([l, g]) => `${bare(l)} (${Math.round(g.view.moved.m * 1000) / 10} cm, ${g.view.moved.deg} degrees)`).join(', ')}.`);
    const oc = segs.filter(([, g]) => occl(g));
    if (oc.length) L.push('', `Not comparable with the figures measured with occlusion off and the automatic quality off: ${oc.map(([l, g]) => `${bare(l)} (occlusion ${cell(g.occl)}, automatic quality ${g.auto ? 'on' : 'off'})`).join(', ')}.`);
    const picks = steps.filter(s => s.cmd === 'probe' && s.out && s.out.pick);
    if (picks.length) L.push('', '## Picking', '', table(['step', 'story', 'frames', 'pick ms a frame', 'picks a frame', 'slowest pick ms'], picks.map(s => [s.i + 1, s.out.story, s.out.frames, s.out.pick.msFrame, s.out.pick.perFrame, s.out.pick.worst])));
    const errs = [];
    for (const s of steps) for (const e of ((s.out && (s.out.errlist || (s.out.seg && s.out.seg.errlist))) || [])) errs.push(`- step ${s.i + 1}: ${e.lvl} x${e.n}: ${e.msg}`);
    if (errs.length) L.push('', '## Errors and warnings', '', ...errs);
    // (the shorter loop's outs, SPEC 23 to 29: each its own section; abMd, budgetMd and replayMd read a record's first such
    // step, so each is printed once, v251)
    const once = new Set(), first = c => !once.has(c) && once.add(c);
    for (const s of steps) {
      if (!s || !s.out) continue;
      if (s.cmd === 'ab' && first('ab')) L.push('', abMd(r).md.replace(/^# /, '## ').trim());
      if (s.cmd === 'budget' && first('budget')) L.push('', budgetMd([r], null).md.replace(/^# /, '## ').trim());
      if (s.cmd === 'replay' && first('replay')) L.push('', replayMd(r).md.replace(/^# /, '## ').trim());
      if (s.cmd === 'trace') L.push('', traceMd(s.out, s.i));
      if (s.cmd === 'systrace') { L.push('', systraceMd(s.out, s.i)); const rl = sysrawLine(r, s); if (rl) L.push('', rl); }   // (SPEC 40.1)
      if (s.cmd === 'preflight' && s.out.name) L.push('', `## Preflight (step ${s.i + 1})`, '', preflightMd([s.out], Date.now()));   // (SPEC 40.3)
      if (s.cmd === 'record') L.push('', recordMd(s.out, s.i, r.id));
    }
  }
  if (r.pics && r.pics.length) L.push('', `Pictures: ${r.pics.map(p => p.n + ' (' + Math.round(p.bytes / 1024) + ' KB)').join(', ')}: node tools/bench/bench.mjs pic ${r.id}`);
  if (r.adb && r.adb.phone) L.push('', phoneMd(r.adb.phone, r.adb.notes));
  else if (r.adb) {
    const V = r.adb.vrapi;
    L.push('', '## The headset\'s own frame statistics (adb, VrApi)', '');
    if (!V) L.push(r.adb.notes || 'none');
    else {
      const A = V.all || {};
      L.push(table(['', 'fps', 'fps min', 'stale', 'cpu level', 'gpu level', 'cpu %', 'gpu %', 'temp C'], [['all', A.fps, A.fpsMin, A.stale, A.cpuLvl, A.gpuLvl, A.cpuPct != null ? Math.round(A.cpuPct * 100) : null, A.gpuPct != null ? Math.round(A.gpuPct * 100) : null, A.tempC],
        ...(V.per || []).map(p => ['step ' + (p.i + 1), p.fps, p.fpsMin, p.stale, p.cpuLvl, p.gpuLvl, p.cpuPct != null ? Math.round(p.cpuPct * 100) : null, p.gpuPct != null ? Math.round(p.gpuPct * 100) : null, p.tempC])]));
      if (r.adb.notes) L.push('', r.adb.notes);
    }
  }
  if (r.devshots && r.devshots.length) L.push('', `Device screenshots: ${r.devshots.map(p => p.n).join(', ')}: node tools/bench/bench.mjs devshot ${r.id}`);
  L.push('', '(ms between frames; missed: refreshes with no new frame; calls, tris k, lines, pts: the story\'s frame a frame, both eyes; tex, geo, prog: textures, geometries and shader programs alive at the end; js: script ms a frame.)');
  return L.join('\n') + '\n';
}

// ---- sending and waiting
const ENDED = ['done', 'failed', 'cancelled', 'expired'];
// (sec: --wait's; without it, v238, as long as the relay may keep the job: queued up to its ttl, then running up to its limit
// and the minute the relay allows past it (SPEC 4.3), so a long plan is not given up on while it still runs)
async function waitFor(id, sec, hs, rows) {
  const t0 = Date.now();
  let last = '';
  for (;;) {
    const r = await call('/api/bench/jobs/' + id);
    if (ENDED.includes(r.state)) return rows ? rowsFor(r, rows) : r;
    if (!sec) sec = (+r.ttl || 900) + (+r.limit || 300) + 90;
    const p = r.progress ? `step ${r.progress.step + 1} of ${r.progress.of} (${r.progress.note})` : r.state;
    if (p !== last) { console.error(`  ${id}: ${p}`); last = p; }
    if (Date.now() - t0 > sec * 1000) {
      if (r.state === 'queued' && r.to === 'adb' && !helping(await heads()).length) die(NOHELPER + ` (job ${id} is still queued)`, 3);
      if (r.state === 'queued' && r.to !== 'adb' && !listening(await heads(), hs).length) die(NOBODY + ` (job ${id} is still queued)`, 3);
      die(`Job ${id} is still ${r.state} after ${sec} s: node tools/bench/bench.mjs show ${id}`, 1);
    }
    await sleep(2000);
  }
}
// (SPEC 23.3, the Quest's first run: the adb helper attaches its VrApi rows a few seconds after the job ends, at its next
// 5 s round, a Quest's 3 s and a phone's 6 s after the end) a record that asked for them (adb: true, not yet the object)
// is read again every 2 s, up to 15 s, while a helper is beside the headset that ran it; then what there is, and a line
// saying how to read them later (hint: the command)
async function rowsFor(r, hint) {
  if (r.adb !== true || !r.taken || r.state !== 'done') return r;   // (a job that failed or was cancelled sends no rows)
  const near = s => helping(s).some(a => a.hs === r.hs || a.hs === 'adb');
  if (!near(await heads())) return r;
  console.error(`  ${r.id}: waiting for the adb helper's VrApi rows (up to 15 s)`);
  for (let k = 0; k < 8; k++) {
    await sleep(2000);
    const x = await call('/api/bench/jobs/' + r.id);
    if (x.adb !== true) return x;
  }
  console.error(`  ${r.id}: the adb helper's VrApi rows had not come after 15 s: ${typeof hint === 'string' ? hint.replace('<id>', r.id) : 'node tools/bench/bench.mjs show ' + r.id} may have them later.`);
  return r;
}
// (SPEC 26.3) next hands a job with no hs to whichever page or helper asks first: with more than one bench page listed a job
// needs --hs, and with two helpers listening an adb job needs --hs or --phone (exit 1, naming them)
function ambiguous(s, job) {
  if (job.hs) return '';
  // (pages listening: asked within the last minute, as a page in bench mode asks at least every 25 s; one listed but
  // silent for minutes, a headset asleep or a closed tab, takes nothing and is not counted)
  const pages = listening(s), name = h => { const R = h.report || {}, n = nameOf(s, h.hs), d = [n, R.device, R.model].filter(Boolean).map(clean); return h.hs + (d.length ? ' (' + d.join(', ') + ')' : ''); };
  if (job.to !== 'adb' && pages.length > 1) return `${pages.length} bench pages are listed (${pages.map(name).join(', ')}): say which with --hs <id> (or its helper's name).`;
  if (job.to === 'adb' && job.kind !== 'phone' && (pages.length > 1 || helping(s).length > 1)) return `${helping(s).length} adb helpers listen beside ${pages.map(name).join(', ') || 'no page yet'}: say which with --hs <id> (or its helper's name) or --phone.`;
  return '';
}
async function postJob(job, o) {
  // (the relay's own check, on the very body call() sends, before anything is asked or posted: cmd/lib.mjs refusal)
  const no = refusal(job);
  if (no) die('The relay would refuse the job: ' + no + '. Nothing was posted.');
  if ((job.steps || []).some(ROOMY) && onMain(RELAY)) die(NOMAIN);
  const s = await heads();
  if (job.to === 'adb') { if (!helping(s, '', job.kind === 'phone' ? 'phone' : '').length) die(NOHELPER + (job.kind === 'phone' ? ' (a phone\'s: adb.mjs --watch --phone)' : ''), 3); }
  else if (!listening(s, o.hs).length) die(NOBODY + (offNote(s, o.hs) || (o.hs ? ` (none with the id ${o.hs})` : '')), 3);
  const am = ambiguous(s, job);
  if (am) die(am, 1);
  if (hasScript(job) && !s.scripts) die(NOSCRIPTS, 2);
  const a = await call('/api/bench/jobs', job, { soft: true });
  if (a.status === 403 && hasScript(job)) die(NOSCRIPTS + (a.j && a.j.error ? ' (' + a.j.error + ')' : ''), 2);
  if (a.status !== 201) die('The job was refused: ' + ((a.j && a.j.error) || a.status));
  return a.j.id;
}
// (every job of a command checked as the relay checks it, in --dry and before the first is posted: one refused posts none)
function checkAll(jobs) { for (const [k, j] of jobs.entries()) { const e = refusal(j); if (e) die(`The relay would refuse ${jobs.length > 1 ? `job ${k + 1} of ${jobs.length} (${clean(j.label || '')})` : 'the job'}: ${e}. Nothing was posted.`); } }
// (the relay keeps at most QUEUED jobs waiting, and refuses more with 429: a command that posts several jobs at once counts
// them against the queue first, so it never leaves half of them queued and the rest refused, 7 December 2026)
async function queueFits(n) {
  if (n < 2) return;
  const q = await call('/api/bench/jobs?state=queued&limit=1000'), have = ((q && q.jobs) || []).length;
  if (have + n > QUEUED) die(`The relay's queue holds ${have} waiting jobs, at most ${QUEUED}: these ${n} jobs do not fit. Nothing was posted.`);
}
const hasScript = job => (job.steps || []).some(x => x && x.cmd === 'script');
// (SPEC 32: room and peer steps, never through the main site or its relay, whatever the relay says)
const ROOMY = x => x && (x.cmd === 'room' || x.cmd === 'peer' || x.cmd === 'group');
const NOMAIN = 'Never through ' + RELAY + ': room and peer steps are for the test place\'s relay only (NOTES_RELAY).';
// (SPEC 32.5) the part of a plan after a reload: sent only once the job before it is done and its headset has reloaded (its
// hello's boot, ms on the headset's clock, after that job's t1) and asks again, idle in a session of the job's need. Queued
// behind the job instead it could be handed to the page about to reload and die with it, and its ttl would run meanwhile.
// { hs } to send it to, or { why } not
const needFits = (xr, need) => (need === 'xr' ? xr === 'ar' || xr === 'vr' : need === 'ar' || need === 'vr' ? xr === need : true);
async function heldBack(prevId, need, sec) {
  const r = await waitFor(prevId, WAIT, O.hs, false);
  if (r.state !== 'done') return { why: `the job before it (${prevId}) ended ${r.state}${r.why ? ' (' + clean(r.why).slice(0, 160) + ')' : ''}` };
  const hs = r.hs, t1 = +(r.result && r.result.t1) || 0;
  if (!t1) return { why: `the job before it (${prevId}) has no end time in its result` };
  console.error(`  held until ${hs} has reloaded and asks again (up to ${sec} s)`);
  const t0 = Date.now();
  let last = '';
  while (Date.now() - t0 < sec * 1000) {
    const h = ((await heads()).headsets || []).find(x => x.hs === hs), R = (h && h.report) || {};
    const say = !h ? 'not listed' : `${h.phase || '-'}${h.why ? ' (' + clean(h.why).slice(0, 80) + ')' : ''}, ${h.xr || 'page'}${+R.boot > t1 ? ', reloaded' : ''}`;
    if (say !== last) { console.error(`  ${hs}: ${say}`); last = say; }
    // (v364, SPEC 44.4: a job that needs no session, any or page, goes to a page waiting for the headset view too)
    if (h && h.ago <= 30 && +R.boot > t1 && (h.phase === 'idle' || ((need === 'any' || need === 'page') && h.phase === 'enter')) && !h.job && needFits(h.xr, need)) return { hs };
    await sleep(2000);
  }
  return { why: `${hs} had not reloaded and asked again, idle in ${need}, ${sec} s after the job before it (${prevId}) ended (last: ${last || 'nothing heard'})` };
}
// a plan's script step may name a file ("file": beside the plan, or absolute): read into its code here
// (v240) the package fingerprints a job expects the site to serve for the stories it opens: the local packages/index.json's
// (this checkout's), so a job sent right after a push waits on the page for the deploy and never measures the old files;
// --fp key=prefix[,key=prefix] adds or overrides; --any-fp sends none
function expectOf(steps) {
  if (O['any-fp']) return undefined;
  const out = {}, opens = new Set((steps || []).filter(s => s && s.cmd === 'open' && typeof s.story === 'string').map(s => s.story));
  let idx = null;
  try { idx = JSON.parse(readFileSync(join(ROOT, 'packages', 'index.json'), 'utf8')); } catch (e) { /* not in the repository: none */ }
  for (const p of (idx && Array.isArray(idx.packages) ? idx.packages : [])) if (p && opens.has(p.key) && /^[0-9a-f]{16}$/.test(p.fp || '')) out[p.key] = p.fp;
  // (v246: a job that opens the studio, a scene or the page itself, expects the studio's build this checkout's version.json
  // names (tools/release.mjs from its STUDIO_BUILD stamp): the page waits for the deploy and then runs only that file)
  if ((steps || []).some(s => s && s.cmd === 'open' && (s.scene || s.story === 'studio'))) {
    let v = null;
    try { v = JSON.parse(readFileSync(join(ROOT, 'version.json'), 'utf8')); } catch (e) { /* none */ }
    const b = v && v.stories && v.stories.studio && v.stories.studio.build;
    if (/^[0-9a-f]{16}$/.test(b || '')) out.studio = b;
  }
  for (const kv of (O.fp || '').split(',').filter(Boolean)) {
    const m = /^([a-z][a-z0-9-]{0,31})=([0-9a-f]{4,16})$/.exec(kv.trim());
    if (!m) die('Usage: --fp <story>=<fingerprint, 4 to 16 hex digits>[,<story>=<fingerprint>]');
    out[m[1]] = m[2];
  }
  return Object.keys(out).length ? out : undefined;
}
// (v246) a job that expects files waits up to 120 s on the page for each open that expects one (bench.js T.expect): its
// limit leaves room for those waits
function roomFor(job, ex) {
  if (!ex) return;
  const n = (job.steps || []).filter(s => s && s.cmd === 'open' && ((s.story && ex[s.story]) || ((s.scene || s.story === 'studio') && ex.studio))).length;
  if (n) job.limit = Math.min(3600, (+job.limit || 300) + 130 * n);
}
// ---- the whole-story run (SPEC 20, 30 November 2026): one job a story, played from its first second and measured in 5 s slices by
// whole-step.js, and its results read back as one table (the owner's Quest 3, 30 November 2026: the every-story plan's
// one stretch a chapter missed three slow stories that this run found)
const WHOLE = 'whole story: ';
// (all: the index's order (each story.json's order), then the rest of the Experiments set, as the index lists them)
function wholeKeys(keys) {
  let idx = null;
  try { idx = JSON.parse(readFileSync(join(ROOT, 'packages', 'index.json'), 'utf8')); } catch (e) { die('No packages/index.json: node tools/packages/scan.mjs'); }
  const order = Array.isArray(idx.order) ? idx.order : [];
  const pk = (idx.packages || []).filter(p => p && p.key), known = new Set(pk.map(p => p.key));
  if (keys.length === 1 && keys[0] === 'all') return [...order.filter(k => known.has(k)), ...pk.filter(p => p.list === 'experiments' && !order.includes(p.key)).map(p => p.key)];
  for (const k of keys) if (!known.has(k)) die('No such story: ' + k + ' (packages/index.json has ' + [...known].join(', ') + ')');
  return keys;
}
// (--pics n, SPEC 44.5: one picture in the middle of each of n chapters spread over the story, at most 19 with the last pic step)
function wholeJob(key, cap, pics = 0) {
  const code = readFileSync(join(HERE, 'whole-step.js'), 'utf8') + '\nreturn wholeStep(api, args);\n';
  const steps = [{ cmd: 'open', story: key }, { cmd: 'seek', t: 0, play: true }, { cmd: 'script', code, args: pics ? { cap, pics } : { cap }, limit: cap + 100 + 10 * pics }, { cmd: 'pic', w: 640, soft: true }];
  const job = { v: 1, label: (WHOLE + key).slice(0, 80), need: O.need || 'xr', limit: Math.min(3600, cap + 900), ttl: 6 * 3600, adb: true, steps };
  const w = withOf(job.need, steps);
  if (w) job.with = w;
  if (O.hs) job.hs = O.hs;
  if (O.view) job.view = O.view;
  const ex = expectOf(steps);
  if (ex) { job.expect = ex; roomFor(job, ex); }
  return job;
}
// a record (an id at the relay, or a file show --json wrote) and the script step's out in it
async function wholeRec(ref) {
  let r;
  if (existsSync(ref)) { try { r = JSON.parse(readFileSync(ref, 'utf8')); } catch (e) { die(ref + ' is not JSON: ' + e.message); } }
  else r = await call('/api/bench/jobs/' + encodeURIComponent(ref));
  const st = ((r.result && r.result.steps) || []).find(s => s && s.cmd === 'script' && s.out && Array.isArray(s.out.chapters));
  return { r, w: st ? st.out : null, err: st ? '' : (((r.result && r.result.steps) || []).map(s => s.err).filter(Boolean).join('; ') || r.why || '') };
}
// the headset's own GPU busy (adb VrApi rows, the headset's clock) between two of its times, as a percentage
function gpuOf(r, a, b) {
  const V = r.adb && r.adb.vrapi;
  if (!V || !Array.isArray(V.rows) || !Array.isArray(V.cols)) return null;
  const it = V.cols.indexOf('t'), ig = V.cols.indexOf('gpuPct'), rows = V.rows.filter(x => x[it] >= a && x[it] <= b && x[ig] != null);
  return rows.length ? Math.round(rows.reduce((s, x) => s + x[ig], 0) / rows.length * 100) : null;
}
const perSec = (miss, sec) => (sec ? Math.round(miss / sec * 100) / 100 : null);
const weakest = w => [...w.chapters].sort((a, b) => perSec(b.miss, b.sec) - perSec(a.miss, a.sec) || (b.mean || 0) - (a.mean || 0))[0];
function wholeRow(ref, x) {
  const { r, w } = x;
  if (!w) return [r.label ? r.label.replace(WHOLE, '') : ref, r.id || ref, '-', '-', '-', r.state + (x.err ? ': ' + x.err : ''), '-', '-', '-', '-', '-', '-', '-', threeOf(r)];
  const C = w.chapters, n = C.reduce((s, c) => s + c.n, 0), sec = C.reduce((s, c) => s + c.sec, 0), gap = C.reduce((s, c) => s + (c.gap || 0), 0);
  const miss = C.reduce((s, c) => s + c.miss, 0), mean = n ? C.reduce((s, c) => s + (c.mean || 0) * c.n, 0) / n : null, wk = weakest(w);
  // (the whole script step's GPU busy from the helper's per-step summary when the run kept no headset times: the scratch runs of 30 November 2026)
  const si = ((r.result && r.result.steps) || []).findIndex(s => s && s.out === w), ps = ((r.adb && r.adb.vrapi && r.adb.vrapi.per) || []).find(p => p.i === si);
  const g = (C.length && C[0].w0 ? gpuOf(r, Math.min(...C.map(c => c.w0)), Math.max(...C.map(c => c.w1))) : null) ?? (ps && ps.gpuPct != null ? Math.round(ps.gpuPct * 100) : null), gw = wk && wk.w0 ? gpuOf(r, wk.w0, wk.w1) : null;
  return [w.story, r.id || ref, w.ran, sec + (gap ? ' (' + Math.round(gap) + ' between)' : ''), C.length, w.why, mean != null ? mean.toFixed(2) : null, perSec(miss, sec), Math.round(Math.max(0, ...C.map(c => c.max))), g,
    wk ? `chapter ${wk.ch + 1} (${Math.round(wk.from)} s on): ${wk.mean} ms, ${perSec(wk.miss, wk.sec)} missed/s` + (gw != null ? `, GPU ${gw} %` : '') : '-',
    wk && wk.worst ? `t ${Math.round(wk.worst.t)} s: ${(+wk.worst.mean).toFixed(2)} ms, ${wk.worst.miss} missed` : '-',
    C.some(c => c.h25 !== undefined) ? C.reduce((s, c) => s + (c.h25 || 0), 0) : '-', threeOf(r)];
}
// (SPEC 44.1: the three.js a job ran, as its report at the start said, with three-compat.js's repairs; '-' before v364)
const threeOf = r => { const t = r && r.result && r.result.report && r.result.report.three; return t && t.rev ? 'r' + clean(String(t.rev)).slice(0, 8) + (t.repairs != null ? ` (${cell(t.repairs)})` : '') : '-'; };
// (26 December 2026: v407 read 6 to 10 % slower where the GPU was full, and was not: the app's automatic quality had drawn the older session at 0.9)
function unlike(b, a) {
  const R = r => (r && r.result && r.result.report) || {}, B = R(b), A = R(a), L = [];
  if (B.eyeW && A.eyeW && (B.eyeW !== A.eyeW || B.eyeH !== A.eyeH)) L.push(`an eye was drawn at ${B.eyeW} x ${B.eyeH} before and ${A.eyeW} x ${A.eyeH} after (${(k => (k > 0 ? '+' : '') + k)(Math.round((A.eyeW * A.eyeH) / (B.eyeW * B.eyeH) * 100 - 100))} % pixels; the app draws a session at 0.9 after a long heavy one)`);
  if (B.xr && A.xr && B.xr !== A.xr) L.push(`the session was ${B.xr.toUpperCase()} before and ${A.xr.toUpperCase()} after`);
  return L;
}
async function wholeRead(refs, against) {
  const xs = [];
  for (const ref of refs) xs.push([ref, await wholeRec(ref)]);
  const L = ['# Whole-story runs', '', table(['story', 'job', 'played s', 'measured s', 'chapters', 'ended', 'mean ms', 'missed/s', 'longest ms', 'GPU %', 'weakest chapter', 'its worst 5 s', 'over 25 ms', 'three'], xs.map(([ref, x]) => wholeRow(ref, x)))];
  if (against.length) {
    const old = {};
    for (const ref of against) { const y = await wholeRec(ref); if (y.w) old[y.w.story] = [ref, y]; }
    for (const [, x] of xs) {
      if (!x.w) continue;
      const o = old[x.w.story];
      L.push('', `## ${x.w.story}: ${o ? (o[1].r.id || o[0]) + ' (before) and ' : ''}${x.r.id || 'this file'} (after)`, '');
      if (!o) { L.push('No earlier run of this story among --against.'); continue; }
      const un = unlike(o[1].r, x.r); if (un.length) L.push(`**Not like for like**: ${un.join('; ')}. Where the GPU is full the two cannot be compared.`, '');
      const B = {}; for (const c of o[1].w.chapters) B[c.ch] = c;
      const A = {}; for (const c of x.w.chapters) A[c.ch] = c;
      const chs = [...new Set([...Object.keys(B), ...Object.keys(A)])].map(Number).sort((a, b) => a - b);
      L.push(table(['chapter', 's before', 'mean before', 'missed/s before', 's after', 'mean after', 'missed/s after', 'mean change ms'], chs.map(k => {
        const b = B[k], a = A[k];
        return [k + 1, b && b.sec, b && b.mean, b && perSec(b.miss, b.sec), a && a.sec, a && a.mean, a && perSec(a.miss, a.sec), a && b && a.mean != null && b.mean != null ? (a.mean - b.mean > 0 ? '+' : '') + (a.mean - b.mean).toFixed(2) : null];
      })));
    }
  }
  L.push('', '(measured s: 5 s slices; between: story seconds no slice measured, as each measure first settles; played s: the script\'s own seconds. mean: ms between frames; missed/s: refreshes with no new frame a second; GPU %: the headset\'s own GPU busy (adb VrApi), when the helper attached its rows. weakest: the most missed frames a second. Chapters counted from 1. A story with no narration opens explore mode by itself after about 12 s: ended "mode explore" early. over 25 ms: hitches, the frames longer than 25 ms in the whole run; three: the three.js the job ran and three-compat.js\'s repairs.)');
  return L.join('\n') + '\n';
}
async function wholeCmd() {
  if (O.read) {
    let refs = pos.slice();
    if (O.label) {
      const j = await call('/api/bench/jobs?state=done&limit=1000'), seen = new Set();
      for (const s of j.jobs) { const k = String(s.label || ''); if (k.startsWith(O.label) && !seen.has(k)) { seen.add(k); refs.push(s.id); } }   // (newest first: the newest of each label)
    }
    if (!refs.length) die('Usage: node tools/bench/bench.mjs whole --read <id|file.json ...> | --label "whole story" [--against <id|file.json>[,...]]');
    console.log(await wholeRead(refs, (O.against || '').split(/[,\s]+/).filter(Boolean)));
    return 0;
  }
  if (!pos.length) die(USAGE);
  const cap = O.cap !== undefined ? +O.cap : 1500;
  if (!(cap >= 10 && cap <= 2600)) die('Usage: --cap 10 to 2600 seconds');
  const pics = O.pics !== undefined ? +O.pics : 0;
  if (!(Number.isInteger(pics) && pics >= 0 && pics <= 19)) die('Usage: --pics 0 to 19 (the job\'s last picture makes 20)');
  const jobs = wholeKeys(pos).map(k => wholeJob(k, cap, pics));
  checkAll(jobs);
  if (O.dry) { process.stdout.write(threeDry()); console.log(jobs.map(j => `${j.label}: ${j.steps.map(s => s.cmd).join(', ')}; cap ${cap} s, limit ${j.limit} s, need ${j.need}, borrows ${j.with ? Object.entries(j.with).map(([k, v]) => k + '=' + v).join(',') : 'nothing'}${j.expect ? ', expects ' + Object.entries(j.expect).map(([k, v]) => k + ' ' + String(v).slice(0, 8)).join(', ') : ''}`).join('\n')); return 0; }
  await queueFits(jobs.length + (O.three !== undefined ? 1 : 0));
  await threeFirst(O.need || 'xr');
  await sayOverlay();
  const ids = [];
  for (const j of jobs) { const id = await postJob(j, O); ids.push(id); console.error(`Job ${id} queued: ${j.label}`); }
  if (O['no-wait']) { console.log(ids.join('\n')); return 0; }
  let code = 0;
  for (const id of ids) { const r = await waitFor(id, WAIT, O.hs, 'node tools/bench/bench.mjs whole --read ' + ids.join(' ')); if (r.state !== 'done') code = 1; }
  console.log(await wholeRead(ids, (O.against || '').split(/[,\s]+/).filter(Boolean)));
  return code;
}

function finish(r, o) {
  if (o.md) { writeFileSync(o.md, showMd(r)); console.error('Written ' + o.md); }
  if (o.json) console.log(JSON.stringify(r, null, 1)); else console.log(showMd(r));
  return r.state === 'done' ? 0 : 1;
}
// (SPEC 27.3) --trace: the page job's first measured step (measure, rays with measure, ab); the trace job is posted once
// the page job's progress has reached the step before it, for the helper beside the page that took it, so the helper's
// short wait (at most 60 s) starts close to the stretch. The trace's own seconds: that step's, at most 30
const TRACED = s => !!s && (s.cmd === 'measure' || (s.cmd === 'rays' && s.measure) || s.cmd === 'ab');
// (the Quest's first run: a trace job posted as the page reached the step before took 11 s to be taken by a helper busy
// with something else, and a 10 s step was over by then. So the traced step gets a wait of its own before it, GATE
// seconds, and the trace job is posted as the page begins that wait: the helper has the whole wait to take the job and
// connect before the stretch starts. The wait moves the stretch on by GATE seconds of story time, which is fine for a
// traced stretch: it is never compared with an untraced one (SPEC 27.1))
const GATE = 25, GATED = 'trace gate';
// (SPEC 38.1, the system trace's first run, 9 December 2026: a wait right before the measure let the story play on 25 s, so a
// stretch two seconds into a chapter was measured 27 s in, and the stall it was after never came. For --systrace the wait goes
// before the steps that lead into the measure (LEAD: open, seek, explore, play, pause, set, view, ctl, wait), so the story reaches
// the measured stretch as it would untraced; the helper, armed in the wait, waits for the step as long as its job allows.
// --trace keeps its wait right before the step, SPEC 27.3)
const LEAD = new Set(['open', 'seek', 'explore', 'play', 'pause', 'set', 'view', 'ctl', 'wait']);
// the steps with the wait put before the first traced step, or before the steps leading into it (lead); a copy, or the same
// steps when there is none
function traceGate(steps, lead = false) {
  const i = (steps || []).findIndex(TRACED);
  if (i < 0) return steps;
  let g = i;
  if (lead) while (g > 0 && steps[g - 1] && LEAD.has(steps[g - 1].cmd) && steps[g - 1].label !== GATED) g--;
  return [...steps.slice(0, g), { cmd: 'wait', sec: GATE, label: GATED }, ...steps.slice(g)];
}
// (SPEC 38.3: --systrace the same way, a systrace step for the adb helper instead of a trace)
async function postTrace(id, steps, cmd = 'trace') {
  const i = steps.findIndex(TRACED), st = steps[i], flag = '--' + cmd, Job = cmd === 'systrace' ? 'System trace job' : 'Trace job';
  if (i < 0) die(flag + ': the job has no measure, measured rays or ab step to trace');
  const g = steps.findIndex((s, k) => k < i && s && s.cmd === 'wait' && s.label === GATED);
  for (;;) {
    const r = await call('/api/bench/jobs/' + id);
    if (ENDED.includes(r.state)) {
      // (the first run's t0ea: 'ended before its step 6' for a job that ran 93.5 s: the relay never heard its progress reach the
      // gate. Said as it was: the step the trace job waited for, both counts, and the last progress the relay had)
      const k = g >= 0 ? g : i - 1, p = r.progress && Number.isInteger(r.progress.step) ? r.progress.step : -1;
      console.error(`${flag}: job ${id} ended (${r.state}) before the relay heard it ${k < 0 ? 'begin' : `reach step ${k + 1} (step=${k}${g >= 0 ? `, the wait put before step ${i + 1}` : ''})`}` +
        `${p >= 0 ? `; the last progress the relay had from it: step ${p + 1}` : '; the relay had no progress from it'}: no trace`);
      return '';
    }
    // (gated: as the page begins the wait; else, as before, once it reached the step before)
    if (r.state === 'running' && (i === 0 || (r.progress && r.progress.step >= (g >= 0 ? g : i - 1)))) {
      const s = await heads(), t = { v: 1, to: 'adb', label: (cmd + ' of ' + id).slice(0, 80), steps: [{ cmd, sec: Math.min(30, Math.max(1, Math.round(+st.sec || 10))), job: id, step: i }] };
      if (helping(s, r.hs).length) t.hs = r.hs; else if (O.phone && cmd === 'trace') t.kind = 'phone'; else if (O.hs) t.hs = O.hs;
      const tid = await postJob(t, Object.assign({}, O, { hs: t.hs }));
      console.error(`${Job} ${tid} queued (step ${i + 1} of job ${id}, step=${i}${g === i - 1 ? `, which the page begins in ${GATE} s at most` : g >= 0 ? `, which the page begins after a ${GATE} s wait and the ${i - g - 1} step${i - g - 1 === 1 ? '' : 's'} leading into it` : ''}).`);
      // (said when the helper takes it, or that it did not before the stretch began)
      const t0 = Date.now();
      for (;;) {
        await sleep(1000);
        const x = await call('/api/bench/jobs/' + tid), p = await call('/api/bench/jobs/' + id);
        if (ENDED.includes(x.state) && x.state !== 'done') { console.error(`${Job} ${tid} ${x.state}${x.why && x.why !== x.state ? ' (' + clean(x.why) + ')' : ''} ${Math.round((Date.now() - t0) / 1000)} s after it was posted: no trace.`); break; }
        if (x.state === 'running' || x.state === 'done') { console.error(`${Job} ${tid} taken ${Math.round((Date.now() - t0) / 1000)} s after it was posted${p.progress && p.progress.step >= i ? ' (the step had begun: the trace may start late)' : ', before the step began'}.`); break; }
        if (ENDED.includes(p.state) || (p.progress && p.progress.step >= i)) { console.error(`${Job} ${tid} was not taken before step ${i + 1} began (is the adb helper busy?): the trace will start late or fail.`); break; }
      }
      return tid;
    }
    await sleep(500);
  }
}
// (plan row OL, 16 December 2026; SPEC 45) --sleep <sec> on run: the adb helper beside the headset lets it sleep as if taken off
// for sec seconds from the page job's first occlsleep probe step, then wakes it. Posted once the page job runs, so it goes to
// the helper of the headset that took it; the helper waits for the step itself (waitForStep), 5 s into it
const SLEPT = s => !!s && s.cmd === 'probe' && s.name === 'occlsleep';
async function postSleep(id, steps, sec) {
  const i = steps.findIndex(SLEPT);
  if (i < 0) die('--sleep: the job has no occlsleep probe step');
  for (;;) {
    const r = await call('/api/bench/jobs/' + id);
    if (ENDED.includes(r.state)) { console.error(`--sleep: job ${id} ended (${r.state}) before it ran: no sleep`); return ''; }
    if (r.state === 'running') {
      const s = await heads(), t = { v: 1, to: 'adb', label: ('sleep ' + sec + ' s in job ' + id).slice(0, 80), limit: Math.min(3600, sec + 600), steps: [{ cmd: 'sleep', sec, job: id, step: i, after: 5 }] };
      if (helping(s, r.hs).length) t.hs = r.hs; else if (O.hs) t.hs = O.hs;
      const tid = await postJob(t, Object.assign({}, O, { hs: t.hs }));
      console.error(`Sleep job ${tid} queued (${sec} s from step ${i + 1} of job ${id}, step=${i}${t.hs ? ', for ' + t.hs + '\'s helper' : ''}).`);
      return tid;
    }
    await sleep(1000);
  }
}
async function sayOverlay() { const l = await overlayLine(); if (l) console.error(l); }
// a page job posted, waited for and shown (ab, budget, replay): fair settings, expect, the options every job takes
function pageJob(job, steps) {
  if (O.hs) job.hs = O.hs;
  if (O.view) job.view = O.view;
  if (O.need) job.need = O.need;
  const w = withOf(O.need, steps);
  if (w) job.with = w;
  const ex = expectOf(steps);
  if (ex) { job.expect = ex; roomFor(job, ex); }
  return job;
}

// ---- (L4, SPEC 37) several headsets in one bench room: a plan with a group posted as one job a headset, waited for together
const GID = /^g\d{8}-\d{6}-[a-z0-9]{4}$/;
async function groupRead(gid) {
  const view = await call('/api/bench/groups/' + gid), recs = [];
  for (const m of view.members || []) recs.push(await call('/api/bench/jobs/' + m.id));
  return { view, recs };
}
async function runGroup(plan, f) {
  if (!plan.group) die(`--hs takes a list only for a plan with a group (run together); ${f} has none`);
  if (!O.group) die(`Usage: node tools/bench/bench.mjs run ${pos[0]} --hs a,b[,c,d]: two to four headsets (ids or their helpers' names), the first the one that acts`);
  if (O.trace || O.systrace || O.view) die('Usage: run together takes no --trace, --systrace or --view (each member is seen as is)');
  delete plan.page;
  scriptSteps(plan.steps, dirname(resolve(f)));
  const g = groupBody(plan, O.group);
  if (g.error) die(g.error);
  const no = groupRefusal(g.body);
  if (no) die('The relay would refuse the group: ' + no + '. Nothing was posted.');
  if (onMain(RELAY)) die(NOMAIN);
  if (O.dry) {
    console.log(g.body.members.map((m, k) => `${m.name || m.job.hs} (${m.job.hs}, ${m.role === 'act' ? 'acts' : 'sees'}): ${m.job.steps.length} steps, limit ${m.job.limit || 300} s\n  steps: ${m.job.steps.map(s => s.cmd + (s.do ? ' ' + s.do : '') + (s.name ? ' ' + s.name : '')).join(', ')}`).join('\n'));
    console.error('The group passes the relay\'s own check (relay/bench.mjs parseGroup).');
    return 0;
  }
  const s = await heads(), deaf = O.group.filter(h => !listening(s, h.id).length);
  if (deaf.length) die(NOBODY + ` (not listening: ${deaf.map(h => h.name || h.id).join(', ')})` + deaf.map(h => offNote(s, h.id)).join(''), 3);
  if (g.body.members.some(m => hasScript(m.job)) && !s.scripts) die(NOSCRIPTS, 2);
  // (L4's fix, SPEC 37.8: a studio pick names one of the relay's own scenes; one its listing lacks is said before posting)
  const pw = pickScenes(plan), pn = pw.length ? sceneNote(pw, await call('/api/scenes', undefined, { soft: true })) : '';
  if (pn) console.error(pn);
  await queueFits(g.body.members.length);
  const a = await call('/api/bench/groups', g.body, { soft: true });
  if (a.status !== 201) die('The group was refused: ' + ((a.j && a.j.error) || a.status));
  const gid = a.j.group;
  console.error(`Group ${gid} queued: ${a.j.ids.map((id, k) => `${O.group[k].name || O.group[k].id} ${id}`).join(', ')}`);
  if (O['no-wait']) { console.log(gid); return 0; }
  // (waited for together: each member's step and each sync point said as it changes)
  const t0 = Date.now(), lim = WAIT || Math.max(...g.body.members.map(m => (+m.job.ttl || 900) + (+m.job.limit || 300))) + 90, said = new Map();
  for (;;) {
    const v = await call('/api/bench/groups/' + gid);
    for (const m of v.members || []) { const line = `${m.name || m.hs}: ${ENDED.includes(m.state) ? m.state + (m.why && m.why !== m.state ? ' (' + clean(m.why).slice(0, 120) + ')' : '') : m.step >= 0 ? 'step ' + (m.step + 1) + ' of ' + m.of : m.state}`; if (said.get(m.id) !== line) { said.set(m.id, line); console.error('  ' + line); } }
    for (const y of v.syncs || []) { const line = `sync ${y.name}: ${y.state} ${y.have}/${y.of}${y.why ? ' (' + clean(y.why).slice(0, 120) + ')' : ''}`; if (said.get('s ' + y.name) !== line) { said.set('s ' + y.name, line); console.error('  ' + line); } }
    if ((v.members || []).every(m => ENDED.includes(m.state))) break;
    if (Date.now() - t0 > lim * 1000) die(`Group ${gid} is still running after ${lim} s: node tools/bench/bench.mjs show ${gid}`, 1);
    await sleep(2000);
  }
  const { view, recs } = await groupRead(gid), md = groupMd(view, recs);
  if (O.md) { writeFileSync(O.md, md); console.error('Written ' + O.md); }
  console.log(md);
  return recs.every(r => r.state === 'done') ? 0 : 1;
}

// ---- SPEC 40: the helper's output at the relay
// (40.3) fleet preflight from the cloud: one adb job a headset (--hs <name or id>, or all: every Quest's helper listening beside a
// page), read only, or with fix=true the same fixes as fleet preflight --fix (the volume read only); refused for a headset whose
// page runs a job, since a fix mid-measurement changes what it measures. Waits, then prints the rows as preflight does: exit 0
// every headset ready, 5 problems left, 1 a job failed or a headset was refused
async function preflightSend() {
  if (O.to !== 'adb') die('Usage: node tools/bench/bench.mjs send preflight [fix=true] --to adb --hs <name|id|all> (the adb helper\'s step)');
  if (O.phone) die('Usage: preflight is the Quest\'s helper\'s only (no --phone)');
  const step = { cmd: 'preflight' };
  for (const kv of pos.slice(1)) {
    const i = kv.indexOf('=');
    if (i < 1 || kv.slice(0, i) !== 'fix') die('Usage: send preflight [fix=true] --to adb --hs <name|id|all> (fix is its only key)');
    step.fix = parseVal(kv.slice(i + 1));
    if (typeof step.fix !== 'boolean') die('Usage: fix=true or fix=false');
  }
  const s = await heads(), pages = s.headsets || [];
  const quest = helping(s, '', 'quest').filter(a => /^[a-z0-9]{8}$/.test(a.hs));
  let want = O.hsAll ? [...new Set(quest.map(a => a.hs))] : O.hs ? [O.hs] : quest.length === 1 ? [quest[0].hs] : [];
  if (O.hsAll && !want.length) die('No Quest\'s adb helper is listening beside a bench page: nothing to send (node tools/bench/bench.mjs status).', 3);
  if (!want.length) die(quest.length ? `${quest.length} adb helpers listen: say which with --hs <name or id>, or --hs all.` : NOHELPER, quest.length ? 1 : 3);
  const nm = hs => nameOf(s, hs) || hs, busy = [];
  want = want.filter(hs => { const h = pages.find(x => x.hs === hs); if (h && h.job) { busy.push(`${nm(hs)}: its page runs job ${h.job}`); return false; } return true; });
  for (const b of busy) console.error(`Not sent to ${b} (a measuring job: preflight waits until it has ended; send it again then).`);
  if (!want.length) die('Nothing sent: every headset named runs a job.', 1);
  await queueFits(want.length);
  const ids = [];
  for (const hs of want) {
    // (the name the relay lists for that headset's helper goes with the step, so the row is kept under it, beside fleet preflight's,
    // also from a helper started without --name)
    const named = nameOf(s, hs), st = Object.assign({}, step, named && NAME_RE.test(named) ? { name: named } : {});
    const job = { v: 1, to: 'adb', hs, label: `preflight ${nm(hs)}${step.fix ? ' with fixes' : ''}`.slice(0, 80), steps: [st], limit: 180 };
    const id = await postJob(job, Object.assign({}, O, { hs }));
    ids.push(id);
    console.error(`Job ${id} queued: ${job.label}`);
  }
  if (O['no-wait']) { console.log(ids.join('\n')); return busy.length ? 1 : 0; }
  const recs = [];
  for (const id of ids) recs.push(await waitFor(id, WAIT, '', false));
  const rows = [], bad = [];
  for (const r of recs) {
    const st = ((r.result && r.result.steps) || [])[0];
    if (r.state === 'done' && st && st.ok && st.out && st.out.name) rows.push(st.out);
    else bad.push(`${r.id} (${clean(r.label || '')}): ${r.lost ? 'lost' : r.state}${(st && st.err) || r.why ? ' (' + clean(String((st && st.err) || r.why)).slice(0, 200) + ')' : ''}`);
  }
  if (O.json) console.log(JSON.stringify({ rows, failed: bad, busy }, null, 1));
  else {
    if (rows.length) console.log(preflightMd(rows, Date.now()));
    for (const b of bad) console.log('Failed: ' + b);
    const unsent = rows.filter(x => !x.sent).map(x => clean(x.name));
    if (unsent.length) console.log(`Not kept at the relay (the helper said why): ${unsent.join(', ')}.`);
  }
  return bad.length || busy.length ? 1 : rows.some(x => (x.problems || []).length) ? 5 : 0;
}
// (40.2) the relay's last preflight row of each headset, from fleet preflight or the cloud's step: exit 0 every one ready, 5
// problems, 3 none kept
async function preflightCmd() {
  const r = await call('/api/bench/preflight', undefined, { soft: true });
  if (r.status === 404 && r.j && r.j.error === 'no such endpoint') die('This relay keeps no preflight tables yet (an older relay): ' + RELAY, 2);
  if (r.status !== 200) die('The relay answered ' + r.status + (r.j && r.j.error ? ': ' + r.j.error : ''));
  const rows = (r.j && r.j.rows) || [];
  if (O.json) { console.log(JSON.stringify(r.j, null, 1)); return rows.length ? 0 : 3; }
  if (!rows.length) { console.log('No preflight table at the relay yet (each kept 14 days): on the owner\'s computer, node tools/bench/adb/adb.mjs fleet preflight; from here, node tools/bench/bench.mjs send preflight --to adb --hs all.'); return 3; }
  console.log(preflightMd(rows, +r.j.now || Date.now()));
  return rows.some(x => (x.problems || []).length) ? 5 : 0;
}
// (40.1) a system trace's raw text and the names behind its labels, fetched and unpacked into --out (never into the repository:
// every process and thread is named in them). The job's id is the relay's shape, checked before anything is asked, and the
// files are named from it alone, never from the relay's answer; each unpacks to at most the relay's own limits (gunzipTo),
// counted as it comes: past them it stops and the part written is deleted
const JOB_ID = /^\d{8}-\d{6}-[a-z0-9]{4}$/;
async function sysrawCmd(id) {
  if (!O.out) die('Usage: node tools/bench/bench.mjs systrace-raw <job id> [--step <i>] --out <folder> (the raw text names every process and thread: a folder of your own, never the repository)');
  if (!JOB_ID.test(id)) die('Usage: systrace-raw <job id>: a bench job\'s id, as jobs and show list it (20261209-101500-ab3x)');
  if (O.step !== undefined && !/^\d{1,3}$/.test(O.step)) die('Usage: --step <the systrace step\'s index, counting from 0>');
  const r = await call('/api/bench/jobs/' + id), have = Array.isArray(r.sysraw) ? r.sysraw : [];
  if (r.id !== id) die(`The relay answered for job ${clean(String(r.id)).slice(0, 40)}, not ${id}: nothing fetched.`);
  const sys = (r.steps || []).map((x, i) => (x && x.cmd === 'systrace' ? i : -1)).filter(i => i >= 0);
  const steps = O.step !== undefined ? [+O.step] : sys;
  if (!sys.length) die(`Job ${r.id} has no systrace step.`);
  if (O.step !== undefined && !sys.includes(+O.step)) die(`Job ${r.id}'s step ${O.step} is no systrace step (its systrace steps: ${sys.join(', ')}, counting from 0).`);
  const why = i => { const st = ((r.result && r.result.steps) || []).find(x => x.i === i), o = st && st.out && st.out.raw; return o && o.sent === false ? 'not sent: ' + clean(String(o.why || '?')) : o && o.sent ? 'sent, no longer kept (7 days, the oldest first past the total)' : r.state === 'running' || r.state === 'queued' ? 'the job is still ' + r.state : st ? (st.ok ? 'none sent (a helper before SPEC 40)' : 'the step failed') : 'the step did not run'; };
  mkdirSync(O.out, { recursive: true });
  let n = 0;
  for (const i of steps) {
    const parts = ['raw', 'names'].filter(p => have.some(e => e.i === i && e.part === p));
    if (!parts.length) { console.error(`Step ${i}: no raw trace at the relay (${why(i)}).`); continue; }
    for (const part of parts) {
      const buf = await call(`/api/bench/jobs/${id}/systrace/${i}/${part}`, undefined, { raw: true });
      const f = join(O.out, `${id}-${i}.systrace${part === 'names' ? '-names' : ''}.txt`);
      const bad = await gunzipTo(buf, f, part === 'names' ? SYSNAMES_TEXT_MAX : SYSRAW_TEXT_MAX);
      if (bad) die(`Step ${i}'s ${part === 'names' ? 'names' : 'raw text'} would not unpack: ${bad}`);
      console.log(f);
      n++;
    }
  }
  if (!n) return 1;
  console.error('They name every process and thread on the headset and hold any text a program wrote into the trace: keep them on this computer, never commit or share them.');
  return 0;
}

// ---- three.js per device (SPEC 44, three.js stage 1, plan row TJ)
// (44.4) which three.js the headset loads from its next page load, switched by a job [three, reload] and waited for (up to sec
// seconds) until the reloaded page asks again, idle in a session of need's kind (any: also before the headset view); dies
// unless it then runs what its three step said it would load. { hs, rev, next, id }
async function threeRun(rev, need, sec) {
  rev = String(rev);
  if (!REVS.includes(rev)) die('Usage: three 128, 187 or default (default: as if never set)');
  if (!O.hs) die('Usage: three and --three need --hs <id>: the headset whose three.js changes');
  const job = { v: 1, label: `three ${rev}, then reload`, need: 'any', hs: O.hs, limit: 60, ttl: 600, adb: false, steps: [{ cmd: 'three', rev }, { cmd: 'reload' }] };
  const id = await postJob(job, O);
  console.error(`Job ${id} queued: three.js ${rev === 'default' ? 'as the default' : 'r' + rev} from the next page load, then a reload`);
  const back = await heldBack(id, need, sec);
  if (!back.hs) die(`three ${rev}: ${back.why}. Nothing else was posted.`, 1);
  const r = await call('/api/bench/jobs/' + id), st = ((r.result && r.result.steps) || []).find(x => x && x.cmd === 'three'), next = st && st.out ? String(st.out.next || '') : '';
  const h = ((await heads()).headsets || []).find(x => x.hs === back.hs), t = (h && h.report && h.report.three) || {}, got = String(t.rev || '');
  console.error(`${back.hs} runs three.js r${got || '?'}${t.repairs != null ? ` (three-compat.js: ${t.repairs} repairs)` : ''}.`);
  if (rev !== 'default' && next && next !== rev) die(`three ${rev}: the page said its next load takes r${next} (r128, and before the flip r187, only with developer mode on, off the main site). Nothing else was posted.`, 1);
  if (!got || (next && got !== next)) die(`three ${rev}: the headset runs r${got || '?'}${next ? `, not the r${next} its three step chose` : ''}${/^(128|187)-fa/.test(t.want || '') ? ` (r${t.want.slice(0, 3) === '187' ? 128 : 187} did not load: threeRev ${t.want})` : ''}. Nothing else was posted.`, 1);
  return { hs: back.hs, rev: got, next, id };
}
// (44.4: --three <rev> on whole, budget and run: the three job first, waited for; then the jobs, which keep --no-wait)
async function threeFirst(need) {
  if (O.three === undefined) return null;
  return threeRun(O.three, need, O.hold ? +O.hold : WAIT || 300);
}
const threeDry = () => (O.three !== undefined ? `first: three ${O.three} and a reload on ${O.hs || '(--hs needed)'}, waited for until it asks again\n` : '');
// (44.6) three-ab: two arms of r128 (A) and two of r187 (B), in the order abba or baab, of one plan or of whole-story runs; each
// call does the next due thing and exits (so a measuring agent's command stays under 590 s): says the arm before is still
// queued or running, or switches the headset (three, waited for) and posts the next arm's jobs (--no-wait), or after the
// fourth arm switches it back (three default) and says done. The state file (outside the repository) is written whole each time
const recOf = async ref => {
  if (existsSync(ref)) { try { return JSON.parse(readFileSync(ref, 'utf8')); } catch (e) { return null; } }
  const a = await call('/api/bench/jobs/' + encodeURIComponent(ref), undefined, { soft: true });
  return a && a.status === 200 ? a.j : null;
};
function stateRead(f) { try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { die(f + ' is not a three-ab state file: ' + e.message); } }
// (a plan with others: how many stories they added, from this checkout's tools/stories.mjs, on stderr)
function sayOthers(plan, was, steps) {
  if (!Array.isArray(plan.others) || !plan.others.length) return;
  const had = new Set((was || []).filter(x => x && x.cmd === 'open' && x.story).map(x => x.story));
  const add = [...new Set(steps.filter(x => x && x.cmd === 'open' && x.story && !had.has(x.story)).map(x => x.story))];
  console.error(`Its others: ${add.length} ${add.length === 1 ? 'story' : 'stories'} added from this checkout's own (tools/stories.mjs)${add.length ? ': ' + add.join(', ') : ''}; the headset's site may list others.`);
}
function stateWrite(f, st) { writeFileSync(f, JSON.stringify(st, null, 1) + '\n'); }
// a plan's jobs for one arm, as run cuts it; a plan cut at a reload (its later part held) cannot be posted at once: refused
function planArm(file) {
  const f = existsSync(file) ? file : join(ROOT, 'bench', 'plans', file.replace(/\.json$/, '') + '.json');
  if (!existsSync(f)) die('No such plan: ' + file + ' (bench/plans/ has the shipped ones)');
  let plan;
  try { plan = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { die(f + ' is not JSON: ' + e.message); }
  if (plan.group) die('three-ab: a plan with a group runs on several headsets; not here');
  const page = plan.page;
  delete plan.page;
  sayOthers(plan, plan.steps, plan.steps = withOthers(plan)); delete plan.others; delete plan.skip;   // (its others: every story it does not name, row 5)
  scriptSteps(plan.steps, dirname(resolve(f)));
  scriptSteps(page, dirname(resolve(f)));
  plan.hs = O.hs;
  if (O.view) plan.view = O.view;
  const ex = expectOf(plan.steps);
  if (ex) { plan.expect = ex; roomFor(plan, ex); }
  const pj = planJobs(plan, page);
  if (pj.error) die(pj.error);
  if (pj.jobs.some(j => j.after)) die('three-ab: this plan is cut at a reload (its later part waits for the headset); not here');
  return { need: plan.need || 'xr', jobs: pj.jobs.map(j => j.body) };
}
async function threeAbCmd() {
  if (O.read) {
    const f = pos[0] || O.state;
    if (!f || !existsSync(f)) die('Usage: node tools/bench/bench.mjs three-ab --read <state.json> [--md out.md]');
    const st = stateRead(f), clash = stateClash(st, {});
    if (clash) die(f + ': ' + clash);
    const recs = {};
    for (const a of st.arms) for (const id of a.jobs || []) recs[id] = await recOf(id);
    const t = threeAbMd(st, recs);
    if (O.md) { writeFileSync(O.md, t.md); console.error('Written ' + O.md); }
    console.log(t.md);
    return 0;
  }
  const what = pos[0], order = O.order || '';
  if (!what || !O.hs || !ORDERS[order] || !O.state) die('Usage: node tools/bench/bench.mjs three-ab <plan.json | whole:k1,k2,...> --hs <id> --order abba|baab --state <file.json> [--pics n] [--view fixed] [--cap s]');
  if (resolve(O.state).startsWith(ROOT + '/') || resolve(O.state).startsWith(ROOT + '\\')) die('--state: a file outside the repository (the scratch folder)');
  const W = whatOf(what);
  const pics = O.pics !== undefined ? +O.pics : 0;
  if (!(Number.isInteger(pics) && pics >= 0 && pics <= 19)) die('Usage: --pics 0 to 19 (the job\'s last picture makes 20)');
  if (pics && W.kind !== 'whole') die('Usage: --pics is for whole:k1,k2,... (a plan has its own pic steps)');
  const cap = O.cap !== undefined ? +O.cap : 1500;
  if (!(cap >= 10 && cap <= 2600)) die('Usage: --cap 10 to 2600 seconds');
  let st = existsSync(O.state) ? stateRead(O.state) : stateNew({ what, hs: O.hs, order, pics, view: O.view || '' });
  const clash = stateClash(st, { what, hs: O.hs, order });
  if (clash) die(`${O.state}: ${clash}. Nothing was posted.`);
  const last = st.arms[st.arms.length - 1], states = [];
  if (last && !st.done) for (const id of last.jobs || []) { const r = await recOf(id); states.push(r ? (r.lost ? 'lost' : r.state) : 'gone'); }
  const due = nextDue(st, states), hold = O.hold ? +O.hold : WAIT || 300;
  if (due.do === 'done') { console.log(`three-ab ${what}: done (all four arms and three default). Read it: node tools/bench/bench.mjs three-ab --read ${O.state}`); return 0; }
  if (due.do === 'wait') { console.log(`three-ab ${what}: arm ${due.arm.k + 1} of 4 (${due.arm.arm}, r${due.arm.rev}) still running: ${due.arm.jobs.map((id, i) => id + ' ' + states[i]).join(', ')}. Call again once they have ended.`); return 0; }
  if (due.do === 'reset') {
    const t = await threeRun('default', 'any', hold);
    st.reset = t.id; st.done = true; st.at = Date.now();
    stateWrite(O.state, st);
    console.log(`three-ab ${what}: done; ${t.hs} is back on its default (three default: r${t.rev}). Read it: node tools/bench/bench.mjs three-ab --read ${O.state}`);
    return 0;
  }
  const A = W.kind === 'whole' ? { need: O.need || 'xr', jobs: wholeKeys(W.keys).map(k => Object.assign(wholeJob(k, cap, st.pics), { hs: O.hs })) } : planArm(W.file);
  for (const j of A.jobs) { const tag = ` (three-ab ${due.arm}${st.arms.filter(a => a.arm === due.arm).length + 1})`; j.label = String(j.label || '').slice(0, 80 - tag.length) + tag; }
  checkAll(A.jobs);
  if (O.dry) { console.log(`three-ab ${what}: next arm ${due.k + 1} of 4 (${due.arm}: r${due.rev}): three ${due.rev} and a reload on ${O.hs}, then ${A.jobs.length} job${A.jobs.length === 1 ? '' : 's'}: ${A.jobs.map(j => j.label).join('; ')}`); return 0; }
  await queueFits(A.jobs.length + 1);
  const t = await threeRun(due.rev, A.need, hold);
  if (t.rev !== ARM_REV[due.arm]) die(`three-ab: the headset runs r${t.rev}, not arm ${due.arm}'s r${ARM_REV[due.arm]}. Nothing else was posted.`, 1);
  await sayOverlay();
  const ids = [];
  for (const j of A.jobs) { j.hs = t.hs; const id = await postJob(j, Object.assign({}, O, { hs: t.hs })); ids.push(id); console.error(`Job ${id} queued: ${j.label}`); }
  st.arms.push({ k: due.k, arm: due.arm, rev: due.rev, three: t.id, ran: t.rev, jobs: ids, at: Date.now() });
  stateWrite(O.state, st);
  console.log(`three-ab ${what}: arm ${due.k + 1} of 4 (${due.arm}: r${due.rev}) posted: ${ids.join(' ')}. Call again once they have ended.`);
  return 0;
}

// ---- the command line
const argv = process.argv.slice(2), cmd = argv[0];
const flags = new Set(['--no-wait', '--json', '--dry', '--any-fp', '--read', '--play', '--explore', '--phone', '--trace', '--systrace', '--stale', '--no-measure', '--build', '--new', '--why']);
const withVal = new Set(['--need', '--with', '--view', '--hs', '--wait', '--md', '--out', '--state', '--label', '--limit', '--to', '--args', '--open', '--fp', '--cap', '--against', '--three', '--pics',
  '--sec', '--rounds', '--order', '--settle', '--t', '--tab', '--rays', '--write', '--ttl', '--root', '--version', '--chapters', '--hold', '--step', '--sleep']);
const O = {}, pos = [];
for (let i = 1; i < argv.length; i++) {
  const a = argv[i];
  if (flags.has(a)) O[a.slice(2)] = true;
  else if (withVal.has(a)) { if (argv[i + 1] === undefined) die('Usage: ' + a + ' takes a value'); O[a.slice(2)] = argv[++i]; }
  else if (a.startsWith('--')) die('Not an option: ' + a);
  else pos.push(a);
}
const WAIT = O.wait ? +O.wait : 0;   // (0: as long as the job's own ttl and limit, v238)
if (O.three !== undefined && !(REVS.includes(O.three) && ['whole', 'budget', 'run'].includes(cmd))) die('Usage: --three 128, 187 or default, on whole, budget or run (SPEC 44.4)');
if (O.pics !== undefined && !['whole', 'three-ab'].includes(cmd)) die('Usage: --pics is for whole and three-ab whole:... (SPEC 44.5)');
if (O.wait !== undefined && !(+O.wait > 0)) die('Usage: --wait <seconds>');
if (O.hold !== undefined && !(+O.hold >= 10 && +O.hold <= 1800)) die('Usage: --hold <seconds> (10 to 1800)');
if (O.sleep !== undefined && !(cmd === 'run' && +O.sleep >= 5 && +O.sleep <= 1800)) die('Usage: run <plan> --sleep <seconds> (5 to 1800; SPEC 45)');
// (L4, SPEC 37: run of a plan with a group takes two to four headsets, ids or their helpers' names, the first the one that acts)
if (O.hs !== undefined && O.hs.includes(',')) {
  const list = O.hs.split(',').map(x => x.trim()).filter(Boolean);
  if (cmd !== 'run') die('Usage: --hs takes a list (a,b,...) only for run of a plan with a group (run together)');
  if (list.length < 2 || list.length > 4 || list.some(x => !/^[a-z0-9]{8}$/.test(x) && !NAME_RE.test(x))) die('Usage: --hs a,b[,c,d]: two to four headsets, each a page\'s id or its helper\'s name, the first the one that acts');
  // (ids alone need no relay, so --dry can check a group anywhere; a name is read from the relay's list of helpers)
  const s = list.every(x => /^[a-z0-9]{8}$/.test(x)) && O.dry ? { adb: [] } : await heads();
  O.group = list.map(x => { const id = hsByName(s, x); return { id, name: nameOf(s, id) || (/^[a-z0-9]{8}$/.test(x) ? '' : x) }; });
  console.error(`--hs: ${O.group.map(h => (h.name ? h.name + ' = ' : '') + h.id).join(', ')} (the first acts).`);
  delete O.hs;
}
// (SPEC 40.3: --hs all, every listening Quest's helper, for send preflight only)
if (O.hs === 'all') { if (!(cmd === 'send' && pos[0] === 'preflight')) die('Usage: --hs all is for send preflight --to adb only'); O.hsAll = true; delete O.hs; }
if (O.hs !== undefined && !/^[a-z0-9]{8}$/.test(O.hs) && !NAME_RE.test(O.hs)) die('Usage: --hs <a headset\'s or phone\'s id: eight letters and digits, as status lists them; or the name its adb helper goes by, as status lists it>');
// (L3, SPEC 36.4: a name read as its page's id, from the relay's list of helpers, before anything else)
if (O.hs !== undefined && !/^[a-z0-9]{8}$/.test(O.hs)) { const id = hsByName(await heads(), O.hs); console.error(`--hs ${O.hs}: the page ${id}.`); O.hs = id; }
if (O.view !== undefined && !['fixed', 'near', 'inside', 'asis'].includes(O.view)) die('Usage: --view fixed (the default: the story at one place in front of the eyes, however the headset lies), near (the head moved to a third of its distance from the scene\'s centre), inside (the head at the scene\'s centre) or asis');
const USAGE = `Usage: node tools/bench/bench.mjs <command>
  status                                    the headsets listening and the adb helpers, each a quest's or a phone's, and the
                                            name each helper goes by; each helper's fleet care: heat, Wi-Fi, free storage,
                                            the app in front, the proximity override (L5, SPEC 39) (exit 3: none)
  preflight [--json]                        each headset's last bench-day settings as fleet preflight or the cloud's step
                                            sent them (SPEC 40.2): when, the cells, the Wi-Fi as its signal (never the
                                            network's name), the problems (exit 5: problems, 3: none kept)
--hs takes a page's id, or the name its adb helper goes by (node tools/bench/adb/adb.mjs fleet watch names each).
  send <cmd> [key=value ...] [--need xr|ar|vr|page|any] [--with occl=off,auto=false|asis] [--view fixed|near|inside|asis] [--hs id] [--label text] [--limit s] [--wait s] [--no-wait] [--md out.md] [--json] [--trace|--systrace]
                                            one step as a job (report, open story=cdk5, seek chapter=1 play=true, explore tab=0,
                                            set name=occl value=off, measure sec=10, rays preset=sweep sec=10 measure=true,
                                            rays preset=still sec=6 grip='[{"at":0.5,"down":true},{"at":5.5,"down":false}]'
                                            axes='[{"at":1,"x":0,"y":-1},{"at":3,"x":0,"y":0}]' (v270: a carry steered), pic,
                                            probe name=picks args={"sec":10}, wait sec=5, view mode=near, ctl key=n value=100000);
                                            a job with a session borrows
                                            occl=off,auto=false,hz=120,fps=false,fov=story unless --with gives a value
                                            (--with asis: none of them); set value=own: this device's own value again
  send <cmd> [key=value ...] --to adb       one step for the adb helper (devshot n=1, enter, open,
                                            vrapi [sec=30 | from=<ms> to=<ms>] [job=<id>]: the headset's statistics of the last
                                            sec seconds (default 30) or of from..to (ms on the headset's clock), onto that job;
                                            trace [sec=10] [job=<id> step=<i>]: where the browser's time goes;
                                            sleep [sec=60] [how=prox|key] [job=<id> step=<i> after=5]: the headset let
                                            sleep as if taken off, then woken (SPEC 45);
                                            systrace [sec=10] [job=<id> step=<i>]: the whole headset's (atrace and the GPU's
                                            kgsl files: each process's and thread's CPU time, clocks and GPU busy a 10 ms
                                            window, frames over 20 ms and what ran in them; SPEC 38, first run 9 December
                                            2026; step=<i> counts from 0; the Quest's helper only); record [sec=8]
                                            [how=auto|screenrecord|metacam]: the Quest's screen recording, an experiment;
                                            preflight [fix=true]: fleet preflight for that headset, its row to the relay,
                                            refused while its page runs a job; --hs all: one job each listening Quest's
                                            helper, a table after (SPEC 40.3; exit 5: problems left));
                                            --phone: for the phone's helper (adb.mjs --watch --phone)
                                            --trace (a page job): the helper traces its first measure, measured rays or ab step
                                            --systrace (a page job): the same step, with a system trace instead (its 25 s
                                            wait put before the steps leading into it, so the story time is the untraced one's)
                                            With more than one bench page listed a job needs --hs; with two helpers an adb job
                                            needs --hs or --phone (exit 1)
  script <file.js> [--args '<json>'] [--open story] [--need xr|page|any] [--limit s] [--with ...|asis] [--view fixed|near|inside|asis] [--hs id] [--wait s] [--no-wait] [--md out.md] [--json]
                                            the file's code run on the page as a probe is (the body of an async function
                                            (api, args) returning JSON; only on a relay with --bench-scripts, else exit 2);
                                            --open opens a story first; --limit: the script's own seconds
  run together --hs a,b[,c,d] [--wait s] [--no-wait] [--md out.md] [--dry]
                                            several headsets in one bench room (L4, SPEC 37): one job a headset, the first
                                            acts, the others see; the relay makes the group's room and holds the sync points;
                                            waits, then prints a table a sync point and the frame time each measured (a plan
                                            with "group" takes --hs as a list; only when asked, as run rooms)
  show <group id>                           a group's report again; cancel <group id>: every member's job
  run <plan name|file.json> [--view fixed|near|inside|asis] [--hs id] [--wait s] [--no-wait] [--md out.md] [--dry] [--trace|--systrace] [--hold s]   a plan (bench/plans/<name>.json; a script
                                            step may name a "file" beside the plan instead of its code; more than 20 pictures
                                            or 200 steps go as several jobs, cut before an open step, each checked as the relay
                                            checks it before any is posted (--dry too); a reload in the middle cuts it too, and
                                            the job after it is sent only once the one before is done and its headset, reloaded,
                                            asks again (--hold: how long to wait for that, 300 s; no --no-wait); a plan with
                                            room or peer steps (rooms: a bench room, SPEC 32) is cut only there; --dry: say so,
                                            post nothing; waits as long as each job's ttl and limit unless --wait says;
                                            --sleep <s>: the helper lets the headset sleep s seconds from the plan's occlsleep
                                            probe step, then wakes it: run occl-sleep --sleep 60, SPEC 45)
  whole <key ...|all> [--cap 1500] [--pics n] [--three 128|187|default] [--no-wait] [--dry] [--need xr|page] [--view ...] [--hs id] [--wait s]
                                            --pics: a picture in the middle of each of n chapters spread over the story (at most
                                            19); --three (also on budget and run): the headset's three.js switched first (as
                                            three below), then the jobs
                                            the whole story played from its first second and measured in 5 s slices until it
                                            opens explore mode (whole-step.js as a script step: a relay with --bench-scripts),
                                            one job a story labelled "whole story: <key>"; all: the index's ordered stories
                                            and the rest of the Experiments set; --cap: the most seconds a story plays
                                            (10 to 2600); waits, then prints the table below
  whole --read <id|file.json ...> | --read --label "whole story" [--against <id|file.json>[,...]]
                                            the runs as one table: seconds played and measured, how each ended, mean ms,
                                            missed frames a second, longest frame, GPU busy (adb), the weakest chapter and
                                            its worst 5 s; --label: the newest done job of each label starting so;
                                            --against: older runs, each story's chapters before and after; over 25 ms: the
                                            run's hitches; three: the three.js it ran
  three <128|187|default> --hs id [--wait s]  which three.js the headset loads (SPEC 44.4): a job of a three step and a reload,
                                            waited for until the reloaded page asks again, and the revision it then runs
                                            (exit 1: not the one asked for; 187 needs developer mode, off the main site)
  three-ab <plan.json | whole:k1,k2,...> --hs id --order abba|baab --state <file.json> [--pics n] [--view fixed] [--cap s] [--dry]
                                            r128 (A) against r187 (B), two arms each in that order (SPEC 44.6); each call does
                                            the next due thing and exits: says the arm before still runs, or switches the
                                            headset and posts the next arm's jobs, or after the fourth arm switches it back
                                            (three default) and says done; the state file (outside the repository) says where
  three-ab --read <file.json> [--md out.md]  each row a run and an arm (the mean of its two runs), B minus A and the spread;
                                            every job's three.js, a job whose is not its arm's named and left out
  overlay put <key ...> [--build] [--new] [--ttl 2h|<s>] [--dry] [--root <dir>]
                                            this checkout's files of a package served by the test place's relay to a page in
                                            bench mode, without a deploy (a relay with --bench-overlay; packages only, the
                                            relay's shell must be this checkout's; --build builds and scans first; --new: a
                                            story the test place does not have yet, checked first, seen by bench pages alone)
  overlay status | overlay clear [<key ...>]  what is overlaid and which headsets run it; end it (all, or those keys)
  ab <story> <name> <a> <b> [--sec 10] [--rounds 2] [--order abba|abab] [--settle 2] [--t s [--play]] [--explore [--tab n]] [--rays sweep] [--view ...] [--hs id] [--no-wait] [--dry]
                                            the story's switch (HOST.bench.ab) at a and b in turn, ABBA ABBA, in one job, and
                                            the table: missed frames a second, GPU busy, script ms, each against the spread
  ab --read <id|file.json>                  that table again
  budget <key ...|all> [--sec 3] [--chapters 0,1] [--why] [--no-wait] [--dry] [--hs id]
                                            what the headset draws, a chapter at a time and in explore (one job a story);
                                            the uploads by kind and by chapter under it (--why: a stack line for each kind)
  budget --read <id|file.json ...> [--against tools/bench/budgets/quest-3.json] [--write <file>]
                                            the counts, against a baseline: OVER (exit 1) or NOT COMPARABLE; --write: a baseline
  budget --stale [--against <file>]         the stories changed since their counts were measured (no relay)
  replay <note id> [--no-measure] [--hs id] [--no-wait]
                                            a note's snapshot reproduced: its story, state and where the head was (exit 1:
                                            the state differs)
  replay --read <id|file.json>              that again
  checks [--version networks-vN] [--json]   the release's test lines and the notes sent for a failed one
  jobs [--state queued,running,...]        the jobs, newest first
  show <id|file.json> [--md out.md] [--json]  a job's steps and figures (a trace's table, a system trace's tables, a recording's tries, a phone's rows)
  systrace-raw <id> [--step <i>] --out <dir>  a system trace's raw text and the names behind its labels, as the helper sent
                                            them (SPEC 40.1; kept 7 days), unpacked into dir: <id>-<i>.systrace.txt and
                                            <id>-<i>.systrace-names.txt (every process and thread named: never commit them)
  pic <id> [n] [--out dir|file.jpg]         its pictures, saved (default: the system's temporary folder; a path with an
                                            extension is a file, numbered -2, -3 ... after the first, its extension the image's own)
  devshot <id> [n] [--out dir|file.png]     the adb helper's device screenshots, likewise
  cancel <id>
  delete <id> [<id> ...] | delete --state done,failed,cancelled,expired   jobs and their pictures, gone for good (the relay
                                            also deletes ended jobs after a fortnight, and the oldest ended when it is full)
Every page job that opens a story expects the site to serve the package as this checkout's packages/index.json has it (the
page waits up to 120 s for a deploy, then fails the open saying both): --fp story=<fp prefix>[,...] names others, --any-fp
none (v240).
NOTES_RELAY (now ${RELAY}) and NOTES_TOKEN (the relay's password) as tools/notes/notes.mjs.`;

if (cmd === 'status') {
  const s = await heads();
  console.log(statusMd(s));
  if (!listening(s).length) die('\n' + NOBODY, 3);
} else if (cmd === 'preflight') {
  process.exit(await preflightCmd());
} else if (cmd === 'systrace-raw' && pos[0]) {
  process.exit(await sysrawCmd(pos[0]));
} else if (cmd === 'send' && pos[0] === 'preflight') {
  process.exit(await preflightSend());
} else if (cmd === 'send' && pos[0]) {
  const step = { cmd: pos[0] };
  for (const kv of pos.slice(1)) { const i = kv.indexOf('='); if (i < 1) die('Usage: key=value, not ' + kv); step[kv.slice(0, i)] = parseVal(kv.slice(i + 1)); }
  const job = { v: 1, steps: [step] };
  if (O.to) { if (O.to !== 'adb' && O.to !== 'page') die('Usage: --to adb (or page)'); job.to = O.to; }
  if (O.need) job.need = O.need;
  if (O.hs) job.hs = O.hs;
  if (O.label) job.label = O.label;
  if (O.limit) job.limit = +O.limit;
  if (O.view) job.view = O.view;
  // (SPEC 26.3: --phone sends an adb job to the phone's helper; a page job on a phone goes by --hs)
  if (O.phone) { if (O.to !== 'adb') die('Usage: --phone is for an adb job (--to adb); a page job on the phone goes by --hs <its id> (status lists it)'); job.kind = 'phone'; }
  if (O.trace && O.to === 'adb') die('Usage: --trace is for a page job; for the adb helper: send trace --to adb [sec=10] [job=<id> step=<i>]');
  if (O.systrace && O.to === 'adb') die('Usage: --systrace is for a page job; for the adb helper: send systrace --to adb [sec=10] [job=<id> step=<i>]');
  if (O.trace && O.systrace) die('Usage: --trace or --systrace, one at a time (each needs the helper for the whole stretch)');
  if (O.systrace && O.phone) die('Usage: --systrace is the Quest\'s helper\'s only (SPEC 38)');
  if ((O.trace || O.systrace) && O['no-wait']) die(`Usage: ${O.trace ? '--trace' : '--systrace'} waits for the page job (no --no-wait)`);
  if (O.trace || O.systrace) job.steps = traceGate(job.steps, !!O.systrace);
  // (SPEC 38.1: a trace or system trace for a page job's step: that step named first, step= counting from 0, so a step= one off
  // is seen before the capture, not after it; the first run's step=5 for a sixth step was read as one too far)
  if (O.to === 'adb' && (step.cmd === 'trace' || step.cmd === 'systrace') && typeof step.job === 'string' && Number.isInteger(step.step) && !O.dry) {
    const g = await call('/api/bench/jobs/' + encodeURIComponent(step.job), undefined, { soft: true }), r = g && g.status === 200 ? g.j : null, ps = r && Array.isArray(r.steps) ? r.steps[step.step] : null;
    console.error(ps ? `step=${step.step} is job ${step.job}'s step ${step.step + 1} of ${r.steps.length}: ${clean(String(ps.cmd))}${ps.sec ? ' ' + ps.sec + ' s' : ''}${TRACED(ps) ? '' : ' (not a measured step)'}${r.state ? `; the job is ${r.state}` : ''}.`
      : r && Array.isArray(r.steps) ? `Job ${step.job} has no step=${step.step} (its ${r.steps.length} steps count from 0): the trace would wait for nothing.` : `Job ${step.job} is not at the relay.`);
  }
  if (!O.to || O.to === 'page') { const w = withOf(O.need, job.steps); if (w) job.with = w; const ex = expectOf(job.steps); if (ex) { job.expect = ex; roomFor(job, ex); } await sayOverlay(); }
  const id = await postJob(job, O);
  console.error('Job ' + id + ' queued.');
  if (O['no-wait']) { console.log(id); process.exit(0); }
  const tid = O.trace ? await postTrace(id, job.steps) : O.systrace ? await postTrace(id, job.steps, 'systrace') : '';
  const code = finish(await waitFor(id, WAIT, O.hs, true), O);
  process.exit(tid ? Math.max(code, finish(await waitFor(tid, WAIT, O.hs), Object.assign({}, O, { md: O.md ? O.md.replace(/(\.md)?$/, O.systrace ? '-systrace.md' : '-trace.md') : '' }))) : code);
} else if (cmd === 'script' && pos[0]) {
  if (!existsSync(pos[0])) die('No such script file: ' + pos[0]);
  const step = { cmd: 'script', code: readFileSync(pos[0], 'utf8') };
  if (O.args !== undefined) { try { step.args = JSON.parse(O.args); } catch (e) { die('--args is not JSON: ' + e.message); } }
  const lim = O.limit !== undefined ? +O.limit : 0;
  if (O.limit !== undefined && !(lim >= 1 && lim <= 3600)) die('Usage: --limit 1 to 3600 seconds');
  if (lim) step.limit = lim;
  const steps = [];
  if (O.open) steps.push({ cmd: 'open', story: O.open });
  steps.push(step);
  // (the job's own limit leaves room for the open and the script's own limit)
  // (ttl 3600 s, v240: a script job once expired in the queue behind another job at the default 900 s)
  const job = { v: 1, label: ('script ' + pos[0].split(/[\\/]/).pop()).slice(0, 80), steps, limit: Math.min(3600, Math.max(300, lim + (O.open ? 150 : 30))), ttl: 3600 };
  const ex = expectOf(steps);
  if (ex) { job.expect = ex; roomFor(job, ex); }
  if (O.need) job.need = O.need;
  if (O.hs) job.hs = O.hs;
  if (O.label) job.label = O.label;
  if (O.view) job.view = O.view;
  const w = withOf(O.need, steps);
  if (w) job.with = w;
  const id = await postJob(job, O);
  console.error('Job ' + id + ' queued.');
  if (O['no-wait']) { console.log(id); process.exit(0); }
  process.exit(finish(await waitFor(id, WAIT && Math.max(WAIT, lim + 60), O.hs, true), O));
} else if (cmd === 'run' && pos[0]) {
  const f = existsSync(pos[0]) ? pos[0] : join(ROOT, 'bench', 'plans', pos[0].replace(/\.json$/, '') + '.json');
  if (!existsSync(f)) die('No such plan: ' + pos[0] + ' (bench/plans/ has the shipped ones)');
  let plan;
  try { plan = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { die(f + ' is not JSON: ' + e.message); }
  if (plan.group || O.group) process.exit(await runGroup(plan, f));
  const page = plan.page;
  delete plan.page;
  // (its others put in first, so expect names their stories too: every story on a set of cards it does not name or skip,
  // the second modularity review, row 5; cmd/lib.mjs withOthers, as the bench page does. From this checkout's stories, not
  // the headset's site's: how many it added is said, so a checkout ahead of or behind the site shows, SPEC 49)
  sayOthers(plan, plan.steps, plan.steps = withOthers(plan)); delete plan.others; delete plan.skip;
  // (a label over 80 characters, which the relay refuses, is cut by planJobs below: drawlab 7 December 2026)
  scriptSteps(plan.steps, dirname(resolve(f)));
  scriptSteps(page, dirname(resolve(f)));
  if (O.hs) plan.hs = O.hs;
  if (O.view) plan.view = O.view;
  const ex = expectOf(plan.steps);
  if (ex) { plan.expect = ex; roomFor(plan, ex); }
  // (a job holds at most 20 pictures: a plan asking for more goes as several jobs, cut before an open step, in order)
  if (O.trace && O.systrace) die('Usage: --trace or --systrace, one at a time');
  // (SPEC 32.5: cut after a reload in the middle too, the part after it held; a plan with room steps only there; SPEC 8:
  // at most 200 steps a job too, 7 December 2026)
  const pj = planJobs(plan, page);
  if (pj.error) die(pj.error);
  // (--trace: the wait put before the traced step, in the first job of the plan that has one, its page part first. After the
  // cut, not before (the L5 and M5 review, 9 December 2026): --systrace's wait goes before the open that leads into the
  // measure, and a cut there ended one job with the wait and began the next with the open, so postTrace found no gate in the
  // measured job and the helper was armed as the measure began. A job of 200 steps with the wait is refused below, as any)
  if (O.trace || O.systrace) { const tj = pj.jobs.find(j => (j.body.steps || []).some(TRACED)); if (tj) tj.body.steps = traceGate(tj.body.steps, !!O.systrace); }
  const parts = pj.jobs.filter(j => !j.page), held = parts.some(j => j.after);
  if ((plan.steps || []).some(ROOMY) && onMain(RELAY)) die(NOMAIN);
  // (every job checked as the relay checks it, on the very body postJob sends, before anything is posted and in --dry: the
  // drawlab plan was refused twice after it had waited for the headset, 7 December 2026)
  for (const j of pj.jobs) { const e = refusal(j.body); if (e) die(`The relay would refuse ${j.name}${pj.jobs.length > 1 ? '' : ' (the plan as one job)'}: ${e}. Nothing was posted.`); }
  // (every job of the plan, its page part too, carries the plan's "with")
  const wl = () => (plan.with && Object.keys(plan.with).length ? Object.entries(plan.with).map(([k, v]) => k + '=' + v).join(',') : 'nothing');
  if (O.dry) { process.stdout.write(threeDry()); console.log((Array.isArray(page) && page.length ? `page part: ${page.length} steps, borrows ${wl()}\n` : '') + parts.map(({ body: { steps: p }, after }, k) => `job ${k + 1} of ${parts.length}: ${p.length} steps, ${p.filter(s => s && s.cmd === 'pic').length} pictures, view ${plan.view || 'fixed'}, borrows ${wl()}` + (held || O.trace || O.systrace ? `\n  steps: ${p.map(s => s.cmd + (s.do ? ' ' + s.do : '') + (s.label === GATED ? ' (the trace gate)' : '')).join(', ')}` : '') + (after ? `\n  held: sent once job ${k} is done and its headset, reloaded, asks again (its ttl from then)` : '')).join('\n')); console.error('Every job passes the relay\'s own check (relay/bench.mjs parseJob).'); process.exit(0); }
  if ((O.trace || O.systrace) && O['no-wait']) die(`Usage: ${O.trace ? '--trace' : '--systrace'} waits for the jobs (no --no-wait)`);
  if (O.sleep !== undefined && (O['no-wait'] || O.trace || O.systrace)) die('Usage: --sleep waits for the jobs, and goes without --trace or --systrace (no --no-wait)');
  if (O.sleep !== undefined && !pj.jobs.some(j => !j.page && (j.body.steps || []).some(SLEPT))) die('--sleep: the plan has no occlsleep probe step');
  if (held && O['no-wait']) die('Usage: this plan is cut at a reload and waits for each job before it sends the next (no --no-wait)');
  // (the jobs sent at once: those before the first held part)
  const first = pj.jobs.findIndex(j => j.after);
  await queueFits((first < 0 ? pj.jobs.length : first) + (O.three !== undefined ? 1 : 0));
  await threeFirst(plan.need || 'xr');
  await sayOverlay();
  const ids = [], stepsOf = {};
  let unsent = '';
  const pg = pj.jobs.find(j => j.page);
  if (pg) { const id = await postJob(pg.body, O); ids.push(id); stepsOf[id] = pg.body.steps; }
  for (let k = 0; k < parts.length; k++) {
    const job = parts[k].body;
    if (parts[k].after) {
      const back = await heldBack(ids[ids.length - 1], plan.need || 'xr', O.hold ? +O.hold : 300);
      if (!back.hs) { unsent = `Job ${k + 1} of ${parts.length} was not sent: ${back.why}.`; console.error(unsent); break; }
      job.hs = back.hs;   // (the same headset: the room it kept is on that one)
    }
    const id = await postJob(job, Object.assign({}, O, job.hs ? { hs: job.hs } : {}));
    ids.push(id); stepsOf[id] = job.steps;
    if (held) console.error(`Job ${k + 1} of ${parts.length} queued: ${id}`);
  }
  console.error('Queued: ' + ids.join(', '));
  if (O['no-wait']) { console.log(ids.join('\n')); process.exit(0); }
  // (--trace: the first job of the plan that has a measured step)
  if (O.trace || O.systrace) { const f = O.trace ? 'trace' : 'systrace', tj = ids.find(id => stepsOf[id].some(TRACED)); if (!tj) die(`--${f}: no job of the plan has a measure, measured rays or ab step`); const tid = await postTrace(tj, stepsOf[tj], f); if (tid) ids.push(tid); }
  if (O.sleep !== undefined) { const sj = ids.find(id => stepsOf[id].some(SLEPT)); const tid = sj ? await postSleep(sj, stepsOf[sj], Math.round(+O.sleep)) : ''; if (tid) ids.push(tid); }
  let code = unsent ? 1 : 0;
  for (const id of ids) { const r = await waitFor(id, WAIT, O.hs, true); code = Math.max(code, finish(r, ids.length > 1 && O.md ? Object.assign({}, O, { md: O.md.replace(/(\.md)?$/, '-' + id + '.md') }) : O)); }
  if (unsent) console.error(unsent);
  process.exit(code);
} else if (cmd === 'whole') {
  process.exit(await wholeCmd());
} else if (cmd === 'three' && pos[0]) {
  // (SPEC 44.4) which three.js the headset loads, switched and waited for: its revision printed
  const t = await threeRun(pos[0], 'any', WAIT || 300);
  console.log(`${t.hs} runs three.js r${t.rev} (job ${t.id})`);
} else if (cmd === 'three-ab') {
  process.exit(await threeAbCmd());
} else if (cmd === 'jobs') {
  const j = await call('/api/bench/jobs' + (O.state ? '?state=' + encodeURIComponent(O.state) : '') + (O.state ? '&' : '?') + 'limit=100');
  // (L4, SPEC 37: a group's member: the group's id, its place and role)
  console.log(j.jobs.length ? table(['id', 'label', 'state', 'why', 'steps', 'headset', 'ok', 'from', 'group', 'scripts'], j.jobs.map(r => [r.id, r.label, r.lost ? 'lost' : r.state, r.why, r.steps, r.hs, r.ok, r.from, r.group ? `${r.group.id} ${r.group.k + 1}/${r.group.n} ${r.group.role}` : '', (r.scripts || []).map(x => `step ${x.i + 1}: ${x.bytes} B ${x.sha}`).join(', ')])) : 'No jobs.');
} else if (cmd === 'show' && GID.test(pos[0] || '')) {
  const { view, recs } = await groupRead(pos[0]), md = groupMd(view, recs);
  if (O.md) { writeFileSync(O.md, md); console.error('Written ' + O.md); }
  if (O.json) console.log(JSON.stringify({ group: view, jobs: recs }, null, 1)); else console.log(md);
  process.exit(recs.every(r => r.state === 'done') ? 0 : 1);
} else if (cmd === 'cancel' && GID.test(pos[0] || '')) {
  const a = await call('/api/bench/groups/' + pos[0] + '/cancel', {});
  console.log(`Group ${pos[0]}: ${(a.states || []).join(', ')} (a running member is cancelled as its headset next asks)`);
} else if (cmd === 'show' && pos[0]) {
  process.exit(finish(await recordOf(pos[0]), O) && 0);
} else if (cmd === 'overlay' && pos[0]) {
  process.exit(await overlayCmd(pos[0], pos.slice(1), O));
} else if (cmd === 'ab') {
  if (O.read) {
    if (!pos[0]) die('Usage: node tools/bench/bench.mjs ab --read <id|file.json>');
    const a = abMd(await recordOf(pos[0]));
    console.log(a.md);
    process.exit(a.out ? 0 : 1);
  }
  const job = abJob(pos, O), steps = job.steps;
  pageJob(job, steps);
  checkAll([job]);
  if (O.dry) { console.log(`${job.label}: ${steps.map(s => s.cmd).join(', ')}; limit ${job.limit} s, need ${job.need || 'xr'}, borrows ${job.with ? Object.entries(job.with).map(([k, v]) => k + '=' + v).join(',') : 'nothing'}${job.expect ? ', expects ' + Object.entries(job.expect).map(([k, v]) => k + ' ' + String(v).slice(0, 8)).join(', ') : ''}\n${JSON.stringify(steps[steps.length - 1])}`); process.exit(0); }
  await sayOverlay();
  const id = await postJob(job, O);
  console.error('Job ' + id + ' queued.');
  if (O['no-wait']) { console.log(id); process.exit(0); }
  const r = await waitFor(id, WAIT, O.hs, 'node tools/bench/bench.mjs ab --read <id>'), a = abMd(r);
  console.log(a.md);
  process.exit(r.state === 'done' && a.out ? 0 : 1);
} else if (cmd === 'budget') {
  const against = O.against || '';
  if (O.stale) { console.log(budgetStale(against || BASE)); process.exit(0); }
  if (O.read) {
    if (!pos.length) die('Usage: node tools/bench/bench.mjs budget --read <id|file.json ...> [--against <baseline.json>] [--write <file>]');
    const recs = [];
    for (const ref of pos) recs.push(await recordOf(ref));
    const base = against ? readBase(against) : null;
    if (against && !base) die('No such baseline: ' + against);
    const b = budgetMd(recs, base);
    console.log(b.md);
    if (O.write) { budgetWrite(recs, O.write); console.error('Written ' + O.write + ' (commit it)'); }
    process.exit(b.over ? 1 : 0);
  }
  if (!pos.length) die(USAGE);
  const keys = wholeKeys(pos), jobs = keys.map(k => { const j = budgetJob(k, O); pageJob(j, j.steps); if (!j.view) j.view = 'fixed'; return j; });
  checkAll(jobs);
  if (O.dry) { process.stdout.write(threeDry()); console.log(jobs.map(j => `${j.label}: ${j.steps.map(s => s.cmd).join(', ')}; limit ${j.limit} s, borrows ${j.with ? Object.entries(j.with).map(([k, v]) => k + '=' + v).join(',') : 'nothing'}${j.expect ? ', expects ' + Object.entries(j.expect).map(([k, v]) => k + ' ' + String(v).slice(0, 8)).join(', ') : ''}`).join('\n')); process.exit(0); }
  await queueFits(jobs.length + (O.three !== undefined ? 1 : 0));
  await threeFirst(jobs[0] && jobs[0].need || O.need || 'xr');
  await sayOverlay();
  const ids = [];
  for (const j of jobs) { const id = await postJob(j, O); ids.push(id); console.error(`Job ${id} queued: ${j.label}`); }
  if (O['no-wait']) { console.log(ids.join('\n')); process.exit(0); }
  const recs = [];
  for (const id of ids) recs.push(await waitFor(id, WAIT, O.hs));
  const base = readBase(against || BASE), b = budgetMd(recs, base);
  console.log(b.md);
  process.exit(recs.some(r => r.state !== 'done') || b.over ? 1 : 0);
} else if (cmd === 'replay') {
  if (O.read) {
    if (!pos[0]) die('Usage: node tools/bench/bench.mjs replay --read <id|file.json>');
    const a = replayMd(await recordOf(pos[0]));
    console.log(a.md);
    process.exit(a.same ? 0 : 1);
  }
  if (!pos[0] || !noteOk(pos[0])) die('Usage: node tools/bench/bench.mjs replay <note id> [--no-measure] [--hs id] [--no-wait] (node tools/notes/notes.mjs list names the notes)');
  const job = replayJob(pos[0], O);
  if (O.hs) job.hs = O.hs;
  const w = withOf(O.need, job.steps);
  if (w) job.with = w;
  await sayOverlay();
  const id = await postJob(job, O);
  console.error('Job ' + id + ' queued.');
  if (O['no-wait']) { console.log(id); process.exit(0); }
  const r = await waitFor(id, WAIT, O.hs), a = replayMd(r);
  console.log(a.md);
  process.exit(r.state === 'done' && a.same ? 0 : 1);
} else if (cmd === 'checks') {
  process.exit(await checksCmd(O));
} else if ((cmd === 'pic' || cmd === 'devshot') && pos[0]) {
  const r = await call('/api/bench/jobs/' + encodeURIComponent(pos[0])), list = cmd === 'pic' ? r.pics : r.devshots;
  const want = pos[1] ? list.filter(p => p.n === +pos[1]) : list;
  if (!want.length) die('No ' + (cmd === 'pic' ? 'pictures' : 'device screenshots') + (pos[1] ? ' numbered ' + pos[1] : '') + ' in job ' + r.id + '.');
  // (v238: --out with an extension is a file, not a folder: its extension made the image's own, said when it changed; more
  // than one image numbered -2, -3 ... before the extension)
  const out = O.out || join(tmpdir(), 'bench'), asFile = !!O.out && /\.[A-Za-z0-9]{2,5}$/.test(O.out) && !(existsSync(O.out) && statSync(O.out).isDirectory());
  mkdirSync(asFile ? dirname(resolve(out)) : out, { recursive: true });
  for (const [k, p] of want.entries()) {
    const buf = await call(`/api/bench/jobs/${r.id}/${cmd}/${p.n}`, undefined, { raw: true });
    const ext = buf[0] === 0x89 && buf[1] === 0x50 ? 'png' : p.type === 'image/png' ? 'png' : 'jpg';
    let f = join(out, `bench-${r.id}-${cmd}-${p.n}.${ext}`);
    if (asFile) {
      const base = out.replace(/\.[A-Za-z0-9]{2,5}$/, ''), had = out.slice(base.length + 1).toLowerCase();
      f = base + (k ? '-' + (k + 1) : '') + '.' + ext;
      if (had !== ext && !(had === 'jpeg' && ext === 'jpg')) console.error(`(the image is a ${ext.toUpperCase()}: saved as .${ext}, not .${had})`);
    }
    writeFileSync(f, buf);
    console.log(f);
  }
} else if (cmd === 'cancel' && pos[0]) {
  const a = await call('/api/bench/jobs/' + encodeURIComponent(pos[0]) + '/cancel', {});
  console.log(`Job ${pos[0]}: ${a.state}${a.cancel ? ' (cancelled as the headset next asks)' : ''}`);
} else if (cmd === 'delete' && (pos.length || O.state)) {
  let ids = pos;
  if (O.state) {
    const want = O.state.split(',').filter(Boolean);
    if (want.some(x => !ENDED.includes(x) && x !== 'ended')) die('delete --state takes only ended states: ' + ENDED.join(', ') + ' (cancel a queued or running job first)');
    ids = (await call('/api/bench/jobs?state=' + encodeURIComponent(want.join(',')) + '&limit=1000')).jobs.map(r => r.id);
  }
  for (const id of ids) { await call('/api/bench/jobs/' + encodeURIComponent(id) + '/delete', {}); console.log(`Job ${id}: deleted`); }
  if (!ids.length) console.log('No jobs to delete.');
} else die(USAGE);
