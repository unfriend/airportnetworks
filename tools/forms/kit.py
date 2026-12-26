"""The sculpting kit in Python: fields to meshes, baked light, and the packed files a story reads (tools/forms/README.md says
when to take it and how to set it up; kit.mjs beside it is the kit in JavaScript).

Every model is made offline from formulas and from Protein Data Bank entries, never in the browser. A solid is a signed
distance field (negative inside) sampled only near its surface; its mesh is simplified and its normals are read back off
the field, so a rounded cut edge stays round however few triangles are left. Light is baked with rays against everything
that stands near: how much sky a point sees, how much of the key light, how thin the thing is behind it.

A model script names the kit's folder, then takes it (its own folder's modules go first):
  import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
  from kit import *
What one story sets otherwise it says once, before it makes anything: settings(simplify='edges', corners='numbers').
"""
import ctypes, gzip, hashlib, json, multiprocessing as mp, os, re, struct, sys, tempfile, time, urllib.request
import numba
import numpy as np
from scipy.spatial import cKDTree
from skimage import measure
import fast_simplification
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh

F = np.float32
T0 = time.time()
CORES = len(os.sched_getaffinity(0)) if hasattr(os, 'sched_getaffinity') else os.cpu_count() or 1   # (those this process may use: taskset -c 0,1 holds a script to two)
def say(*a): print(f"[{time.time() - T0:6.1f}s]", *a, flush=True)

# --------------------------------------------------------------- settings --
# simplify  'shade': fewer triangles where the light would show it least (meshoptimizer); 'edges': by the shape alone (fast_simplification)
# corners   'steps': a triangle's corners in a CEL1 file as steps_ writes them (ib in its head); 'numbers': plain 16 or 32 bits, for a story whose reader knows no steps
SET = {'simplify': 'shade', 'corners': 'steps'}
def settings(**k):
    for n, v in k.items():
        if v not in {'simplify': ('shade', 'edges'), 'corners': ('steps', 'numbers')}.get(n, ()): raise ValueError(f'settings: {n}={v!r}')
        SET[n] = v

# ---------------------------------------------------------------- numbers --
def rng(seed): return np.random.default_rng(seed)
def norm(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def smoothstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def lerp(a, b, t): return a + (b - a) * t
def srgb(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], F)
def lin(h): c = srgb(h) if isinstance(h, str) else np.asarray(h, F); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F)

@numba.njit(cache=True, fastmath=True)
def _noise(X, f, p, g):
    o = np.empty(len(X), np.float32)
    for n in range(len(X)):
        x = X[n, 0] * f; y = X[n, 1] * f; z = X[n, 2] * f; i = int(np.floor(x)); j = int(np.floor(y)); k = int(np.floor(z)); x -= i; y -= j; z -= k; i &= 255; j &= 255; k &= 255
        u = x * x * x * (x * (x * 6 - 15) + 10); v = y * y * y * (y * (y * 6 - 15) + 10); w = z * z * z * (z * (z * 6 - 15) + 10); t = 0.0
        for a in range(2):
            wa = u if a else 1 - u; pa = p[i + a]
            for b in range(2):
                wb = v if b else 1 - v; pb = p[pa + j + b]
                for c in range(2):
                    q = p[pb + k + c] & 255; t += wa * wb * (w if c else 1 - w) * (g[q, 0] * (x - a) + g[q, 1] * (y - b) + g[q, 2] * (z - c))
        o[n] = t * 1.7
    return o

class Noise:
    """Gradient noise in 3D, about -1 to 1, the same for the same seed."""
    def __init__(s, seed):
        r = rng(seed); s.p = r.permutation(256).astype(np.int32); s.p = np.concatenate([s.p, s.p, s.p]); s.g = norm(r.normal(size=(256, 3))).astype(F)
    def __call__(s, X, f=1.0):
        X = np.asarray(X, F); return _noise(np.ascontiguousarray(X.reshape(-1, 3)), F(f), s.p, s.g).reshape(X.shape[:-1])
    def fbm(s, X, f=1.0, n=3, gain=.5):
        o = 0; a = 1.0; t = 0
        for k in range(n): o = o + a * s(np.asarray(X, F) + 7.3 * k, f); t += a; a *= gain; f *= 2.03
        return o / t

def sphere_points(n, seed=0, jitter=0.0):
    k = np.arange(n) + .5; ph = np.arccos(1 - 2 * k / n); th = np.pi * (1 + 5 ** .5) * k
    p = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1)
    if jitter: p = norm(p + rng(seed).normal(size=p.shape) * jitter / n ** .5)
    return p.astype(F)

