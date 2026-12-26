"""Where nerve meets muscle: a nerve ending on a muscle fibre, opened by one cut (z = 0) and looked into, as one looks into a geode.
usage: python junction.py <data.json> <out.bin> [--quick] [--cache <dir>] [--only part,part]
Everything here is in micrometres and is put on the scene's scale (W) at the end. After electron microscopy (Slater 2017 and the plates
it cites): endings 1 to 5 across, sunk half into the fibre; a gap of 0.05 to 0.1 (here 0.13); folds under it up to 1 deep, 0.35 apart
here, their mouths opposite the places of release; a felt of basement membrane in the gap and down into the folds; under them the
fibre's own nuclei, mitochondria, Golgi and endosomes, and below those the threads that pull, banded every 2.3. Drawn thicker than life:
every membrane (0.045 here, 0.008 in life), the vesicles (0.07, 0.05 in life).
"""
import os, pickle, sys, json
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
settings(simplify='edges', corners='numbers')   # (as data/*.bin were made: the story's reader knows no steps)
arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
Q = '--quick' in sys.argv; DATA, OUT = sys.argv[1], sys.argv[2]; CACHE = arg('--cache', os.path.expanduser('~/cellenv/endo')) + ('/q' if Q else '/f'); os.makedirs(CACHE, exist_ok=True); AGAIN = [a for a in (arg('--only') or '').split(',') if a]
W = .235; H = .034 if Q else .021; T = F(.0225)
nA, nB, nC, nD = Noise(31), Noise(32), Noise(33), Noise(34)
KEY = norm(np.array([-.52, .74, .43], F))
def cached(name, f):
    p = os.path.join(CACHE, name + '.pkl')
    if name not in AGAIN and os.path.exists(p): return pickle.load(open(p, 'rb'))
    if name in AGAIN: AGAIN.remove(name)
    say(name); v = f(); pickle.dump(v, open(p, 'wb')); return v
def mixcol(a, b, t): return lin(a)[None] * (1 - t[:, None]) + lin(b)[None] * t[:, None]
def paint(m, room, gloss, col, mem=1.):
    c = lin(col) if isinstance(col, str) else col; m.set(room=F(room), gloss=F(gloss), mem=F(mem) if np.isscalar(mem) else mem); m.set(col=c); return m
def grainy(m, col, amp, f, seed=21): return np.clip(col * (1 + amp * Noise(seed).fbm(m.pos, f, 3))[:, None], 0, 1)

# ----------------------------------------------------------- the nerve --
LINES = [([[-.75, 1.30, 1.6], [-.75, 1.30, .2], [-.70, 1.28, -.9], [-.42, 1.30, -1.9], [-.05, 1.48, -2.9], [.45, 2.05, -3.7], [1.05, 3.05, -4.3], [1.55, 4.30, -4.7], [1.8, 5.2, -4.9]], [1.62, 1.66, 1.62, 1.32, .66, .47, .44, .44, .44]),
         ([[-.05, 1.48, -2.9], [.75, 1.42, -2.95], [1.7, 1.18, -2.55], [2.65, 1.02, -1.90], [3.20, .98, -1.40]], [.5, .40, .55, 1.02, 1.06]),
         ([[-.05, 1.48, -2.9], [-1.1, 1.50, -3.45], [-2.1, 1.22, -3.6], [-3.1, 1.0, -3.35], [-3.65, .96, -3.0]], [.5, .38, .50, .92, .96])]
def curve(P, R, n=260): c = spline(P, n); t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.asarray(P, float), axis=0), axis=1))]); return c, np.interp(np.linspace(0, t[-1], n), t, R).astype(F)
CR = [curve(*l) for l in LINES]; AX = np.concatenate([c for c, _ in CR]); AR = np.concatenate([r for _, r in CR]); AW = np.repeat([0, 1, 2], 260); AT = np.concatenate([frames(c)[0] for c, _ in CR]); FL = np.array([1, 1.13, 1], F); RM = AR.max() * 1.02; TREES = [(cKDTree(np.concatenate([AX[AW == w] * FL, np.sqrt(RM ** 2 - AR[AW == w] ** 2)[:, None]], 1)), int(np.argmax(AW == w))) for w in range(3)]
AS = np.concatenate([np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]) for c, _ in CR]).astype(F)
def nerve_i(P):
    """How far outside the nerve, and which point of its middle lines counts there (a line's own thickness is weighed in: the fourth number)."""
    X = np.concatenate([P * FL, np.zeros((len(P), 1), F)], 1); D, I = [], []
    for t, o in TREES: _, i = t.query(X, workers=-1); i = i + o; I.append(i); D.append((np.linalg.norm(P * FL - AX[i] * FL, axis=1) - AR[i]).astype(F))
    D = np.stack(D, 1); j = D.argmin(1); r = np.arange(len(P)); o = smin(smin(D[:, 0], D[:, 1], F(.30)), D[:, 2], F(.30)); return (o + F(.035) * nA(P, 1.1) + F(.010) * nB(P, 3.2)).astype(F), np.stack(I, 1)[r, j]
