# The two figures of "Inside us": sculpted, baked, thinned out and written as data/shell.bin.
#   HRA=.. HALL_SRC=.. SHELL_TMP=.. node tools/forms/python.mjs packages/inside/src/models/shell.py
# Sources: MakeHuman's base mesh and morphs (CC0 1.0), laid onto the skins of the Human Reference Atlas's united female and male (v1.10, CC BY 4.0) so that its organs fit; bones BodyParts3D 4.0
# (CC BY 4.0) as packages/future has them. Hair, clothes, relief and pose are our own numbers. notes/shell.md tells how it is made.
import os, sys, functools
for a in ('OPENBLAS_NUM_THREADS', 'OMP_NUM_THREADS', 'MKL_NUM_THREADS'): os.environ.setdefault(a, '1')   # (the same sums every time: shell_cloth.py, worn)
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shell_body as B, shell_fine as F, shell_hair as H, shell_cloth as C
from shell_body import nz, sm
TMP = os.environ.get('SHELL_TMP', '.'); G = lambda x, s: np.exp(-(x / s) ** 2)


def eased(q, w, n, way=0, lam=.6):   # the cage smoothed where w is over nought; way 1: only outwards (cloth over a hollow), -1 only inwards
    L = B.laplace(q.f, len(q.v)); v = q.v.copy()
    for _ in range(n):
        d = -lam * (L @ v) * w[:, None]
        if way: N = B.normals(v, q.tris()); s = (d * N).sum(1); d *= (np.sign(s) == way)[:, None]
        v = v + d
    q.v = v; return q


def flat(q, i, r, R):   # what stands out within r of a point goes: its place is taken by the smooth cup that fits the skin round it (r to R)
    v = q.v; p = v[i]; N = B.normals(v, q.tris()); d = np.linalg.norm(v - p, axis=1); near = d < R; n = nz(N[near].mean(0)); a = nz(np.cross(n, [0, 1, 0])); b = np.cross(n, a); same = near & (N @ n > .2); x, y, z = (v - p) @ a, (v - p) @ b, (v - p) @ n
    u = lambda m: np.stack([np.ones(m.sum()), x[m], y[m], x[m] ** 2, x[m] * y[m], y[m] ** 2, x[m] ** 3, x[m] ** 2 * y[m], x[m] * y[m] ** 2, y[m] ** 3], 1); g = same & (d > r); w = np.sqrt(np.clip(d[g] / r, 0, 3)); c = np.linalg.lstsq(u(g) * w[:, None], z[g] * w, rcond=None)[0]; m = same; t = u(m) @ c; e = 1 - sm(r * .9, R * .95, d[m]); v = v.copy(); v[m] += (e * (t - z[m]))[:, None] * n; q.v = v; return q


@functools.lru_cache(None)
def marks(k):   # where things are on a body: joints, and places of the skin met from the front
    v, J = B.figure(k); j = {n: p for n, (Q, t, p) in J.items()}; return j, J
def ell(p, c, r): return np.linalg.norm((p - np.asarray(c)) / np.asarray(r, float), axis=1)
# what they wear: a loose top without sleeves that ends at the hips (longer, it is drawn into the fork in a knot), and shorts to above the knee (shell_cloth.py hangs them). front, back, half, up: the neckline (under the notch, metres); hole, low: the armholes;
# waist: the top's lower edge (a share of the height); leg: where the shorts end along the thigh; belt: how high the shorts reach under the top; pit, bust: heights; box: how far the top falls straight past the waist; wide, fork: how
# much wider than the leg the shorts are, how much lower they part
CLOTH = dict(w=dict(front=-.036, back=-.012, half=.084, up=.080, hole=.010, low=.118, leg=.68, waist=.535, belt=.955, pit=1.235, bust=1.215, box=.95, wide=.020, fork=.050), m=dict(front=-.016, back=.008, half=.088, up=.080, hole=.004, low=.135, leg=.66, waist=.533, belt=1.045, pit=1.345, bust=1.33, box=.95, wide=.020, fork=.050))
NOTCH = dict(w=[-.007, 1.376, .060], m=[.006, 1.500, .080])   # (between the collarbones; found on the skin)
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


def across(k, q, on):   # cloth goes straight over from breast to breast and from there down to the belly, not into the hollow between: the front as a picture of depths, its hollows filled by lines, along (most of the way) and down (some)
    from scipy.ndimage import gaussian_filter as g, map_coordinates as mc; from scipy.interpolate import griddata
    j, _ = marks(k); h = B.WHO[k]['tall']; y0, y1 = .60 * h, NOTCH[k][1] - .06; x0 = j['neck01'][0]; st = .004; xs = np.arange(-.15, .1501, st); ys = np.arange(y0, y1, st); n = B.normals(q.v, q.tris()); z0 = j['upperleg01.L'][2]; m = (n[:, 2] > .15) & (q.v[:, 2] > z0) & (on > .3) & (q.v[:, 1] > y0 - .05) & (q.v[:, 1] < y1 + .05)
    X, Y = np.meshgrid(xs, ys); Z = griddata(np.c_[q.v[m][:, 0] - x0, q.v[m][:, 1]], q.v[m][:, 2], (X, Y), 'linear'); ok = np.isfinite(Z)
    def roof(a, z):   # the least arch over a line of heights
        i = np.where(np.isfinite(z))[0]; o = np.zeros(len(z))
        if len(i) < 3: return o
        H_ = []
        for t in i:
            while len(H_) > 1 and (z[H_[-1]] - z[H_[-2]]) * (a[t] - a[H_[-2]]) <= (z[t] - z[H_[-2]]) * (a[H_[-1]] - a[H_[-2]]): H_.pop()
            H_.append(t)
        o[i] = np.interp(a[i], a[H_], z[H_]) - z[i]; return o
    A = np.stack([roof(xs, z) for z in Z]); Z2 = Z + .97 * g(A, 1.5); D = np.stack([roof(ys, z) for z in Z2.T], 1); T = g(np.where(ok, .97 * g(A, 1.5) + .92 * D, 0), 2.0); e = sm(0, .05, Y - y0) * (1 - sm(.0, .035, Y - y1 + .035)); T = T * e
    d = mc(T, [(q.v[:, 1] - y0) / st, (q.v[:, 0] - x0 + .15) / st], order=1, mode='constant'); d = d * sm(.05, .35, n[:, 2]) * (q.v[:, 2] > z0) * on; q.v = q.v + d[:, None] * np.array([0, 0, 1.]); print(k, 'across the breast: mm', round(1000 * float(d.max()), 1)); return q
def level(k, q, on):   # over the seat, and in front from thigh to thigh, down to where the legs part, cloth goes straight across from what stands out furthest
    from scipy.ndimage import gaussian_filter as g, map_coordinates as mc; from scipy.interpolate import griddata
    j, _ = marks(k); hip = (j['upperleg01.L'] + j['upperleg01.R']) / 2; low = hip[1] - .125; wh = dict(w=.900, m=.950)[k]; st = .004; xs = np.arange(-.18, .1801, st)
    for way, y1, much in ((-1, wh + .13, lambda y: .94 + .04 * sm(-.012, .02, y - wh)), (1, hip[1] + .085, lambda y: 1.0 + 0 * y)):
        n = B.normals(q.v, q.tris()); z = way * (q.v[:, 2] - hip[2]); ys = np.arange(low, y1, st); m = (way * n[:, 2] > -.1) & (z > .01) & (on > .3) & (q.v[:, 1] > low - .03) & (q.v[:, 1] < y1 + .03); X, Y = np.meshgrid(xs, ys); Z = griddata(np.c_[q.v[m][:, 0] - hip[0], q.v[m][:, 1]], z[m], (X, Y), 'linear'); R = Z.copy()
        for a, b in zip(Z, R):
            i = np.where(np.isfinite(a))[0]; H_ = []
            for t in i:
                while len(H_) > 1 and (a[H_[-1]] - a[H_[-2]]) * (xs[t] - xs[H_[-2]]) <= (a[t] - a[H_[-2]]) * (xs[H_[-1]] - xs[H_[-2]]): H_.pop()
                H_.append(t)
            if len(H_) > 1: b[i] = np.interp(xs[i], xs[H_], a[H_])
        A_ = g(np.where(np.isfinite(R - Z), R - Z, 0), 1.6); R = np.where(np.isfinite(Z), Z, -1) + A_; c = [(q.v[:, 1] - low) / st, (q.v[:, 0] - hip[0] + .18) / st]; rise = np.clip(mc(R, c, order=1, mode='nearest') - z, 0, .06) * (mc(A_, c, order=1, mode='constant') > .0002); y = q.v[:, 1]
        d = rise * much(y) * sm(low + .002, low + .040, y) * (1 - sm(y1 - .05, y1 - .005, y)) * (abs(q.v[:, 0] - hip[0]) < .176) * ((way * n[:, 2] > -.55) & (z > .01) & (q.v[:, 1] < y1 + .03)) * on; q.v = q.v + d[:, None] * np.array([0, 0, 1. * way]); print(k, 'across the', 'seat' if way < 0 else 'lap', 'mm', round(1e3 * float(d.max()), 1))
    return q
