# the town's houses as plain numbers: whole rows joined where they stand as high as each other, their outlines, eaves and ridges, and how high the evening's shade lies on their walls
import sys, time, pickle, glob, math; from bake import *; import polar
import shapely; from shapely.geometry import Polygon, MultiPolygon; from shapely.ops import unary_union; from shapely.strtree import STRtree
INNER = 'in' in sys.argv; t0 = time.time(); R1 = 2560.; say = lambda *a: print(*a, round(time.time()-t0), 's', flush=True)
if INNER:   # (the houses within the park's edge: only where dive3 has one too, or a block of town-plan.mjs)
    import json; GH = [shapely.Point(a, b) for a, b, c in json.load(open(geo.D+'/gh.json'))]; GT = STRtree(GH); FL = unary_union([Polygon(q[3]) for q in json.load(open(geo.D+'/fill.json'))]).buffer(14)
P = []
for f in glob.glob(f'{geo.D}/lod2/n/*.pkl'):
    for foot, z0, lo, hi, _ in pickle.load(open(f, 'rb'))[0]:
        for rings in foot:
            if len(rings[0]) < 4: continue
            c = rings[0].mean(0); r = math.hypot(*c)
            if r > (1100 if INNER else R1) or r < (130 if INNER else 400): continue
            if (r < float(polar.r0(np.array(math.atan2(c[0], c[1]))))+66) != INNER: continue   # (the park's own, the town's)
            p = Polygon(rings[0], [q for q in rings[1:] if len(q) > 3]).buffer(0)
            if p.area < 14 or INNER and not (GT.query(p.buffer(3), predicate='intersects').size or FL.contains(p.representative_point())): continue
            P.append((p, z0, lo, hi))
say('parts', len(P))
# heights from the measured surface: the eaves round the edge, the ridge inside, over the ground at its foot
lat = lambda E, N: geo.tm(*geo.ll(*geo.warp('theirs', E, N)))
def tall(kind, E, N): X, Y = lat(np.asarray(E, 'f8'), np.asarray(N, 'f8')); return height(kind, X, Y)
G = []; H = []
for p, z0, lo, hi in P:
    a, b, c, d = p.bounds; s = max(1., math.sqrt((c-a)*(d-b)/60)); x, y = np.meshgrid(np.arange(a+s/2, c, s), np.arange(b+s/2, d, s)); x = x.ravel(); y = y.ravel(); m = shapely.contains_xy(p.buffer(-.8), x, y); G.append(np.c_[x[m], y[m]] if m.sum() > 3 else np.array([p.representative_point().coords[0]]))
n = np.cumsum([0]+[len(g) for g in G]); A = np.concatenate(G); D = tall('dom', A[:, 0], A[:, 1]); T = tall('dgm', A[:, 0], A[:, 1]); say('heights', len(A), np.isnan(D).mean())
for i, (p, z0, lo, hi) in enumerate(P):
    d = D[n[i]:n[i+1]]-T[n[i]:n[i+1]]; d = d[~np.isnan(d)]
    if len(d) < 4: d = np.array([lo-z0, hi-z0])
    q = np.percentile(d, [18, 50, 88]); H.append((max(2.5, min(lo-z0, q[1]) if lo-z0 > .5*q[1] else q[0]), q[1], q[2]))
H = np.array(H); area = np.array([p[0].area for p in P]); say('eaves', np.percentile(H[:, 0], [5, 50, 95]).round(1), 'ridge', np.percentile(H[:, 2], [5, 50, 95]).round(1))
# rows of houses: joined where they touch and stand about as high
geoms = [p[0].buffer(.35, join_style=2) for p in P]; tree = STRtree(geoms); I, J = tree.query(geoms, predicate='intersects'); k = I < J; I, J = I[k], J[k]; up = np.arange(len(P)); S = H*area[:, None]; W = area.copy()
def root(i):
    while up[i] != i: up[i] = up[up[i]]; i = up[i]
    return i
o = np.argsort(np.abs(H[I]-H[J]).max(1)); TOL = 3.2
for i, j in zip(I[o], J[o]):
    a, b = root(i), root(j)
    if a == b: continue
    if np.abs(S[a]/W[a]-S[b]/W[b]).max() > TOL+(3 if min(W[a], W[b]) < 60 else 0): continue
    up[b] = a; S[a] += S[b]; W[a] += W[b]
g = {}
for i in range(len(P)): g.setdefault(root(i), []).append(i)
say('rows', len(g)); rows = []
def dist(c): return math.hypot(c.x, c.y)
def tidy(p, tol, hole): p = p.buffer(tol, join_style=2).buffer(-2*tol, join_style=2).buffer(tol, join_style=2); return [Polygon(q.exterior, [h for h in q.interiors if Polygon(h).area > hole]).simplify(tol) for q in (p.geoms if p.geom_type == 'MultiPolygon' else [p]) if not q.is_empty]
for r, m in g.items():
    u = unary_union([geoms[i] for i in m]).buffer(-.35, join_style=2); h = S[r]/W[r]; z = min(P[i][1] for i in m)
    for p in (u.geoms if u.geom_type == 'MultiPolygon' else [u]):
        if p.is_empty: continue
        R = dist(p.centroid); k = 0 if INNER else min(1, max(0, (R-900)/1500))
        if p.area < 70+130*k or p.area*h[1] < 700+1500*k: continue   # (sheds in the yards: the picture has them)
        for q in tidy(p, 1.1+1.6*k, 60+130*k):
            if q.is_valid and q.area > 70+130*k: rows.append((q, *h, z))
n = lambda q: len(q.exterior.coords)-1+sum(len(h.coords)-1 for h in q.interiors)
say('polygons', len(rows), 'corners', sum(n(q[0]) for q in rows)); pickle.dump(rows, open(geo.D+'/town/'+('rows_in' if INNER else 'rows')+'.pkl', 'wb'))
R = np.array([dist(q[0].centroid) for q in rows]); c = np.array([n(q[0]) for q in rows]); print([(a, int((R < a).sum()), int(c[R < a].sum())) for a in (900, 1200, 1500, 1800, 2200, 2600)])
# which walls are to be seen: not where the next row is as high; front: from anywhere the seat goes (south-west of the spot)
E = []
for k, (q, e, m, r, z) in enumerate(rows):
    for out, ring in enumerate([q.exterior, *q.interiors]):
        a = np.array(ring.coords)
        if (out == 0) != ring.is_ccw: a = a[::-1]
        d = np.diff(a, axis=0); l = np.hypot(*d.T)+1e-9; nx, ny = d[:, 1]/l, -d[:, 0]/l; E.append(np.c_[a[:-1], a[1:], nx, ny, np.full(len(l), k), np.full(len(l), e)])
E = np.concatenate(E); mx = (E[:, 0]+E[:, 2])/2; my = (E[:, 1]+E[:, 3])/2; o = np.stack([tall('dom', mx+E[:, 4]*d, my+E[:, 5]*d)-tall('dgm', mx, my) for d in (3., 5.)]).min(0); party = o > E[:, 7]-1.5; b = np.radians(47); front = np.zeros(len(E), bool)
for Z in np.arange(1.5, 3.61, .15): u = 10**Z*2.42; front |= ((-u*math.sin(b)-mx)*E[:, 4]+(-u*math.cos(b)-my)*E[:, 5]) > 0
print('edges', len(E), 'party', party.mean().round(2), 'front', (front & ~party).sum(), 'back', (~front & ~party).sum())
