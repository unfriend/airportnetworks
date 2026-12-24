"""data/europe.bin, step 2: the maps of europe_maps.py made into the pictures the set reads, the lines (Italy, the great rivers) and the places.

  python europe.py <raw folder> <work folder>

Pictures (all AVIF or WebP, grey ones on the card as one byte a cell; the projection is europe_maps.py's):
  rel   2048  R: how steeply the ground climbs away from the morning sun (.5: flat); lit in the shader for any height of the sun
  cld   2048  clouds: cover up to .6, above it their thickness
  lum   1280  R: how light the ground is (square root), beside its smooth colour in `col`; G: the towns' light at night (0.4th power)
  col    384  the ground's smooth colour, square-root linear
  dat   1024  R: the way to the shore (.5: the shore, + land), G: how high the horizon stands towards the sun (cast shadows)
  gco0..5  320, gda0..5  416  the whole Earth on the six faces of a cube: how light the ground is (0: water) and how tan; clouds, lights
  ita    512  the way to Italy's edge
and one mesh, the piece of bowel (europe_bowel.py)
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
# the great rivers, each one smooth line from its upper course to the sea: the pieces of its names joined, the longest way through them, and what nobody sees from orbit (bends under some 25 km) smoothed out
ALIAS = dict(Rhine='Rhine Rhein Rhin Waal', Danube='Danube Donau Duna Dunav Dunărea Dunaj', Po='Po', Rhone='Rhône Rhone', Elbe='Elbe Labe', Oder='Oder Odra', Vistula='Vistula Wisła', Loire='Loire', Seine='Seine', Garonne='Garonne Gironde', Ebro='Ebro', Tagus='Tagus Tajo Tejo', Douro='Duero Douro', Guadalquivir='Guadalquivir', Thames='Thames', Weser='Weser Werra Fulda', Nemunas='Nemunas Neman', Daugava='Daugava', Glomma='Glomma Glåma')
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
feats = [(str(f_['properties'].get('name') or ''), str(f_['properties'].get('name_en') or ''), f_['geometry']) for f_ in json.load(open(f'{RAW}/ne_10m_rivers_lake_centerlines.geojson'))['features'] if f_['geometry']]; riv = []; got = []
for rn_, al in ALIAS.items():
    al = set(al.split()); P_ = [np.array(l)[:, :2] for a, b, g in feats if a in al or b in al for l in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates'])]
    if not P_: continue
    V = np.concatenate(P_); x, y = fwd(V[:, 1], V[:, 0]); V = np.stack([x, y], 1); n = len(V); e = []; o = 0; ends = []
    for l in P_: e += [(o + k, o + k + 1) for k in range(len(l) - 1)]; ends += [o, o + len(l) - 1]; o += len(l)
    from scipy.spatial import cKDTree as KD
    dd, ii = KD(V).query(V[ends], k=min(8, n), distance_upper_bound=.012); e += [(ends[a], int(b)) for a in range(len(ends)) for b, d in zip(ii[a], dd[a]) if np.isfinite(d) and b != ends[a]]   # (pieces that end within some 75 km of one another belong together: a lake or a border lies between)
    e = np.array(e); w = np.hypot(*(V[e[:, 0]] - V[e[:, 1]]).T) + 1e-7; G_ = coo_matrix((np.concatenate([w, w]), (np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]]))), (n, n)).tocsr(); far = lambda a: np.where(np.isfinite(dijkstra(G_, indices=a)), dijkstra(G_, indices=a), -1)
    big = max(range(0, n, max(1, n // 40)), key=lambda a: (far(a) >= 0).sum()); a = int(far(big).argmax()); d, pr = dijkstra(G_, indices=a, return_predecessors=True); b = int(np.where(np.isfinite(d), d, -1).argmax()); pa = [b]
    while pa[-1] != a: pa.append(int(pr[pa[-1]]))
    p = V[pa]; shore = lambda q: float(ndi.map_coordinates(way, [[(OFF + HALF * ASPECT - q[1]) / (2 * HALF * ASPECT) * H], [(q[0] + HALF) / (2 * HALF) * W]], order=1, mode='nearest')[0])
    if shore(p[0]) < shore(p[-1]): p = p[::-1]
    t = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); L_ = t[-1]; m = max(24, int(L_ / .0006)); tt_ = np.linspace(0, L_, m); q = np.stack([np.interp(tt_, t, p[:, k]) for k in (0, 1)], 1); q = ndi.gaussian_filter1d(q, 4.2, axis=0, mode='nearest'); k_ = max(10, min(44, int(L_ / .0042))); q = q[np.linspace(0, m - 1, k_).round().astype(int)]
    if np.abs(q[:, 0]).max() > HALF or np.abs(q[:, 1] - OFF).max() > HALF * ASPECT: print('outside', rn_); continue
    riv.append(q); got.append((rn_, round(L_ * 6371), round(shore(q[0]), 1), round(shore(q[-1]), 1)))
say('rivers', len(riv), sum(map(len, riv)), got)
def lin(ls): return dict(xy=np.round(np.concatenate(ls) * 32767).astype(np.int16).ravel(), n=np.array([len(l) for l in ls], np.uint16))
# ---- the whole Earth, evenly: six faces of a cube, so no place of it is drawn out (a flat map is, at its far side, and that side faces us at both joins). A cube's map is finest at its corners: one of them is turned to
# the place that faces us there, the Caribbean's edge (7 N 66 W). Worked out on the raw tiles' own grid, 6.5 km a cell, and only then averaged down
def raw(k, ext): return np.concatenate([np.concatenate([np.asarray(Image.open(f'{RAW}/tiles/{k}-w{j}{i}.{ext}').convert('RGB'), np.float32) / 255 for i in range(4)], 1) for j in range(2)])
gx = raw('bm', 'jpg'); GH, GW = gx.shape[:2]; glat = 90 - (np.arange(GH) + .5) / GH * 180; gc = srgb2lin(gx); g = lum(gc)[..., None]; sea = step(.035, .012, gx[..., 0]) * step(.02, .04, gx[..., 2] - gx[..., 0] + .03); gc = np.clip(g + (gc - g) * .80, 0, 1) * 1.55
v = raw('nl', 'png'); v = np.clip(v[..., 0] * .6 + v[..., 1] * .4 - (.035 + np.clip(v[..., 2] - v[..., 0], 0, 1)) - .03, 0, 1); glight = np.clip(v * 1.15, 0, 1) ** 1.6
cl = raw('cl', 'jpg'); cl = np.where(cl.sum(-1, keepdims=True) < .02, .75, cl)
# (the sun's glitter on the sea stands in the satellite's strips as smooth grey bands: what is grey over a degree and more, and no brighter than a thin veil, is taken off the sea between the tropics; a storm's white shield stays)
low = ndi.maximum_filter(ndi.minimum_filter(cl[..., 2], 17, mode='wrap'), 17, mode='wrap'); low = blur(low, 5); band = np.clip(low - .19, 0, 1) * step(.62, .46, low) * (sea > .5) * step(42, 32, np.abs(glat))[:, None]; cl = cl - blur(band.astype(np.float32), 2)[..., None]
gcl = clouds(cl, np.where(sea < .5, gx[..., 2] * .9 + .10, .19))
tops = cl[..., 2]; fine = np.clip((tops - blur(tops, 3)) / .10, -1, 1) * .5 + np.clip((blur(tops, 2) - blur(tops, 14)) / .16, -1, 1) * .5; gcl = np.where(gcl > .55, np.clip(gcl + .30 * fine * step(.55, .75, gcl) - .14 * step(.75, .95, gcl), .50, 1), gcl)      # (a storm's bands and its eye stand out of the white by a few parts in a hundred only: made plainer, nothing added)

F = [-.9700, -.0900, .2250]; F = np.array(F) / np.linalg.norm(F); q = np.cross(F, [0, 1, 0]); q /= np.linalg.norm(q); q2 = np.cross(q, F); a0 = np.array([np.sqrt(2 / 3), 0]); CUBE = np.array([F / np.sqrt(3) + np.sqrt(2 / 3) * (np.cos(t) * q + np.sin(t) * q2) for t in (np.pi / 2, np.pi / 2 - 2 * np.pi / 3, np.pi / 2 + 2 * np.pi / 3)])      # (its three axes, in the ball's own frame: x east, y north, z up over C0)
if np.linalg.det(CUBE) < 0: CUBE = CUBE[[0, 2, 1]]
def cube(m, n, ss):      # six faces as WebGL lays them (+x -x +y -y +z -z), each cell the mean of ss x ss
    t = (np.arange(n * ss) + .5) / (n * ss) * 2 - 1; s_, t_ = np.meshgrid(t, t); o = np.ones_like(s_); out = []; m = np.concatenate([m[:, -2:], m, m[:, :2]], 1)
    for f in [(o, -t_, -s_), (-o, -t_, s_), (s_, o, t_), (s_, -o, -t_), (s_, -t_, o), (-s_, -t_, -o)]:
        d = np.stack(f, -1); d /= np.linalg.norm(d, axis=-1, keepdims=True); d = d @ CUBE; la, lo = ll(d[..., :1] * E + d[..., 1:2] * N + d[..., 2:] * C); r, c = (90 - la) / 180 * GH - .5, (lo + 180) / 360 * GW + 1.5
        g_ = lambda a: ndi.map_coordinates(a, [r, c], order=1, mode='nearest').reshape(n, ss, n, ss).mean((1, 3)); out.append(g_(m) if m.ndim == 2 else np.stack([g_(m[..., k]) for k in range(m.shape[2])], -1))
    return out
# the ground in two numbers: how light (its square root; water is 0, the shader knows it by that) and how far from the woods' green to the deserts' tan
wet = np.maximum(gc, .02) * (1 - sea[..., None]); w_ = np.where(sea < .1, 1, 0) * np.cos(glat * R)[:, None]; ch = gc / np.maximum(lum(gc)[..., None], 1e-3); pick_ = (np.random.default_rng(1).random(w_.shape) < .02 * w_); A = ch[pick_]; mean = A.mean(0); _, _, Vt = np.linalg.svd(A - mean, full_matrices=False); ax_ = Vt[0] * np.sign(Vt[0][0]); tt = (ch - mean) @ ax_; t0, t1 = np.percentile(tt[pick_], [1, 99]); tan = np.clip((tt - t0) / (t1 - t0), 0, 1); say('ground: green', (mean + ax_ * t0).round(3), 'tan', (mean + ax_ * t1).round(3))
NC, NG = 416, 320; lw = lum(wet); c_l = cube(np.stack([lw, lw * tan], -1).astype(np.float32), NG, 4); c_c = cube(np.stack([gcl, glight], -1).astype(np.float32), NC, 3)
gco, gda = [], []
for a in c_l: s1 = blur(a[..., 0], 6) + 1e-5; t2 = np.where(a[..., 0] > .004, a[..., 1] / np.maximum(a[..., 0], 1e-4), blur(a[..., 1], 6) / s1); gco.append(np.stack([np.sqrt(np.clip(a[..., 0], 0, 1)), t2, 0 * t2], -1))
for a in c_c: gda.append(np.stack([a[..., 0], a[..., 1] ** .4, 0 * a[..., 0]], -1))
if '--keep' in sys.argv: Image.fromarray((np.concatenate([np.concatenate(gda, 1)[::2, ::2], np.concatenate([np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype('u1')).resize((NC // 2, NC // 2))) / 255 for x in gco], 1)]).clip(0, 1) * 255).astype('u1')).save(f'{OUT}/cube.jpg', quality=90)
P = dict(rel=pic(rel, None, 62), cld=pic(cld, None, 62), lum=pic(np.stack([lm, lights, lm * 0], -1), 1280, 66, rgb444=True), col=pic(col, 384, 85), dat=pic(np.stack([np.clip(.5 + way / 24, 0, 1), hor, hor * 0], -1), 1024, 72, rgb444=True), ita=pic(ita, None, 90))
for k in range(6): P[f'gco{k}'] = pic(gco[k], None, 74, rgb444=True); P[f'gda{k}'] = pic(gda[k], None, 74, rgb444=True)
if '--keep' in sys.argv:
    for k, b in P.items(): open(f'{OUT}/{k}.avif', 'wb').write(b)
I, Rv = lin(lines), lin(riv)
from europe_bowel import bowel
write('europe', dict(bowel=bowel()), images=P, arrays=dict(ixy=I['xy'], inn=I['n'], rxy=Rv['xy'], rn=Rv['n']), meta=dict(cube=[round(float(v), 6) for v in CUBE.ravel()], ground=[[round(float(v), 4) for v in mean + ax_ * t0], [round(float(v), 4) for v in ax_ * (t1 - t0)]], c0=C0, half=HALF, asp=round(H / W, 6), off=OFF, sub=SUB, ita=[round(v, 5) for v in B], day='2023-09-08'))
