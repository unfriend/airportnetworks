// Narration test for the shell's sound system (HOST.audio). Headless Chromium plays any sound
// without a tap, so the strict rule of headset browsers is imitated: an AudioContext starts
// locked and only resume() within a few seconds of a real tap unlocks it, and an <audio>
// element plays only once it has been started inside a tap. Faults can be switched on per
// page (a file Web Audio cannot decode, a Web Audio engine that never starts, a clock that
// stops) to check that the <audio> element takes over. The sound is off until a device turns it on (the owner, November
// 2026: "Default to sound off in all modes"), so the pages here start as a device that did (narrationMuted3 '0'), but
// for the checks of that: a fresh device (also one that had the sound on before, narrationMuted2) starts with Sound off,
// a tap plays nothing (no narration, no effects) until Sound is pressed, the choice is kept across a reload (on and off),
// a story without a recording (the example package, hello; the design room until it was parked, v217) has the button too, #sound=on and #sound=off in a link. Checked here: sound after a click,
// after a story change with no tap (the headset's Stories menu), through pause, jumps, the
// Sound button and the Stories screen; mutes saved by older versions are ignored; Play sound
// never mutes; Esc is not a tap; the hum runs only in a headset session (hidden and visible
// again); each fault falls back to the <audio> element, which also plays while a slow decode
// runs; Sound check (beeps, engine choice). The sound effects (HOST.sfx, sfx.js): on by default (a device that saved
// 'off' stays off); the bar's Sound button silences them with the narration, and brings them back; turned off and on in
// Sound check (its volume kept, Try them) or by #sfx=off and #sfx=on; nothing before a tap; a sound really going through
// the narration's one context; a page button's click; a background only for the flock and the pass story (the flock's
// heard, gone with the sound off and on the Stories screen; none for the airports); ducked under the narration and back;
// at most 16 voices; none with the audio element engine or when Web Audio never starts; the headset menu's rows (Sound,
// Sound effects, Narration, the volume's steps), the listener following a pretend headset's head and a sound from a place
// panned (HRTF). The two switches (HOST.xr.sfx and HOST.xr.voice, for every story; in a shared room the room's): the
// Narration switch silencing the narration only (the story's clock running on, the effects playing, nothing ducked),
// the Sound effects switch the effects only, both from the Shared dialog's row, kept across a reload, and set by
// #voice=off|on and #sfx=off in a link.
// A headset session's own sound (v124; the owner, 8 November 2026: "On mobile and desktop default to no sounds and no
// narration until manually enabled, in ar and vr default to sounds but no narration"): on a fresh device a pretend session
// is unmuted (effects play) with its narration off (the story panel's button saying Narration off), a press of that
// button (HOST.audio.toggle in a session) turning the narration on, remembered (xrNarration2) across a reload and a new
// session, and the page's own mute unchanged after it (still Sound off); the menu's Sound row is the session's mute
// (xrMuted), its Narration row the session's narration, and a press on the story panel's button in a session (as a
// controller presses it) turns the narration off and on, its label saying so. The pages here start as a device whose
// narration was turned on, on the page and in a headset (narrationOn2 and xrNarration2 'on'; off by default everywhere since
// v404: a step of its own on a fresh device, and the bar's Narration button) and with the headsets' welcome off (collabAutoWelcome 'off'),
// unless a step seeds otherwise.
// The stories' sounds (phase 2): a cue at its time (the log, the engine, the output), none while paused or over a jump,
// the next one playing on, the first again after Replay; a continuous sound while the clock is inside its span, gone
// after a pause and after a jump out; the voice limit kept in the busiest moment of the airports, the tour, the soil
// story and the robots (live: their vacuums); an explore pick; a pretend headset's press on a story panel clicking at
// the button through an HRTF panner.
// Whether sound really comes out of a headset can only be confirmed on the device (and how the effects sound, by ear).
// Since v219 the start page (an address with no story) shows only the cards and starts, fetches and decodes nothing: a
// step opens a story as a user does, a card's click on that page or a link (#airports), never expecting one behind the cards.
// Usage: node tools/audio.mjs [base-url]   (no url: it serves this folder itself on a free port, tools/lib/serve.mjs;
// --pages 1-6: only the steps on those of its pages, in their order, for a machine that gives a command a few minutes;
// --list: every step; --list --checks: with its checks; --help)
// Needs the airports story's recording (packages/airports/audio/narration.mp3). PLAYWRIGHT_MODULE and CHROMIUM_PATH as in smoke.mjs.
// --list: every step's name (read from this file's text, as written, templates unfilled) and exit; --list --checks: under
// each step the lines it prints when a check passes ('ok   ...'); --help: these flags. Nothing starts a browser.
if (process.argv.includes('--list') || process.argv.includes('--help')) {
  if (process.argv.includes('--help')) console.log('node tools/audio.mjs [base-url]   (no base-url: serves this folder itself on a free port)\n  --pages <a>-<b>   only the steps on those of its 21 pages, in their order\n  --list            every step and exit\n  --list --checks   every step with the checks it prints and exit\n  --help            this');
  else {
    const fs = await import('node:fs'), { fileURLToPath } = await import('node:url'), checks = process.argv.includes('--checks');
    const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8'), s = /\bstep\((['"`])((?:\\.|(?!\1)[^\\])*)\1/g, k = /console\.log\((['"`])ok {3}((?:\\.|(?!\1)[^\\])*)\1/g;
    const un = t => t.replace(/\\(.)/g, '$1');
    for (const line of text.split('\n')) {
      for (const m of line.matchAll(s)) console.log('step ' + un(m[2]));
      if (checks) for (const m of line.matchAll(k)) console.log('  check ' + un(m[2]));
    }
  }
  process.exit(0);
}
const { launch, testPage } = await import('./lib/browser.mjs'), { XR_SEATS } = await import('./lib/seats.mjs');
// the base url given, or this folder served here on a free port (a development server: no-cache, as python3 -m http.server)
const urlArg = process.argv.slice(2).find(a => /^https?:\/\//.test(a));
// (--pages a-b: the pages opened, counted; a step belongs to the page opened last, so one outside is not opened and its steps are passed over)
const PG = (i => (i < 0 ? [1, Infinity] : String(process.argv[i + 1] || '').split('-').map(Number)))(process.argv.indexOf('--pages'));
if (!(PG[0] >= 1 && (PG.length === 1 || PG[1] >= PG[0]))) { console.log('--pages takes a page or a range, as 3 or 1-6'); process.exit(2); }
let pageN = 0, passOver = false;
let srv = null;
if (!urlArg) {
  const { serve } = await import('./lib/serve.mjs'), { fileURLToPath } = await import('node:url'), path = await import('node:path');
  srv = await serve(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
  console.log('serving this folder at ' + srv.url);
}
const base = urlArg || srv.url;
const browser = await launch('soft');
const errors = [];
// page.evaluate counts as a gesture for Chromium, so the imitated rule looks at real input events. The seed is put in
// localStorage before each load (a key given null is left as it is); the sound turned on unless the seed says otherwise
async function open(url, fault = '', seed = null) {
  pageN++; passOver = pageN < PG[0] || pageN > (PG.length === 1 ? PG[0] : PG[1]);
  if (passOver) { const no = async () => {}; return { close: no, click: no, evaluate: no, setViewportSize: no }; }
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  // (the test page's settings, tools/lib/browser.mjs, but the room's: no room here, and its All stories and ask left as they were)
  seed = Object.assign(testPage({ collabAutoAll: null, collabAskDefault: null, narrationMuted3: '0', narrationOn2: 'on', xrNarration2: 'on' }), seed || {});
  await page.addInitScript(([fault, seed]) => {
    for (const [k, v] of Object.entries(seed)) if (v !== null) localStorage.setItem(k, v);
    let tapAt = -1e9;
    for (const t of ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend']) window.addEventListener(t, e => {
      if (e.isTrusted && !(e.type === 'keydown' && /^(Escape|Shift|Control|Alt|Meta|Tab)$/.test(e.key))) tapAt = performance.now();
    }, true);
    const tapped = () => performance.now() - tapAt < 5000;
    const AC = window.AudioContext;
    window.AudioContext = class extends AC {
      constructor(...a) { super(...a); this.locked = !tapped() || fault === 'nostart'; if (this.locked) super.suspend(); }
      resume() { if (fault === 'nostart' || (this.locked && !tapped())) return Promise.resolve(); this.locked = false; return super.resume(); }
      // 'clock': three seconds after a tap the engine's clock stops, although it still says 'running'
      get currentTime() { const t = super.currentTime; if (fault !== 'clock' || performance.now() - tapAt < 3000) return t; return this.frozen === undefined ? (this.frozen = t) : this.frozen; }
      decodeAudioData(...a) {
        // 'slowdecode': the decoded file arrives 12 s late
        if (fault === 'slowdecode') return new Promise(r => setTimeout(r, 12000)).then(() => super.decodeAudioData(a[0])).then(b => { if (typeof a[1] === 'function') a[1](b); return b; });
        if (fault !== 'decode') return super.decodeAudioData(...a);
        const e = new DOMException('Unable to decode audio data', 'EncodingError'); if (typeof a[2] === 'function') a[2](e); return Promise.reject(e);
      }
    };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.unlocked && !tapped()) return Promise.reject(new DOMException('play() needs a tap', 'NotAllowedError'));
      this.unlocked = true;
      return play.call(this);
    };
  }, [fault, seed]);
  page.on('pageerror', e => errors.push(String(e)));
  page.fetched = [];   // (every url the page asked for, from its first request)
  page.on('request', r => page.fetched.push(r.url()));
  page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  return page;
}
let page;
const wait = ms => new Promise(r => setTimeout(r, ms));
// the sound system's state, and where in the recording the sound is (null when silent). No story yet (the start page, or
// a link's story still starting): story, state, t and the rest null, so until() looks again instead of failing on a throw
const probe = () => page.evaluate(() => {
  const c = HOST.cur, n = c && c.peek('typeof AUD === "undefined" ? null : AUD'), A = HOST.audio.state();
  return { story: c ? HOST.curKey : null, ctx: A.ctx && A.ctx.state, state: n && n.state, decode: n && n.decode, label: n && n.label(),
    pos: n && n.pos(), eng: HOST.audio.engine(), hum: !!A.hum, bad: A.bad, t: c ? c.peek('typeof APP === "undefined" ? null : APP.t') : null };
});
async function until(what, ok, ms = 30000) {
  if (passOver) return null;   // (between two steps of a page passed over: --pages)
  const t0 = Date.now();
  let p;
  while (Date.now() - t0 < ms) { p = await probe(); if (ok(p)) return p; await wait(250); }
  throw new Error(`${what}: ${JSON.stringify(p)}`);
}
// sound plays (through the given engine) when the recording moves on between two looks
async function playing(what, eng = 'webaudio', ms = 30000) {
  const a = await until(what + ' (starts)', p => p.pos !== null && p.eng === eng && (eng !== 'webaudio' || p.ctx === 'running'), ms);
  await wait(1500);
  const b = await probe();
  if (!(b.pos !== null && b.pos > a.pos + 0.5 && b.eng === eng)) throw new Error(`${what} (moves on): ${JSON.stringify([a, b])}`);
  console.log(`ok   ${what}: ${eng === 'webaudio' ? 'Web Audio' : 'audio element'}, ${a.pos.toFixed(1)} s -> ${b.pos.toFixed(1)} s`);
}
const lines = () => page.evaluate(() => HOST.audio.report().join('\n'));
let failed = false;
async function step(what, fn) {
  if (passOver) return;
  try { await fn(); } catch (e) { failed = true; console.log('FAIL ' + what + ': ' + (e.message || e)); }
}
const ready = () => until('narration ready', p => p.story === 'airports' && p.state === 'ok' && p.decode === 'ok');

// 1. the usual way: the start page's cards, a click, then everything a visitor does. Since v219 (the owner, 26 November
// 2026: "the start page should load nothing in the background, just have the cards there") no story and no narration
// is started or fetched behind the cards: the click on a card loads the story, and the sound starts with it
page = await open(base, '', { narrationMuted: '1', narrationMuted2: '1' });
await step('the start page: only the cards, no story or narration behind them, silent', async () => {
  await page.waitForSelector('#picker .card[data-story="airports"]', { timeout: 30000 });
  await wait(3000);
  const fetched = page.fetched.filter(u => /\/packages\/[^/]+\/(main\.js|audio\/)/.test(u)).map(u => u.replace(base, ''));
  const p = await probe(), k = await page.evaluate(() => [HOST.cur === null, !!HOST.picking, document.body.classList.contains('nostory')].join());
  if (p.story !== null || k !== 'true,true,true' || fetched.length) throw new Error('a story behind the cards: ' + JSON.stringify({ p, k, fetched }));
  if (p.ctx === 'running' || p.pos !== null || p.hum) throw new Error('sound before any tap: ' + JSON.stringify(p));
  console.log('ok   the start page: the cards, no story started, no story file or narration fetched, silent before a tap');
});
await page.click('#picker .card[data-story="airports"]');
await step('a click on the story card', async () => {
  await playing('a click on the story card');
  if ((await probe()).hum) throw new Error('a hum without a headset session');
  if (await page.evaluate(() => [localStorage.getItem('narrationMuted'), localStorage.getItem('narrationMuted2')].join()) !== ',') throw new Error('old mute keys still there');
  console.log('ok   mutes saved by older versions are ignored and gone; no hum outside a headset');
});
// let the click's activation run out, then change story with no tap
await wait(6000);
// (the example package, hello: since v109 every one of the app's stories has a narration, and hello has none; the design
// room here until it was parked, v217. Not the studio: it fetches a scene listing, and its emitters are its own)
await page.evaluate(() => HOST.go('hello'));
await until('the hello example', p => p.story === 'hello');
await step('the engine keeps running in a story without narration', async () => {
  await wait(1500);
  const p = await probe();
  if (p.ctx !== 'running') throw new Error(JSON.stringify(p));
  console.log('ok   engine running in a story without narration');
});
await page.evaluate(() => HOST.go('airports'));
await step('back to the airports with no tap', async () => { await ready(); await playing('back to the airports with no tap'); });
await step('pause stops the sound', async () => {
  await page.evaluate(() => HOST.cur.peek('APP.togglePlay()'));
  await until('silent when paused', p => p.pos === null, 3000);
  await page.evaluate(() => HOST.cur.peek('APP.togglePlay()'));
  await playing('play again');
});
await step('a jump moves the sound', async () => {
  await page.evaluate(() => HOST.cur.peek('APP.seek(100)'));
  const p = await until('sound at the new place', p => p.pos !== null && Math.abs(p.pos - 100) < 2, 5000);
  console.log(`ok   jump to 100 s: sound at ${p.pos.toFixed(1)} s`);
});
await step('the Sound button turns the narration off and on', async () => {
  await page.click('#btnSound');
  await until('off', p => p.pos === null && p.label === 'Sound off', 3000);
  if (await page.evaluate(() => localStorage.getItem('narrationMuted3')) !== '1') throw new Error('not saved');
  await page.click('#btnSound');
  await playing('on again');
});
// slideshow: at a stop the voice finishes its chapter's words (NARRATION_ENDS) while the story waits, and after
// Next the narration stays quiet until the story is back there: nothing cut, nothing said twice
await step('a slideshow stop lets the voice finish its chapter', async () => {
  await page.evaluate(() => HOST.slides.set('airports', true));
  const [s, v] = await page.evaluate(() => [HOST.cur.peek('slideStop(1)'), HOST.cur.peek('slideVoice(1)')]);
  if (!(v > s + 0.5)) throw new Error(`no voice to finish at the first stop (stop ${s}, voice ends ${v})`);
  // the voice stops at the first frame past the words' end, and headless frames can be far apart: a small window
  // draws faster, and the frames' spacing is allowed for
  await page.setViewportSize({ width: 480, height: 300 });
  const gap = await page.evaluate(async () => { const f0 = window.__frames; await new Promise(r => setTimeout(r, 1500)); return 1.5 / Math.max(1, window.__frames - f0); });
  await page.evaluate(s => HOST.cur.peek(`(APP.seek(${s} - 0.1), APP.playing || APP.togglePlay())`), s);
  // the words go on past the stop (unless a slow frame found the stop only after they ended) and end near v
  let last = -1;
  const b = await until('waiting at the stop, the voice done', p => { if (p.pos !== null && Math.abs(p.pos - s) < 5) last = Math.max(last, p.pos); return p.t === s && p.pos === null; }, 30000);
  // T.t: where the sound was when the stop came (a slow page's clock lags the sound, sometimes past the words' end)
  const T = await page.evaluate(() => HOST.cur.peek('SLIDE.tail'));
  if (!T || T.v !== Math.max(v, T.t)) throw new Error(`no voice finishing the chapter: ${JSON.stringify(T)}`);
  if ((T.t < v - 0.5 && last < v - 0.5) || last > T.v + 0.3 + gap) throw new Error(`voice to ${last} (words end ${v}, the sound at ${T.t} at the stop, frames ${gap.toFixed(2)} s apart), story at ${b.t} (stop ${s})`);
  await page.evaluate(() => document.getElementById('btnNext').click());
  const q = [], t0 = Date.now();
  while (Date.now() - t0 < 60000) { const p = await probe(); q.push([p.t, p.pos]); if (p.t > T.v + 0.5) break; await wait(100); }
  const twice = q.filter(([t, pos]) => t < T.v - 0.15 && pos !== null);
  if (twice.length) throw new Error(`after Next the chapter's last words again: ${JSON.stringify(twice)}`);
  const c = await until('the narration with the story again', p => p.pos !== null && p.t > T.v && Math.abs(p.pos - p.t) < 0.4 + gap, 30000);
  console.log(`ok   slideshow stop at ${s.toFixed(2)} s: the voice went on to ${last.toFixed(2)} s (words end ${v}; the sound at ${T.t.toFixed(2)} s at the stop, frames ${gap.toFixed(2)} s apart), then quiet; after Next quiet until the story passed it, then in step (${c.t.toFixed(1)} s, sound ${c.pos.toFixed(1)} s)`);
});
// slideshow off again, the story playing, the window as before, whatever happened above
await page.setViewportSize({ width: 1280, height: 800 });
await page.evaluate(() => { HOST.slides.setGlobal(false); HOST.cur.peek('APP.playing || APP.togglePlay()'); });
await step('a headset session: taken off and put on again', async () => {
  // a stand-in for an XRSession: the shell listens to its visibility and controller events
  await page.evaluate(() => { const s = new EventTarget(); s.visibilityState = 'visible'; window.fakeSession = s; HOST.session = s; });
  await until('hum in the headset', p => p.hum, 3000);
  await page.evaluate(() => { fakeSession.visibilityState = 'hidden'; fakeSession.dispatchEvent(new Event('visibilitychange')); });
  await until('silent with the headset off', p => p.pos === null && !p.hum, 3000);
  await page.evaluate(() => { fakeSession.visibilityState = 'visible'; fakeSession.dispatchEvent(new Event('visibilitychange')); fakeSession.dispatchEvent(new Event('select')); });
  await playing('headset on again');
  if (!(await probe()).hum) throw new Error('no hum with the headset on again');
  await page.evaluate(() => { HOST.session = null; fakeSession.dispatchEvent(new Event('end')); });
  await until('no hum after the session', p => !p.hum, 3000);
  console.log('ok   the hum runs only while the headset session is visible');
});
await step('Sound check: beeps and engine choice', async () => {
  await page.click('#btnOther');
  await until('silent on the Stories screen', p => p.pos === null, 3000);
  await page.click('#btnSndCheck');
  await page.click('[data-snd="beep:webaudio"]');
  await page.click('[data-snd="beep:media"]');
  await wait(800);
  const l = await lines();
  if (!/beep through Web Audio/.test(l) || !/beep through an audio element: playing/.test(l)) throw new Error('beeps:\n' + l);
  if (!/Narration plays through/.test(await page.textContent('#sndcheck pre'))) throw new Error('pane is empty');
  await page.click('[data-snd="media"]');
  await page.click('#picker .card[data-story="airports"]');
  await playing('chosen: audio element', 'media');
  await page.click('#btnOther');
  await page.click('#btnSndCheck'); // Sound check closes with the Stories screen
  await page.click('[data-snd="auto"]');
  await page.click('#picker .card[data-story="airports"]');
  await playing('chosen: automatic', 'webaudio');
  console.log('ok   Sound check: both beeps play, the engine choice works');
});
await page.close();

