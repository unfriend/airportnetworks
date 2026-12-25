// ================================================================== STORY ==
// The living network's content: the numbers it quotes, each chapter's words, what its timeline works out rather than
// places, and its camera. The rest is shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore
// mode"; the globe's camera: @globecam, "The globe parts"). The chapters, the camera, the light and the timed changes are
// data, src/timeline.json; the words too, src/text.json, read here by T('<key>', ...values). The recording is the airports
// story's (packages/airports), so the chapters, their times and what is said are too.
// no engine param of its own beside the set's, none at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
// what glides through its keys without stopping at each, on the recording's clock (glide, below): the sun and the long
// flight; the camera does too, more softly still (globeCamAt)
const GLIDE = new Set(['world_sun', 'world_sunl', 'world_path']);
//#use @story-std -DEF_MORE -storyState -buildCamera -setYaw -storyCam -updateStoryDOM -placeLabels -MORPH -smoothSeg -spinEase -fadeVal
//#use @globecam -globeCamAt
//#use legendHTML
// no view stands further back on a phone held upright than the camera itself does (applyCamera, engine/e2_scene.js)
const NARROW = {};
// the network and its maths (the airports story's, pasted by build.mjs), and the numbers the story quotes (sets/data.js)
const { NET, A, bfs, bestPath, connectivity, permutation, km, matches, findAirport, STATS, HOP_DIST, COMM_NAMES, COMM_COLORS } = AIRNET;
const FACTS = AIRPORTS3D_DATA;
const PATH_COL = [0.72, 0.52, 1];   // (the shortest path's violet: the panel's)

// ---------------------------------------------------------------- gliding --
// Rows [story time, values ...] in time order as a smooth way through all of them: the k-th value at story time t. It
// passes every row without stopping and never goes beyond the two rows it is between (a height never dips under both; two
// rows alike are a rest), and starts and ends at rest. Its pace is the recording's, as the story's own clock is stretched
// to the voice; on a log scale where asked (a height: near the ground a step is a small one)
const glideV = (r, k, log) => (log ? Math.log(r[k]) : r[k]);
// the slope at row i: between those of the way to it and from it (meanSlope: their weighted harmonic mean), none where the value turns round
function glideSlope(R, i, k, log) {
  const x0 = narrT(R[i - 1][0]), x1 = narrT(R[i][0]), x2 = narrT(R[i + 1][0]), v = glideV(R[i], k, log), h0 = x1 - x0, h1 = x2 - x1;
  return meanSlope((v - glideV(R[i - 1], k, log)) / h0, (glideV(R[i + 1], k, log) - v) / h1, h0, h1);
}
function meanSlope(d0, d1, h0, h1) { const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0; return d0 * d1 > 0 ? (w0 + w1) / (w0 / d0 + w1 / d1) : 0; }
function glide(R, t, k, log) {
  const n = R.length - 1;
  if (!(t > R[0][0])) return R[0][k];
  if (t >= R[n][0]) return R[n][k];
  let i = 1;
  while (t > R[i][0]) i++;
  const x0 = narrT(R[i - 1][0]), h = narrT(R[i][0]) - x0, s = (narrT(t) - x0) / h, v0 = glideV(R[i - 1], k, log), v1 = glideV(R[i], k, log);
  const m0 = i > 1 ? h * glideSlope(R, i - 1, k, log) : 0, m1 = i < n ? h * glideSlope(R, i, k, log) : 0, q = 1 - s;
  const v = v0 * q * q * (1 + 2 * s) + m0 * s * q * q + v1 * s * s * (3 - 2 * s) - m1 * s * s * q;
  return log ? Math.exp(v) : v;
}
// the params at story time t, into out where given (the frame's own object, storyOwn: no new one a frame)
function storyState(t, out) {
  const s = out || {};
  for (const n in DEF) s[n] = GLIDE.has(n) && TR[n] ? glide(TR[n], t, 1) : evalTrack(n, t);
  return s;
}
function storyOwn() { return storyState.own || (storyState.own = {}); }
// The camera's globe view at story time t, [lat, lon, height, tilt, heading], into o where given (storyCam's, kept) or a
// new array: its waypoints (ST.wp) glided through, and of that way the mean of the second or so about each moment (SOFT:
// [seconds off, its share]), so that neither a waypoint nor a sentence at another pace is felt as a jerk: the turn's speed
// itself changes smoothly. With no waypoint at all explore mode's first view
const SOFT = [-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35].map(d => [d, Math.exp(-d * d / 0.9)]), SOFT_SUM = SOFT.reduce((n, d) => n + d[1], 0);
function globeCamAt(t, o) {
  const R = ST.wp, n = (R ? R.length : 0) - 1;
  o = o || [0, 0, 0, 0, 0];
  if (n < 0) { for (let k = 0; k < 5; k++) o[k] = GLOBE.explore[k]; return o; }
  o[0] = o[1] = o[2] = o[3] = o[4] = 0;
  const x = narrT(t);
  for (let j = 0; j < SOFT.length; j++) camAdd(R, n, x + SOFT[j][0], SOFT[j][1] / SOFT_SUM, o);
  o[2] = Math.exp(o[2]);
  return o;
}
// the way through the rows R (the last is n) at x seconds of the recording, w of it added into o; its height as a logarithm
function camAdd(R, n, x, w, o) {
  const t = storyT(x); let i = 1;
  while (i < n && t > R[i][0]) i++;
  const x0 = narrT(R[i - 1][0]), h = Math.max(1e-6, narrT(R[i][0]) - x0), s = clamp((x - x0) / h, 0, 1), q = 1 - s;
  const hb = i > 1 ? x0 - narrT(R[i - 2][0]) : 0, ha = i < n ? narrT(R[i + 1][0]) - x0 - h : 0;
  const w0 = w * q * q * (1 + 2 * s), w1 = w * s * s * (3 - 2 * s), m0 = w * h * s * q * q, m1 = -w * h * s * s * q;
  for (let k = 1; k < 6; k++) {
    const log = k === 3, a = glideV(R[i - 1], k, log), b = glideV(R[i], k, log), d = (b - a) / h;
    o[k - 1] += a * w0 + b * w1 + (hb > 0 ? m0 * meanSlope((a - glideV(R[i - 2], k, log)) / hb, d, hb, h) : 0) + (ha > 0 ? m1 * meanSlope(d, (glideV(R[i + 1], k, log) - b) / ha, h, ha) : 0);
  }
}

