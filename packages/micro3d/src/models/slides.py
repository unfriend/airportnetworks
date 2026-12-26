"""The study's 29 organs, a drawn piece of each: python slides.py <data folder> [--hi] [--look <folder>]. Each piece has the outline and the districts the study's own
map of that organ shows, every district with the share read off that map (packages/micro/src/data/figures.json: MICRO_DATA.figures.atlas); the lung and the
gullet, which that figure leaves out, are drawn after the textbook. None of them is a slide of a person. Written: the pictures (the blue dye, the pink dye, the relief, each organ a
square of one sheet) and, for the cities, a grid of tiles an organ, each with the district it lies in.
"""
import sys, io, json, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
from paint import worley, stain

OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '../../data'; HI = '--hi' in sys.argv
N = 448; COLS = 6; g = (np.arange(N) + .5) / N * 2 - 1; X, Y = np.meshgrid(g, -g); X = X.astype(F); Y = Y.astype(F); nz = Noise(3); nw = Noise(8)
P3 = lambda s=0.: np.stack([X, Y, np.full_like(X, s)], -1).reshape(-1, 3)
fb = lambda f, s=0., n=3, k=nz: k.fbm(P3(s), f, n).reshape(N, N)
def wo(f, s, j=.85, w=.12):
    p = P3(s * 3.1) * f; p[:, :2] += w * f * np.stack([fb(2.2, s + 1).ravel(), fb(2.2, s + 5).ravel()], 1) ; d, e, v, r = worley(p.astype(F) * F([1, 1, .001]) + F([0, 0, .5 + s]), int(s * 10) + 3, j); return d.reshape(N, N), e.reshape(N, N), r.reshape(N, N)
TYPES = ['adipose tissue', 'cardiac muscle', 'connective tissue', 'glandular tissue', 'lining epithelium', 'lymphoid structure', 'neuronal tissue', 'skeletal muscle', 'smooth muscle', 'vascular tissue']; T_ = {k: i + 1 for i, k in enumerate(TYPES)}
AD, CA, CO, GL, EP, LY, NE, SK, SM, VA = range(1, 11)
rot = lambda a: (X * np.cos(a) + Y * np.sin(a), -X * np.sin(a) + Y * np.cos(a))
ell = lambda x, y, a, b: np.sqrt((x / a) ** 2 + (y / b) ** 2)

class Piece:
    def __init__(s, name, mask): s.name = name; s.m = mask; s.d = np.zeros((N, N), np.uint8); s.doms = []; s.depth = nd.distance_transform_edt(mask) / N * 2
    def dom(s, name, typ, tex): s.doms.append((name, typ, tex)); return len(s.doms)
    def split(s, field, parts, where=None):
        """the places of `where` in the order of the field (small first), a share of the whole piece each; the last takes what is left"""
        w = (s.m & (s.d == 0)) if where is None else where & s.m & (s.d == 0); v = field[w]; o = np.argsort(v, kind='stable'); lab = np.zeros(len(v), np.uint8); tot = s.m.sum(); a = 0
        for i, (dm, sh) in enumerate(parts): b = len(v) if sh is None else min(len(v), a + int(round(sh * tot))); lab[o[a:b]] = dm; a = b
        q = s.d[w]; q[lab > 0] = lab[lab > 0]; s.d[w] = q; return s
    def share(s): return {n: round(float((s.d == i + 1).sum() / s.m.sum()), 3) for i, (n, _, _) in enumerate(s.doms)}
def ragged(m, a=.05, f=5, s=1.): return m + a * fb(f, s) + a * .35 * fb(f * 4, s + 2)
O = []
def piece(name, sdf, **k): p = Piece(name, ragged(sdf, **k) < 0); O.append(p); return p

