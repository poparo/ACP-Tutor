// The work under the house: two pits to dig, fill with stones and pour full of concrete, and the stone tower that fills the dump truck.
G.PITS = [[-2.2, 0], [2.2, 0]]; G.PIT = 1.15; // how wide a pit is for whoever walks or drives by
G.TOWER = { at: [-10.9, -12.8], under: [-7.5, -12.6], solid: G.rect(-12.2, -9.8, -14, -11.6) };
G.buildGround = scene => {
  const W = 2, D = 1.7, DEEP = 1.15, SCOOPS = 3, all = new THREE.Group(), pits = [], bits = G.bits; scene.add(all);
  // a real hole: the ground is wiped out of the picture inside the outline, then the inside is drawn
  const quad = new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), st = { stencilWrite: true, stencilRef: 1, colorWrite: false, fog: false };
  const mark = new THREE.MeshBasicMaterial({ ...st, depthWrite: false, stencilZPass: THREE.ReplaceStencilOp }), wipe = new THREE.ShaderMaterial({ ...st, stencilFunc: THREE.EqualStencilFunc, depthFunc: THREE.AlwaysDepth, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' });
  const inner = (() => { const p = [], n = [], c = [], a = new THREE.Color(), x = W / 2 + .02, z = D / 2 + .02, L = [[.1, '#b98048'], [-.28, '#a8713f'], [-.6, '#8f5c31'], [-.9, '#7a4d29'], [-DEEP, '#6a4224']]; const face = (A, B, C, E, N, col) => { a.set(col); for (const q of [A, B, C, A, C, E]) { p.push(...q); n.push(...N); c.push(a.r, a.g, a.b); } };
    for (let i = 1; i < L.length; i++) { const t = L[i - 1][0], b = L[i][0], k = L[i][1]; face([-x, b, -z], [x, b, -z], [x, t, -z], [-x, t, -z], [0, 0, 1], k); face([x, b, z], [-x, b, z], [-x, t, z], [x, t, z], [0, 0, -1], k); face([-x, b, z], [-x, b, -z], [-x, t, -z], [-x, t, z], [1, 0, 0], k); face([x, b, -z], [x, b, z], [x, t, z], [x, t, -z], [-1, 0, 0], k); } face([-x, -DEEP, z], [x, -DEEP, z], [x, -DEEP, -z], [-x, -DEEP, -z], [0, 1, 0], '#5d391f');
    const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return g; })();
  const soil = ['#a8713f', '#b98048', '#96622f', '#c48c54'], stone = ['#c3c9d2', '#9aa1ad', '#b2b8c2', '#868d99'], under = new THREE.MeshLambertMaterial({ vertexColors: true });
  const lumps = (seed, n, colors, fn) => { const r = rng(seed), g = new Geo(); for (let i = 0; i < n; i++) fn(g, r, i, colors[r() * 4 | 0]); return g; };
  G.PITS.forEach(([x, z], i) => {
    const g = new THREE.Group(), add = (geo, mat, o) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = o; m.position.y = o < 3 ? .085 : 0; m.frustumCulled = false; g.add(m); return m; }; g.position.set(x, 0, z); all.add(g);
    const m = add(quad, mark, 1), w = add(quad, wipe, 2), hole = add(inner, under, 3);
    // chalk line where to dig
    const ch = new Geo(); for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) ch.box(.34, .03, .1, -W / 2 + .25 + k * .5, .085, s * D / 2, '#ffffff', .01); for (let k = 0; k < 3; k++) ch.box(.1, .03, .34, s * W / 2, .085, -D / 2 + .3 + k * .55, '#ffffff', .01); } for (const s of [-1, 1]) ch.box(1.1, .03, .12, 0, .085, 0, '#ffffff', .01, 0, s * .7); const chalk = ch.mesh(G.matte, false); g.add(chalk);
    const rim = lumps(70 + i, 34, soil, (q, r, k, c) => { const t = k / 34 * 6.283, a = Math.cos(t), b = Math.sin(t), e = Math.max(Math.abs(a) / (W / 2 + .1), Math.abs(b) / (D / 2 + .1)); q.box(.24 + r() * .24, .14 + r() * .14, .24 + r() * .24, a / e, .1, b / e, c, .06, 0, r() * 3); }).mesh(); g.add(rim);
    const side = Math.sign(x), heap = lumps(80 + i, 20, soil, (q, r, k, c) => { const a = r() * 6.28, d = Math.sqrt(r()) * .75; q.box(.4 + r() * .3, .3 + r() * .25, .4 + r() * .3, Math.cos(a) * d, .2 + (1 - d) * .62, Math.sin(a) * d, c, .1, 0, r() * 3); }).box(1.3, .5, 1.3, 0, .2, 0, soil[0], .24).mesh(); heap.position.set(side * 2, 0, -.5); g.add(heap);
    const rocks = lumps(90 + i, 60, stone, (q, r, k, c) => q.box(.26 + r() * .2, .2 + r() * .16, .26 + r() * .2, (r() - .5) * (W - .3), -.08 + r() * .1, (r() - .5) * (D - .3), c, .07, r(), r() * 3)).box(W, .3, D, 0, -.2, 0, '#8d94a0', .02).mesh(under, false); rocks.renderOrder = 4; g.add(rocks);
    const cg = new Geo(); cg.box(W - .02, .3, D - .02, 0, -.15, 0, '#d5dae1', .03); const con = cg.mesh(under, false); con.renderOrder = 5; g.add(con); const blob = new Geo(); blob.cyl(.62, .1, 0, 0, 0, '#dfe4ea', 'y', .5, 20); const bl = blob.mesh(under, false); bl.renderOrder = 5; g.add(bl);
    pits.push({ i, x, z, g, mark: m, wipe: w, hole, chalk, rim, heap, rocks, con, bl, heapAt: { x: x + side * 2, z: z - .5 }, n: 0, rock: 0, wet: 0, depth: 0, fill: 0, pour: 0, up: 0 });
  });
  // the tower with stones; its mouth hangs over the place to stop
  const [tx, tz] = G.TOWER.at, t = new Geo(), B = '#2f86f0'; for (const a of [-1, 1]) for (const b of [-1, 1]) t.box(.24, 3.4, .24, tx + a * .95, 1.7, tz + b * .95, '#ffffff', .04); for (const b of [-1, 1]) t.box(.14, .14, 2.2, tx, 1.2, tz + b * .95, '#cfd5dd', .03, 0, Math.PI / 2).box(.14, .14, 2.2, tx + b * .95, 1.2, tz, '#cfd5dd', .03);
  t.box(2.5, 1.5, 2.5, tx, 4, tz, B, .14).box(2.7, .22, 2.7, tx, 4.75, tz, '#ffd23f', .06).box(1.6, .5, 1.6, tx, 3.1, tz, '#1c5fb8', .14); for (let i = 0; i < 3; i++) t.box(.36, .36, .08, tx - .6 + i * .6, 4, tz + 1.27, stone[i], .08, 0, 0, .4); for (let i = 0; i < 3; i++) t.box(.08, .36, .36, tx + 1.27, 4.05, tz - .6 + i * .6, stone[i], .08, .4); { const r = rng(5); for (let i = 0; i < 26; i++) t.box(.4 + r() * .25, .35, .4 + r() * .25, tx - .9 + r() * 1.8, 4.9 + r() * .3, tz - .9 + r() * 1.8, stone[r() * 4 | 0], .1, r(), r() * 3); for (let i = 0; i < 16; i++) t.box(.2 + r() * .3, .2, .2 + r() * .3, tx - 1 + r() * 2, .12, tz - 1 + r() * 2, stone[r() * 4 | 0], .07, 0, r() * 3); }
  t.box(2.1, .1, .9, tx + 1.75, 3.05, tz + .1, '#9aa1ad', .03, 0, 0, -.32).box(2.1, .3, .1, tx + 1.75, 3.18, tz - .34, '#ffd23f', .03, 0, 0, -.32).box(2.1, .3, .1, tx + 1.75, 3.18, tz + .54, '#ffd23f', .03, 0, 0, -.32); scene.add(t.mesh(G.shiny));
  for (const s of [-1, 1]) { const g = new Geo(), [ux, uz] = G.TOWER.under; g.box(.14, .03, 4.6, ux + s * 1.5, .06, uz, '#ffffff', .01); scene.add(g.mesh(G.matte, false)); }
  const mouth = V(tx + 2.8, 2.75, tz + .1), N = 26, rock = new THREE.InstancedMesh(rbox(.24, .2, .22, .06), new THREE.MeshLambertMaterial(), N), o = new THREE.Object3D(), fly = []; rock.count = 0; rock.frustumCulled = false; rock.castShadow = true; { const c = new THREE.Color(); for (let i = 0; i < N; i++) rock.setColorAt(i, c.set(stone[i % 4])); } scene.add(rock);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(.16, .24, 1, 12).translate(0, -.5, 0), new THREE.MeshLambertMaterial({ color: '#dfe4ea' })); stream.visible = false; stream.renderOrder = 6; scene.add(stream);
  const deepOf = p => p.n / SCOOPS;
  return {
    pits, SCOOPS, mouth, all,
    reset() { all.visible = false; fly.length = 0; stream.visible = false; for (const p of pits) { Object.assign(p, { n: 0, rock: 0, wet: 0, up: 0 }); this.still(p); } },
    still(p) { p.depth = deepOf(p); p.fill = p.rock; p.pour = p.wet; },
    // is it an open hole now, for somebody on foot
    open: p => p.n > 0 && !p.wet,
    get: () => pits.map(p => [p.n, p.rock, p.wet]), set(a) { pits.forEach((p, i) => { const q = a && a[i]; if (Array.isArray(q)) { p.n = clamp(q[0] | 0, 0, SCOOPS); p.rock = q[1] && p.n === SCOOPS ? 1 : 0; p.wet = q[2] && p.rock ? 1 : 0; } this.still(p); }); },
    // stones on their way: from and to are asked for while they fly
    throwRocks(n, time, from, to) { for (let i = 0; i < n; i++) fly.push({ t: -i / n * time, from, to, dx: rand(-.6, .6), dz: rand(-.6, .6), a: null, r: rand(0, 6) }); },
    stream(at, y) { stream.visible = !!at; if (at) { stream.position.copy(at); stream.scale.set(1 + .1 * Math.sin(performance.now() * .03), Math.max(.05, at.y - y), 1); } },
    level: p => p.wet || p.pour ? lerp(-.3, .1, p.pour) : lerp(-DEEP, -.3, p.fill),
    update(dt) {
      let n = 0; for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt; if (f.t < 0) continue; if (!f.a) f.a = f.from(); const k = f.t / .55, b = f.to(); if (k >= 1) { fly.splice(i, 1); continue; } if (n < N) { o.position.set(lerp(f.a.x, b.x + f.dx, k), lerp(f.a.y, b.y, k * k), lerp(f.a.z, b.z + f.dz, k)); o.rotation.set(f.r + k * 5, f.r, k * 4); o.updateMatrix(); rock.setMatrixAt(n++, o.matrix); } } rock.count = n; rock.visible = n > 0; rock.instanceMatrix.needsUpdate = true;
      if (!all.visible) return; for (const p of pits) { p.depth = damp(p.depth, deepOf(p), 9, dt); const d = p.depth, on = d > .02 && p.pour < .999; p.mark.visible = p.wipe.visible = p.hole.visible = on; p.hole.scale.y = Math.max(.02, d); p.chalk.visible = d < .3; p.rim.visible = d > .02; p.rim.scale.y = clamp(d * 1.4, .1); p.heap.visible = d > .1; p.heap.scale.setScalar(.45 + .6 * d); p.rocks.visible = p.fill > .01 && p.pour < .7; p.rocks.position.y = lerp(-DEEP + .02, -.3, p.fill); p.con.visible = p.pour > .02; p.con.position.y = lerp(-.36, .1, p.pour); p.bl.visible = p.pour > .02 && p.pour < .98; p.bl.position.y = p.con.position.y + .02; p.bl.scale.set(1 + p.pour * .3, 1, 1 + p.pour * .2); }
    },
  };
};
