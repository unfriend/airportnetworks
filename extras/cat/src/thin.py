# The mesh thinned by Blender's quadric decimation, the same on both sides (run by model.py with a Python that has bpy)
import sys, numpy as np, bpy
a = np.load(sys.argv[1]); v, f, n = a['v'], a['f'], int(a['n'])
me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], f.tolist()); me.update()
ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = n / len(f); m.use_symmetry = True; m.symmetry_axis = 'X'; m.use_collapse_triangulate = True
ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles()
vo = np.empty(len(ev.vertices) * 3); ev.vertices.foreach_get('co', vo); fo = np.empty(len(ev.loop_triangles) * 3, np.int32); ev.loop_triangles.foreach_get('vertices', fo)
np.savez(sys.argv[2], v=vo.reshape(-1, 3), f=fo.reshape(-1, 3))
