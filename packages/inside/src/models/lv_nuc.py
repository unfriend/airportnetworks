"""The nucleus cut across (data/lv_cut.bin, the plates from 8.8 um down; data/mol_nuc.bin, the nose's): the thread on its spools, chain by chain, each spool where it lies and at its true size.
After sections of real nuclei (Ou and others, Science 2017: chains 5 to 24 nm thick, disordered, packed to different densities; Cremer and others 2015: dense masses with channels between; the Wellcome Collection's
micrographs of liver, kidney and pancreas cells, looked at, not copied): dense under the wall, but for a clear way behind each gate, and round the nucleoli; loose in the middle. Where each lies is ours.
  python lv_nuc.py grow          the spools of the cut's upper third of a micrometre, kept in $LV_WORK
Frame: micrometres, 0 the gene that is copied, y out of the cut, the picture's up is -z."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lv_light import *
# the nucleus: a ball, its middle a little under the cut; the gates in its wall, one every .28 um; the nucleoli: where, how large
BALL = np.array([-1.72, -.60, -2.02]); RB = 3.95; R0 = float(np.sqrt(RB ** 2 - BALL[1] ** 2)); N0 = BALL[[0, 2]]; NL = [(.18, -.35, -2.35, .98), (-3.55, -.15, -.35, .62)]
SQ = np.array([1., 1.]); POCKET = True; SPOOLS = 'spools.npz'; HUE = None; OWN = False; DNA_ = '#f0a83c'; PALE = .3; MIX_ = None     # (what ns_nuc.py says otherwise: how a ball becomes an egg, whether there is a clear place for the gene, where its spools are kept, its colours, whether its gates and the mesh inside its wall are that file's own)
LO = np.array([N0[0] - R0 - .05, -.36, N0[1] - R0 - .05]); VX = .008; NV = (int((2 * R0 + .1) / VX), 46, int((2 * R0 + .1) / VX))
def gates():
    """the gates: evenly strewn over the ball, the nearest to the cut brought onto it; one right before the gene's end of the picture"""
    n = 2300; k = np.arange(n) + .5; ph = np.arccos(1 - 2 * k / n); th = np.pi * (1 + 5 ** .5) * k; d = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); d = norm(d + rng(3).normal(size=d.shape) * .012); return d
def cutgates():
    """where the cut goes through a gate: its angle round the disc"""
    d = gates(); y = BALL[1] + RB * d[:, 1]; a = np.arctan2(d[:, 2], d[:, 0])[np.abs(y) < .085]; a = np.sort(a); first = np.arctan2(-N0[1], -N0[0]); a = a + (first - a[np.argmin(np.abs(np.angle(np.exp(1j * (a - first)))))]); keep = [a[0]]
    for q in a[1:]:
        if (q - keep[-1]) * R0 > .42: keep.append(q)
    return np.array(keep)