# ---------------------------------------------------------- the 29 pieces --
p = piece('Adipose', ell(X, Y, .92, .72) - 1 + .55 * np.clip(fb(2.6, 4) + .12, 0, 1) * 2.2, a=.12); a = p.dom('lymph node', LY, 'lymph'); b = p.dom('connective tissue and adipose tissue', CO, 'fat'); p.split(np.hypot(X - .42, Y + .30) + .12 * fb(4, 2), [(a, .13), (b, None)])
x, y = rot(.35); p = piece('Adrenal Gland', ell(x, y - .35 * x * x + .1, .92, .52) - 1, a=.03); e = p.dom('tissue edge', CO, 'loose'); c = p.dom('adrenal cortex', GL, 'cords'); m = p.dom('fibroadipose tissue', CO, 'fat'); p.split(p.depth + .02 * fb(8, 3), [(e, .14)]); p.split(-(x * .35 - y) * -1 * 0 + (y - .5 * x) + .10 * fb(4, 7), [(c, .33), (m, None)])
r = np.hypot(X * 1.02, Y); p = piece('Artery', np.maximum(r - .86, .34 + .05 * np.cos(np.arctan2(Y, X) * 2) - r), a=.02); i = p.dom('tunica intima', CO, 'intima'); m = p.dom('tunica media', SM, 'media'); o = p.dom('tunica adventitia', CO, 'loose'); p.split(r + .03 * fb(3, 2) - .05 * np.cos(np.arctan2(Y, X) + 1), [(i, .38), (m, .38), (o, None)])
u = X + .12 * Y * Y; p = piece('Bladder', np.maximum(np.abs(u) - .40, np.abs(Y) - .93), a=.04); o = p.dom('adventitia subserosa', CO, 'fat2'); m = p.dom('muscularis', SM, 'bundles'); i = p.dom('mucosa', EP, 'folds'); p.split(u + .05 * fb(4, 3), [(o, .28), (m, .63), (i, None)])
# the small brain: a tree of white matter, on it two coats of grey
def tree():
    r = rng(5); S = [((0, -.95), (0, -.35))]; T = [((0, -.35), 90, .52, 0)]
    while T:
        (x, y), a, l, k = T.pop(); n = 5 if k == 0 else 3 if k == 1 else 0; e = (x + l * np.cos(np.radians(a)) * .5, y + l * np.sin(np.radians(a)) * .5) if k else (x, y)
        if k: e = (x + l * np.cos(np.radians(a)), y + l * np.sin(np.radians(a))); S.append(((x, y), e))
        if k == 0:
            for q in np.linspace(168, 12, 7): T.append(((x, y), q + r.normal(0, 4), .62 + .18 * np.sin(np.radians(q)) , 1))
        elif k == 1:
            for t in (.42, .64, .84):
                for sg in (-1, 1): T.append(((x + (e[0] - x) * t, y + (e[1] - y) * t), a + sg * r.uniform(42, 60), .20 * (1.25 - .5 * t), 2))
    return S
