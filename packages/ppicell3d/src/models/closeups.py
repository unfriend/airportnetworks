"""The stages of the close-ups, after mols.py: a droplet of cytosol packed with real molecules (data/crowd.bin), the double membrane a
nuclear pore sits in, its basket and its filaments (data/ring.bin), and the sheet of lipids a receptor stands in (data/wall.bin).
usage: python closeups.py [crowd] [ring] [wall]      lengths in nanometres
"""
import os, pickle, sys
import mols as M
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *

D_ = D = os.path.join(M.HERE, '..', '..', 'data'); KEY = norm(np.array([-.52, .74, .43], F)); what = [a for a in sys.argv[1:] if a in ('crowd', 'ring', 'wall', 'around')] or ['crowd', 'ring', 'wall', 'around']; mol = M.one
def quat(Q):                                                      # a turn as x, y, z, w
    w = np.sqrt(max(0, 1 + Q[0, 0] + Q[1, 1] + Q[2, 2])) / 2
    if w < 1e-4: v, u = np.linalg.eigh(Q); return np.append(u[:, 2], 0)
    return np.array([(Q[2, 1] - Q[1, 2]) / (4 * w), (Q[0, 2] - Q[2, 0]) / (4 * w), (Q[1, 0] - Q[0, 1]) / (4 * w), w])
def turn(r): q = r.normal(size=4); q /= np.linalg.norm(q); x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def about(w, a): w = w / np.linalg.norm(w); K = np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def frame(w): e, g = [v[0].astype(float) for v in onb(np.array([w], F))]; return np.stack([e, g, w], 1)

def shade(I, r):
    """How much of the sky and of the key light each molecule of a crowd gets, and from which side."""
    ms = [Mesh((mol(k).pos @ Q.T + p).astype(F), mol(k).idx, mol(k).nrm) for k, Q, p, *_ in I]; sc = Scene(ms); O = np.zeros((len(I), 4), F); kv = np.zeros(len(I), F); dirs = sphere_points(72, 1)
    for i, (k, Q, p, *_) in enumerate(I):
        s = float(np.percentile(np.linalg.norm(mol(k).pos - mol(k).pos.mean(0), axis=1), 80)); c = ms[i].pos.mean(0); far = sc.hit((c + dirs * s * 1.12).astype(F), dirs, 26.0); V = 1 - far.astype(F); O[i, 3] = V.mean(); O[i, :3] = (V[:, None] * dirs).mean(0) * 2.2; q = c + KEY * s * 1.1 + norm(r.normal(size=(24, 3))) * s * .55; kv[i] = 1 - sc.hit(q.astype(F), np.broadcast_to(KEY, q.shape).astype(F), 200.0).mean()
    return ms, sc, O, kv
def points(k, r, n=26): m = mol(k); q = m.pos[r.permutation(len(m.pos))[:400]]; c = [q[0]]; [c.append(q[np.argmax(np.min([np.linalg.norm(q - x, axis=1) for x in c], 0))]) for _ in range(min(n, len(q)) - 1)]; return np.array(c) * .86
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
    HERO = np.array([13, 9, 46.]); EYE = norm(np.array([.27, .21, .94])); add('grb2', turn(rng(5)), HERO, 0); hero = len(I) - 1
    want = [('gapdh', 0), ('proteasome', 5), ('ribosome', 3), ('tric', 6), ('hsp90', 26), ('pkm', 38), ('aldolase', 46), ('gapdh', 74), ('ldha', 48), ('enolase', 78), ('pgk', 72), ('tpi', 60), ('p1433', 60), ('grb2', 8), ('trna', 90), ('ubiquitin', 120)]
    for k, n in want:
        got = 0; T = cKDTree(np.concatenate(occ)); pr = points(k); size = float(np.linalg.norm(pr, axis=1).max()); far = 1.9 if size > 8 else 1.45
        for _ in range(9000):
            if got >= n: break
            if got < 1 and k in ('gapdh', 'pkm', 'enolase', 'ldha', 'p1433', 'pgk', 'tpi', 'hsp90'): u = norm(r.normal(size=3) - .55 * norm(HERO)); p = HERO + u * (2.4 + size * (.55 + .5 * r.random()))   # (one of each beside it)
            else: u = norm(r.normal(size=3)); d = R0 * (1 - .46 * r.random() ** 1.5); p = u * min(d, R0 - size * .35)
            Q = turn(r); q = pr @ Q.T + p
            v = q - HERO; al = v @ EYE; pe = np.linalg.norm(v - al[:, None] * EYE, axis=1)
            if (al > 1.5).any() and (pe[al > 1.5] < 3.2 + .30 * al[al > 1.5]).any() or (size > 8 and np.linalg.norm(p - HERO) < 24): continue   # (nothing stands before GRB2, no giant beside it)
            if T.query(q, distance_upper_bound=far)[0].min() < far: continue
            add(k, Q, p); got += 1; T = cKDTree(np.concatenate(occ))
        say(f'   {k}: {got}')
    ms, sc, O, kv = shade(I, r)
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
ST = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)          # a molecule's own z stands up
def lay(a, b, u, v):
    """The turn that lays a on u, and b as near to v as that allows."""
    f = lambda p, q: np.stack([norm(p), norm(q - p * (q @ p) / (p @ p)), np.cross(norm(p), norm(q - p * (q @ p) / (p @ p)))], 1)
    return f(np.array(u, float), np.array(v, float)) @ f(np.array(a, float), np.array(b, float)).T
