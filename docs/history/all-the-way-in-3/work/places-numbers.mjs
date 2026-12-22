// All the way in 3: the numbers behind places.js (part of 01-look-and-base.md, section 2). B1b turns them into PL; nobody else copies them (B1a's src/stubs/places.js holds until then).
// Where a line says "dive", B1b takes the value from packages/dive/src/sets unchanged. m unless a line says otherwise.

// ---- outdoors (02): metres east, north of the spot DGR.spot 48.21550, 16.39464 -------------------------------------------
export const GEO = {
  fromDive: ['GEO.ref', 'dgeoAxes', 'dgeoRegion', 'dgeoCity', 'DGEO.gy', 'cityGy', 'DGR', 'DPARK.axle'],
  wheel: [86, 122], wheelAxle: 215, meadow: { at: [12, -55], r: 200 }, solitary: [-16, 18],
  flat: 4500, realFrom: 7000,                                   // ground flat within, real heights (PL.ground) from
  exag: { from: 12000, to: 60000, k: [1, 2] },                  // PL.exag: smoothstep, metres from Vienna
  ring: { half: 28.5, points: [[-1745, 122], [-2398, -200], [-2501, -478], [-2642, -801], [-2568, -1145], [-2272, -1279], [-1916, -1445], [-1456, -1634], [-1197, -1279], [-1085, -967], [-848, -667], [-819, -423]] },
  avenueFrom: 150,                                              // its trees begin this far along dive's line
  north: { shiftEast: 750 },                                    // the towers over the river
  danube: { half: 175, newHalf: 100, meander: 300, meanderFrom: 12000 },   // Natural Earth's points, Catmull-Rom, seeded meanders beyond 12 km
  lane: { bearing: [145, 215], r: 60, high: 0.35 },             // PL.lane: Infinity outside it
  blanket: { head: 315, size: [2.0, 1.6], gy: 'dive DGR.bodyGy' },
};

// ---- the body (03): dive's frame P, x to the person's left, y to the crown, z up; a left of the midline, h over the soles -----
export const BODY = {
  P: (a, h, z) => [a + 0.030, h - 0.877, z],
  Fo: [-0.0330, 0.2450, 0.0857], C: [-0.0330, 0.2450, 0.0217], Rd: 0.070, domeExact: 0.032, domeEase: 0.050,
  blanketTop: -0.125, lobule0: [-0.0330, 0.2450, 0.0857],                    // lobule0 = Fo = C + Rd - 6 x size_lobule, so it moves with Fo
  stations: [[1.46, .056, -.015, -.112], [1.386, .120, .052, -.120], [1.33, .134, .085, -.125], [1.238, .134, .104, -.125], [1.20, .137, .113, -.118], [1.122, .143, .124, -.100],
    [1.029, .143, .095, -.102], [.985, .150, .088, -.112], [.90, .166, .078, -.125], [.83, .160, .050, -.120]],   // h, half breadth, front z, back z
  exponent: h => h > 1.09 ? 2.6 : h < 1.03 ? 2.2 : 2.2 + 0.4 * (h - 1.03) / 0.06,
  right: { shoulder: [-.172, 1.370, -.045], elbow: [-.240, 1.053, -.070], wrist: [-.275, .800, -.085], hip: [-.088, .877, -.030], knee: [-.115, .470, -.045], ankle: [-.135, .070, -.075] },
  left: { shoulder: [.165, 1.385, -.040], elbow: [.400, 1.605, -.075], wrist: [.165, 1.700, -.085], hip: [.088, .877, -.030], knee: [.235, .500, -.070], ankle: [.175, .107, -.085] },
  head: { ears: [0, 1.572, .030], turnRight: 35, chinDown: 18 },
  wall: { skin: 2, fatUpper: 7, sheet: 0.5, fatLower: 4.5, sheath: 0.8, muscle: 9.2, deepFat: 2.5, lining: 0.5 },   // mm over the focus: 27 in all
  rim: { bearing: [315, 0, 45, 90, 135], skin: [56, 60, 64, 67, 70], fat: [49, 52, 55, 58, 61], muscle: [41, 43, 46, 48, 49], lining: [34, 35, 38, 37, 36],   // mm from the focus axis, periodic cubic between
    liningLow: { bearing: [180, 225, 270], mm: 38 },            // three more points of the lining's curve; the other layers end at low() there
    stands: [290, 155], low: r => 5 + 0.15 * (r - 38) },        // mm over the focus on the low side
  arch: { bearing: [290, 45], overMuscle: [5, 8], oval: [15, 8] },   // the drawn rib arch over the window: centre line, mm outside the muscle's rim; the oval's width lies along the radius
};
export function skin(x, y) {                                    // the front of the trunk: PL.body.skin
  const h = y + .877, a = x - .030, T = BODY.stations; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++;
  let f = Math.min(1, Math.max(0, (T[i][0] - h) / (T[i][0] - T[i + 1][0]))); f = f * f * (3 - 2 * f);
  const [w, fr, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f), q = Math.abs(a) / w, n = BODY.exponent(h);
  return q < 1 ? (fr + b) / 2 + (fr - b) / 2 * Math.pow(1 - Math.pow(q, n), 1 / n) : NaN;
}

