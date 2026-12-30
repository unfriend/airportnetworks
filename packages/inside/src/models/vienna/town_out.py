# rows of houses, clumps of trees and towers as the story reads them: whole decimetres, each ring from corner to corner; how high the evening's shade lies at the two ends of every wall
import sys, time, pickle, math, json; from bake import *; import polar; import shapely
from shapely.geometry import Polygon, Point; from shapely.strtree import STRtree
INNER = 'in' in sys.argv; t0 = time.time(); say = lambda *a: print(*a, round(time.time()-t0), 's', flush=True); S = 2700; n = 2*S; f = geo.D+'/town/ras.npz'
if not os.path.exists(f):
    D = np.zeros((n, n), 'f4'); G = np.zeros((n, n), 'f4'); Q = np.zeros((n, n), 'f4')
    for j in range(0, n, 900):
        E, N = np.meshgrid(np.arange(n)-S+.5, S-np.arange(j, j+900)-.5); la, lo = geo.ll(*geo.warp('theirs', E, N)); X, Y = geo.tm(la, lo); d = height('dom', X, Y); g = height('dgm', X, Y); g = np.where(np.isnan(g), 160 if np.isnan(g).all() else np.nanmedian(g), g); D[j:j+900] = np.where(np.isnan(d), g, d); G[j:j+900] = g
        P = photo(17, la, lo)[0]*np.array([1.03, .935, 1.16]); Q[j:j+900] = nd.gaussian_filter((2*P[..., 1]-P[..., 0]-P[..., 2])/(P.sum(-1)+1e-4), 1); say('raster', j)
    np.savez(f, D=D.astype('f4'), G=G.astype('f4'), Q=Q.astype('f2'))
z = np.load(f); D, G, Q = z['D'], z['G'], z['Q']; h = np.clip(D-G, 0, 260); rows = pickle.load(open(geo.D+'/town/'+('rows_in' if INNER else 'rows')+'.pkl', 'rb')); px = lambda x, y: (np.asarray(x)+S-.5, S-np.asarray(y)-.5)
B = houses(0, 0, S, n) > 0; TAN = math.tan(math.radians(22))
seen = lambda x, y: math.cos(math.atan2(x, y)-math.radians(227))   # 1 to the south-west
@nb.njit(parallel=True, fastmath=True, cache=True)
def rise(D, G, x, y):   # how high over the ground the shade stands at a place, the sun in the west
    o = np.zeros(len(x), np.float32)
    for k in nb.prange(len(x)):
        i, j = int(x[k]+.5), int(y[k]+.5)
        if i < 0 or j < 0 or i >= D.shape[1] or j >= D.shape[0]: continue
        g = G[j, i]; m = 0.
        for t in range(2, 170):
            if i-t < 0: break
            m = max(m, D[j, i-t]-g-(t-.5)*TAN)
        o[k] = m
    return o
P, R, F, X, W = [], [], [], [], []; T = {'walls': 0, 'faces': 0}
def ring(a, kind): a = np.round(np.asarray(a)[:-1]*10).astype(int); R.append((kind, len(a))); X.append(a); return a
def ccw(c, up): a = np.array(c); s = np.dot(a[:-1, 0], a[1:, 1])-np.dot(a[1:, 0], a[:-1, 1]); return a if (s > 0) == up else a[::-1]
def put(q, eave, ridge, inset, kind, tint, least=22):   # -> laid down: its rings, its faces; back: the eaves' rings
    top = []
    if inset > 0:
        r = q.buffer(-inset, join_style=2, mitre_limit=2.).simplify(.7); top = [p for p in (r.geoms if r.geom_type == 'MultiPolygon' else [r]) if not p.is_empty and p.area > least and p.is_valid]
        if sum(p.area for p in top) < .10*q.area or not all(q.contains(p) for p in top): top = []
    rings = [ccw(q.exterior.coords, True)]+[ccw(i.coords, False) for i in q.interiors]; kinds = [0]*len(rings); faces = []
    if top:
        outer = [0]; left = list(range(1, len(rings)))
        for p in top:
            k = len(rings); rings.append(ccw(p.exterior.coords, True)); kinds.append(1); outer.append(k); cap = [k]
            for i in p.interiors:
                k = len(rings); rings.append(ccw(i.coords, False)); kinds.append(1); cap.append(k); H = Polygon(i.coords); mine = [j for j in left if H.contains(Point(rings[j][0]))]; left = [j for j in left if j not in mine]; faces.append([k]+mine)
            faces.append(cap)
        faces.append(outer+left)
    else: faces.append(list(range(len(rings))))
    if len(rings) > 250: return None
    P.append((int(round(eave*10)), int(round((ridge if top else eave)*10)), len(rings), len(faces), kind*32+tint))
    for r, k in zip(rings, kinds): ring(r, k)
    for c in faces: F.append(len(c)); F.extend(c); T['faces'] += sum(len(rings[i])-1 for i in c)-2+2*(len(c)-1)
    return [r for r, k in zip(rings, kinds) if k == 0]