def nerve(P): return nerve_i(P)[0]
GAP = F(.13)
def y0(P): return F(.98) - F(.018) * P[:, 2] ** 2 * F(.6) + F(.05) * nC(P * [1, 0, 1], .5) + F(.02) * nD(P * [1, 0, 1], 1.7)
def hashed(k, s): x = np.sin(k * 127.1 + s * 311.7) * 43758.5453; return (x - np.floor(x)).astype(F)
def folds(P):
    """The folds: narrow slits that run along under each ending, wander, and close here and there. How far from them, and which one."""
    d, i = nerve_i(P); c, t, w = AX[i], AT[i], AW[i]; q = P - c; side = norm(np.cross(t, np.array([0, 1., 0], F))).astype(F); down = norm(np.cross(t, side)).astype(F); down = np.where(down[:, 1:2] > 0, -down, down); u = (q * side).sum(1); v = (q * down).sum(1); th = np.arctan2(u, v); s = th * AR[i]; al = AS[i] + (q * t).sum(1)
    X = np.stack([s * .6, al, w * 9.], 1).astype(F); per = F(.325); phi = s / per + F(.46) * nB(X, .55) + F(.16) * nC(X, 1.5); k = np.floor(phi); f = phi - k - F(.5); h = hashed(k, w + 1.)
    L = (F(.80) + F(.52) * h) * (1 + F(.35) * nA(np.stack([k * 3.1, al, w * 5.], 1).astype(F), .7)) * smoothstep(1.50, 1.05, np.abs(th)) * smoothstep(.55, .95, AR[i]); L = L * np.maximum(smoothstep(-.52, -.26, nD(np.stack([k * 7.3, al, w * 3.], 1).astype(F), .45)), .85 * smoothstep(-.75, -.35, P[:, 2]) * (w == 0))
    e = d - GAP; hw = F(.026) + F(.040) * smoothstep(.25, 1., e / np.maximum(L, .05)) + F(.012) * nC(P, 3.1); a = np.abs(f) * per * F(.9) - hw; return d, smax(a.astype(F), (e - L).astype(F), F(.085)), k, e, L
def outside(P):                                                  # below nothing outside the cells, above it inside the fibre
    d, sl, _, _, _ = folds(P); a = y0(P) - P[:, 1]; lip = smin(a, d - GAP, F(.16)); return smin(lip, sl, F(.05)).astype(F)
def dom(P, more=0.):                                             # the piece shown: round from above, its edge a little torn
    x, z = P[:, 0], P[:, 2] + 2.45; r = (np.abs(x / (5.15 + more)) ** 2.4 + np.abs(z / (3.45 + more)) ** 2.4) ** (1 / 2.4); return ((r - 1) * 3.2 + .10 * nA(P, .9) + .05 * nB(P, 2.7)).astype(F)
cutz = lambda P: P[:, 2]
def make_sarco():
    f = lambda P: smax(smax(np.abs(outside(P) - T) - T, cutz(P), F(.012)), dom(P), F(.03))
    m = solid(f, [-5.6, -1.75, -6.2], [5.6, 1.5, .03], H, 90000 if not Q else 60000, e=.016, least=400); o = outside(m.pos); mem = np.clip((T - o) / T, -1, 1); d, sl, k, e, L = folds(m.pos); deep = smoothstep(.0, .5, e) * (P_in(m.pos))
    c = mixcol('#c98a86', '#8c4a6e', deep); c = np.where((mem < 0)[:, None], c * .86, c); return paint(m, 1, .5, grainy(m, c, .16, 2.4), mem)
def P_in(P): return smoothstep(.02, -.05, P[:, 1] - y0(P))
def make_nerve():
    f = lambda P: smax(smax(np.abs(nerve(P) + T) - T, cutz(P), F(.012)), P[:, 1] - 4.62, F(.012)); m = solid(f, [-5.0, -.6, -6.2], [4.8, 4.8, .03], H, 44000, e=.02, least=400); d = nerve(m.pos)
    c = mixcol('#8ea6da', '#6a83c0', smoothstep(.4, 1., nA(m.pos, .7) * .5 + .5)); return paint(m, 0, .55, grainy(m, c, .12, 2.2), np.clip((d + T) / T, -1, 1))

# ------------------------------------------------------ the cells that wrap it --
SN = np.array([-1.55, 3.05, -.42], F); SNR = np.array([.98, .42, .74], F); tilt = np.radians(20)
def ell(P, c, r, a=0.): q = P - c; x = q[:, 0] * np.cos(a) + q[:, 1] * np.sin(a); y = -q[:, 0] * np.sin(a) + q[:, 1] * np.cos(a); k = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (q[:, 2] / r[2]) ** 2); return ((k - 1) * min(r) * 1.1).astype(F)
def cap(P):
    d, i = nerve_i(P); th = F(.17) + F(.05) * nB(P, .8); b = ell(P, SN + [.05, .02, 0], SNR + F(.24), tilt); o = smin(d - F(.075) - th, b, F(.35)); o = smax(o, F(.075) - d, F(.05)); lowest = y0(P) + F(.30) + F(.22) * nC(P, .55); far = smoothstep(3.9, 3.2, AS[i]) * 0 + 1; o = smax(o, lowest - P[:, 1], F(.16)); return smax(o, (P[:, 1] - 3.62 - .5 * smoothstep(-1.5, -3., P[:, 2]) * 0).astype(F), F(.1)) * far
def make_cap():
    f = lambda P: smax(np.abs(cap(P) + T) - T, cutz(P), F(.012)); m = solid(f, [-5.2, .4, -6.0], [4.8, 4.0, .03], H, 40000, e=.02, least=400); d = cap(m.pos); return paint(m, 2, .5, grainy(m, np.broadcast_to(lin('#7fa08c'), (len(m.pos), 3)), .16, 2.), np.clip((d + T) / T, -1, 1))
