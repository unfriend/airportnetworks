// The lobule (WP6; src/SPEC.md sections 2 to 5, bands 7 "Lobules" and 8 "Among the cells"): one lobule of the liver and
// its neighbours as the section plane cuts them, painted by one analytic function of the position (no photograph, no
// stain: the colours are ours). From afar it is the liver's own honeycomb (liver.js's cut face, the same lattice and the
// same colours, so the hand-over is not seen); as a lobule grows past about 150 px its plates of cells come in: single
// rows of liver cells (size_hepatocyte) running like spokes from the central vein, the plates branching as they go out,
// sinusoids (FACTS sinusoid) between them with red blood cells (FACTS rbc) drifting towards the central vein, a Kupffer
// cell now and then on a sinusoid's wall; each cell with its nucleus where the plane cuts it, its mitochondria and a
// grain of glycogen once they are a few pixels. The same function places our cell (DLOB: one cell in a plate, about a
// third of the way out), and cell.js draws that cell's inside from the moment the plane comes into it, through a hole
// in this face (a second material, the only one here that discards).
//   Frame: one unit is size_lobule / 2 (the hexagon's inradius), axes the content's (liver.js's child.q is the identity),
// the origin on the central vein's axis, DBODY.Dl under the liver's capsule (liver.js). The hexagon has flat sides to +x
// and -x and corners to +z and -z, as liver.js's lattice. Child: our cell, its middle DLOB.RC out along +x and DLOB.YC
// up, its frame the lobule's (cell.js).
//   Illustrative (src/SPEC.md section 9): the neat hexagon (human lobules have no walls), the plates' count and branching,
// the cells' arrangement in rows and layers, the red cells' speed (a calm 6 µm a second: blood runs about thirty times
// faster), the Kupffer cells' places, the triads' layout (liver.js's), every colour.

// Our cell and the plates (µm unless named), from FACTS where FACTS has the number; shared with cell.js
const DLOB = (() => {
  const um = 1e6, LOB = ZF('size_lobule') * um, HEP = ZF('size_hepatocyte') * um, cl = x => Math.min(1, Math.max(0, x));
  const U = LOB / 2, Uc = HEP / 2, R0 = 0.074 * LOB, CV = 0.065 * LOB, N0 = 14, WS = ZF('sinusoid') * um, GROW = 40, SPLIT = 42;
  const CR = HEP, CY = HEP, RC = 0.34 * LOB, YC = 0.32 * LOB;
  // the plates: N0 at the vein's wall, doubling at R0 2^g (g 0 to 3); a newly born sinusoid opens over GROW µm
  const GC = Math.min(3, Math.max(0, Math.floor(Math.log2(RC / R0)))), N = N0 * Math.pow(2, GC), rg = R0 * Math.pow(2, GC);
  const arc = 2 * Math.PI * RC / N, wl = WS, wr = GC > 0 ? WS * cl((RC - rg) / GROW) : WS;
  const cw = arc - (wl + wr) / 2, tc = (wl / 2 + arc - wr / 2) / 2;
  const frac = x => x - Math.floor(x);
  const OPC = frac((RC - CR / 2 - R0) / CR), IC = Math.floor((RC - R0) / CR - OPC), OVC = frac((YC - CY / 2) / CY);
  // our cell: a box, BX radially, BZ across the plate, BY up (half sizes); its nucleus NY cell units over its middle
  const BX = CR / 2, BY = CY / 2, BZ = cw / 2, NY = 0.42, RN = ZF('size_nucleus') * um / 2;
  // mitochondria (one to a cube of side MG, so n_mito fill our cell; each a lozenge MA long each way from its middle, MC
  // wide, MH high, half sizes: illustrative within size_mito's "0.5 by 1 to 2 µm")
  const MG = Math.cbrt((CR * CY * cw - 4 / 3 * Math.PI * RN * RN * RN) / ZF('n_mito'));
  const MA = ZF('size_mito') * um, MC = 0.35 * MA, MH = 0.35 * MA;
  // red cells in a sinusoid: one every RSP µm along it (65 % filled), a layer every RLY µm up, RV µm a second inwards
  const RB = ZF('rbc') * um / 2, RT = 2.0, RSP = 12, RLY = 10, RV = 6;
  return { U, Uc, LOB, HEP, R0, CV, N0, WS, GROW, SPLIT, CR, CY, RC, YC, GC, N, cw, WC: tc / RC, OPC, IC, OVC, BX, BY, BZ, NY, RN,
    MG, MA, MC, MH, RB, RT, RSP, RLY, RV, HL: 3 };
})();
// the same small hash in JS and GLSL (exact in float32: integers below 2^24), 0..1
const dlobMod = (x, y) => x - y * Math.floor(x / y);
function dlobHash(i, s) {
  const a = dlobMod(i[0] * 73 + i[1] * 151 + i[2] * 197 + s, 1021), b = dlobMod(a * a + 7, 1021);
  return dlobMod(b * (a + 1) + 11, 1021) / 1021;
}
// the mitochondrion of grid cube id (lobule µm): its middle and its angle about up. Each column of cubes (id x, z) has its
// layers shifted up by its own fraction of a cube (dlobMitoO), so no plane height cuts every column's layer at once
// (the cut population does not come in sheets)
const dlobMitoO = id => dlobHash([id[0], 0, id[2]], 5);
const dlobMitoC = id => [0, 1, 2].map(k => (id[k] - (k === 1 ? dlobMitoO(id) : 0) + 0.2 + 0.6 * dlobHash(id, k + 1)) * DLOB.MG);
const dlobMitoA = id => Math.PI * dlobHash(id, 4);
// whether our cell keeps a mitochondrion whose middle is m (lobule µm): inside the box, clear of the nucleus
function dlobKeep(m) {
  const D = DLOB, x = m[0] - D.RC, y = m[1] - D.YC, z = m[2];
  return Math.abs(x) < D.BX - D.MA && Math.abs(z) < D.BZ - D.MA && Math.abs(y) < D.BY - D.MH - 0.1 && Math.hypot(x, y - D.NY * D.Uc, z) > D.RN + 0.7 * D.MA;
}
// the plane's height in our cell's units at Z (content up is every level's +y), and whether it is inside the cell
function dlobPlane(Z) {
  const c = DIVE.sets && DIVE.sets.cell, F = (c && c.F) || [0, 0.68, 0], s = Math.pow(10, ZL('size_hepatocyte') - Z);
  return F[1] + DIVE.u.uPlane.value / s;
}
const dlobOpen = Z => dlobPlane(Z) < 1;