// ----------------------------------------------------------------- labels --
// How far a label or a line is in at story time t that comes at a and goes at b: d seconds of the recording each way (the
// story's own clock, stretched to the voice, runs up to eight times faster in one place than in another)
const fadeVal = (t, a, b, d) => { if (t <= a || t >= b) return 0; const x = narrT(t); return Math.min(smooth((x - narrT(a)) / d), smooth((narrT(b) - x) / d)); };
// The labels on the page, as the shared placeLabels puts them (beside their point, nudged down where two would overlap,
// clear of the bars), but one whose point lies behind the panel, a phone's caption or the edge of the page, or so near
// the globe's own edge that its ground is seen almost edge on, goes out softly with it, never held as if its place were
// there. A tower's label (L.lead) stands up and to the right of its top, a fine line from one to the other, as has any
// label nudged well away. A stop of the long flight has its label under it (under), clear of the plane that comes and
// goes. An end of a path that is round the back (L.end) has its label beside the globe's edge on that side, saying so; a
// path's stop waits until its flight has come there (hopIn). KEEP: the page's own boxes no label may lie on (the caption,
// read now and then; the key and a phone's sheet, engine/e4_explore.js), as [left, top, width, height]
const _lvis = [], _lrow = [], _lbox = [], _lvisBy = (p, q) => p[2] - q[2], KEEP = { sub: [0, 0, 0, 0], key: [0, 0, 0, 0], foot: 1e9, n: 0 };
const _plC = new THREE.Vector3(), _plD = new THREE.Vector3(), _plE = new THREE.Vector3();
const hopIn = L => (L.hop === undefined ? 1 : smooth((XS.world_path - L.hop + 0.12) / 0.12));
function keepRead() {
  const el = $('#subs > div'), r = !GL.wide && APP.mode === 'story' && el && el.textContent ? el.getBoundingClientRect() : null, b = KEEP.sub;
  b[0] = r ? r.left - 4 : 0; b[1] = r ? r.top - 4 : 0; b[2] = r ? r.width + 8 : 0; b[3] = r ? r.height + 8 : 0;
}
// the line from a label at x, y to its point, dx, dy from the middle of its left side
function leader(L, dx, dy) {
  const n = Math.hypot(dx, dy), s = n < 9 ? '' : `width:${n.toFixed(0)}px;transform:rotate(${(Math.atan2(dy, dx) / D2R).toFixed(1)}deg)`;
  if (s === (L.ls || '')) return;
  if (!L.ld || L.ld.parentNode !== L.el) { L.ld = document.createElement('i'); L.ld.className = 'ld'; L.el.appendChild(L.ld); }
  L.ls = s; L.ld.style.cssText = s || 'display:none';
}
function placeLabels(list, alphaOf) {
  _placed.length = 0; _lvis.length = 0;
  const W = window.innerWidth, H = window.innerHeight, fc = labelFade(null), eye = _plC.copy(fc);
  if (LRECT.f !== (window.__frames || 0)) labelRead();
  if (KEEP.n++ % 12 === 0) keepRead();
  const pr = LRECT.pr, foot = Math.min(LRECT.bar, KEEP.foot), sub = KEEP.sub, left = GL.wide && pr.width ? pr.right : 0;
  if (KEEP.key[2]) _placed.push(KEEP.key);
  for (const L of list) {
    let o = alphaOf(L), x = 0, y = 0, px = 0, py = 0, back = false;
    if (o > 0.004) o *= hopIn(L);
    if (o > 0.004) {
      labelPos(L, _v);
      // (how steeply its ground is looked at: 1 straight down, 0 at the globe's edge, less behind it)
      const e = _plD.copy(eye).sub(_v).normalize().dot(_plE.copy(_v).normalize());
      back = !!L.end && e < 0.02;
      if (back) {
        // (beside the globe's edge, where the place went round it)
        const d = eye.length(), u = _plD.copy(eye).divideScalar(d);
        _v.addScaledVector(u, -_v.dot(u)).normalize().multiplyScalar(Math.sqrt(1 - 1 / (d * d))).addScaledVector(u, 1 / d);
        o *= TOUR.rows ? 0 : clamp((0.02 - e) / 0.08, 0, 1);   // (not while the view flies along it)
      } else {
        o *= L.hop !== undefined ? clamp((e - 0.02) / 0.05, 0, 1) : clamp((e - 0.1) / 0.1, 0, 1);
        if (o > 0.004) o *= L.hop !== undefined ? Math.min(1, 4 * labelFade(L, fc)) : labelFade(L, fc);
      }
    }
    if (o > 0.004) {
      _v.applyMatrix4(GL.world.matrixWorld).project(GL.camera);
      if (_v.z > 1 || (!back && (Math.abs(_v.x) > 1 || Math.abs(_v.y) > 1))) o = 0;
    }
    if (o > 0.004) {
      // (on a narrow screen a label's long rest is left out: the panel says it, and the scene there is small)
      if (L.nar !== !GL.wide) { L.nar = !GL.wide; const sx = L.el.querySelector('.sx'); if (sx) sx.style.display = L.nar ? 'none' : ''; L.w = 0; }
      if (L.end && L.back !== back) { L.back = back; L.el.classList.toggle('off', back); L.w = 0; }
      if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
      px = (_v.x * 0.5 + 0.5) * W; py = (-_v.y * 0.5 + 0.5) * H;
      if (back) {
        // (outward from the globe's middle, held on the page)
        const m = _plD.set(0, 0, 0).applyMatrix4(GL.world.matrixWorld).project(GL.camera), ax = px - (m.x * 0.5 + 0.5) * W, ay = py - (-m.y * 0.5 + 0.5) * H, n = Math.hypot(ax, ay) || 1;
        x = clamp(px + ax / n * (12 + L.w / 2) - L.w / 2, left + 10, W - L.w - 10); y = clamp(py + ay / n * (12 + L.h / 2) - L.h / 2, 62, foot - L.h - 12);
        px = x; py = y + L.h / 2;
      } else {
        x = L.under ? px - L.w / 2 : px + (L.lead ? 15 : 9); y = L.under ? py + 15 : py - (L.lead ? L.h + 9 : 11);
        // (room: how far its point and its own sides are from what would hide them, faded over the last pixels)
        let room = Math.min(px / 60, (W - px) / 60, (W - 4 - x - L.w) / 60, (x + 20) / 24);
        if (pr.width && y + L.h > pr.top && y < pr.bottom) room = Math.min(room, GL.wide ? (Math.min(px, x) - pr.right) / 40 : 0);
        if (sub[2] && x < sub[0] + sub[2] && x + L.w > sub[0]) room = Math.min(room, (sub[1] - y - L.h + 10) / 20);
        o *= clamp(Math.min(room, (foot - 4 - y - L.h) / 60, (y - 48) / 10), 0, 1);
      }
    }
    o = Math.round(o * 100) / 100;
    if (o !== L.o) { L.el.style.opacity = o; L.o = o; }
    if (o <= 0) { L.dy = undefined; continue; }
    const r = _lrow[_lvis.length] || (_lrow[_lvis.length] = [null, 0, 0, 0, 0]);
    r[0] = L; r[1] = x; r[2] = y; r[3] = px; r[4] = py; _lvis.push(r);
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
    r[0] = null;
    if (y + L.h > foot - 4 && y > r[2]) { L.el.style.opacity = L.o = 0; L.dy = undefined; continue; }   // (no room left over the bar)
    const b = _lbox[_placed.length] || (_lbox[_placed.length] = [0, 0, 0, 0]);
    b[0] = x; b[1] = y; b[2] = L.w; b[3] = L.h; _placed.push(b);
    // (it glides to a new place beside another, never jumps)
    const dy = y - r[2], d = L.dy === undefined ? 0 : dy - L.dy;
    L.dy = Math.abs(d) < 0.5 ? dy : L.dy + d * 0.22;
    if (L.dy !== dy) PAGE.wake = 1;
    y = r[2] + L.dy;
    L.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    if (L.lead || L.ls || Math.abs(L.dy) > 16) leader(L, L.lead || Math.abs(L.dy) > 16 ? r[3] - x : 0, r[4] - y - L.h / 2);
  }
}

