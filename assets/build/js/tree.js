// The tree house: a big tree that was always there, a deck on posts, a cabin, a swing and a slide you can go down.
{
  const { TRIM, WOOD, WOOD2, holeShape, slab, bar, low, frame } = G.kit, R = G.rect, DARK = '#7d4320', SUN = '#ffb648', GREEN = '#36a86b', RAW = '#efe4cf';
  const Y = 3, H = 2.4, ROWS = 8, HZ = .4; // deck height, cabin wall height, cabin middle
  const SX = -1.6, Z0 = 7.3, Z1 = 4.3, RUN = Z0 - Z1, SA = Math.atan(Y / RUN), climb = z => Y * (Z0 - z) / RUN; // stairs, straight up from the path
  const LX = 4, LEND = 8, LZ = 3.2, slope = x => x < LEND ? Y + .08 - 2.62 * (x - LX) / (LEND - LX) : .46; // the slide
  const RISE = 1.5, HALF = 1.8, OVER = 2.25, SL = Math.atan(RISE / HALF), DROP = OVER * RISE / HALF, SLEN = Math.hypot(OVER, DROP);

  const planks = (g, len, holes = []) => { for (let r = 0; r < ROWS; r++) { let x = -len / 2; const cuts = holes.filter(h => r >= h[2] && r < h[3]).sort((a, b) => a[0] - b[0]); for (const c of [...cuts, [len / 2, len / 2]]) { if (c[0] - x > .01) g.box(c[0] - x, .296, .3, (x + c[0]) / 2, -H / 2 + .15 + r * .3, 0, r % 2 ? '#ffffff' : '#f3f3f3', .05); x = c[1]; } } };
  const post = (g, x) => g.box(.36, H + .02, .4, x, 0, 0, DARK, .06), cut = (w, holes) => holeShape(w, H, holes.map(([a, b, r0, r1]) => [a, b, Math.max(-H / 2 + .01, -H / 2 + r0 * .3), -H / 2 + r1 * .3]));
  const FRONT = [[-1.9, -.5, 0, 7], [.5, 1.9, 3, 6]], SIDE = [[-.7, .7, 3, 6]], win = { paint: 1, raw: RAW, ex: '#ffffff', pane: [1.3, .8], parts(p) { frame(p, 1.4, .9, '#ffffff'); }, shape: () => slab(1.4, .9, .3) };
  const legs = z => ({ paint: 1, raw: RAW, ex: '#b5793f', parts(p) { for (const x of [-3.7, 3.7]) { p.box(.38, 2.7, .38, x, 0, 0, '#ffffff', .06); p.raw(pose(rbox(.22, 1.3, .24, .05), x - Math.sign(x) * .5, .85, 0, 0, 0, Math.sign(x) * .78), '#e6e6e6'); } p.box(7.8, .26, .3, 0, 1.22, 0, '#f0f0f0', .05); }, shape: () => holeShape(7.8, 2.7, [[-3.5, 3.5, -1.34, 1.08]]) });

  const D = [
    { ...legs(), id: 'legs1', step: 1, at: [0, 1.36, 4], ry: 0, stand: [7.4, 4] },
    { ...legs(), id: 'legs2', step: 1, at: [0, 1.36, -1.4], ry: 0, stand: [7.4, -1.4] },
    { id: 'deck', step: 2, at: [0, Y - .15, 1.3], ry: 0, stand: [7.4, 1], paint: 1, raw: '#d9b483', ex: WOOD, parts(p) { for (let i = 0; i < 13; i++) p.box(.6, .3, 6, -3.7 + i * .6167, 0, 0, i % 2 ? '#ffffff' : '#e9e9e9', .03); }, shape: () => slab(8, .3, 6) },
    { id: 'stairs', step: 3, at: [SX, Y / 2, (Z0 + Z1) / 2], ry: 0, stand: [SX, 8.4], paint: 1, raw: RAW, ex: WOOD, parts(p) { for (let i = 0; i < 10; i++) p.box(1.3, .12, .42, 0, Y / 2 - .06 - i * .3, -RUN / 2 + .1 + i * RUN / 10, i % 2 ? '#ffffff' : '#ededed', .03); for (const s of [-1, 1]) { p.raw(pose(rbox(.12, .28, Math.hypot(RUN, Y) - .1, .04), s * .67, -.16, 0, SA), '#d2d2d2'); p.raw(pose(rbox(.12, .12, Math.hypot(RUN, Y) - .2, .04), s * .67, .78, 0, SA), '#ffffff'); for (let i = 0; i < 4; i++) p.box(.1, .9, .1, s * .67, Y / 2 - .1 - i * .8, -RUN / 2 + .4 + i * .8, '#f0f0f0', .03); } }, shape: () => pose(slab(1.46, .34, Math.hypot(RUN, Y)), 0, 0, 0, SA) },
    { id: 'rail1', step: 3, after: 'stairs', up: Y, at: [-3.1, Y + .45, 1.25], ry: 0, stand: [-3, 3.3], paint: 1, raw: RAW, ex: '#b5793f', zone: [-3.9, -2.4, 4, 4.2], parts(p) { bar(p, [-.8, 2.85], [.75, 2.85]); bar(p, [-.8, 2.85], [-.8, -2.85]); bar(p, [-.8, -2.85], [.4, -2.85]); }, shape: () => low([[-.9, 2.75, .8, 2.95], [-.9, -2.75, -.7, 2.75], [-.9, -2.95, .4, -2.75]]) },
    { id: 'rail2', step: 3, after: 'stairs', up: Y, at: [1.5, Y + .45, 1.25], ry: 0, stand: [1, 3.3], paint: 1, raw: RAW, ex: '#b5793f', zone: [-.8, 3.9, 4, 4.2], parts(p) { bar(p, [-2.35, 2.85], [2.4, 2.85]); bar(p, [2.4, 1.15], [2.4, -2.85]); bar(p, [1.2, -2.85], [2.4, -2.85]); }, shape: () => low([[-2.4, 2.75, 2.5, 2.95], [2.3, -2.75, 2.5, 1.2], [1.2, -2.95, 2.5, -2.75]]) },
    { id: 'back', step: 4, at: [0, Y + H / 2, HZ - HALF + .15], ry: Math.PI, stand: [0, -7.2], paint: 1, raw: RAW, ex: SUN, parts(p, e) { planks(p, 5.1); post(e, -2.45); post(e, 2.45); }, shape: () => slab(5.2, H, .3) },
    { id: 'left', step: 4, at: [-2.45, Y + H / 2, HZ], ry: -Math.PI / 2, stand: [-5.6, -6.8], paint: 1, raw: RAW, ex: SUN, parts(p) { planks(p, 3); }, shape: () => slab(3, H, .3) },
    { id: 'right', step: 4, at: [2.45, Y + H / 2, HZ], ry: Math.PI / 2, stand: [7.4, 0], paint: 1, raw: RAW, ex: SUN, parts(p) { planks(p, 3, SIDE); }, shape: () => cut(3, SIDE) },
    { id: 'front', step: 4, at: [0, Y + H / 2, HZ + HALF - .15], ry: 0, stand: [7.4, 3], paint: 1, raw: RAW, ex: SUN, parts(p, e) { planks(p, 5.1, FRONT); post(e, -2.45); post(e, 2.45); }, shape: () => cut(5.2, FRONT) },
    { id: 'door', step: 5, up: Y, at: [-1.2, Y + 1.03, HZ + HALF - .15], ry: 0, stand: [-1.2, 3.3], paint: 1, raw: RAW, ex: GREEN, door: 1, parts(p, e) { p.box(1.2, 2, .14, 0, 0, 0, '#f4f4f4', .03); for (const x of [-.4, 0, .4]) p.box(.34, 1.9, .2, x, 0, 0, '#ffffff', .04); p.ball(.075, .46, -.05, .16, '#ffd23f').ball(.075, .46, -.05, -.16, '#ffd23f'); e.box(.14, 2.06, .46, -.68, 0, 0, DARK, .04).box(.14, 2.06, .46, .68, 0, 0, DARK, .04).box(1.6, .17, .48, 0, 1.08, 0, DARK, .04); }, shape: () => slab(1.4, 2.06, .3) },
    { ...win, id: 'win1', step: 5, up: Y, at: [1.2, Y + 1.35, HZ + HALF - .15], ry: 0, stand: [1.2, 3.3] },
    { ...win, id: 'win2', step: 5, up: Y, at: [2.45, Y + 1.35, HZ], ry: Math.PI / 2, stand: [1.4, .5] },
    { id: 'roof', step: 6, at: [0, Y + H, HZ], ry: 0, stand: [7.4, 1], lift: 1.6, paint: 1, raw: RAW, ex: SUN, parts(p, e) { for (const s of [-1, 1]) { const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-HALF, 0), new THREE.Vector2(HALF, 0), new THREE.Vector2(0, RISE - .02)]), { depth: .3, bevelEnabled: false }); g.translate(0, 0, -.15); g.rotateY(Math.PI / 2); g.translate(s * 2.45, 0, 0); p.raw(g, '#ffffff', .02); for (let i = 0; i < 4; i++) e.raw(pose(rbox(6, .13, SLEN / 4 - .02, .03), 0, RISE + .06 - (i + .5) / 4 * DROP, s * (i + .5) / 4 * OVER, s * SL), i % 2 ? WOOD : WOOD2); } e.box(6.1, .18, .26, 0, RISE + .08, 0, WOOD2, .05); },
      shape: () => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-OVER, RISE - DROP), new THREE.Vector2(OVER, RISE - DROP), new THREE.Vector2(0, RISE + .1)]), { depth: 6, bevelEnabled: false }); g.translate(0, 0, -3); g.rotateY(Math.PI / 2); return g; } },
    { id: 'tiles', step: 6, at: [0, Y + H + .02, HZ], ry: 0, stand: [7.4, 1], lift: 1.6, paint: 1, raw: '#c9b8a4', ex: GREEN, parts(p) { const n = 8, m = 4, w = 6.1 / n, d = SLEN / m, r = rng(5); for (const s of [-1, 1]) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const t = (j + .5) / m, c = r(); p.raw(pose(rbox(w - .03, .14, d + .14, .06), (i + .5) * w - 3.05, RISE + .24 - t * DROP + .03 * (i % 2), s * t * (OVER + .04), s * (SL + .07)), c < .3 ? '#ffffff' : c < .5 ? '#ececec' : '#dedede'); } p.box(6.2, .2, .42, 0, RISE + .3, 0, '#e4e4e4', .08); },
      shape: () => { const B = RISE - DROP, t = [[-OVER - .1, B - .04], [0, RISE + .14], [OVER + .1, B - .04], [OVER + .1, B + .3], [0, RISE + .42], [-OVER - .1, B + .3]].map(q => new THREE.Vector2(...q)), g = new THREE.ExtrudeGeometry(new THREE.Shape(t), { depth: 6.2, bevelEnabled: false }); g.translate(0, 0, -3.1); g.rotateY(Math.PI / 2); return g; } },
    { id: 'swing', step: 7, at: [1.5, 1.7, 2.6], ry: 0, stand: [1.5, 7.4], paint: 1, raw: RAW, ex: '#2f86f0', parts(p, e) { p.box(1.2, .14, .46, 0, -.92, 0, '#ffffff', .05); for (const x of [-.48, .48]) e.box(.07, 1.9, .07, x, .04, 0, '#e9d8b0', .02); e.box(1.3, .14, .2, 0, .94, 0, DARK, .04); }, shape: () => holeShape(1.3, 2, [[-.42, .42, -.84, .86]]) },
    { id: 'slide', step: 7, at: [6.5, 1.65, LZ], ry: 0, stand: [8.4, -1], paint: 1, raw: RAW, ex: '#ff5d5d', parts(p) { const L = Math.hypot(4, 2.62), a = Math.atan2(2.62, 4), x = -.5, y = (Y + slope(7.99)) / 2 - 1.65; p.raw(pose(rbox(L + .06, .16, 1.3, .05), x, y - .04, 0, 0, 0, -a), '#ffffff'); for (const z of [-.7, .7]) { p.raw(pose(rbox(L + .06, .5, .14, .05), x, y + .13, z, 0, 0, -a), '#e2e2e2'); p.box(1.2, .46, .14, 2.05, -1.12, z, '#e2e2e2', .05).box(.2, 1.4, .16, -.3, -.98, z, '#d5d5d5', .04); } p.box(1.2, .16, 1.3, 2.05, -1.27, 0, '#ffffff', .05); for (const z of [-.5, .5]) p.box(.18, .3, .18, 2.3, -1.48, z, '#d5d5d5', .03); },
      shape: () => { const t = [[-2.5, 1.2], [1.5, -1.42], [2.65, -1.42], [2.65, -.9], [1.55, -.9], [-2.5, 1.75]].map(q => new THREE.Vector2(...q)), g = new THREE.ExtrudeGeometry(new THREE.Shape(t), { depth: 1.54, bevelEnabled: false }); g.translate(0, 0, -.77); return g; } },
  ];

  const DOOR = -1.2, IN = v => Math.abs(v[0]) < 2.4 && v[1] > -1.25 && v[1] < 2.05;
  G.HOUSES.tree = {
    id: 'tree', name: 'บ้านต้นไม้', key: 'house-building-tree', pieces: D,
    steps: [
      { k: 'dirt', by: 'dozer', say: 'ขึ้นรถสีน้ำเงิน ดันกองดินให้เรียบ' },
      { k: 'post', at: 'door', by: 'tractor', say: 'ขึ้นรถสีแดง ยกเสามาตั้งใต้ต้นไม้' },
      { k: 'floor', at: 'roof', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกพื้นไปวางบนเสา' },
      { k: 'stair', at: 'wood', by: 'kid', say: 'เดินไปหยิบไม้ มาทำบันไดกับราวกันตก' },
      { k: 'wall', at: 'wall', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกผนังขึ้นไปตั้งบนพื้น' },
      { k: 'door', at: 'glass', own: 1, by: 'kid', say: 'หยิบประตูหน้าต่าง เดินขึ้นไปใส่ข้างบน' },
      { k: 'roof', at: 'roof', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกหลังคาไปวางบนบ้าน' },
      { k: 'slide', at: 'door', by: 'tractor', say: 'ขึ้นรถสีแดง ยกชิงช้ากับสไลเดอร์มาติด' }],
    mounds: [[-2.8, 2.4], [2.6, 2.6], [-4, -1.4], [4, -1.2]], dirt: [-4.8, 4.8, -2.6, 4.6], clear: [7, -6.4, 7.4], put: { crane: [4.6, 1.6], tractor: [5, 1.6] }, roofRack: R(-.7, 4.7, -13.9, -10.1),
    rooms: [[-2.3, 2.3, -1.15, 2, Y], [-4, 4, -1.7, 4.3, Y, 1], [-3.9, 3.9, -1.6, 4.2, 0]],
    view: { d: 1.62, y: 4.9, z: -.6, eye: 8.4, ex: [44, 20, 5, -.4], lawn: 1.32, kid: [-3.8, 7.6], end: [-4, 7.8] },
    always: [R(-1, 1, -4.3, -2.3)],
    // the tree: trunk and leaves are two meshes, each can be left out when it is in front of the camera
    scene() {
      const a = new Geo(), l = new Geo(), G1 = ['#3fa94a', '#4fbb55', '#67cc63'], B = '#8d5c38', C = '#7d5030';
      a.cyl(1, 7.8, 0, 3.9, -3.3, B, 'y', .72, 9); for (let i = 0; i < 6; i++) { const q = i * 1.05 + .3; a.box(.6, .7, 1.5, Math.sin(q) * 1, .26, -3.3 + Math.cos(q) * 1, C, .2, .35, q); }
      a.box(.5, 3.2, .5, -1.7, 6.9, -3.5, B, .12, 0, 0, .8).box(.5, 3, .5, 1.7, 6.9, -3.6, B, .12, 0, 0, -.8).box(.4, 2, .4, 0, 6.8, -2.6, B, .1, .7).ball(.42, 0, 1.9, -2.5, '#5d3a22', 1, 1.2, .35);
      [[0, 9.7, -3.1, 5.4, 2.5, 0], [-3.3, 8.9, -3, 3.7, 2.2, 1], [3.3, 9, -3.2, 3.7, 2.2, 1], [-.2, 11.5, -3.1, 3.9, 1.8, 2], [-2.4, 10.8, -2.4, 2.7, 1.6, 2], [2.4, 10.7, -2.6, 2.8, 1.6, 1], [0, 8.4, -4.2, 4.8, 2, 0], [-.6, 9.4, -.9, 3, 1.5, 1], [1.9, 9.1, -1, 2.3, 1.3, 2]].forEach(([x, y, z, w, h, c], i) => l.box(w, h, w * .85, x, y, z, G1[c], .5, 0, i * .5));
      for (const [x, y, z] of [[-1.9, 9.6, .5], [2.9, 8.9, -.2], [.6, 10.4, -.4], [-4.4, 9, -1.2], [4.7, 9.6, -2]]) l.ball(.24, x, y, z, '#ff5d5d');
      const g = new THREE.Group(), t = a.mesh(), f = l.mesh(); t.userData.box = new THREE.Box3(new THREE.Vector3(-.95, 0, -4.2), new THREE.Vector3(.95, 7.8, -2.4)); f.userData.box = new THREE.Box3(new THREE.Vector3(-5.2, 7.5, -6), new THREE.Vector3(5.2, 12.4, .6)); f.userData.leaf = true; g.add(t, f); return g;
    },
    base: () => { const g = new Geo(); for (const x of [-3.7, 3.7]) for (const z of [4, -1.4]) g.box(.75, .16, .75, x, .08, z, '#b9bcc2', .05); return g.box(1.8, .06, 1.2, SX, .04, 7.8, '#efe3c6', .02).box(1.8, .08, 1.6, 9.6, .05, LZ, '#ffe3a0', .03).mesh(); },
    inside: () => { const b = new Geo(), y = Y; b.box(2.2, .03, 1.6, -.2, y + .02, .5, '#5fb4ff', .01).box(1.8, .03, 1.2, -.2, y + .035, .5, '#e3f2ff', .01).ball(.55, -1.65, y + .36, -.55, '#ff6fa8', 1, .75, 1).box(.95, .55, .6, 1.65, y + .28, -.75, '#c98843', .05).box(1, .16, .64, 1.65, y + .62, -.75, '#a86f35', .05).box(.16, .2, .06, 1.65, y + .48, -.43, '#ffd23f', .02).ball(.18, 1.45, y + .86, -.75, '#ffd23f').ball(.14, 1.85, y + .82, -.7, '#4cb944'); const g = new THREE.Group(), m = b.mesh(); m.userData.y = Y; g.add(m); return g; },
    rack(p, g) { const i = ['back', 'left', 'right', 'front'].indexOf(p.id); g.rotation.set(0, -Math.PI / 2, 0); g.scale.setScalar(.6); if (i >= 0) { g.scale.setScalar(.8); g.position.set(11.6 + i * .5, 1.27, .4); } else if (p.step === 1) { g.scale.setScalar(.36); g.position.set(p.id === 'legs1' ? 11.6 : 12.1, .79, -6); } else if (p.id === 'swing') g.position.set(12.7, .92, -6); else if (p.id === 'slide') { g.scale.setScalar(.5); g.position.set(13.5, 1.1, -5.95); } else { g.scale.setScalar(p.id === 'deck' ? .55 : .7); g.rotation.set(0, 0, 0); g.position.set(2, p.id === 'deck' ? .4 : 1, -12); } },
    taken(p, big) { if (big.deck && !(p && p.id === 'deck')) return; for (const id of ['roof', 'tiles']) { const r = big[id]; if (!r || p && p.id === id || r.position.y < .9) continue; G.tween(.5, t => { if (Math.abs(r.position.x - 2) < .01) r.position.y = 1 - .2 * ease(t); }); } },
    // going down the slide: speed along x while standing on it
    slip(me, { done }) { return done.has('slide') && me.x > LX - .1 && me.x < 8.7 && Math.abs(me.z - LZ) < .75 && Math.abs(me.y - slope(me.x)) < .5 ? { vx: 5.6, z: LZ } : null; },
    ground(x, z, y, { done, base }) {
      let h = 0; if (base) for (const a of [-3.7, 3.7]) for (const b of [4, -1.4]) if (Math.abs(x - a) < .37 && Math.abs(z - b) < .37) h = .16;
      if (done.has('deck') && y > Y - .6 && Math.abs(x) < 4 && z > -1.7 && z < 4.3) h = Y;
      if (done.has('stairs') && Math.abs(x - SX) < .72 && z < Z0 && z > Z1 - .1) { const s = Math.min(Y, climb(z)); if (s < y + .6) h = Math.max(h, s); }
      if (done.has('slide') && x > LX - .05 && x < 9.1 && Math.abs(z - LZ) < .75) { const s = slope(x); if (s < y + .6) h = Math.max(h, s); } return h;
    },
    solids(car, me, { done, base, inside }) {
      const a = [], q = (id, r) => { if (done.has(id)) a.push(r); };
      if (car) { if (base) a.push(R(-4.1, 4.1, -1.9, 4.4)); if (done.has('stairs')) a.push(R(SX - .75, SX + .75, 4, 7.4)); q('slide', R(4, 9.2, 2.4, 4)); return a; }
      if (me.y > Y - 1) {
        q('back', R(-2.6, 2.6, -1.4, -1.1)); q('left', R(-2.6, -2.3, -1.4, 2.2)); q('right', R(2.3, 2.6, -1.4, 2.2)); q('front', R(-2.6, -1.86, 1.9, 2.2)); q('front', R(-.54, 2.6, 1.9, 2.2));
        q('rail1', R(-4, -2.35, 4, 4.2)); q('rail1', R(-4, -3.8, -1.8, 4.2)); q('rail2', R(-.85, 4, 4, 4.2)); q('rail2', R(3.8, 4, -1.8, 2.42)); if (done.has('rail1') || done.has('rail2')) a.push(R(-4, 4, -1.8, -1.5));
        if (inside) a.push(R(1.2, 2.3, -1.1, -.45), R(-2.1, -1.2, -1, -.15));
      } else {
        for (const [id, z] of [['legs1', 4], ['legs2', -1.4]]) for (const x of [-3.7, 3.7]) q(id, R(x - .19, x + .19, z - .19, z + .19)); q('swing', R(.9, 2.1, 2.4, 2.8));
        const z = Z0 - (me.y + .6) / Y * RUN; if (done.has('stairs') && z > Z1) a.push(R(SX - .7, SX + .7, Z1, z));
        const x = LX + (Y + .08 - me.y - .6) / 2.62 * (LEND - LX); if (done.has('slide') && x > LX) a.push(R(LX, x, LZ - .75, LZ + .75));
      }
      if (done.has('slide')) for (const s of [-1, 1]) a.push(R(LX, 9.1, LZ + s * .77 - .07, LZ + s * .77 + .07)); return a;
    },
    way(round, a, b, car, { done, base, y, up }) {
      if (car) return round(a, b, base ? [-6.6, 6.6, -5.9, 6.6] : [-3.1, 3.1, -6.2, -.4]);
      const st = done.has('stairs'), low = (p, q) => round(p, q, [-4.5, 4.5, -4.8, st ? 7.6 : 4.8]); if (!st) return low(a, b);
      const foot = [SX, Z0 + .3], by = [SX, Z0 + .8], top = [SX, 3.9], wall = done.has('front'), on = Math.abs(a[0] - SX) < .75 && a[1] < Z0 + .7 && a[1] > Z1 - .65 && Math.abs(y - Math.min(Y, Math.max(0, climb(a[1])))) < .7, high = !on && y > Y - 1;
      const loft = (p, q) => { const pi = IN(p), side = (m, n) => done.has('back') ? round(m, n, [-3.1, 3.1, -2, 2.8]) : [m, n]; if (!wall) return [p, q]; if (pi === IN(q)) return pi ? [p, q] : side(p, q); const o = [DOOR, 3], i = [DOOR, 1.1], gap = Math.abs(p[0] - DOOR) < .45 && p[1] > 1.05 && p[1] < 3.05; return pi ? [p, ...(gap ? [] : [i]), ...side(o, q)] : [...(gap ? [p] : side(p, o)), i, q]; };
      if (up) return high ? loft(a, b) : [...(on ? [a] : [...low(a, by), foot]), ...loft(top, b)];
      return high ? [...loft(a, top), foot, ...low(by, b)] : on ? [a, foot, ...low(by, b)] : low(a, b);
    },
  };
}
