// What the device remembers, kept apart for each character: coins, weapons, the weapon in hand and the floor reached.
// {v:1, who:'prin', set:{aim:'auto', auto:true|false, view:'far'|'near'|'eyes'}, of:{prin:{coins,own,gun,floor,orbs:{red:'won'|'lost'},row:['green','red',...],shoes,armor,wins,stats}, ...}}  armor = blue hearts left, 0 = no armour  row = which colour is on floor 5, 4, 3, 2, 1 in this run (levels.js)
// RULES, so that nothing a child earned is ever lost when the game changes:
// 1. The key 'hunt-save' never changes. 2. Characters, weapons, monsters and floors are known by id; an id is never renamed or reused.
// 3. Missing fields get their default; unknown fields and unknown ids are kept as they are, never wiped.
// 4. Only reset(id) takes things away, one character at a time, after the player confirms. 5. The cheat mode and its switches are never put in here.
// A site that hosts the game sets HUNT_KEY first, so each player's save stays apart.
{
  const KEY = () => (window.HUNT_KEY || '') + 'hunt-save', obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, first = () => G.WHO[0].id, start = Object.keys(G.GUNS)[0], fresh = () => ({ coins: 0, own: [start], gun: start, floor: 5, orbs: {}, shoes: false, armor: 0, wins: 0, stats: {} });
  const mend = o => { const d = { ...fresh(), ...obj(o) }; if (!Number.isFinite(d.coins) || d.coins < 0) d.coins = 0; d.armor = Number.isFinite(d.armor) ? clamp(d.armor, 0, 3) : 0; if (!Array.isArray(d.own)) d.own = []; if (!d.own.includes(start)) d.own.unshift(start); if (d.gun !== 'bare' && (!G.GUNS[d.gun] || !d.own.includes(d.gun))) d.gun = start; if (!G.LEVELS[d.floor]) d.floor = 5; d.stats = obj(d.stats); d.orbs = obj(d.orbs); if (!d.row && d.floor === 5 && !Object.keys(d.orbs).length) d.row = G.deal(); /* nothing done yet in this run: it may have the new way at once */ return d; };
  G.save = { all: null, kept: true,
    load(extra) { let o = null; try { o = JSON.parse(localStorage.getItem(KEY())); } catch (_) {} o = { v: 1, who: first(), set: {}, of: {}, ...obj(extra || o) }; o.of = obj(o.of); o.set = { aim: 'auto', ...obj(o.set) }; this.all = o; return this.pick(G.WHO.some(w => w.id === o.who) ? o.who : first()); },
    pick(id) { this.all.who = id; return this.all.of[id] = mend(this.all.of[id]); },
    reset(id) { this.all.of[id] = { ...fresh(), row: G.deal(obj(this.all.of[id]).row) }; this.put(); return this.all.of[id]; },
    put() { try { localStorage.setItem(KEY(), JSON.stringify(this.all)); } catch (_) { this.kept = false; } } };
}