# ------------------------------------------------------------------- mesh --
class Mesh:
    """pos, nrm (n x 3), idx (m x 3) and one value a vertex for each name in `at` (col is n x 3)."""
    def __init__(s, pos, idx, nrm=None, **at):
        s.pos = np.asarray(pos, F); s.idx = np.asarray(idx, np.int64).reshape(-1, 3); s.nrm = None if nrm is None else np.asarray(nrm, F); s.at = {k: np.asarray(v, F) for k, v in at.items()}
        if s.nrm is None: s.normals()
    def normals(s):
        a, b, c = (s.pos[s.idx[:, i]] for i in range(3)); n = np.cross(b - a, c - a); o = np.zeros_like(s.pos)
        for i in range(3): np.add.at(o, s.idx[:, i], n)
        s.nrm = norm(o).astype(F); return s
    @property
    def tris(s): return len(s.idx)
    def set(s, **at):
        for k, v in at.items(): v = np.asarray(v, F); s.at[k] = v if v.ndim and len(v) == len(s.pos) else np.broadcast_to(v, (len(s.pos),) + v.shape).copy()
        return s
    def moved(s, M, t=(0, 0, 0), scale=1.0):
        M = np.asarray(M, F); m = Mesh((s.pos * scale) @ M.T + np.asarray(t, F), s.idx, s.nrm @ M.T); m.at = {k: v.copy() for k, v in s.at.items()}; return m

def join(ms):
    ms = [m for m in ms if m is not None and len(m.idx)]; o = np.cumsum([0] + [len(m.pos) for m in ms]); keys = set().union(*[m.at.keys() for m in ms])
    out = Mesh(np.concatenate([m.pos for m in ms]), np.concatenate([m.idx + o[i] for i, m in enumerate(ms)]), np.concatenate([m.nrm for m in ms]))
    for k in keys:
        w = next(m.at[k] for m in ms if k in m.at).shape[1:]; out.at[k] = np.concatenate([m.at.get(k, np.zeros((len(m.pos),) + w, F)) for m in ms])
    return out

_job = None
def _do(a): return a, _job(a)
def shared(f, todo, least=24, each=4):
    """f over many pieces, on every core (forked, so f may be any closure); inside a worker, or where nothing can be forked (Windows), one after another."""
    global _job; todo = list(todo)
    if len(todo) < least or mp.current_process().daemon or 'fork' not in mp.get_all_start_methods(): yield from ((a, f(a)) for a in todo); return
    _job = f
    with mp.get_context('fork').Pool(CORES) as pool: yield from pool.imap_unordered(_do, todo, each)

def field_mesh(f, lo, hi, h, pad=2, block=16, keep_all=False):
    """The surface f = 0 in the box lo..hi at a step h: only blocks near the surface are sampled finely."""
    lo = np.asarray(lo, F); hi = np.asarray(hi, F); nb = np.ceil((hi - lo) / (h * block)).astype(int); n = nb * block + 1
    c = np.stack(np.meshgrid(*[np.arange(k) for k in nb], indexing='ij'), -1).reshape(-1, 3); ctr = lo + (c + .5) * block * h
    v = f(ctr); live = np.abs(v) < block * h * (.87 * 1.6) if not keep_all else np.ones(len(c), bool)
    G = np.where(v.reshape(nb) < 0, F(-1), F(1)).repeat(block, 0).repeat(block, 1).repeat(block, 2); G = np.pad(G, ((0, 1),) * 3, mode='edge')
    b = np.arange(block + 1); off = np.stack(np.meshgrid(b, b, b, indexing='ij'), -1).reshape(-1, 3); L = c[live]
    at = lambda q: (q[:, None] * block + off[None]).reshape(-1, 3)
    for s, val in shared(lambda s: np.asarray(f(lo + at(L[s:s + 64]).astype(F) * h), F), range(0, len(L), 64)): J = at(L[s:s + 64]); G[J[:, 0], J[:, 1], J[:, 2]] = val
    mask = np.zeros([k - 1 for k in G.shape], bool)
    for q in L: mask[q[0] * block:(q[0] + 1) * block, q[1] * block:(q[1] + 1) * block, q[2] * block:(q[2] + 1) * block] = True
    m2 = np.pad(mask, ((0, 1),) * 3, mode='edge')
    vtx, fac, _, _ = measure.marching_cubes(G, 0.0, spacing=(h,) * 3, mask=m2, allow_degenerate=False)
    return Mesh(vtx + lo, fac[:, ::-1], np.zeros_like(vtx))

