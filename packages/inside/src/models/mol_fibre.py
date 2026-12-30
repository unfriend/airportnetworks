"""DNA on its spools (sets/mol_fibre.js, data/mol_fibre.bin): the thread that is copied (mol_gene.py) goes on to both sides, straight, onto a spool, off it, straight again. Measured: the spool, its eight
proteins with their tails and the 147 letters round it (1KX5). Ours: how the spools lie: each hangs where its thread leads, the stretches between them 20 to 70 letters long and a little bent, no spool
in another's place: a loose row across the clear pocket the gene lies in (lv_nuc.py), as where genes are read, closer where it runs into the thick of it on both sides (Ricci and others, Cell 2015). Lengths nm, the frame of mol_gene.py."""
from mol_gene import *
HIST = {'A': 'H3', 'E': 'H3', 'B': 'H4', 'F': 'H4', 'C': 'H2A', 'G': 'H2A', 'D': 'H2B', 'H': 'H2B'}; TONE = {'H3': '#6a5cb4', 'H4': '#7c6cc4', 'H2A': '#6354a8', 'H2B': '#7363bc'}
def around(NU):
    """the spool in its own frame, z its axis: its letters' frames on both strands, the frames of the first and the last pair, the turn and the middle that bring the measured atoms there"""
    st = entry('1kx5'); Fr = Frames(NU); F0, F1 = ({n: (Fr.of(k, A), k) for n, k, A in residues(st, ch)} for ch in 'IJ'); P = {n: pair_frame(F0[n][0][0], F1[-n][0][0]) for n in F0 if -n in F1}; ks = sorted(P); C = np.array([P[n][1] for n in ks]); c = C.mean(0); ax = np.linalg.svd(C - c)[2][2]
    # (the axis and the middle on it from which every letter is equally far: the mean of 1.65 turns is not their middle)
    from scipy.optimize import least_squares; b0, b1 = np.linalg.svd(C - c)[2][:2]; ring = lambda v: (lambda a, m: np.linalg.norm(np.cross(C - m, a), axis=1))(norm(ax + b0 * v[0] + b1 * v[1]), c + b0 * v[2] + b1 * v[3]); v = least_squares(lambda v: (lambda r: r - r.mean())(ring(v)), np.zeros(4)).x; c = c + b0 * v[2] + b1 * v[3]; ax = norm(ax + b0 * v[0] + b1 * v[1]); c = c + ax * ((C - c) @ ax).mean()
    e1 = norm(np.cross(ax, [.3, .5, .8])); M = np.stack([e1, np.cross(ax, e1), ax]); Q = (C - c) @ M.T; a = np.unwrap(np.arctan2(Q[:, 1], Q[:, 0])); s = np.polyfit(a, Q[:, 2], 1)[0]
    say('spool: letters', len(ks), 'turns', round(abs(a[-1] - a[0]) / 2 / np.pi, 2), 'left-handed' if s < 0 else 'RIGHT-handed', 'radius', round(float(np.hypot(Q[:, 0], Q[:, 1]).mean()), 2), 'pitch', round(abs(s) * 2 * np.pi, 2)); mv = lambda f: (M @ f[0], M @ (f[1] - c)); return st, [{n: ([mv(x) for x in f], k) for n, (f, k) in S.items()} for S in (F0, F1)], mv(P[ks[0]]), mv(P[ks[-1]]), M, c
