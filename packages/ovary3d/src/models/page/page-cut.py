# From the layout and the painter's distances: the flat pieces of the page (sheet, hollows, each thing's cut face), the rings drawn by
# hand, the squares' votes, the paint's map, the neighbour threads. Writes page-cut.json and the pictures page.mjs packs (cut/*.webp).
import json, os, math
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import Delaunay
from skimage import measure
import shapely, shapely.geometry as sg, shapely.ops as so
import mapbox_earcut as ec
from PIL import Image
here = os.environ.get('OVARY3D_PAGE') or os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(here, "cut"), exist_ok=True)   # (the work folder: every file these three write)
J = json.load(open(os.path.join(here, 'page-layout.json'))); W, H = J['W'], J['H']; KINDS = J['kinds']; out = dict(W=W, H=H, kinds=KINDS, theca={})
MX, MY = .115, .105   # the glass past the picture
def tri(poly):
    r = [np.array(poly.exterior.coords)[:-1]] + [np.array(i.coords)[:-1] for i in poly.interiors]; v = np.concatenate(r); return v, ec.triangulate_float64(v, np.cumsum([len(q) for q in r]).astype(np.uint32)).reshape(-1, 3)
def pieces(geom, step=.125):   # cut into upright strips, so that the sheet can bend
    V, T, n = [], [], 0; x0, y0, x1, y1 = geom.bounds; k = math.floor(x0 / step)
    while k * step < x1:
        g = geom.intersection(sg.box(k * step, -9, (k + 1) * step, 9)); k += 1
        for p in getattr(g, 'geoms', [g]):
            if p.geom_type != 'Polygon' or p.area < 1e-7: continue
            v, t = tri(p); V.append(v); T.append(t + n); n += len(v)
    v = np.concatenate(V); t = np.concatenate(T); q, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True); t = inv.reshape(-1)[t]; ar = lambda t: (lambda A, B: A[:, 0] * B[:, 1] - A[:, 1] * B[:, 0])(q[t[:, 1]] - q[t[:, 0]], q[t[:, 2]] - q[t[:, 0]]); t = t[np.abs(ar(t)) > 1e-9]; a = ar(t); t[a < 0] = t[a < 0][:, ::-1]; return q, t
def loop(F, px, tol):   # the zero line of a field, longest loop, in units
    c = max(measure.find_contours(np.pad(F, 1, constant_values=9), 0), key=len) - 1; P = np.stack([(c[:, 1] + .5) * px - W / 2, H / 2 - (c[:, 0] + .5) * px], 1); p = sg.Polygon(P).buffer(0)
    if p.geom_type != 'Polygon': p = max(p.geoms, key=lambda q: q.area)
    return p.simplify(tol)