class Field:
    """what lies where: P (.., 3), um"""
    def __init__(s): s.a, s.b, s.c = Noise(41), Noise(42), Noise(43); s.g = cutgates()
    def lobes(s, P):
        """how far outside the nearest nucleolus"""
        o = np.full(P.shape[:-1], 9.)
        for x, y, z, r in NL: q = P - np.array([x, y, z]); d = np.linalg.norm(q, axis=-1); o = np.minimum(o, d - r * (1 + .16 * s.a(q * 1.6 / r + 3) + .06 * s.b(q * 5 / r)))
        return o
    def way(s, P):
        """how far from the middle line of the nearest gate's way in"""
        a = np.arctan2(P[..., 2] - N0[1], P[..., 0] - N0[0]); g = np.sort(np.mod(s.g, 2 * np.pi)); a = np.mod(a, 2 * np.pi); i = np.searchsorted(g, a) % len(g); d = np.minimum(np.abs(np.angle(np.exp(1j * (a - g[i])))), np.abs(np.angle(np.exp(1j * (a - g[i - 1]))))); r = np.hypot(P[..., 0] - N0[0], P[..., 2] - N0[1]); return np.hypot(np.sin(np.minimum(d, 1.5)) * r, P[..., 1])
    def __call__(s, P):
        """how densely the spools lie (0 nothing, 1 as close as they go), how much of it is of the dense kind"""
        e = RB - np.linalg.norm(P - BALL, axis=-1); l = s.lobes(P); n1 = s.a.fbm(P, 1 / .62, 3); t = .13 + .10 * (.5 + .5 * s.b(P / .5)) + .75 * np.maximum(0, s.a(P / 1.05 + 7) - .05); w = s.way(P); open_ = smoothstep(.040 + .06 * np.maximum(e, 0), .066 + .12 * np.maximum(e, 0), w) + smoothstep(.22, .40, e); open_ = np.minimum(open_, 1)
        het = smoothstep(t + .035, t - .035, e) * open_; het = np.maximum(het, smoothstep(.20, .30, n1)); het = np.maximum(het, smoothstep(.17, .10, l) * smoothstep(-.25, .05, s.b(P / .45 + 20)))
        ch = np.abs(s.b.fbm(P * np.array([1, .8, 1]) + 9, 1 / .50, 2)); eu = .30 + .34 * smoothstep(-.4, .5, s.c(P / .30)); eu = eu * smoothstep(.03, .10, ch) * smoothstep(-.42, -.22, s.c(P / .42 + 30)); rho = np.where(het > .5, .62 + .38 * het, eu)
        g = np.sqrt((P[..., 0] / .19) ** 2 + ((P[..., 1] - .02) / .13) ** 2 + (P[..., 2] / .15) ** 2) + .22 * s.a(P / .10 + 50); rho = rho * smoothstep(.86, 1.12, g) if POCKET else rho; rho = rho * smoothstep(.004, .012, l) * smoothstep(.028, .036, e) * open_
        top = np.where(het > .5, -.004, -.018 - .055 * (.5 + .5 * s.a(P * np.array([1, 0, 1]) / .36 + 60))); return rho * (P[..., 1] < top), het
@jit
def grow_(rho, het, vox, kv, lo, most, seed, X, C, H, U):
    """chains: each goes on from spool to spool, 11 nm and more from the last, where there is room and something ought to lie"""
    np.random.seed(seed); n = 0; chain = 0; fails = 0; sx, sy, sz = vox.shape; r0, r1, r2 = rho.shape
    while n < most - 400 and fails < 4000000:
        fails += 1; x = np.random.random() * sx * VX; y = np.random.random() * sy * VX; z = np.random.random() * sz * VX; q = rho[min(int(x / kv), r0 - 1), min(int(y / kv), r1 - 1), min(int(z / kv), r2 - 1)]
        if q <= 0 or np.random.random() > q: continue
        ux = np.random.normal(); uy = .5 * np.random.normal(); uz = np.random.normal(); l = np.sqrt(ux * ux + uy * uy + uz * uz); ux /= l; uy /= l; uz /= l; long_ = 12 + int(np.random.random() * 110); m = 0; bad = 0
        while m < long_ and bad < 14:
            if m:
                q0 = rho[min(int(x / kv), r0 - 1), min(int(y / kv), r1 - 1), min(int(z / kv), r2 - 1)]; s = .0115 + .009 * np.random.random() * (1.25 - q0); w = .75 + .25 * bad; vx = ux + w * np.random.normal(); vy = uy + .8 * w * np.random.normal(); vz = uz + w * np.random.normal(); l = np.sqrt(vx * vx + vy * vy + vz * vz); vx /= l; vy /= l; vz /= l; a = x + vx * s; b = y + vy * s; c = z + vz * s
            else: a = x; b = y; c = z; vx = ux; vy = uy; vz = uz
            i = int(a / VX); j = int(b / VX); k = int(c / VX)
            if i < 1 or j < 1 or k < 1 or i >= sx - 1 or j >= sy - 1 or k >= sz - 1: bad += 1; continue
            q = rho[min(int(a / kv), r0 - 1), min(int(b / kv), r1 - 1), min(int(c / kv), r2 - 1)]; ok = q > 0 and (m == 0 or np.random.random() < .35 + q)
            if ok:
                for di in range(-1, 2):
                    for dj in range(-1, 2):
                        for dk in range(-1, 2):
                            o = vox[i + di, j + dj, k + dk]
                            if o > 0 and (X[o - 1, 0] - a) ** 2 + (X[o - 1, 1] - b) ** 2 + (X[o - 1, 2] - c) ** 2 < 8.6e-5: ok = False
            if not ok: bad += 1; continue
            bad = 0; x = a; y = b; z = c; ux = vx; uy = vy; uz = vz; X[n, 0] = a; X[n, 1] = b; X[n, 2] = c; C[n] = chain; H[n] = het[min(int(a / kv), r0 - 1), min(int(b / kv), r1 - 1), min(int(c / kv), r2 - 1)]; n += 1; vox[i, j, k] = n; m += 1
            if n >= most - 2: break
        if m: chain += 1; fails = max(0, fails - 200)
    return n
