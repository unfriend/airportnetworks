"""The branch outside the breakfast table's window: a limb with its shoots, each leaf on its own stalk, grown by rule and pictured in Blender's Cycles against the low sun (notes/table.md).
usage: TABLE_WORK=<folder> <python with bpy> table_tree.py [samples]      writes <folder>/tree.npy (768 x 768 x 2: how much is covered; how bright with the sun behind it), treeb.npy (256, for close to, when the eye is on the window)
The picture stands upright at z = TREE[3], TREE[2] units square from its upper left corner (TREE[0], TREE[1]) on (table_kit.py)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, mathutils
from table_kit import *
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 96
r = np.random.default_rng(17); V, F, C, n_ = [], [], [], 0
def put(v, f, c):
    global n_
    V.append(v); F.append(f + n_); C.append(np.broadcast_to(c, v.shape)); n_ += len(v)
def grid(n, m): i = np.arange(n * m).reshape(n, m); a, b, c, d = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel(); return np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)])
def tube(P, R, col, k=8):   # a twig along P, as thick as R says
    P = np.asarray(P, float); t = norm(np.gradient(P, axis=0)); u = norm(np.cross(t, [.13, .21, 1.])); w = np.cross(t, u); a = np.linspace(0, TAU, k); q = P[:, None] + (np.cos(a)[None, :, None] * u[:, None] + np.sin(a)[None, :, None] * w[:, None]) * np.asarray(R)[:, None, None]; put(q.reshape(-1, 3), grid(len(P), k), np.asarray(col))
TAU = 2 * np.pi; BARK, STALK = lin('#4a3d30'), lin('#7a7a3a'); GREENS = [lin(h) for h in ('#5f7a2c', '#4f6b2a', '#6d7f2e', '#7f8a30', '#a08a2c', '#8a5a22')]; ODDS = [.32, .28, .18, .12, .07, .03]
def leaf(at, way, up, L, seed):   # from the end of its stalk along `way`, its face towards `up`: folded along its middle, bent back at the tip, its edge toothed and a little wavy
    q = np.random.default_rng(seed); n, m = 27, 11; s, x = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij'); wide = L * q.uniform(.25, .34); w = wide * np.sin(np.pi * np.clip(s, 0, 1) ** q.uniform(.74, .92)) ** .82 * (1 - .22 * s ** 6) + .0004; w = w * (1 + .05 * np.abs(((s * 15 + .3 * np.abs(x)) % 1) - .5) * (np.abs(x) > .95))
    t = norm(np.asarray(way, float)); nrm = norm(np.asarray(up, float) - t * np.dot(up, t)); sd = np.cross(t, nrm); bend, fold, twist = q.uniform(.15, 1.25), np.radians(q.uniform(8, 48)), q.normal(0, .35); a = bend * np.clip(s - .1, 0, 1) ** 1.6; ds = L / (n - 1); f1, f2 = np.cumsum(np.cos(a[:, 0])) * ds - ds, -np.cumsum(np.sin(a[:, 0])) * ds
    ax = np.abs(x) * w; lift = ax * np.sin(fold) + .035 * L * np.sin(s * q.uniform(9, 15) + 3 * x + seed) * np.abs(x) ** 2 * np.sin(np.pi * s); ca, sa = np.cos(twist * s), np.sin(twist * s); across = np.sign(x) * ax * np.cos(fold); y1, z1 = across * ca - lift * sa, across * sa + lift * ca; nn = nrm[None, None] * np.cos(a)[..., None] + t * np.sin(a)[..., None]
    P = at + t * f1[:, None, None] + nrm * f2[:, None, None] + sd * y1[..., None] + nn * z1[..., None]; base = GREENS[q.choice(6, p=ODDS)] * q.uniform(.75, 1.25); vein = np.exp(-(np.abs(x) * w / (.012 * L)) ** 2) * .5 + .16 * (np.abs((s * 9 - np.abs(x) * 1.2) % 1 - .5) > .40); c = base * (1 + vein)[..., None]; c = mix(c, lin('#7d5a20'), (.55 * ss(.80, 1.05, np.abs(x) + .5 * s * q.uniform(.4, 1.1)) * (q.random() < .5))[..., None]); put(P.reshape(-1, 3), grid(n, m), c.reshape(-1, 3))
def shoot(P, R0, R1, gap, first, big, depth, side0=1):
    """A twig along P with a leaf at every joint, by turns left and right of it (and shoots of its own)."""
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; at = lambda d: np.array([np.interp(d, L, P[:, k]) for k in range(3)]); rad = np.interp(L, [0, L[-1]], [R0, R1]) * (1 + .10 * np.sin(L * 60)); d = first; side = side0; joints = []
    while d < L[-1]: joints.append((d, side)); side = -side; d += gap * r.uniform(.72, 1.35) * (1 - .35 * d / L[-1])
    for j, _ in joints: rad = rad + .28 * np.interp(L, [0, L[-1]], [R0, R1]) * np.exp(-((L - j) / .006) ** 2)
    tube(P, rad, BARK * r.uniform(.8, 1.2)); joints.append((L[-1], 0))
    for j, sd in joints:
        p = at(j); t = norm(at(min(j + .01, L[-1])) - at(max(j - .01, 0))); out = norm(np.cross(t, [0, .25, 1.])) * (sd or .15); f = j / L[-1]; way = norm(t * r.uniform(.35, .9) + out * r.uniform(.6, 1.) + np.array([0, r.uniform(-.75, .15), r.uniform(-.55, .55)]))
        if depth and sd and .06 < f < .93 and r.random() < .82: yield p, way, f, sd
        if r.random() < (.80 if depth == 0 else .30 * (f > .3)) * (1 if sd else 1):   # (some have fallen already)
            size = big * r.uniform(.62, 1.12) * (.62 + .55 * np.sin(np.pi * min(1, .25 + .75 * f) ** 1.2)); st = size * r.uniform(.22, .36); bow = np.array([0, -.35 * st, 0]); s = np.linspace(0, 1, 7)[:, None]; Q = p + way * st * s + bow * s ** 2; tube(Q, np.interp(s[:, 0], [0, .15, 1], [.0042, .0024, .0019]), STALK * r.uniform(.7, 1.3), 6)
            go = norm(way * st + 2 * bow + np.array([0, r.uniform(-.8, .1) * st, 0])); up = norm(np.array([r.normal(0, .55), 1., r.normal(.25, .75)])); leaf(Q[-1], go, up, size, int(r.integers(1 << 30)))
def curve(p, way, L, droop, n=26):   # a shoot from p: it sets out along `way`, bends under its leaves, each joint a little kink
    s = np.linspace(0, 1, n)[:, None]; w = norm(np.asarray(way, float)); k = np.cumsum(np.r_[0, r.normal(0, .010, n - 1)])[:, None] * L; k2 = np.cumsum(np.r_[0, r.normal(0, .010, n - 1)])[:, None] * L; return p + w * L * s + np.array([0, -droop * L, 0]) * s ** 2 + np.array([0, .10 * L, 0]) * np.sin(np.pi * s) + k * np.array([.3, 1, 0]) * 3 + k2 * np.array([0, 0, 1.]) * 3
Z = TREE[3]
def limb(K, R0, R1, big, gap, long_):
    P = even(spline(np.array(K, float), np.linspace(0, 1, 160)), 90); P = P + np.cumsum(r.normal(0, .0016, P.shape), 0); subs = list(shoot(P, R0, R1, gap, .10, big * .9, 1))
    for p, way, f, sd in subs:
        L = long_ * (1 - .55 * f) * r.uniform(.55, 1.15); S = curve(p, norm(way * [1, 1, .8] + norm(P[-1] - P[0]) * .7), L, r.uniform(.05, .55)); R = np.interp(f, [0, 1], [R0, R1]) * .42
        for q, w2, f2, s2 in shoot(S, max(R, .0042), .0022, .085, .05, big, 1 if L > .42 else 0):
            if r.random() < .45: list(shoot(curve(q, norm(w2 + norm(S[-1] - S[0]) * .8), L * r.uniform(.25, .45), r.uniform(.1, .5), 14), .0034, .0018, .075, .03, big * .9, 0))
limb([(.95, 1.02, Z - .1), (.42, .93, Z), (-.05, .82, Z + .1), (-.42, .78, Z + .05), (-.76, .66, Z - .05), (-1.02, .44, Z)], .021, .0045, .150, .15, .62)
limb([(.95, .30, Z - .35), (.55, .34, Z - .3), (.20, .24, Z - .25), (-.12, .02, Z - .2), (-.30, -.24, Z - .2)], .012, .0032, .140, .13, .42)
# ---------------------------------------------------------------- the picture
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('TABLE_THREADS') or 2); cy.samples = SPP; cy.use_denoising = False; cy.max_bounces = 6; cy.sample_clamp_indirect = 4
Vv, Ff, Cc = np.concatenate(V), np.concatenate(F), np.concatenate(C); m = bpy.data.meshes.new('tree'); n = len(Ff); m.vertices.add(len(Vv)); m.vertices.foreach_set('co', Vv.astype(np.float32).ravel()); m.loops.add(3 * n); m.loops.foreach_set('vertex_index', Ff.astype(np.int32).ravel()); m.polygons.add(n); m.polygons.foreach_set('loop_start', np.arange(0, 3 * n, 3, dtype=np.int32)); m.polygons.foreach_set('use_smooth', np.ones(n, bool)); m.update(calc_edges=True); a = m.color_attributes.new('C', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([np.clip(Cc, 0, 1), np.ones((len(Cc), 1))], 1).astype(np.float32).ravel()); o = bpy.data.objects.new('tree', m); sc.collection.objects.link(o)
mt = bpy.data.materials.new('leaf'); mt.use_nodes = True; t = mt.node_tree; t.nodes.clear(); out = t.nodes.new('ShaderNodeOutputMaterial'); c = t.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'C'; b = t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .45; t.links.new(c.outputs[0], b.inputs['Base Color']); g = t.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value = .62; t.links.new(c.outputs[0], g.inputs[0]); tr = t.nodes.new('ShaderNodeBsdfTranslucent'); t.links.new(g.outputs[0], tr.inputs[0]); mx = t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .55; t.links.new(b.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0]); m.materials.append(mt)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .32, .38, 1)
z = norm(np.array([np.tan(np.radians(VSUN[0] - 9)), np.tan(np.radians(14.)), -1.])); x = norm(np.cross([0, 1., 0], z)); y = np.cross(z, x); l = bpy.data.lights.new('sun', 'SUN'); l.energy = 5.; l.angle = np.radians(3); so = bpy.data.objects.new('sun', l); sc.collection.objects.link(so); so.matrix_world = mathutils.Matrix([[x[0], y[0], z[0], 0], [x[1], y[1], z[1], 0], [x[2], y[2], z[2], 0], [0, 0, 0, 1]])
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = TREE[2]; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); co.location = (TREE[0] + TREE[2] / 2, TREE[1] - TREE[2] / 2, Z + 6); sc.camera = co; sc.render.resolution_x = sc.render.resolution_y = 1536; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Raw'; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; f = os.path.join(WORK, 'tree.exr'); sc.render.filepath = f; bpy.ops.render.render(write_still=True)
i = bpy.data.images.load(f); i.colorspace_settings.name = 'Non-Color'; q = np.empty(1536 * 1536 * 4, np.float32); i.pixels.foreach_get(q); q = q.reshape(1536, 1536, 4)[::-1]
def blur(a, s): k = np.arange(-int(3 * s) - 1, int(3 * s) + 2); g = np.exp(-.5 * (k / s) ** 2); g /= g.sum(); f = lambda p: np.apply_along_axis(lambda v: np.convolve(v, g, 'same'), 0, p); return f(f(a).T).T
al, lu = q[..., 3], (q[..., :3] @ np.array([.30, .55, .15])).astype(np.float32); print('leaves and twigs: triangles', n, 'covered', round(float(al.mean()), 3), 'light', np.round(np.percentile(lu[al > .9] / al[al > .9], [5, 50, 95, 99.5]), 3))
def small(sig, size): k = 1536 // size; A = np.clip(blur(al, sig), 0, 1); B = blur(lu, sig) / np.maximum(A, 1e-3); s = lambda p: p.reshape(size, k, size, k).mean((1, 3)); return np.stack([s(A), np.sqrt(np.clip(s(B * A) / np.maximum(s(A), 1e-3) / 1.2, 0, 1))], -1).astype(np.float32)
np.save(os.path.join(WORK, 'tree.npy'), small(2.2, 768)); np.save(os.path.join(WORK, 'treeb.npy'), small(9., 256))
