# The nucleosome of PDB 1KX5 measured by another hand than thread.mjs (the plan's own script): the axis of its DNA's big turn,
# turns, radius, rise. Needs numpy; the PDB file stays out of git (files.rcsb.org/download/1KX5.pdb).
#   python3 nuc.py <1KX5.pdb>
import sys, math
import numpy as np
P = {}
for l in open(sys.argv[1]):
    if l.startswith('ATOM') and l[12:16].strip() in ("C1'","C1*") and l[21] in 'IJ':
        P.setdefault(l[21], {})[int(l[22:26])] = np.array([float(l[30:38]), float(l[38:46]), float(l[46:54])])
I, J = P['I'], P['J']
ki, kj = sorted(I), sorted(J)
print(len(ki), len(kj), ki[0], ki[-1], kj[0], kj[-1])
mid = np.array([(I[ki[n]] + J[kj[len(kj)-1-n]]) / 2 for n in range(len(ki))])
def res(d, sub):
    d = d/np.linalg.norm(d)
    u = np.cross(d, [1,0,0]); u/=np.linalg.norm(u); v=np.cross(d,u)
    x = sub@u; y = sub@v
    A = np.c_[2*x, 2*y, np.ones_like(x)]; b = x*x+y*y
    cx, cy, k = np.linalg.lstsq(A, b, rcond=None)[0]
    r = np.hypot(x-cx, y-cy)
    return r.std(), r.mean(), x-cx, y-cy, sub@d
core = mid[9:-9]
best = None
import itertools
rng = np.random.default_rng(1)
for _ in range(3000):
    d = rng.normal(size=3); d/=np.linalg.norm(d)
    s = res(d, core)[0]
    if best is None or s < best[0]: best = (s, d)
s, d = best
step = 0.1
while step > 1e-4:
    imp = False
    for _ in range(60):
        e = d + step*rng.normal(size=3); e/=np.linalg.norm(e)
        s2 = res(e, core)[0]
        if s2 < s: s, d, imp = s2, e, True
    if not imp: step /= 2
for name, sub in (('all', mid), ('central129', mid[9:-9])):
    _, rm, x, y, z = res(d, mid)
    if name == 'central129': x, y, z = x[9:-9], y[9:-9], z[9:-9]
    th = np.unwrap(np.arctan2(y, x))
    turns = abs(th[-1]-th[0])/(2*math.pi)
    print(name, 'n', len(x), 'turns %.3f' % turns, 'radius %.1f A' % np.hypot(x,y).mean(), 'rise %.1f A' % abs(z[-1]-z[0]))
