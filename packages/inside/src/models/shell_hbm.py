# Blender Studio's "Human Base Meshes" 1.4.1 (CC0 1.0) read out for shell_form.py: the realistic woman and man as the sculptor's cage (levels 0 and 1) and as sculpted (level 3), and their eyes.
#   Once: python3.13 -m venv bv && bv/bin/pip install bpy==5.2.6; unpack human-base-meshes-bundle-v1.4.1.zip (download.blender.org/demo/asset-bundles/human-base-meshes/) into a folder;
#   bv/bin/python packages/inside/src/models/shell_hbm.py <that folder>/human_base_meshes_bundle.blend <INSIDE_HBM>       writes hbm_w.npz and hbm_m.npz
import sys, os, bpy, numpy as np
bpy.ops.wm.open_mainfile(filepath=sys.argv[1])


def grab(o, lev):
    for q in o.modifiers:
        q.show_viewport = q.type == 'MULTIRES'
        if q.type == 'MULTIRES': q.levels = lev
    d = bpy.context.evaluated_depsgraph_get(); d.update(); e = o.evaluated_get(d); m = e.to_mesh(); v = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', v); M = np.array(o.matrix_world); v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
    n = np.array([p.loop_total for p in m.polygons]); l = np.empty(len(m.loops), np.int32); m.loops.foreach_get('vertex_index', l); uv = np.zeros(len(l) * 2)
    if m.uv_layers: m.uv_layers.active.data.foreach_get('uv', uv)
    print(o.name, lev, len(v), 'points', len(n), 'faces'); e.to_mesh_clear(); return v, l, n, uv.reshape(-1, 2)
for nm, k in (('female', 'w'), ('male', 'm')):
    o = bpy.data.objects[f'GEO-body_{nm}_realistic']; o.hide_viewport = False; D = {}; q = np.empty(len(o.data.polygons), np.int32); o.data.attributes['.sculpt_face_set'].data.foreach_get('value', q); D['set'] = q
    for lev in (0, 1, 3): D[f'v{lev}'], D[f'l{lev}'], D[f'n{lev}'], D[f'u{lev}'] = grab(o, lev)
    for s in 'LR': D['ev' + s], D['el' + s], D['en' + s], _ = grab(bpy.data.objects[f'GEO-body_{nm}_realistic.eye.{s}'], 0)
    np.savez_compressed(os.path.join(sys.argv[2], f'hbm_{k}.npz'), **D)
