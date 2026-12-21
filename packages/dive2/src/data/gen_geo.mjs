// The dive's map data (src/SPEC.md, section 9, "Map data"): reads Natural Earth (public domain,
// https://www.naturalearthdata.com/, the GeoJSON copies in github.com/nvkelso/natural-earth-vector) and writes
// src/sets/geodata.js, derived numbers only. The source files stay out of the repository: they are fetched (curl, so the
// machine's proxy is used) into a cache folder outside it.
// usage: node packages/dive2/src/data/gen_geo.mjs [--cache <dir>] [--check]
//   --cache <dir>: where the Natural Earth files are kept (default: <os tmp>/dive-naturalearth); fetched when missing
//   --check: exits 1 if src/sets/geodata.js differs from what this would write (needs the files, so it fetches them)
// What it writes (GEO, read by globe.js and region.js; city.js lays its river on the Danube's line):
//   land     the whole Earth's land, 1024 x 512, equirectangular (row 0 at 90 N, column 0 at 180 W), 1 land, 0 sea
//            (ne_50m_land)
//   patch    a square 1,536 km across round Vienna, 512 x 512 at 3 km a pixel, on the azimuthal equidistant plane about
//            GEO.ref (column to the east, row 0 at the north edge): 0 sea, 1 land, 2 lake (ne_10m_land, ne_10m_lakes,
//            ne_10m_lakes_europe)
//   danube   the Danube from its source to Galati (Natural Earth's line ends there, before the delta), lat, lon pairs,
//            simplified more the farther from Vienna (about 50 m near it; ne_10m_rivers_lake_centerlines)
//   neusiedl Lake Neusiedl's outline (ne_10m_lakes_europe, "Neusiedlersee")
//   alps     the Alps' outline as Natural Earth draws the region (ne_10m_geography_regions_polys, "ALPS"), simplified
//   places   city points (ne_10m_populated_places_simple): Vienna (GEO.ref), Bratislava, Budapest, Prague, Munich,
//            Ljubljana, Zagreb
// Masks are run-length coded, row by row: each run one varint (length x 4 + value), the bytes base64 (geoMask decodes).
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '..', 'sets', 'geodata.js');
const args = process.argv.slice(2), check = args.includes('--check'), ci = args.indexOf('--cache');
const cache = ci >= 0 ? path.resolve(args[ci + 1]) : path.join(os.tmpdir(), 'dive-naturalearth');
const BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const FILES = ['ne_50m_land', 'ne_10m_land', 'ne_10m_lakes', 'ne_10m_lakes_europe', 'ne_10m_rivers_lake_centerlines',
  'ne_10m_geography_regions_polys', 'ne_10m_populated_places_simple'];
fs.mkdirSync(cache, { recursive: true });
const load = name => {
  const f = path.join(cache, name + '.geojson');
  if (!fs.existsSync(f)) {
    console.log('fetching ' + name);
    execFileSync('curl', ['-sSfL', '--retry', '2', '-o', f + '.part', BASE + name + '.geojson'], { stdio: 'inherit' });
    fs.renameSync(f + '.part', f);
  }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
};
const G = Object.fromEntries(FILES.map(n => [n, load(n)]));

