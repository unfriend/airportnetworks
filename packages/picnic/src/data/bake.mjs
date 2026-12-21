// The bakes (our own code), worked out once over the BVH of every hero mesh with the ground's plane: per vertex the
// ambient occlusion (64 cosine-weighted rays, reach 0.25 m), the sun's visibility (16 rays in a 2 degree cone, times the
// trees' shade), the thickness (a ray inwards to where it leaves, 0 to 3 cm) and the curvature (the field's Laplacian);
// for the skin, the occlusion of one body part by another as discs along the parts' axes (their brood idea, our
// constants), the largest taken and multiplied into the occlusion. Then the two shade maps: the blanket's (sun, contact
// occlusion, the bottle's green caustic) and the ground's (sun with the trees' shade, contact occlusion, the grass's
// pressure: smooth stamps (1 - r^2)^2 along the blanket's edge, multiplied in).
import { rng } from './sdf.mjs';

const AO_REACH = 0.25;
// directions over a hemisphere about z (cosine-weighted, stratified: a Fibonacci spiral over the disc lifted up)
function hemi(n) {
  const out = new Float64Array(n * 3), ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) { const r = Math.sqrt((i + 0.5) / n), a = i * ga; out.set([r * Math.cos(a), r * Math.sin(a), Math.sqrt(Math.max(0, 1 - r * r))], 3 * i); }
  return out;
}
function cone(n, deg) {
  const out = new Float64Array(n * 3), ga = Math.PI * (3 - Math.sqrt(5)), c = Math.tan(deg * Math.PI / 180);
  for (let i = 0; i < n; i++) { const r = c * Math.sqrt((i + 0.5) / n), a = i * ga; const l = Math.hypot(r, 1); out.set([r * Math.cos(a) / l, r * Math.sin(a) / l, 1 / l], 3 * i); }
  return out;
}
// a frame about n (t, b, n), turned by a per-point angle so neighbours' rays differ
function frame(n, ang) {
  const a = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  let t = [a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]]; const tl = Math.hypot(...t); t = t.map(v => v / tl);
  const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
  const c = Math.cos(ang), s = Math.sin(ang);
  return [[t[0] * c + b[0] * s, t[1] * c + b[1] * s, t[2] * c + b[2] * s], [b[0] * c - t[0] * s, b[1] * c - t[1] * s, b[2] * c - t[2] * s], n];
}
const H64 = hemi(64), H24 = hemi(24), H16 = hemi(16), C16 = cone(16, 2), C8 = cone(8, 2);
function aoAt(bvh, p, n, dirs, ang, reach = AO_REACH) {
  const [t, b] = frame(n, ang), k = dirs.length / 3;
  let occ = 0;
  const ox = p[0] + n[0] * 0.0012, oy = p[1] + n[1] * 0.0012, oz = p[2] + n[2] * 0.0012;
  for (let i = 0; i < k; i++) {
    const x = dirs[3 * i], y = dirs[3 * i + 1], z = dirs[3 * i + 2];
    const dx = t[0] * x + b[0] * y + n[0] * z, dy = t[1] * x + b[1] * y + n[1] * z, dz = t[2] * x + b[2] * y + n[2] * z;
    let hit = bvh.nearT(ox, oy, oz, dx, dy, dz, reach);
    if (dy < 0) { const g = -oy / dy; if (g > 0 && g < hit) hit = g; }
    if (hit < reach) { const q = hit / reach; occ += 1 - q * q; }
  }
  return 1 - occ / k;
}
function sunAt(bvh, p, n, D, dirs, ang) {
  const s = D.SUN.dir, [t, b] = frame(s, ang), k = dirs.length / 3;
  let vis = 0;
  const ox = p[0] + n[0] * 0.0015, oy = p[1] + n[1] * 0.0015, oz = p[2] + n[2] * 0.0015;
  for (let i = 0; i < k; i++) {
    const x = dirs[3 * i], y = dirs[3 * i + 1], z = dirs[3 * i + 2];
    const dx = t[0] * x + b[0] * y + s[0] * z, dy = t[1] * x + b[1] * y + s[1] * z, dz = t[2] * x + b[2] * y + s[2] * z;
    if (!bvh.occluded(ox, oy, oz, dx, dy, dz, 50)) vis++;
  }
  return vis / k * D.sunVisTrees(p[0], p[1], p[2]);
}
// per vertex: [ao, sun, thickness, curvature] in 0..1 (an RGBA8 array); field: the fine field for the curvature, or null
// (flat: 0.5); discs: [[centre, radius]] for the skin's disc occlusion, or null
export function vertexBakes(mesh, bvh, D, field, discs, seed = 1) {
  const n = mesh.pos.length / 3, out = new Uint8Array(n * 4), R = rng(seed);
  const b8 = v => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let i = 0; i < n; i++) {
    const p = [mesh.pos[3 * i], mesh.pos[3 * i + 1], mesh.pos[3 * i + 2]], nn = [mesh.nrm[3 * i], mesh.nrm[3 * i + 1], mesh.nrm[3 * i + 2]];
    let ao = aoAt(bvh, p, nn, H64, R() * 6.283);
    if (discs) {
      let worst = 0;
      for (const [c, r] of discs) {
        const lx = c[0] - p[0], ly = c[1] - p[1], lz = c[2] - p[2], d = Math.hypot(lx, ly, lz);
        if (d < r + 0.02) continue;   // (the vertex's own part)
        const cosT = (lx * nn[0] + ly * nn[1] + lz * nn[2]) / d;
        if (cosT <= 0) continue;
        const occ = (r / d) * (r / d) * cosT;
        if (occ > worst) worst = occ;
      }
      ao *= 1 - 0.55 * Math.min(1, worst * 1.6);
    }
    const sun = sunAt(bvh, p, nn, D, C16, R() * 6.283);
    // the thickness: inwards to where the ray leaves the solid (thin: ears, fingers, nostrils)
    const tin = bvh.nearT(p[0] - nn[0] * 0.0006, p[1] - nn[1] * 0.0006, p[2] - nn[2] * 0.0006, -nn[0], -nn[1], -nn[2], 0.03);
    const thick = Math.min(1, tin / 0.03);
    let curv = 0.5;
    if (field) {
      const h = 0.003, [x, y, z] = p, f0 = field(x, y, z);
      const lap = (field(x + h, y, z) + field(x - h, y, z) + field(x, y + h, z) + field(x, y - h, z) + field(x, y, z + h) + field(x, y, z - h) - 6 * f0) / (h * h);
      curv = 0.5 + 0.01 * lap / 2;
    }
    out[4 * i] = b8(ao); out[4 * i + 1] = b8(sun); out[4 * i + 2] = b8(thick); out[4 * i + 3] = b8(curv);
  }
  return out;
}
// the blanket's map over its rest rectangle: at each texel the blanket's own surface (place: rest (x, z) -> point); RGBA:
// sun, contact occlusion, the bottle's caustic, 1
export function blanketMap(bvh, D, place) {
  const M = D.MAPS.blanket, [W, Hh] = M.n, out = new Uint8Array(W * Hh * 4), R = rng(5), s = D.SUN.dir;
  const sh = Math.hypot(s[0], s[2]), ex = -s[0] / sh, ez = -s[2] / sh, b = D.THINGS.bottle;   // (the shadow's way along the ground)
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const x = M.x0 + (i + 0.5) / W * M.w, z = M.z0 + (j + 0.5) / Hh * M.d, q = place(x, z), p = [x, q.p[1] + 0.0008, z];
    let sun = 1, ao = 1;
    if (!q.flap) { ao = aoAt(bvh, p, [0, 1, 0], H24, R() * 6.283); sun = sunAt(bvh, p, [0, 1, 0], D, C8, R() * 6.283); }
    // the bottle's green caustic: light gathered by the glass into its shadow, a little way behind it
    const dx = x - b.at[0], dz = z - b.at[1], al = dx * ex + dz * ez, ac = -dx * ez + dz * ex;
    const ca = Math.exp(-(((al - 0.12) / 0.06) ** 2) - (ac / 0.016) ** 2) * 0.9;
    const k = 4 * (j * W + i);
    out[k] = Math.round(sun * 255); out[k + 1] = Math.round(ao * 255); out[k + 2] = Math.round(ca * 255); out[k + 3] = 255;
  }
  return out;
}
// the ground's map, 8 x 8 m about the scene's centre: sun (the heroes' shadows near them, the trees' everywhere),
// contact occlusion near the heroes, the grass's pressure along the blanket's edge; near(x, z): whether a hero is within
// reach (rays are cast only there)
export function groundMap(bvh, D, near, shadowNear) {
  const M = D.MAPS.ground, [W, Hh] = M.n, out = new Uint8Array(W * Hh * 4), R = rng(9), B = D.BLANKET;
  const bx0 = B.c[0] - B.w / 2, bx1 = B.c[0] + B.w / 2, bz0 = B.c[1] - B.d / 2, bz1 = B.c[1] + B.d / 2;
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const x = M.x0 + (i + 0.5) / W * M.w, z = M.z0 + (j + 0.5) / Hh * M.d, p = [x, 0.002, z];
    let sun = D.sunVisTrees(x, 0.02, z), ao = 1;
    if (shadowNear(x, z) && sun > 0.01) sun *= sunAt(bvh, p, [0, 1, 0], { SUN: D.SUN, sunVisTrees: () => 1 }, C8, R() * 6.283);
    if (near(x, z)) ao = aoAt(bvh, p, [0, 1, 0], H16, R() * 6.283);
    // the pressure: flat under the blanket, pressed along its edge (stamps (1 - r^2)^2 of 6 cm)
    const ox = Math.max(bx0 - x, 0, x - bx1), oz = Math.max(bz0 - z, 0, z - bz1), e = Math.hypot(ox, oz), inside = x > bx0 && x < bx1 && z > bz0 && z < bz1;
    const r = e / 0.06, stamp = r < 1 ? (1 - r * r) ** 2 : 0, press = inside ? 0 : 1 - 0.9 * stamp;
    const k = 4 * (j * W + i);
    out[k] = Math.round(sun * 255); out[k + 1] = Math.round(ao * 255); out[k + 2] = Math.round(press * 255); out[k + 3] = 255;
  }
  return out;
}
// a small blur (the rays' noise), keeping the alpha
export function blur(map, W, Hh, chans = [0, 1]) {
  const src = Uint8Array.from(map);
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) for (const c of chans) {
    let s = 0, w = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= Hh) continue; const k = (a === 0 ? 2 : 1) * (b === 0 ? 2 : 1); s += src[4 * (y * W + x) + c] * k; w += k; }
    map[4 * (j * W + i) + c] = Math.round(s / w);
  }
  return map;
}
