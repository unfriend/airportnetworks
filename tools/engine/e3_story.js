// Shared parts of the built stories' engine file e3_story.js: see tools/engine/parts.mjs. Edit a part here, then
// rebuild every story that uses it (node tools/engine/all.mjs); node tools/engine/parts.mjs lists who uses what.
//#part head

//#part storyT
// recording time -> original story time
function storyT(t) {
  const W = NARRATION_SYNC;
  if (t <= 0) return 0;
  for (let i = 1; i < W.length; i++) {
    // (read by index: a destructuring made garbage a frame, M5)
    if (t <= W[i][0]) { const a = W[i - 1], b = W[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
  }
  return W[W.length - 1][1] + (t - W[W.length - 1][0]);
}
//#part narrT
// original story time -> recording time
function narrT(o) {
  const W = NARRATION_SYNC;
  for (let i = 1; i < W.length; i++) {
    if (o <= W[i][1]) { const a = W[i - 1], b = W[i]; return a[0] + (b[0] - a[0]) * (o - a[1]) / (b[1] - a[1]); }
  }
  return W[W.length - 1][0] + (o - W[W.length - 1][1]);
}
//#part T_END
let T_END = NARRATION_SYNC[NARRATION_SYNC.length - 1][0];
//#part C
const C = Object.fromEntries(CH.map(c => [c.key, c]));

//#part DEF_MORE
// the engine's own params beside the sets' (DEF): none here; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
//#part DEF
// every param of every set, at rest; the sets themselves start hidden. DEFK: its names, which the frame's loops read (a
// for...in over DEF, too big for V8's fast objects, made its list of names again at every call: M5). buildDefaults is
// DEF's only writer and fills DEFK at its end (a buildDefaults of a story's or the studio's own must too); a name put into
// DEF after it is in neither the story's state nor explore's. An empty DEFK is filled from DEF where it is read
const DEF = {}, DEFK = [];
//#part TR
const TR = {};
//#part key
const key = (n, t, v) => { (TR[n] = TR[n] || []).push([t, v]); };
//#part ramp
const ramp = (n, t0, t1, v0, v1) => { key(n, t0, v0); key(n, t1, v1); };
//#part evalTrack
// a param at story time t, eased between its keys; LIN's run at an even pace, LOG's on a log scale (the story's logMix)
function evalTrack(n, t) {
  const ks = TR[n];
  if (!ks) return DEF[n];
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i][0]) {
      const t0 = ks[i - 1][0], v0 = ks[i - 1][1], t1 = ks[i][0], v1 = ks[i][1], x = (t - t0) / (t1 - t0);   // (by index: M5)
      if (t1 <= t0) return v1;
      return LOG.has(n) ? logMix(v0, v1, smooth(x)) : v0 + (v1 - v0) * (LIN.has(n) ? x : smooth(x));
    }
  }
  return ks[ks.length - 1][1];
}
//#part storyState
// (M5) out: an object to fill in place of a new one. The shared frame (e7_app.js) fills its own (storyOwn), as explore
// mode fills XS: a new object a frame was 1.6 to 3.2 KB of garbage (DEF's names in a dictionary, each number boxed). The
// kept one saves only that much: a param at rest keeps its number, but a param that moves still boxes a new one each
// frame, and a story with a frame of its own that calls storyState(ts) still makes a new object a frame. Sets keep only
// the latest, as in explore
function storyState(t, out) {
  const s = out || {};
  if (!DEFK.length) for (const n in DEF) DEFK.push(n);
  for (let i = 0; i < DEFK.length; i++) { const n = DEFK[i]; s[n] = evalTrack(n, t); }
  return s;
}
function storyOwn() { return storyState.own || (storyState.own = {}); }
//#part fadeVal
const fadeVal = (t, a, b, d) => (t <= a || t >= b ? 0 : Math.min(smooth((t - a) / d), smooth((b - t) / d)));

//#part ST
const ST = { labels: [], items: [], stand: [] };   // (stand: the headset's stand views, see standView)
//#part FIT
// each set's views nudged so they fit beside the side panel on a wide screen: { set: { view: [daz, del, ddist, dtx,
// dty, dtz] } } (added to the set's own view, in story and explore mode alike); none here
const FIT = {};
//#part view
// a set's camera view by name (falls back to its default view)
// (with the story's own framing on top: FIT)
const view = (k, name) => {
  const c = GL.sets[k].cam, v = (c[name] || c.default).slice(), f = c[name] && FIT[k] && FIT[k][name];
  if (f) for (let i = 0; i < f.length; i++) v[i] += f[i];
  return v;
};
//#part fitShift
// the part of a view's FIT that moves its target clear of the side panel: on a screen without one (a phone, a narrow
// window) applyCamera takes it back, so the view stays centred there
const fitShift = (k, name) => { const f = GL.sets[k].cam[name] && FIT[k] && FIT[k][name]; return f ? [f[3] || 0, f[4] || 0, f[5] || 0] : [0, 0, 0]; };
//#part narrowOf
const narrowOf = (k, name) => (NARROW[k] && NARROW[k][name]) || 1;
//#part anchorOf
// a set's anchor point, in the set's own coordinates
function anchorOf(k, at) {
  const s = GL.sets[k];
  let p = typeof at === 'string' ? s.anchors[at] : at;
  if (typeof p === 'function') p = p();
  return p || [0, 0, 0];
}

//#part cap
const cap = s => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : '');
//#part API
const API = {};
//#part listOf
const listOf = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
//#part word
const word = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n);
//#part swCol
const swCol = c => c;   // a swatch or a bar in the same colour
//#part smoothSeg
// 0..1 progress over a segment of length D: smoothstep, or for 'spin' segments a steady
// slow turn with short eased starts and stops (trapezoidal speed profile)
const smoothSeg = (t, D) => smooth(t / D);
//#part spinEase
function spinEase(t, D) {
  const r = Math.min(2.5, D / 3);
  if (t <= 0) return 0;
  if (t >= D) return 1;
  const v = 1 / (D - r); // cruise speed so the ramps plus cruise cover 0..1
  if (t < r) return v * t * t / (2 * r);
  if (t > D - r) return 1 - v * (D - t) * (D - t) / (2 * r);
  return v * (t - r / 2);
}
//#part storyCam
// the story's view at time t: [az, el, dist, tx, ty, tz, narrow factor, and FIT's target shift x, y, z]
function storyCam(t) {
  const wp = ST.wp, end = w => [w[1], w[2], w[3], w[4], w[5], w[6], w[8], ...w[9]];
  if (t <= wp[0][0]) return end(wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const p = wp[i - 1], q = wp[i], x = q[0] > p[0] ? (q[7] === 'spin' ? spinEase : smoothSeg)(t - p[0], q[0] - p[0]) : 1, f = p[9], g = q[9];
      return [p[1] + (q[1] - p[1]) * x, p[2] + (q[2] - p[2]) * x, Math.exp(Math.log(p[3]) + (Math.log(q[3]) - Math.log(p[3])) * x),
        p[4] + (q[4] - p[4]) * x, p[5] + (q[5] - p[5]) * x, p[6] + (q[6] - p[6]) * x, p[8] + (q[8] - p[8]) * x,
        f[0] + (g[0] - f[0]) * x, f[1] + (g[1] - f[1]) * x, f[2] + (g[2] - f[2]) * x];
    }
  }
  return end(wp[wp.length - 1]);
}

