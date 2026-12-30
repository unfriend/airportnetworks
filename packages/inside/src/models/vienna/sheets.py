# the sheets of the surface and the ground as .npy (metres, float16 of height over 0 is too coarse: int16 centimetres)
import geo, sys, glob, re, os, zipfile, numpy as np
os.makedirs(geo.D+'/dom/n', exist_ok=True)
for f in sorted(glob.glob(geo.D+'/dom/*_d?m_tif.zip')):
    t, k = re.findall(r'(\d+_\d)_(d.m)_tif', f)[0]; out = f'{geo.D}/dom/n/{t}_{k}.npy'
    if os.path.exists(out): continue
    try:
        with zipfile.ZipFile(f) as z: i = [i for i in z.infolist() if i.filename.endswith('.tif')][0]; p = f'{geo.D}/dom/x/{t}_{k}.tif'; open(p, 'wb').write(z.read(i)); w = [i for i in z.infolist() if i.filename.endswith('.tfw')]; tfw = z.read(w[0]).decode().split() if w else None
    except zipfile.BadZipFile: print('bad', f); continue
    a = geo.tif(p).astype('f4'); a[(a < -100) | (a > 900)] = np.nan; print(t, k, a.shape, tfw[4:], float(tfw[0]), np.nanmin(a), np.nanmax(a), np.isnan(a).mean(), flush=True)
    np.save(out, np.where(np.isnan(a), -32768, np.round(a*100)).astype('i2')); open(p, 'wb').close()
