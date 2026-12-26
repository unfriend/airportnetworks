"""Machined parts for the kit (kit.py): turned, cut and bent metal, each part with sharp edges where a real one has them.

A part is a kit Mesh with a colour (col: a metal's colour is what it mirrors, linear light), mem 1 for bare metal and 0 for
paint, plastic or stone, gloss 0 (sand-blasted) to 1 (polished), and room, the number of the group it belongs to.
Lengths are metres, y is up.
"""
import numpy as np, shapely, triangle
from shapely.geometry import Point, Polygon, box
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit as Q
Q.settings(simplify='edges', corners='numbers')   # (as data/*.bin were made: the story's reader knows no steps)
F = np.float32

# what each metal mirrors (linear), whether it is bare metal, how polished
METAL = {'gold': ((1.0, .695, .285), 1, .74), 'brass': ((.92, .72, .36), 1, .62), 'copper': ((.93, .50, .33), 1, .58), 'steel': ((.60, .585, .565), 1, .72), 'dull': ((.52, .50, .475), 1, .40),
         'alu': ((.84, .845, .85), 1, .46), 'silver': ((.93, .91, .87), 1, .62), 'black': ((.012, .012, .014), 0, .35), 'loom': ((.20, .075, .03), 0, .25), 'pcb': ((.70, .30, .17), 1, .50), 'white': ((.55, .54, .52), 0, .3)}
def dress(m, metal, room=0, gloss=None):
    c, k, g = METAL[metal]; return m.set(col=np.array(c, F), mem=k, gloss=g if gloss is None else gloss, room=room)

def rot(ax, a):
    c, s = np.cos(a), np.sin(a); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax], F)

def lathe(rows, sides=32, soft=(), flat=False):
    """Turned about y: rows of (r, y) from the bottom up on the outside; an edge between two rows is sharp unless its row is in `soft`.
    flat: every side its own (a hexagon)."""
    R = np.asarray(rows, float); pos, nrm, idx = [], [], []; n = 0; a = np.arange(sides + 1) * 2 * np.pi / sides; ca, sa = np.cos(a), np.sin(a)
    d = np.diff(R, axis=0); N = np.stack([d[:, 1], -d[:, 0]], 1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    for k in range(len(R) - 1):
        if np.linalg.norm(d[k]) < 1e-9: continue
        n0 = Q.norm(N[k - 1] + N[k]) if k in soft and k > 0 else N[k]; n1 = Q.norm(N[k] + N[k + 1]) if k + 1 in soft and k + 1 < len(N) else N[k]
        if flat:
            for j in range(sides):
                h = (a[j] + a[j + 1]) / 2; q = [(R[k], j), (R[k], j + 1), (R[k + 1], j + 1), (R[k + 1], j)]
                pos += [(r[0] * ca[i], r[1], r[0] * sa[i]) for r, i in q]; nrm += [(N[k][0] * np.cos(h), N[k][1], N[k][0] * np.sin(h))] * 4; idx += [(n, n + 2, n + 1), (n, n + 3, n + 2)]; n += 4
            continue
        for r, m in ((R[k], n0), (R[k + 1], n1)): pos += list(zip(r[0] * ca, np.full(sides + 1, r[1]), r[0] * sa)); nrm += list(zip(m[0] * ca, np.full(sides + 1, m[1]), m[0] * sa))
        j = np.arange(sides); w = sides + 1; idx += list(zip(n + j, n + w + j, n + j + 1)) + list(zip(n + j + 1, n + w + j, n + w + j + 1)); n += 2 * w
    m = Q.Mesh(np.array(pos), np.array(idx), np.array(nrm)); f = Q.norm(np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]])); bad = (f * m.nrm[m.idx].mean(1)).sum(1) < 0; m.idx[bad] = m.idx[bad][:, ::-1]
    ar = np.linalg.norm(np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]), axis=1); m.idx = m.idx[ar > 1e-12]; return m

def rod(r, y0, y1, sides=16, bev=.0006): return lathe([(0, y0), (r - bev, y0), (r, y0 + bev), (r, y1 - bev), (r - bev, y1), (0, y1)], sides)

def _cap(poly, area, y, up):
    V, S, H = [], [], []; n = 0
    for q, ring in enumerate([poly.exterior, *poly.interiors]):
        c = np.array(ring.coords)[:-1]; k = len(c); V.append(c); S.append(np.stack([np.arange(k), (np.arange(k) + 1) % k], 1) + n); n += k
        if q: H.append(np.array(Polygon(ring).representative_point().coords[0]))
    d = dict(vertices=np.concatenate(V) * 100, segments=np.concatenate(S))   # (in centimetres: it stumbles over very small numbers)
    if H: d['holes'] = np.array(H) * 100
    t = triangle.triangulate(d, f'pq20a{area * 1e4:.6f}' if area else 'p'); v = t['vertices'] / 100; i = t['triangles']; p = np.stack([v[:, 0], np.full(len(v), y), v[:, 1]], 1)
    f = np.cross(p[i[:, 1]] - p[i[:, 0]], p[i[:, 2]] - p[i[:, 0]])[:, 1]; bad = (f > 0) != up; i[bad] = i[bad][:, ::-1]; return Q.Mesh(p, i, np.broadcast_to([0, 1 if up else -1, 0], p.shape).copy())

