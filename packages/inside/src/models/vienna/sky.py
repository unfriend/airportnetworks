# The sky over the city and the park, a dome of one picture ('evening.sky' in data/weather.bin): a summer evening's small clouds lit from the side, a bank of them low down, high thin ice over the sun,
# and between them clear air (its colours are the light's own, wings/vienna.js, MOOD). Since 1 January 2027 in place of weather.mjs' streaks, which ran all one way, all over it.
#   sources, in <folder>: kloppenheim_06_puresky_4k.hdr (the small clouds and the bank) and hilly_terrain_01_puresky_4k.hdr (the ice) from polyhaven.com (CC0; dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/)
#   the hills on its skyline are weather.mjs' (worked out from the land's heights), taken over from the file that is there, as the clouds from above are
#   node tools/forms/python.mjs packages/inside/src/models/vienna/sky.py <folder>        rewrites data/weather.bin; then hall-shots.mjs and hall-park.py far, hall-sky.py: the hall's windows look out on the same sky
# A dome: stereographic, from overhead to three degrees under the level; right is east, down is south. Red, green: a cloud's light (.5 as bright as the air behind it); blue: the hills; alpha: how thick a cloud is.
import sys, os, gzip, json, struct, io; import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter, zoom
DIR = sys.argv[1]; S = 1280; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../data/weather.bin'); D2 = np.pi/180; sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def hdr(f):   # Radiance's picture as light, the upper half and a little
    b = open(f, 'rb').read(); i = b.index(b'\n\n')+2; j = b.index(b'\n', i); _, h, _, w = b[i:j].split(); h, w = int(h), int(w); at = j+1; n = int(h*.54); R = np.zeros((n, w, 4), 'u1'); B = np.frombuffer(b, 'u1')
    for y in range(n):
        at += 4
        for c in range(4):
            x = 0
            while x < w:
                k = int(B[at]); at += 1
                if k > 128: R[y, x:x+k-128, c] = B[at]; at += 1; x += k-128
                else: R[y, x:x+k, c] = B[at:at+k]; at += k; x += k
    return R[..., :3]*np.exp2(R[..., 3].astype(float)-136)[..., None], h
