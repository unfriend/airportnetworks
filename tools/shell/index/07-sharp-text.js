// ------------------------------------------------------------- sharp text (v174, on by default v175) --
// Sharp text (the owner, 20 November 2026, after the rendering lab's composition layers: "a trick to make text
// supersharp in vr and ar on quest"; tried on a Quest in v174, "the sharp text works ... all of them do it so just use
// the cheapest one per default"; v177: "sharp text is also important in ar, it is ok that it does not hide in that case,
// also make the menu use the sharp text feature"): the story's two panels (its text and its play bar, HOST.cur.panels(),
// 1024 x 1200 and 1024 x 176 in every story) and the shell's menu (HOST.collab.sharpMenu(), 720 x 1920, only its top
// rows shown) as WebXR quad layers. A layer is the headset compositor's own: it samples the panel's
// canvas once, at the display's resolution, as it warps the picture for the lenses. A panel in the scene is drawn into
// the eye buffer first (at its resolution, its scale and fixed foveation) and that picture is warped again.
// This headset's own (xrSharp2, a new key in v175 so every device starts once on the new default; #sharp=...). On by
// default only in Quest Browser, where it was tried (v176: its half extents are its own, so a browser that follows the
// spec would show the text in the middle quarter of a dark panel); elsewhere off until set, then with full extents:
//  - 'layer' (the default, the cheapest): behind the scene. The panel's own material erases the eye buffer where it is,
//    by the canvas's alpha (a hole), so what stands in front of it (Cards: in 3D) or is drawn over it (on top: the menu,
//    the rays and their dots) still covers it
//  - 'text': the same with quality 'text-optimized' (the compositor's own filter for reading, where it has one: extra
//    work for the compositor every frame)
//  - 'front': in front of everything, the panel drawn into nothing in the eye buffer (no hole; it covers the rays, their
//    dots and the menu: a fallback for a headset that ignored the eye buffer's alpha)
//  - 'off': the panels as ever. Off as a session starts asks for nothing new
// Any other value asks for the 'layers' feature as a session starts (request); when the session has it, the three quad
// layers its value needs (the text, the bar and the menu: behind for layer and text, in front for front) go into the one
// updateRenderState three.js makes, with its XRWebGLLayer (the spec allows it in renderState.layers; layers added later
// blacked out the lab's WebGPU view). In that session layer, text and off switch live; to or from front, from the next.
// three.js r128 reads renderState.baseLayer every frame, null once layers are set: this session's renderState answers
// with its XRWebGLLayer then (shim). Each frame after the story's (HOST.loading.wrap) a layer is placed from its panel's
// world matrix in the space three.js's poses are in (poseSpace), and written (texSubImage2D, flipped, premultiplied, the
// GL state put back) only when the panel was drawn again (P.nd), every 100 ms at most; its material changes from the
// next frame, and it goes out of sight a frame after its panel is drawn as ever again, so the hole and the layer never
// part. Width and height are half the panel's (Quest Browser takes half extents, as the lab found; #sharpsize=full for
// the spec's full ones). In AR a layer behind the scene is not covered by the real world's occlusion. Tried on a Quest
// in v174 (sharper in every value); the rest is in docs/agents/shell.md, "Sharp text".
Object.assign(HOST.xr, (function () {
  const MODES = ['off', 'layer', 'text', 'front'], GAP = 100;
  // (Quest Browser: on by default and half extents; any other browser: off until set, and the spec's full extents)
  const QUEST = /OculusBrowser/, def = ua => (QUEST.test(ua || '') ? 'layer' : 'off');
  const SH = { v: def(navigator.userAgent), full: !QUEST.test(navigator.userAgent), s: null, space: null, binding: null, gl: null, L: [], order: '', mats: new Set(), rs: new WeakMap(), err: '',
    n: 0, ms: 0, sum: 0, cnt: 0, at: 0, pause: 0, clean: true };
  const orderOf = v => (v === 'front' ? 'front' : 'behind');
  // (the size as its words: 'half', the half extents Quest Browser takes, or 'full', the spec's)
  HOST.settings.def({ key: 'sharp', store: 'xrSharp2', def: () => (/OculusBrowser/.test(navigator.userAgent) ? 'layer' : 'off'), kind: 'pick', values: ['off', 'layer', 'text', 'front'], link: 'sharp',
    get: () => SH.v, set: v => HOST.xr.setSharp(v) });
  HOST.settings.def({ key: 'sharpSize', store: 'xrSharpSize', def: () => (/OculusBrowser/.test(navigator.userAgent) ? 'half' : 'full'), kind: 'pick', values: ['full', 'half'], link: 'sharpsize',
    get: () => (SH.full ? 'full' : 'half'), set: v => HOST.xr.setSharpSize(v) });
  SH.v = HOST.settings.load('sharp'); SH.full = HOST.settings.load('sharpSize') === 'full';
  const can = () => typeof XRWebGLBinding === 'function' && typeof XRRigidTransform === 'function' && typeof XRWebGLBinding.prototype.createQuadLayer === 'function';
  const msg = e => String((e && e.message) || e).slice(0, 80);
  const log = (ev, o) => { try { if (HOST.collab && HOST.collab.log) HOST.collab.log(ev, o); } catch (e) { /* no log */ } };
  const live = () => !!(SH.gl && SH.s && SH.s === HOST.session);
  // as a session starts (request, before a story gives it to three.js): a space to make the layers in, and the session's
  // updateRenderState taken, so the layers go in with three.js's own first call ({ baseLayer }); refused, as three.js asked
  async function prep(s) {
    if (SH.s) reset();
    SH.err = '';
    if (!s || SH.v === 'off' || !can()) return;
    if (!Array.from(s.enabledFeatures || []).includes('layers')) { SH.err = 'no layers in this session'; log('sharp text', { err: SH.err }); return; }
    try { SH.space = await s.requestReferenceSpace('local'); } catch (e) { SH.err = 'no space: ' + msg(e); return; }
    SH.s = s;
    const orig = s.updateRenderState;
    s.updateRenderState = function (st) {
      // (a later { baseLayer }, as a second setSession would make, replaces the list: the layers are gone, the holes too)
      if (SH.s === s && SH.gl && st && st.baseLayer && st.baseLayer !== SH.gl) { drop('a new base layer'); return orig.call(s, st); }
      if (SH.s === s && !SH.gl && st && st.baseLayer && !st.layers) {
        const list = make(s, st.baseLayer);
        if (list) {
          const n = { layers: list };
          for (const k of Object.keys(st)) if (k !== 'baseLayer') n[k] = st[k];
          try { orig.call(s, n); SH.gl = st.baseLayer; shim(s); log('sharp text', { layers: SH.L.length, v: SH.v }); return; } catch (e) {
            SH.err = 'layers refused: ' + msg(e); SH.L = []; SH.binding = null; log('sharp text', { err: SH.err });
          }
        }
      }
      return orig.call(s, st);
    };
    const q = HOST.quiet; HOST.quiet = true;   // (the shell's own listener: a story change never takes it)
    try { s.addEventListener('end', () => { if (SH.s === s) reset(); }); } finally { HOST.quiet = q; }
  }
  // the layers the value needs: the story's two panels and the menu (each the size of its canvas, RGBA8: its colours as
  // they are, where SRGB8_ALPHA8 showed them too dark in the lab), out of sight until shown; the session's list: behind
  // three.js's layer, or in front of it (v174 made four, for comparing in one session; v175 two; v177 three, the menu's)
  function make(s, base) {
    try {
      const gl = HOST.renderer.getContext(), b = new XRWebGLBinding(s, gl);
      const one = (which, order, w, h) => {
        const init = { space: SH.space, viewPixelWidth: w, viewPixelHeight: h, layout: 'mono' };
        if (typeof gl.RGBA8 === 'number') init.colorFormat = gl.RGBA8;
        return { which, order, w, h, layer: b.createQuadLayer(init), P: null, on: false, out: false, has: false, nd: -1, at: 0, fail: 0, retry: 0 };
      };
      // (v177: the shell's menu too, behind the scene only, after the panels' so the compositor draws it over them; in
      // front it would cover the Story tab's mirrors, the notices and the rays that point at it, so there it stays as ever)
      const order = orderOf(SH.v), L = [one('main', order, 1024, 1200), one('foot', order, 1024, 176)];
      if (order === 'behind') L.push(one('menu', order, 720, 1920));
      for (const x of L) away(x);
      SH.binding = b; SH.L = L; SH.order = order;
      const ls = L.map(x => x.layer);
      return order === 'front' ? [base].concat(ls) : ls.concat([base]);
    } catch (e) { SH.err = 'no quad layers: ' + msg(e); log('sharp text', { err: SH.err }); return null; }
  }
  // out of sight: a millimetre wide, a kilometre under the floor
  function away(L) {
    try { L.layer.transform = new XRRigidTransform({ x: 0, y: -1000, z: 0 }); L.layer.width = L.layer.height = 0.001; } catch (e) { /* gone with its session */ }
    L.out = true; L.on = false; L.has = false;
  }
  function shim(s) {
    const d = typeof XRSession === 'function' && Object.getOwnPropertyDescriptor(XRSession.prototype, 'renderState');
    if (!d || !d.get) return;
    Object.defineProperty(s, 'renderState', { configurable: true, get() {
      const r = d.get.call(s);
      if (!r || r.baseLayer || SH.s !== s || !SH.gl) return r;
      let w = SH.rs.get(r);
      if (!w) { w = { baseLayer: SH.gl, depthNear: r.depthNear, depthFar: r.depthFar, inlineVerticalFieldOfView: r.inlineVerticalFieldOfView, layers: r.layers }; SH.rs.set(r, w); }
      return w;
    } });
  }
  // a panel's material: 'hole' erases the eye buffer by its alpha (dst * (1 - a)), 'none' draws nothing, null as it was
  const BL = ['blending', 'blendEquation', 'blendSrc', 'blendDst', 'blendEquationAlpha', 'blendSrcAlpha', 'blendDstAlpha'];
  function blend(m, kind) {
    const u = m.userData;
    if (!kind) { if (u.sharp) { for (const k of BL) m[k] = u.sharp.o[k]; u.sharp = null; } SH.mats.delete(m); return; }
    if (!u.sharp) { const o = {}; for (const k of BL) o[k] = m[k]; u.sharp = { o, kind: '' }; SH.mats.add(m); }
    if (u.sharp.kind === kind) return;
    u.sharp.kind = kind;
    const dst = kind === 'hole' ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor;
    Object.assign(m, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendEquationAlpha: THREE.AddEquation,
      blendSrc: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDst: dst, blendDstAlpha: dst });
  }
  function reset() {
    for (const m of [...SH.mats]) blend(m, null);
    SH.s = SH.gl = SH.binding = SH.space = null; SH.L = []; SH.n = 0; SH.order = '';
  }
  // the session's layers no longer usable (still its session): the panels drawn as ever, nothing more tried
  function drop(why) {
    for (const m of [...SH.mats]) blend(m, null);
    SH.s = SH.gl = SH.binding = null; SH.L = []; SH.n = 0; SH.order = ''; SH.err = why; log('sharp text', { err: why });
  }
  // a layer that could not be placed or written: its panel back in the eye buffer at once (no hole without the layer);
  // after 90 failures in a row (getSubImage throws until the layers took effect; a system menu may hold it longer)
  // tried again every 2 s, not given up for the session
  function fail(L, what, e) {
    L.fail++; L.has = false;
    if (L.fail >= 90) L.retry = performance.now() + 2000;
    if (L.fail === 90) { SH.err = what + ': ' + msg(e); log('sharp text', { err: SH.err, which: L.which, order: L.order }); }
  }
  const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _u = new THREE.Vector3();
  // (the bench's switch engine.strips, the Cloud Forest test scene, plan row CF) a story panel whose card is kept from its
  // layer in frame f: its whole paint put off a frame after a chapter's change (P.stw), its strips still going to its
  // texture (P.stq), or f the frame its last strip and the card's mipmaps went in (P.stf, that frame's XRFrame)
  const held = (P, f) => !!(P && (P.stw || P.stq || (P.stf && P.stf === f)));
  // shown: it and every parent up to a scene visible
  const shown = o => { for (let n = 0; o && n < 64; o = o.parent, n++) { if (!o.visible) return false; if (o.isScene) return true; } return false; };
  // each frame after the story's (none: nothing on show, as while the next story builds)
  function step(f, none) {
    if (!f || !live()) return;
    const now = performance.now();
    SH.clean = SH.mats.size === 0;   // (the frame just drawn had no hole: what a picture of the eye buffer needs, sharpPause)
    // (the panels and the menu as they are drawn now, whatever the value: one not drawn at all goes out of sight at once,
    // one drawn as ever again a frame later; none while the next story builds)
    let sp = null, mn = null;
    const want0 = SH.v !== 'off' && now >= SH.pause;
    if (!none && HOST.cur && typeof HOST.cur.panels === 'function') { try { sp = HOST.cur.panels(); } catch (e) { sp = null; HOST.storyFault('panels', e); } }
    if (!none && HOST.collab && typeof HOST.collab.sharpMenu === 'function') { try { mn = HOST.collab.sharpMenu(); } catch (e) { mn = null; } }   // (the shell's menu, v177)
    const space = HOST.xr.poseSpace ? HOST.xr.poseSpace() : null, front = SH.v === 'front', want = new Map();
    // (writes further apart while they are slow: 100 ms, or 20 times a write's mean time)
    const gap = Math.max(GAP, SH.ms * 20);
    let n = 0;
    for (const L of SH.L) {
      const P = L.which === 'menu' ? mn : sp && sp[L.which], m = P && P.mesh && P.mesh.material;
      const drawn = !!(m && P.cv && m.visible !== false && shown(P.mesh));
      // (plan row PB: in front, a panel seen from behind, its plain back shown, puts its layer out of sight: the eye buffer
      // under a layer in front could not show the back if the compositor drew a quad's back face, which the spec forbids
      // but no headset has shown us; behind the scene the opaque back covers the layer whatever the compositor does)
      const on = drawn && want0 && !(front && P.back && P.back.mesh && P.back.mesh.visible) && !!space && P.cv.width === L.w && P.cv.height === L.h && (L.order === 'front') === front && (L.fail < 90 || now >= L.retry);
      if (!on) {
        // (not drawn at all, a panel hidden or the menu closed: out of sight at once; drawn as ever again from the next
        // frame: out of sight a frame later, so the hole and the layer go together)
        if (!drawn) { if (!L.out) away(L); L.on = false; } else if (L.on) L.on = false; else if (!L.out) away(L);
        continue;
      }
      if (L.P !== P) { L.P = P; L.nd = -1; L.has = false; }
      L.on = true; L.out = false;
      const ly = L.layer, g = (P.mesh.geometry && P.mesh.geometry.parameters) || {}, k = SH.full ? 1 : 0.5;
      P.mesh.matrixWorld.decompose(_p, _q, _s);
      // (a mesh that shows only its canvas's top rows, crop of it, as the menu does: the layer holds the whole canvas, so
      // its quad is the whole canvas's, its top edge where the mesh's is; the rows below are clear in the canvas)
      const crop = P.f > 0 && P.f < 1 ? P.f : 1, sh = Math.abs((g.height || 1) * _s.y), gh = sh / crop;
      if (crop < 1) _p.addScaledVector(_u.set(0, 1, 0).applyQuaternion(_q), sh / 2 - gh / 2);
      try {
        if (ly.space !== space) ly.space = space;
        ly.transform = new XRRigidTransform({ x: _p.x, y: _p.y, z: _p.z }, { x: _q.x, y: _q.y, z: _q.z, w: _q.w });
        ly.width = Math.max(0.001, Math.abs((g.width || 1) * _s.x) * k);
        ly.height = Math.max(0.001, gh * k);
        if ('quality' in ly) { const qv = SH.v === 'text' ? 'text-optimized' : 'default'; if (ly.quality !== qv) ly.quality = qv; }
      } catch (e) { fail(L, 'place', e); continue; }
      // (written when it has nothing, when the compositor asks, at once when the menu was drawn again whole (its texture's
      // version: a tab, a page), else when its canvas changed and the gap has passed: 50 ms for the menu's patches, its
      // buttons' light as you point, 100 ms for the panels; longer while writes are slow; and (the bench's switches
      // engine.strips and engine.split) not while a story panel's card is held, from a chapter's paint put off through its
      // strips to the frame of its last strip, or a whole paint's frame and its send's (P.stf: held), so the layer's whole
      // write never shares a frame with the paint, a strip, the send or the mipmaps but comes the frame after at the
      // earliest; the foot's held with the main card's, so the two change together. Never held: a layer with nothing, and
      // one the compositor asks for (its contents lost): a lost layer seen through the hole for a frame or two would show,
      // a frame's cost on that rare meeting would not (the review of v401, the Cloud Forest test scene, plan row CF). The
      // menu's whole (P.nv) is its own texture's version, never a story card's)
      const nd = P.nd || 0, redraw = !!ly.needsRedraw, whole = P.nv !== undefined && P.nv !== L.nv;
      const g2 = L.which === 'menu' ? Math.max(50, SH.ms * 10) : gap;
      if (!L.has || redraw || whole || (L.nd !== nd && now - L.at >= g2 && !held(P, f) && !(L.which === 'foot' && held(sp && sp.main, f)))) write(L, P, f, nd, now);
      if (L.has) { want.set(m, L.order === 'front' ? 'none' : 'hole'); n++; }   // (the hole only once the layer has the panel)
    }
    for (const m of [...SH.mats]) if (!want.has(m)) blend(m, null);
    for (const [m, kind] of want) blend(m, kind);
    SH.n = n;
  }
  // the panel's canvas into the layer's texture for this frame (getSubImage throws until the updateRenderState that added
  // the layer took effect: tried again on later frames, given up after 90)
  function write(L, P, f, nd, now) {
    const gl = HOST.renderer.getContext(), t0 = performance.now();
    let sub;
    try { sub = SH.binding.getSubImage(L.layer, f); } catch (e) { fail(L, 'getSubImage', e); return; }
    const w2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const was = [gl.getParameter(gl.TEXTURE_BINDING_2D), gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL),
      gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL), gl.getParameter(gl.UNPACK_ALIGNMENT)];
    // (UNPACK_ROW_LENGTH is put back to 0, WebGL's own value, not read: no file of this app leaves it set between frames
    // (the shell's files, the stories, the studio and three.js r128, whose copyTextureToTexture3D puts its own back,
    // searched in December 2026; a new part or a newer three.js that sets it must put it back too), and Chromium's GL
    // client keeps no copy of it, so its read waited for the GPU process to run the whole frame's commands, 1.5 ms on
    // average and up to 5 ms a write in q3u's traces at v346: plan row M2b, single-frame hitches. Every other value read
    // here is answered in the page (Blink's own copies; the GL client's copies of UNPACK_ALIGNMENT and UNPACK_SKIP_*,
    // which it never sends to the GPU process). The bench's switch sharp.read, 1: read as before, for one A/B job; read
    // each write)
    const rr = HOST.bench && HOST.bench.ab ? HOST.bench.ab('sharp.read', 0) : 0;
    const was2 = w2 ? [rr ? gl.getParameter(gl.UNPACK_ROW_LENGTH) : 0, gl.getParameter(gl.UNPACK_SKIP_PIXELS), gl.getParameter(gl.UNPACK_SKIP_ROWS), gl.getParameter(gl.PIXEL_UNPACK_BUFFER_BINDING)] : null;
    try {
      if (w2) { gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); }
      gl.bindTexture(gl.TEXTURE_2D, sub.colorTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      const vp = sub.viewport || { x: 0, y: 0 };
      gl.texSubImage2D(gl.TEXTURE_2D, 0, vp.x || 0, vp.y || 0, gl.RGBA, gl.UNSIGNED_BYTE, P.cv);
      L.nd = nd; L.nv = P.nv; L.has = true; L.at = now; L.fail = 0;
    } catch (e) { fail(L, 'write', e); } finally {
      gl.bindTexture(gl.TEXTURE_2D, was[0]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, was[1]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, was[2]);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, was[3]); gl.pixelStorei(gl.UNPACK_ALIGNMENT, was[4]);
      if (was2) { gl.pixelStorei(gl.UNPACK_ROW_LENGTH, was2[0]); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, was2[1]); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, was2[2]); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, was2[3]); }
    }
    SH.sum += performance.now() - t0; SH.cnt++;
    if (now - SH.at > 2000) { SH.ms = SH.cnt ? SH.sum / SH.cnt : 0; SH.sum = SH.cnt = 0; SH.at = now; }
  }
  return {
    // the value (sharps(): the four, in the order of the Settings tab's row); sharpState() what this session has ({ v, can, live,
    // layers, order: 'behind' or 'front' (the session's layers), dropped: why the VR ladder dropped the layers, or '',
    // next: the value needs the next session, shown, err, ms: a write's mean time, size }); sharpAsk, sharpPrep and
    // sharpStep for request and the frames
    sharp: () => SH.v,
    sharps: () => MODES.slice(),
    setSharp(v) {
      if (!MODES.includes(v) || v === SH.v) return;
      SH.v = v;
      HOST.settings.save('sharp', v);
      if (v !== 'off' && HOST.xr.layersAgain) HOST.xr.layersAgain();   // (set by hand: the layers asked for again, after the VR ladder dropped them)
      if (HOST.session) log('sharp text', { v, live: live() });
    },
    setSharpSize(v) { SH.full = v === 'full'; HOST.settings.save('sharpSize', SH.full ? 'full' : 'half'); },
    // (v328, the room's settings reset) this browser's default value and size again
    sharpDefaults() { HOST.xr.setSharp(def(navigator.userAgent)); HOST.xr.setSharpSize(QUEST.test(navigator.userAgent) ? 'half' : 'full'); },
    // the default for a browser (its user agent): 'layer' in Quest Browser, else 'off'
    sharpDefault: ua => def(ua),
    sharpAsk: () => SH.v !== 'off' && can(),
    // the panels drawn as ever in the eye buffer for a moment (the developer notebook's pictures read it back): true once
    // the frame just drawn had no hole, so the picture can be taken now; asked again each frame while it waits
    sharpPause() { SH.pause = performance.now() + 600; return !live() || SH.clean; },
    sharpPrep: prep,
    sharpStep: step,
    sharpState: () => ({ v: SH.v, can: can(), live: live(), layers: live() ? SH.L.length : 0, order: live() ? SH.order : '', dropped: HOST.xr.layersDropped ? HOST.xr.layersDropped() : '',
      next: live() && SH.v !== 'off' && orderOf(SH.v) !== SH.order, shown: live() ? SH.n : 0, err: SH.err, ms: Math.round(SH.ms * 10) / 10, size: SH.full ? 'full' : 'half' }),
  };
})());