def grow():
    f = Field(); kv = .02; n = [int(np.ceil(v * VX / kv)) for v in NV]; g = np.stack(np.meshgrid(*[LO[i] + (np.arange(n[i]) + .5) * kv for i in range(3)], indexing='ij'), -1); rho = np.zeros(n, F); het = np.zeros(n, F)
    for j in range(n[1]): rho[:, j], het[:, j] = f(g[:, j])
    say('field', n, 'full', (rho > 0).mean().round(3), 'dense', ((het > .5) & (rho > 0)).mean().round(3)); most = 2600000; X = np.zeros((most, 3), F); C = np.zeros(most, np.int32); H = np.zeros(most, F); vox = np.zeros(NV, np.int32); m = grow_(rho, het, vox, kv, LO, most, 7, X, C, H, 0); X = X[:m] + LO.astype(F); say('spools', m, 'chains', C[m - 1] + 1)
    # (each one's axis: across its chain, more or less; the chain's own ground: which chromosome it is of)
    r = rng(11); T = np.zeros_like(X); T[1:-1] = X[2:] - X[:-2]; T = norm(T + 1e-6); A = r.normal(size=X.shape).astype(F); A = norm(A - .75 * (A * T).sum(1, keepdims=True) * T); X[:, 0] *= SQ[0]; X[:, 2] *= SQ[1]; np.savez(f'{WORK}/{SPOOLS}', X=X, C=C[:m], H=H[:m], A=A.astype(F), T=T.astype(F))

# ------------------------------------------------------------------ the picture --
V1, V2, V3, V4 = C_('#5b3f8f'), C_('#8d6fc4'), C_('#c3a8e6'), C_('#2c1a4d'); INK = C_('#170c2b')   # (the thread: deep where it is dense, pale where it is loose; the ground between)
TERR = np.stack([C_(h) for h in ('#8a6cc0', '#9c6bbd', '#7c74cb', '#a878bb', '#7a7ec8', '#9567c6', '#a784cf', '#8167b6')])   # (each chromosome's own ground: neighbours in the ring of violets)
def territories(P):
    """which chromosome's room: their middles strewn in the ball, their borders soft; a colour each"""
    r = rng(23); d = sphere_points(46, 5, .3) * (RB * r.uniform(.25, .92, 46) ** .5)[:, None] + BALL; w = Noise(29); Q = P + .22 * np.stack([w(P / .7 + 3), w(P / .7 + 13), w(P / .7 + 23)], -1); t = cKDTree(d); a, i = t.query(Q.reshape(-1, 3), k=2, workers=3); k = smoothstep(-.10, .10, a[:, 1] - a[:, 0]) * .5 + .5; c = TERR[i % len(TERR)] * .55 + TERR.mean(0) * .45; return (c[:, 0] * k[:, None] + c[:, 1] * (1 - k[:, None])).reshape(*P.shape[:-1], 3).astype(F)
def ring(p):
    """the cut's own numbers at each point: r out from the wall's inner face (um, minus: inside), the angle, how far along the wall from the nearest gate's middle (um)"""
    x, z = p.x / SQ[0] - N0[0], p.z / SQ[1] - N0[1]; r = np.hypot(x, z); a = np.arctan2(z, x); w = NW(np.stack([np.cos(a) * 1.7, np.sin(a) * 1.7, a * 0 + 4], -1).astype(F)); r = r - R0 - .035 * w - .012 * NW(np.stack([np.cos(a) * 9, np.sin(a) * 9, a * 0 + 9], -1).astype(F)); g = np.sort(np.mod(cutgates(), 2 * np.pi)); b = np.mod(a, 2 * np.pi); i = np.searchsorted(g, b) % len(g); d = np.minimum(np.abs(np.angle(np.exp(1j * (b - g[i])))), np.abs(np.angle(np.exp(1j * (b - g[i - 1]))))) * R0
    if SQ[0] != SQ[1]: r = r / np.hypot(np.cos(a) / SQ[0], np.sin(a) / SQ[1]); d = d * np.hypot(np.sin(a) * SQ[0], np.cos(a) * SQ[1])
    return r, a, d
