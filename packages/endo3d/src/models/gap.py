"""The gap between nerve and muscle, molecule by molecule, cut open at z = 0. Lengths in nanometres, y up, the nerve above.
usage: python gap.py <out.bin> [--only key,key]
Measured structures from the Protein Data Bank, all human but the SNAREs (rat): the muscle's acetylcholine receptor closed (10VS) and open
(10VW), acetylcholinesterase with the collagen that anchors it (13CO), the messenger's loader (9KKN), the pump of its bubble (6WM2), the
SNARE bundle that pulls the bubble in (3HD7), agrin with LRP4 and MuSK, which gather the receptors (8S9P), the sodium channel (6AGF).
The receptors stand as densely as they do in life, about 10,000 a square micrometre. Set out by hand: where each stands, the collagen's
three-stranded tail (only its end is measured), the felt, the struts under the receptors.
"""
import pickle
import mol as M
from mol import *

OUT = sys.argv[1]; AGAIN = (arg('--only') or '').split(','); CD = os.path.expanduser('~/cellenv/endo/mol'); os.makedirs(CD, exist_ok=True); KEY = norm(np.array([-.52, .74, .43], F))
PRE, POST, HB = 27., -27., 1.95                                     # the two membranes' middles, half a membrane between its heads
def cached(name, f):
    p = os.path.join(CD, name + '.pkl')
    if name not in AGAIN and os.path.exists(p): return pickle.load(open(p, 'rb'))
    say(name); v = f(); pickle.dump(v, open(p, 'wb')); return v
def raw(name, keep=None):
    """An entry's atoms: place, chain, residue, the atom's own key, its entity."""
    st, said = entry(name); names = {}
    for e in st.entities:
        for c in e.subchains: names[c] = said.get(e.name, e.name)
    X, C, R, K, G = [], [], [], [], []
    for ch in st[0]:
        for r in ch:
            g = names.get(r.subchain, '')
            if r.is_water() or (len(r) < 4 and r.name not in ('ALA', 'GLY')) or (keep and not keep(ch.name, r.seqid.num, g)): continue
            for a in r:
                if a.element != gemmi.Element('H'): X.append((a.pos.x / 10, a.pos.y / 10, a.pos.z / 10)); C.append(ch.name); R.append(r.seqid.num); K.append((ch.name, r.seqid.num, a.name)); G.append(g)
    return np.array(X, np.float64), np.array(C), np.array(R), K, np.array(G)
def rise(w):                                                       # the turn that stands the way w up along y
    w = norm(np.asarray(w, float)); a = norm(np.cross(w, [0, 0, 1.] if abs(w[2]) < .9 else [1., 0, 0])); b = np.cross(a, w); return np.stack([a, w, b], 0)   # (rows: x, y, z of the scene)
def tint(C, G, f): memo = {}; return np.array([memo.setdefault((c, g), lin(f(c, g))) for c, g in zip(C, G)], F)
def make(X, C, R, col, tris, sigma, h, parts=None):
    X = X.astype(F)
    if parts is None: return dress(surface(X, residues(C, R), tris, sigma, h), X, col)
    ms, cs = [], []; n = residues(C, R)
    for u in dict.fromkeys(parts): q = parts == u; m = surface(X[q], residues(C[q], R[q]), max(60, int(tris * residues(C[q], R[q]) / n)), sigma, h); ms.append(m); cs.append(col[q][cKDTree(X[q]).query(m.pos, k=6)[1]].mean(1))
    return dress(join(ms), X, col, c=np.concatenate(cs))