//#part LBL
// ---------------------------------------------------------------- labels --
// Story labels are pinned to a set's anchor for a stretch of story time; each
// set also brings its own labels, shown whenever its params call for them.
const LBL = { story: ST.labels, sets: [], extra: [] };
//#part labelEl
function labelEl(html, cls) {
  const el = document.createElement('div');
  el.className = 'lbl ' + (cls || '');
  el.innerHTML = html;
  el.style.opacity = 0;
  $('#labels').appendChild(el);
  return el;
}
//#part label
function label(set, at, html, tIn, tOut, cls) {
  if (typeof at === 'string' && (GL.sets[set].labels || []).some(L => L.at === at)) return; // the set labels this point itself
  // (a point the set names that is none of its anchors: its point(at), a function or [x, y, z] (a globe's place 'lat_lon',
  // an airport by its code); a label's point then follows it as anchorOf follows an anchor)
  const s = GL.sets[set];
  if (typeof at === 'string' && s.point && !(s.anchors && Object.prototype.hasOwnProperty.call(s.anchors, at))) at = s.point(at) || at;
  ST.labels.push({ kind: 'story', el: labelEl(html, cls), set, at, tIn, tOut, o: -1 });
}
//#part sfxSpan
// a label's rest after its bold part; a long one (more than a mark such as ' · hub' or ' · 1.2×') gives way on narrow
// screens (placeLabels)
const sfxSpan = r => (!r ? '' : String(r).length > 8 ? `<span class="sx">${esc(r)}</span>` : esc(r));
//#part setLabelAlpha
// a set label shows as far as its set is in and its own rule allows
// (labels a set marks as minor give way on narrow screens)
const setLabelAlpha = (L, S) => {
  const a = S[L.sa || (L.sa = L.set + '_a')] || 0;   // (the key kept: a string made a label a frame, M5)
  if (a < 0.5 || (L.minor && !GL.wide && !XR.on)) return 0;
  return (2 * a - 1) * clamp(L.alpha ? L.alpha(S) : 1, 0, 1);
};
//#part _v
// where a label points, in the world's own coordinates (a life-size set through its holder, GL.life: the pass story's fish)
const _v = new THREE.Vector3();
//#part labelPos
function labelPos(L, out) {
  const p = anchorOf(L.set, L.at), g = GL.sets[L.set].group;
  out.set(p[0], p[1], p[2]).applyMatrix4(g.matrix);
  return g.parent === GL.life ? out.applyMatrix4(GL.life.matrix) : out;
}
//#part _placed
// labels on screen: pinned next to their point, nudged down where they would overlap, and
// kept clear of the side panel, the timeline and the edge of the screen
const _placed = [];
// (v224) where the side panel and the timeline are, read at the start of a page's frame (labelRead, frame), before the
// frame writes anything, so the read finds the layout done and forces none; placeLabels reads them itself in a frame
// that did not (the stories with frames of their own)
const LRECT = { f: -1, pr: null, bar: 0 };
function labelRead() {
  LRECT.f = window.__frames || 0;
  LRECT.pr = $('#panel').getBoundingClientRect(); LRECT.bar = $('#bar').getBoundingClientRect().top || window.innerHeight;
}
//#part placeLabels
// A story may fade labels itself (the airports: behind the globe): labelFade(null) once a frame gives what it needs (fc),
// labelFade(L, fc) a label's factor; without it every label is as alphaOf says. And labelEnd(), px, where something stands at
// the window's right (the film layer's ladder of sizes): a label that would lie over it stands to the left of its point. A
// label with mid stands over the middle of its point, not beside it. The rows are kept (no arrays a frame)
const _lvis = [], _lrow = [], _lbox = [], _lvisBy = (p, q) => p[2] - q[2];
function placeLabels(list, alphaOf) {
  _placed.length = 0; _lvis.length = 0;
  const W = window.innerWidth, H = window.innerHeight, fade = typeof labelFade === 'function', fc = fade ? labelFade(null) : null;
  if (LRECT.f !== (window.__frames || 0)) labelRead();
  const pr = LRECT.pr, barTop = LRECT.bar, end = typeof labelEnd === 'function' ? labelEnd() : Infinity;
  for (const L of list) {
    let o = alphaOf(L), x = 0, y = 0;
    if (fade && o > 0.001) o *= labelFade(L, fc);
    o = Math.round(o * 100) / 100;
    if (o > 0) {
      labelPos(L, _v).applyMatrix4(GL.world.matrixWorld).project(GL.camera);
      if (_v.z > 1 || Math.abs(_v.x) > 1.2 || Math.abs(_v.y) > 1.2) o = 0;
    }
    if (o > 0) {
      // (on a narrow screen a label's long rest is left out: the panel says it, and the scene there is small)
      if (L.nar !== !GL.wide) { L.nar = !GL.wide; const sx = L.el.querySelector('.sx'); if (sx) sx.style.display = L.nar ? 'none' : ''; L.w = 0; }
      if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
      const sx = (_v.x * 0.5 + 0.5) * W;
      x = sx + (L.mid ? -L.w / 2 : 9); y = (-_v.y * 0.5 + 0.5) * H - 11;
      if (x + L.w > end - 8) x = Math.min(sx - 9, end - 8) - L.w;
      if (pr.width && y + L.h > pr.top && y < pr.bottom && x < pr.right + 6) {
        // a point just beside the panel keeps its label next to the panel; one behind it shows none
        if (GL.wide && sx > pr.right - 40) x = pr.right + 6; else o = 0;
      }
      if (y + L.h > barTop - 4 || y < 50) o = 0;
      x = Math.max(6, Math.min(x, W - L.w - 6));
    }
    if (o !== L.o) { L.el.style.opacity = o; L.o = o; }
    if (o <= 0) continue;
    const r = _lrow[_lvis.length] || (_lrow[_lvis.length] = [null, 0, 0]);
    r[0] = L; r[1] = x; r[2] = y; _lvis.push(r);
  }
  _lvis.sort(_lvisBy);
  for (const r of _lvis) {
    const L = r[0], x = r[1];
    let y = r[2];
    for (let pass = 0; pass < 6; pass++) {
      let hit = null;
      for (const b of _placed) if (x < b[0] + b[2] && b[0] < x + L.w && y < b[1] + b[3] && b[1] < y + L.h) { hit = b; break; }
      if (!hit) break;
      y = hit[1] + hit[3] + 2;
    }
    const b = _lbox[_placed.length] || (_lbox[_placed.length] = [0, 0, 0, 0]);
    b[0] = x; b[1] = y; b[2] = L.w; b[3] = L.h; _placed.push(b);
    L.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    r[0] = null;
  }
}

//#part curCh
// ------------------------------------------------------------ panel update --
let curCh = null;
//#part updateStoryDOM
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1], turned = c !== curCh;
  if (turned) {
    ST.items.forEach(it => it.sec.classList.toggle('on', it.ch === c));
    curCh = c;
    $('#panel').scrollTop = 0;
  }
  const it = ST.items.find(x => x.ch === c);
  let fresh = null;
  for (const e of it.els) {
    const o = Math.round(fadeVal(t, e.at, e.out, 0.6) * 100) / 100;
    // (the newest line: one that has just appeared, or of a chapter jumped into, the last one on show)
    if (o > 0 && (turned || e.o <= 0) && !e.el.classList.contains('credits')) fresh = e.el;
    if (o !== e.o) {
      e.el.style.opacity = o; e.o = o; e.el.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }
  // on a short (phone) panel, scroll just far enough that a line that has just appeared is not below the fold
  if (fresh) {
    const p = $('#panel'), pr = p.getBoundingClientRect(), over = fresh.getBoundingClientRect().bottom - (pr.bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) {
      // (a chapter's heading is shown whole or scrolled out of sight, never cut in half)
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = pr.top + p.clientTop + over;
      p.scrollTo({ top: p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), behavior: 'smooth' });
    }
  }
  if (c === CH[0]) {   // (the first chapter's title arc, where it has one)
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
}

//#part trackHTML
// ------------------------------------------------------------- timeline UI --
function trackHTML() {
  const tr = $('#track');
  tr.innerHTML = '<div class="rail"></div><div class="done"></div>' + CH.slice(1).map(c =>
    `<div class="tick" data-k="${c.key}" style="left:${(100 * c.na / T_END).toFixed(2)}%"></div><div class="name" data-k="${c.key}" style="left:${(100 * c.na / T_END).toFixed(2)}%">${c.name}</div>`).join('') + '<div class="knob"></div>';
  tr.setAttribute('aria-valuemax', Math.round(T_END));
}
//#part buildTimeline
// (the track's ticks and names: trackHTML, the story's own where it makes them again)
function buildTimeline() {
  const tr = $('#track');
  trackHTML();
  const seekAt = ev => {
    const r = tr.getBoundingClientRect();
    APP.seek(clamp((ev.clientX - r.left) / r.width, 0, 1) * T_END);
  };
  let drag = false;
  tr.addEventListener('pointerdown', ev => { drag = true; tr.setPointerCapture(ev.pointerId); seekAt(ev); });
  tr.addEventListener('pointermove', ev => { if (drag) seekAt(ev); });
  tr.addEventListener('pointerup', () => { drag = false; });
  tr.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowRight') { APP.seek(APP.t + 5); ev.preventDefault(); }
    if (ev.key === 'ArrowLeft') { APP.seek(APP.t - 5); ev.preventDefault(); }
  });
  $('#play').addEventListener('click', () => APP.togglePlay());
  // slideshow: Next and this story's switch, in the shell's row at the foot of the panel (an older shell has none)
  if ($('#slides')) { $('#btnNext').addEventListener('click', slideNext); $('#btnSlides').addEventListener('click', slideToggle); }
  if ($('#btnNextBar')) $('#btnNextBar').addEventListener('click', slideNext);   // Next beside Play (phones)
}
//#part ICON_PLAY
const ICON_PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg>';
//#part ICON_PAUSE
const ICON_PAUSE = '<svg viewBox="0 0 16 16"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/></svg>';
//#part lastTick
let lastTick = -1;
//#part updateTimeline
function updateTimeline(t, playing) {
  const p = (100 * t / T_END).toFixed(2);
  if (p !== lastTick) {
    $('#track .done').style.width = p + '%';
    $('#track .knob').style.left = p + '%';
    const m = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    $('#clock').textContent = m(t) + ' / ' + m(T_END);
    const c = CH.find(c => t >= c.na && t < c.nb) || CH[CH.length - 1], tr = $('#track'), now = String(Math.round(t)), say = c.name + ', ' + m(+now) + ' / ' + m(T_END);
    // (a screen reader's: the second, and in words the chapter on show, whose name a phone's bar does not show)
    if (tr.getAttribute('aria-valuetext') !== say) { tr.setAttribute('aria-valuenow', now); tr.setAttribute('aria-valuetext', say); }
    document.querySelectorAll('#track .name').forEach(n => n.classList.toggle('cur', n.dataset.k === c.key));
    lastTick = p;
  }
  const want = playing ? 'pause' : 'play';
  const btn = $('#play');
  if (btn.dataset.s !== want) { btn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY; btn.dataset.s = want; btn.setAttribute('aria-label', playing ? 'Pause' : 'Play'); }
  slideDOM();
}