def grad(f, P, e):
    o = np.empty_like(P); D = np.eye(3, dtype=F) * e
    for i in range(3): o[:, i] = f(P + D[i]) - f(P - D[i])
    return norm(o).astype(F)

def simplify_attr(dst, idx, p, at, w, count, err):
    """meshoptimizer's simplifier that minds the shading too (its Python wrapper never declares the C types)."""
    from meshoptimizer._loader import lib
    P_, U_, f = ctypes.POINTER(ctypes.c_float), ctypes.POINTER(ctypes.c_uint), lib.meshopt_simplifyWithAttributes; z = ctypes.c_size_t
    f.argtypes = [U_, U_, z, P_, z, z, P_, z, P_, z, ctypes.c_void_p, z, ctypes.c_float, ctypes.c_uint, ctypes.c_void_p]; f.restype = z
    idx = np.ascontiguousarray(idx, np.uint32); p = np.ascontiguousarray(p, F); at = np.ascontiguousarray(at, F); w = np.array(w, F); c = lambda a, t: a.ctypes.data_as(t)
    return f(c(dst, U_), c(idx, U_), idx.size, c(p, P_), len(p), 12, c(at, P_), 4 * at.shape[1], c(w, P_), len(w), None, count, err, 0, None)

def simplify(m, tris, agg=5.0, plain=None):
    """At most about `tris` triangles. plain: by the shape alone (else as the settings say)."""
    if m.tris <= tris: return m
    if not (SET['simplify'] == 'edges' if plain is None else plain):   # (minding the shading: no slivers, no scratches in the light)
        i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); e = float(np.ptp(m.pos, 0).max()); n = simplify_attr(o, i, m.pos, m.nrm, [.35, .35, .35], int(tris) * 3, .05); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm))
    p, i = fast_simplification.simplify(m.pos, m.idx.astype(np.int32), 1 - tris / m.tris, agg=agg); return Mesh(p, i)

