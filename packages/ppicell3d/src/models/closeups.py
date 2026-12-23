"""The stages of the close-ups, after mols.py: a droplet of cytosol packed with real molecules (data/crowd.bin), the double membrane a
nuclear pore sits in, its basket and its filaments (data/ring.bin), and the sheet of lipids a receptor stands in (data/wall.bin).
usage: python closeups.py [crowd] [ring] [wall]      lengths in nanometres
"""
import os, pickle, sys
import mols as M
from kit import *

D = os.path.join(M.HERE, '..', '..', 'data'); KEY = norm(np.array([-.52, .74, .43], F)); what = [a for a in sys.argv[1:] if a in ('crowd', 'ring', 'wall')] or ['crowd', 'ring', 'wall']; mol = M.one
def quat(Q):                                                      # a turn as x, y, z, w
    w = np.sqrt(max(0, 1 + Q[0, 0] + Q[1, 1] + Q[2, 2])) / 2
    if w < 1e-4: v, u = np.linalg.eigh(Q); return np.append(u[:, 2], 0)
    return np.array([(Q[2, 1] - Q[1, 2]) / (4 * w), (Q[0, 2] - Q[2, 0]) / (4 * w), (Q[1, 0] - Q[0, 1]) / (4 * w), w])
def turn(r): q = r.normal(size=4); q /= np.linalg.norm(q); x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def about(w, a): w = w / np.linalg.norm(w); K = np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def frame(w): e, g = [v[0].astype(float) for v in onb(np.array([w], F))]; return np.stack([e, g, w], 1)

