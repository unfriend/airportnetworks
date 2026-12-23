"""Four organs cut open, each with a painted cut that knows two states and when each place turns from the first into the second: python aged.py <data folder> [--hi] [--look <folder>].
Ovary: the white scars that old follicles leave; pituitary: the front lobe gives way to the back lobe and to fibrous walls; heart (a slice across both chambers): a scar in the left
chamber's wall; artery: a plaque that grows from the wall into the opening. The shares of the cut face are the study's own numbers for the ovary (1.4 % at 20, 11.89 % at 70) and the pituitary
(82.6 %, 67.9 %): solved for here, counted again in src/test-data.mjs. The heart's and the artery's sizes are drawn to be seen, not measured. No picture of a person was used.
The first state is a picture's left half, the second its right half; *_t: when (0 to 1; 255: never).
"""
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from kit import *
from paint import worley
from wall_pic import webp

OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '../../data'; HI = '--hi' in sys.argv; LOOK = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else None
N = 1536 if HI else 768; nz = Noise(21); nb = Noise(4); KEY = norm(np.array([-.45, .80, .62], F))
# what a cut meets: 0 air, 1 the ovary's stroma, 2 scar and fibrous tissue, 3 a follicle, 4 a yellow body, 5 blood, 6 fat, 7 the front lobe's gland, 8 the back lobe, 9 muscle
class Cut:
    def __init__(s, half): s.h = half; g = ((np.arange(N) + .5) / N * 2 - 1) * half; s.X, s.Y = (a.astype(F) for a in np.meshgrid(g, -g)); s.R = np.hypot(s.X, s.Y); s.A = np.arctan2(s.Y, s.X); s.P = np.stack([s.X, s.Y, np.zeros_like(s.X)], -1).reshape(-1, 3)
    def fb(s, f, k=0., n=3, x=None, y=None): p = np.stack([(s.X if x is None else x) , (s.Y if y is None else y), np.full_like(s.X, k)], -1).reshape(-1, 3); return nz.fbm(p.astype(F), f, n).reshape(N, N)
    def ln(s, fx, fy, k=0., w=.25, x=None, y=None): x = s.X if x is None else x; y = s.Y if y is None else y; a, b = s.fb(1.8, k + 1), s.fb(1.8, k + 5); p = np.stack([(x + w * a) * fx, (y + w * b) * fy, np.full_like(x, k)], -1).reshape(-1, 3); return np.clip(.5 + .9 * nz.fbm(p.astype(F), 1., 3).reshape(N, N), 0, 1)
    def wo(s, f, k=0, j=.85, w=.06, x=None, y=None, sy=1.): x = s.X if x is None else x; y = s.Y if y is None else y; a, b = s.fb(3., k + 2.), s.fb(3., k + 7.); p = np.stack([(x + w * a) * f, (y + w * b) * f * sy, np.full_like(x, .5 + k)], -1).reshape(-1, 3); d, e, v, r = worley(p.astype(F) * F([1, 1, .001]) + F([0, 0, .5 + k]), int(k * 7) + 3, j); return d.reshape(N, N), e.reshape(N, N), r.reshape(N, N)
    def new(s, h, e, z, k, d): return [np.broadcast_to(np.asarray(v, F), (N, N)).copy() for v in (h, e, z)] + [np.full((N, N), k, np.uint8), np.full((N, N), d, np.uint8)]
def put(I, m, h, e, z, k, d):
    """lays a texture over a picture where m (0 to 1) says; what it is changes at a half"""
    for a, v in zip(I, (h, e, z)): a[:] = a * (1 - m) + np.asarray(v, F) * m
    q = m > .5; I[3][q] = k; I[4][q] = d
S = lambda x, w=.006: np.clip(.5 - x / w, 0, 1)   # (inside where x < 0, its edge w wide)
def rank(field, where): o = np.full(field.shape, 9., F); v = field[where]; r = np.empty(len(v), F); r[np.argsort(v, kind='stable')] = np.arange(len(v)); o[where] = r; return o   # (how many come before it)
OBJ = {}; INFO = {}