def blur(a, s): return gaussian_filter(a, s, mode=('nearest', 'wrap'))
def clouds(f, wide, gain):   # -> (light, thickness) round the whole sky; the clear air behind them is what is bluest and smoothest round about
    A, h = hdr(f); w = A.shape[1]; L = A@[.25, .65, .1]; k = np.argmax(L[:int(h*.5)]); sun = k % w, k//w; r, l = np.log((A[..., 0]+1e-4)/(A[..., 2]+1e-4)), np.log(L+1e-4); q = 8; H, W = A.shape[0]//q, w//q
    bx = lambda a: a[:H*q, :W*q].reshape(H, q, W, q).mean((1, 3)); R, Y = bx(r), bx(l); lo, yl = np.zeros_like(R), np.zeros_like(R)
    for y in range(H):   # (the clear air at a place: the bluest fifth of what lies within <wide> degrees to the sides and a few up and down, its colour and its brightness)
        m = int(wide/360*W/max(.25, np.cos((90-(y+.5)*q/h*180)*D2))); m = min(m, W//2-1); a, b = max(0, y-3), min(H, y+4); P = np.concatenate([R[a:b], R[a:b], R[a:b]], 1); Q = np.concatenate([Y[a:b], Y[a:b], Y[a:b]], 1)
        for x in range(W): p = P[:, x+W-m:x+W+m+1].ravel(); o = np.argpartition(p, len(p)//5)[:len(p)//5]; lo[y, x] = p[o].mean(); yl[y, x] = np.median(Q[:, x+W-m:x+W+m+1].ravel()[o])
    up = lambda a: zoom(blur(a, 5), q, order=1)[:H*q, :W*q]; lo, yl = up(lo), up(yl); r, l = r[:H*q, :W*q], l[:H*q, :W*q]; gap = np.maximum(.30-lo, .20); d = l-yl
    yy, xx = np.mgrid[:H*q, :W*q]; away = np.hypot((xx-sun[0]+w*1.5) % w-w/2, yy-sun[1])/h*180
    # (low down the air itself is as warm as a cloud, and about the sun as bright: there only what stands out from its own surroundings is one)
    el = 90-(yy+.5)/h*180; near = l-blur(l, h/180*2.2); d -= .75*blur(d, h/180*7)*sm(75, 25, away); t = np.clip((r-lo)/gap, 0, 1.3)*sm(2, 14, away)+.7*np.clip(-d-.06, 0, 1)*sm(0, 6, away); low = np.clip(2.6*np.abs(near)-.10, 0, .9); k = sm(4, 11, el)*(1-.65*sm(40, 12, away)); t = t*k+low*(1-k)
    t = np.clip(gain*(t-.10), 0, 1); return np.clip(.42+.52*d, 0, 1), t, sun, h, w
def read(a, sun, h, w, az, el, turn=0):   # at a bearing and a height (degrees), the picture turned so that its sun stands due west
    x = (sun[0]+(az+turn-270)/360*w) % w; y = np.clip((90-el)/180*h-.5, 0, a.shape[0]-1.01); i, j = np.floor(x).astype(int) % w, np.floor(y).astype(int); f, g = x-np.floor(x), y-j; k = (i+1) % w; return (a[j, i]*(1-f)+a[j, k]*f)*(1-g)+(a[j+1, i]*(1-f)+a[j+1, k]*f)*g
if __name__ == '__main__':
    A, B = clouds(DIR+'/kloppenheim_06_puresky_4k.hdr', 30, 1.25), clouds(DIR+'/hilly_terrain_01_puresky_4k.hdr', 60, .9); print('suns', 90-A[2][1]/A[3]*180, 90-B[2][1]/B[3]*180); lit, a = np.zeros((S, S)), np.zeros((S, S))
    for o, p in ((-.25, -.25), (.25, -.25), (-.25, .25), (.25, .25)):
        y, x = np.mgrid[:S, :S].astype(float); x, y = ((x+.5+o)/S-.5)/.47, ((y+.5+p)/S-.5)/.47; el, az = 90-2*np.arctan(np.hypot(x, y))/D2, np.arctan2(x, -y)/D2; l1, t1 = (read(q, *A[2:], az, el) for q in A[:2]); l2, t2 = (read(q, *B[2:], az, el) for q in B[:2])
        t1, t2 = t1*sm(.2, 2.5, el), .55*t2*sm(4, 14, el); t = t1+t2*(1-t1); a += t/4; lit += np.where(t > .012, (l1*t1+np.clip(l2+.15, 0, 1)*t2*(1-t1))/np.maximum(t, .004), .5)/4
    d = open(OUT, 'rb').read(); d = gzip.decompress(d); n = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8+n]); base = 8+n+(-(8+n) % 4); part = lambda v: d[base+v[0]:base+v[0]+v[1]]; m = H['maps']['evening.sky']; hills = np.asarray(Image.open(io.BytesIO(part(m['col']))).convert('RGB').resize((S, S)))[..., 2]
    u8 = lambda v: (np.clip(v, 0, 1)*255+.5).astype('u1'); w = lambda v, q: (lambda f: (Image.fromarray(v).save(f, 'WEBP', quality=q, method=6), f.getvalue())[1])(io.BytesIO())
    # (where there is no cloud its light is carried out from the nearest, softly: a file of lossy squares rings at a hard step)
    k = np.clip((a-.012)*6, 0, 1); far = sum(gaussian_filter(lit*k, s)*g for s, g in ((3, 1), (12, .1), (40, .01)))/np.maximum(sum(gaussian_filter(k, s)*g for s, g in ((3, 1), (12, .1), (40, .01))), 1e-5); lit = lit*k+np.where(far > 0, far, .5)*(1-k)
    new = {'col': w(np.stack([u8(lit), u8(lit), hills], -1), 82), 'alpha': w(np.repeat(u8(a)[..., None], 3, -1), 84)}; print({k: len(v) for k, v in new.items()}, 'was', m['col'][1], m['alpha'][1]); blobs, end = [], 0
    for v in H['maps'].values():
        for c in ('col', 'alpha', 'nrm'):
            if isinstance(v.get(c), list): z = new[c] if v is m and c in new else part(v[c]); z2 = z+b'\0'*(-len(z) % 4); v[c] = [end, len(z)]; blobs.append(z2); end += len(z2)
    for v in H.get('arrays', {}).values(): raise SystemExit('weather.bin holds arrays: this file does not know them')
    m['w'] = m['h'] = S; js = json.dumps(H, separators=(',', ':')).encode(); head = d[:4]+struct.pack('<I', len(js))+js; head += b'\0'*(-len(head) % 4); z = gzip.compress(head+b''.join(blobs), 9, mtime=0); open(OUT, 'wb').write(z); print('weather.bin', len(z)//1024, 'KB')
    Image.fromarray(np.concatenate([u8(lit), u8(a)], 1)).save(DIR+'/dome.png')
