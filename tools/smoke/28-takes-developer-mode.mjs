import { SMOKE_ROOT, SMOKE_THREE, SMOKE_URL, base, block, browser, chromium, errors, routeThree, smokeStep, step } from './head.mjs';
import { FPS_FAKE, XR_SEAT, XR_SEATS } from './fakes.mjs';
// takes (takes.js, HOST.takes, v304; docs/agents/shell.md, "Takes"): in a browser of its own with Chromium's fake
// microphone, a relay of its own (--static . --scenes <a temporary folder>, its ffmpeg) and a pretend headset off the
// origin (FPS_FAKE, XR_SEATS[0]) whose frames follow the page's clock (so the story's clock keeps to real time and the
// voice's sync is measured fairly): a take recorded in hello with the voice (a real MediaRecorder file the relay's ffmpeg
// makes an MP3), the live mirror drawn while recording (1.5 m ahead, its left hand your right one reflected) and gone after,
// a pause written as a second pair, kept into a copy (made for it) with its list; played back from 1.5 m away: the figure
// within 2 cm of the recorded head, the voice within 0.15 s of the take's clock, paused with the story, planted again at a
// seek, nothing drawn or heard in explore mode, the drawn visor near the take's head, the listener at the viewer's head; then
// tools/takes/make.mjs's copy (a poses-only take and one with a tone, recorded with the narration on: it stays) read and drawn
// where its poses say, a take switched off and on, Delete at its second press, its poses parsed on the main thread as by
// the worker; then recordings stopped by a seek, explore mode, a moved frame and the headset put down, kept on through a
// nudge of 2 cm and a degree, begun without the voice when the microphone never answers; five takes given at once (inject)
// of which four play; and the listener back at the origin once the session ends
block('takes', async () => {
  const { spawn, spawnSync } = await import('node:child_process');
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(SMOKE_URL)), '..');
  const { freePort } = await import('../lib/serve.mjs');
  const SC = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-takes-'));
  const ff = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' }).status === 0;
  let RL = null;
  for (let i = 0; i < 3 && !RL; i++) {
    const R = { proc: null, port: await freePort(), out: '' };
    const ok = await new Promise(res => {
      R.proc = spawn(process.execPath, ['relay/server.mjs', '--port', String(R.port), '--host', '127.0.0.1', '--static', '.', '--scenes', SC, '--quiet'], { cwd: ROOT, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '' } });
      const t = setTimeout(() => res(false), 15000);
      R.proc.stdout.on('data', d => { R.out += d; if (/listening on http:\/\/[^:]+:\d+/.test(R.out)) { clearTimeout(t); res(true); } });
      R.proc.stderr.on('data', d => { R.out += d; });
      R.proc.on('exit', () => { clearTimeout(t); res(false); });
    });
    if (ok) RL = R; else if (R.proc.exitCode === null) R.proc.kill();
  }
  const tb = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await tb.newContext({ viewport: { width: 640, height: 400 } });
  await routeThree(ctx, SMOKE_THREE, SMOKE_ROOT);
  await ctx.addInitScript(() => { try { localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('tutorialHold', 'off'); localStorage.setItem('runAuto', 'off'); } catch (e) { /* storage blocked */ } });
  await ctx.addInitScript(XR_SEAT, XR_SEATS[0]);
  await ctx.addInitScript(FPS_FAKE);
  const tp = await ctx.newPage(), said = [];
  tp.on('pageerror', e => errors.push('takes: ' + (e.stack || e.message)));
  tp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('takes: ' + m.text()); });
  const bad = a => { if (a.length) errors.push(...a.map(b => 'takes: ' + b)); };
  const S = () => tp.evaluate(() => HOST.takes.state());
  // (the page's frames on its own clock: F.time follows performance.now(), as the bench's test does)
  const run = (ms, fn) => tp.evaluate(([ms, fn]) => window.__rt(fn ? new Function('return ' + fn) : null, ms), [ms, fn || '']);
  const near = (a, b, d) => a && b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= d;
  // the take's head at story time t carried into the world by the story's frame (as the figure should stand)
  const want = (P, fr) => { if (!P || !fr) return null; const c = Math.cos(fr.yaw), s = Math.sin(fr.yaw), h = P.h, o = fr.o; return [o[0] + c * h[0] + s * h[2], o[1] + h[1], o[2] - s * h[0] + c * h[2]]; };
  let T = null, ready = false;
  try {
    await step('takes: recorded in a pretend headset with the voice (the fake microphone): the mirror 1.5 m ahead while recording (mirrored, out of the scene and its panel) and gone after, a pause a second pair, kept into a new copy (the poses, an MP3 by ffmpeg, the list)', async () => {
      const out = [];
      if (!RL) { bad(['no relay of its own started']); return; }
      if (!ff) { bad(['no ffmpeg on the PATH: the voice cannot be made an MP3']); return; }
      await tp.goto(`http://127.0.0.1:${RL.port}/index.html#hello&dev=on`);
      await tp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'hello' && HOST.cur && HOST.loading.built(), null, { timeout: 90000 });
      await tp.evaluate(() => {
        try { if (HOST.dev.close) HOST.dev.close(); HOST.dev.seen = () => true; } catch (e) { /* none */ }   // (What is new would open the menu, which stops a take)
        window.__rt = async (fn, ms) => { const F = window.__fp, t0 = performance.now(); do { F.time = performance.now() - 1000 / 72; F.step(1); await new Promise(r => setTimeout(r, 8)); } while (!(fn && fn()) && performance.now() - t0 < ms); };
        HOST.cur.peek('xrStart("immersive-vr")');
      });
      await tp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
      await run(10000, '!!HOST.takes && HOST.takes.state().relay.known');
      const s0 = await tp.evaluate(() => HOST.takes ? HOST.takes.state() : null);
      if (!s0 || !s0.relay.ok || !s0.relay.ffmpeg) { bad(['takes.js or the relay not ready: ' + JSON.stringify(s0 && s0.relay)]); return; }
      const rows = await tp.evaluate(() => HOST.takes.rows(true).map(r => r.text || r.b.map(c => c.label + (c.fn ? '' : ' (grey)')).join(' | ')));
      if (!rows.some(r => /^Record a take \| With my voice: on$/.test(r))) out.push('the rows before: ' + JSON.stringify(rows));
      await tp.evaluate(async () => { for (let i = 0; i < 10; i++) { if (HOST.collab.panelOpen) HOST.collab.panelOpen(false); await window.__rt(null, 40); } HOST.cur.peek('APP.seek(3)'); HOST.cur.peek('(APP.playing = true, 0)'); });
      if (!await tp.evaluate(() => HOST.takes.record({ voice: true }))) { bad(['Record a take refused: ' + JSON.stringify((await S()).rec)]); return; }
      // (the hands in slow circles while it records)
      await tp.evaluate(() => { const F = window.__fp, t0 = performance.now(); F.onFrame = () => { const a = (performance.now() - t0) / 1000; for (const s of F.session.inputSources) { const m = s.gripSpace.matrix; m[12] = (s.handedness === 'right' ? 0.25 : -0.25) + 0.1 * Math.cos(a * 3); m[13] = -0.3 + 0.1 * Math.sin(a * 3); } }; });
      await run(15000, "HOST.takes.state().rec && HOST.takes.state().rec.phase === 'rec' && HOST.takes.state().mirror.shown");
      await run(2500);
      const m = await tp.evaluate(() => { const s = HOST.takes.state(), L = HOST.takes.live(); return { rec: s.rec, mirror: s.mirror, set: s.set, live: JSON.parse(JSON.stringify(L)), signs: HOST.takes.signs().map(x => x.visible) }; });
      if (!m.rec || m.rec.phase !== 'rec' || !m.rec.voice) out.push('not recording with the voice: ' + JSON.stringify(m.rec));
      const M = m.mirror, hd = m.live.head;
      if (!M.shown || !m.set || m.set.n < 1 || !m.signs[4]) out.push('the mirror not drawn while recording: ' + JSON.stringify({ mirror: M, set: m.set, signs: m.signs }));
      else {
        const dh = Math.hypot(M.head[0] - hd[0], M.head[2] - hd[2]);
        if (Math.abs(dh - 1.5) > 0.03 || Math.abs(M.head[1] - hd[1]) > 0.01) out.push(`the mirror's head ${dh.toFixed(3)} m from yours (1.5 wanted), at ${M.head[1]} m (yours ${hd[1]})`);
        // (its left hand is your right one reflected in the plane through c, normal n)
        const g = m.live.g[1], n = M.n, k = 2 * ((g[0] - M.c[0]) * n[0] + (g[2] - M.c[2]) * n[2]), rg = [g[0] - k * n[0], g[1], g[2] - k * n[2]];
        if (!m.live.gOK[1] || !near(M.g[0], rg, 0.002)) out.push(`the mirror's left hand ${JSON.stringify(M.g[0])} is not your right one reflected ${JSON.stringify(rg.map(v => +v.toFixed(3)))}`);
        if (M.scene && M.clear < 0) out.push(`the mirror stands in the story's scene (clear ${M.clear}, turned ${M.turn}): ${JSON.stringify(M.scene)}`);
        said.push(`mirror ${dh.toFixed(3)} m ahead, turned ${(M.turn * 180 / Math.PI).toFixed(0)} degrees to stay ${M.clear} m clear of hello's scene and panel`);
      }
      // (a pause of a second, then on: its pairs)
      await tp.evaluate(() => HOST.cur.peek('(APP.playing = false, 0)')); await run(1000);
      await tp.evaluate(() => HOST.cur.peek('(APP.playing = true, 0)')); await run(2000);
      await tp.evaluate(() => { HOST.takes.menu(true); window.__fp.onFrame = null; });
      await run(600);
      const st = await S();
      const R = st.rec;
      // (two pairs at least: its start and the resume; more only where this page's clocks parted by over 0.15 s meanwhile)
      // (and a dozen at most: a pair at most every second of the take unless the clocks part by half a second)
      if (!R || R.phase !== 'ask' || R.why !== 'menu' || R.samples < 100 || R.pairs.length < 2 || R.pairs.length > 12 || !(R.pairs[1][1] > 0) || !(R.t1 > R.t0 + 4) || R.pairs.some((x, i) => i && !(x[0] > R.pairs[i - 1][0]))) out.push('stopped: ' + JSON.stringify(R));
      else if (R.samples / (R.t1 - R.t0) > 30.5 || R.samples / (R.t1 - R.t0) < 10) out.push(`${R.samples} samples over ${(R.t1 - R.t0).toFixed(2)} s: not at most 30 a second (and 10 at least, as this page's frames come)`);
      if (st.mirror.on || st.mirror.shown || (st.set && st.set.n) || (st.set && st.set.visible)) out.push('the mirror left after the take stopped: ' + JSON.stringify({ mirror: st.mirror, set: st.set }));
      await tp.evaluate(() => HOST.takes.menu(false));
      await tp.evaluate(() => { HOST.takes.keep(); });
      await run(40000, '!HOST.takes.state().rec || !!HOST.takes.state().rec.err');
      const k = await S();
      if (k.rec) { out.push('not kept: ' + JSON.stringify(k.rec)); bad(out); return; }
      await run(10000, 'HOST.takes.state().list.takes.length > 0');
      const L = (await S()).list, dirs = fs.readdirSync(SC), copy = L.name, at = path.join(SC, copy || '-');
      T = L.takes[0];
      const list = JSON.parse(fs.readFileSync(path.join(at, 'recordings', 'takes.json'), 'utf8')), lf = list.takes[0] && list.takes[0].file;
      if (!copy || !dirs.includes(copy) || !T || T.n !== 1 || !/^sounds\/take-1-[a-z0-9]+\.mp3$/.test(T.voice) || !/^recordings\/take-1-[a-z0-9]+\.json$/.test(lf || '')) out.push('the list: ' + JSON.stringify(L) + ' folders ' + JSON.stringify(dirs) + ' file ' + lf);
      else {
        const doc = JSON.parse(fs.readFileSync(path.join(at, lf), 'utf8'));
        const mp3 = fs.readFileSync(path.join(at, T.voice));
        if (doc.kind !== 'take' || doc.key !== 'hello' || doc.pairs.length !== R.pairs.length || doc.s.length !== R.samples || doc.s[0].length !== 4 || doc.s[0][1].length !== 7 || !Array.isArray(doc.s[0][3])) out.push('the take file: ' + JSON.stringify(Object.assign({}, doc, { s: doc.s.length })));
        if (list.takes.length !== 1 || list.next !== 2) out.push('takes.json: ' + JSON.stringify(list));
        if (mp3.length < 2000 || !(mp3.slice(0, 3).toString() === 'ID3' || (mp3[0] === 0xff && (mp3[1] & 0xe0) === 0xe0))) out.push(`the voice is no MP3 (${mp3.length} bytes)`);
        const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(at, T.voice)], { encoding: 'utf8' });
        const dur = +pr.stdout;
        if (pr.status === 0 && !(dur > (R.t1 - R.t0) - 1.5)) out.push(`the voice lasts ${dur} s, the take ${(R.t1 - R.t0).toFixed(2)} s`);
        said.push(`kept ${copy}: ${doc.s.length} samples over ${(R.t1 - R.t0).toFixed(2)} s, pairs ${JSON.stringify(doc.pairs)}, voice ${mp3.length} bytes${pr.status === 0 ? ', ' + dur.toFixed(2) + ' s' : ''}`);
        ready = !out.length;
      }
      bad(out);
    });
    await step('takes: played from 1.5 m away: the figure within 2 cm of the recorded head, the voice within 0.15 s of the take\'s clock (the narration quiet: recorded off), paused with the story, planted again at a seek; nothing drawn or heard in explore mode', async () => {
      const out = [];
      if (!ready) { bad(['nothing kept to play (the step before failed)']); return; }
      const seat = await tp.evaluate(() => [window.__xrSeat.x, 1.6, window.__xrSeat.z]);
      // (the viewer steps 1.5 m off; Narration on, sound unlocked)
      await tp.evaluate(src => { const S0 = window.__xrSeat; (new Function('return ' + src)())([S0.x - 1.2, S0.z + 0.9, S0.deg]); }, XR_SEAT.toString());
      await tp.mouse.click(5, 5);
      await tp.evaluate(() => { if (HOST.audio.unlock) HOST.audio.unlock(); HOST.xr.setVoice(true); });
      await tp.evaluate(t => { HOST.cur.peek('APP.seek(' + t + ')'); HOST.cur.peek('(APP.playing = true, 0)'); }, T.t0 + 0.5);
      await run(15000, 'HOST.takes.state().figs.some(f => f.shown) && HOST.takes.state().vox.some(v => v.want && v.el > 0)');
      // (the voice against the take's clock, read ten times over 2.5 s)
      const dr = [];
      for (let i = 0; i < 10; i++) { await run(250); const v = (await S()).vox[0]; dr.push(v && v.off != null ? v.off : null); }
      const p = await tp.evaluate(() => { const s = HOST.takes.state(), t = HOST.cur.peek('APP.t'), c = HOST.audio.fx(), Lr = c && c.listener, h = HOST.takes.live().head;
        return { s, P: HOST.takes.poseAt(s.act[0], t), lsn: Lr && Lr.positionX ? [Lr.positionX.value, Lr.positionY.value, Lr.positionZ.value] : null, head: h.slice(0, 3) }; });
      const F = p.s.figs.find(f => f.n === T.n), w = want(p.P, p.s.frame);
      if (!F || !F.shown || !near(F.head, w, 0.02)) out.push(`the figure ${JSON.stringify(F)} not within 2 cm of the take's head ${JSON.stringify(w)}`);
      if (F && !near(F.head, seat, 0.02)) out.push(`the figure's head ${JSON.stringify(F.head)} is not where the recorder's was ${JSON.stringify(seat)}`);
      // (d: the nearest of its head and hands, so up to 1.5 m)
      if (F && (F.hidden || F.power !== 1 || F.d > 1.55 || F.d < 1.0 || Math.abs(Math.hypot(F.head[0] - seat[0] + 1.2, F.head[2] - seat[2] - 0.9) - 1.5) > 0.05)) out.push(`seen from 1.5 m it is ${JSON.stringify(F)}`);
      // (as drawn: the figure's visor from its solved bones, near the take's head; and the listener kept at the viewer's head)
      const vz = await tp.evaluate(n => HOST.takes.visor(n), T.n), vd = vz && w ? Math.hypot(vz[0] - w[0], vz[1] - w[1], vz[2] - w[2]) : 9;
      if (!(vd <= 0.12)) out.push(`the drawn figure's visor ${JSON.stringify(vz)} is ${vd.toFixed(3)} m from the take's head ${JSON.stringify(w)}`);
      if (!p.s.listener || !near(p.lsn, p.head, 0.01)) out.push(`the listener ${JSON.stringify(p.lsn)} not kept at the viewer's head ${JSON.stringify(p.head)} while the voice plays (${p.s.listener})`);
      if (!p.s.pose.worker) out.push('the poses were not parsed by the worker: ' + JSON.stringify(p.s.pose));
      said.push(`the drawn visor ${vd.toFixed(3)} m from the take's head`);
      const worst = Math.max(...dr.map(d => (d == null ? 9 : Math.abs(d))));
      if (worst > 0.15) out.push(`the voice off the take's clock by up to ${worst} s: ${JSON.stringify(dr)}`);
      if (!p.s.hush) out.push('the narration not quieted by a take recorded with it off: ' + JSON.stringify({ hush: p.s.hush, narr: p.s.list.takes[0].narr }));
      said.push(`played: head ${JSON.stringify(F && F.head)} (the seat ${JSON.stringify(seat)}), the voice off its clock by ${JSON.stringify(dr)} s`);
      // (paused with the story: the figure still, the voice paused)
      await tp.evaluate(() => HOST.cur.peek('(APP.playing = false, 0)')); await run(400);
      const a = await S(); await run(700); const b = await S();
      const fa = a.figs.find(f => f.n === T.n), fb = b.figs.find(f => f.n === T.n);
      if (!fb || !fb.shown || !near(fa && fa.head, fb.head, 0.001)) out.push('paused, the figure moved or went: ' + JSON.stringify([fa, fb]));
      if (!b.vox[0] || !b.vox[0].paused) out.push('paused, the voice plays on: ' + JSON.stringify(b.vox));
      // (a seek: planted again at the new moment, the voice there too)
      await tp.evaluate(t => { HOST.cur.peek('APP.seek(' + t + ')'); HOST.cur.peek('(APP.playing = true, 0)'); }, T.t0 + 2);
      await run(900);
      const q = await tp.evaluate(() => { const s = HOST.takes.state(), t = HOST.cur.peek('APP.t'); return { s, P: HOST.takes.poseAt(s.act[0], t), t }; });
      const G = q.s.figs.find(f => f.n === T.n), w2 = want(q.P, q.s.frame), v2 = q.s.vox[0];
      if (!G || !G.shown || !near(G.head, w2, 0.02)) out.push(`after a seek the figure ${JSON.stringify(G)} is not at the take's head ${JSON.stringify(w2)}`);
      if (!v2 || v2.paused || !(Math.abs(v2.off) <= 0.15)) out.push('after a seek the voice: ' + JSON.stringify(v2));
      // (explore mode: nothing drawn, nothing heard)
      await tp.evaluate(() => HOST.cur.peek('APP.enterExplore()')); await run(800);
      const e = await S();
      if (e.act.length || e.show || e.hear || e.figs.some(f => f.shown) || (e.set && (e.set.n || e.set.visible)) || e.vox.some(v => !v.paused)) out.push('explore mode: ' + JSON.stringify({ act: e.act, show: e.show, hear: e.hear, figs: e.figs, set: e.set, vox: e.vox }));
      bad(out);
    });
    await step('takes: tools/takes/make.mjs\'s copy (a poses-only take, one with a tone) read from the relay and drawn where its poses say', async () => {
      const out = [];
      if (!RL || !ff) { bad(['no relay or no ffmpeg']); return; }
      const mk = await import('../takes/make.mjs'), w = mk.writeCopy(SC, { key: 'hello', name: 'hello-takes', voice: true });
      await tp.evaluate(() => { HOST.arrange.open('hello', 'hello-takes', false); });
      await run(20000, "HOST.takes.state().list.name === 'hello-takes' && HOST.takes.state().list.takes.length === 2");
      await tp.evaluate(() => { HOST.cur.peek('APP.enterStory(5)'); HOST.cur.peek('(APP.playing = true, 0)'); });
      await run(15000, 'HOST.takes.state().figs.filter(f => f.shown).length >= 2');
      const s = await S(), t = await tp.evaluate(() => HOST.cur.peek('APP.t'));
      if (s.list.takes.length !== 2 || s.list.takes[0].n !== 2 || !s.list.takes[0].voice) out.push('the list: ' + JSON.stringify(s.list) + ' wrote ' + JSON.stringify(w));
      for (const n of [1, 2]) {
        const F = s.figs.find(f => f.n === n), P = await tp.evaluate(([n, t]) => HOST.takes.poseAt(n, t), [n, t]), wh = want(P, s.frame);
        if (!F || !F.shown || !near(F.head, wh, 0.03)) out.push(`take ${n}: the figure ${JSON.stringify(F)} not at ${JSON.stringify(wh)} (mode ${s.show})`);
      }
      // (take 2 was recorded with the narration on: its voice plays and the narration stays)
      await run(6000, 'HOST.takes.state().vox.some(v => v.n === 2 && v.want && !v.paused)');
      const h = await S(), v2 = h.vox.find(v => v.n === 2);
      if (!v2 || !v2.want || v2.paused || h.hush) out.push('a take recorded with the narration on: ' + JSON.stringify({ vox: h.vox, hush: h.hush }));
      // (the menu's rows: take 2 switched off on this device leaves play and comes back; take 1 deleted at the second press)
      const press = id => tp.evaluate(id => { const c = HOST.takes.rows(true).flatMap(r => r.b || []).find(c => c.id === id); if (!c || !c.fn) return false; c.fn(); return true; }, id);
      if (!await press('on2')) out.push('no on/off row for take 2');
      await run(600);
      const off = await S();
      if (off.act.includes(2) || !off.list.takes.some(x => x.n === 2 && !x.on)) out.push('take 2 switched off still plays: ' + JSON.stringify({ act: off.act, list: off.list.takes }));
      await press('on2'); await run(600);
      if (!(await S()).act.includes(2)) out.push('take 2 switched on again does not play');
      await press('del1'); await run(200);
      if ((await S()).list.takes.length !== 2) out.push('Delete at its first press deleted');
      await press('del1');
      await run(10000, 'HOST.takes.state().list.takes.length === 1');
      const dl = (await S()).list, lj = JSON.parse(fs.readFileSync(path.join(SC, 'hello-takes', 'recordings', 'takes.json'), 'utf8'));
      if (dl.takes.length !== 1 || dl.takes[0].n !== 2 || lj.takes.length !== 1 || lj.next !== 3) out.push('Delete: ' + JSON.stringify({ list: dl, file: lj }));
      // (take 2's poses parsed on the main thread (where no worker starts) as the worker parses them)
      const k2 = JSON.parse(fs.readFileSync(path.join(SC, 'hello-takes', 'recordings', 'take-2.json'), 'utf8')).s.length;
      const pw = await tp.evaluate(async () => { const b = await HOST.arrange.blob('hello-takes', 'recordings/take-2.json'); return [await HOST.takes.parseTest(b, true), await HOST.takes.parseTest(b, false)]; });
      if (pw[0].err || pw[0].k !== k2 || pw[0].pairs !== 1 || JSON.stringify(pw[0]) !== JSON.stringify(pw[1])) out.push(`the poses parsed here ${JSON.stringify(pw[0])}, by the worker ${JSON.stringify(pw[1])}, ${k2} samples in the file`);
      bad(out);
    });
    await step('takes: a recording stops at a seek, in explore mode, when the story\'s frame moves (the rig moved) and with the headset put down, not at a nudge of 2 cm and a degree; without the voice when the microphone never answers; five takes given at once play four, each drawn; the listener at the origin after the session', async () => {
      const out = [];
      if (!ready) { bad(['nothing kept (the first step failed)']); return; }
      const closed = () => tp.evaluate(async () => { for (let i = 0; i < 10; i++) { if (HOST.collab.panelOpen) HOST.collab.panelOpen(false); HOST.takes.menu(false); await window.__rt(null, 40); } });
      // (each act and its undoing run in the story's scope; hidden's on the pretend session, nudge's must not stop it)
      const SV = v => `(window.__fp.session.visibilityState = '${v}', 0)`;
      for (const [why, act, back] of [['seek', 'APP.seek(APP.t + 2)', ''], ['explore', 'APP.enterExplore()', ''], ['moved', '(GL.rig.position.x += 0.3, GL.rig.updateMatrixWorld(), 0)', '(GL.rig.position.x -= 0.3, GL.rig.updateMatrixWorld(), 0)'],
        ['hidden', SV('hidden'), SV('visible')], ['nudge', '(GL.rig.position.x += 0.02, GL.rig.rotation.y += Math.PI / 180, GL.rig.updateMatrixWorld(), 0)', '(GL.rig.position.x -= 0.02, GL.rig.rotation.y -= Math.PI / 180, GL.rig.updateMatrixWorld(), 0)']]) {
        await tp.evaluate(() => { HOST.cur.peek('APP.enterStory(3)'); HOST.cur.peek('(APP.playing = true, 0)'); });
        await closed(); await run(400);
        if (!await tp.evaluate(() => HOST.takes.record({ voice: false }))) { out.push(why + ': Record a take refused: ' + JSON.stringify((await S()).rec)); continue; }
        await run(8000, "HOST.takes.state().rec && HOST.takes.state().rec.phase === 'rec'");
        await run(8000, 'HOST.takes.state().rec && HOST.takes.state().rec.samples >= 60');   // (enough kept after the last 0.5 s is cut)
        await tp.evaluate(e => HOST.cur.peek(e), act);
        await run(1500, "!HOST.takes.state().rec || HOST.takes.state().rec.phase !== 'rec'");
        const R = (await S()).rec;
        if (why === 'nudge') {   // (under 5 cm and 2 degrees: recording still; then stopped by the menu)
          if (!R || R.phase !== 'rec') out.push(`a nudge of 2 cm and a degree stopped the recording: ${JSON.stringify(R)}`);
          await tp.evaluate(() => HOST.takes.menu(true)); await run(300); await tp.evaluate(() => HOST.takes.menu(false));
        } else if (!R || R.phase !== 'ask' || R.why !== why) out.push(`${why}: the recording ${JSON.stringify(R)}`);
        await tp.evaluate(() => HOST.takes.drop());
        if (back) await tp.evaluate(e => HOST.cur.peek(e), back);
      }
      // (a microphone that never answers: after 5 s the take begins without the voice)
      await tp.evaluate(() => { HOST.cur.peek('APP.enterStory(3)'); HOST.cur.peek('(APP.playing = true, 0)'); window.__gum = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = () => new Promise(() => {}); });
      await closed(); await run(400);
      const m0 = Date.now();
      if (!await tp.evaluate(() => HOST.takes.record({ voice: true }))) out.push('no answer: Record a take refused: ' + JSON.stringify((await S()).rec));
      else {
        await run(9000, "HOST.takes.state().rec && HOST.takes.state().rec.phase === 'rec'");
        const R = (await S()).rec, waited = (Date.now() - m0) / 1000;
        if (!R || R.phase !== 'rec' || R.voice || R.micErr !== 'the microphone did not answer' || waited < 4.5) out.push(`a microphone that never answers: after ${waited.toFixed(1)} s ${JSON.stringify(R)}`);
        await tp.evaluate(() => HOST.takes.menu(true)); await run(300); await tp.evaluate(() => { HOST.takes.menu(false); HOST.takes.drop(); });
      }
      await tp.evaluate(() => { navigator.mediaDevices.getUserMedia = window.__gum; });
      await tp.evaluate(() => { HOST.cur.peek('APP.enterStory(5)'); HOST.cur.peek('(APP.playing = true, 0)'); });
      await closed();
      const mk = await import('../takes/make.mjs'), doc = mk.takeDoc({ key: 'hello', t0: 0, len: 20 });
      const g = await tp.evaluate(d => HOST.takes.inject(d, HOST.cur.peek('APP.t'), { count: 5 }), doc);
      await run(8000, 'HOST.takes.state().figs.filter(f => f.shown).length >= 4');
      const s = await S();
      if (!g || g.ns.length !== 5 || s.act.length !== 4 || s.figs.filter(f => f.shown).length !== 4 || !s.set || s.set.n !== 4) out.push('five at once: ' + JSON.stringify({ g, act: s.act, figs: s.figs, set: s.set }));
      await tp.evaluate(() => HOST.takes.inject(null));
      said.push(`five given, ${s.act.length} played (${JSON.stringify(s.act)}), the set drew ${s.set && s.set.n}`);
      // (the session's end: the listener the voices kept at the head back at the origin)
      const l0 = (await S()).listener;
      await tp.evaluate(() => window.__fp.session.end());
      await run(3000, '!HOST.session'); await run(600);
      const e = await tp.evaluate(() => { const c = HOST.audio.fx(), Lr = c && c.listener; return { session: !!HOST.session, set: HOST.takes.state().listener, at: Lr && Lr.positionX ? [Lr.positionX.value, Lr.positionY.value, Lr.positionZ.value] : null }; });
      if (e.session || e.set || (e.at && !near(e.at, [0, 0, 0], 0.001))) out.push(`after the session's end (the listener kept before: ${l0}): ${JSON.stringify(e)}`);
      bad(out);
    });
  } finally {
    for (const s of said) console.log('  takes: ' + s);
    await tb.close();
    if (RL && RL.proc.exitCode === null) RL.proc.kill();
    try { fs.rmSync(SC, { recursive: true, force: true }); } catch (e) { /* left in the temporary folder */ }
  }
});
block('developer mode', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 } });
  const dp = await ctx.newPage();
  dp.on('pageerror', e => errors.push('developer mode: ' + (e.stack || e.message)));
  dp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('developer mode: ' + m.text()); });
  const open = async (hash, key) => {
    await dp.goto('about:blank');
    await dp.goto(base + 'index.html' + (hash || ''));
    // (v219: the start page starts no story: there the Stories screen with the list read)
    await dp.waitForFunction(k => typeof HOST !== 'undefined' && HOST.dev && (k ? HOST.cur && HOST.curKey === k && HOST.cur.collab.scene() : HOST.picking && HOST.list.length > 0), key || '', { timeout: 60000 });
  };
  // the card as it shows: open, its title, date, the headings and items under each, the note
  const card = () => dp.evaluate(() => {
    const c = document.getElementById('devCard'), lists = {};
    for (const h of c.querySelectorAll('#devBody h3')) lists[h.className] = [...h.nextElementSibling.querySelectorAll('li')].map(li => li.textContent);
    return { open: !c.hidden && getComputedStyle(c).display !== 'none', title: document.getElementById('devTitle').textContent, date: document.getElementById('devDate').textContent,
      lists, msg: (c.querySelector('#devBody .msg') || {}).textContent || '', picking: HOST.picking, key: HOST.curKey, on: HOST.dev.on(),
      got: getComputedStyle(document.getElementById('devGot')).display !== 'none', later: getComputedStyle(document.getElementById('devLater')).display !== 'none', focus: (document.activeElement || {}).id || '' };
  });
  const cardOpen = ms => dp.waitForFunction(() => !document.getElementById('devCard').hidden && !HOST.dev.busy(), null, { timeout: ms || 30000 }).then(() => true, () => false);
  const ls = k => dp.evaluate(k => localStorage.getItem(k), k);
  let file = null;
  // a stand-in for whatsnew.json (or a status: the file not there)
  const serve = async (o, ms) => { await dp.unroute('**/whatsnew.json*'); if (o) await dp.route('**/whatsnew.json*', async r => { if (ms) await new Promise(x => setTimeout(x, ms)); await (typeof o === 'number' ? r.fulfill({ status: o, body: 'no' }) : r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) })); }); };
  await step('developer mode: off by default, nothing shown; the switch and What is new at the Stories screen\'s foot', async () => {
    await open('');
    file = await dp.evaluate(() => fetch('whatsnew.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()));
    if (!file || !/^networks-v\d+$/.test(file.version) || !['new', 'test', 'untested'].every(k => Array.isArray(file[k]) && file[k].length)) errors.push('developer mode: whatsnew.json is not a release\'s lists: ' + JSON.stringify(file));
    await dp.waitForTimeout(2500);
    const c = await card(), b = await dp.evaluate(() => ['btnDev', 'btnNews'].map(id => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none' ? e.textContent + '/' + (e.getAttribute('aria-pressed') || '') : ''; }));
    if (c.on || c.open || await ls('devMode') !== null || !c.picking) errors.push('developer mode: not off by default with nothing shown on the Stories screen: ' + JSON.stringify(c));
    if (b.join() !== 'Developer mode: off/false,What is new/') errors.push('developer mode: the Stories screen\'s foot has ' + JSON.stringify(b));
  });
  await step('developer mode: #dev=on shows the card over the Stories screen with the file\'s lists; Got it keeps it away for that version; another version shows it again; Later and Escape until the next load', async () => {
    const short = v => v.replace(/^networks-/, '');
    await open('#dev=on');
    const shown = await cardOpen(), c1 = await card();
    if (!shown || !c1.on || !c1.picking || c1.title !== 'What is new in ' + short(file.version) || c1.date !== file.date || JSON.stringify(c1.lists) !== JSON.stringify({ new: file.new, test: file.test, untested: file.untested }) || await ls('devMode') !== 'on')
      errors.push('developer mode: #dev=on did not show the file\'s card over the Stories screen: ' + JSON.stringify(c1));
    await dp.click('#devGot');
    const c2 = await card();
    if (c2.open || await ls('devSeen') !== file.version) errors.push('developer mode: Got it did not close the card and keep its version: ' + JSON.stringify([c2.open, await ls('devSeen')]));
    await dp.reload(); await dp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.dev && HOST.picking && HOST.list.length > 0, null, { timeout: 60000 });
    await dp.waitForTimeout(2500);
    if ((await card()).open) errors.push('developer mode: the card came again after Got it for the same version');
    // another release's file: shown again (no Untested heading when its list is empty)
    await serve({ version: 'networks-v999', date: '1 January 2027', new: ['A new thing.'], test: ['Test the new thing.', 'And this.'], untested: [] });
    await dp.reload();
    const again = await cardOpen(60000), c3 = await card();
    if (!again || c3.title !== 'What is new in v999' || JSON.stringify(c3.lists) !== JSON.stringify({ new: ['A new thing.'], test: ['Test the new thing.', 'And this.'] })) errors.push('developer mode: another version\'s file did not show again: ' + JSON.stringify(c3));
    await dp.click('#devLater');
    const c4 = await card();
    if (c4.open || await ls('devSeen') !== file.version) errors.push('developer mode: Later did not close the card, or it kept the new version: ' + JSON.stringify([c4.open, await ls('devSeen')]));
    await dp.reload();
    const back = await cardOpen(60000);
    await dp.keyboard.press('Escape');
    const c5 = await card();
    if (!back || c5.open || !c5.picking) errors.push('developer mode: after Later the next load did not show it again, or Escape did not close it (leaving the Stories screen): ' + JSON.stringify([back, c5]));
  });
  await step('developer mode: a link into a story shows the card over the story; What is new by hand; a file that cannot be fetched said in one line; #dev=off', async () => {
    await open('#airports', 'airports');
    const shown = await cardOpen(), c1 = await card();
    if (!shown || c1.picking || c1.key !== 'airports' || c1.title !== 'What is new in v999') errors.push('developer mode: a link into a story did not show the card over it: ' + JSON.stringify(c1));
    await dp.click('#devGot');
    // by hand (seen already): beside the switch on the Stories screen
    await dp.evaluate(() => HOST.openPicker());
    await dp.click('#btnNews');
    const hand = await cardOpen(), c2 = await card();
    if (!hand || c2.title !== 'What is new in v999') errors.push('developer mode: What is new did not open it by hand: ' + JSON.stringify(c2));
    await dp.click('#devLater');
    // the file not there: one line
    await serve(404);
    await dp.evaluate(() => localStorage.removeItem('devSeen'));
    await dp.reload();
    const bad = await cardOpen(60000);
    // (the card focuses its button 300 ms after it opens, after the Stories screen's own focus: given up to 3 s on a slow machine)
    await dp.waitForFunction(() => (document.activeElement || {}).id === 'devLater', null, { timeout: 3000 }).catch(() => {});
    const c3 = await card();
    if (!bad || c3.msg !== 'Could not fetch what is new (whatsnew.json): the server answered 404.' || Object.keys(c3.lists).length || c3.title !== 'What is new') errors.push('developer mode: a file that cannot be fetched: ' + JSON.stringify(c3));
    if (c3.got || !c3.later || c3.focus !== 'devLater') errors.push('developer mode: a file that cannot be fetched: not Later alone (focused): ' + JSON.stringify([c3.got, c3.later, c3.focus]));
    await dp.click('#devLater');
    // while the file is fetched (a slow server): Later alone, then Got it once it has come
    await serve({ version: 'networks-v999', date: '1 January 2027', new: ['A new thing.'], test: ['Test it.'], untested: [] }, 1500);
    await dp.evaluate(() => HOST.dev.card(true, 'hand'));
    const f1 = await card(), came = await cardOpen(10000), f2 = await card();
    if (!f1.open || f1.msg !== 'Fetching what is new...' || f1.got || !f1.later || !came || !f2.got || !f2.later || f2.title !== 'What is new in v999')
      errors.push('developer mode: while the file is fetched, Later alone, then Got it: ' + JSON.stringify([f1, f2].map(c => [c.open, c.msg, c.got, c.later, c.title])));
    await dp.click('#devLater');
    await serve(null);
    // the switch at the Stories screen's foot, and #dev=off
    await dp.click('#btnDev');
    const off = await dp.evaluate(() => [HOST.dev.on(), localStorage.getItem('devMode'), document.getElementById('btnDev').textContent]);
    await dp.click('#btnDev');
    await open('#dev=off');
    await dp.waitForTimeout(2000);
    const c4 = await card();
    if (off.join() !== 'false,off,Developer mode: off' || c4.on || c4.open || await ls('devMode') !== 'off') errors.push('developer mode: the switch or #dev=off: ' + JSON.stringify([off, c4]));
  });
  await step('developer mode: More has Developer mode and What is new where it shows', async () => {
    await dp.setViewportSize({ width: 600, height: 760 });
    await open('#airports&t=10', 'airports');
    await dp.waitForTimeout(500);
    if (!await dp.evaluate(() => getComputedStyle(document.getElementById('fcMore')).display !== 'none')) { errors.push('developer mode: no More at 600 px'); return; }
    await dp.click('#fcMore');
    const m = await dp.evaluate(() => [...document.querySelectorAll('#fcMenu button')].map(b => b.textContent + '/' + (b.getAttribute('aria-pressed') || '')));
    if (!m.includes('Developer mode: off/false') || !m.includes('What is new/')) errors.push('developer mode: More holds ' + m.join(', '));
    await dp.click('#fcMenu button[data-dev="on"]');
    const on = await dp.evaluate(() => HOST.dev.on());
    await dp.click('#fcMore');
    await dp.click('#fcMenu button[data-news]');
    const shown = await cardOpen(), c = await card();
    if (!on || !shown || c.picking) errors.push('developer mode: More\'s items did not turn it on or open the card over the story: ' + JSON.stringify([on, c]));
    await dp.click('#devLater');
    await dp.setViewportSize({ width: 1280, height: 760 });
  });
  // (8 December 2026; the owner: "add a link to it on the start page in developer mode") the architecture page: a plain link
  // (#devArch) at the Stories screen's foot and a copy in More, only while developer mode is on, architecture.html beside the
  // app in a new tab; the bench (HOST.benchSoon here) opens nothing, as HOST.link would not
  await step('developer mode: the architecture page\'s link at the Stories screen\'s foot and in More: hidden when off, shown when on, architecture.html beside the app in a new tab; the bench holds it (a click, a middle click, Ctrl or Cmd); the page answers 200', async () => {
    const bad = [], J = x => JSON.stringify(x), want = new URL('architecture.html', base).href;
    const look = sel => dp.evaluate(sel => { const a = document.querySelector(sel); return a ? { shown: !a.hidden && getComputedStyle(a).display !== 'none' && a.getBoundingClientRect().width > 0, href: a.href, target: a.target, rel: a.rel, label: a.textContent, title: a.title } : null; }, sel);
    const fine = f => !!f && f.shown && f.href === want && f.target === '_blank' && /\bnoopener\b/.test(f.rel) && f.label === 'Architecture' && /architecture page/.test(f.title) && /new tab/.test(f.title);
    // (a click on it: the address of the tab it opened, or '' when none came)
    const opens = async (sel, how) => { const [tab] = await Promise.all([ctx.waitForEvent('page', { timeout: 15000 }).catch(() => null), dp.click(sel, how)]); if (!tab) return ''; await tab.waitForLoadState('domcontentloaded').catch(() => {}); const u = tab.url(); await tab.close(); return u; };
    // the start page with developer mode off (switched on by hand below, so what is new does not come over the foot)
    await open('#dev=off');
    const f0 = await look('#devArch');
    if (!f0 || f0.shown) bad.push('with developer mode off, the foot\'s link: ' + J(f0));
    await dp.click('#btnDev');
    const f1 = await look('#devArch');
    if (!fine(f1)) bad.push('with developer mode switched on, the foot\'s link: ' + J(f1) + ' (want ' + want + ')');
    const u1 = await opens('#devArch');
    if (u1 !== want || !(await dp.evaluate(() => HOST.picking))) bad.push('the foot\'s link opened ' + J(u1) + ', this page on the Stories screen: ' + await dp.evaluate(() => HOST.picking));
    // (a middle click comes as auxclick, not click: it opens the page too while nothing holds it)
    const u1m = await opens('#devArch', { button: 'middle' });
    if (u1m !== want) bad.push('a middle click on the foot\'s link opened ' + J(u1m));
    // the bench (about to come on): the click opens nothing and says so, as HOST.link does
    const n0 = ctx.pages().length;
    await dp.evaluate(() => { window.__bs = HOST.benchSoon; HOST.benchSoon = true; });
    await dp.click('#devArch');
    await dp.waitForTimeout(1200);
    const held = { pages: ctx.pages().length - n0, say: await dp.evaluate(() => document.getElementById('xrmsg').textContent), url: dp.url() };
    // (and a middle click (auxclick) and a Ctrl or Cmd click (a click): each held and said again, the line cleared first)
    for (const how of [{ button: 'middle' }, { modifiers: ['ControlOrMeta'] }]) {
      await dp.evaluate(() => { document.getElementById('xrmsg').textContent = ''; });
      await dp.click('#devArch', how);
      await dp.waitForTimeout(1200);
      held[how.button || 'ctrl'] = { pages: ctx.pages().length - n0, said: (await dp.evaluate(() => document.getElementById('xrmsg').textContent)) === 'Links open nothing on the headset bench or in the performance run.' };
    }
    await dp.evaluate(() => { HOST.benchSoon = window.__bs; delete window.__bs; });
    if (held.pages || held.say !== 'Links open nothing on the headset bench or in the performance run.' || /architecture/.test(held.url)) bad.push('on the bench the link was not held: ' + J(held));
    if (held.middle.pages || !held.middle.said || held.ctrl.pages || !held.ctrl.said || /architecture/.test(dp.url())) bad.push('on the bench a middle or Ctrl click was not held: ' + J(held));
    // (the developer logbook beside it, v336: the test place's logbook.html, shown only while developer mode is on, held on
    // the bench; never clicked open here, as it is another site)
    const l1 = await look('#devLog');
    if (!l1 || !l1.shown || l1.href !== 'https://stories.lab.lbi-netmed.com/logbook.html' || l1.target !== '_blank' || !/\bnoopener\b/.test(l1.rel) || l1.label !== 'Logbook' || !/logbook/.test(l1.title)) bad.push('with developer mode on, the foot\'s logbook link: ' + J(l1));
    await dp.evaluate(() => { window.__bs = HOST.benchSoon; HOST.benchSoon = true; document.getElementById('xrmsg').textContent = ''; });
    const nl = ctx.pages().length;
    await dp.click('#devLog');
    await dp.waitForTimeout(1200);
    const lh = { pages: ctx.pages().length - nl, said: (await dp.evaluate(() => document.getElementById('xrmsg').textContent)) === 'Links open nothing on the headset bench or in the performance run.', url: dp.url() };
    await dp.evaluate(() => { HOST.benchSoon = window.__bs; delete window.__bs; });
    if (lh.pages || !lh.said || /logbook/.test(lh.url)) bad.push('on the bench the logbook link was not held: ' + J(lh));
    await dp.click('#btnDev');
    const f2 = await look('#devArch');
    if (!f2 || f2.shown) bad.push('with developer mode switched off again, the foot\'s link: ' + J(f2));
    const l2 = await look('#devLog');
    if (!l2 || l2.shown) bad.push('with developer mode switched off again, the foot\'s logbook link: ' + J(l2));
    // the page itself, served beside the app
    const code = await dp.evaluate(u => fetch(u, { cache: 'no-store' }).then(r => r.status, () => 0), want);
    if (code !== 200) bad.push('architecture.html answered ' + code);
    // More (a narrow top bar on the Stories screen): no link while it is off; on, the link after What is new, a new tab
    await dp.setViewportSize({ width: 600, height: 760 });
    await dp.waitForTimeout(400);
    if (!await dp.evaluate(() => getComputedStyle(document.getElementById('fcMore')).display !== 'none')) bad.push('no More on the Stories screen at 600 px');
    else {
      await dp.click('#fcMore');
      const m0 = await dp.evaluate(() => document.querySelectorAll('#fcMenu a').length);
      if (m0) bad.push('with developer mode off, More has ' + m0 + ' link(s)');
      await dp.click('#fcMenu button[data-dev="on"]');
      if (!(await look('#devArch') || {}).shown) bad.push('switched on in More, the foot\'s link did not show');
      await dp.click('#fcMore');
      const m1 = await dp.evaluate(() => [...document.querySelectorAll('#fcMenu > *')].map(x => x.tagName + ':' + x.textContent));
      const f3 = await look('#fcMenu a[data-arch]');
      if (!fine(f3) || m1[m1.length - 1] !== 'A:Logbook' || m1[m1.length - 2] !== 'A:Architecture' || m1[m1.length - 3] !== 'BUTTON:What is new') bad.push('with developer mode on, More: ' + J([m1, f3]));
      const fl = await look('#fcMenu a[data-log]');
      if (!fl || !fl.shown || fl.href !== 'https://stories.lab.lbi-netmed.com/logbook.html' || fl.target !== '_blank' || !/\bnoopener\b/.test(fl.rel)) bad.push('with developer mode on, More\'s logbook link: ' + J(fl));
      // (on the bench a middle click on More's link opens nothing either, and More closes)
      const n1 = ctx.pages().length;
      await dp.evaluate(() => { window.__bs = HOST.benchSoon; HOST.benchSoon = true; document.getElementById('xrmsg').textContent = ''; });
      await dp.click('#fcMenu a[data-arch]', { button: 'middle' });
      await dp.waitForTimeout(1200);
      const mid = { pages: ctx.pages().length - n1, said: (await dp.evaluate(() => document.getElementById('xrmsg').textContent)) === 'Links open nothing on the headset bench or in the performance run.', closed: await dp.evaluate(() => document.getElementById('fcMenu').hidden) };
      await dp.evaluate(() => { HOST.benchSoon = window.__bs; delete window.__bs; });
      if (mid.pages || !mid.said || !mid.closed) bad.push('on the bench a middle click on More\'s link: ' + J(mid));
      await dp.click('#fcMore');
      const u3 = await opens('#fcMenu a[data-arch]');
      const closed = await dp.evaluate(() => document.getElementById('fcMenu').hidden);
      if (u3 !== want || !closed) bad.push('More\'s link opened ' + J(u3) + ', More closed after: ' + closed);
    }
    await dp.setViewportSize({ width: 1280, height: 760 });
    if (bad.length) errors.push('developer mode: the architecture page\'s link: ' + bad.join('; '));
  });
  // a pretend headset session (as the headset settings' steps make one: the story's frame loop stopped, its frames and
  // the shell's driven here), with the welcome on and shorter (1.5 s), so what is new comes after it
  const sx = s => dp.evaluate(s => HOST.cur.peek(s), s);
  const xr = async (key, welcome) => {
    await open('#' + key, key);
    await dp.evaluate(w => {
      HOST.collab.autoWelcome(w); HOST.collab.welcomeMs(1500);
      const dc = () => !document.getElementById('devCard').hidden;
      HOST.dev.card(true, 'hand'); window.__devCard = [dc()];   // (open as the session starts: it closes, as Later)
      // (window.__head is in the seat's frame, window.__xrSeat: the steps move and turn it from there; __headW() is where the
      // headset has it, off the origin and turned)
      window.__head = { p: [0, 1.6, 0], q: [0, 0, 0, 1] };
      window.__headW = () => { const S = window.__xrSeat, h = window.__head, p = S.p({ x: h.p[0], y: h.p[1], z: h.p[2] }), q = S.q({ x: h.q[0], y: h.q[1], z: h.q[2], w: h.q[3] }); return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] }; };
      const pose = () => { const h = window.__headW(); return { transform: { position: { x: h.p[0], y: h.p[1], z: h.p[2] }, orientation: { x: h.q[0], y: h.q[1], z: h.q[2], w: h.q[3] } } }; };
      window.__frame = { getViewerPose: pose };
      window.__raf = [];
      HOST.renderer.xr.getReferenceSpace = () => ({});
      HOST.renderer.setAnimationLoop(null);
      window.__s = { visibilityState: 'visible', renderState: {}, environmentBlendMode: 'opaque', enabledFeatures: [], inputSources: [],
        addEventListener() {}, removeEventListener() {}, requestAnimationFrame: cb => window.__raf.push(cb) };
      HOST.session = window.__s;
      window.__devCard.push(dc(), HOST.dev.state().later);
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
    }, !!welcome);
  };
  // frames for up to ms (10 a second), until what is new shows: [ms, welcome shown, what is new shown] each
  const run = ms => dp.evaluate(async ms => {
    const out = [], t0 = performance.now();
    while (performance.now() - t0 < ms) {
      window.__tick(1);
      const w = HOST.collab.welcome(), n = HOST.collab.whatsNew();
      out.push([Math.round(performance.now() - t0), w.shown ? 1 : 0, n.shown ? 1 : 0]);
      if (n.shown) break;
      await new Promise(r => setTimeout(r, 100));
    }
    return out;
  }, ms);
  // (a press as the ray's: the menu's signature cleared after it, so the next frame draws it; v222 looks for other changes
  // at most every 100 ms, so a fetch that lands is waited for that long: later)
  const press = id => dp.evaluate(id => { window.__tick(1); const r = HOST.collab.menuFind(id); if (r && r.fn) { r.fn(); HOST.collab.overlay().panel.sig = ''; } window.__tick(1); return !!(r && r.fn); }, id);
  const later = () => dp.waitForTimeout(120);
  const st = () => dp.evaluate(() => ({ ...HOST.collab.whatsNew(), open: HOST.collab.menu, tab: HOST.collab.overlay().panel.regions.map(r => r.id).filter(i => /^news:/.test(i)), seen: localStorage.getItem('devSeen') }));
  await step('developer mode in a headset: after the welcome the menu opens at what is new; Later closes it (again next session); Got it closes it and not again; off, never', async () => {
    const bad = [];
    await serve(null);
    await dp.evaluate(() => { localStorage.setItem('devMode', 'on'); localStorage.removeItem('devSeen'); });
    // with developer mode on: the welcome first, then (once it has gone) the menu at what is new
    await xr('qubits', true);
    const dc = await dp.evaluate(() => window.__devCard);
    if (dc.join() !== 'true,false,true') bad.push('the page\'s card did not close as the session started (open before, after, Later): ' + JSON.stringify(dc));
    const r1 = await run(15000), s1 = await st();
    const wFirst = r1.findIndex(x => x[1]), wLast = r1.map(x => x[1]).lastIndexOf(1), nAt = r1.findIndex(x => x[2]);
    if (wFirst < 0 || nAt < 0 || nAt <= wLast || r1.some(x => x[1] && x[2])) bad.push('not after the welcome: ' + JSON.stringify(r1.filter((x, i) => !i || x[1] !== r1[i - 1][1] || x[2] !== r1[i - 1][2])));
    if (!(s1.shown && s1.fl === 1 && s1.menu && s1.open && s1.tab.includes('news:got') && s1.tab.includes('news:later'))) bad.push('the menu did not open at what is new (its Got it and Later): ' + JSON.stringify(s1));
    await press('news:later');
    const s2 = await st();
    if (s2.shown || s2.open || s2.fl !== 3 || s2.seen !== null) bad.push('Later did not close it and the menu (nothing kept): ' + JSON.stringify(s2));
    // the next session: again, and Got it
    await xr('qubits', true);
    const r3 = await run(15000), s3 = await st();
    if (!r3.some(x => x[2]) || !s3.shown || s3.fl !== 1) bad.push('after Later it did not show again the next session: ' + JSON.stringify(s3));
    await press('news:got');
    const s4 = await st();
    if (s4.shown || s4.open || s4.fl !== 2 || s4.seen !== file.version) bad.push('Got it did not close it and the menu, keeping its version: ' + JSON.stringify(s4));
    // the next session: not again (seen); with the welcome off as in the other tests, the same
    await xr('qubits', false);
    const r5 = await run(6000), s5 = await st();
    if (r5.some(x => x[2]) || s5.fl !== 2 || s5.open) bad.push('after Got it it showed again the next session: ' + JSON.stringify(s5));
    // with the welcome off it still comes, a moment into the session
    await dp.evaluate(() => localStorage.removeItem('devSeen'));
    await xr('qubits', false);
    const r6 = await run(10000), s6 = await st();
    if (!r6.some(x => x[2]) || r6.find(x => x[2])[0] < 2000 || !s6.shown) bad.push('with the welcome off it did not come a moment into the session: ' + JSON.stringify([r6.slice(-1), s6]));
    await press('news:later');
    // developer mode off: never
    await dp.evaluate(() => { localStorage.setItem('devMode', 'off'); localStorage.removeItem('devSeen'); });
    await xr('qubits', true);
    const r7 = await run(9000), s7 = await st();
    if (r7.some(x => x[2]) || s7.fl !== 0 || s7.open || !r7.some(x => x[1])) bad.push('developer mode off: it showed (or the welcome did not): ' + JSON.stringify([s7, r7.some(x => x[1])]));
    if (bad.length) errors.push(...bad.map(b => 'developer mode in a headset: ' + b));
  });
  await step('developer mode in a headset: the menu\'s Settings row turns it on and off; the Debug tab\'s What is new opens its page by hand, Back to the tab', async () => {
    const bad = [];
    await dp.evaluate(() => { HOST.collab.panelOpen(true); window.__tick(2); });
    const t1 = await press('devmode'), on = await dp.evaluate(() => [HOST.dev.on(), localStorage.getItem('devMode')]);
    const t2 = await press('devmode'), off = await dp.evaluate(() => HOST.dev.on());
    if (!t1 || !t2 || on.join() !== 'true,on' || off) bad.push('the Settings row: ' + JSON.stringify([t1, on, t2, off]));
    const t3 = await press('whatsnew');
    await dp.waitForFunction(() => !HOST.dev.busy(), null, { timeout: 10000 });
    await later(); await dp.evaluate(() => window.__tick(2));
    const s1 = await st();
    if (!t3 || !s1.shown || s1.fl !== 0 || !s1.open || !(s1.tab.includes('news:got') && s1.tab.includes('news:later'))) bad.push('the Debug tab\'s What is new: ' + JSON.stringify([t3, s1]));
    await press('news:later');
    const s2 = await st(), ids = await dp.evaluate(() => HOST.collab.overlay().panel.regions.map(r => r.id));
    if (s2.shown || !s2.open || !ids.includes('whatsnew')) bad.push('Back did not go back to the Debug tab (the menu open): ' + JSON.stringify([s2, ids.slice(0, 12)]));
    await dp.evaluate(() => { HOST.collab.panelOpen(false); window.__tick(1); });
    // the file not there (a new page, so nothing fetched before it): Back alone (no Got it), then Back to the tab
    await serve(404);
    await xr('qubits', false);
    await dp.evaluate(() => { HOST.collab.panelOpen(true); window.__tick(2); });
    await press('whatsnew');
    await dp.waitForFunction(() => !HOST.dev.busy(), null, { timeout: 10000 });
    await later(); await dp.evaluate(() => window.__tick(2));
    const s3 = await st();
    if (!s3.shown || s3.tab.join() !== 'news:later' || await dp.evaluate(() => !!HOST.dev.data())) bad.push('the file not there: not Back alone: ' + JSON.stringify(s3));
    await press('news:later');
    await serve(null);
    await dp.evaluate(() => { HOST.collab.panelOpen(false); window.__tick(1); });
    if (bad.length) errors.push(...bad.map(b => 'developer mode in a headset: ' + b));
  });
  // the history (v144): whatsnew/index.json and one file a release; Older and Newer on the card, Got it only on the newest,
  // the lists scrolling in a short window
  await step('developer mode: the card\'s Older and Newer, Got it only on the newest, the lists scrolling', async () => {
    const bad = [];
    await dp.setViewportSize({ width: 1280, height: 760 });
    await open('#dev=on');
    await dp.evaluate(() => { localStorage.removeItem('devSeen'); });
    await open('#dev=on');
    if (!await cardOpen()) { errors.push('developer mode: the card did not open for the history'); return; }
    const idx = await dp.evaluate(() => fetch('whatsnew/index.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()));
    const rel = v => dp.evaluate(v => fetch('whatsnew/' + v + '.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()), v);
    if (!idx || !Array.isArray(idx.versions) || idx.versions.length < 17 || idx.versions[0] !== file.version || !idx.versions.includes('networks-v127')) bad.push('whatsnew/index.json: ' + JSON.stringify(idx).slice(0, 200));
    const nav = () => dp.evaluate(() => ({ older: !document.getElementById('devOlder').disabled, newer: !document.getElementById('devNewer').disabled, pos: document.getElementById('devPos').textContent,
      got: getComputedStyle(document.getElementById('devGot')).display !== 'none', title: document.getElementById('devTitle').textContent, date: document.getElementById('devDate').textContent,
      items: [...document.querySelectorAll('#devBody li')].length, navShown: getComputedStyle(document.getElementById('devNav')).display !== 'none' }));
    const n0 = await nav(), N = idx.versions.length, short = v => v.replace(/^networks-/, '');
    if (!n0.navShown || n0.older !== true || n0.newer !== false || n0.pos !== `${short(file.version)} · 1 of ${N}` || !n0.got) bad.push('the newest release\'s card: ' + JSON.stringify(n0));
    await dp.click('#devOlder');
    await dp.waitForFunction(v => !HOST.dev.busy() && new RegExp(v).test(document.getElementById('devTitle').textContent), short(idx.versions[1]), { timeout: 15000 });
    const f1 = await rel(idx.versions[1]), n1 = await nav(), c1 = await card();
    if (n1.got || !n1.newer || !n1.older || n1.pos !== `${short(idx.versions[1])} · 2 of ${N}` || n1.date !== f1.date || c1.lists.new.join('|') !== f1.new.join('|')) bad.push('Older: ' + JSON.stringify([n1, f1.date]));
    // (every release in the index reachable: the page kept only the newest 200 until M1, so from v327 the oldest was not,
    // and the wait below timed out)
    const nv = await dp.evaluate(() => HOST.dev.versions().length);
    if (nv !== N) bad.push('the card\'s history does not reach every release in whatsnew/index.json: ' + nv + ' of ' + N);
    await dp.evaluate(v => HOST.dev.show(v), idx.versions[N - 1]);
    await dp.waitForFunction(v => !HOST.dev.busy() && HOST.dev.data() && HOST.dev.data().version === v, idx.versions[N - 1], { timeout: 15000 }).catch(() => bad.push('the oldest release (' + idx.versions[N - 1] + ') did not show'));
    const n2 = await nav();
    if (n2.older || !n2.newer || n2.got || n2.items < 1 || n2.pos !== `${short(idx.versions[N - 1])} · ${N} of ${N}`) bad.push('the oldest release (Older greyed): ' + JSON.stringify(n2));
    await dp.click('#devNewer');
    await dp.waitForFunction(v => HOST.dev.state().shown === v, idx.versions[N - 2], { timeout: 15000 });
    // Later on an old release keeps nothing; Got it at the newest keeps the newest
    await dp.click('#devLater');
    if (await ls('devSeen') !== null) bad.push('Later on an old release kept a version');
    await dp.evaluate(() => HOST.dev.card(true, 'hand'));
    await dp.waitForFunction(() => !HOST.dev.busy() && HOST.dev.state().shown === HOST.dev.state().version && HOST.dev.state().version, null, { timeout: 15000 });
    await dp.evaluate(() => HOST.dev.older());
    await dp.waitForFunction(() => HOST.dev.state().view && !HOST.dev.busy(), null, { timeout: 15000 });
    await dp.keyboard.press('Escape');
    if ((await card()).open) bad.push('Escape did not close the card on an old release');
    await dp.evaluate(() => HOST.dev.card(true, 'hand'));
    await dp.waitForFunction(() => !HOST.dev.busy() && HOST.dev.state().view === '', null, { timeout: 15000 });
    const n3 = await nav();
    if (!n3.got || n3.newer || !n3.pos.includes('1 of')) bad.push('the card did not open at the newest again: ' + JSON.stringify(n3));
    await dp.click('#devGot');
    if (await ls('devSeen') !== file.version) bad.push('Got it at the newest did not keep it');
    // a file that is not there for an old release: said in a line, the buttons still working
    await dp.route('**/whatsnew/networks-v141.json*', r => r.fulfill({ status: 404, body: 'no' }));
    await dp.evaluate(() => HOST.dev.card(true, 'hand'));
    await dp.waitForFunction(() => !HOST.dev.busy() && HOST.dev.state().view === '', null, { timeout: 15000 });
    await dp.evaluate(() => HOST.dev.show('networks-v141'));
    await dp.waitForFunction(() => !HOST.dev.busy(), null, { timeout: 15000 });
    const c5 = await card();
    if (c5.msg !== 'Could not fetch what is new (whatsnew/networks-v141.json): the server answered 404.' || c5.got) bad.push('an old release that is not there: ' + JSON.stringify([c5.msg, c5.got]));
    await dp.unroute('**/whatsnew/networks-v141.json*');
    await dp.click('#devLater');
    // scrolling: a short window, the lists longer than it
    await dp.setViewportSize({ width: 1280, height: 460 });
    await dp.evaluate(() => HOST.dev.card(true, 'hand'));
    await dp.waitForFunction(() => !HOST.dev.busy() && HOST.dev.state().view === '' && document.querySelectorAll('#devBody li').length, null, { timeout: 15000 });
    const sc = await dp.evaluate(() => {
      const b = document.getElementById('devBody'), c = document.getElementById('devCard'), r = c.getBoundingClientRect(), ov = getComputedStyle(b).overflowY;
      b.scrollTop = 80;
      return { ov, ch: b.clientHeight, sh: b.scrollHeight, top: b.scrollTop, bottom: Math.round(r.bottom), ih: innerHeight, cardTop: Math.round(r.top) };
    });
    if (!/auto|scroll/.test(sc.ov) || sc.sh <= sc.ch + 20 || sc.top < 40 || sc.bottom > sc.ih) bad.push('the card\'s lists did not scroll within the window: ' + JSON.stringify(sc));
    await dp.evaluate(() => HOST.dev.older());
    await dp.waitForFunction(() => HOST.dev.state().view && !HOST.dev.busy(), null, { timeout: 15000 });
    if (await dp.evaluate(() => document.getElementById('devBody').scrollTop) !== 0) bad.push('another release did not start at the top');
    await dp.click('#devLater');
    await dp.setViewportSize({ width: 1280, height: 760 });
    if (bad.length) errors.push(...bad.map(b => 'developer mode (history): ' + b));
  });
  await step('developer mode in a headset: Older and Newer, Got it only on the newest, the lists scroll (Up, More, the stick)', async () => {
    const bad = [];
    const long = { version: 'networks-v999', date: '1 January 2027', new: Array.from({ length: 30 }, (_, i) => `Item ${i + 1} of the new things, a sentence long enough to wrap onto a second line in the headset's page when it is drawn at twenty-two pixels.`), test: ['Test it.'], untested: ['Nothing.'] };
    await serve(long);
    await dp.evaluate(() => { localStorage.setItem('devMode', 'on'); localStorage.removeItem('devSeen'); });
    await xr('qubits', false);
    const r1 = await run(15000), s1 = await st();
    if (!r1.some(x => x[2]) || !s1.shown) { errors.push('developer mode (headset history): what is new did not show: ' + JSON.stringify(s1)); await serve(null); return; }
    await dp.evaluate(() => window.__tick(3));
    const s2 = await st();
    if (!['news:got', 'news:later', 'news:older', 'news:more'].every(i => s2.tab.includes(i)) || s2.tab.includes('news:newer') || s2.tab.includes('news:up')) bad.push('the newest release\'s buttons: ' + JSON.stringify(s2.tab));
    const w0 = await dp.evaluate(() => HOST.collab.whatsNew());
    if (!(w0.max > 300) || w0.sc !== 0) bad.push('the lists do not scroll (max, place): ' + JSON.stringify(w0));
    // More and Up
    await press('news:more');
    const w1 = await dp.evaluate(() => HOST.collab.whatsNew());
    if (w1.sc !== Math.min(w0.max, 602)) bad.push('More: ' + JSON.stringify([w0, w1]));
    await dp.evaluate(() => window.__tick(2));
    const s3 = await st();
    if (!s3.tab.includes('news:up')) bad.push('Up not offered after More: ' + JSON.stringify(s3.tab));
    await press('news:up');
    const w2 = await dp.evaluate(() => HOST.collab.whatsNew());
    if (w2.sc !== 0) bad.push('Up did not go back to the top: ' + JSON.stringify(w2));
    for (let i = 0; i < 6; i++) await press('news:more');
    const w3 = await dp.evaluate(() => { window.__tick(2); return HOST.collab.whatsNew(); }), ids3 = (await st()).tab;
    if (w3.sc !== w3.max || ids3.includes('news:more') || !ids3.includes('news:up')) bad.push('More to the end (More greyed, Up offered): ' + JSON.stringify([w3, ids3]));
    await press('news:up'); await press('news:up'); await press('news:up'); await press('news:up');
    // the stick: pushed down while the ray is on the menu scrolls, up goes back, in the dead zone nothing, off the menu nothing
    const stick = (y, onMenu, ms) => dp.evaluate(async ([y, onMenu, ms]) => {
      const src = window.__stk || (window.__stk = { handedness: 'left', gamepad: { axes: [0, 0, 0, 0], buttons: [] }, targetRaySpace: {} });
      if (!window.__s.inputSources.includes(src)) window.__s.inputSources.push(src);
      src.gamepad.axes[3] = y;
      const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        if (onMenu) { const m = HOST.collab.overlay().panel.mesh, c = m.getWorldPosition(new THREE.Vector3()), o = new THREE.Vector3(c.x + 0.1, c.y, c.z + 0.6); HOST.collab.ray(0, o, c.clone().sub(o).normalize(), Infinity); }
        window.__tick(1);
        await new Promise(r => setTimeout(r, 50));
      }
      src.gamepad.axes[3] = 0;
      return HOST.collab.whatsNew().sc;
    }, [y, onMenu, ms]);
    const a0 = (await dp.evaluate(() => HOST.collab.whatsNew())).sc;
    const a1 = await stick(1, true, 1200);
    if (!(a1 > a0 + 100)) bad.push('the stick pushed down did not scroll: ' + JSON.stringify([a0, a1]));
    const a2 = await stick(0.1, true, 600);
    if (a2 !== a1) bad.push('the dead zone scrolled: ' + JSON.stringify([a1, a2]));
    await dp.waitForTimeout(400);   // (a ray's hover lasts 250 ms)
    const a3 = await stick(1, false, 600);
    if (a3 !== a1) bad.push('the stick scrolled with the ray off the menu: ' + JSON.stringify([a1, a3]));
    const a4 = await stick(-1, true, 1200);
    if (!(a4 < a1 - 100)) bad.push('the stick pushed up did not scroll back: ' + JSON.stringify([a1, a4]));
    // the place kept while the page stays open (the stick moved it, the menu redrawn), reset by another release
    await dp.evaluate(() => { window.__s.inputSources.length = 0; });
    const keep = await dp.evaluate(() => { window.__tick(4); return HOST.collab.whatsNew().sc; });
    if (keep !== a4) bad.push('the place was not kept while the page stayed open: ' + JSON.stringify([a4, keep]));
    // Older: the history; Got it only on the newest; the place reset
    await press('news:more');
    await press('news:older');
    await dp.waitForFunction(() => !HOST.dev.busy() && HOST.dev.state().view, null, { timeout: 15000 });
    await later(); await dp.evaluate(() => window.__tick(3));
    const real0 = (await dp.evaluate(() => fetch('whatsnew/index.json').then(r => r.json()))).versions[0];   // (the real newest: the page's list is the faked v999, then the real ones)
    const s4 = await st(), p4 = await dp.evaluate(() => HOST.dev.position()), w4 = await dp.evaluate(() => HOST.collab.whatsNew());
    if (s4.tab.includes('news:got') || !s4.tab.includes('news:newer') || !s4.tab.includes('news:older') || !s4.tab.includes('news:later') || p4.i !== 2 || p4.version !== real0 || w4.sc !== 0) bad.push('Older: ' + JSON.stringify([s4.tab, p4, w4]));
    if (s4.seen !== null) bad.push('an earlier release marked a version seen: ' + JSON.stringify(s4.seen));
    await press('news:newer');
    await dp.evaluate(() => window.__tick(3));
    const s5 = await st(), p5 = await dp.evaluate(() => HOST.dev.position());
    if (!s5.tab.includes('news:got') || s5.tab.includes('news:newer') || p5.i !== 1) bad.push('Newer back to the newest: ' + JSON.stringify([s5.tab, p5]));
    await press('news:older');
    await dp.waitForFunction(() => !HOST.dev.busy() && HOST.dev.state().view, null, { timeout: 15000 });
    await press('news:later');
    const s6 = await st();
    if (s6.shown || s6.open || s6.seen !== null) bad.push('Later on an earlier release: ' + JSON.stringify(s6));
    // an old release's type is 22 px and the lists fit in the view or scroll: the menu stays within its canvas
    await dp.evaluate(() => { HOST.collab.panelOpen(false); window.__tick(1); });
    await serve(null);
    if (bad.length) errors.push(...bad.map(b => 'developer mode in a headset (history): ' + b));
  });
  // the release script keeps whatsnew/ (v144): in a copy of the app, with a new VERSION and a whatsnew.json for it
  await step('developer mode: tools/release.mjs writes and checks whatsnew/', async () => {
    const { spawnSync } = await import('node:child_process');
    const fs = await import('node:fs'), path = await import('node:path'), os = await import('node:os');
    const here = path.dirname(path.dirname((await import('node:url')).fileURLToPath(SMOKE_URL))), T = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-rel-'));
    try {
      // (takes.js: part of the shell since v304, which release.mjs reads; without it the copy's release threw before a word)
      for (const f of ['index.html', 'shared.js', 'home.js', 'three.min.js', 'three-r128.min.js', 'three-r187.min.js', 'three-compat.js', 'peerjs.min.js', 'sfx.js', 'occlusion.js', 'notes.js', 'perfrun.js', 'bench.js', 'takes.js', 'output.js', 'ik.js', 'bodies.js', 'flight.js', 'engine.js', 'globe-land.js', 'sw.js', 'version.json', 'whatsnew.json']) fs.copyFileSync(path.join(here, f), path.join(T, f));
      fs.cpSync(path.join(here, 'stories'), path.join(T, 'stories'), { recursive: true });
      // (the story packages: their index and each story.json, not their files; release.mjs reads none of them since 4
      // December 2026, when version.json lost its packages block)
      fs.mkdirSync(path.join(T, 'packages'));
      for (const f of ['index.json']) fs.copyFileSync(path.join(here, 'packages', f), path.join(T, 'packages', f));
      for (const k of fs.readdirSync(path.join(here, 'packages'))) if (fs.existsSync(path.join(here, 'packages', k, 'story.json'))) { fs.mkdirSync(path.join(T, 'packages', k)); fs.copyFileSync(path.join(here, 'packages', k, 'story.json'), path.join(T, 'packages', k, 'story.json')); }
      fs.cpSync(path.join(here, 'whatsnew'), path.join(T, 'whatsnew'), { recursive: true });
      fs.mkdirSync(path.join(T, 'tools'), { recursive: true }); fs.copyFileSync(path.join(here, 'tools', 'release.mjs'), path.join(T, 'tools', 'release.mjs'));
      // (tools/lib/ with it: release.mjs reads its flags through tools/lib/args.mjs, plan row MR)
      fs.cpSync(path.join(here, 'tools', 'lib'), path.join(T, 'tools', 'lib'), { recursive: true });
      const run = (...a) => spawnSync(process.execPath, [path.join(T, 'tools', 'release.mjs'), ...a], { cwd: T, encoding: 'utf8' });
      const sw = fs.readFileSync(path.join(T, 'sw.js'), 'utf8'), cur = +/const VERSION = 'networks-v(\d+)'/.exec(sw)[1], nv = 'networks-v' + (cur + 1);
      fs.writeFileSync(path.join(T, 'sw.js'), sw.replace(/const VERSION = '[^']+'/, `const VERSION = '${nv}'`));
      fs.writeFileSync(path.join(T, 'whatsnew.json'), JSON.stringify({ version: nv, date: '1 January 2027', new: ['A.'], test: ['B.'], untested: ['C.'] }, null, 2) + '\n');
      const before = fs.readdirSync(path.join(T, 'whatsnew')).filter(f => /^networks-v\d+\.json$/.test(f)).length;
      const c0 = run('--check');
      if (c0.status === 0 || !/whatsnew\/ is out of date/.test(c0.stdout)) errors.push('developer mode (release): --check passed or did not name whatsnew/ before the release was written: ' + c0.stdout);
      const w = run(), c1 = run('--check');
      const ix = JSON.parse(fs.readFileSync(path.join(T, 'whatsnew', 'index.json'), 'utf8')), fl = JSON.parse(fs.readFileSync(path.join(T, 'whatsnew', nv + '.json'), 'utf8'));
      if (w.status !== 0 || c1.status !== 0 || ix.versions[0] !== nv || ix.versions.length !== before + 1 || ix.at !== '1 January 2027' || fl.version !== nv || fl.new[0] !== 'A.')
        errors.push('developer mode (release): the release did not write whatsnew/: ' + JSON.stringify([w.status, w.stdout, c1.status, c1.stdout, ix.versions.slice(0, 3), ix.versions.length, before]));
      // out of date again: the index loses an entry, a file differs
      fs.writeFileSync(path.join(T, 'whatsnew', 'index.json'), JSON.stringify({ versions: ix.versions.slice(1), at: ix.at }, null, 2) + '\n');
      const c2 = run('--check');
      fs.writeFileSync(path.join(T, 'whatsnew', 'index.json'), JSON.stringify(ix, null, 2) + '\n');
      fs.writeFileSync(path.join(T, 'whatsnew', nv + '.json'), JSON.stringify({ ...fl, new: ['changed'] }, null, 2) + '\n');
      const c3 = run('--check'), w2 = run(), c4 = run('--check');
      if (c2.status === 0 || c3.status === 0 || !/whatsnew\/ is out of date/.test(c2.stdout + c3.stdout) || w2.status !== 0 || c4.status !== 0 || JSON.parse(fs.readFileSync(path.join(T, 'whatsnew', nv + '.json'), 'utf8')).new[0] !== 'A.')
        errors.push('developer mode (release): --check did not catch an index or file out of date, or the release did not fix it: ' + JSON.stringify([c2.status, c3.status, w2.status, c4.status, c3.stdout]));
      // the repository's own folder: every release listed has its file, whatever VERSION is
      const rix = JSON.parse(fs.readFileSync(path.join(here, 'whatsnew', 'index.json'), 'utf8'));
      const miss = rix.versions.filter(v => !fs.existsSync(path.join(here, 'whatsnew', v + '.json')));
      if (miss.length || !rix.versions.includes(JSON.parse(fs.readFileSync(path.join(here, 'whatsnew.json'), 'utf8')).version)) errors.push('developer mode (release): the repository\'s whatsnew/ lacks files or the current release: ' + JSON.stringify(miss));
    } finally { fs.rmSync(T, { recursive: true, force: true }); }
  });
  await ctx.close();
});