# ------------------------------------------------------------------ ovary --
def ovary3(P): q = P / F([1.25, .88, .82]); l = np.linalg.norm(q, axis=1); return ((l - 1) * .88 + .055 * nb.fbm(P, 1.5, 2) + .030 * nb.fbm(P, 4.2, 2)).astype(F)
def ovary():
    c = Cut(1.42); X, Y = c.X, c.Y; sd = ovary3(c.P).reshape(N, N); m = sd < .007; dep = nd.distance_transform_edt(m) / N * 2 * c.h; l = c.ln(7, 19, 1, .5); f = c.fb(38, 2); swirl = c.ln(13, 30, 4, .9)
    # the ground: whorls of fine fibres, denser under the surface; a loose middle with vessels
    mid = smoothstep(.78, .35, np.hypot((X - .10) / 1.0, (Y + .28) / .62)); I = c.new(.10 + .16 * c.fb(60, 9), .20 + .34 * swirl + .10 * l - .06 * mid, .46 + .30 * (swirl - .5) + .10 * f, 1, 1); put(I, S(dep - .028, .02), .04, .60, .66, 2, 1)
    d, e, r = c.wo(17, 3); q = (r > .52) * (dep > .055) * (dep < .27) * (1 - mid); put(I, S(d - .20, .10) * q, .55, .30, .60, 3, 1); put(I, S(d - .11, .08) * q, .10, .60, .72, 3, 1)
    for x, y, a in ((.05, -.33, .060), (.27, -.25, .036), (-.16, -.42, .040), (.16, -.50, .050), (.42, -.42, .032), (-.02, -.18, .026), (-.33, -.30, .028)):
        t = np.hypot(X - x, (Y - y) * 1.15) * (1 + .10 * np.sin(np.arctan2(Y - y, X - x) * 3 + x * 9)) - a; put(I, S(t - .022, .012), .10, .62, .60, 2, 1); put(I, S(t, .010), .1, .5, .10, 5, 1)
    old = [a.copy() for a in I]; T = np.full((N, N), 9., F)
    # the follicles: fluid in a coat of cells; the yellow body one of them left; both are gone in later life
    for x, y, a, tg in ((-.86, .02, .150, .46), (.62, .38, .205, .58), (.18, .56, .095, .40), (-.30, .55, .082, .52), (.98, .05, .100, .36), (.90, -.22, .062, .50)):
        t = np.hypot(X - x, Y - y) * (1 + .03 * np.sin(np.arctan2(Y - y, X - x) * 2 + 1)) - a; put(I, S(t - .030, .014), .12, .52, .60, 2, 1); put(I, S(t - .008, .010), .55 + .2 * f, .42, .62, 3, 1); put(I, S(t + .022, .008), np.clip(.34 - .60 * ((X - x) - (Y - y)) / a / 1.3, 0, 1), .40 - .22 * smoothstep(-a * .8, 0, t), .34 + .16 * np.clip(((X - x) - (Y - y)) / a, -1, 1), 3, 1); T = np.where(t < .046, np.minimum(T, tg + .10 * np.clip(-t / a, 0, 1) * -1 + .10), T)
        if a > .12: t2 = np.hypot(X - x + a * .52, Y - y + a * .60) - a * .24; put(I, S(t2, .012) * (t < -.01), .62, .36, .60, 3, 1); t3 = np.hypot(X - x + a * .50, Y - y + a * .58) - a * .10; put(I, S(t3, .008), .05, .70, .70, 3, 1)
    x, y, a = -.40, .16, .235; th = np.arctan2(Y - y, X - x); rr = np.hypot(X - x, Y - y); fold = a * (1 + .045 * np.sin(th * 5 + 1) + .03 * np.sin(th * 11)); inn = fold * (.52 + .13 * np.sin(th * 9 + 2) + .07 * np.sin(th * 17)); put(I, S(rr - fold - .018, .012), .06, .55, .60, 2, 1); put(I, S(rr - fold, .012), .14 + .2 * f, .20 + .55 * np.clip(.5 + .5 * np.sin(th * 34 + 6 * c.fb(5, 6)), 0, 1), .62 + .2 * f, 4, 1); put(I, S(rr - inn, .012), .05, .35 + .4 * l, .42, 2, 1); put(I, S(rr - inn * .55, .03), .1, .35, .34, 5, 1); T = np.where(rr < fold + .03, np.minimum(T, .32 + .16 * np.clip(rr / a, 0, 1)), T)
    # the scars: white, lobed, folded; each has its own time
    SC_ = [(.33, .05, 1.0, -2.), (-.98, -.22, .85, .10), (.02, .28, .95, .20), (.60, -.02, 1.15, .28), (-.66, -.38, 1.10, .38), (-.62, .50, .9, .46), (.44, .66, .72, .50), (-.08, .03, .80, .56), (.72, -.44, .80, .62), (.30, .33, .62, .66), (-1.06, .20, .55, .55), (-.36, -.14, .60, .74), (-.40, .16, .92, .32)]
    def scars(k):
        T = np.full((N, N), 9., F); q = np.full((N, N), 9., F)
        for i, (x, y, a, t0) in enumerate(SC_):
            th = np.arctan2(Y - y, X - x); rr = np.hypot(X - x, (Y - y) * 1.12) / (k * a * (.075 if i == 0 else 1) / (k if i == 0 else 1) * (1 + .13 * np.sin(th * 3 + i * 2) + .08 * np.sin(th * 5 + i) + .035 * np.sin(th * 11 + i * 3))); rr = rr + .10 * c.fb(9, i + 20.); T = np.minimum(T, np.where(rr < 1, 0 if i == 0 else t0 + (1 - t0) * np.clip(rr, 0, 1) ** 1.4 * .92, 9)); q = np.minimum(q, rr)
        return T, q
    tot = m.sum(); a1 = .05, .30
    # (the first one's size gives the share at 20, the others' the share at 70)
    def first(s): SC_[0] = (.33, .05, s, -2.); return ((scars(.1)[0] <= 0) & m).sum() / tot
    lo, hi = .2, 3.
    for _ in range(18): mi = (lo + hi) / 2; lo, hi = (mi, hi) if first(mi) < .014 else (lo, mi)
    first(hi); lo, hi = a1
    for _ in range(18): mi = (lo + hi) / 2; lo, hi = (mi, hi) if ((scars(mi)[0] <= 1) & m).sum() / tot < .1189 else (lo, mi)
    Ts, q = scars(hi); th = c.fb(7, 31.); g = np.clip(.5 + .5 * np.sin(q * 15 + 9 * th), 0, 1); put(old, S(q - 1.0, .10), .04 + .10 * c.fb(30, 5), .10 + .42 * g + .10 * c.fb(24, 7), .52 + .34 * g, 2, 2); put(old, S(np.abs(q - .98) - .035, .04), .12, .20, .50, 1, 2)
    old[4][(Ts <= 1)] = 2; old[3][(Ts <= 1)] = 2; I[4][Ts <= 1] = np.where(Ts[Ts <= 1] <= 0, 2, 1); T = np.minimum(T, Ts); INFO['ovary'] = {'scar': [round(float(((Ts <= t) & m).sum() / tot), 4) for t in (0, .2, .4, .6, .8, 1)]}
    return c, m, I, old, T, ovary3

