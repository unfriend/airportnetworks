"""data/europe.bin, step 2: the maps of europe_maps.py made into the pictures the set reads, the lines (Italy, the great rivers) and the places.

  python europe.py <raw folder> <work folder>

Pictures (all AVIF or WebP, grey ones on the card as one byte a cell; the projection is europe_maps.py's):
  rel   2048  R: how steeply the ground climbs away from the morning sun (.5: flat); lit in the shader for any height of the sun
  cld   2048  clouds: cover up to .6, above it their thickness
  lum   1280  how light the ground is (square root), beside its smooth colour in `col`
  col    512  the ground's smooth colour, square-root linear
  dat   1024  R: the way to the shore (.5: the shore, + land), G: how high the horizon stands towards the sun (cast shadows), B: the towns' light at night (fourth root)
  gco    512, gda 768  the whole Earth, drawn together outwards: colour (black: water); clouds, lights
  ita    512  the way to Italy's edge
"""
import sys, io, json
from europe_maps import *
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fut import write
L = lambda n: np.load(f'{OUT}/{n}.npy')
blur = lambda a, s: ndi.gaussian_filter(a, (s, s, 0) if a.ndim == 3 else s)
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def pic(a, w=None, q=80, fmt='AVIF', rgb444=False):
    a = np.clip(a, 0, 1); im = Image.fromarray((a * 255 + .5).astype('u1'))
    if w: im = im.resize((w, int(round(w * a.shape[0] / a.shape[1]))), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, fmt, **(dict(quality=q, speed=3, **({'subsampling': '4:4:4'} if rgb444 else {})) if fmt == 'AVIF' else dict(quality=q, method=6))); return b.getvalue()
def sun(lat, lon): return np.array([np.cos(lat * R) * np.cos(lon * R), np.cos(lat * R) * np.sin(lon * R), np.sin(lat * R)])

X, Y = grid(W, H); D = back(X, Y); LAT, LON = ll(D); cell = 2 * HALF / W * 6371e3
way, z = L('way'), L('z'); landy = step(-1.2, 1.2, way)
# ---- towards the sun, in cells of the map: a step along the ground to the sun's side, through the projection
S = sun(*SUB); T = S - (D @ S)[..., None] * D; T /= np.linalg.norm(T, axis=-1, keepdims=True); q = D + T * 1e-4; q /= np.linalg.norm(q, axis=-1, keepdims=True); k = np.sqrt(2 / (1 + q @ C)); ux, uy = (q @ E) * k - X, (q @ N) * k - Y; n = np.hypot(ux, uy); ux, uy = ux / n, -uy / n      # (columns, rows)
JJ, II = np.mgrid[0:H, 0:W].astype(np.float32); at = lambda a, d, o=1: ndi.map_coordinates(a, [JJ + uy * d, II + ux * d], order=o, mode='nearest')
# ---- relief: the slope to the sun at two sizes, the small one stronger where the ground is wild
z1 = blur(z, .7); z4 = blur(z, 5); sl = (at(z1, 1) - at(z1, -1)) / (2 * cell); sb = (at(z4, 2) - at(z4, -2)) / (4 * cell); rel = -(sl + .8 * sb); say('slopes', np.percentile(rel, [1, 50, 99, 99.9])); rel = np.tanh(rel / .20) * .5 + .5
# ---- cast shadows: the height of the horizon to the sun's side, the Earth's own curve taken off, mountains 1.7 times their height
hor = np.zeros_like(z)
for d in [1, 2, 3, 4, 5, 7, 9, 12, 15, 19, 24, 30, 37, 46]: hor = np.maximum(hor, ((at(z, d) - z) * 1.7 - (d * cell) ** 2 / (2 * 6371e3)) / (d * cell))
hor = blur(hor, .6); say('horizon', np.percentile(hor, [50, 90, 99, 99.9])); hor = np.sqrt(np.clip(hor / .30, 0, 1))
# ---- the ground's colour: Blue Marble, land carried over the shore; valleys darker, snow on the high ground, as after a first autumn fall
bm = srgb2lin(L('bm')); bad = way < 1.0; _, ix = ndi.distance_transform_edt(bad, return_indices=True); c = bm[ix[0], ix[1]]
h2, h3 = blur(z, 2.5), blur(z, 9); cav = np.tanh((z - h2) / 260) * .26 + np.tanh((h2 - h3) / 420) * .18; sn = step(2450, 3100, z + 350 * cav + (LAT - 46) * 85) * landy; c = c * (1 + cav[..., None]); c = c * (1 - sn[..., None]) + np.array([.62, .68, .74], np.float32) * sn[..., None]
g = lum(c)[..., None]; c = np.clip(g + (c - g) * .80, 0, 1) * 1.55 + np.array([.004, .006, .007], np.float32); c = np.clip(c / (1 + .35 * lum(c)[..., None]), 0, 1); g = lum(c); say('ground', np.percentile(g[way > 0], [1, 50, 99]))
smooth = blur(c, 4); gs = lum(smooth); col = np.sqrt(np.clip(smooth / np.maximum(gs[..., None], 1e-4) * .33, 0, 1)); lm = np.sqrt(np.clip(g, 0, 1))
# ---- the towns by night: what is lighter than the moonlit ground, warm or white
nl = L('nl'); v = np.clip(nl[..., 0] * .6 + nl[..., 1] * .4 - (.035 + 1.0 * np.clip(nl[..., 2] - nl[..., 0], 0, 1)) - .03, 0, 1); lights = np.clip(v * 1.15, 0, 1) ** 1.6; say('lights', np.percentile(lights, [90, 99, 99.9])); lights = lights ** .4
# ---- one day's clouds: what is lighter than the ground or the sea below
def clouds(cl, gr, z=0):     # in the blue, where a desert is dark and a cloud is not
    b, r = cl[..., 2], cl[..., 0]; a = np.clip((b * .8 + np.minimum(r, b) * .2 - gr - .035) / (.84 - gr), 0, 1); a = np.where(z > 1900, a * (1 - .75 * step(1900, 2700, z) * step(.95, .5, a)), a); return .62 * a ** .8 + .38 * a * np.clip((b - .70) / .30, 0, 1)