// 1b. the sound off by default (the owner, November 2026: "Default to sound off in all modes"): a fresh device, also one
// that had the sound on before (narrationMuted2 '0': every device starts muted once), shows Sound off; a tap plays the
// story silently (no narration, no effects) until Sound is pressed: that gives the effects alone, and the bar's Narration
// button the voice (v404; the owner, 24 December 2026: "please put narration sounds to default off everywhere"), also for a
// device whose old key said on (narrationOn 'on', which the page writes no more); a story without a recording (hello) has the button too; the
// choice is kept across a reload, on and off
page = await open(base, '', { narrationMuted3: null, narrationMuted2: '0', narrationOn2: null, narrationOn: 'on', xrNarration2: null, xrNarration: 'on' });
const btn = () => page.evaluate(() => { const b = document.getElementById('btnSound'); return [HOST.audio.muted, b.hidden, b.textContent, b.getAttribute('aria-pressed'), localStorage.getItem('narrationMuted3')].join(); });
// (a step of its own, so that the steps after it run whatever it finds: on the start page (v219: the cards only, no story
// behind them) the Sound button kept index.html's hidden until a story started, red since v219 and reported as the app's)
await step('sound off by default: the start page shows Sound off before a tap', async () => {
  await page.waitForSelector('#picker .card[data-story="airports"]', { timeout: 30000 });
  const b0 = await page.evaluate(() => { const b = document.getElementById('btnSound'); return [HOST.audio.muted, b.hidden, b.textContent, b.title, b.getAttribute('aria-pressed'), localStorage.getItem('narrationMuted2'), localStorage.getItem('narrationMuted3')].join('|'); });
  if (b0 !== 'true|false|Sound off|Turn the sound on|false||') throw new Error('before a tap: ' + b0);
  console.log('ok   the start page of a fresh device (sound on under the old key) shows Sound off');
});
await step('sound off by default: a tap plays nothing until Sound is pressed', async () => {
  // (v145: a narration is decoded only when it is wanted and audible, so with the sound off it stays 'idle')
  if (!await page.evaluate(() => HOST.audio.muted)) throw new Error('not muted before a tap');
  await page.click('#picker .card[data-story="airports"]');
  // (the story starts with the click, its clock at 0)
  await until('the story playing, silent', p => p.story === 'airports' && p.state === 'ok' && p.ctx === 'running' && p.label === 'Sound off' && p.t > 0.5, 30000);
  await wait(1000);
  const p = await probe(), fx = await page.evaluate(() => [HOST.sfx.play('notice', { force: true }), HOST.audio.speaking(), HOST.cur.peek('APP.playing')]);
  if (p.pos !== null || fx[0] !== null || fx[1] || !fx[2]) throw new Error('with the sound off: ' + JSON.stringify([p, fx]));
  const bars = () => page.evaluate(() => { const s = document.getElementById('btnSound'), v = document.getElementById('btnVoice'); return [HOST.audio.muted, s.textContent, v.hidden, v.textContent, v.getAttribute('aria-pressed'), HOST.xr.voice(), localStorage.getItem('narrationMuted3'), localStorage.getItem('narrationOn2'), localStorage.getItem('narrationOn')].join(); });
  const b0 = await bars();
  if (b0 !== 'true,Sound off,false,Narration off,false,false,,,') throw new Error('the bar before Sound: ' + b0);
  await page.click('#btnSound');
  await until('Sound pressed: on', p => p.label === 'Sound on', 5000);
  await wait(1500);
  const s = await probe(), b1 = await bars(), fx1 = await page.evaluate(() => [!!HOST.sfx.play('notice', { force: true }), HOST.audio.speaking()].join());
  if (s.pos !== null || s.decode !== 'idle' || fx1 !== 'true,false' || b1 !== 'false,Sound on,false,Narration off,false,false,0,,') throw new Error('after Sound: ' + JSON.stringify([s, b1, fx1]));
  await page.click('#btnVoice');
  await playing('Narration pressed: the narration');
  const b2 = await bars();
  if (b2 !== 'false,Sound on,false,Narration on,true,true,0,on,') throw new Error('after Narration: ' + b2);
  // (off again: the effects go on; the sound off: the button says off too; then a press turns both on)
  await page.click('#btnVoice');
  await until('Narration off: silent, the sound still on', p => p.pos === null && p.label === 'Sound on', 4000);
  if (!await page.evaluate(() => !!HOST.sfx.play('notice', { force: true }))) throw new Error('no effect with the narration off');
  await wait(900);
  await page.click('#btnSound');
  const b3 = await bars();
  await page.click('#btnVoice');
  await playing('Narration pressed with the sound off: both on');
  const b4 = await bars();
  if (b3 !== 'true,Sound off,false,Narration off,false,false,1,off,' || b4 !== 'false,Sound on,false,Narration on,true,true,0,on,') throw new Error('with the sound off: ' + JSON.stringify([b3, b4]));
  console.log('ok   a fresh device (sound and narration on under the old keys): muted, a tap played the story silently; Sound turned the effects on alone, the narration not even decoded; Narration turned the voice on, off (the effects going on), and, with the sound off, both on (saved)');
});
// (hello, the example package: never a recording, as a story may have one where its MP3 was made but not committed; the
// design room until v217, parked)
const pageUp = () => page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.audio && HOST.curKey === 'hello' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 90000 });
await step('sound off by default: a page without a recording has the Sound button too', async () => {
  await page.evaluate(() => HOST.go('hello'));
  await pageUp();
  await wait(1200);   // (a press within 800 ms of the sound coming on only starts it)
  const a = await btn();
  if (a !== 'false,false,Sound on,true,0') throw new Error('before: ' + a);
  if (!await page.evaluate(() => document.getElementById('btnVoice').hidden)) throw new Error('a Narration button in a story without a recording');
  await page.click('#btnSound');
  const b = await btn(), bfx = await page.evaluate(() => HOST.sfx.play('notice', { force: true }));
  await page.click('#btnSound');
  const c = await btn(), cfx = await page.evaluate(() => !!HOST.sfx.play('notice', { force: true }));
  if (b !== 'true,false,Sound off,false,1' || bfx !== null || c !== 'false,false,Sound on,true,0' || !cfx) throw new Error(JSON.stringify([b, bfx, c, cfx]));
  console.log('ok   a story without a recording (hello) shows Sound on; a press silences the effects (Sound off), another brings them back');
});
await step('sound off by default: the choice kept across a reload, on and off', async () => {
  await page.reload({ waitUntil: 'load' });
  await pageUp();
  const a = await btn();
  if (!/^false,false,(Play sound,false|Sound on,true),0$/.test(a)) throw new Error('on, after a reload: ' + a);
  await page.click('#btnSound');   // (Play sound: only starts it)
  await page.waitForFunction(() => HOST.audio.running(), null, { timeout: 5000 });
  await wait(1200);
  await page.click('#btnSound');
  const b = await btn();
  if (b !== 'true,false,Sound off,false,1') throw new Error('turned off: ' + b);
  await page.reload({ waitUntil: 'load' });
  await pageUp();
  const c = await btn();
  if (c !== 'true,false,Sound off,false,1') throw new Error('off, after a reload: ' + c);
  console.log(`ok   on kept across a reload (${a.split(',')[2]} until a tap), off kept too (Sound off)`);
});
await page.close();
// (v227) the Sound button pressed on the start page, before any story: the choice is kept, and the story then picked
// plays with sound; the press starts no story and fetches no narration
// (the button, the narrow bar's icon and focus mode's Sound together: label, the icons' look, hidden, each icon's look and hidden)
const icons = () => page.evaluate(() => { const b = document.getElementById('btnSound'), i = document.getElementById('btnSoundIco'), f = document.getElementById('fcSound'); return [b.textContent, i.dataset.s, i.hidden, f.dataset.s, f.hidden].join('|'); });
page = await open(base, '', { narrationMuted3: null });
await step('sound off by default: Sound pressed on the start page, then a card: the story plays with sound', async () => {
  await page.waitForSelector('#picker .card[data-story="airports"]', { timeout: 30000 });
  const p0 = await probe();
  if (p0.ctx === 'running') throw new Error('a running context before any tap: ' + JSON.stringify(p0));
  const i0 = await icons();
  if (i0 !== 'Sound off|off|false|off|false') throw new Error('the bar\'s icon or focus mode\'s Sound before the press: ' + i0);
  await page.click('#btnSound');
  const a = await page.evaluate(() => { const b = document.getElementById('btnSound'); return [HOST.audio.muted, b.hidden, localStorage.getItem('narrationMuted3'), HOST.cur === null].join(); });
  if (a !== 'false,false,0,true') throw new Error('after the press on the start page: ' + a);
  const i1 = await icons(), l1 = await page.textContent('#btnSound');
  if (i1 !== [l1, l1 === 'Sound on' ? 'on' : 'wait', false, l1 === 'Sound on' ? 'on' : 'wait', false].join('|')) throw new Error('the bar\'s icon or focus mode\'s Sound after the press (' + l1 + '): ' + i1);
  const fetched = page.fetched.filter(u => /\/packages\/[^/]+\/(main\.js|audio\/)/.test(u));
  if (fetched.length) throw new Error('the press fetched a story: ' + JSON.stringify(fetched));
  await page.click('#picker .card[data-story="airports"]');
  await playing('Sound pressed on the start page, then the card');
  console.log('ok   Sound pressed on the start page: sound on (saved), no story fetched; the card then played with sound');
});
await page.close();
// (v227) a device that chose sound on before: its start page says Play sound (not pressed, nothing changed until a tap),
// and the narrow bar's icon and focus mode's Sound say the same
page = await open(base, '', { narrationMuted3: '0' });
await step('sound chosen on before: the start page says Play sound, the icons too', async () => {
  await page.waitForSelector('#picker .card[data-story="airports"]', { timeout: 30000 });
  const a = await page.evaluate(() => { const b = document.getElementById('btnSound'); return [HOST.audio.muted, b.hidden, b.textContent, b.getAttribute('aria-pressed'), localStorage.getItem('narrationMuted3')].join(); });
  if (!/^false,false,Play sound,(false|null),0$/.test(a)) throw new Error('the start page of a device with sound on: ' + a);
  const i = await icons();
  if (i !== 'Play sound|wait|false|wait|false') throw new Error('the bar\'s icon or focus mode\'s Sound: ' + i);
  // (the icons' look, not their display: the bar's icon shows only on a handheld device (#top.sndico), which this page is not)
  console.log('ok   sound chosen on before: Play sound on the start page, not pressed, nothing saved anew; the icons say the same');
});
await page.close();
page = await open(base + '#airports&sound=on', '', { narrationMuted3: null });
await step('#sound=on in a link', async () => {
  await until('file found', p => p.state === 'ok');
  const a = await btn();
  if (!/^false,false,(Sound loading|Play sound),false,0$/.test(a)) throw new Error(a);
  await until('waiting for a tap', p => p.state === 'ok' && p.decode === 'ok' && p.label === 'Play sound');
  await page.click('#btnSound');
  await playing('#sound=on, then Play sound');
});
await page.close();
page = await open(base + '#airports&sound=off');
await step('#sound=off in a link', async () => {
  await until('file found', p => p.state === 'ok');
  const a = await btn();
  if (a !== 'true,false,Sound off,false,1') throw new Error(a);
  console.log('ok   #sound=on turns the sound on (saved; Play sound until a tap, then the narration), #sound=off off (saved)');
});
await page.close();