rng = np.random.default_rng(5); E = []
def order(p): c = p.centroid; b = (math.degrees(math.atan2(c.x, c.y))+360) % 360; r = math.hypot(c.x, c.y); return (6, 0) if INNER else (int(b//60) % 6, 0 if r < 1450 else 1)
rows = [q for q in rows if q[0].is_valid]; 
# trees: what is green and high and no house, as clumps; those round the park and before the seat
from skimage.measure import find_contours, label, regionprops
can = nd.binary_opening((h > 4) & ~B & (Q > .05), iterations=1); soft = nd.gaussian_filter(can.astype('f4'), 1.6); trees = []
yy, xx = np.mgrid[0:n:1, 0:n:1].astype('f4'); rr = np.hypot(xx-S+.5, S-yy-.5); soft[rr > 1750] = 0; del yy, xx, rr
big = [Polygon(np.c_[c[:, 1]-S+.5, S-c[:, 0]-.5]).buffer(0) for c in find_contours(soft, .45) if len(c) > 14]; big = [p for p in big if p.geom_type == 'Polygon']
outs = [p for p in big if p.area > 60]; tr = STRtree(outs)
hole = {}
for i, p in enumerate(outs):   # (a contour inside another is a clearing in it)
    c = p.representative_point(); inside = [j for j in tr.query(c, predicate='within') if j != i and outs[j].area > p.area]
    if len(inside) % 2: hole.setdefault(min(inside, key=lambda j: outs[j].area), []).append(p)
    else: hole.setdefault(i, [])
for i, hs in hole.items():
    p = outs[i]; q = Polygon(p.exterior, [o.exterior for o in hs if o.area > 250]).simplify(1.5).buffer(0)
    for q in (q.geoms if q.geom_type == 'MultiPolygon' else [q]):
        if q.area < 60 or not q.is_valid: continue
        c = q.representative_point(); r = math.hypot(c.x, c.y)
        if r < float(polar.r0(np.array(math.atan2(c.x, c.y))))+60: continue
        k = seen(c.x, c.y)
        if r > 1150+600*max(0, k): continue
        if q.area < 90 and r > 1000: continue
        trees.append(q)
trees = [] if INNER else trees; say('clumps', len(trees), 'corners', sum(len(t.exterior.coords) for t in trees))
def mean(q, p):
    a, b, c, d = q.bounds; x, y = np.meshgrid(np.arange(a, c, 2.), np.arange(b, d, 2.)); x = x.ravel(); y = y.ravel(); m = shapely.contains_xy(q, x, y)
    if m.sum() < 2: return 8.
    i, j = px(x[m], y[m]); return float(np.percentile(h[np.clip(j.round().astype(int), 0, n-1), np.clip(i.round().astype(int), 0, n-1)], p))
# towers: what stands well over the roofs round it: rings at the heights where it narrows
th = h-nd.grey_opening(h, 27); lab = label((th > 9) & (h > 24) & ~(can & ~B)); towers = []
base = {id(q): None for q in rows}; tree = STRtree([q[0] for q in rows])
for p in regionprops(lab):
    if p.area < 12 or p.area > 1500: continue
    cy, cx = p.centroid; x, y = cx-S+.5, S-cy-.5; r = math.hypot(x, y)
    if r > 2400 or r < float(polar.r0(np.array(math.atan2(x, y))))+60: continue
    sl = p.slice; a, b, c, d = max(0, sl[0].start-3), min(n, sl[0].stop+3), max(0, sl[1].start-3), min(n, sl[1].stop+3); H = h[a:b, c:d]; M = lab[a:b, c:d] == p.label; top = np.percentile(H[M], 99.5) if p.area > 60 else H[M].max(); at = [k for k in tree.query(Point(x, y), predicate='intersects')]; low = max([rows[k][1] for k in at] or [0.]); low = low if low < top-6 else 0.
    if top-low < 9 or top < 32: continue
    if p.area > 260 and (H[M] > top-5).mean() > .5: continue   # (a block of flats: a row of its own)
    L = []
    for q in (0, .22, .45, .66, .82, .93):
        lev = max(low, float(np.percentile(H[M], 8))-4)+q*(top-max(low, float(np.percentile(H[M], 8))-4)); m = M & (H > lev); 
        if m.sum() < 1: break
        jj, ii = np.nonzero(m); L.append((lev, math.sqrt(m.sum()/math.pi)*.95, ii.mean()+c-S+.5, S-(jj.mean()+a)-.5))
    if len(L) < 3: continue
    L[0] = (max(0, low-1) if low else 0, *L[0][1:]); L.append((top+1.5, .25, *L[-1][2:])); towers.append(L)
towers = [] if INNER else towers; say('towers', len(towers), sorted([(round(t[-1][0]), round(t[0][2]), round(t[0][3]), round(t[0][1], 1)) for t in towers], reverse=True)[:12])
# laid down, sector by sector
all_ = [(order(q[0]), 0, q) for q in rows]+[(order(t), 1, t) for t in trees]; all_.sort(key=lambda a: a[0]); cuts = []; last = None
for key, kind, q in all_:
    if key != last: cuts.append([*key, len(P)]); last = key
    if kind == 0:
        g, e, m, r, z0 = q; g = shapely.geometry.polygon.orient(g); R_ = math.hypot(*g.centroid.coords[0]); fine = R_ < 1500 and r-e > 1.8 and g.area > 160; c = g.centroid; tint = int(rng.integers(0, 32))
        eaves = put(g, e if fine else max(e, m-.5), min(r, e+7), 4.2 if fine else 0, 0, tint)
        if eaves is None: continue
        for a in eaves:
            a = np.asarray(a); d = np.diff(a, axis=0); l = np.hypot(*d.T)+1e-9; nx, ny = d[:, 1]/l, -d[:, 0]/l; mx = (a[:-1, 0]+a[1:, 0])/2; my = (a[:-1, 1]+a[1:, 1])/2
            def over(d): i, j = px(mx+nx*d, my+ny*d); return h[np.clip(j.round().astype(int), 0, n-1), np.clip(i.round().astype(int), 0, n-1)]
            party = np.minimum(over(3.), over(5.)) > e-1.5; front = np.zeros(len(l), bool); bb = math.radians(47)
            for Z in np.arange(1.5, 3.7, .15): u = 10**Z*2.42; front |= ((-u*math.sin(bb)-mx)*nx+(-u*math.cos(bb)-my)*ny) > 0
            sun = nx < -.03; s = [rise(D, G, *[np.asarray(v, 'f8') for v in px(a[:-1, 0]*(1-k)+a[1:, 0]*k+nx*1.5, a[:-1, 1]*(1-k)+a[1:, 1]*k+ny*1.5)]) for k in (.08, .92)]
            for i in range(len(l)): W.append((0 if party[i] else 1 if front[i] else 2, int(min(255, s[0][i]*2)) if sun[i] else 255, int(min(255, s[1][i]*2)) if sun[i] else 255)); T['walls'] += 2*(not party[i])*(front[i])
    else:
        t = mean(q, 60); put(shapely.geometry.polygon.orient(q), 1.5, min(20, max(6, t)), 2.6, 1, 0, 8)
cuts.append([9, 9, len(P)])
X = [np.vstack([a[:1], np.diff(a, axis=0)]) for a in X]; out = {'P': np.array(P, 'u2'), 'R': np.array(R, 'u2'), 'F': np.array(F, 'u1'), 'X': np.concatenate(X).astype('i2'), 'W': np.array(W, 'u1'), 'cuts': np.array(cuts, 'u2'), 'towers': np.array([[len(t)] for t in towers], 'u1').reshape(-1, 1), 'rings': np.round(np.array([v for t in towers for v in t]).reshape(-1, 4)*10).astype('i2')}
assert np.abs(np.concatenate(X)).max() < 32767
import gzip; print({k: (v.shape, len(gzip.compress(v.T.tobytes(), 9))) for k, v in out.items()}); np.savez(geo.D+('/town/geo_in.npz' if INNER else '/town/geo.npz'), **out); say('triangles: walls', T['walls'], 'tops', T['faces'], 'cuts', cuts)
