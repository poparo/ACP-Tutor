// HOW HARD THE GAME IS. All difficulty numbers stand here, nowhere else. There is ONE difficulty for everyone (Pyte): no easy, medium or hard to choose.
// Floor 5 is the easiest, floor 1 the hardest, 0 is the king's place under the building. Floor 1 has five waves on three hearts, so its single waves are only a little harder than floor 2's.
// rest = seconds to shop between waves. dash = how much faster a monster runs on its last blocks (dashFar) before it reaches the player.
// One entry in waves is one wave: mobs [monster id, how many], alive = how many may be out at once, every = seconds between two of them coming out,
// speed = times each monster's own speed, tough = times its own strength (never for those that break in one hit), from = how many steps away their rifts open [nearest, farthest], rifts = how many rifts.
// orb = the thief of the last wave, the one that holds the floor's orb: by = which monster, hp, speed in blocks a second (the player walks 4.8), flee = seconds before it runs for the big rift.
G.LEVELS = {
  5: { rest: 14, dash: 1.3, dashFar: 3, orb: { by: 'cloth', hp: 90, speed: 2.6, flee: 50 }, waves: [
    { alive: 5, every: 1, speed: 1.1, tough: 1, from: [5, 14], rifts: 3, mobs: [['imp', 7], ['cloth', 4], ['bin', 1]] },
    { alive: 6, every: .8, speed: 1.2, tough: 1, from: [5, 14], rifts: 3, mobs: [['imp', 8], ['cloth', 5], ['bin', 4]] },
    { alive: 7, every: .65, speed: 1.25, tough: 1.1, from: [5, 14], rifts: 4, mobs: [['imp', 8], ['cloth', 5], ['bin', 5], ['lamp', 2]] }] },
  4: { rest: 15, dash: 1.35, dashFar: 3.2, orb: { by: 'lamp', hp: 160, speed: 2.8, flee: 48 }, waves: [
    { alive: 7, every: .7, speed: 1.25, tough: 1.15, from: [5, 15], rifts: 3, mobs: [['imp', 8], ['cloth', 5], ['lamp', 4], ['bin', 2]] },
    { alive: 8, every: .6, speed: 1.3, tough: 1.2, from: [5, 15], rifts: 4, mobs: [['imp', 9], ['bin', 6], ['lamp', 4], ['tv', 2]] },
    { alive: 9, every: .55, speed: 1.3, tough: 1.25, from: [5, 15], rifts: 4, mobs: [['imp', 8], ['cloth', 5], ['bin', 4], ['lamp', 5], ['tv', 4]] }] },
  3: { rest: 16, dash: 1.36, dashFar: 3.2, orb: { by: 'imp', hp: 200, speed: 2.9, flee: 46 }, waves: [
    { alive: 7, every: 0.68, speed: 1.25, tough: 1.2, from: [5, 16], rifts: 4, mobs: [['imp', 9], ['bin', 5], ['lamp', 3], ['tv', 2]] },
    { alive: 8, every: 0.66, speed: 1.26, tough: 1.21, from: [5, 16], rifts: 4, mobs: [['imp', 8], ['cloth', 5], ['tv', 4], ['fridge', 1]] },
    { alive: 8, every: 0.64, speed: 1.27, tough: 1.22, from: [5, 16], rifts: 4, mobs: [['imp', 9], ['bin', 5], ['lamp', 5], ['fridge', 1]] },
    { alive: 8, every: 0.62, speed: 1.28, tough: 1.24, from: [5, 16], rifts: 5, mobs: [['imp', 9], ['cloth', 4], ['lamp', 4], ['tv', 4], ['fridge', 2]] }] },
  2: { rest: 17, dash: 1.37, dashFar: 3.3, orb: { by: 'tv', hp: 250, speed: 3, flee: 44 }, waves: [
    { alive: 8, every: 0.66, speed: 1.26, tough: 1.22, from: [5, 17], rifts: 4, mobs: [['imp', 9], ['cloth', 5], ['tv', 3], ['fridge', 1]] },
    { alive: 8, every: 0.64, speed: 1.27, tough: 1.24, from: [5, 17], rifts: 4, mobs: [['imp', 9], ['bin', 5], ['lamp', 4], ['fridge', 1]] },
    { alive: 8, every: 0.62, speed: 1.28, tough: 1.26, from: [5, 17], rifts: 5, mobs: [['imp', 9], ['lamp', 5], ['tv', 4], ['fridge', 2]] },
    { alive: 9, every: 0.62, speed: 1.28, tough: 1.28, from: [5, 17], rifts: 5, mobs: [['yak', 1], ['imp', 9], ['cloth', 4], ['bin', 3], ['tv', 3]] }] },
  1: { rest: 18, dash: 1.32, dashFar: 3, orb: { by: 'lamp', hp: 270, speed: 3, flee: 42 }, waves: [
    { alive: 8, every: 0.66, speed: 1.26, tough: 1.26, from: [5, 18], rifts: 4, mobs: [['imp', 9], ['cloth', 4], ['lamp', 4], ['tv', 2]] },
    { alive: 8, every: 0.66, speed: 1.27, tough: 1.27, from: [5, 18], rifts: 5, mobs: [['imp', 8], ['bin', 5], ['tv', 3], ['fridge', 1]] },
    { alive: 8, every: 0.66, speed: 1.27, tough: 1.28, from: [5, 18], rifts: 5, mobs: [['imp', 8], ['cloth', 4], ['lamp', 4], ['fridge', 2]] },
    { alive: 6, every: 0.8, speed: 1.22, tough: 1.27, from: [5, 18], rifts: 5, mobs: [['yak', 1], ['imp', 7], ['lamp', 2], ['tv', 1]] },
    { alive: 5, every: 0.9, speed: 1.22, tough: 1.28, from: [6, 18], rifts: 5, mobs: [['bug', 1], ['imp', 5], ['cloth', 2], ['tv', 1]] }] },
  0: { rest: 14, dash: 1.3, dashFar: 3, king: true, waves: [{ alive: 1, every: 1, speed: 1, tough: 1, from: [8, 16], rifts: 3, mobs: [['king', 1]] }] }
};
// The five orbs. id is what a save stores: never rename or reuse one. power = what the king can do when the monsters got away with it.
// floor = the old fixed order, floor 5 to 1. Since Dec 30 (Pyte) every run deals the colours to the floors anew, or red, always on the easiest floor, would hardly ever reach the king. A run's own order is row in its save: five ids, floor 5 first.
// A run that was under way before that has no row and keeps the old order to its end.
G.ORBS = [
  { id: 'red', floor: 5, color: '#ff4a3d', name: 'สีแดง', power: 'fire', gives: 'ขว้างลูกไฟ' },
  { id: 'blue', floor: 4, color: '#2f9bff', name: 'สีฟ้า', power: 'cold', gives: 'ปล่อยลมหนาวให้เดินช้า' },
  { id: 'green', floor: 3, color: '#2fd06a', name: 'สีเขียว', power: 'call', gives: 'เรียกลูกน้อง' },
  { id: 'yellow', floor: 2, color: '#ffd23f', name: 'สีเหลือง', power: 'rush', gives: 'พุ่งชน' },
  { id: 'purple', floor: 1, color: '#b25cff', name: 'สีม่วง', power: 'armor', gives: 'มีเกราะ' }];