// 2. a story opened from a link plays silently until a tap; Play sound starts the sound, never mutes
page = await open(base + '#airports');
await step('Play sound on a story opened from a link', async () => {
  await until('waiting for a tap', p => p.state === 'ok' && p.decode === 'ok' && p.ctx === 'suspended');
  const before = await page.textContent('#btnSound');
  if (before !== 'Play sound') throw new Error('label before: ' + before);
  await page.click('#btnSound');
  await playing('Play sound');
  const after = await page.textContent('#btnSound');
  if (after !== 'Sound on') throw new Error('label after: ' + after);
});
await page.close();

// 3. Esc does not count as a tap, so Web Audio is not given up on; the next click starts it
page = await open(base + '#airports');
await step('Esc is not a tap', async () => {
  await until('waiting for a tap', p => p.state === 'ok' && p.decode === 'ok' && p.ctx === 'suspended');
  await wait(5500); // page.evaluate (the probes) counts as a tap for Chromium: let that run out first
  await page.keyboard.press('Escape');
  await wait(4500);
  const p = await probe();
  if (p.bad.webaudio || p.eng !== 'webaudio' || p.label !== 'Play sound') throw new Error(JSON.stringify(p));
  await page.click('#btnSound');
  await playing('Esc, then Play sound');
});
await page.close();

