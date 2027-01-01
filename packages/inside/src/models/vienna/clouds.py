# The weather of the wing `vienna`, out of two pictures NASA's Aqua took (MODIS, corrected reflectance, public domain; NASA Worldview Snapshots, wvs.earthdata.nasa.gov, ESDIS):
#   tile   heaped clouds over Belarus, 3 July 2023: 360 km that repeat. Red: how thick (a root); green, blue: which way the top looks (east, south); alpha: the cloud's number
#   cover  Europe on 9 August 2020: how much of the sky is clouded, 1,400 km round the hall, finer in the middle (g / (1 + |g|))
#   (where a cloud stands within 330 km, in squares of 4.8 km, says cells.py: the shaders put these two together in a new way since 1 January 2027, and what this file works out of it at its end is only its old look)
import os, sys, numpy as np, scipy.ndimage as nd; from PIL import Image
D = os.environ['VIENNA']+'/sat'; out = os.environ['VIENNA']+'/cloud'; os.makedirs(out, exist_ok=True); S = 1024; M = 1640; O = 200
rng = np.random.default_rng(5)
def noise(n, l, seed, oct=4):   # one that closes
    r = np.random.default_rng(seed); f = np.fft.fftfreq(n)*n; k = np.hypot(*np.meshgrid(f, f)); a = np.zeros((n, n)); p = np.fft.fft2(r.standard_normal((n, n))); w = np.exp(-(k/l)**2)+sum(.5**o*np.exp(-(k/(l*2**o)-1)**2*4) for o in range(1, oct)); a = np.fft.ifft2(p*w).real; return (a-a.mean())/a.std()
