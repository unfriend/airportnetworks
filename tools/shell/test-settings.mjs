// The shell's headset settings, one table (HOST.settings; the modularity and code review, plan row MR, row 9):
//   node tools/shell/test-settings.mjs        the round trip and the reset's reach; exit 1 on a failure
// Node built-ins only; no browser. Two halves:
//  1. The round trip. OLD below is typed from the code before the table (16 December 2026, release v376): for every
//     stored key, the words it ever wrote, how its owner read a stored word back (a copy of the old getter's lines) and
//     what its setter wrote. Before the table existed this checks OLD against itself (every written word reads back as
//     the value that wrote it) and that each key is still in the shell's sources. With the table: the store's own code
//     (HOST.settings in tools/shell/index/04-sound.js) runs in a sandbox with a pretend localStorage, every def found in
//     the shell's sources (tools/shell/index/, tools/shell/shared/) is declared into it, and each def's load() of every
//     word (and of nothing, '' and a stray word) must equal the old read, its save() of every value the old word; the
//     device defaults on a Quest and on a desktop. Then the three blocked-storage behaviours of the old helpers: a
//     blocked storage reads nothing and drops a write without throwing; a key kept for this page (focus mode's and the
//     phones' helper) reads back while storage is blocked; nothing or '' removes a key (shared.js's helper).
//  2. The reset's reach (the owner, 17 December 2026: *Every true setting*): every def's store key is named in exactly
//     one row of shared.js's SETTINGS_DEFAULTS or in SETTINGS_SKIP, and the skip list holds only anchors (xrAnchor) and
//     the copy of three.js (threeRev), each with its reason.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const IDX = path.join(ROOT, 'tools/shell/index'), SHR = path.join(ROOT, 'tools/shell/shared');
const parts = d => fs.readdirSync(d).filter(f => /\.(js|html)$/.test(f)).sort().map(f => ({ f: path.relative(ROOT, path.join(d, f)), t: fs.readFileSync(path.join(d, f), 'utf8') }));
const SRC = [...parts(IDX), ...parts(SHR), ...['sfx.js', 'occlusion.js'].map(f => ({ f, t: fs.readFileSync(path.join(ROOT, f), 'utf8') }))];
let fails = 0, n = 0;
const ok = (c, what, more) => { n++; if (!c) { fails++; console.log('FAIL ' + what + (more ? ': ' + more : '')); } };
const J = v => JSON.stringify(v);
const QUEST = 'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/40.2.0.4.30 Chrome/130.0.0.0 VR Safari/537.36';
const DESK = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