SUB = {'alpha': '#ff9f45', 'epsilon': '#fbe2b4', 'delta': '#c9684e', 'beta': '#f3bfd6'}   # (light and dark take turns round the ring, so that its five parts can be told apart)
def receptor(tris, sigma, h):
    X, C, R, K, G = raw('10vs'); Y, _, _, K2, _ = raw('10vw'); prot = np.array(['receptor' in g for g in G]); j = {k: i for i, k in enumerate(K2)}; ok = np.array([k in j for k in K]); D = np.zeros_like(X); Z = np.array([Y[j[k]] if k in j else X[i] for i, k in enumerate(K)])
    A = C == 'A'; tm = prot & (R > 212) & (R < 300); ec = prot & (R < 200); cen = np.array([X[(C == c) & tm].mean(0) for c in 'ABCDE']); top = np.array([X[(C == c) & ec].mean(0) for c in 'ABCDE']); w = top.mean(0) - cen.mean(0); Q = rise(w); mid = cen.mean(0)
    st, qt = fit(Z[ok & ec], X[ok & ec]); Z = Z @ st.T + qt        # (the open form laid on the closed one by the half outside, which holds still; the pore's half turns)
    X = (X - mid) @ Q.T; Z = (Z - mid) @ Q.T; D = np.where(ok[:, None], Z - X, 0); say(f'   opens by {np.linalg.norm(D[ok & tm], axis=1).mean():.2f} nm in the membrane, {np.linalg.norm(D[ok & ec], axis=1).mean():.2f} outside'); f = lambda c, g: next((v for k, v in SUB.items() if 'subunit ' + k in g), '#cfe0c0')
    P = np.array([c if p else 'S' for c, p in zip(C, prot)]); keep = prot | (~prot & (X[:, 1] > 1)); X, C, R, G, D, P = X[keep], C[keep], R[keep], G[keep], D[keep], P[keep]
    for i in np.where(P == 'S')[0]: P[i] = P[P != 'S'][0]
    near = cKDTree(X[prot[keep]]); P = np.where(prot[keep], P, C[prot[keep]][near.query(X)[1]]); m = make(X, C, R, tint(C, G, f), tris, sigma, h, P); d, i = cKDTree(X).query(m.pos, k=12); wt = 1 / (d + .15); mv = (D[i] * wt[..., None]).sum(1) / wt.sum(1)[:, None]; m.set(ax=np.concatenate([mv, np.zeros((len(mv), 1))], 1).astype(F))
    ag = np.array([X[(C == c) & np.isin(R, [93, 149, 190, 198])].mean(0) for c in 'AC']); m.info = {'sites': ag.round(2).tolist(), 'top': float(X[:, 1].max()), 'low': float(X[:, 1].min())}; say(m.info, m.tris); return m
def ache(tris=2500):
    X, C, R, K, G = raw('13co'); E = C == 'E'; e = np.unique(R[E]); a, b = X[E & (R <= e[2])].mean(0), X[E & (R >= e[-3])].mean(0); w = a - b; mid = X.mean(0); Q = rise(w); X = (X - mid) @ Q.T; pal_ = {'A': '#6fc7a4', 'B': '#8ad6b4', 'C': '#6fc7a4', 'D': '#8ad6b4', 'E': '#d9d2b0'}; m = make(X, C, R, tint(C, G, lambda c, g: pal_.get(c, '#cfe0c0')), tris, .40, .22, np.where(np.isin(C, list('ABCDE')), C, 'A'))
    m.info = {'exit': X[E & (R >= e[-3])].mean(0).round(2).tolist(), 'mouths': [X[(C == c) & np.isin(R, [72, 124, 286, 341])].mean(0).round(2).tolist() for c in 'ABCD']}; say(m.info, m.tris); return m
def tail():
    """Three strands of collagen wound into one, 40 nm long, that part at the top to three heads."""
    n = 150; t = np.linspace(0, 1, n); ax = spline([[1.2, 10.5, -1], [3.2, 14.5, -2.6], [2.4, 20, -4.2], [6, 27, -3]], n); T, N, B = frames(ax); ms = []; ends = []
    for k in range(3): a = 2 * np.pi * (k / 3 + t * 22 / 8.6 * 1.0); part = smoothstep(.80, 1., t) ** 1.2; r = .46 + 6.0 * part; q = ax + (np.cos(a)[:, None] * N + np.sin(a)[:, None] * B) * .46 + np.stack([np.cos(2.1 * k + .5) * part * 8.2, part * 1.2 + 0 * t, np.sin(2.1 * k + .5) * part * 8.2], 1); m = tube(q.astype(F), np.where(t > .97, .40, .47), 6); m.normals(); m.set(col=lin(('#d9cf9f', '#cbbf8a', '#e3dcb8')[k])); ms.append(m); ends.append(q[-1])
    m = join(ms); m.set(gloss=F(.4), room=F(0), mem=F(1)); bake(m, Scene([m]), KEY, rays=80, reach=4., thick=1, soft=.2); m.set(key=F(1)); m.info = {'ends': np.array(ends).round(2).tolist()}; return m
