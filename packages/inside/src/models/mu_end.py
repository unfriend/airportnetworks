"""Where a nerve ends on a fibre of the arm's muscle: data/mu_end.bin for sets/mu_gap.js. Ours, made of formulas; its shapes and sizes after pictures of human and mouse end plates:
light: Jones et al. 2017 (Cell Rep, PMC5723673, CC BY), Slater 2017 (Int J Mol Sci, PMC5666864, CC BY); electron microscope: PMC4402082, PMC8782584 (CC BY), Wellcome Collection B0000464, B0005578 (CC BY);
the release site and its bags: Nagwaney et al. 2009, Harlow et al. 2001 (docked beside a bar, opposite the mouth of a fold). Nothing of theirs is in the file. notes/mu_gap.md has every number.
Frame G (um): 0 in the gap over the mouth of one fold; x along the fibre, y out of it, z to the eye; the cut is z = 0. Unrolled: (x, h over the fibre's bare skin, s round it), MUE.at says where that lies on the fibre.
  node tools/forms/python.mjs packages/inside/src/models/mu_end.py"""
import os, sys, io, json, gzip, struct
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates, distance_transform_edt
from scipy.spatial import cKDTree, Delaunay
from scipy.interpolate import CubicSpline
import shapely, shapely.ops
from PIL import Image
QUICK = '--quick' in sys.argv; F = np.float32; R = rng(41); N3 = Noise(5)
UP, AT = 1.2, 64.     # (UP: how high the gap lies over the bare skin; AT: how far along the fibre from the fall's end)

# -------------------------------------------------------------------- the fibre it sits on: read from our own model of it --
def read(name):
    d = gzip.decompress(open(data_file(__file__, name), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = (8 + n + 3) // 4 * 4; T = {'u8': 'u1', 's8': 'i1', 'u16': '<u2', 's16': '<i2', 'u32': '<u4', 'f32': '<f4'}
    return h, lambda a: np.frombuffer(d, T[a[2]], a[1], b + a[0])
h_, arr = read('mu_fibre'); m_ = h_['meshes']['hero'][0]; HP = arr(m_['arrays']['position']).reshape(-1, 3) / 65535 * np.array(m_['box'][1]) + np.array(m_['box'][0]); HI = arr(m_['arrays']['index']).reshape(-1, 3).astype(int); HU = arr(m_['arrays']['aUv']).reshape(-1, 2) / 65535
HP = np.stack([HP[:, 0] - AT, HP[:, 2], -HP[:, 1]], 1)     # (in G's axes, y still from the bare skin)
R0 = 30.36
def ring(x):     # its outline at x: radius by angle
    P = HP[HI]; s = P[:, :, 0] - x; ok = (s.min(1) < 0) & (s.max(1) > 0); q = []
    for t, e in zip(P[ok], s[ok]):
        for a, b in ((0, 1), (1, 2), (2, 0)):
            if e[a] * e[b] < 0: u = e[a] / (e[a] - e[b]); q.append(t[a] + (t[b] - t[a]) * u)
    q = np.array(q); return np.arctan2(q[:, 2], q[:, 1] + R0), np.hypot(q[:, 2], q[:, 1] + R0)
BX, BT = np.linspace(-190, 190, 20), np.linspace(-np.pi, np.pi, 65)
def smoothed(th, r, K=7):
    A = np.concatenate([[np.ones_like(th)], [np.cos(k * th) for k in range(1, K)], [np.sin(k * th) for k in range(1, K)]]).T; c = np.linalg.lstsq(np.r_[A, .02 * np.eye(A.shape[1])[1:]], np.r_[r, np.zeros(A.shape[1] - 1)], rcond=None)[0]
    return np.concatenate([[np.ones_like(BT)], [np.cos(k * BT) for k in range(1, K)], [np.sin(k * BT) for k in range(1, K)]]).T @ c
BASE = np.stack([smoothed(*ring(x)) for x in BX]); BASE = gaussian_filter1d(BASE, 1.0, axis=0)
say('the fibre is', BASE.min().round(1), 'to', BASE.max().round(1), 'round; under the ending', BASE[10, 32].round(2))
def at2(G, u, v): u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); return map_coordinates(G, [u.ravel(), v.ravel()], order=1, mode='nearest').reshape(u.shape)
def base(x, th): return at2(BASE, (np.asarray(x) - BX[0]) / (BX[1] - BX[0]), (np.asarray(th) + np.pi) / (BT[1] - BT[0]))
b0 = float(base(0., 0.)) - R0
_th = np.arctan2(HP[:, 2], HP[:, 1] + R0); ok_ = (abs(HP[:, 0]) < 70) & (abs(_th) < .8); UU = [np.polyfit(_th[ok_], HU[ok_, 0] * 2.4, 1), np.polyfit(HP[ok_, 0], HU[ok_, 1] * 3.2 - 1.85, 1)]; say('its skin is told by', [np.round(u, 5).tolist() for u in UU], 'off by', np.abs(np.polyval(UU[0], _th[ok_]) - HU[ok_, 0] * 2.4).max().round(4))
def bend(x, h, s):     # from the unrolled measure into G
    th = np.asarray(s) / R0; r = base(x, th) + h; return np.stack([np.asarray(x, float) + 0 * th, r * np.cos(th) - R0 - UP - b0, r * np.sin(th)], -1)

# ------------------------------------------------------------------------------- the raised patch, the swellings and what lies over them --
class N2:     # soft noise in the plane
    def __init__(s, seed, n=64): g = np.random.default_rng(seed).normal(0, 1, (n, n)); s.g = gaussian_filter(g, 1.2, mode='wrap'); s.g /= s.g.std(); s.n = n
    def __call__(s, x, y, f=1.): return at2(s.g, np.mod(np.asarray(x) * f + 100 * s.n, s.n - 1), np.mod(np.asarray(y) * f + 100 * s.n, s.n - 1))
n1, n2, n3 = N2(1), N2(2), N2(3)
HD = 1.92
def dome(x, s):
    q = np.hypot((x + 1.2) / 18.5, (s + 5.0) / 12.6) * (1 + .055 * n1(x, s, .10) + .02 * n2(x, s, .28)); return HD * (1 - smoothstep(.62, 1.02, q)) * (1 + .03 * n2(x, s, .22))
# a swelling: middle x, s; half its length, half its width, how high it stands over its middle, how deep under it; which way it lies (degrees)
B = [(0, 0, 2.60, 1.55, .95, .80, 0), (6.3, -2.5, 2.3, 1.45, .95, .75, -20), (10.8, -5.8, 1.7, 1.7, 1.05, .70, -48), (-5.7, -2.3, 1.8, 1.25, .85, .70, 24),
     (-5.3, -7.9, 1.6, 1.25, .85, .68, -14), (-.4, -7.2, 2.6, 1.55, 1.0, .75, 12), (4.7, -8.6, 1.5, 1.2, .85, .68, -26), (8.5, -11.2, 1.8, 1.45, 1.0, .70, -30),
     (-12.6, -4.7, 2.1, 1.35, .95, .70, 58), (-14.7, -.7, 1.45, 1.35, .9, .62, 74)]
SINK = .675 - .80     # (how far the middle of a swelling lies over the patch's height)
def mids(): return [(x, float(dome(x, s)) - .675 + dn, s) for x, s, a, c, up, dn, w in B]
MID = mids(); MID[0] = (0, UP + .825, 0.)
STEM = [(-11.2, -9.6), (-9.2, -8.6)]
# the branches: from the bare end of the fibre to each swelling in turn
def ht(x, s, up=.42): return float(dome(x, s)) + up
BR = [[(-9.6, 2.5, -8.9), (-7.4, 2.35, -8.5), MID[4], (-2.9, 2.35, -7.9), MID[5], (2.2, 2.35, -7.4), MID[6], (6.8, 2.3, -10.2), MID[7]],
      [(-9.6, 2.5, -8.9), (-9.0, 2.45, -6.6), (-8.2, 2.40, -4.4), MID[3], (-3.6, 2.55, -1.7), (-2.35, 2.42, -.85), (-1.7, 2.3, -.75)],
      [(1.7, 2.3, -.75), (2.45, 2.45, -.95), (4.0, 2.6, -1.8), MID[1], (8.7, 2.45, -4.0), MID[2]],
      [(-11.6, 2.75, -9.9), (-12.6, 2.5, -8.2), (-13.2, 2.35, -6.6), MID[8], (-13.9, 2.35, -2.8), MID[9]]]
def curve(P, n): P = np.array(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1) ** .5)]; return CubicSpline(d, P)(np.linspace(0, d[-1], n))
def unbend(P): P = np.asarray(P, float); y = P[..., 1] + R0 + UP + b0; th = np.arctan2(P[..., 2], y); return np.stack([P[..., 0], np.hypot(y, P[..., 2]) - base(P[..., 0], th), th * R0], -1)
# (the fibre itself, in G: from the last fork out through the first bare piece into its white sheath and away over the neighbours. Its first piece is of one field with the branches: a pipe stuck into the branch's end had two skins within some tens of nanometres, and showed as mottles)
AX = curve([tuple(bend(-9.6, 2.5, -8.9)), tuple(bend(-11.6, 2.75, -9.9)), tuple(bend(-13.6, 3.5, -11.6)), (-16.2, 3.6, -14.6), (-21, 6.6, -20.5), (-31, 11.4, -31), (-48, 15.0, -45), (-72, 15.5, -58), (-108, 11, -68), (-160, 2, -76), (-230, -12, -86)], 1600); al_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(AX, axis=0), axis=1))]; BARE = .46
LIP = float(al_[np.argmin(np.linalg.norm(AX - bend(-13.6, 3.5, -11.6), axis=1))]) + 2.3; TRUNK = unbend(np.stack([np.interp(np.linspace(0, LIP + 1.2, 160), al_, AX[:, i]) for i in range(3)], 1)); say('the sheath ends', round(LIP, 2), 'from the fork')
BRC = [TRUNK] + [curve(b, 160) for b in BR]; BRR = [np.linspace(.43, BARE, 160)] + [.40 + .05 * np.sin(np.linspace(0, 14, 160) + i) for i in range(4)]; BRR[1] = .40 + .05 * np.sin(np.linspace(0, 14, 160)) * np.linspace(0, 1, 160)
_bt = cKDTree(np.concatenate(BRC)); _br = np.concatenate(BRR)
def swell(i, X, more=0.):     # how far a place (x, h, s) is outside a swelling (about, um)
    x, s, a, c, up, dn, w = B[i]; m = MID[i]; w = np.radians(w); dx, ds = X[..., 0] - m[0], X[..., 2] - m[2]; u, v = dx * np.cos(w) + ds * np.sin(w), ds * np.cos(w) - dx * np.sin(w); y = X[..., 1] - m[1]; e = np.where(y > 0, up, dn) + more; ex = (2.7, 2.5) if i == 0 else (2.25, 2.15); q = (np.abs(u / (a + more)) ** ex[0] + np.abs(v / (c + more)) ** ex[1]); r = (q ** (3 / 2.6) + np.abs(y / e) ** 3 + 1e-9) ** (1 / 3); return (r - 1) * np.minimum(c, e) * .95