//#part buildDefaults
// (DEF_MORE: params of the engine's own beside the sets'; LOG: params tweened on a log scale, the story's and the sets')
function buildDefaults() {
  for (const k of SET_ORDER) Object.assign(DEF, GL.sets[k].params);
  for (const k of SET_ORDER) DEF[k + '_a'] = 0;
  Object.assign(DEF, DEF_MORE);
  for (const k of SET_ORDER) for (const n of GL.sets[k].log || []) LOG.add(n);
  DEFK.length = 0; DEFK.push(...Object.keys(DEF));
}
//#part MORPH
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
//#part buildCamera
// camera waypoints: [t, az, el, dist, tx, ty, tz, ease, set, narrow factor, FIT's target shift (, LOW's two)]; 'spin'
// segments turn at a steady pace.
// When the story hands over from one set to another, the new set is turned about its
// vertical axis so that its first view starts where the camera already is: a crossfade
// never swings the camera round. The set keeps that turn while it is on show (setYaw).
function buildCamera(wp) {
  wp.sort((x, y) => x[0] - y[0]);
  const turn = (w, deg) => {
    const r = deg * D2R, x = w[4], z = w[6], f = w[10], fx = f[0], fz = f[2];
    w[1] += deg; w[4] = x * Math.cos(r) + z * Math.sin(r); w[6] = -x * Math.sin(r) + z * Math.cos(r);
    f[0] = fx * Math.cos(r) + fz * Math.sin(r); f[2] = -fx * Math.sin(r) + fz * Math.cos(r);   // (the shift turns with it)
  };
  ST.yaw = [];
  let cur = null, prevAz = null;
  for (const w of wp) {
    if (!cur || w[8] !== cur.k) {
      const d = prevAz === null ? 0 : ((prevAz - w[1]) % 360 + 540) % 360 - 180;
      // (a set that the one before turns into, MORPH, takes its turn: the things of the one fly to the other's places)
      cur = { k: w[8], t0: w[0], c: cur && MORPH[w[8]] === cur.k ? cur.c : Math.abs(d) > 40 ? d : 0 };
      ST.yaw.push(cur);
    }
    turn(w, cur.c);
    prevAz = w[1];
  }
  // keep turning the short way round between views
  let prev = null;
  ST.wp = wp.map(w => {
    let az = w[1];
    if (prev !== null) az += 360 * Math.round((prev - az) / 360);
    prev = az;
    return [w[0], az, w[2], w[3], w[4], w[5], w[6], w[7], w[9] || 1, ...w.slice(10)];
  });
}
//#part buildSetLabels
function buildSetLabels() {
  for (const k of SET_ORDER) for (const L of GL.sets[k].labels || []) {
    // (a label's text may be a function: it follows what the set shows, and the pass story's language, see labelText)
    const fn = typeof L.text === 'function' ? L.text : null, [b, r] = fn ? fn() : L.text;
    LBL.sets.push({ kind: 'set', el: labelEl(`<b>${esc(b)}</b>${sfxSpan(r)}`, L.cls), set: k, at: L.at, alpha: L.alpha, minor: !!L.minor, o: -1,
      fn, tx: fn ? b + '|' + r : '', none: !b && !r, cls: L.cls, warm: L.warm });   // (warm(S): it will show soon, made ahead in a headset, xrUpdate)
  }
}
//#part setLabelAlpha~2
// a set label shows as far as its set is in and its own rule allows
// (labels a set marks as minor give way on narrow screens)
const setLabelAlpha = (L, S) => {
  const a = S[L.sa || (L.sa = L.set + '_a')] || 0;   // (the key kept: a string made a label a frame, M5)
  if (a < 0.5 || (L.minor && !GL.wide && !XR.on)) return 0;
  const v = (2 * a - 1) * clamp(L.alpha ? L.alpha(S) : 1, 0, 1);
  if (v > 0) labelText(L);
  return L.none ? 0 : v;
};
//#part f2
const f2 = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
//#part LOW1
const LOW1 = [1, 0];
//#part lowOf
const lowOf = (k, name) => (LOW[k] && LOW[k][name]) || LOW1;
//#part pct
const pct = v => (Number.isFinite(+v) ? `${Math.round(100 * v)} %` : '–');
//#part pct~2
const pct = v => (Number.isFinite(+v) ? `${+v}%` : '–');   // (a share given in per cent)
//#part inkCol
// colours as text on the HTML panel, which is light in the light theme: a colour mixed with the panel's ink (darker on
// a light panel, lighter on a dark one). The headset's panel is dark: its canvas twin takes the colour itself (data-col).
const inkCol = c => `color-mix(in srgb, ${c} 55%, var(--ink))`;
//#part storyView
function storyView(t) {
  const wp = ST.wp, end = w => [w[1], w[2], w[3], w[4], w[5], w[6], w[8], ...w[9], ...w[10]];
  if (t <= wp[0][0]) return end(wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const p = wp[i - 1], q = wp[i], x = q[0] > p[0] ? (q[7] === 'spin' ? spinEase : smoothSeg)(t - p[0], q[0] - p[0]) : 1, f = p[9], g = q[9], l = p[10], m = q[10];
      return [p[1] + (q[1] - p[1]) * x, p[2] + (q[2] - p[2]) * x, Math.exp(Math.log(p[3]) + (Math.log(q[3]) - Math.log(p[3])) * x),
        p[4] + (q[4] - p[4]) * x, p[5] + (q[5] - p[5]) * x, p[6] + (q[6] - p[6]) * x, p[8] + (q[8] - p[8]) * x,
        f[0] + (g[0] - f[0]) * x, f[1] + (g[1] - f[1]) * x, f[2] + (g[2] - f[2]) * x, l[0] + (m[0] - l[0]) * x, l[1] + (m[1] - l[1]) * x];
    }
  }
  return end(wp[wp.length - 1]);
}

//#part standW
// ST.stand: [t0, t1, t2, t3], in over t0..t1 and out over t2..t3 (story time)
const standW = t => ST.stand.reduce((w, [t0, t1, t2, t3]) => Math.max(w, Math.min(smooth((t - t0) / (t1 - t0)), smooth((t3 - t) / (t3 - t2)))), 0);
//#part labelText
// a label whose text is a function (a count, an age, a pick, a share, an angle ...) is read again while it shows and
// redrawn when it changes: the HTML label, and the headset's sprite (dropped, so it is made again)
function labelText(L) {
  if (!L.fn) return;
  const now = performance.now();
  if (L.tx && now - (L.tt || 0) < 100) return;   // (read at most ten times a second)
  L.tt = now;
  const [b, r] = L.fn(), s = b + '|' + r;
  if (s === L.tx) return;
  L.tx = s; L.none = !b && !r;
  L.el.innerHTML = `<b>${esc(b)}</b>${sfxSpan(r)}`;
  L.w = 0; L.nar = undefined; labelRedraw(L);
}
//#part buildCamera~3
// camera waypoints: [t, az, el, dist, tx, ty, tz, ease, set]; 'spin' segments turn at a steady pace.
// When the story hands over from one set to another, the new set is turned about its
// vertical axis so that its first view starts where the camera already is: a crossfade
// never swings the camera round. The set keeps that turn while it is on show (setYaw).
function buildCamera(wp) {
  wp.sort((x, y) => x[0] - y[0]);
  const turn = (w, deg) => {
    const r = deg * D2R, x = w[4], z = w[6];
    w[1] += deg; w[4] = x * Math.cos(r) + z * Math.sin(r); w[6] = -x * Math.sin(r) + z * Math.cos(r);
  };
  ST.yaw = [];
  let cur = null, prevAz = null;
  for (const w of wp) {
    if (!cur || w[8] !== cur.k) {
      const d = prevAz === null ? 0 : ((prevAz - w[1]) % 360 + 540) % 360 - 180;
      cur = { k: w[8], t0: w[0], c: Math.abs(d) > 40 ? d : 0 };
      ST.yaw.push(cur);
    }
    turn(w, cur.c);
    prevAz = w[1];
  }
  // keep turning the short way round between views
  let prev = null;
  ST.wp = wp.map(w => {
    let az = w[1];
    if (prev !== null) az += 360 * Math.round((prev - az) / 360);
    prev = az;
    return [w[0], az, w[2], w[3], w[4], w[5], w[6], w[7]];
  });
}
//#part setYaw
// the turn a set has at story time t: that of its latest stay on show (it starts fading in a little before its first view)
// (sets in one frame share one turn: FRAME)
function setYaw(k, t) {
  let c = 0;
  const f = frameOf(k);
  for (const y of ST.yaw) if (y.k === f && y.t0 - 6 <= t) c = y.c;
  return c;
}
//#part storyCam~2
function storyCam(t) {
  const wp = ST.wp;
  if (t <= wp[0][0]) return wp[0].slice(1, 7);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const p = wp[i - 1], q = wp[i], x = q[0] > p[0] ? (q[7] === 'spin' ? spinEase : smoothSeg)(t - p[0], q[0] - p[0]) : 1;
      return [p[1] + (q[1] - p[1]) * x, p[2] + (q[2] - p[2]) * x, Math.exp(Math.log(p[3]) + (Math.log(q[3]) - Math.log(p[3])) * x),
        p[4] + (q[4] - p[4]) * x, p[5] + (q[5] - p[5]) * x, p[6] + (q[6] - p[6]) * x];
    }
  }
  return wp[wp.length - 1].slice(1, 7);
}

