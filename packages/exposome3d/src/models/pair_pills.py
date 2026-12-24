"""How the tablets of the brown bottle lie (pair_origin.py): dropped into it and beside it, once, by Blender's own rigid bodies.
  <blender's python> pair_pills.py <out.json>       places and turns, in the set's units"""
import sys, json, math, random
import bpy
from mathutils import Vector
K, RI, PR, PH, N = 20., .0925, .0235, .0066, 128          # (twenty times life: the solver likes things about a unit large) the bottle's inside, a tablet's radius and half its height
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.substeps_per_frame = 20; w.solver_iterations = 30; w.point_cache.frame_end = 420; sc.gravity = (0, 0, -30.)
def body(o, kind, shape, mass=1.):
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type=kind); b = o.rigid_body; b.collision_shape = shape; b.friction = .55; b.restitution = .05; b.use_margin = True; b.collision_margin = .004; b.mass = mass
    if kind == 'ACTIVE': b.linear_damping = .10; b.angular_damping = .25
    return o
def mesh(name, V, F): m = bpy.data.meshes.new(name); m.from_pydata(V, [], F); o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); return o
n = 48; V, F = [], []
for h in (.012, 2.4):
    for i in range(n): a = 2 * math.pi * i / n; V.append((RI * K * math.cos(a), RI * K * math.sin(a), h * K))
V.append((0, 0, .012 * K)); F += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(2 * n, (i + 1) % n, i) for i in range(n)]
body(mesh('glass', V, F), 'PASSIVE', 'MESH')
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -.5 * K * .1)); g = bpy.context.object; g.scale = (14 * K, 14 * K, .1 * K); body(g, 'PASSIVE', 'BOX')
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.106 * K, depth=.5 * K, location=(0, 0, .25 * K)); body(bpy.context.object, 'PASSIVE', 'CONVEX_HULL')   # (the bottle's outside, for those beside it: put far off, see below)
bpy.context.object.location.x += 3 * K
r = random.Random(4); P = []
def tablet(x, y, z, tip=3.):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=PR * K, depth=2 * PH * K, location=(x * K, y * K, z * K), rotation=(r.uniform(-tip, tip), r.uniform(-tip, tip), r.uniform(0, 6))); P.append(body(bpy.context.object, 'ACTIVE', 'CONVEX_HULL'))
for i in range(N): a = r.uniform(0, 6.28); q = .055 * math.sqrt(r.random()); tablet(q * math.cos(a), q * math.sin(a), .06 + .019 * i)
SP = [(3.17, -.10), (3.215, -.045), (3.13, -.165), (3.235, -.135), (3.05, -.185), (3.29, -.06), (3.185, -.215), (3.02, -.25)]   # (x, and towards us: -y)
for i, (x, y) in enumerate(SP): tablet(x, y, .03 + .03 * (i % 3), .5)
bpy.context.view_layer.update()
for f in range(1, 421): sc.frame_set(f)
d = bpy.context.evaluated_depsgraph_get(); out = []
for i, o in enumerate(P):
    M = o.evaluated_get(d).matrix_world; t = M.translation / K; q = M.to_quaternion(); x = t.x - (3 if i >= N else 0)
    out.append([round(v, 5) for v in (x, t.z, -t.y, q.x, q.z, -q.y, q.w)])   # (Blender's z is our y, its y away from us)
json.dump(dict(inside=out[:N], beside=out[N:]), open(sys.argv[1], 'w')); print('top of the heap', max(q[1] for q in out[:N]), [q[:3] for q in out[N:]])
