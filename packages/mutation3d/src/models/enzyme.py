"""The enzyme that copies DNA: human DNA polymerase delta with its sliding ring PCNA on a piece of DNA (Protein Data Bank 6TNY, Lancey et al.,
Nat Commun 2020), as atoms. It is turned into the scene's frame: the finished double helix leaves to the right (+x) with its axis on the x axis, the
pair being made stands at x 0. The DNA itself is not taken: the scene lays its own (nuc.py), so that it can move, on the very place of the real one.
usage: python enzyme.py -> enzyme.npy beside the entries
"""
import os
import gemmi, numba
import numpy as np
from scipy.spatial import cKDTree
from nuc import RAW, BASE, VDW, fit, step, residues
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import lin

@numba.njit(parallel=True, cache=True, fastmath=True)
def open_balls(X, r, nb, ns, D, reach, Y, s, key):
    """How open each ball lies (share of its own open half, about), which way, and how much of the key light reaches it."""
    n = len(X); ao = np.zeros(n, np.float32); bent = np.zeros((n, 3), np.float32); kv = np.zeros(n, np.float32)
    for i in numba.prange(n):
        a, b = ns[i], ns[i + 1]
        for k in range(len(D) + 9):
            if k < len(D): dx, dy, dz = D[k]
            else: j = k - len(D); dx = key[0] + .10 * (j % 3 - 1); dy = key[1] + .10 * (j // 3 - 1); dz = key[2]; l = (dx * dx + dy * dy + dz * dz) ** .5; dx /= l; dy /= l; dz /= l
            ox = X[i, 0] + dx * r[i]; oy = X[i, 1] + dy * r[i]; oz = X[i, 2] + dz * r[i]; hit = False
            for q in range(a, b):
                m = nb[q]; wx = Y[m, 0] - ox; wy = Y[m, 1] - oy; wz = Y[m, 2] - oz; l2 = wx * wx + wy * wy + wz * wz; R2 = s[m] * s[m]
                if l2 < R2 * .97: hit = True; break
                t = wx * dx + wy * dy + wz * dz
                if t > 0 and t < reach and l2 - t * t < R2: hit = True; break
            if not hit:
                if k < len(D): ao[i] += 1; bent[i, 0] += dx; bent[i, 1] += dy; bent[i, 2] += dz
                else: kv[i] += 1
    return ao * 2 / len(D), bent * 3 / len(D), kv / 9
def bake_balls(X, r, key, reach=2.4, rays=160, others=None):
    Y = X if others is None else np.concatenate([X, others[0]]); s = r if others is None else np.concatenate([r, others[1]])
    T = cKDTree(Y); N = T.query_ball_point(X, reach + .4); N = [[j for j in q if j != i] for i, q in enumerate(N)]; ns = np.cumsum([0] + [len(q) for q in N]); nb = np.concatenate([np.array(q, np.int64) for q in N]) if ns[-1] else np.zeros(0, np.int64)
    K = np.arange(rays) + .5; ph = np.arccos(1 - 2 * K / rays); th = np.pi * (1 + 5 ** .5) * K; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)
    return open_balls(X.astype(np.float64), r.astype(np.float64), nb, ns, D, reach, Y.astype(np.float64), s.astype(np.float64), np.asarray(key, float))
def pair_frame(l, at, flip):
    ring = [n for n in BASE[l] if n in at and n != 'C7']; A = np.array([BASE[l][n] for n in ring]) * ([1, -1, -1] if flip else [1, 1, 1]); return fit(A, np.array([at[n] for n in ring]))
