# Vienna's underground and trams as a network: data/net_city.bin, read by the wing `vienna` (src/wings/lines.js) once somebody looks at it with the network switch on.
# Source: Wiener Linien, "Fahrplandaten GTFS Wien" (data.gv.at, CC BY 4.0; named as the city asks: "Datenquelle: Stadt Wien - data.wien.gv.at"; the lines are Wiener Linien's), the timetable of 13 December 2026.
#   python3 net_city.py <folder with the unpacked gtfs.zip> <out: packages/inside/data/net_city.bin>      (numpy; two minutes, for the list of every stop of the year is long)
# What is ours: buses, night lines, the Badner Bahn and the S-Bahn are left out (another company's, or roads), and every course a line runs in less than three of a hundred of its trips (to a depot).
#   a station   all platforms the timetable gives one number, and a tram stop with an underground station's when they lie under 120 m apart and no line joins the two, or its name says so (NAMED: "Oper/Karlsplatz"). Within it: points, one for the underground, one for each
#               group of tram platforms 60 m wide; from point to point one walks
#   a link      from one stop to the next of a line; where trams share a street they share it. Its course is the timetable's own (shapes.txt), moved by some metres so that all that stop at a point meet there
#   the clock   how long a line takes from end to end, and how often it goes on a Wednesday from five to seven in the evening. In between the timetable is rounded to minutes: here a stop costs 25 s and the rest goes by the metre
#   the way     to our hall in the Prater: from every line at every station the next step, by fewest changes and then fewest stops, to Praterstern
import sys, os, csv, json, math, gzip, struct, collections, heapq
import numpy as np
G, OUT = sys.argv[1], sys.argv[2]; DAY, WEEKDAY = '20270120', 'wednesday'; HOME = 'Praterstern'; NAMED = 250; NEAR = 120; WIDE = 60; STOP = 25.
SAY = {'Südtiroler Pl. - Hbf.': 'Hauptbahnhof', 'Mitte-Landstraße': 'Landstraße', 'Museumsqu.': 'Museumsquartier'}
rd = lambda f: csv.DictReader(open(os.path.join(G, f), encoding='utf-8-sig'))
# metres east and north of the hall, on the plane sets/places.js lays about Vienna
R, REF, SPOT = 6371000., (48.202, 16.3647), (48.2155, 16.39464)
def plane(la, lo):
    p0, p, d = math.radians(REF[0]), math.radians(la), math.radians(lo-REF[1]); c = math.acos(min(1, math.sin(p0)*math.sin(p)+math.cos(p0)*math.cos(p)*math.cos(d))); k = c/math.sin(c) if c > 1e-9 else 1
    return np.array([R*k*math.cos(p)*math.sin(d), R*k*(math.cos(p0)*math.sin(p)-math.sin(p0)*math.cos(p)*math.cos(d))])
O = plane(*SPOT); at = lambda la, lo: plane(la, lo)-O
# ---- the timetable
routes = {r['route_id']: r for r in rd('routes.txt') if r['agency_id'] == '04' and r['route_type'] in ('0', '1')}
runs = {c['service_id'] for c in rd('calendar.txt') if c['start_date'] <= DAY <= c['end_date'] and c[WEEKDAY] == '1'}
for c in rd('calendar_dates.txt'):
    if c['date'] == DAY: (runs.add if c['exception_type'] == '1' else runs.discard)(c['service_id'])
trips = {t['trip_id']: t for t in rd('trips.txt') if t['route_id'] in routes}; seq = collections.defaultdict(list)
for l in csv.reader(open(os.path.join(G, 'stop_times.txt'), encoding='utf-8-sig')):
    if l[0] in trips: seq[l[0]].append((int(l[4]), l[3], l[1], l[2], float(l[7] or 0)))
stops = {s['stop_id']: (s['stop_name'], at(float(s['stop_lat']), float(s['stop_lon']))) for s in rd('stops.txt')}; need = {t['shape_id'] for t in trips.values()}; shape = collections.defaultdict(list)
for l in csv.reader(open(os.path.join(G, 'shapes.txt'), encoding='utf-8-sig')):
    if l[0] in need: shape[l[0]].append((int(l[3]), float(l[1]), float(l[2]), float(l[4])))