NW = Noise(77)
def names():
    """where the names hang: the wall's far side, the gate nearest to the gene, the larger nucleolus, the thread in the middle"""
    a = cutgates()[0]; b = np.radians(-24); on = lambda a, r: [round(float(N0[0] + r * np.cos(a)), 3), .03, round(float(N0[1] + r * np.sin(a)), 3)]; return {'gate': on(a, R0 + .02), 'wall': on(b, R0 + .02), 'body': [NL[0][0], .03, NL[0][2]], 'thread': [-.95, 0., -.35]}
def spools(p, cut=True):
    """the spools as they lie under the cut, each a drum of eight balls with two turns of thread round it, as fine as the picture shows it"""
    z = np.load(f'{WORK}/{SPOOLS}'); X, A, H, C = z['X'], z['A'], z['H'], z['C']; m = p.w / 2 + .03; k = (np.abs(X[:, 0] - p.at[0]) < m) & (np.abs(X[:, 2] - p.at[1]) < m); X, A, H, C, T = X[k], A[k], H[k], C[k], z['T'][k]; say('spools here', len(X), 'a point is', round(p.um * 1000, 2), 'nm')
    n = p.n; Hm = np.full((n, n), -9., F); I = np.full((n, n), -1, np.int32)
    if p.um > .0016:   # (a spool is a few points wide: one ball, or a core and a rim)
        balls(p, X, .0053, np.arange(len(X)), Hm, I); q = X[I]; dna = np.full((n, n), .6, F)
    else:
        drums_(Hm, I, D_ := np.zeros((n, n), F), *p.on(X[:, 0], X[:, 2]), X[:, 1].astype(float), A.astype(float), p.um); dna = D_
        if LINKED: links(p, X, A, C, np.flatnonzero(k), Hm, I, dna)
    return Hm, I, dna, X, H, C, T
LINKED = True
def links(p, X, A, C, at, Hm, I, dna):
    """the bare thread from a spool to the next one of its chain, 2 nm thick: off the rim of the one, in a low bow, on to the rim of the other. (Without it the ground was a sheet of discs by themselves.)"""
    j = np.flatnonzero((np.diff(at) == 1) & (C[1:] == C[:-1])); r = rng(19); d = X[j + 1] - X[j]; l = np.linalg.norm(d, axis=1, keepdims=True); d = d / np.maximum(l, 1e-6); j = j[(l[:, 0] < .030)]; d = X[j + 1] - X[j]; l = np.linalg.norm(d, axis=1, keepdims=True); d = d / np.maximum(l, 1e-6)
    off = lambda q: (lambda v: norm(v + 1e-6) * .0043)(np.cross(A[q], d) * np.where(r.random((len(j), 1)) < .5, -1, 1)); a, b = X[j] + off(j), X[j + 1] + off(j + 1); a[:, 1] = np.maximum(a[:, 1], X[j, 1]); b[:, 1] = np.maximum(b[:, 1], X[j + 1, 1]); m = (a + b) / 2 + r.normal(size=a.shape) * .0035 + np.array([0, 1, 0]) * r.uniform(.002, .0085, (len(j), 1)); t = np.linspace(0, 1, 34)[None, :, None]; Q = ((1 - t) ** 2 * a[:, None] + 2 * t * (1 - t) * m[:, None] + t ** 2 * b[:, None]).reshape(-1, 3)
    was = Hm.copy(); balls(p, Q.astype(F), .00115, np.repeat(j, 34).astype(np.int32), Hm, I); dna[Hm > was] = 2.; say('threads between spools', len(j))
