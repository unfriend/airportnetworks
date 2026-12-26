"""first.mjs's two shapes with the Python kit, into the same data/first.bin: for a story whose shapes are fields (kit.py), to copy as it is.
usage: node tools/forms/python.mjs packages/<key>/src/models/first.py
The cell: a human red blood cell, by the formula of Evans and Fung (Microvasc Res 1972); micrometres. The protein: crambin, Protein Data Bank
1CRN (Teeter 1984); Angstrom, its sulphur in the second tone."""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
import gemmi

# a solid is a function that is under nought inside it, about as far as the surface is away
R = 3.91; half = lambda s: np.sqrt(np.clip(1 - s * s, 0, 1)) * (.81 + 7.83 * s ** 2 - 4.39 * s ** 4) / 2
_s = np.sin(np.linspace(0, np.pi, 4000)); LINE = cKDTree(np.stack([R * _s, np.where(np.arange(4000) < 2000, -1, 1) * half(_s)], 1))   # (its outline, for how far a point lies from it)
def cell(X):
    r = np.hypot(X[:, 0], X[:, 2]); d = LINE.query(np.stack([r, X[:, 1]], 1))[0]
    return np.where((r < R) & (np.abs(X[:, 1]) < half(np.minimum(r / R, 1))), -d, d).astype(F)
def protein(P, rad, soft=1.0):
    T = cKDTree(P)
    def f(X): d, i = T.query(X, k=12); d = d - rad[i]; return (d.min(1) - soft * np.log(np.exp(-(d - d.min(1, keepdims=True)) / soft).sum(1))).astype(F)   # (each atom a ball, joined softly)
    return f

if __name__ == '__main__':
    def levels(f, lo, hi, h, tris, colour, rough, reach, thick):
        out = []
        for n in tris:
            m = solid(f, lo, hi, h, n); m.set(col=colour(m.pos), rough=rough); bake(m, Scene([m]), SOFTBOX, reach=reach, thick=thick, eps=.01 * reach); out.append(m)
        return out
    grain = Noise(4); red = lin('#a8242c'); lo = np.array([-4.2, -1.6, -4.2])
    cells = levels(cell, lo, -lo, .11, (14000, 3000, 700), lambda P: red * (1 + .12 * grain(P, .8)[:, None]), .38, 3, 1.2)
    A = [a for c in gemmi.read_structure(fetch('https://files.rcsb.org/download/1CRN.cif'))[0] for r in c for a in r if a.element != gemmi.Element('H') and a.altloc in ('\0', 'A')]
    P = np.array([a.pos.tolist() for a in A]); sulphur = np.array([a.element.name == 'S' for a in A]); near = cKDTree(P); gold, blue = lin('#e2b13c'), lin('#6d93b8')
    prot = levels(protein(P, np.array([a.element.vdw_r for a in A])), P.min(0) - 3, P.max(0) + 3, .55, (9000, 2000, 500), lambda Q: np.where(sulphur[near.query(Q)[1]][:, None], gold, blue), .5, 9, 4)
    film(data_file(__file__, 'first'), meshes={'cell': cells, 'protein': prot}, meta={'cell': {'across': 2 * R, 'unit': 'micrometres'}, 'protein': {'atoms': len(A), 'unit': 'Angstrom', 'from': 'PDB 1CRN'}})
