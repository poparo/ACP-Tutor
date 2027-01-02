// A round: who is where, touching, things to pick up, the clock, and how the computer players think. No drawing here.
G.RULES = { reach: 1.1, high: 1.4, safe: 2, count: 5, run: 5.2, chase: 5.5, shoes: [6, 1.4], shoesC: [4, 1.22], near: 8, shield: 10, fade: 3 }; // shield = seconds till an unused shield runs out; for the last ones (fade) it blinks
// a.shield = the seconds it still holds (on a guest's screen only yes or no). Is it drawn at this moment?
G.shieldOn = a => a.shield === true || a.shield > 0 && (a.shield > G.RULES.fade || Math.sin(a.shield * 8) > -.3);
// computer players by level: chaser's speed, how often it thinks, how far ahead it aims; runner's speed and how far off it starts to flee, how daring it is with a frozen friend
G.LEVELS = [{ name: 'ง่าย', chase: 4.25, think: .6, lead: 0, rest: 7, run: 4.2, flee: 4, dare: .6 }, { name: 'กลาง', chase: 5, think: .35, lead: .35, rest: 14, run: 4.7, flee: 5.5, dare: .8 }, { name: 'ยาก', chase: 5.5, think: .2, lead: .8, rest: 0, run: 5.1, flee: 7, dare: 1 }];
// how fast anyone goes now (the guests' own machines use this too: paceOf)
G.speedOf = (a, level, cpuLevel) => { const R = G.RULES, c = a.side === 'c', L = G.LEVELS[cpuLevel ?? level]; return (a.kind === 'cpu' ? (c ? L.chase : L.run) : c ? R.chase : R.run) * (a.shoes > 0 ? (c ? R.shoesC[1] : R.shoes[1]) : 1); };
G.paceOf = (a, set, cpuLevel) => { const m = G.MODES[set.mode || 'freeze']; return a.side === 'c' && m.pace ? m.pace(a, set) : G.speedOf(a, set.level, cpuLevel); };
{
  const R = G.RULES, far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  G.Sim = class {
    // set: { mode, time (seconds), level, mates (the level of computer runners), and for zombie: first (how many), dash, rest (seconds; rest 0 = by the clock) }; roster: [{ who, side, kind: 'me' | 'peer' | 'cpu', peer }]
    constructor(st, nav, set, roster) {
      Object.assign(this, { st, nav, set, mode: G.MODES[set.mode || 'freeze'], t: 0, phase: 'count', left: set.time, count: G.MODES[set.mode || 'freeze'].count || R.count, drops: [], balls: [], ice: [], ev: [], seq: 0, dropT: 2, mapT: 0, win: null, frozenMaps: {} });
      const run = roster.filter(r => r.side === 'r').length; let c = 0, k = 0;
      this.a = roster.map((r, id) => { const ch = r.side === 'c', g = ch ? (c++ - 1) * 1.3 : k++ / run * Math.PI * 2 + .4, x = ch ? .5 + g : .5 + Math.cos(g) * 5.2, z = ch ? .5 : .5 + Math.sin(g) * 5.2; const a = { id, who: r.who, side: r.side, kind: r.kind, peer: r.peer, x, y: 0, z, vx: 0, vy: 0, vz: 0, yaw: ch ? 0 : Math.PI / 2 - g, ground: true, crouch: false, run: 0, frozen: false, safe: 0, shoes: 0, shield: 0, ball: false, call: 0, stun: 0, wet: 0, dash: 0, cool: 0, inf: 0, hid: false, tags: 0, thaws: 0, ai: { t: rand(.3), rest: rand(4, 9), moved: 0 } };
        if (G.blocked(st, x, 0, z, 1.5, .3)) { const n = nav.near(x, 0, z); a.x = n.x; a.z = n.z; a.y = n.y; } return a; });
      this.mode.start(this); this.maps();
    }
    say(k, a = -1, b = -1) { this.ev.push([++this.seq, k, a, b]); if (this.ev.length > 6) this.ev.shift(); }
    freeze(r) { r.frozen = true; r.iced = this.t; r.run = r.vx = r.vz = 0; r.shoes = 0; r.call = 0; r.air = 0; r.node = null; }
    thaw(r) { r.frozen = false; r.safe = R.safe; r.call = 0; r.ai.t = 0; delete this.frozenMaps[r.id]; }
    turn(a, side) { a.side = side; a.frozen = false; a.ai = { t: 0, rest: 9, moved: 0 }; }
    // a runner becomes a zombie, and stands still for a moment so that those beside him can get away
    infect(a, n, still) { this.turn(a, 'c'); Object.assign(a, { inf: n, shoes: 0, shield: 0, ball: false, safe: 0, call: 0, stun: still, dash: 0, cool: 1 }); }
    // the one button of this mode: a zombie dashes, a person throws
    act(a) { if (this.phase !== 'go' || !this.mode.free) return; if (a.side === 'c') { if (G.dash(a, this.set)) this.say('dash', a.id); } else if (a.ball) this.throw(a); }
    // is the air free between two places? h = how high above the feet
    sight(a, b, h = 1.1) { const n = Math.ceil(far(a, b) / .3); for (let i = 1; i < n; i++) { const t = i / n, x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t) + h, z = lerp(a.z, b.z, t); if (this.st.solids.some(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y0 && y < s.y1)) return false; } return true; }
    // it looks for the zombie by itself: small thumbs cannot run and aim. Ahead counts more than behind, and one already wet last. miss = how far off a computer throws
    throw(a, miss = 0) {
      const B = G.ZOMBIE.ball; let to = null, s = 1e9; for (const z of this.a) { const d = far(a, z); if (z.side !== 'c' || d > B.far || !this.sight(a, z)) continue; const k = d * ((z.x - a.x) * Math.sin(a.yaw) + (z.z - a.z) * Math.cos(a.yaw) > 0 ? 1 : 1.5) + (z.stun > 0 ? 30 : 0); if (k < s) { s = k; to = z; } }
      let x = Math.sin(a.yaw) * 8, z = Math.cos(a.yaw) * 8, y = -1; if (to) { const k = to.stun > 0 ? 0 : far(a, to) / B.speed; x = to.x + (to.vx || 0) * k - a.x + rand(-miss, miss); z = to.z + (to.vz || 0) * k - a.z + rand(-miss, miss); y = to.y - a.y - .3; }
      const T = Math.max(.05, Math.hypot(x, z) / B.speed); this.balls.push({ id: ++this.seq, by: a.id, x: a.x, y: a.y + 1.2, z: a.z, vx: x / T, vy: y / T + B.fall * T / 2, vz: z / T, t: 0 }); a.ball = false; this.say('throw', a.id);
    }
    fly(dt) {
      const B = G.ZOMBIE.ball, H = this.st.half; this.balls = this.balls.filter(b => { b.t += dt; b.vy -= B.fall * dt; G.skill.steer(this, b); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        for (const a of this.a) if ((b.to === undefined ? a.side === 'c' : a.id === b.to) && Math.hypot(a.x - b.x, a.z - b.z) < B.hit && b.y > a.y - .1 && b.y < a.y + 1.9) { if (b.to !== undefined && !G.skill.stops(a)) return false; a.stun = Math.max(a.stun, rand(...G.ZOMBIE.wet)); a.wet = a.stun; this.say('wet', a.id, b.by); return false; }
        return b.y > 0 && b.t < 3 && Math.abs(b.x) < H && Math.abs(b.z) < H && !this.st.solids.some(s => b.x > s.x0 && b.x < s.x1 && b.z > s.z0 && b.z < s.z1 && b.y > s.y0 && b.y < s.y1); });
    }
    // in a house a hand does not go through a wall, but it does go into a tunnel or under a table
    reach(a, b) { return !this.st.up || this.sight(a, b) || this.sight(a, b, .5); }
    // a chaser's hand on a runner
    touch(c, r) { if (r.frozen || r.safe > 0 || c.side !== 'c' || r.side !== 'r' || c.stun > 0) return; if (r.shield) { r.shield = 0; r.safe = 1.5; c.stun = 1.2; this.say('block', r.id, c.id); return; } this.mode.catch(this, c, r); c.stun = .35; }
    // what a guest's machine says it saw: checked loosely, as his picture is a moment old
    claim(from, k, id) { if (k === 'skill') { G.skill.use(this, this.a[from]); return; } if (k === 'throw') { if (this.a[from] && this.a[from].side === 'r') this.act(this.a[from]); return; } const a = this.a[from], b = this.a[id]; if (!a || !b || a === b || this.phase !== 'go' || far(a, b) > 3.2 || !this.reach(a, b)) return; if (k === 'tag') this.touch(a, b); else if (k === 'thaw' && a.side === 'r' && b.side === 'r' && !a.frozen && b.frozen) this.mode.meet(this, a, b); }
    step(dt, mine) {
      if (this.phase === 'over') return; this.t += dt;
      if (this.phase === 'count') { this.count -= dt; if (this.count <= 0) { this.phase = 'go'; this.say('go'); this.mode.go(this); } } else this.left -= dt;
      this.mapT -= dt; if (this.mapT <= 0) { this.mapT = .25; this.maps(); }
      const K = G.skill, on = this.set.skills; if (on) K.melt(this, dt);
      for (const a of this.a) {
        if (on) K.tick(a, dt, this.ice); a.safe = Math.max(0, a.safe - dt); a.shoes = Math.max(0, a.shoes - dt); a.shield = Math.max(0, a.shield - dt); a.call = Math.max(0, a.call - dt); a.stun = Math.max(0, a.stun - dt); a.wet = Math.min(a.stun, a.wet); if (a.kind !== 'peer') { G.dashTick(a, this.set, dt, this.left); G.flyTick(a, dt); }
        const still = a.frozen || a.stun > 0 || (a.side === 'c' && this.phase === 'count'); if (a.kind === 'peer' && a.frozen) G.drive(this.st, a, { mx: 0, mz: 0, crouch: a.crouch }, dt, 1); /* frozen in the air: comes down */ if (a.kind !== 'peer') { if (a.kind === 'me' && mine && mine.act) this.act(a); if (!still) { if (a.kind === 'me' ? mine && mine.fly : G.bug(a) && this.flit(a, dt)) G.fly(a); } const i = a.kind === 'me' ? G.dashWay(a, mine || { mx: 0, mz: 0 }) : still ? { mx: 0, mz: 0 } : this.think(a, dt), stop = { mx: 0, mz: 0, crouch: a.crouch && a.frozen }; if (a.kind === 'me' && a.frozen && i.call) a.call = 3; if (on && a.kind === 'cpu' && !still) K.cpu(this, a, dt); const v = G.paceOf(a, this.set, a.side === 'r' ? this.mates : this.set.level); a.run = G.drive(this.st, a, on ? K.way(a, still ? stop : i) : still ? stop : i, dt, on ? K.pace(a, v) : v); if (a.leapt) a.hop = (a.hop || 0) + 1; }
        a.hid = a.crouch && G.bushAt(this.st, a.x, a.z, a.y) >= 0;
      }
      if (this.phase === 'count' && this.mode.free) this.pick(dt);
      if (this.phase === 'go') {
        this.fly(dt); for (const a of this.a) for (const b of this.a) { if (a === b || Math.abs(a.y - b.y) > R.high) continue; const d = far(a, b); if (a.side === 'c' && b.side === 'r') { if (d < (a.kind === 'cpu' && b.kind === 'peer' ? .85 : R.reach) * (on ? K.size(b) : 1) && this.reach(a, b)) this.touch(a, b); } else if (a.side === 'r' && b.side === 'r' && a.id < b.id && d < R.reach && this.reach(a, b)) { this.mode.meet(this, a, b); this.mode.meet(this, b, a); } }
        this.pick(dt); const w = this.mode.over(this) || (this.left <= 0 ? this.mode.late : null); if (w) { this.win = w; this.phase = 'over'; this.left = Math.max(0, this.left); this.say('over'); }
      }
    }
    // does a computer cockroach take off now: mostly when somebody is close
    flit(a, dt) { let d = 99; for (const b of this.foes(a)) d = Math.min(d, far(a, b)); return a.run > .5 && Math.random() < dt * (d < 2 ? .3 : d < 6 ? .8 : .04); }
    foes(a) { return this.a.filter(b => b.side !== a.side && !b.frozen); }
    pick(dt) {
      const D = this.mode.drops, m = D.more ? lerp(1, D.more, clamp(1 - this.left / this.set.time, 0, 1)) : 1; this.dropT -= dt; if (this.dropT <= 0 && this.drops.length < Math.round(D.most * m)) { this.dropT = D.every / m; const free = this.st.drops.filter(([x, z]) => !this.drops.some(d => Math.hypot(d.x - x, d.z - z) < 3) && !this.a.some(a => Math.hypot(a.x - x, a.z - z) < 3)); if (free.length) { const gap = q => Math.min(99, ...this.drops.map(d => Math.hypot(d.x - q[0], d.z - q[1]))), [x, z, y = 3] = D.more ? [pick(free), pick(free), pick(free)].reduce((a, b) => gap(b) > gap(a) ? b : a) /* all over the field, not in a heap */ : pick(free), n = this.nav.near(x, y, z); this.drops.push({ id: ++this.seq, k: this.mode.drops.kind(this), x: n.x, y: n.y, z: n.z }); } }
      for (const d of [...this.drops]) for (const a of this.a) { if (a.frozen || !this.mode.may(a, d.k) || Math.abs(a.y - d.y) > 1.4 || far(a, d) > 1) continue; this.drops.splice(this.drops.indexOf(d), 1); if (d.k === 2) a.ball = true; else if (d.k) a.shield = R.shield; else a.shoes = a.side === 'c' ? R.shoesC[0] : R.shoes[0]; this.say(['shoes', 'shield', 'ball'][d.k], a.id); break; }
    }

    // ---- the computer players ----
    get mates() { return this.mode.mates ? this.mode.mates(this) : this.set.mates; }
    spot(a) { return this.nav.near(a.x, a.y, a.z); }
    maps() { const N = this.nav, c = this.a.filter(a => a.side === 'c' && !G.skill.hides(a)); this.danger = N.flood(c.map(a => [this.spot(a).id, 0]), 'out'); this.away = N.flee(this.danger); }
    mapTo(a) { return this.frozenMaps[a.id] || (this.frozenMaps[a.id] = this.nav.flood([[this.spot(a).id, 0]], 'in')); }
    think(a, dt) {
      const q = a.ai; q.t -= dt; if (q.t <= 0) { const L = G.LEVELS[a.side === 'c' ? this.set.level : this.mates]; q.t = L.think * rand(.8, 1.2); a.side === 'c' ? this.hunt(a, L) : this.evade(a, L); }
      if (this.mode.free && this.phase === 'go') this.tricks(a, dt);
      if (a.side === 'c' && q.rest !== Infinity) { q.rest -= dt; if (q.rest < 0) { if (q.rest < -.9) { const r = G.LEVELS[this.set.level].rest; q.rest = r ? r * rand(.7, 1.3) : Infinity; } return { mx: 0, mz: 0 }; } }
      if (q.still > 0) { q.still -= dt; return { mx: 0, mz: 0, crouch: q.duck }; } if (!q.map && !q.to) return { mx: 0, mz: 0 };
      let p = q.to; if (!p) { q.aimT = (q.aimT || 0) - dt; if (!q.aim || q.aimT <= 0 || Math.hypot(q.aim.x - a.x, q.aim.z - a.z) < .25) { q.aim = this.nav.aim(a.x, a.y, a.z, q.map); q.aimT = .12; } p = q.aim; }
      let x = p.x - a.x, z = p.z - a.z, d = Math.hypot(x, z); if (d < .15) return { mx: 0, mz: 0, crouch: p.crawl }; x /= d; z /= d;
      for (const b of this.a) if (b !== a && b.side === a.side && !b.frozen) { const e = far(a, b); if (e < .9 && e > .01) { x += (a.x - b.x) / e * .5; z += (a.z - b.z) / e * .5; } }
      // stuck against something: step aside for a moment
      q.moved += Math.hypot(a.x - (q.lx ?? a.x), a.z - (q.lz ?? a.z)); q.lx = a.x; q.lz = a.z; q.clock = (q.clock || 0) + dt; let jump = false; if (q.clock > .6) { if (q.moved < .35) { q.side = .35; q.sign = Math.random() < .5 ? 1 : -1; jump = true; } q.clock = q.moved = 0; } if (q.side > 0) { q.side -= dt; [x, z] = [x * .3 + z * q.sign, z * .3 - x * q.sign]; }
      return { mx: x, mz: z, jump, crouch: p.crawl };
    }
    // dashing and throwing
    tricks(a, dt) {
      const q = a.ai, near = (b, d) => b && far(a, b) < d && Math.abs(a.y - b.y) < .6 && this.sight(a, b); if (a.side === 'c') { const r = this.a[q.target]; if (!a.dash && !a.cool && r && r.side === 'r' && near(r, G.ZOMBIE.cpu[this.set.level].from) && this.seen(a, r)) this.act(a); if (a.dash > 0) { q.t = Math.min(q.t, .1); q.rest = Math.max(q.rest, .5); } return; }
      // it takes a moment to see the zombie and raise the arm
      if (!a.ball || !this.a.some(c => c.side === 'c' && !c.stun && near(c, 5.5))) { q.arm = 0; return; } const l = this.mates; q.arm = (q.arm || 0) + dt; if (q.arm > [.9, .55, .3][l]) { q.arm = 0; this.throw(a, [1.1, .7, .3][l]); }
    }
    seen(c, r) {
      if (this.set.skills && G.skill.lost(c, r)) return false;
      // a zombie remembers for a moment whom it saw, or every tree would save him
      if (this.mode.sight) { const q = c.ai, m = q.mem || (q.mem = {}); if (G.sees(this.mode.sight(this.set, this.left, this.st.half), c, r, (a, b) => this.sight(a, b) || this.sight(a, b, 1.6))) { m[r.id] = this.t; return true; } return this.t - (m[r.id] ?? -9) < (r.hid ? .8 : G.ZOMBIE.see.keep); }
      return !r.hid || far(c, r) < 2 || (c.ai.target === r.id && this.t - (c.ai.saw || -9) < .8);
    }
    hunt(a, L) {
      const q = a.ai, N = this.nav, F = N.flood([[this.spot(a).id, 0]], 'out'), hard = L === G.LEVELS[2], ice = this.a.filter(r => r.side === 'r' && r.frozen); let best = null, s = 1e9;
      for (const r of this.a) { if (r.side !== 'r' || r.frozen || !this.seen(a, r)) continue; let c = F[this.spot(r).id] + r.safe * 25 + (r.id === q.target ? -18 : 0) + (r.shoes > 0 && hard ? 40 : 0); if (this.a.some(o => o !== a && o.side === 'c' && o.kind === 'cpu' && o.ai.target === r.id)) c += hard ? 70 : 35; if (hard && ice.some(f => far(f, r) < 6)) c -= 35; if (c < s) { s = c; best = r; } }
      q.to = null; if (best) { if (!best.hid) q.saw = this.t; q.target = best.id; }
      // a hard one stays near the frozen when nobody is close
      if (hard && ice.length && (!best || s > 110) && this.a.filter(o => o.side === 'c').indexOf(a) === 0) { const x = ice.reduce((k, f) => k + f.x, 0) / ice.length, f = ice.reduce((m, o) => Math.hypot(o.x - x, o.z) < Math.hypot(m.x - x, m.z) ? o : m); if (far(a, f) > 4) q.map = this.mapTo(f); else { const g = Math.atan2(a.z - f.z, a.x - f.x) + .9; q.map = N.flood([[N.near(f.x + Math.cos(g) * 3.5, f.y, f.z + Math.sin(g) * 3.5).id, 0]], 'in'); } return; }
      if (!best) { q.target = null; if (!q.goal || Math.hypot(a.x - q.goal.x, a.z - q.goal.z) < 1.6 || Math.random() < .04) { const b = hard || Math.random() < .3 ? pick(this.st.bushes) : pick(N.good); q.goal = N.near(b.x, this.st.up ? b.y || 0 : 0, b.z); } q.map = N.flood([[q.goal.id, 0]], 'in'); return; }
      const d = far(a, best), k = Math.min(1.6, d / L.chase) * L.lead, x = best.x + (best.vx || 0) * k, z = best.z + (best.vz || 0) * k; if (d < 3 && Math.abs(a.y - best.y) < .5 && N.clear(a.x, a.y, a.z, best.x, best.z)) { const m = Math.min(k, .25); q.to = { x: best.x + (best.vx || 0) * m, z: best.z + (best.vz || 0) * m }; return; }
      if (d < 1.9 && (!this.st.up || F[this.spot(best).id] < 45)) { q.to = { x: best.x, z: best.z }; return; } q.map = N.flood([[N.near(x, best.y, z).id, 0]], 'in');
    }
    evade(a, L) {
      const q = a.ai, N = this.nav, n = this.spot(a), d = this.danger[n.id] / 10, start = this.phase === 'count'; q.to = null;
      if (!start && d < L.flee + (q.fled ? 2.5 : 0) && a.safe < 1) { q.fled = true; q.goal = null; q.still = 0; q.map = this.away; return; } q.fled = false; if (q.still > 0) return;
      let best = null, s = 1e9; for (const f of this.a) { if (!f.frozen || f.side !== 'r') continue; const c = this.mapTo(f)[n.id] / 10, risk = this.danger[this.spot(f).id] / 10, by = this.a.filter(o => o !== a && o.kind === 'cpu' && o.ai.save === f.id).length; if (by > 1 || risk * L.dare < Math.min(c * .75, 4.5) + .5) continue; const k = c + by * 8 - (f.call > 0 ? 10 : 0); if (k < s) { s = k; best = f; } }
      q.save = best ? best.id : null; if (best) { q.goal = null; if (far(a, best) < 2 && Math.abs(a.y - best.y) < .5 && (!this.st.up || this.mapTo(best)[n.id] < 45)) q.to = { x: best.x, z: best.z }; else q.map = this.mapTo(best); return; }
      const g = (!start || this.mode.free) && this.drops.find(o => far(a, o) < 9 && this.danger[N.near(o.x, o.y, o.z).id] > 60 && (this.mode.free ? this.mode.may(a, o.k) : !(o.k && a.shield))); if (g) { q.goal = null; q.map = N.flood([[N.near(g.x, g.y, g.z).id, 0]], 'in'); return; }
      if (q.goal && Math.hypot(a.x - q.goal.x, a.z - q.goal.z) < .9) { q.still = q.bush ? rand(3, 7) : rand(.2, 1.2); q.duck = q.bush; q.goal = null; return; }
      if (!q.goal) { q.bush = Math.random() < .3; for (let i = 0; i < 12; i++) { const b = q.bush ? pick(this.st.bushes) : pick(N.good), o = N.near(b.x, this.st.up ? b.y || 0 : 0, b.z); if (this.danger[o.id] > (start ? 90 : 70) && Math.hypot(o.x - a.x, o.z - a.z) < 18) { q.goal = o; break; } } if (q.goal) q.map = N.flood([[q.goal.id, 0]], 'in'); else q.map = this.away; }
    }
  };
}