_ts1 = [cKDTree(c) for c in BRC]
def field(X, skip0=True):     # (branch by branch, each run softly into the next: the nearest of all at once left notches in the forks)
    sh = X.shape[:-1]; Q = X.reshape(-1, 3); g = None
    for t, r in zip(_ts1, BRR): d, i = t.query(Q); d = d - r[i]; g = d if g is None else smin(g, d, .26)
    for i in range(1 if skip0 else 0, len(B)): g = smin(g, swell(i, Q), .30)
    return (g + .035 * N3(Q.astype(F), 1.1) * smoothstep(-15.2, -12.5, Q[:, 0])).reshape(sh)
# the patch with the gutters the swellings lie in: heights over the bare skin on a grid
GX, GS = np.linspace(-22, 22, 353), np.linspace(-22, 10, 257); gx, gs = np.meshgrid(GX, GS, indexing='ij')
def patch(x, s, fine=True):
    U = dome(x, s); e = np.full(np.shape(x), 9.)
    for i, (bx, bs, a, c, up, dn, w) in enumerate(B):
        m = MID[i]; w = np.radians(w); u, v = (x - bx) * np.cos(w) + (s - bs) * np.sin(w), (s - bs) * np.cos(w) - (x - bx) * np.sin(w); ex = (2.7, 2.5) if i == 0 else (2.25, 2.15); q = np.abs(u / (a + .05)) ** ex[0] + np.abs(v / (c + .05)) ** ex[1]; r = q ** (3 / 2.6); y = m[1] - (dn + .05) * np.maximum(1 - r, 0) ** (1 / 3); lip = .16 * np.exp(-((q ** (1 / 2.6) - 1.10) / .10) ** 2) if i == 0 else .11 * np.exp(-((q ** (1 / 2.6) - 1.16) / .17) ** 2); e = np.where(q < 1, np.minimum(e, y), e); U = U + lip
    d, i = _bt.query(np.stack([x.ravel(), dome(x, s).ravel() + .42, s.ravel()], 1)); d = d.reshape(np.shape(x)); U = U - .22 * np.exp(-(d / .55) ** 2)
    patch.low = e; return smin(U, e, .10)
NUC = [(-8.6, 3.0, 2.5, 1.25, 12), (-3.2, 4.2, 2.7, 1.3, -8), (2.7, 3.6, 2.6, 1.2, 10), (8.4, 1.6, 2.5, 1.2, -22), (3.3, -4.9, 2.2, 1.1, 8), (-9.3, -.9, 2.3, 1.15, -30), (-2.0, -11.6, 2.5, 1.2, 5), (12.6, -1.6, 2.3, 1.1, 30)]     # (the fibre's own nuclei gathered under the patch: x, s, half their length and width, how they lie)
def nuc(x, s): 
    o = np.zeros(np.shape(x))
    for a, b, l, w, t in NUC: t = np.radians(t); u, v = (x - a) * np.cos(t) + (s - b) * np.sin(t), (s - b) * np.cos(t) - (x - a) * np.sin(t); o = np.maximum(o, 1 - np.hypot(u / l, v / w))
    return o
H = patch(gx, gs); H = lerp(gaussian_filter(H, 1.7), H, smoothstep(4.6, 3.7, np.abs(gx)) * smoothstep(1.3, .7, np.abs(gs)))     # (soft enough for the sheet's corners, .27 apart: their walls stood in notches; as it was round the cut)
H = np.minimum(H + .42 * smoothstep(-.35, .75, nuc(gx, gs)) * smoothstep(.2, 1.2, dome(gx, gs)), patch.low)     # (nowhere higher than a swelling's underside: it stood through the cut one's floor)
# the thin cap: over all swellings and branches, down to the patch round them
TOP = np.full(gx.shape, -9.)
for i, (bx, bs, a, c, up, dn, w) in enumerate(B): w_ = np.radians(w); u, v = (gx - bx) * np.cos(w_) + (gs - bs) * np.sin(w_), (gs - bs) * np.cos(w_) - (gx - bx) * np.sin(w_); q = np.abs(u / (a + .45)) ** 2.4 + np.abs(v / (c + .45)) ** 2.4; TOP = np.maximum(TOP, np.where(q < 1, MID[i][1] + (up + .20) * np.maximum(1 - q, 0) ** .42, -9))
_low = np.concatenate([BRC[0][:96], *BRC[1:]]); _ts = cKDTree(_low[:, [0, 2]]); d2, i2 = _ts.query(np.stack([gx.ravel(), gs.ravel()], 1)); TOP = np.maximum(TOP, np.where(d2 < .95, _low[i2, 1] + .55 * np.sqrt(np.maximum(1 - (d2 / .95) ** 2, 0)), -9).reshape(gx.shape))
SN = [(-2.75, -4.7, 1.55, .95, .62, 35), (7.2, -6.6, 1.5, .9, .6, -30), (-9.9, -6.2, 1.4, .9, .6, 70)]     # (the cap cell's own nuclei: x, s, half axes, how they lie)
for x_, s_, a, c, e, w in SN: w_ = np.radians(w); u, v = (gx - x_) * np.cos(w_) + (gs - s_) * np.sin(w_), (gs - s_) * np.cos(w_) - (gx - x_) * np.sin(w_); q = (u / (a + .5)) ** 2 + (v / (c + .5)) ** 2; TOP = np.maximum(TOP, np.where(q < 1, dome(gx, gs) + .15 + (e + .55) * np.maximum(1 - q, 0) ** .5, -9))
dd = distance_transform_edt(TOP < 0, sampling=(GX[1] - GX[0], GS[1] - GS[0])); near_ = 1 - smoothstep(.0, 1.5, dd); CAP = np.maximum(TOP, H); dx_ = GX[1] - GX[0]
env = CAP.copy()     # (it spans from one to the next like a cloth: a closing with a round body of 1.6 um, then smoothed)
from scipy.ndimage import grey_closing, grey_dilation
yy, xx = np.mgrid[-12:13, -12:13]; ball_ = np.where(np.hypot(yy, xx) < 12, np.sqrt(np.maximum(1 - (np.hypot(yy, xx) / 12.5) ** 2, 0)) * 1.5 - 1.5, -99); env = grey_closing(CAP, structure=ball_, mode='nearest'); env = gaussian_filter(env, 1.2); CAP = np.maximum(env, TOP + .02) * near_ + (H - .25) * (1 - near_); CAP = gaussian_filter(CAP, .8); say('the patch', H.min().round(2), H.max().round(2), 'the cap', CAP.max().round(2))
hh = lambda G, x, s: at2(G, (np.asarray(x) - GX[0]) / (GX[1] - GX[0]), (np.asarray(s) - GS[0]) / (GS[1] - GS[0]))