# -------------------------------------------------------------- pituitary --
E2 = lambda P, x, y, a, b, c_: (np.linalg.norm((P - F([x, y, 0])) / F([a, b, c_]), axis=1) - 1) * min(a, b)
def pit_f(P): return E2(P, -.26, -.16, .92, .66, .80)
def pit_b(P): return E2(P, .70, -.12, .44, .52, .52)
def pit_s(P): t = np.clip((P[:, 1] - .30) / .95, 0, 1); x = .34 + .10 * t; return np.sqrt((P[:, 0] - x) ** 2 + P[:, 2] ** 2) - (.115 + .07 * t ** 2) , P[:, 1]
def pituitary3(P): a = smin(pit_f(P), pit_b(P), .10); s, y = pit_s(P); s = np.maximum(np.maximum(s, y - 1.18), .30 - y); return (smin(a, s, .16) + .020 * nb.fbm(P, 3.2, 2)).astype(F)
def pituitary():
    c = Cut(1.34); X, Y = c.X, c.Y; sd = pituitary3(c.P).reshape(N, N); m = sd < .007; dep = nd.distance_transform_edt(m) / N * 2 * c.h; tot = m.sum(); f = c.fb(40, 2); g = (pit_f(c.P) - pit_b(c.P)).reshape(N, N) + .05 * c.fb(4, 3) + np.clip(Y - .33, 0, 1) * 1.6 * smoothstep(.12, .30, X) - np.clip(Y - .30, 0, 1) * .9 * smoothstep(.30, .16, X)
    lim = np.sort(g[m])[int(.826 * tot)]; fr = m & (g <= lim)
    d, e, r = c.wo(21, 3, .8, .05); dc, ec, rc = c.wo(74, 5, .8, .01); nest = smoothstep(.02, .12, e); cell = smoothstep(.02, .2, ec); tone = np.where(rc < .45, .62, np.where(rc < .62, .10, .32)); fro = (.10 + .55 * np.clip(c.fb(2.1, 17) * 1.6, 0, 1) + .5 * (rc > .62) * (rc < .80) * cell + .35 * S(dc - .20, .12), nest * (.16 + .8 * tone * cell) * (1 + 1.1 * c.fb(1.7, 11)) + .04, .34 + .36 * nest * (.5 + .5 * cell))
    l = c.ln(26, 9, 2, .5); bk = (.08 + .5 * S(c.wo(60, 8)[0] - .13, .1), .30 + .42 * l, .48 + .22 * l); I = c.new(*bk, 8, 1); put(I, (g <= lim).astype(F), *fro, 7, 4)
    fq = g <= lim; bd = np.where(fq, nd.distance_transform_edt(fq), nd.distance_transform_edt(~fq)) / N * 2 * c.h; ln_ = bd - .012; put(I, S(ln_, .012), .15, .62, .58, 2, 1); dd, ee, rr = c.wo(26, 9, .6, .02); put(I, S(dd - .24, .1) * (np.abs(bd - .012) < .016) * (rr > .45) * (Y < .3), .04, .3, .22, 4, 1); put(I, S(dep - .020, .014), .04, .60, .66, 2, 1)
    old = [a.copy() for a in I]; dl, el, rl = c.wo(4.3, 12, .85, .30)
    # what gives way: first along the back lobe and along the fibrous walls between the gland's own lobes
    edge = lim - g; o = np.minimum(edge * 1.25, .035 + el * .60) + .035 * c.fb(9, 14); rk = rank(o, fr) / tot; go = rk <= (.826 - .679); T = np.where(go, rk / (.826 - .679), 9.).astype(F); near = edge * 1.25 < .035 + el * .60; put(old, (go & near).astype(F), *bk, 8, 1); lf = c.ln(9, 34, 16, .8); put(old, (go & ~near).astype(F), .08 + .2 * S(c.wo(66, 3)[0] - .13, .1), .10 + .46 * lf, .46 + .34 * lf, 2, 2)
    INFO['pituitary'] = {'front': [round(float((fr & ~(T <= t)).sum() / tot), 4) for t in (0, .2, .4, .6, .8, 1)]}; return c, m, I, old, T, pituitary3