//#part buildSetLabels~2
function buildSetLabels() {
  for (const k of SET_ORDER) for (const L of GL.sets[k].labels || []) {
    const [b, r] = L.text;
    LBL.sets.push({ kind: 'set', el: labelEl(`<b>${esc(b)}</b>${esc(r || '')}`, L.cls), set: k, at: L.at, alpha: L.alpha, minor: !!L.minor, o: -1 });
  }
}
//#part placeLabels~2
function placeLabels(list, alphaOf) {
  _placed.length = 0;
  const vis = [], W = window.innerWidth, H = window.innerHeight;
  if (LRECT.f !== (window.__frames || 0)) labelRead();
  const pr = LRECT.pr, barTop = LRECT.bar;
  for (const L of list) {
    let o = Math.round(alphaOf(L) * 100) / 100, x = 0, y = 0;
    if (o > 0) {
      labelPos(L, _v).applyMatrix4(GL.world.matrixWorld).project(GL.camera);
      if (_v.z > 1 || Math.abs(_v.x) > 1.2 || Math.abs(_v.y) > 1.2) o = 0;
    }
    if (o > 0) {
      if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
      const sx = (_v.x * 0.5 + 0.5) * W;
      x = sx + 9; y = (-_v.y * 0.5 + 0.5) * H - 11;
      if (pr.width && y + L.h > pr.top && y < pr.bottom && x < pr.right + 6) {
        // a point just beside the panel keeps its label next to the panel; one behind it shows none
        if (GL.wide && sx > pr.right - 40) x = pr.right + 6; else o = 0;
      }
      if (y + L.h > barTop - 4 || y < 50) o = 0;
      x = Math.min(x, W - L.w - 6);
    }
    if (o !== L.o) { L.el.style.opacity = o; L.o = o; }
    if (o <= 0) continue;
    vis.push([L, x, y]);
  }
  vis.sort((p, q) => p[2] - q[2]);
  for (const [L, x, y0] of vis) {
    let y = y0;
    for (let pass = 0; pass < 6; pass++) {
      const hit = _placed.find(r => x < r[0] + r[2] && r[0] < x + L.w && y < r[1] + r[3] && r[1] < y + L.h);
      if (!hit) break;
      y = hit[1] + hit[3] + 2;
    }
    _placed.push([x, y, L.w, L.h]);
    L.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
}

//#part updateStoryDOM~2
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1], turned = c !== curCh;
  if (turned) {
    ST.items.forEach(it => it.sec.classList.toggle('on', it.ch === c));
    curCh = c;
    $('#panel').scrollTop = 0;
  }
  const it = ST.items.find(x => x.ch === c);
  let fresh = null;
  for (const e of it.els) {
    const o = Math.round(fadeVal(t, e.at, e.out, 0.6) * 100) / 100;
    // (the newest line: one that has just appeared, or of a chapter jumped into, the last one on show)
    if (o > 0 && (turned || e.o <= 0) && !e.el.classList.contains('credits')) fresh = e.el;
    if (o !== e.o) {
      e.el.style.opacity = o; e.o = o; e.el.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }
  // on a short (phone) panel, scroll just far enough that a line that has just appeared is not below the fold
  if (fresh) {
    const p = $('#panel'), pr = p.getBoundingClientRect(), over = fresh.getBoundingClientRect().bottom - (pr.bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) {
      // (a chapter's heading is shown whole or scrolled out of sight, never cut in half)
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = pr.top + p.clientTop + over;
      p.scrollTo({ top: p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), behavior: 'smooth' });
    }
  }
  if (c === CH[0]) {   // (the first chapter's title arc, where it has one)
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
}

//#part chapterSections
  // (slice P1-5, a block taken inside buildStory where the story's html, one chapter's panel text a key, is written: the
  // story panel's sections, one a chapter in CH's order; its line at column 0, //#use chapterSections, or the group @chapters)
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
//#part chapterItems
  // (slice P1-5, a block taken inside buildStory after the sections are written: each chapter's elements with a data-at,
  // shown from c.a + data-at until c.a + data-out, else until the chapter's end, the last chapter's never; ST.items)
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });
//#part cam
  // (slice P1-5, a block taken inside buildStory after the story's const wp = []: cam(t, set, view, spin, ease, nudge)
  // puts a camera waypoint on wp for buildCamera, a set's named view turned by spin degrees and nudged, with the set's
  // frame, its narrow factor and its fit; a story with more in each waypoint (lowOf, a time scale) writes its own. It
  // reads view, frameOf, narrowOf and fitShift as every built story has them, with no typeof: a story without one writes
  // its own)
  // a camera waypoint at time t: a set's named view, turned by spin degrees, optionally nudged
  const cam = (t, k, name, spin, ease, nudge) => {
    const v = view(k, name);
    v[0] += spin || 0;
    if (nudge) for (let i = 0; i < nudge.length; i++) v[i] += nudge[i] || 0;
    wp.push([t, ...v, ease, frameOf(k), narrowOf(k, name), fitShift(k, name)]);
  };
