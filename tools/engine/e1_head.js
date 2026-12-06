// Shared parts of the built stories' engine file e1_head.js: see tools/engine/parts.mjs. Edit a part here, then
// rebuild every story that uses it (node tools/engine/all.mjs); node tools/engine/parts.mjs lists who uses what.
//#part D2R
const D2R = Math.PI / 180;
//#part $
const $ = s => document.querySelector(s);
//#part fmt
const fmt = n => Math.round(n).toLocaleString('en-US');
//#part esc
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
//#part css
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

//#part K
// =================================================================== KIT ==
//@@KIT@@
const K = makeKit(THREE);
//#part d_smooth_clamp
const { smooth, clamp } = K;

//#part NETK
// ============================================================== NETWORKS ==
// Networks (tools/nets/SPEC.md; the owner, 6 December 2026: the studio's Data network first, stories later): wwiznet's
// tables read and written, one binary pack that loads without parsing, the graph maths, the storage limits and the pick
// grid. Plain JavaScript with no three.js and no page, so the Node tools (tools/nets/) run this very text. NETD
// (e2_scene.js) draws a pack; DRAW (e2_scene.js) is what may be drawn. Nothing here runs until called.
const NETK = (() => {
  // what may be stored, the owner's starting limits (6 December 2026; guesses until the bench measures them): a scene's data
  // networks, nodes and links each, and wwiznet's named layouts. Advice only: no call refuses a count; tables() and pack()
  // take o.limits to override any of them and say in their warn list what is over. (Links drawn are DRAW's.)
  const LIMITS = { nets: 4, nodes: 100000, links: 1000000, layouts: 8 };
  const NONE = 0xffffffff;
  const lim = o => Object.assign({}, LIMITS, (o && o.limits) || {});

  // ---- wwiznet's tables (its data-folder guide, v0.14.0: nodes.tsv with id first, edges.tsv with source and target, a
  // column's suffix its kind). Each column is kept whole: 'f' (Float32Array, NaN for an empty cell) for the layouts'
  // coordinates (a cell that is no number read as empty, and counted) and for the _n, _norm and weight columns whose every
  // cell is a number; else 's' (the cells' text exactly).
  const NUM = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/;
  // a layout's coordinate: x, y, z (the default layout) or x_<name> ... with no kind suffix (x_count_n is an attribute)
  const coord = c => { const m = /^([xyz])(?:_(.+))?$/.exec(c); return m && !(m[2] && /_(n|norm|c|a|kv)$/.test(m[2])) ? { ax: 'xyz'.indexOf(m[1]), name: m[2] || 'default' } : null; };
  const numeric = (c, edges) => /_(n|norm)$/.test(c) || (edges && c === 'weight');
  // the shortest decimal that reads back as the same 32-bit float ('' for none): what the writer writes, so a table it
  // wrote reads back and writes again to the same bytes
  function f32(v) {
    if (v !== v) return '';
    const f = Math.fround(v);
    for (let p = 1; p < 10; p++) { const s = +f.toPrecision(p); if (Math.fround(s) === f) return String(s); }
    return String(f);
  }
  // one TSV text -> { head, n, cols: [{ name, k, v }], extra, bad } (blank lines and a BOM skipped, CR LF read as LF; a
  // row short of cells reads them empty; extra counts the rows with cells past the header, bad the coordinates that are
  // no number)
  function tsv(text, edges) {
    const t = String(text || '').replace(/^﻿/, '');
    let i = 0, head = null;
    const rows = [];
    while (i <= t.length) {
      let j = t.indexOf('\n', i); if (j < 0) j = t.length;
      const line = t.charCodeAt(j - 1) === 13 ? t.slice(i, j - 1) : t.slice(i, j);
      i = j + 1;
      if (!line.trim()) continue;
      if (!head) head = line.split('\t').map(c => c.trim()); else rows.push(line);
    }
    head = head || [];
    const n = rows.length, raw = head.map(() => new Array(n));
    let extra = 0, bad = 0;
    for (let r = 0; r < n; r++) {
      const f = rows[r].split('\t');
      if (f.length > head.length) extra++;
      for (let c = 0; c < head.length; c++) raw[c][r] = c < f.length ? f[c] : '';
    }
    const cols = head.map((name, c) => {
      const v = raw[c], xyz = !edges && coord(name);
      if (xyz || (numeric(name, edges) && v.every(s => !s.trim() || NUM.test(s.trim())))) {
        const a = new Float32Array(n);
        for (let r = 0; r < n; r++) { const s = v[r].trim(); a[r] = s && NUM.test(s) ? +s : NaN; if (s && a[r] !== a[r]) bad++; }
        return { name, k: 'f', v: a };
      }
      return { name, k: 's', v };
    });
    return { head, n, cols, extra, bad };
  }
  const col = (tb, name) => tb.cols.find(c => c.name === name) || null;
  // a wwiznet folder's files -> its tables: files = { nodes, edges (texts), config (text or object), description (text) }.
  // -> { nodes, edges (each { head, n, cols }), ea, eb (each edge's two node indices), config (version 1 only, else null),
  //      description, skipped (links naming an id the nodes lack: left out), dup (rows repeating an id: left out), warn }
  function tables(files, o) {
    const L = lim(o), warn = [], nodes = tsv(files.nodes, false), edges = tsv(files.edges, true);
    const idc = nodes.cols[0];
    if (!idc || (idc.name !== 'id' && idc.name !== '_id')) throw new Error('nodes.tsv: its first column is not id');
    const at = new Map(), keep = [];
    for (let r = 0; r < nodes.n; r++) { const id = String(idc.v[r]).trim(); if (!at.has(id)) { at.set(id, keep.length); keep.push(r); } }
    const dup = nodes.n - keep.length;
    if (dup) { cut(nodes, keep); warn.push(`${dup} node rows repeat an id: the first kept`); }
    const sc = col(edges, 'source'), tc = col(edges, 'target');
    if (!sc || !tc) throw new Error('edges.tsv: no source and target columns');
    const ea = [], eb = [], ek = [];
    for (let r = 0; r < edges.n; r++) {
      const a = at.get(String(sc.v[r]).trim()), b = at.get(String(tc.v[r]).trim());
      if (a === undefined || b === undefined) continue;
      ea.push(a); eb.push(b); ek.push(r);
    }
    const skipped = edges.n - ek.length;
    if (skipped) { cut(edges, ek); warn.push(`${skipped} links name an id the nodes lack: left out`); }
    let config = files.config == null ? null : files.config;
    if (typeof config === 'string') { try { config = JSON.parse(config); } catch (e) { config = null; warn.push('config.json is no JSON: not read'); } }
    if (config && config.version !== 1) { warn.push(`config.json is version ${config.version}: only version 1 is read`); config = null; }
    if (nodes.n > L.nodes) warn.push(`${nodes.n} nodes: over the limit of ${L.nodes}`);
    if (edges.n > L.links) warn.push(`${edges.n} links: over the limit of ${L.links}`);
    if (nodes.extra || edges.extra) warn.push(`${nodes.extra + edges.extra} rows have cells past their header: not read`);
    if (nodes.bad) warn.push(`${nodes.bad} coordinates are no number: read as empty`);
    return { nodes, edges, n: nodes.n, m: edges.n, ea: Uint32Array.from(ea), eb: Uint32Array.from(eb), config,
      description: files.description == null ? null : String(files.description), skipped, dup, warn };
  }
  // a table's rows cut to those listed (in that order)
  function cut(tb, rows) {
    for (const c of tb.cols) c.v = c.k === 'f' ? Float32Array.from(rows, r => c.v[r]) : rows.map(r => c.v[r]);
    tb.n = rows.length;
  }
  // the tables written: { nodes, edges, config, description } (texts; config and description null where the tables have
  // none). Columns in their header's order, numbers as f32() writes them, text cells as read; LF line ends
  function write(T) {
    const one = tb => {
      const out = [tb.head.join('\t')], C = tb.cols.map(c => (c.k === 'f' ? Array.from(c.v, f32) : c.v));
      for (let r = 0; r < tb.n; r++) { let s = ''; for (let c = 0; c < C.length; c++) s += (c ? '\t' : '') + C[c][r]; out.push(s); }
      return out.join('\n') + '\n';
    };
    return { nodes: one(T.nodes), edges: one(T.edges), config: T.config ? JSON.stringify(T.config, null, 2) + '\n' : null, description: T.description };
  }
  // the layouts the node table holds: [{ name, c: [x, y, z columns (z may be null: flat)] }], the default first, then the
  // named ones in the order their x columns come, at most limits.layouts named ones (the rest left out, and said)
  function layouts(T, o) {
    const L = lim(o), by = new Map();
    for (const c of T.nodes.cols) {
      const k = coord(c.name);
      if (!k || c.k !== 'f') continue;
      if (!by.has(k.name)) by.set(k.name, [null, null, null]);
      by.get(k.name)[k.ax] = c;
    }
    const out = [];
    if (by.has('default') && by.get('default')[0] && by.get('default')[1]) out.push({ name: 'default', c: by.get('default') });
    let named = 0, left = 0;
    for (const [name, c] of by) if (name !== 'default' && c[0] && c[1]) { if (named < L.layouts) { out.push({ name, c }); named++; } else left++; }
    return { list: out, left };
  }

  // ---- the graph: adjacency as CSR (ro: each node's first entry, n + 1 of them; rn: the neighbour, re: the link), each
  // node's row in link order; in a pack links come strongest first, so every row does too (sorted: true)
  function csr(n, e, m) {
    const ro = new Uint32Array(n + 1);
    for (let k = 0; k < m; k++) { const a = e[2 * k], b = e[2 * k + 1]; ro[a + 1]++; if (b !== a) ro[b + 1]++; }
    for (let i = 0; i < n; i++) ro[i + 1] += ro[i];
    const rn = new Uint32Array(ro[n]), re = new Uint32Array(ro[n]), fill = ro.slice(0, n);
    for (let k = 0; k < m; k++) {
      const a = e[2 * k], b = e[2 * k + 1];
      rn[fill[a]] = b; re[fill[a]++] = k;
      if (b !== a) { rn[fill[b]] = a; re[fill[b]++] = k; }
    }
    return { n, m, ro, rn, re };
  }
  const degree = (G, i) => G.ro[i + 1] - G.ro[i];
  // hops from s to every node (-1: not reached), at most o.max hops; o.par: an Int32Array(n) filled with each node's parent
  function bfs(G, s, o) {
    const n = G.n, d = new Int32Array(n).fill(-1), q = new Uint32Array(n), max = o && o.max >= 0 ? o.max : Infinity, par = o && o.par;
    if (par) par.fill(-1);
    let h = 0, t = 0;
    d[s] = 0; q[t++] = s;
    while (h < t) {
      const u = q[h++];
      if (d[u] >= max) continue;
      for (let k = G.ro[u], e = G.ro[u + 1]; k < e; k++) { const v = G.rn[k]; if (d[v] < 0) { d[v] = d[u] + 1; if (par) par[v] = u; q[t++] = v; } }
    }
    return d;
  }
  // a shortest path (fewest links) from a to b: its nodes, a first; [] when none
  function path(G, a, b) {
    const par = new Int32Array(G.n), d = bfs(G, a, { par });
    if (d[b] < 0) return [];
    const out = [];
    for (let v = b; v !== -1; v = par[v]) out.push(v);
    return out.reverse();
  }
  // connected components: { of (each node's component, numbered as first met), sizes, count }
  function components(G) {
    const n = G.n, of = new Uint32Array(n).fill(NONE), q = new Uint32Array(n), sizes = [];
    for (let s = 0; s < n; s++) {
      if (of[s] !== NONE) continue;
      const c = sizes.length; let h = 0, t = 0;
      of[s] = c; q[t++] = s;
      while (h < t) { const u = q[h++]; for (let k = G.ro[u], e = G.ro[u + 1]; k < e; k++) { const v = G.rn[k]; if (of[v] === NONE) { of[v] = c; q[t++] = v; } } }
      sizes.push(t);
    }
    return { of, sizes, count: sizes.length };
  }
  // the links strongest first (weights w, higher stronger; NaN last; ties by index): all of them, a permutation
  function order(w, m) {
    const key = i => (w[i] === w[i] ? w[i] : -Infinity);
    return Uint32Array.from({ length: m }, (_, i) => i).sort((a, b) => key(b) - key(a) || a - b);
  }
  // links kept within a budget, for any story: the k strongest of the links listed (idx, or all m), strongest first, ties
  // by index; found without sorting them all (a threshold picked in linear time, then only the k sorted)
  function keep(w, k, idx, m) {
    const list = idx || Uint32Array.from({ length: m === undefined ? w.length : m }, (_, i) => i), n = list.length;
    const key = i => (w[i] === w[i] ? w[i] : -Infinity), cmp = (a, b) => key(b) - key(a) || a - b;
    if (k >= n) return Uint32Array.from(list).sort(cmp);
    if (k <= 0) return new Uint32Array(0);
    const a = Uint32Array.from(list);
    let lo = 0, hi = n - 1;
    while (lo < hi) {   // (quickselect: a[0..k) the k first by cmp, in no order)
      const p = a[(lo + hi) >> 1];
      let i = lo, j = hi;
      while (i <= j) { while (cmp(a[i], p) < 0) i++; while (cmp(a[j], p) > 0) j--; if (i <= j) { const t = a[i]; a[i++] = a[j]; a[j--] = t; } }
      if (k - 1 <= j) hi = j; else if (k - 1 >= i) lo = i; else break;
    }
    return a.slice(0, k).sort(cmp);
  }
  // the k strongest links of node i (link indices, strongest first; a row holds each of its links once)
  function strongest(G, i, k, w) {
    const row = G.re.subarray(G.ro[i], G.ro[i + 1]);
    return G.sorted ? row.slice(0, Math.max(0, k)) : keep(w, k, row);
  }
  // the k strongest links of the whole graph (in a pack: the first k)
  const top = (G, k, w) => (G.sorted ? Uint32Array.from({ length: Math.min(k, G.m) }, (_, i) => i) : keep(w, k, null, G.m));
  // the selection's links: every link of the nodes listed, each once, the strongest k (of a pack: first k by index)
  function selLinks(G, nodes, k, w) {
    const seen = new Set();
    for (const i of nodes) for (let x = G.ro[i], e = G.ro[i + 1]; x < e; x++) seen.add(G.re[x]);
    const list = Uint32Array.from(seen);
    return G.sorted ? list.sort().slice(0, k) : keep(w, k, list);
  }

  // ---- thumbnails grouped by where their nodes sit (the picture pages, tools/nets/SPEC.md): the nodes with a picture in
  // the order of a 3D Morton curve through the layout's box, cut into pages of cols x rows cells, and in a page each next
  // node in the next cell of a 2D Morton curve, so the cells near each other hold nodes near each other.
  // pos: one layout (Float32Array, 3 a node); has(i): whether node i has a picture; o: { cols, rows } (128 x 64: 32 px
  // cells in 4,096 x 2,048). -> Uint32Array: each node's slot, page * cols * rows + row * cols + col (NONE: no picture)
  function slots(pos, n, has, o) {
    const cols = (o && o.cols) || 128, rows = (o && o.rows) || 64, per = cols * rows, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    const list = [];
    for (let i = 0; i < n; i++) if (has(i)) { list.push(i); for (let a = 0; a < 3; a++) { const v = pos[3 * i + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } }
    const spread = x => { x &= 1023; x = (x | (x << 16)) & 0x030000ff; x = (x | (x << 8)) & 0x0300f00f; x = (x | (x << 4)) & 0x030c30c3; return (x | (x << 2)) & 0x09249249; };
    const q = (v, a) => (hi[a] > lo[a] ? Math.min(1023, Math.floor((v - lo[a]) / (hi[a] - lo[a]) * 1024)) : 0);
    const key = new Float64Array(list.length);
    list.forEach((i, j) => { key[j] = (spread(q(pos[3 * i], 0)) | (spread(q(pos[3 * i + 1], 1)) << 1) | (spread(q(pos[3 * i + 2], 2)) << 2)) * 2097152 + j; });
    key.sort();
    // (a 2D Morton curve over a cols x rows page, both powers of two: bit by bit, x first, while each side has room)
    const xb = Math.log2(cols), yb = Math.log2(rows), cell = new Uint32Array(per);
    for (let r = 0; r < per; r++) {
      let x = 0, y = 0, bx = 0, by = 0, b = 0;
      while (bx < xb || by < yb) { if (bx < xb && (by >= yb || bx <= by)) x |= ((r >> b++) & 1) << bx++; if (by < yb && (bx >= xb || by < bx)) y |= ((r >> b++) & 1) << by++; }
      cell[r] = y * cols + x;
    }
    const out = new Uint32Array(n).fill(NONE);
    for (let j = 0; j < key.length; j++) { const i = list[key[j] % 2097152]; out[i] = Math.floor(j / per) * per + cell[j % per]; }
    return out;
  }

  // ---- the pack (tools/nets/SPEC.md, "The pack, byte by byte"): 'NETP', its format's version, a 64-bit fingerprint of all
  // that follows it, the header's length, the header (JSON: counts, layouts and their boxes, fields and columns, each
  // array's place), then the arrays, each 8-byte aligned. Every index is 32-bit, so past 100,000 nodes needs no new format.
  const MAGIC = 0x5054454e, VERSION = 1;
  const TYPES = { f32: Float32Array, u32: Uint32Array, u8: Uint8Array };
  const hex = x => (x >>> 0).toString(16).padStart(8, '0');
  // the fingerprint: two 32-bit hashes of the bytes taken four at a time (length a multiple of 4), as 16 hex digits
  function hash(u) {
    const w = new Uint32Array(u.buffer, u.byteOffset, u.length >> 2);
    let a = 0x811c9dc5 ^ u.length, b = 0x9e3779b9;
    for (let i = 0; i < w.length; i++) { const x = w[i]; a = Math.imul(a ^ x, 0x01000193); b = Math.imul(b ^ x ^ (b >>> 15), 0x5bd1e995); }
    a = Math.imul(a ^ (a >>> 16), 0x85ebca6b); a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35); a ^= a >>> 16;
    b = Math.imul(b ^ (b >>> 16), 0x85ebca6b); b = Math.imul(b ^ (b >>> 13), 0xc2b2ae35); b ^= b >>> 16;
    return hex(a) + hex(b);
  }
  const rgb = s => { const m = /^#?([0-9a-f]{6})$/i.exec(String(s).trim()); return m ? parseInt(m[1], 16) : -1; };
  // tables -> the pack's bytes (Uint8Array; the same tables give the same bytes). o: { weight (the links' strength column:
  // 'weight' by default, ones where it is missing), size (the node column for sizes: config's nodeSizeAttribute where it
  // names a number column, else the degree), pics (each node's slot, as slots() gives; by default slots() over the first
  // layout for the nodes with an image), page ({ w, h, px }: 4,096 x 2,048, 32 px cells), seed, limits }
  function pack(T, o) {
    o = o || {};
    const L = lim(o), n = T.n, warn = T.warn.slice(), nb = T.nodes;
    const ly = layouts(T, o);
    if (ly.left) warn.push(`${ly.left} named layouts past the limit of ${L.layouts}: left out`);
    const A = {};
    // positions, every layout one after another (a layout's empty cells: 0, and said)
    const lays = ly.list.length ? ly.list : [{ name: 'default', c: [null, null, null] }];
    if (!ly.list.length) warn.push('no layout (x, y, z): a seeded scatter');
    const pos = A.pos = new Float32Array(lays.length * n * 3), boxes = [];
    let r = (o.seed >>> 0) || 1;
    const rnd = () => { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; return (r >>> 0) / 4294967296; };
    lays.forEach((l, li) => {
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      let empty = 0;
      for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) {
        let v = l.c[a] ? l.c[a].v[i] : ly.list.length ? 0 : rnd() * 2 - 1;
        if (v !== v) { v = 0; empty++; }
        pos[(li * n + i) * 3 + a] = v; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v;
      }
      if (empty) warn.push(`layout ${l.name}: ${empty} empty coordinates read as 0`);
      boxes.push({ name: l.name, lo: n ? lo : [0, 0, 0], hi: n ? hi : [0, 0, 0] });
    });
    // colours (#rrggbb; the fourth byte 255 where given, 0 where not: the drawing's own colour)
    const cc = col(nb, 'color'), cl = A.col = new Uint8Array(4 * n);
    if (cc) for (let i = 0; i < n; i++) { const c = rgb(cc.v[i]); if (c >= 0) { cl[4 * i] = c >> 16; cl[4 * i + 1] = (c >> 8) & 255; cl[4 * i + 2] = c & 255; cl[4 * i + 3] = 255; } }
    // links, strongest first
    const wc = col(T.edges, o.weight || 'weight'), wk = wc && wc.k === 'f' ? wc.v : null, m = T.m;
    const ord = wk ? order(wk, m) : Uint32Array.from({ length: m }, (_, i) => i);
    const e = A.e = new Uint32Array(2 * m), w = A.w = new Float32Array(m);
    let wlo = Infinity, whi = -Infinity;
    for (let k = 0; k < m; k++) { const s = ord[k]; e[2 * k] = T.ea[s]; e[2 * k + 1] = T.eb[s]; const v = wk ? wk[s] : 1; w[k] = v; if (v < wlo) wlo = v; if (v > whi) whi = v; }
    const G = csr(n, e, m);
    A.ro = G.ro; A.rn = G.rn; A.re = G.re;
    // sizes 0..1: a number column, linear from its least to its most, or the degree on a log scale
    const pre = T.config && T.config.presets && T.config.lastUsedPreset && T.config.presets[T.config.lastUsedPreset];
    const want = o.size || (pre && pre.nodeSizeAttribute), sz = want && col(nb, want), sc = sz && sz.k === 'f' ? sz : null;
    const size = A.size = new Float32Array(n), val = i => (sc ? sc.v[i] : Math.log1p(degree(G, i)));
    let slo = Infinity, shi = -Infinity;
    for (let i = 0; i < n; i++) { const v = val(i); if (v === v) { if (v < slo) slo = v; if (v > shi) shi = v; } }
    for (let i = 0; i < n; i++) { const v = val(i); size[i] = v !== v ? 0 : shi > slo ? (v - slo) / (shi - slo) : 0.5; }
    // pictures: each node's slot on the picture pages
    const page = Object.assign({ w: 4096, h: 2048, px: 32 }, o.page || {}), cols = page.w / page.px, rows = page.h / page.px;
    const ic = col(nb, 'image');
    let pics = null;
    if (o.pics || (ic && ic.v.some(s => String(s).trim()))) {
      A.pic = o.pics ? Uint32Array.from(o.pics) : slots(pos, n, i => !!String(ic.v[i]).trim(), { cols, rows });
      let most = -1; for (let i = 0; i < n; i++) if (A.pic[i] !== NONE && A.pic[i] > most) most = A.pic[i];
      pics = { w: page.w, h: page.h, px: page.px, per: cols * rows, pages: most < 0 ? 0 : Math.floor(most / (cols * rows)) + 1 };
    }
    // the strings, one block: ids, names, image keys, urls, then every other text column, each field n strings
    const special = new Set(['id', '_id', 'name', 'image', 'url', 'color']);
    const fields = ['id', 'name', 'image', 'url'], src = [nb.cols[0], col(nb, 'name'), ic, col(nb, 'url')], cols2 = [];
    for (const c of nb.cols.slice(1)) {
      if (special.has(c.name) || (coord(c.name) && c.k === 'f')) continue;
      if (c.k === 'f') { const key = 'c' + cols2.length; A[key] = Float32Array.from(c.v); cols2.push({ name: c.name, a: key }); }
      else { cols2.push({ name: c.name, f: fields.length }); fields.push(c.name); src.push(c); }
    }
    const enc = new TextEncoder(), so = A.so = new Uint32Array(fields.length * n + 1);
    let txt = new Uint8Array(1 << 16), tl = 0;
    src.forEach((c, f) => {
      for (let i = 0; i < n; i++) {
        const s = c ? String(c.v[i]) : '';
        if (tl + s.length * 3 > txt.length) { const g = new Uint8Array(Math.max(txt.length * 2, tl + s.length * 3)); g.set(txt.subarray(0, tl)); txt = g; }
        tl += enc.encodeInto(s, txt.subarray(tl)).written;
        so[f * n + i + 1] = tl;
      }
    });
    A.txt = txt.slice(0, tl);
    // the header and the bytes
    const kind = a => (a instanceof Float32Array ? 'f32' : a instanceof Uint32Array ? 'u32' : 'u8');
    const at = {}; let off = 0;
    for (const [k, a] of Object.entries(A)) { at[k] = [off, a.length, kind(a)]; off = (off + a.byteLength + 7) & ~7; }
    const head = { v: VERSION, n, m, layouts: boxes, fields, cols: cols2, weight: wk ? wc.name : null, w: m ? [wlo, whi] : [1, 1],
      size: sc ? sc.name : 'degree', pics, skipped: T.skipped, dup: T.dup, warn, a: at };
    let js = enc.encode(JSON.stringify(head));
    const J = (js.length + 4 + 7) & ~7;   // (the header padded with spaces so the arrays start 8-byte aligned)
    const pad = new Uint8Array(J - 4).fill(32); pad.set(js); js = pad;
    const out = new Uint8Array(20 + js.length + off), dv = new DataView(out.buffer);
    dv.setUint32(0, MAGIC, true); dv.setUint32(4, VERSION, true); dv.setUint32(16, js.length, true);
    out.set(js, 20);
    const D = 20 + js.length;
    for (const [k, a] of Object.entries(A)) out.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), D + at[k][0]);
    const fp = hash(out.subarray(16));
    dv.setUint32(8, parseInt(fp.slice(0, 8), 16), true); dv.setUint32(12, parseInt(fp.slice(8), 16), true);
    return out;
  }
  // a pack's bytes -> the network: views on them, nothing parsed but the header, nothing copied unless the bytes sit
  // unaligned. { head, fp, n, m, pos (all layouts), col, size, pic, e, w, ro, rn, re, so, txt, sorted, layout(l) (one
  // layout's positions), str(field, i), id(i), name(i), image(i), url(i), num(column, i), find(id) (the index or -1) }.
  // o.verify: check the fingerprint (reads every byte once)
  function load(buf, o) {
    let u = buf instanceof Uint8Array ? buf : ArrayBuffer.isView(buf) ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) : new Uint8Array(buf);
    if (u.byteOffset % 8) u = u.slice();
    const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    if (u.length < 24 || dv.getUint32(0, true) !== MAGIC) throw new Error('not a network pack');
    if (dv.getUint32(4, true) > VERSION) throw new Error('a newer network pack: update the app');
    const J = dv.getUint32(16, true), fp = hex(dv.getUint32(8, true)) + hex(dv.getUint32(12, true));
    if (20 + J > u.length) throw new Error('a network pack cut short');
    if (o && o.verify && hash(u.subarray(16)) !== fp) throw new Error('a network pack whose fingerprint does not match its bytes');
    const head = JSON.parse(new TextDecoder().decode(u.subarray(20, 20 + J))), D = 20 + J, n = head.n;
    const P = { head, fp, n, m: head.m, bytes: u.length, sorted: true, layouts: head.layouts.map(l => l.name) };
    for (const [k, [off, len, t]] of Object.entries(head.a)) {
      const T = TYPES[t];
      if (!T || D + off + len * T.BYTES_PER_ELEMENT > u.length) throw new Error('a network pack cut short');
      P[k] = new T(u.buffer, u.byteOffset + D + off, len);
    }
    const dec = new TextDecoder(), F = head.fields;
    P.layout = l => P.pos.subarray(l * n * 3, (l + 1) * n * 3);
    P.str = (f, i) => { const k = typeof f === 'number' ? f : F.indexOf(f); return k < 0 ? '' : dec.decode(P.txt.subarray(P.so[k * n + i], P.so[k * n + i + 1])); };
    P.id = i => P.str(0, i); P.name = i => P.str(1, i); P.image = i => P.str(2, i); P.url = i => P.str(3, i);
    P.num = (c, i) => { const d = head.cols.find(x => x.name === c); return d && d.a ? P[d.a][i] : NaN; };
    let ids = null;
    P.find = id => { if (!ids) { ids = new Map(); for (let i = 0; i < n; i++) ids.set(P.id(i), i); } const i = ids.get(String(id)); return i === undefined ? -1 : i; };
    return P;
  }

  // ---- the pick grid: built once for a layout (at load, and again only when another layout is chosen: never each frame,
  // never while positions ease). Cubic cells, about o.per (2) nodes a cell; near(x, y, z, r) the nearest node within r of a
  // point, ray(ox, oy, oz, dx, dy, dz, r) the node whose ball of radius r the ray meets first (d of length 1, t >= 0).
  // Each -> { i (-1: none), d (distance) or t (where the ray meets its ball) }. A query reads nothing new: no garbage.
  function grid(pos, n, o) {
    const per = (o && o.per) || 2, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const v = pos[3 * i + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
    if (!n) for (let a = 0; a < 3; a++) { lo[a] = 0; hi[a] = 0; }
    const ext = [0, 1, 2].map(a => hi[a] - lo[a]), big = Math.max(...ext) || 1, live = ext.filter(x => x > big * 1e-6);
    let s = Math.pow(live.reduce((p, x) => p * x, 1) / Math.max(1, n / per), 1 / Math.max(1, live.length)) || big;
    s = Math.max(s, big / 256);
    const N = ext.map(x => Math.max(1, Math.min(256, Math.ceil(x / s + 1e-9)))), nx = N[0], ny = N[1], nz = N[2], C = nx * ny * nz;
    const cx = (v, a) => { const c = Math.floor((v - lo[a]) / s); return c < 0 ? 0 : c >= N[a] ? N[a] - 1 : c; };
    const start = new Uint32Array(C + 1), items = new Uint32Array(n), cellOf = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const c = cx(pos[3 * i], 0) + nx * (cx(pos[3 * i + 1], 1) + ny * cx(pos[3 * i + 2], 2)); cellOf[i] = c; start[c + 1]++; }
    for (let c = 0; c < C; c++) start[c + 1] += start[c];
    const fill = start.slice(0, C);
    for (let i = 0; i < n; i++) items[fill[cellOf[i]]++] = i;
    const stamp = new Uint32Array(C), res = { i: -1, d: 0, t: 0 };
    let tick = 0;
    const next = () => { if (++tick === 0xffffffff) { stamp.fill(0); tick = 1; } };
    function near(x, y, z, r) {
      res.i = -1; res.d = Infinity;
      const x0 = cx(x - r, 0), x1 = cx(x + r, 0), y0 = cx(y - r, 1), y1 = cx(y + r, 1), z0 = cx(z - r, 2), z1 = cx(z + r, 2), r2 = r * r;
      for (let k = z0; k <= z1; k++) for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const c = i + nx * (j + ny * k);
        for (let q = start[c], e = start[c + 1]; q < e; q++) {
          const p = items[q], ddx = pos[3 * p] - x, ddy = pos[3 * p + 1] - y, ddz = pos[3 * p + 2] - z, d2 = ddx * ddx + ddy * ddy + ddz * ddz;
          if (d2 <= r2 && (d2 < res.d || (d2 === res.d && p < res.i))) { res.d = d2; res.i = p; }
        }
      }
      res.d = res.i < 0 ? Infinity : Math.sqrt(res.d);
      return res;
    }
    // (the cells the ray passes, from where it enters the grid's box grown by r, each with every cell within ceil(r / s)
    // cells of it, each cell's nodes tested once (stamped); it stops once no later cell can hold a nearer meeting)
    function ray(ox, oy, oz, dx, dy, dz, r) {
      res.i = -1; res.t = Infinity;
      const O = [ox, oy, oz], Dd = [dx, dy, dz], r2 = r * r;
      let t0 = 0, t1 = Infinity;
      for (let a = 0; a < 3; a++) {
        const l = lo[a] - r, h = hi[a] + r;
        if (Math.abs(Dd[a]) < 1e-12) { if (O[a] < l || O[a] > h) return res; continue; }
        let ta = (l - O[a]) / Dd[a], tb = (h - O[a]) / Dd[a];
        if (ta > tb) { const t = ta; ta = tb; tb = t; }
        if (ta > t0) t0 = ta; if (tb < t1) t1 = tb;
      }
      if (t0 > t1) return res;
      next();
      const reach = Math.ceil(r / s), cur = [0, 0, 0], step = [0, 0, 0], tmax = [0, 0, 0], tdel = [0, 0, 0];
      for (let a = 0; a < 3; a++) {
        const p = O[a] + Dd[a] * t0;
        cur[a] = Math.max(0, Math.min(N[a] - 1, Math.floor((p - lo[a]) / s)));
        step[a] = Dd[a] > 0 ? 1 : Dd[a] < 0 ? -1 : 0;
        const edge = lo[a] + (cur[a] + (step[a] > 0 ? 1 : 0)) * s;
        tmax[a] = step[a] ? t0 + Math.max(0, (edge - p) / Dd[a]) : Infinity;
        tdel[a] = step[a] ? s / Math.abs(Dd[a]) : Infinity;
      }
      let tin = t0;
      for (;;) {
        if (res.t < tin - r) break;   // (a node not yet tested lies within r of the ray beyond tin: it meets it after tin - r)
        for (let k = Math.max(0, cur[2] - reach); k <= Math.min(nz - 1, cur[2] + reach); k++)
          for (let j = Math.max(0, cur[1] - reach); j <= Math.min(ny - 1, cur[1] + reach); j++)
            for (let i = Math.max(0, cur[0] - reach); i <= Math.min(nx - 1, cur[0] + reach); i++) {
              const c = i + nx * (j + ny * k);
              if (stamp[c] === tick) continue;
              stamp[c] = tick;
              for (let q = start[c], e = start[c + 1]; q < e; q++) {
                const p = items[q], px = pos[3 * p] - ox, py = pos[3 * p + 1] - oy, pz = pos[3 * p + 2] - oz;
                const tp = px * dx + py * dy + pz * dz, d2 = px * px + py * py + pz * pz - tp * tp;
                if (d2 > r2) continue;
                const h = Math.sqrt(r2 - d2);
                if (tp + h < 0) continue;   // (its ball wholly behind the ray's start)
                const tt = Math.max(0, tp - h);
                if (tt < res.t || (tt === res.t && p < res.i)) { res.t = tt; res.i = p; }
              }
            }
        const a = tmax[0] < tmax[1] ? (tmax[0] < tmax[2] ? 0 : 2) : (tmax[1] < tmax[2] ? 1 : 2);
        if (tmax[a] > t1) break;
        tin = tmax[a]; cur[a] += step[a]; tmax[a] += tdel[a];
        if (cur[a] < 0 || cur[a] >= N[a]) break;
      }
      return res;
    }
    return { n, lo, hi, s, N, near, ray, bytes: start.byteLength + items.byteLength + stamp.byteLength };
  }

  return { LIMITS, NONE, f32, tsv, tables, write, layouts, csr, degree, bfs, path, components, order, keep, strongest, top,
    selLinks, slots, pack, load, hash, grid };
})();
