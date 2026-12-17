// node tools/studio/test-prefab.mjs
// The prefab module (tools/studio/engine/prefab.js, slice P0: docs/agents/studio.md, "Prefabs") in Node, in seconds, without
// a browser, and its tables held against the studio's own norm (e6_items.js and the files it calls), taken out of
// stories/studio.js as built (the build's --check first: a stale built file is refused) with three.js r128 itself:
// 1. remap: a scene with every field that names an item filled (every kind, every branch of norm), given fresh ids: no old
//    id is left anywhere, each reference names the same item's new id, norm keeps every record as remap gives it, the
//    records given are not changed; with key false a cube's key alone keeps its old id;
// 2. the tables against norm: each record read by norm through a proxy that notes every field it reads; each field read is
//    then given an id-shaped word and file-shaped paths in turn, and one that norm keeps must be in REFS (an id), FILES or
//    FOLDERS (a file) or NOT_IDS below (words, or another kind of id: a tracker's, a person's), so a field added later
//    cannot slip past; every entry of the tables is one norm reads and keeps; the kinds are layout.json's (LAYOUT_LISTS),
//    and PLACED and TURNED are those norm gives a place and a turn;
// 3. refsOut: references out of a set and only those, each once (an item named twice in one list is one line), with OUT's
//    rule and its words, names given or the records';
// 4. the frame: to the frame and back at the same place unchanged; each quarter turn against three.js (places, turns, a
//    cube's yaw), a sound's own recorded path against the studio's pathTurned, a motion against the studio's motionDelta
//    (spin, sway, bob, pulse the same motion turned, a pulse's unused axis too; wobble and orbit their axis), cut-outs,
//    offsets and other items' paths left alone, k then 4 - k back where it was, every result kept by norm as it is;
//    quarterOf, turnFor, pivotOf;
// 5. files: every file and folder once ('@live' and '' none), refile reaching every one;
// 6. slices P3 and P4 (8 December 2026): LISTS against layout.json's lists, text against the relay's layoutText, a prefab's
//    picture beside it where the relay keeps pictures; refileLayout; a bundle (a ZIP netconv.js writes, read back as the
//    page reads one) carried from one scene to another that has a different file by one of its names (under
//    from-<scene>/), the same file by another (used as it is), a recording by a third (numbered in recordings/) and a data
//    network's folder by a fourth (under from-<scene>/), every record's path rewritten through the same table and kept by
//    norm; bundleRead refusing what is not a bundle's and leaving out a set whose files are not all there; the shelf's card
//    picture (pfCardPic): its own, else its largest model's as before P3, else none; the names a prefab tries when its own
//    is taken (nameTries: Door 2 taken gives Door 3, never Door 2 2); why no picture was taken (pfNoPic: no frame came, nothing
//    of it drawn, its models not loaded);
// 7. slice P5 (8 December 2026), linked copies: a group's link (pf) kept by norm as given, a bad one refused, surviving a
//    save and a reload (the layout's text read back by readLayout); posed against fromFrame (quarter turns) and three.js
//    (another yaw), sized as a group's size, unposed undoing it; poseMoved against a group's move; follow (a new version:
//    ids kept, a new one the same each time, one gone, in place at the copy's pose, references through the copy's ids);
//    handEdits (a member moved alone, a cut-out made, a member added or deleted unlink; a move of the whole copy, a rename
//    or a lock do not); linkCopy (Duplicate keeps the link); idFor;
// 8. P5's fix round: older and behind (versions' stamps), keptOut (a follow's Undo step), and a linked copy's card as built
//    (pfLinkBlocks: follows, held while locked, unlinked, gone; pfPartBlocks; pfSaveWords; pfBehindWords), the scene's state
//    given here. The engine's own behaviour (the rebuild in place as one Undo step, Unlink, a hand edit unlinking through
//    endChange, Duplicate, the asked save of a copy behind its prefab) is the smoke block 'studio prefabs''s, in a browser.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadThree, threeRev } from '../lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const require = createRequire(import.meta.url);
const THREE = loadThree(null, threeRev(), ROOT);
const load = (f, name) => new Function(fs.readFileSync(path.join(HERE, 'engine', f), 'utf8') + `\nreturn ${name};`)();
const PREF = load('prefab.js', 'makePREF')(), IM = load('images.js', 'makeImages')(null);
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const J = x => JSON.stringify(x);

// ---- the studio's own code as built: the top-level statements of stories/studio.js (inside its factory), found by a small
// scanner that knows strings, template literals, regular expressions (build.mjs's rule for a '/') and comments, and the
// statements the names asked for need, taken in the built file's order and run in a scope where three.js is three.js, the
// shell's link gate and the picture reader are given, and anything else outside (the page, HOST) a harmless stand-in
{
  const b = spawnSync(process.execPath, [path.join(HERE, 'build.mjs'), '--check'], { encoding: 'utf8' });
  if (b.status !== 0) { console.log('FAIL stories/studio.js is not what the sources build (run node tools/studio/build.mjs first): ' + (b.stdout + b.stderr).trim()); process.exit(1); }
}
function statements(src) {
  const KW = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
  const at = [0], n = src.length, tpl = [];
  let i = 0, d = 0, prev = '';
  const template = () => {   // (from just after a backtick, or a ${}'s closing brace, to the closing backtick or the next ${)
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; prev = 'str'; return; }
      if (c === '$' && src[i + 1] === '{') { i += 2; tpl.push(d++); prev = '{'; return; }
      i++;
    }
  };
  while (i < n) {
    const c = src[i], e = src[i + 1];
    if (c === '\n') { i++; if (d === 0 && /[A-Za-z_$(]/.test(src[i] || '')) at.push(i); continue; }
    if (c === '/' && e === '/') { const j = src.indexOf('\n', i); i = j < 0 ? n : j; continue; }
    if (c === '/' && e === '*') { const j = src.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === '\'' || c === '"') { let j = i + 1; while (j < n && src[j] !== c) j += src[j] === '\\' ? 2 : 1; i = j + 1; prev = 'str'; continue; }
    if (c === '`') { i++; template(); continue; }
    if (c === '/') {
      if (prev === '' || prev === 'kw' || !['id', 'num', 'str', ')', ']'].includes(prev)) {
        let j = i + 1, cls = false;
        while (j < n && src[j] !== '\n') { const x = src[j]; if (x === '\\') { j += 2; continue; } if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
        j++; while (j < n && /[a-z]/i.test(src[j])) j++;
        i = j; prev = 'str'; continue;
      }
      i++; prev = '/'; continue;
    }
    if (/[A-Za-z_$\u0080-￿]/.test(c)) { let j = i + 1; while (j < n && /[\w$\u0080-￿]/.test(src[j])) j++; const w = src.slice(i, j); i = j; prev = KW.has(w) ? 'kw' : 'id'; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(e))) { let j = i + 1; while (j < n && /[\w.]/.test(src[j])) j++; i = j; prev = 'num'; continue; }
    if ((c === '+' || c === '-') && e === c) { i += 2; prev = 'num'; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if ('([{'.includes(c)) d++;
    else if (')]}'.includes(c)) { d--; if (c === '}' && tpl.length && d === tpl[tpl.length - 1]) { tpl.pop(); i++; template(); continue; } }
    i++; prev = c;
  }
  return at.map((a, k) => src.slice(a, at[k + 1] === undefined ? n : at[k + 1]));
}
// the names a top-level statement declares (a function's, a class's, each const, let or var at its own depth)
function declared(t) {
  let m = /^(?:async\s+)?function\s*\*?\s*([\w$]+)/.exec(t) || /^class\s+([\w$]+)/.exec(t);
  if (m) return [m[1]];
  if (!(m = /^(?:const|let|var)\s+/.exec(t))) return [];
  const out = [];
  let d = 0, q = null, head = true, pat = '';
  for (let k = m[0].length; k < t.length; k++) {
    const c = t[k];
    if (q) { if (c === '\\') k++; else if (c === q) q = null; continue; }
    if (c === '\'' || c === '"' || c === '`') { q = c; continue; }
    if (head) {
      if (d === 0 && /[\w$]/.test(c)) { const w = /^[\w$]+/.exec(t.slice(k))[0]; out.push(w); k += w.length - 1; head = false; continue; }
      if ('{['.includes(c)) { d++; continue; }
      if ('}]'.includes(c)) { if (--d === 0) { out.push(...(pat.replace(/[\w$]+\s*:/g, '').replace(/=[^,}\]]*/g, '').match(/[\w$]+/g) || [])); pat = ''; head = false; } continue; }
      if (d > 0) pat += c;
      continue;
    }
    if ('{(['.includes(c)) d++; else if ('})]'.includes(c)) d--; else if (c === ',' && d === 0) head = true; else if (c === ';' && d === 0) break;
  }
  return out;
}
function studioTake(names) {
  const src = fs.readFileSync(path.join(ROOT, 'stories', 'studio.js'), 'utf8');
  const body = src.slice(src.indexOf('\n') + 1);   // (inside HOST.register('studio', function (HOST) { ... }))
  const all = statements(body).map((t, i) => ({ i, t, names: declared(t) })), by = new Map();
  for (const s of all) for (const x of s.names) { if (by.has(x)) throw new Error(`stories/studio.js declares ${x} twice at its top level`); by.set(x, s); }
  const GIVEN = { THREE, CONV: { IM }, HOST: { link: { why: to => (/^https:\/\/[^/]/.test(to) ? '' : 'not an address the gate takes') } } };
  const want = new Set();
  const visit = x => { const s = by.get(x); if (!s || want.has(s) || x in GIVEN) return; want.add(s); for (const m of s.t.matchAll(/(?<![\w$.])[A-Za-z_$][\w$]*/g)) visit(m[0]); };
  for (const x of names) { if (!by.has(x)) throw new Error(`stories/studio.js declares no ${x} at its top level`); visit(x); }
  const stand = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : typeof k === 'symbol' || k === 'then' ? undefined : stand), apply: () => stand, construct: () => stand });
  const scope = new Proxy(GIVEN, { has: (t, k) => typeof k === 'string' && (k in t || !(k in globalThis)), get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : stand) });
  const text = [...want].sort((a, b) => a.i - b.i).map(s => s.t).join('\n');
  return new Function('__scope', `with (__scope) {\n${text}\nreturn { ${names.join(', ')} };\n}`)(scope);
}
const ST = studioTake(['norm', 'pathTurned', 'motionDelta', 'LAYOUT_LISTS']);
console.log('the studio\'s norm, pathTurned and motionDelta taken from stories/studio.js');

