// The rules of each way to play, apart from moving, items and the computer's thinking (sim.js).
// A mode: start(sim) once; go(sim) when the count ends; catch(sim, c, r) a chaser touches a runner; meet(sim, a, b) a runner touches a runner; over(sim) says who has won, or null; late = who wins when the time is up; won(a, all, win) did this player win.
// Also: count = seconds before it begins; free = everybody runs and picks things up during the count; secret = nobody chooses the chasers beforehand; drops = { most, every, kind(sim) } the things to pick up (0 shoes, 1 shield, 2 water balloon); may(a, k) may this player take it; pace(a, set) how fast anyone goes, mates(sim) the level of the computer runners: both only when they differ from freeze tag.
// A player's side ('c' chaser, 'r' runner) is read fresh everywhere, so a mode may change it in the middle of a round with sim.turn(a, side).
// Later: hide-and-seek (catch on sight).

// Zombie: every number to try out. walk = a person who is a zombie; cpu = computer zombies by level: walking, dashing, and from how far they dash. Every walk must stay below the slowest runner (4.2, G.LEVELS).
// dash, rest = seconds, the first choice on the page; wake, turned = a new zombie stands still for so long; wet = seconds a balloon stops one; ball: how fast, how far it looks for a zombie, how close is a hit.
G.ZOMBIE = { count: 10, walk: 4.05, rush: 8.2, cpu: [{ walk: 3.2, rush: 6.8, from: 2.4 }, { walk: 3.4, rush: 7, from: 2.8 }, { walk: 3.7, rush: 7.6, from: 3.4 }], dash: 1, rest: 4, wake: 2, turned: 1.5, wet: 3, ball: { speed: 14, fall: 9, far: 11, hit: .85 }, most: 5, every: 4 };
G.MODES = {
  freeze: {
    name: 'แปะแข็ง', late: 'r', drops: { most: 3, every: 9, kind: sim => sim.drops.some(d => d.k) ? 0 : Math.random() < .5 ? 1 : 0 },
    start() {}, go() {}, may: (a, k) => !(a.side === 'c' && k), won: (a, all, win) => a.side === win,
    catch(sim, c, r) { sim.freeze(r); c.tags++; sim.say('tag', c.id, r.id); },
    // the ice holds for a second first, or two friends side by side could never be caught
    meet(sim, a, b) { if (!a.frozen && b.frozen && sim.t - b.iced > 1) { sim.thaw(b); a.thaws++; sim.say('thaw', a.id, b.id); } },
    over(sim) { const r = sim.a.filter(q => q.side === 'r'); return r.every(q => q.frozen) ? 'c' : null; }
  },
  // Everybody starts as a runner. The first zombies are drawn only when the count ends, so no device can know before. a.inf = the order of catching it (0 = never; the first ones share 1).
  zombie: {
    name: 'ซอมบี้', late: 'r', count: G.ZOMBIE.count, free: true, secret: true, drops: { most: G.ZOMBIE.most, every: G.ZOMBIE.every, kind: sim => { const q = Math.random(); return q < .6 ? 2 : q < .8 || sim.drops.some(d => d.k === 1) ? 0 : 1; } },
    start() {}, meet() {},
    go(sim) { const l = [...sim.a], n = Math.min(sim.set.first || G.firstZombies(l.length), l.length - 1); for (let i = 0; i < n; i++) { const a = l.splice(Math.floor(Math.random() * l.length), 1)[0]; sim.infect(a, 1, G.ZOMBIE.wake); sim.say('rise', a.id); } },
    catch(sim, c, r) { sim.infect(r, 1 + Math.max(...sim.a.map(q => q.inf)), G.ZOMBIE.turned); c.tags++; sim.say('bite', c.id, r.id); },
    over: sim => sim.a.some(q => q.side === 'r') ? null : 'c',
    // whoever is still a person when the time is up; if nobody is, the last one caught
    won: (a, all, win) => win === 'r' ? a.side === 'r' : !!win && a.inf === Math.max(...all.map(q => q.inf)),
    // a zombie takes nothing (shoes would make it faster than people); one balloon and one shield at a time
    may: (a, k) => a.side === 'r' && !(k === 1 && a.shield) && !(k === 2 && a.ball),
    pace(a, set) { const Z = G.ZOMBIE, q = a.kind === 'cpu' ? Z.cpu[set.level] : { walk: Z.walk, rush: Z.rush }; return a.dash > 0 ? q.rush : q.walk; },
    mates: sim => sim.a.some(a => a.side === 'c' && a.kind !== 'cpu') ? sim.set.level : 1
  }
};
G.firstZombies = n => n < 7 ? 1 : 2;
// chasers for a number of players: one cannot win against eight
G.chasersFor = (n, mode) => mode === 'zombie' ? G.firstZombies(n) : n < 5 ? 1 : n < 8 ? 2 : 3;
G.maxChasers = n => Math.max(1, Math.min(3, n - 2));
// a zombie's dash, the same on the host and on a guest's own machine: so many seconds fast, then a rest
G.dash = (a, set) => { if (a.side !== 'c' || a.stun > 0 || a.dash > 0 || a.cool > 0 || a.air > 0) return false; a.dash = set.dash || G.ZOMBIE.dash; return true; };
G.dashTick = (a, set, dt) => { if (a.dash > 0) { a.dash -= dt; if (a.dash <= 0 || a.stun > 0) { a.dash = 0; a.cool = set.rest || G.ZOMBIE.rest; } } else a.cool = Math.max(0, a.cool - dt); };
// without a direction it dashes straight ahead
G.dashWay = (a, i) => a.dash > 0 && Math.hypot(i.mx, i.mz) < .12 ? { ...i, mx: Math.sin(a.yaw), mz: Math.cos(a.yaw) } : i;