def pieces(m, least=0):
    """Drops loose specks: parts of fewer than `least` triangles."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = len(m.pos); e = np.concatenate([m.idx[:, [0, 1]], m.idx[:, [1, 2]]]); _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False)
    c = np.bincount(lab[m.idx[:, 0]], minlength=lab.max() + 1); return tidy(Mesh(m.pos, m.idx[c[lab[m.idx[:, 0]]] >= least], m.nrm, **m.at))

def tidy(m):
    u, inv = np.unique(m.idx, return_inverse=True); o = Mesh(m.pos[u], inv.reshape(-1, 3), m.nrm[u]); o.at = {k: v[u] for k, v in m.at.items()}; return o

def solid(f, lo, hi, h, tris, e=None, least=60, project=2):
    """A field's mesh at about `tris` triangles, its corners pulled back onto the field and lit by the field's own normals."""
    m = pieces(field_mesh(f, lo, hi, h), least); n0 = m.tris
    if n0 > tris:
        if SET['simplify'] == 'shade': m.nrm = grad(f, m.pos, e or h * .6)
        m = simplify(m, tris)
    for _ in range(project):
        g = grad(f, m.pos, h * .5); d = np.clip(f(m.pos), -h, h); m.pos = m.pos - g * d[:, None].astype(F) * F(.8)
    m.nrm = grad(f, m.pos, e or h * .6)
    fn = np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]); flip = (fn * m.nrm[m.idx].mean(1)).sum(1)
    if (flip < 0).mean() > .5: m.idx = m.idx[:, ::-1]
    m.idx = m.idx[np.linalg.norm(fn, axis=1) > 1e-12]; m = tidy(m); say(f'   {n0} -> {m.tris} triangles, {len(m.pos)} corners'); return m

# ------------------------------------------------------------------ curves --
def spline(P, n):
    from scipy.interpolate import CubicSpline
    P = np.asarray(P, float); t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return CubicSpline(t, P)(np.linspace(0, t[-1], n)).astype(F)

def frames(C):
    T = norm(np.gradient(C, axis=0)); up = np.array([0, 1, 0]) if abs(T[0][1]) < .9 else np.array([1, 0, 0]); N = [norm(np.cross(T[0], up))]
    for i in range(1, len(C)): v = N[-1] - T[i] * (N[-1] @ T[i]); N.append(norm(v))
    N = np.array(N, F); return T.astype(F), N, np.cross(T, N).astype(F)

def tube(C, r, sides=6, caps=True, squash=None):
    """A swept tube along the points C, r a number or one a point."""
    C = np.asarray(C, F); n = len(C); r = np.broadcast_to(np.asarray(r, F), (n,)); T, N, B = frames(C); a = np.arange(sides) * 2 * np.pi / sides
    d = (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None]).astype(F); pos = (C[:, None] + d * r[:, None, None]).reshape(-1, 3); nrm = d.reshape(-1, 3)
    i = np.arange(n - 1)[:, None] * sides; j = np.arange(sides)[None]; k = (j + 1) % sides; q = np.stack([i + j, i + k, i + sides + j, i + k, i + sides + k, i + sides + j], -1).reshape(-1, 3)
    m = Mesh(pos, q, nrm)
    if caps:
        c = np.array([C[0] - T[0] * r[0] * .6, C[-1] + T[-1] * r[-1] * .6], F); o = n * sides; jj = np.arange(sides); kk = (jj + 1) % sides
        f0 = np.stack([np.full(sides, o), kk, jj], 1); f1 = np.stack([np.full(sides, o + 1), (n - 1) * sides + jj, (n - 1) * sides + kk], 1)
        m = Mesh(np.concatenate([m.pos, c]), np.concatenate([m.idx, f0, f1]), np.concatenate([m.nrm, [-T[0], T[-1]]]))
    return m

def ball(level=1, r=1.0):
    import trimesh; s = trimesh.creation.icosphere(subdivisions=level); v = norm(np.asarray(s.vertices, F)); return Mesh(v * r, s.faces, v)

class Tubes:
    """The distance to many curves at once: dense points along them in a tree, each with its own radius."""
    def __init__(s, P, r): s.P = np.asarray(P, F); s.r = np.broadcast_to(np.asarray(r, F), (len(P),)).copy(); s.t = cKDTree(s.P)
    def __call__(s, X, k=1, far=np.inf):
        d, i = s.t.query(X, k=k, workers=-1, distance_upper_bound=far)
        if k == 1: miss = i == len(s.P); i = np.where(miss, 0, i); return np.where(miss, far, d - s.r[i]).astype(F)
        i = np.minimum(i, len(s.P) - 1); return np.min(np.where(np.isinf(d), far, d - s.r[i]), 1).astype(F)

# ------------------------------------------------------------------- light --
class Scene:
    """Everything that throws a shadow."""
    def __init__(s, ms):
        s.e = rtcs.EmbreeScene(); s.V = [m.pos[m.idx] for m in ms if len(m.idx)]
        for v in s.V: TriangleMesh(s.e, v.astype(F))
    def hit(s, O, D, far):
        d = s.e.run(O.astype(F), D.astype(F), query='DISTANCE'); return d < far

def hemi(n, seed):
    """n directions over a flat floor, more of them upright (cosine weighted), in the floor's own frame."""
    k = np.arange(n) + .5; r = np.sqrt(k / n); th = np.pi * (1 + 5 ** .5) * k + seed; return np.stack([r * np.cos(th), r * np.sin(th), np.sqrt(1 - r * r)], 1).astype(F)

def onb(N):
    s = np.where(N[:, 2] >= 0, 1, -1).astype(F); a = -1 / (s + N[:, 2]); b = N[:, 0] * N[:, 1] * a
    return np.stack([1 + s * N[:, 0] ** 2 * a, s * b, -s * N[:, 0]], 1).astype(F), np.stack([b, s + N[:, 1] ** 2 * a, -N[:, 1]], 1).astype(F)

