"""One nerve cell's fibres on the cut through the biceps: models/net_unit.json (sets/net_unit.js). Run after mu_cut.py: node tools/forms/python.mjs packages/inside/src/models/net_unit.py [picture.png]
How many: 209 fibres to a nerve cell in the biceps, on average (Gath and Stalberg 1981, PubMed 7262230). Ours: which ones, scattered by chance over a round patch 6.4 mm wide, as they do lie scattered in a muscle, none beside
another; and the ways its branch takes. Those ways are worked out on our own model (data/mu_cut.bin): from the nerve twig that lies cut across in front of the one bundle the branch runs on the surface, in the pale seams between
the bundles for as long as it can, divides, and each twig goes over a bundle's cut face only for its last piece, to the rim of its fibre's end. (In a muscle it does so in the depth, and ends half way along a fibre, on its side: on
the one bundle, which stands out, one sees that.) Up that bundle one branch climbs over the sleeve, out of which the five strands come that one sees from near (models/net_ends.py), and to some more fibres at its front.
Thousandths of a millimetre. at: the 209 places, those of the one bundle first (here: how many), the wound open; tips: the ends on the others' cut faces: the number of a fibre of the model's own field (field_p), or a new one's
[x, y, z, turn, shade, radius], the wound shut, as the model is; tree: the branch piece by piece, from the nerve outwards, the wound open: [how many fibres hang on it, x, y, z, then how far on to the next place ...];
flank: on the one bundle's front, the same, each to one fibre's side; plates: where those end."""
import gzip, json, os, struct, sys
import numpy as np
from scipy.ndimage import gaussian_filter1d, maximum_filter, gaussian_filter, distance_transform_edt
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); N, WIDE, R = 209, 3.2, np.random.default_rng(23)
raw = open(os.path.join(HERE, '..', '..', 'data', 'mu_cut.bin'), 'rb').read(); b = gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw; n = struct.unpack_from('<I', b, 4)[0]; H = json.loads(b[8:8 + n]); base = (8 + n + 3) // 4 * 4; M = H['meta']
T = {'f32': '<f4', 's16': '<i2', 'u16': '<u2', 'u8': 'u1', 's8': 'i1', 'u32': '<u4'}; arr = lambda q: np.frombuffer(b, T[q[2]], q[1], base + q[0])
LIFT, FREE, BULGE, SWELL, AX, AZ, EDGE, ROUND, SINK = M['open']
def opened(p):     # (as sets/mu_cut.js, muWound, opens the lower side)
    p = np.asarray(p, float); q = p[..., 0] ** 2 / AX ** 2 + (p[..., 2] + AZ) ** 2 / AZ ** 2; e = np.clip(1 - q, 0, 1); s = np.clip((np.sqrt(q) - (1 - ROUND)) / ROUND, 0, 1); o = p.copy(); o[..., 1] += BULGE * e * np.exp(-abs(p[..., 1]) / SWELL) - EDGE * (1 - np.sqrt(1 - s * s)) * np.exp(-abs(p[..., 1]) / SINK); return o
def mesh(k):
    m = H['meshes'][k][0]; A = m['arrays']; p = arr(A['position']).reshape(-1, 3); lo, sz = np.array(m['box'][0]), np.array(m['box'][1]); K = arr(A['aKind']).reshape(-1, 4); I = arr(A['index']).astype(np.int64).reshape(-1, 3); return p, opened(lo + sz * (p / 65535.)), K, I[K[I[:, 0], 1] % 2 == 0]