def nucleus_parts(c, r, a, seed, cut=True):
    n = Noise(seed); pores = sphere_points(150, seed, .5); q = pores / np.sqrt(((pores / r) ** 2).sum(1))[:, None]; ca, sa = np.cos(-a), np.sin(-a); pp = np.stack([q[:, 0] * ca + q[:, 1] * sa, -q[:, 0] * sa + q[:, 1] * ca, q[:, 2]], 1) + c; pt = cKDTree(pp)
    e = lambda P: ell(P, c, r, a) + F(.03) * n(P, 1.3); hole = lambda P: F(.050) - pt.query(P, workers=-1)[0].astype(F); C = cutz if cut else (lambda P: P[:, 2] * 0 - 9)
    env = lambda P: smax(smax(np.abs(np.abs(e(P) + .045) - F(.032)) - F(.016), hole(P), F(.02)), C(P), F(.01)); lo, hi = c - r.max() * 1.15, c + r.max() * 1.15; hi = np.minimum(hi, [9, 9, .03]) if cut else hi
    env1 = lambda P: smax(smax(np.abs(e(P) + .045) - F(.045), hole(P), F(.02)), C(P), F(.01)); m = solid(env1, lo, hi, H, 15000 if cut else 9000, e=.018, least=200); dd = e(m.pos); m = paint(m, 5, .5, grainy(m, np.broadcast_to(lin('#7d78b8'), (len(m.pos), 3)), .14, 2.), np.clip((dd + .045) / .045, -1, 1)); out = [m]
    if cut:
        def chrom(P):
            d = e(P); lump = n(P, 2.3) * .5 + n(P, 5.) * .28; near = smoothstep(-.34, -.10, d); nl = np.linalg.norm((P - c - r * [.25, .05, .35]) / [1, .9, 1], axis=1) - r.min() * .36; k = (.02 - .40 * near - lump * .62) * .30; k = smin(k.astype(F), (nl + .03 * n(P, 6)).astype(F), F(.05)); k = smax(k, (d + .115 + .0).astype(F), F(.03)); return smax(k, (P[:, 2] + F(.03) + F(.05) * n(P, 3.) + .06).astype(F), F(.03))
        g = solid(chrom, lo, hi, H * 1.15, 17000, e=.02, least=150); nl = np.linalg.norm((g.pos - c - r * [.25, .05, .35]) / [1, .9, 1], axis=1) - r.min() * .36; out.append(paint(g, 5, .3, grainy(g, mixcol('#d08aa6', '#7a68b4', smoothstep(.0, .08, nl)), .25, 4.)))
    return join(out)
def make_nuclei(): return join([nucleus_parts(SN, SNR, tilt, 41), nucleus_parts(np.array([-2.35, -2.42, -.85], F), np.array([1.62, .74, 1.05], F), .10, 42), nucleus_parts(np.array([2.75, -2.55, -3.05], F), np.array([1.55, .70, .95], F), -.08, 43, False)])

# ---------------------------------------------------------- mitochondria --
MITO = [([[-1.85, 1.62, -.30], [-1.15, 1.98, -.02], [-.45, 2.02, -.10], [-.02, 1.92, -.45]], .27), ([[.10, 1.62, -.12], [.40, 1.20, -.03], [.40, .74, -.38]], .22), ([[-1.0, 1.35, -1.45], [-.5, 1.65, -1.9], [-.35, 1.7, -2.5]], .24),
        ([[.55, -1.92, -.55], [1.25, -1.88, -.06], [2.25, -2.02, -.02], [3.15, -1.85, -.40]], .29), ([[-3.7, -1.42, -.35], [-2.9, -1.36, -.03], [-2.0, -1.52, -.10], [-1.5, -1.62, -.5]], .25), ([[1.0, -2.85, -.30], [2.0, -2.80, -.02], [3.0, -2.93, -.16], [3.6, -2.9, -.6]], .30),
        ([[-3.8, -3.0, -1.5], [-2.6, -3.25, -2.2], [-1.0, -3.0, -2.4]], .28), ([[-.5, -2.0, -2.6], [.6, -1.9, -2.9], [1.6, -2.0, -2.7]], .27), ([[-4.1, -1.9, -2.6], [-3.4, -1.8, -3.4], [-2.4, -2.0, -3.9]], .27), ([[2.9, .75, -1.35], [3.3, 1.05, -1.6]], .22), ([[.2, -2.9, -1.6], [1.2, -2.95, -2.0], [2.2, -3.0, -1.7]], .26)]
