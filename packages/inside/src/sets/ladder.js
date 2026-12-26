// The ladder of sizes: the whole way on one line, from the Earth to where this way ends, its places by name, what lies below the end grey; a press on a place goes there. One drawing for the page (a canvas at the
// right) and the headset (a panel to the right of you); the bead, which moves every frame, and the size beside it are things of their own, so the drawing is made anew only when the way or the place changes.
// Also here: the line that says what one waits for (LADDER.say). A file of helpers, not a set.
//   LADDER.step(o)    each frame: { stops, now, end (the lw where this way ends), lw, on (0 to 1), say, share } (engine/e4_explore.js)
//   LADDER.xr()       in xrSetup's train: its two panels on the rig
const LADDER = (() => {
  const W = 330, H = 1040, X0 = 208, TOP = 7.25, LOW = -8.6, yOf = w => 34 + (TOP - w) / (TOP - LOW) * (H - 68);   // (w: log10 of the picture's size, metres: lw + .30)
  let o = null, page = null, xr = null, sayEl = null, sig = '', size = '';
  const DEC = [[6, '1,000 km'], [3, '1 km'], [0, '1 m'], [-3, '1 mm'], [-6, '1 µm'], [-9, '1 nm']];
  // a length as one says it: two figures at most
  const long = m => { const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']].find(x => m >= x[0] * .995) || [1e-9, 'nm'], v = m / u[0], r = v >= 10 ? Math.round(+v.toPrecision(2)) : Math.round(v * 10) / 10; return num(r) === String(r) || r >= 1000 ? num(r) + ' ' + u[1] : r + ' ' + u[1]; };
  function draw(ctx, P) {
    if (!o) return; const L = o.stops, ends = o.end + .3, yE = yOf(ends), S = VC.line;
    ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(149,166,189,0.75)'; ctx.beginPath(); ctx.moveTo(X0, yOf(TOP - .1)); ctx.lineTo(X0, yE); ctx.stroke();
    ctx.strokeStyle = 'rgba(149,166,189,0.22)'; ctx.setLineDash([2, 9]); ctx.beginPath(); ctx.moveTo(X0, yE + 8); ctx.lineTo(X0, yOf(LOW)); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 2; for (let d = 7; d >= -8; d--) { const y = yOf(d); ctx.strokeStyle = y <= yE ? 'rgba(149,166,189,0.7)' : 'rgba(149,166,189,0.22)'; ctx.beginPath(); ctx.moveTo(X0, y); ctx.lineTo(X0 + (d % 3 ? 7 : 13), y); ctx.stroke(); }
    setFont(ctx, vfont(17)); ctx.textBaseline = 'middle'; for (const [d, t] of DEC) if (d > LOW) { ctx.fillStyle = yOf(d) <= yE ? VC.muted : 'rgba(149,166,189,0.35)'; ctx.fillText(t, X0 + 20, yOf(d) + 1); }
    // the places, each as near its size as its neighbours let it
    const gap = 40, y = L.map(s => yOf(s.lw + .3)); for (let k = 0; k < 40; k++) for (let i = 1; i < y.length; i++) { const d = gap - (y[i] - y[i - 1]); if (d > 0) { y[i] += d / 2; y[i - 1] -= d / 2; } } const lo = 24 - Math.min(24, ...y), hi = Math.max(H - 24, ...y) - (H - 24); for (let i = 0; i < y.length; i++) y[i] += lo - hi;
    ctx.textAlign = 'right'; L.forEach((s, i) => { const on = i === o.now, t = yOf(s.lw + .3), id = 'stop:' + i, hov = P.hover === id; ctx.strokeStyle = on ? VC.cyan : 'rgba(149,166,189,0.6)'; ctx.lineWidth = on ? 3 : 2; ctx.beginPath(); ctx.moveTo(X0, t); ctx.lineTo(X0 - 8, t); ctx.lineTo(X0 - 18, y[i]); ctx.stroke();
      setFont(ctx, vfont(23, on ? 700 : 400)); const w = fitText(ctx, s.name(), X0 - 40), wide = textW(ctx, w); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(3,8,16,0.72)'; ctx.lineJoin = 'round'; ctx.strokeText(w, X0 - 26, y[i] + 1); ctx.fillStyle = on ? VC.cyan : hov ? '#ffffff' : VC.ink; ctx.fillText(w, X0 - 26, y[i] + 1);
      P.regions.push({ id, x: X0 - 40 - wide, y: y[i] - 20, w: wide + 60, h: 40, fn: () => stopGo(s) }); });
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }
  const signed = () => (o ? o.end.toFixed(2) + '|' + o.now + '|' + o.stops.map(s => s.name() + s.lw.toFixed(2)).join('|') : '');
  function onPage() {
    const el = document.createElement('div'); el.id = 'ladder'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<style>body.exploring #explore .tabs{display:none}#explore .pane .grp{display:flex;align-items:center;gap:12px;margin:0 0 14px}#explore .pane .grp>span{color:var(--muted);font-size:14px;min-width:84px}#ladder{position:fixed;right:10px;border-radius:14px;background:rgba(5,10,18,.46);backdrop-filter:blur(7px);top:50%;height:min(58vh,500px);aspect-ratio:' + W + '/' + H + ';transform:translateY(-52%);z-index:4;opacity:0;transition:opacity .3s;pointer-events:none}#ladder.on{pointer-events:auto}#ladder canvas{width:100%;height:100%;display:block}#ladder i{position:absolute;left:' + (100 * X0 / W) + '%;top:0;width:13px;height:13px;margin:-6.5px;border-radius:50%;background:#46d9ff;box-shadow:0 0 0 3px rgba(3,8,16,.55),0 0 14px rgba(70,217,255,.7)}#ladder b{position:absolute;left:calc(' + (100 * X0 / W) + '% + 13px);top:0;transform:translateY(-50%);font:600 12px B612,system-ui,sans-serif;color:#eaf6ff;background:rgba(3,8,16,.8);border-radius:5px;padding:2px 6px;white-space:nowrap}#insidesay{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:5;font:14px B612,system-ui,sans-serif;color:#eaf6ff;background:rgba(6,12,22,.82);border-radius:18px;padding:8px 16px 8px 12px;display:flex;gap:10px;align-items:center;opacity:0;transition:opacity .25s;pointer-events:none}#insidesay svg{width:18px;height:18px}@media (max-width:760px),(max-height:460px){#ladder{display:none}}body:not(.exploring) #ladder,body:not(.exploring) #insidesay{display:none}</style><canvas width="' + W + '" height="' + H + '"></canvas><i></i><b></b>';
    const cv = el.querySelector('canvas'), P = { w: W, h: H, regions: [], hover: null, ctx: null, el, bead: el.querySelector('i'), tag: el.querySelector('b') }, at = ev => { const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H; return P.regions.find(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); };
    cv.addEventListener('pointermove', ev => { const q = at(ev), h = q ? q.id : null; if (h !== P.hover) { P.hover = h; cv.style.cursor = q ? 'pointer' : 'default'; paint(P); } }); cv.addEventListener('pointerleave', () => { if (P.hover) { P.hover = null; paint(P); } }); cv.addEventListener('click', ev => { const q = at(ev); if (q) q.fn(); });
    P.cv = cv; GL.canvas.parentNode.appendChild(el); sayEl = document.createElement('div'); sayEl.id = 'insidesay'; sayEl.setAttribute('role', 'status'); sayEl.innerHTML = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="rgba(149,166,189,.35)" stroke-width="3"/><circle cx="10" cy="10" r="8" fill="none" stroke="#46d9ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 60" transform="rotate(-90 10 10)"/></svg><span></span>'; GL.canvas.parentNode.appendChild(sayEl); return P;
  }
  function paint(P) { if (!P.ctx) { P.ctx = P.cv.getContext('2d'); fontTag(P.ctx); } P.ctx.clearRect(0, 0, W, H); P.regions.length = 0; draw(P.ctx, P); }
  let shown = 0, saying = '', shareIs = -1;
  const API = {
    draw, sig: signed, long, W, H, gone() { if (page) { page.el.remove(); sayEl.remove(); page = null; } },
    step(n) {
      o = n; const inXR = XR.on, y = yOf(clamp(o.lw + .3, LOW, TOP)); if (!page) page = onPage(); const s = inXR ? '' : signed(); if (s && s !== sig) { sig = s; paint(page); }
      const a = Math.round((inXR ? 0 : o.on) * 20) / 20; if (a !== shown) { shown = a; page.el.style.opacity = a; page.el.classList.toggle('on', a > .5); }
      const t = long(Math.pow(10, o.lw + .3)); if (!inXR) { const k = page.cv.clientHeight / H; page.bead.style.transform = `translateY(${(y * k).toFixed(1)}px)`; page.tag.style.top = (y * k).toFixed(1) + 'px'; if (t !== size) page.tag.textContent = t; } if (inXR && !xr && XR.panelGroup) API.xr(); if (xr) xr.step(y, t, t !== size, inXR && XR.main && XR.main.mesh.visible ? o.on : 0); size = t;
      const say = o.say || ''; if (say !== saying) { saying = say; if (say) sayEl.querySelector('span').textContent = say; sayEl.style.opacity = say && !inXR ? 1 : 0; } if (say && Math.abs(o.share - shareIs) > .01) { shareIs = o.share; sayEl.querySelectorAll('circle')[1].setAttribute('stroke-dasharray', (50.3 * o.share).toFixed(1) + ' 60'); }
      if (xr) xr.say(say, o.share);
    },
    // in a headset: the ladder 30 degrees to the right of you at the panel's distance, a little under your eyes; the waiting line under what one looks at
    xr() {
      panelsOver();
      const mw = .20, mh = mw * H / W, P = makePanel(W, H, mw, draw, () => signed()), g = new THREE.Group(), px = .53, pz = -.93; g.position.set(px, -.55, pz); g.rotation.y = Math.atan2(-px, -pz); P.mesh.material.depthTest = false; g.add(P.mesh); GL.rig.add(g); XR.panels.push(P); XR.panelMeshes.push(P.mesh);
      const flat = (w, h, mw, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv), m = new THREE.Mesh(new THREE.PlaneGeometry(mw, mw * h / w), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 52; let c = null; return { m, draw(...a) { if (!c) { c = cv.getContext('2d'); fontTag(c); } c.clearRect(0, 0, w, h); fn(c, ...a); tex.needsUpdate = true; } }; };
      const k = mw / W, bead = flat(150, 44, 150 * k, (c, t) => { c.beginPath(); c.arc(14, 22, 9, 0, 7); c.fillStyle = '#46d9ff'; c.fill(); setFont(c, vfont(19, 700)); const w = textW(c, t) + 16; rr(c, 30, 6, w, 32, 6); c.fillStyle = 'rgba(3,8,16,0.85)'; c.fill(); c.fillStyle = VC.ink; c.textBaseline = 'middle'; c.fillText(t, 38, 23); }); g.add(bead.m); bead.m.position.set((X0 - W / 2 + 61) * k, 0, .002);
      const line = flat(640, 72, .42, (c, t, s) => { setFont(c, vfont(26)); const w = Math.min(560, textW(c, t)), x = (640 - w - 60) / 2; rr(c, x, 6, w + 76, 60, 30); c.fillStyle = 'rgba(6,12,22,0.86)'; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(149,166,189,0.35)'; c.beginPath(); c.arc(x + 32, 36, 14, 0, 7); c.stroke(); c.strokeStyle = VC.cyan; c.beginPath(); c.arc(x + 32, 36, 14, -1.571, -1.571 + 6.283 * s); c.stroke(); c.fillStyle = VC.ink; c.textBaseline = 'middle'; c.fillText(fitText(c, t, 560), x + 58, 38); }); GL.rig.add(line.m); line.m.position.set(0, -.52, -1.05); line.m.rotation.x = -.42; line.m.visible = false; line.m.renderOrder = 60;
      let was = ''; const T0 = new Set([g]);
      xr = { step(y, t, fresh, on) { const v = on > .5; P.want = P.mesh.visible = bead.m.visible = v; if (!v) return; if (fresh || !was) { was = t; bead.draw(t); } bead.m.position.y = (H / 2 - y) * k; }, say(t, s) { const v = !!t && XR.on; line.m.visible = v; if (!v) { this.told = ''; return; } const n = t + Math.round(s * 24); if (n !== this.told) { this.told = n; line.draw(t, s); } }, told: '', all: T0 };
    },
  };
  return API;
})();
