// ---------------------------------------------------------------- loading --
// A story builds in steps (its LOAD queue, each step a task of its own) and reports each one with
// HOST.progress(done, total, label): the page shows a thin bar in the story's colour and the step under its loading
// line. In a headset the old story's scene is gone while the next one builds, so the shell draws a loading scene of its
// own (the frame loop HOST.teardown gives the renderer): a card with the story's name and a bar in its colour, 1.2 m in
// front of you and a little below your eyes, easing with your head (until v102 also a ring at the left wrist, where the
// menu's clock sat: the owner, 1 November 2026, "watch can be totally hidden now"). It shows only once a load has taken 0.4 s, fades out over
// the new story's first frames (drawn over them, HOST.loading.wrap) and lives in a scene of its own, never in a story's,
// made once with HOST.quiet set. It is placed in the renderer's reference space (where three.js puts the camera); in AR
// the room shows through. The headset draws it between the story's steps, so a step must not run long. Where a story cannot help it
// (23 December 2026: a program no browser of this device has linked yet holds every frame up, 60 to 100 ms on a Quest 3), it says still, the fourth value:
// the card stays where it stands in the room instead of easing after your head, so that nothing is seen to stop.
HOST.loading = (() => {
  const L = { meta: null, done: 0, total: 0, label: '', still: false, n: 0, on: false, ran: false, fade: false, t0: 0, last: 0, a: 0, placed: false, sc: null, cam: null, card: null, sig: '', scam: null };
  const el = id => document.getElementById(id), FONT = (px, w) => `${w || 400} ${px}px B612, "Segoe UI", Arial, sans-serif`;
  const head = new THREE.Vector3(), hq = new THREE.Quaternion(), to = new THREE.Vector3(), fw = new THREE.Vector3();
  // the page: the bar and the step under the story's loading line, changed at most every 150 ms and only where they
  // change (each change costs the page a frame, which a slow device composites in software while the story builds)
  const P = { at: 0, t: 0 };
  function page(now) {
    const t = performance.now();
    if (!now && t - P.at < 150) { if (!P.t) P.t = setTimeout(() => { P.t = 0; page(true); }, 150 - (t - P.at)); return; }
    P.at = t; clearTimeout(P.t); P.t = 0;
    const f = L.total ? Math.max(0, Math.min(1, L.done / L.total)) : 0, bar = el('ldBar'), step = L.total && L.done < L.total ? L.label : '';
    const set = (o, k, v) => { if (o[k] !== v) o[k] = v; };
    set(bar.style, 'visibility', L.total ? 'visible' : 'hidden');
    set(bar.firstElementChild.style, 'transform', `scaleX(${f.toFixed(3)})`);
    if (bar.getAttribute('aria-valuenow') !== String(Math.round(100 * f))) bar.setAttribute('aria-valuenow', String(Math.round(100 * f)));
    set(el('ldStep'), 'textContent', step);
  }
  const col = () => (L.meta && L.meta.col) || '#46d9ff';
  function make() {
    if (L.sc) return;
    const q = HOST.quiet;
    HOST.quiet = true;
    try {
      L.sc = new THREE.Scene(); L.cam = new THREE.PerspectiveCamera(70, 1, 0.05, 100);
      const card = (w, cw, ch) => {
        const cv = document.createElement('canvas'), tex = new THREE.CanvasTexture(cv);
        cv.width = cw; cv.height = ch;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * ch / cw), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
        m.renderOrder = 1000; m.frustumCulled = false; m.visible = false;
        L.sc.add(m);
        return { cv, ctx: cv.getContext('2d'), tex, m };
      };
      L.card = card(0.5, 768, 232);
    } finally { HOST.quiet = q; }
  }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function draw() {
    const f = L.total ? Math.max(0, Math.min(1, L.done / L.total)) : 0, m = L.meta || {}, sig = [m.key, f.toFixed(3), L.label].join('|');
    if (sig === L.sig) return;
    L.sig = sig;
    let c = L.card.ctx;
    const W = L.card.cv.width, H = L.card.cv.height, C = col();
    c.clearRect(0, 0, W, H);
    rr(c, 4, 4, W - 8, H - 8, 28); c.fillStyle = 'rgba(8,15,28,0.92)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = C; c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1;
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = FONT(24, 700); c.fillStyle = C; c.fillText(String(m.kick || '').toUpperCase(), 40, 56);
    const title = m.title || 'Loading';
    let px = 52;
    c.font = FONT(px, 700);
    while (px > 30 && c.measureText(title).width > W - 80) { px -= 2; c.font = FONT(px, 700); }
    c.fillStyle = '#e8f1ff'; c.fillText(title, 40, 116);
    rr(c, 40, 146, W - 80, 12, 6); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
    if (f > 0) { rr(c, 40, 146, Math.max(12, (W - 80) * f), 12, 6); c.fillStyle = C; c.fill(); }
    c.font = FONT(24); c.fillStyle = '#9fb0c8'; c.fillText(L.label || (m.loading || 'Loading'), 40, 198);
    L.card.tex.needsUpdate = true;
  }
  // this frame: the card in front of your head (eased), turned to your eyes; fading in after 0.4 s, or out (fading)
  function place(f, fading) {
    const r = HOST.renderer, ref = r && r.xr.getReferenceSpace(), now = performance.now(), dt = Math.min(0.1, (now - (L.last || now)) / 1000);
    L.last = now;
    const want = !fading && now - L.t0 > 400 ? 1 : 0;
    L.a += (want - L.a) * (1 - Math.exp(-dt * (want ? 6 : 10)));
    if (L.a < 0.01 && !want) L.a = 0;
    let vp = null;
    try { vp = ref && f.getViewerPose(ref); } catch (e) { /* not this frame */ }
    if (!vp || L.a <= 0) { L.card.m.visible = false; return; }
    draw();
    const p = vp.transform.position, o = vp.transform.orientation;
    head.set(p.x, p.y, p.z); hq.set(o.x, o.y, o.z, o.w);
    fw.set(0, 0, -1).applyQuaternion(hq); fw.y = 0;
    if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1);
    to.copy(head).addScaledVector(fw.normalize(), 1.2); to.y -= 0.15;
    if (!L.placed || !L.still) {
      if (!L.placed) { L.card.m.position.copy(to); L.placed = true; } else L.card.m.position.lerp(to, 1 - Math.exp(-dt * 3));
      L.card.m.lookAt(head);
    }
    L.card.m.material.opacity = L.a; L.card.m.visible = true;
  }
  // the frame loop while a story builds in a headset
  function loop(t, f) {
    const r = HOST.renderer;
    if (!r || !r.xr.isPresenting || !f) return;
    place(f, false);
    r.render(L.sc, L.cam);
    if (HOST.xr.sharpStep) try { HOST.xr.sharpStep(f, true); } catch (e) { /* never in the way */ }   // (no story panel while it builds: Sharp text's layers out of sight)
  }
  // over a new story's first frames: the card fading out (drawn after the story, with its camera's near and
  // far, so the session's depth range is not changed back and forth)
  function over(f) {
    const r = HOST.renderer;
    if (!L.fade || !f) return;
    if (!r || !r.xr.isPresenting || !L.scam) { L.fade = false; L.card.m.visible = false; return; }
    place(f, true);
    if (L.a <= 0) { L.fade = false; return; }
    L.cam.near = L.scam.near; L.cam.far = L.scam.far;
    const ac = r.autoClear;
    r.autoClear = false;
    try { r.render(L.sc, L.cam); } finally { r.autoClear = ac; }
  }
  return {
    get meta() { return L.meta; }, set meta(m) { L.meta = m; },
    // the story on show has given its frame loop (it is built)
    get ran() { return L.ran; },
    // a load asked for (HOST.start): the page's loading line, its bar reset
    begin(meta) {
      L.meta = meta; L.done = L.total = 0; L.label = '';
      el('ldLine').textContent = meta.loading; el('ldBar').firstElementChild.style.background = col();
      page(true); el('loading').classList.remove('gone');
    },
    fail(msg) { L.total = 0; el('ldLine').textContent = msg; page(true); },
    progress(done, total, label, still) { L.n++; L.done = +done || 0; L.total = +total || 0; L.label = label ? String(label) : ''; L.still = !!still; page(!L.done || L.done >= L.total); },
    // (MR2 row 2's fix round) how many steps the story has reported (each HOST.progress), and whether its load is whole:
    // its last step reported (LOAD's, done = total), or for a story that reports none, its frame loop given. Read by the
    // shell's watch on a story that fails while it is built (HOST.storyFault, startFailed)
    get stepped() { return L.n; },
    whole: () => (L.total > 0 ? L.done >= L.total : L.ran),
    // HOST.teardown: the frame loop while the next story builds (in a headset), or none
    start(xr) {
      L.done = L.total = 0; L.label = ''; L.still = false; L.ran = false; L.fade = false; L.on = !!xr; L.t0 = performance.now(); L.last = 0; L.a = 0; L.placed = false; L.sig = '';
      page(true);
      if (!xr) return null;
      make();
      return loop;
    },
    // a frame loop given to the renderer: a story's own while the loading scene shows gets the fade drawn after it
    wrap(fn) {
      if (!fn || fn === loop) return fn;
      // (v268: the shell's own frame loop, HOST.home's bare Stories screen, marked fn.shell: the frame wrappers below, then
      // nothing of a story's: no chime, L.ran stays false (HOST.loading.built() means a story is built), no fade over it)
      const shell = !!fn.shell;
      if (HOST.xr && HOST.xr.layerStep) fn = (inner => function (t, f) { try { return inner(t, f); } finally { if (f) try { HOST.xr.layerStep(); } catch (e) { /* never in the way */ } } })(fn);   // (this headset's fixed foveation, after the story's frame: v136)
      if (HOST.xr && HOST.xr.sharpStep) fn = (inner => function (t, f) { try { return inner(t, f); } finally { if (f) try { HOST.xr.sharpStep(f); } catch (e) { /* never in the way */ } } })(fn);   // (Sharp text's layers placed and written, after the story's frame: v174)
      // (in AR the real world's depth and room, fetched for the frame before the story draws: occlusion.js; bound late, as
      // the file may come after the story's loop is given: v226)
      fn = (inner => { let O = null, W = null; return function (t, f) { const o = HOST.occlusion; if (o !== O) { O = o; W = o && o.wrap ? o.wrap(inner) : null; } return W ? W(t, f) : inner(t, f); }; })(fn);
      if (HOST.perf) fn = HOST.perf.wrap(fn);   // (the story's own frame counted for the frame-rate read-out, the fade after it not)
      if (HOST.inputsGuard) fn = HOST.inputsGuard.wrap(fn);   // (controllers a browser replaced without telling three.js, or whose presses it stopped passing on: mended, before the story's frame)
      fn = (inner => function (t, f) { try { return inner(t, f); } finally { const N = HOST.notes, P = HOST.perfRun; if (N && N.frame) try { N.frame(t, f); } catch (e) { /* never in the way */ } if (P && P.frame) try { P.frame(t, f); } catch (e) { /* never in the way */ } } })(fn);   // (and the performance run's measures, perfrun.js, bound late likewise)   // (bound late, notes.js coming with developer mode: the developer notebook's pictures, read back right after the story's frame, only when one is wanted: notes.js)
      if (shell) return fn;
      if (!L.ran && HOST.sfx) try { HOST.sfx.ready(); } catch (e) { /* no chime */ }   // (the story is built: a soft chime, if sound effects are on)
      L.ran = true;
      if (!L.on) return fn;
      L.on = false;
      const i = HOST.cur && HOST.cur.info;
      try { L.scam = i && typeof i.camera === 'function' ? i.camera() : null; } catch (e) { L.scam = null; HOST.storyFault('info.camera', e); }
      if (L.a <= 0 || !L.scam) return fn;
      L.fade = true;
      return (t, f) => { fn(t, f); over(f); };
    },
    // whether the story on show is built (its frame loop given): HOST.arrange lays a copy over it from then on
    built: () => L.ran,
    // for tests and pictures: what shows now, and the scene itself
    state: () => ({ on: L.on, fade: L.fade, a: L.a, since: performance.now() - L.t0, done: L.done, total: L.total, label: L.label, still: L.still,
      card: !!(L.card && L.card.m.visible), cardAt: L.card ? L.card.m.position.toArray() : null }),
    parts: () => ({ scene: L.sc, cam: L.cam, card: L.card && L.card.m }),
  };
})();
HOST.progress = (done, total, label, still) => HOST.loading.progress(done, total, label, still);
