// The Network switch at work: what netmap.js says of a place and a width, brought in and out by the clock, as plain numbers every set of a network reads. A file of helpers, not a set.
//   NETSHOW.step(V, on, sel, dt)   once a frame, before the sets: V = TRIP.view, on = X.net, sel = what is chosen ('': nothing; 'map:GRB2', 'body:liver' ..). Gives NETSHOW.now
//   NETSHOW.now   { net_routes .. net_heart (each network's share, 0 to 1), net_node, net_link (the coming in), net_dim (how far the place's light falls: 1 is down to 45 %), net_sel, net_xr (1 in a headset, where a name is written larger) }. The sets of the hall
//                 get it by Object.assign(S, NETSHOW.now); a wing's by its params(S, V), from V.nets
//   NETSHOW.off   null, or { why, near } while there is no network where one stands (the switch is greyed)
//   NETSHOW.ready[net] = () => true once its data are there: until then it is not begun
//   NETSHOW.lay(sets)              once a frame, after the sets' updates and before they are drawn: what is not a network keeps 45 % of its light (FX.of(set).gain's exposure), whichever wing it comes from
//   NETSHOW.light(dim, gain)       the same as a number, for a place whose light is its own
const NETSHOW = (() => {
  const IDS = Object.keys(NETMAP.NETS), now = { net_node: 0, net_link: 0, net_dim: 0, net_sel: '', net_xr: 0, net_shut: 0 }, own = {}; for (const k of IDS) { now['net_' + k] = 0; own[k] = -1; }
  const Z = { now, off: null, ready: {}, gone: 1, LEFT: .45, glass: 0, at: { at: 'hall', fork: '', organ: '' } }; let t = 0, out = 1, seenAt = '', seenF = '', seenW = 99, R = { on: [], off: null };
  // (one that is there or not, never half: come to its edge it opens or shuts by the clock, in so many seconds, wherever one stops; the town's grows out of our hall and goes back into it, and the flights over it give way to it. net_shut: 1 while the brain's is on its way out; its names go at once)
  const CLOCK = { regions: .42, vienna: .8, city: .7, touch: .5 }, part = { regions: 0, vienna: 0, city: 0, touch: 0 }; Z.ready.regions = () => Z.glass > .6;   // (the brain's own not before the head is of glass)
  // (a network of a way is begun once its set hangs there: its wing says so)
  const SET = { map: 'net_map', cells: 'net_cells', unit: 'net_unit', touch: 'net_touch', ending: 'net_end', regions: 'net_regions', beat: 'net_beat', seam: 'net_seam', skin: 'net_skin', flu: 'net_flu' }, here = k => { if (typeof WINGS === 'undefined' || k === 'body' || k === 'organ' || k === 'limb' || k === 'routes' || k === 'vienna') return true; if (k === 'city') { const v = WINGS.on.get('vienna'); return !!(v && v.up.lines); } const w = WINGS.on.get(WINGS.PLACE[Z.at.at]); return !!(w && w.up[SET[k] || 'net_small']); };
  Z.step = (V, on, sel, dt) => {
    now.net_xr = V.xr ? 1 : 0;
    Z.at.at = V.organ || 'hall'; Z.at.fork = V.fork || ''; if (!on && out >= 1 && now.net_dim === 0 && !t) { Z.off = null; return now; }      // (off, and gone: nothing to work out)
    if (Z.at.at !== seenAt || Z.at.fork !== seenF || Math.abs(V.lw - seenW) > 1e-4) { R = NETMAP.at(Z.at, V.lw + .30); seenAt = Z.at.at; seenF = Z.at.fork; seenW = V.lw; } Z.off = on ? R.off : null;
    out = on ? Math.max(0, out - dt / NETMAP.OUT) : Math.min(1, out + dt / NETMAP.OUT); if (!on && out >= 1) t = 0; else if (on) t += dt;
    const left = NETMAP.go(out * NETMAP.OUT); let dim = 0, young = t;
    for (const k of IDS) now['net_' + k] = 0;
    for (const k in CLOCK) {
      const q = R.on.find(q => q[0] === k), can = here(k) && (part[k] > 0 || !Z.ready[k] || Z.ready[k]()), to = q && can ? q[1] : 0; if (k === 'regions') now.net_shut = to && on ? 0 : 1; part[k] = !can ? 0 : to > part[k] ? Math.min(to, part[k] + dt / CLOCK[k]) : Math.max(to, part[k] - dt / CLOCK[k]); if (!part[k]) { own[k] = k === 'regions' ? t : -1; continue; }
      const a = part[k] * part[k] * (3 - 2 * part[k]) * left; if (own[k] >= 0) young = Math.min(young, t - own[k]); now['net_' + k] = a; dim += a;
    }
    for (const [k, a] of R.on) { if (CLOCK[k]) continue; const has = here(k) && (!Z.ready[k] || Z.ready[k]()); if (!has) { own[k] = t; continue; } if (own[k] >= 0) young = Math.min(young, t - own[k]); now['net_' + k] = a * left; dim += a * left; }
    if (!on && out >= 1) for (const k of IDS) own[k] = -1;
    const C = NETMAP.come(young); now.net_node = C.node; now.net_link = C.link; now.net_dim = Math.min(1, dim) * C.dim; now.net_sel = sel || ''; return now;
  };
  // how much of its light a place keeps under each network, and a set of it that stands closer to the network or farther from it (before the body's network the organs go grey, SETS.organs.grey, and dark; the wood of the brain goes dark round its one cell, the nose's pale tissue round the map's specks)
  // (bare: with the brain's network on the head stays quiet glass where the folds have shut again over it, until it has left the picture)
  const KEEP = { cells: .20, beat: .40, seam: .30, skin: .34, flu: .46, touch: .16, unit: .14, heart: .18, arm: .18, gate: .50, gene: .16, map: .16, synapse: .15, ending: .18, regions: .34 }, OWN = { 'brain:br_fold': ['net_regions', 1], 'brain:br_rim': ['net_regions', 1], 'brain:br_cell': ['net_touch', .42], 'brain:br_block': ['net_touch', .10], 'nose:ns_cut': ['net_map', .085], 'nose:ns_nuc': ['net_map', .11], 'muscle:mu_fibre': ['net_unit', .42, -3.02, -3.3] }, keep = k => (KEEP[k] === undefined ? Z.LEFT : KEEP[k]);
  // (own: from there on a width to there, where a set is the same thing as the one it takes over from)
  const ownOf = (O, lw) => (O[2] === undefined ? O[1] : O[1] + (keep(O[0].slice(4)) - O[1]) * Math.min(1, Math.max(0, (lw - O[3]) / (O[2] - O[3]))));
  // (a set may say its exposure anew in any frame: what it said last is kept beside what we made of it)
  let laid = 1;
  Z.lay = sets => {
    const body = now.net_dim * Math.min(1, now.net_body), all = Z.light(now.net_dim, 1), organs = 1 - now.net_dim * Math.min(1, now.net_body) * (.45 + .20 * Z.glass); if (typeof SETS !== 'undefined' && SETS.organs) SETS.organs.grey.value = body; const V = TRIP.view, x = Math.min(1, Math.max(0, (-1.04 - seenW) / .08)), quiet = 1 - .62 * (V.bare || 0) * x * (1 - now.net_dim * Math.min(1, now.net_regions)); if (all * quiet === 1 && laid === 1) return; laid = all * quiet;
    for (const id in sets) {
      const f = sets[id].fx; if (!f) continue; if (f.netOwn === undefined) f.netOwn = /(^|:)net_/.test(id); if (f.netOwn) continue;
      const k = id === 'organs' ? Math.min(all, organs) * (1 - .5 * now.net_dim * now.net_regions) * quiet : id === 'shell' ? all * quiet : OWN[id] !== undefined && now[OWN[id][0]] > 0 ? 1 - (1 - ownOf(OWN[id], seenW)) * now.net_dim : all, g = f.uGain.value; if (g.w !== f.netW) f.net0 = g.w; g.w = f.netW = f.net0 * k;
    }
  };
  Z.light = (dim, gain) => { let s = 0, l = 0; for (const k of IDS) { const a = now['net_' + k]; s += a; l += a * keep(k); } return gain * (1 - (1 - (s > 0 ? l / s : Z.LEFT)) * dim); };
  return Z;
})();
