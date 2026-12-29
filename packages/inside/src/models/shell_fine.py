# The figures made fine: the cage of quads divided (Catmull and Clark), its paper coordinates and its bones' shares with it. Offline only.
import numpy as np, shell_body as B
from scipy.sparse import coo_matrix, csr_matrix


class Quads:   # v points, f quads (of points), t the corners' paper places, ft quads of those; W the bones' shares; more: what else goes with the points
    def __init__(s, v, f, t, ft, W=None): s.v, s.f, s.t, s.ft, s.W = v, f, t, ft, W
    def edges(s):
        f = s.f; e = np.concatenate([f[:, [i, (i + 1) % 4]] for i in range(4)]); q = np.sort(e, 1); u, i, c = np.unique(q, axis=0, return_inverse=True, return_counts=True); return u, i.ravel().reshape(4, -1).T, c
    def finer(s, soft=True, pin=None):
        n, m = len(s.v), len(s.f); u, fe, c = s.edges(); k = len(u); row = np.arange(m).repeat(4); FP = csr_matrix((np.full(4 * m, .25), (row, s.f.ravel())), (m, n))   # (face points)
        mid = csr_matrix((np.full(2 * k, .5), (np.arange(k).repeat(2), u.ravel())), (k, n)); inner = c == 2; E2F = csr_matrix((np.ones(4 * m), (fe.ravel(), row)), (k, m))
        if soft:
            ep = mid.multiply(np.where(inner, .5, 1)[:, None]).tocsr() + (E2F.multiply(np.where(inner, .25, 0)[:, None]).tocsr() @ FP)
            V2E = csr_matrix((np.ones(2 * k), (u.ravel(), np.arange(k).repeat(2))), (n, k)); val = np.maximum(np.asarray(V2E.sum(1)).ravel(), 1); V2F = csr_matrix((np.ones(4 * m), (s.f.ravel(), row)), (n, m)); nf = np.maximum(np.asarray(V2F.sum(1)).ravel(), 1); rim = np.zeros(n, bool); rim[u[~inner].ravel()] = 1
            I = csr_matrix((np.ones(n), (np.arange(n), np.arange(n))), (n, n)); avF = V2F.multiply(1 / nf[:, None]).tocsr() @ FP; avE = V2E.multiply(1 / val[:, None]).tocsr() @ mid; a = 1 / val
            vp = avF.multiply(a[:, None]) + avE.multiply((2 * a)[:, None]) + I.multiply(((val - 3) * a)[:, None]); B2 = V2E.multiply((~inner)[None, :]).tocsr(); nb = np.maximum(np.asarray(B2.sum(1)).ravel(), 1); rm = I.multiply(.5) + (B2.multiply(.5 / nb[:, None]).tocsr() @ mid)
            vp = vp.multiply((~rim)[:, None]).tocsr() + rm.multiply(rim[:, None]).tocsr()
        else: ep = mid; vp = csr_matrix((np.ones(n), (np.arange(n), np.arange(n))), (n, n))
        S = lambda x: np.concatenate([vp @ x, ep @ x, FP @ x]); f = s.f; a, b, d, g = (n + fe[:, i] for i in range(4)); z = n + k + np.arange(m); F2 = np.stack([np.stack(q, 1) for q in ((f[:, 0], a, z, g), (a, f[:, 1], b, z), (z, b, f[:, 2], d), (g, z, d, f[:, 3]))], 1).reshape(-1, 4)
        # paper: straight halves
        nt = len(s.t); ft = s.ft; e = np.sort(np.concatenate([ft[:, [i, (i + 1) % 4]] for i in range(4)]), 1); ut, it = np.unique(e, axis=0, return_inverse=True); it = it.ravel().reshape(4, -1).T; t2 = np.concatenate([s.t, s.t[ut].mean(1), s.t[ft].mean(1)]); a, b, d, g = (nt + it[:, i] for i in range(4)); z = nt + len(ut) + np.arange(m); T2 = np.stack([np.stack(q, 1) for q in ((ft[:, 0], a, z, g), (a, ft[:, 1], b, z), (z, b, ft[:, 2], d), (g, z, d, ft[:, 3]))], 1).reshape(-1, 4)
        o = Quads(S(s.v), F2, t2, T2, None if s.W is None else S(s.W)); o.S = S; return o
    def tris(s): return np.concatenate([s.f[:, [0, 1, 2]], s.f[:, [0, 2, 3]]])
    def tuv(s): return np.concatenate([s.ft[:, [0, 1, 2]], s.ft[:, [0, 2, 3]]])
    def only(s, keep):   # these quads alone, their points renumbered
        f, ft = s.f[keep], s.ft[keep]; a, i = np.unique(f, return_inverse=True); b, j = np.unique(ft, return_inverse=True); o = Quads(s.v[a], i.reshape(-1, 4), s.t[b], j.reshape(-1, 4), None if s.W is None else s.W[a]); o.of = a; return o


