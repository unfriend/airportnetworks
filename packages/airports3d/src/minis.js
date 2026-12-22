// The miniature of the living network (packages/airports3d): the Earth by day with its ice, a few clouds and small
// airliners on their routes, for its stations' icon in a shared room (story.json: minis, icon; tools/packages/SPEC.md,
// "Miniatures"). Built into packages/airports3d/minis.js with the kit named below by node tools/lowpoly/build.mjs, which
// counts its triangles (the fourth argument must match). Each key is 'airports3d.<set>'.
// kit: b
  def('airports3d.world', 'Living globe', 'The Earth by day: green and sandy land, blue sea, ice at the poles, a few white clouds, and small airliners flying its routes.', 1088, (M, g) => {
    const lon0 = -18, sand = (la, lo) => la > 14 && la < 33 && lo > -18 && lo < 60 || la < -18 && lo > 115 && lo < 146 || la > 25 && la < 38 && lo > -118 && lo < -102;
    const flights = [['LHR', 'JFK', 0.55], ['FRA', 'JNB', 0.42], ['ATL', 'MAD', 0.35], ['ARN', 'ORD', 0.7]];
    const cy = globe(M, g, lon0, flights.map(f => f.slice(0, 2)), '#ffd58a', (la, lo, land) => {
      lo = ((lo + 540) % 360) - 180;
      if (la > 76 || la < -66 || la > 61 && lo > -52 && lo < -24) return '#eef4f8';
      return land ? M.jit(sand(la, lo) ? '#cdb27c' : Math.abs(la) < 14 ? '#3f7a3c' : '#6a8a4a', 0.05)() : M.jit('#1c4f86', 0.03)();
    });
    // clouds: flat white puffs a little above the sea, a few together
    for (const [la, lo, r] of [[47, -32, 0.13], [43, -24, 0.1], [51, -22, 0.09], [6, -22, 0.12], [3, -33, 0.09], [-24, -14, 0.12], [-30, -6, 0.09], [-3, 22, 0.1], [36, -58, 0.08], [60, 18, 0.09]]) {
      const p = ll(la, lo, lon0, 1.035), v = new THREE.Vector3(...p).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)), s = g.sph(r, 6, 3); s.scale(1, 0.3, 1);
      M.add('mat', s, '#f4f7fa', p, [e.x, e.y, e.z]);
    }
    // the airliners: a body, two swept wings, a tailplane and a fin, nose along the route
    for (const [a, b, s] of flights) {
      const A = new THREE.Vector3(...ll(...AP[a], lon0, 1)), B = new THREE.Vector3(...ll(...AP[b], lon0, 1)), ang = A.angleTo(B);
      const at = t => A.clone().multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang)).addScaledVector(B, Math.sin(t * ang) / Math.sin(ang)).multiplyScalar(1.03 + 0.22 * ang / PI * Math.sin(PI * t) * 2);
      const c = at(s), f = at(s + 0.02).sub(c).normalize(), up = c.clone().normalize(), r = f.clone().cross(up).normalize(), P = (x, y, z) => { const q = c.clone().addScaledVector(f, x).addScaledVector(up, y).addScaledVector(r, z); return [q.x, q.y, q.z]; };
      M.add('gloss', g.rod(P(-0.13, 0, 0), P(0.12, 0, 0), 0.02, 6), '#ffffff');
      for (const k of [-1, 1]) { M.add('gloss', g.rod(P(0.035, 0, 0), P(-0.05, 0.012, 0.125 * k), 0.012, 3), '#e8eef4'); M.add('gloss', g.rod(P(-0.105, 0.005, 0), P(-0.135, 0.01, 0.05 * k), 0.008, 3), '#e8eef4'); }
      M.add('gloss', g.rod(P(-0.1, 0.01, 0), P(-0.14, 0.06, 0), 0.01, 3), '#ffb43b');
    }
    globeStand(M, g, cy);
  });
