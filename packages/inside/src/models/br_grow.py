"""The brain's own tissue, grown: what the plates of the wall (br_wall.py), the neighbours and the packed skins are made of. All of it is drawn by us from published
numbers (notes/br_block.md says which), none of it is a measured cell. Lengths in micrometres, in the block's frame: X right, Y up (0 at the brain's skin over the
hand area, down into it negative), Z towards you, 0 at the cut."""
import os, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'tools', 'forms')))
from kit import *
import numba as nb

# ------------------------------------------------------------- many tubes at once --
@nb.njit(cache=True, parallel=True)
def _rings(P, off, R, sides, V, N, I, tip):
    ca = np.cos(np.arange(sides) * 2 * np.pi / sides); sa = np.sin(np.arange(sides) * 2 * np.pi / sides)
    for m in nb.prange(len(off) - 1):
        a, b = off[m], off[m + 1]; nx, ny, nz = 0., 0., 0.
        for i in range(a, b):
            j0 = max(i - 1, a); j1 = min(i + 1, b - 1); tx = P[j1, 0] - P[j0, 0]; ty = P[j1, 1] - P[j0, 1]; tz = P[j1, 2] - P[j0, 2]; l = (tx * tx + ty * ty + tz * tz) ** .5 + 1e-9; tx /= l; ty /= l; tz /= l
            if i == a:
                if abs(ty) < .9: nx, ny, nz = tz, 0., -tx
                else: nx, ny, nz = 0., -tz, ty
            d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; l = (nx * nx + ny * ny + nz * nz) ** .5 + 1e-9; nx /= l; ny /= l; nz /= l
            bx = ty * nz - tz * ny; by = tz * nx - tx * nz; bz = tx * ny - ty * nx
            sl = 0.
            if j1 > j0:
                dl = ((P[j1, 0] - P[j0, 0]) ** 2 + (P[j1, 1] - P[j0, 1]) ** 2 + (P[j1, 2] - P[j0, 2]) ** 2) ** .5 + 1e-9; sl = -(R[j1] - R[j0]) / dl
                sl = min(2., max(-2., sl))
            q = (1 + sl * sl) ** -.5
            for s in range(sides):
                k = i * sides + s; ux = ca[s] * nx + sa[s] * bx; uy = ca[s] * ny + sa[s] * by; uz = ca[s] * nz + sa[s] * bz
                V[k, 0] = P[i, 0] + ux * R[i]; V[k, 1] = P[i, 1] + uy * R[i]; V[k, 2] = P[i, 2] + uz * R[i]; N[k, 0] = (ux + tx * sl) * q; N[k, 1] = (uy + ty * sl) * q; N[k, 2] = (uz + tz * sl) * q
            if i < b - 1:
                for s in range(sides):
                    t = ((i - m) * sides + s) * 2; k = i * sides + s; k1 = i * sides + (s + 1) % sides; I[t, 0] = k; I[t, 1] = k1; I[t, 2] = k + sides; I[t + 1, 0] = k1; I[t + 1, 1] = k1 + sides; I[t + 1, 2] = k + sides
def tubes(P, off, R, sides=6):
    P = np.asarray(P, np.float64); R = np.asarray(R, np.float64); off = np.asarray(off, np.int64); n = len(P); V = np.zeros((n * sides, 3), F); N = np.zeros((n * sides, 3), F); I = np.zeros(((n - (len(off) - 1)) * sides * 2, 3), np.int32); _rings(P, off, R, sides, V, N, I, 1.); return V, N, I

