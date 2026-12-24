"""One nucleotide of DNA and of RNA, letter by letter, as atoms in its base pair's own frame (x to the major groove, y along the pair, z along the
helix; lengths in nanometres). The bases are the standard reference frame's (Olson et al., J Mol Biol 2001); the sugar and the phosphate are measured
ones: of all the residues of a crystal (1BNA for DNA, 1QC0 for RNA) the one is taken whose copies, set round an even helix, join best.
Each atom also carries how open it lies in a long helix and which way it is open, worked out here with every neighbour in its place.
usage: python nuc.py [--look out.png]  -> nuc.npz beside the entries (models.py packs it)
"""
import os, sys
import gemmi
import numpy as np
RAW = os.path.expanduser('~/muraw/pdb/')
BASE = {
    'A': "C1' -2.479 5.346 0|N9 -1.291 4.498 0|C8 .024 4.897 0|N7 .877 3.902 0|C5 .071 2.771 0|C6 .369 1.398 0|N6 1.611 .909 0|N1 -.668 .532 0|C2 -1.912 1.023 0|N3 -2.320 2.290 0|C4 -1.267 3.124 0",
    'G': "C1' -2.477 5.399 0|N9 -1.289 4.551 0|C8 .023 4.962 0|N7 .870 3.969 0|C5 .071 2.833 0|C6 .424 1.460 0|O6 1.554 .955 0|N1 -.700 .641 0|C2 -1.999 1.087 0|N2 -2.949 .139 0|N3 -2.342 2.364 0|C4 -1.265 3.177 0",
    'C': "C1' -2.477 5.402 0|N1 -1.285 4.542 0|C2 -1.472 3.158 0|O2 -2.628 2.709 0|N3 -.391 2.344 0|C4 .837 2.868 0|N4 1.875 2.027 0|C5 1.056 4.275 0|C6 -.023 5.068 0",
    'T': "C1' -2.481 5.354 0|N1 -1.284 4.500 0|C2 -1.462 3.135 0|O2 -2.562 2.608 0|N3 -.298 2.407 0|C4 .994 2.897 0|O4 1.944 2.119 0|C5 1.106 4.338 0|C7 2.466 4.961 0|C6 -.024 5.057 0",
}
BASE = {k: {q.split()[0]: np.array(list(map(float, q.split()[1:]))) / 10 for q in v.split('|')} for k, v in BASE.items()}
BASE['U'] = {k: v for k, v in BASE['T'].items() if k != 'C7'}
BACK = {'d': ["P", "OP1", "OP2", "O5'", "C5'", "C4'", "O4'", "C3'", "O3'", "C2'"], 'r': ["P", "OP1", "OP2", "O5'", "C5'", "C4'", "O4'", "C3'", "O3'", "C2'", "O2'"]}
VDW = {'C': .170, 'N': .155, 'O': .150, 'P': .185}
LET = {'d': 'ACGT', 'r': 'ACGU'}
# the step from one pair to the next: twist and roll in degrees, slide and rise in nanometres (the even helix of each kind)
STEP = {'d': (34.3, 0., .0, .332), 'r': (32.0, 8.5, -.155, .330)}
def rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.]])
def ry(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1., 0], [-s, 0, c]])
def step(k, m=1):
    """The turn and the shift from one pair's frame to the next (3DNA's: half the twist, the roll about y, half the twist)."""
    t, r, sl, ri = STEP[k]; t, r = np.radians(t), np.radians(r); R = rz(t / 2) @ ry(r) @ rz(t / 2); mid = rz(t / 2) @ ry(r / 2); return R, mid @ np.array([0, sl, ri])
def helix(k, n):
    R, d = step(k); F = [(np.eye(3), np.zeros(3))]
    for _ in range(n - 1): Q, p = F[-1]; F.append((Q @ R, p + Q @ d))
    return F