// the painted mitochondria's loop (dlobMito): the 2 by 2 cubes on P's side, in the 3 by 3 loop's order. A middle lies 0.2 to
// 0.8 of its cube, so a cube on the far side is at least 0.7 of a cube (MG) away, past a lozenge's reach (MA and the edge's
// half pixel) from about 1.4 px a µm; before that only its anti-aliased fringe (3 pixels by 1/255 in the harness, s 136
// and 137). The lobules' round, 4 December 2026: the loop was 3 by 3; a fixed count, as a per-pixel skip of far cubes
// saves nothing on the Quest's wide waves. Headset, bench ab: -2.0 ms at s 139, -1.6 ms at s 150 (job 20261204-044719-sitk)
const DLOB_M22 = `  vec2 s0 = min(sign(P.xz / DL_MG - b.xz - 0.5), 0.0);   // (the two cubes on P's side, in the 3 by 3 loop's order)
  for (int ix = 0; ix <= 1; ix++) for (int iz = 0; iz <= 1; iz++) {
    vec3 id = b + vec3(s0.x + float(ix), 0.0, s0.y + float(iz));`;
// (the bench's dive2.mito22, dive.js dxAb: false gives the 3 by 3 loop again, for an A/B)
const DLOB_M33 = `  for (int dx = -1; dx <= 1; dx++) for (int dz = -1; dz <= 1; dz++) {
    vec3 id = b + vec3(float(dx), 0.0, float(dz));`;
