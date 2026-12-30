"""The packed tissue round the measured cell (the way down the brain: src/notes/br_block.md): two pictures that meet themselves at all four sides, which the wall wears once the picture of the whole rim is too coarse.
  tangle   256 micrometres wide: bodies of nerve cells of every size and tilt, small round ones, star glia and small vessels among a mat of branches, the deeper the softer (from lw -3.55 on)
  felt      52 micrometres wide: the mat itself, thin axons with their swellings, dendrites with thorns, sheathed cables, as long ropes that lie over and under one another (from lw -4.2 on)
Ours, grown from published numbers (notes/br_block.md, the table); after the dense reconstructions of cortex (H01: Shapson-Coe et al., Science 2024; Harris et al., Sci Data 2015, CC BY 4.0) for the look: ropes of very
unequal thickness, pressed together, each to be followed for a long way.   python br_felt.py [look]   -> $BR_WORK/tangle.png, felt2.png;   python br_felt.py pack: into data/br_rim.bin (tangle) and br_wall*.bin (felt, in the place of the old one, and the plate E out of them)"""
from br_rind import *
WT, WF = 256., 52.
@nb.njit(cache=True, parallel=True, fastmath=True)
def splat2(A, B, RA, RB, C, K, W, H, s, Z, N, Q, I, bands):
    """round cones A to B into a depth picture seen from +z, round in x and in y; nothing is cut. I: which cone's kind won"""
    m = len(A); rows = H // bands
    for b in nb.prange(bands):
        y0, y1 = b * rows, (b + 1) * rows if b < bands - 1 else H
        for i in range(m):
            r = max(RA[i], RB[i]) * s + .75; ax, ay, bx, by = A[i, 0] * s, A[i, 1] * s, B[i, 0] * s, B[i, 1] * s; lo = min(ay, by) - r; hi = max(ay, by) + r; dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy + 1e-9; az, bz = A[i, 2] * s, B[i, 2] * s
            i0 = int(np.floor(min(ax, bx) - r)); i1 = int(np.ceil(max(ax, bx) + r)) + 1; g0 = int(np.floor((lo - y1) / H)) - 1; g1 = int(np.ceil((hi - y0) / H)) + 1
            for g in range(g0, g1 + 1):
                j0 = max(y0, int(np.floor(lo)) - g * H); j1 = min(y1, int(np.ceil(hi)) + 1 - g * H)
                for j in range(j0, j1):
                    for k in range(i0, i1):
                        px, py = k + .5 - ax, j + g * H + .5 - ay; t = (px * dx + py * dy) / l2; t = 0. if t < 0 else 1. if t > 1 else t; q = (RA[i] + (RB[i] - RA[i]) * t) * s; ex, ey = px - t * dx, py - t * dy; d2 = ex * ex + ey * ey; q = max(q, .6)
                        if d2 >= q * q: continue
                        z = az + (bz - az) * t + (q * q - d2) ** .5; w = k % W
                        if z > Z[j, w]:
                            Z[j, w] = z; N[j, w, 0] = ex / q; N[j, w, 1] = ey / q; I[j, w] = K[i]
                            for c in range(3): Q[j, w, c] = C[i, c]
def B2(a, s): return ndimage.gaussian_filter(a, s, mode='wrap') if a.ndim == 2 else np.stack([B2(a[..., i], s) for i in range(a.shape[-1])], -1)
def drawn2(S, Wum, px):
    a = S.all(); s = px / Wum; Z = np.full((px, px), -1e4, F4); N = np.zeros((px, px, 2), F4); Q = np.zeros((px, px, 3), F4); K = np.zeros((px, px), np.int32); splat2(*[v.astype(np.float64) if v.dtype != np.int32 else v for v in a[:6]], px, px, s, Z, N, Q, K, 32); return Z / s, N, Q, K