def mito(k):
    P0, R = MITO[k]; C = spline(P0, 90); r = rng(100 + k); n = Noise(200 + k); Tn, _, _ = frames(C); t = cKDTree(C); arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]).astype(F); S = arc[-1]; opened = C[:, 2].max() + R > .02; ks = []; s = -.6 * R
    while s < S + .6 * R: ks.append((s, r.choice([-1, 1]), r.uniform(.35, .92) if r.random() < .8 else r.uniform(-.4, .3), r.uniform(-.14, .14), r.uniform(.014, .020))); s += r.uniform(.072, .105)
    def f(P, full=False):
        d, i = t.query(P, workers=-1); d = d.astype(F); q = P - C[i]; al = (q * Tn[i]).sum(1); sa = arc[i] + al; side = norm(np.cross(Tn[i], np.array([0, 0, 1.], F))); l = (q * side).sum(1); o = d - R * (1 + .06 * n(P, 1.4)); so = np.abs(o + .020) - F(.020); inn = o + F(.078); si = np.abs(inn) - F(.016); cr = np.full(len(P), 9., F); wob = .03 * n(P, 3.4)
        for sk, sd, far, ti, th in ks: cr = np.minimum(cr, smax((np.abs(sa - sk - ti * l + wob) - th).astype(F), ((-l * sd - R * far) * .9).astype(F), F(.022)))
        cr = np.maximum(cr, inn); fl = np.maximum(inn, P[:, 2] + F(.13) + F(.02) * n(P, 5.)); inner = smin(smin(si, cr, F(.014)), fl, F(.02)); b = np.minimum(so, inner)
        if full: return o, inn, fl, inner, so
        return smax(b, P[:, 2], F(.008))
    if opened:
        m = solid(f, C.min(0) - R - .08, np.minimum(C.max(0) + R + .08, [99, 99, .03]), .0125 if Q else .0095, int(5200 * (S + R) / 1.6), e=.008, least=150); o, inn, fl, inner, so = f(m.pos, True); F_ = smoothstep(.01, -.004, fl) * (m.pos[:, 2] < -.06); om = so < inner; mem = np.where(om, np.clip((o + .02) / .02, -1, 1), np.clip(inn / .016, -1, 1)); c = np.where(om[:, None], lin('#c4694c')[None], lin('#f0b48a')[None]); c = lerp(c, lin('#4a1f26')[None], F_[:, None]); return paint(m, 4, .5, grainy(m, c, .12, 3.), mem)
    q = spline(P0, 26); s = np.linspace(0, 1, 26); m = tube(q, R * (1 + .08 * n(q, 1.2)) * np.sqrt(np.clip(1 - (2 * np.abs(s - .5)) ** 9, .02, 1)), 16); m.normals(); return paint(m, 4, .5, grainy(m, np.broadcast_to(lin('#c4694c'), (len(m.pos), 3)), .18, 2.5))
def make_mito(): M = dict(shared(mito, range(len(MITO)), 2, 1)); return join([M[k] for k in range(len(MITO))])

# ------------------------------------------- the fibre's workshop: Golgi, reticulum, endosomes --
GC = np.array([.20, -2.45, -.42], F)
def make_golgi():
    gu, gv, gw = [norm(np.array(v, F)) for v in ([.97, .24, -.05], [.05, -.02, 1.], [-.24, .97, .03])]; NS = 6; gp = F(.118)
    def sheet(P, k):
        q = P - GC; u, v, w = q @ gu, q @ gv, q @ gw; one = np.full_like(u, k * 1.31); uv = np.stack([u, v, one], 1); w = w + .30 * u * u + .34 * v * v + .034 * nA(np.stack([u, v, one * .12], 1), 1.2) - (k - (NS - 1) / 2) * gp * (1 + .30 * u * u)
        U = .84 * (1 - .04 * abs(k - 2.3) ** 1.6) * (1 + .06 * nC(np.stack([one, v, one], 1), 1.4)); V = .50 * (1 + .14 * nB(np.stack([u, one, u * 0], 1), 1.6)); e = (np.power(np.power(np.abs(u / U), 2.6) + np.power(np.abs(v / V), 2.4), 1 / 2.5) - 1) * V * .85
        th = .018 + .026 * smoothstep(-.16, -.03, e); hole = np.clip(nD(uv, 6.5) - (.72 - .3 * smoothstep(-.24, -.08, e) * (1 - smoothstep(-.06, -.02, e))), 0, 1) * .3; return smax((np.abs(w) - th + hole).astype(F), e.astype(F), F(.04))
    f = lambda P: smax(np.min([sheet(P, k) for k in range(NS)], 0), cutz(P), F(.01)); m = solid(f, GC - [1.05, .8, .7], np.minimum(GC + [1.05, .8, .7], [9, 9, .03]), .017 if Q else .0125, 22000, e=.01); D = np.stack([sheet(m.pos, k) for k in range(NS)], 1); k = D.argmin(1) / (NS - 1); return paint(m, 6, .55, grainy(m, mixcol('#d6b25e', '#a9b86a', k), .14, 3.))
def net_tubes(lo, hi, n, ok, seed, far):
    """A net of thin tubes: points spread evenly, each tied to its nearest few, as the smooth reticulum is."""
    r = rng(seed); X = (r.random((n * 60, 3)) * (np.array(hi) - lo) + lo).astype(F); X = X[ok(X)]; keep = []; t = cKDTree(X); dead = np.zeros(len(X), bool)
    for i in range(len(X)):
        if dead[i]: continue
        keep.append(i); dead[t.query_ball_point(X[i], far * .62)] = True
        if len(keep) >= n: break
    X = X[keep]; d, j = cKDTree(X).query(X, k=4); E = {tuple(sorted((a, int(b)))) for a in range(len(X)) for b, l in zip(j[a][1:], d[a][1:]) if l < far * 1.6}; out = []
    for a, b in E:
        m = (X[a] + X[b]) / 2 + r.normal(size=3) * .06 * far
        if ok(m[None].astype(F))[0]: out.append(spline([X[a], m, X[b]], 9))
    return out
