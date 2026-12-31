# the photograph's flights brought to one light. basemap.at's picture is put together of many flights, cut square: one brown and hazy, the next dark green, and from the air their straight edges were the
# first thing one saw. Along each edge (EDGES, read off the picture) the jump is measured, a few kilometres at a time, and taken out of the picture's slopes; then the picture is put together again from its
# slopes (Poisson's equation), so that nothing jumps and no edge is smeared. -> even<z>.npy: the logarithm of what each place of the photograph is to be multiplied with, half as fine as it; even<z>e.npy: where the edges run. basemap.at, CC BY 4.0
#   python3 evened.py 12 13
import sys, os, numpy as np, geo; from scipy import ndimage as nd, fft
# in texels of m13.npy: upright ones [x, from y, to y], level ones [y, from x, to x]
UP = [(1056, 1650, 2986), (1644, 1414, 1650), (2060, 1177, 1414), (2664, 1177, 1414), (3252, 1414, 2205), (3523, 2205, 2986), (1500, 2560, 2986), (1660, 2986, 3440)]
LEVEL = [(1650, 1056, 1644), (1414, 1644, 2060), (1177, 2060, 2664), (1414, 2664, 3252), (2205, 3252, 3523), (2986, -9999, 3523), (2842, 3523, 9999)]
# (and in texels of m12.npy)
UP12, LEVEL12 = [(1750, 0, 4352)], [(2148, 0, 1750), (3702, 1750, 3150)]
def even(z):
    m = np.load(f'{geo.D}/m{z}.npy', mmap_mode='r'); o = np.load(f'{geo.D}/m{z}o.npy'); H, W = (s//2 for s in m.shape[:2]); L = np.zeros((3, H, W), 'f4'); bad = np.zeros((H, W), bool)
    for c in range(3):
        a = np.asarray(m[:2*H, :2*W, c]).astype('f4').reshape(H, 2, W, 2).mean((1, 3)); bad |= nd.uniform_filter((a > 251).astype('f4'), 9) > .8; L[c] = 2.2*np.log((a+4)/259)
    A = np.load(f'{geo.D}/m13o.npy'); B = np.load(f'{geo.D}/m12o.npy'); E = []
    for src, s0, ups, levels in ((A, 13, UP, LEVEL), (B, 12, UP12, LEVEL12)):
        k = 2.**(z-s0); f = lambda v, i: (v+src[i]*256)*k/2-o[i]*128
        E += [(1, f(x, 1), f(a, 2), f(b, 2)) for x, a, b in ups]+[(0, f(y, 2), f(a, 1), f(b, 1)) for y, a, b in levels]
    X = np.zeros((3, H, W), 'f4'); Y = np.zeros((3, H, W), 'f4'); at_ = []
    for up, at, a, b in E:
        M = L if up else L.transpose(0, 2, 1); Q = X if up else Y.transpose(0, 2, 1); h, w = M.shape[1:]; a, b, at = max(0, int(round(a))), min(h, int(round(b))), int(round(at))
        if b-a < 12 or at < 8 or at > w-9: continue
        d = np.stack([np.median(M[:, a:b, i+1:i+3].mean(2)-M[:, a:b, i-2:i].mean(2), 1) for i in range(at-6, at+7)]); i = at-6+int(abs(d).sum(1).argmax())   # (the texel the edge runs through; it holds something of both sides)
        s = M[:, a:b, i+1:i+5].mean(2)-M[:, a:b, i-4:i].mean(2); s = nd.gaussian_filter1d(np.stack([nd.median_filter(v, min(61, b-a), mode='nearest') for v in s]), 12, axis=1, mode='nearest'); print(z, 'upright' if up else 'level', at, '->', i, a, b, 'jump', np.round(np.median(s, 1), 2)); Q[:, a:b, i-1] += s/2; Q[:, a:b, i] += s/2; at_.append((up, i, a, b))
    out = np.zeros((3, H, W), 'f4'); lam = (2*np.cos(np.pi*np.arange(W)/W)[None]+2*np.cos(np.pi*np.arange(H)/H)[:, None]-4).astype('f4'); lam[0, 0] = 1; k = 2.**z*256; o = np.load(f'{geo.D}/m{z}o.npy')
    cx, cy = int(((geo.LON+180)/360*k-o[1]*256)/2), int(((1-np.arcsinh(np.tan(np.radians(geo.LAT)))/np.pi)/2*k-o[2]*256)/2)
    for c in range(3):   # (only what is to be added is worked out: smooth, but for its own steps)
        f = -X[c]-Y[c]; f[:, 1:] += X[c][:, :-1]; f[1:] += Y[c][:-1]; u = fft.dctn(f, type=2)/lam; u[0, 0] = 0; u = fft.idctn(u, type=2); out[c] = u-np.median(u[cy-90:cy+90, cx-90:cx+90])
    np.save(f'{geo.D}/even{z}.npy', out.transpose(1, 2, 0).astype('f2')); np.save(f'{geo.D}/even{z}e.npy', np.array(at_)); return L, out
if __name__ == '__main__':
    for z in map(int, sys.argv[1:]):
        L, u = even(z)
        if os.environ.get('SEE'): from PIL import Image; Image.fromarray((np.clip(np.exp((L+u)/2.2).transpose(1, 2, 0)[::2, ::2]*1.25-.05, 0, 1)*255).astype('u1')).save(os.environ['SEE']+f'/even{z}.jpg')
