// The castle: four stone walls, a tower on every corner, a gate you can walk through and a tall tower in the yard.
{
  const { holeShape, slab } = G.kit, R = G.rect, Y = .3, H = 3, WX = 4, WZ = 3, T = .5; // floor of the yard, wall height, middle of the walls, thickness
  const TR = 1.1, TW = 4.4, KR = 1.5, KH = 6, KZ = -1.3, GW = 1.1; // corner towers, the tall tower, half of the gate
  const RAW = '#cfd3da', LILAC = '#dccff0', PALE = '#efe8fb', PURPLE = '#8e5bd6', DARK = '#4b4166', GOLD = '#ffd23f', WOOD = '#a8672f', CORNERS = [['tower1', -WX, -WZ], ['tower2', WX, -WZ], ['tower3', WX, WZ], ['tower4', -WX, WZ]];
  const grey = k => { const v = Math.round(255 * k).toString(16).padStart(2, '0'); return '#' + v + v + v; };

  // a wall of big stones, six rows of .5; holes [from x, to x, from row, to row]
  const stones = (g, len, holes = []) => { const r = rng(7), n = Math.round(len / .9), w = len / n; for (let j = 0; j < 6; j++) for (let i = 0; i <= n; i++) { const a = Math.max(-len / 2, -len / 2 + i * w - (j % 2 ? w / 2 : 0)), b = Math.min(len / 2, -len / 2 + (i + 1) * w - (j % 2 ? w / 2 : 0)), c = grey(.88 + r() * .12); let bits = [[a, b]]; for (const h of holes) if (j >= h[2] && j < h[3]) bits = bits.flatMap(([p, q]) => [[p, Math.min(q, h[0])], [Math.max(p, h[1]), q]].filter(s => s[1] > s[0])); for (const [p, q] of bits) if (q - p > .06) g.box(q - p - .02, .48, T, (p + q) / 2, -H / 2 + .25 + j * .5, 0, c, .06); } };
  const cut = (w, h) => holeShape(w, H, h.map(([a, b, c, d]) => [a, b, Math.max(-H / 2 + .01, -H / 2 + c * .5), -H / 2 + d * .5]));
  const round = (g, r, h) => { const q = rng(r * 9 | 0), n = Math.round(h / .5); for (let j = 0; j < n; j++) g.raw(pose(new THREE.CylinderGeometry(r, r, .48, 14), 0, -h / 2 + .25 + j * .5, 0, 0, j * .22), grey(.88 + q() * .12), .05); };
  const slit = (e, x, y, z, side) => side ? e.box(.1, .9, .5, x, y, z, DARK, .04).box(.18, .12, .7, x, y - .5, z, '#ffffff', .03) : e.box(.5, .9, .1, x, y, z, DARK, .04).box(.7, .12, .18, x, y - .5, z, '#ffffff', .03);
  const flag = (e, y, h, col) => { e.cyl(.05, h, 0, y + h / 2, 0, '#8b8f98').ball(.09, 0, y + h, 0, GOLD); const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1, -.3), new THREE.Vector2(0, -.62)]), { depth: .05, bevelEnabled: false }); g.translate(.05, y + h - .08, -.02); e.raw(g, col); };
  const cone = (g, r, h) => { for (let j = 0; j < 5; j++) { const a = r * (1 - j / 5), b = Math.max(.02, r * (1 - (j + 1) / 5) - .02); g.raw(pose(new THREE.CylinderGeometry(b, a + .05, h / 5 + .02, 14), 0, h * (j + .5) / 5, 0), grey(j % 2 ? .9 : 1), .2); } };

  const GATE = [[-1.2, 1.2, 0, 6]], SIDE = [[-.7, .7, 2, 4]];
  const wall = (len, holes) => ({ step: 1, paint: 1, raw: RAW, ex: LILAC, parts(p) { stones(p, len, holes); }, shape: () => holes ? cut(len, holes) : slab(len, H, T) });
  const teeth = len => ({ step: 3, paint: 1, raw: RAW, ex: PALE, parts(p) { const n = Math.round(len / .95); p.box(len, .14, .62, 0, -.26, 0, grey(.9), .03); for (let i = 0; i < n; i++) p.box(.56, .5, .5, -len / 2 + (i + .5) * len / n, .06, 0, grey(i % 2 ? 1 : .95), .07); }, shape: () => slab(len, .64, .6) });
  const win = { step: 4, paint: 1, raw: '#efe4cf', ex: GOLD, pane: [1.3, .9], parts(p) { p.box(1.6, .16, .66, 0, .5, 0, '#ffffff', .04).box(1.7, .16, .74, 0, -.5, 0, '#ffffff', .04).box(.16, 1, .66, -.7, 0, 0, '#ffffff', .04).box(.16, 1, .66, .7, 0, 0, '#ffffff', .04).box(.09, .9, .2, 0, 0, 0, '#ffffff', .03).box(1.3, .09, .2, 0, 0, 0, '#ffffff', .03); }, shape: () => slab(1.4, 1, T) };
  const arch = (w, y) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w, y); s.absarc(0, y, w, Math.PI, 0, true); s.lineTo(w, 0); return s; };
  const banner = (id, x) => ({ id, step: 7, at: [x, 2.2, WZ + .36], ry: 0, stand: [x, 6], on: 'front', paint: 1, raw: '#efe4cf', ex: '#ff5d8f', parts(p, e) { p.box(.9, 1.5, .08, 0, -.05, 0, '#ffffff', .02).box(.42, .3, .08, -.24, -.92, 0, '#ffffff', .02).box(.42, .3, .08, .24, -.92, 0, '#ffffff', .02); e.box(1.2, .1, .12, 0, .74, .02, '#8b8f98', .04).box(.5, .16, .1, 0, -.1, .04, GOLD, .03); for (const i of [-.18, 0, .18]) e.box(.12, i ? .3 : .38, .1, i, .06, .04, GOLD, .03); }, shape: () => slab(.95, 1.8, .16) });

  const D = [
    { ...wall(6.4), id: 'back', at: [0, Y + 1.5, -WZ], ry: Math.PI, stand: [0, -7.2] },
    { ...wall(4.4, SIDE), id: 'left', at: [-WX, Y + 1.5, 0], ry: -Math.PI / 2, stand: [-7.1, 0] },
    { ...wall(4.4, SIDE), id: 'right', at: [WX, Y + 1.5, 0], ry: Math.PI / 2, stand: [7.4, 0] },
    { ...wall(6.4, GATE), id: 'front', at: [0, Y + 1.5, WZ], ry: 0, stand: [0, 7.2] },
    ...CORNERS.map(([id, x, z]) => ({ id, step: 2, at: [x, Y + TW / 2, z], ry: 0, stand: x > 0 ? [7.4, z] : [-3.4, z * 2.4], paint: 1, raw: RAW, ex: LILAC, parts(p, e) { round(p, TR, TW); p.cyl(TR + .18, .3, 0, TW / 2 - .1, 0, '#ffffff', 'y', TR + .18, 14); slit(e, 0, 1, Math.sign(z) * (TR - .02)); slit(e, Math.sign(x) * (TR - .02), 1, 0, 1); }, shape: () => new THREE.CylinderGeometry(TR, TR, TW, 12) })),
    { ...teeth(5.8), id: 'top1', at: [0, Y + H + .32, WZ], ry: 0, stand: [0, 6], on: 'front' },
    { ...teeth(3.8), id: 'top2', at: [WX, Y + H + .32, 0], ry: Math.PI / 2, stand: [6.2, 0], on: 'right' },
    { ...teeth(5.8), id: 'top3', at: [0, Y + H + .32, -WZ], ry: Math.PI, stand: [0, -5.4], on: 'back' },
    { ...teeth(3.8), id: 'top4', at: [-WX, Y + H + .32, 0], ry: -Math.PI / 2, stand: [-6.2, 0], on: 'left' },
    { id: 'gate', step: 4, at: [0, Y + 1.45, WZ], ry: 0, stand: [0, 5.2], on: 'front', paint: 1, raw: '#efe4cf', ex: WOOD, door: 1, hw: GW, parts(p, e) {
      const d = new THREE.ExtrudeGeometry(arch(GW - .03, 1.65), { depth: .16, bevelEnabled: false, curveSegments: 12 }); d.translate(0, -1.44, -.08); p.raw(d, '#ffffff', .03); for (let i = -2; i < 3; i++) for (const s of [-1, 1]) p.box(.05, 2.3 - Math.abs(i) * .1, .03, i * .42, -.25, s * .09, grey(.62), .01); for (const y of [-.85, .2]) for (const s of [-1, 1]) p.box(1.9, .15, .05, 0, y, s * .1, grey(.5), .02); p.ball(.1, .8, -.35, .16, GOLD).ball(.1, .8, -.35, -.16, GOLD);
      const o = new THREE.Shape([[-1.32, 0], [1.32, 0], [1.32, 3], [-1.32, 3]].map(q => new THREE.Vector2(...q))); o.holes.push(new THREE.Path(arch(GW, 1.65).getPoints(12))); const f = new THREE.ExtrudeGeometry(o, { depth: .68, bevelEnabled: false }); f.translate(0, -1.45, -.34); e.raw(f, '#b9a6da', .05); e.box(.4, .5, .74, 0, 1.36, 0, GOLD, .06);
    }, shape: () => { const g = new THREE.ExtrudeGeometry(arch(1.2, 1.7), { depth: T, bevelEnabled: false, curveSegments: 8 }); g.translate(0, -1.45, -T / 2); return g; } },
    { ...win, id: 'win1', at: [WX, Y + 1.5, 0], ry: Math.PI / 2, stand: [6.2, 0] },
    { ...win, id: 'win2', at: [-WX, Y + 1.5, 0], ry: -Math.PI / 2, stand: [-6.2, 0] },
    { id: 'keep', step: 5, at: [0, Y + KH / 2, KZ], ry: 0, stand: [2.2, -7.2], paint: 1, raw: RAW, ex: PALE, parts(p, e) { round(p, KR, KH); p.cyl(KR + .2, .34, 0, KH / 2 - .1, 0, '#ffffff', 'y', KR + .2, 14); slit(e, 0, 1.8, KR - .02); slit(e, 0, -.4 + .7, KR - .02); for (const s of [-1, 1]) slit(e, s * (KR - .02), 1.8, 0, 1); slit(e, 0, 1.8, -KR + .02); }, shape: () => new THREE.CylinderGeometry(KR, KR, KH, 12) },
    { id: 'keeptop', step: 5, at: [0, Y + KH + .02, KZ], ry: 0, stand: [2.2, -7.2], lift: 2, on: 'keep', paint: 1, raw: '#c9b8a4', ex: PURPLE, parts(p, e) { cone(p, KR + .5, 2.9); flag(e, 2.8, 1.4, '#ff5d8f'); }, shape: () => new THREE.CylinderGeometry(.05, KR + .5, 2.9, 12).translate(0, 1.45, 0) },
    ...CORNERS.map(([id, x, z], i) => ({ id: 'cone' + (i + 1), step: 6, at: [x, Y + TW + .02, z], ry: 0, stand: [x * 1.5, z > 0 ? 5.9 : -5.2], on: id, paint: 1, raw: '#c9b8a4', ex: PURPLE, parts(p, e) { cone(p, TR + .38, 2.2); flag(e, 2.1, 1.1, [GOLD, '#38b6ff', '#ff8c1a', '#4cb944'][i]); }, shape: () => new THREE.CylinderGeometry(.05, TR + .38, 2.2, 12).translate(0, 1.1, 0) })),
    { id: 'throne', step: 7, at: [0, Y + .95, .75], ry: 0, stand: [0, 2.3], paint: 1, raw: '#efe4cf', ex: '#e5383b', parts(p, e) { p.box(.9, .24, .7, 0, -.28, .06, '#ffffff', .07).box(.86, 1.05, .2, 0, .32, -.32, '#ffffff', .07); e.box(1.2, .5, .9, 0, -.65, 0, GOLD, .06).box(.2, .5, .8, -.55, -.16, .02, GOLD, .05).box(.2, .5, .8, .55, -.16, .02, GOLD, .05).box(1.1, 1.3, .14, 0, .3, -.45, '#f2b705', .06); for (const i of [-.44, 0, .44]) e.ball(i ? .1 : .14, i, i ? 1 : 1.06, -.45, GOLD); }, shape: () => slab(1.25, 1.9, 1) },
    { id: 'chest', step: 7, at: [2.55, Y + .45, .4], ry: -.5, stand: [1.7, 1.9], paint: 1, raw: '#efe4cf', ex: '#c98843', parts(p, e) { p.box(1.2, .56, .8, 0, -.16, 0, '#ffffff', .05).box(1.24, .5, .16, 0, .42, -.46, '#ededed', .05, -.35); for (const x of [-.42, .42]) e.box(.12, .6, .86, x, -.16, 0, GOLD, .02); e.box(.22, .24, .1, 0, -.02, .42, GOLD, .03); const r = rng(3); for (let i = 0; i < 16; i++) e.ball(.12, -.42 + r() * .84, .16 + r() * .14, -.2 + r() * .42, ['#ffd23f', '#ffdf6b', '#ffd23f', '#ff5d8f', '#38b6ff'][i % 5 === 4 ? 3 + (i % 2) : i % 3]); }, shape: () => slab(1.25, .9, .85) },
    banner('flag1', -2.1), banner('flag2', 2.1),
  ];

  const O = [-5.65, 5.65, -4.65, 4.65], IN = v => Math.abs(v[0]) < 3.7 && Math.abs(v[1]) < 2.6;
  const disc = (x, z, r) => [R(x - r, x + r, z - r * .45, z + r * .45), R(x - r * .72, x + r * .72, z - r * .72, z + r * .72), R(x - r * .45, x + r * .45, z - r, z + r)];
  G.HOUSES.castle = {
    id: 'castle', name: 'ปราสาท', key: 'house-building-castle', pieces: D,
    steps: [
      { k: 'dirt', by: 'dozer', say: 'ขึ้นรถสีน้ำเงิน ดันกองดินให้เรียบ' },
      { k: 'wall', at: 'wall', by: 'tractor', say: 'ขึ้นรถสีแดง ยกกำแพงหินมาตั้ง' },
      { k: 'tower', at: 'roof', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกหอคอยไปวางทั้งสี่มุม' },
      { k: 'brick', at: 'brick', own: 1, by: 'kid', say: 'เดินไปหยิบหิน มาวางบนกำแพง' },
      { k: 'door', at: 'glass', own: 1, by: 'kid', say: 'หยิบประตูปราสาทกับหน้าต่างมาใส่' },
      { k: 'keep', at: 'roof', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกหอสูงไปวางกลางปราสาท' },
      { k: 'cone', at: 'tile', own: 1, by: 'kid', say: 'เดินไปหยิบหลังคาแหลม มาใส่บนหอคอย' },
      { k: 'flag', at: 'wood', own: 1, by: 'kid', say: 'หยิบบัลลังก์ หีบสมบัติ กับธง มาแต่งปราสาท' }],
    mounds: [[-2.8, 2], [2.8, 1.9], [-2.6, -1.8], [2.8, -1.7]], dirt: [-5, 5, -4, 4.4], clear: [7, -6.6, 7], put: { crane: [4.6, 1.6], tractor: [4.6, 1.6] }, roofRack: R(-.5, 4.6, -14, -10.2),
    see: 1, // a wall right behind the child is left out instead of pushing the camera into the child
    rooms: [[-3.75, 3.75, -2.75, 2.75, Y, 1]],
    view: { d: 1.62, y: 4.4, eye: 8.6, ex: [39, 18, 4.7, 0], lawn: 1.12, kid: [-3.6, 7.6], end: [-3.4, 7.6] },
    base: () => { const g = new Geo(); g.box(9, .3, 7, 0, .15, 0, '#b9bcc2', .05); for (const [, x, z] of CORNERS) g.cyl(TR + .22, .3, x, .15, z, '#aeb2ba', 'y', TR + .22, 14); g.box(10.6, .1, 1.5, 0, .05, 5.0, '#c9b48c', .04).box(10.3, .04, 1.2, 0, .1, 5.0, '#5fc8ff', .02); for (const x of [-4, -2.6, 2.2, 3.7]) g.box(.7, .02, .08, x, .125, 4.9 + (x % 1) * .2, '#d8f4ff', .01); for (let i = 0; i < 6; i++) g.box(2.3, .12, .4, 0, .27, 3.7 + i * .42, i % 2 ? '#d79a55' : '#c98843', .03); return g.box(2.2, .16, .4, 0, .08, 6.2, '#c98843', .03).mesh(); },
    inside: () => { const g = new Geo(); g.box(1.2, .03, 2, 0, Y + .02, 1.75, '#e5383b', .01).box(.1, .035, 2, -.5, Y + .02, 1.75, GOLD, .01).box(.1, .035, 2, .5, Y + .02, 1.75, GOLD, .01); for (const x of [-2.9, 2.9]) g.box(.14, 1.2, .14, x, Y + .6, 2.35, '#6b4a2f', .03).ball(.17, x, Y + 1.32, 2.35, '#ff8c1a').ball(.11, x, Y + 1.48, 2.35, GOLD); g.cyl(.42, .8, -2.75, Y + .4, .3, '#c98843').cyl(.45, .08, -2.75, Y + .2, .3, '#5b616e').cyl(.45, .08, -2.75, Y + .62, .3, '#5b616e'); const q = new THREE.Group(); q.add(g.mesh()); return q; },
    rack(p, g) { const t = CORNERS.findIndex(c => c[0] === p.id), i = ['back', 'left', 'right', 'front'].indexOf(p.id); g.rotation.set(0, 0, 0); if (i >= 0) { g.scale.setScalar(.6); g.rotation.set(0, -Math.PI / 2, 0); g.position.set(11.6 + i * .5, 1.24, .4); } else if (t >= 0) { g.scale.setScalar(.42); g.position.set(.35 + t * 1.12, .25 + TW * .21, -11.2); } else if (p.id === 'keep') { g.scale.setScalar(.4); g.position.set(1.1, .25 + KH * .2, -12.9); } else { g.scale.setScalar(.45); g.position.set(3.1, .25, -12.9); } },
    ground: (x, z, y, { base }) => !base ? 0 : Math.abs(x) < 4.5 && Math.abs(z) < 3.5 ? Y : Math.abs(x) < 1.15 && z > 0 && z < 6 ? .33 : Math.abs(x) < 1.1 && z > 0 && z < 6.4 ? .16 : 0,
    solids(car, me, { done, base, inside }) {
      const a = [], q = (id, ...r) => { if (done.has(id)) a.push(...r); };
      if (car) { if (base) a.push(R(-5.1, 5.1, -4.1, 5.5)); return a; }
      q('back', R(-3.2, 3.2, -WZ - .25, -WZ + .25)); q('left', R(-WX - .25, -WX + .25, -2.2, 2.2)); q('right', R(WX - .25, WX + .25, -2.2, 2.2)); q('front', R(-3.2, -GW, WZ - .3, WZ + .3), R(GW, 3.2, WZ - .3, WZ + .3)); for (const [id, x, z] of CORNERS) q(id, ...disc(x, z, TR)); q('keep', ...disc(0, KZ, KR)); q('throne', R(-.6, .6, .25, 1.15)); q('chest', R(1.95, 3.1, -.1, .85));
      if (inside) a.push(R(-3.1, -2.35, -.05, .7)); return a;
    },
    way(round, a, b, car, { done, base }) {
      if (car) return base ? round(a, b, [-6.95, 6.95, -6.7, 7]) : [a, b]; if (!done.has('back')) return [a, b];
      const i = IN(a), o = IN(b), gap = Math.abs(a[0]) < .6 && a[1] > 1.9 && a[1] < 5.3; if (i && o) return [a, b];
      if (o) return gap ? [a, [0, 2], b] : [...round(a, [0, 5.3], O), [0, 2], b]; if (i || gap && Math.abs(a[1]) < 4.6) return [a, ...(gap ? [] : [[0, 2]]), ...round([0, 5.3], b, O)]; return round(a, b, O);
    },
  };
}
