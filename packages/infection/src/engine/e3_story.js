// ================================================================== STORY ==
// The story's content: which way the view is clear of the side panel, the numbers it quotes, each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and every timed change are data, src/timeline.json, the
// words src/text.json, the way of the view sets/way.js; all three are written from src/script.mjs by tools/story/score.mjs.
//#use @story-std -FIT -DEF_MORE -placeLabels
const DEF_MORE = {}, LIN = new Set(['trip_at', 'globe_day']), LOG = new Set();   // (the way and the outbreak's day run at an even pace, not eased)
// the one view of the whole story is the way's own (sets/world.js); on a page its middle stands right of the panel
const said_ = p => Object.fromEntries(SET_ORDER.filter(k => SETS[k][p]).map(k => [k, SETS[k][p]]));
const FIT = said_('fit'), NARROW = said_('narrow');
const FACTS = INF_DATA.facts;

// Each chapter's text, a line an entry of text.json. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
// comes in, and what the voice says while it does, data-say: the words <name>.say (none: the line is silent)
function storyHTML() {
  const F = FACTS, said = k => ` data-line="${k}" data-say="${Object.prototype.hasOwnProperty.call(TEXT.strings, k + '.say') ? T(k + '.say').replace(/"/g, '&quot;') : ''}"`;
  const h = (tag, k, cls, ...v) => `<${tag}${cls ? ` class="${cls}"` : ''}${said(k)}>${T(k, ...v)}</${tag}>`, p = (k, ...v) => h('p', k, '', ...v), hot = (k, ...v) => h('p', k, 'amber', ...v), title = k => h('h2', k + '.title'), credits = (k, ...v) => h('p', k + '.credits', 'credits', ...v);
  return {
    title: h('h1', 'title.title') + h('p', 'title.lede', 'lede') + p('title.still') + p('title.carried') + hot('title.follow') + credits('title'),
    wave: title('wave') + p('wave.net', num(F.airports), num(F.routes)) + p('wave.start') + p('wave.chaos') + p('wave.fold') + hot('wave.ring', F.fitKm, F.fitMap) + p('wave.vienna', F.vienna) + credits('wave', num(F.airports)),
    arrive: title('arrive') + p('arrive.plane') + p('arrive.nobody') + hot('arrive.you') + credits('arrive'),
    breath: title('breath') + p('breath.friend') + p('breath.cloud') + hot('breath.in') + credits('breath'),
    inside: title('inside') + p('inside.nose') + p('inside.catch') + hot('inside.spot') + credits('inside'),
    carpet: title('carpet') + p('carpet.hairs') + p('carpet.belt') + hot('carpet.race') + credits('carpet'),
    door: title('door') + p('door.size') + p('door.sugar') + hot('door.carried') + credits('door'),
    ride: title('ride') + p('ride.rails') + p('ride.acid') + p('ride.spring') + hot('ride.eight', num(F.letters)) + credits('ride'),
    copy: title('copy') + p('copy.gate') + p('copy.work') + p('copy.net', num(F.proteins || 0), num(F.links || 0)) + hot('copy.hubs', num(F.held || 0), num(F.middle || 0)) + credits('copy', num(F.partners || 0)),
    out: title('out') + p('out.bud') + hot('out.ring') + p('out.you') + credits('out'),
    cut: title('cut') + p('cut.again') + p('cut.anti') + p('cut.alarm') + p('cut.air') + p('cut.time', F.later) + hot('cut.last') + credits('cut'),
  };
}
// The labels on the page, as the shared placeLabels puts them (beside their point, nudged down where two would overlap, clear of the panel and the
// timeline), but a label that would lie over the ladder of sizes stands to the left of its point (TRIP.ladder: its left edge, px)
const _box = [], _row = [], _rowBy = (p, q) => p.y - q.y;
function placeLabels(list, alphaOf) {
  const W = window.innerWidth, H = window.innerHeight, end = GL.wide && TRIP.ladder && !(APP.mode === 'explore' && TRIP.room.hide > .5) ? TRIP.ladder : W; let n = 0, m = 0; if (LRECT.f !== (window.__frames || 0)) labelRead(); const pr = LRECT.pr;
  _row.length = 0;
  for (const L of list) {
    let o = Math.round(alphaOf(L) * 100) / 100, x = 0, y = 0;
    if (o > 0) { labelPos(L, _v).applyMatrix4(GL.world.matrixWorld).project(GL.camera); if (_v.z > 1 || Math.abs(_v.x) > 1.2 || Math.abs(_v.y) > 1.2) o = 0; }
    if (o > 0) {
      if (L.nar !== !GL.wide) { L.nar = !GL.wide; const sx = L.el.querySelector('.sx'); if (sx) sx.style.display = L.nar ? 'none' : ''; L.w = 0; }
      if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
      const sx = (_v.x * .5 + .5) * W; x = sx + 9; y = (-_v.y * .5 + .5) * H - 11; if (x + L.w > end - 8) x = Math.min(sx - 9, end - 8) - L.w;
      if (pr.width && y + L.h > pr.top && y < pr.bottom && x < pr.right + 6) { if (GL.wide && sx > pr.right - 40) x = pr.right + 6; else o = 0; }
      if (y + L.h > LRECT.bar - 4 || y < 50) o = 0; x = Math.max(6, Math.min(x, W - L.w - 6));
    }
    if (o !== L.o) { L.el.style.opacity = o; L.o = o; }
    if (o > 0) { const r = _box[n] || (_box[n] = { L: null, x: 0, y: 0, w: 0, h: 0 }); n++; r.L = L; r.x = x; r.y = y; r.w = L.w; r.h = L.h; _row.push(r); }
  }
  _row.sort(_rowBy);
  for (m = 0; m < n; m++) {
    const r = _row[m]; for (let pass = 0; pass < 6; pass++) { let hit = null; for (let i = 0; i < m; i++) { const b = _row[i]; if (r.x < b.x + b.w && b.x < r.x + r.w && r.y < b.y + b.h && b.y < r.y + r.h) { hit = b; break; } } if (!hit) break; r.y = hit.y + hit.h + 2; }
    r.L.el.style.transform = `translate(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px)`;
  }
}

// nothing the timeline names by "$name", nothing it works out rather than places
function storyVals() { return {}; }
function storyTimed() {}
// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