// ---- the sphere and the local plane (the same formulas as geodata.js's geoLocal; R only scales km, not the mask)
const R = 6371.0, D2R = Math.PI / 180;
const PLACES = ['Vienna', 'Bratislava', 'Budapest', 'Prague', 'Munich', 'Ljubljana', 'Zagreb'];
const places = {};
for (const f of G.ne_10m_populated_places_simple.features) {
  const p = f.properties;
  if (PLACES.includes(p.name) && !places[p.name] && p.adm0name !== 'United States of America') places[p.name] = [+p.latitude.toFixed(4), +p.longitude.toFixed(4)];
}
for (const n of PLACES) if (!places[n]) throw new Error('no populated place ' + n);
const REF = places.Vienna;
// facts.js keeps Vienna's and Bratislava's points for vie_bts: they must be these
{
  const m = /const DIVE_PLACES = (\{[^\n]*\});/.exec(fs.readFileSync(path.join(here, '..', 'sets', 'facts.js'), 'utf8'));
  const fp = m ? Function('return ' + m[1])() : {};
  for (const n of Object.keys(fp)) if (!places[n] || Math.abs(fp[n][0] - places[n][0]) > 1e-4 || Math.abs(fp[n][1] - places[n][1]) > 1e-4) console.warn(`facts.js DIVE_PLACES.${n} ${fp[n]} is not Natural Earth's ${places[n]}`);
}
const sl0 = Math.sin(REF[0] * D2R), cl0 = Math.cos(REF[0] * D2R);
const local = (lat, lon) => {   // azimuthal equidistant about REF: [east, north] in km
  const p = lat * D2R, dl = (lon - REF[1]) * D2R, sp = Math.sin(p), cp = Math.cos(p);
  const c = Math.acos(Math.max(-1, Math.min(1, sl0 * sp + cl0 * cp * Math.cos(dl))));
  const k = c < 1e-12 ? 1 : c / Math.sin(c);
  return [R * k * cp * Math.sin(dl), R * k * (cl0 * sp - sl0 * cp * Math.cos(dl))];
};

