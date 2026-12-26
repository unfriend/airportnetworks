"""data/heroes.bin: the molecules the story follows, each sculpted as one piece: its atoms balls, its bonds rods, joined softly where they meet; hydrogens and all.
Shapes: RDKit (ETKDG and MMFF) from each one's structure; where the story shows it in a protein, the set takes that structure's own pose and turns this model into it
(meta.<name>.x: every heavy atom's place in this model, in the order of its SMILES, so that a set can lay it on a pose).

  python heroes.py          (numpy, scipy, scikit-image, numba, embreex, meshoptimizer, fast-simplification, rdkit)
One unit of a model is its own half size; meta.<name>.r says how many Å that is.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from rdkit import Chem
from rdkit.Chem import AllChem
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
from fut import write, KEY

# name: SMILES, the colour of its carbons, hydrogens drawn
H = {
    'bap': ('c1ccc2c(c1)cc1ccc3cccc4ccc2c1c34', '#f0762c'),
    'caffeine': ('Cn1cnc2c1c(=O)n(C)c(=O)n2C', '#e9dcc4'),
    'limonene': ('CC1=CC[C@@H](CC1)C(C)=C', '#f3cf46'),
    'pill': ('CC(=O)Nc1ccc(O)cc1', '#eeeae0'),
    'des': ('CC/C(=C(/CC)c1ccc(O)cc1)c1ccc(O)cc1', '#ee6d8d'),
    'zea': ('C[C@H]1CCCC(=O)CCC/C=C/c2cc(O)cc(O)c2C(=O)O1', '#a98bf0'),
    'ozone': ('[O-][O+]=O', '#6cc6f7'),
    'endrin': ('ClC1=C(Cl)[C@]2(Cl)[C@@H]3[C@H]4C[C@@H]([C@@H]3[C@@]1(Cl)C2(Cl)Cl)[C@@H]1O[C@H]41', '#a9c94a'),
    # the five sugars of heparin that antithrombin holds (fondaparinux, the synthetic copy of just that stretch), then a longer chain of its commonest pair of sugars
    'heparin5': ('CO[C@H]1O[C@H](COS(=O)(=O)O)[C@@H](O[C@@H]2O[C@@H]([C@@H](O[C@H]3O[C@H](COS(=O)(=O)O)[C@@H](O[C@@H]4O[C@@H]([C@@H](O[C@H]5O[C@H](COS(=O)(=O)O)[C@@H](O)[C@H](O)[C@H]5NS(=O)(=O)O)[C@H](O)[C@H]4O)C(=O)O)[C@H](OS(=O)(=O)O)[C@H]3NS(=O)(=O)O)[C@H](O)[C@H]2OS(=O)(=O)O)C(=O)O)[C@H](O)[C@H]1NS(=O)(=O)O', '#4fc4b0'),
    'ee': ('C[C@]12CC[C@H]3[C@@H](CCc4cc(O)ccc34)[C@@H]1CC[C@@]2(O)C#C', '#f58fb8'),
    'dye': ('CNC(=O)c1c(I)c(NC(C)=O)c(I)c(C(=O)NCC(=O)Nc2c(I)c(C(=O)O)c(I)c(C(=O)NCCO)c2I)c1I', '#eeb14e'),
    'clobazam': ('CN1C(=O)CC(=O)N(c2ccccc2)c2cc(Cl)ccc21', '#8c9af0'),
}
EL = {1: ('#efe7d8', .34, .5), 6: (None, .52, .42), 7: ('#4a72e0', .52, .4), 8: ('#d9432f', .52, .4), 9: ('#9fd67a', .5, .4), 15: ('#e58a2b', .6, .4), 16: ('#ecc53a', .62, .4), 17: ('#4fb257', .64, .36), 35: ('#8f3a24', .7, .36), 53: ('#7a4bb8', .78, .34)}   # colour, ball (Å), rough
ROD, SOFT = .19, .13

def build(smi):
    m = Chem.AddHs(Chem.MolFromSmiles(smi)); p = AllChem.ETKDGv3(); p.randomSeed = 11
    ids = list(AllChem.EmbedMultipleConfs(m, 24, p)); e = AllChem.MMFFOptimizeMoleculeConfs(m, maxIters=2000); k = int(np.argmin([x[1] for x in e])) if len(e) and min(x[1] for x in e) < 1e9 else 0
    if smi == H['heparin5'][0]: k = int(np.argmax([np.ptp(m.GetConformer(i).GetPositions() @ np.linalg.eigh(np.cov(m.GetConformer(i).GetPositions().T))[1][:, 2]) for i in ids]))   # (stretched out, as in the protein)
    X = m.GetConformer(ids[k]).GetPositions(); Z = np.array([a.GetAtomicNum() for a in m.GetAtoms()]); B = np.array([[b.GetBeginAtomIdx(), b.GetEndAtomIdx()] for b in m.GetBonds()])
    X = X - X.mean(0); w, V = np.linalg.eigh(X[Z > 1].T @ X[Z > 1]); V = V[:, ::-1]
    if np.linalg.det(V) < 0: V[:, 2] *= -1
    return X @ V, Z, B

def sculpt(name, tris):
    smi, carbon = H[name]; X, Z, B = build(smi); R = float((np.linalg.norm(X, axis=1) + .4).max()); X = X.astype(F); ball_ = np.array([EL[z][1] for z in Z], F); rod = np.array([.13 if 1 in (Z[a], Z[b]) else ROD for a, b in B], F)
    A, D = X[B[:, 0]], X[B[:, 1]] - X[B[:, 0]]; L = (D * D).sum(1); tree = cKDTree(X)
    def f(P):
        P = np.asarray(P, F); o = np.full(len(P), 1e3, F); _, near = tree.query(P, k=min(6, len(X)))
        for j in range(near.shape[1]): i = near[:, j]; o = smin(o, np.linalg.norm(P - X[i], axis=1) - ball_[i], SOFT)
        r = np.full(len(P), 1e3, F)
        for a, d, l, q in zip(A, D, L, rod): t = np.clip(((P - a) @ d) / l, 0, 1); r = np.minimum(r, np.linalg.norm(P - a - t[:, None] * d, axis=1) - q)
        return smin(o, r, SOFT)
    m = solid(f, X.min(0) - 1.0, X.max(0) + 1.0, .085, tris)
    d, i = tree.query(m.pos, k=2); C = np.array([lin(EL[z][0] or carbon) for z in Z]); w = smoothstep(-.05, .05, (d[:, 1] - ball_[i[:, 1]]) - (d[:, 0] - ball_[i[:, 0]]))[:, None] * .5 + .5
    m.set(col=C[i[:, 0]] * w + C[i[:, 1]] * (1 - w), rough=np.array([EL[z][2] for z in Z])[i[:, 0]], kind=np.stack([Z[i[:, 0]], i[:, 0]], 1))
    m.pos = m.pos / F(R); bake(m, Scene([m]), KEY, rays=160, reach=.35, soft=.18, thick=.09); even(m, 'ao'); even(m, 'key'); m.at['ao'] = np.clip(m.at['ao'] * 1.12, 0, 1)
    return m, dict(r=round(R, 3), heavy=int((Z > 1).sum()), z=Z.tolist(), x=np.round(X / R, 4).tolist(), b=B.tolist())

if __name__ == '__main__':
    M, meta = {}, {}
    for n in H:
        hi, meta[n] = sculpt(n, 9000 if meta.get(n, {}).get('heavy', 0) < 40 else 14000); lo = None; say(n, meta[n]['r'], 'Å', hi.tris)
        m2 = simplify(hi, 2600); from_ = cKDTree(hi.pos).query(m2.pos)[1]; m2.nrm = hi.nrm[from_]; m2.at = {k: v[from_] for k, v in hi.at.items()}; M[n] = [hi, m2]
    write('heroes', meshes=M, meta=meta)
