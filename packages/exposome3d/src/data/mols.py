"""Every substance as the molecule it is: heavy atoms in space, from the authors' own table of SMILES (Zenodo 18793297,
chem_id_smile_dict_final: 8,290 of the 9,887 substances have one). Shapes by RDKit (ETKDG, then MMFF or UFF); one that
will not fold in space keeps its flat drawing with a little depth. Writes a working file that gen.mjs packs.

  python -I mols.py <smiles_final.pickle> <names.json (packages/exposome/data)> <out.npz>
"""
import sys, json, pickle, multiprocessing as mp
import numpy as np
from rdkit import Chem, RDLogger
from rdkit.Chem import AllChem
RDLogger.DisableLog('rdApp.*')
MOST = 150   # heavy atoms kept of one molecule

def best(L):
    # of several forms in the table, the one with the most said about its shape in space; the shortest of those
    out = None
    for s in L:
        m = Chem.MolFromSmiles(s)
        if m is None: continue
        k = (s.count('@'), -len(s))
        if out is None or k > out[0]: out = (k, m)
    return out and out[1]

def work(a):
    i, L = a; m = best(L)
    if m is None: return i, None
    fr = sorted(Chem.GetMolFrags(m, asMols=True, sanitizeFrags=False), key=lambda f: -f.GetNumHeavyAtoms())
    if len(fr) > 1 and fr[0].GetNumHeavyAtoms() >= 6: m = fr[0]   # (a salt: the part that acts, not its sodium)
    try: Chem.SanitizeMol(m)
    except Exception: pass
    n = m.GetNumHeavyAtoms(); flat = 0
    if n == 0: return i, None
    if n == 1: X = np.zeros((1, 3))
    else:
        X = None
        if n <= MOST:
            try:
                h = Chem.AddHs(m); p = AllChem.ETKDGv3(); p.randomSeed = 7; p.maxIterations = 60; p.timeout = 8; p.useRandomCoords = n > 60
                if AllChem.EmbedMolecule(h, p) == 0:
                    try:
                        if AllChem.MMFFHasAllMoleculeParams(h): AllChem.MMFFOptimizeMolecule(h, maxIters=300)
                        else: AllChem.UFFOptimizeMolecule(h, maxIters=300)
                    except Exception: pass
                    X = h.GetConformer().GetPositions()[[a.GetIdx() for a in h.GetAtoms() if a.GetAtomicNum() > 1]]; m = h
            except Exception: X = None
        if X is None or not np.isfinite(X).all() or np.abs(X).max() > 200:
            flat = 1; AllChem.Compute2DCoords(m); X = m.GetConformer().GetPositions()[[a.GetIdx() for a in m.GetAtoms() if a.GetAtomicNum() > 1]]; X = X + np.c_[np.zeros((len(X), 2)), .5 * np.sin(1.7 * X[:, 0] + 2.3 * X[:, 1])]
    Z = np.array([a.GetAtomicNum() for a in m.GetAtoms() if a.GetAtomicNum() > 1])
    ix = {a.GetIdx(): k for k, a in enumerate([a for a in m.GetAtoms() if a.GetAtomicNum() > 1])}
    B = np.array([[ix[b.GetBeginAtomIdx()], ix[b.GetEndAtomIdx()]] for b in m.GetBonds() if b.GetBeginAtomIdx() in ix and b.GetEndAtomIdx() in ix], int).reshape(-1, 2)
    X = X - X.mean(0)
    if len(X) > 2:   # its longest way across, its flattest side to us
        w, V = np.linalg.eigh(X.T @ X); V = V[:, ::-1]
        if np.linalg.det(V) < 0: V[:, 2] *= -1
        X = X @ V
    return i, (X.astype(np.float32), Z.astype(np.uint8), B.astype(np.uint16), flat)

if __name__ == '__main__':
    D = pickle.load(open(sys.argv[1], 'rb')); ids = json.load(open(sys.argv[2]))['id']
    todo = [(i, D[c] if isinstance(D[c], list) else [D[c]]) for i, c in enumerate(ids) if c in D and D[c]]
    print(len(ids), 'substances,', len(todo), 'with a structure', flush=True)
    R = {}
    with mp.Pool(4) as p:
        for k, (i, r) in enumerate(p.imap_unordered(work, todo, chunksize=8)):
            if r is not None: R[i] = r
            if k % 1000 == 999: print(k + 1, flush=True)
    order = sorted(R); n = [len(R[i][1]) for i in order]
    print('drawn', len(order), 'flat', sum(R[i][3] for i in order), 'atoms', sum(n), 'median', np.median(n), 'most', max(n))
    np.savez(sys.argv[3], sub=np.array(order), n=np.array(n), pos=np.concatenate([R[i][0] for i in order]), z=np.concatenate([R[i][1] for i in order]),
             nb=np.array([len(R[i][2]) for i in order]), bond=np.concatenate([R[i][2] for i in order]), flat=np.array([R[i][3] for i in order]))