// ---- the scene: every kind, every field norm reads, every branch that reads others (a behaviour of each kind, a path in
// the record and one kept as a file, a live sound, a painting in the record and one kept as a file, an event and a start of
// every kind), and every field that names an item filled. Each record goes through norm first (so the fixture is one norm
// keeps whole: checked)
const Q0 = [0, 0, 0, 1], QY = [0, 0.3827, 0, 0.9239], KEYS = [[0, 0, 0, 0, 0, 0, 0, 1], [1, 0.5, 0.2, -0.25, 0, 0.3827, 0, 0.9239], [2.5, -0.4, 0, 1.2, 0.1, 0.2, 0.3, 0.9274]];
const TRK = { id: 'LHR-00A1', o: [0.1, 0, 0], q: Q0 }, TRAIL = { len: 2, w: 0.03, col: '#ffffff' };
const RAW = [
  ['obja01', 'o', { name: 'Door', file: 'models/door.glb', p: [1, 0, -2], q: QY, s: 1.5, light: 'scan', clip: 'Open', anim: 'once', start: 'shown', idle: 'Rest', strideK: 1.2, faces: 'both', tint: '#ff8800', bright: 1.5,
    cutsLocked: true, behaviour: { kind: 'item', target: 'empa01', speed: 0.5, face: 'them' }, motion: { kind: 'sway', speed: 10, amount: 15, axis: 'x', start: 'always', beat: 1 },
    path: { k: KEYS, play: 'bounce', start: 'shown', speed: 2, sync: 'beat', beats: 4 }, trk: TRK,
    puppet: { on: true, rig: 'any', by: 'member1', map: { hips: 'LHR-00A2', head: '@head' }, cal: { hips: [0, 1, 0, 0, 0, 0, 1], head: [0, 1.6, 0, 0, 0, 0, 1] }, s: 1, floor: 0.01, mirror: 2 },
    press: { do: [{ on: 'shpa01', what: 'show', fade: 'cut' }, { on: 'obja01', what: 'clip', clip: 'Open', how: 'loop' }, { on: 'seqa01', what: 'seq', how: 'once' }], hover: [{ on: 'snda01', what: 'sound', how: 'once' }, { on: 'obja01', what: 'path', how: 'hold' }, { on: 'obja01', what: 'clip', clip: 'Wave', how: 'hold' }],
      send: [{ on: 'press', osc: '/door/press', note: 60, val: 100, ch: 2, hold: true }], who: 'own' },
    stream: [{ v: 'x', min: -2, max: 2, curve: 'inv', smooth: 0.5, hz: 20, cc: 10, wide: true, ch: 2, osc: '/door/x' }, { v: 'speed', note: 64, at: 0.4, vel: 'speed' }, { v: 'y', note: 65, val: 90 }],
    trail: TRAIL, shows: 'ar', grab: true, locked: true }],
  ['objb01', 'o', { name: 'Box', file: 'models/box.glb', p: [-3, 0.5, 1], q: Q0, behaviour: { kind: 'look', who: 'first', range: 4 }, motion: { kind: 'orbit', speed: -4, amount: 0.5, axis: 'z', start: 'shown' },
    path: { src: 'recordings/door-1.json', len: 3.5, n: 105, play: 'loop', start: 'always', speed: 1 }, faces: 'inside' }],
  ['cuba01', 'c', { name: 'Gate', p: [0, 1, 0], yaw: 0.5, size: [1, 2, 1], mode: 'stay', show: ['obja01', 'cubb01'], hide: ['shpa01'], tex: [{ on: 'obja01', mat: 0, slot: 'map', file: 'textures/wood.png' }],
    plays: [{ on: 'obja01', what: 'clip', clip: 'Open', how: 'once', when: 'leave' }, { on: 'snda01', what: 'sound', how: 'loop' }, { on: 'empa01', what: 'path', how: 'hold' }, { on: 'shpa01', what: 'motion', how: 'stop', when: 'leave' }, { on: 'seqa01', what: 'seq', how: 'once' }],
    send: [{ on: 'enter', osc: '/gate/in', cc: 20, val: 127, ch: 0 }, { on: 'leave', note: 61, hold: false }], all: true, key: 'shpa01', stream: [{ v: 'count', note: 70, val: 90, hz: 10 }], locked: true }],
  ['cubb01', 'c', { name: 'Inner', p: [2, 0, 2] }],
  ['snda01', 's', { name: 'Chime', file: 'sounds/chime.ogg', p: [1, 1, 1], vol: 0.8, r: 3, loop: false, start: 'shown', on: 'obja01', bone: 'Handle', o: [0, 0.1, 0.2], sync: 'obja01', skip: 1.5, len: 4,
    path: { k: KEYS, play: 'once', start: 'always', speed: 1 }, stream: [{ v: 'near', cc: 5 }], trail: { len: 1, w: 0.01 }, shows: 'vr', locked: true }],
  ['sndl01', 's', { name: 'Room', file: '@live', p: [0, 1.2, 0], sync: 'obja01', skip: 1, len: 2 }],
  ['sndb01', 's', { name: 'Voice', file: 'sounds/voice.mp3', p: [0.5, 1.5, -0.5], path: { src: 'recordings/voice-1.json', len: 10, n: 300 } }],
  ['cuta01', 'x', { name: 'Hole', on: 'obja01', p: [0, 1, 0], q: QY, size: [0.8, 2, 0.4], locked: true }],
  ['grpa01', 'g', { name: 'Door set', items: ['obja01', 'cuba01', 'snda01', 'shpa01', 'empa01'], locked: true,
    pf: { scene: 'Atelier', path: 'prefabs/Door.json', name: 'Door', saved: '2026-12-07T12:00:00.000Z', kept: '2026-12-08T09:00:00.000Z', at: [1, 0, -2], yaw: 1.5708, s: 1.5, pids: ['pfa001', 'pfa002', 'pfa003'], ids: ['obja01', 'cuba01', 'cuta01'], off: true } }],
  ['shpa01', 'p', { name: 'Ball', shape: 'sphere', p: [3, 0.5, 0], q: QY, size: [0.5, 0.5, 0.5], colour: '#00ff00', look: 'hide',
    behaviour: { kind: 'follow', who: 'nearest', range: 3, dist: 1, speed: 0.6, side: 'behind', face: 'along' }, motion: { kind: 'bob', speed: 15, amount: 0.1, axis: 'x', start: 'always' },
    path: { k: KEYS }, trk: TRK, press: { do: [{ on: 'obja01', what: 'hide' }, { on: 'obja01', what: 'clip', clip: 'Spin', how: 'once' }], hover: [{ on: 'cuba01', what: 'show' }, { on: 'obja01', what: 'clip', clip: 'Wave', how: 'hold' }] },
    stream: [{ v: 'yaw' }], trail: TRAIL, shows: 'ar', grab: true, locked: true }],
  ['shpb01', 'p', { name: 'Plate', shape: 'plane', p: [0, 2, -3], behaviour: { kind: 'wall', at: 'person', who: 'first', range: 2, speed: 1, gap: 0.1 }, motion: { kind: 'pulse', speed: 30, amount: 0.1, axis: 'z' } }],
  ['shpc01', 'p', { name: 'Cone', shape: 'cylinder', p: [0, 0, 3], behaviour: { kind: 'wall' }, motion: { kind: 'spin', speed: 6, axis: 'x' } }],
  ['shpd01', 'p', { name: 'Pup', shape: 'goggles', p: [1, 0, 3], behaviour: { kind: 'item', target: 'empa01' }, path: { src: 'recordings/pup-1.json', len: 2, n: 60 } }],
  ['empa01', 'e', { name: 'Mark', p: [-1, 0, 0], q: QY, behaviour: { kind: 'avoid', who: 'first', range: 2, dist: 1.5, speed: 1, area: 3 }, motion: { kind: 'wobble', speed: 20, amount: 10, axis: 'z', start: 'shown' },
    path: { k: KEYS, play: 'loop' }, trk: TRK, stream: [{ v: 'z', osc: '/mark/z' }], trail: TRAIL, shows: 'vr', locked: true }],
  ['empb01', 'e', { name: 'Tail', p: [-2, 0, 1], behaviour: { kind: 'item', target: 'shpa01' }, path: { src: 'recordings/tail-1.json', len: 4, n: 120, play: 'once' } }],
  ['scra01', 'v', { name: 'Screen', p: [0, 1.5, -4], q: QY, w: 2, look: 'screen', list: ['video/a.mp4', 'sounds/b.mp3'], loop: 'one', vol: 1, r: 4, shuffle: 7, sync: 'own', ctl: 'any', play: { i: 1, on: true, t: 3, at: 1000 }, shows: 'ar', locked: true }],
  ['pnta01', 'd', { name: 'Sketch', p: [1, 1, 1], q: QY, s: 1.2, strokes: [{ b: 'ribbon', c: '#ff0000', w: 0.01, k: [[0, 0, 0, 1, 0, 0, 1], [0.1, 0, 0, 1, 0, 0, 1]] }, { b: 'spray', c: '#00ff00', w: 0.02, k: [[0, 0, 0, 1], [0, 0.1, 0, 0.5]], sd: 5 }], shows: 'vr', locked: true }],
  ['pntb01', 'd', { name: 'Mural', p: [2, 1, 1], src: 'paintings/sketch-1.json', n: 3, pts: 120 }],
  ['seqa01', 'q', { name: 'Flip', len: 8, loop: 'loop', start: 'open', sync: 'own', col: '#46d9ff', beats: 16, locked: true, send: [{ on: 'at', t: 2, osc: '/flip/at', note: 62 }, { on: 'start', cc: 3 }],
    ev: [{ t: 0, on: 'obja01', what: 'clip', clip: 'Open', how: 'once' }, { t: 0.5, on: 'snda01', what: 'sound', how: 'loop' }, { t: 1, on: 'empa01', what: 'path', how: 'hold' }, { t: 1.5, on: 'shpa01', what: 'motion', how: 'stop' },
      { t: 2, on: 'cuba01', what: 'show', fade: 'cut' }, { t: 2.5, on: 'cuta01', what: 'hide' }, { t: 3, on: 'obja01', what: 'tex', mat: 0, slot: 'normalMap', file: 'textures/bump.png' }, { t: 3.5, on: 'objb01', what: 'tex', mat: 1, slot: 'map', file: '' },
      { t: 4, on: 'seqb01', what: 'seq', how: 'stop' }, { t: 4.5, on: 'obja01', what: 'press' }, { t: 5, on: 'cuba01', what: 'send', ev: 'enter' }] }],
  ['seqb01', 'q', { name: 'Other', ev: [{ t: 0, on: 'seqa01', what: 'seq' }] }],
  ['neta01', 'n', { name: 'Small World', near: 1.2, hold: 2, fill: 6, beat: 1, weave: 60, shortcut: 30, nodes: ['obja01', 'shpa01', 'empa01'], start: 'shpa01', board: 'scra01', arch: 'cuba01', bench: 'cubb01',
    on: [{ ev: 'link', on: 'snda01', what: 'sound', how: 'once' }, { ev: 'end', on: 'obja01', what: 'clip', clip: 'Open' }], locked: true }],
  ['lnka01', 'k', { name: 'Site', p: [0, 1.5, 2], q: QY, w: 1, title: 'Stories', text: 'Narrated stories', to: 'https://stories.lbi-netmed.com/', col: '#46d9ff', pic: 'pictures/card.png', shows: 'vr', locked: true }],
  ['dnta01', 'w', { name: 'Memes', p: [4, 1, -1], q: QY, w: 3, src: 'nets/memes', look: 'discs', links: 5000, size: 'deg', color: 'kind', label: 'name', lay: 'force', sync: 'own', kinds: ['a', 'b'], layers: ['x'], hide: ['hub'], marks: false, shows: 'ar', locked: true }],
];
const SCENE = RAW.map(([id, kind, x]) => {
  const rec = ST.norm(kind, x, id);
  ok(rec, `the fixture's ${kind} ${id} is a record norm keeps`);
  return { id, kind, rec: rec || {} };
});
const kindsHere = [...new Set(SCENE.map(x => x.kind))];
const layoutKinds = ST.LAYOUT_LISTS.map(([k]) => k);
ok(J(PREF.KINDS) === J(layoutKinds), 'KINDS are layout.json\'s lists (LAYOUT_LISTS), in their order', J(PREF.KINDS) + ' against ' + J(layoutKinds));
for (const k of layoutKinds) ok(kindsHere.includes(k), `the fixture has a record of kind ${k} (a new kind: add it here and to the tables in prefab.js)`);
// (norm keeps each field the fixture gives it: a field it drops would leave a slot the checks below never fill)
const filled = (list, table) => { for (const k of layoutKinds) for (const p of table[k] || []) { let n = 0; for (const x of list) if (x.kind === k) PREF.each(x.rec, p, () => n++); ok(n > 0, `the fixture fills ${k} ${p}`); } };
filled(SCENE, PREF.REFS); filled(SCENE, PREF.FILES); filled(SCENE, PREF.FOLDERS);
const ids = SCENE.map(x => x.id);

