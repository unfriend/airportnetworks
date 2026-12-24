"""The breakfast table's light, in Blender's Cycles: pictures of how it should look, and the light itself baked over the light map's charts (notes/table.md).
usage: TABLE_WORK=<folder> <python with bpy> table_light.py look <out.png> <phase> az,el,dist,x,y,z [WxH] [samples]
                                                          table_light.py bake <phase> [samples] [size] [sky|sun]     writes <folder>/bake-<phase>.npy (rise: the sky's share and the bounced sun's, apart); TABLE_MORE=1, 2 ..: once more with other samples, the mean of all
phases: dawn (the sky before sunrise in both windows), candle, sun (the sun itself, no light sent on), rise (the bright sky at sunrise, and all the light that sun and sky send on)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, mathutils
from table_kit import *
A = sys.argv[1:]; hi = np.load(os.path.join(WORK, 'hi.npz')); info = json.load(open(os.path.join(WORK, 'info.json'))); parts = info['parts']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('TABLE_THREADS') or 2)
cy.use_denoising = True; cy.max_bounces = 8; cy.diffuse_bounces = 5; cy.glossy_bounces = 4; cy.transmission_bounces = 8; cy.sample_clamp_indirect = 4; cy.caustics_reflective = False; cy.caustics_refractive = False
w_ = bpy.data.worlds.new('w'); sc.world = w_; w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
def link(o): sc.collection.objects.link(o); return o
def mesh(name, V, F, U=None, C=None, mat=None):
    m = bpy.data.meshes.new(name); n = len(F); m.vertices.add(len(V)); m.vertices.foreach_set('co', np.asarray(V, np.float32).ravel()); m.loops.add(3 * n); m.loops.foreach_set('vertex_index', np.asarray(F, np.int32).ravel()); m.polygons.add(n); m.polygons.foreach_set('loop_start', np.arange(0, 3 * n, 3, dtype=np.int32)); m.update(calc_edges=True)
    if U is not None: l = m.uv_layers.new(name='uv'); l.data.foreach_set('uv', np.stack([U[F.ravel(), 0], 1 - U[F.ravel(), 1]], 1).astype(np.float32).ravel())
    if C is not None: a = m.color_attributes.new('C', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).astype(np.float32).ravel())
    m.polygons.foreach_set('use_smooth', np.ones(n, bool)); m.validate(); o = link(bpy.data.objects.new(name, m)); m.materials.append(mat) if mat else None; return o
def nodes(name): m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return m, t, t.nodes.new('ShaderNodeOutputMaterial')
def stuff(name, rough=.5, metal=0., coat=0., sss=0., flat=False):   # its colour from the corners
    m, t, out = nodes(name); c = t.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'C'
    if flat: b = t.nodes.new('ShaderNodeBsdfDiffuse'); t.links.new(c.outputs[0], b.inputs[0])
    else:
        b = t.nodes.new('ShaderNodeBsdfPrincipled'); t.links.new(c.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
        if sss: b.inputs['Subsurface Weight'].default_value = 1; b.inputs['Subsurface Radius'].default_value = (1, .55, .28); b.inputs['Subsurface Scale'].default_value = sss
    t.links.new(b.outputs[0], out.inputs[0]); return m
def plain(name, col): m, t, out = nodes(name); b = t.nodes.new('ShaderNodeBsdfDiffuse'); b.inputs[0].default_value = (*col, 1); t.links.new(b.outputs[0], out.inputs[0]); return m
BAKE = A[0] == 'bake'; FILL = 1.5   # (the unseen window stands nearer to the open sky than the small one)
# rough, metal, coat, how far light goes into it: by the kind of thing (table_shapes.py, kind)
KIND = {1: (.5, 0, 0, 0), 2: (.9, 0, 0, 0), 3: (.28, 1, 0, 0), 4: (.8, 0, 0, .006), 5: (.42, 0, .2, .008), 6: (.2, 0, .3, .016), 7: (.28, 0, .5, 0), 8: (.04, 0, 0, 0), 9: (.32, 1, 0, 0), 10: (.42, 0, .2, .03), 11: (.9, 0, 0, 0), 12: (.35, 0, 1, 0), 13: (.55, 0, 0, .004), 14: (.5, 0, .1, 0), 15: (.95, 0, 0, 0), 16: (.04, 0, 1, 0), 17: (.6, 0, 0, 0)}
mats = {k: stuff(f'k{k}', *v, flat=BAKE) for k, v in KIND.items()}; OB = {}
if BAKE:   # (all that is baked in one piece: Blender sets the whole scene up anew for each)
    def whole(L, name): o = np.cumsum([0] + [len(hi[n + '.V']) for n in L]); return mesh(name, np.concatenate([hi[n + '.V'] for n in L]), np.concatenate([hi[n + '.F'] + o[i] for i, n in enumerate(L)]), np.concatenate([hi[n + '.U'] for n in L]), np.concatenate([hi[n + '.C'] for n in L]), mats[1])
    OB['all'] = whole([n for n in parts if parts[n]['drawn']], 'all'); OB['more'] = whole([n for n in parts if not parts[n]['drawn']], 'more')
else:
    for n in parts: OB[n] = mesh(n, hi[n + '.V'], hi[n + '.F'], hi[n + '.U'], hi[n + '.C'], mats[parts[n]['kind']])
# the room: a wall round the opening, floor, ceiling, the far walls, all a warm grey: what it sends back is the soft light in the shade
rm = plain('room', lin('#a3927a')); dk = plain('floor', lin('#5a4836'))
def quad(name, p, m): return mesh(name, np.array(p, float), np.array([[0, 1, 2], [0, 2, 3]]), mat=m)
U0, U1, V0, V1 = -HW - .03, HW + .03, -HH - .03, HH + .03; B = 9.
for i, (a, b, c, d) in enumerate(((-B, U0, -B, B), (U1, B, -B, B), (U0, U1, V1, B), (U0, U1, -B, V0))): quad(f'shut{i}', [win(u, v, .02 if False else -.006) for u, v in ((a, c), (b, c), (b, d), (a, d))], rm)
quad('wall2', [win(u, v, WALL + .004) for u, v in ((1.7, -B), (B, -B), (B, B), (1.7, B))], rm)
X0, X1, Y0, Y1, Z1_ = -2.1, 5.5, FLOOR - .012, 3.4, 6.0
Zb = -3.4; quad('floor', [(X0, Y0, Zb), (X0, Y0, B), (B, Y0, B), (B, Y0, Zb)], dk); quad('ceil', [(X0, Y1, Zb), (B, Y1, Zb), (B, Y1, B), (X0, Y1, B)], rm); quad('back', [(-B, Y0, Z1_), (-B, Y1, Z1_), (B, Y1, Z1_), (B, Y0, Z1_)], rm); quad('right', [(X1, Y0, -B), (X1, Y1, -B), (X1, Y1, B), (X1, Y0, B)], rm); quad('left', [(X0, Y0, -.36), (X0, Y0, B), (X0, Y1, B), (X0, Y1, -.36)], rm)   # (none of it in the sun's way outside)
for o in sc.objects:
    if o.name in ('back', 'left', 'right', 'ceil', 'floor'): o.visible_camera = False
def aim(o, at, d, up=(0, 1, 0)):   # a light shines down its own -z
    z = -norm(np.asarray(d, float)); x = norm(np.cross(up, z)); y = np.cross(z, x); o.matrix_world = mathutils.Matrix([[x[0], y[0], z[0], at[0]], [x[1], y[1], z[1], at[1]], [x[2], y[2], z[2], at[2]], [0, 0, 0, 1]])
def area(name, at, d, w, h, L, col): l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = w, h; l.color = col; l.energy = L * w * h * np.pi; o = link(bpy.data.objects.new(name, l)); aim(o, at, d); o.visible_camera = False; return o
def lights(ph):   # radiance in the picture's own light: 1 is white
    c = np.array
    if ph == 'dawn': area('win', win(0., 0., -.012), NW, 2 * HW, 2 * HH, 1., (1, 1, 1)); area('fill', FP, FN, *FS, FILL, (1, 1, 1))
    if ph == 'rise': area('win', win(0., 0., -.012), NW, 2 * HW, 2 * HH, 1., (1, 1, 1) if BAKE else (1, .82, .62)); area('fill', FP, FN, *FS, .6 * FILL, (1, 1, 1) if BAKE else (.75, .85, 1.))
    if ph in ('sun', 'rise'): l = bpy.data.lights.new('sun', 'SUN'); l.energy = 9.; l.angle = np.radians(.9); l.color = (1, 1, 1) if BAKE else (1, .72, .44); o = link(bpy.data.objects.new('sun', l)); aim(o, (0, 0, 0), SUN)
    if ph == 'stove': area('stove', np.array([2.35, -.12, 1.45]), norm(np.array([-2.0, -.14, -1.25])), .75, .6, 6., (1, 1, 1) if BAKE else (1, .52, .22))   # (a stove off the picture, to the right in front)
    if ph == 'candle': l = bpy.data.lights.new('flame', 'POINT'); l.energy = 1.4; l.shadow_soft_size = .012; l.color = (1, 1, 1) if BAKE else (1, .62, .26); o = link(bpy.data.objects.new('flame', l)); o.location = WICK + np.array([.004, .022, 0])
def camera(v, size):
    az, el, dist, x, y, z = v; az, el = np.radians(az), np.radians(el); at = np.array([x, y, z]); e = at + dist * np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)]); c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle = np.radians(float(os.environ.get('TABLE_FOV') or 32)); o = link(bpy.data.objects.new('c', c)); aim(o, e, at - e); sc.camera = o; c.clip_start = .01; sc.render.resolution_x, sc.render.resolution_y = size
if __name__ == '__main__' and A[0] == 'look':
    ph = A[2]; V_ = [[float(x) for x in v.split(',')] for v in A[3].split('/')]; size = [int(x) for x in (A[4] if len(A) > 4 else '960x600').split('x')]; lights(ph); cy.samples = int(A[5]) if len(A) > 5 else 48
    # the sky behind the glass, only to be seen; water in a glass
    m, t, out = nodes('sky'); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*((.10, .19, .42) if ph != 'rise' else (1., .78, .55)), 1); e.inputs[1].default_value = .8 if ph != 'candle' else .05; t.links.new(e.outputs[0], out.inputs[0]); o = quad('sky', [win(u, v_, -1.2) for u, v_ in ((-3, -3), (3, -3), (3, 3), (-3, 3))], m); o.visible_diffuse = o.visible_shadow = False
    if os.path.exists(os.path.join(WORK, 'glass.npz')) and 'noglass' not in A:
        g = np.load(os.path.join(WORK, 'glass.npz')); 
        for n, ior in (('g', 1.48), ('w', 1.333)): m, t, out = nodes('glass' + n); b = t.nodes.new('ShaderNodeBsdfGlass'); b.inputs['IOR'].default_value = ior; b.inputs['Roughness'].default_value = 0; t.links.new(b.outputs[0], out.inputs[0]); o = mesh('glass' + n, g[n + 'V'], g[n + 'F'], mat=m); o.visible_shadow = False
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = float(os.environ.get('TABLE_EV') or 0); sc.render.image_settings.file_format = 'PNG'; 
    for i, v in enumerate(V_): camera(v, size); sc.render.filepath = os.path.abspath(A[1].replace('.png', f'-{i}.png' if len(V_) > 1 else '.png')); bpy.ops.render.render(write_still=True)
def bake(ph, spp, size):   # every chart's light (what falls on it, whatever its colour) as a square picture of floats
    img = bpy.data.images.new('bake', size, size, alpha=False, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
    for m in mats.values(): t = m.node_tree; n = t.nodes.new('ShaderNodeTexImage'); n.image = img; t.nodes.active = n; n.select = True
    cy.samples = spp; cy.use_adaptive_sampling = False; cy.sample_clamp_indirect = 3; mine = [OB['all']]; bk = sc.render.bake; bk.margin = 0; bk.use_clear = True
    def once(passes):
        bpy.ops.object.select_all(action='DESELECT')
        for o in mine: o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]; bpy.ops.object.bake(type='DIFFUSE', pass_filter=passes, margin=0, use_clear=True, target='IMAGE_TEXTURES'); a = np.empty(size * size * 4, np.float32); img.pixels.foreach_get(a); return a.reshape(size, size, 4)[::-1, :, :3].copy()
    return once({'DIRECT'} if ph == 'sun' else {'INDIRECT'} if ph == 'rise-sun' else {'DIRECT', 'INDIRECT'})
def fill(a):   # the light carried a little over each chart's edge, so that neither the cleaning nor the reading between two pixels finds the dark beside it
    from scipy.ndimage import distance_transform_edt
    n = a.shape[0]; k = n / 2048; ok = np.zeros((n, n), bool)
    for p in parts.values(): x, y, w, h = [v * k for v in p['rect']]; ok[int(np.ceil(y + .6)):int(y + h - .6), int(np.ceil(x + .6)):int(x + w - .6)] = True
    ok &= ~((a.max(-1) <= 0) & (BAKE and A[1] != 'sun')); d, ix = distance_transform_edt(~ok, return_indices=True); return np.where((d < 7)[..., None], a[ix[0], ix[1]], 0)
def clean(a):   # Intel's Open Image Denoise, by way of the compositor
    h, w = a.shape[:2]; src = bpy.data.images.new('noisy', w, h, float_buffer=True); src.colorspace_settings.name = 'Non-Color'; src.pixels.foreach_set(np.concatenate([a[::-1], np.ones((h, w, 1), np.float32)], -1).astype(np.float32).ravel()); src.update()
    s2 = bpy.data.scenes.new('c'); s2.render.resolution_x, s2.render.resolution_y = w, h; s2.render.resolution_percentage = 100; g = bpy.data.node_groups.new('c', 'CompositorNodeTree'); s2.compositing_node_group = g; g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); i = g.nodes.new('CompositorNodeImage'); i.image = src; d = g.nodes.new('CompositorNodeDenoise'); o = g.nodes.new('NodeGroupOutput'); g.links.new(i.outputs[0], d.inputs[0]); g.links.new(d.outputs[0], o.inputs[0])
    s2.camera = bpy.data.objects.new('cc', bpy.data.cameras.new('cc')); s2.collection.objects.link(s2.camera); s2.render.engine = 'CYCLES'; s2.cycles.samples = 1; s2.render.compositor_device = 'CPU'; s2.render.use_compositing = True; f = os.path.join(WORK, 'clean.exr'); s2.render.image_settings.file_format = 'OPEN_EXR'; s2.render.image_settings.color_depth = '32'; s2.render.filepath = f; s2.view_settings.view_transform = 'Raw'; bpy.ops.render.render(write_still=True, scene='c'); r = bpy.data.images.load(f); r.colorspace_settings.name = 'Non-Color'; q = np.empty(w * h * 4, np.float32); r.pixels.foreach_get(q); return q.reshape(h, w, 4)[::-1, :, :3].copy()
if __name__ == '__main__' and A[0] == 'bake':
    ph = A[1]; spp = int(A[2]) if len(A) > 2 else 64; size = int(A[3]) if len(A) > 3 else 1024; lights(ph); part = A[4] if len(A) > 4 else ''
    for o in list(sc.objects):   # (the sun that has bounced and the sky's light are two bakes: 'rise' both, less the sun's own)
        if ph == 'rise' and o.type == 'LIGHT' and ((part == 'sky' and o.name == 'sun') or (part == 'sun' and o.name != 'sun')): bpy.data.objects.remove(o)
    more = int(os.environ.get('TABLE_MORE') or 0); cy.seed = more; a = bake('rise-sun' if part == 'sun' else ph, spp, size); a = (np.load(os.path.join(WORK, f'raw-{ph}{part}.npy')) * more + a) / (more + 1) if more else a; np.save(os.path.join(WORK, f'raw-{ph}{part}.npy'), a); b = fill(clean(fill(a))); np.save(os.path.join(WORK, f'bake-{ph}{part}.npy'), b); print('mean', a.mean((0, 1)), b.mean((0, 1)), 'most', a.max(), b.max())
