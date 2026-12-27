"""Copying a gene (sets/mol_gene.js, data/mol_gene.bin): one double thread comes into the enzyme, is bent, opens, is read, closes and leaves; the copy leaves by its own channel. Measured: the enzyme, both
threads and the first 20 letters of the copy (5OIK), the free strand's nine letters in the open stretch (5C4J, the yeast one, laid over it by its largest chains). Ours: straight DNA beyond the ends, the copy's further way,
the cut through the enzyme. Lengths nm, 0 the middle of the open stretch; the frame as it stands before you: x right, y up, z towards you (you look down 28 degrees)."""
from mol_base import *
LOOK = np.radians(28); SEE = np.array([[1, 0, 0], [0, np.cos(LOOK), np.sin(LOOK)], [0, -np.sin(LOOK), np.cos(LOOK)]])      # (the picture's own frame, x right, y up, z to your eye, into the set's)
D0, D1, R1 = -60, 104, 84      # (the places of the threads, first and last; the copy's last)
def path(st, NU):
    """where every letter's place is, r: the places along the thread, 1 .. 43 measured (20: the letter read next, 21 to 29 paired with the copy), T the strand that is read, N the free one, R the copy. In 5OIK's own axes"""
    Fr = Frames(NU); T, N, R = residues(st, 'T'), residues(st, 'N'), residues(st, 'P'); at = {'T': {}, 'N': {}, 'R': {}}
    for n, k, A in T: at['T'][n] = Fr.of(k, A)
    for n, k, A in N: at['N'][44 - n] = Fr.of(k, A)
    for n, k, A in R: at['R'][71 - n] = Fr.of(k, A)
    y = entry('5C4J'); s = gemmi.calculate_superposition(st[0]['B'].get_polymer(), y[0]['B'].get_polymer(), gemmi.PolymerType.PeptideL, gemmi.SupSelect.CaP, trim_cycles=8, trim_cutoff=2.0); say('yeast laid over', round(s.rmsd, 2), 'Angstrom,', s.count, 'places'); y[0].transform_pos_and_adp(s.transform)
    for n, k, A in residues(y, 'S'):
        if 13 <= n <= 21: at['N'][42 - n] = Fr.of(k, A)
    return at
def put(f, p): return f[0] @ p + f[1]
def closed(at, NU):
    """the free strand's loop drawn together where the two structures meet"""
    P, O = NU['A']['P'], NU['A']["O3'"]; N = at['N']; w = .16
    for _ in range(60):
        for r in range(31, 18, -1):
            a, b = put(N[r][1], O), put(N[r - 1][2], P); d = b - a; l = np.linalg.norm(d)
            if l < w: continue
            q = d * (1 - w / l) * .5; ma, mb = (float(20 < k < 30) + .12 * float(k in (20, 30)) for k in (r, r - 1)); s = ma + mb or 1
            for k, m, g in ((r, ma, 1), (r - 1, mb, -1)): N[k] = [(R, t + g * q * 2 * m / s) for R, t in N[k]]
    return [round(float(np.linalg.norm(put(N[r][1], O) - put(N[r - 1][2], P))), 2) for r in range(31, 18, -1)]
def turned(at, M, c): return {s: {r: [(M @ R, M @ (t - c)) for R, t in f] for r, f in v.items()} for s, v in at.items()}
def pairs(at, rs): return {r: pair_frame(at['T'][r][0], at['N'][r][0]) for r in rs}
def screw(P, rs):
    """the straight axis of a stretch of pairs: its middle, its direction (r growing)"""
    C = np.array([P[r][1] for r in rs]); c = C.mean(0); d = np.linalg.svd(C - c)[2][0]; return c, d * np.sign(d @ (C[-1] - C[0]))
def onward(P, r0, step, n, bend):
    """n more pairs from pair r0 on, straight DNA whose axis bends by bend(i) (a turn, radians, in the set's frame)"""
    R, t = P[r0]; o = {}
    for i in range(1, n + 1):
        z = R[:, 2] * 1.0; R = Rot.from_rotvec(bend(i)).as_matrix() @ R @ Rot.from_rotvec([0, 0, step * TWIST]).as_matrix(); t = t + step * RISE * R[:, 2]; o[r0 + step * i] = (R, t)
    return o
