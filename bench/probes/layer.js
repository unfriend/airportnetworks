// A bench probe (tools/bench/SPEC.md 10): which arm of the example story's headset-layer switch ran (hello.layer, v275:
// 'layer' took its headset code from layer.js, 'twin' its own pasted copy) and which shell modules have loaded. A job of
// the layer A/B is void when an arm's probe names the other one. Run it with the example story on show.
HOST.bench.probe('layer', async api => ({
  story: api.story(), ran: api.peek("HOST.factories.hello && HOST.factories.hello.layer ? HOST.factories.hello.layer.ran : ''"),
  loaded: api.peek("HOST.mods.loaded().join(' ')"), api: api.peek('HOST.layer ? HOST.layer.api : 0'),
}));
