// The ring of neighbours: sixty people as small spheres on a circle, each linked to the two on either side, and up to twelve
// long-distance acquaintances drawn straight across (EXRING_DATA.SHORT, made up from a seed). circle_r is the ring's radius,
// circle_short how many shortcuts show (eased: the next one fades in as the value passes it), circle_links the neighbours'
// links.
// a number with one decimal as the language on show writes it (4.4, 4,4): the parts' num() gives whole numbers only. Kept
// here, not in an engine file, so the set harness (tools/engine/shot.mjs) has it too; the text and explore mode read it as well
const num1 = x => (Math.round(x * 10) / 10).toLocaleString(LANG === 'en' ? 'en-US' : LANG);
SETS.circle = function (K) {
  const { THREE, clamp, rgb } = K;
  const set = K.newSet('circle');
  const D = EXRING_DATA, n = D.RN, R0 = 0.9;
  // the people: one instanced mesh, one draw
  const people = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 12, 8), K.fade(set, new THREE.MeshStandardMaterial({ color: 0x46d9ff, roughness: 0.4, metalness: 0.1 })), n);
  set.group.add(people);
  // the links: each person to the next K round the ring (n * K segments), then the shortcuts (MAXS segments)
  const nl = n * D.K, ns = D.MAXS, g = K.linesGeo(nl + ns), P = g.attributes.position.array, C = g.attributes.aCol.array, A = g.attributes.aA.array;
  const near = rgb('#46d9ff'), far = rgb('#ffb43b');
  const ends = [];
  for (let i = 0; i < n; i++) for (let d = 1; d <= D.K; d++) ends.push([i, (i + d) % n]);
  for (const e of D.SHORT) ends.push(e);
  for (let s = 0; s < ends.length; s++) { const c = s < nl ? near : far; C.set(c, 6 * s); C.set(c, 6 * s + 3); }
  set.group.add(new THREE.LineSegments(g, K.lines(set)));
  // made once, used in every update: nothing allocated per frame
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
  const at = new Float32Array(n * 3), top = [0, 0.3, 0];
  function update(S) {
    const r = R0 * clamp(S.circle_r, 0.3, 1.5), links = clamp(S.circle_links, 0, 1), short = clamp(S.circle_short, 0, ns);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      at[3 * i] = Math.cos(a) * r; at[3 * i + 1] = 0; at[3 * i + 2] = Math.sin(a) * r;
      people.setMatrixAt(i, m4.compose(v.set(at[3 * i], 0, at[3 * i + 2]), q, sc));
    }
    people.instanceMatrix.needsUpdate = true;
    for (let s = 0; s < ends.length; s++) {
      const [a, b] = ends[s];
      P[6 * s] = at[3 * a]; P[6 * s + 1] = 0; P[6 * s + 2] = at[3 * a + 2];
      P[6 * s + 3] = at[3 * b]; P[6 * s + 4] = 0; P[6 * s + 5] = at[3 * b + 2];
      const al = s < nl ? 0.45 * links : clamp(short - (s - nl), 0, 1);
      A[2 * s] = al; A[2 * s + 1] = al;
    }
    g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true;
    top[2] = -r;
  }
  return Object.assign(set, {
    params: { circle_a: 1, circle_r: 1, circle_short: 0, circle_links: 1 },
    update,
    anchors: { centre: [0, 0, 0], top: () => top },
    labels: [{ text: () => [T('x.short'), T('x.steps', num1(EXRING_DATA.facts.avgShort))], at: 'top', cls: 'amb', alpha: S => clamp(S.circle_short - EXRING_DATA.SHOWN + 1, 0, 1) }],
    cam: { default: [0, 38, 3.4, 0, 0, 0], top: [0, 85, 3.2, 0, 0, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Side'], ['top', 'From above']] }],
    explore() { return { circle_links: 1 }; },
  });
};
