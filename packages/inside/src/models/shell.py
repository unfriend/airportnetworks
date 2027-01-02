# The two figures of "Inside us": sculpted, baked, thinned out and written as data/shell.bin.
#   HRA=.. HALL_SRC=.. INSIDE_HBM=.. INSIDE_BPY=.. SHELL_TMP=.. node tools/forms/python.mjs packages/inside/src/models/shell.py
# Sources: the realistic woman and man of Blender Studio's "Human Base Meshes" 1.4.1 (CC0 1.0), whose heads, hands, limbs and feet these are (shell_form.py); how they stand and where their joints are: MakeHuman's
# base mesh and rig (CC0 1.0), laid onto the skins of the Human Reference Atlas's united female and male (v1.10, CC BY 4.0) so that its organs fit (shell_body.py); bones BodyParts3D 4.0 (CC BY 4.0) as
# packages/future has them. Hair, clothes and pose are our own. notes/shell.md tells how it is made.
import os, sys, functools
for a in ('OPENBLAS_NUM_THREADS', 'OMP_NUM_THREADS', 'MKL_NUM_THREADS'): os.environ.setdefault(a, '1')   # (the same sums every time: shell_cloth.py, worn)
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shell_body as B, shell_fine as F, shell_hair as H, shell_cloth as C, shell_form as Z
from shell_body import nz, sm
TMP = os.environ.get('SHELL_TMP', '.'); G = lambda x, s: np.exp(-(x / s) ** 2)


@functools.lru_cache(None)
def marks(k):   # where things are on a body: joints, and places of the skin met from the front
    v, J = B.figure(k); j = {n: p for n, (Q, t, p) in J.items()}; return j, J
def ell(p, c, r): return np.linalg.norm((p - np.asarray(c)) / np.asarray(r, float), axis=1)
# what they wear: a loose top without sleeves that ends at the hips (longer, it is drawn into the fork in a knot), and shorts to above the knee (shell_cloth.py hangs them). front, back, half, up: the neckline (under the notch, metres); hole, low: the armholes;
# waist: the top's lower edge (a share of the height); leg: where the shorts end along the thigh; belt: how high the shorts reach under the top; pit, bust: heights; box: how far the top falls straight past the waist; wide, fork: how
# much wider than the leg the shorts are, how much lower they part
CLOTH = dict(w=dict(front=-.036, back=-.012, half=.084, up=.080, hole=.010, low=.150, leg=.72, waist=.535, belt=.955, pit=1.235, bust=1.215, box=.95, wide=.014, fork=.045), m=dict(front=-.016, back=.008, half=.088, up=.080, hole=.004, low=.172, leg=.82, waist=.533, belt=1.045, pit=1.345, bust=1.33, box=.95, wide=.020, fork=.045))
NOTCH = dict(w=[-.007, 1.376, .060], m=[.006, 1.500, .080])   # (between the collarbones; found on the skin)
MORE = dict(w=dict(full=1.05, plumb=.62, hold=.35), m=dict(full=1.0, plumb=.72, hold=.45))   # (how wide the top is cut and how much of the way from the body to plumb; how firmly neck and armholes stay where they are)
def cutof(k):   # the garments' numbers for shell_cloth.py
    j, _ = marks(k); return dict(CLOTH[k], **MORE[k], hip=((j['upperleg01.L'] + j['upperleg01.R']) / 2).tolist(), drop=.25, shoulder=float(j['upperarm01.L'][1] + j['upperarm01.R'][1]) / 2 + .045)
def round_(k, p):   # a place of the trunk as on paper: along its girth (metres, 0 in the middle of the front, her left over nought), and height
    j, _ = marks(k); c = np.interp(p[:, 1], np.arange(41) * B.STEP, B.bend(k)[0]); a = np.arctan2(p[:, 0] - c, p[:, 2] - j['upperleg01.L'][2] - .035); return np.stack([a * .135, p[:, 1]], 1)
def cloth(k, p, n, arm=None):   # how far inside the top (over 0) and the shorts a place lies, along the skin, metres; the third: how far over the top's lower edge
    j, _ = marks(k); c = CLOTH[k]; h = B.WHO[k]['tall']; N = j['neck01']; notch = NOTCH[k]; d = []; al = lambda f, g, lo: f / np.linalg.norm(g - n * (g * n).sum(1, keepdims=True), axis=1).clip(lo)
    x = p[:, 0] - N[0]; fr = sm(-.035, .035, p[:, 2] - N[2]); y0 = fr * (notch[1] + c['front']) + (1 - fr) * (N[1] + c['back']); u = np.clip(abs(x) / c['half'], 0, 2); f = y0 + c['up'] * u ** 2.4 - p[:, 1]; gx = c['up'] * 2.4 * u ** 1.4 / c['half'] * np.sign(x); g = np.stack([gx, -np.ones(len(p)), np.zeros(len(p))], 1); d.append(al(f, g, .35))
    for s, q in ((1, '.L'), (-1, '.R')):   # (the armhole: a leaning plane through the shoulder, shut under the arm by a curve)
        S = j['upperarm01' + q]; a = nz(np.array([s * 1., .16, .0])); A = S + [-s * c['hole'], 0, 0]; f = -(p - A) @ a; g = -np.tile(a, (len(p), 1)); f = np.where((p[:, 0] - N[0]) * s < 0, 1, f); f = al(f, g, .4); low = S[1] - c['low'] - p[:, 1]; d.append(np.maximum(f, low))
    top = np.min(d, 0); L = []
    if arm is not None: top = np.minimum(top, (.42 - arm) * .10)
    for s, q in ((1, '.L'), (-1, '.R')):
        a0, a1 = j['upperleg01' + q], j['lowerleg01' + q]; ax = nz(a1 - a0); t = nz(ax + [s * -.06, 0, 0]); r = p - a0 - np.outer((p - a0) @ ax, ax); w = np.arctan2(r[:, 0], r[:, 2]); f = np.linalg.norm(a1 - a0) * c['leg'] - (p - a0) @ t + .0022 * np.sin(3 * w + s) + .0014 * np.sin(5 * w + 2); g = -np.tile(t, (len(p), 1)); L.append(np.where((p[:, 0] - (j['upperleg01.L'][0] + j['upperleg01.R'][0]) / 2) * s < 0, 1, al(f, g, .4)))
    leg = np.min(L, 0); r = np.interp(c['waist'] * h, np.arange(41) * B.STEP, B.bend(k)[1]); w = nz(np.array([-r * .6, 1, .05])); at = np.array([0, c['waist'] * h, 0]); u = round_(k, p)[:, 0] / .135; f = (p - at) @ w + .0032 * np.sin(u * 3 + 1) + .0022 * np.sin(u * 5 + 3) + .0012 * np.sin(u * 9 + 2); return top, leg, al(f, np.tile(w, (len(p), 1)), .4)


def along(p, L):   # to a line of places: how far, on which side (over nought: above), and how far along it, metres
    L = np.asarray(L, float); a, b = L[:-1], L[1:]; s = b - a; l2 = (s * s).sum(1); t = np.clip(((p[:, None] - a) * s).sum(2) / l2, 0, 1); q = a + t[..., None] * s; d = np.linalg.norm(p[:, None] - q, axis=2); i = d.argmin(1); r = np.arange(len(p)); at = np.r_[0, np.cumsum(np.sqrt(l2))]; return d[r, i], np.sign((p - q[r, i])[:, 1]), at[i] + t[r, i] * np.sqrt(l2[i]), at[-1]
def dressed(d, top, leg, wa, arm):   # the clothes at each place of the skin: how they move it (d: worn's six numbers there), whether there are any, how far inside their edge the place is (metres)
    bare = arm > .7; return C.moved(d, top, leg, wa, arm), np.where(bare, 0, np.where(wa > .0056, sm(.0048, .0060, top), sm(.0066, .0082, leg))), np.where(bare, -1, np.where(wa > 0, top, leg))
def rings(T, V, g, keep):   # the lines on a mesh along which g is nought (where keep), as closed rings of places
    a, b, c = T.T; e = np.concatenate([np.stack([a, b], 1), np.stack([b, c], 1), np.stack([c, a], 1)]); n = len(T); x = (g[e[:, 0]] > 0) != (g[e[:, 1]] > 0); q = np.sort(e, 1); key = q[:, 0] * len(V) + q[:, 1]; X = x.reshape(3, n).T; two = np.where(X.sum(1) == 2)[0]; K3 = key.reshape(3, n).T[two]; E = K3[X[two]].reshape(-1, 2); pt = {}; nb_ = {}
    for u, v in E: nb_.setdefault(u, []).append(v); nb_.setdefault(v, []).append(u)
    def at(k_): i, j_ = divmod(k_, len(V)); t = g[i] / (g[i] - g[j_]); return V[i] + t * (V[j_] - V[i]), keep[i]
    left = set(nb_); out = []
    while left:
        s0 = left.pop(); L = [s0]
        while True:
            z = [u for u in nb_[L[-1]] if u in left]
            if not z: break
            left.discard(z[0]); L.append(z[0])
        P = [at(u) for u in L]
        if np.mean([w_ for _, w_ in P]) > .5 and len(P) > 60: out.append(np.array([w_ for w_, _ in P]))
    return out