def bake(m, scene, key, rays=96, reach=.6, soft=.12, thick=.05, eps=8e-4, sky=(0, 1, 0), key_rays=24):
    """ao: open to the air around (near things count more), sky: the light from above that gets there, key: how much of the
    key light arrives, thin: 1 where a thumb's breadth of light comes through from behind."""
    n = len(m.pos); T, B = onb(m.nrm); O = m.pos + m.nrm * eps; ao = np.zeros(n, F); sk = np.zeros(n, F); sw = 0; H = hemi(rays, 0); U = np.asarray(sky, F)
    r = rng(5); ph = r.random(n) * 2 * np.pi; c, s = np.cos(ph).astype(F), np.sin(ph).astype(F)
    T, B = T * c[:, None] + B * s[:, None], B * c[:, None] - T * s[:, None]; tot = np.zeros(n, F)
    for h in H:
        D = T * h[0] + B * h[1] + m.nrm * h[2]; d = scene.e.run(O, D.astype(F), query='DISTANCE'); o = np.clip(np.where(d > 1e30, 1, d / reach), 0, 1) ** .6; ao += o
        w = .5 + .5 * D @ U; sk += w * o; tot += w
    ks = np.zeros(n, F); K = norm(np.asarray(key, F)); kt, kb = onb(K[None]); q = hemi(key_rays, 1)
    for h in q: D = norm(K + (kt[0] * h[0] + kb[0] * h[1]) * soft); ks += scene.e.run(O, np.broadcast_to(D, O.shape).astype(F).copy(), query='DISTANCE') > 1e30
    th = np.zeros(n, F); I = m.pos - m.nrm * eps * 2
    for h in hemi(16, 2): D = -(T * h[0] + B * h[1] + m.nrm * h[2]); d = scene.e.run(I, D.astype(F), query='DISTANCE'); th += np.exp(-np.minimum(d, 1e3) / thick)
    m.set(ao=ao / rays, sky=sk / np.maximum(tot, 1e-6), key=ks / key_rays, thin=th / 16); return m

