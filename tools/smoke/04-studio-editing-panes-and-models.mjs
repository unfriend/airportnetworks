import { base, block, browser, errors, step } from './head.mjs';
import { STORY_NO_CARDS } from './02-start-page-and-headset.mjs';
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
block('studio', { timeout: 1500 }, async () => {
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
});