def seams(k, p, n, top, leg, wa):   # where a garment is sewn: down both sides of both. A fine furrow between two soft swells, metres
    j = marks(k)[0]; hip = (j['upperleg01.L'] + j['upperleg01.R']) / 2; f = lambda v: -.0010 * G(v, .0019) + .0005 * (G(v - .0052, .0028) + G(v + .0052, .0028)); side = sm(.55, .85, abs(n[:, 0])); low = wa < .004
    d = np.where(low, f(p[:, 2] - hip[2] + .004) * side * (abs(p[:, 0] - hip[0]) > .06), f(p[:, 2] - np.interp(p[:, 1], [hip[1], j['upperarm01.L'][1]], [hip[2], j['upperarm01.L'][2]])) * side); return d * sm(.004, .012, np.where(low, leg, top))
def bands(k, w, D, step=.0066):   # every edge of the clothes as a turned hem of its own, folded under and as thick as three layers are, on the cloth as it hangs. w: the tight skin divided three times, D: worn's moves there
    from scipy.ndimage import gaussian_filter1d as g1; from scipy.spatial import cKDTree
    T = w.tris(); N = w.N; arm = w.W[:, 0]; top, leg, wa = ends(k, w.v, N, w.W); out = []; near = lambda g: abs(g) < .030
    hang = np.array([(7.0, -3.4), (.7, -3.6), (-.9, -3.0), (-1.6, -1.5), (-1.2, .1), (.2, 1.0), (1.8, 1.25), (12.6, 1.10), (13.5, .65), (14.0, -.8)]) * .001; long, neck = hang * [1.2, 1.], hang * [.62, .85]   # (across the hem from its fold upwards; out from the cloth)
    for g, keep, prof, d in ((top, wa > .02, neck, D[:, :3]), (wa, (top > .02) & (arm < .3), hang, D[:, :3]), (leg, (wa < -.02) & (arm < .3), long, D[:, 3:])):
        X = w.v + d; NX = B.normals(X, T); some = near(g) & (arm < .5); tree = cKDTree(X[some]); XS, NS, GS = X[some], nz(NX[some]), g[some]
        for L in rings(T, X, g, keep):
            for sig in (12e-3, 6e-3):
                s0 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[L, L[:1]], axis=0), axis=1))]; m = max(int(s0[-1] / .0015), 40); L = np.stack([np.interp(np.arange(m) / m * s0[-1], s0, np.r_[L[:, i], L[:1, i]]) for i in range(3)], 1); L = g1(L, sig / .0015, axis=0, mode='wrap'); D_, i = tree.query(L, k=8); wt = 1 / (D_ + 1e-4); wt /= wt.sum(1, keepdims=True); nn = nz((NS[i] * wt[..., None]).sum(1)); base = (XS[i] * wt[..., None]).sum(1); L = L + nn * ((base - L) * nn).sum(1, keepdims=True)
            m = int(round(m * .0015 / step)); s0 = np.linspace(0, len(L), m, endpoint=False).astype(int); nn = nz(g1(nn, 4, axis=0, mode='wrap')); tg = nz(np.roll(L, -3, 0) - np.roll(L, 3, 0)); bb = np.cross(nn, tg); up_ = tree.query(L + bb * .006)[1]; dn_ = tree.query(L - bb * .006)[1]; bb = bb * (1 if (GS[up_] > GS[dn_]).mean() > .5 else -1); L, nn, bb = L[s0], nn[s0], bb[s0]; r_ = len(prof); foot = L[:, None] + bb[:, None] * prof[None, :, :1]
            i_ = tree.query(foot.reshape(-1, 3), k=4)[1]; lie = g1(np.median(((XS[i_] - foot.reshape(-1, 3)[:, None]) * np.repeat(nn, r_, 0)[:, None]).sum(2), 1).reshape(m, r_), 1.2, axis=0, mode='wrap'); lie = np.where(prof[None, :, 0] > .001, lie, 0); V = foot + nn[:, None] * (prof[None, :, 1] + lie)[..., None]   # (its upper edge goes under the cloth as the cloth lies there, folds and all)
            i, j_ = np.meshgrid(np.arange(m), np.arange(r_ - 1), indexing='ij'); a, b = i * r_ + j_, (i + 1) % m * r_ + j_; f = np.stack([a, b, b + 1, a + 1], 2).reshape(-1, 4); V = V.reshape(-1, 3); n = B.normals(V, np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])); mid = np.repeat(L - nn * .001 + bb * .003, r_, 0)
            if ((V - mid) * n).sum(1).mean() < 0: f = f[:, ::-1]; n = -n
            out.append((V, n, f, np.repeat(nn, r_, 0))); print('   hem', round(float(len(L) * step), 2), 'm', len(f) * 2, 'triangles', flush=True)
    c = np.cumsum([0] + [len(o[0]) for o in out]); V, n = np.concatenate([o[0] for o in out]), np.concatenate([o[1] for o in out]); f = np.concatenate([o[2] + a for o, a in zip(out, c)]); return dict(name='band', soft=np.concatenate([o[3] for o in out]), v0=V, n0=n, v=V, n=n, f=f, t=np.zeros((len(V), 2)), ft=f, W=np.zeros((len(V), 2)), d=np.zeros(len(V)))
def beside(v, f, arm, top, D, clear=.004, near=.007):   # the clothes fall as if no arm hung there (shell_cloth.py). An arm lies against them and holds them to the body: so far as cloth would stand in an arm, or reach over it from beside, it lies nearer to the skin, and its folds are flatter there. D: how far the top lies from the skin
    from scipy.spatial import cKDTree; n = B.normals(v, B.M.tris(f)); a = arm > .6; t = arm < .3; T = np.ones(len(v)); far = np.linalg.norm(D, axis=1); Y = np.arange(v[t][:, 1].min(), v[a][:, 1].max(), .008); L = B.laplace(f, len(v)); line = lambda q: np.interp(v[:, 1], Y, np.convolve(np.pad(q, 4, 'edge'), np.ones(9) / 9, 'valid'))
    for s in (-1, 1):
        A = v[a & (v[:, 0] * s > 0)]; nA = n[a & (v[:, 0] * s > 0)]; tree = cKDTree(A)
        side = np.array([(v[t & (abs(v[:, 1] - y) < .010)][:, 0] * s).max() for y in Y]); q = [A[abs(A[:, 1] - y) < .010][:, 0] * s for y in Y]; inner = np.array([w.min() if len(w) else 9. for w in q]); lim = np.where(inner < 9, np.maximum(side + near, np.minimum(inner + .010, side + .018)), side + .06); lim = line(lim); on = t & (v[:, 0] * s > .02)
        go = D[:, 0] * s; T = np.where(on & (go > 1e-4) & (v[:, 0] * s + go > lim), np.minimum(T, (lim - v[:, 0] * s) / np.maximum(go, 1e-4)), T)
        i = np.where(on & (far > .002))[0]; got = np.zeros(len(i), bool)
        for k in np.linspace(1, 0, 26): x = v[i] + D[i] * k; d, j = tree.query(x); ok = (((x - A[j]) * nA[j]).sum(1) > clear) | (d > .05); T[i] = np.where(ok & ~got, np.minimum(T[i], k), T[i]); got |= ok
        T[i] = np.where(got, T[i], 0)
    T = np.clip(T, 0, 1); T = 1 - (1 - T) * sm(.002, .030, top); K = T.copy()
    for z in range(5):
        for _ in range(14): K = K - .6 * (L @ K)
        K = np.minimum(K, T + .06)
    for _ in range(8): K = K - .6 * (L @ K)
    K = np.maximum(np.clip(K, 0, 1), np.minimum(1, .0048 / np.maximum(far, 1e-6))); print('  held by the arms:', int((K < .97).sum()), 'of', len(v), 'places; at most', round(1e3 * float((far * (1 - K)).max()), 1), 'mm nearer', flush=True); return D * K[:, None]
def snug(v, f, top, wa, D, near=.0026):   # round neck and arms a top is bound with an elastic edge: there the cloth lies on the skin, and stands off by degrees from there on. Hung freely its edge stood a finger's breadth before the shoulder, and one looked in behind it
    far = np.linalg.norm(D, axis=1); t = np.maximum(top, 0); K = np.where((top > -.03) & (wa > .02), np.minimum(1, (near + .34 * np.maximum(t - .008, 0) ** 1.0 * (1 + t / .05)) / np.maximum(far, 1e-6)), 1.); L = B.laplace(f, len(v)); K0 = K.copy()
    for _ in range(24): K = np.minimum(K - .6 * (L @ K), K0 + .10)
    print('  snug at neck and arms:', int((K < .97).sum()), 'places; at most', round(1e3 * float((far * (1 - K)).max()), 1), 'mm nearer', flush=True); return D * np.clip(K, 0, 1)[:, None]