# ------------------------------------------------------------------ heart --
LX = .30
def lv(P, r0, l): z = np.clip(-P[:, 2] / l, 0, .999); return np.hypot(P[:, 0] - LX - z * .10, P[:, 1] * 1.04) - r0 * np.sqrt(1 - z ** 2)
def rv(P, g=0.): z = np.clip(-P[:, 2] / 1.95, 0, .999); k = np.sqrt(1 - z ** 2); return (np.hypot((P[:, 0] + .52 - z * .55) / (.86 * k + 1e-3), (P[:, 1] + .02) / (.93 * k + 1e-3)) - 1) * .86 * k - g
def heart3(P):
    o = smin(lv(P, .98, 2.25), rv(P), .07); n = nb.fbm(P, 2.2, 2); th = np.arctan2(P[:, 1], P[:, 0] - LX); rr = np.hypot(P[:, 0] - LX, P[:, 1] * 1.04); tr = .15 * nb.fbm(np.stack([np.cos(th) * 1.9, np.sin(th) * 1.9, P[:, 2] * .8], 1).astype(F), 2.3, 2) * smoothstep(.80, .45, rr) + .05 * nb.fbm(P, 5.5, 2); ci = lv(P, .52, 1.75) + tr
    for a in (3.75, 5.55): z = np.clip(-P[:, 2] / 1.5, 0, 1); ci = smax(ci, -(np.hypot(P[:, 0] - LX - .33 * np.cos(a), P[:, 1] - .33 * np.sin(a)) - .125 * (1 - .3 * z) + .10 * nb.fbm(P + a, 4., 2)), .06)
    cr = smax(rv(P, -.15) + .16 * nb.fbm(np.stack([P[:, 0] * 1.2, P[:, 1] * 1.2, P[:, 2] * .8], 1).astype(F), 3.6, 2) + .05 * nb.fbm(P, 7., 2), -lv(P, .98, 2.25), .05); return smax(smax(o + .02 * n, -ci, .03), -cr, .03).astype(F)
