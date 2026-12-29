# the houses of the LOD2 sheets as plain numbers: per part: outline rings (ours, metres), ground, eaves, roof's height; and the roofs' planes for a raster
import geo, sys, glob, re, os, zipfile, numpy as np, pickle
# 31256 -> east, north by a polynomial (exact to a centimetre here)
g = np.linspace(-9000, 9000, 25); E, N = np.meshgrid(g, g); la, lo = geo.ll(E.ravel(), N.ravel()); X, Y = geo.tm(la, lo); X0, Y0 = 4645.115, 341902.060
def P(x, y): x = (x-X0)/1e4; y = (y-Y0)/1e4; return np.stack([np.ones_like(x), x, y, x*x, x*y, y*y, x**3, x*x*y, x*y*y, y**3], -1)
C = np.linalg.lstsq(P(X, Y), np.stack([E.ravel(), N.ravel()], -1), rcond=None)[0]; print('fit', abs(P(X, Y)@C-np.stack([E.ravel(), N.ravel()], -1)).max())
def ours(x, y): e, n = (P(x, y)@C).T; return np.stack(geo.warp('ours', e, n), -1)
os.makedirs(geo.D+'/lod2/n', exist_ok=True)
for f in sorted(glob.glob(geo.D+'/lod2/*_lod2_gml.zip')):
    k = re.findall(r'(\d+)_lod2', f)[0]; out = f'{geo.D}/lod2/n/{k}.pkl'
    if os.path.exists(out): continue
    try:
        with zipfile.ZipFile(f) as z: t = z.read([i for i in z.infolist() if i.filename.endswith('.gml')][0]).decode('utf8', 'ignore')
    except zipfile.BadZipFile: print('bad', f); continue
    parts = []; R = []
    for bp in re.split(r'<bldg:BuildingPart ', t)[1:]:
        S = [np.array(m.split(), 'f8').reshape(-1, 3) for m in re.findall(r'<gml:posList[^>]*>([^<]+)<', bp)]; T = re.findall(r'<bldg:roofType>([^<]*)', bp)
        polys = [[np.array(m.split(), 'f8').reshape(-1, 3) for m in re.findall(r'<gml:posList[^>]*>([^<]+)<', p)] for p in re.findall(r'<gml:Polygon.*?</gml:Polygon>', bp, re.S)]
        if not polys: continue
        z0 = min(p[0][:, 2].min() for p in polys); foot = []; roof = []
        for p in polys:
            a = p[0]; q = a-a[0]; n = np.cross(q[:-1], q[1:]).sum(0)/2; A = np.linalg.norm(n)
            if A < .3: continue
            if abs(n[2])/A < .05: continue
            if a[:, 2].max()-z0 < .3 and n[2] < 0: foot.append([np.c_[ours(r[:, 0], r[:, 1]), ] for r in p])
            elif n[2] > 0: roof.append([np.c_[ours(r[:, 0], r[:, 1]), r[:, 2]] for r in p])
        if foot and roof: z = np.concatenate([r[0][:, 2] for r in roof]); parts.append((foot, z0, float(z.min()), float(z.max()), T[0] if T else '')); R.append(roof)
    pickle.dump((parts, R), open(out, 'wb')); print(k, len(parts), sum(map(len, R)), flush=True)
