// A harness page's one three.js tag (three.js stage 1, plan row TJ; tools/three/README.md): it writes the tags of
// three.min.js (r128) or, with ?three=187 in the page's address, three-r187.min.js, then three-compat.js, all from the
// app's folder (this script's own address less tools/three/pick.js). A page that must stay on r128 whatever its address
// says (the miniatures' harnesses) puts data-three="128" on the tag.
(function () {
  var s = document.currentScript, base = s.src.replace(/tools\/three\/pick\.js(\?.*)?$/, '');
  var want = s.getAttribute('data-three') || new URLSearchParams(location.search).get('three') || '128';
  var file = { 128: 'three.min.js', 187: 'three-r187.min.js' }[want];
  if (!file) { console.error('tools/three/pick.js: three=' + want + ' is no copy (128 or 187): r128 taken'); file = 'three.min.js'; }
  document.write('<script src="' + base + file + '"><\/script><script src="' + base + 'three-compat.js"><\/script>');
})();