# ------------------------------------------------------------------------------- the nerve: its white sheath in pieces, its bare branches, the swellings --
BLUE, PALE, IVORY, VIOLET = lin('#7f9fd6'), lin('#a9bfe6'), lin('#efe6d2'), lin('#8a6fa8')
gi = lambda A, B_: np.arange(A * B_).reshape(A, B_)
def quads(A, B_, flip=False): q = gi(A, B_); a, b, c, d = q[:-1, :-1].ravel(), q[1:, :-1].ravel(), q[1:, 1:].ravel(), q[:-1, 1:].ravel(); t = np.concatenate([np.stack([a, d, b], 1), np.stack([b, d, c], 1)]); return t[:, ::-1] if flip else t
CUT = '--cut' in sys.argv     # (only the cut, to try it)
if not CUT:
    def unroll_mesh(m):     # a mesh made in the unrolled measure, laid on the fibre
        e = .02; P = m.pos.astype(float); Q = bend(P[:, 0], P[:, 1], P[:, 2]); n = m.nrm.astype(float); q2 = bend(P[:, 0] + n[:, 0] * e, P[:, 1] + n[:, 1] * e, P[:, 2] + n[:, 2] * e); m2 = Mesh(Q.astype(F), m.idx, norm(q2 - Q).astype(F), **m.at); return m2
    lo, hi = np.minimum([-17, 0, -14.], TRUNK.min(0) - .9), np.array([13.2, max(4.4, TRUNK[:, 1].max() + .9), 1.6])
    arms = solid(lambda X: field(X).astype(F), lo, hi,   .12 if not QUICK else .24, 15000 if not QUICK else 7000, e=.05); say('the branches', arms.tris)
    arms = arms if arms is None else unroll_mesh(arms)
    # (what of a branch lies inside the cut swelling is not kept)
    c_ = np.array([0, .825, 0]); p_ = arms.pos - c_; in0 = (np.abs(p_[:, 0] / 2.5) ** 2.7 + np.abs(p_[:, 2] / 1.45) ** 2.5) ** (3 / 2.6) + np.abs(p_[:, 1] / np.where(p_[:, 1] > 0, .85, .7)) ** 3 < .86
    arms = tidy(Mesh(arms.pos, arms.idx[~in0[arms.idx].all(1)], arms.nrm, **arms.at)); k9 = N3.fbm(arms.pos, .8, 3); arms.set(col=lerp(BLUE, PALE, np.clip(.45 + .5 * k9, 0, 1)[:, None]), rough=.44 + .08 * k9, kind=np.tile([0., 0, 0, 0], (len(arms.pos), 1)))
    # (the far half of the cut swelling, seen from above over the lid: without it there was a dark slit. It ends at z = 0, where the lid begins, and is a hair wider than the inner wall)
    a_ = np.linspace(-np.pi / 2, 1.5 * np.pi, 6001); q_ = np.stack([2.6 * np.sign(np.cos(a_)) * np.abs(np.cos(a_)) ** np.where(np.sin(a_) > 0, 2 / 2.7, 2 / 3.115), np.where(np.sin(a_) > 0, .95, .80) * np.sign(np.sin(a_)) * np.abs(np.sin(a_)) ** np.where(np.sin(a_) > 0, 2 / 2.5, 2 / 3.)], 1); k_ = np.r_[0, np.cumsum(np.hypot(*np.diff(q_, axis=0).T))]; q_ = np.stack([np.interp(np.linspace(0, k_[-1], 121)[:-1], k_, q_[:, i]) for i in (0, 1)], 1); nh = len(q_)     # (the same outline as OUT below)
    z_ = np.r_[-.02, 1.55 * np.sin(np.linspace(0, 1, 15) * np.pi / 2)]; k_ = np.maximum(1e-5, 1 - (np.maximum(z_, 0) / 1.55) ** 2.5) ** (1 / 2.6)     # (row by row, as the lid's corners lie; its first a hair before the lid's own, or the join shows as a line of dots. The knife takes it)
    hull = Mesh(np.stack([q_[:, None, 0] * k_ * 1.004, .825 + q_[:, None, 1] * k_ * 1.004, np.broadcast_to(-z_, (nh, 16))], -1).reshape(-1, 3).astype(F), np.concatenate([(lambda b, t: np.concatenate([np.stack([b[:-1], t[:-1], b[1:]], 1), np.stack([b[1:], t[:-1], t[1:]], 1)]))(np.arange(16) + 16 * i, np.arange(16) + 16 * ((i + 1) % nh)) for i in range(nh)])); hull.normals(); up_ = hull.pos - np.array([0, .825, 0]); f_ = np.sign((hull.nrm * up_).sum(1).mean()); hull = Mesh(hull.pos, hull.idx if f_ > 0 else hull.idx[:, ::-1], hull.nrm * f_); T_h = hull.pos[hull.idx]; hull = tidy(Mesh(hull.pos, hull.idx[T_h[:, :, 1].max(1) > .25], hull.nrm)); hull.set(col=np.tile(lerp(BLUE, PALE, .5), (len(hull.pos), 1)), rough=np.full(len(hull.pos), .46), kind=np.tile([3., 0, 0, 0], (len(hull.pos), 1)))
    # the sheath: it begins at the lip, LIP along the fibre, and leaves it bare again at three places far behind
    at_ = np.concatenate([[0, .0001], .29 * (1 - np.cos(np.linspace(0, np.pi / 2, 8)[1:])), np.linspace(.3, 3, 14), np.linspace(3.3, 30, 62), np.linspace(31, 62, 26), np.linspace(64, al_[-1] - LIP, 44)]); NODE = [55.0, 115.0, 183.0]
    for q in NODE: at_ = np.concatenate([at_, q + np.array([-5, -3.2, -2.0, -1.3, -.85, -.55, -.2, .2, .55, .85, 1.3, 2.0, 3.2, 5])])
    at_ = np.unique(at_.round(4)); C = np.stack([np.interp(at_ + LIP, al_, AX[:, i]) for i in range(3)], 1); rad = np.full(len(at_), 2.95) + .12 * np.sin(at_ * .19) + .10 * np.sin(at_ * .47 + 1)
    g_ = np.min([np.abs(at_ - q) for q in NODE], 0); rad = np.where(g_ < 30, .95 + (rad - .95) * np.clip((g_ - .55) / 1.5, 0, 1) ** .45, rad); rad = rad + np.where(g_ < 12, .35 * np.exp(-((g_ - 3.4) / 2.0) ** 2), 0)
    for q, w in ((33, 6.5), (87, 7), (149, 7)): rad = rad + .50 * np.exp(-((at_ - q) / w) ** 2)     # (the sheath cell's own nucleus swells it in the middle of each piece)
    # (its end, the one seen from near: over some 24 um it thins as its layers stop one after the other, slowly first and last, to a skin of .13 um that closes round the bare fibre in a small round lip, farther out on one side than on the other: a straight one was a cable's cut end. No rings: as relief they were a screw thread)
    END = BARE + .13; u_ = np.clip(at_ / 24, 0, 1); rad = np.where(at_ < .0005, BARE - .12, END - .13 * (1 - np.sqrt(1 - (1 - np.clip(at_ / .29, 0, 1)) ** 2)) + (rad - END) * (.75 * u_ * u_ * (3 - 2 * u_) + .25 * u_ ** 2.2))
    sheath = tube(C.astype(F), rad.astype(F), 40 if not QUICK else 16, caps=True); s_ = np.repeat(at_, len(sheath.pos) // len(at_)); s_ = np.r_[s_, np.full(len(sheath.pos) - len(s_), 0.)][:len(sheath.pos)]
    if len(sheath.pos) != len(s_): raise SystemExit('the sheath')
    k_ = 40 if not QUICK else 16; a_ = np.arange(len(at_) * k_) % k_ * 2 * np.pi / k_; o_ = (.30 * np.sin(a_ + .7) + .17 * np.sin(2 * a_ + 2.1) + .09 * np.sin(3 * a_ + .4)) * (1 - smoothstep(.1, 6., s_[:len(a_)])); sheath.pos[:len(a_)] += (np.repeat(norm(np.gradient(C, axis=0)), k_, 0) * o_[:, None]).astype(F)
    out_ = sheath.nrm.copy(); own_ = smoothstep(.4, 9., s_); sheath.pos = (sheath.pos + out_ * (own_ * (.26 * N3.fbm(sheath.pos, .16, 2) + .07 * N3.fbm(sheath.pos + 40, .55, 2)))[:, None]).astype(F); sheath.normals(); sheath.nrm = sheath.nrm * np.sign((sheath.nrm * out_).sum(1).mean())     # (never quite round; lit as it bends, not as a straight pipe)
    bare = np.min([np.abs(s_ - q) for q in NODE], 0) < .55; nn_ = np.max([np.exp(-((s_ - q) / w) ** 2) for q, w in ((33, 6.5), (87, 7), (149, 7))], 0); thin_ = 1 - smoothstep(0., 3.2, s_)     # (its last layers are so thin that the fibre shows through: a change of tone, no step)
    sheath.set(col=np.where(bare[:, None], lerp(BLUE, PALE, .4), lerp(lerp(IVORY, lin('#d9c6b4'), (.45 * np.clip(.5 + .8 * N3.fbm(sheath.pos, .3, 2), 0, 1))[:, None]), lin('#c3cbd6'), .55 * thin_[:, None]) * (1 - .16 * nn_[:, None])), rough=np.where(bare, .46, .60), kind=np.stack([np.where(bare, 0., 1.), 0 * s_, 0 * s_, 0 * s_], 1))
    def egg(x, s, a, c, e, w, h):
        m = ball(3, 1.0); w = np.radians(w); P = m.pos * np.array([a, e, c]); n = norm(m.pos / np.array([a, e, c])); r_ = lambda v: np.stack([v[:, 0] * np.cos(w) - v[:, 2] * np.sin(w), v[:, 1], v[:, 0] * np.sin(w) + v[:, 2] * np.cos(w)], 1); return Mesh((r_(P) + np.array([x, h, s])).astype(F), m.idx, r_(n).astype(F))
    eggs = join([unroll_mesh(egg(x, s, a, c, e, w, float(dome(x, s)) + .15 + .1)) for x, s, a, c, e, w in SN]); eggs.set(col=np.tile(VIOLET, (len(eggs.pos), 1)), rough=np.full(len(eggs.pos), .55), kind=np.tile([2., 0, 0, 0], (len(eggs.pos), 1)))
    nerve = join([arms, hull, sheath, eggs])
    # the ground they stand on, for the light's sake
    def ground(G, step=2): x, s = gx[::step, ::step], gs[::step, ::step]; P = bend(x.ravel(), G[::step, ::step].ravel(), s.ravel()); m = Mesh(P.astype(F), quads(*x.shape)); m.nrm = m.normals() if callable(getattr(m, 'normals', None)) and m.nrm is None else m.nrm; return m
    gr = ground(H); up_ = gr.nrm[:, 1].mean() if gr.nrm is not None else 0; say('the ground looks', 'up' if up_ > 0 else 'down', gr.tris)
    if up_ < 0: gr = Mesh(gr.pos, gr.idx[:, ::-1], -gr.nrm)
    KEYL = norm(np.array([-.55, .75, .45], F))
    whole0 = ball(4, 1.0); q_ = whole0.pos.astype(float); r3 = 1 / (((np.abs(q_[:, 0] / 2.6) ** 2.7 + np.abs(q_[:, 2] / 1.55) ** 2.5) ** (3 / 2.6) + np.abs(q_[:, 1] / np.where(q_[:, 1] > 0, .95, .80)) ** 3 + 1e-9) ** (1 / 3)); body0 = Mesh((q_ * r3[:, None] + np.array([0, .825, 0])).astype(F), whole0.idx)
    sc = Scene([nerve, gr, body0]); bake(nerve, sc, KEYL, rays=48 if QUICK else 110, reach=3.0, soft=.25, thick=.7, eps=.02); even(nerve, 'ao', 1); even(nerve, 'key', 1)
    gf = ground(H, 1 if not QUICK else 2); gf = gf if gf.nrm[:, 1].mean() > 0 else Mesh(gf.pos, gf.idx[:, ::-1], -gf.nrm); bake(gf, sc, KEYL, rays=40 if QUICK else 80, reach=2.4, soft=.25, thick=.6, eps=.03); even(gf, 'ao', 2); even(gf, 'key', 2)
    stp = 1 if not QUICK else 2; AO = gf.at['ao'].reshape(gx[::stp, ::stp].shape); KY = gf.at['key'].reshape(AO.shape)
    if stp == 2: AO, KY = [map_coordinates(q, np.meshgrid(np.linspace(0, q.shape[0] - 1, len(GX)), np.linspace(0, q.shape[1] - 1, len(GS)), indexing='ij'), order=1) for q in (AO, KY)]
    # (the pictures of the height: every second place; H, the cap's height, open sky, the key light)
    P2 = lambda G: G[::2, ::2]; hraw = np.stack([P2(H), P2(CAP)], -1); lay8 = np.stack([P2(AO), P2(KY), np.clip(P2(nuc(gx, gs)) * .5 + .5, 0, 1), np.clip(P2(dome(gx, gs)) / HD, 0, 1)], -1)
    say('the outside', nerve.tris)

# ------------------------------------------------------------------------------- the cut: the swelling, the gap, the folds --
YH = lambda x: hh(H, x, np.zeros(np.shape(x))) - UP      # (how high the fibre's skin stands in the cut, the gutter in it; at s = 0 the bend is none but for the skin's own slope along x)
A0, C0, U0, D0, M0 = 2.60, 1.55, .95, .80, .825
def skin_under(x, z):     # the crests' level under the swelling, in G
    q = (np.abs(x / (A0 + .05)) ** 2.7 + np.abs(z / (C0 + .05)) ** 2.5) ** (3 / 2.6); return M0 - (D0 + .05) * np.maximum(1 - q, 1e-6) ** (1 / 3)
Rf = rng(7); FX_ = [0.]
for sg in (1, -1):
    x = 0.
    while True:
        x += sg * (.40 + .055 * Rf.normal() * (abs(x) > .1)); 
        if abs(x) > 2.32: break
        FX_.append(x)
FX_ = np.array(sorted(FX_)); LINES = []
def slit(x0, deep, lean, wob, w0, w1, seed):     # a fold: its middle line down from the gap, and how wide it is
    t = np.linspace(-.03, 1, 60); q = np.random.default_rng(seed); y0 = float(skin_under(x0, 0)); a, b = q.uniform(0, 6.3, 2); x = x0 + lean * np.maximum(t, 0) ** 1.4 * deep + wob * np.sin(t * 4.2 + a) * smoothstep(.05, .5, t) + .4 * wob * np.sin(t * 9 + b) * smoothstep(.1, .5, t); y = y0 - t * deep
    w = lerp(w0, w1, smoothstep(.16, .85, t)) * (1 + .16 * np.sin(t * 11 + b) * smoothstep(.2, .5, t)); return np.stack([x, y], 1), w
SL = []
for i, x0 in enumerate(FX_):
    far_ = abs(x0) / 2.3; deep = (.95 - .36 * far_ ** 2) * (1 + .13 * Rf.normal() * (abs(x0) > .1)); lean = .05 * x0 / 2.3 * 3 + .05 * Rf.normal() * (abs(x0) > .1); SL.append(slit(x0, deep, lean, .022, .0235, .040 + .012 * Rf.random(), 100 + i))
    if i % 4 == 2 and abs(x0) > .3:      # (here and there one parts in two)
        c, w = SL[-1]; k = 27; sg = 1 if Rf.random() > .5 else -1; t = np.linspace(0, 1, 30); SL.append((np.stack([c[k, 0] + sg * (.13 * t ** .8), c[k, 1] - .30 * deep * t], 1), lerp(.030, .046, t)))
def fat(c, w): return shapely.union_all([shapely.convex_hull(shapely.union(shapely.Point(*c[i]).buffer(w[i], 12), shapely.Point(*c[i + 1]).buffer(w[i + 1], 12))) for i in range(len(c) - 1)])
XE = 3.55; xs = np.linspace(-XE, XE, 900); ys = np.where(np.abs(xs) < A0 + .04, np.minimum(YH(xs), np.where(np.abs(xs) < A0 + .04, skin_under(xs, 0), 9)), YH(xs)); ys = gaussian_filter1d(ys, 2)
flesh = shapely.Polygon(np.r_[np.c_[xs, ys], [[XE, -1.75], [-XE, -1.75]]]); flesh = shapely.difference(flesh, shapely.union_all([fat(c, w) for c, w in SL])); flesh = max(shapely.get_parts(flesh), key=lambda p: p.area)
flesh = flesh.buffer(-.030, 10).buffer(.030, 10); flesh = max(shapely.get_parts(flesh), key=lambda p: p.area); ring_ = np.array(flesh.exterior.coords)[:-1]
# (the skin's own line, from left to right)
if shapely.LinearRing(ring_).is_ccw: ring_ = ring_[::-1]
i0 = np.argmin(np.hypot(ring_[:, 0] + XE, ring_[:, 1] - ys[0])); ring_ = np.roll(ring_, -i0, 0); i1 = np.argmin(np.hypot(ring_[:, 0] - XE, ring_[:, 1] - ys[-1])); LINE = ring_[:i1 + 1]
if LINE[0, 0] > 0: LINE = LINE[::-1]
def again(L, step):     # the same line with corners as far apart as step says
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(L, axis=0).T))]; f = np.linspace(0, d[-1], 40000); P = np.stack([np.interp(f, d, L[:, i]) for i in (0, 1)], 1); st = step(P); c = np.cumsum((f[1] - f[0]) / st); c -= c[0]; n = int(np.ceil(c[-1])); q = np.interp(np.linspace(0, c[-1], n + 1), c, f); return np.stack([np.interp(q, d, L[:, i]) for i in (0, 1)], 1), q
near = lambda P: np.hypot(P[:, 0] - .03, np.maximum(np.abs(P[:, 1]) - .03, 0)); stepf = lambda P: np.interp(near(P), [.10, .30, .7, 3.6], [.0045, .009, .022, .034])
LINE, LS = again(LINE, stepf); LS = LS - LS[np.argmin(np.hypot(LINE[:, 0] - .03, LINE[:, 1] + .03))]; NL = norm(np.stack([-np.gradient(LINE[:, 1], LS), np.gradient(LINE[:, 0], LS)], 1)); NL = np.stack([gaussian_filter1d(NL[:, i], 1.0) for i in (0, 1)], 1); NL = norm(NL)
under = np.where(np.abs(LINE[:, 0]) < A0 + .04, skin_under(LINE[:, 0], 0), YH(LINE[:, 0])); DEEP = np.maximum(under - LINE[:, 1], 0)
ZR = np.array([0, .004, .010, .018, .030, .046, .07, .105, .16, .24, .36, .54, .80, 1.10]); say('the skin in the cut:', len(LINE), 'corners', len(FX_), 'folds', 'long', (LS[-1] - LS[0]).round(1))
def bow(x, z): return .055 * (np.sin(z * 2.4 + x * 1.7) - np.sin(x * 1.7)) + .02 * (np.sin(z * 6.1 + x * 3.1) - np.sin(x * 3.1))
X_, Z_ = np.meshgrid(np.arange(len(LINE)), -ZR, indexing='ij'); lx, ly = LINE[X_, 0], LINE[X_, 1]; un = np.where(np.abs(lx) < A0, skin_under(np.clip(lx, -A0, A0), Z_) - skin_under(np.clip(lx, -A0, A0), 0), 0)
SP = np.stack([lx + bow(lx, Z_), ly + un, Z_], -1).reshape(-1, 3); q = quads(len(LINE), len(ZR)); skin = Mesh(SP.astype(F), q); sn_ = np.repeat(np.c_[NL, 0 * NL[:, :1]], len(ZR), 0)
if (np.cross(SP[q[:, 1]] - SP[q[:, 0]], SP[q[:, 2]] - SP[q[:, 0]]) * sn_[q[:, 0]]).sum() < 0: skin = Mesh(SP.astype(F), q[:, ::-1])
skin.nrm = sn_.astype(F); crest = 1 - smoothstep(.10, .26, DEEP)
# the swelling: outline by angle, rows back from the cut
ang = np.linspace(-np.pi / 2, 1.5 * np.pi, 6001); ca, sa = np.cos(ang), np.sin(ang); ec = np.where(sa > 0, 2 / 2.7, 2 / 3.115); OUT = np.stack([A0 * np.sign(ca) * np.abs(ca) ** ec, M0 + np.where(sa > 0, U0, D0) * np.sign(sa) * np.abs(sa) ** np.where(sa > 0, 2 / 2.5, 2 / 3.)], 1); OUT = np.stack([gaussian_filter1d(OUT[:, i], 8, mode='wrap') for i in (0, 1)], 1); OUT, OS = again(OUT, lambda P: np.interp(near(P), [.09, .30, .8, 3], [.006, .014, .05, .075]) * 1.0); OUT = OUT[:-1]; OS = OS[:-1]; no = len(OUT)
NO = norm(np.stack([(np.roll(OUT, -1, 0) - np.roll(OUT, 1, 0))[:, 1], -(np.roll(OUT, -1, 0) - np.roll(OUT, 1, 0))[:, 0]], 1)); OS = np.where(OS > OS[-1] / 2, OS - (OS[-1] + np.hypot(*(OUT[-1] - OUT[0]))), OS)
ZB = np.r_[ZR[:-3], [.50, .72, .94, 1.13, 1.29, 1.41, 1.49, 1.535, 1.55]]; SR = (1 - np.minimum(ZB / C0, 1) ** 2.5) ** (1 / 2.6)
def shell(sign, zb, sr): P = np.stack([np.r_[[OUT[:, 0] * k for k in sr]].T, np.r_[[M0 + (OUT[:, 1] - M0) * k for k in sr]].T, np.repeat(sign * zb[None], no, 0)], -1); return P
def shut(P, inward):     # a tube of rows, closed round
    n, m = P.shape[:2]; P2_ = np.concatenate([P, P[:1]]); q = quads(n + 1, m); k = Mesh(P2_.reshape(-1, 3).astype(F), q); nr = k.nrm; c = np.array([0, M0, 0]); s = ((P2_.reshape(-1, 3) - c) * nr).sum()
    if (s > 0) == inward: k = Mesh(k.pos, k.idx[:, ::-1])
    nr = k.nrm.reshape(n + 1, m, 3); e = norm(nr[0] + nr[-1]); nr[0] = nr[-1] = e; k.nrm = nr.reshape(-1, 3); return k
