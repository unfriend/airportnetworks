"""The hedge shoots the web of proteins hangs on (sets/web.js): three hornbeam shoots grown through the ends of its seven moorings, with leaves cut from photographs (notes/web.md). Adds them to data/garden.bin.
usage: LEAF=<folder with LeafSet014_1K-PNG_{Color,Opacity,NormalGL}.png> python web_twigs.py      (ambientCG, 'LeafSet014', CC0; run web_garden.py first, which writes the wood)"""
import io, os, sys, gzip, json, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, binary_fill_holes
from scipy.spatial import Delaunay
from skimage import measure
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import Mesh, Scene, bake, even, join, norm, spline, frames, rng, smoothstep, say
from fut import write, load, DATA

F = np.float32; L = os.environ['LEAF']; SUN = norm(np.array([-.50, .42, -.62])); r = rng(4)
# the moorings' ends, as ORB places them for the web of proteins (sets/orb.js, `moor`; web.js's own numbers)
E = np.array([[1.525, -.11, .474], [.808, 1.138, .501], [-.137, 1.338, .537], [-1.13, .662, .526], [-1.452, -.57, .486], [-.295, -1.407, .506], [.897, -.981, .519]])

# ---- a leaf: its outline from the photograph's mask, points inside, bent as leaves are
pic = lambda k, m='RGB': np.asarray(Image.open(f'{L}/LeafSet014_1K-PNG_{k}.png').convert(m), float) / 255
col, op, nor = pic('Color'), binary_fill_holes(pic('Opacity', 'L') > .5), pic('NormalGL') * 2 - 1
lab = measure.label(op); reg = sorted([q for q in measure.regionprops(lab) if q.area > 5000], key=lambda q: (q.bbox[0] > 480, q.bbox[1])); keep = [reg[i] for i in (0, 2, 3)]
AW, AH = 256, 512; atlas = np.zeros((AH, 3 * AW, 3)); leaves = []
for n, q in enumerate(keep):
    y0, x0, y1, x1 = q.bbox; h = y1 - y0; cx = (x0 + x1) / 2; k = (AH - 12) / h; m = lab == q.label
    yy, xx = np.mgrid[:AH, :AW]; Y = (yy - 6) / k + y0; X = (xx - AW / 2) / k + cx
    c = np.stack([map_coordinates(np.where(m, col[..., i], 0), [Y, X], order=1) for i in range(3)], -1); w = map_coordinates(m.astype(float), [Y, X], order=1)
    g = [gaussian_filter(c[..., i] * (w > .9), 9) / np.maximum(gaussian_filter((w > .9).astype(float), 9), 1e-3) for i in range(3)]; g = np.stack(g, -1); inside = gaussian_filter((w > .95).astype(float), 1)[..., None]; c = c * inside + g * (1 - inside)
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); lum = c.mean(-1, keepdims=True); soft = np.stack([gaussian_filter(lum[..., 0], 10)], -1); c *= np.clip(1 + 2.6 * (lum / np.maximum(soft, 1e-3) - 1), .35, 1.8)   # (the veins drawn a little clearer than the flat scan has them)
    atlas[:, n * AW:(n + 1) * AW] = c
    C = max(measure.find_contours(np.pad(m, 2).astype(float), .5), key=len) - 2; C = measure.approximate_polygon(C, .9)[:-1]
    s = 15; gy, gx = np.mgrid[y0:y1:s, x0 - s:x1 + s:s]; gx = gx + (np.arange(gx.shape[0]) % 2)[:, None] * s / 2; P = np.stack([gy.ravel(), gx.ravel()], 1).astype(float); from_edge = gaussian_filter(m.astype(float), 3); ok = map_coordinates(from_edge, P.T, order=1) > .93; P = np.concatenate([C, P[ok]])
    T = Delaunay(P).simplices; G = P[T].mean(1); T = T[map_coordinates(m.astype(float), G.T, order=1) > .5]; a = P[T]; area = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]); T = np.where((area > 0)[:, None], T[:, ::-1], T); T = T[np.abs(area) > .5]
    u, v = (P[:, 1] - cx) / h, (y1 - P[:, 0]) / h   # (across, and from the stalk's end to the tip)
    ns = np.stack([gaussian_filter(nor[..., i], 1.6) for i in range(3)], -1); nn = np.stack([map_coordinates(ns[..., i], P.T, order=1) for i in range(3)], 1)
    leaves.append(dict(u=u, v=v, T=T, n=nn, uv=np.stack([(n * AW + AW / 2 + (P[:, 1] - cx) * k) / (3 * AW), ((P[:, 0] - y0) * k + 6) / AH], 1))); say('leaf', n, len(P), 'points', len(T), 'triangles')