def pieces(p, K, I):     # (which corners hang together)
    _, w = np.unique(np.concatenate([p, K[:, 2:3]], 1), axis=0, return_inverse=True); w = w.ravel(); par = np.arange(w.max() + 1)
    def f(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for t in w[I]: a, c, d = f(t[0]), f(t[1]), f(t[2]); par[c] = a; par[f(d)] = a
    return np.array([f(i) for i in range(len(par))])[w]
def raster(Z, O, P, I, u, v, h, u0, v0, st, mark):     # (the highest along h over each place of a grid in u and v; O: which mark lies there)
    a = P[I]; x, y, z = (a[:, :, u] - u0) / st, (a[:, :, v] - v0) / st, a[:, :, h]; ok = (x.max(1) > 0) & (y.max(1) > 0) & (x.min(1) < Z.shape[1] - 1) & (y.min(1) < Z.shape[0] - 1)
    for t in np.flatnonzero(ok):
        X3, Y3, Z3 = x[t], y[t], z[t]; i0, i1, j0, j1 = max(0, int(np.ceil(X3.min()))), min(Z.shape[1] - 1, int(X3.max())), max(0, int(np.ceil(Y3.min()))), min(Z.shape[0] - 1, int(Y3.max())); d = (Y3[1] - Y3[2]) * (X3[0] - X3[2]) + (X3[2] - X3[1]) * (Y3[0] - Y3[2])
        if i1 < i0 or j1 < j0 or abs(d) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(i0, i1 + 1), np.arange(j0, j1 + 1)); l = ((Y3[1] - Y3[2]) * (X - X3[2]) + (X3[2] - X3[1]) * (Y - Y3[2])) / d; m = ((Y3[2] - Y3[0]) * (X - X3[2]) + (X3[0] - X3[2]) * (Y - Y3[2])) / d; o = 1 - l - m; q = l * Z3[0] + m * Z3[1] + o * Z3[2]; s = Z[j0:j1 + 1, i0:i1 + 1]; w = (l >= -1e-6) & (m >= -1e-6) & (o >= -1e-6) & (q > s); s[w] = q[w]; O[j0:j1 + 1, i0:i1 + 1][w] = mark[t]
c0 = np.array(M['bundle']); ST, W = .02, 3.9; G = int(2 * W / ST) + 1; X0, Z0 = c0 - W; g = lambda q: ((np.asarray(q)[..., 1] - Z0) / ST, (np.asarray(q)[..., 0] - X0) / ST)
# what lies on top, and what it is: 0 a bundle's cut face, 3 the tissue between, 4 to 6 vessels and nerves, 9 the one bundle's sleeve, 7 its fibres, 255 nothing
TOP, KIND = np.full((G, G), -9.), np.full((G, G), 255); p, P, K, I = mesh('cut'); raster(TOP, KIND, P, I, 0, 2, 1, X0, Z0, ST, K[I[:, 0], 0]); nerve = (K[:, 0] == 6) & (K[:, 1] > 127) & (K[:, 1] % 2 == 0); own = pieces(p, K, I[K[I[:, 0], 0] == 6]); NERVES = [P[nerve & (own == c)].mean(0) for c in np.unique(own[nerve])]
p, P, K, I = mesh('fibres'); raster(TOP, KIND, P, I, 0, 2, 1, X0, Z0, ST, K[I[:, 0], 0]); held = np.abs(K[:, 3].astype(int) - 102) < 3; held |= K[:, 3] == 255; held &= K[:, 0] == 7
own = pieces(p, K, I); face = held & (K[:, 1] > 127); mine = [P[face & (own == c)].mean(0) for c in np.unique(own[face])]; foot = np.isin(KIND, (7, 9)); away = distance_transform_edt(~foot) * ST
# the front of the one bundle, as one sees it: how far it comes forward at each place across and up; which fibre lies there
FX0, FY0, FS = c0[0] - 1.3, .6, .01; FRONT, WHO = np.full((int(3.2 / FS), int(2.6 / FS)), -99.), np.full((int(3.2 / FS), int(2.6 / FS)), -1); raster(FRONT, WHO, P, I, 0, 1, 2, FX0, FY0, FS, np.where(held[I[:, 0]], own[I[:, 0]], -2)); soft = np.maximum(gaussian_filter(np.where(FRONT < -50, c0[1] - 1, FRONT), 3), np.where(FRONT < -50, c0[1] - 1, FRONT)); before = lambda x, y, r=3: float(maximum_filter(soft, 2 * r + 1)[min(soft.shape[0] - 1, int((y - FY0) / FS)), int((x - FX0) / FS)])
# the nerve twig it comes from: of those that lie cut across, the nearest that lies before the bundle
root = min((q for q in NERVES if q[2] > c0[1] + .5), key=lambda q: np.hypot(q[0] - c0[0], q[2] - c0[1]))
# the ends on the others: on a cut face, scattered, none beside another; on a fibre of the model's own field where there is one
fp, fr = arr(H['arrays']['field_p']).reshape(-1, 3), arr(H['arrays']['field_r']).reshape(-1, 10); lo, sz, nf = M['field']; FP = np.array(lo) + fp[:nf] / 65535 * np.array(sz); tree9 = cKDTree(FP[:, [0, 2]]); lowest = gaussian_filter(np.where(KIND == 0, TOP, 0), 2) / np.maximum(gaussian_filter((KIND == 0).astype(float), 2), 1e-3)
deep = distance_transform_edt(KIND == 0) * ST; shut = lambda q: q - (opened(q) - q); at, tips = [], []
for _ in range(60000):
    if len(at) == N - len(mine): break
    r, a = WIDE * np.sqrt(R.random()), 2 * np.pi * R.random(); x, z = c0[0] + r * np.cos(a), c0[1] + r * np.sin(a); d, k = tree9.query([x, z]); tip = None
    if d < .06: q = FP[k]; x, z = q[0], q[2]; tip = int(k); o = opened(q)
    j, i = (int(round(float(v))) for v in g((x, z)))
    if not (0 <= j < G and 0 <= i < G) or KIND[j, i] != 0 or deep[j, i] < .045 or away[j, i] < .12 or np.hypot(x - c0[0], z - c0[1]) > WIDE or any(np.hypot(x - v[0], z - v[2]) < .17 for v in at) or any(np.hypot(x - v[0], z - v[1]) < .25 for v in [root[[0, 2]]]): continue
    if tip is None:
        o = np.array([x, lowest[j, i] + .006, z]); q = shut(o); rad = .036 * float(np.exp(.2 * R.normal())); tip = [*(int(round(1000 * v)) for v in q), int(R.integers(0, 255)), int(R.integers(40, 220)), int(round(1000 * rad))]
    else: rad = float(fr[k, :8].mean()) / 255 * .09
    at.append([*o, rad]); tips.append(tip)
