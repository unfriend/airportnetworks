// Small World's parts (tools/studio/smallworld/README.md): every model of the example scene examples/small-world/, built in
// code with the Bliss XP room's kit (XP.*, tools/studio/xp/kit.js) in the generator's page. All our own, low-poly, few
// materials, a dusk look: the lantern-keepers (four robe colours, clips Idle, Walk and Cheer), the arch, the bench, the
// stone, the board on its stand (its screen a material named NetBoard: the studio draws the network's words on it), the
// floor (VR only) and its faint ring, and the signs. Deterministic: every random number comes from XP.rng(seed). The signs'
// words come from layout.mjs (SW.signs).
(function () {
  const T = THREE, D2R = Math.PI / 180;
  const SW = window.SW = {};
  const lit = () => XP.lit({ roughness: 0.75 });
  const glowMat = () => XP.flat(null);   // (unlit: the lanterns and the rings glow at dusk whatever the light)
  const box = (w, h, d, c, x, y, z, rx, ry, rz) => XP.solid(XP.box(w, h, d), c, XP.at(null, x, y, z, rx, ry, rz).m);
  const at = (geo, c, x, y, z, rx, ry, rz, s) => XP.solid(geo, c, XP.at(null, x, y, z, rx, ry, rz, s).m);
  const mesh = (list, mat, name) => XP.mesh(XP.merge(list, { noUV: true }), mat, name);
  // a rod of radius r and n sides from a to b ([x, y, z])
  const rod = (a, b, r, c, n) => {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return XP.solid(XP.cyl(r, r, len, n || 6), c, new T.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, new T.Vector3(1, 1, 1)));
  };
  SW.C = { night: '#141a2c', ink: '#f3ead2', warm: '#ffd27a', glow: '#ffc65c', teal: '#5fd0d8' };

  // ------------------------------------------------------------------ the keepers --
  // A lantern-keeper, 1.25 m to its staff's hook, its front +z: Hips (a group on the floor) holding Body (a robe, a round
  // head under a pointed hood, two pale eyes, an arm holding a walking staff whose hook reaches forward) and Lantern (a
  // group at the hook's tip: the lantern hanging from it, glowing). Two draws: the body lit, the lantern unlit. Clips: Idle
  // (a slow breath, the lantern swaying), Walk (one stride a second: a bob and a sway, the lantern swinging; the studio's
  // As it moves measures it), Cheer (two little hops, the lantern swinging high).
  const ROBES = { teal: ['#2f8f9a', '#21606b'], plum: ['#8a4f8f', '#5c3364'], ochre: ['#c08a32', '#7f5a22'], moss: ['#5f8a3c', '#3e5c28'] };
  const HOOK = [0.24, 1.22, 0.22];
  function keeper(robe) {
    const [c0, c1] = ROBES[robe], skin = '#e8d2b8', staff = '#6b4a2e';
    const body = mesh([
      at(XP.cyl(0.12, 0.25, 0.74, 8), c0, 0, 0.37, 0),
      at(XP.cyl(0.255, 0.26, 0.05, 8), c1, 0, 0.025, 0),
      at(XP.sphere(0.16, 8, 4), c0, 0, 0.72, 0, 0, 0, 0, 1),
      at(XP.sphere(0.13, 8, 6), skin, 0, 0.9, 0.01),
      at(XP.cyl(0.0, 0.17, 0.34, 8), c1, 0, 1.05, -0.03, -0.18),
      box(0.17, 0.08, 0.02, '#2a2530', 0, 0.9, 0.125),
      box(0.035, 0.03, 0.01, '#fff3c8', -0.04, 0.905, 0.136),
      box(0.035, 0.03, 0.01, '#fff3c8', 0.04, 0.905, 0.136),
      rod([0.15, 0.76, 0.02], [0.23, 0.66, 0.12], 0.04, c0, 6),
      at(XP.sphere(0.045, 6, 4), skin, 0.235, 0.66, 0.12),
      rod([0.24, 0.0, 0.12], [0.24, 1.26, 0.12], 0.018, staff, 6),
      rod([0.24, 1.25, 0.12], [HOOK[0], HOOK[1] + 0.04, HOOK[2]], 0.016, staff, 6),
    ], lit(), 'Body');
    // the lantern: a dark cap and base, the warm glass between, hanging 2 to 20 cm under the hook
    const lantern = mesh([
      rod([0, 0.04, 0], [0, -0.03, 0], 0.006, '#3a2a1c', 4),
      at(XP.cyl(0.0, 0.065, 0.05, 6), '#3a2a1c', 0, -0.05, 0),
      at(XP.cyl(0.05, 0.05, 0.11, 6), SW.C.glow, 0, -0.13, 0),
      at(XP.cyl(0.06, 0.06, 0.025, 6), '#3a2a1c', 0, -0.195, 0),
    ], glowMat(), 'LanternGlow');
    const L = XP.group('Lantern', lantern); L.position.set(...HOOK);
    const B = XP.group('Body', body);
    const hips = XP.group('Hips', B, L);
    const root = XP.group('keeper-' + robe, hips);
    const Q = XP.qTrack, V = XP.vTrack, S = Math.sin, PI = Math.PI;
    const sway = (s, a, f) => [a * S(s * f * 2 * PI), 0, 0.5 * a * S(s * f * 2 * PI + 1)];
    const idle = (() => { const [t, v] = XP.sample(2.4, 12, s => [0, 0.006 * S(s / 2.4 * 2 * PI), 0]), [, l] = XP.sample(2.4, 12, s => sway(s, 0.1, 1 / 2.4));
      return new T.AnimationClip('Idle', 2.4, [V('Hips', 'position', t, v), Q('Lantern', t, l)]); })();
    const walk = (() => { const [t, v] = XP.sample(1, 12, s => [0, 0.025 * Math.abs(S(s * 2 * PI)), 0]), [, b] = XP.sample(1, 12, s => [0.03, 0, 0.05 * S(s * 2 * PI)]), [, l] = XP.sample(1, 12, s => [0.28 * S(s * 2 * PI - 0.6), 0, 0.08 * S(s * 2 * PI)]);
      return new T.AnimationClip('Walk', 1, [V('Hips', 'position', t, v), Q('Body', t, b), Q('Lantern', t, l)]); })();
    const cheer = (() => { const t = [0, 0.15, 0.35, 0.55, 0.7, 0.9, 1.1, 1.4], y = [0, -0.03, 0.14, 0, -0.03, 0.14, 0, 0], l = [0, 0.3, -0.7, 0.6, 0.3, -0.7, 0.4, 0];
      return new T.AnimationClip('Cheer', 1.4, [V('Hips', 'position', t, y.map(v => [0, v, 0])), Q('Lantern', t, l.map(a => [a, 0, 0])), Q('Body', t, y.map(v => [-v * 0.8, 0, 0]))]); })();
    return { root, clips: [idle, walk, cheer] };
  }
  for (const r of Object.keys(ROBES)) XP.part('keeper-' + r, { file: `models/keeper-${r}.glb`, view: { dir: [0.6, 0.35, 1] }, build: () => keeper(r) });

  // ------------------------------------------------------------------ the arch --
  // The arch you walk through to become a node: two pillars 1.9 m tall, 1.45 m apart inside, under a half ring (its top
  // 2.9 m up), seven small lanterns glowing along it and one hanging from its crown; its front +z (the way you come in).
  XP.part('arch', { file: 'models/arch.glb', view: { dir: [0.4, 0.25, 1] }, build() {
    const S = '#4a5068', S2 = '#363b50', R = 0.85, H = 1.9, L = [];
    for (const sx of [-1, 1]) L.push(box(0.26, H, 0.3, S, sx * R, H / 2, 0), box(0.34, 0.12, 0.38, S2, sx * R, 0.06, 0), box(0.32, 0.08, 0.36, S2, sx * R, H - 0.02, 0));
    const arc = new T.TorusGeometry(R, 0.13, 4, 14, Math.PI); arc.rotateZ(0); arc.translate(0, H, 0);
    L.push(XP.solid(arc, S));
    const G = [];
    for (let i = 0; i < 7; i++) { const a = (i + 1) / 8 * Math.PI; G.push(at(XP.sphere(0.045, 6, 4), SW.C.warm, R * Math.cos(a), H + R * Math.sin(a), 0.14)); }
    G.push(rod([0, H + R - 0.13, 0], [0, H + R - 0.32, 0], 0.006, '#3a2a1c', 4), at(XP.cyl(0.0, 0.07, 0.05, 6), '#3a2a1c', 0, H + R - 0.34, 0), at(XP.cyl(0.055, 0.055, 0.12, 6), SW.C.glow, 0, H + R - 0.43, 0), at(XP.cyl(0.065, 0.065, 0.025, 6), '#3a2a1c', 0, H + R - 0.5, 0));
    return { root: XP.group('arch', mesh(L, lit(), 'arch'), mesh(G, glowMat(), 'archLights')), clips: [] };
  } });

  // ------------------------------------------------------------------ the bench --
  // A wooden bench for three, 1.6 m long (its own x), the seat 0.45 m up, a back at -z; its front +z
  XP.part('bench', { file: 'models/bench.glb', view: { dir: [0.7, 0.5, 1] }, build() {
    const W = '#8a6040', D = '#5d4030', L = [box(1.6, 0.06, 0.42, W, 0, 0.45, 0), box(1.6, 0.18, 0.04, W, 0, 0.72, -0.2, -0.12), box(1.6, 0.1, 0.04, W, 0, 0.92, -0.22, -0.12)];
    for (const x of [-0.7, 0.7]) L.push(box(0.06, 0.42, 0.36, D, x, 0.21, 0), box(0.06, 0.5, 0.04, D, x, 0.7, -0.2, -0.12));
    return { root: XP.group('bench', mesh(L, lit(), 'bench')), clips: [] };
  } });

  // ------------------------------------------------------------------ the stone --
  // The stone in the middle (press it to play): a rough boulder about 0.75 m across, its top cut flat 0.56 m up, a ring of
  // light lying on that top and a glowing heart in it
  XP.part('stone', { file: 'models/stone.glb', view: { dir: [0.5, 0.6, 1] }, build() {
    const r = XP.rng(XP.seed('stone')), g = new T.IcosahedronGeometry(0.34, 1), P = g.attributes.position, jit = new Map();
    for (let i = 0; i < P.count; i++) {
      const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(3)).join(), j = jit.get(k) || jit.set(k, 0.88 + 0.22 * r()).get(k);
      P.setXYZ(i, P.getX(i) * j * 1.1, Math.min(0.26, Math.max(-0.29, P.getY(i) * j * 0.95)), P.getZ(i) * j);
    }
    g.computeVertexNormals();
    const rock = mesh([at(g, '#6a6e7c', 0, 0.3, 0)], lit(), 'stone');
    const ring = new T.TorusGeometry(0.2, 0.018, 4, 18); ring.rotateX(Math.PI / 2);
    const glow = mesh([at(ring, SW.C.teal, 0, 0.575, 0), at(XP.sphere(0.07, 8, 6), '#bff6f8', 0, 0.58, 0)], glowMat(), 'stoneGlow');
    return { root: XP.group('stone', rock, glow), clips: [] };
  } });

  // ------------------------------------------------------------------ the board --
  // The board on its stand: a screen 1.6 x 0.9 m, its middle 1.95 m up (over people's heads, read across the room), in a
  // dark frame on two posts. The screen's material is named NetBoard: the studio draws the network's words on it as they
  // change (its picture in the file is the idle card, the same words, so any viewer shows something sensible).
  SW.boardCard = lines => {
    const { cv, g } = XP.canvas(1024, 576);
    g.fillStyle = XP.grad(g, 0, 0, 0, 576, [[0, '#1b2440'], [1, '#0c1120']]); g.fillRect(0, 0, 1024, 576);
    g.strokeStyle = SW.C.warm; g.globalAlpha = 0.5; g.lineWidth = 4; XP.rr(g, 18, 18, 988, 540, 18); g.stroke(); g.globalAlpha = 1;
    XP.text(g, lines[0], 512, 190, { size: 110, weight: 'bold', align: 'center', color: SW.C.warm, font: XP.F.title, max: 940 });
    let y = 300;
    for (const l of lines.slice(1)) { g.font = `44px ${XP.F.ui}`; for (const w of XP.wrap(g, l, 900)) { XP.text(g, w, 512, y, { size: 44, align: 'center', color: SW.C.ink, font: XP.F.ui }); y += 58; } y += 18; }
    return cv;
  };
  XP.part('board', { file: 'models/board.glb', view: { dir: [0.3, 0.15, 1] }, build() {
    const w = 1.6, h = 0.9, y = 1.95, F = '#262c3e';
    const frame = mesh([box(w + 0.1, h + 0.1, 0.06, F, 0, y, 0), box(0.08, y - h / 2, 0.08, F, -0.6, (y - h / 2) / 2, -0.02), box(0.08, y - h / 2, 0.08, F, 0.6, (y - h / 2) / 2, -0.02),
      box(1.5, 0.04, 0.5, '#1d2232', 0, 0.02, -0.02), box(w + 0.14, 0.04, 0.1, SW.C.warm, 0, y + h / 2 + 0.07, 0)], lit(), 'frame');
    const pic = new T.PlaneGeometry(w, h); pic.translate(0, y, 0.031);
    const mat = new T.MeshBasicMaterial({ map: XP.tex(SW.boardCard(SW.idle || ['SMALL WORLD'])) }); mat.name = 'NetBoard';
    return { root: XP.group('board', frame, XP.mesh(pic, mat, 'NetBoard')), clips: [] };
  } });

  // ------------------------------------------------------------------ the floor and its ring --
  // The dusk floor (shown in VR only: in AR the real floor shows): a disc 6 m across, its top 12 mm up, dark blue, a little
  // lighter towards its middle, unlit. One draw.
  XP.part('floor', { file: 'models/floor.glb', view: { dir: [0, 1, 0.6] }, build() {
    const R = 3.0, rings = 6, seg = 48, P = [], C = [], y = SW.floorY || 0.012;
    const cAt = rr => new T.Color('#232c48').lerp(new T.Color('#121828'), Math.pow(rr / R, 1.3)).toArray();
    const pt = (a, rr) => [rr * Math.cos(a), y, -rr * Math.sin(a)];
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a0 = i / seg * 2 * Math.PI, a1 = (i + 1) / seg * 2 * Math.PI, r0 = j / rings * R, r1 = (j + 1) / rings * R;
      P.push(...pt(a0, r1), ...pt(a1, r1), ...pt(a0, r0)); C.push(...cAt(r1), ...cAt(r1), ...cAt(r0));
      if (j) { P.push(...pt(a1, r1), ...pt(a1, r0), ...pt(a0, r0)); C.push(...cAt(r1), ...cAt(r0), ...cAt(r0)); }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
    return { root: XP.group('floor', XP.mesh(XP.merge([geo], { noUV: true }), glowMat(), 'floor')), clips: [] };
  } });
  // The faint ring at the floor's edge (in AR and VR: it marks where the game is played), 7 cm wide, with twelve small warm
  // marks on it like a clock's; its top 24 mm up (a centimetre over the floor's)
  XP.part('ring', { file: 'models/ring.glb', view: { dir: [0, 1, 0.6] }, build() {
    const y = SW.ringY || 0.024, g = new T.RingGeometry(2.93, 3.0, 72, 1); g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
    const L = [XP.solid(g, '#3f7f92')];
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI, d = new T.CircleGeometry(0.05, 8); d.rotateX(-Math.PI / 2); d.translate(2.965 * Math.cos(a), y + 0.0005, 2.965 * Math.sin(a)); L.push(XP.solid(d, SW.C.warm)); }
    return { root: XP.group('ring', mesh(L, glowMat(), 'ring')), clips: [] };
  } });

  // ------------------------------------------------------------------ signs --
  // a dusk sign: a dark board of pale words (its first line bigger and warm), w x h metres facing +z, its middle mid metres
  // up, tilted back a little, on a post; one unlit draw
  function signPart(s) {
    XP.part(s.part, { file: s.file, sign: true, build() {
      const w = s.w, h = s.h, W = s.px || 640, F = XP.face(w, h, W, { back: '#3a4058' });
      const { g, fh } = F, k = W / 640, pad = Math.round(26 * k);
      g.fillStyle = '#151c2e'; g.fillRect(0, 0, W, fh);
      g.strokeStyle = SW.C.warm; g.globalAlpha = 0.55; g.lineWidth = Math.max(2, 3 * k); XP.rr(g, pad / 2, pad / 2, W - pad, fh - pad, 10 * k); g.stroke(); g.globalAlpha = 1;
      // (middle: the whole block of lines centred, worked out first)
      const fit = (l, i) => { const size = Math.round((i ? s.size : s.big) * k), wt = i ? '' : 'bold'; g.font = `${wt} ${size}px ${XP.F.ui}`.trim(); return { size, lh: Math.round(size * 1.25), wt, lines: XP.wrap(g, l, W - 2.4 * pad) }; };
      const tall = s.lines.reduce((a, l, i) => { const f = fit(l, i); return a + f.lines.length * f.lh; }, 0) + Math.round(12 * k) * (s.lines.length - 1);
      let y = s.middle ? Math.max(pad + 6 * k, (fh - tall) / 2) : pad + 6 * k;
      s.lines.forEach((l, i) => {
        const { size, lh, wt, lines } = fit(l, i);
        g.font = `${wt} ${size}px ${XP.F.ui}`.trim();
        for (const x of lines) { XP.text(g, x, s.middle ? W / 2 : pad * 1.2, y + size * 0.82, { size, weight: wt || undefined, color: i ? SW.C.ink : SW.C.warm, align: s.middle ? 'center' : 'left' }); y += lh; }
        y += Math.round(12 * k);
      });
      if (y > fh + 2) throw new Error(`sign ${s.file}: its words take ${Math.round(y)} px of ${fh}`);
      const tex = XP.tex(F.cv), d = 0.03, parts = [];
      const board = XP.slab(F, d, { bevel: 0.006 }), mid = s.mid;
      board.translate(0, 0, -d / 2); board.rotateX(-8 * D2R); board.translate(0, mid, 0);
      parts.push(board);
      const strip = (gg, kk) => XP.paint(gg.index ? gg.toNonIndexed() : gg, (x, yy, z, nx, ny, nz) => [...F.back, kk * XP.shade(nx, ny, nz)]);
      const post = XP.box(0.05, mid - h * 0.4, 0.05); post.translate(0, (mid - h * 0.4) / 2, -0.04);
      const foot = XP.box(0.3, 0.03, 0.24); foot.translate(0, 0.015, -0.04);
      parts.push(strip(post, 0.9), strip(foot, 0.7));
      return { root: XP.group(s.part, XP.mesh(XP.merge(parts), XP.flat(tex), 'board')), clips: [] };
    } });
  }
  SW.signs = list => { for (const s of list) signPart(s); return list.length; };
})();
