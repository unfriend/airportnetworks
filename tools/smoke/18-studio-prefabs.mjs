import { SMOKE_URL, base, block, browser, errors, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
// Prefabs (slices P1 and P2, 7 December 2026; docs/agents/studio.md, "Prefabs"): a relay of its own over a temporary copy
// of the test scene and a second scene, atelier (a box.glb of other content, the same tone.wav and figure, a prefab Crate):
// Save as prefab... on a group's card (a page's field, the left-out words, Save it again replaces) and on an item's; the
// file read back; placed twice from the Add pane's shelf (fresh ids, every reference inside its own copy, cut-outs still
// locked, nothing locked in place, one Undo step each, numbered names, selected); the room's state; a full scene; &visit;
// a read-only source; Remove with two presses; another scene's prefab (its files brought in: the same reused, another by
// that name kept and the prefab's under from-atelier/); P5's linked copies (a prefab of its own, Gadget: placed, moved,
// duplicated, followed, unlinked, saved from a copy, removed); a pretend headset off the origin (in front, facing it)
block('studio prefabs', async () => {
  const { spawn } = await import('node:child_process');
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(SMOKE_URL)), '..'), TS = path.join(ROOT, 'tools', 'studio', 'test', 'scenes');
  const { layoutText } = await import('../../relay/scenes.mjs');
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-prefab-')), SC = path.join(TMP, 'scenes'), AT = path.join(SC, 'atelier');
  fs.cpSync(path.join(TS, 'test'), path.join(SC, 'test'), { recursive: true });
  fs.mkdirSync(path.join(AT, 'prefabs'), { recursive: true });
  fs.copyFileSync(path.join(TS, 'rig', 'dancer.glb'), path.join(AT, 'box.glb'));
  for (const f of ['tone.wav', 'figure.fbx', 'figure.png']) fs.copyFileSync(path.join(TS, 'test', f), path.join(AT, f));
  fs.writeFileSync(path.join(AT, 'prefabs', 'Crate.json'), layoutText({ studio: 1, prefab: 1, name: 'Crate', saved: '2026-12-07T12:00:00.000Z', from: 'atelier', front: 1, box: [1, 1.8, 0.6],
    objects: [{ id: 'crt001', name: 'Chest', file: 'box.glb', p: [-0.3, 0, 0], q: [0, 0, 0, 1], s: 1, light: 'lit' }, { id: 'stt001', name: 'Statue', file: 'figure.fbx', p: [0.3, 0, 0], q: [-0.7071, 0, 0, 0.7071], s: 0.01, light: 'lit' }],
    sounds: [{ id: 'hum001', name: 'Hum', file: 'tone.wav', p: [-0.3, 0.6, 0], vol: 0.8, r: 1.5, loop: true, start: 'shown', on: 'crt001', o: [0, 0.4, 0] }],
    groups: [{ id: 'cgr001', name: 'Crate', items: ['crt001', 'stt001', 'hum001'] }],
    files: [{ path: 'box.glb', bytes: 1 }, { path: 'figure.fbx', bytes: 1 }, { path: 'tone.wav', bytes: 1 }] }));
  const bad = (list, who) => { if (list.length) errors.push(...list.map(b => 'studio prefabs: ' + (who ? who + ': ' : '') + b)); };
  const J = JSON.stringify, onDisk = rel => path.join(SC, 'test', ...rel.split('/'));
  // (a prefab's picture, P3: the share of its pixels away from a model picture's dark background (pvBack's gradient), read
  // in a page from the JPEG's bytes; review of P3: a picture of nothing would pass the checks of its kind and size)
  const cover = (pg, b) => pg.evaluate(async b64 => {
    const bm = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: 'image/jpeg' })), S = bm.width, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const x = cv.getContext('2d'), gr = x.createRadialGradient(S / 2, S * 0.42, S * 0.05, S / 2, S / 2, S * 0.75);
    gr.addColorStop(0, '#1d2c44'); gr.addColorStop(1, '#070c16'); x.fillStyle = gr; x.fillRect(0, 0, S, S);
    const bg = x.getImageData(0, 0, S, S).data;
    x.drawImage(bm, 0, 0);
    const d = x.getImageData(0, 0, S, S).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg[i]) + Math.abs(d[i + 1] - bg[i + 1]) + Math.abs(d[i + 2] - bg[i + 2]) > 36) n++;
    return +(n / (S * S)).toFixed(3);
  }, b.toString('base64'));
  let RL = null;
  for (let p = 9010; p < 9040 && !RL; p++) {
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
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const up = await ctx.newPage(), perr = [];
  up.on('pageerror', e => perr.push(e.stack || e.message));
  up.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) perr.push(m.text()); });
  const ss = s => up.evaluate(s => HOST.cur.peek(s), s), until = (src, ms) => up.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const click = sel => up.evaluate(sel => { HOST.cur.peek('renderPanes()'); const b = document.querySelector(sel); if (!b || b.disabled) return false; b.click(); return true; }, sel);
  // (the group Door: the box (its cut-out Hole, locked; its press on Badge and on Figure outside), Badge (following Figure
  // outside), Gate (showing the box and Figure outside, hiding Hole, Badge its key), Chime following the box, Echo following
  // Wall outside; Spin on the box and Chime comes along, Flip on the box and Figure stays; the group and the box locked)
  const SETUP = `(change(() => {
    putItem('hol001', 'x', norm('x', { name: 'Hole', on: 'box001', p: [0, 0.1, 0.26], size: [0.2, 0.2, 0.1] }));
    putItem('bdg001', 'e', norm('e', { name: 'Badge', p: [-0.6, 1, -2.4], behaviour: { kind: 'item', target: 'fig001' } }));
    putItem('gat001', 'c', norm('c', { name: 'Gate', p: [-1, 1, -1.2], show: ['box001', 'fig001'], hide: ['hol001'], key: 'bdg001' }));
    putItem('chi001', 's', norm('s', { name: 'Chime', file: 'tone.wav', p: [-1, 0.8, -2], r: 1, on: 'box001', o: [0, 0.3, 0] }));
    putItem('wal001', 'p', norm('p', { name: 'Wall', shape: 'cube', p: [3, 0.5, -3], size: [1, 1, 0.2] }));
    putItem('ech001', 's', norm('s', { name: 'Echo', file: 'tone.wav', p: [3, 1.2, -3], r: 1, on: 'wal001', o: [0, 0.7, 0] }));
    putItem('flp001', 'q', norm('q', { name: 'Flip', ev: [{ t: 0, on: 'box001', what: 'hide' }, { t: 1, on: 'fig001', what: 'show' }] }));
    putItem('spn001', 'q', norm('q', { name: 'Spin', ev: [{ t: 0, on: 'box001', what: 'show' }, { t: 0.5, on: 'chi001', what: 'sound', how: 'once' }] }));
    setRec('box001', { cutsLocked: true, locked: true, press: { do: [{ on: 'bdg001', what: 'hide' }, { on: 'fig001', what: 'hide' }] } });
    putItem('grp001', 'g', norm('g', { name: 'Door', items: ['box001', 'bdg001', 'gat001', 'chi001', 'ech001'] }));
    setRec('grp001', { locked: true });
  }), 0)`;
  const ORIG = ['box001', 'hol001', 'bdg001', 'gat001', 'chi001', 'ech001', 'spn001', 'grp001'];
  // (in the page: a placed copy's items by their names' base, and what is wrong with its references ([] none))
  const COPY = `((ids) => { const by = {}; for (const id of ids) { const it = STU.items.get(id); if (it) by[it.kind + ':' + it.rec.name.replace(/ \\d+$/, '')] = it; } const o = [], g = Object.values(by).find(it => it.kind === 'g');
    const B = by['o:Box'], H = by['x:Hole'], D = by['e:Badge'], G = by['c:Gate'], C = by['s:Chime'], E = by['s:Echo'], S = by['q:Spin'];
    if (!B || !H || !D || !G || !C || !E || !S || !g) return ['missing: ' + JSON.stringify(Object.keys(by))];
    if (H.rec.on !== B.id) o.push('Hole on ' + H.rec.on);
    if (JSON.stringify(G.rec.show) !== JSON.stringify([B.id]) || JSON.stringify(G.rec.hide) !== JSON.stringify([H.id]) || G.rec.key !== D.id) o.push('Gate ' + JSON.stringify([G.rec.show, G.rec.hide, G.rec.key]));
    if (C.rec.on !== B.id || E.rec.on || D.rec.behaviour) o.push('Chime, Echo, Badge: ' + JSON.stringify([C.rec.on, E.rec.on, D.rec.behaviour]));
    if (JSON.stringify(S.rec.ev.map(e => e.on)) !== JSON.stringify([B.id, C.id])) o.push('Spin acts on ' + JSON.stringify(S.rec.ev.map(e => e.on)));
    if (!B.rec.press || JSON.stringify(B.rec.press.do.map(e => e.on)) !== JSON.stringify([D.id])) o.push('Box press ' + JSON.stringify(B.rec.press));
    if (B.rec.cutsLocked !== true || ids.some(id => STU.items.get(id) && STU.items.get(id).rec.locked)) o.push('locks: cutsLocked ' + B.rec.cutsLocked + ', locked ' + ids.filter(id => STU.items.get(id) && STU.items.get(id).rec.locked));
    if (JSON.stringify([...g.rec.items].sort()) !== JSON.stringify([B.id, D.id, G.id, C.id, E.id].sort())) o.push('the group holds ' + JSON.stringify(g.rec.items));
    return o; })`;
  try {
    await step('studio prefabs: Save as prefab... on a locked group\'s card: a page\'s field (its name filled in), Save it; the file prefabs/Door.json read back (readLayout drops nothing, its records without what is outside, cut-outs still locked, nothing locked in place, its files, its frame); the left-out words; Save it again replaces it; an item\'s card saves one item', async () => {
      const out = [];
      if (!RL) { bad(['no relay of its own started']); return; }
      await up.goto(`http://127.0.0.1:${RL.port}/index.html#studio&scene=test&edit`);
      await up.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      if (!await until(`STUDIO.ready() && STU.listing === 'ok' && SRC.prefabs && canWrite()`, 120000)) { bad(['the scene did not load from the relay, or it does not know prefabs: ' + J(await ss('[SRC.kind, SRC.prefabs, SRC.upload, SRC.state, STU.listing]').catch(e => e.message))]); return; }
      await ss(SETUP);
      await ss(`(setEdit(true), select('grp001'), X.tab = 'item', renderPanes(), 0)`);
      if (!await click('#pane-item [data-act="pfsave"]')) { bad(['no Save as prefab... on the group\'s card']); return; }
      const v = await up.inputValue('#stuPrefabName').catch(() => null);
      if (v !== 'Door') out.push('the field holds ' + J(v));
      await up.fill('#stuPrefabName', 'Door');
      await click('#pane-item [data-act="pfput"]');
      if (!await until(`!!STUDIO.prefabSaved && STUDIO.prefabSaved.path === 'prefabs/Door.json'`, 20000) || !fs.existsSync(onDisk('prefabs/Door.json'))) { bad(['not saved: ' + J(await ss('PFB.say'))]); return; }
      const text = fs.readFileSync(onDisk('prefabs/Door.json'), 'utf8'), j = JSON.parse(text), recs = [].concat(...['objects', 'cubes', 'sounds', 'cuts', 'groups', 'empties', 'sequences', 'shapes'].map(k => j[k] || []));
      const by = Object.fromEntries(recs.map(r => [r.id, r]));
      if (j.studio !== 1 || j.prefab !== 1 || j.name !== 'Door' || j.from !== 'test' || ![0, 1, 2, 3].includes(j.front) || !Array.isArray(j.box) || j.box.length !== 3) out.push('its head: ' + J({ studio: j.studio, prefab: j.prefab, name: j.name, from: j.from, front: j.front, box: j.box }));
      if (J(Object.keys(by).sort()) !== J([...ORIG].sort()) || /fig001|wal001|flp001/.test(text)) out.push('its records: ' + J(Object.keys(by)) + (/fig001|wal001|flp001/.test(text) ? ' (and something outside named)' : ''));
      if (!by.box001 || by.box001.cutsLocked !== true || recs.some(r => 'locked' in r) || !by.gat001 || by.gat001.key !== 'bdg001' || J(by.gat001.show) !== J(['box001']) || (by.ech001 && 'on' in by.ech001) || (by.bdg001 && 'behaviour' in by.bdg001) || !by.box001.press || J(by.box001.press.do.map(e => e.on)) !== J(['bdg001'])) out.push('its references: ' + J([by.box001 && by.box001.cutsLocked, recs.filter(r => 'locked' in r).map(r => r.id), by.gat001, by.ech001, by.bdg001, by.box001 && by.box001.press]));
      if (J((j.files || []).map(f => f.path)) !== J(['box.glb', 'tone.wav']) || j.files.some(f => !(f.bytes > 0))) out.push('its files: ' + J(j.files));
      if (text.split('\n').length < recs.length + 8) out.push('not one item a line');
      const rl = await ss(`(L => [L.bad, L.items.length])(readLayout(${J(j)}))`);
      if (rl[0] !== 0 || rl[1] !== 8) out.push('readLayout: ' + J(rl));
      // (its frame: the pivot the members' middles on the floor; heights kept)
      const pv = await ss(`(() => { const g = STU.items.get('grp001'), P = groupPivot(g, new THREE.Vector3()); return [P.x, P.z, STU.items.get('box001').rec.p]; })()`);
      if (Math.abs(by.box001.p[0] - (pv[2][0] - pv[0])) > 0.002 || Math.abs(by.box001.p[2] - (pv[2][2] - pv[1])) > 0.002 || by.box001.p[1] !== pv[2][1]) out.push('its frame: the box at ' + J(by.box001.p) + ', the pivot ' + J(pv));
      const say = await ss('PFB.say'), left = say && say.left || '';
      for (const w of ['the sequence Flip, which also acts on Figure outside the group', 'Gate no longer shows Figure, outside the group', 'pressing Box no longer acts on Figure, outside the group', 'Echo no longer follows Wall and sounds where it is now', 'Badge no longer follows Figure, outside the group']) if (!left.includes(w)) out.push('the left-out line lacks "' + w + '": ' + left);
      if (!/^Saved as the prefab Door \(7 items\)/.test(say && say.text)) out.push('its words: ' + J(say));
      // (P3: its picture, taken as it was saved: previews/prefabs/Door.json.jpg, a JPEG within the relay's 200 KB; its card's)
      const pj = onDisk('previews/prefabs/Door.json.jpg'), pb = fs.existsSync(pj) ? fs.readFileSync(pj) : null, sp = await ss('STUDIO.prefabSaved && STUDIO.prefabSaved.pic');
      if (sp !== 'up' || !pb || pb[0] !== 0xff || pb[1] !== 0xd8 || pb.length > 200 << 10) out.push('its picture: ' + J([sp, pb && pb.length, pb && [pb[0], pb[1]], say]));
      const cv = pb ? await cover(up, pb) : 0;
      if (!(cv > 0.05)) out.push('its picture is mostly background: ' + cv + ' of its pixels show something');
      // (drawn as a model's picture draws a model (pvShot): every colour picture of its members linear, every glTF material
      // with the soft room to reflect, the scene with no environment of its own; the figure, a textured FBX, too)
      const mats = await ss(`(() => { const o = []; for (const id of ['box001', 'fig001']) { const it = STU.items.get(id); if (!it || !it.holder) { o.push(id + ': not built'); continue; }
        it.holder.traverse(n => { for (const m of [].concat(n.material || [])) { for (const k of ['map', 'emissiveMap']) if (m[k] && (THREE.COMPAT && THREE.COMPAT.rev >= 150 ? m[k].colorSpace !== THREE.NoColorSpace && m[k].colorSpace !== THREE.LinearSRGBColorSpace : m[k].encoding !== THREE.LinearEncoding)) o.push(id + ' ' + k + ' colour space ' + m[k].colorSpace);
          if (m.isMeshStandardMaterial && GL.env && m.envMap !== GL.env) o.push(id + ' ' + (m.name || m.type) + ' without the soft room'); } }); }
        if (GL.scene.environment) o.push('the scene has an environment'); return o; })()`);
      if (mats.length) out.push('its members not drawn as a model picture draws them: ' + mats.slice(0, 4).join('; '));
      if (!await until(`(x => !!x && JSON.stringify(x.card) === '["prefabs/Door.json"]')(STUDIO.prefab.state().mine.find(x => x.path === 'prefabs/Door.json'))`, 15000)) out.push('its card\'s picture: ' + J(await ss(`STUDIO.prefab.state().mine.map(x => [x.path, x.card])`)));
      const tp = pb ? fs.statSync(pj).mtimeMs : 0;
      // (the same name again: asked, then replaced)
      const t0 = fs.statSync(onDisk('prefabs/Door.json')).mtimeMs;
      await until(`STU.fileMap.has('prefabs/Door.json')`, 10000);
      await ss(`(STUDIO.prefabSaved = null, select('grp001'), renderPanes(), 0)`);
      await click('#pane-item [data-act="pfsave"]');
      await click('#pane-item [data-act="pfput"]');
      await until(`!!PFB.say && /press Save it again/.test(PFB.say.text)`, 5000);
      const asked = await ss(`[PFB.say && PFB.say.text, PFB.say && PFB.say.c, (renderPanes(), (b => b && b.textContent)(document.querySelector('#pane-item [data-act="pfput"]')))]`);
      if (!/A prefab named Door is there: press Save it again to replace it/.test(asked[0]) || asked[1] !== 'amber' || !/replace/.test(asked[2])) out.push('a taken name: ' + J(asked));
      await click('#pane-item [data-act="pfput"]');
      if (!await until(`!!STUDIO.prefabSaved`, 20000)) out.push('Save it again did not replace it: ' + J(await ss('PFB.say')));
      else if (!(fs.statSync(onDisk('prefabs/Door.json')).mtimeMs >= t0)) out.push('replaced, the file not written');
      else if (!fs.existsSync(pj) || !(fs.statSync(pj).mtimeMs > tp)) out.push('replaced, no new picture taken');
      // (an item's card: one item, its reference out dropped "outside the prefab")
      await ss(`(select('bdg001'), X.tab = 'item', renderPanes(), 0)`);
      if (!await up.$('#pane-item [data-act="pfsave"]')) out.push('no Save as prefab... on an item\'s card');
      const one = await ss(`STUDIO.prefab.save('bdg001', 'Badge', 'number')`);
      const bj = one && fs.existsSync(onDisk(one)) ? JSON.parse(fs.readFileSync(onDisk(one), 'utf8')) : null;
      if (one !== 'prefabs/Badge.json' || !bj || J(Object.keys(bj).filter(k => Array.isArray(bj[k]) && k !== 'files' && k !== 'box')) !== J(['empties']) || bj.empties.length !== 1 || 'behaviour' in bj.empties[0] || !/Badge no longer follows Figure, outside the prefab/.test(await ss('PFB.say.left'))) out.push('one item: ' + J([one, bj, await ss('PFB.say')]));
      // (an empty alone: nothing of its own drawn, so no picture, said; its card falls back as before P3)
      if (fs.existsSync(onDisk('previews/prefabs/Badge.json.jpg')) || await ss('STUDIO.prefabSaved && STUDIO.prefabSaved.pic') !== '' || !/No picture of it was taken/.test(await ss('PFB.say.text'))) out.push('Badge (an empty alone) has a picture, or no word of none: ' + J([fs.existsSync(onDisk('previews/prefabs/Badge.json.jpg')), await ss('PFB.say')]));
      bad(out);
    });

    await step('studio prefabs: the Add pane\'s shelf (Prefabs (n), a card each with its items and size); a press places it twice: fresh ids, every reference inside its own copy (cut-out, key, shows and hides, the following sound, the sequence, the press), cut-outs still locked, nothing locked in place, one Undo step each, numbered names, the new group selected; Undo takes each away; the room\'s state carries it (apply(state()) gives state()); a model\'s clone waits its turn (two a frame); the shelf reads three files at a time', async () => {
      const out = [];
      await ss(`(select(''), X.tab = 'add', renderPanes(), 0)`);
      if (!await until(`(renderPanes(), !!document.querySelector('#explore [data-id="pfadd:test/prefabs/Door.json"]:not([disabled])'))`, 20000)) { bad(['no Door card on the shelf: ' + J(await ss(`paneBlocks('add').filter(b => b.grid && /Prefab/.test(b.label || '')).map(b => [b.label, b.grid.map(c => [c.id, c.sub, c.dis])])`))]); return; }
      const shelf = await ss(`paneBlocks('add').filter(b => b.grid && /^Prefabs \\(/.test(b.label || '')).map(b => [b.label, b.grid.map(c => [c.label, c.sub])])`);
      if (!await until(`(renderPanes(), !!document.querySelector('#explore [data-id="pfadd:test/prefabs/Door.json"] .pic img'))`, 15000)) out.push('the Door card shows no picture');
      if (!shelf.length || !/^Prefabs \(\d\)$/.test(shelf[0][0]) || !shelf[0][1].some(c => c[0] === 'Door' && /^7 items · [\d.]+ × [\d.]+ × [\d.]+ m$/.test(c[1])) || !shelf[0][1].some(c => c[0] === 'Badge' && c[1] === '1 item')) out.push('the shelf: ' + J(shelf));
      const copies = [];
      for (const n of [2, 3]) {
        const before = await ss(`[...STU.items.keys()]`), u0 = await ss('UNDO.length');
        await ss(`(STUDIO.prefabPlaced = null, X.tab = 'add', renderPanes(), 0)`);
        await click('#explore [data-id="pfadd:test/prefabs/Door.json"]');
        if (!await until(`!PFB.busy && !!STUDIO.prefabPlaced`, 20000)) { out.push(`placing ${n - 1}: ` + J(await ss('[PFB.busy, PFB.note]'))); break; }
        const r = await ss(`(() => { const ids = [...STU.items.keys()].filter(id => !${J(before)}.includes(id)); return { ids, sel: STU.sel, undo: UNDO.length - ${u0}, g: STU.sel && STU.items.get(STU.sel) && STU.items.get(STU.sel).rec.name, names: ids.map(id => STU.items.get(id).rec.name).sort(), wrong: ${COPY}(ids), note: PFB.note }; })()`);
        copies.push(r.ids);
        if (r.ids.length !== 8 || r.ids.some(id => ORIG.includes(id)) || r.undo !== 1 || r.g !== 'Door ' + n || !r.sel || r.wrong.length) out.push(`placed ${n - 1}: ` + J(r));
        if (!r.names.includes('Box ' + n) || !r.names.includes('Gate ' + n)) out.push(`placed ${n - 1}, names: ` + J(r.names));
        if (!/^Placed Door \(7 items\) in front of you, selected\.$/.test(r.note)) out.push(`placed ${n - 1}, its words: ` + r.note);
      }
      if (copies.length === 2 && copies[0].some(id => copies[1].includes(id))) out.push('the two copies share ids');
      // (the room: the placed records in it, apply(state()) gives state())
      const room = await ss(`(() => { const st = collabState(), ids = ${J(copies.flat())}; const missing = ids.filter(id => !Object.keys(st).some(k => k.endsWith('.' + id))); collabApply(JSON.parse(JSON.stringify(st))); return [missing, JSON.stringify(collabState()) === JSON.stringify(st)]; })()`);
      if (room[0].length || !room[1]) out.push('the room: ' + J(room));
      // (Undo: the second copy, then the first, gone)
      const un = await ss(`(() => { undo(); const a = ${J(copies[1] || [])}.filter(id => STU.items.has(id)).length; undo(); const b = ${J(copies[0] || [])}.filter(id => STU.items.has(id)).length; return [a, b, ${J(ORIG)}.every(id => STU.items.has(id))]; })()`);
      if (un[0] || un[1] || !un[2]) out.push('Undo: ' + J(un));
      // (a placed prefab's models cloned two a frame)
      const turns = await ss(`(() => { const its = [1, 2, 3, 4, 5].map(() => ({ pfSlow: true })), a = its.map(it => pfTurn(it, 101)), b = its.map(it => pfTurn(it, 102)); return [a, b]; })()`);
      if (J(turns) !== J([[true, true, false, false, false], [true, true, true, true, false]])) out.push('the clones\' turns: ' + J(turns));
      // (the shelf's reads: three at a time, the rest queued; a placing's read goes to the queue's front; all said done)
      await until(`!PFB.reading && !PFB.q.length`, 20000);
      const reads = await ss(`(async () => { const F = [1, 2, 3, 4, 5, 6].map(i => ({ path: 'prefabs/Q' + i + '.json', at: 1 })), es = F.map(f => pfRead(STU.scene, f)), a = [PFB.reading, PFB.q.length];
        const e6 = pfRead(STU.scene, F[5], true), front = e6 === es[5] && PFB.q[0] === es[5];
        await Promise.all(es.map(e => e.p)); const b = [PFB.reading, PFB.q.length, es.every(e => e.state === 'bad')];
        for (const f of F) PFB.cache.delete(pfKey(STU.scene, f.path)); return [a, front, b]; })()`);
      if (J(reads) !== J([[3, 3], true, [0, 0, true]])) out.push('the shelf\'s reads (three at a time): ' + J(reads));
      bad(out);
    });

    await step('studio prefabs: a full scene: the card greyed with its words on the pane, a press refused in words; Manage prefabs...: Remove asks first, the second press moves it into the scene\'s .trash/ and off the shelf', async () => {
      const out = [];
      // (the scene full of sequences: 50, the most it holds; the prefab brings one)
      const full = await ss(`(() => { change(() => { for (let i = countOf('q'); i < LIMITS.q; i++) putItem('fq' + String(i).padStart(4, '0'), 'q', norm('q', { name: 'Filler', ev: [] }, 'fq' + String(i).padStart(4, '0'))); });
        const c = paneBlocks('add').flatMap(x => x.grid || []).find(x => x.id === 'pfadd:test/prefabs/Door.json'), words = paneBlocks('add').filter(x => x.p && /^No room for Door/.test(x.p)).map(x => x.p); return [!!c && c.dis, words, countOf('q')]; })()`);
      if (!full[0] || !full[1].some(w => /^No room for Door: a scene holds 50 sequences at most\.$/.test(w))) out.push('the card in a full scene: ' + J(full));
      const refused = await ss(`(async () => { const n = STU.items.size, u = UNDO.length, id = await pfPlace('test', 'prefabs/Door.json'); return [id, STU.items.size - n, UNDO.length - u, PFB.note, PFB.noteC]; })()`);
      if (refused[0] !== '' || refused[1] !== 0 || refused[2] !== 0 || !/^No room for Door: a scene holds 50 sequences at most\.$/.test(refused[3]) || refused[4] !== 'amber') out.push('placed in a full scene: ' + J(refused));
      await ss(`(undo(), 0)`);
      await ss(`(PFB.note = '', X.tab = 'add', renderPanes(), 0)`);
      if (!await click('#explore [data-act="pfman"]')) { bad(['no Manage prefabs...']); return; }
      // (a picture beside Badge, Door's copied there on disk and listed, so Remove is seen taking it along)
      const bp = onDisk('previews/prefabs/Badge.json.jpg');
      if (fs.existsSync(onDisk('previews/prefabs/Door.json.jpg'))) fs.copyFileSync(onDisk('previews/prefabs/Door.json.jpg'), bp);
      await ss(`(refreshFiles(), 0)`);
      const hadPic = fs.existsSync(bp) && await until(`PV.files.has('previews/prefabs/Badge.json.jpg')`, 10000);
      if (!hadPic) out.push('no picture beside Badge to remove: ' + J([fs.existsSync(bp), await ss(`[...PV.files.keys()]`)]));
      await click('#explore [data-id="pfdel:prefabs/Badge.json"]');
      const ask = await ss(`(renderPanes(), (b => b && b.textContent)(document.querySelector('#explore [data-id="pfdel:prefabs/Badge.json"]')))`);
      if (!/Press again to remove Badge/.test(ask || '') || !fs.existsSync(onDisk('prefabs/Badge.json'))) out.push('the first press: ' + J(ask));
      await click('#explore [data-id="pfdel:prefabs/Badge.json"]');
      if (!await until(`!PFB.busy && !STU.fileMap.has('prefabs/Badge.json')`, 20000)) out.push('the second press: ' + J(await ss('[PFB.busy, PFB.note]')));
      const tr = fs.existsSync(onDisk('.trash')) ? fs.readdirSync(onDisk('.trash')).map(d => path.join(onDisk('.trash'), d, 'prefabs', 'Badge.json')).filter(f => fs.existsSync(f)) : [];
      if (fs.existsSync(onDisk('prefabs/Badge.json')) || tr.length !== 1) out.push('on disk: ' + J([fs.existsSync(onDisk('prefabs/Badge.json')), tr]));
      const tpic = fs.existsSync(onDisk('.trash')) ? fs.readdirSync(onDisk('.trash')).filter(d => fs.existsSync(path.join(onDisk('.trash'), d, 'previews', 'prefabs', 'Badge.json.jpg'))) : [];
      if (hadPic && (fs.existsSync(bp) || tpic.length !== 1)) out.push('its picture not taken with it into .trash/: ' + J([fs.existsSync(bp), tpic]));
      if (await ss(`(renderPanes(), !!document.querySelector('#explore [data-id="pfadd:test/prefabs/Badge.json"]'))`)) out.push('Badge still on the shelf');
      bad(out);
    });

    await step('studio prefabs: another scene\'s prefab (P2): listed under its scene with the size it brings; no room for it: refused before a file is copied; a press copies its files first (progress words; the same tone.wav and figure used as they are, its box.glb, another than this scene\'s, under from-atelier/), its records rewritten, then placed; a lapsed link read again', async () => {
      const out = [];
      await ss(`(PFB.othersAt = 0, X.tab = 'add', renderPanes(), 0)`);
      if (!await until(`(renderPanes(), !!document.querySelector('#explore [data-id="pfadd:atelier/prefabs/Crate.json"]:not([disabled])'))`, 20000)) { bad(['no Crate card from atelier: ' + J(await ss(`[PFB.others, paneBlocks('add').filter(b => b.grid && /Prefab/.test(b.label || '')).map(b => [b.label, b.grid.map(c => [c.id, c.sub, c.sub2, c.dis])])]`))]); return; }
      const card = await ss(`paneBlocks('add').filter(b => b.label === 'Prefabs in atelier (1)').map(b => b.grid.map(c => [c.label, c.sub, c.sub2]))`);
      if (J(card) === '[]' || !/^from atelier/.test(card[0][0][2])) out.push('its card: ' + J(card));
      // (saved before P3: no picture; its card the PREFAB tile, shown and pressable)
      const crate = await ss(`(c => c && [c.rpic || null, c.pic || null, c.kind, !!c.dis])(paneBlocks('add').flatMap(b => b.grid || []).find(c => c.id === 'pfadd:atelier/prefabs/Crate.json'))`);
      if (J(crate) !== J([null, null, 'PREFAB', false])) out.push('a prefab without a picture, its card: ' + J(crate));
      // (no room for it: refused before a file is copied)
      const fullP = await ss(`(async () => { const was = LIMITS.s; LIMITS.s = countOf('s'); STUDIO.prefabBrought = null; let id; try { id = await pfPlace('atelier', 'prefabs/Crate.json'); } finally { LIMITS.s = was; } return [id, PFB.note, PFB.noteC, STUDIO.prefabBrought || null]; })()`);
      if (fullP[0] !== '' || !/^No room for Crate: a scene holds \d+ sounds at most\.$/.test(fullP[1]) || fullP[2] !== 'amber' || fullP[3] || fs.existsSync(onDisk('from-atelier'))) out.push('refused in a full scene, nothing copied: ' + J(fullP) + ' ' + fs.existsSync(onDisk('from-atelier')));
      const before = await ss(`[...STU.items.keys()]`);
      await ss(`(PFB.note = '', window.__pfNotes = [], window.__pfT = setInterval(() => { const n = HOST.cur.peek('PFB.note'); if (n && window.__pfNotes[window.__pfNotes.length - 1] !== n) window.__pfNotes.push(n); }, 5), STUDIO.prefabPlaced = null, 0)`);
      await click('#explore [data-id="pfadd:atelier/prefabs/Crate.json"]');
      const done = await until(`!PFB.busy && !!STUDIO.prefabPlaced`, 30000);
      const notes = await up.evaluate(() => { clearInterval(window.__pfT); return window.__pfNotes; });
      if (!done) { bad(['not placed: ' + J(await ss('[PFB.busy, PFB.note]')) + ' ' + J(notes)]); return; }
      const r = await ss(`(() => { const ids = [...STU.items.keys()].filter(id => !${J(before)}.includes(id)), by = {}; for (const id of ids) { const it = STU.items.get(id); by[it.kind + ':' + it.rec.name.replace(/ \\d+$/, '')] = it.rec; } return { by, brought: STUDIO.prefabBrought, note: PFB.note, sel: STU.items.get(STU.sel) && STU.items.get(STU.sel).rec.name }; })()`);
      const C = r.by['o:Chest'], S = r.by['o:Statue'], H = r.by['s:Hum'];
      if (!C || C.file !== 'from-atelier/box.glb' || !S || S.file !== 'figure.fbx' || !H || H.file !== 'tone.wav' || !r.by['g:Crate'] || r.sel !== 'Crate') out.push('placed: ' + J(r.by).slice(0, 600));
      if (!r.brought || J(r.brought.map) !== J({ 'box.glb': 'from-atelier/box.glb' }) || J(r.brought.copied) !== J(['from-atelier/box.glb'])) out.push('brought: ' + J(r.brought));
      if (!fs.existsSync(onDisk('from-atelier/box.glb')) || !fs.readFileSync(onDisk('from-atelier/box.glb')).equals(fs.readFileSync(path.join(AT, 'box.glb'))) || !fs.readFileSync(onDisk('box.glb')).equals(fs.readFileSync(path.join(TS, 'test', 'box.glb')))) out.push('on disk: its box.glb not under from-atelier/, or this scene\'s changed');
      if (!/^Placed Crate \(3 items\) in front of you, selected\. 1 file copied from atelier; one under from-atelier\/, this scene having others by its name\.$/.test(r.note)) out.push('its words: ' + r.note);
      if (!notes.some(n => /^Copying 1 of 1 files from atelier \(box\.glb\)\.\.\.$/.test(n))) out.push('no progress words: ' + J(notes));
      // (a lapsed link, as R2's after its time: the read fails, the list is read again and the read tried once more; the
      // files already here are used as they are, nothing copied; then Undo)
      const lapsed = await ss(`(async () => { const f = pfOther('atelier', 'prefabs/Crate.json'), c = PFB.cache.get(pfKey('atelier', f.path)), bad = SRC.base + '/scenes/atelier/prefabs/Gone.json';
        f.url = bad; Object.assign(c, { state: 'bad', url: bad, failAt: performance.now(), err: 'HTTP 403' }); STUDIO.prefabBrought = null;
        const n = STU.items.size, id = await pfPlace('atelier', 'prefabs/Crate.json'), g = pfOther('atelier', 'prefabs/Crate.json'), r = [!!id, STU.items.size - n, !!g && !g.url, PFB.note, STUDIO.prefabBrought && STUDIO.prefabBrought.copied];
        if (id) undo(); return r; })()`);
      if (!lapsed[0] || lapsed[1] !== 4 || !lapsed[2] || !/^Placed Crate \(3 items\) in front of you, selected\./.test(lapsed[3]) || J(lapsed[4]) !== '[]') out.push('a lapsed link: ' + J(lapsed));
      // (the other scenes' list, the review of 8 December 2026: a read of it that fails keeps the list it had, is not tried
      // again at once but PF_RETRY on, its timer gone once a read comes in; a change the watch tells while a read is on its
      // way leaves the list stale once that read is in, so it is read again)
      const relist = await ss(`(async () => {
        const f0 = window.fetch, names = () => (PFB.others || []).map(x => x.scene + '/' + x.path).join(), had = names();
        window.fetch = (u, o) => (/\\/api\\/prefabs/.test(String(u)) ? Promise.reject(new TypeError('Failed to fetch')) : f0(u, o));
        try { PFB.othersAt = 0; pfOthers(); await PFB.othersP; } finally { window.fetch = f0; }
        const failed = [names() === had, PFB.othersErr > 0, !PFB.othersBusy, !!PFB.othersT];
        pfOthers(); const soon = PFB.othersBusy;
        PFB.othersErr = Date.now() - PF_RETRY; pfOthers(); const retried = PFB.othersBusy; await PFB.othersP;
        const back = [PFB.othersErr, PFB.othersAt > 0, !PFB.othersT, names() === had];
        pfOthers(true); pfOthersStale(); await PFB.othersP; const stale = [PFB.othersAt, PFB.othersAgain];
        pfOthers(); const again = PFB.othersBusy; await PFB.othersP;
        return { had, failed, soon, retried, back, stale, again, at: PFB.othersAt > 0 };
      })()`);
      if (!/atelier\/prefabs\/Crate\.json/.test(relist.had) || J(relist.failed) !== J([true, true, true, true]) || relist.soon || !relist.retried || J(relist.back) !== J([0, true, true, true]) || J(relist.stale) !== J([0, false]) || !relist.again || !relist.at) out.push('the other scenes\' list read again: ' + J(relist));
      bad(out);
    });

    await step('studio prefabs: P4, a prefab between relays: Manage prefabs... offers Download for each and Upload a prefab... on a page; Download Door makes one ZIP (bundle.json, the prefab, box.glb and tone.wav, its picture); in atelier Upload a prefab... (its file input) brings it in: atelier\'s own box.glb kept and the bundle\'s under from-test/, tone.wav the same and used as it is, the records rewritten, its picture beside it, on the shelf; again: already there, nothing written; the Upload pane takes the ZIP as a prefab row; back in test, atelier\'s Door on the shelf with its picture', async () => {
      const out = [];
      const NC = new Function(fs.readFileSync(path.join(ROOT, 'tools', 'studio', 'engine', 'netconv.js'), 'utf8') + '\nreturn makeNETC;')()(null, {});
      await ss(`(PFB.note = '', PFB.open = false, X.tab = 'add', renderPanes(), 0)`);
      if (!await click('#explore [data-act="pfman"]')) { bad(['no Manage prefabs...']); return; }
      const offer = await ss(`(renderPanes(), [!!document.querySelector('#explore [data-id="pfdl:prefabs/Door.json"]'), !!document.querySelector('#explore [data-act="pfup"]')])`);
      if (J(offer) !== '[true,true]') out.push('Manage prefabs... on a page (Download, Upload a prefab...): ' + J(offer));
      const dlEv = up.waitForEvent('download', { timeout: 30000 }).catch(() => null);
      await ss(`(STUDIO.prefabBundle = null, 0)`);
      await click('#explore [data-id="pfdl:prefabs/Door.json"]');
      if (!await until(`!PFB.busy && !!STUDIO.prefabBundle`, 30000)) { bad(['not downloaded: ' + J(await ss('[PFB.busy, PFB.note]'))]); return; }
      const ev = await dlEv;
      const b64 = await ss(`(async () => { const b = new Uint8Array(await STUDIO.prefabBundle.blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); })()`);
      const zip = Buffer.from(b64, 'base64'), src = await NC.zipSource('Door', async (o, n) => new Uint8Array(zip.subarray(o, o + n)), zip.length).open();
      const ix = JSON.parse(await src.text('bundle.json'));
      if (J([...src.list].sort()) !== J(['box.glb', 'bundle.json', 'prefabs/Door.json', 'previews/prefabs/Door.json.jpg', 'tone.wav']) || !ev || ev.suggestedFilename() !== 'Door.zip') out.push('the ZIP: ' + J([src.list, ev && ev.suggestedFilename()]));
      if (ix.studio !== 1 || ix.bundle !== 1 || ix.prefab !== 'prefabs/Door.json' || ix.pic !== 'previews/prefabs/Door.json.jpg' || ix.from !== 'test' || J(ix.sets) !== J([{ main: 'box.glb', list: ['box.glb'] }, { main: 'tone.wav', list: ['tone.wav'] }])) out.push('its bundle.json: ' + J(ix));
      for (const p of ['box.glb', 'tone.wav', 'prefabs/Door.json', 'previews/prefabs/Door.json.jpg']) if (!src.list.includes(p) || !Buffer.from(await src.bytes(p)).equals(fs.readFileSync(onDisk(p)))) out.push(p + ' in the ZIP is not the scene\'s');
      const dw = await ss('PFB.note');
      if (!/^Downloaded Door\.zip \([\d.]+ [KM]B\): Door with 2 files it uses and its picture\./.test(dw)) out.push('its words: ' + dw);
      // (in atelier: Upload a prefab..., through its file input)
      await ss(`(openScene('atelier', 'pick'), 0)`);
      if (!await until(`STU.scene === 'atelier' && STU.listing === 'ok' && STUDIO.ready()`, 60000)) { bad(['atelier did not open']); return; }
      await ss(`(setEdit(true), PFB.note = '', PFB.open = true, STUDIO.prefabUp = null, X.tab = 'add', renderPanes(), 0)`);
      if (!await up.$('#explore [data-act="pfup"]')) out.push('no Upload a prefab... in atelier');
      const atD = rel => path.join(AT, ...rel.split('/')), AB = fs.readFileSync(atD('box.glb'));
      await up.setInputFiles('#stuPrefabZip', { name: 'Door.zip', mimeType: 'application/zip', buffer: zip });
      if (!await until(`!PFB.busy && !!STUDIO.prefabUp`, 30000)) { bad(['not brought in: ' + J(await ss('[PFB.busy, PFB.note]'))]); return; }
      const R = await ss('STUDIO.prefabUp'), uw = await ss('PFB.note');
      if (R.path !== 'prefabs/Door.json' || J(R.map) !== J({ 'box.glb': 'from-test/box.glb' }) || J(R.copied) !== J(['from-test/box.glb']) || J(R.kept) !== J(['tone.wav']) || R.moved !== 1 || !R.pic || R.same) out.push('brought in: ' + J(R));
      if (!/^Door is on the shelf of atelier; 1 file uploaded; 1 file atelier has already used as it is; one under from-test\/, atelier having others by its name\.$/.test(uw)) out.push('its words: ' + uw);
      if (!fs.existsSync(atD('from-test/box.glb')) || !fs.readFileSync(atD('from-test/box.glb')).equals(fs.readFileSync(onDisk('box.glb'))) || !fs.readFileSync(atD('box.glb')).equals(AB)) out.push('on disk: box.glb not under from-test/, or atelier\'s own changed');
      const aj = fs.existsSync(atD('prefabs/Door.json')) ? JSON.parse(fs.readFileSync(atD('prefabs/Door.json'), 'utf8')) : null;
      if (!aj || aj.name !== 'Door' || J((aj.objects || []).map(o => o.file)) !== J(['from-test/box.glb']) || J((aj.sounds || []).map(o => o.file)) !== J(['tone.wav', 'tone.wav']) || J(aj.files.map(f => f.path)) !== J(['from-test/box.glb', 'tone.wav'])) out.push('its file in atelier: ' + J(aj && [aj.name, aj.objects, aj.sounds, aj.files]));
      if (!fs.existsSync(atD('previews/prefabs/Door.json.jpg')) || !fs.readFileSync(atD('previews/prefabs/Door.json.jpg')).equals(fs.readFileSync(onDisk('previews/prefabs/Door.json.jpg')))) out.push('its picture not beside it in atelier');
      if (!await until(`(x => !!x && x.state === 'ok' && JSON.stringify(x.card) === '["prefabs/Door.json"]')(STUDIO.prefab.state().mine.find(x => x.path === 'prefabs/Door.json'))`, 15000)) out.push('not on atelier\'s shelf with its picture: ' + J(await ss(`STUDIO.prefab.state().mine.map(x => [x.path, x.state, x.card])`)));
      // (again: the same prefab there already, nothing written)
      await ss('(STUDIO.prefabUp = null, 0)');
      await up.setInputFiles('#stuPrefabZip', { name: 'Door.zip', mimeType: 'application/zip', buffer: zip });
      if (!await until(`!PFB.busy && !!STUDIO.prefabUp`, 30000)) out.push('again: ' + J(await ss('[PFB.busy, PFB.note]')));
      else {
        const R2 = await ss('STUDIO.prefabUp'), w2 = await ss('PFB.note');
        if (!R2.same || R2.path !== 'prefabs/Door.json' || R2.copied.length || fs.existsSync(atD('prefabs/Door 2.json')) || !/^Door is in atelier already/.test(w2)) out.push('again: ' + J([R2, w2]));
      }
      // (the Upload pane: the ZIP a prefab row, run into the scene picked there)
      const isB = await ss(`(async () => [await STUDIO.prefab.isBundle(STUDIO.prefabBundle.blob), await STUDIO.prefab.isBundle(new Blob(['not a zip']))])()`);
      if (J(isB) !== '[true,false]') out.push('isBundle: ' + J(isB));
      await ss(`(upTake([{ path: 'Door.zip', file: STUDIO.prefabBundle.blob }]), 0)`);
      if (!await until(`!UP.planning && UP.rows.length > 0`, 20000)) out.push('the Upload pane made no plan');
      else {
        const plan = await ss(`[UP.rows.map(r => r.kind), UP.scene, rowPlan(UP.rows[0]), paneBlocks('upload').filter(b => b.plan).map(b => b.label)]`);
        if (J(plan[0]) !== '["prefab"]' || plan[1] !== 'atelier' || !/^A prefab \(a studio's Download/.test(plan[2]) || !/^The plan: 1 prefab, /.test(plan[3][0] || '')) out.push('the Upload pane\'s plan: ' + J(plan));
        await ss('(upRun(), 0)');
        if (!await until(`!UP.busy && UP.rows[0].state !== 'plan' && UP.rows[0].state !== 'work'`, 30000)) out.push('the Upload pane did not run');
        const row = await ss(`[UP.rows[0].state, UP.rows[0].msg]`);
        if (row[0] !== 'done' || !/^Door is in atelier already/.test(row[1])) out.push('its row: ' + J(row));
        await ss('(upClear(), 0)');
      }
      // (back in test: atelier's Door on the shelf with its own picture, GET /api/prefabs's pic)
      await ss(`(openScene('test', 'pick'), 0)`);
      if (!await until(`STU.scene === 'test' && STU.listing === 'ok' && STUDIO.ready()`, 60000)) { bad(out.concat(['test did not open again'])); return; }
      await ss(`(setEdit(true), PFB.othersAt = 0, X.tab = 'add', renderPanes(), 0)`);
      if (!await until(`(renderPanes(), !!document.querySelector('#explore [data-id="pfadd:atelier/prefabs/Door.json"] .pic img'))`, 20000)) out.push('atelier\'s Door on test\'s shelf, its picture: ' + J(await ss(`[STUDIO.prefab.state().others, paneBlocks('add').flatMap(b => b.grid || []).filter(c => /atelier/.test(c.id)).map(c => [c.id, c.rpic || null])]`)));
      bad(out);
    });

    await step('studio prefabs: P5, linked copies: a placed copy keeps its link (its prefab, version, pose and ids; the room carries it); moved, turned and sized whole it still follows, its pose with it; Duplicate gives a linked copy; the prefab saved again: every linked copy takes the new version in place (its pose kept, a member changed, one gone, one new) as one Undo step, said; Undo keeps the old (not taken again); Unlink (one step, said); a member changed by hand unlinks its copy (said; Undo links it again); Save as prefab... from a copy: another name a new prefab, its prefab\'s name (asked first while the copy does not hold the prefab\'s version, Undo having kept it out) that prefab again in its own frame, the other copies following; the layout saved and read again keeps every link; the prefab removed: its copies stay and say so', async () => {
      const out = [];
      // (Gadget: a post, a lamp on it, a zone showing the lamp; saved as a prefab, placed twice)
      await ss(`(setEdit(true), select(''), change(() => {
        putItem('pst001', 'p', norm('p', { name: 'Post', shape: 'cube', p: [4, 0.5, 2], size: [0.2, 1, 0.2] }));
        putItem('lmp001', 'p', norm('p', { name: 'Lamp', shape: 'sphere', p: [4, 1.15, 2], size: [0.3, 0.3, 0.3] }));
        putItem('zon001', 'c', norm('c', { name: 'Zone', p: [4, 1, 2.8], size: [1, 2, 1], show: ['lmp001'] }));
        putItem('gdg001', 'g', norm('g', { name: 'Gadget', items: ['pst001', 'lmp001', 'zon001'] }));
      }), 0)`);
      const sv1 = await ss(`STUDIO.prefab.save('gdg001', 'Gadget', 'number')`);
      const gfile = () => (f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null))(onDisk('prefabs/Gadget.json'));
      const G1 = gfile();
      if (sv1 !== 'prefabs/Gadget.json' || !G1 || !G1.saved) { bad(['Gadget not saved: ' + J([sv1, await ss('PFB.say')])]); return; }
      const pl = await ss(`(async () => { const a = await STUDIO.prefab.place('prefabs/Gadget.json'), b = await STUDIO.prefab.place('prefabs/Gadget.json'); return [a, b]; })()`);
      if (!pl[0] || !pl[1]) { bad(['not placed: ' + J([pl, await ss('PFB.note')])]); return; }
      const [A, B] = pl;
      // (in the page: a copy's link, its members by name, its card's words)
      const LOOK = `(id => { const g = STU.items.get(id); if (!g) return null; const by = {}; for (const m of members(g)) by[m.rec.name.replace(/ \\d+$/, '')] = { id: m.id, p: m.rec.p, size: m.rec.size || null, show: m.rec.show || null };
        select(id); X.tab = 'item'; const card = JSON.stringify(paneBlocks('item')); return { pf: g.rec.pf || null, name: g.rec.name, items: g.rec.items, by, card }; })`;
      // (in the page: how far a copy's members stand from where its link's pose puts its version: mm)
      const OFF = `(async id => { const g = STU.items.get(id), L = g.rec.pf, f = STU.fileMap.get(L.path), c = pfRead(STU.scene, f, true); if (c.state === 'loading') await c.p;
        const recs = readLayout(c.j).items.filter(x => x.kind !== 'g' && L.pids.includes(x.id)), map = new Map(L.pids.map((p, i) => [p, L.ids[i]]));
        const want = PREF.posed(PREF.remap(recs, map), L); return Math.round(1000 * Math.max(...want.map(x => { const it = STU.items.get(x.id); return it ? Math.hypot(...x.rec.p.map((v, i) => v - it.rec.p[i])) : 1e3; }))); })`;
      for (const id of pl) {
        const c = await ss(`${LOOK}(${J(id)})`), pids = G1.shapes.map(x => x.id).concat(G1.cubes.map(x => x.id)).sort();
        if (!c || !c.pf || c.pf.scene !== 'test' || c.pf.path !== 'prefabs/Gadget.json' || c.pf.name !== 'Gadget' || c.pf.saved !== G1.saved || c.pf.off || c.pf.kept || c.pf.s !== 1 || J([...c.pf.pids].sort()) !== J(pids)
          || !c.pf.ids.every(i => c.items.includes(i)) || c.pf.ids.length !== 3) out.push('placed, its link: ' + J(c && c.pf));
        if (c && !c.card.includes('Copy of prefab Gadget (follows it).') || c && !c.card.includes('pfunlink')) out.push('placed, its card: ' + (c && c.card.slice(0, 400)));
      }
      const room = await ss(`(() => { const st = collabState(); collabApply(JSON.parse(JSON.stringify(st))); return [JSON.stringify(st).includes('prefabs/Gadget.json'), JSON.stringify(collabState()) === JSON.stringify(st)]; })()`);
      if (J(room) !== '[true,true]') out.push('the room (its link in the state, apply(state()) gives state()): ' + J(room));
      // (A moved, turned and sized whole: still linked, its pose moved with it, its members where that pose puts its version)
      // (one Undo step: the last step before it is the one before the last after it; UNDO keeps 30 steps at most)
      const MARK = '(window.__pfU = UNDO[UNDO.length - 1], 0)', ONE = 'UNDO.length > 1 && UNDO[UNDO.length - 2] === window.__pfU && UNDO[UNDO.length - 1] !== window.__pfU';
      const a0 = await ss(`${LOOK}(${J(A)})`);
      await ss(MARK);
      await ss(`(() => { const g = STU.items.get(${J(A)}), B = groupHold(g); groupMove(B, new THREE.Vector3(1, 0, 0.5), 0.5, 1.5, true); groupRelease(g, B); endChange(); return 0; })()`);
      const a1 = await ss(`${LOOK}(${J(A)})`), offA = await ss(`${OFF}(${J(A)})`);
      if (!a1.pf || a1.pf.off || a1.pf.s !== 1.5 || Math.abs(Math.atan2(Math.sin(a1.pf.yaw - a0.pf.yaw - 0.5), Math.cos(a1.pf.yaw - a0.pf.yaw - 0.5))) > 2e-4 || !await ss(ONE) || offA > 3) out.push('moved whole: ' + J([a1.pf, offA, await ss(ONE), await ss('STUDIO.prefab.said()')]));
      // (Duplicate of B: a linked copy of Gadget through its own ids)
      const D = await ss(`duplicateGroup(STU.items.get(${J(B)}))`), b0 = await ss(`${LOOK}(${J(B)})`), d0 = D ? await ss(`${LOOK}(${J(D)})`) : null;
      if (!d0 || !d0.pf || d0.pf.off || b0.pf.off || J(d0.pf.pids) !== J(b0.pf.pids) || !d0.pf.ids.every(i => d0.items.includes(i) && !b0.pf.ids.includes(i)) || Math.abs(d0.pf.at[2] - b0.pf.at[2]) > 1e-3 || !(d0.pf.at[0] > b0.pf.at[0]) || d0.pf.yaw !== b0.pf.yaw) out.push('Duplicate: ' + J([b0.pf, d0 && d0.pf]));
      // (the prefab's new version: its lamp larger, its zone gone, a base added; saved again (its frame where its items say it
      // was, so its copies' posts stay where they stand): the three copies follow, one step)
      await ss(`(change(() => { setRec('lmp001', { size: [0.4, 0.4, 0.4] }); putItem('bas001', 'p', norm('p', { name: 'Base', shape: 'cylinder', p: [4, 0.05, 2], size: [0.6, 0.1, 0.6] })); setRec('gdg001', { items: ['pst001', 'lmp001', 'bas001'] }); }), deleteItems(['zon001']), 0)`);
      const was = {}; for (const id of [A, B, D]) was[id] = await ss(`${LOOK}(${J(id)})`);
      await ss(MARK);
      await ss('(STUDIO.prefabFollowed = null, 0)');
      const sv2 = await ss(`STUDIO.prefab.save('gdg001', 'Gadget', 'replace')`), G2 = gfile(), F = await ss('STUDIO.prefabFollowed');
      if (sv2 !== 'prefabs/Gadget.json' || !G2 || G2.saved === G1.saved) out.push('saved again: ' + J([sv2, G2 && G2.saved]));
      const words = '3 copies of Gadget follow its new version: Undo to keep the old.';
      if (!F || J([...F.followed].sort()) !== J([A, B, D].sort()) || F.held.length || F.words !== words || !await ss(ONE) || await ss('PFB.note') !== words || await ss('STUDIO.prefab.said().fNote') !== words) out.push('followed: ' + J([F, await ss(ONE), await ss('PFB.note')]));
      if (!JSON.stringify(await ss(`(X.tab = 'scene', paneBlocks('scene'))`)).includes(words)) out.push('the Scene tab does not say it');
      const now = {};
      for (const id of [A, B, D]) {
        const c = now[id] = await ss(`${LOOK}(${J(id)})`), w = was[id], k = c.pf && c.pf.s, gone = w.by.Zone && await ss(`STU.items.has(${J(w.by.Zone.id)})`);
        if (!c.pf || c.pf.saved !== (G2 && G2.saved) || c.pf.off || c.pf.kept || J(c.pf.at) !== J(w.pf.at) || c.pf.yaw !== w.pf.yaw || c.pf.s !== w.pf.s) out.push(c.name + ', its link after following: ' + J([w.pf, c.pf]));
        if (!c.by.Base || !/^[a-z0-9]{6}$/.test(c.by.Base.id) || c.by.Zone || gone || !c.pf.ids.includes(c.by.Base.id) || c.items.length !== 3) out.push(c.name + ', its members after following: ' + J([Object.keys(c.by), gone, c.pf && c.pf.ids]));
        if (!c.by.Lamp || J(c.by.Lamp.size) !== J([0.4, 0.4, 0.4].map(v => +(v * k).toFixed(3))) || c.by.Lamp.id !== w.by.Lamp.id || Math.max(...c.by.Post.p.map((v, i) => Math.abs(v - w.by.Post.p[i]))) > 0.003) out.push(c.name + ', in place (its post where it stood, its lamp the new size at its size): ' + J([w.by, c.by]));
        if (await ss(`${OFF}(${J(id)})`) > 3) out.push(c.name + ': not where its pose puts the new version');
      }
      // (Undo: the old version back, the new one kept out: a check now takes nothing)
      await ss('(undo(), 0)');
      const back = {}; for (const id of [A, B, D]) back[id] = await ss(`${LOOK}(${J(id)})`);
      for (const id of [A, B, D]) { const c = back[id], w = was[id]; if (!c.by.Zone || c.by.Zone.id !== w.by.Zone.id || c.by.Base || J(c.by.Lamp.size) !== J(w.by.Lamp.size) || c.pf.saved !== G1.saved || c.pf.kept !== (G2 && G2.saved)) out.push(c.name + ' after Undo: ' + J([Object.keys(c.by), c.pf])); }
      const F2 = await ss('STUDIO.prefab.follow()');
      if (!F2 || F2.followed.length || (await ss(`${LOOK}(${J(B)})`)).by.Base) out.push('after Undo, a check took it again: ' + J(F2));
      // (Unlink A: one step, said; Undo links it again; Unlink again)
      await ss(MARK);
      await ss(`(select(${J(A)}), X.tab = 'item', renderPanes(), 0)`);
      if (!await click('#pane-item [data-act="pfunlink"]')) out.push('no Unlink on its card');
      const ua = await ss(`${LOOK}(${J(A)})`), uw = await ss('STUDIO.prefab.said().hand');
      if (!ua.pf || !ua.pf.off || !await ss(ONE) || uw !== `Unlinked: ${ua.name} no longer follows Gadget (Undo links it again).` || !ua.card.includes('unlinked: it no longer follows it') || ua.card.includes('pfunlink')) out.push('Unlink: ' + J([ua.pf, uw, ua.card.slice(0, 300)]));
      await ss('(undo(), 0)');
      if ((await ss(`${LOOK}(${J(A)})`)).pf.off) out.push('Undo did not link it again');
      await ss(`STUDIO.prefab.unlink(${J(A)})`);
      // (a member of D moved by hand: D unlinked in the same step, said once on its card and the member's; Undo: both back)
      const dl = back[D].by.Lamp;
      await ss(MARK);
      await ss(`(change(() => setRec(${J(dl.id)}, { p: [${dl.p[0]}, ${dl.p[1] + 0.2}, ${dl.p[2]}] }), [${J(dl.id)}]), 0)`);
      const hd = await ss(`${LOOK}(${J(D)})`), hw = await ss('STUDIO.prefab.said().hand'), part = await ss(`(select(${J(dl.id)}), X.tab = 'item', JSON.stringify(paneBlocks('item')))`);
      const hwant = 'Gadget\'s copy no longer follows the prefab: changed here. (Undo takes the change back and links it again.)';
      if (!hd.pf || !hd.pf.off || hw !== hwant || !await ss(ONE) || !hd.card.includes(hwant) || !part.includes(hwant)) out.push('changed by hand: ' + J([hd.pf, hw, await ss(ONE)]));
      await ss('(undo(), 0)');
      const hu = await ss(`${LOOK}(${J(D)})`);
      if (hu.pf.off || J(hu.by.Lamp.p) !== J(dl.p)) out.push('Undo of the hand change: ' + J([hu.pf, hu.by.Lamp]));
      // (a rename and a lock are no change to what it is: still linked)
      await ss(`(change(() => setRec(${J(D)}, { name: 'Gadget lamp' })), 0)`);
      if ((await ss(`${LOOK}(${J(D)})`)).pf.off) out.push('renamed, it was unlinked');
      // (Save as prefab... from B: its field offers its prefab's name and says what that does; another name a new prefab, B still
      // following Gadget; then B's lamp raised by hand (unlinked) and saved as Gadget: Gadget again in its own frame (its ids,
      // its frame's places), B linked again, D following it (its lamp raised as B's was), A (unlinked) not)
      await ss(`(PFB.save = null, select(${J(B)}), X.tab = 'item', renderPanes(), 0)`);
      if (!await click('#pane-item [data-act="pfsave"]')) out.push('no Save as prefab... on a copy\'s card');
      const fv = await up.inputValue('#stuPrefabName').catch(() => null), fw = await ss(`(renderPanes(), JSON.stringify(paneBlocks('item')))`);
      if (fv !== 'Gadget' || !fw.includes('Save Gadget again') || !fw.includes('Under its prefab\'s name: saves Gadget again') || !fw.includes('This copy does not hold Gadget\'s version of')) out.push('a copy\'s Save as prefab...: ' + J([fv, fw.slice(0, 600)]));
      const nb = await ss(`STUDIO.prefab.save(${J(B)}, 'Gadget B', 'number')`), sb = await ss('PFB.say && PFB.say.text'), GB = (f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null))(onDisk('prefabs/Gadget B.json'));
      if (nb !== 'prefabs/Gadget B.json' || !/This copy still follows Gadget\./.test(sb || '') || !GB || (GB.groups || []).some(g => g.pf) || (await ss(`${LOOK}(${J(B)})`)).pf.path !== 'prefabs/Gadget.json') out.push('saved under another name: ' + J([nb, sb, GB && GB.groups]));
      const bl = back[B].by.Lamp, dB = await ss(`${LOOK}(${J(D)})`);
      await ss(`(change(() => setRec(${J(bl.id)}, { p: [${bl.p[0]}, ${bl.p[1] + 0.25}, ${bl.p[2]}] }), [${J(bl.id)}]), 0)`);
      if (!(await ss(`${LOOK}(${J(B)})`)).pf.off) out.push('B\'s lamp raised by hand, B not unlinked');
      await ss('(STUDIO.prefabFollowed = null, STUDIO.prefabSaved = null, 0)');
      // (B holds Gadget's first version (Undo kept the second out): the save is asked first, the file not touched, the
      // button then Save Gadget again: replace; the same save again goes ahead)
      const s3a = await ss(`STUDIO.prefab.save(${J(B)}, 'Gadget', 'ask')`), say3a = await ss('PFB.say && PFB.say.text'), G3a = gfile();
      const btn3 = await ss(`(select(${J(B)}), X.tab = 'item', PFB.save = { id: ${J(B)}, name: 'Gadget', ask: '', busy: false }, renderPanes(), JSON.stringify(paneBlocks('item')))`);
      if (s3a !== null || !/^Not saved yet: Gadget has a version this copy does not hold \(saved .+, kept out of it by Undo\)/.test(say3a || '') || !G3a || G3a.saved !== (G2 && G2.saved) || !btn3.includes('Save Gadget again: replace')) out.push('a copy not holding Gadget\'s version, asked first: ' + J([s3a, say3a, G3a && G3a.saved]));
      const s3 = await ss(`STUDIO.prefab.save(${J(B)}, 'Gadget', 'ask')`), G3 = gfile(), F3 = await ss('STUDIO.prefabFollowed'), say3 = await ss('PFB.say && PFB.say.text');
      const lampP = (L, id) => (L.shapes || []).find(x => x.id === id).p;
      if (s3 !== 'prefabs/Gadget.json' || !(await ss('STUDIO.prefabSaved && STUDIO.prefabSaved.same')) || !/^Saved Gadget again \(3 items\), as this copy of it is now: in its own frame/.test(say3 || '')) out.push('saved as its prefab: ' + J([s3, say3]));
      else if (J([...(G3.shapes || []), ...(G3.cubes || [])].map(x => x.id).sort()) !== J(['lmp001', 'pst001', 'zon001']) || (G3.groups || [])[0].id !== 'gdg001' || Math.abs(lampP(G3, 'lmp001')[1] - lampP(G1, 'lmp001')[1] - 0.25) > 2e-3 || Math.hypot(...[0, 2].map(i => lampP(G3, 'lmp001')[i] - lampP(G1, 'lmp001')[i])) > 2e-3) out.push('its file (the prefab\'s ids, its own frame): ' + J([G3.shapes, G3.cubes, G3.groups, G1.shapes]));
      const b3 = await ss(`${LOOK}(${J(B)})`), d3 = await ss(`${LOOK}(${J(D)})`), a3 = await ss(`${LOOK}(${J(A)})`);
      if (!F3 || J([...F3.followed].sort()) !== J([B, D].sort()) || !/2 copies of Gadget follow its new version/.test(say3 || '')) out.push('the copies following it: ' + J([F3, say3]));
      if (b3.pf.off || b3.pf.saved !== (G3 && G3.saved) || Math.abs(d3.by.Lamp.p[1] - dB.by.Lamp.p[1] - 0.25) > 2e-3 || d3.pf.saved !== (G3 && G3.saved) || !a3.pf.off || a3.pf.saved !== G1.saved) out.push('after it: ' + J([b3.pf, d3.pf, d3.by.Lamp, dB.by.Lamp, a3.pf]));
      // (the layout saved, then read again (Load saved): every link as it was)
      const links = await ss(`[${J(A)}, ${J(B)}, ${J(D)}].map(id => JSON.stringify(STU.items.get(id).rec.pf))`);
      await ss('saveLayout()');
      const lj = fs.existsSync(onDisk('layout.json')) ? JSON.parse(fs.readFileSync(onDisk('layout.json'), 'utf8')) : null;
      const onFile = lj ? [A, B, D].map(id => J((lj.groups || []).find(g => g.id === id) && (lj.groups || []).find(g => g.id === id).pf)) : [];
      if (J(onFile) !== J(links)) out.push('layout.json\'s links: ' + J([onFile, links]));
      await ss('(async () => { await loadSaved(); await loadSaved(); return 0; })()');
      const re = await ss(`[${J(A)}, ${J(B)}, ${J(D)}].map(id => STU.items.get(id) ? JSON.stringify(STU.items.get(id).rec.pf) : null)`);
      if (J(re) !== J(links)) out.push('read again: ' + J([re, links]));
      // (the prefab removed: its copies stay as they are, their cards say so, a check takes nothing)
      const keep = await ss(`JSON.stringify([${J(B)}, ${J(D)}].flatMap(id => [STU.items.get(id).rec].concat(members(STU.items.get(id)).map(m => m.rec))))`);
      await ss(`(async () => { await STUDIO.prefab.remove('prefabs/Gadget.json'); await STUDIO.prefab.remove('prefabs/Gadget.json'); return 0; })()`);
      if (!await until(`!PFB.busy && !STU.fileMap.has('prefabs/Gadget.json')`, 20000)) out.push('Gadget not removed: ' + J(await ss('PFB.note')));
      const F4 = await ss('STUDIO.prefab.follow()'), gc = await ss(`${LOOK}(${J(B)})`);
      if (!F4 || F4.followed.length || !gc || !gc.card.includes('Copy of prefab Gadget: Gadget is gone (removed from this scene), so it follows nothing now and stays as it is.') || gc.card.includes('pfunlink')
        || await ss(`JSON.stringify([${J(B)}, ${J(D)}].flatMap(id => [STU.items.get(id).rec].concat(members(STU.items.get(id)).map(m => m.rec))))`) !== keep) out.push('its prefab removed: ' + J([F4, gc && gc.card.slice(0, 400)]));
      await ss(`(select(''), 0)`);
      bad(out);
    });

    await step('studio prefabs: &visit shows neither the shelf nor Save as prefab...; a read-only source (the committed test scene from its folder) shows the shelf without Save or Manage and places its prefab Door (records only: the box, the cube showing it, the tone following it)', async () => {
      const out = [];
      const vp = await ctx.newPage();
      vp.on('pageerror', e => perr.push('visit: ' + (e.stack || e.message)));
      await vp.goto(`http://127.0.0.1:${RL.port}/index.html#studio&scene=test&visit`);
      await vp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      await vp.waitForFunction(() => HOST.cur.peek(`STU.listing === 'ok' && STU.files.some(f => f.kind === 'prefab')`), null, { timeout: 60000 }).catch(() => 0);
      const v = await vp.evaluate(() => HOST.cur.peek(`(STU.sel = 'box001', [JSON.stringify(paneBlocks('add')), JSON.stringify(paneBlocks('item')), pfCanSave()])`));
      if (/pfadd|pfman/.test(v[0]) || /pfsave/.test(v[1]) || v[2]) out.push('&visit: ' + J([/pfadd|pfman/.test(v[0]), /pfsave/.test(v[1]), v[2]]));
      await vp.close();
      const fp = await ctx.newPage();
      fp.on('pageerror', e => perr.push('folder: ' + (e.stack || e.message)));
      await fp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
      await fp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      if (!await fp.waitForFunction(() => HOST.cur.peek(`STUDIO.ready() && STU.listing === 'ok' && SRC.kind === 'folder'`), null, { timeout: 120000 }).then(() => true, () => false)) { bad(['the folder\'s test scene did not load']); await fp.close(); return; }
      const f = await fp.evaluate(() => HOST.cur.peek(`(setEdit(true), STU.sel = 'box001', (() => { const A = paneBlocks('add'); return [JSON.stringify(A).includes('pfadd:test/prefabs/door.json'), /pfman/.test(JSON.stringify(A)), /pfsave/.test(JSON.stringify(paneBlocks('item'))), pfCanSave()]; })())`));
      if (!f[0] || f[1] || f[2] || f[3]) out.push('the folder\'s shelf: ' + J(f));
      const pl = await fp.evaluate(() => HOST.cur.peek(`(async () => { const id = await STUDIO.prefab.place('prefabs/door.json'); const g = STU.items.get(id); if (!g) return [id, PFB.note]; const ms = members(g).map(m => [m.kind, m.rec.name, m.rec.file || '', m.rec.on || '', m.rec.show || '']); return [g.rec.name, ms.length, ms, PFB.note]; })()`));
      const box = pl[2] && pl[2].find(m => m[0] === 'o'), cube = pl[2] && pl[2].find(m => m[0] === 'c'), tone = pl[2] && pl[2].find(m => m[0] === 's');
      if (pl[0] !== 'Door' || pl[1] !== 3 || !box || box[1] !== 'Panel' || box[2] !== 'box.glb' || !tone || tone[2] !== 'tone.wav' || !cube || J(cube[4]) === '[]') out.push('placed from the folder: ' + J(pl));
      else { const ids = await fp.evaluate(() => HOST.cur.peek(`members(STU.items.get(STU.sel)).map(m => [m.kind, m.id])`)), bid = ids.find(x => x[0] === 'o')[1];
        if (tone[3] !== bid || J(cube[4]) !== J([bid])) out.push('its references, from the folder: ' + J([tone, cube, bid])); }
      await fp.close();
      bad(out);
    });

    await step('studio prefabs: a pretend headset off the origin: the shelf and Save as prefab... in its panes; placed 1.5 m and half its depth in front of the head, turned by quarter turns so the side that faced the one saving it faces the head; Save as prefab... there takes its picture at the start of the next frame; Manage prefabs... says Download and Upload are on a laptop', async () => {
      const out = [];
      const hctx = await browser.newContext({ viewport: { width: 900, height: 600 } });
      await hctx.addInitScript(FPS_FAKE);
      const hp = await hctx.newPage();
      hp.on('pageerror', e => perr.push('headset: ' + (e.stack || e.message)));
      hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) perr.push('headset: ' + m.text()); });
      const hs = s => hp.evaluate(s => HOST.cur.peek(s), s);
      try {
        await hp.goto(`http://127.0.0.1:${RL.port}/index.html#studio&scene=test&edit`);
        await hp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
        if (!await hp.waitForFunction(() => HOST.cur.peek(`STUDIO.ready() && STU.listing === 'ok' && SRC.prefabs`), null, { timeout: 120000 }).then(() => true, () => false)) { bad(['the scene did not load'], 'headset'); return; }
        if (!await hp.evaluate(() => window.__xrSeat && !window.__xrSeat.origin)) out.push('the pretend headset stands at the origin');
        await hp.evaluate(() => HOST.cur.peek('xrStart("immersive-vr")'));
        await hp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
        await hp.evaluate(() => window.__fp.runUntil(null, 400));
        await hs('(XR.stories = false, XR.inStory = true, setEdit(true), 0)');
        await hp.evaluate(() => window.__fp.runUntil(null, 200));
        // (its panes: the shelf, an item's card's row)
        const panes = await hs(`[XR.on, JSON.stringify(paneBlocks('add')).includes('pfadd:test/prefabs/Door.json'), (STU.sel = 'box001', JSON.stringify(paneBlocks('item')).includes('pfsave'))]`);
        if (!panes[0] || !panes[1] || !panes[2]) out.push('in the headset, the shelf: ' + J(panes));
        const r = await hs(`(async () => { const id = await STUDIO.prefab.place('prefabs/Door.json'); const P = STUDIO.prefabPlaced, eye = pfEye(new THREE.Vector3()); if (!id || !P) return { err: PFB.note };
          const j = PFB.cache.get(pfKey(STU.scene, 'prefabs/Door.json')).j, ms = members(STU.items.get(id)), saved = {};
          for (const k of ['objects', 'cubes', 'empties', 'sounds']) for (const x of j[k] || []) saved[x.name] = x.p;
          return { eye: eye.toArray(), at: P.at, k: P.k, front: j.front, box: j.box, ms: ms.map(m => [m.rec.name.replace(/ \\d+$/, ''), m.rec.p]), saved, xr: XR.on }; })()`);
        if (r.err || !r.xr) { bad(['not placed in the headset: ' + J(r)], 'headset'); return; }
        const dx = r.eye[0] - r.at[0], dz = r.eye[2] - r.at[2], d = Math.hypot(dx, dz), deep = r.front % 2 ? r.box[0] : r.box[2];
        if (Math.abs(d - (1.5 + deep / 2)) > 0.03) out.push(`placed ${d.toFixed(3)} m from the head, not ${(1.5 + deep / 2).toFixed(3)}`);
        const U = [[0, 1], [1, 0], [0, -1], [-1, 0]], qOf = (x, z) => ((Math.round(Math.atan2(x, z) / (Math.PI / 2)) % 4) + 4) % 4, uf = U[r.front], un = U[qOf(dx, dz)];
        const off = [];
        for (const [name, p] of r.ms) {
          const s = r.saved[name];
          if (!s) continue;
          const a = s[0] * uf[0] + s[2] * uf[1], b = (p[0] - r.at[0]) * un[0] + (p[2] - r.at[2]) * un[1], h = Math.abs(p[1] - s[1]);
          if (Math.abs(a - b) > 0.003 || h > 0.002) off.push(`${name}: ${a.toFixed(3)} towards the one saving, ${b.toFixed(3)} towards the head; height ${s[1]} -> ${p[1]}`);
        }
        if (off.length) out.push('not facing the head by quarter turns (turned ' + r.k + '): ' + off.join('; '));
        // (P3 in a headset: Save as prefab... takes its picture at the start of the next frame, the renderer's headset on again
        // after; P4: Manage prefabs... offers neither Download nor Upload a prefab..., and says they are on a laptop)
        await hs(`(STUDIO.prefabSaved = null, STUDIO.prefab.save('box001', 'Seen', 'number'), 0)`);
        await hp.evaluate(() => window.__fp.runUntil(() => HOST.cur.peek('!!STUDIO.prefabSaved'), 10000));
        const hsv = await hs(`[STUDIO.prefabSaved && STUDIO.prefabSaved.path, STUDIO.prefabSaved && STUDIO.prefabSaved.pic, GL.renderer.xr.enabled, PV.jobs.length, PFB.say && PFB.say.text]`);
        if (hsv[0] !== 'prefabs/Seen.json' || hsv[1] !== 'up' || !hsv[2] || hsv[3] || !fs.existsSync(onDisk('previews/prefabs/Seen.json.jpg'))) out.push('saved in the headset, its picture: ' + J(hsv));
        else { const c = await cover(hp, fs.readFileSync(onDisk('previews/prefabs/Seen.json.jpg'))); if (!(c > 0.05)) out.push('its picture in the headset is mostly background: ' + c + ' of its pixels show something'); }
        const man = await hs(`(PFB.open = true, (A => [A.some(b => b.p && /on a laptop page/.test(b.p)), A.some(b => (b.list || []).some(x => x.act === 'pfdl')), A.some(b => (b.row || []).some(x => x.act === 'pfup'))])(paneBlocks('add')))`);
        if (J(man) !== '[true,false,false]') out.push('Manage prefabs... in the headset (laptop words, Download, Upload): ' + J(man));
      } finally { await hctx.close(); }
      bad(out, 'headset');
    });

    // Move the scene to this circle (row SM; the owner, 8 December 2026: "Move them too"): screens, link cards and data
    // networks move with the rest (a data network's card where it was left too: V2's record card) and a linked copy made only
    // of them moves its pose (P5). A pretend circle as the recorder's step has it (atStation, circleSpot), its spot off the
    // origin and turned by no multiple of 90 degrees; everything locked by the steps before unlocked first, as the move
    // refuses while anything is locked in place
    await step('studio prefabs: Move the scene to this circle (SM): a locked screen refuses, naming it, nothing moved, as their locked plain group does for them, naming it, and a change open here (something carried); then a screen, a link card and a data network move with every placed item (places through the spot, turns with it), the data network\'s card where it was left with it (its moment kept), and a linked copy made only of a screen, a link card and a data network moves its pose (still linked, its members where its pose puts its version), one Undo step; Undo takes it all back, a card moved by hand since going back with its network (where it was left beside it), and, not moved since, exactly as it was', async () => {
      const out = [];
      // (Panels: a screen, a link card and a data network (its card left beside it), grouped, saved as a prefab and placed: a
      // linked copy of nothing but those kinds)
      await ss(`(setEdit(true), select(''), change(() => {
        for (const it of [...STU.items.values()]) if (it.rec.locked) setRec(it.id, { locked: undefined });
        putItem('scr901', 'v', norm('v', { name: 'Panel screen', p: [-2, 1.6, 3], q: [0, 0.3827, 0, 0.9239], w: 1.2, list: ['tone.wav'] }));
        putItem('lnk901', 'k', norm('k', { name: 'Panel link', p: [-1, 1.4, 3], q: [0, 0, 0, 1], title: 'Panels', to: 'https://stories.lbi-netmed.com/' }));
        putItem('dnt901', 'w', norm('w', { name: 'Panel net', p: [-3, 1.2, 4], q: [0, -0.2588, 0, 0.9659], w: 1.5, src: 'data/panels', card: { p: [-2.1, 1.3, 4.2], q: [0, 0.1305, 0, 0.9914], ts: 1765000000000, h: 1 } }));
        putItem('pgr901', 'g', norm('g', { name: 'Panels', items: ['scr901', 'lnk901', 'dnt901'] }));
      }), 0)`);
      const made = await ss(`['scr901', 'lnk901', 'dnt901', 'pgr901'].map(id => STU.items.has(id))`);
      if (made.some(x => !x)) { bad(['not made (screen, link card, data network, group): ' + J(made)], 'SM'); return; }
      const sv = await ss(`STUDIO.prefab.save('pgr901', 'Panels', 'number')`);
      const C = sv === 'prefabs/Panels.json' ? await ss(`STUDIO.prefab.place('prefabs/Panels.json')`) : '';
      const pc = C ? await ss(`(async () => { const f = STU.fileMap.get('prefabs/Panels.json'), c = f ? pfRead(STU.scene, f, true) : null; if (c && c.state === 'loading') await c.p;
        const g = STU.items.get(${J(C)}); return [c && c.state, !!(g && g.rec.pf && !g.rec.pf.off), g ? members(g).map(m => m.kind).sort().join() : '']; })()`) : null;
      if (!C || !pc || pc[0] !== 'ok' || !pc[1] || pc[2] !== 'k,v,w') { bad(['Panels not saved and placed as a linked copy of a screen, a link card and a data network: ' + J([sv, C, pc, await ss('PFB.note'), await ss('PFB.say')])], 'SM'); return; }
      const S = { x: 2.2, z: -1.3, yaw: 1.9 };
      const R = await ss(`(() => {
        const S = ${J(S)}, as = atStation, cs = circleSpot, out = {};
        const recs = () => new Map([...STU.items.values()].map(it => [it.id, JSON.parse(JSON.stringify(it.rec))]));
        const c = Math.cos(S.yaw), sn = Math.sin(S.yaw), r = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), S.yaw);
        const at = p => [S.x + c * p[0] + sn * p[2], p[1], S.z - sn * p[0] + c * p[2]], dP = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        const Q = a => new THREE.Quaternion().fromArray(a).normalize(), ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(Q(a).dot(Q(b)))));
        const turned = q => r.clone().multiply(Q(q)).normalize().toArray(), wrap = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        atStation = () => true; circleSpot = () => S;
        try {
          // (a locked screen: refused in words, nothing moved, no step)
          setRec('scr901', { locked: true });
          const l0 = UNDO[UNDO.length - 1], p0 = JSON.stringify(STU.items.get('scr901').rec.p);
          CIRC.note = ''; sceneToCircle();
          out.refused = [CIRC.note, UNDO[UNDO.length - 1] === l0, JSON.stringify(STU.items.get('scr901').rec.p) === p0];
          setRec('scr901', { locked: undefined });
          // (their own group, Panels, a plain one (saving it as a prefab links nothing): locked, it refuses the move for them,
          // naming it (new with SM: before, the move left a screen, a link card and a data network where they stood))
          const pk0 = JSON.stringify(STU.items.get('lnk901').rec.p), pw0 = JSON.stringify(STU.items.get('dnt901').rec.p);
          out.plain = !STU.items.get('pgr901').rec.pf;
          setRec('pgr901', { locked: true });
          CIRC.note = ''; sceneToCircle();
          out.grp = [CIRC.note, UNDO[UNDO.length - 1] === l0, JSON.stringify(STU.items.get('lnk901').rec.p) === pk0, JSON.stringify(STU.items.get('dnt901').rec.p) === pw0];
          setRec('pgr901', { locked: undefined });
          // (a change open here, a hand carrying the link card: refused, as its step would take the move in without the moved
          // items' places; nothing moved, and the open change ends with no step)
          beginChange(['lnk901']);
          CIRC.note = ''; const so = sceneToCircle(), sn0 = CIRC.note, mv0 = JSON.stringify(STU.items.get('dnt901').rec.p) !== pw0;
          endChange();
          out.open = [so, sn0, !mv0, UNDO[UNDO.length - 1] === l0];
          // (the move: every placed item through the spot, one step)
          const B = recs(), last = UNDO[UNDO.length - 1];
          CIRC.note = ''; out.ok = sceneToCircle(); out.note = CIRC.note;
          const A = recs(), step = UNDO[UNDO.length - 1];
          out.one = !!step && step !== last;
          out.stepIds = step ? step.map(u => u.id) : [];
          out.circ = step ? step.filter(u => u.kind === 'w').map(u => [u.id, !!u.circ, !!(u.circ && u.circ.card)]).sort() : [];
          let wp = 0, wq = 0;
          const left = [], kinds = new Set();
          for (const [id, b] of B) {
            const it = STU.items.get(id), a = A.get(id);
            if (!it || !GROUP_KINDS.includes(it.kind) || !Array.isArray(b.p)) continue;
            kinds.add(it.kind);
            const d = dP(a.p, at(b.p));
            wp = Math.max(wp, d);
            if (d > 0.0015) left.push(id + ' (' + it.kind + ')');
            if (Array.isArray(b.q)) wq = Math.max(wq, ang(a.q, turned(b.q)));
            if (it.kind === 'c') wq = Math.max(wq, wrap(a.yaw - b.yaw - S.yaw));
          }
          out.moved = { mm: +(wp * 1000).toFixed(3), turn: +wq.toFixed(5), left, kinds: [...kinds].sort().join() };
          // (the data network's card where it was left: through the spot, its moment kept, no longer held)
          const bc = B.get('dnt901').card, ac = A.get('dnt901').card;
          out.card = ac ? [+(dP(ac.p, at(bc.p)) * 1000).toFixed(3), +ang(ac.q, turned(bc.q)).toFixed(5), ac.ts === bc.ts, bc.h === 1 && ac.h === undefined] : null;
          // (the linked copy: its pose with it, still linked, its members where its pose puts its version)
          const g = STU.items.get(${J(C)}), bp = B.get(${J(C)}).pf, ap = A.get(${J(C)}).pf, pc = pfRead(STU.scene, STU.fileMap.get(ap.path), true);
          out.pose = [+(dP(ap.at, at(bp.at)) * 1000).toFixed(3), +wrap(ap.yaw - bp.yaw - S.yaw).toFixed(5), ap.s === bp.s, !ap.off, members(g).map(m => m.id)];
          if (pc.state === 'ok') {
            const prs = readLayout(pc.j).items.filter(x => x.kind !== 'g' && ap.pids.includes(x.id)), map = new Map(ap.pids.map((p, i) => [p, ap.ids[i]]));
            out.off = Math.round(1000 * Math.max(...PREF.posed(PREF.remap(prs, map), ap).map(x => { const it = STU.items.get(x.id); return it ? dP(x.rec.p, it.rec.p) : 1e3; })));
          } else out.off = 'the prefab not read: ' + pc.state;
          // (the card moved by hand half a metre along the room's x (V2: no Undo step), then Undo: every record back as it was
          // but that card, which goes back through the circle with its network: half a metre along the scene's turned x from
          // where it was, its turn as it was, its moment the hand's)
          const hc = { p: [ac.p[0] + 0.5, ac.p[1], ac.p[2]], q: ac.q, ts: Date.now() };
          dnCardMove(STU.items.get('dnt901'), hc);
          // (and the copy's data network, whose card stood beside it, its card first left 1 m along the room's x from its middle)
          const cw = members(g).find(m => m.kind === 'w').id, aw = A.get(cw).p, hw = { p: [aw[0] + 1, 1.3, aw[2]], q: [0, 0, 0, 1], ts: Date.now() };
          dnCardMove(STU.items.get(cw), hw);
          const n2 = UNDO.length; undo();
          const U = recs(), diff = [];
          for (const [id, b] of B) { const x = Object.assign({}, b), y = Object.assign({}, U.get(id) || {}); if (id === 'dnt901' || id === cw) { delete x.card; delete y.card; } if (JSON.stringify(x) !== JSON.stringify(y)) diff.push(id); }
          for (const id of U.keys()) if (!B.has(id)) diff.push('+' + id);
          const uc = U.get('dnt901').card, uw = U.get(cw).card, bw = B.get(cw).p;
          out.undo = [n2 - UNDO.length, diff, uc ? [+(dP(uc.p, [bc.p[0] + 0.5 * c, bc.p[1], bc.p[2] + 0.5 * sn]) * 1000).toFixed(3), +ang(uc.q, bc.q).toFixed(5), uc.ts === hc.ts] : null,
            uw ? [+(dP(uw.p, [bw[0] + c, 1.3, bw[2] + sn]) * 1000).toFixed(3), +ang(uw.q, [0, -Math.sin(S.yaw / 2), 0, Math.cos(S.yaw / 2)]).toFixed(5)] : null];
          // (moved again and Undo at once: every record exactly as it was, the card too)
          const B2 = recs();
          CIRC.note = ''; sceneToCircle();
          const moved2 = dP(STU.items.get('dnt901').rec.card.p, B2.get('dnt901').card.p) > 0.1;
          undo();
          const U2 = recs(), diff2 = [];
          for (const [id, b] of B2) if (JSON.stringify(b) !== JSON.stringify(U2.get(id))) diff2.push(id);
          out.again = [moved2, diff2];
        } finally { atStation = as; circleSpot = cs; CIRC.note = ''; }
        return out;
      })()`);
      if (!/^Refused: Panel screen is locked in place: the scene does not move until that is unlocked\.$/.test(R.refused[0]) || !R.refused[1] || !R.refused[2]) out.push('a locked screen (the note, no step, not moved): ' + J(R.refused));
      if (!R.plain || !/^Refused: Panels is locked in place: the scene does not move until that is unlocked\.$/.test(R.grp[0]) || !R.grp[1] || !R.grp[2] || !R.grp[3]) out.push('their plain group Panels locked (not linked, the note, no step, the link card and the data network not moved): ' + J([R.plain, R.grp]));
      if (R.open[0] !== false || !/^Refused \(nothing moved\): something here is still carried or recorded\. Press it again once that ends\.$/.test(R.open[1]) || !R.open[2] || !R.open[3]) out.push('a change open here (pressed, the note, nothing moved, no step after it ends): ' + J(R.open));
      if (!R.ok || !/^Moved: \d+ items now stand round this circle \(Undo takes it back\)\.$/.test(R.note) || !R.one) out.push('the move (pressed, its note, one step): ' + J([R.ok, R.note, R.one]));
      const ms = R.pose[4];
      const cw = R.circ.find(x => x[0] !== 'dnt901');
      if (!['scr901', 'lnk901', 'dnt901', C].concat(ms).every(id => R.stepIds.includes(id)) || R.circ.length !== 2 || J(R.circ.find(x => x[0] === 'dnt901')) !== '["dnt901",true,true]' || !cw || !ms.includes(cw[0]) || !cw[1] || cw[2]) out.push('the step (the screen, link card, data network, the copy and its members; each data network\'s entry with the circle, the card the move wrote kept for Undo): ' + J([R.stepIds, R.circ]));
      if (R.moved.left.length || !(R.moved.mm <= 1.5) || !(R.moved.turn < 1e-3) || !['k', 'v', 'w'].every(k => R.moved.kinds.split(',').includes(k))) out.push('every placed item through the spot (mm, turn, left behind, kinds): ' + J(R.moved));
      if (!R.card || !(R.card[0] <= 1.5) || !(R.card[1] < 1e-3) || !R.card[2] || !R.card[3]) out.push('the data network\'s card (mm, turn, its moment kept, no longer held): ' + J(R.card));
      if (!(R.pose[0] <= 1.5) || !(R.pose[1] < 1e-3) || !R.pose[2] || !R.pose[3] || !(R.off <= 3)) out.push('the linked copy of a screen, a link card and a data network (its pose mm, turn, size, still linked; its members off its pose, mm): ' + J([R.pose, R.off]));
      if (R.undo[0] !== 1 || R.undo[1].length || !R.undo[2] || !(R.undo[2][0] <= 2) || !(R.undo[2][1] < 1e-3) || !R.undo[2][2] || !R.undo[3] || !(R.undo[3][0] <= 2) || !(R.undo[3][1] < 1e-3)) out.push('Undo after the cards were moved by hand (one step, records not back, the card off where it was left beside it mm, turn, its moment the hand\'s; the copy\'s card first left after the move: mm, turn): ' + J(R.undo));
      if (!R.again[0] || R.again[1].length) out.push('moved again and Undo at once (the card moved, records not exactly back): ' + J(R.again));
      await ss(`(select(''), 0)`);
      bad(out, 'SM');
    });
  } finally {
    bad(perr, 'the page');
    await ctx.close();
    if (RL && RL.proc.exitCode === null) RL.proc.kill();
  }
});
