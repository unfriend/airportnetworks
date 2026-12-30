"""What the nose's cut takes of the liver's first one (ns_cut.py): noise, the sky a place sees over a net of points, the lamp's shade, the eased net. The liver's own is in lv_light.py now."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
import numba as nb
from scipy import ndimage
jit = nb.njit(cache=True, fastmath=True); par = nb.njit(cache=True, fastmath=True, parallel=True)
DEG = np.pi / 180
KEYS = [norm(np.array(a)) for a in [(-.31, .77, -.555), (-.31, .77, -.555), (-.38, .78, -.48), (-.46, .79, -.40), (-.50, .78, -.34), (-.55, .76, .08), (-.55, .72, .42), (-.55, .72, .42)]]; KEY = KEYS[-1]; RIM = norm(np.array([.80, .30, .10])); C_ = lambda h: lin(h).astype(np.float32)
@jit
def tap(f, x, y):
    n = f.shape[0]; x = min(max(x, 0.), n - 1.001); y = min(max(y, 0.), n - 1.001); i = int(x); j = int(y); a = x - i; b = y - j; return (f[j, i] * (1 - a) + f[j, i + 1] * a) * (1 - b) + (f[j + 1, i] * (1 - a) + f[j + 1, i + 1] * a) * b
@jit
def hs(i, j, k):
    a = (i * 73856093) ^ (j * 19349663) ^ (k * 83492791); a = (a ^ (a >> 13)) * 1274126177; a = a ^ (a >> 16); return (a & 0xffffff) / 16777216.
@jit
def ss(a, b, x):
    t = (x - a) / (b - a); t = 0. if t < 0 else 1. if t > 1 else t; return t * t * (3 - 2 * t)
def eased_(alb, shy, um, c):
    """what stands out from the mean of the cells about it, down to c of it: the tone stays"""
    g = 26. / um; w = ndimage.gaussian_filter(shy, g) + 1e-4; m = np.stack([ndimage.gaussian_filter(alb[..., q] * shy, g) / w for q in range(3)], -1); return np.where((shy > .5)[..., None], m + (alb - m) * c[..., None], alb)
@par
def sky(P, N, reach, O):
    n = P.shape[0]; st = np.array([1, 2, 3, 5, 8, 12, 18, 27, 40, 60, 90])
    for y in nb.prange(n):
        for x in range(n):
            t = 0.; r0 = hs(x, y, 3) * 6.28
            for a in range(10):
                c = np.cos(r0 + a * .62832); s = np.sin(r0 + a * .62832); m = 0.
                for q in st:
                    i = int(x + c * q + .5); j = int(y + s * q + .5)
                    if i < 0 or j < 0 or i >= n or j >= n: break
                    v0 = P[j, i, 0] - P[y, x, 0]; v1 = P[j, i, 1] - P[y, x, 1]; v2 = P[j, i, 2] - P[y, x, 2]; l = np.sqrt(v0 * v0 + v1 * v1 + v2 * v2) + 1e-6; h = (v0 * N[y, x, 0] + v1 * N[y, x, 1] + v2 * N[y, x, 2]) / l; h = (h - .05) / (1 + (l / reach) ** 2)
                    if h > m: m = h
                t += m
            O[y, x] = max(0., 1. - t / 10 * 1.18)
@par
def lamp(H, L, um, soft, O):
    """how much of a lamp from L (in the picture's own frame) reaches each place, over the heights H; um: a pixel"""
    n = H.shape[0]; l = np.sqrt(L[0] ** 2 + L[1] ** 2) + 1e-6
    for y in nb.prange(n):
        for x in range(n):
            m = 1.; t = 1.2 + hs(x, y, 5) * .8
            while t < 260:
                i = x + L[0] / l * t; j = y - L[1] / l * t
                if i < 0 or j < 0 or i >= n - 1 or j >= n - 1: break
                g = (H[y, x] + t * um * L[2] / l - tap(H, i, j)) / (t * um * soft)
                if g < m: m = g
                if m < -1: break
                t *= 1.16
            q = (max(min(m, 1.), -1.) + 1) * .5; O[y, x] = q * q * (3 - 2 * q)
def mixc(a, b, t): t = np.clip(t, 0, 1)[..., None]; return a * (1 - t) + b * t
@par
def dots(P, cell, O):
    """how far each place is from the nearest of many scattered points, some `cell` um apart (in cells)"""
    for iy in nb.prange(P.shape[0]):
        for ix in range(P.shape[1]):
            x = P[iy, ix, 0] / cell; y = P[iy, ix, 1] / cell; z = P[iy, ix, 2] / cell; i = int(np.floor(x)); j = int(np.floor(y)); k = int(np.floor(z)); m = 9.
            for a in range(i - 1, i + 2):
                for b in range(j - 1, j + 2):
                    for c in range(k - 1, k + 2):
                        q = a * 31 + c * 7; u = a + .15 + .7 * hs(a, b, c) - x; v = b + .15 + .7 * hs(a + 57, b, q) - y; w = c + .15 + .7 * hs(a, b + 91, q) - z; d = u * u + v * v + w * w
                        if d < m: m = d
            O[iy, ix] = np.sqrt(m)
def spots(P, cell): O = np.zeros(P.shape[:2]); dots(P, cell, O); return O
@jit
def eased(H, step):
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
                if y < n - 1: H[y, x] = max(H[y, x], H[y + 1, x] - 2.2 * step)   # (towards who looks the floor itself is steep, seen so)
    return H
def film_(c): c = c * .9; return np.clip((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0, 1) ** (1 / 2.2)