TAIL = {'H3': [(-9, 38)], 'H4': [(-9, 21)], 'H2A': [(-9, 13), (119, 140)], 'H2B': [(-9, 26)]}
def lobes(st, M, c, h, s, iso, tail, tris):
    """the eight proteins under one skin with a seam where two meet; which corner is whose; their matter spread by s nm, the tails counted tail times (else they would go). (One skin, not eight in one another: nothing hidden is drawn, and fewer corners keep its form)"""
    f = []
    for ch in 'ABCDEFGH': X, R, _, S, *_ = atoms(st, [ch]); f.append(Soft((X - c) @ M.T, R, np.where(np.any([(S >= a) & (S <= b) for a, b in TAIL[HIST[ch]]], 0), tail, 1.), h, s, iso))
    lo = np.min([q.lo for q in f], 0); hi = np.max([q.hi for q in f], 0); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[k] + h * np.arange(n[k]) for k in range(3)]; G = np.full(n, 1., np.float32); W = np.zeros(n, np.int8)
    for i, q in enumerate(f):
        a = np.round((q.lo - lo) / h).astype(int); g = q.G; sl = tuple(slice(a[k], min(n[k], a[k] + g.shape[k])) for k in range(3)); g = g[tuple(slice(0, x.stop - x.start) for x in sl)]; near = g < G[sl]; G[sl] = np.where(near, g, G[sl]); W[sl] = np.where(near, i, W[sl])
    m = pieces(skinned(G, lo, h), 400); k = np.round((m.pos - m.nrm * h * .6 - lo) / h).astype(int); who = W[tuple(np.clip(k, 0, n - 1).T)]; T = np.array([lin(TONE[HIST[ch]]) for ch in 'ABCDEFGH']); c4 = T[who]
    e = np.concatenate([m.idx[:, [0, 1]], m.idx[:, [1, 2]], m.idx[:, [2, 0]]]); seam = np.zeros(len(m.pos)); np.maximum.at(seam, e[:, 0], (who[e[:, 0]] != who[e[:, 1]]).astype(float)); m.set(col=c4 * (1 - .35 * seam)[:, None]); return lean(m, tris)
GROOVE = '#8f7458'
MATE = dict(A='T', T='A', G='C', C='G')
def rope(fr, n, fat=1., seq=None, bump=0., pale=0.):
    """DNA from further off, along the frames of its pairs (z on, x to the wide groove): two pale ridges and between them the two grooves with the letters' own colours (seq: one a frame, whole numbers the pair's), dim.
    bump: how far each letter's phosphate stands out of its ridge; pale: how much of all this has run together"""
    a = 2 * np.pi * np.arange(n) / n; ba = np.radians(112.); g = np.maximum(np.exp(-((np.angle(np.exp(1j * (a - ba)))) / .62) ** 2), np.exp(-((np.angle(np.exp(1j * (a + ba)))) / .62) ** 2)); r0 = .66 + .34 * g + .10 * (np.cos(a) < -.6); P, N, K = [], [], []; own = smoothstep(-.35, .35, np.sin(a))[:, None]; mean = lerp(lin(CREAM), lin(GROOVE), .48)
    for i, (R, t) in enumerate(fr):
        r = (r0 + g * bump * (1 if i % 2 else -1)) * fat if pale < 1 else .93 + 0 * a; q = np.stack([r * np.cos(a), r * np.sin(a), 0 * a], 1) @ R.T + t; P.append(q); N.append(np.stack([np.cos(a), np.sin(a), 0 * a], 1) @ R.T); k = seq[i] if seq is not None else None
        deep = lin(GROOVE) * .9 if k is None else (own * k[0] + (1 - own) * k[1]) * .40 + lin(GROOVE) * .36; K.append(lerp(deep + (lin(CREAM) - deep) * smoothstep(.25, .8, g)[:, None], mean, pale))
    I = [[j * n + x, j * n + (x + 1) % n, (j + 1) * n + x] for j in range(len(fr) - 1) for x in range(n)] + [[j * n + (x + 1) % n, (j + 1) * n + (x + 1) % n, (j + 1) * n + x] for j in range(len(fr) - 1) for x in range(n)]; m = Mesh(np.concatenate(P), np.array(I), np.concatenate(N)); m.set(col=np.concatenate(K).astype(F)); return m
