// The park's own evening sun: due west and lower than the one that lit the man and his blanket (D3_SUN, tools/forms/math.mjs), as low as
// the look's key stands over the park (D3_MOOD at Z 2.6, sets/look.js): long shadows over the lawn, and the same sun as the town's.
import { sunAt } from '../../../../tools/forms/math.mjs';
export const D3_SUN = sunAt(270, 22);
