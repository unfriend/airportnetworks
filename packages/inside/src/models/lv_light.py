"""The light on a cut (lv_cut.py, lv_cell.py, lv_nuc.py): heights, colours and wetness in, a lit picture out; how things are laid on a plate's points; and what those files share."""
import os, sys, tempfile, json, gzip, struct, io
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
import numba as nb
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image
from cut_light import jit, par, C_, tap, hs, mixc, film_
nb.set_num_threads(int(os.environ.get('LV_CPU', 3)))
WORK = os.environ.get('LV_WORK') or os.path.join(tempfile.gettempdir(), 'lv-work'); os.makedirs(WORK, exist_ok=True)
# the plates, all in the cut's own plane, one inside the other (um); a picture of PX points, drawn twice as fine and brought down
WIDE = [130000., 42000., 18500., 7100., 2700., 1050., 400., 155., 60., 23., 8.8, 3.4, 1.3, .5]; LAST = len(WIDE) - 1; PX = int(os.environ.get('LV_PX', 1024)); SS = 2
class Plate:
    """a plate's points: x, z (um), heights h, colour alb (linear), wet, and what else is said of them. at: its middle"""
    def __init__(s, w, at=(0., 0.), n=None):
        s.w = w; s.n = n or PX * SS; s.um = w / s.n; s.at = at; t = (np.arange(s.n) + .5) * s.um - w / 2; s.x = (t[None] + at[0]).astype(F).repeat(s.n, 0); s.z = (t[:, None] + at[1]).astype(F).repeat(s.n, 1); s.h = np.zeros((s.n, s.n), F); s.alb = np.zeros((s.n, s.n, 3), F); s.wet = np.full((s.n, s.n), .5, F); s.glow = np.zeros((s.n, s.n, 3), F)
    def P(s, y=0.): return np.stack([s.x, np.full_like(s.x, y), s.z], -1)
    def on(s, x, z): return (np.asarray(x) - s.at[0]) / s.um + s.n / 2 - .5, (np.asarray(z) - s.at[1]) / s.um + s.n / 2 - .5   # (column, row)
@jit
def balls_(H, I, px, pz, y, r, ids, um):
    """balls laid on it: the highest skin wins. px, pz: points; y, r: um"""
    n = H.shape[0]; r0 = 0.
    for i in range(len(px)):
        R = r[i] / um; a = max(0, int(np.ceil(px[i] - R))); b = min(n - 1, int(px[i] + R)); c = max(0, int(np.ceil(pz[i] - R))); d = min(n - 1, int(pz[i] + R)); q = 1 / (R * R)
        for v in range(c, d + 1):
            dz = v - pz[i]
            for u in range(a, b + 1):
                e = 1 - ((u - px[i]) ** 2 + dz * dz) * q
                if e <= 0: continue
                h = y[i] + r[i] * np.sqrt(e)
                if h > H[v, u]: H[v, u] = h; I[v, u] = ids[i]
def balls(p, X, r, ids, H=None, I=None):
    """X (m, 3) um, radii, a number each: their heights (-9 where none) and whose they are (-1)"""
    H = np.full((p.n, p.n), -9., F) if H is None else H; I = np.full((p.n, p.n), -1, np.int32) if I is None else I; a, b = p.on(X[:, 0], X[:, 2]); r = np.broadcast_to(np.asarray(r, float), (len(X),)); m = r / p.um + 1; k = (a > -m) & (a < p.n + m) & (b > -m) & (b < p.n + m); balls_(H, I, a[k], b[k], X[k, 1].astype(float), r[k].astype(float), np.asarray(ids)[k].astype(np.int32), p.um); return H, I
@par
def sky_(H, um, reach, O):
    """how much of the sky each place sees over the heights: in ten ways, out to `reach` um"""
    n = H.shape[0]; st = np.array([1, 2, 3, 5, 8, 12, 18, 27, 40, 60, 90, 135, 200])
    for y in nb.prange(n):
        for x in range(n):
            t = 0.; r0 = hs(x, y, 3) * 6.2832; h0 = H[y, x]
            for a in range(10):
                c = np.cos(r0 + a * .62832); s = np.sin(r0 + a * .62832); m = 0.
                for q in st:
                    l = q * um
                    if l > reach * 2.5: break
                    i = int(x + c * q + .5); j = int(y + s * q + .5)
                    if i < 0 or j < 0 or i >= n or j >= n: break
                    d = (H[j, i] - h0) / l
                    if d <= 0: continue
                    g = d / np.sqrt(1 + d * d) / (1 + (l / reach) ** 2)
                    if g > m: m = g
                t += m * m
            O[y, x] = 1. - t / 10
