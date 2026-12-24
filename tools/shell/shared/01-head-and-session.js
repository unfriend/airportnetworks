'use strict';
// ================================================================= shared space ==
// Shared rooms (docs/agents/shared-rooms.md; the plan as built: docs/history/plans/shared-space-plan.md; the rules come from
// docs/multiplayer.md and docs/shared-spaces.md).
// Headsets and desktop browsers join a room on the relay (relay/server.mjs), or, without one, peer to peer (one page
// hosts the room with the relay's rules, the others link to it: PeerSocket), or on this device alone. A room holds stations: a story
// at a spot in the room, each with its own clock and explore state, the same on every device. A headset runs
// live the station whose circle it walked into last, wherever it walks after (the others show as rings on the floor),
// placed at that station for everybody and with its narration coming from there; before it has walked into any circle it
// shows only the room (no Stories screen in a room: a story is reached by walking into its circle); desktop operators
// follow a station from a room map.
// Nobody outside a room is affected: until you join, only the Shared buttons show (and, in a headset, the menu:
// opened by a stick's click or two pinches of the left hand, with the story's panels, Exit, the settings, Sound check
// and the shared room inside).
//
//  HOST.collab  the session: relay, room, keys (echo suppression by value, optimistic writes, apply order),
//               members, the relay's clock, stations, the story hooks, presence, effects, the overlay hung in the
//               story's scene (previews, people, the shell's headset panel, notices) and the page's dialog
//  HOST.room    the room frame in a headset: its own local-floor and shared spaces, the alignment state
//               machine, two-point calibration, the saved frame with an anchor at mark A, reconciliation
//
// A story takes part with one object and two lines (section 7 of the plan): its factory returns
//   collab: { APP, scene: () => GL.scene, state, apply, view, setView, effect, hover, panel(p, yaw, q), place(o, s, q) }
// and its headset pointer code asks HOST.collab.ray(i, o, d) before its own raycast (a hit is the hover, kind
// 'shell'; a press then goes to HOST.collab.press(i)). It calls HOST.collab.effect(type, data) where it causes
// a one-shot effect itself. Debugging: window.__collabLog (the last 1000 events), localStorage collabDebug = 1
// (or #debug in a link) prints them as well.
(function () {
  const PROTO = 1;
  // the room's own format: bump when the room's keys, a shell circle's or the studio's records change shape, or the state of
  // a story with no COLLAB_V (better: it adds one first). Since networks-79 a story's state() with a COLLAB_V is no longer in
  // it (plan row SF): the room carries each story's state version (its COLLAB_V, the state's v; a station's view its sv) and
  // a device whose copy of the story has another neither applies it nor sends over a newer one (svStep, "the story's hooks")
  const FORMAT = 'networks-80';
  // networks-80 (17 December 2026, XM: extras as modules, the spaceships first): an extra's presence part and effects under
  // its own key (a headset's presence field x: { <key>: ... } in place of sh; the effects' key x.<key> in place of ships),
  // and the studio's goggles record may name the extra it starts (game, the flight when absent): an older device would
  // drop the ships of a newer one and read a goggles record it does not know
  // networks-79 (16 December 2026, RL): the room's key storylock ({ mode: 'all' | 'panels' | 'scenes' | '', by, at }; '' or
  // absent: off): one lock for every circle's scene and panel, the panels only or the scenes only, over each circle's own lock
  // (an older device, which would let its grip move what the room locked, is refused by the room); and (SF) a station's view
  // gains sv, and the shell compares each story's state version itself: the last bump a story's state() needs (an older
  // device would apply a newer copy's state and write its own over it)
  // networks-78 (12 December 2026, PR): the room's key pres ({ on, id, nm, by, at }: presenter mode, written from a device in
  // developer mode while Everyone into one story holds; id the presenter's device, nm its name as written): every headset
  // but the presenter's points at nothing but its own menu (an older device, which would ignore it, is refused by the room);
  // and the room's key storiesoff ({ off: [story keys], by, at }, AC: written from a device in developer mode): those
  // stories' cards are shown at none of the room's All stories circles and the arc, and a pick of one there is refused
  // networks-77 (9 December 2026, HB): the Draw lab's hidden-balls scene gains the cut a+b1 (cut and pick may read ab1, verdict v_ab1; drawlab's COLLAB_V 3)
  // networks-76 (9 December 2026, HB): the Draw lab's state() changes shape (its scene Hidden balls: ctl.hidden gains the
  // crowd, cut, size, blink, pyramid, the verdicts v_a, v_b1, v_b2, v_c and the pick; drawlab's COLLAB_V 2)
  // networks-75 (8 December 2026, V2): the studio's data network record (w.<id>) gains grab and view ('edit' when only
  // editing may move it or change its view; absent: anyone, a visitor too) and card (the node card's shared place, { p, q,
  // ts, h }: in the items' frame, moved by hand with ts and h: 1 while held; absent: beside the network); an older device
  // would drop them, its visitors neither moving the network nor changing its view, its card beside the network
  // networks-74 (8 December 2026, P5): the studio's group record (g.<id>) gains pf, a placed prefab's link (its prefab's
  // scene, path and name, the version it holds and one Undo kept out, its pose, each record it placed by both ids,
  // unlinked); an older device would drop it, and its copies would follow their prefabs no more
  // networks-73 (8 December 2026, NA): the studio's data network record (w.<id>) gains the look, nodeK, nodeB, picK, linkW,
  // linkB and nameK (node size and brightness, picture size, link thickness in pixels and brightness, name size), each
  // kept only when it differs from 1; an older device would drop them and draw the network as made
  // networks-72 (8 December 2026, v330): the room's key rec ({ on, by, at }: Record every device, written from a device in
  // developer mode): every device in the room records a run log (with the hand lines) while it is on, at most 30 minutes;
  // an older device would record nothing
  // networks-71 (8 December 2026, v329): the room's key hush ({ on, by, at }: no join and leave sounds on any device in the
  // room, written from a device in developer mode), and a station's clock may carry hold ({ by, at }: a story picked at a
  // circle held at 0, paused, until the presser's own copy has loaded, at most 30 s); an older device would play the
  // sounds and start the story on its own as the pick came
  // networks-70 (8 December 2026): the room's keys reset ({ at, by }: every other headset's settings back to the defaults,
  // once) and fresh ({ on, by, at }: every headset that joins starts from the defaults), written from a device in developer
  // mode; an older device would ignore both and keep its settings
  // networks-69 (7 December 2026): the room's key same ({ on, st, story, by, at }: Everyone into one story, written from a
  // device in developer mode); an older device would ignore it, walk out of the story and show every circle while it holds
  // networks-68 (airports on the template): airports' state() is now the shared XDEF form (v 1): closeMode, closeK, closed
  // (the airports closed by hand, a list of ids), sel, pathEnds ([from, to] or null), hubsBy, color, pillars, routes, iso
  // networks-67 (step 17): a data network's record (w.<id>) gains kinds, hide, layers and marks (the link kinds drawn, the
  // hub kinds hidden, the layers on, the map's labels off); an older device would drop them and write the record back without
  // them, losing the circle's kinds, hubs and layers
  // networks-66 (slice N2): the studio's state() gains w.<id> (a data network's record) and wr.<id> (its selection at the
  // circle: the pack's fingerprint, at most 12 nodes, the moment); an older device would drop both and show no network
  // networks-64 (v259): the studio's state() gains n.<id> (a network's record) and nr.<id> (its room outcome: the game, the
  // nodes as member or item ids, the threads, the room's best; Small World); an older device would drop both and play no game
  // networks-63 (v238): the Back into the cell story's state() has pw, the example pathway picked (its COLLAB_V 6); an
  // older device would ignore it and show the room's pick without the pathway's highlight
  // networks-62 (v237): the crowds story's state() keeps four more controls per scene (crowds_fall, crowds_minpx,
  // crowds_sure, crowds_cap); an older device would ignore them and cull differently from the rest of the room
  // networks-61 (v215): look's subs is the room's default for subtitles, each headset's own choice over it (never sent);
  // an older device would take it as the room's setting and write it for everyone when it changed its own
  // networks-60 (v214): the room's key menus ({ full, by, at }: the headsets' menus limited, the default, or full); an older
  // device would ignore it and show every headset the full menu
  // networks-54 (v170): a station's key st.<id>.arr (the copy of its story it runs: an arrangement on the relay,
  // tools/engine/SPEC.md); an older device would play the story as its own
  // networks-48 (v153): the room's key pcam (the desktop preview camera's place) and a camera's presence pc
  // networks-49 (v154): the studio's cubes switch cubes (a cube's show and hide lists, a sequence's show and hide events and a
  // press's show and hide entries may name a cube; an older device would keep the ids and let a switched-off cube act)
  // networks-51: the output page (MIDI and OSC, output.js): the studio's records gain send entries and a motion's beat, its
  // state sw.<id> (an outside switch) and bt (the room's beat), the effect send; hello and presence gain out
  // networks-52: v158, the studio's records gain stream entries (stream) and a trail (trail), a recorded path sync/beats, a
  // sequence beats and the event kinds press and send, the scene's settings hands, and the room's beat bt its bar
  // (tools/output/SPEC.md, "v158")
  // networks-53 (v164): a studio object's anim may be 'move' (As it moves: its clip follows the distance it covers) with
  // an optional idle (the clip it stands with) and strideK; an older device would refuse the record (bad) or drop them
  // networks-59 (v208): the cell story's (ppicell) collab.state() gains net (the id of a network shared through the
  // relay, absent for the built-in one), its own v 5; an older device would ignore it and draw the built-in map.
  // networks-58 (v207): the cell story's (ppicell) collab.state() gains lim (the Network tab's limits: links drawn,
  // least support, the Atlas's reliability levels, the places counted, grouping), its own v 4; an older device would
  // ignore it and draw the map without limits.
  // networks-57 (v205): the cell story's (ppicell) collab.state() gains cx (a complex picked) and its cell's sides and
  // complexes controls (v 3); an older device would ignore them and show another judgement
  // networks-56 (v197): a studio shape's record may be shape: 'goggles' (the VR goggles, worn with flight.js); an older
  // device would take the record as bad and drop it
  // networks-55 (v172): a circle's record (st.<id>) may carry ask: 'walk' or 'ask' (its own way in, beating the room's
  // look.ask); an older device would ignore it and write the record back without it
  // A format is compared by its number (networks-<n>; 0 for any other): a room on the relay moves on to a newer one, never
  // back (relay/server.mjs's takeOver, v136), so a device refused by an older room waits for it, and one refused by a newer
  // room reloads
  const fmtN = v => { const m = /^networks-(\d+)$/.exec(v || ''); return m ? +m[1] : 0; };
  // a room's keys as an older format wrote them, brought to this one (a kept copy, collabRoom.<code>, written by an older
  // app; a room on the relay still of an older version as this device joins it): one step per format from the key's, each
  // a function of the Map of keys giving it back. Empty: every bump so far (29 to 43) only added fields and keys, which the
  // stories' apply() and the shell read leniently; a bump that changes what a value means adds its step here
  const MIGRATE = {};
  function migrate(keys, from) {
    const a = fmtN(from), b = fmtN(FORMAT);
    if (!a || a >= b) return keys;
    for (let n = a; n < b; n++) { const f = MIGRATE['networks-' + n]; if (typeof f === 'function') try { keys = f(keys) || keys; } catch (e) { /* that step's own slip: the keys as they were */ } }
    return keys;
  }
  const BROWSER = (/OculusBrowser\/(\d+)/.exec(navigator.userAgent) || [])[1] || '';   // Quest Browser's version (shared spaces differ by it)
  const EYE = 1.6;               // a standing eye height (m): a station's rig hangs this high over its spot
  const AHEAD = 1.4;             // a station's content floats this far in front of its spot
  // your station: within 1.1 m of its spot for a second, kept until you walk into another one. Arrange all's spots are
  // 2.4 m apart, so two stations never compete for one person
  const NEAR = 1.1, DWELL = 1000;
  const DRIFT = 0.25;            // a story further than this from its station's clock jumps
  // Arrange all: two rows in front of you (sixteen stories: 8, and 8 right behind them; a shorter second row stands in the gaps), spots 2.4 m apart, the first row
  // 1.2 m ahead, the second 2.6 m behind it (about 17 m x 4 m of floor); every station faces away from you, so its content
  // floats beyond its spot
  const ROW = { gap: 2.4, ahead: 1.2, back: 2.6 };
  const PANEL_HOME = { p: [-0.56, 0.04, -0.86], yaw: Math.atan2(0.56, 0.86) };   // where every story hangs its panel
  const COLORS = ['#46d9ff', '#ff5ad9', '#3ee08f', '#ffb43b', '#9db4ff', '#ff7a59', '#c3e85a', '#f2f6fc'];
  // a person's name until they pick one: gender-neutral handles (the owner, 8 December 2026: "all genderneutral and cool
  // hacker names"), short enough for a name tag; more of them than headsets at an event, and a free one taken on joining
  // (nameFree)
  const NAMES = ['Binary', 'Buffer', 'Byte', 'Cipher', 'Cobalt', 'Codec', 'Delta', 'Echo', 'Flux', 'Fuse', 'Ghost', 'Glitch',
    'Helix', 'Hex', 'Jinx', 'Kernel', 'Kilo', 'Lumen', 'Neon', 'Nova', 'Octal', 'Onyx', 'Patch', 'Pixel', 'Prism', 'Pulse',
    'Quark', 'Radix', 'Raster', 'Root', 'Rune', 'Spark', 'Static', 'Sudo', 'Vector', 'Volt', 'Vortex', 'Wire', 'Zenith', 'Zero'];
  // (until v331 the names were scientists' first names, kept by Another name: one of those is let go once, v332)
  const OLD_NAMES = ['Ada', 'Alan', 'Barbara', 'Dorothy', 'Emmy', 'Erwin', 'Grace', 'Hedy', 'Karl', 'Lise', 'Marie',
    'Niels', 'Paul', 'Rosalind', 'Tim', 'Vera'];
  const ST_RE = /^st\.([\w-]{1,32})$/;
  // peer to peer (no relay): PeerJS's introduction server knows the room by an id with this app's prefix and the shared
  // state's format (devices of another version never meet); Cloudflare's STUN server is the only ICE server (no TURN:
  // the devices share a network that lets them link directly). The device holding the id hosts the room.
  const PEER_PREFIX = 'lbinet-', ICE = [{ urls: 'stun:stun.cloudflare.com:3478' }];
  const PEER_LIMIT = 8000;       // the introduction server must answer within this as a room is joined, else this device only
  const SILENT = 6000;           // a host not heard from for this long may have gone (guests ping it every 2 s)
  const TAKE = 1500;             // taking over: each waits this long for every member in the room longer than it
  const WHO_GONE = 15000;        // a person followed (a page) gone from the members this long while this page is connected has left
  const IS_HEADSET = /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent);
  const DEV = IS_HEADSET ? 'headset' : /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'phone' : 'screen';   // (a headset hosting hands over to a screen)
  const peerId = code => PEER_PREFIX + FORMAT + '-' + code;
  const kPlay = id => 'st.' + id + '.play', kX = id => 'st.' + id + '.x', kPanel = id => 'st.' + id + '.panel', kView = id => 'st.' + id + '.view';
  const kPlace = id => 'st.' + id + '.place';   // where the station's scene floats ({ x, y, z } from where the story puts it) and its size (s)

  // (this device's remembered keys and test switches, through the shell's one store: nothing or '' removes a key; the
  // settings themselves are each a def of HOST.settings, beside their owners below)
  const get = k => HOST.settings.raw(k), put = (k, v) => HOST.settings.put(k, v);
  // A copy of the app that offers a relay of its own (v116): on a host listed here, while no relay is in use, the Shared
  // dialog and the headset menu offer it (homeOffer), and the studio asks it for its scenes (relayFind); its password
  // entered and accepted (there, or where a 401 of its asked for it), this device keeps it and uses that relay from then
  // on, as a relay typed in (homeTry, authSaw); without it rooms run peer to peer, and Forget the password (out of a room)
  // goes back to that. Keyed by the page's host, so never this machine, a LAN or the tests (HOST.collab.homeRelay(url)
  // offers one there). v120 (the owner, 6 November 2026): the main site on GitHub Pages (branch main) offers the relay the
  // owner's Coolify runs from main as well, at main.lab.lbi-netmed.com (--proxy 1 --public --scenes r2 and a password;
  // its --public allows https://stories.lbi-netmed.com). The test place (branch dev, stories.lab.lbi-netmed.com) is
  // served by its own relay and needs no entry; until v120 the table was empty and the main site's rooms peer to peer
  const HOME_RELAY = { 'stories.lbi-netmed.com': 'https://main.lab.lbi-netmed.com' };
  const HOME = { o: null, state: '' };   // o: a test's own offer (null: the table's); state: '', 'checking', 'wrong', 'limit', 'away'
  const homeRelay = () => { if (HOME.o !== null) return HOME.o; try { return HOME_RELAY[location.hostname] || ''; } catch (e) { return ''; } };
  // listeners added here belong to the shell: a story change must not remove them
  const quiet = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
  const J = v => JSON.stringify(v === undefined ? null : v);
  const any = a => a[Math.floor(Math.random() * a.length)];
  // the name this device's person picked ('' none); an old list's name kept by Another name is let go, once (v332)
  const ownName = () => {
    const s = get('collabName');
    if (s && !get('collabNames2') && OLD_NAMES.includes(s)) { put('collabName', null); put('collabNames2', '1'); return ''; }
    if (!get('collabNames2')) put('collabNames2', '1');
    return s || '';
  };
  const rid = n => { const a = 'abcdefghijkmnopqrstuvwxyz0123456789'; let s = ''; for (const b of crypto.getRandomValues(new Uint8Array(n))) s += a[b % a.length]; return s; };
  // wall-clock ms (a monotonic clock may stand still while a device sleeps; the relay's offset absorbs any jump)
  const clock = () => Date.now();
  const r3 = x => Math.round(x * 1000) / 1000;
  // a story's entry in the list (HOST.meta: also a page that is not one of the stories, as the studio); one this
  // device does not know yet (a newer copy of the app put it in the room) gets a stand-in whose card says this device
  // needs an update (HOST.unknown; HOST.live offers the update)
  const meta = key => KINDS[key] || (HOST.meta ? HOST.meta(key) : HOST.list.find(s => s.key === key)) || (HOST.unknown ? HOST.unknown(key) : undefined);
  // Two kinds of circle that are the shell's own, not stories (v104; the owner, 2 November 2026: "a circle with all stories
  // that looks exactly like the single player story menu", and "a 'back to the lobby' circle where the headsets go back to
  // the lobby"). All stories: st.<id> = { story: 'all' (its cards show) or the story picked there, kind: 'all', sync, x, z,
  // yaw, and for the room's first one arc: true while it is the room's arc, false once it became a circle (v109: arcStep) };
  // Back to the lobby: { story: 'lobby', kind: 'lobby', x, z, yaw }. Never in stories/list.js and never started:
  // their key names their look (title, colour, icon) wherever a station's is taken
  const KINDS = {
    all: { key: 'all', kind: 'all', kick: 'Every story', title: 'All stories', col: '#cfeeff', icon: 'all.stories', desc: 'Every story, chosen here by whoever stands in the circle' },
    lobby: { key: 'lobby', kind: 'lobby', kick: 'The lobby', title: 'Back to the lobby', col: '#9fe5bf', icon: 'all.lobby', desc: 'Walk in to leave your story and see every circle again' },
  };
  const ALL = 'all', LOBBY_ST = 'lobby';
  const lookKey = s => s.kind || s.story;   // (a station's look: its kind's, else its story's)
  // the story a station runs ('' none: an All stories circle showing its cards, the lobby)
  const runs = s => (s && !(s.kind && s.story === s.kind) ? s.story : '');
  // a station's title in lines and lists: "All stories" (with the story picked there), "Back to the lobby", a story's
  // (a studio circle whose state names a scene: "Studio: <scene>", sceneOf below)
  const stTitle = s => (s.kind === ALL ? 'All stories' + (runs(s) ? ': ' + meta(s.story).title : '') : sceneOf(s) ? HOST.page(s.story).title + sceneOf(s) : meta(lookKey(s)).title);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mmss = t => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const fwd = yaw => [-Math.sin(yaw), -Math.cos(yaw)];   // a yaw's forward on the floor (x, z): yaw 0 faces -z

  // the relay's password: whether one is wanted, and the one being tried (below, "the relay's password"; here, as the log
  // reads it)
  const AUTH = { at: '', base: '', state: '', tryT: '', tryAt: '', t401: 0 };
  let KNOWN_T = null;   // (the passwords kept here, as secretless reads them: read once, forgotten as tokenKeep or another tab writes them)
  // ------------------------------------------------------------------ log --
  const LOG = window.__collabLog = [];
  LOG.n = 0;   // entries are numbered (the relay's copy goes on from the last one sent)
  let DEBUG = get('collabDebug') === '1';
  // the headset bench's own room (R1, tools/bench/SPEC.md 32; "the bench room" below): code, the one this page joined for a
  // bench job or rejoins after that job's reload; keep, the one whose copy room keep writes now (the only copy a bench room
  // ever leaves here). Its lines in this log say bench: 1, so the owner's automatic log never takes them for a worn headset's
  const BN = { code: '', keep: '', swept: new Set() };   // (swept: the bench rooms the boot's sweep forgot, this page only)
  // An entry's own fields (t, n, ev) are never a caller's: a field of data with one of those names is kept as _t, _n or _ev
  // (v383: the update order's lines passed the order's id as n, so their n was no number, never above the upload's mark,
  // and they never reached the relay's copy; a count passed as n went back in the numbering the same way). Callers give
  // such a value a name of its own (order, count, frames ...); the rename here is only the net, so nothing is lost.
  const LOG_OWN = new Set(['t', 'n', 'ev']);
  function log(ev, data) {
    data = data ? secretless(data) : data;   // (never a relay's password: this log goes to the relay with a headset's)
    const bn = !!BN.code && (C.code === BN.code || (!!data && data.code === BN.code));
    const e = { t: Math.round(performance.now()), n: ++LOG.n, ev };   // (n: the line's number, only rising)
    if (data) for (const k of Object.keys(data)) e[LOG_OWN.has(k) ? '_' + k : k] = data[k];
    if (bn) e.bench = 1;
    LOG.push(e);
    if (LOG.length > 1000) LOG.splice(0, LOG.length - 1000);
    if (DEBUG) console.log('[shared]', ev, data || '');
  }
  // the room lines of a run log (v330, notes.js roomLine; docs/agents/shell.md, "Room lines"): the relay's socket closing,
  // reconnecting, a lost room and whether this device brought it back, each welcome, a version refusal, peer to peer or this
  // device and back to the relay. Only while a run log records: o is a function, so nothing is built otherwise
  function rline(what, o) {
    const N = HOST.notes;
    if (!N || typeof N.roomLine !== 'function' || !N.running()) return;
    try { N.roomLine(what, Object.assign({ code: C.code, via: C.via || '' }, o ? o() : null, benchIs(C.code) ? { bench: 1 } : null)); } catch (e) { /* never in the way */ }
  }
  // the shell's sound effects (sfx.js, HOST.sfx; on unless turned off): in a headset each comes from where it happens
  // (scene coordinates: the menu, a station's spot, a person), on a screen plain stereo (pan, -1 .. 1). sfxN counts the
  // sounds played, so a press that made a sound of its own (a lock, the menu closing) gets no click on top
  const sfx = (name, at, o) => {
    if (!HOST.sfx) return null;
    try { return HOST.sfx.play(name, Object.assign({ at: HOST.session && at ? [at.x, at.y, at.z] : null }, o)); } catch (e) { return null; }
  };
  const sfxN = () => (HOST.sfx ? HOST.sfx.count() : 0);
  // a point in room coordinates in the headset's scene (null on a screen, or before the room is aligned)
  const roomAt = (x, y, z) => (HOST.session && R.aligned ? new THREE.Vector3(x, y, z).applyMatrix4(R.m) : null);

  // -------------------------------------------------------------- session --
  const C = {
    id: rid(12), relay: get('collabRelay') || '', linked: false, served: null, detecting: null,
    code: '', ws: null, status: 'off', note: '', want: false, welcomed: false, took: false, refill: null, tries: 0, timer: 0, heard: 0, pingAt: 0,
    local: false, probeAt: 0, probing: false, openTimer: 0, creating: false,   // a room on this device (no relay reached): see LocalSocket
    // how the room runs: 'relay', 'peer' (peer to peer: see PeerSocket) or 'local' (C.local: this device only); peer: the
    // introduction server ('' PeerJS's public one, 'off', or host[:port][/path]); the rest: a peer-to-peer room's host change
    via: '', peer: get('collabPeer') || '', peerNew: false, newTries: 0, peerFail: false, peerWait: 0, peerRetake: 0, lastRole: '',
    takeover: false, next: '', spare: null, spareAt: 0, spareN: 0, seqMax: 0, busy: 0,
    keys: new Map(), synced: new Map(), pending: new Map(), cid: 0, members: [], xb: null, clockAt: 0, clockT: 0, rm: null,
    offset: 0, samples: [], rtt: 0,
    name: ownName() || any(NAMES), color: get('collabColor') || any(COLORS), hereSet: null,
    rooms: null, roomsErr: '', roomsAt: 0,
    // rooms on this network: the network's id (a short hash, never the address; where it came from: 'relay', 'stun' or
    // 'pretend'; whether it was found: '', 'finding', 'found' or 'none'), the rooms found on it, and the room this device
    // joined by itself (auto: its code)
    net: '', netSrc: '', netState: '', netBusy: null, netAt: 0, pretend: '', near: null, nearErr: '', nearAt: 0, nearBusy: false, auto: '', autoRid: '', made: '', rejoining: false, stranger: '',
    listing: { dialog: false, menu: false },   // (the dialog and the headset's menu, open: what pump may update)
    st: [], stById: new Map(), mine: '', live: '', picked: false, follow: '', zone: '', cand: '', stood: new Set(), candAt: 0, going: new Map(), goAt: 0,
    // (the page's own first story under a room's address, index.html's boot: no one's pick, so it never stops a station followed
    // while it loads nor picks at an All stories circle, and once the room has chosen it is not started at all: booting)
    boot: '',
    // a person followed (a page only): their member id and name, where their presence last put them, since when they are
    // gone from the members (0: there), and the name of one who left (said in the dialog while their last station stays)
    who: '', whoName: '', whoSt: '', whoGone: 0, whoLeft: '',
    pres: new Map(), presOff: new Map(), rays: new Map(), hov: new Map(), presAt: 0, deskAt: 0,
    cur: null, hook: null, ready: false, guard: 0, hush: false, pumpAt: 0, stage: null,
    // the All stories circles: the live station's story and session as last applied, a page showing its Stories screen for
    // one, and the first headset's circle and a page's arc (autoAll: tests turn both off, with HOST.collab.autoAll(false) or
    // localStorage collabAutoAll = off before the page loads; allpFor: the room it was tried in, allpAt: since when)
    liveSig: '', cardsOpen: false, autoAll: get('collabAutoAll') !== 'off', allpFor: '', allpAt: 0,
    // the room's arc (arcStep): a page's own (arcFor: the room it was made in, arcAt: since when), this page leaving it by
    // hand ('code|id': not followed again by itself) and the live station taken as the arc ('': walked into, or followed)
    arcFor: '', arcAt: 0, arcOff: '', arcd: '',
    // the room's version as the relay last said it (its welcome, its refusal, a 409), and since when this device has waited
    // for an older room to move on (status 'older'); what the relay can do (its /api/ping: versions, reload) and for which
    roomVer: '', olderAt: 0, caps: null, capsFor: '', capsBusy: null,
  };
  // what is shown for a key: our own unacknowledged write, else the room's value
  const val = k => { const p = C.pending.get(k); if (p) return p.v; const e = C.keys.get(k); return e ? e.v : undefined; };
  // Two headset menus in a shared room (v214; the owner, 26 November 2026: "limited menu (which should be the default in
  // shared rooms)"): limited, one short page for visitors (limitedPage), or full (the tabs, as ever). The room's key menus
  // ({ full, by, at }; absent: limited) says which, set from a page's Shared dialog or a full menu's Circles tab. Staff
  // unlock this headset alone by holding both sticks down for 2 s (HOLD, in sticks): never stored, never in a state() or a
  // key, not developer mode; locked again by another hold, joining or leaving a room, the session's end and the headset
  // taken off (its session hidden). Outside a room, in a phone's AR and in camera mode: the full menu, as before. Tests:
  // localStorage collabMenus = full before the page loads (force), as collabAutoAll; HOST.collab.menuLevel()
  const ML = { full: false, code: '', s: null, force: get('collabMenus') === 'full', at: 0, why: '', lim: false };   // (lim: a test's limited menu with no room, V2)
  const roomMenusFull = () => { const v = val('menus'); return !!(v && v.full === true); };
  // both sticks held down in a shared room: the staff unlock (sticks). since: when both went down (0: not both), first and
  // src: the first press of the two (a brief click of both still counts as that one click), last: the last frame seen
  // with both down (a gap restarts the hold), eat: no click counts until both are let go
  const HOLD = { ms: 2000, gap: 500, since: 0, first: 0, src: null, ch: false, last: 0, done: false, eat: false };
  const holdReset = () => Object.assign(HOLD, { since: 0, first: 0, src: null, ch: false, last: 0, done: false, eat: false });
  // Subtitles in a room (v215; the owner, 26 November 2026: "make subtitles per headset", then "add a room default for
  // subtitles too"): look's subs is the room's default (the page's Shared dialog, a full menu's Circles tab); a headset's
  // own choice there (its menu's Subtitles row, a phone's sheet) is SUBO: never sent, never stored, forgotten on joining
  // or leaving a room and as a session starts or ends, and dropped when the room's default changes (the staff's switch
  // always shows). Outside a room the device's own (HOST.xr, xrSubs)
  const SUBO = { on: null, code: '', s: null, d: false };
  const subsDefault = () => { const L = lookKept(); return !!(L && L.subs); };
  function subsOwn() {
    if (SUBO.on === null) return null;
    if (SUBO.code !== C.code || SUBO.s !== R.session) { subsForget('stale'); return null; }
    if (SUBO.d !== subsDefault()) { subsForget('default'); return null; }
    return SUBO.on;
  }
  function subsForget(why) { if (SUBO.on === null) return; SUBO.on = null; log('subtitles own dropped', { why }); }
  function setSubsOwn(on) {
    if (!C.code) return false;
    Object.assign(SUBO, { on: !!on, code: C.code, s: R.session, d: subsDefault() });
    log('subtitles own', { on: !!on });
    changed();
    return true;
  }
  function setSubsDefault(on) { SUBO.on = null; return setLook({ subs: !!on }); }
  function menuLock(why) {
    holdReset();
    if (!ML.full) return;
    ML.full = false; ML.why = why; ML.at = performance.now();
    log('menu level', { full: false, by: why });
  }
  // a value as echo suppression compares it: a moving thing's (a station, its scene, panel and view: SM_RE) without when it
  // was written and whether it was still held (ts, h: smoothing, below), so the same place written again is no change
  const SM_RE = /^st\.([\w-]{1,32})(?:\.(place|panel|view))?$/;
  const bare = v => { if (!v || typeof v !== 'object' || Array.isArray(v) || !('ts' in v || 'h' in v)) return v; const o = Object.assign({}, v); delete o.ts; delete o.h; return o; };
  const sig = (k, v) => J(SM_RE.test(k) || k === 'pcam' ? bare(v) : v);   // (pcam, the preview camera's place: also a move by hand)
  const now = () => clock() + C.offset;   // the relay's clock
  // camera mode (v124, "camera mode" below): a phone filming the room in AR; on while its session runs (want: Start pressed;
  // sess: the session its own request gave, the only one that is the camera's). Its kind is 'cam' (the relay's members,
  // presence), never a headset's
  const CAM = { pk: '', ok: null, want: false, wantAt: 0, asked: 0, sess: null, on: false, link: false, phase: 'off', err: '', el: null, src: null, srcBusy: false, noHit: false,
    hit: null, hitAt: 0, drawAt: 0, hidden: false, hintAt: 0, panels: true, people: true, subs: false, list: false, taps: [], sent: new Set(), pc: false };
  // the desktop preview camera (v153, "the preview camera" below): camera mode's observer on a desktop page, CAM.on with
  // CAM.pc, in a pretend headset session the shell makes (want: Start pressed; sess: the pretend session; cur: the pose shown
  // now, { p, q, fov } in room coordinates; edit: changed here and not yet written; auto: Follow what it looks at; held: the
  // keys held for smooth moving, code -> move; mo: its moving now (pcMotion); lock: the mouse caught; opt: this device's own
  // Speed, Keys, Labels and Cards, kept in localStorage). PCP: a headset placing it (the menu's Place the preview camera:
  // the next trigger press)
  const PC = { want: false, wantAt: 0, sess: null, link: false, phase: 'off', err: '', el: null, cur: null, def: true, edit: false, runT: 0, drag: null, seenAt: 0, idle: false,
    list: false, auto: true, autoAt: 0, patch: null, keys: false, drawAt: 0, why: '', m: null, vs: null, fov: 60,
    held: new Map(), mo: null, shift: false, lock: false, lockNo: false, opt: { speed: 'normal', keys: 'smooth', mouse: 'catch', labels: true, cards: true } };
  const PCP = { on: false, at: 0 };
  // the output page (MIDI and OSC, output.js, loaded on demand: "the output page" below): on while this page runs as it;
  // link: the page's link had &output; busy: output.js loading
  const OUT = { on: false, link: false, busy: null, err: '' };
  const kind = () => (HOST.session ? (CAM.on ? 'cam' : HOST.mode === 'immersive-ar' ? 'ar' : 'vr') : 'desktop');
  // in the room with the others, or elsewhere (a desktop always): only people here calibrate. Passthrough (AR)
  // counts as here; in VR the shell's panel asks once per room (askHere), and the answer is kept per room code
  // (in a room on this device there are no others: a headset is always here; a camera always is)
  const here = () => { const k = kind(); return k === 'cam' || (k !== 'desktop' && (C.local || (C.hereSet !== null ? C.hereSet : k === 'ar'))); };
  const askHere = () => !!(C.code && !C.local && kind() === 'vr' && C.hereSet === null);
  const heres = () => { try { return JSON.parse(get('collabHere') || '{}') || {}; } catch (e) { return {}; } };
  // (v222: looked up in a map made again only when the members list is another one or another length (the relay sends a
  // new list; a test pushes into it), not searched each frame per person)
  const MEM = { list: null, n: -1, by: new Map() };
  const member = id => {
    const L = C.members;
    if (MEM.list !== L || MEM.n !== L.length) { MEM.list = L; MEM.n = L.length; MEM.by = new Map(); for (const m of L) if (m && !MEM.by.has(m.id)) MEM.by.set(m.id, m); }
    return MEM.by.get(id);
  };
  // A fresh shared space (key sg, { n, by, at }): Quest Browser keeps one shared space per page address, and two
  // Quest 3s each kept their own copy of one (2.6 to 3.4 m apart by the tape, session after session). The relay
  // also serves the app under s/<n>/, so a room can move every page to a new address, where the headsets make a new
  // space together. SG: this page's generation (0: the app's own address); appRoot: that address. Both are the page's
  // (HOST.appGen, HOST.appRoot: the one test, which HOST.mods fetches the shell's modules by, 17 December 2026)
  const SG = HOST.appGen, appRoot = HOST.appRoot;
  // this page has just moved to a fresh shared space (spaceMove): said once on the page and once in the headset
  const FRESH = { page: false, xr: false };
  try { FRESH.page = FRESH.xr = sessionStorage.getItem('collabFresh') === String(SG); sessionStorage.removeItem('collabFresh'); } catch (e) { /* storage blocked */ }
  const FRESH_TEXT = 'Moved to a fresh shared space. Start AR on one headset first and wait for "Room ready", then the others, one by one.';
  const liveSt = () => (C.live ? C.stById.get(C.live) || null : null);

