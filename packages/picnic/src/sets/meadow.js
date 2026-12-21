// The meadow: the ground (a disc of 60 m about the scene's centre, the ground map inside 4 m, the trees' shade written
// into its vertices beyond), the grass (2,400 tufts of four blades within 3.5 m of the centre, none under the blanket,
// instanced, twice as many stored for the bench's picnic.grass 2), the flowers (daisies and clover, one mesh), the park
// (the near trees and the tree line, one mesh) and the sky (drawn last; never in AR, where the room shows above the
// trees). Five programs, five draws, all opaque, drawn front to back by hand (renderOrder). Everything moving is a
// function of the time alone (the sway, the gusts). The heavy work is done in the load's steps before the set is made
// (MEADOW_JOBS, after PLOOK's), each a slice under 60 ms.
const MEADOW = { geo: {} };
const meadowY = (x, z) => { const r = Math.hypot(x - PICNIC_DATA.CENTRE[0], z - PICNIC_DATA.CENTRE[2]), k = r < 7 ? 0 : r > 14 ? 1 : ((r - 7) / 7) ** 2 * (3 - 2 * (r - 7) / 7); return k * (0.22 * Math.sin(0.21 * x + 0.6) * Math.sin(0.17 * z + 1.9) + 0.12 * Math.sin(0.43 * x - 0.31 * z)); };
const MEADOW_JOBS = [
  // the ground: rings from the centre outwards (the inner 8 m first: picnic.far 0 draws only those), its far vertices
  // shaded by the trees (sunVisTrees), a weight for the ground map's reach
  () => {
    const D = PICNIC_DATA, C = D.CENTRE, NS = 48, NR = 64, pos = [C[0], 0, C[2]], sh = [D.sunVisTrees(C[0], 0.02, C[2]), 0], idx = [];
    for (let i = 1; i <= NR; i++) {
      const r = 60 * Math.pow(i / NR, 2.4);
      for (let s = 0; s < NS; s++) {
        const a = (s + 0.5 * (i % 2)) / NS * 2 * Math.PI, x = C[0] + r * Math.sin(a), z = C[2] + r * Math.cos(a);
        pos.push(x, meadowY(x, z), z); sh.push(D.sunVisTrees(x, 0.02, z), r);
      }
    }
    let near = 0;
    for (let s = 0; s < NS; s++) idx.push(0, 1 + s, 1 + (s + 1) % NS);
    for (let i = 1; i < NR; i++) {
      const a0 = 1 + (i - 1) * NS, b0 = 1 + i * NS;
      for (let s = 0; s < NS; s++) {
        const s1 = (s + 1) % NS;
        if (i % 2) idx.push(a0 + s, b0 + s, b0 + s1, a0 + s, b0 + s1, a0 + s1);
        else idx.push(a0 + s, b0 + s, a0 + s1, a0 + s1, b0 + s, b0 + s1);
      }
      if (60 * Math.pow(i / NR, 2.4) < 8) near = idx.length;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aShade', new THREE.Float32BufferAttribute(sh, 2));
    g.setIndex(idx); g.computeBoundingSphere();
    g.userData.near = near;
    MEADOW.geo.ground = g;
    return true;
  },
  // the grass: one tuft of four curved blades (each two quads and a tip: 5 triangles), and 2 x 2,400 tufts placed from a
  // seed (stored shuffled: any first share of them covers the meadow evenly), each with its sun, occlusion and pressure
  // read from the ground map here, on the CPU
  () => {
    const D = PICNIC_DATA, G = D.GRASS, C = D.CENTRE, B = D.BLANKET, r = K.rng(G.seed), pos = [], nrm = [], bl = [], idx = [];
    for (let b = 0; b < G.blades; b++) {
      const ph = r() * 2 * Math.PI, lean = 0.15 + 0.35 * r(), hb = 0.6 + 0.4 * r(), w0 = 0.035 + 0.02 * r(), straw = r() < 0.12 ? 1 : 0;
      const ox = 0.08 * (r() - 0.5), oz = 0.08 * (r() - 0.5), dx = Math.cos(ph), dz = Math.sin(ph), sx = -dz, sz = dx, base = pos.length / 3, kind = r() * 6.283;
      const at = s => [ox + dx * lean * s * s * hb, s * hb * (1 - 0.15 * lean * s), oz + dz * lean * s * s * hb];
      for (const s of [0, 0.4, 0.75]) {
        const c = at(s), w = w0 * Math.pow(1 - s, 0.8) * 0.5, n = [dx * (1 - 2 * lean * s) + 0.0, 2 * lean * s + 0.3, dz * (1 - 2 * lean * s)];
        pos.push(c[0] - sx * w, c[1], c[2] - sz * w, c[0] + sx * w, c[1], c[2] + sz * w);
        nrm.push(...n, ...n); bl.push(s, -1, kind, straw, s, 1, kind, straw);
      }
      const t = at(1);
      pos.push(...t); nrm.push(dx, 1, dz); bl.push(1, 0, kind, straw);
      for (const q of [0, 2]) idx.push(base + q, base + q + 2, base + q + 1, base + q + 1, base + q + 2, base + q + 3);
      idx.push(base + 4, base + 6, base + 5);
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('aBlade', new THREE.Float32BufferAttribute(bl, 4)); g.setIndex(idx);
    const n = 2 * G.n, iP = new Float32Array(4 * n), iC = new Float32Array(4 * n), bx0 = B.c[0] - B.w / 2, bx1 = B.c[0] + B.w / 2, bz0 = B.c[1] - B.d / 2, bz1 = B.c[1] + B.d / 2;
    for (let k = 0; k < n;) {
      const rr = G.r * Math.sqrt(r()), a = r() * 2 * Math.PI, x = C[0] + rr * Math.sin(a), z = C[2] + rr * Math.cos(a);
      if (x > bx0 && x < bx1 && z > bz0 && z < bz1) continue;   // (none under the blanket)
      const [sun, ao, press] = PLOOK.groundAt(x, z);
      if (press < 0.05) continue;
      // the ragged edge: tufts shrink to nothing between 3 and 3.5 m (scale, never alpha), the edge itself wavy
      const edge = 1 - K.smooth((rr - G.rIn - 0.25 * Math.sin(3 * a + 1.1) - 0.15 * Math.sin(7 * a)) / (G.r - G.rIn));
      iP.set([x, z, r() * 2 * Math.PI, (G.h[0] + (G.h[1] - G.h[0]) * r()) * edge], 4 * k);
      iC.set([r(), sun, ao, press], 4 * k);
      k++;
    }
    g.setAttribute('iP', new THREE.InstancedBufferAttribute(iP, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(iC, 4));
    g.instanceCount = G.n;
    MEADOW.geo.grass = g;
    return true;
  },
  // the flowers: daisies (a stalk, three leaves, a yellow heart and ten petals: 44 triangles) and clover (four trefoil
  // leaves on stalks: 52), one mesh in the scene's frame; each vertex its colour, its share of the height, its phase,
  // and the ground map's sun and occlusion at its root
  () => {
    const D = PICNIC_DATA, P = D.PLANTS, C = D.CENTRE, B = D.BLANKET, r = K.rng(P.seed), pos = [], nrm = [], col = [], sw = [], idx = [];
    const vert = (p, n, c, h, ph, s) => { pos.push(...p); nrm.push(...n); col.push(...c); sw.push(h, ph, s[0], s[1]); return pos.length / 3 - 1; };
    const tri = (a, b, c) => idx.push(a, b, c);
    const spot = () => {
      for (;;) {
        const rr = 0.9 + (P.r - 0.9) * Math.sqrt(r()), a = r() * 2 * Math.PI, x = B.c[0] + rr * 1.15 * Math.sin(a), z = B.c[1] + rr * Math.cos(a);
        const e = Math.max(Math.abs(x - B.c[0]) - B.w / 2, Math.abs(z - B.c[1]) - B.d / 2), d = Math.hypot(x - C[0], z - C[2]);
        if (e > 0.06 && d < P.r) return [x, z];
      }
    };
    for (let f = 0; f < P.daisies; f++) {
      const [x, z] = spot(), s = PLOOK.groundAt(x, z), ph = r() * 6.283, h = 0.07 + 0.07 * r(), lx = 0.02 * (r() - 0.5), lz = 0.02 * (r() - 0.5);
      const top = [x + lx, h, z + lz], green = [0.08, 0.16, 0.035];
      // the stalk: a thin three-sided prism, two segments
      const ring = (y, t) => [0, 1, 2].map(k => { const a = k / 3 * 6.283; return vert([x + lx * t + 0.0015 * Math.cos(a), y, z + lz * t + 0.0015 * Math.sin(a)], [Math.cos(a), 0, Math.sin(a)], green, t, ph, s); });
      const r0 = ring(0, 0), r1 = ring(h * 0.5, 0.5), r2 = ring(h, 1);
      for (const [a, b] of [[r0, r1], [r1, r2]]) for (let k = 0; k < 3; k++) { const k1 = (k + 1) % 3; tri(a[k], b[k], b[k1]); tri(a[k], b[k1], a[k1]); }
      // three leaves at the root
      for (let l = 0; l < 3; l++) {
        const a = r() * 6.283, L = 0.03 + 0.02 * r(), dx = Math.cos(a), dz = Math.sin(a);
        const v0 = vert([x, 0.004, z], [0, 1, 0], green, 0.1, ph, s), v1 = vert([x + dx * L * 0.5 - dz * 0.006, 0.012, z + dz * L * 0.5 + dx * 0.006], [0, 1, 0], green, 0.2, ph, s);
        const v2 = vert([x + dx * L, 0.008, z + dz * L], [0, 1, 0], green, 0.3, ph, s), v3 = vert([x + dx * L * 0.5 + dz * 0.006, 0.012, z + dz * L * 0.5 - dx * 0.006], [0, 1, 0], green, 0.2, ph, s);
        tri(v0, v1, v2); tri(v0, v2, v3);
      }
      // the flower: a yellow heart (six triangles) and ten white petals, facing up and a little towards the sun
      const up = [0.25 * D.SUN.dir[0], 1, 0.25 * D.SUN.dir[2]], yel = [0.75, 0.52, 0.04], wht = [0.86, 0.85, 0.80];
      const c0 = vert([top[0], top[1] + 0.002, top[2]], up, yel, 1, ph, s), hr = 0.004, pr = 0.011 + 0.004 * r();
      const hs = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * 6.283; return vert([top[0] + hr * Math.cos(a), top[1] + 0.001, top[2] + hr * Math.sin(a)], up, yel, 1, ph, s); });
      for (let k = 0; k < 6; k++) tri(c0, hs[(k + 1) % 6], hs[k]);
      for (let k = 0; k < 10; k++) {
        const a = (k + 0.3 * r()) / 10 * 6.283, ca = Math.cos(a), sa = Math.sin(a), w = 0.0022;
        const p0 = vert([top[0] + hr * 0.8 * ca - w * sa, top[1], top[2] + hr * 0.8 * sa + w * ca], up, wht, 1, ph, s);
        const p1 = vert([top[0] + hr * 0.8 * ca + w * sa, top[1], top[2] + hr * 0.8 * sa - w * ca], up, wht, 1, ph, s);
        const p2 = vert([top[0] + pr * ca, top[1] - 0.002, top[2] + pr * sa], up, wht, 1, ph, s);
        tri(p0, p2, p1); tri(p0, p1, p2);
      }
    }
    for (let f = 0; f < P.clover; f++) {
      const [x, z] = spot(), s = PLOOK.groundAt(x, z), ph = r() * 6.283, green = [0.06, 0.15, 0.03];
      for (let l = 0; l < 4; l++) {
        const a = r() * 6.283, d = 0.02 * r(), h = 0.03 + 0.03 * r(), px = x + d * Math.cos(a), pz = z + d * Math.sin(a), top = [px, h, pz];
        const s0 = vert([px - 0.001, 0, pz], [1, 0, 0], green, 0, ph, s), s1 = vert([px + 0.001, 0, pz], [1, 0, 0], green, 0, ph, s), s2 = vert(top, [1, 0, 0], green, 1, ph, s);
        tri(s0, s2, s1); tri(s0, s1, s2);
        const c = vert(top, [0, 1, 0], green, 1, ph, s);
        for (let q = 0; q < 3; q++) {
          const b = a + q / 3 * 6.283, L = 0.011 + 0.003 * r(), cb = Math.cos(b), sb = Math.sin(b), w = 0.006;
          const e1 = vert([top[0] + cb * L * 0.6 - sb * w, h + 0.002, top[2] + sb * L * 0.6 + cb * w], [0, 1, 0], green, 1, ph, s);
          const e2 = vert([top[0] + cb * L, h + 0.003, top[2] + sb * L], [0, 1, 0], [0.09, 0.19, 0.045], 1, ph, s);
          const e3 = vert([top[0] + cb * L * 0.6 + sb * w, h + 0.002, top[2] + sb * L * 0.6 - cb * w], [0, 1, 0], green, 1, ph, s);
          tri(c, e3, e2); tri(c, e2, e1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aSw', new THREE.Float32BufferAttribute(sw, 4));
    g.setIndex(idx); g.computeBoundingSphere();
    MEADOW.geo.plants = g;
    return true;
  },
  // the park: the four near trees (a tapering trunk, a crown of three lumpy balls) and the tree line (a ring at 34 to 56 m,
  // its top the data's line of crowns), one mesh; each vertex its colour and its sun past the trees
  () => {
    const D = PICNIC_DATA, r = K.rng(61), pos = [], nrm = [], col = [], idx = [];
    const add = (p, n, c) => { pos.push(...p); nrm.push(...n); col.push(...c); return pos.length / 3 - 1; };
    const ico = new THREE.IcosahedronGeometry(1, 2), ip = ico.attributes.position.array, ni = ip.length / 3;
    for (const t of D.TREES) {
      const y0 = meadowY(t.x, t.z), top = t.h - t.r * 0.3, bark = [0.06, 0.045, 0.03];
      for (let k = 0; k < 3; k++) {   // the trunk: three rings of eight
        const ringAt = (y, rad) => [0, 1, 2, 3, 4, 5, 6, 7].map(q => { const a = q / 8 * 6.283; return add([t.x + rad * Math.cos(a), y, t.z + rad * Math.sin(a)], [Math.cos(a), 0, Math.sin(a)], [...bark, D.sunVisTrees(t.x + rad * Math.cos(a), y, t.z + rad * Math.sin(a))]); });
        const ya = y0 - 0.2 + (top - y0) * k / 3, yb = y0 - 0.2 + (top - y0) * (k + 1) / 3, a0 = ringAt(ya, t.tr * (1.15 - 0.15 * k)), a1 = ringAt(yb, t.tr * (1.0 - 0.15 * k));
        for (let q = 0; q < 8; q++) { const q1 = (q + 1) % 8; idx.push(a0[q], a1[q], a1[q1], a0[q], a1[q1], a0[q1]); }
      }
      for (let b = 0; b < 3; b++) {   // the crown: three lumpy balls
        const cr = t.r * (0.62 + 0.15 * r()), cx = t.x + t.r * 0.45 * (r() - 0.5), cy = t.h + t.r * 0.35 * (r() - 0.4), cz = t.z + t.r * 0.45 * (r() - 0.5), base = pos.length / 3;
        const leaf = [0.035 + 0.015 * r(), 0.07 + 0.02 * r(), 0.03];
        for (let i = 0; i < ni; i++) {
          const ux = ip[3 * i], uy = ip[3 * i + 1], uz = ip[3 * i + 2], lump = 1 + 0.16 * Math.sin(5.1 * ux + 3 * b) * Math.sin(4.3 * uy + 1.7) + 0.1 * Math.sin(7.7 * uz + b);
          const p = [cx + ux * cr * lump, cy + uy * cr * 0.85 * lump, cz + uz * cr * lump];
          add(p, [ux, uy, uz], [...leaf, D.sunVisTrees(p[0] + ux * 0.3, p[1] + uy * 0.3, p[2] + uz * 0.3)]);
        }
        const ix = ico.index ? ico.index.array : null;
        for (let i = 0; i < (ix ? ix.length : ni); i++) idx.push(base + (ix ? ix[i] : i));
      }
    }
    // the tree line: 256 columns round the ring; rows at the ground, two thirds up (bulging towards the centre) and the top
    const NA = 256, C = D.CENTRE, rows = [];
    for (let a = 0; a < NA; a++) {
      const az = a / NA * 2 * Math.PI - Math.PI, R0 = D.lineR(az), H = D.lineH(az), ca = Math.sin(az), sa = Math.cos(az), n = [-ca, 0, -sa];
      const leaf = [0.028 + 0.01 * r(), 0.05 + 0.02 * r(), 0.028];
      rows.push([
        add([R0 * ca, meadowY(R0 * ca, R0 * sa) - 0.5, R0 * sa], n, [...leaf, 1]),
        add([(R0 - 2.5) * ca, H * 0.6, (R0 - 2.5) * sa], [n[0] * 0.8, 0.4, n[2] * 0.8], [...leaf, 1]),
        add([(R0 - 0.5) * ca, H, (R0 - 0.5) * sa], [n[0] * 0.3, 0.95, n[2] * 0.3], [...leaf, 1]),
      ]);
    }
    for (let a = 0; a < NA; a++) {
      const p = rows[a], q = rows[(a + 1) % NA];
      for (let k = 0; k < 2; k++) idx.push(p[k], q[k + 1], q[k], p[k], p[k + 1], q[k + 1]);
    }
    ico.dispose();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeBoundingSphere();
    MEADOW.geo.park = g;
    MEADOW.geo.sky = new THREE.SphereGeometry(300, 24, 12);
    return true;
  },
];
SETS.meadow = function (K) {
  const { THREE } = K, D = PICNIC_DATA;
  const set = K.newSet('meadow'), G = MEADOW.geo, P = PLOOK;
  const mesh = (g, m, order, cull) => { const o = new THREE.Mesh(g, m); o.renderOrder = order; o.frustumCulled = cull !== false; set.group.add(o); return o; };
  // the grass: bent with the square of its height, swaying (two sines and a gust front), its normals pushed upwards (a
  // soft mat, not knife edges); root to tip in colour, the ground map's terms, blades glowing towards the sun
  const grass = mesh(G.grass, P.plMat(set, 'grass', { side: THREE.DoubleSide, vs: `
attribute vec4 aBlade, iP, iC;
varying vec3 vP, vV, vN;
varying vec4 vB, vC;
void main() {
  float c = cos(iP.z), s = sin(iP.z), press = iC.w;
  vec3 q = position;
  q = vec3(c * q.x - s * q.z, q.y * mix(0.3, 1.0, press), s * q.x + c * q.z) * iP.w;
  vec3 root = vec3(iP.x, 0.0, iP.y), p = root + q + plSway(root, aBlade.x, aBlade.z + 3.1 * iP.x + 2.3 * iP.y) * (iP.w * 9.0 * press);
  vec3 n = vec3(c * normal.x - s * normal.z, normal.y, s * normal.x + c * normal.z);
  vN = normalize(mix(normalize(n), vec3(0.0, 1.0, 0.0), 0.6));
  vP = p; vV = plCam() - p; vB = aBlade; vC = iC;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`, fs: `
varying vec3 vP, vV, vN;
varying vec4 vB, vC;
void main() {
  float h = vB.x;
  vec3 alb = mix(vec3(0.030, 0.045, 0.014), vec3(0.075, 0.15, 0.030), smoothstep(0.0, 0.5, h));
  alb = mix(alb, vec3(0.17, 0.24, 0.05), smoothstep(0.5, 1.0, h));
  alb = mix(alb, vec3(0.26, 0.21, 0.09), vB.w) * (0.75 + 0.5 * vC.x) * mix(0.7, 1.0, vC.w);
  float sun = mix(1.0, vC.y, uSw.z), ao = mix(1.0, vC.z * mix(0.45, 1.0, h), uSw.z);
  vec3 N = normalize(vN), V = normalize(vV);
  vec3 col = alb * (uSunCol * plWrap(dot(N, uSunDir), vec3(0.3)) * sun + plHemi(N, ao));
  if (uSw.w > 0.5) col += alb * uSunCol * plTrans(N, uSunDir, V, 0.002, vec3(0.9, 1.1, 0.3)) * sun * h * 1.5;
  gl_FragColor = vec4(plTone(col), uA);
}` }), 8, false);
  // the flowers: as the grass; the petals and leaves lit through from behind
  const plants = mesh(G.plants, P.plMat(set, 'plants', { side: THREE.DoubleSide, vs: `
attribute vec3 aCol;
attribute vec4 aSw;
varying vec3 vP, vV, vN, vCol;
varying vec4 vS;
void main() {
  vec3 p = position + plSway(position, aSw.x, aSw.y) * 0.8;
  vP = p; vV = plCam() - p; vN = normal; vCol = aCol; vS = aSw;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`, fs: `
varying vec3 vP, vV, vN, vCol;
varying vec4 vS;
void main() {
  vec3 N = normalize(vN), V = normalize(vV);
  N = dot(N, V) < 0.0 ? -N : N;
  float sun = mix(1.0, vS.z, uSw.z), ao = mix(1.0, vS.w * mix(0.6, 1.0, vS.x), uSw.z);
  vec3 col = vCol * (uSunCol * plWrap(dot(N, uSunDir), vec3(0.25)) * sun + plHemi(N, ao));
  if (uSw.w > 0.5) col += vCol * uSunCol * plTrans(N, uSunDir, V, 0.002, vec3(1.0)) * sun;
  gl_FragColor = vec4(plTone(col), uA);
}` }), 7);
  // the ground: the noise twice (the second turned and warped by the first), soil and thatch under the blades near the
  // centre, a mown lawn with faint stripes further out, the ground map inside 4 m and the trees' shade beyond
  const ground = mesh(G.ground, P.plMat(set, 'ground', { vs: `
attribute vec2 aShade;
varying vec3 vP, vV;
varying vec2 vShade;
void main() {
  vP = position; vV = plCam() - position; vShade = aShade;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`, fs: `
uniform sampler2D uShadeG;
uniform vec4 uShadeGBox;
varying vec3 vP, vV;
varying vec2 vShade;
void main() {
  vec2 st = (vP.xz - uShadeGBox.xy) * uShadeGBox.zw, e2 = min(st, 1.0 - st);
  float wm = smoothstep(0.0, 0.08, min(e2.x, e2.y));
  vec4 sh = texture2D(uShadeG, clamp(st, 0.0, 1.0));
  float sun = mix(1.0, mix(vShade.x, sh.r, wm), uSw.z), ao = mix(1.0, mix(1.0, sh.g, wm), uSw.z), press = mix(1.0, sh.b, wm);
  vec4 n = plN2(vP.xz * 0.21);
  float d = length(vP.xz - vec2(${D.CENTRE[0].toFixed(3)}, ${D.CENTRE[2].toFixed(3)}));
  vec3 thatch = mix(vec3(0.050, 0.045, 0.022), vec3(0.075, 0.090, 0.030), n.g);
  vec3 lawn = mix(vec3(0.050, 0.10, 0.026), vec3(0.085, 0.14, 0.040), n.g) * (1.0 + 0.06 * sin(vP.x * 1.9 + vP.z * 0.8));
  vec3 alb = mix(thatch, lawn, smoothstep(2.4, 3.6, d)) * (0.8 + 0.4 * n.b) * mix(0.7, 1.0, press);
  vec3 col = alb * (uSunCol * uSunDir.y * sun + plHemi(vec3(0.0, 1.0, 0.0), ao));
  gl_FragColor = vec4(plTone(col), uA);
}` }), 9);
  // the park: dark cool green, a warm rim on the sun's side, haze towards the sky with distance
  const park = mesh(G.park, P.plMat(set, 'park', { vs: `
attribute vec4 aCol;
varying vec3 vV, vN;
varying vec4 vC;
void main() {
  vV = plCam() - position; vN = normal; vC = aCol;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`, fs: `
varying vec3 vV, vN;
varying vec4 vC;
void main() {
  vec3 N = normalize(vN), V = normalize(vV);
  float nl = dot(N, uSunDir), sun = mix(1.0, vC.a, uSw.z);
  vec3 col = vC.rgb * (uSunCol * plWrap(nl, vec3(0.2)) * sun * 0.8 + plHemi(N, 1.0) * 0.8);
  col += vC.rgb * uSunCol * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0) * max(nl + 0.3, 0.0) * 0.6 * sun;
  col = mix(col, uHorCool * 0.75, (1.0 - exp(-length(vV) / 140.0)) * 0.6);
  gl_FragColor = vec4(plTone(col), uA);
}` }), 10);
  // the sky: the same function the reflections read (plSky), the sun's disc and glow; last, behind everything
  const sky = mesh(G.sky, P.plMat(set, 'sky', { side: THREE.BackSide, vs: `
varying vec3 vV;
void main() {
  vV = position - plCam();
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`, fs: `
varying vec3 vV;
void main() {
  vec3 R = normalize(vV);
  gl_FragColor = vec4(plTone(mix(uGndCol * 0.6, plSky(R, 0.014), smoothstep(-0.02, 0.01, R.y))), uA);
}` }), 11, false);
  const nearN = G.ground.userData.near, allN = G.ground.index.count, nG = D.GRASS.n;
  return Object.assign(set, {
    params: { meadow_a: 1 },
    update(S, t) {
      const sw = PLOOK.tick(t);
      G.grass.instanceCount = Math.round(nG * sw.grass);
      grass.visible = sw.grass > 0;
      G.ground.setDrawRange(0, sw.far ? allN : nearN);
      park.visible = !!sw.far;
      // (no sky in AR: the room shows above the trees; decision 2a)
      sky.visible = !!sw.far && !(typeof XR !== 'undefined' && XR.on && XR.mode === 'immersive-ar');
    },
    // (the label's point: the middle of the blanket's near edge, where the tufts lie pressed flat, seen from the seat and
    // from the page's view in the grass)
    anchors: { edge: [D.BLANKET.c[0], 0.02, D.BLANKET.c[1] + D.BLANKET.d / 2 + 0.03] },
    labels: [],
    // the page's views: standing at the seat (eye 1.6 m), kneeling beside the face (0.55 m from it), in the grass (0.25 m
    // up, across the blanket's edge); never turned (no spin: the sets keep the scene's frame)
    cam: { default: [9.5, 43.6, 2.10, -0.25, 0.15, -1.5], kneel: [23, 52, 0.55, -0.54, 0.27, -1.31], grass: [29, 6, 1.45, -0.40, 0.12, -1.45] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Standing'], ['kneel', 'Kneeling'], ['grass', 'In the grass']] }],
    explore() { return { rug_a: 1, person_a: 1 }; },
  });
};
// the load's prep before the set is made: PLOOK's jobs (scene.bin, the noise, the tiles, the shade maps), then the meadow's
SETS.meadow.prep = ms => PLOOK.prep(ms, MEADOW_JOBS);
