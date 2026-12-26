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
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
from paint import worley, LIT
from wall_pic import webp

OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '../../data'; HI = '--hi' in sys.argv; LOOK = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else None
N = 1536 if HI else 768; nz = Noise(21); nb = Noise(4); KEY = norm(np.array([-.45, .80, .62], F))
PAL = dict(lo=['#000000', '#a8685c', '#cdb09c', '#b87a50', '#c98420', '#4a0a10', '#dcb060', '#a2483e', '#c2ab98', '#6d1a18'], hi=['#000000', '#e6b7a3', '#f6eadc', '#f2d6a6', '#fbd06a', '#a01a20', '#f8e4b0', '#dc9078', '#eadfce', '#bf4d42']); PAL = {k: np.stack([lin(q) for q in v]).astype(F) for k, v in PAL.items()}
def mix(a, b, t): return a * (1 - np.asarray(t, F)[..., None]) + b * np.asarray(t, F)[..., None]
def look(h, e, k): return mix(PAL['lo'][k], PAL['hi'][k], smoothstep(0, .62, np.broadcast_to(np.asarray(e, F), (N, N)))) * (1 - .38 * np.clip(np.broadcast_to(np.asarray(h, F), (N, N)), 0, 1))[..., None]
# what a cut meets: 0 air, 1 the ovary's stroma, 2 scar and fibrous tissue, 3 a follicle, 4 a yellow body, 5 blood, 6 fat, 7 the front lobe's gland, 8 the back lobe, 9 muscle
class Cut:
    def __init__(s, half): s.h = half; g = ((np.arange(N) + .5) / N * 2 - 1) * half; s.X, s.Y = (a.astype(F) for a in np.meshgrid(g, -g)); s.R = np.hypot(s.X, s.Y); s.A = np.arctan2(s.Y, s.X); s.P = np.stack([s.X, s.Y, np.zeros_like(s.X)], -1).reshape(-1, 3)
    def fb(s, f, k=0., n=3, x=None, y=None): p = np.stack([(s.X if x is None else x) , (s.Y if y is None else y), np.full_like(s.X, k)], -1).reshape(-1, 3); return nz.fbm(p.astype(F), f, n).reshape(N, N)
    def ln(s, fx, fy, k=0., w=.25, x=None, y=None): x = s.X if x is None else x; y = s.Y if y is None else y; a, b = s.fb(1.8, k + 1), s.fb(1.8, k + 5); p = np.stack([(x + w * a) * fx, (y + w * b) * fy, np.full_like(x, k)], -1).reshape(-1, 3); return np.clip(.5 + .9 * nz.fbm(p.astype(F), 1., 3).reshape(N, N), 0, 1)
    def wo(s, f, k=0, j=.85, w=.06, x=None, y=None, sy=1.): x = s.X if x is None else x; y = s.Y if y is None else y; a, b = s.fb(3., k + 2.), s.fb(3., k + 7.); p = np.stack([(x + w * a) * f, (y + w * b) * f * sy, np.full_like(x, .5 + k)], -1).reshape(-1, 3); d, e, v, r = worley(p.astype(F) * F([1, 1, .001]) + F([0, 0, .5 + k]), int(k * 7) + 3, j); return d.reshape(N, N), e.reshape(N, N), r.reshape(N, N)
    def new(s, h, e, z, k, d): return [np.broadcast_to(np.asarray(v, F), (N, N)).copy() for v in (h, e, z)] + [np.full((N, N), k, np.uint8), np.full((N, N), d, np.uint8), look(h, e, k)]
def put(I, m, h, e, z, k, d, c=None):
    """lays a texture over a picture where m (0 to 1) says; what it is changes at a half. c: its colour, if not its kind's own"""
    I[5][:] = mix(I[5], look(h, e, k) if c is None else (lin(c) if isinstance(c, str) else c), m)
    for a, v in zip(I, (h, e, z)): a[:] = a * (1 - m) + np.asarray(v, F) * m
    q = m > .5; I[3][q] = k; I[4][q] = d
S = lambda x, w=.006: np.clip(.5 - x / w, 0, 1)   # (inside where x < 0, its edge w wide)
def rank(field, where): o = np.full(field.shape, 9., F); v = field[where]; r = np.empty(len(v), F); r[np.argsort(v, kind='stable')] = np.arange(len(v)); o[where] = r; return o   # (how many come before it)
OBJ = {}; INFO = {}