b0 = L('bm'); gr = np.where(way > 0, b0[..., 2] * .9 + .10, .19); cld = clouds(L('cl'), blur(gr.astype(np.float32), 2), z); say('clouds', float((cld > .25).mean()))
# ---- the way to Italy's edge, and its lines
italy = lambda p: p.get('ADM0_A3') == 'ITA'; ax, ay = fwd(np.array([35.2, 47.4, 35.2, 47.4]), np.array([6.0, 6.0, 19.2, 19.2])); B = (float(ax.min()) - .01, float(ax.max()) + .01, float(ay.min()) - .01, float(ay.max()) + .01); s = max(B[1] - B[0], B[3] - B[2]); B = (B[0], B[0] + s, B[3] - s, B[3]); m = paint([('ne_10m_admin_0_countries', 255)], 512, 512, 2, keep=italy, box=B) > .5; dd = (ndi.distance_transform_edt(m) - ndi.distance_transform_edt(~m)).reshape(512, 2, 512, 2).mean((1, 3)) / 2; ita = np.clip(.5 + dd / 64, 0, 1)
def thin(p, tol):     # Douglas and Peucker, on the plane
    p = np.asarray(p); keep = np.zeros(len(p), bool); keep[[0, -1]] = True; st = [(0, len(p) - 1)]
    while st:
        i, j = st.pop()
        if j - i < 2: continue
        a, b = p[i], p[j]; d = b - a; l = np.hypot(*d); q = p[i + 1:j] - a; e = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / l if l > 1e-9 else np.hypot(q[:, 0], q[:, 1]); k = int(e.argmax())
        if e[k] > tol: k += i + 1; keep[k] = True; st += [(i, k), (k, j)]
    return p[keep]
lines = []; 
for P in rings('ne_10m_admin_0_countries', italy):
    x, y = fwd(np.array(P[0])[:, 1], np.array(P[0])[:, 0]); p = np.stack([x, y], 1); 
    if np.hypot(np.ptp(x), np.ptp(y)) > .006: n = int(np.hypot(x - x[0], y - y[0]).argmax()); lines.append(np.concatenate([thin(p[:n + 1], .00035), thin(p[n:], .00035)[1:]]))
