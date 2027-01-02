// The rules of each way to play, apart from moving, items and the computer's thinking (sim.js).
// A mode: start(sim) once; go(sim) when the count ends; catch(sim, c, r) a chaser touches a runner; meet(sim, a, b) a runner touches a runner; over(sim) says who has won, or null; late = who wins when the time is up; won(a, all, win) did this player win.
// Also: count = seconds before it begins; free = everybody runs and picks things up during the count; secret = nobody chooses the chasers beforehand; drops = { most, every, more, kind(sim) } the things to pick up, at most so many at once, a new one every so many seconds, and both so many times better when the clock runs out (more, left out: never changes) (0 shoes, 1 shield, 2 water balloon); may(a, k) may this player take it; pace(a, set) how fast anyone goes, mates(sim) the level of the computer runners: both only when they differ from freeze tag.
// A player's side ('c' chaser, 'r' runner) is read fresh everywhere, so a mode may change it in the middle of a round with sim.turn(a, side).
// For the page that chooses a mode: name = in English, th = one short Thai line that explains it (also on the page How to play), pic = its picture (800 x 500, webp; how they are made is in NOTES.md).
// Later: hide-and-seek (catch on sight).

// Zombie: every number to try out. walk = a person who is a zombie; cpu = computer zombies by level: walking, dashing, and from how far they dash. Every walk must stay below the slowest runner (4.2, G.LEVELS).
// see: how far a zombie sees people, in metres, when the clock starts and when it runs out: far = in the open, hid = crouched in a bush or behind something. For a stage of 80 x 80 m; less on a smaller one, but never below least.
// dash, rest = seconds (a dash, the rest after it), the first choice on the page; pick = what the page offers, good = from and to what it marks as recommended (Pyte's own, from playing); auto = the rest at the start and at the end when it is left to the clock (set.rest 0); grow = each catch makes the dash of the zombie who made it so much longer, and the most it can add; wake, turned = a new zombie stands still for so long; wet = a balloon stops a zombie for a time between these two, drawn anew at each hit; ball: how fast, how far it looks for a zombie, how close is a hit.
G.ZOMBIE = { count: 10, walk: 4.05, rush: 8.2, cpu: [{ walk: 3.2, rush: 6.8, from: 2.4 }, { walk: 3.4, rush: 7, from: 2.8 }, { walk: 3.7, rush: 7.6, from: 3.4 }], dash: 1, rest: 5, auto: [5, 4], grow: [.25, .5], wake: 2, turned: 1.5, wet: [1, 1.5], ball: { speed: 14, fall: 9, far: 11, hit: .85 }, most: 5, every: 4, more: 2, see: { far: [15, 40], hid: [3, 8], least: 2, keep: 2 },
  pick: { dash: [.5, 1, 1.5, 2, 2.5, 3], rest: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 0] }, good: { dash: [1, 1.5], rest: [4.5, 5] } };
