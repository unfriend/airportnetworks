// ============================================================ THE LANE VIEW ==
// A sequence's timeline on a page (v146; docs/agents/studio.md, "Sequences": "The page's lane view"): a panel docked at the
// bottom of the window while editing with a sequence selected, over the canvas and beside the side panel (never in a headset:
// its card has the bar and the event list). A 2D canvas drawn only when something changed: a ruler (a drag scrubs this
// device's preview), a lane per item the events act on, each event a block (a clip, a path or a sound with its length where it
// is known, a loop to the next stop on the item or the sequence's end with a mark) or a diamond (show, hide, picture, another
// sequence) or a square (a stop); the playhead where the sequence is now (the preview's or the room's). Events are dragged
// (snapped to 0.1 s, Shift free; Alt copies; one Undo step a drag, nothing written while it moves), selected with a click,
// Ctrl or Shift, or a marquee; Delete deletes them (one step); a double click on an event selects it on the card, on an empty
// lane spot opens Add an event for that lane's item at that time. Keys while it has focus: Space plays or holds the preview,
// Home rewinds it, the arrows nudge the selection (Shift: a second), each a step.
// A story's timing (step 16, e7i_timing.js) takes the view while it is open: a copy's timeline as data, its lanes the
// story's sets, params, camera, labels, panel lines and sound effects, its chapters on the ruler; the same drags, marquee,
// Alt copies, Delete and nudges edit it (its own Undo: the view's buttons, Ctrl+Z), a row of fields sets one event's time
// and length, and Save writes it into the copy (no preview: Play the copy plays the story with it). A timeline that holds
// the narration's timing (the airports pilot) shows the spoken lines above its lanes, read-only: where the voice speaks,
// which a retime never moves (TLS.own.voice, e7i_timing.js's tlVoice: the panel's words, never a transcript of the recording),
// pinned under the ruler, the view one lane taller for it. Lanes past the view's height scroll (Shift+wheel, or the wheel
// over the lanes' names; SV.scroll, px), the voice lane staying where it is.
const SV = { el: null, cv: null, open: false, id: '', zoom: 60, t0: 0, h: 260, sel: new Set(), drag: null, sig: '', last: 0, hits: [], lanes: [], w: 0, scroll: 0, scrollMax: 0, fit: '', evRef: null };
const SV_G = 150, SV_R = 24, SV_LANE = 30;   // (the labels' gutter, the ruler's height, a lane's: px)
const SV_COL = { show: '#3ee08f', hide: '#ff5a4b', tex: '#ffb43b', seq: '#4f9dff' };
CPK_T.seq = { act: 'i:sqCol', get: it => (it && it.rec.col) || SEQ_COL, ok: it => !!it && it.kind === 'q', preview() { /* its colour shows once it is written */ }, clear() { /* nothing previewed */ } };
const svSnap = (t, free) => (free ? Math.round(t * 100) / 100 : Math.round(t * 10) / 10);
const svQ = () => { if (TLS.open) return TLS.q; const q = STU.items.get(STU.sel); return q && q.kind === 'q' ? q : null; };
const svWant = () => (TLS.open ? tlWant() : !!svQ() && editOn() && !XR.on && !(GL.renderer && GL.renderer.xr.isPresenting) && APP.mode === 'explore' && !HOST.picking && !VW.open && !GL.gone);
// the playhead moved by the ruler: this device's preview of a sequence, a story's timing's cursor
const svScrub = (q, t) => { if (q.tl) TLS.u = t; else seqPreview(q, t, false); };
const svTop2 = q => (q.tl ? 36000 : 600);   // (the latest an event may stand: a story's timeline runs past a sequence's 600 s)
const svX = t => SV_G + (t - SV.t0) * SV.zoom, svT = x => SV.t0 + (x - SV_G) / SV.zoom;
// (a story's timing whose timeline holds the narration's timing: its spoken lines, a lane pinned under the ruler; the event
// lanes start below it, svLane0 px down the canvas, and scroll by SV.scroll px)
const svVoice = q => (q && q.tl && TLS.own && Array.isArray(TLS.own.voice) && TLS.own.voice.length ? TLS.own.voice : null);
const svLane0 = q => SV_R + (svVoice(q) ? SV_LANE : 0);
// words cut to w px in the canvas's font, measured (…), never a fixed width a letter
const svFitText = (c, s, w) => {
  if (c.measureText(s).width <= w) return s;
  let lo = 0, hi = s.length;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c.measureText(s.slice(0, m) + '…').width <= w) lo = m; else hi = m - 1; }
  return lo ? s.slice(0, lo).trimEnd() + '…' : '';
};