//#part TL_KINDS
// ================================================== the timeline as data ==
// (step 16, slice P1-9; tools/engine/SPEC.md, "The timeline as data") A story's chapters and timed changes as data, in the
// form of a studio sequence's events { t, on, what, ... } on story time (seconds): src/timeline.json, which the build
// pastes as TIMELINE with its fingerprint (fp; tools/engine/story.mjs, tools/engine/timeline.mjs). Each kind: the fields
// after t, on and what, in the order they are written (f), those it must have (need), the lane it names where it has one
// (lane: on is that word), and the fields that may name a value the story's code gives (val: '$L1' is tlRun's vals.L1).
// show and hide are the studio's own kinds (a set fades in or out, as a studio item is shown or hidden); the others are the
// story's own, as the studio has no param, camera, story label, panel line or sound effect of the shell's to act on
const TL_KINDS = {
  show: { f: ['dur'] },                                                         // a set (on) fades in over dur (1 s unsaid)
  hide: { f: ['dur'] },                                                         // and out
  ramp: { f: ['dur', 'from', 'to'], need: ['dur', 'from', 'to'], val: ['from', 'to'] },   // a param (on) eased over dur
  key: { f: ['v'], need: ['v'], val: ['v'] },                                   // a param's key at t
  jump: { f: ['from', 'to'], need: ['from', 'to'], val: ['from', 'to'] },       // a step param: from until 0.01 s before t, then to
  cam: { lane: 'camera', f: ['set', 'view', 'spin', 'ease', 'nudge'], need: ['set'], val: ['spin'] },   // a camera waypoint (cam)
  // a globe story's camera waypoint (@globecam, globeCam): a globe view by name (view: GLOBE.views) or given (ll: [lat, lon,
  // height, tilt, heading]), one of them; way 'east': on eastward from the waypoint before, else the short way round
  globe: { lane: 'camera', f: ['view', 'll', 'way'], one: ['view', 'll'] },
  label: { lane: 'labels', f: ['set', 'at', 'html', 'dur', 'cls'], need: ['set', 'at', 'html', 'dur'] },   // a story label
  line: { lane: 'panel', f: ['line', 'dur'], need: ['line'] },                  // a panel line (data-line) from t, for dur or to its chapter's end
  cue: { lane: 'sound', f: ['name', 'set', 'at', 'opt'], need: ['name'] },      // a sound effect of the shell's (sfxCue)
};
//#part tlNorm
// an event list checked and put in its one form, the story's, the studio's and bake's alike (tools/engine/timeline.mjs runs
// this part in Node): { ev, bad }: ev the good events in time order (ties as given), each a new object with its fields in
// TL_KINDS' order, t and dur to the millisecond; bad [{ i, why }] each event left out (i: its place in the list; past
// 5000 events each further one). names: a Set of the value names the story gives (absent: any name). trust: absent for
// the story's own data; for a copy's events (tlApply, bake), a Set of the label words the story's own events hold, and any
// other label's words are cut down to text with <b>, <i> and <br> (a copy is anyone's who may write to the relay: its
// words never bring markup or script into the page that plays it)
function tlNorm(list, names, trust) {
  const ev = [], bad = [], num = x => typeof x === 'number' && isFinite(x), r3 = x => Math.round(x * 1000) / 1000, MAX = 5000;
  const plain = h => h.split(/(<\/?[bi]>|<br\s*\/?>)/i).map((p, k) => (k % 2 ? (/^<br/i.test(p) ? '<br>' : p.toLowerCase())
    : p.replace(/&(?!(?:#\d{1,7}|#[xX][0-9a-fA-F]{1,6}|[A-Za-z][A-Za-z0-9]{1,31});)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'))).join('');
  const val = x => num(x) || (typeof x === 'string' && /^\$[A-Za-z_]\w{0,39}$/.test(x) && (!names || names.has(x.slice(1))));
  const word = (x, re) => typeof x === 'string' && x.length > 0 && x.length <= 60 && re.test(x);
  const ok = (K, f, x) => (f === 'dur' ? num(x) && x >= 0 && x <= 36000 : (K.val || []).includes(f) ? val(x)
    : f === 'set' || f === 'view' || f === 'name' ? word(x, /^[\w-]+$/) : f === 'cls' ? word(x, /^[\w -]+$/) : f === 'line' ? word(x, /^[\w.-]+$/)
    : f === 'ease' ? x === 'spin' : f === 'nudge' ? Array.isArray(x) && x.length <= 12 && x.every(num)
    : f === 'll' ? Array.isArray(x) && x.length >= 3 && x.length <= 5 && x.every(num) && x[2] > 0 : f === 'way' ? x === 'east'
    : f === 'at' ? word(x, /^[\w.-]+$/) || (Array.isArray(x) && x.length === 3 && x.every(num))
    : f === 'html' ? typeof x === 'string' && x.length <= 2000
    : f === 'opt' ? !!x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length <= 12 && Object.values(x).every(v => num(v) || typeof v === 'boolean' || (typeof v === 'string' && v.length <= 60))
    : false);
  (Array.isArray(list) ? list : []).forEach((e, i) => {
    const no = why => { bad.push({ i, why }); };
    if (i >= MAX) return no(`more than ${MAX} events`);
    if (!e || typeof e !== 'object' || Array.isArray(e)) return no('not an event');
    if (!Object.prototype.hasOwnProperty.call(TL_KINDS, e.what)) return no(`what: ${JSON.stringify(e.what)} is none of ${Object.keys(TL_KINDS).join(', ')}`);
    const K = TL_KINDS[e.what], on = e.on === undefined && K.lane ? K.lane : e.on;
    if (!num(e.t) || e.t < 0 || e.t > 36000) return no('t: not a time of the story (0 to 36000 s)');
    if (K.lane ? on !== K.lane : !(typeof on === 'string' && /^[A-Za-z_]\w{0,59}$/.test(on))) return no(K.lane ? `on: ${K.lane} for a ${e.what}` : `on: a ${e.what === 'show' || e.what === 'hide' ? 'set' : 'param'}`);
    const extra = Object.keys(e).filter(k => !['t', 'on', 'what', 'note'].includes(k) && !K.f.includes(k));
    if (extra.length) return no(`${extra.join(', ')}: no field${extra.length > 1 ? 's' : ''} of a ${e.what}`);
    const miss = (K.need || []).filter(f => e[f] === undefined);
    if (miss.length) return no(`${miss.join(', ')}: missing`);
    const r = { t: r3(e.t), on, what: e.what };
    for (const f of K.f) {
      const x = f === 'dur' && e.dur === undefined && (e.what === 'show' || e.what === 'hide') ? 1 : e[f];
      if (x === undefined) continue;
      if (!ok(K, f, x)) return no(`${f}: ${String(JSON.stringify(x)).slice(0, 60)} is not one`);
      r[f] = f === 'dur' ? r3(x) : Array.isArray(x) ? x.slice() : f === 'opt' ? Object.assign({}, x) : x;
    }
    if (K.one && K.one.filter(f => r[f] !== undefined).length !== 1) return no(`${K.one.join(' or ')}: one of them`);
    if (e.note !== undefined) { if (typeof e.note !== 'string' || e.note.length > 200) return no('note: words, at most 200'); r.note = e.note; }
    if (trust && r.what === 'label' && !trust.has(r.html)) r.html = plain(r.html);
    ev.push([r, i]);
  });
  return { ev: ev.sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).map(x => x[0]), bad };
}
//#part tlChapters
// the chapters from the timeline's data (const CH = tlChapters(); a copy of each, as CH writes them)
const tlChapters = () => TIMELINE.chapters.map(c => ({ key: c.key, name: c.name, a: c.a, b: c.b }));
//#part TLX
// what tlRun was given and what it has built: the story's own events (own) and those built now (cur; sig: as text), the
// values and code it was given, buildStory's wp and cam, the story panel's lines by name (lines: name -> { e, it })
const TLX = { own: null, cur: null, sig: '', vals: {}, code: null, wp: null, cam: null, lines: new Map() };
//#part tlLines
// the story panel's lines the data times (data-line="<name>" on an element, in place of data-at and data-out): each put among
// its chapter's timed elements (ST.items, after chapterItems) in the panel's order, data-at set for the shell's readers of
// the panel (its value unread), hidden until an event times it (a line no event names never shows)
function tlLines() {
  TLX.lines = new Map();
  for (const it of ST.items) {
    const was = new Map(it.els.map(x => [x.el, x]));
    it.els = Array.from(it.sec.querySelectorAll('[data-at], [data-line]')).map(el => {
      let x = was.get(el);
      if (el.dataset.line) {
        if (!x) { x = { el, at: Infinity, out: Infinity, o: -1 }; el.setAttribute('data-at', ''); }
        TLX.lines.set(el.dataset.line, { e: x, it });
      }
      return x;
    }).filter(Boolean);
  }
}
//#part tlCheck
// the events whose set, param, point or line the story has (no(i, why) told of each other one; a point named by its word,
// at, is one of its set's anchors, a point the set labels itself or one its point(at) names; a globe event's view is one of
// GLOBE.views, in a story that takes @globecam)
function tlCheck(ev, no) {
  const set = k => Object.prototype.hasOwnProperty.call(GL.sets, k) && !!GL.sets[k], own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
  const pt = e => (typeof e.at !== 'string' || e.set === undefined || own(GL.sets[e.set].anchors, e.at) || (GL.sets[e.set].labels || []).some(L => L.at === e.at)
    || (GL.sets[e.set].point && GL.sets[e.set].point(e.at)) ? '' : `no point ${e.at} of set ${e.set}`);
  return ev.filter((e, i) => {
    const w = e.what, why = w === 'show' || w === 'hide' ? (set(e.on) ? '' : `no set ${e.on}`) : w === 'ramp' || w === 'key' || w === 'jump' ? (Object.prototype.hasOwnProperty.call(DEF, e.on) ? '' : `no param ${e.on}`)
      : w === 'cam' ? (set(e.set) ? '' : `no set ${e.set}`) : w === 'label' ? (set(e.set) ? pt(e) : `no set ${e.set}`) : w === 'cue' ? (e.set === undefined ? '' : set(e.set) ? pt(e) : `no set ${e.set}`)
      : w === 'line' ? (TLX.lines.has(e.line) ? '' : `no panel line data-line="${e.line}"`)
      : w === 'globe' ? (typeof globeCam !== 'function' ? 'no globe camera (@globecam)' : e.view !== undefined && !own(GLOBE.views, e.view) ? `no globe view ${e.view} (GLOBE.views)` : '') : '';
    if (why) no(i, why);
    return !why;
  });
}
//#part tlBuild
// the timeline built from events ev (tlNorm's and tlCheck's): what a build makes is made again (every key of TR, buildStory's
// waypoints, the sound cues and spans, the story labels, the lines' times), the data's start values keyed at 0, each event as
// the story's call for it, then the story's own code, the tracks sorted and the camera built
function tlBuild(ev) {
  const V = TLX.vals, v = x => (typeof x === 'string' ? V[x.slice(1)] : x);
  for (const n in TR) delete TR[n];
  TLX.wp.length = 0; SFXQ.cues.length = 0; SFXQ.spans.length = 0;
  for (const L of ST.labels) { if (L.el && L.el.parentNode) L.el.parentNode.removeChild(L.el); if (typeof dropSprite === 'function') dropSprite(L); }
  ST.labels.length = 0;
  for (const L of TLX.lines.values()) { L.e.at = Infinity; L.e.out = Infinity; }
  TLX.cur = ev;
  const st = TIMELINE.start || {};
  for (const n in st) { const x = v(st[n]); if (Object.prototype.hasOwnProperty.call(DEF, n) && typeof x === 'number' && isFinite(x)) key(n, 0, x); }
  for (const e of ev) {
    const w = e.what;
    if (w === 'show' || w === 'hide') ramp(e.on + '_a', e.t, e.t + e.dur, w === 'show' ? 0 : 1, w === 'show' ? 1 : 0);
    else if (w === 'ramp') ramp(e.on, e.t, e.t + e.dur, v(e.from), v(e.to));
    else if (w === 'key') key(e.on, e.t, v(e.v));
    else if (w === 'jump') { key(e.on, e.t - 0.01, v(e.from)); key(e.on, e.t, v(e.to)); }
    else if (w === 'globe') globeCam(TLX.wp, e.t, e.view !== undefined ? GLOBE.views[e.view] : e.ll, e.way);
    else if (w === 'cam') TLX.cam(e.t, e.set, e.view || 'default', e.spin === undefined ? 0 : v(e.spin), e.ease, e.nudge);
    else if (w === 'label') label(e.set, e.at, e.html, e.t, e.t + e.dur, e.cls);
    else if (w === 'cue') sfxCue(e.t, e.name, e.set, e.at, e.opt ? Object.assign({}, e.opt) : undefined);
    else if (w === 'line') {
      const L = TLX.lines.get(e.line), c = L.it.ch;
      L.e.at = e.t; L.e.out = e.dur !== undefined ? e.t + e.dur : c === CH[CH.length - 1] ? Infinity : c.b - 0.05;
    }
  }
  if (TLX.code) TLX.code();
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(TLX.wp);
}
//#part tlRun
// buildStory's timed changes from the data (TIMELINE) and the story's own timed code: tlRun(wp, cam, vals, code) after
// const wp = [], cam and the story panel's chapters (vals: the values the data names, '$L1' is vals.L1; code: the story's
// timed calls that work their times or values out, run after the data's events and again with a copy's, tlAt giving them
// an event as built). Everything timed is made here: a key, waypoint, sound cue or story label made before it would be lost
// when a copy builds a timeline of its own (tlApply), so it says so where a test sees it, as it does of an event it leaves out
function tlRun(wp, cam, vals, code) {
  Object.assign(TLX, { wp, cam, vals: vals || {}, code: code || null });
  if (Object.keys(TR).length || wp.length || SFXQ.cues.length || SFXQ.spans.length || ST.labels.length) console.error('tlRun: keys, waypoints, sound cues or story labels were made before it, which a copy that builds a timeline of its own would lose: make them in its code (tools/engine/SPEC.md, "The timeline as data")');
  tlLines();
  const n = tlNorm(TIMELINE.ev, new Set(Object.keys(TLX.vals)));
  for (const b of n.bad) console.error(`src/timeline.json: event ${b.i} left out: ${b.why}`);
  TLX.own = tlCheck(n.ev, (i, why) => console.error(`src/timeline.json: the ${n.ev[i].what} at ${n.ev[i].t} s left out: ${why}`));
  const st = TIMELINE.start || {};
  for (const p in st) {
    const x = typeof st[p] === 'string' ? TLX.vals[st[p].slice(1)] : st[p];
    if (!Object.prototype.hasOwnProperty.call(DEF, p)) console.error(`src/timeline.json: start ${p} left out: no param ${p}`);
    else if (typeof x !== 'number' || !isFinite(x)) console.error(`src/timeline.json: start ${p} left out: ${JSON.stringify(st[p])} is no number the story gives (tlRun's vals)`);
  }
  const timed = new Set(TLX.own.filter(e => e.what === 'line').map(e => e.line));
  for (const L of TLX.lines.keys()) if (!timed.has(L)) console.warn(`src/timeline.json: no event times the panel line data-line="${L}": it never shows`);
  TLX.sig = JSON.stringify(TLX.own);
  tlBuild(TLX.own);
}
//#part tlAt
// an event on lane on as the timeline is built now (the story's own or a copy's), null when it has none: the story's code
// reads the times it follows from it (hello's shortcuts snap as the ring_rw ramp from 0 to $L1 passes each link's level).
// m: an object of fields the event has (tlAt('ring_rw', { from: 0, to: '$L1' }): the first such in time order), which a
// retime cannot change (the studio's Timing moves an event and sets its length only); or a number, the m-th event on the
// lane in time order (0 when absent), which follows a retime only while the lane's events keep their order
const tlAt = (on, m) => (TLX.cur || []).filter(e => e.on === on && (!m || typeof m !== 'object' || Object.keys(m).every(k => e[k] === m[k])))[typeof m === 'number' ? m : 0] || null;
//#part tlApply
// a copy's timeline (its arrangement's timeline: { v, from, ev }, written by the studio's lane view) built in place of the
// story's own, or the story's own back (T absent): true when it built one (arrApply then takes the story's own afresh). One
// whose from is not this story's TIMELINE.fp (the story's data changed since) is dropped ('timeline'), as is each of its
// events the story cannot build ('timeline:<i>'); the same events as built now build nothing. A label's words that are not
// one of the story's own labels' are cut down to text with <b>, <i> and <br> (tlNorm's trust)
function tlApply(T, drop) {
  if (!TLX.own) return false;
  let ev = TLX.own;
  if (T !== undefined && T !== null) {
    if (typeof T !== 'object' || Array.isArray(T) || T.from !== TIMELINE.fp || !Array.isArray(T.ev)) drop.push('timeline');
    else {
      const n = tlNorm(T.ev, new Set(Object.keys(TLX.vals)), new Set(TLX.own.filter(e => e.what === 'label').map(e => e.html)));
      for (const b of n.bad) drop.push('timeline:' + b.i);
      ev = tlCheck(n.ev, i => drop.push('timeline:' + i));
    }
  }
  const sig = JSON.stringify(ev);
  if (sig === TLX.sig) return false;
  TLX.sig = sig;
  tlBuild(ev);
  return true;
}
//#part tlNarration
// the narration's timing as data (the airports pilot, 7 December 2026; tools/engine/SPEC.md, "The narration as data"): the
// timeline file's narration, which the build pastes into TIMELINE, as the story's NARRATION_SYNC ([time in the recording,
// story time] pairs: storyT, narrT, T_END) and NARRATION_ENDS (where each chapter's words end in the recording, seconds by
// chapter key: slideVoice), in place of the tables narrate.mjs writes into a story's code. Copies of their own: a copy's
// arrangement changes them in place (arrApply), TIMELINE stays as the build pasted it
const NARRATION_SYNC = TIMELINE.narration.sync.map(p => p.slice());
const NARRATION_ENDS = Object.assign({}, TIMELINE.narration.ends);
//#part CH
// ================================================ the standard story (F3) ==
// (F3, 8 December 2026; tools/engine/SPEC.md, "The standard story and explore mode") the plumbing every story's chapters
// share, as parts the groups @story-std and @story-end take, so that a story's engine/e3_story.js holds its content
// alone. CH: the chapters, from the timeline's data (TIMELINE, tlChapters)
const CH = tlChapters();
//#part NARRATION_SYNC
// the narration's timing without a recording ([time in the recording, story time] pairs: storyT, narrT, T_END): the
// story keeps its own clock (captions only). A story with a recording takes tlNarration before the group and drops this
// part: //#use tlNarration, then //#use @story-std -NARRATION_SYNC (tools/engine/SPEC.md, "The narration as data")
const NARRATION_SYNC = [[0, 0], [CH[CH.length - 1].b, CH[CH.length - 1].b]];
//#part chNarrT
// each chapter's times on the recording's clock (c.na, c.nb), once NARRATION_SYNC is there
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); });
//#part storyRun
  // (F3, a block taken inside buildStory, last, after the story panel's chapters and the part cam: the group @story-end)
  // everything timed built at once: the camera's waypoints (wp, which cam fills), then tlRun with the values the data
  // names as "$name" and the story's own timed code, where the story states them as functions of its own: storyVals()
  // gives the values ({ L1 } for "$L1"), storyTimed() makes what is worked out from the data rather than placed (run
  // again when a copy builds a timeline of its own). A story whose timed code reads buildStory's own names drops this
  // part (-storyRun) and writes its own const wp = [] and tlRun(wp, cam, vals, code) in its place
  const wp = [];
  tlRun(wp, cam, typeof storyVals === 'function' ? storyVals() : {}, typeof storyTimed === 'function' ? storyTimed : null);
//#part globeToView
// ============================================================ the globe's camera ==
// (@globecam: a globe story's camera, its views [lat, lon, height above the surface, tilt, heading]: globePose and
// applyCamera~2 in e2_scene.js, GLOBE its options; tools/engine/SPEC.md, "The globe parts")
// a globe view as the engine's view [az, el, distance from the middle, 0, 0, 0], looking at the globe's middle along that
// line (with the tilt and heading 0 the same picture: the surface point is on it), and back (into o where given: storyCam's
// kept array)
const globeToView = (c, o) => { o = o || new Array(6); o[0] = c[1] + 90; o[1] = c[0]; o[2] = (c[2] + 1) * GLOBE.r; o[3] = o[4] = o[5] = 0; return o; };
//#part globeFromView
const globeFromView = v => [v[1], v[0] - 90, v[2] / GLOBE.r - 1, v[6] || 0, v[7] || 0];
//#part globeCam
// a globe story's camera waypoint at time t (buildStory's wp, or tlBuild's for a globe event): a globe view c, [lat, lon,
// height, tilt, heading] (tilt and heading 0 unsaid); way 'east': on eastward from the waypoint before, however far (else
// the short way round)
function globeCam(wp, t, c, way) { wp.push([t, c[0], c[1], c[2], c[3] || 0, c[4] || 0, way]); }
//#part globeSetCam
// the cam a globe story gives tlRun: a copy's cam event (a set's named view, the engine's [az, el, distance ...]) is the
// globe's view seen so, turned by spin degrees
const globeSetCam = wp => (t, k, name, spin) => { const v = view(k, name); wp.push([t, v[1], v[0] - 90 + (spin || 0), v[2] / GLOBE.r - 1, 0, 0]); };
//#part buildCamera~4
// a globe story's waypoints as its path (tlBuild calls it after the events and the story's code, with each timeline built):
// in time order, each longitude unwrapped to the nearest turn of the one before ('east': on eastward)
function buildCamera(wp) {
  wp.sort((x, y) => x[0] - y[0]);
  let prev = null;
  ST.wp = wp.map(w => {
    let lon = w[2];
    if (prev !== null) lon = w[6] === 'east' ? prev + (((w[2] - prev) % 360) + 360) % 360 : w[2] + 360 * Math.round((prev - w[2]) / 360);
    prev = lon;
    return [w[0], w[1], lon, w[3], w[4], w[5]];
  });
}
//#part globeCamAt
// the waypoints' globe view at time t, eased (the height on a log scale), into o where given (storyCam's, kept: no new
// array a frame) or a new array; with no waypoint at all (a story with no globe event and none from its code, or a copy
// whose camera events were all dropped) explore's first view, GLOBE.explore
function globeCamAt(t, o) {
  const wp = ST.wp, put = w => { for (let k = 0; k < 5; k++) o[k] = w[k + 1]; return o; };
  o = o || [0, 0, 0, 0, 0];
  if (!wp || !wp.length) { const e = GLOBE.explore; for (let k = 0; k < 5; k++) o[k] = e[k] || 0; return o; }
  if (t <= wp[0][0]) return put(wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const a = wp[i - 1], b = wp[i], x = smooth((t - a[0]) / (b[0] - a[0]));
      o[0] = a[1] + (b[1] - a[1]) * x; o[1] = a[2] + (b[2] - a[2]) * x; o[2] = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * x);
      o[3] = a[4] + (b[4] - a[4]) * x; o[4] = a[5] + (b[5] - a[5]) * x;
      return o;
    }
  }
  return put(wp[wp.length - 1]);
}
//#part storyCam~3
// a globe story's view at time t (frame, the headset's xrPlace): the engine's [az, el, distance], a narrow factor of 1, no
// FIT or LOW, and the globe view [lat, lon, height, tilt, heading] in v[12] to v[16] (applyCamera~2). Tilted, the view's
// turn is the camera's own direction from the globe's middle (the side the camera looks from faces you in a headset; its
// size from the distance alone). (one kept array, written every frame: its users read it at once or copy it)
const _scC = new THREE.Vector3(), _camC = [0, 0, 0, 0, 0], _camV = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0];
function storyCam(t) {
  const c = globeCamAt(t, _camC), v = globeToView(c, _camV);
  if (c[3] || c[4]) {
    _scC.copy(globePose(c[0], c[1], c[2], c[3], c[4]).C).normalize();
    v[0] = Math.atan2(_scC.x, _scC.z) / D2R; v[1] = Math.asin(clamp(_scC.y, -1, 1)) / D2R;
  }
  for (let k = 0; k < 5; k++) v[12 + k] = c[k];
  return v;
}
//#part setYaw~2
// a globe never turns to meet the camera (it is the scene's middle)
const setYaw = () => 0;
//#part labelFade
// a label (a story's or a set's) fades as its point slips behind its set's body where the set says how far a point of its
// own shows from a camera (shows(p, c), both in the set's frame: a globe's, globeShows): placeLabels asks labelFade(null)
// once a page's frame (the camera in the world's frame, GL.world) and labelFade(L, c) for each label on show; placeLabelXR
// labelFade(L, XR.camLocal) (your head in the world's frame). c is taken into the set's frame (its group's matrix, inverted
// once for each set while that matrix stays as it was: no inversion a label a frame)
const _lfc = new THREE.Vector3(), _lfm = new THREE.Matrix4(), _lfp = new THREE.Vector3(), _lfInv = new Map();
function labelFade(L, c) {
  if (!L) return _lfc.setFromMatrixPosition(GL.camera.matrixWorld).applyMatrix4(_lfm.copy(GL.world.matrixWorld).invert());
  const s = GL.sets[L.set];
  if (!s || !s.shows) return 1;
  let q = _lfInv.get(s);
  if (!q) _lfInv.set(s, q = { m: new THREE.Matrix4(), inv: new THREE.Matrix4(), ok: false });
  if (!q.ok || !q.m.equals(s.group.matrix)) { q.m.copy(s.group.matrix); q.inv.copy(q.m).invert(); q.ok = true; }
  return s.shows(anchorOf(L.set, L.at), _lfp.copy(c).applyMatrix4(q.inv));
}
//#part legendHTML
// a legend for the story panel: a line a swatch and its words, each coming in at its own time; the page's panel shows it
// (index.html's .legend) and the headset's draws it (drawStoryEl: a ul.legend's lines with their swatches). items:
// [[colour, words, at], ...]: colour '#rrggbb', any CSS colour or [r, g, b] from 0 to 1; words: HTML (escape what comes from
// data); at: seconds into its chapter (data-at, a number) or a timeline line's name (data-line, a string: its time is in
// src/timeline.json); out: seconds into the chapter every line goes (data-out), else at the chapter's end
const legendCss = c => (Array.isArray(c) ? 'rgb(' + c.map(v => Math.round(v * 255)).join(',') + ')' : c);
function legendHTML(items, out) {
  return `<ul class="legend">${items.map(([c, w, at]) => `<li ${typeof at === 'string' ? `data-line="${at}"` : `data-at="${at}"`}${out !== undefined ? ` data-out="${out}"` : ''}><span class="sw" style="background:${legendCss(c)}"></span>${w}</li>`).join('')}</ul>`;
}
//#part LANGS
// ============================================================ the story's words (T1) ==
// (T1, 9 December 2026; tools/engine/SPEC.md, "Translations as data (T1)") A story's words by key and language: its
// src/text.json, which the build pastes as TEXT ({ langs, strings: { <key>: { <language>: <words> } } }, every key in every
// language the story lists: the build refuses one without). The language is each device's own (LANG), never in a room's
// state; LANGS the story's languages, the first the one it is written in (its recording audio/narration.mp3)
const LANGS = TEXT.langs.slice();
//#part langStart
// the language a device starts the story in: with one language that one, nothing read or kept; else the link's &lang=<code>
// (kept), this story's choice kept on this device (localStorage '<key>Lang', as the pass story keeps passLang: a choice in
// one story's switch is not another's, whose languages may differ), the device's own languages in its order ('de-AT' is
// de where the story has no de-AT), and else the first
function langStart() {
  if (LANGS.length < 2) return LANGS[0];
  const find = c => { const l = String(c || '').toLowerCase(); return LANGS.find(x => x.toLowerCase() === l) || LANGS.find(x => x.toLowerCase() === l.split('-')[0]) || null; };
  const h = new URLSearchParams(location.hash.slice(1)).get('lang'), mine = KEY + 'Lang';
  if (h && LANGS.some(x => x.toLowerCase() === h.toLowerCase())) { const l = find(h); try { localStorage.setItem(mine, l); } catch (e) { /* private mode */ } return l; }
  try { const s = localStorage.getItem(mine); if (LANGS.includes(s)) return s; } catch (e) { /* private mode */ }
  for (const n of [...(navigator.languages || []), navigator.language]) { const l = find(n); if (l) return l; }
  return LANGS[0];
}
//#part LANG
// the language on show on this device (setLang changes it)
let LANG = langStart();
//#part T
// a word of the story by its key, in the language on show (each key has every language: the build checks it); {0}, {1} ...
// filled with the values given. A key the story lacks gives itself (the build refuses T('<key>') written whole that names none)
function T(k, ...a) {
  const s = Object.prototype.hasOwnProperty.call(TEXT.strings, k) ? TEXT.strings[k] : null;
  if (!s) return k;
  const t = typeof s[LANG] === 'string' ? s[LANG] : s[LANGS[0]];
  return a.length ? t.replace(/\{(\d+)\}/g, (m, i) => (+i < a.length ? String(a[+i]) : m)) : t;
}
//#part num
// a whole number as the language on show writes it: 12,345 in English (as the kit's fmt), 12.345 in German
const num = n => Math.round(n).toLocaleString(LANG === 'en' ? 'en-US' : LANG);
//#part chName
// a chapter's name in the language on show: its words, ch.<key>, where the story has them (in the first language the
// timeline's name: the build checks they are the same), else the timeline's
const chName = c => (Object.prototype.hasOwnProperty.call(TEXT.strings, 'ch.' + c.key) ? T('ch.' + c.key) : TIMELINE.chapters.find(x => x.key === c.key).name);
//#part tlChapters~2
// (T1) the chapters from the timeline's data (const CH = tlChapters(); a copy of each), their names in the language on show
// (chName; setLang names them again)
const tlChapters = () => TIMELINE.chapters.map(c => ({ key: c.key, name: chName(c), a: c.a, b: c.b }));
//#part label~2
// (T1) a story label (label): its words may name the story's words, {<key>} (a timeline's label: "<b>LHR</b>{lbl.london}"),
// each put in, in the language on show (a {<key>} the story has no words for stays as written)
function label(set, at, html, tIn, tOut, cls) {
  if (typeof at === 'string' && (GL.sets[set].labels || []).some(L => L.at === at)) return; // the set labels this point itself
  // (a point the set names that is none of its anchors: its point(at), a function or [x, y, z] (a globe's place 'lat_lon',
  // an airport by its code); a label's point then follows it as anchorOf follows an anchor)
  const s = GL.sets[set];
  if (typeof at === 'string' && s.point && !(s.anchors && Object.prototype.hasOwnProperty.call(s.anchors, at))) at = s.point(at) || at;
  html = String(html).replace(/\{([A-Za-z][\w.-]*)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(TEXT.strings, k) ? T(k) : m));
  ST.labels.push({ kind: 'story', el: labelEl(html, cls), set, at, tIn, tOut, o: -1 });
}
//#part langSwitch
// the language switch on the page's story panel, above the chapters (storyPanel; none with one language): a button a
// language, its code, pressed for the one on show (a click: setLang, storyPanel's listener)
const langSwitch = () => (LANGS.length < 2 ? '' : `<div class="seg" data-lang role="group" aria-label="Language" style="float:right;margin:2px 0 6px 10px">${LANGS.map(l =>
  `<button type="button" data-lang="${l}" lang="${l}" aria-pressed="${l === LANG}">${l.toUpperCase()}</button>`).join('')}</div>`);