// 4. a slow decode: the <audio> element plays meanwhile, then Web Audio takes over
page = await open(base, 'slowdecode');
await step('a slow decode', async () => {
  // (the start page's card: the click loads the story, finds the file and starts its 12 s decode; 20 s for all that)
  await page.click('#picker .card[data-story="airports"]');
  await until('file found', p => p.story === 'airports' && p.state === 'ok');
  if ((await probe()).decode === 'ok') throw new Error('decoded already: the slow decode did not hold it back');
  await playing('while decoding', 'media', 20000);
  await playing('after decoding', 'webaudio', 30000);
});
await page.close();

// 5. faults: each time the <audio> element takes over
for (const [fault, what, ms] of [['decode', 'Web Audio cannot decode the file', 30000], ['nostart', 'Web Audio never starts', 30000],
  ['clock', 'the Web Audio clock stops', 40000]]) {
  // (a link's story: since v219 the start page decodes nothing before its card's click, and the tap has to come after the
  // decode, below; the tap is Play sound, as in 2)
  page = await open(base + '#airports', fault);
  await step(what, async () => {
    await until('file found', p => p.story === 'airports' && p.state === 'ok');
    // (decoded first, or failed to: else the <audio> element playing while Web Audio decodes, as in 4, passes for the
    // fallback, and a moment later Web Audio takes over; on a loaded machine the decode outlasted the click)
    await until('decoded, or failed to, waiting for a tap', p => (p.decode === 'ok' || p.decode === 'failed') && p.label === 'Play sound', ms);
    await page.click('#btnSound');
    await playing(what + ' -> fallback', 'media', ms);
    const p = await probe();
    console.log(`     reason: ${p.bad.webaudio || (p.decode === 'failed' ? 'decoding failed' : '-')}`);
  });
  await page.close();
}
// 6. sound effects (HOST.sfx, sfx.js): on by default (a page that never chose its narration either: off); turned off and on (Sound check, a link), nothing before a tap, then through
// HOST.audio's one context, ducked under the narration, at most 16 voices, silent with the audio element engine; a
// background for the story on show; the headset menu's row and the listener following the head
const fxs = () => page.evaluate(() => HOST.sfx.state());
const fxUntil = async (what, ok, ms = 5000) => { const t0 = Date.now(); let s; while (Date.now() - t0 < ms) { s = await fxs(); if (ok(s)) return s; await wait(150); } throw new Error(`${what}: ${JSON.stringify(s)}`); };
// the output's loudest sample over the next second (a sound really went through the context)
const heard = () => page.evaluate(async () => { let m = 0; for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 50)); m = Math.max(m, HOST.sfx.level()); } return m; });
page = await open(base, '', { narrationOn2: null });
await step('sound effects: on by default, the narration off until it is turned on', async () => {
  const d = await page.evaluate(() => [HOST.sfx.on(), localStorage.getItem('sfxOn'), HOST.sfx.volume(), HOST.xr.sfx(), HOST.xr.voice(), localStorage.getItem('narrationOn2')]);
  if (d.join() !== 'true,,0.75,true,false,') throw new Error('defaults: ' + JSON.stringify(d));
  await page.evaluate(() => HOST.xr.setVoice(true));
  await page.click('#picker .card[data-story="airports"]');
  await playing('sound effects on: the narration as ever');
  const s = await fxUntil('the card\'s click (and no background for the airports)', s => s.played >= 1 && !s.bed, 5000);
  console.log(`ok   sound effects on by default, the narration off (nothing saved); turned on it plays, and sounds play (the last: ${s.last}), no background for the airports`);
});
await step('sound effects: the Sound button silences them too', async () => {
  await wait(1200);   // (the Sound button mutes once the narration has been on a moment)
  await page.click('#btnSound');
  await until('the narration off', p => p.pos === null && p.label === 'Sound off', 3000);
  const v = await page.evaluate(() => [HOST.sfx.play('notice', { force: true }), HOST.sfx.line()]);
  if (v[0] !== null || !/silent while the sound is off/.test(v[1])) throw new Error('a sound while the sound is off: ' + JSON.stringify(v));
  await page.click('#btnSound');
  await playing('on again');
  if (!await page.evaluate(() => !!HOST.sfx.play('notice', { force: true }))) throw new Error('no sound after the sound is on again');
  console.log('ok   the Sound button silences the effects with the narration, and brings them back');
});
await step('sound effects: turned off and on in Sound check, with a volume', async () => {
  await page.click('#btnOther');
  await page.click('#btnSndCheck');
  if (await page.textContent('[data-snd="sfx"]') !== 'Sound effects: on') throw new Error('no Sound effects button in Sound check, or not on');
  await page.click('[data-snd="sfx"]');
  const o = await fxUntil('off', s => !s.on);
  if (await page.evaluate(() => localStorage.getItem('sfxOn')) !== 'off') throw new Error('off not saved');
  const n0 = o.played;
  await page.click('[data-snd="sfx"]');
  const s = await fxUntil('on, with the switch\'s own sound', s => s.on && s.played > n0 && s.last === 'toggleOn');
  const b = await page.evaluate(() => [document.querySelector('[data-snd="sfx"]').getAttribute('aria-pressed'), document.querySelector('[data-snd="sfx"]').textContent, localStorage.getItem('sfxOn')]);
  if (b.join() !== 'true,Sound effects: on,on') throw new Error('the button and the setting: ' + b);
  await page.fill('#sfxVol', '50');
  const vol = await page.evaluate(() => [HOST.sfx.volume(), localStorage.getItem('sfxVolume')]);
  if (vol[0] !== 0.5 || vol[1] !== '0.5') throw new Error('volume: ' + vol);
  const n1 = (await fxs()).played;
  await page.click('[data-snd="sfx:try"]');
  await fxUntil('Try them plays them in turn', s => s.voices >= 1 && s.played >= n1 + 3, 4000);
  if (!/^Sound effects: on, volume 50 %/m.test(await lines())) throw new Error('Sound check\'s line:\n' + await lines());
  console.log(`ok   Sound check turns them off (saved) and on (a switch sound: ${s.last}), the volume is kept, Try them plays them, its line says so`);
});
// a background only for the flock and the pass story (the owner, 30 October 2026: "flock and pass it on can keep their
// sounds as is, all other background noise can go"); the machines' hum went too, the robots' vacuum stays
await step('backgrounds: only the flock and the pass story', async () => {
  const lib = await page.evaluate(() => {
    const L = window.SFX_LIB, keys = HOST.stories().map(s => s.key).concat((self.STORY_EXTRA || []).map(s => s.key));
    return { with: keys.filter(k => L.bedOf(k)).map(k => k + ':' + L.bedOf(k)).join(), beds: Object.keys(L.BEDS).join(), drones: Object.keys(L.DRONES).join(), n: keys.length };
  });
  if (lib.with !== 'pass:sea,flock:dusk' || lib.beds !== 'dusk,sea' || lib.drones !== 'vacuum') throw new Error(JSON.stringify(lib));
  await page.evaluate(() => HOST.go('flock'));   // (the flock is an experiment since v188, on the earlier set since v404, not the main cards)
  await page.waitForFunction(() => HOST.curKey === 'flock' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 90000 });
  const b = await fxUntil('the flock\'s background', s => s.bed === 'flock' && s.bedKind === 'dusk', 8000);
  await page.evaluate(() => { HOST.audio.state().pmuted = true; });   // (as the Sound button sets the page's mute, without saving it)
  await fxUntil('no background while the sound is off', s => !s.bed, 4000);
  await page.evaluate(() => { HOST.audio.state().pmuted = false; });
  await fxUntil('the background back', s => s.bed === 'flock', 6000);
  await page.click('#btnOther');
  await fxUntil('no background on the Stories screen', s => !s.bed, 4000);
  console.log(`ok   backgrounds only for ${lib.with} (of ${lib.n} pages), continuous sounds: ${lib.drones}; the flock's ${b.bedKind} plays, goes with the sound off and on the Stories screen`);
});
await step('sound effects: through HOST.audio\'s one context', async () => {
  const same = await page.evaluate(() => HOST.sfx.context() === HOST.audio.ctx && HOST.audio.ctx.state === 'running');
  await page.evaluate(() => HOST.sfx.play('notice', { force: true }));
  const m = await heard();
  if (!same || !(m > 0.001)) throw new Error(`same context ${same}, output peak ${m}`);
  console.log(`ok   a sound plays through the narration's context (output peak ${(20 * Math.log10(m)).toFixed(1)} dBFS at 50 %)`);
});
await step('sound effects: a page button\'s click, ducked under the narration', async () => {
  // (the Stories screen opened from the flock shows the earlier experiments, the set it came from (follow, v188; v404): its
  // Back card first, to the Experiments, then theirs, to the main cards, as a user does)
  for (const k of ['experiments', 'stories']) if (await page.evaluate(k => document.getElementById('picker').classList.contains('exp') && !!document.querySelector(`#picker .card[data-story="${k}"]`), k)) await page.click(`#picker .card[data-story="${k}"]`);
  const n0 = (await fxs()).played;
  await page.click('#picker .card[data-story="airports"]');
  await fxUntil('a click for the card', s => s.played > n0);
  await playing('the narration with sound effects on');
  const d = await fxUntil('ducked while the voice plays', s => s.speak && s.duck < 0.4 && !s.bed, 4000);
  await page.evaluate(() => HOST.cur.peek('APP.togglePlay()'));
  const u = await fxUntil('back up once the voice stops', s => !s.speak && s.duck > 0.9, 5000);
  await page.evaluate(() => HOST.cur.peek('APP.togglePlay()'));
  console.log(`ok   a card's click sounds; ducked to ${(20 * Math.log10(d.duck)).toFixed(1)} dB under the voice, back to ${(20 * Math.log10(u.duck)).toFixed(1)} dB after`);
});
// the two switches, for every story (outside a room this device's own): Narration off silences the narration only (the
// story runs on its clock, the effects play, nothing is ducked); Sound effects off silences the effects only; both from
// the Shared dialog's row (outside a room: this device's)
await step('the Narration switch silences the narration only; the Sound effects switch the effects only', async () => {
  await playing('the narration before the switches');
  await page.evaluate(() => HOST.xr.setVoice(false));
  await until('the narration silent', p => p.pos === null, 3000);
  const t1 = await page.evaluate(() => HOST.cur.peek('APP.t'));
  await wait(1500);
  const a = await page.evaluate(() => ({ t: HOST.cur.peek('APP.t'), playing: HOST.cur.peek('APP.playing'), fx: !!HOST.sfx.play('notice', { force: true }), speaking: HOST.audio.speaking(),
    saved: localStorage.getItem('narrationOn2'), label: HOST.cur.peek('AUD.label()'), line: HOST.audio.report().find(l => /^Narration (on|switched|turned)/.test(l)) }));
  const s = await fxs();
  // (the clock on its own runs by the frames, a slow software page's few: on, not by how far)
  if (!(a.t > t1 + 0.1) || !a.playing || !a.fx || a.speaking || s.speak || a.saved !== 'off' || !/switched off/.test(a.line)) throw new Error(JSON.stringify([t1, a, s.speak]));
  // the Shared dialog's row (outside a room: this device's): Narration on again, Sound effects off
  const d = await page.evaluate(async () => {
    HOST.collab.dialog(true); await new Promise(r => setTimeout(r, 300));
    const sb = document.querySelector('[data-sh="sfx"]'), vb = document.querySelector('[data-sh="voice"]'), span = document.querySelector('.sh-sound span');
    const out = { shown: [sb.textContent, vb.textContent, sb.getAttribute('aria-pressed'), vb.getAttribute('aria-pressed')].join(), span: span.textContent, visible: !!(vb.offsetParent) };
    vb.click(); sb.click(); await new Promise(r => setTimeout(r, 300));
    out.after = [sb.textContent, vb.textContent, HOST.xr.voice(), HOST.sfx.on(), localStorage.getItem('sfxOn'), localStorage.getItem('narrationOn2')].join();
    HOST.collab.dialog(false);
    return out;
  });
  if (d.shown !== 'Sound effects: on,Narration: off,true,false' || !d.visible || !/On this device/.test(d.span) || d.after !== 'Sound effects: off,Narration: on,true,false,off,on') throw new Error(JSON.stringify(d));
  await playing('the narration on again (the dialog\'s row), the effects off');
  const b = await page.evaluate(() => [HOST.sfx.play('notice', { force: true }), HOST.audio.speaking()]);
  if (b[0] !== null || !b[1]) throw new Error('the effects off: ' + JSON.stringify(b));
  await page.evaluate(() => HOST.sfx.set(true));
  if (!await page.evaluate(() => !!HOST.sfx.play('notice', { force: true }))) throw new Error('no sound once the effects are on again');
  console.log(`ok   Narration off: silent, the clock ran on (${t1.toFixed(1)} -> ${a.t.toFixed(1)} s), the effects played, nothing ducked, saved; the Shared dialog's row (${d.span.replace(/:$/, '')}) turned it on and the effects off (the narration playing on its own); effects on again`);
});
await step('sound effects: at most 16 voices', async () => {
  const s = await page.evaluate(() => { const c0 = HOST.sfx.state().cut; for (let i = 0; i < 40; i++) HOST.sfx.play(['click', 'hover', 'place', 'join'][i % 4], { force: true }); const s = HOST.sfx.state(); s.cut -= c0; return s; });
  if (s.voices > 16 || s.cut < 24) throw new Error(JSON.stringify(s));
  console.log(`ok   40 at once: ${s.voices} playing, ${s.cut} made room`);
});
await step('sound effects: silent with the audio element engine, back with Web Audio', async () => {
  await page.click('#btnOther');
  await page.click('#btnSndCheck');
  await page.click('[data-snd="media"]');
  const v = await page.evaluate(() => [HOST.sfx.play('notice', { force: true }), HOST.audio.fx()]);
  if (v[0] !== null || v[1] !== null) throw new Error('a sound with the audio element chosen');
  await page.click('[data-snd="auto"]');
  const w = await page.evaluate(() => !!HOST.sfx.play('notice', { force: true }));
  if (!w) throw new Error('no sound back with Web Audio');
  console.log('ok   none with the audio element engine; back with Web Audio');
});
// the two switches kept across a reload, with Sound check's own buttons saying so
await step('the two switches: kept across a reload', async () => {
  await page.evaluate(() => { HOST.xr.setVoice(false); HOST.sfx.set(false); });
  // (a reload on the Stories screen gives the start page: no story since v219, and none is needed, the switches are the shell's)
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.sfx && HOST.xr && HOST.soundCheck, null, { timeout: 60000 });
  await page.evaluate(() => { HOST.openPicker(); HOST.soundCheck(true); });
  const k = await page.evaluate(() => [HOST.xr.voice(), HOST.sfx.on(), document.querySelector('[data-snd="voice"]').textContent, document.querySelector('[data-snd="sfx"]').textContent].join());
  if (k !== 'false,false,Narration: off,Sound effects: off') throw new Error(k);
  await page.click('[data-snd="voice"]'); await page.click('[data-snd="sfx"]');
  const k2 = await page.evaluate(() => [HOST.xr.voice(), HOST.sfx.on(), localStorage.getItem('narrationOn2'), localStorage.getItem('sfxOn')].join());
  if (k2 !== 'true,true,on,on') throw new Error(k2);
  console.log('ok   Narration and Sound effects off kept across a reload (Sound check says so); its buttons turn them on again');
});
await page.close();
// links: #voice=off and #sfx=off turn them off (saved); #voice=on back on
page = await open(base + '#airports&voice=off&sfx=off');
await step('the two switches: #voice=off and #sfx=off in a link', async () => {
  const k = await page.evaluate(() => [HOST.xr.voice(), HOST.sfx.on(), localStorage.getItem('narrationOn2'), localStorage.getItem('sfxOn')].join());
  if (k !== 'false,false,off,off') throw new Error(k);
  console.log('ok   #voice=off and #sfx=off turn both off');
});
await page.close();
page = await open(base + '#airports&voice=on', '', { narrationOn2: 'off' });
await step('the two switches: #voice=on in a link', async () => {
  const k = await page.evaluate(() => [HOST.xr.voice(), localStorage.getItem('narrationOn2')].join());
  if (k !== 'true,on') throw new Error(k);
  console.log('ok   #voice=on turns the narration on again');
});
await page.close();
// a link turns them on (or off); nothing before a tap
page = await open(base + '#airports&sfx=on');
await step('sound effects: #sfx=on in a link, nothing before a tap', async () => {
  await until('waiting for a tap', p => p.state === 'ok' && p.decode === 'ok' && p.ctx === 'suspended');
  const a = await page.evaluate(() => [HOST.sfx.on(), HOST.sfx.play('notice', { force: true }), HOST.sfx.state().played, HOST.sfx.state().bed]);
  if (a[0] !== true || a[1] !== null || a[2] !== 0 || a[3]) throw new Error('before a tap: ' + JSON.stringify(a));
  await page.click('#btnSound');
  await playing('Play sound');
  if (!await page.evaluate(() => !!HOST.sfx.play('notice', { force: true }))) throw new Error('no sound after the tap');
  console.log('ok   #sfx=on turns them on; silent until a tap, then sounds');
});
// a pretend headset (as the smoke test's): the menu's row, and the listener following the head for sounds from places.
// It stands off the origin, as the smoke test's do (its first seat, XR_SEATS in tools/lib/seats.mjs: 1.8 m out in x and z,
// 1.6 m up, turned 37 degrees), never at 0, 0, 0 facing -z
const SEAT = XR_SEATS[0];
await step('sound effects: the headset menu\'s row, sounds from places', async () => {
  await page.evaluate(seat => {
    const yaw = seat[2] * Math.PI / 180;
    window.__head = { p: [seat[0], 1.6, seat[1]], q: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)] };
    const pose = () => { const h = window.__head; return { transform: { position: { x: h.p[0], y: h.p[1], z: h.p[2] }, orientation: { x: h.q[0], y: h.q[1], z: h.q[2], w: h.q[3] } } }; };
    window.__frame = { getViewerPose: pose }; window.__raf = [];
    HOST.renderer.xr.getReferenceSpace = () => ({});
    HOST.renderer.setAnimationLoop(null);
    window.__s = { visibilityState: 'visible', renderState: {}, environmentBlendMode: 'opaque', enabledFeatures: [], inputSources: [],
      addEventListener() {}, removeEventListener() {}, requestAnimationFrame: cb => window.__raf.push(cb) };
    HOST.session = window.__s;
    HOST.cur.peek('(XR.session = window.__s, XR.mode = "immersive-vr", xrEnterScene(), XR.stories = false, XR.inStory = true, APP.playing = false)');
    window.__tick = (n = 1) => {
      for (let i = 0; i < n; i++) {
        HOST.cur.peek(`(() => {
          xrBegin(window.__frame, 0.016);
          const hand = typeof xrPlaceGlobe === 'function', pn = performance.now();
          let S;
          if (APP.mode === 'story') { const ts = storyT(APP.t); S = storyState(ts); if (hand) xrPlaceGlobe(storyCam(ts)); else { xrPlace(storyCam(ts)); K.U.uTime.value = ts; updateSets(S, ts, 0.016, true); } }
          else { S = hand ? exploreStep(0.016) : exploreStep(0.016, pn); orbitStep(pn); if (hand) xrPlaceGlobe(orbit.cur); else { xrPlace(orbit.cur); updateSets(S, pn / 1000, 0.016, false); } }
          if (hand) applyUniforms(S, APP.mode === 'explore');
          GL.scene.updateMatrixWorld(true); xrUpdate(S); GL.scene.updateMatrixWorld(true);
        })()`);
        for (const cb of window.__raf.splice(0)) cb(performance.now(), window.__frame);
      }
    };
    window.__tick(3);
  }, SEAT);
  const r = await page.evaluate(seat => {
    const ids = () => HOST.collab.menuIds(), tap = id => { const x = HOST.collab.menuFind(id); if (x && x.fn) x.fn(); window.__tick(2); return !!(x && x.fn); };
    HOST.collab.panelOpen(true); window.__tick(3);
    const out = { row: ids().includes('sfx') && ids().includes('sfxvol') && ids().includes('voice'), v0: HOST.sfx.volume() };
    // Sound (in a session the session's mute, v124: xrMuted; the page's, narrationMuted3, left as it is): off, then on
    // again, saved each time
    out.mute = ids().includes('set:sound') && [tap('set:sound'), HOST.audio.muted, localStorage.getItem('xrMuted'), tap('set:sound'), HOST.audio.muted, localStorage.getItem('xrMuted'), localStorage.getItem('narrationMuted3')].join();
    out.vol = tap('sfxvol') && HOST.sfx.volume(); out.off = tap('sfx') && HOST.sfx.on(); out.on = tap('sfx') && HOST.sfx.on();
    out.voff = tap('voice') && HOST.xr.voice(); out.vsave = localStorage.getItem('xrNarration2'); out.von = tap('voice') && HOST.xr.voice();
    HOST.collab.panelOpen(false);
    // the head moves (half a metre to the side, 10 cm up, from the seat); a sound from a place a metre to its right:
    // the listener follows the head as the sound starts (v218: the listener is moved only while a sound from a place
    // plays or as one starts, so it is read after the play, not before)
    window.__head.p = [seat[0] + 0.5, 1.7, seat[1] - 0.2]; window.__tick(2);
    const v = HOST.sfx.play('notice', { at: [seat[0] + 1.5, 1.7, seat[1] - 0.2], force: true });
    const L = HOST.audio.ctx.listener;
    out.listener = [L.positionX.value, L.positionY.value, L.positionZ.value, L.forwardX.value, L.forwardY.value, L.forwardZ.value].map(v => +v.toFixed(3));
    out.spatial = !!v && HOST.sfx.state().spatial && v.p && v.p.panningModel;
    // a press on a button of the story's own panel (phase 2): a soft click at the button, from there (HRTF)
    out.press = HOST.cur.peek(`(() => {
      const P = XR.foot, r = P.regions.find(x => x.id === 'next' && x.fn) || P.regions.find(x => x.fn && !x.drag), c = XR.ctrls[0];
      if (!r) return 'no button on the story panel';
      const n0 = HOST.sfx.state().played;
      // (the ray's point: where the story's panel hangs in the room, not a fixed spot in front of the origin)
      const at = XR.panelGroup.getWorldPosition(new THREE.Vector3());
      c.hover = { kind: 'panel', P, x: r.x + r.w / 2, y: r.y + r.h / 2, point: at };
      xrPress(c); xrRelease(c); c.hover = null;
      const s = HOST.sfx.state();
      return [r.id, s.played - n0, s.last, s.spatial, SFXQ.log[SFXQ.log.length - 1][0]].join();
    })()`);
    // (after the press above: its click is not held back by the gap after the clicks of these presses)
    // the story panel's Sound button in a session: this headset's narration (Narration on / off), pressed as a controller does
    out.panel = HOST.cur.peek(`(() => {
      let P = null, r = null;
      for (const Q of [XR.main, XR.foot]) { const x = Q && Q.regions.find(q => q.id === 'sound' && q.fn); if (x && !r) { P = Q; r = x; } }
      if (!r) return 'no Sound button on the story panel';
      const c = XR.ctrls[0], at = () => [AUD.label(), AUD.on(), HOST.xr.voice()].join('/');
      const press = () => { c.hover = { kind: 'panel', P, x: r.x + r.w / 2, y: r.y + r.h / 2, point: XR.panelGroup.getWorldPosition(new THREE.Vector3()) }; xrPress(c); xrRelease(c); c.hover = null; };
      const a = at(); press(); const b = at(), saved = localStorage.getItem('xrNarration2'); press();
      return [a, b, saved, at()].join();
    })()`);
    HOST.session = null; window.__s = null;
    out.flat = !!HOST.sfx.play('click', { at: [seat[0] + 1.5, 1.7, seat[1] - 0.2], force: true }) && HOST.sfx.state().spatial;
    return out;
  }, SEAT);
  // the head's facing at the seat: -z turned by its yaw
  const yaw = SEAT[2] * Math.PI / 180, want = [SEAT[0] + 0.5, 1.7, SEAT[1] - 0.2, -Math.sin(yaw), 0, -Math.cos(yaw)].map(v => +v.toFixed(3));
  const near = r.listener.length === 6 && r.listener.every((x, i) => Math.abs(x - want[i]) < 0.002);
  if (!r.row || r.mute !== 'true,true,1,true,false,0,0' || r.vsave !== 'off' || r.panel !== 'Narration on/true/true,Narration off/false/false,off,Narration on/true/true' || r.v0 !== 0.75 || r.vol !== 1 || r.off !== false || r.on !== true || r.voff !== false || r.von !== true || !near || r.spatial !== 'HRTF' || r.flat !== false || !/^\w+,1,click,true,click$/.test(r.press)) throw new Error(JSON.stringify({ r, want }));
  console.log(`ok   the headset menu has Sound (the session's mute: off and on again, saved as xrMuted, the page's untouched), Sound effects, Narration (off and on again, saved as xrNarration2), the story panel's button turning the narration off and on (${r.panel.split(',').slice(0, 2).join(' -> ')}), and the effects' volume (0.75 -> ${r.vol}); the listener follows the head off the origin (at ${r.listener.slice(0, 3)}, facing ${r.listener.slice(3)}) as a sound from a place starts; that sound goes through an ${r.spatial} panner, none on a screen; a press on the story panel's ${r.press.split(',')[0]} clicks at the button (HRTF)`);
});
await page.close();
// a fresh device (no sound turned on anywhere): a headset session's own defaults (v124): unmuted, effects playing, the
// narration off (Narration off on the story panel's button), a press of that button turning it on, remembered across a
// reload and a new session, and the page's own mute as it was (Sound off) after the session
page = await open(base, '', { narrationMuted3: null, narrationOn2: null, xrNarration2: null });
await step('a headset session: its own sound (unmuted, no narration), the page\'s own after it', async () => {
  // (the start page's card, the story loading with the click (v219); v145: decoded only once wanted and audible)
  await page.click('#picker .card[data-story="airports"]');   // (a tap on the page: Sound off, nothing plays)
  await until('the story, its engine started by the tap', p => p.story === 'airports' && p.state === 'ok' && p.ctx === 'running');
  const pg = await page.evaluate(() => [HOST.audio.muted, HOST.cur.peek('AUD.label()'), HOST.xr.voice()].join());
  // a session begins (Enter AR or VR is a tap: the context already runs here)
  await page.evaluate(() => { const s = new EventTarget(); s.visibilityState = 'visible'; window.fakeSession = s; HOST.session = s; HOST.cur.peek('APP.playing || APP.togglePlay()'); });
  const xs = await page.evaluate(() => ({ muted: HOST.audio.muted, label: HOST.cur.peek('AUD.label()'), on: HOST.cur.peek('AUD.on()'), voice: HOST.xr.voice(), why: HOST.xr.voiceWhy(),
    fx: !!HOST.sfx.play('notice', { force: true }), saved: [localStorage.getItem('xrMuted'), localStorage.getItem('xrNarration2')].join() }));
  await wait(1500);
  const silent = await probe();
  if (pg !== 'true,Sound off,false' || xs.muted !== false || xs.label !== 'Narration off' || xs.on !== false || xs.voice !== false || xs.why !== 'own' || !xs.fx || silent.pos !== null)
    throw new Error('the session\'s defaults: ' + JSON.stringify({ pg, xs, silent }));
  // the story panel's button (in a session it calls HOST.audio.toggle, as every story's does): the narration on, remembered
  await page.evaluate(() => HOST.cur.peek('audioToggle()'));
  await playing('the narration turned on in the session');
  const on = await page.evaluate(() => [HOST.cur.peek('AUD.label()'), HOST.cur.peek('AUD.on()'), localStorage.getItem('xrNarration2')].join());
  if (on !== 'Narration on,true,on') throw new Error('turned on: ' + on);
  // the session ends: the page's own mute again (Sound off, nothing plays), its own narration untouched
  await page.evaluate(() => { HOST.session = null; fakeSession.dispatchEvent(new Event('end')); });
  await until('silent after the session (the page\'s mute)', p => p.pos === null, 4000);
  const after = await page.evaluate(() => [HOST.audio.muted, HOST.cur.peek('AUD.label()'), document.getElementById('btnSound').textContent, localStorage.getItem('narrationMuted3'), localStorage.getItem('narrationOn2')].join());
  if (!/^true,Sound off,Sound off,,(off)?$/.test(after)) throw new Error('after the session: ' + after);   // (the page's own narration as it was: off, written or not)
  // remembered across a reload and a new session
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.cur && HOST.cur.peek('typeof AUD !== "undefined" && !!AUD'), null, { timeout: 60000 });
  const re = await page.evaluate(() => { const s = new EventTarget(); s.visibilityState = 'visible'; window.fakeSession = s; HOST.session = s;
    const out = [HOST.xr.voice(), HOST.cur.peek('AUD.label()'), HOST.audio.muted].join(); HOST.session = null; s.dispatchEvent(new Event('end')); return out; });
  if (re !== 'true,Narration on,false') throw new Error('after a reload, a new session: ' + re);
  console.log(`ok   a session's own sound: unmuted with effects, the narration off (Narration off), on by the panel's button and playing, the page's Sound off again after it, remembered across a reload (${re})`);
});
await page.close();
page = await open(base + '#airports&sfx=off', '', { sfxOn: 'on' });
await step('sound effects: #sfx=off in a link', async () => {
  if (await page.evaluate(() => HOST.sfx.on() || localStorage.getItem('sfxOn') !== 'off')) throw new Error('still on');
  console.log('ok   #sfx=off turns them off');
});
await page.close();
page = await open(base, '', { sfxOn: 'off' });
await step('sound effects: a device that turned them off keeps them off', async () => {
  if (await page.evaluate(() => HOST.sfx.on())) throw new Error('on again');
  console.log('ok   a device that saved them off keeps them off');
});
await page.close();