def balls8(st, M, c, lev):
    """the eight proteins as eight plain lumps"""
    ms = []
    for ch in 'ABCDEFGH': X, *_ = atoms(st, [ch]); X = (X - c) @ M.T; k = np.linalg.norm(X - X.mean(0), axis=1); X = X[k < np.percentile(k, 78)]; o = X.mean(0); U, S, V = np.linalg.svd(X - o, full_matrices=False); s = S / np.sqrt(len(X)) * 1.95; b = ball(lev); q = Mesh(o + (b.pos * s) @ V, b.idx if np.linalg.det(V) > 0 else b.idx[:, ::-1], norm((b.pos / s) @ V)); q.set(col=np.broadcast_to(lin(TONE[HIST[ch]]), q.pos.shape).astype(F).copy()); ms.append(q)
    return ms

# ------------------------------------------------------------------- how it lies --
@numba.njit(cache=True)
def _rot(ax, a):
    c, s = np.cos(a), np.sin(a); x, y, z = ax; return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])
@numba.njit(cache=True)
def _five(R, t, bx, by, rise, twist):
    """five letters on, the way bending by bx, by (radians) in a frame that does not turn with the thread"""
    ez = np.array([0., 0., 1.]); return R @ _rot(ez, 5 * twist), t + R[:, 2] * (5 * rise)
@numba.njit(cache=True)
def _try(R, t, n, ang, b, rise, twist, A, pts):
    """n fives from (R, t), bent by b in all towards ang (a direction square to the way at the start); the spool's frame at its end (A: from its way in to its middle); pts: the way"""
    d = np.cos(ang) * R[:, 0] + np.sin(ang) * R[:, 1]; ax = np.array([R[1, 2] * d[2] - R[2, 2] * d[1], R[2, 2] * d[0] - R[0, 2] * d[2], R[0, 2] * d[1] - R[1, 2] * d[0]]); B = _rot(ax, b / n); T = _rot(np.array([0., 0., 1.]), 5 * twist); Q, p = R.copy(), t.copy()
    for i in range(n): Q = B @ Q; pts[i] = p; p = p + Q[:, 2] * (5 * rise); Q = Q @ T
    pts[n] = p; return Q, p, Q @ A[:3, :3], p + Q @ A[:3, 3]
@numba.njit(cache=True)
def _next(R, t, A, goal, S, nS, L, nL, rnd, lo, hi, bmax, rise, twist, ray, open_, face, fw, Eo, on):
    best, out = 1e18, (0, 0., 0.); pts = np.zeros((40, 3))
    for k in range(len(rnd)):
        n = lo + int(rnd[k, 0] * (hi - lo + 1)); ang = rnd[k, 1] * 6.2832; b = rnd[k, 2] ** 1.5 * bmax * min(1., n / 8); Q, p, Rn, c = _try(R, t, n, ang, b, rise, twist, A, pts); ok = 0.
        for i in range(nS):
            d2 = (c[0] - S[i, 0]) ** 2 + (c[1] - S[i, 1]) ** 2 + (c[2] - S[i, 2]) ** 2
            if d2 < 134.: ok += 134. - d2
            if i < nS - 1:
                for j in range(1, n + 1, 2):
                    e2 = (pts[j, 0] - S[i, 0]) ** 2 + (pts[j, 1] - S[i, 1]) ** 2 + (pts[j, 2] - S[i, 2]) ** 2
                    if e2 < 48.: ok += 3 * (48. - e2)
        for i in range(nL - 6):
            d2 = (c[0] - L[i, 0]) ** 2 + (c[1] - L[i, 1]) ** 2 + (c[2] - L[i, 2]) ** 2
            if d2 < 50.: ok += 3 * (50. - d2)
        h = c @ ray; r2 = np.sqrt(max(c @ c - h * h, 0.))
        if h > 0 and r2 < 9 + h * open_: ok += 40 * (9 + h * open_ - r2)
        if c @ c < 260.: ok += 300.
        if fw > 0: ok += fw * abs(abs(Rn[0, 2] * ray[0] + Rn[1, 2] * ray[1] + Rn[2, 2] * ray[2]) - face)
        X = Rn @ Eo[:3, :3]; q = c + Rn @ Eo[:3, 3]; g = on - q; w = np.sqrt((g ** 2).sum()) + 1e-6; ok += 9. * (1. - (g[0] * X[0, 2] + g[1] * X[1, 2] + g[2] * X[2, 2]) / w)     # (and off it the thread goes on towards the next)
        s = ok * 4 + np.sqrt((c[0] - goal[0]) ** 2 + (c[1] - goal[1]) ** 2 + (c[2] - goal[2]) ** 2) + b * 4
        if s < best: best = s; out = (n, ang, b)
    return best, out
