// The rules of each way to play, apart from moving, items and the computer's thinking (sim.js). Only freeze tag is made.
// A mode: start(sim) once; catch(sim, c, r) a chaser touches a runner; meet(sim, a, b) a runner touches a runner; over(sim) says who has won, or null; late = who wins when the time is up.
// A player's side ('c' chaser, 'r' runner) is read fresh everywhere, so a mode may change it in the middle of a round with sim.turn(a, side).
// Later: hide-and-seek (catch on sight), zombie land (catch turns a runner into a chaser, the last one left wins).
G.MODES = {
  freeze: {
    name: 'แปะแข็ง', late: 'r',
    start() {},
    catch(sim, c, r) { sim.freeze(r); c.tags++; sim.say('tag', c.id, r.id); },
    // the ice holds for a second first, or two friends side by side could never be caught
    meet(sim, a, b) { if (!a.frozen && b.frozen && sim.t - b.iced > 1) { sim.thaw(b); a.thaws++; sim.say('thaw', a.id, b.id); } },
    over(sim) { const r = sim.a.filter(q => q.side === 'r'); return r.every(q => q.frozen) ? 'c' : null; }
  }
};
// chasers for a number of players: one cannot win against eight
G.chasersFor = n => n < 5 ? 1 : n < 8 ? 2 : 3;
G.maxChasers = n => Math.max(1, Math.min(3, n - 2));