FLIP = np.diag([1., -1., -1.])
def tail(at, r0, n, way):
    """the copy's further way, ours: a strand along a curve through way (picture frame), its letters round it, stacked in short runs as single strands are"""
    from scipy.interpolate import CubicSpline
    f = at['R'][r0]; O = put(f[2], PB); q = put(at['R'][r0 - 3][2], PB); W = [q, O] + [SEE @ np.array(p, float) for p in way]; t = np.r_[0, np.cumsum([np.linalg.norm(b - a) for a, b in zip(W, W[1:])])]; cs = CubicSpline(t, W); u = np.linspace(t[1], t[-1], 4000); P = cs(u); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; r = rng(6); R0 = f[0][0]; up = -R0[:, 1]; o = {}; a = 0
    for i in range(1, n + 1):
        s = np.interp(i * .60, L, u); p, z = cs(s), norm(cs(s, 1)); a += np.radians(31 + 9 * r.standard_normal() + (70 if r.random() < .12 else 0)); up = norm(up - z * (up @ z)); b = Rot.from_rotvec(z * a).apply(up); z2 = norm(-z + .35 * b + .16 * r.standard_normal(3)); y = norm(-b - z2 * (-b @ z2)); x = np.cross(y, z2); M = np.stack([x, y, z2], 1); o[r0 + i] = [(M, p - M @ PB)] * 3
    return o
PB = np.array([0, 0, 0.])
# ------------------------------------------------------------------- the skins --
CREAM, PHOS_C, BASE = '#e8d9bd', '#dfae84', dict(A='#5fae94', T='#d0727e', G='#dca545', C='#7486cf')
def letters(NU, tris, h=.014):
    """a nucleotide of each kind: one skin, its base coloured. ao: in the middle of straight DNA; key: the same in a single strand"""
    o = {}; whole = {}
    for k in 'ATGC':
        n = list(NU[k]); X = np.array([NU[k][a] for a in n]); R = np.array([VDW[a[0]] for a in n]) * .97; f = Cloud(X, R, h, B=1.7, pad=.32); m = skinned(f.G, f.lo, h); isb = np.array([a in STD[k] for a in n]); w = np.exp(-((m.pos[:, None] - X[None]) ** 2).sum(2) / (R ** 2) * 1.7); b = (w * isb).sum(1) / w.sum(1); p = (w * np.array([a in PHOS[:3] for a in n])).sum(1) / w.sum(1)
        b = smoothstep(.35, .65, b)[:, None]; m.set(col=lin(CREAM) * (1 - b) + lin(BASE[k]) * b, rough=.55, ph=p, base=b[:, 0]); m.at['col'] = lerp(m.at['col'], np.broadcast_to(lin(PHOS_C), m.at['col'].shape), (smoothstep(.4, .9, p) * .55)[:, None]).astype(F); whole[k] = m
    bp = lambda i: (Rot.from_rotvec([0, 0, i * TWIST]).as_matrix(), np.array([0, 0, i * RISE])); mate = dict(A='T', T='A', G='C', C='G'); r = rng(4)
    for k in 'ATGC':
        m = whole[k]; ctx = []; one = []
        for i in range(-7, 8):
            c = k if i == 0 else 'ATGC'[r.integers(4)]; A, t = bp(i); g = lambda q: fewer(whole[q], 500)
            if i: s = g(c).moved(A, t); ctx.append(s); one += [s] if abs(i) < 5 else []
            B = A @ FLIP; ctx.append(g(mate[c]).moved(B, t))
        q = fewer(m, tris); a = Mesh(q.pos, q.idx, q.nrm); bake(a, Scene([m] + ctx), (0, 1, 0), rays=128, reach=1.1, eps=.004, key_rays=1); e = Mesh(q.pos, q.idx, q.nrm); bake(e, Scene([m] + one), (0, 1, 0), rays=128, reach=1.1, eps=.004, key_rays=1); q.set(ao=a.at['ao'], key=e.at['ao']); even(q, 'ao'); even(q, 'key'); o[k] = q
    return o, whole
