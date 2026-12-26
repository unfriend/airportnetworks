"""The chain of proteins that carries a message from the cell's surface to its nucleus, atom by atom, packed for the page: data/relay.bin.
Every one is a measured structure from the Protein Data Bank; where a protein changes its shape both shapes are taken and every atom knows its place in either:
  top, base  the receptor for EGF, outside the cell: 3NJP (two of them joined, open), its folded shape 1NQL; its head (residues 1 to 309) swings on a hinge against the rest
  egf        the message itself, epidermal growth factor (3NJP)       tm    the receptor's rod through the membrane (2M20)
  kin        its working part inside (2GS6; the pair made with the crystal's own symmetry, one kinase pushing the other awake)
  grb        GRB2 (1GRI)        sos   SOS holding RAS (1NVU)         ras   K-RAS switched on (6XI7) and off (6OIM)
  gdp, gtp   what it holds      raf   RAF's hands on RAS (6XI7)      drug  sotorasib (6OIM)
  braf, mek  the two enzymes, one holding the other (6U2G)            erk   ERK asleep (1ERK) and awake (2ERK)
How they stand to one another where no entry shows it (tails and links have no fixed shape) is ours. Lengths in nm; y is up, the membrane's middle at y 0.
usage: python relay.py <folder with the .cif files> <out.bin>
"""
import sys
import gemmi, numpy as np
from scipy.spatial import cKDTree
from balls import bake_balls, VDW, fit
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import pack
RAW, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2]; KEY = np.array([-.52, .74, .43]); KEY /= np.linalg.norm(KEY); R0 = {'C': .17, 'N': .155, 'O': .152, 'S': .18, 'P': .18, 'F': .147, 'Mg': .15, 'Cl': .175, 'Zn': .139}
S = {}
def model(e): S[e] = S.get(e) or gemmi.read_structure(RAW + e + '.cif'); return S[e][0]
def atoms(e, c, lo=-999, hi=9999, lig=None, off=0):
    out = {}
    for ch in model(e):
        if ch.name != c: continue
        for r in (ch.get_ligands() if lig else ch.get_polymer()):
            if lig and r.name not in lig: continue
            n = r.seqid.num - off
            if not lig and not lo <= n <= hi: continue
            for a in r:
                if a.element.name in ('H', 'D') or a.altloc not in ('\0', 'A'): continue
                out[(r.name if lig else '', n, a.name)] = (np.array([a.pos.x, a.pos.y, a.pos.z]) / 10, R0.get(a.element.name, .17), r.name, a.element.name)
    return out
X = lambda A, k=None: np.array([A[q][0] for q in (k or A)])
ca = lambda A, lo, hi: [q for q in A if q[2] == 'CA' and lo <= q[1] <= hi]
def onto(A, B, lo, hi):   # what brings A onto B, by their shared CA atoms
    k = [q for q in ca(A, lo, hi) if q in B]; Q, t = fit(X(A, k), X(B, k)); d = X(A, k) @ Q.T + t - X(B, k); print('   %d CA, %.3f nm' % (len(k), np.sqrt((d ** 2).sum(1).mean()))); return Q, t
mv = lambda A, Q, t: {k: (Q @ v[0] + t, *v[1:]) for k, v in A.items()}
def axes(up, front):   # a turn that brings `up` to +y and `front` as near to +z as it goes
    u = up / np.linalg.norm(up); f = front - (front @ u) * u; f /= np.linalg.norm(f); return np.array([np.cross(u, f), u, f])