flat = lambda a, n=4: [round(float(v), n) for v in np.asarray(a).reshape(-1)]
for which in ('young', 'old'):
    if not os.path.exists(os.path.join(here, f'{which}-where.npz')): continue
    Z = np.load(os.path.join(here, f'{which}-where.npz')); D, I, HO, RM = Z['D'], Z['I'], Z['HO'], Z['R']; ny, nx = D.shape; px = W / nx; L = J[which]; T = L['things']; R = np.random.default_rng(L['seed'] + 7); O = out[which] = {}
    polys, holes = {}, {}
    for t in T:
        k = t['id']; F = np.where(I == k, D, 9.); s = t['r'][0] if t['shape'] != 'tube' else t['sec'][2]
        if (F < 0).sum() < 30: print('too small', which, k, t['kind']); continue
        polys[k] = loop(F, px, .0007 + .0025 * min(s, .3))
        if t.get('stage') == 'antral' or t['kind'] == 'cyst': holes[k] = loop(np.where(I == k, HO, 9.), px, .0009)
    # the sheet, its corners rounded, the hollows out of it
    sheet = sg.box(-W / 2 - MX + .07, -H / 2 - MY + .07, W / 2 + MX - .07, H / 2 + MY - .07).buffer(.07, 8); hs = so.unary_union(list(holes.values()))
    v, t_ = pieces(sheet.difference(hs)); O['sheet'] = dict(v=flat(v), t=t_.reshape(-1).tolist()); v, t_ = pieces(hs); O['hollow'] = dict(v=flat(v), t=t_.reshape(-1).tolist())
    O['caps'] = {}
    for k, p in polys.items():
        g = p.difference(holes[k]) if k in holes else p; v, t_ = pieces(g); O['caps'][str(k)] = dict(v=flat(v), t=t_.reshape(-1).tolist())
    O['holes'] = {str(k): flat(np.array(p.exterior.coords)[:-1]) for k, p in holes.items()}
    # rings, as a hand draws them: a little outside, never quite round, the end running past the start
    order = {k: q for q, k in enumerate(sorted(polys, key=lambda k: (0 if k in FIRST else 1, FIRST.index(k) if k in FIRST else R.uniform())))} if (FIRST := [next(t['id'] for t in T if t['kind'] == q) for q in ('follicle', 'albicans', 'vessel', 'macrophage', 'cyst') if any(t['kind'] == q for t in T)]) else {}
    O['rings'] = []
    for k, p in polys.items():
        s = math.sqrt(p.area / math.pi); q = p.buffer(.010 + .035 * s, 12).simplify(.0005); c = np.array(q.exterior.coords)[:-1]; ln = q.exterior.length; n = int(np.clip(ln / .030, 18, 90)); a0 = R.uniform(0, 1); over = R.uniform(.03, .09); m = n + int(n * over) + 1; P = []
        ph = R.uniform(0, 6.28, 4)
        for i in range(m + 1):
            u = i / n; b = q.exterior.interpolate(((a0 + u) % 1.) * ln); d = np.array([b.x, b.y]) - np.array([p.centroid.x, p.centroid.y]); r = np.hypot(*d); wv = 1 + (.012 + .0035 / s) * .5 * (math.sin(6.28 * u * 2 + ph[0]) + .6 * math.sin(6.28 * u * 3.3 + ph[1])) + (.035 + .02 * R.uniform()) * (u - .5) * R.choice([1, 1]) * (1 if ph[2] > 3.14 else -1); P.append([p.centroid.x + d[0] * wv, p.centroid.y + d[1] * wv])
        P = np.array(P); P = ndi.gaussian_filter1d(P, 1.1, axis=0, mode='nearest'); O['rings'].append(dict(id=k, kind=KINDS.index(T[k]['kind']), order=order[k], pts=flat(P)))
    # squares
    S = W / 24; NXT, NYT = 26, 18; O['tiles'] = []; tis = RM > 0; X = np.arange(nx) * px - W / 2 + px / 2; Y = H / 2 - np.arange(ny) * px - px / 2; votes = []
    for j in range(NYT):
        for i in range(NXT):
            x0 = -NXT / 2 * S + i * S; y1 = NYT / 2 * S - j * S; sx = (X >= x0) & (X < x0 + S); sy = (Y <= y1) & (Y > y1 - S); m = tis[np.ix_(sy, sx)]; tf = m.mean() if m.size else 0; c = np.zeros(5); d = D[np.ix_(sy, sx)]; ii = I[np.ix_(sy, sx)]
            for k in np.unique(ii[(d < 0)]): c[KINDS.index(T[k]['kind'])] += ((ii == k) & (d < 0)).mean()
            c *= [1.25, 2.6, 1, 1, 0]; b = int(np.argmax(c)); v = b if c[b] > .20 else 5; votes.append([i, j, round(float(tf), 3), v])
    real = [q for q in votes if q[2] > .12 and q[3] < 5]; wrong = R.choice(len(real), 6, replace=False)
    for w in wrong: q = real[w]; q[3] = int(R.choice([a for a in (0, 1, 2, 3, 5) if a != q[3]]))
    O['tiles'] = votes; O['wrong'] = [real[w][:2] for w in wrong]
    # neighbours: each thing with what lies next to it
    ids = sorted(polys); C = np.array([[polys[k].centroid.x, polys[k].centroid.y] for k in ids]); E = {}
    for s in Delaunay(C).simplices:
        for a, b in ((0, 1), (1, 2), (0, 2)): i, j = sorted((int(s[a]), int(s[b]))); E[i, j] = float(np.hypot(*(C[i] - C[j])))
    deg = np.zeros(len(ids), int); keep = []
    for (i, j), d in sorted(E.items(), key=lambda q: q[1]):
        if d > .62 or (d > .34 and min(deg[i], deg[j]) >= 2) or max(deg[i], deg[j]) >= 7: continue
        keep.append([i, j]); deg[i] += 1; deg[j] += 1
    O['nodes'] = [[ids[i], KINDS.index(T[ids[i]]['kind']), *flat(C[i]), round(math.sqrt(polys[ids[i]].area / math.pi), 4)] for i in range(len(ids))]; O['edges'] = keep
    # the map: R how near an edge (128 there, more inside), G the kind (of the nearest thing), B when the paint gets there
    nw = 768; f = nx // nw; Di = D[:, :].copy(); idx = ndi.distance_transform_edt(I < 0, return_distances=False, return_indices=True); In = I[idx[0], idx[1]]; far = I < 0
    sd = np.clip(-np.where(far, 9, Di) / .04, -1, 1); arr = np.zeros_like(D); yy, xx = np.meshgrid(Y, X, indexing='ij'); nz = ndi.gaussian_filter(R.standard_normal(D.shape), 14); nz /= nz.std(); n2 = ndi.gaussian_filter(R.standard_normal(D.shape), 3); n2 /= n2.std()
    kd = np.array([KINDS.index(t['kind']) for t in T])[In]
    for t in T:
        k = t['id']; m = In == k
        if not m.any() or k not in polys: continue
        p = polys[k]; s = math.sqrt(p.area / math.pi); a = R.uniform(0, 6.28); sx, sy = p.centroid.x + .5 * s * math.cos(a), p.centroid.y + .5 * s * math.sin(a); st = R.uniform(0, .5); sp = .22 + .28 * min(1, s / .3)
        v = st + sp * np.clip(np.hypot(xx[m] - sx, yy[m] - sy) / (1.7 * s) + .10 * nz[m] + .03 * n2[m], 0, 1)
        if t['kind'] == 'cyst': v = np.where(np.hypot(xx[m] - sx, yy[m] - sy) < .62 * s * (1 + .15 * nz[m]), v, 2.) if p.centroid.x > 0 or which == 'old' and s > .055 else np.full(m.sum(), 2.)
        arr[m] = v
    M = np.stack([128 + 127 * sd, np.where(ndi.binary_dilation((RM <= .009) & (Di > 0), iterations=2 * f), 252, 25 + 50 * kd), np.clip(arr, 0, 1) * 250 + (arr > 1.5) * 5], -1); M = M[:ny // f * f, :nx // f * f].reshape(ny // f, f, nx // f, f, 3); M2 = M.mean((1, 3)); M2[..., 1] = M[:, 0, :, 0, 1]; Image.fromarray(np.round(np.clip(M2, 0, 255)).astype(np.uint8)).save(os.path.join(here, 'cut', f'{which}-map.webp'), lossless=True, quality=100, method=6, exact=True)
    A = np.load(os.path.join(here, f'{which}.npz')); wh = 3072 if which == 'young' else 2560
    for nm, key, w_, q in (('h', 'th', wh, 70), ('e', 'te', 2048 if which == 'young' else 1536, 72)):
        im = Image.fromarray(A[key]); h_ = int(round(w_ * im.size[1] / im.size[0] / 4)) * 4; im = im if im.size[0] == w_ else im.resize((w_, h_), Image.LANCZOS); f_ = os.path.join(here, 'cut', f'{which}-{nm}.webp'); im.convert('RGB').save(f_, quality=q, method=6); print(which, nm, im.size, os.path.getsize(f_) // 1024, 'kB')
    print(which, 'sheet', len(O['sheet']['t']) // 3, 'hollow', len(O['hollow']['t']) // 3, 'caps', sum(len(c['t']) for c in O['caps'].values()) // 3, 'rings', len(O['rings']), sum(len(r['pts']) for r in O['rings']) // 2, 'tiles', sum(q[2] > .12 for q in votes), 'net', len(ids), len(keep), 'map', os.path.getsize(os.path.join(here, 'cut', f'{which}-map.webp')) // 1024, 'kB')
json.dump(out, open(os.path.join(here, 'page-cut.json'), 'w'), separators=(',', ':'))