R0 = 52.0                                                          # the droplet's radius
def crowd():
    r = rng(12); names = list(M.LIST); probe = {}; I = []           # I: (key, turn, place, group)
    def points(k, n=26): m = mol(k); q = m.pos[r.permutation(len(m.pos))[:400]]; c = [q[0]]; [c.append(q[np.argmax(np.min([np.linalg.norm(q - x, axis=1) for x in c], 0))]) for _ in range(min(n, len(q)) - 1)]; return np.array(c) * .86
    occ, T = [], None
    def add(k, Q, p, g=0): I.append((k, Q, p, g)); occ.append(points(k) @ Q.T + p)
    # a microtubule and two threads of actin, straight through
    w = norm(np.array([.86, .30, .42])); f = frame(w); c = np.array([-4, 27, 22.]); a = mol('tubulin').info
    for i in range(a['round']):
        for j in range(-7, 8):
            z = j * 8.15 + i * a['rise']; p = c + w * z
            if np.linalg.norm(p) < R0 + 6: add('tubulin', f @ about(np.array([0, 0, 1.]), i * a['turn']), p, 1)
    for w, c in ((norm(np.array([.25, .9, -.35])), np.array([31, 0, 24.])), (norm(np.array([-.9, .1, .55])), np.array([4, -36, 14.]))):
        f = frame(w); a = mol('actin').info
        for j in range(-24, 25):
            p = c + w * j * a['rise']
            if np.linalg.norm(p) < R0 + 4: add('actin', f @ about(np.array([0, 0, 1.]), j * a['turn']), p - f @ about(np.array([0, 0, 1.]), j * a['turn']) @ np.array([0, 0, 14.6]), 2)
    # ribosomes on one messenger, in a curl
    P = np.array([[-38, -20, 27], [-20, -31, 36], [3, -22, 44], [18, -8, 46], [36, -21, 32]], float); mr = spline(np.concatenate([[[-52, -2, 12]], P + norm(P) * -2, [[50, -34, 10]]]), 120)
    for i, p in enumerate(P): add('ribosome', turn(r), p, 3)
    HERO = np.array([13, 9, 46.]); add('grb2', turn(rng(5)), HERO, 0); hero = len(I) - 1
    want = [('gapdh', 0), ('proteasome', 5), ('ribosome', 3), ('tric', 6), ('hsp90', 26), ('pkm', 38), ('aldolase', 46), ('gapdh', 74), ('ldha', 48), ('enolase', 78), ('pgk', 72), ('tpi', 60), ('p1433', 60), ('grb2', 8), ('trna', 90), ('ubiquitin', 120)]
    for k, n in want:
        got = 0; T = cKDTree(np.concatenate(occ)); pr = points(k); size = float(np.linalg.norm(pr, axis=1).max()); far = 1.9 if size > 8 else 1.45
        for _ in range(9000):
            if got >= n: break
            if got < 1 and k in ('gapdh', 'pkm', 'enolase', 'ldha', 'p1433', 'pgk', 'tpi', 'hsp90'): u = norm(r.normal(size=3) - .55 * norm(HERO)); p = HERO + u * (2.4 + size * (.55 + .5 * r.random()))   # (one of each beside it)
            else: u = norm(r.normal(size=3)); d = R0 * (1 - .46 * r.random() ** 1.5); p = u * min(d, R0 - size * .35)
            Q = turn(r); q = pr @ Q.T + p
            if T.query(q, distance_upper_bound=far)[0].min() < far: continue
            add(k, Q, p); got += 1; T = cKDTree(np.concatenate(occ))
        say(f'   {k}: {got}')
    ms = [Mesh((mol(k).pos @ Q.T + p).astype(F), mol(k).idx, mol(k).nrm) for k, Q, p, g in I]; sc = Scene(ms); O = np.zeros((len(I), 4), F); kv = np.zeros(len(I), F); dirs = sphere_points(72, 1)
    for i, (k, Q, p, g) in enumerate(I):
        s = float(np.percentile(np.linalg.norm(mol(k).pos - mol(k).pos.mean(0), axis=1), 80)); c = ms[i].pos.mean(0); far = sc.hit((c + dirs * s * 1.12).astype(F), dirs, 26.0); V = 1 - far.astype(F); O[i, 3] = V.mean(); O[i, :3] = (V[:, None] * dirs).mean(0) * 2.2; q = c + KEY * s * 1.1 + norm(r.normal(size=(24, 3))) * s * .55; kv[i] = 1 - sc.hit(q.astype(F), np.broadcast_to(KEY, q.shape).astype(F), 200.0).mean()
    ht = cKDTree(ms[hero].pos); mark = np.array([1. if i == hero else .7 if ht.query(ms[i].pos)[0].min() < 1.7 else 0. for i in range(len(I))]); say(f'   GRB2 touches {(mark == .7).sum()}: {[I[i][0] for i in np.where(mark == .7)[0]]}')
    more = {}; cat = []
    for k in names:
        s = [i for i, x in enumerate(I) if x[0] == k]
        if not s: continue
        A = np.zeros((len(s), 16), F)
        for j, i in enumerate(s): A[j] = [*I[i][2], I[i][3], *quat(I[i][1]), *O[i], kv[i], r.random(), mark[i], 0]
        more[k] = A; cat.append(k)
    say(f'   {len(I)} molecules, {sum(m.tris for m in ms)} triangles'); pack(os.path.join(D, 'crowd.bin'), {}, {'r': R0, 'kinds': cat, 'each': 16}, {**more, 'mrna': mr.astype(F)})