def inner_ok(P, far=.10): return (outside(P) > far + .05) & (P[:, 2] < -.03) & (dom(P, -.25) < 0) & (P[:, 1] > -3.15) & (ell(P, np.array([-2.35, -2.42, -.85], F), np.array([1.62, .74, 1.05], F), .10) > .10) & (ell(P, np.array([2.75, -2.55, -3.05], F), np.array([1.55, .70, .95], F), -.08) > .08) & (ell(P, GC, np.array([1.0, .52, .62], F)) > .02) & (MT(P) > .07)
MT = Tubes(np.concatenate([spline(p, 60) for p, _ in MITO]), np.concatenate([np.full(60, r) for _, r in MITO]))
def make_er():
    c, r, a = np.array([-2.35, -2.42, -.85], F), np.array([1.62, .74, 1.05], F), .10
    def sheet(P):
        e = ell(P, c, r, a); w = .05 * nA(P, .9); o = [np.abs(e - q + w * (1 + k)) - .024 for k, q in enumerate((.17, .30, .43))]; s = np.min(o, 0); win = nB(P, 1.1) * .5 + .30 - 1.1 * smoothstep(-.5, 1.4, P[:, 0] - c[0]) + .5 * smoothstep(-.1, .5, P[:, 1] - c[1]); s = smax(s.astype(F), (win * .35).astype(F), F(.04)); s = smax(s, (.06 - MT(P)).astype(F), F(.03)); s = smax(s, (.10 - outside(P)).astype(F), F(.03)); return smax(smax(s, (P[:, 1] * -1 - 3.22).astype(F), F(.04)), cutz(P), F(.01))
    sh = solid(sheet, c - [2.4, 1.0, 1.7], [c[0] + 2.4, c[1] + 1.5, .03], .020 if Q else .015, 20000, e=.012, least=300); TB = net_tubes([-4.6, -3.1, -5.2], [4.6, .4, -.05], 900, lambda P: inner_ok(P), 5, .36); say(f'   {len(TB)} tubes'); 
    sh.tubes = np.concatenate([np.concatenate([c[[0, 2, 4, 6]], c[[2, 4, 6, 8]]], 1) for c in TB]); return paint(sh, 7, .5, grainy(sh, np.broadcast_to(lin('#5f9c98'), (len(sh.pos), 3)), .14, 3.))
def endosomes():
    r = rng(77); out = []; tries = 0
    while len(out) < 15 and tries < 60000:
        tries += 1; R = r.uniform(.13, .25); front = len(out) < 8; p = np.array([r.uniform(-4.2, 4.2), r.uniform(-3., -.6), r.uniform(-.1, .02) - R * .1 if front else r.uniform(-4.5, -.4)], F); P = p[None] * [1, 1, 1]; P = P.astype(F); q = P.copy(); q[:, 2] = min(q[0, 2], -.05)
        if outside(q)[0] < R + .06 or not inner_ok(q, .0)[0] or MT(q)[0] < R + .06 or ell(q, GC, np.array([1.0, .52, .62], F))[0] < R or any(np.linalg.norm(p - c) < R + s + .08 for c, s in out): continue
        out.append((p, R))
    return out
def make_endo():
    E = cached('endos', endosomes); say(f'   {len(E)} endosomes'); ms = []
    for k, (c, R) in enumerate(E):
        n = Noise(400 + k); r = rng(500 + k); bl = c + norm(r.normal(size=(9, 3))) * R * r.uniform(.25, .72, (9, 1)); br = R * r.uniform(.14, .24, 9)
        def f(P): o = np.linalg.norm(P - c, axis=1) - R * (1 + .06 * n(P, 3.)); s = np.abs(o + .02) - .02; v = np.min([np.linalg.norm(P - b, axis=1) - q for b, q in zip(bl, br)], 0); return smax(np.minimum(s, np.maximum(v, o)).astype(F), cutz(P), F(.008))
        m = solid(f, c - R * 1.2, np.minimum(c + R * 1.2, [9, 9, .03]), .015 if Q else .011, 1500, e=.008, least=60); o = np.linalg.norm(m.pos - c, axis=1) - R; ms.append(paint(m, 8, .55, grainy(m, mixcol('#d88c7a', '#c7687c', smoothstep(-.05, -.02, o)), .12, 4.), np.clip((o + .02) / .02, -1, 1)))
    return join(ms)