def laid(m, f):
    """a letter's skin on its three frames, as the story's own shader bends it"""
    (Rb, tb), (Rs, ts), (Rp, tp) = f; b, p = m.at['base'][:, None], (m.at['ph'][:, None]); wb = smoothstep(.02, .5, b); wp = smoothstep(.15, .8, p) * (1 - wb); ws = 1 - wb - wp; P = m.pos.astype(float); q = wb * (P @ Rb.T + tb) + ws * (P @ Rs.T + ts) + wp * (P @ Rp.T + tp); N = m.nrm.astype(float); n = wb * (N @ Rb.T) + ws * (N @ Rs.T) + wp * (N @ Rp.T); o = Mesh(q, m.idx, norm(n)); o.at = dict(m.at); return o

TURN = (0., 22., 0.)      # (degrees about the picture's x, y, z)
def world():
    """everything's place in the set's own frame: the letters' frames, the enzyme's atoms"""
    global PB
    st = entry('5OIK'); NU = nucleotide(); PB = NU['A']['P'].copy(); at = path(st, NU); say('loop', closed(at, NU)); P = pairs(at, list(range(1, 20)) + list(range(30, 44))); cd, d = screw(P, range(3, 17)); d = -d; cu, u = screw(P, range(32, 43))
    n = -norm(np.cross(d, u)); a = np.arccos(d @ u); X = -norm(d - u); Y = norm(np.cross(n, X)); M = SEE @ Rot.from_euler('yxz', [TURN[1], TURN[0], TURN[2]], degrees=True).as_matrix() @ np.stack([X, Y, n])
    c = np.mean([(at['T'][r][0][1] + at['R'][r][0][1]) / 2 for r in range(21, 30)], 0); say('threads meet at', np.degrees(a), 'degrees'); at = turned(at, M, c); A = atoms(st, 'ABCDEFGHIJKL'); X = (A[0] - c) @ M.T
    # straight DNA on both sides, bending a little, so that both arms sink back to the level; the copy runs on, down to the right and round behind
    P = pairs(at, [1, 43]); bl, br = SEE @ np.array(BEND[0]), SEE @ np.array(BEND[1])
    for r, f in onward(P, 1, -1, 1 - D0, lambda i: bl * min(1, i / 12)).items(): at['T'][r] = [f] * 3; at['N'][r] = [(f[0] @ FLIP, f[1])] * 3
    for r, f in onward(P, 43, 1, D1 - 43, lambda i: br * min(1, i / 12)).items(): at['T'][r] = [f] * 3; at['N'][r] = [(f[0] @ FLIP, f[1])] * 3
    at['R'] = {r: f for r, f in at['R'].items() if r <= RM}; at['R'].update(tail(at, RM, R1 - RM, COPY)); eased(at); arrive(at, X, A[1]); return at, NU, X, A[1], A[2], A[3]
def eased(at, most=(60, 42)):
    """a letter's skin hangs on three turns, its base's, its sugar's and its phosphate's, and tears where two of them differ too much: a turn goes no further from the last one than so many degrees, its atoms' own middle staying where it was measured"""
    for s in at:
        for r, f in at[s].items():
            f = list(f)
            for k, p in ((1, np.array([0, .72, 0.])), (2, PB)):
                Ra, Rb = f[k - 1][0], f[k][0]; v = Rot.from_matrix(Ra.T @ Rb).as_rotvec(); a = np.linalg.norm(v); m = np.radians(most[k - 1])
                if a > m: q = put(f[k], p); R = Ra @ Rot.from_rotvec(v * m / a).as_matrix(); f[k] = (R, q - R @ p)
            at[s][r] = f
