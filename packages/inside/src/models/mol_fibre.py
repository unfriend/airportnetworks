"""DNA on its spools (sets/mol_fibre.js, data/mol_fibre.bin): the thread that is copied (mol_gene.py) goes on to both sides, straight, onto a spool, off it, straight again. Measured: the spool, its eight
proteins with their tails and the 147 letters round it (1KX5). Ours: how the spools lie: each hangs where its thread leads, the stretches between them 20 to 80 letters long and a little bent, no spool
in another's place, in loose groups with bare stretches between (as in cells: Ricci and others, Cell 2015). Lengths nm, the frame of mol_gene.py."""
from mol_gene import *
HIST = {'A': 'H3', 'E': 'H3', 'B': 'H4', 'F': 'H4', 'C': 'H2A', 'G': 'H2A', 'D': 'H2B', 'H': 'H2B'}; TONE = {'H3': '#6f86b8', 'H4': '#5f9aa6', 'H2A': '#b0788f', 'H2B': '#8d74a8'}; IVORY = '#dcc7a2'
def spool(whole, NU):
    """the spool in its own frame: z its axis, the thread's way in and out as frames of a pair of letters. Meshes, the finest first"""
    st = entry('1kx5'); Fr = Frames(NU); I = residues(st, 'I'); J = {n: (k, A) for n, k, A in residues(st, 'J')}; ns = [n for n, _, _ in I]; F0 = {n: (Fr.of(k, A), k) for n, k, A in I}; F1 = {n: (Fr.of(k, A), k) for n, (k, A) in J.items()}
    P = {n: pair_frame(F0[n][0][0], F1[-n][0][0]) for n in ns if -n in F1}; C = np.array([P[n][1] for n in sorted(P)]); c = C.mean(0); ax = np.linalg.svd(C - c)[2][2]; e1 = norm(np.cross(ax, [.3, .5, .8])); e2 = np.cross(ax, e1); M = np.stack([e1, e2, ax]); Q = (C - c) @ M.T; a = np.unwrap(np.arctan2(Q[:, 1], Q[:, 0])); s = np.polyfit(a, Q[:, 2], 1)[0]
    say('spool: turns', round(abs(a[-1] - a[0]) / 2 / np.pi, 2), 'left-handed' if s < 0 else 'RIGHT-handed', 'radius', round(float(np.hypot(Q[:, 0], Q[:, 1]).mean()), 2), 'pitch', round(abs(s) * 2 * np.pi, 2)); mv = lambda f: (M @ f[0], M @ (f[1] - c)); ks = sorted(P); ends = mv(P[ks[0]]), mv(P[ks[-1]])
    dna = []
    for S in (F0, F1):
        for n, (f, k) in S.items(): m = laid(whole[k], [mv(x) for x in f]); dna.append(m)
    out = {}; prot = []
    for lev, (h, B, g) in enumerate(((.06, 1.25, .02), (.11, .9, .04), (.2, .7, .06))):
        ms = []
        for ch in 'ABCDEFGH':
            X, R, _, A, _, _ = atoms(st, [ch]); X = (X - c) @ M.T; f = Cloud(X, R, h, B=B, grow=g, pad=.5); m = pieces(skinned(f.G, f.lo, h), 60); d = np.linalg.norm(X[:, None, :2].reshape(-1, 2), axis=1); t = lin(TONE[HIST[ch]]); m.set(col=np.broadcast_to(t, m.pos.shape).astype(F).copy()); ms.append(m)
        prot.append(ms)
    return ends, dna, prot, (st, c, M)
def coarse_dna(dna, h, B, grow, tris):
    """the thread on the spool for further off: one soft skin round it, its grooves kept, warm in them"""
    V = np.concatenate([m.pos[::7] for m in dna]); col = np.concatenate([m.at['col'][::7] for m in dna]); f = Cloud(V, np.full(len(V), .13), h, B=B, grow=grow, pad=.4); m = pieces(skinned(f.G, f.lo, h), 200); i = cKDTree(V).query(m.pos, k=30)[1]; m.set(col=col[i].mean(1)); return fewer(m, tris, err=.4)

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
def _next(R, t, A, goal, S, nS, L, nL, rnd, lo, hi, bmax, rise, twist, ray, open_):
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
        s = ok * 4 + np.sqrt((c[0] - goal[0]) ** 2 + (c[1] - goal[1]) ** 2 + (c[2] - goal[2]) ** 2) + b * 4
        if s < best: best = s; out = (n, ang, b)
    return best, out
