// A block of the bowel's wall, cut open (data/wall.bin, src/models/wall.py): on top the inside of the bowel with the mouths of its tubes; in front on the left the soft
// parts are gone and the tubes stand free in their net of fine vessels, and one step lower lie the pipes and nerves of the soft layer; at the foot two layers of muscle.
//   wall_stain, wall_dye: the cut faces as a dyed slice shows them; wall_map: the districts, tile by tile; wall_age: from 20 to 70 years: only the soft layer gets
//   thinner, by what the study counted (MICRO_DATA: the share of the wall it takes; checked in src/test-data.mjs)
// The looks of what a cut meets, by kind (gut.py, DOM): air, lining, soft layer, muscle, lymph follicle, blood, outer skin, nerve, fat, the lining between its tubes: each with its darkest and its lightest colour
const TISSUE = {
  lo: ['#000000', '#f0c4b4', '#cf9488', '#7a2a2c', '#c79c90', '#3a0a10', '#9a625c', '#b89a5c', '#e9c987', '#7e2229'],
  hi: ['#000000', '#e08c80', '#fbeadb', '#c2574f', '#f3dccd', '#a31d22', '#f0c9bf', '#f1e2ba', '#f7dfae', '#d0605a'],
  // the districts: air, lining, soft layer (connective tissue), muscle, lymph follicle, -, outer skin (connective tissue)
  dist: ['#000000', '#ff6f9f', '#4fd3c4', '#f2703a', '#a4e06a', '#ff4444', '#4fd3c4'],
};
SETS.wall = function (K) {
  const { clamp } = K, set = K.newSet('wall'), HI = LK.hi(), SF = HI ? 'wall_hi' : 'wall', PF = HI ? 'wallpic_hi' : 'wallpic', H = LK.file(SF), C = a => a.map(h => LK.V3(LK.rgb(h))); set.uHz = { value: new THREE.Vector4(3.2, .12, .5, 0) };
  const look = { less: { value: 0 }, stain: { value: 0 }, map: { value: 0 }, dye: { value: new THREE.Vector2(1, 1) } }, col = { lo: C(TISSUE.lo), hi: C(TISSUE.hi), dist: C(TISSUE.dist) }, G = new THREE.Group(); set.group.add(G); G.position.y = -1.3; set.look = look;
  const part = (k, mk) => { const g = LK.geo(SF, k), m = LK.show(set, new THREE.Mesh(g), mk(g.userData)); m.name = k; G.add(m); m.position.set(...g.userData.c); return m; };
  const face = (p, bump, tiles) => u => LK.pict(set, { file: PF, pic: p, s: u.s, look, bump, tiles, ...col });
  part('front', face('front', .006, [96, 66])); part('rest', face('rest', .006)); part('top', face('rest', .004)); part('tubes', face('rest', .005));
  const solid = o => u => LK.wallSolid(set, { s: u.s, look, ...o }); part('net', solid({ df: 60, grain: .3 })); part('pipes', solid({ df: 42, grain: .8 })); part('nerve', solid({ df: 60, grain: .6 })); part('inner', solid({ df: 60, grain: .3 }));
  return Object.assign(set, {
    params: { wall_a: 0, wall_stain: 0, wall_blue: 1, wall_pink: 1, wall_map: 0, wall_age: 0 },
    update(P) { look.less.value = H.less * clamp(P.wall_age, 0, 1); look.stain.value = P.wall_stain; look.map.value = P.wall_map; look.dye.value.set(P.wall_blue, P.wall_pink); },
    anchors: { lining: [.6, 1.0, 1.1], soft: [.6, -.1, 1.1], muscle: [.6, -1.0, 1.1], tubes: [-.9, 1.0, .9], pipes: [-1.5, -.2, 1.0], follicle: [H.follicle[0], H.follicle[1] - 1.3, 1.1] },
    cam: { default: [-24, 20, 6.6, 0, -.1, 0], fly: [-12, 16, 1.7, .2, 1.15, -.2], tubes: [-34, 14, 2.5, -1.1, .85, .4], pipes: [-30, 22, 2.1, -1.45, -.05, .7], front: [0, 0, 5.4, 0, 0, 1.1], muscle: [-14, 6, 2.3, -.2, -.85, 1.1] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['tubes', 'Tubes'], ['pipes', 'Pipes'], ['fly', 'From above']] }],
    explore() { return {}; },
  });
};
SETS.wall.prep = () => { const h = LK.hi() ? '_hi' : ''; return LK.need('wall' + h, 'wallpic' + h) && LK.pics('wallpic' + h, ['front', 'rest'].flatMap(p => ['h', 'e', 'z', 'd'].map(c => [p + '_' + c, { near: c === 'd' }]))); };
