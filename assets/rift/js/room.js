// SEVERAL PLAYERS, each on their own device, up to four (Pyte, Dec 30). The device that opens the room runs the one real Sim; the others send what their player does and draw a Mirror of it.
// The devices talk straight to each other (WebRTC, through lib/peerjs.min.js, loaded only when somebody opens this page of the game). PeerJS's free server is used once, to let them find each other:
// it sees a room number and nothing else. No names, no coins, no save ever leaves a device: players are known by which of the four characters they are, and only the weapon in hand, the shoes and the armour are told.
// Coins: each device keeps its own. It is told only what its own player earned, never what the others did (Pyte 17:15, 17:16).
{
  const PRE = 'rift-monster-shooter-room-', VER = 5, MAX = 4, r2 = x => Math.round(x * 100) / 100, num = (x, d = 0) => Number.isFinite(x) ? x : d;
  let lib = null; const load = () => lib = lib || (window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(new Error('lib')); }; document.head.append(s); }));
  const options = () => ({ debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }, ...(window.HUNT_PEER || {}) }); // HUNT_PEER: another matching server, for the tests

  // ---- what happens, told in short: one letter per argument. n plain, m monster, p player, g weapon, s shot, z spot, r rift; a capital letter = the whole thing, because it is new ----
  const SIG = { spawn: 'M', rift: 'R', unrift: 'r', wave: 'n', waveDone: 'n', clear: '', again: '', orb: 'np', dead: 'mnpn', armor: 'mnn', blast: 'nnng', hurt: 'pmn', refill: 'p', out: 'p', back: 'p', cold: 'p', safe: 'p', skill: 'pn', blow: 'pn', trick: 'mn', rush: 'm', fire: 'pgnnn', shot: 'S', beam: 'pgnnnnnn', end: 'sn', hit: 'mnngp', zone: 'Z', bang: 'z' };
  const put = { n: x => typeof x === 'number' ? r2(x) : x === undefined ? 0 : x, m: m => m ? m.uid : 0, p: p => p ? p.id : -1, r: r => r.uid, z: z => z.uid, s: s => [s.uid, r2(s.x), r2(s.y), r2(s.z)], g: g => G.GUNS[g.id] === g ? g.id : [g.glow || 0, g.bare ? 1 : 0, g.skill ? 1 : 0],
    M: m => ({ uid: m.uid, id: m.id, x: r2(m.x), z: r2(m.z), hp: r2(m.hp), full: r2(m.full), big: m.big ? 1 : 0 }), R: r => ({ uid: r.uid, x: r2(r.x), z: r2(r.z), big: r.big ? 1 : 0 }), S: s => [s.uid, s.g.id, s.p.id, s.i, r2(s.x), r2(s.y), r2(s.z), r2(s.vx), r2(s.vz), r2(s.vy), r2(s.gy), r2(s.l), s.t ? s.t.uid : 0, s.turn, r2(s.dir), s.free ? 1 : 0, r2(s.hx || 0), r2(s.hz || 0)],
    Z: z => ({ uid: z.uid, kind: z.kind, x: r2(z.x), z: r2(z.z), r: z.r, l: z.l, a: z.a, t: r2(z.t), T: z.T, color: z.color, lob: z.lob ? 1 : 0, slow: z.slow || 0, by: z.by ? z.by.uid : 0 }) };
  const pack = (name, a) => { const s = SIG[name]; if (s === undefined) return null; const o = [name]; for (let i = 0; i < s.length; i++) o.push(put[s[i]](a[i])); return o; };
  // where everything is, about 25 times a second
  const state = s => ({ n: s.n, w: s.wave, s: s.state, r: r2(s.rest), c: s.count, k: s.killed, y: s.tries, o: s.orb && [s.orb.is, r2(s.orb.x), r2(s.orb.z), r2(s.orb.t)], h: s.thief ? s.thief.uid : 0,
    m: s.mobs.map(m => [m.uid, r2(m.x), r2(m.z), r2(m.dir), Math.round(m.hp), Math.round(m.full), r2(Math.max(0, m.stun)), r2(Math.max(0, m.reel)), r2(Math.max(0, m.slow)), Math.round(m.armor), m.go, m.bitten ? 1 : 0, m.orb ? r2(m.flee) + 100 : 0]),
    p: s.players.map(p => [p.id, p.who, r2(p.x), r2(p.z), r2(p.dir), p.hearts, p.out ? 1 : 0, r2(p.back), r2(p.ready), r2(p.safe), r2(p.slow), r2(p.dash), r2(p.sure), r2(p.moving), p.orb ? 1 : 0, r2(p.fight), p.warp, p.save.gun, p.save.shoes ? 1 : 0, r2(p.save.armor || 0)]) });

  // ---- the other devices' copy: same shape as the Sim, so draw.js and the page need not know the difference. It decides nothing. ----
  G.Mirror = class extends G.Sim {
    constructor(n, world, team, myId, on) { super(n, world, team, () => {}); this.tell = on; this.me = this.players.find(p => p.id === myId); this.players.forEach(p => { p.warp = 0; p.at = [p.x, p.z, 0]; }); this.live = false; this.pressed = false; this.mine = 0; this.dust = new Map(); }
    place(p) { const w = p.warp || 0; super.place(p); p.warp = w; if (p.at) p.at = [p.x, p.z, 0]; }
    find(u) { return this.mobs.find(m => m.uid === u) || this.dust.get(u) || null; }
    // what happened, in the order it happened
    happen(list) {
      const P = id => this.players.find(p => p.id === id) || null, gun = g => typeof g === 'string' ? G.GUNS[g] : { glow: g[0], bare: !!g[1], skill: !!g[2] };
      for (const [name, ...a] of list) { const s = SIG[name]; if (s === undefined) continue; const b = []; let ok = true;
        for (let i = 0; i < s.length; i++) { const v = a[i]; switch (s[i]) { case 'n': b.push(v); break; case 'p': b.push(P(v)); break; case 'g': b.push(gun(v)); break;
          case 'm': { const m = this.find(v); b.push(m); if (!m && v) ok = false; break; }
          case 'M': { const k = G.KIND[v.id]; if (!k) { ok = false; break; } const m = { ...v, big: false, grown: false, k, r: k.r, tall: G.tall(v.id), dir: 0, stun: 0, reel: 0, slow: 0, armor: 0, go: 0, bit: 0, orb: false, at: [v.x, v.z, 0] }; this.mobs.push(m); b.push(m); break; }
          case 'R': { const r = { ...v, big: !!v.big, t: 0 }; if (r.big) this.exit = r; else this.rifts.push(r); b.push(r); break; }
          case 'r': { const r = this.exit && this.exit.uid === v ? this.exit : this.rifts.find(q => q.uid === v); if (!r) { ok = false; break; } if (r === this.exit) this.exit = null; else this.rifts.splice(this.rifts.indexOf(r), 1); b.push(r); break; }
          case 'S': { const [uid, g, p, n, x, y, z, vx, vz, vy, gy, l, t, turn, dir, free, hx, hz] = v, q = P(p); if (!q || !G.GUNS[g]) { ok = false; break; } const o = { uid, g: G.GUNS[g], p: q, i: n, age: 0, x, y, z, vx, vz, vy, gy, l, t: t ? this.find(t) : null, turn, dir, free: !!free, hx, hz }; this.shots.push(o); b.push(o); break; }
          case 's': { const i2 = this.shots.findIndex(q => q.uid === v[0]); if (i2 < 0) { ok = false; break; } const o = this.shots.splice(i2, 1)[0]; [, o.x, o.y, o.z] = v; b.push(o); break; }
          case 'Z': { const z = { ...v, by: v.by ? this.find(v.by) : null }; this.zones.push(z); b.push(z); break; }
          case 'z': { const j = this.zones.findIndex(q => q.uid === v); if (j < 0) { ok = false; break; } b.push(this.zones.splice(j, 1)[0]); break; } } }
        if (!ok) continue;
        if (name === 'again') { this.mobs.length = this.shots.length = this.zones.length = this.rifts.length = 0; this.exit = this.thief = null; }
        if (name === 'dead') { const m = b[0]; m.hp = 0; const i = this.mobs.indexOf(m); if (i >= 0) this.mobs.splice(i, 1); this.dust.set(m.uid, m); if (this.dust.size > 40) this.dust.delete(this.dust.keys().next().value); }
        if (name === 'hit') { b[0].hp = Math.max(.1, b[0].hp - b[1]); }
        if ((name === 'fire' || name === 'blow') && b[0] === this.me) { this.me.busy = .5; this.me.turned = true; }
        this.tell(name, ...b);
      }
    }
    // where everything is now
    take(s) {
      this.live = true; Object.assign(this, { wave: s.w, state: s.s, rest: s.r, count: s.c, killed: s.k, tries: s.y }); if (s.o && this.orb) { [this.orb.is, this.orb.x, this.orb.z, this.orb.t] = s.o; }
      const seen = new Set(); for (const [u, x, z, dir, hp, full, stun, reel, slow, armor, go, bit, orb] of s.m) { const m = this.mobs.find(q => q.uid === u); if (!m) continue; seen.add(m); m.at = [x, z, dir]; if (Math.hypot(x - m.x, z - m.z) > 3) { m.x = x; m.z = z; } Object.assign(m, { hp, full, stun, reel, slow, armor, go }); if (bit) m.bit = 1; m.orb = !!orb; if (orb) { m.flee = orb - 100; if (!m.grown) { m.grown = m.big = true; m.r *= 1.2; m.tall *= 1.25; } } }
      this.mobs = this.mobs.filter(m => seen.has(m)); this.thief = s.h ? this.mobs.find(m => m.uid === s.h) || null : null;
      const here = new Set(); for (const [id, who, x, z, dir, hearts, out, back, ready, safe, slow, dash, sure, moving, orb, fight, warp, gun, shoes, armor] of s.p) {
        let p = this.players.find(q => q.id === id); if (p && p.who !== who && p !== this.me) { this.players.splice(this.players.indexOf(p), 1); p = null; } if (!p) { p = Object.assign(this.player({ id, who, save: { gun, shoes: !!shoes, own: [], orbs: {}, stats: {} } }, 0), { hearts, out: false, back: 0, orb: false }); this.place(p); p.at = [x, z, dir]; p.x = x; p.z = z; this.players.push(p); }
        here.add(p); const my = p === this.me; Object.assign(p, { hearts, out: !!out, back, safe, slow, sure, orb: !!orb, fight }); if (!my || this.mine <= 0) p.ready = ready; p.at = [x, z, dir];
        if (!my || !(this.bought > 0)) p.save.armor = armor; /* just bought: the first device has not heard of it yet */ if (my) { if (warp !== p.warp) { p.warp = warp; p.x = x; p.z = z; p.dir = dir; p.dash = 0; } } else { p.dash = dash; p.moving = moving; p.save.gun = gun; p.save.shoes = !!shoes; if (warp !== p.warp) { p.warp = warp; p.x = x; p.z = z; } } }
      this.players = this.players.filter(p => here.has(p) || p === this.me);
    }
    step(dt) {
      this.time += dt; this.mine -= dt; this.bought = Math.max(0, (this.bought || 0) - dt); const me = this.me, e = 1 - Math.exp(-dt * 15), down = (o, l) => { for (const q of l) o[q] = Math.max(0, (o[q] || 0) - dt); };
      if (this.live && this.state === 'rest') this.rest = Math.max(.01, this.rest - dt);
      for (const m of this.mobs) { m.x += (m.at[0] - m.x) * e; m.z += (m.at[1] - m.z) * e; m.dir = turn(m.dir, m.at[2], e); down(m, ['stun', 'reel', 'slow']); if (m.orb) m.flee -= dt; }
      for (const z of this.zones) z.t -= dt; for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i]; this.steer(s, dt); s.x += s.vx * dt; s.z += s.vz * dt; s.y = Math.max(.15, s.y + s.vy * dt); if (s.l < -.6) this.shots.splice(i, 1); }
      for (const p of this.players) { down(p, ['safe', 'busy', 'slow', 'dash', 'sure', 'ready', 'back', 'fight']);
        if (p !== me) { p.x += (p.at[0] - p.x) * e; p.z += (p.at[1] - p.z) * e; p.dir = turn(p.dir, p.at[2], e); }
        else if (!p.out) { const i = p.input, k = p.W.skill; if (i.skill) { i.skill = false; if (p.ready <= 0 && !k.auto && !k.bare && !(k.do === 'dash' && this.inside(p))) { this.pressed = true; p.ready = k.wait; this.mine = .5; if (k.do === 'dash') { p.dash = k.time; p.dashDir = Math.hypot(i.x, i.z) > .15 ? Math.atan2(i.x, i.z) : p.dir; } } }
          this.walk(p, dt); this.aim(p, this.gun(p)); if (i.look && p.fight <= 0) p.dir = Math.atan2(i.look.fx, i.look.fz); else if (p.busy > 0) { const t = p.fight > 0 ? null : p.target; p.dir = turn(p.dir, t ? Math.atan2(t.x - p.x, t.z - p.z) : p.at[2], Math.min(1, dt * 16)); } }
        if (p.orb && this.orb) { this.orb.x = p.x; this.orb.z = p.z; } }
    }
  };

  // ---- the room ----
  // list: who is in the room. ok = has pressed ready; in = is in the running game. The game starts when everybody is ready (Pyte, Dec 30); whoever comes later waits in the room, picks a character and goes in on pressing ready, while the others play on.
  // on: list() somebody came, went or changed; ride(n, orbs, row) the lift goes; rest() the game ended while we were still on the way in; go(n) the first device has started that floor; asked(what) somebody pressed a button that is for all; gone(why) the room is over; left(who)
  G.Room = class {
    constructor(on) { Object.assign(this, { on, host: false, code: '', id: 0, list: [], links: new Map(), trip: 0, at: null, peer: null, up: null, heard: 0, over: false, sent: 0 }); }
    get missing() { return this.list.filter(q => !q.ok); } // still not ready
    get inside() { return this.list.filter(q => q.in); }
    said() { this.all({ k: 'list', list: this.list, at: this.at }); }
    entry(g) { return this.list.find(q => q.id === g.id) || {}; }
    lift(live) { return { k: 'ride', n: this.at, trip: this.trip, orbs: this.orbs(), row: this.row(), live }; }
    // the first device: that player is ready, or not after all. In a running game ready means: come in now
    set(g, on) { const q = this.entry(g); if (q.in && this.at !== null) return; q.ok = on ? 1 : 0; const come = !!q.ok && this.at !== null; if (come) { q.in = 1; g.live = false; g.q = []; g.want = ''; } this.said(); if (come) { this.tell(this.lift(!!this.sim), g.c); if (this.sim) this.seat(g); } this.on.list(); }
    // the first device: the game is over, everybody is back in the room and says ready anew
    rest() { this.sim = null; this.at = null; if (!this.host) return; for (const q of this.list) if (q.id) q.ok = 0; this.said(); this.all({ k: 'rest' }); }
    get full() { return this.links.size + 1 >= MAX; }
    async open(who) {
      await load(); this.host = true;
      for (let i = 0; i < 6; i++) { const code = String(10000 + Math.floor(Math.random() * 90000)); try { await this.start(PRE + code); this.code = code; break; } catch (e) { if (e.type !== 'unavailable-id' || i === 5) { this.leave(); throw e; } } }
      this.list = [{ id: 0, who, ok: 1, in: 0 }]; this.peer.on('connection', c => this.knock(c)); this.peer.on('disconnected', () => { if (!this.over) setTimeout(() => { try { if (!this.over && this.peer.disconnected) this.peer.reconnect(); } catch (_) {} }, 1500); }); this.beat = setInterval(() => this.pulse(), 1000);
    }
    start(id) { return new Promise((ok, no) => { const p = this.peer = id ? new Peer(id, options()) : new Peer(options()), t = setTimeout(() => { p.destroy(); no(Object.assign(new Error('slow'), { type: 'network' })); }, 12000); p.on('open', () => { clearTimeout(t); ok(); }); p.on('error', e => { clearTimeout(t); if (this.lost) this.lost(e); no(e); }); }); }
    async enter(code, who) {
      await load(); this.code = code; await this.start('');
      try { await new Promise((ok, no) => { const t = setTimeout(() => no(Object.assign(new Error('slow'), { type: 'apart' })), 14000), end = f => v => { clearTimeout(t); this.lost = null; f(v); }; this.lost = end(no); const c = this.up = this.peer.connect(PRE + code, { reliable: true, serialization: 'raw' });
        c.on('open', () => this.tell({ k: 'hi', v: VER, who })); c.on('close', () => { end(no)(Object.assign(new Error('closed'), { type: 'apart' })); this.end('host'); }); c.on('data', d => { const m = this.read(d); if (!m) return; this.heard = Date.now(); if (m.k === 'no') { end(no)(Object.assign(new Error(m.why), { type: m.why })); return; } if (m.k === 'hi') { this.id = m.id; this.list = m.list; this.at = m.at; end(ok)(); return; } this.guest(m); }); }); } catch (e) { this.leave(); throw e; }
      this.beat = setInterval(() => this.pulse(), 1000);
    }
    read(d) { try { const m = JSON.parse(d); return m && typeof m === 'object' ? m : null; } catch (_) { return null; } }
    tell(o, c = this.up) { try { if (c && c.open) c.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (_) {} }
    all(o) { const s = JSON.stringify(o); for (const g of this.links.values()) this.tell(s, g.c); }
    pulse() { const n = Date.now(); if (this.host) { this.all({ k: 'ping' }); for (const g of [...this.links.values()]) if (n - g.heard > 25000) this.drop(g); } else { this.tell({ k: 'ping' }); if (n - this.heard > 60000) this.end('host'); } }
    get quiet() { return !this.host && !!this.sim && Date.now() - this.fed > 1800; } // the first device has stopped telling: its screen is off, or the Wi-Fi is bad
    leave() { if (this.over) return; this.over = true; clearInterval(this.beat); if (this.host) this.all({ k: 'bye' }); else this.tell({ k: 'bye' }); const p = this.peer; setTimeout(() => { try { if (p) p.destroy(); } catch (_) {} }, 150); }
    end(why) { if (this.over) return; this.leave(); this.on.gone(why); }

    // the first device: somebody is at the door
    knock(c) {
      let g = null; const no = why => { this.tell({ k: 'no', why }, c); setTimeout(() => c.close(), 400); };
      c.on('data', d => { const m = this.read(d); if (!m || this.over) return;
        if (!g) { if (m.k !== 'hi') return; if (m.v !== VER) return no('version'); if (this.full) return no('full'); const used = this.list.map(q => q.id), id = [1, 2, 3].find(i => !used.includes(i)), who = this.free(m.who) ? m.who : G.WHO.findIndex((_, i) => this.free(i)); g = { id, who, c, heard: Date.now(), live: false, want: '', q: [], gear: { gun: 'spark', shoes: false, armor: 0, stats: {}, own: [] }, net: null }; this.links.set(id, g); this.list.push({ id, who, ok: 0, in: 0 }); this.tell({ k: 'hi', id, list: this.list, at: this.at }, c); this.said(); this.on.list(); return; }
        g.heard = Date.now(); this.listen(g, m); });
      c.on('close', () => { if (g) this.drop(g); });
    }
    free(i) { return Number.isInteger(i) && !!G.WHO[i] && !this.list.some(q => q.who === i); }
    drop(g) { if (this.links.get(g.id) !== g) return; this.links.delete(g.id); this.list = this.list.filter(q => q.id !== g.id); try { g.c.close(); } catch (_) {} if (this.over) return; if (this.sim) this.sim.quit(g.id); this.said(); this.on.left(g.who); this.on.list(); }
    listen(g, m) { switch (m.k) {
      case 'pick': if ((this.at === null || !this.entry(g).in) && this.free(m.who)) { g.who = this.entry(g).who = m.who; this.said(); this.on.list(); } break;
      case 'set': this.set(g, !!m.on); break;
      case 'ready': g.gear.armor = clamp(num(m.armor), 0, G.RULES.armor); g.want = m.trip + ':' + m.n; if (this.sim) this.wake(g); break;
      case 'i': { const n = g.net, p = this.sim && this.sim.players.find(q => q.id === g.id); if (!n || !p) break; const I = p.input; n.age = 0; n.away = !!m.a; n.warp = m.w; n.x = num(m.x, p.x); n.z = num(m.z, p.z); n.dir = num(m.d); n.mv = clamp(num(m.m)); I.x = num(m.ix); I.z = num(m.iz); I.fire = !!m.f && !m.a; if (m.s) I.skill = true; p.keep = m.c === 1; p.fill = m.c === 2; const L = m.l; I.look = Array.isArray(L) && L.length === 6 && L.every(Number.isFinite) ? { x: L[0], y: L[1], z: L[2], fx: L[3], fy: L[4], fz: L[5] } : null; const C = m.v; I.cam = Array.isArray(C) && C.length === 8 && C.every(Number.isFinite) ? { x: C[0], y: C[1], z: C[2], fx: C[3], fy: C[4], fz: C[5], w: clamp(C[6], 0, 5), eye: !!C[7] } : null; if (G.GUNS[m.g] || m.g === 'bare') g.gear.gun = m.g; g.gear.shoes = !!m.o; break; }
      case 'heart': { const p = this.sim && this.sim.players.find(q => q.id === g.id); if (p && !p.out) p.hearts = Math.min(G.RULES.hearts, p.hearts + 1); break; }
      case 'armor': g.gear.armor = G.RULES.armor; break;
      case 'ask': this.on.asked(m.what); break; case 'bye': this.drop(g); break; } }
    // the first device's game. gear stands in for the save of a player elsewhere: no coins in it
    team(save) { return this.inside.map(q => { if (q.id === 0) return { id: 0, who: q.who, save }; const g = this.links.get(q.id); return { id: q.id, who: q.who, save: this.gear(g), net: g.net }; }); }
    gear(g) { const run = this.orbs, row = this.row; g.net = { x: 0, z: 0, dir: 0, mv: 0, warp: -1, age: 0, away: true }; const o = g.gear; return { get gun() { return o.gun; }, get shoes() { return o.shoes; }, get armor() { return o.armor; }, set armor(v) { o.armor = v; }, stats: {}, own: [], get orbs() { return run(); }, get row() { return row(); }, get coins() { return 0; }, set coins(_) {} }; }
    seat(g) { this.sim.join({ id: g.id, who: g.who, save: this.gear(g), net: g.net }); }
    ride(n) { if (this.at === null) for (const q of this.list) q.in = q.ok; this.trip++; this.at = n; this.sim = null; this.said(); for (const g of this.links.values()) { g.live = false; g.q = []; if (this.entry(g).in) this.tell(this.lift(false), g.c); } }
    begin(sim) { this.sim = sim; for (const g of this.links.values()) { g.live = false; this.wake(g); if (this.entry(g).in) this.tell({ k: 'go', n: sim.n, trip: this.trip }, g.c); } }
    // that device has built the floor: tell it all that is there, then only what is new
    wake(g) { const s = this.sim; if (g.live || g.want !== this.trip + ':' + s.n) return; g.live = true; g.q = [...s.rifts, ...(s.exit ? [s.exit] : [])].map(r => pack('rift', [r])).concat(s.mobs.map(m => pack('spawn', [m])), s.zones.map(z => pack('zone', [z]))); this.tell({ k: 's', trip: this.trip, e: g.q, s: state(s) }, g.c); g.q = []; }
    // every thing the Sim tells passes here too; coins only to the one who earned them
    note(name, a) { if (!this.links.size) return; const e = pack(name, a); if (!e) return; for (const g of this.links.values()) { if (!g.live) continue; if (name === 'dead') { const f = [...e]; f[2] = G.share(this.sim, a[0], a[1], a[2], g.id); f[4] = a[1] ? 1 : 0; g.q.push(f); } else g.q.push(e); } }
    // after each frame
    flush(dt) { for (const m of this.sim.mobs) if (m.bit) m.bitten = true; this.sent += dt; if (this.sent < 1 / 28) return; this.sent = 0; let s = null; for (const g of this.links.values()) { if (!g.live) continue; s = s || JSON.stringify(state(this.sim)); this.tell(`{"k":"s","trip":${this.trip},"e":${JSON.stringify(g.q)},"s":${s}}`, g.c); g.q = []; } for (const m of this.sim.mobs) m.bitten = false; }

    // the other devices
    guest(m) { switch (m.k) { case 'list': this.list = m.list; this.at = m.at; this.on.list(); break; case 'ride': this.trip = m.trip; this.at = m.n; this.going = !!m.live; this.sim = null; this.on.ride(m.n, m.orbs || {}, m.row); break; case 'rest': this.on.rest(); break; case 'go': if (m.trip === this.trip) { this.going = true; this.on.go(m.n); } break; case 'bye': this.end('host'); break;
      case 's': if (this.sim && m.trip === this.trip && m.s.n === this.sim.n) { this.fed = Date.now(); this.sim.happen(m.e); if (this.sim) this.sim.take(m.s); } break; } }
    ready(mirror) { this.sim = mirror; this.fed = Date.now(); this.tell({ k: 'ready', n: mirror.n, trip: this.trip, armor: mirror.me.save.armor || 0 }); }
    ask(what) { this.tell({ k: 'ask', what }); }
    send(dt, away, keep) { const s = this.sim, p = s.me, i = p.input, L = i.look, C = i.cam, r3 = v => Math.round(v * 1000) / 1000; this.sent += dt; if (this.sent < 1 / 32 && !s.pressed) return; this.sent = 0; this.tell({ k: 'i', x: r2(p.x), z: r2(p.z), d: r2(p.dir), m: r2(p.moving), ix: r2(i.x), iz: r2(i.z), f: i.fire ? 1 : 0, s: s.pressed ? 1 : 0, w: p.warp, a: away ? 1 : 0, c: keep, g: p.save.gun, o: p.save.shoes ? 1 : 0, l: L ? [L.x, L.y, L.z, L.fx, L.fy, L.fz].map(r3) : 0, v: C ? [C.x, C.y, C.z, C.fx, C.fy, C.fz, C.w, C.eye ? 1 : 0].map(r3) : 0 }); s.pressed = false; }
  };
  // how many of a monster's coins are for player id: all to the one who shot it down, the king's in equal parts
  G.share = (sim, m, pay, p, id) => !pay ? 0 : m.id === 'king' ? Math.round(pay / sim.players.length) : (p && p.save ? p : sim.players[0]).id === id ? pay : 0;
}