// ---- 1. remap
{
  const before = J(SCENE), map = new Map(ids.map((id, i) => [id, 'm' + String(i).padStart(5, '0')]));
  const out = PREF.remap(SCENE, map), text = J(out);
  ok(J(SCENE) === before, 'remap changes none of the records it is given');
  const left = ids.filter(id => text.includes(id));
  ok(!left.length, 'after remap no old id is left anywhere in the records', left.join(', '));
  let refs = 0, wrong = [];
  out.forEach((y, i) => {
    const x = SCENE[i];
    ok(y.id === map.get(x.id) && y.kind === x.kind, `remap gives ${x.id} its new id`);
    for (const p of PREF.REFS[x.kind]) {
      const a = [], b = [];
      PREF.each(x.rec, p, v => a.push(v)); PREF.each(y.rec, p, v => b.push(v));
      refs += a.length;
      if (J(b) !== J(a.map(v => map.get(v)))) wrong.push(`${x.kind} ${x.id} ${p}: ${J(a)} became ${J(b)}`);
    }
    const again = ST.norm(y.kind, y.rec, y.id);
    ok(again && J(again) === J(y.rec), `norm keeps the remapped ${x.kind} ${x.id} as remap gives it`, J(again));
  });
  ok(!wrong.length, 'each reference names the same item\'s new id', wrong.join('; '));
  // (only the ids change: the records are otherwise the same)
  const back = PREF.remap(out, new Map([...map].map(([a, b]) => [b, a])));
  ok(J(back) === before, 'remapped back, the records are as they were');
  const nk = PREF.remap(SCENE, map, { key: false }), cube = nk.find(y => y.id === map.get('cuba01'));
  ok(cube.rec.key === 'shpa01' && J(cube.rec.show) === J(['obja01', 'cubb01'].map(i => map.get(i))), 'with key false a cube\'s key keeps its old id, and its lists do not');
  const keyLeft = ids.filter(id => J(nk.map(y => (y.kind === 'c' ? Object.assign({}, y.rec, { key: undefined }) : y.rec))).includes(id));
  ok(!keyLeft.length, 'with key false nothing but the key keeps an old id', keyLeft.join(', '));
  const one = J(PREF.remap(SCENE, x => (x === 'obja01' ? 'zzzz01' : undefined)));
  ok(!one.includes('obja01') && one.includes('zzzz01') && ids.filter(id => id !== 'obja01').every(id => one.includes(id)), 'a function as the map; an id it gives nothing for is kept');
  console.log(`remap: ${SCENE.length} records, ${refs} references, every one renamed`);
}

// ---- 2. the tables against norm
// fields norm keeps any short word in that name no item and no file: names, a clip's or a bone's name, words on a card, a
// data network's columns and lists, and other kinds of id (a tracker's serial, a person's member id); '*' every kind's.
// A field norm keeps an id-shaped word or a file's path in that is in none of REFS, FILES, FOLDERS and this list fails
const NOT_IDS = {
  '*': { name: 'its name' },
  o: { clip: 'a clip of its model', idle: 'its standing clip (As it moves)', 'trk.id': 'a tracker\'s serial', 'puppet.by': 'the member wearing it (a person, not an item)',
    'puppet.map.*': 'trackers\' serials, or the wearer\'s own head and hands', 'press.do[].clip': 'a clip\'s name', 'press.hover[].clip': 'a clip\'s name' },
  p: { 'trk.id': 'a tracker\'s serial', 'press.do[].clip': 'a clip\'s name', 'press.hover[].clip': 'a clip\'s name', game: 'the extra a pair of goggles starts (an extra\'s key, extras/<key>/: v373)' },
  e: { 'trk.id': 'a tracker\'s serial' },
  c: { 'plays[].clip': 'a clip\'s name' },
  g: { 'pf.pids[]': 'a linked copy\'s prefab\'s own ids (the records in its file, not this scene\'s items: P5)', 'pf.scene': 'the scene its prefab is in', 'pf.name': 'its prefab\'s name' },
  s: { bone: 'a bone of the model it follows' },
  q: { 'ev[].clip': 'a clip\'s name' },
  n: { 'on[].clip': 'a clip\'s name' },
  k: { title: 'the card\'s words', text: 'the card\'s words' },
  w: { size: 'a column of its nodes', color: 'a column of its nodes', label: 'a column of its nodes', lay: 'a layout\'s name', 'kinds[]': 'link kinds\' names', 'layers[]': 'layers\' names', 'hide[]': 'hub kinds\' names' },
};
const ID_W = 'zq9zq9', FILE_W = ['zq9/zq9.png', 'zq9/zq9.mp4', 'zq9/zq9.glb', 'recordings/zq9.json', 'paintings/zq9.json', 'zq9/zq9'];
// a path read ['tex', 0, 'on'] as a table writes it: 'tex[].on'
const pattern = at => at.reduce((s, k) => (typeof k === 'number' ? s + '[]' : s ? s + '.' + k : String(k)), '');
const listIn = (t, p) => (Array.isArray(t) ? t : Object.keys(t || {})).some(q => q === p || (q.includes('*') && new RegExp('^' + q.split('*').map(s => s.replace(/[.[\]]/g, '\\$&')).join('[^.\\[\\]]+') + '$').test(p)));
// every field norm reads of x (absent ones too: it reads them to know), as paths
function reads(kind, x, id) {
  const log = [], seen = new WeakMap();
  const wrap = (o, at) => {
    if (!o || typeof o !== 'object') return o;
    if (!seen.has(o)) seen.set(o, new Proxy(o, { get(t, k, r) {
      const v = Reflect.get(t, k, r), list = Array.isArray(t);
      if (typeof k !== 'string' || (list ? !/^\d+$/.test(k) : k in Object.prototype)) return v;
      const here = at.concat(list ? [+k] : [k]);
      log.push(here);
      return wrap(v, here);
    } }));
    return seen.get(o);
  };
  ST.norm(kind, wrap(JSON.parse(J(x)), []), id);
  return log;
}
const put = (o, at, v) => { let c = o; for (const k of at.slice(0, -1)) { if (!c[k] || typeof c[k] !== 'object') return false; c = c[k]; } c[at[at.length - 1]] = v; return true; };
{
  const seen = {}, idKeep = {}, fileKeep = {}, add = (m, k, p) => (m[k] || (m[k] = new Set())).add(p);
  let tried = 0;
  for (const [id, kind, x] of RAW) {
    const first = new Map();
    for (const at of reads(kind, x, id)) { const p = pattern(at); if (!first.has(p)) first.set(p, at); }
    for (const [p, at] of first) {
      add(seen, kind, p);
      const keeps = w => { const y = JSON.parse(J(x)); if (!put(y, at, w)) return false; tried++; const r = ST.norm(kind, y, id); return !!r && J(r).includes(w); };
      if (keeps(ID_W)) add(idKeep, kind, p);
      if (FILE_W.filter(keeps).length) add(fileKeep, kind, p);
    }
  }
  const inTables = (k, p) => listIn(PREF.REFS[k], p) || listIn(PREF.FILES[k], p) || listIn(PREF.FOLDERS[k], p), words = (k, p) => listIn(NOT_IDS[k], p) || listIn(NOT_IDS['*'], p);
  for (const k of layoutKinds) {
    const I = idKeep[k] || new Set(), F = fileKeep[k] || new Set();
    for (const p of I) ok(inTables(k, p) || words(k, p), `${k} ${p}: norm keeps an item's id in it, and it is in none of REFS, FILES and FOLDERS (tools/studio/engine/prefab.js) nor NOT_IDS here: if it names an item, add it to REFS and OUT; if a file, to FILES; else to NOT_IDS, saying why`);
    for (const p of F) ok(listIn(PREF.FILES[k], p) || listIn(PREF.FOLDERS[k], p) || words(k, p), `${k} ${p}: norm keeps a file's path in it, and it is in neither FILES nor FOLDERS (tools/studio/engine/prefab.js) nor NOT_IDS here: if it names a file of the scene, add it to FILES (a folder: FOLDERS); else to NOT_IDS, saying why`);
    for (const p of PREF.REFS[k]) ok(I.has(p) && !F.has(p), `REFS ${k} ${p} is a field norm keeps an item's id in, and no file's path`);
    for (const p of PREF.FILES[k].concat(PREF.FOLDERS[k])) ok(F.has(p), `FILES or FOLDERS ${k} ${p} is a field norm keeps a file's path in`);
    for (const p of Object.keys(NOT_IDS[k] || {})) ok([...I, ...F].some(q => listIn([p], q)), `NOT_IDS ${k} ${p} is a field norm keeps words in (else take it out of the list)`);
    ok(I.has('name') && F.has('name'), `${k}: norm keeps words in its name ('*' in NOT_IDS)`);
    const tables = [PREF.REFS[k], PREF.FILES[k], PREF.FOLDERS[k], Object.keys(NOT_IDS[k] || {}).concat(Object.keys(NOT_IDS['*']))].map(t => new Set(t));
    const twice = [...(seen[k] || [])].filter(p => tables.filter(t => listIn([...t], p)).length > 1);
    ok(!twice.length, `${k}: no field in two of REFS, FILES, FOLDERS and NOT_IDS`, twice.join(', '));
  }
  // what becomes of each reference out of a set: a rule for every field of REFS, and none for another
  const refKeys = layoutKinds.flatMap(k => PREF.REFS[k].map(p => k + ' ' + p));
  ok(J([...refKeys].sort()) === J(Object.keys(PREF.OUT).sort()), 'OUT has a rule for every field of REFS, and only for those', J(refKeys.filter(r => !PREF.OUT[r])) + ' ' + J(Object.keys(PREF.OUT).filter(r => !refKeys.includes(r))));
  // the kinds placed and turned in the scene's frame are those norm gives a place and a turn (a cut-out's are its object's)
  const all = (k, f) => SCENE.filter(x => x.kind === k).every(x => f(x.rec));
  const placed = layoutKinds.filter(k => k !== 'x' && all(k, r => Array.isArray(r.p))), turned = layoutKinds.filter(k => k !== 'x' && all(k, r => Array.isArray(r.q)));
  ok(J(PREF.PLACED) === J(placed), 'PLACED: the kinds with a place (but cut-outs)', J(placed));
  ok(J(PREF.TURNED) === J(turned), 'TURNED: the kinds with a turn (but cut-outs)', J(turned));
  ok(layoutKinds.filter(k => all(k, r => typeof r.yaw === 'number')).join() === 'c', 'only a cube has a yaw');
  const n = Object.values(seen).reduce((a, s) => a + s.size, 0), nI = Object.values(idKeep).reduce((a, s) => a + s.size, 0), nF = Object.values(fileKeep).reduce((a, s) => a + s.size, 0);
  console.log(`the tables against norm: ${n} fields read in ${layoutKinds.length} kinds, ${tried} records tried, ${nI} keep an id-shaped word, ${nF} a file's path; every one placed`);
}

