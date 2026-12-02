//#use head GL
// the sets: the thread first (drawn always, in the view's own units), then the stops (src/sets/zoom.js, LADDER)
const SET_ORDER = ['thread', 'earth', 'city', 'person', 'liver', 'tissue', 'cell', 'mito', 'atp', 'nucleus', 'chromatin', 'gene', 'trip'];
// every set in the thread's frame: the story never turns one set to meet the camera (setYaw stays 0), the zoom places
// them all (updateSets)
const FRAME = Object.fromEntries(SET_ORDER.map(k => [k, 'thread']));
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
const STRIP_FIT = 0.9;
//#use frameOf buildScene buildSet sceneJoin BUILD buildMs buildTurn PRIME primeCheck primeStep _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight

// --------------------------------------------------------------------------------------------------- zoom --
// Each frame: where the way is (the story's zway on the route, or explore's walk, X.zw) gives what the zoom shows
// (zoomEval, src/sets/zoom.js); each stop on show is scaled and placed about the focus (its group: scale s, position o),
// faded as the hand-over says (no depth written while it fades: the kit's setAlpha), its point sizes scaled with it
// (zPx), and told its hand-over's progress (<key>_in, <key>_out) and the zoom (S.zoom). Hidden sets build in slices and
// go to the graphics card meanwhile, as in every built story. GL.rig is never moved: in a headset the world is placed in
// front of you as in any story (xrPlace) and the zoom scales the sets inside it, about the thread's point.
function updateSets(S, t, dt, story) {
  const Z = story ? zoomEval(ROUTE_WAY, S.zway) : zoomEval(X.zw.way, X.zw.d);
  zoomFacing();
  S.zoom = Z.z;
  const hid = [];
  for (const k of SET_ORDER) {
    const s = GL.sets[k], e = Z.by[k];
    let a;
    if (e) {
      a = e.on ? e.a : 0;
      S[k + '_a'] = a; S[k + '_in'] = e.in; S[k + '_out'] = e.out;
      if (e.on) { s.group.scale.setScalar(e.s); s.group.position.set(e.o[0], e.o[1], e.o[2]); }
      zPx(s, e.s);
    } else { a = S[k + '_a'] || 0; zPx(s, 1); }   // (the thread: the view's own units)
    s.group.rotation.set(0, 0, 0);
    s.setAlpha(a);
    if (a > 0.003) s.update(S, t, dt);
    else { if (s.idle) hid.push(s); if (!s.primed) { primeCheck(s); if (s.primed) primeSmall(s); } }   // a hidden set may build in slices (buildTurn), and is sent to the card when done (primeStep)
  }
  buildTurn(hid, dt);
  primeStep(dt);
  zoomPanel();
}
// the rest of a hidden set to the card too, one thing a frame (primeStep): primeCheck sends only its big buffers, and the
// small ones (the person's organs, labels' signs ...) were uploaded on the first frame a hand-over showed them (the
// headset's 62 ms frame in chapter 3, v258)
function primeSmall(s) {
  if (PRIME.off) return;
  const q = new Set(PRIME.q);
  s.group.traverse(o => {
    if (q.has(o) || !o.material || !o.geometry || !(o.isMesh || o.isPoints || o.isLine)) return;
    const ms = [].concat(o.material);
    for (const m of ms) { if (m.map && m.map.isTexture && m.map.image && !q.has(m.map)) { q.add(m.map); PRIME.q.push(m.map); } }
    if (ms.some(m => m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial)) return;   // (as primeCheck)
    q.add(o); PRIME.q.push(o);
  });
}
// a set's point sizes follow its scale: its materials' uPx (the kit's shared one) becomes the set's own, uPx times its
// scale (materials a set makes later are taken over when its list grows)
function zPx(s, scale) {
  if (!s.zpx) { s.zpx = { value: K.U.uPx.value }; s.zpxN = -1; }
  if (s.zpxN !== s.mats.length) { for (const m of s.mats) if (m.uniforms && m.uniforms.uPx === K.U.uPx) m.uniforms.uPx = s.zpx; s.zpxN = s.mats.length; }
  s.zpx.value = K.U.uPx.value * scale;
}
// the view's turn about up (ZOOM.az, degrees: the thread's ladder faces you): from the camera on a page (GL.world is not
// moved there), from your head in a headset (taken into GL.world's frame; the camera's own pose is never asked for)
const _zm = new THREE.Matrix4(), _zv = new THREE.Vector3();
function zoomFacing() {
  if (GL.renderer.xr.isPresenting) { _zm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _zv.copy(XR.head).applyMatrix4(_zm); }
  else _zv.copy(GL.camera.position);
  ZOOM.az = Math.atan2(_zv.x, _zv.z) / D2R;
}
// the scale read-out in the page's panel, above the story and explore mode (the headset's: the thread's label in the
// scene and the panel's foot, xrHint): the stop that leads now, its size and its count, from FACTS
// (not in a headset, where it is not shown; on a page at most every 100 ms: the view's size changes every frame)
const ZPANEL = { el: null, s: '', at: 0 };
function zoomPanel() {
  if (GL.renderer.xr.isPresenting) return;
  const now = performance.now();
  if (now - ZPANEL.at < 100 && now >= ZPANEL.at) return;
  ZPANEL.at = now;
  if (!ZPANEL.el) {
    const p = $('#panel'), st = $('#story');
    if (!p || !st) return;
    ZPANEL.el = document.createElement('div');
    ZPANEL.el.id = 'zscale';
    ZPANEL.el.setAttribute('aria-live', 'off');
    // (held at the panel's top while the story scrolls under it: always on screen)
    ZPANEL.el.style.cssText = 'position:sticky;top:0;z-index:3;font-size:15px;line-height:1.35;color:var(--muted);margin:-12px 0 10px;padding:6px 10px;border-left:3px solid ' + ZCOL.measured + ';background:linear-gradient(rgba(255,196,107,0.09),rgba(255,196,107,0.09)),var(--panel-solid,#f3f6fb);border-radius:4px;box-shadow:0 6px 10px -6px rgba(0,0,0,0.35)';
    p.insertBefore(ZPANEL.el, st);
  }
  // (held flush with the panel's top edge, whatever its padding in this layout: no strip of text above it)
  const top = -parseFloat(getComputedStyle(ZPANEL.el.parentNode).paddingTop) + 'px';
  if (ZPANEL.el.style.top !== top) ZPANEL.el.style.top = top;
  const r = zoomReadout(ZOOM.now.stop), s =`<b style="color:var(--ink)">${esc(r[1])}</b> · ${esc(r[2])} <span style="opacity:0.7">(${esc(r[0])}; the view: ${esc(zoomSize(Math.pow(10, ZOOM.now.z)))})</span>`;
  if (s !== ZPANEL.s) {
    const h0 = ZPANEL.el.offsetHeight;
    ZPANEL.s = s; ZPANEL.el.innerHTML = s;
    if (ZPANEL.el.offsetHeight !== h0) zoomHeadClear();   // (a read-out that wraps to one more line, or one fewer)
  }
}
// the panel's line below which nothing is under the read-out once it is held at the top (its foot then: sticky's top is
// taken from the panel's padding edge); the panel's own top without it
function zoomClearTop(p, pr) {
  pr = pr || p.getBoundingClientRect();
  const el = ZPANEL.el, top = pr.top + p.clientTop;
  if (!el || !el.offsetParent) return top;
  return top + parseFloat(getComputedStyle(p).paddingTop) + (parseFloat(getComputedStyle(el).top) || 0) + el.offsetHeight;
}
// scroll the panel to `top`, giving the chapter room at its foot when the panel cannot go that far (the last line of a
// chapter, with a heading to take out of sight under the read-out); the room goes when the chapter changes
function zoomScroll(p, sec, top, smooth) {
  const short = top - (p.scrollHeight - p.clientHeight);
  if (short > 0 && sec) sec.style.paddingBottom = Math.ceil((parseFloat(sec.style.paddingBottom) || 0) + short) + 'px';
  if (smooth) p.scrollTo({ top, behavior: 'smooth' }); else p.scrollTop = top;
}
// a chapter's heading is shown whole below the read-out or scrolled out of sight under it, never cut in half (after the
// read-out changes height while it is held at the top)
function zoomHeadClear() {
  const p = $('#panel'), sec = $('#story .ch.on'), h = sec && sec.querySelector('h1, h2');
  if (!p || !h || document.body.classList.contains('exploring')) return;
  const hr = h.getBoundingClientRect(), edge = zoomClearTop(p);
  if (hr.top < edge && hr.bottom > edge) zoomScroll(p, sec, p.scrollTop + hr.bottom - edge + 4, false);
}
