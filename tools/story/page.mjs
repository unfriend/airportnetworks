// The built story in the app's own page, for the story tools: a server on a free port, one browser, pages that stand still
// until they are told to draw. Build the story first (packages/<key>/src/build.mjs, tools/packages/scan.mjs).
//   const app = await start();   const pg = await app.page(key, { w, h, bare, lens, scale, headset, look, tilt, fov, route });
//   await pg.at(s)            the story drawn at s, story seconds (not the recording's), once nothing is still on its way:
//                             { calls, tris, points, lens }
//   await pg.explore(set, { key: value }, turn, tab)   a scene of explore mode, as pg.at; key: a control of the scene or a field of XDEF (a film
//                             story's way: a story second or a stop's name), each picture from the values explore mode opens with
//   await pg.turn(l, t)       (headset) the eye looks l degrees to the left and t up from now on
//   pg.errors, pg.dead        what the page said was wrong; the story did not open at all
//   await app.sheet(tiles, file, cols, cw)   pictures side by side, each with a line of words; await app.end()
// bare: no panel, bars or labels, the view centred. lens 0 to 3: the page's lens (3: all of it; 0: none). headset 'vr' or
// 'ar': each picture as an eye at the headset's seat sees it, where your head was as the scene was placed.
// The headset's view is the engine's own, not a likeness of it (KEEPER, seated): the frame's steps for a headset are run by
// hand (tools/engine/e7_app.js, frame), the placing (xrPlace) and the story's own openings with it (frameView, frameSets,
// frameDraw, called as in a session), so what a story does in a headset alone needs no word here. ar lays the picture's
// own see-through parts over a plain drawn room, as the headset lays them over yours.
import { root } from './lib.mjs';
import { sheet } from '../lib/sheet.mjs';
import { SAID, whyNot } from '../lib/refused.mjs';
const { serve } = await import('../lib/serve.mjs'), { launch, setTestPage } = await import('../lib/browser.mjs');

// a room to stand in for yours behind an AR picture: a pale wall with a window, a shelf, a wooden floor and a sofa (drawn here, nobody's)
const ROOM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 128" preserveAspectRatio="none"><defs><linearGradient id="w" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#c9c2b4"/><stop offset="1" stop-color="#8f897e"/></linearGradient><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d5f45"/><stop offset="1" stop-color="#a47f5d"/></linearGradient></defs><rect width="160" height="128" fill="url(#w)"/><rect y="86" width="160" height="42" fill="url(#f)"/><path d="M0 86h160v2H0z" fill="#e4ded2"/><g stroke="#6b5039" stroke-width=".4"><path d="M20 88L-30 128M50 88L25 128M80 88V128M110 88L135 128M140 88L190 128"/></g><rect x="8" y="18" width="34" height="44" fill="#eef4f8" stroke="#fff" stroke-width="2"/><path d="M25 18v44M8 40h34" stroke="#fff" stroke-width="1.5"/><path d="M104 26h44v2h-44zM104 44h44v2h-44z" fill="#5d4632"/><g><rect x="107" y="15" width="3" height="11" fill="#a8483c"/><rect x="111" y="13" width="4" height="13" fill="#3e5f6d"/><rect x="116" y="16" width="3" height="10" fill="#d9b25c"/><rect x="120" y="14" width="5" height="12" fill="#50633f"/><rect x="132" y="33" width="9" height="11" fill="#dcd6cb"/></g><path d="M88 74q0-8 8-8h48q8 0 8 8v24H88z" fill="#57636b"/><path d="M84 82q0-4 5-4t5 4v8h52v-8q0-4 5-4t5 4v20H84z" fill="#6b7880"/></svg>`;