// ---- 3. refsOut
{
  const set = ['obja01', 'cuba01', 'snda01', 'cuta01', 'seqa01'], out = PREF.refsOut(SCENE, set);
  const has = (id, field, to) => out.find(e => e.id === id && e.field === field && e.to === to);
  ok(out.length === 11, 'refsOut: the 11 references out of the set, each once', J(out.map(e => `${e.id} ${e.field} ${e.to}`)));
  ok(out.every(e => set.includes(e.id) && !set.includes(e.to)), 'refsOut: only references from the set to items outside it');
  const key = has('cuba01', 'key', 'shpa01');
  ok(key && key.left === 'field' && J(key.drop) === J(['key']) && key.say === 'Gate\'s key (Ball) is outside the group', 'a cube\'s key outside: dropped, said', J(key));
  const beh = has('obja01', 'behaviour.target', 'empa01');
  ok(beh && beh.left === 'field' && J(beh.drop) === J(['behaviour']) && beh.say === 'Door no longer follows Mark, outside the group', 'a behaviour following an item outside: dropped, said', J(beh));
  const pr = has('obja01', 'press.do[].on', 'shpa01');
  ok(pr && pr.left === 'entry' && pr.say === 'pressing Door no longer acts on Ball, outside the group', 'a press entry on an item outside: that entry, said', J(pr));
  const seq = has('seqa01', 'ev[].on', 'objb01');
  ok(seq && seq.left === 'record' && seq.say === 'the sequence Flip, which also acts on Box outside the group', 'a sequence acting on an item outside: left out, said', J(seq));
  ok(has('seqa01', 'ev[].on', 'seqb01') && has('cuba01', 'show[]', 'cubb01') && has('cuba01', 'hide[]', 'shpa01') && has('cuba01', 'plays[].on', 'empa01') && has('cuba01', 'plays[].on', 'shpa01') && has('seqa01', 'ev[].on', 'empa01') && has('seqa01', 'ev[].on', 'shpa01'), 'the other references out: a sequence started, a cube\'s lists and starts, a sequence\'s events');
  const snd = PREF.refsOut(SCENE, new Set(['snda01']), { names: new Map([['obja01', 'Front door']]), where: 'the prefab' });
  ok(snd.length === 2 && snd[0].say === 'Chime no longer follows Front door and sounds where it is now' && J(snd[0].drop) === J(['on', 'bone', 'o']) && snd[1].say === 'Chime no longer plays with Front door\'s recorded path' && J(snd[1].drop) === J(['sync', 'skip', 'len']),
    'a sound following an item outside, and playing with its path: its fields dropped, said with the names given', J(snd));
  const lone = PREF.refsOut([{ id: 'aaaaa1', kind: 's', rec: { name: 'Hum', file: 'a.ogg', p: [0, 0, 0], on: 'bbbbb2' } }], ['aaaaa1']);
  ok(lone.length === 1 && lone[0].say === 'Hum no longer follows an item and sounds where it is now', 'an item named nowhere is "an item"', J(lone));
  const net = PREF.refsOut(SCENE, ['neta01']);
  ok(net.length === 9 && net.every(e => e.left === 'record' && e.say.startsWith('the network Small World, which also names ')), 'a network naming items outside: left out, each named', J(net.map(e => e.field + ' ' + e.to)));
  ok(!PREF.refsOut(SCENE, ids).length, 'the whole scene refers to nothing outside it');
  // (one line for an outside item named twice in one list: the list is for the words, not for what P1 leaves out)
  const twice = SCENE.find(x => x.id === 'shpa01').rec.press.do.filter(e => e.on === 'obja01').length;
  const shp = PREF.refsOut(SCENE, ['shpa01']).filter(e => e.field === 'press.do[].on' && e.to === 'obja01');
  ok(twice === 2 && shp.length === 1, 'refsOut: an outside item two press entries name is one line', `${twice} entries, ${shp.length} lines`);
  console.log(`refsOut: ${out.length} references out of a set of ${set.length}, a sound's two, a network's nine`);
}

// ---- 4. the frame
{
  const Y = new THREE.Vector3(0, 1, 0), near = (a, b, e) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= e);
  const sameTurn = (a, b, e) => near(a, b, e) || near(a, b.map(v => -v), e);
  const placed = SCENE.filter(x => PREF.PLACED.includes(x.kind)), pivot = PREF.pivotOf(placed.map(x => x.rec.p));
  const mean = i => placed.reduce((a, x) => a + x.rec.p[i], 0) / placed.length;
  ok(pivot[1] === 0 && Math.abs(pivot[0] - mean(0)) < 6e-4 && Math.abs(pivot[2] - mean(2)) < 6e-4, 'pivotOf: the mean of the places, on the floor', J(pivot));
  const T = PREF.toFrame(SCENE, pivot);
  ok(T.every((y, i) => (PREF.PLACED.includes(y.kind) ? near(y.rec.p, [SCENE[i].rec.p[0] - pivot[0], SCENE[i].rec.p[1], SCENE[i].rec.p[2] - pivot[2]], 1e-9) : J(y.rec) === J(SCENE[i].rec))), 'toFrame: each place from the pivot, heights kept; a cut-out, a group, a sequence and a network as they were');
  ok(J(PREF.fromFrame(T, pivot, 0)) === J(SCENE), 'to the frame and back at the same place, unturned: the records as they were');
  const D = (mo, t) => { const m = new THREE.Matrix4(); ST.motionDelta({ kind: 'e' }, mo, t, new THREE.Matrix4(), m); return m.elements; };
  const AX = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  let motions = 0;
  for (const k of [0, 1, 2, 3]) {
    const th = k * Math.PI / 2, rq = new THREE.Quaternion().setFromAxisAngle(Y, th), at = [0.25, 0, -1.5], A = PREF.fromFrame(T, at, k);
    A.forEach((y, i) => {
      const x = T[i], r = x.rec, s = y.rec, what = `turned ${k} quarter${k === 1 ? '' : 's'}, ${x.kind} ${x.id}`;
      const again = ST.norm(y.kind, s, y.id);
      ok(again && J(again) === J(s), `${what}: norm keeps it as it is`, J(again));
      if (!PREF.PLACED.includes(x.kind)) { ok(J(s) === J(r), `${what}: unchanged`); return; }
      const v = new THREE.Vector3().fromArray(r.p).applyAxisAngle(Y, th);
      ok(near(s.p, [v.x + at[0], v.y + at[1], v.z + at[2]], 1e-9), `${what}: its place as three.js turns it`, J(s.p));
      if (PREF.TURNED.includes(x.kind)) ok(sameTurn(s.q, rq.clone().multiply(new THREE.Quaternion().fromArray(r.q)).toArray(), 1.5e-4), `${what}: its turn as three.js turns it`, J(s.q));
      if (x.kind === 'c') { const d = Math.atan2(Math.sin(s.yaw - r.yaw - th), Math.cos(s.yaw - r.yaw - th)); ok(Math.abs(d) < 1.5e-4 && Math.abs(s.yaw) <= 3.1416, `${what}: its yaw a quarter on each time, within a half turn`, s.yaw); }
      if (x.kind === 's' && r.path && r.path.k) ok(J(s.path) === J(ST.pathTurned(r.path, rq.toArray())), `${what}: its own recorded path as the studio's pathTurned turns it`, J(s.path.k[1]));
      else if (r.path) ok(J(s.path) === J(r.path), `${what}: its recorded path (in its own frame, or a file) left alone`);
      if (r.o) ok(J(s.o) === J(r.o), `${what}: its offset on what it follows left alone`);
      if (r.motion) {
        const m = r.motion, n = s.motion;
        motions++;
        if (['spin', 'sway', 'bob', 'pulse'].includes(m.kind)) {
          const R = new THREE.Matrix4().makeRotationY(th), Ri = R.clone().invert();
          const bad = [0.3, 1.7, 4.1, 9.5].filter(t => !near(new THREE.Matrix4().fromArray(R.elements).multiply(new THREE.Matrix4().fromArray(D(m, t))).multiply(Ri).elements, D(n, t), 1e-9));
          ok(!bad.length, `${what}: its ${m.kind} (axis ${m.axis}) turned is its new ${n.kind} (axis ${n.axis}, speed ${n.speed}) as the studio's motionDelta draws it`, J(bad));
          // (a pulse's axis is unused while it pulses but kept when the motion card changes its kind: turned with the rest)
          if (m.kind === 'pulse') { const a = PREF.turnP(AX[m.axis], k), b = AX[n.axis]; ok((near(a, b, 0) || near(a, b.map(c => -c), 0)) && n.speed === m.speed, `${what}: its pulse's speed kept, its axis turned with it`, J(n)); }
        } else {
          const a = PREF.turnP(AX[m.axis], k), b = AX[n.axis];
          ok((near(a, b, 0) || near(a, b.map(c => -c), 0)) && Math.abs(n.speed) === Math.abs(m.speed) && n.amount === m.amount, `${what}: its ${m.kind}'s axis turned with it`, J(n));
        }
      }
    });
    // (turned k, then 4 - k: back where it was, turns to within their rounding)
    const B = PREF.fromFrame(PREF.fromFrame(T, [0, 0, 0], k), [0, 0, 0], 4 - k), drift = [];
    B.forEach((y, i) => {
      const r = T[i].rec, s = y.rec;
      if (r.p && !near(s.p, r.p, 0)) drift.push(y.id + ' p');
      if (r.q && !sameTurn(s.q, r.q, 2e-4)) drift.push(y.id + ' q');
      if (typeof r.yaw === 'number' && Math.abs(Math.atan2(Math.sin(s.yaw - r.yaw), Math.cos(s.yaw - r.yaw))) > 2e-4) drift.push(y.id + ' yaw');
      if (r.motion && J(s.motion) !== J(r.motion)) drift.push(y.id + ' motion');
      if (r.path && r.path.k && !s.path.k.every((e, j) => near(e.slice(0, 4), r.path.k[j].slice(0, 4), 0) && sameTurn(e.slice(4), r.path.k[j].slice(4), 2e-4))) drift.push(y.id + ' path');
    });
    ok(!drift.length, `turned ${k} and then ${4 - k} quarters: back where it was`, drift.join(', '));
  }
  // which way a prefab faces: +z 0, +x 1, -z 2, -x 3; turned by turnFor, the side saved as its front faces the one placing it
  const dir = q => PREF.turnP([0, 0, 1], q);
  for (let g = 0; g < 4; g++) {
    ok(PREF.quarterOf(dir(g)[0], dir(g)[2]) === g && PREF.quarterOf(dir(g)[0] * 3 + 0.4 * dir(g)[2], dir(g)[2] * 3 + 0.4 * dir(g)[0]) === g, `quarterOf: ${J(dir(g))} and near it is quarter ${g}`);
    for (let f = 0; f < 4; f++) ok(J(PREF.turnP(dir(f), PREF.turnFor(f, dir(g)[0], dir(g)[2]))) === J(dir(g)), `turnFor: a front saved as ${f}, faced along ${J(dir(g))}`);
  }
  ok(J(PREF.turnP([1, 2, 3], 1)) === J([3, 2, -1]) && J(PREF.turnP([1, 2, 3], -1)) === J(PREF.turnP([1, 2, 3], 3)) && J(PREF.turnP([0, 1, 0], 2)) === J([0, 1, 0]), 'turnP: a quarter takes +x to -z, as three.js; -1 is 3; no -0');
  console.log(`the frame: to it and back, four turns against three.js, the studio's pathTurned and motionDelta (${motions} motions), and back again`);
}

