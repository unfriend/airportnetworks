# What was measured, laid straight for models/virus.mjs: the proteins of the virus and of the cell's skin, each stood on the skin (y up, out of it; nanometres), and the
# picture of small proteins (a tile each, seen from one side: which way its surface faces, how open it lies). Sources and terms: src/notes/virus.md.
# usage: python -I packages/infection/src/models/virus-atoms.py <folder with the .cif.gz files> <folder to write to> [--only ha,na]
import sys, os, json, math
import numpy as np, gemmi
from scipy.ndimage import gaussian_filter, zoom
SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None
os.makedirs(OUT, exist_ok=True)
VDW = {'C': 1.7, 'N': 1.55, 'O': 1.52, 'S': 1.8, 'P': 1.8}

def model(name): return gemmi.read_structure(os.path.join(SRC, name + '.cif.gz'))
# atoms of some chains: xyz (Angstrom), radius, residue number, chain's index
def atoms(st, chains=None, seq=None, assembly=None):
    if assembly is not None: st = st.clone(); st.transform_to_assembly(assembly, gemmi.HowToNameCopiedChain.AddNumber)
    X, R, S, C = [], [], [], []
    for ci, c in enumerate(st[0]):
        if chains is not None and c.name not in chains: continue
        for r in c:
            if r.name in ('HOH', 'DOD'): continue
            if seq and not seq(c.name, r.seqid.num): continue
            for a in r:
                if a.element.name in ('H', 'D') or a.altloc not in ('\0', 'A'): continue
                X.append([a.pos.x, a.pos.y, a.pos.z]); R.append(VDW.get(a.element.name, 1.7)); S.append(r.seqid.num); C.append(ci if chains is None else chains.index(c.name))
    return np.array(X), np.array(R), np.array(S), np.array(C)
def ca(st, chain):
    return {r.seqid.num: np.array([a.pos.x, a.pos.y, a.pos.z]) for r in st[0][chain] for a in r if a.name == 'CA'}
def fit(P, Q):   # the turn and shift that bring P onto Q
    p, q = P.mean(0), Q.mean(0); U, _, Vt = np.linalg.svd((P - p).T @ (Q - q)); d = np.sign(np.linalg.det(Vt.T @ U.T)); R = Vt.T @ np.diag([1, 1, d]) @ U.T
    return R, q - R @ p
def between(st, a, b): A, B = ca(st, a), ca(st, b); k = [i for i in A if i in B]; return fit(np.array([A[i] for i in k]), np.array([B[i] for i in k]))
def axis(R):
    v = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]); l = np.linalg.norm(v)
    if l < 1e-3: w, V = np.linalg.eigh((R + R.T) / 2); return V[:, -1], math.pi
    return v / l, math.atan2(l / 2, (np.trace(R) - 1) / 2)
def upright(up, side=(1, 0, 0)):   # the turn that brings `up` to y
    y = np.array(up, float); y /= np.linalg.norm(y); x = np.array(side, float); x -= y * (x @ y)
    if np.linalg.norm(x) < .2: x = np.array([0, 0, 1.]) - y * y[2]
    x /= np.linalg.norm(x); return np.array([x, y, np.cross(x, y)])
