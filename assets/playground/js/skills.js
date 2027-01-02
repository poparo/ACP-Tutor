// Skills: one for each of the 13 characters, switched on or off with the stage before a round (set.skills). Used by all modes; with skills off nothing here does anything.
// EVERY number to balance is in G.SKILL and G.SKILLS. Seconds and metres. time = how long it works (left out: it happens at once), wait = the rest after it, near / far = how far it reaches.
// How another mode gets them: see "Skills" in NOTES.md.
G.SKILL = {
  prin: { name: 'Rocket', text: 'พุ่งเร็วมากแป๊บเดียว', time: .7, wait: 9, speed: 11 },
  pun: { name: 'Sure Shot', text: 'ขว้างลูกบอลน้ำ ไม่มีพลาด', wait: 14, far: 11, speed: 15 }, // what the hit does is the mode's own rule for a balloon
  dad: { name: 'Muay Thai', text: 'เตะคนใกล้ๆ ให้กระเด็น', wait: 10, near: 2.8, stop: .9, push: { time: .35, speed: 11 } },
  mom: { name: 'Scream', text: 'กรี๊ด! คนใกล้ๆ หยุดนิ่ง', wait: 16, near: 6, stop: 1.3 },
  imp: { name: 'Tiny', text: 'ตัวจิ๋ว จับยากมาก', time: 5, wait: 12, size: .45, reach: .6 }, // size = how big it is drawn; reach = the share of the usual reach a hand needs
  cloth: { name: 'Invisible', text: 'หายตัวไปแป๊บนึง', time: 4, wait: 14, near: 1.6 }, // near = from here on one can see it a little
  bin: { name: 'Just a Bin', text: 'ปิดฝา ยืนนิ่งเป็นถังขยะ', time: 6, wait: 12, near: 1.3 }, // pressing again ends it
  lamp: { name: 'Long Tongue', text: 'แลบลิ้นแตะจากไกลๆ', wait: 9, far: 5 },
  tv: { name: 'Static', text: 'จอคนใกล้ๆ เป็นภาพซ่า', wait: 15, near: 8, fuzz: 3 },
  fridge: { name: 'Ice Floor', text: 'พื้นเป็นน้ำแข็ง คนอื่นลื่น', wait: 14, r: 3.5, lasts: 6, slip: 1.3 }, // slip = how well feet hold on it (14 on the ground)
  bug: { name: 'Fly', text: 'กดปุ่มบิน บินได้แป๊บเดียว' }, // its own button and numbers: G.FLY in physics.js; stays with skills off too, as it has no crawl button
  yak: { name: 'Club Slam', text: 'ทุบกระบอง คนใกล้ๆ เซ', wait: 12, near: 4, stop: 1 },
  king: { name: 'Warp', text: 'วาร์ปไปข้างหน้า', wait: 9, far: 5 }
};
// calm = after one stop nobody can be stopped by a skill again for so long; cpu = by level, how often in a second a computer player thinks of its skill when it would help
G.SKILLS = { preset: true, calm: 3, cpu: [.5, 1.1, 2] };
{
  const IDS = Object.keys(G.SKILL), B = G.SKILLS; for (const k of IDS) G.SKILL[k].id = k;
  const num = (x, lo, hi) => (x = Number(x), isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0), int = (x, lo, hi) => Math.round(num(x, lo, hi)), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), STOP = { mx: 0, mz: 0 }, NONE = 'ยังไม่มีใครอยู่ในระยะ';
  const of = G.skillOf = a => G.SKILL[a.who < G.WHO.length ? G.WHO[a.who].id : G.CAST[a.who].id], is = (a, ...l) => (a.sk > 0 || a.skOn) && l.includes(of(a).id);
  // these move the player himself, so they run on his own device; all the others are asked for and the host does them
  const own = a => ['prin', 'king'].includes(of(a).id), busy = a => a.frozen || a.stun > 0 || a.sit > 0 || a.demon || a.out || a.gone || a.kt > 0, inside = a => !a.out && !a.gone;
  const ahead = (a, b) => { const d = far(a, b) || 1; return ((b.x - a.x) * Math.sin(a.yaw) + (b.z - a.z) * Math.cos(a.yaw)) / d; };
  // whom a skill is for: the other side; where sides are secret, everybody else, whoever they are
  const others = (sim, a) => sim.a.filter(b => b !== a && (sim.mode.private ? inside(b) : b.side !== a.side && !b.frozen)), clear = (sim, a, b) => sim.sight(a, b) || sim.sight(a, b, .5);
  const best = (a, l, most, sim) => { let to = null, s = 1e9; for (const b of l) { const d = far(a, b), k = ahead(a, b); if (d > most || Math.abs((a.y || 0) - (b.y || 0)) > 2 || (d > 1.5 && k < .3) || !clear(sim, a, b)) continue; if (d * (2 - k) < s) { s = d * (2 - k); to = b; } } return to; };
  const hit = (sim, a, b) => { const S = of(a); if (S.fuzz) { b.fuzz = S.fuzz; if (b.kind === 'cpu') Object.assign(b.ai, { still: S.fuzz * .3, duck: false, t: 0 }); } if (S.stop) { if (b.calm > 0) return; b.stun = Math.max(b.stun, S.stop); b.calm = S.stop + B.calm; }
    b.hitn = (b.hitn || 0) % 999 + 1; b.hitk = IDS.indexOf(S.id); b.kx = b.kz = 0; if (S.push && (sim.mode.private || a.side === 'r')) { /* a chaser does not want them further off */ const d = far(a, b), x = d > .05 ? (b.x - a.x) / d : Math.sin(a.yaw), z = d > .05 ? (b.z - a.z) / d : Math.cos(a.yaw); b.kx = x; b.kz = z; if (b.kind !== 'peer') knock(b); } };
  const knock = b => { const P = G.SKILL[IDS[b.hitk]].push; if (!P || !b.kx && !b.kz) return; b.kt = P.time; b.vx = b.kx * P.speed; b.vz = b.kz * P.speed; };
  const around = (sim, a) => { for (const b of others(sim, a)) if (far(a, b) < of(a).near && Math.abs(a.y - b.y) < 2 && clear(sim, a, b)) hit(sim, a, b); };
  // a warp is a very quick walk in small steps, so it ends at whatever a walk would end at
  const leap = (st, a) => { const mx = Math.sin(a.yaw), mz = Math.cos(a.yaw), v = 20, { run, hop } = a; for (let i = 0; i < G.SKILL.king.far / .2; i++) { const { x, z } = a; a.vx = mx * v; a.vz = mz * v; G.drive(st, a, { mx, mz, crouch: a.crouch }, .01, v * (a.crouch ? 2 : 1)); if (far(a, { x, z }) < .04) break; } a.vx = mx * 4; a.vz = mz * 4; a.run = run; a.hop = hop; };
  // what each one does on the device that holds the round. false = there is nothing to use it on, and no wait either; a number = the one it was aimed at
  const DO = {
    prin() {}, imp() {}, cloth() {}, bin() {}, dad: around, mom: around, yak: around, tv: around,
    king(sim, a) { if (a.kind !== 'peer') leap(sim.st, a); },
    fridge(sim, a) { sim.ice.push({ id: ++sim.seq, x: a.x, y: G.floor(sim.st, a.x, a.z, a.y + .3)[0], z: a.z, t: G.SKILL.fridge.lasts }); },
    pun(sim, a) { const S = G.SKILL.pun, to = best(a, others(sim, a).filter(b => !(b.safe > 0) && !(b.sit > 0) && !G.skill.hides(b)), S.far, sim); if (!to) return false; const d = Math.max(.3, far(a, to)); sim.balls.push({ id: ++sim.seq, by: a.id, to: to.id, x: a.x, y: a.y + 1.2, z: a.z, vx: (to.x - a.x) / d * S.speed, vy: 0, vz: (to.z - a.z) / d * S.speed, t: 0 }); return to.id; },
    lamp(sim, a) {
      const S = G.SKILL.lamp, P = sim.mode.private; if (!P && a.side === 'c') { const b = best(a, others(sim, a).filter(b => !(b.safe > 0) && !is(b, 'bin', 'cloth')), S.far, sim); if (!b) return false; sim.touch(a, b); return b.id; }
      if (!P) { const b = best(a, sim.a.filter(b => b.side === 'r' && b.frozen && sim.t - b.iced > 1), S.far, sim); if (b) { sim.mode.meet(sim, a, b); return b.id; } }
      // no friend to help: it fetches something from the ground
      const d = best(a, sim.drops.filter(d => P ? d.k === 2 && a.ball < G.WTM.ball.hold : sim.mode.may(a, d.k)), S.far, sim); if (!d) return false; Object.assign(d, { x: a.x, y: a.y, z: a.z });
    }
  };
  const K = G.skill = {
    of, is, hides: a => is(a, 'bin', 'cloth'), hard: a => is(a, 'bin', 'cloth', 'imp'), size: a => is(a, 'imp') ? G.SKILL.imp.reach : 1,
    // does v not see a because of a skill? For the computer players, and for what a secret game sends
    lost: (v, a) => v.fuzz > 0 || K.hides(a) && far(v, a) > of(a).near, gone: (v, a) => is(a, 'cloth') && far(v, a) > G.SKILL.cloth.near,
    can: (a, slack = 0) => of(a).id !== 'bug' && !busy(a) && !(a.sk > 0) && !(a.skw > slack),
    // on the device that holds the round
    use(sim, a) {
      if (!a || !sim.set.skills || sim.phase !== 'go') return false; const S = of(a); if (S.id === 'bin' && a.sk > 0) { a.sk = 0; a.skw = S.wait; return true; } if (!K.can(a, a.kind === 'peer' ? .4 : 0)) return false;
      const to = DO[S.id](sim, a); if (to === false) return false; a.sk = S.time || 0; a.skw = S.time ? 0 : S.wait; sim.say('sk', a.id, sim.mode.private || to === undefined ? -1 : to); if (sim.mode.private) sim.ev[sim.ev.length - 1].no = sim.a.filter(v => sim.hidden(v, a)).map(v => v.id); /* whoever cannot see him hears nothing of it */ return true;
    },
    // every step, for everybody; also on a guest's device for himself (ice: what lies on the floor)
    tick(a, dt, ice) {
      for (const k of ['fuzz', 'calm', 'kt']) if (a[k] > 0) a[k] = Math.max(0, a[k] - dt); if (a.sk > 0) { const S = of(a); a.sk -= dt; if (a.sk <= 0 || a.frozen || a.sit > 0 || a.demon || a.out || a.gone || a.stun > 0 && S.id !== 'imp') { a.sk = 0; a.skw = S.wait; } } else if (a.skw > 0) a.skw = Math.max(0, a.skw - dt);
      const F = G.SKILL.fridge; a.slip = !!ice && ice.length > 0 && of(a).id !== 'fridge' && ice.some(z => far(a, z) < F.r && Math.abs(a.y - z.y) < .6) ? F.slip : 0;
    },
    melt(sim, dt) { if (sim.ice.length) sim.ice = sim.ice.filter(z => (z.t -= dt) > 0); },
    // where he really goes, and how fast: a push and the rocket go before the thumb
    way(a, i) { if (a.frozen) return i; if (a.kt > 0) return { mx: a.kx, mz: a.kz, crouch: a.crouch }; if (is(a, 'bin')) return STOP; if (!(a.sk > 0) || of(a).id !== 'prin') return i; const m = Math.hypot(i.mx, i.mz); return { ...i, crouch: false, mx: m > .12 ? i.mx / m : Math.sin(a.yaw), mz: m > .12 ? i.mz / m : Math.cos(a.yaw) }; },
    pace(a, v) { if (a.kt > 0) return G.SKILL.dad.push.speed * (a.crouch ? 2 : 1); return a.sk > 0 && of(a).id === 'prin' ? G.SKILL.prin.speed : v; },
    // a ball that does not miss
    stops: a => { if (a.calm > 0) return false; a.calm = B.calm + 1; return true; }, // may a skill stop him now? Then not again for a while
    steer(sim, b) { if (b.to === undefined) return; const a = sim.a[b.to], v = G.SKILL.pun.speed, d = Math.max(.1, far(a, b)); b.vx = (a.x - b.x) / d * v; b.vz = (a.z - b.z) / d * v; b.vy = (a.y + .9 - b.y) / Math.max(.05, d / v); },

    // ---- the computer players ----
    cpu(sim, a, dt) {
      if (!sim.set.skills || sim.phase !== 'go' || !K.can(a)) return; const P = sim.mode.private, r = P || a.side === 'r', level = P || !r ? sim.set.level : sim.mates; if (Math.random() > dt * B.cpu[level]) return;
      // in a game of secrets the infected and the others use it for the same reasons, or it would tell who is who
      const S = of(a), l = P ? sim.foes(a) : sim.a.filter(b => b.side !== a.side && !b.frozen && (r ? !K.lost(a, b) && sim.sight(a, b) : sim.seen(a, b))); let f = null, d = 99; for (const b of l) if (Math.abs(a.y - b.y) < 2 && far(a, b) < d) { d = far(a, b); f = b; }
      const yes = S.id === 'lamp' ? true : !f ? P && Math.random() < .03 : S.near && !S.time ? d < S.near * .85 : S.id === 'fridge' ? d < 5 : S.id === 'pun' ? d < 9 : S.id === 'bin' ? r && d > 3.5 && d < 12 : S.time && S.id !== 'prin' ? d < 7 : r ? d < 4.5 && a.run > .5 : d > 2 && d < 7 && ahead(a, f) > .85;
      if (yes) K.use(sim, a);
    },

    // ---- between devices ----
    pack: a => [Math.ceil((a.sk || 0) * 10), Math.ceil((a.skw || 0) * 10), Math.ceil((a.fuzz || 0) * 10), a.hitn || 0, a.hitk || 0, Math.round((a.kx || 0) * 100), Math.round((a.kz || 0) * 100)],
    read: r => { r = Array.isArray(r) ? r : []; return { sk: num(r[0], 0, 99) / 10, skw: num(r[1], 0, 999) / 10, fuzz: num(r[2], 0, 99) / 10, hitn: int(r[3], 0, 999), hitk: int(r[4], 0, IDS.length - 1), kx: num(r[5], -100, 100) / 100, kz: num(r[6], -100, 100) / 100 }; },
    packIce: l => (l || []).map(z => [z.id, Math.round(z.x * 100), Math.round(z.y * 100), Math.round(z.z * 100)]), readIce: l => (Array.isArray(l) ? l : []).slice(0, 9).filter(Array.isArray).map(z => ({ id: int(z[0], 0, 1e6), x: num(z[1], -4100, 4100) / 100, y: num(z[2], 0, 900) / 100, z: num(z[3], -4100, 4100) / 100 })),
    // a guest: what the host said of me has just been taken over; was = how it stood here. His own movement runs ahead of the host for a moment, and a push is carried out here
    keep: a => ({ sk: a.sk, skw: a.skw, hitn: a.hitn }), sync(a, was, t) { if (own(a) && t - (a.skAt ?? -9) < .9) { a.sk = was.sk; a.skw = was.skw; } if (was.hitn !== undefined && a.hitn !== was.hitn) knock(a); },
    // the button: on the device that holds the round it is done here, on a guest's it is asked for
    press(p) {
      const a = p.me; if (!p.set.skills || p.phase !== 'go') return; if (p.sim) { const q = p.sim.a[a.id], ready = K.can(q); if (!K.use(p.sim, q)) { G.sound.no(); if (ready) G.hud.say(NONE); } return; }
      if (p.askT > 0) return; if (!K.can(a) && !is(a, 'bin')) { G.sound.no(); return; } p.askT = 1; G.net.claim('skill', a.id); if (!own(a)) return; const S = of(a); a.skAt = p.t; a.sk = S.time || 0; a.skw = S.time ? 0 : S.wait; if (S.id === 'king') leap(p.st, a);
    }
  };

  // ---- on the screen ----
  if (typeof document !== 'undefined') {
    const $ = id => document.getElementById(id), COL = { dad: 0xff8a3c, mom: 0xff7ac0, yak: 0xffc62e, tv: 0x58d6f2 }; let ringG, iceG, pinkM, plain;
    const ring = (p, a, r, c) => { ringG = ringG || new THREE.RingGeometry(.88, 1, 44).rotateX(-Math.PI / 2); const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .85, depthWrite: false })); m.position.set(a.x, a.y + .12, a.z); p.g.add(m); p.fx.push({ t: 0, len: .55, m, go: k => { m.scale.setScalar(.3 + r * (1 - (1 - k) * (1 - k))); m.material.opacity = .85 * (1 - k); } }); };
    const tongue = (p, a, to) => { pinkM = pinkM || new THREE.MeshBasicMaterial({ color: 0xff7fa5 }); const m = new THREE.Mesh(new THREE.BoxGeometry(.2, .09, 1).translate(0, 0, .5), pinkM); p.g.add(m); p.fx.push({ t: 0, len: .4, m, go: k => { const x = to ? to.x : a.x + Math.sin(a.yaw) * 4, y = (to ? to.y : a.y) + .8, z = to ? to.z : a.z + Math.cos(a.yaw) * 4; m.position.set(a.x, a.y + .85, a.z); m.lookAt(x, y, z); m.scale.z = Math.max(.05, Math.hypot(x - a.x, y - a.y - .85, z - a.z) * Math.sin(Math.min(1, k * 1.15) * Math.PI)); } }); };
    // a bin like any other: no eyes, no teeth
    const bin = () => { plain = plain || new Vox().soft(0, 1, 0, 11, 11, 10, (x, y, z, i) => i % 3 === 1 ? '#17867c' : '#1fa79a', 1, 0).box(1, 0, 1, 9, 1, 8, '#2b2030').soft(-1, 12, -1, 13, 3, 12, '#2dc7b8', 1, 1).box(4, 15, 4, 3, 1, 3, '#17867c').geo(.095, [5.5, 0, 5]); const m = G.mesh(plain, G.solid()); return m; };
    const floor = () => { iceG = iceG || new THREE.CircleGeometry(G.SKILL.fridge.r, 40).rotateX(-Math.PI / 2); const g = new THREE.Group(), m = new THREE.Mesh(iceG, new THREE.MeshBasicMaterial({ color: 0xbdefff, transparent: true, opacity: .62, depthWrite: false })), e = new THREE.Mesh(new THREE.RingGeometry(G.SKILL.fridge.r - .14, G.SKILL.fridge.r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, depthWrite: false })); m.position.y = .05; e.position.y = .06; g.add(m, e); return g; };
    const WHO = (p, a) => a.name || G.CAST[a.who].name, HIT = { dad: 'โดน Muay Thai! กระเด็นเลย', mom: 'โดน Scream! หยุดแป๊บนึง', yak: 'โดน Club Slam! เซแป๊บนึง', tv: 'โดน Static! จอซ่าแป๊บนึง' };
    // the news that somebody has used his skill
    K.show = (p, a, b) => {
      const S = of(a), me = p.me, near = a === me || far(a, me) < 14, s = G.sound; if (a === me) G.hud.say(S.name + '!'); if (a.fresh && a !== me || a.dim) return;
      if (COL[S.id]) ring(p, a, S.near, COL[S.id]); if (S.id === 'lamp') tongue(p, a, b); if (S.id === 'king') p.burst(a, ['#b072ff', '#5a2fa0', '#ffffff'], 18); if (S.id === 'imp') p.burst(a, ['#e8569a', '#ffd23f'], 12); if (S.id === 'cloth') p.burst(a, ['#c3aef7', '#ffffff'], 12);
      if (near) ({ prin: s.dash, pun: s.throw, dad: s.block, mom: s.scream, imp: s.duck, cloth: s.poof, bin: s.thud, lamp: s.slurp, tv: s.fuzz, fridge: s.freeze, yak: s.thud, king: s.poof }[S.id] || s.click)();
    };
    // after everybody has been placed, before the camera
    K.draw = (p, dt) => {
      const on = p.set.skills, me = p.me, P = p.mode.private; if (!on) { G.hud.put('s', '', () => { $('bSkill').hidden = true; $('fuzz').className = ''; }); return; }
      if (!p.fx) Object.assign(p, { fx: [], floors: {}, hitSeen: 0 }); if (P) { if (p.sim) Object.assign(me, p.v.me.skill); me.stun = p.my.stun; }
      p.a.forEach((a, i) => {
        const b = p.bodies[i], o = b.root, id = of(a).id, act = is(a, id) && !a.frozen && !a.demon, self = a === me; if (!p.mode.sight && !P && !self) o.visible = true;
        if (id === 'imp') { b.sz = lerp(b.sz || 1, act ? G.SKILL.imp.size : 1, Math.min(1, dt * 9)); o.scale.setScalar(b.sz); }
        if (id === 'cloth') { const close = self || far(a, me) < G.SKILL.cloth.near; if (act && !close) o.visible = false; if (!!b.ghost !== act) { b.ghost = act; for (const m of b.mats) { m.transparent = act || !!b.pale; m.opacity = act ? .32 : b.pale ? .45 : 1; m.needsUpdate = true; } } }
        if (id === 'bin') { if (act && !b.plain) { b.plain = bin(); o.add(b.plain); } if (b.plain) { b.plain.visible = act; b.tilt.visible = !act; if (act && !self) for (const k of ['ring', 'cone', 'ball', 'wetB', 'held', 'wind']) b[k].visible = false; } }
        if (id === 'prin' && act && o.visible && (b.puff = (b.puff || 0) - dt) <= 0) { b.puff = .05; p.burst({ x: a.x, y: a.y - .1, z: a.z }, ['#ff8a3c', '#ffe14a', '#ffffff'], 2); }
        if (P && a.dz) b.tilt.rotation.z = Math.sin(p.t * 20) * .12;
      });
      p.fx = p.fx.filter(f => { f.t += dt; if (f.t >= f.len) { p.g.remove(f.m); return false; } f.go(f.t / f.len); return true; });
      const l = p.ice || []; for (const z of l) if (!p.floors[z.id]) { const m = p.floors[z.id] = floor(); m.position.set(z.x, z.y, z.z); p.g.add(m); } for (const id in p.floors) if (!l.some(z => z.id == id)) { p.g.remove(p.floors[id]); delete p.floors[id]; }
      if (!p.told && p.t > .8) { p.told = true; const S = of(me); G.hud.say('Skill: ' + S.name + ' · ' + S.text); }
      if ((me.hitn || 0) !== p.hitSeen) { p.hitSeen = me.hitn || 0; if (p.hitSeen) { G.hud.say(HIT[IDS[me.hitk]] || ''); G.sound.block(); if (navigator.vibrate) try { navigator.vibrate(80); } catch (_) {} } }
      if (p.askT > 0 && ((p.askT -= dt) <= 0 || p.askT < .7 && (me.sk > 0 || me.skw > 0))) { if (!(me.sk > 0 || me.skw > 0) && !busy(me)) { G.sound.no(); G.hud.say(NONE); } p.askT = 0; }
      G.hud.put('f', me.fuzz > .4 && p.phase === 'go', v => $('fuzz').className = v ? 'on' : '');
      // the button: its name when ready, the seconds left while it works and while it rests
      const S = of(me), show = S.id !== 'bug' && p.phase !== 'over' && !me.out && !me.gone && !(P && p.my.demon), w = me.sk > 0 ? 'on' : me.skw > 0 ? 'off' : busy(me) || p.phase !== 'go' ? 'dim' : 'ok', n = w === 'on' ? Math.ceil(me.sk) : w === 'off' ? Math.ceil(me.skw) : '';
      G.hud.put('s', show ? w + n : '', v => { const b = $('bSkill'); b.hidden = !v; b.className = w; b.replaceChildren(...(n ? [Object.assign(document.createElement('b'), { textContent: n }), Object.assign(document.createElement('small'), { textContent: S.name })] : [S.name])); });
      if (show && w === 'off') $('bSkill').style.setProperty('--k', (1 - me.skw / S.wait).toFixed(2));
    };
    { const c = document.createElement('canvas'), x = (c.width = c.height = 128, c.getContext('2d')), d = x.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const v = 105 + Math.random() * 90; d.data.set([v, v, v + 6, 255], i); } x.putImageData(d, 0, 0); $('fuzz').style.backgroundImage = `url(${c.toDataURL()})`; } // grey snow without black or white, drifting slowly: no flashing
    $('bSkill').onpointerdown = e => { e.preventDefault(); G.inp.skill = true; }; addEventListener('keydown', e => { if (!e.repeat && e.code === 'KeyR' && G.play && !G.play.paused) G.inp.skill = true; });
  }
}