RAY = norm(seat(1.))
def chain(R, t, A, E, side, u, out, S, L, r, tries=14000):
    """a thread of spools from (R, t) on to one side (1 right, -1 left) till it is out nm away: each some 25 nm further than the last, near the line u (how high in the picture at so many nm out), off it the thread leads on.
    S, L: what stands already, grown. Gives [spools (R, c)], [fives (R, t)]"""
    spools, fives = [], []; Ai = np.eye(4); Ai[:3, :3] = A[0]; Ai[:3, 3] = A[1]; Eo = np.eye(4); Eo[:3, :3] = E[0]; Eo[:3, 3] = E[1]; x = side * (SEE.T @ t)[0] - 4; i = 0
    while x < out and i < 24:
        a, b_ = (SEE @ np.array(spot_(side, i + k, x + 25 * (k + 1), u), float) for k in (0, 1)); far = x > 185; bad, (n, ang, b) = _next(R, t, Ai, a, S['p'], S['n'], L['p'], L['n'], r.random((tries, 3)), 5 if far else 8, 14 if far else 22, np.radians(120), RISE, TWIST, RAY, .30, [.62, .5, .74][i % 3], 0. if far else 16., Eo, b_); d = np.cos(ang) * R[:, 0] + np.sin(ang) * R[:, 1]; B = _rot(np.cross(R[:, 2], d), b / n); T = _rot(np.array([0., 0., 1.]), 5 * TWIST)
        for _ in range(n): R = B @ R; fives.append((R.copy(), t.copy())); L['p'][L['n']] = t; L['n'] += 1; t = t + R[:, 2] * 5 * RISE; R = R @ T
        c = t + R @ A[1]; Rn = R @ A[0]; spools.append((Rn, c)); S['p'][S['n']] = c; S['n'] += 1; R, t = Rn @ E[0], c + Rn @ E[1]; x = max(x + 5, side * (SEE.T @ c)[0]); i += 1; say('spool at', (SEE.T @ c).round(0).tolist(), 'face', round(abs(float(Rn[:, 2] @ RAY)), 2), 'fives', n, 'off', round(float(bad), 1))
    return spools, fives
def spot_(side, i, x, u): h = 9 + 4 * np.sin(1.9 * i + side); v = u(x) + 9 * (-1) ** i; return side * x, v, max((h - v * PIC[1, 1]) / PIC[1, 2], -9 * i - 6)
def rows(L): return np.array([np.r_[t, quat(R)] for R, t in L], F)
def lay(NU):
    """the thread of the gene and those round it: [[spools], [fives], how deep in the dark] each"""
    _, _, (Ri, ti), (Ro, to), _, _ = around(NU); Z = Rot.from_rotvec([0, 0, TWIST]).as_matrix(); up1 = np.array([0, 0, RISE])
    # (from the thread's running frame, a letter on, to the spool's; from the spool's to the letter after it)
    A = (Ri.T, -Ri.T @ ti); E = (Ro @ Z, to + Ro[:, 2] * RISE); ends = json.load(open(os.path.join(WORK, 'ends.json'))); S = {'p': np.zeros((40000, 3)), 'n': 0}; R3 = rim(S); L = {'p': np.zeros((120000, 3)), 'n': 0}; r = rng(11)
    f = lambda k, flip: (np.array(ends[k][0]) @ (FLIP if flip else np.eye(3)), np.array(ends[k][1])); go = lambda R, t: (R @ Z, t + R[:, 2] * RISE); Rd, td = go(*f('down', True)); Ru, tu = go(*f('up', False))
    for p in np.linspace(0, 1, 30): L['p'][L['n']] = td * p; L['n'] += 1; L['p'][L['n']] = tu * p; L['n'] += 1
    say('arms end at', (SEE.T @ tu).round(1), (SEE.T @ td).round(1)); out = [[*chain(Ru, tu, A, E, 1, UP, 250, S, L, r), 0], [*chain(Rd, td, A, E, -1, DOWN, 250, S, L, r), 0]]; say('the near thread:', sum(len(o[0]) for o in out), 'spools,', sum(len(o[1]) for o in out), 'fives'); return out, S, L, A, E, R3
