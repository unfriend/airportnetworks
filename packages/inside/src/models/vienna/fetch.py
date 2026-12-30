# one request at a time, retried; what is there is not fetched again (geo.py says in which order)
import sys, os, math, time, subprocess, json
what, D = sys.argv[1], os.environ['VIENNA']; out = f'{D}/{what}'; [os.makedirs(f'{D}/{k}', exist_ok=True) for k in ('ortho', 'wfs', 'dom/x', 'dom/n', 'lod2/n', 'sat', 'out', 'town')]
LAT, LON = 48.2155, 16.39464; KY = 111195.0; KX = KY*math.cos(LAT*math.pi/180)
def get(url, to, tries=8, small=200, js=False):
    if os.path.exists(to): return True
    for i in range(tries):
        r = subprocess.run(['curl', '-sS', '-m', '120', '-o', to+'.part', '-w', '%{http_code}', url], capture_output=True, text=True)
        ok = r.stdout.strip() == '200' and os.path.exists(to+'.part') and os.path.getsize(to+'.part') >= small
        if ok and js:
            try: json.load(open(to+'.part'))
            except Exception: ok = False
        if ok: os.replace(to+'.part', to); return True
        time.sleep(1.5*(i+1))
    print('failed', url, r.stdout, r.stderr[:100], flush=True); return False
def tiles(z, w, s, e, n):
    k = 2**z; X = lambda lo: (lo+180)/360*k; Y = lambda la: (1-math.asinh(math.tan(la*math.pi/180))/math.pi)/2*k
    return range(int(X(LON+w/KX)), int(X(LON+e/KX))+1), range(int(Y(LAT+n/KY)), int(Y(LAT+s/KY))+1)
if what == 'ortho':
    z, w, s, e, n = int(sys.argv[2]), *map(float, sys.argv[3:7]); xs, ys = tiles(z, w, s, e, n); print(z, len(xs), len(ys), flush=True); bad = 0
    for y in ys:
        for x in xs: bad += not get(f'https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg', f'{out}/{z}-{x}-{y}.jpg', small=500)
    print('done', bad)
elif what == 'sheets':   # (surface, ground, houses: the sheets the hall's five kilometres touch)
    W = 'https://www.wien.gv.at/ma41datenviewer/downloads/geodaten'; bad = 0
    for t in '24_4 25_3 25_4 26_3 26_4 34_1 34_2 34_3 34_4 35_1 35_2 35_3 35_4 36_1 36_2 36_3 36_4 44_1 44_2 44_4 45_1 45_2 45_3 45_4 46_1 46_2 46_3'.split():
        for k in ('dom', 'dgm'): bad += not get(f'{W}/{k}_tif/{t}_{k}_tif.zip', f'{D}/dom/{t}_{k}_tif.zip')
    for r in range(101, 114):
        for c in range(75, 89): bad += not get(f'{W}/lod2_gml/{r}{c:03d}_lod2_gml.zip', f'{D}/lod2/{r}{c:03d}_lod2_gml.zip', tries=2)   # (a few of them there are not)
    print('done', bad)
elif what == 'sky':
    for f, day, box, w, h in (('big', '2023-07-03', '49.5,14,54,32', 4920, 2000), ('wide', '2020-08-09', '34,-6,62,40', 3680, 2240)):
        get(f'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&TIME={day}&BBOX={box}&CRS=EPSG:4326&LAYERS=MODIS_Aqua_CorrectedReflectance_TrueColor&FORMAT=image/jpeg&WIDTH={w}&HEIGHT={h}', f'{D}/sat/{f}.jpg')
else:
    layer, step, w, s, e, n = sys.argv[2], float(sys.argv[3]), *map(float, sys.argv[4:8]); bad = 0; t = time.time(); N = 0
    y = s
    while y < n:
        x = w
        while x < e:
            b = (LON+x/KX, LAT+y/KY, LON+(x+step)/KX, LAT+(y+step)/KY)
            ok = get(f'https://data.wien.gv.at/daten/geo?service=WFS&version=1.1.0&request=GetFeature&typeName=ogdwien:{layer}&srsName=EPSG:4326&outputFormat=json&bbox='+','.join('%.6f' % v for v in b)+',EPSG:4326', f'{out}/{layer}_{int(x)}_{int(y)}.json', js=True); bad += not ok; N += 1; x += step
        y += step; print(layer, int(y), N, 'bad', bad, '%.0f s' % (time.time()-t), flush=True)
