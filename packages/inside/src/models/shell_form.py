# The two bodies' form: the realistic woman and man of Blender Studio's "Human Base Meshes" (bundle 1.4.1, download.blender.org/demo/asset-bundles/human-base-meshes, CC0 1.0), stood as our two
# figures stand. shell_body.py says how that is (MakeHuman's skeleton in its quiet contrapposto, round the atlas's organs); here the sculptor's limbs, hands, feet and heads take that place and that measure, and
# the trunk (nobody sees more of it than the shoulders: it is dressed) lies on the skin that was fitted round the organs. Offline only. INSIDE_HBM: the folder with hbm_w.npz and hbm_m.npz (shell_hbm.py).
import os, functools, numpy as np, shell_body as B
from shell_body import nz, sm
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
SIDES = (('L', 1), ('R', -1))


class Src:   # the sculpture as it comes: arms out, metres, turned to us (x its left, y up, z to the front), soles on nought
    def __init__(s, k):
        D = np.load(os.path.join(os.environ.get('INSIDE_HBM', '.'), f'hbm_{k}.npz')); up = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
        s.v = up(D['v0']); s.x0 = (s.v[:, 0].min() + s.v[:, 0].max()) / 2; s.n = D['n0']; s.l = D['l0']; s.uv = D['u0']; s.set = D['set']; s.v3 = up(D['v3']); s.f3 = D['l3'].reshape(-1, 4); o = np.array([s.x0, s.v[:, 1].min(), 0]); s.v -= o; s.v3 -= o
        s.eye = {q: (up(D['ev' + q]) - o, D['el' + q].reshape(-1, 4)) for q in 'LR'}; s.tall = np.ptp(s.v[:, 1]); st = np.r_[0, np.cumsum(s.n)[:-1]]; s.start = st; s.set = s.set.copy()
        s.quads = np.array([[*s.l[a:a + 3], s.l[a + 2] if c == 3 else s.l[a + 3]] for a, c in zip(st, s.n)]); s.set[(s.set == 1) & (s.v[s.quads].mean(1)[:, 1] > .89 * s.tall)] = 17   # (eight squares of the scalp bear the chest's number)
    def ring(s, a, b):   # the ring of points between two pieces (names, or numbers of the sculptor's own face sets), and its middle
        m = lambda q: np.unique(s.quads[np.isin(s.set, [i for z in ([q] if not isinstance(q, (list, tuple)) else q) for i in (PIECE[z] if isinstance(z, str) else [z])])]); i = np.intersect1d(m(a), m(b)); return i, s.v[i].mean(0)
    def of(s, *n): m = np.zeros(len(s.v), bool); m[np.unique(s.quads[np.isin(s.set, [i for q in n for i in PIECE[q]])])] = 1; return m
# the sculptor's own face sets, which end where the joints are: which bone each is
PIECE = {'head': [2, 3, 4, 5, 7, 8, 17, 22], 'trunk': [1, 18, 19], 'up.L': [21], 'up.R': [20], 'fore.L': [12], 'fore.R': [11], 'palm.L': [9], 'palm.R': [10], 'thigh.L': [24], 'thigh.R': [23], 'shin.L': [15], 'shin.R': [16], 'foot.L': [14], 'foot.R': [13], 'ball.L': [25], 'ball.R': [26, 31], 'toes.L': list(range(46, 64)), 'toes.R': [27, 28, 29, 30, 32, 33, 34, 35, *range(36, 46)]}
for i_, a_, b_ in ((1, 80, 84), (2, 76, 88), (3, 72, 92), (4, 68, 96), (5, 64, 100)):
    for j_ in (1, 2, 3): PIECE[f'f{i_}-{j_}.L'] = [a_ + j_ - 1] + ([a_ + 3] if j_ == 3 else []); PIECE[f'f{i_}-{j_}.R'] = [b_ + j_ - 1] + ([b_ + 3] if j_ == 3 else [])
for q_ in 'LR': PIECE['hand.' + q_] = PIECE['palm.' + q_] + [z for i_ in range(1, 6) for j_ in (1, 2, 3) for z in PIECE[f'f{i_}-{j_}.{q_}']]; PIECE['sole.' + q_] = PIECE['foot.' + q_] + PIECE['ball.' + q_] + PIECE['toes.' + q_]
def crotch(v, x0, h, w=.012): m = (abs(v[:, 0] - x0) < w) & (v[:, 1] < .62 * h); return v[m][:, 1].min()


