"""data/genome.bin: caspase-3, the enzyme that the gene CASP3 is the plan of, for the scene "genome" (sets/genome.js): PDB 2DKO (Ganesan et al. 2006), both halves of it, each a large and a small
piece, with a short stretch of a protein as it would cut it in either cleft; and the thread on its spools that both "entry" and "genome" show (genome_thread.py). In nanometres. Run: python genome.py (as entry.py, whose tools it takes)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from entry import *

s = cif('2DKO'); s.transform_to_assembly(s.assemblies[0].name, gemmi.HowToNameCopiedChain.AddNumber); A = atoms(s); mid = A.x.mean(0)
w = np.linalg.eigh(np.cov(A.x.T))[1][:, ::-1]; w[:, 2] = np.cross(w[:, 0], w[:, 1])   # (its long side along x, its flat side towards us)
P = A.at(w.T, 0, mid); print(sorted(set(A.c)), len(A), P.x.min(0), P.x.max(0))
# the half that lies on top must show its cleft: of the two flat sides the one from which more of the two peptides is seen
pep = np.array([not c.startswith(('A', 'B')) for c in P.c]); body, bait = P[~pep], P[pep]
if bait.x[:, 2].mean() < 0: Q = np.diag([1., -1, -1]); body, bait = body.at(Q), bait.at(Q)
m = skin(body, 5200, 1.0, .07, soft=.36); COLR = dict(A1='#b9848f', B1='#d7aea6', A2='#8f7fa8', B2='#b3a7c4')
paint(m, body, lambda A: np.array([lin(COLR[c]) for c in A.c]))
b = skin(bait, 500, .9, .06); paint(b, bait, '#ffd08a')
for x, o in ((m, [b]), (b, [m])): light(x, o)
from genome_thread import meshes, threads
T, S = meshes(); write('genome', dict(casp=join([m, b]), **T), meta=dict(casp=dict(r=float(np.abs(body.x).max())), thread=threads(S)))
