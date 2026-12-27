"""What the molecules' models share (mol_gene.py, mol_fibre.py, mol_flu.py): measured atoms out of the Protein Data Bank (CC0), the one way every skin here is drawn, the one nucleotide all DNA and RNA is
made of with the frames it hangs on, and a quick picture to look at. Lengths: nanometres.
  5OIK   the mammalian RNA polymerase II as it copies (Bernecky, Plitzko, Cramer, Nat Struct Mol Biol 2017; 3.7 A): the enzyme, the DNA on both sides, the 9 letters of RNA on it and 11 more on their way out
  5C4J   the yeast one with its whole bubble (Barnes and others, Mol Cell 2015; 4.0 A): the nine letters of the free strand 5OIK does not show, laid over it
  1KX5   the spool: eight histones with all their tails, 147 letters of DNA (Davey and others, J Mol Biol 2002; 1.94 A)
  355D   straight DNA (Shui and others, Biochemistry 1998; 1.4 A): the shape of one nucleotide of each kind"""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
import gemmi, atexit, resource; atexit.register(lambda: say('at most', resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, 'MB'))
if os.environ.get('MOL_MAX'):     # (on a busy machine: stop rather than take more than so many MB)
    import threading, time
    def _watch():
        while resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024 < int(os.environ['MOL_MAX']): time.sleep(.05)
        print('over', os.environ['MOL_MAX'], 'MB: stopped', flush=True); os._exit(3)
    threading.Thread(target=_watch, daemon=True).start()
from scipy import ndimage
from scipy.spatial.transform import Rotation as Rot, Slerp
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('MOL_WORK') or os.path.join(tempfile.gettempdir(), 'mol-work'); os.makedirs(WORK, exist_ok=True)
VDW = {'C': .17, 'N': .155, 'O': .152, 'S': .18, 'P': .18, 'ZN': .139, 'MG': .173}
def entry(i): st = gemmi.read_structure(fetch(f'https://files.rcsb.org/download/{i}.cif')); st.setup_entities(); return st
def atoms(st, chains):
    """x (nm), radius, chain's number, residue's number, name of each atom but water and hydrogen"""
    X, R, C, S, N, Q = [], [], [], [], [], []
    for ci, c in enumerate(chains):
        for r in st[0][c]:
            if r.name in ('HOH', 'CL', 'MN'): continue
            for a in r:
                if a.element.name in ('H', 'D') or a.altloc not in ('\0', 'A'): continue
                X.append([a.pos.x / 10, a.pos.y / 10, a.pos.z / 10]); R.append(VDW.get(a.element.name.upper(), .17)); C.append(ci); S.append(r.seqid.num); N.append(a.name); Q.append(r.name)
    return np.array(X, float), np.array(R, float), np.array(C), np.array(S), np.array(N), np.array(Q)

# ------------------------------------------------------------------ skins --
@numba.njit(cache=True)
def _splat(G, lo, h, X, R, B, cut):
    n0, n1, n2 = G.shape
    for i in range(len(X)):
        r = R[i]; m = r * cut; a0 = max(0, int(np.ceil((X[i, 0] - m - lo[0]) / h))); b0 = min(n0 - 1, int((X[i, 0] + m - lo[0]) / h)); a1 = max(0, int(np.ceil((X[i, 1] - m - lo[1]) / h))); b1 = min(n1 - 1, int((X[i, 1] + m - lo[1]) / h)); a2 = max(0, int(np.ceil((X[i, 2] - m - lo[2]) / h))); b2 = min(n2 - 1, int((X[i, 2] + m - lo[2]) / h))
        for x in range(a0, b0 + 1):
            dx = lo[0] + x * h - X[i, 0]
            for y in range(a1, b1 + 1):
                dy = lo[1] + y * h - X[i, 1]
                for z in range(a2, b2 + 1):
                    dz = lo[2] + z * h - X[i, 2]; q = (dx * dx + dy * dy + dz * dz) / (r * r)
                    if q < cut * cut: G[x, y, z] += np.exp(-B * (q - 1))
class Cloud:
    """the skin round atoms: where the sum of their soft balls is one (B: how sharply each is drawn, 2.4 shows every atom, 1 only the folds). f(P) < 0 inside, about nanometres near the skin"""
    def __init__(s, X, R, h, B=2.0, grow=0.0, pad=.5):
        X = np.asarray(X, float); R = np.asarray(R, float) + grow; s.h = h; s.lo = X.min(0) - pad; n = np.ceil((X.max(0) + pad - s.lo) / h).astype(int) + 1; G = np.zeros(n, np.float32); _splat(G, s.lo, h, X, R, B, np.sqrt(1 + 5 / B)); s.G = np.clip(-np.log(np.maximum(G, 1e-4)) * float(np.median(R)) / (2 * B), -1, 1).astype(np.float32); s.hi = s.lo + (n - 1) * h
    def __call__(s, P): return ndimage.map_coordinates(s.G, ((np.asarray(P) - s.lo) / s.h).T, order=1, mode='nearest').astype(F)