def thick(a, r=60):   # how much cloud a pixel holds: whiter and brighter than the darkest land round about
    m = a.min(-1); lo = nd.percentile_filter(m[::4, ::4], 8, r//2); lo = np.array(Image.fromarray(nd.gaussian_filter(lo, r/8).astype('f4')).resize(m.shape[::-1], 2)); return np.clip((m-np.minimum(lo, 90)-24)/(226-np.minimum(lo, 90)-24), 0, 1)
a = np.asarray(Image.open(D+'/big.jpg')).astype('f4'); a = a[150:150+M, 2560:2560+M]; t = thick(a, 90)
# (four sides that meet: a band of two hundred texels where the one side goes into the other, along a wandering line)
n = noise(M, 9, 3); 
def close(t, ax):
    t = np.moveaxis(t, ax, 0); q = np.moveaxis(n, ax, 0)[:O]; x = (np.arange(O)+.5)/O; w = np.clip((x[:, None]-.5+.16*q)*7+.5, 0, 1); r = t[:M-O].copy(); r[:O] = t[:O]*w+t[M-O:][:O]*(1-w); return np.moveaxis(r, 0, ax)
n0 = n; t = close(t, 0); n = n0[:, :]; 
def close1(t):
    q = n0[:t.shape[0], :O]; x = (np.arange(O)+.5)/O; w = np.clip((x[None]-.5+.16*q)*7+.5, 0, 1); r = t[:, :M-O].copy(); r[:, :O] = t[:, :O]*w+t[:, M-O:][:, :O]*(1-w); return r
t = close1(t); N = t.shape[0]
wrap = dict(mode='wrap')
# thickness: heaps are domes as wide as they are, with the picture's own lumps on them; thin cloud stays thin
B = t > .42; d = nd.distance_transform_edt(np.tile(B, (3, 3)))[N:2*N, N:2*N]; dome = np.clip(nd.gaussian_filter(d, 1.2, **wrap)/13, 0, 1)**.7; fine = t-nd.gaussian_filter(t, 5, **wrap)
h = np.clip(t, 0, 1)**.9*(.34+.66*dome)+.55*fine*(t > .3)+.05*noise(N, 160, 8, 2)*np.clip(t*2, 0, 1)*dome; h = np.clip(.72*nd.gaussian_filter(h, 1.0, **wrap)+.40*nd.gaussian_filter(h, 4.2, **wrap), 0, 1)   # (a rim that thins out)
# (what is smaller than three kilometres is no cloud from here but a fleck, a pixel or two of white: hundreds of them were a rash on the land. They go, each whole, with the thin rag round it)
L, k = nd.label(t > .30); size = nd.sum(np.ones_like(t), L, np.arange(k+1)); near = nd.distance_transform_edt(np.tile(L, (3, 3)) == 0, return_distances=False, return_indices=True)[:, N:2*N, N:2*N]; near = L[near[0] % N, near[1] % N]; keep = np.clip((size-110)/160, 0, 1); keep[0] = 0; h = h*nd.gaussian_filter(keep[near].astype('f4'), 1.6, **wrap); print('clouds', k, 'kept', (keep > .5).sum())
# its number: fields come and go together, and in them the small ones last
r = .45*rng.random(k+1)+.55*np.clip(1-np.log10(np.maximum(size, 70)/70)/1.9, 0, 1); rn = r[L]; rn[L == 0] = 0; w = (L > 0).astype('f4'); own = nd.gaussian_filter(rn*w, 5, **wrap)/np.maximum(nd.gaussian_filter(w, 5, **wrap), 1e-3); f = noise(N, 14, 21, 3); f = np.clip(.5+.30*f, 0, 1); num = np.clip(.26+.68*(.62*f+.38*own), .02, .98)
def small(x): return np.asarray(Image.fromarray(np.pad(x, 24, mode='wrap').astype('f4')).resize((round((N+48)*S/N),)*2, 1))[round(24*S/N):][:S, round(24*S/N):round(24*S/N)+S]
R, K = small(h), np.clip(small(num), 0, 1); H = nd.gaussian_filter(R, .9, **wrap)*8.5; gx = (np.roll(H, -1, 1)-np.roll(H, 1, 1))/2; gy = (np.roll(H, -1, 0)-np.roll(H, 1, 0))/2; l = np.sqrt(gx*gx+gy*gy+1)
tile = np.stack([R, .5-.5*gx/l, .5-.5*gy/l, K], -1).astype('f4')
# ---- the cover
C = 640; HALF = 1.4e6; la0, lo0, RE = np.radians(48.2155), np.radians(16.39464), 6371000.
u = (np.arange(C)+.5)/C*2-1; g = u/(1-np.abs(u)*.5)*.5; g = np.sign(u)*np.abs(u)/(2-np.abs(u)); E, Z = np.meshgrid(g*HALF, -g*HALF)   # (u = 2 g / (1 + |g|))
def ll(E, Z): r = np.hypot(E, Z)+1e-9; c = np.arcsin(np.minimum(r/RE, .99)); la = np.arcsin(np.cos(c)*np.sin(la0)+Z/r*np.sin(c)*np.cos(la0)); lo = lo0+np.arctan2(E/r*np.sin(c), np.cos(la0)*np.cos(c)-Z/r*np.sin(la0)*np.sin(c)); return np.degrees(la), np.degrees(lo)
W = np.asarray(Image.open(D+'/wide.jpg')).astype('f4'); T = thick(W, 120); T = np.clip((T-.10)/.62, 0, 1); T = nd.gaussian_filter(T, 1.1); la, lo = ll(E, Z); px = 80.
c = nd.map_coordinates(T, [(62-la)*px-.5, (lo+6)*px-.5], order=1, mode='constant', cval=0)
q = np.hypot(E-2000, Z-3000)/1e3; way = np.clip((q-46)/34, 0, 1); way = way*way*(3-2*way); c *= way
inside = (la < 61.6) & (la > 34.4) & (lo > -5.6) & (lo < 39.6); c *= nd.gaussian_filter(inside.astype('f4'), 3)
# (banks, not a veil of flecks: where the real sky was a quarter clouded or less there is none, where it was half clouded a field stands whole)
# (their rims forty to eighty kilometres wide, for the billows to thin out in: a rim of ten was an edge cut with scissors)
c = np.clip(c, 0, 1); c = .45*nd.gaussian_filter(c, 2.6)+.55*nd.gaussian_filter(c, 8.0); c = np.clip((c-.07)/.50, 0, 1)*.94; print('cover', c.mean(), 'tile', (R > .35).mean(), K.min(), K.max())
np.savez(out+'/clouds.npz', tile=tile, cover=c.astype('f4'))
def at(A, x, y, wr): return nd.map_coordinates(A, [y, x], order=1, mode='wrap' if wr else 'nearest')
st = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
Rb, Kb = nd.gaussian_filter(R, 3, **wrap), nd.gaussian_filter(K, 3, **wrap); Rs, Ks = np.maximum(R*st(.06, .26, Rb), .92*Rb), .2*K+.8*Kb   # (the shader takes the picture and, three sizes smaller, once more: weTex, wings/outer.mjs)
def on(E, Z, s=0):   # how much cloud stands at a place, as the shader has it; where the sky was all but shut, a sheet
    gg = np.stack([E, -Z])/HALF; uu = (gg/(1+np.abs(gg))+.5)*C-.5; cc = np.clip(at(c, uu[0], uu[1], False), 0, .94); x = (E/3.6e5)*S-.5; y = (-Z/3.6e5)*S-.5; k = np.maximum(.05, 2.2*(at(Ks, x, y, True)-cc)+.10); r = at(Rs, x, y, True); r = np.maximum(r, np.clip(1.35*cc-.38+.62*st(.12, .50, cc), 0, 1)); return st(k, k+.74, r), r
P = 4800.; m = int(330e3/P); I = (np.arange(-m, m)+.5)*P; EE, ZZ = np.meshgrid(I, I[::-1]); most = np.zeros(EE.shape)
for a1 in np.linspace(-.55, .55, 13):
    for b1 in np.linspace(-.55, .55, 13): most = np.maximum(most, on(EE+a1*P, ZZ+b1*P)[0])
keep = (most > .10) & (np.hypot(EE, ZZ) < 330e3); jj, ii = np.nonzero(keep); print('cells', keep.sum(), 'of', keep.size, keep.mean()); np.save(out+'/cells.npy', np.stack([ii, jj], -1).astype('u2')); print('grid', keep.shape)
# a look
x = np.linspace(-6e5, 6e5, 1200); X, Y = np.meshgrid(x, x[::-1]); v, r = on(X, Y); Image.fromarray((np.clip(.18+.8*v*(.5+.5*r), 0, 1)*255).astype('u1')).save(out+'/look.png'); Image.fromarray((np.clip(tile[..., :3], 0, 1)*255).astype('u1')).save(out+'/tile.png'); Image.fromarray((c*255).astype('u1')).save(out+'/cover.png'); Image.fromarray((K*255).astype('u1')).save(out+'/num.png')