back = shut(shell(-1, ZB, SR), True); ZL = np.linspace(0, C0, 22); lid = shut(shell(1, ZL, (1 - (ZL / C0) ** 2.5).clip(0) ** (1 / 2.6)), False); say('the swelling', back.tris, 'its lid', lid.tris)
back.at['s'] = np.repeat(np.r_[OS, OS[0]], len(ZB)); 
# the face of the flesh: corners along the skin's line and between
mids_ = np.array([.03, -.03]); pts = [LINE - NL * .0006]; g = []
for st, box in ((.012, (-.34, .42, -.42, .02)), (.045, (-1.2, 1.2, -1.75, .1)), (.075, (-XE, XE, -1.75, 1.0))):
    a, b = np.arange(box[0], box[1] + st / 2, st), np.arange(box[2], box[3] + st / 2, st * .87); q = np.stack(np.meshgrid(a, b, indexing='ij'), -1).reshape(-1, 2); q[:, 0] += (np.round((q[:, 1] - box[2]) / (st * .87)) % 2) * st / 2; g.append(q)
g[1] = g[1][~((g[1][:, 0] > -.35) & (g[1][:, 0] < .43) & (g[1][:, 1] > -.43))]; g[2] = g[2][~((np.abs(g[2][:, 0]) < 1.22))]; g = np.concatenate(g); shapely.prepare(flesh); ok = shapely.contains_xy(flesh, g[:, 0], g[:, 1]); g = g[ok]; dl, _ = cKDTree(LINE).query(g); g = g[dl > np.interp(near(g), [.1, .5, 3], [.006, .018, .03])]
rim_ = np.array([[x, -1.75] for x in np.linspace(-XE, XE, 60)] + [[-XE, y] for y in np.linspace(-1.75, ys[0], 24)[1:-1]] + [[XE, y] for y in np.linspace(-1.75, ys[-1], 24)[1:-1]]); V = np.concatenate([LINE, g, rim_]); T = Delaunay(V).simplices; c = V[T].mean(1); T = T[shapely.contains_xy(flesh.buffer(.0004), c[:, 0], c[:, 1])]
e1, e2 = V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]; cr = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]; T[cr < 0] = T[cr < 0][:, ::-1]; T = T[np.abs(cr) > 1e-9]; dl, li = cKDTree(LINE).query(V); face = Mesh(np.c_[V, 0 * V[:, :1]].astype(F), T, np.tile(np.array([0, 0, 1], F), (len(V), 1))); face.at['d'] = dl; say('the face', face.tris)
area = float(np.abs(cr).sum() / 2); say('its flesh', round(area, 2), 'of', round(flesh.area, 2), 'um2')

