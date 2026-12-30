// The Thai house: high posts, a floor on top, stairs up to a porch, a steep roof. The child works on the porch, 2.5 above the ground.
{
  const { TRIM, WOOD, WOOD2, holeShape, slab } = G.kit, R = G.rect, C = '#b5652f', T = '#7d4320', TILE = '#d9582f', SUN = '#e0913f', PALE = '#ecd3a8';
  const F = 2.5, O = -1.4, RY = 5.2, RISE = 4, HALF = 3.55, SL = Math.atan(RISE / 2.8), DR = Math.tan(SL) * .75, LEN = Math.hypot(HALF, RISE + DR);
  const ZB = -4.7, ZF = 4.58, FOOT = 7.9, XS = [-3.7, 0, 3.7], ZS = [-4.1, 1.3, 3.9], WY = F + 1.35; // floor from ZB to ZF, stairs from ZF to FOOT
  const climb = z => 2.4 - (z - 4.55) * .714;

  // upright boards; holes [x0, x1, row0, row1], a row is .3
  const boards = (g, len, holes = []) => { const n = Math.round(len / .4), w = len / n; for (let i = 0; i < n; i++) { const a = -len / 2 + (i + .5) * w; let y = 0; const cut = holes.filter(h => a > h[0] && a < h[1]).sort((p, r) => p[2] - r[2]); for (const h of [...cut, [0, 0, 9, 9]]) { if (h[2] - y > .01) g.box(w - .02, (h[2] - y) * .3, .3, a, (y + h[2]) * .15 - 1.35, 0, i % 2 ? '#ffffff' : '#f0f0f0', .04); y = h[3]; } } };
  const post = (g, x) => g.box(.42, 2.72, .42, x, 0, 0, T, .06);
  const WIN = [-.8, .8, 3, 7], win = { step: 5, up: F, paint: 1, ex: SUN, raw: PALE, pane: [1.5, 1.1], shape: () => slab(1.6, 1.2, .3), parts(p, e) {
    e.box(1.76, .14, .44, 0, .6, 0, T, .04).box(1.9, .14, .54, 0, -.6, .04, T, .04).box(.14, 1.2, .44, -.8, 0, 0, T, .04).box(.14, 1.2, .44, .8, 0, 0, T, .04).box(.08, 1.2, .16, 0, 0, 0, T, .03).box(1.6, .08, .16, 0, 0, 0, T, .03);
    for (const s of [-1, 1]) { p.box(.56, 1.4, .1, s * 1.17, 0, .2, '#f2f2f2', .04); for (let i = 0; i < 4; i++) p.box(.4, .2, .06, s * 1.17, -.47 + i * .31, .26, '#ffffff', .03); }
  } };
  const rail = (g, len, x, z, ry) => { const n = Math.round(len / .36), p = q => ry ? [x, z + q] : [x + q, z], b = (w, h, d, q, y, c) => g.box(ry ? d : w, h, ry ? w : d, p(q)[0], y - .45, p(q)[1], c, .035); b(len, .12, .16, 0, .9, '#ffffff'); b(len, .1, .12, 0, .12, '#ffffff'); for (let i = 0; i <= n; i++) b(.1, .9, .1, -len / 2 + i * len / n, .45, '#f0f0f0'); };
  const jars = g => { for (const [x, z, k] of [[2.6, 6, 1], [3.7, 5.7, .8]]) g.ball(.5 * k, x, .45 * k, z, '#8f4a2b', 1, .95, 1).cyl(.3 * k, .16 * k, x, .92 * k, z, '#7a3c22').cyl(.36 * k, .08 * k, x, 1.02 * k, z, WOOD); return g; };

  const D = [
    ...[1, -1, 0].map(s => ({ id: 'post' + s, step: 1, at: [XS[s + 1], 1.15, -.1], ry: -Math.PI / 2, stand: s ? [s * 7.4, -1.4] : [0, -7.9], paint: 1, raw: PALE, ex: T,
      parts(p) { for (const x of [-4, 1.4, 4]) p.box(.42, 2.3, .42, x, 0, 0, '#ffffff', .05); p.box(8.5, .26, .3, 0, .98, 0, '#f0f0f0', .05); }, shape: () => holeShape(8.42, 2.3, [[-3.79, 1.19, -1.14, .85], [1.61, 3.79, -1.14, .85]]) })),
    { id: 'floor', step: 2, at: [0, F - .1, (ZB + ZF) / 2], ry: 0, stand: [7.8, -5.2], parts(p, e) { for (let i = 0; i < 15; i++) e.box(8.8, .2, .6, 0, 0, -4.34 + i * .62, i % 2 ? WOOD : WOOD2, .03); }, shape: () => slab(8.8, .2, ZF - ZB) },
    { id: 'stairs', step: 3, at: [0, 1.2, 6.02], ry: 0, stand: [0, 8.8], paint: 1, raw: PALE, ex: WOOD, parts(p) { for (let i = 0; i < 8; i++) p.box(2, .14, .5, 0, 1.13 - .3 * i, -1.47 + i * .42, i % 2 ? '#ffffff' : '#ededed', .03); for (const s of [-1, 1]) p.raw(pose(rbox(.14, .26, 4.13, .04), s * 1.05, -.06, 0, Math.atan2(.3, .42)), '#d2d2d2'); },
      shape: () => pose(slab(2.24, .34, 4.1), 0, 0, 0, Math.atan2(.3, .42)) },
    ...[-1, 1].map(s => ({ id: 'rail' + s, step: 3, after: 'stairs', up: F, at: [s * 2.8, F + .45, 4.25], ry: 0, stand: [s * 2.5, 3.2], paint: 1, raw: PALE, ex: T, zone: [Math.min(s * 1.3, s * 4.3), Math.max(s * 1.3, s * 4.3), 4.1, 4.4],
      parts(p) { rail(p, 3, 0, 0); rail(p, 2.76, s * 1.5, -1.38, 1); }, shape: () => { const h = [[-1.5, -.09], [1.6, -.09], [1.6, 2.85], [1.42, 2.85], [1.42, .09], [-1.5, .09]].map(q => new THREE.Vector2(q[0] * s, q[1])), g = new THREE.ExtrudeGeometry(new THREE.Shape(h), { depth: .95, bevelEnabled: false }); g.translate(0, 0, -.45); g.rotateX(-Math.PI / 2); return g; } })),
    { id: 'back', step: 4, at: [0, WY, O - 2.65], ry: Math.PI, stand: [0, -7.9], paint: 1, raw: PALE, ex: C, parts(p, e) { boards(p, 7.9); post(e, -3.85); post(e, 3.85); }, shape: () => slab(8, 2.7, .3) },
    { id: 'left', step: 4, at: [-3.85, WY, O], ry: -Math.PI / 2, stand: [-7.3, -1.4], paint: 1, raw: PALE, ex: C, parts(p) { boards(p, 5); }, shape: () => slab(5, 2.7, .3) },
    { id: 'right', step: 4, at: [3.85, WY, O], ry: Math.PI / 2, stand: [7.4, -2.6], paint: 1, raw: PALE, ex: C, parts(p) { boards(p, 5, [WIN]); }, shape: () => holeShape(5, 2.7, [[-.8, .8, -.45, .75]]) },
    { id: 'front', step: 4, at: [0, WY, O + 2.65], ry: 0, stand: [7.2, 2.8], paint: 1, raw: PALE, ex: C, parts(p, e) { boards(p, 7.9, [[-.8, .8, 0, 7], [-3.2, -1.6, 3, 7], [1.6, 3.2, 3, 7]]); post(e, -3.85); post(e, 3.85); }, shape: () => holeShape(8, 2.7, [[-.8, .8, -1.34, .75], [-3.2, -1.6, -.45, .75], [1.6, 3.2, -.45, .75]]) },
    { id: 'door', step: 5, up: F, at: [0, F + 1.03, O + 2.65], ry: 0, stand: [0, 2.6], paint: 1, raw: PALE, ex: SUN, door: 1, hw: .72, parts(p, e) { p.box(1.44, 2, .14, 0, 0, 0, '#f4f4f4', .03); for (const x of [-.35, .35]) for (const y of [-.5, .45]) p.box(.52, .74, .2, x, y, 0, '#ffffff', .04); p.ball(.08, .58, -.05, .16, '#ffd23f').ball(.08, .58, -.05, -.16, '#ffd23f'); e.box(.15, 2.06, .46, -.82, 0, 0, T, .04).box(.15, 2.06, .46, .82, 0, 0, T, .04).box(1.96, .17, .48, 0, 1.08, 0, T, .04); }, shape: () => slab(1.6, 2.06, .3) },
    { ...win, id: 'win1', at: [2.4, F + 1.5, O + 2.65], ry: 0, stand: [2.4, 2.5] },
    { ...win, id: 'win2', at: [-2.4, F + 1.5, O + 2.65], ry: 0, stand: [-2.4, 2.5] },
    { ...win, id: 'win3', at: [3.85, F + 1.5, O], ry: Math.PI / 2, stand: [2.8, -1.4] },
    { id: 'roof', step: 6, at: [0, RY, O], ry: 0, stand: [7.8, -5.2], paint: 1, raw: PALE, ex: C, parts(p, e) {
      for (const s of [-1, 1]) {
        const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-2.8, 0), new THREE.Vector2(2.8, 0), new THREE.Vector2(0, RISE - .03)]), { depth: .3, bevelEnabled: false }); g.translate(0, 0, -.15); g.rotateY(Math.PI / 2); g.translate(s * 3.85, 0, 0); p.raw(g, '#ffffff', .04);
        e.box(.1, .9, .9, s * 4.02, 1.25, 0, T, .03, Math.PI / 4).box(.12, .5, .5, s * 4.03, 1.25, 0, SUN, .03, Math.PI / 4);
        for (let i = 0; i < 7; i++) { const t = (i + .5) / 7; e.raw(pose(rbox(9, .14, LEN / 7 - .02, .03), 0, RISE + .06 - t * (RISE + DR), s * t * HALF, s * SL), i % 2 ? WOOD : WOOD2); }
        for (const x of [-4.62, 4.62]) e.raw(pose(rbox(.2, .34, LEN + .1, .06), x, (RISE - DR) / 2 + .24, s * 1.8, s * SL), T).raw(pose(rbox(.22, .8, .3, .1), x, -.82, s * 3.78, s * -.5), T).raw(pose(rbox(.22, 1.1, .26, .1), x, RISE + .75, s * .12, s * -.22), T);
      } e.box(9.2, .24, .4, 0, RISE + .26, 0, '#b1482a', .08);
    }, shape: () => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-HALF, -DR), new THREE.Vector2(HALF, -DR), new THREE.Vector2(0, RISE + .15)]), { depth: 9.2, bevelEnabled: false }); g.translate(0, 0, -4.6); g.rotateY(Math.PI / 2); return g; } },
    { id: 'porch', step: 7, up: F, at: [0, 4.78, O + 3.91], ry: 0, stand: [0, 3], paint: 1, raw: '#c9b8a4', ex: TILE, parts(p, e) { for (let i = 0; i < 7; i++) p.box(9.4, .12, .36, 0, .27 - i * .09, -.96 + i * .32, i % 2 ? '#e6e6e6' : '#ffffff', .04, .27); for (const x of [-4.1, 4.1]) e.box(.2, 2.05, .2, x, -1.26, .89, T, .04); }, shape: () => pose(slab(9.4, .16, 2.35), 0, 0, 0, .27) },
    ...[1, -1].map(s => ({ id: 'tile' + s, step: 7, up: s > 0 ? F : 0, at: [0, RY + RISE + .2 - (RISE + DR) / 2, O + s * HALF / 2], ry: s > 0 ? 0 : Math.PI, rx: SL, stand: s > 0 ? [1.6, 3] : [0, -7], paint: 1, raw: '#c9b8a4', ex: TILE,
      parts(p) { const n = 11, m = 9, w = 9 / n, r = rng(9); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = r(); p.raw(pose(rbox(w - .03, .15, LEN / m + .14, .06), (i + .5) * w - 4.5, .03 * (i % 2), -LEN / 2 + (j + .5) * LEN / m, .07), c < .3 ? '#ffffff' : c < .5 ? '#ececec' : '#dedede'); } }, shape: () => slab(9, .2, LEN) })),
  ];

  G.HOUSES.thai = {
    id: 'thai', name: 'บ้านทรงไทย', key: 'house-building-thai', pieces: D,
    steps: [
      { k: 'dirt', by: 'dozer', say: 'ขึ้นรถสีน้ำเงิน ดันกองดินให้เรียบ' },
      { k: 'post', at: 'door', by: 'tractor', say: 'ขึ้นรถสีแดง ยกเสาสูงมาตั้ง' },
      { k: 'floor', at: 'roof', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกพื้นบ้านไปวางบนเสา' },
      { k: 'stair', at: 'wood', by: 'kid', say: 'เดินไปหยิบไม้ มาทำบันไดกับราวระเบียง' },
      { k: 'wall', at: 'wall', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกผนังขึ้นไปตั้ง' },
      { k: 'door', at: 'brick', own: 1, by: 'kid', say: 'หยิบประตูหน้าต่าง เดินขึ้นบันไดไปใส่' },
      { k: 'roof', at: 'roof', by: 'crane', say: 'ขึ้นรถสีเหลือง ยกหลังคาไปวางบนบ้าน' },
      { k: 'tile', at: 'tile', by: 'kid', say: 'เดินไปหยิบกระเบื้อง มามุงหลังคา' }],
    mounds: [[-2.3, .9], [2.2, 1.2], [-2, -3], [2.4, -2.8]], dirt: [-4.8, 4.8, -5, 4], clear: [7, -7.6, 7.6], rooms: [[-3.8, 3.8, -4, 1.15, F]], put: { crane: [3.9, 2.8], tractor: [3.6, 2.6] }, roofRack: R(-.9, 4.9, -14.3, -9.7),
    view: { d: 1.42, y: 4.1, z: -.4, eye: 8, ex: [38, 17, 4.5, -.4], kid: [-3.4, 8], end: [-2.8, 8.4] },
    base: () => { const g = new Geo(); for (const x of XS) for (const z of ZS) g.box(.8, .2, .8, x, .1, z, '#b9bcc2', .05); return g.box(1.7, .06, 2.3, .55, .05, 8.75, '#efe3c6', .02).mesh(); },
    gifts: () => jars(new Geo()).mesh(),
    inside: () => { const g = jars(new Geo()), y = F; g.box(3.4, .03, 2.6, -.8, y + .02, O - .4, '#e0567f', .01).box(3, .03, 2.2, -.8, y + .035, O - .4, '#ffe3a1', .01).box(1.4, .1, .9, -.8, y + .42, O - .6, T, .04); for (const x of [-1.35, -.25]) for (const z of [-.92, -.28]) g.box(.1, .38, .1, x, y + .2, O + z, T, .02); g.ball(.16, -.8, y + .58, O - .6, '#8fd8ff').cyl(.1, .1, -.8, y + .72, O - .6, '#ffffff'); for (const [x, z] of [[-2.7, -.6], [.9, -1.8]]) g.raw(pose(new THREE.CylinderGeometry(.42, .42, .8, 3), x, y + .24, O + z, 0, 0, Math.PI / 2), '#e5383b').raw(pose(new THREE.CylinderGeometry(.44, .44, .16, 3), x, y + .24, O + z, 0, 0, Math.PI / 2), '#ffd23f'); g.box(1.2, .8, .5, 2.4, y + .42, O - 2.1, WOOD2, .05).ball(.2, 2.1, y + .98, O - 2.1, '#57b84f').box(.3, .2, .3, 2.1, y + .9, O - 2.1, '#ffffff', .05).box(.34, .5, .1, 2.7, y + 1.05, O - 2.1, '#ffd23f', .04); return g.mesh(); },
    rack(p, g) { const k = this.steps[p.step].k; g.rotation.set(0, -Math.PI / 2, 0); if (k === 'post') { g.scale.setScalar(.6); g.position.set(11.7 + (+p.id.slice(4) + 1) * .7, 1.01, -6); } else if (k === 'wall') { g.scale.setScalar(.6); g.position.set(11.6 + ['back', 'left', 'right', 'front'].indexOf(p.id) * .5, 1.13, .4); } else { g.scale.setScalar(.5); g.rotation.set(0, 0, 0); g.position.set(2, k === 'floor' ? .57 : 1.36, -12); } },
    // the roof waits on top of the floor; it comes down when the floor has gone
    taken(p, big) { const r = big.roof; if (!r || p === D.find(q => q.id === 'roof') || r.position.y < 1.2 || p && p.id !== 'floor') return; G.tween(.5, t => { if (Math.abs(r.position.x - 2) < .01) r.position.y = 1.36 - .22 * ease(t); }); },
    ground(x, z, y, { done }) { let h = 0; if (done.has('floor') && Math.abs(x) < 4.45 && z > ZB && z < ZF && y > F - .6) h = F; if (done.has('stairs') && Math.abs(x) < 1.15 && z > ZF - .1 && z < FOOT) { const s = Math.max(0, climb(z)); if (s < y + .6) h = Math.max(h, s); } return h; },
    solids(car, me, { done, base, inside }) {
      const a = []; if (car) { if (base) a.push(R(-4.5, 4.5, -4.8, 4.7)); if (done.has('stairs')) a.push(R(-1.3, 1.3, 4.6, 8)); return a; }
      if (me.y > 1.5) { // upstairs
        if (done.has('back')) a.push(R(-4, 4, -4.22, -3.88)); if (done.has('left')) a.push(R(-4.02, -3.7, -4.1, 1.3)); if (done.has('right')) a.push(R(3.7, 4.02, -4.1, 1.3)); if (done.has('front')) a.push(R(-4, -.78, 1.08, 1.42), R(.78, 4, 1.08, 1.42));
        for (const s of [-1, 1]) if (done.has('rail' + s)) a.push(s < 0 ? R(-4.4, -1.25, 4.15, 4.35) : R(1.25, 4.4, 4.15, 4.35), s < 0 ? R(-4.4, -4.2, 1.4, 4.35) : R(4.2, 4.4, 1.4, 4.35)); if (inside) a.push(R(-1.5, -.1, -2.45, -1.55), R(1.8, 3, -3.75, -3.2));
      } else {
        XS.forEach((x, i) => { if (done.has('post' + (i - 1))) for (const z of ZS) a.push(R(x - .21, x + .21, z - .21, z + .21)); }); const top = 4.55 + (2.4 - me.y - .6) / .714; if (done.has('stairs') && top > 4.7) a.push(R(-1.12, 1.12, 4.6, top)); if (inside) a.push(R(2.1, 4.1, 5.4, 6.4));
      } return a;
    },
    way(round, a, b, car, { done, base, y, up }) {
      if (car) return base ? round(a, b, [-6.9, 6.9, -7.3, (done.has('stairs') ? 8 : 4.7) + 2.5]) : [a, b];
      const low = (p, q) => done.has('stairs') ? round(p, q, [-1.6, 1.6, 4, FOOT + .3]) : [p, q]; if (!done.has('stairs')) return [a, b];
      const foot = [0, FOOT + .5], top = [0, ZF - .5], on = Math.abs(a[0]) < 1.1 && a[1] > ZF - .2 && a[1] < FOOT + .6 && Math.abs(y - Math.max(0, climb(a[1]))) < .7, high = !on && y > 1.5;
      const gap = p => Math.abs(p[0]) < .5 && Math.abs(p[1] - 1.25) < .95; // in the doorway: straight on
      const loft = (p, q) => { if (!done.has('front') || (p[1] < 1.25) === (q[1] < 1.25)) return [p, q]; const [near, far] = p[1] < 1.25 ? [.6, 1.9] : [1.9, .6]; return gap(p) ? [p, [0, far], q] : [p, [0, near], [0, far], q]; };
      if (up) return high ? loft(a, b) : [...(on ? [a] : low(a, foot)), ...loft(top, b)]; return high ? [...loft(a, top), ...low(foot, b)] : on ? [a, ...low(foot, b)] : low(a, b);
    },
  };
}
