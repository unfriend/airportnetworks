// Labels (src/README.md): up to 200 labels through the scene's ball, painted as the engine paints a story's labels
// (labelPaint's plate, 34 px B612, 56 px high, on a canvas drawn on the CPU) and drawn on top of everything, two ways:
// each a sprite with its own picture and material (the engine's labelSprite: a draw, a texture and a sort each), or all
// of them as quads of one mesh reading one shared picture, an atlas of 2,048 x 2,048 (one draw). Both the same size in the
// scene (LBL_LAB.H), turned to the eye. The engine's per-label work in a frame (placeLabelXR: placing and sizing each
// label in script) is not done here: these labels stand still, so the numbers are the drawing's alone.
// Since step 10 the one draw is the shared part LABELD (the same pictures, sent a label at a time onto its atlas pages of
// 2,048 x 2,048 within the build budget, or of 1,024 x 1,024 over several pages: the control 'page'), unless the bench's
// switch drawlab.parts is 0 (LAB.parts): then the lab's own batch (one atlas of 2,048 x 2,048 sent whole), as measured on
// 7 December 2026. The sprites are the engine's way either way.
const LBL_LAB = (() => {
  const N = LAB.top('labels'), H = 0.05, CW = 256, CH = 64, COLS = 2048 / CW, PX = 34, HP = 56, PAD = 16;
  const P = LAB.spread(N, 5101, 0.85, 0.3).p, D = { N, H, P, cv: [], w: [], i: 0, atlas: null };
  const pal = ['#46d9ff', '#ffb43b', '#ff5ad9', '#7be08a', '#b89cff'];
  // one label's canvas, as labelPaint draws it: a plate as wide as its words, an accent bar, its words in bold
  const paint = i => {
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true }), t = 'Node ' + (i + 1);
    ctx.font = vfont(PX, 700);
    const w = Math.min(CW, Math.ceil(PAD * 2 + ctx.measureText(t).width));
    cv.width = w; cv.height = HP;
    ctx.save(); rr(ctx, 0, 0, w, HP, 8); ctx.clip();
    ctx.fillStyle = 'rgba(3,8,16,0.82)'; ctx.fillRect(0, 0, w, HP);
    ctx.fillStyle = pal[i % pal.length]; ctx.fillRect(0, 0, 5, HP);
    ctx.restore();
    ctx.textBaseline = 'middle'; ctx.fillStyle = '#e8f1ff'; ctx.font = vfont(PX, 700); ctx.fillText(t, PAD, HP / 2 + 1);
    return cv;
  };
  D.prep = ms => {
    const t0 = performance.now();
    if (!D.atlas) { D.atlas = document.createElement('canvas'); D.atlas.width = D.atlas.height = 2048; D.actx = D.atlas.getContext('2d', { willReadFrequently: true }); }
    while (D.i < N) {
      const i = D.i++, cv = paint(i);
      D.cv.push(cv); D.w.push(cv.width);
      D.actx.drawImage(cv, (i % COLS) * CW, Math.floor(i / COLS) * CH);
      if (performance.now() - t0 > ms) break;
    }
    return D.i >= N;
  };
  Object.assign(D, { CW, CH, COLS, HP });
  return D;
})();
SETS.labels = function (K) {
  const set = K.newSet('labels'), D = LBL_LAB, N = D.N, H = D.H;
  // each its own sprite (labelTex and labelSprite's way: a CanvasTexture each, anisotropy 4, on top, renderOrder 10)
  const sprites = D.cv.map((cv, i) => {
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    const a = cv.width / cv.height;
    sp.renderOrder = 10; sp.center.set(-0.35 / a, 0.5); sp.scale.set(a * H, H, 1);
    sp.position.fromArray(D.P, 3 * i); sp.visible = false; sp.name = 'labels:sprite';
    sp.updateMatrix(); sp.matrixAutoUpdate = false;   // (they stand still: only their place in the world each frame, while shown)
    set.group.add(sp);
    return sp;
  });
  // all in one: four corners a label (its point, the corner, the corner's place in the atlas), six indices
  const g = new THREE.BufferGeometry(), pos = new Float32Array(12 * N), cor = new Float32Array(8 * N), uv = new Float32Array(8 * N), idx = new Uint16Array(6 * N);
  for (let i = 0; i < N; i++) {
    const a = D.w[i] / D.HP, u0 = (i % D.COLS) * D.CW / 2048, v0 = 1 - Math.floor(i / D.COLS) * D.CH / 2048, u1 = u0 + D.w[i] / 2048, v1 = v0 - D.HP / 2048;
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], k) => {
      pos.set(D.P.subarray(3 * i, 3 * i + 3), 12 * i + 3 * k);
      cor.set([0.35 + x * a, y - 0.5], 8 * i + 2 * k);
      uv.set([x ? u1 : u0, y ? v0 : v1], 8 * i + 2 * k);
    });
    idx.set([0, 1, 2, 0, 2, 3].map(v => 4 * i + v), 6 * i);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aCorner', new THREE.BufferAttribute(cor, 2));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.setDrawRange(0, 0);
  const atlas = new THREE.CanvasTexture(D.atlas);
  atlas.anisotropy = 4; atlas.flipY = true;
  const batch = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uMap: { value: atlas }, uH: { value: H } }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `attribute vec2 aCorner; uniform float uH; varying vec2 vUv;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.xy += aCorner * uH * length(modelViewMatrix[0].xyz); vUv = uv; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; void main() { gl_FragColor = texture2D(uMap, vUv); }`,
  }));
  batch.renderOrder = 10; batch.frustumCulled = false; batch.visible = false; batch.name = 'labels:batch';
  set.group.add(batch);
  // the labels' points, small dots where each label hangs (one draw, both ways alike)
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(D.P, 3));
  const dots = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x9fd8ff, size: 0.012 }));
  dots.frustumCulled = false; dots.name = 'labels:dots';
  set.group.add(dots);
  // the shared part: the same pictures at the same points, hidden (alpha 0) until shown; sent while the scene is hidden (its
  // idle: the build budget) or on show (update). Twice: on pages of 2,048 x 2,048 (the 200 on one), and of 1,024 x 1,024
  // (the same 200 over several pages: a draw a page), the control 'page'; the small pages' part painted and sent only once
  // 'page' first asks for it (until then it holds no page on the card: its labels are only listed). Each page's labels
  // sorted farthest first, again only when the eye moves (the bench's fixed and near views sort once: an A/B step's arm B
  // then draws what arm A draws, the part's sort no longer in its frames)
  const parts = [[2048, 2048], [1024, 1024]].map((page, k) => {
    const part = LABELD.make({ n: N, h: H, set, page, name: 'labels:part' + (k ? ':small' : '') });
    for (let i = 0; i < N; i++) part.add(D.cv[i], D.P[3 * i], D.P[3 * i + 1], D.P[3 * i + 2], 0);
    part.group.visible = false;
    set.group.add(part.group);
    return part;
  });
  const wanted = [true, false], busy = () => parts.find((q, k) => wanted[k] && q.pending());
  LAB.finish(set);
  set.idle = (dt, ms) => { const q = busy(); return q ? q.idle(dt, ms) || !!busy() : false; };
  set.finish = () => { parts.forEach((q, k) => { if (wanted[k]) q.finish(); }); };
  // (the parts' pages freed with the story: its e7_app calls each set's dispose)
  set.dispose = () => { for (const q of parts) q.dispose(); };
  const st = { n: 0, way: 0, p: -1, pg: -1, pn: [-1, -1] };
  return Object.assign(set, {
    params: LAB.params('labels'),
    update(S, t, dt) {
      const n = Math.round(S.labels_n), w = Math.round(S.labels_way), pg = Math.round(S.labels_page) ? 1 : 0, p = LAB.parts();
      wanted[pg] = true;
      const q = busy(); if (q) q.show(dt);
      if (w === 1 && p) parts[pg].sort(GL.camera);
      if (n === st.n && w === st.way && p === st.p && pg === st.pg && st.set) return;
      st.n = n; st.way = w; st.p = p; st.pg = pg; st.set = true;
      sprites.forEach((sp, i) => { sp.visible = w === 0 && i < n; });
      const own = w === 1 && !p, shared = w === 1 && !!p;
      batch.visible = own; g.setDrawRange(0, own ? 6 * n : 0);
      parts.forEach((part, k) => {
        const on = shared && k === pg, pn = on ? n : 0, was = st.pn[k];
        part.group.visible = on;
        const lo = was < 0 ? 0 : Math.min(pn, was), hi = was < 0 ? N : Math.max(pn, was);   // (only the labels whose alpha changes)
        for (let i = lo; i < hi; i++) part.alpha(i, i < pn ? 1 : 0);
        st.pn[k] = pn;
      });
      dg.setDrawRange(0, n);
    },
    // (for the bench's ready check: the shared part's pictures all sent)
    ready: () => !busy(),
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls('labels'),
    explore: c => LAB.explore('labels', c),
    api: () => ({
      say(S) {
        const n = Math.round(S.labels_n), way = Math.round(S.labels_way), px = D.w.slice(0, n).reduce((s, w) => s + w * D.HP, 0);
        if (way === 0) return `${fmt(n)} labels, each a sprite with its own picture: ${fmt(n)} draws an eye (and the dots' 1), ${fmt(n)} textures, ${fmt(2 * n)} triangles; ${LAB.MB(px * 4 * 4 / 3)} of pictures.`;
        if (!LAB.parts()) return `${fmt(n)} labels as quads of one mesh from one shared picture: 1 draw an eye (and the dots' 1), 1 texture of 2,048 x 2,048, ${fmt(2 * n)} triangles; ${LAB.MB(2048 * 2048 * 4 * 4 / 3)} of picture. Drawn by the lab's own code.`;
        const pg = Math.round(S.labels_page) ? 1 : 0, s = parts[pg].stats(), side = pg ? '1,024 x 1,024' : '2,048 x 2,048';
        return `${fmt(n)} labels as quads from atlas pages of ${side}: ${n ? s.draws : 0} draw${n && s.draws === 1 ? '' : 's'} an eye (and the dots' 1), ${fmt(s.pages)} page${s.pages === 1 ? '' : 's'}, ${fmt(2 * n)} triangles; ${LAB.MB(s.bytes)} of pages. Drawn by the shared part (LABELD).`;
      },
      note: () => '',
    }),
  });
};
SETS.labels.prep = ms => LBL_LAB.prep(ms);
