// Who's the Monster? The rules, the computer players, and what each device is allowed to know. No drawing here (who-play.js draws).
// Six players, two of them infected in secret. The others do the jobs of three zones, then the last door opens. An infected one drinks the purple potion; when the lights go out it turns into a demon until just before they come back.
// EVERY number to try out is in G.WTM. Times in seconds, lengths in metres.
G.WTM = {
  players: 6, infected: 2, count: 6, // count = everybody reads his own part before it begins
  dark: { first: 60, less: 10, least: 20, lasts: 12, sight: 8 }, // from the start of one blackout to the start of the next: 60, 50, 40, 30, 20, 20...; sight = how far a person sees in the dark
  demon: { me: 6.4, cpu: [5.2, 5.9, 6.5], wake: .8, back: 1.5, rest: 1.2, sight: 14 }, // speed of a person's and a computer's demon (by level); stands still when it turns; turns back so long before the light; rests after a catch
  potion: { lips: 4, most: 7, every: 3, reach: 1.8 }, // lips = how long the mouth stays purple
  ball: { most: 12, every: 1.5, hold: 3, hits: 3, speed: 14, fall: 9, far: 11, hit: .85 }, // most = on the field at once; hold = in one pocket; hits = how many make a player sit down
  score: { away: 3, left: 1 }, // points at the end: for getting away; for each infected one, for every other person who did not get away
  sit: 8, safe: 3, // sitting after the third balloon; then nobody can hit him for so long
  vote: { near: 5, need: 2 }, // how close a voter must be, how many votes
  kit: { reach: 2.6, cpu: 45 }, // computer players leave the test kit alone for so long
  ghost: { wait: 20, speed: 11, high: 9 }, // a ghost's trick, every so many seconds
  job: { time: 15, reach: 1.5, alone: 3 }, // time = seconds of work, unless the stage says otherwise (who.time: shorter where the ways are longer); alone = with so few players left inside, one is enough for a job for two
  cpu: { see: [.3, .55, .85], idle: [[5, 10], [3, 7], [1, 4]], miss: [1.1, .7, .3], arm: [1.3, .9, .6], unsure: .4 } // by level: chance to notice purple lips nearby, rest between jobs, how far off it throws, how long it takes to throw; chance to vote without knowing
};
// how far apart two are; on another floor counts as far away
G.apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) + (Math.abs((a.y || 0) - (b.y || 0)) > 2.6 ? 15 : 0);
{
  const W = G.WTM, far = G.apart, num = (x, lo, hi) => (x = Number(x), isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0), int = (x, lo, hi) => Math.round(num(x, lo, hi)), arr = (x, n) => (Array.isArray(x) ? x : []).slice(0, n), c = x => Math.round(x * 100), D1 = W.players; // ids from D1 up are demons: their own player's id is never sent
  const inside = a => !a.out && !a.gone;
  // Its own ways in the first playground: the map there lets computer players on the tower aim for the ground right under the deck, where they stay for ever. The other two games have a clock and keep the map they have.
  const ways = (st, nav) => nav.strict ? nav : st.who.nav || (st.who.nav = new G.Nav(st, true));
  // whom a balloon would fly at: whoever is most straight ahead. Used for the sign on the screen too.
  G.whoAim = (st, a, list) => { let to = null, s = 1e9; for (const b of list) { const d = far(a, b); if (b === a || d > W.ball.far || d < .01) continue; const k = ((b.x - a.x) * Math.sin(a.yaw) + (b.z - a.z) * Math.cos(a.yaw)) / d; if (k < .6 || !G.Sim.prototype.sight.call({ st }, a, b)) continue; const v = d * (2.2 - k); if (v < s) { s = v; to = b; } } return to; };
  // those who are out, or have got away, float about and pass through everything
  G.float = (st, a, i, dt) => { const H = st.half - .5; let m = Math.hypot(i.mx, i.mz), k = m > 1 ? 1 / m : 1; if (m < .12) k = 0; a.x = clamp(a.x + i.mx * k * W.ghost.speed * dt, -H, H); a.z = clamp(a.z + i.mz * k * W.ghost.speed * dt, -H, H); a.alt = i.crouch ? .2 : clamp((a.alt ?? 1.5) + (i.jump ? 1.5 : 0), .2, W.ghost.high); a.y = lerp(a.y, a.alt, Math.min(1, dt * 4)); a.vx = a.vz = a.vy = 0; a.ground = true; a.crouch = false; if (k) a.yaw = turn(a.yaw, Math.atan2(i.mx, i.mz), Math.min(1, dt * 10)); return Math.min(1, m) * (k ? .4 : 0); };

  // Extra fields of a player: bad (infected), full (has drunk), demon, key (the demon's id this time), out, gone (got away), sit, hits, votes, ball (how many), kit, lips, hush (turned back, not yet seen), cd (the ghost's rest), pe (news for his own screen only)
  G.WhoSim = class extends G.Sim {
    constructor(st, nav, set, roster) {
      super(st, ways(st, nav), set, roster); Object.assign(this, { zone: 0, door: false, next: W.dark.first, every: W.dark.first, dark: 0, falls: [], ballT: 1, potT: 2, goals: new Map(), seq2: 0 });
      for (const a of this.a) { Object.assign(a, { side: 'r', bad: false, full: false, demon: false, key: 0, out: false, gone: false, sit: 0, hits: 0, votes: [], ball: 0, kit: false, lips: 0, hush: 0, cd: 0, pe: [] }); a.ai = { t: rand(.3), moved: 0, sus: {}, idle: rand(1, 4) }; }
      const l = this.a.map(a => a.id); for (let n = 0; n < W.infected; n++) this.a[l.splice(Math.floor(Math.random() * l.length), 1)[0]].bad = true;
      this.jobs = st.who.zones.map(z => z.jobs.map(j => ({ x: j.x, z: j.z, y: j.y || 0, two: !!j.two, p: 0, n: 0 }))); const k = pick(st.drops); this.put(4, k);
    }
    // the map of danger is only needed while there are demons
    foes(a) { return this.a.filter(b => b.demon && b !== a && this.sees(a, b, 6)); }
    maps() { const l = this.dark > 0 ? this.a.filter(a => a.demon) : []; if (l.length) { this.danger = this.nav.flood(l.map(a => [this.spot(a).id, 0]), 'out'); this.away = this.nav.flee(this.danger); } }
    tell(a, k, i = -1, v = 0) { a.pe.push([++this.seq2, k, i, v]); if (a.pe.length > 6) a.pe.shift(); }
    pub(a) { return a.demon ? a.key : a.id; }
    byId(id) { return id >= D1 ? this.a.find(a => a.demon && a.key === id) : this.a[id] && !this.a[id].demon ? this.a[id] : null; }
    get now() { return this.jobs[this.zone] || []; }
    need(j) { return j.two && this.a.filter(inside).length > W.job.alone ? 2 : 1; }
    put(k, [x, z, y = 3]) { const n = this.nav.near(x, y, z); this.drops.push({ id: ++this.seq, k, x: n.x, y: n.y, z: n.z }); }

    step(dt, mine) {
      if (this.phase === 'over') return; this.t += dt; mine = mine || { mx: 0, mz: 0 }; this.mapT -= dt; if (this.mapT <= 0) { this.mapT = .25; this.maps(); }
      if (this.phase === 'count') { this.count -= dt; if (this.count <= 0) { this.phase = 'go'; this.say('go'); } } else this.power(dt);
      const K = G.skill, on = this.set.skills; if (on) K.melt(this, dt);
      for (const a of this.a) {
        if (on) K.tick(a, dt, this.ice); for (const k of ['safe', 'stun', 'wet', 'lips', 'hush', 'cd']) a[k] = Math.max(0, a[k] - dt); if (a.sit > 0 && (a.sit -= dt) <= 0) { a.sit = 0; a.votes = []; a.safe = W.safe; }
        if (!inside(a)) { if (a.kind === 'me') a.run = G.float(this.st, a, mine, dt); else if (a.kind === 'cpu' && a.out && a.cd <= 0 && Math.random() < dt * .08) { const s = pick(this.nav.good); a.x = s.x; a.y = s.y + 1; a.z = s.z; this.trick(a, Math.random() < .5 ? 'drop' : 'flick'); } continue; }
        if (a.kind !== 'peer') { G.flyTick(a, dt); const still = a.sit > 0 || a.stun > 0; if (!still && (a.kind === 'me' ? mine.fly : G.bug(a) && this.flit(a, dt))) G.fly(a); const i = still ? { mx: 0, mz: 0 } : a.kind === 'me' ? mine : this.think(a, dt); if (on && a.kind === 'cpu' && !still) K.cpu(this, a, dt); a.run = G.drive(this.st, a, on ? K.way(a, i) : i, dt, on ? K.pace(a, this.speed(a)) : this.speed(a)); if (a.leapt) a.hop = (a.hop || 0) + 1; }
        a.hid = a.crouch && G.bushAt(this.st, a.x, a.z, a.y) >= 0;
      }
      if (this.phase !== 'go') return; this.fly(dt); this.pick(dt); this.work(dt); this.grab(); this.falls = this.falls.filter(f => (f.t -= dt) > 0);
      if (this.door) for (const a of this.a) if (inside(a) && !a.bad && !(a.sit > 0) && far(a, this.st.who.door) < 2) { this.lose(a); a.gone = true; this.say('gone', a.id); }
      if (!this.a.some(a => !a.bad && inside(a))) { this.win = this.a.some(a => a.gone) ? 'r' : 'c'; this.phase = 'over'; this.say('over'); }
    }
    speed(a) { return a.demon ? a.kind === 'cpu' ? W.demon.cpu[this.set.level] : W.demon.me : G.speedOf(a, this.set.level); }
    // the lights
    power(dt) {
      this.next -= dt; if (this.dark > 0) { const b = this.dark; this.dark = Math.max(0, b - dt); if (b > W.demon.back && this.dark <= W.demon.back) for (const a of this.a) if (a.demon) { a.demon = false; a.hush = this.dark; a.ai.t = 0; } if (!this.dark) this.say('light'); }
      if (this.next <= 0) { this.every = Math.max(W.dark.least, this.every - W.dark.less); this.next += this.every; this.dark = W.dark.lasts; this.say('dark'); const l = this.a.filter(a => a.bad && a.full && inside(a)).sort(() => Math.random() - .5); l.forEach((a, i) => { Object.assign(a, { demon: true, full: false, key: D1 + i, stun: Math.max(a.stun, W.demon.wake), lips: 0, crouch: false }); a.ai.t = 0; }); this.maps(); }
    }
    // he leaves the field: the kit falls down for somebody else
    lose(a) { if (a.kit) { a.kit = false; this.put(4, [a.x, a.z, a.y]); } Object.assign(a, { ball: 0, full: false, demon: false, sit: 0, lips: 0, stun: 0, votes: [], run: 0, vx: 0, vz: 0, alt: 1.5 }); }
    out(a, how) { this.lose(a); a.out = true; a.cd = 3; this.say(how, a.id); }
    grab() { for (const a of this.a) if (a.demon && !a.stun && !a.sit) for (const b of this.a) if (b !== a && inside(b) && !b.bad && !b.safe && Math.abs(a.y - b.y) < 1.4 && far(a, b) < (a.kind === 'cpu' && b.kind === 'peer' ? .85 : G.RULES.reach) * G.skill.size(b)) { a.stun = W.demon.rest; this.out(b, 'caught'); break; } }
    // jobs: whoever stands in the circle works, infected or not, so that nothing shows who is who
    work(dt) {
      if (this.door) return; for (const j of this.now) { if (j.p >= 1) continue; j.n = this.a.filter(a => inside(a) && !a.demon && !a.sit && Math.abs(a.y - j.y) < 1 && far(a, j) < W.job.reach).length; if (j.n >= this.need(j)) { j.p += dt / (this.st.who.time || W.job.time); if (j.p >= 1) { j.p = 1; this.say('job', this.now.indexOf(j)); } } }
      if (this.now.every(j => j.p >= 1)) { this.zone++; if (this.zone >= this.jobs.length) { this.door = true; this.say('door'); } else this.say('zone', this.zone); }
    }
    pick(dt) {
      const spot = () => { const f = this.st.drops.filter(([x, z, y = 0]) => !this.drops.some(d => Math.hypot(d.x - x, d.z - z) < 2.5 && Math.abs(d.y - y) < 2)); return f.length ? pick(f) : null; }, n = k => this.drops.filter(d => d.k === k).length;
      for (const [k, T, o] of [[2, 'ballT', W.ball], [3, 'potT', W.potion]]) if ((this[T] -= dt) <= 0 && n(k) < o.most) { this[T] = o.every; const s = spot(); if (s) this.put(k, s); }
      for (const d of [...this.drops]) if (d.k !== 3) for (const a of this.a) { if (!inside(a) || a.demon || a.sit || Math.abs(a.y - d.y) > 1.4 || far(a, d) > 1) continue; if (d.k === 2 ? a.ball >= W.ball.hold : a.kind === 'cpu' && this.t < W.kit.cpu) continue; this.drops.splice(this.drops.indexOf(d), 1); if (d.k === 2) a.ball++; else a.kit = true; this.tell(a, d.k === 2 ? 'ball' : 'kit'); break; }
    }
    // ---- what a player can do. claim: a press on a button, from this screen or another device ----
    claim(from, k, id) {
      const a = this.a[from]; if (!a || this.phase !== 'go' || a.gone) return; if (a.out) { if (k === 'drop' || k === 'flick') this.trick(a, k); return; } if (a.demon || a.sit > 0) return;
      if (k === 'skill') G.skill.use(this, a); else if (k === 'throw') this.throwAt(a, G.whoAim(this.st, a, this.a.filter(b => inside(b) && !G.skill.gone(a, b)))); else if (k === 'vote') this.vote(a, this.byId(id)); else if (k === 'drink') this.drink(a); else if (k === 'check') this.check(a, this.byId(id));
    }
    trick(a, k) { if (a.cd > 0) return; a.cd = W.ghost.wait; if (k === 'flick') this.say('flick'); else this.falls.push({ id: ++this.seq, x: a.x, z: a.z, y: G.floor(this.st, a.x, a.z, a.y + .3)[0], t: 5 }); }
    bottle(a) { return this.drops.find(d => d.k === 3 && Math.abs(a.y - d.y) < 1.4 && far(a, d) < W.potion.reach); }
    drink(a) {
      const d = this.bottle(a); if (!a.bad || a.full || !d) return; this.drops.splice(this.drops.indexOf(d), 1); a.full = true; a.lips = W.potion.lips; this.tell(a, 'drink');
      for (const b of this.a) if (b !== a && b.kind === 'cpu' && inside(b) && this.sees(b, a, 9) && (b.x - a.x) * Math.sin(a.yaw) + (b.z - a.z) * Math.cos(a.yaw) > -.5 && Math.random() < W.cpu.see[this.set.level]) b.ai.sus[a.id] = 1;
    }
    check(a, b) { if (!a.kit || !b || b === a || !inside(b) || b.demon || far(a, b) > W.kit.reach + 1) return; a.kit = false; a.ai.sus[b.id] = b.bad ? 1 : -1; this.tell(a, 'tested', b.id, b.bad ? 1 : 0); }
    vote(a, b) { if (!b || b === a || !(b.sit > 0) || b.votes.includes(a.id) || far(a, b) > W.vote.near + 1) return; b.votes.push(a.id); this.say('vote', this.pub(b)); if (b.votes.length >= Math.min(W.vote.need, this.a.filter(inside).length - 1)) this.out(b, 'voted'); }
    throwAt(a, to, miss = 0) {
      if (!a.ball) return; const B = W.ball; let x = Math.sin(a.yaw) * 8, z = Math.cos(a.yaw) * 8, y = -1; if (to) { const k = to.sit > 0 ? 0 : far(a, to) / B.speed; x = to.x + (to.vx || 0) * k - a.x + rand(-miss, miss); z = to.z + (to.vz || 0) * k - a.z + rand(-miss, miss); y = to.y - a.y - .3; }
      const T = Math.max(.05, Math.hypot(x, z) / B.speed); this.balls.push({ id: ++this.seq, by: a.id, x: a.x, y: a.y + 1.2, z: a.z, vx: x / T, vy: y / T + B.fall * T / 2, vz: z / T, t: 0 }); a.ball--;
    }
    fly(dt) {
      const B = W.ball, H = this.st.half; this.balls = this.balls.filter(b => { b.t += dt; b.vy -= B.fall * dt; G.skill.steer(this, b); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        for (const a of this.a) if (a.id !== b.by && inside(a) && !a.sit && !a.safe && Math.hypot(a.x - b.x, a.z - b.z) < B.hit && b.y > a.y - .1 && b.y < a.y + 1.9) { a.hits++; a.wet = .7; this.tell(a, 'wet', -1, a.hits); this.tell(this.a[b.by], 'hit', -1, a.hits); if (a.hits >= B.hits) { a.hits = 0; a.sit = W.sit; a.votes = []; a.ai.fell = (a.ai.fell || 0) + 1; this.say('sit', this.pub(a)); } return false; }
        return b.y > 0 && b.t < 3 && Math.abs(b.x) < H && Math.abs(b.z) < H && !this.st.solids.some(s => b.x > s.x0 && b.x < s.x1 && b.z > s.z0 && b.z < s.z1 && b.y > s.y0 && b.y < s.y1); });
    }

    // ---- what one player's device may know ----
    // Nobody is told who is infected, not even the other infected one. In the dark a device hears only of those close by; a demon comes without a name, and its player is just one of those who cannot be seen.
    hidden(v, a) { return a !== v && (!inside(a) || G.skill.gone(v, a) || (this.dark > 0 && (a.demon || a.hush > 0 || far(a, v) > (v.demon ? W.demon.sight : W.dark.sight)))); }
    view(id) {
      const v = this.a[id], over = this.phase === 'over', R = v.demon ? W.demon.sight : W.dark.sight, K = G.skill, on = this.set.skills, place = a => [c(a.x), c(a.y), c(a.z), c(turn(0, a.yaw, 1)), Math.round(a.run * 10)];
      return { ph: ['count', 'go', 'over'].indexOf(this.phase), c: Math.round(Math.max(0, this.count) * 10), n: Math.round(this.next * 10), k: this.dark > 0 ? 1 : 0, z: this.zone, o: this.door ? 1 : 0, w: this.win,
        j: this.now.map(j => [Math.round(j.p * 100), j.n, this.need(j)]),
        a: this.a.map(a => { const h = this.hidden(v, a), f = (a.out ? 1 : 0) | (a.gone ? 2 : 0) | (h ? 4 : 0) | (over && a.bad ? 8 : 0); return h ? [f] : [f | (a.crouch ? 16 : 0) | (a.ground ? 32 : 0) | (a.sit > 0 ? 64 : 0) | (a.lips > 0 ? 128 : 0) | (a.ball ? 256 : 0) | (a.wet > 0 ? 512 : 0) | (a.safe > 0 ? 1024 : 0) | (a.air > 0 ? 2048 : 0) | (on && a.stun > 0 ? 4096 : 0) | (on && a.sk > 0 ? 8192 : 0), ...place(a), a.votes.length]; }),
        m: this.a.filter(a => a.demon && a !== v && far(a, v) <= R).map(a => [a.key, ...place(a), a.sit > 0 ? 1 : 0, a.votes.length]),
        d: this.drops.map(d => [d.id, d.k, c(d.x), c(d.y), c(d.z)]), b: this.balls.map(b => [b.id, c(b.x), c(b.y), c(b.z)]), f: this.falls.map(f => [f.id, c(f.x), c(f.y), c(f.z)]), e: this.ev.filter(e => !e.no || !e.no.includes(id)), p: v.pe, ...(this.ice.length ? { i: K.packIce(this.ice.filter(z => !this.dark || far(z, v) < R)) } : {}),
        me: [v.bad ? 1 : 0, v.full ? 1 : 0, v.demon ? 1 : 0, v.kit ? 1 : 0, v.ball, v.hits, Math.round(v.sit * 10), Math.round(v.cd * 10), v.stun > 0 ? 1 : 0, this.a.filter(a => a.sit > 0 && a.votes.includes(id)).map(a => this.pub(a)), ...(on ? [K.pack(v)] : [])] };
    }

    // ---- the computer players: they go only by what they have seen ----
    sees(a, b, d) { return far(a, b) < d && !G.skill.lost(a, b) && (!b.hid || far(a, b) < 2) && this.sight(a, b); }
    go(q, p) { const n = this.nav.near(p.x, p.y || 0, p.z), g = this.goals; if (!g.has(n.id)) { if (g.size > 40) g.clear(); g.set(n.id, this.nav.flood([[n.id, 0]], 'in')); } q.map = g.get(n.id); }
    chase(a, b) { const q = a.ai; if (far(a, b) < 3 && Math.abs(a.y - b.y) < .5 && this.nav.clear(a.x, a.y, a.z, b.x, b.z)) q.to = { x: b.x, z: b.z }; else this.go(q, b); }
    roam(a, near) { const q = a.ai; if (!q.goal || far(a, q.goal) < 1) { q.goal = null; for (let i = 0; i < 20 && !q.goal; i++) { const n = pick(this.nav.good); if (!near || (far(n, near) < 6 && far(n, near) > 2.3)) q.goal = n; } q.still = rand(.3, 2); if (!q.goal) return; } this.go(q, q.goal); }
    think(a, dt) { const i = super.think(a, dt); if (this.phase === 'go') this.hands(a, dt); return i; }
    foe(a) { const s = this.a.filter(b => b !== a && inside(b) && !b.safe && (b.demon ? !a.bad && this.sees(a, b, W.dark.sight) : !(b.hush > 0) && a.ai.sus[b.id] > 0 && this.sees(a, b, this.dark > 0 ? W.dark.sight : 12))); return s.sort((x, y) => far(a, x) - far(a, y))[0]; }
    evade(a, L) {
      const q = a.ai, lit = !(this.dark > 0); q.to = null; if (a.demon) return this.stalk(a); if (this.phase === 'count') return this.roam(a);
      if (!lit && !a.bad && this.a.some(d => d.demon && this.sees(a, d, Math.min(W.dark.sight, L.flee + (q.fled ? 2.5 : 0))))) { q.fled = true; q.still = 0; q.goal = null; q.map = this.away; return; } q.fled = false;
      const job = this.door ? null : this.pickJob(a), ball = a.ball < 2 && this.drops.find(d => d.k === 2 && far(a, d) < 7);
      if (a.bad) {
        const b = !a.full && this.drops.filter(d => d.k === 3).sort((x, y) => far(a, x) - far(a, y))[0], eyes = d => this.a.some(o => o !== a && inside(o) && this.sees(o, a, d));
        if (b && lit) { if (far(a, b) < W.potion.reach - .3) { if (!eyes(8) || (this.next < 12 && !eyes(4)) || this.next < 5) { this.drink(a); return; } return this.roam(a, b); } if (this.next < 30 || !eyes(5)) { q.still = 0; return this.go(q, b); } }
        return this.roam(a, job || this.st.who.door); // hangs about beside the work
      }
      if (this.door) { q.still = 0; return this.go(q, this.st.who.door); }
      const foe = this.foe(a), sat = this.a.find(b => b !== a && b.sit > 0 && !b.votes.includes(a.id) && q.sus[b.id] > 0 && far(a, b) < 12); if (sat) { q.still = 0; return this.chase(a, sat); } if (foe && !foe.demon && a.ball) { q.still = 0; if (far(a, foe) < 5) q.still = .3; else this.chase(a, foe); return; } if (ball) { q.still = 0; return this.go(q, ball); }
      if (q.idle > 0) { q.idle -= L.think; return this.roam(a); } if (!job) return this.roam(a);
      if (q.job && q.job !== job && q.job.p >= 1) { const [x, y] = W.cpu.idle[this.set.level]; q.idle = rand(x, y); q.job = job; q.still = 0; return; } q.job = job; if (far(a, job) < W.job.reach - .3) { q.still = L.think + .3; q.duck = false; return; } q.still = 0; this.go(q, job);
    }
    pickJob(a) { let best = null, s = 1e9; for (const j of this.now) { if (j.p >= 1) continue; const here = far(a, j) < W.job.reach, n = j.n - (here ? 1 : 0), need = this.need(j), k = far(a, j) + (n >= need ? 25 : 0) - (need > 1 && n === 1 ? 14 : 0) - (here ? 4 : 0) - (a.ai.job === j ? 3 : 0); if (k < s) { s = k; best = j; } } return best; }
    stalk(a) { const q = a.ai; q.still = 0; const p = this.a.filter(b => inside(b) && !b.bad && !b.safe && far(a, b) < W.demon.sight && (!b.hid || far(a, b) < 2)).sort((x, y) => far(a, x) - far(a, y))[0]; if (p) { q.goal = null; return this.chase(a, p); } this.roam(a, this.door ? this.st.who.door : this.pickJob(a)); q.still = 0; }
    // throwing, voting, testing
    hands(a, dt) {
      const q = a.ai, l = this.set.level; if (a.demon || a.sit > 0) return;
      const s = this.a.find(b => b !== a && b.sit > 0 && far(a, b) < W.vote.near && !b.votes.includes(a.id)); if (s) { const k = s.id + '.' + s.ai.fell; if (q.judge !== k) { q.judge = k; q.voteT = rand(1, 4.5); const u = q.sus[s.id] || 0; q.yes = s.demon ? !a.bad : a.bad ? Math.random() < .6 : u ? u > 0 : Math.random() < W.cpu.unsure; } if (q.yes && (q.voteT -= dt) <= 0) this.vote(a, s); }
      if (a.kit) { const b = this.a.find(o => o !== a && inside(o) && !o.demon && !o.hush && !q.sus[o.id] && far(a, o) < W.kit.reach); if (b && !a.bad) this.check(a, b); }
      if (!a.ball) return; let to = this.foe(a); if (to && (to.sit > 0 || far(a, to) > 8)) to = null; if (!to && a.bad && !(this.dark > 0) && Math.random() < dt * .06) { to = this.a.find(b => b !== a && inside(b) && !b.sit && !b.safe && this.sees(a, b, 7)); if (to) { this.throwAt(a, to, W.cpu.miss[l]); return; } }
      q.arm = to ? (q.arm || 0) + dt : 0; if (q.arm > W.cpu.arm[l]) { q.arm = 0; this.throwAt(a, to, W.cpu.miss[l]); }
    }
  };
  // a view after its journey, checked: the same on every device, the one that holds the round too
  const at = (r, i) => ({ x: num(r[i], -4100, 4100) / 100, y: num(r[i + 1], 0, 900) / 100, z: num(r[i + 2], -4100, 4100) / 100 }), body = (r, i) => ({ ...at(r, i), yaw: num(r[i + 3], -700, 700) / 100, run: num(r[i + 4], 0, 15) / 10 }), rows = (x, n) => arr(x, n).filter(Array.isArray);
  const read = s => { const m = arr(s.me, 11); return { phase: ['count', 'go', 'over'][int(s.ph, 0, 2)], count: num(s.c, 0, 999) / 10, next: num(s.n, 0, 9999) / 10, dark: !!s.k, zone: int(s.z, 0, 9), door: !!s.o, win: s.w === 'c' ? 'c' : s.w === 'r' ? 'r' : null, jobs: rows(s.j, 9).map(j => ({ p: num(j[0], 0, 100) / 100, n: int(j[1], 0, 9), need: int(j[2], 1, 2) })),
    a: rows(s.a, D1).map(r => { const f = int(r[0], 0, 16383), o = { out: !!(f & 1), gone: !!(f & 2), unseen: !!(f & 4), bad: !!(f & 8) }; return o.unseen ? o : { ...o, ...body(r, 1), crouch: !!(f & 16), ground: !!(f & 32), sit: f & 64 ? 1 : 0, lips: !!(f & 128), held: !!(f & 256), wet: f & 512 ? 1 : 0, safe: f & 1024 ? 1 : 0, air: f & 2048 ? 1 : 0, dz: !!(f & 4096), skOn: !!(f & 8192), votes: int(r[6], 0, 9) }; }), ice: G.skill.readIce(s.i),
    demons: rows(s.m, 3).map(r => ({ id: int(r[0], D1, D1 + 2), ...body(r, 1), sit: r[6] ? 1 : 0, votes: int(r[7], 0, 9) })), drops: rows(s.d, 24).map(d => ({ id: int(d[0], 0, 1e6), k: int(d[1], 2, 4), ...at(d, 2) })), balls: rows(s.b, 18).map(b => ({ id: int(b[0], 0, 1e6), ...at(b, 1) })), falls: rows(s.f, 9).map(b => ({ id: int(b[0], 0, 1e6), ...at(b, 1) })),
    ev: rows(s.e, 6).filter(e => typeof e[1] === 'string').map(e => [int(e[0], 0, 1e6), e[1], int(e[2], -1, 8)]), mine: rows(s.p, 6).filter(e => typeof e[1] === 'string').map(e => [int(e[0], 0, 1e6), e[1], int(e[2], -1, 8), int(e[3], 0, 9)]),
    me: { bad: !!m[0], full: !!m[1], demon: !!m[2], kit: !!m[3], ball: int(m[4], 0, 9), hits: int(m[5], 0, 9), sit: num(m[6], 0, 999) / 10, cd: num(m[7], 0, 999) / 10, stun: m[8] ? 1 : 0, voted: arr(m[9], 9).map(i => int(i, 0, 8)), skill: m[10] ? G.skill.read(m[10]) : {} } }; };
  G.MODES.who = { name: "Who's the Monster?", players: W.players, count: W.count, secret: true, private: true, sim: G.WhoSim, read, mates: s => s.set.level, start() {}, score: (a, all) => a.bad ? W.score.left * all.filter(b => !b.bad && !b.gone).length : a.gone ? W.score.away : 0, won: (a, all, win) => win === 'r' ? !!a.gone : !!win && !!a.bad };
}
