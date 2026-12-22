"""What the living globe's map steps share: a cube face's pixels as directions, a map of the world looked up there, a blur
on the globe. The globe's frame: y up, longitude 0 towards +x, 90 E towards -z. A face's pixel (row t, column s) looks along
the direction WebGL reads there (OpenGL ES 3.0, table 3.21), so a face is uploaded as it is, never flipped."""
import numpy as np
from numba import njit, prange

def face_dirs(F, f):
    s, t = np.meshgrid((np.arange(F, dtype='f4') + .5) * 2 / F - 1, (np.arange(F, dtype='f4') + .5) * 2 / F - 1)
    o = np.ones_like(s)
    d = [(o, -t, -s), (-o, -t, s), (s, o, t), (s, -o, -t), (s, -t, o), (-s, -t, -o)][f]
    v = np.stack(d, -1); return v / np.linalg.norm(v, axis=-1, keepdims=True)

def latlon(v):
    return np.degrees(np.arcsin(np.clip(v[..., 1], -1, 1))), np.degrees(np.arctan2(-v[..., 2], v[..., 0]))

@njit(parallel=True, fastmath=True, cache=True)
def _look(a, x, y, out):
    H, W, C = a.shape
    for i in prange(x.shape[0]):
        for j in range(x.shape[1]):
            u = x[i, j] - .5; v = y[i, j] - .5
            x0 = int(np.floor(u)); y0 = int(np.floor(v)); fx = u - x0; fy = v - y0
            xa = x0 % W; xb = (x0 + 1) % W; ya = min(max(y0, 0), H - 1); yb = min(max(y0 + 1, 0), H - 1)
            for c in range(C):
                out[i, j, c] = (a[ya, xa, c] * (1 - fx) + a[ya, xb, c] * fx) * (1 - fy) + (a[yb, xa, c] * (1 - fx) + a[yb, xb, c] * fx) * fy

def look(a, v):
    """a world map (rows north to south, columns from 180 W), looked up along the directions v"""
    a = a.astype('f4'); a3 = a if a.ndim == 3 else a[..., None]
    la, lo = latlon(v); H, W = a3.shape[:2]
    out = np.empty(v.shape[:2] + (a3.shape[2],), 'f4')
    _look(np.ascontiguousarray(a3), ((lo + 180) / 360 * W).astype('f4'), ((90 - la) / 180 * H).astype('f4'), out)
    return out if a.ndim == 3 else out[..., 0]

def faces(a, F):
    return np.stack([look(a, face_dirs(F, f)) for f in range(6)])

def blur(a, s):
    """a gaussian on the globe: s degrees, wider in longitude towards the poles, wrapped round"""
    from scipy import ndimage as ndi
    H, W = a.shape; k = s * W / 360
    a = ndi.gaussian_filter1d(a.astype('f4'), k, axis=0, mode='nearest')
    lat = (0.5 - (np.arange(H) + 0.5) / H) * np.pi
    sg = np.minimum(k / np.maximum(np.cos(lat), 0.02), W / 6) * 2 * np.pi / W
    f = np.fft.rfft(a, axis=1); m = np.arange(f.shape[1])
    f *= np.exp(-0.5 * (sg[:, None] * m[None, :]) ** 2)
    return np.fft.irfft(f, n=W, axis=1).astype('f4')

def noise(shape_dirs, freq, seed, octaves=4):
    """value noise on directions, 0 to 1 about 0.5 (for ragged edges, never for a measured thing)"""
    r = np.random.default_rng(seed); N = 64; g = r.random((N, N, N)).astype('f4')
    from scipy.ndimage import map_coordinates
    v = shape_dirs; out = 0; amp = 1; tot = 0
    for o in range(octaves):
        p = np.stack([v[..., i] * freq * 2 ** o + 17.3 * o for i in range(3)])
        out = out + amp * map_coordinates(g, p, order=1, mode='grid-wrap'); tot += amp; amp *= .5
    return out / tot

def shallows(c, water, icecon):
    """from Blue Marble (c, 0 to 1, 8k): how much of the water's colour is the bottom's, a reef's or a river's (0 to 1), and that
    colour (linear): turquoise over white sand and coral, a muted brown-green where the water is thick with mud or algae"""
    H, W = water.shape; lat = np.abs(90 - (np.arange(H) + .5) / H * 180)[:, None]; wet = (water > .97).astype('f4')
    ice = np.repeat(np.repeat(icecon, 2, 0), 2, 1) < .02; ok = np.maximum(blur(wet, .06), .15)
    c = np.stack([np.clip(blur(c[..., k] * wet, .06) / ok, 0, 1) for k in range(3)], -1) * (water > .3)[..., None]
    q = np.clip((np.maximum(c[..., 1], c[..., 0]) - .075) / .27, 0, 1) * ice * np.clip((62 - lat) / 8, 0, 1); q = q * q * (3 - 2 * q)
    lin = np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); L = (lin @ np.array([.2126, .7152, .0722], 'f4'))[..., None]
    z = np.clip((lin[..., 2:] / (lin[..., 1:2] + 1e-4) - .62) / .5, 0, 1)
    mud = (L + (lin - L) * .42) / (1 + 6 * L) * np.array([1.14, 1.0, 1.02], 'f4') * 1.05; reef = lin * np.array([1, .82, .78], 'f4') + np.array([.024, 0, 0], 'f4')
    return q, mud + (reef - mud) * z