# ------------------------------------------------------------------ ovary --
def ovary3(P): q = P / F([1.25, .88, .82]); l = np.linalg.norm(q, axis=1); return ((l - 1) * .88 + .055 * nb.fbm(P, 1.5, 2) + .030 * nb.fbm(P, 4.2, 2)).astype(F)
GROW = dict(ovary=-.060, heart=-.15, artery=.68, pituitary=0.)
def furrow(P): a = np.abs(nb.fbm(P + F([3.3, 1.7, 5.1]), 1.25, 1)); b = np.abs(nb.fbm(P + F([8.3, 4.7, 2.1]), 2.1, 1)); return np.maximum(smoothstep(.16, .0, a), .55 * smoothstep(.15, .0, b)).astype(F)   # (the old ovary's grooves: how deep, 0 to 1)
def ovary():
    c = Cut(1.42); X, Y = c.X, c.Y; sd = ovary3(c.P).reshape(N, N); m = sd < .007; dep = nd.distance_transform_edt(m) / N * 2 * c.h; l = c.ln(7, 19, 1, .5); f = c.fb(38, 2); swirl = c.ln(15, 46, 4, .34); fine = c.ln(60, 170, 9, .30)
    # the ground: whorls of fine fibres, dense with cells under the surface; a loose, paler middle that opens at the foot, where the vessels come in
    mid = smoothstep(1.05, .45, np.hypot((X - .10) / .92, (Y + .42 + .25 * np.abs(X - .1)) / .62) + .18 * c.fb(2.2, 12)); hil = smoothstep(.34, .10, np.abs(X - .10 + .06 * c.fb(4, 3))) * (Y < -.4); I = c.new(.10 + .16 * c.fb(60, 9), .16 + .34 * swirl + .10 * l, .46 + .30 * (swirl - .5) + .10 * f, 1, 1)
    I[5][:] = mix(mix(lin('#bd7264'), lin('#e0a693'), np.clip(.5 + .62 * (swirl - .5) + .75 * (fine - .5), 0, 1)), mix(lin('#d8a18d'), lin('#f7dfcf'), np.clip(.5 + .7 * (l - .5) + .6 * (fine - .5), 0, 1)), mid * .85); I[5][:] = mix(I[5], lin('#8e4a4c'), .45 * S(c.wo(74, 21)[0] - .17, .10) * (1 - .7 * mid))
    put(I, S(dep - .030, .02) * (1 - hil), .04, .60, .66, 2, 1, mix(lin('#e7cdbb'), lin('#fff3e6'), l))
    # its vessels: thick walled arteries that wind, so that one is cut again and again; wide thin veins
    for i, (x, y, a, w, ox) in enumerate(((.02, -.36, .040, .022, 1.), (.13, -.41, .030, .020, 1.3), (-.07, -.44, .026, .018, .9), (.24, -.33, .024, .016, 1.2), (.20, -.52, .034, .020, .9), (.02, -.57, .028, .018, 1.4), (.12, -.68, .036, .020, 1.), (.38, -.42, .075, .007, 1.8), (-.24, -.36, .068, .007, .55), (.33, -.60, .050, .006, 1.5), (-.16, -.62, .056, .006, .8), (-.36, -.22, .024, .014, 1.2), (.44, -.24, .022, .014, .8), (.06, -.17, .020, .013, 1.), (.62, -.32, .018, .010, 1.4))):
        t = np.hypot((X - x) * ox ** .5, (Y - y) / ox ** .5) * (1 + .16 * c.fb(7, 60. + i)) - a; put(I, S(t - w - .012, .012), .10, .5, .56, 2, 1, '#f0d6c6'); put(I, S(t - w, .008), .10, .62, .62, 2, 1, mix(lin('#b9584d'), lin('#e09a86'), np.clip(.5 + .5 * np.sin(t * 420), 0, 1))); put(I, S(t, .007), .1, .5, .16, 5, 1, mix(lin('#5d0c14'), lin('#c0242a'), S(c.wo(66, 40)[0] - .32, .12)))
    base = [a.copy() for a in I]; T = np.full((N, N), 9., F)
    # the sleeping eggs, hundreds of them under the surface: hardly one is left at seventy
    d, e, rr_ = c.wo(15, 3); q = (rr_ > .40) * (dep > .055) * (dep < .25) * (1 - mid); put(I, S(d - .21, .08) * q, .55, .30, .60, 3, 1, '#c98a72'); put(I, S(d - .15, .06) * q, .10, .60, .72, 3, 1, '#fbe7c9'); put(I, S(d - .06, .04) * q, .10, .60, .72, 3, 1, '#a85f58'); T = np.where((q > .5) & (d < .30), .06 + .90 * ((rr_ - .40) / .60).clip(0, 1) ** .7, T).astype(F)
    old = [a.copy() for a in base]
    # the follicles: fluid in a coat of cells; the yellow body one of them left; both are gone in later life
    for x, y, a, tg in ((-.86, .02, .150, .46), (.62, .38, .205, .58), (.18, .56, .095, .40), (-.30, .55, .082, .52), (.98, .05, .100, .36), (.90, -.22, .062, .50)):
        t = np.hypot(X - x, Y - y) * (1 + .03 * np.sin(np.arctan2(Y - y, X - x) * 2 + 1)) - a; gr = np.clip(((X - x) - (Y - y)) / a, -1, 1); put(I, S(t - .034, .016), .12, .52, .60, 2, 1, mix(lin('#d98f7a'), lin('#f0c3ae'), swirl)); put(I, S(t - .010, .008), .55, .42, .62, 3, 1, mix(lin('#a35c55'), lin('#d08d78'), S(c.wo(92, 25)[0] - .30, .2))); put(I, S(t + .024, .010), .1, .4, .34 + .14 * gr, 3, 1, mix(mix(lin('#e2b983'), lin('#fdf0d2'), np.clip(.55 - .45 * gr, 0, 1)), lin('#c98c5e'), .55 * smoothstep(-.055, -.02, t))); T = np.where(t < .046, np.minimum(T, tg + .10 * np.clip(-t / a, 0, 1) * -1 + .10), T)
        if a > .12: t2 = np.hypot(X - x + a * .52, Y - y + a * .60) - a * .24; put(I, S(t2, .012) * (t < -.01), .62, .36, .60, 3, 1, mix(lin('#a35c55'), lin('#d08d78'), S(c.wo(92, 25)[0] - .30, .2))); t3 = np.hypot(X - x + a * .50, Y - y + a * .58) - a * .10; put(I, S(t3 - .008, .008), .05, .70, .70, 3, 1, '#fff6e0'); put(I, S(t3, .008), .05, .70, .70, 3, 1, '#f2cf9b'); put(I, S(t3 + a * .06, .008), .05, .70, .70, 3, 1, '#b9715a')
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
    Ts, q = scars(hi); th = c.fb(7, 31.); w1, w2 = c.fb(6.5, 41.), c.fb(6.5, 47.); fo = np.abs(c.fb(8.5, 33., 2, X + .10 * w1, Y + .10 * w2)); cle = smoothstep(.055, .0, fo) * smoothstep(1.02, .80, q); gl = np.clip(.5 + 1.1 * c.fb(26, 7), 0, 1)
    put(old, S(q - 1.06, .10), .04, .5, .56, 2, 2, '#d9ab98'); put(old, S(q - .98, .08), .04, .5, .60 + .22 * np.clip(fo * 5, 0, 1), 2, 2, mix(mix(lin('#ecd9c6'), lin('#fffaf2'), gl), lin('#cf9f8c'), cle * .85))
    old[4][(Ts <= 1)] = 2; old[3][(Ts <= 1)] = 2; I[4][Ts <= 1] = np.where(Ts[Ts <= 1] <= 0, 2, 1); T = np.where(Ts <= 1, np.minimum(np.where(T < 1, np.minimum(T, Ts), Ts), Ts), T); INFO['ovary'] = {'scar': [round(float(((Ts <= t) & m).sum() / tot), 4) for t in (0, .2, .4, .6, .8, 1)]}
    # its surface sinks into folds: on the cut each is a cleft lined with the white coat (the whole organ's shrinking is the set's: aged.js, shrink)
    fu = furrow(c.P).reshape(N, N); dc = dep - .165 * smoothstep(.80, 1., fu); dl = dep - .165 * smoothstep(.74, 1., fu) - .026 * smoothstep(.30, .70, fu); free = Ts > 1
    put(old, S(dl, .010) * free * (fu > .30), .04, .6, .60, 2, 2, mix(lin('#e2bfae'), lin('#fff3e6'), l)); put(old, S(dc, .008) * free * (fu > .80), .1, .5, .16, 2, 2, '#54282a'); T = np.where(free & (dl < .02) & (fu > .30) & (T > 1), np.clip(.35 + .5 * dep / .19, 0, .95), T)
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
    d, e, r = c.wo(21, 3, .8, .05); dc, ec, rc = c.wo(62, 5, .95, .03); rc = (rc * 53.77 + .5 * c.fb(40, 27)) % 1; nest = smoothstep(.02, .12, e); cell = smoothstep(.02, .2, ec); tone = np.where(rc < .45, .62, np.where(rc < .62, .10, .32)); fro = (.10 + .55 * np.clip(c.fb(2.1, 17) * 1.6, 0, 1) + .5 * (rc > .62) * (rc < .80) * cell + .35 * S(dc - .20, .12), nest * (.16 + .8 * tone * cell) * (1 + 1.1 * c.fb(1.7, 11)) + .04, .34 + .36 * nest * (.5 + .5 * cell)); wing = np.clip(.5 + 1.3 * c.fb(1.7, 11) + .35 * np.abs(X + .26), 0, 1)
    # (three sorts of cells: rosy ones towards the sides, violet ones, pale ones between; fine blood vessels round each nest)
    cc = np.where((rc < .30 + .30 * wing)[..., None], lin('#d97f69'), np.where((rc < .74)[..., None], lin('#ecc4ae'), lin('#b5829a'))); cc = cc * (.82 + .3 * c.fb(9, 2) + .25 * cell)[..., None]; cc = mix(cc, lin('#8b4a58'), .5 * S(dc - .20, .12)); fcol = mix(lin('#b9564e'), cc, nest)
    l = c.ln(26, 9, 2, .5); bk = (.08 + .5 * S(c.wo(60, 8)[0] - .13, .1), .30 + .42 * l, .48 + .22 * l); I = c.new(*bk, 8, 1); put(I, (g <= lim).astype(F), *fro, 7, 4, fcol)
    fq = g <= lim; bd = np.where(fq, nd.distance_transform_edt(fq), nd.distance_transform_edt(~fq)) / N * 2 * c.h; ln_ = bd - .012; put(I, S(ln_, .012), .15, .62, .58, 2, 1); dd, ee, rr = c.wo(26, 9, .6, .02); put(I, S(dd - .24, .1) * (np.abs(bd - .012) < .016) * (rr > .45) * (Y < .3), .04, .3, .22, 4, 1); put(I, S(dep - .020, .014), .04, .60, .66, 2, 1)
    old = [a.copy() for a in I]; dl, el, rl = c.wo(4.3, 12, .85, .30)
    # what gives way: first along the back lobe and along the fibrous walls between the gland's own lobes
    edge = lim - g; o = np.minimum(edge * .80, .050 + el * 1.25) + .040 * c.fb(9, 14); rk = rank(o, fr) / tot; go = rk <= (.826 - .679); T = np.where(go, rk / (.826 - .679), 9.).astype(F); near = edge * .80 < .050 + el * 1.25; put(old, (go & near).astype(F), *bk, 8, 1); lf = c.ln(9, 34, 16, .8); put(old, (go & ~near).astype(F), .08 + .2 * S(c.wo(66, 3)[0] - .13, .1), .10 + .46 * lf, .46 + .20 * lf, 2, 2, mix(lin('#d3a08c'), lin('#f1d9c6'), lf))
    INFO['pituitary'] = {'front': [round(float((fr & ~(T <= t)).sum() / tot), 4) for t in (0, .2, .4, .6, .8, 1)]}; return c, m, I, old, T, pituitary3