def snare(tris=1000):
    X, C, R, K, G = raw('3hd7', lambda c, r, g: c in 'ABCD' and ('Vesicle' in g and r < 95 or 'Syntaxin' in g and r < 266 or 'Synaptosomal' in g)); w = X[(C == 'B') & (R > 255)].mean(0) - X[(C == 'B') & (R < 200)].mean(0); Q = rise(w); X = (X - X.mean(0)) @ Q.T; c = {'A': '#6f9fe0', 'B': '#e07a6a', 'C': '#8fcf7a', 'D': '#a9dc8c'}; m = make(X, C, R, tint(C, G, lambda k, g: c[k]), tris, .34, .18, C); m.info = {'half': float(np.ptp(X[:, 1]) / 2), 'ends': [X[(C == 'A') & (R > 90)].mean(0).round(2).tolist(), X[(C == 'B') & (R > 261)].mean(0).round(2).tolist()]}; say(m.info); return m
def loader(tris=1100, sigma=.32, h=.18):
    X, C, R, K, G = raw('9kkn'); g = np.array(['Vesicular' in x for x in G]); X = X - X[g].mean(0); w = np.linalg.eigh(np.cov(X[g].T))[1]; from_ = None
    # (its helices run through the membrane: their mean way is the axis)
    ca_ = {r: X[(R == r)].mean(0) for r in np.unique(R[g])}; rs = sorted(ca_); v = np.array([ca_[r + 7] - ca_[r] for r in rs if r + 7 in ca_ and np.linalg.norm(ca_[r + 7] - ca_[r]) > .95]); a = np.linalg.eigh(v.T @ v)[1][:, 2]; Q = rise(a); X = X @ Q.T; m = make(X, C, R, tint(C, G, lambda c, g: '#c79ae0'), tris, sigma, h); m.info = {}; return m
def pump(tris=2400):
    X, C, R, K, G = raw('6wm2', lambda c, r, g: 'SidK' not in g and len(c) == 1); ring = np.array(['proteolipid' in g for g in G]); head = np.array(['catalytic' in g or 'brain' in g for g in G]); prot = np.array(['ATPase' in g or 'kappa' in g or 'Renin' in g for g in G]); a, b = X[ring].mean(0), X[head].mean(0); Q = rise(b - a); X = (X - a) @ Q.T; X, C, R, G, ring, head = X[prot], C[prot], R[prot], G[prot], ring[prot], head[prot]; f = lambda c, g: '#a9845e' if 'proteolipid' in g or '116' in g else '#d3ab7e' if 'catalytic' in g else '#b98a5c' if 'brain' in g else '#e2c8a4'; m = make(X, C, R, tint(C, G, f), tris, .62, .36); m.info = {}; say('pump', X.min(0).round(1), X.max(0).round(1)); return m
def gather(tris=2200):
    X, C, R, K, G = raw('8s9p'); c = {'A': '#b98fa8', 'B': '#9a84ac', 'C': '#b7a08c'}; prot = np.isin(C, list('ABC')); w = X[C == 'A'].mean(0) * .5 + X[C == 'B'].mean(0) * .5 - X[C == 'C'].mean(0); Q = rise(w); X = (X - X[C == 'C'].mean(0)) @ Q.T; m = make(X, C, R, tint(C, G, lambda k, g: c.get(k, '#cfe0c0')), tris, .42, .24, np.where(prot, C, 'B')); m.info = {'low': float(X[:, 1].min())}; say('gather', X.min(0).round(1), X.max(0).round(1)); return m
def channel(tris=1500):
    st, _ = oriented('6agf'); X, C, R, G = atoms((st, {})); b = X[C == 'B'][:, 2].mean(); X = X * (np.array([1, -1, -1], F) if b < 0 else 1); X = np.stack([X[:, 0], X[:, 2], -X[:, 1]], 1); m = make(X.astype(float), C, R, tint(C, G, lambda c, g: '#58b8c8' if c == 'A' else '#a9dce0'), tris, .42, .24, np.where(C == 'B', 'B', 'A')); m.info = {}; say('channel', X.min(0).round(1), X.max(0).round(1)); return m
