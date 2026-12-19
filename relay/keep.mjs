// --keep <file>: the rooms kept across restarts (relay/README.md, "The relay's files"; relay/docs/protocol.md, "Rooms across
// updates"). Made once by relay/server.mjs (ctx: the rooms, the bench's gone codes, makeRoom and check, the store's count by
// getStored and addStored); start() reads the file back and starts its timers. Nothing runs on import.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GID as BENCH_GID } from './bench.mjs';

export function makeKeep(ctx) {
  const { OPT, log, rooms, benchGone, makeRoom, check, str, CODE, MAX_KEYS, MAX_ROOM, MAX_ROOMS, STORE, BENCH_REMEMBER, getStored, addStored } = ctx;
  // ---- --keep <file>: the rooms kept across restarts (v136). Until then a restart (every deploy on Coolify) emptied every
  // room, and the pages still open made them again within a second, under the old app's version. Every room's code, app,
  // version, seq, keys and when it was last occupied (empty: as of writing, for one with members) go to <file> as JSON,
  // written to a temporary file beside it and renamed (never half a file), every 5 s when something changed and as the relay
  // stops (SIGINT, SIGTERM: a container stop), and read back as it starts (rooms expired meanwhile left out, every key
  // checked as a write is). With a rolling update the new relay may read the file before the old one wrote it as it stopped:
  // so for 2 minutes after the start the file is looked at every second, and what another relay wrote there is taken (a room
  // this relay does not have; one it read and that nobody has changed here since, when the file's is newer: its members
  // reconnect to it, 1012)
  const KEEP = OPT.keep ? path.resolve(String(OPT.keep)) : '';
  // (ok, err: whether the last write went in, and its error's code; v330: a Docker named volume new at /data took the image
  // folder's owner, root, and the relay running as node wrote nothing while /api/ping still said keep: so the file is written
  // once as the relay starts, and the start line and ping's keepOk say whether rooms are really kept)
  // (stuck: a file there that could not be read nor put aside: never written over, keepOk false with keepErr 'BADFILE')
  const KP = { dirty: false, busy: false, id: crypto.randomBytes(6).toString('hex'), mtime: 0, final: false, start: Date.now(), ok: null, err: '', stuck: false };
  function keepTouch() { if (KEEP) KP.dirty = true; }
  // (each room's keys as JSON kept until its next write, v219: every 5 s while anything changed, every room was stringified
  // again, up to 4 MB each)
  function keepOut() {
    const now = Date.now(), J = JSON.stringify;
    const one = r => {
      if (r.keepKeys == null) r.keepKeys = J(Object.fromEntries([...r.keys].map(([k, e]) => [k, { v: e.v, seq: e.seq, by: e.by }])));
      return J({ code: r.code, app: r.app, version: r.version, created: r.created, seq: r.seq, empty: r.members.size ? now : r.empty, ...(r.bench ? { bench: r.bench } : {}) }).slice(0, -1) + ',"keys":' + r.keepKeys + '}';
    };
    // (the bench's rooms keep their mark, and the codes of those gone stay remembered across a restart: SPEC 32.2)
    return `{"keep":1,"by":${J(KP.id)},"at":${now},"rooms":[${[...rooms.values()].map(one).join(',')}],"benchGone":${J(Object.fromEntries(benchGone))}}`;
  }
  function keepWrite(final) {
    if (!KEEP || KP.final || KP.stuck || (KP.busy && !final)) return;
    KP.dirty = false;
    const text = keepOut(), tmp = `${KEEP}.${KP.id}${final ? '-stop' : ''}.tmp`;
    const done = err => {
      KP.busy = false;
      keepSaid(err);
      if (err) { KP.dirty = true; return; }
      try { KP.mtime = fs.statSync(KEEP).mtimeMs; } catch { /* gone */ }
    };
    if (final) { KP.final = true; try { fs.writeFileSync(tmp, text); fs.renameSync(tmp, KEEP); done(); } catch (err) { done(err); } return; }
    KP.busy = true;
    // (the stop's write came meanwhile: it said how it went, so this one says nothing and only takes its temporary file away;
    // a rename that did run before it is written over by the stop's)
    const after = err => { if (!KP.final) return done(err); KP.busy = false; fs.promises.unlink(tmp).catch(() => {}); };
    fs.promises.writeFile(tmp, text).then(() => (KP.final ? null : fs.promises.rename(tmp, KEEP))).then(() => after(), after);
  }
  // the outcome of a write kept for /api/ping (keepOk, keepErr: the code only, never a path) and said when it changes (not
  // every 5 s while a folder stays unwritable)
  function keepSaid(err) {
    const code = err ? String(err.code || 'error').slice(0, 32) : '';
    if (err && (KP.ok !== false || KP.err !== code)) log(`--keep: cannot write ${KEEP} (${code}): rooms are NOT kept across restarts`);
    else if (!err && KP.ok === false) log(`--keep: ${KEEP} written again: rooms are kept`);
    KP.ok = !err; KP.err = code;
  }
  // the write at the start (v330): the rooms read back, or none, by the same temporary file and rename, so a folder the relay
  // cannot write is known at once. A file there that could not be read and could not be put aside is never written over: then
  // only the temporary file is tried (and removed: this relay's own)
  function keepProbe(state) {
    const tmp = `${KEEP}.${KP.id}.tmp`;
    try {
      fs.writeFileSync(tmp, state === 'stuck' ? '' : keepOut());
      if (state === 'stuck') {
        // (the folder can be written, but the file there is never written over: not kept, and said so, BADFILE)
        fs.unlinkSync(tmp);
        KP.stuck = true; KP.ok = false; KP.err = 'BADFILE';
        log(`--keep: ${KEEP} could not be read nor put aside: it is not written over, so rooms are NOT kept (move it away and restart)`);
        return;
      }
      fs.renameSync(tmp, KEEP); KP.dirty = false; KP.mtime = fs.statSync(KEEP).mtimeMs;
      keepSaid(null);
    } catch (err) {
      try { fs.unlinkSync(tmp); } catch { /* never made */ }
      keepSaid(err);
      // (written again by the 5 s timer, so keepOk comes back once the folder can be written, rooms changed or not)
      if (state !== 'stuck') KP.dirty = true;
    }
  }
  // the file read back: its rooms, each key checked as a write is (anything else left out); null: none, or not one
  function keepRead() {
    let text = '';
    try { text = fs.readFileSync(KEEP, 'utf8'); KP.mtime = fs.statSync(KEEP).mtimeMs; } catch (err) { return err.code === 'ENOENT' || err.code === 'ENOTDIR' ? null : { error: err.code || err.message }; }
    let o;
    try { o = JSON.parse(text); } catch { return { error: 'not JSON' }; }
    if (!o || o.keep !== 1 || !Array.isArray(o.rooms)) return { error: 'not a file of rooms' };
    const now = Date.now(), out = [], gone = {};
    if (o.benchGone && typeof o.benchGone === 'object') for (const [c, t] of Object.entries(o.benchGone)) if (CODE.test(c) && Number.isFinite(t) && t > now) gone[c] = t;
    for (const e of o.rooms) {
      if (!e || typeof e !== 'object' || typeof e.code !== 'string' || !CODE.test(e.code) || !e.keys || typeof e.keys !== 'object') continue;
      const empty = Number.isFinite(e.empty) ? e.empty : +o.at || now;
      // (a bench room keeps its mark; one past its own times is not brought back, and its code is remembered as gone)
      // (L4: a group's room keeps its group's id, SPEC 37.3; the group's sync points and its code at the relay do not come back)
      const bench = e.bench && typeof e.bench === 'object' ? Object.assign({ at: Number.isFinite(e.bench.at) ? e.bench.at : now, hs: str(e.bench.hs, 8) }, typeof e.bench.group === 'string' && BENCH_GID.test(e.bench.group) ? { group: e.bench.group } : {}) : null;
      const created = Number.isFinite(e.created) ? e.created : now;
      if (bench && (now - empty > OPT['bench-expire'] * 1000 || now - created > OPT['bench-life'] * 1000)) { gone[e.code] = Math.max(gone[e.code] || 0, now + BENCH_REMEMBER); continue; }
      if (now - empty > OPT.expire * 1000) continue;   // (expired meanwhile)
      const keys = new Map();
      let size = 0, seq = Number.isInteger(e.seq) && e.seq >= 0 ? e.seq : 0;
      for (const [k, x] of Object.entries(e.keys)) {
        if (!x || typeof x !== 'object' || x.v === undefined || x.v === null || check(k, x.v)) continue;
        const n = k.length + JSON.stringify(x.v).length, q = Number.isInteger(x.seq) && x.seq >= 0 ? x.seq : 0;
        if (keys.size >= MAX_KEYS || size + n > MAX_ROOM) break;
        keys.set(k, { v: x.v, seq: q, by: typeof x.by === 'string' ? x.by.slice(0, 64) : '', n });
        size += n; seq = Math.max(seq, q);
      }
      out.push({ code: e.code, app: str(e.app, 32), version: str(e.version, 64), created, seq, empty, keys, size, bench });
    }
    return { by: typeof o.by === 'string' ? o.by : '', rooms: out, gone };
  }
  // (first: what the start's write may do: 'none' no file, 'read' read, 'aside' a bad one put aside, 'stuck' a bad one still there)
  function keepLoad(first) {
    const got = keepRead();
    if (!got) { if (first) log(`--keep: no ${KEEP} yet (written now, with no rooms)`); return 'none'; }
    if (got.error) {
      log(`--keep: ${KEEP} could not be read (${got.error})${first ? ': starting with no rooms, the file kept as ' + path.basename(KEEP) + '.bad' : ''}`);
      if (first) try { fs.renameSync(KEEP, KEEP + '.bad'); return 'aside'; } catch { return fs.existsSync(KEEP) ? 'stuck' : 'aside'; }
      return 'stuck';
    }
    if (!first && got.by === KP.id) return;   // (this relay's own)
    let n = 0;
    for (const [c, t] of Object.entries(got.gone || {})) if (!(benchGone.get(c) >= t) && !(rooms.get(c) && rooms.get(c).bench)) benchGone.set(c, t);
    for (const e of got.rooms) {
      const r = rooms.get(e.code);
      if (r && !(e.seq > r.seq && r.seq === r.keptSeq)) continue;   // (changed here since it was read: ours stands)
      if ((!r && rooms.size >= MAX_ROOMS) || (STORE && getStored() - (r ? r.size : 0) + e.size > STORE)) continue;
      const x = r || makeRoom(e.code, e.app, e.version);
      addStored(e.size - (r ? r.size : 0));
      Object.assign(x, { app: e.app, version: e.version, created: e.created, seq: e.seq, keys: e.keys, size: e.size, keptSeq: e.seq, keepKeys: null, bench: e.bench || (r && r.bench) || null }, r ? {} : { empty: e.empty });
      if (x.bench) benchGone.delete(x.code);
      if (r) for (const m of r.members.values()) m.ws.close(1012, 'room read again');   // (they come back to it as it is now)
      n++;
    }
    if (first) KP.dirty = false;   // (the file has them as they are)
    if (n || first) log(`--keep: ${n} room${n === 1 ? '' : 's'} read ${first ? 'back' : 'again'} from ${KEEP}${first ? '' : ' (written by another relay)'}`);
    return 'read';
  }
  // (as the relay starts: the file read back, then written every 5 s when changed, and looked at for 2 minutes)
  function start() {
    if (KEEP) {
      try { fs.mkdirSync(path.dirname(KEEP), { recursive: true }); } catch { /* said as it is written */ }
      keepProbe(keepLoad(true));
      setInterval(() => { if (KP.dirty) keepWrite(false); }, 5000).unref();
      const look = setInterval(() => {
        if (Date.now() - KP.start > 120000) return clearInterval(look);
        let mt = 0;
        try { mt = fs.statSync(KEEP).mtimeMs; } catch { return; }
        if (mt !== KP.mtime && !KP.busy) keepLoad(false);
      }, 1000);
      look.unref();
    }
  }
  return { KEEP, KP, keepTouch, keepWrite, start };
}