LEAN = np.radians(32); CUTF = Rot.from_euler('x', -LEAN).as_matrix(); PIC = CUTF @ SEE      # (how this frame lies in the cut's, src/wings/liver.js LOOK; the picture's right, up and out in the cut's)
UP = lambda x: 20 + 34 * np.sin(x / 95) - .10 * x      # (across the clear pocket in slow waves, a few nm over the cut's own height)
DOWN = lambda x: 24 + 30 * np.sin(x / 80 + .3) - .16 * x
def rim(S):
    """the spools of the nucleus's own thread (lv_nuc.py) that stand round the clear pocket, where one sees them, for the quick look; all near ones to S, that nothing of ours goes through them (they are drawn by the cut's own picture)"""
    z = np.load(os.path.join(os.environ['LV_WORK'], 'spools.npz')); X, A, C = z['X'] * 1000., z['A'].astype(float), z['C']; near = np.flatnonzero((np.hypot(X[:, 0], X[:, 2]) < 330) & (X[:, 1] > -75)); T = cKDTree(X[near])
    top = np.array([i for i in near if np.hypot(X[i, 0], X[i, 2]) < 300 and len([j for j in T.query_ball_point(X[i] + [0, 9.5, 0], 7.2) if near[j] != i]) < 2]); r = rng(8); sp, fv = [], []; say('round the pocket', len(near), 'on top', len(top)); on = set(top.tolist())
    for i in top:
        a = A[i] / np.linalg.norm(A[i]); e = norm(np.cross(a, r.normal(size=3))); sp.append((CUTF.T @ np.stack([e, np.cross(a, e), a], 1), CUTF.T @ X[i]))
        if i + 1 < len(X) and C[i + 1] == C[i] and i + 1 in on:
            d = X[i + 1] - X[i]; l = np.linalg.norm(d); d = d / l; e = norm(np.cross(d, r.normal(size=3))); m = int((l - 9.0) / (5 * RISE))
            for k in range(m): fv.append((CUTF.T @ np.stack([e, np.cross(d, e), d], 1), CUTF.T @ (X[i] + d * (l / 2 + (k - m / 2) * 5 * RISE))))
    q = X[near[X[near, 1] > -40]] @ CUTF; S['p'][:len(q)] = q; S['n'] = len(q); return sp, fv
def deep(out, S):
    """how far each stands in the others' shade: what lies between it and the light, 0 to 1"""
    C = np.concatenate([np.array([c for _, c in o[0]]) for o in out]); T = cKDTree(C); k = KEY
    def f(p, own): i = T.query_ball_point(p + k * 16, 17); d = C[i] - p; d = d[(d ** 2).sum(1) > own]; return min(1., len(d) / 7)
    return [[np.array([f(c, 30) for _, c in o[0]]), np.array([f(t, 60) for _, t in o[1]])] for o in out]
