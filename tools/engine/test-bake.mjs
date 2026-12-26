// node tools/engine/test-bake.mjs [--app <dir>] [--keep]
// A story's timing retimed in the studio and baked back (step 16, slice P1-9; tools/engine/SPEC.md, "The timeline as data";
// docs/agents/studio.md, "A story's timing in the lane view"), end to end on hello in headless Chromium, against a relay of
// its own (--static <app> --scenes <a temporary folder>, no password):
// - a copy made as the shell makes one (HOST.arrange.copy); the studio lists it, and its Timing button (the pane's) opens its
//   timeline in the lane view: a lane each set, param, the camera, the panel, the sound, the labels;
// - events moved by known amounts through the lane view's own paths: drags (a panel line, the camera, a label), an Alt copy
//   (a sound cue), the arrow keys (a cue), the length field (a ramp), Delete (a cue); Undo and Redo give the same back;
//   the studio's events are exactly the story's own with those changes; Save writes them into the copy's layout.json as
//   story.timeline { v: 1, from: the story's TIMELINE.fp, ev } and keeps what the copy held besides;
// - the copy played (#hello&arr=<copy>) builds that timeline: nothing dropped, the story's timed parts differ from its own;
// - tools/engine/bake.mjs reads the copy from the relay, prints the moves (--dry), writes src/timeline.json in a made-up app
//   (tools/engine and hello copied into a temporary folder: the app given is never written), and the story built there;
//   --check then says the file holds the copy's timing (exit 0: the copy's from is the story's old print, its events the
//   file's), and a bake again writes nothing;
// - the baked story (its built main.js served in place of the app's) plays exactly as the copy did: every key of TR, the
//   camera's waypoints and turns, the sound cues, the story labels, the panel lines' times, the chapters, the end, the
//   story's state and camera at seven times; and the copy on the baked story plays the story's own (its timing dropped as
//   made on another timeline: the same timing);
// - a copy whose timing was made on an older timeline opens in the lane view from the story's own events, its Save offered
//   at once; a copy's label with an <img onerror> plays as text (no image, no script), and with the shortcuts' ramp moved
//   past the lane's two others the snaps the story's code times follow that ramp (tlAt by its values);
// - the narration as data (the airports pilot): an airports copy's Timing shows the spoken lines above the lanes, read-only
//   (TLS.own.voice: the panel's words, a computed number shown as …, no bar chart, button or small print; each at the story's
//   own line time, the intro's last to where its words end, 11.35 s; no hit in its lane, a press there changes nothing), and
//   a panel line moved leaves them where they are (the recording is fixed); the view one lane taller for it, airports' lanes
//   past its height scrolled by Shift and the wheel (or the wheel over their names), the voice lane pinned; the words read
//   past a brace in a string, a nested template and a tag of the line's own name (airports' paths.def among them).
// - (F6, 8 December 2026) a story made from each template (tools/packages/new.mjs into a made-up app beside the checkout's
//   shell, served by a relay of its own): its timeline holds the narration's timing from the start, which the story plays
//   (NARRATION_SYNC, NARRATION_ENDS, T_END, the chapters on the recording's clock: the template's own clock, and a voice's
//   pairs written by narrationWrite as narrate.mjs writes them); its copy's Timing shows the spoken lines once a voice is
//   laid out (the template's words, its step() line's too, each at its line's time, a chapter's last to where its words
//   end, the voice's end taken through its pairs) and none on the template's own clock (no ends); the globe template's
//   helper-written lines (legendHTML, step()) read by their names (tlSay, tlArgs); a panel line dragged and saved; bake.mjs
//   bakes it from the relay into the made-up app, the narration in the file kept byte for byte, built there, --check holding.
// --app: the app to serve (default this checkout); hello needs release 350 and airports 321, so before that release a
// scratch copy whose sw.js VERSION says networks-v350 (node tools/release.mjs run there). Playwright with Chromium
// (PLAYWRIGHT_MODULE names it).
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { freePort } from '../lib/serve.mjs';
import { norm, fp, read, narrationWrite, narrationLines } from './timeline.mjs';
import { BESIDE } from './story.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const args = process.argv.slice(2), opt = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const APP = path.resolve(opt('--app') || ROOT), KEEP = args.includes('--keep');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + String(more).slice(0, 900) : '')); } else console.log('ok   ' + what); };
const J = x => JSON.stringify(x);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'bake-')), SC = path.join(TMP, 'scenes'), MADE = path.join(TMP, 'app');
fs.cpSync(path.join(APP, 'tools', 'studio', 'test', 'scenes', 'test'), path.join(SC, 'test'), { recursive: true });
const OWN = read(path.join(APP, 'packages', 'hello', 'src')).data, OWN_FP = fp(OWN);

// ---- the relay (a second one for the stories made from the templates: their made-up app, F6)
const relays = [];
// (they end with the test, however it ends: a throw before the try below, a missing Playwright, left one running)
process.on('exit', () => relays.forEach(r => r.kill()));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
async function startRelay(stat, scenes) {
  const port = await freePort();
  const relay = spawn(process.execPath, ['relay/server.mjs', '--port', String(port), '--host', '127.0.0.1', '--static', stat, '--scenes', scenes, '--quiet'], { cwd: APP, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '' } });
  relays.push(relay);
  let rout = '';
  const up = await new Promise(res => { const t = setTimeout(() => res(false), 20000); const on = d => { rout += d; if (/listening on http/.test(rout)) { clearTimeout(t); res(true); } }; relay.stdout.on('data', on); relay.stderr.on('data', on); relay.on('exit', () => { clearTimeout(t); res(false); }); });
  return up ? `http://127.0.0.1:${port}/` : 'the relay did not start: ' + rout.slice(0, 400);
}
const base = await startRelay(APP, SC);
if (!/^http/.test(base)) { console.log(base); relays.forEach(r => r.kill()); process.exit(1); }