// GLSL: the hash, our cell's numbers, the look of a cut liver cell (also cell.js's cut face); needs DIVE_OCTAVE
const DLOB_GLSL = (() => {
  const D = DLOB, f = x => (+x).toFixed(6), T = DPAL.tissue;
  return `
const float DL_U = ${f(D.U)}, DL_LOB = ${f(D.LOB)}, DL_R0 = ${f(D.R0)}, DL_N0 = ${f(D.N0)}, DL_WS = ${f(D.WS)}, DL_GROW = ${f(D.GROW)}, DL_SPLIT = ${f(D.SPLIT)};
const float DL_CR = ${f(D.CR)}, DL_CY = ${f(D.CY)}, DL_RC = ${f(D.RC)}, DL_YC = ${f(D.YC)}, DL_GC = ${f(D.GC)}, DL_WC = ${f(D.WC)};
const float DL_OPC = ${f(D.OPC)}, DL_IC = ${f(D.IC)}, DL_OVC = ${f(D.OVC)}, DL_BX = ${f(D.BX)}, DL_BY = ${f(D.BY)}, DL_BZ = ${f(D.BZ)};
const float DL_NYU = ${f(D.NY * D.Uc)}, DL_RN = ${f(D.RN)}, DL_MG = ${f(D.MG)}, DL_MA = ${f(D.MA)}, DL_MC = ${f(D.MC)}, DL_MH = ${f(D.MH)};
const float DL_RB = ${f(D.RB)}, DL_RT = ${f(D.RT)}, DL_RSP = ${f(D.RSP)}, DL_RLY = ${f(D.RLY)}, DL_RV = ${f(D.RV)};
float dlobHash(vec3 i, float s) {
  float a = mod(i.x * 73.0 + i.y * 151.0 + i.z * 197.0 + s, 1021.0), b = mod(a * a + 7.0, 1021.0);
  return mod(b * (a + 1.0) + 11.0, 1021.0) / 1021.0;
}
// the light in the tissue's plane, in the frame of the cell or sinusoid being painted (x, z of pc): dlobTissue turns it
// per plate; our cell's frame is the lobule's
vec2 dlobL = vec2(-0.57, 0.82);
// mitochondria cut by the plane at P (lobule µm): x coverage, y cristae. Painted as rounded lozenges (the cut shrinks to
// nothing at their top and floor, so none pops), clear of the membranes and the nucleus, fading out as their middle nears
// a cell's top or floor and gone where they would reach it (so passing from one cell to the one under it changes
// nothing); none in our cell (focus 1: cell.js draws its own, in depth). Each column's layers are shifted by its own
// hash (dlobMitoC), so the cut ones never come in sheets. They fade in as a mitochondrion's length grows from 2.5 to 4.5
// px (the owner's choice, 4 December 2026: from 1 to 3 px they were specks costing 2 ms a frame at s 139)
vec2 dlobMito(vec3 P, float pxum, float focus, vec3 pc, float e, vec3 nc, float nr) {
  float vis = smoothstep(2.5, 4.5, 2.0 * DL_MA * pxum);
  if (vis <= 0.0 || focus > 0.5 || diveLodW >= 1.0) return vec2(0.0);   // (diveLodW: far detail around you)
  if (e < 0.35 || length(pc - nc) < nr + 0.3) return vec2(0.0);
  vec3 b = floor(P / DL_MG);
  float cov = 0.0, cr = 0.0, aa = 1.0 / pxum;
${DLOB_M22}
    float o = dlobHash(vec3(id.x, 0.0, id.z), 5.0);
    id.y = floor(P.y / DL_MG + o);
    vec3 m = (id + 0.2 + 0.6 * vec3(dlobHash(id, 1.0), dlobHash(id, 2.0), dlobHash(id, 3.0))) * DL_MG;
    m.y -= o * DL_MG;
    float dy = P.y - m.y, my = abs(pc.y - dy);
    if (abs(dy) > DL_MH || my > DL_BY - DL_MH) continue;
    float wy = 1.0 - smoothstep(DL_BY - 3.0 * DL_MH - 0.1, DL_BY - DL_MH, my);
    float ph = 3.14159265 * dlobHash(id, 4.0), tp = sqrt(max(1e-4, 1.0 - dy * dy / (DL_MH * DL_MH)));
    vec2 d = (P.xz - m.xz) / tp, ax = vec2(cos(ph), sin(ph));
    float u = dot(d, ax), v = dot(d, vec2(-ax.y, ax.x));
    float de = min(DL_MC - abs(v), (DL_MA - abs(u) - abs(v)) * 0.7071);
    float k = smoothstep(-0.5 * aa, 0.5 * aa, de) * wy;
    if (k > cov) {
      cov = k;
      float st = abs(fract(u * 3.0) - 0.5);
      cr = max((1.0 - smoothstep(0.1, 0.18, st)) * smoothstep(0.08, 0.16, de), 1.0 - smoothstep(0.04, 0.04 + aa, de)) * smoothstep(4.0, 9.0, 0.33 * pxum);
    }
  }
  // (calmer while a few pixels long: bright specks on the dark cells swim as the zoom resamples them)
  return vec2(cov * vis * mix(0.5, 1.0, smoothstep(5.0, 16.0, 2.0 * DL_MA * pxum)) * (1.0 - diveLodW), cr);
}
// a cut liver cell at P (lobule µm): pc the point from the cell's middle (x out from the vein, y up, z across the plate),
// e how far to its side walls, nc and nr its nucleus (from the middle), pxum pixels a µm; focus 1 for our cell. The
// alpha is how much of the point is not our nucleus (cell.js leaves our nucleus to nucleus.js)
vec4 dlobCell(vec3 P, vec3 pc, float e, vec3 nc, float nr, float pxum, float focus) {
  float aa = 1.0 / max(pxum, 1e-4), lw = clamp(0.6 * pxum, 0.0, 1.0);
  // the cytoplasm dark (the light is in the blood and the nuclei), each cell a pillow: darker at its margin
  vec3 c = ${dpalV3(T.cyto)} * (0.84 + 0.32 * diveOctave(P, 6.0, pxum));
  c *= 0.84 + 0.18 * smoothstep(0.0, 3.0, e);
  // glycogen, a pale grain (calmer once magnified past its own size)
  c = mix(c, vec3(0.80, 0.50, 0.58), (0.34 - 0.27 * smoothstep(5.0, 16.0, pxum)) * smoothstep(0.58, 0.78, diveOctave(P + 31.0, 0.8, pxum)));
  vec2 m = dlobMito(P, pxum, focus, pc, e, nc, nr);
  c = mix(c, mix(vec3(0.86, 0.50, 0.30), vec3(1.0, 0.80, 0.58), m.y), m.x);
  // the nucleus, where the plane cuts it: brighter violet, clumps of chromatin under the envelope, a nucleolus, the
  // envelope a pale double line once it is a few pixels wide, a bevel from the light
  vec3 dn = pc - nc;
  float rs2 = nr * nr - dn.y * dn.y, inN = 0.0;
  if (rs2 > 0.0) {
    float rs = sqrt(rs2), d = length(dn.xz);
    inN = (1.0 - smoothstep(rs - 0.5 * aa, rs + 0.5 * aa, d)) * smoothstep(0.5, 2.0, 2.0 * rs * pxum);
    float on = diveOctave(P + 17.0, 1.5, pxum), rim = smoothstep(rs - 1.4, rs - 0.3, d);
    vec3 nu = ${dpalV3(T.nucleus)} * (0.80 + 0.40 * on);
    nu *= 1.0 - 0.38 * rim * smoothstep(0.42, 0.7, on) - 0.18 * smoothstep(rs - 0.45 - aa, rs - 0.1, d);
    nu *= 1.0 + 0.22 * dot(dn.xz / max(d, 1e-4), dlobL) * smoothstep(rs * 0.55, rs, d);
    vec3 o = dn - vec3(0.3, -0.2, 0.25) * nr;
    float ro2 = 0.09 * nr * nr - o.y * o.y;
    if (ro2 > 0.0) {
      float ro = sqrt(ro2), lo = length(o.xz);
      nu = mix(nu, vec3(0.38, 0.24, 0.60) * (1.0 + 0.3 * smoothstep(0.5 * ro, ro, lo)), 1.0 - smoothstep(ro - 0.5 * aa, ro + 0.5 * aa, lo));
    }
    float ew = max(0.06, 0.5 * aa), env = max(1.0 - smoothstep(ew, 2.0 * ew, abs(d - rs + 0.1)), 1.0 - smoothstep(ew, 2.0 * ew, abs(d - rs + 0.38)));
    nu = mix(nu, vec3(0.88, 0.82, 1.0), 0.75 * env * smoothstep(3.0, 8.0, pxum));
    c = mix(c, mix(c, nu, mix(0.5, 1.0, smoothstep(4.0, 14.0, 2.0 * rs * pxum))), inN);   // (calmer while a few pixels)
  }
  // the membrane between cells, a thin light line over the dark margin (none drawn where the plane runs along one:
  // nothing flashes)
  c = mix(c, ${dpalV3(T.membrane)}, 0.6 * lw * (1.0 - smoothstep(0.3, 0.3 + aa, e)));
  return vec4(c, 1.0 - inN * focus);
}`;
})();
// the bench's switches of the lobules' round (dive.js dxAb, dxTxt; README.md "Switches for the bench"): dive2.mito22 (default
// true); dive2.mitoin (default 2.5, as built since the owner took it on 4 December 2026; 1 gives the earlier look): where the
// painted mitochondria fade in, read as a mitochondrion's length in pixels: from that length to it + 2
// (docs/dive-look/README.md "The lobules")
dxTxt('mito22', DLOB_M22, () => (dxAb('mito22', true) === false ? DLOB_M33 : ''));
dxTxt('mitoin', 'float vis = smoothstep(2.5, 4.5, 2.0 * DL_MA * pxum);', () => {
  const v = +dxAb('mitoin', 2.5);
  return v !== 2.5 && v >= 0 && v <= 20 ? `float vis = smoothstep(${v.toFixed(2)}, ${(v + 2).toFixed(2)}, 2.0 * DL_MA * pxum);` : '';
});