say('Italy', len(lines), 'rings,', sum(map(len, lines)), 'points')
BIG = {'Rhine', 'Rhein', 'Rhin', 'Danube', 'Donau', 'Duna', 'Dunav', 'Dunărea', 'Dunaj', 'Po', 'Rhône', 'Rhone', 'Elbe', 'Labe', 'Oder', 'Odra', 'Vistula', 'Wisła', 'Loire', 'Seine', 'Garonne', 'Gironde', 'Ebro', 'Tagus', 'Tajo', 'Tejo', 'Duero', 'Douro', 'Guadalquivir', 'Guadiana', 'Thames', 'Severn', 'Shannon', 'Meuse', 'Maas', 'Weser', 'Tiber', 'Tevere', 'Sava', 'Drava', 'Tisza', 'Tisa', 'Maritsa', 'Glomma', 'Göta', 'Klarälven', 'Kemijoki', 'Daugava', 'Nemunas', 'Main', 'Mosel', 'Moselle', 'Saône', 'Inn', 'Lek', 'Waal', 'Nederrijn', 'Dordogne', 'Lot', 'Mureș', 'Olt', 'Siret', 'Warta', 'Bug', 'Neman', 'Trent', 'Ångermanälven', 'Umeälven', 'Dalälven', 'Adige'}
riv = []; got = set()
for ft in json.load(open(f'{RAW}/ne_10m_rivers_lake_centerlines.geojson'))['features']:
    p, g = ft['properties'], ft['geometry']; nm = {str(p.get('name') or p.get('NAME') or ''), str(p.get('name_en') or '')}
    if not g or not nm & BIG: continue
    for l in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']):
        a = np.array(l)[:, :2]; x, y = fwd(a[:, 1], a[:, 0]); 
        if np.abs(x).max() > HALF or np.abs(y - OFF).max() > HALF * ASPECT: continue
        got |= nm & BIG; riv.append(thin(np.stack([x, y], 1), .0008))
say('rivers', len(riv), sum(map(len, riv)), sorted(got))
def lin(ls): return dict(xy=np.round(np.concatenate(ls) * 32767).astype(np.int16).ravel(), n=np.array([len(l) for l in ls], np.uint16))
# ---- the whole Earth, coarse
gx = L('g_bm'); gc = srgb2lin(gx); g = lum(gc)[..., None]; sea = step(.035, .012, gx[..., 0]) * step(.02, .04, gx[..., 2] - gx[..., 0] + .03); gc = np.clip(g + (gc - g) * .80, 0, 1) * 1.55; _, ix = ndi.distance_transform_edt(sea > .4, return_indices=True); gc = gc[ix[0], ix[1]]
gl = L('g_nl'); v = np.clip(gl[..., 0] * .6 + gl[..., 1] * .4 - (.035 + np.clip(gl[..., 2] - gl[..., 0], 0, 1)) - .03, 0, 1); glight = (np.clip(v * 1.15, 0, 1) ** 1.6) ** .4
gc1 = L('g_cl'); gc1 = np.where(gc1.sum(-1, keepdims=True) < .02, .75, gc1); gcl = clouds(gc1, np.where(sea < .5, gx[..., 2] * .9 + .10, .19))
gc = np.maximum(gc, .02) * (1 - sea[..., None])      # (water is black there: the shader knows it by that)
P = dict(rel=pic(rel, None, 62), cld=pic(cld, None, 62), lum=pic(lm, 1280, 60), col=pic(col, 512, 85), dat=pic(np.stack([np.clip(.5 + way / 24, 0, 1), hor, lights], -1), 1024, 72, rgb444=True), gco=pic(np.sqrt(np.clip(gc, 0, 1)), 512, 74), gda=pic(np.stack([gcl, glight, gcl * 0], -1), None, 66, rgb444=True), ita=pic(ita, None, 90))
if '--keep' in sys.argv:
    for k, b in P.items(): open(f'{OUT}/{k}.avif', 'wb').write(b)
I, Rv = lin(lines), lin(riv)
write('europe', images=P, arrays=dict(ixy=I['xy'], inn=I['n'], rxy=Rv['xy'], rn=Rv['n']), meta=dict(c0=C0, half=HALF, asp=round(H / W, 6), off=OFF, sub=SUB, ita=[round(v, 5) for v in B], day='2023-09-08'))
