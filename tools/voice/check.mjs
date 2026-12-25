// Checks a story narrated with narrate.mjs in headless Chromium, from the recording the page itself decodes:
//   - every spoken line starts 0.3 s after its cue (the words found in the decoded audio against NARRATION_SYNC and the
//     panel's data-at cues, or a data-line's time from the timeline's data), and nothing else is spoken; each chapter
//     starts with its heading's words and its words end
//     where NARRATION_ENDS says, before its slideshow stop;
//   - the story's clock follows the sound while it plays;
//   - a jump to a line lands the sound there, in step with the clock;
//   - the slideshow stops at each chapter's end with the voice finished, and Next goes on with the sound; a story without
//     stops (its slidesOn false with the Slideshow on: the dive, one shot of four minutes, and its copy dive2) has this
//     part left out, said in a line, and its chapters' words are not held to end before a stop (the Cloud Forest test
//     scene, plan row CF, stage 2a: on the dive this check failed twelve times for stops the story never makes);
//   - in a story in two languages (LANGS, setLang: the pass story), the language given (--lang de; else the page's
//     own) is checked with its own recording, and switching to the other language while it plays changes the
//     recording in place, the sound going on from where the story is, and back again.
//   - the words on the panel are the ones the recording was made from (src/recording.json, tools/voice/words.mjs): refused,
//     naming the sentence that changed; a recording with no record is said, not refused.
// Whether it sounds right can only be heard.
// Usage: node tools/voice/check.mjs <key> [base-url] (no base-url: it serves the folder itself, on a free port) [--quick | --words] [--lang de] (--quick: three
// chapters' slideshow stops instead of all; --words: the words against the recording's alone, in seconds). PLAYWRIGHT_MODULE and CHROMIUM_PATH as in tools/smoke.mjs.
const args = process.argv.slice(2);
const li = args.indexOf('--lang'), LANG = li >= 0 ? args[li + 1] : '';
const pos = args.filter((a, i) => !a.startsWith('--') && !(li >= 0 && i === li + 1));
const key = pos.find(a => !/^https?:/.test(a));
let base = pos.find(a => /^https?:/.test(a));
if (!key) { console.error('usage: node tools/voice/check.mjs <story key> [base-url] [--quick | --words] [--lang de]'); process.exit(1); }
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
// (no address given: this folder served on a free port, as narrate.mjs does; the process's exit closes it)
if (!base) base = (await (await import('../lib/serve.mjs')).serve((await import('node:url')).fileURLToPath(new URL('../..', import.meta.url)))).url;
// the sound, and the narration beside it (v404), are off until a device turns them on: this one has
await page.addInitScript(() => { try { localStorage.setItem('narrationMuted3', '0'); localStorage.setItem('narrationOn2', 'on'); } catch (e) { /* storage blocked */ } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
const wait = ms => new Promise(r => setTimeout(r, ms));
let failed = 0;
const ok = (good, what) => { console.log((good ? 'ok   ' : 'FAIL ') + what); if (!good) failed++; };
const probe = () => page.evaluate(() => { const n = HOST.cur && HOST.cur.peek('AUD'); return { t: HOST.cur.peek('APP.t'), playing: HOST.cur.peek('APP.playing'), pos: n && n.pos(), label: n && n.label(), at: HOST.cur.peek('SLIDE.at'), url: n && n.url }; });
async function until(what, test, ms = 30000) {
  const t0 = Date.now();
  let p;
  while (Date.now() - t0 < ms) { p = await probe(); if (test(p)) return p; await wait(100); }
  throw new Error(`${what}: ${JSON.stringify(p)}`);
}

// (a story package listed as hidden has its card on the Stories screen in developer mode only, one listed as experiments
// on the Experiments set of cards, or on the earlier ones: #experiments and #earlier open the Stories screen there)
// (and What is new marked seen for the release, or its card covers the Stories screen)
const { existsSync, readFileSync } = await import('node:fs');
let exp = '';
if (existsSync(new URL(`../../packages/${key}/story.json`, import.meta.url))) {
  const rel = JSON.parse(readFileSync(new URL('../../whatsnew.json', import.meta.url), 'utf8')).version;
  const sj = JSON.parse(readFileSync(new URL(`../../packages/${key}/story.json`, import.meta.url), 'utf8'));
  exp = sj.list !== 'experiments' ? '' : sj.earlier === true ? '#earlier' : '#experiments';   // (#earlier: the third set of cards)
  await page.addInitScript(rel => { try { localStorage.setItem('devMode', 'on'); localStorage.setItem('devSeen', rel); } catch (e) { /* storage blocked */ } }, rel);
}
await page.goto(base + 'index.html' + exp);
await page.waitForFunction(k => typeof HOST !== 'undefined' && HOST.list && document.querySelector(`#picker .card[data-story="${k}"]`), key, { timeout: 30000 });
await page.click(`#picker .card[data-story="${key}"]`); // a real tap: it unlocks the sound and starts the story
await page.waitForFunction(k => HOST.curKey === k && HOST.cur && !HOST.busy && HOST.cur.peek('AUD && AUD.buf'), key, { timeout: 120000 });
await until('the narration playing', p => p.label === 'Sound on' && p.pos !== null, 30000);
// a story in two languages: the one asked for (its recording decoded), then the other one for the switch below
const langs = await page.evaluate(() => HOST.cur.peek('typeof LANGS !== "undefined" ? LANGS : null'));
if (LANG && !(langs || []).includes(LANG)) { console.error(`${key} has no language ${LANG}` + (langs ? ` (it has ${langs.join(', ')})` : '')); process.exit(1); }
// the language switched while the story plays: the other recording, decoded, and the sound playing from the story
async function switchTo(l) {
  const was = (await probe()).url;
  await page.evaluate(l => HOST.cur.peek(`setLang('${l}', false)`), l);
  const p = await until(`the ${l} recording`, p => p.url !== was && p.pos !== null, 30000);
  await page.waitForFunction(() => HOST.cur.peek('AUD && AUD.buf && AUD.label() === "Sound on"'), null, { timeout: 120000 });
  return p;
}
if (LANG && LANG !== await page.evaluate(() => HOST.cur.peek('LANG'))) await switchTo(LANG);
const CUR = langs ? await page.evaluate(() => HOST.cur.peek('LANG')) : '';
// a story without stops: its own slidesOn false with the Slideshow switched on (as smoke's slideshow step asks it), the
// switch then put back as it was
const noStops = await page.evaluate(k => { const was = HOST.slides.on(k); HOST.slides.set(k, true); const has = !!HOST.cur.peek('typeof slidesOn !== "function" || slidesOn()'); HOST.slides.set(k, was); return !has; }, key);
console.log(`checking ${key}${CUR ? ` in ${CUR}` : ''}: ${(await probe()).url}${noStops ? ' (a story without stops: no slideshow part)' : ''}`);
// (25 December 2026) the words now against the words the recording was made from, read as narrate.mjs reads them, near the
// story's start. A failure here (a warning in tools/packages/check.mjs --load): this is the recording's own test
{
  const W = await import('./words.mjs'), dir = (await import('node:url')).fileURLToPath(new URL(`../../packages/${key}`, import.meta.url)), l = CUR || 'en';
  let rec = null, bad = '';
  try { rec = W.record(dir + '/src'); } catch (e) { bad = e.message; }
  if (rec && rec.langs[l]) bad = W.sounds(rec, dir).join('; ') || W.told(rec, l, W.spoken(await page.evaluate(W.READ, W.SMALL), l).read, key);
  if (!rec && !bad) console.log(`note ${key}: no src/${W.RECORD}, so it is not known which words the recording was made from (node tools/voice/words.mjs --help)`);
  else ok(!bad, bad || `the recording was made from the words on the panel (src/${W.RECORD})`);
}
if (args.includes('--words')) { await browser.close(); console.log(failed ? `${failed} FAILED` : 'all passed'); process.exit(failed ? 1 : 0); }
// the longest time between two frames since the last reset (a loaded machine draws software WebGL slowly)
await page.evaluate(() => { let last = performance.now(); window.__gap = 0; const f = () => { const n = performance.now(); window.__gap = Math.max(window.__gap, (n - last) / 1000); last = n; requestAnimationFrame(f); }; requestAnimationFrame(f); });

// ------------------------------------------------------------------ the recording against the story's cues
const R = await page.evaluate(() => {
  const P = HOST.cur.peek, CH = P('CH').map((c, i) => ({ key: c.key, name: c.name, a: c.a, b: c.b, na: P(`narrT(${c.a})`), stop: P(`slideStop(${i})`) }));
  const ends = P('typeof NARRATION_ENDS === "object" ? NARRATION_ENDS : {}');
  // the cues with words to say: not small print, not a button, not a line carrying on the one before (lower case)
  const cues = [];
  // (F6: a panel line the timeline's data times, data-line, has an empty data-at and the story's own time, ST.items, as
  // narrate.mjs reads it; one no event times never shows and is not said)
  const timed = new Map();
  try { for (const it of P('typeof ST === "object" && ST && Array.isArray(ST.items) ? ST.items : []')) for (const x of it.els || []) if (x && x.el) timed.set(x.el, x.at - it.ch.a); } catch (e) { /* none */ }
  const atOf = el => (el.dataset.line && timed.has(el) ? timed.get(el) : +el.dataset.at || 0);
  for (const sec of document.querySelectorAll('section.ch')) {
    const c = CH.find(c => c.key === sec.dataset.ch);
    const mine = [];
    for (const el of sec.querySelectorAll('[data-at]')) {
      if (el.closest('.credits') || !isFinite(atOf(el))) continue;
      const x = el.cloneNode(true); x.querySelectorAll('button, svg').forEach(b => b.remove());
      // (data-say: what is said in its place; empty, not read, as a chart or a live counter)
      const txt = (el.hasAttribute('data-say') ? el.dataset.say : x.textContent).replace(/\s+/g, ' ').trim();
      if (txt) mine.push({ s: c.a + atOf(el), txt });
    }
    // (in story time; a line starting in lower case carries on the one before unless that one ended: 'Weitersagen!' /
    // 'wie sich ...' are two lines)
    mine.sort((a, b) => a.s - b.s).forEach((m, i) => {
      if (i && /^\p{Ll}/u.test(m.txt) && !/[.!?]$/.test(mine[i - 1].txt)) return;
      cues.push({ ch: c.key, s: m.s, rec: P(`narrT(${m.s})`), text: m.txt.slice(0, 40) });
    });
  }
  // the sound: loud 20 ms windows, joined across gaps under 0.55 s (a sentence's own pauses)
  const b = P('AUD.buf'), d = b.getChannelData(0), sr = b.sampleRate, w = Math.round(sr * 0.02), on = [];
  for (let i = 0; i + w <= d.length; i += w) { let e = 0; for (let j = i; j < i + w; j++) e += d[j] * d[j]; on.push(Math.sqrt(e / w) > 0.01); }
  const spans = [];
  on.forEach((v, i) => { if (!v) return; const t = i * 0.02, l = spans[spans.length - 1]; if (l && t - l[1] < 0.55) l[1] = t + 0.02; else spans.push([t, t + 0.02]); });
  // (a data-line no timed element holds, ST.items unread: read at its chapter's start, said below rather than silently)
  const lost = [...document.querySelectorAll('section.ch [data-line]')].filter(el => !timed.has(el)).length;
  return { CH, ends, cues, spans, lost, dur: b.duration, end: P('T_END') };
});
if (R.lost) console.warn(`${key}: ${R.lost} panel line(s) the timeline times (data-line) not among the story's timed elements (ST.items not read): each at its chapter's start here`);
const near = (x, y, e) => Math.abs(x - y) <= e;
const on = R.cues.map(c => c.rec + 0.3); // where each line's words should start
// a cue's words start there; nothing is heard in the 0.4 s before (the line before has ended); and words that start
// after a longer silence (0.8 s, the least between two lines) start at a cue: a pause inside a line is shorter
const missing = R.cues.filter(c => !R.spans.some(([a]) => near(a, c.rec + 0.3, 0.15)));
const early = R.cues.filter(c => R.spans.some(([a, b]) => a < c.rec - 0.1 && b > c.rec - 0.1));
const stray = R.spans.filter(([a], i) => i && a - R.spans[i - 1][1] >= 0.8 && !on.some(o => near(a, o, 0.15)));
const inner = R.spans.filter(([a], i) => !on.some(o => near(a, o, 0.15))).length;
ok(!missing.length && !early.length && !stray.length, `${R.cues.length} lines, each starting 0.3 s after its cue in the decoded recording (${R.dur.toFixed(1)} s, the story ${R.end.toFixed(1)} s), quiet before each; ${inner} pauses inside lines` +
  (missing.length ? `; no words at ${missing.map(c => `${c.ch} ${c.rec.toFixed(2)} "${c.text}"`).join(', ')}` : '') +
  (early.length ? `; words still going at ${early.map(c => `${c.ch} ${c.rec.toFixed(2)} "${c.text}"`).join(', ')}` : '') +
  (stray.length ? `; words without a cue at ${stray.map(s => s[0].toFixed(2)).join(', ')}` : ''));
for (const [i, c] of R.CH.entries()) {
  const next = R.CH[i + 1] ? R.CH[i + 1].na : R.end, mine = R.spans.filter(([a]) => a >= c.na && a < next);
  const first = R.cues.filter(x => x.ch === c.key).sort((x, y) => x.s - y.s)[0], last = mine.length ? mine[mine.length - 1][1] : null;
  const e = R.ends[c.key];
  // (in two languages NARRATION_ENDS is the later of the two: this language's words may end before it)
  const early = langs && langs.length > 1 && last !== null && last <= e - 0.3;
  ok(mine.length && first && near(mine[0][0], first.rec + 0.3, 0.15) && e !== undefined && last <= e + 0.05 && (last > e - 0.3 || early) && (noStops || e <= c.stop),
    `${c.name}: starts with "${first ? first.text : '?'}" at ${mine.length ? mine[0][0].toFixed(2) : '-'} s (chapter at ${c.na.toFixed(2)}); words end at ${last === null ? '-' : last.toFixed(2)} (NARRATION_ENDS ${e}${early ? ', the other language\'s' : ''}), ${noStops ? 'no stop' : `stop at ${c.stop.toFixed(2)}`}`);
}

// ------------------------------------------------------------------ the clock follows the sound
{
  // (after a moment: the clock eases onto the sound once it starts; software WebGL draws a frame every 0.1 s or so)
  // the clock moves once a frame, so it may lag the sound by the longest time between two frames (gap, measured)
  await wait(2000);
  await page.evaluate(() => { window.__gap = 0; });
  const q = [];
  for (let k = 0; k < 16; k++) { q.push(await probe()); await wait(250); }
  const gap = await page.evaluate(() => window.__gap);
  const d = q.filter(p => p.pos !== null).map(p => Math.abs(p.pos - p.t)).sort((a, b) => a - b);
  ok(d.length >= 14 && d[d.length - 1] < 0.3 + gap && q[q.length - 1].pos > q[0].pos + 3, `the clock follows the sound: ${q[0].t.toFixed(2)} -> ${q[q.length - 1].t.toFixed(2)} s, ${d[d.length >> 1].toFixed(2)} s apart (median), at most ${d[d.length - 1].toFixed(2)} (frames up to ${gap.toFixed(2)} s apart)`);
}

// the clock and the sound in step within 8 s: no further apart than 0.3 s and the longest time between two frames in
// the last 0.8 s (the clock eases onto the sound over a few frames)
async function inStep() {
  const t0 = Date.now();
  let p, gap;
  do {
    await page.evaluate(() => { window.__gap = 0; });
    await wait(800);
    p = await probe(); gap = await page.evaluate(() => window.__gap);
  } while (!(p.pos !== null && Math.abs(p.pos - p.t) < 0.3 + gap) && Date.now() - t0 < 8000);
  return [p, gap];
}

// ------------------------------------------------------------------ jumps
// (up to six lines spread over the story, each the fourth of its stretch; a story of under 24 lines, a template's, its
// first lines in turn: i % 1 === 3 picked none, F6)
const every = Math.max(1, Math.floor(R.cues.length / 6)), pick = R.cues.filter((c, i) => i % every === Math.min(3, every - 1)).slice(0, 6);
for (const c of pick) {
  await page.evaluate(t => HOST.cur.peek(`(APP.seek(${t}), APP.playing || APP.togglePlay())`), c.rec);
  try {
    // the sound starts where the story jumped to (its line's words 0.3 s on), then the two keep in step
    const a = await until('sound after the jump', p => p.pos !== null && p.t >= c.rec - 0.05 && p.t < c.rec + 3, 8000);
    const [b, gap] = await inStep();
    const span = R.spans.find(([x]) => near(x, c.rec + 0.3, 0.15));
    ok(span && a.pos >= c.rec - 0.15 && a.pos < c.rec + 1 && Math.abs(b.pos - b.t) < 0.3 + gap,
      `a jump to "${c.text}" (${c.rec.toFixed(2)} s, its words from ${span ? span[0].toFixed(2) : '-'}): the sound from ${a.pos.toFixed(2)}, then ${b.pos.toFixed(2)} with the clock at ${b.t.toFixed(2)}`);
  } catch (e) { ok(false, `a jump to "${c.text}": ${e.message}`); }
}

// ------------------------------------------------------------------ the other language (a story in two)
// switched while the story plays: the other recording plays on from where the story is, in step; switched back while
// paused: still paused and quiet, and Play goes on from there in this language's recording
if (langs && langs.length > 1) {
  const other = langs.find(l => l !== CUR), c = R.cues[Math.floor(R.cues.length / 2)];
  try {
    await page.evaluate(t => HOST.cur.peek(`(APP.seek(${t}), APP.playing || APP.togglePlay())`), c.rec + 1);
    await until('playing before the switch', p => p.pos !== null && p.playing, 8000);
    await inStep();
    const b = await probe(), a = await switchTo(other), [n, gap] = await inStep();
    const lang = await page.evaluate(() => HOST.cur.peek('LANG'));
    ok(lang === other && a.url !== b.url && a.t >= b.t - 0.3 && a.pos >= a.t - 0.5 && n.playing && Math.abs(n.pos - n.t) < 0.3 + gap,
      `switched to ${other} while playing at ${b.t.toFixed(2)} s: ${a.url}, the sound from ${a.pos.toFixed(2)} (the clock at ${a.t.toFixed(2)}), then ${n.pos.toFixed(2)} with the clock at ${n.t.toFixed(2)}`);
    await page.evaluate(() => HOST.cur.peek('APP.playing && APP.togglePlay()'));
    const s = await probe();
    await page.evaluate(l => HOST.cur.peek(`setLang('${l}', false)`), CUR);
    await page.waitForFunction(() => HOST.cur.peek('AUD && AUD.buf && AUD.label() === "Sound on"'), null, { timeout: 120000 });
    await wait(800);
    const q = await probe();
    await page.evaluate(() => HOST.cur.peek('APP.togglePlay()'));
    const r = await until('Play after the switch back', p => p.pos !== null && p.playing, 8000), [m, gap2] = await inStep();
    ok(!q.playing && q.pos === null && Math.abs(q.t - s.t) < 0.05 && q.url !== a.url && r.pos >= s.t - 0.5 && r.pos < s.t + 1.5 && Math.abs(m.pos - m.t) < 0.3 + gap2,
      `switched back to ${CUR} while paused at ${s.t.toFixed(2)} s: still paused and quiet (${q.url}); Play: the sound from ${r.pos.toFixed(2)}, then ${m.pos.toFixed(2)} with the clock at ${m.t.toFixed(2)}`);
  } catch (e) { ok(false, `switching the language: ${e.message}`); }
}

// ------------------------------------------------------------------ the slideshow
// (a story without stops: none to wait at, so none checked; said, not passed in silence)
if (noStops) console.log(`no stops: ${key} never waits at a chapter's end (its slidesOn is false with the Slideshow on), so the slideshow part is left out`);
else await page.evaluate(k => HOST.slides.set(k, true), key);
const which = noStops ? [] : args.includes('--quick') ? [0, Math.floor(R.CH.length / 2), R.CH.length - 1] : R.CH.map((c, i) => i);
for (const i of which) {
  const c = R.CH[i], e = R.ends[c.key];
  await page.evaluate(t => HOST.cur.peek(`(APP.seek(${t}), APP.playing || APP.togglePlay())`), Math.max(c.na, c.stop - 2.5));
  let heard = -1;
  try {
    const p = await until(`stop ${i}`, p => { if (p.pos !== null && p.pos < c.stop + 1) heard = Math.max(heard, p.pos); return p.at === i && !p.playing; }, 20000);
    await wait(600);
    const q = await probe();
    ok(near(p.t, c.stop, 0.01) && heard >= Math.min(e, c.stop - 0.3) - 0.15 && q.pos === null,
      `${c.name}: the slideshow waits at ${p.t.toFixed(2)} (stop ${c.stop.toFixed(2)}); the voice heard to ${heard.toFixed(2)} (words end ${e}), then quiet`);
    await page.evaluate(() => document.getElementById('btnNext').click());
    if (i < R.CH.length - 1) {
      await until('Next', p => p.playing && p.pos !== null && p.t > c.stop + 0.3, 10000);
      // the clock eases onto the sound over a few frames
      const [n, gap] = await inStep();
      ok(n.playing && n.pos !== null && Math.abs(n.pos - n.t) < 0.3 + gap, `  Next: playing on, the sound at ${n.pos === null ? '-' : n.pos.toFixed(2)} with the clock at ${n.t.toFixed(2)} (frames up to ${gap.toFixed(2)} s apart)`);
    }
  } catch (err) { ok(false, `${c.name}: ${err.message}`); }
}
await page.evaluate(() => HOST.slides.set(HOST.curKey, false));
ok(!errors.length, 'no console errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
await browser.close();
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
