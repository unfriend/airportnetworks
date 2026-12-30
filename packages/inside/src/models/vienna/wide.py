# the land where a headset's seat hangs at 15 to 60 km (south-west of the town), 104 km across, from the photograph with its flights in one light (evened.py, land.py): woods, fields and towns as one tells them apart from up there.
# It lies over the round picture of the whole country (dive3's earth.bin and clear.bin); towards its rim it takes on that picture's own mean, and its alpha lets go in rags, so no line can be seen.
#   python3 fetch.py ortho 12 -75000 -75000 31000 31000; python3 mosaic.py 12; python3 evened.py 12 13; python3 wide.py; then pack.py (it goes into around.bin). basemap.at's orthophoto, CC BY 4.0
import gzip, io, json, os, struct, numpy as np, geo, land; from land import Y3, sm, WATER; from bake import LIN, save; from scipy import ndimage as nd; from PIL import Image
CE, CN, HALF, BEND, SIZE, N = -22000., -22000., 52000., 1., 1408, 2
def back(w): t = (w-.5)*2/(1+BEND); return np.sign(t)*abs(t)/(1-BEND*abs(t))*HALF   # w = .5 + .5 (1 + bend) g / (1 + bend |g|)
def map_(f, k):   # a picture out of a data file: linear colour, alpha 0 .. 1
    d = gzip.decompress(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..', f), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8+n]); o = 8+n+(4-(8+n) % 4) % 4; m = h['maps'][k]; g = lambda q: np.asarray(Image.open(io.BytesIO(d[o+q[0]:o+q[0]+q[1]])).convert('RGB')); return LIN[g(m['col'])], h['anchors']
def giver(e, n):   # the country's own picture at a place (dive3's earth-bake.mjs: W 2240, H 3360, R0 2200; its rows are spaced so that a texel is square everywhere)
    W, H, R0, R = 2240, 3360, 2200., 6371000.; KQ = 2*np.pi/W; r = np.maximum(np.hypot(e, n), R0); v = np.log(2*R*np.tan(r/(2*R))/R0)/(KQ*H); u = (np.arctan2(e, n)/2/np.pi) % 1; A, _ = map_('dive3/data/earth.bin', 'earth.day'); B, an = map_('inside/data/clear.bin', 'evening.land'); q = an['evening.land']
    def at(A, v): h, w = A.shape[:2]; return geo.bil(np.concatenate([A[:, -1:], A, A[:, :1]], 1), u*w+.5, v*h-.5)
    f = sm(5.2e4, 7e4, np.hypot(e, n))[..., None]; return at(A, v)*(1-f)+at(B, (v-q['v0'])/(q['v1']-q['v0']))*f
if __name__ == '__main__':
    O = np.zeros((SIZE, SIZE, 5), 'f4'); a = (np.arange(SIZE*N)+.5)/SIZE/N; X = back(a)+CE; Y = CN-back(a); step = 352*N
    for j in range(0, SIZE*N, step):   # (a strip at a time, with a little over)
        q = slice(max(0, j-16), min(SIZE*N, j+step+16)); e, n = np.meshgrid(X, Y[q]); la, lo = geo.ll(e, n); Q, ok = land.clean(12, la, lo); C, wood, town = land.evening(Q, 1.6); w = land.wet(12, la, lo)[..., None]; C = C*(1-w)+WATER*w
        r = np.concatenate([C, ok[..., None], (wood[..., None]+w).clip(0, 1)], -1)[j-q.start:j-q.start+step]; O[j//N:(j+step)//N] = r.reshape(step//N, N, SIZE, N, 5).mean((1, 3)); print('strip', j, flush=True)
    # (what is no wood and no water is as light in one valley as in the next: some flights were made in a drier month)
    q = (1-O[..., 4])*O[..., 3]+1e-3; y = O[..., :3]@Y3; low = nd.gaussian_filter(y*q, 60)/nd.gaussian_filter(q, 60); O[..., :3] *= 1+(np.clip(.105/np.maximum(low, .02), .6, 1.6)-1)[..., None]*.7*(1-O[..., 4:])
    b = (np.arange(SIZE)+.5)/SIZE; gx, gy = np.meshgrid(back(b)/HALF, back(b)/HALF); h = np.maximum(abs(gx), abs(gy)); G = giver(back(b)[None]+CE+0*gy, CN-back(b)[:, None]+0*gx).astype('f4')
    rag = np.random.default_rng(4).normal(size=(SIZE, SIZE)).astype('f4'); rag = nd.gaussian_filter(rag, 9)*9+nd.gaussian_filter(rag[::-1], 3)*3; ok = nd.gaussian_filter(nd.minimum_filter(O[..., 3], 9), 7); al = sm(.0, 1., (1-h)/.26+.55*rag-.25)*sm(.5, 1., ok)*sm(1., .975, h)
    # (a water of the country's own, blue and dark, stays: the lake in the south-east is mud to the photograph)
    blue = sm(1.15, 1.6, G[..., 2]/(G[..., 0]+.004)); al = al*(1-nd.gaussian_filter(blue, 1.5)); s = 14; k = al+1e-3; low = lambda A: np.stack([nd.gaussian_filter(A[..., c]*k, s)/nd.gaussian_filter(k, s) for c in range(3)], -1); f = np.clip(low(G)/low(O[..., :3]), .5, 1.7)**sm(.66, 1., h)[..., None]; print('the country against it', [(round(float(q), 2), np.round(np.median(low(G)[abs(h-q) < .05]@Y3), 3), np.round(np.median(low(O[..., :3])[abs(h-q) < .05]@Y3), 3)) for q in (.2, .4, .6, .8, .9)])
    T = np.concatenate([np.maximum(O[..., :3]*f, .003), al[..., None]], -1); np.save(f'{geo.D}/around/wide.npy', T.astype('f4')); save('t_wide', T[..., :3]*al[..., None]*4.4+G*(1-al[..., None])*4.4); save('t_giver', G*4.4)