def islands(ft, n):
    from scipy.sparse.csgraph import connected_components
    e = B.edges(ft); return connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)))[1][ft[:, 0]]


def shut(q, near, rows):   # the slit whose rim lies nearest to a place, sewn up: its innermost rows of quads go, what is left of the two lips meets in the middle. Corners: the outermost points
    for r in range(rows + 1):
        u, fe, c = q.edges(); e = u[c == 1]; n = {}
        for a, b in e: n.setdefault(a, []).append(b); n.setdefault(b, []).append(a)
        left = set(n); loops = []
        while left:
            a = min(left); L = [a]; left.discard(a); go = True
            while go:
                go = False
                for b in n[L[-1]]:
                    if b in left: L.append(b); left.discard(b); go = True; break
            loops.append(L)
        L = min(loops, key=lambda L: np.linalg.norm(q.v[L].mean(0) - near)); near = q.v[L].mean(0)
        if r < rows: q = q.only(~np.isin(q.f, L).any(1))
    n = len(L); h = n // 2; assert n % 2 == 0, n; x = q.v[L][:, 0]; i = int(abs(x[:h] - x[h:]).argmax()); L = L[i:] + L[:i]; A, C = L[1:h], L[h + 1:][::-1]; v = q.v.copy(); new = np.arange(len(v))
    v[A] = (v[A] + v[C]) / 2 - [0, 0, .0006]; new[C] = A; line = v[[L[0], *A, L[h]]]; u, inv = np.unique(new[q.f], return_inverse=True); o = Quads(v[u], inv.reshape(-1, 4), q.t, q.ft, None if q.W is None else q.W[u]); o.line = line; return o


def cage(k, v, W=True):   # the body as quads without what nobody sees (the mouth's and the eyes' hollows), lips and lids closed
    f, ft = B.cage(); t = B.M.base()['vt']; q = islands(ft, len(t)); hide = [i for i in np.unique(q) if (lambda u: (u[0] > .75 and u[1] < .14) or (u[0] < .16 and .54 < u[1] < .64))(t[np.unique(ft[q == i])].mean(0))]
    o = Quads(v, f, t, ft, B.M.rig()['w'] if W else None).only(~np.isin(q, hide)); u, fe, c = o.edges(); r = u[c == 1]; from scipy.sparse.csgraph import connected_components; n, l = connected_components(coo_matrix((np.ones(len(r)), (r[:, 0], r[:, 1])), (len(o.v),) * 2)); at = sorted([o.v[np.unique(r[l[r[:, 0]] == i])].mean(0) for i in np.unique(l[r[:, 0]])], key=lambda p: -p[1]); assert len(at) == 3; at = sorted(at[:2], key=lambda p: p[0]) + at[2:]   # (her right eye, her left, the mouth, the lowest of the three)
    lines = []
    for p, r in zip(at, (2, 2, 1)): o = shut(o, p, r); lines.append(o.line)   # (the lids' and the lips' lines, for the sculptor)
    o.lines = lines; return o


def patch(q, faces, n, w3=None, more=None):   # these quads divided n times, just as they would be with all their neighbours: two rings round them go with them; keep: which of the fine quads are the asked ones; more: numbers known at the points of w3 (all quads divided three times), carried on to these
    m = np.asarray(faces, bool).copy(); w = m.copy()
    for _ in range(2): t = np.zeros(len(q.v), bool); t[q.f[w]] = 1; w = t[q.f].any(1)
    o = q.only(w); k = m[w]
    third = m3 = None; of = np.where(w)[0]
    for i in range(n):
        o = o.finer(); k = k.repeat(4); m3 = None if m3 is None else o.S(m3)
        if i == 2:
            third = o.f[k]   # (its points at the third division, which stay the first ones of the finer lists)
            if more is not None: m3 = np.zeros((len(o.v), more.shape[1])); m3[o.f] = more[w3.f[(of[:, None] * 64 + np.arange(64)).ravel()]]
    o.keep = k; o.third = third; o.more = m3; return o
