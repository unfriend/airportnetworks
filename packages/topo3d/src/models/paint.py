"""A stained section (H&E) painted from the cells' positions and the cell finder's types: no picture of a real slide is used.

Where the cells sit and what the finder called them is the data's; how a nucleus or a fibre looks is ours. Colours are sRGB.
"""
import numba
import numpy as np
from scipy.spatial import cKDTree
from scipy import ndimage as nd
F = np.float32
KIND = {'Epithelial': 0, 'Cancer cell': 0, 'Apoptotic Body': 6, 'Fibroblasts': 1, 'Muscle Cell': 1, 'Endothelial Cell': 1, 'Lymphocytes': 2, 'Plasmocytes': 2, 'Red blood cell': 3, 'Neutrophils': 4, 'Eosinophils': 4, 'Macrophages': 5}
HEP, FIB, LYM, RBC, NEU, MAC, APO, DUCT = range(8)
REACH = np.array([17.6, 12.5, 9.5, 3.9, 9.0, 11.0, 14.0, 9.0])     # how far the tissue of a cell goes on round its middle (um)


def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def col(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], F)


class Noise:
    """smooth noise on the plane, -1..1, the same for the same seed at any resolution"""
    def __init__(s, seed): r = np.random.default_rng(seed); s.g = r.uniform(-1, 1, (256, 256)).astype(F); s.o = r.uniform(0, 256, 2)
    def __call__(s, x, y, wave):
        X, Y = x / wave + s.o[0], y / wave + s.o[1]; i, j = np.floor(X).astype(np.int32), np.floor(Y).astype(np.int32); u, v = (X - i).astype(F), (Y - j).astype(F)
        u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); g = s.g; i &= 255; j &= 255; I, J = (i + 1) & 255, (j + 1) & 255
        return (g[j, i] * (1 - u) + g[j, I] * u) * (1 - v) + (g[J, i] * (1 - u) + g[J, I] * u) * v
    def f(s, x, y, wave, octaves=3): return sum(s(x + 31.7 * k, y - 17.3 * k, wave / 2 ** k) * .5 ** k for k in range(octaves)) / (2 - 2. ** (1 - octaves))


@numba.njit(parallel=True, cache=True, fastmath=True)
def streaks(g, cs, sn, n):
    """white noise drawn out along a direction field, n steps each way"""
    h, w = g.shape; o = np.empty((h, w), np.float32)
    for j in numba.prange(h):
        for i in range(w):
            t = g[j, i]; k = 1.0
            for s in (-1.0, 1.0):
                x = float(i); y = float(j); a = cs[j, i] * s; b = sn[j, i] * s
                for q in range(n):
                    x += a; y += b; u = int(x + .5); v = int(y + .5)
                    if u < 0 or v < 0 or u >= w or v >= h: break
                    c = cs[v, u]; d = sn[v, u]
                    if c * a + d * b < 0: c = -c; d = -d
                    a = c; b = d; e = 1 - q / n; t += g[v, u] * e; k += e
            o[j, i] = t / k
    return o


def kinds(c):
    """each cell's kind; epithelial cells that stand close together in a row are a bile duct's, not liver cells"""
    k = np.array([KIND[c['types'][t]] for t in c['type']]); p = np.stack([c['x'], c['y']], 1).astype(float); e = np.flatnonzero(k == HEP); d = cKDTree(p[e]).query(p[e], 4)[0]
    k[e[d[:, 3] < 14.5]] = DUCT; return p, k