// ---- 5. files
{
  const L = PREF.files(SCENE), want = [['models/box.glb', false], ['models/door.glb', false], ['nets/memes', true], ['paintings/sketch-1.json', false], ['pictures/card.png', false], ['recordings/door-1.json', false],
    ['recordings/pup-1.json', false], ['recordings/tail-1.json', false], ['recordings/voice-1.json', false], ['sounds/b.mp3', false], ['sounds/chime.ogg', false], ['sounds/voice.mp3', false],
    ['textures/bump.png', false], ['textures/wood.png', false], ['video/a.mp4', false]].map(([path, folder]) => ({ path, folder }));
  ok(J(L) === J(want), 'files: every file and the data network\'s folder, each once, sorted; neither \'@live\' nor \'\'', J(L));
  // (each renamed in its own folder: a recording stays under recordings/ and a painting under paintings/, or norm refuses it)
  const ren = new Map(L.map((f, i) => [f.path, f.path.replace(/[^/]*$/, b => `m${i}-${b}`)])), R = PREF.refile(SCENE, ren), text = J(R);
  ok(!L.some(f => text.includes('"' + f.path + '"')), 'refile: no old path is left', L.filter(f => text.includes('"' + f.path + '"')).map(f => f.path).join(', '));
  ok(J(PREF.files(R).map(f => f.path).sort()) === J([...ren.values()].sort()), 'refile: every path renamed, the folder too');
  ok(R.find(x => x.id === 'sndl01').rec.file === '@live' && R.find(x => x.id === 'seqa01').rec.ev.some(e => e.what === 'tex' && e.file === ''), 'refile: \'@live\' and \'\' left as they are');
  ok(J(R.map(x => x.rec.name)) === J(SCENE.map(x => x.rec.name)) && J(PREF.refile(SCENE, new Map())) === J(SCENE), 'refile: nothing else changes; a path the map has no name for is kept');
  ok(R.every(x => { const r = ST.norm(x.kind, x.rec, x.id); return r && J(r) === J(x.rec); }), 'refile: norm keeps every record as refile gives it');
  console.log(`files: ${L.length} files and folders, every one renamed by refile`);
}

// ---- 6. P3 and P4: the picture's place, the file's text, a bundle carried between scenes
{
  const RS = await import('../../relay/scenes.mjs'), T = studioTake(['freeName', 'safeSeg', 'pfCardPic', 'PV', 'STU', 'pvPath']);
  ok(J(Object.entries(PREF.LISTS).sort()) === J(ST.LAYOUT_LISTS.map(x => x.slice()).sort()), 'LISTS: layout.json\'s lists, each kind\'s');
  // (the file: a layout's text as the relay writes one, read back the same)
  const lists = {};
  for (const x of SCENE) { const ln = PREF.LISTS[x.kind]; (lists[ln] = lists[ln] || []).push(Object.assign({ id: x.id }, x.rec)); }
  const FILE = Object.assign({ studio: 1, prefab: 1, name: 'Door set', saved: '2026-12-08T10:00:00.000Z', from: 'atelier', front: 1, box: [2, 1.5, 1] }, lists, { files: PREF.files(SCENE).map(f => Object.assign({ path: f.path, bytes: 10 }, f.folder ? { folder: true } : {})) });
  ok(PREF.text(FILE) === RS.layoutText(FILE) && J(JSON.parse(PREF.text(FILE))) === J(FILE) && PREF.text({}) === RS.layoutText({}), 'text: the relay\'s layoutText, read back the same');
  const pic = PREF.picOf('prefabs/Door set.json');
  ok(pic === 'previews/prefabs/Door set.json.jpg' && RS.isPreview(pic) && RS.kindAt(pic) === 'preview' && !RS.uploadPath(pic).error && RS.uploadPath(pic).max === RS.MAX_PREVIEW, 'picOf: previews/<its path>.jpg, a picture the relay takes (at most 200 KB) and lists as one', J(RS.uploadPath(pic)));
  ok(T.pvPath('prefabs/Door.json') === PREF.picOf('prefabs/Door.json'), 'picOf: the studio\'s pvPath, the same place');
  // (refileLayout: the lists and the files list through one map; nothing else changes)
  // (each renamed in its own folder, as 5: a recording and a painting keep to theirs)
  const L0 = PREF.files(SCENE), mv = p => p.replace(/[^/]*$/, b => 'm-' + b), ren = new Map(L0.map(f => [f.path, mv(f.path)]));
  const RF = PREF.refileLayout(FILE, ren), back = [];
  for (const [k, ln] of Object.entries(PREF.LISTS)) for (const r of RF[ln] || []) back.push({ id: r.id, kind: k, rec: (({ id, ...q }) => q)(r) });
  ok(J(PREF.files(back).map(f => f.path).sort()) === J(L0.map(f => mv(f.path)).sort()) && J(RF.files.map(f => f.path)) === J(L0.map(f => mv(f.path))), 'refileLayout: every record\'s file and folder and the files list through the map');
  ok(RF.name === FILE.name && RF.front === FILE.front && J(RF.box) === J(FILE.box) && FILE.files[0].path === L0[0].path && J(Object.keys(RF)) === J(Object.keys(FILE)), 'refileLayout: the rest as it was, in its order; the file given unchanged');
  ok(back.every(x => { const r = ST.norm(x.kind, x.rec, x.id); return r && J(r) === J(x.rec); }), 'refileLayout: norm keeps every record as it gives it');

  // (scene A's files: each a few bytes of its own; a data network's folder two files)
  const bytes = s => new Uint8Array(Buffer.from(s)), A = new Map();
  for (const f of L0) { if (f.folder) { A.set(f.path + '/nodes.tsv', bytes('id\tname\n1\tA\n')); A.set(f.path + '/pack.json', bytes('{"v":2}')); } else A.set(f.path, bytes('A:' + f.path)); }
  A.set(PREF.picOf('models/door.glb'), bytes('jpeg door'));
  const sets = L0.map(f => (f.folder ? { main: f.path, folder: true, list: [...A.keys()].filter(p => p.startsWith(f.path + '/')) } : { main: f.path, list: [f.path] }));
  const index = PREF.bundleOf({ prefab: 'prefabs/Door set.json', pic: pic, from: 'atelier', made: '2026-12-08T10:00:00.000Z', sets, pics: { 'models/door.glb': PREF.picOf('models/door.glb') } });
  const C = load('netconv.js', 'makeNETC')(null, {}), ib = bytes(JSON.stringify(index)), fb = bytes(PREF.text(FILE));
  const entries = [[PREF.BUNDLE, ib], ['prefabs/Door set.json', fb], ...[...A].filter(([p]) => !p.startsWith('previews/')), [PREF.picOf('models/door.glb'), A.get(PREF.picOf('models/door.glb'))], [pic, bytes('jpeg prefab')]];
  const list = entries.map(([p, d]) => ({ path: p, size: d.length, crc: C.crc32(d, 0), data: d }));
  const zip = Buffer.concat(C.zipParts(list).map(x => (typeof x === 'number' ? list[x].data : x)));
  const src = await C.zipSource('Door set', async (o, n) => new Uint8Array(zip.subarray(o, o + n)), zip.length).open();
  ok(J(src.list) === J(list.map(x => x.path)), 'the bundle: a ZIP of every file at its path, bundle.json first');
  const m = PREF.bundleRead(JSON.parse(await src.text(PREF.BUNDLE)), src.list);
  ok(!m.why && m.prefab === 'prefabs/Door set.json' && m.pic === pic && m.from === 'atelier' && J(m.sets) === J(sets.map(S => Object.assign({ main: S.main, folder: !!S.folder, list: S.list }))) && J(m.pics) === J({ 'models/door.glb': PREF.picOf('models/door.glb') }), 'bundleRead: its prefab, picture, sets and the models\' pictures', J(m));
  let same = true;
  for (const [p, d] of entries) if (J([...(await src.bytes(p))]) !== J([...d])) same = false;
  ok(same, 'the bundle: each entry read back byte for byte');
  // (bundleRead: what it refuses and what it leaves out)
  const R0 = x => PREF.bundleRead(x, src.list);
  ok(R0(null).why && R0({ studio: 1 }).why && R0(Object.assign({}, index, { prefab: 'layout.json' })).why && R0(Object.assign({}, index, { prefab: 'prefabs/Gone.json' })).why, 'bundleRead: refuses what is not a bundle\'s, a prefab not under prefabs/ or not in the ZIP');
  const odd = R0(Object.assign({}, index, { pic: 'previews/x.jpg', pics: { 'models/box.glb': 'previews/models/door.glb.jpg' }, sets: index.sets.concat([{ main: 'models/gone.glb', list: ['models/gone.glb'] }, { main: '../up.glb', list: ['../up.glb'] }, { main: 'nets/memes', folder: true, list: ['models/box.glb'] }]) }));
  ok(odd.pic === '' && J(odd.pics) === '{}' && J(odd.sets) === J(m.sets), 'bundleRead: a set whose files are not all there, a path out of the scene, a folder set with a file outside it, a picture not beside its own: left out', J(odd));

  // (scene B: box.glb another file, sounds/b.mp3 the same, a recording by the name of one, the data network's folder taken)
  const B = new Map([['models/box.glb', bytes('B: another box')], ['sounds/b.mp3', A.get('sounds/b.mp3')], ['recordings/door-1.json', bytes('B: its own')], ['nets/memes/nodes.tsv', bytes('B: its own net')], ['layout.json', bytes('{}')]]);
  const asked = [];
  const Lg = await PREF.lodge(m.sets, { from: 'atelier', seg: T.safeSeg, free: T.freeName, has: q => B.has(q),
    same: async pairs => { asked.push(...pairs); const out = []; for (const [p, q] of pairs) out.push(J([...(await src.bytes(p))]) === J([...B.get(q)])); return out; } });
  const want = { 'models/box.glb': 'from-atelier/models/box.glb', 'nets/memes': 'from-atelier/nets/memes', 'recordings/door-1.json': 'recordings/door-1 2.json' };
  ok(J(Object.fromEntries([...Lg.map].sort())) === J(want), 'lodge: another box.glb under from-atelier/, the folder too, the recording numbered in recordings/', J([...Lg.map]));
  ok(J(Lg.kept) === J(['sounds/b.mp3']) && Lg.moved === 3 && !Lg.copy.some(c => c.to === 'sounds/b.mp3' || B.has(c.to)) && Lg.copy.length === [...A.keys()].filter(p => !p.startsWith('previews/')).length - 1, 'lodge: the same sounds/b.mp3 used as it is, nothing copied over a file B has', J(Lg.copy));
  ok(asked.every(([p, q]) => B.has(q)), 'lodge: only files B has are compared');
  // (the prefab rewritten through that table: every record's path one B now has, norm keeping each)
  const B2 = new Set([...B.keys(), ...Lg.copy.map(c => c.to)]), RB = PREF.refileLayout(JSON.parse(await src.text(m.prefab)), Lg.map), recs = [];
  for (const [k, ln] of Object.entries(PREF.LISTS)) for (const r of RB[ln] || []) recs.push({ id: r.id, kind: k, rec: (({ id, ...q }) => q)(r) });
  const need = PREF.files(recs);
  ok(need.every(f => (f.folder ? [...B2].some(q => q.startsWith(f.path + '/')) : B2.has(f.path))) && need.some(f => f.path === 'from-atelier/models/box.glb') && need.some(f => f.path === 'sounds/b.mp3'), 'the prefab rewritten: every file and folder it names is in B', J(need.filter(f => !(f.folder ? [...B2].some(q => q.startsWith(f.path + '/')) : B2.has(f.path)))));
  ok(recs.every(x => { const r = ST.norm(x.kind, x.rec, x.id); return r && J(r) === J(x.rec); }) && recs.length === SCENE.length, 'the prefab rewritten: norm keeps every record');
  let cp = true;
  for (const c of Lg.copy) if (J([...(await src.bytes(c.from))]) !== J([...A.get(c.from)])) cp = false;
  ok(cp, 'each copy is A\'s file, byte for byte');
  // (into a scene that holds none of them: every set at its own path, nothing moved)
  const L2 = await PREF.lodge(m.sets, { from: 'atelier', seg: T.safeSeg, free: T.freeName, has: () => false, same: async () => [] });
  ok(!L2.map.size && !L2.moved && L2.copy.every(c => c.from === c.to), 'lodge: into an empty scene, every file at its own path');

  // (the card: its own picture, else its largest model's, else none)
  T.STU.fileMap = new Map([['prefabs/Door.json', {}], ['models/door.glb', {}]]);
  T.PV.files = new Map([['previews/prefabs/Door.json.jpg', { path: 'previews/prefabs/Door.json.jpg', at: 1 }]]);
  T.PV.img = new Map(); T.PV.mem = new Map();
  ok(J(T.pfCardPic('prefabs/Door.json', { pic: 'models/door.glb' })) === J(['prefabs/Door.json']), 'the card: its own picture');
  T.PV.img.set('previews/prefabs/Door.json.jpg', { state: 'failed' });
  ok(J(T.pfCardPic('prefabs/Door.json', { pic: 'models/door.glb' })) === J(['models/door.glb']), 'the card: its picture unreadable, its largest model\'s');
  T.PV.files = new Map();
  ok(J(T.pfCardPic('prefabs/Door.json', { pic: 'models/door.glb' })) === J(['models/door.glb']) && T.pfCardPic('prefabs/Door.json', { pic: 'models/gone.glb' }) === undefined && T.pfCardPic('prefabs/Door.json', { pic: '' }) === undefined, 'the card: a prefab saved before P3, its largest model\'s picture, else none (PREFAB)');
  T.PV.mem.set('prefabs/Door.json', { state: 'ready' });
  ok(J(T.pfCardPic('prefabs/Door.json', { pic: '' })) === J(['prefabs/Door.json']), 'the card: one made on this page only');
  // (the names tried when its own is taken: a save in a headset, a bundle brought in; review of P4: Door 2 gave Door 2 2)
  const NT = PREF.nameTries, first3 = x => J(NT(x).slice(0, 3));
  ok(first3('Door') === J(['Door', 'Door 2', 'Door 3']) && first3('Door 2') === J(['Door 2', 'Door 3', 'Door 4']) && first3('Door 99') === J(['Door 99', 'Door 100', 'Door 101']), 'nameTries: Door, Door 2, Door 3; one numbered goes on from its number', J([NT('Door 2').slice(0, 3)]));
  ok(first3('Room 101') === J(['Room 101', 'Room 101 2', 'Room 101 3']) && first3('Level 1') === J(['Level 1', 'Level 1 2', 'Level 1 3']) && first3('2') === J(['2', '2 2', '2 3']), 'nameTries: another number is part of its name');
  ok(['Door', 'Door 7', 'Room 101'].every(x => NT(x).length === 100 && new Set(NT(x)).size === 100), 'nameTries: 100 names, each once');
  // (why no picture was taken, in the save's words)
  const NP = studioTake(['pfNoPic']).pfNoPic;
  ok(NP([{ kind: 'o', model: {} }], { ran: false }) === 'no frame came from the headset within 5 s', 'pfNoPic: no frame came (a headset\'s view hidden)');
  ok(NP([{ kind: 's' }, { kind: 'e' }, { kind: 'c' }, { kind: 'g' }], { ran: true }) === 'no object, shape, screen, painting, link card or data network of it is drawn here', 'pfNoPic: sounds, empties, cubes and groups alone');
  ok(NP([{ kind: 'o', model: null }], { ran: true }) === 'its model did not load here' && NP([{ kind: 'o', model: null }, { kind: 'o', model: null }, { kind: 's' }], { ran: true }) === 'its models did not load here', 'pfNoPic: its models not loaded');
  ok(NP([{ kind: 'o', model: {} }, { kind: 'p' }], { ran: true }) === 'nothing of it could be drawn here', 'pfNoPic: drawn, nothing seen');
  console.log(`P3 and P4: the file's text and picture, a bundle of ${list.length} entries (${zip.length} bytes) carried into a scene with ${Lg.moved} names taken, ${Lg.copy.length} files copied, ${Lg.kept.length} used as it is`);
}

