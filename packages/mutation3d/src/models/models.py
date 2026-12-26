"""The story's atoms, packed for the page: data/atoms.bin.
  nuc      one row a kind, 24 atoms a row, three RGBA texels an atom: place and radius (nm) | which way it is open, how open | what it is (0 base, 1 sugar, 2 phosphate), how much of its own
           oxygen and nitrogen tone, 0, 0. Kinds: 0-3 DNA A C G T, 4-7 RNA A C G U, 8-11 the loop UUCG (Protein Data Bank 2KOC) in the frame of its closing pair, 12 the two phosphates a free letter brings and loses
  enz      the enzyme and its ring (6TNY): place x, y, z and radius a ball (int16, .001 nm); enzL which way it is open, how open, how much of the key light (int8, 5 a ball); enzC what it is
           (0 the part that copies, 1 the part that proofreads, 2 to 4 its helpers, 5 to 7 the ring)
usage: node tools/forms/python.mjs models.py      (tools/forms/README.md, "Setup"; the entries in ~/muraw/pdb, fetched by hand from files.rcsb.org)
"""
import os
import gemmi, numpy as np
from nuc import RAW, BASE, VDW, step, fit
from enzyme import bake_balls
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import pack
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/')); os.makedirs(OUT, exist_ok=True)
FL = np.diag([1., -1, -1]); turn = np.array([[0, 0, -1.], [0, 1, 0], [1, 0, 0]]); KEY = np.array([-.52, .74, .43]); KEY /= np.linalg.norm(KEY)
# the enzyme's frame in the scene: turned about the helix so that the proofreader stands above the copy and the letters come in towards you
TILT = np.radians(-112); RX = np.array([[1, 0, 0], [0, np.cos(TILT), -np.sin(TILT)], [0, np.sin(TILT), np.cos(TILT)]])
def loop():
    st = gemmi.read_structure(RAW + '2KOC.cif')[0]; R = {r.seqid.num: (r.name, {a.name: np.array([a.pos.x, a.pos.y, a.pos.z]) / 10 for a in r if a.element != gemmi.Element('H')}) for r in st[0]}
    def pf(n, flip): l, at = R[n]; ring = [k for k in BASE[l] if k in at]; return fit(np.array([at[k] for k in ring]), np.array([BASE[l][k] for k in ring]) * ([1, -1, -1] if flip else [1, 1, 1]))
    Q1, t1 = pf(5, False); Q2, t2 = pf(10, True); print('2KOC', ''.join(R[k][0] for k in sorted(R)), 'the closing pair, one strand against the other: %.3f nm' % np.linalg.norm(Q1.T @ -t1 - Q2.T @ -t2))
    out = []
    for n in (6, 7, 8, 9): l, at = R[n]; out.append((l, list(at), np.array([(Q1 @ v + t1 + Q2 @ v + t2) / 2 for v in at.values()]), np.array([VDW[k[0]] for k in at])))
    return out
def tail():
    st = gemmi.read_structure(RAW + '6TNY.cif')[0]; r = [r for c in st for r in c if r.name == 'TTP'][0]; at = {a.name: np.array([a.pos.x, a.pos.y, a.pos.z]) / 10 for a in r}; ring = [k for k in BASE['T'] if k in at and k != 'C7']; Q, t = fit(np.array([at[k] for k in ring]), np.array([BASE['T'][k] for k in ring])); N = ['O3A', 'PB', 'O1B', 'O2B', 'O3B', 'PG', 'O1G', 'O2G', 'O3G']; return N, np.array([Q @ at[k] + t for k in N]), np.array([VDW[k[0]] for k in N])
def main():
    T = np.load(RAW + '../nuc.npy', allow_pickle=True).item(); W = 24; tab = np.zeros((13, W, 12), np.float32); cnt = []
    def row(k, x, r, bent, ao, names):
        cnt.append(len(x)); assert len(x) <= W, len(x)
        for i, n in enumerate(names):
            what = 2 if n in ('P', 'OP1', 'OP2', 'O1P', 'O2P', 'PB', 'PG', 'O3A') or n[:2] in ('O1', 'O2', 'O3') and n[-1] in 'BGA' else 1 if n[-1] == "'" else 0; tab[k, i] = [*x[i], r[i], *bent[i], min(ao[i] * .5, 1.), what, {'O': 1, 'N': .5}.get(n[0], 0), 0, 0]
    for i, l in enumerate(['dA', 'dC', 'dG', 'dT', 'rA', 'rC', 'rG', 'rU']): q = T[l]; row(i, q['x'], q['r'], q['bent'], q['ao'], q['n'])
    L = loop(); X = np.concatenate([q[2] for q in L]); r = np.concatenate([q[3] for q in L]); C = [T['rC'], T['rG']]; other = (np.concatenate([C[0]['x'], C[1]['x'] @ FL.T]), np.concatenate([C[0]['r'], C[1]['r']])); ao, b, _ = bake_balls(X, r, KEY, reach=1.9, others=other); o = 0
    for i, (l, n, x, s) in enumerate(L): row(8 + i, x, s, b[o:o + len(x)], ao[o:o + len(x)], n); o += len(x)
    n, x, s = tail(); ao, b, _ = bake_balls(x, s, KEY, reach=1.9); row(12, x, s, b, ao, n); print('atoms a kind', cnt)
    # the enzyme, turned into the scene, its light baked with the helix in its place
    E = np.load(RAW + '../enzyme.npy', allow_pickle=True).item(); X = E['X'] @ RX.T; r = E['r']; what = np.array([{'A': 0, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7}.get(c, 0) for c in E['C']]); what[(E['C'] == 'A') & (E['S'] >= 304) & (E['S'] <= 533)] = 1
    Q0, d = step('d'); F = [(np.eye(3), np.zeros(3))]
    for _ in range(40): Q, p = F[-1]; F.append((Q @ Q0.T, p - Q @ Q0.T @ d))
    P, S = [], []
    for Q, p in F:
        for l, f in (('dA', np.eye(3)), ('dT', FL)): P.append(T[l]['x'] @ f.T @ (RX @ turn @ Q).T + RX @ turn @ p); S.append(T[l]['r'])
    ao, bent, kv = bake_balls(X, r, KEY, reach=2.6, rays=220, others=(np.concatenate(P), np.concatenate(S))); keep = ao > .012; print('atoms', len(X), 'kept', keep.sum()); X, r, ao, bent, kv, what = X[keep], r[keep], ao[keep], bent[keep], kv[keep], what[keep]
    o = np.argsort(what, kind='stable'); X, r, ao, bent, kv, what = X[o], r[o], ao[o], bent[o], kv[o], what[o]; i8 = lambda v: np.clip(np.round(v * 127), -127, 127).astype(np.int8)
    ex = (E['X'] @ RX.T)[(E['C'] == 'A') & np.isin(E['S'], [316, 318, 402, 515])].mean(0); hold = [(RX @ c).round(3).tolist() for a, b, c in E['tmpl'][:4]]; print('proofreading site', ex.round(2), 'template in', hold)
    pack(f'{OUT}/atoms.bin', {}, extra={'w': W, 'counts': cnt, 'site': ex.round(3).tolist(), 'in': hold, 'tilt': float(TILT), 'n': int(len(X))}, more={'nuc': tab.reshape(-1), 'enz': np.round(np.c_[X, r] * 1000).astype(np.int16).reshape(-1), 'enzL': np.c_[i8(bent), i8(ao * .5), i8(kv)].reshape(-1), 'enzC': what.astype(np.uint8)})
if __name__ == '__main__': main()