//#part storyHTML
// (26 December 2026) each chapter's panel text straight from the script (src/script.mjs, tools/story/README.md): a story that lays its panel out itself writes a storyHTML() of its own instead. Its lines are
// those the timeline times, in the order text.json has them: <chapter>.title the heading (an h1 in the first chapter), <chapter>.go the button into explore mode, <chapter>.lede and <chapter>.credits with a look
// of their own (the first sentence under the heading; small print), any other a paragraph; what the voice says with a line is <chapter>.<line>.say (none: it is silent), and a line without words of its own is
// there for the voice alone. And what a story may state, function panelSays() { return { ... }; }: amber: ['<chapter>.<line>', ...] the lines that stand out, one a chapter; values: { '<chapter>.<line>':
// [first, second] } the numbers for {0}, {1} in a line's words; head: HTML before the first line (a style of the story's own)
function storyHTML() {
  const o = typeof panelSays === 'function' ? panelSays() : {}, own = k => Object.prototype.hasOwnProperty.call(TEXT.strings, k), timed = new Set(TIMELINE.ev.filter(e => e.what === 'line').map(e => e.line)), keys = Object.keys(TEXT.strings).filter(k => timed.has(k));
  const line = (k, name, first) => {
    const words = T(k, ...((o.values || {})[k] || [])), at = ` data-line="${k}" data-say="${own(k + '.say') ? T(k + '.say').replace(/"/g, '&quot;') : ''}"`, tag = name === 'title' ? (first ? 'h1' : 'h2') : words ? 'p' : 'span';
    const look = name === 'lede' || name === 'credits' ? name : (o.amber || []).includes(k) ? 'amber' : '';
    return `<${tag}${look ? ` class="${look}"` : ''}${at}>${name === 'go' ? `<button class="btn primary" id="btnGoExplore" type="button">${words}</button>` : words}</${tag}>`;
  };
  return Object.fromEntries(TIMELINE.chapters.map((c, i) => [c.key, (i ? '' : o.head || '') + keys.filter(k => k.startsWith(c.key + '.')).map(k => line(k, k.slice(c.key.length + 1), !i)).join('')]));
}
//#part storyPanel
// (T1) the story panel written from the story's words: storyHTML() (the story's own function: one chapter's panel text a
// key, in the language on show) as a section a chapter in CH's order, the language switch above them, and each chapter's
// timed elements (ST.items: those with a data-at, as chapterItems makes them; the lines the data times are tlLines'); then
// the story's own storyItems() where it states one (airports' growing bars). At the build (panelWrite, or the story's call
// in place of @chapters) and again when the language changes (setLang, which times the lines again)
function storyPanel() {
  const html = storyHTML(), story = $('#story');
  if (LANGS.length > 1) {
    story.lang = LANG;
    if (!storyPanel.on) { storyPanel.on = true; story.addEventListener('click', ev => { const b = ev.target.closest('button[data-lang]'); if (b) setLang(b.dataset.lang); }); }
  }
  story.innerHTML = langSwitch() + CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  ST.items.length = 0;
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });
  if (typeof storyItems === 'function') storyItems();
  curCh = null; XR.elInfo = null;
}
//#part panelWrite
  // (T1, a block taken inside buildStory where @chapters stood: the group @story-end) the story panel from the story's words,
  // storyHTML() (storyPanel: its chapters, the language switch, their timed elements)
  storyPanel();
