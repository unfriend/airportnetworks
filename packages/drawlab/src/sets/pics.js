// Picture points (src/README.md): up to 30,000 nodes of the made-up network (LAB.NET's first), each a small picture: a
// point drawn as an opaque square, written to depth, with no discard (LAB.PIC_V, LAB.PIC_F: the network parts' way, its
// size limited by the chip's largest point), its picture one 32 px cell of a page of 4,096 x 2,048 (8,192 thumbnails).
// A rung's nodes are sorted by cluster and cut into as few pages as hold them (up to 4 at 30,000), each page one draw,
// the nearest page drawn first each frame (so the depth test spares the shading behind it).
// The pages: the package holds one, data/page.ktx2 (made by src/page.mjs: ETC1S, its mips), read in a worker of its own
// (LAB.reader: basis/basis_transcoder.js) into the chip's own compressed format, ETC2 or ETC1 (a Quest), else ASTC, else
// BC1 (a desktop); the further pages are more textures on the graphics card made from the same bytes (as a network with
// four pages of pictures would hold four). Uncompressed: the same page read into RGBA, its levels each 16 times as large
// in memory as ETC's, made only when picked. A chip with none of those formats, or a page that cannot be read, draws
// discs instead, and the panel says why.
const PIC_LAB = (() => {
  const PER = 8192, GRID = [128, 64], CELL = 32, NODE = [0.02, 0.05];
  const D = { PER, GRID, CELL, NODE, rungs: [], r: 0 };
  // each rung's pages, a slice a load step: its nodes in cluster order (a counting sort: each cluster's nodes in turn, in
  // node order), cut into as few pages as hold them, then each page's attributes and middle, a page at a time
  D.prep = ms => {
    const t0 = performance.now(), L = LAB.LADDER.pics, NET = LAB.NET, cl = NET.cl, P = NET.pos, NC = NET.C.length;   // (one budget for the network's slice and the pages')
    if (!LAB.NET.step(ms)) return false;
    while (D.r < L.length) {
      const n = L[D.r];
      if (!D.rungs[D.r]) {
        const at = new Uint32Array(NC + 1), idx = new Uint32Array(n);
        for (let i = 0; i < n; i++) at[cl[i] + 1]++;
        for (let c = 0; c < NC; c++) at[c + 1] += at[c];
        for (let i = 0; i < n; i++) idx[at[cl[i]]++] = i;
        const np = Math.ceil(n / PER), size = Math.ceil(n / np);
        D.rungs[D.r] = Array.from({ length: np }, (_, j) => ({ ids: idx.subarray(j * size, Math.min(n, (j + 1) * size)), done: false }));
      }
      for (const pg of D.rungs[D.r]) {
        if (pg.done) continue;
        const ids = pg.ids, m = ids.length, pos = new Float32Array(3 * m), col = new Uint8Array(4 * m), sz = new Float32Array(m), pic = new Float32Array(m), c = [0, 0, 0];
        for (let k = 0; k < m; k++) {
          const i = ids[k];
          for (let a = 0; a < 3; a++) { const v = P[3 * i + a]; pos[3 * k + a] = v; c[a] += v / m; }
          for (let a = 0; a < 4; a++) col[4 * k + a] = NET.col[4 * i + a];
          sz[k] = NET.size[i]; pic[k] = k;
        }
        Object.assign(pg, { n: m, pos, col, sz, pic, c, done: true });
        if (performance.now() - t0 > ms) return false;
      }
      D.r++;
    }
    return true;
  };
  return D;
})();
SETS.pics = function (K) {
  const set = K.newSet('pics'), D = PIC_LAB, caps = LAB.caps(), WAYS = ['ktx2', 'raw'];
  // the pictures: each way's textures (one a page, up to 4), its state ('' not asked, 'wait', 'ok', 'none', 'fail') and why;
  // gen: a read under way when its way was left is thrown away
  const TX = { ktx2: { tex: [], st: '', gen: 0 }, raw: { tex: [], st: '', gen: 0 } }, NP = Math.max(...D.rungs.map(r => r.length));
  // the pages read and not yet on the graphics card: sent one a frame (renderer.initTexture), shown or hidden, so no
  // measured stretch takes a page's first upload (the bench's ready check waits for them)
  const up = [];
  let bytes = null, reader = null, dead = false;
  const told = () => { if (!dead && set.onChange) set.onChange(); };
  const page = () => bytes || (bytes = fetch(pkgUrl('data/page.ktx2')).then(r => { if (!r.ok) throw new Error('the page could not be fetched (HTTP ' + r.status + ')'); return r.arrayBuffer(); }));
  function load(way) {
    const T = TX[way], tgt = way === 'raw' ? { tf: 13, gl: THREE.RGBAFormat, name: 'RGBA' } : caps.tgt, gen = T.gen;
    if (T.st) return;
    if (!tgt) { T.st = 'none'; T.why = 'this chip takes none of ETC, ASTC or BC1'; told(); return; }
    T.st = 'wait';
    reader = reader || LAB.reader();
    page().then(b => { T.file = b.byteLength; return reader.run(b, tgt.tf); }).then(res => {
      if (dead || T.gen !== gen) return;
      T.ms = res.ms; T.w = res.w; T.h = res.h; T.fmt = tgt.name; T.bytes = res.levels.reduce((s, l) => s + l.data.byteLength, 0);
      for (let p = 0; p < NP; p++) {
        const lv = res.levels.map(l => ({ data: l.data, width: l.width, height: l.height }));
        const t = way === 'raw' ? new THREE.DataTexture(lv[0].data, res.w, res.h, THREE.RGBAFormat) : new THREE.CompressedTexture(lv, res.w, res.h, tgt.gl);
        if (way === 'raw') t.mipmaps = lv;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
        t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = false; t.needsUpdate = true;
        T.tex.push(t); up.push(t);
      }
      T.st = 'ok'; told();
    }).catch(e => { if (dead || T.gen !== gen) return; T.st = 'fail'; T.why = String((e && e.message) || e); told(); });
  }
  // a way left: its pages freed, on the graphics card and in memory (the uncompressed are 43 MB a page), read again when
  // picked; so only the way on show holds pages, and no measure of one way is taken beside the other's
  const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat);
  blank.needsUpdate = true;   // (r128's DataTexture asked for its upload itself, r187's does not)
  function drop(way) {
    const T = TX[way], gone = new Set(T.tex);
    if (!gone.size && T.st !== 'wait') { T.st = ''; return; }
    T.gen++;
    for (let i = up.length - 1; i >= 0; i--) if (gone.has(up[i])) up.splice(i, 1);
    for (const o of rungs.flat()) for (const m of [o.userData.pm, o.userData.px]) if (m && gone.has(m.uniforms.uMap.value)) m.uniforms.uMap.value = blank;
    for (const t of gone) t.dispose();
    T.tex = []; T.st = ''; T.why = '';
  }
  const pump = () => { if (up.length && GL.renderer) GL.renderer.initTexture(up.shift()); };
  // a rung's pages: each a Points object of its nodes (position, colour, size, its picture's number on the page), with a
  // picture material (the network parts' level, and the level named: LAB_EXACT, where the chip can) and a disc material
  // (while no picture is there)
  const U = () => ({ uHalfH: { value: 400 }, uMaxPt: { value: caps.maxPt }, uK: { value: 1 }, uNode: { value: new THREE.Vector2(D.NODE[0], D.NODE[1]) } });
  const PU = () => Object.assign(U(), { uMap: { value: blank }, uGrid: { value: new THREE.Vector2(D.GRID[0], D.GRID[1]) }, uCellPx: { value: D.CELL }, uLodMax: { value: Math.log2(D.CELL / 4) } });
  const rungs = D.rungs.map((pages, ri) => pages.map((pg, p) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pg.pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(pg.col, 4, true));
    g.setAttribute('aSize', new THREE.BufferAttribute(pg.sz, 1)); g.setAttribute('aPic', new THREE.BufferAttribute(pg.pic, 1));
    const pm = new THREE.ShaderMaterial({ uniforms: PU(), vertexShader: LAB.PIC_V, fragmentShader: LAB.PIC_F });
    const px = caps.lod ? new THREE.ShaderMaterial({ uniforms: PU(), defines: { LAB_EXACT: 1 }, extensions: { shaderTextureLOD: true }, vertexShader: LAB.PIC_V, fragmentShader: LAB.PIC_F }) : null;
    const dm = new THREE.ShaderMaterial({ uniforms: U(), vertexShader: LAB.DOT_V, fragmentShader: LAB.DISC_F });
    const o = new THREE.Points(g, dm);
    o.frustumCulled = false; o.visible = false; o.name = `pics:${LAB.LADDER.pics[ri]}:${p}`;
    o.userData = { pm, px, dm, p, c: new THREE.Vector3().fromArray(pg.c), n: pg.n };
    set.group.add(o);
    return o;
  }));
  // (the picture materials compiled with the rest at load: shown once with a stand-in texture, so their programs are made)
  const warmers = rungs.flat().flatMap(o => [o.userData.pm, o.userData.px].filter(Boolean).map(m => { const w = new THREE.Points(o.geometry, m); w.visible = false; w.frustumCulled = false; return w; }));
  warmers.forEach(w => set.group.add(w));
  load('ktx2');
  LAB.finish(set);
  const st = { r: -1, way: 'ktx2' }, E = new THREE.Vector3(), order = [], near = (a, b) => a.userData.c.distanceToSquared(E) - b.userData.c.distanceToSquared(E);
  const wayOf = S => WAYS[Math.round(S.pics_tex)] || 'ktx2';
  return Object.assign(set, {
    params: LAB.params('pics'),
    update(S) {
      const r = LAB.rung('pics', Math.round(S.pics_n)), way = wayOf(S), T = TX[way], k = Math.round(S.pics_size) ? 3 : 1, exact = Math.round(S.pics_lod) === 1;
      if (way !== st.way) { drop(st.way); st.way = way; }
      st.r = r;
      if (!T.st) load(way);
      pump();
      for (let ri = 0; ri < rungs.length; ri++) if (ri !== r) for (let j = 0; j < rungs[ri].length; j++) rungs[ri][j].visible = false;
      if (r < 0) return;
      const hh = LAB.halfH(), on = rungs[r];
      LAB.eye(E);
      order.length = 0;
      for (let j = 0; j < on.length; j++) {
        const o = on[j], u = o.userData;
        const m = T.st === 'ok' ? (exact && u.px ? u.px : u.pm) : u.dm;
        if (o.material !== m) o.material = m;
        if (m !== u.dm) m.uniforms.uMap.value = T.tex[u.p];
        m.uniforms.uHalfH.value = hh; m.uniforms.uK.value = k;
        o.visible = true;
        order.push(o);
      }
      // the nearest page first
      order.sort(near);
      for (let i = 0; i < order.length; i++) order[i].renderOrder = i;
    },
    // (hidden, the pages read at load are sent to the card a frame at a time: buildTurn)
    idle(dt, ms) { if (ms > 0) pump(); return up.length > 0; },
    // (for the bench's ready check, given the controls' values: the way asked for on show, its pictures read, every page
    // on the card, at a level the chip can name)
    ready: c => c.tex === st.way && TX[st.way].st === 'ok' && !up.length && (c.lod !== 'exact' || caps.lod),
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls('pics'),
    explore: c => LAB.explore('pics', c),
    api: () => ({
      say(S) {
        const r = LAB.rung('pics', Math.round(S.pics_n)), pages = r < 0 ? [] : rungs[r], n = pages.reduce((s, o) => s + o.userData.n, 0), T = TX[wayOf(S)], k = pages.length;
        if (!k) return 'No picture points: nothing drawn but the lab\'s own frame.';
        const exact = Math.round(S.pics_lod) === 1 && caps.lod, mm = v => (v * (Math.round(S.pics_size) ? 3 : 1) * LAB.M * 1000).toFixed(0);
        const what = T.st === 'ok' ? `pictures in ${T.fmt}, ${exact ? 'one level a point' : 'their level from their pixels'}, ${k} page${k === 1 ? '' : 's'} of ${fmt(T.w)} x ${fmt(T.h)} (${LAB.MB(k * T.bytes)} on the graphics card with their levels)` : 'discs (no pictures yet)';
        return `${fmt(n)} nodes, each a point drawn as an opaque square written to depth, ${mm(D.NODE[0])} to ${mm(D.NODE[1])} mm across in a headset, ${what}: ${k} draw${k === 1 ? '' : 's'} an eye, the nearest page first, ${LAB.big(n)} points.`;
      },
      note(S) {
        const T = TX[wayOf(S)];
        const s = T.st === 'ok' ? `The page file is ${LAB.MB(T.file)}; read in ${fmt(T.ms)} ms in a worker. ` : T.st === 'wait' ? 'Reading the pictures… ' : T.st === 'none' || T.st === 'fail' ? `No pictures: ${T.why}. Discs instead. ` : '';
        return s + `The chip draws points up to ${fmt(caps.maxPt)} pixels; its compressed format: ${caps.tgt ? caps.tgt.name : 'none'}${caps.lod ? '' : '; it cannot name a picture\'s level (one level a point draws as the network parts do)'}.`;
      },
    }),
    dispose() {
      dead = true;
      if (reader) reader.close();
      for (const T of Object.values(TX)) for (const t of T.tex) t.dispose();
      for (const o of rungs.flat()) for (const m of [o.userData.pm, o.userData.px, o.userData.dm]) if (m) m.dispose();
      blank.dispose();
    },
  });
};
SETS.pics.prep = ms => PIC_LAB.prep(ms);
