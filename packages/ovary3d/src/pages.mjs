// The built story in the app's own page, for pictures (src/shot.mjs) and films (src/film.mjs): a server on a free port, one browser,
// pages that stand still until they are told to draw. Works from a fresh clone with Playwright installed (tools/lib/browser.mjs:
// PLAYWRIGHT_MODULE, CHROMIUM_PATH; without them node_modules, then the global folder beside this node).
//   const app = await start();   const pg = await app.page({ w, h, noUi, lens, scale });   await pg.at(storySeconds)   await app.end()
// pg.at(s) draws the story at s (story seconds, not the recording's) and gives { calls, tris, points }; pg.explore(set, ctl, turn) a
// scene of explore mode; app.page({ seat: 'vr' | 'ar', fov, look }): each picture as an eye at the headset's seat sees it, looking straight ahead or look degrees to
// the left, with the story's own panel where it hangs and the scene's small labels (ar: the picture's own see-through parts laid over a plain drawn room, as the headset lays them over yours), without the page's lens; pg.draw(s, dt) one frame and no waiting (film); pg.errors what the page said was wrong
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..'), key = path.basename(path.join(here, '..'));
if (!process.env.PLAYWRIGHT_MODULE) {
  try { process.env.PLAYWRIGHT_MODULE = pathToFileURL(createRequire(import.meta.url).resolve('playwright')).href; } catch (e) { const f = path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'playwright', 'index.mjs'); if (fs.existsSync(f)) process.env.PLAYWRIGHT_MODULE = pathToFileURL(f).href; }
}
const { serve } = await import('../../../tools/lib/serve.mjs'), { launch, setTestPage } = await import('../../../tools/lib/browser.mjs');
export const args = (argv => ({
  opt: (n, d = null) => { const i = argv.indexOf(n); return i >= 0 ? argv.splice(i, 2)[1] : d; },
  flag: n => { const i = argv.indexOf(n); if (i >= 0) argv.splice(i, 1); return i >= 0; }, rest: argv,
}))(process.argv.slice(2));

// a room to stand in for yours behind an AR picture: a pale wall with a window, a shelf, a wooden floor and a sofa (drawn here, nobody's)
const ROOM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 128" preserveAspectRatio="none"><defs><linearGradient id="w" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#c9c2b4"/><stop offset="1" stop-color="#8f897e"/></linearGradient><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d5f45"/><stop offset="1" stop-color="#a47f5d"/></linearGradient></defs><rect width="160" height="128" fill="url(#w)"/><rect y="86" width="160" height="42" fill="url(#f)"/><path d="M0 86h160v2H0z" fill="#e4ded2"/><g stroke="#6b5039" stroke-width=".4"><path d="M20 88L-30 128M50 88L25 128M80 88V128M110 88L135 128M140 88L190 128"/></g><rect x="8" y="18" width="34" height="44" fill="#eef4f8" stroke="#fff" stroke-width="2"/><path d="M25 18v44M8 40h34" stroke="#fff" stroke-width="1.5"/><path d="M104 26h44v2h-44zM104 44h44v2h-44z" fill="#5d4632"/><g><rect x="107" y="15" width="3" height="11" fill="#a8483c"/><rect x="111" y="13" width="4" height="13" fill="#3e5f6d"/><rect x="116" y="16" width="3" height="10" fill="#d9b25c"/><rect x="120" y="14" width="5" height="12" fill="#50633f"/><rect x="132" y="33" width="9" height="11" fill="#dcd6cb"/></g><path d="M88 74q0-8 8-8h48q8 0 8 8v24H88z" fill="#57636b"/><path d="M84 82q0-4 5-4t5 4v8h52v-8q0-4 5-4t5 4v20H84z" fill="#6b7880"/></svg>`;