# ------------------------------------------------------------------ stood as ours stand --
FINGERS = dict(   # how much each finger bends more than the sculptor's stretched hand does, degrees: at its root, in its middle, near its end; and how far from the middle finger's way it points then, in the hand's own plane (over nought: to the thumb)
    w={1: (0, 4, 10, 30), 2: (8, 13, 7, 2.5), 3: (13, 17, 9, 0), 4: (17, 21, 11, -2.5), 5: (20, 22, 11, -6)}, m={1: (0, 4, 10, 32), 2: (9, 15, 8, 2.5), 3: (14, 19, 10, 0), 4: (18, 23, 12, -2.5), 5: (21, 24, 12, -6)})
HEADED = dict(w=dict(size=1.028, at=[0, 0, 0], high=.17), m=dict(size=1.072, at=[0, 0, 0], high=.030))   # (the head's own measure against the sculpture's; high: how much higher its skull is, for the brain that goes in)
def frame(y, z): y = nz(np.asarray(y, float)); x = nz(np.cross(y, z)); return np.stack([x, y, np.cross(x, y)], 1)
def carry(Fs, os_, Fd, od, g, sy): A = Fd @ np.diag([g, sy, g]) @ Fs.T; return A, od - A @ os_   # what lies in one frame laid into another: g round about, sy along
def spun(ax, deg): return Ro.from_rotvec(nz(np.asarray(ax, float)) * np.radians(deg)).as_matrix()


class Form:   # q0: the cage as the sculptor has it (Src's frame), A, t: each of its points' own way into our figure; v: there
    pass