// (in the page, inside the story: every name below is the story's own program's. What a story has not, is asked for with has)
/* global GL, APP, X, XS, XR, XDEF, NUM, STOPS, HAND, K, ST, LBL, LENS, PAGE, CH, THREE, HOST, orbit, EXV, frame, narrT, storyT, storyState, storyOwn, storyCam, exploreTargets, openScene, ctlsOf, setCtl, xOk, xSet, renderAll, pickTab, view, viewCam, fitShift, pageBusy */
/* global frameView, frameSets, frameDraw, xrPlace, xrPlaceLife, xrOnEnter, updateLight, updateSets, arrPlace, xrStars, panelTick, placeLabelXR, setLabelAlpha, xrExtraAlpha, fadeVal, T_END */
function KEEPER(o) {
  const has = f => { try { return f() !== undefined; } catch (e) { return false; } }, R = GL.renderer;
  let now = performance.now();
  R.setAnimationLoop(null); APP.playing = false;
  // the lens keeps its step: no measuring of a slow machine (an older lens, without set, is told its step by hand)
  if (has(() => LENS)) { LENS.auto = false; if (typeof LENS.set !== 'function') LENS.step = o.lens; else if (LENS.can !== false) LENS.set(o.lens, false); }
  if (o.bare) { GL.bare = true; GL.camera.clearViewOffset(); GL.fit = Math.max(1, 1.2 / GL.aspect); GL.camera.updateProjectionMatrix(); }
  // what the scene itself drew (an older lens draws its own passes after it, and leaves the counts at the last of them)
  const raw = R.render, seen = { calls: 0, tris: 0, points: 0 };
  R.render = function (s) { raw.apply(R, arguments); const r = R.info.render; if (s === GL.scene) { seen.calls = r.calls; seen.tris = r.triangles; seen.points = r.points; } };
  const st = () => { const r = R.info.render; return Object.assign(r.calls < seen.calls ? { ...seen } : { calls: r.calls, tris: r.triangles, points: r.points }, { lens: has(() => LENS) ? LENS.step : 0 }); };
  // ---- as a headset stands it. seated(ar, high, f): the moment the page has just drawn, placed and lit as for a headset whose eye's picture is
  // high pixels tall, f() called, the page's own place put back. XR.on is true meanwhile: the sets ask it. (GL.seat: a story's own word for the same)
  // Your head is where the rig stands (XR.head: 1.35 m over the floor, between a sitting and a standing one), so what stands on your own floor finds it.
  const HEAD = new THREE.Vector3(0, 1.35, 0);
  if (o.headset) { GL.seat = true; if (has(() => xrOnEnter)) xrOnEnter(); }
  const seated = (ar, high, f) => {
    const w = GL.world, g = GL.rig, keep = [w.position.clone(), w.quaternion.clone(), w.scale.clone(), g.position.clone(), g.quaternion.clone()], was = { on: XR.on, clear: XR.clear, mode: XR.mode, viewH: XR.viewH, inW: XR.inW }, px = K.U.uPx.value, stars = GL.stars && [GL.stars.visible, GL.stars.material.size];
    const story = APP.mode === 'story', t = story ? storyT(APP.t) : performance.now() / 1000, S = story ? storyState(t, has(() => storyOwn) ? storyOwn() : undefined) : XS;
    Object.assign(XR, { on: true, clear: !ar, mode: ar ? 'immersive-ar' : 'immersive-vr', viewH: high, inW: 0 }); XR.head.copy(HEAD); XR.headQ.identity(); g.position.copy(HEAD); g.quaternion.identity(); g.updateMatrixWorld(true); if (XR.fit) XR.fit.t = -1e9;
    try {
      if (GL.stars && has(() => xrStars)) xrStars(true);
      const v = story ? storyCam(t) : orbit.cur; xrPlace(typeof frameView === 'function' ? frameView(v, 0, true) : v);
      w.updateMatrixWorld(true); GL.rig.updateMatrixWorld(true); updateLight(true);
      if (typeof frameSets === 'function') frameSets('before', S, t, 0, true);
      updateSets(S, t, 0, story); if (has(() => arrPlace)) arrPlace();
      if (typeof frameSets === 'function') frameSets('after', S, t, 0, true);
      GL.scene.updateMatrixWorld(true);
      return f(S, t, story);
    } finally {
      Object.assign(XR, was); K.U.uPx.value = px; if (stars) { GL.stars.visible = stars[0]; GL.stars.material.size = stars[1]; }
      w.position.copy(keep[0]); w.quaternion.copy(keep[1]); w.scale.copy(keep[2]); g.position.copy(keep[3]); g.quaternion.copy(keep[4]); XR.head.set(0, 0, 0); g.updateMatrixWorld(true); w.updateMatrixWorld(true);
    }
  };
  // the light of a headset's picture, and nothing drawn: the story's own frameDraw (it draws a page's picture alone)
  const lit = (S, t) => { if (typeof frameDraw === 'function') frameDraw(S, t, 0, true); };
  const eye = new THREE.PerspectiveCamera(o.fov, GL.aspect, .02, 200), turn = (l, t) => { eye.position.copy(HEAD); eye.rotation.set(t * Math.PI / 180, l * Math.PI / 180, 0, 'YXZ'); eye.updateMatrixWorld(true); };
  turn(o.look, o.tilt);
  // the panels as the headset hangs them, their words drawn for this moment; the scene's small labels as in a session, on top, turned to the eye (a page
  // draws its own in HTML, which these pictures leave out)
  const cards = on => { if (!XR.panelGroup) return; if (on) XR.panelGroup.visible = true; for (const P of [XR.main, XR.foot]) if (P) { P.want = P.mesh.visible = on; if (on) { P.last = ''; panelTick(P, performance.now(), true); } } if (!on) XR.panelGroup.visible = false; };
  const names = (S, t, story, on) => {
    XR.lm = 'face'; XR.camLocal.copy(HEAD); GL.world.worldToLocal(XR.camLocal);
    for (const L of ST.labels) placeLabelXR(L, on && story ? fadeVal(t, L.tIn, L.tOut, .5) * (S[L.set + '_a'] > .5 ? 1 : 0) : 0, S);
    for (const L of LBL.sets) placeLabelXR(L, on ? setLabelAlpha(L, S) : 0, S);
    for (const L of LBL.extra) placeLabelXR(L, on && !story ? xrExtraAlpha(L) : 0, S);
  };
  // a material's twin, for a tool that asks what is drawn where: it stands and cuts out as the material does and says only what `says` (GLSL, an rgba; {it}: what the material itself put out) says.
  // twins(how) gives a function, material -> twin, to be asked anew at every moment: a material that fades, turns solid, changes its picture or is switched off between two moments is
  // followed (every value of it is handed on each time), and one whose program is another is copied afresh. how(m): { says, props: what the twin sets for itself, uniforms: () => its own }.
  // was: as it was before a story shortened it (sets/look.js); a built-in one is copied with its own changes to the program, so what bends still bends
  const was = m => (has(() => FX.was) ? FX.was(m) : m), nameOf = m => was(m).name || m.name || m.type;
  const copyOf = (m0, m, says, uniforms) => {
    const head = Object.keys(uniforms).map(k => 'uniform vec4 ' + k + ';\n').join(''); let o;
    if (m.isShaderMaterial) {
      const f = m.fragmentShader, i = f.lastIndexOf('void main('), put = m.glslVersion === THREE.GLSL3 ? (f.match(/out\s+(?:highp |mediump )?vec4\s+(\w+)/) || [])[1] : 'gl_FragColor';
      o = new (m.isRawShaderMaterial ? THREE.RawShaderMaterial : THREE.ShaderMaterial)({ defines: m.defines, uniforms: Object.assign({}, m.uniforms, uniforms), vertexShader: m.vertexShader, glslVersion: m.glslVersion, extensions: m.extensions,
        fragmentShader: (m.isRawShaderMaterial ? f.slice(0, i) + head : head + f.slice(0, i)) + f.slice(i).replace('void main(', 'void mainWas(') + '\nvoid main() { mainWas(); ' + put + ' = ' + says.replaceAll('{it}', put) + '; }' });
    } else {
      o = m.clone();
      o.onBeforeCompile = (s, r) => { if (m.onBeforeCompile) m.onBeforeCompile(s, r); Object.assign(s.uniforms, uniforms); s.fragmentShader = head + s.fragmentShader.replace(/\}\s*$/, 'gl_FragColor = ' + says.replaceAll('{it}', 'gl_FragColor') + '; }'); };
      o.customProgramCacheKey = () => 'story tools ' + says + ' ' + (m.customProgramCacheKey ? m.customProgramCacheKey() : '');
    }
    o.toneMapped = false; o.own = uniforms; return o;
  };
  // (what is a twin's own: its name and program. The rest is the material's: a colour or a vector by its value, a picture or a number as it is)
  const OWN = /^(is[A-Z].*|uuid|name|type|version|userData|toneMapped|defines|uniforms|vertexShader|fragmentShader|glslVersion|extensions|uniformsNeedUpdate)$/;
  const follow = (o, m0, m, props) => {
    for (const k of Object.keys(m0)) {
      const n = k.replace(/^_/, ''), v = m0[n], w = o[n]; if (OWN.test(n) || n in props || typeof v === 'function' || !(n in o) || v === w) continue;
      if (v && w && !v.isTexture && typeof v.copy === 'function' && v.constructor === w.constructor) w.copy(v); else o[n] = v;
    }
    if (m.isShaderMaterial) { o.defines = m.defines; for (const k in m.uniforms) if (!(k in o.own)) o.uniforms[k] = m.uniforms[k]; }
    Object.assign(o, props); if (o.asOf !== undefined && o.asOf !== m0.version) o.needsUpdate = true; o.asOf = m0.version; return o;
  };
  const twins = how => {
    const made = new Map(), all = new Set(), of = m0 => {
      const { says, props = {}, uniforms = () => ({}) } = how(m0), m = was(m0); let L = made.get(m0), o; if (!L) made.set(m0, L = new Map()); o = L.get(says);
      if (o && (o.text[0] !== m.vertexShader || o.text[1] !== m.fragmentShader)) { all.delete(o); o.dispose(); o = null; }
      if (!o) { L.set(says, o = copyOf(m0, m, says, uniforms())); o.text = [m.vertexShader, m.fragmentShader]; all.add(o); }
      return follow(o, m0, m, props);
    };
    of.all = all; return of;
  };
  // explore mode's own fields (XDEF), each with the values it takes, in words, and a value read from them
  const fields = () => {
    if (fields.all) return fields.all; const L = fields.all = []; if (!has(() => XDEF) || !has(() => xOk)) return L;
    for (const k in XDEF) k.split(' ').forEach((name, i, ns) => {
      const e = XDEF[k], pick = x => (ns.length > 1 && Array.isArray(x) ? x[i] : x), kind = String(pick(e.kind) || ''), n = has(() => NUM) && NUM[name], way = has(() => STOPS) && has(() => HAND) && e.set === HAND.set, base = kind.replace(/\|null$/, '');
      const list = n || !Array.isArray(e.in) ? null : e.in, says = way ? `${n.min}..${n.max} or ${Object.keys(STOPS).join('|')}` : n ? `${n.min}..${n.max}` : base === 'bool' ? 'on|off' : list ? list.join('|') : kind;
      const of = t => { const x = way && t in STOPS ? STOPS[t] : t === 'null' ? null : base === 'bool' ? { on: true, true: true, 1: true, off: false, false: false, 0: false }[t] : base === 'int' || base === 'num' ? (t.trim() === '' ? NaN : +t) : base === 'int[]' ? t.split('+').map(Number) : t; return x !== undefined && xOk(e, x, name, i) ? x : undefined; };
      L.push({ name, kind, says, of });
    });
    return L;
  };
  const picture = () => seated(o.headset === 'ar', o.high, (S, t, story) => {
    const cc = new THREE.Color(), ca = R.getClearAlpha(); R.getClearColor(cc);
    lit(S, t); cards(true); if (o.words) names(S, t, story, true);
    R.setClearColor(0x000000, o.headset === 'ar' ? 0 : 1); R.setRenderTarget(null); R.render(GL.scene, eye);
    if (o.words) names(S, t, story, false); cards(false); R.setClearColor(cc, ca);
  });
  // the moment drawn once more, for whoever asks whether a page's picture is of nearly one colour (shot.mjs), of the cells of 40 x 40 that no panel and no ruler covers: one, the share
  // within 12 of 255 of the middle colour; col, that colour; cover, the share the story's things make other than the bare backdrop is; plain, the verdict: nearly all is one colour,
  // and either a thing stands before most of the view or nothing at all is to be seen (a thin thread or a few dots before a plain backdrop are a picture). null: hardly anything is free
  const small = document.createElement('canvas'), sx = small.getContext('2d', { willReadFrequently: true }); small.width = small.height = 40;
  const flat = s => {
    const cells = () => { sx.drawImage(R.domElement, 0, 0, 40, 40); return sx.getImageData(0, 0, 40, 40).data; }, off = (a, b, i) => Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
    keeper.draw(s, .0001); const q = cells(), fin = has(() => FX.u.uFin) && FX.u.uFin, was = fin && fin.value, groups = Object.values(GL.sets).map(x => x.group).filter(g => g && g.visible), rulers = [];
    for (const g of groups) g.traverseVisible(o => { if (o.name === 'ruler') rulers.push(o); });
    const bare = L => { for (const o of L) o.visible = false; try { raw.call(R, GL.scene, GL.camera); return cells(); } finally { for (const o of L) o.visible = true; } };
    if (fin) fin.value = 1; const all = bare([]), none = rulers.length ? bare(rulers) : all, back = bare(groups); if (fin) fin.value = was;
    const labels = document.querySelector('#labels'), L = []; let cover = 0;
    for (let i = 0; i < 1600; i++) {
      const e = document.elementFromPoint((i % 40 + .5) / 40 * innerWidth, (Math.floor(i / 40) + .5) / 40 * innerHeight), k = 4 * i;
      if ((e && e !== R.domElement && e !== document.body && !(labels && labels.contains(e))) || off(all, none, k) > 4) continue;
      L.push([q[k], q[k + 1], q[k + 2]]); if (off(none, back, k) > 8) cover++;
    }
    if (L.length < 80) return null;
    const mid = [0, 1, 2].map(k => L.map(p => p[k]).sort((a, b) => a - b)[L.length >> 1]), one = L.filter(p => p.every((v, k) => Math.abs(v - mid[k]) <= 12)).length / L.length; cover /= L.length;
    return { one, cover, plain: one >= .97 && (cover > .5 || cover < .003), col: '#' + mid.map(v => v.toString(16).padStart(2, '0')).join('') };
  };
  const keeper = {
    flat,
    draw(s, dt) { if (s !== null) { if (APP.mode !== 'story') APP.enterStory(0); APP.playing = false; APP.t = narrT(s); } if (has(() => PAGE)) PAGE.wake = 1; now += 1000 * (dt || 0.033); frame(now); if (o.headset) picture(); return st(); },
    busy: () => (has(() => pageBusy) ? !!pageBusy() : false),
    turn, seated, lit, raw, was, nameOf, twins,
    explore(set, ctl, turn, tab) {
      if (APP.mode !== 'explore') APP.enterExplore();
      openScene(set, false); X.ctl[set] = {};
      // (a control of the scene's own, or a field of the story's, XDEF: a slider, a switch, a value, and for the place along a film story's way a stop's name; as by hand, and there at once)
      const F = fields(); if (!F.first) { F.first = {}; for (const f of F) F.first[f.name] = X[f.name]; } for (const f of F) if (X[f.name] !== F.first[f.name]) X[f.name] = F.first[f.name];
      for (const k in ctl) {
        const c = ctlsOf(set).find(x => x.key === k), v = c && c.options.find(v => String(v[0]) === ctl[k] || String(v[1]) === ctl[k]), f = c ? null : F.find(x => x.name === k);
        if (v) { setCtl(set, k, v[0]); continue; }
        const x = f && f.of(ctl[k]);
        if (!f || x === undefined) throw Error('no control ' + k + '=' + ctl[k] + ' in ' + set + '; it has: ' + (ctlsOf(set).map(c => c.key + '=' + c.options.map(v => v[0]).join('|')).concat(F.map(x => x.name + '=' + x.says)).join('  ') || 'none'));
        xSet(k, x, false);
      }
      if (has(() => HAND) && 'at' in HAND) HAND.at = X.way;
      if (has(() => renderAll)) renderAll();   // (the panel as the picture)
      if (tab) pickTab(tab);
      Object.assign(XS, exploreTargets());
      const v = view(set, viewCam(set) || 'default').slice(0, 6); v[0] += turn; orbit.cur = v; orbit.to = null;
      for (let i = 0; i < 3; i++) EXV[7 + i] = GL.bare ? 0 : fitShift(set, viewCam(set) || 'default')[i];
    },
    scenes: () => Object.keys(GL.sets), fields,
    // the story as it runs: its chapters and its end in story seconds (a story with no timeline.json)
    facts: () => { const L = has(() => CH) ? CH.map(c => ({ key: c.key || c.id || '', name: c.name || c.label || '', a: storyT(c.t0 !== undefined ? c.t0 : c.a), b: storyT(c.t1 !== undefined ? c.t1 : c.b) })) : []; return { end: storyT(T_END), chapters: L.every(c => Number.isFinite(c.a) && Number.isFinite(c.b)) ? L : [] }; },
  };
  return keeper;
}
const BARE = 'body > *:not(#gl):not(#stage), #labels, #top, #panel, #bar, #tip, #caps, #subs { visibility: hidden !important; } :is(#labels, #top, #panel, #bar, #tip, #caps, #subs, #card), :is(#labels, #top, #panel, #bar, #tip, #caps, #subs, #card) * { visibility: hidden !important; backdrop-filter: none !important; } #gl { visibility: visible !important; }';