@functools.lru_cache(None)
def body(k):   # the figure as sculpted, and on it the clothes: W's columns: arm, hand or foot, head, left leg less right, how far top (4:7) and shorts (7:10) lie from the skin there and have slid along it (10:13, 13:16), the place in the head's own frame (16:19), and in a patch the evened normal (19:22) and the ears (22); N: the skin's direction, evened, for where the clothes end
    d = Z.deep(k); h = d.half; D, _ = C.worn(k, h, functools.partial(cloth, k), cutof(k), Z.hard(k)); n = B.normals(h.v, h.tris()); t_, _, w_ = cloth(k, h.v, n, h.W[:, 0]); D[:, :3] = snug(h.v, h.f, t_, w_, beside(h.v, h.f, h.W[:, 0], t_, D[:, :3])); D[:, :6] += np.c_[h.v, h.v]; o = F.Quads(h.v, h.f, h.t, h.ft, D).finer(); m = np.zeros((len(d.v), 12)); m[d.f] = o.W[o.f]; m[:, :6] -= np.c_[d.v, d.v]; q = F.Quads(d.v, d.f, d.t, d.ft, np.c_[d.W[:, :4], m, d.hp]); q.deep = d; return q
def ends(k, p, n, W): top, _, wa = cloth(k, p - W[:, 10:13], n, W[:, 0]); _, leg, _ = cloth(k, p - W[:, 13:16], n, W[:, 0]); return top, leg, wa   # (where the clothes end, wherever they slid to)
def soft(q, n=10): L = B.laplace(q.f, len(q.v)); return nz(C.even(q.v, q.f, n, B.normals(q.v, q.tris())))
def front(k):   # the skin, for whatever lies behind it (shell_fit.py): places, triangles, how much each is arm. (Not the clothes: they stand off by up to a hand, and what is opened is the body)
    q = body(k); return q.v, q.tris(), q.W[:, 0]
def rim(q, at, near):   # the edge of an opening of the skin near a place, as places in their order
    u, fe, c = q.edges(); e = u[c == 1]; e = e[np.linalg.norm(q.v[e].mean(1) - at, axis=1) < near]; n = {}
    for a, b in e: n.setdefault(a, []).append(b); n.setdefault(b, []).append(a)
    L = [e[0][0]]; left = set(n) - {L[0]}
    while True:
        z = [b for b in n[L[-1]] if b in left]
        if not z: return q.v[L]
        L.append(z[0]); left.discard(z[0])
EYE = (48, 18)   # (an eye: so many points round, so many from the middle of its front outwards)
def strands(f, h):   # how dark the hair is, 0 to 1: paler along the ridge of every lock, full in the furrows between them (with the light behind one the relief alone is not seen, and it was a smooth cap)
    L = B.laplace(f, len(h)); q = np.array(h, float)
    for _ in range(40): q = q - .6 * (L @ q)
    t = h - q; return 1 - .42 * np.clip(.25 + t / (2.4 * t[abs(t) > 1e-6].std() + 1e-9), 0, 1)
def eye(k, s):   # what one sees of an eye: the ball's front, its edge behind the lids. A blank eye, as a sculptor leaves it, with the iris a hair's breadth deeper
    v, f = body(k).deep.eye[s]; c = v[np.unique(f)].mean(0); r = np.linalg.norm(v - c, axis=1).max() * .985; Q = _J(k)['head'][0]; ax = Q.apply([0, 0, 1.]); up_ = Q.apply([0, 1., 0]); x = nz(np.cross(up_, ax)); y = np.cross(ax, x); n, m = EYE; a, b = np.meshgrid(np.arange(n) / n * 2 * np.pi, np.linspace(0, 1.5, m), indexing='ij'); d = (np.sin(b)[..., None] * (np.cos(a)[..., None] * x + np.sin(a)[..., None] * y) + np.cos(b)[..., None] * ax).reshape(-1, 3)
    j, i = np.meshgrid(np.arange(n), np.arange(m - 1), indexing='ij'); g = np.stack([j * m + i, j * m + i + 1, (j + 1) % n * m + i + 1, (j + 1) % n * m + i], 2).reshape(-1, 4); t = np.stack([.5 + .5 * (b / 1.5) * np.cos(a), .5 + .5 * (b / 1.5) * np.sin(a)], 2).reshape(-1, 2); return dict(name='eye' + s, v=c + d * r, n=d, v0=c + d * r, n0=d, f=g, t=t, ft=g, W=np.zeros((len(d), 2)), d=np.zeros(len(d)), tone=.25 * np.exp(-((b.ravel() - .30) / .10) ** 2))
def fine(k):
    """The figure as the sculptor leaves it: patches of quads, each as fine as what is cut into it. Each: v; n; f; t, ft the paper; on: before what is cut into it (d, along the normal); base: which of the body's points its first ones are."""
    q = body(k); sz = B.WHO[k]['head']['size']; hp = q.deep.hp; part = q.deep.part; arm = q.W[:, 0]; ns = soft(q); q.N = ns; inner = H.inside(k, hp); isH = np.isin(part, ('head', 'scalp')); scalp = isH & (inner[q.f] > -.018).any(1) & (hp[q.f].mean(1)[:, 1] > -.09)
    t0, l0, w0 = ends(k, q.v, ns, q.W); near = lambda g, r: (np.sign(g[q.f]).min(1) != np.sign(g[q.f]).max(1)) | (abs(g[q.f]).min(1) < r); hems = (near(t0, .010) & (w0[q.f] > -.01).any(1) | near(w0, .010) | near(l0, .010) & (w0[q.f] < .01).any(1)) & (arm[q.f] < .7).any(1) & ~scalp; rest = ~(scalp | hems); out = []; keep = q.W; er = np.zeros(len(q.v)); er[q.f[np.char.startswith(part.astype(str), 'ear')]] = 1; L_ = B.laplace(q.f, len(q.v))
    for _ in range(6): er = np.maximum(er * .999, er - .5 * (L_ @ er)) if _ < 3 else er - .5 * (L_ @ er)
    q.W = np.c_[keep, ns, er]
    for nm, m, lev in (('skin', rest, 0), ('scalp', scalp, 2), ('hems', hems, 1)):
        a = F.patch(q, m, lev); T = a.tris(); n = B.normals(a.v, T); d = np.zeros(len(a.v)); o = dict(name=nm); N = nz(a.W[:, 19:22])
        if nm == 'scalp': h, far = (H.hers if k == 'w' else H.his)(a.W[:, 16:19]); h = h * (1 - sm(.1, .8, a.W[:, 22])); d += h * sz; br, bm = H.brows(k, a.W[:, 16:19]); d += br * sz; o['far'] = far; o['hair'] = np.maximum((sm(-.001, .009, far) if k == 'w' else sm(-.002, .012 + .024 * sm(.02, -.03, a.W[:, 17]), far)) * (1 - sm(.1, .8, a.W[:, 22])) * strands(a.f, h), bm); on, n1 = a.v, n
        else: t_, l_, wa_ = ends(k, a.v, N, a.W); w_, inn, o['in'] = dressed(a.W[:, 4:10], t_, l_, wa_, a.W[:, 0]); on = a.v + w_; n1 = B.normals(on, T); d += seams(k, a.v, N, t_, l_, wa_) * inn; o['cloth'] = inn; br, o['hair'] = (x_ * (a.W[:, 2] > .9) for x_ in H.brows(k, a.W[:, 16:19])); d += br * sz
        v = on + n1 * d[:, None]; o.update(v0=a.v, n0=n, on=on, v=v, n=B.normals(v, T), f=a.f[a.keep], t=a.t, ft=a.ft[a.keep], W=a.W, d=d, base=a.base, own=a.own, of=np.where(m)[0]); o['tone'] = tone(k, o) if nm != 'scalp' else 0 * d; out.append(o)
    q.W = keep
    if k == 'w':
        c = B.bone(B.quiet(k), 'head'); P, f, t, ft = H.knot(); Q, tr, _ = _J(k)['head']; d = nz(np.array(H.KNOT)); z = nz(d * [1, .55, 1]); x = np.array([1., 0, 0]); y = np.cross(z, x); s = out[1]; R = np.stack([x, y, z]); at = (s['v'][(nz((s['v'] - Q.apply(c + np.array(H.MID[k]) * sz) - tr)) @ Q.apply(d)).argmax()]); v = Q.apply(P @ R) + at + Q.apply(z) * .005; T = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); n = B.normals(v, T); out.append(dict(name='knot', v0=v, n0=n, v=v, n=n, f=f, t=t, ft=ft, W=np.zeros((len(v), 2)), d=np.zeros(len(v)), hair=np.ones(len(v))))
    out += [eye(k, 'L'), eye(k, 'R')]; w3 = F.Quads(q.v, q.f, q.t, q.ft, q.W); w3.N = ns; out.append(bands(k, w3, q.W[:, 4:10])); return out, q
