// ================================================================== STORY ==
// The story's content: which way the view is clear of the side panel, the numbers it quotes, each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and every timed change are data, src/timeline.json, the
// words src/text.json, the way of the view sets/way.js; all three are written from src/script.mjs by tools/story/score.mjs.
//#use @story-std -FIT -DEF_MORE -placeLabels
const DEF_MORE = {}, LIN = new Set(['trip_at', 'field_day', 'crowd_feed']), LOG = new Set();   // (the way, the field's days and the front through the crowd run at an even pace, not eased)
// the one view of the whole story is the way's own (sets/world.js); on a page its middle stands right of the panel
const said_ = p => Object.fromEntries(SET_ORDER.filter(k => SETS[k][p]).map(k => [k, SETS[k][p]]));
const FIT = said_('fit'), NARROW = said_('narrow');
const FACTS = TRIAL.facts;

// Each chapter's text, a line an entry of text.json. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
// comes in, and what the voice says while it does, data-say: the words <name>.say (none: the line is silent)
function storyHTML() {
  const F = FACTS, said = k => ` data-line="${k}" data-say="${Object.prototype.hasOwnProperty.call(TEXT.strings, k + '.say') ? T(k + '.say').replace(/"/g, '&quot;') : ''}"`;
  const h = (tag, k, cls, ...v) => `<${tag}${cls ? ` class="${cls}"` : ''}${said(k)}>${T(k, ...v)}</${tag}>`, p = (k, ...v) => h('p', k, '', ...v), hot = (k, ...v) => h('p', k, 'amber', ...v), title = k => h('h2', k + '.title'), credits = (k, ...v) => h('p', k + '.credits', 'credits', ...v);
  // (the crowd's and the trial's chapters are long: on a wide page that is not tall the lines stand a little closer, so the small print ends inside the panel)
  const close = '<style>@media (min-width: 900px) and (max-height: 900px) { #story h2 { font-size: 32px; margin-bottom: 10px; } #story p { margin-bottom: 9px; line-height: 1.4; } #story .credits { line-height: 1.28; } #slides { margin-top: 10px; padding-top: 10px; } }</style>';
  return {
    sack: close + h('h1', 'sack.title') + h('p', 'sack.lede', 'lede') + p('sack.hungry') + p('sack.sack') + hot('sack.half') + credits('sack'),
    under: title('under') + p('under.grain') + p('under.ground') + p('under.about') + p('under.roots') + hot('under.clings') + credits('under'),
    relay: title('relay') + p('relay.else') + p('relay.empty') + p('relay.archaeon') + p('relay.takes') + hot('relay.next') + credits('relay'),
    ways: title('ways') + p('ways.down') + p('ways.up') + hot('ways.again') + credits('ways'),
    hold: title('hold') + p('hold.grass') + p('hold.seep') + p('hold.arm') + hot('hold.idea') + credits('hold'),
    trial: title('trial') + p('trial.plots', F.plots) + p('trial.days', F.samples) + p('trial.nitrate', F.no3[0], F.no3[1], F.no3p) + hot('trial.jar', F.jar[0], F.jar[1], F.n2o[0], F.n2o[1], F.n2op) + p('trial.green', F.green[0], F.green[1]) + credits('trial'),
    crowd: title('crowd') + p('crowd.ask') + p('crowd.lights', num(F.kindsRound), num(F.drawn)) + p('crowd.feed', num(F.byFert), num(F.common)) + p('crowd.wheat', F.byLine, num(F.common)) + hot('crowd.two') + p('crowd.hang', num(F.nodes), num(F.links), num(LIGHTS.drawn())) + p('crowd.mix') + credits('crowd'),
    one: title('one') + p('one.so') + hot('one.hints') + p('one.next') + p('one.this') + credits('one'),
  };
}
// The labels on the page, as the shared placeLabels puts them (beside their point, nudged down where two would overlap, clear of the panel and the
// timeline), but a label that would lie over the ladder of sizes stands to the left of its point (TRIP.ladder: its left edge, px)
const FEED_NAMES = ['n7', 'n8', 'n9'];   // (the trial's feeds, sets/samples.js: over the middle of their plots, not beside it)
const _box = [], _row = [], _rowBy = (p, q) => p.y - q.y;
function placeLabels(list, alphaOf) {
  const W = window.innerWidth, H = window.innerHeight, end = GL.wide && TRIP.ladder && TRIP.ladderOn >= .02 ? TRIP.ladder : W; let n = 0, m = 0; if (LRECT.f !== (window.__frames || 0)) labelRead(); const pr = LRECT.pr;
  _row.length = 0;
  for (const L of list) {
    let o = Math.round(alphaOf(L) * 100) / 100, x = 0, y = 0;
    if (o > 0) { labelPos(L, _v).applyMatrix4(GL.world.matrixWorld).project(GL.camera); if (_v.z > 1 || Math.abs(_v.x) > 1.2 || Math.abs(_v.y) > 1.2) o = 0; }
    if (o > 0) {
      if (L.nar !== !GL.wide) { L.nar = !GL.wide; const sx = L.el.querySelector('.sx'); if (sx) sx.style.display = L.nar ? 'none' : ''; L.w = 0; }
      if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
      const sx = (_v.x * .5 + .5) * W; x = L.set === 'samples' && FEED_NAMES.includes(L.at) ? sx - L.w / 2 : sx + 9; y = (-_v.y * .5 + .5) * H - 11; if (x + L.w > end - 8) x = Math.min(sx - 9, end - 8) - L.w;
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
