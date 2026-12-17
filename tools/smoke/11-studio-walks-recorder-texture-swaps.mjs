import { SMOKE_ROOT, SMOKE_THREE, SMOKE_URL, base, block, browser, chromium, errors, routeThree, step } from './head.mjs';
// The studio's clip by distance, As it moves (v164; tools/studio/SPEC.md, "As it moves"), on a page of its own at the walks
// test scene (tools/studio/test/scenes/walks, made by tools/studio/test/make.mjs: the neon walker's Walk in place, Idle and
// Walk forward; Walker on a recorded path, Follower following it): norm's rules for anim 'move', idle and strideK, the state
// and layout.json both ways, a copy keeping them; the stride measured from the walk in place (within 6 % of its 1.27 m by
// design) and its feet together where it stands, Walk forward's root motion measured (within 2 %) and taken out of what plays;
// on its recorded path the clip's time following the path's distance at the path's own moment (its timeline held and
// scrubbed), Idle where the path stands still and at the end of a path played once, walking again, Pause holding it; moved by
// hand (forward on, backwards back, sideways on by its size, a jump nothing), standing with its walk held at its feet
// together; the cards' rows on the page and the headset, one Undo step each, no clip timeline (the path's kept)
block('studio walks', async () => {
  const wp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  wp.on('pageerror', e => errors.push('studio walks: ' + (e.stack || e.message)));
  wp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio walks: ' + m.text()); });
  const ss = s => wp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => wp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio walks: ' + b)); };
  // (in the page: frames run at a held scene clock T, n of them 1/30 s apart from the clock's now on; the walk's own numbers)
  const HELP = `window.__wk = window.__wk || {
    now: performance.now(),
    run: (n, T, each) => { const sc = sceneClock; try { for (let i = 0; i < n; i++) { const t = window.__wk.now += 1000 / 30; if (each) each(i); sceneClock = () => (typeof T === 'function' ? T(i) : T); itemsStep(1 / 30, t); } } finally { sceneClock = sc; } },
    frac: x => x - Math.floor(x),
    // the path's distance along the floor at its moment s, from its keys (its placed turn none: as placed in the scene)
    dist: (K, s) => { let d = 0; for (let i = 1; i < K.length; i++) { const a = K[i - 1], b = K[i], L = Math.hypot(b[1] - a[1], b[3] - a[3]); if (s >= b[0]) d += L; else { if (s > a[0]) d += L * (s - a[0]) / (b[0] - a[0]); break; } } return d; },
  }`;
  await step('studio walks: the scene loads; norm\'s rules for As it moves (anim move, idle, strideK), the state and layout.json both ways, a copy keeping them', async () => {
    await wp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=walks&edit');
    await wp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('wlk001') && !!STU.items.get('wlk001').model && !!STU.items.get('wlk002') && !!STU.items.get('wlk002').model && !!STUDIO.walk('wlk001')`, 120000)) { bad(['the walks scene did not load']); return; }
    await ss(`(${HELP}, setEdit(true), 0)`);
    const r = await ss(`(() => {
      const o = [], J = JSON.stringify, n = x => norm('o', Object.assign({ file: 'walker.glb', p: [0, 0, 0], clip: 'Walk' }, x), 'abcdef');
      const a = n({ anim: 'move', idle: 'Idle', strideK: 1.234 });
      if (!a || a.anim !== 'move' || a.idle !== 'Idle' || a.strideK !== 1.23) o.push('kept: ' + J(a));
      const b = n({ anim: 'move', idle: '', strideK: 1 });
      if (!b || 'idle' in b || 'strideK' in b) o.push('none and 1 not dropped: ' + J(b));
      if (n({ strideK: 9 }).strideK !== 2 || n({ strideK: 0.1 }).strideK !== 0.5 || n({ idle: 'x'.repeat(200) }).idle.length !== 120) o.push('not held at its limits');
      for (const x of [{ anim: 'walk' }, { idle: 5 }, { idle: ['Idle'] }, { strideK: -1 }, { strideK: 0 }, { strideK: '1.2' }]) if (n(x) !== null) o.push('not bad: ' + J(x));
      if (!n({ idle: null }) || 'idle' in n({ idle: null }) || 'strideK' in n({ strideK: null })) o.push('null taken as none');
      if (n({ anim: 'move' }).anim !== 'move' || n({}).anim !== 'loop') o.push('anim: ' + J([n({ anim: 'move' }), n({})]));
      // the state, both ways (a stride's factor from the room taken), layout.json both ways
      const w = STU.items.get('wlk001'), st = collabState();
      if (!st['o.wlk001'] || st['o.wlk001'].anim !== 'move' || st['o.wlk001'].idle !== 'Idle') o.push('the state: ' + J(st['o.wlk001']).slice(0, 200));
      const st2 = JSON.parse(J(st)); st2['o.wlk001'].strideK = 1.4; st2['o.wlk001'].idle = 'Walk forward';
      collabApply(st2);
      if (w.rec.strideK !== 1.4 || w.rec.idle !== 'Walk forward') o.push('from the room: ' + J([w.rec.strideK, w.rec.idle]));
      collabApply(JSON.parse(J(st)));
      if ('strideK' in w.rec || w.rec.idle !== 'Idle') o.push('back from the room: ' + J([w.rec.strideK, w.rec.idle]));
      const L = layoutOut(), lw = L.objects.find(x => x.id === 'wlk001'), back = readLayout(JSON.parse(J(L))), bw = back.items.find(x => x.id === 'wlk001');
      if (!lw || lw.anim !== 'move' || lw.idle !== 'Idle' || !bw || J(bw.rec) !== J(w.rec) || back.bad) o.push('layout.json: ' + J([lw && lw.anim, lw && lw.idle, back.bad]));
      // a copy keeps them (one Undo step), Undo takes it away
      setRec('wlk001', { strideK: 0.9 });
      const u0 = UNDO.length, nid = duplicateItem('wlk001'), c = STU.items.get(nid);
      if (!c || c.rec.anim !== 'move' || c.rec.idle !== 'Idle' || c.rec.strideK !== 0.9 || UNDO.length !== u0 + 1) o.push('a copy: ' + J(c && c.rec).slice(0, 200));
      undo(); setRec('wlk001', { strideK: undefined });
      if (STU.items.has(nid)) o.push('Undo kept the copy');
      return o;
    })()`);
    bad(r);
  });
  await step('studio walks: the stride measured from the walk in place (within 6 % of its 1.27 m by design), its feet together where it stands; Walk forward\'s root motion measured (within 2 %) and taken out of what plays', async () => {
    await ss(`(putItem('wlk003', 'o', norm('o', { name: 'Strider', file: 'walker.glb', p: [2.5, 0, -3], clip: 'Walk forward', anim: 'move' })), 0)`);
    if (!await until(`!!STU.items.get('wlk003').model && !!STUDIO.walk('wlk003')`, 30000)) { bad(['Strider did not walk']); return; }
    const r = await ss(`(() => {
      const o = [], J = JSON.stringify, V = () => new THREE.Vector3(), w = STUDIO.walk('wlk001'), it = STU.items.get('wlk001'), W = it.gait, mo = it.model.o;
      if (w.how !== 'feet' || Math.abs(w.measured / 1.2667 - 1) > 0.06 || w.dir !== 1 || w.root || w.flat || Math.abs(w.stride - w.measured) > 1e-9) o.push('the walk in place: ' + J(w));
      // (its feet where it stands, and at its start: along its facing, in its own frame)
      const feetAt = (clip, t) => {
        const mx = new THREE.AnimationMixer(mo), a = mx.clipAction(clip); a.play(); a.time = t; mx.update(0); mo.updateMatrixWorld(true);
        const p = ['mixamorigLeftFoot', 'mixamorigRightFoot', 'mixamorigHips'].map(nm => it.holder.worldToLocal(mo.getObjectByName(nm).getWorldPosition(V())));
        mx.stopAllAction(); mx.uncacheRoot(mo); return p;
      };
      const st = feetAt(W.clip, W.stand), apart = Math.max(...[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(f => { const p = feetAt(W.clip, f * 1.0999); return Math.abs(p[0].z - p[1].z); }));
      if (!(Math.abs(st[0].z - st[1].z) < 0.15 * apart) || !(apart > 0.5)) o.push('its feet together: ' + J([st[0].z - st[1].z, apart]));
      if (w.idle !== 'Idle' || STUDIO.walk('wlk003').idle !== '') o.push('its standing clips: ' + J([w.idle, STUDIO.walk('wlk003').idle]));
      // Walk forward: its hips go 1.27 m a cycle; what plays keeps them in place (the bob and sway only)
      const f = STUDIO.walk('wlk003'), F = STU.items.get('wlk003').gait, orig = it.E.clips.find(c => c.name === 'Walk forward');
      if (f.how !== 'root' || Math.abs(f.root / 1.2667 - 1) > 0.02 || Math.abs(f.measured - f.root) > 1e-9 || !f.flat) o.push('Walk forward: ' + J(f));
      const h0 = feetAt(F.clip, 0)[2], h1 = feetAt(F.clip, 1.0999)[2], g0 = feetAt(orig, 0)[2], g1 = feetAt(orig, 1.0999)[2];
      if (Math.hypot(h1.x - h0.x, h1.z - h0.z) > 0.01 || Math.abs(Math.hypot(g1.x - g0.x, g1.z - g0.z) / 1.2667 - 1) > 0.02) o.push('its travel taken out: ' + J([h1.z - h0.z, g1.z - g0.z]));
      removeItem('wlk003');
      return o;
    })()`);
    bad(r);
  });
  await step('studio walks: on its recorded path the clip follows the path\'s distance at its moment (its timeline held and scrubbed), Idle where the path stands still and at the end of a path played once, walking again; Pause holding it', async () => {
    const r = await ss(`(() => {
      const o = [], J = JSON.stringify, H = window.__wk, it = STU.items.get('wlk001'), P = it.rec.path, K = P.k;
      select('wlk001');
      const tot = H.dist(K, 1e9), used = tot / Math.round(tot / STUDIO.walk('wlk001').stride);
      // held at moments along its path: the clip where its distance has it, one cycle a stride (the stride fitted to the loop)
      for (const t of [2.4, 3.0, 3.3, 5.5, 8.0]) {
        animSet(it, t, false, true, 'path'); H.run(12, 99);
        const w = STUDIO.walk('wlk001'), d = H.dist(K, t), want = H.frac(d / used), got = w.time / w.dur;
        if (w.on !== 'path' || Math.abs(w.used - used) > 1e-6 || Math.abs(w.d - d) > 0.002 || Math.min(Math.abs(got - want), 1 - Math.abs(got - want)) > 0.002 || w.k !== 1 || Math.abs(w.w - 1) > 1e-6) o.push('held at ' + t + ': ' + J([w.on, w.d, d, got, want, w.k, w.w]));
      }
      // scrubbed: a tenth of a second on, the clip goes on by what it covers
      animSet(it, 3.0, false, true, 'path'); H.run(1, 99); const a = STUDIO.walk('wlk001').time;
      animSet(it, 3.1, false, true, 'path'); H.run(1, 99); const b = STUDIO.walk('wlk001').time;
      const dd = H.frac((H.dist(K, 3.1) - H.dist(K, 3.0)) / used) * 1.1;
      if (Math.abs(H.frac((b - a) / 1.1) * 1.1 - dd) > 0.003) o.push('scrubbed: ' + J([a, b, dd]));
      // its still start: it stands with Idle (its walk's weight gone over 0.3 s), on the scene's clock
      animSet(it, 1.0, false, true, 'path'); H.run(5, 99);
      const half = STUDIO.walk('wlk001'); H.run(10, 7.5);
      const s1 = STUDIO.walk('wlk001');
      if (!(half.k > 0.3 && half.k < 0.9) || s1.k !== 0 || s1.w !== 0 || Math.abs(s1.wIdle - 1) > 1e-6 || s1.idle !== 'Idle' || Math.abs(s1.idleTime - 7.5 % 3.2) > 1e-3) o.push('standing on its still start: ' + J([half.k, s1.k, s1.w, s1.wIdle, s1.idle, s1.idleTime]));
      animSet(it, 4.0, false, true, 'path'); H.run(12, 99);
      if (STUDIO.walk('wlk001').k !== 1) o.push('walking again: ' + STUDIO.walk('wlk001').k);
      // Pause: the frame it shows held (its path's hold still shows, scrubbing the walk)
      ANIM.mineP = null; H.run(3, 4.0);
      MPAUSE.on = true; const t0 = STUDIO.walk('wlk001').time; H.run(5, 4.6); const t1 = STUDIO.walk('wlk001').time;
      animSet(it, 5.0, false, true, 'path'); H.run(2, 4.6); const t2 = STUDIO.walk('wlk001').time;
      MPAUSE.on = false;
      if (t1 !== t0 || Math.abs(t2 - H.frac(H.dist(K, 5.0) / used) * STUDIO.walk('wlk001').dur) > 0.003) o.push('Pause: ' + J([t0, t1, t2]));
      ANIM.mineP = null;
      // played once: walking on its way, standing with Idle at its end
      setRec('wlk001', { path: Object.assign({}, P, { play: 'once' }) });
      H.run(12, 3.5);
      const on = STUDIO.walk('wlk001'), dOnce = H.dist(K, 3.5);
      H.run(15, 60);
      const end = STUDIO.walk('wlk001');
      if (on.k !== 1 || Math.abs(on.d - dOnce) > 0.002 || Math.abs(on.used - on.stride) > 1e-9 || end.k !== 0 || end.wIdle !== 1 || Math.abs(end.d - tot) > 0.002) o.push('played once: ' + J([on.k, on.d, dOnce, on.used, on.stride, end.k, end.wIdle, end.d, tot]));
      setRec('wlk001', { path: P });
      // the follower follows by what it is drawn doing: walking while it moves
      const fo = STUDIO.walk('wlk002');
      if (!fo || fo.on !== 'drawn' || fo.idle !== 'Idle') o.push('the follower: ' + J(fo));
      select('');
      return o;
    })()`);
    bad(r);
  });
  await step('studio walks: moved by hand (forward plays it on, backwards back, sideways on by its size, a jump nothing), standing with its walk held where its feet are together, walking again', async () => {
    await ss(`(putItem('wlk004', 'o', norm('o', { name: 'Carried', file: 'walker.glb', p: [2.5, 0, -2], clip: 'Walk', anim: 'move' })), 0)`);
    if (!await until(`!!STU.items.get('wlk004').model && !!STUDIO.walk('wlk004')`, 30000)) { bad(['Carried did not walk']); return; }
    const r = await ss(`(() => {
      const o = [], J = JSON.stringify, H = window.__wk, it = STU.items.get('wlk004'), hp = it.holder.position, W = it.gait;
      H.run(20, 5);
      const s0 = STUDIO.walk('wlk004');
      if (s0.on !== 'drawn' || s0.k !== 0 || s0.w !== 0 || s0.wIdle !== 1 || s0.idle !== '' || Math.abs(s0.idleTime - W.stand) > 1e-9) o.push('standing still: ' + J(s0));
      const d0 = s0.d, ph = d => { const w = STUDIO.walk('wlk004'); return Math.abs(H.frac(w.time / w.dur) - H.frac(d / w.stride)); };
      H.run(15, 5, () => { hp.z += 0.04; });
      const f = STUDIO.walk('wlk004');
      if (Math.abs(f.d - d0 - 0.6) > 1e-6 || f.k !== 1 || Math.abs(f.v - 1.2) > 0.1 || Math.min(ph(f.d), 1 - ph(f.d)) > 1e-6) o.push('forward: ' + J([f.d - d0, f.k, f.v]));
      H.run(10, 5, () => { hp.z -= 0.04; });
      const b = STUDIO.walk('wlk004');
      if (Math.abs(b.d - d0 - 0.2) > 1e-6 || b.k !== 1) o.push('backwards: ' + J([b.d - d0, b.k]));
      H.run(10, 5, () => { hp.x += 0.04; });
      const s = STUDIO.walk('wlk004');
      if (Math.abs(s.d - d0 - 0.6) > 1e-6) o.push('sideways: ' + J([s.d - d0]));
      H.run(1, 5, () => { hp.z += 3; });
      if (Math.abs(STUDIO.walk('wlk004').d - s.d) > 1e-9) o.push('a jump counted: ' + (STUDIO.walk('wlk004').d - s.d));
      H.run(30, 5);
      const st = STUDIO.walk('wlk004');
      if (st.k !== 0 || st.wIdle !== 1 || st.w !== 0) o.push('standing again: ' + J([st.k, st.v, st.wIdle]));
      // its stride: Longer on its card, scaled with its size
      setRec('wlk004', { strideK: 1.2, s: 2 });
      H.run(2, 5);
      if (Math.abs(STUDIO.walk('wlk004').stride - W.stride * 2.4) > 1e-9) o.push('its stride with its size and factor: ' + J([STUDIO.walk('wlk004').stride, W.stride]));
      removeItem('wlk004');
      return o;
    })()`);
    bad(r);
  });
  await step('studio walks: the cards\' rows on the page and the headset (As it moves, Standing, Stride: Shorter, Longer, As measured), one Undo step each; no clip timeline, the path\'s kept', async () => {
    const out = [];
    const pg = await ss(`(() => {
      const o = [], J = JSON.stringify, rows = () => paneBlocks('item').filter(b => b.row).flatMap(b => b.row.map(t => Object.assign({ label0: b.label || '' }, t)));
      select('wlk001'); X.tab = 'item'; renderPanes();
      const R = rows(), get = id => R.find(t => t.id === id), lab = paneBlocks('item').map(b => b.label || '').filter(Boolean);
      if (!get('anim:move') || !get('anim:move').on || get('anim:loop').on) o.push('Animation: ' + J(get('anim:move')));
      if (!get('widle') || get('widle').label !== 'Idle ▸' || !get('widle').on || get('widle:still').on) o.push('Standing: ' + J([get('widle'), get('widle:still')]));
      if (!lab.some(l => /^Stride: 1\\.\\d+ m$/.test(l)) || !get('wstride:-') || !get('wstride:+') || get('wstride:0')) o.push('Stride: ' + J(lab));
      if (get('an:play') || !get('ap:play')) o.push('timelines: the clip\\'s ' + !!get('an:play') + ', the path\\'s ' + !!get('ap:play'));
      if (!paneBlocks('item').some(b => b.p && /^As it moves: its clip follows the distance it covers/.test(b.p))) o.push('no words on how it walks');
      return o;
    })()`);
    out.push(...pg);
    // the page's buttons: Longer, As measured, the next standing clip, Still, Loop (its clip timeline back, Standing gone), As it moves
    const u0 = await ss('UNDO.length');
    const seq = [['wstride:+', 'strideK', 1.05], ['wstride:0', 'strideK', undefined], ['widle', 'idle', 'Walk forward'], ['widle:still', 'idle', undefined], ['anim:loop', 'anim', 'loop'], ['anim:move', 'anim', 'move'], ['widle', 'idle', 'Idle']];
    for (const [id, k, v] of seq) {
      await ss('renderPanes()');
      const el = await wp.$(`#pane-item [data-id="${id}"]`);
      if (!el) { out.push('the page has no ' + id); continue; }
      await el.click();
      const got = await ss(`STU.items.get('wlk001').rec[${JSON.stringify(k)}]`);
      if (got !== v) out.push(`the page's ${id}: ${k} ${JSON.stringify(got)}`);
      if (id === 'anim:loop') { await ss('renderPanes()'); const s = await ss(`[!!document.querySelector('#pane-item [data-id="widle"]'), !!document.querySelector('#pane-item [data-id="an:play"]')]`); if (s[0] || !s[1]) out.push('Loop: ' + JSON.stringify(s)); }
    }
    if (await ss('UNDO.length') !== u0 + seq.length) out.push('not one Undo step each: ' + ((await ss('UNDO.length')) - u0));
    if (await ss(`!!STUDIO.walk('wlk001') && !('strideK' in STU.items.get('wlk001').rec)`) !== true) out.push('the walk after the page\'s buttons');
    // the headset's card: Shorter, Still, the next standing clip, As measured
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const find = id => { for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q) return q; } return null; };
      const press = id => { const q = find(id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } X.scroll = {}; return false; };
      select('wlk001'); X.tab = 'item'; X.scroll = {}; draw();
      const w = STU.items.get('wlk001'), r = [!!find('anim:move'), press('wstride:-'), w.rec.strideK, press('widle:still'), w.rec.idle, press('widle'), w.rec.idle, press('wstride:0'), w.rec.strideK];
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    if (JSON.stringify(xr) !== JSON.stringify([true, true, 0.95, true, null, true, 'Idle', true, null])) out.push('the headset\'s rows: ' + JSON.stringify(xr));
    bad(out);
  });
  await wp.close();
});
// The studio's recorder (v125, tools/studio/SPEC.md, "Recorded paths": "Ten minutes, as a file" and "A voice with the
// movement"), on a page of its own served by a relay of its own (--static . --scenes on a temporary copy of the test scene:
// uploads land there and are read back from the disk), in a browser of its own with Chromium's fake microphone: a ten-minute
// page recording (the recorder's clock the test's) kept as recordings/Box-1.json, its record's src, len and n, the box drawn
// along it at three moments within 5 mm of the samples and looping, the file read back as another device reads it; a short
// one still in the record; the refusals without a relay that takes uploads; norm's rules for src, the state and layout.json;
// a GLB switch writing a turned file; then With my voice: a page recording with the fake microphone, its sound uploaded as a
// mono WAV and placed following the box with sync, skip and len, its start against the path's clock within 50 ms (and again
// at the next pass), cut with the loop join, Record again replacing its file, one Undo step, the state and layout round trip,
// norm's rules, and the recording deleted leaving it no longer synced
block('studio recorder', async () => {
  const { spawn } = await import('node:child_process');
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(SMOKE_URL)), '..');
  const SC = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-rec-'));
  fs.cpSync(path.join(ROOT, 'tools', 'studio', 'test', 'scenes', 'test'), path.join(SC, 'test'), { recursive: true });
  let RL = null;
  for (let p = 8930; p < 8960 && !RL; p++) {
    const R = { proc: null, port: 0, out: '' };
    const ok = await new Promise(res => {
      R.proc = spawn(process.execPath, ['relay/server.mjs', '--port', String(p), '--host', '127.0.0.1', '--static', '.', '--scenes', SC, '--quiet'],
        { cwd: ROOT, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '' } });
      const t = setTimeout(() => res(false), 15000);
      R.proc.stdout.on('data', d => { R.out += d; if (!R.port && /listening on http:\/\/[^:]+:\d+/.test(R.out)) { R.port = p; clearTimeout(t); res(true); } });
      R.proc.stderr.on('data', d => { R.out += d; });
      R.proc.on('exit', () => { clearTimeout(t); res(false); });
    });
    if (ok) RL = R; else if (R.proc.exitCode === null) R.proc.kill();
  }
  const rb = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const rctx = await rb.newContext({ viewport: { width: 1280, height: 800 } });
  await routeThree(rctx, SMOKE_THREE, SMOKE_ROOT);
  await rctx.addInitScript(() => { try { localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); } catch (e) { /* storage blocked */ } });
  const rp = await rctx.newPage();
  rp.on('pageerror', e => errors.push('studio recorder: ' + (e.stack || e.message)));
  rp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio recorder: ' + m.text()); });
  const ss = s => rp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => rp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio recorder: ' + b)); };
  const onDisk = rel => path.join(SC, 'test', ...rel.split('/'));
  // (in the page: an item drawn at a scene clock T, a pose's parts and middle; a page recording of the box n frames of 1/30 s
  // on the test's clock, move(i, H, p0) placing it)
  const HELP = `window.__rc = window.__rc || {
    V: (...a) => new THREE.Vector3(...a), Q: (...a) => new THREE.Quaternion(...a), T: 1000,
    at: (id, T) => { const sc = sceneClock; sceneClock = () => T; try { itemsStep(0, performance.now()); } finally { sceneClock = sc; } const H = STU.items.get(id).holder; return H.matrixAutoUpdate ? new THREE.Matrix4().compose(H.position, H.quaternion, H.scale) : H.matrix.clone(); },
    dec: m => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); return { p, q, s }; },
    mid: (it, p, q, s) => (it.kind === 'o' && it.model ? it.proxy.position.clone().multiply(s).applyQuaternion(q).add(p) : p.clone()),
    record: (id, n, move, stop) => {
      const P = window.__rc, it = STU.items.get(id), H = it.holder, p0 = H.position.clone();
      recClock = () => P.T;
      select(id); itemAct('rec');
      if (!REC || REC.by !== 'page') return { began: false, note: REC_NOTE.text };
      const cap = REC.cap;
      for (let i = 1; i <= n && REC; i++) { P.T += 1000 / 30; move(i, H, p0); recStep(); }
      const left = !!REC;
      if (REC && stop !== false) itemAct(stop === 'cancel' ? 'recCancel' : 'recStop');
      return { began: true, cap, left };
    },
  }`;
  // (a circle 2 m across every 20 s, a slow rise and fall, a slow turn: a long movement that is never still)
  const CIRCLE = `(i, H, p0) => { const s = i / 30, a = 2 * Math.PI * s / 20; H.position.set(p0.x + Math.sin(a), p0.y + 0.2 * Math.sin(a / 3), p0.z + 1 - Math.cos(a)); H.quaternion.setFromEuler(new THREE.Euler(0, a / 2, 0)); }`;
  const ready = async () => {
    await rp.goto(`http://127.0.0.1:${RL.port}/index.html#studio&scene=test&edit`);
    await rp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    return until(`STUDIO.ready() && !!STU.items.get('box001').model && canUpload()`, 120000);
  };
  try {
    await step('studio recorder: a ten-minute page recording (the recorder\'s clock the test\'s) simplified a slice at a time (the longest slice under 100 ms) and kept as the file recordings/Box-1.json through the relay, its record\'s src, len and n, one Undo step, its place kept, drawn along it at three moments within 5 mm and 1 degree of the samples and looping; the file read back as another device reads it', async () => {
      if (!RL) { bad(['no relay of its own started']); return; }
      if (!await ready()) { bad(['the test scene did not load from the relay: ' + JSON.stringify(await ss('[SRC.kind, SRC.upload, SRC.save, STU.listing]').catch(e => e.message))]); return; }
      await ss(`(${HELP}, setEdit(true), select(''), 0)`);
      const r0 = await ss(`(() => {
        const P = window.__rc, it = STU.items.get('box001'), rec0 = JSON.stringify(it.rec);
        window.__rc.u0 = UNDO.length; window.__rc.rec0 = rec0;
        const res = P.record('box001', 18100, ${CIRCLE});
        return { res, rec: REC ? 'running' : 'ended', capped: !!(RECLAST && RECLAST.capped), S: RECLAST && RECLAST.S.length, keep: KEEP.has('box001'), note: REC_NOTE.text, cap: res.cap };
      })()`);
      const out = [];
      if (!r0.res.began || r0.cap !== 600 || r0.res.left || !r0.capped || !(r0.S >= 18000)) out.push('the recording did not run to 10 minutes: ' + JSON.stringify(r0));
      if (!await until(`!KEEP.has('box001') && !!(STU.items.get('box001').rec.path && STU.items.get('box001').rec.path.src)`, 60000)) { bad(out.concat('not kept as a file: ' + JSON.stringify(await ss('[REC_NOTE.text, KEEP.size]')))); return; }
      const r = await ss(`(() => {
        const P = window.__rc, out = [], it = STU.items.get('box001'), Pth = it.rec.path, R = RECLAST, S = R.S;
        if (Pth.src !== 'recordings/Box-1.json' || 'k' in Pth || Pth.play !== 'loop' || Pth.start !== 'always' || Pth.speed !== 1 || !(Pth.n > 600) || !(Pth.len > 599 && Pth.len <= 600)) out.push('its record: ' + JSON.stringify(Pth));
        if (JSON.stringify(Object.assign({}, it.rec, { path: undefined })) !== P.rec0) out.push('its place changed: ' + JSON.stringify(it.rec.p));
        if (UNDO.length !== P.u0 + 1) out.push('not one Undo step: ' + (UNDO.length - P.u0));
        // (simplified a slice at a time between frames: e6f_path.js, simplifySoon)
        const L = SIMP.last;
        if (!L || !(L.n >= 18000) || !(L.slices >= 2) || !(L.longest <= 100) || L.keys !== Pth.n) out.push('not simplified a slice at a time: ' + JSON.stringify(L));
        P.simp = L;
        const f = STUDIO.pf(Pth.src);
        if (!f || !f.own || f.n !== Pth.n || f.state !== 'ok') out.push('its keys not held here: ' + JSON.stringify(f));
        if (!/^Recorded 10:00 in [\\d,]+ keys \\(from [\\d,]+ samples\\), kept as the file recordings\\/Box-1\\.json, stopped at 10 minutes/.test(REC_NOTE.text)) out.push('its note: ' + REC_NOTE.text);
        // drawn at three moments (10 %, 50 % and 90 % in) where the samples were, and a loop later the same
        const p0 = P.V(...it.rec.p), q0 = P.Q(...it.rec.q), s0 = P.V(it.rec.s, it.rec.s, it.rec.s), c0 = R.c0 || 0;
        P.worst = [0, 0]; P.info = [Pth.n, Pth.len, S.length];
        select('');
        for (const fr of [0.1, 0.5, 0.9]) {
          const sm = S[Math.floor(S.length * fr)], t = sm[0] - c0;
          for (const T of [t, t + Pth.len]) {
            const M = P.dec(P.at('box001', T)), w = P.mid(it, P.V(sm[1], sm[2], sm[3]), P.Q(sm[4], sm[5], sm[6], sm[7]), s0), d = P.mid(it, M.p, M.q, M.s).distanceTo(w), a = M.q.angleTo(P.Q(sm[4], sm[5], sm[6], sm[7]));
            P.worst = [Math.max(P.worst[0], d), Math.max(P.worst[1], a * 180 / Math.PI)];
            if (!(d <= 0.005) || !(a <= Math.PI / 180)) out.push('drawn at ' + T.toFixed(3) + ' s ' + (d * 1000).toFixed(2) + ' mm and ' + (a * 180 / Math.PI).toFixed(2) + '° from the sample');
          }
        }
        // (as another device reads it: its keys not held here, fetched from the scene once it is listed)
        window.__rc.src = Pth.src;
        PF.delete(Pth.src);
        P.at('box001', 1);
        return out;
      })()`);
      out.push(...r);
      const file = onDisk('recordings/Box-1.json');
      let j = null;
      try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { out.push('no file on the relay\'s disk: ' + e.message); }
      const rec = await ss(`STU.items.get('box001').rec.path`);
      if (j && (j.studio !== 1 || j.recording !== 1 || j.item !== 'Box' || j.n !== rec.n || j.k.length !== rec.n || j.len !== rec.len || j.k[0][0] !== 0 || j.k[j.k.length - 1][0] !== rec.len || fs.statSync(file).size > 4 << 20)) out.push('its file: ' + JSON.stringify([j.studio, j.recording, j.item, j.n, j.k.length, j.len, rec]));
      if (!await until(`(() => { const f = STUDIO.pf(window.__rc.src); return !!(f && f.state === 'ok' && !f.own); })()`, 20000)) out.push('not read back from the scene: ' + JSON.stringify(await ss('STUDIO.pf(window.__rc.src)')));
      else {
        const r2 = await ss(`(() => {
          const P = window.__rc, it = STU.items.get('box001'), Pth = it.rec.path, S = RECLAST.S, sm = S[Math.floor(S.length * 0.7)], s0 = P.V(it.rec.s, it.rec.s, it.rec.s);
          const M = P.dec(P.at('box001', sm[0] - (RECLAST.c0 || 0))), d = P.mid(it, M.p, M.q, M.s).distanceTo(P.mid(it, P.V(sm[1], sm[2], sm[3]), P.Q(sm[4], sm[5], sm[6], sm[7]), s0));
          return [STUDIO.pf(Pth.src).n === Pth.n, d];
        })()`);
        if (!r2[0] || !(r2[1] <= 0.005)) out.push('read back: ' + JSON.stringify(r2));
      }
      const info = await ss('[window.__rc.info, window.__rc.worst, window.__rc.simp]').catch(() => null);
      if (info && info[0]) console.log(`     (${info[0][2]} samples kept as ${info[0][0]} keys, ${info[0][1]} s, ${(fs.statSync(file).size / 1024).toFixed(0)} KB; drawn within ${(info[1][0] * 1000).toFixed(2)} mm and ${info[1][1].toFixed(3)}° of the samples; simplified in ${info[2] ? `${info[2].ms.toFixed(0)} ms, ${info[2].work.toFixed(0)} ms of work in ${info[2].slices} slices, the longest ${info[2].longest.toFixed(1)} ms` : '?'})`);
      bad(out);
    });
    await step('studio recorder: 18,000 jittery samples (ten minutes of a shaky hand) simplified a slice at a time: the same keys as at once and as the simplifier before slices; its time in all and its longest slice', async () => {
      const r = await rp.evaluate(() => HOST.cur.peek(`(async () => {
        let sd = 7, x = 0, y = 0, z = 0, a = 0;
        const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rel = [];
        for (let i = 0; i < 18000; i++) { x += (rnd() - 0.5) * 0.02; y += (rnd() - 0.5) * 0.02; z += (rnd() - 0.5) * 0.02; a += (rnd() - 0.5) * 0.05; rel.push({ t: i / 30, d: new THREE.Vector3(x, y, z), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)) }); }
        const mid = new THREE.Vector3(0, 0.25, 0);
        // (the simplifier as it was before slices, v125's first: the reference)
        const before = (rel, mid) => {
          const n = rel.length, keep = new Uint8Array(n), todo = [[0, n - 1]], pm = new THREE.Vector3(), qm = new THREE.Quaternion(), wa = new THREE.Vector3(), wb = new THREE.Vector3(), tm = 0.004, ta = 0.9 * Math.PI / 180;
          keep[0] = keep[n - 1] = 1;
          while (todo.length) {
            const [a, b] = todo.pop(), A = rel[a], B = rel[b];
            if (b - a < 2) continue;
            let worst = 1, wi = -1;
            for (let i = a + 1; i < b; i++) { const f = (rel[i].t - A.t) / (B.t - A.t), r = rel[i]; pm.copy(A.d).lerp(B.d, f); qm.copy(A.q).slerp(B.q, f); const e = Math.max(wa.copy(mid).applyQuaternion(qm).add(pm).distanceTo(wb.copy(mid).applyQuaternion(r.q).add(r.d)) / tm, qm.angleTo(r.q) / ta); if (e > worst) { worst = e; wi = i; } }
            if (wi >= 0) { keep[wi] = 1; todo.push([a, wi], [wi, b]); }
          }
          const out = []; for (let i = 0; i < n; i++) if (keep[i]) out.push(i); return out;
        };
        const t0 = performance.now(), A = pathSimplify(rel, mid), t1 = performance.now(), O = before(rel, mid), t2 = performance.now(), B = await simplifySoon(rel, mid, STU.gen);
        return { n: rel.length, keys: A.length, once: A.join() === O.join(), soon: !!B && B.join() === A.join(), msOnce: t1 - t0, msBefore: t2 - t1, L: SIMP.last };
      })()`));
      const out = [];
      if (!r.once || !r.soon || r.n !== 18000 || !(r.keys > 1000) || !r.L || !(r.L.slices >= 2) || !(r.L.longest <= 100)) out.push(JSON.stringify(r));
      if (r.L) console.log(`     (${r.n} jittery samples kept as ${r.keys} keys: at once ${r.msOnce.toFixed(0)} ms (as before slices ${r.msBefore.toFixed(0)} ms); a slice at a time ${r.L.ms.toFixed(0)} ms in all, ${r.L.work.toFixed(0)} ms of work in ${r.L.slices} slices, the longest ${r.L.longest.toFixed(1)} ms)`);
      bad(out);
    });
    await step('studio recorder: a short one still in the record (no file); the refusals without a relay that takes uploads (its longest 120 s, a recording past 2 minutes, more than 600 keys); norm\'s rules for src; the state and layout.json give a file\'s path back; a GLB switch writes its keys turned into a new file, and one that cannot (no relay that takes uploads, its file not in the scene) leaves the object on its original and says why on its card; Move the scene to this circle turns a sound\'s file into a new one, or is refused in words', async () => {
      const r = await ss(`(() => {
        const P = window.__rc, out = [], J = x => JSON.stringify(x), it = STU.items.get('pth501') || putItem('pth501', 'e', norm('e', { name: 'Walker', p: [0, 1, -1] })), u0 = UNDO.length;
        const files0 = STU.files.filter(f => f.path.startsWith('recordings/')).length;
        let x = P.record('pth501', 90, ${CIRCLE});
        const p1 = it.rec.path;
        if (!x.began || !p1 || !p1.k || 'src' in p1 || UNDO.length !== u0 + 1 || KEEP.has('pth501')) out.push('a short one: ' + J([x, p1 && Object.keys(p1), UNDO.length - u0]));
        undo();
        // without a relay that takes uploads (its uploads off): 120 s at most; past 2 minutes, or more than 600 keys, refused
        SRC.upload = false;
        x = P.record('pth501', 10, ${CIRCLE}, 'cancel');
        if (x.cap !== 120) out.push('its longest without uploads: ' + x.cap);
        SRC.upload = true;
        x = P.record('pth501', 3900, ${CIRCLE}, false);
        SRC.upload = false;
        itemAct('recStop');
        SRC.upload = true;
        if (x.cap !== 600 || 'path' in it.rec || !/A recording longer than 2 minutes needs a relay that takes uploads/.test(REC_NOTE.text)) out.push('past 2 minutes: ' + J([x, REC_NOTE.text]));
        SRC.upload = false;
        x = P.record('pth501', 700, (i, H, p0) => H.position.set(p0.x + 0.3 + (i % 2 ? 0.02 : -0.02), p0.y + i * 0.0005, p0.z));
        SRC.upload = true;
        if ('path' in it.rec || !/needs [\\d,]+ keys: a path holds 600 at most in the layout, and a longer one is kept as a file of the scene, which needs a relay that takes uploads/.test(REC_NOTE.text)) out.push('more than 600 keys: ' + REC_NOTE.text);
        if (UNDO.length !== u0 || STU.files.filter(f => f.path.startsWith('recordings/')).length !== files0) out.push('a refusal changed something');
        // norm's rules
        const N = pth => { const r = norm('e', { p: [0, 0, 0], path: pth }); return r ? r.path : null; };
        const res = [J(N({ src: 'recordings/a b-1.json', len: 300.0004, n: 9000, speed: 2 })), J(N({ src: 'recordings/x/y.json', len: 0.001, n: 2 }))].concat([
          { src: 'a.json', len: 5, n: 9 }, { src: 'recordings/a.txt', len: 5, n: 9 }, { src: 'recordings/../a.json', len: 5, n: 9 }, { src: 'recordings/.a.json', len: 5, n: 9 }, { src: 'recordings/a/b/c/d/e.json', len: 5, n: 9 },
          { src: 'recordings/a.json~', len: 5, n: 9 }, { src: 'recordings/a.json', len: 0, n: 9 }, { src: 'recordings/a.json', len: 600.5, n: 9 }, { src: 'recordings/a.json', len: 'x', n: 9 }, { src: 'recordings/a.json', n: 9 },
          { src: 'recordings/a.json', len: 5, n: 1 }, { src: 'recordings/a.json', len: 5, n: 40001 }, { src: 'recordings/a.json', len: 5, n: 2.5 }, { src: 'recordings/a.json', len: 5, n: 9, k: [[0, 0, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 1]] }, { src: 7, len: 5, n: 9 },
        ].map(N));
        const want = [J({ src: 'recordings/a b-1.json', len: 300, n: 9000, play: 'loop', start: 'always', speed: 2 }), J({ src: 'recordings/x/y.json', len: 0.001, n: 2, play: 'loop', start: 'always', speed: 1 })].concat(Array(15).fill(null));
        if (J(res) !== J(want)) out.push('norm\\'s rules: ' + J(res));
        // the state and layout.json: the file's path given back (and a scene's 6,000 not counting it)
        const s = collabState(), a = J(s); collabApply(JSON.parse(a));
        const L = layoutOut(), back = readLayout(JSON.parse(J(L))), bp = back.items.find(q => q.id === 'box001').rec.path;
        if (J(collabState()) !== a || J(bp) !== J(STU.items.get('box001').rec.path) || back.bad || pathKeys('') !== 0) out.push('the state and layout: ' + J([bp, back.bad, pathKeys('')]));
        removeItem('pth501');
        return out;
      })()`);
      // a GLB switch: the figure (stood up from Z up) given the long path's file, switched to a GLB holding it turned: a new
      // file with its keys turned, drawn where it was
      const g = await rp.evaluate(async () => {
        const peek = s => HOST.cur.peek(s);
        peek(`setRec('fig001', { path: Object.assign({}, STU.items.get('box001').rec.path) }), window.__rc.before = window.__rc.dec(window.__rc.at('fig001', 33.3)), 0`);
        await peek(`(async () => { const g = { s: 0.01, q: [-0.7071, 0, 0, 0.7071] }, u0 = UNDO.length; const pm = await pathFilesTurned('figure.fbx', g); window.__rc.n = switchToGLB('figure.fbx', 'models/figure-x.glb', g, null, pm); window.__rc.du = UNDO.length - u0; })()`);
        return peek(`(() => { const P = window.__rc, it = STU.items.get('fig001'), after = P.dec(P.at('fig001', 33.3)), r = P.Q(-0.7071, 0, 0, 0.7071).normalize(), src = it.rec.path.src;
          return { n: P.n, du: P.du, src, own: (STUDIO.pf(src) || {}).own, d: after.p.distanceTo(P.before.p), a: after.q.clone().multiply(r).angleTo(P.before.q) }; })()`);
      });
      if (g.n !== 1 || g.du !== 1 || g.src !== 'recordings/Figure-1.json' || !g.own || !(g.d <= 0.0015) || !(g.a <= 3e-4) || !fs.existsSync(onDisk('recordings/Figure-1.json'))) r.push('a GLB switch: ' + JSON.stringify(g));
      await ss(`(undo(), setRec('fig001', { path: undefined }), 0)`);
      // a switch that cannot turn its file (no relay that takes uploads; its file not in the scene): not switched, said
      const h = await rp.evaluate(async () => {
        const peek = s => HOST.cur.peek(s);
        return peek(`(async () => {
          const g = { s: 0.01, q: [-0.7071, 0, 0, 0.7071] }, out = [], it = STU.items.get('fig001'), u0 = UNDO.length, src = STU.items.get('box001').rec.path.src;
          setRec('fig001', { path: Object.assign({}, STU.items.get('box001').rec.path) });
          SRC.upload = false;
          let pm = await pathFilesTurned('figure.fbx', g), n = switchToGLB('figure.fbx', 'models/figure-x.glb', g, null, pm);
          SRC.upload = true;
          const w1 = heldWords(pm, 'figure.fbx', 'models/figure-x.glb');
          select('fig001'); X.tab = 'item'; renderPanes();
          const card = document.querySelector('#pane-item').textContent;
          out.push({ n, file: it.rec.file, src: it.rec.path.src === src, du: UNDO.length - u0, note: it.swNote, w1, card: card.includes(it.swNote) && !!it.swNote });
          setRec('fig001', { path: { src: 'recordings/none-1.json', len: 5, n: 9, play: 'loop', start: 'always', speed: 1 } });
          const t0 = performance.now();
          pm = await pathFilesTurned('figure.fbx', g); n = switchToGLB('figure.fbx', 'models/figure-x.glb', g, null, pm);
          out.push({ n, file: it.rec.file, ms: performance.now() - t0, note: it.swNote, du: UNDO.length - u0 });
          setRec('fig001', { path: undefined }); it.swNote = ''; select('');
          return out;
        })()`);
      });
      if (h[0].n !== 0 || h[0].file !== 'figure.fbx' || !h[0].src || h[0].du !== 0 || !/^Not switched to models\/figure-x\.glb: its recorded path is kept as the file recordings\/Box-1\.json, and turning it needs a relay that takes uploads\. It stays on figure\.fbx/.test(h[0].note || '') || !h[0].card ||
        !/^Figure was not switched from figure\.fbx to models\/figure-x\.glb: its recorded path is kept as the file recordings\/Box-1\.json, and turning it needs a relay that takes uploads\. It stays as it was \(Switch to the GLB on its card tries again\)\.$/.test(h[0].w1)) r.push('a switch with no relay that takes uploads: ' + JSON.stringify(h[0]));
      if (h[1].n !== 0 || h[1].file !== 'figure.fbx' || h[1].du !== 0 || !(h[1].ms < 3000) || !/its recorded path's file recordings\/none-1\.json could not be read/.test(h[1].note || '')) r.push('a switch whose file is not in the scene: ' + JSON.stringify(h[1]));
      // Move the scene to this circle (a pretend station's circle, its spot 2 m off and turned a quarter): a sound's own recorded
      // path kept as a file turned into a new file, drawn where it was turned with the scene; refused with no relay that takes
      // uploads, nothing moved
      const c = await rp.evaluate(async () => {
        const peek = s => HOST.cur.peek(s);
        return peek(`(async () => {
          const P = window.__rc, out = [], src = STU.items.get('box001').rec.path;
          putItem('snd501', 's', norm('s', { name: 'Walking', file: 'tone.wav', p: [0.5, 1, -1], vol: 1, r: 1.5, loop: true, start: 'always', path: Object.assign({}, src) }));
          const T = 33.3, before = P.dec(P.at('snd501', T)).p, recs0 = JSON.stringify([...STU.items.values()].map(x => x.rec));
          const as = atStation, cs = circleSpot, S = { x: 2, z: -1, yaw: Math.PI / 2 };
          const wait = async re => { for (let i = 0; i < 100 && !re.test(CIRC.note); i++) await new Promise(r => setTimeout(r, 100)); return CIRC.note; };
          try {
            atStation = () => true; circleSpot = () => S;
            SRC.upload = false;
            CIRC.note = ''; sceneToCircle();
            const n1 = await wait(/^Refused|^Moved/);
            out.push({ note: n1, same: JSON.stringify([...STU.items.values()].map(x => x.rec)) === recs0 });
            SRC.upload = true;
            const u0 = UNDO.length;
            CIRC.note = ''; sceneToCircle();
            const n2 = await wait(/^Refused|^Moved/), sr = STU.items.get('snd501').rec;
            const after = P.dec(P.at('snd501', T)).p, want = new THREE.Vector3(S.x + before.z, before.y, S.z - before.x);
            out.push({ note: n2, src: sr.path.src, own: (STUDIO.pf(sr.path.src) || {}).own, d: after.distanceTo(want), du: UNDO.length - u0 });
            undo();
            out.push({ back: STU.items.get('snd501').rec.path.src === src.src && P.dec(P.at('snd501', T)).p.distanceTo(before) < 1e-6 });
          } finally { atStation = as; circleSpot = cs; SRC.upload = true; removeItem('snd501'); CIRC.note = ''; }
          return out;
        })()`);
      });
      if (!/^Refused \(nothing moved\): Walking's recorded path is kept as the file recordings\/Box-1\.json, and turning it needs a relay that takes uploads\.$/.test(c[0].note) || !c[0].same) r.push('the move to the circle with no relay that takes uploads: ' + JSON.stringify(c[0]));
      if (!/^Moved: \d+ items now stand round this circle \(Undo takes it back\)\. A sound's recorded path kept as a file was turned into a new file\.$/.test(c[1].note) || c[1].src !== 'recordings/Walking-1.json' || !c[1].own || !(c[1].d <= 0.0015) || c[1].du !== 1 || !fs.existsSync(onDisk('recordings/Walking-1.json')) || !c[2].back) r.push('the move to the circle: ' + JSON.stringify(c));
      bad(r);
    });
    await step('studio recorder: With my voice (the fake microphone): a page recording with it, its sound uploaded as a mono WAV and placed following the box (sync, skip, len), the path and the sound one Undo step, cut with the loop join; heard from the path\'s start within 50 ms (and at its next pass); Record again with the microphone 1.5 s late writing a new file (the old one kept) and the sound pointed at it, its skip below 0 and its len to the path\'s end, heard within 50 ms and still synced 0.3 s before its end; the state and layout round trip; norm\'s rules; the recording deleted leaving it no longer synced; Undo giving the first file back', async () => {
      const out = [];
      await ss(`(setRec('box001', { path: undefined }), select('box001'), X.tab = 'item', HOST.audio.mute(false), recClock = () => performance.now(), 0)`);
      await ss(`(itemAct('recVoice'), 0)`);
      if (!await until('VOICE.on && !VOICE.asking', 15000)) { bad(['With my voice did not turn on: ' + JSON.stringify(await ss('VOICE'))]); return; }
      await ss(`(renderPanes(), 0)`);
      const sw = await rp.evaluate(() => (document.querySelector('#pane-item [data-id="recvoice"]') || {}).textContent || '');
      if (!/With my voice: on/.test(sw)) out.push('the switch on the card: ' + sw);
      // a recording of 4 s, real time: 0.6 s still, then round, while the microphone records
      const u0 = await ss('UNDO.length');
      // (late: the movement begins as the recording does, before the microphone is on)
      const rec = async late => {
        await ss(`(select('box001'), itemAct('rec'), window.__rc.p0 = STU.items.get('box001').holder.position.clone(), window.__rc.r0 = performance.now(), 0)`);
        const move = `(window.__rc.iv = setInterval(() => { if (!REC) return; const s = Math.max(0, (performance.now() - window.__rc.r0) / 1000 - 0.6), a = 2 * Math.PI * s / 3, H = STU.items.get('box001').holder, p0 = window.__rc.p0; H.position.set(p0.x + 0.5 * Math.sin(a), p0.y, p0.z + 0.5 - 0.5 * Math.cos(a)); recStep(); }, 20), 0)`;
        if (late) await ss(move);
        if (!await until(`!!(REC && REC.v && REC.v.state === 'on')`, 10000)) return 'the microphone did not start: ' + JSON.stringify(await ss('REC && REC.v && [REC.v.state, REC.v.err]'));
        if (!late) await ss(move);
        await rp.waitForTimeout(4000);
        const lvl = await ss('REC && REC.v ? [REC.v.lvl, !!REC.v.an] : null');
        await ss(`(clearInterval(window.__rc.iv), itemAct('recStop'), 0)`);
        if (!await until(`!KEEP.has('box001') && !!voiceOf('box001')`, 30000)) return 'no voice placed: ' + JSON.stringify(await ss('[REC_NOTE.text, KEEP.size]'));
        return lvl;
      };
      const l1 = await rec();
      if (typeof l1 === 'string') { bad(out.concat(l1)); return; }
      const v = await ss(`(() => { const s = voiceOf('box001'), R = RECLAST; return { id: s.id, rec: s.rec, path: STU.items.get('box001').rec.path, plen: STU.items.get('box001').rec.path ? pathLen(STU.items.get('box001').rec.path) : 0, c0: R.c0, lead: (R.v.t0 - R.real0) / 1000, dur: R.v.kept && R.v.kept.dur, undo: UNDO.length, note: REC_NOTE.text }; })()`);
      if (v.undo !== u0 + 1) out.push('the path and its voice not one Undo step: ' + (v.undo - u0));
      if (v.rec.file !== 'sounds/Box-voice-1.wav' || v.rec.on !== 'box001' || v.rec.sync !== 'box001' || v.rec.loop !== false || v.rec.name !== 'Box voice' || !v.path || !v.path.k) out.push('its record: ' + JSON.stringify(v));
      if (!(v.c0 > 0.3) || Math.abs((v.rec.skip || 0) - (v.c0 - v.lead)) > 0.002 || !(Math.abs(v.lead) < 1) || !(Math.abs(v.rec.len - Math.min(v.plen, v.dur - (v.rec.skip || 0))) <= 0.002)) out.push('cut with the loop join: ' + JSON.stringify([v.c0, v.lead, v.rec.skip, v.rec.len, v.dur]));
      if (!/Your voice is Box voice \(mono WAV, 48000 Hz/.test(v.note)) out.push('its note: ' + v.note);
      const wav = fs.existsSync(onDisk('sounds/Box-voice-1.wav')) ? fs.readFileSync(onDisk('sounds/Box-voice-1.wav')) : null;
      if (!wav || wav.toString('latin1', 0, 4) !== 'RIFF' || wav.readUInt16LE(22) !== 1 || wav.readUInt16LE(34) !== 16 || wav.readUInt32LE(24) !== 48000 || !(wav.length > 48000 * 2 * 3)) out.push('its file: ' + (wav ? JSON.stringify([wav.toString('latin1', 0, 4), wav.readUInt16LE(22), wav.readUInt16LE(34), wav.readUInt32LE(24), wav.length]) : 'none'));
      // heard from the path's start: its voice where the path's clock says, now and at its next pass
      await ss(`(select(''), 0)`);
      const vid = v.id;
      if (!await until(`!!STUDIO.voice('${vid}').playing`, 20000)) out.push('the voice did not play: ' + JSON.stringify(await ss(`[STUDIO.voice('${vid}'), STU.items.get('${vid}').F && STU.items.get('${vid}').F.state, !!HOST.audio.fx()]`)));
      else {
        const off = async () => ss(`(() => { const s = STUDIO.voice('${vid}'); return s.now && s.log && s.voiceNow != null ? { d: s.voiceNow - ((s.log.skip || 0) + s.now.e), pass: s.log.pass, e: s.now.e } : null; })()`);
        const a = await off();
        if (!a || !(Math.abs(a.d) <= 0.05)) out.push('its start against the path\'s clock: ' + JSON.stringify(a));
        if (a) console.log(`     (the voice ${(a.d * 1000).toFixed(1)} ms from the path's clock as it plays; skip ${v.rec.skip} s, len ${v.rec.len} s, the microphone ${(v.lead * 1000).toFixed(0)} ms late, the level meter ${JSON.stringify(l1)})`);
        const p0 = a ? a.pass : -1;
        if (!await until(`(() => { const s = STUDIO.voice('${vid}'); return !!(s.log && s.log.pass > ${p0} && s.playing); })()`, 15000)) out.push('not started again at the next pass: ' + JSON.stringify(await ss(`STUDIO.voice('${vid}')`)));
        else { await rp.waitForTimeout(300); const b = await off(); if (!b || !(Math.abs(b.d) <= 0.05)) out.push('at its next pass: ' + JSON.stringify(b)); else console.log(`     (at its next pass ${(b.d * 1000).toFixed(1)} ms)`); }
      }
      // Record again, the microphone 1.5 s late: a new file (the old one kept as it was), the same sound pointed at it; its skip
      // below 0 (it starts that much after the path) and its len to the path's end (its file's end, dur - skip), heard where
      // the path's clock says and still synced 0.3 s before its end
      const st0 = fs.statSync(onDisk('sounds/Box-voice-1.wav'));
      await rp.evaluate(() => { const md = navigator.mediaDevices, g = md.getUserMedia.bind(md); window.__gum = g; md.getUserMedia = c => new Promise(r => setTimeout(r, 1500)).then(() => g(c)); });
      const l2 = await rec(true);
      await rp.evaluate(() => { navigator.mediaDevices.getUserMedia = window.__gum; });
      if (typeof l2 === 'string') out.push('again: ' + l2);
      else {
        const w = await ss(`(() => { const s = voiceOf('box001'), R = RECLAST, P = STU.items.get('box001').rec.path, D = pathLen(P), sc = sceneClock;
          let end = null, past = null;
          try { sceneClock = () => 10 * D + (s.rec.len - 0.3); end = syncAt(s, performance.now(), R.v.kept.dur); } finally { sceneClock = sc; }
          return { id: s.id, file: s.rec.file, n: [...STU.items.values()].filter(x => x.kind === 's' && x.rec.sync === 'box001').length, skip: s.rec.skip, len: s.rec.len, plen: D, dur: R.v.kept.dur, lead: (R.v.t0 - R.real0) / 1000, c0: R.c0, end }; })()`), st1 = fs.statSync(onDisk('sounds/Box-voice-1.wav'));
        if (w.id !== vid || w.file !== 'sounds/Box-voice-2.wav' || w.n !== 1 || st1.mtimeMs !== st0.mtimeMs || !fs.existsSync(onDisk('sounds/Box-voice-2.wav'))) out.push('Record again: ' + JSON.stringify([w, st0.mtimeMs, st1.mtimeMs]));
        if (!(w.lead > 1.3) || !(w.skip < -0.5) || Math.abs(w.skip - (w.c0 - w.lead)) > 0.002 || !(Math.abs(w.len - Math.min(w.plen, w.dur - w.skip)) <= 0.002) || !(w.len > w.dur + 0.5) ||
          !w.end || !(Math.abs(w.end.at - (w.skip + w.len - 0.3)) <= 0.002) || !(w.end.at < w.dur)) out.push('the microphone 1.5 s late: ' + JSON.stringify(w));
        else console.log(`     (the microphone ${(w.lead * 1000).toFixed(0)} ms late: skip ${w.skip} s, len ${w.len} s of a ${w.plen} s path, its file ${w.dur.toFixed(2)} s; 0.3 s before its end it plays from ${w.end.at.toFixed(2)} s into its file)`);
        if (!await until(`(() => { const s = STUDIO.voice('${vid}'); return !!(s.playing && s.log && s.log.skip < 0); })()`, 20000)) out.push('the late voice did not play: ' + JSON.stringify(await ss(`STUDIO.voice('${vid}')`)));
        else {
          const c = await ss(`(() => { const s = STUDIO.voice('${vid}'); return s.now && s.log && s.voiceNow != null ? { d: s.voiceNow - ((s.log.skip || 0) + s.now.e), e: s.now.e } : null; })()`);
          if (!c || !(Math.abs(c.d) <= 0.05)) out.push('the late voice against the path\'s clock: ' + JSON.stringify(c));
          else console.log(`     (the late voice ${(c.d * 1000).toFixed(1)} ms from the path's clock)`);
        }
      }
      // the state and layout round trip; norm's rules for sync, skip and len
      const r = await ss(`(() => {
        const out = [], J = x => JSON.stringify(x), s = collabState(), a = J(s); collabApply(JSON.parse(a));
        const L = layoutOut(), back = readLayout(JSON.parse(J(L))), br = back.items.find(q => q.id === '${vid}').rec;
        if (J(collabState()) !== a || J(br) !== J(STU.items.get('${vid}').rec) || !('sync' in s['s.${vid}'])) out.push('the state and layout: ' + J(br));
        const N = x => norm('s', Object.assign({ file: 'tone.wav', p: [0, 0, 0] }, x));
        const res = [N({ sync: 'box001', skip: 0.4567, len: 3.21 }), N({ sync: 'box001', skip: -11, len: 700 }), N({ sync: 'box001', skip: 0 }), N({ skip: 1, len: 2 }), N({ sync: 'bad' }), N({ sync: 'box001', skip: 'x' }), N({ sync: 'box001', len: 0 })]
          .map(r => (r ? [r.sync, r.skip, r.len] : null));
        if (J(res) !== J([['box001', 0.457, 3.21], ['box001', -10, 600], ['box001', null, null], [null, null, null], null, null, null])) out.push('norm\\'s rules: ' + J(res));
        // deleted, the recording leaves its voice, no longer synced (its card says so)
        const u0 = UNDO.length;
        select('box001'); itemAct('recDel'); select('${vid}'); X.tab = 'item'; renderPanes();
        const txt = document.querySelector('#pane-item').textContent;
        if (!STU.items.has('${vid}') || syncOf(STU.items.get('${vid}')) || !/no longer synced/.test(txt) || UNDO.length !== u0 + 1) out.push('the recording deleted: ' + J([STU.items.has('${vid}'), UNDO.length - u0, /no longer synced/.test(txt)]));
        undo(); select('');
        if (!syncOf(STU.items.get('${vid}'))) out.push('Undo did not sync it again');
        return out;
      })()`);
      out.push(...r);
      // one Undo step takes the voice and the path back (the voice its first file again, which was never written over)
      const u = await ss(`(() => { undo(); return [!!voiceOf('box001'), 'path' in STU.items.get('box001').rec, voiceOf('box001') && voiceOf('box001').rec.file]; })()`);
      if (u[0] !== true || u[1] !== true || u[2] !== 'sounds/Box-voice-1.wav') out.push('Undo of Record again: ' + JSON.stringify(u));
      const u2 = await ss(`(() => { undo(); return [!!voiceOf('box001'), 'path' in STU.items.get('box001').rec, STU.items.has('${vid}')]; })()`);
      if (u2[0] !== false || u2[1] !== false || u2[2] !== false) out.push('Undo of the first: ' + JSON.stringify(u2));
      await ss(`(HOST.audio.mute(true), 0)`);
      bad(out);
    });
    await step('studio recorder: a streamed voice (the 25 s sounds/long.wav, longer than 20 s) with a 40 s path: started where the path is and at its level at once, kept within 80 ms of the path\'s clock as it plays, set again within 3 s when its element is put 0.5 s off (and started again the same way)', async () => {
      const out = [];
      await rp.click('#explore .tabs button[data-tab="scene"]');   // (a tap)
      await ss(`(HOST.audio.mute(false), select(''), setRec('box001', { path: { k: [[0, 0, 0, 0, 0, 0, 0, 1], [40, 0.5, 0, 0, 0, 0, 0, 1]], play: 'loop', start: 'shown', speed: 1 } }), STU.items.get('box001').shownAt = performance.now(),
        putItem('vst501', 's', norm('s', { name: 'Long voice', file: 'sounds/long.wav', p: [0, 1, 0], on: 'box001', o: [0, 0.5, 0], vol: 1, r: 1.5, start: 'always', loop: false, sync: 'box001' })), 0)`);
      const go = await until(`(() => { const s = STUDIO.voice('vst501'); return !!(s && s.stream && !s.stream.paused && s.now && s.stream.t > 0.3); })()`, 20000);
      if (!go) { bad(['the streamed voice did not play: ' + JSON.stringify(await ss(`[STUDIO.voice('vst501'), STU.items.get('vst501').F && STU.items.get('vst501').F.state]`))]); await ss(`(removeItem('vst501'), setRec('box001', { path: undefined }), HOST.audio.mute(true), 0)`); return; }
      // (sampled over 3 s: the path's moment in its file against the element's)
      const sample = async (ms, every) => { const d = []; for (let t = 0; t < ms; t += every) { const s = await ss(`(() => { const s = STUDIO.voice('vst501'); return s.now && s.stream && !s.stream.paused ? s.now.at - s.stream.t : null; })()`); if (s != null) d.push(s); await rp.waitForTimeout(every); } return d; };
      const stat = d => { const a = d.map(Math.abs).sort((x, y) => x - y); return { n: a.length, med: a[Math.floor(a.length / 2)], max: a[a.length - 1] }; };
      await rp.waitForTimeout(1000);
      const s1 = stat(await sample(3000, 200));
      if (!(s1.n >= 8) || !(s1.med <= 0.06) || !(s1.max <= 0.12)) out.push('as it plays: ' + JSON.stringify(s1));
      // put 0.5 s off: set again
      const f0 = await ss(`(() => { const S = STU.items.get('vst501').st; const f = S.fixes || 0; S.el.currentTime += 0.5; return f; })()`);
      const fixed = await until(`(() => { const s = STUDIO.voice('vst501'); return !!(s.stream && s.stream.fixes > ${f0} && s.now && !s.stream.paused && Math.abs(s.now.at - s.stream.t) <= 0.08); })()`, 3000);
      const s2 = stat(await sample(1500, 250));
      if (!fixed || !(s2.med <= 0.08)) out.push('put 0.5 s off: ' + JSON.stringify([fixed, s2, await ss(`STUDIO.voice('vst501').stream`)]));
      // started again (as at a new pass): where its path is, at its level at once
      const g = await ss(`(() => { const it = STU.items.get('vst501'); emitStop(it); emitStep(performance.now()); return { gt: it.gt, want: it.fa * it.rec.vol, src: !!it.src, log: it.syncLog }; })()`);
      if (!g.src || !(g.want > 0.5) || g.gt !== g.want) out.push('started again: ' + JSON.stringify(g));
      await rp.waitForTimeout(1500);
      const s3 = stat(await sample(1500, 250));
      if (!(s3.med <= 0.08)) out.push('started again, as it plays: ' + JSON.stringify(s3));
      const st = await ss(`STUDIO.voice('vst501').stream`);
      console.log(`     (the streamed voice from the path's clock: median ${(s1.med * 1000).toFixed(0)} ms, at most ${(s1.max * 1000).toFixed(0)} ms over ${s1.n} samples; put 0.5 s off, back within 80 ms (median ${(s2.med * 1000).toFixed(0)} ms after); started again, median ${(s3.med * 1000).toFixed(0)} ms; set again ${st && st.fixes} times, its lead ${st && (st.lag * 1000).toFixed(0)} ms)`);
      await ss(`(removeItem('vst501'), setRec('box001', { path: undefined }), HOST.audio.mute(true), 0)`);
      bad(out);
    });
  } finally {
    await rb.close();
    if (RL && RL.proc.exitCode === null) RL.proc.kill();
    try { fs.rmSync(SC, { recursive: true, force: true }); } catch (e) { /* left */ }
  }
});
// The studio's trigger cubes that change pictures on objects (tools/studio/SPEC.md, "Trigger cubes that change textures"),
// on a page of its own at the test scene, with two solid pictures made in the page and served as the scene's own
// (tex/magenta.png, tex/lime.png), Twin (a second object of box.glb) and three cubes put in for these steps: pixels read
// back from renders show the box's front in a cube's picture with a pretend head in the cube and its own outside (Twin
// unchanged); two cubes on one slot, the one entered last wins; a cube that stays holds until Reset what I have seen and
// the lobby; Change texture's preview on the box wins while open; as scanned a colour change shows and a normal-map entry
// is left out (lit takes it), a material as scanned made while a picture is on taking its own; the state and layout.json
// round trip, norm's rules, entries a layout lacks; the page's card (Change a texture... through to the entry, a press
// flashing the box, ✕, Undo; nothing with editing off or for a visitor) and the headset's; the Items card's line;
// deleting and duplicating the box (a cube, a group too), the figure switched to its GLB keeping its entry
block('studio texture swaps', async () => {
  // (no service worker: it takes the page over a few seconds in, and page.route then misses the pictures' requests about
  // one time in three, which reach the server and get its 404; the studio's own fetches are the same either way)
  const tp = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' })).newPage();
  tp.on('pageerror', e => errors.push('studio texture swaps: ' + (e.stack || e.message)));
  tp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio texture swaps: ' + m.text()); });
  const ss = s => tp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => tp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio texture swaps: ' + b)); };
  // (in the page: the scene drawn from a camera of its own and read back where scene points land, only objects drawn; a
  // pretend head (null: nobody) and a frame's steps)
  const HELP = `window.__tx = window.__tx || {
    shot: (eye, tgt, pts) => {
      const W = 320, H = 200, r = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H), cam = new THREE.PerspectiveCamera(60, W / H, 0.02, 200);
      GL.world.updateMatrixWorld(true);
      cam.position.copy(GL.items.localToWorld(new THREE.Vector3(...eye))); cam.lookAt(GL.items.localToWorld(new THREE.Vector3(...tgt))); cam.updateMatrixWorld();
      const hid = [GL.edit, GL.selBox, GL.hoverBox, GL.flashBox, GL.tc].filter(Boolean).concat([...STU.items.values()].filter(i => i.kind !== 'o').map(i => i.holder));
      const keep = hid.map(o => o.visible);
      hid.forEach(o => { o.visible = false; });
      const q0 = GL.camera.quaternion.clone(); GL.camera.quaternion.copy(cam.quaternion); updateLight(false);   // (lit from this camera: the page's own moves only in its frames, which come seconds apart on a slow machine)
      r.setRenderTarget(rt); r.render(GL.scene, cam); GL.camera.quaternion.copy(q0); updateLight(false);
      const px = pts.map(p => { const v = GL.items.localToWorld(new THREE.Vector3(...p)).project(cam), b = new Uint8Array(4); r.readRenderTargetPixels(rt, Math.round((v.x + 1) / 2 * W), Math.round((v.y + 1) / 2 * H), 1, 1, b); return [b[0], b[1], b[2]]; });
      r.setRenderTarget(null); hid.forEach((o, i) => { o.visible = keep[i]; }); rt.dispose();
      return px;
    },
    at: p => { shownFor(p); itemsStep(0, performance.now()); return 0; },
  }`;
  // (the box's and Twin's front faces, seen from in front of both; a pixel's colour in words)
  const cls = p => (p[0] - p[1] > 50 && p[2] - p[1] > 50 ? 'magenta' : p[1] - p[0] > 50 && p[1] - p[2] > 50 ? 'lime' : 'own');
  const look = async head => (await ss(`(window.__tx.at(${JSON.stringify(head)}), window.__tx.shot([-0.3, 0.35, 0.4], [-0.3, 0.25, -1.75], [[-1, 0.25, -1.75], [0.4, 0.25, -1.75]]))`)).map(cls);
  const OUT = [3, 1, 6], A = [2.7, 1, 2], AB = [3.3, 1, 2], B = [3.9, 1, 2], C = [7, 1, 2];
  const E = o => Object.assign({ on: 'box001', mat: 0, slot: 'map', file: 'tex/magenta.png' }, o);

  await step('studio texture swaps: pixels: the box in a cube\'s picture with a pretend head in it and its own outside, Twin (the same file) unchanged; two cubes on one slot, the one entered last wins; a cube that stays holds until Reset what I have seen and the lobby; Change texture\'s preview wins while open', async () => {
    await tp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await tp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { errors.push('studio texture swaps: the test scene did not load'); return; }
    // two solid pictures made in the page, served as the scene's own
    const pics = await tp.evaluate(() => Object.fromEntries([['magenta', '#ff00ff'], ['lime', '#3cff28']].map(([n, c]) => { const cv = document.createElement('canvas'); cv.width = cv.height = 8; const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 8, 8); return [n, cv.toDataURL('image/png').split(',')[1]]; })));
    await tp.route('**/scenes/test/tex/*.png*', route => { const n = /tex\/(\w+)\.png/.exec(route.request().url()); route.fulfill({ body: Buffer.from(pics[n && pics[n[1]] ? n[1] : 'magenta'], 'base64'), contentType: 'image/png' }); });
    await ss(`(${HELP}, setFiles(STU.files.concat([{ path: 'tex/magenta.png', bytes: 90, at: 7, kind: 'image' }, { path: 'tex/lime.png', bytes: 90, at: 7, kind: 'image' }])), setRec('box001', { anim: 'off' }),
      putItem('twn001', 'o', norm('o', { name: 'Twin', file: 'box.glb', p: [0.4, 0.25, -2], anim: 'off' })),
      putItem('txa001', 'c', norm('c', { name: 'Magenta', p: [3, 1, 2], size: [1, 2, 1], tex: [${JSON.stringify(E())}] })),
      putItem('txb001', 'c', norm('c', { name: 'Lime', p: [3.6, 1, 2], size: [1, 2, 1], tex: [${JSON.stringify(E({ file: 'tex/lime.png' }))}] })),
      putItem('txc001', 'c', norm('c', { name: 'Stays', p: [7, 1, 2], size: [1, 2, 1], mode: 'stay', tex: [${JSON.stringify(E({ file: 'tex/lime.png' }))}] })), 0)`);
    const out = [];
    if (!await until(`!!STU.items.get('twn001').model && ['tex/magenta.png', 'tex/lime.png'].every(p => (STUDIO.tex().pics[p] || {}).state === 'ready')`, 30000)) { out.push('the pictures were not read: ' + JSON.stringify(await ss('STUDIO.tex()'))); bad(out); return; }
    const pv = await ss(`STUDIO.tex().pics`);
    if (!pv['tex/magenta.png'].t[0] || pv['tex/magenta.png'].t[1] || pv['tex/magenta.png'].w !== 8) out.push('a picture for a GLB: read once, one texture without flipping, made ahead: ' + JSON.stringify(pv));
    const seq = [['outside', OUT, 'own'], ['in Magenta', A, 'magenta'], ['in both, Lime entered last', AB, 'lime'], ['in Lime only', B, 'lime'], ['in both, Magenta entered last', AB, 'magenta'], ['outside', OUT, 'own'],
      ['in Stays', C, 'lime'], ['out of Stays', OUT, 'lime'], ['in Magenta after Stays', A, 'magenta'], ['out of Magenta, Stays still on', OUT, 'lime']];
    for (const [w, h, want] of seq) { const got = await look(h); if (got[0] !== want || got[1] !== 'own') out.push(`${w}: the box ${got[0]} (not ${want}), Twin ${got[1]}`); }
    const on = await ss(`(window.__tx.at(${JSON.stringify(A)}), JSON.stringify(STUDIO.tex('box001').on) + JSON.stringify(STUDIO.tex('twn001').on))`);
    if (on !== '[["map","lit","magenta.png"]][]') out.push('the box\'s materials in Magenta (Twin\'s none): ' + on);
    await ss(`(resetSeen(), 0)`);
    if ((await look(OUT))[0] !== 'own') out.push('Reset what I have seen did not give its own picture back');
    await look(C); await look(OUT);
    await ss(`(studioLobby(), 0)`);
    if ((await look(OUT))[0] !== 'own') out.push('the lobby hook did not give its own picture back');
    // Change texture's preview on the box wins while it is open (its own back), the cube's again once it closes
    await look(A);
    await ss(`(select('box001'), ctOpen('box001'), 0)`);
    const held = [await ss(`CT.id`), (await look(A))[0], await ss(`STUDIO.tex('box001').sig`)];
    await ss(`(ctClose(), select(''), 0)`);
    const after = (await look(A))[0];
    if (held[0] !== 'box001' || held[1] !== 'own' || held[2] !== 'held' || after !== 'magenta') out.push('Change texture\'s preview on it (open, then closed): ' + JSON.stringify([held, after]));
    await look(OUT);
    bad(out);
  });

  await step('studio texture swaps: as scanned a colour change shows and a normal-map entry is left out, lit takes it; a material as scanned made while a picture is on takes its own', async () => {
    const out = [];
    await ss(`(setRec('txa001', { tex: [${JSON.stringify(E())}, ${JSON.stringify(E({ slot: 'normalMap', file: 'tex/lime.png' }))}] }), window.__tx.at(${JSON.stringify(OUT)}))`);
    const own = await ss(`JSON.stringify(STUDIO.tex('box001').mats)`);
    // in Magenta lit (nothing as scanned made yet), then as scanned there: made from its own pictures, the cube's on it
    await look(A);
    const lit = await ss(`[JSON.stringify(STUDIO.tex('box001').on), !!STU.items.get('box001').model.meshes[0].userData.scan]`);
    await ss(`(setRec('box001', { light: 'scan' }), 0)`);
    const sc = [(await look(A))[0], await ss(`JSON.stringify(STUDIO.tex('box001').on.slice().sort())`), await ss(`JSON.stringify(STUDIO.tex('box001').mats)`)];
    await look(OUT);
    const scOut = await ss(`STUDIO.tex('box001').mats`);
    if (lit[0] !== '[["map","lit","magenta.png"],["normalMap","lit","lime.png"]]' || lit[1]) out.push('lit in Magenta: its colour and normal map: ' + JSON.stringify(lit));
    if (sc[0] !== 'magenta' || sc[1] !== '[["map","lit","magenta.png"],["map","scan","magenta.png"],["normalMap","lit","lime.png"]]' || /"scan",\{[^}]*normalMap/.test(sc[2])) out.push('as scanned in Magenta: the colour shown, no normal map on the scanned material: ' + JSON.stringify(sc));
    const litOwn = JSON.parse(own)[0][0][1], scanOwn = scOut[0].find(x => x[0] === 'scan');
    if (!scanOwn || scanOwn[1].map !== litOwn.map || scOut[0].find(x => x[0] === 'lit')[1].map !== litOwn.map || ('normalMap' in scOut[0].find(x => x[0] === 'lit')[1]) !== ('normalMap' in litOwn)) out.push('out of the cube, lit and as scanned their own pictures (the scanned one made while the cube\'s was on): ' + JSON.stringify([own, scOut]));
    await ss(`(setRec('box001', { light: 'lit' }), setRec('txa001', { tex: [${JSON.stringify(E())}] }), 0)`);
    bad(out);
  });

  await step('studio texture swaps: the state and layout.json carry a cube\'s entries and give them back; norm\'s rules (bad entries dropped, one per object, material and slot, 16 at most, not a list: a bad record); a layout\'s bad entries counted and those for objects it lacks dropped', async () => {
    const st = await ss(`(() => {
      const J = x => JSON.stringify(x), E = o => Object.assign(${JSON.stringify(E())}, o), s = collabState(), a = J(s); collabApply(JSON.parse(a));
      const N = x => norm('c', Object.assign({ p: [0, 1, 0] }, x)), many = Array.from({ length: 17 }, (_, i) => E({ mat: i }));
      const L = layoutOut(), back = readLayout(JSON.parse(J(L)));
      const lay = readLayout({ studio: 1, objects: [{ id: 'box001', file: 'box.glb', p: [0, 0, 0] }], cubes: [{ id: 'cub001', p: [0, 1, 0], tex: [E(), E({ on: 'gon001' }), E({ slot: 'bumpMap' }), E({ mat: -1 }), 'x', E({ file: '../x.png' })] }, { id: 'cub002', p: [0, 1, 0], tex: 'nope' }] });
      STU.badTex = 3; const said = paneBlocks('scene').some(b => /3 of the trigger cubes' texture changes in layout.json could not be read/.test(b.p || '')); STU.badTex = 0;
      return [J(s['c.txa001'].tex), J(collabState()) === a, J(N({ tex: [E()] }).tex), 'tex' in N({ tex: [] }), 'tex' in N({ tex: null }), N({ tex: 'x' }), N({ tex: {} }),
        'tex' in N({ tex: [E({ on: 'BOX' }), E({ mat: -1 }), E({ mat: 1.5 }), E({ mat: 256 }), E({ slot: 'bumpMap' }), E({ file: '../a.png' }), E({ file: 'box.glb' }), {}, null, [E()]] }),
        J(N({ tex: [E(), E({ file: 'tex/lime.png' })] }).tex), N({ tex: many }).tex.length, J(N(N({ tex: many }))) === J(N({ tex: many })), J(N({ tex: [E({ extra: 1 })] }).tex[0]),
        J(L.cubes.find(c => c.id === 'txa001').tex) === J(s['c.txa001'].tex), J(back.items.find(x => x.id === 'txa001').rec) === J(STU.items.get('txa001').rec), back.texBad, 'tex' in L.cubes.find(c => c.id === 'cube01'),
        J(lay.items.find(x => x.id === 'cub001').rec.tex), lay.texBad, lay.bad, said];
    })()`);
    const want = [JSON.stringify([E()]), true, JSON.stringify([E()]), false, false, null, null, false, JSON.stringify([E()]), 16, true, JSON.stringify(E()), true, true, 0, false, JSON.stringify([E()]), 4, 1, true];
    if (JSON.stringify(st) !== JSON.stringify(want)) bad(['the state, norm and layout.json: ' + JSON.stringify(st) + ' (wanted ' + JSON.stringify(want) + ')']);
  });

  await step('studio texture swaps: the page\'s card: Change a texture... (the object from the list or by a click in the scene, a slot, a picture) adds an entry, one Undo step; its row flashes the object in amber; ✕ takes it off, one Undo step; the Items card says so; nothing with editing off or for a visitor', async () => {
    const out = [];
    await ss(`(select('txa001'), X.tab = 'item', renderPanes(), 0)`);
    // (one pick at a time: Pick what it shows ends a texture pick, and the other way round)
    const one = await ss(`[(itemAct('pickFor', 'show', 'txa001'), itemAct('txPick', null, 'txa001'), [STU.pick, !!STU.txp]), (itemAct('pickFor', 'show', 'txa001'), [!!STU.pick, STU.txp]), (STU.pick = null, renderPanes(), 0)]`);
    if (JSON.stringify(one) !== '[[null,true],[true,null],0]') out.push('one pick at a time: ' + JSON.stringify(one));
    const u0 = await ss('UNDO.length');
    await tp.click('#pane-item [data-act="i:txPick"]');
    const p1 = await ss(`[STU.txp && STU.txp.step, !!document.querySelector('#pane-item [data-act="i:txOn"][data-v="twn001"]'), UNDO.length]`);
    await tp.click('#pane-item [data-act="i:txOn"][data-v="box001"]');
    const p2 = await ss(`[STU.txp && STU.txp.step, STU.txp && STU.txp.on, STU.txp && STU.txp.slot, !!document.querySelector('#pane-item [data-act="i:txPic"][data-v="tex/lime.png"]')]`);
    await tp.click('#pane-item [data-act="i:txBack"]');
    await ss(`(pressItem('twn001'), renderPanes(), 0)`);   // (a click on Twin in the scene, as clickAt hands it on)
    const p3 = await ss(`[STU.txp && STU.txp.step, STU.txp && STU.txp.on, STU.sel]`);
    await tp.click('#pane-item [data-act="i:txSlot"][data-v="emissiveMap"]');
    await tp.click('#pane-item [data-act="i:txPic"][data-v="tex/lime.png"]');
    const p4 = await ss(`[JSON.stringify(STU.items.get('txa001').rec.tex), UNDO.length, STU.txp, renderPanes() || document.querySelectorAll('#pane-item [data-act="i:untex"]').length, document.querySelector('#pane-item').textContent.includes('Twin · Glow → lime.png')]`);
    if (p1[0] !== 'obj' || !p1[1] || p1[2] !== u0 || p2[0] !== 'pic' || p2[1] !== 'box001' || p2[2] !== 'map' || !p2[3] || p3[0] !== 'pic' || p3[1] !== 'twn001' || p3[2] !== 'txa001') out.push('the pick: ' + JSON.stringify([p1, p2, p3]));
    if (p4[0] !== JSON.stringify([E(), E({ on: 'twn001', slot: 'emissiveMap', file: 'tex/lime.png' })]) || p4[1] !== u0 + 1 || p4[2] !== null || p4[3] !== 2 || !p4[4]) out.push('the entry added, one Undo step: ' + JSON.stringify(p4));
    // Twin in it: lime glows on Twin, the box magenta (lit and on its material as scanned, made above), for a head in the
    // cube (Twin's material its own clone)
    const tw = await ss(`(window.__tx.at(${JSON.stringify(A)}), [JSON.stringify(STUDIO.tex('twn001').on), JSON.stringify(STUDIO.tex('box001').on), (window.__tx.at(${JSON.stringify(OUT)}), JSON.stringify(STUDIO.tex('twn001').on))])`);
    if (tw[0] !== '[["emissiveMap","lit","lime.png"]]' || tw[1] !== '[["map","lit","magenta.png"],["map","scan","magenta.png"]]' || tw[2] !== '[]') out.push('Twin\'s glow and the box\'s colour in the cube, none outside: ' + JSON.stringify(tw));
    // its row flashes the box in amber; ✕ takes the second entry off (one Undo step), Undo puts it back
    await ss(`(select('txa001'), renderPanes(), 0)`);
    await tp.click('#pane-item [data-act="i:txFlash"][data-v="box001"]');
    const fl = await ss(`(editStep(true), [STU.flash && STU.flash.id, STU.flash && STU.flash.tex, GL.flashBox.visible, GL.flashBox.material.color.getHex() === 0xffc24a, UNDO.length])`);
    if (fl[0] !== 'box001' || !fl[1] || !fl[2] || !fl[3] || fl[4] !== u0 + 1) out.push('its row flashes the box in amber (no Undo step): ' + JSON.stringify(fl));
    await tp.click('#pane-item [data-act="i:untex"][data-v="1"]');
    const un = await ss(`[JSON.stringify(STU.items.get('txa001').rec.tex), UNDO.length, (undo(), JSON.stringify(STU.items.get('txa001').rec.tex))]`);
    if (un[0] !== JSON.stringify([E()]) || un[1] !== u0 + 2 || un[2] !== p4[0]) out.push('✕ and Undo: ' + JSON.stringify(un));
    // the Items card's line
    const card = await ss(`(() => { const c = paneBlocks('items').flatMap(b => b.grid || []).find(x => x.v === 'txa001'); return c && c.sub; })()`);
    if (card !== 'Cube · shows 0, hides 0, textures 2') out.push('the Items card\'s line: ' + card);
    // editing off, and a visitor: no pick and no change
    const off = await ss(`(() => {
      const r0 = JSON.stringify(STU.items.get('txa001').rec);
      setEdit(false); itemAct('txPick', null, 'txa001'); itemAct('untex', 0, 'txa001'); const a = [STU.txp, JSON.stringify(STU.items.get('txa001').rec) === r0];
      setEdit(true); OPT.visit = true; select('txa001'); itemAct('txPick', null, 'txa001'); itemAct('untex', 0, 'txa001');
      const pick = paneBlocks('item').flatMap(b => b.row || []).find(x => x.id === 'txpick');
      const b = [STU.txp, JSON.stringify(STU.items.get('txa001').rec) === r0, !!(pick && pick.dis)];
      OPT.visit = false; return a.concat(b);
    })()`);
    if (JSON.stringify(off) !== '[null,true,null,true,true]') out.push('editing off and a visitor: ' + JSON.stringify(off));
    bad(out);
  });

  await step('studio texture swaps: the headset\'s card: its rows, Change a texture... by the trigger on the box, a slot and a picture pressed on the panel, ✕', async () => {
    const xr = await ss(`(() => {
      XR.on = true;
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const ids = () => { const out = []; for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); out.push(...XR.main.regions.map(z => z.id)); } X.scroll = {}; return [...new Set(out)]; };
      const press = id => { for (let off = 0; off < 6000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select('txa001'); X.tab = 'item'; X.scroll = {}; draw();
      const u0 = UNDO.length, rows = ids(), r = [rows.includes('txflash:0') && rows.includes('untex:1') && rows.includes('txpick')];
      r.push(press('txpick'), STU.txp && STU.txp.step);
      pressItem('box001');   // (the trigger on the box, as xrPress hands it on)
      r.push(STU.txp && STU.txp.on, ids().includes('txpic:tex/magenta.png'));
      r.push(press('txslot:aoMap'), STU.txp && STU.txp.slot, press('txpic:tex/magenta.png'), JSON.stringify(STU.items.get('txa001').rec.tex.slice(-1)[0]), UNDO.length - u0);
      r.push(press('untex:2'), STU.items.get('txa001').rec.tex.length, UNDO.length - u0);
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return r;
    })()`);
    const want = [true, true, 'obj', 'box001', true, true, 'aoMap', true, JSON.stringify(E({ slot: 'aoMap' })), 1, true, 2, 2];
    if (JSON.stringify(xr) !== JSON.stringify(want)) bad(['the headset\'s card: ' + JSON.stringify(xr) + ' (wanted ' + JSON.stringify(want) + ')']);
  });

  await step('studio texture swaps: deleting the box takes its entries out of every cube (one Undo step brings them back); duplicating it adds entries for the copy beside its own; a cube\'s copy keeps its entries; a group\'s copy; the figure switched to its GLB keeps its entry, its materials found again', async () => {
    const out = [];
    await ss(`(setRec('txa001', { tex: [${JSON.stringify(E())}] }), 0)`);
    const d = await ss(`(() => {
      const J = x => JSON.stringify(x), T = id => J((STU.items.get(id).rec.tex || []).map(e => e.on)), u0 = UNDO.length, r = [];
      deleteItem('box001');
      r.push(T('txa001'), 'tex' in STU.items.get('txb001').rec, 'tex' in STU.items.get('txc001').rec, UNDO.length - u0);
      undo();
      r.push(T('txa001'), T('txb001'), T('txc001'));
      const nid = duplicateItem('box001');
      r.push(J(STU.items.get('txa001').rec.tex.map(e => e.on === nid ? 'copy' : e.on)), J(STU.items.get('txc001').rec.tex.map(e => e.on === nid ? 'copy' : e.on)), UNDO.length - u0);
      undo();
      const cid = duplicateItem('txa001');
      r.push(J(STU.items.get(cid).rec.tex) === J(STU.items.get('txa001').rec.tex));
      undo();
      putItem('grp001', 'g', norm('g', { name: 'Pair', items: ['box001', 'txb001'] }));
      const before = new Set(STU.items.keys()), gid = duplicateGroup(STU.items.get('grp001')), made = [...STU.items.keys()].filter(k => !before.has(k));
      const bc = made.find(k => STU.items.get(k).kind === 'o'), cc = made.find(k => STU.items.get(k).kind === 'c');
      r.push(!!gid, J(STU.items.get(cc).rec.tex.map(e => e.on === bc ? 'copy' : e.on)), J(STU.items.get('txa001').rec.tex.map(e => e.on === bc ? 'copy' : e.on)));
      undo(); removeItem('grp001');
      return r;
    })()`);
    const want = ['[]', false, false, 1, '["box001"]', '["box001"]', '["box001"]', '["box001","copy"]', '["box001","copy"]', 1, true, true, '["copy"]', '["box001","copy"]'];
    if (JSON.stringify(d) !== JSON.stringify(want)) out.push('delete, duplicate, a cube\'s copy, a group\'s copy: ' + JSON.stringify(d) + ' (wanted ' + JSON.stringify(want) + ')');
    // the materials found again: by meshes and names, by names, and none when not known; an entry's material changed in a switch's change
    const rm = await ss(`(() => {
      const J = x => JSON.stringify(x), a = { name: 'a', meshes: ['m1'] }, b = { name: 'b', meshes: ['m2'] }, n = x => Object.assign({}, x, { meshes: [] });
      const r = [J(texRemap([a, b], [b, a])), J(texRemap([n(a), n(b)], [n(b), n(a)])), J(texRemap([{ name: '', meshes: [] }], [{ name: '', meshes: [] }, { name: '', meshes: [] }])), texRemap(null, [a])];
      change(() => texSwitched(new Set(['box001']), [3]));
      r.push(STU.items.get('txa001').rec.tex[0].mat);
      undo();
      r.push(STU.items.get('txa001').rec.tex[0].mat);
      return r;
    })()`);
    if (JSON.stringify(rm) !== '["[1,0]","[1,0]","[-1]",null,3,0]') out.push('texRemap and texSwitched: ' + JSON.stringify(rm));
    // the figure with an entry, converted to a GLB and switched to it: its entry kept (the same object), on the material
    // found again, put on its GLB's model for a head in the cube
    await ss(`(setRec('txa001', { tex: [${JSON.stringify(E())}, ${JSON.stringify(E({ on: 'fig001' }))}] }), STUDIO.lastGLB = null, convertFile('figure.fbx'), 0)`);
    if (!await until(`!CV.busy && !!STUDIO.lastGLB`, 90000) || !await ss('STUDIO.lastGLB.ok')) { out.push('figure.fbx was not converted: ' + await ss('CV.note')); bad(out); return; }
    const bytes = Buffer.from(await ss(`(() => { const u = new Uint8Array(STUDIO.lastGLB.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
    const pat = '**/scenes/test/models/figure.glb*';
    await tp.route(pat, route => route.fulfill({ body: bytes, contentType: 'model/gltf-binary' }));
    const mats = await ss(`[JSON.stringify(STUDIO.lastGLB.mats0), JSON.stringify(STUDIO.lastGLB.mats), JSON.stringify(texRemap(STUDIO.lastGLB.mats0, STUDIO.lastGLB.mats))]`);
    await ss(`(setFiles(STU.files.concat({ path: 'models/figure.glb', bytes: ${bytes.length}, at: 7, kind: 'model' })), GLBREC.set('models/figure.glb', { at: 7, rec: STUDIO.lastGLB.record, p: null }), switchToGLB('figure.fbx', 'models/figure.glb', STUDIO.lastGLB.record, texRemap(STUDIO.lastGLB.mats0, STUDIO.lastGLB.mats)))`);
    const sw = await until(`(() => { const f = STU.items.get('fig001'); return f.rec.file === 'models/figure.glb' && !!f.model && f.built === f.E.gen; })()`, 30000);
    const g = await ss(`[JSON.stringify(STU.items.get('txa001').rec.tex[1]), (window.__tx.at(${JSON.stringify(A)}), JSON.stringify(STUDIO.tex('fig001').on)), (window.__tx.at(${JSON.stringify(OUT)}), JSON.stringify(STUDIO.tex('fig001').on))]`);
    if (!sw || mats[2] !== '[0]' || g[0] !== JSON.stringify(E({ on: 'fig001' })) || g[1] !== '[["map","lit","magenta.png"]]' || g[2] !== '[]') out.push('the figure switched to its GLB keeps its entry: ' + JSON.stringify({ sw, mats, g }));
    await ss(`(undo(), setFiles(STU.files.filter(f => !/^models\\//.test(f.path))), GLBREC.delete('models/figure.glb'), 0)`);
    await tp.unroute(pat);
    bad(out);
    await tp.context().close();
  });
});