def drape(q, on, n=260, lam=.5):   # the clothes: a skin that pulls itself tight over the body, so it goes straight over every hollow and lies on whatever stands out
    L = B.laplace(q.f, len(q.v)); T = q.tris(); N = B.normals(q.v, T)
    for _ in range(3): N = nz(N - .6 * (L @ N))
    s = np.zeros(len(q.v))
    for _ in range(n): x = q.v + N * s[:, None]; s = np.clip(s - lam * ((L @ x) * N).sum(1), 0, .05) * (on > 0)
    q.v = q.v + N * (s * on)[:, None]; q.gap = s * on; return q
def cagefit(k):   # the posed cage; where the clothes are, it is they
    v, J = B.figure(k); q = F.cage(k, v); W = q.W; ix = B.M.rig()['ix']; sh = lambda *n: W[:, [i for a, i in ix.items() if any(b in a for b in n)]].sum(1); h = B.WHO[k]['tall']; j, _ = marks(k); p = q.v; hip = (j['upperleg01.L'] + j['upperleg01.R']) / 2
    uv = np.zeros((len(p), 2)); uv[q.f.ravel()] = q.t[q.ft.ravel()]
    for t in ((.325, .70), (.435, .70)): i = np.linalg.norm(uv - t, axis=1).argmin(); q = flat(q, i, *dict(w=(.024, .050), m=(.022, .050))[k])   # breasts without nipples
    i = np.linalg.norm(uv - (.38, .565), axis=1).argmin(); q = flat(q, i, .016, .036)   # nor a navel
    arm = sh('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'); n = B.normals(q.v, q.tris()); top, leg, wa = cloth(k, q.v, n, arm); on = np.where(wa > 0, sm(-.004, .030, top), sm(-.004, .035, leg)) * (1 - sm(.3, .6, arm)); c = hip + [0, -.050, .02]
    q = eased(q, on * (1 - sm(.55, 1.1, ell(q.v, c + [0, .012, 0], [.062, .095, .17]))), 140, 1); bare = q.v.copy(); q = level(k, across(k, q, on), on); q = drape(q, on)
    m = q.lines[2]; from scipy.spatial import cKDTree; m = m[np.argsort(m[:, 0])]; fine = np.concatenate([m[:-1] + (m[1:] - m[:-1]) * u for u in np.arange(6) / 6]); t_ = cKDTree(fine); own = cKDTree(q.v).query(q.lines[2])[1]; d, i = t_.query(q.v); wide = np.ptp(m[:, 0]); mid = (m[0] + m[-1]) / 2; fwd = nz(np.mean(B.normals(q.v, q.tris())[d < .012], 0) * [1, 0, 1]); arch = np.sqrt(np.clip(1 - ((fine[i] - mid) @ nz(m[-1] - m[0]) / (wide / 2)) ** 2, 0, 1))
    q.v = q.v + (dict(w=.0038, m=.0040)[k] * arch ** .7 * (1 - sm(.0004, .0062, d)))[:, None] * fwd; w = 1 - sm(.0030, .0075, d); q = eased(q, w * .9, 7); q.lines = [*q.lines[:2], q.v[own]]   # (the lips lie on each other: what MakeHuman turns inwards comes forward, a groove is left and no gap)
    q.bare = np.where((on > 0)[:, None], bare, q.v); q.legs = sh('upperleg01.L', 'upperleg02.L') - sh('upperleg01.R', 'upperleg02.R'); q.sh = sh; return q
def relief(k, p, n, more=None):   # what is cut into the skin or laid on it, metres along the normal
    j, _ = marks(k); d = np.zeros(len(p)); N = np.array(NOTCH[k]); bare = 1.; A = dict(w=.0026, m=.0032)[k]
    for s, q in ((1, '.L'), (-1, '.R')):   # collarbones: from the notch out to the shoulder in a flat S, a hollow over them
        S = j['upperarm01' + q]; a = N + [s * .014, -.004, 0]; b = np.array([S[0] - s * .012, S[1] + dict(w=.030, m=.034)[k], 0]); ax = b - a; ax[2] = 0; L = np.linalg.norm(ax); ax /= L; up = np.array([-ax[1] * s, ax[0] * s, 0]); r = p - a; t = (r @ ax) / L; v = r @ up - .006 * np.sin(np.clip(t, 0, 1) * np.pi * 2) - .004 * np.sin(np.clip(t, 0, 1) * np.pi); e = sm(-.04, .10, t) * (1 - sm(.80, 1.08, t)) * sm(-.02, .03, p[:, 2] - S[2] + .02 + .05 * (1 - t)); wd = .0065 + .002 * abs(2 * t - 1)
        d += e * (A * G(v, wd) - .9 * A * G(v - .019, .012) * (1 - sm(.5, .9, t)) - .45 * A * G(v + .017, .011))
        m = j['head'] + [s * .058, -.006, -.018]; ax = m - (N + [s * .010, .002, 0]); L = np.linalg.norm(ax); ax /= L; r = p - (N + [s * .010, .002, 0]); t = r @ ax / L; w = np.linalg.norm(r - np.outer(r @ ax, ax), axis=1); f = sm(-.2, .3, n @ nz(np.array([s * .7, 0, .7]))); side = np.cross(ax, [0, 0, 1.]); v = r @ nz(side)   # the neck's strap
        d += f * sm(0, .12, t) * (1 - sm(.65, .95, t)) * dict(w=.0014, m=.0020)[k] * (G(v, .0075) - .5 * G(v - s * .016, .009))
    if k == 'm':   # his larynx: the shield with its notch, and the ring under it
        x, y = p[:, 0] - (N[0] + (j['head'][0] - N[0]) * np.clip((p[:, 1] - N[1]) / (j['head'][1] - N[1]), 0, 1)), p[:, 1] - N[1] - .062; f = sm(.2, .7, n[:, 2]); d += f * (.0070 * np.exp(-(x / np.where(y > 0, .0085, .0085 + .16 * -np.minimum(y, 0).clip(-.05))) ** 2) * np.where(y > 0, G(y, .0065), np.exp(-(y / .021) ** 2)) - .0016 * np.exp(-(x / .0045) ** 2 - ((y - .0075) / .0045) ** 2) + .0016 * np.exp(-(x / .012) ** 2 - ((y + .036) / .0060) ** 2))
    d -= .0034 * G(np.linalg.norm((p - (N + [0, .004, 0])) * [1, 1, .4], axis=1), .0105); return d + limbs(k, p, n)