const PW = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'), chromium = PW.chromium || PW.default.chromium;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
async function open(hash, o) {
  o = o || {};
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { try { for (const [k, v] of [['collabAutoAll', 'off'], ['collabAutoWelcome', 'off'], ['tutorialHold', 'off'], ['runAuto', 'off'], ['collabAskDefault', 'walk'], ['collabMenus', 'full']]) localStorage.setItem(k, v); } catch (e) { /* none */ } });
  const p = await ctx.newPage();
  const tag = o.tag || hash;
  p.on('pageerror', e => errors.push(tag + ': ' + (e.stack || e.message)));
  p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(tag + ': ' + m.text()); });
  if (o.main) await p.route(/\/packages\/hello\/main\.js(\?.*)?$/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(o.main, 'utf8') }));
  await p.goto((o.base || base) + 'index.html' + hash, { timeout: 90000 });
  return p;
}
const until = (p, fn, arg, ms) => p.waitForFunction(fn, arg, { timeout: ms || 60000, polling: 100 }).then(() => true, () => false);
const built = p => until(p, () => typeof HOST !== 'undefined' && HOST.curKey === 'hello' && !!HOST.cur && HOST.loading.built() && HOST.cur.peek('typeof TLX === "object" && !!TLX.own'), null, 120000);
// what a story's timeline made, exactly (the cues in their order: data first, then the story's code)
const SAMPLE = `JSON.stringify({ tr: Object.keys(TR).sort().map(n => [n, TR[n]]), wp: ST.wp, yaw: ST.yaw.map(y => [y.k, y.t0, y.c]),
  cues: SFXQ.cues.map(c => [c.t, c.name, c.set, c.at, JSON.stringify(c.o)]), spans: SFXQ.spans.map(s => JSON.stringify(s)),
  labels: ST.labels.map(L => [L.set, L.at, L.el.innerHTML, L.el.className, L.tIn, L.tOut]), items: ST.items.map(it => [it.ch.key, it.els.map(e => [e.el.textContent.slice(0, 30), e.at, e.out])]),
  ch: CH.map(c => [c.key, c.name, c.a, c.b]), T_END, st: [0, 5, 12, 30, 55, 77, 85].map(t => storyState(t)), cam: [0, 5, 12, 30, 55, 77, 85].map(t => storyCam(t)) })`;
const sample = async p => JSON.parse(await p.evaluate(s => HOST.cur.peek(s), SAMPLE));