@nb.njit(cache=True, parallel=True)
def _walk(S, D, L, r0, r1, U, pull, wander, step, off, seed, P, R, T, taper, wob):
    for m in nb.prange(len(S)):
        np.random.seed(seed + m); a, b = off[m], off[m + 1]; n = b - a; x, y, z = S[m]; dx, dy, dz = D[m]; h = L[m] / max(n - 1, 1); wx = wy = wz = 0.; sq = (h / step) ** .5
        for i in range(n):
            u = i / max(n - 1, 1); P[a + i, 0] = x; P[a + i, 1] = y; P[a + i, 2] = z; R[a + i] = (r1[m] + (r0[m] - r1[m]) * (1 - u) ** taper) * (1 + wob * (np.random.random() - .5)); T[a + i] = u
            wx = .72 * wx + np.random.normal() * wander[m] * sq; wy = .72 * wy + np.random.normal() * wander[m] * sq; wz = .72 * wz + np.random.normal() * wander[m] * sq
            dx += wx + U[m, 0] * pull[m] * h; dy += wy + U[m, 1] * pull[m] * h; dz += wz + U[m, 2] * pull[m] * h; l = (dx * dx + dy * dy + dz * dz) ** .5 + 1e-9; dx /= l; dy /= l; dz /= l; x += dx * h; y += dy * h; z += dz * h
def walks(S, D, L, r0, r1, U=None, pull=0., wander=.1, step=10., seed=1, taper=1., wob=0.):
    """many wandering lines: from S along D, L long, from r0 thick to r1; U, pull: the way they are drawn, how strongly a micrometre. Gives points, offsets, radii, share along."""
    n = len(S); f = lambda v: np.broadcast_to(np.asarray(v, np.float64), (n,)).copy(); L = f(L); k = np.maximum(2, np.ceil(L / step).astype(np.int64) + 1); off = np.r_[0, np.cumsum(k)]; N = off[-1]; P = np.zeros((N, 3)); R = np.zeros(N); T = np.zeros(N)
    _walk(np.asarray(S, np.float64), norm(np.asarray(D, np.float64)), L, f(r0), f(r1), np.zeros((n, 3)) if U is None else np.asarray(U, np.float64), f(pull), f(wander), float(step), off, int(seed), P, R, T, float(taper), float(wob)); return P, off, R, T
def points_on(P, off, R, T, r, per, lo=.05, hi=1.):
    """places on such lines: about `per` a line (an array or a number), between the shares lo and hi: the line, the point, its way, how thick"""
    n = len(off) - 1; c = r.poisson(np.broadcast_to(per, (n,))); m = np.repeat(np.arange(n), c); u = r.uniform(lo, hi, len(m)); k = off[m + 1] - off[m]; x = u * (k - 1); i = np.minimum(x.astype(np.int64), k - 2); f = x - i; a = off[m] + i
    return m, P[a] * (1 - f)[:, None] + P[a + 1] * f[:, None], norm(P[a + 1] - P[a]), R[a] * (1 - f) + R[a + 1] * f

class Soup:
    """Everything one picture is taken of: corners, normals, colours, and what each triangle is of."""
    def __init__(s): s.V, s.N, s.C, s.I, s.K, s.n = [], [], [], [], [], 0
    def add(s, V, N, I, col, kind=0):
        if not len(I): return s
        s.V.append(np.asarray(V, F)); s.N.append(np.asarray(N, F)); c = np.asarray(col, F); s.C.append(np.broadcast_to(c, (len(V), 3)).astype(F) if c.ndim < 2 or len(c) != len(V) else c); s.I.append(np.asarray(I, np.int64).astype(np.int32) + s.n); s.K.append(np.broadcast_to(np.asarray(kind, np.uint8), (len(I),)).copy()); s.n += len(V); return s
    def lines(s, W, sides, col, kind=0):
        P, off, R = W[:3]; V, N, I = tubes(P, off, R, sides); c = np.asarray(col, F)
        if c.ndim == 2 and len(c) == len(off) - 1: c = np.repeat(np.repeat(c, np.diff(off), 0), sides, 0)
        elif c.ndim == 2 and len(c) == len(P): c = np.repeat(c, sides, 0)
        return s.add(V, N, I, c, kind)
    def copies(s, m, pos, X, Y, Z, size, col, kind=0):
        """a mesh set down many times, by its three axes"""
        n = len(pos); k = len(m.pos)
        if not n: return s
        A = np.stack([X, Y, Z], 2).astype(F); V = np.einsum('nij,kj->nki', A, m.pos) * np.asarray(size, F).reshape(-1, 1, 1) + np.asarray(pos, F)[:, None]; N = np.einsum('nij,kj->nki', A, m.nrm); I = (m.idx[None] + (np.arange(n) * k)[:, None, None]).reshape(-1, 3); c = np.asarray(col, F); c = np.repeat(c, k, 0) if c.ndim == 2 else c
        if 'col' in m.at: c = np.tile(m.at['col'], (n, 1)) * c
        return s.add(V.reshape(-1, 3), N.reshape(-1, 3), I, c, kind)
    def done(s): s.V = np.concatenate(s.V); s.N = np.concatenate(s.N); s.C = np.concatenate(s.C); s.I = np.concatenate(s.I); s.K = np.concatenate(s.K); return s