// the face's look beyond the liver's: plates, sinusoids, red cells, cells (lc: from the lobule's middle, lattice units)
const DLOB_TISSUE = (() => { const T = DPAL.tissue; return `
vec3 dlobSinus(vec3 P, float r, float sl, float ws, vec3 sid, float pxum, float t, float sg) {
  float aa = 1.0 / max(pxum, 1e-4), lw = clamp(0.6 * pxum, 0.0, 1.0), wd = ws * 0.5 - sl;
  // the blood, pale and warm: the glowing channels running to the vein; its bed lower towards the walls, one wall lit
  // and the other in shade (a groove; sg: which half of the sinusoid, dlobL.y: the light across it)
  vec3 c = vec3(0.94, 0.76, 0.68) * (0.92 + 0.16 * diveOctave(P + 5.0, 4.0, pxum));
  c = mix(DL_FILL, c, mix(0.55, 1.0, smoothstep(4.0, 12.0, ws * pxum)));   // (held towards the mean while a few pixels wide: thin bright lines swim as the zoom resamples them)
  c *= (0.88 + 0.12 * smoothstep(0.0, 2.5, wd)) * (1.0 - 0.16 * sg * dlobL.y * (1.0 - smoothstep(0.3, 1.6, wd)) * lw);
  // the lining, at the walls
  c = mix(c, vec3(0.62, 0.36, 0.38), lw * (1.0 - smoothstep(0.3, 0.3 + aa, wd)));
  if (ws < 5.0) return c;
  // a Kupffer cell now and then, on the walls
  float ks = floor(r / 60.0), kl = floor(P.y / 20.0);
  vec3 kid = sid + vec3(ks, kl * 5.0, 0.0);
  if (dlobHash(kid, 31.0) < 0.12) {
    float ka = (r - (ks + 0.5) * 60.0) / 9.0, ky = (P.y - (kl + 0.5) * 20.0) / 5.0;
    float kk = 1.0 - smoothstep(0.8, 1.0, ka * ka + ky * ky);
    c = mix(c, vec3(0.50, 0.34, 0.46) * (0.85 + 0.3 * diveOctave(P + 9.0, 2.0, pxum)), kk * smoothstep(ws * 0.5 - 3.6, ws * 0.5 - 3.2, sl));
  }
  // red cells, discs on edge in the sinusoid's sheet, drifting towards the central vein (a function of t alone): each a
  // biconcave disc's section (Evans and Fung's shape: thin in the middle, round at the rim), lit across its faces
  float s = (r + DL_RV * t) / DL_RSP, idx = floor(s), al = (fract(s) - 0.5) * DL_RSP, lay = floor(P.y / DL_RLY);
  vec3 id = sid + vec3(0.0, lay * 3.0, idx);
  if (dlobHash(id, 21.0) < 0.65) {
    float dy = P.y - (lay + 0.5 + 0.4 * (dlobHash(id, 22.0) - 0.5)) * DL_RLY, rho = sqrt(al * al + dy * dy) / DL_RB, r2 = min(rho * rho, 1.0);
    float th = max(2.0 * DL_RB * sqrt(1.0 - r2) * (0.207 + 0.5006 * r2 - 0.0702 * r2 * r2), 1e-3);   // (Evans and Fung's C0, C2 / 4, C4 / 16 for D = 2 RB)
    float k = (1.0 - smoothstep(1.0 - 0.5 * aa / DL_RB, 1.0, rho)) * (1.0 - smoothstep(0.5 * th - 0.5 * aa, 0.5 * th + 0.5 * aa, sl));
    float xn = clamp(sg * sl / (0.5 * th), -1.0, 1.0);
    vec3 rc = ${dpalV3(T.blood)} * (0.70 + 0.42 * smoothstep(0.1, 0.8, rho)) * (1.0 + 0.20 * xn * dlobL.y * lw);
    rc += vec3(0.14, 0.07, 0.06) * pow(max(0.0, xn * sign(dlobL.y)), 4.0) * lw;
    c = mix(c, rc, k * clamp(DL_RT * pxum, 0.0, 1.0));
  }
  return c;
}
vec3 dlobTissue(vec3 P, vec2 lc, vec2 cid, float pxum, float t) {
  float r = length(lc) * DL_LOB;
  float iz = floor(cid.y / 0.8660254 + 0.5), ix = floor(cid.x - 0.5 * iz + 0.5), isF = step(abs(ix) + abs(iz), 0.5);
  vec3 cr = P - vec3(DL_RC, DL_YC, 0.0);
  if (isF > 0.5 && abs(cr.x) < DL_BX && abs(cr.z) < DL_BZ && abs(cr.y) < DL_BY)
    return dlobCell(P, cr, min(DL_BX - abs(cr.x), DL_BZ - abs(cr.z)), vec3(0.0, DL_NYU, 0.0), DL_RN, pxum, 1.0).rgb;
  if (r < DL_R0) return vec3(0.13, 0.02, 0.04);   // (under dlFeat's vein)
  vec2 ci = vec2(ix + 300.0, iz + 300.0);
  float th = atan(lc.y, lc.x);
  float g = clamp(floor(log2(r / DL_R0)), 0.0, 3.0), N = DL_N0 * exp2(g), rg = DL_R0 * exp2(g);
  float ph = isF > 0.5 ? 0.0 : 6.2831853 * dlobHash(vec3(ci, 3.0), 5.0);
  float W = (isF > 0.5 ? DL_WC : 6.2831853 * dlobHash(vec3(ci, 4.0), 6.0) / DL_N0) + 0.06 * (cos((r - DL_RC) / 80.0 + ph) - 1.0);
  vec2 rdir = lc / max(length(lc), 1e-6);
  dlobL = vec2(dot(DL_L2, rdir), dot(DL_L2, vec2(-rdir.y, rdir.x)));
  float ua = (th + W) * N / 6.2831853, j = mod(floor(ua), N), a = fract(ua), arc = 6.2831853 * r / N;
  float ramp = clamp((r - rg) / DL_GROW, 0.0, 1.0);
  float wl = (g > 0.5 && mod(j, 2.0) > 0.5) ? DL_WS * ramp : DL_WS, wr = (g > 0.5 && mod(j, 2.0) < 0.5) ? DL_WS * ramp : DL_WS;
  float xl = a * arc, xr = (1.0 - a) * arc;
  if (xl < 0.5 * wl) return dlobSinus(P, r, xl, wl, vec3(ci, g * 128.0 + j), pxum, t, 1.0);
  if (xr < 0.5 * wr) return dlobSinus(P, r, xr, wr, vec3(ci, g * 128.0 + mod(j + 1.0, N)), pxum, t, -1.0);
  float x0 = 0.5 * wl, x1 = arc - 0.5 * wr, tc = 0.5 * (x0 + x1), e = min(xl - x0, x1 - xl), sub = 0.0;
  if (x1 - x0 > DL_SPLIT) { sub = step(tc, xl); e = min(e, abs(xl - tc)); tc = sub > 0.5 ? 0.5 * (tc + x1) : 0.5 * (x0 + tc); }
  vec3 pid = vec3(ci, g * 128.0 + j);
  bool fp = isF > 0.5 && abs(g - DL_GC) < 0.5 && j < 0.5;
  float op = fp ? DL_OPC : dlobHash(pid, 7.0), ur = (r - DL_R0) / DL_CR - op, i = floor(ur), fr = fract(ur);
  e = min(e, min(fr, 1.0 - fr) * DL_CR);
  vec3 rid = pid + vec3(i * 3.0 + sub + 7.0, 0.0, 0.0);
  float ov = (fp && abs(i - DL_IC) < 0.5) ? DL_OVC : dlobHash(rid, 8.0), uy = P.y / DL_CY - ov, k = floor(uy);
  vec3 pc = vec3((fr - 0.5) * DL_CR, (fract(uy) - 0.5) * DL_CY, xl - tc), cv = rid + vec3(0.0, k + 60.0, 0.0);
  vec3 nc = (vec3(dlobHash(cv, 11.0), dlobHash(cv, 12.0), dlobHash(cv, 13.0)) - 0.5) * vec3(6.0, 9.0, 4.0);
  return dlobCell(P, pc, e, nc, DL_RN * (0.88 + 0.24 * dlobHash(cv, 14.0)), pxum, 0.0).rgb;
}`; })();

