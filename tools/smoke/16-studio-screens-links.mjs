import { SKIP_MISSING, SMOKE_URL, base, block, browser, errors, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
block('studio screens', { timeout: 1200 }, async () => {
  const { spawnSync } = await import('node:child_process');
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
  const CLIPS = { 'videos/a.webm': ['red', 6, 440], 'videos/b.webm': ['blue', 2, 880], 'videos/c.webm': ['green', 2, 660] };
  const bytes = {};
  let have = true;
  for (const [p, [col, secs, hz]] of Object.entries(CLIPS)) {
    const out = path.join(dir, path.basename(p)), r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=${col}:s=160x90:r=15:d=${secs}`, '-f', 'lavfi', '-i', `sine=frequency=${hz}:sample_rate=44100:duration=${secs}`,
      '-c:v', 'libvpx', '-b:v', '200k', '-g', '15', '-c:a', 'libvorbis', '-ac', '1', '-shortest', out]);
    if (r.status !== 0) { have = false; break; }
    bytes[p] = fs.readFileSync(out);
  }
  fs.rmSync(dir, { recursive: true, force: true });
  if (!have) { if (SKIP_MISSING) console.log('skip studio screens: ffmpeg could not make the test clips'); else { errors.push('studio screens: ffmpeg could not make the test clips (install ffmpeg, or --skip-missing)'); console.log('FAIL studio screens: no ffmpeg'); } }
  else {
    // a page of its own at the test scene with the clips in its listing and served (byte ranges, as a relay's files are)
    const mk = async (extra = '') => {
      const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      pg.on('pageerror', e => errors.push('studio screens: ' + (e.stack || e.message)));
      pg.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio screens: ' + m.text()); });
      await pg.route(/\/videos\/[abc]\.webm/, route => {
        const p = 'videos/' + /([abc]\.webm)/.exec(route.request().url())[1], b = bytes[p], rg = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range || '');
        if (!rg) return route.fulfill({ status: 200, body: b, headers: { 'content-type': 'video/webm', 'accept-ranges': 'bytes', 'content-length': String(b.length) } });
        const s = +rg[1], e = Math.min(b.length - 1, rg[2] ? +rg[2] : b.length - 1);
        return route.fulfill({ status: 206, body: b.subarray(s, e + 1), headers: { 'content-type': 'video/webm', 'accept-ranges': 'bytes', 'content-range': `bytes ${s}-${e}/${b.length}`, 'content-length': String(e - s + 1) } });
      });
      await pg.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test' + extra);
      await pg.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      if (!await pg.waitForFunction(() => HOST.cur.peek(`STUDIO.ready() && !!STU.items.get('box001').model`), null, { timeout: 120000 }).then(() => true, () => false)) return null;
      return pg;
    };
    const FILES = `(() => { const add = ['a', 'b', 'c'].map(k => ({ path: 'videos/' + k + '.webm', kind: 'video', bytes: 3000, at: 7 })); setFiles(STU.files.concat(add).map(f => ({ path: f.path, bytes: f.bytes, at: f.at, kind: f.kind }))); return STU.files.length; })()`;
    const mkT = (pg) => (s => pg.evaluate(s => HOST.cur.peek(s), s));
    const until = (pg, s, ms) => pg.waitForFunction(s => HOST.cur.peek(s), s, { timeout: ms, polling: 100 }).then(() => true, () => false);
    // a camera 1.2 m in front of an item looking at its middle, and the pixel there as drawn (the scene rendered to a target)
    const PIX = `window.__px = (id, dx = 0, dy = 0) => { const it = STU.items.get(id), W = 320, H = 200, rd = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H), cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 200);
      GL.world.updateMatrixWorld(true);
      const c = GL.items.localToWorld(new THREE.Vector3().fromArray(it.rec.p)), f = new THREE.Vector3(0, 0, 1).applyQuaternion(it.holder.quaternion);
      cam.position.copy(c).addScaledVector(f, 1.2); cam.lookAt(c); cam.updateMatrixWorld();
      const b = new Uint8Array(4); rd.setRenderTarget(rt); rd.render(GL.scene, cam); rd.readRenderTargetPixels(rt, W / 2 + dx, H / 2 + dy, 1, 1, b); rd.setRenderTarget(null); rt.dispose(); return [b[0], b[1], b[2]]; }`;
    let sp = null, sid = '';
    await step('studio screens: Add a screen (nothing to play: said; then its record, listed, placed facing you, one Undo step), a video card places one, the Items pane card', async () => {
      sp = await mk('&edit');
      if (!sp) { errors.push('studio screens: the test scene did not load'); return; }
      const ss = mkT(sp), out = [];
      await ss(PIX + ', 0');
      // (no video or sound in the scene: nothing made, the pane says so)
      const none = await ss(`(() => { const keep = STU.files; STU.files = []; STU.fileMap = new Map(); const id = addScreen('screen'), n = SCR.note; STU.files = keep; STU.fileMap = new Map(keep.map(f => [f.path, f])); SCR.note = ''; return [id, n, countOf('v')]; })()`);
      if (none[0] !== '' || !/Put a video or sound into the scene first/.test(none[1]) || none[2] !== 0) out.push('no file to play: ' + JSON.stringify(none));
      await ss(FILES);
      await ss(`(setEdit(true), select(''), X.tab = 'add', renderPanes(), 0)`);
      const html = await sp.evaluate(() => document.querySelector('#pane-add').textContent);
      if (!/Screens/.test(html) || !/Audio player/.test(html) || !/Videos \(3\)/.test(html)) out.push('the Add pane\'s Screens row and Videos: ' + html.slice(0, 200));
      const u0 = await ss('UNDO.length');
      await sp.click('#pane-add [data-act="screenAdd"][data-v="screen"]');
      sid = await ss('STU.sel');
      const r = await ss(`(() => { const it = STU.items.get('${sid}'), r = it.rec, cam = GL.world.worldToLocal(GL.camera.getWorldPosition(new THREE.Vector3())), f = new THREE.Vector3(0, 0, 1).applyQuaternion(it.holder.quaternion);
        const to = new THREE.Vector3(cam.x - r.p[0], 0, cam.z - r.p[2]).normalize();
        return { kind: it.kind, list: r.list, w: r.w, look: r.look, loop: r.loop, vol: r.vol, rr: r.r, y: r.p[1], face: +(f.x * to.x + f.z * to.z).toFixed(3), name: r.name, n: countOf('v'), undo: UNDO.length, play: r.play === undefined, sel: STU.sel === it.id, pick: pickables().includes(it.look.hit) }; })()`);
      if (r.kind !== 'v' || JSON.stringify(r.list) !== '["videos/a.webm"]' || r.w !== 1.6 || r.look !== 'screen' || r.loop !== 'all' || r.vol !== 1 || r.rr !== 3 || Math.abs(r.y - 1.6) > 1e-6 || r.face < 0.99 || r.n !== 1 || r.undo !== u0 + 1 || !r.play || !r.sel || !r.pick) out.push('the screen added: ' + JSON.stringify(r));
      // (a video card in the Add grid places a screen of that file; an audio player starts with the first video too)
      await ss(`(select(''), X.tab = 'add', renderPanes(), 0)`);
      await sp.click('#pane-add [data-act="addv"][data-v="videos/b.webm"]');
      const b = await ss(`(() => { const it = STU.items.get(STU.sel); return [it.kind, it.rec.list, it.rec.name, countOf('v')]; })()`);
      if (b[0] !== 'v' || JSON.stringify(b[1]) !== '["videos/b.webm"]' || b[3] !== 2) out.push('a video card: ' + JSON.stringify(b));
      const au = await ss(`(() => { const id = addScreen('audio'), it = STU.items.get(id); return [it.rec.look, it.rec.list, it.rec.name, it.rec.p[1]]; })()`);
      if (au[0] !== 'audio' || au[1][0] !== 'videos/a.webm' || au[2] !== 'Audio player' || Math.abs(au[3] - 1.2) > 1e-6) out.push('an audio player: ' + JSON.stringify(au));
      await ss(`(() => { for (const it of [...STU.items.values()]) if (it.kind === 'v' && it.id !== '${sid}') removeItem(it.id); select(''); X.tab = 'items'; renderPanes(); return 0; })()`);
      const items = await sp.evaluate(() => document.querySelector('#pane-items').textContent);
      if (!/Screens \(1\)/.test(items) || !/Screen · 1 entry/.test(items)) out.push('the Items pane\'s card: ' + items.slice(0, 300));
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    await step('studio screens: the picture drawn (a pixel of the panel red, then blue after Next), its sound through an HRTF panner at the screen while the sound is on and silent when muted', async () => {
      if (!sp) return;
      const ss = mkT(sp), out = [];
      await sp.evaluate(() => HOST.audio.mute(false));
      await sp.click('#explore .tabs button[data-tab="scene"]');   // (a tap: the sound may start)
      await ss(`(select('${sid}'), STU.edit && setEdit(false), setEdit(true), 0)`);
      const c0 = await ss(`[STUDIO.screen('${sid}').card !== STUDIO.screen('${sid}').drawn, scrPress(STU.items.get('${sid}'), 'play'), UNDO.length]`);   // (the card or the picture, never both: a paused video may show its first frame already)
      if (!c0[0] || c0[1] !== true) out.push('the card or the picture: ' + JSON.stringify(c0));
      if (!await until(sp, `(() => { const s = STUDIO.screen('${sid}'); return !!(s.drawn && s.el && !s.el.paused && s.el.currentTime > 0.2); })()`, 60000)) out.push('the clip did not play and draw: ' + JSON.stringify(await ss(`STUDIO.screen('${sid}')`)));
      else {
        const px = await ss(`window.__px('${sid}')`);
        if (!(px[0] > 150 && px[1] < 80 && px[2] < 80)) out.push('the panel is not red: ' + JSON.stringify(px));
        const d = await ss(`SCR.dur.get('videos/a.webm')`);
        if (!(d > 5.5 && d < 6.5)) out.push('its length read from the file: ' + d);
        // (its sound: the shell's context, an HRTF panner at the screen's middle, full volume within its reach)
        if (!await until(sp, `(() => { const s = STUDIO.screen('${sid}'); return !!(s.el && s.el.ctx && s.el.volume > 0.5 && !s.el.muted); })()`, 15000)) out.push('no sound through the context: ' + JSON.stringify(await ss(`[!!HOST.audio.fx(), HOST.audio.muted, STUDIO.screen('${sid}').el]`)));
        else {
          const p = await ss(`(() => { const s = STUDIO.screen('${sid}'), w = STU.items.get('${sid}').holder.getWorldPosition(new THREE.Vector3()); return [s.el.pan.model, s.el.pan.ref, [s.el.pan.x, s.el.pan.y, s.el.pan.z].map(v => +v.toFixed(3)), w.toArray().map(v => +v.toFixed(3))]; })()`);
          if (p[0] !== 'HRTF' || p[1] !== 3 || JSON.stringify(p[2]) !== JSON.stringify(p[3])) out.push('its panner: ' + JSON.stringify(p));
          await sp.evaluate(() => HOST.audio.mute(true));
          if (!await until(sp, `STUDIO.screen('${sid}').el.volume === 0`, 8000)) out.push('muted, the sound went on');
          await sp.evaluate(() => HOST.audio.mute(false));
        }
        // (Next: the second entry needs a list of two: added by the card's row, one Undo step; then the blue clip)
        const u0 = await ss('UNDO.length');
        await ss(`(itemAct('scAdd', 'videos/b.webm', '${sid}'), 0)`);
        const n1 = await ss(`[STU.items.get('${sid}').rec.list, UNDO.length]`);
        if (JSON.stringify(n1[0]) !== '["videos/a.webm","videos/b.webm"]' || n1[1] !== u0 + 1) out.push('Add to the playlist: ' + JSON.stringify(n1));
        await ss(`scrPress(STU.items.get('${sid}'), 'next')`);
        if (!await until(sp, `(() => { const s = STUDIO.screen('${sid}'); return !!(s.i === 1 && s.drawn && s.el.currentTime > 0.1 && /b\\.webm/.test(s.el.src)); })()`, 60000)) out.push('the next entry did not play: ' + JSON.stringify(await ss(`STUDIO.screen('${sid}')`)));
        else {
          const px = await ss(`window.__px('${sid}')`);
          if (!(px[2] > 150 && px[0] < 80 && px[1] < 80)) out.push('the panel is not blue after Next: ' + JSON.stringify(px));
        }
        await ss(`scrPress(STU.items.get('${sid}'), 'play')`);   // (paused)
      }
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    // the bar and its presses, the clock held by the test (every press a play state at that moment, none an Undo step)
    const HOLD = `(() => { if (!window.__ck) window.__ck = screenClock; window.__T = 1e6; screenClock = () => window.__T; GL.renderer.setAnimationLoop(null); window.__fr = (n = 2) => { for (let k = 0; k < n; k++) itemsStep(0.1, performance.now()); }; return 0; })()`;
    const RAY = `window.__ray = (id, key, frac = 0.5) => { const it = STU.items.get(id), L = it.look, lay = barLayout(scrBarW(it.rec) / SCR_BAR_H * 100), R = lay.R.find(k => k.k === key);
      const x = key === 'seek' ? lay.sx0 + frac * (lay.sx1 - lay.sx0) : (R.x0 + R.x1) / 2, y = key === 'seek' ? 71 : 50;
      L.bar.updateWorldMatrix(true, false);
      const w = L.bar.localToWorld(new THREE.Vector3(x / lay.Wd - 0.5, 0.5 - y / 100, 0)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(L.bar.quaternion);
      return new THREE.Raycaster(w.clone().addScaledVector(n, 1), n.clone().negate()); }`;
    await step('studio screens: the bar (shown selected while editing, when pointed at and for 3 s after, only to who may use it; under the panel) and its presses: play, pause, previous, next, seek, volume, each writing the play state with no Undo step', async () => {
      if (!sp) return;
      const ss = mkT(sp), out = [];
      await ss(HOLD); await ss(RAY + ', 0');
      const I = `STU.items.get('${sid}')`, play = `JSON.stringify(${I}.rec.play)`;
      await ss(`(SCR.dur.set('videos/a.webm', 6), SCR.dur.set('videos/b.webm', 2), setRec('${sid}', { play: undefined }), setEdit(true), select(''), ${I}.hotAt = 0, __fr(2), 0)`);
      const v0 = await ss(`[${I}.look.bar.visible, STUDIO.screen('${sid}').bar.can]`);
      if (v0[0] || !v0[1]) out.push('editing, not selected, not pointed at: no bar: ' + JSON.stringify(v0));
      await ss(`(select('${sid}'), __fr(2), 0)`);
      const b1 = await ss(`(() => { const s = STUDIO.screen('${sid}'), it = ${I}, ph = s.ext[1]; return { vis: s.bar.visible, w: s.bar.w, h: s.bar.h, dy: +(s.bar.pos[1] - (it.rec.p[1] - (ph / 2 + 0.09))).toFixed(4), ext: s.ext }; })()`);
      if (!b1.vis || b1.w !== 1.6 || b1.h !== 0.12 || Math.abs(b1.dy) > 2e-3) out.push('the bar selected while editing: ' + JSON.stringify(b1));
      // (pointed at while editing and not selected: the bar shows for 3 s, but a press there would select the screen: none found)
      await ss(`(select(''), ${I}.hotAt = 0, __fr(1), 0)`);
      const rn = await ss(`(() => { __fr(1); const it = ${I}, c = it.holder.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(it.holder.quaternion);
        screenRay(new THREE.Raycaster(c.clone().addScaledVector(n, 1.5), n.clone().negate()), performance.now()); __fr(1);
        const h = screenRay(__ray('${sid}', 'play'), performance.now()); return [h, it.look.bar.visible]; })()`);
      await ss(`(__fr(2), 0)`);
      const bv = await ss(`(() => { const L = ${I}.look; L.bar.visible || __fr(2); return L.bar.visible; })()`);
      if (rn[0] !== null || !rn[1] || !bv) out.push('pointed at while editing, not selected: ' + JSON.stringify([rn, bv]));
      await ss(`(${I}.hotAt = performance.now() - 4000, __fr(1), 0)`);
      if (await ss(`${I}.look.bar.visible`)) out.push('the bar stayed more than 3 s after the pointer left');
      await ss(`(select('${sid}'), __fr(2), 0)`);
      const u0 = await ss('UNDO.length');
      const press = (key, frac) => ss(`(() => { __fr(1); const h = screenRay(__ray('${sid}', '${key}', ${frac || 0}), performance.now()); if (!h || h.key !== '${key}') return [false, h && h.key]; return [screenBarPress(h.id, h.key, h.frac), h.key, +h.frac.toFixed(2)]; })()`);
      let r = await press('play');
      let st = JSON.parse(await ss(play));
      if (!r[0] || JSON.stringify(st) !== '{"i":0,"on":true,"t":0,"at":1000000}') out.push('play: ' + JSON.stringify([r, st]));
      await ss(`(window.__T += 2000, 0)`);
      r = await press('play'); st = JSON.parse(await ss(play));
      if (!r[0] || JSON.stringify(st) !== '{"i":0,"on":false,"t":2,"at":1002000}') out.push('pause: ' + JSON.stringify([r, st]));
      r = await press('next'); st = JSON.parse(await ss(play));
      if (!r[0] || JSON.stringify(st) !== '{"i":1,"on":false,"t":0,"at":1002000}') out.push('next: ' + JSON.stringify([r, st]));
      r = await press('prev'); st = JSON.parse(await ss(play));
      if (!r[0] || JSON.stringify(st) !== '{"i":0,"on":false,"t":0,"at":1002000}') out.push('previous: ' + JSON.stringify([r, st]));
      r = await press('seek', 0.5); st = JSON.parse(await ss(play));
      if (!r[0] || st.i !== 0 || Math.abs(st.t - 3) > 0.1 || st.on) out.push('seek to the middle: ' + JSON.stringify([r, st]));
      const v1 = [];
      for (const k of ['vup', 'vdn', 'vdn']) { r = await press(k); v1.push(await ss(`${I}.rec.vol`)); }
      if (JSON.stringify(v1) !== '[1.25,1,0.75]') out.push('the volume steps: ' + JSON.stringify(v1));
      const u1 = await ss('UNDO.length');
      if (u1 !== u0) out.push('a press was an Undo step: ' + JSON.stringify([u0, u1]));
      // (a page click on the bar, as the canvas hears it: the pointer down presses, on the seek bar it then follows the drag; the cursor says pressable)
      const pg = await ss(`(() => {
        const it = ${I}, cam = GL.camera, L = it.look; __fr(2);
        const c = L.bar.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(L.bar.quaternion);
        cam.position.copy(c).addScaledVector(n, 1.4); cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const at = (key, frac) => { const r = __ray('${sid}', key, frac).ray, pt = r.origin.clone().add(r.direction.clone().multiplyScalar(1)).project(cam); return [(pt.x + 1) / 2 * innerWidth, (1 - pt.y) / 2 * innerHeight]; };
        const ev = (t, xy, id = 1) => GL.canvas.dispatchEvent(new PointerEvent(t, { clientX: xy[0], clientY: xy[1], pointerId: id, button: 0, bubbles: true, pointerType: 'mouse' }));
        const o = [], T0 = window.__T;
        ev('pointermove', at('play')); o.push(GL.canvas.style.cursor);
        ev('pointerdown', at('play')); ev('pointerup', at('play')); o.push(JSON.stringify(it.rec.play));
        window.__T += 1000;
        ev('pointerdown', at('seek', 0.25)); const s1 = it.rec.play.t; ev('pointermove', at('seek', 0.75)); const s2 = it.rec.play.t; ev('pointerup', at('seek', 0.75));
        ev('pointermove', at('seek', 0.1)); o.push([+s1.toFixed(2), +s2.toFixed(2), +it.rec.play.t.toFixed(2), !!SCR.drag]);
        return o; })()`);
      if (pg[0] !== 'pointer' || !/"on":true/.test(pg[1]) || Math.abs(pg[2][0] - 1.5) > 0.2 || Math.abs(pg[2][1] - 1.5) > 0.2 || Math.abs(pg[2][2] - 4.5) > 0.2 || pg[2][3]) out.push('the page\'s clicks on the bar (drag writes throttled to 200 ms, one more on release): ' + JSON.stringify(pg));
      if (await ss('UNDO.length') !== u0) out.push('a click was an Undo step');
      await ss(`(setRec('${sid}', { vol: 1 }), 0)`);
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    await step('studio screens: the end of an entry advances (loop all, one, off; the same on every device from the same length), shuffle\'s order for one seed, the playing entry kept when shuffle goes on or off', async () => {
      if (!sp) return;
      const ss = mkT(sp), out = [];
      const I = `STU.items.get('${sid}')`;
      // (the lengths held at 6 s and 2 s: what the elements read from the files is checked in the picture's step; here the same on every device)
      await ss(`(SCR.dur.set('videos/a.webm', 6), SCR.dur.set('videos/b.webm', 2), SCR.dur.set = () => SCR.dur, 0)`);
      const T = await ss('window.__T'), T0 = T, D = [6, 2];
      const E = Math.round(T + D[1] * 1000), r3 = v => Math.round(v * 1000) / 1000;
      const adv = async (loop, from, ms) => { await ss(`(setRec('${sid}', { loop: '${loop}', play: ${JSON.stringify(from)} }), window.__T = ${T0} + ${ms}, __fr(2), 0)`); return ss(`${I}.rec.play`); };
      const a = await adv('all', { i: 1, on: true, t: 0, at: T - 500 }, 0);   // (b is 2 s long: ends at T + 1500)
      if (a.i !== 1 || !a.on) out.push('not over yet: ' + JSON.stringify(a));
      const a1 = await adv('all', { i: 1, on: true, t: 0, at: T }, 2500);
      if (JSON.stringify(a1) !== JSON.stringify({ i: 0, on: true, t: 0, at: E })) out.push('loop all, the last to the first: ' + JSON.stringify(a1));
      const o1 = await adv('one', { i: 1, on: true, t: 0, at: T }, 2100);
      if (JSON.stringify(o1) !== JSON.stringify({ i: 1, on: true, t: 0, at: E })) out.push('loop one, the same again: ' + JSON.stringify(o1));
      const o2 = await adv('off', { i: 1, on: true, t: 0, at: T }, 2100);
      if (JSON.stringify(o2) !== JSON.stringify({ i: 1, on: false, t: r3(D[1]), at: E })) out.push('loop off, paused at the end of the last: ' + JSON.stringify(o2));
      const o3 = await adv('off', { i: 0, on: true, t: 0, at: T }, 100);
      if (o3.i !== 0 || !o3.on) out.push('loop off in the middle of the list: ' + JSON.stringify(o3));
      const ch = await adv('all', { i: 0, on: true, t: 0, at: T }, 8100);   // (a ends at 6 s: b from there; b ends at 8 s: a again)
      if (JSON.stringify(ch) !== JSON.stringify({ i: 0, on: true, t: 0, at: Math.round(Math.round(T + D[0] * 1000) + D[1] * 1000) })) out.push('two entries in one go: ' + JSON.stringify(ch));
      const pa = await adv('all', { i: 0, on: false, t: 5.5, at: T }, 9000);
      if (pa.i !== 0 || pa.on || pa.t !== 5.5) out.push('paused: never advances: ' + JSON.stringify(pa));
      // shuffle: one order for one seed (a fixed function), a permutation, another for another seed; Shuffle on picks a seed, the entry playing stays
      const sh = await ss(`(() => { const J = JSON.stringify, o1 = shuffleOrder(9, 12345), o2 = shuffleOrder(9, 12345), o3 = shuffleOrder(9, 777);
        return [J(o1) === J(o2), J([...o1].sort((x, y) => x - y)) === J([0, 1, 2, 3, 4, 5, 6, 7, 8]), J(o1) !== J(o3), J(shuffleOrder(5, 0)), J(shuffleOrder(9, 12345)), J(shuffleOrder(9, 2147483648))]; })()`);
      if (!sh[0] || !sh[1] || !sh[2] || sh[3] !== '[0,1,2,3,4]') out.push('shuffleOrder: ' + JSON.stringify(sh));
      await ss(`(delete SCR.dur.set, 0)`);
      await ss(`(itemAct('scAdd', 'videos/c.webm', '${sid}'), setRec('${sid}', { loop: 'all', play: { i: 1, on: false, t: 0, at: 1 } }), 0)`);
      const u0 = await ss('UNDO.length');
      const was = await ss(`scrPath(${I}.rec, scrState(${I}).i)`);
      await ss(`(itemAct('scShuffle', 'on', '${sid}'), 0)`);
      const s1 = await ss(`(() => { const r = ${I}.rec, S = scrState(${I}); return [r.shuffle, JSON.stringify(scrOrder(r)) === JSON.stringify(shuffleOrder(3, r.shuffle)), scrPath(r, S.i), UNDO.length]; })()`);
      if (!Number.isInteger(s1[0]) || s1[0] < 1 || !s1[1] || s1[2] !== was || s1[3] !== u0 + 1) out.push('Shuffle on: ' + JSON.stringify([s1, was, u0]));
      const seen = await ss(`(() => { const o = [], r = ${I}.rec; for (let k = 0; k < 3; k++) { o.push(scrPath(r, k)); } return [o, JSON.stringify(scrOrder(r)), r.list]; })()`);
      if (new Set(seen[0]).size !== 3 || JSON.stringify(seen[0]) !== JSON.stringify(JSON.parse(seen[1]).map(k => seen[2][k]))) out.push('the order the entries play in: ' + JSON.stringify(seen));
      await ss(`(itemAct('scShuffle', 'off', '${sid}'), 0)`);
      const s2 = await ss(`(() => [${I}.rec.shuffle, scrPath(${I}.rec, scrState(${I}).i)])()`);
      if (s2[0] !== undefined || s2[1] !== was) out.push('Shuffle off: ' + JSON.stringify([s2, was]));
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    await step('studio screens: hidden by a trigger cube it pauses and is silent, shown again it is back at the play state\'s moment; at most 4 play on a page (2 in a headset), the rest show their card', async () => {
      if (!sp) return;
      const ss = mkT(sp), out = [];
      const I = `STU.items.get('${sid}')`;
      // (the real clock and frames again; a list of one entry, playing from now)
      await ss(`(screenClock = window.__ck, window.__fr = (n = 2) => { for (let k = 0; k < n; k++) itemsStep(0.1, performance.now()); }, GL.renderer.setAnimationLoop(frame), HOST.audio.mute(false), setRec('${sid}', { list: ['videos/a.webm'], loop: 'all', shuffle: undefined, sync: undefined, ctl: undefined, play: { i: 0, on: true, t: 0, at: Math.round(screenClock()) } }), putItem('hid001', 'c', norm('c', { name: 'Hide', p: [0, 1.6, 12], size: [2, 2, 2], hide: ['${sid}'] })), 0)`);
      if (!await until(sp, `(() => { const s = STUDIO.screen('${sid}'); return !!(s.el && !s.el.paused && s.el.currentTime > 0.3 && s.el.volume > 0.5); })()`, 60000)) { out.push('it did not play: ' + JSON.stringify(await ss(`STUDIO.screen('${sid}')`))); errors.push(...out.map(b => 'studio screens: ' + b)); return; }
      await ss(`(shownFor([0, 1.6, 12]), 0)`);
      if (!await until(sp, `(() => { const s = STUDIO.screen('${sid}'); return s.shown === false && s.el.paused && s.el.volume === 0; })()`, 15000)) out.push('hidden by the cube, it went on: ' + JSON.stringify(await ss(`STUDIO.screen('${sid}')`)));
      await sp.waitForTimeout(1500);
      const t0 = await ss(`STUDIO.screen('${sid}').t`);
      await ss(`(shownFor(null), 0)`);
      if (!await until(sp, `(() => { const s = STUDIO.screen('${sid}'); return s.shown && !s.el.paused && s.el.volume > 0.5 && Math.abs(s.el.currentTime - s.t) < 0.6; })()`, 30000)) out.push('shown again, it is not at the play state\'s moment: ' + JSON.stringify(await ss(`STUDIO.screen('${sid}')`)));
      else if (!(t0 > 1.4)) out.push('the play state did not go on while it was hidden: ' + t0);
      // (the limit: five playing on a page, the nearest four draw; one in a headset: two; the others' play state goes on)
      const lim = await ss(`(() => {
        const ids = [];
        for (let k = 0; k < 4; k++) { const id = 'lim00' + k; putItem(id, 'v', norm('v', { name: 'Far ' + k, p: [20 + k * 3, 1.6, 20], list: ['videos/c.webm'], play: { i: 0, on: true, t: 0, at: Math.round(screenClock()) } })); ids.push(id); }
        const c = GL.camera.getWorldPosition(new THREE.Vector3()), dist = id => STU.items.get(id).holder.getWorldPosition(new THREE.Vector3()).distanceTo(c);
        return ids.concat('${sid}').map(id => [id, +dist(id).toFixed(1)]);
      })()`);
      await sp.waitForTimeout(600);
      const ov = await ss(`(() => { __fr(3); const L = [...STU.items.values()].filter(it => it.kind === 'v'), o = L.filter(it => it.over).map(it => it.id), pl = L.filter(it => scrState(it).on && !it.over).length;
        const far = L.find(it => it.over); return { over: o.length, playing: pl, card: far ? STUDIO.screen(far.id).card : null, still: far ? scrState(far).on : null, cardText: far ? far.look.cardSig : '' }; })()`);
      if (ov.over !== 1 || ov.playing !== 4 || !ov.card || !ov.still || !/Too many videos playing here/.test(ov.cardText)) out.push('the limit of 4 on a page: ' + JSON.stringify([ov, lim]));
      const xl = await ss(`(() => { const L = [...STU.items.values()].filter(it => it.kind === 'v' && scrState(it).on); const keep = XR.on; XR.on = true; const r = Object.getOwnPropertyDescriptor(GL.renderer.xr, 'isPresenting'); GL.renderer.xr.isPresenting = true; XR.head.set(0, 1.6, 0); try { triggerStep(performance.now()); screensStep(false, performance.now(), 0.05); } finally { GL.renderer.xr.isPresenting = false; XR.on = keep; }
        return [L.filter(it => it.over).length, L.filter(it => !it.over).length]; })()`);
      if (xl[0] !== 3 || xl[1] !== 2) out.push('the limit of 2 in a headset: ' + JSON.stringify(xl));
      await ss(`(XR.on = false, GL.renderer.xr.isPresenting = false, shownFor(null), removeItem('hid001'), [...STU.items.keys()].filter(i => /^lim00/.test(i)).forEach(removeItem), GL.renderer.setAnimationLoop(null), 0)`);
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    await step('studio screens: sync own acts on this device only (the record\'s play and volume unchanged), who may use the controls (only while editing: refused; Anyone: editing off works, a locked story refuses), a visitor\'s kiosk', async () => {
      if (!sp) return;
      const ss = mkT(sp), out = [];
      const I = `STU.items.get('${sid}')`, J = `JSON.stringify`;
      await ss(HOLD);
      await ss(`(setRec('${sid}', { list: ['videos/a.webm', 'videos/b.webm', 'videos/c.webm'], loop: 'all', shuffle: undefined, sync: undefined, ctl: undefined, play: { i: 0, on: false, t: 0, at: 1000000 } }), setEdit(true), select('${sid}'), __fr(2), 0)`);
      const sh0 = await ss(`${J}(collabState()['v.${sid}'].play)`);
      await ss(`(itemAct('scSync', 'own', '${sid}'), 0)`);
      const o1 = await ss(`(() => { const it = ${I}; scrPress(it, 'next'); scrPress(it, 'vol', -0.25); return [it.rec.sync, ${J}(it.rec.play), it.rec.vol, it.own.i, it.own.on, it.ownVol, STUDIO.screen('${sid}').own, STUDIO.screen('${sid}').vol, ${J}(collabState()['v.${sid}'].play)]; })()`);
      if (o1[0] !== 'own' || o1[1] !== sh0 || o1[2] !== 1 || o1[3] !== 1 || o1[5] !== 0.75 || !o1[6] || o1[7] !== 0.75 || o1[8] !== sh0) out.push('sync own: ' + JSON.stringify(o1) + ' shared play ' + sh0);
      await ss(`(itemAct('scSync', 'all', '${sid}'), 0)`);
      const o2 = await ss(`(() => [${I}.rec.sync, STUDIO.screen('${sid}').own, STUDIO.screen('${sid}').i, ${I}.rec.play.on, ${I}.rec.play.i, !!${I}.own])()`);
      if (o2[0] !== undefined || o2[1] || o2[2] !== 1 || o2[3] !== false || o2[4] !== 1 || o2[5]) out.push('back to everyone (a fresh paused state at this device\'s entry, never a stale one): ' + JSON.stringify(o2));
      // who may use the controls
      const c1 = await ss(`(() => { setEdit(false); const it = ${I}, p0 = ${J}(it.rec.play), a = [scrCan(it), screenBarPress('${sid}', 'play'), SCR_ACT.scPlay(), ${J}(it.rec.play) === p0]; setEdit(true); return a; })()`);
      if (c1[0] || c1[1] || !c1[3]) out.push('only while editing, not editing: ' + JSON.stringify(c1));
      await ss(`(itemAct('scCtl', 'any', '${sid}'), 0)`);
      const c2 = await ss(`(() => { setEdit(false); const it = ${I}, a = [it.rec.ctl, scrCan(it), screenBarPress('${sid}', 'play'), it.rec.play.on]; select('${sid}'); SCR_ACT.scNext(); a.push(it.rec.play.i, editOn(), UNDO.length);
        const lv = HOST.collab.live, ls = HOST.collab.stationLock; HOST.collab.live = () => ({ story: XR_HERE, id: 'zz' }); HOST.collab.stationLock = () => true;
        try { a.push(scrCan(it), screenBarPress('${sid}', 'play')); } finally { HOST.collab.live = lv; HOST.collab.stationLock = ls; }
        setEdit(true); return a; })()`);
      if (c2[0] !== 'any' || !c2[1] || !c2[2] || c2[3] !== true || c2[4] !== 2 || c2[5] || c2[7] || c2[8]) out.push('Anyone, editing off: ' + JSON.stringify(c2));
      // a visitor's kiosk (&visit: no editing at all): a screen whose record says Anyone, and one that does not
      const vp = await mk('&visit');
      if (!vp) out.push('the visitor page did not load');
      else {
        const vs = mkT(vp);
        await vs(FILES);
        const v = await vs(`(() => { const s = collabState(); s['v.vis001'] = { name: 'Open', p: [0, 1.6, -2], list: ['videos/a.webm'], ctl: 'any' }; s['v.vis002'] = { name: 'Closed', p: [2, 1.6, -2], list: ['videos/a.webm'] }; collabApply(s);
          const a = STU.items.get('vis001'), b = STU.items.get('vis002'); return [editOn(), OPT.visit, !!a, !!b, scrCan(a), scrCan(b), screenBarPress('vis001', 'play'), screenBarPress('vis002', 'play'), a.rec.play && a.rec.play.on, b.rec.play]; })()`);
        if (v[0] || !v[1] || !v[2] || !v[3] || !v[4] || v[5] || v[6] !== true || v[7] !== false || v[8] !== true || v[9] !== undefined) out.push('a visitor\'s kiosk: ' + JSON.stringify(v));
        await vp.close();
      }
      await ss(`(setRec('${sid}', { ctl: undefined, play: undefined }), screenClock = window.__ck, 0)`);
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    await step('studio screens: the element survives the sound context going null and back (not remade), a renewed link for the same file sets its moment again, back to everyone writes a fresh paused state', async () => {
      if (!sp) return;
      const ss = mkT(sp), out = [], I = `STU.items.get('${sid}')`;
      await ss(HOLD);
      await ss(`(setRec('${sid}', { list: ['videos/a.webm', 'videos/b.webm'], loop: 'all', sync: undefined, play: { i: 0, on: true, t: 0, at: screenClock() } }), setEdit(false), __fr(4), 0)`);
      const r = await ss(`(async () => {
        const it = ${I}, A = HOST.audio, fx = A.fx, a0 = it.sv;
        if (!a0) return { none: true };
        const was = A.fx; A.fx = () => null;
        try { screensStep(false, performance.now(), 0.05); screensStep(false, performance.now(), 0.05); } finally { A.fx = was; }
        const same = it.sv === a0, silent = a0.el.muted;
        screensStep(false, performance.now(), 0.05);
        const back = it.sv === a0;
        a0.url = 'stale'; a0.need = false; screensStep(false, performance.now(), 0.05);
        const need = a0.need === true;
        return { same, silent, back, need, old: it.svOld === null || it.svOld === undefined };
      })()`);
      if (r.none || !r.same || !r.silent || !r.back || !r.need) out.push('context null and back, a new link: ' + JSON.stringify(r));
      await ss(`(setEdit(true), select('${sid}'), setRec('${sid}', { play: { i: 0, on: true, t: 0, at: Math.round(screenClock()) } }), itemAct('scSync', 'own', '${sid}'), scrPress(${I}, 'next'), itemAct('scSync', 'all', '${sid}'), 0)`);
      const f = await ss(`(() => { const it = ${I}; return [it.rec.play.on, it.rec.play.i, !!it.own]; })()`);
      if (f[0] !== false || f[1] !== 1 || f[2]) out.push('back to everyone: ' + JSON.stringify(f));
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    await step('studio screens: norm\'s rules, layout.json without play (and read back paused), Unsaved changes leaves play out, state() with play and back', async () => {
      if (!sp) return;
      const ss = mkT(sp), out = [];
      const r = await ss(`(() => {
        const J = JSON.stringify, V = x => norm('v', Object.assign({ p: [0, 1, 0], list: ['videos/a.webm'] }, x)), A = V({});
        const o = [];
        o.push(J(A), V({ w: 99 }).w, V({ w: 0.01 }).w, V({ w: 'x' }), V({ list: [] }), V({ list: 'a.webm' }), V({ list: ['a.webm', 'models/x.glb', 'sounds/t.wav', '../x.webm', 3] }).list, V({ list: Array.from({ length: 60 }, (_, i) => 'v' + i + '.mp4' ) }).list.length,
          V({ look: 'audio' }).name, V({ look: 'tv' }), V({ loop: 'one' }).loop, V({ loop: 'twice' }), V({ shuffle: 5 }).shuffle, V({ shuffle: 0 }), V({ shuffle: 1.5 }), V({ shuffle: 2147483648 }).shuffle, V({ shuffle: 2147483649 }), 'shuffle' in V({ shuffle: null }),
          V({ vol: 9 }).vol, V({ vol: -1 }).vol, V({ r: 99 }).r, V({ r: 0 }).r, V({ sync: 'own' }).sync, V({ sync: 'all' }), 'sync' in V({ sync: null }), V({ ctl: 'any' }).ctl, V({ ctl: 'yes' }), V({ shows: 'ar' }).shows, V({ shows: 'x' }), V({ locked: true }).locked, V({ locked: 1 }),
          J(V({ play: { i: 9, on: true, t: 1.23456, at: 5.4 } }).play), V({ play: { i: -1, on: true, t: 0, at: 0 } }), V({ play: { i: 0, on: 1, t: 0, at: 0 } }), V({ play: [] }), V({ q: [0, 0, 0, 0] }), 'play' in V({ play: null }), V({ list: ['a.mp4', 'b.mp3'] }).list.length);
        return o;
      })()`);
      const want = [r[0]];
      void want;
      const exp = ['{"name":"Screen","p":[0,1,0],"q":[0,0,0,1],"w":1.6,"look":"screen","list":["videos/a.webm"],"loop":"all","vol":1,"r":3}', 20, 0.2, null, null, null, ['a.webm', 'sounds/t.wav'], 50, 'Audio player', null, 'one', null, 5, null, null, 2147483648, null, false,
        2, 0, 20, 0.1, 'own', null, false, 'any', null, 'ar', null, true, null, '{"i":0,"on":true,"t":1.235,"at":5}', null, null, null, null, false, 2];
      if (JSON.stringify(r) !== JSON.stringify(exp)) out.push('norm\'s rules: ' + JSON.stringify(r.map((v, i) => JSON.stringify(v) === JSON.stringify(exp[i]) ? '=' : [i, v, exp[i]]).filter(x => x !== '=')));
      // layout.json without play, read back paused; Unsaved changes ignores play (a press) and sees every other change; the state has play and gives it back
      const l = await ss(`(() => {
        const J = JSON.stringify, it = STU.items.get('${sid}');
        setRec('${sid}', { list: ['videos/a.webm', 'videos/b.webm'], shuffle: undefined, sync: undefined, loop: 'all', ctl: 'any', play: { i: 1, on: true, t: 3, at: 123456 } });
        const k0 = keyOf(), L = layoutOut(), sc = L.screens.find(x => x.id === '${sid}'), back = readLayout(JSON.parse(J(L))), b = back.items.find(x => x.id === '${sid}');
        scrWrite(it, { i: 0, on: false, t: 1, at: 99 }); const k1 = keyOf();
        setRec('${sid}', { w: 2.2 }); const k2 = keyOf(); setRec('${sid}', { w: 1.6 });
        const s = collabState(), a = J(s); collabApply(JSON.parse(a));
        const st = s['v.${sid}'];
        const old = readLayout({ studio: 1, objects: [], screens: [{ id: 'aaaaaa', p: [0, 0, 0], list: ['videos/a.webm'], play: { i: 0, on: true, t: 0, at: 1 } }, { id: 'bbbbbb', p: [0, 0, 0], list: [] }] });
        return [!!sc, 'play' in sc, sc.ctl, sc.list.length, back.bad, b && 'play' in b.rec, b && b.rec.ctl, k0 === k1, k0 !== k2, st.play && st.play.i, J(collabState()) === a, J(STU.items.get('${sid}').rec.play), old.items.length, old.bad, 'play' in old.items[0].rec];
      })()`);
      if (JSON.stringify(l) !== '[true,false,"any",2,0,false,"any",true,true,0,true,"{\\"i\\":0,\\"on\\":false,\\"t\\":1,\\"at\\":99}",1,1,false]') out.push('layout.json, Unsaved changes and the state: ' + JSON.stringify(l));
      // a layout with no screens reads as before (no `screens` key written for none), and a screen\'s Undo never takes a press back
      const u = await ss(`(() => { const it = STU.items.get('${sid}'); scrWrite(it, { i: 0, on: true, t: 2, at: 500 }); setEdit(true); itemAct('scLoop', 'one', '${sid}'); scrWrite(it, { i: 1, on: true, t: 4, at: 800 }); undo(); return [it.rec.loop, JSON.stringify(it.rec.play)]; })()`);
      if (u[0] !== 'all' || u[1] !== '{"i":1,"on":true,"t":4,"at":800}') out.push('Undo and the play state: ' + JSON.stringify(u));
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    await step('studio screens: the headset\'s card (its rows pressed through the panel\'s regions: play, next, a playlist entry, loop, shuffle, look, width) and a screen\'s bar pressed by the headset\'s trigger', async () => {
      if (!sp) return;
      const ss = mkT(sp), out = [];
      const I = `STU.items.get('${sid}')`;
      await ss(`(screenClock = window.__ck, setRec('${sid}', { list: ['videos/a.webm', 'videos/b.webm', 'videos/c.webm'], loop: 'all', shuffle: undefined, ctl: undefined, sync: undefined, look: 'screen', w: 1.6, play: { i: 0, on: false, t: 0, at: 1 } }), GL.renderer.setAnimationLoop(null), 0)`);
      const xr = await ss(`(() => {
        XR.on = true;
        const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
        const press = id => { for (let off = 0; off < 9000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
        select('${sid}'); setEdit(true); X.tab = 'item'; X.scroll = {}; draw();
        const it = ${I}, o = [], J = JSON.stringify;
        o.push(press('sc:play'), it.rec.play.on, press('sc:next'), it.rec.play.i, press('sc:go:2'), it.rec.play.i, press('sc:loop:one'), it.rec.loop, press('sc:shuf'), !!it.rec.shuffle, press('sc:look:audio'), it.rec.look, press('sc:w:+'), it.rec.w, press('sc:sync:own'), it.rec.sync, press('sc:ctl:any'), it.rec.ctl);
        o.push(press('sc:vol:+'), it.rec.vol);
        XR.on = false; select(''); X.tab = 'scene'; renderPanes();
        return o;
      })()`);
      if (JSON.stringify(xr) !== '[true,true,true,1,true,2,true,"one",true,true,true,"audio",true,1.8,true,"own",true,"any",true,1.25]') out.push('the headset\'s card rows: ' + JSON.stringify(xr));
      // (the headset's trigger on a bar: a ray hit of kind bar, pressed by xrPress as a controller\'s trigger is; no selection, no Undo step; a ray on a screen or its bar lights the bar)
      await ss(`(setRec('${sid}', { look: 'screen', sync: undefined, shuffle: undefined, ctl: 'any', play: { i: 0, on: false, t: 0, at: 1 } }), setEdit(false), select(''), window.__T = 2e6, screenClock = () => window.__T, 0)`);
      await ss(HOLD);
      const bp = await ss(`(() => {
        const it = ${I}, o = [], u0 = UNDO.length; XR.on = true; XR.stories = false;
        const c = it.holder.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(it.holder.quaternion);
        XR.raycaster.set(c.clone().addScaledVector(n, 1.5), n.clone().negate());
        screenRay(XR.raycaster, performance.now()); __fr(2); o.push(it.look.bar.visible);
        const h = screenRay(__ray('${sid}', 'next'), performance.now()), fake = { hover: { kind: 'bar', id: h.id, key: h.key, frac: h.frac, point: h.point }, press: null, i: 0, src: {} };
        xrPress(fake); o.push(h.key, fake.press && fake.press.kind, it.rec.play.i, STU.sel, UNDO.length === u0);
        const hs = screenRay(__ray('${sid}', 'seek', 0.5), performance.now()); o.push(hs.key, hs.frac);
        XR.on = false; return o;
      })()`);
      if (bp[0] !== true || bp[1] !== 'next' || bp[2] !== 'bar' || bp[3] !== 1 || bp[4] !== '' || bp[5] !== true || bp[6] !== 'seek' || Math.abs(bp[7] - 0.5) > 0.02) out.push('the headset\'s trigger on a bar: ' + JSON.stringify(bp));
      await ss(`(screenClock = window.__ck, 0)`);
      if (out.length) errors.push(...out.map(b => 'studio screens: ' + b));
    });
    await step('studio screens: two pages at a pretend circle share the play state (the state carried from one to the other as the shell carries it: collabState and collabApply), a press on the other going back; sync own stays on each page', async () => {
      const pa = await mk('&edit'), pb = await mk('');
      if (!pa || !pb) { errors.push('studio screens: the two pages did not load'); return; }
      const a = mkT(pa), b = mkT(pb), out = [], J = JSON.stringify;
      for (const [s, p] of [[a, pa], [b, pb]]) { await s(FILES); await s(`(screenClock = () => 3e6 + (window.__d || 0), GL.renderer.setAnimationLoop(null), window.__fr = (n = 2) => { for (let k = 0; k < n; k++) itemsStep(0.1, performance.now()); }, SCR.dur.set('videos/a.webm', 6), SCR.dur.set('videos/b.webm', 2), 0)`); void p; }
      const id = await a(`(setEdit(true), addScreen('screen'))`);
      await a(`(itemAct('scAdd', 'videos/b.webm', '${id}'), itemAct('scCtl', 'any', '${id}'), 0)`);
      const carry = async (from, to) => { const s = await from(`collabState()`); await to(`(collabApply(${J(s)}), 0)`); return s; };
      const view = s => s(`(() => { const x = STUDIO.screen('${id}'); return x ? [x.i, x.on, +x.t.toFixed(3), x.own, x.rec.ctl || ''] : null; })()`);
      await a(`scrPress(STU.items.get('${id}'), 'play')`);
      const s1 = await carry(a, b);
      const v1 = [await view(a), await view(b)];
      if (!v1[1] || J(v1[0]) !== J(v1[1]) || !v1[1][1] || J(s1['v.' + id].play) !== '{"i":0,"on":true,"t":0,"at":3000000}') out.push('the play state on the other page: ' + J(v1) + ' ' + J(s1['v.' + id].play));
      await a(`(window.__d = 1500, 0)`); await b(`(window.__d = 1500, 0)`);
      const v2 = [await view(a), await view(b)];
      if (J(v2[0]) !== J(v2[1]) || Math.abs(v2[1][2] - 1.5) > 1e-6) out.push('the same moment on both: ' + J(v2));
      await a(`scrPress(STU.items.get('${id}'), 'next')`);
      await carry(a, b);
      const v3 = [await view(a), await view(b)];
      if (J(v3[0]) !== J(v3[1]) || v3[1][0] !== 1) out.push('Next on one page: ' + J(v3));
      // (the other page presses it, its record Anyone: its press goes back as the room would take it)
      await b(`(screenBarPress('${id}', 'play'), 0)`);
      const back = await carry(b, a);
      const v4 = [await view(a), await view(b)];
      if (J(v4[0]) !== J(v4[1]) || v4[1][1] !== false || J(back['v.' + id].play) !== await a(`JSON.stringify(STU.items.get('${id}').rec.play)`)) out.push('a press on the other page: ' + J(v4));
      // (no ping-pong: the page that took the state gives back the same)
      const e1 = J(await b(`collabState()['v.${id}']`)), e2 = J(await a(`collabState()['v.${id}']`));
      if (e1 !== e2) out.push('the state given back differs: ' + e1 + ' vs ' + e2);
      // sync own: each page its own, the record's play untouched, the other page not moved
      await a(`(itemAct('scSync', 'own', '${id}'), 0)`);
      await carry(a, b);
      const o0 = J((await b(`collabState()['v.${id}']`)).play);
      await b(`(scrPress(STU.items.get('${id}'), 'next'), 0)`);
      const o1 = await b(`(() => [JSON.stringify(collabState()['v.${id}'].play), STUDIO.screen('${id}').own, STUDIO.screen('${id}').i, STU.items.get('${id}').rec.sync])()`);
      await carry(b, a);
      const o2 = await view(a);
      if (o1[0] !== o0 || !o1[1] || o1[2] === undefined || o1[3] !== 'own' || o2[3] !== true) out.push('sync own on the other page: ' + J([o0, o1, o2]));
      const ia = await a(`STUDIO.screen('${id}').i`), ib = await b(`STUDIO.screen('${id}').i`);
      if (ia !== 0 && ia !== 1) out.push('page A\'s own entry: ' + ia);
      if (ib !== (ia === 0 ? 1 : 0) && ib !== 1) out.push('the pages\' own entries: ' + J([ia, ib]));
      await pa.close(); await pb.close();
      if (out.length) errors.push(...out.map(b2 => 'studio screens: ' + b2));
    });
  }
});
// Link cards (v297; the owner, 6 December 2026: "just one card with a test for now, can go to stories.lbi-netmed.com for
// now, should be placeable like a story card now but different look since its a link"; docs/agents/studio.md, "Link cards";
// docs/agents/shell.md, "Links out of the app"): the shell's gate's address rule the same text in index.html and
// tools/packages/check.mjs and both copies giving one list's verdicts; a refused address opening nothing and saying so; a
// page's click on the test scene's card opening the stories' site in a new tab (the opener cleared), nothing of it in the
// room's state; a visitor (&visit) pressing it too, offered no editing; a card added, moved, sized, turned, saved
// (layout.json) and read back, a refused address never kept, both faces read the right way round, at most 20 a scene, a
// typed draft let go by Undo; a pretend headset off the origin pressing twice (the first asks on the card's bottom line for
// its 8 s, waited for; a trigger held past them opens nothing), the page opened, the session ended by the shell (AR's
// ladder not stepped down, also for a session younger than 1.5 s), the place kept and Enter AR to continue bringing the
// scene back, also after a reload; another story letting the keep go; the hello story paused by a link and playing on after
// Enter AR to continue; #linkend=keep keeping the session and the story playing; the bench refusing. The stories' site is answered by the test (nothing leaves the machine)
block('studio links', async () => {
  const fs = await import('node:fs'), path = await import('node:path'), { fileURLToPath } = await import('node:url');
  const root = path.resolve(path.dirname(fileURLToPath(SMOKE_URL)), '..'), SITE = 'https://stories.lbi-netmed.com/';
  const SCN = base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=links';
  const lctx = await browser.newContext({ viewport: { width: 1000, height: 640 } });
  await lctx.route('https://stories.lbi-netmed.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Network stories</title><p>the test\'s page</p>' }));
  await lctx.route('https://example.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>x</title>' }));
  const lp = await lctx.newPage();
  const lerr = [];
  lp.on('pageerror', e => lerr.push(e.stack || e.message));
  const lcons = [];
  lp.on('console', m => { lcons.push(m.text()); if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) lerr.push(m.text()); });
  const bad = (list, who) => { if (list.length) errors.push(...list.map(b => 'studio links: ' + (who ? who + ': ' : '') + b)); };
  const J = JSON.stringify, P = (pg, src) => pg.evaluate(s => HOST.cur.peek(s), src);
  const open = async (pg, hash) => {
    await pg.goto('about:blank');
    await pg.goto(SCN + (hash || ''));
    await pg.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    return pg.waitForFunction(() => HOST.cur.peek('STUDIO.ready() && STU.items.has("lnk001") && STUDIO.link("lnk001").draws > 0'), null, { timeout: 60000 }).then(() => true, () => false);
  };
  // the card's middle on the page (its holder projected)
  const cardAt = (pg, id) => P(pg, `(() => { GL.world.updateMatrixWorld(true); const v = STU.items.get(${J(id || 'lnk001')}).holder.getWorldPosition(new THREE.Vector3()).project(GL.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; })()`);
  const facing = pg => P(pg, '(orbit.cur = [0, 5, 1.6, 0, 1.4, -1.6], orbit.to = null, 0)');
  // a popup (a new page of the context) within ms, or null
  const popup = ms => lctx.waitForEvent('page', { timeout: ms || 6000 }).catch(() => null);

  await step('studio links: the gate\'s address rule is the same text in index.html and tools/packages/check.mjs, and both copies give one list\'s verdicts (https only, 2,000 characters, no name or password, no parameter named like a token, key, password, secret or signature, none starting x-amz-)', async () => {
    const out = [];
    const cut = t => { const a = t.indexOf('// link-rule:start'), b = t.indexOf('// link-rule:end'); return a < 0 || b < a ? null : t.slice(a, b).split('\n').map(l => l.trim()).filter(Boolean).join('\n'); };
    const A = cut(fs.readFileSync(path.join(root, 'index.html'), 'utf8')), B = cut(fs.readFileSync(path.join(root, 'tools/packages/check.mjs'), 'utf8'));
    if (!A || !B) { out.push('a copy has no link-rule marks: ' + J([!!A, !!B])); bad(out); return; }
    if (A !== B) out.push('the two copies differ');
    const nodeWhy = new Function(B + '\nreturn linkWhy;')();
    const LIST = [
      [SITE, true], ['https://stories.lbi-netmed.com/#airports&t=60', true], ['https://example.com/a/b?q=protein&page=2#top', true], ['https://example.com/?monkey=1&keyboard=2', true],
      ['http://stories.lbi-netmed.com/', false], ['javascript:alert(1)', false], ['data:text/html,hi', false], ['//example.com/', false], ['ftp://example.com/', false], ['', false], [null, false],
      ['https://user:pass@example.com/', false], ['https://user@example.com/', false], ['https://example.com/?token=1', false], ['https://example.com/?access_token=1', false],
      ['https://example.com/?apiKey=1', false], ['https://example.com/?api-key=1', false], ['https://example.com/?key=1', false], ['https://example.com/?password=1', false], ['https://example.com/?pwd=1', false],
      ['https://example.com/?client_secret=1', false], ['https://example.com/?signature=1', false], ['https://example.com/?sig=1', false], ['https://example.com/?X-Amz-Date=1', false], ['https://example.com/?x-amz-credential=1', false],
      ['https://example.com/#id_token=1', false], ['https://example.com/?a=1&Token=2', false], ['https://example.com/%3Ftoken', true], ['https://example.com/?%74oken=1', false],
      ['https://example.com/ a', false], ['https://example.com/\\a', false], ['https://example.com/' + 'a'.repeat(1990), false], ['https://example.com/' + 'a'.repeat(1980), true],
      // (the review's: ; as a separator, plurals and numbered names, authorization and bearer, direction and unseen characters)
      ['https://example.com/?a=1;token=2', false], ['https://example.com/?q=a;b', true], ['https://example.com/?tokens=1', false], ['https://example.com/?secrets=1', false],
      ['https://example.com/?password2=1', false], ['https://example.com/?pass2=1', false], ['https://example.com/?key2=1', false], ['https://example.com/?authorization=1', false],
      ['https://example.com/?bearer=1', false], ['https://example.com/a‮b', false], ['https://example.com/a​b', false], ['https://example.com/a⁦b', false],
      ['https://example.com/?tokenizer=1&passage=2&compass=3&keynote=4', true], ['https://localhost/', true], ['https://192.168.1.2/', true],
    ];
    await lp.goto(base + 'index.html');
    await lp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.link, null, { timeout: 30000 });
    const pw = await lp.evaluate(L => L.map(([u]) => HOST.link.why(u)), LIST);
    LIST.forEach(([u, ok], i) => {
      const n = nodeWhy(u), w = pw[i], show = String(u).slice(0, 60);
      if (!!n === ok || !!w === ok) out.push(`${show}: ${ok ? 'refused' : 'taken'} (node ${J(n)}, page ${J(w)})`);
      if (n !== w) out.push(`${show}: the copies disagree (node ${J(n)}, page ${J(w)})`);
    });
    bad(out);
  });

  await step('studio links: a refused address opens nothing and says so on the page; the bench and the performance run open nothing', async () => {
    const out = [];
    const opened = popup(2500);
    const r = await lp.evaluate(() => { const r = HOST.link('http://example.com/?token=abc'); return { r, msg: document.getElementById('xrmsg').textContent, shown: document.getElementById('xrmsg').style.display }; });
    if (r.r.ok || r.r.why !== 'address' || !/not opened/.test(r.msg) || r.shown !== 'block') out.push('refused: ' + J(r));
    if (/abc|token=/.test(r.msg)) out.push('the message names the address: ' + r.msg);
    const b = await lp.evaluate(() => { HOST.benchSoon = true; try { return HOST.link('https://stories.lbi-netmed.com/'); } finally { HOST.benchSoon = false; } });
    if (b.ok || b.why !== 'bench') out.push('the bench: ' + J(b));
    const pr = await lp.evaluate(() => { const was = HOST.perfRun; HOST.perfRun = Object.assign({}, was || {}, { on: () => true }); try { return HOST.link('https://stories.lbi-netmed.com/'); } finally { HOST.perfRun = was; } });
    if (pr.ok || pr.why !== 'bench') out.push('the performance run: ' + J(pr));
    if (await opened) out.push('a page opened');
    bad(out);
  });

  await step('studio links: the test scene\'s card (the stories\' site, its picture) drawn once and not again while nothing changes; a page\'s click opens the site in a new tab, its opener cleared, nothing of it in the room\'s state or a log line', async () => {
    const out = [];
    if (!await open(lp)) { bad(['the links scene did not load']); return; }
    await facing(lp);
    await lp.waitForFunction(() => HOST.cur.peek('(() => { const s = STUDIO.link("lnk001"); return s && s.picture === "ready" && s.linkable; })()'), null, { timeout: 15000 }).catch(() => out.push('its picture never came, or it cannot be pressed'));
    await lp.waitForTimeout(300);
    const s0 = await P(lp, 'STUDIO.link("lnk001")');
    if (!s0 || J(s0.size) !== '[768,480]' || s0.foot[0] !== 'site' || s0.foot[1] !== 'stories.lbi-netmed.com' || !s0.linkable || !s0.panel) out.push('the card: ' + J(s0));
    // (both faces read the right way round from their own side: the back is not mirrored)
    if (s0 && J(s0.faces) !== '[true,true]') out.push('its faces (front, back) read the right way round: ' + J(s0.faces));
    await lp.waitForTimeout(1200);
    const d1 = (await P(lp, 'STUDIO.link("lnk001")')).draws;
    if (d1 !== s0.draws) out.push(`drawn again while nothing changed (${s0.draws} -> ${d1})`);
    const st0 = await lp.evaluate(() => JSON.stringify(HOST.cur.collab.state())), log0 = lcons.length;
    const at = await cardAt(lp);
    await lp.mouse.move(at[0], at[1]); await lp.waitForTimeout(250);
    const cur = await P(lp, 'GL.canvas.style.cursor');
    if (cur !== 'pointer') out.push('the pointer over it: ' + cur);
    const [pop] = await Promise.all([popup(), lp.mouse.click(at[0], at[1])]);
    if (!pop) out.push('no page opened');
    else {
      await pop.waitForLoadState('domcontentloaded').catch(() => {});
      if (pop.url() !== SITE) out.push('it opened ' + pop.url());
      if (await pop.evaluate(() => window.opener !== null).catch(() => true)) out.push('the new page has an opener');
      await pop.close();
    }
    const st1 = await lp.evaluate(() => JSON.stringify(HOST.cur.collab.state())), lg = await P(lp, 'STUDIO.link("lnk001").log');
    if (st1 !== st0) out.push('the room\'s state changed');
    if (!lg.length || lg[lg.length - 1].what !== 'opened') out.push('its log: ' + J(lg));
    if (lcons.slice(log0).some(t => /stories\.lbi/.test(t))) out.push('a log line names the address: ' + lcons.slice(log0).find(t => /stories\.lbi/.test(t)));
    bad(out);
  });

  await step('studio links: a visitor (&visit) presses it too and is offered no editing (no Add, no inputs; the card\'s acts refused)', async () => {
    const out = [];
    if (!await open(lp, '&visit')) { bad(['the links scene did not load with &visit']); return; }
    await facing(lp);
    const v = await P(lp, '({ edit: editOn(), add: canAdd("k"), visit: !!OPT.visit })');
    if (v.edit || v.add || !v.visit) out.push('editing offered: ' + J(v));
    await P(lp, '(select("lnk001"), X.tab = "item", dirty(true), itemAct("lkCol", "#ff0000", "lnk001"), itemAct("lkWidthD", 1, "lnk001"), 0)');
    await lp.waitForTimeout(300);
    const r = await P(lp, '({ rec: STU.items.get("lnk001").rec, add: !!document.querySelector("[data-act=linkAdd]"), inputs: !!document.querySelector("#stuLinkTo") })');
    if (r.rec.col !== '#46d9ff' || r.rec.w !== 0.64 || r.add || r.inputs) out.push('a visitor edited: ' + J(r));
    const at = await cardAt(lp);
    const [pop] = await Promise.all([popup(), lp.mouse.click(at[0], at[1])]);
    if (!pop) out.push('a visitor\'s click opened nothing'); else { if (pop.url() !== SITE) out.push('it opened ' + pop.url()); await pop.close(); }
    bad(out);
  });

  await step('studio links: a card added (ready to try), moved, sized, turned, coloured, its picture, words and address set, saved as layout.json\'s links and read back the same; a refused address never written or kept; a locked card refuses; Duplicate, a group and Undo; a press while editing selects it', async () => {
    const out = [];
    if (!await open(lp, '&edit')) { bad(['the links scene did not load with &edit']); return; }
    const id = await P(lp, 'addLink()');
    if (!id) { bad(['Add placed no card']); return; }
    const r0 = await P(lp, `STU.items.get(${J(id)}).rec`);
    if (r0.to !== SITE || !r0.title || r0.col !== '#46d9ff' || r0.w !== 0.64) out.push('the added card: ' + J(r0));
    await P(lp, `(change(() => setRec(${J(id)}, { p: [1.25, 1.5, -2], q: [0, 0, 0, 1] })), itemAct('lkWidthD', 0.1, ${J(id)}), itemAct('turn', null, ${J(id)}), itemAct('lkCol', '#7ae582', ${J(id)}), itemAct('lkPic', 'card.png', ${J(id)}), 0)`);
    // the words and address through the page's inputs: a refused one is said and not written, a taken one written with Use these
    await P(lp, `(select(${J(id)}), X.tab = 'item', dirty(true), 0)`);
    await lp.waitForSelector('#stuLinkTo', { timeout: 5000 });
    await lp.fill('#stuLinkTo', 'https://example.com/?api_key=secret1');
    await lp.waitForTimeout(250);
    const said = await lp.evaluate(() => [...document.querySelectorAll('#pane-item p')].map(e => e.textContent).join(' | '));
    if (!/Not taken: a parameter named like a password, key or token/.test(said)) out.push('a refused address is not said: ' + said.slice(0, 300));
    if (!await lp.evaluate(() => document.querySelector('[data-act="i:lkSave"]').disabled)) out.push('Use these offered for a refused address');
    await P(lp, `itemAct('lkSave', '', ${J(id)})`);
    if ((await P(lp, `STU.items.get(${J(id)}).rec.to`)) !== SITE) out.push('a refused address was written');
    await lp.fill('#stuLinkTo', 'https://example.com/page');
    await lp.fill('#stuLinkTitle', 'Another page');
    await lp.fill('#stuLinkText', 'Its words');
    await lp.waitForTimeout(250);
    await lp.click('[data-act="i:lkSave"]');
    const r1 = await P(lp, `STU.items.get(${J(id)}).rec`);
    if (r1.to !== 'https://example.com/page' || r1.title !== 'Another page' || r1.text !== 'Its words' || r1.col !== '#7ae582' || r1.pic !== 'card.png' || r1.w !== 0.74 || J(r1.p) !== '[1.25,1.5,-2]' || Math.abs(Math.abs(r1.q[1]) - Math.SQRT1_2) > 1e-3) out.push('the card: ' + J(r1));
    // saved and read back: the layout's links, the same records; the room's k.<id>; a refused address in a layout dropped
    const rt = await P(lp, `(() => { const C = v => Array.isArray(v) ? '[' + v.map(C) + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => k + ':' + C(v[k])) + '}' : JSON.stringify(v);
      const L = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(L))), k = back.items.filter(x => x.kind === 'k');
      return { n: (L.links || []).length, same: C(k.map(x => Object.assign({ id: x.id }, x.rec))) === C(L.links), bad: back.bad, key: Object.keys(HOST.cur.collab.state()).filter(x => x.startsWith('k.')).length,
        refused: norm('k', { p: [0, 1, 0], to: 'https://example.com/?token=1', title: 'x' }).to, long: norm('k', { p: [0, 1, 0], title: 'y'.repeat(300) }).title.length, badCol: norm('k', { p: [0, 1, 0], col: 'red' }) }; })()`);
    if (rt.n !== 2 || !rt.same || rt.bad || rt.key !== 2 || rt.refused !== '' || rt.long !== 80 || rt.badCol !== null) out.push('saved and read back: ' + J(rt));
    // the room gives a card (collabApply) and takes it away
    const room = await P(lp, `(() => { const s = JSON.parse(JSON.stringify(HOST.cur.collab.state())); s['k.zzz111'] = Object.assign({}, s['k.' + ${J(id)}], { title: 'From the room' }); HOST.cur.collab.apply(s); const got = STU.items.has('zzz111') && STU.items.get('zzz111').rec.title; delete s['k.zzz111']; HOST.cur.collab.apply(s); return [got, STU.items.has('zzz111')]; })()`);
    if (room[0] !== 'From the room' || room[1]) out.push('from the room: ' + J(room));
    // locked in place: not sized or turned; Duplicate: a copy beside it, not locked
    const lk = await P(lp, `(() => { change(() => setRec(${J(id)}, { locked: true })); const r = JSON.stringify(STU.items.get(${J(id)}).rec); itemAct('lkWidthD', 0.1, ${J(id)}); itemAct('turn', null, ${J(id)}); const kept = JSON.stringify(STU.items.get(${J(id)}).rec) === r;
      const n0 = countOf('k'); itemAct('dup', null, ${J(id)}); const cp = [...STU.items.values()].find(x => x.kind === 'k' && x.id !== ${J(id)} && x.id !== 'lnk001');
      return { kept, n: countOf('k') - n0, copy: cp && { to: cp.rec.to, title: cp.rec.title, locked: !!cp.rec.locked } }; })()`);
    if (!lk.kept || lk.n !== 1 || !lk.copy || lk.copy.to !== 'https://example.com/page' || lk.copy.locked) out.push('locked and duplicated: ' + J(lk));
    // (a draft typed, then Undo takes the words back: the draft is let go, and Use these writes nothing old back)
    await P(lp, `(select(${J(id)}), linkInput('stuLinkTitle', 'Typed, not used'), 0)`);
    const dr0 = await P(lp, `STUDIO.link(${J(id)}).draft`);
    await P(lp, '(undo(), undo(), undo(), 0)');
    if ((await P(lp, `STU.items.get(${J(id)}).rec.to`)) !== SITE) out.push('Undo did not take the words back');
    const dr1 = await P(lp, `(() => { const d = STUDIO.link(${J(id)}).draft; itemAct('lkSave', '', ${J(id)}); const r = STU.items.get(${J(id)}).rec; return { d, title: r.title, to: r.to }; })()`);
    if (!dr0 || dr0.title !== 'Typed, not used' || dr1.d || dr1.title === 'Typed, not used' || dr1.to !== SITE) out.push('a draft kept over Undo: ' + J({ dr0, dr1 }));
    // in a group with the test card: turned about the group's pivot together, the group duplicated with both (three Undo steps)
    const gr = await P(lp, `(() => { const gid = newId(), a0 = JSON.stringify(STU.items.get(${J(id)}).rec.q), b0 = JSON.stringify(STU.items.get('lnk001').rec.p);
      change(() => putItem(gid, 'g', norm('g', { name: 'Two cards', items: [${J(id)}, 'lnk001'] }))); itemAct('turn', null, gid);
      const turned = JSON.stringify(STU.items.get(${J(id)}).rec.q) !== a0 && JSON.stringify(STU.items.get('lnk001').rec.p) !== b0;
      const n0 = countOf('k'); itemAct('dup', null, gid); const n = countOf('k') - n0; undo(); undo(); undo();
      return { turned, n, gone: !STU.items.has(gid), back: JSON.stringify(STU.items.get('lnk001').rec.p) === b0, k: countOf('k') }; })()`);
    if (!gr.turned || gr.n !== 2 || !gr.gone || !gr.back || gr.k !== 2) out.push('in a group: ' + J(gr));
    // a press with editing on selects it, opens nothing
    await P(lp, `(select(''), 0)`); await facing(lp); await lp.waitForTimeout(400);
    const at = await cardAt(lp);
    const [pop] = await Promise.all([popup(2500), lp.mouse.click(at[0], at[1])]);
    if (pop) { out.push('a press while editing opened a page'); await pop.close(); }
    const sel = await P(lp, 'STU.sel');
    if (sel !== 'lnk001') out.push('a press while editing selected ' + J(sel));
    // at most 20 a scene: Add stops at 20 (the Add pane says so), a layout's 21st card is dropped
    const lim = await P(lp, `(() => { let n = 0; while (n < 30 && addLink()) n++; const k = countOf('k'), more = addLink(), full = !canAdd('k');
      const L = layoutOut(), one = L.links[0], links = []; for (let i = 0; i < 21; i++) links.push(Object.assign({}, one, { id: 'lim' + String(i).padStart(3, '0') }));
      const back = readLayout(Object.assign({}, JSON.parse(JSON.stringify(L)), { links }));
      return { k, more, full, read: back.items.filter(x => x.kind === 'k').length, max: LIMITS.k }; })()`);
    if (lim.k !== 20 || lim.more || !lim.full || lim.read !== 20 || lim.max !== 20) out.push('at most 20 link cards: ' + J(lim));
    bad(out);
  });
  bad(lerr, 'page');
  await lctx.close();

  // a pretend headset off the origin (its seat: newContext), AR
  const hctx = await browser.newContext({ viewport: { width: 900, height: 600 } });
  await hctx.addInitScript(FPS_FAKE);
  await hctx.route('https://stories.lbi-netmed.com/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Network stories</title>' }));
  const hp = await hctx.newPage();
  const herr = [];
  hp.on('pageerror', e => herr.push(e.stack || e.message));
  hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) herr.push(m.text()); });
  const hpop = ms => hctx.waitForEvent('page', { timeout: ms || 6000 }).catch(() => null);
  const start = async () => {
    await hp.evaluate(() => HOST.cur.peek('xrStart("immersive-ar")'));
    await hp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
    await hp.evaluate(() => window.__fp.runUntil(null, 400));
    await hp.evaluate(() => HOST.cur.peek('(XR.stories = false, XR.inStory = true, 0)'));
    await hp.evaluate(() => window.__fp.runUntil(null, 200));
  };
  // the right hand 0.8 m in front of the card, pointing at its middle; a press of the trigger as the frame takes it (xrPress)
  const AIM = `(() => { const it = STU.items.get('lnk001'), [a] = XR.ctrls; GL.world.updateMatrixWorld(true);
    const w = it.holder.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(it.holder.getWorldQuaternion(new THREE.Quaternion()));
    a.src = a.src || { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: { axes: [0, 0, 0, 0], buttons: [] } }; a.g.visible = true;
    a.g.matrix.compose(w.clone().addScaledVector(n, 0.8), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), n.clone().negate()), new THREE.Vector3(1, 1, 1));
    xrPoint(a, 0.1); return a.hover && a.hover.kind === 'item' ? a.hover.id : 'none: ' + (a.hover && a.hover.kind); })()`;
  const press = () => hp.evaluate(s => HOST.cur.peek(s), AIM + ` === 'lnk001' && (xrPress(XR.ctrls[0]), true)`);
  const release = () => hp.evaluate(() => HOST.cur.peek('(XR.ctrls[0].g.dispatchEvent({ type: "selectend" }), 0)'));
  const kept = () => hp.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('livePlace')); } catch (e) { return null; } });

  await step('studio links: a pretend headset off the origin: the first press asks on the card (This leaves the headset view: press again) and opens nothing, the asking ends by itself after 8 s; the second opens the page as the trigger comes up, the session ended by the shell (AR not asked for less next time), the place kept, Enter AR to continue brings the scene back', async () => {
    const out = [];
    if (!await open(hp)) { bad(['the links scene did not load'], 'headset'); return; }
    const seat = await hp.evaluate(() => window.__xrSeat && !window.__xrSeat.origin);
    if (!seat) out.push('the pretend headset stands at the origin');
    await start();
    const aim = await hp.evaluate(s => HOST.cur.peek(s), AIM);
    if (aim !== 'lnk001') { bad(['the ray did not find the card: ' + aim], 'headset'); return; }
    const opened1 = hpop(2500);
    await press(); await release();
    const tArm = Date.now();
    await hp.evaluate(() => window.__fp.runUntil(null, 150));
    const a1 = await hp.evaluate(() => HOST.cur.peek('STUDIO.link("lnk001")'));
    if (!a1.armed || a1.foot[0] !== 'arm' || a1.foot[1] !== 'This leaves the headset view: press again') out.push('the first press: ' + J({ armed: a1.armed, foot: a1.foot }));
    if (await opened1) out.push('the first press opened a page');
    if (!await hp.evaluate(() => !!HOST.session)) out.push('the first press ended the session');
    // the asking lasts its 8 s (still there at 6.5 s), then ends by itself (gone at 8.4 s): waited for, not shortened
    await hp.waitForTimeout(Math.max(0, tArm + 6500 - Date.now()));
    await hp.evaluate(() => window.__fp.runUntil(null, 60));
    const a15 = await hp.evaluate(() => HOST.cur.peek('STUDIO.link("lnk001")'));
    if (Date.now() - tArm < 7800 && (!a15.armed || a15.foot[0] !== 'arm')) out.push('the asking ended before its 8 s: ' + J(a15.foot));
    await hp.waitForTimeout(Math.max(0, tArm + 8400 - Date.now()));
    await hp.evaluate(() => window.__fp.runUntil(null, 120));
    const a2 = await hp.evaluate(() => HOST.cur.peek('STUDIO.link("lnk001")'));
    if (a2.armed || a2.foot[0] !== 'site') out.push('the asking did not end after 8 s: ' + J(a2.foot));
    // a second press made in time, its trigger held past the asking's end: the trigger coming up opens nothing (linkRelease
    // checks the asking again; its end moved here to the moment the trigger is held)
    await press(); await release();
    const lg0 = (await hp.evaluate(() => HOST.cur.peek('STUDIO.link("lnk001").log'))).length;
    const heldOpen = hpop(2500);
    await press();
    await hp.evaluate(() => HOST.cur.peek('(LK.armed.set("lnk001", performance.now() - 1), 0)'));
    await release();
    await hp.evaluate(() => window.__fp.runUntil(null, 120));
    const held = await hp.evaluate(() => ({ log: HOST.cur.peek('STUDIO.link("lnk001").log'), session: !!HOST.session }));
    const hpg = await heldOpen;
    if (hpg) { out.push('a trigger held past the asking\'s end opened the page'); await hpg.close(); }
    if (!held.session || held.log.slice(lg0 > 19 ? 0 : lg0).some(e => /^opened/.test(e.what))) out.push('a trigger held past the asking\'s end: ' + J(held));
    // asked again, then the second press: the page opens as the trigger comes up, the session ends
    await press(); await release();
    const steps0 = await hp.evaluate(() => localStorage.getItem('xrSteps'));
    const [pop] = await Promise.all([hpop(), (async () => { await press(); await release(); })()]);
    if (!pop) out.push('the second press opened no page'); else { if (pop.url() !== SITE) out.push('it opened ' + pop.url()); await pop.close(); }
    await hp.waitForFunction(() => !HOST.session, null, { timeout: 8000 }).catch(() => out.push('the session did not end'));
    await hp.waitForTimeout(300);
    const P1 = await kept(), go = await hp.evaluate(() => { const b = document.getElementById('xrgo'); return { hidden: b.hidden, text: b.textContent }; });
    if (!P1 || P1.why !== 'link' || P1.key !== 'studio' || P1.xr !== 'immersive-ar') out.push('the place kept: ' + J(P1 && { why: P1.why, key: P1.key, xr: P1.xr }));
    if (P1 && /stories\.lbi|https:/.test(J(P1).replace(/"state":.*$/, ''))) out.push('the kept place names the address outside the scene\'s state');
    if (go.hidden || go.text !== 'Enter AR to continue') out.push('the page\'s button: ' + J(go));
    const steps1 = await hp.evaluate(() => { try { return JSON.parse(localStorage.getItem('xrSteps')); } catch (e) { return null; } });
    if (steps1 && (steps1.ar || steps1.arNote)) out.push('AR asks for less next time: ' + J(steps1) + ' (before: ' + steps0 + ')');
    const lg = await hp.evaluate(() => HOST.cur.peek('STUDIO.link("lnk001").log'));
    if (!lg.some(e => e.what === 'opened, session ended')) out.push('its log: ' + J(lg));
    // Enter AR to continue: the same scene, in AR, the keep let go
    await hp.click('#xrgo');
    await hp.waitForFunction(() => window.__fp.session && HOST.session === window.__fp.session && window.__fp.session.cbs.size, null, { timeout: 20000 }).catch(() => out.push('Enter AR to continue started no session'));
    await hp.evaluate(() => window.__fp.runUntil(null, 300));
    const back = await hp.evaluate(() => ({ key: HOST.curKey, scene: HOST.cur.collab.scene && HOST.cur.peek('STU.scene'), mode: HOST.mode, card: HOST.cur.peek('STU.items.has("lnk001")'), go: document.getElementById('xrgo').hidden, kept: sessionStorage.getItem('livePlace'), keep: HOST.live.kept() }));
    if (back.key !== 'studio' || back.scene !== 'links' || back.mode !== 'immersive-ar' || !back.card || !back.go || back.kept || back.keep) out.push('back: ' + J(back));
    bad(out, 'headset');
  });

  await step('studio links: the place kept across a reload of the tab while away (here 10 minutes old: a link\'s keep lasts 30), Enter AR to continue on the scene again; #linkend=keep keeps the session', async () => {
    const out = [];
    await press(); await release();
    const [pop] = await Promise.all([hpop(), (async () => { await press(); await release(); })()]);
    if (!pop) out.push('no page opened'); else await pop.close();
    await hp.waitForFunction(() => !HOST.session, null, { timeout: 8000 }).catch(() => out.push('the session did not end'));
    // (the test's scenes come from a folder only the address names, &scenes=, which the shell's address does not keep
    // (HOST.setUrl: #studio); on the owner's relay the scenes come from the relay whatever the address)
    await hp.evaluate(([P0, h]) => { const P = JSON.parse(sessionStorage.getItem('livePlace')); P.at -= P0; sessionStorage.setItem('livePlace', JSON.stringify(P)); history.replaceState(null, '', h); }, [600000, SCN.slice(SCN.indexOf('#'))]);
    await hp.reload();
    await hp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 }).catch(() => out.push('the studio did not come back'));
    await hp.waitForFunction(() => { try { return HOST.cur.peek('STUDIO.ready() && STU.scene === "links" && STU.items.has("lnk001")'); } catch (e) { return false; } }, null, { timeout: 60000 }).catch(async () => out.push('the studio did not come back on the scene: ' + J(await hp.evaluate(() => { try { return [HOST.curKey, HOST.cur.peek('STU.scene'), HOST.cur.peek('STU.listing'), HOST.cur.peek('SRC.state'), HOST.cur.peek('SRC.note'), HOST.cur.peek('SRC.kind'), HOST.cur.peek('SRC.folder')]; } catch (e) { return e.message; } }).catch(e => e.message))));
    const go = await hp.evaluate(() => { const b = document.getElementById('xrgo'); return { hidden: b.hidden, text: b.textContent, keep: HOST.live.kept() }; });
    if (go.hidden || go.text !== 'Enter AR to continue' || !go.keep || go.keep.why !== 'link' || go.keep.key !== 'studio') out.push('after the reload, the page\'s button and the keep (another story lets it go): ' + J(go));
    await hp.click('#xrgo').catch(() => {});
    await hp.waitForFunction(() => window.__fp.session && HOST.session === window.__fp.session, null, { timeout: 20000 }).catch(() => out.push('no session after the reload'));
    await hp.evaluate(() => window.__fp.runUntil(null, 300));
    await hp.evaluate(() => HOST.cur.peek('(XR.stories = false, XR.inStory = true, 0)'));
    // #linkend=keep: the page opens, the session stays
    await hp.evaluate(() => sessionStorage.setItem('linkEnd', 'keep'));
    await hp.evaluate(() => window.__fp.runUntil(null, 200));
    await press(); await release();
    const [pop2] = await Promise.all([hpop(), (async () => { await press(); await release(); })()]);
    if (!pop2) out.push('linkend=keep: no page opened'); else await pop2.close();
    await hp.evaluate(() => window.__fp.runUntil(null, 300));
    if (!await hp.evaluate(() => !!HOST.session)) out.push('linkend=keep: the session ended');
    if (await kept()) out.push('linkend=keep: a place was kept');
    await hp.evaluate(() => sessionStorage.removeItem('linkEnd'));
    await hp.evaluate(async () => { const s = HOST.session; if (s) { await HOST.xr.endOwn(s); await window.__fp.runUntil(() => !HOST.session, 2000).catch(() => 0); } });   // (the page's own end: nothing stepped down)
    bad(out, 'headset');
  });

  await step('studio links: a session younger than 1.5 s ended by a link is the page\'s own end (AR\'s ladder not stepped down); another story opened lets a link\'s kept place go (no Enter AR to continue into it, nothing kept for a reload); a story playing outside a room pauses as its link opens and plays on after Enter AR to continue; with #linkend=keep it plays on in the session', async () => {
    const out = [];
    // (a) a young session: AR's ladder clean, the session asked for, the card pressed twice within its first 1.5 s (the
    // shell's endOwn: without it a session ended this young counts as one that closed by itself); the ladder put back in
    // memory too (HOST.xr.layersAgain), whatever the page's earlier sessions left there
    const ys0 = await hp.evaluate(() => { HOST.xr.layersAgain(); try { return JSON.parse(localStorage.getItem('xrSteps')); } catch (e) { return null; } });
    if (!ys0 || ys0.ar || ys0.arNote || ys0.arFail) out.push('AR\'s ladder not put back before the young session: ' + J(ys0));
    const [ypop, young] = await Promise.all([hpop(10000), hp.evaluate(async aim => {
      HOST.cur.peek('xrStart("immersive-ar")');
      const t0 = performance.now();
      while (!(window.__fp.session && HOST.session === window.__fp.session) && performance.now() - t0 < 10000) await new Promise(r => setTimeout(r, 2));
      const t1 = performance.now();
      HOST.cur.peek('(XR.stories = false, XR.inStory = true, 0)');
      const hit = HOST.cur.peek(aim), go = () => HOST.cur.peek('(xrPress(XR.ctrls[0]), XR.ctrls[0].g.dispatchEvent({ type: "selectend" }), 0)');
      if (hit === 'lnk001') { go(); go(); }
      return { hit, age: Math.round(performance.now() - t1), session: !!HOST.session };
    }, AIM)]);
    if (ypop) await ypop.close(); else out.push('the young session: no page opened (' + J(young) + ')');
    if (young.hit !== 'lnk001') out.push('the young session: the ray did not find the card: ' + young.hit);
    else if (young.age >= 1400) out.push(`the young session: pressed at ${young.age} ms, not within its first 1.5 s: nothing was tested`);
    await hp.waitForFunction(() => !HOST.session, null, { timeout: 8000 }).catch(() => out.push('the young session did not end'));
    await hp.waitForTimeout(200);
    const ys = await hp.evaluate(() => { try { return JSON.parse(localStorage.getItem('xrSteps')); } catch (e) { return null; } });
    if (!ys || ys.ar || ys.arNote || ys.arOpen || ys.arFail) out.push('a young session ended by a link stepped AR down (or counted a strike, v327): ' + J(ys));
    // (b) another story opened (no session, outside a room): the link's kept place and its button let go
    const k0 = await hp.evaluate(() => ({ keep: HOST.live.kept(), go: !document.getElementById('xrgo').hidden, P: !!sessionStorage.getItem('livePlace') }));
    if (!k0.keep || k0.keep.why !== 'link' || k0.keep.key !== 'studio' || !k0.go || !k0.P) out.push('kept before another story: ' + J(k0));
    await hp.evaluate(() => HOST.go('hello'));
    await hp.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && !HOST.busy && HOST.loading.built(), null, { timeout: 120000 }).catch(() => out.push('the hello story did not open'));
    const k1 = await hp.evaluate(() => ({ keep: HOST.live.kept(), go: !document.getElementById('xrgo').hidden, P: sessionStorage.getItem('livePlace') }));
    if (k1.keep || k1.go || k1.P) out.push('another story opened kept the link\'s place: ' + J(k1));
    // (c) the hello story playing in a pretend headset outside a room: a link opened pauses it, Enter AR to continue plays on
    const A = s => hp.evaluate(s => HOST.cur.peek(s), s);
    await A('xrStart("immersive-ar")');
    await hp.waitForFunction(() => window.__fp.session && HOST.session === window.__fp.session && window.__fp.session.cbs.size, null, { timeout: 20000 }).catch(() => out.push('hello: no session'));
    await hp.evaluate(() => window.__fp.runUntil(null, 400));
    const play = () => hp.evaluate(() => { HOST.cur.peek('(XR.stories = false, XR.inStory = true, 0)'); const a = HOST.cur.collab.APP; if (a.mode !== 'story') a.enterStory(0); a.playing = true; return window.__fp.runUntil(null, 200).then(() => ({ mode: a.mode, playing: a.playing })); });
    const p0 = await play();
    if (p0.mode !== 'story' || !p0.playing) out.push('hello: not playing before the link: ' + J(p0));
    const [spop, sl] = await Promise.all([hpop(), hp.evaluate(S => { const r = HOST.link(S), a = HOST.cur.collab.APP; return { r, playing: a.playing }; }, SITE)]);
    if (spop) await spop.close(); else out.push('hello: no page opened');
    if (!sl.r.ok || !sl.r.ended || sl.playing) out.push('hello: the link did not pause the story and end the session: ' + J(sl));
    await hp.waitForFunction(() => !HOST.session, null, { timeout: 8000 }).catch(() => out.push('hello: the session did not end'));
    await hp.waitForTimeout(200);
    const HP = await kept(), hgo = await hp.evaluate(() => ({ hidden: document.getElementById('xrgo').hidden, playing: HOST.cur.collab.APP.playing }));
    if (!HP || HP.why !== 'link' || HP.key !== 'hello' || HP.playing !== true || HP.room || HP.landing) out.push('hello: the place kept: ' + J(HP && { why: HP.why, key: HP.key, playing: HP.playing, room: HP.room, landing: HP.landing }));
    if (hgo.hidden || hgo.playing) out.push('hello: after the link: ' + J(hgo));
    await hp.click('#xrgo').catch(() => out.push('hello: no Enter AR to continue'));
    await hp.waitForFunction(() => window.__fp.session && HOST.session === window.__fp.session && window.__fp.session.cbs.size, null, { timeout: 20000 }).catch(() => out.push('hello: Enter AR to continue started no session'));
    await hp.evaluate(() => window.__fp.runUntil(() => HOST.cur.collab.APP.playing, 3000));
    await hp.evaluate(() => window.__fp.runUntil(null, 300));
    const back = await hp.evaluate(() => ({ key: HOST.curKey, mode: HOST.cur.collab.APP.mode, playing: HOST.cur.collab.APP.playing, keep: HOST.live.kept() }));
    if (back.key !== 'hello' || back.mode !== 'story' || !back.playing || back.keep) out.push('hello: back in AR, it did not play on: ' + J(back));
    // (d) #linkend=keep: the page opens, the session stays and the story plays on
    await hp.evaluate(() => sessionStorage.setItem('linkEnd', 'keep'));
    await play();
    const [kpop, kl] = await Promise.all([hpop(), hp.evaluate(S => { const r = HOST.link(S); return { r, playing: HOST.cur.collab.APP.playing, session: !!HOST.session }; }, SITE)]);
    if (kpop) await kpop.close(); else out.push('linkend=keep, hello: no page opened');
    await hp.evaluate(() => window.__fp.runUntil(null, 200));
    if (!kl.r.ok || kl.r.ended || !kl.playing || !kl.session || !await hp.evaluate(() => !!HOST.session) || await kept()) out.push('linkend=keep, hello: ' + J(kl));
    await hp.evaluate(() => sessionStorage.removeItem('linkEnd'));
    await hp.evaluate(async () => { const s = HOST.session; if (s) { await HOST.xr.endOwn(s); await window.__fp.runUntil(() => !HOST.session, 2000).catch(() => 0); } });   // (the page's own end: nothing stepped down)
    bad(out, 'headset');
  });
  bad(herr, 'headset page');
  await hctx.close();
});