for k, v in shape.items(): v.sort(); shape[k] = (np.array([at(a, b) for _, a, b, _ in v]), np.array([d for *_, d in v]))
sec = lambda t: sum(int(x)*k for x, k in zip(t.split(':'), (3600, 60, 1))); count = collections.Counter(); ex = {}; total = collections.Counter(); rush = collections.Counter()
for k, v in seq.items():
    v.sort(); t = trips[k]; L = routes[t['route_id']]['route_short_name']; p = (L, t['direction_id'], t['shape_id'], tuple(x[1] for x in v)); count[p] += 1; ex.setdefault(p, v); total[L] += 1; mid = sec(v[len(v)//2][2])
    if t['service_id'] in runs and 17*3600 <= mid < 19*3600: rush[p] += 1
colour = {r['route_short_name']: '#'+r['route_color'] for r in routes.values()}
used = {p: n for p, n in count.items() if n >= .03*total[p[0]]}; lines = sorted({p[0] for p in used}, key=lambda l: (l[0] != 'U', not l.isdigit(), int(l) if l.isdigit() else 0, l)); under = lambda l: l[0] == 'U'
# ---- stations
sid = lambda s: s.split(':')[2]; plat = collections.defaultdict(set); via = collections.defaultdict(set)
for p in used:
    for s in p[3]: plat[sid(s)].add(s); via[s].add(p[0])
of = lambda k: set().union(*(via[s] for s in plat[k])); name = {k: stops[next(iter(sorted(v)))][0] for k, v in plat.items()}; U = [k for k in plat if any(under(l) for l in of(k))]; root = {k: k for k in plat}
for k in plat:
    if k in U: continue
    best = None
    for u in U:
        d = min(np.hypot(*(stops[a][1]-stops[b][1])) for a in plat[k] for b in plat[u]); core = name[u].split(' ')[0].split('-')[-1]
        if (d < NEAR and not of(k) & of(u)) or (d < NAMED and '/' in name[k] and core in name[k]): best = min(best or (d, u), (d, u))
    if best: root[k] = best[1]; print('one station: %s and %s, %d m' % (name[k], name[best[1]], best[0]))
place = {}; pts = []; who = []; first = {}      # pts: [e, n]; who: its station; place[platform]: its point; first[station]: its main point
S = sorted({root[k] for k in plat}, key=lambda k: (k not in U, int(k))); num = {k: i for i, k in enumerate(S)}
def point(L, s):
    pts.append(np.mean([stops[x][1] for x in L], 0)); who.append(num[s]); first.setdefault(num[s], len(pts)-1)
    for x in L: place[x] = len(pts)-1
for s in S:
    mine = [x for k in plat if root[k] == s for x in sorted(plat[k])]; down = [x for x in mine if any(under(l) for l in via[x])]; up = [x for x in mine if x not in down]
    if down: point(down, s)
    while up:
        c = max(up, key=lambda a: (sum(np.hypot(*(stops[a][1]-stops[b][1])) < WIDE for b in up), a)); g = [b for b in up if np.hypot(*(stops[c][1]-stops[b][1])) < WIDE]; up = [b for b in up if b not in g]; point(g, s)
# ---- courses
def arc(P): return np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
def even(P, step):
    a = arc(P); n = max(2, int(round(a[-1]/step))+1); t = np.linspace(0, a[-1], n); return np.stack([np.interp(t, a, P[:, i]) for i in (0, 1)], 1)
def few(P, tol):
    keep = np.zeros(len(P), bool); keep[[0, -1]] = True; todo = [(0, len(P)-1)]
    while todo:
        a, b = todo.pop()
        if b-a < 2: continue
        d = P[b]-P[a]; l = np.hypot(*d); q = P[a+1:b]-P[a]; h = np.abs(q[:, 0]*d[1]-q[:, 1]*d[0])/l if l > 1e-6 else np.hypot(*q.T); i = int(h.argmax())
        if h[i] > tol: keep[a+1+i] = True; todo += [(a, a+1+i), (a+1+i, b)]
    return P[keep]
def cut(sh, a, b):
    P, D = shape[sh]; Q = lambda d: np.array([np.interp(d, D, P[:, i]) for i in (0, 1)]); m = (D > a+1) & (D < b-1); return np.vstack([Q(a), P[m], Q(b)])
def bend(P, a, b, far):      # its ends brought to a and b; what that moves dies away along the course
    s = arc(P); L = s[-1]; f = min(far, L/2) or 1; w = lambda x: np.clip(1-x/f, 0, 1)**2*(3-2*np.clip(1-x/f, 0, 1)); return P+np.outer(w(s), a-P[0])+np.outer(w(L-s), b-P[-1])
links = []; found = {}; hop = {}; within = {}     # (within: from one point of a station to another of it: track, but no link of the network)
# links: [point, point, kind, course]; hop[line, station, station] = number of the link, + 1, less than nothing: run backwards
def link(l, a, b, P, kind):
    for i in found.get((a, b), [])+[-j for j in found.get((b, a), [])]:
        Q = links[abs(i)-1]; C = Q[3] if i > 0 else Q[3][::-1]
        if Q[2] == kind and max(min(np.hypot(*(C2-x)) for C2 in even(C, 10)) for x in even(P, 25)) < 45: return i
    links.append([a, b, kind, P]); found.setdefault((a, b), []).append(len(links)); return len(links)
for k, l in enumerate(lines):
    mine = sorted((p for p in used if p[0] == l), key=lambda p: (-(len(p[3]) if under(l) else 0), -used[p]))
    for p in mine:
        x = ex[p]; Q = [place[s] for s in p[3]]; C = [cut(p[2], x[i][4], x[i+1][4]) for i in range(len(x)-1)]
        if under(l):      # (all of an underground line at once: it is smooth through its stations)
            J = [even(c, 40) for c in C]; n = np.cumsum([0]+[len(c)-1 for c in J]); W = np.vstack([J[0]]+[c[1:] for c in J[1:]]); K = np.exp(-.5*(np.arange(-6, 7)/2.2)**2); K /= K.sum(); s = arc(W)
            for _ in range(2): W = np.stack([np.convolve(np.r_[2*W[0, i]-W[6:0:-1, i], W[:, i], 2*W[-1, i]-W[-2:-8:-1, i]], K, 'valid') for i in (0, 1)], 1)
            off = np.array([pts[q] for q in Q])-W[n]; W = W+np.stack([np.interp(s, s[n], off[:, i]) for i in (0, 1)], 1); W[n] = [pts[q] for q in Q]
            for _ in range(2): V = np.stack([np.convolve(np.r_[2*W[0, i]-W[3:0:-1, i], W[:, i], 2*W[-1, i]-W[-2:-5:-1, i]], [.05, .1, .2, .3, .2, .1, .05], 'valid') for i in (0, 1)], 1); V[n] = W[n]; W = V
            C = [W[n[i]:n[i+1]+1] for i in range(len(C))]
        for i, c in enumerate(C):
            a, b = Q[i], Q[i+1]
            if a == b: continue
            if who[a] == who[b]: within[l, a, b] = link(k, a, b, bend(c, pts[a], pts[b], 120), 0); continue
            if (l, who[a], who[b], a, b) in hop: continue
            hop[l, who[a], who[b], a, b] = link(k, a, b, c if under(l) else bend(c, pts[a], pts[b], 120), k+1 if under(l) else 0)
ways = len({frozenset((l[1], l[2])) for l in hop}); walks = 0
for i, p in enumerate(pts):
    j = first[who[i]]
    if i != j and np.hypot(*(p-pts[j])) > 35: links.append([j, i, len([l for l in lines if under(l)])+1, np.array([pts[j], p])]); walks += 1
# ---- the way to our hall: over (station, line), changes first, then stops
on = {}; [on.setdefault((a, l), len(on)) for (l, a, b, _, _) in hop]; [on.setdefault((b, l), len(on)) for (l, a, b, _, _) in hop]; states = list(on); home = next(i for i, k in enumerate(S) if name[k] == HOME)
back = collections.defaultdict(list)
for (l, a, b, _, _), n in hop.items(): back[on[b, l]].append((on[a, l], n))
at_ = collections.defaultdict(list); [at_[s].append(i) for i, (s, l) in enumerate(states)]
best = {i: (0, 0, 0) for i in at_[home]}; go = {i: (0, i) for i in at_[home]}; Q = [(0, 0, 0, i) for i in at_[home]]; heapq.heapify(Q); length = lambda n: arc(links[abs(n)-1][3])[-1]
while Q:
    c, s, d, i = heapq.heappop(Q)
    if best[i] != (c, s, d): continue
    for j, n in back[i]:
        v = (c, s+1, d+length(n))
        if j not in best or v < best[j]: best[j] = v; go[j] = (n, i); heapq.heappush(Q, (*v, j))
    for j in at_[states[i][0]]:
        v = (c+1, s, d)
        if i != j and (j not in best or v < best[j]): best[j] = v; go[j] = (0, i); heapq.heappush(Q, (*v, j))
start = [min(at_[i], key=lambda j: best[j]) for i in range(len(S))]; print('no way from', [name[S[i]] for i in range(len(S)) if start[i] not in best])
# (how far each point lies from there along the network, metres: the picture comes in from our hall outwards)
far = np.full(len(pts), 1e9); far[first[home]] = 0; Q = [(0., first[home])]; near = collections.defaultdict(list); [(near[a].append((b, arc(P)[-1])), near[b].append((a, arc(P)[-1]))) for a, b, k, P in links]
for i, p in enumerate(pts):
    if i != first[who[i]]: near[i].append((first[who[i]], np.hypot(*(p-pts[first[who[i]]])))); near[first[who[i]]].append((i, near[i][-1][1]))
while Q:
    d, i = heapq.heappop(Q)
    if d == far[i]:
        for j, l in near[i]:
            if d+l < far[j]: far[j] = d+l; heapq.heappush(Q, (d+l, j))
# ---- the lines' own trains: the commonest whole course each way; how long, how often
def trains(l):
    out = []
    for d in ('0', '1'):
        P = [p for p in used if p[0] == l and p[1] == d]
        if not P: continue
        p = max(P, key=lambda p: (used[p] > .15*sum(used[q] for q in P))*len(p[3])*10000+used[p]); x = ex[p]; L = [hop.get((l, who[place[a]], who[place[b]], place[a], place[b])) or within.get((l, place[a], place[b])) for a, b in zip(p[3], p[3][1:])]; n = sum(rush[q] for q in rush if q[0] == l and q[1] == d and set(q[3]) & set(p[3][len(p[3])//2-1:len(p[3])//2+1]))
        L = [i for i in L if i]; e = [links[abs(i)-1][:2][::1 if i > 0 else -1] for i in L]; bad = [(name[S[who[p[1]]]], name[S[who[q[0]]]]) for p, q in zip(e, e[1:]) if p[1] != q[0]]
        if bad: print('a gap in', l, bad)
        T = sec(x[-1][2])-sec(x[0][3]); D = np.array([length(i) for i in L]); run = D/D.sum()*(T-STOP*len(L)); out.append({'way': L, 'secs': [int(round(r)) for r in run], 'every': int(round(7200/n)) if n else 0, 'takes': T})
    return out
Ls = [{'name': l, 'colour': colour[l], 'under': int(under(l)), 'both': trains(l), 'at': sorted({who[a] for (m, *_, a, b) in hop if m == l} | {who[b] for (m, *_, a, b) in hop if m == l})} for l in lines]
# ---- written
X, L = [], []
for a, b, k, P in links:
    P = few(P, 1.5 if 1 <= k <= 5 else 2.5); L += [a, b, k, sum(map(len, X)), len(P)]; X.append(P)
X = np.round(np.vstack(X)*2).astype('i2')
J = {'day': DAY, 'stop': STOP, 'names': [SAY.get(name[k], name[k]) for k in S], 'main': [first[i] for i in range(len(S))], 'lines': Ls, 'home': home, 'start': start}
T = {'net.xy': X, 'net.link': np.array(L, 'i4'), 'net.pts': np.round(np.array(pts)*2).astype('i2'), 'net.who': np.array(who, 'u2'), 'net.far': np.round(far).astype('u2'), 'net.state': np.array([[s, lines.index(l), *go[i]] for i, (s, l) in enumerate(states)], 'i2')}
H = {'hash': '', 'stats': {}, 'meshes': {}, 'crowds': {}, 'maps': {}, 'anchors': {}, 'tables': {'net.city': J}}; parts, n = [], 0
for k, a in T.items():
    b = np.ascontiguousarray(a).tobytes(); H['tables'][k] = {'$': [n, int(a.size), {'int16': 's16', 'uint16': 'u16', 'int32': 's32'}[a.dtype.name]]}; b += b'\0'*(-len(b) % 4); parts.append(b); n += len(b)
j = json.dumps(H, separators=(',', ':'), ensure_ascii=False).encode(); raw = b'D3F1'+struct.pack('<I', len(j))+j; raw += b'\0'*(-len(raw) % 4)+b''.join(parts); z = gzip.compress(raw, 9, mtime=0); open(OUT, 'wb').write(z)
km = lambda f: sum(arc(P)[-1] for a, b, k, P in links if f(k))/1000; last = max(range(len(S)), key=lambda i: best[start[i]])
print('stations joined', ways, 'times;', len(within), 'within one'); print(OUT, len(z), 'bytes;', len(S), 'stations,', len(U), 'of the underground;', len(pts), 'points;', ways, 'links', walks, 'walks;', len(X), 'corners; km', round(km(lambda k: 1 <= k <= 5), 1), round(km(lambda k: k == 0), 1), '; changes', collections.Counter(best[i][0] for i in start), 'farthest', name[S[last]], best[start[last]], int(far.max()), 'm')
for l in Ls: print(l['name'], l['colour'], len(l['at']), [(len(b['way']), b['every'], b['takes']) for b in l['both']])