try {
  // ---- a copy, as the shell makes one
  const H = await open('#hello', { tag: 'hello' });
  ok(await built(H), 'hello built (the app serves release 350 or later)');
  const name = await H.evaluate(() => HOST.arrange.copy('hello').catch(e => 'ERR ' + e.message));
  ok(name === 'hello-copy', 'a copy made on the relay (HOST.arrange.copy)', name);
  const aname = await H.evaluate(() => HOST.arrange.copy('airports').catch(e => 'ERR ' + e.message));
  ok(aname === 'airports-copy', 'an airports copy made too (its timeline holds the narration\'s timing)', aname);
  const own = await sample(H);
  const ownFpPage = await H.evaluate(() => HOST.cur.peek('TIMELINE.fp'));
  ok(ownFpPage === OWN_FP, 'the page\'s TIMELINE.fp is the fingerprint of the app\'s src/timeline.json', ownFpPage + ' ' + OWN_FP);
  // (what the copy holds besides its timing stays: a chapter's length, kept through the studio's Save)
  const lay0 = JSON.parse(fs.readFileSync(path.join(SC, name, 'layout.json'), 'utf8'));
  lay0.story.labels = { 'kept:0': { dx: 0.01 } };
  fs.writeFileSync(path.join(SC, name, 'layout.json'), J(lay0));
  await H.context().close();

  // ---- the studio: Timing, the lane view, the moves, Save
  const S = await open('#studio&scene=test&edit', { tag: 'studio' });
  const ss = s => S.evaluate(s => HOST.cur.peek(s), s);
  ok(await until(S, () => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && !!HOST.cur && HOST.cur.peek('STUDIO.ready() && COPIES.read && COPIES.list.some(c => c.name === "hello-copy") && canWrite()'), null, 120000), 'the studio lists the copy and may write to the relay');
  await ss(`(X.tab = 'scene', dirty(true), 0)`);
  const btn = await until(S, () => !!document.querySelector('[data-id="arrtime:hello-copy"]'), null, 20000);
  ok(btn, 'the copy\'s row has a Timing button on the page');
  if (btn) await S.evaluate(() => document.querySelector('[data-id="arrtime:hello-copy"]').click());
  ok(await until(S, () => HOST.cur.peek('TLS.open && seqViewState().open && seqViewState().id === "@tl"'), null, 20000), 'Timing opens the copy\'s timeline in the lane view');
  const T0 = await ss('STUDIO.timing()'), V0 = await ss('seqViewState()');
  const start = norm(OWN.ev).ev;
  ok(J(T0.ev) === J(start) && T0.fp === OWN_FP && !T0.dirty, 'the lane view starts from the story\'s own events (the copy has no timing yet)', J({ n: T0.ev.length, fp: T0.fp }));
  ok(['camera', 'panel', 'sound', 'labels'].every(l => V0.lanes.includes(l)) && V0.lanes.includes('ring_people') && V0.lanes.includes('ring'), 'a lane each set, param, the camera, the panel, the sound and the labels', J(V0.lanes));
  const idx = (ev, f) => ev.findIndex(f);
  const step = async () => { await S.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); };
  let want = JSON.parse(J(start));
  const sortW = () => { want = want.map((e, i) => [e, i]).sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).map(x => x[0]); };
  const r2 = x => Math.round(x * 100) / 100;
  // 1. drags: a panel line +1.5 s, the second camera move +0.3 s, the first label +1 s (seqViewDrag: the drag's own commit)
  for (const [f, dt, what] of [[e => e.what === 'line' && e.line === 'ring.lede', 1.5, 'panel line ring.lede'], [e => e.what === 'cam' && e.t > 0, 0.3, 'a camera move'], [e => e.what === 'label', 1, 'a label']]) {
    const ev = (await ss('STUDIO.timing()')).ev, i = idx(ev, f), w = idx(want, f);
    const r = await ss(`seqViewDrag(${i}, ${dt})`);
    want[w] = Object.assign({}, want[w], { t: r2(want[w].t + dt) }); sortW();
    ok(r === true && i >= 0, `dragged: ${what} by ${dt} s`, J({ i, r }));
    await step();
  }
  // 2. an Alt copy of the second sound cue, 2 s later
  {
    const ev = (await ss('STUDIO.timing()')).ev, f = e => e.what === 'cue', all = ev.map((e, i) => [e, i]).filter(x => f(x[0])), i = all[1][1];
    const r = await ss(`seqViewDrag(${i}, 2, true)`);
    want.push(Object.assign({}, ev[i], { t: r2(ev[i].t + 2) })); sortW();
    ok(r === true, 'an Alt copy of a sound cue 2 s later', r);
    await step();
  }
  // 3. the arrow keys: the first cue 0.3 s earlier (three presses, the view focused)
  {
    const ev = (await ss('STUDIO.timing()')).ev, i = idx(ev, e => e.what === 'cue' && e.t >= 0.3), w = idx(want, e => J(e) === J(ev[i]));
    await ss(`(SV.sel = new Set([${i}]), SV.sig = '', 0)`);
    await S.focus('#stuSeq');
    for (let k = 0; k < 3; k++) { await S.keyboard.press('ArrowLeft'); await step(); }
    want[w] = Object.assign({}, want[w], { t: r2(want[w].t - 0.3) }); sortW();
    ok(i >= 0, 'the arrow keys: a cue 0.3 s earlier');
  }
  // 4. the length field: a ramp 0.5 s longer (the row's input, Enter)
  {
    const ev = (await ss('STUDIO.timing()')).ev, i = idx(ev, e => e.what === 'ramp' && e.on === 'ring_links'), w = idx(want, e => J(e) === J(ev[i]));
    await ss(`(SV.sel = new Set([${i}]), SV.sig = '', 0)`);
    await step();
    const shown = await until(S, () => { const x = document.querySelector('#stuSeq .sv-ev input[data-in="dur"]'); return !!x && !x.disabled && x.offsetParent !== null; }, null, 5000);
    ok(shown, 'the selected ramp\'s length field shown');
    await S.fill('#stuSeq .sv-ev input[data-in="dur"]', String(r2(ev[i].dur + 0.5)));
    await S.press('#stuSeq .sv-ev input[data-in="dur"]', 'Enter');
    await step();
    want[w] = Object.assign({}, want[w], { dur: r2(want[w].dur + 0.5) }); sortW();
  }
  // 5. Delete: the last sound cue
  {
    const ev = (await ss('STUDIO.timing()')).ev, all = ev.map((e, i) => [e, i]).filter(x => x[0].what === 'cue'), i = all[all.length - 1][1], w = idx(want, e => J(e) === J(ev[i]));
    await ss(`(SV.sel = new Set([${i}]), SV.sig = '', 0)`);
    await S.focus('#stuSeq');
    await S.keyboard.press('Delete');
    await step();
    want.splice(w, 1);
  }
  const T1 = await ss('STUDIO.timing()');
  ok(J(T1.ev) === J(norm(want).ev) && T1.dirty, 'the studio\'s events are the story\'s own with exactly those changes', J({ got: T1.ev.length, want: want.length, diff: T1.ev.map((e, i) => J(e) === J(norm(want).ev[i]) ? '' : i + ':' + J(e) + ' vs ' + J(norm(want).ev[i])).filter(Boolean).slice(0, 4) }));
  await ss('(STUDIO.timingUndo(-1), STUDIO.timingUndo(-1), STUDIO.timingUndo(1), STUDIO.timingUndo(1), 0)');
  ok(J((await ss('STUDIO.timing()')).ev) === J(T1.ev), 'Undo twice and Redo twice give the same events back');
  // Save (the view's button)
  await S.evaluate(() => document.querySelector('#stuSeq [data-a="tlsave"]').click());
  ok(await until(S, () => { const t = HOST.cur.peek('STUDIO.timing()'); return !t.busy && !t.dirty; }, null, 20000), 'Save: the timing saved', J(await ss('STUDIO.timing()')));
  const lay = JSON.parse(fs.readFileSync(path.join(SC, name, 'layout.json'), 'utf8')), TL = lay.story && lay.story.timeline;
  ok(TL && TL.v === 1 && TL.from === OWN_FP && J(TL.ev) === J(T1.ev), 'layout.json: story.timeline { v: 1, from: the story\'s fingerprint, ev: the studio\'s events }', J(TL && { v: TL.v, from: TL.from, n: TL.ev.length }));
  ok(lay.studio === 1 && lay.story.key === 'hello' && J(lay.story.labels) === J({ 'kept:0': { dx: 0.01 } }), 'layout.json: what the copy held besides its timing kept');
  // (a timing made on an older timeline: opened from the story's own, Save offered at once; the saved layout put back after)
  {
    const stale = JSON.parse(J(lay)); stale.story.timeline.from = 'deadbeef';
    fs.writeFileSync(path.join(SC, name, 'layout.json'), J(stale));
    await ss('(tlClose(true), tlOpen("hello-copy"), 0)');
    ok(await until(S, () => { const t = HOST.cur.peek('STUDIO.timing()'); return t.open && !t.busy; }, null, 20000), 'a copy with a timing on an older timeline opened');
    const T2 = await ss('STUDIO.timing()');
    ok(T2.dirty && /older timeline/.test(T2.note) && J(T2.ev) === J(start), 'it opens from the story\'s own events, Save offered (dirty) and the reason said', J({ dirty: T2.dirty, note: T2.note, same: J(T2.ev) === J(start) }));
    ok(await until(S, () => { const b = document.querySelector('#stuSeq [data-a="tlsave"]'); return !!b && !b.disabled; }, null, 10000), 'its Save button enabled without an edit');
    await ss('(tlClose(true), 0)');
    fs.writeFileSync(path.join(SC, name, 'layout.json'), J(lay));
  }
  // (the narration as data: airports' spoken lines, a lane above the others, read-only; hello's timeline has no narration)
  {
    ok(J((await ss('STUDIO.timing()')).voice) === '[]', 'hello\'s timing: no spoken lines (its timeline holds no narration\'s timing)');
    await ss('(tlClose(true), tlOpen("airports-copy"), 0)');
    ok(await until(S, () => HOST.cur.peek('TLS.open && !TLS.busy && TLS.key === "airports" && seqViewState().open'), null, 30000), 'the airports copy\'s Timing opened in the lane view');
    await step();
    const A0 = await ss('STUDIO.timing()'), V = A0.voice, AV = await ss('seqViewState()'), by = n => V.find(v => v.line === n);
    const AOWN = read(path.join(APP, 'packages', 'airports', 'src')).data, lines = norm(AOWN.ev).ev.filter(e => e.what === 'line');
    ok(V.length >= 25 && AV.voice === V.length, 'airports: its spoken lines in the lane view', J({ n: V.length, view: AV.voice }));
    ok(by('title.h') && by('title.h').words === 'Network theory' && by('nodes.node') && /^Every airport is a node: a single point in the network\. These are all … airports/.test(by('nodes.node').words),
      'the panel\'s words, a number the story works out shown as …', J([by('title.h'), by('nodes.node')]));
    ok(!by('hubs.bars') && !by('outro.credits') && !by('robustness.pct') && !by('outro.go'), 'no bar chart, small print, lone number or button among them');
    ok(V.every((v, i) => { const e = lines.find(x => x.line === v.line); return e && v.t === e.t && v.t1 > v.t && (!i || v.t >= V[i - 1].t); }), 'each at the story\'s own panel line time, in time order, with a length');
    const tl = V.filter(v => v.t < 11).pop();
    ok(tl && tl.t1 === 11.35, 'the intro\'s last spoken line ends where its words end in the recording (17.15 s there, 11.35 s of story time)', J(tl));
    ok(AV.hits.length > 0 && AV.hits.every(h => h.y0 >= 24 + 30) && !AV.lanes.includes('voice'), 'read-only: no hit in its lane (the lanes start below it)', J(AV.hits.slice(0, 3)));
    const box = await S.evaluate(() => { const r = document.querySelector('#stuSeq canvas').getBoundingClientRect(); return [r.left, r.top]; });
    const v0 = V.find(v => v.t > 1);
    const vx = await ss(`svX(${v0.t}) + 3`);
    await S.mouse.click(box[0] + vx, box[1] + 24 + 15);
    await step();
    const A1 = await ss('STUDIO.timing()');
    ok(J(A1.ev) === J(A0.ev) && !A1.dirty && J((await ss('seqViewState()')).sel) === '[]', 'a press on a spoken line selects and changes nothing');
    const li = A0.ev.findIndex(e => e.what === 'line' && e.line === 'nodes.node');
    ok(await ss(`seqViewDrag(${li}, 2)`) === true, 'a panel line dragged 2 s later');
    const A2 = await ss('STUDIO.timing()');
    ok(A2.dirty && J(A2.voice) === J(V), 'the spoken lines stay where the voice speaks (the recording does not move)');
    // (the view one lane taller for the voice lane; airports' lanes, more than it shows, scroll beneath it)
    const pane = await S.evaluate(() => Math.round(document.getElementById('stuSeq').getBoundingClientRect().height));
    ok(pane === AV.h + 30 && AV.lane0 === 24 + 30, 'the view one lane taller for the voice lane, the event lanes below it', J({ pane, h: AV.h, lane0: AV.lane0 }));
    const B0 = await ss('seqViewState()');
    ok(B0.scrollMax > 0 && B0.scroll === 0 && B0.lanes.length * 30 > B0.rect[1] - B0.lane0, 'more lanes than the view shows: they scroll', J({ max: B0.scrollMax, lanes: B0.lanes.length, rect: B0.rect }));
    await S.mouse.move(box[0] + 400, box[1] + 100); await S.keyboard.down('Shift'); await S.mouse.wheel(0, 100); await S.keyboard.up('Shift'); await step();
    const B1 = await ss('seqViewState()'), moved = B0.hits.filter(h => h.y0 >= B0.lane0 + 32 && h.y1 <= B0.rect[1] - 2).map(h => [h, B1.hits.find(g => g.i === h.i)]);
    ok(B1.scroll === 30 && B1.zoom === B0.zoom && B1.t0 === B0.t0 && moved.length > 0 && moved.every(([h, g]) => g && g.y0 === h.y0 - 30) && B1.hits.every(h => h.y0 >= B1.lane0) && J((await ss('STUDIO.timing()')).voice) === J(V),
      'Shift and the wheel: the lanes a lane up, the zoom and time kept, no hit over the voice lane, which stays', J({ scroll: B1.scroll, zoom: [B0.zoom, B1.zoom], n: moved.length }));
    await S.mouse.move(box[0] + 40, box[1] + 100); await S.mouse.wheel(0, -100); await step();
    const B2 = await ss('seqViewState()');
    ok(B2.scroll === 0 && B2.zoom === B0.zoom, 'the wheel over the lanes\' names scrolls them back, the zoom kept', J({ scroll: B2.scroll, zoom: B2.zoom }));
    // (the words: past a brace in a string or a nested template in ${...}, and an element of the line's own name in it)
    const made = "x = `<p data-line=\"a.b\">Before ${x ? `${f('}')} and {` : '}'} after</p>` + `<p data-line=\"c.d\">One ${k.map(v => `<b>${v}</b></p>`).join('')} two</p>` + `<span data-line=\"e.f\">Outer <span>inner</span> tail</span>`";
    ok(await ss(`JSON.stringify([...tlSay(${J(made)})])`) === J([['a.b', 'Before … after'], ['c.d', 'One … two'], ['e.f', 'Outer inner tail']]), 'the words read past braces in strings, nested templates and a tag of the same name', await ss(`JSON.stringify([...tlSay(${J(made)})])`));
    ok(by('paths.def') && by('paths.def').words === 'A shortest path uses the fewest edges between two nodes. …', 'airports\' paths.def, a nested template in ${...}: its words, the template one …', J(by('paths.def')));
    await ss('(tlClose(true), 0)');
  }
  await S.context().close();

  // ---- the copy played: its timeline built
  const C = await open('#hello&arr=hello-copy', { tag: 'copy' });
  ok(await built(C) && await until(C, () => HOST.arrange.state().applied === 'hello-copy', null, 30000), 'the copy played (#hello&arr=hello-copy)');
  const cSig = await C.evaluate(() => HOST.cur.peek('TLX.sig')), cDrop = await C.evaluate(() => HOST.arrange.state().dropped);
  ok(cSig === J(T1.ev) && !cDrop.some(d => /^timeline/.test(d)), 'the copy builds the saved timing, nothing of it dropped', J({ same: cSig === J(T1.ev), cDrop }));
  const copy = await sample(C);
  ok(['tr', 'wp', 'cues', 'labels', 'items'].every(k => J(copy[k]) !== J(own[k])), 'the copy\'s timed parts differ from the story\'s own (keys, waypoints, cues, labels, panel lines)');
  ok(J(copy.ch) === J(own.ch) && copy.T_END === own.T_END, 'its chapters and end as the story\'s');
  await C.context().close();

  // ---- bake: from the relay into a made-up app (tools/engine and hello), built there
  fs.cpSync(path.join(APP, 'tools', 'engine'), path.join(MADE, 'tools', 'engine'), { recursive: true });
  // (and what story.mjs imports from beside tools/engine/, where the copy has it: this checkout's BESIDE)
  for (const f of BESIDE) if (fs.existsSync(path.join(APP, f))) { fs.mkdirSync(path.dirname(path.join(MADE, f)), { recursive: true }); fs.copyFileSync(path.join(APP, f), path.join(MADE, f)); }
  fs.cpSync(path.join(APP, 'packages', 'hello'), path.join(MADE, 'packages', 'hello'), { recursive: true });
  const bk = a => spawnSync(process.execPath, [path.join(HERE, 'bake.mjs'), 'hello', '--relay', base, '--root', MADE, ...a], { encoding: 'utf8', env: { ...process.env, BAKE_TOKEN: '', NOTES_TOKEN: '' } });
  const dry = bk(['--dry']);
  ok(dry.status === 0 && /moved {4}line ring\.lede: at [\d.]+ s -> [\d.]+ s \(\+1\.5 s\)/.test(dry.stdout) && /\(\+0\.3 s\)/.test(dry.stdout) && /\(\+1 s\)/.test(dry.stdout) && /\(-0\.3 s\)/.test(dry.stdout) && /moved {4}ramp ring_links: for/.test(dry.stdout) && /added {4}cue /.test(dry.stdout) && /removed  cue /.test(dry.stdout) && /not baked \(the copy's own, not timing\): .*labels/.test(dry.stdout),
    'bake --dry: the moves by their amounts, the copy, the length, the deletion; the copy\'s other edits named, not baked', dry.stdout + dry.stderr);
  const w = bk([]);
  ok(w.status === 0 && /wrote packages\/hello\/src\/timeline\.json/.test(w.stdout), 'bake: src/timeline.json written', w.stdout + w.stderr);
  const b = spawnSync(process.execPath, [path.join(MADE, 'packages', 'hello', 'src', 'build.mjs')], { cwd: MADE, encoding: 'utf8' });
  ok(b.status === 0, 'the baked story built', (b.stdout + b.stderr).slice(-600));
  const chk = bk(['--check']), baked0 = fs.readFileSync(path.join(MADE, 'packages', 'hello', 'src', 'timeline.json'), 'utf8');
  ok(chk.status === 0 && /made on an earlier timeline/.test(chk.stdout) && /holds this timing/.test(chk.stdout), 'bake --check afterwards: the file holds the copy\'s timing (made on the story\'s old timeline, exit 0)', chk.stdout + chk.stderr);
  const rebake = bk([]);
  ok(rebake.status === 0 && /already holds it: nothing written/.test(rebake.stdout) && fs.readFileSync(path.join(MADE, 'packages', 'hello', 'src', 'timeline.json'), 'utf8') === baked0, 'bake again afterwards: nothing written', rebake.stdout + rebake.stderr);
  const main = path.join(MADE, 'packages', 'hello', 'main.js');

  // ---- the baked story plays as the copy did
  const D = await open('#hello', { tag: 'baked', main });
  ok(await built(D), 'the baked story built in the page (its main.js served)');
  const dFp = await D.evaluate(() => HOST.cur.peek('TIMELINE.fp'));
  ok(dFp === fp(read(path.join(MADE, 'packages', 'hello', 'src')).data) && dFp !== OWN_FP, 'its TIMELINE.fp is the baked file\'s', dFp);
  const baked = await sample(D);
  const keys = Object.keys(copy), diff = keys.filter(k => J(copy[k]) !== J(baked[k]));
  ok(!diff.length, 'the baked story plays exactly as the copy did (' + keys.join(', ') + ')', diff.map(k => k + ': copy ' + J(copy[k]).slice(0, 300) + ' baked ' + J(baked[k]).slice(0, 300)).join(' | '));
  await D.context().close();
  const E = await open('#hello&arr=hello-copy', { tag: 'copy on the baked story', main });
  ok(await built(E) && await until(E, () => HOST.arrange.state().applied === 'hello-copy', null, 30000), 'the copy on the baked story played');
  const eDrop = await E.evaluate(() => HOST.arrange.state().dropped), again = await sample(E);
  ok(eDrop.includes('timeline') && J(again) === J(baked), 'the copy on the baked story: its timing dropped as made on another timeline, and it plays the same', J({ eDrop, same: J(again) === J(baked) }));
  await E.context().close();

  // ---- a copy's words and a moved ramp (the app's own hello): an <img onerror> label plays as text; the shortcuts' ramp
  // (ring_rw from 0 to $L1, first of the lane's three) moved past the two others, and the snaps follow it, not the first
  {
    const lay2 = JSON.parse(J(lay)), ev2 = norm(OWN.ev).ev.map(e => (e.on === 'ring_rw' && e.from === 0 ? Object.assign({}, e, { t: 88 }) : e));
    ev2.push({ t: 10, on: 'labels', what: 'label', set: 'ring', at: 'side', html: '<img src=x onerror="window.__pwned=1">Hi', dur: 5 });
    lay2.story.timeline = { v: 1, from: OWN_FP, ev: ev2 };
    fs.writeFileSync(path.join(SC, name, 'layout.json'), J(lay2));
    const G = await open('#hello&arr=hello-copy', { tag: 'copy with words' });
    ok(await built(G) && await until(G, () => HOST.arrange.state().applied === 'hello-copy', null, 30000), 'a copy with a label of its own and a moved ramp played');
    await G.evaluate(() => new Promise(r => setTimeout(r, 500)));
    const g = JSON.parse(await G.evaluate(() => HOST.cur.peek(`JSON.stringify({ drop: HOST.arrange.state().dropped, img: !!document.querySelector('#labels img'), html: ST.labels.map(L => L.el.innerHTML), snaps: SFXQ.cues.filter(c => c.name === 'snap').map(c => c.t) })`)));
    const pw = await G.evaluate(() => window.__pwned);
    ok(!g.drop.some(d => /^timeline/.test(d)) && !g.img && pw === undefined && g.html.includes('&lt;img src=x onerror="window.__pwned=1"&gt;Hi'), 'the copy\'s <img onerror> label: in as text, no image, no script', J({ drop: g.drop, img: g.img, pw, html: g.html }));
    ok(g.snaps.length > 0 && g.snaps.every(t => t >= 88 && t <= 97), 'the snaps follow the moved ramp (88 to 97 s), found by its values', J(g.snaps));
    await G.context().close();
  }

  // ---- (F6) a story made from each template: the narration's timing as data from the start, its copy's Timing with the
  // spoken lines, a bake that keeps the narration. A made-up app (TMP/tapp): the served app's shell files and packages/ of
  // the two stories alone (new.mjs --root, built with this checkout's tools), served by a relay of its own
  {
    const TA = path.join(TMP, 'tapp'), TSC = path.join(TMP, 'tscenes');
    for (const e of fs.readdirSync(APP, { withFileTypes: true })) {
      if (!['packages', 'examples', 'docs', 'tools', 'relay', 'node_modules'].includes(e.name) && !e.name.startsWith('.')) fs.cpSync(path.join(APP, e.name), path.join(TA, e.name), { recursive: true });
    }
    fs.mkdirSync(path.join(TA, 'packages'), { recursive: true });
    fs.mkdirSync(path.join(TA, 'tools', 'packages'), { recursive: true });
    fs.copyFileSync(path.join(ROOT, 'tools', 'packages', 'SPEC.md'), path.join(TA, 'tools', 'packages', 'SPEC.md'));
    fs.cpSync(path.join(APP, 'tools', 'studio', 'test', 'scenes', 'test'), path.join(TSC, 'test'), { recursive: true });
    const run = a => spawnSync(process.execPath, a, { cwd: ROOT, encoding: 'utf8', timeout: 240000, env: { ...process.env, BAKE_TOKEN: '', NOTES_TOKEN: '' } });
    const out = r => ((r.stdout || '') + (r.stderr || '')).slice(-700);
    const made = [['tvoice', [], 'template'], ['gvoice', ['--globe'], 'globe template']];
    for (const [k, extra, what] of made) {
      const r = run([path.join(ROOT, 'tools', 'packages', 'new.mjs'), k, ...extra, '--root', TA, '--build']);
      ok(r.status === 0 && fs.existsSync(path.join(TA, 'packages', k, 'main.js')), `${k}: made from the ${what} and built (new.mjs --root --build)`, out(r));
    }
    const src = k => path.join(TA, 'packages', k, 'src'), N0 = k => read(src(k)).data.narration;
    ok(made.every(([k]) => J(N0(k).sync) === '[[0,0],[40,40]]' && J(N0(k).ends) === '{}'), 'each holds the narration\'s timing from the start: the story\'s own clock, [[0, 0], [40, 40]], no ends', J(made.map(([k]) => N0(k))));
    // (a voice's pairs and ends into the first, as narrate.mjs writes them, narrationWrite; the second keeps the template's)
    const VS = [[0, 0], [24, 20], [50, 40]], VE = { title: 22, grow: 47 };
    narrationWrite(src('tvoice'), VS, VE);
    const rb = run([path.join(src('tvoice'), 'build.mjs'), '--root', ROOT]), rs = run([path.join(ROOT, 'tools', 'packages', 'scan.mjs'), '--root', TA]);
    ok(rb.status === 0 && rs.status === 0, 'tvoice: a voice\'s pairs and ends written into its file (narrationWrite), built and listed', out(rb) + out(rs));
    const tbase = await startRelay(TA, TSC);
    ok(/^http/.test(tbase), 'a relay of its own for the made-up app', tbase);
    if (/^http/.test(tbase)) {
      const builtK = (p, k) => until(p, k => typeof HOST !== 'undefined' && HOST.curKey === k && !!HOST.cur && HOST.loading.built() && HOST.cur.peek('typeof TLX === "object" && !!TLX.own'), k, 120000);
      // what each plays: the file's pairs and ends, T_END the last pair's recording time, each chapter on the recording's clock
      const want = { tvoice: { s: VS, e: VE, end: 50, na: [[0, 24], [24, 50]] }, gvoice: { s: [[0, 0], [40, 40]], e: {}, end: 40, na: [[0, 20], [20, 40]] } };
      for (const [k] of made) {
        const P = await open('#' + k, { tag: k, base: tbase });
        ok(await builtK(P, k), `${k}: plays (#${k} on the made-up app)`);
        const g = JSON.parse(await P.evaluate(() => HOST.cur.peek('JSON.stringify({ s: NARRATION_SYNC, e: NARRATION_ENDS, end: T_END, na: CH.map(c => [c.na, c.nb]) })')));
        ok(J(g) === J(want[k]), `${k}: the story plays its file's narration (NARRATION_SYNC, NARRATION_ENDS, T_END ${want[k].end}, the chapters on the recording's clock)`, J(g));
        const cp = await P.evaluate(k => HOST.arrange.copy(k).catch(e => 'ERR ' + e.message), k);
        ok(cp === k + '-copy', `${k}: a copy made on the relay`, cp);
        await P.context().close();
      }
      const S2 = await open('#studio&scene=test&edit', { tag: 'studio (templates)', base: tbase });
      const ss2 = x => S2.evaluate(x => HOST.cur.peek(x), x), step2 = () => S2.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      ok(await until(S2, () => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && !!HOST.cur && HOST.cur.peek('STUDIO.ready() && COPIES.read && ["tvoice-copy", "gvoice-copy"].every(n => COPIES.list.some(c => c.name === n)) && canWrite()'), null, 120000), 'the studio lists both copies');
      // the spoken lines the studio reads from main.js (tlSay: a line's data-say, else its words; a line whose data-line a
      // helper writes, the template's step() and the globe's legendHTML, by its name among that call's arguments, tlArgs;
      // the title, a computed word alone, a button and small print are no spoken line), each from its line's time to the next
      // of its chapter, a chapter's last to where its words end: the voice's end through its pairs (storyT); none while no
      // voice is laid out (no ends: the globe story, on the template's own clock), its lines' words moving with them
      const spoken = { tvoice: [['title.lede', 1.6], ['title.points', 3], ['title.set', 6], ['title.copy', 12, 18.333], ['grow.title', 20.6], ['grow.spread', 21.5], ['grow.explore', 28, 37.692]], gvoice: [] };
      const drag = { tvoice: ['title.points', 3], gvoice: ['title.earth', 3] };
      // (the globe template's words as tlVoice would read them once a voice is there: its legendHTML and step() lines too,
      // found by their names; the line's event in the pasted TIMELINE, an object, is no call)
      {
        const gn = [...new Set(read(src('gvoice')).data.ev.filter(e => e.what === 'line').map(e => e.line))];
        await S2.evaluate(t => { window.__gtext = t; }, fs.readFileSync(path.join(TA, 'packages', 'gvoice', 'main.js'), 'utf8'));
        const gs = new Map(JSON.parse(await ss2(`JSON.stringify([...tlSay(window.__gtext, ${J(gn)})])`)));
        ok(gs.get('places.vienna') === 'Vienna, a place by name' && gs.get('places.tokyo') === 'Tokyo, a place by number' && gs.get('title.set') === 'A set the globe, faded in and out by the story'
          && gs.get('title.earth') === 'The Earth, its land, lakes and grid, lit from over your shoulder.' && !gs.has('title.credits') && !gs.has('places.go') && !gs.has('title.title'),
          'gvoice: the words of its helper-written lines (legendHTML, step()) found by their names, beside the written ones; no credits, button or title', J([...gs]));
      }
      for (const [k] of made) {
        await ss2(`(tlClose(true), tlOpen("${k}-copy"), 0)`);
        ok(await until(S2, k => HOST.cur.peek(`TLS.open && !TLS.busy && TLS.key === "${k}" && seqViewState().open`), k, 30000), `${k}: the copy's Timing opened in the lane view`);
        await step2();
        const T = await ss2('STUDIO.timing()'), V = T.voice, W = spoken[k];
        const ends = W.map((w, i) => (w[2] !== undefined ? w[2] : W[i + 1][1]));
        ok(J(V.map(v => [v.line, v.t, v.t1])) === J(W.map((w, i) => [w[0], w[1], ends[i]])) && V.every(v => typeof v.words === 'string' && /\p{L}/u.test(v.words)) && (await ss2('seqViewState()')).voice === V.length,
          k === 'tvoice' ? `${k}: its spoken lines in the lane view, each at its line's time, a chapter's last to where its words end (the voice's ends through its pairs), its step() line among them`
            : `${k}: no voice lane while no voice is laid out (the template's own clock, no ends)`, J(V));
        // a panel line moved 1 s later and saved; the voice stays (the recording does not move)
        const D = drag[k], li = T.ev.findIndex(e => e.what === 'line' && e.line === D[0]);
        ok(li >= 0 && await ss2(`seqViewDrag(${li}, 1)`) === true && J((await ss2('STUDIO.timing()')).voice) === J(V), `${k}: the panel line ${D[0]} dragged 1 s later, the spoken lines where they were`);
        // (the view draws its buttons on the next frame, and a press on a stale, disabled Save does nothing: pressed in the
        // same look that finds it enabled, polled until it is)
        const can = await until(S2, () => { const b = document.querySelector('#stuSeq [data-a="tlsave"]'); if (!b || b.disabled) return false; b.click(); return true; }, null, 10000);
        ok(can && await until(S2, () => { const t = HOST.cur.peek('STUDIO.timing()'); return !t.busy && !t.dirty; }, null, 20000), `${k}: its timing saved`, J(await ss2('STUDIO.timing()').then(t => ({ dirty: t.dirty, busy: t.busy }))));
        // the bake from the relay into the made-up app: the event moved, the narration in the file as it was, byte for byte
        const file = path.join(src(k), 'timeline.json'), before = fs.readFileSync(file, 'utf8');
        const bk2 = a => run([path.join(HERE, 'bake.mjs'), k, '--relay', tbase, '--root', TA, ...a]);
        const w = bk2([]), after = fs.readFileSync(file, 'utf8');
        const lineAt = t => norm(JSON.parse(t).ev).ev.find(e => e.what === 'line' && e.line === D[0]).t;
        ok(w.status === 0 && new RegExp(`moved {4}line ${D[0].replace('.', '\\.')}: at ${D[1]} s -> ${Math.round((D[1] + 1) * 100) / 100} s \\(\\+1 s\\)`).test(w.stdout) && lineAt(after) === D[1] + 1,
          `${k}: bake from the relay: the line moved 1 s in src/timeline.json`, out(w));
        ok(J(narrationLines(after)) === J(narrationLines(before)) && narrationLines(after).length > 3 && J(JSON.parse(after).narration) === J(JSON.parse(before).narration), `${k}: the bake keeps the file's narration byte for byte`, narrationLines(after).join('\n'));
        const b2 = run([path.join(src(k), 'build.mjs'), '--root', ROOT]), c2 = bk2(['--check']);
        ok(b2.status === 0 && c2.status === 0 && /holds this timing/.test(c2.stdout), `${k}: built after the bake, and bake --check holds`, out(b2) + out(c2));
        await ss2('(tlClose(true), 0)');
      }
      await S2.context().close();
    }
  }
} catch (e) {
  fails++; console.log('FAIL the test threw: ' + (e.stack || e.message));
} finally {
  await browser.close();
  relays.forEach(r => r.kill());
}
ok(!errors.length, 'no page errors', errors.slice(0, 6).join(' | '));
if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true });
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (in ${TMP}${KEEP ? ', kept' : ', removed'})`);
process.exit(fails ? 1 : 0);