def even(m, name, times=1):
    """Smooths a baked value over neighbours (the grain that few rays leave)."""
    v = m.at[name]; e = np.concatenate([m.idx[:, [0, 1]], m.idx[:, [1, 2]], m.idx[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); w = np.bincount(e[:, 0], minlength=len(v)).astype(F)
    for _ in range(times): v = .5 * v + .5 * np.bincount(e[:, 0], v[e[:, 1]], len(v)).astype(F) / np.maximum(w, 1)
    m.at[name] = v.astype(F); return m

# ------------------------------------------------------------------- files --
def seen(m, scene, rays=96, seed=8):
    """The mesh without the triangles from which no way leads out of the scene: no eye outside can ever see them."""
    a, b, c = (m.pos[m.idx[:, i]] for i in range(3)); n = norm(np.cross(b - a, c - a)); ctr = (a + b + c) / 3; ok = np.zeros(len(ctr), bool); H = hemi(rays, seed); e, g = onb(n); r = rng(seed)
    for k in range(rays):
        t = np.where(~ok)[0]
        if not len(t): break
        w = r.dirichlet((1, 1, 1), len(t)).astype(F) if k % 3 else np.full((len(t), 3), 1 / 3, F); o = a[t] * w[:, :1] + b[t] * w[:, 1:2] + c[t] * w[:, 2:]
        d = e[t] * H[k, 0] + g[t] * H[k, 1] + n[t] * H[k, 2]; h = scene.hit((o + n[t] * 6e-4).astype(F), d.astype(F), 1e6); ok[t] = ~h
    # (a triangle's neighbours stay with it, so that no hole opens at a slant)
    v = np.zeros(len(m.pos), bool); v[m.idx[ok]] = True; m.idx = m.idx[ok | (v[m.idx].sum(1) >= 2)]; return tidy(m)
def cache_order(m):
    import meshoptimizer as mo
    i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); mo.optimize_vertex_cache(o, i, len(i), len(m.pos)); _, first = np.unique(o, return_index=True); seq = o[np.sort(first)]; back = np.zeros(len(m.pos), np.int64); back[seq] = np.arange(len(seq))
    p = Mesh(m.pos[seq], back[o].reshape(-1, 3), m.nrm[seq]); p.at = {k: v[seq] for k, v in m.at.items()}; return p

def steps_(idx):
    """The triangles' corners, small: each is written as how far it lies behind (even) or before (odd) the next number not used so far, 7 bits a
    byte, the eighth says that more follow. About a third of 32-bit numbers, for corners numbered as they come; a story's LK.geo reads it (sets/look.js)."""
    i = np.asarray(idx).ravel().astype(np.int64); c = np.maximum.accumulate(np.r_[-1, i[:-1]]) + 1 - i; c = np.where(c >= 0, 2 * c, -2 * c - 1)
    k = 1 + (c > 127).astype(int) + (c > 16383) + (c > 2097151); at = np.r_[0, np.cumsum(k)]; out = np.zeros(at[-1], np.uint8)
    for b in range(4): q = k > b; out[at[:-1][q] + b] = ((c[q] >> (7 * b)) & 127) | ((k[q] > b + 1) * 128)
    return out

def slim(path):
    """An older .bin (its corners' numbers 16 or 32 bits) written again with steps_, nothing else changed."""
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); at = 8 + n; buf = bytearray()
    def put(b):
        while len(buf) % 4: buf.append(0)
        o = len(buf); buf.extend(b); return o
    for k, m in h['meshes'].items():
        if 'ib' in m: return
        ix = np.frombuffer(d, np.uint32 if m['big'] else np.uint16, m['i'], at + m['ix'])
        for q, w in (('p', 8), ('nr', 4), ('co', 4), ('l', 4)): m[q] = put(d[at + m[q]:at + m[q] + w * m['n']])
        b = steps_(ix); m['ix'] = put(b.tobytes()); m['ib'] = len(b)
    for a in h.get('arrays', {}).values(): w = np.dtype(a['t']).itemsize; a['o'] = put(d[at + a['o']:at + a['o'] + w * a['n']])
    j = json.dumps(h, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    with open(path, 'wb') as f: f.write(b'CEL1' + struct.pack('<I', len(j)) + j + bytes(buf))
    print(os.path.basename(path), round(len(d) / 1e6, 2), '->', round((len(j) + len(buf)) / 1e6, 2), 'MB')

def pack(path, meshes, extra=None, more=None, frame=None, ordered=False):
    """A .bin: 'CEL1', the length of its JSON head, the head, then the arrays (4-byte aligned). A mesh: position 3 int16 and
    its room (0 to 255), normal 3 int8 and its place across the membrane (-1 to 1), colour 3 bytes and its thinness, then
    ao, sky, key and gloss a byte each; its corners' numbers as steps_ writes them (ib bytes), or plain (settings). What a mesh has more of, in .at:
    uv (n x 2, 0 to 1) and ax (n x 4: a growing part's axis there, and when it comes, 0 to 1). frame: one scale for all, about 0,0,0."""
    if frame: extra = {**(extra or {}), 'frame': frame}
    head = {'v': 1, 'meshes': {}, **(extra or {})}; buf = bytearray()
    def put(a):
        while len(buf) % 4: buf.append(0)
        o = len(buf); buf.extend(a.tobytes()); return o
    def corners(idx, big):
        if SET['corners'] == 'numbers': return {'ix': put(idx.ravel().astype(np.uint32 if big else np.uint16))}
        q = steps_(idx); return {'ix': put(q), 'ib': len(q)}
    b8 = lambda v: np.clip(np.round(np.asarray(v) * 255), 0, 255).astype(np.uint8)
    for k, m in meshes.items():
        m = m if ordered else cache_order(m); n = len(m.pos); lo, hi = m.pos.min(0), m.pos.max(0); c = (lo + hi) / 2 if frame is None else lo * 0; s = frame or float((hi - lo).max() / 2) or 1.0; A = m.at; g = lambda q, d: A.get(q, np.full(n, d, F))
        P = np.zeros((n, 4), np.int16); P[:, :3] = np.round((m.pos - c) / s * 32767); P[:, 3] = g('room', 15)
        N = np.zeros((n, 4), np.int8); N[:, :3] = np.round(np.clip(m.nrm, -1, 1) * 127); N[:, 3] = np.round(np.clip(g('mem', 1), -1, 1) * 127)
        col = A.get('col', np.full((n, 3), .5, F)); C = np.zeros((n, 4), np.uint8); C[:, :3] = b8(np.sqrt(np.clip(col, 0, 1))); C[:, 3] = b8(g('thin', 0))
        L = np.stack([b8(g(q, d)) for q, d in (('ao', 1), ('sky', 1), ('key', 1), ('gloss', .5))], 1); big = n > 65535
        ax = {'x': put(np.round(np.clip(A['ax'] / np.array([s, s, s, 1], F), -1, 1) * 32767).astype(np.int16))} if 'ax' in A else {}
        uv = {'uv': put(np.clip(np.round(A['uv'] * 65535), 0, 65535).astype(np.uint16))} if 'uv' in A else {}
        head['meshes'][k] = {**ax, 'n': n, 'i': m.idx.size, 'c': [round(float(x), 6) for x in c], 's': round(s, 7), 'big': int(big), 'p': put(P), 'nr': put(N), 'co': put(C), 'l': put(L), **uv, **corners(m.idx, big)}
    for k, a in (more or {}).items(): a = np.asarray(a); head.setdefault('arrays', {})[k] = {'o': put(a), 'n': int(a.size), 't': a.dtype.name}
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    with open(path, 'wb') as f: f.write(b'CEL1' + struct.pack('<I', len(j)) + j + bytes(buf))
    say(f'{path}: {(len(j) + len(buf)) / 1e6:.2f} MB, ' + ', '.join(f'{k} {m.tris}' for k, m in meshes.items()))

# ------------------------------------------------- the film layer's file --
_TYPES = {'uint8': 'u8', 'int8': 's8', 'uint16': 'u16', 'int16': 's16', 'uint32': 'u32', 'float32': 'f32'}
SOFTBOX = np.array([-.62, .66, .58]) / np.linalg.norm([-.62, .66, .58])   # the film layer's key light, upper left behind you: bake's `key` for its models
def octa(n):
    """Directions as two int16 on an unfolded octahedron."""
    n = np.asarray(n, float); l = np.abs(n).sum(1, keepdims=True); l[l == 0] = 1; u = n[:, 0] / l[:, 0]; v = n[:, 1] / l[:, 0]; lo = n[:, 2] < 0
    a = (1 - np.abs(v)) * np.where(u >= 0, 1, -1); b = (1 - np.abs(u)) * np.where(v >= 0, 1, -1); u = np.where(lo, a, u); v = np.where(lo, b, v)
    return np.round(np.clip(np.stack([u, v], 1), -1, 1) * 32767).astype(np.int16)

def _film(m, order):
    m = order(m); n = len(m.pos); A = m.at; lo = m.pos.min(0).astype(float); size = m.pos.max(0) - lo; b8 = lambda v: np.clip(np.round(np.asarray(v, float) * 255), 0, 255).astype(np.uint8); g = lambda k, d: A.get(k, np.full(n, d, np.float32))
    P = np.round((m.pos - lo) / np.where(size > 0, size, 1) * 65535).astype(np.uint16); C = np.zeros((n, 4), np.uint8); C[:, :3] = b8(np.sqrt(np.clip(A.get('col', np.full((n, 3), .5)), 0, 1))); C[:, 3] = b8(g('rough', .5))
    B = np.stack([b8(g('ao', 1)), b8(g('key', 1)), b8(1 - g('thin', 0)), np.zeros(n, np.uint8)], 1); o = {'position': P, 'aN': octa(m.nrm), 'aCol': C, 'aBake': B}
    if 'kind' in A: k = np.asarray(A['kind'], float).reshape(n, -1); K = np.zeros((n, 4), np.uint8); K[:, :k.shape[1]] = np.clip(np.round(k), 0, 255); o['aKind'] = K
    if 'uv' in A: o['aUv'] = np.round(np.clip(A['uv'], 0, 1) * 65535).astype(np.uint16)
    o['index'] = m.idx.ravel().astype(np.uint16 if n <= 65536 else np.uint32)
    return {'box': [lo.tolist(), size.tolist()], 'thickMax': 1, 'tris': len(m.idx)}, o

def film(path, meshes=None, arrays=None, images=None, meta=None, quiet=False, order=cache_order):
    """data/<name>.bin as the film layer's MODELS reads it ('FUT1'; models.mjs is the same in Node), straight from meshes:
      film('data/first.bin', meshes={'cup': mesh or [finest, .. coarsest]}, arrays={'pos': np.int16 array}, images={'cloth': 'file.webp' or its bytes}, meta={...})
    A mesh's .at: col (n x 3, linear light), rough, ao (open sky, 0 to 1), key (how much of the key light arrives), thin (1: light comes through from behind),
    kind (up to 4 bytes a corner, free for a set's shader: aKind), uv (n x 2, 0 to 1). What is missing: grey, .5, 1, 1, 0. FX.solid draws it by MODELS.geo('<name>', '<mesh>', level)."""
    buf = bytearray(); head = {'meshes': {}, 'arrays': {}, 'images': {}, 'meta': meta or {}}; said = []
    def put(b):
        while len(buf) % 4: buf.append(0)
        at = len(buf); buf.extend(b); return at
    for k, L in (meshes or {}).items():
        head['meshes'][k] = []
        for i, m in enumerate(L if isinstance(L, (list, tuple)) else [L]):
            h, o = _film(m, order); h['arrays'] = {q: [put(a.tobytes()), int(a.size), _TYPES[a.dtype.name]] for q, a in o.items()}; head['meshes'][k].append(h); said.append(f"{k}{'/' + str(i) if i else ''}: {h['tris']} triangles, {len(gzip.compress(b''.join(a.tobytes() for a in o.values()), 6)) // 1024} kB")
    for k, a in (arrays or {}).items(): a = np.ascontiguousarray(a); head['arrays'][k] = [put(a.tobytes()), int(a.size), _TYPES[a.dtype.name]]; said.append(f'{k}: {a.size} {_TYPES[a.dtype.name]}, {len(gzip.compress(a.tobytes(), 6)) // 1024} kB')
    for k, f in (images or {}).items(): b = open(f, 'rb').read() if isinstance(f, str) else f; head['images'][k] = [put(b), len(b), 'image/png' if b[0] == 0x89 else 'image/jpeg' if b[0] == 0xff else 'image/avif' if b[4:8] == b'ftyp' else 'image/webp']; said.append(f'{k}: picture, {len(b) // 1024} kB')
    j = json.dumps(head, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-(8 + len(j)) % 4)
    z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(buf), 9, mtime=0); os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    with open(path, 'wb') as f: f.write(z)
    if not quiet: print('  ' + '\n  '.join(said)); print(f'data/{os.path.basename(path)}: {len(z) // 1024} kB ({(len(j) + len(buf)) // 1024} open)', flush=True)

