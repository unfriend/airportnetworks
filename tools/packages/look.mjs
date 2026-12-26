// What the load check sees of a running story besides its errors (25 December 2026; docs/history/review-2026-12-25/README.md,
// "7. A load check that sees more"): a black picture, a view that holds nothing, a view that leaps, a set that remembers what
// it showed before, a control nothing follows, a set never shown. node tools/packages/check.mjs <package> --load runs it.
// Two halves:
//   LOOK          put into the story itself, with differs (HOST.cur.peek(`(${LOOK})(${differs})`)), so it reads the story's own names (GL, APP, storyState ...);
//                 it returns the functions below. It changes nothing for good: what it stands in for is put back at once
//   the verdicts  what the numbers it gives mean, in Node, with no browser (tools/packages/test-look.mjs): runs, leaps,
//                 differs, unlike
// "Dry" frames: the story's own frame run with nothing drawn and no words written, so ten minutes of a story take seconds:
// every set's update, the camera and the light as in a real frame, at any moment of the story.

import { LIVE, SEEK_MOVING } from './lint.mjs';
/* global GL, APP, XR, DEF, DEFK, SET_ORDER, PAGE, storyState, storyT, frame, performance, document, HOST, X, XS, TR, THREE */
/* global XDEF, NUM, TOGGLE, TABS, paneRows, HAND, EXV, xOk, orbit, xSet, setCtl, ctlsOf, ctlShown, ctlValue, renderAll */
/* eslint-disable no-global-assign, no-func-assign */
export function LOOK(differs) {
  const has = f => { try { return f() !== undefined; } catch (e) { return false; } };
  const order = () => (has(() => SET_ORDER) ? SET_ORDER : Object.keys(GL.sets)).filter(k => GL.sets[k] && GL.sets[k].group);
  const W = 48, H = 30, cv = document.createElement('canvas'), R = GL.renderer, draw0 = R.render;
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  let drawn = -1;
  const tick = () => (document.timeline ? document.timeline.currentTime : 0);
  R.render = function (...a) { const r = draw0.apply(R, a); drawn = tick(); return r; };
  // ---- how far each set is faded in and the params it was last given, as the story's own frame gives them (setAlpha, update):
  // a film works some of them out in the frame itself (its way, a dive), so what storyState says is not all. A set that is
  // never faded is on show while its group is
  const faded = {};
  let given = {};
  for (const k of order()) {
    const s = GL.sets[k], fade = s.setAlpha, up = s.update;
    if (typeof fade === 'function') s.setAlpha = function (a) { faded[k] = a; return fade.apply(this, arguments); };
    if (typeof up === 'function') s.update = function (S) { given = S || given; return up.apply(this, arguments); };
  }
  const alpha = k => (GL.sets[k].group.visible ? (k in faded ? faded[k] : 1) : 0);
  const params = () => given;
  const shown = (min = 0.5) => order().filter(k => alpha(k) >= min);
  // ---- the picture as it was just drawn, small: its light (0 to 255), how far its cells differ at most, and the share of cells
  // that differ from the one beside or below by more than 8. A picture not drawn in this very frame is drawn again first (the
  // canvas is empty once it has been shown)
  const cells = () => { g.clearRect(0, 0, W, H); g.drawImage(R.domElement, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
  const measure = d => {
    const lo = [255, 255, 255, 255], hi = [0, 0, 0, 0];
    let sum = 0, edge = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = 4 * (y * W + x);
      for (let c = 0; c < 4; c++) { const v = d[i + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; }
      sum += (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) * d[i + 3] / 255;
      const far = j => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]) + Math.abs(d[i + 3] - d[j + 3]) > 8;
      if ((x + 1 < W && far(i + 4)) || (y + 1 < H && far(i + 4 * W))) edge++;
    }
    return { light: sum / (W * H), spread: Math.max(...hi.map((v, c) => v - lo[c])), edge: edge / (W * H) };
  };
  // (a picture of one colour may be one the browser had taken away already: drawn again before it is believed)
  const grab = () => { let m = drawn === tick() ? measure(cells()) : null; if (!m || m.spread <= 2) { again(); m = measure(cells()); } return m; };
  // ---- whether any set is in the picture: drawn straight with every set hidden and again with them shown. The largest
  // difference of a cell (0: the sets put nothing into the view)
  const apart = () => {
    const L = order().map(k => GL.sets[k].group), was = L.map(o => o.visible);
    let a, b;
    try { L.forEach(o => { o.visible = false; }); draw0.call(R, GL.scene, GL.camera); a = cells().slice(); } finally { L.forEach((o, i) => { o.visible = was[i]; }); }
    draw0.call(R, GL.scene, GL.camera); b = cells();
    let most = 0, n = 0;
    for (let i = 0; i < b.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); most = Math.max(most, d); if (d > 40) n++; }
    return [most, 4 * n / b.length];
  };
  const inView = () => apart()[0];
  // ---- whether anything of the sets on show can be in the view at all, by its bounds, as the renderer itself asks (a thing it
  // is told never to leave out, frustumCulled false, may be anywhere: counted as in it)
  const FR = new THREE.Frustum(), PV = new THREE.Matrix4();
  const framed = list => {
    GL.camera.updateMatrixWorld(); FR.setFromProjectionMatrix(PV.multiplyMatrices(GL.camera.projectionMatrix, GL.camera.matrixWorldInverse));
    const on = o => o.visible && ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && (!o.frustumCulled || (o.isSprite ? FR.intersectsSprite(o) : FR.intersectsObject(o))) || o.children.some(on));
    return list.some(k => on(GL.sets[k].group));
  };
  // ---- frames by hand: the story's own frame(now), dt seconds after the last. quiet: nothing drawn, no words written
  let clock = 0;
  const turn = dt => { clock += 1000 * dt; if (has(() => PAGE)) PAGE.wake = 1; frame(clock); };
  // (lastNow: the frame's own last time; 0 again at the end, so the page's next frame starts with no time gone)
  const begin = () => { clock = performance.now(); try { lastNow = clock; } catch (e) { /* a frame of its own */ } };
  const end = () => { try { lastNow = 0; } catch (e) { /* as above */ } };
  const again = () => { begin(); try { turn(0); } finally { end(); } };
  const quiet = f => {
    const r = R.render, none = () => {}, back = [];
    R.render = none;
    try { const w = updateStoryDOM; updateStoryDOM = none; back.push(() => { updateStoryDOM = w; }); } catch (e) { /* none, or a constant */ }
    try { const w = updateTimeline; updateTimeline = none; back.push(() => { updateTimeline = w; }); } catch (e) { /* as above */ }
    try { const w = placeLabels; placeLabels = none; back.push(() => { placeLabels = w; }); } catch (e) { /* as above */ }
    try { const w = labelRead; labelRead = none; back.push(() => { labelRead = w; }); } catch (e) { /* as above */ }
    // (the page's clock stands still meanwhile: what a story eases by it is where it was, however long this takes)
    const at = performance.now(); performance.now = () => at;
    begin();
    try { return f(); } finally { delete performance.now; end(); R.render = r; for (const b of back) b(); }
  };
  // ---- the numbers of every set on show, by the thing they belong to: where it is, whether it shows, its material's values,
  // and the arrays it was sent anew. Each a short list of numbers, so two moments are compared one by one (differs)
  const sum = a => { let s = 0, w = 0; for (let i = 0; i < a.length; i++) { const v = a[i]; if (v === v) { s += v; w += v * ((i % 97) + 1); } } return [a.length, s, w / 97]; };
  const flat = v => (typeof v === 'number' ? [v] : typeof v === 'boolean' ? [+v] : !v || typeof v !== 'object' ? null : v.isTexture ? null : v.isColor ? [v.r, v.g, v.b]
    : ArrayBuffer.isView(v) ? sum(v) : v.elements ? Array.from(v.elements) : Array.isArray(v) ? (v.every(x => typeof x === 'number') ? sum(v) : v.length < 33 ? v.flatMap(x => flat(x) || []) : null)
      : 'x' in v ? ['x', 'y', 'z', 'w'].filter(k => typeof v[k] === 'number').map(k => v[k]) : null);
  const sent = new Map();   // (an array's version when first seen: one never sent anew is not looked at)
  const arr = a => { if (!a || !a.array) return null; const b = a.isInterleavedBufferAttribute ? a.data : a, v = b.version; if (!sent.has(b)) sent.set(b, v); return sent.get(b) === v && v < 2 ? null : sum(b.array); };
  // (what a mesh sets as it is drawn, its onBeforeRender, is set here by hand: a dry frame draws nothing)
  const hooks = () => {
    const none = THREE.Object3D.prototype.onBeforeRender;
    GL.scene.traverseVisible(o => { if (o.onBeforeRender !== none) for (const m of o.material ? [].concat(o.material) : [undefined]) try { o.onBeforeRender(R, GL.scene, GL.camera, o.geometry, m, null); } catch (e) { /* a hook that needs a real frame: its values are left as they are */ } });
  };
  const digest = () => {
    const out = {};
    GL.scene.updateMatrixWorld(true); GL.camera.updateMatrixWorld(); hooks();
    for (const k of shown(0.05)) {
      const L = out[k] = {};
      let n = 0;
      GL.sets[k].group.traverseVisible(o => {
        const id = (o.name || o.type) + '#' + o.id, put = (what, v) => { if (v && v.length) L[id + ' ' + what] = v; };
        if (n++ > 4000) return;
        put('place', Array.from(o.matrixWorld.elements));
        if (o.isInstancedMesh) { put('count', [o.count]); put('instances', arr(o.instanceMatrix)); put('colours', arr(o.instanceColor)); }
        const G = o.geometry;
        if (G && G.attributes) { const d = G.drawRange; put('range', [d.start, d.count === Infinity ? -1 : d.count, G.instanceCount === undefined || G.instanceCount === Infinity ? -1 : G.instanceCount]); for (const a in G.attributes) put('array ' + a, arr(G.attributes[a])); }
        for (const m of o.material ? [].concat(o.material) : []) {
          put('opacity', [m.opacity]); put('colour', flat(m.color)); put('glow', flat(m.emissive)); if (typeof m.emissiveIntensity === 'number') put('glow strength', [m.emissiveIntensity]);
          // (uFin: whether the page's picture still goes through the film layer's lens. The lens steps down on a slow machine, between two moments compared: no word of the story's)
          for (const u in m.uniforms || {}) if (u !== 'uFin') put('uniform ' + u, flat(m.uniforms[u] && m.uniforms[u].value));
        }
      });
    }
    return out;
  };
  // (a moment held still until what eases on the frames' own time has settled, 3 s of them, then its numbers)
  const settle = (n = 30) => { for (let i = 0; i < n; i++) turn(0.1); };
  const put = t => { APP.playing = false; if (APP.mode !== 'story') APP.enterStory(t); APP.t = t; };
  // the moment t reached by playing up to it (from: seconds before it, at 15 frames a second; 0: as the story stands), and
  // by a jump
  const played = (t, from) => quiet(() => { if (from) { for (let x = Math.max(0, t - from); x < t; x += 1 / 15) { put(x); turn(1 / 15); } } put(t); turn(1 / 15); settle(); return digest(); });
  const jumped = t => quiet(() => { APP.seek(t); APP.playing = false; turn(0); settle(); return digest(); });
  // (the picture of the moment as it stands now, small: 48 by 30 cells)
  const picture = () => { begin(); try { turn(0); } finally { end(); } drawn = tick(); return Array.from(cells()); };
  // ---- how the view moves: the story played dry, step s apart, from a to b, and how far everything on show moved past the eye
  // from one step to the next, as a share of its distance (the middle one of up to 40 things, so one that moves by itself does
  // not count, whichever moves, the camera or the world): a list of numbers, one a step, null where nothing is on show at both.
  // Each with how much faster those same things move than a step before ([share, gain]): what comes on show among them moves at a speed of its own, and
  // the middle one is then another one, though the view goes on as it did (a set that melts in on a way out: greenleaf, 1:14)
  let eyes = null;
  const things = () => {
    const out = [];
    for (const k of shown(0.5)) {
      const L = [];
      GL.sets[k].group.traverseVisible(o => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && L.length < 400) L.push(o); });
      for (let i = 0, d = Math.max(1, L.length / 14); i < L.length; i += d) out.push(L[Math.floor(i)]);
    }
    return out.slice(0, 40);
  };
  const v3 = new THREE.Vector3();
  const middle = o => { const s = o.geometry && o.geometry.boundingSphere; return (s && s.radius < 1e4 && isFinite(s.radius) ? v3.copy(s.center) : v3.set(0, 0, 0)).applyMatrix4(o.matrixWorld).applyMatrix4(GL.camera.matrixWorldInverse); };
  const motion = (a, b, s) => quiet(() => {
    const out = [];
    let was = null, list = [], n = 0, on0 = '', before = new Map();
    for (let t = a; t <= b; t += s) {
      put(t); turn(s);
      GL.scene.updateMatrixWorld(true); GL.camera.updateMatrixWorld();
      const now = new Map(), onNow = shown(0.5).join();
      if (onNow !== on0) { was = null; list = things(); on0 = onNow; }   // (another set comes on show: a cut from one to the next, not a leap)
      else if (n % 15 === 0 || !list.length) { list = things(); if (was) was = new Map([...was].filter(([o]) => list.includes(o))); }
      n++;
      for (const o of list) { let q = o, on = true; while (q && on) { on = q.visible; q = q.parent; } if (on) { const p = middle(o); now.set(o, [p.x, p.y, p.z]); } }
      const went = new Map(), mid = L => L.sort((x, y) => x - y)[L.length >> 1];
      if (was) for (const [o, p] of now) { const w = was.get(o); if (w) went.set(o, Math.hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]) / Math.max(0.05, Math.min(Math.hypot(...p), Math.hypot(...w)))); }
      const same = [...went.keys()].filter(o => before.has(o));
      out.push(went.size ? [mid([...went.values()]), same.length ? mid(same.map(o => went.get(o))) - mid(same.map(o => before.get(o))) : 0] : null);
      was = now; before = went;
    }
    return out;
  });
  // ---- one real frame at t: the share of the picture the sets on show fill (a cut made while they are all but gone is no leap)
  const fills = t => { put(t); begin(); try { turn(0.1); turn(0.1); } finally { end(); } drawn = tick(); return apart()[1]; };
  // ---- the controls of the scene on show against what is there to follow them: the params explore mode sets that no set has, and
  // the values the sets on show ask for that are none (a slider wired to a misspelt param, at either end)
  const wiring = () => {
    const out = [], k = has(() => X) ? X.scene : null, s = k && GL.sets[k], lost = (who, n) => { if (!out.some(x => x[0] === who && x[1] === n)) out.push([who, n, k]); };
    if (!s || !has(() => DEF)) return out;
    const c = { t: 1 };
    for (const q of s.controls || []) c[q.key] = has(() => ctlValue(k, q)) ? ctlValue(k, q) : (q.options || [[]])[0][0];
    if (s.explore) for (const n in s.explore(c) || {}) if (!(n in DEF)) lost(`the set ${k}'s explore()`, n);
    if (has(() => xParams)) { const tg = {}; xParams(tg); for (const n in tg) if (!(n in DEF)) lost('XDEF\'s param', n); }
    if (has(() => exploreMore)) { const tg = Object.assign({}, DEF); exploreMore(tg, c); for (const n in tg) if (!(n in DEF)) lost('exploreMore()', n); }
    return out;
  };
  const asked = () => {
    const out = [], S = params();
    if (!has(() => DEF)) return out;
    for (const k of shown(0.01)) {
      const miss = new Set(), P = new Proxy(S, { get(o, n) { if (typeof n === 'string' && !(n in o) && !(n in DEF) && /^[a-z][a-z0-9]*_\w+$/.test(n)) miss.add(n); return o[n]; } });
      try { GL.sets[k].update(P, APP.mode === 'story' ? storyT(APP.t) : performance.now() / 1000, 0); } catch (e) { continue; } finally { given = S; }
      for (const n of miss) out.push([k, n]);
    }
    return out;
  };
  // ---- what the story names in words, against what it has (tools/engine/names.mjs: wrong)
  const names = () => {
    const V = {}, C = {}, A = {};
    for (const k of order()) {
      A[k] = GL.sets[k].point ? null : Object.keys(GL.sets[k].anchors || {});   // (its places; a set that finds one by itself, point(at), has any)
      V[k] = Object.keys(GL.sets[k].cam || {});
      const L = [...(GL.sets[k].controls || [])];
      if (has(() => ctlsOf)) for (const c of ctlsOf(k) || []) if (!L.some(x => x.key === c.key)) L.push(c);
      if (has(() => OWN_CTL) && OWN_CTL[k]) for (const c of OWN_CTL[k]) if (!L.some(x => x.key === c.key)) L.push(c);
      C[k] = L.map(c => [c.key, (c.options || []).map(o => String(Array.isArray(o) ? o[0] : o))]);
    }
    return { V, C, A, params: has(() => DEF) ? Object.keys(DEF) : null, view: has(() => VIEW_KEY) ? VIEW_KEY : {} };
  };
  // (the moments of the story worth comparing: up to n, each chapter's middle and each set's, spread over the story)
  const moments = (n, end) => {
    const S = {}, best = new Map(), step = Math.max(0.5, end / 200);
    for (let t = step; t < end - 0.5; t += step) { storyState(storyT(t), S); for (const k of order()) if ((S[k + '_a'] || 0) > 0.6) { const L = best.get(k) || []; L.push(t); best.set(k, L); } }
    const out = new Set();
    for (const L of best.values()) out.add(L[L.length >> 1]);
    for (let i = 1; out.size < n && i <= n; i++) out.add(Math.round(end * (i - 0.4) / n * 10) / 10);
    return [...out].filter(t => t > 0.2 && t < end - 0.4).sort((a, b) => a - b).slice(0, 2 * n);
  };
  const seen = new Set();
  // (on show by its fade, or, of a set the story shows by hand, since its group is there and can be seen)
  const see = () => { for (const k of shown(0.05)) seen.add(k); for (const k of order()) if (!seen.has(k) && GL.sets[k].group.visible && GL.sets[k].group.children.length) seen.add(k); };
  // ---- one step of the walk, its frame just drawn: what the picture is, every 2.4 s of the story (each step while it is dull);
  // and at a planned moment the sets' numbers and the picture, as the story reached them by playing
  let plan = [], last = -9, dull = false;
  const kept = {}, took = [0, 0];
  const step = t => {
    const t0 = performance.now();
    see();
    let out = null;
    if (dull || t - last >= 2.4 || t < last) {
      last = t;
      const g = grab(), on = shown(), inside = framed(on);
      dull = g.spread <= 2 || g.edge < 0.03 || (on.length > 0 && !inside);
      out = { t, spread: g.spread, light: Math.round(g.light * 10) / 10, edge: Math.round(g.edge * 1000) / 1000, on, inside, holds: dull && on.length ? inView() : 255 };
    }
    const t1 = performance.now();
    while (plan.length && plan[0] <= t) { const m = plan.shift(); kept[m] = [played(m, 0), picture()]; }
    took[0] += t1 - t0; took[1] += performance.now() - t1;
    return out;
  };
  const setPlan = list => { plan = list.slice(); };
  // (a planned moment jumped to, against the walk's: the sets whose numbers differ, and then how much of the picture does)
  const compare = m => { if (!kept[m]) return null; const d = differs(kept[m][0], jumped(m)); return { d, pics: d.length ? [kept[m][1], picture()] : null }; };
  // ---- does each control of explore mode move anything? Every field of XDEF with a slider, a switch or a list of values (done: those already
  // seen to), and every control of the scene on show: set by hand to another value and the scene let run four seconds, from the same moment of the clock
  // each time; then the params the sets were given, the things on show, the view and the words of the panel (but the control's own) against those
  // before. What moves none of these is drawn and looked at. [{ name, scene: a control of the scene's own, moves }]; moves null: it takes values nobody can guess here
  const controls = (k, done = []) => {
    if (!has(() => X) || APP.mode !== 'explore' || !HOST.cur.collab) return [];
    const was = JSON.stringify(HOST.cur.collab.state()), eye = has(() => orbit) && orbit.cur ? orbit.cur.slice() : null, sway = X.sway, exv = has(() => EXV) ? EXV.slice() : [], tab = X.tab, out = [], still = performance.now();
    const back = () => { clock = still; HOST.cur.collab.apply(JSON.parse(was)); X.t0 = still; if (eye) { orbit.cur = eye.slice(); orbit.to = null; X.sway = sway; } for (let i = 0; i < exv.length; i++) EXV[i] = exv[i]; if (X.tab !== tab) { X.tab = tab; if (has(() => renderAll)) renderAll(); } };
    // (its own row left out: a slider's number, a switch's word, which button is lit)
    const words = n => ['#panel', '#labels'].map(q => { const e = document.querySelector(q); if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll(`[data-numv="${n}"], [data-v="${n}"]`).forEach(x => x.remove()); return c.textContent; }).join('|');
    const rest = m => { try { lastNow = clock; } catch (e) { /* a frame of its own */ } if (has(() => HAND) && HAND && 'at' in HAND) HAND.at = X.way; for (let i = 0; i < m; i++) turn(0.1); };
    const pose = n => { rest(40); const D = digest(); D['the params'] = {}; for (const p in given) if (typeof given[p] === 'number') D['the params'][p] = [given[p]]; D['the view'] = { eye: Array.from(GL.camera.matrixWorld.elements), world: Array.from(GL.world.matrixWorld.elements), on: shown(0.05).map(x => order().indexOf(x)) }; return [D, words(n)]; };
    // (the fields the rows of a pane speak of, a button after its name: 'lamp:red' is one of lamp; now: only the rows shown at this moment)
    const L = [], tabKeys = has(() => TABS) ? TABS.map(t => (Array.isArray(t) ? t[0] : t && (t.key || t.id))).filter(t => typeof t === 'string') : [];
    const speaks = (t, now) => { const o = new Set(); try { for (const r of paneRows(t)) { if (now && typeof r.when === 'function' && !r.when()) continue; for (const w of ['num', 'field', 'toggle']) if (typeof r[w] === 'string') o.add(r[w]); for (const w of ['chips', 'items', 'seg']) { const q = typeof r[w] === 'function' ? r[w]() : r[w]; if (Array.isArray(q)) for (const x of q) if (x && typeof x.id === 'string') { const [a, b] = x.id.split(':'); o.add(a === 'toggle' ? b : a); } } } } catch (e) { return null; } return o; };
    const named = new Set(has(() => paneRows) ? tabKeys.flatMap(t => [...(speaks(t) || [])]) : []);
    if (has(() => XDEF) && has(() => xSet)) for (const key in XDEF) key.split(' ').forEach((n, i, ns) => {
      const e = XDEF[key], pick = x => (ns.length > 1 && Array.isArray(x) ? x[i] : x), kind = String(pick(e.kind) || ''), o = has(() => NUM) && NUM[n], v = X[n], whole = x => (/^int/.test(kind) ? Math.round(x) : x);
      if (done.includes(n)) return;
      const vals = o ? [v - o.min > o.max - v ? o.min : o.max, v - o.min > o.max - v ? o.max : o.min, whole((o.min + o.max) / 2)].filter((x, j, a) => x !== v && a.indexOf(x) === j) : /^bool/.test(kind) ? [!v] : Array.isArray(e.in) ? e.in.filter(x => x !== v).slice(0, 8) : null;
      // (a field with no slider, switch, param or button of its own may be the story's own note of something: no control, but another control may wait for it)
      const mine = o || (has(() => TOGGLE) && TOGGLE[n] !== undefined) || (e.param !== undefined && pick(e.param)) || named.has(n), guess = vals || (has(() => xOk) ? (/^int\[\]/.test(kind) ? [[0], [1], [2]] : /^(int|num)/.test(kind) ? [0, 1, 2] : []).filter(x => xOk(e, x, n, i)) : []);
      L.push({ name: n, own: !!mine, vals, guess, set: x => xSet(n, x, true) });
    });
    // (a control shown only while another one is at a value: that value is put on first; one nobody can bring on show is not judged)
    const opts = c => (c.options || []).map(o => (Array.isArray(o) ? o[0] : o)), shows = c => !has(() => ctlShown) || ctlShown(k, c);
    if (has(() => ctlsOf) && has(() => setCtl)) for (const c of ctlsOf(k)) {
      let first = shows(c) ? [] : null;
      if (!first) for (const o of ctlsOf(k)) { if (o !== c) for (const v of opts(o)) { setCtl(k, o.key, v); if (shows(c)) { first = [o.key, v]; break; } } back(); if (first) break; }
      const now = ctlValue(k, c); L.push({ name: c.key, scene: k, ready: () => { if (first && first.length) setCtl(k, ...first); }, own: true, vals: first && opts(c).filter(x => x !== now).slice(0, 8), set: x => setCtl(k, c.key, x) });
    }
    // (moved: how far a thing's numbers are from a's in b, against how far they are from them in a2, the same values set again: what drifts, turns or lives by itself does not count)
    const gap = (x, y) => (!x || !y || x.length !== y.length ? (x === y ? 0 : 1e9) : x.reduce((m, v, i) => Math.max(m, Math.abs(v - y[i]) / Math.max(1, Math.abs(v), Math.abs(y[i]))), 0));
    const moved = (a, b, a2) => (a[1] !== b[1] && a[1] === a2[1]) || Object.keys({ ...a[0], ...b[0] }).some(s => {
      const p = a[0][s] || {}, q = b[0][s] || {}, r = a2[0][s] || {}; return Object.keys({ ...p, ...q }).some(id => { const d = gap(p[id], q[id]); return d > 1e-4 && d > 4 * gap(p[id], r[id]); });
    });
    const none = [];
    quiet(() => {
      performance.now = () => clock;   // (the page's clock goes with the frames made by hand, from the same moment each time: a scene may play its part by it)
      back(); pose(''); back();
      const moves = (c, vals, before) => {
        const again = v => { back(); if (c.ready) c.ready(); if (before) before(); if (v !== undefined) c.set(v); return pose(c.name); };
        let A = again(); for (const v of vals) { const B = again(v), A2 = again(); if (moved(A, B, A2)) return true; A = A2; } return false;
      };
      // (what moves nothing as explore mode opens may wait for something: the panel's other tabs, another control at another value, a thing picked)
      for (const c of L) {
        if (!c.own) continue; const said = m => out.push({ name: c.name, scene: c.scene, moves: m });
        if (!c.vals || !c.vals.length) { said(null); continue; }
        if (moves(c, c.vals)) { said(true); continue; }
        const few = c.vals.slice(0, 2), others = L.filter(o => o !== c).sort((p, q) => (q.scene === c.scene) - (p.scene === c.scene));
        // (each tab as it is, then with every other control at another value: a field only where its row is on show then)
        const on = t => { if (X.tab !== t) { X.tab = t; if (has(() => renderAll)) renderAll(); } }, open = tabKeys.length ? tabKeys : [tab], sets = others.flatMap(o => (o.vals || o.guess || []).slice(0, o.scene ? 8 : 3).map(v => () => o.set(v)));
        const when = [...open.map(t => () => on(t)), ...sets.flatMap(f => open.map(t => () => { on(t); f(); on(t); }))].filter(f => { if (c.scene || !named.has(c.name)) return true; back(); f(); const o = speaks(X.tab, true); return !o || o.has(c.name); }).slice(0, 90);
        if (when.some(f => moves(c, few, f))) said(true); else none.push(c);
      }
      back();
    });
    // (drawn: what a digest cannot see, a picture made anew. The clock stands still here too)
    const gl = R.getContext(), size = () => gl.drawingBufferWidth * gl.drawingBufferHeight * 4, shot = () => { const r = R.render; R.render = () => {}; try { rest(40); } finally { R.render = r; } turn(0); const px = new Uint8Array(size()); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px); px.labels = Array.from(document.querySelectorAll('#labels > *'), e => e.textContent + Math.round(10 * +(e.style.opacity || 1))).join(); return px; };
    const far = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 12) n++; return n; };
    if (none.length) {
      clock = still; performance.now = () => clock;
      try {
        for (const c of none) {
          const again = v => { back(); if (c.ready) c.ready(); if (v !== undefined) c.set(v); return shot(); };
          again(); const A = again(), own = far(A, again()); out.push({ name: c.name, scene: c.scene, moves: c.vals.some(v => { const B = again(v); return far(A, B) > 2 * own + 25 || A.labels !== B.labels; }) });
        }
      } finally { delete performance.now; end(); back(); drawn = -1; }
    }
    return out;
  };
  // (explore mode's flight to a scene's view and its fades over, by 2.5 s of frames)
  const arrive = () => { quiet(() => { for (let i = 0; i < 25; i++) turn(0.1); }); begin(); clock = performance.now() + 1e4; try { frame(clock); } finally { end(); } drawn = tick(); };
  // (a moment of the page's clock, the recording's, on the timeline's: what score.mjs and the other story tools count by)
  const line = t => (has(() => storyT(t)) ? storyT(t) : t);
  return { took, line, controls, step, setPlan, compare, kept: () => Object.keys(kept).map(Number), grab, inView, framed, picture, played, jumped, motion, fills, wiring, asked, names, moments, see, seen: () => [...seen], arrive, shown, order };
}