def arrive(at, X, Ra):
    """the next letter: at 20 it lies on the letter that is read (as a straight pair), at 19 it is on its way there, through the enzyme's widest open way but those of the threads (its pore, below)"""
    R, t = at['T'][20][0]; at['R'][20] = [(R @ FLIP, t)] * 3; p = put((R @ FLIP, t), np.array([0, .5, 0.])); n = 900; k = np.arange(n) + .5; z = 1 - 2 * k / n; a = 2.399963 * k; H = np.stack([np.cos(a) * np.sqrt(1 - z * z), np.sin(a) * np.sqrt(1 - z * z), z], 1); near = X[np.linalg.norm(X - p, axis=1) < 6.5]; T = cKDTree(near)
    L = np.array([put(at[s][r][j], np.array([0, .5, 0.])) for s in 'TNR' for r in at[s] if 0 < r < 45 and not (s == 'R' and r == 20) for j in (0, 2)]); TL = cKDTree(L); w = np.arange(1.2, 5.6, .3); D = np.array([T.query(p + h * w[:, None])[0].min() for h in H]); E = np.array([TL.query(p + h * w[:, None])[0].min() for h in H]); ok = np.where(E > 1.1, D, -1); i = int(np.argmax(ok)); say('pore', H[i].round(2), 'clear', D[i].round(2)); at['R'][19] = [(Rot.from_rotvec(np.array([.9, 1.3, -.5])).as_matrix() @ R @ FLIP, t + H[i] * 4.4)] * 3
BEND = ((0., 0., -.006), (0., 0., .006)); RM = 38; COPY = ((5.2, -2.6, 3.0), (7.6, -4.0, 2.2), (9.6, -6.2, .4), (9.2, -9.4, -1.6), (12.0, -12.4, -3.4), (17.0, -13.0, -5.0), (21., -16., -8.))
PAL = dict(zip('ABCDEFGHIJKL', ['#2f6d86', '#3b8397', '#3f8a84', '#4c6fa3', '#3a8f8b', '#35798f', '#5a72a6', '#4a8c9a', '#3f7a9a', '#4a8f94', '#5680ab', '#3f8086'])); CUTC = '#8fb6bd'
SHIFT = .5      # (view units: how far right of the middle all of it stood in a headset when its places were laid; since the scale hangs at the right it is .22, src/wings/liver.js SIDE, and the enzyme is laid open for that)
def seat(unit): return np.array([-SHIFT, 1.556, 2.933]) * unit
def named(P, unit, ax, ay):
    """of these places the one nearest to your eyes within a piece of the view (degrees to the right, up), when a unit is so many nm: where a name hangs"""
    v = P - seat(unit); a = np.degrees(np.arctan2(v[:, 0], -v[:, 2])); b = np.degrees(np.arctan2(v[:, 1], np.hypot(v[:, 0], v[:, 2]))); ok = np.flatnonzero((a > ax[0]) & (a < ax[1]) & (b > ay[0]) & (b < ay[1]) & (v[:, 2] < 0)); return [0., 0., 0.] if not len(ok) else P[ok[np.argmin(np.linalg.norm(v[ok], axis=1))]].round(2).tolist()
def opened(X, at, half=21., deep=.6):
    """which atoms are left out so that one sees in: a cone from every letter to where your eyes are, at the last stop and on the way there, and all that would hang over your head"""
    pts = np.array([put(at[s][r][k], np.array([0, y, 0.])) for s in 'TNR' for r in at[s] if -8 < r < (44 if s == 'R' else 52) for k, y in ((0, .35), (2, .95))]); t = np.tan(np.radians(half)); off = np.zeros(len(X), bool); S = X @ SEE; off |= (S[:, 2] > 5.2) | (np.linalg.norm(X - seat(2.), axis=1) < 2.7)
    for u, tt in ((2., t), (4.5, t * .8), (9., t * .7)):
        e = seat(u) + np.array([.28, 0, 0]) * u; d = e - pts; l = np.linalg.norm(d, axis=1); d /= l[:, None]
        for q, a, L in zip(pts, d, l): v = X - q; h = v @ a; rad = np.linalg.norm(v - h[:, None] * a, axis=1); off |= (h > -deep) & (h < L + 3) & (rad < (h + deep) * tt + .32)
    return off