@functools.lru_cache(None)
def form(k):
    import shell_fine as F
    s = Src(k); D = np.load(os.path.join(os.environ.get('INSIDE_HBM', '.'), f'hbm_{k}.npz')); up = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); v1 = up(D['v1']) - [s.x0, up(D['v0'])[:, 1].min(), 0]; f = D['l1'].reshape(-1, 4); st = np.repeat(s.set, s.n); n = len(v1); L = B.laplace(f, n)
    P0, J = B.figure(k); fb = B.cage()[0]; jp = lambda a: np.asarray(J[a][2], float); tall = B.WHO[k]['tall']; g = tall / s.tall; hp = lambda a: J[a][0]
    def share(names, it):   # how much of each point goes with these pieces, evened out so many times
        m = np.isin(st, [i for a in names for i in PIECE[a]]); w = np.zeros(n); c = np.zeros(n)
        for j in range(4): w += np.bincount(f[:, j], m, n); c += np.bincount(f[:, j], minlength=n)
        w /= np.maximum(c, 1)
        for _ in range(it): w = w - .5 * (L @ w)
        return np.clip(w, 0, 1)
    W, A, T = {}, {}, {}
    # -- the trunk: heights by crotch, shoulders and neck; then the bend a standing body has
    c0 = crotch(s.v, 0, s.tall); s_sh = np.mean([s.ring('trunk', 'up.' + q)[1] for q, _ in SIDES], 0); s_nk = s.ring('head', 'trunk')[1]; hips = (jp('upperleg01.L') + jp('upperleg01.R')) / 2; shs = (jp('upperarm01.L') + jp('upperarm01.R')) / 2; from scipy.interpolate import PchipInterpolator as Pc; y1 = [hips[1] - .088 * g, shs[1] - .012, shs[1] - .012 + (s_nk - s_sh)[1] * g]; y0 = [c0, s_sh[1], s_nk[1]]
    sy = np.interp(v1[:, 1], y0, [(y1[1] - y1[0]) / (y0[1] - y0[0])] * 2 + [g]); X, R = B.bend(k); yy = np.where(v1[:, 1] < y0[0], y1[0] + (v1[:, 1] - y0[0]) * g, np.where(v1[:, 1] > y0[2], y1[2] + (v1[:, 1] - y0[2]) * g, Pc(y0, y1)(np.clip(v1[:, 1], y0[0], y0[2])))); mid = B.bent(k, np.array([[0, hips[1], 0.]]))[0]; zs = np.interp(v1[:, 1], y0, [hips[2] + .012, shs[2] + .0, jp('neck01')[2] + .01]) - np.interp(v1[:, 1], y0, [.01, s_sh[2], s_nk[2]]) * g
    trunk = B.bent(k, np.stack([v1[:, 0] * g, yy, v1[:, 2] * g + zs], 1)); A['trunk'] = np.array([np.diag([g, a, g]) for a in sy]); T['trunk'] = trunk - np.einsum('nij,nj->ni', A['trunk'], v1)
    # -- arms and legs, bone by bone
    front = np.array([0, 0, 1.])
    for q, side in SIDES:
        r = lambda a, b: s.ring(a + '.' + q if a != 'trunk' else a, b + '.' + q)[1]; S0, E0, W0 = r('trunk', 'up'), r('up', 'fore'), r('fore', 'palm'); S1, E1, W1 = jp('upperarm01.' + q), jp('lowerarm01.' + q), jp('wrist.' + q); S0 = E0 + (S0 - E0) * np.linalg.norm(E1 - S1) / g / np.linalg.norm(E0 - S0)   # (the joint lies a finger's breadth further out than the middle of the armhole)
        h0, h1 = nz(np.cross(E0 - S0, W0 - E0)), nz(np.cross(E1 - S1, W1 - E1)); f0 = {i: r('palm', f'f{i}-1') for i in range(1, 6)}; f1 = {i: jp(f'finger{i}-1.{q}') for i in range(1, 6)}; pal0, pal1 = (nz(np.cross(f_[2] - w_, f_[5] - w_)) * side for f_, w_ in ((f0, W0), (f1, W1)))   # (pal: out of the back or the palm, the same in both)
        A['up.' + q], T['up.' + q] = carry(frame(E0 - S0, h0), S0, frame(E1 - S1, h1), S1, g, np.linalg.norm(E1 - S1) / np.linalg.norm(E0 - S0))
        def ang(d, h, a): d = nz(d); x = nz(h - d * (h @ d)); y = np.cross(d, x); a = a - d * (a @ d); return np.degrees(np.arctan2(a @ y, a @ x))
        tw = ang(W1 - E1, h1, f1[2] - f1[5]) - ang(W0 - E0, h0, f0[2] - f0[5]); tw = (tw + 180) % 360 - 180; sc = np.linalg.norm(W1 - E1) / np.linalg.norm(W0 - E0); A['fore.' + q], T['fore.' + q] = carry(frame(W0 - E0, h0), E0, frame(W1 - E1, h1), E1, g, sc); A['turn.' + q], T['turn.' + q] = carry(frame(W0 - E0, h0), E0, frame(W1 - E1, spun(W1 - E1, tw) @ h1), E1, g, sc)
        A['palm.' + q], T['palm.' + q] = carry(frame(f0[3] - W0, pal0), W0, frame(f1[3] - W1, pal1), W1, g, g); print(k, q, 'forearm turns', round(tw, 1), 'arm stretched', round(np.linalg.norm(E1 - S1) / np.linalg.norm(E0 - S0) / g, 3), round(sc / g, 3))
        across = nz(np.cross(pal1, f1[3] - W1)); across = across * np.sign(across @ (f1[2] - f1[5]))   # (to the thumb's side)
        flex = nz(np.cross(nz(f1[3] - W1), pal1)); pm = pal1 * np.sign(((np.mean([J[f'finger{i}-3.{q}'][2] for i in (2, 3, 4, 5)], 0) - np.mean([f1[i] for i in (2, 3, 4, 5)], 0)) @ pal1) or 1)   # (pm: to where the fingers curl, the palm's side)
        plane = lambda d: np.degrees(np.arctan2(d @ across, d @ nz(f1[3] - W1))); M0 = A['palm.' + q]; way = lambda i: M0 @ (r(f'f{i}-1', f'f{i}-2') - f0[i]); zero = plane(way(3)); sg = np.sign(plane(spun(pal1, 5) @ way(3)) - zero)
        for i in range(1, 6):
            b1, b2, b3, sp = FINGERS[k][i]; j0 = [f0[i], r(f'f{i}-1', f'f{i}-2'), r(f'f{i}-2', f'f{i}-3')]; M, o = M0, T['palm.' + q]; turn = spun(pal1, sg * (zero + sp - plane(way(i)))); d = nz(turn @ way(i)); ax = nz(np.cross(d, pm)) if i > 1 else nz(np.cross(nz(M @ (j0[2] - j0[1])), nz(.5 * pm - across)))
            for j, bend in enumerate((b1, b2, b3)): R_ = spun(ax, bend) @ (turn if j == 0 else np.eye(3)); at = M @ j0[j] + o; M = R_ @ M; o = at - M @ j0[j]; A[f'f{i}-{j + 1}.{q}'], T[f'f{i}-{j + 1}.{q}'] = M, o
        # the leg
        kn0, an0, bl0 = r('thigh', 'shin'), r('shin', 'foot'), r('foot', 'ball'); hip0 = r('trunk', 'thigh'); hip0 = np.array([hip0[0] * .93, c0 + .088, .010]); kn1, h1_ = jp('lowerleg01.' + q), jp('upperleg01.' + q); an1 = jp('foot.' + q).copy(); an1[1] = an0[1] * g; toe1 = J['foot.' + q][0].apply(B.bone(B.rest(k), 'foot.' + q, 'tail')) + J['foot.' + q][1] - jp('foot.' + q); flat = np.array([1, 0, 1.]); d0, d1 = nz((bl0 - an0) * flat), nz(toe1 * flat)
        A['thigh.' + q], T['thigh.' + q] = carry(frame(kn0 - hip0, nz(front + .8 * d0)), hip0, frame(kn1 - h1_, nz(front + .8 * d1)), h1_, g, np.linalg.norm(kn1 - h1_) / np.linalg.norm(kn0 - hip0)); A['shin.' + q], T['shin.' + q] = carry(frame(an0 - kn0, d0), kn0, frame(an1 - kn1, d1), kn1, g, np.linalg.norm(an1 - kn1) / np.linalg.norm(an0 - kn0)); A['sole.' + q], T['sole.' + q] = carry(frame([0, 1, 0], d0), an0, frame([0, 1, 0], d1), an1, g, g)
        chain = [('up', 26), ('fore', 12), ('palm', 9)]; cum = {'up': share(['up.' + q, 'fore.' + q, 'hand.' + q], 26), 'fore': share(['fore.' + q, 'hand.' + q], 12), 'palm': share(['hand.' + q], 8)}; W['up.' + q] = cum['up'] - cum['fore']; fw = cum['fore'] - cum['palm']; t = np.clip(((v1 - E0) @ nz(W0 - E0)) / np.linalg.norm(W0 - E0), 0, 1); t = sm(.0, 1.1, t); W['fore.' + q], W['turn.' + q] = fw * (1 - t), fw * t; W['palm.' + q] = cum['palm'].copy()
        for i in range(1, 6):
            c = [share([f'f{i}-{j}.{q}' for j in range(a, 4)], e) for a, e in ((1, 5), (2, 3), (3, 3))]; W['palm.' + q] -= c[0]; W[f'f{i}-1.{q}'], W[f'f{i}-2.{q}'], W[f'f{i}-3.{q}'] = c[0] - c[1], c[1] - c[2], c[2]
        c = [share(['thigh.' + q, 'shin.' + q, 'sole.' + q], 22), share(['shin.' + q, 'sole.' + q], 14), share(['sole.' + q], 8)]; W['thigh.' + q], W['shin.' + q], W['sole.' + q] = c[0] - c[1], c[1] - c[2], c[2]
    # -- the head: in the frame of its bone, the tip of the nose where it was, the skull as roomy as the brain asks
    Q, tr, _ = J['head']; Q = Q.as_matrix(); hc = B.bone(B.quiet(k), 'head'); sz = B.WHO[k]['head']['size']; H = HEADED[k]; gh = H['size']; old = (P0[np.unique(fb)] - tr) @ Q - hc; old = old[(old[:, 1] > -.10)]; tip1 = old[(abs(old[:, 0]) < .012)]; tip1 = tip1[tip1[:, 2].argmax()] * [0, 1, 1]; hd = np.unique(f[np.isin(st, PIECE['head'])]); m = hd[(abs(v1[hd][:, 0]) < .004)]; tip0 = v1[m][v1[m][:, 2].argmax()] * [0, 1, 1]
    A['head'], T['head'] = Q * gh, Q @ (tip1 - gh * tip0 + hc + H['at']) + tr; W['head'] = share(['head'], 6) * sm(s_nk[1] - .012, s_nk[1] + .068, v1[:, 1])
    loc = (v1 - tip0) * gh + tip1; e_ = np.maximum(loc[:, 1] - .045 * sz, 0); T['head'] = T['head'] + np.outer(H['high'] * e_ ** 2 / (e_ + .03), Q[:, 1]); a_ = (v1[hd] - tip0) * gh + tip1; print(k, 'crown over the nose', round(float(a_[:, 1].max() - tip1[1]) * 1e3), 'it was', round(float(old[:, 1].max() - tip1[1]) * 1e3), '; from front to back', round(float(np.ptp(a_[a_[:, 1] > .02][:, 2])) * 1e3), 'it was', round(float(np.ptp(old[old[:, 1] > .02][:, 2])) * 1e3))
    rest = 1 - sum(W.values()); W['trunk'] = np.clip(rest, 0, 1); tot = sum(W.values()); AA = np.zeros((n, 3, 3)); TT = np.zeros((n, 3))
    for a in W: w = W[a] / tot; AA += w[:, None, None] * A[a]; TT += w[:, None] * T[a]
    x = np.einsum('nij,nj->ni', AA, v1) + TT
    # -- the trunk drawn on to the skin that has room for the organs
    wt = W['trunk'] + sum(W['up.' + q] for q in 'LR') * 0; wt = sm(.45, .95, wt); tri = lambda f_: np.concatenate([f_[:, [0, 1, 2]], f_[:, [0, 2, 3]]]); y, good = B.wrap(x, f, P0, tri(fb), wt, stiff=(6000, 1500, 400, 120), hold=2e-2, tris=tri(f)); far = sm(.02, .0, W['trunk']); TT += y - x; print(k, 'trunk moved by mm', np.round(1e3 * np.quantile(np.linalg.norm((y - x)[wt > .5], axis=1), [.1, .5, .9, 1]), 1))
    o = Form(); o.g, o.sz = g, sz; o.local = lambda p: ((lambda l: l + np.outer(H['high'] * np.maximum(l[:, 1] - .045 * sz, 0) ** 2 / (np.maximum(l[:, 1] - .045 * sz, 0) + .03), [0, 1., 0]))((p - tip0) * gh + tip1)) / sz; o.dress = np.stack([v1[:, 0] * g + hips[0], yy, v1[:, 2] * g + zs], 1) + (y - x); o.src, o.q0, o.f, o.set, o.uv, o.A, o.t, o.v, o.W, o.J, o.L = s, v1, f, st, D['u1'], AA, TT, y, {a: w / tot for a, w in W.items()}, J, L; o.eye = {q: (np.asarray(s.eye[q][0]) @ A['head'].T + T['head'].mean(0) * 0 + (Q @ (tip1 - gh * tip0 + hc + H['at']) + tr), s.eye[q][1]) for q in 'LR'}; return o


