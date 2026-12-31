"""Where one heart cell ends and the next begins, laid bare: data/ht_seam.bin (sets/ht_seam.js; where every number comes from: notes/net.md, "The seam").
usage: node tools/forms/python.mjs packages/inside/src/models/ht_seam.py        (a few seconds)
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame: thousandths of a millimetre, x along the cells, y across them, z out of the wall; 0 in the corner where the seam, coming down across the rods, turns and
runs along them. A knife has gone through both cells: our left one is cut at z = 0, the one on the right DEEP lower, so that of the left one's skin one sees the face. Here: the rods of muscle and the power plants, cut flat (their pictures:
sets/flesh_cell.js, as in one heart cell), and the torn edge of the skin over them. The seam itself, its skins and what is in them: sets/ht_seam.js, from the same line (SEAM)."""
import os, sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from cell_parts import *
SAR = 2.2; DEEP = .26; WIN = (.55, .25, 6.3, 3.95, 0.); R = rng(12); RND = 8.2; TOP = 1.02; KEY = SOFTBOX
# the seam from above to below: up to this y (from above) it stands at this x; between two of them it runs along the cells
SEAM = [(3.42, -SAR), (0., 0.), (-2.34, SAR), (-9., 0.)]
wall = lambda y: next(x for lo, x in SEAM if y > lo)
skin = lambda x, y: TOP - (RND - np.sqrt(np.maximum(RND ** 2 - (np.asarray(y) - .25) ** 2, 1.)))
tear = Tear(WIN, skin); ZL = lambda k: SAR * k; place = lambda x, y, z: np.stack([x, np.broadcast_to(y, np.shape(x)) + 0., z], -1)
# the rows across the cells: (middle, how broad, 0 a rod or 1 power plants); no row lies across a place where the seam runs along the cells
ROWS = [(4.86, .60, 1), (4.00, 1.06, 0), (3.02, .74, 0), (2.10, 1.04, 0), (1.32, .52, 1), (.53, 1.02, 0), (-.56, 1.06, 0), (-1.37, .52, 1), (-1.98, .68, 0), (-2.90, 1.06, 0), (-3.70, .50, 1), (-4.46, 1.0, 0)]
P = np.array([(y, -.20 - (.05 if k else 0) + .05 * R.normal()) for y, w, k in ROWS]); SZ = np.array([w / 2 for _, w, _ in ROWS]); KIND = np.array([k for *_, k in ROWS]); RAD = np.array([.62 * w if k == 0 else .5 for _, w, k in ROWS]); n = len(P)
# (a second storey under them, half a row on: seen only down the furrows)
P2 = np.array([((ROWS[i][0] + ROWS[i + 1][0]) / 2, -1.12) for i in range(n - 1)]); P = np.concatenate([P, P2]); SZ = np.r_[SZ, np.full(n - 1, .5)]; RAD = np.r_[RAD, np.full(n - 1, .60)]; KIND = np.r_[KIND, np.zeros(n - 1, int)]
S = Rods(P, SZ, RAD, place, ZL, SAR, 0., gap=.022, p=9); out = []; OFF = np.clip(R.normal(0, .03, len(P)), -.06, .06)
def flat(m, top):     # (the knife: what stood over it lies in its plane, and looks up)
    over = m.pos[:, 2] > top; nrm = m.nrm.copy(); nrm[over] = [0, 0, 1]; m.pos[over, 2] = top; return Mesh(m.pos, m.idx, nrm).set(**{k: m.at[k] for k in ('kind', 'uv')})
def plant(y, z, w, a, b, chance, top):     # (one power plant, cut open: ht_cell.py, plant, in short: a long soft oval with a flat face; uv y: how far out, 1 at the rim; kind's last: where across)
    half, c = (b - a) / 2, (a + b) / 2; n = 26; t = np.arange(n) * 2 * np.pi / n; pw = 3.2; e = lambda q, p: np.sign(q) * np.abs(q) ** (2 / p); x, q = e(np.cos(t), pw) * half, e(np.sin(t), 2.4) * w / 2 * (1 + .05 * np.sin(3 * t + chance)); bend = R.normal(0, .02); q = q + bend * x ** 2; V, N, F9, X9, K = [[[0, 0, top]]], [[[0, 0, 1.]]], [[0.]], [[127.5]], [[255.]]
    for f, h, nz in ((.6, 0, 1), (.985, 0, 1), (1., -.014, .7), (1.02, -.30, .0)):
        V.append(np.stack([x * f, q * f, np.full(n, top + h)], 1)); s = np.sqrt(max(0, 1 - nz ** 2)); u = norm(np.stack([x / half ** 2, q / (w / 2) ** 2, 0 * x], 1)); N.append(u * s + np.array([0, 0, nz])); F9.append(np.full(n, min(f, 1.))); X9.append(127.5 + 127.5 * np.clip(q * f / (w / 2), -1, 1)); K.append(np.full(n, 255. if h == 0 else 0.))
    V, N, F9, X9, K = (np.concatenate(v).astype(float) for v in (V, N, F9, X9, K)); j = np.arange(n); k = (j + 1) % n; I = [np.stack([0 * j, 1 + j, 1 + k], 1)] + [g for r in range(3) for g in (np.stack([1 + n * r + j, 1 + n + n * r + j, 1 + n * r + k], 1), np.stack([1 + n * r + k, 1 + n + n * r + j, 1 + n + n * r + k], 1))]
    V += [c, y, 0]; N = norm(N); return Mesh(V, faced(V, np.concatenate(I), N), N).set(kind=np.stack([np.ones(len(V)), K, np.full(len(V), float(chance)), X9], 1), uv=np.stack([(V[:, 0] + 64) / 128, F9], 1))
for i in range(len(P)):
    y = P[i][0]; w = wall(y); up = i < n; far = 1 - (max(0, abs(y - WIN[1]) - SZ[i] * .6) / (WIN[3] + .1)) ** 2     # (no longer than the window is wide there: what stood out past it came through the skin)
    if far <= .02: continue
    far = (WIN[2] + .25) * far ** .5
    for a, b, top, e in ((WIN[0] - far, w - .13, 0., (0, 1)), (w + .13, WIN[0] + far, -DEEP, (1, 0))):
        if b - a < .3: continue
        if KIND[i] == 0: m = S.rod(i, a, b, float(round(R.uniform(20, 235))), OFF[i], e, whole=False, fine=lambda x: 0, step=19. if up else 40.); out.append(flat(m, top) if up else m)
        else:
            x = a + R.uniform(0, .5)
            while x < b - .7:
                l = R.uniform(1.2, 2.0); q = min(x + l, b - .10)
                if q - x > .55: out.append(plant(y, -.2, ROWS[i][1] * R.uniform(.96, 1.06), x, q, float(round(R.uniform(20, 235))), top - .012))
                x = q + R.uniform(.05, .16)
for m in out: m.pos[:, 2] = np.minimum(m.pos[:, 2], skin(0, m.pos[:, 1]) - .30)     # (where the skin comes down at the window's long sides they lie lower: else a corner stood through it)
say(len(out), 'rods and power plants', sum(m.tris for m in out), 'triangles')
out.insert(0, tear.lip(n=200, high=.8, tuck=True))     # (first: what lies behind it is not worked out)
finish(__file__, 'ht_seam', out, tear, np.zeros(3), KEY, {'sar': SAR, 'deep': DEEP, 'win': WIN, 'seam': SEAM, 'skin': [TOP, RND, .25], 'fall': [0, 0, 0], 'mline': 0}, reach=1.0)