// ---- OLD: [store, values a setter took, write(value) the word it wrote (null: the key removed), read(word, ua) the value
// its owner read back (word null: no key)]; loose: the old read took any word, so a stray one is not compared
const onOff = (d, on = 'on', off = 'off') => ({ values: [true, false], write: v => (v ? on : off), read: w => (w === on ? true : w === off ? false : d) });
const pick = (list, d) => ({ values: list, write: v => String(v), read: w => (list.includes(w) ? w : d) });
const LABELS = ['face', 'fixed', 'hidden'];
const fovOf = v => (v === 'story' || v === 'auto' ? v : ['auto', 'story', 0, 0.5, 1].find(x => typeof x === 'number' && Math.abs(x - +v) < 1e-6));
const scaleOf = v => { if (v === 'auto') return 'auto'; let x = +v; if (x > 2) x /= 100; return ['auto', 1, 0.9, 0.8].find(y => typeof y === 'number' && Math.abs(y - x) < 1e-6); };
const tryJ = (w, f, d) => { try { return f(JSON.parse(w)); } catch (e) { return d; } };
const OLD = {
  // HOST.audio (index 03 then): the page's mute on until turned on, a session's off, the engine chosen in Sound check
  narrationMuted3: { values: [true, false], write: v => (v ? '1' : '0'), read: w => w !== '0' },
  xrMuted: { values: [true, false], write: v => (v ? '1' : '0'), read: w => w === '1' },
  soundEngine: { values: ['auto', 'webaudio', 'media'], write: v => v, read: w => w || 'auto', loose: true },
  // HOST.xr (index 04 then)
  xrLabels2: pick(LABELS, 'face'), xrCards: pick(LABELS, 'fixed'),
  xrFree: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => (w === 'on' || w === 'off' ? w === 'on' : true) },
  xrSubs: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => (w === 'on' || w === 'off' ? w === 'on' : false) },
  sfxOn: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w !== 'off' },
  narrationOn2: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w === 'on' },
  xrNarration2: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w === 'on' },
  xrNarrRoom: { values: [null, { code: 'ZZZ', vg: 3, on: true }], write: v => (v ? J(v) : null),
    read: w => tryJ(w || 'null', o => (o && typeof o.code === 'string' && typeof o.on === 'boolean' && Number.isFinite(o.vg) ? { code: o.code, vg: o.vg, on: o.on } : null), null) },
  xrFps: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w === 'on' },
  xrBody: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w === 'on' },
  xrHz: { values: [72, 90, 120], write: v => String(v), read: w => { const v = Math.round(+w); return v >= 30 && v <= 240 ? v : 90; } },
  xrFov: { values: ['auto', 'story', 0, 0.5, 1], write: v => String(v), read: w => (w !== null && fovOf(w) !== undefined ? fovOf(w) : 'auto') },
  xrScale: { values: ['auto', 1, 0.9, 0.8], write: v => String(v), read: w => (w !== null && scaleOf(w) !== undefined ? scaleOf(w) : 'auto') },
  xrAuto: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w !== 'off' },
  xrRateStep: pick(['first', 'last', 'never'], 'first'),
  // the sticks, sharp text (index 05 then)
  xrWalk: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w === 'on' },
  xrTurn: pick(['smooth', 'steps'], 'smooth'),
  xrSharp2: { values: ['off', 'layer', 'text', 'front'], write: v => v, read: (w, ua) => (['off', 'layer', 'text', 'front'].includes(w) ? w : /OculusBrowser/.test(ua) ? 'layer' : 'off') },
  // (SH.full, a boolean then: the word it stands for here)
  xrSharpSize: { values: ['full', 'half'], write: v => v, read: (w, ua) => (w === 'full' || w === 'half' ? w : /OculusBrowser/.test(ua) ? 'half' : 'full') },
  xrAnchor: { values: [true, false], write: v => (v ? '1' : '0'), read: w => w === '1' },
  // Repeat, the slideshow, panels, focus mode, developer mode (index 06 and 07 then)
  storyRepeat: { values: ['off', 'all', 'one'], write: v => v, read: w => w || 'off', loose: true },
  slideshow: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w === 'on' },
  // (the list's filter, HOST.list, stays the owner's)
  slideshowStories: { values: [{}, { qubits: true, pass: false }], write: v => J(v),
    read: w => tryJ(w || '{}', p => { const o = {}; if (p) for (const k of Object.keys(p)) if (typeof p[k] === 'boolean') o[k] = p[k]; return o; }, {}) },
  // (two empty words, both the old code's and both read back as {}: a story set back to shown last writes '{}' (panels.set),
  // the reset and the def's own setter remove the key (the old defaults())
  xrPanels: { values: [{}, { qubits: 'hidden', pass: 'controls' }], write: v => J(v),
    read: w => tryJ(w || '{}', p => { const o = {}; if (p && typeof p === 'object') for (const k of Object.keys(p)) if (['shown', 'controls', 'hidden'].includes(p[k])) o[k] = p[k]; return o; }, {}) },
  // (on by default on phones and tablets: a desktop and a Quest here, both off)
  pageFocus: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => (w === 'on' || w === 'off' ? w === 'on' : false) },
  devMode: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w === 'on' },
  threeRev: { values: ['128', '187'], write: v => v, read: w => w || '', loose: true },
  // shared.js
  xrMenuShare: { values: [true, false], write: v => (v ? 'circle' : null), read: w => w === 'circle' },
  collabPeople: { values: [true, false], write: v => (v ? 'all' : null), read: w => w === 'all' },
  collabBodies: { values: [true, false], write: v => (v ? null : 'off'), read: w => w !== 'off' },
  collabRings: { values: [true, false], write: v => (v ? 'all' : null), read: w => w === 'all' },
  xrTrackers: { values: [true, false], write: v => (v ? 'shown' : null), read: w => w === 'shown' },
  collabPcamSpeed: pick(['slow', 'normal', 'fast'], 'normal'),
  collabPcamKeys: pick(['smooth', 'steps'], 'smooth'),
  collabPcamMouse: pick(['catch', 'drag'], 'catch'),
  collabPcamLabels: { values: [true, false], write: v => (v ? 'shown' : 'hidden'), read: w => w !== 'hidden' },
  collabPcamCards: { values: [true, false], write: v => (v ? 'shown' : 'hidden'), read: w => w !== 'hidden' },
  talkOn: { values: [true, false], write: v => (v ? '1' : '0'), read: w => w === '1' },
  talkMic: { values: [true, false], write: v => (v ? '1' : '0'), read: w => w !== '0' },
  // (an empty room was written as ''; the table removes the key: both read back as '')
  talkRoom: { values: ['', 'ZZZ'], write: v => v, read: w => w || '', loose: true },
  liveSound: pick(['auto', 'on', 'off'], 'auto'),
  // sfx.js and occlusion.js
  sfxVolume: { values: [0, 0.25, 0.75, 1], write: v => String(Math.round(v * 100) / 100), read: w => { const v = parseFloat(w); return isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.75; } },
  xrOccl: pick(['both', 'room', 'depth', 'off'], 'depth'),
  xrOcclSmooth: { values: [true, false], write: v => (v ? 'on' : 'off'), read: w => w !== 'off' },
};