def limbs(k, p, n):   # arms and legs: what a sculptor leaves standing of bone, sinew and muscle. Metres along the normal
    j, J = marks(k); d0 = np.zeros(len(p)); p0, n0 = p, n; p, n, d, at = p0[:0], n0[:0], d0[:0], None; man = dict(w=.72, m=1.)[k]; tail = lambda b: J[b][0].apply(B.bone(B.rest(k), b, 'tail')) + J[b][1]
    def use(c=None, r=0):   # (only the places round here are looked at)
        nonlocal p, n, d, at
        if at is not None: d0[at] += d
        if c is None: return
        at = np.where(((p0 - c) ** 2).sum(1) < r * r)[0]; p, n, d = p0[at], n0[at], np.zeros(len(at))
    def spot(o, ax, c, r, a, face=None):   # a soft hump (a over 0) or hollow at c, in the frame ax round o
        q = (p - o) @ ax.T; e = (((q - c) / np.asarray(r, float)) ** 2).sum(1); m = e < 9; z = a * np.exp(-e[m]); 
        if face is not None: z *= sm(-.1, .35, n[m] @ nz(np.asarray(face, float) @ ax))
        d[m] += z
    def rib(a, b, w, h, face, lo=0, hi=1, ease=.12):   # a sinew's or a bone's edge from a to b
        ax = b - a; L = np.linalg.norm(ax); ax = ax / L; q = p - a; t = q @ ax / L; m = (t > lo - .1) & (t < hi + .1); e = q[m] - np.outer(q[m] @ ax, ax); side = nz(np.cross(ax, face)); v = e @ side; z = e @ nz(face); on = (abs(v) < 4 * w) * sm(-.018, -.006, z); f = h * (G(v, w) - .35 * G(abs(v) - 2.1 * w, w)) * sm(lo - ease, lo + ease, t[m]) * (1 - sm(hi - ease, hi + ease, t[m])) * on * sm(0, .4, n[m] @ nz(face)); d[m] += f
    for s, q in ((1, '.L'), (-1, '.R')):
        h, kn, an = j['upperleg01' + q], j['lowerleg01' + q], j['foot' + q]; toe = tail('foot' + q); fw = nz((toe - an) * [1, 0, 1]); up = nz(h - kn) + nz(kn - an); up = nz(up); z = nz(fw - up * (fw @ up)); x = np.cross(up, z) * 1.; x = x * np.sign(x[0] * s) ; A = np.stack([x, up, z])   # (x: outwards)
        hit = lambda o, dr, lim=.09: o + dr * max(1e-3, float(np.max(((p - o) @ dr)[(np.linalg.norm((p - o) - np.outer((p - o) @ dr, dr), axis=1) < .006) & ((p - o) @ dr > 0) & ((p - o) @ dr < lim)], initial=.04)))
        use(kn, .20); K = hit(kn + up * .010, z); o = K
        spot(o, A, [0, 0, 0], [.021, .025, .03], .0036 * man + .0006, [0, 0, 1]); spot(o, A, [0, .001, 0], [.012, .015, .03], -.0008, [0, 0, 1])   # kneecap
        for g in (1, -1): spot(o, A, [g * .031, -.004, -.012], [.012, .020, .03], -.0026, [g * .5, 0, 1]); spot(o, A, [g * .018, -.036, -.004], [.009, .012, .03], -.0014, [g * .3, 0, 1])
        spot(o, A, [0, -.040, 0], [.008, .020, .03], .0012, [0, 0, 1]); spot(o, A, [0, -.064, -.004], [.012, .013, .03], .0018, [0, 0, 1]); spot(o, A, [0, .042, 0], [.022, .014, .03], -.0014, [0, 0, 1])
        spot(o, A, [-.034, .058, -.012], [.022, .036, .035], .0034 * man, [-.6, 0, 1]); spot(o, A, [.034, .085, -.014], [.020, .050, .035], .0022 * man, [.6, 0, 1]); spot(o, A, [.0, .115, 0], [.010, .060, .04], -.0010 * man, [0, 0, 1])   # the thigh's muscles over it
        bk = kn - z * .045; [spot(bk, A, [g * .030, .012, 0], [.008, .045, .03], .0020 * man, [g * .3, 0, -1]) for g in (1, -1)]; spot(bk, A, [0, .0, 0], [.018, .034, .03], -.0022, [0, 0, -1])
        use((kn + an) / 2, .30); us = nz(kn - an); zs = nz(z - us * (z @ us)); xs = np.cross(us, zs); xs = xs * np.sign(xs[0] * s); C = np.stack([xs, us, zs]); L = np.linalg.norm(kn - an)
        rib(K - up * .064 - z * .002, an + xs * -.020 + us * .022 + zs * .026, .0065, .0014, nz(zs - .35 * xs), .0, .92)   # the shin's edge
        spot(an, C, [0, .62 * L, -.052], [.007, .085, .04], -.0018 * man, [0, 0, -1]); spot(an, C, [-.030, .50 * L, -.040], [.022, .030, .03], .0022 * man, [-.6, 0, -1]); spot(an, C, [.028, .56 * L, -.042], [.020, .030, .03], .0016 * man, [.6, 0, -1])   # the calf's two heads
        spot(an, C, [.036, .30 * L, .0], [.012, .11, .03], -.0010 * man, [1, 0, .1])
        im, om = hit(an + us * .010 + zs * .002, -xs, .06), hit(an - us * .004 - zs * .006, xs, .06)
        spot(im, C, [0, 0, 0], [.02, .012, .012], .0040, [-1, 0, 0]); spot(om, C, [0, 0, 0], [.02, .013, .0105], .0044, [1, 0, 0]); [spot(an, C, [g * .024, .018, -.030], [.012, .036, .012], -.0040, [g, 0, -.5]) for g in (1, -1)]; [spot(an, C, [g * .030, -.026, -.004], [.012, .010, .013], -.0018, [g, 0, 0]) for g in (1, -1)]
        use(an + fw * .08, .20)
        for i in range(1, 6):   # the foot's sinews to the toes, and the nails
            try: a, b = j[f'toe{i}-1' + q], tail(f'toe{i}-{2 if i == 1 else 3}' + q)
            except KeyError: continue
            t0 = an + zs * .035 + us * .004; rib(t0, a + np.array([0, .012, 0]), .0034, .0010, np.array([0, 1., 0]), .15, 1.02); nail(d, p, n, a, b, np.array([0, 1., 0]), dict(w=.0056, m=.0064)[k] * (1.5 if i == 1 else .80), .0088 * (1.4 if i == 1 else .75))
        # the arm
        S, E, W = j['upperarm01' + q], j['lowerarm01' + q], j['wrist' + q]; ua, fa = nz(E - S), nz(W - E); f3, f2, f5 = j['finger3-1' + q], j['finger2-1' + q], j['finger5-1' + q]; dors = nz(np.cross(f2 - W, f5 - W)) * s; dors = dors * (1 if dors[0] * s > 0 else -1); front = nz(np.array([0, 0, 1.]) - ua * ua[2]); lat = np.cross(ua, front); lat = lat * np.sign(lat[0] * s); U = np.stack([lat, -ua, front]); l1 = np.linalg.norm(E - S)
        use((S + E) / 2, .24); spot(S + ua * l1 * .56, U, [0, 0, .030], [.020, .062, .035], .0028 * man, [0, 0, 1]); spot(S + ua * l1 * .50, U, [.036, .0, .010], [.012, .035, .022], -.0024 * man, [1, 0, .3]); spot(S + ua * l1 * .60, U, [.012, 0, -.034], [.018, .060, .03], .0020 * man, [.4, 0, -1])
        use(E, .16); ol = hit(E + ua * .002, -nz(front - .15 * lat), .07); spot(ol, U, [0, 0, 0], [.011, .015, .02], .0040, [0, 0, -1]); [spot(ol, U, [g * .020, .010, .006], [.009, .016, .02], -.0020, [g * .4, 0, -1]) for g in (1, -1)]; spot(E, U, [0, -.004, .036], [.016, .012, .03], -.0022, [0, 0, 1])
        l2 = np.linalg.norm(W - E); side = nz(np.cross(dors, fa)); side = side * np.sign(side @ (f2 - f5)); V = np.stack([side, -fa, dors])   # (side: to the thumb)
        use((E + W) / 2, .22); spot(E + fa * l2 * .24, V, [.028, 0, .008], [.018, .055, .025], .0026 * man, [1, 0, .3]); spot(E + fa * l2 * .28, V, [-.004, 0, .034], [.013, .060, .025], .0016 * man, [0, 0, 1]); spot(E + fa * l2 * .40, V, [.012, 0, .030], [.007, .070, .02], -.0014 * man, [.3, 0, 1])
        un = W - fa * .016 - side * .020 + dors * .012; spot(un, V, [0, 0, 0], [.009, .010, .014], .0036, [-.2, 0, 1]); [rib(W - fa * .055 - dors * .02 + side * g, W - dors * .016 + side * g, .0024, .0010, -dors, .0, 1.) for g in (.002, .010)]
        use(W + fa * .09, .17)
        for i in range(1, 6):
            a, m1, b = j[f'finger{i}-1' + q], j[f'finger{i}-2' + q], j[f'finger{i}-3' + q]; e = tail(f'finger{i}-3' + q)
            if i > 1: rib(W + side * (.010 - .0045 * i) + dors * .012, a + dors * .010, .0030, .00048, dors, .20, .92, .2); spot(a + dors * .012, V, [0, -.001, 0], [.0070, .0085, .012], .0015, [0, 0, 1])
            up2 = nz(np.cross(np.cross(b - m1, dors), b - m1)); up2 = up2 * np.sign(up2 @ dors) if i > 1 else nz(np.cross(e - b, np.cross(nz(side + .45 * dors), e - b)))
            nail(d, p, n, b, e, up2, dict(w=.0049, m=.0058)[k] * (1.22 if i == 1 else .84 if i == 5 else 1), dict(w=.0070, m=.0074)[k] * (1.15 if i == 1 else .85 if i == 5 else 1))
            tt = nz(e - b); u = (p - b) @ tt / np.linalg.norm(e - b); m = np.linalg.norm(p - b, axis=1) < .045; m &= np.linalg.norm((p - b) - np.outer((p - b) @ tt, tt), axis=1) < (.013 if i == 1 else .0105); d[m] -= (.0014 if i == 1 else .0011) * sm(.05, .95, u[m])   # (fingers taper)
            for c0, c1, c2 in ((m1, a, b), (b, m1, e)):   # the creases over a finger's joints
                if i == 1 and c0 is m1: continue
                t = nz(c2 - c1); u = (p - c0) @ t; m = (abs(u) < .008) & (np.linalg.norm(p - c0, axis=1) < .016); f = sm(.1, .7, n[m] @ up2); d[m] += f * (.0007 * G(u[m], .0055) - .00012 * (G(u[m] - .0019, .0006) + G(u[m], .0006) + .7 * G(u[m] + .0019, .0006)))
    use(); return d0
