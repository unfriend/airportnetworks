  // ------------------------------------------------------------- subtitles --
  // HOST.xr.subs() (the menu's Subtitles row; this device's own, and in a room its own choice over the room's default since
  // v215): the narration's words in a strip low in the view,
  // about 1.4 m away and 0.9 m wide, white on a dark band, drawn on top of everything in every label mode (subtitles
  // are their own setting), over whatever story runs; only in a headset, in story mode, with a line on show (nothing in
  // explore mode, on the Stories screen, away from a station, or for a story without the hook). The story gives its
  // line through its caption hook (HOST.cur.caption(): the chapter on show's cues as ST.items keeps them, the story time
  // now, the chapter's end and narrT); the words are read here as tools/narration.mjs reads the panel (so a recording
  // and the captions say the same), split into captions of at most two lines of about 42 characters (at sentence, then
  // clause ends) and spread over the stretch until the next cue at reading pace, 2.1 words a second, or faster only
  // where the stretch is shorter than that (as the narration goes there; a chapter's last line ends before a slideshow's
  // stop): the last caption of a stretch holds until the next cue. It follows the head with lag: still while you look
  // round within 15 degrees, eased back in front of you beyond
  const SUBS = { w: 1280, h: 200, mw: 0.9, dist: 1.4, drop: 16 * Math.PI / 180, turn: 15 * Math.PI / 180, rate: 2.1, chars: 42, px: 56 };   // (42 characters of B612 at 56 px: about 1,090 of the 1,280)
  const SUB = { key: '', keyA: NaN, caps: null, capsW: null, W: 0, res: ['', ''], id: '', idAt: NaN, idK: -1, want: '', wantId: '', shown: '', shownId: '', a: 0, txt: new WeakMap(), dir: new THREE.Vector3(), o: new THREE.Vector3(), placed: false, turning: false, moving: false };
  // one cue's words as tools/narration.mjs reads them (not inside an svg, a button or a cue of its own; a bold name run
  // straight into its text gets a colon), kept a quarter of a second (a live number in a line is read again)
  function subText(el, t) {
    const k = SUB.txt.get(el);
    if (k && t - k.at < 250) return k.s;
    // (v222: read again four times a second only when its text changed, a live number: the text as the browser has it is
    // compared, and the walk below runs then, not for every cue of the chapter each time)
    const raw = el.hasAttribute('data-say') ? '\u0001' + (el.dataset.say || '') : el.textContent;
    if (k && k.raw === raw) { k.at = t; return k.s; }
    let s = '', lp = null;
    // a line's own spoken words (data-say: what a live number would show wrongly; empty, no caption), as the voice says it
    if (el.hasAttribute('data-say')) s = el.dataset.say || '';
    else {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const p = n.parentElement;
        if (!p || p.closest('svg, script, style, button') || p.closest('[data-at]') !== el) continue;
        const x = n.textContent.replace(/\s+/g, ' ');
        if (!x.trim()) { s += ' '; continue; }
        // a bold name into its text: a colon (a bold that starts with a number, not a numbered step's '1 · Copy': a
        // space); a number into its small caption: a space; the items of one list: a comma
        if (lp && lp !== p && /^(B|STRONG)$/.test(lp.tagName) && /^[\p{L}\p{N}(]/u.test(x) && /[\p{L}\p{N})%]$/u.test(s)) s += /^\s*\d/.test(lp.textContent) && !/·/.test(lp.textContent) ? ' ' : ': ';
        else if (lp && lp !== p && p.closest('li') && lp.closest('li') && p.closest('li') !== lp.closest('li') && !/[,.;:!?]\s*$/.test(s)) s += ', ';
        else if (lp && lp !== p && p.tagName === 'SMALL' && /^[\p{L}\p{N}(]/u.test(x) && /[\p{L}\p{N})%]$/u.test(s)) s += ' ';
        s += x; lp = p;
      }
    }
    s = s.replace(/\s+/g, ' ').trim();
    if (!/\p{L}{2}/u.test(s)) s = '';   // (a chart's numbers are not read)
    SUB.txt.set(el, { s, at: t, raw });
    return s;
  }
  // a line (its cues' texts joined by a new line, which always breaks) in captions: as few as fit two lines each, broken
  // where it reads best (a sentence's end, then a clause's, then any word); each with its words counted
  function subSplit(text) {
    const tok = [], MAX = 2 * SUBS.chars;
    text.split('\n').forEach((part, i) => part.split(' ').filter(Boolean).forEach((w, j) => tok.push({ w, hard: i > 0 && j === 0 })));
    const n = tok.length;
    // how well a caption ends before token j: a new cue or a sentence's end, a clause's, or only a word's
    const cost = j => j >= n || tok[j].hard || /[.!?…]["'”’)]?$/.test(tok[j - 1].w) ? 0 : /[,;:]$/.test(tok[j - 1].w) || /^[–—-]$/.test(tok[j].w) ? 3 : 10;
    const best = [0], from = [0];
    for (let j = 1; j <= n; j++) {
      best[j] = Infinity;
      for (let i = j - 1, L = -1; i >= 0; i--) {
        L += tok[i].w.length + 1;
        if (i < j - 1 && (L > MAX || tok[i + 1].hard)) break;   // (a word longer than two lines goes alone)
        const c = best[i] + 4 + cost(j) + ((MAX - Math.min(MAX, L)) / MAX) ** 2;
        if (c < best[j]) { best[j] = c; from[j] = i; }
      }
    }
    const caps = [];
    for (let j = n; j > 0; j = from[j]) { const ws = tok.slice(from[j], j).map(x => x.w); caps.unshift({ s: ws.join(' '), words: Math.max(1, ws.filter(x => /[\p{L}\p{N}]/u.test(x)).length) }); }
    return caps;
  }
  // the caption on show now from the story's hook, or '' (and which one it is, so a live number in it redraws in place)
  // (one result array and the split's key kept between frames: this runs every frame while subtitles are on)
  function subNow(c, t) {
    const res = SUB.res;
    res[0] = res[1] = '';
    let at = -Infinity;
    for (const e of c.els) if (e.at <= c.s + 1e-6 && e.at > at && subText(e.el, t)) at = e.at;
    if (at === -Infinity) return res;
    let next = c.end, out = Infinity, text = '', n = 0;
    for (const e of c.els) {
      if (e.at === at) { const s = subText(e.el, t); if (s) { text = n++ ? text + '\n' + s : s; out = Math.min(out, e.out); } }
      else if (e.at > at && e.at < next && subText(e.el, t)) next = e.at;
    }
    if (c.s >= out) return res;   // (its line went early: data-out)
    // the stretch on the clock: a chapter's last line ends before a slideshow would stop it (0.7 s before the end)
    const T = c.narrT, a = T(at), b = Math.max(a + 0.1, T(Math.min(out, next === c.end ? c.end - 0.75 : next)));
    if (a !== SUB.keyA || text !== SUB.key) { SUB.keyA = a; SUB.key = text; SUB.caps = subSplit(text); }
    const caps = SUB.caps, W = SUB.capsW !== caps ? (SUB.capsW = caps, SUB.W = caps.reduce((s, x) => s + x.words, 0)) : SUB.W;
    const r = Math.max(SUBS.rate, W / (b - a)), now = T(c.s);
    let k = 0;
    for (let i = 1, w = caps[0].words; i < caps.length; w += caps[i].words, i++) if (a + w / r <= now + 1e-6) k = i;
    if (SUB.idAt !== at || SUB.idK !== k) { SUB.idAt = at; SUB.idK = k; SUB.id = at + ':' + k; }
    res[0] = caps[k].s; res[1] = SUB.id;
    return res;
  }
  // the strip: one canvas, drawn again only when the caption changes; white text on a dark band as wide as the text, its
  // lower edge kept (a second line goes above), two lines balanced
  function subDraw(s) {
    const S = OV.sub, ctx = S.ctx, pad = 36, lw = S.w - 2 * pad - 40;
    S.text = s;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S.w, S.h);
    if (s) {
      let px = SUBS.px, lines = [s];
      for (;;) {
        ctx.font = FONT(px, 400);
        const ws = s.split(' ');
        lines = [s];
        if (ctx.measureText(s).width > lw && ws.length > 1) {
          let bi = 1, bw = Infinity;
          for (let i = 1; i < ws.length; i++) { const m = Math.max(ctx.measureText(ws.slice(0, i).join(' ')).width, ctx.measureText(ws.slice(i).join(' ')).width) + (/[,;:.!?]$/.test(ws[i - 1]) ? -30 : 0); if (m < bw) { bw = m; bi = i; } }
          lines = [ws.slice(0, bi).join(' '), ws.slice(bi).join(' ')];
        }
        if (px <= 34 || lines.every(l => ctx.measureText(l).width <= lw)) break;
        px -= 2;
      }
      const lh = Math.round(px * 1.3), bw = Math.min(S.w - 4, Math.max(...lines.map(l => ctx.measureText(l).width)) + 2 * pad), bh = lines.length * lh + 26;
      rr(ctx, (S.w - bw) / 2, S.h - 2 - bh, bw, bh, 22); ctx.fillStyle = 'rgba(8,15,28,0.74)'; ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((l, i) => ctx.fillText(fit(ctx, l, S.w - 2 * pad), S.w / 2, S.h - 2 - bh + 13 + lh * (i + 0.5)));
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    }
    S.tex.needsUpdate = true;
  }
  // the caption on show now for the story on show (its hook read, split and timed as above): [text, id], both '' when there
  // is none. The one source of the captions: the headsets' strip (drawSubs) and the page's in focus mode (index.html,
  // through HOST.collab.caption) show the same words at the same moment
  function captionNow(t) {
    let c = null;
    if (HOST.cur && typeof HOST.cur.caption === 'function') { try { c = HOST.cur.caption(); } catch (e) { c = null; if (HOST.storyFault) HOST.storyFault('caption', e); } }
    if (c && c.els && c.narrT) { try { return subNow(c, t); } catch (e) { /* none */ } }
    SUB.res[0] = SUB.res[1] = '';
    return SUB.res;
  }
  function drawSubs(dt) {
    const S = OV.sub, on = !!(HOST.xr && HOST.xr.subs && HOST.xr.subs()) && HD.ok && !away() && !CAM.on, t = performance.now();   // (a camera's own strip is its overlay's)
    let want = '', id = '';
    if (on) { const r = captionNow(t); want = r[0]; id = r[1]; }
    S.want = want; S.wantId = id;
    // fading between captions (a live number changing in the one on show redraws it in place)
    if (want && want !== SUB.shown && id === SUB.shownId) { subDraw(want); SUB.shown = want; }
    if (want !== SUB.shown) { SUB.a = Math.max(0, SUB.a - dt / 0.15); if (SUB.a === 0) { subDraw(want); SUB.shown = want; SUB.shownId = id; } }
    else if (want) SUB.a = Math.min(1, SUB.a + dt / 0.2);
    S.mesh.visible = SUB.a > 0 && !!SUB.shown;
    S.mesh.material.opacity = SUB.a * SUB.a * (3 - 2 * SUB.a);
    if (!on) { SUB.placed = false; return; }
    // where: low in the view (16 degrees under the gaze), still while the gaze stays within 15 degrees of it and the head
    // within 12 cm, eased back beyond, until nearly in front again (so small head moves never shake it)
    _v2.set(0, -Math.sin(SUBS.drop), -Math.cos(SUBS.drop)).applyQuaternion(HD.q);
    if (!SUB.placed) { SUB.dir.copy(_v2); SUB.o.copy(HD.p); SUB.placed = true; SUB.turning = SUB.moving = false; }
    const ang = SUB.dir.angleTo(_v2), far = SUB.o.distanceTo(HD.p), k = 1 - Math.exp(-dt * 4);
    if (ang > SUBS.turn) SUB.turning = true;
    if (SUB.turning) { SUB.dir.lerp(_v2, k).normalize(); if (SUB.dir.angleTo(_v2) < 0.02) SUB.turning = false; }
    if (far > 0.12) SUB.moving = true;
    if (SUB.moving) { SUB.o.lerp(HD.p, k); if (SUB.o.distanceTo(HD.p) < 0.01) SUB.moving = false; }
    S.mesh.position.copy(SUB.o).addScaledVector(SUB.dir, SUBS.dist);
    S.mesh.lookAt(SUB.o);
  }

  // ----------------------------------------- pointing (the stories' pointer code) --
  // HOST.collab.ray(i, o, d, near): controller i's ray (scene coordinates), after the story has raycast its own
  // panels (near: how far the nearest one is along the ray, or Infinity) and before its scene. A hit on the
  // shell's things nearer than that returns { kind: 'shell', point, dist } (the story draws its dot there and
  // sends the press to HOST.collab.press(i)); a story panel in front wins, and the shell's things always beat
  // the scene behind them. While calibrating, a ray that misses the shell's panel marks the room.
  // (v268) the shell's own Stories screen's hit on controller i's ray: { dist, point, key } or null; asked only while it is
  // up (HOST.home, home.js: 'bare' with no story, v270 'hosted' in a story's frame; 'off' with a story of an older release,
  // which draws its own cards), and a fault in it never stops the pointing
  const HR = { err: '' };
  function homeRay(i, o, d) {
    const H = HOST.home;
    if (!H || !H.mode || H.mode === 'off' || typeof H.ray !== 'function') return null;
    try {
      const r = H.ray(i, o, d);
      return r && r.point && isFinite(r.dist) ? r : null;
    } catch (e) { if (HR.err !== e.message) { HR.err = e.message; log('home ray failed', { e: e.message }); } return null; }
  }
  // ray()'s answer for a card of the home (hh: homeRay's hit, h: the controller's ray record); declared once, not a closure a
  // call (ray() runs every frame of every story). The point returned is the home's own vector: it keeps a card's hover by it
  function homeHit(i, h, hh) {
    C.hov.set(i, { target: { kind: 'home' }, at: h.at, p: hh.point });
    const k = String(hh.key || '');
    if (k && k !== h.hk && !/:$/.test(k)) sfx('hover', hh.point);   // (a tick onto something pressable, as the menu's)
    h.hk = k;
    return { kind: 'shell', point: hh.point, dist: hh.dist };
  }
  // the chooser (chooser.js, HOST.chooser, v405: which extra the right stick's double click brings out) while it is up: its
  // answer for controller i's ray, on a plate or, the right one's, short and at nothing; null: not its ray. It is drawn over
  // everything, so it comes before the menu, a card or a panel in front; not while calibrating. Its hover is kept (HVC):
  // nothing made a frame
  const HVC = [0, 1].map(() => ({ target: { kind: 'chooser' }, at: 0, p: null }));
  function chooserRay(i, o, d) {
    if (!HOST.extras || !HOST.extras.choosing() || !HVC[i] || CAM.on || tipMode()) return null;
    const r = HOST.chooser.ray(i, o, d);
    if (!r) return null;
    const h = HVC[i], k = C.rays.get(i);
    if (k) k.hk = '';
    h.at = performance.now(); h.p = r.point;
    C.hov.set(i, r.on ? h : null);
    return r;
  }
  function ray(i, o, d, near) {
    { const c = chooserRay(i, o, d); if (c) return c; }
    // a controller the controllers' holder claims (HOST.extras: an extra's right controller while a spaceship flies, or the
    // VR goggles' game, flight.js, steering with it): its ray drawn nowhere and pointing at nothing (taken as the shell's
    // at the controller itself, with nothing to press, as a camera's is), nor sent to the others
    if (HOST.extras && HOST.extras.holder()) {
      let src = null;
      try { src = HOST.session ? HOST.session.inputSources[i] : null; } catch (e) { /* gone */ }
      if (src && HOST.extras.claims(src)) { C.hov.set(i, null); return { kind: 'shell', point: o.clone(), dist: 0 }; }
    }
    let h = C.rays.get(i);
    if (!h) C.rays.set(i, (h = { o: new THREE.Vector3(), d: new THREE.Vector3(), at: 0 }));
    h.o.copy(o); h.d.copy(d); h.at = performance.now(); h.n = C.frameN; h.near = near != null ? near : Infinity;   // (near: a story panel on the ray)
    // (the last 128 positions in a ring, for a calibration mark (steady): nothing allocated a frame, v137)
    if (!h.hb) { h.hb = new Float64Array(512); h.hi = 0; h.hn = 0; }
    { const j = (h.hi & 127) * 4; h.hb[j] = h.at; h.hb[j + 1] = o.x; h.hb[j + 2] = o.y; h.hb[j + 3] = o.z; h.hi = (h.hi + 1) & 127; if (h.hn < 128) h.hn++; }
    // a camera (camera mode): a tap on its image presses nothing, the story's or the shell's (its overlay also keeps taps from
    // the session: beforexrselect). Taken as the shell's, at the ray's origin (on the camera itself: nothing drawn there), whose
    // press then finds nothing to press
    if (CAM.on) { C.hov.set(i, null); h.hk = ''; return { kind: 'shell', point: o.clone(), dist: 0 }; }
    // (v268: the shell's own Stories screen, HOST.home, while it is up: its cards are the shell's too. The nearer of a card
    // and the menu wins, the question cards always first, a story panel in front of a card wins; never while calibrating)
    // (presenter mode, PR: a headset that is not the presenter points at its own menu and questions only, and at the room
    // while calibrating; the rest takes its ray as the shell's, presRay: no ray drawn, nothing pressed; nor the Stories screen)
    const tip = tipMode(), pb = !tip && presBlocked(), hh = !tip && !pb ? homeRay(i, o, d) : null, hhOK = !!hh && !(near != null && hh.dist > near);
    if (!OV.root || !OV.root.visible || !OV.root.parent) {
      if (pb) return presRay(i, h, o, d);
      if (hhOK) return homeHit(i, h, hh);
      const ph = C.hov.get(i); if (ph && ph.target.kind === 'home') { C.hov.set(i, null); h.hk = ''; }   // (off the cards)
      return null;
    }
    RC.set(o, d); RC.far = 30;   // a station across a large room can be picked too
    const hits = RC.intersectObjects(tip ? OV.hit.filter(m => m === OV.panel.mesh) : OV.hit, false);
    // (the question whether to go into a circle is drawn over everything: on the ray, it is what the ray points at)
    for (const top of [OV.ask.mesh, OV.eye.mesh, OV.wel.mesh, OV.perf.mesh]) { const ah = hits.findIndex(x => x.object === top); if (ah > 0) hits.unshift(hits.splice(ah, 1)[0]); }
    for (const x of hits) {
      const t = x.object.userData.shell;
      if (!t) continue;
      // (presenter mode: the Story tab's copies of the story's panels take the ray and press nothing, kind 'mirror'; the
      // circles, cards and icons are passed through; a story panel in front stops nothing, its buttons not being pressed)
      if (pb && !PRS_OWN.has(t.kind)) { if (t.kind !== 'storypanel') continue; return presMirror(i, h, x); }
      if (!tip && !pb && near != null && x.distance > near && t.kind !== 'ask' && t.kind !== 'eye' && t.kind !== 'wel' && t.kind !== 'perf') break;   // the story's own panel is in front
      if (hhOK && hh.dist < x.distance && t.kind !== 'ask' && t.kind !== 'eye' && t.kind !== 'wel' && t.kind !== 'perf') return homeHit(i, h, hh);   // (a card in front)
      // the Story tab: the story's own panel there (the story takes it as its panel, at u, v of its canvas: its buttons,
      // sliders and hover tick as on the panel itself)
      if (t.kind === 'storypanel') { C.hov.set(i, { target: t, at: h.at, p: x.point }); h.hk = ''; return { kind: 'shell', panel: t.which, u: x.uv.x, v: x.uv.y, point: x.point, dist: x.distance }; }
      const S = x.object.userData.sheet, hx = S && x.uv ? x.uv.x * S.w : 0, hy = S && x.uv ? (1 - x.uv.y) * S.vis : 0;
      C.hov.set(i, { target: t, x: hx, y: hy, at: h.at, p: x.point });
      // a soft tick as the pointer comes onto something new: a button of the menu, a station
      const sh = t.kind === 'panel' || t.kind === 'ask' || t.kind === 'eye' || t.kind === 'perf', r = sh && S ? S.at(hx, hy) : null, key = sh ? (r && r.fn ? t.kind[0] + ':' + r.id : '') : t.kind === 'station' ? 's:' + t.id : t.kind;
      if (key && key !== h.hk) sfx('hover', x.point);
      h.hk = key;
      return { kind: 'shell', point: x.point, dist: x.distance };
    }
    if (hhOK) return homeHit(i, h, hh);
    h.hk = '';
    // calibrating (or Touch the spot): the trigger anywhere else takes a mark (or the spot) at the controller's tip
    if (tip) { C.hov.set(i, { target: { kind: R.calib ? 'mark' : CK.arm ? 'check' : AD.on && AD.on.step !== 'replace' ? 'area' : 'pcam' }, at: h.at }); return { kind: 'shell', point: _v2.copy(d).multiplyScalar(0.03).add(o).clone(), dist: 0.03 }; }
    if (pb) return presRay(i, h, o, d);
    C.hov.set(i, null);
    return null;
  }
  // a press on the menu: a click, or a switch turned on or off, unless the press made a sound of its own (n: the count
  // before it)
  function pressSound(r, n, at) { if (sfxN() === n) sfx(r.tog === true ? 'toggleOff' : r.tog === false ? 'toggleOn' : 'click', at); }
  // what controller i points at now (a hover older than a few frames is gone: the controller left)
  const hovOf = i => { const h = C.hov.get(i); return h && performance.now() - h.at < 250 ? h : null; };
  function press(i) {
    const h = hovOf(i), pb = presBlocked();
    if (h && h.target.kind === 'chooser') { if (HOST.chooser) HOST.chooser.press(i); return; }   // (v405: a plate of the chooser)
    if (!h || (pb && !PRS_OWN.has(h.target.kind))) { if (pb) presSay(i); return; }   // (presenter mode: its own menu and questions only)
    if (h.target.kind === 'home') { if (HOST.home && typeof HOST.home.press === 'function') HOST.home.press(i); return; }   // (v268: a card of the shell's Stories screen)
    if (h.target.kind === 'mark') { R.mark(i); return; }   // calibrating (the panel's Stop calibrating still works)
    if (h.target.kind === 'check') { checkTake(i); return; }   // Touch the spot (its Stop checking still works)
    if (h.target.kind === 'area') { areaTake(i); return; }   // an area's cross, as it is added (its Stop still works)
    if (h.target.kind === 'pcam') { pcamTake(i); return; }   // the preview camera's place (the menu's button again stops it)
    if (h.target.kind === 'panel') { PNL.used = performance.now(); const r = OV.panel.at(h.x, h.y); if (r && r.fn && !twice(r.id, 'ray')) { log('panel', { id: r.id }); const n = sfxN(); r.fn(); OV.panel.sig = ''; pressSound(r, n, h.p); } }
    else if (h.target.kind === 'ask' || h.target.kind === 'eye' || h.target.kind === 'perf') { const S = OV[h.target.kind], r = S.at(h.x, h.y); if (r && r.fn && !twice(r.id, 'ray')) { log(h.target.kind, { id: r.id }); const n = sfxN(); r.fn(); S.sig = ''; pressSound(r, n, h.p); } }
    else if (h.target.kind === 'wel') { if (!twice('wel', 'ray')) { welClose('pressed'); sfx('click', h.p); } }   // (Getting around: pressed, it closes)
    // a station runs only where it stands: the trigger on its card or ring says so (the grip still moves it); with the
    // circles asked first (the room's setting) it asks, in a small panel in front of you, whether to go in (not your own
    // station, nor the room's arc, which everyone here is at)
    else if (h.target.kind === 'station' && !h.target.live && !MV.src) {
      const s = C.stById.get(h.target.id);
      if (s && askFor(s) && s.id !== C.live && !(s.arc && here())) askOpen(s.id);
      else notice('Walk into its circle', 'A story plays where its station stands: walk up to it to see it.', 3500);
    }
  }
  // the right index fingertip presses the open menu's buttons: within 1.5 cm of the panel over one, again once pulled
  // back 3 cm; a pinch on the ray at the button the fingertip has just pressed (or the other way round, within 0.7 s)
  // counts once. (Touching the clock no longer opens the menu: the owner, 31 October 2026, "nur aufmachen mit stick
  // click"; a stick's click or two pinches of the left hand do, below.)
  const POKE = { armed: true, hov: null, ok: false, near: false, tip: new THREE.Vector3() }, LASTP = { id: '', by: '', at: 0 };
  function twice(id, by) {
    const t = performance.now();
    if (LASTP.id === id && LASTP.by !== by && t - LASTP.at < 700) return true;
    Object.assign(LASTP, { id, by, at: t });
    return false;
  }
  function touch(f, local) {
    let src = null;
    POKE.ok = false;
    if (R.session && f && local) {
      try { const L = R.session.inputSources; for (let i = 0; i < L.length; i++) { const x = L[i]; if (x && x.handedness === 'right') { src = x; break; } } } catch (e) { /* gone */ }   // (by index: no iterator made a frame)
      if (src && src.hand) {
        let jp = null;
        try { jp = f.getJointPose(src.hand.get('index-finger-tip'), local); } catch (e) { /* not tracked now */ }
        if (jp) { const q = jp.transform.position; POKE.tip.set(q.x, q.y, q.z); POKE.ok = true; }
      }
    }
    poke();
    pokeAsk();
    pokeSheet(OV.eye, EYEQ.poke, 'eye');
    pokeSheet(OV.perf, PERF.poke, 'perf');
  }
  // the menu opens and closes with a click of either stick (xr-standard button 3; no story uses it: they use the stick's
  // axes), a stick held down as its controller appears being no click. Since v125 a stick clicked twice within CLK.gap ms
  // turns moving with the sticks on or off (HOST.xr.walk, index.html; the owner, 8 November 2026: "Add Movement in vr
  // mode, maybe with sticks, switchable by double pressing a stick?"); since v132 only the left stick does, the right
  // stick clicked twice kept for extras (extraPress, HOST.extras: launching or landing a spaceship; with two or more to
  // bring out, the chooser, chooser.js, v405; nothing without an extra that claims it, v373). While the chooser is up the
  // right stick is its: a single click chooses once CLK.gap has passed with no second one (which closes it), and is no
  // click for the menu, nor once the chooser went while it waited (CLK.ch); the left stick's is, as ever. A single click opens or closes the menu only
  // once CLK.gap has passed with no second click of that stick (the other stick clicked meanwhile, as both at once, is
  // the same click: one toggle). The frame-rate read-out turns on and off with a double press of B or Y (button 5; the
  // owner, 6 November 2026: "Fps counter should start with a hotkey like double press b or y"; no story uses it): two
  // presses of one controller's within BY.gap ms, a button held as its controller appears counting nothing. The right
  // controller's B is an extra's too (v405, the control 'b': HOST.extras.press): while one that claims it runs, or the
  // chooser is up, a short press is theirs and two of them are no read-out's (Y's still are)
  // While the controllers' holder steers with a stick (v133: a ship flying; the VR goggles' game) it is pushed hard, so it
  // may click by accident: a press of it counts as a click (the menu's, both at once, the double click that lands) only
  // with the stick within STEERCLK.mid of its middle as it goes down; pushed further it is a steer that clicked, and
  // counts for nothing (logged at most once a second). Not while the chooser is up: there a push is a short one onto a
  // plate, and a click with it chooses that plate
  const STK = new WeakMap(), BY = { m: new WeakMap(), gap: 400 }, CLK = { src: null, at: 0, gap: 400, ch: false }, STEERCLK = { mid: 0.5, logAt: -Infinity };   // (-Infinity: an ignored click is logged in a page's first second too)
  // the session and input sources sticks() saw last (a source gone: its stick and click forgotten); v252: the lists are two
  // kept arrays used in turn, and the frame's clicks one more, so a frame makes no new array
  const STKS = { s: null, list: [], buf: [[], []], k: 0, clicks: [] };
  const pressed = (gp, i) => !!(gp && gp.buttons && gp.buttons[i] && gp.buttons[i].pressed);
  // why moving with the sticks does not apply here (HOST.xr.walkWhy), for the notice and the menu's note. In a shared room
  // it applies to a headset elsewhere (v128; the owner, 9 November 2026: "should also work in shared rooms everywhere when
  // the user is in vr and not in the same room"): 'room' is a headset in the real room with the others, or in a room on
  // this headset alone (its circles stand on your real floor)
  const WALK_WHY = { ar: 'Not in AR: there you walk for real.', room: 'Not while you are in the room with the others: there you walk for real.',
    own: 'Not here: this page moves you with its own sticks.', none: 'This browser cannot move you.', session: 'Only in a VR session.' };
  const walkWords = why => (why === 'room' && C.local ? 'Not in a room on this headset alone: its circles stand on your real floor, so you walk to them.' : WALK_WHY[why] || '');
  // (it applies in a shared room: this headset is elsewhere, and the others see it move)
  const walkAway = () => !!(C.code && !here());
  function walkPress() {
    const why = HOST.xr && HOST.xr.walkWhy ? HOST.xr.walkWhy() : 'none';
    if (why) { log('walk refused', { why }); notice('Moving with the sticks', walkWords(why), 4000); return; }
    const on = !HOST.xr.walk();
    HOST.xr.setWalk(on);
    log('walk', { on, by: 'stick' });
    sfx(on ? 'toggleOn' : 'toggleOff', null);
    // (a page that switches its sticks with it, the studio, says which it is in its own words: sticks.say)
    const pg = HOST.cur && HOST.cur.sticks, w = pg && typeof pg.say === 'function' ? pg.say(on) : null;
    if (Array.isArray(w)) notice(String(w[0] || ''), String(w[1] || ''), 3500);
    else notice(on ? 'Moving with the sticks: on' : 'Moving with the sticks: off', on ? 'Left stick: move. Right stick: turn.' + (walkAway() ? ' The others see you move.' : '') + ' Click the left stick twice to stop.' : 'Click the left stick twice to move with the sticks again.', 3500);
    changed();
  }
  // the right stick clicked twice (v132; the owner, 10 November 2026: "the right stick's double click for the ship and the
  // left stick's for moving with the sticks"; 17 December 2026, the right stick's double click and A "stay for games"):
  // the extra that claims it (HOST.extras.press: a spaceship launched or landed at its next frame; fetched first if it is
  // not here; presenter mode starts nothing), or nothing at all. Two or more claiming it (v405; the owner, 24 December 2026:
  // "change the double press stick thing to show a menu where i can select planes or cat"): the chooser, opened or closed
  function extraPress() { if (HOST.extras) HOST.extras.press('stick2', 'stick'); }
  // is a click of this source the chooser's now (the right stick, while it is up)?
  const chClick = src => !!src && src.handedness === 'right' && !!HOST.extras && HOST.extras.choosing();
  function sticks() {
    STKS.k ^= 1;
    const list = STKS.buf[STKS.k];
    list.length = 0;
    try { const L = R.session ? R.session.inputSources : null; if (L) for (let i = 0; i < L.length; i++) list.push(L[i]); } catch (e) { list.length = 0; /* gone */ }
    newsStick(list, performance.now());   // (What is new's lists scrolled by a stick, v144)
    // (a new session, or a controller gone: a click it left waiting is dropped and its stick forgotten, so a stick down as it
    // went never holds the next clicks back)
    if (STKS.s !== R.session) { STKS.s = R.session; STKS.list.length = 0; CLK.src = null; holdReset(); }
    for (const src of STKS.list) if (!list.includes(src)) { STK.delete(src); if (CLK.src === src) CLK.src = null; if (HOLD.src === src) HOLD.src = null; }
    STKS.list = list;
    const clicks = STKS.clicks;
    clicks.length = 0;
    let twice2 = false, down = 0;
    const t = performance.now();
    for (const src of list) {
      const gp = src && !src.hand && src.gamepad, bs = gp && gp.buttons, b = !!(bs && bs[3] && bs[3].pressed);   // (the buttons read once a source: as pressed())
      if (!src) continue;
      const was = STK.get(src);
      STK.set(src, b);
      if (b) down++;
      if (b && was === false) {
        const ax = HOST.extras && !HOST.extras.choosing() && HOST.extras.steers(src) ? HOST.extras.axes(gp) : null;   // (the holder steering with it: a ship flying, not down; or the VR goggles' game, flight.js)
        if (ax && Math.hypot(ax[0], ax[1]) >= STEERCLK.mid) {
          if (t - STEERCLK.logAt > 1000) { STEERCLK.logAt = t; log('steer stick click ignored', { x: +ax[0].toFixed(2), y: +ax[1].toFixed(2) }); }
        } else clicks.push(src);
      }
      const y = !!(bs && bs[5] && bs[5].pressed), w = BY.m.get(src) || { b: undefined, at: 0, dn: 0, held: false };
      let tap = false;
      if (HOST.notes && HOST.notes.can && HOST.notes.can(src)) {
        // developer mode (v142, the developer notebook, notes.js): B or Y held 0.45 s records a note and never counts towards the
        // double press; a short press is judged as it is let go (a press that turned into a hold must not have counted)
        if (y && w.b === false) w.dn = t;
        if (HOST.notes.hold(src, y, w.dn, t) && y) w.held = true;
        if (!y && w.b === true) { if (w.held) w.at = 0; else if (w.dn) tap = true; w.held = false; }
      } else if (y && w.b === false) { w.dn = t; tap = true; }
      if (tap) {   // (a short press, begun at w.dn; one down as its controller appeared is none: no w.dn)
        if (src.handedness === 'right' && HOST.extras && HOST.extras.wants('b')) { w.at = 0; HOST.extras.press('b', 'button'); }
        else if (w.at && w.dn - w.at < BY.gap) { twice2 = true; w.at = 0; } else w.at = w.dn;
      }
      if (!y) w.dn = 0;
      w.b = y; BY.m.set(src, w);
    }
    // in a shared room (v214), both sticks held down together: the staff unlock once they are held HOLD.ms, and nothing
    // else meanwhile (HOLD.eat: no menu, no moving with the sticks, no extra) until both are let go. Both let go within
    // CLK.gap of the first press: the one click it always was (its first stick's, waiting as before); a longer hold given
    // up before HOLD.ms: nothing. A click waiting for its 0.4 s waits too until its stick is let go, so a stick pressed
    // first and held for the hold is taken into it. Frames stopped for a while with both down start the hold again
    const room = !!(C.code && HOST.session && !CAM.on && !phAR());
    if (!room) { if (HOLD.since || HOLD.eat) holdReset(); }
    else if (down >= 2) {
      if (!HOLD.since) {
        Object.assign(HOLD, { since: t, last: t, eat: true, done: false, first: CLK.src ? CLK.at : t, src: CLK.src || clicks[0] || null, ch: CLK.src ? CLK.ch : chClick(clicks[0]) });
        CLK.src = null; log('menu hold', { start: true });
      }
      if (!HOLD.done && t - HOLD.last > HOLD.gap) { HOLD.since = t; log('menu hold', { again: true }); }   // (no frames for a while: from now)
      HOLD.last = t;
      if (!HOLD.done && t - HOLD.since >= HOLD.ms) { HOLD.done = true; menuHold(); }
    } else if (HOLD.eat) {
      HOLD.since = 0;
      if (!down) {
        if (!HOLD.done && HOLD.src && t - HOLD.first < CLK.gap) { CLK.src = HOLD.src; CLK.at = HOLD.first; CLK.ch = HOLD.ch; }   // (a brief click of both: its first press waits as ever)
        holdReset(); clicks.length = 0;
      }
    }
    if (HOLD.eat) { CLK.src = null; clicks.length = 0; }
    // a first click waiting: no second one in time, the menu; the same stick again, moving with the sticks (never the
    // menu); the other stick meanwhile, the same click. One that was the chooser's as it began (CLK.ch) chooses, or its
    // second closes it; the chooser gone meanwhile (B, A, a trigger, left alone), both count for nothing
    const wait = !!CLK.src && (t - CLK.at < CLK.gap || (room && STK.get(CLK.src) === true));
    if (CLK.src && !wait) { const src = CLK.src; CLK.src = null; if (HOST.session) { if (chClick(src)) HOST.chooser.act('click', CLK.at); else if (!CLK.ch) toggleMenu('stick'); } }
    if (wait && clicks.includes(CLK.src)) { const src = CLK.src; CLK.src = null; if (HOST.session) { if (src.handedness !== 'right') walkPress(); else if (!CLK.ch || chClick(src)) extraPress(); } }
    else if (!wait && clicks.length) { CLK.src = clicks[0]; CLK.at = t; CLK.ch = chClick(CLK.src); if (CLK.ch) HOST.chooser.act('down'); }
    if (twice2 && HOST.session && HOST.xr && HOST.xr.setFps) {
      const on = !fpsOn();
      HOST.xr.setFps(on);
      log('fps', { on, by: 'B or Y' });
      sfx(on ? 'toggleOn' : 'toggleOff', null);
      notice(on ? 'Frame rate: on' : 'Frame rate: off', on ? 'Press B or Y twice to hide it again.' : 'Press B or Y twice to show it again.', 2500);
      changed();
    }
  }
  // with tracked hands, two quick pinches of the left hand (the clock's) open and close it (the owner, 31 October 2026:
  // "only left double pinch"), but only while its ray points at none of the panels: not at the menu, a station or a
  // story panel (the stories get the pinches too, so two meant for a panel's button stay the button's). The scene
  // counts as nothing: in the flock, the robots and the pass story's sea the scene is everywhere the ray goes, so a
  // double pinch there reaches the story too (two falcons in the flock's explore mode)
  const PINCH = { at: 0, gap: 400 };
  function pinched(e) {
    const src = e && e.inputSource, s = R.session;
    if (!src || !src.hand || src.handedness !== 'left' || !s || !HOST.session) return;
    let i = -1;
    try { i = [...s.inputSources].indexOf(src); } catch (e2) { /* gone */ }
    const t = performance.now(), h = C.rays.get(i), panel = !!h && t - h.at < 250 && h.near < Infinity && !presBlocked();   // (presenter mode: a story panel on the ray presses nothing)
    if (i < 0 || hovOf(i) || panel || tipMode()) { PINCH.at = 0; return; }   // (pointing at a panel: the story's, or the shell's)
    if (PINCH.at && t - PINCH.at < PINCH.gap) { PINCH.at = 0; toggleMenu('pinch'); return; }
    PINCH.at = t;
  }
  function poke() {
    const S = OV.panel;
    if (!OV.panelG || !POKE.ok || !PNL.open || !OV.panelG.visible) { POKE.armed = true; POKE.hov = null; POKE.near = false; return; }
    const lp = S.mesh.worldToLocal(_v2.copy(POKE.tip)), u = lp.x / S.mw + 0.5, v = 0.5 - lp.y / (S.mw * S.h / S.w), dz = lp.z * OV.panelG.scale.x;
    const on = u >= 0 && u <= 1 && v >= 0 && v <= 1, r = on && dz > -0.03 && dz < 0.05 ? S.at(u * S.w, v * S.vis) : null;
    POKE.near = on && dz > -0.03 && dz < 0.08;   // (a fingertip at the menu: it is in use)
    if (r && r.fn && r.id !== POKE.hov) sfx('hover', POKE.tip);   // (the fingertip over a new button)
    POKE.hov = r ? r.id : null;
    if (dz > 0.03 || (!on && dz > 0)) POKE.armed = true;   // (pulled back, or beside it in front: not from behind)
    else if (POKE.armed && dz < 0.015 && r && r.fn) { POKE.armed = false; PNL.used = performance.now(); if (!twice(r.id, 'finger')) { log('panel', { id: r.id, by: 'finger' }); const n = sfxN(); r.fn(); S.sig = ''; pressSound(r, n, POKE.tip); } }
  }

  // ---------------------------------------------------------- every frame --
  // From the shell's own frame callback in a headset (and from HOST.anchor.frame, which every story calls):
  // the room frame, your head in the room, your station, presence, the sound zone and the overlay
  const HD = { p: new THREE.Vector3(), q: new THREE.Quaternion(), ok: false, views: null };   // (views: this frame's eyes, bodySeen)
  // your head where it really is, into p (and its turn into q): HD is where three.js has it, and moving with the sticks in
  // VR (a headset elsewhere in a room, v128; index.html) moves that, so what compares the head with the real floor's origin
  // or spaces takes the travel back first (HOST.xr.toReal: as it is with none, or with an older index.html)
  function realHead(p, q) {
    p.copy(HD.p); if (q) q.copy(HD.q);
    if (HOST.xr && typeof HOST.xr.toReal === 'function') HOST.xr.toReal(p, q);
    return p;
  }
  const _hv = new THREE.Vector3(), _hq = new THREE.Quaternion(), _mr = new THREE.Matrix4();
  // the left controller (or hand): whether it is a tracked hand (how the menu opens, and the notices say so). (v252: its
  // wrist's pose, read every frame for the watch the menu once hung there, went: nothing read it any more, and asking
  // the frame for a pose each frame cost the headset's tick. The input sources walked by index: nothing made a frame)
  const HAND = { i: -1, src: null, hand: false };
  function leftHand(f, local) {
    const s = R.session;
    let src = null;
    HAND.i = -1;
    if (s && f && local) {
      try { const L = s.inputSources; for (let k = 0; k < L.length; k++) { const x = L[k]; if (x && x.handedness === 'left') { src = x; HAND.i = k; break; } } } catch (e) { /* gone */ }
    }
    HAND.src = src;
    HAND.hand = !!(src && src.hand);
  }
  // the shell's frame times (HOST.xr.frameTimes: the last 10 s of the session's frames, v137) logged every 10 s of a session, so
  // a headset's log in a room (and the page's, `window.__collabLog`) says how its frames went; sample() has the same as `pf`
  const FTL = { at: 0 };
  function frameTimesLog(t) {
    if (!FTL.at) { FTL.at = t; return; }
    if (t - FTL.at < 10000) return;
    FTL.at = t;
    let F = null;
    try { F = HOST.xr.frameTimes ? HOST.xr.frameTimes() : null; } catch (e) { /* an older shell */ }
    if (F) { const { n, ...o } = F; log('frame times', Object.assign(o, { frames: n })); }   // (frames: its own count, never the line's n)
  }
  // The tick's profile (v252; HOST.collab.prf): while on, the whole tick timed each frame (tot) and, with its steps, also
  // performance.now() at each step's end, the time since the last mark summed under the step's name (tpm: a step that
  // marks inside itself, drawOverlay, splits its own time). Read as ms a frame. Closures cannot be timed from outside,
  // hence this. Off: one test of TP.on a frame, and one of a local (P) or of TP.s a step. The marks cost a little each
  // (about 30 performance.now() a frame): the whole tick timed without them (steps false) is the truer total
  const TP = { on: false, s: false, n: 0, t0: 0, at: 0, tot: 0, ms: Object.create(null), rxN: 0, rxMs: 0, rxB: 0 };
  function tpm(k) { const n = performance.now(); TP.ms[k] = (TP.ms[k] || 0) + n - TP.at; TP.at = n; }
  function tickPrf(on, steps) {
    if (on === true) { TP.ms = Object.create(null); TP.n = 0; TP.tot = 0; TP.rxN = TP.rxMs = TP.rxB = 0; TP.t0 = performance.now(); TP.on = true; TP.s = steps !== false; return { on: true, steps: TP.s }; }
    const n = Math.max(1, TP.n), r = v => Math.round(v * 10000) / 10000, out = {};
    let all = 0;
    for (const k of Object.keys(TP.ms).sort((a, b) => TP.ms[b] - TP.ms[a])) { out[k] = r(TP.ms[k] / n); all += TP.ms[k]; }
    // (rx, v296: the relay's messages while it ran, outside the tick: how many, their ms (parse and handling) and KB, each a
    // second)
    const sec = TP.t0 ? (performance.now() - TP.t0) / 1000 : 0, ps = v => (sec > 0 ? r(v / sec) : 0);
    const res = { on: TP.on, steps: TP.s, frames: TP.n, sec: r(sec), tick: r(TP.tot / n), marked: r(all / n), ms: out, rx: { n: TP.rxN, ms: r(TP.rxMs), perSec: ps(TP.rxN), msPerSec: ps(TP.rxMs), kbPerSec: ps(TP.rxB / 1024) } };
    if (on === false) TP.on = TP.s = false;
    return res;
  }
  function tick(f) {
    const t = performance.now(), dt = Math.min(0.1, (t - (C.tickAt || t)) / 1000), Q = TP.on, P = TP.s;
    if (Q) { TP.n++; TP.at = t; }
    C.tickAt = t; C.frameN = (C.frameN || 0) + 1;
    // (the frame rate, and the time between frames: the mean and the worst of each second, for the Debug tab and the
    // frame-rate read-out)
    if (HOST.session) {
      FPS.n++;
      if (FPS.last) { const d = t - FPS.last; FPS.sum += d; FPS.wmax = Math.max(FPS.wmax, d); FPS.k++; }
      FPS.last = t;
      if (t - FPS.t0 >= 1000) {
        FPS.v = FPS.t0 ? Math.round(FPS.n * 1000 / (t - FPS.t0)) : 0;
        FPS.mean = FPS.t0 && FPS.k ? FPS.sum / FPS.k : 0; FPS.worst = FPS.t0 ? FPS.wmax : 0;
        FPS.n = FPS.k = FPS.sum = FPS.wmax = 0; FPS.t0 = t;
      }
      frameTimesLog(t);
    } else { FPS.t0 = FPS.last = 0; FTL.at = 0; }
    if (P) tpm('frame rate');
    if (C.code) renderStep();   // (the time others' moves are drawn at, smoothed)
    attachCheck();
    if (P) tpm('renderStep, attachCheck');
    const local = refSpace();
    HD.ok = false; HD.views = null;
    if (f && local) {
      let vp = null;
      try { vp = f.getViewerPose(local); } catch (e) { /* not in this frame */ }
      if (vp) { const p = vp.transform.position, q = vp.transform.orientation; HD.p.set(p.x, p.y, p.z); HD.q.set(q.x, q.y, q.z, q.w); HD.ok = true; HD.views = vp.views || null; }
    }
    if (P) tpm('head pose');
    if (HD.ok && HOST.sfx) HOST.sfx.listen(HD.p, HD.q);   // (the sound effects hear from your head)
    if (HOST.collab && TH.talkers.size) talkPlace(t);   // (Talk's voices from the talkers' heads, v178)
    if (P) tpm('sfx listen, talkPlace');
    if (C.code && R.session) trkHere();   // (the Index on the PC: in the room, as the PC's trackers see it, before its frame is decided)
    if (C.code) R.update(f);
    if (C.code && R.session && R.lfOK && HD.ok) { if (!CAM.pc) R.originCheck(t); R.sample(t); }   // (the preview camera's jumps are moves by hand)
    if (C.code && R.session) R.upload(t);
    if (P) tpm('room frame (trkHere, R.update, sample, upload)');
    if (HOST.session) placesStep(f, t, local);   // (where this headset is: the places' anchors, in a room or in none)
    if (P) tpm('placesStep');
    if (C.code && R.session) gripStep(f, local);   // (the grips in room coordinates: presence's g, HOST.collab.body)
    if (HL.on && R.session) hlFrame(f, t, local);   // (v330: the hand logs, while a run log records here: at most every 100 ms)
    selfGrips(f, local);   // (My body: your grips in the world's frame, in a room or not)
    if (P) tpm('gripStep, selfGrips');
    R.headOK = false;
    if (C.code && R.aligned && HD.ok) {
      R.hr.copy(HD.p).applyMatrix4(R.mi);
      _v.set(0, 0, -1).applyQuaternion(HD.q).transformDirection(R.mi);
      R.hyaw = Math.atan2(-_v.x, -_v.z); R.headOK = true;
      if (!CAM.on) { zoneStep(t); allFirst(t); }   // (a camera walks into no circle and places no arc: camera mode)
      arcStep(t);
      sameStep();
      presenceOut(t);
    } else if (C.code && R.session) statusOut(t);   // (not lined up yet, or no head pose: the pages' list still hears how it goes)
    if (C.code && R.session && !CAM.on) { guideStep(t); eyeStep(t); staffStep(t); }   // (never a camera's: it lines up from its overlay; staffStep: asked from the laptop)
    if (CAM.on) { if (CAM.pc) pcStep(t); else camStep(f, t); }   // (the desktop preview camera: the preview camera, below)
    if (P) tpm('room steps (zone, arc, presence, guide, eye, camera)');
    phStep();   // (a phone's AR: its menu button and sheet)
    if (P) tpm('phStep');
    welStep(t);   // (Getting around, once a session; never a camera's: welCan)
    if (P) tpm('welStep');
    devStep(t);   // (developer mode: what is new, after the startup flow and the welcome; never a camera's: devCan)
    if (P) tpm('devStep');
    notesStep();   // (the notebook's Notes page: its note let go and its sound stopped when the page goes or a note records)
    if (P) tpm('notesStep');
    soundZone();
    if (P) tpm('soundZone');
    // in VR, once per room: the shell's panel opens with its question (in the room with the others, or elsewhere?)
    if (HOST.session && askHere() && PNL.asked !== C.code && OV.root && OV.root.visible) {
      PNL.asked = C.code; menuOpen(true, 'question');
      notice('One question', 'Are you in the same room as the others? Answer in the menu in front of you.', 9000);
    }
    // the first time in a room with no stations yet (nothing to see but the menu): the menu opens by itself, with Arrange
    // all in it (once per room)
    if (HOST.session && C.code && C.welcomed && !C.st.length && PNL.empty !== C.code && OV.root && OV.root.visible && !(C.autoAll && here() && val('allp') === undefined)) { PNL.empty = C.code; if (!menuLimited()) menuOpen(true, 'empty'); }   // (not when this headset makes the room's arc in a moment; v214: a limited menu has no Arrange all to show)
    if (MV.src && f) carryStation(f, t);
    if (C.code) { placeSync(dt, t); viewSync(t); }
    if (P) tpm('menu questions, carry, placeSync, viewSync');
    leftHand(f, local);
    if (P) tpm('leftHand');
    sticks();
    if (P) tpm('sticks');
    touch(f, local);
    if (P) tpm('touch');
    easeStations(dt);
    if (P) tpm('easeStations');
    drawOverlay(dt);
    if (P) tpm('overlay: rest');
    menuShareStep(performance.now());   // (your menu shown to your circle: where it now floats)
    if (P) tpm('menuShareStep');
    pump();
    if (P) tpm('pump');
    if (Q) TP.tot += performance.now() - t;
  }
  // your station by where you stand: the nearest within 1.1 m for a second. You stay in its story wherever you walk
  // (the owner, 29 October 2026, after ten headsets: "one should only exit a story when walking into a new circle"): it
  // stays live here, shown, on the station's clock and in step with the room, until you walk into another circle (or
  // leave the room, or a new session starts). A headset that has walked into no circle yet is away (HOST.room.away)
  function zoneStep(t) {
    // (Everyone into one story: no circle walked into, the lobby neither; one you stand in as it is released waits until you
    // have stepped out of it, as after Go in: C.stood)
    if (sameNow()) { C.zone = C.live; C.cand = ''; for (const s of C.st) if (s.id !== C.live && Math.hypot(s.x - R.hr.x, s.z - R.hr.z) < NEAR) C.stood.add(s.id); return; }
    const x = R.hr.x, z = R.hr.z, dist = s => Math.hypot(s.x - x, s.z - z), ask = askFirst();
    // (circles asked first, the room's setting: walking into a story's circle does nothing, no dwell and no swell; the
    // station you are at is the live one, so walking about with it on enters nothing, and turned off again it is where
    // walking in starts. The lobby alone is still walked into (the owner, 6 November 2026: its ring hidden, "the headsets
    // shall go to the lobby automatically"), once you have stood outside every lobby since Go in last took you somewhere:
    // C.lobbyArm, so Go in pressed while standing in the lobby is not undone a second later)
    if (ask) { const Z0 = C.stById.get(C.zone); if (!(Z0 && Z0.kind === LOBBY_ST && !C.live)) C.zone = C.live; }
    // (the other circles hidden by the studio's scene, hideOthers: none of them walked into, as none is seen, but the
    // lobby, where the headsets charge, and the station you are at)
    // (circles asked first one by one, v172: those that ask are never walked into, the rest are as ever; a circle you stood
    // in as Go in took you elsewhere, C.stood, waits until you have stepped out of it, as the lobby does with C.lobbyArm)
    let best = null, bd = NEAR;
    const hid = hidingOthers();
    for (const id of C.stood) { const s = C.stById.get(id); if (!s || dist(s) >= NEAR) C.stood.delete(id); }
    for (const s of C.st) { if (s.id === MV.id || (s.arc && here()) || (s.kind !== LOBBY_ST && askFor(s)) || C.stood.has(s.id) || (hid && s.id !== C.live && s.kind !== LOBBY_ST)) continue; const d = dist(s); if (d < bd) { bd = d; best = s; } }   // (the room's arc: not walked into)
    if (ask && !C.st.some(s => s.kind === LOBBY_ST && dist(s) < NEAR)) C.lobbyArm = true;
    const Z = C.stById.get(C.zone) || C.stById.get(C.live), zd = Z ? dist(Z) : Infinity;   // (the station you are at: walked into, or live here)
    const cand = best && best.id !== (Z && Z.id) && bd < zd && (!ask || best.kind !== LOBBY_ST || C.lobbyArm !== false) ? best.id : '';
    if (cand !== C.cand) { C.cand = cand; C.candAt = t; }
    if (cand && t - C.candAt >= DWELL) {
      C.zone = cand; C.cand = '';
      log('zone', { st: cand });
      choose(cand, 'walk');
      sfx('enter');   // (a gentle swell all round you)
    }
  }
  // The first headset in a room adds an All stories circle right in front of itself (the owner, 2 November 2026: "the
  // default for new shared rooms in ar and vr, placed directly in front of the player"; "rooms started on a laptop do not
  // need it but the first headset should add it"): a headset in the room with the others (AR, or VR answered "in this
  // room"), aligned, in its session, the circles not locked, in a room that has never had one put there by itself (key
  // allp: { by, at }, written in the same batch, so it happens once per room and a removed one does not come back). Its
  // spot 1.2 m ahead of your head along the floor (just outside its 1.1 m: one step forward and you are in it), facing
  // away from you (its cards then float ahead, as on the Stories screen), Own stories. The conditions must hold for a moment (a room refilled after a relay restart comes
  // back empty first), and a page tries it once per room. Since v109 it is the room's arc when the room has no other circle
  // (below), and a page's arc still where the page put it (allp with pg: never moved since) is moved in front of it instead
  // (also after this headset placed it, when a page's arc written at the same moment came after: the page writes its once)
  const AUTO = { ahead: 1.2, hold: 1500 };
  function allFirst(t) {
    const P = val('allp'), A = arcSt(), pg = !!(P && P.pg && A && A.id === ARC.id && !A.x && !A.z && !A.yaw);
    const ok = C.autoAll && C.code && C.welcomed && R.session && R.aligned && R.headOK && here() && !circlesLocked() && (C.allpFor !== C.code || (pg && P.by !== C.id)) &&
      (P === undefined ? !C.st.some(s => s.kind === ALL) : pg) &&   // (one placed by hand already: none more)
      // (not while the startup flow asks this headset, the room's first, to calibrate on two spots, nor while it is about
      // to open and ask so: that calibration moves the room's origin to spot A, and an arc placed before it would end up
      // elsewhere in the real room; Skip places it)
      !((guideShown() || (GD.auto && !GD.fl && guideOn())) && (R.calib || lineCase() === 'first'));
    if (!ok) {
      if (C.allpAt) log('all stories not yet', { aligned: R.aligned, head: R.headOK, here: here(), locked: circlesLocked(), allp: !!P, pg, arc: !!A });   // (it waited, and something changed)
      C.allpAt = 0; return;
    }
    if (!C.allpAt) { C.allpAt = t; return; }
    if (t - C.allpAt < AUTO.hold) return;
    C.allpFor = C.code; C.allpAt = 0;
    // (the room's arc stands where this headset stands, so its cards float as close as on the single-player Stories screen,
    // about 1.25 m ahead; a circle 1.2 m ahead, one step from you)
    const arc = pg || !C.st.length, ahead = arc ? 0 : AUTO.ahead;
    const b = base(), [fx, fz] = fwd(b.yaw), id = ARC.id, x = r3(b.x + ahead * fx), z = r3(b.z + ahead * fz);
    const allp = ['allp', { by: C.id, at: Math.round(now()) }];
    if (pg) publish([['st.' + id, stVal(A, { x, z, yaw: b.yaw })], allp]);
    // (one id for the room's first, so two headsets that place it at the same moment place one circle: the last writer's)
    else publish([['st.' + id, { story: ALL, kind: ALL, sync: false, arc, x, z, yaw: r3(b.yaw) }], allp]);
    log('all stories added', { st: id, x, z, arc, moved: pg });
    sfx('place', roomAt(x, 0.05, z));
  }
  // The room's arc (v109; the owner, 3 November 2026: "Change it so that the room behaves like a shared version of the
  // single player room and the players can move the story arc around by dragging it, change it to a circle once a player
  // places the first other circle or arrange all"). A room starts with one All stories circle, st.all01 with arc: true:
  // the first headset's (allFirst), or a page's at the room's origin when a page starts a room or joins one with no
  // stations (pageArc; allp with pg, so the first headset moves it in front of itself, and once per room as the first
  // headset's is). While it is the room's only station everyone is at it without walking in: every aligned headset in
  // the room with the others (not one elsewhere: it walks in, as into any circle) has it as its live station, so its cards
  // show where it stands (place: the rig at its spot) and a pick there plays for everyone at it (allPickAt), and every page
  // follows it and shows its Stories screen (unless it left it by hand: Stop following, a story of its own). Nothing of it
  // is drawn in a headset at it (drawPreviews: its cards are the circle); the grip on its cards, or in an unseen volume
  // round them (arcHit), carries it for everyone as a station is carried (refused while the circles are locked), and Move
  // here and the page's map move it too. The first other circle (Add, Add here, Studio here, the lobby) or Arrange
  // all writes it with arc: false in the same batch (arcEnd): an ordinary All stories circle where it stands, walk-in from
  // then on; the headsets and pages at it stay with it (a station is left only by walking into another), and a headset
  // that took it as the arc sees its ring while it stands outside it. Removing every other circle leaves it a circle. A
  // room kept from before v109 (all01 without arc) whose only station it is becomes the arc as it is joined, and an arc
  // beside another circle (two writes crossing) becomes a circle
  const ARC = { id: 'all01', hold: 1500,
    // the grip's volume round its cards, in its rig's frame (its spot at eye height, facing its way): from r0 to r1 m from
    // the spot along the floor, within side rad of its facing, from lo to hi m about the eyes, from m along the ray on
    // (generous: the cards may stand in one arc about 2.6 m away or in two rows about 1.25 m away)
    r0: 0.7, r1: 3.1, side: 1.35, lo: -0.95, hi: 0.75, from: 0.25 };
  const arcSt = () => C.st.find(s => s.kind === ALL && s.arc) || null;
  // the arc as a circle where it stands, for the batch that adds the first other circle or arranges all
  function arcEnd() {
    const A = arcSt(), v = A && val('st.' + A.id);
    if (!v || typeof v !== 'object') return [];
    log('arc to circle', { st: A.id });
    return [['st.' + A.id, Object.assign({}, bare(v), { arc: false })]];
  }
  // from the pump, and every frame in a headset
  function arcStep(t) {
    if (!C.code || !C.welcomed) return;
    pageArc(t);
    const A = arcSt();
    if (A && C.st.length > 1) { if (!C.pending.has('st.' + A.id)) publish(arcEnd()); return; }   // (beside another circle: a circle)
    if (!A) {   // (a room kept from before: its first All stories circle, alone, is the arc)
      const s = C.st.length === 1 ? C.st[0] : null, v = s && s.id === ARC.id && s.kind === ALL ? val('st.' + s.id) : null;
      if (v && typeof v === 'object' && v.arc === undefined && !C.pending.has('st.' + s.id)) { log('arc again', { st: s.id }); publish([['st.' + s.id, Object.assign({}, bare(v), { arc: true })]]); }
      return;
    }
    if (HOST.session && !CAM.on) { if (R.session && R.aligned && here() && C.live !== A.id) choose(A.id, 'arc'); }   // (a camera: as a page)
    else if (C.follow !== A.id && C.arcOff !== C.code + '|' + A.id && !C.who) choose(A.id, 'arc');
  }
  // a page that starts a room, or joins one with no stations, makes the arc at the room's origin facing -z (where the
  // headset that made the shared space began, looking ahead), once per room (allp with pg: the first headset moves it
  // in front of itself while it stays there), once the room has been empty for a moment (a room refilled after a relay
  // restart comes back empty first)
  function pageArc(t) {
    const ok = !HOST.session && C.autoAll && C.status === 'open' && !C.st.length && val('allp') === undefined && C.arcFor !== C.code && !circlesLocked();
    if (!ok) { C.arcAt = 0; return; }
    if (!C.arcAt) { C.arcAt = t; return; }
    if (t - C.arcAt < ARC.hold) return;
    C.arcFor = C.code; C.arcAt = 0;
    log('arc added', { st: ARC.id });
    publish([['st.' + ARC.id, { story: ALL, kind: ALL, sync: false, arc: true, x: 0, z: 0, yaw: 0 }], ['allp', { by: C.id, at: Math.round(now()), pg: 1 }]]);
  }
  // the grip of controller i on the arc this headset is at, showing its cards: its ray resting on one of them (the story's
  // panels: near), else passing through the volume round them. { id, p: the point held, in the room, off: that point from
  // the spot along the floor, in the arc's frame [x, z] } (carryStation keeps it under the ray), or null
  function arcHit(i) {
    const A = liveSt(), h = C.rays.get(i);
    if (!A || !A.arc || !cards() || !h || performance.now() - h.at > 250) return null;
    const S = shown(A), c = Math.cos(S.yaw), sn = Math.sin(S.yaw), o = h.o.clone().applyMatrix4(R.mi), d = h.d.clone().transformDirection(R.mi);
    // (on a card: a story's own panel, near, or a card of the shell's Stories screen, its hover's point on this same ray)
    const hv = hovOf(i), on = h.near < 12 ? h.near : hv && hv.target.kind === 'home' && hv.p && hv.at === h.at ? hv.p.distanceTo(h.o) : Infinity;
    let p = on < 12 ? o.clone().addScaledVector(d, on) : null;
    for (let k = ARC.from; !p && k <= 6; k += 0.04) {
      const x = o.x + d.x * k - S.x, y = o.y + d.y * k - EYE, z = o.z + d.z * k - S.z, lx = x * c - z * sn, f = -(x * sn + z * c), r = Math.hypot(lx, f);
      if (r > ARC.r0 && r < ARC.r1 && Math.abs(Math.atan2(lx, f)) < ARC.side && y > ARC.lo && y < ARC.hi) p = new THREE.Vector3(S.x + x, EYE + y, S.z + z);
    }
    if (!p) return null;
    const x = p.x - S.x, z = p.z - S.z;
    return { id: A.id, p, off: [x * c - z * sn, x * sn + z * c] };
  }
  function presenceOut(t) {
    if (t - C.presAt < 66) return;   // 15 a second
    C.presAt = t;
    _q.setFromRotationMatrix(_m.extractRotation(R.mi)).multiply(HD.q);
    const head = [r3(R.hr.x), r3(R.hr.y), r3(R.hr.z), r3(_q.x), r3(_q.y), r3(_q.z), r3(_q.w)], hands = [];
    // a camera (camera mode): where it is (for the pages' room maps), the circle it shows, that it is a camera; no hands
    if (CAM.on) { fx('p.' + C.id, Object.assign({ st: C.mine || '', head, hands, kind: 'cam', ts: Math.round(now()) }, CAM.pc ? { pc: 1 } : {})); return; }   // (pc: the desktop preview camera)
    // (the rays, the left hand's first: controller i is the session's input source i, in no fixed order of hands)
    if (HL.on) { HL.pn++; for (const S of HL.slots) S.inLast = 0; }   // (v330: the hand logs, counted as presences go)
    for (const [i, h] of [...C.rays].sort((a, b) => handOf(a[0]) - handOf(b[0]))) {
      const S = HL.on && i < 4 ? HL.slots[i] : null;
      if (C.frameN - h.n > 2) { if (S) S.stale++; continue; }   // a controller the story no longer points with (counted in frames: a slow frame is no reason)
      let len = 0;
      try { len = C.hook && C.hook.hover ? +C.hook.hover(i) || 0 : 0; } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.hover', e); }
      _v.copy(h.o).applyMatrix4(R.mi); _v2.copy(h.d).transformDirection(R.mi);
      hands.push([r3(_v.x), r3(_v.y), r3(_v.z), r3(_v2.x), r3(_v2.y), r3(_v2.z), r3(len)]);
      if (S) { S.n++; S.inLast = 1; S.aim = len; }
    }
    if (HL.on && hands.length) HL.ph++;
    // (g: the grips (a tracked hand's grip space, else its wrist made a grip: v216), [left, right] as poses in room
    // coordinates: people's bodies and the studio's puppet worn with a Quest's head and hands read them, HOST.collab.body)
    const g = GRIP.map(G => (G.v ? G.v.map((c, k) => (k < 3 ? r3(c) : r4(c)) + 0) : null));
    // (x: this headset's extras' part, { <key>: ... }, HOST.extras: a spaceship flying, and while it leads the shared
    // targets, drones and pickups; FORMAT networks-80, v373: sh before)
    const x = HOST.extras ? HOST.extras.out() : null;
    fx('p.' + C.id, Object.assign({ st: C.mine || '', head, hands, g, bv: BROWSER, sp: (R.sharedOK && R.sharedId) || '', al: R.aligned && !R.aloneAt ? R.src : '', lu: luOut(), ts: Math.round(now()) }, x ? { x } : {}));
  }
  // the heads of the people in a headset at this device's live station, this headset's own among them, for a story that
  // reacts to people (the studio's behaviours): { st: { id, x, z, yaw } (the station's spot as this device draws it),
  // list: [{ id, me, head: [x, y, z, qx, qy, qz, qw] in room coordinates, ts: the relay's time it was there }] }, or null
  // (no room, or no live station). Others' from their presence (heard in the last 2 s; a page sends no head), this
  // headset's own as it is now
  function heads() {
    const L = liveSt();
    if (!C.code || !L) return null;
    const S = shown(L), list = [], t = performance.now();
    if (R.session && R.headOK && !CAM.on) {   // (this headset in its session, lined up: its head now; a camera is nobody)
      _q.setFromRotationMatrix(_m.extractRotation(R.mi)).multiply(HD.q);
      list.push({ id: C.id, me: true, head: [R.hr.x, R.hr.y, R.hr.z, _q.x, _q.y, _q.z, _q.w], ts: Math.round(now()) });
    }
    for (const [id, P] of C.pres) {
      if (!P.head || P.cam || P.st !== L.id || t - P.at > 2000) continue;
      const s = P.buf && P.buf.s.length ? P.buf.s[P.buf.s.length - 1] : null;
      list.push({ id, me: false, head: P.head.slice(), ts: s ? s.ts : Math.round(now()) });
    }
    return { st: { id: L.id, x: S.x, z: S.z, yaw: S.yaw }, list };
  }
  // a headset in a room that is not lined up yet: a presence without a head, once a second, so the pages' list says how it
  // goes (lu) and the others know its browser's version; older pages keep it as they keep a page's
  function statusOut(t) {
    if (t - C.presAt < 1000) return;
    C.presAt = t;
    if (HL.on) HL.ps++;   // (v330: the hand logs)
    if (CAM.on) { fx('p.' + C.id, Object.assign({ st: C.mine || '', kind: 'cam', ts: Math.round(now()) }, CAM.pc ? { pc: 1 } : {})); return; }   // (a camera not lined up yet)
    fx('p.' + C.id, { st: C.mine || '', bv: BROWSER, sp: (R.sharedOK && R.sharedId) || '', al: R.aligned && !R.aloneAt ? R.src : '', lu: luOut(), ts: Math.round(now()) });
  }
  // the narration comes from the live station's content and fades with distance (nothing changes outside a room)
  const ZN = { p: [0, 0, 0], head: [0, 0, 0], f: [0, 0, 0], u: [0, 0, 0] }, _u = new THREE.Vector3();
  function soundZone() {
    const L = liveSt();
    if (!C.code || !HD.ok || !R.placing() || !L || CAM.on) { HOST.audio.zone(null); return; }   // (a camera hears the story as a page does)
    const [cx, cz] = content(L);
    _v.set(cx, 1.4, cz).applyMatrix4(R.m).toArray(ZN.p);
    HD.p.toArray(ZN.head);
    _v2.set(0, 0, -1).applyQuaternion(HD.q).toArray(ZN.f);
    _u.set(0, 1, 0).applyQuaternion(HD.q).toArray(ZN.u);
    HOST.audio.zone(ZN);
  }
  function drawOverlay(dt) {
    if (!OV.root) return;
    const xr = !!HOST.session && !!OV.root.parent;
    OV.root.visible = xr;
    if (!xr) return;
    OV.room.visible = !!C.code && R.aligned;
    HOV.length = 0;
    HOVT.t = performance.now(); C.hov.forEach(hovPush);   // (hovOf's test, with no iterator or closure made a frame)
    if (TP.s) tpm('overlay: hovers');
    bodiesBegin();   // (people's bodies: theirs in drawPeople, then yours, in one draw)
    if (OV.room.visible) {
      OV.room.matrix.copy(R.m);
      drawPreviews(dt);
      drawPeople(dt);
      drawMenus();   // (the others' menus shown to your circle)
    }
    drawSelf(dt);   // (My body: in VR, in a room or not)
    bodiesEnd();
    if (TP.s) tpm('overlay: room, people, bodies');
    drawTrackers();   // (the PC's trackers as small pucks, Trackers: shown on the Debug tab)
    drawMarks();
    camDraw();   // (camera mode: where the phone's aim meets the floor, while it lines up)
    if (TP.s) tpm('overlay: trackers, marks, camera');
    // the menu floats in front of you (FLOAT, floatMenu; carried by the grip, MG). It is drawn first, so it is placed by
    // its height this frame. Without a relay too: a room on this headset places the stories
    const t = performance.now();
    OV.panelG.visible = PNL.open && (HD.ok || FLOAT.placed);
    const inUse = OV.panelG.visible && (POKE.near || HOV.some(atMenu) || !!MG.src);
    if (OV.panelG.visible) {
      OV.panel.hover = POKE.hov;
      for (const h of HOV) if (h.target.kind === 'panel') { const r = OV.panel.at(h.x, h.y); if (r) OV.panel.hover = r.id; }
      drawPanel();
      stripStep(t);   // (the Debug tab's read-outs, line by line as they change: v136)
      if (!C.code && t - C.roomsAt > 4000) listRooms();
      // in use while a ray or a fingertip is at it, it is carried, or while calibrating (the tip goes to the tape marks);
      // unused for IDLE.ms, it closes by itself, but not while it asks its once-per-room question, nor when it opened by
      // itself (the question, a room with no stations) until it has been used: neither opens again by itself
      if (inUse) PNL.self = false;
      if (inUse || tipMode() || askHere() || PNL.self || PNL.kp) PNL.used = t;   // (nor while its keypad waits for a word)
      else if (t - PNL.used > IDLE.ms) menuOpen(false, 'idle');
    } else if (OV.panel.regions.length) { OV.panel.regions = []; OV.panel.sig = ''; }   // (closed: nothing on it to press)
    if (OV.panelG.visible) { if (MG.src) carryMenu(); else floatMenu(dt, inUse); }
    if (TP.s) tpm('overlay: menu');
    mirrorStep();
    if (TP.s) tpm('overlay: mirrorStep');
    drawNote(HD.ok ? HD.p : null, HD.q);
    drawWelcome();
    drawSubs(dt);
    if (TP.s) tpm('overlay: note, welcome, subtitles');
    // the question whether to go into a circle (its hover: the ray's, else the fingertip's), and the frame rate
    OV.ask.hover = ASK.poke.hov; OV.eye.hover = EYEQ.poke.hov; OV.perf.hover = PERF.poke.hov;
    for (const h of HOV) if (h.target.kind === 'ask' || h.target.kind === 'eye' || h.target.kind === 'perf') { const S = OV[h.target.kind], r = S.at(h.x, h.y); if (r) S.hover = r.id; }
    drawAsk();
    drawEye();
    drawFps();
    drawRec();
    drawPerf();
    drawBench();
    if (TP.s) tpm('overlay: ask, eye, fps, rec, perf, bench');
    // what the controllers can point at
    OV.hit.length = 0;
    if (OV.perf.mesh.visible) OV.hit.push(OV.perf.mesh);   // (the performance run's card: perfrun.js)
    if (OV.ask.mesh.visible) OV.hit.push(OV.ask.mesh);
    if (OV.eye.mesh.visible) OV.hit.push(OV.eye.mesh);
    if (OV.wel.mesh.visible) OV.hit.push(OV.wel.mesh);   // (Getting around: pressed, it closes)
    if (OV.panelG.visible) OV.hit.push(OV.panel.mesh);
    if (OV.mirror.main.visible) OV.hit.push(OV.mirror.main);   // (the Story tab's: the story's panels)
    if (OV.mirror.foot.visible) OV.hit.push(OV.mirror.foot);
    if (OV.room.visible) {
      for (const o of OV.cards.values()) if (o.mesh.visible) { OV.hit.push(o.mesh); if (o.back.visible) OV.hit.push(o.back); }
      for (const o of OV.rings.values()) {
        if (o.ring.visible && o.ring.userData.shell && !o.noRing) OV.hit.push(o.ring);
        if (o.icon.g.visible && o.icon.k > 0.5 && !o.hid) OV.hit.push(o.ball);
      }
    }
    if (TP.s) tpm('overlay: hit list');
    shownMatrices(OV.root, true);
    if (TP.s) tpm('overlay: updateMatrixWorld');
  }
  // the overlay's world matrices (v252): as three.js's updateMatrixWorld(force) does them, but not into what is hidden (in no
  // room with the menu closed nearly all of it: about 40 objects walked each frame for nothing). What is hidden is never
  // pointed at (OV.hit lists only what is shown) and is shown again only here in the tick, which walks it then; the
  // renderer's own walk of the scene still places all of it before each draw. A node with a walk of its own keeps it
  const _UMW = THREE.Object3D.prototype.updateMatrixWorld;
  function shownMatrices(o, force) {
    if (!o.visible) return;
    if (o.updateMatrixWorld !== _UMW) { o.updateMatrixWorld(force); return; }
    if (o.matrixAutoUpdate) o.updateMatrix();
    if (o.matrixWorldNeedsUpdate || force) {
      if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
      o.matrixWorldNeedsUpdate = false; force = true;
    }
    const ch = o.children;
    for (let i = 0; i < ch.length; i++) shownMatrices(ch[i], force);
  }
  // the menu floats in front of you (the owner, 31 October 2026: "just make it float in front of the headset"; 1 November:
  // "further away from the face by default"): put there as it opens (its middle FLOAT.pos.d ahead of your eyes along the
  // floor, FLOAT.pos.h above them; it hangs from its top edge, so the tabs stay put while the tab below them changes
  // height; turned to you about its middle), it stays put while you use it, so the ray lands where it aims, and glides
  // back in front (FLOAT.ease) once your head has turned more than FLOAT.turn from it, walked off, come too near or moved
  // up or down a lot; never while a ray or a fingertip is at it, nor after you have put it somewhere by hand (pinned)
  function floatMenu(dt, inUse) {
    const G = OV.panelG, F = FLOAT;
    G.scale.setScalar(F.scale);
    if (!HD.ok) return;
    _v.set(0, 0, -1).applyQuaternion(HD.q);
    const hy = Math.atan2(-_v.x, -_v.z), h = menuH();
    const want = () => {
      F.at.set(-Math.sin(hy), 0, -Math.cos(hy)).multiplyScalar(F.pos.d).add(HD.p);
      F.at.y += F.pos.h + h / 2;   // (its top edge, from which it hangs)
      return F.at;
    };
    if (!F.placed) {
      G.position.copy(want()); menuFace(); F.placed = true; F.glide = false; F.y = HD.p.y; return;
    }
    if (!F.glide && !inUse && !F.pinned) {
      const dx = G.position.x - HD.p.x, dz = G.position.z - HD.p.z, dist = Math.hypot(dx, dz);
      let da = Math.atan2(-dx, -dz) - hy; da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) > F.turn || dist > F.far || dist < F.near || Math.abs(HD.p.y - F.y) > F.rise) F.glide = true;
    }
    if (F.glide) {
      const W = want(), k = 1 - Math.exp(-dt * F.ease);
      G.position.lerp(W, k); menuFace(); F.y = HD.p.y;
      if (G.position.distanceTo(W) < 0.01) F.glide = false;
    }
  }
  const menuH = () => OV.panel.mw * OV.panel.vis / OV.panel.w * FLOAT.scale;   // (the menu's height now, m)
  // turned to your eyes about its middle (upright: its top edge level)
  function menuFace() {
    const G = OV.panelG;
    if (!HD.ok) return;
    _v2.copy(G.position); _v2.y -= menuH() / 2;
    G.quaternion.setFromRotationMatrix(_m.lookAt(HD.p, _v2, _Y));
  }
  // the grip on the menu (on its canvas or the Story tab's panels) picks it up (MG): it stays where it was on the
  // controller's ray, as far along it as where it was taken, turned to you, and stays where you let go, for the rest of
  // the time it is open (pinned); the distance and height you left it at are where it opens next time (xrMenuAt). From
  // grabStation, before a station is looked for; true if it took the grip
  function grabMenu(e) {
    const s = R.session;
    if (!s || !PNL.open || !OV.panelG.visible || MG.src || !e || !e.inputSource) return false;
    let i = -1;
    try { i = [...s.inputSources].indexOf(e.inputSource); } catch (err) { /* gone */ }
    const h = i >= 0 ? hovOf(i) : null, r = i >= 0 ? C.rays.get(i) : null;
    if (!h || !h.p || !r || !(h.target.kind === 'panel' || h.target.kind === 'storypanel' || h.target.kind === 'mirror')) return false;   // (mirror: the Story tab's copies in presenter mode)
    MG.src = e.inputSource; MG.i = i; MG.at = performance.now();
    MG.dist = h.p.distanceTo(r.o);
    MG.off.copy(OV.panelG.position).sub(h.p);
    FLOAT.glide = false; FLOAT.pinned = true;
    log('menu grab', {});
    pulse(e.inputSource, 0.4, 25);
    sfx('grab', h.p);
    return true;
  }
  function carryMenu() {
    const r = C.rays.get(MG.i);
    let gone = !r || performance.now() - r.at > 500;
    try { gone = gone || ![...R.session.inputSources].includes(MG.src); } catch (e) { gone = true; }
    if (gone) { menuPut(); return; }
    OV.panelG.scale.setScalar(FLOAT.scale);
    OV.panelG.position.copy(r.d).multiplyScalar(MG.dist).add(r.o).add(MG.off);
    menuFace();
    PNL.used = performance.now();
  }
  function menuPut() {
    if (!MG.src) return;
    const G = OV.panelG;
    if (HD.ok) {   // (where it opens next time: its middle's distance along the floor and height from your eyes)
      const d = Math.hypot(G.position.x - HD.p.x, G.position.z - HD.p.z), hh = G.position.y - menuH() / 2 - HD.p.y;
      FLOAT.pos = { d: Math.min(2, Math.max(0.3, d)), h: Math.min(0.6, Math.max(-0.8, hh)) };
      put('xrMenuAt', JSON.stringify({ d: +FLOAT.pos.d.toFixed(3), h: +FLOAT.pos.h.toFixed(3) }));
      FLOAT.y = HD.p.y;
    }
    log('menu put', { d: +FLOAT.pos.d.toFixed(2), h: +FLOAT.pos.h.toFixed(2) });
    pulse(MG.src, 0.25, 15);
    sfx('drop', G.position);
    MG.src = null; MG.i = -1;
  }
  const refSpace = () => { try { return HOST.renderer && HOST.renderer.xr.getReferenceSpace(); } catch (e) { return null; } };