def leaf(which, at, along, up, size, fold, curl, twist, wave):   # at: where its stalk joins; along: the way it points; up: the way its face looks
    q = leaves[which]; u, v = q['u'] * size, q['v'] * size; a = np.abs(u); s = q['v']
    z = fold * a + wave * size * np.sin(9 * s + 5 * np.sign(u)) * (a / size) ** 1.3 * 3; th = twist * s; x = u * np.cos(th) - z * np.sin(th); z = u * np.sin(th) + z * np.cos(th)
    y = np.where(np.abs(curl) < 1e-3, v, np.sin(curl * s) / curl * size); z = z + (np.cos(curl * s) - 1) / curl * size; X = np.stack([x, y, z], 1)
    # its own frame's normals off the bent surface, the scan's ribs added
    N = np.zeros_like(X); f = np.cross(X[q['T'][:, 1]] - X[q['T'][:, 0]], X[q['T'][:, 2]] - X[q['T'][:, 0]]); [np.add.at(N, q['T'][:, i], f) for i in range(3)]; N = norm(N); N = np.where((N[:, 2:3] * np.cos(curl * s)[:, None] < 0) & (np.abs(N[:, 2:3]) > .2), -N, N)
    N = norm(N + 1.1 * np.stack([q['n'][:, 0], q['n'][:, 1], 0 * u], 1)); along = norm(np.asarray(along, float)); side = norm(np.cross(along, up)); face = np.cross(side, along); R = np.stack([side, along, face], 0)
    m = Mesh((X @ R + at).astype(F), q['T'], (N @ R).astype(F)); m.set(uv=q['uv'].astype(F), rough=np.full(len(u), .42, F), col=np.tile(np.array([1, 1, 1], F) * r.uniform(.72, 1.05), (len(u), 1)) * np.array([r.uniform(.8, 1.15), 1, r.uniform(.7, 1.0)], F)); return m

# ---- a shoot: a line through its points, a little bent at every bud, bark with pores and ridges, buds
def shoot(P, r0, r1, every, sides=11):
    C = spline(P, 700); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; n = int(s[-1] / .014); t = np.linspace(0, s[-1], n); C = np.stack([np.interp(t, s, C[:, i]) for i in range(3)], 1); T, N, B = frames(C)
    knot = t / every; zig = (np.abs((knot % 2) - 1) - .5) * .20 * every; C = C + N * zig[:, None]; T, N, B = frames(C); w = r0 + (r1 - r0) * (t / t[-1]) ** .8; bud = np.exp(-((knot - np.round(knot)) * every / .016) ** 2)
    a = np.arange(sides) * 2 * np.pi / sides; g = rng(len(P)); rough = gaussian_filter(g.normal(size=(n, sides)), (5, .7), mode=('nearest', 'wrap')); rough /= rough.std(); pores = (g.random((n, sides)) > .965).astype(float); side = np.where(np.round(knot) % 2 > .5, 0, np.pi); lean = .5 + .5 * np.cos(a[None] - side[:, None])
    R = w[:, None] * (1 + .05 * rough + .55 * bud[:, None] * lean ** 2 + .12 * bud[:, None]); d = np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None]; X = C[:, None] + d * R[..., None]; dn = np.gradient(R, axis=0)[..., None] / .014
    i = np.arange(n - 1)[:, None] * sides; j = np.arange(sides)[None]; k = (j + 1) % sides; q = np.stack([i + j, i + k, i + sides + j, i + k, i + sides + k, i + sides + j], -1).reshape(-1, 3); m = Mesh(X.reshape(-1, 3).astype(F), q, norm(d - .8 * dn * T[:, None]).reshape(-1, 3).astype(F))
    young = smoothstep(.45, 1.0, t / t[-1])[:, None, None]; c = np.array([.105, .082, .060]) * (1 - young) + np.array([.16, .105, .055]) * young; c = c * (1 + .16 * rough[..., None]) + pores[..., None] * np.array([.10, .09, .07]); green = np.clip(gaussian_filter(g.normal(size=(n, sides)), (22, 1.2), mode=('nearest', 'wrap')) * 16 - .3, 0, 1)[..., None] * (1 - young); c = c * (1 - .6 * green) + np.array([.10, .12, .055]) * .6 * green
    m.set(col=np.clip(c, 0, 1).reshape(-1, 3).astype(F), rough=np.full(n * sides, .72, F)); at = [int(np.argmin(np.abs(knot - k))) for k in range(1, int(knot[-1]) + 1)]
    return m, [(C[i] + (N[i] if k % 2 == 0 else -N[i]) * w[i] * -1, T[i], (N[i] if k % 2 == 0 else -N[i]) * -1, w[i]) for k, i in enumerate(at, 1)], C[-1], T[-1]

