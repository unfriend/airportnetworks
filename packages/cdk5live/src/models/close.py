"""The close scenes that stand still while things happen in them: the rails (a microtubule's ring of thirteen tubulin pairs, 6DPU) and the
nucleus (nucleosomes, 1KX5, on one long thread of DNA drawn base pair by base pair), each lit as a whole.
usage: python close.py [--only rail|gene]   -> data/track.bin, data/gene.bin
"""
import pickle, sys
from scipy.interpolate import CubicSpline
from skimage import measure as ms_
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
import mols
OUT = mols.OUT; KEY = norm(np.array([-.52, .74, .43])); arg = mols.arg
def low(k, tris, agg=7): m = mols.make({'tubulin': 'tubulin', 'nucleosome': 'nucleosome'}[k])[k]; q = simplify(Mesh(m.pos, m.idx, m.nrm), tris, agg, plain=tris < 400); i = cKDTree(m.pos).query(q.pos)[1]; q.nrm = m.nrm[i]; q.at = {a: v[i] for a, v in m.at.items()}; q.info = m.info; return q
def rz(a): return np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
HI = '--hi' in sys.argv; TAG = '_hi' if HI else ''; mols.FINE = HI   # (--hi: a computer's rails)
ZX = np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]], float)   # the rail's length along x

def two(m):   # the pair's two halves, alpha and beta, in two tones
    k = smoothstep(-.35, .35, m.pos[:, 2] + .25 * np.sin(m.pos[:, 1] * 2)); g = m.at['col'].mean(1, keepdims=True) / m.at['col'].mean(); m.at['col'] = np.clip((lin('#4f8f8c')[None] * (1 - k[:, None]) + lin('#86b6a4')[None] * k[:, None]) * g, 0, 1).astype(F); return m

def rail():
    out = {}
    for name, tris in (('ring', 1050 if HI else 130), ('far', 240 if HI else 44)):
        t = two(low('tubulin', tris)); t.pos = (t.pos - [(t.pos[:, 0].min() + t.pos[:, 0].max()) / 2, 0, 0]).astype(F); R = 11.2;   # (the pair's own middle at 0: 13 of them side by side make a tube 25 nm wide)
        one_ = [t.moved(rz(i * 2 * np.pi / 13), rz(i * 2 * np.pi / 13) @ np.array([R, 0, 0]) + [0, 0, (i * 12 / 13) % 8.0]) for i in range(13)]; m = join(one_)
        s = Scene([Mesh(m.pos + np.array([0, 0, 8.0 * k], F), m.idx, m.nrm) for k in (-2, -1, 0, 1, 2)]); bake(m, s, (rz(0) @ np.array([0, 0, 1.])), rays=90, reach=9, thick=1.4, soft=.2); m.set(key=F(1), gloss=F(.42), room=F(0), mem=F(1)); even(m, 'ao'); q = Mesh(m.pos @ ZX.T, m.idx, m.nrm @ ZX.T); q.at = m.at; out[name] = q
    d = two(low('tubulin', 1050 if HI else 130)); d.pos = (d.pos - [(d.pos[:, 0].min() + d.pos[:, 0].max()) / 2, 0, 0]).astype(F); q = Mesh(d.pos @ ZX.T, d.idx, d.nrm @ ZX.T); q.at = d.at; out['pair'] = q
    # the paired helical filament: the outline of one rung (5O3L), swept and twisted: half a turn in 71 nm; its light from a long piece
    mols.make('phf'); L = np.load(mols.CACHE + 'phf-layer.npy'); L = L - L.mean(0); h = .12; lo = L.min(0) - 1.2; n = np.ceil((L.max(0) + 1.2 - lo) / h).astype(int); from scipy import ndimage
    G = np.zeros(n); i = ((L - lo) / h).astype(int); np.add.at(G, (i[:, 0], i[:, 1]), 1); G = ndimage.gaussian_filter(G, .36 / h); C = max(ms_.find_contours(G, np.quantile(G[G > G.max() * .02], .25)), key=len) * h + lo; S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); K = 72 if HI else 44; C = np.stack([np.interp(np.linspace(0, S[-1], K, endpoint=False), S, C[:, a]) for a in (0, 1)], 1)
    if np.sum(C[:, 0] * np.roll(C[:, 1], -1) - np.roll(C[:, 0], -1) * C[:, 1]) < 0: C = C[::-1]
    say('outline', K, np.ptp(C, 0)); LEN, rows = 150., 200 if HI else 96; z = np.linspace(0, LEN, rows); tw = -np.radians(1.2) / .472; P = np.concatenate([np.concatenate([C @ rz(a * tw)[:2, :2].T, np.full((K, 1), a)], 1) for a in z]); j = np.arange(rows - 1)[:, None] * K; k = np.arange(K)[None]; k2 = (k + 1) % K; I = np.stack([j + k, j + k2, j + K + k, j + k2, j + K + k2, j + K + k], -1).reshape(-1, 3); m = Mesh(P, I); 
    if ((m.nrm[:, :2] * (P[:, :2])).sum(1)).mean() < 0: m = Mesh(P, I[:, ::-1])
    half = (np.arange(len(P)) % K); side = (C[half] @ np.array([C[0][0], C[0][1]])) ; e = np.linalg.svd(L - L.mean(0), full_matrices=False)[2]; up = (C @ e[0])[half]; col = np.where(up[:, None] > 0, lin('#c9772f')[None], lin('#b55f2a')[None]); bake(m, Scene([m]), np.array([0, 0, 1.]), rays=90, reach=6, thick=1.0, soft=.2); m.set(key=F(1), sky=F(.9), gloss=F(.45), room=F(0), mem=F(1), col=col); q = Mesh(m.pos @ ZX.T, m.idx, m.nrm @ ZX.T); q.at = m.at; out['phf'] = q
    pack(OUT + f'track{TAG}.bin', out, extra={'phf': {'len': LEN}})