// ---- polygons: every ring of every (multi)polygon, as arrays of [x, y]
const rings = (fc, filt = () => true, proj = (lon, lat) => [lon, lat]) => {
  const out = [];
  for (const f of fc.features) {
    if (!filt(f)) continue;
    const g = f.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const poly of polys) for (const ring of poly) out.push(ring.map(c => proj(c[0], c[1])));
  }
  return out;
};
const near = f => {   // a feature whose box comes near the patch (lat 30 to 66, lon -15 to 50)
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  const walk = x => { if (typeof x[0] === 'number') { a = Math.min(a, x[0]); b = Math.max(b, x[0]); c = Math.min(c, x[1]); d = Math.max(d, x[1]); } else x.forEach(walk); };
  walk(f.geometry.coordinates);
  return b > -15 && a < 50 && d > 30 && c < 66;
};
// even-odd scan fill of rings into a w x h mask: row j samples y = y0 + (j + 0.5) dy, column i x = x0 + (i + 0.5) dx
const fill = (mask, w, h, rs, x0, dx, y0, dy, val) => {
  const xs = [];
  for (let j = 0; j < h; j++) {
    const y = y0 + (j + 0.5) * dy;
    xs.length = 0;
    for (const r of rs) for (let i = 0, n = r.length; i < n - 1; i++) {
      const [ax, ay] = r[i], [bx, by] = r[i + 1];
      if ((ay <= y) !== (by <= y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const i0 = Math.max(0, Math.ceil((xs[k] - x0) / dx - 0.5)), i1 = Math.min(w - 1, Math.floor((xs[k + 1] - x0) / dx - 0.5));
      for (let i = i0; i <= i1; i++) mask[j * w + i] = val;
    }
  }
};
const rle = (mask, w, h) => {
  const bytes = [];
  const vint = v => { while (v >= 128) { bytes.push((v & 127) | 128); v = Math.floor(v / 128); } bytes.push(v); };
  for (let j = 0; j < h; j++) {
    let i = 0;
    while (i < w) { const v = mask[j * w + i]; let n = 1; while (i + n < w && mask[j * w + i + n] === v) n++; vint(n * 4 + v); i += n; }
  }
  return Buffer.from(bytes).toString('base64');
};

// ---- the whole Earth's land
const LW = 1024, LH = 512, land = new Uint8Array(LW * LH);
fill(land, LW, LH, rings(G.ne_50m_land), -180, 360 / LW, 90, -180 / LH, 1);
// ---- the patch round Vienna
const PN = 512, PKM = 3, half = PN * PKM / 2, patch = new Uint8Array(PN * PN);
const lp = (lon, lat) => local(lat, lon);
fill(patch, PN, PN, rings(G.ne_10m_land, near, lp), -half, PKM, half, -PKM, 1);
const lakeRings = rings(G.ne_10m_lakes, near, lp).concat(rings(G.ne_10m_lakes_europe, near, lp));
const lakes = new Uint8Array(PN * PN);
fill(lakes, PN, PN, lakeRings, -half, PKM, half, -PKM, 1);
for (let i = 0; i < patch.length; i++) if (lakes[i] && patch[i]) patch[i] = 2;

// ---- lines: Douglas-Peucker on the local plane, tolerance (km) a function of the distance from Vienna
const simplify = (pts, tol) => {   // pts [[lat, lon]], tol(d km) -> km
  const P = pts.map(p => local(p[0], p[1])), keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop();
    const [ax, ay] = P[a], [bx, by] = P[b], ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey;
    let best = -1, bi = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = P[i];
      let t = L2 > 0 ? ((px - ax) * ex + (py - ay) * ey) / L2 : 0; t = Math.max(0, Math.min(1, t));
      const d = Math.hypot(px - ax - t * ex, py - ay - t * ey) / tol(Math.hypot(px, py));
      if (d > best) { best = d; bi = i; }
    }
    if (best > 1) { keep[bi] = 1; st.push([a, bi], [bi, b]); }
  }
  return pts.filter((p, i) => keep[i]);
};
const flat = pts => pts.map(p => [+p[0].toFixed(4), +p[1].toFixed(4)]).flat();
// the Danube: Natural Earth's pieces ("Donau" upstream, "Danube" below Bratislava), chained end to end from the
// westernmost end, at each joint the longest piece not yet used (the short side arms near Regensburg are left out)
const pieces = [];
for (const f of G.ne_10m_rivers_lake_centerlines.features) {
  if (!/^(Danube|Donau)$/.test(f.properties.name || '')) continue;
  const g = f.geometry, ls = g.type === 'LineString' ? [g.coordinates] : g.coordinates;
  for (const l of ls) pieces.push(l.map(c => [c[1], c[0]]));
}
const same = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6;
let start = null;
for (const p of pieces) for (const e of [p[0], p[p.length - 1]]) if (!start || e[1] < start[1]) start = e;
const used = new Set(), danube = [start];
for (;;) {
  const end = danube[danube.length - 1];
  let best = null, bi = -1;
  pieces.forEach((p, i) => {
    if (used.has(i)) return;
    const q = same(p[0], end) ? p : same(p[p.length - 1], end) ? p.slice().reverse() : null;
    if (q && (!best || q.length > best.length)) { best = q; bi = i; }
  });
  if (!best || best.length < 5) break;
  used.add(bi); danube.push(...best.slice(1));
}
const dan = simplify(danube, d => Math.min(3, 0.05 + 0.004 * d));
// Lake Neusiedl and the Alps
const ring1 = (fc, test) => { const r = rings(fc, test); return r.sort((a, b) => b.length - a.length)[0]; };
const neu = ring1(G.ne_10m_lakes_europe, f => f.properties.name === 'Neusiedlersee').map(c => [c[1], c[0]]);
const alpsR = ring1(G.ne_10m_geography_regions_polys, f => f.properties.NAME === 'ALPS').map(c => [c[1], c[0]]);
const alps = simplify(alpsR, () => 3);
const lenKm = pts => { let s = 0; for (let i = 1; i < pts.length; i++) { const a = local(pts[i - 1][0], pts[i - 1][1]), b = local(pts[i][0], pts[i][1]); s += Math.hypot(b[0] - a[0], b[1] - a[1]); } return s; };