// ---- the lobules (03, 3.11): layout.mjs writes places-data.js from this ------------------------------------------------------
export const LOB = {
  fromDive: ['DLOB', 'lobule0', 'the 1 mm lattice'],
  jitter: { ours: 0, neighbours: 16e-6, next: 210e-6, rest: 280e-6 }, seed: 'the first of seeds 1 to 6 whose plan passes: ours six-sided, no corner off by more than 37 µm',
  reach: 0.013,                                                 // lobules about the focus: what level 1 needs
  corners: { bare: 1 / 4, large: 1 / 9, scale: [.7, 1.5], double: 1 / 3 },   // vessel groups; the three nearest ours are plain
  veins: { every: 5e-3, d: [4e-4, 8e-4] },
  channels: { apart: 38e-6, trunks: 7, branches: 28, cross: [60e-6, 90e-6], own: [-19.07e-6, 19.07e-6] },   // flow lines from corners and border to the vein; each point carries its length from the border
  cells: { every: 25e-6, jitter: [.12, .06], gap: .35e-6, round: 2.2e-6 },   // plate seeds; our cell's exact, its outline is PL.lob.own
  width: Z => Math.max(10e-6, 8 / 370 * Math.pow(10, Z) / 2),   // m: true, or 8 px
};

// ---- one cell (04, 3), µm from the focus ---------------------------------------------------------------------------------------
export const CELL = {
  at: [-2.9, -7.7, 0], box: [12.5, 12.5, 14.07], nucleus: { at: [-2.9, -2.5, 0], r: 4 }, cut: 2.27,       // box: half sizes
  channels: [{ z: -19.07 }, { z: 19.07 }],                      // centre lines of the two blood channels along x, 10 wide
  walls: { thick: 0.3, foot: plane => Math.min(2.0, plane - 0.6), outside: 0.05 },   // S6's walls round our cell; plane: its height over the focus, µm
  kinds: { short: [.75, 1.1, .30], bean: [.80, 1.8, .45], long: [.70, 2.5, .25] },   // width, length, share
  loaves: [['bean', [2.6, 1.7, 2.6], [-.9, .1, .4]], ['long', [-.8, 1.0, 3.0], [.95, 0, -.3]], ['short', [2.4, .4, 1.6], [.3, .2, .9]]],
};

// ---- the nucleus (04, 4), m from the focus; the rest of PL.nuc is dive's DNUC and dnucTerr --------------------------------------
export const NUC = { heroPore: [0.22e-6, 0.045e-6, -0.04e-6] };

// ---- the slab, functions of Z (01, section 2), view units over the focus; u: metres a unit; PL.slab -------------------------------------
const ramp = (Z, a, b) => { const x = Math.min(1, Math.max(0, (a - Z) / (a - b))); return x * x * (3 - 2 * x); };
export const slab = Z => {
  const u = Math.pow(10, Z) / 2, plane = 0.4, cut = Math.min(plane, 2.27e-6 / u);
  const lid = plane + (cut - plane) * ramp(Z, -4.1, -4.4);
  const depth = Math.min(1.6e-6 / u * ramp(Z, -4.35, -4.65), 1.1);   // 1.1 units from Z -5.54 on
  return { cut, lid, tide: cut - depth };
};

// ---- the thread (04, 5), nm from the focus, s in letters --------------------------------------------------------------------------
export const DNA = {
  rise: 0.34, turn: 10.5, R: 60, bare: [-120, 50],
  arc: s => { const a = s * 0.34 / 60; return { p: [60 * Math.sin(a), -60 * (1 - Math.cos(a)), 0], T: [Math.cos(a), -Math.sin(a), 0], N: [-Math.sin(a), -Math.cos(a), 0] }; },
  spools: [{ s: [50, 197], at: [20.2, -4.4, -3.9], turnedFromBelow: 75, towards: 'behind' }, { s: [-267, -120], at: [-39.2, -17.7, 3.2], turnedFromBelow: 45, towards: 'front' }],
  // the path on a spool is the crystal's 147 middles (1KX5) joined tangent to tangent: nuc.py and place.py beside this file
  reader: { at: [-12, -9, -30], from: 197, letters: 108, minBend: 17 },
  // beyond the reader and beyond letter -267: straight on for 60 letters; S9's tangle takes over from there
};
