"""The parts the inside of a muscle cell is put together from, for both of them (ht_cell.py: the heart's cell, mu_cell.py: one fibre of the arm). Our own shapes, grown from numbers: no scan and nobody's picture is in them.
Thousandths of a millimetre, x along the cell, z out of it. What each corner carries for sets/flesh_cell.js: kind (0 a rod, 1 a power plant, 2 the nucleus, 3 the disc between two cells, 5 the skin's torn lip; then: 255 on a cut face; a
chance number; on the rod one goes on into: 255 between its two discs), uv (how many sarcomeres along; how far round)."""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *

def faced(V, I, N):     # (every triangle looks the way its corners do)
    t = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); w = (t * N[I].sum(1)).sum(1) < 0; I = I.copy(); I[w] = I[w][:, ::-1]; return I

class Rods:
    """Rods that stand side by side as crowded things do. P: their middles across the cell (y, z), S: how large each is for its neighbours, R: its own round, place(x, y, z): from the straight cell to the bent one, zl(k): the discs, sar, mline."""
    def __init__(s, P, S, R, place, zl, sar, mline, gap=.016, p=11): s.P, s.S, s.R, s.place, s.zl, s.sar, s.mline, s.gap, s.p = P, S, R, place, zl, sar, mline, gap, p
    def outline(s, i, th):
        """How far out its skin is, all round: the walls between it and each of its neighbours, less a hair, and its own round, run into one another."""
        d = s.P - s.P[i]; l = np.hypot(*d.T); o = np.zeros_like(th)
        for k in np.where((l > 0) & (l < 3.2 * s.R[i]))[0]: c = np.cos(th - np.arctan2(d[k, 1], d[k, 0])); o += np.where(c > .05, (np.maximum(c, .05) / (l[k] * s.S[i] / (s.S[i] + s.S[k]) - s.gap / 2)) ** s.p, 0)
        return (o + s.R[i] ** -float(s.p)) ** (-1 / s.p)
    def rod(s, i, a, b, chance, off=0., ends=(0, 0), whole=False, own=False, fine=lambda x: 1, step=14.8):
        """One rod from a to b, the same outline from end to end. ends: 1 where it is broken off, a flat face with a rounded rim, very slightly domed; whole: its under side too; fine(x): 2 near the fall (a ring twice a sarcomere), 1 one, 0 every other."""
        th = np.radians(np.r_[np.arange(-30, 211, 12.), [230, 250, 270, 290, 310]] if own else np.arange(-42, 223, step) if whole else np.arange(-14, 195, step)); n = len(th); r = s.outline(i, th); x = [a, b]
        for q in range(-40, 40):
            for f in (0, .5):
                v = s.zl(q) + f * s.sar; k = fine(v)
                if a + .3 < v < b - .3 and (k == 2 or f == 0 and (k == 1 or q % 2 == 0)): x.append(v)
        H = s.sar / 2
        if own: x += [s.mline + g * (H + e) for g in (-1, 1) for e in (-.03, .012, .07)]
        for e, v, g in ((ends[0], a, 1), (ends[1], b, -1)): x += [v + g * .012, v + g * .05] if e else []
        x = np.unique(np.round(x, 4)); dr = np.gradient(r, th); ny, nz = r * np.cos(th) + dr * np.sin(th), r * np.sin(th) - dr * np.cos(th); l = np.hypot(ny, nz); ny, nz = ny / l, nz / l; V, N, K = [], [], []; y0, z0 = s.P[i]
        for v in x:
            q, t = (v - a if ends[0] and v - a < .06 else 9), (b - v if ends[1] and b - v < .06 else 9); e = 1 - .055 * max(0, 1 - min(q, t) / .05) ** 2; nx = -.75 * max(0, 1 - q / .05) + .75 * max(0, 1 - t / .05)
            V.append(s.place(np.full(n, v), y0 + e * r * np.cos(th), z0 + e * r * np.sin(th))); N.append(np.stack([np.full(n, nx), ny, nz], 1)); K.append(np.full(n, 255. if own and abs(v - s.mline) < H - .02 else 0.))
        m = len(x); js = np.arange(n if own else n - 1); u = (np.arange(m - 1)[:, None] * n + js[None]).ravel(); w = (np.arange(m - 1)[:, None] * n + ((js + 1) % n)[None]).ravel(); I = np.concatenate([np.stack([u, u + n, w], 1), np.stack([w, u + n, w + n], 1)])
        V, N, K = np.concatenate(V), norm(np.concatenate(N)), np.concatenate(K); side = np.zeros(len(V)); T = np.tile(th, m)
        for g, v, e in ((-1, a, ends[0]), (1, b, ends[1])):
            if not e: continue
            t2 = np.linspace(0, 2 * np.pi, 24, endpoint=False); r2 = s.outline(i, t2) * .945; o = len(V); at = lambda f: s.place(np.full(24, v + g * .035 * (1 - f * f)), y0 + f * r2 * np.cos(t2), z0 + f * r2 * np.sin(t2)); c = np.concatenate([s.place(np.array([v + g * .035]), np.array([y0]), np.array([z0])), at(.55), at(1.)]); j = np.arange(24); k = (j + 1) % 24
            f = np.concatenate([np.stack([0 * j + o, o + 1 + j, o + 1 + k], 1), np.stack([o + 1 + j, o + 25 + j, o + 1 + k], 1), np.stack([o + 1 + k, o + 25 + j, o + 25 + k], 1)]); t3 = np.r_[0, t2, t2]; f3 = np.r_[0, np.full(24, .08), np.full(24, .16)]
            V = np.concatenate([V, c]); N = np.concatenate([N, norm(np.stack([np.full(49, float(g)), f3 * np.cos(t3), f3 * np.sin(t3)], 1))]); I = np.concatenate([I, f]); K = np.r_[K, np.zeros(49)]; side = np.r_[side, np.full(49, 255.)]; T = np.r_[T, np.full(49, np.pi / 2)]
        m = Mesh(V, faced(V, I, N), N); return m.set(kind=np.stack([np.zeros(len(V)), side, np.full(len(V), float(chance)), K], 1), uv=np.stack([((V[:, 0] - s.zl(0) - off) / s.sar + 32) / 64, np.clip(((T - np.pi / 2) * s.R[i] * .92) / 8 + .5, 0, 1)], 1))
    def plate(s, i, x, w=.05, out=1.05):     # (where two of the heart's cells meet a rod goes over into the next cell's: a thin plate, a hair proud of it)
        th = np.linspace(0, 2 * np.pi, 26, endpoint=False); r = s.outline(i, th) * out; V, N = [], []
        for v, e, nx in ((x - w, .93, -.7), (x - w * .5, 1., -.2), (x + w * .5, 1., .2), (x + w, .93, .7)): V.append(s.place(np.full(26, v), s.P[i][0] + e * r * np.cos(th), s.P[i][1] + e * r * np.sin(th))); N.append(np.stack([np.full(26, nx), np.cos(th), np.sin(th)], 1))
        j = np.arange(26); k = (j + 1) % 26; I = np.concatenate([np.concatenate([np.stack([q * 26 + j, q * 26 + 26 + j, q * 26 + k], 1), np.stack([q * 26 + k, q * 26 + 26 + j, q * 26 + 26 + k], 1)]) for q in range(3)]); V, N = np.concatenate(V), norm(np.concatenate(N)); return Mesh(V, faced(V, I, N), N).set(kind=np.tile([3., 0, 128, 0], (len(V), 1)), uv=np.zeros((len(V), 2)))

