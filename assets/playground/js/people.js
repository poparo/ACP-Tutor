// The four players, built from little cubes. Invented faces, no photos. Names stand here only.
// To add a player: one entry here with a new id (never rename or reuse an id, saves go by it) and its shape in PLAN, same order.
// skill: do = what it does (sim.js), wait = seconds before it works again. auto = works by itself, bare = a choice in the weapon button instead of a button of its own; close = with a weapon in hand he still punches and kicks by himself at whatever comes within far blocks, every wait seconds, with this share of the full power (boss = the share on the demon lord and the cockroach, who stay close for long; stall = each blow also puts off their next bite by so many seconds). hand = how high the weapon is held, in blocks.
G.WHO = [
  { id: 'prin', name: 'ปรินทร์', hand: .86, skill: { do: 'dash', name: 'พุ่งจรวด', wait: 6, time: .34, speed: 21, power: 20, push: 13, text: 'พุ่งเร็วมาก ชนปีศาจกระเด็น' } },
  { id: 'pun', name: 'ปุญญ์', hand: .86, skill: { do: 'sure', name: 'แม่นสุดๆ', wait: 22, time: 5, boss: 3, text: 'ยิงโดนทีเดียวแตกอยู่พักหนึ่ง' } },
  { id: 'dad', name: 'พ่อ', hand: 1.25, skill: { do: 'bare', name: 'มวยไทย', bare: true, close: { far: 1.45, wait: .5, power: .6, boss: 2.6, stall: .25 }, text: 'ปีศาจเข้าใกล้เมื่อไหร่ ต่อยเตะเองทันที' } },
  { id: 'mom', name: 'แม่', hand: 1.14, keeper: true, skill: { do: 'scream', name: 'กรี๊ด', wait: 26, near: 1.5, auto: true, text: 'ปีศาจเข้าใกล้ แม่กรี๊ดเอง แตกทุกตัว' } }];