# ------------------------------------------------------------------------------- what the cut swelling holds --
def inside0(P, m=0.): x, y, z = P[..., 0], P[..., 1] - M0, P[..., 2]; q = (np.abs(x / (A0 - m)) ** 2.7 + np.abs(z / (C0 - m)) ** 2.5) ** (3 / 2.6); return q + np.abs(y / np.where(y > 0, U0 - m, D0 - m)) ** 3 < 1
bot0 = lambda x, z: M0 - D0 * np.maximum(1 - (np.abs(x / A0) ** 2.7 + np.abs(z / C0) ** 2.5) ** (3 / 2.6), 0) ** (1 / 3)
MITO = [([(-1.95, .98, -.10), (-1.3, 1.28, -.06), (-.55, 1.30, -.12)], .165), ([(.35, 1.38, -.05), (.95, 1.22, -.10), (1.55, 1.20, -.04)], .155), ([(1.75, .74, -.06), (2.08, .86, -.16), (2.22, 1.12, -.30)], .135), ([(-.95, .92, -.48), (-.1, 1.04, -.58), (.75, .92, -.50)], .165), ([(-2.1, .58, -.36), (-1.55, .70, -.52), (-1.0, .56, -.66)], .15), ([(1.0, .72, -.62), (1.6, .62, -.72), (2.0, .7, -.6)], .15), ([(-.2, 1.46, -.62), (.6, 1.5, -.72), (1.2, 1.4, -.8)], .15)]
def mito(P, r, sides, seed):     # a power station; what would stand before the cut is pressed on to it: its cut face
    C = curve(P, 26); t = np.linspace(0, 1, 26); q = np.random.default_rng(seed); w = r * (1 + .10 * np.sin(t * 5 + q.uniform(0, 6)) + .05 * np.sin(t * 13 + q.uniform(0, 6))); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = d[-1]; e = np.concatenate([-np.array([1, .97, .87, .7, .4])[:, None] * r, np.zeros((0, 1))]); C = np.concatenate([C[0] + e * (C[1] - C[0]) / np.linalg.norm(C[1] - C[0]), C, C[-1] - e[::-1] * (C[-1] - C[-2]) / np.linalg.norm(C[-1] - C[-2])]); w = np.r_[r * np.sqrt(1 - np.array([1, .97, .87, .7, .4]) ** 2) + 1e-4, w, (r * np.sqrt(1 - np.array([1, .97, .87, .7, .4]) ** 2) + 1e-4)[::-1]]; d = np.r_[-np.array([1, .97, .87, .7, .4]) * r, d, L + np.array([.4, .7, .87, .97, 1]) * r]
    m = tube(C.astype(F), w.astype(F), sides, caps=True); n = len(C); own = np.r_[np.repeat(np.arange(n), sides), 0, n - 1]; T_ = norm(np.gradient(C, axis=0)); side = np.stack([-T_[:, 1], T_[:, 0]], 1); side = side / np.maximum(np.linalg.norm(side, axis=1, keepdims=True), 1e-6); ac = ((m.pos[:, :2] - C[own, :2]) * side[own]).sum(1); cut = m.pos[:, 2] > 0; zc = np.sqrt(np.maximum(w ** 2 - C[:, 2] ** 2, 1e-8)); m.set(loc=np.stack([d[own], ac, zc[own], np.where(cut, 1., 0.)], 1)); m.pos[cut, 2] = 0; m.nrm[cut] = [0, 0, 1]; return m
mitos = join([mito(P, r, 20, i) for i, (P, r) in enumerate(MITO)])
qt = np.random.default_rng(3); THR = []
for i in range(17):
    big = i < 7; o = qt.normal(0, 1, 3) * [.10, .15, .09]; P = [(-2.32, 1.10, -.62), (-1.7, 1.02 + .5 * o[1], -.40), (-.8, 1.02 + o[1], -.32), (0., .98 + 1.5 * o[1], -.36), (.9 + o[0], .95 + 2.0 * o[1], -.34)][:5 if i % 3 else 4]; C = curve([np.array(p) + o * (.35 if k == 0 else 1.) for k, p in enumerate(P)], 34); C[:, 2] = np.minimum(C[:, 2], -.03); m = tube(C.astype(F), .0125 if big else .0055, 6 if big else 4, caps=True); m.set(loc=np.stack([np.r_[np.repeat(np.linspace(0, 3, 34), 6 if big else 4), 0, 3], 0 * m.pos[:, 0], 0 * m.pos[:, 0], np.full(len(m.pos), 2. if big else 3.)], 1)); THR.append(m)
