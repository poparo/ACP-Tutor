// The monsters: things left behind in the building that woke up. All our own designs, built from little cubes.
// hp = hits, speed in blocks a second, pay = coins, from = the first floor that has it.
{
  const S = .07, K = '#2b2030', W = '#ffffff';
  const nub = (c, w = 3, h = 5, d = 3) => [new Vox().soft(0, 0, 0, w, h, d, c, 0, 0), [w / 2, h - .5, d / 2]];
  const KIND = {
    imp: { name: 'ปีศาจจิ๋ว', from: 5, hp: 10, speed: 3.1, pay: 5, fly: .35, r: .4, text: 'ตัวเล็ก บินเร็ว นัดเดียวแตก', make() {
      const b = new Vox().soft(0, 0, 0, 9, 9, 7, '#e8569a', 1, 1).box(2, 0, 6, 5, 4, 1, '#ffc0d8').paint(0, 7, 1, ['.kk...kk.', '.kwk.kwk.', '.kkk.kkk.', '.........', '.kwkwkwk.', '..kkkkk..'], { k: K, w: W }).box(1, 9, 3, 2, 2, 2, '#ffd23f').box(0, 10, 3, 1, 2, 2, '#ffd23f').box(6, 9, 3, 2, 2, 2, '#ffd23f').box(8, 10, 3, 1, 2, 2, '#ffd23f');
      const wing = m => { const v = new Vox(); ['###....', '######.', '#######', '#.###.#', '...#...'].forEach((r, j) => [...r].forEach((c, i) => c === '#' && v.set(m > 0 ? i : -i - 1, 4 - j, 0, '#8e2f73'))); return v; };
      const tail = new Vox().box(0, 0, -4, 1, 1, 4, '#b93a7b').box(-1, 0, -6, 3, 1, 2, '#ffd23f').box(0, 1, -5, 1, 1, 1, '#ffd23f');
      return { body: [b, [4.5, 0, 3.5], [0, 2, 0]], wL: [wing(-1), [0, 2, .5], [-4, 7, -3]], wR: [wing(1), [0, 2, .5], [4, 7, -3]], tail: [tail, [.5, 0, 0], [0, 4, -3]], fL: [nub('#b93a7b', 2, 3, 3), 0, [-2, 2, 0]], fR: [nub('#b93a7b', 2, 3, 3), 0, [2, 2, 0]] };
    }, move(p, t) { const f = Math.sin(t * 22) * .7; p.wL.rotation.y = f; p.wR.rotation.y = -f; p.tail.rotation.y = Math.sin(t * 6) * .5; } },

    cloth: { name: 'ผีผ้าห่ม', from: 5, hp: 20, speed: 1.9, pay: 8, fly: .3, r: .5, text: 'ผ้าห่มลายปะ ลอยช้าๆ ชอบเข้ามากอด', make() {
      const C = ['#c3aef7', '#a98cf0', '#ffb8d2', '#ffe08a', '#9fe3d6'];
      const patch = (x, y, z, i, j, k) => { const a = Math.floor((x + z + 20) / 4), b = Math.floor(y / 4); return (x + z + 20) % 4 === 0 || y % 4 === 0 ? '#8d73d8' : C[Math.floor(hash(a, b, 3) * 5)]; };
      const b = new Vox().soft(0, 0, 0, 12, 14, 10, patch, 2, 2);
      for (let x = 0; x < 12; x++) for (let z = 0; z < 10; z++) { const n = Math.floor(hash(x >> 1, z >> 1, 9) * 4); for (let y = 0; y < n; y++) b.set(x, y, z, null); }
      b.paint(1, 11, 1, ['.kkk..kkk.', '.kwk..kwk.', '.kkk..kkk.', '.kkk..kkk.', 'pp......pp', '...kkkk...', '...krrk...', '....kk....'], { k: K, w: W, p: '#ff8fb4', r: '#ff6f7d' });
      return { body: [b, [6, 0, 5], [0, 0, 0]], aL: [[new Vox().soft(0, 0, 0, 3, 6, 4, patch, 0, 1), [3, 4, 2]], 0, [-5.5, 7, 1]], aR: [[new Vox().soft(0, 0, 0, 3, 6, 4, patch, 0, 1), [0, 4, 2]], 0, [5.5, 7, 1]] };
    }, move(p, t, w) { p.aL.rotation.x = p.aR.rotation.x = -1.2 * w - .2; p.aL.rotation.z = -.5 + Math.sin(t * 5) * .25; p.aR.rotation.z = .5 - Math.sin(t * 5) * .25; p.body.rotation.z = Math.sin(t * 3) * .07; } },

    bin: { name: 'ถังขยะจอมเขมือบ', from: 5, hp: 30, speed: 2.2, pay: 10, r: .5, hop: 1, text: 'กระโดดดึ๋งๆ อ้าฝาจะงับ', make() {
      const T = '#1fa79a', T2 = '#17867c';
      const b = new Vox().soft(0, 1, 0, 11, 11, 10, (x, y, z, i) => i % 3 === 1 ? T2 : T, 1, 0).box(1, 11, 1, 9, 1, 8, '#5a1f35').box(0, 10, 0, 11, 1, 10, (x, y, z, i, j, k) => i > 0 && i < 10 && k > 0 && k < 9 ? undefined : '#2dc7b8').box(1, 12, 8, 9, 1, 1, (x, y, z, i) => i % 2 ? undefined : W).box(3, 11, 6, 5, 1, 5, '#ff6f7d').box(3, 9, 10, 5, 2, 1, '#ff6f7d').box(1, 0, 1, 3, 1, 3, K).box(7, 0, 1, 3, 1, 3, K).box(1, 0, 7, 3, 1, 2, K).box(7, 0, 7, 3, 1, 2, K).paint(3, 6, 1, ['yyyyy', 'y.y.y', 'yyyyy'], { y: '#ffd23f' });
      const lid = new Vox().soft(0, 0, 0, 13, 3, 12, '#2dc7b8', 1, 1).box(1, -1, 10, 11, 1, 1, (x, y, z, i) => i % 2 ? W : undefined).box(5, 3, 4, 3, 1, 3, T2).box(1, 3, 7, 4, 4, 3, W).box(8, 3, 7, 4, 4, 3, W).box(2, 4, 10, 2, 2, 1, K).box(9, 4, 10, 2, 2, 1, K);
      return { body: [b, [5.5, 0, 5], [0, 0, 0]], lid: [lid, [6.5, 0, 0], [0, 12.5, -6]] };
    }, move(p, t, w, bite) { p.lid.rotation.x = -.28 - Math.abs(Math.sin(t * 5)) * .35 * w - bite * .7; } },

    lamp: { name: 'โคมแลบลิ้น', from: 4, hp: 20, speed: 2.7, pay: 12, fly: .75, r: .45, text: 'โคมกระดาษตาเดียว ลอยสูง ลิ้นยาว', make() {
      const b = new Vox().soft(0, 2, 0, 11, 11, 11, (x, y) => y % 3 === 0 ? '#c22f2f' : '#ff5a43', 2, 1).box(2, 0, 2, 7, 2, 7, '#3b2a2a').box(2, 13, 2, 7, 1, 7, '#3b2a2a').box(5, 14, 5, 1, 3, 1, '#3b2a2a').box(1, 5, 10, 9, 2, 1, (x, y, z, i, j) => K).paint(2, 11, 1, ['.wwwww.', 'wwwwwww', 'wwbbbww', 'wwbkbww', '.wwwww.'], { w: '#fff6d8', b: '#ffb42e', k: K });
      return { body: [b, [5.5, 0, 5.5], [0, 0, 0]], tongue: [new Vox().box(0, 0, 0, 4, 2, 5, '#ff8fae').box(0, -4, 3, 4, 5, 2, '#ff8fae').box(1, -4, 5, 2, 4, 1, '#ff6f95'), [2, 1, 0], [0, 6, 4]] };
    }, move(p, t, w, bite) { p.tongue.rotation.x = Math.sin(t * 7) * .22 - bite * .6; p.tongue.scale.z = 1 + bite * .8; p.body.rotation.z = Math.sin(t * 2.6) * .12; } },

    tv: { name: 'ทีวีซ่า', from: 4, hp: 40, speed: 2.3, pay: 15, r: .55, text: 'จอหน้าบึ้ง เดินขาก้านไม้ขีด', make() {
      const b = new Vox().soft(0, 0, 0, 15, 12, 9, '#ff9a3c', 0, 1).box(1, 1, 8, 10, 9, 1, '#3a2b3f').box(2, 2, 8, 8, 7, 1, (x, y) => y % 2 ? '#58d6f2' : '#46c3e4').box(12, 7, 9, 2, 2, 1, '#fff2c9').box(12, 4, 9, 2, 2, 1, '#fff2c9').box(12, 1, 8, 2, 2, 1, (x, y) => y % 2 ? '#a85a18' : '#ff9a3c').paint(2, 8, 1, ['k......k', '.kk..kk.', '.kk..kk.', '........', '..kkkk..', '.k....k.'], { k: '#17324a' });
      const an = m => { const v = new Vox(); for (let i = 0; i < 6; i++) v.set(m * i, i, 0, '#5b5166'); v.box(m * 6 - (m > 0 ? 0 : 1), 6, 0, 2, 2, 1, '#ff5a6e'); return v; };
      const leg = new Vox().box(0, 0, 0, 2, 8, 2, '#5b3a2a').box(-1, 0, 0, 4, 2, 4, '#e2483d');
      return { body: [b, [7.5, 0, 4.5], [0, 8, 0]], a1: [an(-1), [.5, 0, .5], [-1, 20, -1]], a2: [an(1), [.5, 0, .5], [1, 20, -1]], fL: [leg, [1, 8, 1], [-4, 8.5, 0]], fR: [leg, [1, 8, 1], [4, 8.5, 0]], aL: [nub('#ff9a3c', 2, 6, 2), 0, [-8.5, 14, 1]], aR: [nub('#ff9a3c', 2, 6, 2), 0, [8.5, 14, 1]] };
    }, move(p, t, w) { const s = Math.sin(t * 11) * .7 * w; p.fL.rotation.x = s; p.fR.rotation.x = -s; p.aL.rotation.x = p.aR.rotation.x = -1.3 * w; p.aL.rotation.z = -.3; p.aR.rotation.z = .3; p.body.rotation.z = Math.sin(t * 11) * .05 * w; p.a1.rotation.z = Math.sin(t * 9) * .1; p.a2.rotation.z = -Math.sin(t * 9) * .1; } },

    fridge: { name: 'ตู้เย็นขี้หนาว', from: 3, hp: 80, speed: 1.4, pay: 25, r: .7, text: 'ตัวใหญ่ เดินช้า ทนมาก', make() {
      const I = '#e6f6ff', I2 = '#b5dcf2';
      const b = new Vox().soft(0, 0, 0, 14, 25, 11, I, 0, 1).box(0, 14, 10, 14, 1, 1, '#7fb4d6').box(11, 16, 11, 1, 5, 1, '#7f93a8').box(11, 7, 11, 1, 5, 1, '#7f93a8').box(1, 1, 10, 12, 1, 1, I2).paint(1, 22, 1, ['kk......kk', '.kkk..kkk.', '.kwk..kwk.', '.kkk..kkk.', '..........', '.bkbkbkbk.', '.kbkbkbkb.'], { k: '#29406b', w: W, b: '#8fd0f5' }).box(3, 9, 11, 2, 2, 1, '#ffd23f').box(6, 5, 11, 3, 2, 1, '#ff8fb4').box(3, 4, 11, 2, 2, 1, '#7fdc8b');
      for (let x = 0; x < 14; x++) { const n = Math.floor(hash(x, 5) * 4); for (let j = 0; j < n; j++) b.set(x, 13 - j, 11, '#9be4ff'); const m = Math.floor(hash(x, 8) * 3); for (let j = 0; j < m; j++) b.set(x, 25, 2 + (x * 3) % 8, W); }
      return { body: [b, [7, 0, 5.5], [0, 3, 0]], fL: [nub('#6f8ea8', 4, 4, 5), 0, [-4, 3.5, 0]], fR: [nub('#6f8ea8', 4, 4, 5), 0, [4, 3.5, 0]], aL: [nub('#9be4ff', 3, 10, 3), 0, [-8.5, 17, 1]], aR: [nub('#9be4ff', 3, 10, 3), 0, [8.5, 17, 1]] };
    }, move(p, t, w) { const s = Math.sin(t * 7) * .5 * w; p.fL.rotation.x = s; p.fR.rotation.x = -s; p.body.rotation.z = Math.sin(t * 7) * .06 * w; const c = Math.sin(t * 30) * .05; p.aL.rotation.set(-.9 * w - .2, 0, -.2 + c); p.aR.rotation.set(-.9 * w - .2, 0, .2 - c); } },

    bug: { name: 'แมลงสาบยักษ์', boss: true, from: 1, hp: 380, speed: 2.4, pay: 300, r: .9, text: 'วิ่งเร็ว อึดมาก แม่กรี๊ดใส่ก็ไม่แตก' },

    yak: { name: 'ยักษ์เฝ้าลิฟต์', boss: true, from: 2, hp: 450, speed: 1.5, pay: 150, r: 1.2, big: 1.75, text: 'ตัวใหญ่ชั้นล่าง ถือกระบอง เดินช้าแต่อึด', make() {
      const G1 = '#2f9e62', G2 = '#247c4c', Y = '#ffc933', Y2 = '#d9932a', R = '#d9363e';
      const head = new Vox().soft(0, 0, 0, 13, 11, 11, G1, 1, 0).box(-2, 3, 4, 2, 5, 3, Y).box(13, 3, 4, 2, 5, 3, Y).paint(1, 9, 1, ['yyy.....yyy', '.yyy...yyy.', '.www...www.', '.wkw...wkw.', '.www...www.', '....ggg....', 'rrrrrrrrrrr', 'wrwrrrrrwrw', '.rrrrrrrrr.'], { y: Y, w: W, k: '#7a1620', g: G2, r: R }).box(2, 2, 11, 1, 3, 1, W).box(10, 2, 11, 1, 3, 1, W).box(4, 5, 11, 5, 2, 1, G2);
      head.box(-1, 10, -1, 15, 2, 13, (x, y, z, i) => i % 3 === 1 ? R : Y).soft(1, 12, 1, 11, 3, 9, Y, 1, 0).soft(3, 15, 3, 7, 3, 5, (x, y) => y === 15 ? R : Y, 1, 0).box(5, 18, 4, 3, 4, 3, Y).box(6, 22, 5, 1, 4, 1, Y2);
      const body = new Vox().soft(0, 0, 0, 15, 13, 9, (x, y, z, i) => y < 3 ? R : y < 4 ? Y : i > 2 && i < 12 ? '#3f55c4' : '#3f55c4', 1, 0).paint(2, 11, 1, ['yyyyyyyyyyy', '.y.yyyyy.y.', '..y.yyy.y..', '...y.y.y...', '....yyy....', '.....y.....'], { y: Y }).box(5, 0, 9, 5, 5, 1, (x, y, z, i, j) => (i + j) % 2 ? Y : R);
      const leg = new Vox().box(0, 0, 0, 5, 11, 6, (x, y) => y < 2 ? Y : y < 4 ? G1 : (x + y) % 3 ? R : Y2).box(0, 0, 6, 5, 2, 2, Y);
      const arm = () => new Vox().box(0, 0, 0, 4, 13, 5, (x, y) => y < 3 ? G1 : y < 5 ? Y : y > 10 ? Y : '#3f55c4').box(-1, 13, 0, 6, 1, 5, Y);
      const club = new Vox().box(0, 0, 0, 2, 26, 2, (x, y) => y % 5 === 0 ? R : Y).box(-1, 19, -1, 4, 6, 4, (x, y) => y % 2 ? Y : Y2);
      return { legL: [leg, [2.5, 11, 3], [-4, 11, 0]], legR: [leg, [2.5, 11, 3], [4, 11, 0]], body: [body, [7.5, 0, 4.5], [0, 10, 0]], aL: [arm(), [2, 12, 2.5], [-10, 22, 0]], aR: [arm(), [2, 12, 2.5], [10, 22, 0]], club: [club, [1, 8, 1], [10, 11, 5]], head: [head, [6.5, 0, 5.5], [0, 23, .5]] };
    }, move(p, t, w) { const s = Math.sin(t * 5) * .5 * w; p.legL.rotation.x = s; p.legR.rotation.x = -s; p.aL.rotation.x = -s * .7; p.aR.rotation.x = -.25; p.head.rotation.y = Math.sin(t * 1.3) * .15; } },
    king: { name: 'จอมปีศาจ', boss: true, from: 0, hp: 4200, speed: 2.5, pay: 500, r: 1.25, big: 1.75, fly: .25, text: 'หัวหน้าใหญ่ ได้พลังจากลูกแก้วที่ถูกขโมย', make() {
      const D = '#4b2a86', D2 = '#38206a', L = '#7b4fd0', Y = '#ffc933', Y2 = '#d9932a', M = '#ff5fb8';
      const head = new Vox().soft(0, 0, 0, 15, 11, 12, D, 1, 0).paint(1, 9, 1, ['kk.........kk', 'kykk.....kkyk', 'kyyyk...kyyyk', '.kyykk.kkyyk.', '..kkk...kkk..', '.............', '.wk.wk.wk.wk.', '.kkkkkkkkkkk.', '..kwk.k.kwk..'], { k: '#1b0f38', y: '#ffe23b', w: W });
      // two bent horns and a broken crown: nothing taken from another game's boss
      for (const m of [-1, 1]) for (let i = 0; i < 11; i++) { const x = m < 0 ? -1 - Math.min(i, 5) : 14 + Math.min(i, 5), y = 7 + Math.max(0, i - 2) * 1.3 | 0; head.box(x, y, 4, 2, 3, 4 - (i > 7 ? 2 : 0), i > 7 ? '#fff1d0' : i % 3 ? '#c9b2f2' : '#9d84d6'); }
      head.box(0, 11, 1, 15, 2, 10, (x, y, z, i, j, k) => i > 0 && i < 14 && k > 0 && k < 9 ? D2 : Y); [[1, 3], [4, 5], [7, 7], [10, 4], [13, 6]].forEach(([x, h]) => head.box(x, 13, 10, 1, h - 2, 1, Y).box(x, 13, 1, 1, h - 3 || 1, 1, Y2));
      const body = new Vox().soft(0, 0, 0, 17, 15, 11, (x, y, z) => (x + y) % 5 === 0 ? D2 : D, 2, 0).box(3, 3, 10, 11, 10, 1, L).box(0, 12, 0, 17, 3, 11, (x, y, z, i, j, k) => i > 1 && i < 15 && k > 1 && k < 9 ? undefined : '#c9b2f2').box(2, 0, 10, 13, 2, 1, Y);
      for (let x = 0; x < 17; x++) for (let z = 0; z < 11; z++) { const n = 1 + Math.floor(hash(x >> 1, z >> 1, 4) * 6); if (hash(x, z, 6) > .1) body.box(x, -n, z, 1, n, 1, (a, y) => y < -4 ? M : D2); }
      const cape = new Vox().box(-3, -6, 0, 23, 22, 1, (x, y, z, i, j) => j < hash(i >> 1, 3) * 6 ? undefined : i < 2 || i > 20 ? M : (i + j) % 7 === 0 ? '#a63d8c' : '#8a2f78');
      const arm = () => new Vox().soft(0, 0, 0, 5, 12, 5, (x, y) => y < 4 ? L : D, 0, 0).box(-1, 11, -1, 7, 3, 7, '#c9b2f2').box(0, -2, 1, 1, 2, 1, W).box(2, -2, 3, 1, 2, 1, W).box(4, -2, 1, 1, 2, 1, W);
      return { body: [body, [8.5, 0, 5.5], [0, 6, 0]], cape: [cape, [8.5, 15, 1], [0, 21, -5]], aL: [arm(), [2.5, 12, 2.5], [-11.5, 20, 1]], aR: [arm(), [2.5, 12, 2.5], [11.5, 20, 1]], head: [head, [7.5, 0, 6], [0, 21, .5]] };
    }, move(p, t, w, bite) { p.cape.rotation.x = .12 + Math.sin(t * 2.2) * .07 + w * .18; p.aL.rotation.x = p.aR.rotation.x = -.25 - bite * 2.2 + Math.sin(t * 2) * .08; p.aL.rotation.z = -.22; p.aR.rotation.z = .22; p.head.rotation.y = Math.sin(t * 1.1) * .12; p.head.rotation.x = -bite * .25; } }
  };
  for (const k in KIND) KIND[k].id = k;
  G.KIND = KIND; G.ORDER = ['imp', 'cloth', 'bin', 'lamp', 'tv', 'fridge', 'yak', 'bug', 'king'];
  // the lower the floor, the more their eyes glow: 0 as they are, 1 yellow, 2 orange, 3 red
  const EYE = [null, '#ffe96b', '#ffab3d', '#ff5242'];
  const shape = (k, grim = 0) => (k.shape = k.shape || [])[grim] || (k.shape[grim] = Object.entries(k.make()).map(([n, a]) => { let [v, o, at] = a; if (Array.isArray(v)) { o = v[1]; v = v[0]; } if (EYE[grim]) for (const c of v.m.values()) if (c[3] === W || c[3] === '#fff6d8') c[3] = EYE[grim]; return [n, v.geo(S, o), at]; }));

  // what every monster shares: health, the bar above it, falling apart
  const bar = o => { o.bar = new THREE.Group(); const q = (c, w, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .1, .02), new THREE.MeshBasicMaterial({ color: c, fog: false })); m.position.z = z; o.bar.add(m); return m; }; q(0x2b1b4d, .96, 0); o.fill = q(0xff5a6e, .9, .02); o.bar.visible = false; };
  // what the rules (sim.js) say about it, shown: n = part of its strength left. tint = the colour of the weapon that was right for it.
  const show = (o, n, tint) => { o.flash = 1; o.tint = tint || 0; if (tint) o.glow = .45; o.bar.visible = n > 0 && (o.k.hp > 10 || o.orb); n = clamp(n, .02); o.fill.scale.x = n; o.fill.position.x = -(1 - n) * .45; };
  const lit = (o, m, dt) => { o.flash = Math.max(0, o.flash - dt / .16); o.glow = Math.max(0, (o.glow || 0) - dt); if (o.glow > 0) { m.color.set(o.tint).lerp(WHITE, .25); m.emissive.set(o.tint).multiplyScalar(.75 * Math.min(1, o.glow * 4)); } else { m.color.set(0xffffff); m.emissive.setScalar(o.flash > 0 ? .75 * o.flash : 0); if (o.stun > 0) m.emissive.setRGB(.02, .16, .24); else if (o.armor > 0) m.emissive.setRGB(.3, .08, .42); } }, WHITE = new THREE.Color(1, 1, 1);
  // how tall one stands, for aiming: the rules need it before anything is drawn
  G.tall = id => { const k = KIND[id]; return k.tall || (k.tall = G.monster(id).tall); };
  G.monster = (id, grim) => id === 'bug' ? new G.Bug() : new G.Monster(id, grim);
  // game-1's cockroach, more than twice as big
  G.Bug = class {
    constructor() { const k = this.k = KIND.bug; this.group = new THREE.Group(); this.big = new THREE.Group(); this.big.scale.setScalar(2.1); this.group.add(this.big); this.roach = new G.Roach(); this.big.add(this.roach.group); this.roach.place(0, 0, 0); this.mats = []; this.big.traverse(o => { if (o.material && o.material.emissive && !this.mats.some(q => q[0] === o.material)) this.mats.push([o.material, o.material.emissive.clone(), o.material.color.clone()]); }); Object.assign(this, { flash: 0, bite: 0, grow: 0, stun: 0, push: V(), r: k.r, tall: 1.5, size: 1 }); bar(this); }
    update(dt) { const R = this.roach; this.flash = Math.max(0, this.flash - dt / .16); this.glow = Math.max(0, (this.glow || 0) - dt); for (const [m, e, c] of this.mats) { m.emissive.copy(e); m.color.copy(c); if (this.glow > 0) { m.emissive.set(this.tint).multiplyScalar(.8 * Math.min(1, this.glow * 4)); } else if (this.flash > 0) m.emissive.addScalar(.35 * this.flash); else if (this.stun > 0) m.emissive.setRGB(.02, .14, .22); } this.grow = Math.min(1, this.grow + dt / .45); this.stun = Math.max(0, this.stun - dt); const y = this.group.rotation.y; R.group.position.x = R.group.position.z = 0; if (this.was !== y || !this.set) { R.fresh = true; this.was = y; this.set = 1; } R.t += dt; R.v = this.run || 0; R.pose(dt); }
    show(n, tint) { show(this, n, tint); }
    cubes(max) { const out = [], p = this.group.position, c = Math.cos(this.group.rotation.y), s = Math.sin(this.group.rotation.y); for (let i = 0; i < max; i++) { const z = rand(-1.4, 1.1), x = rand(-.4, .4) * Math.sqrt(Math.max(.1, 1 - (z / 1.5) ** 2)); out.push([p.x + x * c + z * s, p.y + rand(.15, .55), p.z - x * s + z * c, pick(['#74300f', '#8f4a1c', '#b07a3c', '#4a1c08'])]); } return out; }
  };

  G.Monster = class {
    constructor(id, grim = 0) {
      const k = this.k = KIND[id]; this.group = new THREE.Group(); this.inner = new THREE.Group(); this.group.add(this.inner); this.mat = G.solid(); this.p = {}; this.t = rand(9); this.flash = 0; this.bite = 0; this.grow = 0; this.stun = 0; this.push = V(); this.w = 0; this.r = k.r;
      for (const [n, g, at] of shape(k, grim)) { const m = this.p[n] = G.mesh(g, this.mat); m.position.set(at[0] * S, at[1] * S, at[2] * S); this.inner.add(m); }
      this.size = k.big || 1; this.group.scale.setScalar(.01); const b = new THREE.Box3().setFromObject(this.inner); this.tall = b.max.y * this.size + (k.fly || 0); // the box is measured in the body's own size
      bar(this);
    }
    update(dt, speed) {
      const k = this.k; this.t += dt; this.w = lerp(this.w, speed, Math.min(1, dt * 8)); lit(this, this.mat, dt); this.bite = Math.max(0, this.bite - dt / .4); this.grow = Math.min(1, this.grow + dt / .45); this.stun = Math.max(0, this.stun - dt);
      const g = this.grow < 1 ? 1 + 2.7 * Math.pow(this.grow - 1, 3) + 1.7 * Math.pow(this.grow - 1, 2) : 1, f = Math.sin(this.flash * Math.PI) * .22;
      this.group.scale.set(this.size * g * (1 + f), this.size * g * (1 - f), this.size * g * (1 + f)); 
      let y = k.fly ? k.fly + Math.sin(this.t * 3) * .1 : 0; if (k.hop) y = Math.abs(Math.sin(this.t * 5)) * .32 * this.w; this.inner.position.y = y; this.inner.rotation.x = -this.bite * .3 + (k.fly ? .12 * this.w : 0); k.move(this.p, this.stun > 0 ? 0 : this.t, this.w, Math.sin(this.bite * Math.PI));
    }
    show(n, tint) { show(this, n, tint); }
    // every little cube's place in the world, so the body can fall apart into its own colours
    cubes(max) {
      const out = [], v = V(); let n = 0; this.group.updateMatrixWorld(true); for (const m of Object.values(this.p)) n += m.geometry.userData.cubes.length;
      for (const m of Object.values(this.p)) { const { s, o, cubes } = m.geometry.userData; for (const c of cubes) if (Math.random() < max / n) { v.set((c[0] + .5 - o[0]) * s, (c[1] + .5 - o[1]) * s, (c[2] + .5 - o[2]) * s).applyMatrix4(m.matrixWorld); out.push([v.x, v.y, v.z, c[3]]); } } return out;
    }
  };
}