// ------------------------------------------------------------------ words --
// a colour from the scale of the towers' (few routes to many), for the bars of the Hubs chapter
const DEG_COLS = [[0.12, 0.34, 1], [0.16, 0.86, 1], [1, 0.72, 0.18], [1, 0.42, 0.12]], DEG_AT = [0, 0.45, 0.78, 1];
function degColor(x) {
  const k = x < DEG_AT[1] ? 0 : x < DEG_AT[2] ? 1 : 2, s = clamp((x - DEG_AT[k]) / (DEG_AT[k + 1] - DEG_AT[k]), 0, 1);
  return 'rgb(' + DEG_COLS[k].map((v, i) => Math.round(255 * (v + (DEG_COLS[k + 1][i] - v) * s))).join(',') + ')';
}
const binName = (b, last) => (b.lo === b.hi ? b.lo : last ? b.lo + '+' : b.lo + '–<wbr>' + b.hi);   // (on a narrow panel it breaks after the dash: PAGE_CSS)
// a bar of a chapter's bars: its number, its height (a percentage), its colour, its name, and when it grows (data-grow:
// seconds into its chapter; updateStoryDOM)
const barHTML = (v, h, col, name, at) => `<div class="bar"><span class="v">${v}</span>
    <div class="fill" data-grow="${at}" style="height:${h.toFixed(1)}%;background:${col}"></div><span class="k">${name}</span></div>`;