def heart():
    c = Cut(1.62); X, Y = c.X, c.Y; sd = heart3(c.P).reshape(N, N); m = sd < .007; x = X - LX; r = np.hypot(x, Y * 1.04); th = np.arctan2(Y, x); r2 = np.hypot(X + .52, Y); t2 = np.arctan2(Y, X + .52); left = lv(c.P, .98, 2.25).reshape(N, N) < .02; u = np.where(left, th * .75, t2 * .85); v = np.where(left, r, r2); f = c.fb(44, 2)
    d, e, q = c.wo(17, 3, .8, .10, u, v, 2.0); cl = smoothstep(.01, .12, e); l = c.ln(9, 70, 2, .10, u, v); I = c.new(.08 + .12 * f, .06 + .10 + (.35 + .65 * cl) * (.16 + .42 * l + .12 * q), .34 + .10 * cl + .34 * l, 9, 3)
    out = heart3(c.P * F([1, 1, 1])).reshape(N, N) if False else np.maximum(-smin(lv(c.P, .98, 2.25), rv(c.P), .07), 0).reshape(N, N); gro = np.minimum(np.hypot(X + .22, Y - .86), np.hypot(X + .22, Y + .88)); fat = smoothstep(.40, .10, gro) * .11 + .012 + .025 * c.fb(5, 6); d, e, q = c.wo(34, 5, .8, .02); w = 1 - smoothstep(.05, .16, e); put(I, S(out - fat, .010), .05 * w, .30 + .60 * (1 - w), .72 - .25 * w, 6, 1)
    for vx, vy, a in ((-.24, .84, .040), (-.16, .90, .026), (-.25, -.86, .036), (-.12, -.93, .022)): t = np.hypot(X - vx, Y - vy) - a; put(I, S(t - .014, .008), .1, .6, .6, 2, 1); put(I, S(t, .008), .1, .5, .12, 5, 1)
    old = [a.copy() for a in I]; a0 = 1.35; q = np.sqrt((((th - a0 + np.pi) % (2 * np.pi) - np.pi) * .72 / .62) ** 2 + (np.clip(r - .53, -.2, 1) / .34) ** 2) + .42 * c.fb(5, 8) + .12 * c.fb(16, 9); s = left & m & (q < 1) & (out > .03); lf = c.ln(7, 40, 11, .20, u, v); isl = smoothstep(.62, .74, c.fb(7, 15) * .9 + .5) * smoothstep(.3, .8, q)
    put(old, s.astype(F) * (1 - isl), .05, .12 + .46 * lf, .46 + .36 * lf, 2, 2); T = np.where(s & (isl < .5), np.clip(q, 0, 1), 9.).astype(F); INFO['heart'] = {'scar': [round(float((T <= t).sum() / m.sum()), 4) for t in (0, .2, .4, .6, .8, 1)]}; return c, m, I, old, T, heart3

