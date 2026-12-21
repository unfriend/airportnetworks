// The scene's numbers, one constant shared by the story and the generator (src/data/gen_scene.mjs reads this file in
// Node): the frame (metres, the floor point under the seat, +y up, -z ahead), the light, the blanket, the person's frame,
// the picnic things, the near trees and the tree line, the grass and the flowers, the two shade maps' boxes. Nothing here
// is anyone's data: every number is our own choice. The sun's visibility through the trees (sunVisTrees) is worked out
// here once, as a function: the generator bakes it into the shade maps and the person, the story writes it into the far
// ground's vertices (beyond the ground map) and the park's.
const PICNIC_DATA = (() => {
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  // the light: one low evening sun (about 21 degrees up, about 50 degrees left of ahead), a cool sky and a warm bounce
  const SUN = { dir: norm([-0.70, 0.36, -0.62]), col: [1.0, 0.78, 0.52], I: 3.0 };
  const SKY = { sky: [0.30 * 0.8, 0.42 * 0.8, 0.65 * 0.8], gnd: [0.30 * 0.5, 0.26 * 0.5, 0.14 * 0.5],
    zenith: [0.20, 0.32, 0.55], horizon: [0.95, 0.70, 0.45], cool: [0.55, 0.62, 0.72] };
  // the scene's centre: the person's chest, on the floor; grass and its edge are measured from here, never from the camera
  const CENTRE = [-0.25, 0, -1.5];
  // the blanket: 2.0 x 1.6 m, its long side across the view, 1.5 m ahead and 0.2 m left; its top on a 1.6 cm grass layer
  const BLANKET = { c: [-0.2, -1.5], w: 2.0, d: 1.6, y: 0.016, grid: [96, 76] };
  // the person's frame: the chest point on the floor, the body's axis u (feet to head: the head to the front-left, about
  // 30 degrees across the view), the person's right R and up; the head turned 15 degrees to their right (towards the seat)
  const u = norm([-0.866, 0, 0.5]), R = [u[2] * 1 - 0, 0, -u[0]];   // (R = up x u)
  const PERSON = { chest: [CENTRE[0], 0, CENTRE[2]], u, R, up: [0, 1, 0], turn: 15, height: 1.70, back: 0.008 };
  // body-local (a along u from the chest, r along R, n up) to the scene's frame
  const toWorld = (a, r, n) => [PERSON.chest[0] + a * u[0] + r * R[0], n, PERSON.chest[2] + a * u[2] + r * R[2]];
  // the picnic things on the blanket (scene frame: x, z, and a turn in degrees); the sunglasses are on the face
  const THINGS = {
    basket: { at: [-0.86, -2.02], yaw: 18, size: [0.42, 0.24, 0.30] },
    bottle: { at: [-0.50, -2.12], h: 0.30, r: 0.036 },
    apples: [{ at: [-0.26, -2.10], r: 0.040 }, { at: [-0.16, -2.19], r: 0.038 }],
    mug: { at: [0.16, -2.14], r: 0.042, h: 0.09 },
    book: { at: [0.40, -0.98], yaw: -24, size: [0.13, 0.20, 0.022] },
  };
  // the shade maps: the ground's 8 x 8 m about the scene's centre (512 x 512, 1.6 cm a texel); the blanket's over its rest
  // rectangle (512 x 410, about 4 mm a texel)
  const MAPS = {
    ground: { x0: CENTRE[0] - 4, z0: CENTRE[2] - 4, w: 8, d: 8, n: [512, 512] },
    blanket: { x0: BLANKET.c[0] - BLANKET.w / 2, z0: BLANKET.c[1] - BLANKET.d / 2, w: BLANKET.w, d: BLANKET.d, n: [512, 410] },
  };
  // The pool of sun: the evening sun stands low behind a tall stand of trees in the tree line, and comes through one gap
  // in it (a stripe of light along the sun's way, about 3.8 m wide); two near trees upstream cut the stripe beyond the
  // blanket, so the light is a pool about 3.5 m across. e is the sun's way along the ground (from the scene towards it),
  // GAP the gap's azimuth as seen from the seat
  const dh0 = Math.hypot(SUN.dir[0], SUN.dir[2]), E = [SUN.dir[0] / dh0, SUN.dir[2] / dh0], TAN = SUN.dir[1] / dh0;
  const LINE = { r0: 34, r1: 56, h0: 8, wall: 24, sector: 0.6, gapR: 40, gapW: 3.8, gapH: 13.9 };
  const GAP = Math.atan2(CENTRE[0] + LINE.gapR * E[0], CENTRE[2] + LINE.gapR * E[1]);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // the ring's distance and its top's height by azimuth (atan2(x, z)): crowns as a sum of sines, the tall stand in the
  // sun's sector, the gap in it
  const lineR = az => { const w = Math.max(0, Math.cos(wrap(az - GAP) / LINE.sector * Math.PI / 2)); return LINE.gapR * w * w + (1 - w * w) * (LINE.r0 + (LINE.r1 - LINE.r0) * (0.5 + 0.28 * Math.sin(2 * az + 0.7) + 0.22 * Math.sin(5 * az + 2.1))); };
  const lineH = az => {
    const da = Math.abs(wrap(az - GAP)), w = da < LINE.sector ? Math.cos(da / LINE.sector * Math.PI / 2) : 0, gw = LINE.gapW / 2 / LINE.gapR;
    const crowns = 1 + 0.18 * Math.sin(3 * az + 1.3) + 0.10 * Math.sin(11 * az + 0.4) + 0.07 * Math.sin(23 * az + 2.9) + 0.05 * Math.sin(41 * az);
    const h = (LINE.h0 + (LINE.wall - LINE.h0) * Math.min(1, 1.6 * w)) * crowns;
    const g = 1 - Math.min(1, Math.max(0, (da - gw) / (0.35 * gw)));
    return h + (LINE.gapH - h) * g * g * (3 - 2 * g);
  };
  // the near trees (trunks at least 6 m out, crowns above 3.5 m): x, z of the trunk, the crown's centre height and radius,
  // the trunk's radius; the first two upstream either side of the stripe (their shadows close the pool beyond the blanket)
  const P = [E[1], -E[0]], at = (s, p) => [CENTRE[0] + s * E[0] + p * P[0], CENTRE[2] + s * E[1] + p * P[1]];
  const TREES = [[9.2, 2.9, 7.0, 3.3, 0.24], [9.6, -3.0, 7.4, 3.4, 0.26], [-5.5, 7.5, 7.2, 3.2, 0.22], [2, -9.5, 6.9, 3.0, 0.2]]
    .map(([s, p, h, r, tr]) => { const q = at(s, p); return { x: q[0], z: q[1], h, r, tr }; });
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // how much of the sun a point (x, y, z) sees past the trees (1 all, 0 none), soft: each crown a ball whose shade grows
  // from its rim to 0.85 at its core (leaves let some through), each trunk a post, the tree line's top as its crowns
  function sunVisTrees(x, y, z) {
    const d = SUN.dir;
    let v = 1;
    for (const t of TREES) {
      // the crown: the sun's ray from the point passes the ball's centre at distance q
      const cx = t.x - x, cy = t.h - y, cz = t.z - z, s = cx * d[0] + cy * d[1] + cz * d[2];
      if (s > 0) {
        const q = Math.sqrt(Math.max(0, cx * cx + cy * cy + cz * cz - s * s));
        v *= 1 - 0.85 * (1 - sstep(t.r * 0.72, t.r * 1.02, q));
      }
      // the trunk, up to the crown's underside: where the ray passes its axis, at which height
      const hx = t.x - x, hz = t.z - z, dh = Math.hypot(d[0], d[2]), sh = (hx * d[0] + hz * d[2]) / dh;
      if (sh > 0) {
        const lat = Math.abs(hx * d[2] - hz * d[0]) / dh, yAt = y + sh * d[1] / dh;
        if (yAt < t.h - t.r * 0.6) v *= 1 - 0.9 * (1 - sstep(t.tr * 0.7, t.tr * 1.6, lat));
      }
    }
    // the tree line: where the ray crosses the ring, below the line's top
    const dh = dh0, ex = E[0], ez = E[1], pe = x * ex + z * ez;
    const az = Math.atan2(ex, ez), rr = lineR(az), tt = -pe + Math.sqrt(Math.max(0, pe * pe - x * x - z * z + rr * rr));
    const ax = x + tt * ex, azz = z + tt * ez, a2 = Math.atan2(ax, azz);
    v *= sstep(-0.6, 0.6, y + tt * TAN - lineH(a2));
    return v;
  }
  // the grass: tufts round the scene's centre, none under the blanket, shrinking to nothing at a ragged edge
  const GRASS = { n: 2400, r: 3.5, rIn: 3.0, blades: 4, h: [0.06, 0.14], seed: 11, press: 0.03 };
  const PLANTS = { daisies: 80, clover: 20, seed: 23, r: 3.0 };
  // the motion: breathing (period, in-share, chest and belly reach) and the gusts (speed along the wind)
  const MOTION = { breath: { T: 4.6, inn: 0.4, chest: 0.004, belly: 0.006 }, wind: { dir: [0.8, 0, 0.6], speed: 0.8 } };
  const facts = { tufts: GRASS.n };
  return { SUN, SKY, CENTRE, BLANKET, PERSON, toWorld, THINGS, MAPS, TREES, LINE, GAP, lineR, lineH, sunVisTrees, GRASS, PLANTS, MOTION, facts };
})();
if (typeof module !== 'undefined') module.exports = PICNIC_DATA;
