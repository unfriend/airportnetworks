# The set `head`: from the drawing (head_draw.py), the wall (head_wall.py) and the pictures (head_paint.py) to the raw arrays and pictures
# head.mjs packs; and the breath. cm about WORLD.SITE, x to the back of the head, y up, z to the viewer; the cut is z = 0.
#   HEAD_SRC=<BodyParts3D 4.0 unzipped> python head.py <work folder> [draw wall paint mesh air]      (all of them without a list; ~3 min)
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import scipy.ndimage as nd
import shapely
from shapely.geometry import Polygon, MultiPolygon, LineString, Point
from shapely.ops import unary_union, linemerge, polygonize
from scipy.spatial import cKDTree
import head_draw as D, head_wall as HW, head_paint as HP

K = HP.K; NAMES = HP.KEYS
lin = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


def slim(P, tol):
    "a line with only the points it needs, each piece within tol of what it stands for"
    keep = np.zeros(len(P), bool); keep[[0, -1]] = True; todo = [(0, len(P) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        d = P[b] - P[a]; L = np.hypot(*d); q = P[a + 1:b] - P[a]; e = (np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / L if L > 1e-9 else np.hypot(*q.T)) / tol[a + 1:b]; k = int(np.argmax(e))
        if e[k] > 1: k += a + 1; keep[k] = True; todo += [(a, k), (k, b)]
    return P[keep]


def grade(P):
    "how exact an outline is: .002 cm where the view comes close, .012 at the crown and in the neck"
    d = np.maximum(np.maximum(np.abs(P[:, 0] + 2.4) - 6.2, np.abs(P[:, 1] - .2) - 5.0), 0); return .0020 + .010 * sm(0, 5, d)


# ------------------------------------------------------------------ the cut face
def plate(R, A, sinus):
    "every tissue's outline once, noded, slimmed edge by edge, and the faces between them cut into triangles: no gap, no overlap"
    snap = lambda g: shapely.set_precision(g, 2e-4); parts = [(n, snap(g)) for n, g in R if not g.is_empty]
    net = unary_union([p.boundary for _, p in parts]); net = linemerge(net) if net.geom_type != 'LineString' else net; out = []
    for e in (net.geoms if hasattr(net, 'geoms') else [net]):
        P = np.array(e.coords)
        if e.length < .004 and len(P) > 2: P = P[[0, -1]]
        if np.allclose(P[0], P[-1]): h = len(P) // 2; a, b = slim(P[:h + 1], grade(P[:h + 1])), slim(P[h:], grade(P[h:])); P = np.vstack([a, b[1:]])
        else: P = slim(P, grade(P))
        if len(P) > 1 and LineString(P).length > 0: out.append(LineString(P))
    faces = list(polygonize(unary_union(out))); tree = shapely.STRtree([g for _, g in parts]); V, F, C, Kd = [], [], [], []; n0 = 0; lost = 0
    hollow = unary_union([A] + list(sinus))
    for f in faces:
        c = f.representative_point(); hit = [i for i in tree.query(c, predicate='intersects')]
        if not hit:
            if hollow.contains(c) or f.area > .002: continue
            hit = [int(tree.nearest(c))]; lost += 1
        n = parts[hit[-1]][0]; t = np.array([np.array(g.exterior.coords)[:3] for g in shapely.constrained_delaunay_triangles(f).geoms]); a = t.reshape(-1, 2); u, i = np.unique(a.round(6), axis=0, return_inverse=True); i = i.reshape(-1, 3)
        e, g = u[i[:, 1]] - u[i[:, 0]], u[i[:, 2]] - u[i[:, 0]]; s = e[:, 0] * g[:, 1] - e[:, 1] * g[:, 0]; i[s < 0] = i[s < 0][:, ::-1]; V.append(np.column_stack([u, np.zeros(len(u))])); F.append(i + n0); n0 += len(u); Kd.append(np.full(len(u), K[n]))
    V, F, Kd = np.concatenate(V), np.concatenate(F), np.concatenate(Kd); print('  plate: %d faces (%d slivers), %d points, %d triangles' % (len(faces), lost, len(V), len(F))); return V, np.tile([0., 0., 1.], (len(V), 1)), F, Kd


def lip(poly, S, bare, width, high, name, seed):
    "the lining's cut edge: a wet, uneven, rolled bead that follows the outline and turns over it into the hollow; round SITE it is flat"
    r = np.array(poly.exterior.segmentize(.01).coords)[:-1]; r = r if shapely.is_ccw(poly.exterior) else r[::-1]; r = nd.gaussian_filter1d(r, 1.5, axis=0, mode='wrap'); t = np.gradient(r, axis=0); a = np.unwrap(np.arctan2(t[:, 1], t[:, 0])); bend = np.abs(nd.gaussian_filter1d(np.gradient(a), 3, mode='wrap')) / .01
    far = np.maximum(np.maximum(np.abs(r[:, 0] + 2.4) - 6.2, np.abs(r[:, 1] - .2) - 5.0), 0); step = np.clip(.16 / (1 + bend * .55), .03, .12) * (1 + 1.4 * sm(0, 4, far)); s = np.cumsum(.01 / step); k = np.unique(np.searchsorted(s, np.arange(0, s[-1], 1.))); k = k[k < len(r)]; P = r[k]
    t = np.roll(P, -1, 0) - np.roll(P, 1, 0); t /= np.hypot(*t.T)[:, None]; N = np.stack([t[:, 1], -t[:, 0]], 1)                       # out of the hollow, into the flesh
    q = P + N * .05; inn = shapely.contains_xy(S, q[:, 0], q[:, 1]) & ~shapely.contains_xy(bare, q[:, 0], q[:, 1]); on = np.clip(nd.gaussian_filter1d(nd.binary_erosion(inn, iterations=1).astype(float), 1.2, mode='wrap'), 0, 1)
    e = np.column_stack([P, 0 * P[:, 0]]); z = high * (1 + .45 * HW.noise3(e, .32, seed) + .25 * HW.noise3(e, .11, seed + 1)) * on; w = width * (1 + .28 * HW.noise3(e, .45, seed + 2)) * (.15 + .85 * on)
    if name == 'lining':                                              # at SITE the lawn takes over: there the bead is the .005 cm the lawn's cells stand, and flat
        c = sm(.22, 2.2, np.hypot(P[:, 0] * .8, P[:, 1] * 2.2)); z = z * c; w = .005 + (w - .005) * c
    else: c = np.ones(len(P))
    ROW = [(1., .0, .35), (.74, .62, .30), (.44, 1., -.05), (.17, .84, -.62), (.03, .34, -.95), (-.03, -.5, -.92), (.04, -1.5, -.62)]      # how far into the flesh (of the width), how high, how its normal leans
    m = len(P); V = []; Nn = []
    for d, h, l in ROW:
        x = w * np.where(np.full(m, d) < 0, d * c * on, d); V.append(np.column_stack([P + N * x[:, None], z * h + .0004 if h >= 0 else np.minimum(-.002, z * h) - (.014 if h < -1 else 0) * on])); lean = l * np.clip(z / high, 0, 1.2) if h >= 0 else np.full(m, l); up = np.sqrt(np.maximum(.02, 1 - lean ** 2)); Nn.append(np.column_stack([N * lean[:, None], up]))
    V, Nn = np.concatenate(V), np.concatenate(Nn); Nn /= np.linalg.norm(Nn, axis=1)[:, None]; F = []
    for j in range(len(ROW) - 1):
        a = np.arange(m) + j * m; b = np.roll(np.arange(m), -1) + j * m; ok = (on > .02) | (np.roll(on, -1) > .02); F += [np.column_stack([a, a + m, b])[ok], np.column_stack([b, a + m, b + m])[ok]]
    F = np.concatenate(F); g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F if (g[:, 2]).sum() > 0 else F[:, ::-1]
    print('  %s: %d triangles along %.0f cm' % (name, len(F), poly.exterior.length)); return V, Nn, F, np.full(len(V), K[name])


# ------------------------------------------------------------------ the walls and the hairs
def smooth(col, F, times):
    from scipy.sparse import coo_matrix
    i = F[:, [0, 1, 2, 1, 2, 0]].ravel(); j = F[:, [1, 2, 0, 0, 1, 2]].ravel(); M = coo_matrix((np.ones(len(i)), (i, j)), shape=(len(col),) * 2).tocsr(); d = np.maximum(np.asarray(M.sum(1)).ravel(), 1)[:, None]
    for _ in range(times): col = .4 * col + .6 * (M @ col) / d
    return col


def walls(work, lv, sinus):
    d = np.load(os.path.join(work, 'wall.npz')); V, N, F, i = d['v%d' % lv], d['n%d' % lv], d['t%d' % lv], d['id%d' % lv]
    T = np.array([lin(h) for h in ('#c66f68', '#c9625f', '#cb726a', '#cc8272', '#d48c80', '#cb786e', '#c1625c', '#d99c8c')]); col = smooth(T[i], F, 6 if lv == 0 else 2); x, y, z = V.T; mix = lambda c, t: col + (lin(c) - col) * np.clip(t, 0, 1)[:, None]
    n = HW.noise3(V, .9, 31); m = HW.noise3(V, .33, 32); col = col * (1 + .13 * n + .08 * m)[:, None]
    col = mix('#cd9a72', .75 * sm(2.9, 4.1, y + .25 * n) * sm(-6.4, -5.2, x) * sm(.4, -.6, x))                                       # the smelling skin under the roof: yellower
    col = mix('#a4444a', .40 * sm(.35, 1.4, -z) * (x > -6.6) * (y > -.8) * (x < 1.0)); col = mix('#c9917a', .5 * sm(-6.6, -7.6, y))
    col = mix('#b87f68', .92 * sm(-6.55, -7.05, x + .22 * (y - 1.) + .12 * m) * (y > -1.6)); col = mix('#d98f86', .40 * sm(-.085, -.012, z) + .8 * np.exp(-((x / 1.2) ** 2 + (y / .25) ** 2)))   # (the lining's colour where the wall comes up to the cut)
    k = np.full(len(V), K['mucosa']); s = np.zeros(len(V), bool)
    for g in sinus: s |= shapely.contains_xy(g.buffer(.25), x, y)
    k[s] = K['sinus']; col[s] = lin('#c99a86') * (1 + .10 * n + .08 * m)[s][:, None]; return V, N, F, k, np.clip(col, 0, 1)


def hairs(work, n=88, seg=7, seed=9):
    "the nostril's hairs: rooted in the skin just inside it, bent, tapered to a point, down and out; .06 to .13 mm thick, a little more than true"
    d = np.load(os.path.join(work, 'wall.npz')); V, N = d['v0'], d['n0']; x, y, z = V.T; r = np.random.default_rng(seed); ok = (x + .22 * (y - 1) < -6.95) & (y > -.30) & (y < 1.55) & (z < -.12); w = np.where(ok, .3 + sm(-7.1, -7.9, x), 0); k = r.choice(len(V), 4000, p=w / w.sum()); roots = []
    for i in k:
        if all(np.linalg.norm(V[i] - V[j]) > .085 for j in roots): roots.append(i)
        if len(roots) >= n: break
    out = np.array([-.74, -.62, .16]); A, B, C = [], [], []; n0 = 0
    for i in roots:
        L = r.uniform(.16, .36); w = r.uniform(.0030, .0056); g = N[i] * r.uniform(.8, 1.15) + out * r.uniform(.5, .9) + r.normal(0, .13, 3); g /= np.linalg.norm(g); p = V[i] - N[i] * .012; curl = r.normal(0, .14, 3); P = [p]; T = []
        for s in range(seg):
            t = s / (seg - 1); T.append(g); g = g + (out * r.uniform(.30, .40) + curl * (1 - .6 * t)) * .40; g /= np.linalg.norm(g); p = p + g * L / seg; P.append(p); w0 = w
        T.append(g); P = np.array(P); T = np.array(T)
        for s in range(seg + 1):
            u = np.cross(T[s], [.3, .1, 1.]); u /= np.linalg.norm(u); v = np.cross(T[s], u); t = s / seg; q = w * (1 - .92 * t ** 1.6)
            for e in range(3): a = 2 * np.pi * e / 3 + .5; o = u * np.cos(a) + v * np.sin(a); A.append(P[s] + o * q); B.append(o)
        for s in range(seg):
            for e in range(3): a = n0 + 3 * s + e; b = n0 + 3 * s + (e + 1) % 3; C += [[a, a + 3, b], [b, a + 3, b + 3]]
        n0 += 3 * (seg + 1)
    A, B, C = np.array(A), np.array(B), np.array(C); g = np.cross(A[C[:, 1]] - A[C[:, 0]], A[C[:, 2]] - A[C[:, 0]]); C = C if (g * B[C[:, 0]]).sum() > 0 else C[:, ::-1]; e = r.uniform(.6, 1.5, len(roots)).repeat(3 * (seg + 1))[:, None]
    print('  %d hairs, %d triangles' % (len(roots), len(C))); return A, B, C, np.full(len(A), K['hair']), np.clip(lin('#4b3326') * e, 0, 1)


# ------------------------------------------------------------------ the air
# A breath drawn in through the nose: the air as a thin flow in the plane of the cut, its depth how far the way is open there before the first
# wall (front.npz), so it goes faster where the way is narrow and finds the channels under the shelves.
#   div(h grad p) = 0, p = 1 at the nostril and 0 down the windpipe, nothing through the walls; the speed is -grad p.
PTS = 64                                                           # points a streamline, evenly spaced in the time a droplet takes along it
BOX = (-9., -14., -2.4, 12., 20., 2.5)                             # the box the streamlines are written over (lower corner, size)
def flow(work, cell=.04):
    from scipy.sparse import coo_matrix
    from scipy.sparse.linalg import spsolve
    f = np.load(os.path.join(work, 'front.npz')); c0 = f['x'][1] - f['x'][0]; gx = np.arange(-8.8, 2.9, cell); gy = np.arange(-13.4, 5.3, cell); X, Y = np.meshgrid(gx, gy, indexing='ij'); h = nd.map_coordinates(f['depth'], [(X - f['x'][0]) / c0, (Y - f['y'][0]) / c0], order=1, mode='nearest'); h = nd.gaussian_filter(h, .05 / cell)
    ok = h > .14; way = nd.map_coordinates(f['d2'], [(X - f['x'][0]) / c0, (Y - f['y'][0]) / c0], order=1, mode='nearest') < -.03; ok &= way; ok &= ~((Y < -1.0) & (X < .2) & (Y > -4.6))   # (the mouth is shut)
    a, b = np.array([-8.46, 1.14]), np.array([-7.38, .06]); nn = np.array([-(b - a)[1], (b - a)[0]]) / np.hypot(*(b - a)); nn *= 1 if nn @ [1, 1] > 0 else -1; s = (X - a[0]) * nn[0] + (Y - a[1]) * nn[1]
    into = ok & (s < .12) & (X < -7.1); lab, _ = nd.label(ok); here = np.bincount(lab[into])[1:].argmax() + 1; ok &= lab == here; into &= ok; out = ok & (Y < Y[ok].min() + .8); print('  the breath reaches down to y = %.1f cm' % Y[ok].min())
    n = h.size; idx = np.arange(n).reshape(h.shape); I, J, Q = [], [], []; dia = np.zeros(h.shape); fix = into | out | ~ok
    for ax in (0, 1):
        A = tuple(slice(0, -1) if k == ax else slice(None) for k in (0, 1)); B = tuple(slice(1, None) if k == ax else slice(None) for k in (0, 1)); w = np.where(ok[A] & ok[B], .5 * (h[A] + h[B]), 0)
        for a_, b_ in ((A, B), (B, A)): e = ~fix[a_] & (w > 0); I.append(idx[a_][e]); J.append(idx[b_][e]); Q.append(w[e]); dia[a_] -= w * e
    dia[fix | (dia == 0)] = 1; I.append(idx.ravel()); J.append(idx.ravel()); Q.append(dia.ravel()); p = spsolve(coo_matrix((np.concatenate(Q), (np.concatenate(I), np.concatenate(J))), shape=(n, n)).tocsr(), np.where(into, 1., 0.).ravel()).reshape(h.shape)
    vx = np.zeros(h.shape); vy = np.zeros(h.shape); e = ok[1:-1] & ok[2:] & ok[:-2]; vx[1:-1][e] = -(p[2:] - p[:-2])[e] / (2 * cell); e = ok[:, 1:-1] & ok[:, 2:] & ok[:, :-2]; vy[:, 1:-1][e] = -(p[:, 2:] - p[:, :-2])[e] / (2 * cell)
    g = lambda v: nd.gaussian_filter(v * ok, 1.6) / np.maximum(nd.gaussian_filter(ok.astype(float), 1.6), 1e-6); vx, vy = g(vx), g(vy); mid = np.median(np.hypot(vx, vy)[ok & ~into & ~out]); e = np.clip(nd.gaussian_filter(into.astype(float), 2) * 1.6, 0, 1) * ok; vx, vy = vx * (1 - e) + nn[0] * mid * e, vy * (1 - e) + nn[1] * mid * e
    return dict(gx=gx, gy=gy, cell=cell, h=h, open=ok, p=p, vx=vx, vy=vy, into=into, mid=mid)


def streams(W, n=220, seed=2):
    "streamlines from the nostril down to the windpipe, each at its own share of the open depth, evenly spaced in time"
    r = np.random.default_rng(seed); gx, gy, cell = W['gx'], W['gy'], W['cell']; at = lambda A, q: nd.map_coordinates(A, [(q[:, 0] - gx[0]) / cell, (q[:, 1] - gy[0]) / cell], order=1, mode='nearest')
    N = [HW.noise3(np.stack([*[k.ravel() for k in np.meshgrid(gx, gy, indexing='ij')], np.full(len(gx) * len(gy), z)], 1), .9, 12).reshape(len(gx), len(gy)) for z in (0, 3.)]; s = np.argwhere(W['into'] & (W['h'] > .2)); k = s[r.integers(0, len(s), 3 * n)]; q = np.stack([gx[k[:, 0]], gy[k[:, 1]]], 1) + r.normal(0, .02, (3 * n, 2)); P = [q]; Tt = [np.zeros(len(q))]
    dist = nd.distance_transform_edt(W['open']) * cell; wy, wx = np.gradient(dist, cell)[1], np.gradient(dist, cell)[0]
    for _ in range(900):
        v = np.stack([at(W['vx'], q), at(W['vy'], q)], 1); sp = np.hypot(*v.T) + 1e-9; c = np.stack([at(N[0], q), at(N[1], q)], 1) * .16; d = at(dist, q); push = np.stack([at(wx, q), at(wy, q)], 1) * (sm(.16, .04, d) * .9)[:, None]; e = v / sp[:, None] + c + push; e /= np.hypot(*e.T)[:, None] + 1e-9
        run = (at(W['open'].astype(float), q) > .3) & (q[:, 1] > gy[0] + .9); q = q + e * (.028 * run)[:, None]; P.append(q); Tt.append(Tt[-1] + np.where(run, .028 / np.clip(sp / W['mid'], .35, 2.4), 0))
    P = np.stack(P, 1); Tt = np.stack(Tt, 1); done = np.nonzero(P[:, -1, 1] < -11)[0]; print('  %d of %d streams reach the windpipe' % (len(done), len(P))); out = []
    for i in done[:n]:
        k = np.r_[True, np.diff(Tt[i]) > 0]; t, a = Tt[i][k], nd.gaussian_filter1d(P[i][k], 7, axis=0, mode='nearest'); u = np.linspace(0, t[-1], PTS); a = np.stack([np.interp(u, t, a[:, 0]), np.interp(u, t, a[:, 1])], 1); h = np.maximum(at(W['h'], a), .16); lane = r.uniform(.10, .72) + .10 * np.sin(np.linspace(0, r.uniform(2, 5), PTS) + r.uniform(0, 6)); z = nd.gaussian_filter1d(-(.05 + np.clip(lane, .06, .85) * (h - .10)), 1.2, mode='nearest'); out.append(np.column_stack([a, z]))
    return np.array(out, np.float32)


def caught(work, W, S, n=150, seed=8):
    "where the larger droplets cannot take the bend: the walls that face the oncoming air; the last one lands on SITE"
    d = np.load(os.path.join(work, 'wall.npz')); v, nn = d['v0'], d['n0']; gx, gy, cell = W['gx'], W['gy'], W['cell']; at = lambda A: nd.map_coordinates(A, [(v[:, 0] - gx[0]) / cell, (v[:, 1] - gy[0]) / cell], order=1, mode='nearest'); vx, vy = at(W['vx']), at(W['vy']); sp = np.hypot(vx, vy)
    front = np.load(os.path.join(work, 'front.npz')); c0 = front['x'][1] - front['x'][0]; seen = nd.map_coordinates(nd.grey_dilation(front['depth'], size=3), [(v[:, 0] - front['x'][0]) / c0, (v[:, 1] - front['y'][0]) / c0], order=1) > -v[:, 2] - .06
    ok = seen & (sp > np.quantile(sp[sp > 0], .45)) & (v[:, 0] > -7.6) & (v[:, 0] < 2.3) & (v[:, 1] > -2.2) & (v[:, 1] < 4.4) & ((nn[:, 0] * vx + nn[:, 1] * vy) / (sp + 1e-9) < -.10); k = np.nonzero(ok)[0]; r = np.random.default_rng(seed); r.shuffle(k); C = []
    for i in k:
        if len(C) >= n: break
        if C and np.min(np.linalg.norm(np.array(C)[:, :3] - v[i], axis=1)) < .17: continue
        C.append([*(v[i] + nn[i] * .008), 0.])
    C = np.array(C)
    for c in C: dd = np.linalg.norm(S - c[:3], axis=2); c[3] = np.clip(.12 + .80 * np.unravel_index(np.argmin(dd), dd.shape)[1] / (PTS - 1), .05, .97)
    return np.vstack([C, [[0, 0, 0, .90]]]).astype(np.float32)


# ------------------------------------------------------------------ out
def dump(work, arrays, own=None):
    "the raw arrays head.mjs reads: a file each, and meta.json saying what they are"
    raw = os.path.join(work, 'raw'); os.makedirs(raw, exist_ok=True); f = os.path.join(raw, 'meta.json'); meta = json.load(open(f)) if os.path.exists(f) else {'arrays': {}}
    meta['own'] = dict(meta.get('own', {}), units='cm about SITE', site=[0, 0, 0], **(own or {}))
    for k, a in arrays.items(): t = {np.dtype('float32'): 'f32', np.dtype('uint32'): 'u32', np.dtype('uint8'): 'u8', np.dtype('uint16'): 'u16'}[a.dtype]; a.tofile(os.path.join(raw, k + '.' + t)); meta['arrays'][k] = t
    json.dump(meta, open(f, 'w'), indent=1)


def mesh(work, name, parts):
    "parts: (points, normals, triangles, tissue, colour or None: the tissue's own)"
    P, N, F, Kd, C = [], [], [], [], []; n0 = 0; look = [HP.look(n) for n in NAMES]; own = np.array([lin(l[0]) for l in look])
    for p in parts: V, n, f, k = p[:4]; P.append(V); N.append(n); F.append(f + n0); n0 += len(V); Kd.append(k); C.append(p[4] if len(p) > 4 else own[k])
    P, N, F, Kd, C = [np.concatenate(q) for q in (P, N, F, Kd, C)]; rough = np.array([l[3] for l in look])[Kd]; wet = np.array([l[4] for l in look])[Kd]; kind = np.column_stack([Kd, np.round(wet * 255), np.zeros(len(Kd)), np.zeros(len(Kd))]).astype(np.uint8)
    dump(work, {name + '_pos': P.astype(np.float32).ravel(), name + '_nrm': N.astype(np.float32).ravel(), name + '_idx': F.astype(np.uint32).ravel(), name + '_col': (np.round(np.clip(C, 0, 1) ** .5 * 63) / 63).astype(np.float32).ravel() ** 2, name + '_rgh': rough.astype(np.float32), name + '_kind': kind.ravel()}); print('  %s: %d triangles, %d points' % (name, len(F), len(P)))


if __name__ == '__main__':
    work = os.path.abspath(sys.argv[1]); os.makedirs(work, exist_ok=True); steps = sys.argv[2:] or ['draw', 'wall', 'paint', 'mesh', 'air']; R, A, sinus, S = D.regions(work, 'draw' in steps)
    if 'wall' in steps: HW.build(work)
    if 'paint' in steps: np.savez(os.path.join(work, 'pics.npz'), **HP.pictures(work))
    if 'mesh' in steps:
        bare = unary_union([g for n, g in R if n in ('teeth', 'skin', 'gap', 'pulp')]).buffer(.02); mesh(work, 'plate', [plate(R, A, sinus), lip(A, S, bare, .066, .013, 'lining', 41)] + [lip(s, S, bare, .030, .005, 'sinus', 51) for s in sinus])
        h = hairs(work)
        w = walls(work, 0, sinus); mesh(work, 'wall', [w, h])                       # and a plainer one for as long as the hall stands round it (no hairs: they are a few pixels then)
        far = np.load(os.path.join(work, 'wall.npz'))['t1']; k = np.unique(far); q = np.zeros(len(w[0]), int); q[k] = np.arange(len(k)); mesh(work, 'wallb', [(w[0][k], w[1][k], q[far], w[3][k], w[4][k])])
        P = np.load(os.path.join(work, 'pics.npz')); from PIL import Image
        for k in HP.PICS:
            f = os.path.join(work, 'raw', k + '.avif'); Image.fromarray(P[k]).save(f, quality=int(os.environ.get('HEAD_Q', 50)), subsampling='4:4:4', speed=3); print('  %s.avif: %d kB' % (k, os.path.getsize(f) // 1024))
        L = [HP.look(n) for n in NAMES]; r3 = lambda a: [round(float(v), 3) for v in a]; dump(work, {}, dict(hair=K['hair'], palate=K['palate'], pics={k: list(v[:4]) for k, v in HP.PICS.items()}, pale=[r3(lin(l[1]) / np.maximum(lin(l[0]), .004)) for l in L], dark=[r3(lin(l[2]) / np.maximum(lin(l[0]), .004)) for l in L]))
    if 'air' in steps:
        W = flow(work); P = streams(W); C = caught(work, W, P); print('  %d streams, %d caught' % (len(P), len(C))); b = np.array(BOX); q = lambda a: np.clip((a - b[:3]) / b[3:] * 65535, 0, 65535).astype(np.uint16).ravel()
        dump(work, dict(air_path=q(P), air_catch=q(C[:, :3]), air_when=np.round(C[:, 3] * 255).astype(np.uint8)), dict(pts=PTS, box=list(BOX)))
        from PIL import Image, ImageDraw
        im = Image.fromarray((np.clip(W['h'].T[::-1] / 1.8, 0, 1) * 150).astype(np.uint8)).resize((W['h'].shape[0] * 3, W['h'].shape[1] * 3)).convert('RGB'); dr = ImageDraw.Draw(im); t = lambda p: ((p[0] - W['gx'][0]) / W['cell'] * 3, (W['gy'][-1] - p[1]) / W['cell'] * 3)
        for s in P[::3]: dr.line([t(p) for p in s], fill=(230, 120, 160))
        for c in C: x, y = t(c); dr.ellipse((x - 2, y - 2, x + 2, y + 2), outline=(255, 230, 120))
        im.save(os.path.join(work, 'flow.png'))
