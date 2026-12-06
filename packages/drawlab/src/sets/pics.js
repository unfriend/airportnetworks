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
  const D = { PER, GRID, CELL, NODE, rungs: null };
  D.prep = ms => {
    if (!LAB.NET.step(ms)) return false;
    if (D.rungs) return true;
    const cl = LAB.NET.cl, P = LAB.NET.pos;
    D.rungs = LAB.LADDER.pics.map(n => {
      const idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => cl[a] - cl[b] || a - b), np = Math.ceil(n / PER), size = Math.ceil(n / np);
      return Array.from({ length: np }, (_, j) => {
        const ids = idx.slice(j * size, (j + 1) * size), c = [0, 0, 0];
        for (const i of ids) for (let a = 0; a < 3; a++) c[a] += P[3 * i + a] / ids.length;
        return { ids, c };
      });
    });
    return true;
  };
  return D;
})();
SETS.pics = function (K) {
  const set = K.newSet('pics'), D = PIC_LAB, NET = LAB.NET, caps = LAB.caps(), WAYS = ['ktx2', 'raw'];
  // the pictures: each way's textures (one a page, up to 4), its state ('' not asked, 'wait', 'ok', 'none', 'fail') and why
  const TX = { ktx2: { tex: [], st: '' }, raw: { tex: [], st: '' } }, NP = Math.max(...D.rungs.map(r => r.length));
  let bytes = null, reader = null, dead = false;
  const told = () => { if (!dead && set.onChange) set.onChange(); };
  const page = () => bytes || (bytes = fetch(pkgUrl('data/page.ktx2')).then(r => { if (!r.ok) throw new Error('the page could not be fetched (HTTP ' + r.status + ')'); return r.arrayBuffer(); }));
  function load(way) {
    const T = TX[way], tgt = way === 'raw' ? { tf: 13, gl: THREE.RGBAFormat, name: 'RGBA' } : caps.tgt;
    if (T.st) return;
    if (!tgt) { T.st = 'none'; T.why = 'this chip takes none of ETC, ASTC or BC1'; told(); return; }
    T.st = 'wait';
    reader = reader || LAB.reader();
    page().then(b => { T.file = b.byteLength; return reader.run(b, tgt.tf); }).then(res => {
      if (dead) return;
      T.ms = res.ms; T.w = res.w; T.h = res.h; T.fmt = tgt.name; T.bytes = res.levels.reduce((s, l) => s + l.data.byteLength, 0);
      for (let p = 0; p < NP; p++) {
        const lv = res.levels.map(l => ({ data: l.data, width: l.width, height: l.height }));
        const t = way === 'raw' ? new THREE.DataTexture(lv[0].data, res.w, res.h, THREE.RGBAFormat) : new THREE.CompressedTexture(lv, res.w, res.h, tgt.gl);
        if (way === 'raw') t.mipmaps = lv;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
        t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = false; t.needsUpdate = true;
        T.tex.push(t);
      }
      T.st = 'ok'; told();
    }).catch(e => { if (dead) return; T.st = 'fail'; T.why = String((e && e.message) || e); told(); });
  }
  // a rung's pages: each a Points object of its nodes (position, colour, size, its picture's number on the page), with a
  // picture material and a disc material (while no picture is there)
  const U = () => ({ uHalfH: { value: 400 }, uMaxPt: { value: caps.maxPt }, uK: { value: 1 }, uNode: { value: new THREE.Vector2(D.NODE[0], D.NODE[1]) } });
  const rungs = D.rungs.map((pages, ri) => pages.map((pg, p) => {
    const n = pg.ids.length, pos = new Float32Array(3 * n), col = new Uint8Array(4 * n), sz = new Float32Array(n), pic = new Float32Array(n), g = new THREE.BufferGeometry();
    pg.ids.forEach((i, k) => { pos.set(NET.pos.subarray(3 * i, 3 * i + 3), 3 * k); col.set(NET.col.subarray(4 * i, 4 * i + 4), 4 * k); sz[k] = NET.size[i]; pic[k] = k; });
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true));
    g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aPic', new THREE.BufferAttribute(pic, 1));
    const pm = new THREE.ShaderMaterial({ uniforms: Object.assign(U(), { uMap: { value: null }, uGrid: { value: new THREE.Vector2(D.GRID[0], D.GRID[1]) }, uCellPx: { value: D.CELL }, uLodMax: { value: Math.log2(D.CELL / 4) } }), vertexShader: LAB.PIC_V, fragmentShader: LAB.PIC_F });
    const dm = new THREE.ShaderMaterial({ uniforms: U(), vertexShader: LAB.DOT_V, fragmentShader: LAB.DISC_F });
    const o = new THREE.Points(g, dm);
    o.frustumCulled = false; o.visible = false; o.name = `pics:${LAB.LADDER.pics[ri]}:${p}`;
    o.userData = { pm, dm, p, c: new THREE.Vector3().fromArray(pg.c), n };
    set.group.add(o);
    return o;
  }));
  // (the picture materials compiled with the rest at load: shown once with a stand-in texture, so their program is made)
  const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat);
  const warmers = rungs.flat().map(o => { const w = new THREE.Points(o.geometry, o.userData.pm); w.visible = false; w.frustumCulled = false; o.userData.pm.uniforms.uMap.value = blank; return w; });
  warmers.forEach(w => set.group.add(w));
  load('ktx2');
  LAB.extent(set);
  const st = { r: 0, way: 0 }, E = new THREE.Vector3(), order = [], near = (a, b) => a.userData.c.distanceToSquared(E) - b.userData.c.distanceToSquared(E);
  return Object.assign(set, {
    params: LAB.params('pics'),
    update(S) {
      const r = Math.max(0, LAB.LADDER.pics.indexOf(Math.round(S.pics_n))), w = Math.round(S.pics_tex), way = WAYS[w] || 'ktx2', T = TX[way];
      st.r = r; st.way = w;
      if (!T.st) load(way);
      const hh = LAB.halfH(), on = rungs[r];
      for (let ri = 0; ri < rungs.length; ri++) if (ri !== r) for (let j = 0; j < rungs[ri].length; j++) rungs[ri][j].visible = false;
      LAB.eye(E);
      order.length = 0;
      for (let j = 0; j < on.length; j++) {
        const o = on[j];
        const m = T.st === 'ok' ? o.userData.pm : o.userData.dm;
        if (o.material !== m) o.material = m;
        if (m === o.userData.pm) m.uniforms.uMap.value = T.tex[o.userData.p];
        m.uniforms.uHalfH.value = hh;
        o.visible = true;
        order.push(o);
      }
      // the nearest page first
      order.sort(near);
      for (let i = 0; i < order.length; i++) order[i].renderOrder = i;
    },
    cam: { default: [24, 14, LAB.D0, 0, 0, 0] },
    controls: LAB.ctls('pics'),
    explore: c => LAB.explore('pics', c),
    api: () => ({
      say(S) {
        const r = Math.max(0, LAB.LADDER.pics.indexOf(Math.round(S.pics_n))), w = Math.round(S.pics_tex), pages = rungs[r], n = pages.reduce((s, o) => s + o.userData.n, 0), T = TX[WAYS[w] || 'ktx2'], k = pages.length;
        const what = T.st === 'ok' ? `pictures in ${T.fmt}, ${k} page${k === 1 ? '' : 's'} of ${fmt(T.w)} x ${fmt(T.h)} (${LAB.MB(k * T.bytes)} on the graphics card with their levels)` : 'discs (no pictures yet)';
        return `${fmt(n)} nodes, each a point drawn as an opaque square written to depth, ${what}: ${k} draw${k === 1 ? '' : 's'} an eye, the nearest page first, ${LAB.big(n)} points.`;
      },
      note(S) {
        const T = TX[WAYS[Math.round(S.pics_tex)] || 'ktx2'];
        const s = T.st === 'ok' ? `The page file is ${LAB.MB(T.file)}; read in ${fmt(T.ms)} ms in a worker. ` : T.st === 'wait' ? 'Reading the pictures… ' : T.st === 'none' || T.st === 'fail' ? `No pictures: ${T.why}. Discs instead. ` : '';
        return s + `The chip draws points up to ${fmt(caps.maxPt)} pixels; its compressed format: ${caps.tgt ? caps.tgt.name : 'none'}.`;
      },
    }),
    dispose() {
      dead = true;
      if (reader) reader.close();
      for (const T of Object.values(TX)) for (const t of T.tex) t.dispose();
      for (const o of rungs.flat()) { o.userData.pm.dispose(); o.userData.dm.dispose(); }
      blank.dispose();
    },
  });
};
SETS.pics.prep = ms => PIC_LAB.prep(ms);