# ------------------------------------------------------------ the threads that pull --
def make_fibrils():
    rows = [(-3.78, -.28), (-3.78, -1.24), (-3.78, -2.20), (-3.78, -3.16), (-3.78, -4.12), (-4.62, -.76), (-4.62, -1.72), (-4.62, -2.68), (-4.62, -3.64)]; r = rng(8); ends = [(r.uniform(-.35, .25), r.uniform(-.25, .35)) for _ in rows]; per = F(2.3)
    def one(k):
        y, z = rows[k]; n = Noise(600 + k); half = 4.9 * np.sqrt(max(1 - abs((z + 2.45) / 3.3) ** 2.4, .1)); xa, xb = -half + ends[k][0], half + ends[k][1]; R = F(.47)
        def f(P):
            a = np.arctan2(P[:, 1] - y, P[:, 2] - z); rr = np.hypot(P[:, 1] - y - .05 * nA(P * [1, 0, 0] + [0, k * 3., 0], .35), P[:, 2] - z); s = ((P[:, 0] + .4) / per) % 1; zl = np.exp(-((s - .5) / .018) ** 2); d = rr - R * (1 + .02 * n(P, .8)) - F(.018) * zl + F(.012) * np.abs(np.sin(a * 11 + 1.2 * n(P * [.3, 1, 1], 1.5))) + F(.010) * np.exp(-((s % 1 - 0) / .02) ** 2)
            tip = np.maximum(xa - P[:, 0], P[:, 0] - xb) + .10 * n(P * [.2, 1, 1], 5.) + .05 * n(P, 9.); return smax(d.astype(F), tip.astype(F), F(.03))
        m = solid(f, [xa - .3, y - .62, z - .62], [xb + .3, y + .62, z + .62], .036 if Q else .024, 7600 if k in (0, 1, 2, 5) else 4200, e=.016); s = ((m.pos[:, 0] + .4) / per) % 1; dz = np.minimum(np.abs(s - .5), 1) * per; A = smoothstep(.36, .44, dz); hz = smoothstep(.20, .10, per / 2 - dz) * .5; zl = np.exp(-(dz / .045) ** 2); c = lerp(mixcol('#e0a6a0', '#8e3550', A), lin('#a84a62')[None], hz[:, None]); c = lerp(c, lin('#5a2138')[None], (zl * .85)[:, None]); return paint(m, 9, .55, grainy(m, c, .14, 3.))
    M = dict(shared(one, range(len(rows)), 2, 1)); fib = join([M[k] for k in range(len(rows))])
    # the lace round them: the store of the salt that sets them off
    def lace(P):
        ds = np.min([np.abs(np.hypot(P[:, 1] - y - .05 * nA(P * [1, 0, 0] + [0, k * 3., 0], .35), P[:, 2] - z) - .535) for k, (y, z) in enumerate(rows[:3])], 0); s = ((P[:, 0] + .4) / per) % 1; dz = np.abs(np.abs(s - .5) * per - .40); ring = np.abs(dz) - .06; q = P * [.55, 1, 1]; net = np.abs(nB(q, 2.9)) * .16 - .024; g = np.minimum(np.where(ring < .3, ring, 9), net); half = 3.6; return smax(smax((ds - .022).astype(F), g.astype(F), F(.03)), (np.abs(P[:, 0]) - half - .3 * nC(P, 1.)).astype(F), F(.05))
    l = solid(lace, [-4.4, -4.4, -2.85], [4.4, -3.1, .4], .030 if Q else .020, 26000, e=.014, least=120); return fib, paint(l, 7, .5, grainy(l, np.broadcast_to(lin('#6ba39b'), (len(l.pos), 3)), .15, 3.))
def make_myelin():
    c, r = CR[0]; i0 = np.argmax(c[:, 1] > 2.35); C = c[i0:]; t = cKDTree(C); arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]).astype(F); Tn = frames(C)[0]; top = 4.45
    def f(P):
        d, i = t.query(P, workers=-1); s = arc[i] + ((P - C[i]) * Tn[i]).sum(1); R0, R1 = .53, .53 + .40 * np.sqrt(np.clip(s / .55, 0, 1)); q = d + .02 * nA(P, 1.2); body = np.maximum(R0 - q, q - R1); lay = np.where(q < R1 - .075, np.abs(((q - R0) / .105) % 1 - .5) * .105 - .032, -9); body = np.maximum(body, np.where(P[:, 1] > top - .07, lay, -9)); return smax(smax(body.astype(F), (-s).astype(F), F(.04)), (P[:, 1] - top - .10 * (q - R0) / .4).astype(F), F(.01))
    m = solid(f, [-.6, 1.9, -6.4], [3.4, 4.8, -3.0], .024 if Q else .017, 17000, e=.012); return paint(m, 3, .6, grainy(m, np.broadcast_to(lin('#b9ad92'), (len(m.pos), 3)), .10, 2.))

# --------------------------------------------------- what is drawn as copies --
def on_surface(m, n, ok, seed):
    """Places spread over a mesh's faces where ok holds, each with the way out."""
    r = rng(seed); a, b, c = (m.pos[m.idx[:, i]] for i in range(3)); ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); ctr = (a + b + c) / 3; w = ar * ok(ctr, norm(m.nrm[m.idx].mean(1))); t = r.choice(len(ar), n, p=w / w.sum()); q = r.random((n, 2)); q = np.where(q.sum(1, keepdims=True) > 1, 1 - q, q); return (a[t] + (b[t] - a[t]) * q[:, :1] + (c[t] - a[t]) * q[:, 1:]).astype(F), norm(m.nrm[m.idx[t]].mean(1)).astype(F)
def thin(X, far):
    t = cKDTree(X); dead = np.zeros(len(X), bool); k = []
    for i in range(len(X)):
        if dead[i]: continue
        k.append(i); dead[t.query_ball_point(X[i], far)] = True
    return np.array(k)