def main():
    st = gemmi.read_structure(RAW + '6TNY.cif'); ch = {c.name: c for c in st[0]}; get = lambda c: [(r.name.replace('D', '').replace('OOC', 'C').replace('OC', 'C'), {a.name: np.array([a.pos.x, a.pos.y, a.pos.z]) / 10 for a in r}, r.seqid.num, r.name) for r in ch[c]]
    P = [q for q in get('P')]; T = [q for q in get('T')]; print('primer', [q[3] for q in P][-4:], 'template', len(T), T[0][2], T[-1][2])
    P = [(l if l in BASE else 'C', a, n, m) for l, a, n, m in P]; pairs = []
    for i, (l, a, n, m) in enumerate(P):   # which template letter stands opposite
        if l not in BASE: continue
        Q, t = pair_frame(l, a, False); best = min(((np.linalg.norm(pair_frame(l2, b, True)[1] - t), j) for j, (l2, b, *_ ) in enumerate(T) if l2 in BASE), default=None)
        if best and best[0] < .35: Q2, t2 = pair_frame(T[best[1]][0], T[best[1]][1], True); pairs.append((i, best[1], Q, (t + t2) / 2))
    print(len(pairs), 'pairs; the last', pairs[-1][0], P[pairs[-1][0]][3], 'template', [T[p[1]][3] for p in pairs][-3:])
    # the scene's helix: pair k (0 the newest) at x = .332 k, its z axis along the new strand (5' to 3'), so to the left
    R, d = step('d'); n = len(pairs); F = [(np.eye(3), np.zeros(3))]
    for _ in range(n - 1): Q, p = F[-1]; F.append((Q @ R.T, p - Q @ R.T @ d))   # (backwards: towards the older ones)
    turn = np.array([[0, 0, -1.], [0, 1, 0], [1, 0, 0]]); F = [(turn @ Q, turn @ p) for Q, p in F]   # (z of the strand -> -x)
    A, B = [], []
    pts = np.array([[0, 0, 0], [.9, 0, 0], [0, .9, 0], [0, 0, .3]])
    for k, (i, j, Q, t) in enumerate(reversed(pairs)):
        w = 1 if k < 14 else 0
        if w: A.append(pts @ Q.T + t); B.append(pts @ F[k][0].T + F[k][1])
    A, B = np.concatenate(A), np.concatenate(B); Q, t = fit(A, B); print('the real helix against the even one: %.3f nm apart (rms)' % np.sqrt(((A @ Q.T + t - B) ** 2).sum(1).mean()))
    # the incoming letter, if the entry holds one (TTP): its place says where pair 0 of the scene is
    lig = [(c.name, r.name) for c in st[0] for r in c if r.name in ('TTP', 'DTP', 'DCP', 'DGT', 'D3T')]; print('letter coming in', lig)
    X, rr, C, S, E = [], [], [], [], []
    for c in 'ABCDEFG':
        for r in ch[c]:
            for a in r:
                if a.element == gemmi.Element('H') or r.is_water(): continue
                X.append((a.pos.x / 10, a.pos.y / 10, a.pos.z / 10)); C.append(c); S.append(r.seqid.num); E.append(a.element.name)
    X = np.array(X) @ Q.T + t; C, S, E = np.array(C), np.array(S), np.array(E); rr = np.array([VDW.get(e, .18) for e in E]) * 1.04
    for c, r in lig: a = np.array([[q.pos.x, q.pos.y, q.pos.z] for x in ch[c] if x.name == r for q in x]) / 10 @ Q.T + t; print('  it stands at', a.mean(0).round(2))
    for c in 'ABCDEFG': print(c, (C == c).sum(), X[C == c].mean(0).round(1), np.ptp(X[C == c], 0).round(1))
    tmpl = [(j, T[j][3], np.mean(list(T[j][1].values()), 0) @ Q.T + t) for j in range(len(T))]; print('template line', [(a, b, c.round(1).tolist()) for a, b, c in tmpl if c[0] < .6])
    np.save(RAW + '../enzyme.npy', dict(X=X, r=rr, C=C, S=S, E=E, Q=Q, t=t, tmpl=[(a, b, c) for a, b, c in tmpl]), allow_pickle=True)
if __name__ == '__main__': main()
