# Vienna round the hall, measured (the wing `vienna`, src/wings/): the town's picture and its houses, the land under the seat, the weather over Austria. Run in this order; everything lies in one folder
# outside the repository, named by VIENNA (some 14 GB at the end); nothing of it goes into the repository but data/town.bin, around.bin, weather.bin, clouds.bin.
#   sources  the City of Vienna's surface (0.5 m), ground (1 m), houses with their roofs (LOD2) and waters: "Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0;
#            basemap.at's orthophoto, "Datenquelle: basemap.at", CC BY 4.0; the clouds NASA's Aqua saw (MODIS corrected reflectance, NASA Worldview Snapshots, ESDIS), public domain
#   export VIENNA=<folder>; cd packages/inside/src/models/vienna
#   node grids.mjs                                   dive3's rubber sheet (its town stands a little otherwise), its park's edge, the streets' blocks (town-plan.mjs)
#   python3 fetch.py sheets; python3 fetch.py ortho 18|17|16|15|13 <west> <south> <east> <north> (18: -1600 -1500 250 350; 17: -3000 -3000 3000 3000; 16: -4700 -4300 3500 3700; 15: -14000 -14000 10000 10000; 13: -28000 -28000 24000 24000); python3 fetch.py wfs FMZKGEWOGD 2500 -6000 -6000 6500 6500; python3 fetch.py sky
#   python3 sheets.py; python3 houses.py; python3 mosaic.py 18 17 16 15 13      what was fetched as plain numbers
#   python3 town_pic.py; python3 town_geo.py; python3 town_geo.py in; python3 town_out.py; python3 town_out.py in      the town: its picture in the evening's light, its houses (in: those within the park's edge)
#   python3 around_pic.py; python3 evened.py 12 13; python3 around_mix.py     the land 48 km across, the photograph's flights in one light (land.py: how a photograph becomes an August evening)
#   python3 wide.py                                  the grain of the land south-west of it, 100 km across (its own first line says what to fetch)
#   node lawn.mjs <VIENNA>/lawn                     the meadow as the story draws it from near, for pack.py (lawn.py) to lay into the city's picture of the park
#   python3 clouds.py                                the weather
#   python3 pack.py <out> 60 62 62 60; python3 pack_sky.py <the weather.bin there is> <out> 58 56 55      -> town.bin, around.bin; weather.bin (its sky as it was: sky.py)
#   python3 cells.py                                 -> clouds.bin: where a cloud stands, by the shader's own sum
import numpy as np, struct, zipfile, os, glob, re, math
D = os.environ['VIENNA']; LAT, LON = 48.2155, 16.39464; KY = 111195.0; KX = KY*math.cos(LAT*math.pi/180)
def tm(lat, lon):   # WGS84 -> EPSG:31256 (east, north), Bessel, 7 parameters backwards
    a, f = 6378137.0, 1/298.257223563; e2 = f*(2-f); p, l = np.radians(lat), np.radians(lon); N = a/np.sqrt(1-e2*np.sin(p)**2); h = 45.0+190
    X, Y, Z = (N+h)*np.cos(p)*np.cos(l), (N+h)*np.cos(p)*np.sin(l), (N*(1-e2)+h)*np.sin(p)
    t = (577.326, 90.129, 463.919); r = [v*math.pi/180/3600 for v in (5.137, 1.474, 5.297)]; m = 1+2.4232e-6
    x, y, z = (X-t[0])/m, (Y-t[1])/m, (Z-t[2])/m   # (position vector, small angles: the inverse turn)
    x, y, z = x+r[2]*y-r[1]*z, -r[2]*x+y+r[0]*z, r[1]*x-r[0]*y+z
    a, f = 6377397.155, 1/299.1528128; e2 = f*(2-f); q = np.hypot(x, y); ph = np.arctan2(z, q*(1-e2))
    for _ in range(5): N = a/np.sqrt(1-e2*np.sin(ph)**2); ph = np.arctan2(z+e2*N*np.sin(ph), q)
    la = np.arctan2(y, x)-math.radians(16+20/60); e1 = e2/(1-e2); T = np.tan(ph)**2; C = e1*np.cos(ph)**2; A = la*np.cos(ph); N = a/np.sqrt(1-e2*np.sin(ph)**2)
    M = a*((1-e2/4-3*e2**2/64-5*e2**3/256)*ph-(3*e2/8+3*e2**2/32+45*e2**3/1024)*np.sin(2*ph)+(15*e2**2/256+45*e2**3/1024)*np.sin(4*ph)-(35*e2**3/3072)*np.sin(6*ph))
    return N*(A+(1-T+C)*A**3/6+(5-18*T+T*T+72*C-58*e1)*A**5/120), M+N*np.tan(ph)*(A*A/2+(5-T+9*C+4*C*C)*A**4/24+(61-58*T+T*T+600*C-330*e1)*A**6/720)-5000000.0