# ------------------------------------------------------------------ heart --
LX = .30
def ovl(P): return lv(P, .98, 2.25)   # (inside the left chamber's outer face)
def lv(P, r0, l): z = np.clip(-P[:, 2] / l, 0, .999); return np.hypot(P[:, 0] - LX - z * .10, P[:, 1] * 1.04) - r0 * np.sqrt(1 - z ** 2)
RX = -.26   # (the right chamber is no second tube: a crescent laid round the left one)
def rv(P, g=0.): z = np.clip(-P[:, 2] / 1.95, 0, .999); k = np.sqrt(1 - z ** 2); return (np.hypot((P[:, 0] - RX - z * .40) / (.98 * k + 1e-3), (P[:, 1] + .03) / (.94 * k + 1e-3)) - 1) * .92 * k - g
def heart3(P):
    o = smin(lv(P, .98, 2.25), rv(P), .20); n = nb.fbm(P, 2.2, 2); th = np.arctan2(P[:, 1], P[:, 0] - LX); rr = np.hypot(P[:, 0] - LX, P[:, 1] * 1.04); tr = .15 * nb.fbm(np.stack([np.cos(th) * 1.9, np.sin(th) * 1.9, P[:, 2] * .8], 1).astype(F), 2.3, 2) * smoothstep(.80, .45, rr) + .05 * nb.fbm(P, 5.5, 2); ci = lv(P, .52, 1.75) + tr
    for a in (3.75, 5.55): z = np.clip(-P[:, 2] / 1.5, 0, 1); ci = smax(ci, -(np.hypot(P[:, 0] - LX - .33 * np.cos(a), P[:, 1] - .33 * np.sin(a)) - .125 * (1 - .3 * z) + .10 * nb.fbm(P + a, 4., 2)), .06)
    cr = smax(rv(P, -.13) + .16 * nb.fbm(np.stack([P[:, 0] * 1.2, P[:, 1] * 1.2, P[:, 2] * .8], 1).astype(F), 3.6, 2) + .05 * nb.fbm(P, 7., 2), -lv(P, .98, 2.25), .05); return smax(smax(o + .02 * n, -ci, .03), -cr, .03).astype(F)