WX, WZ, WY = 46.0, 38.0, 40.0
def bend(x, z): d = smoothstep(5, 26, np.hypot(x, z)); return d * (1.9 * np.sin(x / 17 + .6) * np.sin(z / 14 + 1.1) + 1.1 * np.sin(x / 9.5 - z / 12)) + .22 * np.sin(x / 3.1 + 1.3 * np.sin(z / 5)) * np.sin(z / 3.7)
def cut_at(x): return 8.6 - .0032 * x * x + .5 * np.sin(x * .21 + .4) + .35 * np.sin(x * .53) - 8.1 * np.exp(-((x - .1) / 7.5) ** 2)   # (the sheet is cut back at the receptor, whose two threads stand free in it)
def wall():
    """A piece of the cell's outer wall with what is around it: its lipids one by one, the proteins that stand in it, the crowd just
    below, two threads of actin, a few antibodies and albumins outside, sugar chains; and in front a receptor at work."""
    r = rng(6); X = []; I = []; occ = []; ph = []
    inside = lambda x, z: ((np.abs(x) / WX) ** 3 + (np.abs(z + 2) / WZ) ** 3 < 1) & (z < cut_at(x))
    def add(k, Q, p, moves=0): I.append((k, Q, np.array(p, float), moves)); occ.append(points(k, r) @ Q.T + p); return len(I) - 1
    at = lambda i, v: I[i][1] @ np.array(v, float) + I[i][2]
    # the receptor: outside its two halves on the twofold axis, the two threads through the sheet, the working pair of enzymes below
    E, K, G, S = (mol(k).info for k in ('egfr', 'kinase', 'grb2', 'sos')); ecto = add('egfr', about(np.array([0, 1., 0]), .5) @ ST, [0, 3.5 - E['ends'][0][2], 0]); kin = add('kinase', about(np.array([0, 1., 0]), .35) @ ST, [.4, -7.6, .3])
    D = np.array([-10.2, -17.2, 6.4]); SP = np.array([-22.5, -8.3, 5.0]); up_ = norm(np.array([.62, .74, -.22])); toward = np.array([.22, .12, 1.])
    a, n = np.array(G['sh2'], float), np.cross(np.array(G['sh3n']) - G['sh2'], np.array(G['sh3c']) - G['sh2']); QG = lay(a, n, up_, toward); QG2 = lay(a, -n, up_, toward); QG = QG if (QG @ G['sh3n'])[0] < (QG2 @ G['sh3n'])[0] else QG2; gp = D - QG @ a
    ends = np.array(S['ras'], float); QS = lay(ends.mean(0) * [1, 0, 0], np.array(S['end'], float), [0, 1, 0], [1, 0, .5]); hero = {'ecto': ecto, 'kin': kin}
    grb = (QG, gp); sos = (QS, SP); fixed = len(I)
    for k, Q, p in (('grb2', *grb), ('sos', *sos)): occ.append(points(k, r) @ Q.T + p)
    line, hel = [], []
    def helix(P0, P1): ax = norm(P1 - P0); e, g = [v[0].astype(float) for v in onb(np.array([ax], F))]; n_ = int(np.linalg.norm(P1 - P0) / .54 * 10); t = np.linspace(0, 1, n_); an = t * np.linalg.norm(P1 - P0) / .54 * 2 * np.pi; return P0 + (P1 - P0) * t[:, None] + .30 * (np.cos(an)[:, None] * e + np.sin(an)[:, None] * g)
    for j, sg in enumerate((1, -1)):
        top = at(ecto, E['ends'][j]); a0, a1 = np.array([sg * .55, 2.6, sg * .35]), np.array([sg * .75, -2.5, -sg * .30]); H = helix(a0, a1); k0 = min((at(kin, q) for q in K['top']), key=lambda q: abs(q[0] - sg * 1.6)); mid = (H[-1] + k0) / 2 + np.array([sg * .9, .25, .5]); hel.append(tube(spline(np.concatenate([[top, (top + H[0]) / 2 + [.1, 0, .1]], H, [mid, k0]]), 170), .21, 7))
    # what else stands in the wall
    stands = [('natk', 6, 7.5), ('glut', 15, 4.2)]; spots = [(0., 0., 9.)]
    for k, m, wide in stands:
        got = 0
        while got < m:
            x, z = (r.random(2) * 2 - 1) * [WX - 4, WZ - 3]
            if not inside(np.array(x), np.array(z + wide * .6)) or (z > -6 and abs(x) < 20) or any(np.hypot(x - a, z - b) < (c + wide) * .72 for a, b, c in spots): continue
            spots.append((x, z, wide)); e = .4; nn = norm(np.array([-(bend(x + e, z) - bend(x - e, z)) / (2 * e), 1, -(bend(x, z + e) - bend(x, z - e)) / (2 * e)], float)); Q = lay([0, 0, 1], [1, 0, 0], nn, [np.cos(got * 2.4), 0, np.sin(got * 2.4)]); add(k, Q, [x, bend(x, z), z]); got += 1
    # threads of actin just under the wall
    for w, c in ((norm(np.array([.93, .05, -.30])), np.array([0, -13.5, -21.])), (norm(np.array([.80, -.12, .48])), np.array([12, -20, -22.]))):
        f = frame(w); a = mol('actin').info
        for j in range(-24, 25):
            p = c + w * j * a['rise']
            if (p[0] / WX) ** 2 + (p[1] / WY) ** 2 + (p[2] / WZ) ** 2 < .95: add('actin', f @ about(np.array([0, 0, 1.]), j * a['turn']), p)
    # the crowd below, clear in front of the receptor; a few large ones outside
    def fill(want, ok, far=1.25, tries=40000):
        for k, m in want:
            got = 0; pr = points(k, r); T = cKDTree(np.concatenate(occ))
            for _ in range(tries):
                if got >= m: break
                p = (r.random(3) * 2 - 1) * [WX, WY, WZ]
                if not ok(p, float(np.linalg.norm(pr, axis=1).max())): continue
                Q = turn(r); q = pr @ Q.T + p
                if T.query(q, distance_upper_bound=far)[0].min() < far: continue
                add(k, Q, p); got += 1; T = cKDTree(np.concatenate(occ))
            say(f'   {k}: {got}')
    def under(p, s): x, y, z = p; return y + s < bend(x, z) - 2.9 and (x / WX) ** 2 + (y / WY) ** 2 + ((z + 2) / WZ) ** 2 < .97 and z + s < cut_at(x) + 5 and not (z + s * .7 > -7 + .12 * abs(x) and -34 < x < 25 and y > -29)
    fill([('proteasome', 2), ('ribosome', 3), ('tric', 3), ('hsp90', 12), ('pkm', 22), ('aldolase', 28), ('gapdh', 44), ('ldha', 30), ('enolase', 48), ('pgk', 44), ('p1433', 40), ('tpi', 34), ('trna', 36), ('ubiquitin', 60)], under)
    fill([('igg', 4), ('albumin', 12)], lambda p, s: p[1] - s > 4 and p[1] < 26 and p[2] < -9 and inside(np.array(p[0]), np.array(p[2] + 4)), 2.0)
    ms, sc, O, kv = shade(I, r); more = {}; cat = []; low = np.array([p[1] < -3 for _, _, p, _ in I]); O[low, 3] *= .85
    for k in dict.fromkeys(x[0] for x in I):
        s = [i for i, x in enumerate(I) if x[0] == k]; more[k] = np.array([[*I[i][2], i >= fixed, *quat(I[i][1]), *O[i], max(kv[i], .55 * low[i]), r.random(), 0, 0] for i in s], F); more[k][:, 3] = 1; cat.append(k)
    # the lipids, a head each, and their light: what stands on the sheet throws its shade on it
    foot = [(I[i][2][0], I[i][2][2], {'natk': 2.7, 'glut': 1.9}[I[i][0]]) for i in range(len(I)) if I[i][0] in ('natk', 'glut')] + [(0, 0, 1.25)]
    for s in (1, -1):
        q = (r.random((60000, 2)) * 2 - 1) * [WX + 1, WZ + 3]; q = q[inside(q[:, 0], q[:, 1])]
        if s < 0: q = q[q[:, 1] > -26]
        for x, z, c in foot: q = q[np.hypot(q[:, 0] - x, q[:, 1] - z) > c]
        t = cKDTree(q); dead = np.zeros(len(q), bool); keep = []
        for i in range(len(q)):
            if dead[i]: continue
            keep.append(i); dead[t.query_ball_point(q[i], .80)] = True
        q = q[keep]; y = bend(q[:, 0], q[:, 1]) + 1.95 * s; X.append(np.stack([q[:, 0], y, q[:, 1], (r.random(len(q)) * .998 + .001) * s], 1))
    X = np.concatenate(X); s = np.sign(X[:, 3]); base = X[:, :3].astype(F) + (s * .5)[:, None].astype(F) * np.array([0, 1, 0], F); dirs = sphere_points(64, 3); L = np.zeros((len(X), 2), F)
    for d in dirs: w = np.where(s > 0, d[1], -d[1]); ok = w > .04; h = sc.hit(base, np.broadcast_to(d.astype(F), base.shape), 22.0); L[:, 0] += ok * w * (1 - h.astype(F))
    L[:, 0] /= sum(max(d[1], 0) for d in dirs); jit = norm(KEY + r.normal(size=(12, 3)) * .07).astype(F); L[:, 1] = np.mean([1 - sc.hit(base, np.broadcast_to(j, base.shape), 90.0).astype(F) for j in jit], 0) * (s > 0) + .28 * (s < 0)
    xs = np.linspace(-WX, WX, 4000); edge = cKDTree(np.stack([xs, cut_at(xs)], 1)).query(X[:, [0, 2]])[0]; side = 1 - ((np.abs(X[:, 0]) / WX) ** 3 + (np.abs(X[:, 2] + 2) / WZ) ** 3); edge = np.minimum(edge, side * 14); o = np.argsort(edge); ne = int((edge < 3.4).sum())
    # sugar chains: on the receptor, the pumps and many lipids, each a stem and two or three arms
    for i in range(len(I)):
        if I[i][0] == 'egfr' or I[i][0] == 'natk': v = ms[i].pos; v = v[v[:, 1] > bend(I[i][2][0], I[i][2][2]) + 4]; c = I[i][2]; line += [(q, norm(q - np.array([c[0], q[1] - 1.5, c[2]]))) for q in v[r.permutation(len(v))[:11 if I[i][0] == 'egfr' else 3]]]
    q = X[(s > 0) & (np.hypot(X[:, 0], X[:, 2]) > 7)]; line += [(p[:3] + [0, .3, 0], norm(np.array([0, 1.6, 0]) + r.normal(size=3) * .5)) for p in q[np.argsort(r.random(len(q)) + 1.1 * Noise(41)(np.stack([q[:, 0] / 46, q[:, 2] * 0, q[:, 2] / 46], 1).astype(F), 3.2))[::-1][:170]]]; T = []
    for p, d in line:
        l = 1.5 + 1.5 * r.random(); m = p + d * l; T.append([*p, r.random(), *m, .20, *lin('#a9d3a4')])
        for _ in range(r.integers(2, 4)): T.append([*m, r.random(), *(m + norm(d + r.normal(size=3) * .55) * (1.4 + 1.9 * r.random())), .18, *lin(('#a9d3a4', '#cfe6b0', '#8fc7b4', '#e8dfa0')[r.integers(4)])])
    hx = Mesh(np.concatenate([m.pos for m in hel]), np.concatenate([hel[0].idx, hel[1].idx + len(hel[0].pos)]), np.concatenate([m.nrm for m in hel])); hx.set(col=lin('#86a8f0'), gloss=F(.4), room=F(0), mem=F(1)); bake(hx, Scene([hx, ms[ecto], ms[kin]]), KEY, rays=80, reach=6., thick=1, soft=.2); hx.set(key=F(1))
    root = [(at(kin, K['end'][i]) * .48 + at(kin, K['top'][i]) * .52).tolist() for i in (0, 1)]; tail = [[*root[0], .425, *D, .19], [*root[1], .545, 13.5, -15.5, 6.5, .19]]   # (rooted inside their enzymes; the fourth number picks a way without a sharp turn)
    info = {'grb2': [*gp.tolist(), *quat(QG).tolist()], 'sos': [*SP.tolist(), *quat(QS).tolist()], 'tails': [[float(v) for v in t] for t in tail], 'anchors': [[*(QS @ e + SP).tolist(), *((QS @ e + SP) * [1, 0, 1] + [0, -1.2, 0]).tolist()] for e in ends], 'edge': ne, 'kinds': cat, 'at': {k: {a: b for a, b in mol(k).info.items()} for k in ('grb2', 'sos', 'shp2')}, 'kin': I[kin][2].tolist()}
    say(f'   {len(I)} molecules, {sum(m.tris for m in ms)} triangles; {len(X)} lipids, {ne} at the edge; {len(T)} sugar threads'); pack(os.path.join(D_, 'wall.bin'), {'helix': hx}, info, {**more, 'lipid': X[o].astype(F), 'lipidL': np.clip(L[o] * 255, 0, 255).astype(np.uint8), 'sugar': np.array(T, F)})
