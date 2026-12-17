import { base, block, browser, errors, step } from './head.mjs';
// panel back (plan row PB, 16 December 2026; the owner: "add a backside to it, can be single color, just so that we can
// easily find it when its facing away"): a pretend headset at its seat in hello's explore mode, then pass's in German.
// (a) in front of the panels (the head 1.2 m out along the group's front) both backs are hidden and no back is drawn in a
// render (each back's onBeforeRender counted), and a ray from there at the main panel's middle points at the panel (proof
// the aim is right); (b) behind them (1.2 m out the other way) both backs show, each drawn once, in story.json's col with
// the title (a pixel at the back's edge in col, dark ink at its middle row) and the same ray from behind points at nothing
// of the panels (not a panel, nothing pressed); (c) Panels: controls only shows the bar's back alone, hidden neither;
// (d) cards in 3D (XR.cm 'fixed', the default) the backs depth-tested like their panel (depthTest, renderOrder -1), on top
// ('face') drawn over everything (no depth test, renderOrder 50); (e) pass: after
// setLang('de') the backs carry the German title; (f) before the page enters a headset no back is drawn (no canvas made)
block('panel back', async () => {
  await step('panel back: a plain back seen only from behind, never pointed at, following the panels (hello, pass in German)', async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), lp = await ctx.newPage(), out = [];
    lp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text().slice(0, 200)); });
    const built = k => lp.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), k, { timeout: 180000 });
    // one pass in the story's scope: window.__pb = { k, lang } chooses; returns what it saw
    const probe = () => lp.evaluate(() => HOST.cur.peek(`(() => {
      const S0 = window.__xrSeat, o = window.__pb, r = { seatOrigin: S0.origin };
      // (a page that has not entered a headset has drawn no back: no canvas made, nothing sent; v226's rule for the panels)
      r.pre = XR.session ? null : [XR.main, XR.foot].map(P => !!P.back && P.back.cx === null && P.back.t === undefined);
      if (!XR.session) { XR.session = { environmentBlendMode: 'opaque', renderState: {}, addEventListener() {}, removeEventListener() {} }; XR.mode = 'immersive-vr'; xrEnterScene(); }
      XR.stories = false; if (APP.mode !== 'explore') APP.enterExplore();
      if (o.lang) setLang(o.lang, false);
      XR.head.set(S0.x, 1.6, S0.z); XR.headQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), S0.yaw); xrRecenter(); GL.rig.updateMatrixWorld(true);
      const g = XR.panelGroup, c = new THREE.Vector3(), n = new THREE.Vector3(), M = XR.main, F = XR.foot;
      g.getWorldPosition(c); n.set(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
      const cnt = [0, 0]; if (M.back) M.back.mesh.onBeforeRender = () => cnt[0]++; if (F.back) F.back.mesh.onBeforeRender = () => cnt[1]++;
      const at = (s, pm) => {
        if (pm) HOST.panels.set(XR_HERE, pm);
        XR.head.copy(c).addScaledVector(n, s * 1.2);
        xrUpdate(exploreStep(0, performance.now()));
        cnt[0] = cnt[1] = 0;
        GL.camera.position.copy(XR.head); GL.camera.lookAt(c); GL.camera.updateMatrixWorld(true); GL.scene.updateMatrixWorld(true);
        GL.renderer.render(GL.scene, GL.camera);
        return { vis: [!!(M.back && M.back.mesh.visible), !!(F.back && F.back.mesh.visible)], drawn: cnt.slice() };
      };
      // a ray from the head at the main panel's middle, through the story's own pointing (xrPoint)
      const ray = () => {
        const C = XR.ctrls[0], m = new THREE.Matrix4().lookAt(XR.head, c, new THREE.Vector3(0, 1, 0)).setPosition(XR.head);
        const src = C.src, vis = C.g.visible; C.src = { handedness: 'right' }; C.g.visible = true; C.g.matrix.copy(m);
        xrPoint(C, 0); const h = C.hover; C.src = src; C.g.visible = vis; C.hover = null;
        return h ? h.kind + (h.kind === 'panel' ? ':' + (h.P === M ? 'main' : h.P === F ? 'foot' : '?') : '') : 'nothing';
      };
      r.front = at(1); r.frontRay = ray();
      r.back = at(-1); r.backRay = ray();
      const B = M.back, px = B && B.ctx.getImageData(2, B.h >> 1, 1, 1).data, row = B && B.ctx.getImageData(0, B.h >> 1, B.w, 1).data;
      let ink = 0; if (row) for (let i = 0; i < row.length; i += 4) if (row[i] + row[i + 1] + row[i + 2] < 120) ink++;
      const meta = HOST.meta(XR_HERE);
      r.col = meta && meta.col; r.px = px ? [px[0], px[1], px[2], px[3]] : null; r.ink = ink;
      r.title = typeof xrTitle === 'function' ? xrTitle() : XR_TITLE; r.backT = [B && B.t, F.back && F.back.t];
      r.pointable = XR.panelMeshes.includes(B && B.mesh) || XR.panels.includes(B);
      r.controls = at(-1, 'controls'); r.hidden = at(-1, 'hidden'); r.shownAgain = at(-1, 'shown');
      XR.cm = 'fixed'; at(-1); r.fixed = [B.mesh.material.depthTest, B.mesh.renderOrder, F.back.mesh.material.depthTest, F.back.mesh.renderOrder];
      XR.cm = 'face'; at(-1); r.top = [B.mesh.material.depthTest, B.mesh.renderOrder, F.back.mesh.material.depthTest, F.back.mesh.renderOrder];
      XR.cm = xrCardMode();
      r.frontAgain = at(1);
      return JSON.stringify(r);
    })()`));
    try {
      for (const [k, lang] of [['hello', ''], ['pass', 'de']]) {
        await lp.goto(base + 'index.html?nosw#' + k); await built(k);
        await lp.evaluate(o => { window.__pb = o; }, { k, lang });
        const r = JSON.parse(await probe()), say = s => out.push(`${k}: ${s}`);
        const hex = r.col && /^#([0-9a-f]{6})$/i.exec(r.col), want = hex ? [0, 8, 16].map(s => parseInt(hex[1], 16) >> (16 - s) & 255) : null;
        if (r.seatOrigin) say('the pretend headset stands at the origin');
        if (r.pre && !r.pre.every(Boolean)) say(`a back was drawn before the page entered a headset: ${JSON.stringify(r.pre)}`);
        if (r.front.vis.some(Boolean) || r.front.drawn.some(Boolean)) say(`in front a back shows or is drawn: ${JSON.stringify(r.front)}`);
        if (r.frontAgain.vis.some(Boolean) || r.frontAgain.drawn.some(Boolean)) say(`in front again a back shows: ${JSON.stringify(r.frontAgain)}`);
        if (r.frontRay !== 'panel:main') say(`the ray from in front points at ${r.frontRay}, not the main panel (the aim is wrong)`);
        if (!r.back.vis.every(Boolean) || r.back.drawn.join() !== '1,1') say(`from behind the backs are not both shown and drawn once: ${JSON.stringify(r.back)}`);
        if (/^panel/.test(r.backRay)) say(`the ray from behind points at ${r.backRay}: a panel is pressable from behind`);
        if (r.pointable) say('a back is among the pointable panels');
        if (!want || !r.px || want.some((v, i) => Math.abs(v - r.px[i]) > 2) || r.px[3] < 250) say(`the back's edge is ${JSON.stringify(r.px)}, not story.json's col ${r.col}`);
        if (r.ink < 4) say(`no title drawn across the back's middle row (${r.ink} dark pixels)`);
        if (r.backT[0] !== r.title || r.backT[1] !== r.title) say(`the backs say ${JSON.stringify(r.backT)}, the panel's title is ${JSON.stringify(r.title)}`);
        if (r.controls.vis.join() !== 'false,true') say(`Panels: controls only shows ${JSON.stringify(r.controls.vis)}, not the bar's back alone`);
        if (r.hidden.vis.some(Boolean)) say(`Panels: hidden still shows a back: ${JSON.stringify(r.hidden.vis)}`);
        if (r.shownAgain.vis.join() !== 'true,true') say(`Panels: shown again gives ${JSON.stringify(r.shownAgain.vis)}`);
        if (r.fixed.join() !== 'true,-1,true,-1') say(`cards in 3D: the backs' depthTest and renderOrder are ${JSON.stringify(r.fixed)}, not true and -1`);
        if (r.top.join() !== 'false,50,false,50') say(`cards on top: the back's depthTest and renderOrder are ${JSON.stringify(r.top)}, not false and 50`);
        if (lang && r.title === 'Pass it on') say(`setLang('${lang}') left the title in English`);
        console.log(`  panel back: ${k}${lang ? ' (' + lang + ')' : ''}: "${r.backT[0]}" on ${r.col}, behind drawn ${r.back.drawn.join('+')}, in front ${r.front.drawn.join('+')}, rays ${r.frontRay} / ${r.backRay}`);
      }
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'panel back: ' + o));
  });
});
