"""A small path tracer for the places round the wearer (place.py): what stands round a point, lit once and for all, as a picture of every
direction. Triangles (numba, Embree); plain, leaf-like (light through a thin skin) and polished surfaces; oblong lights with a
coarse picture of their own; a thin haze lit by them. Offline only: nothing here goes into the app.

  L, D, N, A = render(V, F, NV, C, UV, mat, mats, tex, lights, ...)     light, distance, normal, own colour, of every direction
  L = smooth(L, D, N, A)                                                the grain taken out, edges kept
"""
import math
import numpy as np
from numba import njit, prange

WARP = .6   # (the front has 1.6 times the points of an even picture, the back .4: sets/place.js reads it the same way)


def dirs(w, h):
    """the direction of every pixel (y up, the front -z), and the solid angle's share"""
    u = (np.arange(w) + .5) / w * 2 * np.pi - np.pi
    a = u.copy()
    for _ in range(40):
        a -= (a + WARP * np.sin(a) - u) / (1 + WARP * np.cos(a))
    e = np.pi / 2 - (np.arange(h) + .5) / h * np.pi
    A, E = np.meshgrid(a, e)
    return np.stack([np.sin(A) * np.cos(E), np.sin(E), -np.cos(A) * np.cos(E)], -1).astype(np.float32), (np.cos(E) / (1 + WARP * np.cos(A)))


def _embree():
    """Embree (Intel's ray caster), as the package embreex brings it: called straight from the compiled loops"""
    import ctypes, glob, os, embreex
    c = ctypes.CDLL(glob.glob(os.path.join(os.path.dirname(os.path.dirname(embreex.__file__)), 'embreex.libs', 'libembree*'))[0]); p, z, i, u = ctypes.c_void_p, ctypes.c_size_t, ctypes.c_int, ctypes.c_uint
    for n, r, a in (('rtcNewDevice', p, [ctypes.c_char_p]), ('rtcNewScene', p, [p]), ('rtcNewGeometry', p, [p, i]), ('rtcSetSharedGeometryBuffer', None, [p, i, u, i, p, z, z, z]), ('rtcCommitGeometry', None, [p]), ('rtcCommitScene', None, [p]), ('rtcAttachGeometry', u, [p, p]), ('rtcIntersect1', None, [z, z, z]), ('rtcOccluded1', None, [z, z, z])): f = getattr(c, n); f.restype = r; f.argtypes = a
    return c
E = _embree(); NEAR, ANY, KEEP = E.rtcIntersect1, E.rtcOccluded1, []


def tree(V, F):
    d = E.rtcNewDevice(b'threads=4'); s = E.rtcNewScene(d); g = E.rtcNewGeometry(d, 0); v = np.concatenate([V, np.zeros((1, 3))]).astype(np.float32); f = F.astype(np.uint32); KEEP.append((v, f))
    E.rtcSetSharedGeometryBuffer(g, 1, 0, 0x9003, v.ctypes.data, 0, 12, len(V)); E.rtcSetSharedGeometryBuffer(g, 0, 0, 0x5003, f.ctypes.data, 0, 12, len(f)); E.rtcCommitGeometry(g); E.rtcAttachGeometry(s, g); E.rtcCommitScene(s)
    return s


@njit(cache=False, fastmath=True)
def _ray(q, iq, ox, oy, oz, dx, dy, dz, tmax):
    q[0] = ox; q[1] = oy; q[2] = oz; q[3] = 1e-4; q[4] = dx; q[5] = dy; q[6] = dz; q[7] = 0; q[8] = tmax; iq[9] = 0xffffffff; iq[10] = 0; iq[11] = 0; iq[17] = 0xffffffff; iq[18] = 0xffffffff; iq[19] = 0xffffffff


@njit(cache=False, fastmath=True)
def _hit(S, q, iq, ox, oy, oz, dx, dy, dz, tmax, any_):
    """distance, triangle (-1: none), and where on it"""
    _ray(q, iq, ox, oy, oz, dx, dy, dz, tmax)
    if any_:
        ANY(S, q.ctypes.data, 0); return tmax, (0 if q[8] < 0 else -1), 0., 0.
    NEAR(S, q.ctypes.data, 0); return float(q[8]), (int(iq[17]) if iq[18] != 0xffffffff else -1), float(q[15]), float(q[16])