def nail(d, p, n, a, b, up, w, l):   # a nail near the end of a finger or toe from a to b: a plate let into its fold, its free edge standing a little proud
    ax = b - a; L = np.linalg.norm(ax); ax = ax / L; up = nz(up - ax * (up @ ax)); sd = np.cross(ax, up); c = b - ax * (l * 1.02); m = np.where(np.linalg.norm(p - b, axis=1) < 4.2 * l)[0]; q = p[m] - c; u, v, z = q @ sd / w, q @ ax / l, q @ up; f = sm(-.05, .35, n[m] @ up) * (z > -.001); e = (abs(u) ** 2.6 + np.where(v < 0, abs(v) ** 2.2, abs(v) ** 5)) ** (1 / 2.4); x = (e - 1) * w
    d[m] += f * (-.00055 * G(x + .0001, .00055) + .00030 * G(x - .0012, .0011) * (v < .7) + .00022 * (1 - sm(-.0009, -.0002, x)) + .00030 * G((v - .97) * l, .0008) * (abs(u) < .9))


BROW = dict(w=dict(at=[(.0125, .0480), (.026, .0528), (.041, .0545), (.0555, .0480)], wide=.0034, high=.00016), m=dict(at=[(.0115, .0495), (.025, .0535), (.041, .0545), (.0575, .0480)], wide=.0044, high=.00022))
def along(p, L):   # to a line of places: how far, on which side (over nought: above), and how far along it, metres
    L = np.asarray(L, float); a, b = L[:-1], L[1:]; s = b - a; l2 = (s * s).sum(1); t = np.clip(((p[:, None] - a) * s).sum(2) / l2, 0, 1); q = a + t[..., None] * s; d = np.linalg.norm(p[:, None] - q, axis=2); i = d.argmin(1); r = np.arange(len(p)); at = np.r_[0, np.cumsum(np.sqrt(l2))]; return d[r, i], np.sign((p - q[r, i])[:, 1]), at[i] + t[r, i] * np.sqrt(l2[i]), at[-1]
def face(k, p, lines, c):   # brows, the lids' edges and lashes. p: places from the head's bone in the unposed head
    d = np.zeros(len(p)); b = BROW[k]; q = np.array(b['at']); from scipy.interpolate import PchipInterpolator as P; f = P(q[:, 0], q[:, 1]); x = abs(p[:, 0]); m = (p[:, 2] > .04) & (x > q[0, 0] - .006) & (x < q[-1, 0] + .008) & (abs(p[:, 1] - .053) < .02)
    u = (x[m] - q[0, 0]) / (q[-1, 0] - q[0, 0]); uc = np.clip(u, 0, 1); w = b['wide'] * (.95 + .55 * sm(0, .25, uc) - .85 * sm(.45, 1, uc)); v = (p[m][:, 1] - f(np.clip(x[m], q[0, 0], q[-1, 0]))) / w; d[m] += .00055 * np.clip(1 - v * v, 0, 1) ** 1.6 * sm(-.12, .25, u) * (1 - sm(.6, 1.08, u))   # (a soft ridge; the hairs are only scratched into it)
    d += H.strokes(k, p, b, [L - c for L in lines[:2]])
    for i, L in enumerate(lines[:2]):
        L = L - c; o = L[np.argsort(L[:, 0])]; m = np.where((p[:, 0] > o[0, 0] - .008) & (p[:, 0] < o[-1, 0] + .008) & (abs(p[:, 1] - o[:, 1].mean()) < .014) & (p[:, 2] > o[:, 2].min() - .004))[0]; r, up, t, l = along(p[m], o)
        en = sm(0, .12, t / l) * (1 - sm(.88, 1, t / l)); hi = up > 0; d[m] += en * (np.where(hi, .00070 * sm(.0003, .0011, r) * (1 - sm(.0014, .0036, r)), .00022 * sm(.0004, .0012, r) * (1 - sm(.0014, .0030, r))) - .00042 * np.exp(-(r / .00050) ** 2))   # (the upper lid's edge has thickness and lies on the lower one's; between them one clear line)
    return d


def dark(k, p, lines, c, far):   # where hair is, 0 to 1: behind its line, in the brows, along the lids. The same clay, a tone deeper: from across a room a face lives by it
    b = BROW[k]; q = np.array(b['at']); from scipy.interpolate import PchipInterpolator as P; f = P(q[:, 0], q[:, 1]); x = abs(p[:, 0]); T = sm(-.001, .009, far) * (1 - H.ear(k, p)); u = (x - q[0, 0]) / (q[-1, 0] - q[0, 0]); uc = np.clip(u, 0, 1); w = b['wide'] * (1.05 + .50 * sm(0, .25, uc) - .85 * sm(.45, 1, uc)); v = (p[:, 1] - f(np.clip(x, q[0, 0], q[-1, 0]))) / w; T = np.maximum(T, .85 * np.exp(-(abs(v) ** 2.4)) * sm(-.06, .20, u) * (1 - sm(.70, 1.04, u)) * (p[:, 2] > .04))
    for L in lines[:2]: L = L - c; o = L[np.argsort(L[:, 0])]; m = np.where((p[:, 0] > o[0, 0] - .006) & (p[:, 0] < o[-1, 0] + .006) & (abs(p[:, 1] - o[:, 1].mean()) < .012) & (p[:, 2] > o[:, 2].min() - .004))[0]; r, up, t, l = along(p[m], o); T[m] = np.maximum(T[m], .9 * np.exp(-(r / np.where(up > 0, .0007, .0013)) ** 2) * sm(-.02, .10, t / l) * (1 - sm(.90, 1.02, t / l)))
    return T