MAKE = {'achr': lambda: receptor(4600, .34, .18), 'achr_m': lambda: receptor(1900, .36, .20), 'achr_f': lambda: receptor(900, .44, .26), 'ache': ache, 'tail': tail, 'snare': snare, 'vacht': loader, 'vacht_f': lambda: loader(400, .38, .2), 'pump': pump, 'gather': gather, 'nav': channel}

# ------------------------------------------------------------------ the stage --
n1, n2, n3 = Noise(51), Noise(52), Noise(53)
XB, RB = 46., 17.                                                   # where the muscle's skin turns down into a fold, and how sharply
def skin(s, z):
    """The muscle's skin: a level crest, then a turn down into the fold; its place and its way out."""
    s = np.asarray(s, float); z = np.asarray(z, float); q = np.stack([s / 60, z / 60, z * 0], -1).reshape(-1, 3).astype(F); wob = 1.7 * n1(q, 1.3).reshape(s.shape); a = np.clip((s - XB) / RB, 0, np.pi / 2 * .97); over = np.maximum(s - XB - RB * np.pi / 2 * .97, 0); x = np.where(s < XB, s, XB + RB * np.sin(a) + over * np.cos(a)); y = np.where(s < XB, 0, -RB * (1 - np.cos(a)) - over * np.sin(a)); n = np.stack([np.sin(a), np.cos(a), 0 * a], -1); y = y + -.0016 * np.clip(s + 20, -80, 60) ** 2 * (s < XB) - .0016 * 66 ** 2 * (s >= XB) + .0016 * 66 ** 2 * 0; return np.stack([x, y + POST, z], -1) + n * wob[..., None], n
S0, S1, ZB = -96., 128., -76.
def spread(n, dist, box, r, hexed=None):                           # places at least dist apart
    q = r.random((n, 2)) * (np.array(box[1]) - box[0]) + box[0]; t = cKDTree(q); dead = np.zeros(n, bool); k = []
    for i in range(n):
        if dead[i]: continue
        k.append(i); dead[t.query_ball_point(q[i], dist)] = True
    return q[k]
def turn_to(n, a):                                                  # y to n, then about it by a
    n = np.asarray(n, float); e = norm(np.cross(n, [0, 0, 1.])); g = np.cross(e, n); c, s = np.cos(a), np.sin(a); return np.stack([e * c + g * s, n, -e * s + g * c], 1)
def turn_face(n, face, to=-.32):                                    # y to n, turned so that its own direction `face` (x, z) looks at the eye, a little to the left
    want = np.array([np.sin(to), 0, np.cos(to)]); return min((turn_to(n, a) for a in np.linspace(0, 2 * np.pi, 181)), key=lambda Q: -float(norm(Q @ np.array([np.sin(face), 0, np.cos(face)])) @ want))
def quat_rot(Q, v): return Q @ v
def quat(Q):
    w = np.sqrt(max(0, 1 + Q[0, 0] + Q[1, 1] + Q[2, 2])) / 2
    if w < 1e-4: v, u = np.linalg.eigh(Q); return np.append(u[:, 2], 0)
    return np.array([(Q[2, 1] - Q[1, 2]) / (4 * w), (Q[0, 2] - Q[2, 0]) / (4 * w), (Q[1, 0] - Q[0, 1]) / (4 * w), w])