# ----------------------------------------------------------------- artery --
RO, RM, RI = 1.14, .97, .735; A0 = -2.2
def plaque(th, z=0.): a = (th - A0 + np.pi) % (2 * np.pi) - np.pi; return (.50 * np.exp(-(a / 1.22) ** 2) + .035 + .02 * np.sin(a * 5) * np.exp(-(a / 1.3) ** 2)) * np.exp(-((z + .10) / .80) ** 2) / np.exp(-(.10 / .80) ** 2)
def artery3(P): r = np.hypot(P[:, 0], P[:, 1]); return np.maximum(r - RO - .030 * nb.fbm(P * F([1, 1, .5]), 3.4, 3), RI + .03 - r).astype(F)
def artery():
    c = Cut(1.26); X, Y, r, th = c.X, c.Y, c.R, c.A; m0 = (r < RO + .006 + .030 * nb.fbm(c.P, 3.4, 3).reshape(N, N)) & (r > RI - .006); f = c.fb(44, 2); u = th * .85; wv = (.004 + .010 * np.clip(.5 + c.fb(2.5, 8), 0, 1)) * np.sin(th * 66 + 16 * c.fb(1.6, 3)); l = c.ln(8, 60, 2, .14, u, r); d, e, q = c.wo(26, 5, .8, .02); w = 1 - smoothstep(.05, .16, e); fatty = smoothstep(.02, .16, c.fb(3.2, 6) + (r - 1.03) * .8)
    I = c.new(.06 + .1 * f, np.where(l > .42, .14 + .42 * l, .0), .26 + .46 * l, 2, 1); put(I, fatty, .05 * w, .30 + .60 * (1 - w), .72 - .3 * w, 6, 1)
    for a, b in ((.6, .026), (1.9, .020), (2.7, .030), (4.4, .022), (5.4, .028)): t = np.hypot(X - 1.055 * np.cos(a), Y - 1.055 * np.sin(a)) - b; put(I, S(t - .012, .008), .1, .6, .6, 2, 1); put(I, S(t, .006), .1, .5, .12, 5, 1)
    d, e, q = c.wo(22, 7, .8, .03, u, r, 2.6); cl = smoothstep(.0, .10, e); put(I, S(r - RM - wv * .6, .010), .10 + .35 * S(c.wo(60, 9, .8, 0, u, r, 1.6)[0] - .16, .08), cl * (.40 + .30 * l + .15 * q), .34 + .40 * cl * (.5 + .5 * l), 9, 3); put(I, S(np.abs(r - RI - .045 - wv) - .007, .006), .25, .1, .70, 6, 3); put(I, S(r - RI - .036 - wv, .008), .06, .50, .60, 2, 2)
    old = [a.copy() for a in I]; p = plaque(th); inner = RI - p; q = (r - inner) / np.maximum(p, 1e-3); pl = (r < RI + .036 + wv) & (r > inner); fi = c.ln(9, 46, 12, .25, u, r); put(old, pl.astype(F), .05, .12 + .46 * fi, .46 + .36 * fi, 2, 2)
    core = pl * smoothstep(.16, .30, q + .12 * c.fb(5, 13)) * smoothstep(1.06, .92, q) * smoothstep(.16, .30, p); d, e, qq = c.wo(30, 15, .9, .10, X * .6 + Y * .8, X * .8 - Y * .6, .34); slit = S(d - .13, .05) * (qq > .45); lum = c.fb(8, 17); put(old, core, .06 + .1 * f, .34 + .42 * np.clip(.5 + lum, 0, 1), .56 + .24 * lum, 6, 2); put(old, core * slit, .02, .02, .12, 6, 2)
    ca = core * S(-(c.fb(3.4, 19) - .10), .05); put(old, ca, .18 * (c.fb(26, 5) > .05), .85, .80 + .25 * c.fb(20, 8), 2, 2)
    T = np.where((r <= RI) & (r > inner), np.clip((RI - r) / np.maximum(p, 1e-3), 0, 1), 9.).astype(F); T = np.where((r > RI) & (r < RI + .036 + wv), .02, T); m = m0 | ((r <= RI) & (r > inner)); I[2][~m0] = 0; I[3][~m0] = 0; INFO['artery'] = {'open': [round(float((((r < RI) & ~(T <= t)).sum()) / (r < RI).sum()), 4) for t in (0, .2, .4, .6, .8, 1)]}; return c, m, I, old, T, artery3