D = np.full((N, N), 9., F)
for (x0, y0), (x1, y1) in tree(): vx, vy = x1 - x0, y1 - y0; t = np.clip(((X - x0) * vx + (Y - y0) * vy) / (vx * vx + vy * vy + 1e-9), 0, 1); D = np.minimum(D, np.hypot(X - x0 - t * vx, Y - y0 - t * vy))
p = piece('Brain', np.where(Y < -.42, np.maximum(np.abs(X) - .13, -Y - .93), D - .118), a=.012, f=9); w = p.dom('cerebral medulla', NE, 'white'); gr = p.dom('granular layer', NE, 'granular'); mo = p.dom('molecular layer', NE, 'molecular'); p.split(D + .012 * fb(9, 2) - .2 * (Y < -.42), [(w, .15), (gr, .36), (mo, None)])
x, y = rot(-.5); p = piece('Breast', np.maximum(ell(x, y, .90, .60) - 1, .62 - ell(x - .1, y + .62, .8, .7)) , a=.10); c = p.dom('connective tissue', CO, 'dense'); f = p.dom('fibromuscular tissue', CO, 'dense2'); d = p.dom('ductal tissue', GL, 'acini'); q = p.dom('adipose tissue', AD, 'fat'); dd, ee, rr = wo(5, 2); p.split(p.depth + .10 * fb(5, 3), [(q, .04)]); p.split(dd + (rr > .32) * 9, [(d, .08)]); p.split(fb(2.4, 8), [(f, .26), (c, None)])
p = piece('Cervix', np.maximum(np.maximum(X - .52 + .25 * (Y < 0) * Y * -1.0, -X - .30 - .42 * (Y + .55)), np.abs(Y) - .92), a=.04); e = p.dom('tissue edge', CO, 'loose'); s = p.dom('cervical stroma', CO, 'dense'); q = p.dom('squamous epithelium', EP, 'squam'); p.split(-(X + .25 * np.clip(Y, -1, 0) * -1.0) + .02 * fb(9, 3), [(q, .09)]); p.split(p.depth, [(e, .11), (s, None)])
t = Y * 1.0; u = X - .30 * np.sin(t * 3.4) ; p = piece('Colon', np.maximum(np.abs(u) - .33 - .05 * np.cos(t * 26) * (np.abs(t) > .1), np.abs(t) - .90), a=.03); m = p.dom('mucosa', EP, 'crypts'); s = p.dom('submucosa', CO, 'loose'); q = p.dom('muscularis', SM, 'bundles'); p.split(-u + .03 * np.cos(t * 26) + .04 * fb(5, 3), [(m, .41), (s, .36), (q, None)])
u = np.hypot(X * .8, Y + .9) - 1.1; p = piece('Esophagus', np.maximum(np.abs(u) - .42, np.abs(X) - .86), a=.03); q = p.dom('squamous epithelium', EP, 'squam'); la = p.dom('lamina propria', CO, 'loose'); s = p.dom('submucosa', CO, 'dense'); gl_ = p.dom('submucosal gland', GL, 'acini'); mu = p.dom('muscularis', SM, 'bundles'); v = -u + .022 * np.sin(np.arctan2(X, Y + .9) * 46) + .03 * fb(4, 5); p.split(v, [(q, .14), (la, .12)]); dd, ee, rr = wo(6, 4); lo = np.quantile(v[p.m], .52); p.split(dd + 9 * (rr > .5) + 9 * (v > lo), [(gl_, .05)]); p.split(v, [(s, .20), (mu, None)])
r = np.hypot(X, Y); th = np.arctan2(Y, X); fo = .30 + .13 * np.sin(th * 9 + 3 * r) + .06 * np.sin(th * 17 - 8 * r); p = piece('Fallopian Tube', np.maximum(r - .86, np.minimum(.04 + .30 * np.clip(np.sin(th * 9 + 5 * r) - .52, 0, 1) - r, .55 - r)), a=.015); m = p.dom('mucosa', EP, 'folds'); q = p.dom('muscularis', SM, 'media'); f = p.dom('fibromuscular tissue', CO, 'loose'); p.split(r + .03 * fb(4, 2), [(m, .32), (q, .42), (f, None)])
x, y = rot(.3); p = piece('Heart', np.maximum(np.maximum(-x * .8 + y * .75 - .62, x * .9 + y * .6 - .66), np.maximum(-y - .72, .27 - ell(x - .05, y + .18, 1.15, .75))), a=.05); c = p.dom('connective tissue', CO, 'loose'); m = p.dom('myocardium', CA, 'cardiac'); p.split(p.depth + .05 * fb(4, 3), [(c, .08), (m, None)])
p = piece('Kidney', np.maximum(np.abs(X), np.abs(Y)) - .82, a=.05); c = p.dom('connective tissue', CO, 'loose'); q = p.dom('renal glomeruli', GL, 'glomeruli'); m = p.dom('medulla', GL, 'cords'); t = p.dom('medulla kidney tubules', GL, 'tubules'); p.split(p.depth + .02 * fb(6, 3), [(c, .12)]); p.split(-Y - .25 * np.abs(X) ** 2 * 1.6 + .10 * fb(3, 5), [(q, .24)]); p.split(fb(4, 9), [(m, .05), (t, None)])
x, y = rot(.12); p = piece('Liver', np.maximum(np.abs(x) - .84 - .08 * y, np.abs(y) - .74 + .10 * x), a=.03); d, e, r = wo(4.2, 6); pv = p.dom('portal vein', VA, 'portal'); c = p.dom('connective tissue', CO, 'loose'); q = p.dom('liver parenchyma', GL, 'liver'); p.split(e * 1.0 + .3 * (r > .62) + .5 * (d < .52), [(pv, .09)]); p.split(np.minimum(p.depth, .10 + .5 * np.clip(fb(3, 8) + .28, 0, 1)), [(c, .17), (q, None)])
p = piece('Lung', ell(X + .05 * Y, Y, .88, .84) - 1, a=.05); d, e, r = wo(2.1, 9); v = p.dom('vessels and connective tissue', VA, 'vessel'); c = p.dom('connective tissue', CO, 'loose'); q = p.dom('lung parenchyma', CO, 'alveoli2'); al = p.dom('alveolar space', GL, 'alveoli'); p.split(d + 9 * (r > .45), [(v, .06), (c, .07)]); p.split(fb(2.6, 4), [(q, .28), (al, None)])
p = piece('Minor Salivary Gland', np.maximum(ell(X, Y + .12, .46, .80) - 1, Y - .93) if False else np.minimum(ell(X, Y + .18, .50, .74) - 1, ell(X + .04, Y - .45, .30, .48) - 1), a=.05); d, e, r = wo(4.4, 7); mu = p.dom('muscularis', SM, 'bundles'); ep = p.dom('mucosa', EP, 'squam'); q = p.dom('glandular and ductal elements', GL, 'acini'); s = p.dom('submucosa', CO, 'dense'); f = p.dom('fibroadipose tissue', CO, 'fat2'); p.split(-Y + .1 * fb(4, 2), [(mu, .09)]); p.split(-X + .10 * np.abs(Y) + .02 * fb(8, 3), [(ep, .08)]); p.split((r > .52) * 1. + .1 * d, [(q, .28)]); p.split(fb(2.6, 5), [(s, .23), (f, None)])
p = piece('Muscle', np.maximum(ell(X, Y, .90, .78) - 1, .24 - ell(X - .55, Y - .42, 1., .8)), a=.07); d, e, r = wo(3.4, 3); f = p.dom('fibroadipose tissue', CO, 'fat2'); m = p.dom('skeletal muscle', SK, 'skeletal'); p.split(e + .10 * fb(5, 4), [(f, .31), (m, None)])
C6 = [(-.36, .36, .36), (.36, .42, .33), (.52, -.20, .30), (.02, -.02, .30), (-.52, -.26, .32), (.02, -.56, .33)]; q = np.min([np.hypot(X - a, Y - b) / c for a, b, c in C6], 0); p = piece('Nerve', np.where(q < 1.24, -1, 1) * np.abs(q - 1.24) * .3, a=.03); n = p.dom('nerve fibers', NE, 'fibres'); e = p.dom('epineurium', CO, 'loose'); p.split(q, [(n, .48), (e, None)])
p = piece('Ovary', np.maximum(ell(X, Y + .42, .92, 1.16) - 1, -Y - .50), a=.02); a = np.minimum(1 - ell(X, Y + .42, .92, 1.16), 9); e = p.dom('tissue edge', EP, 'thin'); c = p.dom('ovarian cortex', EP, 'follicles'); v = p.dom('fibrovascular tissue', CO, 'vessel'); al = p.dom('corpus albicans', CO, 'scar'); s = p.dom('ovarian stroma', CO, 'dense'); p.split(a, [(e, .07), (c, .27)]); p.split(fb(6, 3), [(v, .03)]); d, ee, r = wo(3.2, 5); p.split(d - .3 * a, [(al, .44), (s, None)])
p = piece('Pancreas', np.maximum(np.maximum(-Y - .62, Y * .62 + X * .80 - .62), Y * .62 - X * .86 - .66), a=.09); d, e, r = wo(4.6, 8, .8, .16); c = p.dom('connective tissue', CO, 'fat2'); q = p.dom('pancreatic parenchyma', GL, 'pancreas'); p.split(e * (.6 + .8 * r), [(c, .25), (q, None)])
p = piece('Pituitary', np.minimum(ell(X + .08, Y - .10, .82, .70) - 1, (np.hypot(X - .55, Y + .45) - .34) * 1.2), a=.02); q = p.dom('fibromuscular tissue', CO, 'dense'); n = p.dom('neurohypophysis', GL, 'white'); a = p.dom('adenohypophysis', GL, 'pituitary'); p.split(np.hypot(X - .60, Y + .50) + .04 * fb(4, 2), [(n, .12)]); p.split(p.depth, [(q, .06), (a, None)])
p = piece('Prostate', np.maximum(np.abs(X + .06 * Y), np.abs(Y)) - .80, a=.05); d, e, r = wo(5.4, 11); a = p.dom('prostatic acini', GL, 'acini'); f = p.dom('fibromuscular tissue', CO, 'dense2'); p.split(-e + .5 * fb(2.4, 6) + .3 * (r > .7), [(a, .43), (f, None)])
u = X + .05 * np.sin(Y * 3); p = piece('Skin', np.maximum(np.abs(u) - .36 * np.sqrt(np.clip(1.06 - (Y / .95) ** 2, .05, 1)), np.abs(Y) - .93), a=.02); e = p.dom('epidermis', EP, 'squam'); q = p.dom('papillary dermis', CO, 'dense'); r_ = p.dom('reticular dermis', CO, 'thick'); s = p.dom('subdermis', CO, 'fat2'); p.split(u + .018 * np.sin(Y * 70) + .02 * fb(6, 3), [(e, .09), (q, .27), (r_, .38), (s, None)])
R = np.hypot(X, Y + .62); th = np.arctan2(X, Y + .62); p = piece('Small Intestine', np.maximum(np.maximum(R - 1.28 - .035 * np.sin(th * 64), .62 - R), np.abs(th) - .82), a=.02); m = p.dom('mucosa', EP, 'villi'); pe = p.dom('lymphoid Peyer patches', LY, 'lymph'); s = p.dom('submucosa', CO, 'loose'); q = p.dom('muscularis', SM, 'bundles'); p.split(-R + .035 * np.sin(th * 64), [(m, .15)]); p.split(-R * 1.6 + .75 * np.abs(np.sin(th * 5.2 + .6)) ** 2 + .05 * fb(6, 3), [(pe, .22)]); p.split(-R + .03 * fb(5, 3), [(s, .26), (q, None)])
p = piece('Spleen', np.maximum(np.abs(X) - .56, np.abs(Y) - .90) + .22 * np.clip(np.hypot(np.abs(X) - .30, np.abs(Y) - .64) - .26, 0, 1) * 1.5, a=.03); d, e, r = wo(8, 4); q = p.dom('tissue edge', CO, 'dense'); c = p.dom('connective tissue', CO, 'dense'); s = p.dom('stroma', CO, 'spleen'); p.split(p.depth, [(q, .05)]); p.split(d + .5 * (r > .5), [(c, .10), (s, None)])
u = X + .06 * np.sin(Y * 5) ; p = piece('Stomach', np.maximum(np.abs(u) - .48, np.abs(Y) - .92), a=.05); f = p.dom('mucosa epithelium', EP, 'villi'); gl_ = p.dom('mucosa', EP, 'crypts'); s = p.dom('submucosa', CO, 'loose'); q = p.dom('muscularis', SM, 'bundles'); p.split(u + .05 * np.sin(Y * 9) + .03 * fb(4, 3), [(f, .13), (gl_, .21), (s, .16), (q, None)])
p = piece('Testis', ell(X, Y, .84, .88) - 1, a=.07); c = p.dom('connective tissue', CO, 'loose'); q = p.dom('seminiferous tubules', GL, 'seminiferous'); p.split(.8 * fb(2.2, 5) + .5 * Y + .3 * p.depth, [(c, .38), (q, None)])
p = piece('Thyroid', ell(X, Y - .15 * X * X, .88, .62) - 1, a=.04); d, e, r = wo(3.0, 12); c = p.dom('connective tissue', CO, 'dense'); q = p.dom('thyroid follicles', GL, 'colloid'); p.split(np.minimum(p.depth * 1.8, e + .04), [(c, .37), (q, None)])
p = piece('Uterus', np.maximum(np.maximum(np.abs(X + .1 * Y) - .88, np.abs(Y - .1 * X) - .72), .20 - np.where(ell(X, Y, 1, .5) < 1, ell(X, Y, .95, .42), 1)), a=.04); r = ell(X, Y, .95, .42); e = p.dom('endometrium', EP, 'crypts'); c = p.dom('connective tissue', CO, 'loose'); m = p.dom('myometrium', SM, 'bundles'); p.split(r + .10 * fb(6, 3), [(e, .14)]); p.split(p.depth, [(c, .08), (m, None)])
x, y = rot(.1); p = piece('Vagina', ell(x, y + .1 * (x * x), .54, .90) - 1, a=.03); q = p.dom('squamous epithelium', EP, 'squam'); la = p.dom('lamina propria', CO, 'loose'); m = p.dom('muscularis', SM, 'bundles'); c = p.dom('connective tissue', CO, 'dense'); u = x + .25 * y + .02 * np.sin(y * 40) + .03 * fb(5, 3); p.split(-x * 0 + (x + .54 * np.sqrt(np.clip(1 - (y / .90) ** 2, 0, 1))) + .015 * np.sin(y * 40), [(q, .09)]); p.split(u, [(la, .41), (m, .42), (c, None)])
O.sort(key=lambda p: p.name); assert len(O) == 29, len(O); say('29 pieces')