# ------------------------------------------------------------------ the paper --
def way(v, e, a, b, cost):   # the cheapest way along edges from one set of points to another
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
    n = len(v); l = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1) * (1 + (cost[e[:, 0]] + cost[e[:, 1]]) / 2); g = coo_matrix((l, (e[:, 0], e[:, 1])), (n, n)).tocsr(); d, pr, src = dijkstra(g, directed=False, indices=a, min_only=True, return_predecessors=True); i = b[d[b].argmin()]; P = [i]
    while pr[P[-1]] >= 0: P.append(pr[P[-1]])
    return np.array(P)
LID = dict(w=.15, m=.12)
def lidded(k, r):   # the upper lids a little lower than the sculptor left them: a blank eye wide open stares. They slide over the ball, the brow stays
    v = r.v.copy(); Q = r.J['head'][0]
    for s in 'LR':
        e, f = r.eye[s]; e = e[np.unique(f)]; c = e.mean(0); R_ = np.linalg.norm(e - c, axis=1).max(); near = np.linalg.norm(v - c, axis=1) < 1.7 * R_; x, y, z = Q.inv().apply(v[near] - c).T; up = np.arctan2(y, z)
        a = LID[k] * sm(0, .12, up) * (1 - sm(.70, 1.20, up)) * (1 - sm(1.25, 1.65, np.linalg.norm(v[near] - c, axis=1) / R_)); v[near] = Q.apply(np.stack([x, y * np.cos(a) - z * np.sin(a), y * np.sin(a) + z * np.cos(a)], 1)) + c
    return v