def _J(k): return marks(k)[1]
def tone(k, o):   # where the clay is a breath darker and rougher, 0 to 1: lips, ears, the tip of the nose, elbows, knees, knuckles, toes and heels. No skin's colour: what a hand leaves on biscuit
    j = marks(k)[0]; p, n = o['v0'], o['n0']; T = np.zeros(len(p)); up = lambda a: np.maximum(T, a); hd = o['W'][:, 2] > .9; x, y, z = o['W'][:, 16:19].T
    T = up(.34 * hd * sm(.070, .080, abs(x)) * (abs(y) < .05)); tip = o['W'][hd][:, 16:19]
    for q, i in (('R', -1), ('L', 1)):
        g = lambda c, w: np.exp(-(np.linalg.norm((p - c) * w[0], axis=1) / w[1]) ** 2)
        e, a, b = j['lowerarm01.' + q], j['upperarm01.' + q], j['wrist.' + q]; back = nz(nz(e - a) - nz(b - e) + np.array([0, 0, -.10])); T = up(.75 * g(e + back * .034, ((1, .8, 1), .027)) * sm(.05, .5, n @ back))
        kn = j['lowerleg01.' + q]; T = up(.62 * g(kn + [0, .012, .058], ((1, .8, .7), .034)) * sm(.1, .6, n[:, 2]))
        w = nz(np.array([i * 1., .1, .25]))
        for f in range(1, 6):
            for m, (r, h) in enumerate(((.0115, .75), (.0085, .6), (.0070, .35))): c = j[f'finger{f}-{m + 1}.{q}']; T = up(h * np.exp(-(np.maximum(np.linalg.norm(p - c, axis=1) - .006, 0) / r) ** 2) * sm(-.1, .5, n @ w))
            if f'toe{f}-2.{q}' in j: c = j[f'toe{f}-2.{q}']; T = up(.5 * np.exp(-(np.maximum(np.linalg.norm(p - c, axis=1) - .005, 0) / .010) ** 2) * sm(.1, .6, n[:, 1]))
        h = j['foot.' + q]; T = up(.55 * g(np.array([h[0], .012, h[2] - .030]), ((.8, 1, 1), .026)))
    return T * (1 - o['cloth']) if 'cloth' in o else T


# ------------------------------------------------------ thinned out, its fine cuts in a picture --
SHEET = 2048; SIZE = dict(kno=[(118, 760), (140, 620), (170, 510), (205, 420), (170, 420), (150, 380), (130, 340)], eye=[(72, 72)])   # (the paper of the small pieces, pixels: high, wide)
def room(full, sizes, step=4):   # the first of these sizes there is room for
    for h, w in sizes:
        for a, b in ((h, w), (w, h)):
            try: return *room_(full, a, b, step), a, b
            except RuntimeError: pass
    raise RuntimeError('no room on the paper')
def room_(full, h, w, step=4):   # a free place of h by w on the sheet (full: what is taken), as near the edge as there is one
    s = np.zeros(np.array(full.shape) + 1); s[1:, 1:] = full.cumsum(0).cumsum(1); H_, W_ = full.shape
    for y in range(4, H_ - h - 3, step):
        x = np.arange(4, W_ - w - 3, step); z = np.where(s[y + h, x + w] - s[y, x + w] - s[y + h, x] + s[y, x] == 0)[0]
        if len(z): return y, int(x[z[0]])
    raise RuntimeError(f'no room of {h} by {w} on the paper')


import numba as nb
@nb.njit(cache=True)
def draw(P, A, I, out, has):   # triangles on a sheet: P their corners (pixels), A what they carry
    H_, W_ = has.shape
    for t in range(I.shape[0]):
        a, b, c = I[t]; x0, y0, x1, y1, x2, y2 = P[a, 0], P[a, 1], P[b, 0], P[b, 1], P[c, 0], P[c, 1]; D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(D) < 1e-12: continue
        for y in range(max(0, int(np.ceil(min(y0, y1, y2) - .5 - .01))), min(H_ - 1, int(np.floor(max(y0, y1, y2) - .5 + .01))) + 1):
            for x in range(max(0, int(np.ceil(min(x0, x1, x2) - .5 - .01))), min(W_ - 1, int(np.floor(max(x0, x1, x2) - .5 + .01))) + 1):
                u = ((x + .5 - x0) * (y2 - y0) - (x2 - x0) * (y + .5 - y0)) / D; v = ((x1 - x0) * (y + .5 - y0) - (x + .5 - x0) * (y1 - y0)) / D
                if u < -.02 or v < -.02 or u + v > 1.02: continue
                for k in range(A.shape[1]): out[y, x, k] = A[a, k] * (1 - u - v) + A[b, k] * u + A[c, k] * v
                has[y, x] = 1


def split(f, ft):   # points told apart where the paper is cut: (which point, which place of paper) for each new one, and the triangles
    T = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); U = np.concatenate([ft[:, [0, 1, 2]], ft[:, [0, 2, 3]]]); k, i = np.unique(T.astype(np.int64).ravel() * (int(U.max()) + 1) + U.ravel(), return_inverse=True); return k // (int(U.max()) + 1), k % (int(U.max()) + 1), i.reshape(-1, 3)
class Rays:   # how open a place is, how much of the key it gets, how thin the thing is
    def __init__(s, V, T):
        from embreex import rtcore_scene as rs, mesh_construction as mc
        s.s = rs.EmbreeScene(); s.m = mc.TriangleMesh(s.s, V[T].astype(np.float32))
    def far(s, o, d): return s.s.run(o.astype(np.float32), d.astype(np.float32), query='DISTANCE')
    def open(s, p, n, rays=40, reach=.35, eps=5e-4, floor=True, seed=1):
        rg = np.random.default_rng(seed); w = rg.random(len(p)) * 6.283; t = nz(np.cross(n, np.where(abs(n[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]]))); b = np.cross(n, t); o = np.zeros(len(p)); e = p + n * eps
        for j in range(rays):
            z = (j + .5) / rays; a = j * 2.399963 + w; r = np.sqrt(z); d = t * (r * np.cos(a))[:, None] + b * (r * np.sin(a))[:, None] + n * np.sqrt(1 - z); f = s.far(e, d)
            if floor: g = np.where(d[:, 1] < -1e-3, -e[:, 1] / np.minimum(d[:, 1], -1e-3), 9.); f = np.minimum(f, np.maximum(g, 0))
            o += np.clip(f / reach, 0, 1) ** .55
        return o / rays
    def key(s, p, n, K, rays=20, soft=.24, eps=9e-4):
        t = nz(np.cross(K, [0, 1, 0])); b = np.cross(K, t); o = np.zeros(len(p)); e = p + n * eps
        for j in range(rays): r = soft * np.sqrt((j + .5) / rays); a = j * 2.4; o += s.far(e, np.tile(nz(K + t * r * np.cos(a) + b * r * np.sin(a)), (len(p), 1))) > 3
        return o / rays
    def thin(s, p, n, rays=9, eps=4e-4):
        rg = np.random.default_rng(3); w = rg.random(len(p)) * 6.283; t = nz(np.cross(n, np.where(abs(n[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]]))); b = np.cross(n, t); o = np.zeros(len(p))
        for j in range(rays): r = .55 * np.sqrt(j / rays); a = j * 2.4 + w; d = nz(-n + t * (r * np.cos(a))[:, None] + b * (r * np.sin(a))[:, None]); o += np.minimum(s.far(p - n * eps, d), .2)
        return o / rays