def scar_q(x, y, k=0.): th = np.arctan2(y, x); r = np.hypot(x, y * 1.04); return np.sqrt((((th - 1.05 + np.pi) % (2 * np.pi) - np.pi) * .72 / .66) ** 2 + k), r
def thin(P): z = np.clip(-P[:, 2] / 1.2, 0, 1); q, r = scar_q(P[:, 0] - LX, P[:, 1]); return (smoothstep(1.0, .35, q) * smoothstep(.92, .70, r) * (1 - z) * (lv(P, .98, 2.25) < 0)).astype(F)   # (where the wall has lost its muscle it is thinner: how much, 0 to 1)
def heart():
    c = Cut(1.62); X, Y = c.X, c.Y; sd = heart3(c.P).reshape(N, N); m = sd < .007; x = X - LX; r = np.hypot(x, Y * 1.04); th = np.arctan2(Y, x); r2 = np.hypot(X - RX, Y); t2 = np.arctan2(Y, X - RX); left = lv(c.P, .98, 2.25).reshape(N, N) < .02; u = np.where(left, th * .75, t2 * .85); v = np.where(left, r, r2); f = c.fb(44, 2)
    d, e, q = c.wo(7, 3, .9, .10, u, v, 6.5); cl = smoothstep(.0, .16, e); l = c.ln(9, 70, 2, .10, u, v); I = c.new(.08 + .12 * f, .06 + .10 + (.35 + .65 * cl) * (.16 + .42 * l + .12 * q), .40 + .08 * cl + .26 * l, 9, 3); I[5][:] = mix(lin('#e2a794'), mix(lin('#8e2824'), lin('#d06a58'), np.clip(.15 + .9 * l + .25 * (q - .5), 0, 1)), .62 + .38 * cl)
    out = heart3(c.P * F([1, 1, 1])).reshape(N, N) if False else np.maximum(-smin(lv(c.P, .98, 2.25), rv(c.P), .20), 0).reshape(N, N); gro = np.minimum(np.hypot(X + .30, Y - .90), np.hypot(X + .30, Y + .93)); fat = smoothstep(.46, .10, gro) * .15 + .012 + .025 * c.fb(5, 6); d, e, q = c.wo(34, 5, .8, .02); w = 1 - smoothstep(.05, .16, e); put(I, S(out - fat, .010), .05 * w, .30 + .60 * (1 - w), .72 - .25 * w, 6, 1)
    for vx, vy, a in ((-.31, .86, .040), (-.21, .90, .024), (-.32, -.89, .036), (-.20, -.93, .022)): t = np.hypot(X - vx, Y - vy) - a; put(I, S(t - .016, .008), .1, .6, .6, 2, 1, '#e3a08c'); put(I, S(t, .008), .1, .5, .16, 5, 1, '#7e1118')
    old = [a.copy() for a in I]; an, _ = scar_q(x, Y); lf = c.ln(7, 40, 11, .20, u, v); fing = c.ln(5, 34, 27, .25, u, v)
    # the scar: from the inside through most of the wall, its edges in fingers between the living fibres, islands of muscle left in it
    q = np.sqrt((an / 1.) ** 2 + (np.clip(r - .50, 0, 1) / .46) ** 4) + .34 * (fing - .5) + .30 * c.fb(4.5, 8); sc = left & m & (out > .035); isl = smoothstep(.60, .72, fing) * smoothstep(.45, .85, q); w = S(q - 1, .10) * (1 - isl) * sc
    put(old, w, .05, .5, .44 + .30 * lf, 2, 2, mix(lin('#cfa996'), lin('#fbf1e4'), lf)); T = np.where(w > .02, np.clip(q, 0, 1) * .98, 9.).astype(F)
    gone = m & (heart3(c.P).reshape(N, N) - thin(c.P).reshape(N, N) * GROW['heart'] > .012) & left & (r < .80); T = np.where(gone, .30 + .5 * np.clip((r - .45) / .3, 0, 1), T); [a.__setitem__(gone, 0) for a in old[2:5]]
    INFO['heart'] = {'scar': [round(float(((T <= t) & (old[4] == 2)).sum() / m.sum()), 4) for t in (0, .2, .4, .6, .8, 1)]}; return c, m, I, old, T, heart3

