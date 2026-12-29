// The rules: five floors from 5 down to 1; mend three machines and the lift can go one floor further, on floor 1 the way out opens. Two ghosts hunt by their own senses, three hearts, the lift is safe with its doors shut.
G.NAMES = ['ปรินทร์', 'ปุญญ์', 'พ่อ']; // 0 green shirt, 1 yellow shirt, 2 the father; the only place the names stand
G.LINES = [ // 0 green shirt, 1 yellow shirt; text bubbles only
  { near: 'ผีมาแล้ววิ่งเร็ว', hush: 'เงียบเดี๋ยวมันได้ยิน', hole: 'นี่ไงทะลุได้', lift: 'ลิฟต์มาแล้ว', away: 'พวกเรารอดแล้ว', hide: 'มันมองไม่เห็นเรา' },
  { near: 'วิ่งเร็ว ผีกำลังตามมา ได้ยินเสียงไหม', hush: 'เงียบ ผีกำลังตามมา', hole: 'นี่ไงรูมุดตรงนี้', lift: 'ลิฟต์มาแล้วเย้เราไปได้แล้ว', away: 'รอดแล้ว', hide: 'มันมองไม่เห็นเรา' },
  { near: 'เข้ามาเลย พ่อไม่กลัว', hole: 'ตรงนี้มุดได้', lift: 'ลิฟต์มาแล้ว', away: 'ออกมาได้แล้ว', hit: 'ออกไปให้พ้น', hide: 'มันมองไม่เห็นเรา' }
];
// speed: how quick the crawler is; hear: how far it hears; near: how often a ghost wanders toward the player; see: how far the krasue sees; know: seconds it remembers; clock: how often the lights go out; hop: how far it comes each time; call: the last machine calls the crawler; still: ghosts stand still during a mini-game and for this many seconds after it (0: they keep moving); away: seconds a ghost stays away after the father drove it off; duck: from how far the krasue notices a child ducked beside furniture when nothing stands between them
// Looks, scares and hearts are the same in every mode.
G.MODES = {
  easy: { name: 'ง่าย', text: 'ผีช้ามาก และหยุดนิ่งตอนเล่นมินิเกม', key: '-easy', speed: .55, hear: .5, near: .2, see: 7.5, know: 1.5, clock: .55, hop: 1.5, call: false, still: 3, away: 22, duck: 2.2, hush: 8, light: 7, rest: 5 },
  mid: { name: 'ปานกลาง', text: 'ผีช้าลง และหยุดนิ่งตอนเล่นมินิเกม', key: '-mid', speed: .78, hear: .75, near: .6, see: 10, know: 3.5, clock: .78, hop: 2, call: true, still: 1.5, away: 16, duck: 3.2, hush: 6, light: 5.5, rest: 6.5 },
  hard: { name: 'ยาก', text: 'ผีเร็ว และยังเดินต่อตอนเล่นมินิเกม', key: '', speed: 1, hear: 1, near: 1, see: 13, know: 6, clock: 1, hop: 2.4, call: true, still: 0, away: 11, duck: 99, hush: 5, light: 4.5, rest: 8 }
};
G.makeGame = c => {
  const { kids, map: M, world, blind, krasue, cam, base, look, move, keys, say, wide, mini } = c, S = G.sound, L = world.lift, PI = Math.PI;
  const P = { p: V(), yaw: 0, hearts: 3, done: 0, state: 'off', fast: false, slow: false, skill: 0, cool: 0, door: 0, time: 0, near: null, hint: 0 }, B = {}, K = {}, fw = V(), head = V(), tmp = V(), ACT = 1.15, PACE = [0, 1, 1, .94, .88, .8]; // PACE: how quick the ghosts are on each floor
  let D = G.MODES.hard, said = {}, time = 0, dist = 2.2, eyeY = 1, hitU = 0, fAll = null, fFloor = null, fT = 0, fx = 99, fz = 99, power = 0, blackout = 1, faint = 0;
  const line = (k, gap = 14) => { if ((said[k] ?? -99) + gap > time) return; said[k] = time; say(G.LINES[c.picked()][k], 2.8); };
  const zOf = q => q + ZC, spotNear = P.spotNear = (x, z, lo, hi) => { let best = null; for (let i = 0; i < 40; i++) { const a = rand(-14, 14), b = zOf(rand(-14, 14)); if (M.at(a, b) !== 1) continue; const d = Math.hypot(a - x, b - z); if (d >= lo && d <= hi) return { x: a, z: b }; best = best || { x: a, z: b }; } return best || { x: 0, z: zOf(5) }; };
  const nearestLit = f => ({ x: f.x, z: f.z });

  // level: the lowest floor the lift can reach so far; plan[n]: which rooms hold machines on floor n and which are mended
  // which three mini-games a floor gets: one about the lift, one of the floor's own, one from the rest; the ones seen least come first
  const LIFT = ['keys', 'stop', 'weigh'], OWN = { 5: ['tv', 'torn', 'glass'], 4: ['xray', 'files', 'torch'], 3: ['gears', 'steam', 'flip'], 2: ['socks', 'leaks', 'pump'], 1: ['lock', 'maze'] }, OLD = ['wire', 'lamp', 'pipe']; let seen = {}; try { seen = JSON.parse(G.store.getItem('seen') || '{}') || {}; } catch (_) {}
  const games = n => { const got = [], take = pool => { const low = pool.filter(i => !got.includes(i)).map(i => [(seen[i] || 0) + (OLD.includes(i) ? 1 : 0) + Math.random() * .9, i]).sort((a, b) => a[0] - b[0])[0][1]; got.push(low); seen[low] = (seen[low] || 0) + 1; }; take(LIFT); take(OWN[n]); take([...LIFT, ...OLD, ...OWN[n]]); return got; };
  const draw = (n, done) => { const r = G.FLOORS[n].rooms.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[r[i], r[j]] = [r[j], r[i]]; } P.plan[n] = { rooms: r.slice(0, 3), done: [done, done, done], ids: null }; };
  P.start = (n, retry) => { P.plan = {}; for (let i = 1; i <= 5; i++) draw(i, i > n); P.level = P.floor = n; Object.assign(P, { hearts: 3, fast: false, slow: false, skill: 0, cool: 0, chased: 0, hit: null, near: null, full: retry ? P.full : n === 5, time: retry ? P.time : 0 }); said = {}; };
  P.setMode = m => { P.mode = m; D = G.MODES[m]; };
  P.save = () => { try { G.store.setItem('level' + D.key, P.level); } catch (_) {} };
  P.enter = n => { const o = P.plan[n]; if (!o.ids) { o.ids = games(n); try { G.store.setItem('seen', JSON.stringify(seen)); } catch (_) {} } M.setStations(o.ids); M.load(n); P.F = M.F; P.floor = n; M.stations.forEach((s, i) => { s.put(o.rooms[i]); s.done = o.done[i]; s.show(s.done); }); P.done = o.done.filter(Boolean).length; M.unlocked = !!P.F.exit && P.done === 3; P.opening = M.unlocked ? 1 : 0; M.setExit(P.opening); P.near = null; P.rest = 0; P.hit = null; P.inside = false; fAll = null; fx = 99; blackout = 1; P.fear = 0; said.hole = undefined; P.calm(); c.hud(); };
  P.calm = () => { // both ghosts far from the lift again
    const a = rand() < .5 ? -8 : 8; blind.place(a, zOf(-8), 0, 1, true); krasue.place(zOf(rand(-3, 0)), -a); Object.assign(B, { f: null, heard: -9, wait: 1.5, warned: 0, flee: 0 }); Object.assign(K, { flee: 0, gone: 0, t: 5, off: false, stun: 0, know: 0, f: null, gap: 99, sees: false }); P.bd = 99; blind.group.visible = P.F.b; krasue.group.visible = P.F.k; };
  P.leaveLift = () => { P.p.set(0, 0, -19.2); P.yaw = 0; look.x = look.tx = PI; look.y = look.ty = 0; P.state = 'play'; P.door = 1; P.ding = true; P.out = 1.5; dist = .6; P.skill = 0; fx = 99; P.field(); c.tools(); };
  P.field = () => { if (Math.hypot(P.p.x - fx, P.p.z - fz) < .3 && fAll) return; fx = P.p.x; fz = P.p.z; fAll = M.field(fx, fz, true); fFloor = M.field(fx, fz, false); };

  // ---- the father drives a ghost off: the stick at SWING, the water at SPLASH, then it runs ----
  const dad = () => c.picked() === 2, SWING = .38, SPLASH = .62, HITS = 1.3, wrap = a => (a + PI * 9) % (PI * 2) - PI;
  P.strike = (g, close, inLift) => {
    if (P.hit) return; if (P.state === 'mini') P.stopRepair(); const o = g === 'b' ? blind.b : krasue.p, a = Math.atan2(-(o.x - P.p.x), -(o.z - P.p.z)); P.hit = { g, t: 0, a, inLift, n: 0 }; P.fast = P.slow = false; if (!inLift) { look.tx = look.x + wrap(a - look.x); look.ty = 0; }
    if (g === 'k') { K.off = false; K.stun = 0; if (close && !inLift && !P.crawling) { const l = Math.hypot(krasue.p.x - P.p.x, krasue.p.z - P.p.z) || 1; krasue.place(P.p.z + (krasue.p.z - P.p.z) / l * 1.5, P.p.x + (krasue.p.x - P.p.x) / l * 1.5); } } else if (blind.up) blind.drop();
    if (close) { S.scream(); c.jolt(.6, 1); } else S.sting(.8); c.tools();
  };
  const strikeTick = dt => { // while he strikes, both ghosts stand; the one he faces rears up
    const h = P.hit; h.t += dt; blackout = 1; P.fear = .4; K.sees = false; const at = h.g === 'b' ? V().copy(blind.b).setY(Math.max(.35, blind.b.y)) : V().copy(krasue.hp);
    if (h.n < 1 && h.t > SWING) { h.n = 1; S.thud(.6); c.jolt(.12, .5); }
    if (h.n < 2 && h.t > SPLASH - .16) { h.n = 2; const k = kids[2]; k.group.updateMatrixWorld(true); c.splash.fire(P.crawling ? V().copy(cam.position).add(V(0, -.12, 0)) : k.bottle.getWorldPosition(V()), at); S.splash(.35); S.flash(); }
    if (h.n < 3 && h.t > SPLASH + .1) { h.n = 3; S.scream(true); c.jolt(.15, .5); P.chased++; send(h.g); said.hit = -99; line('hit', 0); c.desc(h.g === 'b' ? 'ผีตาบอดหนีไปแล้ว เดี๋ยวมันจะกลับมา' : 'กระสือหนีไปแล้ว เดี๋ยวมันจะกลับมา', 4); P.cool = D.rest; }
    if (h.n < 3) { if (P.F.b) blind.update(dt, { look: h.g === 'b' ? V(P.p.x, 1.4, P.p.z) : null, calm: h.g !== 'b', jaw: h.g === 'b' ? 1 : 0, far: .2 }); if (P.F.k) { krasue.group.visible = h.g === 'k' || K.gap <= 26; krasue.lampK = 1; krasue.update(dt, { look: V(P.p.x, 1.5, P.p.z), open: h.g === 'k' ? 1 : 0, heat: h.g === 'k' ? 1 : 0, roll: h.g === 'k' && h.n ? .5 * Math.sin(time * 40) : 0 }); } }
    if (h.t >= HITS) { P.hit = null; c.tools(); } return h.n < 3;
  };
  const send = g => { // somewhere far, on a way that does not lead past him
    const o = g === 'b' ? blind : krasue.p; let best = null, bs = -1; for (let i = 0; i < 7; i++) { const s = spotNear(P.p.x, P.p.z, 13, 30), f = M.field(s.x, s.z, g === 'b'), a = M.dist(f, o.x, o.z), b = M.dist(f, P.p.x, P.p.z), v = (a < b + .3 ? 100 : 0) + M.dist(g === 'b' ? fAll : fFloor, s.x, s.z); if (a < 200 && v > bs) { bs = v; best = f; } }
    if (g === 'b') { B.f = best; B.k = -1; B.flee = D.away; B.hunt = false; B.wait = 0; B.heard = -9; } else { K.run = best; K.flee = 1.1; K.gone = D.away; K.know = 0; K.f = null; K.stun = 0; }
  };
  P.use = () => { if (P.skill > 0 || P.cool > 0 || P.state !== 'play' || P.hit) return; if (dad()) { const s = (o, e) => e > 0 ? 99 : M.sees({ x: o.x, z: o.z }, P.p) ? Math.hypot(o.x - P.p.x, o.z - P.p.z) : 99, b = P.F.b && !blind.up ? s(blind, B.flee) : 99, k = P.F.k && !K.off ? s(krasue.p, K.gone) : 99; if (Math.min(b, k) < 5.5) P.strike(b < k ? 'b' : 'k', false); else { c.desc('ผียังไม่อยู่ใกล้ รอให้มันเข้ามาก่อน'); P.cool = 1.5; c.tools(); } return; } const y = c.picked() === 1; P.skill = y ? D.light : D.hush; if (y) { S.flash(); P.flash = 1; if (K.gap < 11 && K.sees) { K.stun = D.light; if (K.off) { K.off = false; S.buzz(); } c.desc('แสงหยุดกระสือไว้แล้ว รีบไป'); } else c.desc(P.F.k ? 'ฉายไฟตอนเห็นกระสือ มันจะหยุดนิ่ง' : 'ไฟสว่างขึ้น แต่ผีตาบอดมองไม่เห็นแสง'); } else { S.hush(); line('hush', 5); c.desc(P.F.b ? 'ผีตาบอดไม่ได้ยินเสียงเท้าแล้ว' : 'เดินเงียบอยู่ แต่กระสือยังมองเห็นนะ'); } c.tools(); };
  P.label = () => { const n = dad() ? 'ไล่ผี' : c.picked() ? 'ฉายไฟ' : 'เดินเงียบ'; if (P.hit) return [n, 'on']; return P.skill > 0 ? [`${n} ${Math.ceil(P.skill)}`, 'on'] : P.cool > 0 ? [`รอ ${Math.ceil(P.cool)}`, 'wait'] : [n, 'hot']; };
  const noise = P.noise = (r, x = P.p.x, z = P.p.z) => { if (r < 12 && P.skill > 0 && !c.picked()) return; if (M.dist(fAll, blind.x, blind.z) < r * D.hear) hear(x, z); };
  const hear = (x, z) => { if (!P.F.b || B.flee > 0) return; const k = M.near(x, z); if (B.k !== k || !B.f) { B.k = k; B.f = M.field(x, z, true); } if (time - B.heard > 4) { S.breath(.16); S.scrape(.2, G.pan(blind.b)); } B.heard = time; B.wait = 0; B.hunt = true; B.gx = x; B.gz = z; };

  // ---- a machine ----
  P.repair = () => { if (P.state !== 'play' || P.hit || !P.near || P.near.done) return; const s = P.near; P.state = 'mini'; P.fast = P.slow = false; move.x = move.y = 0; P.p.copy(s.at); P.yaw = Math.atan2(-s.n.x, -s.n.z); look.y = look.ty = 0; look.x = look.tx = 0; P.side = 1; let best = -1; const px = s.n.z, pz = -s.n.x; for (const k of [1, -1]) { let n = 0; for (let i = 1; i < 8; i++) if (M.eye(s.at.x - s.n.x * .3 + px * k * i * .2, 1.7, s.at.z - s.n.z * .3 + pz * k * i * .2)) n++; else break; if (s.id === 'wire' && k === 1) n -= 4; if (n > best) { best = n; P.side = k; P.room_ = Math.max(n, 1) * .2; } } c.miniOn(true); mini.open(s); c.tools(); };
  P.stopRepair = () => { if (P.state !== 'mini') return; P.rest = D.still; mini.close(); c.miniOn(false); P.state = 'play'; look.x = look.tx = Math.atan2(-P.near.n.x, -P.near.n.z) ; P.yaw = Math.atan2(P.near.n.x, P.near.n.z); look.y = look.ty = 0; dist = .5; c.tools(); };
  P.mistake = () => { S.thud(.7); c.jolt(.25, .7); if (P.mode !== 'easy') noise(17); if (time - B.heard < .1) c.desc('ผีตาบอดได้ยินแล้ว'); };
  P.fixed = () => { const s = P.near; s.done = true; s.show(true); P.done++; P.plan[P.floor].done[M.stations.indexOf(s)] = true; P.stopRepair(); S.power(); power = 1; c.hud(); if (P.F.k) { const k = spotNear(P.p.x, P.p.z, 12, 24); krasue.place(k.z, k.x); Object.assign(K, { t: 6, off: false, know: 0, f: null }); } if (P.done === 3 && !P.F.exit) { P.level = Math.min(P.level, P.floor - 1); P.save(); S.gate(); c.desc(`ลิฟต์ไปชั้น ${P.floor - 1} ได้แล้ว กลับไปที่ลิฟต์`, 9); if (D.call) hear(P.p.x, P.p.z); K.t = 7; c.hud(); } else if (P.done === 3) { M.unlocked = true; P.opening = .001; S.gate(); c.desc('ประตูทางออกเปิดแล้ว ไปที่ทางออกบนแผนที่', 9); if (D.call) hear(P.p.x, P.p.z); K.t = 7; } else c.desc(`เสร็จแล้ว ${P.done} จาก 3 มีเสียงดัง รีบออกจากห้องนี้`, 6); };

  const caught = k => { if (dad()) return P.strike(k, true, P.lifted); if (P.state === 'mini') { mini.close(); c.miniOn(false); } P.state = 'caught'; P.by = k; c.hush(); P.t = k === 'b' ? 1.2 : 1.5; P.blk = false; look.y = look.ty = 0; look.x = look.tx = 0; if (k === 'b' && blind.up) blind.up = false; P.from = k === 'b' ? { b: blind.b.clone(), f: blind.f.clone(), n: blind.nr.clone() } : null; const g = k === 'b' ? blind.b : krasue.p; P.dir = Math.atan2(-(g.x - P.p.x), -(g.z - P.p.z)); S.scream(); c.jolt(1, 1.4); P.hearts--; c.tools(); };

  // ---- the two ghosts; who: where the player counts as standing ----
  P.ghosts = (dt, inLift) => {
    const p = P.p, playing = P.state === 'play' || P.state === 'mini'; fT -= dt; if (fT <= 0) { fT = .22; if (!inLift) P.field(); }
    if (D.still && (P.state === 'mini' || P.rest > 0)) { // easier modes: nothing moves while the player is at a machine
      if (P.state !== 'mini') P.rest -= dt; blackout = 1; P.fear = 0; if (P.F.b) { P.bd = M.dist(fAll, blind.x, blind.z); if (blind.fall > 0) blind.update(dt, { calm: true, far: 1, jaw: 0 }); }
      if (P.F.k) { K.gap = M.dist(fFloor, krasue.p.x, krasue.p.z); K.sees = false; if (K.off) { K.off = false; S.buzz(); } K.t = Math.max(K.t, 2); krasue.lampK = 1; krasue.group.visible = K.gap <= 26; } return;
    }
    if (P.hit && strikeTick(dt)) return;
    // the crawler listens; it wanders on the ceiling and drops when it hears something
    const pace = PACE[P.floor]; if (P.F.b) { const bd = M.dist(fAll, blind.x, blind.z), o = { calm: true, quiet: false, far: clamp(bd / 15), jaw: 0 }, corr = !M.room(blind.x, blind.z); if (B.flee > 0) B.flee -= dt;
    if (B.wait > 0) { B.wait -= dt; o.jaw = B.hunt ? .5 : 0; if (B.wait <= 0) { B.hunt = false; const s = rand() < .55 * D.near ? spotNear(p.x, p.z, 5, 12) : spotNear(blind.x, blind.z, 6, 20); B.f = M.field(s.x, s.z, true); B.k = -1; } }
    else if (B.f) { const s = M.along(B.f, blind.x, blind.z, 2.4), left = M.dist(B.f, blind.x, blind.z); if (s) { o.go = s; o.calm = false; o.speed = B.flee > 0 ? 4.8 : (B.hunt ? 3.5 : 1.9) * pace * D.speed; const flat = !B.hunt && corr && left > 3 && M.H(s.x, s.z) >= CH && M.H(blind.x, blind.z) >= CH && !M.room(s.x, s.z); if (!flat) blind.drop(); else if (!blind.up && blind.fall <= 0 && rand() < dt * .35) blind.climb(); } if (left < .45 || !s) { B.f = null; B.wait = B.flee > 0 ? B.flee : B.hunt ? 3 : rand(1, 3); } }
    if (blind.fall > .2) o.go = null; blind.update(dt, o); P.bd = bd;
    const gb = Math.hypot(blind.b.x - p.x, blind.b.z - p.z), open = M.sees({ x: blind.x, z: blind.z }, p) || gb < .5;
    if (playing && bd < 6 && B.hunt && time - B.heard < 1.5) line('near', 20);
    if (playing && !P.hit && !(B.flee > 0) && !blind.up && blind.fall <= 0 && open && gb < 1.15 && (time - B.heard < 1.6 || gb < .6) && !P.safe) return caught('b'); }
    // the floating head: hunts by sight, moves only while the lights are out, cannot use the holes
    const bd = P.bd; let gap = 99, sees = false; blackout = 1; const gone = P.F.k && K.gone > 0;
    if (gone) { // driven off: it flies away down the corridor, the lights fail, and it stays away for a while
      K.gone -= dt; K.gap = 99; K.sees = false; K.off = true; if (K.flee > 0) { K.flee -= dt; const s = K.run && M.along(K.run, krasue.p.x, krasue.p.z, 1.2, false); if (s) { const l = Math.hypot(s.x - krasue.p.x, s.z - krasue.p.z) || 1, v = Math.min(l, dt * 5.5); krasue.p.x += (s.x - krasue.p.x) / l * v; krasue.p.z += (s.z - krasue.p.z) / l * v; } krasue.group.visible = true; krasue.lampK = 1; krasue.update(dt, { look: V(P.p.x, 1.4, P.p.z), open: 1, heat: .3, roll: .4 * Math.sin(time * 34) }); if (K.flee <= 0) { S.buzz(); S.whisper(.5); K.dark = .45; const s2 = spotNear(p.x, p.z, 13, 26); krasue.place(s2.z, s2.x); } } else { krasue.group.visible = false; K.dark -= dt; if (K.dark > 0) blackout = 0; }
      if (K.gone <= 0) { K.t = 1; K.f = null; }
    } else if (P.F.k) { gap = K.gap = M.dist(fFloor, krasue.p.x, krasue.p.z); const open = !P.crawling && Math.hypot(krasue.p.x - p.x, krasue.p.z - p.z) < D.see && M.sees(krasue.p, p); sees = K.sees = open && !(P.duck && P.slow && (!M.sees(krasue.p, p, true) || Math.hypot(krasue.p.x - p.x, krasue.p.z - p.z) > D.duck)); if (open && !sees) { if (!(P.hid > 0)) { P.hid = .7; c.tools(); } P.hid = .7; line('hide', 25); if (K.know > .6 && gap > 3.5) { K.know = .6; const s = spotNear(p.x, p.z, 9, 20); K.f = M.field(s.x, s.z, false); } K.lost = 10; } else if (K.lost > 0) K.lost -= P.duck ? dt : dt * 4; if (sees) { K.know = D.know; K.f = null; } else if (K.know > 0) { K.know -= dt; if (!K.f) K.f = M.field(p.x, p.z, false); if (K.know <= 0) K.f = null; }
    const slow = (P.state === 'mini' ? .75 : 1) * (P.out > 0 ? .4 : 1) * pace * D.clock; if (K.stun > 0) { K.stun -= dt; if (K.stun <= 0) K.t = 1.4; } else K.t -= dt * (K.off ? 1 : slow);
    if (K.t <= 0) {
      if (!K.off) { K.off = true; K.t = gap < 13 ? .7 : .1; if (gap < 13) { S.thud(.4); S.buzz(); } }
      else {
        K.off = false; K.t = gap < 7 ? rand(2.4, 3.1) : gap < 13 ? rand(3.2, 4.2) : rand(2.2, 3); if (gap < 13) S.buzz();
        if (playing && !P.safe && !P.hit && sees && gap < 2.4) { const l = Math.hypot(krasue.p.x - p.x, krasue.p.z - p.z) || 1; krasue.place(p.z + (krasue.p.z - p.z) / l * 1.4, p.x + (krasue.p.x - p.x) / l * 1.4); return caught('k'); }
        let f = K.know > 0 && !K.f ? fFloor : K.f; if (!f) { const s = rand() < .6 * D.near && !(K.lost > 0) ? spotNear(p.x, p.z, 4, 11) : spotNear(krasue.p.x, krasue.p.z, 6, 20); f = K.f = M.field(s.x, s.z, false); }
        const left = M.dist(f, krasue.p.x, krasue.p.z), hop = Math.min(D.hop, f === fFloor ? Math.max(0, left - 1.3) : left), s = hop > .2 && M.along(f, krasue.p.x, krasue.p.z, hop, false); if (s) krasue.place(s.z, s.x); if (left < .8 && K.know <= 0) K.f = null;
        if (playing && gap < 13) { S.whisper(clamp(1 - gap / 13)); S.sting(clamp(1 - gap / 11)); if (gap < 7 && sees) line('near'); }
      }
    }
    const hid = K.off || gap > 26; krasue.group.visible = !hid; krasue.lampK = K.off ? 0 : 1; const flick = !K.off && K.stun <= 0 && K.t < .32 && gap < 13; blackout = gap >= 13 ? 1 : K.off ? 0 : flick && !G.calm ? rand() < .5 ? .2 : .85 : 1;
    if (!hid) krasue.update(dt, { look: K.stun > 0 ? tmp.set(krasue.p.x + Math.sin(time * 30) * .3, .3, krasue.p.z + .3) : sees || gap < 4 ? inLift ? cam.position : tmp.set(p.x, 1.2, p.z) : tmp.set(krasue.p.x + Math.sin(time * .4) * 3, 1.5, krasue.p.z + Math.cos(time * .4) * 3), heat: K.stun > 0 ? 0 : sees ? smooth(6, 2, gap) * .7 : 0, roll: K.stun > 0 ? .3 * Math.sin(time * 26) : 0 }); }
    // how close is the nearest danger, for the heartbeat and the red edge
    P.fear = playing ? Math.max(B.hunt ? smooth(9, 1.5, bd) : smooth(4, 1, bd) * .7, sees ? smooth(10, 2.4, gap) : smooth(5, 2, gap) * .5) : 0; faint -= dt; if (P.fear > .12 && faint <= 0) { faint = lerp(1.25, .5, P.fear); S.heart(); }
  };

  P.tick = dt => {
    time += dt; const p = P.p, i = c.picked(), k = kids[i], key = (...a) => a.some(q => keys.has(q)); P.flash = Math.max(0, (P.flash || 0) - dt * .8); power = Math.max(0, power - dt * .5); M.stations.forEach(s => s.tick(time)); M.stations.forEach(s => { if (s.done && s.wheel) s.wheel.rotation.z += dt * .4; });
    if (P.opening > 0 && P.opening < 1) { P.opening = Math.min(1, P.opening + dt * .42); M.setExit(smooth(.15, 1, P.opening)); }
    if (P.F.exit) M.glare.color.setRGB(.75, .86, 1).multiplyScalar(P.opening * 3.2); if (P.F.exit) M.exitSign.color.setScalar(M.unlocked ? 1.1 + .7 * Math.max(0, Math.sin(time * 5)) : .3);
    const lab = P.label()[0]; if (P.skill > 0) { P.skill -= dt; if (P.skill <= 0) P.cool = D.rest; } else if (P.cool > 0) P.cool -= dt; if (P.label()[0] !== lab) c.tools();
    if (P.state === 'caught') { // the picture goes to the ghost, never to the player
      P.t -= dt; k.group.visible = false; base.p.set(p.x, 1.45, p.z); base.yaw = P.dir; base.pitch = 0; base.fov = wide() ? 58 : 74; const o = {}; if (P.t > 0) c.jolt(.35, .7);
      if (P.by === 'b') { krasue.group.visible = false; c.lunge(o, P.t, P.from); blind.update(dt, o); } else { blind.group.visible = false; krasue.group.visible = true; krasue.lampK = 1; krasue.update(dt, { look: cam.position, reach: 1, target: V(0, 0, -1).applyQuaternion(cam.quaternion).multiplyScalar(.78).add(cam.position), open: 1, heat: 1, roll: .3 }); }
      if (P.t <= 0 && !P.blk) { P.blk = true; c.fade(1, 1); c.hud(); } if (P.t < -1.2) { P.state = 'off'; P.calm(); c.fade(1, 0); if (P.hearts <= 0) c.over(P.by); else c.backToLift(); } return { torch: .1, close: 1, pow: .1 };
    }
    if (P.state === 'win') { // out through the doors into the light
      P.t += dt; p.x += dt * 1.9; p.z += (zOf(-8) - p.z) * dt * 3; P.yaw = PI / 2; k.group.position.copy(p); k.group.rotation.y = P.yaw; k.update(dt, 'run', 0); k.stepped = false; base.p.lerp(V(7.2, 1.45, zOf(-8)), Math.min(1, dt * 3)); base.yaw += ((-PI / 2 - base.yaw + PI * 9) % (PI * 2) - PI) * Math.min(1, dt * 5); base.pitch *= 1 - dt * 3; if (P.t > .7) c.white(Math.min(1, (P.t - .7) * 1.1)); if (P.t > 1.9) { P.state = 'off'; c.win(); } return { torch: 0, pow: 1, behind: 1 };
    }
    P.lifted = false; P.time += dt; P.out = Math.max(0, (P.out || 0) - dt); P.safe = false; P.ghosts(dt); if (P.state === 'caught') return { torch: .1, close: 1, pow: .1 };
    const pow = Math.max(blackout, 0), lit = i === 1 && P.skill > 0, out = { pow: pow + power * .8, behind: .2 + pow * .6 + power * .8, cab: P.door * pow, spill: P.door * 34, red: P.fear };

    if (P.state === 'mini') { // at a machine: we look back into the room, so whatever comes in can be seen
      const s = P.near; mini.tick(dt); if (P.state !== 'mini') return P.last || out; k.group.visible = true; k.group.position.copy(p); k.group.rotation.y = P.yaw; k.update(dt, 'idle', 0); k.stepped = false; const w = wide(), side = Math.min(P.room_, 1.15) * P.side, ex = s.at.x - s.n.x * .38 + s.n.z * side, ez = s.at.z - s.n.z * .38 - s.n.x * side; base.p.lerp(tmp.set(ex, 1.75, ez), Math.min(1, dt * 7)); const tx = s.at.x + s.n.x * .85 - s.n.z * side * .25, tz = s.at.z + s.n.z * .85 + s.n.x * side * .25; base.yaw = Math.atan2(-(tx - ex), -(tz - ez)) + clamp(look.x, -.7, .7); base.pitch = -.3 + look.y * .3; base.fov = w ? 66 : 74;
      k.group.updateMatrixWorld(true); k.head.getWorldPosition(head); c.sayAt(head); if (move.y || move.x || key('w', 's', 'a', 'd', 'escape')) { P.push = (P.push || 0) + dt; if (P.push > .25) { P.push = 0; P.stopRepair(); } } else P.push = 0;
      return P.last = { ...out, torch: 1.1 * Math.max(pow, .12), from: V(ex, 2, ez), aim: V(tx + s.n.x, .6, tz + s.n.z) };
    }

    // ---- walking ----
    k.act = -1; let x = move.x, y = move.y; if (key('w', 'arrowup')) y = 1; if (key('s', 'arrowdown')) y = -1; if (key('a')) x = -1; if (key('d')) x = 1; if (key('arrowleft')) look.tx += dt * 2; if (key('arrowright')) look.tx -= dt * 2;
    if (P.hit) { x = y = 0; k.act = P.hit.t / HITS; P.yaw += wrap(Math.atan2(-Math.sin(P.hit.a), -Math.cos(P.hit.a)) - P.yaw) * Math.min(1, dt * 16); }
    const gate = z => P.door > .7 && z < -18.7 && z > -21.4, can = (x, z) => gate(z) && z < -19.6 ? Math.abs(x) < .36 : M.can(x, z), inHole = P.crawling = M.at(p.x, p.z) === 2 || M.H(p.x, p.z) === HOLE, m = Math.min(1, Math.hypot(x, y)), run = !inHole && (P.fast || key('shift')), v = m > .12 ? m * (inHole ? 1.05 : run ? 3.4 : P.slow ? 1 : 1.9) : 0, cy = look.x, mode = inHole ? 'crawl' : v ? run ? 'run' : P.slow || (P.skill > 0 && !i) ? 'sneak' : 'walk' : P.slow && !inHole ? 'sneak' : 'idle'; P.duck = P.slow && !run && !inHole && M.cover(p); if (P.hid > 0) { P.hid = P.duck ? P.hid - dt : 0; if (P.hid <= 0) c.tools(); }
    if (v) {
      const h = Math.hypot(x, y), ux = (Math.cos(cy) * x - Math.sin(cy) * y) / h, uz = (-Math.sin(cy) * x - Math.cos(cy) * y) / h, dx = ux * v * dt, dz = uz * v * dt, okx = can(p.x + dx, p.z), okz = can(p.x, p.z + dz), pull = v * dt * .85; if (can(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; } else if (okx && Math.abs(dx) > .15 * v * dt) p.x += dx; else if (okz && Math.abs(dz) > .15 * v * dt) p.z += dz;
      // help into doorways and holes: look a little to each side for a way through
      if (!okx && Math.abs(ux) > .55) for (const r of [.15, .3, .45, .6]) { let hit = 0; for (const s of [1, -1]) if (!hit && can(p.x, p.z + s * r) && can(p.x + Math.sign(ux) * .3, p.z + s * r)) hit = s; if (hit) { const q = p.z + hit * Math.min(pull, r); if (can(p.x, q)) p.z = q; break; } }
      if (!okz && Math.abs(uz) > .55) for (const r of [.15, .3, .45, .6]) { let hit = 0; for (const s of [1, -1]) if (!hit && can(p.x + s * r, p.z) && can(p.x + s * r, p.z + Math.sign(uz) * .3)) hit = s; if (hit) { const q = p.x + hit * Math.min(pull, r); if (can(q, p.z)) p.x = q; break; } }
      if (gate(p.z) && Math.abs(p.x) > .05 && uz < -.5) p.x -= Math.sign(p.x) * Math.min(pull, Math.abs(p.x));
      const d = (Math.atan2(dx, dz) - P.yaw + PI * 9) % (PI * 2) - PI; P.yaw += d * Math.min(1, dt * 10);
    }
    k.group.visible = true; k.group.position.copy(p); k.group.rotation.y = P.yaw; { const ph = k.ph; k.duck = P.duck ? 1 : 0; k.update(dt, mode, inHole ? 0 : 1); if (mode !== 'idle' && !v) { k.ph = ph; k.stepped = false; } }
    if (k.stepped) { k.stepped = false; const hush = P.skill > 0 && !i, l = run ? .3 : mode === 'sneak' ? .04 : .14; if (inHole) S.crawl(); else S[P.F.water ? 'slosh' : 'step'](hush ? .01 : l); noise(inHole ? 2 : run ? 10 : mode === 'sneak' ? 1 : 4.6); }
    // the lift opens as we come near
    const near = p.z < -17.2 && p.z > -21.4 && Math.abs(p.x) < 1.5 && P.out <= 0 ? 1 : P.out > 0 ? 1 : 0; if (near && !P.ding) { P.ding = true; S.ding(); S.door(); line('lift', 40); } if (!near && P.door < .05) P.ding = false; P.door += (near - P.door) * Math.min(1, dt * 2.6); L.setDoor(P.door); if (p.z < -20.55 && Math.abs(p.x) < .6 && gate(p.z)) { P.state = 'off'; c.toLift(); return out; }
    // machines and the way out
    let best = null; for (const s of M.stations) if (!s.done && Math.hypot(s.at.x - p.x, s.at.z - p.z) < ACT) best = s; if (best !== P.near) { P.near = best; c.tools(); } if (best && key('e', 'enter')) { P.repair(); return P.last || out; }
    if (!inHole) for (const [hx, hq, a, b] of G.HOLES) if (Math.hypot(hx - p.x, zOf(hq) - p.z) < 1.3 && M.sees(p, { x: hx - a * Math.sign(hx - p.x) * .4, z: zOf(hq) - b * Math.sign(zOf(hq) - p.z) * .4 })) line('hole', 60);
    if (P.F.exit && !M.unlocked && p.x > 7.6 && p.z < zOf(-7)) { if (time - (said.exit ?? -9) > 8) { said.exit = time; c.desc(`ทางออกยังล็อกอยู่ เล่นมินิเกมอีก ${3 - P.done} จุด`); } } if (M.unlocked && p.x > 9.7 && Math.abs(p.z - zOf(-8)) < 1.2) { P.state = 'win'; P.t = 0; c.hush(); S.chime(); c.tools(); return out; }
    if (P.skill > 0 && i && K.sees && K.gap < 9 && K.stun <= 0 && P.skill > 1) K.stun = P.skill;
    // camera behind the player, kept inside the walls
    const pit = -.15 + look.y * .5, want = inHole ? 1.25 : wide() ? 2.1 : 2.4; eyeY += ((inHole ? .42 : P.duck ? .92 : mode === 'sneak' ? 1.05 : i === 2 ? 1.42 : 1.18) - eyeY) * Math.min(1, dt * 5); fw.set(-Math.sin(cy) * Math.cos(pit), Math.sin(pit), -Math.cos(cy) * Math.cos(pit)); hitU += ((P.hit && !inHole ? 1 : 0) - hitU) * Math.min(1, dt * 9); const sd = .2 + hitU * .62, sx = Math.cos(cy) * sd, sz = -Math.sin(cy) * sd, clearAt = (x, y, z) => M.eye(x, y, z) || (P.door > .5 && z < -19.8 && Math.abs(x) < .5); let ok = .25; for (let q = 1; q <= 16; q++) { const d = want * q / 16, f = d / want; if (!clearAt(p.x - fw.x * d + sx * f, eyeY + .2 * f - fw.y * d, p.z - fw.z * d + sz * f)) break; ok = d; }
    dist += (ok - dist) * Math.min(1, dt * (ok < dist ? 16 : 3)); if (dist > ok + .1) dist = ok + .1; const f = dist / want; base.p.set(p.x - fw.x * dist + sx * f, eyeY + .2 * f - fw.y * dist, p.z - fw.z * dist + sz * f); base.yaw = cy + hitU * .2 * f; base.pitch = pit; base.fov = wide() ? 62 : 74; k.group.visible = dist > .5; if (inHole) { k.group.visible = false; const bob = Math.sin(k.ph); base.p.set(p.x + Math.cos(cy) * bob * .02, .43 + Math.abs(bob) * .025, p.z); base.fov = wide() ? 68 : 80; dist = .3; }
    if (rand() < dt * .1) S.creak(); if (rand() < dt * .08) S.drip();
    k.group.updateMatrixWorld(true); k.head.getWorldPosition(head); c.sayAt(head); if (inHole) c.sayAt(V(-Math.sin(cy), .5, -Math.cos(cy)).add(p)); const lens = inHole ? V(Math.cos(cy) * .12, .3, -Math.sin(cy) * .12).add(p) : k.lens.getWorldPosition(V()), aim = V(Math.sin(P.yaw), 0, Math.cos(P.yaw)).multiplyScalar(inHole ? 0 : 6).addScaledVector(fw, inHole ? 6 : 0).add(p); aim.y = (inHole ? .3 : 1) + pit * 2; if (lit && K.sees) aim.copy(krasue.hp);
    return P.last = { ...out, torch: (lit ? 3 + P.flash * 5 : 1.6) * Math.max(pow, lit ? 1 : 0), from: lens, aim };
  };
  // inside the lift on this floor the ghosts go on; they can still reach in until the doors are shut
  P.liftTick = (dt, door) => { time += dt; M.stations.forEach(s => s.tick(time)); P.crawling = false; P.lifted = true; P.p.set(0, 0, -19.4); P.safe = door < .22; if (!P.inside) { P.inside = true; fx = 99; P.field(); } P.state = 'play'; P.ghosts(dt, true); if (P.state === 'caught') return 'caught'; P.state = 'off'; if (door === 0) { P.shutFor = (P.shutFor || 0) + dt; if (P.shutFor > 2.5 && !P.sent) { P.sent = true; P.calm(); } } else { P.shutFor = 0; P.sent = false; } P.fear = 0; return { pow: blackout, near: Math.min(P.bd, K.gap) }; };
  Object.defineProperties(P, { B: { value: B }, K: { value: K }, blackout: { get: () => blackout } });
  return P;
};