def pod(c, half, ry, rz, chance, place, lean=0., bend=0., rise=0., cut=None, nu=11, nv=12, pw=2.35):
    """One power plant (mitochondrion): a long, soft oval, now and then bent; cut: open at this height over its middle, a flat face with its own rim. place: as for the rods."""
    c = np.asarray(c, float); u = np.linspace(-1, 1, nu); u = np.sign(u) * np.abs(u) ** .80; v = np.arange(nv) * 2 * np.pi / nv
    def at(a, w): q = np.maximum(1 - np.abs(a) ** pw, 0) ** .5; return np.stack([a * half, q * ry * np.cos(w) * (1 + .07 * np.sin(5 * a + chance)) + bend * a * a * half, q * rz * np.sin(w) * (1 + .05 * np.sin(4 * a + 2 * chance))], -1)
    a, w = np.meshgrid(u, v, indexing='ij'); V = at(a, w); e = 1e-3; q = np.clip(a, -.985, .985); N = norm(np.cross(at(q, w + e) - at(q, w - e), at(q + e, w) - at(q - e, w))); N[0] = [-1, 0, 0]; N[-1] = [1, 0, 0]
    if (N[nu // 2] * V[nu // 2]).sum() < 0: N[1:-1] = -N[1:-1]
    V, N = V.reshape(-1, 3), N.reshape(-1, 3); i = np.arange(nu - 1)[:, None] * nv; j = np.arange(nv)[None]; k = (j + 1) % nv; I = np.stack([i + j, i + nv + j, i + k, i + k, i + nv + j, i + nv + k], -1).reshape(-1, 3); K = np.zeros(len(V))
    if cut is not None:
        gone = V[I][:, :, 2].min(1) > cut - 1e-6; I = I[~gone]; V[:, 2] = np.minimum(V[:, 2], cut); n = 2 * nv + 6; t = np.linspace(0, 2 * np.pi, n, endpoint=False); top = (1 - (cut / rz) ** 2 * (cut > 0)) ** (1 / pw); x = np.cos(t) * top; q = np.sqrt(np.maximum(np.maximum(1 - np.abs(x) ** pw, 0) - (cut / rz) ** 2 * (cut > 0), 0)) * ry; y = np.where(np.sin(t) > 0, q * 1.0, -q); o = len(V)
        C = np.concatenate([[[0, 0, cut + .004]]] + [np.stack([f * x * half, f * y + bend * (f * x) ** 2 * half, np.full(n, cut + h)], 1) for f, h in ((.60, .004), (.985, .004), (1.0, -.02))]); j = np.arange(n); k = (j + 1) % n; f = [np.stack([0 * j + o, o + 1 + j, o + 1 + k], 1)] + [g for r in (0, 1) for g in (np.stack([o + 1 + n * r + j, o + 1 + n + n * r + j, o + 1 + n * r + k], 1), np.stack([o + 1 + n * r + k, o + 1 + n + n * r + j, o + 1 + n + n * r + k], 1))]
        V = np.concatenate([V, C]); N = np.concatenate([N, np.tile([0, 0, 1.], (1 + 2 * n, 1)), norm(np.stack([x, y / ry, np.full(n, .5)], 1))]); I = np.concatenate([I] + f); K = np.r_[K, np.full(1 + n, 255.), np.full(n, 110.), np.full(n, 60.)]
    A = np.array([[np.cos(lean), -np.sin(lean), 0], [np.sin(lean), np.cos(lean), 0], [0, 0, 1]]); V, N = V @ A.T, N @ A.T; V[:, 2] += rise * V[:, 0]; V = V + c; I = faced(V, I, N); up = (N[I][:, :, 2] > -.40).any(1); V = place(V[:, 0], V[:, 1], V[:, 2])
    m = tidy(Mesh(V, I[up], N, k=K)); return m.set(kind=np.stack([np.ones(len(m.pos)), m.at.pop('k'), np.full(len(m.pos), float(chance)), np.zeros(len(m.pos))], 1), uv=np.stack([(m.pos[:, 0] + 64) / 128, np.zeros(len(m.pos))], 1))

def nucleus(at, size, place, slant=0., bow=0.):
    b = ball(4); q = b.pos / (np.abs(b.pos) ** 2.3).sum(1, keepdims=True) ** (1 / 2.3); V = q * np.asarray(size) * (1 + .03 * Noise(9)(q * F(1.6)))[:, None]; V[:, 1] += slant * V[:, 0] + bow * V[:, 0] ** 2; V = V + at; V = place(V[:, 0], V[:, 1], V[:, 2]); m = Mesh(V, b.idx); m.idx = m.idx[m.nrm[m.idx].mean(1)[:, 2] > -.35]; m = tidy(m); return m.set(kind=np.tile([2., 0, 120, 0], (len(m.pos), 1)), uv=np.zeros((len(m.pos), 2)))

class Tear:
    """The window torn into the skin. win: its middle x and y, its half axes, how it slants (sets/flesh.js, HT.TEAR; the shader has the same rule); skin(x, y): how high the skin lies."""
    def __init__(s, win, skin): s.w, s.skin = win, skin
    edge = staticmethod(lambda a: 1 + .07 * np.sin(a * 5 + 1.3) + .05 * np.sin(a * 11 + .4) + .025 * np.sin(a * 23 + 2.))
    def __call__(s, x, y): qx = x - s.w[0]; qy = y - s.w[1] - s.w[4] * qx; return np.hypot(qx / s.w[2], qy / s.w[3]) - s.edge(np.arctan2(qy / s.w[3], qx / s.w[2]))
    @staticmethod
    def rings(k, n): i = np.arange(n); j = (i + 1) % n; return np.concatenate([np.concatenate([np.stack([q * n + i, q * n + j, (q + 1) * n + i], 1), np.stack([q * n + j, (q + 1) * n + j, (q + 1) * n + i], 1)]) for q in range(k - 1)])
    def sheet(s, n=420, k=14, down=0.):     # (the skin round it, for its shade alone; a little lower than it is: the lip's own foot lay in black under it)
        a = np.linspace(0, 2 * np.pi, n, endpoint=False); V = []
        for q in np.linspace(0, 1, k): e = s.edge(a) + q * .55; x = s.w[0] + s.w[2] * e * np.cos(a); y = s.w[1] + s.w[3] * e * np.sin(a) + s.w[4] * (x - s.w[0]); V.append(np.stack([x, y, s.skin(x, y) - down], 1))
        return Mesh(np.concatenate(V), s.rings(k, n))
    def lip(s, n=380, high=1., tuck=False, even=False):
        """The skin's edge where it tore: thin, a little curled back. Its foot goes down under the skin round the window, and its inner side far down behind what lies in it: no slot stays open on either side."""
        N1, N2, N3 = Noise(3), Noise(14), Noise(25); a = np.linspace(0, 2 * np.pi, n, endpoint=False); c = np.stack([np.cos(a), np.sin(a), 0 * a], 1); up = np.clip(1 + .55 * N1((c * 5.1).astype(F)) + .30 * N2((c * 14.).astype(F)), .4, 1.9); back = np.clip(1 + .7 * N3((c * 7.3).astype(F)) + .3 * N1((c * 21.).astype(F)), .4, 2.2)
        if even: up = 1 + .10 * N1((c * 2.1).astype(F)); back = 1 + .22 * N3((c * 2.6).astype(F))     # (a thin skin, rolled back a little all round: with the lumps it was a crust)
        k = s.edge(a); ex, ey = s.w[2] * k * np.cos(a), s.w[3] * k * np.sin(a); tx, ty = np.roll(ex, -1) - np.roll(ex, 1), np.roll(ey, -1) - np.roll(ey, 1); l = np.hypot(tx, ty); nx, ny = ty / l, -tx / l; V = []
        for o, z, w in ((3.0, -2.6, 0), (2.1, -1.05, 0), (1.4, -.38, 0), (.85, -.08, .0), (.34, .10, .4), (.17, .145, .8), (.05, .155, 1.), (-.02, .135, 1.), (-.045, .09, 1.), (-.03, .035, .9), (.02, -.03, .4), (.08, -.16, 0), (.14, -.55, 0), (.34, -1.30, 0), (.90, -2.6, 0)) if even else ((2.3, -1.20, 0), (1.7, -.40, 0), (1.25, -.02, 0), (.95, .10, .15), (.55, .19, .55), (.25, .26, .95), (.02, .27, 1.), (-.09, .20, .9), (-.10, .11, .6), (.0, .02, .3), (.08, -.14, 0), (.14, -.55, 0), (.34, -1.30, 0), (.90, -2.6, 0)):
            d = o * (.6 + .4 * back) - .30 * w * (back - 1)
            if tuck and -1 < z and o < .2 and z != .27: d = np.minimum(d, -.05 if z in (.20, -.55) else -.10)     # (its inner side stays inside the skin's own edge, or that comes out through it as a dark line)
            if even and o > .3: q = (1 + .05 * np.sin(a * 5 + 1.3)) / k; t9 = min(1, (o - .3) / .6); q = 1 + (q - 1) * t9; ox, oy = np.cos(a) / s.w[2], np.sin(a) / s.w[3]; l9 = np.hypot(ox, oy); wx, wy = nx + (ox / l9 - nx) * t9, ny + (oy / l9 - ny) * t9; x, y = s.w[0] + ex * q + wx * d, s.w[1] + ey * q + wy * d     # (its foot is an even oval: following every notch of the edge it stood out in bulges)
            else: x, y = s.w[0] + ex + nx * d, s.w[1] + ey + ny * d
            y = y + s.w[4] * (x - s.w[0]); V.append(np.stack([x, y, s.skin(x, y) + z * (up * high if z > 0 else 1)], 1))
        I = s.rings(len(V), n); V = np.concatenate(V).astype(F); m = Mesh(V, I); m = m if m.nrm[3 * n:5 * n, 2].mean() > 0 else Mesh(V, I[:, ::-1]); K = np.tile([5., 0, 0, 0], (len(V), 1))
        if even: K[:, 1] = np.repeat([0, 0, 0, 0, .0, .1, .5, 1, 1, 1, .6, 0, 0, 0, 0], n) * 255     # (how near its broken edge)
        return m.set(kind=K, uv=np.zeros((len(V), 2)))

def seen(al, over, eps=.004):
    """What no eye before the wall can see goes: so many looks from where one may look, from so many places of every triangle. The rod one goes on into stays whole."""
    R = rng(5); sc = Scene([al, over]); I = al.idx; f = np.cross(al.pos[I[:, 1]] - al.pos[I[:, 0]], al.pos[I[:, 2]] - al.pos[I[:, 0]]); f = (f / np.maximum(np.linalg.norm(f, axis=1, keepdims=True), 1e-12)).astype(F); ok = np.zeros(len(I), bool); UP = norm(np.array([[a, b, 1.] for a in (-1.1, -.5, 0, .5, 1.1) for b in (-1.1, -.5, 0, .5, 1.1)], F))
    for q in range(8):
        w = R.dirichlet((.8, .8, .8), len(I)).astype(F); O = (al.pos[I] * w[:, :, None]).sum(1) + f * F(eps)
        for d in UP: s = np.where((f @ d > 0) & ~ok)[0]; ok[s[~sc.hit(O[s], np.broadcast_to(d, (len(s), 3)), 40.)]] = True
    v = np.zeros(len(al.pos), bool); v[I[ok]] = True; mine = al.at['kind'][:, 2] == 250.; ok |= v[I].sum(1) >= 3; ok |= mine[I].all(1) & (al.at['kind'][I[:, 0], 0] == 0); ok |= al.at['kind'][I[:, 0], 0] == 5; al.idx = I[ok]; return tidy(al)

def finish(here, name, out, tear, fall, key, meta, keep=.30, reach=1.1, light=None, order=cache_order):
    lip = out[-1]; al = seen(join(out[:-1]), lip); say('seen', al.tris); al = join([al, lip]); c = al.pos[al.idx].mean(1); al.idx = al.idx[(tear(c[:, 0], c[:, 1]) < keep) | (al.at['kind'][al.idx[:, 0], 0] == 5) | (np.hypot(*(c - fall)[:, :2].T) < 6)]; al = tidy(al); say(al.tris, 'triangles', len(al.pos), 'corners')
    bake(al, Scene([join(out), tear.sheet(down=.16)]), key, rays=140, reach=reach, soft=.35, thick=.25, eps=.035); even(al, 'ao', 1); even(al, 'key', 2); light and light(al); meta['tris'] = al.tris; film(data_file(here, name), meshes={'cell': al}, arrays={}, meta=meta, order=order)