def tif(path):   # plain strips or tiles, no packing but deflate / lzw is not needed here
    b = open(path, 'rb').read(); E = '<' if b[:2] == b'II' else '>'; o = struct.unpack(E+'I', b[4:8])[0]; n = struct.unpack(E+'H', b[o:o+2])[0]; T = {}; S = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 11: 4, 12: 8, 16: 8}; C = {3: 'H', 4: 'I', 11: 'f', 12: 'd', 16: 'Q', 1: 'B', 2: 'c'}
    for i in range(n):
        t, ty, k = struct.unpack(E+'HHI', b[o+2+12*i:o+10+12*i]); w = S[ty]*k; p = o+10+12*i if w <= 4 else struct.unpack(E+'I', b[o+10+12*i:o+14+12*i])[0]
        T[t] = struct.unpack(E+str(k)+C[ty], b[p:p+w]) if ty in C and ty != 5 else None
    W, H = T[256][0], T[257][0]; dt = {(32, 3): 'f4', (64, 3): 'f8', (16, 2): 'i2', (16, 1): 'u2', (32, 1): 'u4'}[(T[258][0], (T.get(339) or (1,))[0])]; comp = (T.get(259) or (1,))[0]
    if comp != 1: raise SystemExit('packed %s' % comp)
    if 322 in T:
        tw, th = T[322][0], T[323][0]; A = np.zeros((H, W), E+dt); k = 0
        for y in range(0, H, th):
            for x in range(0, W, tw): q = np.frombuffer(b, E+dt, tw*th, T[324][k]).reshape(th, tw); A[y:y+th, x:x+tw] = q[:H-y, :W-x]; k += 1
        return A
    return np.concatenate([np.frombuffer(b, E+dt, c//np.dtype(dt).itemsize, p) for p, c in zip(T[273], T[279])]).reshape(H, W)
_g = {}
def grid(name):
    if name not in _g: _g[name] = np.fromfile(f'{D}/{name}.f32', 'f4').reshape(281, 281, 2)
    return _g[name]
def bil(a, x, y):   # a[y, x(, c)] at float places, held at the rim
    h, w = a.shape[:2]; x = np.clip(x, 0, w-1.001); y = np.clip(y, 0, h-1.001); i = x.astype(int); j = y.astype(int); f = (x-i).astype('f4'); g = (y-j).astype('f4')
    if a.ndim == 3: f = f[..., None]; g = g[..., None]
    return (a[j, i]*(1-f)+a[j, i+1]*f)*(1-g)+(a[j+1, i]*(1-f)+a[j+1, i+1]*f)*g
def warp(name, e, n):
    p = bil(grid(name), (e+7000)/50, (n+7000)/50); far = np.maximum(abs(e), abs(n)) > 6990; return np.where(far, e, p[..., 0]), np.where(far, n, p[..., 1])
def en(lat, lon): return (lon-LON)*KX, (lat-LAT)*KY
def ll(e, n): return LAT+n/KY, LON+e/KX
