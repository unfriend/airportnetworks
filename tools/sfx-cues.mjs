// Checks every story's sound effects cues (phase 2 of the sound effects: sfx.js, and the lines every story keeps, docs/agents/shell.md
// "Sound effects") without listening: each story is loaded headless and its cue table read from inside it (SFXQ.cues and
// SFXQ.spans, filled by sfxCue and sfxHold in buildStory). Checked, per story:
//  - every name is a sound or a continuous sound the shell knows (SFX_LIB.SOUNDS, SFX_LIB.DRONES);
//  - every place resolves to finite numbers (the story's sfxPos), and every time lies within the story (0 to T_END);
//  - every set a cue names is one of the story's sets, and every place named by a word is one the story finds: one of
//    its set's anchors, or a word the story's own sfxPos places elsewhere than where a cue naming none would sound (a
//    set's point(word): a globe's airport by its code; the cell stories' own sfxPos: a protein's 'SYM' or 'SYM@place');
//  - how many cues: 6 to 60 (the tour up to 80; the life-size stories and the studio, whose sounds are mostly live
//    or explore's, at least 1);
//  - density: no 3 s with more than 4 onsets, a marked sequence (seq: true in its options) aside, and no two cues of one
//    sound closer than its minimum gap (the engine would drop the second);
//  - overlap: with each cue's length (SFX_LIB.length, a dry run of the recipe with the cue's options), at most 6 cue
//    voices sound at any moment (the engine's limit is 16, with the shell's and explore's sounds besides), and at most 2
//    continuous sounds;
// and prints each story's busiest moment. Fast (no audio): builders run it on their stories while working.
// Usage: serve the folder, then node tools/sfx-cues.mjs [http://127.0.0.1:8123/] [keys, comma separated, or all]
// all: every story on a set of cards; a hidden one (new.mjs writes a new story so) by its key.
// PLAYWRIGHT_MODULE and CHROMIUM_PATH as in smoke.mjs. Exits 1 on a failed check or a page error.
const { launch } = await import('./lib/browser.mjs');
const args = process.argv.slice(2);
const base = args.find(a => /^https?:/.test(a)) || 'http://127.0.0.1:8123/';
const which = args.find(a => !/^https?:/.test(a) && !a.startsWith('--')) || 'all';
const browser = await launch('soft');
const LIMITS = { min: 6, max: 60, window: 3, onsets: 4, voices: 6, drones: 2 };
const FEW = new Set(['flock', 'robots', 'studio']);   // life size or not a story: their sounds are mostly live or explore's
const MANY = { lbi: 80, tutorial: 70 };   // (the tutorial: 47 cues planned, a re-cut's headroom)
// the keys: every story in the list and the pages that are not stories (STORY_EXTRA: the studio; the design room until
// v217, parked)
let keys;
{
  const p = await browser.newPage();
  await p.goto(base + '#stories', { waitUntil: 'load' });
  await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.list && HOST.list.length && (!HOST.packages || HOST.packages.state().read), null, { timeout: 30000 });
  // (the app's own on either set of cards: HOST.stories, the Experiments set's too, v188; other people's packages not)
  const all = await p.evaluate(() => (HOST.stories ? HOST.stories().filter(s => !s.pkg || s.app) : HOST.list).map(s => s.key).concat((window.STORY_EXTRA || []).map(s => s.key)));
  keys = which === 'all' ? all : which.split(',').map(s => s.trim()).filter(Boolean);
  const known = all.concat(await p.evaluate(() => HOST.packages.all().map(s => s.key))), bad = keys.filter(k => !known.includes(k));
  if (bad.length) { console.log(`unknown keys: ${bad.join(', ')} (not in packages/index.json as served: node tools/packages/scan.mjs after a new story)`); await browser.close(); process.exit(1); }
  await p.close();
}
let failed = false;
const rows = [];
for (const key of keys) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  const t0 = Date.now();
  await page.goto(base + '#' + key, { waitUntil: 'load' });
  let r;
  try {
    await page.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.collab.scene(), key, { timeout: 60000 });
    r = await page.evaluate(L => {
      const peek = s => HOST.cur.peek(s), lib = window.SFX_LIB;
      if (!peek('typeof SFXQ !== "undefined"')) return { none: true };
      peek('GL.scene.updateMatrixWorld(true)');
      const T = peek('T_END'), cues = peek('SFXQ.cues.map((c, i) => ({ i, t: c.t, n: c.n, name: c.name, set: c.set, at: typeof c.at === "function" ? "fn" : c.at && c.at.isVector3 ? c.at.toArray() : c.at, o: c.o }))');
      const where = peek('SFXQ.cues.map(c => { const v = new THREE.Vector3(); return sfxPos(c.set, c.at, v) ? [v.x, v.y, v.z] : null; })');
      const spans = peek('SFXQ.spans.map(s => ({ id: s.id, n0: s.n0, n1: s.n1, name: s.name, set: s.set, o: s.o }))');
      const swhere = peek('SFXQ.spans.map(s => { const v = new THREE.Vector3(); return sfxPos(s.set, s.at, v) ? [v.x, v.y, v.z] : null; })');
      // (a word the story cannot place sounds from where a cue naming no place would, its set's middle or, with no set, the
      // story's own: finite, so each word is looked up through the story's own sfxPos. Found: a word sfxPos places
      // elsewhere (the shared sfxPos reads a set's anchors and, where a set has one, its point(word): a globe's airport by
      // its code, since v320; spatial's and proteins' own read a protein's name, with no set), or one of its set's anchors
      // that itself lies at the set's middle (the globe's 'centre'). Until 8 December 2026 only a set's anchors were
      // looked up, and those three stories' cues, all placed, read as lost)
      const lost = peek(`typeof GL === "undefined" || !GL.sets ? [] : (() => {
        const v = new THREE.Vector3(), w = new THREE.Vector3(), own = (o, k) => !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k);
        const middle = (s, at) => { let p = s.anchors[at]; if (typeof p === "function") p = p(); return !p || (+p[0] === 0 && +p[1] === 0 && +p[2] === 0); };
        return SFXQ.cues.concat(SFXQ.spans).filter(c => {
          if (c.set != null && !GL.sets[c.set]) return true;   // a set the story does not have: the world's origin
          if (typeof c.at !== "string") return false;
          sfxPos(c.set, c.at, v); sfxPos(c.set, null, w);
          return v.distanceToSquared(w) < 1e-12 && !(c.set != null && own(GL.sets[c.set].anchors, c.at) && middle(GL.sets[c.set], c.at));
        }).map(c => c.set != null && !GL.sets[c.set] ? "no such set: " + c.name + " at " + c.set : "no such anchor: " + c.name + " at " + (c.set == null ? "(no set)" : c.set) + "." + c.at);
      })()`);
      const out = { T, n: cues.length, spans: spans.length, bad: lost.slice(), busy: { t: 0, k: 0 }, dense: { t: 0, k: 0 } };
      const fmtT = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');
      const what = c => `${c.name} at ${fmtT(c.n)} (story time ${c.t.toFixed(1)})`;
      cues.forEach((c, i) => {
        if (!lib.SOUNDS[c.name]) out.bad.push(`unknown sound: ${what(c)}`);
        if (!(where[i] && where[i].every(Number.isFinite))) out.bad.push(`no place for ${what(c)} (${c.set}: ${JSON.stringify(c.at)})`);
        if (!(c.n >= 0 && c.n <= T)) out.bad.push(`outside the story (0 to ${T.toFixed(1)}): ${what(c)}`);
      });
      spans.forEach((s, i) => {
        if (!lib.DRONES[s.name]) out.bad.push(`unknown continuous sound: ${s.name} (${s.id})`);
        if (!(swhere[i] && swhere[i].every(Number.isFinite))) out.bad.push(`no place for the span ${s.id} (${s.set})`);
        if (!(s.n0 >= 0 && s.n1 <= T + 0.01 && s.n1 > s.n0)) out.bad.push(`span ${s.id} outside the story or empty (${s.n0.toFixed(1)} to ${s.n1.toFixed(1)})`);
      });
      const ok = cues.filter(c => lib.SOUNDS[c.name]).sort((a, b) => a.n - b.n);
      if (ok.length < L.min || ok.length > L.max) out.bad.push(`${ok.length} cues (expected ${L.min} to ${L.max})`);
      // density: onsets in any 3 s, a marked sequence aside
      const plain = ok.filter(c => !c.o.seq);
      for (const c of plain) {
        const k = plain.filter(d => d.n >= c.n && d.n < c.n + L.window).length;
        if (k > out.dense.k) out.dense = { t: c.n, k };
        if (k > L.onsets) { out.bad.push(`${k} onsets in ${L.window} s from ${fmtT(c.n)}`); break; }
      }
      // two of one sound closer than its gap (the second would not play)
      for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length && ok[j].n - ok[i].n < 1; j++) {
        const a = ok[i], b = ok[j];
        if (a.name === b.name && !b.o.force && (b.n - a.n) * 1000 < (lib.SOUNDS[a.name].gap || 0)) out.bad.push(`two ${a.name} ${((b.n - a.n) * 1000).toFixed(0)} ms apart (its gap is ${lib.SOUNDS[a.name].gap} ms) at ${fmtT(a.n)}`);
      }
      // overlap: the voices sounding at once (from each cue's own length), and the continuous sounds
      const ev = [];
      for (const c of ok) { const len = lib.length(c.name, c.o) + (+c.o.delay || 0); ev.push([c.n, 1], [c.n + len, -1]); }
      ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let k = 0;
      for (const [t, d] of ev) { k += d; if (k > out.busy.k) out.busy = { t, k }; }
      if (out.busy.k > L.voices) out.bad.push(`${out.busy.k} cue voices at once at ${fmtT(out.busy.t)} (at most ${L.voices})`);
      const sv = [];
      for (const s of spans) sv.push([s.n0, 1], [s.n1, -1]);
      sv.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let m = 0, mm = 0;
      for (const [, d] of sv) { m += d; mm = Math.max(mm, m); }
      if (mm > L.drones) out.bad.push(`${mm} continuous sounds at once (at most ${L.drones})`);
      out.busyAt = fmtT(out.busy.t); out.denseAt = fmtT(out.dense.t);
      out.names = [...new Set(ok.map(c => c.name))].join(' ');
      out.every = ok.length > 1 ? T / ok.length : T;
      return out;
    }, Object.assign({}, LIMITS, { min: FEW.has(key) ? 1 : LIMITS.min, max: MANY[key] || LIMITS.max }));
  } catch (e) { r = { bad: ['did not load: ' + String(e).split('\n')[0]] }; }
  if (r.none) r = { bad: ['no sound effects block (SFXQ) in this story yet'] };
  if (errors.length) r.bad = (r.bad || []).concat(errors.map(e => 'page error: ' + e));
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  if (r.bad.length) failed = true;
  console.log(`${r.bad.length ? 'FAIL' : 'ok  '} ${key.padEnd(9)} ${r.n === undefined ? '' : `${String(r.n).padStart(2)} cues, ${r.spans} spans, one every ${r.every.toFixed(0)} s; busiest ${r.busy.k} voices at ${r.busyAt}, ${r.dense.k} onsets in 3 s at ${r.denseAt}`} (${secs} s)`);
  if (r.names) console.log(`          ${r.names}`);
  for (const b of r.bad) console.log('     ' + b);
  rows.push([key, r]);
  await page.close();
}
await browser.close();
console.log(failed ? 'sound cues: FAILED' : 'sound cues: all good');
process.exit(failed ? 1 : 0);