class Section:
    """the tissue round one set of cells, with what every picture of it shares"""
    def __init__(s, c, seed=3, grain=.25, part=0.):   # (part: how far the liver cells' pink and the scar's pale bands are held apart)
        s.part = part
        s.p, s.k = kinds(c); s.T = cKDTree(s.p); s.seed = seed; n = len(s.p); r = np.random.default_rng(seed)
        s.size = r.uniform(.88, 1.14, n).astype(F); s.phase = r.uniform(0, 6.2832, n).astype(F); s.tone = r.uniform(-1, 1, n).astype(F); s.sides = np.random.default_rng(seed + 77).integers(5, 7, n)
        lo, hi = s.p.min(0) - 40, s.p.max(0) + 40; s.lo = lo; m = np.ceil((hi - lo) / 2).astype(int); g = np.stack(np.meshgrid(lo[0] + 2 * np.arange(m[0]), lo[1] + 2 * np.arange(m[1])), -1)
        live = np.isin(s.k, [HEP, DUCT, FIB, LYM, MAC, NEU, APO]); d = cKDTree(s.p[live]).query(g.reshape(-1, 2))[0].reshape(g.shape[:2])
        s.fibre = nd.gaussian_filter((np.isin(s.k[s.T.query(g.reshape(-1, 2))[1]], [FIB, LYM])).reshape(g.shape[:2]).astype(F), 4)
        s.bands = nd.gaussian_filter((np.isin(s.k[s.T.query(g.reshape(-1, 2))[1]], [FIB, LYM])).reshape(g.shape[:2]).astype(F), 11)   # (how much of the wider surroundings is scar)
        # the big empty places are what vessels leave behind; fibres run round them, and round the ducts, in long lazy waves
        L, m = nd.label(d > 13.5); big = np.isin(L, 1 + np.flatnonzero(np.bincount(L.ravel())[1:] * 4 > 500)); s.void = nd.gaussian_filter(big.astype(F), 1.5)
        # a real vessel (not a wide gap between liver cells) has a thin smooth wall of its own: how far a place is from its opening
        v = nd.distance_transform_edt(big) * 2 > 24; e = 32; v[:e] = v[-e:] = v[:, :e] = v[:, -e:] = False; v = nd.distance_transform_edt(~v) * 2 < 24 if v.any() else v; v = nd.gaussian_filter(v.astype(F), 4) > .5; s.wall = nd.gaussian_filter((nd.distance_transform_edt(~v) - nd.distance_transform_edt(v)) * 2, 1.2).astype(F) if v.any() else np.full(d.shape, 99, F)
        q = nd.distance_transform_edt(~big) * 2; du = cKDTree(s.p[s.k == DUCT]).query(g.reshape(-1, 2))[0].reshape(q.shape) + 6 if (s.k == DUCT).any() else q; h = nd.gaussian_filter(np.minimum(np.minimum(q, du), 90) + 17 * Noise(seed + 50).f(g[..., 0], g[..., 1], 110, 2), 8)
        gy, gx = np.gradient(h); a = np.arctan2(gy, gx) + np.pi / 2; cs, sn = nd.gaussian_filter(np.cos(2 * a), 5), nd.gaussian_filter(np.sin(2 * a), 5); s.dir = np.arctan2(sn, cs) / 2
        s.gr = grain; X, Y = np.meshgrid(np.arange(0, hi[0] - lo[0], grain) / 2, np.arange(0, hi[1] - lo[1], grain) / 2); at = lambda M: nd.map_coordinates(M, [Y, X], order=1, mode='nearest').astype(F); t = .5 * np.arctan2(at(np.sin(2 * s.dir)), at(np.cos(2 * s.dir))) + .22 * Noise(seed + 51).f(X.astype(F) * 2, Y.astype(F) * 2, 26, 2) + .20 * Noise(seed + 52).f(X.astype(F) * 2, Y.astype(F) * 2, 8, 2); cc, ss = np.cos(t).astype(F), np.sin(t).astype(F)
        s.lic = np.zeros((2,) + X.shape, F)
        for q, w in ((0, .32), (1, 1.1)): z = nd.gaussian_filter(np.random.default_rng(seed + q).normal(0, 1, X.shape).astype(F), w / grain); z = streaks(z, cc, ss, int([8, 15][q] / grain)); s.lic[q] = z / z.std()
        s.at = lambda M, x, y, o=1: nd.map_coordinates(M, [(y - lo[1]) / 2, (x - lo[0]) / 2], order=o, mode='nearest').astype(F)
        q = s.p; s.turn = .5 * np.arctan2(s.at(np.sin(2 * s.dir), q[:, 0], q[:, 1]), s.at(np.cos(2 * s.dir), q[:, 0], q[:, 1])) + r.normal(0, .18, n)

    def paint(s, x0, y0, side, px, strip=512):
        out = np.empty((px, px, 3), F); nuc = np.empty((px, px), F); full = np.empty((px, px), F)
        for a in range(0, px, strip):
            b = min(px, a + strip); y, x = np.mgrid[a:b, 0:px].astype(F); out[a:b], nuc[a:b], full[a:b] = s._paint(x0 + (x + .5) * side / px, y0 + (y + .5) * side / px, side / px)
        return out, nuc, full

    slits, taper = 34, False      # (of a hundred pairs of liver cells, how many have come apart a little; do the slits run to a point)
    def _paint(s, x, y, pix):
        N = [Noise(s.seed * 100 + i) for i in range(9)]; sh = x.shape
        wx = x + 1.3 * N[0].f(x, y, 9) + .35 * N[1](x, y, 2.2); wy = y + 1.3 * N[2].f(x, y, 9) + .35 * N[3](x, y, 2.2)
        D, I = s.T.query(np.stack([wx, wy], -1).reshape(-1, 2), 3); D = D.astype(F).reshape(*sh, 3); I = I.reshape(*sh, 3); K = s.k[I]; R = REACH.astype(F)[K]
        i = I[..., 0]; k = K[..., 0]; edge = D[..., 1] - D[..., 0]; q = D / R
        # (where a liver cell stands free it is a rounded polygon, not a disc)
        for j in range(3): h = K[..., j] == HEP; a = np.arctan2(wy - s.p[I[..., j], 1], wx - s.p[I[..., j], 0]).astype(F) + s.phase[I[..., j]]; m = 3.14159 / s.sides[I[..., j]]; e = np.abs(np.mod(a, 2 * m) - m); q[..., j] *= np.where(h, 1 + .80 * (np.cos(e) / np.cos(m) - 1) - .04, 1)
        q[K == RBC] = 9   # (a red cell brings no tissue with it)
        reach = q.min(-1) + .055 * N[4].f(x, y, 8) + .022 * N[4](x, y, 1.8)
        fib = s.at(s.fibre, x, y); solid = sm(.42, .62, fib) * (1 - sm(.25, .6, s.at(s.void, x, y))); reach = reach - .45 * solid; wa = s.at(s.wall, x, y) + .5 * N[4].f(x, y, 14); reach = np.where(wa < 30, np.minimum(reach, np.maximum(1 - wa * .11, .55 + np.maximum(wa - 7, 0) * .09)), reach); full = 1 - sm(.93 - pix * .08, .99 + pix * .08, reach); far = sm(.55, 1, reach)
        # the matrix: wavy fibres that run round the vessels
        li = [nd.map_coordinates(q, [(y - s.lo[1]) / s.gr, (x - s.lo[0]) / s.gr], order=1, mode='nearest').astype(F) for q in s.lic]; st = .25 * li[0] + .07 * li[1]; st2 = .50 * li[1] + .50 * li[0] - .5 * np.maximum(N[6].f(x, y, 13, 2), 0)
        fibre = mix(mix(col('#f3bfd0'), col('#d8809f'), np.clip(.42 + .8 * st, 0, 1)[..., None]), col('#fbe6eb'), (sm(1.0, 2.2, st2) * .46)[..., None])
        # a liver cell: pink, full of grains, a darker line where it meets the next
        g1, g2 = N[1].f(x, y, 1.5, 3), N[8].f(x, y, 7, 2); tone = s.tone[i] * .5 + .6 * g2
        cyt = mix(mix(col('#e79ab6'), col('#d57d9f'), np.clip(.45 + .9 * g1, 0, 1)[..., None]), col('#efb6c4'), np.clip(.35 + .5 * tone, 0, 1)[..., None])
        vac = sm(.40, .74, .75 * N[4].f(x, y, 2.4, 3) + .35 * N[5].f(y * .8 + x * .6, x * .8 - y * .6, 1.7, 2)) * sm(1, 3, D[..., 0] - 3.2); cyt = mix(cyt, col('#f8dfe7'), (.50 * vac)[..., None])
        if s.part: pale = sm(.40, .62, s.at(s.bands, x, y) + .05 * N[7].f(x, y, 40, 2))[..., None]; cyt = cyt * (1 - s.part * mix(np.array([.06, .28, .16], F), np.array([.02, .08, .04], F), pale)); fibre = mix(fibre * np.array([.93, .74, .84], F), mix(fibre, col('#efd3e2'), .55), pale)
        line = np.exp(-(edge / .75) ** 2) * (1 - far); cyt = mix(cyt, col('#bd6a90'), (.55 * line)[..., None])
        hep = np.isin(k, [HEP, APO, DUCT]); w = nd.gaussian_filter((~hep).astype(F), .5 / pix) if pix < .5 else (~hep).astype(F); w = np.maximum(w, sm(.45, .75, fib) * (k != DUCT)); w = np.maximum(w, 1 - sm(4.5, 7.5, wa)); C = mix(cyt, fibre, w[..., None])
        C = np.where((k == DUCT)[..., None], mix(C, col('#dc9fc0'), .55), C); C = mix(C, col('#c39bd0'), (.55 * (k == LYM) * np.exp(-(D[..., 0] / 5.5) ** 2))[..., None])
        C *= 1 - .10 * (1 - far)[..., None] * (N[7].f(x, y, 28, 2) > 0)[..., None] * 0 + 0; C = C * (1 + .05 * N[7].f(x, y, 60, 2))[..., None]
        both = (k == HEP) & (K[..., 1] == HEP); pair = (np.minimum(I[..., 0], I[..., 1]).astype(np.int64) * 7919 + np.maximum(I[..., 0], I[..., 1]) * 104729) % 100; gap = both * (pair < s.slits); sl = 1.05 + .75 * N[7].f(x, y, 11, 2)
        if s.taper: sl = sl * sm(.5, 7., D[..., 2] - D[..., 1]) - .35 * (1 - sm(0., 4., D[..., 2] - D[..., 1]))      # (a slit runs out before the corner where a third cell joins)
        slit = gap * (1 - sm(sl - .25 - pix, sl + .25 + pix, edge)) * (D[..., 0] > 5.5); full = full * (1 - slit); reach = np.maximum(reach, gap * (.99 - np.clip((edge - sl) * .09, 0, 1)))
        # the edge of the tissue, a little darker and folded up, then the empty glass
        rim = np.exp(-((reach - .90) / .055) ** 2); C = mix(C, col('#c97a9f'), (.42 * rim)[..., None]); C = mix(C, col('#a9588a'), (.72 * np.exp(-((wa - .75) / .65) ** 2))[..., None]); C = mix(col('#fbf8f8'), C, full[..., None])
        # the nuclei
        nm = np.zeros(sh, F)
        for j in range(2):
            q = I[..., j]; kk = K[..., j]; dx, dy = x + .35 * N[0](x, y, 3) - s.p[q, 0].astype(F), y + .35 * N[2](x, y, 3) - s.p[q, 1].astype(F); a = s.turn[q].astype(F); ca, sa = np.cos(a), np.sin(a); e, f = dx * ca + dy * sa, -dx * sa + dy * ca; z = s.size[q]
            la = np.array([3.6, 5.6, 2.9, 3.7, 3.0, 3.6, 2.2, 3.5], F)[kk] * z; lb = np.array([3.4, 1.55, 2.8, 3.7, 2.7, 2.2, 2.1, 2.5], F)[kk] * z
            f = f + np.where(kk == FIB, .22 * np.sin(e * .6 + s.phase[q]), 0) + np.where(kk == MAC, .07 * e * e, 0); d = np.hypot(e / la, f / lb); aa = pix / lb * .7; m = 1 - sm(1 - aa - .03, 1 + aa + .03, d)
            if j: m = m * (nm < .02)
            ch = N[3].f(e + 7 * s.phase[q], f, 1.3, 3); rimN = sm(.62, .98, d)
            body = mix(col('#7d63a8'), col('#4a3480'), np.clip(.42 + 1.1 * ch + .45 * rimN, 0, 1)[..., None]); dark = mix(col('#4e3a86'), col('#2f2160'), np.clip(.45 + 1.0 * ch, 0, 1)[..., None])
            body = np.where(np.isin(kk, [LYM, NEU, APO, FIB])[..., None], mix(dark, body, np.where(kk == FIB, .45, 0)[..., None]), body)
            dot = np.exp(-(((e - .8 * np.cos(s.phase[q])) ** 2 + (f - .8 * np.sin(s.phase[q])) ** 2) / .42)); body = mix(body, col('#3a2064'), (dot * np.isin(kk, [HEP, DUCT]) * .85)[..., None])
            red = mix(col('#d8505a'), col('#ee9a96'), (np.exp(-(d / .45) ** 2) * .8)[..., None]); body = np.where((kk == RBC)[..., None], red, body)
            halo = np.exp(-np.maximum(d - 1, 0) * lb / .55) * (kk != RBC) * (kk != FIB) * .30; C = mix(C, col('#f3cad9'), (halo * (1 - m) * full)[..., None])
            C = mix(C, body, (m * np.where(kk == RBC, .96, .97))[..., None]); nm = np.maximum(nm, m)
        return np.clip(C, 0, 1), nm, full


if __name__ == '__main__':
    import json, sys
    from PIL import Image
    D = json.load(open(sys.argv[1])); S = Section(D['tile']); a, b, side = D['tile']['patch']; what, px, out = sys.argv[2], int(sys.argv[3]), sys.argv[4]
    q = (a - 14, b - 14, side + 28) if what == 'patch' else (0, 0, 640.)
    A, n, f = S.paint(*q, px); Image.fromarray((A * 255 + .5).astype(np.uint8)).save(out)
