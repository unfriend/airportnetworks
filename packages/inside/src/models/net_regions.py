# The brain's regions and the bundles of fibres between them, as a network: data/net_regions.bin, read by the wing `brain` (src/sets/net_regions.js) once somebody comes near with the network switch on.
#   python3 net_regions.py <folder with the downloads> <out: packages/inside/data/net_regions.bin>      (numpy, scipy; five minutes, 3 GB: whole.mat and trk.zip are large. A second run reads what the first kept beside them)
# Sources, each in its own folder there:
#   griffa/ind.mat   who is joined to whom: Griffa, Aleman-Gomez and Hagmann, "Structural and functional connectome from 70 young healthy adults", Zenodo 2872624, CC BY 4.0. Single people's tables: read here, and only two
#                    numbers of all seventy together are kept for a pair, the mean density of its fibres and in how many a fibre was found at all. Nothing of one person is written anywhere
#   yeh/trk.zip      how the bundles run: Yeh, "Population-based tract-to-region connectome of the human brain and its hierarchical topology", Nature Communications 13, 4933 (2022); brain.labsolver.org, HCP-1065 average, CC BY-SA 4.0
#   annot/*.gii      which part of the folds is which region: Desikan and others 2006 on fsaverage (FreeSurfer's licence, as the folds themselves), from templateflow.org
# The tables have no names in them. Their order is the one the authors' programme gives (Lausanne 2008, 33: the right half first); checked: next-door regions are joined most (cuneus and calcarine, parahippocampal and entorhinal ..),
# no two names changed about fit the distances better, and the speech regions' long way back over the temple is many times stronger in the second half, the left.
# The rule: of the pairs found in at least 60 of the 70, those whose way the atlas knows (8 of its lines or more run from the one region to the other); of these the 100 densest, and each region's own densest.
# Three ways are the atlas's alone, for the tables end at the folds: from the hand's place on either side down to the body, and from the cerebellum up to it.
# Ours: a region's ball lies where its lines end most; of a bundle's lines those that end near both balls are drawn, 8 to 18 by its density, drawn half way towards their middle and with their last piece gathered into the ball.
import sys, os, json, gzip, struct, zipfile, base64, zlib, re, collections
import numpy as np
from scipy.spatial import cKDTree
SRC, OUT = sys.argv[1], sys.argv[2]; FOUND, LINES, MOST, NEAR, N = 60, 8, 100, 9., 9
REG = 'lateralorbitofrontal parsorbitalis frontalpole medialorbitofrontal parstriangularis parsopercularis rostralmiddlefrontal superiorfrontal caudalmiddlefrontal precentral paracentral rostralanteriorcingulate caudalanteriorcingulate posteriorcingulate isthmuscingulate postcentral supramarginal superiorparietal inferiorparietal precuneus cuneus pericalcarine lateraloccipital lingual fusiform parahippocampal entorhinal temporalpole inferiortemporal middletemporal bankssts superiortemporal transversetemporal insula'.split()
SITE = np.array([-37.3, -16.6, 71.7])      # where the way goes in (models/br_site.json), the hand's place
def gii(f):
    s = open(os.path.join(SRC, 'annot', f), encoding='utf8').read(); out = []
    for m in re.finditer(r'<DataArray(.*?)>(.*?)</DataArray>', s, re.S):
        a = dict(re.findall(r'(\w+)="([^"]*)"', m[1])); b = base64.b64decode(re.search(r'<Data>(.*?)</Data>', m[2], re.S)[1].strip()); b = zlib.decompress(b) if 'GZip' in a['Encoding'] else b
        out.append(np.frombuffer(b, {'NIFTI_TYPE_FLOAT32': '<f4', 'NIFTI_TYPE_INT32': '<i4', 'NIFTI_TYPE_UINT8': 'u1'}[a['DataType']]).reshape([int(a['Dim%d' % i]) for i in range(int(a['Dimensionality']))]))
    return out, {n: int(k) for k, n in re.findall(r'<Label Key="(\d+)"[^>]*><!\[CDATA\[(.*?)\]\]></Label>', s)}