@njit(cache=True, fastmath=True)
def _tex(tex, k, u, v):
    h, w = tex.shape[1], tex.shape[2]; x = min(max(u, 0.), 1.) * (w - 1.001); y = min(max(v, 0.), 1.) * (h - 1.001); i, j = int(x), int(y); a, b = x - i, y - j
    return (tex[k, j, i] * (1 - a) + tex[k, j, i + 1] * a) * (1 - b) + (tex[k, j + 1, i] * (1 - a) + tex[k, j + 1, i + 1] * a) * b


# lights: [corner 3, e1 3, e2 3, first colour cell, cells across, cells down, two-sided, share]; cells: rgb
@njit(cache=False, fastmath=True)
def _sun(S, qq, iq, lights, cells, px, py, pz, nx, ny, nz, leaf, out, haze):
    """light straight from one of the lights: out[0..2] on this side, out[3..5] through; haze: a grain of dust, lit from anywhere"""
    out[:] = 0
    r = np.random.random(); k = 0
    while k < len(lights) - 1 and r > lights[k, 13]: r -= lights[k, 13]; k += 1
    l = lights[k]; a, b = np.random.random(), np.random.random()
    qx, qy, qz = l[0] + a * l[3] + b * l[6] - px, l[1] + a * l[4] + b * l[7] - py, l[2] + a * l[5] + b * l[8] - pz
    d2 = qx * qx + qy * qy + qz * qz; d = math.sqrt(d2); qx /= d; qy /= d; qz /= d
    mx, my, mz = l[4] * l[8] - l[5] * l[7], l[5] * l[6] - l[3] * l[8], l[3] * l[7] - l[4] * l[6]; area = math.sqrt(mx * mx + my * my + mz * mz)
    cl = -(mx * qx + my * qy + mz * qz) / area
    if cl < 0:
        if l[12] < .5: return
        cl = -cl
    cn = nx * qx + ny * qy + nz * qz
    if haze: cn = .25
    elif cn < 0 and not leaf: return
    if d < 2e-3: return
    t, f, _, _ = _hit(S, qq, iq, px + qx * 1e-3, py + qy * 1e-3, pz + qz * 1e-3, qx, qy, qz, d - 3e-3, True)
    if f >= 0: return
    c = int(l[9]) + int(b * .9999 * l[11]) * int(l[10]) + int(a * .9999 * l[10]); g = abs(cn) * cl * area / (max(d2, .04) * math.pi * l[13])
    o = 0 if cn >= 0 else 3
    out[o] = cells[c, 0] * g; out[o + 1] = cells[c, 1] * g; out[o + 2] = cells[c, 2] * g


@njit(cache=True, fastmath=True)
def _round(nx, ny, nz):
    a = 6.2831853 * np.random.random(); z = 2 * np.random.random() - 1; r = math.sqrt(max(0., 1 - z * z)); x, y, z = nx + r * math.cos(a), ny + r * math.sin(a), nz + z; l = math.sqrt(x * x + y * y + z * z) + 1e-9
    return x / l, y / l, z / l


