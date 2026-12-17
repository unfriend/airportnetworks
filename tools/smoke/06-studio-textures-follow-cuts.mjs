import { base, block, browser, errors, step } from './head.mjs';
// The studio's textures (tools/studio/SPEC.md, "Textures: found, added, converted"), on a page of its own: the second test
// scene, tools/studio/test/scenes/textures (made by tools/studio/test/make.mjs), every model placed: the ladder's rungs
// (a TIFF by its path, a PSD in an FBX by its name, a TGA named and a TIFF there, a DDS of a similar name), TIFF, PSD and
// DDS read in the page with the pixels they were made from (tools/studio/test/pictures.mjs), a refused picture's
// sentence, the card's lines; the card's Use and Choose (a stubbed chooser) converting at once to a GLB whose record has
// tex and that loads back textured, the object switched to it where it stands; Add a texture on an untextured model
// with UVs; roughness and metalness packed into one; a bump made a normal map; the Upload pane's plan ('only', 'ext',
// 'similar', a picture dropped onto a row, Not this and Use) and its GLBs (no relay: downloads); the headset's lines
block('studio textures', async () => {
  const { PX } = await import('../studio/test/pictures.mjs');
  const txp = await browser.newPage({ viewport: { width: 1280, height: 760 }, acceptDownloads: true });
  txp.on('pageerror', e => errors.push('studio textures: ' + (e.stack || e.message)));
  txp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio textures: ' + m.text()); });
  const ss = s => txp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => txp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const T_DIR = 'tools/studio/test/scenes/textures/';
  const MODELS = ['crate.obj', 'panel.fbx', 'brick.obj', 'stone.obj', 'rust.obj', 'broken.obj', 'plain.obj'];
  const idOf = f => ss(`([...STU.items.values()].find(it => it.rec.file === ${JSON.stringify(f)}) || {}).id || ''`);
  const card = async f => { await ss(`(select(${JSON.stringify(await idOf(f))}), X.tab = 'item', renderPanes(), 0)`); return txp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' ')); };
  // the GLB made last (STUDIO.lastGLB): its record, its materials' pictures, and loaded back
  const lastGLB = () => ss(`(async () => {
    const L = STUDIO.lastGLB; if (!L) return null;
    const j = CONV.glbJSON(L.glb), back = await new Promise((res, rej) => new THREE.GLTFLoader().parse(L.glb.slice(0), '', res, rej)), mats = [];
    back.scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) mats.push({ map: !!m.map, normal: !!m.normalMap, rm: !!m.roughnessMap && m.roughnessMap === m.metalnessMap, ao: !!m.aoMap }); });
    return { ok: L.ok, why: L.why, notes: L.notes, rec: j.asset.extras.studio, mats, mdefs: j.materials };
  })()`);
  const waitConv = () => until(`!CV.busy && !!STUDIO.lastGLB`, 60000);
  await step('studio textures: the ladder (path, name, another kind, similar words), TIFF, PSD in an FBX and DDS read in the page with their pixels, a refusal\'s sentence, the card\'s lines', async () => {
    await txp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=textures&edit');
    await txp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STU.scene === 'textures' && STU.listing === 'ok'`, 30000)) { errors.push('studio textures: the textures scene did not open: ' + JSON.stringify(await ss('STUDIO.state()')).slice(0, 300)); return; }
    await ss(`(${JSON.stringify(MODELS)}.forEach(f => addModel(f)), 0)`);
    if (!await until(`LIB.size === 7 && [...LIB.values()].every(E => E.state === 'ready' || E.state === 'failed')`, 60000)) { errors.push('studio textures: the models did not load'); return; }
    const M = await ss('STUDIO.state().models'), bad = [];
    const want = {
      'crate.obj': { found: { 'wood.tif': ['tex/wood.tif', 'path'], 'crate_height.png': ['crate_height.png', 'path'] }, decoded: ['wood.tif TIFF'], missing: [] },
      'panel.fbx': { found: { 'Panel_Albedo.PSD': ['panel_albedo.psd', 'name'], 'panel_nrm.dds': ['panel_nrm.dds', 'path'] }, decoded: ['Panel_Albedo.PSD PSD (Photoshop)', 'panel_nrm.dds DDS (DirectX)'], missing: [] },
      'brick.obj': { found: { 'brick.tga': ['brick.tif', 'ext'] }, decoded: ['brick.tga TIFF'], missing: [] },
      'stone.obj': { found: { 'stone_diffuse.jpg': ['Stone-BaseColor.dds', 'similar'] }, decoded: ['stone_diffuse.jpg DDS (DirectX)'], missing: [] },
      'rust.obj': { found: {}, decoded: [], missing: ['rust_old.png'] },
      'broken.obj': { found: { 'broken.tif': ['broken.tif', 'path'] }, decoded: [], missing: ['broken.tif'], why: { 'broken.tif': 'a TIFF compressed with JPEG: save it as PNG' } },
      'plain.obj': { found: {}, decoded: [], missing: [] },
    };
    for (const [f, w] of Object.entries(want)) {
      const m = M[f], got = m && { found: Object.fromEntries(Object.entries(m.found).map(([k, v]) => [k, [v.path, v.how]])), decoded: m.decoded.map(d => d.name + ' ' + d.fmt), missing: m.missing };
      if (!m || m.state !== 'ready' || JSON.stringify(got) !== JSON.stringify({ found: w.found, decoded: w.decoded, missing: w.missing }) || (w.why && JSON.stringify(m.why) !== JSON.stringify(w.why))) bad.push(`${f}: ${JSON.stringify(m && Object.assign(got, { state: m.state, why: m.why }))}`);
    }
    if (!M['panel.fbx'] || JSON.stringify(M['panel.fbx'].mats) !== '[{"key":"panel","name":"panel","uv":true,"slots":["map","normalMap"],"meshes":["panel"]}]' || JSON.stringify(M['plain.obj'].mats) !== '[{"key":0,"name":"","uv":true,"slots":[],"meshes":["plain"]}]') bad.push('the materials: ' + JSON.stringify([M['panel.fbx'] && M['panel.fbx'].mats, M['plain.obj'] && M['plain.obj'].mats]));
    // the pictures as the page shows them: sampled from each texture's picture against the pixels it was made from
    const pts = [[1, 2], [9, 14], [17, 5], [23, 22], [30, 30]];
    const sample = (f, key) => ss(`(() => { const E = LIB.get(${JSON.stringify(f)}); let t = null; E.root.traverse(o => { for (const m of [].concat(o.material || [])) if (m[${JSON.stringify(key)}]) t = m[${JSON.stringify(key)}]; });
      if (!t || !t.image) return null; const i = t.image, c = document.createElement('canvas'); c.width = i.naturalWidth || i.width; c.height = i.naturalHeight || i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
      return { w: c.width, pts: ${JSON.stringify(pts)}.filter(p => p[0] < c.width && p[1] < c.height).map(p => [p, [...x.getImageData(p[0], p[1], 1, 1).data]]) }; })()`);
    for (const [f, key, px, tol, name] of [['crate.obj', 'map', PX.wood, 3, 'the TIFF (LZW)'], ['brick.obj', 'map', PX.brick, 4, 'the TIFF (PackBits, alpha) for a TGA name'], ['panel.fbx', 'map', PX.panel, 6, 'the PSD in the FBX'], ['stone.obj', 'map', PX.stone, 24, 'the DDS (DXT1)'], ['panel.fbx', 'normalMap', PX.bumps, 6, 'the DDS (BC5) normal map']]) {
      const s = await sample(f, key);
      if (!s || !s.pts.length) { bad.push(`${name}: no picture on ${f}'s ${key}`); continue; }
      const worst = Math.max(...s.pts.map(([p, v]) => Math.max(...px(p[0], p[1]).map((c, k) => Math.abs(c - v[k])))));
      if (worst > tol) bad.push(`${name}: its pixels are up to ${worst} off (${JSON.stringify(s.pts.map(([p, v]) => [p, v, px(p[0], p[1])]))})`);
    }
    // the cards
    const cs = {};
    for (const f of MODELS) cs[f] = await card(f);
    const expect = [
      ['brick.obj', /Texture brick\.tga: using brick\.tif, the same name as a TIFF\./], ['stone.obj', /Texture stone_diffuse\.jpg: using Stone-BaseColor\.dds, a picture of a similar name\./],
      ['panel.fbx', /Texture Panel_Albedo\.PSD: read from its PSD \(Photoshop\) file in the page/], ['crate.obj', /Texture wood\.tif: read from its TIFF file/],
      ['broken.obj', /Missing texture broken\.tif: a TIFF compressed with JPEG: save it as PNG\./], ['rust.obj', /Missing texture rust_old\.png: put it in the scene's folder, or pick a picture for it here\.Use paint\.png.*Choose a picture\.\.\./],
      ['plain.obj', /TexturesAdd a texture\.\.\./],
    ];
    for (const [f, re] of expect) if (!re.test(cs[f])) bad.push(`${f}'s card: ${cs[f].slice(0, 500)}`);
    if (/Texture .*: using|read from its/.test(cs['rust.obj'])) bad.push('the rust\'s card says it found what it did not: ' + cs['rust.obj'].slice(0, 300));
    if (bad.length) errors.push(...bad.map(b => 'studio textures: ' + b));
  });
  await step('studio textures: the card\'s Use and Choose convert at once (a GLB with tex in its record, loading back textured, switched where it stands), Add a texture, roughness and metalness packed, a bump made a normal map', async () => {
    const bad = [];
    // Use: the rust's missing picture from the scene (no relay: the GLB downloaded)
    await card('rust.obj');
    let dl = txp.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await ss('(STUDIO.lastGLB = null, 0)');
    await txp.click('#pane-item [data-act="tex:use"][data-v*="paint.png"]');
    let d = await dl;
    await waitConv();
    let g = await lastGLB();
    if (!d || d.suggestedFilename() !== 'rust.glb' || !g || !g.ok || JSON.stringify(g.rec.tex) !== '[{"name":"rust_old.png","mat":"","slot":"","from":"paint.png","how":"chosen"}]' || !g.mats.length || !g.mats.every(m => m.map) || g.rec.from !== 'rust.obj')
      bad.push('Use paint.png for rust_old.png: ' + JSON.stringify({ dl: d && d.suggestedFilename(), g: g && { ok: g.ok, why: g.why, rec: g.rec, mats: g.mats } }));
    if (!/rust\.obj converted .* downloaded as rust\.glb/.test(await ss('CV.note'))) bad.push('the note after Use: ' + await ss('CV.note'));
    // the GLB served as models/rust.glb, the placed rust switched to it, its corners where they were (1 mm)
    const bytes = Buffer.from(await ss(`(() => { const u = new Uint8Array(STUDIO.lastGLB.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
    await txp.route('**/scenes/textures/models/rust.glb*', route => route.fulfill({ body: bytes, contentType: 'model/gltf-binary' }));
    const rid = await idOf('rust.obj');
    const corners = `(() => { const it = STU.items.get('${rid}'), b = it.E.info.box, M = new THREE.Matrix4().compose(new THREE.Vector3().fromArray(it.rec.p), new THREE.Quaternion().fromArray(it.rec.q), new THREE.Vector3().setScalar(it.rec.s)), out = [];
      for (let k = 0; k < 8; k++) out.push(new THREE.Vector3(k & 1 ? b[1][0] : b[0][0], k & 2 ? b[1][1] : b[0][1], k & 4 ? b[1][2] : b[0][2]).applyMatrix4(M).toArray()); return out; })()`;
    const c0 = await ss(corners);
    await ss(`(setFiles(STU.files.concat({ path: 'models/rust.glb', bytes: ${bytes.length}, at: 9, kind: 'model' })), GLBREC.set('models/rust.glb', { at: 9, rec: CONV.glbRecord({ asset: { extras: { studio: STUDIO.lastGLB.record } } }), p: null }), switchToGLB('rust.obj', 'models/rust.glb', STUDIO.lastGLB.record))`);
    if (!await until(`(() => { const it = STU.items.get('${rid}'); return it.rec.file === 'models/rust.glb' && it.E && it.E.state === 'ready' && !!it.model; })()`, 30000)) bad.push('the rust did not switch to its GLB');
    else {
      const c1 = await ss(corners), worst = Math.max(...c0.map(p => Math.min(...c1.map(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])))));
      const rc = await card('models/rust.glb');
      if (worst > 0.001 || !/Texture rust_old\.png: paint\.png, chosen by hand \(in this GLB\)\./.test(rc) || /Missing texture/.test(rc)) bad.push('switched: ' + JSON.stringify({ worst, card: rc.slice(0, 400) }));
      const tx = await ss(`(() => { let n = 0; STU.items.get('${rid}').E.root.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => m.map)) n++; }); return n; })()`);
      if (!tx) bad.push('the switched rust shows no picture');
    }
    await ss('undo()');
    await ss(`(setFiles(STU.files.filter(f => f.path !== 'models/rust.glb')), GLBREC.delete('models/rust.glb'), 0)`);
    await txp.unroute('**/scenes/textures/models/rust.glb*');
    // Choose a picture... (the chooser stubbed with a file from this computer): used from memory, recorded as originals/
    await card('rust.obj');
    await ss('(STUDIO.lastGLB = null, 0)');
    dl = txp.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    txp.once('filechooser', () => {});
    await ss(`(act('tex:choose', JSON.stringify(['${rid}', 'rust_old.png'])), 0)`);
    await txp.setInputFiles('#stuTex', T_DIR + 'tex/glass.dds');
    d = await dl;
    await waitConv();
    g = await lastGLB();
    if (!d || !g || !g.ok || JSON.stringify(g.rec.tex) !== '[{"name":"rust_old.png","mat":"","slot":"","from":"originals/glass.dds","how":"chosen"}]' || !g.mats.every(m => m.map)) bad.push('Choose a picture (glass.dds): ' + JSON.stringify(g && { ok: g.ok, why: g.why, rec: g.rec, mats: g.mats }));
    // Add a texture on the plain box (texture coordinates, no material): a picture of the scene, its slot by its name
    await card('plain.obj');
    await txp.click('#pane-item [data-act="tex:add"]');
    await txp.click('#pane-item [data-act="tex:pick"][data-v="tex/rough.tif"]');
    await until(`X.texAdd && X.texAdd.slot === 'roughnessMap'`, 5000);
    const pend = await txp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
    if (!/Adding rough\.tifOnmaterial 1AsColourNormalRoughnessMetalnessOcclusionGlowOpacityPacked \(ORM\)Add and convertCancel/.test(pend)) bad.push('the pending block: ' + pend.slice(0, 500));
    if (await ss(`document.querySelector('#pane-item [data-act="tex:slot"][data-v="roughnessMap"]').getAttribute('aria-pressed')`) !== 'true') bad.push('Roughness is not preselected for rough.tif');
    await txp.click('#pane-item [data-act="tex:slot"][data-v="map"]');
    await ss('(STUDIO.lastGLB = null, 0)');
    await txp.click('#pane-item [data-act="tex:go"]');
    await waitConv();
    g = await lastGLB();
    if (!g || !g.ok || JSON.stringify(g.rec.tex) !== '[{"name":"","mat":0,"slot":"map","from":"tex/rough.tif","how":"chosen"}]' || !g.mats.every(m => m.map)) bad.push('Add a texture (Colour): ' + JSON.stringify(g && { ok: g.ok, why: g.why, rec: g.rec, mats: g.mats }));
    // a picture on a model without texture coordinates is refused with its sentence (the converter's own words)
    const nouv = await ss(`(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); const root = new THREE.Group(); root.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: 'bare' }))); return CONV.addTextures(root, [{ mat: 'bare', slot: 'map', image: document.createElement('canvas') }], {}).why.join(); })()`);
    if (nouv !== 'bare: it has no texture coordinates (UVs), so a picture cannot be laid on it') bad.push('no UVs: ' + nouv);
    // roughness and metalness, two pictures, packed into one (green and blue), as glTF keeps them
    const rm = await ss(`(async () => {
      const root = new THREE.Group(), mt = new THREE.MeshPhongMaterial({ name: 'rm' }); root.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mt));
      const pic = p => CONV.picture(fileUrl(p, true), { ext: extOf(p) });
      const d = CONV.addTextures(root, [{ mat: 'rm', slot: 'roughnessMap', image: await pic('tex/rough.tif') }, { mat: 'rm', slot: 'metalnessMap', image: await pic('tex/glass.dds') }], {});
      const r = await CONV.toGLB({ root, clips: [], guess: { unit: 100, up: 1, sign: 1, read: true, gltf: true }, ext: 'glb', missing: [] }, { name: 'rm', from: 'rm.glb', maxTex: 512 });
      const j = CONV.glbJSON(r.glb), back = await new Promise((res, rej) => new THREE.GLTFLoader().parse(r.glb.slice(0), '', res, rej));
      let m = null; back.scene.traverse(o => { if (o.isMesh) m = o.material; });
      const i = m && m.roughnessMap && m.roughnessMap.image, c = document.createElement('canvas'); c.width = 16; c.height = 16; const x = c.getContext('2d'); if (i) x.drawImage(i, 0, 0, 16, 16);
      return { done: d.done, ok: r.ok, notes: r.notes.filter(n => /packed/.test(n)), def: j.materials[0].pbrMetallicRoughness, same: !!m && m.roughnessMap === m.metalnessMap, px: i ? [...x.getImageData(5, 3, 1, 1).data] : null };
    })()`);
    // (the GLB keeps the picture upside down, as glTF does for a model whose pictures three.js turns over: at (5, 3) is
    // rough.tif's (5, 12); glass.dds's blue is 220 throughout)
    if (!rm || rm.done !== 2 || !rm.ok || !rm.same || !rm.def.metallicRoughnessTexture || rm.def.metallicFactor !== 1 || rm.def.roughnessFactor !== 1 || !rm.notes.length || Math.abs(rm.px[1] - (PX.rough(5, 12)[0] >> 8)) > 12 || Math.abs(rm.px[2] - 220) > 14)
      bad.push('roughness and metalness packed: ' + JSON.stringify(rm));
    // the crate converted: its bump (MTL bump -bm 2) made a normal map
    await card('crate.obj');
    await ss('(STUDIO.lastGLB = null, 0)');
    await txp.click('#pane-item [data-act="convert"]');
    await waitConv();
    g = await lastGLB();
    if (!g || !g.ok || !g.mats.every(m => m.map && m.normal) || !g.notes.some(n => /bump map made a normal map/.test(n)) || !g.mdefs[0].normalTexture) bad.push('a bump made a normal map: ' + JSON.stringify(g && { ok: g.ok, why: g.why, notes: g.notes, mats: g.mats }));
    await ss(`(select(''), X.texAdd = null, 0)`);
    if (bad.length) errors.push(...bad.map(b => 'studio textures: ' + b));
  });
  await step('studio textures: the Upload pane\'s plan (the only picture left over, another kind of picture, similar words, a picture dropped onto a row, Not this and Use) and its GLBs', async () => {
    const bad = [];
    await ss(`(X.tab = 'upload', renderPanes(), 0)`);
    await ss(`(async () => { const get = async q => new File([await (await fetch(${JSON.stringify(T_DIR)} + q)).arrayBuffer()], q.split('/').pop());
      upTake(await Promise.all(['rust.obj', 'rust.mtl', 'paint.png', 'brick.obj', 'brick.mtl', 'brick.tif', 'plain.obj', 'stone.obj', 'stone.mtl', 'Stone-BaseColor.dds'].map(async q => ({ path: 'drop/' + q, file: await get(q) })))); return 0; })()`);
    if (!await until(`!UP.planning && UP.rows.length === 4`, 20000)) { errors.push('studio textures: no plan: ' + JSON.stringify(await ss('STUDIO.state().upload')).slice(0, 400)); return; }
    let rows = await ss(`STUDIO.state().upload.rows.map(r => [r.title, r.src.join('+'), JSON.stringify(r.tex)])`);
    const want = [['drop/rust.obj', 'drop/rust.obj+drop/rust.mtl+drop/paint.png', '[["rust_old.png","drop/paint.png","only"]]'], ['drop/brick.obj', 'drop/brick.obj+drop/brick.mtl+drop/brick.tif', '[["brick.tga","drop/brick.tif","ext"]]'],
      ['drop/plain.obj', 'drop/plain.obj', '[]'], ['drop/stone.obj', 'drop/stone.obj+drop/stone.mtl+drop/Stone-BaseColor.dds', '[["stone_diffuse.jpg","drop/Stone-BaseColor.dds","similar"]]']];
    if (JSON.stringify(rows) !== JSON.stringify(want)) bad.push('the plan: ' + JSON.stringify(rows));
    await ss('(renderPanes(), 0)');
    const plan = await txp.evaluate(() => document.querySelector('#pane-upload .stu-plan').textContent.replace(/\s+/g, ' '));
    if (!/Texture rust_old\.png: drop\/paint\.png \(the only picture left over\)/.test(plan) || !/Texture brick\.tga: drop\/brick\.tif \(the same name as another kind of picture\)/.test(plan) || !/Texture stone_diffuse\.jpg: drop\/Stone-BaseColor\.dds \(a picture of a similar name\)/.test(plan)) bad.push('the plan\'s words: ' + plan.slice(0, 700));
    // Not this: the rust's picture left over again (a row of its own), then Use it (by hand)
    await txp.click('#pane-upload [data-act="up:unuse"]');
    await until(`UP.rows.length === 5 && UP.rows[4].kind === 'keep'`, 5000);
    await ss('(renderPanes(), 0)');
    if (!/Texture rust_old\.png: not among the filesUse paint\.pngChoose a file\.\.\./.test(await txp.evaluate(() => document.querySelector('#pane-upload .stu-plan').textContent.replace(/\s+/g, ' ')))) bad.push('Not this: ' + JSON.stringify(await ss(`STUDIO.state().upload.rows.map(r => [r.kind, r.title, JSON.stringify(r.tex)])`)));
    await txp.click('#pane-upload [data-act="up:use"]');
    await until(`UP.rows.length === 4`, 5000);
    // a picture dropped onto the plain box's row: laid on as its colour (by its name)
    const ri = await ss(`UP.rows.findIndex(r => r.main.name === 'plain.obj')`);
    await txp.evaluate(async ([ri, dir]) => { const f = new File([await (await fetch(dir + 'tex/wood.tif')).arrayBuffer()], 'wood.tif'); const dt = new DataTransfer(); dt.items.add(f); document.querySelector(`#pane-upload .stu-plan li[data-row="${ri}"]`).dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); }, [ri, T_DIR]);
    await until(`UP.rows[${ri}].adds.length === 1`, 5000);
    rows = await ss(`STUDIO.state().upload.rows.map(r => [r.title, r.src.join('+'), JSON.stringify(r.tex), JSON.stringify(r.adds), r.out.join('+')])`);
    if (rows.length !== 4 || rows[0][2] !== '[["rust_old.png","drop/paint.png","chosen"]]' || rows[2][1] !== 'drop/plain.obj+wood.tif' || rows[2][3] !== '[["wood.tif","map"]]' || rows[2][4] !== 'models/plain.glb+originals/drop/plain.obj+originals/wood.tif') bad.push('Use, and a picture dropped onto a row: ' + JSON.stringify(rows));
    // Convert (no relay): four GLBs, each with its pictures and its record
    await txp.click('#pane-upload [data-act="up:run"]');
    if (!await until(`!UP.busy && UP.ran`, 90000)) bad.push('converting did not finish');
    const out = await ss(`(async () => { renderPanes(); const out = {}; for (const a of document.querySelectorAll('#pane-upload .stu-plan a[download]')) { const n = a.getAttribute('download'), b = await (await fetch(a.href)).arrayBuffer(), j = CONV.glbJSON(b); out[n] = [JSON.stringify(j.asset.extras.studio.tex), j.materials.every(m => m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture)]; } return out; })()`);
    const wantOut = {
      'rust.glb': ['[{"name":"rust_old.png","mat":"","slot":"","from":"originals/drop/paint.png","how":"chosen"}]', true], 'brick.glb': ['[{"name":"brick.tga","mat":"","slot":"","from":"originals/drop/brick.tif","how":"ext"}]', true],
      'plain.glb': ['[{"name":"","mat":"*","slot":"map","from":"originals/wood.tif","how":"chosen"}]', true], 'stone.glb': ['[{"name":"stone_diffuse.jpg","mat":"","slot":"","from":"originals/drop/Stone-BaseColor.dds","how":"similar"}]', true],
    };
    if (JSON.stringify(out) !== JSON.stringify(wantOut)) bad.push('the GLBs made: ' + JSON.stringify(out));
    await ss(`(upClear(), X.tab = 'scene', renderPanes(), 0)`);
    if (bad.length) errors.push(...bad.map(b => 'studio textures: ' + b));
  });
  await step('studio textures: no texture buttons and nothing converted for a visitor or with editing off', async () => {
    const bad = [];
    for (const how of ['visit', 'edit off']) {
      const r = await ss(`(() => {
        const was = OPT.visit;
        if (${JSON.stringify(how)} === 'visit') OPT.visit = true; else setEdit(false);
        const it = [...STU.items.values()].find(it => it.rec.file === 'rust.obj');
        select(it.id); X.tab = 'item'; renderPanes();
        const btns = document.querySelectorAll('#pane-item [data-act^="tex:"]').length;
        STUDIO.lastGLB = null;
        act('tex:use', JSON.stringify([it.id, 'rust_old.png', 'paint.png']));
        act('tex:add', it.id);
        const r = { btns, busy: CV.busy, adding: !!X.texAdd };
        OPT.visit = was; setEdit(true); X.texAdd = null; renderPanes();
        return r;
      })()`);
      if (r.btns || r.busy || r.adding) bad.push(how + ': ' + JSON.stringify(r));
    }
    if (bad.length) errors.push(...bad.map(b => 'studio textures: ' + b));
  });
  await step('studio textures: the headset\'s card says what is missing and to add a texture on a laptop, with no buttons of the page\'s', async () => {
    const bad = await ss(`(() => {
      const out = [], draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      setEdit(true); XR.on = true;
      for (const f of ['rust.obj', 'plain.obj', 'stone.obj']) {
        select([...STU.items.values()].find(it => it.rec.file === f).id); X.tab = 'item'; X.scroll = {}; draw();
        const ids = XR.main.regions.map(r => r.id), txt = paneBlocks('item').filter(b => !b.page).map(b => b.p || '').join(' ');
        if (ids.some(i => /^tex/.test(i) || i === 'convert')) out.push(f + ': the headset\\'s card has the page\\'s buttons: ' + ids.join(' '));
        if (f !== 'stone.obj' && !/Add a texture on a laptop/.test(txt)) out.push(f + ': the headset\\'s card does not say to add a texture on a laptop: ' + txt.slice(0, 300));
        if (f === 'rust.obj' && !/Missing texture rust_old\\.png: put it in the scene's folder\\./.test(txt)) out.push('the headset\\'s rust card: ' + txt.slice(0, 300));
        if (f === 'stone.obj' && !/Texture stone_diffuse\\.jpg: using Stone-BaseColor\\.dds/.test(txt)) out.push('the headset\\'s stone card: ' + txt.slice(0, 300));
      }
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio textures: ' + b));
    await txp.close();
  });
});
// The studio's sounds that follow a model or a bone (tools/studio/SPEC.md, "Sounds that follow a model"), on a page of its
// own: the third test scene, tools/studio/test/scenes/rig (made by tools/studio/test/make.mjs: a skinned dancer whose bones
// are named in mixed conventions, Bob's box, the Z-up figure, a short voice, and Voice following her head by an FBX's
// name for it): the head bone plus its offset every frame of her clip and at three moments, the short list of bones, the
// lenient match, Bob's moving part and the whole model; attaching, Move onto it, another bone and Stop following each
// keeping it where it is (through the page's card too); carried by a pretend headset's grip; her size steps, both grips
// and the arrows' size scaling its offset; the switch to a GLB (the figure, a turn baked in, its whole model; the dancer,
// a bone) keeping it within 1 mm; her deletion (it stays, following nothing; Undo); a cube hiding her silencing it and
// showing her again starting it from its beginning; the shared state with the new fields, bad values; the headset's card
block('studio follow', async () => {
  const fop = await browser.newPage({ viewport: { width: 900, height: 560 } });
  fop.on('pageerror', e => errors.push('studio follow: ' + (e.stack || e.message)));
  fop.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio follow: ' + m.text()); });
  const ss = s => fop.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => fop.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const frames = async n => { const f0 = await fop.evaluate(() => window.__frames || 0); await fop.waitForFunction(f => window.__frames >= f, f0 + (n || 1), { timeout: 30000 }).catch(() => errors.push('studio follow: the page drew no frames')); };
  const bad = (name, list) => { if (list.length) errors.push(...list.map(b => 'studio follow: ' + b)); };
  // (in the page: where a node is in the scene's frame, and where a sound on it with offset o should be, worked out on
  // their own from the node's matrix; the scene's clock held at a moment, or let go)
  const HELP = `window.__fh = window.__fh || {
    sc: sceneClock,
    at: (nd, o) => { nd.updateWorldMatrix(true, false); const m = GL.items.matrixWorld.clone().invert().multiply(nd.matrixWorld), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); return new THREE.Vector3().fromArray(o || [0, 0, 0]).applyQuaternion(q).add(p); },
    head: () => STU.items.get('dan001').model.o.getObjectByName('mixamorigHead'),
    pos: id => STU.items.get(id).holder.getWorldPosition(new THREE.Vector3()),
  }`;
  const hold = t => ss(`(${HELP}, sceneClock = ${t === null ? 'window.__fh.sc' : `() => ${t}`}, 0)`);

  await step('studio follow: the rig scene loads; Voice, following the dancer\'s mixamorig:Head (mixamorigHead once loaded), sits at the head bone plus its offset every frame of her clip and at three moments; the short list of bones', async () => {
    await fop.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=rig&edit');
    await fop.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('dan001').model && !!STU.items.get('box001').model`, 120000)) { errors.push('studio follow: the rig scene did not load: ' + JSON.stringify(await ss('STUDIO.state()')).slice(0, 500)); return; }
    await ss(`(${HELP}, 0)`);
    const out = [];
    const r0 = await ss(`(() => { const d = STU.items.get('dan001'), B = bonesOf(d.E); return { rigged: d.E.info.rigged, kind: B.kind, slots: B.slots, n: B.list.length, rec: STU.items.get('voi001').rec, f: STUDIO.follow('voi001') }; })()`);
    if (!r0.rigged || r0.kind !== 'bone' || r0.n !== 8 || JSON.stringify(r0.slots) !== JSON.stringify([['Head', 'mixamorigHead'], ['Neck', 'mixamorigNeck'], ['Chest', 'mixamorigSpine2'], ['Hips', 'mixamorigHips'], ['Left hand', 'Bip01_L_Hand'], ['Right hand', 'Bip01_R_Hand'], ['Left foot', 'foot_l'], ['Right foot', 'foot_r']]))
      out.push('her bones and the short list: ' + JSON.stringify(r0));
    if (JSON.stringify(r0.rec) !== '{"name":"Voice","file":"voice.wav","p":[0,1.73,-1.86],"vol":1,"r":1,"loop":true,"start":"shown","on":"dan001","bone":"mixamorig:Head","o":[0,-0.03,0.14]}' || !r0.f || r0.f.node !== 'mixamorigHead') out.push('Voice as read from layout.json, and the head found by the lenient match: ' + JSON.stringify(r0));
    // every frame the page draws for 2.5 s (her clip is 2 s; software drawing is slow), and every step of 1/30 s through
    // her clip (the scene's clock held at each): the sound where her head bone and its offset put it, worked out on its own
    await ss(`(() => { const F = window.__fh; F.log = []; F.keep = itemsStep; itemsStep = (dt, now) => { F.keep(dt, now); const w = F.at(F.head(), STU.items.get('voi001').rec.o); F.log.push([w.distanceTo(F.pos('voi001')), w.toArray()]); }; return 0; })()`);
    // (and until the page has drawn one at least: a machine busy drawing in software may give it none in 2.5 s)
    await fop.waitForTimeout(2500);
    await until(`window.__fh.log.length > 0`, 15000);
    const ev = await ss(`(() => {
      const F = window.__fh, real = F.log.length, sc = sceneClock;
      for (let k = 0; k <= 60; k++) { sceneClock = () => k / 30; itemsStep(1 / 30, performance.now()); }
      sceneClock = sc; itemsStep = F.keep;
      const L = F.log; let far = 0;
      for (const a of L) for (const b of L) far = Math.max(far, Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1], a[1][2] - b[1][2]));
      return { real, n: L.length, worst: Math.max(...L.map(x => x[0])), far };
    })()`);
    if (ev.real < 1 || ev.n < 62 || ev.worst > 0.001 || ev.far < 0.5) out.push('every frame of her clip, the sound at her head bone plus its offset (within 1 mm; her head through 0.5 m or more): ' + JSON.stringify(ev));
    // at three moments of her clip (the scene's clock held there): there, and her head through more than 0.5 m
    const at3 = [];
    for (const t of [0.5, 1, 1.5]) { await hold(t); await frames(2); at3.push(await ss(`(() => { const F = window.__fh, w = F.at(F.head(), STU.items.get('voi001').rec.o); return [w.distanceTo(F.pos('voi001')), F.at(F.head()).toArray()]; })()`)); }
    await hold(null);
    const span = Math.hypot(...at3[0][1].map((v, i) => v - at3[2][1][i]));
    if (at3.some(x => x[0] > 0.001) || span < 0.5) out.push('at three moments of her clip (within 1 mm; her head through 0.5 m or more): ' + JSON.stringify({ at3, span }));
    // the lenient match: an FBX's name, the loader's tidied one, other spellings; one she lacks is not found
    const lm = await ss(`(() => { const d = STU.items.get('dan001'), h = F => nodeOf(d, F); return [h('mixamorig:Head') === h('mixamorigHead'), !!h('mixamorigHead') && h('mixamorigHead').name, h('MIXAMORIG_HEAD') === h('mixamorigHead'), h('Bip01 L Hand') && h('Bip01 L Hand').name, h('Bip01_L_Hand') === h('Bip01 L Hand'), h('mixamorig:Tail')]; })()`);
    if (JSON.stringify(lm) !== '[true,"mixamorigHead",true,"Bip01_L_Hand",true,null]') out.push('the lenient match: ' + JSON.stringify(lm));
    bad('', out);
  });

  await step('studio follow: Bob\'s box (no bones: the part its clip moves) and the whole model; attaching, Move onto it, another bone and Stop following each keep the sound where it is (the page\'s card too), each one Undo step', async () => {
    await hold(0.7); await frames(2);
    const out = [];
    // a part of Bob's box, and the dancer's whole model
    const bx = await ss(`(() => {
      const F = window.__fh, sid = addSound('voice.wav'); setRec(sid, { p: [1.5, 0.9, -2] });
      itemAct('follow', 'box001', sid); itemAct('bone', 'box', sid);
      const B = bonesOf(STU.items.get('box001').E), r = STU.items.get(sid).rec;
      return { sid, kind: B.kind, list: B.list, on: r.on, bone: r.bone, f: STUDIO.follow(sid) && STUDIO.follow(sid).node };
    })()`);
    if (bx.kind !== 'part' || bx.list.join() !== 'box' || bx.on !== 'box001' || bx.bone !== 'box' || bx.f !== 'box') out.push('Bob\'s box: its moving part offered and followed: ' + JSON.stringify(bx));
    const yb = [];
    for (const t of [0, 0.5]) { await hold(t); await frames(2); yb.push(await ss(`window.__fh.pos('${bx.sid}').y`)); }
    if (Math.abs(yb[1] - yb[0] - 0.3) > 0.002) out.push('the sound on Bob\'s box did not rise with it (0.3 m): ' + JSON.stringify(yb));
    await hold(0.7); await frames(2);
    // attach (whole model), another bone, onto it, stop: each keeps its place (or, onto it, goes there), one Undo step each
    const k = await ss(`(() => {
      const F = window.__fh, sid = addSound('voice.wav'), it = STU.items.get(sid), out = {};
      setRec(sid, { p: [0.3, 1.5, -1.7] }); itemsStep(0, performance.now());
      const u0 = UNDO.length, w = () => F.pos(sid).toArray(), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), step = () => itemsStep(0, performance.now());
      let a = w(); itemAct('follow', 'dan001', sid); step();
      out.attach = [d(a, w()), it.rec.on, it.rec.bone || '', STUDIO.follow(sid).node];
      a = w(); itemAct('bone', 'Bip01_L_Hand', sid); step();
      out.bone = [d(a, w()), it.rec.bone, STUDIO.follow(sid).node];
      itemAct('onto', null, sid); step();
      out.onto = [d(w(), F.at(STU.items.get('dan001').model.o.getObjectByName('Bip01_L_Hand')).toArray()), it.rec.o || null, d(it.rec.p, w())];
      a = w(); itemAct('unfollow', null, sid); step();
      out.stop = [d(a, w()), JSON.stringify(it.rec), d(it.rec.p, w())];
      out.undo = UNDO.length - u0;
      undo(); step(); out.back = [it.rec.on, it.rec.bone];
      out.sid = sid;
      return out;
    })()`).catch(e => ({ err: e.message }));
    if (k.err || k.attach[0] > 0.001 || k.attach[1] !== 'dan001' || k.attach[2] !== '' || k.attach[3] !== '' || k.bone[0] > 0.001 || k.bone[1] !== 'Bip01_L_Hand' || k.bone[2] !== 'Bip01_L_Hand' ||
      k.onto[0] > 1e-6 || k.onto[1] !== null || k.onto[2] > 0.001 || k.stop[0] > 0.001 || /"on"|"bone"|"o"/.test(k.stop[1]) || k.stop[2] > 0.001 || k.undo !== 4 || k.back[0] !== 'dan001' || k.back[1] !== 'Bip01_L_Hand')
      out.push('attach, another bone, onto it, stop (each where it was, within 1 mm; one Undo step each): ' + JSON.stringify(k));
    // the page's card: Follow an object..., her name in its list, then Head from the short list and More bones...
    const sid = k.sid;
    await ss(`(itemAct('unfollow', null, '${sid}'), select('${sid}'), X.tab = 'item', renderPanes(), 0)`);
    const card0 = await fop.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
    await fop.click('#pane-item [data-act="i:followPick"]');
    const picking = await ss(`[STU.follow, (renderPanes(), !!document.querySelector('#pane-item li[data-act="i:follow"][data-v="dan001"]'))]`);
    await fop.click('#pane-item li[data-act="i:follow"][data-v="dan001"]');
    await ss('(renderPanes(), 0)');
    const row = await fop.evaluate(() => [...document.querySelectorAll('#pane-item [data-act="i:bone"]')].map(b => b.textContent + '=' + b.dataset.v));
    await fop.click('#pane-item button[data-act="i:bone"][data-v="mixamorigHead"]');
    await fop.click('#pane-item [data-act="i:bones"]');
    await ss('(renderPanes(), 0)');
    const all = await fop.evaluate(() => [...document.querySelectorAll('#pane-item li[data-act="i:bone"]')].map(b => b.dataset.v));
    const card1 = await fop.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
    const lab = await ss(`(updateExtraLabels(), LBL.extra[1].txt && LBL.extra[1].txt.slice(0, 2).join(' '))`);
    const rec = await ss(`STU.items.get('${sid}').rec`);
    if (!/Follows ?nothing/.test(card0) || !/Follow an object\.\.\./.test(card0) || picking[0] !== sid || !picking[1] ||
      row.join() !== 'Whole model=,Head=mixamorigHead,Neck=mixamorigNeck,Chest=mixamorigSpine2,Hips=mixamorigHips,Left hand=Bip01_L_Hand,Right hand=Bip01_R_Hand,Left foot=foot_l,Right foot=foot_r' ||
      rec.on !== 'dan001' || rec.bone !== 'mixamorigHead' || all.length !== 8 || !/Follows ?Dancer · Head, \d+ cm from it/.test(card1) || !/Move onto it/.test(card1) || !/Stop following/.test(card1) || lab !== rec.name + ' → Dancer · Head · selected')
      out.push('the page\'s card: ' + JSON.stringify({ card0: card0.slice(0, 200), picking, row, rec, all, card1: card1.slice(0, 400), lab }));
    // the line from the speaker to her head, while editing
    await frames(2);
    const ln = await ss(`STU.items.get('${sid}').look.link.visible`);
    if (!ln) out.push('no line from the sound to her head while editing');
    await ss(`(select(''), STU.bones = '', 0)`);
    while (await ss('UNDO.length')) await ss('undo()');
    await hold(null);
    if (await ss('STU.items.size') !== 4 || await ss('unsaved()')) out.push('the layout did not come back after these checks');
    bad('', out);
  });

  await step('studio follow: carried by a pretend headset\'s grip it follows nothing until let go, then follows from where it was put; sizing her (the size steps, both grips, the page\'s arrows) keeps it at the same point on her, one Undo step each', async () => {
    await hold(0.7); await frames(2);
    const r = await ss(`(() => {
      const F = window.__fh, out = {}, it = STU.items.get('voi001'), d = STU.items.get('dan001'), step = () => itemsStep(0, performance.now());
      setEdit(true); step();
      XR.on = true; XR.clear = true; GL.world.updateMatrixWorld(true);
      const [a, b] = XR.ctrls, ctl = (c, p) => { c.src = { targetRayMode: 'tracked-pointer', handedness: c === a ? 'right' : 'left', gamepad: null }; c.g.visible = true; c.g.matrix.compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); };
      // the grip: carried 0.3 m to the side (not following meanwhile); let go, it follows her head from there
      const w0 = F.pos('voi001'), o0 = it.rec.o.slice(), u0 = UNDO.length;
      ctl(a, [w0.x, w0.y + 0.2, w0.z + 0.3]); a.hover = { kind: 'item', id: 'voi001' }; xrGrab(a, true);
      ctl(a, [w0.x + 0.3, w0.y + 0.2, w0.z + 0.3]); carry(a, 0.016); step();
      const w1 = F.pos('voi001');
      out.carried = [!!it.carry, +(w1.x - w0.x).toFixed(4), +(w1.y - w0.y).toFixed(4)];
      xrGrab(a, false); step();
      const w2 = F.pos('voi001');
      out.let = [!it.carry, +w2.distanceTo(w1).toFixed(4), it.rec.on, it.rec.bone, JSON.stringify(it.rec.o) !== JSON.stringify(o0), +F.at(F.head(), it.rec.o).distanceTo(w2).toFixed(6), UNDO.length - u0];
      undo(); step();
      // where it is on her: in her head bone's own frame (in metres at her size now)
      const on = () => { const h = F.head(); h.updateWorldMatrix(true, false); return F.pos('voi001').applyMatrix4(h.matrixWorld.clone().invert()); };
      const size = (how, fn) => { const l0 = on(), s0 = d.rec.s, oo = it.rec.o.slice(), n0 = UNDO.length; fn(); step(); const l1 = on(), k = d.rec.s / s0;
        out[how] = [k, JSON.stringify(it.rec.o) === JSON.stringify(oo.map(v => nz(r3(v * k)))) && JSON.stringify(it.rec.o) !== JSON.stringify(oo), +(l1.distanceTo(l0) * d.rec.s).toFixed(5), UNDO.length - n0];
        undo(); step(); out[how].push(d.rec.s === s0 && JSON.stringify(it.rec.o) === JSON.stringify(oo)); };
      size('steps', () => itemAct('size', 2, 'dan001'));
      size('grips', () => {
        const c = d.holder.getWorldPosition(new THREE.Vector3());
        ctl(a, [c.x - 0.1, c.y + 1, c.z]); a.hover = { kind: 'item', id: 'dan001' }; xrGrab(a, true);
        ctl(b, [c.x + 0.1, c.y + 1, c.z]); b.hover = { kind: 'item', id: 'dan001' }; xrGrab(b, true);
        const m0 = on();
        carry(a, 0.016); carry(b, 0.016);
        ctl(a, [c.x - 0.2, c.y + 1, c.z]); ctl(b, [c.x + 0.2, c.y + 1, c.z]); carry(a, 0.016); carry(b, 0.016);
        // (between the grips' writes, ten a second: her size shown ahead of her record's, the sound still on her)
        step(); out.gripsMid = [+(on().distanceTo(m0) * d.holder.scale.x).toFixed(5), +(d.holder.scale.x / d.rec.s).toFixed(3)];
        xrGrab(b, false); xrGrab(a, false);
      });
      for (const c of XR.ctrls) { c.src = null; c.g.visible = false; c.hover = null; c.grab = null; }
      XR.on = false;
      size('arrows', () => {
        select('dan001'); tcSetMode('scale');
        GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }); d.holder.scale.setScalar(1.5);
        GL.tc.dispatchEvent({ type: 'objectChange' }); GL.tc.dispatchEvent({ type: 'dragging-changed', value: false });
      });
      select(''); tcSetMode('translate');
      // her model not here yet (still loading): a move of Voice, on her head, writes its place only (its offset would be
      // measured against her feet and read against her head everywhere else); on her whole model, its offset as ever
      const m = d.model, pv = new THREE.Vector3(0.5, 1.2, -1.5); d.model = null;
      const wa = soundAt(it, pv), oldBone = it.rec.bone; it.rec.bone = undefined; const wb = soundAt(it, pv); it.rec.bone = oldBone; d.model = m;
      out.loading = [JSON.stringify(wa), !!wb.o];
      return out;
    })()`).catch(e => ({ err: e.message }));
    const out = [];
    if (r.err || !r.loading || r.loading[0] !== '{"p":[0.5,1.2,-1.5]}' || !r.loading[1]) out.push('moved while her model is not here (its place only on a bone, its offset on the whole model): ' + JSON.stringify(r.loading || r));
    if (!r.err && (!r.gripsMid || r.gripsMid[0] > 0.001)) out.push('sized by both grips, between their writes: the sound off the point on her (m, her size shown over her record\'s): ' + JSON.stringify(r.gripsMid));
    if (r.err || !r.carried[0] || Math.abs(r.carried[1] - 0.3) > 0.002 || Math.abs(r.carried[2]) > 0.002) out.push('carried by the grip (not following meanwhile): ' + JSON.stringify(r));
    else if (!r.let[0] || r.let[1] > 0.001 || r.let[2] !== 'dan001' || r.let[3] !== 'mixamorig:Head' || !r.let[4] || r.let[5] > 1e-6 || r.let[6] !== 1) out.push('let go, it follows her head from where it was put (its offset changed, one Undo step): ' + JSON.stringify(r));
    for (const [how, k] of [['steps', 2], ['grips', 2], ['arrows', 1.5]]) {
      const x = r[how];
      if (!x || Math.abs(x[0] - k) > 0.01 || !x[1] || x[2] > 0.001 || x[3] !== 1 || !x[4]) out.push(`sized by ${how}: the offset scaled with her (×${k}), the sound at the same point on her (within 1 mm), one Undo step that takes both back: ` + JSON.stringify(x));
    }
    await hold(null);
    bad('', out);
  });

  await step('studio follow: switched to its GLB, a sound on the figure\'s whole model (a turn baked in), one naming a bone the figure lacks (so on its whole model too) and Voice on the dancer\'s head stay where they were (within 1 mm)', async () => {
    const out = [];
    await hold(0.7);
    const fid = await ss(`addModel('figure.fbx')`);
    if (!fid || !await until(`!!(STU.items.get('${fid}') && STU.items.get('${fid}').model)`, 30000)) { errors.push('studio follow: the figure was not placed'); return; }
    const sF = await ss(`(() => { const sid = addSound('voice.wav'), f = STU.items.get('${fid}'); setRec(sid, { p: [f.rec.p[0] + 0.1, 1.2, f.rec.p[2] + 0.2] }); itemsStep(0, performance.now()); itemAct('follow', '${fid}', sid); return sid; })()`);
    // (and one naming a bone the figure lacks: it follows the whole model too, so its offset turns as well)
    const sG = await ss(`(() => { const sid = addSound('voice.wav'), f = STU.items.get('${fid}'); setRec(sid, { p: [f.rec.p[0] - 0.1, 1.4, f.rec.p[2] + 0.1] }); itemsStep(0, performance.now()); itemAct('follow', '${fid}', sid); setRec(sid, { bone: 'NoSuchBone' }); return sid; })()`);
    await frames(2);
    const pos = `[window.__fh.pos('${sF}').toArray(), window.__fh.pos('voi001').toArray(), STU.items.get('${sF}').rec.o, STU.items.get('voi001').rec.o, window.__fh.pos('${sG}').toArray(), STU.items.get('${sG}').rec.o]`;
    const w0 = await ss(pos), u0 = await ss('UNDO.length');
    const routes = [];
    for (const [file, gl] of [['figure.fbx', 'models/figure.glb'], ['dancer.glb', 'models/dancer.glb']]) {
      await ss(`(STUDIO.lastGLB = null, convertFile('${file}'), 0)`);
      if (!await until(`!CV.busy && !!STUDIO.lastGLB`, 90000)) { out.push(file + ' was not converted: ' + await ss('CV.note')); continue; }
      const ok = await ss('[STUDIO.lastGLB.ok, STUDIO.lastGLB.why || ""]');
      if (!ok[0]) { out.push(file + ' was not converted: ' + ok[1]); continue; }
      const bytes = Buffer.from(await ss(`(() => { const u = new Uint8Array(STUDIO.lastGLB.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
      const pat = '**/scenes/rig/' + gl + '*';
      await fop.route(pat, route => route.fulfill({ body: bytes, contentType: 'model/gltf-binary' })); routes.push(pat);
      await ss(`(setFiles(STU.files.concat({ path: '${gl}', bytes: ${bytes.length}, at: 7, kind: 'model' })), GLBREC.set('${gl}', { at: 7, rec: STUDIO.lastGLB.record, p: null }), switchToGLB('${file}', '${gl}', STUDIO.lastGLB.record))`);
      if (!await until(`[...STU.items.values()].some(it => it.rec.file === '${gl}' && it.model && it.E && it.built === it.E.gen)`, 30000)) out.push(file + ': its objects did not switch to ' + gl);
    }
    await frames(2);
    const w1 = await ss(pos), dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
    const recs = await ss(`[STU.items.get('${fid}').rec.file, STU.items.get('dan001').rec.file, STUDIO.follow('voi001') && STUDIO.follow('voi001').node, UNDO.length]`);
    if (dist(w0[0], w1[0]) > 0.001 || dist(w0[1], w1[1]) > 0.001 || JSON.stringify(w0[2]) === JSON.stringify(w1[2]) || JSON.stringify(w0[3]) !== JSON.stringify(w1[3]) ||
      dist(w0[4], w1[4]) > 0.001 || JSON.stringify(w0[5]) === JSON.stringify(w1[5]) ||
      recs[0] !== 'models/figure.glb' || recs[1] !== 'models/dancer.glb' || recs[2] !== 'mixamorigHead' || recs[3] !== u0 + 2)
      out.push('switched to their GLBs: ' + JSON.stringify({ figure: [dist(w0[0], w1[0]), w0[2], w1[2]], noBone: [dist(w0[4], w1[4]), w0[5], w1[5]], voice: [dist(w0[1], w1[1]), w0[3], w1[3]], recs, u0 }));
    while (await ss('UNDO.length')) await ss('undo()');
    await ss(`(setFiles(STU.files.filter(f => !/^models\\//.test(f.path))), GLBREC.delete('models/figure.glb'), GLBREC.delete('models/dancer.glb'), 0)`);
    for (const pat of routes) await fop.unroute(pat);
    await until(`!!STU.items.get('dan001').model && STU.items.get('dan001').rec.file === 'dancer.glb' && STU.items.get('dan001').built === STU.items.get('dan001').E.gen`, 30000);
    await hold(null);
    if (await ss('STU.items.size') !== 4 || await ss('unsaved()')) out.push('the layout did not come back after the GLB checks');
    bad('', out);
  });

  await step('studio follow: her deletion leaves Voice where it is, following nothing (Undo brings both back, following again); a copy of Voice follows her too', async () => {
    const r = await ss(`(() => {
      const F = window.__fh, it = STU.items.get('voi001'), step = () => itemsStep(0, performance.now()), out = {};
      setEdit(true); step();
      const w = F.pos('voi001').toArray(), u0 = UNDO.length, rec0 = JSON.stringify(it.rec);
      deleteItem('dan001'); step();
      out.after = [STU.items.has('dan001'), 'on' in it.rec || 'bone' in it.rec || 'o' in it.rec, +Math.hypot(...it.rec.p.map((v, i) => v - w[i])).toFixed(5), +F.pos('voi001').distanceTo(new THREE.Vector3(...w)).toFixed(5), UNDO.length - u0];
      undo();
      out.back = [STU.items.has('dan001'), JSON.stringify(STU.items.get('voi001').rec) === rec0];
      const nid = duplicateItem('voi001'), c = STU.items.get(nid).rec;
      out.copy = [c.on, c.bone, JSON.stringify(c.o)];
      undo();
      return out;
    })()`);
    const back = await until(`(() => { const f = STUDIO.follow('voi001'); return !!STU.items.get('dan001').model && !!f && f.node === 'mixamorigHead' && f.d < 1e-6; })()`, 20000);
    if (r.after[0] || r.after[1] || r.after[2] > 0.001 || r.after[3] > 0.001 || r.after[4] !== 1 || !r.back[0] || !r.back[1] || !back || JSON.stringify(r.copy) !== '["dan001","mixamorig:Head","[0.5,-0.03,0.14]"]')
      errors.push('studio follow: deleting her, Undo, a copy: ' + JSON.stringify({ r, back }));
  });

  await step('studio follow: a cube hiding her silences Voice (heard no more, its gain going to 0, though the sound itself is shown), and showing her again starts it from its beginning', async () => {
    const out = [];
    await fop.evaluate(() => HOST.audio.mute(false));
    await fop.click('#explore .tabs button[data-tab="scene"]');   // (a tap: the sound may start)
    await ss('(shownFor([0, 1.6, 0]), 0)');
    if (!await until(`(() => { const it = STU.items.get('voi001'); return !!(it.src && it.gt > 0.1 && it.heard); })()`, 15000)) out.push('Voice did not start: ' + JSON.stringify(await ss(`[!!HOST.audio.fx(), HOST.audio.muted, STUDIO.state().sounds, STU.items.get('voi001').heard]`)));
    else {
      await ss(`(window.__fh.src = STU.items.get('voi001').src, shownFor([0, 1.6, 2]), 0)`);
      const hid = await until(`(() => { const it = STU.items.get('voi001'), d = STU.items.get('dan001'); return !d.shown && it.shown && !it.heard && it.gt === 0; })()`, 8000);
      const gone = await until(`!STU.items.get('voi001').src`, 8000);
      if (!hid || !gone) out.push('a cube hiding her did not silence Voice: ' + JSON.stringify(await ss(`(() => { const it = STU.items.get('voi001'); return [STU.items.get('dan001').shown, it.shown, it.heard, it.gt, it.fa, !!it.src]; })()`)));
      const t1 = await ss('performance.now()');
      await ss('(shownFor([0, 1.6, 0]), 0)');
      if (!await until(`(() => { const it = STU.items.get('voi001'); return !!(it.src && it.src !== window.__fh.src && it.gt > 0.1 && it.heard && it.shownAt >= ${t1}); })()`, 8000))
        out.push('showing her again did not start Voice from its beginning: ' + JSON.stringify(await ss(`(() => { const it = STU.items.get('voi001'); return [it.heard, it.gt, !!it.src, it.src === window.__fh.src, it.shownAt - ${t1}]; })()`)));
    }
    await ss('(shownFor(null), 0)');
    await fop.evaluate(() => HOST.audio.mute(true));
    bad('', out);
  });

  await step('studio follow: the shared state carries what a sound follows and gives it back; bad values refused or dropped; a state without her leaves Voice at its own place; layout.json\'s rules', async () => {
    const out = await ss(`(() => {
      const out = [], same = () => { const a = JSON.stringify(collabState()); collabApply(JSON.parse(a)); return JSON.stringify(collabState()) === a; };
      const s0 = collabState(), v = s0['s.voi001'];
      if (!v || v.on !== 'dan001' || v.bone !== 'mixamorig:Head' || JSON.stringify(v.o) !== '[0,-0.03,0.14]' || !same()) out.push('the state with the new fields: ' + JSON.stringify(v));
      // a record's checks: bad ones refused, the rest dropped or rounded, and each given back the same
      const N = x => norm('s', Object.assign({ file: 'voice.wav', p: [0, 1, 0] }, x)), J = x => JSON.stringify(x);
      const cases = [
        ['on not an id', N({ on: 'Dancer' }), null], ['bone not a string', N({ on: 'dan001', bone: 7 }), null], ['o not 3 numbers', N({ on: 'dan001', o: [1, 2] }), null],
        ['o with a word', N({ on: 'dan001', o: [0, 'up', 0] }), null], ['o too far', N({ on: 'dan001', o: [0, 2000, 0] }), null],
        ['o without on, dropped', J(N({ o: [0.1, 0, 0] })), J(N({}))], ['bone without on, dropped', J(N({ bone: 'mixamorigHead' })), J(N({}))],
        ['a bone not a string without on, dropped', J(N({ bone: 7 })), J(N({}))], ['an o not 3 numbers without on, dropped', J(N({ o: 'up' })), J(N({}))],
        ['[0, 0, 0] and an empty bone, dropped', J(N({ on: 'dan001', o: [0, 0, 0], bone: '' })), J(Object.assign(N({}), { on: 'dan001' }))],
        ['the offset to the mm', J(N({ on: 'dan001', bone: 'mixamorigHead', o: [0.12345, -0.0004, 1] }).o), '[0.123,0,1]'],
      ];
      for (const [n, got, want] of cases) if (got !== want) out.push(n + ': ' + J(got));
      const once = N({ on: 'dan001', bone: 'x', o: [0.1234, 0, 0] });
      if (J(norm('s', once)) !== J(once)) out.push('a checked record not given back the same');
      // from the room: a bad sound record ignored; a state without her: Voice keeps her id and stands at its own place
      const was = J(collabState()), b = JSON.parse(was);
      b['s.voi001'] = Object.assign({}, b['s.voi001'], { on: 'NOPE!!' }); collabApply(b);
      if (J(collabState()) !== was) out.push('a bad record from the room was taken');
      const nd = JSON.parse(was); delete nd['o.dan001']; collabApply(nd); itemsStep(0, performance.now());
      const it = STU.items.get('voi001');
      if (it.rec.on !== 'dan001' || STUDIO.follow('voi001') !== null || it.holder.position.distanceTo(new THREE.Vector3(...it.rec.p)) > 1e-6 || !it.heard) out.push('without her (a state from the room): ' + J([it.rec, it.holder.position.toArray(), it.heard]));
      collabApply(JSON.parse(was));
      if (J(collabState()) !== was) out.push('the state did not come back');
      // layout.json: a sound following an object the layout lacks keeps what it follows (it stands at its place until the
      // object is back, as with a state from the room, and a save never loses it); a bad on drops the item
      const L = readLayout({ studio: 1, objects: [], sounds: [{ id: 'aaaaaa', file: 'voice.wav', p: [0, 1, 0], on: 'dan001', bone: 'x', o: [0, 1, 0] }, { id: 'bbbbbb', file: 'voice.wav', p: [0, 1, 0], on: 'Dancer' }] });
      if (L.items.length !== 1 || L.bad !== 1 || L.items[0].rec.on !== 'dan001' || L.items[0].rec.bone !== 'x' || J(L.items[0].rec.o) !== '[0,1,0]') out.push('readLayout: ' + J(L));
      // Rigify's DEF- spine in the short list (hips .000, chest .003, neck .004, head .006, as GLTFLoader names them), and
      // another rig's spine006 never taken for a head
      const rig = names => { const R = new THREE.Group(); let par = R; for (const n of names) { const b = new THREE.Bone(); b.name = n; par.add(b); par = b; } return bonesOf({ root: R, clips: [] }).slots.map(x => x.join('=')).join(); };
      const rf = rig(['DEF-spine', 'DEF-spine001', 'DEF-spine002', 'DEF-spine003', 'DEF-spine004', 'DEF-spine005', 'DEF-spine006', 'DEF-handL', 'DEF-footR']), ro = rig(['Spine', 'Spine003', 'Spine006']);
      if (rf !== 'Head=DEF-spine006,Neck=DEF-spine004,Chest=DEF-spine003,Hips=DEF-spine,Left hand=DEF-handL,Right foot=DEF-footR' || ro !== 'Chest=Spine003') out.push('the short list for Rigify: ' + J([rf, ro]));
      // following the object it follows already: nothing changes (its bone kept, no Undo step)
      const vr = J(STU.items.get('voi001').rec), un = UNDO.length;
      itemAct('follow', 'dan001', 'voi001');
      if (J(STU.items.get('voi001').rec) !== vr || UNDO.length !== un || STU.follow) out.push('the object it follows picked again: ' + J([STU.items.get('voi001').rec, UNDO.length - un]));
      const lo = layoutOut().sounds.find(x => x.id === 'voi001');
      if (!lo || lo.on !== 'dan001' || lo.bone !== 'mixamorig:Head' || J(lo.o) !== '[0,-0.03,0.14]') out.push('Download layout.json: ' + J(lo));
      return out;
    })()`);
    if (!await until(`!!STU.items.get('dan001').model && !!STUDIO.follow('voi001')`, 20000)) out.push('she did not come back from the room\'s state');
    bad('', out);
  });

  await step('studio follow: the headset\'s card has the same rows (Follows, the short list, More bones a page at a time), its buttons work, and the trigger on an object picks what a sound follows', async () => {
    const out = await ss(`(() => {
      const out = [], draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      // (every button the pane draws, scrolled through; a press scrolls to it first)
      const ids = () => { const seen = new Set(); for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); for (const r of XR.main.regions) seen.add(r.id); } X.scroll = {}; draw(); return seen; };
      const press = id => { for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); const r = XR.main.regions.find(q => q.id === id); if (r && r.fn) { r.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      setEdit(true); select('voi001'); X.tab = 'item'; X.scroll = {}; XR.on = true; draw();
      const it = STU.items.get('voi001'), u0 = UNDO.length;
      let I = ids();
      const want = ['follow', 'onto', 'unfollow', 'bone:', 'bone:Head', 'bone:Neck', 'bone:Chest', 'bone:Hips', 'bone:Left hand', 'bone:Right hand', 'bone:Left foot', 'bone:Right foot', 'bones'];
      const miss = want.filter(i => !I.has(i));
      if (miss.length) out.push('the card in the headset lacks ' + miss.join(', ') + ' (' + [...I].join(' ') + ')');
      if (!press('bone:Neck') || it.rec.bone !== 'mixamorigNeck') out.push('Neck on the headset: ' + JSON.stringify(it.rec));
      // More bones: a page of 8 at a time (here 18: hers and ten made up for the test), Next and Previous; a bone she lacks refused
      const B = bonesOf(STU.items.get('dan001').E), keep = B.list;
      B.list = keep.concat(Array.from({ length: 10 }, (_, i) => 'extra' + i));
      press('bones'); I = ids();
      const p1 = [...I].filter(i => i.startsWith('bonen:'));
      if (p1.length !== 8 || !I.has('bonepg:+') || I.has('bonepg:-')) out.push('More bones, its first page: ' + [...I].join(' '));
      press('bonepg:+'); I = ids();
      const p2 = [...I].filter(i => i.startsWith('bonen:'));
      if (p2.join() !== Array.from({ length: 8 }, (_, i) => 'bonen:extra' + i).join() || !I.has('bonepg:-') || !I.has('bonepg:+')) out.push('More bones, its second page: ' + [...I].join(' '));
      const was = JSON.stringify(it.rec); press('bonen:extra3');
      if (JSON.stringify(it.rec) !== was) out.push('a bone she lacks was taken');
      B.list = keep; STU.bones = '';
      // Follow another object...: a list of the objects (the box picked), then the trigger on her picks her back
      press('follow');
      I = ids();
      if (STU.follow !== 'voi001' || !I.has('followon:dan001') || !I.has('followon:box001')) out.push('Follow another object...: ' + JSON.stringify([STU.follow, [...I]]));
      press('followon:box001');
      if (it.rec.on !== 'box001' || STU.follow) out.push('picked from the list in the headset: ' + JSON.stringify(it.rec));
      press('follow');
      const a = XR.ctrls[0]; a.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null }; a.g.visible = true; a.hover = { kind: 'item', id: 'dan001' }; xrPress(a);
      if (it.rec.on !== 'dan001' || STU.follow || STU.sel !== 'voi001') out.push('the trigger on her while picking: ' + JSON.stringify([it.rec, STU.follow, STU.sel]));
      a.src = null; a.g.visible = false; a.hover = null;
      if (UNDO.length - u0 !== 3) out.push('the changes in the headset were not one Undo step each: ' + (UNDO.length - u0));
      while (UNDO.length > u0) undo();
      XR.on = false; select(''); X.tab = 'scene'; renderPanes();
      return out;
    })()`);
    if (await ss('unsaved()')) out.push('the layout did not come back after the headset\'s checks');
    bad('', out);
    await fop.close();
  });
});
// The studio's cut-outs (tools/studio/SPEC.md, "Cut-outs"), on a page of its own: the fourth test scene,
// tools/studio/test/scenes/cuts (made by tools/studio/test/make.mjs: a wall whose Door the cube Doorway shows, Box A with a
// Hole and Box B of the same file, the dancer, the figure). Pixels read back from a render of the scene prove each cut (the
// same frame drawn with the cut and without it: inside the box where the model was, something else; outside, the same):
// the hole in Box A and none in Box B; the door shut for a head outside Doorway, open inside it, shut again outside; the
// wall moved, turned and sized with the door on the same part of it; the dancer's posed head; Convert to GLB of the figure
// keeping its box where it was; the shared state, bad records, a state without the wall, 16 on one model; layout.json; the
// page's card, the Add pane, the Items pane and the arrows; a pretend headset's grips and a corner; the headset's card
block('studio cuts', async () => {
  const cxp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  cxp.on('pageerror', e => errors.push('studio cuts: ' + (e.stack || e.message)));
  cxp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio cuts: ' + m.text()); });
  const ss = s => cxp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => cxp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const frames = async n => { const f0 = await cxp.evaluate(() => window.__frames || 0); await cxp.waitForFunction(f => window.__frames >= f, f0 + (n || 1), { timeout: 30000 }).catch(() => errors.push('studio cuts: the page drew no frames')); };
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio cuts: ' + b)); };
  // (in the page: the scene drawn from a camera of its own (eye and target in the scene's frame) into a picture read back
  // where scene points land, twice in one go: as it is, then with the cut-outs named cutting nothing (their fade at 0 for
  // that drawing, so nothing else changes); a cut-out's corners in its object's own frame, its scale included)
  const HELP = `window.__cx = window.__cx || {
    two: (eye, tgt, pts, ids) => {
      const W = 400, H = 250, r = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H), cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 200);
      GL.world.updateMatrixWorld(true);
      cam.position.copy(GL.items.localToWorld(new THREE.Vector3(...eye))); cam.lookAt(GL.items.localToWorld(new THREE.Vector3(...tgt))); cam.updateMatrixWorld();
      const at = () => pts.map(p => { const v = GL.items.localToWorld(new THREE.Vector3(...p)).project(cam), b = new Uint8Array(4); r.readRenderTargetPixels(rt, Math.round((v.x + 1) / 2 * W), Math.round((v.y + 1) / 2 * H), 1, 1, b); return [b[0], b[1], b[2]]; });
      // (what editing draws hidden for the picture: cubes, cut-outs' boxes, outlines, the arrows; only the models)
      const looks = [...STU.items.values()].filter(i => i.kind === 'c' || i.kind === 'x').map(i => i.holder).concat([GL.edit, GL.selBox, GL.hoverBox, GL.tc].filter(Boolean));
      const draw = () => { const keep = looks.map(o => o.visible); looks.forEach(o => { o.visible = false; }); r.setRenderTarget(rt); r.render(GL.scene, cam); const px = at(); r.setRenderTarget(null); looks.forEach((o, i) => { o.visible = keep[i]; }); return px; };
      const now = performance.now(), keep = ids.map(id => STU.items.get(id).sa);
      itemsStep(0, now); const on = draw();
      ids.forEach(id => { STU.items.get(id).sa = 0; }); itemsStep(0, now); const off = draw();
      ids.forEach((id, i) => { STU.items.get(id).sa = keep[i]; }); itemsStep(0, now);
      rt.dispose();
      return { on, off, cut: ids.map(id => !!STU.items.get(id).cutting) };
    },
    local: id => { const x = STU.items.get(id), ob = cutObj(x); x.holder.updateWorldMatrix(true, false); ob.holder.updateWorldMatrix(true, false); const m = ob.holder.matrixWorld.clone().invert().multiply(x.holder.matrixWorld); return [0, 1, 2, 3, 4, 5, 6, 7].map(k => new THREE.Vector3(k & 1 ? 0.5 : -0.5, k & 2 ? 0.5 : -0.5, k & 4 ? 0.5 : -0.5).applyMatrix4(m).toArray()); },
    far: (a, b) => Math.max(...a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1], p[2] - b[i][2]))),
    sc: sceneClock,
  }`;
  const dpx = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  // the pixels: the first point cut (another colour with the cut than without), the rest not (the same)
  const proves = r => !!r && dpx(r.on[0], r.off[0]) > 40 && r.on.slice(1).every((p, i) => dpx(p, r.off[i + 1]) <= 6);

  await step('studio cuts: the cuts scene loads with its cut-outs; the hole in Box A and none in Box B of the same file (pixels), only Box A\'s materials patched; nothing of a box drawn when not editing', async () => {
    await cxp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=cuts&edit');
    await cxp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && ['wal001', 'boxa01', 'boxb01', 'dan001', 'fig001'].every(id => STU.items.get(id) && STU.items.get(id).model)`, 120000)) { errors.push('studio cuts: the cuts scene did not load: ' + JSON.stringify(await ss('STUDIO.state()')).slice(0, 500)); return; }
    await ss(`(${HELP}, 0)`);
    const out = [];
    const r0 = await ss(`(() => { const L = STUDIO.items(); return { n: ['o', 'c', 's', 'x'].map(k => L.filter(i => i.kind === k).length), dor: JSON.stringify(STU.items.get('dor001').rec), hol: JSON.stringify(STU.items.get('hol001').rec), bad: STU.bad, unsaved: unsaved() }; })()`);
    if (r0.n.join() !== '5,1,0,2' || r0.dor !== '{"name":"Door","on":"wal001","p":[0.6,1,0],"q":[0,0,0,1],"size":[0.8,2,0.4]}' || r0.hol !== '{"name":"Hole","on":"boxa01","p":[0.2,0.2,0.2],"q":[0,0,0,1],"size":[0.3,0.3,0.3]}' || r0.bad || r0.unsaved) out.push('the layout read: ' + JSON.stringify(r0));
    if (!await until(`STUDIO.cut('hol001').cutting && !STUDIO.cut('dor001').cutting`, 5000)) out.push('the hole does not cut, or the door (which its cube shows) cuts with nobody in the cube: ' + JSON.stringify(await ss(`[STUDIO.cut('hol001'), STUDIO.cut('dor001')]`)).slice(0, 300));
    const pt = await ss(`[!!STU.items.get('boxa01').model.cut, !!STU.items.get('boxb01').model.cut, !!STU.items.get('dan001').model.cut, STUDIO.cut('hol001').n, STUDIO.cut('hol001').list.join()]`);
    if (pt.join() !== 'true,false,false,1,hol001') out.push('patched: only Box A\'s model, its one box handed over: ' + JSON.stringify(pt));
    // editing off: no box drawn (nor its corners or name), only the hole
    await ss('(setEdit(false), 0)');
    if (!await until(`['dor001', 'hol001'].every(id => !STU.items.get(id).holder.visible && !STU.items.get(id).look.deco.visible) && STUDIO.cut('hol001').cutting`, 5000)) out.push('editing off: a box still drawn, or the hole gone: ' + JSON.stringify(await ss(`STUDIO.items().filter(i => i.kind === 'x').map(i => [i.id, i.visible, i.cutting, i.a])`)));
    // the top of each box, in its corner the hole is in (Box A) and the same place on Box B, and a place outside it
    const px = await ss(`window.__cx.two([-2.8, 1.3, -1.2], [-2.8, 0.4, -2.6], [[-2.25, 0.5, -2.45], [-3.05, 0.5, -2.45], [-2.55, 0.5, -2.75], [-3.35, 0.5, -2.75]], ['hol001'])`);
    if (!proves({ on: px.on.slice(0, 2), off: px.off.slice(0, 2) }) || !proves({ on: [px.on[0], ...px.on.slice(2)], off: [px.off[0], ...px.off.slice(2)] }) || !px.cut[0]) out.push('the hole in Box A and none in Box B (pixels with the cut and without: A\'s corner, B\'s, then outside the hole on each): ' + JSON.stringify(px));
    // as scanned (its unlit materials, made now): cut as the lit ones were
    const sc = await ss(`(setRec('boxa01', { light: 'scan' }), window.__cx.two([-2.8, 1.3, -1.2], [-2.8, 0.4, -2.6], [[-2.25, 0.5, -2.45], [-2.55, 0.5, -2.75]], ['hol001']))`);
    await ss(`(setRec('boxa01', { light: 'lit' }), 0)`);
    if (!proves(sc)) out.push('as scanned, Box A not cut (pixels): ' + JSON.stringify(sc));
    await ss('(setEdit(true), 0)');
    bad(out);
  });

  await step('studio cuts: the door a cube shows: the wall whole for a head outside Doorway, opened once its fade passes one half inside it, whole again outside (pixels)', async () => {
    const out = [];
    await ss('(setEdit(false), shownFor(null), 0)');
    await until(`!STU.items.get('dor001').holder.visible && STU.items.get('dor001').sa < 0.01`, 5000);
    const eye = [0.3, 1.3, 1.5], tgt = [0.3, 1.1, -3], pts = [[0.6, 1, -2.9], [-0.8, 1, -2.9]];
    const shot = () => ss(`(() => { const r = window.__cx.two(${JSON.stringify(eye)}, ${JSON.stringify(tgt)}, ${JSON.stringify(pts)}, []); return r.on; })()`);
    const a = await shot();
    const now0 = await ss(`(shownFor([0.6, 1.6, -1.9]), [STU.items.get('dor001').shown, STUDIO.cut('dor001').cutting])`);
    const opened = await until(`STUDIO.cut('dor001').cutting`, 5000);
    const b = await shot();
    await ss('(shownFor([0.6, 1.6, 1.5]), 0)');
    const shut = await until(`!STUDIO.cut('dor001').cutting && STU.items.get('dor001').sa < 0.01`, 5000);
    const c = await shot();
    if (!now0[0] || now0[1] || !opened || !shut || dpx(a[0], b[0]) <= 40 || dpx(a[1], b[1]) > 10 || dpx(a[0], c[0]) > 10)
      out.push('the door: shown at once but cutting only past half its fade, open inside the cube, shut outside (the door\'s middle on the wall, then the wall beside it): ' + JSON.stringify({ now0, opened, shut, a, b, c }));
    await ss('(STU.head = null, setEdit(true), 0)');
    bad(out);
  });

  await step('studio cuts: the wall moved, turned and sized keeps the door on the same part of it (its corners in the wall\'s own frame), its record scaled with the size, one Undo step each; the hole still where the door is (pixels)', async () => {
    const out = [];
    await ss(`(shownFor([0.6, 1.6, -1.9]), 0)`);
    await until(`STUDIO.cut('dor001').cutting`, 5000);
    const r = await ss(`(() => {
      const F = window.__cx, w = STU.items.get('wal001'), d = STU.items.get('dor001'), step = () => itemsStep(0, performance.now()), out = {}, l0 = F.local('dor001'), u0 = UNDO.length;
      change(() => setObj('wal001', { p: [0.5, 0, -3.2] })); step(); out.move = [+F.far(F.local('dor001'), l0).toFixed(5), UNDO.length - u0];
      itemAct('size', 2, 'wal001'); step(); out.size = [+F.far(F.local('dor001'), l0).toFixed(5), JSON.stringify(d.rec), w.rec.s, UNDO.length - u0];
      // (the door's middle, inside the wall, and the wall 1.2 m to its side: a camera in front of them)
      const c = d.holder.position.clone(), eye = [c.x, c.y + 0.2, c.z + 6], pts = [c.toArray(), [c.x - 2.4, c.y, c.z]];
      out.px = F.two(eye, c.toArray(), pts, ['dor001']);
      itemAct('turn', null, 'wal001'); step(); out.turn = [+F.far(F.local('dor001'), l0).toFixed(5), JSON.stringify(d.rec.q), UNDO.length - u0];
      itemAct('stand', null, 'wal001'); step(); out.stand = [+F.far(F.local('dor001'), l0).toFixed(5), UNDO.length - u0];
      for (let k = 0; k < 4; k++) undo();
      step(); out.back = [JSON.stringify(d.rec), JSON.stringify(w.rec.p), w.rec.s, +F.far(F.local('dor001'), l0).toFixed(5)];
      return out;
    })()`).catch(e => ({ err: e.message }));
    if (r.err || r.move[0] > 0.001 || r.move[1] !== 1 || r.size[0] > 0.001 || r.size[1] !== '{"name":"Door","on":"wal001","p":[1.2,2,0],"q":[0,0,0,1],"size":[1.6,4,0.8]}' || r.size[2] !== 2 || r.size[3] !== 2 ||
      r.turn[0] > 0.001 || r.turn[1] !== '[0,0,0,1]' || r.turn[2] !== 3 || r.stand[0] > 0.001 || r.stand[1] !== 4 || r.back[0] !== '{"name":"Door","on":"wal001","p":[0.6,1,0],"q":[0,0,0,1],"size":[0.8,2,0.4]}' || r.back[1] !== '[0,0,-3]' || r.back[2] !== 1 || r.back[3] > 0.001)
      out.push('moved, sized, turned, stood up and undone (the door\'s corners in the wall\'s own frame within 1 mm): ' + JSON.stringify(r).slice(0, 600));
    if (!r.err && !proves(r.px)) out.push('sized and moved: the hole where the door is now, the wall beside it whole (pixels): ' + JSON.stringify(r.px));
    await ss('(STU.head = null, 0)');
    bad(out);
  });

  await step('studio cuts: the dancer cut at her posed head (her clip held where her head is far from her rest pose): the hole is where she is drawn, not where her rest pose would be (pixels)', async () => {
    const r = await ss(`(() => {
      const F = window.__cx, d = STU.items.get('dan001');
      sceneClock = () => 0.5; itemsStep(0, performance.now());
      const head = d.model.o.getObjectByName('mixamorigHead'); head.updateWorldMatrix(true, false);
      const posed = GL.items.worldToLocal(head.localToWorld(new THREE.Vector3(0, 0.11, 0))), rest = new THREE.Vector3(2.3, 1.76, -2.6);
      const hips = d.model.o.getObjectByName('mixamorigHips'); hips.updateWorldMatrix(true, false);
      const body = GL.items.worldToLocal(hips.localToWorld(new THREE.Vector3(0, 0.1, 0.1)));
      // (Cut out a part from a ray at her posed head: the box goes where the ray meets her as she is drawn, cutAt)
      const eyeW = GL.items.localToWorld(posed.clone().add(new THREE.Vector3(0, 0.05, 1.8))), dirW = GL.items.localToWorld(posed.clone()).sub(eyeW).normalize();
      cutRay('dan001', new THREE.Ray(eyeW, dirW));
      const at = +cutAt(d).p.distanceTo(posed).toFixed(3);
      STU.ray = null;
      const id = newId();
      change(() => putItem(id, 'x', norm('x', Object.assign({ name: 'Head', on: 'dan001' }, cutRecFrom(d, posed, new THREE.Quaternion(), new THREE.Vector3(0.36, 0.36, 0.36))))));
      return { id, far: +posed.distanceTo(rest).toFixed(3), posed: posed.toArray(), body: body.toArray(), at };
    })()`);
    const out = [];
    if (!await until(`STUDIO.cut('${r.id}').cutting && !!STU.items.get('dan001').model.cut`, 5000)) out.push('the cut on her head does not cut');
    const p = r.posed, eye = [p[0], p[1] + 0.05, p[2] + 1.8];
    const px = await ss(`window.__cx.two(${JSON.stringify(eye)}, ${JSON.stringify(p)}, ${JSON.stringify([p, r.body])}, ['${r.id}'])`);
    if (r.far < 0.3 || !proves(px)) out.push('her posed head cut, her body not (pixels; her head ' + r.far + ' m from her rest pose): ' + JSON.stringify({ r, px }));
    if (!(r.at < 0.2)) out.push('Cut out a part from a ray at her posed head: the box where the ray met her as drawn (within 0.2 m of her head\'s middle), not her rest pose or her middle: ' + r.at);
    await ss(`(sceneClock = window.__cx.sc, undo(), 0)`);
    if (await ss(`STU.items.has('${r.id}')`)) out.push('Undo did not take the cut-out away');
    bad(out);
  });

  await step('studio cuts: Convert to GLB of the figure (a turn and a scale baked in) switches it with its cut-out where it was (corners within 1 mm), still cutting', async () => {
    const out = [];
    const id = await ss(`(() => {
      const f = STU.items.get('fig001'), b = objBox(f), id = newId();
      change(() => putItem(id, 'x', norm('x', Object.assign({ name: 'Slice', on: 'fig001' }, cutRecFrom(f, b.getCenter(new THREE.Vector3()), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 1, 0).normalize(), 0.4), new THREE.Vector3(0.5, 0.3, 0.5))))));
      return id;
    })()`);
    await until(`STUDIO.cut('${id}').cutting`, 5000);
    const c0 = await ss(`[STUDIO.cut('${id}').corners, JSON.stringify(STU.items.get('${id}').rec), UNDO.length]`);
    await ss(`(STUDIO.lastGLB = null, convertFile('figure.fbx'), 0)`);
    if (!await until(`!CV.busy && !!STUDIO.lastGLB`, 90000) || !await ss('STUDIO.lastGLB.ok')) { out.push('figure.fbx was not converted: ' + await ss('CV.note')); bad(out); return; }
    const bytes = Buffer.from(await ss(`(() => { const u = new Uint8Array(STUDIO.lastGLB.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
    const pat = '**/scenes/cuts/models/figure.glb*';
    await cxp.route(pat, route => route.fulfill({ body: bytes, contentType: 'model/gltf-binary' }));
    await ss(`(setFiles(STU.files.concat({ path: 'models/figure.glb', bytes: ${bytes.length}, at: 7, kind: 'model' })), GLBREC.set('models/figure.glb', { at: 7, rec: STUDIO.lastGLB.record, p: null }), switchToGLB('figure.fbx', 'models/figure.glb', STUDIO.lastGLB.record))`);
    const sw = await until(`(() => { const f = STU.items.get('fig001'); return f.rec.file === 'models/figure.glb' && !!f.model && f.built === f.E.gen && STUDIO.cut('${id}').cutting && STUDIO.cut('${id}').patched; })()`, 30000);
    await frames(2);
    const c1 = await ss(`[STUDIO.cut('${id}').corners, JSON.stringify(STU.items.get('${id}').rec), UNDO.length, STUDIO.lastGLB.record]`);
    const far = Math.max(...c0[0].map((p, i) => Math.hypot(...p.map((v, k) => v - c1[0][i][k]))));
    if (!sw || far > 0.001 || c0[1] === c1[1] || c1[2] !== c0[2] + 1) out.push('switched to its GLB, the cut-out where it was (within 1 mm; its record turned, one Undo step): ' + JSON.stringify({ sw, far, before: c0[1], after: c1[1], undo: [c0[2], c1[2]], rec: c1[3] }));
    while (await ss('UNDO.length')) await ss('undo()');
    await ss(`(setFiles(STU.files.filter(f => !/^models\\//.test(f.path))), GLBREC.delete('models/figure.glb'), 0)`);
    await cxp.unroute(pat);
    await until(`STU.items.get('fig001').rec.file === 'figure.fbx' && !!STU.items.get('fig001').model && STU.items.get('fig001').built === STU.items.get('fig001').E.gen`, 30000);
    if (await ss('STU.items.size') !== 8 || await ss('unsaved()')) out.push('the layout did not come back after the GLB checks: ' + await ss('STU.items.size'));
    bad(out);
  });

  await step('studio cuts: the shared state with x.<id> and back; bad records refused, unknown fields ignored; a state without the wall keeps its door, cutting nothing; 16 on one model and no more; layout.json with and without cuts', async () => {
    const out = await ss(`(() => {
      const out = [], J = x => JSON.stringify(x), same = () => { const a = J(collabState()); collabApply(JSON.parse(a)); return J(collabState()) === a; };
      const s0 = collabState();
      if (J(s0['x.dor001']) !== J(STU.items.get('dor001').rec) || !s0['x.hol001'] || !same()) out.push('the state with its cut-outs: ' + J(s0['x.dor001']));
      const N = x => norm('x', Object.assign({ on: 'wal001', p: [0, 1, 0] }, x));
      const cases = [
        ['no object', norm('x', { p: [0, 1, 0] }), null], ['on not an id', N({ on: 'Wall!' }), null], ['p not three numbers', N({ p: [0, 1] }), null],
        ['q of no length', N({ q: [0, 0, 0, 0] }), null], ['q not four numbers', N({ q: [0, 0, 1] }), null], ['size not three numbers', N({ size: [1, 2] }), null], ['size with a word', N({ size: [1, 'two', 1] }), null],
        ['the defaults', J(N({})), '{"name":"Cut-out","on":"wal001","p":[0,1,0],"q":[0,0,0,1],"size":[0.8,2,0.4]}'],
        ['clamped, rounded, normalised, unknown fields ignored', J(N({ name: '  Door  ', p: [0.12345, 1, -0.0004], q: [0, 2, 0, 0], size: [0.001, 120, 0.1234], colour: 'red', id: 'abcdef' })), '{"name":"Door","on":"wal001","p":[0.123,1,0],"q":[0,1,0,0],"size":[0.01,50,0.123]}'],
      ];
      for (const [n, got, want] of cases) if (got !== want) out.push(n + ': ' + J(got));
      const once = N({ q: [0.1, 0.2, 0.3, 0.9], size: [0.5, 0.25, 3] });
      if (J(norm('x', once)) !== J(once)) out.push('a checked record not given back the same');
      // from the room: a bad cut-out record ignored (the item kept); a state without the wall: the door kept, cutting nothing
      const was = J(collabState()), b = JSON.parse(was);
      b['x.dor001'] = Object.assign({}, b['x.dor001'], { size: 'big' }); collabApply(b);
      if (J(collabState()) !== was) out.push('a bad record from the room was taken');
      const nw = JSON.parse(was); delete nw['o.wal001']; collabApply(nw); itemsStep(0, performance.now());
      const c = STUDIO.cut('dor001');
      if (!c || c.on !== null || c.cutting || STU.items.get('dor001').rec.on !== 'wal001') out.push('without the wall (a state from the room): ' + J(c));
      X.tab = 'items'; renderPanes();
      if (!/Cut-outs cutting nothing/.test(document.querySelector('#pane-items').textContent)) out.push('the Items pane does not list the door as cutting nothing');
      collabApply(JSON.parse(was));
      // (the same fields and records; the wall, put back, now comes last)
      const K = v => J(Object.keys(v).sort().map(k => [k, v[k]]));
      if (K(collabState()) !== K(JSON.parse(was))) out.push('the state did not come back');
      // at most 16 on one model: the 17th refused, and said so on its card
      const u0 = UNDO.length, made = [];
      for (let k = 0; k < 20; k++) { const id = addCut('boxb01'); if (id) made.push(id); }
      select('boxb01'); X.tab = 'item'; renderPanes();
      const card = document.querySelector('#pane-item').textContent, dis = document.querySelector('#pane-item [data-act="i:cut"]').disabled;
      if (made.length !== 16 || cutsOn('boxb01').length !== 16 || canCut(STU.items.get('boxb01')) || !/16 cut-outs on Box B: the most one model takes/.test(card) || !dis || UNDO.length - u0 !== 16) out.push('16 on one model: ' + J([made.length, cutsOn('boxb01').length, dis, UNDO.length - u0]));
      while (UNDO.length > u0) undo();
      select(''); X.tab = 'scene';
      // layout.json: its cuts written, read back; a v112 layout (no cuts) read as before; a cut-out whose object the
      // layout lacks kept; a bad one dropped and counted
      const L = layoutOut();
      if (!Array.isArray(L.cuts) || L.cuts.length !== 2 || J(L.cuts.find(x => x.id === 'dor001')) !== J(Object.assign({ id: 'dor001' }, STU.items.get('dor001').rec))) out.push('layout.json written: ' + J(L.cuts));
      const back = readLayout(JSON.parse(J(L)));
      if (back.bad || back.items.filter(x => x.kind === 'x').length !== 2) out.push('layout.json read back: ' + J(back).slice(0, 200));
      const old = readLayout({ studio: 1, objects: L.objects, cubes: L.cubes, sounds: [] });
      if (old.bad || old.items.length !== 6 || old.items.some(x => x.kind === 'x')) out.push('a layout without cuts: ' + J([old.bad, old.items.length]));
      const odd = readLayout({ studio: 1, objects: [], cuts: [{ id: 'aaaaaa', on: 'nobody', p: [0, 1, 0] }, { id: 'bbbbbb', on: 'Wall!', p: [0, 1, 0] }, { id: 'cccccc', on: 'wal001', p: [0, 1, 0], size: 'big' }] });
      if (odd.items.length !== 1 || odd.bad !== 2 || odd.items[0].rec.on !== 'nobody') out.push('readLayout: ' + J(odd));
      // what was dropped is named, with why (7 December 2026: a data network with the id 'memes01' vanished, only counted):
      // its list, index, id and reason in readLayout's why, the studio's state (badWhy) and the Scene pane's amber line
      if (J(odd.why) !== J([{ list: 'cuts', i: 1, id: 'bbbbbb', why: 'a field it could not read' }, { list: 'cuts', i: 2, id: 'cccccc', why: "its field 'size' could not be read" }])) out.push('readLayout, why: ' + J(odd.why));
      const seven = readLayout({ studio: 1, cuts: [{ id: 'aaaaaa', on: 'nobody', p: [0, 1, 0] }, { id: 'memes01', on: 'nobody', p: [0, 1, 0] }] });
      const w0 = seven.why[0] || {};
      if (seven.bad !== 1 || seven.why.length !== 1 || w0.list !== 'cuts' || w0.i !== 1 || w0.id !== 'memes01' || w0.why !== 'its id is not 6 lowercase letters or digits') out.push('a 7-character id: ' + J([seven.bad, seven.why]));
      const kb = [STU.bad, STU.badWhy];
      STU.bad = seven.bad; STU.badWhy = seven.why; X.tab = 'scene'; renderPanes();
      const sw = STUDIO.state().badWhy, line = document.querySelector('#pane-scene').textContent;
      if (STUDIO.state().bad !== 1 || J(sw) !== J(seven.why)) out.push('the state, badWhy: ' + J(sw));
      if (!line.includes("1 item in layout.json could not be read: cuts 1, id 'memes01': its id is not 6 lowercase letters or digits.")) out.push('the Scene pane does not name the dropped item: ' + J(line.slice(0, 300)));
      // the headset's twin (paneBlocks, which drawPane draws) says the same; Upload's note names the first one
      if (!paneBlocks('scene').some(b => typeof b.p === 'string' && b.p.includes("cuts 1, id 'memes01'"))) out.push("the headset's Scene pane does not name the dropped item");
      if (badSay(seven.why, 1) !== "cuts 1, id 'memes01': its id is not 6 lowercase letters or digits") out.push("Upload's words: " + J(badSay(seven.why, 1)));
      // only the first five kept, every one counted; an id with markup shown as text; a group left with fewer than 2
      // items named in groups by its place; a layout that is not the studio's said so
      const many = readLayout({ studio: 1, cuts: Array.from({ length: 7 }, (_, k) => ({ id: 'bad' + k, on: 'nobody', p: [0, 1, 0] })) });
      if (many.bad !== 7 || many.why.length !== 5) out.push('7 bad items: ' + J([many.bad, many.why.length]));
      const mk = readLayout({ studio: 1, cuts: [{ id: '<b>x</b>', on: 'nobody', p: [0, 1, 0] }] });
      STU.bad = mk.bad; STU.badWhy = mk.why; renderPanes();
      const pm = document.querySelector('#pane-scene');
      if (!pm.textContent.includes("id '<b>x</b>'")) out.push('an id with markup is not shown as text: ' + J(pm.textContent.slice(0, 300)));
      const grp = readLayout({ studio: 1, cuts: [{ id: 'aaaaaa', on: 'nobody', p: [0, 1, 0] }], groups: [{ id: 'grp001', items: ['aaaaaa', 'zzzzzz'] }] });
      if (grp.bad !== 1 || J(grp.why) !== J([{ list: 'groups', i: 0, id: 'grp001', why: 'fewer than 2 of its items are left' }])) out.push('a group left with one item: ' + J(grp.why));
      const nst = readLayout({ objects: [] });
      if (nst.bad !== 1 || badSay(nst.why, 1) !== 'the layout: it is not a studio layout ("studio": 1)') out.push('not a studio layout: ' + J(nst.why));
      STU.bad = kb[0]; STU.badWhy = kb[1]; renderPanes();
      return out;
    })()`);
    if (!await until(`!!STU.items.get('wal001').model && STUDIO.cut('dor001').on === 'wal001'`, 20000)) out.push('the wall did not come back from the room\'s state');
    bad(out);
  });

  await step('studio cuts: the page\'s card: Cut out a part where the pointer met the wall, the size steps, Preview whole and cut, Delete and Undo; the Add pane; the Items pane; the arrows; deleting the wall takes its cut-outs, duplicating it copies them; Move onto another object keeps its place', async () => {
    const out = [];
    // the camera in front of the wall; the pointer over it, 1.4 m left of its middle, then a click selects it
    await ss(`(setEdit(true), setView('orbit'), orbit.cur = [0, 8, 6, 0, 1.2, -3], orbit.to = null, select(''), 0)`);
    await frames(3);
    const sp = await ss(`(() => { GL.camera.updateMatrixWorld(); const v = GL.items.localToWorld(new THREE.Vector3(-1, 1.3, -2.9)).project(GL.camera); return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)]; })()`);
    await cxp.mouse.move(sp[0] - 20, sp[1]); await cxp.mouse.move(sp[0], sp[1]);
    await cxp.mouse.click(sp[0], sp[1]);
    const sel = await until(`STU.sel === 'wal001' && STU.ray && STU.ray.id === 'wal001'`, 5000);
    await ss(`(X.tab = 'item', renderPanes(), 0)`);
    const u0 = await ss('UNDO.length');
    await cxp.click('#pane-item [data-act="i:cut"]');
    const nc = await ss(`(() => { const x = STU.items.get(STU.sel); if (!x || x.kind !== 'x') return null; const c = x.holder.position; return { id: x.id, on: x.rec.on, size: x.rec.size, at: [c.x, c.y, c.z].map(v => +v.toFixed(3)), q: x.rec.q, undo: UNDO.length }; })()`);
    if (!sel || !nc || nc.on !== 'wal001' || nc.size.join() !== '0.6,0.6,0.4' || Math.hypot(nc.at[0] + 1, nc.at[1] - 1.3, nc.at[2] + 2.9) > 0.05 || Math.abs(nc.q[1]) > 0.15 || nc.undo !== u0 + 1)
      out.push('Cut out a part: where the pointer met the wall, a fifth of its 3 m, facing the camera, selected, one Undo step: ' + JSON.stringify({ sel, nc }));
    if (nc) {
      await until(`STUDIO.cut('${nc.id}').cutting`, 5000);
      await ss('(renderPanes(), 0)');
      await cxp.click('#pane-item [data-act="i:cgrow"][data-v="0:0.05"]');
      await cxp.click('#pane-item [data-act="i:csize"][data-v="2"]');
      const sz = await ss(`[STU.items.get('${nc.id}').rec.size.join(), UNDO.length]`);
      if (sz[0] !== '1.3,1.2,0.8' || sz[1] !== u0 + 3) out.push('the size steps (x + 5 cm, then every side ×2), one Undo step each: ' + JSON.stringify(sz));
      await cxp.click('#pane-item [data-act="i:preview"][data-v="whole"]');
      await frames(2);
      const pw = await ss(`[STU.whole.has('${nc.id}'), STUDIO.cut('${nc.id}').cutting, UNDO.length]`);
      await ss('(renderPanes(), 0)');
      await cxp.click('#pane-item [data-act="i:preview"][data-v="cut"]');
      await frames(2);
      const pc = await ss(`[STU.whole.has('${nc.id}'), STUDIO.cut('${nc.id}').cutting, UNDO.length]`);
      await ss('(renderPanes(), 0)');
      await cxp.click('#pane-item [data-act="i:preview"][data-v="seen"]');
      await frames(2);
      const pa = await ss(`[STU.whole.has('${nc.id}') || STU.cutF.has('${nc.id}'), STUDIO.cut('${nc.id}').cutting, UNDO.length]`);
      if (!pw[0] || pw[1] || pw[2] !== u0 + 3 || pc[0] || !pc[1] || pc[2] !== u0 + 3 || pa[0] || !pa[1] || pa[2] !== u0 + 3) out.push('Preview: whole (this device, no Undo step), then cut, then as seen: ' + JSON.stringify({ pw, pc, pa }));
      // the Items pane: each object's cut-outs as tags on its card (no cards of their own)
      await ss(`(X.tab = 'items', renderPanes(), 0)`);
      const tags = await cxp.evaluate(() => [...document.querySelectorAll('#pane-items .stu-ic[data-card="wal001"] .tag')].map(t => t.dataset.v)), own = await cxp.evaluate(() => [...document.querySelectorAll('#pane-items .stu-ic')].map(c => c.dataset.card));
      if (tags.length !== 2 || !tags.includes('dor001') || !tags.includes(nc.id) || own.includes('dor001') || own.includes(nc.id)) out.push('the Items pane: the wall\'s cut-outs as tags on its card: ' + JSON.stringify({ tags, own }));
      // the arrows: sized per side and turned, in the wall's frame (the wall is not turned)
      const tc = await ss(`(() => {
        const x = STU.items.get('${nc.id}'), u = UNDO.length; select('${nc.id}'); tcSetMode('scale');
        GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }); x.holder.scale.set(1, 0.5, 0.2); GL.tc.dispatchEvent({ type: 'objectChange' }); GL.tc.dispatchEvent({ type: 'dragging-changed', value: false });
        const a = x.rec.size.join();
        tcSetMode('rotate');
        GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }); x.holder.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.5); GL.tc.dispatchEvent({ type: 'objectChange' }); GL.tc.dispatchEvent({ type: 'dragging-changed', value: false });
        const q = x.rec.q.map(v => +v.toFixed(3)).join(), sp = GL.tc.space;
        tcSetMode('translate');
        return [a, q, sp, UNDO.length - u];
      })()`);
      if (tc[0] !== '1,0.5,0.2' || tc[1] !== '0.247,0,0,0.969' || tc[2] !== 'local' || tc[3] !== 2) out.push('the arrows: sized per side, turned in its own frame, one Undo step each: ' + JSON.stringify(tc));
      // onto another object: where it stands kept
      const mv = await ss(`(() => { const c0 = STUDIO.cut('${nc.id}').corners, u = UNDO.length; itemAct('cutPick', null, '${nc.id}'); const picking = STU.cutTo; pressItem('boxb01'); itemsStep(0, performance.now()); const c1 = STUDIO.cut('${nc.id}').corners;
        return [picking, STU.items.get('${nc.id}').rec.on, +window.__cx.far(c0, c1).toFixed(5), UNDO.length - u, STU.cutTo]; })()`);
      if (mv[0] !== nc.id || mv[1] !== 'boxb01' || mv[2] > 0.001 || mv[3] !== 1 || mv[4] !== '') out.push('Move onto another object (the click on Box B), where it stands kept: ' + JSON.stringify(mv));
      await ss('undo()');
      // Delete on its card, then Undo
      await ss(`(select('${nc.id}'), X.tab = 'item', renderPanes(), 0)`);
      const r0 = await ss(`JSON.stringify(STU.items.get('${nc.id}').rec)`);
      await cxp.click('#pane-item [data-act="i:del"]');
      const gone = await ss(`!STU.items.has('${nc.id}')`);
      await ss('undo()');
      const back = await ss(`STU.items.has('${nc.id}') && JSON.stringify(STU.items.get('${nc.id}').rec) === ${JSON.stringify(r0)}`);
      if (!gone || !back) out.push('Delete on its card, then Undo: ' + JSON.stringify({ gone, back }));
      // the wall deleted takes its cut-outs (and the cube's list loses its door), one Undo step brings all back; the wall
      // duplicated copies them onto the copy
      const dw = await ss(`(() => {
        const u = UNDO.length; deleteItem('wal001');
        const after = [STU.items.has('wal001'), STU.items.has('dor001'), STU.items.has('${nc.id}'), STU.items.get('cub001').rec.show.join(), UNDO.length - u];
        undo();
        const undone = [STU.items.has('wal001'), STU.items.has('dor001'), STU.items.has('${nc.id}'), STU.items.get('cub001').rec.show.join()];
        const nid = duplicateItem('wal001'), copies = cutsOn(nid).map(x => [x.rec.name, JSON.stringify(x.rec.p), JSON.stringify(x.rec.size)]).sort();
        const mine = cutsOn('wal001').map(x => [x.rec.name.replace(/ \\d+$/, ''), JSON.stringify(x.rec.p), JSON.stringify(x.rec.size)]).sort();
        undo();
        return { after, undone, copies: copies.map(c => c[1] + c[2]).join(), mine: mine.map(c => c[1] + c[2]).join(), n: copies.length, left: STU.items.size };
      })()`);
      if (dw.after.join() !== 'false,false,false,,1' || dw.undone.join() !== 'true,true,true,dor001' || dw.n !== 2 || dw.copies !== dw.mine) out.push('the wall deleted with its cut-outs (Undo), duplicated with them: ' + JSON.stringify(dw));
      await ss(`(deleteItem('${nc.id}'), 0)`);
    }
    // the Add pane: nothing selected, the button says to select a model; the wall selected, a cut-out on it
    const add = await ss(`(() => {
      select(''); X.tab = 'add'; renderPanes();
      const b0 = document.querySelector('#pane-add [data-act="cutbox"]'), a = [b0 && b0.textContent, b0 && b0.disabled];
      select('wal001'); X.tab = 'add'; renderPanes();
      const b1 = document.querySelector('#pane-add [data-act="cutbox"]'), n0 = cutsOn('wal001').length;
      b1.click();
      const r = [a[0], a[1], b1.textContent, b1.disabled, cutsOn('wal001').length - n0, STU.items.get(STU.sel).kind];
      undo(); select('');
      return r;
    })()`);
    if (add.join() !== 'Cut-out box: select a model first,true,Cut-out box on Wall,false,1,x') out.push('the Add pane\'s Cut-out box: ' + JSON.stringify(add));
    if (await ss('unsaved()')) out.push('the layout did not come back after the card\'s checks: ' + JSON.stringify(await ss('keyOf()')).slice(0, 400));
    bad(out);
  });

  await step('studio cuts: the pointer finds a nearer object before a cut-out, a cut-out before its own object, and passes cut-outs in a pick; Preview Cut opens the door its cube hides; a new cut-out cuts at its first frame; 17 on one model: the 16 lowest ids; copies join their cubes; sizing held at the limits, said', async () => {
    await ss(`(setEdit(true), STU.head = null, select(''), 0)`);
    // (the wall and its door seen while editing: put back by the card's Undo just now, they fade in over 0.4 s)
    await until(`STU.items.get('dor001').sa < 0.01 && !STUDIO.cut('dor001').cutting && STU.items.get('wal001').a > 0.99 && STU.items.get('dor001').a > 0.99 && !!STU.items.get('wal001').model`, 5000);
    const r = await ss(`(() => {
      const out = {}, V = (a, b, c) => new THREE.Vector3(a, b, c), step = () => itemsStep(0, performance.now()), u0 = UNDO.length;
      step();
      GL.world.updateMatrixWorld(true);
      const pick = (o, d) => { GL.world.updateMatrixWorld(true); const rc = new THREE.Raycaster(GL.items.localToWorld(V(...o)), V(...d).transformDirection(GL.items.matrixWorld)); const h = rayPick(rc); return h ? h.id : ''; };   // (a pick's caller makes the matrices current: v136)
      // a thin box inside the wall (its faces behind the wall's): the ray meets the wall's unseen box first, then it
      const tid = newId();
      change(() => putItem(tid, 'x', norm('x', { name: 'Thin', on: 'wal001', p: [-0.8, 1, 0], size: [0.5, 0.5, 0.1] })));
      STU.items.get(tid).a = 1; step();
      out.tid = tid; out.own = pick([-0.8, 1, 1], [0, 0, -1]);
      STU.cutTo = 'dor001'; out.pickMode = pick([-0.8, 1, 1], [0, 0, -1]); STU.cutTo = '';
      // Box B moved in front of the door: found first; then the door through its own wall
      const b = STU.items.get('boxb01'), bb = objBox(b).getCenter(V());
      change(() => setObj('boxb01', { p: [b.rec.p[0] + 0.6 - bb.x, b.rec.p[1] + 1 - bb.y, b.rec.p[2] - 1.5 - bb.z] })); step();
      out.front = pick([0.6, 1, 1], [0, 0, -1]);
      undo(); step();
      out.door = pick([0.6, 1, 1], [0, 0, -1]);
      // Preview Cut: the door its cube hides from nobody's head cuts here while editing; As seen, it does not; editing
      // off forgets it
      out.hidden = [STU.items.get('dor001').shown, STUDIO.cut('dor001').cutting];
      itemAct('preview', 'cut', 'dor001'); step(); out.forced = STUDIO.cut('dor001').cutting;
      itemAct('preview', 'seen', 'dor001'); step(); out.seen = STUDIO.cut('dor001').cutting;
      itemAct('preview', 'cut', 'dor001'); setEdit(false); step(); out.off = [STU.cutF.size, STUDIO.cut('dor001').cutting]; setEdit(true);
      // a new cut-out cuts at its first frame (no half fade to wait for), and one put back by Undo too
      const nid = addCut('boxb01'); step(); out.fresh = STUDIO.cut(nid).cutting;
      deleteItem(nid); undo(); step(); out.back = STUDIO.cut(nid).cutting;
      undo(); undo(); step();
      // 17 on one model (as a room may bring), made in the reverse order of their ids: the 16 lowest cut, the 17th not
      const ids = Array.from({ length: 17 }, (_, k) => 'qq' + String(16 - k).padStart(4, '0'));
      change(() => { for (const id of ids) putItem(id, 'x', norm('x', { name: 'Many', on: 'boxb01', p: [0, 0.1, 0], size: [0.05, 0.05, 0.05] })); });
      step();
      const c = STUDIO.cut('qq0000'), top = STUDIO.cut('qq0016');
      out.many = [c.list.length, c.list.join() === ids.slice().reverse().slice(0, 16).join(), top.cutting, !!STU.items.get('qq0016').over, cutWords(STU.items.get('qq0016'), STU.items.get('boxb01'))];
      undo(); step();
      // a cut-out's copy, and the wall's copy's door, in the cube's list as their originals are
      const dc = duplicateCut(STU.items.get('dor001')); out.dup = STU.items.get('cub001').rec.show.includes(dc); undo();
      const wc = duplicateItem('wal001'), wd = cutsOn(wc).find(x => /^Door/.test(x.rec.name));
      out.dupWall = !!wd && STU.items.get('cub001').rec.show.includes(wd.id); undo(); step();
      // sizing a model held at the limits: a cut-out of 30 m sides on Box B, Box B twice the size: 50 m, said on its card
      const big = newId();
      change(() => putItem(big, 'x', norm('x', { name: 'Big', on: 'boxb01', p: [0, 0.1, 0], size: [30, 30, 30] })));
      itemAct('size', 2, 'boxb01'); step();
      select('boxb01'); X.tab = 'item'; renderPanes();
      out.held = [STU.items.get(big).rec.size.join(), /Big is held at the limit/.test(document.querySelector('#pane-item').textContent)];
      undo(); undo(); select(''); X.tab = 'scene'; step();
      out.left = [UNDO.length - u0, STU.cutF.size, STU.whole.size];
      return out;
    })()`).catch(e => ({ err: e.message }));
    const out = [];
    if (r.err) out.push(r.err);
    else {
      if (r.own !== r.tid || r.pickMode !== 'wal001' || r.front !== 'boxb01' || r.door !== 'dor001') out.push('the pointer: a cut-out before its own wall, the wall in a pick, Box B in front of the door first, the door through its wall: ' + JSON.stringify([r.own, r.pickMode, r.front, r.door]));
      if (r.hidden.join() !== 'false,false' || !r.forced || r.seen || r.off.join() !== '0,false') out.push('Preview Cut on the door its cube hides: ' + JSON.stringify([r.hidden, r.forced, r.seen, r.off]));
      if (!r.fresh || !r.back) out.push('a new cut-out (and one put back by Undo) cuts at its first frame: ' + JSON.stringify([r.fresh, r.back]));
      if (r.many[0] !== 16 || !r.many[1] || r.many[2] || !r.many[3] || !/16 at most/.test(r.many[4])) out.push('17 on one model: the 16 lowest ids cut, the 17th drawn as cutting nothing: ' + JSON.stringify(r.many));
      if (!r.dup || !r.dupWall) out.push('a cut-out\'s copy (and the wall\'s copy\'s door) in the cube\'s list: ' + JSON.stringify([r.dup, r.dupWall]));
      if (r.held[0] !== '50,50,50' || !r.held[1]) out.push('sizing held at the limit (50 m), said on the card: ' + JSON.stringify(r.held));
      if (r.left[0] !== 0 || r.left[1] || r.left[2]) out.push('left behind: ' + JSON.stringify(r.left));
    }
    if (await ss('unsaved()')) out.push('the layout did not come back after these checks');
    bad(out);
  });

  await step('studio cuts: a pretend headset\'s grip carries a cut-out (turning with the hand, moving freely), both grips size it, a corner stretches it (the opposite corner kept); the headset\'s card has its rows', async () => {
    const r = await ss(`(() => {
      const out = {}, x = STU.items.get('dor001'), step = () => itemsStep(0, performance.now()), V = (a, b, c) => new THREE.Vector3(a, b, c);
      setEdit(true); select('dor001'); step();
      const free = XR.free; XR.on = true; XR.clear = true; XR.free = true; GL.world.updateMatrixWorld(true);
      const [a, b] = XR.ctrls, ctl = (c, p, q) => { c.src = { targetRayMode: 'tracked-pointer', handedness: c === a ? 'right' : 'left', gamepad: null }; c.g.visible = true; c.g.matrix.compose(V(...p), q || new THREE.Quaternion(), V(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); };
      const pos = () => x.holder.getWorldPosition(V()), u0 = UNDO.length;
      // held at its middle: carried 0.3 m to the side, then turned a quarter about the upright with the hand
      const w0 = pos(); ctl(a, [w0.x, w0.y, w0.z]); a.hover = { kind: 'item', id: 'dor001' }; xrGrab(a, true);
      ctl(a, [w0.x + 0.3, w0.y, w0.z]); carry(a, 0.016);
      ctl(a, [w0.x + 0.3, w0.y, w0.z], new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2)); carry(a, 0.016);
      xrGrab(a, false); step();
      const yaw = 2 * Math.atan2(x.rec.q[1], x.rec.q[3]);
      out.carry = [+(pos().x - w0.x).toFixed(3), +(pos().z - w0.z).toFixed(3), +yaw.toFixed(3), x.rec.size.join(), UNDO.length - u0];
      undo(); step();
      // both grips, 0.2 m apart, then 0.4: every side twice the size
      const c = pos();
      ctl(a, [c.x - 0.1, c.y, c.z + 0.5]); a.hover = { kind: 'item', id: 'dor001' }; xrGrab(a, true);
      ctl(b, [c.x + 0.1, c.y, c.z + 0.5]); b.hover = { kind: 'item', id: 'dor001' }; xrGrab(b, true);
      carry(a, 0.016); carry(b, 0.016);
      ctl(a, [c.x - 0.2, c.y, c.z + 0.5]); ctl(b, [c.x + 0.2, c.y, c.z + 0.5]); carry(a, 0.016); carry(b, 0.016);
      xrGrab(b, false); xrGrab(a, false); step();
      out.two = [x.rec.size.join(), UNDO.length - u0];
      undo(); step();
      // a corner (its +x, +y, +z one): pulled 0.2 m out in x; the opposite corner stays
      select('dor001'); step();
      const C = () => STUDIO.cut('dor001').corners, opp0 = C()[0], k0 = C()[7], kw = GL.items.localToWorld(V(...k0));
      ctl(a, [kw.x, kw.y, kw.z]); a.hover = { kind: 'item', id: 'dor001', corner: 7 }; xrGrab(a, true);
      ctl(a, [kw.x + 0.2, kw.y, kw.z]); carry(a, 0.016); xrGrab(a, false); step();
      const opp1 = C()[0];
      out.corner = [x.rec.size.join(), +Math.hypot(...opp0.map((v, i) => v - opp1[i])).toFixed(5), UNDO.length - u0];
      undo(); step();
      // the headset's card: its rows, and Preview: whole pressed there
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const ids = () => { const seen = new Set(); for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); for (const r of XR.main.regions) seen.add(r.id); } X.scroll = {}; draw(); return seen; };
      const press = id => { for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); const r = XR.main.regions.find(q => q.id === id); if (r && r.fn) { r.fn(); X.scroll = {}; draw(); return true; } } X.scroll = {}; return false; };
      select('dor001'); X.tab = 'item'; X.scroll = {}; draw();
      const I = ids(), want = ['cutto', 'cgrow:0:-', 'cgrow:2:+', 'csize:2', 'turn', 'preview:seen', 'preview:cut', 'preview:whole', 'dup', 'del'];
      out.miss = want.filter(i => !I.has(i));
      out.whole = [press('preview:whole'), STU.whole.has('dor001')];
      press('preview:seen');
      for (const c of XR.ctrls) { c.src = null; c.g.visible = false; c.hover = null; c.grab = null; }
      XR.on = false; XR.free = free; select(''); X.tab = 'scene'; renderPanes();
      return out;
    })()`).catch(e => ({ err: e.message }));
    const out = [];
    if (r.err || r.carry[0] !== 0.3 || Math.abs(r.carry[1]) > 0.002 || Math.abs(Math.abs(r.carry[2]) - Math.PI / 2) > 0.01 || r.carry[3] !== '0.8,2,0.4' || r.carry[4] !== 1) out.push('carried by the grip, turning with the hand: ' + JSON.stringify(r.carry || r));
    else if (r.two[0] !== '1.6,4,0.8' || r.two[1] !== 1) out.push('both grips: every side twice: ' + JSON.stringify(r.two));
    else if (r.corner[0] !== '1,2,0.4' || r.corner[1] > 0.001 || r.corner[2] !== 1) out.push('a corner stretched (x 0.2 m longer), the opposite corner kept: ' + JSON.stringify(r.corner));
    if (!r.err && (r.miss.length || !r.whole[0] || !r.whole[1])) out.push('the headset\'s card: ' + JSON.stringify({ miss: r.miss, whole: r.whole }));
    if (await ss('unsaved()')) out.push('the layout did not come back after the headset\'s checks');
    bad(out);
  });
  await step('studio cuts: no see-through fill while editing (v125, the frame rate): a cut-out draws only its dashed edges, its ticks, its name and (selected) its corners, its box unseen, all of them opaque (v131); pointed at or selected its edges light up (lighter, denser dashes, ticks a third of each edge long), cutting nothing darker; a pixel inside the box the same with its box drawn as without, plain, pointed at and selected (pixels)', async () => {
    const r = await ss(`(() => {
      const o = [], J = JSON.stringify, step = () => itemsStep(0.1, performance.now()), settle = () => { for (let i = 0; i < 12; i++) step(); };
      setEdit(true); select(''); STU.hover = ''; STU.cutF.add('dor001'); settle();   // (previewed cut: the door cuts its hole, drawn at full strength)
      const x = STU.items.get('dor001'), L = x.look, pos = L.ticks.geometry.attributes.position;
      // what it draws: no mesh with a material that shows (its unseen box only), no fill at all
      const shown = []; x.holder.traverse(n => { if (n.isMesh && n.material.visible !== false) shown.push(n.uuid); });
      if (shown.length || 'fill' in L || !x.holder.visible || !L.line.visible || !L.ticks.visible || !pickables().includes(L.hit)) o.push('drawn: ' + J({ meshes: shown.length, fill: 'fill' in L, vis: [x.holder.visible, L.line.visible, L.ticks.visible] }));
      const tick = () => { const P = L.ticks.geometry.attributes.position; return Math.round(Math.hypot(P.getX(1) - P.getX(0), P.getY(1) - P.getY(0), P.getZ(1) - P.getZ(0)) * 1000) / 1000; };
      // (v131: its lines, ticks and corners opaque: lit up by colour, cutting nothing darker)
      const lookNow = () => ({ col: L.line.material.color.getHexString(), dash: L.line.material.dashSize, gap: L.line.material.gapSize, tick: tick(), see: [L.line, L.ticks, ...L.corners].some(n => n.material.transparent), corners: L.corners.filter(c => c.visible).length });
      const plain = lookNow();
      if (plain.col !== 'ff5a36' || plain.dash !== 0.07 || plain.gap !== 0.05 || plain.tick !== 0.2 || plain.see || plain.corners) o.push('plain: ' + J(plain));
      STU.hover = 'dor001'; step();
      const hot = lookNow();
      if (hot.col === 'ff5a36' || hot.dash !== 0.06 || hot.gap !== 0.02 || hot.tick !== 0.333 || hot.see || hot.corners) o.push('pointed at: ' + J(hot));
      STU.hover = ''; select('dor001'); step();
      const sel = lookNow();
      if (sel.col !== hot.col || sel.dash !== 0.06 || sel.tick !== 0.333 || sel.see || sel.corners !== 8) o.push('selected: ' + J(sel));
      select(''); STU.whole.add('dor001'); step();
      const off = lookNow();
      if (off.col !== new THREE.Color(LOOKS.CUT_COL).multiplyScalar(LOOKS.CUT_OFF).getHexString() || off.see || !x.holder.visible) o.push('cutting nothing (previewed whole), not darker: ' + J(off));
      STU.whole.delete('dor001'); step();
      if (J(lookNow()) !== J(plain)) o.push('plain again: ' + J(lookNow()));
      // the pixel at the box's middle (the hole: what is behind the wall), drawn with its box and without, in each look
      const W = 400, H = 250, rd = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H), cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 200);
      GL.world.updateMatrixWorld(true);
      cam.position.copy(GL.items.localToWorld(new THREE.Vector3(0.6, 1.15, -0.4))); cam.lookAt(GL.items.localToWorld(new THREE.Vector3(0.6, 1, -3))); cam.updateMatrixWorld();
      const c = x.holder.getWorldPosition(new THREE.Vector3()).project(cam), px = () => { const b = new Uint8Array(4); rd.setRenderTarget(rt); rd.render(GL.scene, cam); rd.readRenderTargetPixels(rt, Math.round((c.x + 1) / 2 * W), Math.round((c.y + 1) / 2 * H), 1, 1, b); rd.setRenderTarget(null); return [b[0], b[1], b[2]]; };
      const pair = () => { const a = px(); x.holder.visible = L.deco.visible = false; const b = px(); x.holder.visible = L.deco.visible = true; return [a, b]; };
      const d = ([a, b]) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
      const seen = { plain: pair() };
      STU.hover = 'dor001'; step(); seen.hot = pair();
      STU.hover = ''; select('dor001'); step(); seen.sel = pair();
      select(''); STU.cutF.delete('dor001'); settle(); rt.dispose();
      for (const [k, v] of Object.entries(seen)) if (d(v) > 3) o.push('the box\\'s middle ' + k + ', with its box and without: ' + J(v));
      return o;
    })()`).catch(e => [e.message]);
    bad(r);
  });

  await step('studio cuts: an object\'s cut-outs locked (v124): its card\'s switch (one Undo step); the door cutting as before, its box hidden and never pointed at; sizing it, deleting it, deleting the wall and a new cut-out on it refused; the card and the Items pane say so; the state and layout.json carry cutsLocked, a bad one refused; a copy keeps them locked (the owner, 7 December 2026), itself not locked in place; unlocked, its box back', async () => {
    const r = await ss(`(() => {
      const o = [], J = JSON.stringify, step = () => itemsStep(0.1, performance.now()), settle = () => { for (let i = 0; i < 12; i++) step(); };   // (0.1 s a step: the boxes' 0.4 s fade done)
      const w = STU.items.get('wal001'), x = STU.items.get('dor001'), hit = () => pickables().includes(x.look.hit);
      setEdit(true); select('wal001'); settle();
      if (!x.holder.visible || !hit()) o.push('unlocked: the door\\'s box not drawn or not pointable');
      const u0 = UNDO.length, s0 = x.rec.size.join(), c0 = !!x.cutting, n0 = STU.items.size;
      itemAct('cutslock', null, 'wal001'); settle();
      if (w.rec.cutsLocked !== true || UNDO.length !== u0 + 1) o.push('locking: ' + J([w.rec.cutsLocked, UNDO.length - u0]));
      if (x.holder.visible || hit()) o.push('locked: the door\\'s box still drawn or pointable');
      if (!!x.cutting !== c0) o.push('locked: the door stopped or started cutting');
      itemAct('csize', 2, 'dor001'); itemAct('del', null, 'dor001'); itemAct('del', null, 'wal001'); itemAct('cut', null, 'wal001');
      if (x.rec.size.join() !== s0 || STU.items.size !== n0 || !STU.items.get('wal001') || !STU.items.get('dor001') || UNDO.length !== u0 + 1) o.push('locked: sized, deleted or cut: ' + J([x.rec.size, STU.items.size - n0, UNDO.length - u0]));
      select('wal001'); X.tab = 'item'; renderPanes();
      const card = document.querySelector('#pane-item').textContent;
      if (!/Cut-outs locked/.test(card) || card.includes('✂ ' + x.rec.name) || !/cut-outs are locked/.test(card)) o.push('the wall\\'s card while locked: ' + card.slice(0, 300));
      X.tab = 'items'; renderPanes();
      const items = document.querySelector('#pane-items');
      if (!/1 cut-out locked/.test(items.textContent) || items.querySelector('[data-v="dor001"]')) o.push('the Items pane while locked: ' + items.textContent.slice(0, 300));
      const st = collabState(), lay = layoutOut(), lw = (lay.objects || []).find(q => q.id === 'wal001');
      if (!st['o.wal001'] || st['o.wal001'].cutsLocked !== true || !lw || lw.cutsLocked !== true) o.push('state or layout without cutsLocked: ' + J([st['o.wal001'] && st['o.wal001'].cutsLocked, lw && lw.cutsLocked]));
      if (norm('o', Object.assign({}, w.rec, { cutsLocked: 'yes' })) !== null || 'cutsLocked' in norm('o', Object.assign({}, w.rec, { cutsLocked: false }))) o.push('norm: a bad cutsLocked taken, or false kept');
      itemAct('dup', null, 'wal001'); settle();
      const nid = STU.sel, nw = STU.items.get(nid), nx = nw ? cutsOn(nid) : [];
      // (a copy keeps its cut-outs locked, as a group's Duplicate and a placed prefab do: the owner, 7 December 2026, "it is
      // what a duplicate should do"; the copy itself is not locked in place)
      if (!nw || nw.rec.cutsLocked !== true || nw.rec.locked || !nx.length || nx.some(c => c.holder.visible)) o.push('a copy: ' + J([nid, nw && nw.rec.cutsLocked, nw && nw.rec.locked, nx.length, nx.map(c => c.holder.visible)]));
      undo(); settle();
      itemAct('cutslock', null, 'wal001'); settle();
      if (w.rec.cutsLocked || !x.holder.visible || !hit() || UNDO.length !== u0 + 2) o.push('unlocked: ' + J([w.rec.cutsLocked, x.holder.visible, hit(), UNDO.length - u0]));
      undo(); undo(); select(''); X.tab = 'scene'; renderPanes(); settle();
      if (w.rec.cutsLocked || !x.holder.visible) o.push('undone: still locked');
      return o;
    })()`).catch(e => [e.message]);
    if (await ss('unsaved()')) r.push('the layout did not come back after the cut-out lock\'s checks');
    bad(r);
    await cxp.close();
  });
});
