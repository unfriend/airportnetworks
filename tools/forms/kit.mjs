// Everything the kit has, under one name: what a model's build(F) is given (F.loft, F.sweep, F.union, F.light, ..).
// The one name two files share is told apart here: F.at reads a vertex of an array, F.curve a path.
export * from './math.mjs';
export * from './mesh.mjs';
export { sphere, capsule, roundCone, ellipsoid, roundBox, plane, custom, revolve, extrude, cells, atoms, union, inter, diff, offset, displace, warp, compile, gradient, prune, prims, boxOf } from './field.mjs';
export { onto as ontoField } from './field.mjs';
export { surface } from './nets.mjs';
export { loft, sweep, limb, lathe, dome, frames } from './loft.mjs';
export { sheet, blade, heightfield } from './sheet.mjs';
export { subdivide, shrink, skin } from './cage.mjs';
export { merge, weld, joinNormals, collar, crossing, pressed, sew, rims } from './join.mjs';
export { golden, poisson, onMesh, crowd, prefix } from './scatter.mjs';
export { decimate } from './qem.mjs';
export { levels, onto } from './lod.mjs';
export { clusters } from './leave.mjs';
export { build as bvh } from './bvh.mjs';
export { light, discs, density, smoothed } from './bake.mjs';
export { tile, relief, image, grey } from './maps.mjs';
export { slice, sliceAll } from './slice.mjs';
export { axes, balls, gaps, closed, facets, ends, unique, black, within } from './check.mjs';
