"""Real molecules as smooth surfaces, in nanometres: Protein Data Bank entries, fetched once from files.rcsb.org into ~/cellenv/pdb. A
surface is where a blurred cloud of the atoms encloses the volume the molecule really has (0.133 cubic nanometres a residue).
"""
import os, sys
import gemmi
from scipy import ndimage
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
settings(simplify='edges', corners='numbers')   # (as data/*.bin were made: the story's reader knows no steps)

HERE = os.path.dirname(os.path.abspath(__file__)); PDB = os.path.expanduser('~/cellenv/pdb'); CACHE = os.path.expanduser('~/cellenv/cache/mol-'); arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
def entry(name):
    p = os.path.join(PDB, name + '.cif.gz')
    if not os.path.exists(p): os.makedirs(PDB, exist_ok=True); fetch('https://files.rcsb.org/download/' + name + '.cif.gz', p)
    b = gemmi.cif.read(p).sole_block(); s = gemmi.make_structure_from_block(b); s.setup_entities(); t = b.find('_entity.', ['id', 'pdbx_description']); said = {gemmi.cif.as_string(r[0]): gemmi.cif.as_string(r[1]) for r in t}; return s, said
def oriented(name):
    """The same entry as the OPM database lays it in a membrane (Lomize et al. 2012): z up through the sheet, its middle at 0."""
    p = os.path.join(PDB, 'opm', name + '.pdb')
    if not os.path.exists(p): os.makedirs(os.path.dirname(p), exist_ok=True); fetch('https://opm-assets.storage.googleapis.com/pdb/' + name + '.pdb', p)
    s = gemmi.read_structure(p); s.setup_entities(); [ch.__delitem__(i) for ch in s[0] for i in reversed(range(len(ch))) if ch[i].name in ('DUM', 'HOH')]; return s, {}
def atoms(both, keep=None):
    """Every atom but water and small ions: place (nm), chain, residue number, the entity's name."""
    names = {}; st, said = both
    for e in st.entities:
        for c in e.subchains: names[c] = said.get(e.name, e.name)
    X, C, R, G = [], [], [], []
    for ch in st[0]:
        for r in ch:
            if r.is_water() or (len(r) < 4 and r.name not in ('ALA', 'GLY') and r.find_atom('CA', '*') is None and r.find_atom('P', '*') is None): continue
            if keep and not keep(ch.name, r, names.get(r.subchain, '')): continue
            for a in r:
                if a.element == gemmi.Element('H'): continue
                X.append((a.pos.x / 10, a.pos.y / 10, a.pos.z / 10)); C.append(ch.name); R.append(r.seqid.num); G.append(names.get(r.subchain, ''))
    return np.array(X, F), np.array(C), np.array(R), np.array(G)
def residues(C, R): return len(set(zip(C.tolist(), R.tolist())))

def surface(X, nres, tris, sigma=.28, h=.14, grow=1.0, agg=6.0):
    """X (nm): the surface of the blurred atoms at the molecule's own volume; its normals from the blur itself."""
    lo = X.min(0) - sigma * 4 - h * 2; n = np.ceil((X.max(0) + sigma * 4 + h * 2 - lo) / h).astype(int); G = np.zeros(n, F); f = (X - lo) / h; i = np.floor(f).astype(int); t = f - i
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): w = (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2]); np.add.at(G, (i[:, 0] + a, i[:, 1] + b, i[:, 2] + c), w)
    G = ndimage.gaussian_filter(G, sigma / h); want = nres * .133 * grow / h ** 3; q = np.partition(G.ravel(), G.size - int(min(want, G.size - 1)))[G.size - int(min(want, G.size - 1))]; q = max(q, 1e-6); solid_ = ndimage.binary_fill_holes(G > q); G = np.where(solid_ & (G <= q), q * 1.5, G)   # (no buried hollows)
    v, fc, _, _ = measure.marching_cubes(G, q, spacing=(h,) * 3, allow_degenerate=False); m = Mesh(v + lo, fc, np.zeros_like(v)); m = pieces(m, max(40, m.tris // 60)); m = simplify(m, tris, agg)
    S = ndimage.gaussian_filter(G, 1.0); g = np.stack([ndimage.map_coordinates(S, ((m.pos - lo) / h + d).T, order=1) - ndimage.map_coordinates(S, ((m.pos - lo) / h - d).T, order=1) for d in np.eye(3)], 1); m.nrm = norm(-g).astype(F)
    a, b, c = (m.pos[m.idx[:, k]] for k in range(3)); flip = (np.cross(b - a, c - a) * m.nrm[m.idx].mean(1)).sum(1) < 0
    if flip.mean() > .5: m.idx = m.idx[:, ::-1].copy()
    return m
def dress(m, X, col, gloss=.45, rays=140, reach=None, c=None):
    """Colours from the nearest atoms' own, light from the shape itself."""
    if c is None: d, i = cKDTree(X).query(m.pos, k=6); c = col[i].mean(1)
    r = float(np.linalg.norm(m.pos - m.pos.mean(0), axis=1).max()); n = Noise(5); c = c * (1 + .10 * n.fbm(m.pos, .9, 2))[:, None]
    m.set(col=np.clip(c, 0, 1).astype(F), gloss=F(gloss), room=F(0), mem=F(1)); bake(m, Scene([m]), norm(np.array([-.5, .75, .43], F)), rays=rays, reach=reach or r * .9, thick=1.2, soft=.2); m.set(key=F(1)); even(m, 'ao'); return m

# ------------------------------------------------------- the real axes --
def fit(A, B):
    """The turn and shift that lay A on B (Kabsch)."""
    a, b = A.mean(0), B.mean(0); u, _, vt = np.linalg.svd((A - a).T @ (B - b)); d = np.sign(np.linalg.det(vt.T @ u.T)); Q = vt.T @ np.diag([1, 1, d]) @ u.T; return Q, b - Q @ a
def screw(Q, t):
    """The axis of a turn and shift: its way, a point on it, the angle and the rise along it."""
    w = np.array([Q[2, 1] - Q[1, 2], Q[0, 2] - Q[2, 0], Q[1, 0] - Q[0, 1]]); an = np.arctan2(np.linalg.norm(w) / 2, (np.trace(Q) - 1) / 2)
    if np.linalg.norm(w) < 1e-3: v, q = np.linalg.eigh((Q + Q.T) / 2); w = q[:, 2]
    w = w / np.linalg.norm(w); rise = float(w @ t); M = np.eye(3) - Q; p = np.linalg.lstsq(np.vstack([M, w[None] * .5]), np.append(t - w * rise, 0), rcond=None)[0]; return w, p, float(an), rise
def stand(X, w, p):
    """The points in the axis's own frame: z along it."""
    e, g = [v[0].astype(np.float64) for v in onb(np.array([w], F))]; return ((X - p) @ np.stack([e, g, w], 1)).astype(F)
def ca(st_X, Ch, R, c): s = Ch == c; r, i = np.unique(R[s], return_index=True); return dict(zip(r.tolist(), st_X[s][i]))
def between(X, Ch, R, a, b): A, B = ca(X, Ch, R, a), ca(X, Ch, R, b); k = sorted(set(A) & set(B)); return fit(np.array([A[i] for i in k], np.float64), np.array([B[i] for i in k], np.float64))