def slab(poly, y0, y1, bev=.0008, area=None, small=.03):
    """A flat piece with the outline poly (x, z; shapely, holes too), its edges broken by bev (not those of holes shorter round than `small`)."""
    if poly.geom_type == 'MultiPolygon': return Q.join([slab(p, y0, y1, bev, area, small) for p in poly.geoms])
    tiny = [h for h in poly.interiors if h.length < small]; inner = Polygon(poly.exterior, [h for h in poly.interiors if h.length >= small]).buffer(-bev, join_style=2) if bev else poly; inner = Polygon(inner.exterior, [*inner.interiors, *tiny]) if bev else inner; ms = [_cap(inner, area, y1, True), _cap(inner, area, y0, False)]
    for q0, ring in enumerate([poly.exterior, *poly.interiors]):
        c = np.array(ring.coords)[:-1]; ccw = Polygon(ring).exterior.is_ccw; out = 1 if (q0 == 0) == ccw else -1; k = len(c); e = np.roll(c, -1, 0) - c; L = np.linalg.norm(e, axis=1); keep = L > 1e-9; m = np.stack([e[:, 1], -e[:, 0]], 1) / np.maximum(L[:, None], 1e-12) * out
        prev = np.roll(m, 1, 0); smooth = (m * prev).sum(1) > .80; mj = Q.norm(m + prev); cosn = np.maximum((mj * m).sum(1), .3); ins = c - mj * (bev / cosn)[:, None]
        for (A, ya, B, yb, ny) in ((ins, y0, c, y0 + bev, -.7), (c, y0 + bev, c, y1 - bev, 0), (c, y1 - bev, ins, y1, .7)):
            edge = bev and (q0 == 0 or ring.length >= small)
            if not edge and ny: continue
            if not edge: A = B = c; ya, yb = y0, y1
            j = np.flatnonzero(keep); n = (j + 1) % k; na = np.where(smooth[j][:, None], mj[j], m[j]); nb = np.where(smooth[n][:, None], mj[n], m[j]); h = np.sqrt(1 - ny * ny) if ny else 1
            P = np.concatenate([np.stack([X[q][:, 0], np.full(len(j), y), X[q][:, 1]], 1) for X, y, q in ((A, ya, j), (A, ya, n), (B, yb, n), (B, yb, j))]); N = np.concatenate([np.stack([q[:, 0] * h, np.full(len(j), ny), q[:, 1] * h], 1) for q in (na, nb, nb, na)]); w = len(j); o = np.arange(w)
            i = np.concatenate([np.stack([o, o + w, o + 2 * w], 1), np.stack([o, o + 2 * w, o + 3 * w], 1)]); f = np.cross(P[i[:, 1]] - P[i[:, 0]], P[i[:, 2]] - P[i[:, 0]]); bad = (f * N[i].mean(1)).sum(1) < 0; i[bad] = i[bad][:, ::-1]; ms.append(Q.Mesh(P, i, N))
    return Q.join(ms)

def block(w, h, d, bev=.0008, r=.0015, area=None):
    """A block about 0,0,0: w along x, h along y, d along z."""
    return slab(box(-w / 2 + r, -d / 2 + r, w / 2 - r, d / 2 - r).buffer(r, 3), -h / 2, h / 2, bev, area)

def screw(r=.0034, h=.0034, sides=14):
    """A socket head cap screw, standing on y = 0."""
    s = r * .55; return Q.join([lathe([(r, 0), (r, h - .0004), (r - .0004, h), (s, h)], sides), lathe([(s, h), (s, h - .0020), (0, h - .0020)], 6, flat=True)])

def sma(sides=8):
    """A coax connector along y, its cable end at the top: foot, nut (hexagon), sleeve."""
    return Q.join([lathe([(.0031, 0), (.0031, .0030)], sides), lathe([(.0030, .0030), (.0042, .0034), (.0042, .0084), (.0022, .0088)], 6, flat=True), lathe([(.0021, .0086), (.0021, .0122), (.0009, .0126)], sides)])

def attenuator(sides=10):
    """An attenuator between two connectors, along y about 0: 26 mm long."""
    return Q.join([lathe([(.0009, -.0130), (.0029, -.0128), (.0029, -.0082)], 8), lathe([(.0028, -.0086), (.0043, -.0080), (.0043, .0025), (.0027, .0031)], sides), lathe([(.0027, .0030), (.0043, .0034), (.0043, .0094), (.0022, .0098)], 6, flat=True), lathe([(.0021, .0096), (.0021, .0126), (.0009, .0130)], 8)])

def copies(m, at, turn=None):
    """One mesh at many places: at n x 3, turn a list of 3 x 3 (or None)."""
    return Q.join([m.moved(np.eye(3) if turn is None else turn[i], p) for i, p in enumerate(at)])
