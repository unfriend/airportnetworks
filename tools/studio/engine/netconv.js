// ======================================================= NETWORK CONVERSION ==
// A dataset made a Data network's set (tools/nets/SPEC.md, "The conversion (slice N3)"; the owner, 6 December 2026: "for the
// 30k pictures something like a picture atlas might also be good but whatever works best, for the rest i say just go"). A
// wwiznet folder or a ZIP of one (nodes.tsv, edges.tsv, config.json at version 1, data_description.txt, our two columns
// image, a picture's path in the folder, and url) becomes exactly what a headset loads (e6zp_dnet.js): the tables and config
// as given (nodes.tsv with x, y, z added where the set had no layout), the thumbnails on KTX2 ETC1S picture pages
// (pages/page-00.bin ...: NETK.pageFor, NETK.slots, the encoder settings and box-filtered mips of tools/nets/pages.mjs), the
// pictures at 512 px in bundles of at most 256 MB (big/big-00.bin ..., JPEG or WebP) and, last, the pack (net.bin). The
// originals stay where they are. Plain JavaScript, one module in three places, as ktx2.js is: the studio (pasted into
// stories/studio.js by tools/studio/build.mjs: the Upload pane's Data network row), tools/nets/convert.mjs (Node: the same
// conversion, the tests' reference) and tools/nets/pages.mjs (the page's encoder call). makeNETC(NETK, hooks) gives:
//   layout(n, ea, eb, o)     the seeded layout (up to LAYOUT_MAX nodes), the same positions for the same input in any engine
//   etc1s(M, rgba, w, h, q)  a page made a KTX2 by the shipped encoder's module M (ENC: the settings), or null if refused
//   blank(w, h), place(page, w, px, cell, rgba), pageLists(pic, per)   the pages drawn: empty, a thumbnail put on its
//                            cell, the nodes and cells of each page
//   bundler(n, o)            the 512-pixel pictures laid into bundles as they come (NETK.bundles's rule, any order)
//   zipIndex(read, size), zipSource(name, read, size, o)   a ZIP read a part at a time (its central directory, then an entry)
//   crc32(bytes, c), zipParts(list)   a ZIP written (stored entries, ZIP64 where needed): the Upload pane's download
//   sourceOf(list) / src     a dataset's files: { name, list, size(p), bytes(p), text(p), blob(p) }; rootOf(paths)
//   inspect(src, o)          the plan: counts, what it makes, what it skips, whether it can (the Upload pane's row)
//   convert(src, o, io)      the conversion, given its engines (io: layout, picture, encode, put, progress, stop)
//   in the page: inspectDataset(input), convertDataset(input, opts, onProgress), can(), stop()
// hooks: { inflate(raw deflate bytes, its size) -> bytes (a ZIP's entries: fflate in the page, zlib in Node), basis() (the
// app's basis/ folder, ending in /) }. NETK is the engine's part (e1_head.js); the layout, the page drawing, the ZIP reader
// and etc1s use none of it, so tools/nets/pages.mjs takes the module with makeNETC(null).
function makeNETC(NETK, hooks) {
  const H = hooks || {};
  const base = () => { const b = typeof H.basis === 'function' ? H.basis() : H.basis || ''; return b && !b.endsWith('/') ? b + '/' : b; };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const NONE = 0xffffffff;
  // the most nodes the laptop lays out (the owner, 6 December 2026: the meme set is about 25,000, so up to 50,000); the
  // pictures' size in the bundles, their JPEG or WebP quality and kind; the empty cells' and see-through parts' grey (the
  // pages' own, pages.mjs); a picture file read at most, its pixels at most, the longest one picture takes (a larger or
  // slower one is counted as failed)
  const LAYOUT_MAX = 50000, BIG_PX = 512, BIG_Q = 0.85, BIG_TYPE = 'image/jpeg', BG = 24, PIC_MAX = 64 * 1048576, PIC_PX = 50e6, PIC_WAIT = 120000, FAIL_SEEN = 200;
  // the encoder's settings for a page (tools/nets/SPEC.md, "Picture pages"): ETC1S, quality 128 of 255, effort 1, sRGB,
  // mips made by the encoder with a box filter (setMipFilter(0)), clamped at the page's edges, no alpha; and the most texels
  // it takes in one page (4,096 x 3,072: pages.mjs, ENC_MAX)
  const ENC = { quality: 128, effort: 1, filter: 0 }, ENC_MAX = 12582912;
  const TABLES = ['nodes.tsv', 'edges.tsv', 'config.json', 'data_description.txt'];
  const pad = i => String(i).padStart(2, '0');
  const u8 = b => (b instanceof Uint8Array ? b : ArrayBuffer.isView(b) ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : new Uint8Array(b));
  const gb = v => Number(v).toLocaleString('en-GB');
  const tick = () => new Promise(r => setTimeout(r, 0));

  // ---- a page made a KTX2: the one call of the shipped encoder (basis/basis_encoder.*) for a picture page, here so that
  // Node (pages.mjs) and the page's workers (their source is this function's own text) set it up alike. M: the encoder's
  // module; q: { quality, effort, filter, mips (false: none) }. -> the KTX2's bytes, or null where the encoder refuses
  function etc1s(M, rgba, w, h, q) {
    const enc = new M.BasisEncoder();
    try {
      if (enc.setStatusOutput) enc.setStatusOutput(false);
      enc.setCreateKTX2File(true);
      enc.setFormatModeAndQualityEffort(M.basis_tex_format.cETC1S.value, q.quality, q.effort, true);
      enc.setPerceptual(true); enc.setMipSRGB(true); enc.setKTX2AndBasisSRGBTransferFunc(true);
      enc.setMipGen(q.mips !== false); enc.setMipFilter(q.filter); enc.setMipWrapping(false);
      enc.setCheckForAlpha(false); enc.setForceAlpha(false);
      enc.setSliceSourceImage(0, rgba, w, h, M.ldr_image_type.cRGBA32.value);
      const out = new Uint8Array(w * h + 1048576), n = enc.encode(out);
      return n ? out.slice(0, n) : null;
    } finally { enc.delete(); }
  }

  // ---- the pages drawn: an empty page (every cell the grey BG), a thumbnail (px x px RGBA) put on its cell, and each
  // page's nodes and their cells (pic: each node's slot, NETK.slots; the nodes in node order)
  function blank(w, h) {
    const p = new Uint8Array(w * h * 4);
    for (let i = 0; i < 4 * w; i += 4) { p[i] = p[i + 1] = p[i + 2] = BG; p[i + 3] = 255; }
    for (let y = 1; y < h; y++) p.copyWithin(y * 4 * w, 0, 4 * w);
    return p;
  }
  function place(page, w, px, cell, rgba) {
    const cols = w / px, x0 = (cell % cols) * px, y0 = Math.floor(cell / cols) * px, R = u8(rgba);
    for (let y = 0; y < px; y++) page.set(R.subarray(y * px * 4, (y + 1) * px * 4), ((y0 + y) * w + x0) * 4);
  }
  function pageLists(pic, per) {
    const by = new Map();
    for (let i = 0; i < pic.length; i++) { if (pic[i] === NONE) continue; const p = Math.floor(pic[i] / per); if (!by.has(p)) by.set(p, []); by.get(p).push(i); }
    return [...by.keys()].sort((a, b) => a - b).map(p => ({ page: p, nodes: Uint32Array.from(by.get(p)), cells: Uint32Array.from(by.get(p), i => pic[i] % per) }));
  }

  // ---- the bundles laid as their pictures come, in any order (the conversion's: page by page, so each picture is read
  // once), by NETK.bundles's rule: a new bundle when the next picture would take this one past o.max (256 MB), at most 16 MB
  // a picture. add(i, bytes) -> the bundle it closed ({ b, parts, bytes }) or null; end() -> the last one or null; at (3 a
  // node: bundle, offset, length; NONE, 0, 0 for none), files (each bundle's bytes), count, bytes
  function bundler(n, o) {
    const MAXB = 256 * 1048576, ONE = 16 * 1048576, max = Math.min(MAXB, (o && o.max) || MAXB), at = new Uint32Array(3 * n), files = [];
    for (let i = 0; i < n; i++) at[3 * i] = NONE;
    let cur = null;
    const B = { at, files, count: 0, bytes: 0 };
    B.add = (i, bytes) => {
      const u = u8(bytes);
      if (!u.length) return null;
      if (u.length > ONE) throw new Error(`node ${i}'s picture is over ${ONE >> 20} MB`);
      let closed = null;
      if (cur && cur.bytes + u.length > max) { closed = cur; cur = null; }
      if (!cur) { cur = { b: files.length, parts: [], bytes: 0 }; files.push(0); }
      at[3 * i] = cur.b; at[3 * i + 1] = cur.bytes; at[3 * i + 2] = u.length;
      cur.parts.push(u); cur.bytes += u.length; files[cur.b] = cur.bytes; B.count++; B.bytes += u.length;
      return closed;
    };
    B.end = () => { const c = cur; cur = null; return c; };
    return B;
  }

  // ---- the seeded layout (the owner, 6 December 2026: up to 50,000 nodes, made on the laptop, stored, never computed on
  // a device that only shows it). A multilevel force layout in 3D: the graph coarsened by matching each node with a
  // neighbour (heaviest link first; nodes with no free neighbour paired with others that hang on the same node, or with
  // each other when they have no link), down to a few hundred, laid out there from a seeded scatter, then each level's
  // nodes placed at their coarse node and moved again, fewer steps the finer the level. Each step: every pair repels
  // (Barnes-Hut over an octree, theta 0.8), every link pulls (its length squared), a weak pull to the middle keeps
  // components together; a node moves at most the level's temperature, which falls linearly. Only + - * / and sqrt, and a
  // seeded xorshift: the same input and seed give the same positions in any engine. n, ea, eb (each link's two nodes) ->
  // Float32Array (3 a node, scaled so the nodes' mean distance from their middle is 10). o: { seed, steps (the coarsest
  // level's, 300), fine (the finest's, 40), progress(share), stop() (true: stop with what there is) }
  // layoutKit() -> layout: a function whose own text is all it needs (the page runs it in a worker from that text)
  function layoutKit() {
    function layout(n, ea, eb, o) {
      o = o || {};
      let s = (o.seed >>> 0) || 1;
      const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
      const out = new Float32Array(3 * n);
      if (!n) return out;
      // (the finest graph: links both ways, no self-links, repeats merged with their count as weight)
      const G0 = graph(n, ea, eb, null), levels = [G0], maps = [];
      while (levels[levels.length - 1].n > 200 && levels.length < 40) {
        const G = levels[levels.length - 1], c = coarsen(G, rnd);
        if (c.nc > G.n * 0.95) break;
        maps.push(c.cid); levels.push(c.G);
      }
      const L = levels.length, top = levels[L - 1];
      let P = new Float64Array(3 * top.n);
      const R0 = Math.sqrt(top.n);
      for (let i = 0; i < 3 * top.n; i++) P[i] = (rnd() * 2 - 1) * R0;
      // (the steps each level takes: the coarsest o.steps, the finest o.fine, between them in proportion; and their share of
      // the work for progress, a step's cost about its node count)
      const steps = [], STEPS = o.steps || 300, FINE = o.fine || 40;
      for (let l = 0; l < L; l++) steps[l] = l === L - 1 ? STEPS : l === 0 ? FINE : Math.round(FINE + (STEPS - FINE) * l / (L - 1) * 0.5);
      let work = 0, done = 0;
      for (let l = 0; l < L; l++) work += steps[l] * levels[l].n;
      for (let l = L - 1; l >= 0; l--) {
        const G = levels[l];
        if (l < L - 1) {   // (each finer node at its coarse node, nudged apart)
          const cid = maps[l], Q = new Float64Array(3 * G.n), eps = 0.1;
          for (let i = 0; i < G.n; i++) for (let a = 0; a < 3; a++) Q[3 * i + a] = P[3 * cid[i] + a] + (rnd() * 2 - 1) * eps;
          P = Q;
        }
        const cool = l === L - 1 ? 1 : 0.35;
        relax(G, P, steps[l], cool, () => { done += G.n; if (o.progress) o.progress(done / work); }, o.stop);
        if (o.stop && o.stop()) break;
      }
      if (P.length !== 3 * n) return null;
      // (centred and scaled: the mean distance from the middle 10)
      let cx = 0, cy = 0, cz = 0;
      for (let i = 0; i < n; i++) { cx += P[3 * i]; cy += P[3 * i + 1]; cz += P[3 * i + 2]; }
      cx /= n; cy /= n; cz /= n;
      let md = 0;
      for (let i = 0; i < n; i++) { const x = P[3 * i] - cx, y = P[3 * i + 1] - cy, z = P[3 * i + 2] - cz; md += Math.sqrt(x * x + y * y + z * z); }
      const k = md > 0 ? 10 * n / md : 1;
      for (let i = 0; i < n; i++) { out[3 * i] = (P[3 * i] - cx) * k; out[3 * i + 1] = (P[3 * i + 1] - cy) * k; out[3 * i + 2] = (P[3 * i + 2] - cz) * k; }
      return out;
    }
    // a graph for the layout: { n, ro, ci, w (each entry's weight), m (each node's mass) }; links both ways, no self-links,
    // repeats merged (their weights added)
    function graph(n, ea, eb, ew, mass) {
      const deg = new Uint32Array(n + 1);
      for (let k = 0; k < ea.length; k++) if (ea[k] !== eb[k]) { deg[ea[k] + 1]++; deg[eb[k] + 1]++; }
      for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
      const ci = new Uint32Array(deg[n]), cw = new Float64Array(deg[n]), fill = deg.slice(0, n);
      for (let k = 0; k < ea.length; k++) {
        const a = ea[k], b = eb[k], w = ew ? ew[k] : 1;
        if (a === b) continue;
        ci[fill[a]] = b; cw[fill[a]++] = w; ci[fill[b]] = a; cw[fill[b]++] = w;
      }
      // (repeats merged, in each row's order)
      const ro = new Uint32Array(n + 1), seen = new Int32Array(n).fill(-1), ci2 = new Uint32Array(deg[n]), w2 = new Float64Array(deg[n]);
      let t = 0;
      for (let i = 0; i < n; i++) {
        ro[i] = t;
        for (let e = deg[i]; e < deg[i + 1]; e++) { const j = ci[e]; if (seen[j] >= ro[i]) w2[seen[j]] += cw[e]; else { seen[j] = t; ci2[t] = j; w2[t++] = cw[e]; } }
      }
      ro[n] = t;
      const m = mass || new Float64Array(n).fill(1);
      return { n, ro, ci: ci2.subarray(0, t), w: w2.subarray(0, t), m };
    }
    // one level coarser: each node matched with its free neighbour of the heaviest link (over the pair's mass), the nodes in
    // a seeded order; then the nodes left alone paired with another left alone hanging on the same heaviest neighbour, and
    // the nodes with no link with each other. -> { G, cid (each node's coarse node), nc }
    function coarsen(G, rnd) {
      const n = G.n, ord = new Uint32Array(n), mate = new Int32Array(n).fill(-1);
      for (let i = 0; i < n; i++) ord[i] = i;
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
      for (let k = 0; k < n; k++) {
        const v = ord[k];
        if (mate[v] >= 0) continue;
        let best = -1, bs = -1;
        for (let e = G.ro[v]; e < G.ro[v + 1]; e++) { const u = G.ci[e]; if (mate[u] >= 0) continue; const sc = G.w[e] / (G.m[v] + G.m[u]); if (sc > bs) { bs = sc; best = u; } }
        if (best >= 0) { mate[v] = best; mate[best] = v; }
      }
      // (the ones left: by their heaviest neighbour, two at a time; those with none, two at a time)
      const hang = new Int32Array(n).fill(-1);
      let lone = -1;
      for (let k = 0; k < n; k++) {
        const v = ord[k];
        if (mate[v] >= 0) continue;
        let h = -1, hw = -1;
        for (let e = G.ro[v]; e < G.ro[v + 1]; e++) if (G.w[e] > hw) { hw = G.w[e]; h = G.ci[e]; }
        if (h < 0) { if (lone >= 0) { mate[v] = lone; mate[lone] = v; lone = -1; } else lone = v; continue; }
        const p = hang[h];
        if (p >= 0 && mate[p] < 0) { mate[v] = p; mate[p] = v; hang[h] = -1; } else hang[h] = v;
      }
      const cid = new Uint32Array(n).fill(0xffffffff);
      let nc = 0;
      for (let i = 0; i < n; i++) if (cid[i] === 0xffffffff) { cid[i] = nc; if (mate[i] >= 0) cid[mate[i]] = nc; nc++; }
      const m = new Float64Array(nc), ea = [], eb = [], ew = [];
      for (let i = 0; i < n; i++) m[cid[i]] += G.m[i];
      for (let i = 0; i < n; i++) for (let e = G.ro[i]; e < G.ro[i + 1]; e++) { const j = G.ci[e]; if (j > i && cid[i] !== cid[j]) { ea.push(cid[i]); eb.push(cid[j]); ew.push(G.w[e]); } }
      return { G: graph(nc, ea, eb, ew, m), cid, nc };
    }
    // the steps of one level: P (Float64Array, 3 a node) moved in place. cool: the temperature's start, a share of the
    // layout's spread (1 at the coarsest, less on a level placed from a coarser one)
    function relax(G, P, steps, cool, tick, stop) {
      const n = G.n, F = new Float64Array(3 * n), T = tree(n);
      let mass = 0;
      for (let i = 0; i < n; i++) mass += G.m[i];
      // (the natural link length 1 for a node of mass 1; the temperature from the layout's size)
      const K = 1, K2 = K * K, GRAV = 0.01;
      let spread = 0;
      for (let i = 0; i < 3 * n; i++) spread = Math.max(spread, Math.abs(P[i]));
      const t0 = Math.max(K, spread * 0.1) * cool;
      for (let st = 0; st < steps; st++) {
        if (stop && stop()) return;
        const temp = t0 * (1 - st / steps) + K * 0.01;
        F.fill(0);
        T.build(P, G.m);
        T.repel(P, G.m, F, K2);
        for (let i = 0; i < n; i++) {
          const xi = P[3 * i], yi = P[3 * i + 1], zi = P[3 * i + 2];
          for (let e = G.ro[i]; e < G.ro[i + 1]; e++) {
            const j = G.ci[e], dx = P[3 * j] - xi, dy = P[3 * j + 1] - yi, dz = P[3 * j + 2] - zi, d = Math.sqrt(dx * dx + dy * dy + dz * dz), f = d * G.w[e] / K;
            F[3 * i] += dx * f; F[3 * i + 1] += dy * f; F[3 * i + 2] += dz * f;
          }
          F[3 * i] -= xi * GRAV * G.m[i]; F[3 * i + 1] -= yi * GRAV * G.m[i]; F[3 * i + 2] -= zi * GRAV * G.m[i];
        }
        for (let i = 0; i < n; i++) {
          const fx = F[3 * i], fy = F[3 * i + 1], fz = F[3 * i + 2], f = Math.sqrt(fx * fx + fy * fy + fz * fz);
          if (!(f > 0)) continue;
          const mi = G.m[i], d = f / mi, k = (d > temp ? temp / d : 1) / mi;
          P[3 * i] += fx * k; P[3 * i + 1] += fy * k; P[3 * i + 2] += fz * k;
        }
        if (tick) tick();
      }
    }
    // an octree over the nodes, made again each step in arrays kept between steps: each cell its mass, its centre of
    // mass, its size and its eight children (or the one node it holds). repel adds every node's push from all the others:
    // K2 m_i m_j / d along the line between them (a cell's whole mass where the cell looks small from the node: theta 0.8)
    function tree(n) {
      const MAXC = 2 * n + 64;
      let cap = MAXC, kid = new Int32Array(8 * cap), cm = new Float64Array(cap), cx = new Float64Array(3 * cap), body = new Int32Array(cap), size = new Float64Array(cap), mid = new Float64Array(3 * cap);
      let used = 0;
      const grow = () => {
        const c2 = cap * 2, k2 = new Int32Array(8 * c2), m2 = new Float64Array(c2), x2 = new Float64Array(3 * c2), b2 = new Int32Array(c2), s2 = new Float64Array(c2), d2 = new Float64Array(3 * c2);
        k2.set(kid); m2.set(cm); x2.set(cx); b2.set(body); s2.set(size); d2.set(mid);
        kid = k2; cm = m2; cx = x2; body = b2; size = s2; mid = d2; cap = c2;
      };
      const cell = (x, y, z, h) => { if (used >= cap) grow(); const c = used++; kid.fill(-1, 8 * c, 8 * c + 8); cm[c] = 0; cx[3 * c] = cx[3 * c + 1] = cx[3 * c + 2] = 0; body[c] = -1; size[c] = h; mid[3 * c] = x; mid[3 * c + 1] = y; mid[3 * c + 2] = z; return c; };
      const oct = (c, x, y, z) => (x >= mid[3 * c] ? 1 : 0) | (y >= mid[3 * c + 1] ? 2 : 0) | (z >= mid[3 * c + 2] ? 4 : 0);
      const child = (c, o) => { const h = size[c] / 2, q = h / 2; return cell(mid[3 * c] + (o & 1 ? q : -q), mid[3 * c + 1] + (o & 2 ? q : -q), mid[3 * c + 2] + (o & 4 ? q : -q), h); };
      const T = {
        build(P, M) {
          used = 0;
          const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
          for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const v = P[3 * i + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
          const root = cell((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2], 1e-9) * 1.0001);
          for (let i = 0; i < n; i++) {
            const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2], m = M[i];
            let c = root, depth = 0;
            for (;;) {
              if (cm[c] === 0 && body[c] === -1) { body[c] = i; cm[c] = m; cx[3 * c] = x * m; cx[3 * c + 1] = y * m; cx[3 * c + 2] = z * m; break; }   // (the empty root)
              cm[c] += m; cx[3 * c] += x * m; cx[3 * c + 1] += y * m; cx[3 * c + 2] += z * m;
              if (body[c] === -3) break;   // (a cell of nodes at one place: one mass)
              if (body[c] >= 0) {   // (a cell holding one node: that node moves down a level first, or both stay as one mass)
                if (depth > 40) { body[c] = -3; break; }
                const b = body[c], ob = oct(c, P[3 * b], P[3 * b + 1], P[3 * b + 2]), k = child(c, ob);
                body[c] = -1; kid[8 * c + ob] = k; body[k] = b; cm[k] = M[b]; cx[3 * k] = P[3 * b] * M[b]; cx[3 * k + 1] = P[3 * b + 1] * M[b]; cx[3 * k + 2] = P[3 * b + 2] * M[b];
              }
              const o = oct(c, x, y, z);
              let k = kid[8 * c + o];
              if (k < 0) { k = child(c, o); kid[8 * c + o] = k; body[k] = i; cm[k] = m; cx[3 * k] = x * m; cx[3 * k + 1] = y * m; cx[3 * k + 2] = z * m; break; }
              c = k; depth++;
            }
          }
          for (let c = 0; c < used; c++) if (cm[c] > 0) { cx[3 * c] /= cm[c]; cx[3 * c + 1] /= cm[c]; cx[3 * c + 2] /= cm[c]; }
        },
        repel(P, M, F, K2) {
          const stack = new Int32Array(64 * 8 + 64), TH2 = 0.8 * 0.8;
          for (let i = 0; i < n; i++) {
            const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2], mi = M[i];
            let sp = 0, fx = 0, fy = 0, fz = 0;
            stack[sp++] = 0;
            while (sp) {
              const c = stack[--sp];
              if (body[c] === i) continue;
              const dx = x - cx[3 * c], dy = y - cx[3 * c + 1], dz = z - cx[3 * c + 2], d2 = dx * dx + dy * dy + dz * dz;
              if (body[c] >= 0 || body[c] === -3 || size[c] * size[c] < TH2 * d2) {
                if (body[c] === -3 && d2 === 0) continue;
                if (d2 > 0) { const f = K2 * mi * cm[c] / d2; fx += dx * f; fy += dy * f; fz += dz * f; }
                continue;
              }
              for (let o = 0; o < 8; o++) { const k = kid[8 * c + o]; if (k >= 0) stack[sp++] = k; }
            }
            F[3 * i] += fx; F[3 * i + 1] += fy; F[3 * i + 2] += fz;
          }
        },
      };
      return T;
    }
    return layout;
  }
  const layout = layoutKit();

  // ---- the seeded layout written into nodes.tsv: x, y, z appended to every row (each the shortest decimal that reads back
  // as its 32-bit float, NETK.f32's rule), so the tables hold the layout and pack.mjs, wwiznet and the pack agree
  const f32 = v => { const f = Math.fround(v); if (f === 0) return Object.is(f, -0) ? '-0' : '0'; for (let p = 1; p < 10; p++) { const s = +f.toPrecision(p); if (Math.fround(s) === f) return String(s); } return String(f); };
  // (drop: the header names of columns left out, a layout given with no positions in it: blank x, y, z, so the new x, y, z
  // take their place and the tables never hold two columns of one name)
  function addLayout(text, pos, drop) {
    const t = String(text), out = [];
    let i = 0, row = -1, keep = null, head = 0;
    while (i < t.length) {
      let j = t.indexOf('\n', i); if (j < 0) j = t.length;
      const cr = t.charCodeAt(j - 1) === 13, line = cr ? t.slice(i, j - 1) : t.slice(i, j);
      i = j + 1;
      if (!line.trim()) continue;   // (blank lines left out, as NETK.tsv skips them)
      if (row < 0) {
        const hd = line.replace(/^\uFEFF/, '').split('\t');
        if (drop && drop.length) keep = hd.map((h, k) => (drop.includes(h.trim()) ? -1 : k)).filter(k => k >= 0);
        const hh = keep ? keep.map(k => hd[k]) : hd;
        head = hh.length;
        out.push(hh.join('\t') + '\tx\ty\tz');
      } else {
        // (a row short of cells is filled to the header first, and one with more cut to it, so x, y, z land in their columns)
        let cells = line, have;
        if (keep) { const c = line.split('\t'); cells = keep.map(k => (c[k] === undefined ? '' : c[k])).join('\t'); have = head; }
        else { const c = line.split('\t'); have = c.length; if (have > head) { cells = c.slice(0, head).join('\t'); have = head; } }
        out.push(cells + '\t'.repeat(Math.max(0, head - have)) + '\t' + f32(pos[3 * row]) + '\t' + f32(pos[3 * row + 1]) + '\t' + f32(pos[3 * row + 2]));
      }
      row++;
    }
    return out.join('\n') + '\n';
  }
  // the first max rows of a table kept (its header and blank lines aside): -> { text, cut (rows left out) }
  function firstRows(text, max) {
    const t = String(text);
    let i = 0, rows = -1;
    while (i < t.length) {
      let j = t.indexOf('\n', i); if (j < 0) j = t.length;
      if (t.slice(i, j).trim()) { rows++; if (rows === max + 1) { let cut = 0; for (let k = i; k < t.length;) { let e = t.indexOf('\n', k); if (e < 0) e = t.length; if (t.slice(k, e).trim()) cut++; k = e + 1; } return { text: t.slice(0, i), cut }; } }
      i = j + 1;
    }
    return { text: t, cut: 0 };
  }

  // ---- a ZIP read a part at a time: read(offset, length) -> Promise of bytes (a File's slice in the page, a file
  // descriptor in Node). zipIndex -> [{ path, size, csize, method, at (its local header) }] from the central directory
  // (ZIP64 too); zipSource -> a dataset source over it, each entry read when asked (stored: as it is; deflated: hooks.inflate)
  async function zipIndex(read, size) {
    const tail = Math.min(size, 65557), T = u8(await read(size - tail, tail)), dv = new DataView(T.buffer, T.byteOffset, T.byteLength);
    let e = -1;
    for (let i = T.length - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('not a ZIP (no end of its directory)');
    let count = dv.getUint16(e + 10, true), cdl = dv.getUint32(e + 12, true), cdo = dv.getUint32(e + 16, true);
    if ((count === 0xffff || cdo === 0xffffffff || cdl === 0xffffffff) && e >= 20 && dv.getUint32(e - 20, true) === 0x07064b50) {
      const z = Number(dv.getBigUint64(e - 12, true)), Z = u8(await read(z, 56)), zv = new DataView(Z.buffer, Z.byteOffset, Z.byteLength);
      if (zv.getUint32(0, true) !== 0x06064b50) throw new Error('a ZIP whose large directory is damaged');
      count = Number(zv.getBigUint64(32, true)); cdl = Number(zv.getBigUint64(40, true)); cdo = Number(zv.getBigUint64(48, true));
    }
    if (cdo + cdl > size) throw new Error('a ZIP cut short (its directory lies past its end)');
    const C = u8(await read(cdo, cdl)), cv = new DataView(C.buffer, C.byteOffset, C.byteLength), out = [], dec = new TextDecoder();
    let p = 0;
    for (let k = 0; k < count; k++) {
      if (p + 46 > C.length || cv.getUint32(p, true) !== 0x02014b50) throw new Error('a ZIP whose directory is damaged');
      const flags = cv.getUint16(p + 8, true), method = cv.getUint16(p + 10, true), nl = cv.getUint16(p + 28, true), xl = cv.getUint16(p + 30, true), cl = cv.getUint16(p + 32, true);
      let csize = cv.getUint32(p + 20, true), usize = cv.getUint32(p + 24, true), at = cv.getUint32(p + 42, true);
      const name = dec.decode(C.subarray(p + 46, p + 46 + nl));
      // (ZIP64: the sizes and offset that do not fit 32 bits are in the extra field 0x0001, in that order)
      for (let x = p + 46 + nl, xe = x + xl; x + 4 <= xe;) {
        const id = cv.getUint16(x, true), len = cv.getUint16(x + 2, true);
        if (id === 1) { let q = x + 4; if (usize === 0xffffffff) { usize = Number(cv.getBigUint64(q, true)); q += 8; } if (csize === 0xffffffff) { csize = Number(cv.getBigUint64(q, true)); q += 8; } if (at === 0xffffffff) at = Number(cv.getBigUint64(q, true)); }
        x += 4 + len;
      }
      p += 46 + nl + xl + cl;
      if (name.endsWith('/')) continue;
      out.push({ path: name, size: usize, csize, method, at, enc: !!(flags & 1) });
    }
    return out;
  }
  function zipSource(name, read, size, o) {
    o = o || {};
    let idx = null;
    const S = { name, zip: true };
    // (an entry locked with a password (its flag's bit 0) refused in words: its bytes would read as a broken picture)
    const entry = p => { const e = idx.get(p); if (!e) throw new Error(`${p}: not in the ZIP`); if (e.enc) throw new Error(`${p}: locked with a password in the ZIP (unpack it, or ZIP it again without one)`); return e; };
    const start = async e => { const L = u8(await read(e.at, 30)), lv = new DataView(L.buffer, L.byteOffset, L.byteLength); if (lv.getUint32(0, true) !== 0x04034b50) throw new Error(`${e.path}: damaged in the ZIP`); return e.at + 30 + lv.getUint16(26, true) + lv.getUint16(28, true); };
    S.open = async () => { const list = await zipIndex(read, size); idx = new Map(list.map(e => [e.path, e])); S.list = list.map(e => e.path); return S; };
    S.size = p => entry(p).size;
    S.bytes = async p => {
      const e = entry(p), at = await start(e), raw = u8(await read(at, e.csize));
      if (e.method === 0) return raw;
      if (e.method !== 8) throw new Error(`${p}: packed in a way this reader does not know (method ${e.method})`);
      if (!H.inflate) throw new Error('no inflater for a ZIP');
      return u8(H.inflate(raw, e.size));
    };
    // (the page's: a stored entry handed over as the File's own slice, nothing read)
    S.blob = async p => { const e = entry(p); if (e.method === 0 && o.slice) return o.slice(await start(e), e.csize); const b = await S.bytes(p); return typeof Blob === 'function' ? new Blob([b]) : b; };
    S.text = async p => new TextDecoder().decode(await S.bytes(p));
    return S;
  }
  // ---- a ZIP written (the Upload pane's download when no relay takes uploads: the set's files as the scene would hold
  // them). Stored entries only (the pages and bundles are compressed already), ZIP64 where a size, an offset or the count
  // passes what 32 (16) bits hold. crc32(bytes, c) -> the running CRC (start with 0, feed the parts in turn); zipParts(
  // [{ path, size, crc }]) -> the ZIP's parts in order: Uint8Arrays (headers, the directory) and, for each entry, its index
  // in the list (where its bytes go: the page makes a Blob of them, so nothing is copied)
  let CRC_T = null;
  function crc32(b, c) {
    if (!CRC_T) { CRC_T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let x = n; for (let k = 0; k < 8; k++) x = x & 1 ? 0xedb88320 ^ (x >>> 1) : x >>> 1; CRC_T[n] = x >>> 0; } }
    b = u8(b);
    let x = (c ^ 0xffffffff) >>> 0;
    for (let i = 0; i < b.length; i++) x = CRC_T[(x ^ b[i]) & 255] ^ (x >>> 8);
    return (x ^ 0xffffffff) >>> 0;
  }
  function zipParts(list) {
    const enc = new TextEncoder(), out = [], cd = [], BIG = 0xffffffff, B64 = v => BigInt(Math.round(v));
    let off = 0;
    list.forEach((e, k) => {
      const name = enc.encode(e.path), size = e.size, big = size >= BIG, far = off >= BIG;
      // (the local header: ZIP64's extra field with both sizes where the file passes 4 GB)
      const L = new Uint8Array(30 + name.length + (big ? 20 : 0)), lv = new DataView(L.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, big ? 45 : 20, true); lv.setUint16(6, 0x800, true); lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true); lv.setUint16(12, 0x21, true);   // (no time: 1980-01-01, the same ZIP every time)
      lv.setUint32(14, e.crc >>> 0, true); lv.setUint32(18, big ? BIG : size, true); lv.setUint32(22, big ? BIG : size, true);
      lv.setUint16(26, name.length, true); lv.setUint16(28, big ? 20 : 0, true); L.set(name, 30);
      if (big) { lv.setUint16(30 + name.length, 1, true); lv.setUint16(32 + name.length, 16, true); lv.setBigUint64(34 + name.length, B64(size), true); lv.setBigUint64(42 + name.length, B64(size), true); }
      out.push(L, k);
      // (its directory entry: ZIP64's field holds, in order, the sizes and the offset that do not fit)
      const xl = (big ? 16 : 0) + (far ? 8 : 0), C = new Uint8Array(46 + name.length + (xl ? 4 + xl : 0)), cv = new DataView(C.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 45, true); cv.setUint16(6, big || far ? 45 : 20, true); cv.setUint16(8, 0x800, true); cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true); cv.setUint16(14, 0x21, true); cv.setUint32(16, e.crc >>> 0, true); cv.setUint32(20, big ? BIG : size, true); cv.setUint32(24, big ? BIG : size, true);
      cv.setUint16(28, name.length, true); cv.setUint16(30, xl ? 4 + xl : 0, true); cv.setUint32(42, far ? BIG : off, true); C.set(name, 46);
      if (xl) { let q = 46 + name.length; cv.setUint16(q, 1, true); cv.setUint16(q + 2, xl, true); q += 4; if (big) { cv.setBigUint64(q, B64(size), true); cv.setBigUint64(q + 8, B64(size), true); q += 16; } if (far) cv.setBigUint64(q, B64(off), true); }
      cd.push(C);
      off += L.length + size;
    });
    const cdo = off, cdl = cd.reduce((s, c) => s + c.length, 0), n = list.length, z64 = n >= 0xffff || cdo >= BIG || cdl >= BIG;
    out.push(...cd);
    if (z64) {
      // (ZIP64's end of the directory and its locator)
      const Z = new Uint8Array(76), zv = new DataView(Z.buffer);
      zv.setUint32(0, 0x06064b50, true); zv.setBigUint64(4, 44n, true); zv.setUint16(12, 45, true); zv.setUint16(14, 45, true);
      zv.setBigUint64(24, B64(n), true); zv.setBigUint64(32, B64(n), true); zv.setBigUint64(40, B64(cdl), true); zv.setBigUint64(48, B64(cdo), true);
      zv.setUint32(56, 0x07064b50, true); zv.setBigUint64(64, B64(cdo + cdl), true); zv.setUint32(72, 1, true);
      out.push(Z);
    }
    const E = new Uint8Array(22), ev = new DataView(E.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, z64 ? 0xffff : n, true); ev.setUint16(10, z64 ? 0xffff : n, true);
    ev.setUint32(12, z64 ? BIG : cdl, true); ev.setUint32(16, z64 ? BIG : cdo, true);
    out.push(E);
    return out;
  }
  // a dataset's folder in a list of paths: the shallowest nodes.tsv's (no __MACOSX/, no dot files) -> its folder ('' or
  // 'dir/'), or null
  const hidden = p => /(^|\/)(__MACOSX|\.)/.test(p);
  function rootOf(paths) {
    let best = null;
    for (const p of paths) { const c = clean(p); if (hidden(c) || !/(^|\/)nodes\.tsv$/.test(c)) continue; const d = c.slice(0, c.length - 9); if (best === null || d.split('/').length < best.split('/').length) best = d; }
    return best;
  }
  const clean = p => String(p).replace(/\\/g, '/').replace(/^(\.\/)+/, '').replace(/\/{2,}/g, '/');
  // an image cell -> the path of its file in the folder, or why not: { key } or { why }
  function picKey(v) {
    const s = clean(String(v).trim());
    if (!s) return null;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return { why: 'a web address, not a file in the folder' };
    if (s.startsWith('/') || s.split('/').includes('..')) return { why: 'outside the folder' };
    return { key: s };
  }

  // ---- the plan. src: a dataset source (list, size, text, bytes). -> { name, ok, why, n, m, skipped (links naming an id
  // the nodes lack), dup, over: { nodes, links } (rows past the limits, left out), layout ('given', 'seeded' or 'refused'),
  // layouts (names), pictures (nodes whose picture file is there), missing (named but not there) and missingList (the
  // first 20: { id, key, why }), page ({ w, h, px, per }), pages, bundles (about), mb (about, in all), est: { tables, pack,
  // pages, bundles } (MB), warn, files (how many it writes) }
  async function inspect(src, o) {
    o = o || {};
    if (src.open && !src.list) await src.open();
    const plan = { name: src.name || 'network', ok: false, why: '', warn: [], over: { nodes: 0, links: 0 }, missing: 0, missingList: [], pictures: 0, pages: 0, bundles: 0, mb: 0 };
    const root = rootOf(src.list);
    if (root === null) { plan.why = 'no nodes.tsv: a wwiznet folder holds nodes.tsv and edges.tsv'; return plan; }
    const rel = new Map(), lower = new Map();
    for (const p of src.list) { const c = clean(p); if (c.startsWith(root) && !hidden(c.slice(root.length))) { const r = c.slice(root.length); rel.set(r, p); if (!lower.has(r.toLowerCase())) lower.set(r.toLowerCase(), r); } }
    if (!rel.has('edges.tsv')) { plan.why = `no edges.tsv beside ${root}nodes.tsv`; return plan; }
    plan.root = root;
    if (o.name) plan.name = o.name; else if (root) plan.name = root.replace(/\/$/, '').split('/').pop();
    // (other nodes.tsv in what was given: only the shallowest one's folder is converted, the rest said)
    plan.more = src.list.filter(p => { const c = clean(p); return !hidden(c) && /(^|\/)nodes\.tsv$/.test(c); }).length - 1;
    const raw = {}, text = {};
    for (const f of TABLES) if (rel.has(f)) { raw[f] = u8(await src.bytes(rel.get(f))); text[f] = new TextDecoder().decode(raw[f]); }
    const L = NETK.LIMITS;
    // (rows past the limits left out before reading: the first 100,000 nodes, the first 1,000,000 links)
    const cn = firstRows(text['nodes.tsv'], L.nodes), ce = firstRows(text['edges.tsv'], L.links);
    plan.over = { nodes: cn.cut, links: ce.cut };
    if (cn.cut) { text['nodes.tsv'] = cn.text; raw['nodes.tsv'] = null; }
    if (ce.cut) { text['edges.tsv'] = ce.text; raw['edges.tsv'] = null; }
    await tick();   // (a moment for the page between the big steps: a table of a million links takes seconds to read)
    let T;
    try { T = NETK.tables({ nodes: text['nodes.tsv'], edges: text['edges.tsv'], config: text['config.json'] == null ? null : text['config.json'], description: text['data_description.txt'] == null ? null : text['data_description.txt'] }); }
    catch (e) { plan.why = String(e.message || e); return plan; }
    Object.assign(plan, { n: T.n, m: T.m, skipped: T.skipped, dup: T.dup });
    plan.warn = T.warn.filter(w => !/over the limit/.test(w));
    if (!T.n) { plan.why = 'nodes.tsv has no nodes'; return plan; }
    await tick();
    const ly = NETK.layouts(T);
    // (a layout given with no positions in it, its x, y, z blank or all one value: when every layout given is such, the set
    // has none, its columns are dropped and it is laid out here)
    // (blank throughout: none, whatever the count; all one value: none only where there are two nodes or more)
    const flat = l => { let lo = Infinity, hi = -Infinity; for (const c of l.c) if (c) for (let i = 0; i < T.n; i++) { const v = c.v[i]; if (v === v) { if (v < lo) lo = v; if (v > hi) hi = v; } } return hi === -Infinity || (T.n >= 2 && !(hi > lo)); };
    const flats = ly.list.filter(flat), said = l => (l.name === 'default' ? 'x, y, z' : `layout ${l.name}`);
    if (flats.length && flats.length === ly.list.length) {
      plan.drop = flats.flatMap(l => l.c.filter(Boolean).map(c => c.name));
      plan.warn.push(`its ${flats.map(said).join(', ')} hold no positions (blank, or all one value): laid out here instead`);
      ly.list = [];
    } else if (flats.length) plan.warn.push(`its ${flats.map(said).join(', ')} hold no positions (blank, or all one value): those nodes all sit at one point there`);
    plan.layouts = ly.list.map(l => l.name);
    plan.layout = ly.list.length ? 'given' : T.n > LAYOUT_MAX ? 'refused' : 'seeded';
    if (plan.layout === 'refused') { plan.why = `${gb(T.n)} nodes and no layout (x, y, z): a layout is needed above ${gb(LAYOUT_MAX)} nodes (wwiznet or another tool makes one)`; return plan; }
    // (the pictures: each node's image cell, its file in the folder, the exact path first, else the same in any case)
    const ic = T.nodes.cols.find(c => c.name === 'image'), idc = T.nodes.cols[0], keys = new Array(T.n).fill(null);
    if (ic) for (let i = 0; i < T.n; i++) {
      const k = picKey(ic.v[i]);
      if (!k) continue;
      const r = k.key && (rel.has(k.key) ? k.key : lower.get(k.key.toLowerCase()));
      const why = k.why || (!r ? 'not in the folder' : '');
      if (why) { plan.missing++; if (plan.missingList.length < 20) plan.missingList.push({ id: String(idc.v[i]), key: String(ic.v[i]).trim(), why }); continue; }
      keys[i] = rel.get(r); plan.pictures++;
    }
    const page = plan.pictures ? NETK.pageFor(plan.pictures) : null;
    if (page) { page.per = (page.w / page.px) * (page.h / page.px); plan.page = page; plan.pages = Math.ceil(plan.pictures / page.per); }
    // (about: a page 1.8 MB with real pictures; a picture at 512 px about 60 KB as JPEG, or its own file's size where that is
    // less, since a small or flat picture stays small; the pack from its parts)
    let pb = 0;
    for (const k of keys) if (k) { let sz = 60000; try { if (typeof src.size === 'function') sz = Math.min(sz, Math.max(2000, +src.size(k) || sz)); } catch (e) { /* as 60 KB */ } pb += sz; }
    plan.bundles = pb ? Math.ceil(pb / (256 * 1048576)) : 0;
    const tb = TABLES.reduce((s, f) => s + (text[f] ? text[f].length : 0), 0) + (plan.layout === 'seeded' ? T.n * 30 : 0);
    plan.est = { tables: tb / 1e6, pack: (T.n * (3 * 12 * Math.max(1, ly.list.length) / 3 + 40) + T.m * 24 + tb * 0.45) / 1e6, pages: plan.pages * 1.8, bundles: pb / 1e6 };
    plan.mb = Math.round((plan.est.tables + plan.est.pack + plan.est.pages + plan.est.bundles) * 10) / 10;
    // (the largest one file of the tables and the pack, about, in MB: a relay's --max-upload checked before converting)
    plan.est.most = Math.max(plan.est.pack, ...TABLES.map(f => ((raw[f] ? raw[f].length : text[f] ? text[f].length : 0) + (f === 'nodes.tsv' && plan.layout === 'seeded' ? T.n * 30 : 0)) / 1e6));
    plan.files = TABLES.filter(f => text[f] != null).length + plan.pages + plan.bundles + 1;
    plan.ok = true;
    // (what convert needs again, kept out of sight of a JSON copy of the plan)
    Object.defineProperty(plan, '_', { value: { src, rel, raw, text, T, keys }, enumerable: false });
    return plan;
  }

  // ---- the conversion, given its engines. io: { layout(n, ea, eb, { seed, progress }) -> Promise of positions,
  // picture(path, { px, big, type, q, bg }) -> Promise of { thumb (px x px RGBA), big (the picture's file at big px at most),
  // w, h } (throws why it cannot), encode(rgba, w, h, q) -> Promise of a page's KTX2, put(path, bytes or [bytes]) -> Promise
  // (the set's files, one at a time, in order: the tables, the pages and bundles as they are made, net.bin last), progress({
  // stage, done, total, share }), stop() (true: cancel), abort() (a fault or a cancel: what put has under way ends at once),
  // conc (pictures under way, 8), encoders (pages encoded at once, 1) }.
  // o: { plan (inspect's), seed (1), type ('image/jpeg' or 'image/webp'), q (0.85), bundleMax, packFirst (a set converted
  // again: its pack without pictures, after the tables, just before its first page or bundle) }. -> { plan, files (only
  // without io.put: [{ path, data }]), failed ([{ i, id, key, why }]: pictures that could not be read, counted, not fatal),
  // fp, made: { pages, bundles, bytes }, ms, times }
  async function convert(src, o, io) {
    o = o || {}; io = io || {};
    const t0 = now(), times = {}, files = [], failed = [];
    const halt = () => { if (perr) throw perr; if (io.stop && io.stop()) throw new Error('cancelled'); };
    // (a wait that a cancel or a failed upload ends at once, looked at every 200 ms: a page being encoded, a picture never
    // answered or an upload under way never holds a cancel up)
    const wait = p => { let tk = null; const end = new Promise((res, rej) => { tk = setInterval(() => { try { halt(); } catch (e) { rej(e); } }, 200); }); return Promise.race([p, end]).finally(() => clearInterval(tk)); };
    const W = { layout: 0, pictures: 0, pages: 0 };
    const say = (stage, done, total) => {
      if (!io.progress) return;
      const s = total ? done / total : 0, share = stage === 'layout' ? s * W.layout : stage === 'pictures' ? W.layout + s * W.pictures : stage === 'pages' ? W.layout + W.pictures + s * W.pages : stage === 'pack' ? 0.99 : stage === 'done' ? 1 : 0;
      io.progress({ stage, done, total, share });
    };
    const plan = o.plan || await inspect(src, o);
    if (!plan.ok) throw new Error(plan.why);
    const X = plan._, type = o.type || BIG_TYPE, q = o.q || BIG_Q;
    let T = X.T, made = 0;
    W.layout = plan.layout === 'seeded' ? 0.2 : 0; W.pictures = plan.pictures ? 0.55 : 0; W.pages = plan.pictures ? 0.25 : 0;
    const tot = W.layout + W.pictures + W.pages || 1; W.layout /= tot; W.pictures /= tot; W.pages /= tot;
    // (the files handed on one at a time, in order; a failed one stops the conversion; while more than QMAX bytes wait to be
    // handed on, the pictures wait too, so a slow upload never piles up bundles in memory)
    // (quit: the conversion ended by a fault or a cancel, nothing more handed on; aside: a file not counted as the set's, the
    // pack without pictures sent first)
    let chain = Promise.resolve(), perr = null, queued = 0, quit = false;
    const QMAX = 300 * 1048576;
    const put = (p, data, aside) => {
      const len = Array.isArray(data) ? data.reduce((s, d) => s + d.length, 0) : data.length;
      queued += len;
      chain = chain.then(async () => { if (perr || quit) return; if (io.stop && io.stop()) throw new Error('cancelled'); if (!aside) made += len; if (io.put) await io.put(p, data); else if (!aside) files.push({ path: p, data }); })
        .catch(e => { perr = perr || e; }).then(() => { queued -= len; });
      return chain;
    };
    // (a fault or a cancel: what is being handed on ends first (io.abort: an upload under way aborted), so nothing the
    // conversion made arrives after it has said it ended)
    // (early: the tables, and for a set converted again its pack without pictures, handed on only just before the first page
    // or bundle, or with the pack where there is none, so a cancel or a fault while the first page's pictures are read leaves
    // the set as it was, and a set that had pictures shows discs only once new pages or bundles go up)
    const early = [], lead = last => { for (const a of early.splice(0)) if (!(last && a[2])) put(a[0], a[1], a[2]); };
    try {
      const enc = new TextEncoder();
      // the layout, where the set has none: seeded, then written into nodes.tsv and the tables read again from it
      let nodesText = X.text['nodes.tsv'];
      if (plan.layout === 'seeded') {
        const t = now();
        say('layout', 0, 1);
        const pos = await io.layout(T.n, T.ea, T.eb, { seed: o.seed || 1, progress: s => say('layout', s, 1) });
        halt();
        if (!pos || pos.length !== 3 * T.n) throw new Error('the layout could not be made');
        nodesText = addLayout(nodesText, pos, plan.drop);
        T = NETK.tables({ nodes: nodesText, edges: X.text['edges.tsv'], config: X.text['config.json'] == null ? null : X.text['config.json'], description: X.text['data_description.txt'] == null ? null : X.text['data_description.txt'] });
        times.layout = now() - t;
      }
      // the tables as given (nodes.tsv with the layout added; a table cut to the limits as cut)
      early.push(['nodes.tsv', plan.layout === 'seeded' || !X.raw['nodes.tsv'] ? enc.encode(nodesText) : X.raw['nodes.tsv']]);
      early.push(['edges.tsv', X.raw['edges.tsv'] || enc.encode(X.text['edges.tsv'])]);
      for (const f of ['config.json', 'data_description.txt']) if (X.raw[f]) early.push([f, X.raw[f]]);
      // the pictures, page by page: each node's picture read once, its thumbnail put on the page, its 512-pixel picture into
      // the current bundle; a page encoded while the next one's pictures are read
      let pics = false, big = null, page = null, nPages = 0;
      const n = T.n;
      if (plan.pictures) {
        const t = now();
        page = plan.page;
        // (o.packFirst, a set converted again under its name: its pack without pictures before its first new page or bundle,
        // so a set read meanwhile, or one left by a cancel or a fault, is the new tables with discs, never new pages or
        // bundles read through the old pack; the same pack lays the pages out)
        const bin0 = NETK.pack(T, { pics: false }), P0 = NETK.load(bin0), cols = page.w / page.px, rows = page.h / page.px;
        if (o.packFirst) early.push(['net.bin', bin0, true]);
        const slots = NETK.slots(P0.layout(0), n, i => !!X.keys[i], { cols, rows }), lists = pageLists(slots, page.per);
        const B = bundler(n, { max: o.bundleMax }), conc = Math.max(1, io.conc || 8), encN = Math.max(1, io.encoders || 1), busy = [];
        let done = 0, pdone = 0, bad = null, te = 0;
        // (a job never rejects: its answer or its error, taken in turn)
        const job = i => Promise.resolve().then(() => io.picture(X.keys[i], { px: page.px, big: BIG_PX, type, q, bg: `rgb(${BG},${BG},${BG})` })).then(r => ({ r }), err => ({ err }));
        for (const L of lists) {
          halt();
          if (bad) throw bad;
          const rgba = blank(page.w, page.h), N = L.nodes.length, run = new Array(N);
          // (at most conc pictures under way, their answers taken in order, so the bundles are laid alike every time)
          for (let k = 0; k < Math.min(conc, N); k++) run[k] = job(L.nodes[k]);
          for (let k = 0; k < N; k++) {
            if (k + conc < N) run[k + conc] = job(L.nodes[k + conc]);
            let { r, err } = await wait(run[k]);
            run[k] = null;
            halt();
            const i = L.nodes[k];
            if (!err && !(r && r.thumb && r.thumb.length === page.px * page.px * 4 && r.big && r.big.length)) err = new Error('the picture came back empty');
            if (err) { failed.push({ i, id: T.nodes.cols[0].v[i], key: X.keys[i], why: String(err.message || err) }); slots[i] = NONE; }
            else {
              place(rgba, page.w, page.px, L.cells[k], r.thumb);
              const closed = B.add(i, r.big);
              if (closed) { lead(); put(`big/big-${pad(closed.b)}.bin`, closed.parts); if (queued > QMAX) await wait(chain); }
            }
            say('pictures', ++done, plan.pictures);
            // (most pictures unreadable, a ZIP locked or a folder of a kind this browser cannot read: stopped, not a set of discs;
            // judged once 200 are read, or all of a smaller set, as unreadable files often sit together on the pages)
            if (failed.length >= 20 && done >= Math.min(FAIL_SEEN, plan.pictures) && failed.length > 0.2 * done) throw new Error(`${gb(failed.length)} of the first ${gb(done)} pictures could not be read (the first, ${failed[0].key}: ${failed[0].why}): stopped rather than make a set of discs`);
          }
          // (the page to an encoder; at most encN at once)
          while (busy.length >= encN) await wait(busy.shift());
          if (bad) throw bad;
          const k = L.page, te0 = now();
          busy.push(Promise.resolve().then(() => io.encode(rgba, page.w, page.h, ENC)).then(bytes => {
            if (!bytes || !bytes.length) throw new Error('the encoder refused it');
            te += now() - te0; nPages++;
            lead(); put(`pages/page-${pad(k)}.bin`, bytes);
            say('pages', ++pdone, lists.length);
          }).catch(e => { bad = bad || new Error(`page ${k + 1} of ${lists.length} (${gb(page.w)} x ${gb(page.h)}, ${gb(L.nodes.length)} thumbnails of ${page.px} px) could not be made: ${String(e && e.message || e)}`); }));
        }
        await wait(Promise.all(busy));
        if (bad) throw bad;
        const last = B.end();
        if (last) { lead(); put(`big/big-${pad(last.b)}.bin`, last.parts); }
        times.pictures = now() - t; times.pages = te;
        if (B.count) { pics = slots; big = { px: BIG_PX, type, files: B.files.slice(), at: B.at }; }
        else pics = false;
        if (pics) { let any = false; for (let i = 0; i < n && !any; i++) any = slots[i] !== NONE; if (!any) pics = false; }
      }
      // the pack, last: what the headset reads first, so nothing switches to the set before its files are there
      say('pack', 0, 1);
      const t = now(), bin = NETK.pack(T, pics ? { page: { w: page.w, h: page.h, px: page.px }, pics, big } : { pics: false });
      times.pack = now() - t;
      lead(true);
      put('net.bin', bin);
      await chain;
      if (perr) throw perr;
      say('done', 1, 1);
      const P = NETK.load(bin);
      return { plan, files: io.put ? null : files, failed, fp: P.fp, made: { pages: nPages, bundles: big ? big.files.length : 0, bytes: made }, ms: now() - t0, times };
    } catch (e) { quit = true; if (io.abort) io.abort(e); await chain; throw e; }
  }

  // ======== in the page: workers for the pictures, the pages and the layout ========
  // a picture: decoded (createImageBitmap: the browser's own decoders, EXIF's turn honoured, colour profiles applied),
  // its thumbnail the middle square drawn at px x px, its large picture the whole drawn at d.big px at most on its longer
  // side (never larger than it was), both over the pages' grey (a see-through part), the large one made a JPEG or WebP. A
  // job: { id, blob or url, px, big, type, q, bg } -> { thumb (RGBA), big (the file's bytes), w, h } or { err }
  // (its size read from its header first, PNG, GIF, JPEG, WebP, BMP, AVIF or HEIF: a small file of a huge picture refused
  // before it is decoded, d.px2 pixels at most (PIC_PX, 50 megapixels: 200 MB decoded, so up to eight workers at once stay
  // near a GB and a half even then), since a 20,000 x 20,000 one would take 1.6 GB in each worker at once; a header not
  // found in the first 256 KB, as a JPEG's long EXIF, ICC or XMP may push it, looked for again in the first 4 MB)
  const PIC_SRC = `
const dims = b => {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), n = b.length, at = (i, s) => s.split('').every((c, k) => b[i + k] === c.charCodeAt(0));
  if (n >= 24 && b[0] === 0x89 && at(1, 'PNG')) return [v.getUint32(16), v.getUint32(20)];
  if (n >= 10 && at(0, 'GIF')) return [v.getUint16(6, true), v.getUint16(8, true)];
  if (n >= 26 && at(0, 'BM')) return [Math.abs(v.getInt32(18, true)), Math.abs(v.getInt32(22, true))];
  if (n >= 30 && at(0, 'RIFF') && at(8, 'WEBP')) {
    if (at(12, 'VP8X')) return [1 + (b[24] | b[25] << 8 | b[26] << 16), 1 + (b[27] | b[28] << 8 | b[29] << 16)];
    if (at(12, 'VP8L')) { const x = v.getUint32(21, true); return [1 + (x & 0x3fff), 1 + ((x >>> 14) & 0x3fff)]; }
    if (at(12, 'VP8 ')) return [v.getUint16(26, true) & 0x3fff, v.getUint16(28, true) & 0x3fff];
  }
  if (n >= 12 && at(4, 'ftyp')) {
    let best = null;
    for (let i = 8; i + 16 <= n; i++) if (b[i] === 0x69 && at(i, 'ispe')) { const w = v.getUint32(i + 8), h = v.getUint32(i + 12); if (!best || w * h > best[0] * best[1]) best = [w, h]; }
    return best;
  }
  if (n >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < n;) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m === 0xff || m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += m === 0xff ? 1 : 2; continue; }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [v.getUint16(i + 7), v.getUint16(i + 5)];
      i += 2 + v.getUint16(i + 2);
    }
  }
  return null;
};
onmessage = async e => {
  const d = e.data;
  let bm = null;
  try {
    let blob = d.blob;
    if (!blob) { const r = await fetch(d.url); if (!r.ok) throw new Error('could not be read (HTTP ' + r.status + ')'); blob = await r.blob(); }
    if (blob.size > d.most) throw new Error('over ' + Math.round(d.most / 1048576) + ' MB');
    let wh = dims(new Uint8Array(await blob.slice(0, 262144).arrayBuffer()));
    if (!wh && blob.size > 262144) wh = dims(new Uint8Array(await blob.slice(0, 4194304).arrayBuffer()));
    if (wh && wh[0] * wh[1] > d.px2) throw new Error(wh[0] + ' x ' + wh[1] + ' pixels: over ' + Math.round(d.px2 / 1e6) + ' megapixels');
    try { bm = await createImageBitmap(blob); } catch (err) { throw new Error('not a picture this browser reads'); }
    const w = bm.width, h = bm.height;
    if (!w || !h) throw new Error('a picture of no size');
    const s = Math.min(w, h), tc = new OffscreenCanvas(d.px, d.px), t = tc.getContext('2d');
    t.fillStyle = d.bg; t.fillRect(0, 0, d.px, d.px); t.imageSmoothingEnabled = true; t.imageSmoothingQuality = 'high';
    t.drawImage(bm, (w - s) / 2, (h - s) / 2, s, s, 0, 0, d.px, d.px);
    const thumb = t.getImageData(0, 0, d.px, d.px).data.buffer;
    const k = Math.min(1, d.big / Math.max(w, h)), bw = Math.max(1, Math.round(w * k)), bh = Math.max(1, Math.round(h * k));
    const bc = new OffscreenCanvas(bw, bh), b = bc.getContext('2d');
    b.fillStyle = d.bg; b.fillRect(0, 0, bw, bh); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high';
    b.drawImage(bm, 0, 0, w, h, 0, 0, bw, bh);
    bm.close(); bm = null;
    const out = await bc.convertToBlob({ type: d.type, quality: d.q });
    if (out.type !== d.type) throw new Error('this browser cannot write ' + d.type);
    const big = await out.arrayBuffer();
    postMessage({ id: d.id, ok: true, thumb, big, w, h }, [thumb, big]);
  } catch (err) { postMessage({ id: d.id, ok: false, err: String((err && err.message) || err) }); }
  finally { if (bm) bm.close(); }
};`;
  // a page: etc1s (above) in a worker that imports the served encoder (basis/basis_encoder.js), its WebAssembly compiled once
  // in the page and given to each worker. A job: { id, rgba, w, h, q } -> { bytes, ms } or { err }
  const ENC_SRC = () => `
const etc1s = ${etc1s.toString()};
let M = null, ready = null;
onmessage = async e => {
  const d = e.data;
  if (d.init) {
    ready = (async () => { importScripts(d.js); const m = await BASIS({ instantiateWasm: (imports, cb) => { WebAssembly.instantiate(d.mod, imports).then(cb); return {}; } }); m.initializeBasis(); M = m; })();
    ready.catch(err => postMessage({ fatal: String((err && err.message) || err) }));
    return;
  }
  try { await ready; } catch (err) { postMessage({ id: d.id, ok: false, err: 'the encoder could not start: ' + ((err && err.message) || err) }); return; }
  try {
    const t0 = performance.now(), b = etc1s(M, new Uint8Array(d.rgba), d.w, d.h, d.q);
    if (!b) throw new Error('the encoder refused the page (' + d.w + ' x ' + d.h + ')');
    postMessage({ id: d.id, ok: true, bytes: b.buffer, ms: performance.now() - t0 }, [b.buffer]);
  } catch (err) { postMessage({ id: d.id, ok: false, err: String((err && err.message) || err) }); }
};`;
  // the layout: the layout kit's own text in a worker. A job: { n, ea, eb, seed } -> { p } (its progress, now and then),
  // then { pos } or { err }
  const LAY_SRC = () => `
const layout = (${layoutKit.toString()})();
onmessage = e => {
  const d = e.data;
  let last = -1;
  try {
    const pos = layout(d.n, new Uint32Array(d.ea), new Uint32Array(d.eb), { seed: d.seed, progress: s => { if (s - last >= 0.01) { last = s; postMessage({ p: s }); } } });
    postMessage({ ok: true, pos: pos.buffer }, [pos.buffer]);
  } catch (err) { postMessage({ ok: false, err: String((err && err.message) || err) }); }
};`;
  const can = () => typeof Worker === 'function' && typeof WebAssembly === 'object' && typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function' && typeof Blob === 'function' && typeof URL !== 'undefined';
  const ALL = new Set();   // (every worker pool of this module's that is open, for stop())
  // n workers of one source: run(msg, transfer) -> the answer, queued while all are busy; close(why) stops them, and what
  // waits fails with why. init: a message each worker gets first. A worker that stops (its memory, a fault in it) fails only
  // the job it had (its error says 'a worker stopped', LOST) and is started again, up to RESPAWN times in a row with no job
  // answered between (a long run's few lost workers never add up); after that the pool fails as a whole
  const RESPAWN = 3, LOST = 'a worker stopped';
  function wpool(src, n, init) {
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    const P = { n, q: [], idle: [], all: [], wait: new Map(), id: 0, dead: '', again: 0 };
    const fail = why => { P.dead = P.dead || why; for (const [, w] of P.wait) w.rej(new Error(why)); P.wait.clear(); for (const j of P.q) j.rej(new Error(why)); P.q.length = 0; };
    const send = (Wk, j) => { Wk.job = j; P.wait.set(j.msg.id, j); Wk.w.postMessage(j.msg, j.tr || []); };
    const spawn = () => {
      const Wk = { w: new Worker(url), job: null };
      Wk.w.onmessage = e => {
        const d = e.data;
        if (d.fatal) { fail(d.fatal); return; }
        const j = P.wait.get(d.id);
        P.wait.delete(d.id); Wk.job = null;
        if (j) { P.again = 0; if (d.ok) j.res(d); else j.rej(new Error(d.err || 'failed')); }
        if (P.dead) return;
        const nx = P.q.shift();
        if (nx) send(Wk, nx); else P.idle.push(Wk);
      };
      Wk.w.onerror = e => {
        if (e && e.preventDefault) e.preventDefault();
        const why = LOST + ': ' + ((e && e.message) || 'an error in it');
        if (P.dead) return;
        if (P.again >= RESPAWN) { fail(why); return; }
        P.again++;
        Wk.w.terminate();
        const j = Wk.job;
        if (j) { P.wait.delete(j.msg.id); j.rej(new Error(why)); }
        P.all = P.all.filter(x => x !== Wk); P.idle = P.idle.filter(x => x !== Wk);
        const nw = spawn(), nx = P.q.shift();
        if (nx) send(nw, nx); else P.idle.push(nw);
      };
      if (init) Wk.w.postMessage(init);
      P.all.push(Wk);
      return Wk;
    };
    for (let i = 0; i < n; i++) P.idle.push(spawn());
    P.run = (msg, tr) => new Promise((res, rej) => {
      if (P.dead) { rej(new Error(P.dead)); return; }
      const j = { msg: Object.assign({}, msg, { id: ++P.id }), tr, res, rej }, Wk = P.idle.shift();
      if (Wk) send(Wk, j); else P.q.push(j);
    });
    P.close = why => { for (const Wk of P.all) Wk.w.terminate(); P.all = []; P.idle = []; URL.revokeObjectURL(url); ALL.delete(P); fail(why || 'stopped'); };
    ALL.add(P);
    return P;
  }
  let encMod = null;
  // how many encoders: the computer's cores less one, at least one, at most one for each 1.5 GB the browser says the
  // computer has (navigator.deviceMemory, which says 8 at most; each encoder holds about 700 MB of WebAssembly memory for a
  // 4,096 x 2,048 page), and never more than ENC_MOST: the pictures take most of the run and the pages are encoded behind
  // them, so more encoders only risk the tab's memory (beside the picture workers and the files waiting to go up)
  const ENC_MOST = 2;
  const encoders = () => {
    const nav = typeof navigator !== 'undefined' ? navigator : {}, c = nav.hardwareConcurrency || 2, mem = nav.deviceMemory || 4;
    return Math.max(1, Math.min(ENC_MOST, c - 1, Math.floor(mem / 1.5)));
  };
  const pickers = () => { const c = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 2; return Math.max(1, Math.min(8, c - 1)); };
  // the page's dataset source: a ZIP (a File or Blob) or a folder's files (a FileList or an array of Files, each with its
  // webkitRelativePath, or of { path, file })
  async function sourceOf(input) {
    if (input && typeof input.open === 'function' && input.bytes) return input.list ? input : input.open();
    const one = input && typeof input.slice === 'function' && typeof input.size === 'number' && !(input.length >= 0);
    if (one) {
      const f = input, read = async (off, len) => new Uint8Array(await f.slice(off, off + len).arrayBuffer());
      return zipSource(String(f.name || 'network').replace(/\.zip$/i, ''), read, f.size, { slice: (off, len) => f.slice(off, off + len) }).open();
    }
    const arr = Array.from(input || []), map = new Map();
    for (const x of arr) { const f = x.file || x, p = clean(x.path || f.webkitRelativePath || f.name); if (p) map.set(p, f); }
    const get = p => { const f = map.get(p); if (!f) throw new Error(`${p}: not among the files`); return f; };
    const S = { name: 'network', list: [...map.keys()] };
    S.size = p => get(p).size;
    S.bytes = async p => new Uint8Array(await get(p).arrayBuffer());
    S.blob = async p => get(p);
    S.text = async p => get(p).text();
    return S;
  }
  // the plan for the Upload pane's row (inspect, on the page's source): -> the plan, its source kept for convertDataset
  async function inspectDataset(input, o) {
    const src = await sourceOf(input), plan = await inspect(src, o);
    Object.defineProperty(plan, 'src', { value: src, enumerable: false });
    return plan;
  }
  // the page's conversion. input: what inspectDataset took, or its plan (plan.src). opts: { put(path, blob) -> Promise (each
  // file as it is made, nothing kept: the upload; without it every file is kept and returned, for the ZIP download), stop()
  // or signal (AbortSignal: cancel), abort() (called on any fault or cancel: ends what put has under way), seed, type ('image/jpeg', or 'image/webp'), q }. onProgress({ stage ('layout',
  // 'pictures', 'pages', 'pack', 'done'), done, total, share (0 to 1 of the whole) }). -> convert's answer, its files (without
  // put) as [{ path, data: Blob }]
  async function convertDataset(input, opts, onProgress) {
    opts = opts || {};
    if (!can()) throw new Error('this browser cannot convert (it needs workers, OffscreenCanvas and WebAssembly): Convert on a laptop, in Chrome or Edge');
    const plan = input && input.src && input.ok !== undefined ? input : await inspectDataset(input, opts);
    if (!plan.ok) throw new Error(plan.why);
    const src = plan.src, stop = () => !!((opts.stop && opts.stop()) || (opts.signal && opts.signal.aborted));
    const pools = [], kept = [];
    let lw = null, type = opts.type || BIG_TYPE, closed = false;
    // (a browser that cannot write WebP, Safari's canvas: JPEG instead, for every picture, so one set holds one kind)
    if (type !== 'image/jpeg') { try { const b = await new OffscreenCanvas(1, 1).convertToBlob({ type }); if (b.type !== type) type = 'image/jpeg'; } catch (e) { type = 'image/jpeg'; } }
    try {
      const pic = plan.pictures ? wpool(PIC_SRC, pickers()) : null;
      if (pic) pools.push(pic);
      let encP = null;
      const encN = Math.max(1, Math.min(encoders(), plan.pages || 1));
      const encodeOne = async (rgba, w, h, q) => {
        if (!encP) encP = (async () => {
          if (!base()) throw new Error('no basis/ folder (the encoder) known');
          if (!encMod) encMod = await fetch(base() + 'basis_encoder.wasm').then(r => { if (!r.ok) throw new Error('basis_encoder.wasm could not be fetched (HTTP ' + r.status + ')'); return r.arrayBuffer(); }).then(b => WebAssembly.compile(b));
          if (closed) throw new Error('stopped');   // (the conversion ended meanwhile: no pool started that nothing would close)
          const P = wpool(ENC_SRC(), encN, { init: true, js: base() + 'basis_encoder.js', mod: encMod });
          pools.push(P);
          return P;
        })();
        // (a copy goes to the worker, so a page whose worker stopped is sent once more, to the one started in its place)
        const enc = await encP, b = rgba.buffer.byteLength === rgba.length ? rgba.buffer : rgba.slice().buffer, c = b.slice(0);
        let r;
        try { r = await enc.run({ rgba: c, w, h, q }, [c]); } catch (e) {
          if (closed || enc.dead || !String(e && e.message).startsWith(LOST)) throw e;
          r = await enc.run({ rgba: b, w, h, q }, [b]);
        }
        return new Uint8Array(r.bytes);
      };
      const io = {
        conc: pickers() * 2, encoders: encN, stop, progress: onProgress, abort: opts.abort,
        layout: (n, ea, eb, o) => new Promise((res, rej) => {
          const url = URL.createObjectURL(new Blob([LAY_SRC()], { type: 'text/javascript' }));
          lw = new Worker(url);
          const end = () => { if (lw) lw.terminate(); lw = null; URL.revokeObjectURL(url); clearInterval(tk); };
          const tk = setInterval(() => { if (stop()) { end(); rej(new Error('cancelled')); } }, 200);
          lw.onmessage = e => { const d = e.data; if (d.p !== undefined) { if (o.progress) o.progress(d.p); return; } end(); if (d.ok) res(new Float32Array(d.pos)); else rej(new Error('the layout could not be made: ' + d.err)); };
          lw.onerror = e => { if (e && e.preventDefault) e.preventDefault(); end(); rej(new Error('the layout stopped: ' + ((e && e.message) || 'an error in its worker'))); };
          const a = Uint32Array.from(ea), b = Uint32Array.from(eb);
          lw.postMessage({ n, ea: a.buffer, eb: b.buffer, seed: o.seed }, [a.buffer, b.buffer]);
        }),
        // (a picture not answered in PIC_WAIT counted as failed: its worker may still be on it)
        picture: async (key, o) => {
          let tk = null;
          const late = new Promise((res, rej) => { tk = setTimeout(() => rej(new Error(`not read in ${PIC_WAIT / 1000} s`)), PIC_WAIT); });
          try {
            const r = await Promise.race([pic.run(Object.assign({ blob: await src.blob(key), most: PIC_MAX, px2: PIC_PX }, o)), late]);
            return { thumb: new Uint8Array(r.thumb), big: new Uint8Array(r.big), w: r.w, h: r.h };
          } finally { clearTimeout(tk); }
        },
        encode: encodeOne,
        // (each file a Blob at once, so its bytes are the browser's to keep, on disk if large, not this page's memory; kept for
        // the ZIP, its CRC-32 taken now, from the bytes in hand, so the ZIP needs no second pass over them)
        put: (p, d) => {
          const parts = Array.isArray(d) ? d : [d], b = new Blob(parts);
          if (opts.put) return opts.put(p, b);
          let crc = 0;
          for (const x of parts) crc = crc32(x, crc);
          kept.push({ path: p, data: b, crc });
          return null;
        },
      };
      const r = await convert(src, Object.assign({}, opts, { plan, type }), io);
      r.files = opts.put ? null : kept;
      return r;
    } finally {
      closed = true;
      for (const P of pools) P.close('stopped');
      if (lw) lw.terminate();
    }
  }
  // every worker stopped (the studio's dispose: a conversion under way then fails)
  function stop() { for (const P of [...ALL]) P.close('stopped'); }
  // (how many worker pools are open: none once a conversion has ended, its tests' check)
  const open = () => ALL.size;

  return { LAYOUT_MAX, BIG_PX, BIG_Q, BIG_TYPE, BG, ENC, ENC_MAX, ENC_MOST, PIC_MAX, PIC_PX, NONE, TABLES, etc1s, blank, place, pageLists, bundler, layout, layoutKit, addLayout, firstRows,
    zipIndex, zipSource, crc32, zipParts, rootOf, clean, picKey, inspect, convert, can, wpool, sourceOf, inspectDataset, convertDataset, stop, open, encoders, pickers, SRC: { pic: PIC_SRC, enc: ENC_SRC, lay: LAY_SRC } };
}