def rotY(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rotZ(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def rotX(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def rod(p, q, r=2.2, step=1.6, wob=0, turn=.0):   # a helix that was not measured, as a string of soft balls
    p, q = np.array(p, float), np.array(q, float); n = max(2, int(np.linalg.norm(q - p) / step)); t = np.linspace(0, 1, n)[:, None]; X = p + (q - p) * t
    d = (q - p) / np.linalg.norm(q - p); a = np.cross(d, [0.3, .1, 1]); a /= np.linalg.norm(a); b = np.cross(d, a); ph = np.arange(n) * 1.75; return X + wob * (np.cos(ph)[:, None] * a + np.sin(ph)[:, None] * b), np.full(n, r)
META = {}
def save(name, X, R, tag=None, **meta):
    tag = np.zeros(len(X)) if tag is None else tag; np.column_stack([X * .1, R * .1, tag]).astype('<f4').tofile(os.path.join(OUT, name + '.f32')); META[name] = dict(n=len(X), lo=(X.min(0) * .1).round(2).tolist(), hi=(X.max(0) * .1).round(2).tolist(), **meta); print(name, META[name], flush=True)
want = lambda n: ONLY is None or n in ONLY

# ---- the hook: three alike round an axis, its foot at y 0. The pockets that take a sugar: round Tyr 98, Trp 153, His 183 and Tyr 195 of each head (H3's numbers; 95, 150, 180, 192 in 3LZG's)
st = model('3LZG'); R, t = between(st, 'A', 'C'); ax, an = axis(R); HA1, HA2 = ['A', 'C', 'E'], ['B', 'D', 'F']
c1 = atoms(st, HA1)[0].mean(0); c2 = atoms(st, HA2)[0].mean(0); ax = ax * np.sign(ax @ (c1 - c2)); M = upright(ax); X, Rr, S, C = atoms(st, HA1 + HA2)
mid = np.mean([atoms(st, [c])[0].mean(0) for c in HA1], 0); lay = lambda P: (P - mid) @ M.T; Y0 = np.percentile(lay(X)[:, 1], .05); HAlay = lambda P: lay(P) - [0, Y0, 0]
P = HAlay(X); pock = []
for c in HA1:
    A = ca(st, c); p = HAlay(np.mean([A[i] for i in (95, 150, 180, 192) if i in A], 0)[None])[0]; o = np.array([p[0], 0, p[2]]); o /= np.linalg.norm(o); pock.append(((p + o * 4 + np.array([0, 5, 0])) * .1).round(3).tolist())
if want('ha'): save('ha', P, Rr, (C >= 3).astype(float), pockets=pock)
# ---- the hook sprung: the heads let go and hang aside, the stem is one long rod with the greasy tips at its end; and folded back, as it is when the two skins are one (1QU1)
s2 = model('1QU1'); R, t = between(s2, 'A', 'B'); a2, _ = axis(R); X2, R2, S2, C2 = atoms(s2, ['A', 'B', 'C']); m2 = X2[(S2 > 45) & (S2 < 100)].mean(0)
lo = X2[S2 < 50].mean(0); hi = X2[(S2 > 95) & (S2 < 105)].mean(0); a2 = a2 * np.sign(a2 @ (lo - hi)); Q = (X2 - m2) @ upright(a2).T   # (up: where the helix begins, the tips' end)
rodc = (S2 >= 38) & (S2 <= 106); q = Q[rodc]; q0 = q[:, 1].min()
low = (C >= 3) & (S >= 116); L = P[low]; ytop = 48.
def heads(out, tilt, drop):
    H, HR = [], []
    for k in range(3):
        w = (C == k) & (S >= 50) & (S <= 268); h = P[w]; c = h.mean(0); a = math.atan2(c[0], c[2]); h = (h - c) @ rotY(-a).T   # (its own frame: z outwards)
        h = h @ rotX(tilt).T + [0, c[1] + drop, math.hypot(c[0], c[2]) + out]; H.append(h @ rotY(a).T); HR.append(Rr[w])
        tail, tr = rod((np.array([0, 40, 14]) @ rotY(a).T), (np.array([0, c[1] + drop - 18, math.hypot(c[0], c[2]) + out - 4]) @ rotY(a).T), 2.0, 1.8, 1.4); H.append(tail); HR.append(tr)
    return np.vstack(H), np.concatenate(HR)
if want('haopen'):
    U = q - [0, q0 - ytop, 0]; tips = []; tr = []
    for k in range(3): a = 2 * math.pi * k / 3 + .4; top = U[:, 1].max(); x, r = rod([4 * math.sin(a), top - 2, 4 * math.cos(a)], [11 * math.sin(a), top + 16, 11 * math.cos(a)], 2.6, 1.6, 1.6); tips.append(x); tr.append(r)
    H, HR = heads(26, .75, -26); T = np.vstack([L, U] + tips); TR = np.concatenate([Rr[low], R2[rodc]] + tr)
    save('haopen', np.vstack([H, T]), np.concatenate([HR, TR]), np.concatenate([np.zeros(len(H)), np.ones(len(L) + len(U)), np.full(sum(map(len, tips)), 2.)]), tip=float(U[:, 1].max() * .1 + 1.6))
if want('haback'):
    q = Q * [1, 1, 1]; q = q - [0, q[:, 1].min(), 0]; H, HR = heads(30, 1.2, -44); save('haback', np.vstack([H, q]), np.concatenate([HR, R2]), np.concatenate([np.zeros(len(H)), np.ones(len(q))]))
# ---- the scissors: a box of four on a thin stalk (the stalk was not measured: four helices)
if want('na'):
    st = model('4B7R'); R, t = between(st, 'A', 'B'); ax, an = axis(R); X, Rr_, S_, C_ = atoms(st, ['A', 'B', 'C', 'D']); mid = X.mean(0); foot = np.mean([ca(st, c)[83] for c in 'ABCD'], 0); act = np.mean([np.mean([ca(st, c)[i] for i in (118, 151, 292, 371)], 0) for c in 'ABCD'], 0)
    ax = ax * np.sign(ax @ (mid - foot)); Mn = upright(ax); Pn = (X - mid) @ Mn.T; h0 = Pn[:, 1].min(); Pn = Pn + [0, 86 - h0, 0]; parts = [Pn]; rr = [Rr_]
    for k, c in enumerate('ABCD'):
        f = (ca(st, c)[83] - mid) @ Mn.T + [0, 86 - h0, 0]; a = math.atan2(f[0], f[2]); x, r = rod([5.2 * math.sin(a + 1.2), 0, 5.2 * math.cos(a + 1.2)], [f[0] * .8, 90, f[2] * .8], 2.7, 1.5, 2.2); parts.append(x); rr.append(r)
    site = [(((np.mean([ca(st, c)[i] for i in (118, 151, 292, 371)], 0) - mid) @ Mn.T + [0, 86 - h0 + 6, 0]) * .1).round(3).tolist() for c in 'ABCD']
    save('na', np.vstack(parts), np.concatenate(rr), np.concatenate([np.zeros(len(Pn)), np.ones(sum(map(len, parts[1:])))]), sites=site)
# ---- an antibody: arms and stem from 1IGT, each arm turned at the hinge as it is free to (a Y of twofold symmetry); the hinge at the origin, the arms' tips down
if want('igg'):
    st = model('1IGT'); X, Rr_, S_, C_ = atoms(st, ['A', 'B', 'C', 'D']); fab = (C_ == 0) | ((C_ == 1) & (S_ <= 230)); fc = ((C_ == 1) | (C_ == 3)) & (S_ >= 240); F, FR = X[fab], Rr_[fab]; v = X[((C_ == 0) & (S_ < 108)) | ((C_ == 1) & (S_ < 114))].mean(0); k = X[((C_ == 0) & (S_ > 112)) | ((C_ == 1) & (S_ > 118) & (S_ <= 224))].mean(0)
    f = (F - k) @ upright(k - v, X[(C_ == 0)].mean(0) - X[(C_ == 1) & (S_ <= 224)].mean(0)).T; f = f - [0, f[:, 1].max() + 4, 0]; A = f @ rotZ(math.radians(50)).T; B = A @ rotY(math.pi).T
    Rm, _ = between(st, 'B', 'D'); G = X[fc]; ch2 = X[((C_ == 1) | (C_ == 3)) & (S_ >= 240) & (S_ < 340)].mean(0); ch3 = X[((C_ == 1) | (C_ == 3)) & (S_ >= 350)].mean(0); g = (G - ch2) @ upright(ch3 - ch2, X[(C_ == 1) & fc].mean(0) - X[(C_ == 3) & fc].mean(0)).T; g = g - [0, g[:, 1].min() - 9, 0]
    h1, r1 = rod([-3, -6, 0], [-4, 14, 0], 2.4, 1.6, 1); h2, r2 = rod([3, -6, 0], [4, 14, 0], 2.4, 1.6, 1); tip = A[np.argsort(A[:, 1])[:200]].mean(0)
    save('igg', np.vstack([A, B, g, h1, h2]), np.concatenate([FR, FR, Rr_[fc], r1, r2]), np.concatenate([np.zeros(len(A)), np.zeros(len(B)), np.ones(len(g) + len(h1) + len(h2))]), tip=(tip * .1).round(3).tolist())
# ---- the genes' rods: beads (nucleoprotein) on a string wound back on itself, 4BBL's own winding carried on; the copying machine (4WSB) at one end
if want('rnp'):
    st = model('4BBL'); ch = [c.name for c in st[0] if sum(1 for r in c if r.find_atom('CA', '*')) > 300]; best = []
    for a in ch:
        for b in ch:
            if a != b:
                R, t = between(st, a, b); ax, an = axis(R); best.append((round(math.degrees(an), 1), round(float(abs(t @ ax)), 1), a, b, np.round(ax, 3).tolist()))
    best.sort(key=lambda e: (e[1], e[0])); print('4BBL winding:', [b[:4] for b in best[:14]])
    # one strand: the neighbour along it is a turn of about 57 degrees and a rise of 28 A or so
    step = min((b for b in best if 20 < b[1] < 40), key=lambda b: abs(b[0] - 57)); R, t = between(st, step[2], step[3]); ax, an = axis(R); s = np.sign(t @ ax); ax = ax * s; an = an * s; p0 = np.linalg.lstsq(np.eye(3) - R, t - ax * (t @ ax), rcond=None)[0]; rise = float(t @ ax); M = upright(ax); print('one step:', step, rise)
    X, Rr_, S_, C_ = atoms(st, [step[2]]); a0 = (X - p0) @ M.T; other = min((b for b in best if b[2] == step[2] and b[3] != step[3] and b[1] < 45 and abs(b[0] - 180) < 40), key=lambda b: b[1], default=None); print('other strand:', other)
    if other: Xo = atoms(st, [other[3]])[0]; b0 = (Xo - p0) @ M.T; bR = atoms(st, [other[3]])[1]
    else: b0 = a0 @ rotX(math.pi).T; bR = Rr_
    np.savez(os.path.join(OUT, 'rnp-parts.npz'), a=a0, b=b0); save('npa', a0, Rr_); save('npb', b0, bR); META['rnp'] = dict(rise=rise * .1, turn=float(an))
    st = model('4WSB'); X, Rr_, S_, C_ = atoms(st); c = X.mean(0); w, V = np.linalg.eigh(np.cov((X - c).T)); save('pol', (X - c) @ upright(V[:, 2]).T, Rr_)
# ---- what else stands in the skin of the cell. up: from the end that goes into the skin to the body's middle
def stand(name, pdb, chains, foot, sink=0, assembly=None):
    if not want(name): return
    st = model(pdb); X, R, S, C = atoms(st, chains); f = np.mean([X[[i for i in range(len(X)) if C[i] == chains.index(c) and S[i] in rng]].mean(0) for c, rng in foot], 0); P = (X - f) @ upright(X.mean(0) - f).T; save(name, P + [0, -np.percentile(P[:, 1], .2) - sink, 0], R)
stand('tfr', '1CX8', ['A', 'B'], [('A', range(121, 126)), ('B', range(121, 126))])
stand('integrin', '1JV2', ['A', 'B'], [('A', range(940, 960)), ('B', range(670, 691))])
stand('egfr', '3NJP', ['A', 'B', 'C', 'D'], [('A', range(600, 615)), ('B', range(600, 615))])
stand('mhc', '1HHK', ['A', 'B', 'C'], [('A', range(268, 276))])
stand('cadherin', '3Q2V', ['A'], [('A', range(530, 546))])
# ---- actin's thread, two beads wide, a turn every 36 nm or so (3J8I)
if want('actin'):
    st = model('3J8I'); ch = [c.name for c in st[0] if len(ca(st, c.name)) > 300]; R, t = between(st, ch[0], ch[1]); ax, an = axis(R); s = np.sign(t @ ax); ax, an = ax * s, an * s; p0 = np.linalg.lstsq(np.eye(3) - R, t - ax * (t @ ax), rcond=None)[0]; X, Rr_, _, _ = atoms(st, [ch[0]]); save('actin', (X - p0) @ upright(ax).T, Rr_, rise=float(t @ ax) * .1, turn=float(an))
# ---- the picture of small proteins: 4 x 4 tiles of 128. rg: which way the surface faces (0.5: straight at you), b: how open it lies, a: where it is
if want('tiles'):
    T = 128; LIST = [('6QZP', None, .3, 0), ('6QZP', None, .3, 1), ('5LE5', None, .5, 0), ('5LE5', None, .5, 1), ('1ZAH', None, .8, 0), ('1I10', ['A', 'B', 'C', 'D'], .8, 0), ('1T5A', None, .8, 1), ('1ZNQ', None, .8, 0), ('2CG9', None, .7, 0), ('1EHZ', None, .9, 0), ('1QJA', ['A', 'B'], .9, 0), ('1UBQ', None, 1, 0), ('1AO6', ['A'], .9, 0), ('1LFG', None, .9, 0), ('1REX', None, 1, 0), ('1CFC', None, 1, 1)]; img = np.zeros((4 * T, 4 * T, 4), np.uint8); size = []; rs = np.random.RandomState(5)
    for i, (pdb, ch, blur, turn) in enumerate(LIST):
        X, R, S, C = atoms(model(pdb), ch); X = X - X.mean(0); w, V = np.linalg.eigh(np.cov(X.T)); X = X @ (V[:, [2, 1, 0]] if not turn else V[:, [0, 2, 1]]); a = rs.rand() * 6.28; X = X @ rotZ(a).T; X[:, :2] -= (X[:, :2].max(0) + X[:, :2].min(0)) / 2
        half = (np.abs(X[:, :2]).max() + 3) * 1.06; N = 512; px = 2 * half / N; H = np.full((N, N), -1e3)
        g = np.stack(((X[:, 0] + half) / px, (half - X[:, 1]) / px), 1)
        for (cx, cy), z, r in zip(g, X[:, 2], R + 1.0):
            k = int(r / px) + 1; x0, x1, y0, y1 = max(0, int(cx) - k), min(N, int(cx) + k + 2), max(0, int(cy) - k), min(N, int(cy) + k + 2); yy, xx = np.mgrid[y0:y1, x0:x1]; q = r * r - ((xx - cx) ** 2 + (yy - cy) ** 2) * px * px; m = q > 0; v = np.where(m, z + np.sqrt(np.maximum(q, 0)), -1e3); H[y0:y1, x0:x1] = np.maximum(H[y0:y1, x0:x1], v)
        on = H > -500; lo = H[on].min(); mean = np.where(on, H, 0); s = max(1.2, 2.4 * half / 40 / px * .55); wgt = gaussian_filter(on.astype(float), s); h = np.where(wgt > 1e-3, gaussian_filter(mean, s) / np.maximum(wgt, 1e-3), 0)
        # round towards its edge, as a body is
        a_ = gaussian_filter(on.astype(float), s * .8); wide = gaussian_filter(np.where(on, h, lo - 10), 5 * s); open_ = np.clip(1 - np.maximum(wide - h, 0) / (half * .34), .25, 1)
        gy, gx = np.gradient(h, px); rim = np.clip(gaussian_filter(on.astype(float), 3 * s), 0, 1); ey, ex = np.gradient(rim); e = np.stack([-gx - ex * 16 * s, gy + ey * 16 * s], -1) * .8; l = np.sqrt(1 + (e ** 2).sum(-1, keepdims=True)); n = e / l
        t_ = np.stack([.5 + .5 * n[..., 0], .5 + .5 * n[..., 1], open_, np.clip((a_ - .5) * 6 * T / N * s + .5, 0, 1)], -1); t_[..., :3] = np.where(a_[..., None] > .02, t_[..., :3], .5)
        t_ = t_.reshape(T, N // T, T, N // T, 4).mean((1, 3)); t_[0, :, 3] = t_[-1, :, 3] = t_[:, 0, 3] = t_[:, -1, 3] = 0; y, x = divmod(i, 4); img[y * T:(y + 1) * T, x * T:(x + 1) * T] = np.round(t_ * 255); size.append(round(half * .1, 2)); print('tile', i, pdb, len(X), round(half * .1, 2), flush=True)
    from PIL import Image
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, 'tiles.png')); META['tiles'] = dict(size=size)
# ---- the basket's net: a cage of hexagons, pentagons and a few sevens round a bubble, its struts 18.5 nm as measured (1XI4), its corners even but never regular
if want('cage'):
    from scipy.spatial import SphericalVoronoi
    RC, EDGE = 78.0, 18.5; F_ = int(round(4 * math.pi * RC * RC / (1.299 * EDGE * EDGE) / 2 + 2)); rs = np.random.RandomState(11); i_ = np.arange(F_); y_ = 1 - 2 * (i_ + .5) / F_; q_ = np.sqrt(1 - y_ * y_); p = np.stack([q_ * np.cos(i_ * 2.399963), y_, q_ * np.sin(i_ * 2.399963)], 1) + .07 * rs.normal(size=(F_, 3)); p /= np.linalg.norm(p, axis=1)[:, None]
    for it in range(160):
        sv = SphericalVoronoi(p, 1.0); sv.sort_vertices_of_regions(); c = np.array([sv.vertices[r].mean(0) for r in sv.regions]); p = c / np.linalg.norm(c, axis=1)[:, None]
    sv = SphericalVoronoi(p, 1.0); sv.sort_vertices_of_regions(); V = sv.vertices; E = {}
    for r in sv.regions:
        for a, b in zip(r, r[1:] + r[:1]): E.setdefault(a, set()).add(b); E.setdefault(b, set()).add(a)
    nb = np.array([sorted(E[i]) for i in range(len(V))])
    for it in range(400):   # (its struts drawn to one length, its corners kept on the ball)
        d = V[nb] - V[:, None]; l = np.linalg.norm(d, axis=2, keepdims=True); V = V + .2 * (d * (1 - EDGE / RC / l)).sum(1); V /= np.linalg.norm(V, axis=1)[:, None]
    L = [np.linalg.norm(V[a] - V[b]) * RC for a in E for b in E[a]]; print('cage:', F_, 'faces', len(V), 'corners', np.bincount([len(r) for r in sv.regions]), 'struts', np.mean(L).round(1), np.std(L).round(1), set(len(e) for e in E.values()))
    META['cage'] = dict(R=RC, v=V.round(5).tolist(), e=[[int(x) for x in sorted(E[i])] for i in range(len(V))])
f = os.path.join(OUT, 'meta.json'); old = json.load(open(f)) if os.path.exists(f) else {}; old.update(META); json.dump(old, open(f, 'w'), indent=1)