def thread(P, r0=.0, every=1):
    """DNA along the points P (nm): two strands of sugar and phosphate round a stair of base pairs, 10.5 to a turn, 0.332 nm a step."""
    P = np.asarray(P, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); cs = CubicSpline(s, P); n = int(s[-1] / .332); x = np.arange(n) * .332; C = cs(x); T, N, B = frames(C); a = r0 + np.arange(n) * 2 * np.pi / 10.5; dr = lambda f: np.cos(a + f)[:, None] * N + np.sin(a + f)[:, None] * B; out = []; cols = [lin('#e4b763'), lin('#cf9a4c')]
    for f, c in ((0, cols[0]), (2.35, cols[1])): st = C + dr(f) * .92; m = tube(st, .24 * (1 + .16 * np.sin(np.arange(n) * np.pi)), 5); m.set(col=c); out.append(m)
    q = []; pal = [lin(h) for h in ('#c9705e', '#6f93c4', '#79b08a', '#c9a45e')]; rg = rng(3)
    for i in range(0, n):
        p, w = C[i] + dr(0)[i] * .80, C[i] + dr(2.35)[i] * .80; m_ = (p + w) / 2; u = norm((w - p)[None])[0]; t = T[i]; v = np.cross(t, u); L = np.linalg.norm(w - p) / 2; k = rg.integers(4)
        for sg in (-1, 1): b = np.array([[x_, y_, z_] for x_ in (0, L) for y_ in (-.17, .17) for z_ in (-.07, .07)]) * [sg, 1, 1]; V = m_ + b[:, :1] * u + b[:, 1:2] * v + b[:, 2:] * t; I = np.array([[0, 2, 1], [1, 2, 3], [4, 5, 6], [5, 7, 6], [0, 1, 4], [1, 5, 4], [2, 6, 3], [3, 6, 7]]); bx = Mesh(V, I if sg > 0 else I[:, ::-1], norm(V - (m_ + u * sg * L / 2))); bx.set(col=pal[(k + (0 if sg > 0 else 1) + 2 * 0) % 4]); q.append(bx)
    return join(out + q), C, T, N, B, a

def gene():
    """A stretch of open DNA in front (NPAS4's place is at 0), and the beads on the string either side of it, going back."""
    nu = low('nucleosome', 1500); ends = [np.array(e) for e in nu.info['ends']]; r = rng(12); parts = []; nz = Noise(8)
    # the beads: either side of the open stretch, each entered and left at its own two ends
    def chain(sign):
        beads = []; p = np.array([sign * 22., 2., -2.]); d = norm(np.array([sign * .7, .2, -.7]))
        for i in range(8): beads.append(p.copy()); d = norm(d + r.normal(size=3) * [.5, .55, .35] + np.array([-sign * .10 * i, .02, -.10])); p = p + d * 14.5
        return beads
    knots = {}; path_mid = [np.array([x, .55 * np.sin(x * .12), .4 * np.cos(x * .15)]) for x in np.linspace(-15, 15, 7)]
    seq = []
    for sg in (1, -1):
        prev = path_mid[-1] if sg > 0 else path_mid[0]; pts = [path_mid[-3 if sg > 0 else 2], path_mid[-2 if sg > 0 else 1], prev]; bs = chain(sg)
        for i, b in enumerate(bs):
            best = None
            for _ in range(500):   # turned so that its thread comes in from the last one and leaves towards the next
                q = r.normal(size=4); q /= np.linalg.norm(q); w, x, y, z = q; Q = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]); a, c = b + Q @ ends[0], b + Q @ ends[1]; nx = bs[i + 1] if i + 1 < len(bs) else b + (b - prev); co = np.linalg.norm(a - pts[-1]) + np.linalg.norm(c - nx); ta = norm((a - pts[-1])[None])[0] @ norm((b - pts[-1])[None])[0]; co += 6 * abs(ta - .75)
                if best is None or co < best[0]: best = (co, Q, a, c)
            _, Q, a, c = best; m = nu.moved(Q, b); m.nrm = norm(m.nrm); parts.append(m); 
            tang = lambda e, o: norm((e - b)[None])[0]; pts_ = pts[-3:] + [a - (a - pts[-1]) * .12, a]; th, *_ = thread(np.array([pts[-1], pts[-1] + (pts[-1] - pts[-2]) * .25 + r.normal(size=3) * .3, (pts[-1] + a) / 2 + r.normal(size=3) * .9, a + (a - b) * .12, a]), r0=r.random() * 6); parts.append(th); pts = [b, c, c + (c - b) * .12][-3:]; pts = [c - (c - b) * .05, c, c + (c - b) * .1]; pts = [pts[0], pts[1]]; prev = b
            pts = [c - norm((c - b)[None])[0] * .5, c]
    th, C, T, N, B, a = thread(np.array(path_mid)); parts.append(th); m = join(parts); say('chromatin', m.tris); bake(m, Scene([m]), KEY, rays=90, reach=8, thick=.8, soft=.2); even(m, 'ao'); even(m, 'key')
    m.at['col'] = np.clip(m.at['col'] * (1 + .08 * nz.fbm(m.pos, .25, 2))[:, None], 0, 1); m.set(gloss=F(.4), room=F(0), mem=F(1)); i = int(np.argmin(np.abs(C[:, 0]))); pack(OUT + 'gene.bin', {'chrom': m}, extra={'mid': [round(float(v), 3) for v in C[i]], 'groove': round(float(a[i]), 3)}, frame=float(np.abs(m.pos).max()))
if __name__ == '__main__':
    o = arg('--only', '')
    if o != 'gene': rail()
    if o != 'rail': gene()