# --------------------------------------------------- how each kind of district looks --
def tex(kind, p, s):
    """(blue, pink, relief) over the whole square"""
    f = .5 + .5 * fb(26, s); v = .5 + .5 * fb(7, s + 3); w = np.stack([fb(3.2, s + 1), fb(3.2, s + 2)], -1); ln = lambda fx, fy, k=9: .5 + .5 * nz.fbm(np.stack([(X + .22 * w[..., 0]) * fx, (Y + .22 * w[..., 1]) * fy, np.full_like(X, s + k)], -1).reshape(-1, 3), 1., 2).reshape(N, N); dots = lambda fr, r, sd=1, lim=0.: (lambda q: np.clip((r - q[0] / fr) * N / 2 + .5, 0, 1) * (q[2] > lim))(wo(fr, s + sd, .85, 0.))
    n1 = dots(95, .0048, 1, .35)
    if kind in ('loose', 'thin'): l = ln(5, 46); g_ = smoothstep(.30, .55, l); return .05 + .35 * n1 * g_, .16 + .44 * g_ * (.7 + .3 * f), .25 + .45 * g_
    if kind in ('dense', 'dense2', 'thick', 'intima'): l = ln(9 if kind != 'dense2' else 30, 40 if kind != 'dense2' else 12); g_ = smoothstep(.2, .55, l); a = {'dense': .50, 'dense2': .60, 'thick': .72, 'intima': .40}[kind]; return .07 + .40 * n1, a * (.62 + .38 * g_), .35 + .35 * g_
    if kind in ('fat', 'fat2'): d, e, r = wo(24 if kind == 'fat' else 19, s, .8, .02); wl = 1 - smoothstep(.05, .16, e); st = smoothstep(.0, .3, fb(4, s + 7) + (.10 if kind == 'fat2' else -.12)); l = ln(6, 40); return .05 * wl + .10 * st, np.maximum(.42 * wl, st * (.32 + .25 * l)), .10 + .5 * np.maximum(wl, st)
    if kind == 'scar': l = ln(12, 30); return np.full_like(X, .03), .34 + .14 * l, .55 + .2 * l
    if kind in ('bundles', 'media'): 
        if kind == 'media': r = np.hypot(X, Y); th = np.arctan2(Y, X); l = .5 + .5 * nz(np.stack([np.cos(th) * 3, np.sin(th) * 3, r * 60], -1).reshape(-1, 3).astype(F), 1.).reshape(N, N); return .16 + .5 * n1 * .8, .66 + .22 * l, .5 + .2 * l
        d, e, r = wo(9, s, .8, .05); cl = smoothstep(.02, .12, e); l = ln(30, 8); return .12 * cl + .45 * n1 * cl, cl * (.62 + .22 * l + .12 * r) + .06, .2 + .5 * cl
    if kind in ('cardiac', 'skeletal'): d, e, r = wo(12 if kind == 'skeletal' else 15, s, .8, .10); cl = smoothstep(.03, .16, e); l = ln(10, 60); return .08 + .35 * n1 * cl, cl * (.80 + .20 * r) * (.75 + .25 * l) + .05, .2 + .5 * cl
    if kind == 'white': l = ln(6, 40); return .07 + .4 * n1, .34 + .14 * l, .45 + .15 * l
    if kind == 'molecular': return .06 + .30 * n1 * .5, .40 + .06 * f, .5 + .1 * f
    if kind == 'granular': n2 = dots(130, .0052, 4); return .62 + .30 * n2, .20 + .1 * f, .55 + .2 * n2
    if kind == 'fibres': d, e, r = wo(48, s, .8, 0); q = np.clip((.0075 - d / 48) * N / 2 + .5, 0, 1); return .10 + .3 * n1, .24 + .36 * q, .3 + .4 * q
    if kind == 'lymph': n2 = dots(120, .0056, 4); d, e, r = wo(6, s, .8, .05); c = smoothstep(.30, .16, d) * (r > .3); return (.72 + .28 * n2) * (1 - .45 * c), .26 + .10 * f, .5 + .15 * n2
    if kind in ('crypts', 'villi', 'folds'):
        # tubes that stand on the wall: rings and rods across the district's own depth
        gy, gx = np.gradient(nd.gaussian_filter(p.depth, 9)); d, e, r = wo(30 if kind == 'crypts' else 22, s, .7, .02); ring = smoothstep(.10, .22, e) * smoothstep(.10, .26, d); hol = smoothstep(.20, .10, d); return .20 + .52 * ring + .3 * n1 * (1 - ring), .32 + .16 * ring - .18 * hol, .4 + .3 * ring - .2 * hol
    if kind == 'squam': l = smoothstep(0, .10, p.depth); return .75 - .42 * l + .2 * n1, .45 + .10 * f, .55 + .1 * f
    if kind in ('acini', 'pancreas'): d, e, r = wo(26 if kind == 'acini' else 34, s, .8, .04); c = smoothstep(.04, .16, e); h = smoothstep(.16, .06, d) * (kind == 'acini'); isl = smoothstep(.12, .07, wo(5, s + 6)[0]) * (kind == 'pancreas'); return (.18 + .55 * c * smoothstep(.10, .42, d)) * (1 - isl) + .16 * isl, (.30 + .22 * c) * (1 - h) + .06 * isl, .25 + .45 * c - .3 * h
    if kind in ('tubules', 'cords'): d, e, r = wo(32, s, .8, .05); c = smoothstep(.05, .18, e); h = smoothstep(.20, .10, d); return .12 + .36 * c * smoothstep(.12, .4, d), (.34 + .30 * c) * (1 - .8 * h * (kind == 'tubules')), .25 + .45 * c - .3 * h * (kind == 'tubules')
    if kind == 'glomeruli': H, E, Z = tex('tubules', p, s + 1); d, e, r = wo(9, s + 2, .8, .03); g_ = smoothstep(.24, .20, d) * (r > .25); rim = smoothstep(.30, .26, d) * (r > .25) - g_; n2 = dots(110, .0050, 5); return H * (1 - g_ - rim) + g_ * (.42 + .4 * n2), E * (1 - g_ - rim) + g_ * .40, Z * (1 - g_ - rim) + g_ * .72 + rim * .08
    if kind == 'liver': d, e, r = wo(7, s, .7, .03); c = smoothstep(.0, .05, e); v_ = smoothstep(.07, .05, d); pl = ln(60, 26); return .16 + .30 * n1, (.50 + .20 * pl) * (.85 + .15 * c) * (1 - .9 * v_), (.45 + .2 * pl) * (1 - .8 * v_)
    if kind in ('portal', 'vessel'): d, e, r = wo(16, s, .8, .02); h = smoothstep(.26, .20, d); rim = smoothstep(.40, .34, d) - h; return .10 + .2 * n1, .34 + .3 * rim + .45 * h * (r > .4), .4 + .35 * rim - .25 * h
    if kind in ('alveoli', 'alveoli2'): d, e, r = wo(26 if kind == 'alveoli' else 32, s, .85, .03); wl = 1 - smoothstep(.07 if kind == 'alveoli' else .16, .15 if kind == 'alveoli' else .28, e); return .38 * wl * (.6 + .6 * n1), .46 * wl, .05 + .6 * wl
    if kind == 'follicles': H, E, Z = tex('dense', p, s); n2 = dots(100, .0052, 4); d, e, r = wo(12, s + 2, .85, .03); q = smoothstep(.20, .15, d) * (r > .55); o_ = smoothstep(.10, .06, d) * (r > .55); return np.maximum(H + .25 * n2, .72 * (q - o_)), E * (1 - q) + .3 * q + .1 * o_, Z + .15 * q
    if kind == 'pituitary': d, e, r = wo(36, s, .8, .04); c = smoothstep(.05, .2, e); return .16 + .30 * c * (r > .7) + .3 * n1, .20 + c * np.where(r < .45, .60, .24), .3 + .4 * c
    if kind == 'spleen': n2 = dots(110, .0050, 4); d, e, r = wo(9, s + 2, .8, .05); q = smoothstep(.26, .20, d) * (r > .35); return .30 + .25 * n2 + .40 * q, .52 * (1 - .6 * q), .45 + .2 * q
    if kind == 'seminiferous': d, e, r = wo(12.5, s, .75, .04); c = smoothstep(.06, .13, e); h = smoothstep(.15, .08, d); n2 = dots(110, .0052, 4); return (.30 + .50 * n2) * c * (1 - h) + .1, (.30 + .08 * f) * c * (1 - .8 * h) + .10, .15 + .55 * c - .35 * h
    if kind == 'colloid': d, e, r = wo(15, s, .85, .03); c = smoothstep(.10, .17, e); rim = smoothstep(.04, .09, e) - c; return .06 + .62 * rim, .28 * (1 - c) + c * (.62 + .22 * r), .3 + .4 * c + .2 * rim
    raise KeyError(kind)
