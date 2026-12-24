"""What the breakfast table's model scripts share (notes/table.md): where things stand, in the set's own units (1 = 40 cm; x right, y up, z towards you), and how a thing is described.
Plain numpy only: Blender's Python and the sculpting one both read it.

A thing is a list of patches. A patch is a function of (s, t), each 0 to 1: a place, a colour, a roughness. It is worked out twice over the same chart: finely (the light is baked on that) and coarsely
(what the headset draws), so a pore's shadow lands on the coarse mesh by itself."""
import os
import numpy as np

WORK = os.environ.get('TABLE_WORK') or '/tmp/table'
T = -.36                                          # the table's top
FLOOR = T - 1.875                                 # the boards it stands on: a table 75 cm high
# the window: glass plane's middle, turned by TH about y; u along the wall (right), v up, w into the room
TH = np.radians(20.); PW = np.array([-.70, .31, -.82]); UW = np.array([np.cos(TH), 0, -np.sin(TH)]); VW = np.array([0., 1, 0]); NW = np.array([np.sin(TH), 0, np.cos(TH)])
HW, HH = .33, .43                                 # half the frame's opening
BAR, STILE = .011, .034                           # half a glazing bar; the frame's stiles
WALL, SPLAY = .19, .085                           # how thick the wall is; how much wider the opening is on the inside
EL, AZ = np.radians(23.), np.array([.617, .787]); SUN = np.array([AZ[0] * np.cos(EL), -np.sin(EL), AZ[1] * np.cos(EL)]); SUN /= np.linalg.norm(SUN)   # the way the sun's light goes
# the other window, never seen: to the left of you, in front. (its light is why the near sides are not black, and the key light of the whole story comes from there)
FP = np.array([-1.75, 1.05, 1.35]); FN = np.array([.72, -.42, -.55]); FN /= np.linalg.norm(FN); FS = (.95, 1.25)
GR = ((.066, 0.), (.088, .262)); GWALL, GBASE, GWATER = .0055, .020, .185   # the glass: its outer radius below and above; how thick; how high the water stands
def win(u, v, w): u, v, w = np.broadcast_arrays(u, v, w); return PW + u[..., None] * UW + v[..., None] * VW + w[..., None] * NW

LEMON = np.array([-.465, T + .098, .215]); LAX = np.array([-.10, .16, 1.]); LAX /= np.linalg.norm(LAX)   # the lemon's middle and the way its cut end looks
PLATE = np.array([-.45, T, .235]); PLATE_R = .205
DISH = np.array([.062, T, .200]); DISH_R = .225   # (an 18 cm plate: two slices of bread lie within its rim)
GLASS = np.array([-.185, T, -.125])
CUP = np.array([.490, T, .075])
JUG = np.array([.215, T, -.215])
STICK = np.array([.735, T, -.245]); WICK = STICK + np.array([.004, .335, .002])   # the wick's tip

def lin(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) if isinstance(h, str) else np.asarray(h, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def norm(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t):   # t: a number a place, or already one for each colour
    t = np.asarray(t); t = t if t.ndim == 0 or t.shape[-1] in (1, 3) or np.ndim(a) == 0 else t[..., None]; return a + (np.asarray(b) - a) * t
def frame(z, up=(0, 1, 0)): z = norm(np.asarray(z, float)); x = norm(np.cross(up, z)); return x, np.cross(z, x), z
def rot(v, ax, a): ax = norm(np.asarray(ax, float)); return v * np.cos(a) + np.cross(ax, v) * np.sin(a) + ax * (v @ ax)[..., None] * (1 - np.cos(a))
def spline(P, x):
    """A Catmull-Rom curve through P, at x (0 to 1, even in the points)."""
    P = np.asarray(P, float); n = len(P) - 1; x = np.clip(np.asarray(x, float), 0, 1) * n; i = np.minimum(x.astype(int), n - 1); f = (x - i)[..., None]; g = lambda k: P[np.clip(i + k, 0, n)]; a, b, c, d = g(-1), g(0), g(1), g(2)
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - 3 * c + d - a) * f ** 3)
def even(P, n):
    """The same line in n even steps."""
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return np.stack([np.interp(np.linspace(0, L[-1], n), L, P[:, k]) for k in range(P.shape[1])], 1)

