# What the figures take from Blender (as a Python module: shell_hbm.py says how it is set up): the skin laid out flat, and the clothes hung on the body. shell_form.py and shell_cloth.py call it (INSIDE_BPY: that Python).
#   shell_bpy.py paper in.npz out.npz        shell_bpy.py cloth in.npz out.npz
import sys, numpy as np, bpy
def fresh(): bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(name, v, f):
    m = bpy.data.meshes.new(name); m.vertices.add(len(v)); m.vertices.foreach_set('co', np.asarray(v, np.float32).ravel()); k = f.shape[1]; m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(len(f), dtype=np.int32) * k); m.update(calc_edges=True); m.validate(); o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); return o


def paper(D):
    fresh(); f = D['f']; u, i = np.unique(f, return_inverse=True); o = mesh('skin', D['v'][u], i.reshape(-1, 4)); m = o.data; at = np.full(len(D['v']), -1); at[u] = np.arange(len(u)); cut = {tuple(sorted(a)) for a in at[D['e']].tolist()}; ev = np.empty(len(m.edges) * 2, np.int32); m.edges.foreach_get('vertices', ev); s = np.array([tuple(sorted(a)) in cut for a in ev.reshape(-1, 2).tolist()]); m.edges.foreach_set('use_seam', s); m.uv_layers.new(name='uv')
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='MINIMUM_STRETCH', fill_holes=True, iterations=60, margin=0); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.empty(len(m.loops) * 2, np.float32); m.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 4, 2) * D['scale'][:, None, None]; m.uv_layers.active.data.foreach_set('uv', uv.ravel()); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', scale=True, margin_method='FRACTION', margin=.0035, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
    m.uv_layers.active.data.foreach_get('uv', uv := np.empty(len(m.loops) * 2, np.float32)); print('paper', uv.min(), uv.max()); return dict(uv=uv.reshape(-1, 4, 2))
def woven(P, F, size):   # a pattern as even squares of that size, whatever the mesh it was cut from
    A = .5 * np.linalg.norm(np.cross(P[F[:, 2]] - P[F[:, 0]], P[F[:, 3]] - P[F[:, 1]]), axis=1).sum(); o = mesh('g', P, F); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.quadriflow_remesh(use_mesh_symmetry=False, use_preserve_sharp=False, use_preserve_boundary=True, mode='FACES', target_faces=int(A / size ** 2), seed=1); m = o.data
    v = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', v); f = np.empty(len(m.loops), np.int32); m.loops.foreach_get('vertex_index', f); assert len(f) == 4 * len(m.polygons); bpy.data.objects.remove(o); return v.reshape(-1, 3), f.reshape(-1, 4), A
def cloth(D):   # P the pattern as it is put on (its own lengths are the cloth's), F its squares, pin how firmly a point goes where goal says; b0 and b1 the body as it is dressed and as it stands
    fresh(); V, Q, area = [], [], 0; from mathutils.kdtree import KDTree; c0 = 0
    for i in range(int(D['part'].max()) + 1):
        f = D['F'][D['part'][D['F'][:, 0]] == i]; u, j = np.unique(f, return_inverse=True); v, q, a = woven(D['P'][u], j.reshape(-1, 4), float(D['p_size'])); V.append(v); Q.append(q + c0); c0 += len(v); area += a
    P, F, src = np.concatenate(V), np.concatenate(Q), np.repeat(np.arange(len(V)), [len(v) for v in V]); pin, goal = np.zeros(len(P)), np.zeros((len(P), 3))
    for i in range(len(V)):
        w = np.where(D['part'] == i)[0]; T = KDTree(len(w)); [T.insert(D['P'][a], b) for b, a in enumerate(w)]; T.balance()
        for a in np.where(src == i)[0]: z = T.find_n(P[a], 4); g = np.array([1 / (d + 1e-4) for _, _, d in z]); g /= g.sum(); b = w[[y for _, y, _ in z]]; pin[a] = g @ D['pin'][b]; goal[a] = P[a] + g @ (D['goal'][b] - D['P'][b])
    print('cloth of', len(P), 'points', flush=True); sc = bpy.context.scene; sc.frame_start, n1 = 1, int(D['p_steps']); end = n1 + int(D['p_rest']); sc.frame_end = end; sc.gravity = (0, -float(D['p_grav']), 0); par = lambda a: float(D['p_' + a])
    body = mesh('body', D['b0'], D['bf']); c = mesh('cloth', P, F)
    for o, to in ((body, D['b1']), (c, goal)):
        o.shape_key_add(name='a'); s = o.shape_key_add(name='b'); s.data.foreach_set('co', np.asarray(to, np.float32).ravel())
        for fr in range(1, n1 + 1, 3): u = min((fr - 1) / (n1 - 4), 1.); s.value = u * u * (3 - 2 * u); s.keyframe_insert('value', frame=fr)
    m = body.modifiers.new('hit', 'COLLISION'); m = body.collision; m.thickness_outer, m.thickness_inner, m.cloth_friction, m.damping = .0022, .02, par('friction'), .3; m.use_culling = True; m.use_normal = True
    g = c.vertex_groups.new(name='pin'); w = pin
    for i in np.where(w > .001)[0].tolist(): g.add([i], float(w[i]), 'REPLACE')
    m = c.modifiers.new('fall', 'CLOTH'); s, k = m.settings, m.collision_settings; s.quality = int(par('quality')); s.mass = par('mass') * area / len(P) * par('weigh'); s.air_damping = par('air'); s.bending_model = 'ANGULAR'; s.tension_stiffness = s.compression_stiffness = par('tension'); s.shear_stiffness = par('shear'); s.bending_stiffness = par('bend'); s.tension_damping = s.compression_damping = par('damp'); s.shear_damping = par('damp'); s.bending_damping = .5; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1.
    k.use_collision = True; k.distance_min = .0022; k.collision_quality = int(par('hits')); k.use_self_collision = True; k.self_distance_min = .0022; k.self_friction = par('own'); m.point_cache.frame_start, m.point_cache.frame_end = 1, end
    x = np.empty(len(P) * 3, np.float32); last = None
    for fr in range(1, end + 1):
        sc.frame_set(fr); d = bpy.context.evaluated_depsgraph_get(); e = c.evaluated_get(d).data; e.vertices.foreach_get('co', x)
        if fr % 10 == 0 or fr == end: q = x.reshape(-1, 3); print('cloth frame', fr, 'moved mm since', None if last is None else np.round(1e3 * np.quantile(np.linalg.norm(q - last, axis=1), [.5, .99]), 2), flush=True); last = q.copy()
    return dict(x=x.reshape(-1, 3).astype(float), P=P, F=F, part=src)
if __name__ == '__main__': np.savez(sys.argv[3], **dict(paper=paper, cloth=cloth)[sys.argv[1]](np.load(sys.argv[2])))