// how long an event's block is (s), where its item's length is known (a story's event: its dur)
function svDur(e) {
  if (TLS.open && TL_KINDS[e.what]) return e.dur || 0;
  const t = STU.items.get(e.on);
  try {
    if (e.what === 'clip' && t && t.E && t.E.clips) { const c = t.E.clips.find(k => k.name === e.clip); if (c && c.duration > 0) return c.duration; }
    if (e.what === 'sound' && t && t.F && t.F.dur > 0) return t.F.dur;
    if (e.what === 'path' && t) { const P = pathOf(t); if (P) return pathLen(P) / (P.speed || 1) * (P.play === 'bounce' ? 2 : 1); }
    if (e.what === 'motion' && t && t.rec.motion) return 60 / Math.max(0.1, Math.abs(t.rec.motion.speed || 1));
  } catch (err) { /* length not known */ }
  return 0.6;
}
// the lanes (an item each, in order of first appearance) and each event's block: { i, lane, x0, x1 (s), kind: 'block' | 'loop' | 'stop' | 'dia' }
function svLayout(q) {
  const ev = q.rec.ev, lanes = [], at = new Map();
  ev.forEach(e => { if (!at.has(e.on)) { at.set(e.on, lanes.length); lanes.push(e.on); } });
  const items = ev.map((e, i) => {
    const lane = at.get(e.on), it = { i, e, lane, t: e.t };
    if (q.tl) { const d = svDur(e); it.kind = d > 0 ? 'block' : 'dia'; it.t1 = e.t + d; }
    else if (SEQ_RUN.includes(e.what) && e.how !== 'stop') {
      it.kind = e.how === 'loop' ? 'loop' : 'block';
      it.t1 = e.how === 'loop' ? (ev.find((o, j) => j > i && o.on === e.on && o.t > e.t && ((o.what === e.what && o.how === 'stop') || o.what === e.what)) || { t: q.rec.len }).t : e.t + svDur(e);
    } else { it.kind = e.what === 'show' || e.what === 'hide' || e.what === 'tex' || e.what === 'seq' ? (e.what === 'seq' && e.how === 'stop' ? 'stop' : 'dia') : 'stop'; it.t1 = e.t; }
    return it;
  });
  return { lanes, items };
}
const svColOf = (q, e) => (q.tl ? TL_COL[e.what] : SV_COL[e.what]) || (q.rec.col || SEQ_COL);