def grains(P):
    S = P['sarco']; r = rng(12); o = {}
    # vesicles: thick at the bottom of the ending, where they wait at the places of release; few near the top
    X = np.concatenate([(r.random((260000, 3)) * [3.6, 3.2, 3.4] + [-2.5, -.3, -3.4]), (r.random((50000, 3)) * [2.4, 2.4, 2.4] + [2.0, -.1, -2.7])]).astype(F); d, i = nerve_i(X); ok = (d < -.085) & (X[:, 2] < -.02) & (MT(X) > .06); low = X[:, 1] - (AX[i][:, 1] - AR[i] / 1.13); p = np.clip(1.5 * np.exp(-np.maximum(-d - .1, 0) / .30) * smoothstep(1.5, .3, low) + .10 + .42 * smoothstep(1.9, .5, low), 0, 1) * (.35 + .65 * np.exp(X[:, 2] / 1.1)); X = X[ok & (r.random(len(X)) < p)]; X = X[thin(X, .066)][:7600]; o['ves'] = np.concatenate([X, r.uniform(.0245, .0315, (len(X), 1))], 1); say(f'   {len(X)} vesicles')
    def crest(q, n): d, sl, k, e, L = folds(q); return (outside(q) < .02) & (e < .16) & (e > -.09) & (q[:, 1] < y0(q) - .12) & (q[:, 2] < -.004) & (AR[nerve_i(q)[1]] > .75) & ((n * grad(nerve, q, .01)).sum(1) < -.25)
    def deep(q, n): d, sl, k, e, L = folds(q); return (outside(q) < .012) & (e > .34) & (q[:, 1] < y0(q) - .22) & (q[:, 2] < -.004) & (AR[nerve_i(q)[1]] > .75)
    X, n = on_surface(S, 26000, crest, 1); k = thin(X, .036)[:9000]; o['rec'] = np.concatenate([X[k] + n[k] * .010, n[k]], 1); say(f'   {len(k)} receptors'); X, n = on_surface(S, 9000, deep, 2); k = thin(X, .055)[:4200]; o['chan'] = np.concatenate([X[k] + n[k] * .010, n[k]], 1); say(f'   {len(k)} channels')
    # the places of release: a short dark bar opposite each fold's mouth, two rows of vesicles at it
    N = P['nerve']; X, n = on_surface(N, 60000, lambda q, n: (nerve(q) < -.030) & (q[:, 1] < 1.0) & (q[:, 2] < -.05), 3); d, sl, kk, e, L = folds(X - n * 0); near = np.abs(sl) * 0; phi_ok = sl < .0 if (sl < 0).any() else sl < np.quantile(sl, .1); X, n = X[phi_ok], n[phi_ok]; k = thin(X, .30)[:260]; o['zone'] = np.concatenate([X[k], n[k]], 1); say(f'   {len(k)} places of release')
    # the felt: short threads along the middle of the gap and down the folds
    X, n = on_surface(S, 30000, lambda q, n: (outside(q) < .012) & (q[:, 2] < -.01) & (folds(q)[3] < 1.0) & (q[:, 1] < y0(q) - .06) & ((folds(q)[3] > -.06) | (r.random(len(q)) < .25)) & (AR[nerve_i(q)[1]] > .6), 4); k = thin(X, .062)[:5200]; X, n = X[k], n[k]; t = norm(np.cross(n, r.normal(size=n.shape))).astype(F); up = np.where(folds(X)[3] < .05, .066, .030)[:, None]; a = X + n * up * r.uniform(.6, 1.3, (len(X), 1)) - t * .10; b = X + n * up * r.uniform(.6, 1.3, (len(X), 1)) + t * .10; ok = (outside(a.astype(F)) < -.004) & (outside(b.astype(F)) < -.004) & (nerve(a.astype(F)) > .01) & (nerve(b.astype(F)) > .01) & (a[:, 2] < 0) & (b[:, 2] < 0); o['felt'] = np.concatenate([a[ok], b[ok]], 1); say(f'   {ok.sum()} threads of felt')
    # the scaffold: threads that tie the crests to the fibre below
    X, n = on_surface(S, 14000, lambda q, n: (outside(q) > .035) & (q[:, 2] < -.01) & (folds(q)[3] < .75) & (folds(q)[3] > -.15), 5); k = thin(X, .135)[:2600]; X, n = X[k], n[k]; b = (X + n * r.uniform(.10, .19, (len(X), 1))).astype(F); ok = (outside(b) > .07) & (b[:, 2] < -.01); X, b = X[ok], b[ok]; d, j = cKDTree(b).query(b, k=4); E = np.array(sorted({tuple(sorted((i, int(q)))) for i in range(len(b)) for q, l in zip(j[i][1:], d[i][1:]) if l < .34})); m = ((b[E[:, 0]] + b[E[:, 1]]) / 2).astype(F); E = E[outside(m) > .05]
    o['scaf'] = np.concatenate([np.concatenate([X, b], 1), np.concatenate([b[E[:, 0]], b[E[:, 1]]], 1)]); say(f'   {len(b)} ties and {len(E)} threads of scaffold')
    # long fine threads that hold everything in its place (intermediate filaments), from there down to the fibrils
    Z = (r.random((60000, 3)) * [9.6, 3.6, 5.4] + [-4.8, -3.4, -5.45]).astype(F); Z = Z[(outside(Z) > .14) & (dom(Z, -.15) < 0)]; Z = Z[thin(Z, .34)]; d, j = cKDTree(Z).query(Z, k=5); E = np.array(sorted({tuple(sorted((i, int(q)))) for i in range(len(Z)) for q, l in zip(j[i][1:], d[i][1:]) if l < .75})); m = ((Z[E[:, 0]] + Z[E[:, 1]]) / 2).astype(F); E = E[(outside(m) > .08)]; o['desm'] = np.concatenate([Z[E[:, 0]], Z[E[:, 1]]], 1); say(f'   {len(E)} fine threads')
    X, n = on_surface(P['er'], 9000, lambda q, n: (q[:, 2] < -.01) & (ell(q, np.array([-2.35, -2.42, -.85], F), np.array([1.62, .74, 1.05], F), .10) < .62), 6); k = thin(X, .062)[:3400]; o['rib'] = np.concatenate([X[k] + n[k] * .016, n[k]], 1); o['tubu'] = P['er'].tubes; return {k: v.astype(F) for k, v in o.items()}