def seen(v, f, eyes, rays=60):   # which quads can be met by a look from outside at all: not the bag of the mouth, nor what lies behind the eyes
    from embreex import rtcore_scene as rs, mesh_construction as mc
    tri = lambda q: np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); V, T = [v], [tri(f)]; c = len(v)
    for a, b in eyes: V.append(a); T.append(tri(b) + c); c += len(a)
    V, T = np.concatenate(V), np.concatenate(T); sc = rs.EmbreeScene(); keep_ = mc.TriangleMesh(sc, V[T].astype(np.float32)); n = B.normals(v, tri(f)); u = nz(np.cross(n, np.where(abs(n[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]]))); w = np.cross(n, u); hit = np.zeros(len(v))
    for j in range(rays): z = (j + .5) / rays; a = j * 2.399963; r = np.sqrt(z); d = u * r * np.cos(a) + w * r * np.sin(a) + n * np.sqrt(1 - z); hit += sc.run((v + n * 4e-4).astype(np.float32), d.astype(np.float32), query='DISTANCE') > .5
    keep = (hit[f] > 0).any(1); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    for way_ in (True, False):   # (no crumbs, and no pinholes)
        i = np.where(keep == way_)[0]; e = np.concatenate([f[i][:, [j, (j + 1) % 4]] for j in range(4)]); l = cc(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v),) * 2))[1][f[i][:, 0]]; few = np.bincount(l)[l] < 150; keep[i[few]] = not way_
    return keep