// ---------------------------------------------------------------- the panel --
function svBuild() {
  const el = SV.el = document.createElement('div');
  el.id = 'stuSeq'; el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Sequence lanes');
  el.innerHTML = `<style>
    #stuSeq { position: fixed; left: 0; bottom: 0; z-index: 12; background: rgba(8, 14, 26, 0.97); border-top: 1px solid rgba(149, 166, 189, 0.4); color: #e7eef8; font: 13px/1.3 B612, "Segoe UI", Arial, sans-serif; display: flex; flex-direction: column; outline: none; }
    #stuSeq .sv-edge { position: absolute; left: 0; right: 0; top: -4px; height: 8px; cursor: ns-resize; touch-action: none; }
    #stuSeq .sv-top { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 6px 10px; }
    #stuSeq .sv-ev input { background: #0c1626; color: #e7eef8; border: 1px solid rgba(149, 166, 189, 0.5); border-radius: 4px; padding: 2px 5px; font: inherit; }
    #stuSeq .sv-ev input:disabled { opacity: 0.5; }
    #stuSeq .sv-top b { margin-right: 6px; max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #stuSeq .sv-top span { color: #a9b8cc; font-variant-numeric: tabular-nums; margin: 0 6px; }
    #stuSeq .btn { border: 1px solid rgba(149, 166, 189, 0.4); background: rgba(22, 32, 48, 0.9); color: #e7eef8; border-radius: 6px; padding: 4px 10px; font: inherit; cursor: pointer; }
    #stuSeq .btn:hover { border-color: #a9b8cc; }
    #stuSeq .btn[aria-pressed="true"] { border-color: #46d9ff; color: #46d9ff; }
    #stuSeq .btn[disabled] { opacity: 0.45; cursor: default; }
    #stuSeq canvas { display: block; flex: 1; width: 100%; min-height: 0; touch-action: none; }
  </style>
  <div class="sv-edge" data-a="edge"></div>
  <div class="sv-top"><b data-n></b>
    <button type="button" class="btn" data-a="pv">Play here (preview)</button><button type="button" class="btn" data-a="stop">Stop</button><button type="button" class="btn" data-a="rew">Rewind</button><button type="button" class="btn" data-a="all">Play for everyone</button>
    <button type="button" class="btn" data-a="tlsave" data-tl>Save</button><button type="button" class="btn" data-a="tlundo" data-tl>Undo</button><button type="button" class="btn" data-a="tlredo" data-tl>Redo</button><button type="button" class="btn" data-a="tlplay" data-tl title="The story starts with this copy, as last saved">Play the copy</button>
    <span data-time></span><button type="button" class="btn" data-a="zo" aria-label="Zoom out">−</button><button type="button" class="btn" data-a="zi" aria-label="Zoom in">+</button><button type="button" class="btn" data-a="close">Close</button>
  </div>
  <div class="sv-top sv-ev" data-tl hidden><span data-ev></span><label>at <input data-in="t" type="number" step="0.1" min="0" style="width:6em"> s</label><label data-dl>for <input data-in="dur" type="number" step="0.1" min="0" style="width:6em"> s</label><span data-note></span></div><canvas></canvas>`;
  SV.cv = el.querySelector('canvas');
  document.body.appendChild(el);
  el.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('[data-a]'); if (a) svAct(a.dataset.a); });
  el.addEventListener('pointerdown', svDown);
  el.addEventListener('dblclick', svDbl);
  el.addEventListener('wheel', svWheel, { passive: false });
  el.addEventListener('keydown', svKey);
  el.addEventListener('change', svField);
  window.addEventListener('pointermove', svMove); window.addEventListener('pointerup', svUp); window.addEventListener('pointercancel', svUp);
}
function svClose() {
  if (SV.el && SV.el.parentNode) SV.el.parentNode.removeChild(SV.el);
  window.removeEventListener('pointermove', svMove); window.removeEventListener('pointerup', svUp); window.removeEventListener('pointercancel', svUp);
  Object.assign(SV, { el: null, cv: null, open: false, id: '', drag: null, sig: '', hits: [], sel: new Set(), scroll: 0 });
}
function svAct(a) {
  const q = svQ();
  if (!q) return;
  if (a === 'close') { if (q.tl) tlClose(); else select(''); return; }
  if (q.tl) {   // (a story's timing: its own buttons; the sequence's preview and play are not shown)
    if (a === 'tlsave') tlSave(); else if (a === 'tlundo') tlUndo(-1); else if (a === 'tlredo') tlUndo(1); else if (a === 'tlplay') { tlPlay(); return; }
    else if (a === 'zi') SV.zoom = Math.min(600, SV.zoom * 1.4); else if (a === 'zo') SV.zoom = Math.max(0.5, SV.zoom / 1.4);
    SV.sig = ''; dirty(); return;
  }
  if (a === 'zi') SV.zoom = Math.min(600, SV.zoom * 1.4);
  else if (a === 'zo') SV.zoom = Math.max(4, SV.zoom / 1.4);
  else if (a === 'pv') seqPreviewToggle(q);
  else if (a === 'rew') seqPreview(q, 0, false);
  else if (a === 'stop') { if (STU.qprev && STU.qprev.id === q.id) seqPreview(q, seqPrevU(q), false); else SEQ_ACT.sqStop(); }
  else if (a === 'all') SEQ_ACT.sqPlay();
  SV.sig = ''; dirty();
}
// ------------------------------------------------------------------ pointer --
const svPos = ev => { const r = SV.cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
const svHit = (x, y) => { for (let k = SV.hits.length - 1; k >= 0; k--) { const h = SV.hits[k]; if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) return h; } return null; };
function svDown(ev) {
  const q = svQ();
  if (!q) return;
  if (ev.target.closest('[data-a="edge"]')) { SV.drag = { k: 'edge', y: ev.clientY, h: SV.h }; ev.preventDefault(); return; }
  if (ev.target !== SV.cv) return;
  SV.el.focus({ preventScroll: true });
  const [x, y] = svPos(ev);
  if (y < SV_R && x >= SV_G) { SV.drag = { k: 'scrub' }; svScrub(q, Math.min(q.rec.len, Math.max(0, svSnap(svT(x), ev.shiftKey)))); SV.sig = ''; ev.preventDefault(); return; }
  const h = svHit(x, y);
  if (h) {
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey) { if (SV.sel.has(h.i)) SV.sel.delete(h.i); else SV.sel.add(h.i); }
    else if (!SV.sel.has(h.i)) SV.sel = new Set([h.i]);
    STU.qsel = h.i;
    SV.drag = { k: 'ev', x, dt: 0, moved: false, alt: ev.altKey, free: ev.shiftKey, ids: [...SV.sel], i: h.i };
    try { SV.cv.setPointerCapture(ev.pointerId); } catch (e) { /* nothing to capture */ }
  } else {
    if (!(ev.ctrlKey || ev.metaKey || ev.shiftKey)) SV.sel = new Set();
    SV.drag = { k: 'box', x, y, x1: x, y1: y };
  }
  SV.sig = ''; dirty();
  ev.preventDefault();
}
function svMove(ev) {
  const d = SV.drag, q = svQ();
  if (!d || !q || !SV.cv) return;
  if (d.k === 'edge') { SV.h = Math.max(160, Math.min(480, d.h + (d.y - ev.clientY))); SV.sig = ''; return; }
  const [x, y] = svPos(ev);
  if (d.k === 'scrub') { svScrub(q, Math.min(q.rec.len, Math.max(0, svSnap(svT(x), ev.shiftKey)))); SV.sig = ''; }
  else if (d.k === 'ev') {
    d.free = ev.shiftKey; d.alt = ev.altKey;
    if (Math.abs(x - d.x) > 3) d.moved = true;
    if (d.moved) { d.dt = svDtFor(q, d.ids, (x - d.x) / SV.zoom, d.free); SV.sig = ''; }
  } else if (d.k === 'box') { d.x1 = x; d.y1 = y; SV.sig = ''; }
}
// a drag's offset (s), snapped, held so that no moved event leaves 0 to the sequence's length
function svDtFor(q, ids, dt, free) {
  ids = ids.filter(i => q.rec.ev[i]);
  if (!ids.length) return 0;
  const ts = ids.map(i => q.rec.ev[i].t), lo = -Math.min(...ts), hi = q.rec.len - Math.max(...ts);
  return svSnap(Math.max(lo, Math.min(Math.max(lo, hi), dt)), free);
}
function svUp() {
  const d = SV.drag, q = svQ();
  SV.drag = null;
  if (!d || !q) return;
  if (d.k === 'ev') { if (d.moved && d.dt) svCommit(q, d.ids, d.dt, d.alt); else svScrub(q, Math.min(q.rec.len, q.rec.ev[d.i] ? q.rec.ev[d.i].t : 0)); }
  else if (d.k === 'box') {
    const x0 = Math.min(d.x, d.x1), x1 = Math.max(d.x, d.x1), y0 = Math.min(d.y, d.y1), y1 = Math.max(d.y, d.y1);
    if (x1 - x0 > 3 || y1 - y0 > 3) for (const h of SV.hits) if (h.x1 >= x0 && h.x0 <= x1 && h.y1 >= y0 && h.y0 <= y1) SV.sel.add(h.i);
  }
  SV.sig = ''; dirty();
}
// the events moved by dt (or copied, Alt): one change, one Undo step; the selection follows them in the new order
function svCommit(q, ids, dt, copy) {
  if (q.rec.locked) return false;
  ids = ids.filter(i => q.rec.ev[i]);
  if (!ids.length) return false;
  const top = svTop2(q), set = new Set(ids), rows = q.rec.ev.map((e, i) => ({ e: set.has(i) && !copy ? Object.assign({}, e, { t: r2(Math.min(top, Math.max(0, e.t + dt))) }) : e, moved: set.has(i) && !copy }));
  if (copy) for (const i of ids) rows.push({ e: Object.assign({}, q.rec.ev[i], { t: r2(Math.min(top, Math.max(0, q.rec.ev[i].t + dt))) }), moved: true });
  if (q.tl ? rows.length > 5000 : rows.length > SEQ_EV_MAX || (copy && seqEvCount() + ids.length > SEQ_EV_SCENE)) return false;
  rows.forEach((x, i) => { x.i = i; });
  rows.sort((a, b) => a.e.t - b.e.t || a.i - b.i);
  if (q.tl) tlSet(rows.map(x => x.e)); else change(() => setRec(q.id, { ev: rows.map(x => x.e) }));
  SV.evRef = q.rec.ev;
  SV.sel = new Set(rows.map((x, j) => (x.moved ? j : -1)).filter(j => j >= 0));
  STU.qsel = SV.sel.size ? [...SV.sel][0] : -1;
  SV.sig = '';
  return true;
}
// for tests: what a drag of event i by dt seconds does (selecting it unless it is in the selection): one step
function seqViewDrag(i, dt, copy) {
  const q = svQ();
  if (!q || !q.rec.ev[i]) return false;
  if (!SV.sel.has(i)) SV.sel = new Set([i]);
  const ids = [...SV.sel], d = svDtFor(q, ids, dt, false);
  return d ? svCommit(q, ids, d, !!copy) : false;
}
function svDbl(ev) {
  const q = svQ();
  if (!q || ev.target !== SV.cv) return;
  const [x, y] = svPos(ev), h = svHit(x, y);
  if (q.tl) { if (h) { SV.sel = new Set([h.i]); SV.sig = ''; } return; }   // (a story's timing: its event's fields are the view's own row)
  if (h) { STU.qsel = h.i; SV.sel = new Set([h.i]); X.tab = 'item'; dirty(true); const b = document.getElementById('sqe:' + h.i) || document.querySelector(`[data-id="sqe:${h.i}"]`); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' }); return; }
  // (the lane under the pointer: below the voice lane, if any, and scrolled; unreachable for a story's timing today, which
  // returned above, but kept right for any view that shows a voice lane)
  const y0 = svLane0(q), lane = Math.floor((y - y0 + SV.scroll) / SV_LANE), item = y >= y0 ? SV.lanes[lane] : null, t = svSnap(Math.max(0, Math.min(q.rec.len, svT(x))), ev.shiftKey);
  if (!item || x < SV_G) return;
  // (Add an event for that lane's item at that time)
  STU.plp = null;
  itemAct('sqPick', null, q.id);
  if (STU.plp && STU.plp.seq) { itemAct('sqOn', item, q.id); if (STU.plp) STU.plp.at = t; }
  X.tab = 'item'; dirty(true);
}
function svWheel(ev) {
  const q = svQ();
  if (!q || ev.target !== SV.cv) return;
  ev.preventDefault();
  if (ev.ctrlKey) { SV.t0 = Math.max(-1, SV.t0 + ev.deltaY / SV.zoom); SV.sig = ''; return; }
  const [x] = svPos(ev);
  // (Shift, or the wheel over the lanes' names: the lanes scroll, a lane a notch; Shift's wheel may come as deltaX)
  if (ev.shiftKey || x < SV_G) { const d = ev.deltaY || ev.deltaX; SV.scroll = Math.max(0, Math.min(SV.scrollMax || 0, SV.scroll + Math.sign(d) * SV_LANE)); SV.sig = ''; return; }
  const tc = svT(x), z = Math.max(q.tl ? 0.5 : 4, Math.min(600, SV.zoom * Math.exp(-ev.deltaY * 0.0015)));
  SV.zoom = z; SV.t0 = tc - (x - SV_G) / z; SV.sig = '';
}
function svKey(ev) {
  const q = svQ();
  if (!q || !(q.tl || editOn())) return;
  // (typing in a field of the view: the studio's keys never see it; Enter sets it)
  if (ev.target && ev.target.tagName === 'INPUT') { if (ev.key === 'Enter') ev.target.blur(); ev.stopPropagation(); return; }
  const k = ev.key.toLowerCase();
  if (q.tl && (ev.ctrlKey || ev.metaKey) && (k === 'z' || k === 'y')) { tlUndo(k === 'y' || ev.shiftKey ? 1 : -1); ev.preventDefault(); ev.stopPropagation(); SV.sig = ''; return; }
  if (k === ' ') { if (!q.tl) seqPreviewToggle(q); ev.preventDefault(); }
  else if (k === 'home') { svScrub(q, 0); ev.preventDefault(); }
  else if ((k === 'delete' || k === 'backspace') && SV.sel.size && !q.rec.locked) {
    const set = SV.sel; SV.sel = new Set();
    if (q.tl) tlSet(q.rec.ev.filter((e, i) => !set.has(i))); else change(() => setRec(q.id, { ev: q.rec.ev.filter((e, i) => !set.has(i)) }));
    SV.evRef = q.rec.ev;
    STU.qsel = -1; ev.preventDefault();
  } else if ((k === 'arrowleft' || k === 'arrowright') && SV.sel.size && !q.rec.locked) {
    const dt = svDtFor(q, [...SV.sel], (k === 'arrowleft' ? -1 : 1) * (ev.shiftKey ? 1 : 0.1), true);
    if (dt) svCommit(q, [...SV.sel], dt, false);
    ev.preventDefault();
  } else {
    // the studio's own keys (delete, d, w, e, r, p...) never reach the scene while this view has focus; Ctrl+Z and Escape do
    if (!(ev.ctrlKey || ev.metaKey || k === 'escape')) ev.stopPropagation();
    return;
  }
  ev.stopPropagation();
  SV.sig = '';
}

// -------------------------------------------------------------------- drawing --
function svStep(now) {
  const want = svWant();
  if (!want) { if (SV.open) svClose(); return; }
  const q = svQ();
  if (!SV.open) { svBuild(); SV.open = true; SV.id = ''; }
  if (SV.id !== q.id) { SV.id = q.id; SV.sel = new Set(); SV.t0 = 0; SV.fit = ''; SV.evRef = q.rec.ev; SV.scroll = 0; }
  // events changed elsewhere (✕ on the card, Undo, another device, a re-sort): the indices no longer mean the same events
  if (SV.evRef !== q.rec.ev) { SV.evRef = q.rec.ev; if (SV.sel.size) { SV.sel = new Set(); SV.drag = null; } }
  // (docked beside the side panel, on the side it is not: its parent's edge)
  const ex = document.getElementById('explore'), pr = ex && ex.parentElement && window.innerWidth > 900 ? ex.parentElement.getBoundingClientRect() : null;
  let left = 0, right = 0;
  if (pr && pr.width > 0 && pr.height > 0) { if (pr.left + pr.width / 2 < window.innerWidth / 2) left = Math.max(0, Math.ceil(pr.right)); else right = Math.max(0, window.innerWidth - Math.floor(pr.left)); }
  const w = Math.max(200, window.innerWidth - left - right), st = SV.el.style;
  if (st.left !== left + 'px') st.left = left + 'px';
  if (st.width !== w + 'px') st.width = w + 'px';
  const vh = SV.h + svLane0(q) - SV_R;   // (the voice lane's row added: the event lanes keep the room SV.h gives them)
  if (st.height !== vh + 'px') st.height = vh + 'px';
  const cw = SV.cv.clientWidth, ch = SV.cv.clientHeight;
  if (cw < 10 || ch < 10) return;
  if (SV.fit !== q.id) { SV.fit = q.id; SV.zoom = Math.max(q.tl ? 0.5 : 4, (cw - SV_G - 24) / Math.max(0.5, q.rec.len)); SV.t0 = 0; }
  const P = q.tl ? null : seqEff(q), U = q.tl ? null : seqU(q, P, behNow()), u = q.tl ? TLS.u : U ? U.u : 0, pv = !q.tl && !!STU.qprev && STU.qprev.id === q.id;
  const D = SV.drag && SV.drag.k === 'ev' && SV.drag.moved ? SV.drag : null, B = SV.drag && SV.drag.k === 'box' ? SV.drag : null;
  const sig = [q.tl ? 'tl' + TLS.pos + TLS.busy : STU.rev, SV.zoom, SV.t0, SV.h, SV.scroll, cw, ch, [...SV.sel].join(), D ? D.dt : '', B ? B.x1 + ',' + B.y1 : '', U && U.playing ? Math.round(u * 30) : u.toFixed(2), pv, U && U.playing, STU.qsel, q.rec.locked].join('|');
  if (sig === SV.sig || (U && U.playing && now - SV.last < 33)) { svTop(q, u, U, pv); return; }
  SV.sig = sig; SV.last = now;
  svTop(q, u, U, pv);
  svDraw(q, u, U, cw, ch, D, B);
}
function svTop(q, u, U, pv) {
  const e = SV.el, set = (s, v) => { const n = e.querySelector(s); if (n && n.textContent !== v) n.textContent = v; };
  set('[data-n]', q.rec.name); set('[data-time]', `${u.toFixed(2)} / ${q.rec.len.toFixed(2)} s`);
  // (a story's timing shows its own buttons and the selected event's row; a sequence its preview and play)
  for (const b of e.querySelectorAll('[data-a="pv"], [data-a="stop"], [data-a="rew"], [data-a="all"]')) if (b.hidden !== !!q.tl) b.hidden = !!q.tl;
  for (const b of e.querySelectorAll('[data-tl]')) { const h = !q.tl; if (b.hidden !== h && !b.classList.contains('sv-ev')) b.hidden = h; }
  if (q.tl) { svTlRow(q); return; }
  const row = e.querySelector('.sv-ev');
  if (row && !row.hidden) row.hidden = true;
  const pb = e.querySelector('[data-a="pv"]'), txt = pv && STU.qprev.on ? 'Pause preview' : 'Play here (preview)';
  if (pb && pb.textContent !== txt) pb.textContent = txt;
  if (pb) pb.setAttribute('aria-pressed', String(!!(pv && STU.qprev.on)));
  const al = e.querySelector('[data-a="all"]'), lab = q.rec.sync === 'own' ? 'Play' : 'Play for everyone';
  if (al && al.textContent !== lab) al.textContent = lab;
  for (const a of ['stop', 'rew', 'all']) { const b = e.querySelector(`[data-a="${a}"]`); if (b) b.disabled = !seqCan(); }
}
function svDraw(q, u, U, cw, ch, D, B) {
  const cv = SV.cv, dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
  const c = cv.getContext('2d'), L = svLayout(q);
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cw, ch);
  c.font = '12px B612, "Segoe UI", Arial, sans-serif'; c.textBaseline = 'middle';
  SV.lanes = L.lanes; SV.hits = [];
  const len = q.rec.len, endX = svX(len), tcol = seqCol(q.rec);
  // (past the sequence's length: dimmed)
  c.fillStyle = 'rgba(255,255,255,0.04)'; c.fillRect(Math.max(SV_G, endX), SV_R, Math.max(0, cw - Math.max(SV_G, endX)), ch - SV_R);
  // ruler
  c.fillStyle = 'rgba(22,32,48,0.95)'; c.fillRect(0, 0, cw, SV_R);
  const steps = [0.1, 0.25, 0.5, 1, 2, 5, 10, 30, 60], st = steps.find(s => s * SV.zoom >= 56) || 60;
  c.strokeStyle = 'rgba(149,166,189,0.35)'; c.fillStyle = '#a9b8cc'; c.lineWidth = 1;
  for (let t = Math.ceil(Math.max(SV.t0, 0) / st) * st; svX(t) < cw; t += st) {
    const x = Math.round(svX(t)) + 0.5;
    if (x < SV_G) continue;
    c.beginPath(); c.moveTo(x, SV_R - 8); c.lineTo(x, ch); c.stroke(); c.fillText((Math.round(t * 100) / 100) + ' s', x + 3, 10);
  }
  c.fillStyle = tcol; c.fillRect(Math.max(SV_G, svX(0)) - 1, 0, 2, SV_R); c.fillRect(endX - 1, 0, 2, SV_R);
  // (a story's timing: its chapters on the ruler, a mark at each start and its name)
  if (q.tl && TLS.own) for (const cp of TLS.own.chapters) {
    const x = svX(cp.a);
    if (x > cw || svX(cp.b) < SV_G) continue;
    if (x >= SV_G) { c.fillStyle = 'rgba(255,180,59,0.9)'; c.fillRect(x - 1, 0, 2, SV_R); c.fillStyle = 'rgba(255,180,59,0.3)'; c.fillRect(x, SV_R, 1, ch - SV_R); }
    c.fillStyle = '#ffb43b'; c.textAlign = 'left'; c.fillText(cp.name, Math.max(SV_G, x) + 4, SV_R - 6);
  }
  // (a story's timing whose timeline holds the narration's timing: the spoken lines, a lane pinned under the ruler,
  // read-only; its words are the panel's, or a line's data-say, never a transcript of the recording)
  const VO = svVoice(q), top = svLane0(q);
  if (VO) {
    c.fillStyle = 'rgba(169,184,204,0.08)'; c.fillRect(0, SV_R, cw, SV_LANE);
    c.fillStyle = '#a9b8cc'; c.textAlign = 'left'; c.fillText('Voice (read only)', 8, SV_R + SV_LANE / 2 - 6);
    c.font = '10px B612, "Segoe UI", Arial, sans-serif'; c.fillText(svFitText(c, 'the panel\'s words', SV_G - 14), 8, SV_R + SV_LANE / 2 + 7);
    c.font = '12px B612, "Segoe UI", Arial, sans-serif';
    c.fillStyle = 'rgba(169,184,204,0.35)'; c.fillRect(0, top - 1, cw, 1);
  }
  // (the lanes past the view's height scroll: SV.scroll held to what they need, as the view's height or the lanes change)
  SV.scrollMax = Math.max(0, L.lanes.length * SV_LANE - (ch - top));
  if (SV.scroll > SV.scrollMax) SV.scroll = SV.scrollMax;
  const laneY = k => top + k * SV_LANE - SV.scroll, seen = y => y + SV_LANE > top && y < ch;
  // lanes: a label each (its kind's letter, its name), the blocks
  c.save(); c.beginPath(); c.rect(0, top, cw, ch - top); c.clip();
  L.lanes.forEach((id, k) => {
    const y = laneY(k), t = STU.items.get(id);
    if (!seen(y)) return;
    c.fillStyle = k % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.05)'; c.fillRect(0, y, cw, SV_LANE);
    c.fillStyle = t || q.tl ? '#e7eef8' : '#ff7a6e'; c.textAlign = 'left';
    const nm = q.tl ? tlLane(id) : (t ? '▪ ' + t.rec.name : 'not in the scene'), fit = s => { while (s.length > 3 && c.measureText(s).width > SV_G - 14) s = s.slice(0, -2); return s; };
    c.fillText(fit(nm.length > 20 ? nm.slice(0, 19) + '…' : nm), 8, y + SV_LANE / 2);
  });
  c.restore();
  // (more lanes than the view shows: a bar at the names' edge, where the lanes shown are among them all)
  if (SV.scrollMax > 0) {
    const all = L.lanes.length * SV_LANE, room = ch - top;
    c.fillStyle = 'rgba(149,166,189,0.25)'; c.fillRect(SV_G - 5, top, 3, room);
    c.fillStyle = 'rgba(231,238,248,0.7)'; c.fillRect(SV_G - 5, top + room * SV.scroll / all, 3, Math.max(8, room * room / all));
  }
  c.save(); c.beginPath(); c.rect(SV_G, SV_R, cw - SV_G, ch - SV_R); c.clip();
  // (the spoken lines: a block each, its words; never a hit, so never selected, dragged or deleted)
  if (VO) for (const v of VO) {
    const x0 = svX(v.t), x1 = svX(v.t1), w = Math.max(4, x1 - x0 - 2);
    if (x0 > cw || x0 + w < SV_G) continue;
    c.fillStyle = 'rgba(169,184,204,0.3)'; c.fillRect(x0, SV_R + 6, w, SV_LANE - 12);
    c.fillStyle = '#dfe8f5'; c.textAlign = 'left';
    if (w > 30) c.fillText(svFitText(c, v.words, w - 8), x0 + 4, SV_R + SV_LANE / 2);
  }
  // (the event lanes: below the voice lane, scrolled; a block out of sight is drawn nowhere and is no hit)
  c.save(); c.beginPath(); c.rect(SV_G, top, cw - SV_G, ch - top); c.clip();
  for (const it of L.items) {
    const moved = D && D.ids.includes(it.i), off2 = moved ? D.dt : 0, copyGhost = moved && D.alt, y = laneY(it.lane), e = it.e, col = svColOf(q, e), sel = SV.sel.has(it.i) || STU.qsel === it.i;
    if (!seen(y)) continue;
    const draw = (dt, ghost) => {
      const x0 = svX(it.t + dt), x1 = svX(it.t1 + dt), past = it.t + dt > len;
      c.globalAlpha = (past ? 0.4 : 1) * (ghost ? 0.5 : 1);
      if (it.kind === 'dia') {
        const m = y + SV_LANE / 2; c.beginPath(); c.moveTo(x0, m - 9); c.lineTo(x0 + 9, m); c.lineTo(x0, m + 9); c.lineTo(x0 - 9, m); c.closePath(); c.fillStyle = col; c.fill();
        if (sel && !ghost) { c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }
      } else if (it.kind === 'stop') {
        c.fillStyle = col; c.fillRect(x0 - 6, y + SV_LANE / 2 - 6, 12, 12);
        if (sel && !ghost) { c.lineWidth = 2; c.strokeStyle = '#fff'; c.strokeRect(x0 - 6, y + SV_LANE / 2 - 6, 12, 12); }
      } else {
        const w = Math.max(10, x1 - x0);
        c.fillStyle = col; c.globalAlpha *= 0.85; c.fillRect(x0, y + 5, w, SV_LANE - 10); c.globalAlpha = (past ? 0.4 : 1) * (ghost ? 0.5 : 1);
        if (sel && !ghost) { c.lineWidth = 2; c.strokeStyle = '#fff'; c.strokeRect(x0, y + 5, w, SV_LANE - 10); }
        c.fillStyle = '#04101c'; c.textAlign = 'left';
        const lab = q.tl ? tlWords(e) : (it.kind === 'loop' ? '↻ ' : '') + (e.what === 'clip' ? e.clip : e.what) + (e.how === 'hold' ? ' ⏸' : '');
        if (w > 30) c.fillText(lab.slice(0, Math.max(1, Math.floor((w - 6) / 7))), x0 + 4, y + SV_LANE / 2);
      }
      c.globalAlpha = 1;
    };
    if (copyGhost) draw(0, true);
    draw(off2, false);
    const x0 = svX(it.t + off2), x1 = it.kind === 'dia' || it.kind === 'stop' ? x0 + 9 : Math.max(x0 + 10, svX(it.t1 + off2));
    SV.hits.push({ i: it.i, x0: it.kind === 'dia' || it.kind === 'stop' ? x0 - 9 : x0, x1, y0: Math.max(top, y + 2), y1: Math.min(ch, y + SV_LANE - 2) });
  }
  c.restore();
  if (B) { c.strokeStyle = '#46d9ff'; c.lineWidth = 1; c.setLineDash([4, 3]); c.strokeRect(Math.min(B.x, B.x1) + 0.5, Math.min(B.y, B.y1) + 0.5, Math.abs(B.x1 - B.x), Math.abs(B.y1 - B.y)); c.setLineDash([]); }
  c.restore();
  // (the playhead)
  const px = svX(u);
  if (px >= SV_G - 2 && px <= cw) { c.fillStyle = '#ffffff'; c.fillRect(px - 1, 0, 2, ch); c.beginPath(); c.moveTo(px - 6, 0); c.lineTo(px + 6, 0); c.lineTo(px, 9); c.closePath(); c.fill(); }
  if (!L.lanes.length) { c.fillStyle = '#a9b8cc'; c.textAlign = 'left'; c.fillText('No events yet: double-click here after Add an event... on its card, or press Add an event... below.', SV_G + 12, SV_R + 24); }
  c.textAlign = 'left';
}
// a story's timing: the selected event's row (what it is, its time and length as fields), written only when it changed
function svTlRow(q) {
  const row = SV.el.querySelector('.sv-ev'), one = SV.sel.size === 1 ? [...SV.sel][0] : -1, e = q.rec.ev[one];
  const note = TLS.busy === 'save' ? 'Saving...' : TLS.note || (tlDirty() ? 'Unsaved changes' : '');
  const sv = row.querySelector('[data-note]'); if (sv.textContent !== note) sv.textContent = note;
  for (const b of SV.el.querySelectorAll('[data-a="tlsave"], [data-a="tlundo"], [data-a="tlredo"]')) {
    const d = b.dataset.a === 'tlsave' ? !tlDirty() || !!TLS.busy : b.dataset.a === 'tlundo' ? TLS.pos <= 0 : TLS.pos >= TLS.hist.length - 1;
    if (b.disabled !== d) b.disabled = d;
  }
  if (row.hidden) row.hidden = false;
  const k = e ? one + '|' + tlSig(e) : '';
  if (row.dataset.k === k) return;
  row.dataset.k = k;
  const ins = row.querySelectorAll('input'), hasDur = !!e && TL_KINDS[e.what].f.includes('dur');
  row.querySelector('[data-ev]').textContent = e ? `${e.what} · ${tlLane(e.on)}${e.what === 'line' ? ' · ' + e.line : e.what === 'cue' ? ' · ' + e.name : ''}` : 'Select an event to set its time and length';
  ins.forEach(i => { i.disabled = !e; });
  ins[0].value = e ? String(e.t) : '';
  row.querySelector('[data-dl]').hidden = !hasDur;
  ins[1].value = hasDur && e.dur !== undefined ? String(e.dur) : '';
}
// a field of that row set (Enter or leaving it): one Undo step
function svField(ev) {
  const q = svQ(), f = ev.target && ev.target.dataset && ev.target.dataset.in;
  if (!q || !q.tl || !f || SV.sel.size !== 1) return;
  const v = parseFloat(ev.target.value), i = [...SV.sel][0];
  tlEdit(i, f === 't' ? v : null, f === 'dur' ? v : null);
  SV.el.querySelector('.sv-ev').dataset.k = '';
  SV.sig = '';
}
const seqViewState = () => ({ open: SV.open, id: SV.id, zoom: SV.zoom, t0: SV.t0, sel: [...SV.sel], h: SV.h, hits: SV.hits.map(h => Object.assign({}, h)), lanes: SV.lanes.slice(), rect: SV.cv ? [SV.cv.clientWidth, SV.cv.clientHeight] : null, g: SV_G, dom: !!SV.el,
  voice: TLS.open && TLS.own && TLS.own.voice ? TLS.own.voice.length : 0, scroll: SV.scroll, scrollMax: SV.scrollMax || 0, lane0: SV.open && svQ() ? svLane0(svQ()) : SV_R });
