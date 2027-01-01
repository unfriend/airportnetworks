"""The wall's pictures made round: run once after br_sect.py has written data/br_wall.bin and br_wall_s.bin (sets/br_block.js reads them).

br_sect.py paints the section flat, each profile within a dark line. Here every profile swells a little between its borders and is lit from above on the left, as everything else in the brain is; its dark line becomes a
groove in the two colours that meet there; and the gold branches, which were flat bands with blurred marks, get what runs along every such branch (microtubules, 24 nm thick, side by side), and step back to a quieter colour away from the thorn.
Where the profiles lie, the lines and every organelle are br_sect.py's (the real section's); the light, the grooves and the run of each single microtubule are ours.

  python br_relief.py [br_wall.bin] [br_wall_s.bin]      the two files as br_sect.py wrote them (without: those in data/); both are written into data/. A file that has been through here is refused (meta.round)
Places: micrometres from the thorn, as in br_sect.py."""
import os, sys, io, gzip, json, struct, numpy as np
from scipy import ndimage as nd
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, '..', '..', 'data'); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import film, film_read
from br_sect import thorn, ending, axon
F = np.float32; S_ = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, F) - a) / (b - a), 0, 1)); G_ = lambda a, s: nd.gaussian_filter(a, s, mode='nearest')
LIGHT = np.array([-.46, .58, .67]); T0 = (110.1, -774.6)   # (x right, y up, z to us; where the thorn is)
def band(t, a, b, p): return np.clip((b - t) / p + .5, 0, 1) - np.clip((a - t) / p + .5, 0, 1)
class Grain:
    def __init__(s, seed): s.g = G_(np.random.default_rng(seed).normal(size=(256, 256)).astype(F), 1.); s.g /= s.g.std()
    def __call__(s, X, Y, f): return nd.map_coordinates(s.g, [(Y * f) % 256, (X * f) % 256], order=1, mode='grid-wrap').astype(F)
