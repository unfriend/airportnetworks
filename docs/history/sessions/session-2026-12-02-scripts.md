# The bench scripts and plans of the session of 2 and 3 December 2026

A record: the small scripts and plans sent to the Quest 3 through `node tools/bench/bench.mjs` in that session (`docs/history/sessions/session-2026-12-02.md`, `docs/headset-runs-2026-12-03.md`), kept so that a check can be run again. A script is the body of an async function `(api, args)`: save it as a file and send it with `bench.mjs script <file> --args '<json>' --need xr --hs <id>`. A plan is sent with `bench.mjs run <file.json>`; its label is at most 80 characters.

## The headset menu's Take all stories button

Opens the menu's Settings tab, finds the button, presses it and watches its label. With `{"press": true, "looks": 100}`. On v263 to v267 it read *All stories here* (the Settings tab 1764 px of 1920).

```js
// The headset menu's Take all stories button (v263): find it, press it, watch its label until it ends.
const C = HOST.collab, idleWas = C.menuIdle();
const out = { release: (HOST.version || HOST.release || null), sw: HOST.offline.can(), ids: C.menuIds ? null : 'no menuIds' };
C.panelOpen(true); C.menuIdle(1e9); C.menuTab('settings');
await api.wait(800);
const a = C.menuFind('takeall');
out.before = a && a.label; out.can = !!(a && a.fn); out.vis = C.menuVis(); out.tab = C.menuTab();
out.stateBefore = HOST.offline.state();
try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); out.room = { usedMB: Math.round(e.usage / 1e6), quotaMB: Math.round(e.quota / 1e6) }; } } catch (e) { out.room = String(e); }
if (!args.press) { C.menuIdle(idleWas); return out; }
if (a && a.fn) a.fn(); else HOST.offline.take(true);
const seen = []; let last = '';
for (let i = 0; i < (args.looks || 100); i++) {
  await api.wait(3000);
  const r = C.menuFind('takeall'), l = r && r.label;
  if (l !== last) { seen.push([i * 3, l]); last = l; }
  if (l && /here|again|room|Offline/.test(l)) break;
}
out.seen = seen; out.after = HOST.offline.state();
try { const e = await navigator.storage.estimate(); out.roomAfter = { usedMB: Math.round(e.usage / 1e6), quotaMB: Math.round(e.quota / 1e6) }; } catch (e) {}
C.menuIdle(idleWas); C.panelOpen(false);
return out;
```

## Explore pressed in a tilted chapter of airports

Reads the globe's turn before and after entering explore mode. With `--open airports` and `{"ts": [67, 95, 120, 150]}` (recording seconds). v264: 26.77 and 16.55 degrees at 67 and 95; v265: 0 at all four. On a checkout ahead of the deploy add `--any-fp`.

```js
// v265: pressing Explore in a tilted chapter must not turn the globe in a headset (v264 turned it by about 27 degrees at t=67).
const p = s => HOST.cur.peek(s);
const out = [];
for (const t of (args.ts || [67, 95])) {
  p('APP.mode !== "story" ? APP.enterStory(' + t + ') : APP.seek(' + t + ')'); p('APP.playing = false');
  await api.wait(1500);
  const q0 = p('GL.world.quaternion.toArray()');
  let tilt = null; try { tilt = p('Array.from(camAt(storyT(APP.t))).slice(3, 5)'); } catch (e) { tilt = 'unread: ' + e.message; }
  p('APP.enterExplore()');
  await api.wait(700);
  const deg = p('new THREE.Quaternion().fromArray(' + JSON.stringify(q0) + ').angleTo(GL.world.quaternion) * 180 / Math.PI');
  out.push({ t, tilt, deg: +(+deg).toFixed(2), cur: p('Array.from(orbit.cur).slice(0, 8).map(x => +x.toFixed(2))') });
}
return { story: HOST.curKey, release: p('typeof HOST.release === "string" ? HOST.release : ""'), out };
```

## The Stories page against airports' own Stories screen

The plan of `docs/headset-runs-2026-12-03.md`, part 1.

```json
{
 "v": 1,
 "label": "v267 landing: the Stories page against airports own Stories screen",
 "need": "xr",
 "limit": 900,
 "ttl": 3600,
 "with": {
  "occl": "off",
  "auto": false,
  "hz": 120,
  "fps": false,
  "fov": "story"
 },
 "steps": [
  {
   "cmd": "report"
  },
  {
   "cmd": "open",
   "story": "landing"
  },
  {
   "cmd": "wait",
   "sec": 3
  },
  {
   "cmd": "script",
   "code": "return { key: HOST.curKey, stories: HOST.cur.peek('XR.stories'), inStory: HOST.cur.peek('XR.inStory'), cards: HOST.cur.peek('XR.land.length'), mode: HOST.mode };"
  },
  {
   "cmd": "pic",
   "w": 640
  },
  {
   "cmd": "pic",
   "w": 640
  },
  {
   "cmd": "measure",
   "sec": 10,
   "name": "landing: Stories screen"
  },
  {
   "cmd": "open",
   "story": "airports"
  },
  {
   "cmd": "wait",
   "sec": 3
  },
  {
   "cmd": "script",
   "code": "HOST.cur.peek('(XR.stories = true, XR.inStory = false, APP.playing = false)'); await new Promise(r => setTimeout(r, 2000)); return { key: HOST.curKey, stories: HOST.cur.peek('XR.stories') };"
  },
  {
   "cmd": "pic",
   "w": 640
  },
  {
   "cmd": "pic",
   "w": 640
  },
  {
   "cmd": "measure",
   "sec": 10,
   "name": "airports: its own Stories screen"
  },
  {
   "cmd": "open",
   "story": "landing"
  },
  {
   "cmd": "wait",
   "sec": 3
  },
  {
   "cmd": "open",
   "story": "hello"
  },
  {
   "cmd": "wait",
   "sec": 3
  },
  {
   "cmd": "script",
   "code": "return { key: HOST.curKey, session: !!HOST.session, on: HOST.cur.peek('XR.on'), stories: HOST.cur.peek('XR.stories'), inStory: HOST.cur.peek('XR.inStory') };"
  },
  {
   "cmd": "pic",
   "w": 640
  }
 ]
}
```

