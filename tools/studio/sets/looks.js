// The items' looks (not a set of its own: the engine's items use them). Nothing of them is see-through (v131; the owner,
// 10 November 2026: "All transparent things are problematic when it comes to framerate in edit mode i feel, can we
// somehow reduce them?"): a see-through layer is drawn again over what is behind it, and a box round you or a few large
// ones fill a headset's view several layers deep. So every look is opaque lines, small opaque meshes and opaque tags; what
// lit up by opacity lights up by colour. A trigger cube: its edges in its colour (its own colour while you are in it,
// lighter pointed at or selected, else darker) and its name over it, an unseen box where its fill was (what the pointer
// finds, from inside too) and, when selected, a ball at each corner to stretch it by. A sound: a small speaker (a ball
// and a cone) in its colour, a thin ring on the floor where it stops being at full volume and, for a sound that follows
// a model, a thin line to what it follows. A cut-out: a box with dashed red-orange edges and solid ticks at its corners
// (v125: its faint fill cost a headset's frame rate; pointed at or selected its edges light up: lighter, their dashes
// denser, its ticks longer; cutting nothing, darker). A group (selected, while editing): a dashed box round all its
// members, in its colour (its name is the selection's label). A shape: a cube, a ball, a cylinder or a plane, lit in its
// colour, or (hiding things) drawn into the depth only, so it hides what stands behind it and is otherwise invisible
// (while editing its edges show where it is: a ball's three great circles, a cylinder's rims and four lines along it, a
// plane's outline; an unseen fill for the pointer). An empty: a small axis cross and its name, drawn only while editing.
// A model still loading (or one this device cannot find): a grey box with a line of text over it. Each item's colour
// comes from its id, so it is the same on every device (a cut-out's is one for all; a shape's is its record's). A cube
// switched off for you by another cube, a sequence or a press (v154): its edges much darker, still opaque.
const LOOKS = (function () {
  const PAL = ['#46d9ff', '#ffb43b', '#3ee08f', '#ff5ad9', '#9db4ff', '#ff7a59', '#c3e85a', '#c08cff', '#5fe0c8', '#ffe066'];
  const colOf = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
  // (v243: the speakers' balls 12 x 8, their cones 12 sides and the rings 64: 168, 24 and 128 triangles, they were 352, 40
  // and 192; the corner balls and the unseen balls the pointer finds are the same ball)
  const box = new THREE.BoxGeometry(1, 1, 1), edges = new THREE.EdgesGeometry(box), ball = new THREE.SphereGeometry(1, 12, 8);
  const cone = new THREE.ConeGeometry(0.5, 1, 12, 1, true), RING = new THREE.RingGeometry(0.985, 1, 64).rotateX(-Math.PI / 2);
  // ---- drawn together (v136; the owner, of editing: "The edit mode still has worse framerates than not editing, why?").
  // Every look below is its own objects, as the engine and the tests know them (where they are, shown or not, their
  // colours), but the tags and the lines are not drawn one by one: each marked (userData.bt) and put on a layer no camera
  // sees (BT.layer), and each time the scene is drawn (its onBeforeRender, after three.js has made every matrix current
  // and before it lists what to draw) the ones shown are gathered (traverseVisible: what is hidden, or under something
  // hidden, is left out) and drawn in a few draws: every tag in one (their pictures on one canvas, BT.atlas, an instanced
  // quad each, turned to the eye as a sprite is), the lines in one a kind (each drawn as before: in the scene's depth or
  // over everything, by its order; a dashed one as its dashes). Until then each tag, edge, tick and cross was a draw of its
  // own, twice in a headset (one an eye): about a hundred more a frame while editing a scene of forty items
  // (v242: the speakers' balls, cones and rings and the empties' dots likewise, one instanced draw for each kind, BT.inst:
  // seventeen sounds were 51 draws an eye while editing)
  const BT = { layer: 31, vis: 0, dn: 0, dn0: -1, scene: null, renderer: null, tagMesh: null, atlas: null, lines: new Map(), dash: new Map(), inst: new Map(), stats: { tags: 0, lines: 0, meshes: 0, draws: 0, uploads: 0, grew: 0, sent: 0, walked: 0, instSent: 0 } };
  const _bm = new THREE.Matrix4(), _bv = new THREE.Vector3(), _bc = new THREE.Color(), _bcam = new THREE.Vector3();
  function batched(o, kind) { o.userData.bt = kind; o.layers.set(BT.layer); return o; }
  // (v246) a look whose state changed (what is shown in it, its sizes, its colours): the kept gathering is made again
  // (BT.vis, fill) and its root walked (the studio's roots: what a look() sets each frame is the same numbers until then)
  const lookSt = o => { BT.vis++; if (typeof wkTouch === 'function') wkTouch(o); };
  const stK = (o, k) => (o.selected ? 1 : 0) + (o.hot ? 2 : 0) + (o.off ? 4 : 0) + (o.inside ? 8 : 0) + (o.on ? 16 : 0) + (o.editing ? 32 : 0) + (o.hid ? 64 : 0) + ((typeof o.hotCorner === 'number' ? o.hotCorner + 2 : 0) << 7) + (k || 0) * 4096;
  // (v245) what the pointer finds but nobody sees (an unseen box or ball, its material visible: false) is hidden from the
  // render too: three.js's project tested each against the eyes' frustum and asked the geometry's buffers for it every
  // frame (74 in bliss-xp while editing) only to draw nothing. The pointer's ray tests it as before (a raycaster passes
  // over nothing hidden it is handed: pickables), and the walks still place it (a hidden node's own matrix is made). The
  // switch proxies: false (window.__studioDev, e2_scene.js) puts them back in the render's walk, as before
  function unseen(m) { m.userData.unseen = true; m.visible = typeof DEV !== 'undefined' && DEV.proxies === false; return m; }
  // the tags' canvas: rows 64 px tall (8 px apart, and 8 px between tags, so their smaller pictures keep apart), 2,048 px
  // wide, as tall as needed (512 to 4,096 px, doubling); each tag a place on it while it has words to show, drawn there
  // and sent on its own when its words change (texSubImage2D, as the panels' patches), the whole canvas only when it grows
  const AT = { w: 2048, row: 64, gap: 8, max: 4096 };
  function atlas() {
    if (BT.atlas) return BT.atlas;
    const cv = document.createElement('canvas'); cv.width = AT.w; cv.height = 512;
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
    return (BT.atlas = { cv, ctx: cv.getContext('2d'), tex, rows: [], sent: [] });
  }
  // a place of width w (rows of places, first fit in their gaps); null when the canvas is full at its largest
  function atPlace(w) {
    const A = atlas(), rh = AT.row + AT.gap, n = Math.floor(A.cv.height / rh);
    for (let r = 0; r < n; r++) {
      const row = A.rows[r] || (A.rows[r] = []);
      let x = 0;
      for (const p of row) { if (p.x - x >= w + AT.gap) break; x = p.x + p.w + AT.gap; }
      if (x + w <= A.cv.width) { const p = { r, x, y: r * rh, w }; row.push(p); row.sort((a, b) => a.x - b.x); return p; }
    }
    if (A.cv.height >= AT.max) return null;
    // grown: a canvas twice as tall with what the old one held, sent whole. (three.js stage 1: r187 makes a texture's room
    // on the card once, at its first size (texStorage2D), and sends a taller picture into that room with no word but
    // GL_INVALID_VALUE: the old picture stayed, and every tag was drawn from the wrong place of it, other words, stretched,
    // clipped, or none; both Quest 3s, as editing came on with the room's tags drawn already. So on r187 the texture is let
    // go first and made anew at the new size by the next render; r128 makes its room again at each whole upload)
    const old = A.cv, cv = document.createElement('canvas'); cv.width = old.width; cv.height = old.height * 2;
    cv.getContext('2d').drawImage(old, 0, 0);
    if (THREE.COMPAT && THREE.COMPAT.rev >= 150) A.tex.dispose();
    A.cv = cv; A.ctx = cv.getContext('2d'); A.tex.image = cv; A.tex.needsUpdate = true; A.sent.length = 0; BT.stats.grew++;
    return atPlace(w);
  }
  function atFree(p) { if (!p || !BT.atlas) return; const row = BT.atlas.rows[p.r]; const k = row ? row.indexOf(p) : -1; if (k >= 0) row.splice(k, 1); }
  // a tag's picture on the canvas, at its place (a new place when its width changed), and to be sent
  function atDraw(T) {
    const A = atlas(), cv = T.cv;
    if (!T.at || T.at.w !== cv.width) { atFree(T.at); T.at = atPlace(cv.width); if (!T.at) return; }
    const p = T.at;
    A.ctx.clearRect(p.x, p.y, p.w, AT.row); A.ctx.drawImage(cv, p.x, p.y);
    A.sent.push([cv, p.x, p.y]);
  }
  // the canvas's changed places sent (or, not on the GPU yet or grown, the whole canvas as it goes there)
  function atSend() {
    const A = BT.atlas, R = BT.renderer;
    if (!A || !A.sent.length) return;
    const T = A.tex, list = A.sent.splice(0);
    try {
      const gl = R.getContext(), pr = R.properties.get(T), wt = pr && pr.__webglTexture;
      if (!wt || pr.__version !== T.version) return;   // (its upload to come carries the canvas as it is now)
      if (!R.capabilities.isWebGL2) { T.needsUpdate = true; return; }
      R.state.bindTexture(gl.TEXTURE_2D, wt);
      // (r187 keeps its own pixel store and sets the colour space conversion at each upload of its own: through its state,
      // as the engine's panelPatch, tools/engine/e6_panels.js; r128: the three raw calls)
      const S = R.state;
      if (S.pixelStorei) {
        const cm = THREE.ColorManagement, own = !T.colorSpace || cm.getPrimaries(T.colorSpace) === cm.getPrimaries(cm.workingColorSpace);
        S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, T.flipY); S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, T.premultiplyAlpha); S.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, own ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
      } else { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, T.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, T.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); }
      for (const [cv, x, y] of list) gl.texSubImage2D(gl.TEXTURE_2D, 0, x, T.flipY ? A.cv.height - y - cv.height : y, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.generateMipmap(gl.TEXTURE_2D);
      BT.stats.uploads += list.length;
    } catch (e) { T.needsUpdate = true; }
  }
  // every tag: an instanced quad at the tag's place, its size the sprite's (as three.js sizes a sprite: its scale in the
  // world, in the eye's frame), its bottom's middle at that place (the sprites' centre, 0.5, 0), its picture its place on
  // the canvas; opaque, its clear corners cut away (as the sprites' alphaTest 0.5), over everything (no depth test), after
  // the items (renderOrder 12)
  const TAG_VS = 'attribute vec3 iPos; attribute vec2 iSize; attribute vec4 iUV; varying vec2 vUv;\n' +
    'void main() { vec4 mv = viewMatrix * vec4(iPos, 1.0); mv.xy += vec2(position.x, position.y + 0.5) * iSize; vUv = mix(iUV.xy, iUV.zw, uv); gl_Position = projectionMatrix * mv; }';
  const TAG_FS = 'uniform sampler2D map; varying vec2 vUv;\nvoid main() { vec4 t = texture2D(map, vUv); if (t.a < 0.5) discard; gl_FragColor = t; }';
  function tagMesh(n) {
    const M = BT.tagMesh;
    if (M && M.cap >= n) return M;
    if (M) { M.mesh.parent && M.mesh.parent.remove(M.mesh); M.mesh.geometry.dispose(); }
    const cap = Math.max(64, (M ? M.cap : 0) * 2, n), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1);
    g.setIndex(q.index); g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    const A = { iPos: 3, iSize: 2, iUV: 4 };
    for (const k in A) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(cap * A[k]), A[k]).setUsage(THREE.DynamicDrawUsage));
    const mat = M ? M.mesh.material : new THREE.ShaderMaterial({ uniforms: { map: { value: atlas().tex } }, vertexShader: TAG_VS, fragmentShader: TAG_FS, depthTest: false, depthWrite: false });
    const mesh = new THREE.Mesh(g, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 12; mesh.matrixAutoUpdate = false; mesh.visible = false; mesh.userData.btMesh = 'tags';
    BT.scene.add(mesh); mesh.__own = true;
    return (BT.tagMesh = { mesh, cap });
  }
  // (v247, tagruns) the tags' three buffers on the GPU, found as three.js makes them (its bufferData seen once, in the render
  // that first draws a new tag mesh), so a frame where a few tags moved sends their few stretches itself (bufferSubData, as
  // the tags' canvas sends its patches: atSend), not one stretch from the first to the last: the moving tags lie apart in
  // the back-to-front order (bliss-xp: ten moving tags sent 134 of 138 a frame). WebGL 2 only; else, or not found, or the
  // context lost, three.js's one stretch as before
  const TB = { arrays: null, bufs: new Map(), gl: null, prev: null, on: false };
  function tbArm(g) {
    const R = BT.renderer;
    if (!R || !R.capabilities.isWebGL2 || TB.on) return;
    const gl = R.getContext(), A = [g.attributes.iPos.array, g.attributes.iSize.array, g.attributes.iUV.array];
    if (TB.arrays && TB.arrays[0] === A[0] && TB.bufs.size === 3) return;
    TB.arrays = A; TB.bufs.clear(); TB.gl = gl; TB.prev = gl.bufferData; TB.on = true;
    const prev = TB.prev;
    gl.bufferData = function (t, d) {
      if (t === gl.ARRAY_BUFFER && d && A.includes(d)) { try { TB.bufs.set(d, gl.getParameter(gl.ARRAY_BUFFER_BINDING)); } catch (e) { /* not found: one stretch */ } }
      return prev.apply(gl, arguments);
    };
  }
  function tbDisarm() { if (!TB.on) return; TB.on = false; try { TB.gl.bufferData = TB.prev; } catch (e) { /* as it was */ } }
  // the runs sent (each [slot from, slot to)), true when done here; false: three.js's one stretch
  function tbSend(g, runs, nr) {
    const gl = TB.gl, A = TB.arrays;
    if (!gl || !A || A[0] !== g.attributes.iPos.array || TB.bufs.size !== 3 || TB.on) return false;
    const ks = ['iPos', 'iSize', 'iUV'];
    // (a lost context's buffers are gone: found again as three.js makes new ones. isBuffer asks the GPU's process and
    // waits: never asked here)
    if (gl.isContextLost()) { TB.bufs.clear(); return false; }
    for (let a = 0; a < 3; a++) if (!TB.bufs.get(A[a])) return false;
    for (let a = 0; a < 3; a++) {
      const at = g.attributes[ks[a]], sz = at.itemSize, arr = at.array;
      gl.bindBuffer(gl.ARRAY_BUFFER, TB.bufs.get(arr));
      for (let r = 0; r < nr; r++) { const lo = runs[r * 2], hi = runs[r * 2 + 1]; gl.bufferSubData(gl.ARRAY_BUFFER, lo * sz * 4, arr, lo * sz, (hi - lo) * sz); }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    return true;
  }
  // a dashed line as its dashes (as LineDashedMaterial draws it: along the line's own distance, dash on, gap off), once
  // for each geometry and dash
  function dashed(g, dash, gap) {
    const k = g.uuid + '|' + dash + '|' + gap;
    if (BT.dash.has(k)) return BT.dash.get(k);
    const P = g.attributes.position, D = g.attributes.lineDistance, out = [], a = new THREE.Vector3(), b = new THREE.Vector3(), all = dash + gap;
    for (let i = 0; i + 1 < P.count; i += 2) {
      a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1);
      const d0 = D ? D.getX(i) : 0, d1 = D ? D.getX(i + 1) : a.distanceTo(b), L = d1 - d0;
      if (L <= 0) continue;
      for (let s = Math.floor(d0 / all) * all; s < d1; s += all) {
        const u0 = Math.max(s, d0), u1 = Math.min(s + dash, d1);
        if (u1 > u0) out.push(a.x + (b.x - a.x) * (u0 - d0) / L, a.y + (b.y - a.y) * (u0 - d0) / L, a.z + (b.z - a.z) * (u0 - d0) / L, a.x + (b.x - a.x) * (u1 - d0) / L, a.y + (b.y - a.y) * (u1 - d0) / L, a.z + (b.z - a.z) * (u1 - d0) / L);
      }
    }
    const r = new Float32Array(out);
    BT.dash.set(k, r);
    return r;
  }
  // the lines of one kind (in the scene's depth or over everything, and their order): one LineSegments with each line's
  // points in the world and its colour, as large as needed
  function lineBatch(depth, order, n) {
    const key = (depth ? 'd' : 'o') + order;
    let B = BT.lines.get(key);
    if (B && B.cap >= n) return B;
    const cap = Math.max(4096, B ? B.cap * 2 : 0, n), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage));
    if (B) { B.mesh.geometry.dispose(); B.mesh.geometry = g; B.cap = cap; return B; }
    const mesh = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: depth, depthWrite: depth }));
    mesh.frustumCulled = false; mesh.renderOrder = order; mesh.matrixAutoUpdate = false; mesh.visible = false; mesh.userData.btMesh = 'lines ' + key;
    BT.scene.add(mesh); mesh.__own = true;
    B = { mesh, cap, key };
    BT.lines.set(key, B);
    return B;
  }
  // a line's points (pairs of them) in its geometry's frame: a dashed one's dashes, else its points' numbers (kept for
  // each geometry while its points and range stay)
  const PTS = new WeakMap();
  // (v243: what it was worked out from kept as numbers, not a key of words made for every line every frame)
  function linePts(o) {
    const m = o.material, g = o.geometry;
    if (m.isLineDashedMaterial) { const D = o.__btD; if (D && D.g === g && D.d === m.dashSize && D.p === m.gapSize) return D.a; return (o.__btD = { g, d: m.dashSize, p: m.gapSize, a: dashed(g, m.dashSize, m.gapSize) }).a; }
    const P = g.attributes.position, I = g.index, s = g.drawRange.start, e = Math.min(I ? I.count : P.count, s + g.drawRange.count);
    const seg = !!o.isLineSegments, iv = I ? I.version : -1, c = PTS.get(g);
    if (c && c.seg === seg && c.s === s && c.e === e && c.n === P.count && c.iv === iv) return c.a;
    const out = [], at = q => (I ? I.getX(q) : q);
    if (seg) for (let q = s; q + 1 < e; q += 2) out.push(at(q), at(q + 1));
    else for (let q = s; q + 1 < e; q++) out.push(at(q), at(q + 1));
    PTS.set(g, { seg, s, e, n: P.count, iv, a: out });
    return out;
  }
  // (v242) what is shown is gathered by a walk of its own, as traverseVisible did, but passing over a subtree marked
  // userData.btSkip (a model's own nodes, the stage: hundreds of nodes that hold no look); the lists, the tags' order and
  // the lines' kinds are kept from frame to frame (no garbage a frame)
  const TAGS = [], LINES = [], MESHES = [], TORD = [], TD = [], SLOT = [], SD = [];
  let walked = 0;
  function gather(o) {
    if (!o.visible || o.__btH) return;   // (v246: the holders, gathered apart: gatherHolders)
    walked++;
    const b = o.userData.bt;
    if (b === 'tag') TAGS.push(o); else if (b === 'line') LINES.push(o); else if (b === 'mesh') MESHES.push(o);
    if (o.userData.btSkip) return;
    const ch = o.children;
    for (let i = 0; i < ch.length; i++) gather(ch[i]);
  }
  // (v246) The looks in the studio's two holders (HK.holders: the items' and the editing looks', most of the scene's looks)
  // are gathered again only in a frame where what decides what is shown in them changed (HK.keyFn, the engine's: its
  // records' revision, the selection, the pointer, editing, a look's own state, lookSt; and here the holders' roots shown or
  // hidden), else the lists kept are used (the rest of the scene is gathered each frame, a few nodes); every HK.every-th
  // frame they are gathered anyway and a difference counted (looks: kept lists found changed: must stay 0). Each root found
  // with nothing drawn on its own (only looks drawn together, unseen boxes) is hidden from three.js's render for the one
  // call (HK.hide: from the end of fill to the scene's onAfterRender, unhide): its walk visited every node of them to draw
  // nothing (some 700 editing bliss-xp). And a look whose world matrix was not made since the last fill (its stamp, __wn,
  // the studio's walks) is not compared again. The switch keep: false gathers and compares all as v245, hide: false leaves
  // the roots in the render's walk
  const HK = { holders: null, keyFn: null, K: [], L: [], tags: [], lines: [], meshes: [], hide: [], hidden: [], every: 60, n: 0, wn: -1, cam: new THREE.Vector3(1e9, 0, 0), rest: [], ok: false };
  function gatherH(o, r) {
    if (!o.visible) return;
    walked++;
    o.__inH = true;
    const b = o.userData.bt;
    if (b === 'tag') HK.tags.push(o); else if (b === 'line') HK.lines.push(o); else if (b === 'mesh') HK.meshes.push(o);
    else if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && !(o.material && o.material.visible === false)) r.__dd = true;
    if (o.userData.btSkip) { r.__dd = true; return; }
    const ch = o.children;
    for (let i = 0; i < ch.length; i++) gatherH(ch[i], r);
  }
  function gatherHolders() {
    HK.tags.length = 0; HK.lines.length = 0; HK.meshes.length = 0; HK.hide.length = 0;
    for (const h of HK.holders) {
      if (!h.visible) continue;
      const ch = h.children, at = HK.hide.length;
      let all = true;
      for (let i = 0; i < ch.length; i++) { const r = ch[i]; if (!r.visible) continue; r.__dd = false; gatherH(r, r); if (r.__dd) all = false; else HK.hide.push(r); }
      if (all) { HK.hide.length = at; HK.hide.push(h); }   // (nothing in it drawn on its own: the holder itself)
    }
  }
  // the holders' shown roots and their number, and the engine's key, as numbers and words kept in place (no garbage)
  function hkKey(K) {
    let n = 0, hv = 0;
    for (const h of HK.holders) { const ch = h.children; hv = (Math.imul(hv, 31) + ch.length + (h.visible ? 7 : 3)) | 0; for (let i = 0; i < ch.length; i++) hv = (Math.imul(hv, 31) + (ch[i].visible ? 1 : 2)) | 0; }
    K[n++] = hv; K[n++] = BT.vis;
    if (HK.keyFn) n = HK.keyFn(K, n);
    K.length = n;
  }
  function hkSame(K, L) { if (K.length !== L.length) return false; for (let i = 0; i < K.length; i++) if (K[i] !== L[i]) return false; return true; }
  const listSame = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  // the roots hidden from the render, back as they were (the scene's onAfterRender; the engine calls it too after a render)
  function unhide() { const H = HK.hidden; for (let i = 0; i < H.length; i++) H[i].visible = true; H.length = 0; tbDisarm(); }
  const tagFar = (a, b) => TD[b] - TD[a];
  // (v247) a stretch of the tags' slots sent by three.js (its one range; r187's names, which three-compat.js gives r128)
  function tagRange(g, lo, hi) { for (const k of ['iPos', 'iSize', 'iUV']) { const a = g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(lo * a.itemSize, (hi - lo) * a.itemSize); a.needsUpdate = true; } }
  // (v247, tagruns) the partial pass (fill): true when done; false when all must be worked out (the order changed, a tag
  // came, went or was drawn again, the eye moved: the caller's tq said so first)
  const TR = { ok: false, cam: new THREE.Vector3(), c: [], runs: [] };
  function tagRuns(TAGS, g, M, wn0, same, iP, iS, iU, W, H) {
    if (!same || TR.dirty || !TR.ok || M.sent !== true || g.instanceCount !== TAGS.length || !TR.cam.equals(HK.cam)) return false;
    const C = TR.c;
    C.length = 0;
    for (let i = 0; i < TAGS.length; i++) {
      const sp = TAGS[i], T = sp.userData.bt$;
      if (T.dirty || !T.at) return false;
      if (sp.__inH && sp.__wn !== undefined && sp.__wn <= wn0) continue;
      const j = sp.__bslot;
      if (j === undefined || SLOT[j] !== sp) return false;
      C.push(j);
    }
    if (!C.length) { pC('looks: tags kept'); return true; }
    C.sort((a, b) => a - b);
    // (their distances now: each must still lie between its neighbours', the far ones first)
    for (let k = 0; k < C.length; k++) { const j = C[k]; SD[j] = _bv.setFromMatrixPosition(SLOT[j].matrixWorld).distanceToSquared(HK.cam); }
    const n = g.instanceCount;
    for (let k = 0; k < C.length; k++) { const j = C[k]; if ((j > 0 && SD[j - 1] < SD[j]) || (j + 1 < n && SD[j + 1] > SD[j])) { TR.ok = false; return false; } }
    const F = Math.fround, R = TR.runs;
    let nr = 0, moved = 0;
    R.length = 0;
    for (let k = 0; k < C.length; k++) {
      const j = C[k], sp = SLOT[j], e = sp.matrixWorld.elements, p = sp.userData.bt$.at, cw = sp.userData.bt$.cv.width;
      const x = F(e[12]), y = F(e[13]), z = F(e[14]), sx = F(Math.hypot(e[0], e[1], e[2])), sy = F(Math.hypot(e[4], e[5], e[6])), u0 = F((p.x + 0.5) / W), u1 = F(1 - (p.y + AT.row - 0.5) / H), u2 = F((p.x + cw - 0.5) / W), u3 = F(1 - (p.y + 0.5) / H);
      if (iP[j * 3] === x && iP[j * 3 + 1] === y && iP[j * 3 + 2] === z && iS[j * 2] === sx && iS[j * 2 + 1] === sy && iU[j * 4] === u0 && iU[j * 4 + 1] === u1 && iU[j * 4 + 2] === u2 && iU[j * 4 + 3] === u3) continue;
      iP[j * 3] = x; iP[j * 3 + 1] = y; iP[j * 3 + 2] = z; iS[j * 2] = sx; iS[j * 2 + 1] = sy; iU[j * 4] = u0; iU[j * 4 + 1] = u1; iU[j * 4 + 2] = u2; iU[j * 4 + 3] = u3;
      moved++; pC('looks: tags moved');
      if (nr && R[nr * 2 - 1] >= j - 1) R[nr * 2 - 1] = j + 1; else { R[nr * 2] = j; R[nr * 2 + 1] = j + 1; nr++; }
    }
    pC('looks: tags worked out alone', C.length);
    if (!nr) return true;
    let sent = 0;
    for (let r = 0; r < nr; r++) sent += R[r * 2 + 1] - R[r * 2];
    pC('looks: tag sends'); pC('looks: tags sent', sent); pC('looks: tag stretches', nr);
    if (nr > 12 || !tbSend(g, R, nr)) { const lo = R[0], hi = R[nr * 2 - 1]; tagRange(g, lo, hi); pC('looks: tag stretches by three.js'); }
    return true;
  }
  // (v246) a list as it was drawn: each of it in a holder, not placed again since the fill whose WK.n was wn0, its colour
  // (and a line's points) as they were; keepSet keeps what is compared
  function keepOf(A, wn0, line) {
    for (let i = 0; i < A.length; i++) {
      const o = A[i], c = o.material.color;
      if (!o.__inH || o.__wn === undefined || o.__wn > wn0 || o.__bcr !== c.r || o.__bcg !== c.g || o.__bcb !== c.b) return false;
      if (line && o.__bpv !== o.geometry.attributes.position.version) return false;
    }
    return true;
  }
  // (v246, the studio's STUDIO.bench.stale()) what is kept checked against what it is kept from, between frames: the
  // holders gathered afresh against the kept lists, each tag's, line's and instance's place in its buffer against its node
  function keptCheck() {
    if (!HK.holders || !HK.ok) return null;
    const T = HK.tags.slice(), L = HK.lines.slice(), M = HK.meshes.slice(), Hd = HK.hide.slice();
    gatherHolders();
    const lists = listSame(T, HK.tags) && listSame(L, HK.lines) && listSame(M, HK.meshes) && listSame(Hd, HK.hide);
    const F = Math.fround, out = { lists, tags: 0, lines: 0, instances: 0, hidden: HK.hidden.length, wrong: BT.stats.wrong || 0 };
    const TM = BT.tagMesh;
    if (TM && TM.mesh.visible) {
      const a = TM.mesh.geometry.attributes.iPos.array;
      for (let j = 0; j < TM.mesh.geometry.instanceCount; j++) { const e = SLOT[j] && SLOT[j].matrixWorld.elements; if (!e || a[j * 3] !== F(e[12]) || a[j * 3 + 1] !== F(e[13]) || a[j * 3 + 2] !== F(e[14])) out.tags++; }
    }
    for (const B of BT.lines.values()) if (B.mesh.visible && B.rec) for (const R of B.rec) { const e = R.o.matrixWorld.elements; for (let q = 0; q < 16; q++) if (e[q] !== R.mw[q]) { out.lines++; break; } }
    for (const I of BT.inst.values()) {
      const list = MBY.get(I.key);
      if (!I.mesh.visible || !list) continue;
      const IM = I.mesh.instanceMatrix.array;
      for (let i = 0; i < list.length; i++) { const e = list[i].matrixWorld.elements; for (let q = 0; q < 16; q++) if (IM[i * 16 + q] !== F(e[q])) { out.instances++; break; } }
    }
    return out;
  }
  function keepSet(A, line) { for (let i = 0; i < A.length; i++) { const o = A[i], c = o.material.color; o.__bcr = c.r; o.__bcg = c.g; o.__bcb = c.b; if (line) o.__bpv = o.geometry.attributes.position.version; } }
  // (v243) a line's kind and a mesh's, as words, made again only when its material (or its version), geometry or order
  // changed: they were made for every line and mesh every frame
  function lineKind(o) {
    const m = o.material, K = o.__btK;
    if (K && K.m === m && K.v === m.version && K.r === o.renderOrder && K.t === m.depthTest) return K.k;
    return (o.__btK = { m, v: m.version, r: o.renderOrder, t: m.depthTest, k: (m.depthTest ? 'd' : 'o') + o.renderOrder }).k;
  }
  function meshKind(o) {
    const m = o.material, g = o.geometry, K = o.__btK;
    if (K && K.m === m && K.g === g && K.v === m.version && K.r === o.renderOrder && K.s === m.side && K.t === m.depthTest && K.w === m.depthWrite) return K.k;
    return (o.__btK = { m, g, v: m.version, r: o.renderOrder, s: m.side, t: m.depthTest, w: m.depthWrite, k: g.uuid + '|' + m.side + (m.depthTest ? 'd' : 'o') + (m.depthWrite ? 'w' : 'n') + o.renderOrder }).k;
  }
  const BY = new Map(), BYK = [];
  function fill(renderer, scene, camera) {
    if (scene !== BT.scene) return;
    // (v244: the switches looks, tags, lines and instanced, window.__studioDev: e2_scene.js; each kind off is neither
    // gathered, worked out nor drawn, its batch hidden; back on, all of it is written and sent afresh)
    if (!DEV.looks || !DEV.tags) { if (BT.tagMesh) { BT.tagMesh.mesh.visible = false; BT.tagMesh.sent = false; } }
    if (!DEV.looks || !DEV.lines) for (const B of BT.lines.values()) { B.mesh.visible = false; B.rec = null; }
    if (!DEV.looks || !DEV.instanced) for (const I of BT.inst.values()) { I.mesh.visible = false; I.mesh.count = 0; }
    if (!DEV.looks) return;
    const t0 = PRF.on ? performance.now() : 0;
    unhide();
    TAGS.length = 0; LINES.length = 0; MESHES.length = 0; walked = 0;
    const keep = DEV.keep !== false && !!HK.holders;
    let again = true;
    if (keep) {
      for (const h of HK.holders) h.__btH = true;
      hkKey(HK.K);
      again = !HK.ok || !hkSame(HK.K, HK.L) || ++HK.n >= HK.every;
      if (again) {
        // (every HK.every-th frame gathered anyway: a list that differs from the kept one is a change the key missed)
        const chk = HK.ok && HK.n >= HK.every && hkSame(HK.K, HK.L), t = chk ? HK.tags.slice() : null, l = chk ? HK.lines.slice() : null, m = chk ? HK.meshes.slice() : null;
        HK.n = 0;
        gatherHolders();
        if (chk && !(listSame(t, HK.tags) && listSame(l, HK.lines) && listSame(m, HK.meshes))) { BT.stats.wrong = (BT.stats.wrong || 0) + 1; pC('looks: kept lists found changed'); }
        HK.L.length = HK.K.length; for (let i = 0; i < HK.K.length; i++) HK.L[i] = HK.K[i];
        HK.ok = true; pC('looks: holders gathered again');
      }
      for (let i = 0; i < HK.tags.length; i++) TAGS.push(HK.tags[i]);
      for (let i = 0; i < HK.lines.length; i++) LINES.push(HK.lines[i]);
      for (let i = 0; i < HK.meshes.length; i++) MESHES.push(HK.meshes[i]);
    } else if (HK.holders) { for (const h of HK.holders) h.__btH = false; HK.ok = false; }   // (kept lists gathered afresh when keep is back)
    const r0 = TAGS.length, r1 = LINES.length, r2 = MESHES.length;
    gather(scene);
    // (the rest of the scene's looks the same as last frame's: with the holders' kept, nothing new to place)
    const RS = HK.rest;
    let same = keep && !again && RS.length === TAGS.length - r0 + LINES.length - r1 + MESHES.length - r2;
    let ri = 0;
    for (let i = r0; i < TAGS.length; i++, ri++) { if (RS[ri] !== TAGS[i]) same = false; RS[ri] = TAGS[i]; }
    for (let i = r1; i < LINES.length; i++, ri++) { if (RS[ri] !== LINES[i]) same = false; RS[ri] = LINES[i]; }
    for (let i = r2; i < MESHES.length; i++, ri++) { if (RS[ri] !== MESHES[i]) same = false; RS[ri] = MESHES[i]; }
    RS.length = ri;
    const wn = typeof WK !== 'undefined' ? WK.n : -1, wn0 = HK.wn;
    HK.wn = wn;
    if (!DEV.tags) TAGS.length = 0;
    if (!DEV.lines) LINES.length = 0;
    if (!DEV.instanced) MESHES.length = 0;
    BT.stats.tags = TAGS.length; BT.stats.lines = LINES.length; BT.stats.meshes = MESHES.length; BT.stats.walked = walked; BT.stats.draws = 0;
    // the tags: drawn back to front (over everything, so the nearest on top), each its picture's place
    const M = tagMesh(TAGS.length), g = M.mesh.geometry, iP = g.attributes.iPos.array, iS = g.attributes.iSize.array, iU = g.attributes.iUV.array;
    let tq = !same || M.sent !== true || g.instanceCount !== TAGS.length || BT.grew0 !== BT.stats.grew;   // (v246: anything that could change them)
    TR.dirty = BT.grew0 !== BT.stats.grew;
    BT.grew0 = BT.stats.grew;
    // (v247, fillfast: no tag's words drawn since the last fill (BT.dn) and the partial pass able to run: it finds the
    // tags placed again itself, so they are not all looked at here first)
    if (DEV.fillfast && DEV.tagruns && same && !TR.dirty && TR.ok && BT.dn === BT.dn0 && M.sent === true && g.instanceCount === TAGS.length) { tq = true; pC('looks: tags not looked at'); }
    else for (const sp of TAGS) { const T = sp.userData.bt$; if (T.dirty || !T.at) { T.dirty = false; atDraw(T); tq = true; TR.dirty = true; } if (!sp.__inH || sp.__wn === undefined || sp.__wn > wn0) tq = true; }
    BT.dn0 = BT.dn;
    const A = atlas(), W = A.cv.width, H = A.cv.height;
    _bcam.setFromMatrixPosition(camera.matrixWorld);
    // (their order is the eye's distance: sorted again when the eye moved more than 2 mm)
    if (_bcam.distanceToSquared(HK.cam) > 4e-6) { tq = true; HK.cam.copy(_bcam); }
    let n = 0;
    // (v247, tagruns: the same tags in the same order, the eye where it was: only the tags placed again since the last fill
    // are worked out, each in its slot, while the order stands (its distance between its neighbours'); their slots sent as
    // a few stretches. Else, or the order changed, all of them as before)
    if (tq && DEV.tagruns && tagRuns(TAGS, g, M, wn0, same, iP, iS, iU, W, H)) { tq = false; n = g.instanceCount; }
    else if (!tq) pC('looks: tags kept');
    if (tq) {
    TORD.length = 0; TD.length = TAGS.length;
    for (let i = 0; i < TAGS.length; i++) { const sp = TAGS[i]; if (!sp.userData.bt$.at) continue; TD[i] = _bv.setFromMatrixPosition(sp.matrixWorld).distanceToSquared(_bcam); TORD.push(i); }
    TORD.sort(tagFar);
    // (v243: written where they differ, and sent only then: the three were sent every frame, still or not)
    // (v246: until then n, still 0 here, was compared with the count: every tag was sent every frame, a send a frame; now
    // all of them only when their number changed or they were never sent, else the stretch that changed)
    const all = TORD.length !== g.instanceCount || M.sent !== true;
    let lo = all ? 0 : Infinity, hi = all ? TORD.length : 0;
    for (let j = 0; j < TORD.length; j++) {
      const sp = TAGS[TORD[j]];
      const e = sp.matrixWorld.elements, p = sp.userData.bt$.at, cw = sp.userData.bt$.cv.width;
      // (v245: compared as the buffers hold them, 32-bit: a 64-bit number never equals its 32-bit copy, so every tag was
      // sent every frame, still or not)
      const F = Math.fround, x = F(e[12]), y = F(e[13]), z = F(e[14]), sx = F(Math.hypot(e[0], e[1], e[2])), sy = F(Math.hypot(e[4], e[5], e[6])), u0 = F((p.x + 0.5) / W), u1 = F(1 - (p.y + AT.row - 0.5) / H), u2 = F((p.x + cw - 0.5) / W), u3 = F(1 - (p.y + 0.5) / H);
      if (iP[n * 3] !== x || iP[n * 3 + 1] !== y || iP[n * 3 + 2] !== z || iS[n * 2] !== sx || iS[n * 2 + 1] !== sy || iU[n * 4] !== u0 || iU[n * 4 + 1] !== u1 || iU[n * 4 + 2] !== u2 || iU[n * 4 + 3] !== u3) {
        if (n < lo) lo = n; if (n + 1 > hi) hi = n + 1; pC('looks: tags moved');
        iP[n * 3] = x; iP[n * 3 + 1] = y; iP[n * 3 + 2] = z;
        iS[n * 2] = sx; iS[n * 2 + 1] = sy;
        iU[n * 4] = u0; iU[n * 4 + 1] = u1; iU[n * 4 + 2] = u2; iU[n * 4 + 3] = u3;
      }
      SLOT[n] = sp; SD[n] = TD[TORD[j]]; sp.__bslot = n;
      n++;
    }
    TR.ok = n === TAGS.length; TR.cam.copy(HK.cam);
    g.instanceCount = n;
    if (hi > lo && n > 0) { M.sent = true; pC('looks: tag sends'); pC('looks: tags sent', hi - lo); tagRange(g, lo, hi); }
    if (DEV.tagruns && n > 0) tbArm(g);   // (its buffers found in this render, when three.js makes them)
    } else n = g.instanceCount;
    M.mesh.visible = n > 0;
    if (n) BT.stats.draws++;
    atSend();
    // (v246: the lines and the instanced meshes as they were, when the lists are and none of them was placed again since
    // the last fill (its stamp), nor its points or colour changed: nothing of them worked out or sent)
    const lineKeep = same && keepOf(LINES, wn0, true), instKeep = same && keepOf(MESHES, wn0, false);
    if (lineKeep) pC('looks: lines kept');
    if (instKeep) pC('looks: instances kept');
    // the lines: by kind, each line's points in the world, in its colour (times its points' own, where it has them)
    const by = BY;
    if (!lineKeep) {
    for (const l of by.values()) l.length = 0;
    for (const o of LINES) { const k = lineKind(o); let l = by.get(k); if (!l) by.set(k, l = []); l.push(o); }
    for (const B of BT.lines.values()) { const l = by.get(B.key); if (!l || !l.length) B.mesh.visible = false; }
    for (const [k, list] of by) {
      if (!list.length) continue;
      const pts = list.pts || (list.pts = []);
      pts.length = list.length;
      let cnt = 0;
      for (let i = 0; i < list.length; i++) { const p = pts[i] = linePts(list[i]); cnt += p instanceof Float32Array ? p.length / 3 : p.length; }
      const cap0 = BT.lines.has(k) ? BT.lines.get(k).cap : -1;
      const B = lineBatch(k[0] === 'd', +k.slice(1), cnt), pos = B.mesh.geometry.attributes.position, col = B.mesh.geometry.attributes.color, PA = pos.array, CA = col.array;
      // (v137, studio-12: each line's place in the batch and what it was written from are kept, so a line whose matrix, colour
      // and points stand as they were is not worked out or sent again: only the stretch from the first line that changed to
      // the last goes to the GPU; the same lines in the same order and the same buffers, else all of it as before)
      let rec = B.rec, full = !rec || B.cap !== cap0 || rec.length !== list.length;
      if (!full) for (let i = 0; i < list.length; i++) if (rec[i].o !== list[i] || rec[i].pts !== pts[i]) { full = true; break; }
      if (full) rec = B.rec = list.map((o, i) => ({ o, pts: pts[i], n: -1, start: -1, mw: new Float64Array(16), pv: -1, cv: -1, cr: -1, cg: -1, cb: -1 }));
      let v = 0, lo = Infinity, hi = 0, clo = Infinity, chi = 0;
      list.forEach((o, i) => {
        const m = o.material, P = pts[i], G = o.geometry.attributes.position, VC = m.vertexColors && o.geometry.attributes.color, R = rec[i], n = P instanceof Float32Array ? P.length / 3 : P.length, e = o.matrixWorld.elements;
        const cch = full || R.start !== v || R.n !== n || R.cv !== (VC ? VC.version : -1) || R.cr !== m.color.r || R.cg !== m.color.g || R.cb !== m.color.b;
        let ch = cch || R.pv !== G.version;
        for (let q = 0; !ch && q < 16; q++) if (e[q] !== R.mw[q]) ch = true;
        if (!ch) { v += n; return; }
        const v0 = v;
        _bm.copy(o.matrixWorld); _bc.copy(m.color);
        const put = (x, y, z, ci) => {
          _bv.set(x, y, z).applyMatrix4(_bm);
          PA[v * 3] = _bv.x; PA[v * 3 + 1] = _bv.y; PA[v * 3 + 2] = _bv.z;
          CA[v * 3] = _bc.r * (VC && ci >= 0 ? VC.getX(ci) : 1); CA[v * 3 + 1] = _bc.g * (VC && ci >= 0 ? VC.getY(ci) : 1); CA[v * 3 + 2] = _bc.b * (VC && ci >= 0 ? VC.getZ(ci) : 1);
          v++;
        };
        if (P instanceof Float32Array) for (let q = 0; q < P.length; q += 3) put(P[q], P[q + 1], P[q + 2], -1);
        else for (const k2 of P) put(G.getX(k2), G.getY(k2), G.getZ(k2), k2);
        R.start = v0; R.n = n; R.mw.set(e); R.pv = G.version; R.cv = VC ? VC.version : -1; R.cr = m.color.r; R.cg = m.color.g; R.cb = m.color.b;
        lo = Math.min(lo, v0); hi = Math.max(hi, v);
        if (cch) { clo = Math.min(clo, v0); chi = Math.max(chi, v); }
      });
      B.mesh.geometry.setDrawRange(0, v);
      // (v254) the colours sent only where a colour (or a line's place) changed: a line that only moved, every line while the
      // rig moves (the batch is in the world's frame, and an anchored rig moves a hair every headset frame), sent its colours
      // with its points (about half of the 118 KB a frame the Quest sent while editing stood still)
      if (hi > lo) { BT.stats.sent += (hi - lo) * 2; pC('looks: line sends'); pC('looks: line points sent', hi - lo); pos.clearUpdateRanges(); pos.addUpdateRange(lo * 3, (hi - lo) * 3); pos.needsUpdate = true; }
      if (chi > clo) { pC('looks: line colours sent', chi - clo); col.clearUpdateRanges(); col.addUpdateRange(clo * 3, (chi - clo) * 3); col.needsUpdate = true; }
      B.mesh.visible = v > 0;
      if (v) BT.stats.draws++;
    }
    }
    if (!instKeep) instFill();
    if (!(DEV.fillfast && lineKeep)) keepSet(LINES, true);   // (v247, fillfast: kept, what is kept is what it was)
    if (!(DEV.fillfast && instKeep)) keepSet(MESHES, false);
    // (v246) the holders' roots with nothing drawn on their own hidden from this render's walk (back at onAfterRender)
    if (keep && DEV.hide !== false) { const Hd = HK.hide; for (let i = 0; i < Hd.length; i++) { const r = Hd[i]; if (r.visible) { r.visible = false; HK.hidden.push(r); } } pC('looks: roots hidden from the render', HK.hidden.length); }
    if (PRF.on) { PRF.fill = (PRF.fill || 0) + performance.now() - t0; pC('looks: nodes gathered', walked); pC('looks: tags', TAGS.length); pC('looks: line objects', LINES.length); pC('looks: meshes instanced', MESHES.length); }
  }
  // (v242) the small opaque meshes of the looks (marked 'mesh': a speaker's ball, cone and ring, an empty's dot), each kind
  // (its geometry, its sides, depth and order) one InstancedMesh of a plain material: each instance its mesh's place in the
  // world and its material's colour; only what changed is sent. A material of the looks' own is plain (MeshBasicMaterial,
  // opaque), so drawn this way it looks the same
  function instMesh(key, o, n) {
    let I = BT.inst.get(key);
    if (I && I.cap >= n) return I;
    const cap = Math.max(32, I ? I.cap * 2 : 0, n), m = o.material;
    const mat = I ? I.mesh.material : new THREE.MeshBasicMaterial({ color: 0xffffff, side: m.side, depthTest: m.depthTest, depthWrite: m.depthWrite });
    if (I) { I.mesh.parent && I.mesh.parent.remove(I.mesh); I.mesh.dispose && I.mesh.dispose(); }
    const mesh = new THREE.InstancedMesh(o.geometry, mat, cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.setColorAt(0, white); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false; mesh.renderOrder = o.renderOrder; mesh.matrixAutoUpdate = false; mesh.count = 0; mesh.visible = false; mesh.userData.btMesh = 'meshes ' + key;
    BT.scene.add(mesh); mesh.__own = true;
    I = { mesh, cap, key };
    BT.inst.set(key, I);
    return I;
  }
  const MBY = new Map();
  function instFill() {
    for (const l of MBY.values()) l.length = 0;
    for (const o of MESHES) {
      const k = meshKind(o);
      let l = MBY.get(k); if (!l) MBY.set(k, l = []); l.push(o);
    }
    for (const I of BT.inst.values()) { const l = MBY.get(I.key); if (!l || !l.length) { I.mesh.visible = false; I.mesh.count = 0; } }
    for (const [k, list] of MBY) {
      if (!list.length) continue;
      const I = instMesh(k, list[0], list.length), M = I.mesh, IM = M.instanceMatrix.array, IC = M.instanceColor.array;
      // (v243: only the stretch from the first instance that changed to the last is sent, matrices and colours apart: a
      // speaker following a dancer sent all seventeen of its kind every frame)
      let lo = M.count !== list.length ? 0 : Infinity, hi = M.count !== list.length ? list.length : 0, clo = lo, chi = hi;
      for (let i = 0; i < list.length; i++) {
        const e = list[i].matrixWorld.elements, c = list[i].material.color, b = i * 16;
        // (v245: compared as the buffers hold them, 32-bit: every instance was found changed and sent every frame)
        for (let q = 0; q < 16; q++) { const v = Math.fround(e[q]); if (IM[b + q] !== v) { IM[b + q] = v; if (i < lo) lo = i; if (i + 1 > hi) hi = i + 1; } }
        const cr = Math.fround(c.r), cg = Math.fround(c.g), cb = Math.fround(c.b);
        if (IC[i * 3] !== cr || IC[i * 3 + 1] !== cg || IC[i * 3 + 2] !== cb) { IC[i * 3] = cr; IC[i * 3 + 1] = cg; IC[i * 3 + 2] = cb; if (i < clo) clo = i; if (i + 1 > chi) chi = i + 1; }
      }
      M.count = list.length; M.visible = true; BT.stats.draws++;
      if (hi > lo) { const a = M.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(lo * 16, (hi - lo) * 16); a.needsUpdate = true; }
      if (chi > clo) { const a = M.instanceColor; a.clearUpdateRanges(); a.addUpdateRange(clo * 3, (chi - clo) * 3); a.needsUpdate = true; }
      if (hi > lo || chi > clo) { BT.stats.instSent++; pC('looks: instanced sends'); pC('looks: instances sent', Math.max(hi - lo, chi - clo)); }
    }
  }
  // the engine's: where they are drawn together (the scene the studio draws), and to draw a line of its own that way
  function batch(scene, renderer, holders, keyFn) {
    BT.scene = scene; BT.renderer = renderer;
    scene.onBeforeRender = fill;
    scene.onAfterRender = unhide;   // (v246: the roots hidden for the render shown again)
    HK.holders = holders || null; HK.keyFn = keyFn || null; HK.ok = false;
  }

  // a line of text on a canvas, as a sprite (drawn over the scene, with every other tag: BT) or a plain picture; redrawn
  // only when it changes. Its band is opaque and drawn with the opaque things (v131: no blending), after the items
  // (renderOrder 12) and without a depth test, so it still shows over everything they draw
  const white = new THREE.Color(1, 1, 1);
  function tag(px) {
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    cv.width = 512; cv.height = 64;
    const sp = batched(new THREE.Sprite(new THREE.SpriteMaterial({ transparent: false, alphaTest: 0.5, depthTest: false, depthWrite: false })), 'tag');
    sp.renderOrder = 12; sp.center.set(0.5, 0);
    const T = sp.userData.bt$ = { cv, at: null, dirty: false };
    let last = '';
    sp.userData.set = (text, col, h) => {
      const k = text + '|' + col;
      if (k !== last) {
        last = k;
        ctx.font = `700 ${px || 34}px B612, "Segoe UI", Arial, sans-serif`;
        const w = Math.min(1000, Math.ceil(ctx.measureText(text).width) + 36);
        if (cv.width !== w) cv.width = w;
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.fillStyle = '#0a121e'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.fillStyle = col || '#e7eef8'; ctx.fillRect(0, 0, 6, cv.height);
        ctx.font = `700 ${px || 34}px B612, "Segoe UI", Arial, sans-serif`; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f2f6fc';
        ctx.fillText(text, 20, cv.height / 2 + 1);
        T.dirty = true; BT.dn++;   // (put on the tags' canvas when it is next drawn; v247: counted, fillfast)
      }
      sp.userData.text = text;   // (what it says: the tests read it)
      sp.scale.set((h || 0.09) * cv.width / cv.height, h || 0.09, 1);
      if (typeof wkChk === 'function') wkChk(sp);   // (v246: a new width walked where it is: the studio's roots)
    };
    sp.userData.drop = () => { atFree(T.at); T.at = null; sp.material.dispose(); };
    return sp;
  }
  // a cube: its box (scaled to its size) under `body`, the name and the corners under `deco` (not scaled, so they keep
  // their size); both follow the cube's place and yaw. Its edges only (v131: no see-through walls) and, where its fill
  // was, an unseen box both ways round (`fill`: the pointer finds it from outside and from inside, as before)
  const CUBE_EDGE = { plain: 0.7, inside: 1, lit: 0.6, off: 0.42 };   // (its colour darker; as it is; towards white by this much; switched off: much darker)
  function cube(id) {
    const col = new THREE.Color(colOf(id));
    const body = new THREE.Group(), deco = new THREE.Group();
    const fill = unseen(new THREE.Mesh(box, new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })));
    const line = batched(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: col.clone().multiplyScalar(CUBE_EDGE.plain) })), 'line');
    line.renderOrder = 6;
    body.add(fill, line);
    const name = tag(30);
    deco.add(name);
    const corners = [];
    for (let k = 0; k < 8; k++) {
      const c = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: col.clone().lerp(white, 0.5) }));
      c.scale.setScalar(0.045); c.renderOrder = 7; c.userData.corner = k; c.visible = false;
      c.updateMatrixWorld = walkShown;   // (v242: hidden but while its item is selected, not placed at every walk; picked only when shown)
      deco.add(c); corners.push(c);
    }
    let lk = '', ls = -1;
    return {
      body, deco, fill, line, name, corners, col: '#' + col.getHexString(),
      // inside: its edges in its own colour (else darker); selected or hot (the pointer on it): lighter; switched off for
      // you by another cube, a sequence or a press (v154): much darker, still opaque; selected: its corners shown
      look(o) {
        const st = stK(o);   // (v246: as it was, nothing is set: lookSt)
        if (st === ls) return;
        ls = st; lookSt(name);
        const k = o.selected || o.hot ? 'lit' : o.off ? 'off' : o.inside ? 'inside' : 'plain';
        if (k !== lk) { lk = k; if (k === 'lit') line.material.color.copy(col).lerp(white, CUBE_EDGE.lit); else line.material.color.copy(col).multiplyScalar(CUBE_EDGE[k]); }
        for (const c of corners) { c.visible = !!o.selected; c.scale.setScalar(o.hotCorner === c.userData.corner ? 0.065 : 0.045); }
        name.visible = !(o.hot || o.selected);   // (the engine's label names it then: the two overlapped)
      },
      drop() { fill.material.dispose(); line.material.dispose(); for (const c of corners) c.material.dispose(); name.userData.drop(); },
    };
  }
  // a sound: the speaker and its ring (the ring on the floor under it, sized to its full-volume distance), and a thin line
  // from it to the origin of what it follows (a model or one of its bones: link.userData.set(from, to)), drawn over all;
  // all of it opaque, in its colour darker or lighter
  function speaker(id) {
    let ls = -1;
    const col = new THREE.Color(colOf(id)), g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: col });
    const b = batched(new THREE.Mesh(ball, mat), 'mesh'); b.scale.setScalar(0.06); g.add(b);
    const c = batched(new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(0.45), side: THREE.DoubleSide })), 'mesh');
    c.scale.set(0.16, 0.14, 0.16); c.rotation.x = -Math.PI / 2; c.position.z = -0.1; g.add(c);
    // what the pointer finds: an unseen ball round it
    const hit = unseen(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ visible: false }))); hit.scale.setScalar(0.16); g.add(hit);
    const ring = batched(new THREE.Mesh(RING, new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(0.45), depthWrite: false })), 'mesh');   // (one ring for all, v242: drawn together)
    ring.renderOrder = 5.5;   // (after the stage, which is drawn late at 5 to 5.2 when nothing hides things: the ring writes no depth)
    const name = tag(30);
    g.add(name); name.position.y = 0.12;
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
    const link = batched(new THREE.Line(lg, new THREE.LineBasicMaterial({ color: col.clone().multiplyScalar(0.55), depthTest: false, depthWrite: false })), 'line');
    link.renderOrder = 7; link.frustumCulled = false; link.visible = false;
    link.userData.set = (a, z) => {   // (sent only when it moved, v242: else its line was worked out and sent again every frame, LOOKS.fill)
      const P = lg.attributes.position, A = P.array;
      // (v246: compared as the buffer holds them, 32-bit: a 64-bit number never equals its copy there, so every link
      // shown was sent every frame, 8 of bliss-xp's while editing)
      const F = Math.fround;
      if (A[0] === F(a.x) && A[1] === F(a.y) && A[2] === F(a.z) && A[3] === F(z.x) && A[4] === F(z.y) && A[5] === F(z.z)) return;
      P.setXYZ(0, a.x, a.y, a.z); P.setXYZ(1, z.x, z.y, z.z); P.needsUpdate = true;
    };
    return {
      group: g, ring, hit, name, link, col: '#' + col.getHexString(),
      // (playing: its cone brighter; pointed at or selected: its ball bigger, the line to what it follows lighter)
      look(o) {
        const st = stK(o);
        if (st === ls) return;
        ls = st; lookSt(name);
        b.scale.setScalar(o.hot || o.selected ? 0.08 : 0.06); c.material.color.copy(col).multiplyScalar(o.on ? 0.8 : 0.45); link.material.color.copy(col).multiplyScalar(o.hot || o.selected ? 1 : 0.55);
        name.visible = !(o.hot || o.selected);   // (the engine's label names it then, and what it follows: the two overlapped)
      },
      drop() { mat.dispose(); c.material.dispose(); ring.material.dispose(); lg.dispose(); link.material.dispose(); name.userData.drop(); },
    };
  }
  // a cut-out (a box that hides the part of a model inside it): one warm red-orange for all of them, its edges dashed
  // (drawn where they are seen), a solid tick along each edge at every corner (over everything, so a box inside a model
  // still shows), its name over it and, when selected, a ball at each corner to stretch it by; nothing see-through (v125:
  // a fill, however faint, is a layer the size of the box on screen, two where it is seen from outside, and a few large
  // boxes or one round you cost a headset's frame rate while editing; v131: its lines opaque too). Pointed at or selected,
  // its edges light up: lighter, their dashes denser, its ticks a third of each edge long instead of a fifth; cutting
  // nothing, darker (CUT_OFF). `body` is scaled to its size (its unseen box is what the pointer finds), `deco` is not
  const CUT_COL = '#ff5a36';
  const cutGeo = (function () {
    const dash = new THREE.EdgesGeometry(box);
    new THREE.LineSegments(dash).computeLineDistances();   // (each edge 1 long: about seven dashes on every edge, whatever its size)
    // the corners' ticks: from each corner a share of the way along each of its three edges
    const ticksOf = f => {
      const P = [];
      for (let k = 0; k < 8; k++) {
        const c = [k & 1 ? 0.5 : -0.5, k & 2 ? 0.5 : -0.5, k & 4 ? 0.5 : -0.5];
        for (let a = 0; a < 3; a++) { const e = c.slice(); e[a] -= Math.sign(c[a]) * f; P.push(...c, ...e); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      return g;
    };
    return { dash, ticks: ticksOf(0.2), ticksLit: ticksOf(1 / 3) };
  })();
  // its edges and ticks as they are drawn: plain, or lit (pointed at or selected)
  const CUT_LOOK = {
    plain: { mix: 0, dash: 0.07, gap: 0.05 },
    lit: { mix: 0.4, dash: 0.06, gap: 0.02 },
  };
  const CUT_OFF = 0.5;   // (cutting nothing: its colours times this)
  function cut(id) {
    const col = new THREE.Color(CUT_COL), white = new THREE.Color(1, 1, 1);
    const body = new THREE.Group(), deco = new THREE.Group();
    const hit = unseen(new THREE.Mesh(box, new THREE.MeshBasicMaterial({ visible: false })));
    const line = batched(new THREE.LineSegments(cutGeo.dash, new THREE.LineDashedMaterial({ color: col, dashSize: 0.07, gapSize: 0.05 })), 'line');
    line.renderOrder = 6;
    const ticks = batched(new THREE.LineSegments(cutGeo.ticks, new THREE.LineBasicMaterial({ color: col.clone().lerp(white, 0.3), depthTest: false, depthWrite: false })), 'line');
    ticks.renderOrder = 8; ticks.frustumCulled = false;
    body.add(hit, line, ticks);
    const name = tag(30);
    deco.add(name);
    const corners = [];
    for (let k = 0; k < 8; k++) {
      const c = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: col.clone().lerp(white, 0.5), depthWrite: false, depthTest: false }));
      c.scale.setScalar(0.04); c.renderOrder = 9; c.userData.corner = k; c.visible = false;
      c.updateMatrixWorld = walkShown;   // (v242: hidden but while its item is selected, not placed at every walk; picked only when shown)
      deco.add(c); corners.push(c);
    }
    let lookOf = null, offOf = null, ls = -1;
    return {
      body, deco, hit, line, ticks, name, corners, col: CUT_COL,
      // hot: the pointer on it, selected: its corners shown (either lights its edges up); off: it cuts nothing now
      // (hidden for you, previewed whole, or its object not here), drawn darker
      look(o) {
        const off = !!o.off, L = o.selected || o.hot ? CUT_LOOK.lit : CUT_LOOK.plain;
        if (L !== lookOf || off !== offOf) {
          lookOf = L; offOf = off;
          const k = off ? CUT_OFF : 1;
          line.material.color.copy(col).lerp(white, L.mix).multiplyScalar(k); line.material.dashSize = L.dash; line.material.gapSize = L.gap;
          ticks.material.color.copy(col).lerp(white, 0.3 + L.mix / 2).multiplyScalar(k); ticks.geometry = L === CUT_LOOK.lit ? cutGeo.ticksLit : cutGeo.ticks;
        }
        const st = stK(o);
        if (st === ls) return;
        ls = st; lookSt(name);
        for (const c of corners) { c.visible = !!o.selected; c.scale.setScalar(o.hotCorner === c.userData.corner ? 0.06 : 0.04); }
        name.visible = !(o.hot || o.selected);   // (the engine's label names it then)
      },
      drop() { hit.material.dispose(); line.material.dispose(); ticks.material.dispose(); for (const c of corners) c.material.dispose(); name.userData.drop(); },
    };
  }
  // a group: a dashed box (about seven dashes an edge, whatever its size) round its members, over everything, in its
  // colour a little darker; `deco` is placed at the box's middle and `box` scaled to its size
  function group(id) {
    const col = new THREE.Color(colOf(id)), deco = new THREE.Group();
    const box = batched(new THREE.LineSegments(cutGeo.dash, new THREE.LineDashedMaterial({ color: col.clone().lerp(white, 0.25).multiplyScalar(0.6), dashSize: 0.05, gapSize: 0.06, depthTest: false, depthWrite: false })), 'line');
    box.renderOrder = 7; box.frustumCulled = false;
    deco.add(box); deco.visible = false;
    return { deco, box, col: '#' + col.getHexString(), drop() { box.material.dispose(); } };
  }
  // a shape: its body (scaled to its size, turned as it is: the item's holder) holds the drawn mesh, an unseen fill (what
  // the pointer finds, from outside and from inside, also while the mesh is not drawn) and its edges (editing); `deco`
  // (not scaled, following its place and turn) its name and, for a cube, the corner balls to stretch it by. Lit in its
  // colour, or hiding things: drawn into the depth alone (no colour), before the items (renderOrder -1: after the stage's
  // floor and sky, so in VR the stage shows where it stands and in AR the room) so what stands behind it is hidden; a
  // closed shape from its outside only (from inside it hides nothing), a plane both ways. The geometries are shared (unit
  // sized: a 1 m box, a ball and a cylinder 1 m across, a 1 m square upright, facing +z)
  // the VR goggles (v197, worn in a headset: e6z_goggles.js and the shell's flight.js): our own low-poly pair in the unit
  // box, lenses to -z, the face's cushion and the strap's ends to +z; its body white in its vertex colours (it takes the
  // shape's colour), the lenses, cushion and strap their own (multiplied by the colour as well)
  function gogglesGeo() {
    const P = [], N = [], C = [];
    const add = (sz, at, col) => {
      const g = new THREE.BoxGeometry(...sz).toNonIndexed(); g.translate(...at);
      P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
      for (let i = 0; i < g.attributes.position.count; i++) C.push(...col);
      g.dispose();
    };
    add([1, 0.8, 0.55], [0, 0, -0.18], [1, 1, 1]);
    for (const x of [-0.22, 0.22]) add([0.38, 0.46, 0.05], [x, 0.03, -0.475], [0.12, 0.42, 0.55]);
    add([0.94, 0.7, 0.3], [0, -0.02, 0.245], [0.16, 0.17, 0.2]);
    for (const x of [-0.475, 0.475]) add([0.05, 0.3, 0.2], [x, 0, 0.4], [0.16, 0.17, 0.2]);
    add([0.6, 0.06, 0.4], [0, 0.42, -0.2], [0.37, 0.83, 1]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
  const SHAPE_GEO = { cube: box, sphere: new THREE.SphereGeometry(0.5, 40, 24), cylinder: new THREE.CylinderGeometry(0.5, 0.5, 1, 40, 1), plane: new THREE.PlaneGeometry(1, 1), goggles: gogglesGeo() };
  // its edges (v131: all that shows of one that hides things while editing): a box's twelve and a plane's outline (three.js
  // finds them), a ball's three great circles and a cylinder's two rims and four lines along it (it finds none on a ball
  // and only the rims on a cylinder)
  const ringPts = (n, f) => { const P = []; for (let i = 0; i < n; i++) P.push(...f(i / n * 2 * Math.PI), ...f((i + 1) / n * 2 * Math.PI)); return P; };
  const lineGeo = P => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g; };
  const SHAPE_LINES = {
    sphere: () => lineGeo([].concat(ringPts(64, a => [0.5 * Math.cos(a), 0.5 * Math.sin(a), 0]), ringPts(64, a => [0.5 * Math.cos(a), 0, 0.5 * Math.sin(a)]), ringPts(64, a => [0, 0.5 * Math.cos(a), 0.5 * Math.sin(a)]))),
    cylinder: () => lineGeo([].concat(ringPts(40, a => [0.5 * Math.cos(a), 0.5, 0.5 * Math.sin(a)]), ringPts(40, a => [0.5 * Math.cos(a), -0.5, 0.5 * Math.sin(a)]),
      ...[0, 1, 2, 3].map(i => { const x = 0.5 * Math.cos(i * Math.PI / 2), z = 0.5 * Math.sin(i * Math.PI / 2); return [x, 0.5, z, x, -0.5, z]; }))),
  };
  const SHAPE_EDGE = {}, SHAPE_TRIS = {};
  const shapeEdges = k => SHAPE_EDGE[k] || (SHAPE_EDGE[k] = SHAPE_LINES[k] ? SHAPE_LINES[k]() : new THREE.EdgesGeometry(SHAPE_GEO[k] || box, 20));
  // its triangles (its tag says them: what it costs drawn, also as one that hides things)
  const shapeTris = k => SHAPE_TRIS[k] || (SHAPE_TRIS[k] = (g => Math.round((g.index ? g.index.count : g.attributes.position.count) / 3))(SHAPE_GEO[k] || box));
  function shape(id) {
    const body = new THREE.Group(), deco = new THREE.Group();
    const lit = new THREE.MeshStandardMaterial({ color: 0xc9d1dc, roughness: 0.75, metalness: 0 });
    const hide = new THREE.MeshBasicMaterial({ colorWrite: false });
    const mesh = new THREE.Mesh(box, lit);
    const fill = unseen(new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0xc9d1dc, visible: false, side: THREE.DoubleSide })));
    const line = batched(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff })), 'line');
    line.renderOrder = 6;
    body.add(mesh, fill, line);
    const name = tag(30);
    deco.add(name);
    const corners = [];
    for (let k = 0; k < 8; k++) {
      const c = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: 0xe8eef8, depthWrite: false, depthTest: false }));
      c.scale.setScalar(0.04); c.renderOrder = 9; c.userData.corner = k; c.visible = false;
      c.updateMatrixWorld = walkShown;   // (v242: hidden but while its item is selected, not placed at every walk; picked only when shown)
      deco.add(c); corners.push(c);
    }
    let kind = '', col = '', hides = false, a = -1, hid = false, lk = '', ls = -1;
    const S = {
      body, deco, mesh, fill, line, name, corners, col: '#c9d1dc',
      // its record's shape, colour and look
      set(r) {
        if (r.shape !== kind) {
          kind = r.shape;
          mesh.geometry = fill.geometry = SHAPE_GEO[kind] || box;
          line.geometry = shapeEdges(kind);
          lit.side = kind === 'plane' ? THREE.DoubleSide : THREE.FrontSide; hide.side = lit.side;
          lit.vertexColors = kind === 'goggles';   // (the goggles' parts in their own colours: gogglesGeo)
          lit.needsUpdate = hide.needsUpdate = true;
        }
        if (r.colour !== col) {
          col = r.colour; S.col = col; lk = ''; ls = -1;
          lit.color.set(col); fill.material.color.set(col);
          for (const c of corners) c.material.color.set(col).lerp(white, 0.5);
        }
        if ((r.look === 'hide') !== hides) { hides = r.look === 'hide'; mesh.material = hides ? hide : lit; mesh.renderOrder = hides ? -1 : 0; a = -1; ls = -1; }
      },
      // a: its fade (shown or hidden for you: a colour fades, see-through only while not editing; what hides things
      // switches at one half); hid: hidden for you while editing (not drawn: its edges show where it is); editing: its
      // edges for one that hides things or is hidden (also when pointed at or selected, then lighter), its corners when
      // selected (a cube), its name (with its triangles) unless pointed at or selected (the engine's label names it then)
      look(o) {
        const st = stK(o, a > 0.5 ? 2 : a > 0.002 ? 1 : 0);
        if (st !== ls) { ls = st; lookSt(name); }
        if (Math.abs(o.a - a) > 1e-3 || !!o.hid !== hid) {
          if ((o.a > 0.5) !== (a > 0.5) || (o.a > 0.002) !== (a > 0.002) || !!o.hid !== hid) lookSt(name);
          a = o.a; hid = !!o.hid;
          if (hides) mesh.visible = a > 0.5 && !hid;
          else {
            mesh.visible = a > 0.002 && !hid;
            const full = a >= 0.999;
            lit.transparent = !full; lit.opacity = full ? 1 : a; lit.depthWrite = full;
          }
        }
        line.visible = !!o.editing && (hides || hid || o.hot || o.selected);
        const k = o.selected || o.hot ? 'lit' : 'plain';
        if (k !== lk) { lk = k; line.material.color.set(col || S.col); if (k === 'lit') line.material.color.lerp(white, 0.6); else line.material.color.lerp(white, 0.15).multiplyScalar(0.8); }
        for (const c of corners) { c.visible = !!o.selected && kind === 'cube'; c.scale.setScalar(o.hotCorner === c.userData.corner ? 0.06 : 0.04); }
        name.visible = !!o.editing && !(o.hot || o.selected);
      },
      hides: () => hides,
      tris: () => shapeTris(kind),
      drop() { lit.dispose(); hide.dispose(); fill.material.dispose(); line.material.dispose(); for (const c of corners) c.material.dispose(); name.userData.drop(); },
    };
    return S;
  }
  // an empty: a point with a turn, seen only while editing: a small axis cross (x red, y green, z blue, drawn over
  // everything so it shows inside a model), a ball in its colour, its name, and an unseen ball round it for the pointer
  const axGeo = (function () {
    const g = new THREE.BufferGeometry(), L = 0.16;
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, L, 0, 0, 0, 0, 0, 0, L, 0, 0, 0, 0, 0, 0, L], 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute([1, 0.35, 0.29, 1, 0.35, 0.29, 0.24, 0.88, 0.56, 0.24, 0.88, 0.56, 0.27, 0.85, 1, 0.27, 0.85, 1], 3));
    return g;
  })();
  function empty(id) {
    let ls = -1;
    const col = new THREE.Color(colOf(id)), g = new THREE.Group();
    const axes = batched(new THREE.LineSegments(axGeo, new THREE.LineBasicMaterial({ vertexColors: true, color: 0xbfbfbf, depthTest: false, depthWrite: false })), 'line');
    axes.renderOrder = 8; axes.frustumCulled = false;
    const dot = batched(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: col, depthTest: false, depthWrite: false })), 'mesh');
    dot.scale.setScalar(0.025); dot.renderOrder = 8;
    const hit = unseen(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ visible: false }))); hit.scale.setScalar(0.12);
    const name = tag(30); name.position.y = 0.2;
    g.add(axes, dot, hit, name);
    return {
      group: g, hit, name, col: '#' + col.getHexString(),
      look(o) { const st = stK(o); if (st === ls) return; ls = st; lookSt(name); dot.scale.setScalar(o.hot || o.selected ? 0.04 : 0.025); axes.material.color.setScalar(o.hot || o.selected ? 1 : 0.75); name.visible = !(o.hot || o.selected); },
      drop() { axes.material.dispose(); dot.material.dispose(); hit.material.dispose(); name.userData.drop(); },
    };
  }
  // a model that is not here yet (loading, missing or unreadable): a grey box with a line of text over it (opaque)
  function grey() {
    const g = new THREE.Group();
    const fill = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: 0x4f5d70, roughness: 0.9 }));
    const line = batched(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xb8c4d4 })), 'line');
    const body = new THREE.Group(); body.add(fill, line); body.scale.setScalar(0.4); body.position.y = 0.2;
    g.add(body);
    const name = tag(28); name.position.y = 0.48;
    g.add(name);
    return { group: g, body, fill, name, drop() { fill.material.dispose(); line.material.dispose(); name.userData.drop(); } };
  }
  // a model a trigger cube hides from you, while editing (v131; the owner, 10 November 2026: a room scan drawn faint was a
  // see-through layer over the whole view): not drawn, its unseen box's edges instead, in a muted grey-blue (one material
  // for all of them; the engine puts it where the model's unseen box is)
  // a tag's shader material, made again with the same sources (the engine compiles its program early: the cache is by source)
  const warmTag = () => new THREE.ShaderMaterial({ uniforms: { map: { value: atlas().tex } }, vertexShader: TAG_VS, fragmentShader: TAG_FS, depthTest: false, depthWrite: false });
  // (and an instanced plain mesh, one side or both: the speakers' and empties' draws, BT.inst; the engine compiles them early)
  const warmInst = both => { const m = new THREE.InstancedMesh(ball, new THREE.MeshBasicMaterial({ color: 0xffffff, side: both ? THREE.DoubleSide : THREE.FrontSide }), 1); m.setColorAt(0, white); m.frustumCulled = false; return m; };
  const HID_MAT = new THREE.LineBasicMaterial({ color: 0x7d8ca2 });
  const hidBox = () => { const l = batched(new THREE.LineSegments(edges, HID_MAT), 'line'); l.visible = false; l.renderOrder = 6; return l; };
  return { colOf, cube, speaker, cut, group, shape, empty, grey, tag, hidBox, warmTag, warmInst, shapeTris, CUT_COL, CUT_LOOK, CUT_OFF, CUBE_EDGE, batch, batched, unseen, BT, HK, unhide, gatherH, keptCheck,
    dispose() { if (BT.atlas) BT.atlas.tex.dispose(); BT.dash.clear(); box.dispose(); edges.dispose(); ball.dispose(); cone.dispose(); RING.dispose(); for (const I of BT.inst.values()) { I.mesh.parent && I.mesh.parent.remove(I.mesh); I.mesh.material.dispose(); } BT.inst.clear(); cutGeo.dash.dispose(); cutGeo.ticks.dispose(); cutGeo.ticksLit.dispose(); axGeo.dispose(); HID_MAT.dispose(); for (const k of ['sphere', 'cylinder', 'plane', 'goggles']) SHAPE_GEO[k].dispose(); for (const g of Object.values(SHAPE_EDGE)) g.dispose(); } };
})();