//#part langRows
// (T1) the language switch as explore mode's row, for PANES (...langRows() where the story wants it): a chips row, a button
// a language, lit for the one on show; none with one language. The page's pane and the headset's both draw it (the chips
// path both have), so the two stay twins
const langRows = () => (LANGS.length < 2 ? [] : [{ chips: LANGS.map(l => ({ id: 'lang:' + l, label: l.toUpperCase(), on: l === LANG, act: () => setLang(l) })), px: 22, h: 52 }]);
//#part setLang
// (T1) the language changed on this device (the switch on the page's story panel, in explore mode's panes and at the foot of
// the headset's story panel; &lang in a link at the start): kept for this story on this device (keep false: not kept), never
// in a room's state; then every word on show again in it: the chapters' names, the story panel and everything timed (the
// timeline built again from its events as they are, its labels with them, an arrangement laid over it again), the chapter
// list, the tabs' and scenes' words (TABS' and SCENES' from tab.<key>, scene.<key> and scene.<key>.about where the story
// has them), the sets' own (a set's setLang), the panes, the labels explore mode adds, the headset's panels (drawn again
// whole), and the recording in that language (audioLang)
function setLang(l, keep = true) {
  if (!LANGS.includes(l) || l === LANG) return;
  LANG = l;
  if (keep) { try { localStorage.setItem(KEY + 'Lang', l); } catch (e) { /* private mode */ } }
  const has = k => Object.prototype.hasOwnProperty.call(TEXT.strings, k), A = ARR.A;
  CH.forEach(c => { c.name = chName(c); });
  if (A) arrApply(null);   // (the story's own back first: its timing and words, as the arrangement found them)
  storyPanel(); tlLines(); tlBuild(TLX.cur || TLX.own);
  if (ARR.o) { arrTimed(ARR.o); ARR.tx = []; }   // (what an arrangement is laid over: the story's own, in the new words)
  if (A) arrApply(A);
  trackHTML(); lastTick = -1;
  for (const t of TABS) if (has('tab.' + t[0])) t[1] = T('tab.' + t[0]);
  for (const s of SCENES) { if (has('scene.' + s[0])) s[1] = T('scene.' + s[0]); if (has('scene.' + s[0] + '.about')) s[2] = T('scene.' + s[0] + '.about'); }
  document.querySelectorAll('#explore .tabs button[data-tab]').forEach(b => { const t = TABS.find(x => x[0] === b.dataset.tab); if (t) b.textContent = t[1]; });
  for (const k of SET_ORDER) if (GL.sets[k] && GL.sets[k].setLang) GL.sets[k].setLang(l);
  if (typeof labelText === 'function') for (const L of LBL.sets) { L.tx = ''; labelText(L); }
  renderAll(); if (typeof updateExtraLabels === 'function') updateExtraLabels();
  if (XR.tip) { dropSprite(XR.tip); XR.tip = null; XR.tipI = -1; }
  for (const P of [XR.main, XR.foot]) if (P) P.last = '';
  if (APP.mode === 'story') updateStoryDOM(storyT(APP.t));
  if (typeof audioLang === 'function') audioLang();
  if (typeof turnBar === 'function') turnBar();
  HOST.chrome(HOST.picking);   // (the top bar's title and the tab's: the story's words hook)
}
//#part FIT~2
// (the film layer) what each set says of its own views: SETS.<name>.fit, their shift clear of the side panel (FIT), and SETS.<name>.narrow, how much further back they stand on a phone held upright
const setSays = p => Object.fromEntries(SET_ORDER.filter(k => SETS[k][p]).map(k => [k, SETS[k][p]]));
const FIT = setSays('fit'), NARROW = setSays('narrow');
//#part DEF_MORE~2
// (the film layer) the params that run at an even pace, not eased (LIN): the way of the view, and those a set names itself, SETS.<name>.even = ['<set>_day']
const DEF_MORE = {}, LIN = new Set(['trip_at', ...Object.values(SETS).flatMap(s => s.even || [])]), LOG = new Set();