class Soft:
    """the body as it looks from further off: its atoms' matter spread by s nm, its skin where a share iso of the full matter is; w: how much each atom counts"""
    def __init__(q, X, R, w, h, s, iso, pad=1.6):
        q.h = h; q.lo = X.min(0) - pad; q.hi = X.max(0) + pad; n = np.ceil((q.hi - q.lo) / h).astype(int) + 1; G = np.zeros(n, np.float32)
        for a in np.unique(w): k = w == a; g = np.zeros(n, np.float32); _splat(g, q.lo, h, X[k], R[k], 1.6, 2.); G += np.minimum(g, 1.2) * a
        G = ndimage.gaussian_filter(G, s / h); q.G = np.clip((iso * 1.0 - G) / .6, -1, 1).astype(np.float32)
def skinned(G, lo, h, e=None):
    """the surface G = 0 of a full grid, its ways out read off the grid"""
    v, f, _, _ = measure.marching_cubes(G, 0.0, spacing=(h,) * 3, allow_degenerate=False); m = Mesh(v + lo, f[:, ::-1], np.zeros_like(v)); m.nrm = normals_of(G, lo, h, m.pos); fn = np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]); fl = (fn * m.nrm[m.idx[:, 0]]).sum(1)
    if (fl < 0).mean() > .5: m.idx = m.idx[:, ::-1]
    return m
def normals_of(G, lo, h, P, e=1.0):
    q = ((P - lo) / h).T; g = lambda d: ndimage.map_coordinates(G, q + np.array(d)[:, None] * e, order=1, mode='nearest') - ndimage.map_coordinates(G, q - np.array(d)[:, None] * e, order=1, mode='nearest'); return norm(np.stack([g([1, 0, 0]), g([0, 1, 0]), g([0, 0, 1])], 1)).astype(F)
def fewer(m, tris, weight=None, err=.05, w=.35):
    """at most about tris triangles, the corners that stay where they were; weight(P): how much finer there (drawn larger while it is decided)"""
    if m.tris <= tris: return m
    P = m.pos.astype(float); Q = P if weight is None else P * weight(P)[:, None]; i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); n = simplify_attr(o, i, Q.astype(F), m.nrm, [w] * 3, int(tris) * 3, err); r = Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm); r.at = dict(m.at); return tidy(r)
def nearest(P, X, R): d, i = cKDTree(X).query(P, k=6); return np.take_along_axis(i, np.argmin(d - R[i], 1)[:, None], 1)[:, 0]

# ------------------------------------------------------- one nucleotide --
# the bases' plane as everybody draws it (Olson and others, J Mol Biol 2001): the pair's middle at 0, y towards this strand's backbone, x towards the wide groove, z along this strand, 5' to 3'
STD = {'A': dict(N9=(-1.291, 4.498), C8=(.024, 4.897), N7=(.877, 3.902), C5=(.071, 2.771), C6=(.369, 1.398), N6=(1.611, .909), N1=(-.668, .532), C2=(-1.912, 1.023), N3=(-2.320, 2.290), C4=(-1.267, 3.124)),
  'G': dict(N9=(-1.289, 4.551), C8=(.023, 4.962), N7=(.870, 3.969), C5=(.071, 2.833), C6=(.424, 1.460), O6=(1.554, .955), N1=(-.700, .641), C2=(-1.999, 1.087), N2=(-2.949, .139), N3=(-2.342, 2.364), C4=(-1.265, 3.177)),
  'T': dict(N1=(-1.284, 4.500), C2=(-1.462, 3.135), O2=(-2.562, 2.608), N3=(-.298, 2.407), C4=(.994, 2.897), O4=(1.944, 2.119), C5=(1.106, 4.338), C7=(2.466, 4.961), C6=(-.024, 5.057)),
  'C': dict(N1=(-1.285, 4.542), C2=(-1.472, 3.158), O2=(-2.628, 2.709), N3=(-.391, 2.344), C4=(.837, 2.868), N4=(1.875, 2.027), C5=(1.056, 4.275), C6=(-.023, 5.068))}
STD = {k: {a: np.array([p[0], p[1], 0.]) / 10 for a, p in v.items()} for k, v in STD.items()}
PHOS, SUGAR = ['P', 'OP1', 'OP2', "O5'"], ["C5'", "C4'", "O4'", "C3'", "C2'", "C1'"]
def fit(P, Q):
    """the turn and the shift that bring P onto Q"""
    p, q = P.mean(0), Q.mean(0); U, _, V = np.linalg.svd((P - p).T @ (Q - q)); d = np.sign(np.linalg.det(V.T @ U.T)); A = V.T @ np.diag([1, 1, d]) @ U.T; return A, q - A @ p
def residues(st, ch):
    o = []
    for r in st[0][ch]:
        A = {a.name: np.array([a.pos.x, a.pos.y, a.pos.z]) / 10 for a in r if a.element.name not in ('H', 'D') and a.altloc in ('\0', 'A')}
        if "C1'" in A: o.append((r.seqid.num, r.name[-1].replace('U', 'T'), A))
    return o
