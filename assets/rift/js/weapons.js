// Energy weapons: invented toys of light, nothing copied from real guns or other games. Every weapon points along +z.
// id is what a save file stores: never rename or reuse one. New weapons: add a line here and the look of its shot in SHOT below.
// beats = the monsters it is right for: double damage, a different hit, and the pictures that tell the player (Pyte: 16:50, 16:51). Other weapons still work on them.
// power = damage of one hit, wait = seconds between shots, far = reach in blocks, n = bolts in one shot.
{
  const S = .044, INK = '#2b2447', W = '#f3f6fb', G1 = '#b9c4d6', G2 = '#7d88a3';
  // [solid cubes, glowing cubes]
  const T = {
    spark: { name: 'สปาร์ค', full: 'ปืนพกสปาร์ค', price: 0, power: 10, wait: .36, far: 8, glow: 0x39e6ff, beats: ['tv'], text: 'คู่ใจนักล่า ยิงแม่น', make: () => [
      new Vox().box(-1, 1, -4, 3, 3, 12, W).box(-1, 4, -4, 3, 1, 7, '#2f6bf0').box(-2, 2, -3, 5, 1, 5, '#2f6bf0').box(-1, 0, -3, 3, 1, 8, G2).box(-1, -5, -3, 3, 5, 3, INK).box(0, -2, 0, 1, 1, 3, G2).box(0, -1, 2, 1, 1, 1, G2).box(-1, 1, 8, 3, 3, 1, INK).box(0, 5, -4, 1, 1, 2, INK),
      new Vox().box(0, 2, 9, 1, 1, 2, '#39e6ff').box(-2, 3, 3, 1, 1, 4, '#39e6ff').box(2, 3, 3, 1, 1, 4, '#39e6ff').box(-1, 4, 4, 3, 1, 1, '#39e6ff').box(-1, 4, 6, 3, 1, 1, '#39e6ff')] },
    storm: { name: 'พายุ', full: 'ปืนกลพายุแสง', price: 120, power: 5, wait: .1, far: 8, spread: .07, glow: 0xffe23b, beats: ['imp'], text: 'รัวไม่ยั้ง ยิงได้ 10 นัดต่อวินาที', make: () => [
      new Vox().box(-1, 0, -8, 3, 5, 14, '#ff8a1f').box(-1, 0, -12, 3, 4, 4, INK).box(-1, 4, -12, 3, 1, 5, INK).box(-2, 1, -3, 5, 3, 7, INK).box(-1, -5, -4, 3, 5, 3, INK).box(-1, -6, 2, 3, 6, 3, G2).box(-1, 5, -3, 3, 1, 7, INK).box(-1, 6, -3, 1, 1, 7, INK).box(1, 6, -3, 1, 1, 7, INK)
        .box(-2, 0, 6, 2, 2, 11, G1).box(1, 0, 6, 2, 2, 11, G1).box(-2, 3, 6, 2, 2, 11, G1).box(1, 3, 6, 2, 2, 11, G1).box(-2, 0, 11, 5, 5, 1, INK).box(-2, 0, 16, 5, 5, 1, INK),
      new Vox().box(-2, 2, -2, 1, 1, 5, '#ffe23b').box(2, 2, -2, 1, 1, 5, '#ffe23b').box(0, 2, 6, 1, 1, 12, '#ffe23b').box(-1, -5, 5, 3, 4, 1, '#ffe23b')] },
    prism: { name: 'ปริซึม', full: 'ลูกซองปริซึม', price: 180, power: 9, n: 5, wait: .72, far: 5.5, glow: 0xff5fd0, beats: ['lamp'], text: 'ยิงทีละ 5 ลำ ใกล้ยิ่งแรง', make: () => [
      new Vox().box(-1, 0, -11, 3, 4, 7, '#6b2bd9').box(-1, 1, -4, 3, 4, 8, W).box(-2, 1, -3, 5, 3, 5, '#6b2bd9').box(-1, -5, -4, 3, 5, 3, INK).box(-1, -1, 3, 3, 2, 6, INK).box(-2, 1, 4, 5, 4, 5, '#8b4bf5').box(-3, 0, 9, 7, 6, 3, W).box(-4, -1, 12, 9, 8, 2, '#6b2bd9').box(-3, 0, 12, 7, 6, 2, null),
      new Vox().box(-3, 0, 12, 7, 6, 1, (x, y) => (x + y) % 2 ? '#ff5fd0' : '#ffb3ec').box(0, 5, -3, 1, 1, 7, '#ff5fd0').box(-2, 5, 5, 5, 1, 1, '#ff5fd0').box(-2, 5, 7, 5, 1, 1, '#ff5fd0')] },
    frost: { name: 'เหมันต์', full: 'ปืนเหมันต์', price: 240, power: 14, wait: .5, far: 9, freeze: 1.6, glow: 0x9af4ff, beats: ['bug'], text: 'โดนแล้วปีศาจแข็ง ขยับไม่ได้', make: () => [
      new Vox().box(-1, 0, -9, 3, 4, 15, '#dff3ff').box(-1, -5, -4, 3, 5, 3, '#1f4f8f').box(-2, 0, -9, 5, 3, 4, '#1f4f8f').box(-1, -3, 3, 3, 3, 3, '#1f4f8f').box(-2, 0, 6, 5, 4, 3, '#1f4f8f').box(-1, 4, -8, 3, 1, 3, '#1f4f8f').box(-1, 4, 2, 3, 1, 4, '#1f4f8f'),
      new Vox().soft(-2, 4, -5, 5, 5, 7, (x, y, z) => hash(x, y, z) > .55 ? '#e8fdff' : '#7fe6ff', 1, 1).box(0, 1, 9, 1, 2, 9, '#b8f7ff').box(-2, 1, 9, 1, 1, 6, '#7fe6ff').box(2, 1, 9, 1, 1, 6, '#7fe6ff').box(0, 3, 9, 1, 1, 5, '#7fe6ff').box(-1, 0, 9, 3, 1, 3, '#7fe6ff')] },
    nova: { name: 'โนวา', full: 'เครื่องยิงโนวา', price: 350, power: 35, wait: 1.1, far: 9, blast: 2.3, glow: 0xff9a2e, beats: ['cloth', 'fridge'], text: 'ลูกไฟระเบิด โดนทั้งกลุ่ม', make: () => [
      new Vox().soft(-3, -1, -10, 7, 7, 20, (x, y, z) => (z + 40) % 7 === 0 ? INK : '#1f8f78', 1, 1).box(-3, -1, 10, 7, 7, 3, '#ffb42e').soft(-4, -2, 13, 9, 9, 3, '#1f8f78', 1, 1).box(-2, 0, 10, 5, 5, 6, null).box(-1, -6, -4, 3, 5, 3, INK).box(-1, -6, 4, 3, 5, 3, INK).box(-2, 6, -4, 5, 2, 6, INK).soft(-4, -2, -13, 9, 9, 3, '#ffb42e', 1, 1),
      new Vox().soft(-2, 0, 11, 5, 5, 4, (x, y, z) => hash(x, y, z) > .5 ? '#ffe08a' : '#ff9a2e', 1, 1).box(-4, 2, -7, 1, 1, 4, '#ff9a2e').box(4, 2, -7, 1, 1, 4, '#ff9a2e').box(-4, 2, 1, 1, 1, 6, '#ff9a2e').box(4, 2, 1, 1, 1, 6, '#ff9a2e').box(-1, 6, 3, 3, 1, 5, '#ff9a2e')] },
    rail: { name: 'ดาวตก', full: 'ปืนลำแสงดาวตก', price: 500, power: 60, wait: 1.3, far: 16, beam: 1, glow: 0xa78bff, beats: ['bin', 'yak'], text: 'แรงสุด ไกลสุด ทะลุทุกตัวในแนว', make: () => [
      new Vox().box(-1, 0, -14, 3, 5, 6, INK).box(-1, 1, -8, 3, 4, 12, W).box(-2, 0, -6, 5, 3, 8, '#3a35a8').box(-1, -5, -5, 3, 5, 3, INK).box(-2, 4, 4, 2, 2, 20, '#3a35a8').box(1, 4, 4, 2, 2, 20, '#3a35a8').box(-2, 0, 4, 2, 2, 20, W).box(1, 0, 4, 2, 2, 20, W).box(-2, 0, 10, 5, 6, 1, INK).box(-2, 0, 17, 5, 6, 1, INK).box(-1, 6, -6, 3, 3, 9, INK).box(-1, 5, -4, 3, 1, 2, INK).box(-1, 5, 1, 3, 1, 1, INK),
      new Vox().box(0, 2, 4, 1, 2, 21, (x, y, z) => z % 3 ? '#a78bff' : '#efe8ff').box(-1, 7, 3, 3, 1, 1, '#7af0ff').box(-2, 3, -6, 1, 1, 9, '#a78bff').box(2, 3, -6, 1, 1, 9, '#a78bff').box(-1, 1, -15, 3, 3, 1, '#a78bff')] }
  };
  const I = {
    heart: { name: 'นม', full: 'นมเติมหัวใจ', price: 25, text: 'ดื่มแล้วได้หัวใจคืน 1 ดวง', make: () => [new Vox().soft(-3, -5, -3, 7, 8, 7, (x, y) => y > -1 ? '#fff' : '#ff8fb4', 1, 0).box(-2, 3, -2, 5, 1, 5, '#ff5a6e').box(-1, 4, -1, 3, 1, 3, '#ff5a6e').box(1, 4, 0, 1, 5, 1, '#5fd3f5').paint(-2, -1, 1, ['.r.r.', 'rrrrr', '.rrr.', '..r..'], { r: '#e8294a' }), new Vox()] },
    shoes: { name: 'รองเท้า', full: 'รองเท้าสายฟ้า', price: 60, text: 'ใส่แล้ววิ่งเร็วขึ้น', make: () => { const v = new Vox(), g = new Vox(); for (const x of [-5, 1]) { v.box(x, 0, -4, 4, 2, 10, '#fff').soft(x, 2, -4, 4, 3, 6, '#2f8df0', 0, 0).box(x, 2, 2, 4, 1, 3, '#2f8df0').box(x, 5, -4, 4, 1, 3, INK); g.box(x + (x < 0 ? -1 : 4), 2, -3, 1, 3, 4, (a, y, z) => (y + z) % 2 ? '#ffd23f' : undefined); } return [v, g]; } }
  };
  // What each weapon's shot looks like in the air. EVERY WEAPON HAS ITS OWN: shape and movement differ, not only colour, so a child can tell them apart.
  // v = blocks per second, make(i) = the thing that flies (i = which bolt of the shot), move(thing, age, i) = how it moves on its way, trail(put, i) = bits left behind.
  // Hits are counted along the straight line; make and move are looks only. lob = height of the longest throw in blocks. The rail draws a beam (main.js) and has none of these.
  const LM = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), geos = {}, shape = (k, s, o, f) => () => new THREE.Mesh(geos[k] = geos[k] || f().geo(s, o, 0), LM);
  const RAIN = [['#ff4d6d', '#ffc2cd'], ['#ff9f1c', '#ffe3b0'], ['#25c26e', '#c4ffdc'], ['#2f8df0', '#cfe8ff'], ['#a64bf5', '#ecd2ff']];
  const SHOT = {
    // a lightning bolt that flips from side to side as it flies
    spark: { v: 16, make: shape('spark', .058, [4, 6, 1], () => { const v = new Vox(); ['....bbbb', '...bwwb.', '..bwwb..', '.bwwbbb.', '.bwwwwwb', '.bbbbwwb', '....bwb.', '...bwb..', '..bwb...', '..bb....', '.bb.....', '.b......'].forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') v.box(x, 11 - y, 0, 1, 1, 2, c === 'w' ? '#f2ffff' : '#0b5cff'); })); return v; }), move: (m, t) => { const k = Math.floor(t * 22) % 2 ? 1 : -1; m.scale.x = k; m.rotation.z = k * .35; } },
    // two round yellow pellets circling each other like a whirlwind
    storm: { v: 18, make: () => { const g = new THREE.Group(); for (const x of [-.21, .21]) { const m = shape('storm', .06, [2, 2, 2], () => new Vox().soft(0, 0, 0, 4, 4, 4, '#ff9d00', 1, 1).box(1, 1, 0, 2, 2, 4, '#fff04a').box(1, 3, 1, 2, 1, 2, '#fff04a'))(); m.position.x = x; g.add(m); } return g; }, move: (m, t) => { m.rotation.z = t * 26; } },
    // five see-through-coloured glass triangles, one of each colour, tumbling as they fan out
    prism: { v: 14, make: i => shape('prism' + i, .055, [3.5, 2.5, 1.5], () => { const v = new Vox(), [c, w] = RAIN[i % 5]; for (let y = 0; y < 6; y++) v.box(Math.ceil(y / 2), y, 0, 7 - Math.ceil(y / 2) * 2, 1, 3, (X, Y, Z, a, b) => y > 0 && y < 4 && a > 0 && a < 6 - Math.ceil(y / 2) * 2 ? w : c); return v; })(), move: (m, t, i) => { m.rotation.z = t * 11 * (i % 2 ? 1 : -1); m.rotation.y = Math.sin(t * 9 + i) * .6; }, hit: i => RAIN[i % 5][0] },
    // one big snowflake turning slowly, with snow falling behind it
    frost: { v: 11, make: shape('frost', .062, [.5, .5, .5], () => { const v = new Vox(), B = '#38a9ff', I = '#f4fdff'; for (let k = -6; k <= 6; k++) { v.box(k, 0, 0, 1, 1, 1, I).box(0, k, 0, 1, 1, 1, I); if (Math.abs(k) < 5) v.box(k, k, 0, 1, 1, 1, B).box(k, -k, 0, 1, 1, 1, B); } for (const s of [-1, 1]) for (const e of [-1, 1]) v.box(4 * s, e, 0, 1, 1, 1, B).box(5 * s, 2 * e, 0, 1, 1, 1, B).box(e, 4 * s, 0, 1, 1, 1, B).box(2 * e, 5 * s, 0, 1, 1, 1, B).box(s, e, 0, 1, 1, 1, I); return v; }), move: (m, t) => { m.rotation.z = t * 4; }, trail: put => { put('#ffffff', .11, .7, 3); put('#7fd0ff', .08, .6, 3); } },
    // a heavy fireball thrown in a high arc, with flames and smoke behind it
    nova: { v: 9.5, lob: 2, make: shape('nova', .1, [3.5, 3.5, 3.5], () => new Vox().soft(0, 0, 0, 7, 7, 7, (x, y, z) => { const h = hash(x, y, z); return h > .62 ? '#ffe36b' : h > .3 ? '#ff7a1a' : '#d8321a'; }, 2, 2)), move: (m, t) => { m.rotation.x = t * 7; }, trail: put => { put('#ff7a1a', .2, .35, 0); put('#ffd23f', .14, .3, 0); put('#6b6480', .17, .75, -2); } }
  };
  for (const k in SHOT) T[k].shot = SHOT[k];
  const mat = G.solid(), light = new THREE.MeshBasicMaterial({ vertexColors: true });
  for (const [id, o] of [...Object.entries(T), ...Object.entries(I)]) {
    o.id = id; const [v, l] = o.make(); let a = [99, 99, 99], b = [-99, -99, -99]; for (const q of [v, l]) for (const c of q.m.values()) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], c[i]); b[i] = Math.max(b[i], c[i] + 1); }
    const geo = v.geo(S, [.5, .5, 0], .04), gl = l.geo(S, [.5, .5, 0], 0); o.mid = a.map((q, i) => ((q + b[i]) / 2 - (i < 2 ? .5 : 0)) * S); o.span = Math.max(...a.map((q, i) => b[i] - q)) * S; o.tip = b[2] * S;
    o.model = () => { const g = new THREE.Group(), m = new THREE.Mesh(gl, light); g.add(G.mesh(geo, mat), m); return g; };
    // the same thing, turned side-on and centred, about `size` wide
    o.show = size => { const g = new THREE.Group(), m = o.model(), s = size / o.span; m.scale.setScalar(s); m.position.set(-o.mid[0] * s, -o.mid[1] * s, -o.mid[2] * s); g.add(m); return g; };
  }
  G.GUNS = T; G.ITEMS = I; G.RIGHT = id => Object.values(T).filter(g => (g.beats || []).includes(id));
  // Bare hands: not in the shop, never in a save's list of weapons; the character whose skill is bare may always choose it. moves = the four blows, one after the other: how long the arm or leg takes and how hard it lands.
  G.BARE = { id: 'bare', name: 'มือเปล่า', full: 'มวยไทย มือเปล่า', bare: true, far: 1.9, wait: .34, glow: 0xffe08a, moves: [{ name: 'หมัด', power: 20 }, { name: 'เตะ', power: 28 }, { name: 'เข่า', power: 24 }, { name: 'ศอก', power: 36 }] }; const all = Object.values(T), top = f => Math.max(...all.map(f)); // bars in the shop
  G.stats = o => [['พลัง', o.power, o.n ? `${o.power} × ${o.n}` : String(o.power), Math.sqrt(o.power * (o.n || 1) / 60)], ['ความไว', 1 / o.wait, `${+(1 / o.wait).toFixed(1)} นัด/วิ`, Math.sqrt(1 / o.wait / top(q => 1 / q.wait))], ['ระยะ', o.far, `${o.far} บล็อก`, o.far / top(q => q.far)]];
  G.coinGeo = new Vox().soft(0, 0, 0, 6, 6, 2, '#ffc21f', 1, 1).box(1, 0, 0, 4, 1, 2, '#ffc21f').box(2, 1, 0, 2, 4, 2, '#ffe98a').geo(.055, [3, 3, 1], .03);
}