class Patch:
    """pos(S, T, fine) -> places; col(S, T, P) -> linear colour; rough: a number or a function; chart: its size in the light map (pixels of 2048); hi, lo: how many steps along s and t (lo may be lists of places).
    uv(S, T) -> its own place in the chart (else S, T); inv(u, v) -> S, T, there (for a chart that is not s, t: what is painted in the picture is worked out a pixel at a time); wrap: s closes; flip: the other side is out;
    paint: how much finer than the light map its colour picture is (0: colours at the corners only); metal, coat, thin; grain: (tile, tiles a unit, bump, colour)"""
    def __init__(s, name, pos, chart, hi, lo, col, **k):
        s.name, s.pos, s.chart, s.hi, s.lo, s.col = name, pos, chart, hi, lo, col; s.rough = k.get('rough', .5); s.uv = k.get('uv'); s.inv = k.get('inv'); s.wrap = k.get('wrap', False); s.flip = k.get('flip', False); s.paint = k.get('paint', 0); s.metal = k.get('metal', 0.); s.coat = k.get('coat', 0.); s.thin = k.get('thin', 0.)
        s.grain = k.get('grain', (0, 0, 0, 0)); s.kind = k.get('kind', 0); s.shadow = k.get('shadow', True); s.drawn = k.get('drawn', True); s.keep = k.get('keep'); s.soft = k.get('soft', 0.); s.fade = k.get('fade'); s.glue = k.get('glue')
    def grid(s, which):
        q = s.hi if which == 'hi' else s.lo; k = [np.linspace(0, 1, a + 1) if np.ndim(a) == 0 else np.asarray(a, float) for a in q]; S, Tt = np.meshgrid(k[0], k[1], indexing='ij'); return S, Tt
    def normals(s, S, Tt, fine=False, e=1e-3):
        a0, a1 = (S - e, S + e) if s.wrap else (np.maximum(S - e, 0), np.minimum(S + e, 1)); b0, b1 = np.maximum(Tt - e, 0), np.minimum(Tt + e, 1)
        n = np.cross(s.pos(a1, Tt, fine) - s.pos(a0, Tt, fine), s.pos(S, b1, fine) - s.pos(S, b0, fine)); l = np.linalg.norm(n, axis=-1, keepdims=True)
        if (l < 1e-12).any():   # (a pole: the row next to it says)
            T2 = np.clip(Tt, .02, .98); m = np.cross(s.pos(a1, T2, fine) - s.pos(a0, T2, fine), s.pos(S, np.minimum(T2 + e, 1), fine) - s.pos(S, np.maximum(T2 - e, 0), fine)); n = np.where(l < 1e-12, m, n)
        return norm(n) * (-1 if s.flip else 1)
    def mesh(s, which):
        """V, N, F, UV (0 to 1 in the chart), C, R"""
        S, Tt = s.grid(which); fine = which == 'hi'; P = s.pos(S, Tt, fine); n, m = S.shape; idx = np.arange(n * m).reshape(n, m); a, b, c, d = idx[:-1, :-1].ravel(), idx[1:, :-1].ravel(), idx[1:, 1:].ravel(), idx[:-1, 1:].ravel()
        F = np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)]);
        if not s.flip: pass
        else: F = F[:, ::-1]
        V = P.reshape(-1, 3); N = s.normals(S, Tt).reshape(-1, 3); ar = np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1); F = F[ar > 1e-12]
        if s.keep is not None: k = s.keep(S, Tt, P).ravel(); F = F[k[F].any(1)]
        uv = np.stack(s.uv(S, Tt) if s.uv else (S, Tt), -1).reshape(-1, 2); C = np.broadcast_to(s.col(S, Tt, P), P.shape).reshape(-1, 3); R = np.broadcast_to(s.rough(S, Tt, P) if callable(s.rough) else s.rough, S.shape).ravel()
        return V, N, F, uv, C, R
# what is seen outside, as on a pane one unit in front of the eye: from left to right, from the top down; and where the sun stands when it is up (degrees to the right, degrees up), just over the far hills
VX, VY = (-.900, .676), (.445, -.540); VSUN = (-12.1, -.57)
TREE = (-2.30, 1.50, 3.0, -3.)                    # the picture of the branch near the house: its upper left corner, its size, how far out it stands