G.MODES = {
  freeze: {
    name: 'Freeze Tag', th: 'วิ่งหนี อย่าให้โดนแตะ แตะเพื่อนที่แข็งแล้วละลาย', pic: 'img/mode-freeze.webp', late: 'r', drops: { most: 3, every: 9, kind: sim => sim.drops.some(d => d.k) ? 0 : Math.random() < .5 ? 1 : 0 },
    start() {}, go() {}, may: (a, k) => !(a.side === 'c' && k), won: (a, all, win) => a.side === win,
    catch(sim, c, r) { sim.freeze(r); c.tags++; sim.say('tag', c.id, r.id); },
    // the ice holds for a second first, or two friends side by side could never be caught
    meet(sim, a, b) { if (!a.frozen && b.frozen && sim.t - b.iced > 1) { sim.thaw(b); a.thaws++; sim.say('thaw', a.id, b.id); } },
    over(sim) { const r = sim.a.filter(q => q.side === 'r'); return r.every(q => q.frozen) ? 'c' : null; }
  },
  // Everybody starts as a runner. The first zombies are drawn only when the count ends, so no device can know before. a.inf = the order of catching it (0 = never; the first ones share 1).
  zombie: {
    name: 'Zombie', th: 'มีคนกลายเป็นซอมบี้ หนีให้รอดจนหมดเวลา', pic: 'img/mode-zombie.webp', late: 'r', count: G.ZOMBIE.count, free: true, secret: true, drops: { most: G.ZOMBIE.most, every: G.ZOMBIE.every, more: G.ZOMBIE.more, kind: sim => { const q = Math.random(); return q < .6 ? 2 : q < .8 || sim.drops.some(d => d.k === 1) ? 0 : 1; } },
    start() {}, meet() {},
    go(sim) { const l = [...sim.a], n = Math.min(sim.set.first || G.firstZombies(l.length), l.length - 1); for (let i = 0; i < n; i++) { const a = l.splice(Math.floor(Math.random() * l.length), 1)[0]; sim.infect(a, 1, G.ZOMBIE.wake); sim.say('rise', a.id); } },
    catch(sim, c, r) { sim.infect(r, 1 + Math.max(...sim.a.map(q => q.inf)), G.ZOMBIE.turned); c.tags++; sim.say('bite', c.id, r.id); },
    over: sim => sim.a.some(q => q.side === 'r') ? null : 'c',
    // whoever is still a person when the time is up; if nobody is, the last one caught
    won: (a, all, win) => win === 'r' ? a.side === 'r' : !!win && a.inf === Math.max(...all.map(q => q.inf)),
    // a zombie takes nothing (shoes would make it faster than people); one balloon and one shield at a time
    may: (a, k) => a.side === 'r' && !(k === 1 && a.shield) && !(k === 2 && a.ball),
    pace(a, set) { const Z = G.ZOMBIE, q = a.kind === 'cpu' ? Z.cpu[set.level] : { walk: Z.walk, rush: Z.rush }; return a.dash > 0 ? q.rush : q.walk; },
    mates: sim => sim.a.some(a => a.side === 'c' && a.kind !== 'cpu') ? sim.set.level : 1,
    // how far a zombie sees now: it grows all the time, from the first second to the last
    sight(set, left, half) { const S = G.ZOMBIE.see, k = clamp(1 - left / set.time, 0, 1), m = Math.min(1, half / 40); return { far: lerp(S.far[0], S.far[1], k) * m, hid: Math.max(S.least, lerp(S.hid[0], S.hid[1], k) * m) }; }
  }
};
// does a zombie see this person: everybody close by, and further off whoever is not in a bush. open = is the air free between the two (left out: the picture, where a wall hides him anyway)
G.sees = (w, c, r, open) => { const d = Math.hypot(c.x - r.x, c.z - r.z), up = Math.abs((c.y || 0) - (r.y || 0)) > 1.8; return d < w.hid && !up || d < w.far && !r.hid && (!open || open(c, r)); };
G.firstZombies = n => n < 7 ? 1 : 2;
// chasers for a number of players: one cannot win against eight
G.chasersFor = (n, mode) => mode === 'zombie' ? G.firstZombies(n) : n < 5 ? 1 : n < 8 ? 2 : 3;
G.maxChasers = n => Math.max(1, Math.min(3, n - 2));
G.dashOf = (a, set) => (set.dash || G.ZOMBIE.dash) + Math.min(G.ZOMBIE.grow[1], G.ZOMBIE.grow[0] * a.tags);
// a zombie's dash, the same on the host and on a guest's own machine: so many seconds fast, then a rest
G.dash = (a, set) => { if (a.side !== 'c' || a.stun > 0 || a.dash > 0 || a.cool > 0 || a.air > 0) return false; a.dash = G.dashOf(a, set); return true; };
G.restOf = (set, left) => set.rest === 0 ? lerp(...G.ZOMBIE.auto, clamp(1 - left / set.time, 0, 1)) : set.rest || G.ZOMBIE.rest;
G.dashTick = (a, set, dt, left) => { if (a.dash > 0) { a.dash -= dt; if (a.dash <= 0 || a.stun > 0) { a.dash = 0; a.cool = G.restOf(set, left); } } else a.cool = Math.max(0, a.cool - dt); };
// without a direction it dashes straight ahead
G.dashWay = (a, i) => a.dash > 0 && Math.hypot(i.mx, i.mz) < .12 ? { ...i, mx: Math.sin(a.yaw), mz: Math.cos(a.yaw) } : i;
