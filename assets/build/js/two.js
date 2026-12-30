// The house with two floors: a room below, stairs up the left side to a balcony, a room above.
{
  const { TRIM, WOOD, WOOD2, holeShape, slab } = G.kit, R = G.rect, LOW = '#fff3da', SKY = '#7cc4f5', BLUE = '#3f63c9', RED = '#e8503a', SUN = '#ffb52e', RAW = '#efe4cf';
  const F = 3.3, TOP = 6, H = 2.7, SL = Math.atan(2.2 / 3.6), RIDGE = 3 * Math.tan(SL), SLEN = Math.hypot(3.6, 2.2);
  const SX = -4.95, Z0 = -1.6, Z1 = 3, RUN = Z1 - Z0, SA = Math.atan(F / RUN), climb = z => F * (z - Z0) / RUN; // the stairs, up towards the front
  const BX = -5.65, BR = .15, BZ = 4.8; // balcony: from the stairs to the middle of the house

  const planks = (g, len, holes = []) => { for (let r = 0; r < 9; r++) { let x = -len / 2; const cuts = holes.filter(h => r >= h[2] && r < h[3]).sort((a, b) => a[0] - b[0]); for (const c of [...cuts, [len / 2, len / 2]]) { if (c[0] - x > .01) g.box(c[0] - x, .296, .3, (x + c[0]) / 2, -H / 2 + .15 + r * .3, 0, r % 2 ? '#ffffff' : '#f5f5f5', .05); x = c[1]; } } };
  const post = (g, x) => g.box(.42, H + .02, .42, x, 0, 0, TRIM, .06);
  const cut = (w, holes) => holeShape(w, H, holes.map(([a, b, r0, r1]) => [a, b, Math.max(-H / 2 + .01, -H / 2 + r0 * .3), -H / 2 + r1 * .3]));
  const frame = (g, w, h, c) => g.box(w + .16, .14, .44, 0, h / 2, 0, c, .04).box(w + .3, .14, .54, 0, -h / 2, .04, c, .04).box(.14, h, .44, -w / 2, 0, 0, c, .04).box(.14, h, .44, w / 2, 0, 0, c, .04).box(.08, h, .16, 0, 0, 0, c, .03).box(w, .08, .16, 0, 0, 0, c, .03);
  const plain = w => ({ paint: 1, raw: RAW, ex: '#ffffff', pane: [w - .1, 1.1], parts(p) { frame(p, w, 1.2, '#ffffff'); }, shape: () => slab(w, 1.2, .3) });
  const shut = { paint: 1, raw: RAW, ex: SUN, pane: [1.5, 1.1], parts(p, e) { frame(e, 1.6, 1.2, TRIM); for (const s of [-1, 1]) { p.box(.56, 1.4, .1, s * 1.17, 0, .2, '#f2f2f2', .04); for (let i = 0; i < 4; i++) p.box(.4, .2, .06, s * 1.17, -.47 + i * .31, .26, '#ffffff', .03); } }, shape: () => slab(1.6, 1.2, .3) };
  const F1 = [[-2.6, -1.2, 0, 7], [.7, 2.9, 3, 7]], R1 = [[-1, 1, 3, 7]], F2 = [[-2.7, -.9, 0, 7], [1, 2.6, 3, 7]], R2 = [[-.8, .8, 3, 7]];
  // the four walls of one floor
  const walls = (n, step, col, y, f, r, up) => [
    { id: 'back' + n, step, at: [0, y, -2.85], ry: Math.PI, stand: up ? [0, -6.6] : [0, -6.4], paint: 1, raw: RAW, ex: col, parts(p, e) { planks(p, 7.9); post(e, -3.85); post(e, 3.85); }, shape: () => slab(8, H, .3) },
    { id: 'left' + n, step, at: [-3.85, y, 0], ry: -Math.PI / 2, stand: up ? [-5.6, -6.2] : [-7.2, 0], paint: 1, raw: RAW, ex: col, parts(p) { planks(p, 5.4); }, shape: () => slab(5.4, H, .3) },
    { id: 'right' + n, step, at: [3.85, y, 0], ry: Math.PI / 2, stand: [7.4, 0], paint: 1, raw: RAW, ex: col, parts(p) { planks(p, 5.4, r); }, shape: () => cut(5.4, r) },
    { id: 'front' + n, step, at: [0, y, 2.85], ry: 0, stand: up ? [3.4, 7] : [0, 6.9], paint: 1, raw: RAW, ex: col, parts(p, e) { planks(p, 7.9, f); post(e, -3.85); post(e, 3.85); }, shape: () => cut(8, f) }];
  const bar = (g, a, b) => { const x = a[0] === b[0], len = x ? Math.abs(b[1] - a[1]) : Math.abs(b[0] - a[0]), n = Math.round(len / .36), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, w = (l, h, d, q, y, c) => g.box(x ? d : l, h, x ? l : d, mx + (x ? 0 : q), y - .45, mz + (x ? q : 0), c, .035); w(len + .1, .12, .16, 0, .9, '#ffffff'); w(len, .1, .12, 0, .12, '#ffffff'); for (let i = 0; i <= n; i++) w(.1, .9, .1, -len / 2 + i * len / n, .45, '#f0f0f0'); };
  const low = (pts) => { const g = new THREE.BufferGeometry(), a = []; for (const [x0, z0, x1, z1] of pts) a.push(slab(x1 - x0, .95, z1 - z0).toNonIndexed().translate((x0 + x1) / 2, 0, (z0 + z1) / 2).attributes.position.array); const n = a.reduce((s, q) => s + q.length, 0), v = new Float32Array(n); let i = 0; for (const q of a) { v.set(q, i); i += q.length; } g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
  Object.assign(G.kit, { bar, low, frame });
  const FX = (BX + 4.3) / 2, FZ = (BZ - 3.3) / 2; // middle of the upper floor piece

  const D = [
    ...walls(1, 1, LOW, .3 + H / 2, F1, R1),
    { id: 'posts', step: 1, at: [-2.75, 1.52, 4.6], ry: 0, stand: [-2.75, 7.8], paint: 1, raw: RAW, ex: '#ffffff', parts(p) { for (const x of [-2.75, 0, 2.75]) p.box(.3, 2.9, .3, x, 0, 0, '#ffffff', .05); p.box(5.8, .24, .26, 0, 1.33, 0, '#f0f0f0', .05); }, shape: () => holeShape(5.8, 2.9, [[-2.6, -.15, -1.44, 1.2], [.15, 2.6, -1.44, 1.2]]) },
    { id: 'door1', step: 2, at: [-1.9, .3 + 1.03, 2.85], ry: 0, stand: [-1.9, 5.3], paint: 1, raw: RAW, ex: RED, door: 1, parts(p, e) { p.box(1.2, 2, .14, 0, 0, 0, '#f4f4f4', .03); for (const x of [-.29, .29]) for (const y of [-.5, .45]) p.box(.42, .74, .2, x, y, 0, '#ffffff', .04); p.ball(.075, .46, -.05, .16, '#ffd23f').ball(.075, .46, -.05, -.16, '#ffd23f'); e.box(.14, 2.06, .46, -.68, 0, 0, TRIM, .04).box(.14, 2.06, .46, .68, 0, 0, TRIM, .04).box(1.6, .17, .48, 0, 1.08, 0, TRIM, .04); }, shape: () => slab(1.4, 2.06, .3) },
    { ...plain(2.2), id: 'win1', step: 2, at: [1.8, 1.8, 2.85], ry: 0, stand: [1.8, 5] },
    { ...plain(2), id: 'win2', step: 2, at: [3.85, 1.8, 0], ry: Math.PI / 2, stand: [5.9, 0] },
    { id: 'floor', step: 3, at: [FX, F - .15, FZ], ry: 0, stand: [7.6, 0], parts(p, e) { for (let i = 0; i < 13; i++) e.box(i < 10 ? 8.6 : BR - BX, .3, .62, (i < 10 ? 0 : (BX + BR) / 2) - FX, 0, -3 + i * .625 - FZ, i % 2 ? WOOD : WOOD2, .03); e.box(8.7, .2, .14, -FX, -.02, 3.28 - FZ, TRIM, .03); },
      shape: () => { const q = [[-4.3, -3.3], [4.3, -3.3], [4.3, 3.2], [BR, 3.2], [BR, BZ], [BX, BZ], [BX, 3.2], [-4.3, 3.2]].map(([x, z]) => new THREE.Vector2(x - FX, FZ - z)), g = new THREE.ExtrudeGeometry(new THREE.Shape(q), { depth: .3, bevelEnabled: false }); g.translate(0, 0, -.15); g.rotateX(-Math.PI / 2); return g; } },
    { id: 'stairs', step: 4, at: [SX, F / 2, (Z0 + Z1) / 2], ry: Math.PI, stand: [SX - .6, -3], paint: 1, raw: RAW, ex: WOOD, parts(p, e) {
      for (let i = 0; i < 11; i++) p.box(1.24, .12, .46, 0, F / 2 - .06 - i * .3, -RUN / 2 + .1 + i * RUN / 11, i % 2 ? '#ffffff' : '#ededed', .03);
      for (const s of [-1, 1]) p.raw(pose(rbox(.12, .28, Math.hypot(RUN, F) - .1, .04), s * .64, -.16, 0, SA), '#d2d2d2');
      for (let i = 0; i < 6; i++) p.box(.1, .9, .1, .64, F / 2 + .32 - .3 - i * .6, -RUN / 2 + .3 + i * RUN / 5.5, '#f0f0f0', .03); p.raw(pose(rbox(.14, .12, Math.hypot(RUN, F) - .2, .04), .64, .78, 0, SA), '#ffffff'); },
      shape: () => pose(slab(1.4, .34, Math.hypot(RUN, F)), 0, 0, 0, SA) },
    { id: 'rail1', step: 4, after: 'stairs', up: F, at: [(BX + -2.8) / 2, F + .45, 4.2], ry: 0, stand: [-4, 3.8], paint: 1, raw: RAW, ex: '#ffffff', zone: [BX, -2.8, 4.6, 4.8], parts(p) { bar(p, [-1.42, .52], [1.3, .52]); bar(p, [-1.42, .52], [-1.42, -1.1]); }, shape: () => low([[-1.5, .42, 1.4, .62], [-1.5, -1.1, -1.32, .42]]) },
    { id: 'rail2', step: 4, after: 'stairs', up: F, at: [(BR - 2.7) / 2, F + .45, 4.2], ry: 0, stand: [-1.3, 3.8], paint: 1, raw: RAW, ex: '#ffffff', zone: [-2.7, BR, 4.6, 4.8], parts(p) { bar(p, [-1.3, .52], [1.36, .52]); bar(p, [1.36, .52], [1.36, -1.1]); }, shape: () => low([[-1.4, .42, 1.44, .62], [1.26, -1.1, 1.44, .42]]) },
    ...walls(2, 5, SKY, F + H / 2, F2, R2, 1),
    { id: 'door2', step: 6, up: F, at: [-1.8, F + 1.03, 2.85], ry: 0, stand: [-1.8, 4], paint: 1, raw: RAW, ex: '#ffffff', door: 1, hw: .8, pane: [1.3, 1.1, .32], parts(p, e) { p.box(1.6, .66, .14, 0, -.67, 0, '#f4f4f4', .04).box(1.6, .2, .14, 0, .9, 0, '#f4f4f4', .04).box(.18, 1.4, .14, -.71, .2, 0, '#f4f4f4', .04).box(.18, 1.4, .14, .71, .2, 0, '#f4f4f4', .04).box(.1, 1.3, .12, 0, .25, 0, '#f4f4f4', .03).box(1.2, .4, .2, 0, -.67, 0, '#ffffff', .04).ball(.08, .68, -.2, .16, '#ffd23f').ball(.08, .68, -.2, -.16, '#ffd23f'); e.box(.15, 2.06, .46, -.92, 0, 0, TRIM, .04).box(.15, 2.06, .46, .92, 0, 0, TRIM, .04).box(2.16, .17, .48, 0, 1.08, 0, TRIM, .04); }, shape: () => slab(1.8, 2.06, .3) },
    { ...shut, id: 'win3', step: 6, up: F, at: [1.8, F + 1.5, 2.85], ry: 0, stand: [-.5, 3.7] },
    { ...shut, id: 'win4', step: 6, up: F, at: [3.85, F + 1.5, 0], ry: Math.PI / 2, stand: [2.5, 0] },
    { id: 'roof', step: 7, at: [0, TOP, 0], ry: 0, stand: [7.6, 1.4], paint: 1, raw: RAW, ex: SKY, parts(p, e) {
      for (const s of [-1, 1]) { const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-3, 0), new THREE.Vector2(3, 0), new THREE.Vector2(0, RIDGE - .02)]), { depth: .3, bevelEnabled: false }); g.translate(0, 0, -.15); g.rotateY(Math.PI / 2); g.translate(s * 3.85, 0, 0); p.raw(g, '#ffffff', .02); e.box(.36, .7, .7, s * 3.85, .72, 0, TRIM, .04).box(.42, .5, .5, s * 3.85, .72, 0, '#8fd8ff', .03).box(.44, .5, .07, s * 3.85, .72, 0, TRIM, .02).box(.44, .07, .5, s * 3.85, .72, 0, TRIM, .02);
        for (let i = 0; i < 5; i++) e.raw(pose(rbox(9.2, .14, SLEN / 5 - .02, .03), 0, RIDGE + .06 - (i + .5) / 5 * 2.2, s * (i + .5) / 5 * 3.6, s * SL), i % 2 ? WOOD : WOOD2); } e.box(9.3, .2, .3, 0, RIDGE + .1, 0, WOOD2, .05); },
      shape: () => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-3.6, -.3), new THREE.Vector2(3.6, -.3), new THREE.Vector2(0, RIDGE + .1)]), { depth: 9.2, bevelEnabled: false }); g.translate(0, 0, -4.6); g.rotateY(Math.PI / 2); return g; } },
    { id: 'tiles', step: 7, at: [0, TOP + .02, 0], ry: 0, stand: [7.6, 1.4], paint: 1, raw: '#c9b8a4', ex: BLUE, parts(p, e) {
      const n = 11, m = 6, w = 9.3 / n, d = SLEN / m, r = rng(9); for (const s of [-1, 1]) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const t = (j + .5) / m, c = r(); p.raw(pose(rbox(w - .03, .15, d + .14, .06), (i + .5) * w - 4.65, RIDGE + .24 - t * 2.2 + .03 * (i % 2), s * t * 3.64, s * (SL + .07)), c < .3 ? '#ffffff' : c < .5 ? '#ececec' : '#dedede'); }
      p.box(9.4, .22, .46, 0, RIDGE + .32, 0, '#e4e4e4', .08); G.kit.stack(e, 2.4, .9, -1.3, 9); }, shape: () => { const t = [new THREE.Vector2(-3.7, -.34), new THREE.Vector2(0, RIDGE + .14), new THREE.Vector2(3.7, -.34), new THREE.Vector2(3.7, 0), new THREE.Vector2(0, RIDGE + .44), new THREE.Vector2(-3.7, 0)], g = new THREE.ExtrudeGeometry(new THREE.Shape(t), { depth: 9.4, bevelEnabled: false }); g.translate(0, 0, -4.7); g.rotateY(Math.PI / 2); return g; } },
  ];

  const room = (x0, x1, z0, z1, d) => [[x0, x1, z0, z0 + .32], [x0, x0 + .32, z0, z1], [x1 - .32, x1, z0, z1], [x0, d[0], z1 - .32, z1], [d[1], x1, z1 - .32, z1]].map(q => R(...q));
  const DOOR1 = -1.9, DOOR2 = -1.8;
  G.HOUSES.two = {
    id: 'two', name: 'บ้านสองชั้น', key: 'house-building-two', pieces: D,
    steps: [
      { k: 'dirt', by: 'dozer', say: 'ขึ้นรถสีน้ำเงิน ดันกองดินให้เรียบ' },
      { k: 'wall', at: 'door', by: 'tractor', say: 'ขึ้นรถสีแดง ยกผนังชั้นล่างมาตั้ง' },
      { k: 'door', at: 'brick', own: 1, by: 'kid', say: 'เดินไปหยิบประตูหน้าต่าง มาใส่ชั้นล่าง' },
      { k: 'floor', at: 'roof', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกพื้นชั้นสองไปวาง' },
      { k: 'stair', at: 'wood', by: 'kid', say: 'เดินไปหยิบไม้ มาทำบันไดกับราวระเบียง' },
      { k: 'wall', at: 'wall', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกผนังชั้นบนขึ้นไปตั้ง' },
      { k: 'door', at: 'glass', own: 1, by: 'kid', say: 'หยิบประตูหน้าต่าง เดินขึ้นไปใส่ชั้นบน' },
      { k: 'roof', at: 'roof', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกหลังคาไปวางบนบ้าน' }],
    mounds: [[-2.3, 1.7], [2.2, 1.5], [-2, -1.7], [2.4, -1.6]], dirt: [-4.6, 4.6, -3.8, 4.6], clear: [7, -6.4, 7.4], put: { crane: [4.6, 1.6], tractor: [4.6, 1.6] }, roofRack: R(-.7, 4.7, -14.2, -9.8),
    rooms: [[-3.8, 3.8, -2.8, 2.8, .3], [-3.8, 3.8, -2.8, 2.8, F], [BX, BR, 2.8, BZ, F, 1]],
    view: { d: 1.4, y: 3.9, eye: 7.6, ex: [36, 16, 4, .4], kid: [-3.6, 7.4], end: [-3, 7.6] },
    base: () => { const g = new Geo(); g.box(8.7, .3, 6.7, 0, .15, 0, '#b9bcc2', .06); for (let i = 0; i < 9; i++) g.box(7.5, .06, .58, 0, .31, -2.42 + i * .605, i % 2 ? WOOD : WOOD2, .02); for (const x of [-5.5, -2.75, 0]) g.box(.6, .16, .6, x, .08, 4.6, '#b9bcc2', .05); return g.box(2.2, .24, 1, DOOR1, .12, 3.8, '#d2643f', .04).box(1.7, .06, 1.5, SX, .04, -2.4, '#efe3c6', .02).mesh(); },
    inside: () => {
      const a = new Geo(), b = new Geo(), y = F; // below: a sofa and a table; above: a bed
      a.box(3, .03, 2, .6, .36, -.4, '#9be08a', .01).box(2.6, .03, 1.6, .6, .375, -.4, '#f4ffe6', .01).box(1.3, .1, .8, .6, .86, -.3, WOOD2, .04); for (const x of [.1, 1.1]) for (const z of [-.58, -.02]) a.box(.1, .5, .1, x, .6, z, '#a86f35', .02); a.ball(.13, .5, 1.02, -.3, '#e5383b').ball(.13, .78, 1.02, -.36, '#ffd23f');
      a.box(2.6, .5, 1, .8, .62, -2.15, '#ff8c5a', .1).box(2.6, .7, .3, .8, 1.1, -2.5, '#ff7a42', .1).box(.3, .5, 1, -.5, 1, -2.15, '#ff7a42', .1).box(.3, .5, 1, 2.1, 1, -2.15, '#ff7a42', .1).box(.9, 1.6, .5, -3.2, 1.14, -2.4, WOOD, .05).box(.7, .5, .3, -3.2, 1.5, -2.2, '#5fb4ff', .04);
      b.box(2.4, .03, 1.8, -1.6, y + .03, -.4, '#b07cff', .01).box(2, .03, 1.4, -1.6, y + .045, -.4, '#f1e6ff', .01).box(2.2, .4, 1.3, 2.4, y + .3, -1.9, '#ffffff', .08).box(2.1, .2, 1.24, 2.4, y + .56, -1.9, '#ff6fa8', .08).box(.5, .18, .9, 3.2, y + .7, -1.9, '#ffffff', .08).box(.14, 1.1, 1.36, 3.55, y + .6, -1.9, WOOD2, .05).box(1.3, 1, .5, -2.6, y + .52, -2.4, SUN, .05).ball(.24, -2.8, y + 1.24, -2.4, '#e5383b').box(.34, .5, .1, -2.2, y + 1.28, -2.4, '#4cb944', .04);
      const g = new THREE.Group(), u = b.mesh(); u.userData.y = F; g.add(a.mesh(), u); return g;
    },
    rack(p, g) { const i = ['back', 'left', 'right', 'front', 'post'].findIndex(q => p.id.startsWith(q)); g.rotation.set(0, -Math.PI / 2, 0); g.scale.setScalar(.6); if (p.step === 1) g.position.set(11.65 + i * .55, p.id === 'posts' ? 1.19 : 1.13, -6); else if (p.step === 5) g.position.set(11.6 + i * .5, 1.13, .4); else { g.scale.setScalar(.5); g.rotation.set(0, 0, 0); g.position.set(2, p.id === 'floor' ? .57 : 1, -12); } },
    // roof and tiles wait on top of the floor piece and come down when it has gone
    taken(p, big) { if (big.floor && !(p && p.id === 'floor')) return; for (const id of ['roof', 'tiles']) { const r = big[id]; if (!r || p && p.id === id || r.position.y < .9) continue; G.tween(.5, t => { if (Math.abs(r.position.x - 2) < .01) r.position.y = 1 - .28 * ease(t); }); } },
    ground(x, z, y, { done, base }) {
      let h = 0; if (base && Math.abs(x) < 4.35 && Math.abs(z) < 3.35) h = Math.abs(x) < 3.75 && Math.abs(z) < 2.72 ? .34 : .3; else if (base && Math.abs(x - DOOR1) < 1.1 && z > 3.3 && z < 4.3) h = .24;
      if (done.has('floor') && y > F - .6 && (Math.abs(x) < 4.32 && Math.abs(z) < 3.32 || x > BX && x < BR && z > 2.95 && z < BZ)) h = F;
      if (done.has('stairs') && Math.abs(x - SX) < .7 && z > Z0 && z < Z1 + .1) { const s = Math.min(F, climb(z)); if (s < y + .6) h = Math.max(h, s); } return h;
    },
    solids(car, me, { done, base, inside }) {
      const a = [], q = (id, r) => { if (done.has(id)) a.push(r); };
      if (car) { if (base) a.push(R(-4.4, 4.4, -3.4, 3.4), R(-3.1, -.7, 3.2, 4.4)); if (done.has('floor') || done.has('posts')) a.push(R(-5.75, .25, 3, 4.9)); if (done.has('stairs')) a.push(R(-5.75, -4.2, -1.8, 3.1)); return a; }
      const up = me.y > F - 1, n = up ? 2 : 1, [b, l, r, f1, f2] = room(-4.02, 4.02, -3.02, 3.02, up ? [-2.62, -.98] : [-2.56, -1.24]); q('back' + n, b); q('left' + n, l); q('right' + n, r); q('front' + n, f1); q('front' + n, f2);
      if (up) { q('rail1', R(BX - .1, -2.7, 4.62, 4.82)); q('rail1', R(BX - .1, BX + .12, 3.1, 4.8)); q('rail2', R(-2.8, .25, 4.62, 4.82)); q('rail2', R(.02, .25, 3.02, 4.8)); if (inside) a.push(R(1.3, 3.6, -2.6, -1.25), R(-3.3, -1.95, -2.7, -2.15)); }
      else { if (done.has('posts')) for (const x of [-5.5, -2.75, 0]) a.push(R(x - .15, x + .15, 4.45, 4.75)); if (inside) a.push(R(-.05, 1.25, -.7, .1), R(-.65, 2.25, -2.7, -1.65), R(-3.7, -2.7, -2.7, -2.1)); const z = Z0 + (me.y + .6) / F * RUN; if (done.has('stairs') && z < Z1 - .1) a.push(R(SX - .7, SX + .62, z, Z1)); }
      return a;
    },
    way(round, a, b, car, { done, base, y, up }) {
      const st = done.has('stairs'); if (car) return base ? round(a, b, [st || done.has('posts') ? -8.2 : -6.9, 6.9, -5.9, (done.has('posts') ? 4.9 : 4.4) + 2.5]) : [a, b];
      const gate = (p, q, dx, on) => { const i = v => Math.abs(v[0]) < 3.9 && Math.abs(v[1]) < 2.85, pi = i(p), qi = i(q); if (!on || pi === qi) return null; const [near, far] = pi ? [1.9, 3.75] : [3.75, 1.9], gap = Math.abs(p[0] - dx) < .45 && p[1] > 1.85 && p[1] < 3.8; return gap ? [p, [dx, far]] : [p, [dx, near], [dx, far]]; };
      const low = (p, q) => { const g = gate(p, q, DOOR1, done.has('front1')), r = st ? [-6.1, 4.7, -3.8, 5.2] : [-4.7, 4.7, -3.7, done.has('posts') ? 5.2 : 4.6]; if (!g) return done.has('back1') ? round(p, q, r) : [p, q]; const s = Math.abs(p[0]) < 3.9 && Math.abs(p[1]) < 2.85; return s ? [...g, ...round([DOOR1, 5.2], q, r)] : [...round(p, [DOOR1, 5.2], r), [DOOR1, 1.9], q]; };
      if (!st) return low(a, b);
      const foot = [SX, Z0 - .4], by = [-6.2, Z0 - .5], top = [SX, Z1 + .55], on = Math.abs(a[0] - SX) < .75 && a[1] > Z0 - .7 && a[1] < Z1 + .3 && Math.abs(y - Math.min(F, Math.max(0, climb(a[1])))) < .7, high = !on && y > F - 1;
      const loft = (p, q) => { const g = gate(p, q, DOOR2, done.has('front2')); return g ? [...g, q] : [p, q]; };
      if (up) return high ? loft(a, b) : [...(on || a[0] > -6.3 && a[0] < -4.2 && a[1] > -3.7 && a[1] < Z0 ? [a] : low(a, by)), foot, ...loft(top, b)].filter((q, i, l) => !(on && q === foot));
      return high ? [...loft(a, top), foot, ...low(by, b)] : on ? [a, foot, ...low(by, b)] : low(a, b);
    },
  };
}