def fit(A, B): a, b = A.mean(0), B.mean(0); u, _, vt = np.linalg.svd((A - a).T @ (B - b)); d = np.sign(np.linalg.det(vt.T @ u.T)); Q = vt.T @ np.diag([1, 1, d]) @ u.T; return Q, b - Q @ a
def residues(e):
    o = []
    for ch in gemmi.read_structure(RAW + e + '.cif')[0]:
        for r in ch:
            l = r.name.replace('D', '');
            if l not in BASE or len(r.name) > 2: continue
            at = {}
            for a in r:
                if a.element != gemmi.Element('H') and a.altloc in ('\0', 'A'): at[a.name] = np.array([a.pos.x, a.pos.y, a.pos.z]) / 10
            o.append((l, at))
    return o
def backbone(k, e):
    R, d = step(k); best = None
    for l, at in residues(e):
        if any(n not in at for n in BACK[k]): continue
        ring = [n for n in BASE[l] if n in at and n != 'C7']; Q, t = fit(np.array([at[n] for n in ring]), np.array([BASE[l][n] for n in ring])); b = {n: Q @ at[n] + t for n in BACK[k]}
        link = np.linalg.norm(R @ b['P'] + d - b["O3'"]); near = np.linalg.norm(R @ b["O5'"] + d - b["O3'"]); s = abs(link - .160) + .5 * abs(near - .25)
        if best is None or s < best[0]: best = (s, link, near, l, b)
    print(k, 'link P-O3 %.3f nm (.160), O3-O5 %.3f (.25), from' % best[1:3], best[3]); return best[4]
def table():
    out = {}
    for k, e in (('d', '1BNA'), ('r', '1QC0')):
        b = backbone(k, e); N = {}
        for l in LET[k]: q = {**b, **BASE[l]}; N[l] = (np.array(list(q.values())), np.array([VDW[n[0]] for n in q]), [n for n in q])
        # how open each atom lies: among nine pairs either side, the letters drawn by lot, many times over
        rng = np.random.default_rng(4); F = helix(k, 15); mid = 7; W = {'A': LET[k][3], 'C': 'G', 'G': 'C', LET[k][3]: 'A'}; FL = np.diag([1., -1, -1]); K = np.arange(260) + .5; ph = np.arccos(1 - 2 * K / 260); th = np.pi * (1 + 5 ** .5) * K; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)
        for l in LET[k]:
            X, r, nm = N[l]; acc = np.zeros((len(X), len(D))); T = 5
            for _ in range(T):
                P, S = [], []
                for j, (Q, p) in enumerate(F):
                    a = l if j == mid else LET[k][rng.integers(4)]; x, s, _n = N[a]; P.append(x @ Q.T + p); S.append(s); x, s, _n = N[W[a]]; P.append(x @ FL.T @ Q.T + p); S.append(s)
                P, S = np.concatenate(P), np.concatenate(S); Q, p = F[mid]; me = X @ Q.T + p; DD = D @ Q.T
                for i, c in enumerate(me):
                    o = c + DD * (r[i] + .002); v = P - c; keep = (np.linalg.norm(v, axis=1) > 1e-4) & (np.linalg.norm(v, axis=1) < 2.6); hit = np.zeros(len(D), bool)
                    for q, s in zip(P[keep], S[keep]):
                        w = q - o; t = (w * DD).sum(1); d2 = (w * w).sum(1) - t * t; hit |= ((t > 0) & (d2 < s * s) & (t < 1.9)) | ((w * w).sum(1) < s * s * .98)
                    acc[i] += ~hit
            acc /= T; ao = acc.mean(1) * 2; bent = (acc[..., None] * D[None]).mean(1) * 3   # (a free half ball: 1, and a vector of about .75)
            out[k + l] = dict(x=X, r=r, ao=np.clip(ao, 0, 1), bent=bent, n=nm)
    return out
if __name__ == '__main__':
    T = table(); np.save(RAW + '../nuc.npy', T, allow_pickle=True)
    for k, v in T.items(): print(k, len(v['n']), 'open', ' '.join(f'{n}:{a:.2f}' for n, a in zip(v['n'], v['ao'])))
