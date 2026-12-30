"""data/br_wall.bin and br_wall_s.bin hold the wall's plates from E (a tenth of a millimetre) down: what is wider the cut across the fold shows (br_open.py, br_rind.py) and, closer to, the packed felt of
branches, a picture that meets itself at its sides (felt, 51 micrometres): pieces of plate E's own ground, without its branches and trunks, fitted together along the seams that show least.
br_wall.py makes every plate, each finer one set into the coarser; this takes the coarse ones out of the packed files again and sews the felt.   python br_few.py [felt]   (felt: sew it anew)"""
import os, sys, io, json, gzip, struct
import numpy as np
from scipy import ndimage
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data'); OUT, STEP, B, O, N = 'ZABCD', 54, 82, 28, 12   # (B: a piece, O: how far two lie over each other, N: pieces a side)
def read(p): d = gzip.decompress(open(p, 'rb').read()); k = struct.unpack('<I', d[4:8])[0]; return d, json.loads(d[8:8 + k]), (8 + k + 3) // 4 * 4
def seam(e):
    """the way down through the differences e that costs least: 1 on its right, 0 on its left, one point soft"""
    c = e.copy()
    for y in range(1, len(c)): q = np.pad(c[y - 1], 1, constant_values=1e9); c[y] += np.minimum(np.minimum(q[:-2], q[1:-1]), q[2:])
    x = int(c[-1].argmin()); w = np.zeros_like(e); X = np.arange(e.shape[1])
    for y in range(len(c) - 1, -1, -1):
        w[y] = np.clip(X - x + .5, 0, 1)
        if y: a = max(0, x - 1); x = a + int(c[y - 1, a:x + 2].argmin())
    return w
def felt():
    """plate E's ground sewn into a cloth without an end"""
    d, h, b = read(os.path.join(D, 'br_wall.bin')); o, n, _ = h['images']['cE']; im = np.asarray(Image.open(io.BytesIO(d[b + o:b + o + n])).convert('RGB')).astype(np.float32); H, W = im.shape[:2]; assert (W, H) == (1200, 900)
    r, g, bl = im[..., 0], im[..., 1], im[..., 2]; bad = (g > .60 * r) & (bl < .52 * r) & (r > 120); bad = ndimage.binary_opening(bad, iterations=1); bad = ndimage.binary_dilation(bad, iterations=30); y, x = np.mgrid[0:H, 0:W] / .8
    for P in ([(-9, 40), (420, -40), (440, 0), (-9, 130)], [(610, -9), (670, -9), (730, 430), (660, 430)], [(720, -9), (770, -9), (815, 430), (765, 430)], [(1090, -9), (1265, -9), (1290, 1130), (1200, 1130), (1200, 600)], [(1385, -9), (1510, -9), (1510, 980), (1440, 600)], [(285, 540), (350, 540), (520, 1130), (360, 1130)], [(690, 710), (740, 710), (770, 1130), (690, 1130)], [(600, 470), (900, 470), (900, 700), (600, 700)]):
        P = np.array(P, float); q = np.zeros((H, W), bool); j = len(P) - 1
        for i in range(len(P)): (xi, yi), (xj, yj) = P[i], P[j]; q ^= ((yi > y) != (yj > y)) & (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi); j = i
        bad |= q
    m = ndimage.gaussian_filter(np.where(bad[..., None], 0, im), (24, 24, 0)) / np.maximum(ndimage.gaussian_filter((~bad).astype(np.float32), 24), 1e-3)[..., None]; flat = im * (im[~bad].mean(0) / np.maximum(m, 8))   # (one light all over)
    c = np.cumsum(np.cumsum(np.pad(bad.astype(np.int32), ((1, 0), (1, 0))), 0), 1); free = np.argwhere(c[B:, B:] - c[:-B, B:] - c[B:, :-B] + c[:-B, :-B] == 0); rng = np.random.default_rng(5); print('places for a piece', len(free)); S = N * STEP; T = np.zeros((S, S, 3), np.float32); F = np.zeros((S, S), bool); used = []
    for j in range(N):
        for i in range(N):
            iy, ix = (np.arange(B) + j * STEP) % S, (np.arange(B) + i * STEP) % S; q = np.ix_(iy, ix); old, ok = T[q], F[q]; k = free[rng.choice(len(free), 1500, replace=False)]; best, at = 1e18, None
            for (a, z) in k:
                if any(abs(a - u) < 40 and abs(z - v) < 40 for u, v in used[-30:]): continue
                e = (((flat[a:a + B:2, z:z + B:2] - old[::2, ::2]) ** 2).sum(-1) * ok[::2, ::2]).sum()
                if e < best: best, at = e, (a, z)
            used.append(at); new = flat[at[0]:at[0] + B, at[1]:at[1] + B]; e = ((new - old) ** 2).sum(-1); w = np.ones((B, B), np.float32)
            if ok[O:B - O, :O].all(): w[:, :O] = np.minimum(w[:, :O], seam(e[:, :O]))
            if ok[O:B - O, -O:].all(): w[:, -O:] = np.minimum(w[:, -O:], seam(e[:, -O:][:, ::-1])[:, ::-1])
            if ok[:O, O:B - O].all(): w[:O] = np.minimum(w[:O], seam(e[:O].T).T)
            if ok[-O:, O:B - O].all(): w[-O:] = np.minimum(w[-O:], seam(e[-O:][::-1].T).T[::-1])
            w = np.where(ok, w, 1.)[..., None]; T[q] = old * (1 - w) + new * w; F[q] = True
    T = Image.fromarray(np.clip(T, 0, 255).astype(np.uint8)); f = io.BytesIO(); T.save(f, 'WEBP', quality=62, method=6); print('felt', T.size, round(S / 12.5, 2), 'um', len(f.getvalue()) // 1024, 'kB')
    if os.environ.get('BR_WORK'): T.save(os.path.join(os.environ['BR_WORK'], 'felt.png'))
    return f.getvalue(), S / 12.5
if __name__ == '__main__':
    cloth = None
    for n in ('br_wall', 'br_wall_s'):
        p = os.path.join(D, n + '.bin'); d, h, base = read(p); m = h['meta']; keep = [q for q in m['plates'] if q['k'] not in OUT]
        if len(keep) == len(m['plates']) and 'felt' in h['images'] and 'felt' not in sys.argv: print(n, 'holds E to J already'); continue
        cloth = cloth or felt(); b = bytearray(); L = {q['k'] for q in keep}
        for part in ('arrays', 'images'):
            for a in list(h[part]):
                if a[-1] not in L or a == 'felt': del h[part][a]; continue
                o, c, t = h[part][a]; w = c if part == 'images' else c * dict(u8=1, s8=1, u16=2, s16=2, u32=4, f32=4)[t]
                while len(b) % 4: b.append(0)
                h[part][a] = [len(b), c, t]; b += d[base + o:base + o + w]
        while len(b) % 4: b.append(0)
        h['images']['felt'] = [len(b), len(cloth[0]), 'image/webp']; b += cloth[0]; m['felt'] = cloth[1]
        m['plates'] = keep; j = json.dumps(h, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-(8 + len(j)) % 4); z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(b), 9, mtime=0); open(p, 'wb').write(z); print(n, len(z) // 1024, 'kB')
