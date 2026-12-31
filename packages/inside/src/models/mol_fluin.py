"""What copies the flu virus's plan, one at the end of each of its eight rods (data/mol_fluin.bin; sets/flu_in.js, where the virus is opened; the rods themselves are the flu story's own, packages/infection/src/models/virus.mjs).
usage: node tools/forms/python.mjs packages/inside/src/models/mol_fluin.py        (half a minute)
  4WSB   the copier of an influenza A virus, its three parts together (Pflug and others, Nature 2014; 2.7 A; Protein Data Bank, CC0): PA (chain A), PB1 (B), PB2 (C)
Its frame: nanometres, 0 in its middle, y along its longest side: as that story's model file lays it (virus-atoms.py), so that it sits where the rod's own stood. aCol: which part it is (PA red, PB1 green, PB2 blue: a mark, no colour), aBake.x: how open to the light"""
import os, sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from cell_parts import *
from mol_base import Soft, skinned, entry, atoms, fewer
from scipy.spatial import cKDTree
def upright(up, side=(1, 0, 0)): y = np.asarray(up, float) / np.linalg.norm(up); x = np.asarray(side, float) - y * (y @ np.asarray(side, float)); x /= np.linalg.norm(x); return np.stack([x, y, np.cross(x, y)])
st = entry('4WSB'); X, r, C, *_ = atoms(st, 'ABC'); c = X.mean(0); w, V = np.linalg.eigh(np.cov((X - c).T)); Y = (X - c) @ upright(V[:, 2]).T; say('nm:', Y.min(0).round(1), Y.max(0).round(1)); T = cKDTree(Y)
def body(tris, h, s, iso):
    f = Soft(Y, r, np.ones(len(Y)), h, s, iso); m = pieces(skinned(f.G, f.lo, h), 200); q = fewer(m, tris, err=3); q = Mesh(q.pos, q.idx, q.nrm); bake(q, Scene([q]), (0, 1, 0), rays=90, reach=3., eps=.05, key_rays=1); even(q, 'ao'); who = C[T.query(q.pos)[1]]; ao = np.clip(q.at['ao'] * 1.3, 0, 1)
    n = len(q.pos); q.at = {'col': np.eye(3)[who].astype(F), 'ao': ao.astype(F), 'key': np.ones(n, F), 'rough': np.full(n, .6, F), 'thin': np.zeros(n, F)}; say('   ', q.tris); return q
B = [body(1500, .22, .40, .38), body(420, .4, .8, .34)]; centre = [Y[C == i].mean(0).round(2).tolist() for i in range(3)]
film(data_file(__file__, 'mol_fluin'), meshes={'pol': B[0], 'pol1': B[1]}, arrays={}, meta={'top': float(Y[:, 1].max().round(3)), 'low': float(Y[:, 1].min().round(3)), 'centre': centre, 'from': 'PDB 4WSB (CC0)'})