LARGE = {'head': 2.45, 'scalp': 1.9, 'ear': 2.45, 'hand': 1.9, 'sole': 1.45}   # (how much more of the paper than its share a part gets, along each way)
@functools.lru_cache(None)
def paper(k):   # where the skin is cut open to lie flat, and how it lies: laid out by Blender's unwrap (shell_bpy.py), kept beside the sculptures
    import subprocess, hashlib
    o = form(k); s, v, f, st = o.src, o.q0, o.f, o.set; q = np.sort(np.concatenate([f[:, [i, (i + 1) % 4]] for i in range(4)]), 1); e, inv, cn = np.unique(q, axis=0, return_inverse=True, return_counts=True); fe = inv.ravel().reshape(4, -1).T; n = len(v); keep = seen(v, f, s.eye.values()); PG = {}
    G = np.full(len(f), 'trunk', object)
    for a in ('head', *[x + '.' + q_ for q_ in 'LR' for x in ('up', 'fore', 'hand', 'thigh', 'shin', 'sole')]): G[np.isin(st, PIECE[a])] = a
    for i, a in ((4, 'ear.L'), (5, 'ear.R')): G[st == i] = a
    zE = v[f[np.isin(st, (4, 5))]].mean((0, 1)); m = G == 'head'; c_ = v[f].mean(1); G[m & (c_[:, 2] < zE[2] - .030 + .5 * np.maximum(c_[:, 1] - zE[1], 0))] = 'scalp'   # (the paper's edge runs behind the ears and over the head under the hair)
    N = B.normals(v, np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])); fn = nz(N[f].mean(1)); fc = v[f].mean(1)
    for q_, sd in SIDES:   # a hand is a palm and a back, a foot a sole and the rest
        i = np.where(G == 'hand.' + q_)[0]; W0 = s.ring('fore.' + q_, 'palm.' + q_)[1]; r = {j: s.ring('palm.' + q_, f'f{j}-1.' + q_)[1] for j in (2, 3, 5)}; pal = nz(np.cross(r[2] - W0, r[5] - W0)) * sd; back = -pal if N[np.unique(f[i])][:, :] @ pal is None else pal
        for a, dirn in (('hand.' + q_, back), ('sole.' + q_, np.array([0, -1., 0]))):
            i = np.where(G == a)[0]; val = np.zeros(len(f)); val[i] = fn[i] @ dirn; C = np.zeros(n)
            for _ in range(5):
                C[:] = 0; c = np.zeros(n); [np.add.at(C, f[i][:, j], val[i]) for j in range(4)]; [np.add.at(c, f[i][:, j], 1) for j in range(4)]; val[i] = (C / np.maximum(c, 1))[f[i]].mean(1) * .7 + .3 * val[i]
            G[i[val[i] > (0 if a[0] == 'h' else .25)]] = a + '+'
    names, lab = np.unique(G.astype(str), return_inverse=True); cut = np.zeros(len(e), bool); lo, hi = np.full(len(e), 99), np.full(len(e), -1); np.minimum.at(lo, fe.ravel(), np.repeat(lab, 4)); np.maximum.at(hi, fe.ravel(), np.repeat(lab, 4)); cut |= lo != hi; ringof = lambda a, b: np.intersect1d(np.unique(f[np.char.startswith(G.astype(str), a)]), np.unique(f[np.char.startswith(G.astype(str), b)])); key = {tuple(a): i for i, a in enumerate(e)}
    def slit(P): cut[[key[tuple(sorted(a))] for a in zip(P[:-1], P[1:])]] = 1
    big = 60.; nk = np.union1d(ringof('head', 'trunk'), ringof('scalp', 'trunk'))
    for q_, sd in SIDES:
        ar, th = ringof('trunk', 'up.' + q_), ringof('trunk', 'thigh.' + q_); hi_ = lambda i, w: i[v[i][:, 1] >= np.quantile(v[i][:, 1], w)]; lo_ = lambda i, w: i[v[i][:, 1] <= np.quantile(v[i][:, 1], w)]; md = v[ar].mean(0)
        slit(way(v, e, nk[v[nk][:, 0] * sd > .03], hi_(ar, .8), big * abs(v[:, 2] - md[2] + .012))); out = th[v[th][:, 0] * sd >= np.quantile(v[th][:, 0] * sd, .8)]; slit(way(v, e, lo_(ar, .2), out, big * abs(v[:, 2] - .5 * (md[2] + v[out][:, 2].mean()))))
        S0, E0, W0 = s.ring('trunk', 'up.' + q_)[1], s.ring('up.' + q_, 'fore.' + q_)[1], s.ring('fore.' + q_, 'palm.' + q_)[1]; inn = nz(np.array([-sd * 1., -.4, -.5])); ax = nz(W0 - S0); inn = nz(inn - ax * (inn @ ax)); sid = np.cross(ax, inn); mid = np.stack([np.interp((v - S0) @ ax, [0, (E0 - S0) @ ax, (W0 - S0) @ ax], [S0[i], E0[i], W0[i]]) for i in range(3)], 1); slit(way(v, e, ar, ringof('fore.' + q_, 'hand.' + q_), big * (abs((v - mid) @ sid) + .5 * np.maximum(.02 - (v - mid) @ inn, 0))))
        H0, K0, A0 = s.ring('trunk', 'thigh.' + q_)[1], s.ring('thigh.' + q_, 'shin.' + q_)[1], s.ring('shin.' + q_, 'foot.' + q_)[1]; inn = nz(np.array([-sd, 0, -.55])); ax = nz(A0 - H0); inn = nz(inn - ax * (inn @ ax)); sid = np.cross(ax, inn); mid = np.stack([np.interp(-v[:, 1], [-H0[1], -K0[1], -A0[1]], [H0[i], K0[i], A0[i]]) for i in range(3)], 1); slit(way(v, e, th, ringof('shin.' + q_, 'sole.' + q_), big * (abs((v - mid) @ sid) + .5 * np.maximum(.02 - (v - mid) @ inn, 0))))
    a, b = (ringof('trunk', 'thigh.' + q_) for q_ in 'LR'); slit(way(v, e, a[v[a][:, 1] < v[a][:, 1].min() + .05], b[v[b][:, 1] < v[b][:, 1].min() + .05], big * abs(v[:, 2])))
    scale = np.array([next((LARGE[a] for a in LARGE if g.startswith(a)), 1.) for g in G]); at = os.path.join(os.environ.get('INSIDE_HBM', '.'), f'paper_{k}'); h = hashlib.sha1(b''.join([keep.tobytes(), cut.tobytes(), scale.tobytes(), v.tobytes()])).hexdigest()
    if not os.path.exists(at + '.npz') or str(np.load(at + '.npz')['h']) != h:
        np.savez(at + '_in.npz', v=v, f=f[keep], e=e[cut], scale=scale[keep], lab=lab[keep]); print(subprocess.run([os.environ['INSIDE_BPY'], os.path.join(B.HERE, 'shell_bpy.py'), 'paper', at + '_in.npz', at + '_out.npz'], capture_output=True, text=True).stdout[-400:]); np.savez(at + '.npz', uv=np.load(at + '_out.npz')['uv'], h=h)
    return keep, np.load(at + '.npz')['uv'], G