// Each chapter's text, a function of the language on show. A line carries a name, data-line="<chapter>.<name>": its line
// event in timeline.json says when it comes in. The headset's panel cannot scroll, so no chapter shows more than fits
function storyHTML() {
  const { deg, city, btwRank } = NET, F = FACTS, p = F.path, L = p.length - 1, atl = A('ATL'), anc = A('ANC');
  const mx = Math.max(...F.bins.map(b => b.n)), lmax = Math.log1p(NET.maxDeg), hm = Math.max(...HOP_DIST);
  const degBars = F.bins.map((b, k) => barHTML(num(b.n), 100 * b.n / mx, degColor(Math.log1p(Math.sqrt(b.lo * b.hi)) / lmax), binName(b, k === F.bins.length - 1), 3.2 + 0.24 * k)).join('');
  const hopBars = HOP_DIST.slice(0, 10).map((f, k) => barHTML(f >= 0.01 ? Math.round(f * 100) + '%' : f > 0 ? '<1%' : '', 100 * f / hm, 'var(--violet)', k + 1, 22.6 + 0.18 * k)).join('');
  // (the communities' legend, a line each, one after another)
  const legend = legendHTML(COMM_NAMES.map((n, k) => [COMM_COLORS[k], k === 9 ? T('comm.more', STATS.nComm - 9) : n, 4.8 + 0.24 * k])).replace(/<li /g, '<li data-say="" ');      // (data-say empty: a key, a counter and the small print are no subtitles)
  return {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--amber)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--amber)"/><circle cx="352" cy="36" r="4.5" fill="var(--amber)" id="titleDot" opacity="0"/></svg>
      <h1 data-line="title.h">${T('title.h')}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.count">${T('title.count', num(NET.N), num(NET.E))}</p>`,
    nodes: `<h2 data-line="nodes.h">${T('nodes.h')}</h2>
      <p data-line="nodes.node">${T('nodes.node', num(NET.N))}</p>
      <p data-line="nodes.rules">${T('nodes.rules')}</p>`,
    edges: `<h2 data-line="edges.h">${T('edges.h')}</h2>
      <p data-line="edges.edge">${T('edges.edge')}</p>
      <p data-line="edges.all">${T('edges.all', num(NET.E))}</p>
      <p class="note" data-line="edges.note">${T('edges.note')}</p>`,
    degree: `<h2 data-line="degree.h">${T('degree.h')}</h2>
      <p data-line="degree.def">${T('degree.def', deg[A('AMS')])}</p>
      <p data-line="degree.pillars">${T('degree.pillars')}</p>`,
    hubs: `<h2 data-line="hubs.h">${T('hubs.h')}</h2>
      <p data-line="hubs.unequal">${T('hubs.unequal', num(F.small), F.big, Math.round(100 * F.touch))}</p>
      <p class="caption" data-line="hubs.caption">${T('hubs.caption')}</p>
      <div class="bars" data-line="hubs.bars">${degBars}</div>
      <p data-line="hubs.tail">${T('hubs.tail')}</p>`,
    paths: `<h2 data-line="paths.h">${T('paths.h')}</h2>
      <p data-line="paths.def">${T('paths.def')} ${T('paths.example', esc(city[p[0]]), esc(city[p[L]]), num(F.pathKm), L)}</p>
      <div class="big violet" data-say="" data-line="paths.count"><span id="flights">0</span><small id="flightsWord">${T('paths.flights')}</small></div>
      <p class="caption" data-line="paths.caption">${T('paths.caption')}</p>
      <div class="bars" data-line="paths.bars">${hopBars}</div>
      <p data-line="paths.small">${T('paths.small', STATS.avgHops, Math.round(STATS.within6 * 100), STATS.diamPair[0], STATS.diamPair[1], STATS.diameter)}</p>`,
    betweenness: `<h2 data-line="betweenness.h">${T('betweenness.h')}</h2>
      <p data-line="betweenness.def">${T('betweenness.def')}</p>
      <p data-line="betweenness.atl">${T('betweenness.atl', deg[atl], btwRank[atl], deg[anc], btwRank[anc])}</p>`,
    communities: `<h2 data-line="communities.h">${T('communities.h')}</h2>
      <p data-line="communities.def">${T('communities.def')}</p>
      ${legend}`,
    robustness: `<h2 data-line="robustness.h">${T('robustness.h')}</h2>
      <p data-line="robustness.q">${T('robustness.q')}</p>
      <div class="big" data-say="" data-line="robustness.pct" id="robPct">${Math.round(F.rob.base * 100)}%</div>
      <p class="caption" data-say="" data-line="robustness.caption">${T('robustness.caption')}</p>
      <div style="display:grid">
        <p data-line="robustness.random" style="grid-area:1/1">${T('robustness.random')}</p>
        <p data-line="robustness.central" style="grid-area:1/1">${T('robustness.central')}</p>
      </div>
      <p data-line="robustness.price" class="amber">${T('robustness.price')}</p>`,
    outro: `<h2 data-line="outro.h">${T('outro.h')}</h2>
      <ul class="concepts" data-line="outro.concepts">${CH.slice(1, 9).map(c => `<li>${c.name}</li>`).join('')}</ul>
      <p data-line="outro.turn">${T('outro.turn')}</p>
      <p data-line="outro.go"><button class="btn primary" id="btnGoExplore" type="button">${T('outro.go')}</button></p>
      <p class="credits" data-say="" data-line="outro.credits">${T('outro.credits')}</p>`,
  };
}
// the bars grow one after another (data-grow), each chapter's once its panel is written (storyPanel)
function storyItems() { for (const it of ST.items) it.grow = Array.from(it.sec.querySelectorAll('[data-grow]')).map(el => ({ el, at: it.ch.a + parseFloat(el.dataset.grow), s: -1 })); }

