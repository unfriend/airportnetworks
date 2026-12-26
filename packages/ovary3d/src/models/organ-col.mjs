// What the cut ovary is painted with: the colors, and the stroma's own color at every place of the cut (organ units). One for the sets organ and mark.
import { F } from '../../../../tools/forms/models.mjs';
import { inside } from './organ-plan.mjs';
const { noise3, fbm, clamp, smooth, mix3, lin } = F, n1 = noise3(61), n2 = noise3(62), n3 = noise3(63);
export const C = { marrow: lin('#a9544c'), marrowD: lin('#712c38'), cream: lin('#d6ac90'), cortex: lin('#d8b09a'), cortexP: lin('#ebd2bb'), gray: lin('#bda198'), skin: lin('#efe0d6'), blush: lin('#a04a45'), theca: lin('#b0483f'), thecaX: lin('#cd8371'), memb: lin('#f3e2cf'), gran: lin('#e4b98c'), granD: lin('#d39c6c'), wall: lin('#ecc9a2'), wallR: lin('#dc9c82'), egg: lin('#f6e3bd'), eggD: lin('#e3b87c'), zona: lin('#fbf3e2'),
  gold: lin('#e39b36'), goldD: lin('#b9601f'), goldL: lin('#f1c876'), core: lin('#cfaa98'), clot: lin('#4a0f10'), scar: lin('#dcc5b3'), scarD: lin('#c08c7c'), art: lin('#e0a08e'), artI: lin('#c8504a'), vein: lin('#c78f86'), veinI: lin('#8a3a44'), blood: lin('#76121a'), bloodV: lin('#5a1026'), cyst: lin('#d6c6b2'), gray2: lin('#c4a692') };
export const col3 = (x, y) => {   // the stroma's own colour: a pale firm cortex, a deep loose marrow full of blood towards the hilum, no hard border between them; a thin white coat at the edge
  const e = inside(x, y), a = fbm(n1, 2.2 * x, 2.2 * y, 1, 3), b = fbm(n2, 7 * x, 7 * y, 2, 3), g = fbm(n3, 3.4 * x + 4, 3.4 * y, 3, 3), hil = Math.exp(-(((x - .02) / .42) ** 2 + ((y - .40) / .34) ** 2));
  const k = smooth(.42, .84, e + .20 * a + .06 * b - .55 * hil); let c = mix3(C.marrow, C.cream, .55 * smooth(-.2, .5, a + .5 * b)); c = mix3(c, C.marrowD, clamp(.80 * hil + .35 * smooth(.05, .45, -a)));
  c = mix3(c, mix3(C.cortex, C.cortexP, smooth(-.35, .40, b + .5 * g)), k); c = mix3(c, C.gray, .45 * smooth(.05, .5, g) * (1 - .5 * hil)); c = mix3(c, C.blush, .40 * smooth(.12, .55, fbm(n2, 3 * x, 3 * y, 9, 3)) * (1 - .5 * k));
  return mix3(c, C.skin, .92 * smooth(.968, .986, e + .006 * b));
};