# ------------------------------------------------------------ the envelope round a pore --
def ring():
    n = Noise(3); H = 21.0; RI = 60.0; T = 2.3                    # half the gap between the walls, the hole's radius, half a membrane
    def lumen(P): rho = np.hypot(P[:, 0], P[:, 1]); wob = 5 * n(P * [1, 1, 0], .018) + 1.5 * n(P, .05); q = np.maximum(RI + H - rho, 0); z = P[:, 2] - wob * smoothstep(80, 150, rho); return np.sqrt(q * q + z * z) - H, rho
    # cut away in front, so that the ring in the gap between the two walls shows
    cut = lambda P: smax(P[:, 1] * -1 - 26 - 6 * n(P * .02), P[:, 0] * -.6 - P[:, 1] - 60 + 0 * P[:, 0], F(1)) if False else (-P[:, 1] * .94 + P[:, 0] * .34 - 40)
    def f(P): d, rho = lumen(P); m = np.abs(d) - T; return smax(smax(m, cut(P), F(1.2)), rho - 150 - 7 * n(P, .03), F(1.5))
    m = solid(f, [-162, -162, -50], [162, 162, 50], 2.1, 30000, e=.7, least=200); d, rho = lumen(m.pos); mem = np.clip(d / T, -1, 1); c = lerp(lin('#6f69b5')[None], lin('#9a93dc')[None], smoothstep(-1, 1, mem)[:, None]); k = n.fbm(m.pos, .05, 3); m.set(col=np.clip(c * (1 + .16 * k)[:, None], 0, 1), mem=mem, room=F(6), gloss=F(.5))
    # the basket under it (eight filaments to a small ring) and the threads above
    b = []; r = rng(4)
    for i in range(8):
        a = i * np.pi / 4 + .2; e = np.array([np.cos(a), np.sin(a), 0]); g = np.array([-np.sin(a), np.cos(a), 0]); P = np.array([e * 47 + [0, 0, -36], e * 47 + g * 6 + [0, 0, -58], e * 36 + g * 12 + [0, 0, -80], e * 22 + g * 13 + [0, 0, -98]]); b.append(paint_(tube(spline(P, 22), 1.5 + .35 * np.sin(np.arange(22) * 1.3), 7), '#7f77c8', 7))
        a2 = a + .35; e = np.array([np.cos(a2), np.sin(a2), 0]); q = [e * 44 + [0, 0, 34]]; v = np.array([0, 0, 1.]) * .8 + e * .25
        for _ in range(9): v = norm(v + r.normal(size=3) * .32 + np.array([0, 0, .06])); q.append(q[-1] + v * 5.2)
        b.append(paint_(tube(spline(np.array(q), 34), 1.25 + .3 * np.sin(np.arange(34) * 1.1), 6), '#e0a86a', 8))
    t = np.linspace(0, 2 * np.pi, 49)[:-1]; C = np.stack([np.cos(t) * 25, np.sin(t) * 25, np.full(48, -99) + 1.5 * np.sin(8 * t)], 1); C = np.concatenate([C, C[:1]]); b.append(paint_(tube(C, 2.3 + .4 * np.sin(np.arange(49) * np.pi / 3), 8, caps=False), '#8f87d6', 7))
    b = M.up(join(b)); m = M.up(m); P = M.spoke(); q = lambda m, a: Mesh(m.pos @ M.UP @ M.yaw(a), m.idx, m.nrm); pore = [q(x[0], i * np.pi / 4) for x in P.values() for i in range(8)]; sc = Scene([m, b] + pore); out = {}
    for k, x in (('sheet', m), ('basket', b)): bake(x, sc, KEY, rays=110, reach=45, soft=.2, thick=3); even(x, 'ao'); even(x, 'key'); out[k] = x
    pack(os.path.join(D, 'ring.bin'), out, {'nm': 1}, {})
def paint_(m, c, room): m.normals(); m.set(col=lin(c), room=F(room), gloss=F(.4), mem=F(1)); return m

# ------------------------------------------------------------- the lipids --
def wall():
    """Places of lipids in a disc of membrane, cut straight in front: [x, y (up), z, phase], the upper leaflet first."""
    r = rng(6); X, n = [], []; R = 23.0
    for s in (1, -1):
        q = (r.random((26000, 2)) * 2 - 1) * R; q = q[(np.hypot(q[:, 0], q[:, 1]) < R) & (q[:, 1] < 9.5) & (np.hypot(q[:, 0], q[:, 1]) > 1.5)]; keep = []; t = cKDTree(q); dead = np.zeros(len(q), bool)
        for i in range(len(q)):
            if dead[i]: continue
            keep.append(i); dead[t.query_ball_point(q[i], .74)] = True
        q = q[keep]; X.append(np.stack([q[:, 0], np.full(len(q), 1.95 * s), q[:, 1], r.random(len(q))], 1)); n.append(len(q))
    X = np.concatenate(X); edge = np.minimum(9.5 - X[:, 2], R - np.hypot(X[:, 0], X[:, 2])); o = np.argsort(edge); say(f'   {n} lipids, {(edge < 1.6).sum()} at the edge'); pack(os.path.join(D, 'wall.bin'), {}, {'edge': int((edge < 1.6).sum()), 'r': R}, {'lipid': X[o].astype(F)})
for w in what: globals()[w]()
