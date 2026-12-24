import { STORY_KEYS, base, block, browser, code, errors, group, inGroup, page, step } from './head.mjs';
// The Bliss XP room (v137), the studio's first example scene: examples/bliss-xp/, made by tools/studio/xp/make.mjs, opened
// read only from the folder as the Scene pane's Open does (#studio&scenes=examples&scene=bliss-xp). Every model of its
// listing loads with no console error, under its budgets (30,000 triangles a model, 250,000 for the room as placed, every
// picture at most 1,024 px), its clips the layout names are there, and every sound decodes. The layout is read with no bad
// items, every record as the studio's own rules give it back (v137's fields: cubes' all, shows, the wall behaviour); and
// on pretend walls of a small room (3 x 3.5 m) every wall item and what rides on it stands inside the room, on a wall
block('studio xp', async () => {
  const xp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  xp.on('pageerror', e => errors.push('studio xp: ' + (e.stack || e.message)));
  xp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio xp: ' + m.text()); });
  const ss = s => xp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => xp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio xp: ' + b)); };
  let opened = false;
  await step('studio xp: every model of the Bliss XP room loads, under its budgets, with its clips', async () => {
    await xp.goto(base + 'index.html#studio&scenes=examples&scene=bliss-xp&edit');
    await xp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STU.listing === 'ok' && STU.scene === 'bliss-xp' && STU.files.length > 0`, 60000)) { errors.push('studio xp: the example scene was not listed: ' + await ss('STU.note')); return; }
    opened = true;
    // (every model of the listing placed once more, so each loads whatever the layout's items are to this studio)
    const files = await ss(`(STU.files.filter(f => f.kind === 'model').map((f, i) => (putItem('xpm' + String(i).padStart(3, '0'), 'o', norm('o', { name: 'Check ' + i, file: f.path, p: [0, 0, -8 - i * 0.01] })), f.path)))`);
    if (files.length < 40) errors.push(`studio xp: only ${files.length} models in the scene's listing`);
    if (!await until(`STUDIO.ready()`, 240000)) { errors.push('studio xp: the models did not all load within 4 minutes: ' + JSON.stringify(await ss(`[...STU.items.values()].filter(it => it.kind === 'o' && !it.model).map(it => it.rec.file)`))); return; }
    const r = await ss(`(() => {
      const out = [], tris = {};
      for (const it of STU.items.values()) {
        if (it.kind !== 'o') continue;
        const E = it.E;
        if (!E || E.state === 'failed' || !it.model) { out.push(it.rec.file + ' did not load: ' + (E && E.err)); continue; }
        tris[it.rec.file] = E.info.tris;
        if (E.info.tris > 30000) out.push(it.rec.file + ' has ' + E.info.tris + ' triangles (at most 30,000)');
        E.root.traverse(n => { for (const m of [].concat(n.material || [])) for (const k of ['map', 'emissiveMap', 'normalMap', 'alphaMap']) { const t = m[k], im = t && t.image; if (im && Math.max(im.width, im.height) > 1024) out.push(it.rec.file + ': a picture of ' + im.width + ' x ' + im.height + ' px (at most 1,024)'); } });
      }
      return { out, tris };
    })()`);
    // the room as placed (its layout's objects, whatever this studio kept of them), and the clips the layout names
    const layout = await xp.evaluate(async () => (await fetch('examples/bliss-xp/layout.json')).json());
    const room = layout.objects.reduce((s, o) => s + (r.tris[o.file] || 0), 0);
    if (room > 250000) r.out.push(`the room has ${room} triangles as placed (at most 250,000)`);
    const clips = await ss(`Object.fromEntries([...LIB].map(([p, E]) => [p, (E.clips || []).map(c => c.name)]))`);
    for (const o of layout.objects) if (o.clip && !(clips[o.file] || []).includes(o.clip)) r.out.push(`${o.id}: ${o.file} has no clip ${o.clip}`);
    for (const c of layout.cubes) for (const e of c.plays || []) if (e.what === 'clip') { const t = layout.objects.find(o => o.id === e.on); if (!t || !(clips[t.file] || []).includes(e.clip)) r.out.push(`${c.id}: starts ${e.clip} on ${e.on}, which has no such clip`); }
    console.log(`     (${files.length} models, ${layout.objects.length} objects, ${room.toLocaleString('en-GB')} triangles as placed)`);
    bad(r.out);
  });
  await step('studio xp: every sound of the Bliss XP room decodes (mono, 22,050 Hz)', async () => {
    if (!opened) { errors.push('studio xp: the scene did not open'); return; }
    const out = await xp.evaluate(async () => {
      const files = HOST.cur.peek(`STU.files.filter(f => f.kind === 'audio').map(f => f.path)`), out = [];
      if (files.length < 10) out.push('only ' + files.length + ' sounds in the listing');
      for (const p of files) {
        try { const b = await (await fetch('examples/bliss-xp/' + p)).arrayBuffer(), a = await new OfflineAudioContext(1, 22050, 22050).decodeAudioData(b); if (!(a.duration > 0.02) || a.numberOfChannels !== 1 || a.sampleRate !== 22050) out.push(p + ': ' + a.duration + ' s, ' + a.numberOfChannels + ' channels, ' + a.sampleRate + ' Hz'); } catch (e) { out.push(p + ' did not decode: ' + e.message); }
      }
      return out;
    });
    bad(out);
  });
  await step('studio xp: the layout is read with no bad items, every record as the studio\'s own rules give it back', async () => {
    if (!opened) { errors.push('studio xp: the scene did not open'); return; }
    const r = await ss(`({ bad: STU.bad, tex: STU.badTex, play: STU.badPlay, seq: STU.badSeq })`);
    const layout = await xp.evaluate(async () => (await fetch('examples/bliss-xp/layout.json')).json());
    const missing = await ss(`${JSON.stringify([...layout.objects, ...layout.cubes, ...layout.sounds, ...(layout.sequences || [])].map(x => x.id))}.filter(id => !STU.items.has(id))`);
    if (r.bad || r.tex || r.play || r.seq || missing.length) errors.push(`studio xp: the layout was read with ${r.bad} bad items, ${r.tex} bad texture changes, ${r.play} bad starts, ${r.seq} bad sequence events; not placed: ${missing.join(', ')}`);
    if ((layout.sequences || []).length < 18 || layout.objects.filter(o => o.press).length < 20) errors.push(`studio xp: the room has ${(layout.sequences || []).length} sequences and ${layout.objects.filter(o => o.press).length} pressable objects`);
    // (each record through the studio's norm: what it would drop or read otherwise, field by field)
    const diff = await ss(`(() => { const L = ${JSON.stringify(layout)}, out = [];
      const cmp = (kind, x) => { const r = Object.assign({}, x); delete r.id; const n = norm(kind, r);
        if (!n) { out.push(x.id + ' is bad'); return; }
        for (const k of new Set([...Object.keys(n), ...Object.keys(r)])) if (JSON.stringify(n[k]) !== JSON.stringify(r[k])) out.push(x.id + '.' + k + ': ' + JSON.stringify(r[k]) + ' read as ' + JSON.stringify(n[k])); };
      for (const o of L.objects) cmp('o', o); for (const c of L.cubes) cmp('c', c); for (const x of L.sounds) cmp('s', x); for (const g of L.groups || []) cmp('g', g); for (const q of L.sequences || []) cmp('q', q);
      return out; })()`);
    bad(diff);
    // (the Scene pane's Examples, the default folder 'examples': bliss-xp listed with its Open, lit as the one open)
    if (!await until(`!!STUDIO.examples().list`, 20000)) errors.push('studio xp: the examples\' listing was not read');
    await ss(`(X.tab = 'scene', renderPanes(), 0)`);
    const ex = await ss(`[STUDIO.examples().folder, (STUDIO.examples().list || []).join(), !!document.querySelector('#pane-scene [data-act="exopen"][data-v="bliss-xp"]'), STUDIO.examples().here]`);
    if (ex[0] !== 'examples' || !ex[1].split(',').includes('bliss-xp') || !ex[2] || !ex[3]) errors.push('studio xp: the Scene pane\'s examples (folder, list, its Open, open here): ' + JSON.stringify(ex));
    const kinds = layout.objects.reduce((m, o) => { const k = o.behaviour ? o.behaviour.kind + (o.behaviour.at ? ':' + o.behaviour.at : '') : 'none'; m[k] = (m[k] || 0) + 1; return m; }, {});
    if (!kinds['wall:direction'] || !kinds.item || !kinds['wall:person'] || !layout.objects.some(o => o.shows === 'ar') || !layout.objects.some(o => o.shows === 'vr') || !layout.cubes.some(c => c.all)) errors.push('studio xp: the layout does not use v137\'s fields as it should: ' + JSON.stringify(kinds));
    // (the generator's own rules on the layout as served: every id a cube, a sound, a group or a behaviour names is there,
    // and what a cube starts is on something no overlapping cube hides, a sound it starts once never on something a cube
    // shows: tools/studio/xp/layout.mjs's checkLayout)
    const { checkLayout } = await import('../studio/xp/layout.mjs');
    bad(checkLayout(layout));
  });
  await step('studio xp: on pretend walls of a 3 x 3.5 m room and of a 5 x 5 m room (AR) every wall item and what rides on it, the new buttons and hourglasses among them (closed or open), stands inside the room, against a wall, and the bin stands inside the key cubes', async () => {
    if (!opened) { errors.push('studio xp: the scene did not open'); return; }
    for (const [X, Z] of [[1.5, 1.75], [2.5, 2.5]]) {
    await ss(`(setEdit(false), STUDIO.sess('ar'), STUDIO.walls([{ a: [-${X}, -${Z}], b: [${X}, -${Z}], y0: 0, y1: 2.5 }, { a: [${X}, -${Z}], b: [${X}, ${Z}], y0: 0, y1: 2.5 }, { a: [${X}, ${Z}], b: [-${X}, ${Z}], y0: 0, y1: 2.5 }, { a: [-${X}, ${Z}], b: [-${X}, -${Z}], y0: 0, y1: 2.5 }]), STU.head = [0, 1.6, 0, 0], 0)`);
    // (where each is drawn: its middle; each eases there, what rides on it a little after, and frames in software are slow,
    // so read until nothing moves more than 2 mm between two reads)
    const where = () => ss(`(() => { const out = {}, M = new THREE.Matrix4();
      for (const it of STU.items.values()) {
        const b = it.kind === 'o' && it.rec.behaviour; if (!b || !(b.kind === 'wall' || b.kind === 'item') || it.rec.shows === 'vr' || !it.model) continue;
        const H = it.holder; (H.matrixAutoUpdate ? M.compose(H.position, H.quaternion, H.scale) : M.copy(H.matrix));
        out[it.id] = [...it.proxy.position.clone().applyMatrix4(M).toArray(), b.kind === 'wall' && b.at !== 'person' ? 1 : 0, it.rec.motion ? 1 : 0];
      }
      return out; })()`);
    // (and at least until the bar has gone onto the front wall, its middle 3 cm off it; what has a motion of its own, the
    // hand that bobs, moves by design and is left out of that)
    let at = await where(), settled = false, moved = 1;
    for (let i = 0, t0 = Date.now(); i < 60; i++) {
      await xp.waitForTimeout(800);
      const now = await where();
      moved = Math.max(0, ...Object.keys(now).filter(k => !now[k][4]).map(k => (at[k] ? Math.hypot(now[k][0] - at[k][0], now[k][1] - at[k][1], now[k][2] - at[k][2]) : 1)));
      at = now;
      if (moved < 0.002 && now.tbbar1 && Math.abs(now.tbbar1[2] + Z - 0.03) < 0.01 && Date.now() - t0 > 3000) { settled = true; break; }
    }
    const out = [];
    if (!settled) out.push(`the wall items did not settle within 48 s (still moving ${(moved * 100).toFixed(1)} cm between two reads; the taskbar's bar at ${at.tbbar1 ? at.tbbar1.slice(0, 3).map(v => v.toFixed(2)) : 'nowhere'})`);
    for (const [id, [x, y, z, anchor]] of Object.entries(at)) {
      const w = Math.min(X - Math.abs(x), Z - Math.abs(z));
      if (w < -0.02) out.push(`${id} stands outside the room at ${[x, y, z].map(v => v.toFixed(2))}`);
      else if (anchor && w > 0.7) out.push(`${id} is ${w.toFixed(2)} m from the nearest wall`);
    }
    if (Object.keys(at).length < 40) out.push(`only ${Object.keys(at).length} wall items and riders`);
    // (the Recycle Bin's middle in this room is inside every key cube, floor to 0.5 m: a thing lowered into the bin is in them)
    const Lay = await xp.evaluate(async () => (await fetch('examples/bliss-xp/layout.json')).json()), bin = at.recycl;
    // (the layout makes one set of key cubes per room size, cuka for the smallest and cukb for the biggest: the bin is inside every cube of at least one set)
    const sets = {}; for (const c of Lay.cubes.filter(c => c.key)) (sets[c.id.slice(0, 4)] = sets[c.id.slice(0, 4)] || []).push(c);
    const inAll = cs => bin && cs.every(c => Math.abs(bin[0] - c.p[0]) < c.size[0] / 2 && Math.abs(bin[2] - c.p[2]) < c.size[2] / 2);
    if (!Object.values(sets).some(inAll)) out.push(`the bin's middle in the ${X * 2} x ${Z * 2} m room (${bin ? bin.slice(0, 3).map(v => v.toFixed(2)) : 'nowhere'}) is outside every set of key cubes (${Object.keys(sets)})`);
    for (const id of ['clsco1', 'clsdo1', 'clsin1', 'clsmp1', 'hgldco', 'hglddo', 'hgldin', 'hgldmp', 'mdplay', 'mdstop']) if (!at[id]) out.push(`${id} was not among the wall items and riders`);
    await ss(`(STUDIO.walls(null), STUDIO.sess(''), STU.head = null, 0)`);
    bad(out);
    }
  });
  await xp.close();
  const nap = ms => new Promise(r => setTimeout(r, ms));
  // ---- v146: the room made interactive. Two pages open the room (editing off) at one held room moment, as two devices at a
  // studio circle: what one writes (a press's stamp, a sequence's play state) is carried to the other as the shell carries the
  // state (collabState, then apply), and each works the result out from it and the room's clock
  const xa = await browser.newPage({ viewport: { width: 1280, height: 800 } }), xb = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
    pg.on('pageerror', e => errors.push(`studio xp ${nm}: ` + (e.stack || e.message)));
    pg.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(`studio xp ${nm}: ` + m.text()); });
  }
  const T0 = 1e6, J = JSON.stringify;
  const on = (pg, s) => pg.evaluate(s => HOST.cur.peek(s), s), sa = s => on(xa, s), sb = s => on(xb, s);
  const HELP = `window.__xp = window.__xp || {
    at: (T, n, h) => { window.__T = T; STU.head = h || null; for (let k = 0; k < (n || 1); k++) { triggerStep(performance.now()); itemsStep(0.1, performance.now()); } return 0; },
    sh: id => STU.items.get(id).shown, a: id => +STU.items.get(id).a.toFixed(3),
    run: (id, w) => { const it = STU.items.get(id), R = it.tr && it.tr[w]; return R ? (R.off ? 'off' : (R.e.clip || R.e.how || 'on')) : ''; },
    scale: id => +STU.items.get(id).model.o.getObjectByName('pop').scale.x.toFixed(4),
    st: () => HOST.cur.collab.state(),
    mid: id => { const it = STU.items.get(id), H = it.holder, M = new THREE.Matrix4(); (H.matrixAutoUpdate ? M.compose(H.position, H.quaternion, H.scale) : M.copy(H.matrix)); return it.proxy.position.clone().applyMatrix4(M).toArray(); },
  }`;
  const both = async (T, n, h) => { await sa(`window.__xp.at(${T}, ${n || 2}, ${J(h || null)})`); await sb(`window.__xp.at(${T}, ${n || 2}, ${J(h || null)})`); };
  const carry = async (from, to) => { const st = await on(from, 'window.__xp.st()'); await to.evaluate(st => HOST.cur.collab.apply(st), st); };
  const shown = (pg, ids) => on(pg, `${J(ids)}.map(id => window.__xp.sh(id))`);
  let live = false;
  const OPENING = 'index.html#studio&scenes=examples&scene=bliss-xp';
  await step('studio xp: two pages open the room with editing off: the windows, their close buttons and loading hourglasses, the player\'s buttons and the Start menu wait hidden; the sequences and presses are read', async () => {
    for (const pg of [xa, xb]) await pg.goto(base + OPENING);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
      await pg.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      if (!await pg.waitForFunction(() => HOST.cur.peek(`STUDIO.ready() && STU.scene === 'bliss-xp' && STU.items.size > 100`), null, { timeout: 240000 }).then(() => true, () => false)) { errors.push(`studio xp: page ${nm} did not load the room`); return; }
      await on(pg, `(${HELP}, behNow = () => window.__T, trgClock = () => window.__T, window.__T = ${T0}, setEdit(false), 0)`);
    }
    live = true;
    await both(T0, 3);
    const out = [];
    const HID = ['notepd', 'viewbl', 'searcw', 'mediap', 'clsco1', 'clsdo1', 'clsin1', 'clsmp1', 'hgldco', 'hglddo', 'hgldin', 'hgldmp', 'mdplay', 'mdstop', 'stmenu'];
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
      const h = await shown(pg, HID); if (h.some(x => x)) out.push(`${nm}: shown at the start (the welcome screen is shown by default until Log in): ${HID.filter((id, i) => h[i])}`);
      const k = await shown(pg, ['tbstrt', 'icmyco', 'icmydo', 'icinte', 'icmedi', 'keybrd', 'replce', 'clippy', 'recycl', 'cardh1', 'paper1']); if (k.some(x => !x)) out.push(`${nm}: not shown at the start: ${k}`);
    }
    const c = await sa(`[STU.badSeq, [...STU.items.values()].filter(i => i.kind === 'q').length, ['tbstrt', 'icmyco', 'clippy', 'blcurs', 'mdplay', 'welcom', 'stmenu'].map(id => STUDIO.press(id).pressable)]`);
    if (c[0] || c[1] !== 24 || c[2].slice(0, 3).some(x => !x)) out.push('the sequences and presses: ' + J(c));
    bad(out);
  });
  const pressOn = (pg, id) => on(pg, `STUDIO.pressFire(${J(id)})`);
  await step('studio xp: the Start button opens the Start menu with a click, for the other page too; pressing the open menu closes it', async () => {
    if (!live) return;
    const out = [];
    await sa(`window.__T = ${T0 + 1000}`); await sb(`window.__T = ${T0 + 1000}`);
    if (!await pressOn(xa, 'tbstrt')) out.push('the press of the start button was not taken');
    await both(T0 + 1000, 2); await carry(xa, xb); await both(T0 + 1100, 2);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
      const r = await on(pg, `[window.__xp.sh('stmenu'), window.__xp.run('sclik2', 'sound'), (HOST.cur.collab.state()['qr.sqstao'] || {}).at]`);
      if (!r[0] || r[1] !== 'once' || r[2] !== T0 + 1000) out.push(`${nm}: the Start menu shown, its click and the sequence's moment: ${J(r)}`);
    }
    await nap(300);
    await sb(`window.__T = ${T0 + 2000}`); await sa(`window.__T = ${T0 + 2000}`);
    if (!await pressOn(xb, 'stmenu')) out.push('the press of the menu was not taken');
    await both(T0 + 2000, 2); await carry(xb, xa); await both(T0 + 2100, 2);
    const h = [(await shown(xa, ['stmenu']))[0], (await shown(xb, ['stmenu']))[0]]; if (h[0] || h[1]) out.push('the open menu pressed: hidden on both: ' + J(h));
    bad(out);
  });
  await step('studio xp: an icon turns its loading hourglass for 1.2 s (and the desktop\'s), then opens its window with its close button; the close button closes both; the player\'s play starts the bars and the music, stop and closing the player end them', async () => {
    if (!live) return;
    const out = [];
    const go = async (pg, other, id, T, then) => { await sa(`window.__T = ${T}`); await sb(`window.__T = ${T}`); if (!await pressOn(pg, id)) out.push(`the press of ${id} was not taken`); await both(T, 2); await carry(pg, other); await both(T + (then || 100), 2); };
    // (My Documents: the notes)
    await go(xa, xb, 'icmydo', T0 + 3000, 500);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
      const r = await on(pg, `[window.__xp.sh('hglddo'), window.__xp.run('hglddo', 'clip'), window.__xp.run('hourgl', 'clip'), window.__xp.sh('notepd'), window.__xp.sh('clsdo1'), window.__xp.run('sclkdo', 'sound')]`);
      if (!r[0] || r[1] !== 'Load' || r[2] !== 'Load' || r[3] || r[4] || r[5] !== 'once') out.push(`${nm}: 0.5 s after the press (the loading hourglass shown and turning, the desktop's too, the notes and the button not yet, the icon's click): ${J(r)}`);
    }
    await both(T0 + 4300, 3);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
      const r = await shown(pg, ['hglddo', 'notepd', 'clsdo1', 'keybrd']);
      if (r[0] || !r[1] || !r[2] || !r[3]) out.push(`${nm}: at 1.3 s (the hourglass gone, the notes and the close button shown, the keyboard still): ${J(r)}`);
    }
    await nap(300);
    await go(xb, xa, 'clsdo1', T0 + 5000);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) { const r = await shown(pg, ['notepd', 'clsdo1']); if (r[0] || r[1]) out.push(`${nm}: the close button pressed: the notes and the button hidden: ${J(r)}`); }
    // (the other three windows open and close the same way: only what they show)
    for (const [icon, win, close, T] of [['icmyco', 'viewbl', 'clsco1', 5200], ['icinte', 'searcw', 'clsin1', 5500]]) {
      await nap(300); await go(xa, xb, icon, T0 + T); await both(T0 + T + 1400, 3);
      const r = await shown(xb, [win, close]); if (!r[0] || !r[1]) out.push(`${icon}: ${win} and ${close} shown on B 1.4 s after the press: ${J(r)}`);
      await nap(300); await go(xb, xa, close, T0 + T + 1700);
      const r2 = [...await shown(xa, [win, close]), ...await shown(xb, [win, close])]; if (r2.some(x => x)) out.push(`${close} pressed: ${win} hidden on both: ${J(r2)}`);
    }
    // (Media Player and its buttons)
    await nap(300); await go(xa, xb, 'icmedi', T0 + 7000); await both(T0 + 8400, 3);
    const m = await shown(xb, ['mediap', 'mdplay', 'mdstop', 'clsmp1']); if (m.some(x => !x)) out.push('the player, its buttons and its close button shown: ' + J(m));
    await nap(300); await go(xa, xb, 'mdplay', T0 + 9000);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
      const r = await on(pg, `[window.__xp.run('mediap', 'clip'), window.__xp.run('smusic', 'sound'), window.__xp.run('sclkmp', 'sound')]`);
      if (r[0] !== 'Bars' || r[1] !== 'loop' || r[2] !== 'once') out.push(`${nm}: play: the bars, the music and the click: ${J(r)}`);
    }
    await nap(300); await go(xb, xa, 'mdstop', T0 + 10000);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
      const r = await on(pg, `[window.__xp.run('mediap', 'clip'), window.__xp.run('smusic', 'sound')]`);
      if (r[0] === 'Bars' || r[1] === 'loop') out.push(`${nm}: stop: the bars and the music end: ${J(r)}`);
    }
    await nap(300); await go(xa, xb, 'mdplay', T0 + 11000); await nap(300); await go(xa, xb, 'clsmp1', T0 + 12000, 600);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
      const r = await on(pg, `[window.__xp.sh('mediap'), window.__xp.sh('mdplay'), window.__xp.run('mediap', 'clip'), window.__xp.run('smusic', 'sound')]`);
      if (r[0] || r[1] || r[2] === 'Bars' || r[3] === 'loop') out.push(`${nm}: the player closed while playing: hidden, the bars and the music ended: ${J(r)}`);
    }
    bad(out);
  });
  await step('studio xp: Clippy waves while pointed at (on this page only) and dances, with a giggle, when pressed (on both); a balloon bursts when pressed, is gone at 0.5 s and back at 8.2 s; the welcome screen goes when pressed', async () => {
    if (!live) return;
    const out = [];
    await sa(`STUDIO.hover('clippy')`); await both(T0 + 13000, 2);
    const w = [await sa(`window.__xp.run('clippy', 'clip')`), await sb(`window.__xp.run('clippy', 'clip')`)];
    if (w[0] !== 'Wave' || w[1] === 'Wave') out.push('pointed at: Clippy waves here only: ' + J(w));
    await sa(`STUDIO.hover('')`); await both(T0 + 14000, 2); await both(T0 + 14500, 2);
    if (await sa(`window.__xp.run('clippy', 'clip')`) === 'Wave') out.push('not pointed at any more: the wave ends');
    await sa(`window.__T = ${T0 + 15000}`); await sb(`window.__T = ${T0 + 15000}`);
    if (!await pressOn(xa, 'clippy')) out.push('the press of Clippy was not taken');
    await both(T0 + 15000, 2); await carry(xa, xb); await both(T0 + 15200, 2);
    for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) { const r = await on(pg, `[window.__xp.run('clippy', 'clip'), window.__xp.run('sgiggl', 'sound')]`); if (r[0] !== 'Dance' || r[1] !== 'once') out.push(`${nm}: pressed, Clippy dances and giggles: ${J(r)}`); }
    // (the entry cube shows the welcome screen and the first balloon for everyone: a pretend head in it; then a press on the balloon)
    const IN = [0, 1.6, -0.9];
    await both(T0 + 16000, 3, IN); await both(T0 + 16100, 2);
    const s0 = await shown(xa, ['welcom', 'blcurs']); if (!s0[0] || !s0[1]) out.push('the entry cube showed the welcome screen and its balloon: ' + J(s0));
    await nap(300); await sa(`window.__T = ${T0 + 17000}`); await sb(`window.__T = ${T0 + 17000}`);
    if (!await pressOn(xa, 'blcurs')) out.push('the press of the balloon was not taken');
    await both(T0 + 17000, 2); await carry(xa, xb); await both(T0 + 17500, 3);
    const sc = [await sa(`window.__xp.scale('blcurs')`), await sb(`window.__xp.scale('blcurs')`)];
    if (!(sc[0] < 0.01 && sc[1] < 0.01)) out.push('0.5 s after the press the balloon is gone (its scale on A and B): ' + J(sc));
    await both(T0 + 25200, 3);
    const sc2 = [await sa(`window.__xp.scale('blcurs')`), await sb(`window.__xp.scale('blcurs')`)];
    if (!(sc2[0] > 0.9 && sc2[1] > 0.9)) out.push('8.2 s after the press the balloon is back (its scale on A and B): ' + J(sc2));
    await nap(300); await sa(`window.__T = ${T0 + 26000}`); await sb(`window.__T = ${T0 + 26000}`);
    if (!await pressOn(xb, 'welcom')) out.push('the press of the welcome screen was not taken');
    await both(T0 + 26000, 2, IN); await carry(xb, xa); await both(T0 + 26200, 2, IN);
    const wl = [...await shown(xa, ['welcom', 'twelco']), ...await shown(xb, ['welcom', 'twelco'])]; if (wl.some(x => x)) out.push('the welcome screen pressed: it and its words go on both: ' + J(wl));
    bad(out);
  });
  await step('studio xp: a card or a page dropped in the Recycle Bin crumples (held crumpled, the bin gulps, the crumple sounds) on both pages and smooths out when carried out; one carried at 1 m over the bin does nothing', async () => {
    if (!live) return;
    const out = [];
    const bin = await sa(`window.__xp.mid('recycl')`);
    const drop = async (id, y) => { await sa(`setRec(${J(id)}, { p: [${bin[0].toFixed(3)}, ${y}, ${bin[2].toFixed(3)}] })`); await nap(500); };
    const states = id => on(xa, `[window.__xp.run(${J(id)}, 'clip'), window.__xp.run('scrump', 'sound'), window.__xp.run('recycl', 'clip')]`);
    let T = T0 + 30000;
    for (const id of ['cardh1', 'paper1']) {
      await both(T, 3); await drop(id, 0.3); await both(T + 100, 4); await carry(xa, xb); await nap(500); await both(T + 200, 4);
      for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) {
        const r = await on(pg, `[window.__xp.run(${J(id)}, 'clip'), window.__xp.run('scrump', 'sound'), window.__xp.run('recycl', 'clip')]`);
        if (r[0] !== 'Crumple' || r[1] !== 'once' || r[2] !== 'Gulp') out.push(`${nm}: ${id} in the bin: crumpled, the sound, the gulp: ${J(r)}`);
      }
      T += 2000; await drop(id, 1.0); await both(T, 4); await carry(xa, xb); await nap(500); await both(T + 100, 4); await both(T + 600, 4);
      for (const [pg, nm] of [[xa, 'A'], [xb, 'B']]) { const r = await on(pg, `window.__xp.run(${J(id)}, 'clip')`); if (r === 'Crumple') out.push(`${nm}: ${id} carried out of the bin: it smooths out (the hold comes off)`); }
      T += 2000;
    }
    await both(T, 3); await drop('cards1', 1.0); await both(T + 100, 4);
    const over = await on(xa, `[window.__xp.run('cards1', 'clip'), window.__xp.run('recycl', 'clip')]`);
    if (over[0] === 'Crumple') out.push('a card carried at 1 m over the bin does nothing: ' + J(over));
    bad(out);
  });
  await step('studio xp: a visitor (&visit) presses and picks up as anyone does', async () => {
    if (!live) return;
    await xb.goto(base + OPENING + '&visit');
    await xb.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await xb.waitForFunction(() => HOST.cur.peek(`STUDIO.ready() && STU.scene === 'bliss-xp' && STU.items.size > 100`), null, { timeout: 240000 }).then(() => true, () => false)) { errors.push('studio xp: the visitor page did not load the room'); return; }
    await on(xb, `(${HELP}, behNow = () => window.__T, trgClock = () => window.__T, window.__T = ${T0}, window.__xp.at(${T0}, 3), 0)`);
    const r = await on(xb, `[editOn(), STUDIO.press('tbstrt').pressable, STUDIO.press('clippy').pressable, visitMove(STU.items.get('cardh1')), visitMove(STU.items.get('paper2')), STUDIO.pressFire('tbstrt')]`);
    const st = await on(xb, `window.__xp.at(${T0 + 100}, 2) || [window.__xp.sh('stmenu'), !!window.__xp.st()['pr.tbstrt'], !!window.__xp.st()['qr.sqstao']]`);
    if (r[0] || !r[1] || !r[2] || !r[3] || !r[4] || !r[5] || !st[0] || !st[1] || !st[2]) errors.push('studio xp: a visitor: editing off, the start button and Clippy pressable, the card and the page movable, the press taken, the menu shown: ' + J([r, st]));
  });
  await xa.close(); await xb.close();
});
// The studio tour (v199), the studio's third example scene: examples/studio-tour/, made by tools/studio/tour/make.mjs,
// opened read only from the folder (#studio&scenes=examples&scene=studio-tour). Every model of its listing loads with no
// console error, under its budgets (10,000 triangles a model, 60,000 as placed, pictures at most 1,024 px), with the
// clips its layout names; every sound decodes (mono, 11,025 Hz); the layout is read with no bad items and every record of
// every kind as the studio's own rules give it back; it uses what each stand shows; and the shuttle's cabin cube, walked
// into in Walk view, shows the world outside it and hides the hall, and gives them back as you walk out.
block('studio tour', async () => {
  const tp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  tp.on('pageerror', e => errors.push('studio tour: ' + (e.stack || e.message)));
  tp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio tour: ' + m.text()); });
  const ss = s => tp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => tp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio tour: ' + b)); };
  let opened = false, layout = null;
  await step('studio tour: every model of the studio tour loads, under its budgets, with its clips; every sound decodes', async () => {
    await tp.goto(base + 'index.html#studio&scenes=examples&scene=studio-tour');
    await tp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STU.listing === 'ok' && STU.scene === 'studio-tour' && STU.files.length > 0`, 60000)) { errors.push('studio tour: the example scene was not listed: ' + await ss('STU.note')); return; }
    if (!await until(`STUDIO.ready()`, 180000)) { errors.push('studio tour: the models did not all load within 3 minutes'); return; }
    opened = true;
    layout = await tp.evaluate(async () => (await fetch('examples/studio-tour/layout.json')).json());
    const r = await ss(`(() => {
      const out = [], tris = {};
      for (const it of STU.items.values()) {
        if (it.kind !== 'o') continue;
        const E = it.E;
        if (!E || E.state === 'failed' || !it.model) { out.push(it.rec.file + ' did not load: ' + (E && E.err)); continue; }
        tris[it.rec.file] = E.info.tris;
        if (E.info.tris > 10000) out.push(it.rec.file + ' has ' + E.info.tris + ' triangles (at most 10,000)');
        E.root.traverse(n => { for (const m of [].concat(n.material || [])) for (const k of ['map', 'emissiveMap', 'normalMap']) { const im = m[k] && m[k].image; if (im && Math.max(im.width, im.height) > 1024) out.push(it.rec.file + ': a picture of ' + im.width + ' x ' + im.height + ' px'); } });
      }
      return { out, tris, clips: Object.fromEntries([...LIB].map(([p, E]) => [p, (E.clips || []).map(c => c.name)])) };
    })()`);
    const room = layout.objects.reduce((s, o) => s + (r.tris[o.file] || 0), 0);
    if (room > 60000) r.out.push(`the scene has ${room} triangles as placed (at most 60,000)`);
    for (const o of layout.objects) for (const c of [o.clip, o.idle].filter(Boolean)) if (!(r.clips[o.file] || []).includes(c)) r.out.push(`${o.id}: ${o.file} has no clip ${c}`);
    for (const c of layout.cubes) for (const e of c.plays || []) if (e.what === 'clip') { const t = layout.objects.find(o => o.id === e.on); if (!t || !(r.clips[t.file] || []).includes(e.clip)) r.out.push(`${c.id}: starts ${e.clip} on ${e.on}, which has no such clip`); }
    const snd = await tp.evaluate(async () => {
      const files = HOST.cur.peek(`STU.files.filter(f => f.kind === 'audio').map(f => f.path)`), out = [];
      if (files.length < 8) out.push('only ' + files.length + ' sounds in the listing');
      for (const p of files) {
        try { const b = await (await fetch('examples/studio-tour/' + p)).arrayBuffer(), a = await new OfflineAudioContext(1, 11025, 11025).decodeAudioData(b); if (!(a.duration > 0.05) || a.numberOfChannels !== 1 || a.sampleRate !== 11025) out.push(p + ': ' + a.duration + ' s, ' + a.numberOfChannels + ' channels, ' + a.sampleRate + ' Hz'); } catch (e) { out.push(p + ' did not decode: ' + e.message); }
      }
      return out;
    });
    console.log(`     (${Object.keys(r.tris).length} models, ${layout.objects.length} objects, ${room.toLocaleString('en-GB')} triangles as placed)`);
    bad(r.out.concat(snd));
  });
  await step('studio tour: the layout is read with no bad items, every record of every kind as the studio\'s own rules give it back, and it shows what its stands say', async () => {
    if (!opened) { errors.push('studio tour: the scene did not open'); return; }
    const r = await ss(`({ bad: STU.bad, tex: STU.badTex, play: STU.badPlay, seq: STU.badSeq })`);
    if (r.bad || r.tex || r.play || r.seq) errors.push('studio tour: the layout was read with bad parts: ' + JSON.stringify(r));
    const diff = await ss(`(() => { const L = ${JSON.stringify(layout)}, out = [];
      const cmp = (kind, x) => { const r = Object.assign({}, x); delete r.id; const n = norm(kind, r, x.id);
        if (!n) { out.push(x.id + ' is bad'); return; }
        for (const k of new Set([...Object.keys(n), ...Object.keys(r)])) if (JSON.stringify(n[k]) !== JSON.stringify(r[k])) out.push(x.id + '.' + k + ': ' + JSON.stringify(r[k]).slice(0, 120) + ' read as ' + JSON.stringify(n[k]).slice(0, 120)); };
      for (const [k, list] of [['o', L.objects], ['c', L.cubes], ['s', L.sounds], ['x', L.cuts], ['g', L.groups], ['p', L.shapes], ['e', L.empties], ['q', L.sequences], ['v', L.screens], ['d', L.paintings]]) for (const x of list || []) { cmp(k, x); if (!STU.items.has(x.id)) out.push(x.id + ' not placed'); }
      if (JSON.stringify(STU.settings) !== JSON.stringify(L.settings)) out.push('settings read as ' + JSON.stringify(STU.settings));
      return out; })()`);
    bad(diff);
    // (what the stands show: the record kinds and fields the signs speak of)
    const L = layout, has = (list, f) => (list || []).some(f), beh = k => [...L.objects, ...L.shapes].some(x => x.behaviour && x.behaviour.kind === k);
    const want = { tint: has(L.objects, o => o.tint && o.bright), faces: has(L.objects, o => o.faces === 'both'), hide: has(L.shapes, s => s.look === 'hide'), group: (L.groups || []).length >= 2,
      empty: (L.empties || []).length > 0, lock: has(L.shapes, s => s.locked && s.name === 'Locked box'), cut: (L.cuts || []).length > 0, wall: beh('wall'), look: beh('look'), follow: beh('follow'), avoid: beh('avoid'), item: beh('item'),
      ar: has(L.shapes, s => s.shows === 'ar'), vr: has(L.shapes, s => s.shows === 'vr'), paint: (L.paintings || []).length > 0, all: has(L.cubes, c => c.all), plays: has(L.cubes, c => c.plays), tex: has(L.cubes, c => c.tex),
      key: has(L.cubes, c => c.key), grab: has(L.shapes, s => s.grab), switch: has(L.shapes, s => s.press && s.press.do.some(e => L.cubes.some(c => c.id === e.on))), follows: has(L.sounds, s => s.on),
      press: has(L.shapes, s => s.press && s.press.hover), seq: (L.sequences || []).length > 0, screen: (L.screens || []).length > 0, send: has(L.cubes, c => c.send), move: has(L.objects, o => o.anim === 'move' && o.path),
      motions: ['spin', 'wobble', 'bob', 'pulse', 'orbit', 'sway'].every(k => has(L.shapes, s => s.motion && s.motion.kind === k)), trail: has(L.shapes, s => s.trail), goggles: has(L.shapes, s => s.shape === 'goggles') };
    const missing = Object.keys(want).filter(k => !want[k]);
    if (missing.length) errors.push('studio tour: the layout does not show ' + missing.join(', '));
    const ex = await ss(`(STUDIO.examples().list || []).join()`);
    if (!ex.split(',').includes('studio-tour')) errors.push('studio tour: not in the Scene pane\'s examples: ' + ex);
  });
  await step('studio tour: the shuttle\'s cabin cube (Walk view inside it) shows the world outside and hides the hall, and gives them back outside', async () => {
    if (!opened) { errors.push('studio tour: the scene did not open'); return; }
    const at = async (x, z) => { await ss(`(setView('walk'), WALK.pos.set(${x}, 1.6, ${z}), WALK.to = null, 0)`); await tp.waitForTimeout(1200); return ss(`[STU.items.get('cbn027').inside, STU.items.get('elsew1').shown, STU.items.get('hall01').shown]`); };
    const inside = await at(0, -32.6), outside = await at(0, -29.5);
    if (JSON.stringify(inside) !== '[true,true,false]' || JSON.stringify(outside) !== '[false,false,true]') errors.push(`studio tour: the cabin cube, inside [in, world, hall] ${JSON.stringify(inside)}, outside ${JSON.stringify(outside)}`);
    const g = await ss(`STUDIO.goggles()`);
    if (!g || g.on || g.items.length !== 1 || !g.loaded) errors.push('studio tour: the goggles\' state: ' + JSON.stringify(g));
    // (v203) the shuttle's game screen: the studio's picture on its GameScreen material; nobody flying, then a flight heard
    // from another device (the effect 'gog'), then that one off again
    const gs0 = await ss(`STUDIO.goggles().screen`);
    await ss(`(studioEffect('gog', { on: 1, pa: 0, sc: 3, fo: 1, bu: 0, cur: 'CDK5', pl: 'cytosol', nx: 'CDK5R1', np: 'plasma membrane', d: 12 }, 'peer-test'), 0)`);
    await tp.waitForTimeout(500);
    const gs1 = await ss(`STUDIO.goggles().screen`);
    await ss(`(studioEffect('gog', { on: 0 }, 'peer-test'), 0)`);
    await tp.waitForTimeout(500);
    const gs2 = await ss(`STUDIO.goggles().screen`);
    if (!gs0 || gs0.mats < 1 || gs0.shows !== 'nobody' || !gs1 || gs1.shows !== 'heard' || !/Scanned 3/.test(gs1.lines[1]) || !/CDK5R1/.test(gs1.lines[3]) || gs2.shows !== 'nobody' || !/Last flight/.test(gs2.lines[1]))
      errors.push('studio tour: the game screen: ' + JSON.stringify([gs0, gs1, gs2]));
  });
  await tp.close();
});
// (v216) a Quest controller held naturally, as WebXR's grip space has it: facing yaw (radians about +y, 0 along -z), the
// controller pitched up by pitch degrees; its grip's -z ahead along the controller and the hand, +y up, +x to the right,
// for either hand (tools/trackers/SPEC.md, "Grip and wrist frames"). A quaternion [x, y, z, w]: the pretend grips below.
// AIM_OK: a hand's way (unit vectors) within deg of want
const HOLD = (yaw, pitch) => { const a = (pitch || 0) * Math.PI / 360, b = (yaw || 0) / 2; return [Math.cos(b) * Math.sin(a), Math.sin(b) * Math.cos(a), -Math.sin(b) * Math.sin(a), Math.cos(b) * Math.cos(a)]; };
export const AIM_OK = (v, want, deg) => !!v && Math.acos(Math.max(-1, Math.min(1, (v[0] * want[0] + v[1] * want[1] + v[2] * want[2]) / Math.hypot(...v) / Math.hypot(...want)))) <= deg * Math.PI / 180;
// The tracker guide (v200): examples/tracker-guide/, made by tools/studio/tracker-guide/make.mjs. The earlier
// experiments (v404; the Experiments set before) have two link cards (Studio, Tracker guide) after the packages and before
// the card back, none on the other sets; the
// Tracker guide card opens the studio on the example, visiting (no Edit); every model loads with the clips its layout
// names (the robot's and each stand's pucks, one clip name a stand), under its budgets; the layout is read with no bad
// items, the two robots to try have their wearing ready (on nobody) and the robot is a Mixamo rig to the solver.
block('studio guide', async () => {
  const gp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  gp.on('pageerror', e => errors.push('studio guide: ' + (e.stack || e.message)));
  gp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio guide: ' + m.text()); });
  const ss = s => gp.evaluate(s => HOST.cur.peek(s), s);
  await step('studio guide: the earlier set\'s link cards open the studio, the guide visiting; its models load with their clips; its layout reads back', async () => {
    await gp.goto(base + 'index.html#earlier');
    await gp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.menu && HOST.menu.at === 'earlier' && document.querySelector('#picker .card[data-story="tracker-guide"]'), null, { timeout: 60000 }).catch(() => errors.push('studio guide: no Tracker guide card on the earlier set'));
    const keys = await gp.evaluate(() => [...document.querySelectorAll('#picker .card')].map(c => c.dataset.story));
    if (keys.slice(-3).join() !== 'studio-card,tracker-guide,experiments') errors.push('studio guide: the earlier set\'s last cards: ' + keys.slice(-3).join());
    const elsewhere = await gp.evaluate(() => { const has = w => { HOST.menu.open(w); return HOST.menu.cards().some(c => HOST.menu.link(c.key)); }, o = [has('main'), has('experiments')]; HOST.menu.open('earlier'); return o; });
    if (elsewhere.some(Boolean)) errors.push('studio guide: a link card on the main or the Experiments set: ' + elsewhere);
    if (await gp.evaluate(() => HOST.stories().some(s => /^(studio-card|tracker-guide)$/.test(s.key)))) errors.push('studio guide: a link card is among HOST.stories()');
    await gp.click('#picker .card[data-story="tracker-guide"]');
    const ok = await gp.waitForFunction(() => HOST.curKey === 'studio' && HOST.cur && HOST.cur.peek('STU.scene') === 'tracker-guide' && HOST.cur.peek('STUDIO.ready()'), null, { timeout: 180000 }).then(() => true, () => false);
    if (!ok) { errors.push('studio guide: the card did not open the guide'); return; }
    if (!await ss('HP0.has("visit")')) errors.push('studio guide: the guide opened not visiting');
    if (await gp.evaluate(() => HOST.menu.at) !== 'earlier') errors.push('studio guide: the Stories screen would not open on the earlier set again');
    const layout = await gp.evaluate(async () => (await fetch('examples/tracker-guide/layout.json')).json());
    const r = await ss(`(() => { const out = [], tris = {};
      for (const it of STU.items.values()) if (it.kind === 'o') { const E = it.E; if (!E || E.state === 'failed' || !it.model) out.push(it.rec.file + ' did not load'); else { tris[it.rec.file] = E.info.tris; if (E.info.tris > 10000) out.push(it.rec.file + ': ' + E.info.tris + ' triangles'); } }
      const rob = [...STU.items.values()].find(it => it.id === 'try001'), rig = rob && rob.model ? IK.rigOf(rob.model.o) : null;
      if (!rig || !rig.ok) out.push('the robot is not a rig to the solver: ' + (rig && rig.why));
      return { out, tris, bad: STU.bad, clips: Object.fromEntries([...LIB].map(([p, E]) => [p, (E.clips || []).map(c => c.name)])) }; })()`);
    if (r.bad) r.out.push('the layout was read with ' + r.bad + ' bad items');
    const room = layout.objects.reduce((s, o) => s + (r.tris[o.file] || 0), 0);
    if (room > 60000) r.out.push(`${room} triangles as placed`);
    for (const o of layout.objects) if (o.clip && !(r.clips[o.file] || []).includes(o.clip)) r.out.push(`${o.id}: ${o.file} has no clip ${o.clip}`);
    for (const id of ['try001']) { const o = layout.objects.find(x => x.id === id); if (!o || !o.puppet || o.puppet.on || o.puppet.by || o.puppet.rig !== 'any') r.out.push(id + ': its wearing is not ready: ' + JSON.stringify(o && o.puppet)); }
    { const o = layout.objects.find(x => x.id === 'mir008'); if (!o || !o.puppet || o.puppet.mirror !== 1.6 || o.puppet.on) r.out.push('mir008: not a mirror: ' + JSON.stringify(o && o.puppet)); }
    console.log(`     (${Object.keys(r.tris).length} models, ${layout.objects.length} objects, ${room.toLocaleString('en-GB')} triangles as placed)`);
    if (r.out.length) errors.push(...r.out.map(b => 'studio guide: ' + b));
  });
  // (v204) the mirror at the guide's end: a pretend headset (STUDIO.mirrorFake, the scene's frame) on its pad facing it
  await step('studio guide: the mirror (visiting): no headset, its clip; a pretend headset on its pad: it copies the head and hands mirrored (your left hand drives its right, on your left), steps towards you, a puck and tag at each device, tracked hands named; state() and the records unchanged; its clip again after', async () => {
    const out = [], M = () => ss('STUDIO.mirror("mir008")'), wait = ms => gp.waitForTimeout(ms);
    const m0 = await M();
    if (!m0 || !m0.rec || m0.rec.mirror !== 1.6 || m0.on || !m0.clip) out.push('without a headset: ' + JSON.stringify(m0 && { rec: m0.rec, on: m0.on, clip: m0.clip }));
    const recs = () => ss('JSON.stringify([...STU.items.values()].map(i => i.rec))'), st = () => gp.evaluate(() => JSON.stringify(HOST.cur.collab.state()));
    const r0 = await recs(), s0 = await st();
    // (on the pad, 1.6 m in front of it, facing it (-z), eyes 1.7 m up; the left hand raised high)
    // (each controller held naturally, HOLD: ahead, or straight up where it is raised high)
    const fake = (z, ly, ry, hand) => ({ head: [1.2, 1.7, z, 0, 0, 0, 1], l: [0.85, ly, z - 0.25, ...HOLD(0, ly > 1.7 ? 90 : 0)], r: [1.5, ry, z - 0.15, ...HOLD(0, ry > 1.7 ? 90 : 0)], hand: [hand, hand] });
    await ss(`STUDIO.mirrorFake(${JSON.stringify(fake(-13.4, 2.0, 1.0, false))})`); await wait(2000);
    const a = await M();
    const B = a.bones || {}, near = (p, q, d) => p && q && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < d;
    if (!a.on || a.clip) out.push('not mirroring: ' + JSON.stringify({ on: a.on, clip: a.clip, why: a.why }));
    else {
      if (a.map.head !== '@head' || a.map.rhand !== '@l' || a.map.lhand !== '@r') out.push('not mirrored left to right: ' + JSON.stringify(a.map));
      if (!near(B.rhand, [0.85, 2.0, -14.75], 0.15) || !(B.rhand[1] > B.head[1])) out.push('its right hand is not up where your left hand shows: ' + JSON.stringify(B.rhand));
      if (!near(B.lhand, [1.5, 1.0, -14.85], 0.15)) out.push('its left hand is not at your right hand\'s image: ' + JSON.stringify(B.lhand));
      if (Math.abs(a.eye - 1.7) > 0.01) out.push('not sized to your eyes: ' + a.eye);
      // (v216, the owner's note of 26 November 2026: the hands a quarter turn off) your raised left hand's image points up, your
      // right's, held ahead, points back at you (+z here), palms in
      const A = a.aim || {}, Pm = a.palm || {};
      if (!AIM_OK(A.rhand, [0, 1, 0], 20) || !AIM_OK(A.lhand, [0, 0, 1], 20) || !AIM_OK(Pm.lhand, [-1, 0, 0], 30)) out.push('its hands do not point as your controllers do (want its right hand up, its left towards you, palm in): ' + JSON.stringify({ aim: A, palm: Pm }));
      const words = a.pucks.map(x => x.word).sort().join();
      if (words !== 'Headset,Left controller,Right controller' || !a.shown) out.push('its pucks: ' + words + (a.shown ? '' : ' (not shown)'));
    }
    await ss(`STUDIO.mirrorFake(${JSON.stringify(fake(-14.0, 1.0, 2.0, true))})`); await wait(2000);
    const b = await M();
    if (!b.on || !b.bones || !(b.bones.hips[2] - B.hips[2] > 0.5)) out.push('stepping 0.6 m towards it, it did not step towards you: ' + JSON.stringify([B.hips, b.bones && b.bones.hips]));
    if (b.bones && !(b.bones.lhand[1] > b.bones.head[1] && b.bones.rhand[1] < 1.3)) out.push('the right hand raised, its left hand not up: ' + JSON.stringify(b.bones));
    if (b.aim && (!AIM_OK(b.aim.lhand, [0, 1, 0], 20) || !AIM_OK(b.aim.rhand, [0, 0, 1], 20))) out.push('the right hand raised: its hands do not point as your controllers do: ' + JSON.stringify(b.aim));
    if (b.pucks.map(x => x.word).sort().join() !== 'Headset,Left hand,Right hand') out.push('tracked hands not named: ' + b.pucks.map(x => x.word).join());
    if (await recs() !== r0) out.push('a record changed while it mirrored');
    if (await st() !== s0) out.push('state() changed while it mirrored');
    await ss('STUDIO.mirrorFake(null)'); await wait(600);
    const c = await M();
    if (c.on || !c.clip || c.shown) out.push('the headset gone, not its clip again: ' + JSON.stringify({ on: c.on, clip: c.clip, shown: c.shown }));
    console.log(`     (the mirror: its right hand ${JSON.stringify(B.rhand)} for your left reflected at [0.85, 2, -14.75]; stepped ${b.bones ? (b.bones.hips[2] - B.hips[2]).toFixed(2) : '?'} m; its hands' ways ${JSON.stringify(a.aim)})`);
    if (out.length) errors.push(...out.map(x => 'studio guide: ' + x));
  });
  await gp.close();
});
// Repeat on the Stories screen: one story again and again, or all of them in turn (the last leads to the first)
group('repeat', () => step('Repeat one and Repeat all', async () => {
  const ready = k => page.waitForFunction(k => HOST.curKey === k && !HOST.picking && HOST.cur && HOST.cur.collab.scene() && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0'), k, { timeout: 30000 });
  const toEnd = () => page.evaluate(() => HOST.cur.peek('(APP.seek(T_END - 0.5), APP.playing = true)'));
  const playsFromTop = (k, what) => page.waitForFunction(k => HOST.curKey === k && HOST.cur.peek('APP.mode === "story" && APP.playing && APP.t < 10'), k, { timeout: 30000 })
    .catch(() => errors.push(what));
  await page.click('#picker [data-repeat="one"]');
  await page.click('#picker [data-story="spatial"]');
  await ready('spatial'); await toEnd();
  await playsFromTop('spatial', 'Repeat one did not start the story again');
  await page.click('#btnOther');
  await page.click('#picker [data-repeat="all"]');
  if (await page.getAttribute('#picker [data-repeat="one"]', 'aria-pressed') !== 'false') errors.push('Repeat one still lit');
  // (the last story of the main set, before the tutorial: the robots until v188, when they became an Experiment)
  const lastK = await page.evaluate(() => (HOST.menu.open('main'), HOST.list.filter(s => !s.intro).pop().key));
  await page.click(`#picker [data-story="${lastK}"]`);
  await ready(lastK); await toEnd();
  await playsFromTop('airports', 'Repeat all did not go from the last story to the first');
  await page.click('#btnOther');
  await page.click('#picker [data-repeat="all"]');
  if (await page.evaluate(() => HOST.repeat) !== 'off') errors.push('pressing the lit Repeat button did not turn it off');
}));
// Anchored mode with a pretend headset: a room whose tracking origin can jump (recentring) and
// anchors that keep their place in it, saved under a handle (Quest's persistent anchors)
code(async () => { for (const key of STORY_KEYS) if (inGroup(key)) await step(`${key}: anchored placement`, async () => {
  await page.evaluate(k => HOST.start(k), key);
  await page.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.collab.scene() && HOST.cur.peek('typeof ST !== "undefined" && ST.items.length > 0'), key, { timeout: 30000 });
  const bad = await page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), out = [];
    const grip = (HOST.meta(HOST.curKey) || {}).life === true ? 'panel' : 'globe';   // in a life-size story (story.json life: the flock, the robot gang, the tutorial, the picnic) the grip moves only the panel
    // (the head at its seat, window.__xrSeat: off the origin and turned, 1.6 m up; the steps below move it along x from
    // there, H0, and the places expected are the first placement's, x0, moved by as much)
    const S = window.__xrSeat, H0 = { x: S.x, y: 1.6, z: S.z };
    const R = { shift: 0, head: { x: H0.x, y: H0.y, z: H0.z }, live: new Set(), handles: new Map(), n: 0, slow: 0, hidden: false };
    const later = v => (R.slow ? new Promise(r => setTimeout(() => r(v), R.slow)) : Promise.resolve(v));
    const mk = room => { const a = { room, anchorSpace: {}, delete() { R.live.delete(a); },
      requestPersistentHandle: () => { const u = 'h' + ++R.n; R.handles.set(u, a.room); return Promise.resolve(u); } };
      a.anchorSpace.a = a; R.live.add(a); return a; };
    const session = () => ({ visibilityState: 'visible', renderState: {}, addEventListener() {}, removeEventListener() {},
      restorePersistentAnchor: u => (R.handles.has(u) ? Promise.resolve(mk(R.handles.get(u))) : Promise.reject(new Error('unknown'))),
      deletePersistentAnchor: u => { R.handles.delete(u); return Promise.resolve(); } });
    // positions in the tracking space are room positions minus the origin's shift
    window.__frame = {
      getViewerPose: () => ({ transform: { position: { x: R.head.x - R.shift, y: R.head.y, z: R.head.z }, orientation: S.q({ x: 0, y: 0, z: 0, w: 1 }) } }),
      createAnchor: t => later(mk({ x: t.position.x + R.shift, y: t.position.y, z: t.position.z, q: t.orientation })),
      getPose: s => { const r = s.a.room; return { transform: { position: { x: r.x - R.shift, y: r.y, z: r.z }, orientation: r.q } }; },
      get trackedAnchors() { return new Set(R.hidden ? [] : R.live); },
    };
    const peek = s => HOST.cur.peek(s);
    const frames = async n => { for (let i = 0; i < n; i++) { peek('xrBegin(window.__frame, 0.016)'); await sleep(5); } };
    const rigX = () => peek('GL.rig.position.x');
    const begin = s => { window.__s = s; HOST.session = s; peek('(XR.session = window.__s, XR.mode = "immersive-vr", xrEnterScene())'); };
    const end = () => { peek('xrEnded()'); };
    const near = (a, b, what) => { if (Math.abs(a - b) > 1e-6) out.push(`${what}: ${a.toFixed(3)} instead of ${b.toFixed(3)}`); };
    const N = HOST.anchor.state(), keep = { on: N.on, uuid: N.uuid, old: N.old.slice(), off: N.off, pp: N.pp, pr: N.pr, wait: N.wait };
    HOST.anchor.set(false); Object.assign(N, { uuid: '', old: [], off: null, pp: null, wait: 60 });
    const xr = HOST.renderer.xr, getRef = xr.getReferenceSpace;
    xr.getReferenceSpace = () => ({});
    try {
      HOST.anchor.set(true);
      begin(session()); await frames(4);
      if (!HOST.anchor.held() || R.live.size !== 1 || R.handles.size !== 1) out.push('the first placement was not anchored and saved');
      // the first placement: in front of the head, on the line it faces (or at it), which the rest is measured from
      const x0 = rigX(), rz = peek('GL.rig.position.z'), fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw), dx = x0 - H0.x, dz = rz - H0.z;
      if (Math.abs(dx * fz - dz * fx) > 1e-3 || dx * fx + dz * fz < -1e-3) out.push(`the first placement (${x0.toFixed(3)}, ${rz.toFixed(3)}) is not in front of the head at (${H0.x}, ${H0.z}) turned ${S.deg} degrees`);
      R.shift = 0.5; peek('XR.needRecenter = true'); await frames(2); // the headset recentres
      near(rigX(), x0 - 0.5, 'after recentring the place moved in the room');
      R.head.x = H0.x + 2; peek('xrFreshStart()'); await frames(2); // taken off; the next wearer stands elsewhere
      near(rigX(), x0 - 0.5, 'after taking the headset off the place moved');
      if (!peek('XR.stories')) out.push('the next wearer did not land on the Stories screen');
      peek(`(XR.stories = false, XR.ctrls[0].hover = { kind: "${grip}", i: -1 }, xrGrab(XR.ctrls[0], true))`);
      if (peek('!!XR.ctrls[0].grab')) out.push('the grip still moves things while anchored');
      peek('XR.ctrls[0].hover = null');
      end(); HOST.session = null; R.live.clear();
      begin(session()); await frames(4); // a new headset session (or a reload): the saved place comes back
      near(rigX(), x0 - 0.5, 'the saved place was not restored');
      HOST.anchor.again(); peek('XR.needRecenter = true'); await frames(4);
      near(rigX(), x0 + 1.5, 'Place again did not move everything in front of you');
      if (R.handles.size !== 1 || !HOST.anchor.held()) out.push('Place again did not replace the saved place');
      // Place again pressed again while the anchor is still being made: only the newest place counts
      R.slow = 40; HOST.anchor.again(); peek('XR.needRecenter = true'); await frames(1);
      R.head.x = H0.x + 3; HOST.anchor.again(); peek('XR.needRecenter = true'); await frames(2); await sleep(120); await frames(2);
      near(rigX(), x0 + 2.5, 'Place again during anchoring left the older place in charge');
      if (R.live.size !== 1 || R.handles.size !== 1) out.push(`Place again during anchoring left ${R.live.size} anchors and ${R.handles.size} saved places`);
      R.slow = 0;
      // the saved place is not in this room (or not found yet): hold things in front of you and keep it for next time
      const u = N.uuid; end(); HOST.session = null; R.live.clear();
      const missing = session(); missing.restorePersistentAnchor = () => Promise.reject(new Error('not here'));
      begin(missing); await frames(4);
      if (N.uuid !== u || !R.handles.has(u)) out.push('a saved place that was not found was forgotten');
      if (!HOST.anchor.held() || !/not found/.test(HOST.anchor.status())) out.push('a saved place that was not found is not reported');
      end(); HOST.session = null; R.live.clear();
      // restored, but the headset cannot find it in the room. (The wait before "not found" is the app's 8 s, N.wait, made
      // short for the test: 60 ms was shorter than the first frames of a story just started under --only, 2 s is not;
      // then frames until the wait has passed, up to 10 s, rather than one fixed sleep)
      N.wait = 2000; R.head.x = H0.x; R.hidden = true; begin(session()); await frames(2);
      if (!/Finding/.test(HOST.anchor.status())) out.push(`no word while the saved place is being looked for (${HOST.anchor.status()})`);
      for (const t0 = performance.now(); performance.now() - t0 < 10000 && !/not found/.test(HOST.anchor.status());) await frames(1);
      N.wait = 60;
      if (!HOST.anchor.held() || !/not found/.test(HOST.anchor.status())) out.push('a saved place never found is not reported');
      R.hidden = false; await frames(2);
      near(rigX(), x0 + 2.5, 'the saved place found late was not taken');
      if (!/Anchored in the room/.test(HOST.anchor.status())) out.push('the status did not recover once the saved place was found');
      HOST.anchor.set(false); await frames(1);
      if (R.handles.size || HOST.anchor.held()) out.push('switching Anchor off did not forget the place');
      peek(`(XR.stories = false, XR.ctrls[0].hover = { kind: "${grip}", i: -1 }, xrGrab(XR.ctrls[0], true))`);
      if (!peek('!!XR.ctrls[0].grab')) out.push('the grip does not move things after Anchor is off');
      peek('(XR.ctrls[0].grab = null, XR.ctrls[0].hover = null)');
      end(); HOST.session = null;
      // a headset without anchors: the place still holds until the headset view ends
      const f = window.__frame; window.__frame = { getViewerPose: f.getViewerPose };
      HOST.anchor.set(true); begin(session()); await frames(3);
      const xa = rigX();
      R.head.x = H0.x - 1; peek('xrFreshStart()'); await frames(2);
      near(rigX(), xa, 'without anchors the place moved when the headset was taken off');
      if (!HOST.anchor.held() || !/no room anchors/.test(HOST.anchor.status())) out.push('without anchors the place is not held');
    } finally {
      end(); HOST.session = null; xr.getReferenceSpace = getRef;
      // put back the saved setting and place as they were before the test
      HOST.anchor.set(false); Object.assign(N, keep);
      try {
        localStorage.setItem('xrAnchor', keep.on ? '1' : '0');
        localStorage.setItem('xrPlace', JSON.stringify({ uuid: keep.uuid, old: keep.old, off: keep.off, pp: keep.pp, pr: keep.pr }));
      } catch (e) { /* storage blocked */ }
      delete window.__frame; delete window.__s;
    }
    return out;
  });
  if (bad.length) errors.push(...bad.map(b => `${key}: ${b}`));
  await page.evaluate(() => HOST.openPicker());
}); });