rows = -(-29 // COLS); W, Hh = COLS * N, rows * N; A = [np.zeros((Hh, W), F) for _ in range(3)]; G_ = []; SH = {}
gn = 26 if HI else 18; tiles = []; TT = []; names = []
for i, p in enumerate(O):
    H, E, Z = (np.zeros((N, N), F) for _ in range(3))
    for k, (nm, ty, tx) in enumerate(p.doms):
        a = nd.gaussian_filter((p.d == k + 1).astype(F), .8); h, e, z = tex(tx, p, i * 1.7 + k * .31)
        H += a * h; E += a * e; Z += a * z
    ed = nd.gaussian_filter(p.m.astype(F), .7); sd = 1 + .10 * fb(1.4, i); A_ = [H * ed * sd, E * ed * sd, Z * ed]; y, x = i // COLS * N, i % COLS * N
    for a, b in zip(A, A_): a[y:y + N, x:x + N] = b
    c = N / gn
    for v in range(gn):
        for u in range(gn):
            b = p.d[int(v * c):int((v + 1) * c), int(u * c):int((u + 1) * c)]
            if (b > 0).mean() > .5: q = int(np.bincount(b[b > 0]).argmax()); tiles += [i, u, v, len(names) + q - 1]
    TT += [t for _, t, _ in p.doms]; names += [[nm, t, i] for nm, t, _ in p.doms]; SH[p.name] = p.share(); 
say('painted', len(tiles) // 4, 'tiles')
if '--look' in sys.argv:
    d = sys.argv[sys.argv.index('--look') + 1]; Image.fromarray(stain(A[0], A[1])).save(d + '/slides.png'); Image.fromarray(stain(A[0], A[1])).resize((W // 2, Hh // 2), 3).save(d + '/slides_s.png'); print(json.dumps(SH)[:3000]); sys.exit()
from wall_pic import webp
S = 1 if HI else 2; sm = lambda a: a if S == 1 else a.reshape(Hh // S, S, W // S, S).mean((1, 3)); pic = {'slides_' + c: webp(sm(a) / (1.3 if j < 2 else 1) * 255, 82) for j, (a, c) in enumerate(zip(A, 'hez'))}
pack(f"{OUT}/slides{'_hi' if HI else ''}.bin", {}, extra={'cols': COLS, 'rows': rows, 'grid': gn, 'organs': [p.name for p in O], 'doms': names, 'types': TYPES, 'share': SH}, more={**pic, 'tiles': np.array(tiles, np.uint8)})