hub = np.array([0, .1, 0]); wood, green = [], []
def dress(nodes, tip, size, chance, clear):
    for at, T, out, w in nodes + [(tip[0], tip[1], tip[1], .004)]:
        if r.random() > chance: continue
        flat = at - hub; flat[2] = 0; away = norm(flat); a = norm(.55 * T + .55 * out + .75 * away + np.array([0, -.28, 0]) + r.normal(0, .16, 3)); sz = size * r.uniform(.75, 1.15)
        if np.hypot(*(at + a * sz - hub)[:2]) < clear: a = norm(a + 1.2 * away)
        up = norm(np.array([0, .75, .8]) + r.normal(0, .28, 3)); stalk = at + a * .012
        green.append(leaf(int(r.integers(3)), stalk, a, up, sz, r.uniform(.10, .45), r.uniform(.25, 1.05), r.normal(0, .25), r.uniform(.02, .10)))
P = lambda *v: np.array(v, float)
A = [P(1.30, -2.6, .10), P(1.02, -1.62, .42), E[6] + P(.012, -.01, 0), P(1.30, -.60, .52), E[0] + P(.02, 0, 0), P(1.40, .56, .46), E[1] + P(.015, .012, 0), P(.36, 1.33, .53), E[2] + P(0, .016, 0), P(-.62, 1.24, .60)]
B = [P(-1.62, -2.6, .30), P(-1.66, -1.45, .46), E[4] + P(-.016, 0, 0), P(-1.30, .10, .53), E[3] + P(-.012, .006, 0), P(-1.02, 1.22, .46), P(-1.12, 1.95, .30)]
C = [P(-1.64, -1.72, .43), P(-1.05, -1.52, .52), E[5] + P(0, -.012, 0), P(.22, -1.46, .55), P(.55, -1.62, .60)]
D = [P(1.44, .40, .47), P(1.78, .80, .40), P(2.02, 1.42, .30)]; G = [P(-1.36, -.10, .52), P(-1.78, .28, .42), P(-2.12, .86, .22)]; H = [P(1.42, -.36, .50), P(1.86, -.34, .60), P(2.22, -.62, .66)]
for pts, a, b, ev, sz, ch in ((A, .027, .009, .21, .27, .50), (B, .023, .007, .20, .25, .52), (C, .012, .005, .19, .21, .45), (D, .012, .005, .17, .25, 1), (G, .012, .005, .17, .24, 1), (H, .011, .005, .17, .25, 1)):
    m, nodes, end, way = shoot(np.array(pts), a, b, ev); wood.append(m); dress(nodes, (end, way), sz, ch, 1.24)
w, g = join(wood), join(green); say('wood', len(w.idx), 'leaves', len(green), len(g.idx)); sc = Scene([w, g])
for m in (w, g): bake(m, sc, SUN, rays=64, reach=.5, soft=.06, thick=.05, eps=2e-3, key_rays=16); even(m, 'key', 1); even(m, 'ao', 1)
g.set(thin=np.ones(len(g.pos), F)); w.set(thin=np.zeros(len(w.pos), F))
im = Image.fromarray(np.round(np.sqrt(np.clip(atlas, 0, 1)) * 255).astype(np.uint8)); f = io.BytesIO(); im.save(f, 'WEBP', quality=88, method=6)
d = gzip.decompress(open(os.path.join(DATA, 'garden.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; o, c, _ = h['images']['wood']
write('garden', meshes={'shoots': w, 'leaves': g}, images={'wood': d[base + o:base + o + c], 'leaf': f.getvalue()}, meta={'of': 'Mossy Forest (Poly Haven) and LeafSet014 (ambientCG), both CC0'})
if os.environ.get('LOOK'): im.save(os.environ['LOOK'])