def pics(path): d = gzip.decompress(open(path, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; b = (8 + n + 3) // 4 * 4; return {k: d[b + o:b + o + l] for k, (o, l, *_) in json.loads(d[8:8 + n])['images'].items()}
g1, g2 = Grain(41), Grain(42)
class Plate:
    def __init__(s, c, q):
        s.c = c; s.p = q['w'] / c.shape[1]; s.x0, s.y0 = q['x'] - T0[0] - q['w'] / 2, q['y'] - T0[1] + q['h'] / 2; h, w = c.shape[:2]; s.X, s.Y = np.meshgrid((s.x0 + (np.arange(w) + .5) * s.p).astype(F), (s.y0 - (np.arange(h) + .5) * s.p).astype(F)); s.k = q['k']
    def at(s, a, X, Y): return nd.map_coordinates(a, [(s.y0 - Y) / s.p - .5, (X - s.x0) / s.p - .5], order=1, mode='nearest').astype(F)
def lines(P):
    """where a skin runs: thin and darker than what lies on both its sides (micrometres to the nearest; and the lines themselves, 0 to 1)"""
    l = P.c @ np.array([.3, .5, .2], F); n = max(2, int(round(.030 / P.p))); big = nd.grey_closing(l, footprint=np.hypot(*np.indices((2 * n + 1,) * 2) - n) <= n + .3); dark = (big - l) / np.maximum(big, .02); m = dark > .34; lab, k = nd.label(nd.binary_dilation(m), np.ones((3, 3))); b = nd.find_objects(lab); r = np.array([False] + [max(q[0].stop - q[0].start, q[1].stop - q[1].start) * P.p > .42 for q in b]); m &= r[lab]   # (a speck or a fold inside a profile is no border)
    e = np.minimum(ending(P.X, P.Y), thorn(P.X, P.Y)); m &= ~((e < -.016) & (P.Y > -1.4)); edge = np.where(P.Y > -1.35, np.abs(e), 9.)     # (the ending and the thorn: their outline is known, and what is in them, the bags above all, is no border)
    return np.minimum(nd.distance_transform_edt(~nd.binary_closing(np.pad(m, 9), iterations=max(1, min(8, int(round(.009 / P.p)))))[9:-9, 9:-9]).astype(F) * P.p, edge), G_((m * S_(.20, .42, dark)).astype(F), .6)
def gold(c): v = np.sqrt(np.maximum(c, 0)); return S_(.20, .34, v[..., 0] - v[..., 2]) * S_(-.02, .05, v[..., 0] - v[..., 1])
def swell(d, p):
    """how each place leans, from how far the nearest border is: a rounded edge, and the broad profiles a slow swelling besides"""
    q = np.clip(d / .075, 0, 1); h = .050 * np.sqrt(np.maximum(1 - (1 - q) ** 2, 0)) + .050 * S_(0, .42, d); h = G_(h, max(.7, .006 / p)); y, x = np.gradient(h, p); n = np.stack([-x, y, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return (n @ LIGHT / LIGHT[2]).astype(F)
def trunk(far, p):
    """a whole branch's own roundness, as light: a cable over a micrometre thick"""
    h = G_(.42 * np.sqrt(np.maximum(1 - (1 - np.clip(far / .95, 0, 1)) ** 2, 0)), .09 / p); y, x = np.gradient(h, p); n = np.stack([-x, y, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return (n @ LIGHT / LIGHT[2]).astype(F)
def rails(far, P):
    """the microtubules of a gold branch: far: how far inside its skin. Lines at even steps from the skin, each with its own way and its own ends; near by two dark walls with a pale middle"""
    st = .068; u = far / st + .22 * g1(P.X + .37 * P.Y, P.Y, .9) + .07 * g2(P.X, P.Y, 2.6); i = np.floor(u); d = np.abs(u - i - .5 - .22 * np.sin(i * 12.9)) * st; on = S_(-.05, .30, g2(P.X * .7 + i * 17.3, i * 7.1, .42)) * S_(.045, .09, far); return d, on
def round_(P, D, M, rail, weak=None, big=None):
    c, p = P.c, P.p; sh = swell(D, p); sh = 1 + (sh - 1) * np.clip((.030 / p) ** .5, .55, 1.); body = (1 - M)[..., None]; s = max(1.2, .022 / p); fill = G_(c * body, (s, s, 0)) / (G_(body, (s, s, 0)) + 1e-3)
    o = c * (1 - .62 * M[..., None]) + fill * (.40 * .62) * M[..., None]; g = gold(fill) * (1 - S_(.0, .9, M) * .5); X, Y = P.X, P.Y; l = o @ np.array([.3, .5, .2], F)
    if rail is not None:     # (the gold: its marks sharper, its threads, and quieter away from the thorn)
        wide = G_(l, max(1., .05 / p)); o = o * (1 + g * .75 * np.clip((l - wide) / np.maximum(wide, .02), -.5, .35))[..., None]; d, on = rail; on = on * g * (Y < -.95 - .30 * X) + on * g * (Y > 1.0); a = np.clip(.016 / p, .35, 1.)
        o = o * (1 - .30 * a * on * np.clip(.5 - (d - .013) / max(p, .0015), 0, 1))[..., None] if p > .0045 else o * (1 + on * (.16 * np.clip(.5 - (d - .0075) / p, 0, 1) - .36 * band(d, .0075, .0130, p)))[..., None]
    q = S_(.75, 3.2, np.hypot(X * .8, Y + .35)) * g; l = (o @ np.array([.3, .5, .2], F))[..., None]; o = o + (l * np.array([1.24, .93, .74], F) - o) * (.46 * q)[..., None]
    w = 1. if weak is None else weak; o = o * (1 + (np.clip(sh, .45, 1.45) - 1) * w * (1 - .35 * g))[..., None] * (1 - .20 * np.exp(-D / .030) * w)[..., None]; o = o if big is None else o * (1 + g * S_(.35, 1.1, np.hypot(X, Y + .1)) * (np.clip(big, .4, 1.35) - 1 - .06))[..., None]; return o if weak is None else c + (o - c) * np.asarray(w, F)[..., None]
def main(src):
    web = lambda a, q: (lambda b: (Image.fromarray(a).save(b, 'WEBP', method=6, quality=q), b.getvalue())[1])(io.BytesIO()); far = None
    for name, Q in (('br_wall', dict(F=80, G=81, H=82)), ('br_wall_s', dict(F=70, G=71, H=75))):
        (meta, arr), im = film_read(src[name]), pics(src[name]); assert not meta.get('round'), name + ' has been through here'; meta['round'] = 1; J = None
        for q in meta['plates']:
            k = q['k']; v = np.asarray(Image.open(io.BytesIO(im['c' + k])).convert('RGB')).astype(F) / 255; P = Plate(v * v, q)
            if k == 'F': D, M = lines(P); o = round_(P, D, M, None)
            elif k in 'KL':     # (what stands about the gap is drawn in the round already: only its frame falls in with the plate about it)
                D, M = J[0].at(J[1], P.X, P.Y), 0 * P.X; o = round_(P, D, M, None, S_(.24, .40, np.maximum(np.abs(P.X + .035), np.abs(P.Y))))
            else:
                D, M = lines(P)
                if k == 'G' and far is None: m = nd.binary_opening(nd.binary_closing(np.pad(gold(G_(P.c, (2, 2, 0))) > .5, 12), iterations=9), iterations=4)[12:-12, 12:-12]; far = P, G_(nd.distance_transform_edt(m).astype(F) * P.p, 2.); far += (trunk(far[1], P.p),)
                o = round_(P, D, M, rails(far[0].at(far[1], P.X, P.Y), P), big=far[0].at(far[2], P.X, P.Y))
                if k == 'J': J = P, D
            b = (np.sqrt(np.clip(o, 0, 1)) * 255 + .5).astype(np.uint8); im['c' + k] = web(b, Q.get(k, 84 if name == 'br_wall' else 78)); print(name, k, len(im['c' + k]) >> 10, 'kB', flush=True)
            if os.environ.get('SEE') and name == 'br_wall': Image.fromarray(b).save(os.path.join(os.environ['SEE'], f'r{k}.png'))
        film(os.path.join(DATA, name + '.bin'), arrays=arr, images=im, meta=meta)
if __name__ == '__main__': a = sys.argv[1:]; main({'br_wall': a[0] if a else os.path.join(DATA, 'br_wall.bin'), 'br_wall_s': a[1] if len(a) > 1 else os.path.join(DATA, 'br_wall_s.bin')})
