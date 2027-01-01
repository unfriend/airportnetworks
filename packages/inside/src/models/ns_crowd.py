"""What fills a cell right under its skin, seen from 200 nm off: proteins shoulder to shoulder, one picture that repeats (640 nm, 1024 across) for the finest plates of the nose (data/ns_cut.bin, `crowd`; sets/ns_cut.js, uCrowd).
Sizes and how full it is as textbooks of cell biology have them: most proteins 4 to 7 nm, work groups of several 8 to 14, ribosomes 26, threads of actin 7 thick with a turn every 36, about a quarter of the room taken (Milo and Phillips,
Cell Biology by the Numbers, 2015). Which one lies where, and the lumps of each, are chance: none is a measured shape. The nearest ones in the story are true shapes (sets/mol_flu.js, `crowd`).
Axes: nanometres, x right, y down, z towards who looks; 0 the plane of the cut, all of it below.
  python ns_crowd.py            crowd.npy in $NS_WORK and a picture of it; then ns_cut.py pack"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from ns_cut import np, nb, ndimage, Image, norm, smoothstep, mixc, lin, KEY, say, jit, WORK, film_
WIDE, PX, DEEP = 640., 2048, 84.; A_ = lambda *v: np.array(v, float)

@jit
def settle(R, tries, seed, X):
    """each ball (the largest first) somewhere in the room where no other is; how many found a place"""
    np.random.seed(seed); c = 14.; n = int(WIDE // c); cs = WIDE / n; m = int((DEEP + 30) // c) + 2; head = np.full((n, n, m), -1); nxt = np.full(len(R), -1); got = 0
    for i in range(len(R)):
        for _ in range(tries):
            x, y, z = np.random.random() * WIDE, np.random.random() * WIDE, -R[i] * .9 - np.random.random() * DEEP; a, b, d = int(x // cs) % n, int(y // cs) % n, int((-z + 14.) // c); ok = True; far = int((R[i] + R[0]) // c) + 1
            for u in range(-far, far + 1):
                for v in range(-far, far + 1):
                    for w in range(max(0, d - far), min(m, d + far + 1)):
                        j = head[(a + u) % n, (b + v) % n, w]
                        while j >= 0:
                            dx, dy, dz = abs(X[j, 0] - x), abs(X[j, 1] - y), X[j, 2] - z; dx = min(dx, WIDE - dx); dy = min(dy, WIDE - dy)
                            if dx * dx + dy * dy + dz * dz < (.90 * (R[i] + R[j])) ** 2: ok = False; break
                            j = nxt[j]
                        if not ok: break
                    if not ok: break
                if not ok: break
            if ok: X[i, 0] = x; X[i, 1] = y; X[i, 2] = z; nxt[i] = head[a, b, min(d, m - 1)]; head[a, b, min(d, m - 1)] = i; got += 1; break
        else: X[i, 2] = 1e9
    return got

@jit
def stamp(P, r, who, H, W):
    """the balls seen from before the cut: how high each place is and whose it is"""
    n = H.shape[0]; s = WIDE / n
    for k in range(len(P)):
        if P[k, 2] > 50: continue
        m = int(r[k] / s) + 1; ci, cj = P[k, 1] / s, P[k, 0] / s; i0, j0 = int(np.floor(ci)), int(np.floor(cj))
        for i in range(i0 - m, i0 + m + 1):
            for j in range(j0 - m, j0 + m + 1):
                q = r[k] ** 2 - ((i + .5 - ci) ** 2 + (j + .5 - cj) ** 2) * s * s
                if q > 0:
                    h = P[k, 2] + np.sqrt(q)
                    if h > H[i % n, j % n]: H[i % n, j % n] = h; W[i % n, j % n] = who[k]

def lumps(r, R, kind):
    """one protein as balls: kind 0 one chain folded up, 1 several in a ring or a heap, 2 a ribosome, its two halves"""
    if kind == 0: n = max(5, int((R / 1.65) ** 3 * .75)); d = norm(r.normal(size=(n, 3))); return d * (R - 1.5) * r.random((n, 1)) ** .45 * (1 + r.normal(size=3) * .18), 1.35 + .55 * r.random(n)
    if kind == 1:
        k = int(r.integers(3, 8)); ring = r.random() < .6; q = R * .46; a = np.arange(k) / k * 6.283; C = np.stack([np.cos(a), np.sin(a), 0 * a], 1) * (R - q) if ring else norm(r.normal(size=(k, 3))) * (R - q) * .9; B = [lumps(r, q * 1.12, 0) for _ in range(k)]; T, _ = np.linalg.qr(r.normal(size=(3, 3)))
        return np.concatenate([(c + b[0]) for c, b in zip(C, B)]) @ T.T, np.concatenate([b[1] for b in B])
    T, _ = np.linalg.qr(r.normal(size=(3, 3))); n = 560; d = norm(r.normal(size=(n, 3))) * (.92 + .10 * r.random((n, 1))); big = np.arange(n) < 360; P = np.where(big[:, None], d * A_(.74, .74, .62) * R + A_(0, 0, -.28) * R, d * A_(.72, .42, .30) * R + A_(0, 0, .52) * R); return P @ T.T, np.where(big, 1.9, 1.7) + .5 * r.random(n)

def threads(r, n):
    """actin: two strands of beads round each other, a bead every 2.75 nm, over from one to the other in 36; they bend little"""
    out = []
    for i in range(n):
        L = 110 + 260 * r.random(); s = np.arange(0, L, 2.75); a = r.normal() * .30 + (3.1416 * r.random() if i % 4 == 0 else 0); bend = a + np.cumsum(ndimage.gaussian_filter1d(r.normal(size=len(s)), 6)) * .045; x = np.cumsum(np.cos(bend)) * 2.75 + r.random() * WIDE; y = np.cumsum(np.sin(bend)) * 2.75 + r.random() * WIDE; t = s / 72 * 6.283 + np.arange(len(s)) * 3.1416
        out.append(np.stack([x - np.sin(bend) * np.cos(t) * 1.7, y + np.cos(bend) * np.cos(t) * 1.7, -4 - 46 * r.random() + np.sin(t) * 1.7 + .05 * (s - L / 2) * r.normal()], 1))
    return out

def tile():
    r = np.random.default_rng(12); room = WIDE ** 2 * DEEP; R = np.r_[np.full(95, 13.), 4.2 + 3.4 * r.random(4600) ** 1.3, 2. + 2.3 * r.random(40000) ** 1.8]; K = np.r_[np.full(95, 2), np.ones(4600, int), np.zeros(40000, int)]; X = np.zeros((len(R), 3)); o = np.lexsort((-R,)); R, K = R[o], K[o]
    got = settle(R, 24, 5, X); k = X[:, 2] < 50; say('found a place', got, 'of', len(R), 'the room is full to', round(float((4.19 * R[k] ** 3).sum() / room), 3))
    P, B, W = [], [], []
    for i in np.flatnonzero(k): p, b = lumps(r, R[i], K[i]); P.append(p + X[i]); B.append(b); W.append(np.full(len(b), i))
    T = threads(r, 26); n0 = len(R)
    for i, t in enumerate(T): P.append(t); B.append(np.full(len(t), 2.75)); W.append(np.full(len(t), n0 + i))
    H = np.full((PX, PX), -DEEP - 24.); who = np.full((PX, PX), -1); stamp(np.concatenate(P), np.concatenate(B), np.concatenate(W), H, who); say('balls', sum(map(len, P)), 'proteins one sees', len(np.unique(who)))
    s = WIDE / PX; g = lambda a, nm: ndimage.gaussian_filter(a, nm / s, mode='wrap'); h = g(H, .32); N = norm(np.stack([-(np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * s), (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * s), np.full_like(h, 1.25)], -1))
    # each its own colour, near to one another: the small ones of warm clay, work groups greyer, ribosomes mauve, threads pale
    kind = np.r_[K, np.full(len(T), 3)]; C = np.stack([lin('#c48f7c'), lin('#b58a88'), lin('#a47c84'), lin('#dcbd9c')])[kind]; C = C * (1 + .15 * r.normal(size=(len(C), 1))) * (1 + .05 * r.normal(size=(len(C), 3))); C = np.r_[C, [lin('#5a2c28')]]; alb = C[who]
    ao = 1.
    for nm, f in ((1.6, .16), (5., .075), (14., .028)): ao = ao * np.clip(1 - .7 * f * np.maximum(g(H, nm) - h, 0), .45, 1)
    deep = smoothstep(2, 60, -h); key = np.clip((N @ norm(A_(*KEY)) + .30) / 1.30, 0, 1)[..., None]; up = .5 + .5 * N[..., 1]; c = alb * (key * A_(1.06, .96, .86) + .34 * mixc(A_(.62, .36, .34), A_(.95, .90, .92), up)) * ao[..., None]
    milk = A_(.345, .165, .135); c = mixc(c, milk * (.90 + .10 * smoothstep(20, 90, -h)[..., None]) + .10 * c, .90 * deep); c = milk * 1.12 + .78 * (c - milk * 1.12)   # (what lies deeper goes over into the milky sap, not into the dark: a cell is full, not hollow)
    c = (c[::2, ::2] + c[1::2, ::2] + c[::2, 1::2] + c[1::2, 1::2]) / 4; c = np.maximum(c, 0); say('light', c.mean((0, 1)).round(3), 'of', np.quantile(c.mean(-1), [.05, .5, .95]).round(3)); return c

if __name__ == '__main__':
    c = tile(); np.save(f'{WORK}/crowd.npy', c.astype(np.float32)); Image.fromarray((np.clip(np.sqrt(np.clip(c / 1.55, 0, 1)), 0, 1) * 255).astype(np.uint8)).save(f'{WORK}/crowd.png')
