//#extend -init -loadStep -warm
// The default app (tools/engine/defaults/e7_app.js) with the film layer's load in place of its init and loadStep, warm left out: a load that keeps a
// headset's frames (tools/engine/SPEC.md, "The film layer"). The frame is the engine's, this story's lines in its openings
// (tools/engine/SPEC.md, "The openings in frame and init").
// the picture: the picked proteins put away in the story; the light and the backdrop; then on the page the lens, unless it is
// off (a headset is drawn straight)
function frameDraw(S, t, dt, xr) { showPicked(); lookFrame(t, xr); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, t, dt); }

// the names of the map's ten groups (sets/net.js: their labels' class m0 to m9) in the colour of the knot each hangs beside: the edge in the colour
// itself, the letters a paler one; the page's label and, by its words' class, the headset's picture of it
function labelTints() {
  for (const L of LBL.sets) {
    const k = /^m(\d)$/.exec(L.cls || ''); if (!k) continue;
    const col = FUTURE_DATA.mods[+k[1]].col, ink = '#' + [1, 3, 5].map(i => Math.round(255 - 0.42 * (255 - parseInt(col.slice(i, i + 2), 16))).toString(16).padStart(2, '0')).join('');
    L.el.style.color = ink; L.el.style.boxShadow = `inset 3px 0 0 ${col}`; LBL_STYLE[L.cls] = [ink, col]; L.txt = [L.fn ? L.fn()[0] : L.el.textContent, '', L.cls];
  }
}

// this story's own work in the film's load (tools/engine/SPEC.md, "The film layer"): the Earth is begun once the files are asked for and goes on while the load
// waits for the light; the map's names take their groups' colours; the story left, the Earth's and the map's own things go
function loadAlso(at, ms) {
  if (at === 'files') { PLANET.begin(); return true; }
  if (at === 'light') PLANET.prep(ms); else if (at === 'labels') labelTints(); else if (at === 'gone') { PLANET.dispose(); SETS.web.drop(); }
}
//#use loadTurns loadSend loadFilm
// (the bracket engine/e1_head.js opens closed here; the default's own last line closes an empty function)
})), void (function () {