# ------------------------------------------------------------------ as it was sculpted --
def order(n0, near, far):   # Blender's third division written in the order of ours: which of its quads each of ours is. It is one pattern a square (one for each triangle), found by the many that agree
    from collections import Counter
    st = np.r_[0, np.cumsum(n0)[:-1]] * 16; out = np.empty(int(n0.sum()) * 16, int)
    for n in (4, 3):
        F_ = np.where(n0 == n)[0]; pat = Counter(tuple(int(z) for z in ((near[st[i]:st[i] + n * 16, None] - far[None, st[i]:st[i] + n * 16]) ** 2).sum(2).argmin(1)) for i in F_[:600]); p, c = pat.most_common(1)[0]; assert len(set(p)) == n * 16 and c > .7 * min(600, len(F_)), (n, c); out[(st[F_][:, None] + np.arange(n * 16)).ravel()] = (st[F_][:, None] + np.array(p)).ravel()
    return out
def hard(k): o = form(k); return o.v, o.dress, o.f[paper(k)[0]], sum(o.W[a] for a in o.W if a.split('.')[0] in ('up', 'fore', 'turn', 'palm') or a[0] == 'f' and a[1].isdigit())   # (for shell_cloth.worn)
@functools.lru_cache(None)
def deep(k):
    """The figure as fine as the sculptor left it, stood as ours stands: quads (a point every 3 mm on the trunk, every 1 on a face), with their paper and W: how much each point is arm, hand or foot, head, left leg (less the right), front of the neck. o.half: the same, half as fine."""
    import shell_fine as F
    o = form(k); D = np.load(os.path.join(os.environ.get('INSIDE_HBM', '.'), f'hbm_{k}.npz')); keep, uv, G = paper(k); full = np.zeros((len(o.f), 4, 2)); full[keep] = uv; key = np.c_[o.f.ravel(), np.round(full.reshape(-1, 2) * 16384)].astype(np.int64); u, ix = np.unique(key, axis=0, return_inverse=True); t = np.zeros((len(u), 2)); t[ix.ravel()] = full.reshape(-1, 2); w = lambda *n: sum(o.W[a] for a in n)
    arm = w(*[a + '.' + q for q in 'LR' for a in ('up', 'fore', 'turn', 'palm')], *[f'f{i}-{j}.{q}' for q in 'LR' for i in range(1, 6) for j in (1, 2, 3)]); hand = w(*['palm.' + q for q in 'LR'], *[f'f{i}-{j}.{q}' for q in 'LR' for i in range(1, 6) for j in (1, 2, 3)]) + w('sole.L', 'sole.R'); legs = w('thigh.L', 'shin.L', 'sole.L') - w('thigh.R', 'shin.R', 'sole.R')
    q = F.Quads(o.v, o.f, t, ix.reshape(-1, 4), np.c_[arm, hand, o.W['head'], legs]); rest = np.c_[o.q0, o.dress]; more = np.c_[o.A.reshape(-1, 9), o.t]
    for i in range(2):
        q = q.finer(); rest, more = q.S(rest), q.S(more)
        if i == 0: half = q.only(keep.repeat(4)); half.rest = rest[half.of, 3:]
    fb = D['l3'].reshape(-1, 4); rest = rest[:, :3]; own = order(D['n0'], rest[q.f].mean(1), o.src.v3[fb].mean(1)); v3 = np.empty_like(rest); v3[q.f] = o.src.v3[fb[own]]; q.v = np.einsum('nij,nj->ni', more[:, :9].reshape(-1, 3, 3), v3) + more[:, 9:]; hp = o.local(v3); part = np.repeat(G.astype(str), 16)
    r = q.only(keep.repeat(16)); r.hp, r.rest, r.part, r.half, r.J, r.k = hp[r.of], v3[r.of], part[keep.repeat(16)], half, o.J, k; r.eye = o.eye; r.v = lidded(k, r); print(k, 'as sculpted:', len(r.f), 'quads; it differs from the smooth cage by mm', np.round(1e3 * np.quantile(np.linalg.norm(v3 - rest, axis=1), [.5, .99, 1]), 2)); return r