assert len(at) == N - len(mine), len(at); at = np.array(at)
# the ways: the cheapest over the surface. A seam costs little, a cut face more, a climb more still; where others go already it costs less, so they run together and part late
cost = np.select([KIND == 3, KIND == 6, KIND == 0, np.isin(KIND, (4, 5, 1))], [.30, .8, 2.2, 4.], 40.); cost = np.where(foot, 60., cost) + 3. * np.exp(-away / .03); cost *= np.exp(.55 * (lambda v: v / v.std())(gaussian_filter(R.normal(0, 1, (G, G)), 4)).clip(-2, 2));     # (and by chance here more, there less: nothing in a muscle runs straight)
J, I9 = np.mgrid[0:G, 0:G]; here = lambda j, i: j * G + i; E = [(0, 1, 1.), (1, 0, 1.), (1, 1, 2 ** .5), (1, -1, 2 ** .5)]
def ways(cost):
    r, c, w = [], [], []
    for dj, di, l in E:
        a = (slice(0, G - dj), slice(max(0, -di), G - max(0, di))); b_ = (slice(dj, G), slice(max(0, di), G + min(0, di))); k = l * .5 * (cost[a] + cost[b_]) + 9 * np.abs(TOP[a] - TOP[b_]).clip(0, .3); r.append(here(J[a], I9[a]).ravel()); c.append(here(J[b_], I9[b_]).ravel()); w.append(k.ravel())
    return coo_matrix((np.concatenate(w), (np.concatenate(r), np.concatenate(c))), shape=(G * G, G * G)).tocsr()
cell = lambda x, z: here(*(int(round(float(v))) for v in g((x, z)))); SRC = cell(root[0], root[2])
# (up to the one bundle: to the foot of its sleeve, in front, where the strands come out of it)
E9 = json.load(open(os.path.join(HERE, 'net_ends.json'))); FALL, AXIS, OUT = np.array(M['fall']), np.array(M['axis']), np.array(M['out']); SIDE = np.cross(OUT, AXIS); near = lambda p: FALL + (AXIS * p[0] + SIDE * p[1] + OUT * p[2]) * 1e-3; UP = near(E9['ways'][2][3]); fx = UP[0] - .22; col = int(round((fx - X0) / ST)); fz = Z0 + ST * (np.flatnonzero(foot[:, col]).max() + 3); ENDS = np.array([cell(q[0], q[2]) for q in at] + [cell(fx, fz)]); HOW = np.array([1] * len(at) + [len(mine)])
for q in at: j, i = (int(round(float(v))) for v in g((q[0], q[2]))); cost[j - 2:j + 3, i - 2:i + 3] += 8     # (no branch runs on over the end of another)
for go in range(4):
    _, pre = dijkstra(ways(cost if not go else cost * (1 - .62 * np.clip(load / 6, 0, 1) ** .5)), directed=False, indices=SRC, return_predecessors=True); load = np.zeros(G * G)
    for e, h in zip(ENDS, HOW):
        while e != SRC: load[e] += h; e = pre[e]
    load = gaussian_filter(np.maximum(load.reshape(G, G), 0), .8)