// row -> the five orbs with the floor each one is on in that run, floor 5 first; a missing or broken row is the old order
G.row = r => { const l = Array.isArray(r) && r.length === 5 ? G.ORBS.map((_, i) => G.ORBS.find(o => o.id === r[i])) : []; return l.length && new Set(l).size === 5 && l.every(Boolean) ? l.map((o, i) => ({ ...o, floor: 5 - i })) : G.ORBS; };
G.orbAt = (r, n) => G.row(r).find(o => o.floor === n) || null;
// a new order; the first floor's colour is never the one it was in the run before
G.deal = last => { const l = G.ORBS.map(o => o.id), was = G.row(last)[0].id; do for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } while (l[0] === was); return l; };
// The king: every = seconds between two of his tricks, warn = seconds the spot on the ground glows before it counts. stomp is his own, the other five come from stolen orbs.
G.KING = { every: 2.7, stomp: { warn: 1, r: 3.4 }, fire: { warn: 1.25, r: 1.5, n: 3 }, cold: { warn: 1, r: 7, slow: 3 }, call: { n: 3, max: 5 }, rush: { warn: .8, speed: 13, time: .75 }, armor: { at: [1, .6, .3], hp: 260 } };
// back = seconds a player waits by the lift after running out of hearts while others still play (with one player, or when all are out, the floor starts over). guard = seconds of safety afterwards. pick = seconds before another monster picks up a dropped orb.
// armor = blue hearts of one suit of armour from the shop; they go before the red ones.
G.RULES = { hearts: 3, armor: 3, back: 10, guard: 3, pick: 6, right: 2 };
// More players in one game (room.js): each one after the first brings this much more. mobs = more monsters in a wave (never more bosses), alive = more of them out at once, tough = more strength for the bosses and for the one that holds the orb. One player: nothing changes.
G.TEAM = { mobs: .5, alive: 1.4, tough: .6 };
// Manual aim. help = how far beside a monster (in blocks) the middle of the screen may point and still hit it. power = shots hit this much harder than with auto aim, because aiming by hand is harder. slow = the view turns this much slower while it points at one.
G.AIM = { help: .8, power: 2, slow: .5, turn: .0065, back: 2.9, side: .8, up: 1.95 };