// ---- 7. P5 (8 December 2026): linked copies, the plain parts and the link's record
{
  const T7 = studioTake(['readLayout', 'GROUP_KINDS']), Y = new THREE.Vector3(0, 1, 0), near = (a, b, e) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= e);
  const sameTurn = (a, b, e) => near(a, b, e) || near(a, b.map(v => -v), e), keeps = x => { const r = ST.norm(x.kind, x.rec, x.id); return !!r && J(r) === J(x.rec); };
  ok(J(PREF.MEMBERS) === J(T7.GROUP_KINDS), 'MEMBERS: the studio\'s GROUP_KINDS');
  // (the link's record: norm keeps it as given, the same again; a bad one makes the group bad; a pair with a bad id dropped)
  const G = RAW.find(x => x[0] === 'grpa01')[2], g1 = ST.norm('g', G, 'grpa01');
  ok(g1 && g1.pf && J(g1.pf) === J(Object.assign({}, G.pf, { yaw: 1.5708 })) && J(ST.norm('g', g1, 'grpa01')) === J(g1) && J(Object.keys(g1)) === J(['name', 'items', 'pf', 'locked']), 'norm keeps a group\'s link as given, the same again, before its lock', J(g1 && g1.pf));
  const bad = f => ST.norm('g', Object.assign({}, G, { pf: Object.assign({}, G.pf, f) }), 'grpa01');
  ok([{ path: 'layout.json' }, { path: 'prefabs/x.glb' }, { scene: 'a/b' }, { saved: 'yesterday' }, { kept: '' }, { at: [0, 0] }, { yaw: 'x' }, { s: 0 }, { pids: ['pfa001'] }, { off: 1 }].every(f => bad(f) === null) && ST.norm('g', Object.assign({}, G, { pf: 'x' }), 'grpa01') === null,
    'norm: a link with a path that is no prefab\'s, a bad scene, stamp, pose, unpaired lists or a bad off makes the group bad');
  const odd = bad({ yaw: 4.7124, s: 2.0000004, at: [1.00049, 0, -2], pids: ['pfa001', 'pfa002', 'pfa003', 'pfa004'], ids: ['obja01', 'NOT AN ID', 'obja01', 'cuba01'], kept: undefined, off: false, name: undefined });
  ok(odd && odd.pf.yaw === -1.5708 && odd.pf.s === 2 && J(odd.pf.at) === J([1, 0, -2]) && J(odd.pf.pids) === J(['pfa001', 'pfa004']) && J(odd.pf.ids) === J(['obja01', 'cuba01']) && !('kept' in odd.pf) && !('off' in odd.pf) && odd.pf.name === 'Door', 'norm: a yaw past a half turn wrapped, the place to the mm, a pair with a bad or repeated id dropped, off false and no name (its path\'s) taken so', J(odd && odd.pf));
  ok(J(ST.norm('g', { name: 'G', items: ['obja01'] }, 'g00001')) === J({ name: 'G', items: ['obja01'] }), 'norm: a group without a link has none');
  // (the link survives a save and a reload: the layout's text, read back by the studio's readLayout)
  const lay = { studio: 1, scene: 'test', objects: SCENE.filter(x => x.kind === 'o').map(x => Object.assign({ id: x.id }, x.rec)), cubes: SCENE.filter(x => x.kind === 'c').map(x => Object.assign({ id: x.id }, x.rec)), sounds: SCENE.filter(x => x.kind === 's').map(x => Object.assign({ id: x.id }, x.rec)),
    shapes: SCENE.filter(x => x.kind === 'p').map(x => Object.assign({ id: x.id }, x.rec)), empties: SCENE.filter(x => x.kind === 'e').map(x => Object.assign({ id: x.id }, x.rec)), cuts: SCENE.filter(x => x.kind === 'x').map(x => Object.assign({ id: x.id }, x.rec)), groups: [Object.assign({ id: 'grpa01' }, g1)] };
  const RL = T7.readLayout(JSON.parse(PREF.text(lay))), rg = RL.items.find(x => x.id === 'grpa01');
  ok(rg && J(rg.rec) === J(g1), 'a link survives a save and a reload (the layout\'s text, readLayout)', J(rg && rg.rec));
  // (content: what is the prefab's)
  ok(J(PREF.content('v', { name: 'S', play: { i: 1 }, locked: true, trk: TRK, w: 2 })) === J({ w: 2 }) && J(PREF.content('g', g1)) === J({ items: g1.items }) && J(PREF.content('o', { name: 'A', puppet: {}, s: 1 })) === J({ s: 1 })
    && J(PREF.content('w', { name: 'N', src: 'net', card: { p: [0, 1, 0], q: [0, 0, 0, 1], ts: 1 } })) === J({ src: 'net' }), 'content: not a name, a lock, a tracker, who wears it, a screen\'s play, a data network\'s card (V2), a group\'s link');
  // (posed: a quarter turn is placing's (fromFrame), exactly; another yaw as three.js turns it; sized as a group's size)
  const recs = SCENE.filter(x => x.kind !== 'n');
  for (const k of [0, 1, 2, 3]) ok(J(PREF.posed(recs, { at: [0.5, 0, -1], yaw: k * Math.PI / 2 + (k ? 1e-5 : 0), s: 1 })) === J(PREF.fromFrame(recs, [0.5, 0, -1], k)), `posed: a quarter turn (${k}) is fromFrame's`);
  const th = 0.7, at = [2, 0.25, -3], rq = new THREE.Quaternion().setFromAxisAngle(Y, th), P1 = PREF.posed(recs, { at, yaw: th, s: 1 }), wrong = [];
  P1.forEach((y, i) => {
    const r = recs[i].rec, s = y.rec;
    if (!keeps(y)) wrong.push(y.id + ' not kept by norm');
    if (PREF.PLACED.includes(y.kind)) { const v = new THREE.Vector3().fromArray(r.p).applyAxisAngle(Y, th); if (!near(s.p, [v.x + at[0], v.y + at[1], v.z + at[2]], 6e-4)) wrong.push(y.id + ' p'); }
    else if (J(s) !== J(r)) wrong.push(y.id + ' changed');
    if (PREF.TURNED.includes(y.kind) && !sameTurn(s.q, rq.clone().multiply(new THREE.Quaternion().fromArray(r.q)).toArray(), 1.5e-4)) wrong.push(y.id + ' q');
    if (y.kind === 'c' && Math.abs(Math.atan2(Math.sin(s.yaw - r.yaw - th), Math.cos(s.yaw - r.yaw - th))) > 1.5e-4) wrong.push(y.id + ' yaw');
    if (y.kind === 's' && r.path && r.path.k) { const t = ST.pathTurned(r.path, rq.toArray()); if (!s.path.k.every((e, j) => near(e.slice(0, 4), t.k[j].slice(0, 4), 1.5e-3) && sameTurn(e.slice(4), t.k[j].slice(4), 2e-4))) wrong.push(y.id + ' its path'); }
    if (r.motion && J(s.motion) !== J(r.motion)) wrong.push(y.id + ' motion');
  });
  ok(!wrong.length, 'posed: another yaw as three.js turns places, turns and a cube\'s yaw, a sound\'s own path as pathTurned; motions and cut-outs left; norm keeps each', wrong.join(', '));
  const S2 = PREF.posed(recs, { at: [0, 0, 0], yaw: 0, s: 2 }), by2 = id => S2.find(x => x.id === id).rec, by1 = id => recs.find(x => x.id === id).rec;
  ok(by2('obja01').s === by1('obja01').s * 2 && J(by2('cuba01').size) === J(by1('cuba01').size.map(v => v * 2)) && by2('scra01').w === 4 && by2('lnka01').w === 2 && by2('pnta01').s === 2.4 && by2('snda01').r === 6 && J(by2('shpa01').size) === J([1, 1, 1]),
    'posed at size 2: an object\'s size, a cube\'s and a shape\'s sides, a screen\'s and a link card\'s width, a painting\'s size, a sound\'s reach', J([by2('obja01').s, by2('scra01').w, by2('snda01').r]));
  ok(J(by2('cuta01').p) === J(by1('cuta01').p.map(v => v * 2)) && J(by2('cuta01').size) === J(by1('cuta01').size.map(v => v * 2)) && J(by2('snda01').o) === J(by1('snda01').o.map(v => v * 2)) && J(by2('obja01').p) === J(by1('obja01').p.map(v => v * 2)), 'posed at size 2: places from the frame\'s origin, an object\'s cut-outs and the offset of the sound following it, as a group\'s size (scaleFollowers)');
  ok(PREF.posed(recs, { at: [0, 0, 0], yaw: 0, s: 1e3 }).find(x => x.id === 'lnka01').rec.w === 4, 'posed: a size held at what a record takes (a link card 4 m at most)');
  // (unposed undoes posed: quarter turns exactly, another yaw and a size to within the rounding)
  for (const pose of [{ at: [1, 0, 2], yaw: Math.PI / 2, s: 1 }, { at: [-3, 0.5, 1], yaw: -2.2, s: 1 }, { at: [0.4, 0, 0], yaw: 0.9, s: 1.5 }, { at: [0, 0, 0], yaw: Math.PI, s: 0.5 }]) {
    const back = PREF.unposed(PREF.posed(recs, pose), pose), drift = [];
    back.forEach((y, i) => { const r = recs[i].rec, s = y.rec; if (r.p && !near(s.p, r.p, 3e-3)) drift.push(y.id + ' p'); if (r.q && !sameTurn(s.q, r.q, 3e-4)) drift.push(y.id + ' q'); if (typeof r.s === 'number' && Math.abs(s.s - r.s) > 1e-6 * r.s + 1e-9) drift.push(y.id + ' s'); if (r.motion && J(s.motion) !== J(r.motion)) drift.push(y.id + ' motion'); });
    ok(!drift.length, `unposed undoes posed at ${J(pose)}`, drift.join(', '));
  }
  // (poseMoved: a pose moved with its group maps each point as the group's move does: x' = P + t + turn(k (x - P)))
  const inScene = (pz, x) => { const c = Math.cos(pz.yaw), sn = Math.sin(pz.yaw), q = x.map(v => v * pz.s); return [pz.at[0] + q[0] * c + q[2] * sn, pz.at[1] + q[1], pz.at[2] - q[0] * sn + q[2] * c]; };
  const pose0 = { at: [2, 0, 1], yaw: 0.4, s: 1.5 }, Pv = [0.5, 0, 0.5], tv = [1, 0.2, -1], pm = PREF.poseMoved(pose0, Pv, tv, 0.9, 1.2);
  const pts = [[0, 0, 0], [0.3, 0.7, -0.4], [-1, 0.2, 2]], err = pts.map(x => { const a = new THREE.Vector3().fromArray(inScene(pose0, x)).sub(new THREE.Vector3().fromArray(Pv)).multiplyScalar(1.2).applyAxisAngle(Y, 0.9).add(new THREE.Vector3().fromArray(Pv)).add(new THREE.Vector3().fromArray(tv)); return a.distanceTo(new THREE.Vector3().fromArray(inScene(pm, x))); });
  ok(Math.max(...err) < 2e-3 && pm.yaw === 1.3 && pm.s === 1.8, 'poseMoved: each point where the group\'s move puts it, its yaw and size with it', J([pm, err]));
  ok(J(PREF.poseMoved({ at: [1, 0, 0], yaw: 3, s: 1 }, [0, 0, 0], [0, 0, 0], 0.5, 1).yaw) === J(Math.round(Math.atan2(Math.sin(3.5), Math.cos(3.5)) * 1e4) / 1e4), 'poseMoved: a yaw past a half turn wrapped as norm keeps it');
  // (a copy placed (fresh ids, at a pose), then its prefab's new version: one record changed, one gone, one new)
  const V1 = [
    { id: 'pbox01', kind: 'o', rec: { name: 'Box', file: 'models/box.glb', p: [0.5, 0, 0], q: [0, 0, 0, 1], s: 1 } },
    { id: 'pcut01', kind: 'x', rec: { name: 'Hole', on: 'pbox01', p: [0, 0.1, 0.2], q: [0, 0, 0, 1], size: [0.2, 0.2, 0.1] } },
    { id: 'pgat01', kind: 'c', rec: { name: 'Gate', p: [-0.5, 1, 0], yaw: 0, size: [1, 2, 1], show: ['pbox01'], hide: ['pcut01'] } },
    { id: 'pchi01', kind: 's', rec: { name: 'Chime', file: 'sounds/chime.ogg', p: [0.5, 0.8, 0], r: 1, on: 'pbox01', o: [0, 0.3, 0] } },
    { id: 'pseq01', kind: 'q', rec: { name: 'Spin', ev: [{ t: 0, on: 'pbox01', what: 'show' }] } },
    { id: 'pgrp01', kind: 'g', rec: { name: 'Door', items: ['pbox01', 'pgat01', 'pchi01'] } },
  ].map(x => ({ id: x.id, kind: x.kind, rec: ST.norm(x.kind, x.rec, x.id) }));
  const cmap = new Map([['pbox01', 'cbox01'], ['pcut01', 'ccut01'], ['pgat01', 'cgat01'], ['pchi01', 'cchi01'], ['pseq01', 'cseq01'], ['pgrp01', 'cgrp01']]), pose = { at: [3, 0, -2], yaw: Math.PI / 2 + 0.3, s: 1.2 };
  const copy = PREF.posed(PREF.remap(V1, cmap), pose), link = Object.assign({ pids: ['pbox01', 'pcut01', 'pgat01', 'pchi01', 'pseq01'], ids: ['cbox01', 'ccut01', 'cgat01', 'cchi01', 'cseq01'] }, pose);
  const V2 = V1.filter(x => x.id !== 'pchi01').map(x => (x.id === 'pgat01' ? { id: x.id, kind: 'c', rec: Object.assign({}, x.rec, { size: [1.5, 2, 1] }) } : x.id === 'pgrp01' ? { id: x.id, kind: 'g', rec: Object.assign({}, x.rec, { items: ['pbox01', 'pgat01', 'pknb01'] }) } : x))
    .concat([{ id: 'pknb01', kind: 'p', rec: ST.norm('p', { name: 'Knob', shape: 'sphere', p: [0.5, 1, 0.3], size: [0.1, 0.1, 0.1] }, 'pknb01') }]);
  const here = new Map(copy.map(x => [x.id, x])), have = id => (link.ids.includes(id) && here.has(id) ? { kind: here.get(id).kind, rec: here.get(id).rec } : null), taken = id => here.has(id);
  const F = PREF.follow(V2, link, 'cgrp01', have, taken), F2 = PREF.follow(V2, link, 'cgrp01', have, taken), knob = F.recs.find(x => x.kind === 'p');
  ok(J(F) === J(F2) && knob && /^[a-z0-9]{6}$/.test(knob.id) && !here.has(knob.id) && knob.id === PREF.idFor('cgrp01', 'pknb01', taken) && PREF.follow(V2, link, 'cgrp02', have, taken).recs.find(x => x.kind === 'p').id !== knob.id, 'follow: a new record\'s id is the same each time for the same copy (another copy, another), and none the scene has', J(knob && knob.id));
  ok(J(F.recs.map(x => x.id).sort()) === J(['cbox01', 'ccut01', 'cgat01', 'cseq01', knob.id].sort()) && J(F.gone) === J(['cchi01']) && J(F.items) === J(['cbox01', 'cgat01', knob.id]), 'follow: the records the copy holds keep their ids, the one the version lacks is gone, its members the prefab\'s group\'s', J([F.recs.map(x => x.id), F.gone, F.items]));
  ok(J(F.pids) === J(['pbox01', 'pcut01', 'pgat01', 'pseq01', 'pknb01']) && J(F.ids) === J(['cbox01', 'ccut01', 'cgat01', 'cseq01', knob.id]), 'follow: the link\'s pairs, the new one with them', J([F.pids, F.ids]));
  const fx = PREF.posed([V2.find(x => x.id === 'pknb01')], pose)[0].rec, gate = F.recs.find(x => x.id === 'cgat01').rec;
  ok(J(knob.rec.p) === J(fx.p) && J(knob.rec.q) === J(fx.q) && J(knob.rec.size) === J(fx.size) && J(gate.size) === J([1.8, 2.4, 1.2]) && J(F.recs.find(x => x.id === 'cbox01').rec) === J(here.get('cbox01').rec), 'follow: in place at the copy\'s pose (its turn and size kept), a record unchanged in the version the same as the copy\'s', J([knob.rec.p, gate.size]));
  ok(J(gate.show) === J(['cbox01']) && J(gate.hide) === J(['ccut01']) && F.recs.find(x => x.id === 'ccut01').rec.on === 'cbox01' && J(F.recs.find(x => x.id === 'cseq01').rec.ev.map(e => e.on)) === J(['cbox01']) && F.recs.every(keeps), 'follow: every reference through the copy\'s ids; norm keeps every record');
  // (a record the copy holds of another kind now: a new id for it)
  const F3 = PREF.follow(V2.map(x => (x.id === 'pgat01' ? { id: 'pgat01', kind: 'e', rec: ST.norm('e', { name: 'Gate', p: [0, 0, 0] }, 'pgat01') } : x)), link, 'cgrp01', have, taken);
  ok(!F3.recs.some(x => x.id === 'cgat01') && F3.gone.includes('cgat01') && F3.recs.some(x => x.kind === 'e'), 'follow: a record now of another kind is a new one, the old gone');
  // (hand edits: which linked copies a step changed by hand)
  const LK = new Map([['cgrp01', link]]), rec = id => here.get(id).rec, mv = (r, f) => Object.assign({}, r, f);
  const H = st => [...PREF.handEdits(st, LK)].map(([g, l]) => g + ':' + l.join('+')).join();
  ok(H([{ id: 'cbox01', kind: 'o', before: rec('cbox01'), now: mv(rec('cbox01'), { p: [9, 0, 9] }) }]) === 'cgrp01:cbox01', 'handEdits: a member moved alone');
  ok(H([{ id: 'cgrp01', kind: 'g', before: { name: 'Door', items: ['cbox01'], pf: link }, now: { name: 'Door', items: ['cbox01'], pf: Object.assign({}, link, PREF.poseMoved(link, [0, 0, 0], [1, 0, 0], 0, 1)) } }, { id: 'cbox01', kind: 'o', before: rec('cbox01'), now: mv(rec('cbox01'), { p: [9, 0, 9] }) }]) === '', 'handEdits: a member moved with its copy moved whole (the link\'s pose changed in the step) is none');
  ok(H([{ id: 'cbox01', kind: 'o', before: rec('cbox01'), now: mv(rec('cbox01'), { name: 'Front', locked: true }) }, { id: 'cgrp01', kind: 'g', before: { name: 'Door', items: ['cbox01'], pf: link }, now: { name: 'Front door', items: ['cbox01'], pf: link, locked: true } }]) === '', 'handEdits: renamed or locked is none');
  ok(H([{ id: 'xnew01', kind: 'x', before: null, now: { name: 'Cut', on: 'cbox01', p: [0, 0, 0], size: [1, 1, 1] } }]) === 'cgrp01:xnew01', 'handEdits: a cut-out made on an object of the copy');
  ok(H([{ id: 'cgrp01', kind: 'g', before: { name: 'Door', items: ['cbox01'], pf: link }, now: { name: 'Door', items: ['cbox01', 'zzz001'], pf: link } }]) === 'cgrp01:cgrp01' && H([{ id: 'cchi01', kind: 's', before: rec('cchi01'), now: null }]) === 'cgrp01:cchi01', 'handEdits: a member added, or one deleted');
  ok(H([{ id: 'other1', kind: 'o', before: { name: 'A', p: [0, 0, 0] }, now: { name: 'A', p: [1, 0, 0] } }]) === '' && [...PREF.handEdits([{ id: 'cbox01', kind: 'o', before: rec('cbox01'), now: mv(rec('cbox01'), { s: 3 }) }], new Map())].length === 0, 'handEdits: an item of no copy, or no copy linked, is none');
  // (Duplicate of a linked copy: its link through the new ids, moved with it)
  const dup = PREF.linkCopy(Object.assign({ scene: 'test', path: 'prefabs/Door.json', name: 'Door', saved: '2026-12-08T10:00:00.000Z' }, link), new Map([['cbox01', 'dbox01'], ['ccut01', 'dcut01'], ['cgat01', 'dgat01'], ['cseq01', 'dseq01']]), [1.5, 0, 0]);
  ok(J(dup.ids) === J(['dbox01', 'dcut01', 'dgat01', 'dseq01']) && J(dup.pids) === J(['pbox01', 'pcut01', 'pgat01', 'pseq01']) && J(dup.at) === J([4.5, 0, -2]) && dup.yaw === link.yaw && dup.saved === '2026-12-08T10:00:00.000Z' && link.ids[0] === 'cbox01', 'linkCopy: each id its duplicate\'s (one not copied left out), the pose moved with it, the link given unchanged', J(dup));
  ok(ST.norm('g', { name: 'Door 2', items: ['dbox01', 'dgat01'], pf: dup }, 'dgrp01').pf.ids.length === 4, 'linkCopy: norm keeps the duplicate\'s link');
  ok(PREF.idFor('g', 'p', id => id !== PREF.idFor('g', 'p', () => false) ? false : true) !== PREF.idFor('g', 'p') && /^[a-z0-9]{6}$/.test(PREF.idFor('g', 'p')), 'idFor: another word when its own is taken');
  console.log(`P5: the link's record, posed and unposed, poseMoved, follow (${F.recs.length} records, ${F.gone.length} gone), handEdits, linkCopy`);
}