# taken apart into pieces from fork to fork
kids, count = {}, {}
for e, h in zip(ENDS, HOW):
    while e != SRC: kids.setdefault(int(pre[e]), set()).add(int(e)); count[int(e)] = count.get(int(e), 0) + int(h); e = pre[e]
goal = {int(e): i for i, e in enumerate(ENDS)}; out, todo = [], [(SRC, k) for k in kids[SRC]]; cover = maximum_filter(np.where(TOP > -5, TOP, 0), 3)
while todo:
    a, k = todo.pop(); L = [a, k]
    while len(kids.get(L[-1], ())) == 1 and L[-1] not in goal: L.append(next(iter(kids[L[-1]])))
    out.append((count[k], L, goal.get(L[-1])))
    for c in kids.get(L[-1], ()): todo.append((L[-1], c))
# (and drawn smooth as a whole, forks and all: each place moves between the one it comes from and the one most of it goes on to; the ends stay)
AT = {SRC: root[[0, 2]].astype(float)}; AT.update({e: np.array([X0 + ST * (e % G), Z0 + ST * (e // G)]) for e in count}); back = {c: k for k, v in kids.items() for c in v}; most = {k: max(v, key=lambda c: count[c]) for k, v in kids.items()}; E1 = np.array([e for e in AT if e != SRC and e in most and e not in goal]); num = {e: i for i, e in enumerate(AT)}; XY = np.array(list(AT.values())); i0, i1, i2 = (np.array([num[int(f(e))] for e in E1]) for f in (lambda e: e, lambda e: back[e], lambda e: most[e]))
for _ in range(40): XY[i0] += .5 * (.5 * (XY[i1] + XY[i2]) - XY[i0])
place = lambda e: np.array([XY[num[int(e)]][0], 0, XY[num[int(e)]][1]]); tree = []; joint = {SRC: root.copy()}
def height(x, z): j, i = (int(round(float(v))) for v in g((x, z))); return float(cover[j, i])
wide = lambda n9: .0062 * n9 ** .40; lines = []
for n9, L, e in sorted(out, key=lambda q: -q[0]):
    C = np.array([place(q) for q in L]); last = None
    if e is not None and e < len(at):     # (it stops at the rim of its fibre, on the side it comes from)
        q = at[e]; d = np.hypot(C[:, 0] - q[0], C[:, 2] - q[2]); ok = d > q[3]; C = C[ok] if ok.sum() > 1 else C[:2]; u = C[-1] - q[:3]; u[1] = 0; u /= max(np.hypot(u[0], u[2]), 1e-6); last = np.array([q[0] + u[0] * q[3] * .97, q[1], q[2] + u[2] * q[3] * .97]); C = np.concatenate([C, last[None]])
    k = max(1, int(round(.10 / ST))); l = np.r_[0, np.cumsum(np.hypot(np.diff(C[:, 0]), np.diff(C[:, 2])))]; C[:, 0], C[:, 2] = (np.r_[v[0], gaussian_filter1d(v, 4.0, mode='nearest')[1:-1], v[-1]] for v in (C[:, 0], C[:, 2])); m = max(2, int(np.ceil(l[-1] / .20)) + 1); s = np.linspace(0, l[-1], m); D = np.stack([np.interp(s, l, C[:, 0]), np.zeros(m), np.interp(s, l, C[:, 2])], 1)
    D[:, 1] = [max(height(x + a, z + c) for a in (-.02, 0, .02) for c in (-.02, 0, .02)) + .5 * wide(n9) for x, _, z in D]; D[:, 1] = np.maximum(D[:, 1], gaussian_filter1d(D[:, 1], 1)) if m > 3 else D[:, 1]
    D[0] = joint.get(L[0], D[0]); D[-1] = last if last is not None else D[-1]; joint[L[-1]] = D[-1].copy(); tree.append((n9, D, e))
# up the one bundle: over its sleeve and out at its edge, and on to some of its fibres' sides
foot9 = joint[int(ENDS[-1])]; y0 = foot9[1]; ys = np.linspace(y0 + .10, UP[1] + .02, 9); xs = foot9[0] + (UP[0] - foot9[0]) * ((ys - ys[0]) / np.ptp(ys)) ** 1.4; climb = np.array([foot9] + [[x, y, before(x, y, 4) + .016] for x, y in zip(xs, ys)] + [UP]); climb[1:-1, 2] = gaussian_filter1d(climb[1:-1, 2], .8, mode='nearest'); flank = [(len(mine), climb)]
seen = {}
for c in np.unique(WHO[WHO >= 0]):
    jj, ii = np.nonzero(WHO == c)
    if len(jj) > 150: seen[int(c)] = (jj, ii)
STEM = np.array([near(q) for q in E9['ways'][2]]); near5 = np.array([near(q[0]) for q in E9['ends']]); plates = []
for c, (jj, ii) in seen.items():
    x, y = FX0 + FS * np.median(ii), None; col = ii[np.abs(ii - np.median(ii)) <= 1]; yy = FY0 + FS * np.sort(jj[np.abs(ii - np.median(ii)) <= 1])
    if np.hypot(near5[:, 0] - x, 0 * x).min() < .035: continue     # (those the five strands come to)
    y = float(np.quantile(yy, .72)) - .05 * (len(plates) % 3); s = STEM[np.argmin(np.abs(STEM[:, 1] - (y - .30)))]; t = np.linspace(0, 1, 8)[:, None]; A, B = np.array([s[0], s[1]]), np.array([x, y - .02]); Q = A * (1 - t) ** 2 + 2 * t * (1 - t) * np.array([x * .75 + s[0] * .25, s[1] + .06]) + B * t * t; D = np.array([[a, h, before(a, h, 2) + .008] for a, h in Q]); D[0] = s; plates.append([x, y, before(x, y, 1)]); flank.append((1, D))
i3 = lambda q: [int(round(1000 * v)) for v in q]
def line(n9, D): Q = np.round(np.asarray(D) * 1000).astype(int); return [int(n9), *Q[0].tolist(), *np.diff(Q, axis=0).ravel().tolist()]
out = {'about': 'written by models/net_unit.py: one nerve cell of the biceps and its fibres; what is measured and what is ours stands there', 'root': i3(root), 'mid': i3(np.mean(mine, 0)), 'here': len(mine), 'at': [i3(q[:3]) for q in mine] + [i3(q[:3]) for q in at], 'tips': tips, 'tree': [line(a, D) for a, D, _ in tree], 'flank': [line(a, D) for a, D in flank], 'plates': [i3(q) for q in plates]}
open(os.path.join(HERE, 'net_unit.json'), 'w').write(json.dumps(out, separators=(',', ':')) + '\n'); print(len(mine), 'in the one bundle,', len(plates), 'with a twig of their own in front; on the others', len(at), 'of them in the field', sum(isinstance(t, int) for t in tips), '; root', root.round(2), 'pieces', len(tree), 'places', sum(len(D) for _, D, _ in tree), 'whole length', round(float(sum(np.linalg.norm(np.diff(D, axis=0), axis=1).sum() for _, D, _ in tree)), 1), 'mm;', os.path.getsize(os.path.join(HERE, 'net_unit.json')), 'bytes')
if len(sys.argv) > 1:
    from PIL import Image, ImageDraw
    pal = {0: (110, 25, 25), 3: (190, 160, 140), 4: (255, 60, 60), 5: (90, 90, 200), 6: (200, 190, 90), 7: (160, 60, 60), 9: (110, 150, 120), 255: (0, 0, 0)}; im = np.zeros((G, G, 3)); [im.__setitem__(KIND == k, c) for k, c in pal.items()]; S = 3; pic = Image.fromarray((im * .75).astype('u1')).resize((G * S, G * S)); d = ImageDraw.Draw(pic); xy = lambda q: (S * (q[0] - X0) / ST, S * (q[2] - Z0) / ST)
    for a, D, _ in tree: d.line([xy(q) for q in D], fill=(255, 200, 80), width=max(1, int(2 * wide(a) / ST * S)))
    for q in at: x, y = xy(q); r = q[3] / ST * S; d.ellipse([x - r, y - r, x + r, y + r], outline=(255, 240, 200))
    for a, D in flank: d.line([xy(q) for q in D], fill=(120, 255, 255), width=2)
    pic.resize((1000, 1000), 3).save(sys.argv[1]); F9 = np.where(WHO >= 0, 255, np.where(WHO == -2, 90, 0)).astype('u1'); pic = Image.fromarray(F9[::-1]).convert('RGB'); d = ImageDraw.Draw(pic); fy = lambda q: ((q[0] - FX0) / FS, F9.shape[0] - 1 - (q[1] - FY0) / FS)
    for a, D in flank: d.line([fy(q) for q in D], fill=(255, 200, 80), width=2)
    for w in E9['ways']: d.line([fy(near(q)) for q in w], fill=(120, 255, 255), width=1)
    pic.resize((pic.width * 3, pic.height * 3)).save(sys.argv[1].replace('.', '_front.'))