// ------------------------------------------------------------------ the verdicts
const m2 = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const clockOf = m2;
// the stretches of a list of moments [{ t, ... }] for which bad(moment) holds, each at least min seconds: [[from, to]]
export function runs(list, bad, min) {
  const out = [];
  let a = null, b = null;
  for (const x of [...list, null]) {
    if (x && bad(x)) { if (a === null) a = x.t; b = x.t; continue; }
    if (a !== null && b - a >= min) out.push([a, b]);
    a = null;
  }
  return out;
}
// a picture of one colour: no cell of it further than 2 from another (of 255)
export const oneColour = p => p.spread <= 2;
// ---- the stretches of min seconds or more in which a set is on show and nothing of it is in the picture: [{ a, b, flat, on }].
// flat: the sets stand in the view and yet the picture is one colour all the time (nothing drawn, or something before it all);
// else the camera looks past them, and what is behind them, a plain backdrop or a few specks, is all there is
export function blanks(list, min) {
  const none = x => x.on.length && (oneColour(x) || x.holds <= 3), flat = x => none(x) && oneColour(x) && x.inside;
  return runs(list, none, min).map(([a, b]) => { const f = runs(list.filter(x => x.t >= a && x.t <= b), flat, min)[0], [c, d] = f || [a, b]; return { a: c, b: d, flat: !!f, on: list.find(x => x.t === c).on }; });
}
// ---- a leap of the view: from one step to the next everything starts to move at once, at a speed a planned move never
// reaches that suddenly, and it is over within a moment. v: the steps' moves (motion; or plain shares), s: the step's seconds, from: the first
// step's time. A move that takes its time gathers speed: smoothstepped over T seconds it gains at most 6 A / T^2 a second,
// so a quarter turn in a second (A 1.6) gains about 0.6 of its distance a second from one step of 1/15 s to the next
export const LEAP = { jump: 1, far: 0.12, most: 0.7 };
export function leaps(v, s, from = 0) {
  const one = x => (Array.isArray(x) ? x[0] : x), out = [], sp = v.map(x => (x === null ? null : one(x) / s));
  for (let i = 1; i < sp.length; i++) {
    if (sp[i] === null || sp[i - 1] === null || (Array.isArray(v[i]) ? v[i][1] / s : sp[i] - sp[i - 1]) < LEAP.jump) continue;
    // (its course: on while it is faster than a quarter of its highest speed, at most LEAP.most seconds)
    // (within a fifth of a second of a moment with nothing on show, or of another set coming on: a cut as one picture goes and the
    // next comes, in the dark or on a flash of light)
    const dark = Math.ceil(0.2 / s);
    let j = i, top = sp[i], gone = 0;
    while (j < sp.length && sp[j] !== null && (sp[j] > 0.25 * top || j === i)) { top = Math.max(top, sp[j]); gone += one(v[j]); j++; }
    if ((j - i) * s <= LEAP.most && gone >= LEAP.far && !sp.slice(Math.max(0, i - dark), j + dark).includes(null)) {
      const l = { t: from + (i - 1) * s, to: from + (j - 1) * s, far: gone, top, usual: median(sp.slice(Math.max(0, i - 30), i).concat(sp.slice(j, j + 30)).filter(x => x !== null)) }, w = out[out.length - 1];
      // (away and back within a moment is one leap)
      if (w && l.t - w.to < LEAP.most) { w.to = l.to; w.far = Math.max(w.far, l.far); w.top = Math.max(w.top, l.top); w.back = true; } else out.push(l);
    }
    i = Math.max(i, j - 1);
  }
  return out;
}
const median = a => (a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0);
// ---- two small pictures of one moment: the share of their cells that differ by more than 40 of 255 in one colour
export function unlike(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 40) n++;
  return 4 * n / a.length;
}
// ---- two digests of one moment: the sets whose numbers differ, each with the thing that differs most
// (a thing only one of them has, or an array of another length, was built meanwhile: not compared, but told of as more)
export function differs(a, b, eps = 4e-3) {
  const out = [];
  for (const k of Object.keys(a)) {
    if (!b[k]) continue;
    let worst = null, n = 0;
    for (const id of Object.keys(a[k])) {
      const x = a[k][id], y = b[k][id];
      if (!y || x.length !== y.length || (/ (?:array|instances|colours)/.test(id) && x[0] !== y[0])) continue;
      let size = 0, far = 0;
      for (let i = 0; i < x.length; i++) { size = Math.max(size, Math.abs(x[i]), Math.abs(y[i])); far = Math.max(far, Math.abs(x[i] - y[i])); }
      const r = far / Math.max(1, size);
      if (!(r > eps)) continue;
      n++;
      if (!worst || r > worst.r) worst = { id, r, x, y, i: x.findIndex((v, i) => Math.abs(v - y[i]) === far) };
    }
    if (worst) out.push({ set: k, n, what: worst.id.replace(/#\d+/, ''), was: worst.x[worst.i], now: worst.y[worst.i], r: worst.r });
  }
  return out;
}

// ------------------------------------------------------------------ the run
// looker: what check.mjs asks as it goes through a story on its page p. fail and warn take a message; place(error text) gives its
// file and line; T: the story's length. Its functions never throw: what cannot be looked at (a story without the engine's own
// frame, say) is one warning, and the rest of the check goes on
// (controls that are there to write something down, not to move anything: { story: [a name's beginning, why] })
const NOTES = { drawlab: ['hidden: v_', 'the lab\'s own form: which way of hiding balls looked right to you'] };
// (the sets that live rather than follow the time, by AGENTS.md: the flock, the robots, the fish of the pass story and its remake, the tutorial's guide.
// Their one list is lint.mjs's; a moment one of them is on show is not compared)
const lives = (name, set) => [...(LIVE[name] || []), ...Object.keys(SEEK_MOVING[name] || {})].some(k => k === '*' || k === set);
export const DULL = 4;   // (s: a picture of one colour or a view that holds nothing for less is a fade or a cut)
const DARK = 0.015;      // (the share of the picture the sets must fill for a leap to be seen: less is a scale or a few specks left on show through a cut)
const S15 = 1 / 15;
export function looker({ p, name, T, fail, warn, place }) {
  const N = { T, steps: [], scenes: [], controls: {}, ms: {} }, moved = new Set();
  let on = false;
  const why = e => String(e && e.message).split('\n')[0].replace(/^page\.evaluate: /, '');
  const ask = async (what, f, a, bad) => { if (!on) return null; const t0 = Date.now(); try { return await p.evaluate(f, a); } catch (e) { bad ? bad(e) : warn(`${what} could not be looked at: ${why(e)}${place(e)}`); return null; } finally { N.ms[what] = (N.ms[what] || 0) + Date.now() - t0; } };
  const q = a => a.map(k => `'${k}'`).join(', ');
  return {
    numbers: N,
    async start() {
      try { await p.evaluate(src => { window.__look = HOST.cur.peek(src); }, `(${LOOK})(${differs})`); on = true; } catch (e) { warn(`the story could not be looked at (its pictures, its view, a jump against playing; tools/packages/look.mjs): ${why(e)}`); return; }
      N.moments = lives(name, '*') ? [] : await ask('the moments to compare', e => __look.moments(8, e), T) || [];
      await ask('the moments to compare', m => __look.setPlan(m), N.moments);
    },
    steps(list) { N.steps.push(...list.filter(Boolean)); },
    // after the walk: the pictures, then the story played dry (the view), then each moment jumped to, the last one first
    async story() {
      for (const { a, b, flat, on: sets } of blanks(N.steps, DULL)) {
        const look = `Look at that moment (#${name}&t=${Math.ceil(a)})`;
        if (flat) fail(`the picture is one colour from ${m2(a)} to ${m2(b)}, though the story shows ${q(sets)} then: nothing is drawn, or something covers it all. ${look}: a material left black, a light that never comes, a frame of the story's own (frameDraw, a lens) that draws nothing`);
        else warn(`the view holds nothing from ${m2(a)} to ${m2(b)}: ${q(sets)} is on show, but no part of it is in the picture. ${look}: the camera's view (the set's cam) looks past it, or its parts come in later than the set does`);
      }
      N.motion = await ask('how the view moves', ([a, b, s]) => __look.motion(a, b, s), [0, T - 0.4, S15], e => fail(`the story throws when it is played through at 15 frames a second: ${why(e)}${place(e)}`)) || [];
      // (where everything lives, the flock and the robots, the things themselves start and stop at once: not read as the view's)
      for (const l of lives(name, '*') ? [] : leaps(N.motion, S15)) {
        const full = await ask('the picture at a leap', ([a, b]) => [__look.fills(a), __look.fills(b)], [Math.max(0, l.t - S15), l.to]);
        // (in the dark no one sees it: a cut)
        (N.leaps = N.leaps || []).push({ ...l, line: await ask('the timeline', t => __look.line(t), l.t), full, dark: !!full && Math.min(...full) < DARK });
      }
      const L = (N.leaps || []).filter(l => !l.dark);
      for (const l of L.slice(0, 6)) warn(`the view leaps at ${m2(l.t)} (${l.t.toFixed(1)} s${l.line !== null && Math.abs(l.line - l.t) > .5 ? `, second ${l.line.toFixed(1)} of the timeline` : ''}): within ${(l.to - l.t).toFixed(1)} s everything on show moves by ${Math.round(100 * l.far)}% of its distance${l.back ? ' and moves again, as if back' : ''}, ${l.usual > 0.02 ? `${Math.round(l.top / l.usual)} times as fast as just before and after` : 'where the view stands still before and after'}. In a headset that is a jolt: give the move its time (a cam event's dur), or cut while the picture is dark`);
      if (L.length > 6) warn(`the view leaps ${L.length - 6} more times`);
      N.jumps = [];
      for (const m of N.moments.slice().reverse()) {
        const r = await ask('a jump', x => __look.compare(x), m, e => fail(`the story throws when it is jumped to ${m2(m)} (${m} s): ${why(e)}${place(e)}`));
        if (r && r.d.length && !r.d.some(d => lives(name, d.set))) N.jumps.push({ t: m, u: unlike(...r.pics), d: r.d });
      }
      const J = N.jumps.filter(j => j.u >= SEEN).reverse(), W = J[0];
      if (W) { const d = W.d.reduce((a, b) => (b.r > a.r ? b : a)); warn(`the set ${d.set} looks different at ${m2(W.t)} (${W.t} s) when the story is jumped there and when it is played up to there${J.length > 1 ? `, and so at ${J.length - 1} more moment${J.length > 2 ? 's' : ''}` : ''}: ${d.what} is ${round(d.was)} played, ${round(d.now)} jumped (${Math.round(100 * W.u)}% of the picture differs). A set's update must follow from its params and the time alone, since a viewer, a slideshow and a room jump: take out what it keeps from one frame to the next (a flag, a count, += dt)`); }
    },
    // an explore scene open and arrived: is there anything to see, and does what its controls drive exist?
    async scene(k) {
      const r = await ask(`explore scene ${k}`, () => { __look.arrive(); __look.see(); const on = __look.shown(), g = __look.grab(); return { on, ...g, inside: __look.framed(on), holds: on.length ? __look.inView() : 255, wiring: __look.wiring(), asked: __look.asked() }; });
      if (!r) return;
      N.scenes.push({ k, ...r });
      const C = await ask(`the controls of explore scene ${k}`, ([k, done]) => __look.controls(k, done), [k, [...moved]]) || [];
      for (const c of C) { const id = c.scene ? `${c.scene}: ${c.name}` : c.name; if (NOTES[name] && id.startsWith(NOTES[name][0])) continue; N.controls[id] = N.controls[id] || c.moves; if (c.moves && !c.scene) moved.add(c.name); }
      if (r.on.length && oneColour(r) && r.inside) fail(`explore scene ${k}: the picture is one colour, though ${q(r.on)} is on show: nothing is drawn, or something covers it all (#${name}&explore&scene=${k})`);
      else if (r.on.length && (oneColour(r) || r.holds <= 3)) warn(`explore scene ${k}: the view holds nothing: ${q(r.on)} is on show, but no part of it is in the picture. The set's default view (cam: { default: [...] }) looks past it`);
    },
    async end() { N.ms.walk = await ask('the time', () => __look.took); N.names = await ask('the names the story has', () => __look.names()); N.seen = await ask('the sets', () => __look.seen()); return N; },
  };
}
const SEEN = 0.02;   // (the share of the picture's cells that must differ before a difference counts: less is a detail)
const round = x => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x);