MOUTH = dict(w=dict(up=.0080, low=.0104, full=.0022, wide=.0034), m=dict(up=.0062, low=.0092, full=.0018, wide=.0036))   # how high the red of each lip is in the middle, how far it stands out, how far the corners go past the seam
def mouth(k, p, L):   # the lips, made anew on the face that is there: what surrounds them carried across as one calm surface, on it two full lips that lie on each other, their borders, the groove above them. p: places in the head's own frame, L the line between the lips; gives how far each comes forward, and how red it is
    from scipy.spatial import cKDTree; from scipy.interpolate import RBFInterpolator, PchipInterpolator as Pc
    M = MOUTH[k]; L = L[np.argsort(L[:, 0])]; xm, W = (L[0, 0] + L[-1, 0]) / 2, np.ptp(L[:, 0]) / 2 + M['wide']; c4 = np.polyfit((L[:, 0] - xm) / W, L[:, 1], 4); ym = c4[-1]; dz, red = np.zeros(len(p)), np.zeros(len(p))
    m = np.where((abs(p[:, 0] - xm) < W + .022) & (p[:, 1] - ym < .0185) & (p[:, 1] - ym > -.038) & (p[:, 2] > L[:, 2].min() - .022))[0]; x, y, z = (p[m] - [xm, ym, 0]).T; near = cKDTree(np.c_[x, y]).query_ball_point(np.c_[x, y], .0010); top = np.array([z[i].max() for i in near]); front = 1 - sm(.0055, .0090, top - z)
    s = x / W; a = abs(s); ys = np.polyval(c4, np.clip(s, -1.05, 1.05)) - ym; v = y - ys; rr = np.hypot(x / (W + .0085), np.where(y > 0, y / .0140, y / .0245)); g = np.where((rr > 1) & (rr < 1.45) & (y < .0165) & (front > .9))[0]; g = g[np.random.default_rng(3).permutation(len(g))[:700]]
    base = RBFInterpolator(np.c_[x, y][g] * 100, z[g] * 100, kernel='thin_plate_spline', smoothing=.002)(np.c_[x, y] * 100) / 100
    hu = np.maximum(M['up'] * (1 - np.clip((a - .16) / .84, 0, 1) ** 1.55) - .0010 * np.exp(-(s / .11) ** 2), 1e-4); hl = np.maximum(M['low'] * np.clip(1 - np.clip(a / .97, 0, 1) ** 2.5, 0, 1) ** .80, 1e-4); w = np.clip(1 - np.clip(a, 0, 1) ** 2.4, 0, 1) ** .7; tu, tl = np.clip(v / hu, 0, 9), np.clip(-v / hl, 0, 9)
    fu = Pc([0, .06, .16, .36, .62, .86, 1.0, 1.12, 1.45, 2.0, 9], [.74, .84, .94, 1.0, .92, .56, .40, .30, .10, 0, 0])(tu); fl = Pc([0, .05, .14, .38, .64, .88, 1.05, 1.35, 1.7, 2.2, 9], [.72, .83, .95, 1.06, .92, .42, .10, -.10, -.06, 0, 0])(tl); up = v > 0
    d = M['full'] * w * np.where(up, fu * (1 + .13 * np.exp(-(s / .20) ** 2)), fl * (1 + .10 * np.exp(-((a - .30) / .20) ** 2) - .04 * np.exp(-(s / .10) ** 2)))
    d += .00015 * w * np.where(up, np.exp(-((tu - 1.03) / .09) ** 2), .5 * np.exp(-((tl - 1.0) / .09) ** 2))   # (the border: a fine roll that catches the light)
    d -= (.0008 * (.55 + .45 * w) * np.exp(-(v / .00085) ** 2)) * (1 - sm(.93, 1.04, a)) + .0008 * np.exp(-((a * W - W * 1.0) / .0036) ** 2 - ((v + .0002) / .0040) ** 2)   # (the line between them, and the corners, a little deeper)
    q = sm(.0055, .0165, y); px = .0056 * (1 - q) + .0036 * q; en = sm(.0055, .0085, y) * (1 - sm(.0125, .0165, y)); d += en * (.00042 * np.exp(-((abs(x) - px) / .0024) ** 2) - .00040 * np.exp(-(x / .0034) ** 2))   # (the groove from the nose down to the bow, soft)
    e = (1 - sm(.74, 1.14, rr)) * front; dz[m] = e * (base + d - z); red[m] = np.where(up, 1 - sm(.90, 1.10, tu), 1 - sm(.86, 1.08, tl)) * (1 - sm(.97, 1.03, a)); print(k, 'mouth: half as wide', round(W * 1e3, 1), 'mm; came forward by', np.round(1e3 * np.quantile(dz[m][e > .5], [0, .5, 1]), 1)); return dz, red
def dressed(k, p, n, arm, d):   # the clothes at each place of the tight skin: how they move it (d: worn's six numbers there), whether there are any, how far inside their edge the place is (metres)
    top, leg, wa = cloth(k, p, n, arm); bare = arm > .5; return C.moved(d, top, leg, wa, arm), np.where(bare, 0, np.where(wa > 0, sm(0, .0014, top), sm(0, .0014, leg))), np.where(bare, -1, np.where(wa > 0, top, leg))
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
    T = w.tris(); N = B.normals(w.v, T); arm = w.W[:, 0]; top, leg, wa = cloth(k, w.v, N, arm); out = []; near = lambda g: abs(g) < .030
    flat_ = np.array([(.8, -2.4), (-.5, -1.7), (-1.0, -.7), (-.9, .2), (-.35, .75), (.6, .95), (6.3, .90), (7.1, .55), (7.5, -.7)]) * .001; hang = np.array([(7.0, -3.4), (.7, -3.6), (-.9, -3.0), (-1.6, -1.5), (-1.2, .1), (.2, 1.0), (1.8, 1.25), (12.6, 1.10), (13.5, .65), (14.0, -.8)]) * .001; long = hang * [1.2, 1.]   # (across the hem from its fold upwards; out from the cloth)
    for g, keep, prof, d in ((top, wa > .02, flat_, D[:, :3] * sm(.0002, .0034, top)[:, None]), (wa, (top > .02) & (arm < .3), hang, D[:, :3]), (leg, (wa < -.02) & (arm < .3), long, D[:, 3:])):
        X = w.v + d; NX = B.normals(X, T); some = near(g) & (arm < .5); tree = cKDTree(X[some]); XS, NS, GS = X[some], nz(NX[some]), g[some]
        for L in rings(T, X, g, keep):
            for sig in (6e-3, 3e-3):
                s0 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[L, L[:1]], axis=0), axis=1))]; m = max(int(s0[-1] / .0015), 40); L = np.stack([np.interp(np.arange(m) / m * s0[-1], s0, np.r_[L[:, i], L[:1, i]]) for i in range(3)], 1); L = g1(L, sig / .0015, axis=0, mode='wrap'); D_, i = tree.query(L, k=8); wt = 1 / (D_ + 1e-4); wt /= wt.sum(1, keepdims=True); nn = nz((NS[i] * wt[..., None]).sum(1)); base = (XS[i] * wt[..., None]).sum(1); L = L + nn * ((base - L) * nn).sum(1, keepdims=True)
            m = int(round(m * .0015 / step)); s0 = np.linspace(0, len(L), m, endpoint=False).astype(int); nn = nz(g1(nn, 4, axis=0, mode='wrap')); tg = nz(np.roll(L, -3, 0) - np.roll(L, 3, 0)); bb = np.cross(nn, tg); up_ = tree.query(L + bb * .006)[1]; dn_ = tree.query(L - bb * .006)[1]; bb = bb * (1 if (GS[up_] > GS[dn_]).mean() > .5 else -1); L, nn, bb = L[s0], nn[s0], bb[s0]; r_ = len(prof); foot = L[:, None] + bb[:, None] * prof[None, :, :1]
            i_ = tree.query(foot.reshape(-1, 3), k=4)[1]; lie = g1(np.median(((XS[i_] - foot.reshape(-1, 3)[:, None]) * np.repeat(nn, r_, 0)[:, None]).sum(2), 1).reshape(m, r_), 1.2, axis=0, mode='wrap'); lie = np.where(prof[None, :, 0] > .001, lie, 0); V = foot + nn[:, None] * (prof[None, :, 1] + lie)[..., None]   # (its upper edge goes under the cloth as the cloth lies there, folds and all)
            i, j_ = np.meshgrid(np.arange(m), np.arange(r_ - 1), indexing='ij'); a, b = i * r_ + j_, (i + 1) % m * r_ + j_; f = np.stack([a, b, b + 1, a + 1], 2).reshape(-1, 4); V = V.reshape(-1, 3); n = B.normals(V, np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])); mid = np.repeat(L - nn * .001 + bb * .003, r_, 0)
            if ((V - mid) * n).sum(1).mean() < 0: f = f[:, ::-1]; n = -n
            out.append((V, n, f, np.repeat(nn, r_, 0))); print('   hem', round(float(len(L) * step), 2), 'm', len(f) * 2, 'triangles', flush=True)
    c = np.cumsum([0] + [len(o[0]) for o in out]); V, n = np.concatenate([o[0] for o in out]), np.concatenate([o[1] for o in out]); f = np.concatenate([o[2] + a for o, a in zip(out, c)]); return dict(name='band', soft=np.concatenate([o[3] for o in out]), v0=V, n0=n, v=V, n=n, f=f, t=np.zeros((len(V), 2)), ft=f, W=np.zeros((len(V), 2)), d=np.zeros(len(V)))
CRISP = .28
def crisp(k, q, u, c):   # a face as it is cut, not as it is blown up: what stands out from its own soft form stands out more, so planes meet in edges; the ears and the lids stay
    from scipy.spatial import cKDTree; p = (u.v - c) / B.WHO[k]['head']['size']; hd = q.sh(*B.HEAD[:2], *B.HEAD[3:]); L = B.laplace(q.f, len(q.v)); x = q.v.copy(); N = B.normals(q.v, q.tris())
    for _ in range(6): x = x - .55 * (L @ x)
    lid = cKDTree(np.concatenate(q.lines[:2])).query(q.v)[0]; w = sm(.6, .95, hd) * sm(.005, .035, p[:, 2]) * sm(-.085, -.060, p[:, 1]) * (1 - sm(.060, .068, abs(p[:, 0]))) * sm(.002, .008, lid); e = ((q.v - x) * N).sum(1); print(k, 'cut crisper: mm', np.round(1e3 * np.quantile(CRISP * e * w, [0, .5, 1]), 1)); return q.v + N * (np.clip(CRISP * e, -.0022, .0022) * w)[:, None]