KEYDIR = nz(np.array([-.62, .66, .58]))
def turnkey(i): a = i * np.pi / 4; return np.array([KEYDIR[0] * np.cos(a) - KEYDIR[2] * np.sin(a), KEYDIR[1], KEYDIR[0] * np.sin(a) + KEYDIR[2] * np.cos(a)])   # the key as a figure turned by i eighths (to the left, as its plinth goes) sees it
def made(k, tris=(58000,)):
    """Both forms of a figure (points, normals, paper, light) and its sheet (RGB: how the fine normal differs from the form's; A: open sky)."""
    import kit as K, shell_open as O
    P, q = fine(k); t = q.t; w = F.Quads(q.v.copy(), q.f, t, q.ft, q.W); d, cin = np.zeros(len(w.v)), np.full(len(w.v), -1.); T3 = w.tris(); PATCH = ('skin', 'scalp', 'hems'); os.environ.get('SHELL_LOOK') and np.savez(os.path.join(os.environ['SHELL_LOOK'], f'fine_{k}.npz'), **{a + '_' + p['name']: p[a] for p in P for a in 'vf'}); SMALL = [p for p in P if p['name'] not in PATCH and p['name'] != 'band']
    for p in P:
        if p['name'] in PATCH: i = p['base'][p['own']]; j = np.where(p['own'])[0]; d[i] = p['d'][j]; cin[i] = p['in'][j] if 'in' in p else -1; w.v[i] = p['on'][j]
    n0 = B.normals(w.v, T3); L = B.laplace(w.f, len(w.v)); e = d.copy()
    for _ in range(3): e -= .55 * (L @ e)
    v3 = w.v + n0 * e[:, None]; s3 = v3.copy()
    for _ in range(3): s3 -= .5 * (L @ s3)
    n3 = B.normals(s3, T3); V = np.concatenate([p['v'] for p in P]); c = np.cumsum([0] + [len(p['v']) for p in P]); T = np.concatenate([np.concatenate([p['f'][:, [0, 1, 2]], p['f'][:, [0, 2, 3]]]) + a for p, a in zip(P, c)]); R = Rays(V, T); print(k, 'fine', len(T), flush=True)
    # the forms
    from scipy.spatial import cKDTree
    a, b, I = split(w.f, w.ft); pos, nrm, uv, arm = v3[a], n3[a], w.t[b], w.W[a, 0]; edge = sm(.0015, .0075, cin)[a] * .8; hp = q.deep.hp[a]; hd = sm(.3, .9, w.W[a, 2]); face_ = hd * sm(.03, .06, hp[:, 2]) * (1 - sm(.045, .065, hp[:, 1])); weigh = 1 + 1.6 * hd + 1.3 * sm(.4, .9, w.W[a, 1]) + 1.2 * face_
    look = [(rim(q, q.deep.eye[s][0].mean(0), .035), 6., .010) for s in 'LR'] + [(q.v[np.isin(q.deep.part, 'head').nonzero()[0][:1]].reshape(-1, 3), 0., .01)]
    for L_, how, far in look: dl = cKDTree(L_).query(pos)[0]; weigh += how * np.exp(-(dl / far) ** 2)   # (the lids are what one looks at)
    # where the small pieces' paper lies: wherever the skin's leaves room
    full = np.zeros((SHEET, SHEET), np.uint8); draw(uv * SHEET, np.zeros((len(uv), 1), np.float32), I, np.zeros((SHEET, SHEET, 1), np.float32), full); from scipy.ndimage import binary_dilation as grow; full = grow(full, iterations=7); PUT = {}
    for p in sorted(SMALL, key=lambda p: -SIZE[p['name'][:3]][0][1]): y_, x_, h_, w_ = room(full, [(h + 12, w + 12) for h, w in SIZE[p['name'][:3]]]); h_, w_ = h_ - 12, w_ - 12; print('   paper for', p['name'], h_, 'by', w_); full[y_:y_ + h_ + 12, x_:x_ + w_ + 12] = 1; PUT[p['name']] = lambda u, y_=y_, x_=x_, h_=h_, w_=w_: np.stack([(x_ + 6 + u[:, 0 if w_ >= h_ else 1] * w_) / SHEET, (y_ + 6 + u[:, 1 if w_ >= h_ else 0] * h_) / SHEET], 1)
    y_, x_ = room_(full, 24, 48); WHITE = (y_, x_)
    def small(p, n):   # a small piece thinned out to n triangles
        a2, b2, I2 = split(p['f'], p['ft']); S = I2.astype(np.uint32).ravel(); o = np.zeros_like(S); z = K.simplify_attr(o, S, p['v'][a2].astype(np.float32), p['n'][a2].astype(np.float32), [.2, .2, .2], n * 3, .05); return K.tidy(K.Mesh(p['v'][a2], o[:z].reshape(-1, 3), p['n'][a2], uv=PUT[p['name']](p['t'])[b2], arm=np.zeros(len(a2))))
    many = lambda m: {p['name']: m // 9 if p['name'] == 'knot' else 420 for p in SMALL}
    bd = next(p for p in P if p['name'] == 'band'); forms = []
    for m in tris:
        S = I.astype(np.uint32).ravel(); o = np.zeros_like(S); part = m - sum(many(m).values()) - (len(bd['f']) * 2 if m == tris[0] else 0); z = K.simplify_attr(o, S, pos.astype(np.float32), np.c_[nrm * weigh[:, None], edge].astype(np.float32), [.30, .30, .30, .30], part * 3, .05); g = K.tidy(K.Mesh(pos, o[:z].reshape(-1, 3), nrm, uv=uv, arm=arm)); g = K.join([g, *[small(p, many(m)[p['name']]) for p in SMALL]])
        if m == tris[0]: n_ = len(g.pos); g = K.join([g, K.tidy(K.Mesh(bd['v'], np.concatenate([bd['f'][:, [0, 1, 2]], bd['f'][:, [0, 2, 3]]]), bd['n'], uv=np.zeros((len(bd['v']), 2)), arm=np.zeros(len(bd['v'])), soft=bd['soft']))]); band = np.arange(len(g.pos)) >= n_
        forms.append(g); print('   form', len(g.idx), 'triangles', len(g.pos), 'points', flush=True)
    # without their clothes, for the figures of glass: what is cloth in clay would stand there as a bowl round the hips and rings round neck and thighs
    bare = q.v + n0 * np.where(cin < 0, e, 0)[:, None]; S_ = bare.copy()
    for _ in range(4): S_ -= .5 * (L @ S_)
    nb_ = B.normals(S_, T3)[a]; pb = bare[a]; S = I.astype(np.uint32).ravel(); o = np.zeros_like(S); z = K.simplify_attr(o, S, pb.astype(np.float32), (nb_ * weigh[:, None]).astype(np.float32), [.30, .30, .30], 52000 * 3, .05); g = K.tidy(K.Mesh(pb, o[:z].reshape(-1, 3), nb_, uv=uv, arm=arm)); g = K.join([g, *[small(p, 5000 if p['name'] == 'knot' else 420) for p in SMALL]])
    nude = g; print('   without clothes', len(g.idx), 'triangles', flush=True)
    # the sheet: fine normals and openness, then how they differ from the near form's
    N_ = SHEET; hi = np.zeros((N_, N_, 7), np.float32); has = np.zeros((N_, N_), np.uint8); thin = {}
    for p in P:
        if p['name'] == 'band': continue
        tt = PUT[p['name']](p['t']) if p['name'] in PUT else p['t']; a2, b2, I2 = split(p['f'], p['ft']); u = np.unique(a2); ao = np.zeros(len(p['v'])); ao[u] = R.open(p['v'][u], p['n'][u], 30 if p['name'] != 'skin' else 24); draw(tt[b2] * N_, np.c_[p['n'][a2], ao[a2], np.clip(.5 + p['in'][a2] / .016, 0, 1) if 'in' in p else np.zeros(len(a2)), p['tone'][a2] if 'tone' in p else np.zeros(len(a2)), p['hair'][a2] if 'hair' in p else np.zeros(len(a2))].astype(np.float32), I2, hi, has)
    lo = np.zeros((N_, N_, 3), np.float32); h2 = np.zeros((N_, N_), np.uint8); g = forms[0]; draw(np.asarray(g.at['uv'], float) * N_, g.nrm.astype(np.float32), g.idx, lo, h2); ok = (has > 0) & (h2 > 0); lo = lo / np.maximum(np.linalg.norm(lo, axis=2, keepdims=True), 1e-6); hn = hi[:, :, :3] / np.maximum(np.linalg.norm(hi[:, :, :3], axis=2, keepdims=True), 1e-6); D = np.where(ok[..., None], hn - lo, 0); AO, CL, TN, HR = (hi[:, :, i] for i in (3, 4, 5, 6))
    from scipy.ndimage import distance_transform_edt as edt; gap, (i, j) = edt(~ok, return_indices=True); far = (gap > 7)[..., None]; D, AO, CL, TN = np.where(far, 0, D[i, j]), np.where(gap > 7, 1, AO[i, j]), CL[i, j], TN[i, j]; HR = HR[i, j];   # (between the islands: their edge's colour, then nothing)
    E = np.sign(D) * np.sqrt(np.clip(abs(D), 0, 1)); y_, x_ = WHITE; E[y_:y_ + 24, x_:x_ + 48] = 0; AO[y_:y_ + 24, x_:x_ + 48] = CL[y_:y_ + 24, x_:x_ + 48] = TN[y_:y_ + 24, x_:x_ + 48] = 1; pic = np.concatenate([E * .5 + .5, AO[..., None], CL[..., None], TN[..., None], HR[..., None]], 2);   # (a patch that is cloth and toned at once, as nothing else is: the bands, whose openness is their corners')
    print('   sheet covered', round(float(ok.mean()), 3), flush=True)
    for g in forms:
        g.at['ao'] = R.open(g.pos, g.nrm, 40); g.at['thick'] = R.thin(g.pos, g.nrm)
    q.nude = nude; g = forms[0]; u = np.array(g.at['uv'], float); u[band] = [(x_ + 24) / N_, (y_ + 12) / N_]; g.at['uv'] = u
    return forms, pic, q
def calm(g, a, n=2):   # evened out over the form's own corners (points told apart by the paper count as one), more where its triangles are large
    u, i = np.unique(np.round(g.pos, 6), axis=0, return_inverse=True); i = i.ravel(); T = i[g.idx]; b = np.zeros((len(u), a.shape[1])); c = np.bincount(i, minlength=len(u)); [np.add.at(b[:, j], i, a[:, j]) for j in range(a.shape[1])]; b /= c[:, None]; E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); l = np.linalg.norm(u[E[:, 0]] - u[E[:, 1]], axis=1); w = sm(.003, .010, l) + .1
    for _ in range(n): z = b * .6; W = np.full(len(u), .6); [(np.add.at(z, E[:, x], b[E[:, y]] * w[:, None]), np.add.at(W, E[:, x], w)) for x, y in ((0, 1), (1, 0))]; b = z / W[:, None]
    return b[i]
