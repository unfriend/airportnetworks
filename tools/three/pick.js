// A harness page's one three.js tag (three.js stage 1, plan row TJ; tools/three/README.md): it writes the tags of
// three.min.js (r187, the default since the flip) or, with ?three=128 in the page's address, three-r128.min.js, then
// three-compat.js, all from the app's folder (this script's own address less tools/three/pick.js). A page that must stay
// on r128 whatever its address says (the miniatures' harnesses, until step 11) puts data-three="128" on the tag.
(function () {
  var s = document.currentScript, base = s.src.replace(/tools\/three\/pick\.js(\?.*)?$/, '');
  var want = s.getAttribute('data-three') || new URLSearchParams(location.search).get('three') || '187';
  var file = { 128: 'three-r128.min.js', 187: 'three.min.js' }[want];
  if (!file) { console.error('tools/three/pick.js: three=' + want + ' is no copy (128 or 187): r187 taken'); file = 'three.min.js'; }
  document.write('<script src="' + base + file + '"><\/script><script src="' + base + 'three-compat.js"><\/script>');
})();