// ---- the old table against itself, and each key still in the sources
const all = SRC.map(s => s.t).join('\n');
for (const [k, o] of Object.entries(OLD)) {
  ok(all.includes("'" + k + "'"), 'the key ' + k + ' is in the shell\'s sources');
  for (const v of o.values) { const w = o.write(v); ok(J(o.read(w, QUEST)) === J(v), 'the old words of ' + k + ' read back', J({ v, w, back: o.read(w, QUEST) })); }
}

// ---- the store and its defs, where they exist
const snd = SRC.find(s => s.f.endsWith('04-sound.js')).t, at = snd.indexOf('HOST.settings = (function () {');
const DEFS = [];
if (at < 0) console.log('note: no HOST.settings yet (before the table): the old table checked against itself only');
else {
  const end = snd.indexOf('\n})();', at);
  ok(end > at, 'the store\'s code ends');
  // a pretend localStorage (blocked: every call throws, as in a private window that refuses storage)
  const box = { m: new Map(), blocked: false };
  const chk = () => { if (box.blocked) throw new Error('SecurityError'); };
  const localStorage = { getItem: k => (chk(), box.m.has(k) ? box.m.get(k) : null), setItem: (k, v) => { chk(); box.m.set(k, String(v)); }, removeItem: k => { chk(); box.m.delete(k); } };
  const dev = { ua: DESK };
  const ctx = vm.createContext({ HOST: {}, localStorage, navigator: { get userAgent() { return dev.ua; } }, matchMedia: () => ({ matches: false }), screen: { width: 1920, height: 1080 }, console });
  vm.runInContext(snd.slice(at, end + 6), ctx);
  const S = ctx.HOST.settings;
  // every def's object, from the sources: its data are plain words, its functions run only when called (unknown names
  // a harmless stub)
  const stub = new Proxy(function () { return stub; }, { get: (t, p) => (p === Symbol.toPrimitive ? () => '' : stub) });
  const scope = new Proxy({}, { has: (t, p) => typeof p === 'string' && !(p in ctx) && !['undefined', 'Math', 'JSON', 'Number', 'String', 'Array', 'Object', 'isFinite', 'parseFloat'].includes(p), get: (t, p) => (p === Symbol.unscopables ? undefined : stub) });
  ctx.__scope = scope;
  for (const s of SRC) {
    const re = /\b(?:S|HOST\.settings)\.def\(\{/g; let m;
    while ((m = re.exec(s.t))) {
      let i = m.index + m[0].length - 1, d = 0, q = '';
      for (; i < s.t.length; i++) {
        const c = s.t[i];
        if (q) { if (c === '\\') i++; else if (c === q) q = ''; continue; }
        if (c === "'" || c === '"' || c === '`') q = c; else if (c === '{') d++; else if (c === '}' && --d === 0) break;
      }
      const lit = s.t.slice(m.index + m[0].length - 1, i + 1);
      try { DEFS.push(Object.assign(vm.runInContext('with (__scope) { (' + lit + ') }', ctx), { _f: s.f })); } catch (e) { ok(false, 'a def in ' + s.f + ' reads', String(e.message)); }
    }
  }
  for (const d of DEFS) try { S.def(d); } catch (e) { ok(false, 'the def of ' + d.store + ' (' + d._f + ') is taken', e.message); }
  let twice = false; try { S.def(Object.assign({}, DEFS[0])); } catch (e) { twice = true; }
  ok(twice, 'a second def of the same key throws');
  const byStore = new Map(DEFS.map(d => [d.store, d]));
  for (const k of Object.keys(OLD)) ok(byStore.has(k), 'the key ' + k + ' has its def');
  for (const d of DEFS) ok(OLD[d.store], 'the def of ' + d.store + ' (' + d.key + ') has its old words typed here');
  for (const d of DEFS) {
    const o = OLD[d.store]; if (!o) continue;
    for (const ua of [DESK, QUEST]) {
      dev.ua = ua;
      const words = [...o.values.map(v => o.write(v)), null, '', ...(o.loose ? [] : ['stray'])];
      for (const w of words) {
        box.m.clear(); if (w !== null) box.m.set(d.store, w);
        const got = S.load(d.key), want = o.read(w, ua);
        ok(J(got) === J(want), 'load ' + d.key + ' from ' + J(w) + (ua === QUEST ? ' on a Quest' : ''), J({ got, want }));
      }
      for (const v of o.values) {
        box.m.clear(); box.m.set(d.store, 'before');
        S.save(d.key, v);
        const got = box.m.has(d.store) ? box.m.get(d.store) : null, want = o.write(v);
        ok(got === want || (got === null && want === ''), 'save ' + d.key + ' = ' + J(v), J({ got, want }));
        ok(J(S.load(d.key)) === J(v) || (o.loose && v === ''), 'save then load ' + d.key + ' = ' + J(v), J(S.load(d.key)));
      }
    }
    dev.ua = DESK;
  }
  // the three blocked-storage behaviours
  box.m.clear(); box.m.set('xrHz', '120'); box.blocked = true;
  let threw = false, l = null;
  try { l = S.load('hz'); S.save('hz', 72); S.put('xrHz', '72'); } catch (e) { threw = true; }
  ok(!threw && l === 90 && S.raw('xrHz') === null, 'a blocked storage reads the default, and a write is dropped without throwing', J({ threw, l }));
  S.put('homeTip', 'shown', true);
  ok(S.raw('homeTip') === 'shown', 'a key kept for this page (focus mode\'s and the phones\' helper) reads back while storage is blocked');
  box.blocked = false;
  S.put('roomFreshMine', 'x'); S.put('roomFreshMine', null); const g1 = box.m.has('roomFreshMine');
  S.put('roomFreshMine', 'x'); S.put('roomFreshMine', ''); const g2 = box.m.has('roomFreshMine');
  ok(!g1 && !g2, 'nothing or \'\' removes a key (shared.js\'s helper)');
  // list(): every def, with its value now
  const L = S.list();
  ok(L.length === DEFS.length && L.every(e => 'value' in e && 'def' in e && e.store), 'list() gives every def with its value and default', String(L.length));
}

// ---- 2. the reset's reach: every def in one row of SETTINGS_DEFAULTS or in SETTINGS_SKIP
if (DEFS.length) {
  const t = SRC.find(s => s.f.endsWith('05-presenter-and-room-tools.js')).t;
  const a = t.indexOf('const SETTINGS_DEFAULTS = ['), b = t.indexOf('\n  ];', a);
  ok(a > 0 && b > a, 'SETTINGS_DEFAULTS is found');
  const rows = [], rre = /^ {4}\[\s*'((?:[^'\\]|\\.)*)'\s*,\s*'([^']*)'/gm; let m;   // (a row starts its line)
  const body = t.slice(a, b);
  while ((m = rre.exec(body))) rows.push({ what: m[1], keys: m[2].split(' ').filter(Boolean) });
  const sa = t.indexOf('const SETTINGS_SKIP = ['), sb = t.indexOf('];', sa);
  const skip = [], sre = /\[\s*'([^']+)'\s*,\s*'((?:[^'\\]|\\.)+)'\s*\]/g;
  while ((m = sre.exec(t.slice(sa, sb)))) skip.push({ key: m[1], why: m[2] });
  ok(sa > 0 && skip.length, 'SETTINGS_SKIP is found');
  ok(J(skip.map(s => s.key).sort()) === J(['threeRev', 'xrAnchor']), 'the skip list holds only anchors and the copy of three.js', J(skip));
  ok(skip.every(s => s.why.length > 20), 'each skipped key says why');
  for (const d of DEFS) {
    const inRows = rows.filter(r => r.keys.includes(d.store)).length, inSkip = skip.filter(s => s.key === d.store).length;
    ok(inRows + inSkip === 1, 'the def ' + d.store + ' is in exactly one reset row or the skip list', J({ inRows, inSkip }));
  }
  const named = rows.flatMap(r => r.keys);
  ok(named.length === new Set(named).size, 'no key is in two rows');
  console.log(`the reset: ${rows.length} rows, ${DEFS.length} defs (${DEFS.length - skip.length} reset, ${skip.length} skipped)`);
}
console.log(`${n - fails} of ${n} passed` + (DEFS.length ? `, ${DEFS.length} defs` : ''));
process.exitCode = fails ? 1 : 0;