def homes(P, D, G):
    """A place for each of the 393 leaves: the ones of an endotype that has one lie on it, in front where one sees them; the others hang in the open."""
    gene = np.asarray(D['gene']); r = rng(9); o = np.zeros((393, 6), F); S = P['sarco']; vis = lambda q: np.exp(q[:, 2] / .75)
    def crest(q, n): e = folds(q)[3]; return ((outside(q) < .02) & (e < .12) & (e > -.09) & (q[:, 1] < y0(q) - .10)) * vis(q)
    where = {'mito': (P['mito'], lambda q, n: (q[:, 2] > -1.0) * 1. * vis(q)), 'golgi': (P['golgi'], lambda q, n: vis(q)), 'er': (P['er'], lambda q, n: vis(q) * (ell(q, np.array([-2.35, -2.42, -.85], F), np.array([1.62, .74, 1.05], F), .10) < .62)), 'endosome': (P['endo'], lambda q, n: vis(q)), 'junction': (S, crest), 'channels': (S, lambda q, n: (outside(q) < .02) * (folds(q)[3] > .3) * (q[:, 1] < y0(q) - .22) * vis(q)), 'lamina': (S, lambda q, n: (outside(q) < .02) * (folds(q)[3] < .7) * (q[:, 1] < y0(q) + .02) * vis(q)), 'scaffold': (S, lambda q, n: (outside(q) > .03) * (folds(q)[3] < .8) * vis(q))}
    for e in D['endo']:
        ix = np.where(gene == e['id'])[0]; k = len(ix); pl = e['place']
        if pl == 'vesicles': X = G['ves']; w = np.exp(X[:, 2] / .5) * (X[:, 0] < 1.6); X = X[r.choice(len(X), 60 * k, p=w / w.sum()), :3]; n = np.tile(np.array([0, .3, 1.], F), (len(X), 1))
        elif pl: X, n = on_surface(where[pl][0], 60 * k, where[pl][1], 20 + e['id'])
        else: c = {0: (-3.9, 3.3, -1.2), 4: (2.6, 3.4, -1.0), 7: (4.6, 2.2, -.3)}[e['id']]; X = np.array(c) + r.normal(size=(60 * k, 3)) * [.50, .36, .40]; n = np.tile(np.array([0, .4, 1.], F), (len(X), 1))
        pick = [0]; dm = np.linalg.norm(X - X[0], axis=1)
        for _ in range(k - 1): j = int(np.argmax(np.minimum(dm, .5) + .1 * r.random(len(X)))); pick.append(j); dm = np.minimum(dm, np.linalg.norm(X - X[j], axis=1))
        n2 = norm(n[pick] * .7 + np.array([0, .15, .8], F)); o[ix] = np.concatenate([X[pick] + n2 * .07, n2], 1)
    return o

if __name__ == '__main__':
    P = {k: cached(k, f) for k, f in (('sarco', make_sarco), ('nerve', make_nerve), ('cap', make_cap), ('nuclei', make_nuclei), ('mito', make_mito), ('golgi', make_golgi), ('er', make_er), ('endo', make_endo), ('myelin', make_myelin))}; P['fibrils'], P['lace'] = cached('fibrils', make_fibrils); G = cached('grains', lambda: grains(P)); D = json.load(open(DATA)); HM = cached('homes', lambda: homes(P, D, G))
    def lit():
        ks = sorted(P, key=lambda k: -P[k].tris); sc = Scene(list(P.values())); R = 40 if Q else 96; o = {}
        for k in ks: say('light', k, P[k].tris); m = bake(P[k], sc, KEY, rays=R, reach=1.5, thick=.10, eps=.004, key_rays=12 if Q else 32, soft=.16); [even(m, q) for q in ('ao', 'sky', 'key', 'thin')]; o[k] = seen(m, sc, 40 if Q else 96)
        def pts(X, n, off): q = Mesh(X + n * off, np.zeros((0, 3), int), n); bake(q, sc, KEY, rays=48, reach=1.2, key_rays=8, eps=.004); return np.stack([q.at['ao'], q.at['key']], 1)
        front = lambda X: np.tile(np.array([0, .35, .94], F), (len(X), 1)); o['L'] = {'ves': pts(G['ves'][:, :3], front(G['ves']), .03), **{k: pts(G[k][:, :3], G[k][:, 3:6], .01) for k in ('rec', 'chan', 'rib', 'zone')}}; return o
    if arg('--only'): AGAIN.append('lit')
    L = cached('lit', lit); q8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8); names = [k for k in P]
    for k in names: say(f'   {k}: {L[k].tris}'); L[k].pos = L[k].pos * W
    fr = 1.55; q16 = lambda a: np.round(np.clip(a * W / fr, -1, 1) * 32767).astype(np.int16); more = {'ves': G['ves'].astype(F) * W, 'home': np.concatenate([HM[:, :3] * W, HM[:, 3:]], 1).astype(F)}
    for k in ('rec', 'chan', 'rib', 'zone'): more[k] = q16(G[k][:, :3]); more[k + 'N'] = np.round(G[k][:, 3:6] * 127).astype(np.int8)
    for k in ('ves', 'rec', 'chan', 'rib', 'zone'): more[k + 'L'] = q8(L['L'][k])
    for k in ('felt', 'scaf', 'desm', 'tubu'): more[k] = q16(G[k])
    say('all', sum(L[k].tris for k in names)); pack(OUT, {k: L[k] for k in names}, {'W': W, 'gap': float(GAP)}, more, frame=fr)
