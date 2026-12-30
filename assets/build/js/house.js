// The house, cut into the pieces that are carried. Everything is measured from the middle of the plot; the front looks to +z.
{
  const Y = .3, WALL = 3, HX = 4, HZ = 3, TH = .3, TOP = Y + WALL, SL = Math.atan(2.2 / 3.6), RIDGE = 3 * Math.tan(SL), SLEN = Math.hypot(3.6, 2.2);
  const RAW = '#efe4cf', TRIM = '#ffffff', WOOD = '#d79a55', WOOD2 = '#c98843', BRICK = '#d2643f', BRICK2 = '#c25432', BRICK3 = '#dd7650';
  G.H = { Y, HX, HZ, TOP, FLOOR: .38, RIDGE };

  // a wall of boards; holes are [from x, to x, from row, to row], a row is .3 high
  const boards = (g, len, holes = []) => {
    for (let r = 0; r < 10; r++) {
      let x = -len / 2; const cuts = holes.filter(h => r >= h[2] && r < h[3]).sort((a, b) => a[0] - b[0]);
      for (const c of [...cuts, [len / 2, len / 2]]) { if (c[0] - x > .01) g.box(c[0] - x, .296, TH, (x + c[0]) / 2, -WALL / 2 + .15 + r * .3, 0, r % 2 ? '#ffffff' : '#f6f6f6', .05); x = c[1]; }
    }
  };
  const post = (g, x) => g.box(.42, WALL + .02, .42, x, 0, 0, TRIM, .06);
  const holeShape = (w, h, holes) => { const s = new THREE.Shape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(p => new THREE.Vector2(...p))); holes.forEach(q => { const [a, b, c, d] = q; s.holes.push(new THREE.Path([[a, c], [a, d], [b, d], [b, c]].map(p => new THREE.Vector2(...p)))); }); const g = new THREE.ExtrudeGeometry(s, { depth: TH, bevelEnabled: false }); g.translate(0, 0, -TH / 2); return g; };
  const slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const bricks = (g, w, h, d, y0) => { const rows = Math.round(h / .2), r = rng(5); for (let j = 0; j < rows; j++) { const n = Math.round(w / .42), off = j % 2 ? .21 : 0; for (let i = 0; i <= n; i++) { let a = -w / 2 + i * w / n - (off ? w / n / 2 : 0), b = a + w / n; a = Math.max(a, -w / 2); b = Math.min(b, w / 2); if (b - a > .05) g.box(b - a - .02, .18, d, (a + b) / 2, y0 + .1 + j * .2, 0, r() < .35 ? '#ffffff' : r() < .5 ? '#eeeeee' : '#dcdcdc', .03); } } };

  // id, step, where it goes, how it is turned, where to stand when putting it in, what it looks like, simple outline
  // paint: the part that takes colour; ex: its colour in the example; raw: its colour before painting
  const winParts = (p, e) => { // window with shutters, in the hole 1.6 x 1.2
    p.box(1.76, .14, .44, 0, .6, 0, TRIM, .04).box(1.76, .14, .44, 0, -.6, 0, TRIM, .04).box(.14, 1.2, .44, -.8, 0, 0, TRIM, .04).box(.14, 1.2, .44, .8, 0, 0, TRIM, .04).box(.08, 1.1, .16, 0, 0, 0, TRIM, .03).box(1.5, .08, .16, 0, 0, 0, TRIM, .03);
    for (const s of [-1, 1]) { p.box(.56, 1.44, .1, s * 1.2, 0, .2, '#f2f2f2', .04); for (let i = 0; i < 4; i++) p.box(.4, .2, .06, s * 1.2, -.48 + i * .32, .26, '#ffffff', .03); }
    e.box(2, .1, .3, 0, -.7, .24, TRIM, .03);
  };
  const tileRows = g => { const n = 11, m = 6, w = 9.3 / n, d = SLEN / m + .14, r = rng(9); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) g.raw(pose(rbox(w - .03, .15, d, .06), (i + .5) * w - 4.65, .06 + .03 * (i % 2), -SLEN / 2 + (j + .5) * SLEN / m, .09, 0, 0), r() < .3 ? '#ffffff' : r() < .5 ? '#ececec' : '#dedede'); };
  const D = G.PIECES = [
    ...[-1, 1].map(s => ({ id: 'wood' + s, step: 1, at: [s * 1.86, .34, 0], ry: 0, stand: [s * 1.9, 4.6], parts(p, e) { for (let i = 0; i < 9; i++) e.box(3.7, .08, .58, 0, 0, -2.4 + i * .6, i % 2 ? WOOD : WOOD2, .02); }, shape: () => slab(3.7, .1, 5.4) })),
    { id: 'step', step: 2, at: [-1.8, .1, 3.75], ry: 0, stand: [-1.8, 5.4], paint: 1, raw: BRICK, ex: '#d2643f', parts(p) { bricks(p, 2.2, .2, .9, -.1); p.box(2.3, .06, 1, 0, .12, 0, '#ffffff', .02); }, shape: () => slab(2.3, .26, 1) },
    { id: 'bed', step: 2, at: [1.9, .3, 3.72], ry: 0, stand: [1.9, 5.4], paint: 1, raw: BRICK, ex: '#d2643f', parts(p, e) { bricks(p, 2.7, .6, .8, -.3); e.box(2.4, .1, .6, 0, .3, 0, '#6b4a2f', .02); const c = ['#ff6fa8', '#ffd23f', '#ffffff', '#ff8c1a', '#b07cff']; for (let i = 0; i < 9; i++) { const x = -1.05 + i * .26, z = i % 2 ? .13 : -.12, h = .24 + (i * 7 % 5) * .035; e.box(.05, h, .05, x, .32 + h / 2, z, '#3f9a45', .01).box(.17, .1, .17, x, .34 + h, z, c[i % 5], .04).box(.07, .12, .07, x, .35 + h, z, '#fff3b0', .02).box(.18, .06, .1, x + .06, .4, z, '#57b84f', .02); } }, shape: () => slab(2.7, .6, .8) },
    { id: 'back', step: 3, at: [0, Y + 1.5, -2.85], ry: Math.PI, stand: [0, -6.6], paint: 1, ex: '#ffd54d', parts(p, e) { boards(p, 7.9); post(e, -3.85); post(e, 3.85); }, shape: () => slab(8, WALL, TH) },
    { id: 'left', step: 3, at: [-3.85, Y + 1.5, 0], ry: -Math.PI / 2, stand: [-7.2, 0], paint: 1, ex: '#ffd54d', parts(p) { boards(p, 5.4); }, shape: () => slab(5.4, WALL, TH) },
    { id: 'right', step: 3, at: [3.85, Y + 1.5, 0], ry: Math.PI / 2, stand: [7.4, 0], paint: 1, ex: '#ffd54d', parts(p) { boards(p, 5.4, [[-.8, .8, 3, 7]]); }, shape: () => holeShape(5.4, WALL, [[-.8, .8, -.6, .6]]) },
    { id: 'front', step: 3, at: [0, Y + 1.5, 2.85], ry: 0, stand: [0, 6.9], paint: 1, ex: '#ffd54d', parts(p, e) { boards(p, 7.9, [[-2.5, -1.1, 0, 7], [1.1, 2.7, 3, 7]]); post(e, -3.85); post(e, 3.85); }, shape: () => holeShape(8, WALL, [[-2.5, -1.1, -1.49, .6], [1.1, 2.7, -.6, .6]]) },
    { id: 'door', step: 4, at: [-1.8, Y + 1.05, 2.85], ry: 0, stand: [-1.8, 7.2], paint: 1, ex: '#2f80ed', door: 1, parts(p, e) { p.box(1.2, 1.98, .12, 0, 0, 0, '#f4f4f4', .03); for (const x of [-.29, .29]) for (const y of [-.5, .42]) p.box(.42, .72, .18, x, y, 0, '#ffffff', .04); p.ball(.075, .46, -.05, .14, '#ffd23f').ball(.075, .46, -.05, -.14, '#ffd23f'); e.box(.14, 2.1, .44, -.67, 0, 0, TRIM, .04).box(.14, 2.1, .44, .67, 0, 0, TRIM, .04).box(1.6, .16, .46, 0, 1.06, 0, TRIM, .04); }, shape: () => slab(1.4, 2.1, .3) },
    { id: 'win1', step: 4, at: [1.9, Y + 1.5, 2.85], ry: 0, stand: [1.9, 7.2], paint: 1, ex: '#19a99d', parts: winParts, shape: () => slab(1.6, 1.2, .3) },
    { id: 'win2', step: 4, at: [3.85, Y + 1.5, 0], ry: Math.PI / 2, stand: [7.6, 0], paint: 1, ex: '#19a99d', parts: winParts, shape: () => slab(1.6, 1.2, .3) },
    { id: 'glass1', step: 5, at: [1.9, Y + 1.5, 2.85], ry: 0, stand: [1.9, 5.3], glass: 1, shape: () => slab(1.5, 1.1, .2) },
    { id: 'glass2', step: 5, at: [3.85, Y + 1.5, 0], ry: Math.PI / 2, stand: [5.8, 0], glass: 1, shape: () => slab(1.5, 1.1, .2) },
    { id: 'roof', step: 6, at: [0, TOP, 0], ry: 0, stand: [0, 8.2], paint: 1, ex: '#ffe9a8',
      parts(p, e) {
        for (const s of [-1, 1]) { const sh = new THREE.Shape([new THREE.Vector2(-3, 0), new THREE.Vector2(3, 0), new THREE.Vector2(0, RIDGE - .02)]), g = new THREE.ExtrudeGeometry(sh, { depth: TH, bevelEnabled: false }); g.translate(0, 0, -TH / 2); g.rotateY(Math.PI / 2); g.translate(s * 3.85, 0, 0); p.raw(g, '#ffffff', .02); e.cyl(.34, .4, s * 3.85, .78, 0, TRIM, 'x').cyl(.24, .44, s * 3.85, .78, 0, '#7cc8ee', 'x'); }
        for (const s of [-1, 1]) for (let i = 0; i < 5; i++) e.raw(pose(rbox(9.2, .14, SLEN / 5 - .02, .03), 0, RIDGE + .06 - (i + .5) / 5 * 2.2, s * (i + .5) / 5 * 3.6, s * SL), i % 2 ? WOOD : WOOD2);
        e.box(9.3, .2, .3, 0, RIDGE + .1, 0, WOOD2, .05); const r = rng(3); for (let j = 0; j < 9; j++) for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) e.box(.4, .19, .4, 2.4 + (i - .5) * .42, .9 + j * .2, -1.3 + (k - .5) * .42, [BRICK, BRICK2, BRICK3][r() * 3 | 0], .03); e.box(1, .16, 1, 2.4, 2.78, -1.3, '#8b8f98', .04);
      }, shape: () => { const s = new THREE.Shape([new THREE.Vector2(-3.6, -.3), new THREE.Vector2(3.6, -.3), new THREE.Vector2(0, RIDGE + .1)]), g = new THREE.ExtrudeGeometry(s, { depth: 9.2, bevelEnabled: false }); g.translate(0, 0, -4.6); g.rotateY(Math.PI / 2); return g; } },
    ...[1, -1].map(s => ({ id: 'tile' + s, step: 7, at: [0, TOP + RIDGE - 1.1 + .24, s * 1.86], ry: s > 0 ? 0 : Math.PI, rx: SL, stand: [0, s * 6.2], paint: 1, raw: '#c9b8a4', ex: '#e8503a', parts(p) { tileRows(p); }, shape: () => slab(9.2, .2, SLEN) })),
  ];

  const glassMat = new THREE.MeshStandardMaterial({ color: '#a9e4ff', transparent: true, opacity: .5, roughness: .08, depthWrite: false });
  // example: true gives the finished colours
  G.makePiece = (d, example) => {
    const g = new THREE.Group(); g.userData.id = d.id;
    if (d.glass) { const m = new THREE.Mesh(rbox(1.5, 1.1, .05, .02), glassMat), q = new Geo(); q.box(.1, .9, .02, -.3, .02, .04, '#ffffff', .01, 0, 0, -.5).box(.05, .7, .02, -.05, .02, .04, '#ffffff', .01, 0, 0, -.5); m.renderOrder = 2; g.add(m, q.mesh(G.matte, false)); return g; }
    const p = new Geo(), e = new Geo(); d.parts(p, e);
    if (p.list.length) { const m = p.mesh(G.paintable(example ? d.ex : d.raw || RAW)); m.userData.part = d.id; g.userData.main = m; if (d.door) { const h = new THREE.Group(); h.position.x = -.6; m.position.x = .6; h.add(m); g.add(h); g.userData.hinge = h; } else g.add(m); }
    if (e.list.length) { const m = e.mesh(); m.userData.part = d.id; g.add(m); g.userData.extra = m; }
    return g;
  };
  G.setHome = (g, d) => { g.position.set(...d.at); g.rotation.set(0, d.ry, 0); if (d.rx) g.rotateX(d.rx); g.scale.setScalar(1); };
  G.makeSlab = () => new Geo().box(8.7, .3, 6.7, 0, .15, 0, '#b9bcc2', .06).mesh();
  G.exampleHouse = () => { const g = new THREE.Group(); g.add(G.makeSlab()); for (const d of D) { const q = G.makePiece(d, true); G.setHome(q, d); g.add(q); } return g; };
  // what waits inside when the house is finished
  G.furniture = () => { const g = new Geo(); g.box(2.6, .03, 1.8, .2, .4, .2, '#ff9db8', .01).box(2.1, .03, 1.3, .2, .415, .2, '#fff1d6', .01).box(1.3, .1, .8, .2, 1.0, .2, '#c98843', .04); for (const x of [-.3, .7]) for (const z of [-.08, .48]) g.box(.1, .6, .1, x, .68, z, '#a86f35', .02); g.box(.24, .26, .24, .2, 1.18, .2, '#ff6fa8', .05).box(.14, .2, .14, .2, 1.4, .2, '#57b84f', .05); g.box(2.2, .4, 1.3, 2.4, .6, -1.9, '#ffffff', .08).box(2.1, .2, 1.24, 2.4, .86, -1.9, '#5fb4ff', .08).box(.5, .18, .9, 3.2, 1, -1.9, '#ffffff', .08).box(.14, 1.1, 1.36, 3.55, .9, -1.9, '#c98843', .05); g.box(.14, 1.5, .14, -3.1, 1.1, -2.1, '#8b8f98', .04).box(.6, .5, .6, -3.1, 1.95, -2.1, '#ffd23f', .1); return g.mesh(); };
}