def only(m): q = Mesh(m.pos, m.idx, m.nrm); q.at = {'col': m.at['col']}; return q
def spools(NU, whole):
    """the spool, the finest first; every one with its shade worked out"""
    st, Ls, _, _, M, c = around(NU); F0, F1 = Ls; ks = sorted(n for n in F0 if -n in F1); fr = [pair_frame(F0[n][0][0], F1[-n][0][0]) for n in ks]; SQ = [(lin(BASE[F0[n][1]]), lin(BASE[F1[-n][1]])) for n in ks]; out = []
    def done(ms, rays, cut):
        sc = Scene([only(m) for m in ms])
        if cut: ms = [seen(m, sc, rays=32) for m in ms]
        for m in ms: m.at = {'col': m.at['col']}; bake(m, sc, (0, 1, 0), rays=rays, reach=2.6, eps=.04, key_rays=1); even(m, 'ao')
        o = join(ms); o.at = {k: o.at[k] for k in ('col', 'ao')}; o.at['ao'] = np.clip(o.at['ao'] * 1.25, 0, 1).astype(F); o.at['key'] = (.35 + .65 * smoothstep(.15, .7, o.at['ao'])).astype(F); o.at['rough'] = np.full(len(o.pos), .6, F); out.append(o); say('spool', o.tris)
    def thread(k, n, **o):
        x = np.linspace(0, len(fr) - 1, int(round((len(fr) - 1) / k)) + 1); w = max(.5, k / 2); sq = [tuple(np.mean([SQ[i][e] for i in range(len(SQ)) if abs(i - v) <= w], 0) for e in (0, 1)) for v in x]; return rope([mix_frame(fr, min(v, len(fr) - 1.001)) for v in x], n, seq=sq, **o)
    done([thread(.5, 12, bump=.05, fat=.97), lobes(st, M, c, .10, .27, .43, 2.0, 5200)], 64, True); done([thread(1.2, 9, fat=.96), lobes(st, M, c, .14, .42, .42, 1.7, 2300)], 48, True); done([thread(3.1, 6, fat=.95), *balls8(st, M, c, 1)], 48, True); plain = []
    for x in np.linspace(0, len(fr) - 1.001, 23): R, t = mix_frame(fr, x); o = norm(np.array([t[0], t[1], 0])); z = R[:, 2]; o = norm(o - z * (o @ z)); plain.append((np.stack([o, np.cross(z, o), z], 1), t))
    done([rope(plain, 4, pale=1.), *balls8(st, M, c, 0)], 32, True); return out     # (from so far off its twist is less than a pixel)
def mix_frame(fr, x): i = min(len(fr) - 2, int(x)); u = x - i; (Ra, ta), (Rb, tb) = fr[i], fr[i + 1]; return Slerp([0, 1], Rot.from_matrix(np.stack([Ra, Rb])))(u).as_matrix(), ta + (tb - ta) * u
def fives(whole):
    bp = [(Rot.from_rotvec([0, 0, i * TWIST]).as_matrix(), np.array([0, 0, i * RISE])) for i in range(-6, 12)]; r = rng(5); sq = ['ATGC'[r.integers(4)] for _ in bp]; two = lambda t, a, b: [fewer(laid(whole[k], [(R @ q, p)] * 3), t, err=.6) for (R, p), k0 in list(zip(bp, sq))[a:b] for q, k in ((np.eye(3), k0), (FLIP, MATE[k0]))]; sc = Scene(two(200, 0, 18)); out = []
    for t in (110, 36):
        ms = two(t, 6, 11)
        for m in ms: m.at = {'col': m.at['col']}; bake(m, sc, (0, 1, 0), rays=64, reach=1.2, eps=.02, key_rays=1)
        o = join(ms); o.at = {'col': o.at['col'], 'ao': np.clip(o.at['ao'] * 1.3, 0, 1).astype(F)}; out.append(o)
    for n, k in ((10, 4), (6, 2)): m = rope([(Rot.from_rotvec([0, 0, j / k * 5 * TWIST]).as_matrix(), np.array([0, 0, j / k * 5 * RISE])) for j in range(k + 1)], n, seq=[(lin(BASE[b]), lin(BASE[MATE[b]])) for b in 'GATCAG'[:k + 1]], pale=0 if k > 2 else .3); e = np.linalg.norm(m.pos[:, :2], axis=1); m.at = {'col': m.at['col'], 'ao': (smoothstep(.6, .98, e) * .45 + .55).astype(F)}; out.append(m)
    for o in out: o.at['key'] = (.4 + .6 * smoothstep(.2, .7, o.at['ao'])).astype(F); o.at['rough'] = np.full(len(o.pos), .55, F)
    return out
