# Where the sheet of clouds has squares (wings/weather.js), out of the weather's two pictures as they lie in data/weather.bin: the sum the shaders do for each place (WEATHER_IN, wings/outer.mjs), done here once
# for the land within 330 km of the hall with the app's own noise (packages/dive3/src/sets/look.js, GRAIN, uNoise). After a change to WEATHER_IN change `deep` here too and run it again.
#   python3 packages/inside/src/models/vienna/cells.py [a picture of it from above, to look at]      -> packages/inside/data/clouds.bin
import sys, os, io, json, gzip, struct, numpy as np; from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, '../../../data')
def maps(f):
    d = gzip.decompress(open(f, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; b = 8+n+(-(8+n) % 4); M = json.loads(d[8:8+n])['maps']; im = lambda v, c: np.asarray(Image.open(io.BytesIO(d[b+v[0]:b+v[0]+v[1]])).convert(c)).astype('f4')/255
    w = M['evening.clouds']; return np.dstack([im(w['col'], 'RGB'), im(w['alpha'], 'L')]), im(M['evening.cover']['col'], 'L')
I = np.int32
def chance(x, y, s):
    with np.errstate(over='ignore'):
        u = lambda a, k: (a.astype('u4')) >> np.uint32(k); h = (x.astype('i4')*I(374761393)+y.astype('i4')*I(668265263)+np.full(1, s*1442695041 & 0xffffffff, 'u4').astype('i4')); h = (h ^ u(h, 13).astype('i4'))*I(1274126177); h = (h ^ u(h, 16).astype('i4'))*I(1911520717); return (h.astype('u4') ^ u(h, 15))/4294967296.
def fbm(x, y, p, s, n):
    v = k = 0; a = .5
    for i in range(n):
        X, Y = x*p, y*p; i0, j0 = np.floor(X).astype('i4'), np.floor(Y).astype('i4'); e, f = [t*t*t*(t*(t*6-15)+10) for t in (X-i0, Y-j0)]; i0 %= p; j0 %= p; i1, j1 = (i0+1) % p, (j0+1) % p; S = s+i*31; q, r, t, w = chance(i0, j0, S), chance(i1, j0, S), chance(i0, j1, S), chance(i1, j1, S)
        v = v+a*(q+(r-q)*e+(t-q)*f+(q-r-t+w)*e*f); k += a; a *= .5; p *= 2
    return v/k
def step(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def noise():
    g = np.arange(256)/256; x, y = np.meshgrid(g, g); return np.dstack([step(0, 1, .5+k*(fbm(x, y, p, s, n)-.5)) for k, p, s, n in ((1.5, 4, 111, 4), (1.5, 5, 131, 4), (1.4, 16, 151, 3))])
def read(t, u, v, turn=True):   # a picture at a place, its texels' middles at halves
    h, w = t.shape[:2]; t = t if t.ndim > 2 else t[..., None]; x, y = u*w-.5, v*h-.5; a, b = np.floor(x).astype(int), np.floor(y).astype(int); f, g = (x-a)[..., None], (y-b)[..., None]; q = (lambda i, n: i % n) if turn else (lambda i, n: np.clip(i, 0, n-1)); A, A1, B, B1 = q(a, w), q(a+1, w), q(b, h), q(b+1, h); return (t[B, A]*(1-f)+t[B, A1]*f)*(1-g)+(t[B1, A]*(1-f)+t[B1, A1]*f)*g
def small(t):
    L = [t]
    while len(L) < 9: a = L[-1]; L.append((a[::2, ::2]+a[1::2, ::2]+a[::2, 1::2]+a[1::2, 1::2])/4)
    return L
def at(L, u, v, l): l = min(max(l, 0), 7.99); i = int(l); return read(L[i], u, v)*(1-l+i)+read(L[i+1], u, v)*(l-i)
SUN = np.array([-.866, .5])   # (towards the evening sun over the land: east, south)
def deep(W, C, N, e, s, px):   # e, s: metres east and south of the hall; px: how wide a pixel is there -> how much cloud stands there, the slope of its top to the sun, how clouded the sky is
    u, v = e/3.6e5, s/3.6e5; lb = np.log2(max(px/(3.6e5/1024), 1)); ln = lambda k: np.log2(max(px*k/3.6e5*256, 1)); A = at(N, (.8*u+.6*v)*.43, (.8*v-.6*u)*.43, ln(.43)); B = at(N, (.8*u-.6*v)*1.9, (.8*v+.6*u)*1.9, ln(1.9)); fine = lambda u, v: at(N, (.6*u+.8*v)*9.7, (.6*v-.8*u)*9.7, ln(9.7)); D, D1 = fine(u, v), fine(u+.006*SUN[0], v+.006*SUN[1])
    far = step(50e3, 170e3, np.hypot(e, s)); x = e+far*(6.5e4*(A[..., 0]-.5)+2.6e4*(B[..., 0]-.5)); y = s+far*(6.5e4*(A[..., 1]-.5)+2.6e4*(B[..., 1]-.5)); g = np.stack([x, y])/1.4e6; g = .5+g/(1+np.abs(g)); c = read(C, g[0], g[1], False)[..., 0]
    wide = lambda u, v: at(N, (.28*u-.96*v)*2.1, (.28*v+.96*u)*2.1, ln(2.1)); F = step(.40, 1.10, np.hypot(u, v)); E, E1 = wide(u, v), wide(u+.018*SUN[0], v+.018*SUN[1])
    k = 2.2*step(.06, .40, c); n = .40*A[..., 0]+.34*B[..., 0]-.5; r, r1 = [1.30*c-.26+k*(n+(.26-.18*F)*d[..., 0]+.27*F*(x[..., 0]+x[..., 1])) for d, x in ((D, E), (D1, E1))]; q, q1 = [np.clip(m, 0, 1.2)*(1-F)+(1.2-1.2*np.exp(-.833*np.maximum(m, 0)*(1+.35*np.maximum(m, 0))))*F for m in (r, r1)]; w, b = at(W, u, v, lb), at(W, u, v, lb+2); gate = step(-.15, .45, 1.3*c+.06*np.minimum(20*c, 1)-.60*w[..., 3]); d = F*step(.30, 1.0, q); z = w[..., 0]*(1-.5*d)+b[..., 0]*.5*d; h = (.75*z+.45*b[..., 0])*gate; G = w[..., 1:3]*(1-.45*F[..., None])+b[..., 1:3]*.45*F[..., None]-.5
    return 1.7*q*q*(.55+.9*z+.25*D[..., 2])+2*h*h+.30*h, (G[..., 0]*SUN[0]+G[..., 1]*SUN[1])*gate*(1-.6*d)*(1+.1*F)+(q-q1)*(1-F)+(r-r1)*(.28+.43*q)*F, c
def on(t): a = 1-np.exp(-t); return a*step(.015, .20, a)
def load(): W, C = maps(DATA+'/weather.bin'); return small(W), C, small(noise())
if __name__ == '__main__':
    W, C, N = load(); P, n = 4800., 136; g = (np.arange(n*12)/12+.5/12-n/2)*P; e, s = np.meshgrid(g, g); a = on(deep(W, C, N, e, s, 400.)[0]); far = np.hypot(e, s) < 330e3; a = (a*far).reshape(n, 12, n, 12).max((1, 3)) > .08
    print('squares', int(a.sum()), 'of', a.size); b = a.ravel().astype('u1')
    if len(sys.argv) > 1: t, l, c = deep(W, C, N, e, s, 400.); Image.fromarray((np.clip(on(t)*(.35+.9*np.clip(.45+1.5*l, .1, 1)), 0, 1)*255).astype('u1')).save(sys.argv[1])
    else:
        q = np.packbits(b, bitorder='little').tobytes(); H = json.dumps({'hash': '', 'stats': {}, 'meshes': {}, 'crowds': {}, 'maps': {}, 'anchors': {'evening.cells': {'n': n, 'step': 4800}}, 'tables': {'evening.cells': {'$': [0, len(q), 'u8']}}}, separators=(',', ':')).encode()
        raw = b'D3F1'+struct.pack('<I', len(H))+H; raw += b'\0'*(-len(raw) % 4)+q+b'\0'*(-len(q) % 4); z = gzip.compress(raw, 9, mtime=0); open(DATA+'/clouds.bin', 'wb').write(z); print('clouds.bin', len(z), 'bytes')