pics = {}; meshes = {}; HALF = {}
for name, fn in (('ovary', ovary), ('pituitary', pituitary), ('heart', heart), ('artery', artery)):
    c, m, I, old, T, sdf = fn(); HALF[name] = c.h; say(name, INFO[name]); e = m.astype(np.uint8)
    for A in (I, old): A[2][:] = np.clip(A[2], .09, 1) * (m if name != 'artery' or A is old else (I[3] > 0)); A[3][~m] = 0; A[4][~m] = 0
    two = lambda i: np.concatenate([I[i], old[i]], 1)
    for i, k in enumerate('hez'): pics[f'{name}_{k}'] = webp(np.clip(two(i), 0, 1.3 if i < 2 else 1) / (1.3 if i < 2 else 1) * 255, 84 if HI else 80)
    pics[f'{name}_d'] = webp((two(3).astype(F) + 16 * two(4).astype(F)), 101); pics[f'{name}_t'] = webp(np.where(T > 1, 255, 4 + T * 240), 90 if HI else 86)
    if LOOK:
        LO = ['#000000', '#b9766a', '#d9c3b0', '#c9875f', '#d98e1f', '#4a0a10', '#e2bd78', '#a8483f', '#c2ae9e', '#5f1416']; H2 = ['#000000', '#f0c9b4', '#fffaf0', '#f6d3a8', '#ffd262', '#a31d22', '#f7e3b4', '#eaa384', '#f4ebde', '#c04a40']; lo = np.stack([lin(q) for q in LO]); hi = np.stack([lin(q) for q in H2]); k = two(3); f = smoothstep(0, .62, two(1))[..., None]; img = (lo[k] * (1 - f) + hi[k] * f) * (1 - .38 * np.clip(two(0), 0, 1))[..., None] * (.74 + .36 * two(2))[..., None]; Image.fromarray((np.clip(img, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(f'{LOOK}/aged_{name}.png'); continue
    # the body behind the cut: the same field, open at the cut
    if name == 'artery':
        z = np.linspace(0, -2.3, 60 if HI else 34); na = 220 if HI else 110; a = np.linspace(0, 2 * np.pi, na + 1); Z, A_ = np.meshgrid(z, a, indexing='ij'); i = (np.arange(len(z) - 1)[:, None] * (na + 1) + np.arange(na)[None]).ravel(); q = np.concatenate([np.stack([i, i + na + 2, i + 1], 1), np.stack([i, i + na + 1, i + na + 2], 1)]); cs, sn = np.cos(A_).ravel(), np.sin(A_).ravel(); zz = Z.ravel()
        bump = .030 * nb.fbm(np.stack([RO * cs, RO * sn, zz * 1.], 1).astype(F) * F([1, 1, 1]), 3.4, 3); ro = RO + bump; body = Mesh(np.stack([ro * cs, ro * sn, zz], 1), q, np.stack([cs, sn, 0 * cs], 1)); body.nrm = norm(np.stack([cs, sn, 0 * cs], 1) - .0).astype(F)
        inner = Mesh(np.stack([RI * cs, RI * sn, zz], 1), q[:, ::-1], np.stack([-cs, -sn, 0 * cs], 1)); inner.set(mem=(plaque(A_.ravel(), zz) / .66).astype(F)); MS = {'artery': body, 'lumen': inner}
    else:
        h = .022 if HI else .034; f = lambda P: np.maximum(sdf(P), P[:, 2]).astype(F); b = solid(f, (-1.75, -1.4, -2.6 if name == 'heart' else -1.1), (1.75, 1.5, .12), h, 90000 if HI else 20000, project=2); t = b.pos[b.idx]; flat = (np.abs(t[:, :, 2]) < h * .30).all(1); b.idx = b.idx[~flat]; b = tidy(b); on = b.pos[:, 2] > -h * .4; b.nrm = grad(sdf, b.pos, h * .7); b.pos[on, 2] = np.minimum(b.pos[on, 2], 0); MS = {name: b}
    sc = Scene(list(MS.values())); P = nz.fbm; 
    for k, b in MS.items():
        bake(b, sc, KEY, 160 if HI else 96, reach=.6, thick=.05); even(b, 'ao'); even(b, 'key', 2); p = b.pos; n1 = nz.fbm(p, 2.4, 3)[:, None]; n2 = nz.fbm(p, 9., 3)[:, None]; ve = smoothstep(.035, .0, np.abs(nz.fbm(p + 3, 1.9, 3)))[:, None]
        col = {'ovary': lin('#eccdbd') * (1 + .35 * n1) * (1 - .55 * ve * F([.2, .8, .7])), 'pituitary': lin('#d58a76') * (1 + .4 * n1) * (1 - .5 * ve * F([.1, .8, .7])), 'heart': lin('#a83c36') * (1 + .5 * n2), 'artery': lin('#e3c2a8') * (1 + .5 * n1) * (1 - .6 * ve * F([.1, .8, .8])), 'lumen': lin('#e59a86') * (1 + .15 * n2)}[k]
        if k == 'pituitary': w = smoothstep(-.05, .10, pit_f(p) - pit_b(p))[:, None]; w = np.maximum(w, smoothstep(.45, .7, p[:, 1])[:, None]); col = col * (1 - w) + lin('#e9d9c9') * (1 + .3 * n1) * w
        if k == 'heart':
            out = smin(lv(p, .98, 2.25), rv(p), .07); w = smoothstep(-.06, -.02, out)[:, None]; g = np.minimum(np.abs(np.arctan2(p[:, 1] - 0, p[:, 0] + .22) - 1.55), np.abs(np.arctan2(p[:, 1], p[:, 0] + .22) + 1.55)); ft = (smoothstep(.55, .12, g + .35 * n1[:, 0]) * smoothstep(-2.2, -.6, p[:, 2]))[:, None] * w; col = col * (1 - ft) + lin('#efd08c') * (1 + .3 * n2) * ft; col = col * (1 - .35 * ve * w)
        b.set(col=np.clip(col, 0, 1), gloss=.75 if k != 'ovary' else .6); b.at.setdefault('mem', np.zeros(len(p), F)); b.set(room=0.); meshes[k] = b; say(k, b.tris)
if LOOK: sys.exit()
say({k: round(len(v) / 1e6, 2) for k, v in pics.items()}); s_ = '_hi' if HI else ''
pack(f'{OUT}/aged{s_}.bin', meshes, extra={'half': HALF, 'share': INFO, 'grow': .66}, more=pics)