def j_(k): return marks(k)[0]
LIFTED = 28 / 45   # (how far the figure has turned where its arm lifts, in eighths: ways/muscle.js, turn)
def lifted(S, mv):   # the openness and the key with the right forearm lifted: on the body as if the arm were gone, on the forearm by the arm alone, turned as it then lies. Shares of 255: how much more open (over 3), the key
    a = np.asarray(S.at['arm'], float); ra = (a > .5) & (S.pos[:, 0] < 0); T = ra[S.idx].all(1); body, arm = Rays(S.pos, S.idx[~T]), Rays(S.pos, S.idx[T]); full = Rays(S.pos, S.idx); p, n = S.pos.astype(float), S.nrm.astype(float); el, v, fore = (np.array(mv[i:i + 3], float) for i in (0, 3, 6)); w = sm(-.04, .04, (p - el) @ fore) * ra; K0 = turnkey(LIFTED); g = lambda R, K, i: R.key(p[i], n[i], K, eps=.002) * sm(-.25, .06, n[i] @ K)
    th = np.linalg.norm(v); u = -v / th; K1 = K0 * np.cos(th) + np.cross(u, K0) * np.sin(th) + u * (u @ K0) * (1 - np.cos(th)); ao = np.asarray(S.at['ao'], float); o, k = ao.copy(), np.zeros(len(p)); i = np.where(~ra & (p[:, 0] < .10))[0]; o[i] = np.maximum(body.open(p[i], n[i], 40), ao[i]); i = np.where(w > .01)[0]; f = np.maximum(arm.open(p[i], n[i], 40), ao[i]); o[i] = ao[i] + (f - ao[i]) * w[i]
    i = np.where(~ra)[0]; k[i] = g(body, K0, i); i = np.where(ra)[0]; k[i] = g(full, K0, i) * (1 - w[i]) + g(arm, K1, i) * w[i]; k = calm(S, k[:, None])[:, 0]; return np.round(255 * np.clip(np.stack([o / np.maximum(ao, .05) / 3, k], 1), 0, 1)).astype(np.uint8)
def tuck(g, pic):   # inside a thigh the shorts' hem hangs a little beside the paper's edge: skin that lies above the hem's fold is drawn in behind it, or it stood out as a pale tear
    from scipy.spatial import cKDTree
    p, uv, s = (np.asarray(a, float) for a in (g.pos, g.at['uv'], g.at['soft'])); N, q = len(pic), p.copy(); cl = pic[np.clip((uv[:, 1] * N).astype(int), 0, N - 1), np.clip((uv[:, 0] * N).astype(int), 0, N - 1), 4] / 255.; hem = abs(s).sum(1) > .5; leg = p[:, 1] < .45 * p[:, 1].max(); b, n = p[hem & leg], s[hem & leg]; T = cKDTree(b); c = np.where(~hem & leg & (cl < .55))[0]; d, i = T.query(p[c], k=12); on = d[:, 0] < .012; c, i = c[on], i[on]
    up = p[c, 1] - np.array([b[j, 1].min() for j in T.query_ball_point(p[c], .022)]); q[c] -= nz(n[i].sum(1)) * (.005 * sm(.002, .008, up))[:, None]; g.pos = q.astype(np.asarray(g.pos).dtype); print('   skin tucked in behind the hem', int((up > .002).sum()), 'points', flush=True)
def shut(g, pic):   # the slit between the lips and the edges behind the lids, closed from behind: one looked through them, and through the whole head, to the light behind it
    import kit; P = np.asarray(g.pos, float); _, first, one = np.unique(np.round(P * 2e5).astype(np.int64), axis=0, return_index=True, return_inverse=True); T = one.ravel()[g.idx]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]).tolist(); S_ = set(map(tuple, E)); B_ = {a: b for a, b in E if (b, a) not in S_}; seen_, V, I, src = set(), [], [], []; N = len(pic); uv = np.asarray(g.at['uv'], float); ao = pic[np.clip((uv[:, 1] * N).astype(int), 0, N - 1), np.clip((uv[:, 0] * N).astype(int), 0, N - 1), 3]; n0 = len(P); done = 0
    for a in list(B_):
        r = []; b = a
        while b in B_ and b not in seen_: seen_.add(b); r.append(b); b = B_[b]
        if b != a or len(r) < 12: continue
        q = P[first[r]]; w = np.ptp(q, axis=0)
        if not (.018 < w[0] < .07 and w[1] < .012 and q[:, 2].mean() > .06 and q[:, 1].min() > .85 * P[:, 1].max()): continue
        # a strip from the edge a little way in, and that closed from side to side: two ways round from the left corner to the right one
        c = q.mean(0); s_ = (q - c) * [1.10, 1.25, 1] + c - [0, 0, .0035]; m = len(r); o = sum(map(len, V)); V += [q, s_]; dark = first[r][np.argmin(ao[first[r]])]; src += [dark] * (2 * m); j = np.arange(m); k_ = (j + 1) % m; I += (np.r_[np.c_[k_, j, j + m], np.c_[k_, j + m, k_ + m]] + o).tolist()
        l, h = int(np.argmin(q[:, 0])), int(np.argmax(q[:, 0])); up, lo = l, l; go = lambda i: (i + 1) % m; back = lambda i: (i - 1) % m
        while up != h or lo != h:
            if up != h and (lo == h or q[go(up), 0] <= q[back(lo), 0]): I.append([m + lo + o, m + go(up) + o, m + up + o]); up = go(up)
            else: I.append([m + up + o, m + lo + o, m + back(lo) + o]); lo = back(lo)
        done += 1
    if not done: return g
    V = np.concatenate(V); I = np.array(I); n = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); I = np.where((n[:, 2] < 0)[:, None], I[:, ::-1], I); at = {x: np.concatenate([np.asarray(v), np.asarray(v)[src]]) for x, v in g.at.items()}; print('   closed from behind', done, 'slits', len(I), 'triangles', flush=True)
    return kit.Mesh(np.concatenate([P, V]).astype(np.float32), np.concatenate([g.idx, I + n0]), np.concatenate([np.asarray(g.nrm, float), np.tile([0, 0, 1.], (len(V), 1))]), **at)
def skirted(g):   # a hem's edge on the cloth goes on into it for a few millimetres: where the cloth lies a little lower than the hem was sewn for, one looked in under it and through to the skin
    import kit; P, s = np.asarray(g.pos, float), np.asarray(g.at['soft'], float); hem = abs(s).sum(1) > .5; T = g.idx[hem[g.idx].all(1)]; _, first, one = np.unique(np.round(P * 2e5).astype(np.int64), axis=0, return_index=True, return_inverse=True); one = one.ravel(); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); two = set(map(tuple, one[E].tolist())); e = np.array([q for q, (a, b) in zip(E.tolist(), one[E].tolist()) if a != b and (b, a) not in two]); from scipy.spatial import cKDTree
    c = np.where(~hem)[0]; m = P[e].mean(1); d, i = cKDTree(P[c]).query(m, k=1); n = s[e].mean(1); h = ((m - P[c][i]) * n).sum(1); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc; w = one[e]; l = cc(coo_matrix((np.ones(len(w)), (w[:, 0], w[:, 1])), (len(P),) * 2), directed=False)[1][w[:, 0]]; e = e[np.isin(l, [a for a in np.unique(l) if np.ptp(np.percentile(h[l == a], [10, 90])) < .0022])]   # (of a hem's two edges the one that lies on the cloth all along; the one folded under hangs free)
    u, k_ = np.unique(e, return_inverse=True); k_ = k_.reshape(-1, 2) + len(P); V = P[u] - nz(s[u]) * .0045; I = np.concatenate([np.c_[e[:, 1], e[:, 0], k_[:, 0]], np.c_[e[:, 1], k_[:, 0], k_[:, 1]]]); print('   hems carried on into the cloth', len(I), 'triangles', flush=True); return kit.Mesh(np.concatenate([P, V]).astype(np.float32), np.concatenate([g.idx, I]), np.concatenate([np.asarray(g.nrm, float), np.asarray(g.nrm, float)[u]]), **{x: np.concatenate([np.asarray(v), np.asarray(v)[u]]) for x, v in g.at.items()})