P, Q = [], []
for k, h in enumerate('RL'):
    (a, _), _ = gii(f'tpl-fsaverage_hemi-{h}_den-41k_pial.surf.gii'); (b, _), _ = gii(f'tpl-fsaverage_hemi-{h}_den-41k_white.surf.gii'); (l,), names = gii(f'tpl-fsaverage_hemi-{h}_den-41k_atlas-Desikan2006_seg-aparc_dseg.label.gii')
    lab = np.full(len(a), -1); [lab.__setitem__(l.ravel() == names[n], i+34*k) for i, n in enumerate(REG)]; P.append(((a+b)/2)[lab >= 0].astype(float)); Q.append(lab[lab >= 0])
P, Q = np.concatenate(P), np.concatenate(Q); tree = cKDTree(P)
# ---- the seventy together
keep = os.path.join(SRC, 'griffa', 'mean33.npz')
if not os.path.exists(keep):
    import scipy.io; m = scipy.io.loadmat(os.path.join(SRC, 'griffa', 'ind.mat'), squeeze_me=True, struct_as_record=False)['connMatrices'].SC[0]; np.savez(keep, mean=m.mean(2), found=(m > 0).sum(2), people=m.shape[2])
G = np.load(keep); S, K, people = G['mean'], G['found'], int(G['people']); assert S.shape == (68, 68)
# ---- the atlas's lines, from its space (ICBM152) to the folds' (MNI305: FreeSurfer's own numbers), each by 24 places
T = np.linalg.inv(np.array([[.9975, -.0073, .0176, -.0429], [.0146, 1.0009, -.0024, 1.5496], [-.0130, -.0093, .9971, 1.1840], [0, 0, 0, 1]]))
def lines(z, name, most):
    b = gzip.decompress(z.read(name)); vs = np.array(struct.unpack('<3f', b[12:24])); assert struct.unpack('<h', b[36:38])[0] == 0 == struct.unpack('<h', b[238:240])[0]; M = np.array(struct.unpack('<16f', b[440:504])).reshape(4, 4); D, F = (np.frombuffer(b, t, (len(b)-1000)//4, 1000) for t in ('<i4', '<f4')); at, i = [], 0
    while i < len(D): at.append((i+1, D[i])); i += 1+3*D[i]
    if len(at) > most: at = [at[k] for k in np.sort(np.random.default_rng(1).choice(len(at), most, False))]
    for i, m in at:
        p = F[i:i+3*m].reshape(m, 3)/vs-.5; p = p @ M[:3, :3].T+M[:3, 3]; p = p @ T[:3, :3].T+T[:3, 3]; c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t = np.linspace(0, c[-1], 24); yield np.stack([np.interp(t, c, p[:, a]) for a in range(3)], 1)
kept = os.path.join(SRC, 'yeh', 'lines24.npz')
if not os.path.exists(kept):
    z = zipfile.ZipFile(os.path.join(SRC, 'yeh', 'trk.zip')); X, W = [], []
    for f in sorted(z.namelist()):
        if f.endswith('.gz') and (f.startswith(('assoc', 'comm')) or re.search(r'(CST|DRTT)_[LR]', f)):
            for l in lines(z, f, 60000 if 'CC' in f else 12000): X.append(l.astype(np.float32)); W.append(f.split('/')[1][:-7])
    np.savez(kept, X=np.stack(X), W=np.array(W))
Z = np.load(kept); X, W = Z['X'].astype(float), Z['W']; d, j = tree.query(X[:, [0, -1]].reshape(-1, 3), distance_upper_bound=NEAR); lab = np.where(d < NEAR, np.r_[Q, -1][np.minimum(j, len(Q))], -1).reshape(-1, 2); folds = ~np.isin(W, ['CST_L', 'CST_R', 'DRTT_L', 'DRTT_R'])
pair = collections.defaultdict(list)
half = lab // 34; own = np.where(np.char.endswith(W, '_L'), (half == 1).all(1), np.where(np.char.endswith(W, '_R'), (half == 0).all(1), half[:, 0] != half[:, 1]))      # (a bundle of one half ends in that half, one of the bridge in both: near the middle an end is easily taken for the other side's)
for i in np.flatnonzero(folds & own & (lab >= 0).all(1) & (lab[:, 0] != lab[:, 1])): pair[tuple(sorted(lab[i]))].append(i)
sure = [(i, j) for i in range(68) for j in range(i+1, 68) if K[i, j] >= FOUND]; know = sorted([q for q in sure if len(pair[q]) >= LINES], key=lambda q: -S[q]); L = list(know[:MOST])
for r in range(68): L += [q for q in know if r in q][:1]
L = sorted(set(L), key=lambda q: -S[q]); on = sorted({r for q in L for r in q}); print(len(sure), 'pairs in', FOUND, 'of', people, '; the atlas knows', len(know), '; drawn', len(L), 'between', len(on), 'regions; without:', [('R ' if r < 34 else 'L ')+REG[r % 34] for r in range(68) if r not in on])
# ---- where a region's ball lies: on the folds, where its drawn links' lines end most
ball = {}
for r in on:
    e, w = [], []
    for q in L:
        if r in q:
            v = np.array(pair[q]); p = np.where((lab[v, 0] == r)[:, None], X[v, 0], X[v, -1]); e.append(p); w += [S[q]/len(v)]*len(v)
    c = np.average(np.concatenate(e), axis=0, weights=w); m = P[Q == r]; ball[r] = m[np.argmin(((m-(.6*c+.4*m.mean(0)))**2).sum(1))]
# (of the two strips that move and feel the whole body the places of the hand, side by side: the way goes in at the one; Kandel's figure of the strips)
FELT = np.array([-44., -31., 62.])
for r, x in ((43, SITE), (9, SITE*[-1, 1, 1]), (49, FELT), (15, FELT*[-1, 1, 1])): m = P[Q == r]; ball[r] = m[np.argmin(((m-x)**2).sum(1))]
nodes = [ball[r] for r in on]; name = [REG[r % 34] for r in on]; side = [1 if r < 34 else -1 for r in on]; at = {r: i for i, r in enumerate(on)}
# ---- the strands of a link
rng = np.random.default_rng(3); STR, WHO, links = [], [], []
def bundle(v, a, b, n, grab=.32, own=lambda p: 0):
    U = X[v]; f = ((U[:, 0]-a)**2).sum(1)+((U[:, -1]-b)**2).sum(1) > ((U[:, 0]-b)**2).sum(1)+((U[:, -1]-a)**2).sum(1); U = np.where(f[:, None, None], U[:, ::-1], U); s = np.linalg.norm(U[:, 0]-a, axis=1)+np.linalg.norm(U[:, -1]-b, axis=1); U = U[np.argsort(s)[:max(3*n, min(400, len(U)//8))]]
    D = np.sqrt(((U[:, None]-U[None])**2).sum(3)).mean(2); c = np.argmin(np.median(D, 1)); O = np.argsort(D[c])[:max(n, int(.6*len(U)))]; pick = [c]
    while len(pick) < min(n, len(O)): r = [i for i in O if i not in pick]; pick.append(max(r, key=lambda i: D[i, pick].min()))
    V = U[pick]; mid = V.mean(0); V = V+.5*(mid-V); t = np.linspace(0, 1, 24)
    for h, V_ in enumerate(V):
        # (what of a line lies between the two balls: past the place where it comes nearest to one it would run on and have to turn back)
        i = np.argmin(((V_[:12]-a)**2).sum(1)) if a is not None else 0; j = 12+np.argmin(((V_[12:]-b)**2).sum(1)); c = V_[i:j+1]; q = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; V_[:] = np.stack([np.interp(np.linspace(0, q[-1], 24), q, c[:, x]) for x in range(3)], 1)
        for k in range(3): V_[1:-1] = .5*V_[1:-1]+.25*(V_[:-2]+V_[2:])
        for e, x, u in ((a, V_[0].copy(), t), (b, V_[-1].copy(), 1-t)):
            if e is None: continue
            w = np.clip(1-u/grab, 0, 1); w = w*w*(3-2*w); V_ += w[:, None]*(e-x+rng.normal(0, .7, 3))
        # (and it bends as a cord does: laid smoother, its ends held, until no piece of it goes back on the one before)
        for k in range(400):
            d = np.diff(V_[::2], axis=0); d /= np.maximum(1e-6, np.linalg.norm(d, axis=1))[:, None]
            if (d[1:]*d[:-1]).sum(1).min() > .45: break
            V_[1:-1] = .5*V_[1:-1]+.25*(V_[:-2]+V_[2:])
        q = np.r_[0, np.cumsum(np.linalg.norm(np.diff(V_, axis=0), axis=1))]; V_[:] = np.stack([np.interp(np.linspace(0, q[-1], 24), q, V_[:, x]) for x in range(3)], 1)
    i = np.linspace(0, 23, N); k = np.minimum(i.astype(int), 22); g = (i-k)[:, None]; return V[:, k]*(1-g)+V[:, k+1]*g
top = np.sqrt(S[L[0]])
for q in L:
    a, b = at[q[0]], at[q[1]]; n = int(round(np.clip(8+16*(np.sqrt(S[q])/top)**1.2, 8, 18))); V = bundle(pair[q], nodes[a], nodes[b], n); STR += list(V); WHO += [len(links)]*len(V); links.append([a, b, round(float(S[q])*1e3, 2), int(K[q]), len(V), collections.Counter(W[pair[q]]).most_common(1)[0][0]])
# ---- and the three ways of the atlas alone: from the hand down, and up to it from the cerebellum
low = []
for sd, r in (('L', 43), ('R', 9)):
    v = np.flatnonzero(W == 'CST_'+sd); U = X[v]; e = np.where((U[:, 0, 2] < U[:, -1, 2])[:, None], U[:, 0], U[:, -1]); low.append(e[e[:, 2] < -45].mean(0))
nodes.append(np.mean(low, 0)); name.append('stem'); side.append(0); stem = len(nodes)-1
for sd, r in (('L', 43), ('R', 9)):
    v = np.flatnonzero(W == 'CST_'+sd); V = bundle(v, nodes[at[r]], nodes[stem], 16, .22); STR += list(V); WHO += [len(links)]*len(V); links.append([at[r], stem, 0, 0, len(V), 'CST_'+sd])
# (the cerebellum's way crosses over: of the atlas's lines those that do, for it is known that the scans lose the crossing and lead many straight up the wrong side; each to the region most of them end in)
for sd in 'LR':
    v = np.flatnonzero(W == 'DRTT_'+sd); U = X[v]; up = U[:, 0, 2] < U[:, -1, 2]; e = np.where(up[:, None], U[:, 0], U[:, -1]); f = np.where(up[:, None], U[:, -1], U[:, 0]); r = np.where(up, lab[v, 1], lab[v, 0]); ok = (e[:, 0]*f[:, 0] < 0) & (abs(e[:, 0]) > 6) & (r >= 0) & np.isin(r, on); r, m = collections.Counter(r[ok]).most_common(1)[0]; print('DRTT', sd, int(ok.sum()), 'cross; to', REG[r % 34], m); v = v[ok & (np.where(up, lab[v, 1], lab[v, 0]) == r)]; c = e[ok].mean(0)
    nodes.append(c); name.append('cerebellum'); side.append(1 if c[0] > 0 else -1); V = bundle(v, nodes[at[r]], c, 14, .22); STR += list(V); WHO += [len(links)]*len(V); links.append([at[r], len(nodes)-1, 0, 0, len(V), 'DRTT_'+sd])
# ---- into the frame of the folds as the story has them (models/br_site.py: x to the left, y up, z to the front, millimetres), a fiftieth of a millimetre a step
turn = lambda p: np.stack([-p[..., 0], p[..., 2]-8, p[..., 1]+18], -1); STR = turn(np.array(STR)); B = turn(np.array(nodes)); A = {'str': np.round(STR*50).astype(np.int16).ravel(), 'who': np.array(WHO, np.uint8), 'ball': B.astype(np.float32).ravel()}
meta = dict(n=N, step=.02, names=name, side=side, links=links, people=people, found=FOUND, pairs=len(sure), known=len(know), atlas=1065, drawn=len(L), regions=len(on)); body = bytearray(); head = {'meshes': {}, 'arrays': {}, 'images': {}, 'meta': meta}
for k, a in A.items(): head['arrays'][k] = [len(body), a.size, {'int16': 's16', 'uint8': 'u8', 'float32': 'f32'}[a.dtype.name]]; body += a.tobytes(); body += b'\0'*(-len(body) % 4)
j = json.dumps(head, separators=(',', ':')).encode(); raw = b'FUT1'+struct.pack('<I', len(j))+j; raw += b'\0'*(-len(raw) % 4)+bytes(body); z = bytearray(gzip.compress(raw, 9, mtime=0)); z[9] = 255; open(OUT, 'wb').write(z)
print(len(STR), 'strands,', len(links), 'links,', len(nodes), 'balls;', len(z)//1024, 'KB; mean length', round(float(np.linalg.norm(np.diff(STR, axis=1), axis=2).sum(1).mean())), 'mm')
