  // the Add pane as a grid with pictures (tools/studio/SPEC.md, "Pictures in the Add pane"): no relay here, so every
  // picture is made for this page only (PV.mem); the relay's side is relay/test.mjs's and collab.mjs --studio's
  await step('studio: the Add pane as a grid with pictures: a card per model (a plain tile with its kind where it has none), sounds a list; Convert to GLB makes one, shown on the page and the headset\'s canvas; Make pictures with no relay makes the rest for this page, and stops; previews/ never a texture', async () => {
    const bad = [];
    await ss(`(pvClear(), select(''), setEdit(true), X.tab = 'add', X.orig = true, renderPanes(), 0)`);
    // (the models' cards only: the prefabs' shelf, the test scene's Door, is the block 'studio prefabs')
    const cards = () => stp.evaluate(() => [...document.querySelectorAll('#pane-add .stu-grid .stu-card[data-id^="add:"]')].map(b => ({ id: b.dataset.id, img: !!b.querySelector('.pic img'), tile: (b.querySelector('.pic b') || {}).textContent || '', text: b.textContent.replace(/\s+/g, ' ').trim() })));
    let c = await cards();
    if (c.map(x => x.id).join() !== 'add:box.glb,add:figure.fbx,add:originals/crate.obj' || c.some(x => x.img) || c.map(x => x.tile).join() !== 'GLB,FBX,OBJ') bad.push('the grid without pictures (plain tiles with their kinds): ' + JSON.stringify(c));
    if (!/^GLBbox\.glb ?0\.5 m · 12 triangles$/.test(c[0] && c[0].text) || !/^FBXfigure\.fbx.*1\.7 m · 12 triangles$/.test(c[1] && c[1].text)) bad.push('the cards\' words (name, size, triangles): ' + JSON.stringify(c.map(x => x.text)));
    const page = await stp.evaluate(() => ({ sounds: document.querySelectorAll('#pane-add .stu-list li[data-act="adds"]').length, make: (document.querySelector('#pane-add [data-act="pics"]') || {}).textContent || '', cols: getComputedStyle(document.querySelector('#pane-add .stu-grid')).gridTemplateColumns.split(' ').length }));
    if (page.sounds !== 2 || page.make !== 'Make pictures (3)' || page.cols < 3 || page.cols > 5) bad.push('the pane: sounds a list, Make pictures, 3 to 5 cards a row: ' + JSON.stringify(page));
    // Convert to GLB (no relay: downloaded) makes the GLB's picture, kept for this page on the card of the model it was
    // made from; its record says its size and triangles
    const dl = stp.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await ss(`(convertFile('figure.fbx'), 0)`);
    await dl;
    if (!await until(`!CV.busy && (PV.mem.get('figure.fbx') || {}).state === 'ready'`, 60000)) bad.push('Convert to GLB made no picture: ' + JSON.stringify(await ss('[CV.note, pvState()]')));
    const rec = await ss(`[STUDIO.lastGLB.picture, STUDIO.lastGLB.record.size, STUDIO.lastGLB.record.n, CONV.glbRecord({ asset: { extras: { studio: STUDIO.lastGLB.record } } }).size]`);
    if (rec[0] !== true || JSON.stringify(rec[1]) !== '[0.4,1.7,0.3]' || rec[2] !== 12 || JSON.stringify(rec[3]) !== '[0.4,1.7,0.3]') bad.push('the GLB\'s picture and its record\'s size and triangles: ' + JSON.stringify(rec));
    // the picture: 256 x 256, the figure (bright) in the middle, the dark background at the corners
    const look = `(k => { const e = (PV.mem.get(k) || {}).img; if (!e) return null; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.drawImage(e, 0, 0);
      const mean = (x0, y0, w, h) => { const d = x.getImageData(x0, y0, w, h).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1] + d[i + 2]) / 3; return s / (d.length / 4); };
      return { w: e.naturalWidth, h: e.naturalHeight, mid: Math.round(mean(118, 98, 20, 60)), corner: Math.round(mean(0, 0, 24, 24)) }; })`;
    const fig = await ss(look + `('figure.fbx')`);
    if (!fig || fig.w !== 256 || fig.h !== 256 || !(fig.mid > fig.corner + 60) || fig.corner > 40) bad.push('the figure\'s picture (256 px, the model in the middle, dark corners): ' + JSON.stringify(fig));
    await ss('(renderPanes(), 0)');
    c = await cards();
    if (c.map(x => +x.img).join() !== '0,1,0' || c[1].tile) bad.push('the figure\'s card shows its picture (the others plain tiles): ' + JSON.stringify(c));
    const make1 = await stp.evaluate(() => (document.querySelector('#pane-add [data-act="pics"]') || {}).textContent || '');
    if (make1 !== 'Make pictures (2)') bad.push('Make pictures counts the two without one: ' + make1);
    // Make pictures (no relay: for this page only): the box (loaded from the scene, it is placed) and the crate (fetched and
    // loaded as the converter loads it, freed after)
    await stp.click('#pane-add [data-act="pics"]');
    if (!await until(`!PV.make && (PV.mem.get('box.glb') || {}).state === 'ready' && (PV.mem.get('originals/crate.obj') || {}).state === 'ready'`, 60000)) bad.push('Make pictures did not make both: ' + JSON.stringify(await ss('pvState()')));
    const after = await ss(`(renderPanes(), [PV.note, !!document.querySelector('#pane-add [data-act="pics"]'), pvMissing().length, PV.info.get('originals/crate.obj')])`);
    if (after[0] !== '2 of 2 pictures made, for this page only.' || after[1] || after[2] || JSON.stringify(after[3]) !== '{"size":[0.8,0.8,0.8],"n":12}') bad.push('after Make pictures (its note, no button, none missing, what it learnt of the crate): ' + JSON.stringify(after));
    c = await cards();
    const box = await ss(look + `('box.glb')`);
    if (c.some(x => !x.img) || !box || !(box.mid > box.corner + 60)) bad.push('every card with its picture, the box\'s a box: ' + JSON.stringify({ c, box }));
    if (!/crate\.obj0\.8 m · 12 triangles/.test(c[2] && c[2].text)) bad.push('the crate\'s size learnt by making its picture: ' + JSON.stringify(c[2]));
    // the headset's canvas: the same cards, three a row, their pictures drawn (bright where the model is); without a
    // picture a plain tile (dark), and no Make pictures (a page's)
    const xr = `(() => { XR.on = true; X.tab = 'add'; X.scroll = {}; const P = XR.main; P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); XR.on = false;
      const r = P.regions.find(q => q.id === 'add:box.glb'), f = P.regions.find(q => q.id === 'add:figure.fbx'), ph = r ? r.w - 16 : 0;
      const mean = (x0, y0, w, h) => { const d = P.ctx.getImageData(x0, y0, w, h).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1] + d[i + 2]) / 3; return s / (d.length / 4); };
      return { ids: P.regions.map(q => q.id).filter(i => /^(add|adds|pics)/.test(i)), row: r && f ? [f.y === r.y, f.x - r.x] : null, w: r ? r.w : 0, mid: r ? Math.round(mean(r.x + 8 + ph * 0.3, r.y + 8 + ph * 0.3, ph * 0.4, ph * 0.4)) : -1 }; })()`;
    const x1 = await ss(xr);
    await ss(`(pvClear(), 0)`);
    const x2 = await ss(xr);
    if (!x1.ids.includes('add:box.glb') || !x1.ids.includes('add:figure.fbx') || x1.ids.includes('pics') || !x1.row || !x1.row[0] || x1.w < 250 || x1.w > 330 || !(x1.mid > x2.mid + 40))
      bad.push('the headset\'s cards (three a row, the picture drawn, a plain tile without): ' + JSON.stringify({ x1, x2 }));
    // Stop: Make pictures stops after the model it is making
    await ss(`(renderPanes(), PV_ACT.pics(), PV_ACT.picstop(), 0)`);
    if (!await until(`!PV.make`, 60000) || !/^Stopped: [01] of 3 pictures made/.test(await ss('PV.note'))) bad.push('Stop: ' + JSON.stringify(await ss('pvState()')));
    // a picture made for an opening of the scene that is over (another scene opened meanwhile, or this one again) is kept
    // nowhere: a model of the same path in the scene open now must never show it
    const stale = await ss(`(async () => { const c = document.createElement('canvas'); c.width = c.height = 8; const r = await pvKeep('stale.glb', c, { size: [1, 1, 1], n: 2 }, STU.gen - 1); return [r, PV.mem.has('stale.glb'), PV.info.has('stale.glb')]; })()`);
    if (JSON.stringify(stale) !== '["",false,false]') bad.push('a picture for a scene opened since kept: ' + JSON.stringify(stale));
    // previews/ in a listing: its pictures said apart (kind preview, also from an older relay's image), never a file the
    // scene's lists or texture ladder see; anything else in previews/ neither
    const pv = await ss(`(() => { const keep = STU.files.slice();
      setFiles(keep.concat({ path: 'previews/box.glb.jpg', bytes: 900, at: 3, kind: 'preview' }, { path: 'previews/x.glb.jpg', bytes: 9, at: 3, kind: 'image' }, { path: 'previews/odd.png', bytes: 20, at: 3, kind: 'image' }));
      const out = { files: STU.files.filter(f => f.path.startsWith('previews/')).length, pics: scenePictures().filter(p => p.startsWith('previews/')).length, listed: [...PV.files.keys()].join(), lists: JSON.stringify(sceneLists()).includes('previews/'), has: pvHas('box.glb') };
      setFiles(keep); out.after = PV.files.size; out.fits = [pvFits(pvPath('models/eva.glb')), pvFits(pvPath('a/b/c/d/eva.glb')), pvFits(pvPath('x'.repeat(190) + '.glb'))].join(); return out; })()`);
    if (JSON.stringify(pv) !== '{"files":0,"pics":0,"listed":"previews/box.glb.jpg,previews/x.glb.jpg","lists":false,"has":true,"after":0,"fits":"true,false,false"}') bad.push('previews/ in a listing: ' + JSON.stringify(pv));
    await ss(`(pvClear(), X.orig = false, X.tab = 'scene', renderPanes(), 0)`);
    while (await ss('UNDO.length')) await ss('undo()');
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: the Items pane as cards (v122): a picture or a tile per item (the box\'s picture, the figure\'s plain tile, shapes, an empty, a sound and a cube drawn), a group\'s heading with its members under it, a cut-out\'s tag selecting it, a press selecting and the selected card lit, the lock and moves marks (what moves it in words); a cube selected, Shows and Hides changing its lists (one Undo step each); a pick mode adding by a press, a cut-out\'s tag marked green; the headset\'s canvas (three a row, paging, a picture and a tile drawn, the selected card\'s border, a cut-out\'s tag the card\'s width with its toggles under it and green when picked, a toggle and a card pressed by a pretend ray)', async () => {
    const bad = [];
    // put in for it: a group of a ball (it moves) and an empty, a cut-out on the box, three shapes (one locked, hiding things)
    if (!await until(`!!STU.items.get('box001').model && !!STU.items.get('fig001').model`, 60000)) bad.push('the box and the figure did not load');
    const lists0 = await ss(`JSON.stringify([STU.items.get('cube01').rec.show, STU.items.get('cube01').rec.hide])`), u0 = await ss('UNDO.length');
    await ss(`(pvClear(), setEdit(true), select(''),
      putItem('icx001', 'x', norm('x', { name: 'Notch', on: 'box001', p: [0, 0.2, 0], size: [0.2, 0.2, 0.2] })),
      putItem('icb001', 'p', norm('p', { name: 'Ball', shape: 'sphere', p: [1.5, 0.25, -1], size: [0.5, 0.5, 0.5], colour: '#46d9ff', motion: { kind: 'spin' } })),
      putItem('ice001', 'e', norm('e', { name: 'Point', p: [1.5, 1.2, -1] })),
      putItem('icg001', 'g', norm('g', { name: 'Pair', items: ['icb001', 'ice001'] })),
      putItem('icw001', 'p', norm('p', { name: 'Screen', shape: 'cube', p: [2.5, 0.25, -1], size: [0.5, 0.5, 0.5], colour: '#ffb43b', look: 'hide', locked: true })),
      putItem('icp001', 'p', norm('p', { name: 'Post', shape: 'cylinder', p: [3, 0.5, -1], size: [0.5, 1, 0.5], colour: '#3ee08f' })),
      putItem('icn001', 'p', norm('p', { name: 'Sign', shape: 'plane', p: [3.5, 0.5, -1], size: [1, 1, 0.01], colour: '#ff5ad9' })), 0)`);
    // the box's picture, made as Make pictures makes it (no relay: for this page); the figure has none
    await ss(`pvMakeOne('box.glb', STU.gen)`);
    if (!await until(`(PV.mem.get('box.glb') || {}).state === 'ready'`, 60000)) bad.push('the box\'s picture was not made: ' + JSON.stringify(await ss('pvState()')));
    const fext = await ss(`extOf(STU.items.get('fig001').rec.file).toUpperCase()`);
    const pane = () => stp.evaluate(() => ({
      order: [...document.querySelectorAll('#pane-items .stu-gh, #pane-items .stu-ic .cm, #pane-items .stu-ic .tag')].map(e => (e.classList.contains('stu-gh') ? 'h:' : e.classList.contains('tag') ? 't:' : '') + e.dataset.v),
      head: [...document.querySelectorAll('#pane-items .stu-gh')].map(h => [h.dataset.v, h.textContent.replace(/\s+/g, ' ').trim(), h.classList.contains('sel')]),
      cards: Object.fromEntries([...document.querySelectorAll('#pane-items .stu-ic')].map(c => { const im = c.querySelector('.pic img'); return [c.dataset.card, {
        pic: im ? im.dataset.tile || (/^blob:/.test(im.src) ? 'picture' : 'other') : 'tile:' + ((c.querySelector('.pic b') || {}).textContent || ''), sel: c.classList.contains('sel'), pk: (/\bpk-(\w+)/.exec(c.className) || [])[1] || '',
        marks: [...c.querySelectorAll('.mk')].map(m => m.textContent).join(','), name: c.querySelector('.nm').textContent, lines: [...c.querySelectorAll('.cm small')].map(x => x.textContent),
        tags: [...c.querySelectorAll('.tag')].map(t => t.dataset.v + '=' + t.textContent + (t.getAttribute('aria-pressed') === 'true' ? '+' : '') + (m => (m ? '/' + m[1] : ''))(/\bpk-(\w+)/.exec(t.className))), ticks: [...c.querySelectorAll('.tk')].map(t => t.dataset.v + (t.getAttribute('aria-pressed') === 'true' ? '+' : '-')).join() }]; })),
      sub: (document.querySelector('#pane-items .stu-k') || {}).textContent || '', cols: getComputedStyle(document.querySelector('#pane-items .stu-grid')).gridTemplateColumns.split(' ').length }));
    await ss(`(X.tab = 'items', renderPanes(), 0)`);
    let P = await pane();
    // the order: the group's heading, its members, then what is in no group by kind (objects, shapes, cubes, sounds); the
    // box's cut-out a tag on its card, after its face
    const o = P.order, objs = o.slice(3, 6);
    if (o.slice(0, 3).join() !== 'h:icg001,icb001,ice001' || objs.filter(v => v === 'fig001' || v === 'box001').length !== 2 || o[o.indexOf('box001') + 1] !== 't:icx001' || o.slice(6).join() !== 'icw001,icp001,icn001,cube01,snd001')
      bad.push('the Items pane\'s order: ' + o.join(' '));
    if (JSON.stringify(P.head) !== '[["icg001","▣ Pair2 items",false]]' || !/^\d+ objects · 1 cubes · 1 sounds · 1 cut-outs · 4 shapes · 1 empties · 1 groups/i.test(P.sub) || P.cols < 3 || P.cols > 5) bad.push('the group\'s heading, the counts, 3 to 5 cards a row: ' + JSON.stringify([P.head, P.sub, P.cols]));
    const want = { box001: ['picture', '0.5 m · 12 triangles'], fig001: ['tile:' + fext, '1.7 m · 12 triangles'], icb001: ['sphere', 'Sphere'], ice001: ['empty', 'Empty'], icw001: ['cube', 'Cube · hides things'], icp001: ['cylinder', 'Cylinder'], icn001: ['plane', 'Plane'], cube01: ['trigger', 'Cube · shows 2, hides 1'], snd001: ['sound', 'Sound · 80 %'] };
    for (const [id, [pic, line]] of Object.entries(want)) { const c = P.cards[id]; if (!c || c.pic !== pic || c.lines[0] !== line) bad.push(`${id}'s card (its picture or tile, its line): ` + JSON.stringify(c)); }
    const C = P.cards;
    if (!C.box001 || C.box001.tags.join() !== 'icx001=✂ Notch' || C.icb001.marks !== 'moves' || !/\bspins\b/.test(C.icb001.lines[1] || '') || C.icw001.marks !== '🔒' || C.box001.marks || C.box001.ticks || Object.values(C).some(c => c.sel || c.pk)) bad.push('the tag, the marks (what moves it said in words), nothing selected nor any Shows and Hides: ' + JSON.stringify(C));
    // the tiles really drawn: the ball's middle in its colour, the speaker's cone in the sound's, the trigger cube see-through
    const tiles = await ss(`(() => { const px = (t, x, y) => [...tileFor(t).getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3); const s = STU.items.get('snd001'); return { ball: px({ k: 'sphere', col: '#46d9ff' }, 128, 132), cone: px({ k: 'sound', col: s.look.col }, 120, 130), col: new THREE.Color(s.look.col).toArray().map(v => Math.round(v * 255)), cube: px({ k: 'trigger', col: '#ff5a4b' }, 128, 60), url: /^data:image\\/png/.test(tileUrl({ k: 'empty', col: '#ffffff' })) }; })()`);
    if (!(tiles.ball[1] > 150 && tiles.ball[2] > 180 && tiles.ball[0] < 140) || Math.max(...tiles.cone.map((v, k) => Math.abs(v - Math.min(255, tiles.col[k] * 0.85 + 38)))) > 40 || !tiles.url) bad.push('the tiles drawn: ' + JSON.stringify(tiles));
    // a press on a card selects it (its card under Item); back under Items its card lit; the cut-out's tag selects the
    // cut-out, the group's heading the group
    await stp.click('#pane-items .stu-ic[data-card="icw001"] .cm');
    const s1 = await ss('[STU.sel, X.tab]');
    await ss(`(X.tab = 'items', renderPanes(), 0)`);
    P = await pane();
    if (s1.join() !== 'icw001,item' || !P.cards.icw001.sel || Object.entries(P.cards).some(([k, c]) => k !== 'icw001' && c.sel)) bad.push('a press on the screen\'s card (selected, its card shown; lit under Items): ' + JSON.stringify([s1, P.cards.icw001]));
    await stp.click('#pane-items .stu-ic[data-card="box001"] .tag[data-v="icx001"]');
    const s2 = await ss('STU.sel');
    await ss(`(X.tab = 'items', renderPanes(), 0)`);
    P = await pane();
    await stp.click('#pane-items .stu-gh[data-v="icg001"]');
    const s3 = await ss('STU.sel');
    await ss(`(X.tab = 'items', renderPanes(), 0)`);
    const P3 = await pane();
    if (s2 !== 'icx001' || P.cards.box001.tags[0] !== 'icx001=✂ Notch+' || P.cards.box001.sel || s3 !== 'icg001' || !P3.head[0][2]) bad.push('the tag selects the cut-out, the heading the group: ' + JSON.stringify([s2, P.cards.box001, s3, P3.head]));
    // a cube selected: Shows and Hides under every card but its own (the cut-out's tag too); each press one Undo step
    await ss(`(select('cube01'), X.tab = 'items', renderPanes(), 0)`);
    P = await pane();
    const tk = P.cards;
    if (tk.fig001.ticks !== 'show:fig001+,hide:fig001-' || tk.box001.ticks !== 'show:icx001-,hide:icx001-,show:box001-,hide:box001+' || tk.icb001.ticks !== 'show:icb001-,hide:icb001-' || tk.cube01.ticks || !tk.cube01.sel) bad.push('Shows and Hides with the cube selected: ' + JSON.stringify(tk));
    const u1 = await ss('UNDO.length'), L = () => ss(`JSON.stringify([STU.items.get('cube01').rec.show, STU.items.get('cube01').rec.hide])`);
    await stp.click('#pane-items button[data-act="tick"][data-v="show:icb001"]');
    const l1 = await L();
    await stp.click('#pane-items button[data-act="tick"][data-v="hide:icb001"]');
    const l2 = await L();
    await stp.click('#pane-items button[data-act="tick"][data-v="show:icx001"]');
    const l3 = await L(), u2 = await ss('UNDO.length'), on = await stp.evaluate(() => document.querySelector('#pane-items button[data-act="tick"][data-v="hide:icb001"]').getAttribute('aria-pressed'));
    if (l1 !== '[["fig001","snd001","icb001"],["box001"]]' || l2 !== '[["fig001","snd001"],["box001","icb001"]]' || l3 !== '[["fig001","snd001","icx001"],["box001","icb001"]]' || u2 - u1 !== 3 || on !== 'true') bad.push('Shows and Hides pressed (one Undo step each): ' + JSON.stringify([l1, l2, l3, u2 - u1, on]));
    await ss('(undo(), undo(), undo(), 0)');
    if (await L() !== lists0) bad.push('Undo did not take them back: ' + await L());
    // a pick mode (Pick what it shows): a press on a card puts it on the list, marked (green, a tick)
    await ss(`(select('cube01'), itemAct('pickFor', 'show'), X.tab = 'items', renderPanes(), 0)`);
    await stp.click('#pane-items .stu-ic[data-card="icp001"] .cm');
    const l4 = await L(), sel4 = await ss('[STU.sel, !!STU.pick]');
    await ss(`(X.tab = 'items', renderPanes(), 0)`);
    P = await pane();
    if (l4 !== '[["fig001","snd001","icp001"],["box001"]]' || sel4.join() !== 'cube01,true' || P.cards.icp001.pk !== 'show' || !/^✓ Post$/.test(P.cards.icp001.name) || P.cards.box001.pk !== 'hide') bad.push('picking by a press: ' + JSON.stringify([l4, sel4, P.cards.icp001, P.cards.box001.pk]));
    // the cut-out's tag likewise: on the list, marked green as a card is (its object's card stays red: it hides the box)
    await stp.click('#pane-items .stu-ic[data-card="box001"] .tag[data-v="icx001"]');
    const l5 = await L();
    await ss(`(X.tab = 'items', renderPanes(), 0)`);
    P = await pane();
    if (l5 !== '[["fig001","snd001","icp001","icx001"],["box001"]]' || P.cards.box001.tags[0] !== 'icx001=✓ ✂ Notch+/show' || P.cards.box001.pk !== 'hide') bad.push('picking the cut-out\'s tag by a press (on the list, green): ' + JSON.stringify([l5, P.cards.box001]));
    await ss(`(STU.pick = null, undo(), undo(), 0)`);
    // the headset's canvas: three a row (the shapes), paged (Up and More), the box's picture and the ball's tile drawn (bright)
    // where the figure's plain tile is dark, the selected card's border in the accent colour, a toggle and a card pressed by
    // a pretend ray (the controller's hover on the panel: xrPress and xrRelease)
    const xr = await ss(`(() => {
      const out = {}, P = XR.main, draw = () => { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); };
      const reg = id => P.regions.find(q => q.id === id), find = id => { for (let off = 0; off < 6000; off += 120) { X.scroll.items = off; draw(); if (reg(id)) return reg(id); } return null; };
      const mean = (x0, y0, w, h) => { const d = P.ctx.getImageData(Math.round(x0), Math.round(y0), Math.round(w), Math.round(h)).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1] + d[i + 2]) / 3; return Math.round(s / (d.length / 4)); };
      const picMean = r => mean(r.x + 8 + (r.w - 16) * 0.3, r.y + 8 + (r.w - 16) * 0.3, (r.w - 16) * 0.4, (r.w - 16) * 0.4);
      XR.on = true; select('box001'); X.tab = 'items'; X.scroll = {}; draw();
      out.more = !!reg('scroll:down'); out.first = !!reg('sel:snd001');
      const a = find('sel:icw001'), b = reg('sel:icp001'), c = reg('sel:icn001');
      out.row = a && b && c ? [a.y === b.y && b.y === c.y, b.x - a.x, c.x - b.x, a.w] : null;
      const bx = find('sel:box001'); out.box = bx ? picMean(bx) : -1;
      const pix = bx ? [...P.ctx.getImageData(bx.x + 2, bx.y + 120, 1, 1).data].slice(0, 3) : null; out.border = pix;
      const fg = find('sel:fig001'); out.fig = fg ? picMean(fg) : -1;
      const fpix = fg ? [...P.ctx.getImageData(fg.x + 2, fg.y + 120, 1, 1).data].slice(0, 3) : null; out.border2 = fpix;
      const bl = find('sel:icb001'); out.ball = bl ? picMean(bl) : -1;
      X.scroll = {}; draw(); const d0 = reg('scroll:down'); if (d0) d0.fn(); out.paged = X.scroll.items > 0;
      // the cube selected: its toggles, one pressed by the ray
      select('cube01'); X.tab = 'items'; X.scroll = {};
      const t = find('tick:show:icb001'), ctl = XR.ctrls[0], u = UNDO.length;
      if (t) { ctl.hover = { kind: 'panel', P, x: t.x + t.w / 2, y: t.y + t.h / 2, point: new THREE.Vector3() }; xrPress(ctl); xrRelease(ctl); }
      out.tick = [!!t, STU.items.get('cube01').rec.show.includes('icb001'), UNDO.length - u];
      if (UNDO.length > u) undo();
      const tg = find('tick:hide:icx001'); out.tagTick = !!tg;
      // the cut-out's tag the card's whole width, its Shows and Hides on a row under it
      const tr = reg('sel:icx001'), ts = reg('tick:show:icx001');
      out.tagRow = tr && ts && tg && out.row ? [tr.w === out.row[3] - 16, ts.y >= tr.y + tr.h, ts.y === tg.y, ts.x === tr.x, Math.abs(tg.x + tg.w - (tr.x + tr.w)) <= 1] : null;
      // picking for the cube: the tag on its Shows list, its edge green
      const u3 = UNDO.length; itemAct('pickFor', 'show'); act('link', 'icx001'); X.tab = 'items'; X.scroll = {};
      const tp = find('sel:icx001'); out.tagPk = tp ? [...P.ctx.getImageData(tp.x, tp.y + Math.round(tp.h / 2), 1, 1).data].slice(0, 3) : null;
      STU.pick = null; while (UNDO.length > u3) undo(); X.scroll = {};
      // a card's face pressed by the ray: selected
      const f = find('sel:icn001');
      if (f) { ctl.hover = { kind: 'panel', P, x: f.x + f.w / 2, y: f.y + 40, point: new THREE.Vector3() }; xrPress(ctl); xrRelease(ctl); }
      out.press = STU.sel;
      ctl.hover = null; ctl.press = null; XR.on = false; X.scroll = {}; select(''); X.tab = 'scene';
      return out;
    })()`);
    const lit = p => p && p[2] > 200 && p[1] > 150 && p[0] < 140;
    const green = p => p && p[1] > 180 && p[0] < 120 && p[2] < 190;
    if (!xr.more || xr.first || !xr.row || !xr.row[0] || xr.row[1] !== xr.row[2] || xr.row[1] < xr.row[3] || !(xr.box > xr.fig + 40) || !(xr.ball > xr.fig + 40) || !lit(xr.border) || lit(xr.border2) || !xr.paged || xr.tick.join() !== 'true,true,1' || !xr.tagTick
      || !xr.tagRow || xr.tagRow.some(v => !v) || !green(xr.tagPk) || xr.press !== 'icn001')
      bad.push('the headset\'s Items cards: ' + JSON.stringify(xr));
    // as it was: the items put in taken out, no picture kept, no Undo step left
    await ss(`(['icg001', 'icx001', 'icb001', 'ice001', 'icw001', 'icp001', 'icn001'].forEach(removeItem), pvClear(), select(''), X.tab = 'scene', renderPanes(), 0)`);
    while (await ss('UNDO.length') > u0) await ss('undo()');
    if (await L() !== lists0) bad.push('the cube\'s lists not as they were: ' + await L());
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: the Upload pane with no relay: the test originals dropped, the plan (rows, grouping, names), converting offered as downloads', async () => {
    const bad = [];
    await ss(`(X.tab = 'upload', renderPanes(), 0)`);
    const pane0 = await stp.evaluate(() => document.querySelector('#pane-upload').textContent.replace(/\s+/g, ' '));
    if (!/No relay that takes uploads/.test(pane0) || !/node relay\/server\.mjs --lan --scenes <folder>/.test(pane0) || !/Drop files or folders here/.test(pane0) || !/TexturesCompressed \(KTX2\), up to 8k ?Compressed \(KTX2\), up to 4k ?JPEG\/PNG, up to 4k ?JPEG\/PNG, up to 2k ?JPEG\/PNG: textures as pictures, .* at most 2,048 px/.test(pane0)) bad.push('the Upload pane without a relay: ' + pane0.slice(0, 600));
    // a drop of files onto the pane (the event, flat: as files are dropped from a desktop)
    await stp.evaluate(async () => {
      const get = async (p, name) => new File([await (await fetch('tools/studio/test/scenes/test/' + p)).arrayBuffer()], name || p.split('/').pop());
      const dt = new DataTransfer();
      for (const f of [await get('figure.fbx'), await get('figure.png'), await get('tone.wav'), new File(['hello'], 'notes.txt')]) dt.items.add(f);
      document.querySelector('#pane-upload .stu-drop').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
    });
    if (!await until(`!UP.planning && UP.rows.length === 3 && UP.rows.every(r => r.how !== 'measuring')`, 20000)) bad.push('a drop of four files did not make a plan of three rows: ' + JSON.stringify(await ss('STUDIO.state().upload')).slice(0, 400));
    // the test scene's originals as folders (their paths kept): models with what they name, sounds, the rest kept
    await ss(`(async () => {
      const get = async p => new File([await (await fetch('tools/studio/test/scenes/test/' + p)).arrayBuffer()], p.split('/').pop());
      upTake([{ path: 'drop/figure.fbx', file: await get('figure.fbx') }, { path: 'drop/tex/figure.png', file: await get('figure.png') }, { path: 'drop/crate/crate.obj', file: await get('originals/crate.obj') },
        { path: 'drop/crate/crate.mtl', file: await get('originals/crate.mtl') }, { path: 'drop/crate/crate.png', file: await get('originals/crate.png') }, { path: 'drop/tone.wav', file: await get('tone.wav') },
        { path: 'drop/long.wav', file: await get('sounds/long.wav') }, { path: 'drop/notes.txt', file: new File(['hello'], 'notes.txt') }, { path: 'drop/.DS_Store', file: new File(['x'], '.DS_Store') }]);
      return 0; })()`);
    if (!await until(`!UP.planning && UP.rows.length === 5 && UP.rows.every(r => r.how !== 'measuring')`, 20000)) bad.push('the folders made no plan: ' + JSON.stringify(await ss('STUDIO.state().upload')).slice(0, 400));
    const up = await ss('STUDIO.state().upload'), rows = up.rows.map(r => [r.kind, r.src.join('+'), r.out.join('+')]);
    const want = [
      ['model', 'drop/figure.fbx+drop/tex/figure.png', 'models/figure.glb+originals/drop/figure.fbx+originals/drop/tex/figure.png'],
      ['model', 'drop/crate/crate.obj+drop/crate/crate.mtl+drop/crate/crate.png', 'models/crate.glb+originals/drop/crate/crate.obj+originals/drop/crate/crate.mtl+originals/drop/crate/crate.png'],
      ['sound', 'drop/tone.wav', 'sounds/tone.wav+originals/drop/tone.wav'],
      ['sound', 'drop/long.wav', 'sounds/long.wav+originals/drop/long.wav'],
      ['keep', 'drop/notes.txt', 'originals/drop/notes.txt'],
    ];
    if (JSON.stringify(rows) !== JSON.stringify(want) || up.left.join() !== '.DS_Store') bad.push('the plan: ' + JSON.stringify({ rows, left: up.left }));
    if (!/figure_spec\.png/.test(up.rows[0].notes.join())) bad.push('the figure\'s row does not say what it names and was not dropped: ' + JSON.stringify(up.rows[0].notes));
    await ss('(renderPanes(), 0)');   // (the pane as it is now: a slow machine draws it a moment later)
    const plan = await stp.evaluate(() => document.querySelector('#pane-upload .stu-plan').textContent.replace(/\s+/g, ' '));
    if (!/A short sound \(0\.6 s\): sounds\/tone\.wav, mono, 16-bit, 22\.05 kHz/.test(plan) || !/A long sound \(25 s\): sounds\/long\.wav, mono WAV at 8 kHz/.test(plan) || !/Kept as it is/.test(plan) || !/textures JPEG\/PNG, at most 2,048 px/.test(plan)) bad.push('the plan\'s words: ' + plan.slice(0, 600));
    // numbered names against each other: the same name twice
    const twice = await ss(`(() => { const r = UP.rows.slice(0, 1).map(x => Object.assign({}, x, { src: x.src.slice(), out: [] })); const keep = UP.rows; UP.rows = keep.concat(r.map(x => Object.assign(x, { main: Object.assign({}, x.main, { path: 'other/figure.fbx' }), src: [Object.assign({}, x.main, { path: 'other/figure.fbx' })] }))); upNames(); const o = UP.rows[UP.rows.length - 1].out[0]; UP.rows = keep; upNames(); return o; })()`);
    if (twice !== 'models/figure 2.glb') bad.push('a second figure.fbx is not numbered: ' + twice);
    // Convert (no relay): each GLB and WAV offered as a download, nothing uploaded
    await stp.click('#pane-upload [data-act="up:run"]');
    if (!await until(`!UP.busy && UP.ran`, 90000)) bad.push('converting did not finish');
    const ran = await ss(`STUDIO.state().upload.rows.map(r => [r.kind, r.state, r.dl.join()])`);
    if (JSON.stringify(ran) !== JSON.stringify([['model', 'done', 'figure.glb'], ['model', 'done', 'crate.glb'], ['sound', 'done', 'tone.wav'], ['sound', 'done', 'long.wav'], ['keep', 'done', '']])) bad.push('converted: ' + JSON.stringify(ran));
    // (each model row with a picture of its GLB, as the Add pane's: e7e_pics.js)
    const rp = await ss(`(renderPanes(), [STUDIO.state().upload.rows.map(r => r.pic).join(), document.querySelectorAll('#pane-upload .stu-plan img.stu-pv.sm').length])`);
    if (rp[0] !== 'true,true,false,false,false' || rp[1] !== 2) bad.push('the model rows\' pictures of their GLBs: ' + JSON.stringify(rp));
    const out = await ss(`(async () => {
      renderPanes();
      const a = [...document.querySelectorAll('#pane-upload .stu-plan a[download]')].map(x => [x.getAttribute('download'), x.href]), get = async n => (await fetch(a.find(x => x[0] === n)[1])).arrayBuffer();
      const fig = CONV.glbJSON(await get('figure.glb')), wav = new DataView(await get('tone.wav')), lw = new DataView(await get('long.wav'));
      return { links: a.map(x => x[0]), from: fig && fig.asset.extras.studio.from, tone: [wav.getUint16(22, true), wav.getUint32(24, true), wav.getUint16(34, true)], long: [lw.getUint16(22, true), lw.getUint32(24, true), Math.round(lw.getUint32(40, true) / 2 / lw.getUint32(24, true))], note: UP.note };
    })()`);
    if (out.links.join() !== 'figure.glb,crate.glb,tone.wav,long.wav' || out.from !== 'originals/drop/figure.fbx' || out.tone.join() !== '1,22050,16' || out.long.join() !== '1,8000,25' || !/nothing was uploaded/.test(out.note)) bad.push('what was made: ' + JSON.stringify(out));
    await ss(`(upClear(), X.tab = 'scene', renderPanes(), 0)`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  // v128 (the owner, 9 November 2026, after v127's timeline: "please add timeline and play pause also for recorded items",
  // "keep it where it is in animation but move the locked toggle all the way to the top"): a recorded path's timeline, the
  // headset card's bar (for a clip and for a path), a synced voice following a held path, the Lock row at every card's top
  await step('studio v128: a recorded path\'s timeline (its rows and slider; Pause holding it over 0.7 s of scene clock, the slider moving it to the path\'s pose there, Play going on, −1 s and +1 s round a Loop, Back and forth twice its length, deselected on its clock again, shown through Pause), a model\'s clip and path held apart, a synced voice silent while held paused, the headset card\'s bar for both (a drag scrubs; its strip drawn on its own and sent to the texture), the Lock row first under every card\'s heading (page and headset) and still locking', async () => {
    const bad = [];
    const seek = (id, v) => stp.evaluate(([id, v]) => { const r = document.querySelector('#' + id); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
    await stp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await stp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model && !!STU.items.get('box001').action`, 120000)) { errors.push('studio v128: the test scene did not load'); return; }
    // (in the page: the path's keys (2 s, a loop); where an item is drawn at a scene clock T; where the path puts it at its
    // moment s; how far apart they are; how far it is drawn from where it is placed)
    await ss(`(window.__v8 = {
      K: [[0, 0, 0, 0, 0, 0, 0, 1], [1, 1, 0, 0, 0, 0, 0, 1], [2, 1, 1, 0, 0, 0.7071, 0, 0.7071]],
      at: (id, T) => { const sc = sceneClock; sceneClock = () => T; try { itemsStep(0, performance.now()); } finally { sceneClock = sc; } const H = STU.items.get(id).holder; return new THREE.Vector3().setFromMatrixPosition(H.matrixAutoUpdate ? new THREE.Matrix4().compose(H.position, H.quaternion, H.scale) : H.matrix); },
      want: (id, s) => { const r = STU.items.get(id).rec, d = new THREE.Vector3(), q = new THREE.Quaternion(); pathAt(normPath({ k: window.__v8.K }), s, d, q); return new THREE.Vector3(...r.p).add(d.applyQuaternion(new THREE.Quaternion(...(r.q || [0, 0, 0, 1])).normalize())); },
      far: (id, T, s) => +window.__v8.at(id, T).distanceTo(window.__v8.want(id, s)).toFixed(5),
      placed: id => +window.__v8.at(id, 0.37).distanceTo(new THREE.Vector3(...STU.items.get(id).rec.p)).toFixed(5),
    }, putItem('pth128', 'p', norm('p', { name: 'Runner', shape: 'cube', p: [2, 0.5, -1], q: [0, 0.3827, 0, 0.9239], size: [0.3, 0.3, 0.3], path: { k: window.__v8.K } })),
      putItem('vox128', 's', norm('s', { name: 'Vox', file: 'tone.wav', p: [2, 1.5, -1], sync: 'pth128', loop: false })),
      setEdit(true), select('pth128'), X.tab = 'item', renderPanes(), 0)`);
    await frames(2);
    // ---- its rows: Timeline, the buttons, the slider in tenths (2.0 s: 20 steps), under the Recorded path rows
    const rows = await ss(`(() => { const pane = document.querySelector('#pane-item'), s = document.querySelector('#stuRangePath'), t = pane.textContent;
      return [!!s && s.max, /Timeline: [\\d.]+ s of 2\\.0 s/.test(t), ['ap:play', 'ap:start', 'ap:step', 'ap:free'].every(a => !!pane.querySelector('[data-act="' + a + '"]')), t.indexOf('Timeline: ') > t.indexOf('Recorded path'), !document.querySelector('#stuRangeAnim')]; })()`);
    if (JSON.stringify(rows) !== '["20",true,true,true,true]') bad.push('the path\'s timeline rows: ' + JSON.stringify(rows));
    // (a short one, 1.3 s, as the owner's clip: its slider in tenths, 13 steps, and its label)
    await ss(`(setRec('pth128', { path: { k: [[0, 0, 0, 0, 0, 0, 0, 1], [1.3, 1, 0, 0, 0, 0, 0, 1]] } }), renderPanes(), 0)`);
    const short = await ss(`[document.querySelector('#stuRangePath').max, document.querySelector('#stuRangePath').step, /Timeline: [\\d.]+ s of 1\\.3 s/.test(document.querySelector('#pane-item').textContent)]`);
    await seek('stuRangePath', 7);
    const s7 = await ss(`[+ANIM.mineP.t.toFixed(3), document.querySelector('#stuRangePath').parentNode.querySelector('[data-range-out]').textContent]`);
    if (JSON.stringify(short) !== '["13","1",true]' || JSON.stringify(s7) !== '[0.7,"0.7 s"]') bad.push('a 1.3 s path\'s slider: ' + JSON.stringify({ short, s7 }));
    await ss(`(animFree('test', 'path'), setRec('pth128', { path: { k: window.__v8.K } }), renderPanes(), 0)`);
    // ---- Pause: held where it is, the same pose at two scene clocks 0.7 s apart
    await stp.click('#pane-item [data-act="ap:play"]');
    const ps = await ss(`(() => { const a = window.__v8.at('pth128', 3.1), b = window.__v8.at('pth128', 3.8); return [+a.distanceTo(b).toFixed(6), !!ANIM.mineP && !ANIM.mineP.p, ANIM.mine, document.querySelector('#pane-item [data-act="ap:play"]').textContent, STUDIO.pose('pth128').moving]; })()`);
    if (!(ps[0] < 1e-6) || !ps[1] || ps[2] !== null || ps[3] !== 'Play' || !ps[4]) bad.push('Pause did not hold the path: ' + JSON.stringify(ps));
    // ---- the slider at 1.5 s: the path's pose there (within 5 mm), at any scene clock
    await seek('stuRangePath', 15);
    const sk = await ss(`[ANIM.mineP && ANIM.mineP.t, ANIM.mineP && ANIM.mineP.p, window.__v8.far('pth128', 0.2, 1.5), window.__v8.far('pth128', 7.9, 1.5)]`);
    if (Math.abs(sk[0] - 1.5) > 1e-6 || sk[1] !== false || !(sk[2] <= 0.005) || !(sk[3] <= 0.005)) bad.push('the slider at 1.5 s: ' + JSON.stringify(sk));
    // ---- Play: on from there (its own time moving, drawn where it says)
    await stp.click('#pane-item [data-act="ap:play"]');
    await stp.waitForTimeout(350);
    const pl = await ss(`(() => { const it = STU.items.get('pth128'), P = it.rec.path, t0 = animTime(it, 'path'), p = window.__v8.at('pth128', 0.2), t1 = animTime(it, 'path');
      const d0 = p.distanceTo(window.__v8.want('pth128', pathTime(P, t0))), d1 = p.distanceTo(window.__v8.want('pth128', pathTime(P, t1)));
      return [!!ANIM.mineP && ANIM.mineP.p, +t0.toFixed(3), +Math.min(d0, d1).toFixed(4), Math.abs(t0 - 1.5) > 0.1]; })()`);
    if (!pl[0] || !(pl[2] <= 0.02) || !pl[3]) bad.push('Play did not go on from 1.5 s: ' + JSON.stringify(pl));
    // ---- −1 s and +1 s, paused at 1.5 s: +1 s is 0.5 s (round the loop), −1 s back to 1.5 s, again 0.5 s
    await stp.click('#pane-item [data-act="ap:play"]');
    await seek('stuRangePath', 15);
    const steps = [];
    for (const a of ['ap:on', 'ap:back', 'ap:back']) { await stp.click(`#pane-item [data-id="${a}"]`); steps.push(await ss(`[+ANIM.mineP.t.toFixed(3), ANIM.mineP.p]`)); }
    if (JSON.stringify(steps) !== '[[0.5,false],[1.5,false],[0.5,false]]') bad.push('−1 s and +1 s round the loop from 1.5 s: ' + JSON.stringify(steps));
    // ---- Back and forth: the hold let go (its play changed), the slider's range twice the length; at 3.0 s it is on its way
    // back, where the path is at 1.0 s
    await ss(`(setRec('pth128', { path: Object.assign({}, STU.items.get('pth128').rec.path, { play: 'bounce' }) }), 0)`);
    await frames(2);
    const bo = await ss(`(renderPanes(), [ANIM.mineP, document.querySelector('#stuRangePath').max, /Timeline: [\\d.]+ s of 4\\.0 s/.test(document.querySelector('#pane-item').textContent)])`);
    await seek('stuRangePath', 30);
    const b3 = await ss(`[ANIM.mineP && ANIM.mineP.t, window.__v8.far('pth128', 0.4, 1)]`);
    if (bo[0] !== null || bo[1] !== '40' || !bo[2] || Math.abs(b3[0] - 3) > 1e-6 || !(b3[1] <= 0.005)) bad.push('Back and forth: ' + JSON.stringify({ bo, b3 }));
    // ---- deselected: let go, on its clock again (back and forth: at 2.5 s where the path is at 1.5 s)
    await ss(`(select(''), 0)`);
    await frames(2);
    const fr = await ss(`[ANIM.mineP, window.__v8.far('pth128', 2.5, 1.5), window.__v8.far('pth128', 0.5, 0.5)]`);
    if (fr[0] !== null || !(fr[1] <= 0.005) || !(fr[2] <= 0.005)) bad.push('deselected, the path did not go back to its clock: ' + JSON.stringify(fr));
    // ---- through Pause: everything at its placed pose, but the path's hold shows (at 1.5 s); The scene's clock lets go, and
    // it rests again
    await ss(`(setRec('pth128', { path: { k: window.__v8.K } }), select('pth128'), pauseSet(true), renderPanes(), 0)`);
    await frames(2);
    const pz0 = await ss(`window.__v8.placed('pth128')`);
    await seek('stuRangePath', 15);
    const pz1 = await ss(`[MPAUSE.on, window.__v8.far('pth128', 0.9, 1.5), STUDIO.pose('pth128').moving]`);
    await ss(`(renderPanes(), 0)`);
    await stp.click('#pane-item [data-act="ap:free"]');
    const pz2 = await ss(`[ANIM.mineP, window.__v8.placed('pth128'), STUDIO.pose('pth128').moving]`);
    await ss(`(pauseSet(false), 0)`);
    if (!(pz0 < 1e-6) || !pz1[0] || !(pz1[1] <= 0.005) || !pz1[2] || pz2[0] !== null || !(pz2[1] < 1e-6) || pz2[2]) bad.push('through Pause: ' + JSON.stringify({ pz0, pz1, pz2 }));
    // ---- a synced voice: silent while its path is held paused, from the held moment while it plays held (a pass of the
    // hold's own), on the path's clock again once let go
    await ss(`(renderPanes(), 0)`);
    await seek('stuRangePath', 5);
    const vz = await ss(`(() => { const v = STU.items.get('vox128'), o = []; o.push(!!syncOf(v), syncAt(v, performance.now(), 10));
      ANIM_ACT['ap:play'](); const s = syncAt(v, performance.now(), 10), t = animTime(STU.items.get('pth128'), 'path'); o.push(s && typeof s.pass, !!s && Math.abs(s.e - t) < 0.05);
      animFree('test', 'path'); const s2 = syncAt(v, performance.now(), 10); o.push(s2 ? typeof s2.pass : 'silent'); return o; })()`);
    if (JSON.stringify(vz.slice(0, 4)) !== '[true,null,"string",true]' || !['number', 'silent'].includes(vz[4])) bad.push('a synced voice with its path held: ' + JSON.stringify(vz));
    // ---- a model with a clip and a path: two timelines, held apart (the clip paused, the path then held at 0.5 s; the
    // path let go, the clip still held)
    await ss(`(setRec('box001', { path: { k: window.__v8.K } }), select('box001'), renderPanes(), 0)`);
    await frames(2);
    const two = await ss(`[!!document.querySelector('#stuRangeAnim'), !!document.querySelector('#stuRangePath'), (document.querySelector('#pane-item').textContent.match(/Timeline: /g) || []).length]`);
    if (two.join() !== 'true,true,2') bad.push('the box with a clip and a path: ' + JSON.stringify(two));
    await stp.click('#pane-item [data-act="an:play"]');
    await seek('stuRangePath', 5);
    const ap = await ss(`(() => { const it = STU.items.get('box001'), a = window.__v8.far('box001', 1.7, 0.5), c1 = it.action.time; window.__v8.at('box001', 1.3); const c2 = it.action.time;
      return [!!ANIM.mine && !ANIM.mine.p, !!ANIM.mineP && !ANIM.mineP.p && ANIM.mineP.t, a, Math.abs(c1 - c2) < 1e-6]; })()`);
    await ss(`(renderPanes(), 0)`);
    await stp.click('#pane-item [data-act="ap:free"]');
    const ap2 = await ss(`(() => { const it = STU.items.get('box001'), c0 = ANIM.mine && ANIM.mine.t; window.__v8.at('box001', 1.7); return [ANIM.mineP, !!ANIM.mine && !ANIM.mine.p, window.__v8.far('box001', 1.7, 1.7), Math.abs(it.action.time - c0) < 1e-3]; })()`);
    if (JSON.stringify(ap.slice(0, 2)) !== '[true,0.5]' || !(ap[2] <= 0.005) || !ap[3] || ap2[0] !== null || !ap2[1] || !(ap2[2] <= 0.005) || !ap2[3]) bad.push('the clip and the path held apart: ' + JSON.stringify({ ap, ap2 }));
    await ss(`(renderPanes(), 0)`);
    await stp.click('#pane-item [data-act="an:free"]');
    // ---- the headset's card: a bar for the clip and one for the path (under each Timeline row); a drag at a quarter of
    // the path's bar holds it at 0.5 s, paused; at three quarters of the clip's at 1.5 s. The card drawn with the path held
    // at 0.5 s and its texture on the GPU, the bar dragged to 1.5 s: the card's signature the same, its strip drawn again on
    // its own and sent to the texture (no whole upload), the texture there as the canvas, and as the whole card drawn again
    const hx = await ss(`(() => {
      const o = {}, P = XR.main;
      XR.on = true;
      const draw = () => { for (const Q of XR.panels) { Q.last = ''; Q.t = -1e9; panelTick(Q, performance.now() + 1e6); } };
      const find = id => { for (let off = 0; off < 8000; off += 120) { X.scroll.item = off; draw(); const r = P.regions.find(z => z.id === id); if (r) return r; } return null; };
      select('box001'); X.tab = 'item'; X.scroll = {}; draw();
      const ra = find('anbar'), rp = find('apbar');
      o.regions = [!!ra, !!rp];
      if (!ra || !rp) { XR.on = false; return o; }
      rp.drag(rp.x + 24 + (rp.w - 48) * 0.25); o.path = [+ANIM.mineP.t.toFixed(3), ANIM.mineP.p];
      const ra2 = find('anbar'); ra2.drag(ra2.x + 24 + (ra2.w - 48) * 0.75); o.clip = [+ANIM.mine.t.toFixed(3), ANIM.mine.p];
      // (the path's bar in view, the card drawn: its bar listed with the strip it is drawn on)
      find('apbar');
      const b = (P.bars || []).find(z => z.id === 'apbar'), R = GL.renderer, gl = R.getContext();
      o.bars = (P.bars || []).map(z => z.id).sort().join();
      if (!b) { XR.on = false; return o; }
      R.initTexture(P.tex);
      const rx = Math.floor(b.x - 6), ry = Math.floor(b.y - 2), rw = Math.ceil(b.w + 12), rh = BAR.h + 4;
      const back = () => { const fb = gl.createFramebuffer(), px = new Uint8Array(rw * rh * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R.properties.get(P.tex).__webglTexture, 0); gl.readPixels(rx, P.h - ry - rh, rw, rh, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); return px; };
      const canvas = () => P.ctx.getImageData(rx, ry, rw, rh).data;
      const vs = (px, cv) => { let m = 0; for (let y = 0; y < rh; y++) for (let x = 0; x < rw * 4; x++) m = Math.max(m, Math.abs(px[(rh - 1 - y) * rw * 4 + x] - cv[y * rw * 4 + x])); return m; };
      const t0 = back(), v0 = P.tex.version, n0 = P.patched || 0, s0 = P.last;
      P.regions.find(z => z.id === 'apbar').drag(b.x + BAR.pad + (b.w - 2 * BAR.pad) * 0.75);
      panelTick(P, performance.now() + 2e6);
      const t1 = back(), c1 = canvas();
      o.patch = [(P.patched || 0) - n0, P.tex.version === v0, P.last === s0, +ANIM.mineP.t.toFixed(3), vs(t0, c1) > 20, vs(t1, c1)];
      P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 3e6);
      // (the same but for a few levels where text and edges are smoothed: a canvas may draw a strip a hair differently)
      const c2 = canvas(); let m = 0; for (let i = 0; i < c1.length; i++) m = Math.max(m, Math.abs(c1[i] - c2[i]));
      o.whole = m;
      XR.on = false; X.scroll = {};
      return o;
    })()`);
    if (JSON.stringify(hx.regions) !== '[true,true]' || JSON.stringify(hx.path) !== '[0.5,false]' || JSON.stringify(hx.clip) !== '[1.5,false]' || !/apbar/.test(hx.bars || '') ||
      !hx.patch || hx.patch[0] !== 1 || !hx.patch[1] || !hx.patch[2] || hx.patch[3] !== 1.5 || !hx.patch[4] || hx.patch[5] > 2 || !(hx.whole <= 6)) bad.push('the headset card\'s bars: ' + JSON.stringify(hx));
    await ss(`(animFree('test', 'path'), animFree('test', 'clip'), setRec('box001', { path: undefined }), renderPanes(), 0)`);
    // ---- the Lock row first under the heading (what holds it, above it, when something does), on an object (one in a
    // group: its In group line after it), a shape (locked: the amber line above it), a sound, a cube, a cut-out and a group;
    // page and headset; pressed, it locks (one Undo step) and unlocks
    await ss(`(putItem('cut128', 'x', norm('x', { name: 'Notch', on: 'box001', p: [0.1, 0.1, 0.25], size: [0.2, 0.2, 0.2] })), putItem('grp128', 'g', norm('g', { name: 'Pair', items: ['fig001', 'cube01'] })), setRec('pth128', { locked: true }), 0)`);
    const ids = ['box001', 'fig001', 'pth128', 'snd001', 'cube01', 'cut128', 'grp128'];
    const pg = await ss(`${JSON.stringify(ids)}.map(id => { select(id); X.tab = 'item'; renderPanes();
      const pane = document.querySelector('#pane-item'), h = pane.querySelector('h3'); let e = h && h.nextElementSibling, top = '';
      if (e && e.matches('p.amber, p.red')) { top = e.textContent.slice(0, 20); e = e.nextElementSibling; }
      const first = pane.querySelector('.actions [data-id]');
      return [id, !!e && e.matches('p.stu-l') && e.textContent === 'Lock' && !!e.nextElementSibling.querySelector('[data-id="lock"]'), first && first.dataset.id, top]; })`);
    const pgBad = pg.filter(r => !r[1] || r[2] !== 'lock' || (r[0] === 'pth128') !== !!r[3]);
    if (pgBad.length) bad.push('the page\'s Lock row first under the heading: ' + JSON.stringify(pgBad));
    const fg = await ss(`(select('fig001'), renderPanes(), (() => { const t = document.querySelector('#pane-item').textContent; return t.indexOf('Lock in place') >= 0 && t.indexOf('In group Pair') > t.indexOf('Lock in place'); })())`);
    if (!fg) bad.push('the figure\'s In group line is not after its Lock row');
    await ss(`(select('snd001'), renderPanes(), 0)`);
    const u0 = await ss('UNDO.length');
    await stp.click('#pane-item [data-id="lock"]');
    const lk = await ss(`[STU.items.get('snd001').rec.locked, UNDO.length - ${u0}, (renderPanes(), document.querySelector('#pane-item [data-id="lock"]').textContent)]`);
    await stp.click('#pane-item [data-id="lock"]');
    const ul = await ss(`['locked' in STU.items.get('snd001').rec, UNDO.length - ${u0}]`);
    if (JSON.stringify(lk) !== '[true,1,"🔒 Unlock"]' || JSON.stringify(ul) !== '[false,2]') bad.push('the page\'s Lock row pressed: ' + JSON.stringify({ lk, ul }));
    const hl = await ss(`(() => { XR.on = true; const P = XR.main, out = [];
      const draw = () => { for (const Q of XR.panels) { Q.last = ''; Q.t = -1e9; panelTick(Q, performance.now() + 1e6); } };
      for (const id of ${JSON.stringify(ids)}) { select(id); X.tab = 'item'; X.scroll = {}; draw();
        const r = P.regions.filter(q => q.y >= 190 && !/^scroll:/.test(q.id)).sort((a, b) => a.y - b.y || a.x - b.x); out.push([id, r.length ? r[0].id : '']); }
      select('cube01'); X.scroll = {}; draw(); const u = UNDO.length, q = P.regions.find(z => z.id === 'lock'); if (q) q.fn();
      const lk = [STU.items.get('cube01').rec.locked, UNDO.length - u]; itemAct('lock');
      XR.on = false; X.tab = 'scene'; renderPanes(); return { out, lk }; })()`);
    if (hl.out.some(r => r[1] !== 'lock') || JSON.stringify(hl.lk) !== '[true,1]') bad.push('the headset card\'s Lock row first under the heading: ' + JSON.stringify(hl));
    await ss(`(removeItem('grp128'), removeItem('cut128'), removeItem('vox128'), removeItem('pth128'), select(''), X.tab = 'scene', renderPanes(), 0)`);
    if (bad.length) errors.push(...bad.map(b => 'studio v128: ' + b));
  });
  // v127 (the owner, 9 November 2026): Walk view's mouse (a drag looks the way the mouse goes, a click grabs it, a crosshair,
  // a click at the crosshair, the hint only in Walk view, Esc deselecting nothing as the grab ends); the Upload pane's × (a
  // model's files go with it) and one slider for every model; a selected model's timeline (held, slid, let go as it is
  // deselected); Follow behind and at a side (the record, where it goes and how it faces, the card), and (v128) Faces: Them
  // or Where they look (the record, its default by side, where each side faces with it, the card's row). A page of its own
  await step('studio v127: Walk view\'s grabbed mouse, the Upload pane\'s × and one slider for every model, a model\'s timeline, Follow behind and at a side', async () => {
    const bad = [];
    await stp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await stp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until('STUDIO.ready()', 120000)) { errors.push('studio v127: the test scene did not load'); return; }
    // ---- Walk view: a drag right looks right, up looks up; the hint shows only there
    const tip = () => stp.evaluate(() => { const t = document.getElementById('stuWalkTip'); return !!t && getComputedStyle(t).display !== 'none'; });
    await frames(2);
    if (await tip()) bad.push('the Walk hint shows in Orbit view');
    await ss(`(setView('walk'), WALK.yaw = 0, WALK.pitch = 0, WALK.to = null, 0)`);
    await frames(2);
    if (!await tip()) bad.push('the Walk hint does not show in Walk view');
    await stp.mouse.move(640, 400); await stp.mouse.down(); await stp.mouse.move(700, 360, { steps: 6 }); await stp.mouse.up();
    const yp = await ss('[WALK.yaw, WALK.pitch]');
    if (!(yp[0] < -0.1 && yp[1] > 0.05)) bad.push('a drag right and up in Walk view did not look right and up: ' + JSON.stringify(yp));
    // a click grabs the mouse (headless Chromium grants the lock): the crosshair, the hint gone; a click then acts at the
    // crosshair (pointed down at the floor: it walks there); let go, Esc at once deselects nothing
    await ss(`(WALK.pos.set(5, 1.6, 5), WALK.yaw = 0, WALK.pitch = -0.9, walkStep(0), 0)`);   // (looking down at open floor)
    await stp.mouse.click(640, 400);
    const grabbed = await until('GRAB.on && document.pointerLockElement === GL.canvas', 5000);
    if (!grabbed) bad.push('a click in Walk view did not grab the mouse: ' + JSON.stringify(await ss('[GRAB.on, GRAB.no]')));
    else {
      await frames(2);
      if (await tip()) bad.push('the Walk hint shows while the mouse is grabbed');
      if (!await stp.evaluate(() => { const e = document.getElementById('stuGrab'); return !!e && e.style.display !== 'none' && /Esc lets go/.test(e.textContent); })) bad.push('no crosshair while the mouse is grabbed');
      // a click with the mouse grabbed acts at the crosshair, the middle of the page, wherever the mouse is (clickAt watched:
      // where headless Chromium's grabbed mouse is, and how it turns the view on the way, are its own)
      await ss('(window.__clickAt = clickAt, clickAt = (x, y) => { window.__clicked = [x, y]; }, 0)');
      await stp.mouse.click(900, 300);
      const ck = await stp.evaluate(() => window.__clicked || null);
      await ss('(clickAt = window.__clickAt, delete window.__clicked, 0)');
      if (!ck || ck[0] !== 640 || ck[1] !== 380) bad.push('a click with the mouse grabbed did not act at the crosshair (the middle of the page, 640, 380): ' + JSON.stringify(ck));
      // a grabbed mouse's move (sent as the browser sends one: movementX and Y) turns the way it goes and never stops a walk to
      // a clicked spot (a drag does)
      const mv = await ss(`(() => { WALK.yaw = 0; WALK.pitch = 0; WALK.to = new THREE.Vector3(5, 0, 2);
        GL.canvas.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', movementX: 10, movementY: -4, bubbles: true }));
        const r = [+WALK.yaw.toFixed(4), +WALK.pitch.toFixed(4), !!WALK.to]; WALK.to = null; return r; })()`);
      if (mv.join() !== '-0.025,0.01,true') bad.push('a grabbed mouse moved right and up (10, -4 px): ' + JSON.stringify(mv) + ' (want it turned right and up by 0.0025 a pixel, the walk kept)');
      await ss(`(WALK.to = null, select('box001'), 0)`);
      if (await ss('STU.sel') !== 'box001') bad.push('the box could not be selected (editing on again) before Esc');
      // Esc while grabbed (a real browser's Esc ends the grab itself, which headless Chromium's does not): the studio's own Esc
      // deselects nothing; then the grab ended
      await stp.keyboard.press('Escape');
      if (await ss('STU.sel') !== 'box001') bad.push('Esc while the mouse was grabbed deselected the box: ' + JSON.stringify(await ss('[GRAB.on, performance.now() - GRAB.gone]')));
      await stp.evaluate(() => document.exitPointerLock());
      await until('!GRAB.on', 5000);
      if (await stp.evaluate(() => { const e = document.getElementById('stuGrab'); return !!e && e.style.display !== 'none'; })) bad.push('the crosshair stays after the grab ended');
      // a refused grab (as Chrome refuses one within a second of Esc): a click acts as before for 1.5 s, then grabs again
      const rf = await ss(`(document.dispatchEvent(new Event('pointerlockerror')), grabCan())`);
      const rf2 = await stp.waitForFunction(() => HOST.cur.peek('grabCan()'), null, { timeout: 5000 }).then(() => true, () => false);
      if (rf || !rf2) bad.push('a refused grab: ' + JSON.stringify({ atOnce: rf, after: rf2 }) + ' (want no grab at once, a grab again after 1.5 s)');
    }
    await ss(`(select(''), WALK.to = null, 0)`);
    await stp.mouse.click(640, 400);   // (grabbed again, then Orbit view: it lets go)
    if (await until('GRAB.on', 5000)) { await ss(`(setView('orbit'), 0)`); if (!await until('!GRAB.on && document.pointerLockElement !== GL.canvas', 5000)) bad.push('leaving Walk view did not let go of the mouse'); }
    else await ss(`(setView('orbit'), 0)`);
    // ---- the Upload pane: four rows, a × on each; the crate's row taken out with its MTL and texture; the all-models slider
    await ss(`(async () => { const get = async p => new File([await (await fetch('tools/studio/test/scenes/test/' + p)).arrayBuffer()], p.split('/').pop());
      upTake([{ path: 'drop/figure.fbx', file: await get('figure.fbx') }, { path: 'drop/tex/figure.png', file: await get('figure.png') }, { path: 'drop/crate/crate.obj', file: await get('originals/crate.obj') },
        { path: 'drop/crate/crate.mtl', file: await get('originals/crate.mtl') }, { path: 'drop/crate/crate.png', file: await get('originals/crate.png') }, { path: 'drop/tone.wav', file: await get('tone.wav') },
        { path: 'drop/notes.txt', file: new File(['hello'], 'notes.txt') }]); return 0; })()`);
    if (!await until(`!UP.planning && UP.rows.length === 4`, 20000)) bad.push('the drop made no plan of four rows: ' + JSON.stringify(await ss('STUDIO.state().upload')).slice(0, 300));
    else {
      await ss('(renderPanes(), 0)');
      const nx = await stp.evaluate(() => document.querySelectorAll('#pane-upload .stu-plan .stu-x').length);
      await stp.click('#pane-upload .stu-plan li:nth-child(2) .stu-x');
      const ax = await ss(`[UP.rows.map(r => r.kind + ':' + r.main.path).join(), UP.entries.map(e => e.path).join()]`);
      if (nx !== 4 || ax[0] !== 'model:drop/figure.fbx,sound:drop/tone.wav,keep:drop/notes.txt' || ax[1] !== 'drop/figure.fbx,drop/tex/figure.png,drop/tone.wav,drop/notes.txt') bad.push('the × on the crate\'s row: ' + JSON.stringify({ nx, ax }));
      await stp.evaluate(() => { const r = document.querySelector('#stuRangeUpAll'); r.value = 45; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
      const ka = await ss(`(renderPanes(), [UP.keepAll, UP.rows.filter(r => r.kind === 'model').map(r => r.keep).join(), document.querySelector('#stuRangeUp0').value])`);
      if (ka[0] !== 0.45 || ka[1] !== '0.45' || ka[2] !== '45') bad.push('the all-models slider at 45 %: ' + JSON.stringify(ka));
      await stp.click('#pane-upload .stu-plan li:nth-child(1) .stu-x');
      await stp.click('#pane-upload .stu-plan li:nth-child(1) .stu-x');
      await stp.click('#pane-upload .stu-plan li:nth-child(1) .stu-x');
      if (await ss('UP.rows.length + UP.entries.length') !== 0) bad.push('every row taken out leaves something: ' + JSON.stringify(await ss('[UP.rows.length, UP.entries.length]')));
      await ss(`(UP.keepAll = null, upClear(), 0)`);
    }
    // ---- the timeline: the box's Spin (2 s, loop), selected while editing: Pause holds it, the slider moves it, Play goes
    // on from there, deselected it follows the scene's clock again
    await ss(`(select('box001'), X.tab = 'item', renderPanes(), 0)`);
    const tl = await ss(`[!!document.querySelector('#stuRangeAnim'), /Timeline: [\\d.]+ s of 2\\.0 s/.test(document.querySelector('#pane-item').textContent), !!document.querySelector('#pane-item [data-act="an:play"]')]`);
    if (tl.join() !== 'true,true,true') bad.push('the box\'s card has no timeline: ' + JSON.stringify(tl));
    await stp.click('#pane-item [data-act="an:play"]');   // (Pause)
    await frames(1);
    const p0 = await ss(`STU.items.get('box001').action.time`);
    await frames(3);
    const p1 = await ss(`[STU.items.get('box001').action.time, !!ANIM.mine && !ANIM.mine.p, document.querySelector('#pane-item [data-act="an:play"]').textContent]`);
    if (Math.abs(p1[0] - p0) > 1e-6 || !p1[1] || p1[2] !== 'Play') bad.push('Pause did not hold the box: ' + JSON.stringify([p0, p1]));
    await stp.evaluate(() => { const r = document.querySelector('#stuRangeAnim'); r.value = 5; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    await frames(2);
    const sk = await ss(`[+STU.items.get('box001').action.time.toFixed(3), ANIM.mine && ANIM.mine.p]`);
    if (sk[0] !== 0.5 || sk[1] !== false) bad.push('the slider at 0.5 s: ' + JSON.stringify(sk));
    await stp.click('#pane-item [data-act="an:play"]');   // (Play: on from 0.5 s)
    await frames(2);
    const pa = await ss(`STU.items.get('box001').action.time`);
    await stp.waitForTimeout(300); await frames(2);
    const pl = await ss(`[STU.items.get('box001').action.time, !!ANIM.mine && ANIM.mine.p]`);
    if (!(pa >= 0.5) || Math.abs(pl[0] - pa) < 1e-3 || !pl[1]) bad.push('Play did not go on from where the slider held it: ' + JSON.stringify([pa, pl]));   // (Spin loops every 2 s: a slow page may wrap round between the two)
    await ss(`(select(''), 0)`);
    await frames(2);
    const fr = await ss(`[ANIM.mine, (d => Math.min(d, 2 - d))(Math.abs(STU.items.get('box001').action.time - (((sceneClock(performance.now()) % 2) + 2) % 2)))]`);   // (round the 2 s loop: 1.95 and 0.02 are near)
    if (fr[0] !== null || !(fr[1] < 0.3)) bad.push('deselected, the box did not go back to the scene\'s clock: ' + JSON.stringify(fr));
    // ---- Follow behind and at a side: the record (in front is no side), where each puts it and how it faces, the card
    const nb = await ss(`JSON.stringify([normBehaviour({ kind: 'follow', side: 'behind' }), normBehaviour({ kind: 'follow', side: 'front' }), normBehaviour({ kind: 'follow', side: 'up' }), normBehaviour({ kind: 'avoid', side: 'left' })])`);
    if (nb !== JSON.stringify([{ kind: 'follow', who: 'nearest', range: 3, dist: 1, speed: 0.6, side: 'behind' }, { kind: 'follow', who: 'nearest', range: 3, dist: 1, speed: 0.6 }, null, { kind: 'avoid', who: 'nearest', range: 3, dist: 1.5, speed: 0.6, area: 2 }])) bad.push('Follow\'s side in its record: ' + nb);
    const wt = await ss(`(() => { const it = STU.items.get('box001'), h = { p: new THREE.Vector3(0, 1.6, 0), f: [0, -1] }, y0 = behYaw0(it);
      return ['front', 'behind', 'left', 'right'].map(sd => { const w = behWant(it, { kind: 'follow', dist: 1, side: sd === 'front' ? undefined : sd }, { tx: 0, tz: 0, d: 0 }, h, new THREE.Vector3(0, 0.25, 0)); return [+w.tx.toFixed(2), +w.tz.toFixed(2), +Math.abs(wrapA(w.d + y0)).toFixed(2)]; }); })()`);
    if (JSON.stringify(wt) !== '[[0,-1,0],[0,1,3.14],[-1,0,3.14],[1,0,3.14]]') bad.push('Follow in front, behind, left and right of a person looking along -z (move and facing): ' + JSON.stringify(wt));
    // Faces (v128): in the record (kept as given, a bad one refused, not look's or avoid's), its default by side, and where
    // each side faces with it set: 'them' its front to the head, 'along' the way the head looks (-z), standing at its spot
    const nf = await ss(`JSON.stringify([normBehaviour({ kind: 'follow', side: 'left', face: 'them' }), normBehaviour({ kind: 'follow', face: 'along' }), normBehaviour({ kind: 'follow', face: 'sideways' }), normBehaviour({ kind: 'item', target: 'abc123', face: null }),
      normBehaviour({ kind: 'look', face: 'them' }), normBehaviour({ kind: 'avoid', face: 'along' }), normBehaviour({ kind: 'item', target: 'abc123', face: 'them' }),
      [behFaceOf({ kind: 'follow' }), behFaceOf({ kind: 'follow', side: 'left' }), behFaceOf({ kind: 'item', target: 'abc123' }), behFaceOf({ kind: 'follow', side: 'behind', face: 'them' }), behFaceOf({ kind: 'follow', face: 'along' })]])`);
    if (nf !== JSON.stringify([{ kind: 'follow', who: 'nearest', range: 3, dist: 1, speed: 0.6, side: 'left', face: 'them' }, { kind: 'follow', who: 'nearest', range: 3, dist: 1, speed: 0.6, face: 'along' }, null, null,
      { kind: 'look', who: 'nearest', range: 3 }, { kind: 'avoid', who: 'nearest', range: 3, dist: 1.5, speed: 0.6, area: 2 }, { kind: 'item', target: 'abc123', speed: 0.6, face: 'them' }, ['them', 'along', 'along', 'them', 'along']])) bad.push('Faces in its record and by default: ' + nf);
    const wf = await ss(`(() => { const it = STU.items.get('box001'), h = { p: new THREE.Vector3(0, 1.6, 0), f: [0, -1] }, y0 = behYaw0(it), M0 = new THREE.Vector3(0, 0.25, 0), at = { front: [0, -1], behind: [0, 1], left: [-1, 0], right: [1, 0] }, out = [];
      for (const sd of ['front', 'behind', 'left', 'right']) for (const fc of ['them', 'along']) {
        const [x, z] = at[sd], w = behWant(it, { kind: 'follow', dist: 1, side: sd === 'front' ? undefined : sd, face: fc }, { tx: x, tz: z, d: 0 }, h, M0), want = fc === 'them' ? Math.atan2(-x, -z) : Math.PI;
        out.push([sd, fc, +w.tx.toFixed(2), +w.tz.toFixed(2), +Math.abs(wrapA(w.d + y0 - want)).toFixed(3)]);
      }
      return out; })()`);
    const at = { front: [0, -1], behind: [0, 1], left: [-1, 0], right: [1, 0] };
    if (wf.length !== 8 || wf.some(([sd, , x, z, e]) => x !== at[sd][0] || z !== at[sd][1] || e > 0.01)) bad.push('Follow with Faces: Them (its front to the head) and Where they look (along -z), for each side (move and how far off its facing): ' + JSON.stringify(wf));
    await ss(`(select('box001'), setRec('box001', { behaviour: { kind: 'follow', dist: 1, speed: 1, range: 3, who: 'nearest' } }), X.tab = 'item', renderPanes(), 0)`);
    await stp.click('#pane-item [data-act="i:bside"][data-v="left"]');
    const sc = await ss(`(renderPanes(), [STU.items.get('box001').rec.behaviour.side, /Stays at their left at/.test(document.querySelector('#pane-item').textContent)])`);
    // Faces (v128): at their left by default Where they look (its line), Them pressed (one Undo step, its line), kept as the
    // side changes to in front and behind, Where they look pressed in front (one Undo step)
    const fcard = () => ss(`(renderPanes(), (() => { const q = v => document.querySelector('#pane-item [data-act="i:bface"][data-v="' + v + '"]'), t = document.querySelector('#pane-item').textContent;
      return [STU.items.get('box001').rec.behaviour.face || '', !!q('them') && q('them').getAttribute('aria-pressed') === 'true', !!q('along') && q('along').getAttribute('aria-pressed') === 'true', /It turns to look at them/.test(t), /It faces the way they look/.test(t), UNDO.length]; })())`);
    const fc0 = await fcard();
    await stp.click('#pane-item [data-act="i:bface"][data-v="them"]');
    const fc1 = await fcard();
    await stp.click('#pane-item [data-act="i:bside"][data-v="front"]');
    const sf = await ss(`'side' in STU.items.get('box001').rec.behaviour`);
    const fc2 = await fcard();
    await stp.click('#pane-item [data-act="i:bside"][data-v="behind"]');
    const fc3 = await fcard();
    await stp.click('#pane-item [data-act="i:bside"][data-v="front"]');
    await stp.click('#pane-item [data-act="i:bface"][data-v="along"]');
    const fc4 = await fcard();
    if (sc.join() !== 'left,true' || sf) bad.push('the card\'s Where row: ' + JSON.stringify({ sc, sf }));
    if (fc0.slice(0, 5).join() !== ',false,true,false,true' || fc1.slice(0, 5).join() !== 'them,true,false,true,false' || fc1[5] !== fc0[5] + 1 || fc2.slice(0, 5).join() !== 'them,true,false,true,false' ||
      fc3.slice(0, 5).join() !== 'them,true,false,true,false' || fc4.slice(0, 5).join() !== 'along,false,true,false,true' || fc4[5] !== fc3[5] + 2) bad.push('the card\'s Faces row (Them, kept as the side changes, Where they look; one Undo step each): ' + JSON.stringify({ fc0, fc1, fc2, fc3, fc4 }));
    await ss(`(setRec('box001', { behaviour: undefined }), select(''), X.tab = 'scene', renderPanes(), 0)`);
    if (bad.length) errors.push(...bad.map(b => 'studio v127: ' + b));
  });
  // Fewer triangles and Change texture (tools/studio/SPEC.md): a dense, bumpy ball with a red and green checker made in the
  // page (24,320 triangles; nothing committed), served as ball.glb and placed twice
  await step('studio: Fewer triangles (a ball made in the page: previewed in place at 20 % within a few percent, its texture where it was, Save a GLB with tris in its record, switched where it stands, the headset\'s card), Change texture (shown, cancelled, saved) and the Upload pane\'s share and Preview (the viewer)', async () => {
    const bad = [];
    const b64 = await ss(`(async () => {
      await exporterLoad();
      const T = THREE, g = new T.SphereGeometry(0.5, 128, 96), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.04 * Math.sin(20 * x) * Math.sin(20 * y) * Math.sin(20 * z); p.setXYZ(i, x * k, y * k, z * k); }
      g.computeVertexNormals();
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#e02020' : '#20c020'; x.fillRect(i * 8, j * 8, 8, 8); }
      const root = new T.Group(); root.add(new T.Mesh(g, new T.MeshStandardMaterial({ name: 'skin', map: new T.CanvasTexture(cv), roughness: 1, metalness: 0 })));
      const ex = new T.GLTFExporter(), glb = await (ex.parseAsync ? ex.parseAsync(root, { binary: true }) : new Promise(res => ex.parse(root, res, { binary: true })));   // (r187's exporter: parse(input, onDone, onError, options))
      const u = new Uint8Array(glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s);
    })()`);
    const ball = Buffer.from(b64, 'base64');
    await stp.route('**/scenes/test/ball.glb*', r => r.fulfill({ body: ball, contentType: 'model/gltf-binary' }));
    const u0 = await ss('UNDO.length');
    const id = await ss(`(setEdit(true), setFiles(STU.files.concat({ path: 'ball.glb', bytes: ${ball.length}, at: 5, kind: 'model' })), addModel('ball.glb'))`), id2 = await ss(`addModel('ball.glb')`);
    if (!await until(`(() => { const a = STU.items.get('${id}'), b = STU.items.get('${id2}'); return a.model && b.model && a.a > 0.99 && b.a > 0.99; })()`, 30000)) { errors.push('studio: the ball made in the page was not placed'); return; }
    // the ball's colour where it shows (its own pixels, not the background's): red and green, the checker's (the mean red,
    // green, how far apart red and green are pixel by pixel: large for the checker, small for a picture without it)
    const mean = `(() => { const c = thumbOf(STU.items.get('${id}').holder, 96, 96, false), d = c.getContext('2d').getImageData(0, 0, 96, 96).data; let r = 0, g = 0, x = 0, n = 0; for (let i = 0; i < d.length; i += 4) { if (Math.abs(d[i] - 16) < 10 && Math.abs(d[i + 1] - 26) < 10 && Math.abs(d[i + 2] - 42) < 10) continue; r += d[i]; g += d[i + 1]; x += Math.abs(d[i] - d[i + 1]); n++; } return [Math.round(r / n), Math.round(g / n), Math.round(x / n), n]; })()`;
    const m0 = await ss(mean), n0 = await ss(`LIB.get('ball.glb').info.tris`);
    await ss(`(select('${id}'), X.tab = 'item', renderPanes(), 0)`);
    const acts = await stp.evaluate(() => [...document.querySelectorAll('#pane-item [data-act^="ft:"], #pane-item [data-act^="ct:"]')].map(b => b.dataset.act).join());
    if (acts !== 'ft:open,ct:open') bad.push('the ball\'s card: ' + acts);
    await stp.click('#pane-item [data-act="ft:open"]');
    if (!await until(`!!FT.pv && !FT.busy`, 30000)) bad.push('Fewer triangles made no preview: ' + JSON.stringify(await ss('STUDIO.state().lite.ft')));
    let t = await ss(`[STUDIO.tris('${id}'), STUDIO.tris('${id2}'), document.querySelector('#stuRangeFT') && document.querySelector('#stuRangeFT').value]`);
    if (n0 !== 24320 || Math.abs(t[0] / n0 - 0.2) > 0.01 || t[1] !== n0 || t[2] !== '20') bad.push('the preview at 20 % (this object only; the slider at 20): ' + JSON.stringify([n0, t]));
    // (v131) the triangles in space: the selected ball's label its preview's, the other ball's tag its own
    const tw = await ss(`kTris(STUDIO.tris('${id}'))`);
    if (!await until(`(() => { updateExtraLabels(); const b = STU.items.get('${id2}'); return trisNow(STU.items.get('${id}')) === STUDIO.tris('${id}') && !!LBL.extra[1].txt && LBL.extra[1].txt[1] === 'object · ${tw} ▲ · selected' && !!b.tag && b.tag.visible && b.tag.userData.text === b.rec.name + ' · 24k ▲'; })()`, 10000))
      bad.push('the triangles in space while previewing: ' + JSON.stringify(await ss(`[trisNow(STU.items.get('${id}')), LBL.extra[1].txt, STU.items.get('${id2}').tag && STU.items.get('${id2}').tag.userData.text]`)));
    // its texture where it was: every corner of the lighter one is a corner of the ball's own, with its texture coordinates;
    // and its colours as before
    const uvs = await ss(`(() => { const it = STU.items.get('${id}'), g0 = FT.pv.sw[0][1], g1 = it.model.meshes[0].geometry, key = (g, i) => [g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i), g.attributes.uv.getX(i), g.attributes.uv.getY(i)].map(v => v.toFixed(5)).join();
      const have = new Set(); for (let i = 0; i < g0.attributes.position.count; i++) have.add(key(g0, i)); let miss = 0; for (let i = 0; i < g1.attributes.position.count; i++) if (!have.has(key(g1, i))) miss++; return [g1 !== g0, miss, g1.attributes.position.count]; })()`);
    const m1 = await ss(mean);
    if (!uvs[0] || uvs[1] || Math.abs(m1[0] - m0[0]) > m0[0] * 0.06 || Math.abs(m1[1] - m0[1]) > m0[1] * 0.06 || Math.abs(m1[2] - m0[2]) > m0[2] * 0.1 || m0[0] < 40 || m0[1] < 40) bad.push('the preview\'s texture: ' + JSON.stringify({ uvs, m0, m1 }));
    // the slider let go at 50 %
    await stp.evaluate(() => { const r = document.querySelector('#stuRangeFT'); r.value = 50; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    if (!await until(`!!FT.pv && FT.pv.keep === 0.5 && !FT.busy`, 30000) || Math.abs(await ss(`STUDIO.tris('${id}')`) / n0 - 0.5) > 0.02) bad.push('the slider at 50 %: ' + JSON.stringify(await ss('STUDIO.state().lite.ft')));
    const card = await stp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
    if (!/Fewer triangles: the share kept/.test(card) || !/It has 24,320 triangles: about 12,160 kept\./.test(card) || !/on this device only/.test(card) || !/Save downloads ball\.glb with about 12,160 triangles/.test(card)) bad.push('the card with Fewer triangles open: ' + card.slice(0, 500));
    // the pretend headset's card: steps and quick picks (no slider), Save only with a relay that takes uploads
    const xr = await ss(`(() => {
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }, out = {};
      // (every button the card draws, scrolled through)
      const ids = () => { const seen = []; for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); for (const r of XR.main.regions) if (!seen.includes(r.id)) seen.push(r.id); } X.scroll = {}; draw(); return seen; };
      XR.on = true; X.scroll = {}; draw();
      out.ids = ids().filter(i => /^(ft|ct):/.test(i)).join(); out.txt = paneBlocks('item').filter(b => !b.page).map(b => (b.label || '') + ' ' + (b.p || '')).join(' | ');
      const was = { kind: SRC.kind, upload: SRC.upload, save: SRC.save, held: SRC.held };
      Object.assign(SRC, { kind: 'relay', upload: true, save: true, held: false }); out.save = ids().includes('ft:save'); Object.assign(SRC, was); draw();
      // (10 % pressed where the card shows it, scrolled to)
      for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); const r = XR.main.regions.find(q => q.id === 'ft:10'); if (r) { r.fn(); break; } }
      X.scroll = {};
      out.keep = FT.keep; draw();
      XR.on = false; return out;
    })()`);
    if (xr.ids !== 'ft:-,ft:+,ft:10,ft:20,ft:50,ft:cancel,ct:open' || !/Fewer triangles: 50 % kept/.test(xr.txt) || !/Saving from a headset needs a relay that takes uploads/.test(xr.txt) || !xr.save || xr.keep !== 0.1) bad.push('the headset\'s card: ' + JSON.stringify(xr).slice(0, 700));
    if (!await until(`!!FT.pv && FT.pv.keep === 0.1 && !FT.busy`, 30000) || Math.abs(await ss(`STUDIO.tris('${id}')`) / n0 - 0.1) > 0.01) bad.push('the headset\'s 10 %: ' + JSON.stringify(await ss('STUDIO.state().lite.ft')));
    // Save at 20 % (no relay: downloaded): a GLB with tris in its record, its triangles as previewed; the preview put back
    await ss(`(ftSet(0.2, true), 0)`);
    await until(`!!FT.pv && FT.pv.keep === 0.2 && !FT.busy`, 30000);
    const want = await ss(`FT.pv.to`);
    const dl = stp.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await ss(`(renderPanes(), 0)`);
    await stp.click('#pane-item [data-act="ft:save"]');
    const d = await dl;
    await until(`!CV.busy && !FT.saving`, 60000);
    const g = await ss(`(async () => { const L = STUDIO.lastGLB, back = await new Promise((res, rej) => new THREE.GLTFLoader().parse(L.glb.slice(0), '', res, rej)); let tris = 0; back.scene.traverse(o => { if (o.isMesh) tris += o.geometry.index.count / 3; }); return { ok: L.ok, rec: L.record, tris, ft: FT.id, now: STUDIO.tris('${id}'), note: CV.note, maps: (() => { let n = 0; back.scene.traverse(o => { if (o.isMesh && o.material.map) n++; }); return n; })() }; })()`);
    if (!d || d.suggestedFilename() !== 'ball.glb' || !g.ok || !g.rec.tris || g.rec.tris.from !== n0 || g.rec.tris.to !== want || g.rec.tris.keep !== 0.2 || g.tris !== want || g.maps !== 1 || g.ft || g.now !== n0 || !/[\d,]+ of 24,320 triangles\) and downloaded as ball\.glb/.test(g.note)) bad.push('Save (downloaded): ' + JSON.stringify(Object.assign({ name: d && d.suggestedFilename(), want }, g)).slice(0, 600));
    // that GLB served as models/ball.glb, the balls switched to it where they stand (one Undo step), and its card now
    // counts from the original (20 % of its triangles; 50 % more than the GLB has: shown as it is, made again from it)
    const lite = Buffer.from(await ss(`(() => { const u = new Uint8Array(STUDIO.lastGLB.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
    await stp.route('**/scenes/test/models/ball.glb*', r => r.fulfill({ body: lite, contentType: 'model/gltf-binary' }));
    const u1 = await ss('UNDO.length');
    await ss(`(setFiles(STU.files.concat({ path: 'models/ball.glb', bytes: ${lite.length}, at: 6, kind: 'model' })), GLBREC.set('models/ball.glb', { at: 6, rec: CONV.glbRecord({ asset: { extras: { studio: STUDIO.lastGLB.record } } }), p: null }), switchToGLB('ball.glb', 'models/ball.glb', CONV.glbRecord({ asset: { extras: { studio: STUDIO.lastGLB.record } } })))`);
    if (!await until(`(() => { const a = STU.items.get('${id}'); return a.rec.file === 'models/ball.glb' && !!a.model && a.E.state === 'ready'; })()`, 30000)) bad.push('the balls did not switch to models/ball.glb');
    else {
      const sw = await ss(`[STUDIO.tris('${id}'), STUDIO.tris('${id2}'), STU.items.get('${id}').rec.s, JSON.stringify(STU.items.get('${id}').rec.q), UNDO.length, (select('${id}'), X.tab = 'item', renderPanes(), document.querySelector('#pane-item').textContent.replace(/\\s+/g, ' ').match(/[\\d,]+ triangles \\([^)]*\\)/) + '')]`);
      if (sw[0] !== want || sw[1] !== want || sw[2] !== 1 || sw[3] !== '[0,0,0,1]' || sw[4] !== u1 + 1 || sw[5] !== `${want.toLocaleString('en-GB')} triangles (20 % of the 24,320 in ball.glb)`) bad.push('the switch to the lighter GLB: ' + JSON.stringify(sw));
      // (v131) the other ball's tag counts its new model's triangles
      const tw2 = await ss(`kTris(${want})`);
      if (!await until(`(() => { const b = STU.items.get('${id2}'); return !!b.tag && b.tag.userData.text === b.rec.name + ' · ${tw2} ▲'; })()`, 10000)) bad.push('the other ball\'s tag after the switch: ' + await ss(`STU.items.get('${id2}').tag && STU.items.get('${id2}').tag.userData.text`));
      await stp.click('#pane-item [data-act="ft:open"]');
      await until(`!!FT.pv && !FT.busy`, 30000);
      await ss(`(ftSet(0.5, true), 0)`);
      await until(`!!FT.pv && FT.pv.keep === 0.5 && !FT.busy`, 30000);
      const c2 = await stp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
      if (!/ball\.glb has 24,320 triangles: about 12,160 kept\./.test(c2) || !/The model here has only [\d,]+, so the preview shows it as it is: Save makes it again from ball\.glb/.test(c2) || await ss(`STUDIO.tris('${id}')`) !== want) bad.push('the lighter GLB\'s card at 50 %: ' + c2.slice(0, 500));
      await stp.click('#pane-item [data-act="ft:cancel"]');
      await ss('undo()');
      await until(`STU.items.get('${id}').rec.file === 'ball.glb' && !!STU.items.get('${id}').model && STU.items.get('${id}').E.path === 'ball.glb'`, 30000);
    }
    await ss(`(setFiles(STU.files.filter(f => f.path !== 'models/ball.glb')), GLBREC.delete('models/ball.glb'), 0)`);
    await stp.unroute('**/scenes/test/models/ball.glb*');
    // Change texture: its material and slots, the scene's pictures; figure.png shown on this ball only, Cancel puts its own
    // back, then Save bakes it in (downloaded: the record's tex)
    await ss(`(select('${id}'), X.tab = 'item', renderPanes(), 0)`);
    const own = await ss(`STU.items.get('${id}').model.meshes[0].material.map.uuid`);
    await stp.click('#pane-item [data-act="ct:open"]');
    const ct0 = await stp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
    if (!/Change texture: its material skin Colour: inside the file/.test(ct0) || !/The scene's pictures \(2\) figure\.png/.test(ct0) || !/crate\.png originals\//.test(ct0) || !/Choose a picture\.\.\./.test(ct0)) bad.push('Change texture\'s card: ' + ct0.slice(0, 500));
    await stp.click('#pane-item [data-act="ct:pic"][data-v="figure.png"]');
    await until(`!!(CT.saved && CT.saved.length) && !CT.busy`, 20000);
    const m2 = await ss(mean), ct1 = await ss(`[STU.items.get('${id}').model.meshes[0].material.map === CT.tex, STU.items.get('${id2}').model.meshes[0].material.map.uuid === '${own}' || STU.items.get('${id2}').model.meshes[0].material.map !== CT.tex, CT.tex.image.width]`);
    if (!ct1[0] || !ct1[1] || ct1[2] !== 64 || m0[2] < 60 || m2[2] > m0[2] / 2) bad.push('figure.png shown on the ball: ' + JSON.stringify({ ct1, m0, m2 }));
    await stp.click('#pane-item [data-act="ct:cancel"]');
    const ct2 = await ss(`[STU.items.get('${id}').model.meshes[0].material.map.uuid === '${own}', CT.id]`), m3 = await ss(mean);
    if (!ct2[0] || ct2[1] || Math.abs(m3[0] - m0[0]) > 4 || Math.abs(m3[1] - m0[1]) > 4) bad.push('Cancel did not put its own picture back: ' + JSON.stringify({ ct2, m0, m3 }));
    await stp.click('#pane-item [data-act="ct:open"]');
    await stp.click('#pane-item [data-act="ct:pic"][data-v="figure.png"]');
    await until(`!!(CT.saved && CT.saved.length) && !CT.busy`, 20000);
    const dl2 = stp.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await stp.click('#pane-item [data-act="ct:save"]');
    const d2 = await dl2;
    await until(`!CV.busy && !CT.saving`, 60000);
    const g2 = await ss(`(async () => { const L = STUDIO.lastGLB, back = await new Promise((res, rej) => new THREE.GLTFLoader().parse(L.glb.slice(0), '', res, rej)); let w = 0; back.scene.traverse(o => { if (o.isMesh && o.material.map) w = o.material.map.image.width; }); return { ok: L.ok, tex: L.record.tex, w, ct: CT.id, map: STU.items.get('${id}').model.meshes[0].material.map.uuid === '${own}' }; })()`);
    if (!d2 || d2.suggestedFilename() !== 'ball.glb' || !g2.ok || JSON.stringify(g2.tex) !== '[{"name":"","mat":"skin","slot":"map","from":"figure.png","how":"chosen"}]' || g2.w !== 64 || g2.ct || !g2.map) bad.push('Change texture\'s Save (downloaded): ' + JSON.stringify(g2));
    // the pretend headset: Change texture by the ray, figure.png shown, Cancel
    const cx = await ss(`(() => {
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }, hit = id => { const r = XR.main.regions.find(q => q.id === id); if (r) r.fn(); return !!r; }, out = {};
      XR.on = true; X.scroll = {}; draw();
      for (let off = 0; off < 8000 && !out.open; off += 150) { X.scroll.item = off; draw(); out.open = hit('ct:open'); } X.scroll = {}; draw();
      const seen = new Set(); for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); for (const r of XR.main.regions) seen.add(r.id); } X.scroll = {}; draw();
      out.ids = [...seen].filter(i => /^ct:/.test(i)).join();
      XR.on = false; return out;
    })()`);
    if (!cx.open || !/ct:mat:0/.test(cx.ids) || !/ct:slot:normalMap/.test(cx.ids) || !/ct:pic:figure\.png/.test(cx.ids) || /ct:file/.test(cx.ids) || !/ct:cancel/.test(cx.ids)) bad.push('Change texture in the headset: ' + JSON.stringify(cx));
    await ss(`(XR.on = true, (() => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } })(), act('ct:pic', 'figure.png'), XR.on = false, 0)`);
    if (!await until(`!!(CT.saved && CT.saved.length) && !CT.busy && STU.items.get('${id}').model.meshes[0].material.map === CT.tex`, 20000)) bad.push('the headset did not show figure.png on the ball');
    await ss(`(XR.on = true, act('ct:cancel'), XR.on = false, 0)`);
    if (await ss(`STU.items.get('${id}').model.meshes[0].material.map.uuid !== '${own}' || !!CT.id`)) bad.push('the headset\'s Cancel did not put its picture back');
    // nothing of either for a visitor
    const vis = await ss(`(() => { OPT.visit = true; renderPanes(); const n = document.querySelectorAll('#pane-item [data-act^="ft:"], #pane-item [data-act^="ct:"]').length; act('ft:open', '${id}'); const r = [n, FT.id]; OPT.visit = false; renderPanes(); return r; })()`);
    if (vis[0] || vis[1]) bad.push('a visitor has Fewer triangles or Change texture: ' + JSON.stringify(vis));
    // the Upload pane: the ball dropped, 20 % to start with its triangles counted from its bytes, 30 % on its slider, its
    // picture, then converted (downloaded) with that share
    await ss(`(select(''), X.tab = 'upload', renderPanes(), 0)`);
    await stp.evaluate(b64 => { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); HOST.cur.peek('upTake')([{ path: 'ball.glb', file: new File([u], 'ball.glb') }]); }, b64);
    await until(`!UP.planning && UP.rows.length === 1`, 20000);
    let up = await ss(`(renderPanes(), [UP.rows[0].keep, UP.rows[0].tris, document.querySelector('#stuRangeUp0') && document.querySelector('#stuRangeUp0').value, document.querySelector('#pane-upload .stu-plan').textContent.replace(/\\s+/g, ' ')])`);
    if (up[0] !== 0.2 || up[1] !== n0 || up[2] !== '20' || !/About 4,864 of its 24,320 triangles\./.test(up[3])) bad.push('the Upload row\'s share: ' + JSON.stringify(up).slice(0, 500));
    await stp.evaluate(() => { const r = document.querySelector('#stuRangeUp0'); r.value = 30; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    // (Preview opens the viewer over the whole window, v125: its own steps are 'studio viewer'; closed, what it saw is on the row)
    await stp.click('#pane-upload [data-act="up:pv"]');
    await until(`VW.open && !VW.busy && !!VW.root && VW.n1 < VW.cur`, 60000);
    await ss('(vwClose(), 0)');
    up = await ss(`(renderPanes(), [UP.rows[0].keep, UP.rows[0].pv, /Seen in the viewer/.test(document.querySelector('#pane-upload .stu-plan').textContent)])`);
    if (up[0] !== 0.3 || !up[1] || !/^Seen in the viewer: 24,320 triangles became 7,[23]\d\d\.$/.test(up[1].words) || !up[2]) bad.push('the Upload row\'s Preview (the viewer): ' + JSON.stringify(up).slice(0, 300));
    await stp.click('#pane-upload [data-act="up:run"]');
    await until(`!UP.busy && UP.rows[0].state === 'done'`, 60000);
    const ug = await ss(`(async () => { const a = document.querySelector('#pane-upload .stu-plan a[download]'), j = a ? CONV.glbJSON(await (await fetch(a.href)).arrayBuffer()) : null; return [UP.rows[0].msg, j && j.asset.extras.studio.tris]; })()`);
    if (!/^Converted \([\d.]+ KB, 7,[23]\d\d of 24,320 triangles\)\.$/.test(ug[0]) || !ug[1] || ug[1].keep !== 0.3 || ug[1].from !== n0) bad.push('the Upload row converted: ' + JSON.stringify(ug));
    // back as it was
    // (the two balls placed are the only steps since: taken back)
    while (await ss('UNDO.length') > u0) await ss('undo()');
    await ss(`(upClear(), setFiles(STU.files.filter(f => f.path !== 'ball.glb')), X.tab = 'scene', renderPanes(), 0)`);
    await stp.unroute('**/scenes/test/ball.glb*');
    if (await ss('STU.items.size') !== 4 || await ss('unsaved()')) bad.push('the layout did not come back after Fewer triangles and Change texture');
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  // the gaps filled (tools/studio/SPEC.md, "Fewer triangles": the fill): a dense ball whose picture is an atlas of 128
  // wavy pieces on black, as a scan's is (made in the page; nothing committed), placed as scanned. At 10 % its seams
  // straighten and sample the black between the pieces; filled (the preview, and the GLB Save makes), far fewer black
  // pixels; the GLB's record says so, its card too, and it is not filled again; a picture that tiles is left alone
  await step('studio: the gaps between a picture\'s pieces filled (an atlas ball made in the page: the 10 % preview and the saved GLB with far fewer black pixels than without, filled once and cached, its record and card, not filled again, a tiling picture left alone; a picture drawn down without a dark rim, a see-through one with clear gaps left alone)', async () => {
    const bad = [];
    const b64 = await ss(`(async () => {
      await exporterLoad();
      const T = THREE, g = new T.SphereGeometry(0.5, 128, 96).toNonIndexed(), p = g.attributes.position, uv = g.attributes.uv, n = p.count, S = 512;
      // each triangle's piece: 16 x 8 by where it is on the sphere; within its piece the coordinates bent into waves, so
      // its outline in the picture is wavy (as a scan's pieces are), 6 px of black round each piece
      const cell = (u, v) => [Math.min(15, Math.floor(u * 16)), Math.min(7, Math.floor(v * 8))];
      const map = (u, v, cu, cv) => { const a = u * 16 - cu, b = v * 8 - cv, x = a + 0.12 * Math.sin(3 * Math.PI * b), y = b + 0.12 * Math.sin(3 * Math.PI * a); return [(cu * 32 + 6 + (x + 0.12) / 1.24 * 20) / S, (cv * 64 + 6 + (y + 0.12) / 1.24 * 52) / S]; };
      const out = new Float32Array(n * 2), tile = [];
      for (let t = 0; t < n; t += 3) {
        const cu = cell((uv.getX(t) + uv.getX(t + 1) + uv.getX(t + 2)) / 3, 0)[0], cv = cell(0, (uv.getY(t) + uv.getY(t + 1) + uv.getY(t + 2)) / 3)[1];
        tile.push(cu + cv * 16);
        for (let k = 0; k < 3; k++) { const m = map(uv.getX(t + k), uv.getY(t + k), cu, cv); out[(t + k) * 2] = m[0]; out[(t + k) * 2 + 1] = m[1]; }
      }
      g.setAttribute('uv', new T.BufferAttribute(out, 2));
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
      x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
      // each piece painted by its own triangles (the picture's v up, as three.js reads it), in a light colour of its own
      for (let t = 0; t < n; t += 3) {
        x.fillStyle = x.strokeStyle = 'hsl(' + (tile[t / 3] * 47 % 360) + ',70%,62%)'; x.lineWidth = 0.6; x.beginPath();
        for (let k = 0; k < 3; k++) x[k ? 'lineTo' : 'moveTo'](out[(t + k) * 2] * S, (1 - out[(t + k) * 2 + 1]) * S);
        x.closePath(); x.fill(); x.stroke();
      }
      g.deleteAttribute('normal');
      const root = new T.Group(); root.add(new T.Mesh(g, new T.MeshBasicMaterial({ name: 'scan', map: new T.CanvasTexture(cv) })));
      const ex = new T.GLTFExporter(), glb = await (ex.parseAsync ? ex.parseAsync(root, { binary: true }) : new Promise(res => ex.parse(root, res, { binary: true })));   // (r187's exporter: parse(input, onDone, onError, options))
      const u = new Uint8Array(glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s);
    })()`);
    const atlas = Buffer.from(b64, 'base64');
    await stp.route('**/scenes/test/atlas.glb*', r => r.fulfill({ body: atlas, contentType: 'model/gltf-binary' }));
    const u0 = await ss('UNDO.length');
    const id = await ss(`(setEdit(true), setFiles(STU.files.concat({ path: 'atlas.glb', bytes: ${atlas.length}, at: 7, kind: 'model' })), addModel('atlas.glb'))`);
    if (!await until(`(() => { const a = STU.items.get('${id}'); return a.model && a.a > 0.99; })()`, 30000)) { errors.push('studio: the atlas ball made in the page was not placed'); return; }
    await ss(`(select('${id}'), act('i:light', 'scan'), X.tab = 'item', renderPanes(), 0)`);
    // its black pixels as drawn (as scanned: the picture's own colours; four sides, the background left out)
    const black = obj => `(() => { const h = ${obj}, q0 = h.quaternion.clone(); let k = 0, all = 0; for (let i = 0; i < 4; i++) { h.quaternion.copy(q0).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * Math.PI / 2)); const d = thumbOf(h, 160, 160, false).getContext('2d').getImageData(0, 0, 160, 160).data; for (let j = 0; j < d.length; j += 4) { if (Math.abs(d[j] - 16) < 6 && Math.abs(d[j + 1] - 26) < 6 && Math.abs(d[j + 2] - 42) < 6) continue; all++; if (Math.max(d[j], d[j + 1], d[j + 2]) < 24) k++; } } h.quaternion.copy(q0); h.updateMatrixWorld(true); return [k, all]; })()`;
    const b0 = await ss(black(`STU.items.get('${id}').holder`));
    const own = await ss(`STU.items.get('${id}').model.meshes[0].material.map.uuid`);
    await stp.click('#pane-item [data-act="ft:open"]');
    await ss(`(ftSet(0.1, true), 0)`);
    if (!await until(`!!FT.pv && FT.pv.keep === 0.1 && !FT.busy && !!FT.fill`, 60000)) { bad.push('no preview at 10 %: ' + JSON.stringify(await ss('STUDIO.state().lite.ft'))); }
    const f1 = await ss('STUDIO.state().lite.ft.fill'), bF = await ss(black(`STU.items.get('${id}').holder`));
    // the same preview without the fill: its picture as it is
    await ss(`(window.__fill = FT.fill, ftFillHide(), 0)`);
    const bN = await ss(black(`STU.items.get('${id}').holder`)), mapNo = await ss(`STU.items.get('${id}').model.meshes[0].material.map.uuid`);
    await ss(`(ftFillShow(STU.items.get('${id}')), 0)`);
    const card = await stp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
    if (!f1 || f1.n !== 1 || f1.again || !f1.shown || f1.err || mapNo !== own) bad.push('the preview\'s fill: ' + JSON.stringify({ f1, own: mapNo === own }));
    if (b0[0] > b0[1] * 0.002 || bN[0] < 40 || bF[0] * 4 > bN[0] || bF[0] > b0[0] + bN[0] / 10) bad.push('black pixels (all its triangles, 10 % without the fill, 10 % filled): ' + JSON.stringify({ b0, bN, bF }));
    if (!/Its picture is shown with the gaps between its pieces filled with the colours round them, as Save fills it: no black seams\./.test(card)) bad.push('the card with the fill shown: ' + card.slice(0, 600));
    // another share: the fill worked out once (the same), shown again
    await ss(`(ftSet(0.2, true), 0)`);
    await until(`!!FT.pv && FT.pv.keep === 0.2 && !FT.busy`, 60000);
    if (!await ss(`FT.fill === window.__fill && FT.fsw.length > 0 && STU.items.get('${id}').model.meshes[0].material.map !== null && STU.items.get('${id}').model.meshes[0].material.map.uuid !== '${own}'`)) bad.push('the fill was not kept for another share: ' + JSON.stringify(await ss('STUDIO.state().lite.ft')));
    // Save at 10 % (no relay: downloaded): the GLB's record says it is filled; drawn, far fewer black pixels than the
    // converter's own GLB at 10 % made without the fill
    await ss(`(ftSet(0.1, true), 0)`);
    await until(`!!FT.pv && FT.pv.keep === 0.1 && !FT.busy`, 60000);
    const dl = stp.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await ss(`(renderPanes(), 0)`);
    await stp.click('#pane-item [data-act="ft:save"]');
    const d = await dl;
    await until(`!CV.busy && !FT.saving`, 60000);
    const g = await ss(`(async () => {
      const L = STUDIO.lastGLB, out = { ok: L.ok, rec: L.record, notes: L.notes, ft: FT.id, fill: !!FT.fill, map: STU.items.get('${id}').model.meshes[0].material.map.uuid === '${own}' };
      const draw = async glb => { const back = await new Promise((res, rej) => new THREE.GLTFLoader().parse(glb.slice(0), '', res, rej)), h = new THREE.Group(); back.scene.traverse(o => { if (o.isMesh) o.material = new THREE.MeshBasicMaterial({ map: o.material.map }); }); h.add(back.scene); window.__h = h; const r = ${black('window.__h')}; CONV.disposeTree(back.scene); return r; };
      out.b = await draw(L.glb);
      // (the converter's GLB at 10 % without the fill, from the same file)
      const m = await CONV.load({ ext: 'glb', data: await (await fetch(fileUrl('atlas.glb'))).arrayBuffer(), base: '', name: 'atlas', maxTex: 4096, url: u => u });
      const r = await CONV.toGLB(m, { name: 'atlas', keep: 0.1, fill: false });
      CONV.disposeTree(m.root);
      out.bNo = await draw(r.glb); out.recNo = r.record;
      return out;
    })()`);
    if (!d || d.suggestedFilename() !== 'atlas.glb' || !g.ok || g.rec.fill !== 1 || !g.rec.tris || g.rec.tris.keep !== 0.1 || g.recNo.fill || g.ft || g.fill || !g.map || !g.notes.some(n => /^texture gaps filled: its picture \(\d+ % of it used by its triangles\)/.test(n))) bad.push('Save (downloaded): ' + JSON.stringify(Object.assign({ name: d && d.suggestedFilename() }, g)).slice(0, 700));
    if (g.bNo[0] < 40 || g.b[0] * 4 > g.bNo[0]) bad.push('black pixels in the saved GLB (filled, and without the fill): ' + JSON.stringify({ b: g.b, bNo: g.bNo }));
    // that GLB placed: its card says so; Fewer triangles on it fills nothing again (its picture is filled)
    const lite = Buffer.from(await ss(`(() => { const u = new Uint8Array(STUDIO.lastGLB.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
    await stp.route('**/scenes/test/models/atlas.glb*', r => r.fulfill({ body: lite, contentType: 'model/gltf-binary' }));
    const id2 = await ss(`(setFiles(STU.files.concat({ path: 'models/atlas.glb', bytes: ${lite.length}, at: 8, kind: 'model' })), addModel('models/atlas.glb'))`);
    if (!await until(`(() => { const a = STU.items.get('${id2}'); return !!a.model && a.E.state === 'ready'; })()`, 30000)) bad.push('the filled GLB was not placed');
    else {
      await ss(`(select('${id2}'), X.tab = 'item', renderPanes(), 0)`);
      const c2 = await stp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
      if (!/Textures: the gaps between the pieces of its picture are filled with the colours round them \(in this GLB\), so it shows no black seams when made lighter\./.test(c2)) bad.push('the filled GLB\'s card: ' + c2.slice(0, 600));
      await stp.click('#pane-item [data-act="ft:open"]');
      await until(`!!FT.pv && !FT.busy && !!FT.fill`, 60000);
      const f2 = await ss('STUDIO.state().lite.ft.fill');
      if (!f2 || f2.n !== 0 || f2.again !== 1 || f2.shown) bad.push('the filled GLB filled again: ' + JSON.stringify(f2));
      await stp.click('#pane-item [data-act="ft:cancel"]');
    }
    // a picture that tiles (texture coordinates 0 to 4, repeating) is left alone, as is one the model nearly all uses
    const tl = await ss(`(async () => {
      const T = THREE, cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
      x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#e0c040'; x.fillRect(8, 8, 24, 24);
      const g = new T.PlaneGeometry(1, 1, 8, 8), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 4);
      const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping;
      const root = new T.Group(); root.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: t })));
      const r = await CONV.fillModel(root), px = x.getImageData(48, 48, 1, 1).data;
      const t2 = new T.CanvasTexture(cv), root2 = new T.Group(); root2.add(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t2 })));
      const r2 = await CONV.fillModel(root2);
      return { n: r.list.length, why: r.why, px: [...px], n2: r2.list.length, why2: r2.why, same: root.children[0].material.map.image === cv };
    })()`);
    if (tl.n || !tl.why.includes('a picture repeats across the model (tiles)') || tl.px.slice(0, 3).join() !== '0,0,0' || !tl.same || tl.n2 || !tl.why2.includes('a picture is nearly all used')) bad.push('a picture that tiles, or one nearly all used: ' + JSON.stringify(tl));
    // a picture drawn down (by the converter's own reading, 4 times here: CONV.picture with a max) has the rims of its
    // pieces taken back and filled too: beside the piece nothing darker than a tenth below its colour; drawn down the
    // same way by hand (the converter not told), the dark rim copied outwards. A see-through picture whose gaps are clear
    // is left as it is and said (a canvas keeps no colour there); one whose gaps are opaque black is filled, its alpha kept
    const dn = await ss(`(async () => {
      const T = THREE, out = {}, S = 256, big = document.createElement('canvas'); big.width = big.height = S; const bx = big.getContext('2d');
      bx.fillStyle = '#000'; bx.fillRect(0, 0, S, S); bx.fillStyle = 'rgb(200,160,60)'; bx.fillRect(66, 66, 124, 124);
      const url = await new Promise(res => big.toBlob(b => res(URL.createObjectURL(b)), 'image/png'));
      const plane = img => { const g = new T.PlaneGeometry(1, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (66 + uv.getX(i) * 124) / S, (66 + uv.getY(i) * 124) / S); const r = new T.Group(); r.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: new T.CanvasTexture(img) }))); return r; };
      const darkest = async img => {
        const root = plane(img), r = await CONV.fillModel(root), d = root.children[0].material.map.image.getContext('2d').getImageData(0, 0, 64, 64).data;
        let m = 1;
        for (const y of [24, 32, 40]) for (const x of [12, 13, 14, 15, 16, 17, 18, 45, 46, 47, 48, 49, 50, 51]) for (const [i, j] of [[x, y], [y, x]]) { const p = (j * 64 + i) * 4; m = Math.min(m, d[p] / 200, d[p + 1] / 160, d[p + 2] / 60); }
        return { m: Math.round(m * 100) / 100, n: r.list.length, rim: r.list[0] && r.list[0].rim };
      };
      const said = await CONV.picture(url, { max: 64, ext: 'png' }), hand = document.createElement('canvas'); hand.width = hand.height = 64;
      const hx = hand.getContext('2d'); hx.imageSmoothingQuality = 'high'; hx.drawImage(big, 0, 0, 64, 64);
      out.said = await darkest(said); out.hand = await darkest(hand);
      URL.revokeObjectURL(url);
      const seeThrough = async clear => {
        const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
        if (!clear) { x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); }
        x.fillStyle = 'rgba(40,170,220,0.8)'; x.fillRect(16, 16, 32, 32);
        const g = new T.PlaneGeometry(1, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.25 + uv.getX(i) * 0.5, 0.25 + uv.getY(i) * 0.5);
        const root = new T.Group(); root.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true })));
        const r = await CONV.fillModel(root), d = root.children[0].material.map.image.getContext('2d').getImageData(10, 32, 1, 1).data;
        return { n: r.list.length, why: r.why, px: [...d] };
      };
      out.clear = await seeThrough(true); out.opaque = await seeThrough(false);
      return out;
    })()`);
    if (dn.said.n !== 1 || !(dn.said.rim > 0) || dn.said.m < 0.9 || dn.hand.n !== 1 || dn.hand.rim || dn.hand.m > 0.75) bad.push('a picture drawn down 4 times (by the converter, by hand): ' + JSON.stringify({ said: dn.said, hand: dn.hand }));
    if (dn.clear.n || !dn.clear.why.includes('a see-through picture whose gaps are clear (no colour can be kept where nothing shows)') || dn.opaque.n !== 1 || dn.opaque.px[3] !== 255 || Math.max(...dn.opaque.px.slice(0, 3)) < 100) bad.push('a see-through picture (gaps clear, gaps opaque): ' + JSON.stringify({ clear: dn.clear, opaque: dn.opaque }));
    // back as it was
    while (await ss('UNDO.length') > u0) await ss('undo()');
    await ss(`(setFiles(STU.files.filter(f => f.path !== 'atlas.glb' && f.path !== 'models/atlas.glb')), select(''), X.tab = 'scene', renderPanes(), 0)`);
    await stp.unroute('**/scenes/test/atlas.glb*');
    await stp.unroute('**/scenes/test/models/atlas.glb*');
    if (await ss('STU.items.size') !== 4 || await ss('unsaved()')) bad.push('the layout did not come back after the fill');
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: the headset panels\' panes, its Stories screen, and Download', async () => {
    const bad = await ss(`(() => {
      const out = [], want = { scene: ['edit', 'scene:test', 'load'], add: ['add:box.glb', 'add:figure.fbx', 'adds:tone.wav', 'cube'], item: ['light:scan', 'anim:once', 'turn', 'stand', 'del'], items: ['sel:box001', 'sel:cube01', 'sel:snd001'] };
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      setEdit(true); select('box001'); XR.on = true;
      for (const tab of Object.keys(want)) {
        // (every button the pane draws, scrolled through: an object's card is taller than the panel since it lists its
        // cut-outs)
        X.tab = tab; X.scroll = {}; draw();
        const seen = new Set();
        for (let off = 0; off < 8000; off += 150) { X.scroll[tab] = off; draw(); for (const r of XR.main.regions) seen.add(r.id); }
        X.scroll = {}; draw();
        const ids = [...seen], miss = want[tab].filter(i => !ids.includes(i));
        if (miss.length) out.push('the headset\\'s ' + tab + ' pane lacks ' + miss.join(', ') + ' (' + ids.join(' ') + ')');
        if (ids.some(i => i === 'download' || i === 'upload' || i.startsWith('tc:'))) out.push('the headset\\'s ' + tab + ' pane has the page\\'s own buttons');
        if (ids.includes('exit')) out.push('Exit is on the panel (it belongs in the menu)');
        if (ids.includes('tab:upload') || ids.some(i => i === 'convert' || i === 'convertAll')) out.push('the headset\\'s ' + tab + ' pane has the Upload tab or Convert (the page\\'s own)');
      }
      // a button on the headset's pane works as the page's
      X.tab = 'item'; draw();
      const r = XR.main.regions.find(q => q.id === 'light:scan'); if (r) r.fn();
      if (STU.items.get('box001').rec.light !== 'scan') out.push('the headset\\'s As scanned did not set the box\\'s light');
      undo(); select('');
      // the headset's Stories screen, as every story's: the shell's since v270 (hosted, in a session: the home block), none of its own
      const was = XR.inStory; XR.stories = true; XR.inStory = true; xrUpdate(storyState(0)); draw();
      try { ${STORY_NO_CARDS} } catch (e) { out.push(e.message); }
      XR.inStory = was; XR.stories = false; XR.on = false; XR.landShown = false; HOST.setUrl(false); GL.world.visible = true; for (const P of XR.panels) P.mesh.visible = false; X.tab = 'scene'; renderPanes();
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
    await stp.click('#pane-scene [data-act="download"]');
    const d = JSON.parse(await ss('STUDIO.download') || 'null');
    if (!d || d.studio !== 1 || d.scene !== 'test' || d.objects.length !== 2 || d.cubes.length !== 1 || d.sounds.length !== 1 || d.cubes[0].show.join() !== 'fig001,snd001') errors.push('studio: Download did not give the layout: ' + JSON.stringify(d).slice(0, 300));
    // #studio&upload (where the relay's /upload sends people) opens the Upload pane
    await stp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&upload');
    await stp.reload();
    await stp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`X.tab === 'upload' && !!document.querySelector('#pane-upload.on .stu-drop')`, 10000)) errors.push('studio: #studio&upload did not open the Upload pane: ' + await ss('X.tab'));
    await stp.close();
  });
}