@jit
def drums_(Hm, I, D, px, pz, y, A, um):
    """a drum: 5.6 nm to the thread's outer face, 5.5 nm high, its rim two turns of the thread, its faces the histones. The highest skin wins"""
    n = Hm.shape[0]; R = 6.3e-3 / um
    for i in range(len(px)):
        a0, a1, a2 = A[i]
        for v in range(max(0, int(pz[i] - R)), min(n, int(pz[i] + R) + 2)):
            for u in range(max(0, int(px[i] - R)), min(n, int(px[i] + R) + 2)):
                dx = (u - px[i]) * um * 1000; dz = (v - pz[i]) * um * 1000; d2 = dx * dx + dz * dz
                if d2 > 39.7: continue
                y1 = np.sqrt(39.7 - d2); best = -99.; wh = 0.; s = y1   # (down along y till the skin)
                for t in range(26):
                    h = dx * a0 + s * a1 + dz * a2; rr = np.sqrt(max(dx * dx + s * s + dz * dz - h * h, 0.)); th = np.sqrt((abs(h) - 1.35) ** 2 + (rr - 4.25) ** 2) - 1.12; q0 = abs(h) - 2.35; q1 = rr - 3.6; core = min(max(q0, q1), 0.) + np.sqrt(max(q0, 0.) ** 2 + max(q1, 0.) ** 2) - .35; e = min(th, core)
                    if e < .05: best = s; wh = 1. if th < core else 0.; break
                    s -= max(e, .12)
                    if s < -y1: break
                if best > -90:
                    h = y[i] + best * 1e-3
                    if h > Hm[v, u]: Hm[v, u] = h; I[v, u] = i; D[v, u] = wh