// ---- 8. P5's fix round (8 December 2026): versions' stamps (older, behind), a follow's Undo step (keptOut), and what a
// linked copy's card says (pfLinkBlocks, pfPartBlocks, pfSaveWords, pfBehindWords as built, the scene's state given here)
{
  const t1 = '2026-12-08T10:00:00.000Z', t2 = '2026-12-08T11:30:00.000Z';
  ok(PREF.older(t1, t2) && !PREF.older(t2, t1) && !PREF.older(t1, t1) && !PREF.older('', t2) && !PREF.older(t1, 'later') && !PREF.older(t1, undefined), 'older: an earlier stamp only, not a word or none');
  ok(PREF.behind({ saved: t1 }, t2) && PREF.behind({ saved: t2 }, t1) && PREF.behind({ saved: t1, kept: t2 }, t2) && !PREF.behind({ saved: t1 }, t1) && !PREF.behind({ saved: t1 }, '') && !PREF.behind(null, t2), 'behind: a copy that holds another version than its prefab\'s (kept out or not), never when it is not known');
  // (keptOut: each followed group's before given kept, a group not followed, another kind or a group without a link untouched)
  const pfA = { scene: 's', path: 'prefabs/Door.json', name: 'Door', saved: t1, at: [0, 0, 0], yaw: 0, s: 1, pids: [], ids: [] };
  const uA = { id: 'grpa01', kind: 'g', before: { name: 'A', items: [], pf: pfA } }, uB = { id: 'grpb01', kind: 'g', before: { name: 'B', items: [], pf: pfA } }, uO = { id: 'grpa01', kind: 'o', before: { name: 'x', pf: pfA } };
  const uN = { id: 'grpc01', kind: 'g', before: { name: 'C', items: [] } }, uM = { id: 'grpd01', kind: 'g', before: null }, step = [uA, uB, uO, uN, uM], beforeA = uA.before;
  const res = PREF.keptOut(step, new Map([['grpa01', t2], ['grpc01', t2], ['grpd01', t2]]));
  ok(res === step && step[0] === uA && uA.before !== beforeA && uA.before.pf.kept === t2 && uA.before.pf.saved === t1 && uA.before.name === 'A' && !('kept' in pfA) && beforeA.pf === pfA, 'keptOut: a followed group\'s before given its taken version as kept, the before it had not changed');
  ok(!('kept' in uB.before.pf) && !('kept' in uO.before.pf) && !('pf' in uN.before) && uM.before === null, 'keptOut: a group not followed, an item of another kind, a group without a link, a group the step made: untouched');
  // (the cards: a copy that follows its prefab, one held back while locked, one unlinked, one whose prefab is gone, a member's)
  const T8 = studioTake(['pfLinkBlocks', 'pfPartBlocks', 'pfSaveWords', 'pfBehindWords', 'pfNowStamp', 'pfKey', 'STU', 'PFB', 'UNDO', 'XR']), { STU, PFB } = T8;
  STU.scene = 'test'; STU.listing = 'ok';
  const file = { path: 'prefabs/Door.json', at: 1765191000000, bytes: 900, kind: 'prefab' };
  STU.fileMap.set(file.path, file);
  PFB.cache.set(T8.pfKey('test', file.path), { state: 'ok', at: file.at, j: { studio: 1, prefab: 1, name: 'Door', saved: t2 } });
  const link = (f) => Object.assign({ scene: 'test', path: 'prefabs/Door.json', name: 'Door', saved: t2, at: [1, 0, 2], yaw: 0, s: 1, pids: ['pbox01'], ids: ['cbox01'] }, f);
  const put = (id, kind, rec) => { const it = { id, kind, rec }; STU.items.set(id, it); return it; };
  const box = put('cbox01', 'o', { name: 'Box', file: 'models/box.glb', p: [1, 0, 2], q: [0, 0, 0, 1], s: 1 }), g = put('cgrp01', 'g', { name: 'Door', items: ['cbox01'], pf: link() });
  STU.rev++;
  const say = (it, ed) => { const B = []; T8.pfLinkBlocks(it, B, ed); return B; }, txt = B => B.map(b => (b.p || '') + (b.row ? b.row.map(r => '[' + r.act + ']').join('') : '')).join(' / ');
  let B = say(g, true);
  ok(/^Copy of prefab Door \(follows it\)\./.test(B[0].p) && B[0].label === 'Linked copy' && B.some(b => b.row && b.row[0].act === 'pfunlink' && !b.row[0].dis), 'a linked copy\'s card: Copy of prefab Door (follows it), with Unlink', txt(B));
  ok(!say(g, false).some(b => b.row), 'a linked copy\'s card without editing: no Unlink');
  box.rec.locked = true;
  B = say(g, true);
  ok(/locked in place, it keeps its version until unlocked/.test(B[0].p), 'a linked copy with a member locked in place: it keeps its version until unlocked', txt(B));
  delete box.rec.locked;
  g.rec.pf = link({ off: true });
  B = say(g, true);
  ok(B[0].p === 'Copy of prefab Door, unlinked: it no longer follows it.' && !B.some(b => b.row) && B.some(b => /Save as prefab\.\.\. under the name Door saves this group as Door's new version/.test(b.p || '')), 'an unlinked copy\'s card: unlinked, no Unlink, how to save it as Door\'s new version', txt(B));
  // (a member's card: changing it unlinks the copy; nothing of the kind once unlinked)
  const P0 = []; T8.pfPartBlocks(box, P0);
  g.rec.pf = link(); STU.rev++;
  const P1 = []; T8.pfPartBlocks(box, P1);
  ok(!P0.length && P1.length === 1 && P1[0].p === 'Part of Door, a copy of prefab Door that follows it: changing it here unlinks the copy.', 'a member\'s card: changing it unlinks the copy (nothing once the copy is unlinked)', J([P0, P1]));
  // (Save as prefab... from a copy: the words for its prefab's name, another name; a copy not holding Door's version: said)
  ok(/^Under its prefab's name: saves Door again \(replacing it\) in Door's own frame/.test(T8.pfSaveWords(g, 'Door')) && !/does not hold/.test(T8.pfSaveWords(g, 'Door')) && /^Under another name: saves a new prefab, Lamp; this copy still follows Door/.test(T8.pfSaveWords(g, 'Lamp')), 'Save as prefab... from a copy: its prefab\'s name saves Door again, another a new prefab');
  g.rec.pf = link({ saved: t1, kept: t2 });
  ok(/This copy does not hold Door's version of \S.* \(Undo kept it out\): a save is asked again first\.$/.test(T8.pfSaveWords(g, 'Door')) && T8.pfNowStamp(g.rec.pf) === t2, 'Save as prefab... from a copy behind its prefab (Undo kept it out): said, and asked again first', T8.pfSaveWords(g, 'Door'));
  const bw = T8.pfBehindWords(g.rec.pf, t2, false), bk = T8.pfBehindWords(link({ saved: t1 }), t2, true);
  ok(/^Not saved yet: Door has a version this copy does not hold \(saved .+, kept out of it by Undo\), and saving now puts this copy as it stands in its place\. Press Save Door again: replace within a minute/.test(bw) && /^Not saved yet: Door has a version this copy does not hold \(saved [^,]+\), .* Save as prefab\.\.\. again under the name Door within a minute/.test(bk), 'a save that would replace a version the copy does not hold: asked (a page: Save Door again: replace; a headset: the same name again on the keypad)', J([bw, bk]));
  // (its prefab gone from this scene's listing: it stays as it is, says so, no Unlink)
  g.rec.pf = link(); STU.fileMap.delete(file.path);
  B = say(g, true);
  ok(B[0].p === 'Copy of prefab Door: Door is gone (removed from this scene), so it follows nothing now and stays as it is.' && B[0].c === 'amber' && !B.some(b => b.row), 'a copy whose prefab was removed: it stays as it is and says its prefab is gone, no Unlink', txt(B));
  ok(T8.pfNowStamp(g.rec.pf) === '' && T8.pfNowStamp(link({ scene: 'other' })) === '', 'pfNowStamp: none for a prefab not listed here or another scene\'s');
  console.log('P5 fix round: older, behind, keptOut, and a linked copy\'s card (follows, locked, unlinked, gone, a member\'s, Save as prefab... from a copy)');
}

console.log(fails ? `${fails} of ${checks} checks failed` : `all ${checks} checks passed`);
process.exit(fails ? 1 : 0);
