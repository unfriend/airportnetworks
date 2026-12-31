// The ladder of sizes: the whole way on one line, from the Earth to where this way ends. The place one is at, the one before and the next stand there by name, large enough to read; the others are dots that say their name when
// pointed at; a press goes there. One drawing for the page (a canvas at the right) and the headset (a panel to the right of you, SHORT), all of it left of the line, so that it is
// narrow enough for both eyes; the bead, which moves every frame, is a thing of its own, so the drawing is made anew only when the way or the place changes (never on the way there: on a ride the place is where it goes).
// How large things are says a scale, on a page in the picture itself (sets/page.js, whose the page's style is too), in a headset at the ladder's head: a bar as long to the eye as so many centimetres are where one looks. Also here: the line that says what one waits for (say, share), and the same on the button one has pressed (ready: 'Getting ready', its share as a line along its lower edge): in a headset a small picture laid over that
// button, drawn at most twice a second, so that no panel is drawn while the place is made. A file of helpers, not a set.
//   LADDER.step(o)    each frame: { stops, now, end (the lw where this way ends), lw, on (0 to 1), say, share, ready } (engine/e4_explore.js)
//   LADDER.xr()       in xrSetup's train: its two panels on the rig
const LADDER = (() => {
  const W = 352, H = 1040, SHORT = 800, CROP = 118, X0 = 322, TOP = 7.25, LOW = -8.6, at = (w, h) => 172 + (TOP - w) / (TOP - LOW) * (h - 206), yOf = w => at(w, H);   // (w: log10 of the picture's size, metres: lw + .30)
  let o = null, page = null, xr = null, sayEl = null, sig = '';
  const DEC = [[6, '1,000 km'], [3, '1 km'], [0, '1 m'], [-3, '1 mm'], [-6, '1 µm'], [-9, '1 nm']];
  // a length as one says it: two figures at most
  const long = m => { const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']].find(x => m >= x[0] * .995) || [1e-9, 'nm'], v = m / u[0], r = v >= 10 ? Math.round(+v.toPrecision(2)) : Math.round(v * 10) / 10; return num(r) === String(r) || r >= 1000 ? num(r) + ' ' + u[1] : r + ' ' + u[1]; };
  function draw(ctx, P) {
    if (!o) return; const H = P.h, yOf = w => at(w, H), L = o.stops, yE = yOf(o.end + .3), GREY = a => 'rgba(168,184,206,' + a + ')', name = (s, y, px, on) => { const t = (s.short || s.name)(); setFont(ctx, vfont(fits(ctx, t, X0 - 50, px, 26, on ? 700 : 400), on ? 700 : 400)); const w = textW(ctx, t); ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(3,8,16,0.8)'; ctx.strokeText(t, X0 - 34, y + 1); ctx.fillText(t, X0 - 34, y + 1); return w; };
    ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = GREY(.8); ctx.beginPath(); ctx.moveTo(X0, yOf(TOP - .1)); ctx.lineTo(X0, yE); ctx.stroke();
    if (yE < yOf(LOW) - 20) { ctx.strokeStyle = GREY(.3); ctx.lineWidth = 4; ctx.setLineDash([3, 13]); ctx.beginPath(); ctx.moveTo(X0, yE + 14); ctx.lineTo(X0, yOf(LOW)); ctx.stroke(); ctx.setLineDash([]); }
    // every place a dot, and by name the last, this and the next one, each as near its size as the others let it
    const by = i => i >= 0 && i < L.length, N = [o.now - 1, o.now, o.now + 1].filter(by), hov = P.hover && P.hover.startsWith('stop:') ? +P.hover.slice(5) : -1, gap = 62, y = N.map(i => yOf(L[i].lw + .3));
    for (let k = 0; k < 40; k++) for (let j = 1; j < N.length; j++) { const d = gap - (y[j] - y[j - 1]); if (d > 0) { y[j] += d / 2; y[j - 1] -= d / 2; } } { const lo = Math.max(0, 176 - y[0]), hi = Math.max(0, y[y.length - 1] - (H - 34)); for (let j = 0; j < y.length; j++) y[j] += lo - hi; }
    // (the marks of the scale, where no name stands)
    ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; setFont(ctx, vfont(29)); for (const [d, t] of DEC) if (d > LOW && yOf(d) <= yE + 4) { const v = yOf(d); ctx.strokeStyle = GREY(.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X0 - 14, v); ctx.lineTo(X0, v); ctx.stroke(); if (y.some(q => Math.abs(q - v) < 46)) continue; ctx.fillStyle = '#c9d4e3'; ctx.fillText(t, X0 - 30, v + 1); }
    L.forEach((s, i) => { const t = yOf(s.lw + .3), on = i === o.now; ctx.fillStyle = on ? VC.cyan : i === hov ? '#ffffff' : '#c9d4e3'; ctx.beginPath(); ctx.arc(X0, t, on ? 10 : 8, 0, 7); ctx.fill(); });
    ctx.textAlign = 'right'; N.forEach((i, j) => { const s = L[i], t = yOf(s.lw + .3), on = i === o.now, id = 'stop:' + i; ctx.strokeStyle = on ? VC.cyan : GREY(.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X0 - 8, t); ctx.lineTo(X0 - 26, y[j]); ctx.stroke(); ctx.fillStyle = on ? VC.cyan : i === hov ? '#ffffff' : VC.ink; const w = name(s, y[j], on ? 42 : 36, on); P.regions.push({ id, x: X0 - 50 - w, y: y[j] - 30, w: w + 70, h: 60, fn: () => goTo(s) }); });
    // (the dots after the names: where the two lie over each other the name is meant)
    L.forEach((s, i) => { if (N.includes(i)) return; const t = yOf(s.lw + .3); P.regions.push({ id: 'stop:' + i, x: X0 - 70, y: t - 17, w: 110, h: 34, fn: () => goTo(s) }); if (i === hov) { setFont(ctx, vfont(36, 700)); const w = Math.min(X0 - 50, textW(ctx, (s.short || s.name)())); rr(ctx, X0 - 52 - w, t - 30, w + 34, 60, 10); ctx.fillStyle = 'rgba(8,18,32,0.96)'; ctx.fill(); ctx.fillStyle = '#ffffff'; name(s, t, 36, true); } });
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }
  const goTo = s => { BODY.sheet = ''; BODY.knows = true; stopGo(s); };
  let told = null, line = ''; const signed = () => { if (!o) return ''; if (told !== o.stops) { told = o.stops; line = o.stops.map(s => s.name() + s.lw.toFixed(2)).join('|'); } return o.end.toFixed(2) + '|' + o.now + '|' + line; };
  function onPage() {
    const el = document.createElement('div'); el.id = 'ladder'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<style>#ladder{position:fixed;right:10px;border-radius:14px;background:rgba(5,10,18,.46);backdrop-filter:blur(7px);top:50%;height:min(50vh,410px);aspect-ratio:' + W + '/' + (H - CROP) + ';transform:translateY(-52%);z-index:4;overflow:hidden;opacity:0;transition:opacity .3s;pointer-events:none}#ladder.on{pointer-events:auto}#ladder canvas{position:absolute;left:0;top:' + (-100 * CROP / (H - CROP)) + '%;width:100%;height:' + (100 * H / (H - CROP)) + '%;display:block}#ladder i{position:absolute;left:' + (100 * X0 / W) + '%;top:' + (-100 * CROP / (H - CROP)) + '%;width:13px;height:13px;margin:-6.5px;border-radius:50%;background:#46d9ff;box-shadow:0 0 0 3px rgba(3,8,16,.55),0 0 14px rgba(70,217,255,.7)}@media (max-width:820px),(max-height:480px){#ladder{display:none}}</style><canvas width="' + W + '" height="' + H + '"></canvas><i></i>';
    const cv = el.querySelector('canvas'), P = { w: W, h: H, regions: [], hover: null, ctx: null, el, bead: el.querySelector('i') }, at = ev => { const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H; return P.regions.find(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); };
    cv.addEventListener('pointermove', ev => { const q = at(ev), h = q ? q.id : null; if (h !== P.hover) { P.hover = h; cv.style.cursor = q ? 'pointer' : 'default'; paint(P); } }); cv.addEventListener('pointerleave', () => { if (P.hover) { P.hover = null; paint(P); } }); cv.addEventListener('click', ev => { const q = at(ev); if (q) q.fn(); });
    P.cv = cv; GL.canvas.parentNode.appendChild(el); sayEl = document.createElement('div'); sayEl.id = 'insidesay'; sayEl.setAttribute('role', 'status'); sayEl.innerHTML = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="rgba(149,166,189,.35)" stroke-width="3"/><circle cx="10" cy="10" r="8" fill="none" stroke="#46d9ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 60" transform="rotate(-90 10 10)"/></svg><span></span>'; GL.canvas.parentNode.appendChild(sayEl); return P;
  }
  function paint(P) { if (!P.ctx) { P.ctx = P.cv.getContext('2d'); fontTag(P.ctx); } P.ctx.clearRect(0, 0, W, H); P.regions.length = 0; draw(P.ctx, P); }
  let shown = 0, saying = '', shareIs = -1, readyIs = 0;
  // (on a page: the button itself)
  function readyPage(s) {
    const b = document.querySelector('#explore [data-act="skip"]'); if (!b) return; if (!s) { if (b.dataset.ready) { delete b.dataset.ready; b.textContent = T('x.skip'); b.style.backgroundImage = ''; } return; }
    if (!b.dataset.ready) { b.dataset.ready = 1; b.textContent = T('x.ready'); b.style.backgroundImage = 'linear-gradient(#46d9ff,#46d9ff)'; b.style.backgroundRepeat = 'no-repeat'; b.style.backgroundPosition = '0 100%'; } b.style.backgroundSize = Math.round(100 * s) + '% 4px';
  }
  const API = {
    draw, sig: signed, long, W, H, gone() { if (page) { page.el.remove(); sayEl.remove(); page = null; } },
    step(n) {
      o = n; const inXR = XR.on, w = clamp(o.lw + .3, LOW, TOP), y = yOf(w); if (!page) page = onPage(); const s = inXR ? '' : signed(); if (s && s !== sig) { sig = s; paint(page); }
      const a = Math.round((inXR ? 0 : o.on) * 20) / 20; if (a !== shown) { shown = a; page.el.style.opacity = a; page.el.classList.toggle('on', a > .5); }
      if (!inXR) { const k = page.cv.clientHeight / H; page.bead.style.transform = `translateY(${(y * k).toFixed(1)}px)`; }
      if (inXR && !xr && XR.panelGroup) API.xr(); if (xr) xr.step(at(w, SHORT), inXR && XR.main && XR.main.mesh.visible ? o.on : 0);
      const say = o.say || ''; if (say !== saying) { saying = say; if (say) sayEl.querySelector('span').textContent = say; sayEl.style.opacity = say && !inXR ? 1 : 0; } if (say && Math.abs(o.share - shareIs) > .01) { shareIs = o.share; sayEl.querySelectorAll('circle')[1].setAttribute('stroke-dasharray', (50.3 * o.share).toFixed(1) + ' 60'); }
      if (xr) { xr.say(say, o.share); xr.ready(inXR ? o.ready || 0 : 0); if (inXR) xr.lit(); } if (!inXR && (o.ready || readyIs)) readyPage(o.ready || 0); readyIs = inXR ? 0 : o.ready || 0;
    },
    // in a headset: the ladder low at your right as the panel is at your left, 29 degrees to the right (its far edge at 37: an eye sees some 40 to the other eye's side) and from 15 under your eyes down, square to them; the waiting line under what one looks at
    xr() {
      panelsOver();
      const H = SHORT, mw = .229, FAR = 1.07, side = 29 * D2R, low = 29 * D2R, P = makePanel(W, H, mw, draw, () => signed()), g = new THREE.Group(); g.position.set(Math.sin(side) * Math.cos(low), -Math.sin(low), -Math.cos(side) * Math.cos(low)).multiplyScalar(FAR); g.rotation.set(-low, -side, 0, 'YXZ'); P.mesh.material.depthTest = false; g.add(P.mesh); GL.rig.add(g); XR.panels.push(P); XR.panelMeshes.push(P.mesh);
      const flat = (w, h, mw, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv), m = new THREE.Mesh(new THREE.PlaneGeometry(mw, mw * h / w), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 52; let c = null; return { m, draw(...a) { if (!c) { c = cv.getContext('2d'); fontTag(c); } c.clearRect(0, 0, w, h); fn(c, ...a); tex.needsUpdate = true; } }; };
      const k = mw / W, wide = flat(368, 64, 368 * k, (c, t) => { setFont(c, vfont(46, 700)); { const w = textW(c, t); if (w > 298) setFont(c, vfont(Math.floor(46 * 298 / w), 700)); } c.fillStyle = VC.ink; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(t, 150, 34); c.fillRect(302, 0, 10, 64); c.beginPath(); c.arc(340, 32, 20, 0, 7); c.fillStyle = 'rgba(3,8,16,0.7)'; c.fill(); c.beginPath(); c.arc(340, 32, 14, 0, 7); c.fillStyle = '#46d9ff'; c.fill(); });
      // (one drawing: how long the scale's bar is, over it, the bar with its two ends, white pixels of the same picture, and the bead, a piece of it too, that goes up and down the line)
      const gw = new THREE.BufferGeometry(), at = new Float32Array(60), quad = (i, cx, cy, w, h) => { const a = 12 * i, l = cx - w / 2, r = cx + w / 2, t = cy + h / 2, b = cy - h / 2; at[a] = at[a + 6] = l; at[a + 3] = at[a + 9] = r; at[a + 1] = at[a + 4] = t; at[a + 7] = at[a + 10] = b; }, uv = (x0, y0, x1, y1) => [x0 / 368, y0 / 64, x1 / 368, y0 / 64, x0 / 368, y1 / 64, x1 / 368, y1 / 64], ink = uv(305, 40, 309, 24); gw.setAttribute('position', new THREE.BufferAttribute(at, 3).setUsage(THREE.DynamicDrawUsage)); gw.setAttribute('uv', new THREE.Float32BufferAttribute([...uv(0, 64, 300, 0), ...uv(313, 60, 368, 4), ...ink, ...ink, ...ink], 2)); gw.setIndex([0, 1, 2, 3, 4].flatMap(i => [0, 2, 1, 1, 2, 3].map(v => 4 * i + v)));
      const Y = p => (H / 2 - p) * k; quad(0, 0, Y(62), 300 * k, 64 * k); wide.m.geometry.dispose(); wide.m.geometry = gw; wide.m.frustumCulled = false; wide.m.position.z = .002; g.add(wide.m); let beadAt = 1e9;
      const over = flat(608, 132, 1, (c, t, s) => { rr(c, 2, 2, 604, 128, 18); c.fillStyle = '#12324a'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(70,217,255,0.22)'; c.fillRect(0, 118, 608, 14); c.fillStyle = VC.cyan; c.fillRect(0, 118, 608 * s, 14); c.restore(); rr(c, 2, 2, 604, 128, 18); c.lineWidth = 3; c.strokeStyle = VC.cyan; c.stroke(); setFont(c, vfont(46, 700)); c.fillStyle = VC.ink; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(t, 304, 62); }); over.m.visible = false; over.m.renderOrder = 53; let overAt = 0, overIs = -1;
      const line = flat(640, 72, .42, (c, t, s) => { setFont(c, vfont(26)); const w = Math.min(560, textW(c, t)), x = (640 - w - 60) / 2; rr(c, x, 6, w + 76, 60, 30); c.fillStyle = 'rgba(6,12,22,0.86)'; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(149,166,189,0.35)'; c.beginPath(); c.arc(x + 32, 36, 14, 0, 7); c.stroke(); c.strokeStyle = VC.cyan; c.beginPath(); c.arc(x + 32, 36, 14, -1.571, -1.571 + 6.283 * s); c.stroke(); c.fillStyle = VC.ink; c.textBaseline = 'middle'; c.fillText(fitText(c, t, 560), x + 58, 38); }); GL.rig.add(line.m); line.m.position.set(0, -.52, -1.05); line.m.rotation.x = -.42; line.m.visible = false; line.m.renderOrder = 60;
      // (the button a hand points at, on the panel and on its foot: a light rim over it)
      const rims = [XR.main, XR.foot].map(P => { const q = flat(512, 160, 1, (c, w, h) => { c.save(); c.scale(512 / w, 160 / h); rr(c, 3, 3, w - 6, h - 6, Math.min(16, h / 4)); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e4f8ff'; c.stroke(); c.restore(); }); q.m.visible = false; q.m.renderOrder = 52; P.mesh.add(q.m); return { P, q, id: null, nd: -1, w: 0, h: 0 }; });
      const lit = () => { for (const R of rims) {
        const P = R.P, id = P.lit; if (id === R.id && P.nd === R.nd) continue; R.id = id; R.nd = P.nd; const r = id ? P.regions.find(q => q.id === id) : null; if (!r) { R.q.m.visible = false; continue; }
        const k1 = P.mesh.geometry.parameters.width / P.w; if (r.w !== R.w || r.h !== R.h) { R.w = r.w; R.h = r.h; R.q.draw(r.w, r.h); } R.q.m.position.set((r.x + r.w / 2 - P.w / 2) * k1, (P.h / 2 - r.y - r.h / 2) * k1, .001); R.q.m.scale.set(r.w * k1, r.h * k1 / (160 / 512), 1); R.q.m.visible = true;
      } };
      let len = 1, wasAt = 0, barIs = -1; const T0 = new Set([g]);
      xr = { lit, ready(s) {
          const M = XR.main, q = s && M && M.mesh.visible && !BODY.sheet && M.regions ? M.regions.find(r => r.id === 'skip') : null; if (!q) { over.m.visible = false; overIs = -1; return; }
          const n = performance.now(), p = Math.round(s * 40), mw = M.mesh.geometry.parameters.width / M.w; if (over.m.parent !== M.mesh) M.mesh.add(over.m); over.m.position.set((q.x + q.w / 2 - M.w / 2) * mw, (M.h / 2 - q.y - q.h / 2) * mw, .002); over.m.scale.set(q.w * mw, q.h * mw / (132 / 608), 1);
          if (p !== overIs && (overIs < 0 || n - overAt > 500)) { overIs = p; overAt = n; over.draw(T('x.ready'), s); } over.m.visible = true;
        },
        // (the scale: the longest of 1, 2, 5, 10 ... that fits over the ladder; as long to the eye as it is in the middle of what one looks at, however the hands have made that larger or moved it)
        step(y, on) {
          const v = on > .5; P.want = P.mesh.visible = wide.m.visible = v; if (!v) return; const n = performance.now(), g0 = XR.globeBase, g1 = XR.globeOff, unit = XR.R / (XR.far || 1) / Math.max(.2, Math.hypot(g0.x + g1.x, g0.y + g1.y, g0.z + g1.z)) * 1.03 * FAR / k, m = Math.pow(10, o.lw) / unit;      // (unit: pixels of the ladder for one of the view's; m: metres for one of them)
          if (n - wasAt > 120) { const top = 300 * m, e = Math.pow(10, Math.floor(Math.log10(top) + 1e-9)); let l = e; if (2 * e <= top) l = 2 * e; if (5 * e <= top) l = 5 * e; if (Math.abs(l / len - 1) > 1e-6) { len = l; wasAt = n; wide.draw(long(l)); } }
          const w = Math.min(320, len / m) * k, by = Y(y); if (Math.abs(by - beadAt) > 1e-5 || Math.abs(w - barIs) > 1e-5) { beadAt = by; barIs = w; quad(1, (X0 - W / 2) * k, by, 56 * k, 56 * k); quad(2, 0, Y(112), w, 5 * k); quad(3, -w / 2, Y(106), 5 * k, 17 * k); quad(4, w / 2, Y(106), 5 * k, 17 * k); gw.attributes.position.needsUpdate = true; }
        }, say(t, s) { const v = !!t && XR.on; line.m.visible = v; if (!v) { this.told = ''; return; } const n = t + Math.round(s * 24); if (n !== this.told) { this.told = n; line.draw(t, s); } }, told: '', all: T0 };
    },
  };
  return API;
})();