// Stats: 1 is normal and the same for everyone. An entry in G.WHO may carry its own stats:{...}; what a player upgrades later goes in the save's stats. Add a stat here first.
G.STATS = { attack: 1, defence: 1, aim: 1, speed: 1 };
G.stat = (i, save, k) => G.STATS[k] * ((G.WHO[i].stats || {})[k] || 1) * ((save.stats || {})[k] || 1);
{
  const S = .056, SKIN = '#f2bd92', DARK = '#2a1d1b', BL = '#ee9a80';
  const EYES = { k: '#2b2030', w: '#ffffff', p: BL, m: '#a8483f', b: '#3a2622', g: '#c23b34', n: '#dfa178', s: '#d9b093' };
  const stripes = (a, b) => (x, y) => ((y + 40) % 3 === 0 ? a : b);
  const BEAR = ['w...w', 'wwwww', 'wkwkw', 'wwkww', '.www.', 'wwwww', 'w.w.w'], ASTRO = ['.www.', 'wbbbw', 'wbcbw', 'wwwww', '.wrw.', 'w.w.w'];
  const YANT = ['...n...', '..n.n..', '.n.n.n.', 'nnnnnnn', '.n.n.n.', '.nnnnn.', '..n.n..'], TIGER = ['o.....o', 'oookooo', 'okoooko', 'oowwwoo', '.owkwo.', '..www..'];
  const kid = o => {
    const leg = side => new Vox().box(0, 0, 0, 4, 7, 4, (x, y) => y < 2 ? '#fbf7ee' : o.pants).box(0, 0, 4, 4, 2, 1, '#fbf7ee').box(side > 0 ? 4 : -1, 3, 1, o.cargo ? 1 : 0, 2, 2, '#4e6a86');
    const body = new Vox().box(0, 0, 0, 9, 9, 5, stripes(o.a, o.b)).box(3, 8, 1, 3, 1, 3, SKIN).paint(2, 7, -1, o.back, o.pal);
    const arm = new Vox().box(0, 0, 0, 3, 8, 3, (x, y) => y < 2 ? SKIN : stripes(o.a, o.b)(x, y));
    const head = new Vox().soft(0, 0, 0, 11, 10, 10, SKIN, 1, 0).box(-1, 3, 4, 1, 3, 2, SKIN).box(11, 3, 4, 1, 3, 2, SKIN).paint(0, 7, 1, ['.bbb...bbb.', '...........', '..kw...kw..', '..kk...kk..', '.pkk...kkp.', '.ppm...mpp.', '....mmm....'], EYES);
    head.soft(-1, 7, -1, 13, 4, 11, o.hair, 2, 1).box(-1, 3, -1, 13, 5, 5, (x, y, z, i, j, k) => (i === 0 && k === 0) || (i === 12 && k === 0) ? undefined : (i > 0 && i < 12 && k > 0) ? undefined : o.hair).box(0, 7, 10, 11, 3, 1, (x, y) => y === 7 ? (o.spiky ? undefined : x % 3 === 1 ? undefined : o.hair) : o.hair);
    if (o.spiky) for (let x = 0; x < 11; x += 2) for (let z = 0; z < 10; z += 3) head.box(x, 11, z, 1, 1 + ((x + z) % 3 === 0 ? 2 : 1), 2, o.hair2);
    return { legL: [leg(-1), [2, 7, 2], [-2.3, 7, 0]], legR: [leg(1), [2, 7, 2], [2.3, 7, 0]], body: [body, [4.5, 0, 2.5], [0, 7, 0]], armL: [arm, [1.5, 7, 1.5], [-6, 15, 0]], armR: [arm, [1.5, 7, 1.5], [6, 15, 0]], head: [head, [5.5, 0, 5], [0, 16, 0]] };
  };
  const dad = () => {
    const leg = new Vox().box(0, 0, 0, 5, 11, 5, (x, y) => y < 1 ? '#3f4a63' : y < 6 ? SKIN : '#2d3142').box(0, 0, 5, 5, 1, 1, '#3f4a63').box(1, 1, 5, 3, 1, 1, '#4d8ad0');
    const body = new Vox().soft(0, 0, 0, 13, 13, 7, (x, y) => y < 2 ? '#2d3142' : '#fbfbf6', 1, 0).box(0, 11, 0, 3, 2, 7, SKIN).box(10, 11, 0, 3, 2, 7, SKIN).box(4, 11, 6, 5, 2, 1, SKIN).box(5, 12, 1, 3, 1, 5, SKIN).paint(3, 9, 1, TIGER, { o: '#f39a2d', k: DARK, w: '#fff' }).paint(3, 10, -1, YANT, { n: '#3b4a8a' });
    const arm = new Vox().box(0, 0, 0, 4, 11, 4, SKIN);
    const head = new Vox().soft(0, 0, 0, 11, 11, 10, SKIN, 1, 0).box(-1, 4, 4, 1, 3, 2, SKIN).box(11, 4, 4, 1, 3, 2, SKIN).paint(0, 8, 1, ['.bbb...bbb.', '...........', '...k...k...', '...k...k...', '...........', '....nnn....', '..m.....m..', '...mmmmm...'], EYES).box(1, 4, 10, 4, 4, 1, (x, y, z, i, j) => i > 0 && i < 3 && j > 0 && j < 3 ? undefined : '#c23b34').box(6, 4, 10, 4, 4, 1, (x, y, z, i, j) => i > 0 && i < 3 && j > 0 && j < 3 ? undefined : '#c23b34').box(5, 6, 10, 1, 1, 1, '#c23b34');
    head.soft(-1, 9, -1, 13, 4, 11, DARK, 2, 1).box(-1, 4, -1, 13, 6, 3, (x, y, z, i, j, k) => (i > 0 && i < 12 && k > 0) ? undefined : DARK).box(0, 9, 10, 11, 2, 1, DARK);
    return { legL: [leg, [2.5, 11, 2.5], [-3, 11, 0]], legR: [leg, [2.5, 11, 2.5], [3, 11, 0]], body: [body, [6.5, 0, 3.5], [0, 10, 0]], armL: [arm, [2, 10, 2], [-8.5, 22, 0]], armR: [arm, [2, 10, 2], [8.5, 22, 0]], head: [head, [5.5, 0, 5], [0, 23, 0]] };
  };
  const mum = () => {
    const N = '#2c3f86', H = '#6b352c', leg = new Vox().box(0, 0, 0, 3, 10, 3, (x, y) => y < 4 ? '#7a4427' : SKIN).box(0, 0, 3, 3, 2, 1, '#7a4427');
    const body = new Vox().box(1, 6, 1, 9, 9, 5, N).box(0, 0, 0, 11, 6, 7, (x, y) => y === 0 ? '#22326c' : N).box(1, 6, 1, 9, 1, 5, '#e2a13c').box(4, 13, 5, 3, 2, 1, SKIN).box(4, 14, 2, 3, 1, 3, SKIN).box(2, 11, 6, 2, 2, 1, '#f5f0e6').box(7, 11, 6, 2, 2, 1, '#f5f0e6').box(11, 1, 2, 2, 4, 4, '#a9572c');
    const arm = new Vox().box(0, 0, 0, 3, 10, 3, (x, y) => y < 5 ? SKIN : N);
    const head = new Vox().soft(0, 0, 0, 11, 10, 10, SKIN, 1, 0).paint(0, 7, 1, ['.bbb...bbb.', '..k.....k..', '..kw...wk..', '..kk...kk..', '.p.......p.', '...g...g...', '....ggg....'], EYES);
    head.soft(-1, 7, -1, 13, 4, 11, H, 2, 1).box(-1, -1, -1, 13, 9, 7, (x, y, z, i, j, k) => (i > 0 && i < 12 && k > 1) || (k === 0 && (i === 0 || i === 12)) ? undefined : H).box(0, 7, 10, 11, 3, 1, (x, y) => y === 7 && x > 3 && x < 9 ? undefined : H);
    return { legL: [leg, [1.5, 10, 1.5], [-2.4, 10, 0]], legR: [leg, [1.5, 10, 1.5], [2.4, 10, 0]], body: [body, [5.5, 0, 3.5], [0, 7, 0]], armL: [arm, [1.5, 9, 1.5], [-6.3, 20, 0]], armR: [arm, [1.5, 9, 1.5], [6.3, 20, 0]], head: [head, [5.5, 0, 5], [0, 22, 0]] };
  };
  const PLAN = [
    () => kid({ a: '#2f8f57', b: '#fbfaf2', pants: '#5f86b3', hair: '#33211d', back: ASTRO, pal: { w: '#ffffff', b: '#33507d', c: '#8fd8ff', r: '#e2574c' } }),
    () => kid({ a: '#9a9ba3', b: '#f7bf2e', pants: '#6a8cb0', cargo: 1, hair: '#2a1c1a', hair2: '#3d2a25', spiky: 1, back: BEAR, pal: { w: '#ffffff', k: DARK } }), dad, mum];

  G.Person = class {
    constructor(i) {
      this.i = i; this.group = new THREE.Group(); this.inner = new THREE.Group(); this.group.add(this.inner); this.mat = G.solid(); this.t = rand(9); this.w = 0; this.swing = 0; this.kick = 0; this.happy = 0;
      const p = PLAN[i](); for (const k in p) { const [v, o, at] = p[k], m = G.mesh(v.geo(S, o, .05), this.mat); m.position.set(at[0] * S, at[1] * S, at[2] * S); this[k] = m; this.inner.add(m); m.y0 = m.position.y; }
      [this.armL, this.armR] = [this.armR, this.armL]; this.hand = new THREE.Group(); this.hand.position.y = -(p.armR[1][1] - .5) * S; this.hand.rotation.x = Math.PI / 2; this.armR.add(this.hand); this.hand2 = new THREE.Group(); this.hand2.position.copy(this.hand.position); this.hand2.rotation.x = Math.PI / 2; this.armL.add(this.hand2); this.plan = p; this.tall = p.head[2][1] * S + .6;
    }
    hold(w) { this.gun = w; this.hand.clear(); this.hand2.clear(); this.blowT = 0; if (w && !w.bare) for (const h of w.twin ? [this.hand, this.hand2] : [this.hand]) { const m = w.model(); m.scale.setScalar(1.3); h.add(m); } }
    // the armour from the shop: plates over the chest and the back and caps on the shoulders, cut to each one's own shape the first time it is worn
    wear(on) {
      if (!on && !this.suit || !!on === !!(this.suit && this.suit.on)) return; if (!this.suit) { const C = ['#36a9f5', '#1b5f9e', '#d6f4ff'], has = (v, x, y, z) => v.m.has(Vox.k(x, y, z)), S0 = { on: false, l: [] }, put = (v, o, to) => { const m = G.mesh(v.geo(S, o, .05), this.mat); to.add(m); S0.l.push(m); };
        { const [b, o] = this.plan.body, v = new Vox(), all = [...b.m.values()], hi = Math.max(...all.map(q => q[1])), lo = Math.round(hi * .28), mid = o[0] - .5; for (const [x, y, z] of all) { if (y < lo || Math.abs(x - mid) > 5.5) continue; for (const s of [-1, 1]) if (!has(b, x, y, z + s)) { const e = y === lo || y > hi - 1 || Math.abs(x - mid) > 3.5; v.set(x, y, z + s, e ? C[1] : C[0]); } }
          const w = Math.round(mid) - 2, t = Math.round(lo + (hi - lo) * .75); for (const s of [1, -1]) v.paint(w, t, s, ['ww.ww', 'wwwww', '.www.', '..w..'], { w: C[2] }); put(v, o, this.body); }
        for (const [k, to] of [['armL', this.armR], ['armR', this.armL]]) { const [a, o] = this.plan[k], v = new Vox(), hi = Math.max(...[...a.m.values()].map(q => q[1])); for (const [x, y, z] of a.m.values()) { if (y < hi - 2) continue; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (!has(a, x + i, y, z + j)) v.set(x + i, y, z + j, y === hi - 2 ? C[1] : C[0]); if (y === hi) v.set(x, y + 1, z, C[0]); } put(v, o, to); }
        this.suit = S0; } this.suit.on = !!on; for (const m of this.suit.l) m.visible = !!on;
    }
    // Muay Thai: 0 punch, 1 kick, 2 knee, 3 elbow
    blow(k) { this.blowK = k; this.blowT = 1; }
    // speed 0..1; aim = busy with a weapon
    update(dt, speed, aim) {
      this.t += dt; this.w = lerp(this.w, speed, Math.min(1, dt * 12)); this.swing = Math.max(0, this.swing - dt / .3); this.kick = Math.max(0, this.kick - dt / .14);
      const a = this.t * 11, s = Math.sin(a) * .85 * this.w, b = Math.sin(this.t * 2.2) * .03;
      this.legL.rotation.x = s; this.legR.rotation.x = -s; this.armL.rotation.x = -s * .9; this.armL.rotation.z = .08 + b; this.inner.position.y = Math.abs(Math.cos(a)) * .05 * this.w;
      this.head.rotation.x = b; this.head.rotation.z = Math.sin(a) * .03 * this.w; this.body.rotation.y = s * .08;
      const g = this.fists && this.gun ? G.BARE : this.gun; this.hand.visible = this.hand2.visible = g === this.gun; let r = s * .9;
      if (g && !(this.happy > 0)) { if (g.melee) { const q = 1 - this.swing; r = this.swing > 0 ? (q < .3 ? lerp(-1.5, -3, q / .3) : lerp(-3, -.5, (q - .3) / .7)) : -.95 + s * .15; this.hand.rotation.x = this.swing > 0 ? 1.5 : .5; } else { r = -1.5 + b - this.kick * .35 + s * .04; this.hand.rotation.x = Math.PI / 2; } }
      this.legR.rotation.z = this.inner.rotation.y = this.armL.rotation.y = this.armR.rotation.y = 0; this.lean = lerp(this.lean || 0, this.rush ? .75 : 0, Math.min(1, dt * 18)); this.inner.rotation.x = this.lean; let fight = false;
      if (g && g.bare && !(this.happy > 0)) { fight = true; this.blowT = Math.max(0, this.blowT - dt / .3); const q = this.blowT, k = this.blowK, h = q > 0 ? Math.sin(Math.min(1, (1 - q) * 1.5) * Math.PI) : 0, guard = -2.05 + b * 2; this.armL.rotation.x = guard + s * .1; this.armL.rotation.z = -.35; r = guard + .15 - s * .1;
        if (h > 0) { if (k === 0) { r = lerp(guard, -1.5, h); this.armR.scale.y = 1 + h * .35; this.inner.rotation.y = h * .5; } else if (k === 1) { this.legR.rotation.x = -1.75 * h; this.legR.rotation.z = .45 * h; this.inner.rotation.y = h * .7; this.inner.rotation.x = -.35 * h; r = lerp(guard, -.4, h); } else if (k === 2) { this.legR.rotation.x = -1.35 * h; this.inner.position.y += .24 * h; this.inner.rotation.x = -.15 * h; this.armL.rotation.x = r = lerp(guard, -1.1, h); } else { r = lerp(guard, -1.75, h); this.armR.rotation.y = -1.1 * h; this.inner.rotation.y = h * 1.05; this.inner.position.y += .1 * h; } } if (!(h > 0 && k === 0)) this.armR.scale.y = 1; } else this.armR.scale.y = 1;
      if (this.happy > 0) { this.happy -= dt; r = -2.9 + Math.sin(this.t * 14) * .2; this.armL.rotation.x = r; this.inner.position.y = Math.abs(Math.sin(this.t * 7)) * .22; }
      if (g && g.twin && !(this.happy > 0)) { this.armL.rotation.x = r; this.armL.rotation.z = .08 + b; }
      this.armR.rotation.x = r; this.armR.rotation.z = fight ? .35 : -.08 - b;
    }
  };
}