## A picture in each band of the dive

Seek times are recording seconds (the bands' middles; `docs/dive-look/README.md`, "Traps met"). The plan is made of these steps for each of the thirteen moments: `{ "cmd": "seek", "t": <s>, "play": false }`, `{ "cmd": "wait", "sec": 2 }`, `{ "cmd": "pic", "w": 960 }`, after `{ "cmd": "open", "story": "dive" }`, with `need` "xr" and the usual `with`. The moments: earth 11, river 29.4, city 46.5, park 68.5, skin 91.6, liver 111.4, lobules 130.9, cells 150.7, cell 170, nucleus 193.3, chromatin 217.8, helix 242.3, the end 253.

## The page sweep of a story, headless

Not a bench job: it serves a checkout and takes a picture at each recording second given (the dive's before and after sheets). The companion that pairs two sweeps into before-and-after sheets follows it.

```js
// usage: node sweep.cjs <root to serve> <out dir>   (pictures of the real page, #dive, at recording seconds)
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const ROOT = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const { serve } = await import('/home/user/airportnetworks/tools/lib/serve.mjs');
  const srv = await serve(ROOT, { port: 0 });
  const base = srv.url.replace(/\/$/, '') + '/';
  console.log('serving', ROOT, base);
  const STARTS = [22, 36.85, 56.1, 80.85, 102.3, 120.45, 141.35, 160.05, 179.85, 206.8, 228.8];
  const times = new Set();
  for (let t = 2; t <= 254; t += 4) times.add(t);
  STARTS.forEach(s => [-1, 0.5, 2].forEach(d => times.add(+(s + d).toFixed(2))));
  const list = [...times].sort((a, b) => a - b);
  fs.writeFileSync(OUT + '/times.json', JSON.stringify(list));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 300)));
  await page.goto(base + '#dive&t=2');
  await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.cur && document.querySelector('#loading') && document.querySelector('#loading').classList.contains('gone'), null, { timeout: 240000 });
  await page.waitForTimeout(2500);
  for (const t of list) {
    try {
      await page.evaluate(t => HOST.cur.peek('APP.seek(' + t + ')'), t);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
      await page.waitForTimeout(1200);
      const f = `${OUT}/t${t.toFixed(2).padStart(6, '0')}.jpg`;
      await page.screenshot({ path: f, type: 'jpeg', quality: 85 });
      console.log('shot', f);
    } catch (e) { errs.push('t' + t + ' ' + e.message.slice(0, 150)); }
  }
  fs.writeFileSync(OUT + '/errors.txt', errs.join('\n'));
  await browser.close(); await srv.close();
  console.log('DONE errs', errs.length);
})();
```

```python
# usage: python3 -I pairs.py <integ dir>   pair sheets before/after for each band
import json, subprocess, sys, os
D = sys.argv[1]
B = ['earth', 'river', 'city', 'park', 'skin', 'liver', 'lobules', 'cells', 'cell', 'nucleus', 'chromatin', 'helix']
S = [0, 22, 36.85, 56.1, 80.85, 102.3, 120.45, 141.35, 160.05, 179.85, 206.8, 228.8, 255.75]
times = json.load(open(os.path.join(D, 'after', 'times.json')))
fn = lambda t: 't%s.jpg' % ('%.2f' % t).rjust(6, '0')
for k, b in enumerate(B):
    a = S[k] + (0.5 if k else 2)
    z = S[k + 1] + 0.5 if k < 11 else 254
    tg = [a + (z - a) * i / 5 for i in range(6)]
    pick = []
    for x in tg:
        c = min((t for t in times if t not in pick), key=lambda t: abs(t - x))
        pick.append(c)
    pick.sort()
    args = ['montage']
    for row in ('before', 'after'):
        for t in pick:
            args += ['-label', '%s t %g' % (row, t), os.path.join(D, row, fn(t))]
    out = os.path.join(D, 'pair-%02d-%s.jpg' % (k + 1, b))
    args += ['-tile', '6x2', '-geometry', '480x300+4+4', '-background', '#202020', '-fill', '#e0e0e0', '-pointsize', '16', out]
    subprocess.run(args, check=True)
    print(out, pick)
```

## Measuring an old package against the new one in one session

```bash
# in a working copy at the OLD commit (its fingerprints are what the job expects)
node tools/bench/bench.mjs overlay put dive
node tools/bench/bench.mjs whole dive --hs <id>
node tools/bench/bench.mjs budget dive --hs <id>
node tools/bench/bench.mjs overlay clear dive
# in the checkout at the deployed commit
node tools/bench/bench.mjs whole dive --hs <id>
node tools/bench/bench.mjs whole --read <new job> --against <old job>
```