def around():
    """What is round the pore: above it ribosomes on the outer wall and loose, and the cytosol's crowd behind; below, the mesh of the
    lamina under the inner wall and the chromosomes' own thread, wound on its spools (nucleosomes), which keeps clear of the pore."""
    r = rng(8); I = []; occ = [np.zeros((1, 3))]; front = lambda x: (40 - .34 * x) / .94; dirs = sphere_points(64, 5); N_ = mol('nucleosome').info; nm_ = mol('nucleosome')
    def add(k, Q, p): I.append((k, Q, np.array(p, float))); occ.append(points(k, r) @ Q.T + p)
    # the thread on its spools: chains that wander, clear of the pore and of each other
    def free(p): h = np.hypot(p[0], p[2]); return p[1] < -40 and p[1] > -150 and h < 146 and p[2] < front(p[0]) + 8 and not (h < 78 + 10 * np.sin(np.arctan2(p[2], p[0]) * 3) and p[1] > -128) and (p[0] / 150) ** 2 + ((p[1] + 20) / 128) ** 2 + (p[2] / 150) ** 2 < 1
    B, chains = [], []; tries = 0
    while len(B) < 330 and tries < 4000:
        tries += 1; a = r.random() * 6.2832; p = np.array([np.cos(a) * (85 + 55 * r.random()), -46 - 90 * r.random(), np.sin(a) * (85 + 55 * r.random())])
        if not free(p) or (B and np.min(np.linalg.norm(np.array(B) - p, axis=1)) < 13): continue
        c = [p]; d = norm(r.normal(size=3))
        for _ in range(26):
            best = None
            for _ in range(24):
                e = norm(d + r.normal(size=3) * .8); q = c[-1] + e * (13.5 + 3.5 * r.random()); al = np.array(B + c[:-1]) if B or len(c) > 1 else np.full((1, 3), 1e4); g = np.min(np.linalg.norm(al - q, axis=1))
                if free(q) and g > 12.2 and (best is None or g < best[0]): best = (g, q, e)       # (close to what is there already: it packs)
            if best is None: break
            c.append(best[1]); d = best[2]
        if len(c) > 4: chains.append(c); B += c
    T = []; ends = np.array(N_['ends'], float); links = []
    for c in chains:
        last = None
        for i, p in enumerate(c):
            nxt = c[i + 1] if i + 1 < len(c) else p + norm(r.normal(size=3)) * 9; best = None
            for _ in range(40):
                Q = turn(r); a, b = Q @ ends[0] + p, Q @ ends[1] + p
                for f, (u, v) in enumerate(((a, b), (b, a))): s = (np.linalg.norm(u - last) * 1.4 if last is not None else 0) + np.linalg.norm(v - nxt); best = (s, Q, u, v) if best is None or s < best[0] else best
            _, Q, u, v = best; add('nucleosome', Q, p)
            if last is not None: T.append([*last, r.random(), *u, 1.05, *lin('#c9b6f2')])
            last = v
    say(f'   {len(I)} spools on {len(chains)} threads'); L = []
    # the lamina
    while len(L) < 300:
        a, h = r.random() * 6.2832, 74 + 74 * np.sqrt(r.random()); p = np.array([np.cos(a) * h, -27.5 - 4 * r.random(), np.sin(a) * h]); b = r.random() * 6.2832; l = 26 + 26 * r.random(); q = p + np.array([np.cos(b) * l, (r.random() - .5) * 3, np.sin(b) * l])
        if all(70 < np.hypot(x[0], x[2]) < 147 and x[2] < front(x[0]) for x in (p, q)): L.append([*p, r.random(), *q, .95, *(lin('#b083b8') * (.8 + .4 * r.random()))])
    # the ribosomes that stand on the outer wall, and what floats above it
    down = lay([.3, -1, .2], [1, 0, 0], [0, -1, 0], [1, 0, 0]); got = 0
    for _ in range(9000):
        a, h = r.random() * 6.2832, 92 + 48 * r.random(); p = np.array([np.cos(a) * h, 35.5, np.sin(a) * h])
        if got >= 9: break
        if p[2] > front(p[0]) - 12 or min(np.linalg.norm(x[2] - p) for x in I) < 27: continue
        add('ribosome', about(np.array([0, 1., 0]), r.random() * 6.28) @ down, p); got += 1
    def fill(want, ok, far=2.2, tries=30000):
        for k, m in want:
            got = 0; pr = points(k, r); T_ = cKDTree(np.concatenate(occ)); size = float(np.linalg.norm(pr, axis=1).max())
            for _ in range(tries):
                if got >= m: break
                p = (r.random(3) * 2 - 1) * [150, 120, 150]
                if not ok(p, size): continue
                Q = turn(r); q = pr @ Q.T + p
                if T_.query(q, distance_upper_bound=far)[0].min() < far: continue
                add(k, Q, p); got += 1; T_ = cKDTree(np.concatenate(occ))
            say(f'   {k}: {got}')
    def above(p, s): x, y, z = p; h = np.hypot(x, z); return y - s > 26 and h < 146 and z < front(x) - 6 and (x / 150) ** 2 + ((y - 10) / 108) ** 2 + (z / 150) ** 2 < 1 and h > 62 + 14 * np.sin(np.arctan2(z, x) * 2 + 1) and (z < -10 or abs(x) > 84)
    fill([('ribosome', 5), ('proteasome', 5), ('tric', 6), ('hsp90', 26), ('pkm', 46), ('aldolase', 44), ('ldha', 46), ('gapdh', 60), ('enolase', 60), ('p1433', 40)], above)
    FAR = {k[:-2]: k for k in M.LIST if k.endswith('_f')}; I = [(FAR.get(k, k), Q, p) for k, Q, p in I]   # (big and far: fewer triangles)
    ms, sc, O, kv = shade([(k, Q, p) for k, Q, p in I], r); low = np.array([p[1] < 0 for _, _, p in I]); more = {}; cat = []
    for k in dict.fromkeys(x[0] for x in I): s = [i for i, x in enumerate(I) if x[0] == k]; more[k] = np.array([[*I[i][2], 1, *quat(I[i][1]), *O[i], max(kv[i], .5 * low[i]), r.random(), 0, 0] for i in s], F); cat.append(k)
    say(f'   {len(I)} molecules, {sum(m.tris for m in ms)} triangles'); pack(os.path.join(D, 'around.bin'), {}, {'kinds': cat}, {**more, 'linker': np.array(T, F), 'lamina': np.array(L, F)})
for w in what: globals()[w]()