RAY = norm(seat(1.))
def chain(R, t, A, E, way, count, S, L, r, tries=400, step=8.5, near=0.):
    """a thread of count spools from (R, t) along way (points it leans towards), in groups; S, L: what stands already, grown. Gives [spools (R, c)], [fives (R, t)]"""
    from scipy.interpolate import CubicSpline
    W = np.vstack([t[None], np.array(way, float)]); q = np.r_[0, np.cumsum(np.linalg.norm(np.diff(W, axis=0), axis=1))]; cs = CubicSpline(q, W); at, left = 14., 0; spools, fives = [], []; Ai = np.eye(4); Ai[:3, :3] = A[0]; Ai[:3, 3] = A[1]
    for i in range(count):
        jump = left == 0
        if jump: left = int(r.integers(4, 9)); at += step * 2.2 if i else 0
        left -= 1; at += step * .55
        if at > q[-1]: break
        goal = cs(at); bad, (n, ang, b) = _next(R, t, Ai, goal, S['p'], S['n'], L['p'], L['n'], r.random((tries, 3)), 9 if jump and i else 4, 18 if jump else 12, np.radians(85), RISE, TWIST, RAY, .36); pts = np.zeros((40, 3)); d = np.cos(ang) * R[:, 0] + np.sin(ang) * R[:, 1]; B = _rot(np.cross(R[:, 2], d), b / n); T = _rot(np.array([0., 0., 1.]), 5 * TWIST)
        for _ in range(n): R = B @ R; fives.append((R.copy(), t.copy())); L['p'][L['n']] = t; L['n'] += 1; t = t + R[:, 2] * 5 * RISE; R = R @ T
        c = t + R @ A[1]; Rn = R @ A[0]; spools.append((Rn, c)); S['p'][S['n']] = c; S['n'] += 1; R, t = Rn @ E[0], c + Rn @ E[1]
    return spools, fives
def pack(L): return np.array([np.r_[t, quat(R)] for R, t in L], F)
if __name__ == '__main__':
    args = sys.argv[1:]; NU = nucleotide(); lets, whole = letters(NU, 560)
    for k in whole: whole[k] = fewer(whole[k], 360)
    (Ein, Eout), dna, prot, _ = spool(whole, NU); say('one spool: atoms and letters')
    # its way in, seen from the thread: the thread's running frame to the spool's; its way out a letter on
    Ri, ti = Ein; A = (Ri.T, -Ri.T @ ti); Ro, to = Eout; Z = Rot.from_rotvec([0, 0, TWIST]).as_matrix(); A0 = (Z @ A[0], Z @ A[1] + np.array([0, 0, RISE])); E = (Ro @ Z, to + Ro[:, 2] * RISE)
    ends = json.load(open(os.path.join(WORK, 'ends.json'))); S = {'p': np.zeros((9000, 3)), 'n': 0}; L = {'p': np.zeros((120000, 3)), 'n': 0}; r = rng(11)
    f = lambda k, flip: (np.array(ends[k][0]) @ (FLIP if flip else np.eye(3)), np.array(ends[k][1])); Rd, td = f('down', True); Ru, tu = f('up', False); td = td + Rd[:, 2] * RISE; Rd = Rd @ Z; tu = tu + Ru[:, 2] * RISE; Ru = Ru @ Z
    for p in np.linspace(0, 1, 30): L['p'][L['n']] = td * p; L['n'] += 1; L['p'][L['n']] = tu * p; L['n'] += 1
    a, fa = chain(Ru, tu, A0, E, [(44, 24, -30), (84, 44, -52), (112, 84, -84), (78, 118, -116), (14, 128, -136), (-54, 118, -130), (-112, 88, -118), (-176, 66, -150), (-262, 84, -250), (-380, 60, -420)], 90, S, L, r); b, fb = chain(Rd, td, A0, E, [(-46, 26, -14), (-84, 8, -28), (-112, -34, -36), (-92, -74, -46), (-30, -88, -56), (40, -78, -48), (102, -62, -58), (156, -22, -96), (224, -10, -170), (330, -40, -290), (460, 20, -420)], 90, S, L, r); say('the near thread', len(a) + len(b), 'spools', len(fa) + len(fb), 'fives')
    if 'chain' in args:
        out = os.environ.get('MOL_LOOK', WORK) + '/'; d0 = coarse_dna(dna, .16, .8, .02, 900); pr = [fewer(m, 90, err=.5) for m in prot[2]]; one = join([d0, *pr]); bake(one, Scene([one]), KEY, rays=48, reach=2.5, eps=.02, soft=.3, key_rays=6); five = join([fewer(laid(whole['ATGC'[i % 4]], [(Rot.from_rotvec([0, 0, i * TWIST]).as_matrix() @ q, np.array([0, 0, i * RISE]))] * 3), 60, err=.5) for i in range(5) for q in (np.eye(3), FLIP)]); five.at['ao'] = np.full(len(five.pos), .8, F); five.at['key'] = np.ones(len(five.pos), F)
        for q in (one, five): q.at = {k: q.at[k] for k in ('col', 'ao', 'key')}
        T = [one.moved(R, t) for R, t in a + b] + [five.moved(R, t) for R, t in fa + fb]; say('triangles', sum(m.tris for m in T)); m = join(T); bake(m, Scene([m]), KEY, rays=1, reach=1, eps=.05, soft=.3, key_rays=4) if 0 else None; picture(out + 'c_74.jpg', T, seat(40), fov=80, size=(1000, 800), ss=2, haze=(110, 420)); picture(out + 'c_81.jpg', T, seat(8), fov=80, size=(1000, 800), ss=2, haze=(24, 120)); say('done'); sys.exit()
