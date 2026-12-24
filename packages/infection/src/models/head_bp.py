# BodyParts3D 4.0 (CC BY 4.0) read into OUR frame for the set `head`: cm, origin WORLD.SITE, x towards the back of the
# head, y up, z towards the viewer; the far half (what the cut shows behind it) is z < 0, their right side.
# Offline only. HEAD_SRC: the folder with isa_BP3D_4.0_obj_99/ and partof_.../ unzipped, and the two element_parts.txt.
#   ours2d = s * Rot(th) @ (y_back, z_up)_mm + c   (a similarity fit of their skin's midline to our own profile),  z = s * x_mm
import os, sys, json, glob, functools
import numpy as np
SRC = os.environ.get('HEAD_SRC', '')
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = np.array([.25, 1.523, 0.])
PRO = json.load(open(os.path.join(HERE, 'you-profile.json')))


def src():
    if not SRC: sys.exit('set HEAD_SRC to the folder with BodyParts3D 4.0 (src/notes/head.md says where it comes from)')
    return SRC


@functools.lru_cache(None)
def files():
    return {os.path.basename(f)[:-4]: f for f in glob.glob(src() + '/*/*/*.obj') + glob.glob(src() + '/*/*.obj')}


@functools.lru_cache(None)
def names():
    N = {}
    for t in ('isa', 'partof'):
        p = os.path.join(src(), t + '_element_parts.txt')
        for l in open(p, encoding='latin1').read().split('\n')[1:]:
            a = l.split('\t')
            if len(a) >= 3: N.setdefault(a[1].strip().lower(), set()).add(a[2].strip())
    return N


@functools.lru_cache(None)
def obj(i):
    V, F = [], []
    for l in open(files()[i], encoding='latin1'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('f '):
            a = [int(x.split('/')[0]) - 1 for x in l.split()[1:]]
            for k in range(1, len(a) - 1): F.append([a[0], a[k], a[k + 1]])
    return np.array(V), np.array(F, int).reshape(-1, 3)


@functools.lru_cache(None)
def raw(name):
    "the named part in their own mm, several element files welded"
    V, F, k = [], [], 0
    for i in sorted(names()[name.lower()]):
        if i not in files(): continue
        v, f = obj(i)
        if not len(v): continue
        V.append(v); F.append(f + k); k += len(v)
    if not V: raise KeyError(name)
    return np.concatenate(V), np.concatenate(F)


def rot(th):
    c, s = np.cos(th), np.sin(th); return np.array([[c, -s], [s, c]])


def ours(k):
    "a curve of you-profile.json in our cm"
    return (np.array(PRO[k]) - SITE[:2]) * 100


@functools.lru_cache(None)
def fit():
    "their skin's midline onto our profile: scale, turn, shift"
    cache = os.path.join(HERE, 'head-fit.json')
    if os.path.exists(cache): return json.load(open(cache))
    import trimesh
    from scipy.spatial import cKDTree
    from scipy.optimize import minimize
    v, f = raw('skin')
    P = trimesh.intersections.mesh_plane(trimesh.Trimesh(v, f, process=False), [1, 0, 0], [0, 0, 0]).reshape(-1, 3)
    P = P[P[:, 2] > 1330][:, 1:]
    A = np.vstack([ours('front'), ours('nape')]); A = A[A[:, 1] > -16]
    def lm(Q, h):
        tip = Q[np.argmin(Q[:, 0])]; crown = Q[np.argmax(Q[:, 1])]
        b = Q[(Q[:, 1] > crown[1] - 9 * h) & (Q[:, 1] < crown[1] - 2 * h)]
        return np.array([tip, crown, b[np.argmax(b[:, 0])]])
    a, b = lm(A, 1.), lm(P, 10.)
    X, Y = a - a.mean(0), b - b.mean(0)
    U, S, Vt = np.linalg.svd(X.T @ Y); M = U @ np.diag([1, np.sign(np.linalg.det(U @ Vt))]) @ Vt
    s0 = S.sum() / (Y ** 2).sum(); th0 = float(np.arctan2(M[1, 0], M[0, 0])); c0 = a.mean(0) - s0 * (rot(th0) @ b.mean(0))
    T = cKDTree(P)
    cost = lambda p: float((T.query((A - p[2:]) @ rot(-p[1]).T / p[0])[0] ** 2).mean())
    r = minimize(cost, [s0, th0, c0[0], c0[1]], method='Nelder-Mead',
                 options=dict(maxiter=4000, xatol=1e-7, fatol=1e-9),
                 bounds=[(.085, .125), (th0 - .3, th0 + .3), (c0[0] - 4, c0[0] + 4), (c0[1] - 4, c0[1] + 4)])
    F = dict(s=float(r.x[0]), th=float(r.x[1]), c=[float(r.x[2]), float(r.x[3])], rms=float(np.sqrt(r.fun)))
    json.dump(F, open(cache, 'w')); return F


def into(V):
    F = fit(); M = rot(F['th'])
    yz = np.stack([V[..., 1], V[..., 2]], -1) @ M.T * F['s'] + np.array(F['c'])
    return np.stack([yz[..., 0], yz[..., 1], V[..., 0] * F['s']], -1)


def part(name):
    v, f = raw(name); return into(v), f


def cut(name, z=0.):
    "a part where the plane z = <z> cm meets it: segments (n, 2, 2) in our cm"
    import trimesh
    v, f = raw(name)
    S = trimesh.intersections.mesh_plane(trimesh.Trimesh(v, f, process=False), [1, 0, 0], [z / fit()['s'], 0, 0])
    if not len(S): return np.zeros((0, 2, 2))
    return into(S.reshape(-1, 3))[:, :2].reshape(-1, 2, 2)