def alike(P, on, q):   # a hem gets no more of the key than the cloth it lies on: its narrow edge, lit by itself, was a white line down a shirt in the shade
    from scipy.spatial import cKDTree; c, h = np.where(~on)[0], np.where(on)[0]; d, i = cKDTree(np.asarray(P)[c]).query(np.asarray(P)[h], k=8); w = 1 / (d + 1e-3); m = (q[c][i] * w[:, :, None]).sum(1) / w.sum(1)[:, None]; q = q.copy(); q[h] = np.minimum(q[h], m * 1.05 + .01); return q
def evened(P, n, on, a, far=.012):   # what was found by rays at a hem's corners, evened out along it (each corner with those that look the same way): some forty rays a corner are noise, and a hem had a fringe of dark hairs
    from scipy.spatial import cKDTree; h = np.where(on)[0]; X = np.c_[np.asarray(P)[h] / far, np.asarray(n)[h] * 1.4]; d, i = cKDTree(X).query(X, k=24); w = np.exp(-2.5 * d ** 2); a = np.array(a, float); b = a[h].reshape(len(h), -1); a[h] = ((b[i] * w[:, :, None]).sum(1) / w.sum(1)[:, None]).reshape(a[h].shape); return a
def under(g):   # the arm's skin lies under the armhole's hem, not through its edge
    from scipy.spatial import cKDTree; p, s = np.asarray(g.pos, float), np.asarray(g.at['soft'], float); on = abs(s).sum(1) > .5; c = np.where(~on & (np.asarray(g.at['arm']) > .02) & (p[:, 1] > .7 * p[:, 1].max()))[0]; h = np.where(on)[0]; d, i = cKDTree(p[h]).query(p[c], k=6); up = np.einsum('ijk,ijk->ij', p[c][:, None] - p[h][i], nz(s[h][i].reshape(-1, 3)).reshape(-1, 6, 3)).max(1)
    q = p.copy(); by = np.clip(up + .0025, 0, .006) * (1 - sm(.004, .013, d[:, 0])); q[c] -= nz(s[h][i].mean(1)) * by[:, None]; g.pos = q.astype(np.asarray(g.pos).dtype); print('   skin under the armholes', int((by > .0005).sum()), 'points, at most mm', round(1e3 * float(by.max()), 1), flush=True)
def eased(pic, keep=.08, most=.14):   # the cloth's own folds in the sheet, the strongest held back: one narrow crease down his flank was five times as deep as all others and stood on the shirt as a dark stripe drawn with a ruler
    f = pic[:, :, :3] / 127.5 - 1; m = np.linalg.norm(f * abs(f), axis=2); w = most - keep; k = np.sqrt(np.where(m > keep, (keep + w * (1 - np.exp(-np.maximum(m - keep, 0) / w))) / np.maximum(m, 1e-6), 1.)); k = np.where(pic[:, :, 4] > 127, k, 1.); print('   relief of the cloth held back at', int((k < .999).sum()), 'points of', k.size, flush=True)
    o = pic[:, :, :4].copy(); o[:, :, :3] = np.clip(np.round((f * k[:, :, None] + 1) * 127.5), 0, 255)
    # (the shade right under a band is all but black, and as narrow as the band: where one had slipped a little, on his left shoulder, it stood beside it like a smear of soot. Such narrow strips are filled from both sides, to a soft shade)
    from scipy import ndimage as ndi; y, x = np.mgrid[-11:12, -11:12]; disc = x * x + y * y < 128; cl = pic[:, :, 4] > 127; a = o[:, :, 3].astype(float); z = ndi.minimum_filter(np.where(cl, ndi.maximum_filter(np.where(cl, a, 0), footprint=disc), 255), footprint=disc); z = np.minimum(z, 135); q = ndi.gaussian_filter(cl * 1., 4); z = ndi.gaussian_filter(np.where(cl, z, 0), 4) / np.maximum(q, 1e-3)
    n = a + np.maximum(z - a, 0) * (1 - sm(35, 95, a)); n = np.where(cl, n, a); print('   narrow dark strips in the cloth filled at', int((n > a + 8).sum()), 'points', flush=True); o[:, :, 3] = np.round(n); return o