def lit2(Z, N, Q, s, ground, floor, glow, sig, soft):
    """light from the depth picture: one lamp high on the left, shade where things press together, a thin rim of light on what is round, the deep softer and in the ground's tone. s: pixels a micrometre; sig: the sizes shade is asked for at, micrometres"""
    Z = np.maximum(Z, floor); occ = 0
    for q, k in zip(sig, (.34, .32, .24, .16)): occ = occ + k * np.clip((B2(Z, q * s) - Z) / q, -.4, 1.5)
    ao = np.exp(-1.25 * np.clip(occ, -.15, None)); lx, ly, lz = norm(np.array([-.52, -.58, .62])); L = np.hypot(lx, ly); sh = np.zeros_like(Z)
    for t in np.geomspace(sig[0] * .6, sig[-1] * 1.6, 16): q = np.roll(Z, (-int(round(ly / L * t * s)), -int(round(lx / L * t * s))), (0, 1)); sh = np.maximum(sh, np.clip((q - Z - t * lz / L) / (sig[0] * .4 + .22 * t), 0, 1))
    nz = np.sqrt(np.clip(1 - (N ** 2).sum(-1), 0, 1)); dif = np.clip((N[..., 0] * lx + N[..., 1] * ly + nz * lz + .35) / 1.35, 0, 1); rim = (1 - nz) ** 2.2
    e = (.34 * ao + .86 * dif * (1 - .72 * sh) * (.4 + .6 * ao))[..., None] * np.array([1.04, 1., .95]); c = Q * e + Q ** .7 * np.array([1., .66, .56]) * (.05 * ao + .07 * rim * (1 - .6 * sh))[..., None]
    f = np.exp(np.clip(Z, floor, 0) / glow)[..., None]; c = c * f + ground * (1 - f) * (.55 + .45 * ao)[..., None]; w = (1 - f) ** 1.4; return c * (1 - w) + B2(c, soft * s) * w
def rope(S, P, W, c, k, bead=None):
    """a walk as cones; bead: (how thick a swelling, how far from one to the next), drawn into its thickness"""
    X, off, R, T, key = W; R = R.copy()
    if bead is not None:
        n = np.diff(off); m = np.repeat(np.arange(len(n)), n); st = np.linalg.norm(np.diff(X, axis=0, prepend=X[:1]), axis=1); st[off[:-1]] = 0; l = np.cumsum(st); l = l - l[off[:-1]][m]; ph = l / (bead[1] * (.7 + .6 * u_(key, 51)[m])) + u_(key, 52)[m]; w = np.exp(-(((ph % 1) - .5) / .13) ** 2); R = R + w * bead[0] * (.55 + .8 * u_(mix_(key[m], np.floor(ph).astype(np.int64)), 53))
    S.lines((X, off, R), c, k)
def thorns_on(S, W, per, c, key, r=(.17, .30), l=(.5, 1.4), m=1):
    """thorns: a thin neck and a round head, to all sides"""
    j, p, w, rt, kk = points_on(W, per, .01, .99, key); v = way_(kk, 61); v = norm(v - (v * w).sum(1, keepdims=True) * w); h = rt + l[0] + (l[1] - l[0]) * u_(kk, 62); a = p + v * h[:, None] + w * (u_(kk, 64) - .5)[:, None] * .5; q = r[0] + (r[1] - r[0]) * u_(kk, 63) ** 2; cc = c[j] if np.ndim(c) == 2 else c; S.add(p + v * rt[:, None] * .6, a, q * .36, q * .30, cc, m); S.add(a, a + v * q[:, None] * .3, q, q * .92, cc * 1.06, m)
