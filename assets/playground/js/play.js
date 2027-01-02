// A round on the screen: runs the rules (or follows the host), draws everybody, the camera, the signs and the sounds.
{
  const R = G.RULES, MARK = [0xffffff, 0x38b6ff, 0xb072ff, 0x51d06a], far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  G.inp = { x: 0, y: 0, jump: false, duck: false, call: false, act: false, use: false, lookX: 0, lookY: 0 };
  G.Play = class {
    // o: { stage, nav, set, roster, guest (the round's number, when another device holds it) }
    constructor(o) {
      Object.assign(this, { st: o.st, set: o.set, mode: G.MODES[o.set.mode || 'freeze'], balls: [], flying: {}, guest: o.guest || 0, seen: 0, t: 0, beat: 0, sayT: 0, touchT: {}, tick: 9, endT: 0, paused: false, late: 0 }); this.g = new THREE.Group(); G.scene.add(this.g);
      if (this.guest) { this.a = o.roster.map((r, id) => ({ id, who: r.who, side: r.side, kind: r.peer === G.net.line.me ? 'me' : r.peer ? 'peer' : 'cpu', x: 0, y: 0, z: 0, yaw: 0, ground: true, run: 0, frozen: false, safe: 0, shoes: 0, call: 0, stun: 0, wet: 0, dash: 0, cool: 0, ball: false, inf: 0, tags: 0, thaws: 0, fresh: true })); this.phase = 'count'; this.left = o.set.time; this.count = this.mode.count || R.count; this.drops = []; } else { this.sim = new (this.mode.sim || G.Sim)(o.st, o.nav, o.set, o.roster); this.a = this.sim.a; this.take(this.sim); }
      let k = 0; this.bodies = this.a.map(a => { const b = new G.Body(a.who); b.mark = a.kind === 'cpu' ? 0 : MARK[k++ % 4]; this.g.add(b.root); return b; }); this.me = this.a.find(a => a.kind === 'me') || this.a[0]; this.yaw = this.me.yaw; this.pitch = .42; this.dist = 5; this.at = V(this.me.x, 1.2, this.me.z); this.items = {}; G.inp.duck = false;
      // little cubes that fly about
      const n = this.pn = 90; this.bits = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), n); this.bits.frustumCulled = false; this.b = Array.from({ length: n }, () => ({ l: 0 })); this.bi = 0; this.o = new THREE.Object3D(); this.o.scale.setScalar(0); this.o.updateMatrix(); const c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) { this.bits.setMatrixAt(i, this.o.matrix); this.bits.setColorAt(i, c); } this.g.add(this.bits);
    }
    take(s) { this.phase = s.phase; this.left = s.left; this.count = s.count; this.drops = s.drops; this.balls = s.balls; this.win = s.win; this.evs = s.ev; }
    burst(a, cols, n = 16) { const c = new THREE.Color(); for (let i = 0; i < n; i++) { const k = this.bi = (this.bi + 1) % this.pn, b = this.b[k]; Object.assign(b, { x: a.x + rand(-.5, .5), y: a.y + rand(.2, 1.4), z: a.z + rand(-.5, .5), u: rand(-3, 3), v: rand(1.5, 5), w: rand(-3, 3), l: 1, s: rand(.08, .18) }); this.bits.setColorAt(k, c.set(pick(cols))); } this.bits.instanceColor.needsUpdate = true; }
    step(dt) {
      const I = G.inp, me = this.me; this.t += dt; const s = Math.sin(this.yaw), c = Math.cos(this.yaw), mine = { mx: s * I.y - c * I.x, mz: c * I.y + s * I.x, jump: I.jump && !me.frozen, crouch: I.duck, call: I.call, act: I.act && !this.paused }; I.jump = I.call = I.act = false;
      if (!this.paused || G.net.role) { this.yaw -= I.x * Math.min(1, Math.hypot(I.x, I.y)) * 1.5 * dt; }
      this.yaw -= I.lookX * .0062; this.pitch = clamp(this.pitch + I.lookY * .004, .1, .95); I.lookX = I.lookY = 0; if (this.paused) { mine.mx = mine.mz = 0; mine.jump = false; }
      if (this.sim) { if (!this.paused || G.net.role) { if (G.net.role === 'host') G.net.hostHear(this.sim); let left = Math.min(dt, .2); while (left > .0005) { const d = Math.min(1 / 30, left); this.sim.step(d, mine); mine.jump = mine.call = mine.act = false; left -= d; } this.take(this.sim); if (G.net.role === 'host') { this.late -= dt; if (this.late <= 0) { this.late = .045; G.net.hostSay(this.sim); } } } }
      else this.follow(dt, mine);
      this.events(); this.draw(dt);
    }
    // on a guest's device
    follow(dt, mine) {
      const h = G.net.hear(); if (!h || (h.rn && h.rn !== this.guest)) { this.lost = true; return; } if (G.net.line.web && Date.now() - h.at > 2500) G.hud.say('รอเครื่องที่สร้างห้อง'); const s = h.s, me = this.me; if (!s) return; this.take(s);
      s.a.forEach((q, i) => { const a = this.a[i]; if (!a) return; const { x, y, z, yaw, run, crouch, ground, ...rest } = q; const was = a.frozen, side = a.side, { dash, cool } = a; Object.assign(a, rest); if (a === me) { a.dash = side === a.side ? dash : 0; a.cool = side === a.side ? cool : 1; } // his own dash runs on his own machine 
        if (a.fresh) { a.fresh = false; Object.assign(a, { x, y, z, yaw, vx: 0, vy: 0, vz: 0 }); if (a === me) { this.yaw = yaw; this.at.set(x, y + 1.2, z); } return; } if (a === me) { if (a.frozen) { a.x = x; a.y = y; a.z = z; a.crouch = crouch; a.run = 0; if (!was) a.vx = a.vz = a.vy = 0; } return; } (a.trail = a.trail || new G.Trail()).add(h.t, x, y, z, yaw); a.trail.show(a, Date.now(), dt); a.run = run; a.crouch = crouch; a.ground = ground; });
      if (mine.call) this.callT = .8; this.callT = Math.max(0, (this.callT || 0) - dt); if (mine.act && this.phase === 'go' && this.mode.free) { if (me.side === 'c') { if (G.dash(me, this.set)) G.sound.dash(); } else if (me.ball) G.net.claim('throw', me.id); } G.dashTick(me, this.set, dt); mine = G.dashWay(me, mine); const still = me.frozen || me.stun > 0 || this.phase === 'over' || (me.side === 'c' && this.phase === 'count'); let left = Math.min(dt, .2); while (left > .0005) { const d = Math.min(1 / 30, left); if (!me.frozen) me.run = G.drive(this.st, me, still ? { mx: 0, mz: 0 } : mine, d, G.paceOf({ ...me, kind: 'me' }, this.set)); if (me.leapt) me.hop = (me.hop || 0) + 1; mine.jump = false; left -= d; } me.hid = me.crouch && G.bushAt(this.st, me.x, me.z, me.y) >= 0;
      if (this.phase === 'go' && !me.frozen) for (const b of this.a) { if (b === me || Math.abs(b.y - me.y) > R.high || far(me, b) > R.reach || (this.touchT[b.id] || 0) > this.t) continue; const k = me.side === 'c' ? (b.side === 'r' && !b.frozen && !b.safe ? 'tag' : null) : b.side === 'r' && b.frozen ? 'thaw' : null; if (k) { G.net.claim(k, b.id); this.touchT[b.id] = this.t + .4; } }
      this.late -= dt; if (this.late <= 0) { this.late = .045; G.net.guestSay(me, this.guest, this.callT > 0); }
    }
    events() { for (const [n, k, i, j] of this.evs || []) { if (n <= this.seen) continue; this.seen = n; const a = this.a[i], b = this.a[j], me = this.me, N = q => q ? G.CAST[q.who].name : '';
      if (k === 'go' && this.mode.free) G.sound.go(); else if (k === 'go') { G.sound.go(); G.hud.say(me.side === 'c' ? 'ไปจับให้หมด!' : 'หนีเร็ว!'); }
      else if (k === 'tag' && b) { this.burst(b, ['#bff0ff', '#6fcbff', '#ffffff'], 22); G.sound.freeze(); G.hud.say(b === me ? 'โดนแช่แข็งแล้ว! รอเพื่อนมาแตะ' : a === me ? 'แช่แข็ง ' + N(b) + ' แล้ว!' : N(b) + ' โดนแช่แข็ง'); if (b === me) { G.inp.duck = false; if (navigator.vibrate) try { navigator.vibrate(120); } catch (_) {} } }
      else if (k === 'thaw' && b) { this.burst(b, ['#ffe14a', '#ffffff', '#ff9ac0'], 20); G.sound.thaw(); G.hud.say(b === me ? N(a) + ' ช่วยเราแล้ว วิ่งเลย!' : a === me ? 'ช่วย ' + N(b) + ' ได้แล้ว!' : N(a) + ' ช่วย ' + N(b) + ' แล้ว'); }
      else if (k === 'block' && a) { this.burst(a, ['#ffdf5a', '#fff'], 16); G.sound.block(); if (a === me) G.hud.say('โล่กันไว้ได้!'); }
      else if ((k === 'rise' || k === 'bite') && a) { const z = k === 'rise' ? a : b; if (!z) continue; this.burst(z, ['#7be04b', '#3f9a3a', '#d8ff5a'], 24); G.sound.zombie(); G.hud.say(k === 'rise' ? (z === me ? 'เรากลายเป็นซอมบี้! ไล่แตะเลย' : N(z) + ' กลายเป็นซอมบี้ หนีเร็ว!') : z === me ? 'โดนแตะแล้ว! ไปไล่แตะต่อเลย' : a === me ? 'แตะ ' + N(z) + ' ได้แล้ว!' : N(z) + ' ติดเชื้อแล้ว'); if (z === me) { G.inp.duck = false; if (navigator.vibrate) try { navigator.vibrate(150); } catch (_) {} } }
      else if (k === 'dash' && a) { if (a === me ? this.sim : far(a, me) < 9) G.sound.dash(); } else if (k === 'throw' && a) { if (a === me || far(a, me) < 9) G.sound.throw(); }
      else if (k === 'wet' && a) { G.sound.splash(); if (a === me) G.hud.say('โดนลูกบอลน้ำ! หยุด ' + G.ZOMBIE.wet + ' วินาที'); else if (b === me) G.hud.say('โดนเต็มๆ! รีบหนีไปเลย'); }
      else if (k === 'ball' && a) { this.burst(a, ['#38b6ff', '#ffffff'], 8); if (a === me) { G.sound.shield(); G.hud.say('ได้ลูกบอลน้ำ กดขว้างใส่ซอมบี้'); } }
      else if (k === 'shoes' && a) { this.burst(a, ['#ff4d3d', '#ffe14a'], 10); if (a === me) { G.sound.shoes(); G.hud.say('รองเท้าเร็ว!'); } }
      else if (k === 'shield' && a) { this.burst(a, ['#2f8fe0', '#ffcf3a'], 10); if (a === me) { G.sound.shield(); G.hud.say('ได้โล่ กันแตะได้ 1 ครั้ง'); } }
      else if (k === 'over') { const w = this.mode.won(me, this.a, this.win); w ? G.sound.won() : G.sound.lost(); this.endT = 2.4; } } }
    draw(dt) {
      const me = this.me, over = this.phase === 'over', P = this.g;
      this.a.forEach((a, i) => { const b = this.bodies[i], o = b.root; if (a.hop !== b.hop) { b.hop = a.hop; if (a === me) G.sound.jump(); } const cheer = over && this.mode.won(a, this.a, this.win) && !a.frozen; let p = a; if (this.sim && a.kind === 'peer' && a.trail) { p = b.at = b.at || { x: a.x, y: a.y, z: a.z, yaw: a.yaw }; a.trail.show(p, Date.now(), dt); } /* the rules use where he says he is, the picture glides */ o.position.set(p.x, p.y + (cheer ? Math.abs(Math.sin(this.t * 7 + i)) * .5 : 0), p.z); o.rotation.y = p.yaw; if (cheer && b.C.person) b.m.happy = .2; b.update(dt, a, b.mark); });
      const bush = me.crouch ? G.bushAt(this.st, me.x, me.z, me.y) : -1; if (bush !== this.bush) { if (bush >= 0) G.sound.leaf(); this.bush = bush; } G.world.update(dt, bush);
      for (const d of this.drops) if (!this.items[d.id]) { const m = this.items[d.id] = G.dropMesh(d.k); m.position.set(d.x, d.y, d.z); P.add(m); } for (const id in this.items) { const m = this.items[id]; if (!this.drops.some(d => d.id == id)) { P.remove(m); delete this.items[id]; } else { m.it.rotation.y += dt * 2; m.it.position.y = .35 + Math.sin(this.t * 3) * .12; } }
      // the balloons in the air; one that is gone has burst
      for (const b of this.balls) { let m = this.flying[b.id]; if (!m) { m = this.flying[b.id] = G.balloon(.24); m.position.copy(b); P.add(m); } m.position.lerp(b, this.sim ? 1 : Math.min(1, dt * 16)); m.rotation.x += dt * 9; } for (const id in this.flying) if (!this.balls.some(b => b.id == id)) { const m = this.flying[id], p = m.position; P.remove(m); delete this.flying[id]; this.burst({ x: p.x, y: Math.max(0, p.y - .7), z: p.z }, ['#38b6ff', '#bfeaff', '#ffffff'], 18); if (Math.hypot(p.x - me.x, p.z - me.z) < 9) G.sound.splash(); }
      this.bits_(dt); this.look(dt);
      this.signs(dt);
    }
    bits_(dt) { for (let i = 0; i < this.pn; i++) { const b = this.b[i]; if (b.l <= 0) continue; b.l -= dt * 1.5; b.v -= 12 * dt; b.x += b.u * dt; b.y = Math.max(.05, b.y + b.v * dt); b.z += b.w * dt; this.o.position.set(b.x, b.y, b.z); this.o.scale.setScalar(b.l > 0 ? b.s * Math.min(1, b.l * 2) : 0); this.o.updateMatrix(); this.bits.setMatrixAt(i, this.o.matrix); } this.bits.instanceMatrix.needsUpdate = true; }
    // the camera stays behind, and comes closer when something is in between
    look(dt) {
      const me = this.me, k = Math.min(1, dt * 12), C = G.camera, T = this.at; T.x = lerp(T.x, me.x, Math.min(1, dt * 18)); T.z = lerp(T.z, me.z, Math.min(1, dt * 18)); T.y = lerp(T.y, me.y + (me.crouch ? this.st.floors ? .55 : .8 : 1.35), k); const dx = -Math.sin(this.yaw) * Math.cos(this.pitch), dz = -Math.cos(this.yaw) * Math.cos(this.pitch), dy = Math.sin(this.pitch), want = C.aspect < 1 ? 5.6 : 4.9; let d = want; out: for (let q = .5; q <= want; q += .25) { const x = T.x + dx * q, y = T.y + dy * q, z = T.z + dz * q; for (const s of G.around(this.st, x, z)) if (x > s.x0 - .15 && x < s.x1 + .15 && z > s.z0 - .15 && z < s.z1 + .15 && y > s.y0 - .15 && y < s.y1 + .15) { d = Math.max(this.st.floors ? .2 : .9, q - .3); break out; } } this.dist = d < this.dist ? lerp(this.dist, d, this.st.floors ? 1 : Math.min(1, dt * 20)) : lerp(this.dist, d, Math.min(1, dt * 4)); C.position.set(T.x + dx * this.dist, Math.max(.3, T.y + dy * this.dist), T.z + dz * this.dist); C.lookAt(T.x, T.y + .25, T.z); this.bodies[me.id].root.visible = this.dist > (this.st.up ? 1.75 : 1.15); G.light(T);
    }
    signs(dt) {
      const me = this.me, run = this.phase === 'go'; let near = 99; if (me.side === 'r' && !me.frozen && run) for (const c of this.a) if (c.side === 'c') near = Math.min(near, far(c, me) + Math.abs(c.y - me.y) * .5); const warn = near < R.near ? 1 - near / R.near : 0; this.warn = lerp(this.warn || 0, warn, Math.min(1, dt * 6));
      this.beat -= dt; if (warn > 0 && this.beat <= 0) { G.sound.beat(); this.beat = lerp(1, .36, warn); }
      const n = Math.ceil(this.phase === 'count' ? this.count : this.left); if (n !== this.tick) { if (this.phase === 'count' && n > 0) G.sound.tick(); else if (run && n <= 10) G.sound.hurry(); this.tick = n; }
      if (this.callT0 > 0) this.callT0 -= dt; for (const a of this.a) if (a.call > 0 && a.frozen && !a.calling) { a.calling = true; G.sound.call(); } else if (!(a.call > 0)) a.calling = false;
      const to = []; if (run) { if (me.side === 'r' && !me.frozen) { for (const a of this.a) if (a.side === 'r' && a.frozen) to.push({ a, k: 'ice' }); } else if (me.side === 'c') { let b = null, s = 99; for (const a of this.a) if (a.side === 'r' && !a.frozen && !a.hid && far(a, me) < s) { s = far(a, me); b = a; } if (b && s > 3) to.push({ a: b, k: 'go' }); } } G.hud.draw(this, to);
    }
    end() { G.scene.remove(this.g); this.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }
  };
}