// 7. the stories' sounds (phase 2): cues at their times, spans, the voice limit in each busiest moment, explore's picks
page = await open(base + '#airports');
const peekP = src => page.evaluate(s => HOST.cur.peek(s), src);
const logLen = () => peekP('SFXQ.log.length');
// the log's entries after the first k (each [name, the story's clock, mode])
const logFrom = k => peekP(`SFXQ.log.slice(${k})`);
await step('story sounds: a cue at its time, none while paused or over a jump, the first again after Replay', async () => {
  await until('waiting for a tap', p => p.state === 'ok' && p.decode === 'ok');
  await page.click('#btnSound');
  await playing('Play sound');
  const cues = await peekP('SFXQ.cues.map(c => [c.name, c.n]).sort((a, b) => a[1] - b[1])');
  const g = cues.find(c => c[0] === 'grow');
  // (4 s before it: the narration's clock leaps ahead as it starts after a jump; and the page's frames, a busy machine's
  // slow software ones, set how late the crossing is seen)
  const gap = await page.evaluate(async () => { const f0 = window.__frames; await new Promise(r => setTimeout(r, 1000)); return 1 / Math.max(1, window.__frames - f0); });
  await peekP(`(APP.seek(${g[1]} - 4), APP.playing || APP.togglePlay())`);
  const k0 = await logLen(), t0 = Date.now();
  let got = null;
  while (Date.now() - t0 < 8000 && !got) { got = (await logFrom(k0)).find(e => e[0] === 'grow'); if (!got) await wait(50); }
  if (!got) throw new Error(`no grow logged at ${g[1].toFixed(2)} s`);
  const late = got[1] - g[1], st = await fxs(), m = await heard();
  if (late < 0 || late > 0.15 + 2 * gap) throw new Error(`grow at ${got[1]} for its cue at ${g[1]} (${late.toFixed(2)} s late; frames ${gap.toFixed(2)} s apart)`);
  if (st.last !== 'grow' && !(await peekP('SFXQ.log.slice(-3).map(e => e[0])')).includes(st.last)) throw new Error('the engine did not play it: ' + JSON.stringify(st));
  if (!(m > 0.001)) throw new Error('no output');
  // paused: nothing more
  await peekP('APP.playing && APP.togglePlay()');
  const k1 = await logLen();
  await peekP(`APP.seek(${g[1]} + 1)`); await wait(1200);
  if (await logLen() !== k1) throw new Error('a cue while paused: ' + JSON.stringify(await logFrom(k1)));
  // a jump while playing over three cues of the path's hops: none of them, then the next as the clock passes it
  const hops = cues.filter(c => c[0] === 'step');
  if (hops.length < 5) throw new Error('the path has fewer than five hops');
  await peekP(`(APP.seek(${hops[0][1]} - 1), APP.playing || APP.togglePlay())`); await wait(300);
  const k2 = await logLen();
  await peekP(`APP.seek(${hops[3][1]} + 0.1)`);
  const t2 = Date.now();
  let next = null;
  while (Date.now() - t2 < 10000 && !next) { next = (await logFrom(k2)).find(e => e[0] === 'step' && e[1] >= hops[4][1] - 0.01); if (!next) await wait(50); }
  const jumped = (await logFrom(k2)).filter(e => e[0] === 'step' && e[1] > hops[0][1] - 0.5 && e[1] < hops[4][1] - 0.01);
  if (jumped.length > 1 || (jumped.length === 1 && jumped[0][1] > hops[0][1] + 0.6)) throw new Error('cues played over a jump: ' + JSON.stringify(jumped));
  if (!next) throw new Error('the next cue after the jump did not play');
  // Replay: the first cue again
  const k3 = await logLen();
  await peekP('APP.seek(0)');
  const t3 = Date.now();
  let first = null;
  while (Date.now() - t3 < 6000 && !first) { first = (await logFrom(k3)).find(e => e[0] === cues[0][0] && e[1] < cues[0][1] + 1.5); if (!first) await wait(50); }
  if (!first) throw new Error('the first cue did not play again after Replay');
  console.log(`ok   a cue at its time (grow ${late.toFixed(2)} s after its moment, frames ${gap.toFixed(2)} s apart; the engine played ${st.last}, output peak ${(20 * Math.log10(m)).toFixed(1)} dBFS); none while paused or over a jump; the next after it; the first again after Replay`);
});
await step('story sounds: a continuous sound while the clock is inside its span', async () => {
  const at = 60;
  await peekP(`(SFXQ.spans.push({ id: XR_HERE + '.test', t0: storyT(${at}), t1: storyT(${at + 8}), n0: ${at}, n1: ${at + 8}, name: 'vacuum', set: null, at: null, o: { gain: 0.5, pitch: 1.2 } }), APP.seek(${at + 0.5}), APP.playing || APP.togglePlay())`);
  const on = await fxUntil('the drone inside its span', s => s.drones.some(d => d.id === 'airports.test' && d.name === 'vacuum'), 3000);
  await peekP('APP.togglePlay()');
  await fxUntil('gone after a pause', s => !s.drones.length, 2000);
  await peekP('APP.togglePlay()');
  await fxUntil('back while playing', s => s.drones.length === 1, 2000);
  await peekP(`APP.seek(${at + 10})`);
  await fxUntil('gone after a jump out of its span', s => !s.drones.length, 2000);
  await peekP('SFXQ.spans.pop()');
  console.log(`ok   a continuous sound (${on.drones[0].name}, gain ${on.drones[0].gain}, pitch ${on.drones[0].pitch}) while inside its span; gone after a pause and after a jump out of it (${(await page.evaluate(() => HOST.sfx.line())).replace(/^Sound effects: /, '')})`);
});
await step('story sounds: an explore pick', async () => {
  const n0 = (await fxs()).played;
  await peekP('(APP.enterExplore(), selectAirport(A("SYD")))');
  const s = await fxUntil('pick', s => s.played > n0 && s.last === 'pick', 2000);
  console.log(`ok   an airport picked in explore mode plays ${s.last}`);
  await peekP('APP.enterStory(0)');
});
// the busiest moment of a few stories (from their cue tables): never more than 16 voices, nobody cut; the robots live
for (const key of ['airports', 'lbi', 'soil', 'robots']) await step(`story sounds: ${key}'s busiest moment within the voice limit`, async () => {
  if (key !== 'airports') {
    await page.evaluate(k => HOST.go(k), key);
    await page.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.collab.scene(), key, { timeout: 60000 });
  }
  if (!await peekP('typeof SFXQ !== "undefined"')) { console.log(`skip ${key}: no story sounds in it yet`); return; }
  const busy = await peekP(`(() => { const ev = []; for (const c of SFXQ.cues) if (SFX_LIB.SOUNDS[c.name]) { ev.push([c.n, 1]); ev.push([c.n + SFX_LIB.length(c.name, c.o), -1]); }
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let k = 0, best = [0, 0]; for (const [t, d] of ev) { k += d; if (k > best[1]) best = [t, k]; } return best; })()`);
  const c0 = (await fxs()).cut;
  await peekP(`(APP.seek(Math.max(0, ${busy[0]} - 3)), APP.playing || APP.togglePlay())`);
  let mv = 0, md = 0;
  for (let i = 0; i < 60; i++) { const s = await fxs(); mv = Math.max(mv, s.voices); md = Math.max(md, s.drones.length); await wait(100); }
  const s = await fxs();
  if (mv > 16 || s.cut !== c0 || md > 4) throw new Error(`voices up to ${mv}, cut ${s.cut - c0}, continuous up to ${md}`);
  console.log(`ok   ${key}: around its busiest moment (${busy[1]} cue voices at ${busy[0].toFixed(1)} s) up to ${mv} voices, none cut, ${md} continuous`);
});
await page.close();
// a Web Audio engine that never starts: the audio element plays the narration, and the sound effects stay silent
// (a link's story, #airports: since v219 the start page decodes nothing before a card's click; the tap is Play sound)
page = await open(base + '#airports&sfx=on', 'nostart');
await step('sound effects: silent when Web Audio never starts', async () => {
  // decoded first: while Web Audio decodes, the element plays anyway, and a decode ending between the two looks
  // handed the narration to the stuck Web Audio for the watchdog's 3 s, so the element seen was not yet the fallback
  await until('narration ready, waiting for a tap', p => p.story === 'airports' && p.state === 'ok' && p.decode === 'ok' && p.label === 'Play sound');
  await page.click('#btnSound');
  await playing('Web Audio never starts -> fallback', 'media', 30000);
  const s = await page.evaluate(() => [HOST.sfx.play('notice', { force: true }), HOST.sfx.state()]);
  if (s[0] !== null || s[1].played !== 0 || s[1].bed) throw new Error(JSON.stringify(s[1]));
  console.log('ok   only the audio element runs: no sound effects and no background');
});
await page.close();
if (errors.length) { failed = true; console.log('page errors:\n  ' + errors.join('\n  ')); }
await browser.close();
console.log(failed ? 'audio test FAILED' : 'audio test: all good');
process.exit(failed ? 1 : 0);