def fine(k):
    """The figure as the sculptor leaves it: patches of quads, each as fine as what is cut into it. Each: v0, n0 the plain skin; v, n; f; t, ft the paper; the head's (unposed) places."""
    q = cagefit(k); v0 = B.quiet(k); c = B.bone(v0, 'head'); u = F.cage(k, v0); own = __import__('scipy.spatial').spatial.cKDTree(q.v).query(q.lines[2])[1]; q.v = crisp(k, q, u, c); hp = (u.v - c) / B.WHO[k]['head']['size']; q = eased(q, .8 * sm(-.060, -.078, hp[:, 1]) * sm(-.125, -.105, hp[:, 1]) * sm(.0, .025, hp[:, 2]) * (1 - sm(.045, .06, abs(hp[:, 0]))), 14); q.lines = [*q.lines[:2], q.v[own]]; lines = u.lines; inner = [i for n, i in B.M.rig()['ix'].items()]; sh = q.sh; arm = sh('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'); hd = B.share; ix = B.M.rig()['ix']
    hands = sh('wrist', 'finger', 'metacarpal', 'foot', 'toe'); isH = (sh(*B.HEAD[:2], *B.HEAD[3:]) > .5); sz = B.WHO[k]['head']['size']; p = (u.v - c) / sz; scalp = ((H.inside(k, p)[q.f] > -.018).any(1)) & isH[q.f].all(1) & (p[q.f].mean(1)[:, 1] > -.09); hf = (hands[q.f] > .6).all(1); headq = isH[q.f].any(1) & ~scalp & ~hf; out = []
    j, _ = marks(k); q.W = np.stack([arm, hands], 1); u.W = None; w3, D3 = C.worn(k, q, q.legs, functools.partial(cloth, k), dict(CLOTH[k], hip=((j['upperleg01.L'] + j['upperleg01.R']) / 2).tolist()))
    rest = ~(scalp | hf | headq); nq = B.normals(q.v, q.tris()); t0, l0, w0 = cloth(k, q.v, nq, arm); near = lambda g, r: (np.sign(g[q.f]).min(1) != np.sign(g[q.f]).max(1)) | (abs(g[q.f]).min(1) < r); hems = (near(t0, .010) & (w0[q.f] > -.01).any(1) | near(w0, .010) | near(l0, .010) & (w0[q.f] < .01).any(1)) & (arm[q.f] < .7).any(1) & rest
    for nm, m, lev in (('scalp', scalp, 5), ('head', headq, 4), ('body', rest & ~hems, 3), ('hems', hems, 5), ('ends', hf, 3)):
        a = F.patch(q, m, lev, w3, D3); T = a.tris(); n = B.normals(a.v, T); d = np.zeros(len(a.v)); o = dict(name=nm); on = a.v; n1 = n
        if nm in ('scalp', 'head'):
            if nm == 'head': Q, tr, _ = _J(k)['head']; to = lambda p: (Q.inv().apply(p - tr) - c) / sz; dz, red = mouth(k, to(a.v), to(q.lines[2])); a.v = a.v + dz[:, None] * sz * Q.apply([0, 0, 1.]); n = B.normals(a.v, T)
            b = F.patch(u, m, lev); pp = (b.v - c) / sz; h, far = (H.hers if k == 'w' else H.his)(pp); d += h * sz; o['far'] = far; o['hair'] = dark(k, pp, [L_ / sz for L_ in lines], c / sz, far)
            if nm == 'head': d += sz * face(k, pp, [L_ / sz for L_ in lines], c / sz) * (1 - sm(.0002, .002, h))
        if nm in ('body', 'head', 'hems'):
            w_, inn, o['in'] = dressed(k, a.v, n, a.W[:, 0], a.more); t_, l_, wa_ = cloth(k, a.v, n, a.W[:, 0]); d += relief(k, a.v, n) * (1 - inn) + seams(k, a.v, n, t_, l_, wa_) * inn; o['cloth'] = inn; on = a.v + w_; n1 = B.normals(on, T)
        if nm == 'ends': d += limbs(k, a.v, n)
        v = on + n1 * d[:, None]; o.update(v0=a.v, n0=n, on=on, v=v, n=B.normals(v, T), f=a.f[a.keep], t=a.t, ft=a.ft[a.keep], W=a.W, d=d, third=a.third, of=np.where(m)[0]); o['tone'] = 0 * d if nm == 'scalp' else tone(k, o, pp, [L_ / sz - c / sz for L_ in lines], red) * (1 - sm(.0002, .002, h)) if nm == 'head' else tone(k, o); out.append(o)
    if k == 'w':
        P, f, t, ft = H.knot(); Q, tr, _ = _J(k)['head']; d = nz(np.array(H.KNOT)); z = nz(d * [1, .55, 1]); x = np.array([1., 0, 0]); y = np.cross(z, x); s = out[0]; R = np.stack([x, y, z]); at = (s['v'][(nz((s['v'] - Q.apply(c + H.MID[k]) - tr)) @ Q.apply(d)).argmax()]); v = Q.apply(P @ R) + at + Q.apply(z) * .005; T = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); n = B.normals(v, T); out.append(dict(name='knot', v0=v, n0=n, v=v, n=n, f=f, t=t, ft=ft, W=np.zeros((len(v), 2)), d=np.zeros(len(v)), hair=np.ones(len(v))))
    out.append(bands(k, w3, D3)); return out, q
def _J(k): return marks(k)[1]
def tone(k, o, pp=None, lines=None, red=None):   # where the clay is a breath darker and rougher, 0 to 1: lips, lids' edges, ears, elbows, knees, knuckles, toes and heels. No skin's colour: what a hand leaves on biscuit
    j = marks(k)[0]; p, n = o['v0'], o['n0']; T = np.zeros(len(p)); up = lambda a: np.maximum(T, a)
    if pp is not None:
        x, y, z = pp.T
        T = up(.50 * red) if red is not None else T
        for L in lines[:2]: T = up(.42 * np.exp(-(along(pp, L[np.argsort(L[:, 0])])[0] / .0034) ** 2) * (z > .04))
        T = up(.34 * sm(.070, .082, abs(x)) * (abs(y) < .05)); T = up(.22 * np.exp(-(np.linalg.norm(pp - pp[z.argmax()], axis=1) / .013) ** 2))   # (the ears, the tip of the nose)
        for q in (-1, 1): T = up(.13 * np.exp(-(((x - q * .045) / .021) ** 2 + ((y + .004) / .017) ** 2)) * (z > .02))
        return T
    if o['name'] == 'knot': return T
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
SHEET = 2048
PLACE = [(.62, .004 - .009 * .62, .006 - .138 * .62), (1.44, .4745 - .641 * 1.44, .008 - .149 * 1.44)]   # (the body's paper and the head's: size, shift)
def sheet(t, ft):   # where each island of MakeHuman's paper lies on ours: the head gets a third of it, hands and feet more than their share, her knot a strip
    t = t.copy(); q = F.islands(ft, len(t)); done = {}
    for i in np.unique(q):
        m = np.unique(ft[q == i]); u = t[m]; lo, hi = u.min(0), u.max(0); w = hi - lo
        if w[0] > .5: a = (.62, .004, .006)
        elif w[1] > .5: a = (1.44, .4745, .012)
        elif lo[0] > .3: a = (1.12, .004 if lo[0] < .5 else .226, .533)   # hands
        else: a = (1.14, .004 if lo[0] < .1 else .204, .748)   # feet
        t[m] = (u - lo) * a[0] + [a[1], a[2]]
    return t