threads = join(THR)
# the bags: thickest over the gap, and at the release bars
FAT_, RB = .0046, .0247; I0 = int(np.argmin(np.abs(FX_))); BAR = [float(FX_[i]) for i in range(len(FX_)) if (i - I0) % 2 == 0]; say('release bars at', np.round(BAR, 2).tolist()); LIFT_ = .025 + FAT_ + RB
DOCK = [(b + sd * .0362, float(bot0(b + sd * .0362, z)) + FAT_ + RB, z) for b in BAR for z in (-.003, -.0565, -.110, -.1635, -.217) for sd in (-1, 1) if not (abs(b) > .1 and z < -.12)]
class Near:     # so many balls that none touches another
    def __init__(s, cell): s.c = cell; s.g = {}
    def free(s, p, d):
        k = tuple(np.floor(p / s.c).astype(int)); m = int(np.ceil(d / s.c))
        for a in range(-m, m + 1):
            for b in range(-m, m + 1):
                for c in range(-m, m + 1):
                    for q in s.g.get((k[0] + a, k[1] + b, k[2] + c), ()):
                        if (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 < d * d: return False
        return True
    def put(s, p): s.g.setdefault(tuple(np.floor(np.asarray(p) / s.c).astype(int)), []).append(tuple(p))
grid = Near(.055); BAG = [];
for p in DOCK: grid.put(p); BAG.append(p)
mc = np.concatenate([curve(P, 40) for P, r in MITO]); mr = np.repeat([r for P, r in MITO], 40); mt = cKDTree(mc); tt = cKDTree(np.concatenate([m.pos[::3] for m in THR])); qb = np.random.default_rng(9)
def bags(n, lo, hi, dens, most=99999):
    c = 0
    for k in range(n):
        p = lo + (hi - lo) * qb.random(3); 
        if not inside0(p, .042): continue
        yb = p[1] - float(bot0(p[0], p[2])); az = min(np.hypot(p[0] - b, max(yb - .1, 0)) for b in BAR)
        if yb < FAT_ + RB + .012 or qb.random() > dens(yb, az, -p[2]): continue
        dm, im = mt.query(p)
        if dm < mr[im] + .032 or tt.query(p)[0] < .036 or not grid.free(p, .0515): continue
        grid.put(p); BAG.append(tuple(p)); c += 1
        if c >= most: break
bags(9000, np.array([-.42, .055, -.34]), np.array([.46, .62, .004]), lambda y, a, z: 1.0 * np.exp(-(a / .17) ** 2) * np.exp(-max(y - .10, 0) / .16))
bags(90000 if not QUICK else 40000, np.array([-2.5, .05, -.55]), np.array([2.5, 1.75, .004]), lambda y, a, z: (.03 + .50 * np.exp(-y / .20) * smoothstep(1.1, .3, y + 0) + .9 * np.exp(-(a / .20) ** 2)) * (1 - .55 * z / .55))
BAG = np.array(BAG); say('bags', len(BAG), 'of them cut', int((BAG[:, 2] > -.019).sum()))
bt = cKDTree(BAG); crowd_ = np.array([len(q) for q in bt.query_ball_point(BAG + [0, .03, .05], .11)]); bsh = np.clip(1.05 - .045 * crowd_ - .35 * smoothstep(.1, .55, -BAG[:, 2]), .28, 1)

# ------------------------------------------------------------------------------- the rods' picture, and that of the flesh under the ending --
INK = dict(dark=(.265, .056, .074), mid=(.375, .110, .130), pale=(.560, .355, .368), disc=(.062, .014, .080), line=(.130, .020, .062), store=(.225, .290, .232), power=((.092, .046, .042), (.188, .102, .080)), fold=(.350, .225, .165)); INK = {k: np.array(v, F) for k, v in INK.items()}; SARC = 2.6
class Loop:     # noise that repeats after a width and a height (um), so many swells across
    def __init__(s, seed, w, h, nx, ny): g = np.random.default_rng(seed).normal(0, 1, (ny, nx)); g = gaussian_filter(g, .8, mode='wrap'); s.g = g / g.std(); s.w, s.h = w, h
    def __call__(s, x, y): ny, nx = s.g.shape; return map_coordinates(s.g, [np.mod(y / s.h, 1) * ny, np.mod(x / s.w, 1) * nx], order=1, mode='grid-wrap').astype(F)
TW, TH_ = 6 * SARC, 7.8; NR = 7     # (the tile: six pulling pieces long, seven rods high)
w1, w2, w3, w4 = Loop(11, TW, TH_, 26, 22), Loop(12, TW, TH_, 60, 480), Loop(13, TW, TH_, 420, 240), Loop(14, TW, TH_, 120, 90)
def rods(x, y, px):
    y2 = y + .10 * w1(x, y); k = y2 / (TH_ / NR); i = np.floor(k); f = k - i; h1 = np.random.default_rng(77).random(NR); h2 = np.random.default_rng(78).random(NR); im = np.mod(i, NR).astype(int); r = np.abs(f - .5) * 2     # (0 in the rod's middle, 1 between two)
    s = np.mod(x / SARC + .055 * (h1[im] - .5) * 2 + .012 * w4(x, y), 1); c = np.abs(s - .5) * 2     # (0 at the middle line, 1 at the disc)
    e = max(px / SARC * 2, .02); A = smoothstep(.62 + e, .62 - e, c); fl = np.clip(.5 + .22 * w2(x, y), 0, 1); col = lerp(INK['pale'], INK['dark'], (A * (.93 + .10 * fl))[..., None]); H_ = smoothstep(.10 + e, .10 - e, c); col = lerp(col, INK['mid'], (H_ * .55)[..., None]); col = lerp(col, INK['line'], (smoothstep(.022 + e, .022 - e, c) * .6)[..., None]); col = lerp(col, INK['disc'], (smoothstep(.955 - e, .955 + e, c + .006 * w3(x, y)) * .88)[..., None])
    col = col * (.72 + .56 * fl[..., None]) * (.90 + .20 * h2[im][..., None]); g = smoothstep(.80, 1.0, r); up = np.clip((f - .5) * 2, -1, 1); col = col * (1.04 - .40 * r ** 2.2 + .26 * up * r ** 1.5 + .10 * np.exp(-((up - .35) / .22) ** 2))[..., None]     # (round as a rod: its upper side catches the light)
    # (what lies between two rods: the store's thin net, a tube with a sac at each side where the bands meet, power stations in pairs beside the discs)
    st = smoothstep(.84, .95, r + .03 * w4(x, y)); col = lerp(col, INK['store'] * (.55 + .5 * np.clip(.5 + .5 * w3(x, y), 0, 1))[..., None], (st * .82)[..., None]); tri = np.exp(-((c - .64) / .045) ** 2) * smoothstep(.80, .92, r); col = lerp(col, np.array([.62, .55, .40], F), (tri * .75)[..., None])
    b = np.round(k); d9 = (k - b) * TH_ / NR; ib = np.mod(b, NR).astype(int); u = np.mod(x / SARC + .5, 1) - .5; j = np.floor(x / SARC + .5) % 6; rr = np.random.default_rng(79).random((NR, 6, 2)); jj = j.astype(int)
    for sd in (0, 1):
        q = rr[ib, jj, sd]; cx = (sd * 2 - 1) * (.105 + .03 * q); a, b_ = .20 + .09 * q, .115 + .05 * q; dx = (u - cx) * SARC; e_ = np.hypot(dx / a, d9 / b_); m = smoothstep(1.06, .94, e_) * (q > .22); fo = np.clip(.5 + .8 * np.sin(dx * 95 + 3 * np.sin(d9 * 30 + 6 * q)), 0, 1); mc_ = lerp(INK['power'][0], INK['power'][1], np.clip(1 - e_, 0, 1)[..., None]) * 1.5; mc_ = lerp(mc_, INK['fold'], (fo * .7 * smoothstep(.9, .7, e_))[..., None]); mc_ = lerp(mc_, INK['fold'] * 1.25, (smoothstep(.10, .03, np.abs(e_ - .93)))[..., None]); col = lerp(col, mc_ * (1 + .25 * np.clip(d9 / b_, -1, 1))[..., None], m[..., None])
    return np.clip(col, 0, 1)
def webp(C, q): b = io.BytesIO(); Image.fromarray((255 * np.where(C <= .0031308, C * 12.92, 1.055 * np.maximum(C, 1e-9) ** (1 / 2.4) - .055)).clip(0, 255).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
TX, TY = (1536, 768) if not QUICK else (768, 384); px_ = TW / TX; tx, ty = np.meshgrid((np.arange(TX) + .5) * px_, (np.arange(TY) + .5) / TY * TH_, indexing='xy'); PL_R = rods(tx, ty, px_)
# (the flesh under the ending: x from -8, y from .9 down; the same rods below, so that no edge shows)
SX, SY = (2048, 1024) if not QUICK else (1024, 512); W_, H_0 = 16., 8.; sx, sy = np.meshgrid(-8 + (np.arange(SX) + .5) / SX * W_, .9 - (np.arange(SY) + .5) / SY * H_0, indexing='xy'); PL_S = rods(sx, sy, W_ / SX)
top9 = np.interp(sx[0], GX, YH(GX)); edge = -1.95 + .30 * n1(sx[0], 0 * sx[0], .5) + .10 * n2(sx[0], 0 * sx[0] + 3, 1.7); edge = lerp(edge, top9 - .12, smoothstep(3.6, 7.8, np.abs(sx[0] - .3))); so = smoothstep(-.10, .10, sy - edge[None] + .05 * n3(sx, sy, 2.2)); g1, g2, g3 = Loop(21, W_, H_0, 90, 45), Loop(22, W_, H_0, 500, 250), Loop(23, W_, H_0, 34, 17)
gel = np.array([.455, .215, .190], F) * (1 + .09 * g1(sx, sy) + .06 * g3(sx, sy))[..., None]; gr_ = np.clip(g2(sx, sy) - .9, 0, 1.4); gel = gel * (1 - .30 * gr_)[..., None]; th = np.abs(n2(sx, sy, 1.9)); gel = lerp(gel, np.array([.62, .40, .33], F), (.45 * smoothstep(.10, .0, th) * smoothstep(.2, 1.1, n3(sx, sy, .7)))[..., None])     # (grains, and the sheets of its workshop)
PL_S = lerp(PL_S, gel, so[..., None]); pr = np.random.default_rng(31); got = []
NU = [(3.05, -1.22, 1.75, .50, -4), (-4.45, -.72, 1.6, .47, 10)]     # (nuclei the cut goes through: middle, half axes, how they lie)
def put(cx, cy, a, b, w, kind, q):
    w = np.radians(w); i0, i1 = int((cx - a * 1.15 + 8) / W_ * SX), int((cx + a * 1.15 + 8) / W_ * SX); m_ = max(a * abs(np.sin(w)), b) * 1.35 + b * .2; j0, j1 = int((.9 - cy - m_) / H_0 * SY), int((.9 - cy + m_) / H_0 * SY); j0, j1, i0, i1 = max(j0, 0), min(j1, SY), max(i0, 0), min(i1, SX); x, y = sx[j0:j1, i0:i1] - cx, sy[j0:j1, i0:i1] - cy; u, v = x * np.cos(w) + y * np.sin(w), y * np.cos(w) - x * np.sin(w); bend_ = .12 * b * np.sin(u / a * 2.2 + q * 6); an = np.arctan2(v / b, u / a); e = np.hypot(u / a, (v - bend_) / b) * (1 + .045 * np.sin(an * 3 + q * 9) + .03 * np.sin(an * 5 + q * 17)); px = W_ / SX; C = PL_S[j0:j1, i0:i1]; ew = px / b
    if kind:     # a nucleus: two skins, a pale inside, dense clumps along the wall
        n_ = Noise(int(q * 90)); P = np.stack([u, v, 0 * u], -1).astype(F); cl = n_.fbm(P, 3.1, 3); wall = smoothstep(.70, .98, e); den = smoothstep(.05, .30, cl + .55 * wall - .12); c_ = lerp(np.array([.330, .235, .420], F), np.array([.120, .062, .200], F), den[..., None]); nl_ = smoothstep(.16, .12, np.hypot((u - .35 * a) / 1.6, v + .1 * b)); c_ = lerp(c_, np.array([.095, .035, .120], F), nl_[..., None]); sk = smoothstep(.055 / b * .5, .012 / b, np.abs(e - .985)); c_ = lerp(c_, np.array([.62, .50, .66], F), (.75 * sk)[..., None])
    else:
        f = u * 62 + 2.4 * np.sin(v * 22 + q * 6) + 1.2 * np.sin(u * 17 + q * 3); fo = np.clip(.5 + .9 * np.sin(f), 0, 1) * smoothstep(-1.0, .3, np.sin(v / b * 2.6 + np.floor(f / np.pi) * 2.4) + .55); c_ = lerp(INK['power'][0] * 1.7, INK['power'][1] * 1.55, np.clip(1.1 - e, 0, 1)[..., None]); c_ = lerp(c_, INK['fold'] * 1.05, (.80 * fo * smoothstep(.90, .76, e))[..., None]); c_ = lerp(c_, INK['fold'] * 1.45, (.9 * smoothstep(.026 / b, .008 / b, np.abs(e - .94)))[..., None])
    sh_ = smoothstep(1.22, 1.0, np.hypot(u / a, (v - bend_ + .10 * b) / b)); C = C * (1 - .30 * sh_)[..., None]; PL_S[j0:j1, i0:i1] = lerp(C, c_ * (1 + .16 * np.clip(v / b, -1, 1))[..., None], smoothstep(1 + ew, 1 - ew, e)[..., None])
for x, y, a, b, w in NU: put(x, y, a, b, w, 1, pr.random()); got.append((x, y, a, b))
shapely.prepare(flesh); big_ = flesh.buffer(-.10)
for k in range(5000):
    x, y = pr.uniform(-7, 7), pr.uniform(-2.3, .5); a, b = pr.uniform(.18, .46), pr.uniform(.095, .15); ed = np.interp(x, sx[0], edge)
    if y < ed - .15 or y > np.interp(x, GX, YH(GX)) - .30 or len(got) > 62: continue
    if abs(x) < 2.6 and y > -1.02 and pr.random() > .02: continue
    if any((x - p[0]) ** 2 / (a + p[2] + .06) ** 2 + (y - p[1]) ** 2 / (b + p[3] + .07) ** 2 < 1 for p in got): continue
    if abs(x) < 3.3 and y - b > -1.7 and not big_.contains(shapely.Point(x, y).buffer(b)): continue
    put(x, y, a, b, pr.normal(0, 16), 0, pr.random()); got.append((x, y, a, b))
PL_S = np.clip(PL_S, 0, 1); say('power stations in the flesh', len(got) - len(NU))

# ------------------------------------------------------------------------------- at the gap: channels, felt, the small things of both cells (nanometres from here on) --
qn = np.random.default_rng(17); nmL, nmS = LINE * 1e3, LS * 1e3; HERO = np.array([63.5, 0.]); REC = []; ih = int(np.argmin(np.abs(nmL[:, 0] - HERO[0]) + 9 * (DEEP > .03))); s0_ = nmS[ih]; STEP = 11.2
def on(sv): return np.interp(sv, nmS, nmL[:, 0]), np.interp(sv, nmS, nmL[:, 1]), np.interp(sv, nmS, NL[:, 0]), np.interp(sv, nmS, NL[:, 1]), np.interp(sv, nmS, DEEP)
for j in range(17):
    z = -4.6 - j * STEP * .90; o = .5 * (j % 2)
    for k in range(-60, 60):
        sv = s0_ + (k + o) * STEP + (np.sign(k + o) * 1.9 * np.exp(-abs(k + o) / 1.5) if j < 2 else 0); x, y, a, b, d = on(sv); own = j == 0 and k == 0
        if abs(x - 30) > 420 or d > (.105 + .05 * qn.random()) or (not own and qn.random() < .05 + .5 * smoothstep(.06, .14, d)): continue
        w = 0 if own else 1; jx = qn.normal(0, .55 * w, 2); REC.append([x + b * jx[0] + a * 0, y - a * jx[0], z + jx[1] * .8, np.arctan2(-a, b), qn.uniform(0, 6.283) if not own else .32, 1. if own else 0., d, np.clip(1 - j / 15, 0, 1)])
REC = np.array(REC); say('channels', len(REC), 'the one at', REC[REC[:, 5] > 0][0].round(2).tolist())
ONE = REC[REC[:, 5] > 0][0]; BAGX = .0362 * 1e3
def wig(p, q, n, amp, seed): g = np.random.default_rng(seed); t = np.linspace(0, 1, n)[:, None]; e = gaussian_filter1d(g.normal(0, 1, (n, 3)), 1.6, axis=0) * amp * np.sin(np.pi * t) ** .5; return p + (q - p) * t + e
# the felt in the middle of the gap: a loose net; under the bag that opens it leaves a way
FE = []; ku = 0; ROPE = []
def rope(c, r, tone, to): ROPE.append((np.asarray(c, F), float(r), float(tone))); to.append(ROPE[-1])     # (a thread: its middle line, how thick, its kind and tone)
while len(FE) < 120 and ku < 4000:
    ku += 1; a = np.array([qn.uniform(-330, 390), qn.normal(1, 4.5), -qn.random() ** 1.5 * 150 - 2]); w = qn.uniform(0, 6.283); L = qn.uniform(28, 75); b = a + np.array([np.cos(w) * L, qn.normal(0, 5), np.sin(w) * L * .8]); b[2] = min(b[2], -2); b[1] = np.clip(b[1], -9, 12); c = wig(a, b, 11, 5.5, ku); 
    if (np.hypot(c[:, 0] - 48, c[:, 2] * .7) < 31).any(): continue
    c[:, 1] = np.clip(c[:, 1] + np.interp(c[:, 0], nmL[:, 0][np.argsort(nmL[:, 0])], (under * 1e3)[np.argsort(nmL[:, 0])]) + 25, -14, 60); rope(c, qn.uniform(.75, 1.25), qn.random(), FE)
for b in range(3):     # (and down the middle of the folds it hangs on)
    x0 = float(FX_[I0 + b - 1]) * 1e3; c0, w0 = SL[[i for i, q in enumerate(SL) if abs(q[0][0, 0] * 1e3 - x0) < 1][0]]
    for k in range(9): t0 = qn.integers(2, 12); t = np.arange(t0, 40, 3); c = np.c_[c0[t] * 1e3, np.full(len(t), -qn.random() * 60 - 3)] + gaussian_filter1d(qn.normal(0, 1, (len(t), 3)), 1.2, axis=0) * 6; rope(c, qn.uniform(.8, 1.3), qn.random(), FE)
# the threads in the two cells: actin under the crests and between the bags, short ties from bag to bag and from the bar to its bags
BN = BAG * 1e3; TI = []; kn = cKDTree(BN); nearb = np.where((np.abs(BN[:, 0] - 30) < 330) & (BN[:, 1] < 330) & (BN[:, 2] > -120))[0]
for i in nearb:
    for j in kn.query(BN[i], 5)[1][1:]:
        L = np.linalg.norm(BN[i] - BN[j])
        if j > i and 51 < L < 92 and qn.random() < .42 and BN[i][2] + BN[j][2] < -10: u = (BN[j] - BN[i]) / L; rope(wig(BN[i] + u * 24, BN[j] - u * 24, 8, 1.8, i * 7 + j), 1.15, 2 + qn.random(), TI)
prep_ = shapely.Polygon(np.array(flesh.exterior.coords) * 1e3).buffer(-9); shapely.prepare(prep_)
for k in range(170):
    a = np.array([qn.uniform(-330, 390), qn.uniform(-330, -38), -qn.random() * 62 - 6]); w = qn.normal(0, .5) if qn.random() < .6 else qn.uniform(0, 3.14); L = qn.uniform(45, 130); b = a + np.array([np.cos(w), np.sin(w) * .9, qn.normal(0, .15)]) * L; b[2] = min(b[2], -5); c = wig(a, b, 14, 5, 900 + k)
    if not shapely.contains_xy(prep_, c[:, 0], c[:, 1]).all(): continue
    rope(c, 2.9 if k % 3 == 0 else 1.5, (4 if k % 3 == 0 else 6) + qn.random(), TI)
say('felt', len(FE), 'threads', len(TI))
# small balls: the proteins of both sides, each a clump of a few; kind 0 the flesh's, 1 under the channels, 2 the ending's, 3 the bar, 4 the felt's enzyme
PB = []
def clump(p, n, R_, r, kind, sq=(1, 1, 1)):
    t = qn.random()
    for k in range(n): u = qn.normal(0, 1, 3); u /= np.linalg.norm(u); q = p + u * R_ * qn.random() ** .4 * np.array(sq); PB.append([*q, r * qn.uniform(.8, 1.2), kind + .98 * t])
for k in range(1500):
    p = np.array([qn.uniform(-330, 390), qn.uniform(-345, -34), -qn.random() ** 1.2 * 74 - 3]); d = -p[1] - 25
    if not prep_.contains(shapely.Point(p[0], p[1])) or qn.random() > (.06 + .94 * np.exp(-d / 80)) * smoothstep(1., .5, abs(p[0] - 40) / 370): continue
    clump(p, qn.integers(3, 8), qn.uniform(2.0, 4.6), qn.uniform(1.5, 2.3), 0)
for r in REC[(np.abs(REC[:, 0] - 40) < 260) & (REC[:, 2] > -80)]:
    n = np.array([-np.sin(r[3]), np.cos(r[3]), 0]); 
    if r[5] == 0: clump(r[:3] - n * 12.4, 4, 2.2, 1.9, 1, (1.3, .6, 1.3))
for k in range(1500):
    p = np.array([qn.uniform(-330, 390), 32 + 330 * qn.random() ** 1.4, -qn.random() ** 1.1 * 95 - 3])
    if kn.query(p)[0] < 30.5 or qn.random() > .5 * smoothstep(1., .5, abs(p[0] - 40) / 370) * smoothstep(1., .5, (p[1] - 32) / 330): continue
    clump(p, qn.integers(3, 7), qn.uniform(1.8, 4.0), qn.uniform(1.4, 2.2), 2)
for b in BAR[1:4]:
    b *= 1e3; yb = float(bot0(b / 1e3, 0)) * 1e3 + 4.8
    for k in range(150 if b == 0 else 40): z = -qn.random() * (235 if b == 0 else 70) - 2; PB.append([b + qn.normal(0, 4.2), yb + 1.5 + abs(qn.normal(0, 7.0)), z, qn.uniform(2.0, 3.2), 3 + .98 * qn.random()])
    for z in np.arange(-6, -230 if b == 0 else -70, -17.):
        for sd in (-1, 1):
            for t in np.linspace(.2, 1, 4): PB.append([b + sd * (4 + 9.5 * t), yb + 9 + 5 * t + qn.normal(0, .5), z + qn.normal(0, .8), 1.7, 3 + .98 * qn.random()])
for m in FE[::7]:
    c = m[0][len(m[0]) // 2]
    if np.hypot(c[0] - 48, c[2] * .7) > 38: clump(c, 9, 3.4, 1.9, 4)
PB = np.array(PB); ok = PB[:, 2] < -.6; PB = PB[ok]; pt = cKDTree(PB[:, :3]); cnt = np.array([len(q) for q in pt.query_ball_point(PB[:, :3] + [0, 2.5, 3.5], 6.5)]); psh = np.clip(1.08 - .035 * cnt, .35, 1); say('small balls', len(PB))

# ------------------------------------------------------------------------------- the light, and the file --
if not CUT:
    S1 = Scene([skin, back]); bake(skin, S1, norm(np.array([-.35, .55, .75], F)), rays=60, reach=.30, soft=.3, thick=.05, eps=.0012); bake(back, S1, norm(np.array([-.35, .55, .75], F)), rays=48, reach=1.6, soft=.3, thick=.1, eps=.003)
    S2 = Scene([mitos, threads, back]); bake(mitos, S2, norm(np.array([-.35, .55, .75], F)), rays=48, reach=.35, soft=.3, thick=.06, eps=.002); bake(threads, S2, norm(np.array([-.35, .55, .75], F)), rays=24, reach=.3, soft=.3, thick=.06, eps=.002)
    u8 = lambda v: (np.clip(v, 0, 1) * 255 + .5).astype(np.uint8); i16 = lambda v, k: np.clip(np.round(np.asarray(v) * k), -32767, 32767).astype(np.int16)
    # (the sheets of the cut go as their lines and rows, a dozen numbers a corner less: the set lays them out)
    sk2 = lambda m: u8(np.stack([m.at['ao'], m.at['key']], 1)).ravel()
    inside_ = join([mitos, threads]); inside_.set(uv=np.stack([np.clip(inside_.at['loc'][:, 0] / 4, 0, 1), np.clip(inside_.at['loc'][:, 1] * 2 + .5, 0, 1)], 1), kind=np.stack([inside_.at['loc'][:, 3], np.clip(inside_.at['loc'][:, 2] * 1000, 0, 255), 0 * inside_.at['ao'], 0 * inside_.at['ao']], 1), col=np.where(inside_.at['loc'][:, 3:4] < 1.5, INK['power'][1] * 1.5, lin('#b9c3e6')), rough=np.full(len(inside_.pos), .5))
    # the channel itself: packages/muscle's, made from the measured human ones (Protein Data Bank 10VS shut, 10VW open; CC0), open, with each corner's way back to where it is while shut
    def giver(name, k, shift):
        with gzip.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../muscle/data/gap.bin')) as f: d = f.read()
        n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = (8 + n + 3) // 4 * 4; T_ = {'u8': 'u1', 's8': 'i1', 'u16': '<u2', 's16': '<i2', 'u32': '<u4', 'f32': '<f4'}; A = lambda a: np.frombuffer(d, T_[a[2]], a[1], b + a[0]); m = h['meshes'][name][k]
        P = A(m['arrays']['position']).reshape(-1, 3) / 65535 * np.array(m['box'][1]) + np.array(m['box'][0]); o = Mesh(P.astype(F), A(m['arrays']['index']).reshape(-1, 3).astype(int)); c = A(m['arrays']['aCol']).reshape(-1, 4) / 255; q = A(m['arrays']['aBake']).reshape(-1, 4) / 255
        o.set(col=c[:, :3] ** 2, rough=c[:, 3], ao=q[:, 0], key=q[:, 1], thin=1 - q[:, 2]); sh = A(h['arrays'][shift]).reshape(len(P), -1)[:, :3].astype(int) + 128 if shift else np.zeros((len(P), 3)); say(name, k, o.tris, 'moves', None if not shift else np.abs(sh - 128).max()); o.set(kind=np.c_[sh, np.zeros(len(P))]); return o
    nerve.at.pop('sky', None); film(data_file(__file__, 'mu_end'), meshes={'nerve': nerve, 'inside': inside_, **{f'rec{k}': giver('channel', k, f'shift{k}') for k in (0, 1, 2)}, 'hero': giver('hero', 0, 'shiftHero'), 'ach': giver('ach', 0, None)},
        arrays={'h': np.clip((hraw + 1) * 12000, 0, 65535).astype(np.uint16), 'hs': u8(lay8), 'base': np.clip(BASE * 1500, 0, 65535).astype(np.uint16), 'line': i16(LINE, 8000), 'ln': i16(NL, 32767), 'ls': i16(LS, 2000), 'deep': i16(DEEP, 20000), 'under': i16(under, 8000), 'skin': sk2(skin), 'out': i16(OUT, 8000), 'on': i16(NO, 32767), 'os': i16(OS, 4000), 'back': sk2(back), 'fp': i16(V, 8000), 'fd': u8(dl / .25), 'fi': T.astype(np.uint16),
            'bag': i16(BAG, 10000), 'bs': u8(bsh), 'rec': i16(np.c_[REC[:, :3] * 60, REC[:, 3:5] * 5000, REC[:, 5:8] * 1000], 1), 'pb': i16(PB[:, :3], 70), 'pr': u8(PB[:, 3] / 5), 'pk': u8(PB[:, 4] / 5), 'ps': u8(psh), 'rope': i16(np.concatenate([r[0] for r in ROPE]), 60), 'rn': u8(np.array([len(r[0]) for r in ROPE]) / 255), 'rr': u8(np.array([r[1] for r in ROPE]) / 5), 'rt': u8(np.array([r[2] for r in ROPE]) / 10)},
        images={'rods': webp(PL_R, 84), 'sole': webp(PL_S, 86)},
        meta={'grid': [float(GX[0]), float(GX[-1]), float(GS[0]), float(GS[-1]), *P2(H).shape], 'base': [float(BX[0]), float(BX[-1]), *BASE.shape], 'R0': R0, 'up': UP, 'b0': round(b0, 5), 'at': AT, 'uv': [[float(v) for v in u] for u in UU], 'zr': ZR.tolist(), 'zb': ZB.tolist(), 'sr': SR.round(5).tolist(), 'mid': M0, 'c0': C0, 'edge': XE, 'folds': FX_.round(4).tolist(), 'bars': [round(b, 4) for b in BAR], 'one': [round(float(v), 3) for v in ONE], 'tile': [TW, TH_], 'sole': [-8., .9, W_, H_0], 'heads': [round(float(v), 3) for v in bend(-13.6, 3.5, -11.6)]})