export async function start() {
  const srv = await serve(root), b = await launch('soft');
  async function page(key, { w = 1280, h = 720, bare = false, lens = 3, scale = 1, headset = '', fov = 84, look = 0, tilt = 0, route = null } = {}) {
    const words = !!headset && !bare; if (headset) { bare = true; lens = 0; }   // (words: a headset's labels, unless bare)
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale }), p = await ctx.newPage(), errors = [], dead = () => ({ p, errors, dead: true, close: () => ctx.close() });
    const not = whyNot(root, key); if (not) { errors.push(not); return dead(); }
    await setTestPage(ctx); if (route) await route(ctx);   // (route: a trial's own files in place of some, for a tool of a story's)
    const say = e => { if (!/favicon|Failed to load resource|GL Driver Message|narration|net::ERR_ABORTED/.test(e) && !errors.includes(e)) errors.push(e.slice(0, 1500)); };
    p.on('pageerror', e => say(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') say(m.text()); else if (m.type() === 'warning' && /lens|Shader|WebGL/.test(m.text())) say(m.text()); });
    p.on('response', r => { if (r.status() >= 400 && !/favicon|api\/ping/.test(r.url())) say(`${r.status()} ${r.url().replace(srv.url, '')}`); });
    p.setDefaultTimeout(240000);
    await p.goto(`${srv.url}index.html#${key}&t=0`);
    // (a story that throws as it starts, or that the app will not open, is not waited for)
    const threw = () => errors.some(e => /factory threw|failed while it was built|could not be built/.test(e)); let over = false;
    const refused = async () => { let r = ''; try { r = await p.evaluate(SAID, key); } catch (e) { /* the page is still on its way */ } if (r) say(whyNot(root, key, r)); return !!r; };
    const early = (async () => { while (!over && !threw() && !await refused()) await new Promise(r => setTimeout(r, 200)); })();
    await Promise.race([early, p.waitForFunction(() => { try { return document.querySelector('#nogl').style.display === 'grid' || (HOST.cur && HOST.cur.peek('LOAD.done && APP.t >= 0 && !!GL.camera')); } catch (e) { return false; } }, null, { timeout: 240000 }).catch(() => say('the story did not load within 240 s'))]); over = true;
    if (threw() || errors.some(e => /did not load|^the app does not open|^packages\/index\.json does not/.test(e))) return dead();
    if (await p.evaluate(() => document.querySelector('#nogl').style.display === 'grid')) { say('the story did not load'); return dead(); }
    await p.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' + (bare ? BARE : '') });
    if (headset === 'ar') await p.evaluate(r => { const d = document.createElement('div'); d.innerHTML = r; d.setAttribute('style', 'position:fixed;inset:0;z-index:-1;visibility:visible !important'); d.firstChild.setAttribute('style', 'width:100%;height:100%;display:block'); document.body.prepend(d); for (const e of [document.body, document.querySelector('#gl')]) e.style.setProperty('background', 'transparent', 'important'); }, ROOM);
    // the loop is ours from here on: nothing moves between two pictures
    try { await p.evaluate(([src, o]) => { window.__k = HOST.cur.peek(`(${src})(${JSON.stringify(o)})`); }, [KEEPER.toString(), { bare, lens, headset, fov, look, tilt, high: h * scale, words }]); }
    catch (e) { say(`the story's own frame cannot be stepped by hand: ${String(e.message).split('\n')[0].replace('page.evaluate: ', '')}`); return dead(); }
    // (drawn until nothing is on its way any more: a picture, a font, a set still being built)
    const settle = async s => { let st; for (let i = 0; i < 400; i++) { const o = await p.evaluate(s => { const st = window.__k.draw(s); return { st, busy: window.__k.busy() }; }, s); st = o.st; if (!o.busy && i >= 1) break; await p.evaluate(() => new Promise(r => setTimeout(r, 20))); } return st; };
    return { p, errors, w, h, dead: false,
      // a tool's own function run inside the story, given the keeper k and what the tool gives it: what it hands back stays in the page as window[name]
      put: (name, f, given = {}) => p.evaluate(([name, src, given]) => { window[name] = HOST.cur.peek(`((k, given) => (${src})(k, given))`)(window.__k, given); }, [name, f.toString(), given]),
      at: s => settle(s), turn: (l, t) => p.evaluate(a => window.__k.turn(...a), [l, t]), scenes: () => p.evaluate(() => window.__k.scenes()),
      facts: () => p.evaluate(() => { try { return window.__k.facts(); } catch (e) { return null; } }),
      async explore(set, ctl = {}, turn = 0, tab = '') { await p.evaluate(a => window.__k.explore(...a), [set, ctl, turn, tab]); return settle(null); },
      close: () => ctx.close() };
  }
  return { page, sheet: (...a) => sheet(b, ...a), url: srv.url, browser: b, end: async () => { await b.close(); await srv.close(); } };
}