def enzyme(X, R, C, A, at, h=.08, B=1.05):
    """the enzyme's skin, soft (its folds, not its atoms: the threads are what is drawn sharp), less what stands between you and the letters. col, and cut: 1 where that laid it open"""
    gone = opened(X, at); ids, inv = np.unique(C * 100000 + A, return_inverse=True); share = np.bincount(inv, gone) / np.bincount(inv); gone = share[inv] > .5; say('left out', round(float(gone.mean()), 2)); w = cKDTree(X[~gone]).query(X[~gone], k=20)[0][:, -1]; keep = np.where(~gone)[0][w < .75]
    Y, r = X[keep], R[keep]; f = Cloud(Y, r, h, B=B, grow=.03, pad=.45); big = ndimage.binary_closing(np.pad(f.G < .02, 8), ndimage.generate_binary_structure(3, 1), int(round(.24 / h)))[8:-8, 8:-8, 8:-8]; inner = ndimage.gaussian_filter(ndimage.binary_fill_holes(big).astype(F), 1.8); G = np.minimum(f.G, (.82 - inner) * .3).astype(F)
    m = skinned(G, f.lo, h); m = pieces(m, m.tris // 8); say("enzyme", m.tris); col = np.array([lin(PAL[c]) for c in 'ABCDEFGHIJKL']); i = cKDTree(Y).query(m.pos, k=24)[1]; c = col[C[keep]][i].mean(1); d = cKDTree(X[gone]).query(m.pos)[0]; k = smoothstep(.62, .40, d); m.set(col=lerp(c, lerp(c, np.broadcast_to(lin(CUTC), c.shape), .55), k[:, None]), cut=k); return m
KEY = norm(np.array([-.62, .66, .58]))
def lit(at, scene):
    """how open each letter's three parts lie in the enzyme, and how much of the key light gets there"""
    o = {}; H = np.array([[np.cos(a) * np.sqrt(1 - z * z), np.sin(a) * np.sqrt(1 - z * z), z] for z, a in ((1 - 2 * (i + .5) / 220, 2.399963 * i) for i in range(220))], F); kt, kb = onb(KEY[None].astype(F)); ks = [norm(KEY + (kt[0] * h[0] + kb[0] * h[1]) * .3) for h in hemi(40, 1)]
    for s in at:
        o[s] = {}
        for r, f in at[s].items():
            v = []
            for k, y in enumerate((.35, .72, .95)):
                p = put(f[k], np.array([0, y, 0.])); d = scene.e.run(np.repeat(p[None].astype(F), len(H), 0), H, query='DISTANCE'); a = (np.clip(np.where(d > 1e30, 1, d / 3.5), 0, 1) ** .6).mean(); q = np.array(ks, F); b = (scene.e.run(np.repeat(p[None].astype(F), len(q), 0), q, query='DISTANCE') > 1e30).mean(); v.append((float(min(1, a * 1.5)), float(b)))
            o[s][r] = v
    return o
def quat(R): q = Rot.from_matrix(R).as_quat(); return q
def table(at, L):
    """what the story's shader reads: a row for each strand's part (T, N, R; base, sugar, phosphate), two texels a place: the turn; the place and its light (open + 2 * round(100 sun))"""
    w = R1 - D0 + 2; A = np.zeros((9, w, 2, 4), F)
    for i, s in enumerate('TNR'):
        rs = sorted(at[s])
        for k in range(3):
            last = None
            for r in range(D0, R1 + 2):
                q = min(max(r, rs[0]), rs[-1]); R, t = at[s][q][k]; Q = quat(R); Q = -Q if last is not None and Q @ last < 0 else Q; last = Q; a, b = L[s][q][k]; A[3 * i + k, r - D0] = [Q, [*t, a * .999 + 2 * round(100 * b)]]
    return A
if __name__ == '__main__':
    args = [a for a in sys.argv[1:]]; fast = 'fast' in args; at, NU, X, R, C, RES = world(); L, whole = letters(NU, 560); far = {k: [fewer(m, 130, err=.2), fewer(m, 44, err=2.)] for k, m in L.items()}
    for k in L:
        for m in (L[k], *far[k]): m.at['thin'] = m.at['base']; m.at['rough'] = m.at['ph']; b = m.at['base'][:, None]; m.at['col'] = (lerp(lin(CREAM) * 1., np.ones(3), b) if 0 else np.where(b > .5, 1., m.at['col'])).astype(F)
    say('letters', {k: (m.tris, far[k][0].tris, far[k][1].tris) for k, m in L.items()}); big = enzyme(X, R, C, RES, at, h=.1 if fast else .07); hull = Scene([big]); light = lit(at, hull); say('light on the letters')
    near = fewer(big, 62000, lambda P: 1 / (.55 + .24 * np.linalg.norm(P - SEE @ np.array([0, 0, 1.5]), axis=1))); mid = fewer(big, 14000, err=.2); low = fewer(big, 2600, err=.5); say('levels', near.tris, mid.tris, low.tris)
    seq = 'ATGC' * 60; ms = [laid(whole[seq[r - D0]] if 0 else fewer(whole[seq[r - D0]], 300), at[s][r]) for s in 'TNR' for r in at[s] if -30 < r < 80]; occ = Scene([big] + ms)
    for m, n in ((near, 72), (mid, 72), (low, 72)): bake(m, occ, KEY, rays=n, reach=2.4, eps=.02, soft=.25, key_rays=14); even(m, 'ao'); even(m, 'key'); m.at['thin'] = np.zeros(len(m.pos), F); m.at['rough'] = (.62 - .1 * m.at['cut']).astype(F)
    say('baked'); T = table(at, light)
    film(os.environ.get('MOL_OUT') or data_file(__file__, 'mol_gene'), meshes={'enzyme': [near, mid, low], **{'n' + k: [L[k], *far[k]] for k in 'ATGC'}}, arrays={'path': T.ravel()}, meta={'d0': D0, 'd1': D1, 'r1': R1, 'w': T.shape[1], 'copy': [21, 29], 'name': named(near.pos, 2.2, (12, 30), (-42, -26)), 'from': 'PDB 5OIK, 5C4J, 355D (CC0)'})
    ends = {k: [at['T'][r][0][0].tolist(), at['T'][r][0][1].tolist()] for k, r in (('down', D0), ('up', D1))}; json.dump(ends, open(os.path.join(WORK, 'ends.json'), 'w')); say('ends', {k: np.round(v[1], 1).tolist() for k, v in ends.items()})
    if 'look' in args:
        mate = dict(A='T', T='A', G='C', C='G'); qs = []; r_ = rng(2); sq = {r: 'ATGC'[r_.integers(4)] for r in range(D0, D1 + 1)}
        for s in 'TNR':
            for r in at[s]:
                k = sq[r] if s == 'T' else mate[sq[r]]; m = laid(L[k] if -14 < r < 60 else far[k][0], at[s][r]); b = m.at['base'][:, None]; c = lin('#e8784a') if s == 'R' else lin(CREAM); m.at['col'] = (np.where(b > .5, lin(BASE[k]), 0) + np.where(b > .5, 0, c * m.at['col'] / lin(CREAM))).astype(F); a = np.array(light[s][r])[1]; m.at['ao'] = (m.at['ao' if s != 'R' and not 19 < r < 31 else 'key'] * a[0]).astype(F); m.at['key'] = np.full(len(m.pos), a[1], F); qs.append(m)
        out = os.environ.get('MOL_LOOK', WORK) + '/'; TAG = os.environ.get('TAG', 'g'); picture(out + TAG + '_81.jpg', [mid] + qs, seat(8), fov=80, size=(1000, 800), ss=2); picture(out + TAG + '_87.jpg', [near] + qs, seat(2), fov=85, size=(1000, 800), ss=2)
    say('done')