// ------------------------------------------------------ what is worked out --
// The long flight, Ushuaia to Tiksi, on the recording's clock (seconds): it takes off as the voice names it and lands while
// the voice draws the lesson from it; the plane keeps much the same speed over all five legs (a leg's time: its angle and a
// little, leg), with a short stop between two. The camera flies with it from behind and above on a way of its own, the
// plane's own evened out (soft: over how many seconds), so it neither stops at an airport nor turns sharply there: the plane
// stands a little below the middle of the picture (ahead: how far past it the view looks, a share of its height), the
// view turned by a share of the way it flies (heading; back: how firmly it is held to that; end: where it ends, degrees), higher over a longer leg
const FLY = { from: 109, to: 132.4, stop: 0.15, leg: 0.06, soft: 1.7, heading: 0.28, back: 0.006, end: 14, tilt: 44, height: [1.0, 0.38], ahead: 0.05 };
// how far along a leg the plane is (0 to 1) at shares of its time
const FLY_PACE = [[0, 0], [0.12, 0.07], [0.88, 0.93], [1, 1]];
// the way from a to b [lat, lon] at share s: the place, and the bearing there (degrees from north, eastward)
function flyAt(i, j, s) {
  const P = NET.P, a = [P[3 * i], P[3 * i + 1], P[3 * i + 2]], b = [P[3 * j], P[3 * j + 1], P[3 * j + 2]];
  const th = legAngle(i, j), at = s => { const x = Math.sin((1 - s) * th), y = Math.sin(s * th); return a.map((v, k) => (x * v + y * b[k]) / Math.sin(th)); };
  const p = at(s), q = at(s + 0.01), ll = globeLL(p), c = Math.cos(ll[1] * D2R), n = Math.sin(ll[1] * D2R);
  return { lat: ll[0], lon: ll[1], to: Math.atan2(-(q[0] - p[0]) * n - (q[2] - p[2]) * c, (q[1] - p[1]) / Math.cos(ll[0] * D2R)) / D2R };
}
const legAngle = (i, j) => km(i, j) / 6371;
// its legs: when each takes off (r, seconds of the recording), how long it takes (d) and how far round the globe it goes (a)
function flyLegs(p) {
  const L = p.length - 1, ang = p.slice(0, -1).map((i, k) => legAngle(i, p[k + 1])), all = ang.reduce((x, a) => x + FLY.leg + a, 0);
  let r = FLY.from;
  return ang.map(a => { const d = (FLY.to - FLY.from - FLY.stop * (L - 1)) * (FLY.leg + a) / all, o = { r, d, a }; r += d + FLY.stop; return o; });
}
// the long flight's camera, two waypoints a second: the mean place of the plane about each moment, looked past the way it is
// going (that from the mean place before to the one after), from a height that follows the legs' lengths as softly
function flyCam(p, legs) {
  const R = TR.world_path, L = p.length - 1, v = [0, 0, 0];
  // (the plane's place at r seconds, and the height the camera has over it, both weighed by w into v and sum)
  let sum = 0;
  const add = (r, w) => {
    const x = clamp(glide(R, storyT(r), 1), 0, L - 1e-6), k = Math.floor(x), c = flyAt(p[k], p[k + 1], x - k), q = globeXYZ(c.lat, c.lon, 0);
    for (let j = 0; j < 3; j++) v[j] += w * q[j];
    sum += w * (FLY.height[0] + FLY.height[1] * legs[k].a * (0.55 + 0.45 * Math.sin(Math.PI * (x - k))));
  };
  const mean = (r, soft) => { v[0] = v[1] = v[2] = sum = 0; let n = 0; for (let j = -10; j <= 10; j++) { const d = j / 4, w = Math.exp(-d * d / 2); add(r + d * soft, w); n += w; } sum /= n; return globeLL(v); };
  const V = [], near = d => ((d % 360) + 540) % 360 - 180;
  for (let r = FLY.from; r <= FLY.to + 0.01; r += 0.5) {
    const a = mean(r - 1.5, 1.8 * FLY.soft), b = mean(r + 1.5, 1.8 * FLY.soft), c = mean(r, FLY.soft);
    V.push({ r, c, h: sum, to: FLY.heading * Math.atan2(near(b[1] - a[1]) * Math.cos(D2R * (a[0] + b[0]) / 2), b[0] - a[0]), y: 0, g: 0 });
  }
  // (north turns in the picture as the view goes east, the faster the further north: the heading goes with it, so that the
  // globe passes below without wheeling, and is drawn gently back to its share of the plane's own)
  V.forEach((v, i) => { v.y = v.to; if (i) v.g = near(v.c[1] - V[i - 1].c[1]) * D2R * Math.sin((v.c[0] + V[i - 1].c[0]) / 2 * D2R); });
  for (let n = 0; n < 400; n++) V.forEach((v, i) => {
    const p = V[i - 1], q = V[i + 1]; let x = FLY.back * v.to, w = FLY.back;
    if (!q) { v.y = FLY.end * D2R; return; }
    if (p) { x += p.y + v.g; w++; }
    x += q.y - q.g; w++;
    v.y = x / w;
  });
  for (const v of V) {
    const z = FLY.ahead * v.h / D2R;
    globeCam(TLX.wp, storyT(v.r), [Math.min(v.c[0] + z * Math.cos(v.y), 76), v.c[1] + z * Math.sin(v.y) / Math.cos(v.c[0] * D2R), v.h, FLY.tilt, v.y / D2R]);
  }
}
// where the story's code adds to the timeline what the network decides (run again when a copy builds a timeline of its own)
function storyTimed() {
  const W = GL.sets.world, { code, city, deg, btwRank } = NET, p = FACTS.path, L = p.length - 1;
  const tower = (c, words, a, b, cls) => { label('world', W.at(A(c), true), `<b>${c}</b>${words}`, a, b, cls); const L = ST.labels[ST.labels.length - 1]; L.lead = true; return L; };
  // the towers named as they grow, and for as long as they are in the picture: Europe's by their routes, then North
  // America's; by their rank once they show betweenness. Amsterdam from its routes on; the first of each region says what
  // the number is. (side: too near another for a headset, which draws each label by itself: named on the page alone, xrOn)
  tower('AMS', routesN(deg[A('AMS')]), C.degree.a + 1.2, C.hubs.a + 3.4, 'amb');
  ['FRA', 'CDG', 'IST'].forEach((c, k) => { tower(c, deg[A(c)], C.degree.a + 11 + 0.8 * k, C.hubs.a + 3.2, 'amb').side = k < 2; });
  ['ATL', 'ORD', 'DFW'].forEach((c, k) => tower(c, k ? deg[A(c)] : routesN(deg[A(c)]), C.hubs.a + 3.6 + 0.3 * k, C.hubs.a + 9, 'amb'));
  // (Atlanta twice: its routes, then, as its tower sinks, its rank)
  tower('ATL', deg[A('ATL')], C.betweenness.a + 3.6, C.betweenness.a + 6.6, 'amb');
  tower('ATL', '#' + btwRank[A('ATL')], C.betweenness.a + 9.6, C.betweenness.a + 17.6, 'grn');
  tower('ANC', T('lbl.anc', btwRank[A('ANC')], deg[A('ANC')]), C.betweenness.a + 18.8, C.betweenness.b - 0.8, 'grn');
  // the long flight's legs: the path's param (GLIDE), a label and a tone as each airport is reached, the camera's way
  const legs = flyLegs(p), out = C.paths.b - 1.2;
  // (when London to New York is drawn, by the set's clock: its plane has landed then, and flies back)
  const ex = tlAt('world_ex', { from: 0, to: 1 }); if (ex && 'world_ex_t' in DEF) key('world_ex_t', 0, narrT(ex.t + ex.dur));
  ST.hopEnds = [];
  const stop = (i, t) => { const n = ST.labels.length; label('world', W.at(i), `<b>${code[i]}</b>${esc(city[i])}`, t, out, 'vio'); if (ST.labels[n]) ST.labels[n].under = true; };
  const before = (t, s) => storyT(narrT(t) - s);   // (s seconds of the recording before story time t)
  stop(p[0], storyT(FLY.from) - 1.2);
  sfxCue(storyT(FLY.from) - 1, 'pick', 'world', code[p[0]]);
  legs.forEach(({ r, d }, k) => {
    const j = p[k + 1], t1 = storyT(r + d);
    // (an even pace but for the first and last eighth of it, where it gathers and loses speed)
    for (const [s, x] of FLY_PACE) key('world_path', storyT(r + d * s), k + x);
    ST.hopEnds.push(t1);
    stop(j, before(t1, 0.9));   // (whole as the plane comes down)
    sfxCue(t1, 'step', 'world', code[j], { pitch: Math.pow(2, 2 * k / 12), gain: 0.5, seq: true });
  });
  // (the count of flights comes with the first of them)
  const count = TLX.lines.get('paths.count'); if (count) count.e.at = ST.hopEnds[0] - 0.1;
  flyCam(p, legs);
  // the share of pairs still connected as airports close (updateStoryDOM): what it was until the random closures' ramp
  // ends, then each ramp's end brings its number (a step whose ramp a copy took out is left out)
  const end = e => (e ? e.t + e.dur : null), pct = TLX.lines.get('robustness.pct'), R = FACTS.rob;
  ST.robSteps = [[pct ? pct.e.at : C.robustness.a, R.base, 'cyan'], [end(tlAt('world_rnd', { from: 0, to: 1 })), R.rnd, 'green'],
    [end(tlAt('world_rnd', { from: 1, to: 0 })), R.base, 'cyan'],
    ...R.tgt.map((v, k) => [end(tlAt('world_tgt', { from: k, to: k + 1 })), v, k < 2 ? 'amber' : 'red'])].filter(s => s[0] !== null);
  SFXQ.cues.sort((x, y) => x.t - y.t);   // (all of them in time order, whoever made them)
}
// the story's lit routes: London to New York, every route of Amsterdam's and of Anchorage's, the long flight's legs
function storyRoutes() {
  const W = GL.sets.world, p = FACTS.path, fan = i => Array.from(NET.adj.subarray(NET.adjS[i], NET.adjS[i + 1]), j => [i, j]);
  W.highlight('ex', [[A('LHR'), A('JFK')]], [0.85, 0.95, 1], { radius: 0.0034 });
  W.highlight('ams', fan(A('AMS')), [1, 0.72, 0.22], { radius: 0.0016, spread: 0.5, seed: 5 });
  W.highlight('anc', fan(A('ANC')), [0.30, 1, 0.58], { radius: 0.0020, spread: 0.5, seed: 6 });
  W.highlight('path', p.slice(0, -1).map((i, k) => [i, p[k + 1]]), PATH_COL, { radius: 0.0030, hops: p.slice(0, -1).map((_, k) => k + 1) });
  ST.path = p;
}
// the lit routes, then the panel's sections from storyHTML() and everything timed (@story-end: the data's events, then
// storyTimed); a copy's camera event (a set's named view) is the globe's view seen so (globeSetCam)
function buildStory() {
  storyRoutes();
//#use @story-end -cam -storyRun
  const wp = [];
  tlRun(wp, globeSetCam(wp), {}, storyTimed);
}
// The card beside the globe (a wide page's; a phone's sheet and the focus view keep the shell's): as tall as what its
// chapter has said so far, growing as a line comes in, and not there before the first word. Every line has its place from
// the start, so nothing already on show ever moves. A window too low for a whole chapter has the shell's scrolling card.
// Read and set only when a line comes or goes, the chapter, the window or the slideshow's row changes
const CARD = { on: false, ch: null, n: -1, w: 0, h: 0, s: '', t: 0 };
function cardFit(it, t) {
  const p = $('#panel'), on = APP.mode === 'story' && GL.wide && !GL.bare && !document.body.classList.contains('arr-ed'), C = CARD;
  if (!on) { if (C.on) { C.on = false; C.n = -1; delete p.dataset.card; p.style.height = p.style.opacity = ''; } return; }
  const leap = Math.abs(t - C.t) > 0.6; C.t = t;      // (a jump along the timeline: the new card stands at once)
  // (the card is half a second ahead of the voice: it has made room by the time a line comes in)
  const due = e => e.o > 0 || (t > e.at - 0.5 && t < e.at);
  let n = 0;
  for (const e of it.els) if (due(e)) n++;
  const row = $('#slides'), s = (row && row.dataset.s) || '', w = window.innerWidth, h = window.innerHeight;
  if (C.on && C.ch === it && C.n === n && C.w === w && C.h === h && C.s === s) return;
  const first = !C.on || leap; Object.assign(C, { on: true, ch: it, n, w, h, s });
  p.dataset.card = '';
  const cs = getComputedStyle(p), most = parseFloat(cs.maxHeight) || 1e9, foot = parseFloat(cs.paddingBottom) + (row && !row.hidden ? row.offsetHeight + 10 : 0), end = el => { const b = el.closest('ul') || el; return b.offsetTop + b.offsetHeight; };
  let to = 0, all = 0;
  for (const e of it.els) { const y = end(e.el); all = Math.max(all, y); if (due(e)) to = Math.max(to, y); }
  if (all + foot > most + 1) delete p.dataset.card;   // (too low a window: it scrolls)
  if (first) p.style.transition = 'none';
  if (to) p.style.height = Math.round(Math.min(p.dataset.card === undefined ? all + foot + 40 : to + foot, most)) + 'px';
  p.style.opacity = to ? 1 : 0;
  if (first) { void p.offsetHeight; p.style.transition = ''; }
}
// the chapter on show, its lines and bars, the flights counted, the share still connected
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    ST.items.forEach(it => it.sec.classList.toggle('on', it.ch === c));
    curCh = c; keyDraw();
    $('#panel').scrollTop = 0;
  }
  const it = ST.items.find(x => x.ch === c);
  let fresh = null;
  for (const e of it.els) {
    const o = Math.round(fadeVal(t, e.at, e.out, 0.6) * 100) / 100;
    if (o !== e.o) {
      if (e.o <= 0 && o > 0 && !e.el.classList.contains('credits')) fresh = e.el;
      e.el.style.opacity = o; e.o = o; e.el.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }
  cardFit(it, t);
  // on a phone's sheet (and a window too low for the card), scroll just far enough that a line that has just appeared is
  // not below the fold, the chapter's heading whole or out of sight, never cut in half
  if (fresh && $('#panel').dataset.card === undefined) {
    const p = $('#panel'), pr = p.getBoundingClientRect(), over = fresh.getBoundingClientRect().bottom - (pr.bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) {
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = pr.top + p.clientTop + over;
      p.scrollTo({ top: p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), behavior: 'smooth' });
    }
  }
  for (const g of it.grow) {
    const s = Math.round(smooth((t - g.at) / 1.2) * 100) / 100;
    if (s !== g.s) { g.el.style.transform = `scaleY(${s})`; g.s = s; }
  }
  if (c.key === 'title') {
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 1.2) / 2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 3) / 0.4)); }
  }
  if (c.key === 'paths') {
    let n = 0;
    for (const x of ST.hopEnds) if (t >= x) n++;
    const el = $('#flights');
    if (el.textContent !== String(n)) { el.textContent = n; $('#flightsWord').textContent = T(n === 1 ? 'paths.flight' : 'paths.flights'); }
  }
  if (c.key === 'robustness') {
    let s = ST.robSteps[0];
    for (const x of ST.robSteps) if (t >= x[0]) s = x;
    const el = $('#robPct'), txt = Math.round(s[1] * 100) + '%';
    if (el.textContent !== txt) { el.textContent = txt; el.className = 'big ' + s[2]; }
  }
  bigNumber(c.key); namesFit();
}
// a phone shows the picture alone, without the panel: the number a chapter counts stands over it there (the flights, the
// share still connected), as far as its line in the panel is in
const BIG = { el: null, s: '', o: 0 };
function bigNumber(k) {
  const L = GL.bare ? TLX.lines.get(k === 'paths' ? 'paths.count' : k === 'robustness' ? 'robustness.pct' : '') : null, o = L ? L.e.o : 0;
  if (!o && !BIG.o) return;
  if (!BIG.el || !BIG.el.isConnected) {
    BIG.el = document.createElement('div'); BIG.s = ''; BIG.o = -1;
    BIG.el.style.cssText = 'position: absolute; left: 0; right: 0; top: calc(var(--fc-top) + 66px); text-align: center; color: #dfe9f6; font-size: 14px; line-height: 1.2; text-shadow: 0 1px 8px rgba(0, 0, 0, 0.9)';
    $('#labels').appendChild(BIG.el);
  }
  if (L) {
    const n = k === 'paths' ? $('#flights').textContent : $('#robPct').textContent, w = k === 'paths' ? $('#flightsWord').textContent : T('robustness.caption');
    if (n + w !== BIG.s) { BIG.s = n + w; BIG.el.innerHTML = `<b style="display: block; font-size: 38px; line-height: 1">${esc(n)}</b>${esc(w)}`; }
  }
  if (o !== BIG.o) { BIG.o = o; BIG.el.style.opacity = o; }
}
