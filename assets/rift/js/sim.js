// THE RULES OF THE GAME, and nothing else: no drawing, no buttons, no page. main.js gives each player's input, calls step(dt) and draws what stands here.
// Everything that happens is told through on(name, ...). Players are a list, so later up to 4 devices in the same house can play one Sim (Pyte 16:31): the first device runs it, the others send their input and get this state.
{
  const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), R = G.RULES, NEAR = 9 /* the guns like real ones lock on to a monster on any side within so many blocks, beyond it only to one on the screen */; let uid = 1;
  const push = (m, fx, fz, k) => { m.px += fx * k; m.pz += fz * k; };

  G.Sim = class {
    // n = floor, world = G.buildFloor(n), team = [{ who: index in G.WHO, save }], on(name, ...args), cheat = { hearts: true } keeps every heart
    constructor(n, world, team, on, cheat = {}) {
      Object.assign(this, { n, world, on, cheat, L: G.LEVELS[n], def: G.orbAt(team[0] && team[0].save.row, n), time: 0, tries: 1, mobs: [], shots: [], zones: [], rifts: [], exit: null, ways: world.field(), run: world.field(), flowT: 0 });
      this.players = team.map((t, i) => this.player(t, i));
      this.reset(3); this.players.forEach(p => this.place(p));
    }
    // net = null for a player on this device; for one on another device it holds what that device last told (room.js): it walks by itself there, everything else is decided here
    player(t, i) { return { id: t.id === undefined ? i : t.id, who: t.who, save: t.save, net: t.net || null, W: G.WHO[t.who], input: { x: 0, z: 0, fire: false, skill: false, look: null, cam: null }, x: 0, z: 0, dir: 0, ready: 0, combo: 0, fist: 0, fight: 0, foe: null, warp: 0 }; }
    // somebody comes into a game that is already running, or leaves it
    join(t) { const p = Object.assign(this.player(t, 0), { hearts: R.hearts, out: false, back: 0, orb: false }); this.players.push(p); this.place(p); return p; }
    quit(id) { const p = this.players.find(q => q.id === id); if (!p) return; this.players.splice(this.players.indexOf(p), 1); if (p.orb) this.letGo(p); if (this.players.length && this.players.every(q => q.out)) this.again(); }
    letGo(p) { p.orb = false; Object.assign(this.orb, { is: 'floor', x: p.x, z: p.z, t: R.pick }); this.on('orb', 'free'); }
    // the floor from its first wave; coins and weapons are in the save and stay
    reset(rest) {
      this.mobs.length = this.shots.length = this.zones.length = this.rifts.length = 0; this.exit = null; this.wave = 0; this.left = []; this.count = this.killed = 0; this.state = 'rest'; this.rest = rest;
      this.orb = this.def ? { is: 'held', x: 0, z: 0, t: 0 } : null; this.thief = null;
      for (const p of this.players) Object.assign(p, { hearts: R.hearts, out: false, back: 0, orb: false });
    }
    place(p) { const k = p.id; p.warp++; Object.assign(p, { x: [0, -1, 1, 0][k % 4], z: 5.2 + (k > 2 ? 1 : 0), dir: 0, safe: 1.4, cool: 0, busy: 0, slow: 0, dash: 0, sure: 0, moving: 0, target: null }); }
    get waves() { return this.L.waves; }
    gun(p) { return p.save.gun === 'bare' && p.W.skill.bare ? G.BARE : G.GUNS[p.save.gun] || G.GUNS.spark; }
    inside(p) { return this.world.inLift(Math.round(p.x), Math.round(p.z)); }
    stat(p, k) { return G.stat(p.who, p.save, k); }

    // ---- waves ----
    begin(w) {
      const W = this.waves[w], more = this.players.length - 1; this.wave = w; this.left = W.mobs.flatMap(([k, n]) => Array(G.KIND[k].boss ? n : Math.round(n * (1 + more * G.TEAM.mobs))).fill(k)).sort(() => Math.random() - .5); { const b = this.left.filter(k => G.KIND[k].boss); this.left = [...b.slice(1), ...this.left.filter(k => !G.KIND[k].boss), ...b.slice(0, 1)]; } // a boss comes out first
      this.count = this.left.length; this.killed = 0; this.state = 'fight'; this.spawnT = 1.1; this.near(); this.rifts = []; for (let i = 0; i < W.rifts; i++) this.openRift(W);
      if (this.def && w === this.waves.length - 1) { this.count++; const o = this.L.orb, r = this.rifts[0] || { x: 0, z: 8 }, m = this.add(o.by, r.x, r.z); const hp = o.hp * (1 + more * G.TEAM.tough); Object.assign(m, { hp, full: hp, orb: true, fast: o.speed, flee: o.flee, big: true, r: m.r * 1.2, tall: m.tall * 1.25 }); this.thief = m; this.on('orb', 'seen'); }
      this.on('wave', w);
    }
    // where the players are, for everybody who hunts them
    near() { const q = this.players.filter(p => !p.out); this.ways.from(q.length ? q : [{ x: 0, z: 4 }]); }
    openRift(W, big) { const [lo, hi] = W.from; let best = null, far = -1; for (let i = 0; i < 14; i++) { const q = this.ways.spot(lo + 2, hi, big ? null : this.world.wide) || this.ways.spot(lo, 60); if (!q) break; const d = Math.min(30, ...this.rifts.map(r => D(r, q))) + Math.random(); if (d > far) { far = d; best = q; } } if (best) { const r = { uid: uid++, x: best.x, z: best.z, t: 0 }; this.rifts.push(r); this.on('rift', r); } }
    add(id, x, z) { const k = G.KIND[id], W = this.waves[this.wave], hp = (k.hp > 10 && id !== 'king' ? k.hp * W.tough : k.hp) * (k.boss ? 1 + (this.players.length - 1) * G.TEAM.tough : 1), m = { uid: uid++, id, k, x, z, dir: 0, hp, full: hp, r: k.r, tall: G.tall(id), stun: 0, reel: 0, slow: 0, px: 0, pz: 0, wait: .7, awake: 0, thin: 0, stuck: 0, armor: 0, go: 0, trick: 2.5, act: null }; this.mobs.push(m); this.on('spawn', m); return m; }
    spawn() {
      const W = this.waves[this.wave], ok = this.rifts.filter(r => this.players.every(p => p.out || D(p, r) > 3.2)); let l = ok.filter(r => { const s = this.ways.steps(r); return s >= 0 && s <= W.from[1] + 5; });
      if (!l.length) { const old = this.rifts.shift(); if (old) this.on('unrift', old); this.openRift(W); l = this.rifts.slice(-1); } if (!l.length) return; const r = pick(l), a = rand(6.28); this.add(this.left.pop(), r.x + Math.cos(a) * .3, r.z + Math.sin(a) * .3); r.hot = 1;
    }
    dead(m, p, paid = true) {
      const i = this.mobs.indexOf(m); if (i < 0) return; this.mobs.splice(i, 1); m.hp = 0; if (!m.extra) this.killed++; const pay = paid ? m.k.pay * (m.big ? 2 : 1) : 0; if (pay) { if (m.k.boss && m.id === 'king') { const n = this.players.length; for (const q of this.players) q.save.coins += Math.round(pay / n); } else (p && p.save ? p : this.players[0]).save.coins += pay; } // whoever shot it down gets the coins; the king's are shared equally (Pyte, Dec 30 17:15 and 17:16)
      if (m.orb) { m.orb = false; this.thief = null; if (paid) { Object.assign(this.orb, { is: 'floor', x: m.x, z: m.z, t: R.pick }); this.on('orb', 'free'); } } this.on('dead', m, pay, p);
      if (m.id === 'king') { for (const q of [...this.mobs]) this.dead(q, p); this.zones.length = 0; } this.check();
    }
    check() {
      if (this.state !== 'fight' && this.state !== 'orb' || this.killed < this.count) return; const last = this.wave + 1 >= this.waves.length; this.rifts.forEach(r => this.on('unrift', r)); this.rifts = [];
      if (!last) { this.state = 'rest'; this.rest = this.L.rest; this.wave++; this.on('waveDone', this.wave); return; }
      if (this.orb && !['won', 'lost'].includes(this.orb.is)) { if (this.state !== 'orb') { this.state = 'orb'; this.on('orb', 'only'); } return; }
      this.state = 'clear'; if (this.def) for (const p of this.players) p.save.orbs[this.def.id] = this.orb.is; if (this.exit) { this.on('unrift', this.exit); this.exit = null; } this.on('clear');
    }

    // ---- hits ----
    strike(m, n, g, fx, fz, p) {
      if (m.hp <= 0) return; const right = (g.beats || []).includes(m.id), boss = m.k.boss, sure = p.sure > 0 && !g.skill; n *= this.stat(p, 'attack') * (p.input.look && !g.skill ? G.AIM.power : 1) * (right ? R.right : 1); if (sure) n = boss ? n * p.W.skill.boss : Math.max(n, m.hp);
      m.awake = 1; if (m.armor > 0) { m.armor -= n; this.on('armor', m, m.armor <= 0 ? 'off' : 'hit', n); return; }
      if (g.freeze) { if (boss) m.slow = Math.max(m.slow, 2); else m.stun = Math.max(m.stun, m.k.hp > 60 ? g.freeze * .7 : g.freeze); } const k = (boss ? .25 : m.k.hp > 60 || m.big ? .9 : 2.4) * Math.min(1.4, n / 12) * (g.push || 1) * (right ? 1.5 : 1); push(m, fx, fz, k); if (right && !boss) m.reel = .28; if (boss && g.stall) m.wait = Math.min(1.5, Math.max(0, m.wait) + g.stall);
      m.hp -= n; this.on('hit', m, n, right, g, p); if (m.hp <= 0) this.dead(m, p);
    }
    blast(x, y, z, g, p) { this.on('blast', x, y, z, g); for (const m of [...this.mobs]) { const d = D(m, { x, z }); if (d < g.blast + m.r && this.world.see({ x, z }, m)) this.strike(m, g.power * (1 - .5 * clamp((d - .5) / g.blast)), g, (m.x - x) / (d || 1), (m.z - z) / (d || 1), p); } }
    hurt(p, m) {
      if (p.out || p.safe > 0 || p.dash > 0 || this.inside(p) || this.state === 'clear') return false; let suit = 0; p.safe = 2.2; if (!this.cheat.hearts && !p.keep) /* keep = the cheat of one player who joined a room */ { const n = Math.max(.5, Math.round(2 / this.stat(p, 'defence')) / 2); if (p.save.armor > 0) { p.save.armor = Math.max(0, p.save.armor - n); suit = p.save.armor > 0 ? 1 : 2; } else p.hearts -= n; } this.on('hurt', p, m, suit); // suit: 1 = the armour took it, 2 = and broke
      if (p.hearts <= 0 && p.fill) { p.hearts = R.hearts; this.on('refill', p); return true; } // the cheat for judging how hard a floor is, one player's own: full again on the spot, nothing lost
      if (p.hearts <= 0) { p.out = true; p.back = R.back; if (p.orb) this.letGo(p); if (this.players.every(q => q.out)) this.again(); else this.on('out', p); } return true;
    }
    // everybody out of hearts = this floor starts over; coins and weapons stay, and there is time to shop
    again() { this.tries++; this.reset(this.L.rest); this.players.forEach(p => this.place(p)); this.on('again'); }

    // ---- one player ----
    aim(p, g) {
      const w = this.world, L = p.input.look, A = G.AIM; let b = null, s0 = 1e9;
      if (!L) { for (const m of this.mobs) { const d = D(m, p); if (d > g.far + m.r || g.real && d > NEAR && !this.shown(p, m) || !w.see(p, m)) continue; const s = d - (m === p.target ? .8 : 0) - (m.orb ? 1.5 : 0); if (s < s0) { s0 = s; b = m; } } p.target = b; return; }
      // by hand: the monster closest to the middle of the screen, with a little help beside it; ray = the way the shot goes
      const fl = Math.hypot(L.fx, L.fz) || 1, fx = L.fx / fl, fz = L.fz / fl;
      for (const m of this.mobs) { const dx = m.x - L.x, dz = m.z - L.z, along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx), d = D(m, p), y = L.y + L.fy / fl * along; if (along < .5 || (m.x - p.x) * fx + (m.z - p.z) * fz < 0 || side > m.r + A.help || y < -1.2 || y > m.tall + A.help + .3 || d > g.far + m.r || !w.see(p, m)) continue; const s = d + side * 3; if (s < s0) { s0 = s; b = m; } } p.target = b;
      let d = 1; const o = Math.max(0, (p.x - L.x) * fx + (p.z - L.z) * fz), end = g.bare ? g.far : w.N * 1.5; while (d < end && !w.solid(L.x + fx * (o + d), L.z + fz * (o + d))) d += .25; p.ray = Math.atan2(L.x + fx * (o + d) - p.x, L.z + fz * (o + d) - p.z);
    }
    // is this monster within the left and right edge of that player's screen? cam = where the camera stands and looks, w = half the width of the picture one block away
    shown(p, m) { const c = p.input.cam; if (!c) return false; const l = Math.hypot(c.fx, c.fz) || 1, fx = c.fx / l, fz = c.fz / l, dx = m.x - c.x, dz = m.z - c.z, a = dx * fx + dz * fz; return a > .5 && Math.abs(dx * fz - dz * fx) < a * c.w + m.r; }
    // through the eyes: the spot the middle of the sight lies on. By hand that is the middle of the screen, as far away as the monster, else on the wall or the floor; aimed for the player it is the middle of the marked monster
    // It lies on the side of the monster that faces the player, where the shot stops. ax, az = how far beside the monster the sight points
    sight(p, c, t) {
      const w = this.world, to = (fx, fy, fz) => { const l = Math.hypot(fx, fz) || 1; return d => ({ x: c.x + fx / l * d, y: c.y + fy / l * d, z: c.z + fz / l * d, ax: 0, az: 0 }); }, hand = to(c.fx, c.fy, c.fz);
      if (t) { const front = t.r + .22, l = Math.hypot(c.fx, c.fz) || 1, a = ((t.x - c.x) * c.fx + (t.z - c.z) * c.fz) / l, side = hand(a), d = D(c, t); if (p.input.look && w.see(p, side)) { const q = hand(Math.max(a * .5, a - front)); q.y = Math.max(.2, q.y); q.ax = side.x - t.x; q.az = side.z - t.z; return q; } return to(t.x - c.x, t.tall * .5 + .1 - c.y, t.z - c.z)(Math.max(d * .5, d - front)); }
      let d = .5; while (d < w.N * 1.5) { const q = hand(d); if (q.y < .2 || w.solid(q.x, q.z)) break; d += .1; } return hand(d);
    }
    shoot(p, g) {
      const cam = p.input.cam, eye = !!cam && cam.eye && !g.bare, t = p.target, aim = eye ? this.sight(p, cam, t) : g.real && t ? { x: t.x, y: t.tall * .5 + .1, z: t.z, ax: 0, az: 0 } : null, yaw = eye ? Math.atan2(aim.x - p.x, aim.z - p.z) : t ? Math.atan2(t.x - p.x, t.z - p.z) : p.input.look ? p.ray : p.dir, sn = Math.sin(yaw), cs = Math.cos(yaw), w = this.world; p.dir = yaw; p.busy = .5; p.cool = g.wait;
      if (g.bare) { this.blow(p, sn, cs, g.far, 1); return; }
      const h = p.W.hand, f = aim && t ? Math.min(.45 + g.tip * .9, Math.max(.2, D(t, p) - t.r)) : .45 + g.tip * .9, hand = g.twin && (p.left = !p.left) ? -.34 : .34; let ox = p.x - hand * cs + f * sn, oz = p.z + hand * sn + f * cs; if (aim && (aim.x - ox) * sn + (aim.z - oz) * cs < .3) { ox = p.x; oz = p.z; } /* closer than the end of the barrel */ if (w.solid(ox, oz)) { ox = p.x; oz = p.z; } this.on('fire', p, g, ox, h, oz);
      if (g.beam) { const sx = p.x + sn * .3, sz = p.z + cs * .3; let d = .5; while (d < w.N * 1.5 && !w.solid(sx + sn * d, sz + cs * d)) d += .2; if (aim) { const q = Math.hypot(aim.x - ox, aim.z - oz), up = Math.atan2(aim.y - h, Math.max(.3, q)); this.on('beam', p, g, ox, h, oz, q < .3 ? yaw : Math.atan2(aim.x - ox, aim.z - oz), Math.max(1, d - f) / Math.cos(up), up); } else this.on('beam', p, g, ox, h, oz, yaw, Math.max(1, d - f), 0); for (const m of [...this.mobs]) { const dx = m.x - sx, dz = m.z - sz, a = dx * sn + dz * cs, s = Math.abs(dx * cs - dz * sn); if (a > -.3 && a < d + m.r && (s < m.r + .3 || eye && m === t)) this.strike(m, g.power, g, sn, cs, p); } return; }
      const n = g.n || 1, look = g.shot, ty = aim ? aim.y : t ? t.tall * .5 + .1 : h, wild = (p.sure > 0 ? 0 : g.spread || 0) / this.stat(p, 'aim');
      // aim: every shot goes from the barrel to that very spot, and what strays does so evenly around it, up and down too. ax, az = how far the spot lies beside the monster: the help of G.AIM moves its body there for this shot. hx, hz = from the monster to the spot, and the straying: the place this shot keeps after when the monster walks
      if (aim) { const dx = aim.x - ox, dz = aim.z - oz, d = Math.hypot(dx, dz), a0 = d < .3 ? yaw : Math.atan2(dx, dz), v = look.v, T = Math.max(.02, d / v), gy = look.lob ? 8 * look.lob * .35 * Math.min(1, d / g.far) / T / T : 0, { ax, az } = aim, bx = t ? aim.x - t.x : 0, bz = t ? aim.z - t.z : 0;
        for (let i = 0; i < n; i++) { let l = 0, u = 0; const j = i - (n - 1) / 2; if (n > 1 && g.real) { if (i) { const a = (i - 1) / (n - 1) * 6.2832, r = wild * (i % 2 ? 1 : .55); l = Math.cos(a) * r; u = Math.sin(a) * r; } } else if (n > 1) { l = j * .13; u = Math.sign(j) * (Math.abs(j) % 2 ? .07 : -.07); } else if (wild) { const a = rand(6.2832), r = wild * Math.sqrt(rand()); l = Math.cos(a) * r; u = Math.sin(a) * r; }
          const a = a0 + l, sure = p.sure > 0, off = sure ? 0 : Math.tan(l) * d, s = { uid: uid++, g, p, i, age: 0, x: ox, y: h, z: oz, dir: a, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: (ty - h) / T + gy * T / 2 + Math.tan(u) * v, gy, l: w.N * 1.5 / v, t: sure || !g.blast && n === 1 ? t : null, turn: sure ? 40 : 14, free: true, aim: t, ax, az, hx: bx + Math.cos(a0) * off, hz: bz - Math.sin(a0) * off }; this.shots.push(s); this.on('shot', s); } return; }
      for (let i = 0; i < n; i++) { const a = yaw + (n > 1 ? (i - (n - 1) / 2) * .13 : 0) + rand(-1, 1) * wild, v = look.v, d = t ? Math.hypot(t.x - ox, t.z - oz) : g.far, T = Math.max(.08, d / v), gy = look.lob ? 8 * look.lob * Math.min(1, d / g.far) / T / T : 0, s = { uid: uid++, g, p, i, age: 0, x: ox, y: h, z: oz, dir: a, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: (ty - h) / T + gy * T / 2, gy, l: w.N * 1.5 / v /* a wall always comes first */, t: p.sure > 0 || !g.blast && n === 1 ? t : null, turn: p.sure > 0 ? 40 : 14 }; this.shots.push(s); this.on('shot', s); }
    }
    // one Muay Thai blow towards sn, cs: everything in front of him within reach is hit
    blow(p, sn, cs, far, part) { const g = G.BARE, k = p.combo++ % 4, b = { ...g, stall: part.stall || 0, push: k === 1 || k === 3 ? 3.2 : 1.8 }; this.on('blow', p, k); for (const m of [...this.mobs]) { const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz) || .01; if (d < far + m.r && (dx * sn + dz * cs) / d > .35 && this.world.see(p, m)) this.strike(m, g.moves[k].power * (m.k.boss && part.boss || part.power || part), b, dx / d, dz / d, p); } }
    // the father, weapon in hand: a monster within arm's reach, on any side, gets fists and feet at once; true = his hands are full, no shooting
    fists(p, C) { let b = null, s = 1e9; if (!this.inside(p) && p.dash <= 0) for (const m of this.mobs) { const d = D(m, p) - m.r; if (m.hp > 0 && d < C.far && d < s && this.world.see(p, m)) { s = d; b = m; } } p.foe = b; if (!b) return false; p.fight = .3; p.busy = .3; if (p.fist <= 0) { p.fist = C.wait; p.dir = Math.atan2(b.x - p.x, b.z - p.z); this.blow(p, Math.sin(p.dir), Math.cos(p.dir), C.far, C); } return true; }
    // a shot flies on until it meets a wall or a monster. It turns after its target only within the weapon's own reach (far); past that it goes straight on and level. One that comes down to the floor runs along it
    steer(s, dt) { s.l -= dt; s.age += dt; const v = Math.hypot(s.vx, s.vz), past = s.age * v > s.g.far + .8; if (s.free && s.t && ((s.t.x + s.hx - s.x) * s.vx + (s.t.z + s.hz - s.z) * s.vz) / v < .3) s.t = null; /* past the place it was after: on to the wall, no turning back */ if (!past && s.t && s.t.hp > 0) { const a = turn(Math.atan2(s.vx, s.vz), Math.atan2(s.t.x + (s.hx || 0) - s.x, s.t.z + (s.hz || 0) - s.z), Math.min(1, dt * s.turn)); s.vx = Math.sin(a) * v; s.vz = Math.cos(a) * v; s.dir = a; } if (past && !s.gy && !s.free) s.vy = 0; s.vy -= s.gy * dt; if (s.y < (s.free ? .2 : .4) && s.vy < 0) s.vy = 0; }
    tickShots(dt) { // room.js moves the same shots on the other devices
      for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i], g = s.g; if (!s) continue; this.steer(s, dt); const n = Math.ceil(Math.hypot(s.vx, s.vz) * dt / .2); let end = s.l <= 0 ? 'far' : '', hit = null;
        for (let q = 0; q < n && !end; q++) { s.x += s.vx * dt / n; s.z += s.vz * dt / n; s.y = Math.max(.15, s.y + s.vy * dt / n); if (this.world.solid(s.x, s.z)) { end = 'wall'; break; } for (const m of this.mobs) if (Math.hypot(m.x + (m === s.aim ? s.ax : 0) - s.x, m.z + (m === s.aim ? s.az : 0) - s.z) < m.r + .22) { end = 'mob'; hit = m; break; } }
        if (!end) continue; this.shots.splice(i, 1); this.on('end', s, end); const tries = this.tries; if (g.blast) this.blast(s.x, s.y, s.z, g, s.p); else if (hit) { const v = Math.hypot(s.vx, s.vz); this.strike(hit, g.power, g, s.vx / v, s.vz / v, s.p); } if (this.tries !== tries) return; }
    }
    useSkill(p) {
      const k = p.W.skill; if (p.ready > 0 || p.out || k.auto || k.bare) return; if (this.inside(p) && k.do === 'dash') return; p.ready = k.wait;
      if (k.do === 'dash') { const i = p.input, l = Math.hypot(i.x, i.z); p.dash = k.time; p.dashDir = l > .15 ? Math.atan2(i.x, i.z) : p.dir; p.dir = p.dashDir; p.hit = new Set(); } if (k.do === 'sure') p.sure = k.time; this.on('skill', p, k.do);
    }
    // the legs: walking, and the dash
    walk(p, dt) {
      const i = p.input, w = this.world, k = p.W.skill, l = Math.hypot(i.x, i.z), s = l < .12 ? 0 : Math.min(1, l); p.moving = s;
      if (p.dash > 0) { const n = Math.ceil(k.speed * dt / .25); for (let q = 0; q < n; q++) { p.x += Math.sin(p.dashDir) * k.speed * dt / n; p.z += Math.cos(p.dashDir) * k.speed * dt / n; w.slide(p, .34); } p.dir = p.dashDir; p.moving = 1; }
      else if (s) { const v = (p.save.shoes ? 6.1 : 4.8) * this.stat(p, 'speed') * s * (p.slow > 0 ? .55 : 1); p.x += i.x / l * v * dt; p.z += i.z / l * v * dt; if (p.busy <= 0 && !i.look) p.dir = turn(p.dir, Math.atan2(i.x, i.z), Math.min(1, dt * 12)); }
      w.slide(p, .34);
    }
    // a player on another device walks there; here it goes to where that device says it is. away = it is in the shop or on the menu, or has gone quiet: nothing can hurt it
    follow(p, dt) { const n = p.net; n.age += dt; if (n.age > 1) { n.away = true; p.input.fire = false; n.mv = 0; } if (n.away) p.safe = Math.max(p.safe, .8); p.moving = n.mv; if (n.warp !== p.warp) return; const e = 1 - Math.exp(-dt * 25); p.x += (n.x - p.x) * e; p.z += (n.z - p.z) * e; if (p.busy <= 0) p.dir = turn(p.dir, n.dir, e); }
    tickPlayer(p, dt) {
      if (p.out) { p.back -= dt; if (p.back <= 0) { p.out = false; p.hearts = R.hearts; this.place(p); p.safe = R.guard; this.on('back', p); } return; }
      const i = p.input, w = this.world, k = p.W.skill, g = this.gun(p); for (const q of ['safe', 'cool', 'busy', 'fist', 'fight', 'slow', 'dash', 'sure', 'ready']) p[q] = Math.max(0, p[q] - dt); if (i.skill) { i.skill = false; this.useSkill(p); }
      if (p.net) this.follow(p, dt); else this.walk(p, dt);
      if (p.dash > 0) { for (const m of [...this.mobs]) if (!p.hit.has(m) && D(m, p) < m.r + 1) { p.hit.add(m); const d = D(m, p) || 1; this.strike(m, k.power, { skill: true, push: k.push / 2 }, (m.x - p.x) / d, (m.z - p.z) / d, p); } }
      this.aim(p, g); if (k.close && !(g.bare && i.fire) && this.fists(p, k.close)) ; else if (i.fire && p.cool <= 0 && p.dash <= 0) { if (this.inside(p)) { p.cool = .5; this.on('safe', p); } else { const n = this.tries; p.fight = 0; this.shoot(p, g); if (this.tries !== n) return; } }
      if (i.look && p.busy <= 0) p.dir = Math.atan2(i.look.fx, i.look.fz); else if ((p.foe || p.target) && p.busy > 0) p.dir = turn(p.dir, Math.atan2((p.foe || p.target).x - p.x, (p.foe || p.target).z - p.z), Math.min(1, dt * 16));
      // the mother: a monster about to touch her, and she screams by herself; the cockroach does not mind, the king loses strength
      if (k.do === 'scream' && p.ready <= 0 && p.safe <= 0 && !this.inside(p) && this.mobs.some(m => m.id !== 'bug' && D(m, p) < m.r + k.near && m.wait <= .3)) { p.ready = k.wait; this.on('skill', p, 'scream'); for (const m of [...this.mobs]) { if (m.id === 'bug') continue; if (m.id === 'king') { m.armor = 0; m.hp -= 350; const d = D(m, p) || 1; push(m, (m.x - p.x) / d, (m.z - p.z) / d, 5); this.on('hit', m, 350, true, { glow: 0xffd23f }, p); if (m.hp <= 0) this.dead(m, p); } else this.dead(m, p); } }
      const o = this.orb; if (o && o.is === 'floor' && D(o, p) < 1.1) { o.is = 'hand'; p.orb = true; this.on('orb', 'hand', p); } if (p.orb) { o.x = p.x; o.z = p.z; if (w.stand && D(w.stand, p) < 2.2) { p.orb = false; o.is = 'won'; o.x = w.stand.x; o.z = w.stand.z; this.on('orb', 'won', p); this.check(); } }
    }

    // ---- monsters ----
    // hiding = the player it wants stands in the lift: it steps back, so nobody is trapped there. thin = one caught on a corner squeezes past it.
    tickMobs(dt) {
      const L = this.L, w = this.world, W = this.waves[this.wave] || this.waves[0], up = this.players.filter(p => !p.out), n0 = this.tries; if (!up.length) return;
      for (const m of [...this.mobs]) { if (m.hp <= 0) continue;
        let p = null, b = 1e9; for (const q of up) { const d = D(q, m) + (this.inside(q) ? 50 : 0); if (d < b) { b = d; p = q; } } const d = D(p, m), hiding = b >= 50, sees = d < 11 && w.see(m, p); m.wait -= dt; m.stun -= dt; m.reel -= dt; m.slow -= dt; if (sees) m.awake = 1; let vx = 0, vz = 0, go = 0, want = null, fast = m.fast || m.k.speed * W.speed, hunt = !m.orb;
        const still = m.stun > 0 || m.reel > 0 || m.wait > .6;
        if (m.orb) { m.flee -= dt; if (m.flee < 12 && !this.exit) this.openExit(m); const last = m.flee <= 0 && this.exit; if (last) { if (m.goal !== this.exit) { m.goal = this.exit; this.run.from([this.exit]); this.on('orb', 'run'); } } else if (!m.goal || D(m, m.goal) < 1 || (m.think = (m.think || 0) - dt) < 0 && d < 5.5) { m.think = 1.6; let g = null, s0 = -1e9; for (let i = 0; i < 9; i++) { const q = this.ways.spot(7, 60, w.wide); if (!q) break; const l = D(m, q) || 1, s = q.d - ((q.x - m.x) * (p.x - m.x) + (q.z - m.z) * (p.z - m.z)) / l / (d || 1) * 9; if (s > s0) { s0 = s; g = q; } } m.goal = g || m; this.run.from([m.goal]); }
          want = this.run.next(m); fast *= last ? 1.12 : d < 7 ? 1 : .7; if (last && D(m, this.exit) < 1) { this.orb.is = 'lost'; this.orb.x = this.exit.x; this.orb.z = this.exit.z; this.on('orb', 'lost'); this.dead(m, null, false); if (this.exit) { this.on('unrift', this.exit); this.exit = null; } continue; } }
        else if (this.orb && this.orb.is === 'floor' && this.orb.t <= 0 && this.taker === m) { want = this.run.next(m) || [this.orb.x, this.orb.z]; if (D(m, this.orb) < m.r + .6) { m.orb = true; m.goal = null; m.flee = 7; m.fast = this.L.orb.speed; this.orb.is = 'held'; this.thief = m; this.taker = null; this.on('orb', 'taken'); } }
        else if (hiding) want = Math.hypot(m.x, m.z - 3) > 6 ? null : [m.x * 2 + rand(-1, 1), m.z * 2 - 2]; else { want = [p.x, p.z]; if (!sees || d > 6) want = this.ways.next(m) || want; }
        if (m.act) { want = null; this.king(m, p, dt, d); if (m.act && m.act.vx !== undefined) { vx = m.act.vx; vz = m.act.vz; go = 1; } } else if (m.id === 'king' || m.id === 'yak') this.think(m, p, dt, d, sees && !hiding);
        if (!still && want) { const l = Math.hypot(want[0] - m.x, want[1] - m.z) || 1; go = hunt && d < m.r + .55 && sees && !hiding ? 0 : 1; const s = fast * go * (m.awake || m.orb ? 1 : .7) * (hunt && sees && d < L.dashFar ? L.dash : 1) * (m.slow > 0 ? .6 : 1); vx = (want[0] - m.x) / l * s; vz = (want[1] - m.z) / l * s; m.dir = turn(m.dir, Math.atan2(want[0] - m.x, want[1] - m.z), Math.min(1, dt * 8)); }
        for (const o of this.mobs) if (o !== m) { const dx = m.x - o.x, dz = m.z - o.z, l = Math.hypot(dx, dz) || .01, r = m.r + o.r, f = o.k.boss && !m.k.boss ? 9 : m.k.boss && !o.k.boss ? 1 : 6; if (l < r) { vx += dx / l * (r - l) * f; vz += dz / l * (r - l) * f; } }
        const x = m.x, z = m.z; m.x += (vx + m.px) * dt; m.z += (vz + m.pz) * dt; const e = Math.exp(-dt * 7); m.px *= e; m.pz *= e; w.slide(m, m.thin > 0 ? .12 : Math.min(.42, m.r), true); m.stuck = go && d > 2.5 && Math.hypot(m.x - x, m.z - z) < dt * .5 ? m.stuck + dt : Math.max(0, m.stuck - dt * .5); if (m.stuck > 1.5) m.thin = 1.2; m.thin -= dt; m.go = go;
        if (hunt && d < m.r + .65 && m.wait <= 0 && m.stun <= 0 && m.reel <= 0 && sees && !hiding) { m.wait = m.k.boss ? 2.2 : 1.3; m.bit = 1; this.hurt(p, m); if (this.tries !== n0) return; } }
    }
    openExit(m) { let best = null, s0 = -1e9; for (let i = 0; i < 16; i++) { const q = this.ways.spot(8, 70, this.world.wide); if (!q) break; const s = q.d + Math.min(12, D(q, m)); if (s > s0) { s0 = s; best = q; } } if (!best) best = { x: 0, z: 8 }; this.exit = { uid: uid++, x: best.x, z: best.z, big: true, t: 0 }; this.on('rift', this.exit); this.on('orb', 'exit'); }
    // an orb left lying: when its time is up the nearest small monster goes for it
    tickOrb(dt) { const o = this.orb; if (!o || o.is !== 'floor') return; o.t -= dt; if (o.t > 0) return; if (!this.taker || this.taker.hp <= 0) { let b = 1e9; this.taker = null; for (const m of this.mobs) if (!m.k.boss && D(m, o) < b) { b = D(m, o); this.taker = m; } if (this.taker) this.run.from([o]); } }

    // ---- the king and the guard: a spot on the ground glows first, so there is always time to walk away ----
    zone(o) { const z = { uid: uid++, t: o.warn, T: o.warn, ...o }; this.zones.push(z); this.on('zone', z); return z; }
    think(m, p, dt, d, sees) {
      const K = G.KING; m.trick -= dt; if (m.trick > 0 || m.stun > 0) return;
      if (m.id === 'yak') { if (d > 3.4 || !sees) return; m.trick = 5; m.act = { do: 'stand', t: 1.1 }; m.bit = 1; this.zone({ kind: 'circle', x: m.x, z: m.z, r: 2.7, warn: 1.1, hurt: true, color: '#ff7a3c', by: m }); return; }
      const has = G.ORBS.filter(o => p.save.orbs[o.id] === 'lost').map(o => o.power), can = ['stomp', ...has.filter(k => k !== 'armor')].filter(k => k !== m.last || !has.length).filter(k => k !== 'stomp' || d < 5.5).filter(k => k !== 'call' || this.mobs.length - 1 < K.call.max).filter(k => k !== 'rush' || sees); if (has.includes('armor') && K.armor.at[m.arm || 0] >= m.hp / m.full) { m.arm = (m.arm || 0) + 1; m.armor = K.armor.hp; this.on('armor', m, 'on'); }
      const k = pick(can.length ? can : ['none']); m.trick = k === 'none' ? .5 : K.every * lerp(.7, 1, m.hp / m.full); if (k === 'none') return; m.last = k; m.bit = 1; this.on('trick', m, k); const at = (x, z, o) => this.zone({ kind: 'circle', x, z, by: m, ...o });
      if (k === 'stomp') { m.act = { do: 'stand', t: K.stomp.warn }; at(m.x, m.z, { r: K.stomp.r, warn: K.stomp.warn, hurt: true, color: '#c98bff' }); }
      if (k === 'fire') { m.act = { do: 'stand', t: .6 }; for (let i = 0; i < K.fire.n; i++) { const a = rand(6.28), q = this.players.filter(o => !o.out)[i % this.players.length] || p, r = i ? rand(1.8, 3.4) : 0; at(q.x + Math.cos(a) * r, q.z + Math.sin(a) * r, { r: K.fire.r, warn: K.fire.warn + i * .22, hurt: true, color: '#ff4a3d', lob: true }); } }
      if (k === 'cold') { m.act = { do: 'stand', t: K.cold.warn }; at(m.x, m.z, { r: K.cold.r, warn: K.cold.warn, slow: K.cold.slow, color: '#2f9bff' }); }
      if (k === 'call') { m.act = { do: 'stand', t: .7 }; for (let i = 0; i < K.call.n; i++) { const r = pick(this.rifts); if (r) { const q = this.add(pick(['imp', 'imp', 'cloth', 'lamp']), r.x + rand(-.4, .4), r.z + rand(-.4, .4)); q.extra = true; r.hot = 1; } } }
      if (k === 'rush') { const a = Math.atan2(p.x - m.x, p.z - m.z), l = K.rush.speed * K.rush.time; m.dir = a; m.act = { do: 'rush', t: K.rush.warn, a, l }; this.zone({ kind: 'line', x: m.x, z: m.z, a, r: m.r + .3, l, warn: K.rush.warn, color: '#ffd23f', by: m }); }
    }
    king(m, p, dt, d) {
      const a = m.act, K = G.KING.rush; a.t -= dt; if (a.do === 'stand') { m.dir = turn(m.dir, Math.atan2(p.x - m.x, p.z - m.z), Math.min(1, dt * 4)); if (a.t <= 0) m.act = null; return; }
      if (a.do === 'rush' && a.t <= 0) { if (a.vx === undefined) { a.vx = Math.sin(a.a) * K.speed; a.vz = Math.cos(a.a) * K.speed; a.t = K.time; this.on('rush', m); } else { m.act = null; m.trick = Math.max(m.trick, 1.4); } }
    }
    tickZones(dt) { for (const z of [...this.zones]) { z.t -= dt; if (z.t > 0) continue; const i = this.zones.indexOf(z); if (i < 0) continue; this.zones.splice(i, 1); this.on('bang', z); if (z.by && z.by.hp <= 0) continue; const n = this.tries; for (const p of this.players) { if (p.out || z.kind === 'line' || D(p, z) > z.r + .15) continue; if (z.slow && p.dash <= 0 && p.safe <= 0) { p.slow = z.slow; this.on('cold', p); } if (z.hurt) this.hurt(p, z.by); if (this.tries !== n) return; } } }

    step(dt) {
      this.time += dt; for (const p of this.players) this.tickPlayer(p, dt); this.flowT -= dt; if (this.flowT <= 0) { this.flowT = .25; this.near(); }
      if (this.state === 'fight') { this.spawnT -= dt; const W = this.waves[this.wave]; if (this.left.length && this.mobs.length < W.alive + Math.floor((this.players.length - 1) * G.TEAM.alive) && this.spawnT <= 0) { this.spawnT = W.every; this.spawn(); } if (!this.left.length && this.rifts.length && !this.L.king && this.spawnT < -1.5) { this.rifts.forEach(r => this.on('unrift', r)); this.rifts = []; } } else if (this.state === 'rest') { this.rest -= dt; if (this.rest <= 0) this.begin(this.wave); }
      this.tickMobs(dt); this.tickShots(dt); this.tickZones(dt); this.tickOrb(dt);
    }
  };
}