SETS.lobule = function (K) {
  DIVE.medKey = true;   // (the re-keyed inside: dark cells, luminous blood; the medium matches, dive.js DIVE_MED_KEY)
  const { THREE } = K, set = K.newSet('lobule'), D = DLOB, Lkey = DIVE_LKEY.lobule, L = ZL(Lkey);
  const child = { at: [D.RC / D.U, D.YC / D.U, 0], q: [0, 0, 0, 1] };
  const RF = 12;   // the face's reach about the focus (lobule units): past it liver.js's face, the same picture, shows
  const col = K.rgb(DCOL.lobule), mk = {};
  const st = Z => {
    const s = Math.pow(10, L - Z), lf = L - Z;
    const wS = diveTier(s, DIVE_TIER.speck[0], DIVE_TIER.speck[1]);
    const face = lf >= -1;   // (from f = 0.1: the plane is then well inside the liver, under its capsule)
    // our cell's inside is cell.js's once the plane is in it: a hole here; past the point where our cell's walls are out
    // of the view (or the core) the face is not needed
    const open = dlobOpen(Z), c = DIVE.sets && DIVE.sets.cell, Fc = (c && c.F) || [0, 0, 0];
    const sc = Math.pow(10, ZL('size_hepatocyte') - Z), dmin = Math.min(1 - Math.abs(Fc[0]), D.BZ / D.Uc - Math.abs(Fc[2]));
    const gone = open && dmin * sc > DIVE.lim * 1.1;
    return { s, lf, wS, face: face && !gone, open };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'cell', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    // (between its speck and its own face, our lobule is one cell of the liver's honeycomb, painted by liver.js: test C)
    paintedBy: { set: 'liver', f: [-1.6, -0.9] },
    build(K2, F) { set.F = F; makeAll(F); return false; },
    update(P, t) {
      if (!mk.face) return;
      const w = st(P.dz), s = w.s;
      mk.speck.visible = w.wS > 0.003; mk.pm.uniforms.uW.value = w.wS;
      const on = w.face;
      mk.face.visible = on && !w.open; mk.hole.visible = on && w.open;
      mk.face.material = mk.fmN;
      if (on) {
        const u = mk.fu;
        u.uK.value = 1 / s; u.uPxl.value = divePxu(s) * 2; u.uRad.value = Math.min(8, RF * s); u.uT.value = t || 0;
      }
    },
    // the face's radius about the focus at Z, view units (0 while it does not draw): liver.js leaves its own face out
    // once this one covers the view or the core (the same picture drawn twice was the headset's heaviest fill, WP9)
    faceR(Z) { const w = st(Z); return w.face ? Math.min(8, RF * w.s) : 0; },
    // the face covers the view while it draws (with our cell's inside, through the hole, cell.js's)
    cover(Z, view = 1) {
      const w = st(Z);
      return w.face ? diveDiscCover(0, Math.min(8, RF * w.s), view) : 0;
    },
    // the hexagonal prism (inradius 1, flat sides to +x and -x), D.HL units up and down
    sdf: p => Math.max(Math.max(Math.abs(p[0]), 0.5 * Math.abs(p[0]) + 0.8660254 * Math.abs(p[2])) - 1, Math.abs(p[1]) - D.HL),
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > DIVE_TIER.max) return { draws: 0, tris: 0, points: 0, segs: 0 };
      return { draws: (w.wS > 0.003 ? 1 : 0) + (w.face ? 1 : 0), tris: w.face ? 64 : 0, points: w.wS > 0.003 ? 1 : 0, segs: 0 };
    },
  });

  function makeAll(F) {
    const i = DIVE_CHAIN.indexOf('lobule');
    // the face: a disc at the plane (content frame) about the focus, radius uRad view units (as far as RF lobule units, or
    // 8 units: past the page's view), cut to the core in a headset; the liver's face lies under it, pushed back
    const fg = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2);
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.lobule).invert()));
    mk.fu = { uQi: { value: qi }, uK: { value: 1 }, uPxl: { value: 1 }, uRad: { value: 1 }, uT: { value: 0 }, uFl: { value: new THREE.Vector3(F[0], F[1], F[2]) } };
    Object.assign(mk.fu, DIVE.u);
    const vs = `uniform mat4 uRootW; uniform float uPlane, uRad, uCoreR; varying vec3 vP;
uniform float uDSur;
void main() { float r = uDSur > 0.5 ? uRad : min(uRad, uCoreR); vP = vec3(position.x * r, uPlane, position.z * r); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`;
    const fs = hole => `uniform mat3 uQi; uniform float uK, uPxl, uT; uniform vec3 uFl; varying vec3 vP;
${DIVE_OCTAVE}
${DLIVER_HEX}
${DLOB_GLSL}
${DLOB_TISSUE}
${DIVE_FACE_F}
void main() {
  if (diveFaceCut(vP)) discard;
  diveOctK = diveFarK(vP); diveLodW = diveLodAt(vP);
  vec3 p = uQi * vP * uK, pl = p + uFl, P = pl * DL_U;
  ${hole ? 'vec3 cr = P - vec3(DL_RC, DL_YC, 0.0); if (abs(cr.x) < DL_BX && abs(cr.z) < DL_BZ && abs(cr.y) < DL_BY) discard;' : ''}
  vec2 q = pl.xz * 0.5;
  float px = 1.0 / max(uPxl, 1e-6), aa = 1.2 * px;
  // liver.js's cut face, the same lattice and colours (so the hand-over is not seen) ...
  // (the liver's look is computed only while it shows: once the plates cover it, it is wholly under them; uPxl is a
  // uniform, so these are no divergent branches: the headset's fill, WP9's whole run had the lobules at GPU 98 %)
  float fine = smoothstep(150.0, 400.0, uPxl);
  // (around you, past the clear room's rim: the flat mean of this look, diveFlatAt)
  float fw = diveFlatAt(vP); vec3 cf = DL_FLAT;
  if (fw >= 1.0) { gl_FragColor = diveFaceFogA(cf, vP, 1.0); return; }
  float see = smoothstep(3.0, 8.0, uPxl), rel = see * (1.0 - diveLodW) * (1.0 - fw);
  vec2 w = dlWarp(q), cid = dlHexC(w), lc = w - cid;
  vec4 h = dlHexW(w);
  vec3 c = DL_FILL;
  if (fine < 1.0) c = dlStreak(dlFill(diveOctave(p * 0.5, 0.6, uPxl), h, see, rel), lc, h, smoothstep(50.0, 150.0, uPxl) * (1.0 - smoothstep(120.0, 220.0, uPxl)));
  // ... then the plates of cells, once a lobule spans 150 px (liver.js's spokes, which come in at 150 px, are never seen:
  // this face lies over them from 40 px)
  if (fine > 0.0) c = mix(c, dlobTissue(P, lc, cid, uPxl / DL_LOB, uT), fine);
  c = dlFeat(c, lc, cid, h, see, aa, rel);
  gl_FragColor = diveFaceFogA(mix(c, cf, fw), vP, 1.0);
}`;
    mk.fm = new THREE.ShaderMaterial({ uniforms: mk.fu, vertexShader: vs, fragmentShader: fs(false), side: THREE.DoubleSide });
    // (the same without the face's discard, the one drawn: a discard in this full-floor shader cost the headset 1.65 ms
    // around you, bench A/B of 2 December 2026; it was kept while your head was near the floor for the clear ball about
    // your head, gone since 14 December 2026. fm stays the source of the face's room, diveRoom)
    mk.fmN = new THREE.ShaderMaterial({ uniforms: mk.fu, vertexShader: vs, fragmentShader: fs(false).replace('if (diveFaceCut(vP)) discard;', ''), side: THREE.DoubleSide });
    mk.hm = new THREE.ShaderMaterial({ uniforms: mk.fu, vertexShader: vs, fragmentShader: fs(true), side: THREE.DoubleSide });
    mk.face = new THREE.Mesh(fg, mk.fm); mk.hole = new THREE.Mesh(fg, mk.hm);
    mk.face.frustumCulled = mk.hole.frustumCulled = false;
    diveRoom(K, set, mk.face, DIVE_ROOM_OVER); diveRoom(K, set, mk.hole, DIVE_ROOM_OVER);   // (around you: the plates round and over you)
    // (the bench: the face's three materials take dxTxt's swaps; dive2.lightroom (default false, as built): the rooms
    // without the cells' nuclei, the red cells, the Kupffer cells and the triads (the owner's to decide: a picture change))
    for (const m of [mk.fm, mk.fmN, mk.hm]) dxReg(m, () => DX_NONE);
    const rsw = [[false, 'if (rs2 > 0.0) {', 'if (false) {', 'lightroom'], [false, 'if (dlobHash(id, 21.0) < 0.65) {', 'if (false) {', 'lightroom'],
      [false, 'if (dlobHash(kid, 31.0) < 0.12) {', 'if (false) {', 'lightroom'], [false, 'if (ln > 0.13) return c;', 'if (true) return c;', 'lightroom']];
    const rfl = () => { const v = dxAb('lightroom', false) === true; for (const s of rsw) s[0] = v; return rsw; };
    for (const r of set.rooms) dxReg(r.room.material, rfl);
    // the speck: one point at the lobule's middle (under the capsule: the liver hides it, as it should)
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-F[0], -F[1], -F[2]]), 3));
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: 2 }, uPx: K.U.uPx },
      vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(mk.pm);
    mk.speck = new THREE.Points(sg, mk.pm);
    mk.face.renderOrder = mk.hole.renderOrder = 11 + 3 * i; mk.speck.renderOrder = 12 + 3 * i;
    mk.face.visible = mk.hole.visible = mk.speck.visible = false;
    set.mats.push(mk.fm, mk.hm, mk.pm);
    set.group.add(mk.face, mk.hole, mk.speck);
    set.prime = [sg, fg, DIVE.roomG];
  }
  return set;
};
