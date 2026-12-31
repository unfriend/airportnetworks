//#extend film -frameSets -slidesOn -slideDOM
// no slideshow here: the short opening would wait at its end for a Next that this page does not show. The switch reads off and does nothing in this story, and the page's row for it is hidden (its mark is left so that the
// next story's slideDOM shows the row again)
function slidesOn() { return false; }
function slideDOM() { const row = $('#slides'); if (!row || row.dataset.s === KEY) return; row.dataset.s = KEY; row.hidden = true; const bar = $('#btnNextBar'); if (bar) bar.hidden = true; }
// explore mode turns the world, not the camera (engine/e4_explore.js): the camera is always at rest
function frameView(v, dt, xr) { bodyMove(dt); return REST; }
// before the sets are laid: where one stands and what is open there, then which scales of the one world show; after: the bench's switch (benchHide, below)
function frameSets(at, S, t, dt, xr) {
  if (at === 'before') { bodyStep(S, dt); TRIP.drive(S); STALLS.part('the view'); }
  else { STALLS.part('the levels laid'); GL.scene.onBeforeRender = STALLS.drawn; NETSHOW.lay(GL.sets); if (HOST.bench && HOST.bench.ab) benchHide(HOST.bench.ab(KEY + '.hide', '')); }
}
// in a headset the graphics programs of the hall's surroundings and of all ways are made behind the loading card (sets/links.js), and the card says so where it is the first time; the page of a headset's browser is one that is about to be entered
function loadMore(at, label) { return at === 'scenes' && (HOST.session || /Quest|OculusBrowser/.test(navigator.userAgent)) && linksStep([label, null, true, 24]); }
function linksStep(s) { s[1] = () => LINKS.early(['own', ...new Set(DOWN.map(o => WINGS.PLACE[o]).filter(Boolean)), ...WINGS.OUT], () => { s[0] = T('load.first'); PACE.said = 0; }); return [s]; }
// this story opens in explore mode, at the address's place if it names one (#inside&at=w.liver&lw=-4)
// (the short chapter's words stand from its first moment: on a phone the panel is the first thing one sees, and an empty one says nothing)
function loadAlso(at) { if (at === 'explore') { for (const it of ST.items) for (const e of it.els) if (e.at < 4) e.at = -1; bodyFirst(); } else if (at === 'gone') { if (BODY.deaf) BODY.deaf(); STALLS.gone(); WINGS.dispose(); LADDER.gone(); LEAF.gone(); spares(); } }
// (a mesh that changes between two lists of triangles or two materials, userData.lists and .skins, wears one of them as the story closes: the engine lets go of that one, this of the others)
function spares() { GL.scene.traverse(m => { for (const L of [m.userData.lists, m.userData.skins]) if (Array.isArray(L)) for (const x of L) if (x && x.dispose) x.dispose(); }); }