def around(Y, r):
    """two axes across each of the ways Y, turned at random"""
    a = norm(np.cross(Y, r.normal(size=Y.shape))); return a, np.cross(a, Y)

# --------------------------------------------------------------- cell bodies --
def cone(P, a, b, ra, rb):
    """the distance to a round cone from a (ra thick) to b (rb)"""
    ab = b - a; l = np.linalg.norm(ab) + 1e-6; t = np.clip(((P - a) @ ab) / l ** 2, 0, 1); return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
def pyramid_body(seed, tris, h=.055, wide=1., stumps=None):
    """A pyramidal cell's body, 1 = its half width at the base: a soft cone, its upper end drawn out into the trunk, dendrites from the lower corners. Gives the mesh and where each branch leaves: (place, way, thickness)."""
    r = rng(seed); n = 4 + seed % 3; a0 = r.uniform(0, 6.28); out = []; f0 = [(np.array([0, -.15, 0.]), np.array([r.normal(0, .08), 1.35, r.normal(0, .08)]), .88 * wide, .44), (np.array([0, 1.2, 0.]), np.array([0, 2.7, 0.]), .46, .25)]
    out.append((np.array([0, 2.7, 0.]), np.array([0, 1., 0]), .25))
    for i in range(n):
        a = a0 + i * 6.283 / n + r.normal(0, .25); d = norm(np.array([np.cos(a), r.uniform(-.75, -.12), np.sin(a)])); w = r.uniform(.15, .24); f0.append((d * .45 + [0, -.2, 0], d * 1.25 + [0, -.25, 0], .42, w * 1.15)); f0.append((d * 1.2 + [0, -.25, 0], d * 2.0 + [0, -.25, 0], w * 1.15, w)); out.append((d * 2.0 + [0, -.25, 0], d, w))
    ax = norm(np.array([r.normal(0, .3), -1, r.normal(0, .3)])); f0.append((np.array([0, -.4, 0]), ax * 1.5, .3, .09)); out.append((ax * 1.5, ax, .09)); nz = Noise(seed)
    def f(P):
        d = cone(P, *f0[0])
        for q in f0[1:]: d = smin(d, cone(P, *q), .28)
        return (d + .05 * nz.fbm(P, 1.7, 2)).astype(F)
    m = solid(f, [-2.4, -2.1, -2.4], [2.4, 2.9, 2.4], h, tris); return m, out
def star_body(seed, tris, h=.055, n=5, long=1.8, th=.2):
    """an interneuron's or a glial cell's body: round, with n thin branches"""
    r = rng(seed); D = norm(sphere_points(n, seed, 1.2).astype(float)); f0 = []; out = []
    for d in D: w = th * r.uniform(.7, 1.2); f0.append((d * .4, d * 1.15, .4, w)); f0.append((d * 1.1, d * long, w, w * .8)); out.append((d * long, d, w * .8))
    nz = Noise(seed)
    def f(P):
        d = np.linalg.norm(P * [1, .85, 1], axis=1) - .92
        for q in f0: d = smin(d, cone(P, *q), .22)
        return (d + .06 * nz.fbm(P, 1.6, 2)).astype(F)
    return solid(f, [-long - .3] * 3, [long + .3] * 3, h, tris), out
