"""data/clot_brake.bin: the brake that heparin ties on, all to one scale (U set units an Angstrom, so a nanometre is .04).

  EXPO_PDB=<folder with 1TB6.cif, 3GHG.cif, 1HPN.cif> python clot_brake.py [--draft]

thrombin, antithrombin and its reactive loop as they were measured holding each other with a heparin-like chain laid across both (PDB 1TB6; the enzyme's serine 195 is an alanine there, so that they stay together);
rod: one fibrinogen, 45 nanometres long (3GHG, chains A to F: fibrin's building stone); sugars: one turn-step of a heparin chain, its two sugars, from heparin's own structure in water (1HPN); dna: a loop of
B-DNA, ten and a half letters a turn. Frame of the pair: x from antithrombin to thrombin, the chain across the top towards the viewer; the origin half way between them.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gemmi
from scipy import ndimage as ni
from scipy.spatial import cKDTree
from kit import *
from fut import write, KEY
U = .004; PDB = os.environ.get('EXPO_PDB', '.'); DRAFT = '--draft' in sys.argv
entry = lambda n: gemmi.make_structure_from_block(gemmi.cif.read(os.path.join(PDB, n + '.cif')).sole_block()); POLY = gemmi.EntityType.Polymer
RAD = {'C': 1.80, 'N': 1.60, 'O': 1.50, 'S': 1.85}
def poly(s, c): return [r for ch in s[0] if ch.name == c for r in ch if r.entity_type == POLY]
def atoms(res): return [(r.seqid.num, r.name, a.name, a.element.name, np.array(a.pos.tolist())) for r in res for a in r if a.element.name in RAD and a.altloc in ('\0', 'A')]
def skin(X, R, h, soft, probe=1.4, relief=.42):   # (as in pair_er.py: what a ball of water, rolled over the atoms, cannot get into, a little softened)
    X = np.asarray(X, F); lo = X.min(0) - 6; n = np.ceil((X.max(0) + 6 - lo) / h).astype(int); g = np.zeros(n, bool); k = int(np.ceil((R.max() + probe) / h)) + 1; o = np.stack(np.meshgrid(*[np.arange(-k, k + 1)] * 3, indexing='ij'), -1).reshape(-1, 3)
    for r in np.unique(R):
        for p in X[R == r]: c = np.round((p - lo) / h).astype(int); q = c + o; w = q[((q * h + lo - p) ** 2).sum(1) < (r + probe) ** 2]; g[w[:, 0], w[:, 1], w[:, 2]] = True
    s = probe - (ni.distance_transform_edt(g) * h - ni.distance_transform_edt(~g) * h); lab, _ = ni.label(s > 0); s = np.where((s > 0) & (lab != lab[0, 0, 0]), -.5, s); s = ni.gaussian_filter(s.astype(F), soft / h); v = np.full(n, 9, F)
    for p, r in zip(X, R): c = np.floor((p - lo) / h).astype(int); q = c + o[(o ** 2).sum(1) < (4 / h) ** 2]; w = tuple(q.T); np.minimum.at(v, w, (np.linalg.norm(q * h + lo - p, axis=1) - r).astype(F))
    s = smin(s + F(relief), ni.gaussian_filter(v, .22 / h), .3); return lambda P: ni.map_coordinates(s, ((np.asarray(P, F) - lo) / h).T, order=1, mode='nearest').astype(F), lo, X.max(0) + 6
rad = lambda A: np.array([RAD[a[3]] for a in A], F)

# ------------------------------------------------------------------ the pair --
S = entry('1TB6'); TH = atoms(poly(S, 'L') + poly(S, 'H')); AT = atoms(poly(S, 'I')); RCL = range(379, 398); sug = [np.mean([a.pos.tolist() for a in r], 0) for ch in S[0] if ch.name == 'B' for r in ch]
cT, cA = np.mean([a[4] for a in TH], 0), np.mean([a[4] for a in AT], 0); o = (cT + cA) / 2; x = norm(cT - cA); z = np.mean(sug, 0) - o; z = norm(z - x * (z @ x)); y = np.cross(z, x); t = np.radians(38); z, y = z * np.cos(t) - y * np.sin(t), y * np.cos(t) + z * np.sin(t); V = np.stack([x, y, z]); T = lambda p: (np.asarray(p, float) - o) @ V.T
sug = T(np.array(sug)); say('the chain lies', (sug * U).round(3)[[0, 4, 8, 13, 15]].tolist()); h = .8 if DRAFT else .45; got = {}
def charge(P, A):   # (basic patches a little bluer, acid ones a little warmer)
    q = [(a[4], 1 if (a[1], a[2]) in (('LYS', 'NZ'), ('ARG', 'CZ')) else -1 if (a[1], a[2]) in (('ASP', 'CG'), ('GLU', 'CD')) else 0) for a in A]; q = [(p, s) for p, s in q if s]; X = T(np.array([p for p, _ in q])); s = np.array([s for _, s in q]); d = np.linalg.norm(P[:, None] - X[None], axis=2); return (s * np.exp(-(d / 6.5) ** 2)).sum(1)
def body(name, A, tris, col, soft=.55):
    f, lo, hi = skin(T(np.array([a[4] for a in A])), rad(A), h, soft); m = solid(f, lo, hi, h * 1.15, tris, e=.5, least=200); q = np.clip(charge(m.pos, A) * .55, -1, 1)[:, None]; c = lin(col); m.set(col=np.clip(c * (1 + np.where(q > 0, q * [-.16, .02, .20], -q * [.16, -.04, -.12])), 0, 1), rough=.6); got[name] = m; return m
rcl = [a for a in AT if a[0] in RCL]; rest = [a for a in AT if a[0] not in RCL]
m = body('thrombin', TH, 3000 if DRAFT else 9000, '#b4694c'); site = T(np.mean([a[4] for a in TH if (a[0], a[2]) in ((57, 'NE2'), (195, 'CB'), (102, 'CG'))], 0)); d = np.linalg.norm(m.pos - site, axis=1); m.set(kind=np.clip(255 * np.exp(-(d / 9.5) ** 2) * 1.25, 0, 255)[:, None])
body('anti', rest, 3000 if DRAFT else 10000, '#8fa3b8'); body('loop', rcl, 900 if DRAFT else 2400, '#e8d9b0', .4)
sc = Scene(list(got.values()))
for k, m in got.items():
    ctx = sc if k != 'loop' else Scene([got['loop'], got['anti']]); lone = Scene([got[k]] if k != 'loop' else [got['loop']])   # (each as it is alone: they come together only at the end)
    bake(m, lone, KEY, rays=48 if DRAFT else 128, reach=26, soft=.14, thick=5, eps=.12); a0 = m.at['ao'].copy(); bake(m, lone, KEY, rays=48 if DRAFT else 128, reach=5.5, soft=.14, thick=5, eps=.12); m.at['ao'] = np.clip(a0, 0, 1) ** 1.3 * (.35 + .65 * m.at['ao']); even(m, 'ao'); even(m, 'key', 2); m.at['key'] = .25 + .75 * m.at['key']; m.at['thin'] *= .4; m.pos = (m.pos * U).astype(F)
hin = T(np.array([next(a[4] for a in AT if a[0] == n and a[2] == 'CA') for n in (378, 398)])) * U; tip = T(next(a[4] for a in AT if a[0] == 393 and a[2] == 'CA')) * U; say('loop: hinges', hin.round(3).tolist(), 'its tip', tip.round(3).tolist(), 'the site', (site * U).round(3).tolist())

# ------------------------------------------------------------------- the rod --
A = [a for c in 'ABCDEF' for a in atoms(poly(entry('3GHG'), c))]; X = np.array([a[4] for a in A]); c = X - X.mean(0); _, _, vt = np.linalg.svd(c, full_matrices=False); vt[2] = np.cross(vt[0], vt[1]); X = (c @ vt.T).astype(F); tr = cKDTree(X); say('the rod:', np.ptp(X, axis=0).round().tolist(), 'A,', len(X), 'atoms')
def rodf(P):
    d = tr.query(np.asarray(P, F), k=40)[0]; g = -np.log(np.exp(-((d / F(4.1)) ** 2)).sum(1) + F(1e-30)); return (F(4.1) * (np.sqrt(np.maximum(g + F(3.7), 0)) - F(1.876))).astype(F)   # (in angstroms, as the mesher wants it: a field that grows faster than distance leaves holes)
hr = 2.4 if DRAFT else 1.5; m = solid(rodf, X.min(0) - 13, X.max(0) + 13, hr, 1100 if DRAFT else 2900, e=1.6, least=400); mid = np.exp(-(m.pos[:, 0] / 38) ** 2)[:, None]; end = (1 / (1 + np.exp(-(np.abs(m.pos[:, 0]) - 150) / 12)))[:, None]; m.set(col=lin('#c2b6b4') * (1 - mid) + lin('#a88f9a') * mid, rough=.58); m.at['col'] = (m.at['col'] * (1 - .0 * end) + end * (lin('#d6ccc4') - lin('#c2b6b4'))).astype(F)
bake(m, Scene([m]), KEY, rays=48 if DRAFT else 128, reach=22, soft=.2, thick=8, eps=.3); m.at['ao'] = np.clip(m.at['ao'], 0, 1) ** 1.4; even(m, 'ao'); even(m, 'key', 2); m.at['key'] = .4 + .6 * m.at['key']; m.pos = (m.pos * U).astype(F); got['rod'] = m

# --------------------------------------------------------------- the sugars --
s = entry('1HPN')[0][0]; Y = [np.array([a.pos.tolist() for a in r if a.element.name != 'H']) for r in s]; E = [[a.element.atomic_number for a in r if a.element.name != 'H'] for r in s]; N0 = [[a.name for a in r if a.element.name != 'H'] for r in s]
def fit(A, B):
    a, b = A.mean(0), B.mean(0); u, _, w = np.linalg.svd((A - a).T @ (B - b)); d = np.sign(np.linalg.det(w.T @ u.T)); Q = w.T @ np.diag([1, 1, d]) @ u.T; return Q, b - Q @ a
i = 4; same = [n for n in N0[i] if n in N0[i + 2]]; P1 = np.concatenate([np.array([Y[i][N0[i].index(n)] for n in same]), Y[i + 1]]); P2 = np.concatenate([np.array([Y[i + 2][N0[i + 2].index(n)] for n in same]), Y[i + 3]]); Q, tt = fit(P1, P2); ang = np.arccos(np.clip((np.trace(Q) - 1) / 2, -1, 1)); ax = norm(np.array([Q[2, 1] - Q[1, 2], Q[0, 2] - Q[2, 0], Q[1, 0] - Q[0, 1]])); rise = tt @ ax + (Q @ np.zeros(3)) @ ax; rise = float((P2.mean(0) - P1.mean(0)) @ ax)
if rise < 0: ax, rise, ang = -ax, -rise, -ang
c0 = np.linalg.lstsq(np.eye(3) - Q + np.outer(ax, ax), tt - ax * rise + ax * (ax @ P1.mean(0)), rcond=None)[0]; e1 = norm(np.cross(ax, [0, 0, 1.0])); e2 = np.cross(ax, e1); W = np.concatenate([Y[i], Y[i + 1]]) - c0; W = np.stack([W @ ax, W @ e1, W @ e2], 1); W[:, 0] -= W[:, 0].mean(); el = E[i] + E[i + 1]; say(f'heparin: {len(W)} atoms in two sugars, {rise:.2f} A on and {np.degrees(ang):.0f} degrees round a step, {np.hypot(W[:, 1], W[:, 2]).max():.1f} A from its axis at the most')

# ------------------------------------------------------------------- the DNA --
C = spline([(.66, .16, -.46), (.42, .02, -.26), (.17, -.13, -.08), (-.06, -.155, .02), (-.20, -.03, .06), (-.15, .12, .055), (.0, .17, .03), (.13, .09, .01), (.19, -.04, .06), (.31, -.19, .05), (.50, -.28, -.12), (.70, -.30, -.38)], 1400); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = l[-1]; at = lambda q: np.stack([np.interp(q, l, C[:, k]) for k in range(3)], 1).astype(F)
bp = 3.4 * U; nb = int(L / bp); n = nb * 3; q = np.linspace(0, nb * bp, n); K = at(q); Tn, N1, B1 = frames(K); ph = 2 * np.pi * q / (10.5 * bp); r = 9.4 * U; go = lambda a: K + (np.cos(a)[:, None] * N1 + np.sin(a)[:, None] * B1) * r; parts = []; mid = lambda q: np.exp(-(((q / L) - .46) / .17) ** 4)
for k, a in ((0, 0.0), (1, np.radians(143))):
    s_ = tube(go(ph + a), 2.5 * U * (1 + .16 * np.cos(2 * np.pi * q / bp)), 5); g = mid(np.r_[np.repeat(q, 5), q[0], q[-1]]); s_.set(col=lin('#c9a777') * (1 - g[:, None]) + lin('#f0c983') * g[:, None], rough=.45, kind=(255 * g)[:, None]); parts.append(s_)
g_ = rng(11); BASE = [('#8fb4a8', '#b98aa0'), ('#b98aa0', '#8fb4a8'), ('#8d93bd', '#c9b98a'), ('#c9b98a', '#8d93bd')]
for i in range(nb):
    qq = (i + .5) * bp; k = np.array([qq]); f_ = [np.array([np.interp(qq, q, v[:, c]) for c in range(3)]) for v in (K, N1, B1)]; a = 2 * np.pi * qq / (10.5 * bp); e = [f_[0] + (np.cos(a + w) * f_[1] + np.sin(a + w) * f_[2]) * r * .86 for w in (0.0, np.radians(143))]; ce = (e[0] + e[1]) / 2 * .55 + f_[0] * .45; c2 = BASE[int(g_.integers(4))]; gg = float(mid(k)[0])
    for w in (0, 1): s_ = tube(np.array([e[w], ce]), 1.55 * U, 4, caps=False); s_.set(col=lin(c2[w]), rough=.5, kind=np.array([[gg * 160]])[0]); parts.append(s_)
m = join(parts); bake(m, Scene([m]), KEY, rays=48, reach=.12, soft=.2, thick=.02, eps=6e-4); m.at['ao'] = np.clip(m.at['ao'], 0, 1) ** 1.2; got['dna'] = m; say(f'the loop: {nb} pairs of letters, {m.tris} triangles')

# ------------------------------------------------- one that nobody has met --
import heroes
heroes.H['new'] = ('Cc1ccc(cc1)C(=O)NC2CCN(CC2)c3ncccn3', '#c9bcaa'); m, mm = heroes.sculpt('new', 5000); m.set(col=np.ones((len(m.pos), 3)) * lin('#cfc3b2') * (.86 + .14 * (m.at['kind'][:, :1] > 1)), rough=.86); got['new'] = m
for k, m in got.items():   # (a net under the simplifier: no open edge, no face turned inside out)
    _, w = np.unique(np.round(m.pos, 6), axis=0, return_inverse=True); I = w.reshape(-1)[m.idx]; e = np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); _, c = np.unique(e, axis=0, return_counts=True); f_ = np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]); say(f'{k}: {(c == 1).sum()} open edges, {((f_ * m.nrm[m.idx].mean(1)).sum(1) < 0).sum()} faces inside out of {m.tris}')
write('clot_brake', meshes=got, arrays=dict(sugar=np.round(W * 256).astype(np.int16), sugarZ=np.array(el, np.uint8)), meta=dict(U=U, chain=(sug * U).round(4).tolist(), hinge=hin.round(4).tolist(), tip=tip.round(4).tolist(), site=(site * U).round(4).tolist(), rise=round(rise * U, 5), turn=round(float(ang), 4), at=(T(cA) * U).round(4).tolist(), th=(T(cT) * U).round(4).tolist(), rod=round(float(np.ptp(X[:, 0])) * U, 4), gene=at(np.array([.30, .38, .46, .54, .62]) * L).round(4).tolist()))