// ---- write
const landShare = land.reduce((s, v) => s + v, 0) / land.length;
const J = a => JSON.stringify(a);
const text = `// GENERATED by src/data/gen_geo.mjs from Natural Earth (public domain, naturalearthdata.com): do not edit by hand.
// Derived numbers only (src/SPEC.md, section 9, "Map data"); what each field is: the generator's header.
// Frames: geoUnit(lat, lon) is the globe's (+y the north pole, +z longitude 0, +x 90 E), radius 1; geoLocal(lat, lon) is
// the azimuthal equidistant plane about GEO.ref, [east, north] in km (the region's frame: +x east, -z north, +y up);
// geoMask(m) decodes a mask (land, patch) to a Uint8Array of m.w x m.h, row 0 at the north.
const GEO = {
  credit: 'Natural Earth (public domain)',
  ref: ${J(REF)},
  places: ${J(places)},
  land: { w: ${LW}, h: ${LH}, proj: 'equirect', rle: '${rle(land, LW, LH)}' },
  patch: { w: ${PN}, h: ${PN}, km: ${PKM}, proj: 'aeqd', rle: '${rle(patch, PN, PN)}' },
  danube: ${J(flat(dan))},
  neusiedl: ${J(flat(simplify(neu, () => 0.05)))},
  alps: ${J(flat(alps))},
};
// a mask's values, row by row from the north (decoded once per call: keep the result)
function geoMask(m) {
  const b = atob(m.rle), out = new Uint8Array(m.w * m.h);
  let o = 0, v = 0, sh = 1;
  for (let i = 0; i < b.length; i++) {
    const c = b.charCodeAt(i);
    v += (c & 127) * sh;
    if (c & 128) { sh *= 128; continue; }
    const n = Math.floor(v / 4), x = v % 4;
    if (x) out.fill(x, o, o + n);
    o += n; v = 0; sh = 1;
  }
  return out;
}
// a point on the unit sphere in the globe's frame
function geoUnit(lat, lon) {
  const p = lat * Math.PI / 180, l = lon * Math.PI / 180;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
}
// [east, north] km on the plane about GEO.ref (azimuthal equidistant, the Earth's radius from FACTS size_earth)
function geoLocal(lat, lon) {
  const Rk = ZF('size_earth') / 2000, d = Math.PI / 180, p0 = GEO.ref[0] * d, p = lat * d, dl = (lon - GEO.ref[1]) * d;
  const c = Math.acos(Math.max(-1, Math.min(1, Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(dl))));
  const k = c < 1e-12 ? 1 : c / Math.sin(c);
  return [Rk * k * Math.cos(p) * Math.sin(dl), Rk * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(dl))];
}
// the inverse: lat, lon of a point [east, north] km on that plane
function geoLatLon(e, n) {
  const Rk = ZF('size_earth') / 2000, d = Math.PI / 180, p0 = GEO.ref[0] * d, c = Math.hypot(e, n) / Rk;
  if (c < 1e-12) return [GEO.ref[0], GEO.ref[1]];
  const p = Math.asin(Math.cos(c) * Math.sin(p0) + n * Math.sin(c) * Math.cos(p0) / (c * Rk));
  const l = Math.atan2(e * Math.sin(c), c * Rk * Math.cos(p0) * Math.cos(c) - n * Math.sin(p0) * Math.sin(c));
  return [p / d, GEO.ref[1] + l / d];
}
`;
const old = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
console.log(`land ${LW}x${LH} (land ${(landShare * 100).toFixed(1)} %), patch ${PN}x${PN} at ${PKM} km, danube ${dan.length} points (${Math.round(lenKm(danube))} km as drawn by Natural Earth; ${Math.round(lenKm(dan))} km simplified), neusiedl ${neu.length}, alps ${alps.length}; ${(text.length / 1024).toFixed(0)} kB`);
if (check) { if (old !== text) { console.log('src/sets/geodata.js is out of date: run node packages/dive2/src/data/gen_geo.mjs'); process.exit(1); } console.log('geodata.js is current'); }
else { fs.writeFileSync(out, text); console.log('wrote ' + path.relative(process.cwd(), out)); }
