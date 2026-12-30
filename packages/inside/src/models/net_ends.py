"""Where one nerve cell's branches end, seen from near (lw -3.2 to -3.95): models/net_ends.json (sets/net_unit.js). Run after mu_cut.py: python3 -I packages/inside/src/models/net_ends.py
Each branch ends on the side of one fibre, on one flat plate about .05 mm long (textbook; the plate's lace of fine twigs over a patch of receptors: as confocal pictures of human and mouse end plates show it). Ours: which fibres (five of our own drawn
ones, data/mu_fibre.bin, none beside another; in life those of one nerve cell lie farther apart) and the ways. Worked out from what one sees of the fibres from the place where one stands: a branch runs over the skins of the fibres and never through
one, a plate lies on the skin. Thousandths of a millimetre, in the fibre's own frame (sets/mu_fibre.js): ways: a line of places for each branch, all together up to the fork; ends: [place, the skin's own direction there, how round it is across];
hold: a place on the middle branch under the fork, for its name; lit: by what each of the five fibres is known: its shade (aKind, third number), and between which two places across it lies (middle, half the width); mid: a place on each a little under its plate."""
import gzip, json, os, struct
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); raw = open(os.path.join(HERE, '..', '..', 'data', 'mu_fibre.bin'), 'rb').read(); b = gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw
n = struct.unpack_from('<I', b, 4)[0]; H = json.loads(b[8:8 + n]); base = (8 + n + 3) // 4 * 4; T = {'f32': '<f4', 's16': '<i2', 'u16': '<u2', 'u8': 'u1', 's8': 'i1', 'u32': '<u4'}; arr = lambda q: np.frombuffer(b, T[q[2]], q[1], base + q[0])
def mesh(k):
    m = H['meshes'][k][0]; A = m['arrays']; p = arr(A['position']).reshape(-1, 3); lo, sz = np.array(m['box'][0]), np.array(m['box'][1]); return p, lo + sz * (p / 65535.), arr(A['aKind']).reshape(-1, 4), arr(A['index']).astype(np.int64).reshape(-1, 3)
def pieces(p, K, I):     # (which corners hang together: one number a fibre)
    _, w = np.unique(np.concatenate([p, K[:, 2:3]], 1), axis=0, return_inverse=True); w = w.ravel(); par = np.arange(w.max() + 1)
    def f(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for t in w[I]: a, c, d = f(t[0]), f(t[1]), f(t[2]); par[c] = a; par[f(d)] = a
    return np.array([f(i) for i in range(len(par))])[w]
# the picture there: from 4 degrees up along the fibre and 2 across it (30 by the way, less the 28 the whole figure is turned by), its middle at MID (ways/muscle.js, keys at -3.6); right, up, towards the eye
D = np.pi / 180; V = np.array([np.sin(4 * D) * np.cos(2 * D), -np.sin(2 * D), np.cos(4 * D) * np.cos(2 * D)]); R = np.cross([1, 0, 0], V); R /= np.linalg.norm(R); U = np.cross(V, R); MID = np.array([-44, 114, 0.])
FAR = 2.8 * 10 ** (6 - 3.6)     # (and as an eye sees it: from the seat, 2.8 widths of the view before that middle; the picture lies in the plane of the middle)
X0, Y0, W, HH = -300, -800, 640, 1140; Z = np.full((HH, W), -1e9); O = np.full((HH, W), -1); TONE = {}; SIDE = {}
for g, k in enumerate(('fibres', 'mate', 'hero')):
    p, P, K, I = mesh(k); own = pieces(p, K, I) + g * 1000000; TONE.update(zip(own.tolist(), K[:, 2].tolist())); SIDE.update({int(o): P[own == o][:, 1] for o in np.unique(own)}); I = I[K[I[:, 0], 0] > 6]; q = P - MID; q = np.stack([q @ R, q @ U, q @ V], 1); q[:, 2] = 1 / np.maximum(FAR - q[:, 2], 40); q[:, :2] *= FAR * q[:, 2:]     # (how near, as one over the distance: that runs evenly over a flat triangle in the picture)
    for t in I:
        a = q[t]; x0, x1, y0, y1 = a[:, 0].min(), a[:, 0].max(), a[:, 1].min(), a[:, 1].max(); i0, i1, j0, j1 = max(0, int(np.ceil(x0 - X0))), min(W - 1, int(np.floor(x1 - X0))), max(0, int(np.ceil(y0 - Y0))), min(HH - 1, int(np.floor(y1 - Y0)))
        if i1 < i0 or j1 < j0: continue
        X, Y = np.meshgrid(np.arange(i0, i1 + 1) + X0, np.arange(j0, j1 + 1) + Y0); A, B, C = a; d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1])
        if abs(d) < 1e-9: continue
        l = ((B[1] - C[1]) * (X - C[0]) + (C[0] - B[0]) * (Y - C[1])) / d; m = ((C[1] - A[1]) * (X - C[0]) + (A[0] - C[0]) * (Y - C[1])) / d; o = 1 - l - m; z = FAR - 1 / np.maximum(l * A[2] + m * B[2] + o * C[2], 1e-6); s = Z[j0:j1 + 1, i0:i1 + 1]; w = (l >= -1e-6) & (m >= -1e-6) & (o >= -1e-6) & (z > s); s[w] = z[w]; O[j0:j1 + 1, i0:i1 + 1][w] = own[t[0]]
