# the land round the town as the photograph has it, all its flights in one light (evened.py), and as an August evening has it: what around_mix.py and wide.py both paint with. The great river: dark water, by its
# own banks in the photograph, near the line dive3 has traced (its earth-danube.mjs).   basemap.at's orthophoto, CC BY 4.0
import os, re, numpy as np, geo; from bake import photo1; from scipy import ndimage as nd; from PIL import Image, ImageDraw
Y3 = np.array([.2126, .7152, .0722], 'f4'); sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); WATER = np.array([.0125, .0225, .0235], 'f4'); _e = {}
def frame(z, la, lo): zz, x0, y0 = np.load(f'{geo.D}/m{z}o.npy'); k = 2.**z*256; return (lo+180)/360*k-x0*256-.5, (1-np.arcsinh(np.tan(np.radians(la)))/np.pi)/2*k-y0*256-.5
def clean(z, la, lo):   # the photograph at places, evened, and where there is one
    if z not in _e: _e[z] = np.load(f'{geo.D}/even{z}.npy'); _e[z, 'e'] = np.load(f'{geo.D}/even{z}e.npy')
    # (the texels an edge runs through hold something of both flights: the nearest beside them instead)
    x, y = frame(z, la, lo); x, y = x.copy(), y.copy()
    for up, i, a, b in _e[z, 'e']: p, q = (x, y) if up else (y, x); d = p-(2*i+.5); near = (abs(d) < 4.6) & (q > 2*a-4) & (q < 2*b+4); p[near] = 2*i+.5+np.where(d[near] < 0, -4.6, 4.6)
    k = 2.**z*256; zz, x0, y0 = np.load(f'{geo.D}/m{z}o.npy'); Q, ok = photo1(z, np.degrees(np.arctan(np.sinh(np.pi*(1-2*(y+.5+y0*256)/k)))), (x+.5+x0*256)/k*360-180); ok = ok & (nd.uniform_filter((Q.min(-1) > .93).astype('f4'), 9) < .3) if Q.ndim == 3 else ok; return Q*np.exp(geo.bil(_e[z], (x-.5)/2, (y-.5)/2).astype('f4'))*np.array([1.03, .935, 1.16], 'f4')/1.05, ok
def factor(la, lo): return np.exp(geo.bil(_e[13] if 13 in _e else np.load(f'{geo.D}/even13.npy'), *[(v-.5)/2 for v in frame(13, la, lo)]).astype('f4'))
def river(z):   # -> (once) water of the Danube over the half picture, 0 .. 1
    f = f'{geo.D}/water{z}.npy'
    try: return np.load(f)
    except OSError: pass
    t = open(os.path.join(os.path.dirname(__file__), '../../../../dive3/src/models/earth-danube.mjs')).read(); v = np.array(eval(re.search(r'DANUBE = (\[[^\]]*\])', t)[1]), 'f8').reshape(-1, 2)/1e4
    m = np.load(f'{geo.D}/m{z}.npy', mmap_mode='r'); H, W = (s//2 for s in m.shape[:2]); a = np.asarray(m[:2*H, :2*W]).reshape(H, 2, W, 2, 3).astype('f4').mean((1, 3)); L = 2.2*np.log((a+4)/259)+np.load(f'{geo.D}/even{z}.npy'); del a
    x, y = frame(z, v[:, 0], v[:, 1]); line = [(float(p)/2, float(q)/2) for p, q in zip(x, y)]; I = Image.new('L', (W, H)); ImageDraw.Draw(I).line(line, fill=1, width=1); one = np.asarray(I) > 0; px = 40075016.7*np.cos(np.radians(48.2))/(2.**z*256)*2
    D, at = nd.distance_transform_edt(~one, return_indices=True); D *= px; near = D < 520; G = nd.gaussian_filter(L, (45/px, 45/px, 0)); rough = nd.gaussian_filter(((L-nd.uniform_filter(L, (3, 3, 1)))**2).mean(-1), 60/px)
    # (what the river is like just there: the smoothest tenth within 200 m of the line, along some kilometres of it)
    core = (D < 200)*np.exp(-rough*200); s = 2200/px; w = nd.gaussian_filter(core, s)+1e-6; ref = np.stack([nd.gaussian_filter(G[..., c]*core, s)/w for c in range(3)], -1); d = abs(G-ref); ok = near & (d.max(-1) < .42) & (rough < .02)
    ok = nd.binary_opening(ok, iterations=1); lab, n = nd.label(ok); keep = np.unique(lab[(D < 120) & ok]); big = np.bincount(lab.ravel())*px*px; keep = [k for k in keep if k and big[k] > 9e4]; o = nd.binary_dilation(nd.binary_closing(np.isin(lab, keep), iterations=2), iterations=1) | (D < (120 if z == 12 else 95))
    # (upstream of the town and below it only: within it the measured town has its own waters)
    o = nd.gaussian_filter(o.astype('f4'), 25/px); np.save(f, o.astype('f2')); print('river', z, o.sum()*px*px/1e6, 'km2'); return o
def wet(z, la, lo): return geo.bil(river(z).astype('f4'), *[(v-.5)/2 for v in frame(z, la, lo)])
def evening(Q, fine):   # the photograph's land -> the evening's: woods one deep green, fields straw and green, each a hue of its own round which the photograph's goes on, towns a pale grey; light and dark nearer together than at noon. fine: over how many texels a wood is told from a field
    y = (Q@Y3)[..., None]; g = lambda c: np.array(c, 'f4')/(np.array(c, 'f4')@Y3); Qs = nd.gaussian_filter(Q, (fine, fine, 0)); ys = (Qs@Y3)[..., None]; tint = lambda q, y: (q[..., 1:2]-.5*(q[..., :1]+q[..., 2:3]))/np.maximum(y, .004)
    green = tint(Qs, ys); wood = (1-sm(.050, .092, ys))*np.maximum(sm(-.02, .06, green), 1-sm(.022, .040, ys)); gr = sm(.04, .26, tint(Q, y)); town = sm(.085, .02, abs(green))*sm(.09, .13, ys)*(1-wood)
    field = .112*(y/.16)**.62*(g([.150, .120, .066])*(1-gr)+g([.088, .114, .046])*gr*.92); town_ = .128*(y/.17)**.42*g([.160, .148, .130]); trees = .034*np.clip(y/ys, .4, 2.2)**.8*(ys/.055)**.35*g([.038, .062, .025]); own = .22*(Q-y)*(1-wood)*np.minimum(1, .12/np.maximum(y, .01))
    return np.maximum((field*(1-town)+town_*town)*(1-wood)+trees*wood+own, .003), wood[..., 0], town[..., 0]