KNOT_AT = lambda t: np.stack([.006 + t[:, 0] * .455, .938 + t[:, 1] * .056], 1)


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
    P, q = fine(k); t = sheet(q.t, q.ft); w = F.Quads(q.v, q.f, t, q.ft, q.W)
    for _ in range(3): w = w.finer()
    d, cin = np.zeros(len(w.v)), np.full(len(w.v), -1.); T3 = w.tris(); own = w.v.copy()
    for p in P:
        if p['name'] not in ('knot', 'band'): r = (p['of'][:, None] * 64 + np.arange(64)).ravel(); d[w.f[r]] = p['d'][p['third']]; cin[w.f[r]] = p['in'][p['third']] if 'in' in p else -1; w.v[w.f[r]] = p['on'][p['third']]
    n0 = B.normals(w.v, T3); L = B.laplace(w.f, len(w.v)); e = d.copy()
    for _ in range(3): e -= .55 * (L @ e)
    v3 = w.v + n0 * e[:, None]; s3 = v3.copy()
    for _ in range(4): s3 -= .5 * (L @ s3)
    n3 = B.normals(s3, T3); V = np.concatenate([p['v'] for p in P]); c = np.cumsum([0] + [len(p['v']) for p in P]); T = np.concatenate([np.concatenate([p['f'][:, [0, 1, 2]], p['f'][:, [0, 2, 3]]]) + a for p, a in zip(P, c)]); R = Rays(V, T); print(k, 'fine', len(T), flush=True)
    # the forms
    a, b, I = split(w.f, w.ft); pos, nrm, uv, arm = v3[a], n3[a], w.t[b], w.W[a, 0]; edge = sm(.0015, .0075, cin)[a] * .8; hd = sm(j_(k)['neck02'][1] - .02, j_(k)['neck02'][1] + .02, pos[:, 1]); weigh = 1 + 1.6 * hd + 1.3 * sm(.4, .9, w.W[a, 1]); from scipy.spatial import cKDTree; R0, c0 = O.head_frame(k); h = (pos - c0) @ R0; weigh += 1.2 * hd * sm(.03, .06, h[:, 2]) * (1 - sm(.045, .065, h[:, 1])) * sm(-.10, -.08, h[:, 1])
    for L_, how, far in zip(q.lines, (6., 6., 4.), (.010, .010, .008)): dl = cKDTree(L_).query(pos)[0]; weigh += how * np.exp(-(dl / far) ** 2)   # (the lids and the lips are what one looks at)
   
    kn = next((p for p in P if p['name'] == 'knot'), None); bd = next(p for p in P if p['name'] == 'band'); forms = []
    for m in tris:
        S = I.astype(np.uint32).ravel(); o = np.zeros_like(S); part = m - (0 if kn is None else m // 9) - (len(bd['f']) * 2 if m == tris[0] else 0); z = K.simplify_attr(o, S, pos.astype(np.float32), np.c_[nrm * weigh[:, None], edge].astype(np.float32), [.30, .30, .30, .30], part * 3, .05); g = K.tidy(K.Mesh(pos, o[:z].reshape(-1, 3), nrm, uv=uv, arm=arm))
        if kn is not None:
            c2 = np.arange(0, len(kn['v'])); a2, b2, I2 = split(kn['f'], kn['ft']); S = I2.astype(np.uint32).ravel(); o = np.zeros_like(S); z = K.simplify_attr(o, S, kn['v'][a2].astype(np.float32), kn['n'][a2].astype(np.float32), [.2, .2, .2], m // 9 * 3, .05); g = K.join([g, K.tidy(K.Mesh(kn['v'][a2], o[:z].reshape(-1, 3), kn['n'][a2], uv=KNOT_AT(kn['t'])[b2], arm=np.zeros(len(a2))))])
        if m == tris[0]: n_ = len(g.pos); g = K.join([g, K.tidy(K.Mesh(bd['v'], np.concatenate([bd['f'][:, [0, 1, 2]], bd['f'][:, [0, 2, 3]]]), bd['n'], uv=np.zeros((len(bd['v']), 2)), arm=np.zeros(len(bd['v'])), soft=bd['soft']))]); band = np.arange(len(g.pos)) >= n_
        forms.append(g); print('   form', len(g.idx), 'triangles', len(g.pos), 'points', flush=True)
    # without their clothes, for the figures of glass: what is cloth in clay would stand there as a bowl round the hips and rings round neck and thighs
    x = F.Quads(q.bare, q.f, t, q.ft, q.W)
    for _ in range(3): x = x.finer()
    n_b = B.normals(x.v, T3); bare = x.v + n_b * e[:, None]; off = np.where((cin < 0)[:, None], v3 - bare, 0)
    for _ in range(160): off = np.where((cin < 0)[:, None], off, .985 * (off - L @ off))
    print('   skin under a hem beside the form %.1f mm at most' % (1000 * np.linalg.norm(v3 - bare, axis=1)[cin < 0].max()), flush=True); bare += off; S_ = bare.copy()   # (the skin runs on under the hem with no step: a step stood in the glass as a ragged line over the shoulders)
    for _ in range(4): S_ -= .5 * (L @ S_)
    nb_ = B.normals(S_, T3)[a]; pb = bare[a]; S = I.astype(np.uint32).ravel(); o = np.zeros_like(S); z = K.simplify_attr(o, S, pb.astype(np.float32), (nb_ * weigh[:, None]).astype(np.float32), [.30, .30, .30], 52000 * 3, .05); g = K.tidy(K.Mesh(pb, o[:z].reshape(-1, 3), nb_, uv=uv, arm=arm))
    if kn is not None: a2, b2, I2 = split(kn['f'], kn['ft']); S = I2.astype(np.uint32).ravel(); o = np.zeros_like(S); z = K.simplify_attr(o, S, kn['v'][a2].astype(np.float32), kn['n'][a2].astype(np.float32), [.2, .2, .2], 5000 * 3, .05); g = K.join([g, K.tidy(K.Mesh(kn['v'][a2], o[:z].reshape(-1, 3), kn['n'][a2], uv=KNOT_AT(kn['t'])[b2], arm=np.zeros(len(a2))))])
    nude = g; print('   without clothes', len(g.idx), 'triangles', flush=True)
    # the sheet: fine normals and openness, then how they differ from the near form's
    N_ = SHEET; hi = np.zeros((N_, N_, 7), np.float32); has = np.zeros((N_, N_), np.uint8); thin = {}
    for p in P:
        if p['name'] == 'band': continue
        tt = KNOT_AT(p['t']) if p['name'] == 'knot' else sheetof(p, q, t); a2, b2, I2 = split(p['f'], p['ft']); u = np.unique(a2); ao = np.zeros(len(p['v'])); ao[u] = R.open(p['v'][u], p['n'][u], 30 if p['name'] in ('head', 'scalp', 'knot') else 22); draw(tt[b2] * N_, np.c_[p['n'][a2], ao[a2], np.clip(.5 + p['in'][a2] / .016, 0, 1) if 'in' in p else np.zeros(len(a2)), p['tone'][a2] if 'tone' in p else np.zeros(len(a2)), p['hair'][a2] if 'hair' in p else np.zeros(len(a2))].astype(np.float32), I2, hi, has)
    lo = np.zeros((N_, N_, 3), np.float32); h2 = np.zeros((N_, N_), np.uint8); g = forms[0]; draw(np.asarray(g.at['uv'], float) * N_, g.nrm.astype(np.float32), g.idx, lo, h2); ok = (has > 0) & (h2 > 0); lo = lo / np.maximum(np.linalg.norm(lo, axis=2, keepdims=True), 1e-6); hn = hi[:, :, :3] / np.maximum(np.linalg.norm(hi[:, :, :3], axis=2, keepdims=True), 1e-6); D = np.where(ok[..., None], hn - lo, 0); AO, CL, TN, HR = (hi[:, :, i] for i in (3, 4, 5, 6))
    from scipy.ndimage import distance_transform_edt as edt; gap, (i, j) = edt(~ok, return_indices=True); far = (gap > 7)[..., None]; D, AO, CL, TN = np.where(far, 0, D[i, j]), np.where(gap > 7, 1, AO[i, j]), CL[i, j], TN[i, j]; HR = HR[i, j];   # (between the islands: their edge's colour, then nothing)
    E = np.sign(D) * np.sqrt(np.clip(abs(D), 0, 1)); y_, x_ = next((y, x) for y in range(8, N_ - 40, 8) for x in range(8, N_ - 60, 8) if gap[y:y + 24, x:x + 48].min() > 9); E[y_:y_ + 24, x_:x_ + 48] = 0; AO[y_:y_ + 24, x_:x_ + 48] = CL[y_:y_ + 24, x_:x_ + 48] = TN[y_:y_ + 24, x_:x_ + 48] = 1; pic = np.concatenate([E * .5 + .5, AO[..., None], CL[..., None], TN[..., None], HR[..., None]], 2);   # (a patch that is cloth and toned at once, as nothing else is: the bands, whose openness is their corners')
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
def sheetof(p, q, t):   # a patch's own paper is its quads' paper divided; the islands move as wholes, so each piece goes by its first quad's island
    isl = F.islands(q.ft, len(q.t)); g = isl[p['of']]; per = len(p['ft']) // len(p['of']); o = p['t'].copy()
    for i in np.unique(g):
        m = np.unique(q.ft[isl == i]); a, b = q.t[m], t[m]; lo, sc = a.min(0), np.ptp(b, 0) / np.ptp(a, 0); w = np.unique(p['ft'][(g == i).repeat(per)]); o[w] = (p['t'][w] - lo) * sc + b.min(0)
    return o
LIFTED = 28 / 45   # (how far the figure has turned where its arm lifts, in eighths: ways/muscle.js, turn)
def lifted(S, mv):   # the openness and the key with the right forearm lifted: on the body as if the arm were gone, on the forearm by the arm alone, turned as it then lies. Shares of 255: how much more open (over 3), the key
    a = np.asarray(S.at['arm'], float); ra = (a > .5) & (S.pos[:, 0] < 0); T = ra[S.idx].all(1); body, arm = Rays(S.pos, S.idx[~T]), Rays(S.pos, S.idx[T]); full = Rays(S.pos, S.idx); p, n = S.pos.astype(float), S.nrm.astype(float); el, v, fore = (np.array(mv[i:i + 3], float) for i in (0, 3, 6)); w = sm(-.04, .04, (p - el) @ fore) * ra; K0 = turnkey(LIFTED); g = lambda R, K, i: R.key(p[i], n[i], K, eps=.002) * sm(-.25, .06, n[i] @ K)
    th = np.linalg.norm(v); u = -v / th; K1 = K0 * np.cos(th) + np.cross(u, K0) * np.sin(th) + u * (u @ K0) * (1 - np.cos(th)); ao = np.asarray(S.at['ao'], float); o, k = ao.copy(), np.zeros(len(p)); i = np.where(~ra & (p[:, 0] < .10))[0]; o[i] = np.maximum(body.open(p[i], n[i], 40), ao[i]); i = np.where(w > .01)[0]; f = np.maximum(arm.open(p[i], n[i], 40), ao[i]); o[i] = ao[i] + (f - ao[i]) * w[i]
    i = np.where(~ra)[0]; k[i] = g(body, K0, i); i = np.where(ra)[0]; k[i] = g(full, K0, i) * (1 - w[i]) + g(arm, K1, i) * w[i]; k = calm(S, k[:, None])[:, 0]; return np.round(255 * np.clip(np.stack([o / np.maximum(ao, .05) / 3, k], 1), 0, 1)).astype(np.uint8)
def tuck(g, pic):   # inside a thigh the shorts' hem hangs a little beside the paper's edge: skin that lies above the hem's fold is drawn in behind it, or it stood out as a pale tear
    from scipy.spatial import cKDTree
    p, uv, s = (np.asarray(a, float) for a in (g.pos, g.at['uv'], g.at['soft'])); N, q = len(pic), p.copy(); cl = pic[np.clip((uv[:, 1] * N).astype(int), 0, N - 1), np.clip((uv[:, 0] * N).astype(int), 0, N - 1), 4] / 255.; hem = abs(s).sum(1) > .5; leg = p[:, 1] < .45 * p[:, 1].max(); b, n = p[hem & leg], s[hem & leg]; T = cKDTree(b); c = np.where(~hem & leg & (cl < .55))[0]; d, i = T.query(p[c], k=12); on = d[:, 0] < .012; c, i = c[on], i[on]
    up = p[c, 1] - np.array([b[j, 1].min() for j in T.query_ball_point(p[c], .022)]); q[c] -= nz(n[i].sum(1)) * (.005 * sm(.002, .008, up))[:, None]; g.pos = q.astype(np.asarray(g.pos).dtype); print('   skin tucked in behind the hem', int((up > .002).sum()), 'points', flush=True)
def pack():   # both figures' forms, sheets and openings into data/shell.bin
    import kit, pickle, io, shell_open as O
    from PIL import Image
    fit = {}; M, I, A, X = {}, {}, {}, {'from': 'MakeHuman base mesh and targets (CC0); the Human Reference Atlas skins (CC BY 4.0) as the bodies they are fitted to; BodyParts3D 4.0 (CC BY 4.0) for the ribs'}
    def web(a, **o): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', method=6, **o); return b.getvalue()
    for k in 'wm':
        forms, pic = pickle.load(open(os.path.join(TMP, f'made-{k}.pkl'), 'rb')); nude = forms[-1]; forms = forms[:1]; L = []; tuck(forms[0], pic)
        R = Rays(forms[0].pos, forms[0].idx)
        R_, c_ = O.head_frame(k)
        for g in forms: z_ = (g.pos - c_) @ R_ / B.WHO[k]['head']['size']; g.at['thick'] = np.where((z_[:, 1] > -.10) & (np.linalg.norm(z_, axis=1) < .22) & (abs(z_[:, 0]) < .069) & ~((z_[:, 2] > .100) & (abs(z_[:, 1]) < .035)), .05, g.at['thick'])   # (a head is no lamp: only ears and nostrils let light through, not the cheek over the mouth's hollow)
        for g in forms: s_ = np.asarray(g.at['soft'], float); on = (abs(s_).sum(1) > .5)[:, None]; p_, n_ = np.where(on, g.pos + s_ * .004, g.pos), np.where(on, s_, g.nrm); nb = np.where(on, s_, nz(calm(g, np.asarray(g.nrm, float), 14))); q = calm(g, np.stack([R.key(p_, n_, turnkey(i), eps=.002) * sm(-.25, .06, n_ @ turnkey(i)) * sm(-.16, .10, nb @ turnkey(i)) for i in range(8)], 1)); L.append(kit.cache_order(kit.Mesh(g.pos, g.idx, g.nrm, uv=g.at['uv'], col=q[:, :3] ** 2, rough=q[:, 3], kind=np.round(q[:, 4:8] * 255), ao=g.at['ao'], key=np.asarray(g.at['arm']) * (g.pos[:, 0] < 0), arm=g.at['arm'], soft=s_, thin=np.exp(-np.maximum(g.at['thick'] - .003, 0) / .011) * np.maximum(sm(.835, .865, g.pos[:, 1] / g.pos[:, 1].max()), (np.asarray(g.at['arm']) > .5) * sm(.56, .53, g.pos[:, 1] / g.pos[:, 1].max())))))   # (light comes through ears, nose and fingers; elsewhere a thin place is only a hem's edge)
        M[k] = L; src, kept = os.path.join(TMP, f'made-{k}.pkl'), os.path.join(TMP, f'sheet-{k}-87.webp')
        if not os.path.exists(kept) or os.path.getmtime(kept) < os.path.getmtime(src): open(kept, 'wb').write(web(pic[:, :, :4], quality=87, exact=True, alpha_quality=84))
        half = lambda a: a.reshape(SHEET // 2, 2, SHEET // 2, 2).mean((1, 3)).astype(np.uint8); I[k + '_cloth'] = web(np.stack([half(pic[:, :, 4]), half(pic[:, :, 5]), half(pic[:, :, 6])], 2), quality=92)
        I[k] = open(kept, 'rb').read(); ring, st, hid, rb, A[k + '_hem'], more, X[k], fit[k] = O.opened(k, L, kit, nude, calm); A.update({f'{k}_hid{i}': a for i, a in enumerate(hid)}); A.update({k + '_' + n: g for n, g in more.items() if isinstance(g, np.ndarray)}); M.update({k + '_' + n: g for n, g in more.items() if not isinstance(g, np.ndarray)}); A[k + '_ring'] = ring; I[k + '_ribs'] = web(rb, lossless=True, exact=True)
        for i, t in enumerate(st): A[f'{k}_stage{i}'] = t
        s_ = np.asarray(L[0].at['soft'], float); A[k + '_soft'] = np.where(abs(s_).sum(1)[:, None] > .5, np.clip(np.round((kit.octa(nz(s_ + 1e-9)) / 32767. * .5 + .5) * 254) + 1, 1, 255), 0).astype(np.uint8)   # (the cloth's own direction under each hem: from far away a hem takes its light from there, or its thin sides would flicker)
        A[k + '_lift'] = lifted(L[0], X[k]['move']['arm'])
    I['cut'], X['cut'] = O.picture(); I['meat'] = web(O.meat(), quality=88, exact=True, alpha_quality=88); kit.film(kit.data_file(__file__, 'shell'), M, A, I, X, order=lambda m: m); O.A.also(fit)
if __name__ == '__main__':   # shell.py w | m: a figure worked out (some minutes; kept in SHELL_TMP); shell.py pack: data/shell.bin
    sys.path.insert(0, os.path.join(B.HERE, '../../../../tools/forms')); import kit, pickle
    for k in sys.argv[1:] or ['w', 'm', 'pack']:
        if k == 'pack': pack(); continue
        forms, pic, q = made(k); pickle.dump((forms + [q.nude], (np.clip(pic, 0, 1) * 255 + .5).astype(np.uint8)), open(os.path.join(TMP, f'made-{k}.pkl'), 'wb'), 4)