def ry(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
com = lambda A: X(A).mean(0)
def twofold(A, B):   # the axis about which A becomes B
    k = [q for q in A if q[2] == 'CA' and q in B]; Q, t = fit(X(A, k), X(B, k)); w, v = np.linalg.eig(Q); u = np.real(v[:, np.argmin(abs(w - 1))]); return u / np.linalg.norm(u), (X(A, k).mean(0) + X(B, k).mean(0)) / 2

def way_out(A, p, more=None):   # the way on which one leaves the protein soonest, from the point p
    Y = X(A) if more is None else np.concatenate([X(A), more]); D = np.random.default_rng(2).normal(size=(3000, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; v = Y - p; t = v @ D.T; far = np.sqrt(np.maximum((v ** 2).sum(1)[:, None] - t ** 2, 0)); n = ((t > 0) * np.exp(-(far / .7) ** 2)).sum(0); g = D[np.argsort(n)[:60]].mean(0); return g / np.linalg.norm(g)
P, POS, NOTE = {}, {}, {}
# ------------------------------------------------------------------------------ the receptor, outside the cell --
A, B, ga, gb = atoms('3NJP', 'A'), atoms('3NJP', 'B'), atoms('3NJP', 'C'), atoms('3NJP', 'D'); u, m = twofold(A, B); lo = (X(A, ca(A, 600, 614)).mean(0) + X(B, ca(B, 600, 614)).mean(0)) / 2
if (m - lo) @ u < 0: u = -u
Q = axes(u, np.cross(u, com(A) - com(B))); o = m + ((lo - m) @ u) * u; T = lambda D: mv(D, Q, -Q @ o + np.array([0, 3.0, 0])); A, B, ga, gb = T(A), T(B), T(ga), T(gb)
print('receptor pair', X(A).min(0).round(1), X(A).max(0).round(1)); f = atoms('1NQL', 'A'); q1 = onto(f, A, 320, 600); f = mv(f, *q1)   # (the folded one laid on by its lower part)
split = lambda D, a, b: {k: v for k, v in D.items() if a <= k[1] <= b}
top, base, ftop, fbase = split(A, 1, 309), split(A, 310, 614), split(f, 1, 309), split(f, 310, 614); Qh, th = onto(top, ftop, 1, 309); print('   the head swings by %.0f degrees' % np.degrees(np.arccos((np.trace(Qh) - 1) / 2)))
P['top'] = (top, mv(ftop, Qh.T, -Qh.T @ th)); P['base'] = (base, fbase); P['egf'] = (ga, None)
QB, tB = onto(A, B, 1, 614); NOTE['pairB'] = [*QB.reshape(-1), *tB]; NOTE['fold'] = [*Qh.reshape(-1), *th]; k = [('', 309, 'CA'), ('', 310, 'CA')]; NOTE['hinge'] = X(A, [('', 309, 'CA')])[0]
NOTE['egfAt'] = com(ga); NOTE['baseEnd'] = X(A, ca(A, 610, 614)).mean(0)
# ------------------------------------------------------------------------------------------- the rods, the kinases --
t1, t2 = atoms('2M20', 'A'), atoms('2M20', 'B', off=60); u, m = twofold(t1, t2); hel = lambda D: X(D, ca(D, 2, 27)); u *= np.sign((hel(t1)[0] - hel(t1)[-1]) @ u); Q = axes(u, np.cross(u, com(t1) - com(t2))); o = hel(t1).mean(0) / 2 + hel(t2).mean(0) / 2; t1, t2 = mv(t1, Q, -Q @ o), mv(t2, Q, -Q @ o)
P['tm'] = (split(t1, 1, 41), None); q = onto(t1, t2, 1, 41); NOTE['tmB'] = [*q[0].reshape(-1), *q[1]]
k0 = atoms('2GS6', 'A'); st = S['2GS6']; best = None; cell = st.cell; ops = [op for op in st.find_spacegroup().operations()]
a1 = X(k0, ca(k0, 700, 706) + ca(k0, 680, 684) + ca(k0, 755, 760)).mean(0); c1 = X(k0, ca(k0, 918, 926) + ca(k0, 944, 950)).mean(0)
for op in ops:
    for i in range(-2, 3):
        for j in range(-2, 3):
            for l in range(-2, 3):
                fr = lambda v, op=op, i=i, j=j, l=l: np.array([*(lambda p: (p.x, p.y, p.z))(cell.orthogonalize(gemmi.Fractional(*(np.array(op.apply_to_xyz([*(lambda s: (s.x, s.y, s.z))(cell.fractionalize(gemmi.Position(*(v * 10))))])) + [i, j, l]))))]) / 10
                d = np.linalg.norm(fr(c1) - a1)
                if d > .2 and (best is None or d < best[0]): best = (d, fr)
d, fr = best; ax = np.array([fr(v) for v in np.vstack([np.zeros(3), np.eye(3)])]); t = ax[0]; Qk = (ax[1:] - t).T; print('the kinases: the one\'s lower lobe %.2f nm from the other\'s upper' % d)
recv, act = k0, mv(k0, Qk, t); cl = np.linalg.norm(X(act)[:, None][::9] - X(recv)[None, ::9], axis=2).min(); print('   nearest', cl.round(2), 'nm')
up = X(recv, ca(recv, 672, 690)).mean(0) - X(recv, ca(recv, 840, 960)).mean(0) + X(act, ca(act, 672, 690)).mean(0) - X(act, ca(act, 840, 960)).mean(0); Q = axes(up, np.cross(up, com(recv) - com(act))); o = (com(recv) + com(act)) / 2; recv, act = mv(recv, Q, -Q @ o), mv(act, Q, -Q @ o); hi = max(X(recv)[:, 1].max(), X(act)[:, 1].max()); s = np.array([0, -3.6 - hi, 0]); recv, act = mv(recv, np.eye(3), s), mv(act, np.eye(3), s)
P['kin'] = (recv, None); q = onto(recv, act, 670, 990); NOTE['kinB'] = [*q[0].reshape(-1), *q[1]]; NOTE['kinC'] = X(recv, ca(recv, 985, 995)).mean(0); NOTE['kinN'] = X(recv, ca(recv, 669, 675)).mean(0)
# ------------------------------------------------------------------------------------------------- RAS and its two partners --
on, raf = atoms('6XI7', 'A'), atoms('6XI7', 'B'); off = atoms('6OIM', 'A'); off = {(a, n, b): v for (a, n, b), v in off.items()}; core = lambda D: [q for q in ca(D, 1, 166) if not (25 <= q[1] <= 76)]
def lay(A, B): k = [q for q in core(A) if q in B]; Q, t = fit(X(A, k), X(B, k)); return Q, t
q = lay(off, on); off = mv(off, *q); gdp, drug, gtp = mv(atoms('6OIM', 'A', lig=('GDP', 'MG')), *q), mv(atoms('6OIM', 'A', lig=('MOV',)), *q), atoms('6XI7', 'A', lig=('GNP', 'MG'))
sw = [k for k in ca(on, 25, 76) if k in off]; print('RAS: its two arms move by up to %.2f nm' % np.linalg.norm(X(on, sw) - X(off, sw), axis=1).max(), 'missing when off', sorted({k[1] for k in on} - {k[1] for k in off}))
c0 = com(on); tip = X(on, ca(on, 164, 169)).mean(0) - c0; crd = X(raf, [q for q in ca(raf, 143, 149) + ca(raf, 157, 161)]).mean(0) - c0
D = np.random.default_rng(1).normal(size=(40000, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; al = np.concatenate([X(on), X(raf)]) - c0; top_ = (al @ D.T).max(0); up = D[np.argmin((top_ - D @ tip) ** 2 + (top_ - D @ crd) ** 2)]; Q = axes(up, np.cross(com(raf) - c0, up)); F = (Q, -Q @ c0); on, off, gdp, gtp, drug, raf = [mv(v, *F) for v in (on, off, gdp, gtp, drug, raf)]
print('RAS on the membrane: its tail %.2f, RAF\'s loops %.2f under the highest atom' % tuple((max(X(on)[:, 1].max(), X(raf)[:, 1].max()) - (Q @ v)[1]) for v in (tip, crd)), 'RAF lies at', com(raf).round(1)); NOTE['rasTop'] = [max(X(on)[:, 1].max(), X(raf)[:, 1].max())]; NOTE['rasTail'] = X(on, ca(on, 166, 169)).mean(0)
P['ras'] = (on, off); P['gdp'] = (gdp, None); P['gtp'] = (gtp, None); P['drug'] = (drug, None); P['raf'] = (raf, None); NOTE['rafEnd'] = X(raf, ca(raf, 182, 185)).mean(0)
r1, sos, rq = atoms('1NVU', 'R'), atoms('1NVU', 'S'), atoms('1NVU', 'Q'); q = lay(r1, on); sos, rq = mv(sos, *q), mv(rq, *q); P['sos'] = (sos, None)
# (with SOS, RAS stands another way: the tail of the RAS being opened and that of the second one SOS holds both up to the membrane)
t2_ = X(rq, ca(rq, 164, 166)).mean(0); tl = X(on, ca(on, 164, 166)).mean(0); al = np.concatenate([X(on), X(sos), X(rq)]); top_ = (al @ D.T).max(0); up = D[np.argmin((top_ - D @ tl) ** 2 + (top_ - D @ t2_) ** 2)]; Q = axes(up, np.cross(up, com(sos))); print('with SOS: the tails lie %.2f and %.2f under the highest atom' % ((al @ up).max() - tl @ up, (al @ up).max() - t2_ @ up), 'SOS at', (Q @ com(sos)).round(1)); NOTE['sosTurn'] = Q.reshape(-1); NOTE['sosTop'] = [(al @ up).max()]; NOTE['sosEnd'] = X(sos, ca(sos, 1040, 1046)).mean(0)
g = atoms('1GRI', 'A'); sh2 = X(g, ca(g, 67, 67) + ca(g, 86, 86) + ca(g, 88, 90) + ca(g, 107, 109)).mean(0); sh3 = X(g, ca(g, 1, 56)).mean(0); Q = axes(np.cross(sh3 - sh2, [.2, .3, 1.]), np.array([.2, .3, 1.])); Q = Q if (Q @ (sh3 - sh2))[0] > 0 else ry(np.pi) @ Q; g = mv(g, Q, -Q @ com(g)); P['grb'] = (g, None); NOTE['grbIn'] = X(g, ca(g, 67, 67) + ca(g, 86, 86) + ca(g, 88, 90)).mean(0); NOTE['grbOut'] = X(g, ca(g, 1, 56)).mean(0)
# ------------------------------------------------------------------------------------------- the three enzymes in a row --
nm = {c.name: gemmi.one_letter_code([r.name for r in c.get_polymer()]) for c in model('6U2G')}; bc = [c for c in nm if 'GDGGF' not in nm[c] and len(nm[c]) < 290][0]; mc = [c for c in nm if c != bc and len(nm[c]) > 200][0]; braf, mek = atoms('6U2G', bc), atoms('6U2G', mc); bl = atoms('6U2G', bc, lig=('ACP', 'MG')); ml = atoms('6U2G', mc, lig=('ACP', 'MG'))
print('BRAF', bc, len(braf), 'MEK', mc, len(mek), 'its loop is there:', [n for n in (218, 222) if any(k[1] == n for k in mek)])
mid = lambda D: X(D, [k for k in D if k[2] in ('PG', 'PB')]).mean(0); s1 = mid(bl); lp = X(mek, [k for k in mek if 214 <= k[1] <= 226 and k[2] == 'CA']).mean(0); s2 = mid(ml) if ml else X(mek, ca(mek, 97, 97) + ca(mek, 190, 190) + ca(mek, 208, 208)).mean(0)
e1, e0 = atoms('2ERK', 'A'), atoms('1ERK', 'A'); q = onto(e0, e1, 205, 340); e0 = mv(e0, *q); ys = [('', 183, 'CB'), ('', 185, 'CZ')]; print('ERK: its loop moves by up to %.2f nm' % max(np.linalg.norm(e1[k][0] - e0[k][0]) for k in ca(e1, 170, 200) if k in e0))
Qz = lambda a: np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]); b_ = com(braf) - com(mek); w = way_out(mek, s2, X(braf)); Q = Qz(-.25) @ axes(b_, np.cross(w, b_)); print('BRAF against the way out of MEK: %.0f degrees' % np.degrees(np.arccos(b_ @ w / np.linalg.norm(b_)))); F = (Q, -Q @ com(mek)); braf, mek, bl, ml = [mv(v, *F) for v in (braf, mek, bl, ml)]; s1, s2, lp = [Q @ v + F[1] for v in (s1, s2, lp)]
print('BRAF over MEK at', com(braf).round(1), 'MEK\'s own site looks to', s2.round(1), 'the loop BRAF writes on', lp.round(1))
P['braf'] = ({**braf, **bl}, None); P['mek'] = ({**mek, **ml}, None); NOTE['brafSite'] = s1; NOTE['mekLoop'] = lp; NOTE['mekSite'] = s2; NOTE['brafN'] = X(braf, ca(braf, 451, 456)).mean(0)
y = X(e1, ys).mean(0); n = way_out(e1, y); w = Q @ w; print('ways out', n.round(2), w.round(2)); f0 = axes(-n, com(split(e1, 8, 105)) - com(e1)); f1 = axes(w, np.array([.3, 1., .4])); Q = f1.T @ f0; e1, e0 = mv(e1, Q, -Q @ y), mv(e0, Q, -Q @ y); T_ = cKDTree(np.concatenate([X(mek), X(braf)]))
for d in np.arange(0, 6, .05):
    if T_.query(X(e1) + s2 + w * d)[0].min() > .30: break
e1, e0 = mv(e1, np.eye(3), s2 + w * d), mv(e0, np.eye(3), s2 + w * d); print('ERK docks %.2f nm out' % d, com(e1).round(1)); P['erk'] = (e1, e0); NOTE['erkSite'] = s2 + w * d
# ------------------------------------------------------------------------------------------------------- the light --
IN = {'top': NOTE['egfAt'], 'base': NOTE['egfAt'], 'egf': com(P['egf'][0]), 'tm': np.array([0, 3., 0]), 'kin': NOTE['kinN'], 'grb': NOTE['grbIn'], 'sos': NOTE['sosEnd'], 'ras': X(gtp).mean(0), 'gdp': com(gdp), 'gtp': com(gtp), 'drug': com(drug), 'raf': com(on), 'braf': NOTE['brafN'], 'mek': lp, 'erk': NOTE['erkSite']}
names = list(IN); H, bal, lig, mor, wh = {}, [], [], [], []; n0 = 0; i8 = lambda v: np.clip(np.round(v * 127), -127, 127).astype(np.int8); near = {'gdp': 'ras', 'gtp': 'ras', 'drug': 'ras'}
for p in names:
    A, Bm = P[p]; ks = list(A); x = X(A); r = np.array([A[k][1] for k in ks]); c = x.mean(0) if p not in near else X(P['ras'][0]).mean(0); oth = None
    if p in near: oth = (X(P['ras'][0]), np.array([v[1] for v in P['ras'][0].values()]))
    ao, bent, kv = bake_balls(x, r, KEY, reach=2.6, rays=160, others=oth) if oth is None else bake_balls(x, r, KEY, reach=1.2, rays=120)
    y = np.array([Bm[k][0] if Bm and k in Bm else [np.nan] * 3 for k in ks])
    if Bm:   # (an atom that only one of the shapes shows goes along with its nearest neighbour that both show)
        ok = ~np.isnan(y[:, 0]); j = cKDTree(x[ok]).query(x[~ok])[1]; y[~ok] = x[~ok] + (y[ok] - x[ok])[j]; ao2, b2, _ = bake_balls(y, r, KEY, reach=2.6, rays=160); ao = np.maximum(ao, ao2 * .9)
    else: y = x
    d = np.linalg.norm(x - IN[p], axis=1); d = d / d.max(); w = np.zeros(len(ks), np.uint8)
    for i, k in enumerate(ks):
        _, _, rn, el = A[k]
        if p == 'ras' and k[1] == 12: w[i] = 1
        if rn in ('TPO', 'PTR') and k[2] in ('P', 'O1P', 'O2P', 'O3P'): w[i] = 2
        if k[0]: w[i] = 3
        if k[0] == 'GNP' and k[2] in ('PG', 'O1G', 'O2G', 'O3G', 'N3B'): w[i] = 4
        if el == 'P' and w[i] == 3: w[i] = 5
    keep = (ao > .014) | (w > 0); 
    if Bm: keep &= True
    H[p] = {'i': n0, 'n': int(keep.sum()), 'c': c.round(4).tolist(), 'all': len(ks)}; n0 += int(keep.sum())
    bal.append(np.round(np.c_[x - c, r][keep] * 1000)); mor.append(np.round((y - x)[keep] * 1000)); lig.append(np.c_[i8(bent), i8(ao * .5)][keep]); wh.append(np.c_[w, np.clip(kv * 255, 0, 255), np.clip(d * 255, 0, 255), np.array([hash((k[1] * 7919) % 251) for k in ks])][keep])
print({k: (v['n'], v['all']) for k, v in H.items()}, n0); bal, mor, lig, wh = np.concatenate(bal), np.concatenate(mor), np.concatenate(lig), np.concatenate(wh); print('largest', abs(bal).max(), abs(mor).max())
pack(OUT, {}, extra={'n': n0, 'parts': H, 'note': {k: np.asarray(v, float).round(4).tolist() for k, v in NOTE.items()}}, more={'ball': bal.astype(np.int16).reshape(-1), 'move': mor.astype(np.int16).reshape(-1), 'light': lig.astype(np.int8).reshape(-1), 'what': wh.astype(np.uint8).reshape(-1)})