def plane_of(kind, A): k = [a for a in STD[kind] if a in A]; return fit(np.array([STD[kind][a] for a in k]), np.array([A[a] for a in k]))
def nucleotide(st=None):
    """one nucleotide of each kind in its plane's frame: bases as above, sugar and phosphate the mean of straight DNA's (355D)"""
    st = st or entry('355D'); L = [r for c in ('A', 'B') for r in residues(st, c)[2:-2] if 'P' in r[2]]; names = PHOS + SUGAR + ["O3'"]; S = []
    for _, k, A in L: R, t = plane_of(k, A); S.append(np.array([(A[n] - t) @ R for n in names]))
    S = np.array(S); mid = np.median(S, 0); best = S[np.argmin(((S - mid) ** 2).sum((1, 2)))]; back = {n: best[i] for i, n in enumerate(names)}
    return {k: {**back, **STD[k]} for k in 'ATGC'}
class Frames:
    """what a nucleotide of a strand hangs on: the turn and place of its base, its sugar and its phosphate, each as it carries the plane's frame of nucleotide() to where the measured atoms are"""
    def __init__(s, NU): s.NU = NU
    def of(s, kind, A):
        B = plane_of(kind, A); o = [B]
        for names in (SUGAR, PHOS):
            k = [n for n in names if n in A]
            o.append(fit(np.array([s.NU[kind][n] for n in k]), np.array([A[n] for n in k])) if len(k) > 2 else B)
        return o
def pair_frame(a, b):
    """the frame of a pair, from its two planes (z along the first strand)"""
    (Ra, ta), (Rb, tb) = a, b; f = np.diag([1., -1., -1.]); Rm = Rot.from_matrix(np.stack([Ra, Rb @ f])).mean().as_matrix(); return Rm, (ta + tb) / 2
RISE, TWIST = .332, np.radians(360 / 10.5)

# ------------------------------------------------------------ a picture --
def picture(path, things, eye, at=(0, 0, 0), up=(0, 1, 0), fov=60, size=(900, 700), key=(-.6, .6, .55), back=(.012, .016, .032), haze=None, ss=1):
    """things: meshes with col, ao, key; lit about as the story lights them. To look at while one makes"""
    from PIL import Image
    w, h = size[0] * ss, size[1] * ss; eye = np.asarray(eye, float); f = norm(np.asarray(at, float) - eye); r = norm(np.cross(f, up)); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2); y, x = np.mgrid[0:h, 0:w]; D = norm(f + r * (((x + .5) / w * 2 - 1) * t * w / h)[..., None] + u * ((1 - (y + .5) / h * 2) * t)[..., None]).reshape(-1, 3).astype(F)
    m = join(things); sc = rtcs.EmbreeScene(); TriangleMesh(sc, m.pos[m.idx].astype(F)); q = sc.run(np.broadcast_to(eye.astype(F), D.shape).copy(), D, output=True); i = q['primID']; hit = i >= 0; T = m.idx[i[hit]]; U, V = q['u'][hit][:, None], q['v'][hit][:, None]; g = lambda a: a[T[:, 0]] * (1 - U - V) + a[T[:, 1]] * U + a[T[:, 2]] * V
    n = norm(g(m.nrm)); col = g(m.at['col']); ao = g(m.at['ao'][:, None]); ks = g(m.at['key'][:, None]) if 'key' in m.at else 1.; K = norm(np.asarray(key, float)); d = D[hit]; n = np.where((n * d).sum(1, keepdims=True) > 0, -n, n); nl = np.clip((n @ K)[:, None] * .85 + .15, 0, 1); hv = norm(K - d); sp = np.clip((n * hv).sum(1), 0, 1)[:, None] ** 40
    sky = .5 + .5 * n[:, 1:2]; amb = np.array([.16, .20, .32]) * sky + np.array([.10, .07, .07]) * (1 - sky); rim = np.clip(n @ norm(np.array([.8, .2, -.5])), 0, 1)[:, None] * np.array([.10, .18, .40]); c = col * (nl * ks * np.array([2.1, 1.9, 1.6]) + (amb + rim) * 2.2 * ao) + sp * ks * ao * .10
    im = np.tile(np.array(back), (len(D), 1)); 
    if haze: z = np.clip((q['tfar'][hit] - haze[0]) / haze[1], 0, 1)[:, None]; z = z * z * (3 - 2 * z); c = c * (1 - z) + np.array(back) * z
    im[hit] = c; im = im.reshape(h, w, 3); im = im * (6.2 * im + .5) / (im * (6.2 * im + 1.7) + .06); im = (np.clip(im, 0, 1) * 255).astype(np.uint8); I = Image.fromarray(im)
    if ss > 1: I = I.resize(size, Image.LANCZOS)
    I.save(path, quality=92)