export async function start() {
  const srv = await serve(root), b = await launch('soft');
  async function page({ w = 1280, h = 720, noUi = false, lens = 3, scale = 1, seat = '', fov = 84, look = 0, tilt = 0, route = null } = {}) {
    const words = !!seat && !noUi; if (seat) { noUi = true; lens = 0; }   // (words: the small labels in the scene, as a headset draws them, unless --no-ui)
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale }), p = await ctx.newPage(), errors = [];
    await setTestPage(ctx); if (route) await route(ctx);   // (route: a trial's own files in place of some, for a tool)
    const say = e => { if (!/favicon|Failed to load resource|GL Driver Message|narration|net::ERR_ABORTED/.test(e) && !errors.includes(e)) errors.push(e.slice(0, 1500)); };
    p.on('pageerror', e => say(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') say(m.text()); else if (m.type() === 'warning' && /lens|Shader|WebGL/.test(m.text())) say(m.text()); });
    p.on('response', r => { if (r.status() >= 400 && !/favicon|api\/ping/.test(r.url())) say(`${r.status()} ${r.url().replace(srv.url, '')}`); });
    p.setDefaultTimeout(240000);
    await p.goto(`${srv.url}index.html#${key}&t=0`);
    await p.waitForFunction(() => { try { return document.querySelector('#nogl').style.display === 'grid' || (HOST.cur && HOST.cur.peek('LOAD.done && APP.t >= 0 && !!GL.camera')); } catch (e) { return false; } }, null, { timeout: 240000 }).catch(() => say('the story did not load within 240 s'));
    if (await p.evaluate(() => document.querySelector('#nogl').style.display === 'grid')) say('the story did not load');
    if (errors.some(e => /did not load/.test(e))) return { p, errors, dead: true };
    await p.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' + (noUi ? 'body > *:not(#gl):not(#stage), #labels, #top, #panel, #bar, #tip, #caps, #subs { visibility: hidden !important; } :is(#labels, #top, #panel, #bar, #tip, #caps, #subs, #card), :is(#labels, #top, #panel, #bar, #tip, #caps, #subs, #card) * { visibility: hidden !important; backdrop-filter: none !important; } #gl { visibility: visible !important; }' : '') });
    if (seat === 'ar') await p.evaluate(r => { const d = document.createElement('div'); d.innerHTML = r; d.setAttribute('style', 'position:fixed;inset:0;z-index:-1;visibility:visible !important'); d.firstChild.setAttribute('style', 'width:100%;height:100%;display:block'); document.body.prepend(d); for (const e of [document.body, document.querySelector('#gl')]) e.style.setProperty('background', 'transparent', 'important'); }, ROOM);
    // the loop is ours: nothing moves between two pictures; the lens keeps its step (no measuring of a slow machine)
    await p.evaluate(({ noUi, lens, seat, fov, look, tilt, high, words }) => {
      window.__now = performance.now();
      window.__k = HOST.cur.peek(`(() => {
        GL.renderer.setAnimationLoop(null); APP.playing = false; GL.seat = ${!!seat};   // (GL.seat: a scene that stands otherwise round you in a headset than before the page, as the ring of people does, stands so in these pictures too)
        LENS.auto = false; if (LENS.can) LENS.set(${lens}, false);
        if (${noUi}) { GL.bare = true; GL.camera.clearViewOffset(); GL.fit = Math.max(1, 1.2 / GL.aspect); GL.camera.updateProjectionMatrix(); }
        const st = () => { const r = GL.renderer.info.render; return { calls: r.calls, tris: r.triangles, points: r.points, lens: LENS.step }; };
        // (the headset's seat: the engine's own placing, xrPlace, the eye where the head was as the scene was placed; the page's place is put back after)
        const eye = new THREE.PerspectiveCamera(${fov}, GL.aspect, .02, 200); eye.rotation.set(${tilt} * Math.PI / 180, ${look} * Math.PI / 180, 0, 'YXZ'); eye.updateMatrixWorld(true);
        // (the panel as the headset hangs it, its words drawn for this moment; the rig stands at the origin on a page)
        const card = () => { if (!${!!seat} || !XR.panelGroup) return; XR.panelGroup.visible = true; for (const P of [XR.main, XR.foot]) { P.want = P.mesh.visible = true; P.last = ''; panelTick(P, performance.now(), true); } };
        // (the scene's small labels as xrUpdate places them in a session, on top, turned to the eye: a page draws its own in HTML, which these pictures leave out)
        const names = on => { XR.lm = 'face'; XR.camLocal.set(0, 0, 0); GL.world.worldToLocal(XR.camLocal); const S = LOOK.S || {}, story = APP.mode === 'story', ts = story ? storyT(APP.t) : 0;
          for (const L of ST.labels) placeLabelXR(L, on && story ? fadeVal(ts, L.tIn, L.tOut, .5) * (S[L.set + '_a'] > .5 ? 1 : 0) : 0, S); for (const L of LBL.sets) placeLabelXR(L, on ? setLabelAlpha(L, S) : 0, S); for (const L of LBL.extra) placeLabelXR(L, on && !story ? xrExtraAlpha(L) : 0, S); };
        const seated = v => { const w = GL.world, keep = [w.position.clone(), w.quaternion.clone(), w.scale.clone()], px = K.U.uPx.value, cc = new THREE.Color(), ca = GL.renderer.getClearAlpha(); GL.renderer.getClearColor(cc);
          XR.inW = 0; xrPlace(v, 0); xrApart(true); w.updateMatrixWorld(true); GL.scene.updateMatrixWorld(true); K.U.uPx.value = ${high} * .5 * XR.R; const at = new THREE.Vector3(); w.localToWorld(at); FX.mix(GL.sets); FX.frame({ t: K.U.uTime.value, eye: new THREE.Vector3(), at, ar: ${seat === 'ar'} }); if (GL.sets.place) GL.sets.place.follow(LOOK.S || {}, APP.mode === 'story' ? '' : X.scene, 0, ${seat === 'ar'}, true, GL.sets); card(); if (${words}) names(true); GL.renderer.setClearColor(0x000000, ${seat === 'ar' ? 0 : 1}); GL.renderer.render(GL.scene, eye); if (${words}) names(false); XR.panelGroup.visible = false; GL.renderer.setClearColor(cc, ca); K.U.uPx.value = px;
          xrApart(false); w.position.copy(keep[0]); w.quaternion.copy(keep[1]); w.scale.copy(keep[2]); w.updateMatrixWorld(true); };
        return {
          draw(s, dt) { if (s !== null) { if (APP.mode !== 'story') APP.enterStory(0); APP.playing = false; APP.t = narrT(s); } PAGE.wake = 1; window.__now += 1000 * (dt || 0.033); frame(window.__now); if (${!!seat}) seated(APP.mode === 'story' ? storyCam(storyT(APP.t)) : orbit.cur); return st(); },
          busy: () => pageBusy(),
          turn(l, t) { eye.rotation.set(t * Math.PI / 180, l * Math.PI / 180, 0, 'YXZ'); eye.updateMatrixWorld(true); },
          explore(set, ctl, turn, tab) {
            if (APP.mode !== 'explore') APP.enterExplore();
            openScene(set, false); X.ctl[set] = {}; for (const k in ctl) { const c = ctlsOf(set).find(x => x.key === k), o = c && c.options.find(o => String(o[0]) === ctl[k] || String(o[1]) === ctl[k]); if (!o) throw Error('no control ' + k + '=' + ctl[k] + ' in ' + set + ': ' + ctlsOf(set).map(c => c.key + '=' + c.options.map(o => o[0]).join('|')).join('  ')); setCtl(set, k, o[0]); }
            if (tab) pickTab(tab);
            Object.assign(XS, exploreTargets()); const v = view(set, viewCam(set) || 'default').slice(0, 6); v[0] += turn; orbit.cur = v; orbit.to = null; for (let i = 0; i < 3; i++) EXV[7 + i] = GL.bare ? 0 : fitShift(set, viewCam(set) || 'default')[i];
          },
        };
      })()`);
    }, { noUi, lens, seat, fov, look, tilt, high: h * scale, words });
    const wait = ms => p.evaluate(ms => new Promise(r => setTimeout(r, ms)), ms);
    const settle = async s => { let st; for (let i = 0; i < 400; i++) { const o = await p.evaluate(s => { const st = window.__k.draw(s); return { st, busy: window.__k.busy() }; }, s); st = o.st; if (!o.busy && i >= 1) break; await wait(20); } return st; };
    return { p, errors, w, h,
      at: s => settle(s), turn: (l, t) => p.evaluate(a => window.__k.turn(...a), [l, t]),   // (turn: the headset's eye looks another way)
      async explore(set, ctl = {}, turn = 0, tab = '') { await p.evaluate(a => window.__k.explore(...a), [set, ctl, turn, tab]); return settle(null); },
      close: () => ctx.close() };
  }
  // pictures side by side, each with a line of words: tiles [{ file, label }], cols across, each cw wide
  async function sheet(tiles, file, cols, cw) {
    const ctx = await b.newContext(), p = await ctx.newPage(); await p.goto(srv.url + 'version.json');
    const data = tiles.map(t => ({ label: t.label, url: `data:image/${/\.jpe?g$/.test(t.file) ? 'jpeg' : 'png'};base64,` + fs.readFileSync(t.file).toString('base64') }));
    const url = await p.evaluate(async ([ts, cols, cw]) => {
      const im = await Promise.all(ts.map(async t => { const i = new Image(); i.src = t.url; await i.decode(); return i; })), ch = Math.round(cw * im[0].height / im[0].width), c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(ts.length / cols) * ch;
      const x = c.getContext('2d'); x.fillStyle = '#15171b'; x.fillRect(0, 0, c.width, c.height); x.font = '13px sans-serif'; x.textBaseline = 'top'; x.imageSmoothingQuality = 'high';
      im.forEach((m, k) => { const X = k % cols * cw, Y = Math.floor(k / cols) * ch; x.drawImage(m, X, Y, cw, ch); x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(X, Y, x.measureText(ts[k].label).width + 10, 18); x.fillStyle = '#ffe2a8'; x.fillText(ts[k].label, X + 5, Y + 3); });
      return c.toDataURL('image/jpeg', .92);
    }, [data, cols, cw]);
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); await ctx.close(); return file;
  }
  return { page, sheet, end: async () => { await b.close(); await srv.close(); } };
}