@njit(parallel=True, cache=False, fastmath=True)
def _render(W, eye, S, TN, tm, tc, tuv, tth, kind, col, tau, emi, rough, tid, tdark, tex, lights, cells, haze, hcol, amb, spp, bounces, seed, most):
    h, w = W.shape[:2]; L = np.zeros((h, w, 3), np.float32); D = np.zeros((h, w), np.float32); N = np.zeros((h, w, 3), np.float32); A = np.zeros((h, w, 3), np.float32)
    for j in prange(h):
        s6 = np.empty(6); np.random.seed(j * 7919 + 13 + seed * 104729); buf = np.zeros(48, np.float32); qq = buf[((64 - buf.ctypes.data % 64) % 64) // 4:]; iq = qq.view(np.uint32)
        for i in range(w):
            for s in range(spp):
                fi = min(max(i + np.random.random() - .5, 0.), w - 1.001); fj = min(max(j + np.random.random() - .5, 0.), h - 1.001); i0, j0 = int(fi), int(fj); a, b = fi - i0, fj - j0
                dx = (W[j0, i0, 0] * (1 - a) + W[j0, i0 + 1, 0] * a) * (1 - b) + (W[j0 + 1, i0, 0] * (1 - a) + W[j0 + 1, i0 + 1, 0] * a) * b
                dy = (W[j0, i0, 1] * (1 - a) + W[j0, i0 + 1, 1] * a) * (1 - b) + (W[j0 + 1, i0, 1] * (1 - a) + W[j0 + 1, i0 + 1, 1] * a) * b
                dz = (W[j0, i0, 2] * (1 - a) + W[j0, i0 + 1, 2] * a) * (1 - b) + (W[j0 + 1, i0, 2] * (1 - a) + W[j0 + 1, i0 + 1, 2] * a) * b
                l = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12; dx /= l; dy /= l; dz /= l
                ox, oy, oz = eye; r0 = r1 = r2 = 1.; c0 = c1 = c2 = 0.; shiny = True
                for q in range(bounces + 1):
                    t, f, u, v = _hit(S, qq, iq, ox, oy, oz, dx, dy, dz, 1e9, False)
                    far = t if f >= 0 else 40.
                    if haze > 0 and q == 0:
                        x = np.random.random() * min(far, 16.); p = min(far, 16.) * haze * math.exp(-x * haze)
                        _sun(S, qq, iq, lights, cells, ox + dx * x, oy + dy * x, oz + dz * x, 0., 0., 0., True, s6, True); c0 += p * s6[0] * hcol[0]; c1 += p * s6[1] * hcol[1]; c2 += p * s6[2] * hcol[2]
                        g = math.exp(-far * haze); r0 *= g; r1 *= g; r2 *= g
                    if f < 0:
                        c0 += r0 * amb[0]; c1 += r1 * amb[1]; c2 += r2 * amb[2]
                        if q == 0: D[j, i] += far
                        break
                    m = tm[f]; b0 = 1 - u - v; nx = TN[f, 0] * b0 + TN[f, 3] * u + TN[f, 6] * v; ny = TN[f, 1] * b0 + TN[f, 4] * u + TN[f, 7] * v; nz = TN[f, 2] * b0 + TN[f, 5] * u + TN[f, 8] * v; l = math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-12; nx /= l; ny /= l; nz /= l
                    if nx * dx + ny * dy + nz * dz > 0: nx, ny, nz = -nx, -ny, -nz
                    k = tc[f]; a0 = col[m, 0] * (k[0] * b0 + k[3] * u + k[6] * v); a1 = col[m, 1] * (k[1] * b0 + k[4] * u + k[7] * v); a2 = col[m, 2] * (k[2] * b0 + k[5] * u + k[8] * v); g0, g1, g2 = tau[m, 0], tau[m, 1], tau[m, 2]
                    if kind[m] == 3: z0 = tth[f, 0] * b0 + tth[f, 1] * u + tth[f, 2] * v; g0 *= math.exp(-.55 * z0); g1 *= math.exp(-1.35 * z0); g2 *= math.exp(-1.45 * z0)   # (thicker here, thinner there: deep red to cream)
                    if tid[m] >= 0:
                        z = tuv[f]; y = _tex(tex, tid[m], z[0] * b0 + z[2] * u + z[4] * v, z[1] * b0 + z[3] * u + z[5] * v); a0 *= math.exp(-y * tdark[m, 0]); a1 *= math.exp(-y * tdark[m, 1]); a2 *= math.exp(-y * tdark[m, 2]); g0 *= math.exp(-1.5 * y * tdark[m, 0]); g1 *= math.exp(-1.5 * y * tdark[m, 1]); g2 *= math.exp(-1.5 * y * tdark[m, 2])
                    if q == 0:
                        D[j, i] += t; N[j, i, 0] += nx; N[j, i, 1] += ny; N[j, i, 2] += nz; A[j, i, 0] += a0; A[j, i, 1] += a1; A[j, i, 2] += a2
                    if shiny: c0 += r0 * emi[m, 0]; c1 += r1 * emi[m, 1]; c2 += r2 * emi[m, 2]
                    px, py, pz = ox + dx * t, oy + dy * t, oz + dz * t; shiny = False
                    if kind[m] >= 2:   # a polished top over a plain ground (3: over a leaf-like one, a wet thin skin)
                        cs = -(nx * dx + ny * dy + nz * dz); fr = .04 + .96 * (1 - min(max(cs, 0.), 1.)) ** 5
                        if np.random.random() < fr * (1.0 if rough[m] < .5 else .5) + .10:
                            wgt = fr / (fr * (1.0 if rough[m] < .5 else .5) + .10); e = rough[m]; hx, hy, hz = _round(nx, ny, nz); hx, hy, hz = nx + (hx - nx) * e, ny + (hy - ny) * e, nz + (hz - nz) * e; l = math.sqrt(hx * hx + hy * hy + hz * hz); hx /= l; hy /= l; hz /= l
                            z = 2 * (dx * hx + dy * hy + dz * hz); dx -= z * hx; dy -= z * hy; dz -= z * hz; r0 *= wgt; r1 *= wgt; r2 *= wgt; ox, oy, oz = px + nx * 1e-3, py + ny * 1e-3, pz + nz * 1e-3; shiny = True
                            if dx * nx + dy * ny + dz * nz <= 0: break
                            # (the light a mirror would show is not a thing the rays can meet: it is laid in here)
                            for li in range(len(lights)):
                                lt = lights[li]; mx, my, mz = lt[4] * lt[8] - lt[5] * lt[7], lt[5] * lt[6] - lt[3] * lt[8], lt[3] * lt[7] - lt[4] * lt[6]; de = mx * dx + my * dy + mz * dz
                                if abs(de) < 1e-9 or (de > 0 and lt[12] < .5): continue
                                tt = (mx * (lt[0] - ox) + my * (lt[1] - oy) + mz * (lt[2] - oz)) / de
                                if tt < 1e-3: continue
                                wx, wy, wz = ox + dx * tt - lt[0], oy + dy * tt - lt[1], oz + dz * tt - lt[2]; ua = (wx * lt[3] + wy * lt[4] + wz * lt[5]) / (lt[3] ** 2 + lt[4] ** 2 + lt[5] ** 2); va = (wx * lt[6] + wy * lt[7] + wz * lt[8]) / (lt[6] ** 2 + lt[7] ** 2 + lt[8] ** 2)
                                if ua < 0 or ua >= 1 or va < 0 or va >= 1: continue
                                _, ff, _, _ = _hit(S, qq, iq, ox, oy, oz, dx, dy, dz, tt - 1e-3, True)
                                if ff >= 0: continue
                                ci = int(lt[9]) + int(va * lt[11]) * int(lt[10]) + int(ua * lt[10]); c0 += r0 * cells[ci, 0]; c1 += r1 * cells[ci, 1]; c2 += r2 * cells[ci, 2]
                            continue
                        r0 *= (1 - fr) / (1 - fr * (1.0 if rough[m] < .5 else .5) - .10); r1 *= (1 - fr) / (1 - fr * (1.0 if rough[m] < .5 else .5) - .10); r2 *= (1 - fr) / (1 - fr * (1.0 if rough[m] < .5 else .5) - .10)
                    leaf = kind[m] == 1 or kind[m] == 3
                    _sun(S, qq, iq, lights, cells, px + nx * 1e-3, py + ny * 1e-3, pz + nz * 1e-3, nx, ny, nz, leaf, s6, False)
                    c0 += r0 * (a0 * s6[0] + g0 * s6[3]); c1 += r1 * (a1 * s6[1] + g1 * s6[4]); c2 += r2 * (a2 * s6[2] + g2 * s6[5])
                    if q == bounces: break
                    if leaf:
                        pr = (a0 + a1 + a2) / (a0 + a1 + a2 + g0 + g1 + g2 + 1e-9)
                        if np.random.random() < pr: r0 *= a0 / pr; r1 *= a1 / pr; r2 *= a2 / pr
                        else: r0 *= g0 / (1 - pr); r1 *= g1 / (1 - pr); r2 *= g2 / (1 - pr); nx, ny, nz = -nx, -ny, -nz
                    else: r0 *= a0; r1 *= a1; r2 *= a2
                    dx, dy, dz = _round(nx, ny, nz); ox, oy, oz = px + nx * 1e-3, py + ny * 1e-3, pz + nz * 1e-3
                top = max(c0, c1, c2); cap = 1. if top < most else most / top   # (a lone spark is held down)
                L[j, i, 0] += c0 * cap; L[j, i, 1] += c1 * cap; L[j, i, 2] += c2 * cap
            for z in range(3): L[j, i, z] /= spp; N[j, i, z] /= spp; A[j, i, z] /= spp
            D[j, i] /= spp
    return L, D, N, A


def render(V, F, NV, C, UV, mat, mats, tex, lights, haze=0., hcol=(1, 1, 1), amb=(0, 0, 0), w=512, h=256, spp=16, bounces=3, seed=0, eye=(0., 0., 0.), most=6., thick=None):
    """mats: [{ kind, col, tau, emi, rough, tex, dark }]; lights: [{ at, a, b, cells (rows of rgb), both }]"""
    S = tree(V, F); TN = NV[F].reshape(-1, 9).astype(np.float64); tc = C[F].reshape(-1, 9).astype(np.float64); tuv = UV[F].reshape(-1, 6).astype(np.float64)
    g = lambda k, d: np.array([m.get(k, d) for m in mats], np.float64)
    ls, cs, n, power = [], [], 0, []
    for l in lights:
        c = np.array(l['cells'], np.float64); c = c.reshape((1,) * (3 - c.ndim) + c.shape); ls.append([*l['at'], *l['a'], *l['b'], n, c.shape[1], c.shape[0], 1. if l.get('both') else 0., 0.]); cs.append(c.reshape(-1, 3)); n += c.shape[0] * c.shape[1]
        power.append(c.mean() * np.linalg.norm(np.cross(l['a'], l['b'])) * l.get('share', 1.))
    ls = np.array(ls, np.float64); ls[:, 13] = np.array(power) / sum(power)
    W, _ = dirs(w, h)
    return _render(W.astype(np.float64), tuple(map(float, eye)), S, TN, mat.astype(np.int64), tc, tuv, (np.zeros(len(V)) if thick is None else thick)[F].astype(np.float32), g('kind', 0).astype(np.int64), g('col', (.5, .5, .5)), g('tau', (0, 0, 0)), g('emi', (0, 0, 0)), g('rough', .5), g('tex', -1).astype(np.int64), g('dark', (0, 0, 0)), tex, ls, np.concatenate(cs), haze, tuple(map(float, hcol)), tuple(map(float, amb)), spp, bounces, seed, float(most))


@njit(parallel=True, cache=True, fastmath=True)
def _wave(L, D, N, G, step, ks):
    h, w = L.shape[:2]; O = np.empty_like(L); kern = (1 / 16, 1 / 4, 3 / 8, 1 / 4, 1 / 16)
    for j in prange(h):
        for i in range(w):
            s0 = s1 = s2 = 0.; sw = 0.; lum = (L[j, i, 0] + L[j, i, 1] + L[j, i, 2]) / 3
            for b in range(-2, 3):
                y = min(max(j + b * step, 0), h - 1)
                for a in range(-2, 3):
                    x = (i + a * step) % w; e = abs(D[y, x] - D[j, i]) / (D[j, i] * .03 * (1 + step * .5) + 1e-6); n = N[y, x, 0] * N[j, i, 0] + N[y, x, 1] * N[j, i, 1] + N[y, x, 2] * N[j, i, 2]
                    l = (L[y, x, 0] + L[y, x, 1] + L[y, x, 2]) / 3; q = abs(l - lum) / (ks * math.sqrt(G[j, i]) + 1e-6)
                    k = kern[a + 2] * kern[b + 2] * math.exp(-e - q) * max(n, 0.) ** 24
                    s0 += k * L[y, x, 0]; s1 += k * L[y, x, 1]; s2 += k * L[y, x, 2]; sw += k
            if sw < 1e-6: O[j, i] = L[j, i]
            else: O[j, i, 0] = s0 / sw; O[j, i, 1] = s1 / sw; O[j, i, 2] = s2 / sw
    return O


def smooth(L, D, N, A, rounds=5, ks=2.5, own=True):
    """edge-keeping waves (Dammertz and others 2010) over the light alone, the surface's own colour taken out first"""
    from scipy.ndimage import uniform_filter
    m = L.mean(-1); f = np.sort(np.stack([np.roll(m, (j, i), (0, 1)) for j in (-1, 0, 1) for i in (-1, 0, 1)]), 0)[6] * 1.6 + 1e-4; L = L * np.minimum(1, f / np.maximum(m, 1e-9))[..., None]   # (lone sparks)
    a = np.maximum(A, .02) if own else np.ones_like(L); X = (L / a).astype(np.float32); N = N / np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-6)
    for r in range(rounds):
        l = X.mean(-1); m = uniform_filter(l, 7); v = np.maximum(uniform_filter(l * l, 7) - m * m, 0) + (.02 * m) ** 2
        X = _wave(X, D, N.astype(np.float32), v.astype(np.float32), 1 << r, ks / (1 + r))
    return X * a
