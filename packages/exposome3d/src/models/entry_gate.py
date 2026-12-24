"""data/entry_gate.bin: the gate of the scene "entry" (sets/entry.js), in nanometres, its axis along y, the cytosol above (+y), the nucleus below, its middle at 0.

  spoke  one of the eight spokes of a human nuclear pore: 7R5J (Mosalaganti et al. 2022, the pore as it stands open in a living cell), every part of it that is known there but the
         ring in the lumen; with it one thread to the cytosol (after NUP358, whose length is known, not its way) and one stave of the basket, drawn after pictures of whole nuclei
  skins  the two membranes of the nucleus, which are one: it turns over at the pore. A half turn of it, cut open towards us. Drawn: its place is where 7R5J has the parts that sit in it
  fg     the threads that fill the channel (the FG repeats of NUP62, 54, 58, 98 and 214): each begins where 7R5J has its last known amino acid; its way is a chain that settled by itself
  held   the receptor's three minders of 8QMO as one coarse model, for when they are small in the picture

Run: python entry_gate.py [part ...] (as entry.py, whose tools it takes; EXPO_PDB holds 7R5J.cif.gz, 14 MB)."""
import sys, os, pickle
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from entry import *

MID, SEAM, HALF, TH = 97.7, 46.8, 15.0, 2.15              # the middle of the pore along its axis in the file; how near to the axis the skin comes (its middle), half the way between the two skins there, half a skin's thickness
SPOKES = [np.radians(a) for a in (-67.5, -22.5, 22.5, 67.5)]   # (seen from the middle: away from us and to both sides; the four towards us are left out, so that one looks in)
def about(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])   # (a turn about the axis)
def turned_to(m, a): R = about(a); o = Mesh(m.pos @ R.T, m.idx, m.nrm @ R.T); o.at = dict(m.at); return o

_A = None
def asym():
    """One spoke's alpha carbons: x to the right, y along the axis, z towards the axis: it stands behind the middle"""
    global _A
    if _A is not None: return _A
    p = os.path.join(PDB, '7R5J.cif.gz')
    if not os.path.exists(p): urllib.request.urlretrieve('https://files.rcsb.org/download/7R5J.cif.gz', p)
    s = gemmi.read_structure(p); o = list(s.assemblies[0].generators[0].operators) if len(s.assemblies[0].generators) == 1 else [g.operators[0] for g in s.assemblies[0].generators]
    R = np.array(o[1].transform.mat.tolist())[:2, :2]; c = np.linalg.solve(np.eye(2) - R, np.array(o[1].transform.vec.tolist())[:2]); X, C, N = [], [], []
    for ch in s[0]:
        for r in ch:
            for a in r:
                if a.name == 'CA': X.append(a.pos.tolist()); C.append(ch.name); N.append(r.seqid.num)
    X = np.array(X); X[:, :2] -= c; X[:, 2] -= MID * 10; X /= 10; C = np.array(C); N = np.array(N); k = np.array([q[0] in 'ABCDHIJ' and len(q) == 2 for q in C]); m = X[k][:, :2].mean(0); a = np.arctan2(m[1], m[0])
    e = np.array([np.cos(a), np.sin(a)]); t = np.array([e[1], -e[0]]); P = np.stack([X[:, :2] @ t, X[:, 2], -(X[:, :2] @ e)], 1)   # (right-handed)
    assert np.linalg.det(np.array([[t[0], t[1], 0], [0, 0, 1], [-e[0], -e[1], 0]])) > .99; _A = Atoms(P, C, N, np.array(['CA'] * len(P)), C, np.array(['C'] * len(P))); return _A
def tone(c):
    n = c[0]; two = len(c) == 2
    if two and n == '0': return '#9fb08a'
    if two and n == '4': return '#7f9a9a'
    return {'L': '#7f93b4', 'K': '#8ba0bd', 'R': '#7488aa', 'P': '#8a98b6', 'M': '#7c94ad', 'S': '#94a6bf', 'Q': '#94a6bf', 'O': '#8fa3b8', 'N': '#86a0b4', 'D': '#8aa7a6', 'C': '#a28cb4', 'B': '#94809f', 'A': '#b8949f', 'V': '#c4a888', 'W': '#c4a888',
            'U': '#c9b07e', 'J': '#cfae78', 'H': '#c6a36c', 'I': '#d3b684', 'E': '#7f9a9a', 'F': '#a6a08f', 'T': '#9388ba'}.get(n, '#8d93a8')
