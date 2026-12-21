//#use head GL
// The picnic's scene: no three.js lights are used by its sets (each of its eleven programs lights itself from PLOOK's
// uniforms, sets/look.js), but the shared engine still keeps one sky light and a sun (the headset's labels and panels are
// built-in materials), and the stars, hidden: the picnic has its own sky (xrStars~2). The camera stands where you stand:
// a wide view, near enough for kneeling beside the face and lying in the grass.
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.03, 400);
  Object.assign(GL, { renderer, scene, camera, canvas });
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  const LIT = THREE.COMPAT ? THREE.COMPAT.LIGHT : 1;   // (pi on r187, whose lights are physical; three-compat.js)
  scene.add(new THREE.HemisphereLight(0xdde8ff, 0x1a2233, 0.85 * LIT));
  GL.sun = new THREE.DirectionalLight(0xffffff, 0.85 * LIT);
  scene.add(GL.sun); scene.add(GL.sun.target);
  // (the engine's stars, never shown here: the sky is the meadow's)
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute([0, 150, 0], 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1], 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
  scene.add(GL.stars); GL.stars.visible = false;
  GL.sets = {};
}
//#use FRAME frameOf buildSet sceneJoin PRIME primeCheck primeStep BUILD buildMs buildTurn updateSets~3 _vd viewDir narrowK lowK
//#use _yA keepCamera
// life size on the page too: the view never stands far behind where you stand, nor under the ground (the tutorial's)
function applyCamera(v) {
  viewDir(v, _vd); _vt.set(v[3], v[4], v[5]);
  GL.camera.position.copy(_vt).addScaledVector(_vd, v[2] * Math.min(GL.fit || 1, 1.25));
  GL.camera.position.y = Math.max(GL.camera.position.y, 0.12);
  GL.camera.up.set(0, 1, 0); GL.camera.lookAt(_vt);
}
// a small screen held sideways keeps its framing (resize)
const STRIP_FIT = 0;
//#use resize LV updateLight