def holes(g):   # which of the hems' corners are an armhole's: a hem's ring that crosses the middle is the collar's (or the shirt's end), however far it reaches to the side (his goes out to 92 mm: taken for an armhole there, it left a dark patch on the shirt beside it)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc; p = np.asarray(g.pos, float); on = abs(np.asarray(g.at['soft'], float)).sum(1) > .5; _, w = np.unique(np.round(p * 1e4).astype(int), axis=0, return_inverse=True); w = w.ravel(); T = w[np.asarray(g.idx).reshape(-1, 3)[on[np.asarray(g.idx).reshape(-1, 3)].all(1)]]; n = w.max() + 1
    _, L = cc(coo_matrix((np.ones(2 * len(T)), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (n, n)), directed=False); L = L[w]; lo, hi = np.full(L.max() + 1, 9.), np.full(L.max() + 1, -9.); np.minimum.at(lo, L[on], p[on, 0]); np.maximum.at(hi, L[on], p[on, 0]); return on & ~((lo < -.01) & (hi > .01))[L] & (abs(p[:, 0]) > .085)
def filled(g, pic):   # where a hem has slipped a little into the armhole, the skin between it and the cloth is cloth too: a pale tear else, seen from behind
    import kit; from scipy.spatial import cKDTree; p, s, uv = (np.asarray(a, float) for a in (g.pos, g.at['soft'], g.at['uv'])); N = len(pic); on = abs(s).sum(1) > .5; cl = pic[np.clip((uv[:, 1] * N).astype(int), 0, N - 1), np.clip((uv[:, 0] * N).astype(int), 0, N - 1), 4] / 255.; top = p[:, 1] > .7 * p[:, 1].max(); hole = top & (abs(p[:, 0]) > .085)
    h, c, k = np.where(holes(g) & hole)[0], np.where(~on & (cl > .5) & top)[0], np.where(~on & (cl < .5) & hole)[0]; H, C = cKDTree(p[h]), cKDTree(p[c]); d, i = H.query(p[k], k=14); k, i = k[d[:, 0] < .018], i[d[:, 0] < .018]; mid = p[h][i].mean(1); n = nz(s[h][i].mean(1)); _, j = C.query(mid, k=40); b = p[c][j].mean(1) - mid; b = nz(b - (b * n).sum(1)[:, None] * n)
    A = np.array([p[h[p[h, 0] * x > 0]].mean(0) for x in (1, -1)])[(p[k, 0] < 0).astype(int)]; r = np.linalg.norm(p[h][i[:, 0]] - A, axis=1) - np.linalg.norm(p[k] - A, axis=1)
    F_ = np.zeros(len(p), bool); F_[k[(((p[k] - mid) * b).sum(1) > -.0025) & (r < .0005) & (np.asarray(g.at['arm'])[k] < .30)]] = True; T = g.idx; ok = ((F_ | (~on & (cl > .5)))[T]).all(1) & F_[T].any(1); u, q = np.unique(T[ok], return_inverse=True); at = {x: np.concatenate([np.asarray(v), np.asarray(v)[u]]) for x, v in g.at.items()}; at['uv'][len(p):] = uv[h[0]]; I = T.copy(); I[ok] = q.reshape(-1, 3) + len(p)
    print('   cloth filled in behind the armholes', int(ok.sum()), 'triangles', flush=True); return kit.Mesh(np.concatenate([g.pos, np.asarray(g.pos)[u]]), I, np.concatenate([np.asarray(g.nrm), np.asarray(g.nrm)[u]]), **at)
def within(g, pic):   # how much light reaches what shows between an armhole's hem and the arm: the shirt's own end there lies in the dark of its inside, the arm next to it in a soft shade
    from scipy.spatial import cKDTree; p, s, uv = (np.asarray(a, float) for a in (g.pos, g.at['soft'], g.at['uv'])); N = len(pic); on = abs(s).sum(1) > .5; cl = pic[np.clip((uv[:, 1] * N).astype(int), 0, N - 1), np.clip((uv[:, 0] * N).astype(int), 0, N - 1), 4] / 255.; top = p[:, 1] > .7 * p[:, 1].max(); f = np.ones(len(p))
    h, c, k = np.where(holes(g) & top)[0], np.where(~on & (cl > .5) & top)[0], np.where(~on & top)[0]; d, i = cKDTree(p[h]).query(p[k], k=14); near = d[:, 0] < .022; k, i, d = k[near], i[near], d[near]; mid = p[h][i].mean(1); n = nz(s[h][i].mean(1)); _, j = cKDTree(p[c]).query(mid, k=60); b = p[c][j].mean(1) - mid; b = nz(b - (b * n).sum(1)[:, None] * n); e = ((p[k] - mid) * b).sum(1)
    A = np.array([p[h[p[h, 0] * q > 0]].mean(0) for q in (1, -1)])[(p[k, 0] < 0).astype(int)]; r = np.linalg.norm(p[h][i[:, 0]] - A, axis=1) - np.linalg.norm(p[k] - A, axis=1)   # (nearer to the armhole's middle than the hem: along a fold the cloth's side alone is not sure)
    out = sm(-.001, -.005, e) * sm(.0, .003, r); f[k] = np.where(cl[k] > .5, 1 - .88 * out, 1 - .50 * out * (1 - sm(.004, .016, d[:, 0]))); print('   in the shade of the armholes', int((f < .6).sum()), 'points', flush=True); return f
def pack():   # both figures' forms, sheets and openings into data/shell.bin
    import kit, pickle, io, shell_open as O
    from PIL import Image
    fit = {}; M, I, A, X = {}, {}, {}, {'from': 'MakeHuman base mesh and targets (CC0); the Human Reference Atlas skins (CC BY 4.0) as the bodies they are fitted to; BodyParts3D 4.0 (CC BY 4.0) for the ribs'}
    def web(a, **o): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', method=6, **o); return b.getvalue()
    for k in 'wm':
        forms, pic = pickle.load(open(os.path.join(TMP, f'made-{k}.pkl'), 'rb')); nude = forms[-1]; forms = forms[:1]; L = []; tuck(forms[0], pic); under(forms[0]); forms[0] = skirted(shut(filled(forms[0], pic), pic))
        R = Rays(forms[0].pos, forms[0].idx)
        R_, c_ = O.head_frame(k)
        for g in forms: z_ = (g.pos - c_) @ R_ / B.WHO[k]['head']['size']; g.at['thick'] = np.where((z_[:, 1] > -.10) & (np.linalg.norm(z_, axis=1) < .22) & (abs(z_[:, 0]) < .069) & ~((z_[:, 2] > .100) & (abs(z_[:, 1]) < .035)), .05, g.at['thick'])   # (a head is no lamp: only ears and nostrils let light through, not the cheek over the mouth's hollow)
        for g in forms: s_ = np.asarray(g.at['soft'], float); on = (abs(s_).sum(1) > .5)[:, None]; p_, n_ = np.where(on, g.pos + s_ * .004, g.pos), np.where(on, s_, g.nrm); nb = np.where(on, s_, nz(calm(g, np.asarray(g.nrm, float), 14))); q = calm(g, np.stack([R.key(p_, n_, turnkey(i), eps=.002) * sm(-.25, .06, n_ @ turnkey(i)) * sm(-.16, .10, nb @ turnkey(i)) for i in range(8)], 1)); q = evened(g.pos, g.nrm, on[:, 0], alike(g.pos, on[:, 0], q)); g.at['ao'] = evened(g.pos, g.nrm, on[:, 0], g.at['ao']); out_ = np.where(on[:, 0], sm(-.30, .45, (np.asarray(g.nrm, float) * nz(s_ + 1e-9)).sum(1)), 1.); q = q * (.40 + .60 * out_[:, None]); g.at['ao'] = g.at['ao'] * (.66 + .34 * out_); in_ = within(g, pic); q = q * in_[:, None]; g.at['ao'] = g.at['ao'] * in_; L.append(kit.cache_order(kit.Mesh(g.pos, g.idx, g.nrm, uv=g.at['uv'], col=q[:, :3] ** 2, rough=q[:, 3], kind=np.round(q[:, 4:8] * 255), ao=g.at['ao'], key=np.asarray(g.at['arm']) * (g.pos[:, 0] < 0), arm=g.at['arm'], soft=s_, thin=np.exp(-np.maximum(g.at['thick'] - .003, 0) / .011) * np.maximum(sm(.835, .865, g.pos[:, 1] / g.pos[:, 1].max()), (np.asarray(g.at['arm']) > .5) * sm(.56, .53, g.pos[:, 1] / g.pos[:, 1].max())))))   # (light comes through ears, nose and fingers; elsewhere a thin place is only a hem's edge)
        M[k] = L; src, kept = os.path.join(TMP, f'made-{k}.pkl'), os.path.join(TMP, f'sheet-{k}-87f.webp')
        if not os.path.exists(kept) or os.path.getmtime(kept) < os.path.getmtime(src): open(kept, 'wb').write(web(eased(pic), quality=87, exact=True, alpha_quality=84))
        half = lambda a: a.reshape(SHEET // 2, 2, SHEET // 2, 2).mean((1, 3)).astype(np.uint8); I[k + '_cloth'] = web(np.stack([half(pic[:, :, 4]), half(pic[:, :, 5]), half(pic[:, :, 6])], 2), quality=92)
        I[k] = open(kept, 'rb').read(); ring, st, hid, rb, A[k + '_hem'], more, X[k], fit[k] = O.opened(k, L, kit, nude, calm); A.update({f'{k}_hid{i}': a for i, a in enumerate(hid)}); A.update({k + '_' + n: g for n, g in more.items() if isinstance(g, np.ndarray)}); M.update({k + '_' + n: g for n, g in more.items() if not isinstance(g, np.ndarray)}); A[k + '_ring'] = ring; I[k + '_ribs'] = web(rb, lossless=True, exact=True)
        for i, t in enumerate(st): A[f'{k}_stage{i}'] = t
        s_ = np.asarray(L[0].at['soft'], float); A[k + '_soft'] = np.where(abs(s_).sum(1)[:, None] > .5, np.clip(np.round((kit.octa(nz(s_ + 1e-9)) / 32767. * .5 + .5) * 254) + 1, 1, 255), 0).astype(np.uint8)   # (the cloth's own direction under each hem: from far away a hem takes its light from there, or its thin sides would flicker)
        A[k + '_lift'] = lifted(L[0], X[k]['move']['arm'])
        # a shorter list over the same corners, for a figure one is not at: in the hall a triangle of the whole form is smaller than a dot there. It minds every opening's line and the cloth's end, so nothing moves when the lists change
        g = L[0]; q = np.asarray(st[0], float) / 32767.5; at = np.c_[np.asarray(g.nrm, float), np.minimum(q, 1.15), np.asarray(A[k + '_hem'], float)[:, None] / 65535, abs(s_).sum(1)[:, None] > .5]; o = np.zeros(g.idx.size, np.uint32); z = kit.simplify_attr(o, g.idx.astype(np.uint32).ravel(), np.asarray(g.pos, np.float32), at.astype(np.float32), [.10, .10, .10, .10, .05, .05, .05, .05, .1], 3 * 27000, .01); import meshoptimizer as mo; i_ = np.zeros(z, np.uint32); mo.optimize_vertex_cache(i_, o[:z].copy(), z, len(g.pos)); A[k + '_less'] = i_.astype(np.uint16 if len(g.pos) < 65536 else np.uint32); print(k, 'from afar', z // 3, 'triangles of', len(g.idx))
    I['cut'], X['cut'] = O.picture(); I['meat'] = web(O.meat(), quality=88, exact=True, alpha_quality=88); kit.film(kit.data_file(__file__, 'shell'), M, A, I, X, order=lambda m: m); O.A.also(fit); import shell_shade; shell_shade.even(kit.data_file(__file__, 'shell')); shell_shade.edge(kit.data_file(__file__, 'shell')); import shell_crop; shell_crop.put(kit.data_file(__file__, 'shell')); shell_shade.fold(kit.data_file(__file__, 'shell')); shell_shade.holes(kit.data_file(__file__, 'shell'))   # (the key's shade evened, the cloth's edge drawn anew, the hair of both, his shirt's crease, the armholes)
if __name__ == '__main__':   # shell.py w | m: a figure worked out (some minutes; kept in SHELL_TMP); shell.py pack: data/shell.bin
    sys.path.insert(0, os.path.join(B.HERE, '../../../../tools/forms')); import kit, pickle
    for k in sys.argv[1:] or ['w', 'm', 'pack']:
        if k == 'pack': pack(); continue
        forms, pic, q = made(k); pickle.dump((forms + [q.nude], (np.clip(pic, 0, 1) * 255 + .5).astype(np.uint8)), open(os.path.join(TMP, f'made-{k}.pkl'), 'wb'), 4)