def nucleus(p):
    """all that lies within the wall, and the wall: into p.h, p.alb, p.wet where it is; gives back where that is (0 to 1)"""
    f = Field(); P = p.P(0.); P[..., 0] /= SQ[0]; P[..., 2] /= SQ[1]; s = 4 if p.n > 512 else 1; small = P[::s, ::s]; up = lambda a: ndimage.zoom(a, (s, s) + (1,) * (a.ndim - 2), order=1)[:p.n, :p.n].astype(F); terr = up(territories(small)); lob = f.lobes(small); lob = up(lob); r, a, d = ring(p); inn = smoothstep(.004, -.004, r)
    Hm, I, dna, X, het, C, T = spools(p); on = Hm > -8; g = f.a.fbm(small / .11, 1, 3); g = up(g); fine = p.um < .0016
    # the ground: what fills the space between, soft and dark, a third of a micrometre down
    h = -.115 + .03 * g; q = np.clip(.5 + .5 * g, 0, 1)[..., None]; alb = (terr * .16 * (1 - q) + terr * .30 * q) * (.36 if LINKED and fine else .62) + INK * .5; wet = np.full(h.shape, .25, F)
    # the thread, each chain a little its own; the dense kind darker, wetter
    j = np.maximum(I, 0); k = het[j] if len(het) else np.zeros_like(j, F); u = (hash1(C)[j] - .5) if len(C) else 0 * j; dep = np.clip((Hm + .11) / .11, 0, 1); pale = terr * (1.25 + .5 * u[..., None]) + .05; deep = terr * (.20 + .10 * u[..., None]) + V4 * .55; col = mixc(pale, deep, smoothstep(.35, .65, k)); col = mixc(col * .55, col, dep)
    if fine:
        col = np.where((dna > .5)[..., None], mixc(col * 1.5 + .05, np.broadcast_to(C_(DNA_), col.shape), (np.where(dna > 1.5, .62, MIX_ or .16 + .5 * float(smoothstep(1.4, .5, p.w))) * (1 - (.72 if LINKED else 0.) * smoothstep(.35, .65, k))).astype(F)), col * .8 + C_('#6b5fae') * .22)
        if LINKED: lone = np.exp(rng(37).normal(0, .26, max(len(X), 1))).astype(F)[j]; col = col * (lone * (1 + .7 * u) * (.34 + .66 * smoothstep(.10, .95, dep)))[..., None]     # (each spool its own shade, each chain too, and what lies deeper the darker: alike as they are in truth, so they were a sheet of one disc printed over and over)
    h = np.where(on & (Hm > h), Hm, h); alb = np.where((on & (Hm >= h))[..., None], col, alb); wet = np.where(on & (Hm >= h), .42, wet)
    # the nucleoli: packed grains, darker, warmer; paler rounds in them where the ribosomes' genes are copied
    n1 = up(f.b.fbm(small / .34 + 40, 1, 2)); n2 = NG(P / .021) if p.um < .009 else 0 * r; c = smoothstep(.02, -.02, lob); cord = smoothstep(.17, .05, np.abs(n1)) * smoothstep(-.02, -.09, lob); pal = smoothstep(.36, .44, up(f.c(small / .42 + 70))) * smoothstep(-.10, -.20, lob); hh = -.006 + .012 * smoothstep(0, -.12, lob) + .018 * cord + .009 * n2 - .022 * pal; nc = mixc(np.broadcast_to(C_('#1f0e2c'), alb.shape), np.broadcast_to(C_('#523062'), alb.shape), .62 * cord + .30 * n2 + .12); nc = mixc(nc, np.broadcast_to(C_('#7d6690'), alb.shape), pal * PALE); h = h * (1 - c) + np.maximum(hh, h - .03) * c; alb = mixc(alb, nc, c); wet = wet * (1 - c) + .42 * c
    # the wall: two membranes with a gap, 40 nm in all, turning into one another at each gate; a thin mesh on its inner face
    gate = smoothstep(.060, .052, d); t = .046; mid = r - t / 2; lip = np.hypot(np.maximum(.052 - d, 0) * 0 + (d - .068), np.abs(mid)) ; band = np.maximum(np.abs(mid) - t / 2, .052 - d); inr = r < .06; tub = np.minimum(np.abs(np.where(d > .068, np.abs(mid), np.hypot(np.maximum(.068 - d, 0), mid)) - .0185), 9); w = smoothstep(.0055 + .3 * p.um, .0030, tub) * (d > .046); gap = (np.where(d > .068, np.abs(mid), np.hypot(np.maximum(.068 - d, 0), mid)) < .0185) & (d > .046)
    lam = smoothstep(.014, .008, np.abs(r + .014)) * smoothstep(.055, .075, d) * (.55 + .45 * smoothstep(-.2, .3, NG(np.stack([a * R0 / .035, r / .02, 0 * r], -1).astype(F))))
    lam = lam * (not OWN); h = h * (1 - lam) + (.004) * lam; alb = mixc(alb, np.broadcast_to(C_('#d59ad0'), alb.shape), lam * .75)
    h = np.where(gap, -.035, h); alb = np.where(gap[..., None], C_('#2b1c44'), alb); h = h * (1 - w) + .020 * w; alb = mixc(alb, np.broadcast_to(C_('#cdb6f2'), alb.shape), w); wet = np.maximum(wet, w * .7)
    # the gates: a ring of eight on each side, seen cut: two lumps at the wall's turn, a plug between, a basket inwards
    for (gx, gy, gr, gh) in ((.044, .0, .017, .030), (.040, .026, .013, .026), (.040, -.026, .013, .026), (.0, .0, .013, .012), (.022, .012, .009, .012), (.022, -.012, .009, .012), (.026, -.058, .0062, .010), (.015, -.080, .0060, .006), (0., -.094, .0070, .004)) * (not OWN):
        q = 1 - ((d - gx) ** 2 + (mid - gy) ** 2) / gr ** 2; k = smoothstep(0, .25, q); hh = gh + gr * np.sqrt(np.maximum(q, 0)) - gr * .6; b = (q > 0) & (hh > h); h = np.where(b, hh, h); alb = mixc(alb, np.broadcast_to(C_('#e7a3c4'), alb.shape), k * b); wet = np.where(b, .5, wet)
    s = smoothstep(.052, .046, r); return h, alb if HUE is None else np.clip(alb @ HUE, 0, None).astype(F), wet, s
def tile():
    """the whole disc by itself, for the plates from which it is seen small, and for the other cells' nuclei"""
    p = Plate(2 * R0 + .5, tuple(N0), 2048); h, alb, wet, s = nucleus(p); np.savez(f'{WORK}/nuc.npz', h=h.astype(F), alb=alb.astype(F), wet=wet.astype(F), um=p.um); say('tile')
def hash1(c): c = np.asarray(c).astype(np.int64); return (((c * 73856093) ^ (c >> 3) * 19349663) & 0xffff) / 65535.
NG = Noise(91)
def look(k):
    p = Plate(WIDE[k]); h, alb, wet, s = nucleus(p); p.h = np.where(s > .5, h, -.05).astype(F); p.alb = mixc(np.broadcast_to(C_('#a56a4d'), alb.shape), alb, s).astype(F); p.wet = wet.astype(F); light(p, .02 if k > 9 else .05, .25, bleed=.006); show(p, f'nuc{k}'); say('drawn', k, WIDE[k])
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['grow']: grow()
    if a[:1] == ['tile']: tile()
    if a[:1] == ['look']: [look(int(k)) for k in a[1:]]