@par
def sun_(H, L0, L1, L2, um, soft, far, O):
    """how much of the lamp reaches each place: L0 to the right, L1 down the picture, L2 up out of it"""
    n = H.shape[0]; l = np.sqrt(L0 * L0 + L1 * L1) + 1e-6
    for y in nb.prange(n):
        for x in range(n):
            m = 1.; t = 1. + hs(x, y, 5) * .7
            while t < far:
                i = x + L0 / l * t; j = y + L1 / l * t
                if i < 0 or j < 0 or i >= n - 1 or j >= n - 1: break
                g = (H[y, x] + t * um * L2 / l - tap(H, i, j)) / (t * um * soft)
                if g < m: m = g
                if m < -1: break
                t *= 1.14
            q = (max(min(m, 1.), -1.) + 1) * .5; O[y, x] = q * q * (3 - 2 * q)
KEY = norm(np.array([-.50, .74, -.45])); RIM = norm(np.array([.70, .45, .35]))   # (the lamp: from the upper left; a paler one from the lower right)
def light(p, near, wide, soft=.35, bleed=0., key=(2.20, 2.02, 1.86), sky=(.56, .53, .58), rim=(.30, .28, .32), warm=(.30, .10, .07)):
    """p.h, p.alb, p.wet to p.c (lit), p.nrm, p.ao. near, wide: how far the small and the large shade reach, um; bleed: how far light creeps through the stuff, um"""
    n, um = p.n, p.um; gz, gx = np.gradient(p.h, um); N = norm(np.stack([-gx, np.ones_like(gx), -gz], -1)).astype(F); a = np.zeros((n, n), F); b = np.zeros((n, n), F); s = np.zeros((n, n), F); sky_(p.h, um, near, a)
    f = max(1, int(wide / um / 60)); q = p.h[:n // f * f, :n // f * f].reshape(n // f, f, n // f, f).mean((1, 3)) if f > 1 else p.h; bq = np.zeros(q.shape, F); sky_(np.ascontiguousarray(q), um * f, wide, bq); b = ndimage.zoom(bq, n / q.shape[0], order=1)[:n, :n] if f > 1 else bq; sun_(p.h, KEY[0], KEY[2], KEY[1], um, soft, min(400., 6 * wide / um), s); s = ndimage.gaussian_filter(s, .8)
    ao = np.clip(a, 0, 1) * np.clip(b, 0, 1); nk = np.clip((N @ KEY + .15) / 1.15, 0, 1) * s; nr = np.clip(N @ RIM, 0, 1) * ao; E = nk[..., None] * np.array(key, F) + (ao * (.6 + .4 * N[..., 1]))[..., None] * np.array(sky, F) + nr[..., None] * np.array(rim, F) + ((1 - ao) * .35)[..., None] * np.array(warm, F)
    if bleed:
        for c, k in enumerate((1., .5, .4)): g = min(bleed * k / um, 40); E[..., c] = .55 * E[..., c] + .45 * ndimage.gaussian_filter(E[..., c], g) if g > .4 else E[..., c]
    p.c = (p.alb * E + p.glow).astype(F); p.nrm = N; p.ao = ao.astype(F); return p
def down(a, f=SS): n = a.shape[0] // f; return a.reshape(n, f, n, f, *a.shape[2:]).mean((1, 3))
def show(p, name, px=1024): Image.fromarray((film_(down(p.c)) * 255).astype(np.uint8)).resize((px, px), Image.LANCZOS).save(f'{WORK}/{name}.png')
def keep(p, k): np.savez(f'{WORK}/plate{k}.npz', c=down(p.c).astype(F), n=down(p.nrm).astype(F), h=down(p.h).astype(F), g=down(p.wet).astype(F), a=down(p.ao).astype(F))

# ------------------------------------------------------------------ into the files --
NET = 193
@jit
def leaned(H, step):
    """no wall of the net steeper than `step` from corner to corner: a hole's sides then lean, and no corner of the net stands alone (their colour says how deep they are)"""
    n = H.shape[0]
    for turn in range(2):
        for y in range(n):
            for x in range(n):
                if x: H[y, x] = max(H[y, x], H[y, x - 1] - step)
                if y: H[y, x] = max(H[y, x], H[y - 1, x] - step)
        for y in range(n - 1, -1, -1):
            for x in range(n - 1, -1, -1):
                if x < n - 1: H[y, x] = max(H[y, x], H[y, x + 1] - step)
                if y < n - 1: H[y, x] = max(H[y, x], H[y + 1, x] - step)
    return H
def got(k): z = np.load(f'{WORK}/plate{k}.npz'); return {q: z[q] for q in z.files}
def packed(ks, q):
    """these plates as sets/plates.js reads them: each one's picture (the root of its light: the shader squares it), the way its skin faces with how wet it is, its heights at the net's corners (steps from corner to
    corner). q: how finely each is written, a pair a plate (the faces half as large: the lamp's light is in the colours, they carry the glints alone). A plate's broad tone is the coarser one's, wholly at its border: where one goes over into the other nothing of it is seen"""
    im, arr, meta, above, w0, low_ = {}, {}, [], None, 0, None
    def pic(a, quality, px=None):
        a = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); a = a if px is None or a.size[0] == px else a.resize((px, px), Image.LANCZOS); b = io.BytesIO(); a.save(b, 'WEBP', method=6, quality=quality); return b.getvalue()
    if ks[0]: above, w0, low_ = np.load(f'{WORK}/tone{ks[0] - 1}.npy'), WIDE[ks[0] - 1], np.load(f'{WORK}/net{ks[0] - 1}.npy')
    for k in ks:
        z = got(k); n = z['h'].shape[0]; c = z['c'].astype(float) * GAIN; w = WIDE[k]
        if above is not None:
            t = (np.arange(n) + .5) * w / n - w / 2; m = above.shape[0]; i = (t + w0 / 2) / w0 * m - .5; P0 = np.stack([ndimage.map_coordinates(above[..., j], np.meshgrid(i, i, indexing='ij'), order=1, mode='nearest') for j in range(3)], -1); g = n * .04; t = np.abs(np.linspace(-1, 1, n)); e = np.maximum(t[:, None], t[None]); f = np.maximum(smoothstep(.40, .82, e), BROAD.get(k, .35))[..., None]; low = lambda a: np.stack([ndimage.gaussian_filter(a[..., j], g, mode='nearest') for j in range(3)], -1) + 1e-4; c = c * np.clip(low(P0) / low(c), .5, 2.) ** f
        wide_ = w0; above, w0 = c, w; np.save(f'{WORK}/tone{k}.npy', c.astype(np.float32)); a, b, px = q[k]; im[f'c{k}'] = pic(np.sqrt(np.clip(c / 1.55, 0, 1)), a); N = z['n']; g = z['g'] * (.35 + .65 * z['a']); im[f'n{k}'] = pic(np.stack([N[..., 0] * .5 + .5, -N[..., 2] * .5 + .5, g], -1), b + 6, px // 2)
        t = np.linspace(0, n - 1, NET); h = ndimage.map_coordinates(ndimage.gaussian_filter(z['h'].astype(float), max(n / NET * .42, SOFT.get(w, 0) * n / w)), np.meshgrid(t, t, indexing='ij'), order=1); h = leaned(h, 1.15 * w / (NET - 1)) * FLAT
        if low_ is not None:     # (at its border it lies as high as the coarser one's net does there: no step where one goes over into the other)
            u = np.linspace(-.5, .5, NET); i = (u * w / wide_ + .5) * (NET - 1); e = 2 * np.maximum(np.abs(u[:, None]), np.abs(u[None])); e = smoothstep(.66, .95, e); h = h * (1 - e) + e * ndimage.map_coordinates(low_, np.meshgrid(i, i, indexing='ij'), order=1, mode='nearest')
        low_ = h; np.save(f'{WORK}/net{k}.npy', h); lo, hi = float(h.min()), float(h.max()); v = np.round((h - lo) / (hi - lo) * 65535).astype(np.int64); d = np.diff(v, axis=0, prepend=0); d = np.diff(d, axis=1, prepend=0); arr[f'h{k}'] = (d & 65535).astype(np.uint16).ravel(); meta.append({'k': k, 'w': w, 'tilt': 90, 'lo': lo, 'hi': hi}); say(k, w, 'um: picture', len(im[f'c{k}']) // 1024, 'KB, faces', len(im[f'n{k}']) // 1024, 'KB, heights', round(lo, 2), round(hi, 2))
    return im, arr, meta
FLAT = 1.; GAIN = np.ones(3)     # (GAIN: lv_cut.py, fronted)
SOFT = {3.4: .022, 3.2: .022, 1.3: .013, 1.2: .013, .5: .0045, .4: .003}     # (um: finer than this the net does not follow the heap of spools: their picture tells them apart, and a net that catches one here, one there is a field of splinters)
BROAD = {1: .9, 2: .8, 3: .7, 4: .7, 5: .7, 6: .6}