# ----------------------------------------------------------------- artery --
RO, RM, RI = 1.14, .97, .735; A0 = -2.2
def oval(th): return 1 + .045 * np.cos(2 * th + .7) + .022 * np.cos(3 * th + 2.) + .008 * np.cos(5 * th)   # (no artery is a perfect ring)
def plaque(th, z=0.): a = (th - A0 + np.pi) % (2 * np.pi) - np.pi; return (.56 * np.exp(-(a / 1.22) ** 2) + .035 + .006 * np.sin(a * 5) * np.exp(-(a / 1.3) ** 2)) * np.exp(-((z + .10) / .80) ** 2) / np.exp(-(.10 / .80) ** 2)
def artery3(P): r = np.hypot(P[:, 0], P[:, 1]) / oval(np.arctan2(P[:, 1], P[:, 0])); return np.maximum(r - RO - .030 * nb.fbm(P * F([1, 1, .5]), 3.4, 3), RI + .03 - r).astype(F)
def artery():
    c = Cut(1.30); X, Y, th = c.X, c.Y, c.A; r = c.R / oval(th); m0 = (r < RO + .006 + .030 * nb.fbm(c.P, 3.4, 3).reshape(N, N)) & (r > RI - .006); f = c.fb(44, 2); u = th * .85; wv = (.004 + .010 * np.clip(.5 + c.fb(2.5, 8), 0, 1)) * np.sin(th * 66 + 16 * c.fb(1.6, 3)); l = c.ln(8, 60, 2, .14, u, r); d, e, q = c.wo(26, 5, .8, .02); w = 1 - smoothstep(.05, .16, e); fatty = smoothstep(.02, .16, c.fb(3.2, 6) + (r - 1.03) * .8)
    I = c.new(.06 + .1 * f, np.where(l > .42, .14 + .42 * l, .0), .26 + .46 * l, 2, 1); put(I, fatty, .05 * w, .30 + .60 * (1 - w), .72 - .3 * w, 6, 1)
    for i, (a, b, o_) in enumerate(((.62, .030, 0.), (.70, .017, .02), (2.02, .020, -.02), (2.75, .034, .01), (2.86, .016, -.03), (4.30, .015, .02), (4.42, .026, -.01), (5.52, .022, 0.))):
        t = np.hypot(X - (1.058 + o_) * oval(a) * np.cos(a), Y - (1.058 + o_) * oval(a) * np.sin(a)) * (1 + .2 * c.fb(9, 70. + i)) - b; put(I, S(t - .010, .008), .1, .6, .6, 2, 1, '#e6b09c'); put(I, S(t, .006), .1, .5, .16, 5, 1, mix(lin('#5d0c14'), lin('#c0242a'), S(c.wo(70, 40)[0] - .32, .12)))
    d, e, q = c.wo(22, 7, .8, .03, u, r, 2.6); cl = smoothstep(.0, .10, e); put(I, S(r - RM - wv * .6, .010), .10 + .35 * S(c.wo(60, 9, .8, 0, u, r, 1.6)[0] - .16, .08), cl * (.40 + .30 * l + .15 * q), .40 + .30 * cl * (.5 + .5 * l), 9, 3, mix(lin('#eab9a4'), mix(lin('#a8463c'), lin('#dd8d78'), np.clip(l + .3 * (q - .5), 0, 1)), cl)); put(I, S(np.abs(r - RI - .045 - wv) - .007, .006), .25, .1, .70, 6, 3, '#fdf0cf'); put(I, S(r - RI - .036 - wv, .008), .06, .50, .60, 2, 2, mix(lin('#e9c4b2'), lin('#fdeee0'), l))
    old = [a.copy() for a in I]; p = plaque(th); inner = RI - p; q = (r - inner) / np.maximum(p, 1e-3); pl = (r < RI + .036 + wv) & (r > inner); fi = c.ln(9, 46, 12, .25, u, r); put(old, pl.astype(F), .05, .12 + .46 * fi, .46 + .30 * fi, 2, 2, mix(lin('#d9a08e'), lin('#fbe9da'), fi))
    # the soft heart of it under its cap: fatty rubble, foam at its shoulders, needles of cholesterol, chalk in hard plates
    core = pl * smoothstep(.20, .34, q + .16 * c.fb(5, 13)) * smoothstep(1.05, .90, q + .05 * c.fb(9, 3)) * smoothstep(.13, .30, p); lum = np.clip(.5 + 1.2 * c.fb(8, 17), 0, 1); rub = np.clip(.5 + 1.1 * c.fb(34, 23), 0, 1); put(old, core, .06, .5, .42 + .24 * rub, 6, 2, mix(mix(lin('#b5762c'), lin('#e8bd56'), lum), lin('#f7dc94'), rub * .55))
    d, e, qq = c.wo(38, 25, .7, .02); fo_ = pl * smoothstep(.10, .26, q) * smoothstep(1.05, .95, q) * smoothstep(.10, .17, p) * smoothstep(.36, .24, p) * smoothstep(-.05, .12, c.fb(5, 29)); put(old, fo_ * S(d - .40, .10), .06, .5, .62 + .2 * (1 - d), 6, 2, mix(lin('#fff2cf'), lin('#e2b35e'), smoothstep(.12, .40, d)))
    put(old, core * smoothstep(.16, .30, c.fb(4.2, 37)) * .8, .1, .4, .40, 5, 2, '#8c2a22')
    for a_, k_ in ((.55, 15), (.92, 16), (.15, 18)): d, e, qq = c.wo(7.5, k_, .95, .012, X * np.cos(a_) + Y * np.sin(a_), Y * np.cos(a_) - X * np.sin(a_), 9.); put(old, core * S(d - .30, .06) * (qq > .60), .02, .5, .34, 6, 2, '#fffdf4')
    cq = c.fb(2.9, 19) + .10 * c.fb(11, 5); dk, ek, _ = c.wo(16, 33, .9, .03); ca = core * S(-(cq - .13), .035); put(old, S(np.abs(cq - .13) - .012, .02) * core, .3, .4, .46, 2, 2, '#a06a58'); put(old, ca, .02, .5, .80 + .12 * c.fb(20, 8) - .30 * smoothstep(.05, .0, ek), 2, 2, mix(lin('#cdc6bb'), lin('#fffefa'), smoothstep(.0, .07, ek) * (.8 + .4 * c.fb(24, 8))))
    T = np.where((r <= RI) & (r > inner), np.clip((RI - r) / np.maximum(p, 1e-3), 0, 1), 9.).astype(F); T = np.where((r > RI) & (r < RI + .036 + wv), .02, T); m = m0 | ((r <= RI) & (r > inner)); I[2][~m0] = 0; I[3][~m0] = 0; INFO['artery'] = {'open': [round(float((((r < RI) & ~(T <= t)).sum()) / (r < RI).sum()), 4) for t in (0, .2, .4, .6, .8, 1)]}; return c, m, I, old, T, artery3