def dots(path, out, unit, size=(960, 600), eye=None):
    """how they lie, as discs: a quick look, as a headset's wearer sees it, level"""
    from PIL import Image, ImageDraw
    im = Image.new('RGB', size, (12, 16, 30)); d = ImageDraw.Draw(im); e = seat(unit) if eye is None else eye; f = size[0] / 2; Q = []
    for sp, fv, dark in out: Q += [(R, c, dark, 1) for R, c in sp] + [(None, (t + R[:, 2] * .8), dark, 0) for R, t in fv]
    Q.append((None, np.zeros(3), 0, 2)); Q.sort(key=lambda q: q[1][2])
    for R, c, dark, k in Q:
        v = c - e
        if v[2] > -.3 * unit: continue
        g = f / -v[2]; x, y = size[0] / 2 + v[0] * g, size[1] / 2 - v[1] * g; rad = (7.5 if k == 2 else 5.4 if k else 1.) * g; far = np.exp(-max(0, np.linalg.norm(v) / unit - 3.4) * .16) * (1 - .6 * dark); q = lambda *c: tuple(int(a * far + b * (1 - far)) for a, b in zip(c, (12, 16, 30)))
        if k == 1:
            n = R[:, 2]; w = abs(n @ norm(v)); a = np.arctan2(-n[1], n[0]); P = [(x + rad * (np.cos(t) * w * np.cos(a) - np.sin(t) * np.sin(a)), y + rad * (np.cos(t) * w * np.sin(a) + np.sin(t) * np.cos(a))) for t in np.linspace(0, 6.28, 18)]; d.polygon(P, fill=q(150, 120, 170), outline=q(235, 220, 190))
        else: d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=q(80, 160, 180) if k else q(235, 220, 190))
    im.save(path)
if __name__ == '__main__':
    args = sys.argv[1:]; NU = nucleotide(); out, S, L, A, E, R3 = lay(NU)
    if 'dots' in args:
        for lw in (-8.1, -7.5, -7.0): dots(os.path.join(os.environ.get('MOL_LOOK', WORK), f'd{lw}.jpg'), out + [[*R3, .5]], 10 ** (lw + 9))
        sys.exit()
    _, whole = letters(NU, 560); say('letters'); W = spools(NU, whole); V = fives(whole); D = deep(out, S)
    a = np.concatenate([np.c_[rows(o[0]), np.minimum(1, o[2] + .45 * d[0])] for o, d in zip(out, D)]).astype(F); b = np.concatenate([np.c_[rows(o[1]), np.minimum(1, o[2] + .45 * d[1])] for o, d in zip(out, D)]).astype(F)
    film(data_file(__file__, 'mol_fibre'), meshes={'spool': W, 'five': V}, arrays={'spools': a, 'fives': b}, meta={'name': named(a[:, :3] + [0, 6.5, 0], 36, (4, 26), (-14, 10)), 'from': 'PDB 1KX5, 355D (CC0)'}); say('done')
    if 'look' in args:
        T = [W[0].moved(np.eye(3), (0, 0, 0)), W[1].moved(np.eye(3), (13, 0, 0)), W[2].moved(np.eye(3), (26, 0, 0)), W[3].moved(np.eye(3), (39, 0, 0))]; tip = Rot.from_euler('x', -62, degrees=True).as_matrix(); T += [w.moved(tip, (13 * i, -10, 0)) for i, w in enumerate(W)] + [v.moved(Rot.from_euler('y', 90, degrees=True).as_matrix(), (13 * i + k * 5 * RISE, 8, 0)) for i, v in enumerate(V) for k in (0,)]
        picture(os.path.join(os.environ.get('MOL_LOOK', WORK), 's_lods.jpg'), T, (19.5, 0, 36), at=(19.5, 0, 0), fov=62, size=(1600, 800), ss=2)