MEAN = lin('#a98b86')   # (near one another in tone: tissue, not a map of many colours)
def soft_(c, t=.42): return c * (1 - t) + MEAN * (c.mean(-1, keepdims=True) / MEAN.mean()) * t
PAL = ['#b79a92', '#a58a8a', '#9c8494', '#bda78f', '#a97f78', '#8e8f9a', '#c0a49c', '#93766f']; PW = [4, 3.4, 2.6, 1.6, 2.4, 1.6, 2., 1.8]
def felt2(px=1024, ss=2, seed=4):
    r = rng(seed); S = Cones(); W = WF; tone_ = lambda n, sp=.20: soft_(hue(PAL, r, n, PW)) * np.exp(r.normal(0, sp, (n, 1)))
    def lines(n, L, r0, r1, z, wander, step, k, c, flat=.35, bead=None):
        q = np.stack([r.uniform(0, W, n), r.uniform(0, W, n), r.uniform(*z, n)], 1); a = r.uniform(0, 2 * np.pi, n); D = np.stack([np.cos(a), np.sin(a), r.normal(0, flat, n)], 1); w = walks(q, D, r.uniform(*L, n), r0(n), r1(n), None, 0, wander, step, mix_(np.arange(n), seed * 100 + k)); X = w[0]; n_ = np.diff(w[1]); m = np.repeat(np.arange(n), n_); mid = (z[0] + z[1]) / 2; X[:, 2] = mid + (z[1] - z[0]) / 2 * np.sin((X[:, 2] - mid) / ((z[1] - z[0]) / 2) * 1.2); rope(S, None, w, c, k, bead); return w
    lines(900, (40, 100), lambda n: r.uniform(.12, .24, n), lambda n: r.uniform(.11, .2, n), (-6.5, -3.0), .07, .6, 1, tone_(900) * .85, .07, (.20, 5.5))
    c = tone_(26, .14); D = lines(26, (100, 160), lambda n: r.uniform(.36, .80, n), lambda n: r.uniform(.34, .6, n), (-5.2, -1.6), .028, .9, 2, c, .03); thorns_on(S, D, 30, c, 7, (.17, .32), (.5, 1.4), 2)
    c = lin('#cdbda6') * np.exp(r.normal(0, .08, (4, 1))); lines(4, (90, 140), lambda n: r.uniform(.45, .7, n), lambda n: r.uniform(.45, .7, n), (-4.2, -1.8), .012, 1.2, 3, c, .03)
    lines(420, (50, 120), lambda n: r.uniform(.11, .21, n), lambda n: r.uniform(.10, .18, n), (-4.2, -1.0), .065, .5, 4, tone_(420), .05, (.22, 5.6))
    lines(80, (60, 120), lambda n: r.uniform(.22, .40, n), lambda n: r.uniform(.2, .34, n), (-3.6, -.8), .045, .6, 5, tone_(80, .16), .05, (.20, 7.))
    # on top the ropes that can be followed for a long way: few, nearly level, over and under one another
    lines(150, (45, 120), lambda n: r.uniform(.11, .21, n), lambda n: r.uniform(.10, .19, n), (-1.6, .5), .055, .5, 14, tone_(150), .035, (.21, 5.5)); lines(16, (60, 120), lambda n: r.uniform(.24, .42, n), lambda n: r.uniform(.2, .36, n), (-1.6, .2), .035, .6, 15, tone_(16, .14), .035, (.16, 8.)); c = tone_(5, .12); D = lines(5, (100, 150), lambda n: r.uniform(.42, .74, n), lambda n: r.uniform(.38, .6, n), (-2.4, -.3), .02, .9, 16, c, .03); thorns_on(S, D, 40, c, 17, (.17, .32), (.5, 1.4), 2)
    Z, N, Q, K = drawn2(S, W, px * ss); s = px * ss / W; c = lit2(Z, N, Q, s, lin('#54404a') * .9, -6.5, 3.0, (.18, .45, 1.1, 2.6), .22); return c.reshape(px, ss, px, ss, 3).mean((1, 3))
