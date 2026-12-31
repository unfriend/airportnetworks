# the town's picture round the park: u runs round the spot (denser to the south-west, where the seat hangs), v outwards, each step the same share of the way
import numpy as np, math, json, os, geo
TH, RV, W, H, R1, DENSE, FACE = 128, 16, 4096, 1024, 2600., .4, math.radians(227)
edge = np.array(json.load(open(geo.D+'/edge.json'))); k = np.arange(-14, 15); w = np.exp(-(k/7.)**2); edge = np.convolve(np.r_[edge[-14:], edge, edge[:14]], w/w.sum(), 'valid')-70
def bearing(u):   # 0..1 -> bearing; u = .5 looks to FACE
    t = np.asarray(u, 'f8'); a = (t-.5)*2*math.pi; x = a.copy()
    for _ in range(30): x -= (x+DENSE*np.sin(x)-a)/(1+DENSE*np.cos(x))
    return x+FACE
def turn(b): x = (np.asarray(b)-FACE+math.pi) % (2*math.pi)-math.pi; return .5+(x+DENSE*np.sin(x))/2/math.pi
def r0(b): d = np.degrees(b) % 360; i = np.floor(d).astype(int); f = d-i; return edge[i % 360]*(1-f)+edge[(i+1) % 360]*f
U = np.arange(TH+1)/TH; B = bearing(U); V = np.arange(RV+1)/RV; q = r0(B)[None]*(R1/r0(B)[None])**V[:, None]; GE, GN = q*np.sin(B)[None], q*np.cos(B)[None]   # the net's corners, [v][u]
def place(u, v):   # 0..1, 0..1 -> metres, straight inside each triangle of the net
    x = np.clip(u*TH, 0, TH-1e-6); y = np.clip(v*RV, 0, RV-1e-6); i = x.astype(int); j = y.astype(int); f = x-i; g = y-j; low = f+g < 1; o = []
    for G in (GE, GN): a, b, c, d = G[j, i], G[j, i+1], G[j+1, i], G[j+1, i+1]; o.append(np.where(low, a+f*(b-a)+g*(c-a), d+(1-f)*(c-d)+(1-g)*(b-d)))
    return o