def film_read(path):
    """Such a file's plain numbers (meta) and its named arrays."""
    d = gzip.decompress(open(path, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; R = {v: k for k, v in _TYPES.items()}
    return h['meta'], {k: np.frombuffer(d, R[t], c, base + o) for k, (o, c, t) in h['arrays'].items()}

# ------------------------------------------------------ in and out of a story --
def data_file(script, name):
    """packages/<key>/data/<name>.bin for a story's script (__file__), or in the folder $<KEY>_DATA names, a trial's own: as models.mjs's story() has it."""
    s = os.path.abspath(script).replace(os.sep, '/'); m = re.match(r'(.*/packages/([\w-]+))/', s) or re.match(r'(.*/([\w-]+))/models/', s)
    if not m: raise ValueError(f"{s} is in no story's folder (packages/<key>/src/models/)")
    return os.path.join(os.environ.get(m[2].upper().replace('-', '_') + '_DATA') or os.path.join(m[1], 'data'), name + '.bin')
_raw = lambda url: url.lower().removesuffix('.gz')   # (an address as raw.json has it: the entry is the same, zipped or not)
RAW = os.environ.get('MODELS_RAW') or os.path.join(tempfile.gettempdir(), 'networks-raw')   # (raw files go outside the repository: here, unless a script says where)
_LIST, _SEEN = {}, set()
def _own():
    d = os.path.dirname(os.path.abspath(sys.argv[0])) if sys.argv and sys.argv[0] else ''
    return os.path.join(d, 'raw.json') if os.path.basename(d) == 'models' else ''
def _held(url, path):
    """The sha256 raw.json has for this address (None: it is new there), and this file's own."""
    if not _LIST:   # (a story's own raw.json beside its script, for what that story alone fetches; the kit's own over it)
        for f in (_own(), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'raw.json')):
            if f and os.path.exists(f): _LIST.update(json.load(open(f))['files'])
    b = open(path, 'rb').read()
    if b[:2] == b'\x1f\x8b':
        try: b = gzip.decompress(b)
        except (OSError, EOFError): pass   # (half a download: its bytes as they are, which are no file's)
    return _LIST.get(_raw(url)), hashlib.sha256(b).hexdigest()
def fetch(url, to=None):
    """A raw file from its public source, once, held to its sha256 in raw.json (models.mjs's fetched does the same; README.md, "Raw files"): the file's path.
    One that lies there already is held to it too; what lies there is never written over."""
    to = to or os.path.join(RAW, os.path.basename(url)); there = os.path.exists(to)
    if to in _SEEN: return to
    at = to if there else f'{to}.{os.getpid()}.part'   # (two runs at once: each its own)
    if not there:
        os.makedirs(os.path.dirname(to) or '.', exist_ok=True)
        try: urllib.request.urlretrieve(url, at)
        except OSError as e:
            if os.path.exists(at): os.remove(at)   # (this run's own half)
            raise SystemExit(f'{url} could not be fetched (offline?): {e}')
    want, got = _held(url, at)
    if want and want != got: raise SystemExit(f'{to} lies there already, but it is not the file raw.json knows for {url} (sha256 {got}, raw.json {want}): half a download, or another version of it. Move it away and run this again: it is then fetched anew' if there
        else f'{url} is not the file it was (sha256 {got}, raw.json {want}): look at {at} and at what the source says has changed; if it is right, put the new number there')
    if not want: print(f'new here: put "{_raw(url)}": "{got}" into ' + (f'{os.path.relpath(_own())}, {{ "files": {{ ... }} }}' if _own() else 'the raw.json beside your script, { "files": { ... } }'), flush=True)
    if not there: os.replace(at, to)
    _SEEN.add(to); return to