pics = {}; meshes = {}; HALF = {}
for name, fn in (('ovary', ovary), ('pituitary', pituitary), ('heart', heart), ('artery', artery)):
    c, m, I, old, T, sdf = fn(); HALF[name] = c.h; say(name, INFO[name]); e = m.astype(np.uint8)
    for A in (I, old): A[2][:] = np.clip(A[2], .09, 1) * (m if name != 'artery' or A is old else (I[3] > 0)); A[2][A[3] == 0] = 0; A[3][~m] = 0; A[4][~m] = 0; A[5][~m] = nd.grey_dilation(A[5], (5, 5, 1))[~m]
    two = lambda i: np.concatenate([I[i], old[i]], 1)
    pics[f'{name}_z'] = webp(np.clip(two(2), 0, 1) * 255, 84 if HI else 80); pics[f'{name}_c'] = webp(np.sqrt(np.clip(two(5), 0, 1) * LIT) * 255, 87 if HI else 83)
    pics[f'{name}_d'] = webp((two(3).astype(F) + 16 * two(4).astype(F)), 101); pics[f'{name}_t'] = webp(np.where(T > 1, 255, 4 + T * 240), 90 if HI else 86)
    if LOOK:
        img = two(5) * (.80 + .26 * two(2))[..., None] * (two(2) > .055)[..., None]; Image.fromarray((np.sqrt(np.clip(img, 0, 1)) * 255).astype(np.uint8)).save(f'{LOOK}/aged_{name}.png'); continue
    # the body behind the cut: the same field, open at the cut
    if name == 'artery':
        z = np.linspace(0, -2.3, 60 if HI else 34); na = 220 if HI else 110; a = np.linspace(0, 2 * np.pi, na + 1); Z, A_ = np.meshgrid(z, a, indexing='ij'); i = (np.arange(len(z) - 1)[:, None] * (na + 1) + np.arange(na)[None]).ravel(); q = np.concatenate([np.stack([i, i + na + 2, i + 1], 1), np.stack([i, i + na + 1, i + na + 2], 1)]); cs, sn = np.cos(A_).ravel(), np.sin(A_).ravel(); zz = Z.ravel(); ov = oval(A_.ravel())
        bump = .030 * nb.fbm(np.stack([RO * cs, RO * sn, zz * 1.], 1).astype(F) * F([1, 1, 1]), 3.4, 3); ro = RO + bump; ro = ro * ov; body = Mesh(np.stack([ro * cs, ro * sn, zz], 1), q, np.stack([cs, sn, 0 * cs], 1)); body.nrm = norm(np.stack([cs, sn, 0 * cs], 1) - .0).astype(F)
        inner = Mesh(np.stack([RI * ov * cs, RI * ov * sn, zz], 1), q[:, ::-1], np.stack([-cs, -sn, 0 * cs], 1)); inner.set(mem=(plaque(A_.ravel(), zz) * ov / GROW['artery']).astype(F))
        # (the blood further in: no black hole at the far end)
        ed = Mesh(np.concatenate([F([[0, 0, -2.16]]), np.stack([RI * ov[:na] * cs[:na] * 1.01, RI * ov[:na] * sn[:na] * 1.01, np.full(na, -2.22)], 1).astype(F)]), np.stack([np.zeros(na, int), 1 + np.arange(na), 1 + (np.arange(na) + 1) % na], 1), np.tile(F([[0, 0, 1]]), (na + 1, 1))); ed.set(mem=0.); MS = {'artery': body, 'lumen': inner, 'blood': ed}
    else:
        h = .022 if HI else .034; f = lambda P: np.maximum(sdf(P), P[:, 2]).astype(F); b = solid(f, (-1.75, -1.4, -2.6 if name == 'heart' else -1.1), (1.75, 1.5, .12), h, 90000 if HI else 20000, project=2); t = b.pos[b.idx]; flat = (np.abs(t[:, :, 2]) < h * .30).all(1); b.idx = b.idx[~flat]; b = tidy(b); on = b.pos[:, 2] > -h * .4; b.nrm = grad(sdf, b.pos, h * .7); b.pos[on, 2] = np.minimum(b.pos[on, 2], 0); MS = {name: b}
    sc = Scene(list(MS.values())); P = nz.fbm; 
    for k, b in MS.items():
        bake(b, sc, KEY, 160 if HI else 96, reach=.6, thick=.05); even(b, 'ao'); even(b, 'key', 2); p = b.pos; n1 = nz.fbm(p, 2.4, 3)[:, None]; n2 = nz.fbm(p, 9., 3)[:, None]; ve = smoothstep(.035, .0, np.abs(nz.fbm(p + 3, 1.9, 3)))[:, None]
        col = {'ovary': lin('#dcb3a2') * (1 + .35 * n1) * (1 - .55 * ve * F([.2, .8, .7])), 'pituitary': lin('#d58a76') * (1 + .4 * n1) * (1 - .5 * ve * F([.1, .8, .7])), 'heart': lin('#a83c36') * (1 + .5 * n2), 'artery': lin('#cf9f86') * (1 + .5 * n1) * (1 - .6 * ve * F([.1, .8, .8])), 'lumen': lin('#e59a86') * (1 + .15 * n2), 'blood': lin('#7c1218') * (1 + .3 * n1)}[k]
        if k == 'pituitary': w = smoothstep(-.05, .10, pit_f(p) - pit_b(p))[:, None]; w = np.maximum(w, smoothstep(.45, .7, p[:, 1])[:, None]); col = col * (1 - w) + lin('#e9d9c9') * (1 + .3 * n1) * w
        if k == 'heart':
            out = smin(lv(p, .98, 2.25), rv(p), .20); w = smoothstep(-.06, -.02, out)[:, None]; g = np.minimum(np.abs(np.arctan2(p[:, 1] - 0, p[:, 0] + .22) - 1.55), np.abs(np.arctan2(p[:, 1], p[:, 0] + .22) + 1.55)); ft = (smoothstep(.55, .12, g + .35 * n1[:, 0]) * smoothstep(-2.2, -.6, p[:, 2]))[:, None] * w; col = col * (1 - ft) + lin('#efd08c') * (1 + .3 * n2) * ft; col = col * (1 - .35 * ve * w)
        b.set(col=np.clip(col, 0, 1), gloss=.75 if k not in ('ovary', 'heart') else .5)
        if k == 'ovary': b.set(mem=furrow(p) * smoothstep(.0, .16, -p[:, 2]))
        if k == 'heart': b.set(mem=thin(p) * smoothstep(-.02, .04, -ovl(p)))
        if k == 'blood': b.at['sky'] = b.at['sky'] * 0 + .5; b.at['key'] = b.at['key'] * 0 + .25; b.at['ao'] = b.at['ao'] * 0 + .8
        b.at.setdefault('mem', np.zeros(len(p), F)); b.set(room=0.); meshes[k] = b; say(k, b.tris)
if LOOK: sys.exit()
say({k: round(len(v) / 1e6, 2) for k, v in pics.items()}); s_ = '_hi' if HI else ''
pack(f'{OUT}/aged{s_}.bin', meshes, extra={'half': HALF, 'share': INFO, 'grow': GROW}, more=pics)