if __name__ == '__main__':
    P = {k: cached(k, f) for k, f in MAKE.items()}; r = rng(17); I = []           # I: (key, turn, place, mark)
    # who gathers the receptors, the enzymes' feet, then the receptors between them
    feet = np.array([[-62., -20.], [-8., -46.], [33., -14.], [-74., -60.]]); G2 = np.array([[-22., -62.], [40., -50.]]); q = np.array([[S0 + 5 + 10.55 * (i + .5 * (j % 2)), -4.2 - 9.14 * j] for j in range(8) for i in range(17)]) + r.normal(size=(136, 2)) * .55; q = q[q[:, 0] < XB + RB * 1.2]   # (rows, as in the electric ray's sheets)
    free = np.ones(len(q), bool)
    for p, d in [(g, 8.6) for g in G2]: free &= np.linalg.norm(q - p, axis=1) > d
    q = q[free]; pos, nn = skin(q[:, 0], q[:, 1]); o = np.argsort(-q[:, 1]); rec = []; hero = int(np.argmin(np.hypot(q[o, 0] + 9, 3 * (q[o, 1] + 4.2)))); si = np.array(P['achr'].info['sites']); mid = si[0][[0, 2]] / np.hypot(*si[0][[0, 2]]) + si[1][[0, 2]] / np.hypot(*si[1][[0, 2]]); face = np.arctan2(mid[0], mid[1])
    for j, i in enumerate(o): k = 'achr' if q[i, 1] > -8.5 else 'achr_m' if q[i, 1] > -28 else 'achr_f'; I.append((k, turn_to(nn[i], r.random() * 6.28) if j != hero else turn_face(nn[i], face), pos[i], 0)); rec.append([*pos[i], *nn[i]])
    say(f'{len(o)} receptors on {(XB + RB * 1.15 - S0) * -ZB / 1e6:.4f} square micrometres: {len(o) / ((XB + RB * 1.15 - S0) * -ZB / 1e6):.0f} a square micrometre')
    heads = []
    for j, f in enumerate(feet):
        p, n = skin(f[:1], f[1:]); a = [2.2, 4.4, .6, 5.6][j]; Q = turn_to([0, 1., 0], a); p = p[0] + [0, 2.2, 0]; I.append(('tail', Q, p, 0))
        for k, e in enumerate(P['tail'].info['ends']): h = Q @ np.array(e) + p; w = norm(np.array([np.cos(2.1 * k + .5) * .55, .85, np.sin(2.1 * k + .5) * .55])); Q2 = turn_to(Q @ w, r.random() * 6.28); c = h - Q2 @ np.array(P['ache'].info['exit']) + Q2 @ [0, .5, 0]; I.append(('ache', Q2, c, 0)); heads.append(c)
    for j, g in enumerate(G2): p, n = skin(g[:1], g[1:]); I.append(('gather', turn_to(n[0], [.4, 2.6][j]), p[0] + [0, 3.0 - P['gather'].info['low'], 0], 0))
    sv = [(86., -8.), (90., -30.), (100., -18.), (104., -46.), (88., -56.), (112., -10.), (116., -32.), (100., -66.)]
    for s, z in sv: p, n = skin(np.array([s]), np.array([z])); I.append(('nav', turn_to(n[0], r.random() * 6.28), p[0], 0))
    # the nerve's side: the bubble that will open stands at 0; the others behind it and beside it
    VES = [[0, PRE + 2 + 29.0, 0, 22.5], [-57, PRE + 28.4, -27, 21.5], [58, PRE + 30, -44, 22.5], [-24, PRE + 46, -66, 21.], [33, PRE + 78, -38, 22.], [-46, PRE + 80, -52, 22.5], [96, PRE + 62, -58, 21.5], [-104, PRE + 52, -58, 22.], [4, PRE + 104, -70, 22.], [-98, PRE + 100, -40, 21.5], [78, PRE + 108, -62, 22.]]
    docks = [(0, 0)] + [(VES[1][0], VES[1][2])]
    for d, (x, z) in enumerate(docks):
        for k in range(6):
            a = np.pi * (1.06 + k * .176) if d == 0 else 2 * np.pi * k / 6 + .3; w = np.array([-np.cos(a), -.44, -np.sin(a)]); I.append(('snare', turn_to(norm(w), 1.2 + k), np.array([x, PRE + 6.3, z]) + np.array([np.cos(a), 0, np.sin(a)]) * (P['snare'].info['half'] + 3.4), 2 if d == 0 else 0))
    for v, vs in enumerate(VES):
        for k in range(5 if v else 4):
            u = norm(r.normal(size=3) * [1, .6, 1] + ([0, .35, -.6] if v == 0 else [0, 0, .7])); u = norm(u); u[2] = min(u[2], -.12) if v == 0 else u[2]; u = norm(u); I.append(('vacht_f' if v else 'vacht', turn_to(u, r.random() * 6.28), np.array(vs[:3]) + u * vs[3], 1 if v == 0 else 0))
        if v in (0, 2, 4, 9): u = norm(np.array({0: [-.62, .62, -.42], 2: [.25, .30, .85], 4: [-.65, .1, .7], 9: [.4, -.2, .8]}[v], float)); I.append(('pump', turn_to(u, 1.), np.array(vs[:3]) + u * vs[3], 1 if v == 0 else 0))
    # light: how open each stands, from which side, and the key
    ms = [Mesh((P[k].pos @ Q.T + p).astype(F), P[k].idx, P[k].nrm) for k, Q, p, _ in I]; low = Mesh(*[None] * 0) if 0 else None
    def slab(y): g = np.array([[-110, y, 1], [130, y, 1], [130, y, -90], [-110, y, -90]], F); return Mesh(g, [[0, 1, 2], [0, 2, 3]], np.tile(np.array([0, 1, 0], F), (4, 1)))
    sc = Scene(ms); dirs = sphere_points(80, 1); O = np.zeros((len(I), 4), F); kv = np.zeros(len(I), F); sheetT = Scene([slab(PRE), slab(POST - 3)])
    for i, (k, Q, p, _) in enumerate(I): s = float(np.percentile(np.linalg.norm(P[k].pos - P[k].pos.mean(0), axis=1), 80)); c = ms[i].pos.mean(0); V = 1 - .92 * sc.hit((c + dirs * s * 1.1).astype(F), dirs, 30.).astype(F); V *= 1 - .45 * sheetT.hit(np.broadcast_to(c, dirs.shape).astype(F), dirs, 60.); O[i, 3] = V.mean(); O[i, :3] = (V[:, None] * dirs).mean(0) * 2.2; q_ = c + KEY * s * 1.1 + norm(r.normal(size=(24, 3))) * s * .55; kv[i] = 1 - sc.hit(q_.astype(F), np.broadcast_to(KEY, q_.shape).astype(F), 200.).mean()
    more = {}; cat = []
    for k in dict.fromkeys(x[0] for x in I): s = [i for i, x in enumerate(I) if x[0] == k]; more[k + 'I'] = np.array([[*I[i][2], 1, *quat(I[i][1]), *O[i], kv[i], r.random(), 0, I[i][3]] for i in s], F); cat.append(k)
    # the lipids' heads, each with its light: x, y, z, and which side
    def lit(X, N, keyless=0.):
        L = np.zeros((len(X), 2), F); b = (X + N * .5).astype(F); w_ = 0
        for d in sphere_points(56, 3): w = np.maximum((N * d).sum(1), 0); ok = w > .04; L[:, 0] += ok * w * (1 - .95 * sc.hit(b, np.broadcast_to(d, b.shape), 24.).astype(F)); 
        L[:, 0] /= sum(max(d[1], 0) for d in sphere_points(56, 3)); L[:, 1] = np.mean([1 - sc.hit(b, np.broadcast_to(norm(KEY + r.normal(size=3) * .08), b.shape), 120.).astype(F) for _ in range(10)], 0) * ((N @ KEY) > -.1); return np.clip(L, 0, 1)
    D = 1.22; q = spread(260000, D, ([S0, ZB], [S1, 0]), r); LX, LL = [], []
    for sg in (1, -1): a = q + r.normal(size=q.shape) * .12; a[:, 1] = np.minimum(a[:, 1], -.02); p, n = skin(a[:, 0], a[:, 1]); X = p + n * HB * sg; LX.append(np.concatenate([X, np.full((len(X), 1), sg)], 1)); LL.append(lit(X, n * sg))
    more['skin'] = np.concatenate(LX).astype(F); more['skinL'] = np.round(np.concatenate(LL) * 255).astype(np.uint8)
    q = spread(330000, D, ([-132., ZB], [142, 0]), r); LX, LL = [], []
    def wall(x, z): return 1.5 * n2(np.stack([x / 60, z / 60, 0 * z], 1).astype(F), 1.1) * smoothstep(12, 40, np.hypot(x, z)) + .0011 * np.maximum(np.abs(x) - 24, 0) ** 2 + .0007 * np.maximum(-z - 20, 0) ** 2
    for sg in (1, -1): a = q + r.normal(size=q.shape) * .12; a[:, 1] = np.minimum(a[:, 1], -.02); X = np.stack([a[:, 0], PRE + wall(a[:, 0], a[:, 1]) + HB * sg, a[:, 1]], 1); LX.append(np.concatenate([X, np.full((len(X), 1), sg)], 1)); LL.append(lit(X, np.tile([0, 1. * sg, 0], (len(X), 1))))
    more['wall'] = np.concatenate(LX).astype(F); more['wallL'] = np.round(np.concatenate(LL) * 255).astype(np.uint8)
    # the bubble that opens: its heads by their share of its skin from the top down and the way round (half a bubble: what lies behind the cut)
    R0 = VES[0][3]; n = int(2 * np.pi * R0 ** 2 / (D * D * .86)); g = np.clip((np.arange(n) + .5 + r.normal(size=n) * 9) / n, .0005, .9995); ph = np.pi + np.clip((np.arange(n) * .6180339887 % 1) + r.normal(size=n) * .004, 0, 1) * np.pi; more['cap'] = np.stack([g, ph], 1).astype(F)
    b = norm(r.normal(size=(60000, 3))); t = cKDTree(b); dead = np.zeros(len(b), bool); k = []
    for i in range(len(b)):
        if not dead[i]: k.append(i); dead[t.query_ball_point(b[i], 1.46 / 24)] = True
    b = b[k]; more['ball'] = b.astype(F)
    # the felt between them: long threads tied where they meet
    Z = np.concatenate([(r.random((9000, 3)) * [150, 17, 72] + [-94, -9, -73]), (r.random((2500, 3)) * [22, 66, 72] + [72, -74, -73])]); keep = []; t = cKDTree(Z); dead = np.zeros(len(Z), bool)
    for i in range(len(Z)):
        if dead[i]: continue
        keep.append(i); dead[t.query_ball_point(Z[i], 10.5)] = True
    Z = Z[keep]; d, j = cKDTree(Z).query(Z, k=4); E = np.array(sorted({tuple(sorted((i, int(q)))) for i in range(len(Z)) for q, l in zip(j[i][1:], d[i][1:]) if l < 21})); E = E[[np.hypot(*((Z[a] + Z[b]) / 2)[[0, 2]]) > 13 for a, b in E]]; hd = np.array(heads); m_ = (Z[E[:, 0]] + Z[E[:, 1]]) / 2; dd = m_[:, None] - hd[None]; E = E[~((np.hypot(dd[..., 0], dd[..., 1]) < 8.5) & (dd[..., 2] > -3)).any(1)]   # (a window in front of the enzymes)
    tie = []
    for Q, p in [(x[1], x[2]) for x in I if x[0] == 'tail']: e = Q @ np.array([1.2, 10.5, -1]) + p; b = Z[np.argsort(np.linalg.norm(Z - e, axis=1))[:5]]; tie += [np.concatenate([e + r.normal(size=3) * .3, x]) for x in b] + [np.concatenate([e + Q @ [.5, 1.6, -.4], x]) for x in b[:2]]
    more['felt'] = np.concatenate([np.concatenate([Z[E[:, 0]], Z[E[:, 1]]], 1), np.array(tie)]).astype(F)
    # inside the nerve: threads from bubble to bubble and down to the wall, which hold the bubbles in their places
    V_ = np.array([v[:3] for v in VES[1:]]); VR = np.array([v[3] for v in VES[1:]]); web = []; X = np.stack([r.uniform(-128, 138, 4200), PRE + r.uniform(5, 128, 4200), r.uniform(-74, -3, 4200)], 1); X = X[(np.linalg.norm(X[:, None] - V_[None], axis=2) > VR + 3.2).all(1) & (np.hypot(X[:, 0], X[:, 1] - PRE - 50) > 40) & (X[:, 1] > PRE + 5 + wall(X[:, 0], X[:, 2]))]; t = cKDTree(X); dead = np.zeros(len(X), bool); k = []
    for i in range(len(X)):
        if not dead[i]: k.append(i); dead[t.query_ball_point(X[i], 12.5)] = True
    X = X[k]; d, j = cKDTree(X).query(X, k=4); E = np.array(sorted({tuple(sorted((i, int(q)))) for i in range(len(X)) for q, l in zip(j[i][1:3], d[i][1:3]) if l < 24})); web = [np.concatenate([X[a], X[b]]) for a, b in E if all(np.linalg.norm((X[a] + X[b]) / 2 - c) > R_ + 2 for c, R_ in zip(V_, VR))]
    for x in X:
        dv = np.linalg.norm(x - V_, axis=1) - VR; i = int(np.argmin(dv))
        if dv[i] < 13: web.append(np.concatenate([x, V_[i] + norm(x - V_[i]) * (VR[i] + 1.6)]))
        if x[1] - PRE - wall(x[None, 0], x[None, 2])[0] < 15: web.append(np.concatenate([x, [x[0] + r.normal() * 3, PRE + wall(x[None, 0], x[None, 2])[0] + 2, min(x[2] + r.normal() * 3, -1)]]))
    more['web'] = np.array(web).astype(F)
    # at the cut the two tails of each lipid show
    tl = []
    for k, f in (('skin', lambda a: skin(a[:, 0], a[:, 1])), ('wall', None)):
        h = more[k]; h = h[h[:, 2] > -2.6]
        for x in h:
            if k == 'skin': dn = np.zeros(3); c_ = more['skin'][:, :3]; o_ = h[h[:, 3] != x[3]]; dn = o_[np.argmin(np.linalg.norm(o_[:, :3] - x[:3], axis=1)), :3] - x[:3]; dn = dn / np.linalg.norm(dn)
            else: dn = np.array([0, -x[3], 0.])
            sd = norm(np.cross(dn, [0, 0, 1.]))
            for q_ in (-.24, .24): tl.append(np.concatenate([x[:3] + dn * .45 + sd * q_, x[:3] + dn * 1.85 + sd * (q_ * 1.5 + r.normal() * .1)]))
    more['tails'] = np.array(tl).astype(F)
    # the struts that hold the receptors together from below, and what they are tied to
    rc = np.array(rec); foot = rc[:, :3] - rc[:, 3:] * 9.2; d, j = cKDTree(foot).query(foot, k=5); E = np.array(sorted({tuple(sorted((i, int(q)))) for i in range(len(foot)) for q, l in zip(j[i][1:], d[i][1:]) if l < 15})); dn = foot - rc[:, 3:] * r.uniform(5, 15, (len(foot), 1)) + r.normal(size=foot.shape) * 2.4; more['strut'] = np.concatenate([np.concatenate([foot[E[:, 0]], foot[E[:, 1]]], 1), np.concatenate([foot, dn], 1)]).astype(F)
    # the membranes' middles, dark, so that nobody looks through between the heads
    gx = np.linspace(S0, S1, 65); gz = np.linspace(ZB, -.3, 13); a, b = [v.ravel() for v in np.meshgrid(gx, gz)]; more['skinG'] = skin(a, b)[0].astype(F); a, b = [v.ravel() for v in np.meshgrid(np.linspace(-132, 142, 111), np.linspace(ZB, -.3, 32))]; more['wallG'] = np.stack([a, PRE + wall(a, b), b], 1).astype(F)
    say({k: len(v) for k, v in more.items()}); info = {k: getattr(P[k], 'info', {}) for k in P}; more['rec'] = rc.astype(F); info['hero'] = hero; info['mouths'] = [(quat_rot(I[i][1], np.array(m)) + I[i][2]).round(2).tolist() for i in range(len(I)) if I[i][0] == 'ache' for m in P['ache'].info['mouths']]; more['head'] = np.array(heads, F); tr = sum(P[k].tris * len(more[k + 'I']) for k in cat); say(f'{len(I)} molecules, {tr} triangles')
    pack(OUT, {k: P[k] for k in cat}, {'info': info, 'kinds': cat, 'ves': VES, 'pre': PRE, 'post': POST, 'hb': HB, 'R0': R0, 'skin': [XB, RB]}, more)
