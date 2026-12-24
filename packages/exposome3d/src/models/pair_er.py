"""data/pair.bin: one pocket, two guests. The oestrogen receptor alpha's ligand-binding domain as it was measured holding diethylstilbestrol (PDB 3ERD, chain A), carved from its atoms, with a window cut
clean down to the pocket; helix 12, the pocket's lid, as a piece of its own; the three side chains that hold a guest (Glu353, Arg394, His524) as rods; and where every atom of the two guests lies: diethylstilbestrol as in
3ERD, zearalenone as in 5KRC, that entry laid on the first by the C-alphas that do not move (226 of 232 within 1.5 A, 0.43 A apart).

  EXPO_PDB=<folder with 3ERD.cif, 5KRC.cif> python pair_er.py      (the kit's modules and gemmi, rdkit)      -> data/pair.bin
Frame: the set's own axes (x right, y up, z to the viewer), in A times U about the pocket's middle.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gemmi
from scipy import ndimage as ni
from rdkit import Chem
from rdkit.Chem import AllChem
from kit import *
from fut import write, KEY
from heroes import H as SMILES
from scipy.spatial.transform import Rotation as AR
from fut import load

U = .0225                                                         # set units an A
PDB = os.environ.get('EXPO_PDB', '.'); DRAFT = '--draft' in sys.argv
def entry(n): return gemmi.make_structure_from_block(gemmi.cif.read(os.path.join(PDB, n + '.cif')).sole_block())
S1, S2 = entry('3ERD'), entry('5KRC'); POLY = gemmi.EntityType.Polymer
poly = lambda s, c: [r for ch in s[0] if ch.name == c for r in ch if r.entity_type == POLY]
def fit(A, B):
    a, b = A.mean(0), B.mean(0); u, _, vt = np.linalg.svd((A - a).T @ (B - b)); d = np.sign(np.linalg.det(vt.T @ u.T)); Q = vt.T @ np.diag([1, 1, d]) @ u.T; return Q, b - Q @ a
ca = lambda s, c: {r.seqid.num: np.array(r['CA'][0].pos.tolist()) for r in poly(s, c) if r.find_atom('CA', '*')}
A1, A2 = ca(S1, 'A'), ca(S2, 'A'); both = sorted(set(A1) & set(A2)); P2, P1 = np.array([A2[i] for i in both]), np.array([A1[i] for i in both]); Q2, t2 = fit(P2, P1)
for _ in range(5): d = np.linalg.norm(P2 @ Q2.T + t2 - P1, axis=1); m = d < 1.5; Q2, t2 = fit(P2[m], P1[m])
say('5KRC on 3ERD:', m.sum(), 'C-alphas,', round(float(np.sqrt((d[m] ** 2).mean())), 2), 'A')
guest = lambda s, n: next(r for ch in s[0] if ch.name == 'A' for r in ch if r.name == n)
# ---- the frame: we look along the guests' flat side, where the wall before the pocket is thinnest; the lid (helix 12) above
mid = np.mean([a.pos.tolist() for a in guest(S1, 'DES')], 0); z = norm(np.array([-.30, .10, -.95])); y = norm(np.array([0, -1, 0]) - z * (np.array([0, -1, 0]) @ z)); x = np.cross(y, z); V = np.stack([x, y, z]); T = lambda p: (np.asarray(p, float) - mid) @ V.T
RAD = {'C': 1.80, 'N': 1.60, 'O': 1.50, 'S': 1.85}; res = poly(S1, 'A'); HOLD = {353: 'E', 394: 'R', 524: 'H'}; LID = range(535, 551)
at = [(r.seqid.num, a.name, a.element.name, T(a.pos.tolist())) for r in res for a in r if a.altloc in ('\0', 'A', '') and a.element.name != 'H']
side = lambda q: q[0] in HOLD and q[1] not in ('N', 'CA', 'C', 'O', 'CB')
body, lid = [q for q in at if q[0] not in LID and not side(q)], [q for q in at if q[0] in LID]
X = np.array([q[3] for q in body], F); R = np.array([RAD[q[2]] for q in body], F); DES = T([a.pos.tolist() for a in guest(S1, 'DES')])

# ---- the skin: what a ball of water, rolled over the atoms, cannot get into; a little softened. Small hollows inside are filled, the pocket stays
def skin(X, R, h, soft, keep=None, probe=1.4, relief=.42):
    lo = X.min(0) - 6; n = np.ceil((X.max(0) + 6 - lo) / h).astype(int); g = np.zeros(n, bool); k = int(np.ceil((R.max() + probe) / h)) + 1; o = np.stack(np.meshgrid(*[np.arange(-k, k + 1)] * 3, indexing='ij'), -1).reshape(-1, 3)
    for r in np.unique(R):
        for p in X[R == r]: c = np.round((p - lo) / h).astype(int); q = c + o; w = q[((q * h + lo - p) ** 2).sum(1) < (r + probe) ** 2]; g[w[:, 0], w[:, 1], w[:, 2]] = True
    out = ni.distance_transform_edt(g) * h - ni.distance_transform_edt(~g) * h; s = probe - out                       # (how deep in the balls: the skin lies a probe's radius in)
    # a finer edge than whole voxels: the balls' own distance near the surface
    lab, m = ni.label(s > 0); outer = lab[0, 0, 0]; ok = lab == outer
    if keep is not None: q = np.round((keep - lo) / h).astype(int); w = lab[q[:, 0], q[:, 1], q[:, 2]]; w = w[w > 0]; ids = np.unique(w); say('  the pocket: hollows', ids, [int((lab == i).sum() * h ** 3) for i in ids], 'cubic A'); ok |= np.isin(lab, ids)
    s = np.where((s > 0) & ~ok, -.5, s); s = ni.gaussian_filter(s.astype(F), soft / h); v = np.full(n, 9, F)
    for p, r in zip(X, R): c = np.floor((p - lo) / h).astype(int); q = c + o[(o ** 2).sum(1) < (4 / h) ** 2]; w = tuple(q.T); np.minimum.at(v, w, (np.linalg.norm(q * h + lo - p, axis=1) - r).astype(F))
    s = smin(s + F(relief), ni.gaussian_filter(v, .22 / h), .3)   # (the atoms themselves stand out of it a little)
    return lambda P: ni.map_coordinates(s, ((np.asarray(P, F) - lo) / h).T, order=1, mode='nearest').astype(F), lo, X.max(0) + 6
# ---- the guests as they lie there: every atom's place, in the order of the hero's own atoms (heroes.py: hydrogens and all)
def pose(name, res, X0):
    r = [(a.name, a.element, a.pos) for a in res if a.element.name != 'H']; s = gemmi.Structure(); s.add_model(gemmi.Model('1')); s[0].add_chain('A'); q = gemmi.Residue(); q.name = 'LIG'; q.seqid = gemmi.SeqId('1'); q.het_flag = 'H'
    for n, e, p in r: a = gemmi.Atom(); a.name = n; a.element = e; a.pos = p; q.add_atom(a)
    s[0]['A'].add_residue(q); raw = Chem.MolFromPDBBlock(s.make_pdb_string(), removeHs=True); t = Chem.MolFromSmiles(SMILES[name][0]); m = AllChem.AssignBondOrdersFromTemplate(t, raw); P = m.GetConformer().GetPositions(); best = None
    for w in m.GetSubstructMatches(t, uniquify=False, useChirality=False):   # (hers and the drawing's atoms, in every way the molecule's own symmetry allows: the way that turns the model least)
        k = Chem.Mol(t); c = Chem.Conformer(t.GetNumAtoms()); [c.SetAtomPosition(i, P[j].tolist()) for i, j in enumerate(w)]; k.AddConformer(c); k = Chem.AddHs(k, addCoords=True); Y = k.GetConformer().GetPositions(); hv = np.arange(len(w)); Q, tt = fit(X0[hv], Y[hv]); e = float(np.sqrt((((X0[hv] @ Q.T + tt) - Y[hv]) ** 2).sum(1).mean()))
        if best is None or e < best[0]: best = (e, Y)
    say(name, 'its drawn shape and its measured one:', round(best[0], 2), 'A apart'); return best[1]
def laid(name, Y, META):
    x0 = np.array(META[name]['x']); r = META[name]['r']; Y = T(Y); hv = np.array(META[name]['z']) > 1; Q, t = fit(x0[hv] * r, Y[hv]); q = AR.from_matrix(Q).as_quat(); d = ((Y - t) @ Q) / r - x0   # (Y = Q (x0 + d) r + t: d the change of shape, in the model's own frame)
    return dict(t=(t * U).round(5).tolist(), q=q.round(5).tolist(), r=round(r * U, 5), d=d.round(4).tolist(), at=(Y * U).round(4).tolist())
if __name__ == '__main__':
    say(len(body), 'atoms; box', X.min(0).round(1), X.max(0).round(1), 'lid', np.mean([q[3] for q in lid], 0).round(1))
    h = .5 if DRAFT else .3; f0, lo, hi = skin(X, R, h, .42, DES)
    HM = load('heroes')[0]; P1_ = pose('des', guest(S1, 'DES'), np.array(HM['des']['x']) * HM['des']['r']); P2_ = pose('zea', guest(S2, 'ZER'), np.array(HM['zea']['x']) * HM['zea']['r']) @ Q2.T + t2; G = {'des': laid('des', P1_, HM), 'zea': laid('zea', P2_, HM)}
    Y_ = np.concatenate([T(P1_)[:20], T(P2_)[:23]]).astype(F)
    # ---- the window: a clean cut down to the pocket's middle, wider towards you
    Z0, WA, WB, FL = 2.6, 11.0, 8.6, .50
    def window(P):
        k = np.maximum(P[:, 2] - Z0, 0) * FL; a, b = WA + k, WB + k; u, v = (P[:, 0] + .5) / a, (P[:, 1] - .5) / b; r = (np.abs(u) ** 2.6 + np.abs(v) ** 2.6) ** (1 / 2.6); w = smax(Z0 - P[:, 2], (r - 1) * np.minimum(a, b) * .82, 3.0)
        d = P[:, None, :] - Y_[None]; d[..., 2] = np.minimum(d[..., 2], 0); e = -.45 * np.log(np.exp(-(np.linalg.norm(d, axis=2) - 2.35) / .45).sum(1)); return smin(w, e.astype(F), 1.6)   # (and nothing of the wall before a guest: its outline, from where we look, goes free)
    f = lambda P: smax(f0(P), -window(np.asarray(P, F)), .9); mh = .55 if DRAFT else .38
    M = {'body': solid(f, lo, hi, mh, 24000 if DRAFT else 52000, e=.4), 'cover': solid(f0, lo, hi, mh, 9000 if DRAFT else 14000, e=.5)}
    fl, l0, l1 = skin(np.array([q[3] for q in lid], F), np.array([RAD[q[2]] for q in lid], F), h, .5); M['lid'] = solid(fl, l0, l1, mh, 2600 if DRAFT else 4200, e=.4)
    # the cover: only what the window takes away, seen from outside
    c = M['cover']; w = window(c.pos); keep = (w[c.idx] < 1.2).any(1); c.idx = c.idx[keep]; M['cover'] = c = tidy(c); c.set(kind=np.stack([np.clip(255 * (np.hypot((c.pos[:, 0] + .5) / 21, (c.pos[:, 1] - .5) / 18) + .05 * Noise(8).fbm(c.pos, .12, 2)), 0, 255)], 1))   # (when it goes, from the middle out)
    say('body', M['body'].tris, 'cover', c.tris, 'lid', M['lid'].tris)
    RN = {r.seqid.num: r.name for r in res}; CHG = np.array([{'ASP': 1, 'GLU': 1, 'LYS': -1, 'ARG': -1}.get(RN[q[0]], .25 if RN[q[0]] in ('LEU', 'ILE', 'VAL', 'PHE', 'MET') else 0) for q in at], F)
    # ---- what the cut goes through: the helices it slices (their walls, their cores), the atoms as a fine grain, a rind where it meets the skin
    PX = (-22.5, 21.5, 46.0); NP = 512 if DRAFT else 1024; q = (np.arange(NP) + .5) / NP * PX[2]; XY = np.stack(np.meshgrid(PX[0] + q, PX[1] - q), -1).reshape(-1, 2).astype(F); za, zb = np.full(len(XY), -14, F), np.full(len(XY), 26, F)
    for _ in range(18): zm = (za + zb) / 2; w = window(np.c_[XY, zm]); za = np.where(w > 0, zm, za); zb = np.where(w > 0, zb, zm)
    P = np.c_[XY, (za + zb) / 2].astype(F); CA = [q for q in at if q[1] == 'CA']; axis = []
    for i in range(len(CA) - 4):
        a, b, c, d, e = (np.array(CA[i + k][3]) for k in range(5))
        if CA[i + 4][0] - CA[i][0] == 4 and 4.6 < np.linalg.norm(a - d) < 5.9 and 5.4 < np.linalg.norm(a - e) < 7.0: axis.append((a + b + c + d) / 4)
    axis = np.array(axis); say('helix axis points', len(axis)); near_ = cKDTree(axis).query(P)[0]; allA = np.array([q[3] for q in at], F); kd = cKDTree(allA); dA, iA = kd.query(P, k=6); bead = np.clip(1 - (dA[:, 0] / 1.9) ** 2, 0, 1); gapA = smoothstep(.0, .45, dA[:, 1] - dA[:, 0]); el = np.array([dict(C=0, N=1, O=2, S=3)[q[2]] for q in at])[iA[:, 0]]
    base = lin('#d9c7a6'); col = np.tile(base, (len(P), 1)); hx = smoothstep(5.2, 4.7, near_)[:, None]; wall = (smoothstep(5.4, 4.9, near_) * smoothstep(3.4, 4.0, near_))[:, None]; core = smoothstep(2.0, 1.2, near_)[:, None]
    col = col * (1 - .55 * hx) + lin('#c8a27c') * .55 * hx; col = col * (1 - .55 * wall) + lin('#9d6f55') * .55 * wall; col = col * (1 - .35 * core) + lin('#efe0c2') * .35 * core
    col *= (.86 + .10 * gapA + .10 * bead + .05 * (el == 0) - .04 * (el == 1))[:, None]; fs_ = f0(P); rind = smoothstep(-1.7, -.5, fs_)[:, None]; col = col * (1 - .75 * rind) + lin('#7d8f92') * .75 * rind; col *= (1 + .10 * Noise(21).fbm(P, .22, 3))[:, None]
    from PIL import Image; import io; im = Image.fromarray((np.sqrt(np.clip(col, 0, 1)).reshape(NP, NP, 3) * 255).round().astype(np.uint8)); bio = io.BytesIO(); im.save(bio, 'webp', quality=82); CUT = bio.getvalue()
    # ---- the guests, and the three side chains that hold them
    hold, ring = [], {}
    for r in res:
        if r.seqid.num not in HOLD: continue
        a = [(x.name, x.element.name, T(x.pos.tolist())) for x in r if x.name in ('CA', 'CB') or x.name not in ('N', 'C', 'O')]; Y = np.array([q[2] for q in a]); B = [(i, j) for i in range(len(a)) for j in range(i) if np.linalg.norm(Y[i] - Y[j]) < 1.75]; ring[r.seqid.num] = {q[0]: (q[2] * U).round(4).tolist() for q in a}
        EL = {'C': lin('#cfd6cf'), 'N': lin('#4a72e0'), 'O': lin('#d9432f')}; tr = cKDTree(Y); 
        def fs(P, Y=Y, B=B, tr=tr):
            P = np.asarray(P, F); o = tr.query(P)[0].astype(F) - F(.38)
            for i, j in B: d = Y[j] - Y[i]; t = np.clip(((P - Y[i]) @ d) / (d @ d), 0, 1); o = smin(o, np.linalg.norm(P - Y[i] - t[:, None] * d, axis=1).astype(F) - F(.24), .12)
            return o
        m = solid(fs, Y.min(0) - 1, Y.max(0) + 1, .12, 1500); C_ = np.array([EL[q[1]] for q in a]); m.set(col=C_[tr.query(m.pos)[1]], rough=.42); hold.append(m)
    M['hold'] = join(hold)
    # ---- colours: the skin slate, the pocket's wall deep; the cut face has a picture of its own (what the cut goes through)
    nz = Noise(3); pocket = cKDTree(Y_)
    for k, m in M.items():
        if k == 'hold': continue
        n = len(m.pos); cut = smoothstep(1.0, .4, np.abs(window(m.pos))) * smoothstep(-.1, -.6, f0(m.pos)) if k == 'body' else np.zeros(n, F); out = lin('#64808c' if k != 'lid' else '#9db5ae') * (1 + .16 * nz.fbm(m.pos, .10, 3))[:, None]; ch = CHG[kd.query(m.pos, k=8)[1]].mean(1); out = out * (1 + ch[:, None] * np.array([.30, .02, -.26], F))   # (a breath of warmth where the skin is sour, of blue where it is not: its charges)
        pk = smoothstep(7.0, 3.6, pocket.query(m.pos)[0]) if k == 'body' else np.zeros(n, F); col = out * (1 - pk[:, None]) + lin('#7a5a5c') * pk[:, None]; col = col * (1 - cut[:, None]) + lin('#d6c4a4') * cut[:, None]
        m.set(col=np.clip(col, 0, 1), rough=.60 + .15 * cut)
        if k == 'body': m.set(kind=np.stack([255 * cut], 1), uv=np.stack([(m.pos[:, 0] - PX[0]) / PX[2], (PX[1] - m.pos[:, 1]) / PX[2]], 1))
    B_ = M['body']; sc = Scene([B_]); bake(B_, sc, KEY, rays=64 if DRAFT else 220, reach=16, soft=.16, thick=2.2, eps=.05); a16 = B_.at['ao'].copy(); bake(B_, sc, KEY, rays=48 if DRAFT else 120, reach=3.5, soft=.16, thick=2.2, eps=.05); B_.at['ao'] = a16 * (.35 + .65 * B_.at['ao']); B_.at['thin'] *= .6
    for k in ('cover', 'lid', 'hold'): m = M[k]; full = solid(f0, lo, hi, .8, 9000) if k == 'cover' and not DRAFT else m; bake(m, Scene([full] if k != 'hold' else [m, B_]), KEY, rays=64 if DRAFT else 160, reach=6, soft=.16, thick=2.2, eps=.12)
    for m in M.values(): even(m, 'ao'); even(m, 'key'); even(m, 'thin'); m.pos = m.pos * F(U)
    # (the hydrogen bonds each guest really makes with those three, in its own structure: oxygen to nitrogen or oxygen within 3.5 A)
    def grips(s, n, move):
        o = [a for a in guest(s, n) if a.element.name == 'O']; L = []
        for r in poly(s, 'A'):
            if r.seqid.num in HOLD:
                for a in o:
                    c = [(a.pos.dist(b.pos), b) for b in r if b.element.name in 'NO' and b.name not in ('N', 'O')]; c = min(c, key=lambda q: q[0])
                    if c[0] < 3.5: L.append([(T(move(np.array(p.pos.tolist()))) * U).round(4).tolist() for p in (a, c[1])]); say(n, a.name, r.name, r.seqid.num, c[1].name, round(c[0], 2))
        return L
    meta = dict(U=U, grips=dict(des=grips(S1, 'DES', lambda p: p), zea=grips(S2, 'ZER', lambda p: Q2 @ p + t2)), guests=G, hold=ring, lid=[(np.mean([q[3] for q in lid], 0) * U).round(4).tolist(), (T(A1[535]) * U).round(4).tolist()])
    write('pair', meshes=M, meta=meta, images={'cut': CUT})
