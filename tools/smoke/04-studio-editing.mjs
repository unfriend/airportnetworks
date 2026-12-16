// The studio (#studio, not one of the stories: STORY_EXTRA), on a page of its own: the test scene
// tools/studio/test/scenes/test (made by tools/studio/test/make.mjs) read from its folder (&scenes=): every file loaded with
// its sizes and the two guesses in the card's words (and one the studio refuses, and sized to fit), the clips, the missing
// texture and the FBX's opacity-0 material said and drawn solid, a scan's mesh without normals as scanned and flat when
// lit; a pretend head walking into the cube showing the figure and the sound and hiding the box (fading over 0.4 s,
// stepped frame by frame), the figure's take from when it was shown, out again the reverse, a cube that stays, editing's
// faint hidden box; editing (a click selecting, the page's arrows moving, a cube stretched, a link added from the Items
// pane, Add and Delete, Undo); the shared state and back, the room's taken, bad values ignored; a pretend headset's grips
// (carry, size, a corner) and the VR stick walk; inside a model's unseen box, pointing at nothing, that model (a headset's
// controller, a page's camera in Walk view, whose floor still walks; an item in front wins), Hold it on a headset's card
// (the next grip on nothing carries it, one Undo step), a stick scrolling the pane its ray is on (held at the ends, the walk
// paused there); New scene (a page's field, a headset's keypad, the name rules) and From another scene offered only with a
// relay that takes uploads (stubbed), a circle made for one scene opened to write its saved layout; the relay's watch (a scene added, a layout removed) and its password (one
// refusal told to the shell once, nothing more asked until another password); the sound's panner at its place, silent when
// muted; a sound longer than 20 s streamed (an element, no decoded buffer), a short one decoded; GLB first (the Add list's
// folders and Originals, a GLB standing for its original, an OBJ from originals/ in centimetres, Convert to GLB in the page
// with no relay: downloaded, a GLB whose record names the original, loading back with its triangles and take; a placed
// figure switched to it keeping its corners within 1 mm, one Undo step); the Upload pane with no relay (the test scene's
// originals dropped: the plan's rows, grouping and names, converting offered as downloads, #studio&upload opening it);
// Fewer triangles and Change texture on a dense ball made in the page (the preview in place, Save with tris, the switch,
// the headset's card, a picture shown, cancelled and saved; the Upload pane's share and its Preview, the viewer); the gaps between a
// picture's pieces filled (an atlas ball made in the page: far fewer black pixels at 10 %, in the preview and the GLB);
// the headset panels' panes and its Stories screen (no Upload tab); Download
if (runs('studio')) {
  const stp = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  stp.on('pageerror', e => errors.push('studio: ' + (e.stack || e.message)));
  stp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio: ' + m.text()); });
  const ss = s => stp.evaluate(s => HOST.cur.peek(s), s);
  const frames = async n => { const f0 = await stp.evaluate(() => window.__frames || 0); await stp.waitForFunction(f => window.__frames >= f, f0 + (n || 1), { timeout: 30000 }).catch(() => errors.push('studio: the page drew no frames')); };
  const until = (src, ms) => stp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  await step('studio: not on the Stories screen; the test scene loads with its sizes, the guesses in the card\'s words, the clips and what its files lack; the intro\'s state holds every param', async () => {
    await stp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await stp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (await stp.$('#picker [data-story="studio"]')) errors.push('studio: it has a card on the Stories screen');
    if (await stp.evaluate(() => HOST.stories().some(s => s.key === 'studio') || !HOST.meta('studio') || !(self.STORY_EXTRA || []).some(s => s.key === 'studio'))) errors.push('studio: it is in the list of stories, or not in STORY_EXTRA');
    if (!await until('STUDIO.ready()', 120000)) { errors.push('studio: the test scene did not load: ' + JSON.stringify(await ss('STUDIO.state()')).slice(0, 600)); return; }
    const s = await ss('STUDIO.state()'), M = s.models, B = M['box.glb'], F = M['figure.fbx'];
    const bad = [];
    // (M5's fix round) the intro's state: every param of DEF through DEFK, which the studio's own buildDefaults fills (empty, the
    // stage stayed hidden through the intro), the stage faded in by story time 0.8
    const st = await ss(`(() => { const s0 = storyState(0), s1 = storyState(2); return [Object.keys(s0).length, Object.keys(DEF).length, s0.stage_a, s1.stage_a, Object.keys(s1).filter(n => s1[n] === undefined).length]; })()`);
    if (!(st[0] > 0 && st[0] === st[1] && st[2] === 0 && st[3] === 1 && st[4] === 0)) bad.push('the intro\'s state (storyState: [names, DEF\'s names, stage_a at 0 and at 2, undefined]): ' + JSON.stringify(st));
    if (s.src !== 'folder' || s.scene !== 'test' || s.items !== 4 || s.bad || s.unsaved || s.files !== 9) bad.push(`the scene (its layout read from the folder): ${JSON.stringify([s.src, s.scene, s.items, s.files, s.bad, s.unsaved])}`);
    if (!B || B.state !== 'ready' || B.guess.s !== 1 || B.guess.q.join() !== '0,0,0,1' || Math.abs(B.info.own[0] - 0.5) > 1e-3 || B.info.clips.map(c => c[0]).join() !== 'Spin,Bob' || B.info.textures.length !== 1 || B.info.solid) bad.push('box.glb: ' + JSON.stringify(B && { s: B.state, g: B.guess, own: B.info && B.info.own, clips: B.info && B.info.clips }));
    if (!F || F.state !== 'ready' || F.guess.s !== 0.01 || F.guess.how !== 'unit' || F.guess.q.join() !== '-0.7071,0,0,0.7071' || !F.guess.read || F.guess.up !== 2 || F.info.clips.map(c => c[0]).join() !== 'Take 001' || F.missing.join() !== 'figure_spec.png' || F.info.textures.length !== 1 || F.info.textures[0].w !== 64 || F.info.solid !== 1 || !F.info.normals || F.info.scan)
      bad.push('figure.fbx: ' + JSON.stringify(F && { s: F.state, g: F.guess, clips: F.info && F.info.clips, missing: F.missing, tex: F.info && F.info.textures, solid: F.info && F.info.solid }));
    // as placed: the box 0.5 m, the figure standing 1.7 m tall on the floor, its opacity-0 material drawn solid
    const sz = await ss(`['box001', 'fig001'].map(id => { const b = objBox(STU.items.get(id)); return [b.getSize(new THREE.Vector3()).toArray().map(v => +v.toFixed(3)), +b.min.y.toFixed(3)]; })`);
    if (sz[0][0].join() !== '0.5,0.5,0.5' || sz[1][0][1] !== 1.7 || sz[1][1] !== 0) bad.push('sizes as placed: ' + JSON.stringify(sz));
    const solid = await ss(`(() => { const m = [].concat(LIB.get('figure.fbx').root.getObjectByProperty('isMesh', true).material)[0]; return [m.opacity, m.transparent]; })()`);
    if (solid.join() !== '1,false') bad.push('the figure\'s opacity-0 material is not drawn solid: ' + solid);
    // the cards: what is missing, the opacity, the take, the size, and the scale's reasons
    const card = async id => { await ss(`(select('${id}'), X.tab = 'item', renderPanes(), 0)`); return stp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' ')); };
    const fc = await card('fig001'), bc = await card('box001');
    if (!/Missing texture figure_spec\.png: put it in the scene's folder/.test(fc) || !/Take 001/.test(fc) || !/1\.7 m/.test(fc) || !/drawn solid/.test(fc) || !/Scale ?0\.01 \(the file says centimetres; stood up from Z up\)/.test(fc)) bad.push('the figure\'s card: ' + fc.slice(0, 400));
    if (!/Scale ?1 \(glTF is in metres\)/.test(bc) || /drawn solid|no normals/.test(bc)) bad.push('the box\'s card: ' + bc.slice(0, 300));
    await ss(`(setRec('fig001', { s: 0.02 }), renderPanes(), 0)`);
    if (!/Scale ?0\.02 \(placed first at 0\.01: the file says centimetres/.test(await card('fig001'))) bad.push('a figure sized since does not say what it was placed at: ' + (await card('fig001')).slice(0, 300));
    await ss(`(setRec('fig001', { s: 0.01 }), select(''), 0)`);
    // a file's own units refused (the owner's figure: centimetres, as its file says, would make it 1.7 cm), and neither
    const gw = await ss(`[guessFor({ unit: 1, up: 2, sign: 1, read: true }, new THREE.Vector3(0.45, 0.3, 1.66)), guessFor({ unit: 1, up: 1, sign: 1, read: true }, new THREE.Vector3(1e5, 10, 10))].map(g => [g.s, g.how, guessWords(g)])`);
    if (JSON.stringify(gw) !== JSON.stringify([[1, 'metres', 'the file says centimetres; that would make it 1.7 cm, so taken as metres; stood up from Z up'], [0.00001, 'fit', 'the file says centimetres; that would make it 1 km, so sized to 1 m']])) bad.push('the guesses refused: ' + JSON.stringify(gw));
    // a scan's mesh without normals: as scanned by default; lit, flat (Phong: from its own slopes) or given normals (Lambert)
    const nn = await ss(`(() => { const out = [];
      for (const Mat of [THREE.MeshPhongMaterial, THREE.MeshLambertMaterial]) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0], 3));
        const m = new Mat({ map: new THREE.DataTexture(new Uint8Array(4), 1, 1) }), root = new THREE.Group(); root.add(new THREE.Mesh(g, m));
        const E = { path: 'scan.fbx', missing: new Set() }; finishModel(E, { root, clips: [], guess: { unit: 1, up: 1, sign: 1, read: true } });
        out.push([E.info.normals, E.info.scan, !!m.flatShading, !!g.attributes.normal]); g.dispose(); m.dispose(); }
      return out; })()`);
    if (JSON.stringify(nn) !== '[[false,true,true,false],[false,true,false,true]]') bad.push('a mesh without normals: ' + JSON.stringify(nn));
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: a pretend head in the cube shows the figure and the sound and hides the box, fading over 0.4 s; out the reverse; a cube that stays', async () => {
    // (the frame loop paused: each step below is one frame of 0.1 s, the same on every machine)
    const bad = await ss(`(() => {
      const out = [], A = () => Object.fromEntries(STUDIO.items().filter(i => i.kind !== 'c').map(i => [i.id, [i.shown, +i.a.toFixed(2), i.visible]]));
      GL.renderer.setAnimationLoop(null);
      let t = performance.now();
      const step = n => { for (let i = 0; i < (n || 1); i++) itemsStep(0.1, t += 100); return A(); };
      try {
        setEdit(false); shownFor([3, 1.6, 3]); step(12);
        let s = A();
        if (!(s.box001.join() === 'true,1,true' && s.fig001.join() === 'false,0,false' && !s.snd001[0])) out.push('outside the cube: ' + JSON.stringify(s));
        shownFor([0, 1.6, 0]);
        const t0 = t; s = step();
        if (!(s.fig001.join() === 'true,0.25,true' && s.box001.join() === 'false,0.75,true' && s.snd001[0])) out.push('a frame into the cube (fading): ' + JSON.stringify(s));
        s = step(3);
        if (!(s.fig001.join() === 'true,1,true' && s.box001[1] === 0)) out.push('0.4 s into the cube: ' + JSON.stringify(s));
        s = step();
        if (s.box001[2]) out.push('the box faded out is still drawn');
        // the figure's take (When shown) runs from when the cube showed it: 1.5 s on, 1.5 s into its 2 s take
        const fg = STU.items.get('fig001'); itemsStep(0.1, fg.shownAt + 1500);
        if (!fg.action || Math.abs(fg.action.time - 1.5) > 1e-3 || Math.abs(fg.dur - 2) > 1e-3) out.push('the figure\\'s take did not run from when it was shown: ' + JSON.stringify([fg.action && fg.action.time, fg.dur]));
        t = fg.shownAt + 1500;
        shownFor([3, 1.6, 3]); s = step(5);
        if (!(s.box001.join() === 'true,1,true' && s.fig001.join() === 'false,0,false')) out.push('out of the cube again: ' + JSON.stringify(s));
        // a cube that stays once entered, until Reset what I have seen
        STU.edit = true; setRec('cube01', { mode: 'stay' }); shownFor([0, 1.6, 0]); s = step(); shownFor([3, 1.6, 3]); s = step(5);
        if (!(s.fig001[0] && !s.box001[0] && s.fig001[1] === 1)) out.push('a staying cube left: ' + JSON.stringify(s));
        resetSeen(); shownFor([3, 1.6, 3]); s = step(5);
        if (!(!s.fig001[0] && s.box001[0])) out.push('Reset what I have seen: ' + JSON.stringify(s));
        setRec('cube01', { mode: 'while' });
        // two cubes, overlapping: one shows the figure and the other hides it; the one entered last decides, and leaving
        // it hands back to the other (whichever was entered first)
        putItem('cube02', 'c', norm('c', { name: 'Hall', p: [0.5, 1, 0], yaw: 0, size: [1.2, 2, 1.2], mode: 'while', show: [], hide: ['fig001'] }));
        const F = (p, n) => { shownFor(p); return step(n || 3).fig001[0]; };
        F([3, 1.6, 3]);
        const two = [F([-0.4, 1.6, 0]), F([0.3, 1.6, 0]), F([-0.4, 1.6, 0]), F([3, 1.6, 3]), F([0.9, 1.6, 0]), F([0.3, 1.6, 0]), F([0.9, 1.6, 0])];
        if (two.join() !== 'true,false,true,false,false,true,false') out.push('two cubes (first, both, first; out; second, both, second): ' + two.join());
        // both staying once entered (the owner's pair, 5 November 2026: one shows the figure, the other hides it): walking
        // into the one that shows it again shows it again, every time (the one entered last decides)
        setRec('cube01', { mode: 'stay' }); putItem('cube02', 'c', norm('c', { name: 'Hall', p: [0.5, 1, 0], yaw: 0, size: [1.2, 2, 1.2], mode: 'stay', show: [], hide: ['fig001'] })); resetSeen();
        const stay = [F([3, 1.6, 3]), F([-0.4, 1.6, 0]), F([0.9, 1.6, 0]), F([3, 1.6, 3]), F([-0.4, 1.6, 0]), F([3, 1.6, 3]), F([0.9, 1.6, 0]), F([-0.4, 1.6, 0])];
        if (stay.join() !== 'false,true,false,false,true,true,false,true') out.push('two staying cubes (out; shows; hides; out; shows again; out; hides again; shows again): ' + stay.join());
        setRec('cube01', { mode: 'while' }); resetSeen();
        removeItem('cube02'); F([3, 1.6, 3]);
        // editing: what a cube hides is not drawn (v131: its outline instead, still pointable: the next step), at once
        setEdit(true); shownFor([0, 1.6, 0]); s = step(1);
        if (!(s.box001.join() === 'false,0,true') || STU.items.get('box001').model.o.visible || !STU.items.get('box001').hidBox.visible) out.push('editing, the box the cube hides is not its outline at once: ' + JSON.stringify(s));
        shownFor(null); step(5);
        while (UNDO.length) undo();
      } finally { GL.renderer.setAnimationLoop(frame); }
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: editing draws nothing see-through (v131): the box a cube hides an outline with its tag ("Box · 12 ▲ · hidden"), not drawn, pointed at through its unseen box; drawn whole and opaque while a pretend headset\'s grip or the page\'s arrows hold it, its outline again once let go; the cube\'s edges only, picked from inside and outside; a hidden shape\'s edges, a ball that hides things with its rings; the tags\' triangles (following a Fewer triangles preview) and the labels\'; a pixel where the hidden box stands is what is behind it (pixels)', async () => {
    const r = await ss(`(() => {
      const o = [], J = JSON.stringify, V = (...a) => new THREE.Vector3(...a), u0 = UNDO.length;
      GL.renderer.setAnimationLoop(null);
      let t = performance.now();
      const step = n => { for (let i = 0; i < (n || 1); i++) itemsStep(0.1, t += 100); };
      const box = STU.items.get('box001'), fig = STU.items.get('fig001'), cube = STU.items.get('cube01'), cube0 = cube.rec;
      // what is drawn of the items, their looks, the ghosts and the tags that is see-through (a model's own see-through
      // materials, as its file has them, aside)
      const see = () => { const L = []; for (const root of [GL.items, GL.edit]) root.traverseVisible(n => { for (const m of [].concat(n.material || [])) if (m.visible !== false && m.transparent && !(m.userData.base && m.userData.base.t)) L.push((n.userData.id || (n.parent && n.parent.userData.id) || '?') + ':' + n.type); }); return L; };
      // drawn whole: its model shown, its outline not, every material as its own (opacity, see-through, depth written)
      const whole = it => it.model.o.visible && !it.hidBox.visible && !it.hid && it.model.meshes.every(m => [].concat(m.material).every(x => !x.userData.base || (x.transparent === x.userData.base.t && x.opacity === x.userData.base.o && x.depthWrite === x.userData.base.d)));
      const outline = it => it.hid && it.holder.visible && !it.model.o.visible && it.hidBox.visible && it.hidBox.position.equals(it.proxy.position) && it.hidBox.scale.equals(it.proxy.scale) && pickables().includes(it.proxy);
      const ray = (from, dir) => { GL.world.updateMatrixWorld(true); const a = GL.items.localToWorld(V(...from)), b = GL.items.localToWorld(V(...from).add(V(...dir))); return rayPick(new THREE.Raycaster(a, b.sub(a).normalize())); };
      const c = XR.ctrls[0];
      try {
        setEdit(true); select(''); STU.hover = ''; shownFor([0, 1.6, 0]); step(3);
        // the box the cube hides: its outline, its tag, pointed at through its unseen box; nothing see-through drawn
        if (!outline(box)) o.push('the hidden box is not its outline: ' + J({ hid: box.hid, vis: box.holder.visible, model: box.model.o.visible, line: box.hidBox.visible }));
        if (!box.tag || !box.tag.visible || box.tag.userData.text !== 'Box · 12 ▲ · hidden') o.push('the hidden box\\'s tag: ' + J(box.tag && [box.tag.visible, box.tag.userData.text]));
        if (!fig.tag || !fig.tag.visible || fig.tag.userData.text !== 'Figure · 12 ▲') o.push('the figure\\'s tag: ' + J(fig.tag && [fig.tag.visible, fig.tag.userData.text]));
        const h = ray([-1, 0.25, 0], [0, 0, -1]);
        if (!h || h.id !== 'box001') o.push('the ray at the hidden box did not find it: ' + J(h && h.id));
        if (see().length) o.push('see-through, editing: ' + J(see()));
        // the labels: pointed at and selected, its triangles and that it is hidden (its tag then not drawn)
        STU.hover = 'box001'; updateExtraLabels(); step();
        const lh = LBL.extra[0].txt && LBL.extra[0].txt.slice(0, 2).join(' | ');
        if (lh !== 'Box | object · 12 ▲ · hidden' || box.tag.visible) o.push('the label pointed at: ' + J([lh, box.tag.visible]));
        STU.hover = ''; select('box001'); updateExtraLabels();
        const ls = LBL.extra[1].txt && LBL.extra[1].txt.slice(0, 2).join(' | ');
        if (ls !== 'Box | object · 12 ▲ · hidden · selected') o.push('the label selected: ' + J(ls));
        select(''); updateExtraLabels();
        // the count follows a Fewer triangles preview (a stand-in preview of 3), and back
        FT.id = 'box001'; FT.pv = { to: 3, model: box.model, sw: [], geos: null, notes: [], k: 0.25, keep: 0.25, from: 12 }; step();
        const pvT = box.tag.userData.text;
        FT.id = ''; FT.pv = null; step();
        if (pvT !== 'Box · 3 ▲ · hidden' || box.tag.userData.text !== 'Box · 12 ▲ · hidden') o.push('the tag with a preview, and after: ' + J([pvT, box.tag.userData.text]));
        // a pretend headset's grip on it: drawn whole and opaque while held, its outline again once let go
        XR.on = true; GL.world.updateMatrixWorld(true);
        const wp = GL.items.localToWorld(V(-1, 0.25, -1)), hp = ray([-1, 0.25, -1], [0, 0, -1]);
        c.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: { axes: [0, 0, 0, 0], buttons: [] } }; c.g.visible = true; c.g.matrix.makeTranslation(wp.x, wp.y, wp.z); c.o.setFromMatrixPosition(c.g.matrix);
        c.hover = hp ? { kind: 'item', id: hp.id, point: hp.point, ray: hp.ray } : null; xrGrab(c, true); step();
        const held = [!!box.carry, whole(box), see()];
        xrGrab(c, false); step();
        if (!held[0] || !held[1] || held[2].length) o.push('held by the grip, not drawn whole and opaque: ' + J(held));
        if (!outline(box)) o.push('let go by the grip, not its outline again');
        c.src = null; c.g.visible = false; c.hover = null; XR.on = false;
        // the page's arrows dragging it: the same
        select('box001'); tcAttach();
        if (!GL.tc || GL.tc.object !== box.holder) o.push('the arrows are not on the hidden box');
        else {
          GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }); step();
          const dr = whole(box);
          GL.tc.dispatchEvent({ type: 'dragging-changed', value: false }); step();
          if (!dr || !outline(box)) o.push('dragged by the arrows: drawn whole, then its outline again: ' + J([dr, outline(box)]));
        }
        select('');
        // the cube: its edges only (an unseen box both ways round where its fill was: the pointer finds it from inside and
        // from outside), its own colour while you are in it, darker outside, lighter selected
        const L = cube.look, colIn = L.line.material.color.getHex();
        if (L.fill.material.visible !== false || L.fill.material.side !== THREE.DoubleSide || L.line.material.transparent || colIn !== new THREE.Color(L.col).getHex()) o.push('the cube: ' + J([L.fill.material.visible, L.line.material.transparent, colIn.toString(16), L.col]));
        const hi = ray([0, 1, 0], [0, 1, 0]), ho = ray([0, 1, 3], [0, 0, -1]);
        if (!hi || hi.id !== 'cube01' || !ho || ho.id !== 'cube01') o.push('the cube not picked from inside and outside: ' + J([hi && hi.id, ho && ho.id]));
        shownFor([3, 1.6, 3]); step();
        const colOut = L.line.material.color.getHex();
        select('cube01'); step(); const colSel = L.line.material.color.getHex(); select('');
        if (!(colOut !== colIn && colSel !== colIn && colSel !== colOut)) o.push('the cube\\'s edges inside, outside and selected: ' + J([colIn, colOut, colSel].map(v => v.toString(16))));
        // shapes: one the cube hides (its edges, its tag), a ball that hides things (its three rings, depth only, an unseen fill)
        putItem('tsc001', 'p', norm('p', { name: 'Crate', shape: 'cube', p: [2, 0.25, 1], size: [0.5, 0.5, 0.5], colour: '#ff5a4b' }));
        putItem('tsb001', 'p', norm('p', { name: 'Orb', shape: 'sphere', p: [2.5, 0.5, -1], size: [0.5, 0.5, 0.5], look: 'hide' }));
        setRec('cube01', { hide: cube.rec.hide.concat('tsc001') }); shownFor([0, 1.6, 0]); step(2);
        const sc = STU.items.get('tsc001').look, sb = STU.items.get('tsb001').look;
        if (!STU.items.get('tsc001').hid || sc.mesh.visible || !sc.line.visible || sc.name.userData.text !== 'Crate · 12 ▲ · hidden') o.push('a shape the cube hides: ' + J([STU.items.get('tsc001').hid, sc.mesh.visible, sc.line.visible, sc.name.userData.text]));
        if (!sb.mesh.visible || sb.mesh.material.colorWrite !== false || sb.fill.material.visible !== false || !sb.line.visible || sb.line.geometry.attributes.position.count !== 384 || sb.name.userData.text !== 'Orb · 1.8k ▲ · hides things') o.push('a ball that hides things: ' + J([sb.mesh.visible, sb.fill.material.visible, sb.line.visible, sb.line.geometry.attributes.position.count, sb.name.userData.text]));
        if (!pickables().includes(sb.fill) && !pickables().includes(sb.mesh)) o.push('the ball that hides things is not pointable');
        if (see().length) o.push('see-through, editing with shapes: ' + J(see()));
        // a pixel at the hidden box's middle: what is behind it (the same with the box's outline drawn as without), while
        // its model drawn there shows (the box is in the view)
        const W = 320, H = 200, rd = GL.renderer, rt = new THREE.WebGLRenderTarget(W, H), cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 200);
        GL.world.updateMatrixWorld(true);
        cam.position.copy(GL.items.localToWorld(V(-1, 0.32, -0.9))); cam.lookAt(GL.items.localToWorld(V(-1, 0.25, -2))); cam.updateMatrixWorld();
        const pc = GL.items.localToWorld(V(-1, 0.25, -2)).project(cam);
        const px = () => { const b = new Uint8Array(4); rd.setRenderTarget(rt); rd.render(GL.scene, cam); rd.readRenderTargetPixels(rt, Math.round((pc.x + 1) / 2 * W), Math.round((pc.y + 1) / 2 * H), 1, 1, b); rd.setRenderTarget(null); return [b[0], b[1], b[2]]; };
        const d = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
        const pHid = px(); box.holder.visible = false; const pNone = px(); box.holder.visible = true;
        box.model.o.visible = true; box.hidBox.visible = false; const pBox = px(); box.model.o.visible = false; box.hidBox.visible = true; rt.dispose();
        if (d(pHid, pNone) > 3) o.push('the hidden box\\'s middle is not what is behind it: ' + J({ hid: pHid, none: pNone }));
        if (d(pBox, pNone) < 25) o.push('the box drawn there does not show (the view): ' + J({ box: pBox, none: pNone }));
        // not editing: as before (its fade, no tags)
        setEdit(false); step(5);
        if (box.tag.visible || fig.tag.visible || box.holder.visible || box.hid) o.push('not editing: a tag drawn, or the hidden box drawn');
        shownFor(null); step(5);
        if (!box.holder.visible || !box.model.o.visible || box.hidBox.visible || box.a !== 1) o.push('not editing, outside the cube: the box not drawn as it is');
        setEdit(true); step();
        if (!box.tag.visible || box.tag.userData.text !== 'Box · 12 ▲') o.push('editing, the box shown: its tag ' + J(box.tag && box.tag.userData.text));
      } catch (e) { o.push('threw: ' + e.message); }
      finally {
        shownFor(null); select(''); STU.hover = ''; c.src = null; c.g.visible = false; c.hover = null; c.grab = null; XR.on = false;
        removeItem('tsc001'); removeItem('tsb001'); putItem('cube01', 'c', cube0);   // (setRec is no change: put back by hand)
        while (UNDO.length > u0) undo();
        step(5); GL.renderer.setAnimationLoop(frame);
      }
      return o;
    })()`).catch(e => [e.message]);
    if (r.length) errors.push(...r.map(b => 'studio: ' + b));
  });
  await step('studio: editing on the page: a click selects, the arrows move it, a cube grows, Shows under a card links, Add and Delete, Undo', async () => {
    const bad = [];
    await ss(`(setEdit(true), setView('orbit'), orbit.cur = [10, 18, 3.2, -1, 0.3, -2], orbit.to = null, select(''), 0)`);
    await frames(3);
    const at = await ss(`(() => { const v = STU.items.get('box001').proxy.getWorldPosition(new THREE.Vector3()).project(GL.camera); return [(v.x * 0.5 + 0.5) * innerWidth, (-v.y * 0.5 + 0.5) * innerHeight]; })()`);
    await stp.mouse.move(at[0], at[1]);
    if (await ss('STU.hover') !== 'box001') bad.push('the mouse over the box did not light it: ' + await ss('STU.hover'));
    await stp.mouse.click(at[0], at[1]);
    await until(`STU.sel === 'box001'`, 5000);
    if (await ss('STU.sel') !== 'box001' || await ss('X.tab') !== 'item' || await ss('GL.tc && GL.tc.object === STU.items.get("box001").holder') !== true) bad.push('the click did not select the box (its card, the arrows): ' + JSON.stringify([await ss('STU.sel'), await ss('X.tab')]));
    // the page's arrows (TransformControls): a drag is one change, the record follows
    const u0 = await ss('UNDO.length');
    await ss(`(GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }), STU.items.get('box001').holder.position.x += 0.5, GL.tc.dispatchEvent({ type: 'objectChange' }), GL.tc.dispatchEvent({ type: 'dragging-changed', value: false }), 0)`);
    const p = await ss(`STU.items.get('box001').rec.p`);
    if (p[0] !== -0.5 || await ss('UNDO.length') !== u0 + 1) bad.push('the arrows did not move the box as one change: ' + JSON.stringify([p, await ss('UNDO.length')]));
    // a cube's size steps (10 cm), its foot staying on the floor
    await ss(`(select('cube01'), itemAct('grow', '1:0.1'), 0)`);
    const c = await ss(`STU.items.get('cube01').rec`);
    if (c.size.join() !== '1.2,2.1,1.2' || c.p[1] !== 1.05) bad.push('a cube\'s height step: ' + JSON.stringify(c));
    // the Items pane's Shows under the box's card: the box on the cube's Shows list (and off its Hides list), then Undo
    await ss(`(X.tab = 'items', renderPanes(), 0)`);
    await stp.click('#pane-items .stu-ic[data-card="box001"] button[data-act="tick"][data-v="show:box001"]');
    const c2 = await ss(`STU.items.get('cube01').rec`);
    if (!c2.show.includes('box001') || c2.hide.includes('box001')) bad.push('Shows under the box\'s card did not put it on the cube\'s Shows list: ' + JSON.stringify(c2));
    await ss('undo()');
    const c3 = await ss(`STU.items.get('cube01').rec`);
    if (c3.show.includes('box001') || !c3.hide.includes('box001')) bad.push('Undo did not take the link back: ' + JSON.stringify(c3));
    await ss('(undo(), undo(), 0)');
    if (JSON.stringify(await ss(`STU.items.get('box001').rec.p`)) !== '[-1,0.25,-2]' || await ss(`STU.items.get('cube01').rec.size.join()`) !== '1.2,2,1.2' || await ss('unsaved()')) bad.push('Undo did not bring the layout back: ' + JSON.stringify(await ss('collabState()')));
    // a cube's card (v117): what it shows and hides as buttons; one flashes the item in the scene (red: hidden by it),
    // Its card opens that item's card, ✕ takes it off the list (one change, Undo)
    await ss(`(select('cube01'), X.tab = 'item', renderPanes(), 0)`);
    const cardB = await ss(`[...document.querySelectorAll('#pane-item button[data-act^="i:"]')].map(b => b.dataset.act + '=' + b.dataset.v).filter(t => /flash|open|unlist/.test(t)).join()`);
    if (cardB !== 'i:flash=fig001,i:open=fig001,i:unlist=show:fig001,i:flash=snd001,i:open=snd001,i:unlist=show:snd001,i:flash=box001,i:open=box001,i:unlist=hide:box001') bad.push('the cube\'s card lists: ' + cardB);
    await stp.click('#pane-item button[data-act="i:flash"][data-v="box001"]');
    const fl = await ss(`(editStep(true), [STU.flash && STU.flash.id, GL.flashBox.visible, GL.flashBox.material.color.getHex()])`);
    if (!(fl[0] === 'box001' && fl[1] && fl[2] === 0xff5a4b)) bad.push('a press on the box in the cube\'s list did not flash it (red): ' + JSON.stringify(fl));
    await ss(`(STU.flash.at -= 2000, editStep(true), 0)`);
    if (await ss('GL.flashBox.visible')) bad.push('the flash did not end after 1.6 s');
    await stp.click('#pane-item button[data-act="i:open"][data-v="snd001"]');
    if (await ss('STU.sel') !== 'snd001' || await ss('X.tab') !== 'item') bad.push('Its card did not open the sound\'s card: ' + await ss('STU.sel'));
    await ss(`(select('cube01'), X.tab = 'item', renderPanes(), 0)`);
    const u1 = await ss('UNDO.length');
    await stp.click('#pane-item button[data-act="i:unlist"][data-v="hide:box001"]');
    const c5 = await ss(`STU.items.get('cube01').rec`);
    if (c5.hide.includes('box001') || await ss('UNDO.length') !== u1 + 1) bad.push('✕ did not take the box off the cube\'s Hides as one change: ' + JSON.stringify(c5));
    await ss('undo()');
    if (!(await ss(`STU.items.get('cube01').rec.hide`)).includes('box001')) bad.push('Undo did not put the box back on the cube\'s Hides');
    await ss(`(select(''), 0)`);
    // added and deleted: a cube, a sound and an object, each selected; Delete takes it off every cube's lists
    const ids = await ss(`[addCube(), addSound('tone.wav'), addModel('box.glb')]`);
    if (ids.some(i => !i) || await ss('STU.items.size') !== 7) bad.push('Add did not place a cube, a sound and a box: ' + JSON.stringify(ids));
    const placed = await ss(`(() => { const b = objBox(STU.items.get('${ids[2]}')); return b && [+b.min.y.toFixed(3), STU.items.get('${ids[2]}').rec.name, STU.items.get('${ids[2]}').rec.clip]; })()`);
    if (!placed || placed[0] !== 0 || placed[1] !== 'box 2' && placed[1] !== 'box' || placed[2] !== 'Spin') bad.push('a box added: not on the floor, named and with its first take: ' + JSON.stringify(placed));
    await ss(`(toggleLink('${ids[0]}', 'show', '${ids[2]}'), deleteItem('${ids[2]}'), 0)`);
    if (await ss(`STU.items.get('${ids[0]}').rec.show.length`) !== 0) bad.push('a deleted object stayed on its cube\'s list');
    await ss(`(deleteItem('${ids[0]}'), deleteItem('${ids[1]}'), select(''), 0)`);
    if (await ss('STU.items.size') !== 4) bad.push('Delete left items: ' + await ss('STU.items.size'));
    while (await ss('UNDO.length')) await ss('undo()');
    if (await ss('STU.items.size') !== 4 || await ss('unsaved()')) bad.push('Undo all the way did not bring the layout back');
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: the shared state and back, a state from the room taken, bad values ignored', async () => {
    const bad = await ss(`(() => {
      const out = [], same = () => { const a = JSON.stringify(collabState()); collabApply(JSON.parse(a)); return JSON.stringify(collabState()) === a; };
      const s0 = collabState();
      if (s0.scene !== 'test' || Object.keys(s0).sort().join() !== 'c.cube01,o.box001,o.fig001,s.snd001,scene,settings' || !same()) out.push('the state is not the scene and its four items, or apply changed it: ' + JSON.stringify(s0).slice(0, 300));
      // from the room: the box moved (it glides there), the sound gone, a new cube
      const st = JSON.parse(JSON.stringify(s0));
      st['o.box001'].p = [0.5, 0.25, -1]; delete st['s.snd001']; st['c.zz9876'] = { name: 'Corner', p: [2, 1, 2], size: [1, 2, 1], show: ['box001'] };
      collabApply(st);
      const s1 = collabState();
      if (JSON.stringify(s1['o.box001'].p) !== '[0.5,0.25,-1]' || 's.snd001' in s1 || !s1['c.zz9876'] || s1['c.zz9876'].mode !== 'while' || !same()) out.push('the room\\'s state was not taken: ' + JSON.stringify(s1).slice(0, 400));
      if (!STU.items.get('box001').gl) out.push('the moved box does not glide');
      // bad values: ignored (the items kept as they are, nothing made)
      const was = JSON.stringify(collabState()), b = JSON.parse(was);
      Object.assign(b, { 'o.box001': { file: '../x.glb', p: [0, 0, 0] }, 'c.zz9876': { p: [1, 2] }, 's.abcdef': { file: 'tone.wav', p: [0, 1, 0], vol: 'loud' }, 'q.abcdef': 1, 'o.TOOLONG1': { file: 'box.glb', p: [0, 0, 0] } });
      collabApply(b);
      if (JSON.stringify(collabState()) !== was) out.push('bad values were taken: ' + JSON.stringify(collabState()).slice(0, 400));
      collabApply(s0);
      if (JSON.stringify(collabState()) !== JSON.stringify(s0)) out.push('the first state did not come back');
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: a pretend headset carries an object, both grips size it, a corner stretches a cube, the sticks walk and turn', async () => {
    await until(`[...STU.items.values()].every(it => !it.gl)`, 5000);   // (the glides from the room's state done)
    const bad = await ss(`(() => {
      const out = [], it = STU.items.get('box001'), cube = STU.items.get('cube01');
      setEdit(true); XR.on = true; XR.clear = true; GL.world.updateMatrixWorld(true);
      const ctl = (c, p, hand, axes) => { c.src = { targetRayMode: 'tracked-pointer', handedness: hand || 'right', gamepad: axes ? { axes, buttons: [] } : null }; c.g.visible = true; c.g.matrix.compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); };
      const [a, b] = XR.ctrls, w0 = it.holder.getWorldPosition(new THREE.Vector3()), u0 = UNDO.length;
      ctl(a, [w0.x, w0.y + 0.2, w0.z + 0.3]); a.hover = { kind: 'item', id: 'box001' }; xrGrab(a, true);
      if (!a.grab || a.grab.id !== 'box001' || !it.carry) out.push('the grip did not take the box');
      ctl(a, [w0.x + 0.3, w0.y + 0.4, w0.z + 0.3]); carry(a, 0.016);
      const w1 = it.holder.getWorldPosition(new THREE.Vector3());
      if (Math.abs(w1.x - w0.x - 0.3) > 1e-3 || Math.abs(w1.y - w0.y - 0.2) > 1e-3) out.push('the box did not follow the hand: moved ' + w1.clone().sub(w0).toArray().map(v => v.toFixed(3)));
      // the other hand takes it too: both size it with the distance between them
      ctl(b, [w1.x + 0.1, w1.y, w1.z]); b.hover = { kind: 'item', id: 'box001' }; xrGrab(b, true);
      ctl(a, [w1.x - 0.1, w1.y, w1.z]); carry(a, 0.016); carry(b, 0.016);
      ctl(b, [w1.x + 0.2, w1.y, w1.z]); ctl(a, [w1.x - 0.2, w1.y, w1.z]); carry(a, 0.016); carry(b, 0.016);
      xrGrab(b, false); xrGrab(a, false);
      if (Math.abs(it.rec.s - 2) > 0.01 || it.carry) out.push('both grips did not size it twice as big: ' + it.rec.s);
      if (UNDO.length !== u0 + 1) out.push('the carry was not one change for Undo');
      // a selected cube's corner: the grip stretches it, the opposite corner staying
      select('cube01'); GL.world.updateMatrixWorld(true);
      const r0 = cube.rec, k = 7, c0 = new THREE.Vector3(r0.size[0] / 2, r0.size[1] / 2, r0.size[2] / 2).add(new THREE.Vector3(...r0.p)), opp = new THREE.Vector3(...r0.p).sub(new THREE.Vector3(r0.size[0] / 2, r0.size[1] / 2, r0.size[2] / 2));
      const wc = GL.world.localToWorld(c0.clone());
      ctl(a, wc.toArray()); a.hover = { kind: 'item', id: 'cube01', corner: k }; xrGrab(a, true);
      if (!a.grab || a.grab.target !== 'corner') out.push('the grip on a corner did not take it');
      ctl(a, wc.clone().add(new THREE.Vector3(0.4, 0, 0)).toArray()); carry(a, 0.016); xrGrab(a, false);
      const r1 = cube.rec, opp1 = new THREE.Vector3(...r1.p).sub(new THREE.Vector3(r1.size[0] / 2, r1.size[1] / 2, r1.size[2] / 2));
      if (Math.abs(r1.size[0] - r0.size[0] - 0.4) > 0.002 || opp1.distanceTo(opp) > 0.002) out.push('the corner did not stretch the cube: ' + JSON.stringify([r0, r1]));
      // the sticks (VR, nothing carried): the left walks (the scene moves, not the rig), the right turns 30 degrees a flick
      XR.walk.x = XR.walk.z = XR.walk.yaw = 0; XR.head.set(0, 0, 0); XR.headQ.identity(); GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity();
      ctl(a, [0.2, -0.3, -0.3], 'left', [0, 0, 0, -1]); stickWalk(a, a.src.gamepad, 0.5);
      if (Math.abs(XR.walk.z - 0.75) > 1e-6 || Math.abs(XR.walk.x) > 1e-6) out.push('the left stick did not walk: ' + JSON.stringify(XR.walk));
      const tu0 = HOST.xr.turn ? HOST.xr.turn() : 'steps'; if (HOST.xr.setTurn) HOST.xr.setTurn('steps');   // (v202: Turn: steps flicks; smooth turns by the time)
      ctl(b, [0.2, -0.3, -0.3], 'right', [0, 0, 1, 0]); stickWalk(b, b.src.gamepad, 0.016); stickWalk(b, b.src.gamepad, 0.016);
      if (Math.abs(XR.walk.yaw - Math.PI / 6) > 1e-6) out.push('the right stick did not turn 30 degrees once a flick: ' + XR.walk.yaw);
      if (HOST.xr.setTurn) {
        HOST.xr.setTurn('smooth'); const y0 = XR.walk.yaw, w0 = [XR.walk.x, XR.walk.z]; stickWalk(b, b.src.gamepad, 0.5);
        if (Math.abs(XR.walk.yaw - y0 - Math.PI / 4) > 1e-6) out.push('Turn: smooth: half a second at full push did not turn 45 degrees: ' + (XR.walk.yaw - y0));
        XR.walk.yaw = y0; [XR.walk.x, XR.walk.z] = w0; HOST.xr.setTurn(tu0);
      }
      xrPlace(); if (Math.abs(GL.world.position.z - XR.walk.z) > 1e-9 || GL.rig.position.length() > 0) out.push('the walk moved the rig, not the scene');
      // passthrough: no stick walk (you walk for real)
      XR.clear = false; const wz = XR.walk.z; stickWalk(a, a.src.gamepad, 0.5); XR.clear = true;
      if (XR.walk.z !== wz) out.push('the stick walked in passthrough');
      // the trigger pointing at nothing clears the selection
      a.hover = null; xrPress(a);
      if (STU.sel) out.push('the trigger on nothing kept the selection');
      xrRecenter();
      if (XR.walk.x || XR.walk.z || XR.walk.yaw) out.push('Recenter did not reset the walk');
      for (const c of XR.ctrls) { c.src = null; c.g.visible = false; c.hover = null; c.grab = null; }
      XR.on = false; STU.hover = ''; GL.rig.position.set(0, 0, 0); GL.world.position.set(0, 0, 0); GL.world.quaternion.identity();
      while (UNDO.length) undo();
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: the sticks while something is carried (free moving off: nothing tilts): the left stick up sizes it (twice in 1.5 s, about its middle), left or right spins it about its own upright axis (the box level: the vertical); the right stick up pushes it away, left or right spins it too; a group about its pivot, a sound\'s reach; a locked item refused; one Undo step each', async () => {
    await until(`[...STU.items.values()].every(it => !it.gl)`, 5000);
    const bad = await ss(`(() => {
      const out = [], it = STU.items.get('box001'), near = (a, b, e) => Math.abs(a - b) <= (e || 1e-4), V = (...a) => new THREE.Vector3(...a);
      setEdit(true); XR.on = true; XR.clear = true; XR.free = false; GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity(); GL.world.position.set(0, 0, 0); GL.world.quaternion.identity(); GL.world.updateMatrixWorld(true);
      const ctl = (c, p, hand, axes) => { c.src = { targetRayMode: 'tracked-pointer', handedness: hand, gamepad: { axes: axes || [0, 0, 0, 0], buttons: [] } }; c.g.visible = true; c.g.matrix.compose(V(...p), new THREE.Quaternion(), V(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); };
      const [a, b] = XR.ctrls, mid = x => itemTopInto(x, V(), true), u0 = UNDO.length, rec0 = JSON.stringify(it.rec), s0 = it.rec.s, q0 = new THREE.Quaternion(...it.rec.q).normalize();
      const w0 = it.holder.getWorldPosition(V()), h0 = [w0.x, w0.y + 0.2, w0.z + 0.6], m0 = mid(it);
      ctl(a, h0, 'right'); ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left');
      a.hover = { kind: 'item', id: 'box001' }; xrGrab(a, true);
      if (!a.grab || a.grab.id !== 'box001') out.push('the grip did not take the box');
      // the left stick (the other hand's: it carries nothing) up, held 1.5 s: twice the size, its middle where it was
      ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left', [0, 0, 0, -1]); carry(a, 1.5);
      if (!near(it.holder.scale.x, 2 * s0, 1e-6) || mid(it).distanceTo(m0) > 1e-4) out.push('the left stick up did not size it twice about its middle: ' + it.holder.scale.x + ' ' + mid(it).distanceTo(m0));
      // walking does nothing meanwhile
      const wz = XR.walk.z; stickWalk(b, b.src.gamepad, 0.5);
      if (XR.walk.z !== wz) out.push('the left stick walked while something was carried');
      // the left stick right, 1 s (free moving off: it cannot tilt, so both sticks spin it): a quarter turn about its own
      // upright axis, here the vertical (the box is level; its near side to the right), its middle kept
      ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left', [0, 0, 1, 0]); carry(a, 1);
      const want = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2).multiply(q0);
      if (it.holder.quaternion.angleTo(want) > 1e-4 || mid(it).distanceTo(m0) > 1e-4) out.push('the left stick right did not turn it a quarter about its middle: ' + it.holder.quaternion.toArray().map(v => v.toFixed(4)) + ' ' + mid(it).distanceTo(m0));
      // the right stick up, 0.5 s: pushed away along the hand's line to it (its reach e^0.75 times), the rest kept
      ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left'); ctl(a, h0, 'right', [0, 0, 0, -1]); carry(a, 0.5);
      const push = w0.clone().sub(V(...h0)).multiplyScalar(Math.exp(0.75) - 1), m1 = mid(it);
      if (m1.distanceTo(m0.clone().add(push)) > 1e-4 || !(m1.distanceTo(V(...h0)) > m0.distanceTo(V(...h0)) + 0.1)) out.push('the right stick up did not push it away: ' + m1.toArray().map(v => v.toFixed(3)));
      // the right stick left, 1 s: back a quarter turn
      ctl(a, h0, 'right', [0, 0, -1, 0]); carry(a, 1);
      if (it.holder.quaternion.angleTo(q0) > 1e-4) out.push('the right stick left did not turn it back');
      ctl(a, h0, 'right'); xrGrab(a, false);
      if (!near(it.rec.s, 2 * s0) || it.carry) out.push('the size was not written: ' + it.rec.s);
      if (UNDO.length !== u0 + 1) out.push('the carry with the sticks was not one Undo step: ' + (UNDO.length - u0));
      undo();
      if (JSON.stringify(it.rec) !== rec0) out.push('Undo did not put it back');
      // a group (the box and the cube) about its pivot: twice the size and a quarter turn
      const gid = 'grp0v1'; change(() => putItem(gid, 'g', norm('g', { name: 'Pair', items: ['box001', 'cube01'] })));
      const g = STU.items.get(gid), cube = STU.items.get('cube01'), bp = V(...it.rec.p), cp = V(...cube.rec.p), cy = cube.rec.yaw, cs = cube.rec.size.slice(), u1 = UNDO.length;
      select(''); a.hover = { kind: 'item', id: 'box001' }; ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left'); xrGrab(a, true);
      if (!a.grab || a.grab.target !== 'group') out.push('the grip on a member did not take its group');
      const P = g.base ? g.base.P.clone() : V();
      ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left', [0, 0, 0, -1]); carry(a, 1.5);
      ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left', [0, 0, 1, 0]); carry(a, 1);
      ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left'); xrGrab(a, false);
      const at = p => p.clone().sub(P).multiplyScalar(2).applyAxisAngle(V(0, 1, 0), Math.PI / 2).add(P);
      if (V(...it.rec.p).distanceTo(at(bp)) > 2e-3 || !near(it.rec.s, 2 * s0) || new THREE.Quaternion(...it.rec.q).normalize().angleTo(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2).multiply(q0)) > 1e-3) out.push('the group did not size and turn the box about its pivot: ' + JSON.stringify(it.rec));
      if (V(...cube.rec.p).distanceTo(at(cp)) > 2e-3 || !near(cube.rec.yaw, cy + Math.PI / 2, 1e-3) || cube.rec.size.some((v, i) => !near(v, 2 * cs[i], 2e-3))) out.push('the group did not size and turn the cube about its pivot: ' + JSON.stringify(cube.rec));
      if (UNDO.length !== u1 + 1) out.push('the group\\'s carry was not one Undo step');
      undo(); undo();
      if (STU.items.has(gid) || JSON.stringify(it.rec) !== rec0) out.push('Undo did not take the group back');
      // a sound: the left stick sizes its reach
      const snd = STU.items.get('snd001'), r0 = snd.rec.r, u2 = UNDO.length;
      a.hover = { kind: 'item', id: 'snd001' }; xrGrab(a, true);
      ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left', [0, 0, 0, -1]); carry(a, 1.5);
      ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left'); xrGrab(a, false);
      if (!near(snd.rec.r, Math.min(20, 2 * r0), 0.011) || UNDO.length !== u2 + 1) out.push('the left stick did not size the sound\\'s reach: ' + snd.rec.r);
      undo();
      // locked in place: the grip refused, so the sticks do nothing
      change(() => setRec('box001', { locked: true }));
      const rl = JSON.stringify(it.rec), u3 = UNDO.length;
      a.hover = { kind: 'item', id: 'box001' }; xrGrab(a, true);
      if (a.grab) { out.push('the grip took a locked box'); ctl(b, [w0.x - 0.4, w0.y, w0.z + 0.5], 'left', [0, 0, 0, -1]); carry(a, 1.5); xrGrab(a, false); }
      if (JSON.stringify(it.rec) !== rl || UNDO.length !== u3) out.push('a locked box was changed by the sticks');
      undo();
      for (const c of XR.ctrls) { c.src = null; c.g.visible = false; c.hover = null; c.grab = null; }
      XR.on = false; STU.hover = ''; select('');
      while (UNDO.length) undo();
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: in a headset, inside a model and pointing at nothing it is pointed at (another item in front wins; outside, nothing); in Walk view the same, the floor still walking; Hold it carries it with a grip on nothing (one Undo step)', async () => {
    await until(`[...STU.items.values()].every(it => !it.gl) && STUDIO.ready()`, 10000);
    await frames(4);
    const bad = await ss(`(() => {
      const out = [], fig = STU.items.get('fig001'), [a, b] = XR.ctrls;
      setEdit(true); select(''); XR.on = true; XR.clear = true; XR.hold = '';
      GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity(); GL.world.position.set(0, 0, 0); GL.world.quaternion.identity(); GL.world.scale.setScalar(1); GL.world.updateMatrixWorld(true);
      const ctl = (c, p, q, hand, axes) => { c.src = { targetRayMode: 'tracked-pointer', handedness: hand || 'right', gamepad: axes ? { axes, buttons: [] } : null }; c.g.visible = true; c.g.matrix.compose(new THREE.Vector3(...p), q || new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); };
      const aim = (from, to) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), to.clone().sub(from).normalize());
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      // the controller inside the figure's unseen box, high in it (clear of its sound), pointing up and back at nothing
      const fb = new THREE.Box3().setFromObject(fig.proxy), c0 = fb.getCenter(new THREE.Vector3()), pin = new THREE.Vector3(c0.x, fb.max.y - 0.12, c0.z);
      const away = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 1).normalize());
      ctl(a, pin.toArray(), away); xrPoint(a, 0.016);
      const h1 = a.hover && { kind: a.hover.kind, id: a.hover.id, inside: !!a.hover.inside, d: a.hover.point && fb.distanceToPoint(a.hover.point) };
      if (!h1 || h1.kind !== 'item' || h1.id !== 'fig001' || !h1.inside || h1.d > 1e-3) out.push('pointing at nothing from inside the figure\\'s box: not the figure, its dot on its box: ' + JSON.stringify(h1));
      xrPress(a);
      if (STU.sel !== 'fig001') out.push('the trigger there did not select the figure: ' + STU.sel);
      // from there at the box: the box (something hit wins over the box you stand in)
      const bw = STU.items.get('box001').holder.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.05, 0));
      ctl(a, pin.toArray(), aim(pin, bw)); xrPoint(a, 0.016);
      if (!a.hover || a.hover.id !== 'box001' || a.hover.inside) out.push('pointing at the box from inside the figure\\'s box: not the box: ' + JSON.stringify(a.hover && [a.hover.kind, a.hover.id, a.hover.inside]));
      // outside every box, pointing at nothing: nothing (and the trigger clears the selection, as before)
      ctl(a, [0, 2.6, 3], away); xrPoint(a, 0.016);
      if (a.hover && a.hover.kind === 'item') out.push('outside every box, pointing at nothing: an item: ' + a.hover.id);
      xrPress(a);
      if (STU.sel) out.push('the trigger at nothing outside every box kept the selection');
      // editing off: nothing pointed at, inside or not
      setEdit(false); ctl(a, pin.toArray(), away); xrPoint(a, 0.016);
      if (a.hover && a.hover.kind === 'item') out.push('editing off, inside the figure: it was pointed at');
      setEdit(true);
      // Hold it on the figure's headset card: the next grip of the other hand, on nothing, carries it from where it stands
      select('fig001'); X.tab = 'item'; X.scroll = {}; draw();
      let hr = null;
      for (let off = 0; off < 8000 && !hr; off += 150) { X.scroll.item = off; draw(); hr = XR.main.regions.find(q => q.id === 'hold'); }
      if (!hr) out.push('the figure\\'s headset card has no Hold it');
      else hr.fn();
      if (XR.hold !== 'fig001') out.push('Hold it did not arm: ' + XR.hold);
      if (paneBlocks('item').filter(b => !b.xr).some(x => (x.row || []).some(r => r.id === 'hold'))) out.push('Hold it is on the page\\'s card too');
      const u0 = UNDO.length, w0 = fig.holder.getWorldPosition(new THREE.Vector3()), p0 = JSON.stringify(fig.rec.p);
      ctl(b, [3, 1, 3], away); b.hover = null; xrGrab(b, true);
      if (!b.grab || b.grab.id !== 'fig001' || b.grab.target !== 'item' || XR.hold) out.push('a grip on nothing after Hold it did not take the figure: ' + JSON.stringify(b.grab && [b.grab.target, b.grab.id]) + ' ' + XR.hold);
      ctl(b, [3.4, 1.2, 3], away); if (b.grab) carry(b, 0.016);
      const w1 = fig.holder.getWorldPosition(new THREE.Vector3());
      if (Math.abs(w1.x - w0.x - 0.4) > 1e-3 || Math.abs(w1.y - w0.y - 0.2) > 1e-3 || Math.abs(w1.z - w0.z) > 1e-3) out.push('the figure did not follow the hand from where it stood: moved ' + w1.clone().sub(w0).toArray().map(v => v.toFixed(3)));
      xrGrab(b, false);
      if (UNDO.length !== u0 + 1 || JSON.stringify(fig.rec.p) === p0) out.push('the carry was not one change for Undo: ' + (UNDO.length - u0));
      undo();
      if (JSON.stringify(fig.rec.p) !== p0) out.push('Undo did not put the figure back');
      // without it, a grip on nothing takes nothing; armed, another selection or editing off disarms it
      b.hover = null; xrGrab(b, true);
      if (b.grab) out.push('a grip on nothing took something without Hold it');
      xrGrab(b, false);
      select('fig001'); itemAct('hold'); select('box001'); holdStep();
      if (XR.hold) out.push('another selection did not disarm Hold it');
      select('fig001'); itemAct('hold'); itemAct('hold');
      if (XR.hold) out.push('Hold it pressed again did not disarm it');
      for (const c of XR.ctrls) { c.src = null; c.g.visible = false; c.hover = null; c.grab = null; }
      XR.on = false; STU.hover = ''; select(''); X.tab = 'scene'; X.scroll = {};
      // Walk view on a page: the camera inside the figure's box, looking up: a click selects it; down at the floor it walks
      setView('walk'); WALK.pos.set(c0.x, 1.6, c0.z); WALK.yaw = 0; WALK.pitch = 1.1; WALK.to = null; walkStep(0); GL.camera.updateMatrixWorld(true);
      const inFig = fb.containsPoint(GL.camera.position);
      const cx = window.innerWidth / 2, cy = window.innerHeight / 2, hv = pagePick(pointerRay(cx, cy));
      clickAt(cx, cy);
      if (!inFig || !hv || hv.id !== 'fig001' || STU.sel !== 'fig001' || WALK.to) out.push('Walk view inside the figure\\'s box, a click on nothing: ' + JSON.stringify({ inFig, hv: hv && hv.id, sel: STU.sel, to: !!WALK.to }));
      WALK.pitch = -1.1; walkStep(0); GL.camera.updateMatrixWorld(true); clickAt(cx, cy);
      if (!WALK.to || STU.sel !== 'fig001') out.push('Walk view inside the figure\\'s box, a click on the floor did not walk there: ' + JSON.stringify({ to: !!WALK.to, sel: STU.sel }));
      WALK.to = null;
      setView('orbit'); select('');
      while (UNDO.length) undo();
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: a headset\'s stick scrolls the pane its ray is on (up and down, held at the ends; not while it carries something), and walks again pointing away', async () => {
    const bad = await ss(`(() => {
      const out = [], [a] = XR.ctrls;
      setEdit(true); XR.on = true; XR.clear = true; select('fig001'); X.tab = 'item'; X.scroll = {};
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };
      const ctl = (c, p, q, hand, axes) => { c.src = { targetRayMode: 'tracked-pointer', handedness: hand || 'left', gamepad: axes ? { axes, buttons: [] } : null }; c.g.visible = true; c.g.matrix.compose(new THREE.Vector3(...p), q || new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); c.o.setFromMatrixPosition(c.g.matrix); };
      draw();
      const max = X.scrollMax.item || 0;
      if (!(max > 0)) out.push('the figure\\'s headset card does not overflow the panel: ' + max);
      // the ray on the panel (its mesh shown, the controller 0.6 m in front of it), the left stick pushed down: it scrolls
      XR.main.mesh.visible = true; GL.rig.updateMatrixWorld(true);
      const m = XR.main.mesh, pw = m.getWorldPosition(new THREE.Vector3()), pn = new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion()));
      const from = pw.clone().addScaledVector(pn, 0.6), face = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), pn.clone().negate());
      XR.walk.x = XR.walk.z = XR.walk.yaw = 0; XR.head.set(0, 1.6, 0); XR.headQ.identity();
      ctl(a, from.toArray(), face, 'left', [0, 0, 0, 0.9]);
      xrPoint(a, 0.1);
      if (!a.hover || a.hover.kind !== 'panel' || a.hover.P !== XR.main) out.push('the ray in front of the panel is not on it: ' + (a.hover && a.hover.kind));
      const s1 = X.scroll.item || 0;
      for (let k = 0; k < 6; k++) xrPoint(a, 0.1);
      const s2 = X.scroll.item || 0;
      if (!(s1 > 0 && s2 > s1)) out.push('the stick pushed down did not scroll the pane: ' + [s1, s2]);
      if (XR.walk.x || XR.walk.z) out.push('the left stick walked while its ray was on the panel: ' + JSON.stringify(XR.walk));
      for (let k = 0; k < 80; k++) xrPoint(a, 0.1);
      if (X.scroll.item !== max) out.push('held down, it did not stop at the pane\\'s end: ' + X.scroll.item + ' of ' + max);
      // in the dead zone nothing; pushed up it scrolls back to the top and stops there
      a.src.gamepad.axes[3] = 0.12; const s3 = X.scroll.item; xrPoint(a, 0.1);
      if (X.scroll.item !== s3) out.push('a stick within its dead zone scrolled');
      a.src.gamepad.axes[3] = -1; for (let k = 0; k < 80; k++) xrPoint(a, 0.1);
      if (X.scroll.item !== 0) out.push('pushed up it did not scroll back to the top: ' + X.scroll.item);
      // a ramp: held longer, faster (from a third of the speed)
      a.src.gamepad.axes[3] = 0; xrPoint(a, 0.05);
      a.src.gamepad.axes[3] = 0.6; xrPoint(a, 0.05); const v1 = X.scroll.item; for (let k = 0; k < 12; k++) xrPoint(a, 0.05); const t0 = X.scroll.item; xrPoint(a, 0.05); const v2 = X.scroll.item - t0;
      if (!(v2 > v1 * 1.5)) out.push('held, the scroll did not speed up: ' + [v1, v2]);
      // the right stick on the panel neither turns nor scrolls sideways; carrying something, no scroll
      const yaw0 = XR.walk.yaw; ctl(XR.ctrls[1], from.toArray(), face, 'right', [0, 0, 1, 0]); xrPoint(XR.ctrls[1], 0.1); xrPoint(XR.ctrls[1], 0.1);
      if (XR.walk.yaw !== yaw0) out.push('the right stick turned while its ray was on the panel');
      XR.ctrls[1].src = null; XR.ctrls[1].g.visible = false; XR.ctrls[1].hover = null;
      a.grab = { target: 'panel', q0: new THREE.Quaternion(), o0: a.o.clone(), p0: a.o.clone(), reach: 1, r0: new THREE.Quaternion() };
      const s4 = X.scroll.item; a.src.gamepad.axes[3] = 1; stickScroll(a, a.src.gamepad, 0.5);
      if (X.scroll.item !== s4) out.push('a hand carrying something scrolled');
      a.grab = null;
      // pointing away from the panel: the left stick walks again, and nothing scrolls
      const up = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0));
      ctl(a, [0, 1.2, 0], up, 'left', [0, 0, 0, -1]); const s5 = X.scroll.item;
      xrPoint(a, 0.5);
      if (!(XR.walk.z > 0.5) || X.scroll.item !== s5) out.push('pointing away, the left stick did not walk (or still scrolled): ' + JSON.stringify([XR.walk, X.scroll.item, s5]));
      xrRecenter(); XR.turnArm = true;
      XR.main.mesh.visible = false;
      for (const c of XR.ctrls) { c.src = null; c.g.visible = false; c.hover = null; c.grab = null; }
      XR.on = false; STU.hover = ''; select(''); X.tab = 'scene'; X.scroll = {}; GL.rig.position.set(0, 0, 0); GL.world.position.set(0, 0, 0); GL.world.quaternion.identity();
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: New scene (the page\'s field, a headset\'s keypad, its rules) and From another scene only with a relay that takes uploads; a circle made for one scene writes its saved layout', async () => {
    const bad = await ss(`(async () => {
      const out = [], keep = { fetch: window.fetch, src: Object.assign({}, SRC), kp: HOST.collab.keypad, ls: listScenes, os: openScene, el: editLocked, live: HOST.collab.live, edit: STU.edit, ri: removeItem, pi: putItem };
      const opened = [], posts = [], asked = [], has = (tab, id) => paneBlocks(tab).some(b => (b.row || []).some(x => x.id === id) || (b.list || []).some(x => x.id === id));
      const wait = async (f, ms) => { for (const end = performance.now() + (ms || 3000); performance.now() < end; await new Promise(r => setTimeout(r, 30))) if (f()) return true; return false; };
      try {
        setEdit(true);
        // the folder of scenes (read only): neither
        if (has('scene', 'newscene')) out.push('New scene offered with a folder of scenes');
        if (has('add', 'from')) out.push('From another scene offered with a folder of scenes');
        // a relay that takes uploads (stubbed): New scene on the page, through its field
        Object.assign(SRC, { kind: 'relay', base: 'http://relay.test', token: '', state: 'ok', save: true, upload: true, held: false, scenes: [{ name: 'test' }, { name: 'other' }] });
        HOST.collab.keypad = undefined;
        listScenes = async () => {};
        openScene = (n, how) => { opened.push([n, how]); };
        window.fetch = async (u, o) => {
          u = String(u);
          if (o && o.method === 'POST' && u === 'http://relay.test/api/scenes') {
            const n = JSON.parse(o.body).name; posts.push(n);
            return n === 'taken' ? new Response('{"error":"there is a scene (or a file) by that name"}', { status: 409 }) : new Response(JSON.stringify({ ok: true, name: n }), { status: 201 });
          }
          return new Response('{"error":"not here"}', { status: 404 });
        };
        if (!has('scene', 'newscene') || !has('add', 'from')) out.push('a relay that takes uploads: New scene or From another scene not offered: ' + [has('scene', 'newscene'), has('add', 'from')]);
        X.tab = 'scene'; act('newscene'); renderPanes();
        const inp = document.querySelector('#stuSceneName');
        if (!inp) out.push('New scene on the page did not open its field');
        else {
          inp.value = 'Made here'; inp.dispatchEvent(new Event('input', { bubbles: true }));
          document.querySelector('#pane-scene [data-act="scenemake"]').click();
          if (!await wait(() => opened.length)) out.push('Make it did not make and open the scene');
          if (JSON.stringify(posts) !== '["Made here"]' || JSON.stringify(opened) !== '[["Made here","pick"]]' || NS.open || NS.note) out.push('Make it: ' + JSON.stringify({ posts, opened, open: NS.open, note: NS.note }));
        }
        // its rules: a bad name refused here (nothing sent), a name taken said
        posts.length = 0; opened.length = 0;
        await sceneMake('-dash'); const n1 = NS.note; await sceneMake('nul'); const n2 = NS.note; await sceneMake('taken');
        if (posts.join() !== 'taken' || opened.length || !/A scene's name/.test(n1) || !/A scene's name/.test(n2) || !/There is a scene called taken already/.test(NS.note)) out.push('the name rules: ' + JSON.stringify({ posts, opened, n1, n2, note: NS.note }));
        NS.note = '';
        // a headset: only with the shell's keypad; its name from the keypad (cancelled: nothing)
        XR.on = true;
        if (has('scene', 'newscene')) out.push('a headset without the shell\\'s keypad offers New scene');
        let give = null;
        HOST.collab.keypad = async o => { asked.push(o); return give; };
        if (!has('scene', 'newscene')) out.push('a headset with the shell\\'s keypad does not offer New scene');
        posts.length = 0; opened.length = 0;
        await sceneAsk();
        give = 'from headset'; await sceneAsk();
        if (asked.length !== 2 || asked[0].title !== 'New scene' || asked[0].max !== 64 || JSON.stringify(posts) !== '["from headset"]' || JSON.stringify(opened) !== '[["from headset","pick"]]') out.push('the headset\\'s keypad: ' + JSON.stringify({ asked, posts, opened }));
        if (paneBlocks('scene').some(b => b.input)) out.push('the headset\\'s pane has the page\\'s field');
        XR.on = false;
        // a visitor, a locked scene, a read-only relay: neither
        OPT.visit = true; const v1 = has('scene', 'newscene') || has('add', 'from'); OPT.visit = false;
        editLocked = () => true; const v2 = has('scene', 'newscene') || has('add', 'from'); editLocked = keep.el;
        SRC.upload = false; const v3 = has('scene', 'newscene') || has('add', 'from'); SRC.upload = true;
        if (v1 || v2 || v3) out.push('offered to a visitor, while locked or on a read-only relay: ' + [v1, v2, v3]);
        // a circle made for one scene (its state names the scene, no item): opened to write its saved layout; with items, the room's
        opened.length = 0;
        HOST.collab.live = () => ({ id: 'stnew1', story: 'studio' });
        removeItem = () => {}; putItem = () => null;   // (the test scene's items stay as they are)
        collabApply({ scene: 'other' });
        collabApply({ scene: 'third', 'o.abcdef': { name: 'A', file: 'box.glb', p: [0, 0, 0] } });
        HOST.collab.live = () => ({ id: 'stnew2', story: 'studio' });
        collabApply({ scene: STU.scene });
        if (JSON.stringify(opened) !== JSON.stringify([['other', 'fresh'], ['third', 'room'], [STU.scene, 'fresh']])) out.push('a circle made for one scene: ' + JSON.stringify(opened));
        // (v179) opened fresh, its layout not read here and nothing placed: the shell is sent nothing (its name alone could
        // land after another device's layout and empty the circle); once read, or with an item, the state as ever
        const kf = { fresh: STU.fresh, write: STU.write, items: STU.items };
        try {
          Object.assign(STU, { fresh: true, write: true, items: new Map() });
          const w = [HOST.cur.collab.state()];
          STU.write = false; w.push((HOST.cur.collab.state() || {}).scene === STU.scene);
          STU.write = true; STU.items = kf.items; w.push(!!HOST.cur.collab.state());
          if (w[0] !== undefined || !w[1] || !w[2]) out.push('a scene opened fresh sends nothing until its layout is read or an item is placed: ' + JSON.stringify(w));
        } finally { Object.assign(STU, kf); }
      } finally {
        window.fetch = keep.fetch; HOST.collab.keypad = keep.kp; listScenes = keep.ls; openScene = keep.os; editLocked = keep.el; HOST.collab.live = keep.live; removeItem = keep.ri; putItem = keep.pi; OPT.visit = false; XR.on = false;
        Object.assign(SRC, keep.src); Object.assign(NS, { open: false, name: '', note: '', making: false, asking: false }); STU.stId = ''; setEdit(keep.edit); X.tab = 'scene'; renderPanes();
      }
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: the relay\'s watch (a scene added, a layout removed) and its password (one refusal told once, nothing more asked until another)', async () => {
    const bad = await ss(`(async () => {
      const out = [], keep = { fetch: window.fetch, saw: HOST.collab.relaySaw, find: HOST.collab.relayFind, fs: findSource, src: Object.assign({}, SRC), stu: [STU.saved, STU.savedAt, STU.savedBy, STU.mine] };
      let fetched = 0, sawn = [], found = 0, tok = 'old';
      try {
        // the watch: a scene folder added (the picker follows), the scene's layout.json removed (no saved layout, the items kept)
        SRC.kind = 'relay';
        onScenesEvent({ scenes: [{ name: 'test', files: 4 }, { name: 'atelier', files: 5 }, { name: '../no' }] });
        if (SRC.scenes.map(s => s.name).join() !== 'test,atelier') out.push('a scene added: the picker has ' + SRC.scenes.map(s => s.name));
        onLayoutEvent({ name: 'test', at: null, gone: true });
        if (STU.savedAt !== 0 || !unsaved() || STU.items.size !== 4 || !/^Unsaved changes/.test(savedLine())) out.push('the layout removed: ' + JSON.stringify([STU.savedAt, unsaved(), STU.items.size, savedLine()]));
        [STU.saved, STU.savedAt, STU.savedBy, STU.mine] = keep.stu;
        // the password: the first refusal goes to the shell (its prompts), and nothing more goes to the relay until the shell
        // holds another password, the same one seen twice (one being checked is not taken)
        window.fetch = async () => { fetched++; return new Response('{"error":"missing or wrong token"}', { status: 401, headers: { 'Content-Type': 'application/json' } }); };
        HOST.collab.relaySaw = (b, st, sent) => { sawn.push([st, sent]); };
        HOST.collab.relayFind = async () => ({ base: 'http://relay.test', token: tok });
        findSource = () => { found++; };
        Object.assign(SRC, { base: 'http://relay.test', token: 'old', held: false, state: 'ok' });
        for (const p of ['scenes/test/box.glb', 'scenes/test/figure.fbx', 'api/scenes']) { try { await call('http://relay.test/' + p); out.push('a refused call did not throw'); } catch (e) { if (e.status !== 401) out.push('a refused call threw ' + e.status); } }
        if (fetched !== 1 || JSON.stringify(sawn) !== '[[401,"old"]]' || !SRC.held || SRC.state !== 'auth') out.push('after the first refusal: ' + JSON.stringify({ fetched, sawn, held: SRC.held, state: SRC.state }));
        if (!/This relay needs its password/.test(paneBlocks('scene').map(b => b.p || '').join(' '))) out.push('the Scene pane does not say the relay needs its password');
        await authStep(); await authStep();
        tok = 'new'; await authStep();
        if (found) out.push('a password seen once (perhaps still being checked) was taken');
        await authStep();
        if (found !== 1 || SRC.held || fetched !== 1) out.push('another password held twice did not list the scenes again: ' + JSON.stringify({ found, held: SRC.held, fetched }));
      } finally {
        unlater(SRC.retry); window.fetch = keep.fetch; HOST.collab.relaySaw = keep.saw; HOST.collab.relayFind = keep.find; findSource = keep.fs;
        Object.assign(SRC, keep.src, { held: false, retry: 0 }); dirty(true);
      }
      return out;
    })()`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: the sound plays from its place through an HRTF panner once shown, silent while muted', async () => {
    const bad = [];
    await stp.evaluate(() => HOST.audio.mute(false));
    await stp.click('#explore .tabs button[data-tab="scene"]');   // (a tap: the sound may start)
    await ss(`(X.tab = 'scene', renderPanes(), shownFor([0, 1.6, 0]), 0)`);
    if (!await until(`!!(STU.items.get('snd001').src && STU.items.get('snd001').gt > 0.1)`, 15000)) bad.push('the shown sound did not start: ' + JSON.stringify(await ss(`[!!HOST.audio.fx(), HOST.audio.muted, STUDIO.state().sounds, STU.items.get('snd001').shown]`)));
    else {
      const p = await ss(`(() => { const it = STU.items.get('snd001'), n = it.pan, w = it.holder.getWorldPosition(new THREE.Vector3()); return [n.panningModel, n.distanceModel, n.refDistance, n.maxDistance, n.rolloffFactor, n.positionX ? [n.positionX.value, n.positionY.value, n.positionZ.value].map(v => +v.toFixed(3)) : null, w.toArray().map(v => +v.toFixed(3))]; })()`);
      if (p[0] !== 'HRTF' || p[1] !== 'inverse' || p[2] !== 1.5 || p[3] !== 50 || p[4] !== 1 || JSON.stringify(p[5]) !== JSON.stringify(p[6])) bad.push('its panner: ' + JSON.stringify(p));
      await stp.evaluate(() => HOST.audio.mute(true));
      if (!await until(`!STU.items.get('snd001').src`, 8000)) bad.push('muted, the sound went on');
    }
    await ss(`(shownFor(null), 0)`);
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: a sound longer than 20 s is streamed through an element (no decoded buffer), a short one decoded; paused while muted', async () => {
    const bad = [];
    await stp.evaluate(() => HOST.audio.mute(false));
    await stp.click('#explore .tabs button[data-tab="scene"]');   // (a tap)
    const id = await ss(`(setEdit(true), addSound('sounds/long.wav'))`);
    if (!id) { errors.push('studio: the long sound was not placed'); return; }
    await until(`(() => { const it = STU.items.get('${id}'); return !!(it && it.st && !it.st.el.paused && it.gt > 0); })()`, 15000);
    const r = await ss(`(() => { const it = STU.items.get('${id}'), F = SND.get('sounds/long.wav'), T = SND.get('tone.wav');
      return { F: [F.state, F.stream, Math.round(F.dur), !!F.buf, F.size, !!F.bytes], T: [T.state, T.stream, !!T.buf], st: !!it.st, playing: !!(it.st && !it.st.el.paused), cross: it.st && it.st.el.crossOrigin,
        pan: it.pan && [it.pan.panningModel, it.pan.refDistance], src: !!(it.st && it.st.el.src.includes('sounds/long.wav')), node: !!(it.st && it.st.node && it.st.node.mediaElement === it.st.el) }; })()`);
    if (JSON.stringify(r.F) !== '["stream",true,25,false,0,false]') bad.push('the 25 s sound is not streamed (no fetch, no decoded buffer): ' + JSON.stringify(r.F));
    if (JSON.stringify(r.T) !== '["ready",false,true]') bad.push('the short tone is not decoded: ' + JSON.stringify(r.T));
    if (!r.st || !r.playing || r.cross !== 'anonymous' || !r.node || !r.src || !r.pan || r.pan[0] !== 'HRTF' || r.pan[1] !== 1.5) bad.push('the streamed sound\'s element and panner: ' + JSON.stringify(r));
    await stp.evaluate(() => HOST.audio.mute(true));
    if (!await until(`(() => { const it = STU.items.get('${id}'); return !!(it.st && it.st.el.paused && !it.src); })()`, 8000)) bad.push('muted, the streamed sound went on (or its element was torn down)');
    await ss(`(deleteItem('${id}'), 0)`);
    if (await ss(`!!STU.items.get('${id}')`)) bad.push('the long sound was not deleted');
    while (await ss('UNDO.length')) await ss('undo()');
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
  await step('studio: GLB first: the Add list\'s folders, an OBJ from originals/, Convert to GLB in the page (downloaded), the switch keeping a placed figure where it stands', async () => {
    const bad = [];
    await ss(`(setEdit(true), X.tab = 'add', X.orig = false, renderPanes(), 0)`);
    // the Add list: models/ and sounds/ and the scene's top (the originals folded), the long sound streamed
    let L = await ss(`(() => { const L = sceneLists(); return { m: L.models.map(f => f.path), s: L.sounds.map(f => f.path), o: L.orig.map(f => f.path) }; })()`);
    if (L.m.join() !== 'box.glb,figure.fbx' || L.s.join() !== 'sounds/long.wav,tone.wav' || L.o.join() !== 'originals/crate.mtl,originals/crate.obj,originals/crate.png') bad.push('the Add list: ' + JSON.stringify(L));
    const ap = await stp.evaluate(() => document.querySelector('#pane-add').textContent.replace(/\s+/g, ' '));
    if (!/Originals \(3\) ▸/.test(ap) || /crate\.obj/.test(ap) || !/Convert every model to GLB \(1\)/.test(ap)) bad.push('the Add pane (Originals folded, Convert every model): ' + ap.slice(0, 400));
    await stp.click('#pane-add [data-act="orig"]');
    if (!/crate\.obj/.test(await stp.evaluate(() => document.querySelector('#pane-add').textContent))) bad.push('Originals did not unfold');
    // an OBJ (with its MTL and texture) from originals/: no units, so centimetres (80 units: 0.8 m)
    const cid = await ss(`addModel('originals/crate.obj')`);
    await until(`(() => { const E = LIB.get('originals/crate.obj'); return E && (E.state === 'ready' || E.state === 'failed'); })()`, 20000);
    const cr = await ss(`(() => { const E = LIB.get('originals/crate.obj'), b = objBox(STU.items.get('${cid}')); return E.info ? [E.state, E.guess.how, E.guess.s, E.info.tris, E.info.textures.map(t => t.name + ' ' + t.w).join(), [...E.missing].join(), guessWords(E.guess), b && +b.getSize(new THREE.Vector3()).x.toFixed(3)] : [E.state, E.err]; })()`);
    if (JSON.stringify(cr) !== JSON.stringify(['ready', 'cm', 0.01, 12, 'crate.png 8', '', 'the file gives no units: taken as centimetres', 0.8])) bad.push('the crate (an OBJ in centimetres): ' + JSON.stringify(cr));
    await ss(`(deleteItem('${cid}'), 0)`);
    // a GLB standing for its original: by its record's from, or (no record) by its base name; placing the original places it
    const fake = await ss(`(() => {
      const keep = STU.files.slice(), out = [];
      setFiles(keep.concat({ path: 'models/figure.glb', bytes: 5000, at: 1, kind: 'model' }, { path: 'models/crate.glb', bytes: 3000, at: 1, kind: 'model' }));
      GLBREC.set('models/figure.glb', { at: 1, rec: { from: 'figure.fbx', s: 0.01, q: [-0.707107, 0, 0, 0.707107], at: 1, scan: false }, p: null });
      GLBREC.set('models/crate.glb', { at: 1, rec: null, p: null });
      const L = sceneLists();
      out.push(L.models.map(f => f.path).join(), L.orig.map(f => f.path).join(), JSON.stringify([...L.stands]));
      X.tab = 'item'; select('fig001'); renderPanes(); out.push(document.querySelector('#pane-item').textContent.replace(/\\s+/g, ' ').includes('A converted GLB is in the scene (models/figure.glb): switch to it'));
      select(''); setFiles(keep); GLBREC.delete('models/figure.glb'); GLBREC.delete('models/crate.glb');
      return out;
    })()`);
    if (fake[0] !== 'box.glb,models/crate.glb,models/figure.glb' || fake[1] !== 'figure.fbx,originals/crate.mtl,originals/crate.obj,originals/crate.png' || fake[2] !== '[["figure.fbx","models/figure.glb"],["originals/crate.obj","models/crate.glb"]]' || fake[3] !== true)
      bad.push('a GLB standing for its original (by its record, by its name): ' + JSON.stringify(fake));
    // Convert to GLB on the figure's card: no relay, so downloaded; the GLB's record names the original; it loads back with
    // its triangles and its take
    await ss(`(X.tab = 'item', select('fig001'), renderPanes(), 0)`);
    const card = await stp.evaluate(() => document.querySelector('#pane-item').textContent.replace(/\s+/g, ' '));
    if (!/Convert to GLB/.test(card) || !/It is downloaded/.test(card)) bad.push('the figure\'s card has no Convert to GLB (downloaded without a relay): ' + card.slice(0, 300));
    const dl = stp.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await stp.click('#pane-item [data-act="convert"]');
    const d = await dl;
    if (!d || d.suggestedFilename() !== 'figure.glb') bad.push('Convert to GLB offered no figure.glb download: ' + (d && d.suggestedFilename()));
    await until(`!CV.busy && !!STUDIO.lastGLB`, 60000);
    const g = await ss(`(async () => {
      const L = STUDIO.lastGLB, j = CONV.glbJSON(L.glb), back = await new Promise((res, rej) => new THREE.GLTFLoader().parse(L.glb.slice(0), '', res, rej));
      let tris = 0; back.scene.traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
      return { ok: L.ok, why: L.why, from: j.asset.extras.studio.from, s: j.asset.extras.studio.s, q: j.asset.extras.studio.q, tris, clips: back.animations.map(c => c.name + ' ' + c.duration.toFixed(1)), images: (j.images || []).map(i => i.mimeType), note: CV.note, items: STU.items.size, file: STU.items.get('fig001').rec.file };
    })()`);
    if (!g.ok || g.from !== 'figure.fbx' || g.s !== 0.01 || JSON.stringify(g.q) !== '[-0.707107,0,0,0.707107]' || g.tris !== 12 || g.clips.join() !== 'Take 001 2.0' || g.images.join() !== 'image/jpeg' || g.file !== 'figure.fbx' || !/downloaded as figure\.glb/.test(g.note)) bad.push('the converted figure: ' + JSON.stringify(g));
    // the switch: the GLB served as models/figure.glb, the placed figure switched to it, its corners where they were (1 mm)
    const bytes = Buffer.from(await ss(`(() => { const u = new Uint8Array(STUDIO.lastGLB.glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })()`), 'base64');
    await stp.route('**/scenes/test/models/figure.glb*', route => route.fulfill({ body: bytes, contentType: 'model/gltf-binary' }));
    const corners = `(() => { const it = STU.items.get('fig001'), E = it.E, b = E.info.box, M = new THREE.Matrix4().compose(new THREE.Vector3().fromArray(it.rec.p), new THREE.Quaternion().fromArray(it.rec.q), new THREE.Vector3().setScalar(it.rec.s)), out = [];
      for (let k = 0; k < 8; k++) out.push(new THREE.Vector3(k & 1 ? b[1][0] : b[0][0], k & 2 ? b[1][1] : b[0][1], k & 4 ? b[1][2] : b[0][2]).applyMatrix4(M).toArray()); return out; })()`;
    const c0 = await ss(corners), u0 = await ss('UNDO.length');
    await ss(`(setFiles(STU.files.concat({ path: 'models/figure.glb', bytes: ${bytes.length}, at: 7, kind: 'model' })), GLBREC.set('models/figure.glb', { at: 7, rec: STUDIO.lastGLB.record, p: null }), 0)`);
    const n = await ss(`switchToGLB('figure.fbx', 'models/figure.glb', STUDIO.lastGLB.record)`);
    if (!await until(`(() => { const it = STU.items.get('fig001'); return it.rec.file === 'models/figure.glb' && it.E && it.E.state === 'ready' && !!it.model; })()`, 30000)) bad.push('the figure did not switch to the GLB: ' + JSON.stringify(await ss(`[STU.items.get('fig001').rec, STU.items.get('fig001').E && STU.items.get('fig001').E.state]`)));
    else {
      const c1 = await ss(corners), worst = Math.max(...c0.map(p => Math.min(...c1.map(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])))));
      const r = await ss(`[STU.items.get('fig001').rec, UNDO.length, LIB.get('models/figure.glb').record && LIB.get('models/figure.glb').record.from]`);
      if (n !== 1 || worst > 0.001 || r[0].s !== 1 || JSON.stringify(r[0].q) !== '[0,0,0,1]' || r[1] !== u0 + 1 || r[2] !== 'figure.fbx') bad.push('the switch: ' + JSON.stringify({ n, worst, rec: r[0], undo: [u0, r[1]], from: r[2] }));
    }
    await ss('undo()');
    if (await ss(`STU.items.get('fig001').rec.file`) !== 'figure.fbx') bad.push('Undo did not take the switch back');
    await ss(`(setFiles(STU.files.filter(f => f.path !== 'models/figure.glb')), GLBREC.delete('models/figure.glb'), select(''), X.orig = false, X.tab = 'scene', renderPanes(), 0)`);
    await stp.unroute('**/scenes/test/models/figure.glb*');
    while (await ss('UNDO.length')) await ss('undo()');
    if (await ss('STU.items.size') !== 4 || await ss('unsaved()')) bad.push('the layout did not come back after the GLB checks');
    if (bad.length) errors.push(...bad.map(b => 'studio: ' + b));
  });
