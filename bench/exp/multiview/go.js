// A bench script step (tools/bench/bench.mjs script bench/exp/multiview/go.js --args '{"q":"three=128&n=0"}' --need any
// --hs <the Quest's id>): run on the app's page in bench mode, it leaves the app for the multiview test page with those
// address options and #bench=on, three seconds after this step's result has gone back. The app's bench page comes back
// with: node tools/bench/bench.mjs send open --to adb --hs <the Quest's id>
const q = String((args && args.q) || '');
if (!/^[a-z0-9=&.]{0,80}$/i.test(q)) throw new Error('args.q: address options such as three=new&mv=1&n=200');
const url = new URL('bench/exp/multiview/mv.html', document.baseURI);
url.search = q;
url.hash = 'bench=on';
setTimeout(() => { location.href = url.href; }, 3000);
return { going: url.pathname + url.search + url.hash };