at = lambda x, y: Z[int(round(y - Y0)), int(round(x - X0))]; back = lambda x, y, z: MID + (R * x + U * y) * ((FAR - z) / FAR) + V * z
top = lambda x, y, r=11: max(at(x + a, y + c) for a in range(-r, r + 1, 3) for c in range(-r, r + 1, 3))
if len(os.sys.argv) > 1:     # (a picture of it, to choose the places on)
    from PIL import Image; pal = np.random.default_rng(3).integers(60, 255, (4000, 3)); u, w = np.unique(O, return_inverse=True); I = pal[w.reshape(O.shape)] * np.clip((Z + 260) / 420, .15, 1)[..., None]; I[O < 0] = 0; I[::50] = I[::50] * .7; I[:, ::50] = I[:, ::50] * .7; Image.fromarray(I[::-1].astype('u1')).save(os.sys.argv[1]); raise SystemExit
# the five: where in the picture (right, up), from the left; the fourth is the fibre one goes into, its plate where the way to the nerve's end leads (sets/mu_gap.js)
ENDS = [(-225, 104), (-132, 30), (20, 128), (113, 108), (233, 70)]; FORK = (-24, -150); BOW = [(.16, .42, .62, .86), (.42, .34, .84, .62), (.05, .34, .5, .68), (.22, .42, .70, .74), (.34, .20, .78, .56)]; ways, ends, lit, mid = [], [], [], []     # (how each leaves the fork: beside the others, not along them)
for k, (x, y) in enumerate(ENDS):
    c = np.array([at(x + e, y) for e in range(-9, 10)]); fit = np.polyfit(np.arange(-9, 10), c, 2); slope = fit[1]; nrm = V - R * slope; nrm /= np.linalg.norm(nrm); round_ = float(np.clip(-1 / (2 * fit[0]) if fit[0] < -1e-4 else 60, 18, 60)); ends.append([[round(float(v), 1) for v in back(x, y, fit[2])], [round(float(v), 3) for v in nrm], round(round_)])
    # (the way: up with the others in their cord, at the fork aside, and in to the plate from below; over the skins, smoothed, a little before them)
    F = FORK; side = 1 if x > F[0] else -1; A = [(F[0] + 1.5 * (k - 2), -780), (F[0] + 3 + 1.5 * (k - 2), -590), (F[0] + 4 + 1.5 * (k - 2), -400), (F[0] - 3 + 1.8 * (k - 2), -270), (F[0] + 2.4 * (k - 2), F[1]), (F[0] + BOW[k][0] * (x - F[0]), F[1] + BOW[k][1] * (y - F[1])), (F[0] + BOW[k][2] * (x - F[0]), F[1] + BOW[k][3] * (y - F[1])), (x - side * 7, y - 26)]; A = np.array(A, float); S = 37; pts = []
    for s in range(S + 1):
        t = s / S * (len(A) - 1); i = min(len(A) - 2, int(t)); t -= i; a, p, q, d = A[max(0, i - 1)], A[i], A[i + 1], A[min(len(A) - 1, i + 2)]; pts.append(.5 * (2 * p + (q - a) * t + (2 * a - 5 * p + 4 * q - d) * t * t + (3 * p - a - 3 * q + d) * t ** 3))
    z = np.array([top(*p) for p in pts]); z = np.array([z[max(0, i - 1):i + 2].max() for i in range(S + 1)])
    for _ in range(3): z = np.convolve(np.pad(z, 1, 'edge'), [.25, .5, .25], 'valid')
    z[-1] = at(*pts[-1]); z[-2] = .5 * (z[-1] + z[-3]); off = np.linspace(4 + 1.4 * k, 3, S + 1); off[:7] -= 70 * (1 - np.arange(7) / 7) ** 1.6     # (it comes up out of the furrow between two fibres)
    ways.append([[round(float(v), 1) for v in back(p[0], p[1], h + o)] for p, h, o in zip(pts, z, off)])
    # (its fibre lights up: known in the picture's own words by the shade it was given, one of 256, and by how far aside it lies: middle and half width)
    me = O[int(y - Y0), int(x - X0)]; same = {o for o, t in TONE.items() if t == TONE[me] and (O == o).sum() > 40}; y9 = float(SIDE[me].min() + SIDE[me].max()) / 2; r9 = float(np.ptp(SIDE[me])) / 2 + 3; far = [float(abs(SIDE[o] - y9).min()) for o in same - {me}]; assert not far or min(far) > r9 + 4, (k, r9, far); lit.append([int(TONE[me]), round(y9), round(r9)]); sk = np.flatnonzero(O[int(y - 60 - Y0)] == me); mid.append([round(float(v), 1) for v in back(sk.mean() + X0, y - 60, at(sk.mean() + X0, y - 60) + 1)])
json.dump({'about': 'written by models/net_ends.py: where five branches of one nerve cell end on our drawn fibres; what is known and what is ours stands there', 'ends': ends, 'ways': ways, 'lit': lit, 'mid': mid, 'hold': min(ways[2], key=lambda p: abs((np.array(p) - MID) @ U + 232))}, open(os.path.join(HERE, 'net_ends.json'), 'w'), separators=(',', ':'))
print('ends', ends, 'lit', lit, 'mid', mid, os.path.getsize(os.path.join(HERE, 'net_ends.json')), 'bytes')