def tangle(px=1024, ss=2, seed=9):
    r = rng(seed); S = Cones(); W = WT; s = px * ss / W; Y0 = np.array([0, -1., 0])   # (y runs down, as in the picture of the rim: up to the skin is -y)
    tone_ = lambda n, sp=.18: soft_(hue(PAL, r, n, PW), .5) * np.exp(r.normal(0, sp, (n, 1)))
    # the mat of thin branches behind and between
    for n, z, R, dim in ((9500, (-92, -40), (.30, .62), .62), (420, (-44, -6), (.24, .50), .80)):
        q = np.stack([r.uniform(0, W, n), r.uniform(0, W, n), r.uniform(*z, n)], 1); D = norm(r.normal(size=(n, 3)) * [1, 1.35, .45]); w = walks(q, D, r.uniform(30, 130, n), r.uniform(*R, n), r.uniform(*R, n) * .8, None, 0, .09, 3.2, mix_(np.arange(n), seed, int(-z[0]))); w[0][:, 2] = np.clip(w[0][:, 2], z[0], z[1] + 2); rope(S, None, w, tone_(n) * dim, 1, (.34, 9.))
    # the bodies: placed apart, large ones first; each its own size, tilt and build
    want = [(0, 30, 6.5, 10.5), (2, 13, 4.4, 6.4), (4, 26, 2.9, 4.0)]; have = []; B = []
    for kind, n, a, b in want:
        t = 0; k = 0
        while k < n and t < 4000:
            t += 1; h = a + (b - a) * r.random() ** 1.3; p = np.array([r.uniform(0, W), r.uniform(0, W), r.uniform(-46, -9)]); ok = True
            for q, g in have:
                d = p - q; d[:2] -= W * np.round(d[:2] / W); d[2] *= .55
                if d @ d < (1.5 * (g + h) + 2) ** 2: ok = False; break
            if ok: have.append((p, h)); B.append((kind, p, h)); k += 1
    for i, (kind, p, h) in enumerate(B):
        c = tone_(1, .12)[0]; up = norm((Y0 + r.normal(0, .20 if kind == 0 else 1.2, 3) * [1, 1, .6])[None])[0]; side = norm(np.cross(up, r.normal(size=3))[None])[0]; w3 = np.cross(up, side); key = mix_(np.array([i]), seed)[0]; A = lambda *v: np.array(v, float)
        if kind == 0:
            wide = r.uniform(.78, 1.12); long = r.uniform(1.2, 2.2); prof = [(-.55, .62), (-.1, .97), (.35, .86), (.9, .56), (.9 + long * .5, .34), (.9 + long, .22)]
            for (a, ra), (b, rb) in zip(prof[:-1], prof[1:]): S.add((p + up * a * h)[None], (p + up * b * h)[None], ra * h * wide, rb * h * wide, c, 2)
            e = p + up * (.9 + long) * h; T = walks(e[None], up[None], r.uniform(90, 230), h * .20 * wide, h * .10, Y0[None], .004, .03, 4., int(key % 9973)); rope(S, None, T, c * .96, 2); m, q, v, rt, kk = points_on(T, 9, .02, .8, 5); O = walks(q, norm(v * .5 + way_(kk, 6) * [1, .6, .5] - [0, 0, .35]), 40 + 90 * u_(kk, 7), rt * .55, .35, None, 0, .06, 3., kk); rope(S, None, O, c * .92, 2); thorns_on(S, O, 26, c, 9, (.28, .46), (.7, 1.6), 2); thorns_on(S, T, 40, c, 9, (.28, .46), (.7, 1.6), 2)
            n = int(r.integers(4, 8)); a = (np.arange(n) + r.uniform(-.3, .3, n)) / n * 2 * np.pi; D = norm(np.outer(np.cos(a), side) + np.outer(np.sin(a) * .8, w3) + np.outer(r.uniform(-.9, .15, n), up)); D[:, 2] = -np.abs(D[:, 2]) * .8 - .12; W1 = walks(p + D * h * .30 - up * h * .35, D, r.uniform(60, 130, n), h * r.uniform(.28, .42, n), .5, -up[None].repeat(n, 0), .001, .05, 2.6, mix_(np.arange(n), key, 8), 2.4)
        elif kind == 2:
            S.add((p - up * h * .25)[None], (p + up * h * .25)[None], h * .95, h * .9, c, 3); n = int(r.integers(4, 7)); D = norm(r.normal(size=(n, 3))); D[:, 2] = -np.abs(D[:, 2]) * .8 - .1; W1 = walks(p + D * h * .5, D, r.uniform(45, 110, n), h * .30, .4, None, 0, .08, 2.6, mix_(np.arange(n), key, 8), 2.2)
        else:
            c = lin(['#86899a', '#94858f', '#7d7f94'][i % 3]) * np.exp(r.normal(0, .12)); S.add(p[None], (p + side * h * .3)[None], h, h * .9, c, 4)
            if i % 2: n = 16; D = norm(r.normal(size=(n, 3)) * [1, 1, .7]); W1 = walks(p + D * h * .5, D, r.uniform(9, 24, n), .85, .32, None, 0, .10, 2., mix_(np.arange(n), key, 8)); rope(S, None, W1, c * .9, 4); m, q, v, rt, kk = points_on(W1, 5, .2, 1., 3); rope(S, None, walks(q, norm(v + .9 * way_(kk, 4)), 4 + 9 * u_(kk, 5), rt * .7, .2, None, 0, .1, 1.6, kk), c * .84, 4)
            continue
        rope(S, None, W1, c * .94, kind + 2); m, q, v, rt, kk = points_on(W1, 2.4, .12, .6, 9); O = walks(q, norm(v + .7 * way_(kk, 10) - [0, 0, .3]), 35 + 70 * u_(kk, 11), rt * .7, .32, None, 0, .07, 2.6, kk); rope(S, None, O, c * .9, kind + 2)
        if kind == 0: thorns_on(S, W1, 34, c, 9, (.28, .46), (.7, 1.6), 2); thorns_on(S, O, 20, c, 9, (.26, .44), (.7, 1.5), 2)
    # a few small vessels, that go on over the tile's edge
    n = 7; q = np.stack([r.uniform(0, W, n), r.uniform(0, W, n), r.uniform(-34, -14, n)], 1); a = r.uniform(0, 2 * np.pi, n); V = walks(q, np.stack([np.cos(a), np.sin(a), 0 * a], 1), r.uniform(150, 260, n), r.uniform(2.7, 3.4, n), 3., None, 0, .035, 5., 77); V[0][:, 2] = np.clip(V[0][:, 2], -40, -10); rope(S, None, V, lin('#96706a') * np.exp(r.normal(0, .10, (n, 1))), 8)
    Z, N, Q, K = drawn2(S, W, px * ss); c = lit2(Z, N, Q, s, lin('#6d565a'), -70., 40., (.8, 2.2, 6., 16.), .9); return c.reshape(px, ss, px, ss, 3).mean((1, 3))