def rope(P, r=.95, off=.85, pitch=13.0, step=1.25, sides=5, col='#8d93a8', thin=.35):
    """Two strands wound round one another, as the long parts of a cell are"""
    L = np.linalg.norm(np.diff(np.asarray(P, float), axis=0), axis=1).sum(); C = spline(P, max(4, int(L / step))); _, N, B = frames(C); s = np.linspace(0, L, len(C)); out = []
    for k in (0, np.pi):
        a = 2 * np.pi * s / pitch + k; m = tube(C + off * (np.cos(a)[:, None] * N + np.sin(a)[:, None] * B), r * (1 - thin * smoothstep(L - 4, L, s)), sides); m.set(col=np.tile(lin(col), (len(m.pos), 1)), rough=.55); out.append(m)
    return join(out)
def polar(r, y, a): return [r * np.sin(a), y, -r * np.cos(a)]

def skins(cut=True, nr=52, na=54, out=84):
    """The skin's two sides along one line: in from afar over the cytosol's side, round the edge of the pore, out again below; and the cut faces"""
    n0 = nr // 3; t = np.concatenate([np.linspace(1, 0, n0, endpoint=False) ** 1.25, np.zeros(0)]); far = SEAM + HALF + (out - SEAM - HALF) * t; a = np.linspace(np.pi / 2, -np.pi / 2, nr - 2 * n0)
    def line(d):                                         # d: how far from the skin's middle, + to the water outside
        flare = lambda r: 1.6 * smoothstep(0, 24, r - SEAM - HALF)
        up = np.stack([far, HALF + d + flare(far)], 1); arc = np.stack([SEAM + HALF - (HALF + d) * np.cos(a), (HALF + d) * np.sin(a)], 1); dn = up[::-1] * [1, -1]; return np.concatenate([up, arc, dn])
    O, I = line(TH), line(-TH); th = np.linspace(-np.pi / 2, np.pi / 2, na); w = Noise(21)
    def sheet(L, th, sign):
        n, k = len(L), len(th); P = np.stack([np.outer(L[:, 0], np.sin(th)), np.repeat(L[:, 1:], k, 1), -np.outer(L[:, 0], np.cos(th))], -1).reshape(-1, 3).astype(F); T = norm(np.gradient(L, axis=0)); q = np.stack([-T[:, 1], T[:, 0]], 1) * sign; N = np.stack([np.outer(q[:, 0], np.sin(th)), np.repeat(q[:, 1:], k, 1), -np.outer(q[:, 0], np.cos(th))], -1).reshape(-1, 3).astype(F)
        i = np.arange(n - 1)[:, None] * k; j = np.arange(k - 1)[None]; f = np.stack([i + j, i + j + 1, i + k + j, i + j + 1, i + k + j + 1, i + k + j], -1).reshape(-1, 3); v = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); f = f if ((v * N[f].mean(1)).sum(1) > 0).mean() > .5 else f[:, ::-1]; return Mesh(P, f, N)
    wave = lambda P: P + np.stack([0 * P[:, 0], .55 * w.fbm(P, .09, 2) * smoothstep(50, 66, np.hypot(P[:, 0], P[:, 2])), 0 * P[:, 0]], 1).astype(F); ms = [sheet(O, th, 1), sheet(I, th[::2], -1)]
    if ms[0].nrm[len(ms[0].nrm) // 2] @ ms[0].pos[len(ms[0].nrm) // 2] > 0: ms[0].nrm *= -1; ms[0].idx = ms[0].idx[:, ::-1]   # (the pore's own edge looks to the axis)
    if ms[1].nrm[len(ms[1].nrm) // 2] @ ms[1].pos[len(ms[1].nrm) // 2] < 0: ms[1].nrm *= -1; ms[1].idx = ms[1].idx[:, ::-1]
    for s in (-1, 1):                                    # the two cut faces, towards us
        n = len(O); P = np.concatenate([np.stack([s * L[:, 0], L[:, 1], 0 * L[:, 0]], 1) for L in (O, I)]).astype(F); i = np.arange(n - 1); f = np.concatenate([np.stack([i, i + 1, n + i], 1), np.stack([i + 1, n + i + 1, n + i], 1)]); v = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); f = np.where(v[:, 2:3] > 0, f, f[:, ::-1]); ms.append(Mesh(P, f, np.tile(np.array([0, 0, 1], F), (2 * n, 1))))
    for m in ms: m.pos = wave(m.pos); m.set(col=np.tile(lin('#ffffff'), (len(m.pos), 1)), rough=.6)
    return ms

def part_spoke():
    A = asym(); A = A[np.array([not (len(c) == 2 and c[0] == '1') for c in A.c])]; m = skin(A, 12500, .85, .33, grow=3.0, soft=.40, nsoft=.45); ks = sorted(set(A.c)); T = np.array([lin(tone(c)) for c in ks]); ix = {c: i for i, c in enumerate(ks)}; paint(m, A, lambda A: T[[ix[c] for c in A.c]], 0, .56)
    r = rng(3); a0 = np.radians(4)
    fil = rope([polar(51, 36, a0), polar(54, 44, a0 + .10), polar(50, 53, a0 - .02), polar(55, 62, a0 + .12), polar(49, 72, a0 + .05)], col='#9fb08a')
    bas = rope([polar(51, -31, .02), polar(54, -42, .05), polar(50, -56, -.03), polar(38, -72, .04), polar(23, -85, 0)], r=1.1, off=1.0, pitch=15, col='#9d8fbd')
    q = np.linspace(-PI / 8, PI / 8, 15); ho = [polar(21 + .5 * np.cos(16 * x), -86 + .9 * np.cos(8 * x), x) for x in q]; hoop = rope(ho, r=1.1, off=1.0, pitch=np.linalg.norm(np.diff(np.array(ho), axis=0), axis=1).sum(), step=.9, col='#a99bc6', thin=0); s = join([m, fil, bas, hoop]); S = skins(); rest = [turned_to(s, a) for a in (PI / 4, -PI / 4, PI / 2)]
    n = s.tris; s = seen(s, Scene([s, *rest, *[x for x in skins(na=54)]]), rays=48); say(f'   {n} -> {s.tris} triangles that can be seen')
    light(s, [*rest, *S], rays=160, reach=16, calm=2); s.set(key=.35 + .65 * s.at['key']); return dict(mesh=dict(spoke=s))
def part_skins():
    ms = skins(); s = get('spoke', [])['mesh']['spoke']; oth = [turned_to(s, a) for a in SPOKES]; m = join(ms); light(m, oth, rays=160, reach=14, calm=1); return dict(mesh=dict(skins=m))

def part_fg(n=30, step=1.55):
    """The channel's threads: they begin at the ends of the known parts and are chains of 1.55 nm steps that keep off one another and off the ring; settled by a few hundred small moves"""
    A = asym(); r = rng(8); S = []; ends = [(c, 0) for c in ('J0', 'J1', 'J2', 'J3', 'J4', 'H0', 'H1', 'H2', 'H3', 'I0', 'I1', 'I2', 'I3', 'U1', 'U2', 'U3', 'U4', 'U5', 'U6')] + [('V0', 1), ('I0', 1), ('I2', 1)]
    for a in SPOKES:
        R = about(a)
        for c, e in ends: x = A.x[A.c == c]; k = A.r[A.c == c]; S.append(R @ x[np.argmax(k) if e else np.argmin(k)])
    S = np.array(S); m = len(S); X = np.zeros((m, n, 3)); X[:, 0] = S; way = -S * [1, 0, 1]; way /= np.linalg.norm(way, axis=1, keepdims=True); up = np.where(S[:, 1:2] > 20, 1, 0)
    for i in range(1, n): d = r.normal(size=(m, 3)) + way * (1.5 if i < 13 else .2) - [0, .5, 0] * up; X[:, i] = X[:, i - 1] + step * d / np.linalg.norm(d, axis=1, keepdims=True)
    body = np.concatenate([(about(a) @ A.x[::3].T).T for a in SPOKES]); tb = cKDTree(body)
    for it in range(420):
        heat = .30 * (1 - it / 420); P = X.reshape(-1, 3); t = cKDTree(P); f = np.zeros_like(P); pr = t.query_pairs(2.6, output_type='ndarray'); pr = pr[np.abs(pr[:, 0] - pr[:, 1]) > 2]; d = P[pr[:, 0]] - P[pr[:, 1]]; l = np.linalg.norm(d, axis=1, keepdims=True) + 1e-6; g = d / l * (2.6 - l) * .35; np.add.at(f, pr[:, 0], g); np.add.at(f, pr[:, 1], -g)
        q, j = tb.query(P); e = P - body[j]; f += np.where(q < 2.4, (2.4 - q) * .5, 0)[:, None] * e / (q[:, None] + 1e-6); rr = np.hypot(P[:, 0], P[:, 2]); f[:, 1] -= .02 * np.sign(P[:, 1]) * np.maximum(np.abs(P[:, 1]) - 24, 0); f[:, 2] -= .06 * np.maximum(P[:, 2] - 16, 0); f -= .010 * np.minimum(rr, 30)[:, None] * np.stack([P[:, 0], 0 * rr, P[:, 2] - 4], 1) / (rr[:, None] + 1); P = P + f + heat * r.normal(size=P.shape); X = P.reshape(X.shape); X[:, 0] = S
        for _ in range(6):                               # (every step keeps its length)
            for s0 in (0, 1): d = X[:, s0 + 1::2] - X[:, s0:-1:2][:, :X[:, s0 + 1::2].shape[1]]; l = np.linalg.norm(d, axis=2, keepdims=True); c = d * (1 - step / l) * .5; X[:, s0 + 1::2] -= c; X[:, s0:-1:2][:, :c.shape[1]] += c
            X[:, 0] = S
    Y = X.copy(); Y[:, 1:-1] = .5 * X[:, 1:-1] + .25 * (X[:, :-2] + X[:, 2:]); Y[:, 1:-1] = .5 * Y[:, 1:-1] + .25 * (Y[:, :-2] + Y[:, 2:]); X = Y; rr = np.hypot(X[..., 0], X[..., 2]); say(f'   {m} threads, r {rr.min():.1f} to {rr.max():.1f}, y {X[..., 1].min():.1f} to {X[..., 1].max():.1f}, z to {X[..., 2].max():.1f}'); return dict(mesh={}, fg=np.clip(np.round(X * 400), -32767, 32767).astype(np.int16), n=n)

def part_about():
    """Who stands about the gate: ribosomes on the skin's outer side (4UG0, a human one), and one of a cell's commonest proteins, coarse"""
    p = os.path.join(PDB, '4UG0.cif.gz')
    if not os.path.exists(p): urllib.request.urlretrieve('https://files.rcsb.org/download/4UG0.cif.gz', p)
    s = gemmi.read_structure(p); s.setup_entities(); X, C = [], []
    for ch in s[0]:
        for r in ch:
            for a in r:
                if a.name in ('CA', 'P'): X.append(a.pos.tolist()); C.append(ch.name)
    X = np.array(X) / 10; C = np.array(C); big = np.array([c.startswith('L') for c in C]); o = X.mean(0); up = X[~big].mean(0) - X[big].mean(0); up /= np.linalg.norm(up)   # (the small half up, away from the skin it stands on)
    A = Atoms(X - o, C, np.arange(len(X)), C, C, np.array(['C'] * len(X))); x = norm(np.cross(up, [.3, .2, 1])); Q = np.stack([x, up, np.cross(x, up)]); A = A.at(Q); rna = np.array([c in ('L5', 'L7', 'L8', 'S2') for c in A.c]); say('   ribosome', len(A), A.x.min(0).round(1), A.x.max(0).round(1), sorted(set(C))[:6])
    m = skin(A, 3000, .7, .5, grow=3.6, soft=.4, nsoft=.5); paint(m, A, lambda A: np.array([lin(('#8f8a72' if q else '#a79f86') if b else ('#7f8f7c' if q else '#97a68c')) for q, b in zip(rna, big)]), 0, .7); light(m, rays=160, reach=9); m.set(key=1.0); lo = float(m.pos[:, 1].min())
    e = small('3B97', 420, ['#8fa6a4', '#a0b2ae'], .45, chains='AB', nsoft=.75); light(e, rays=96, reach=2.5); e.set(key=1.0); return dict(mesh=dict(ribo=m, eno=e), low=round(lo, 2))

def part_held():
    M = get_hold(); m = join([M[k] for k in ('ha', 'hb', 'xap')]); t = cKDTree(m.pos); at = m.at; q = simplify(Mesh(m.pos, m.idx, m.nrm), 11000); _, i = t.query(q.pos); q.at = {k: v[i] for k, v in at.items() if k != 'kind'}; say('   held', q.tris); return dict(mesh=dict(held=q))
def get_hold(): return pickle.load(open(os.path.join(CACHE, 'entry-hold.pkl'), 'rb'))['mesh']

PARTS = dict(spoke=part_spoke, skins=part_skins, fg=part_fg, about=part_about, held=part_held)
def get(k, again):
    p = os.path.join(CACHE, f'gate-{k}.pkl')
    if k not in again and os.path.exists(p): return pickle.load(open(p, 'rb'))
    say(k); v = PARTS[k](); pickle.dump(v, open(p, 'wb')); return v
if __name__ == '__main__':
    again = sys.argv[1:]; V = {k: get(k, again) for k in PARTS}; M = {}
    for v in V.values(): M.update(v['mesh'])
    for m in M.values(): [m.at.pop(k, None) for k in ('sky', 'thin')]
    write('entry_gate', meshes=M, arrays={'fg': V['fg']['fg']}, meta=dict(fgn=V['fg']['n'], seam=SEAM, half=HALF, th=TH, ribo=V['about']['low']))