if __name__ == '__main__':
    o = os.environ['BR_WORK']; im = lambda c: Image.fromarray((np.sqrt(np.clip(c, 0, 1)) * 255 + .5).astype(np.uint8))
    for n, f in (('felt2', felt2), ('tangle', tangle)):
        if len(sys.argv) > 1 and n not in sys.argv: continue
        if 'pack' in sys.argv: break
        c = f(); im(c).save(os.path.join(o, n + '.png')); say(n, c.shape, 'mean', (np.sqrt(c.mean((0, 1))) * 255).round())
    if 'pack' in sys.argv:
        import io, json, gzip, struct; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data')
        def webp(n, q, dim=None): f = io.BytesIO(); a = Image.open(os.path.join(o, n + '.png')); a.save(f, 'WEBP', quality=q, method=6); return f.getvalue()
        for file, n, q_, out in (('br_rim', 'tangle', 66, ''), ('br_wall', 'felt', 68, 'E'), ('br_wall_s', 'felt', 60, 'E')):
            if len(sys.argv) > 2 and file not in sys.argv: continue   # (python br_felt.py pack br_rim: that one alone)
            put = {n: webp('felt2' if n == 'felt' else n, q_)}
            p = os.path.join(D, file + '.bin'); d = gzip.decompress(open(p, 'rb').read()); k = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + k]); base = (8 + k + 3) // 4 * 4; b = bytearray(); size = dict(u8=1, s8=1, u16=2, s16=2, u32=4, f32=4)
            for part in ('arrays', 'images'):
                for a in list(h[part]):
                    if a in put or out and a[-1] == out: del h[part][a]; continue
                    q, c, t = h[part][a]; b += b'\0' * (-len(b) % 4); h[part][a] = [len(b), c, t]; b += d[base + q:base + q + (c if part == 'images' else c * size[t])]
            assert not h.get('meshes')
            for a, z in put.items(): b += b'\0' * (-len(b) % 4); h['images'][a] = [len(b), len(z), 'image/webp']; b += z
            if out: h['meta']['plates'] = [q for q in h['meta']['plates'] if q['k'] != out]; h['meta']['felt'] = WF
            else: h['meta']['tangle'] = WT
            j = json.dumps(h, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-(8 + len(j)) % 4); z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(b), 9, mtime=0); open(p, 'wb').write(z); say(file, len(z) // 1024, 'kB')
