// The broken machines that stand against a wall; the first three are here, the rest in stations-b.js. G.makeStations gives back get(id). Each has a lamp on top: red and blinking until it is fixed, then green.
G.makeStations = (W, mats, { cyl, box, rbox, merge, mesh, std }) => {
  const { steel, darkMetal, rust, sign } = W.k, P = Math.PI, halo = glowTex([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
  const rubber = c => std({ color: c, roughness: .55 }), glow = c => new THREE.MeshBasicMaterial({ color: c });
  const make = (id, name, title, build) => {
    const g = new THREE.Group(), s = { id, name, title, group: g, done: false, lamp: glow(0xffffff) };
    const bulb = new THREE.Mesh(at(new THREE.SphereGeometry(.055, 16, 10), 0, 2.12, .12), s.lamp); g.add(bulb, mesh(merge([cyl(.075, .05, 0, 2.05, .12), box(.05, .2, .05, 0, 1.96, .06)]), darkMetal, false));
    s.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.halo.position.set(0, 2.12, .16); s.halo.scale.setScalar(.9); g.add(s.halo);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(.78, .2), std({ map: sign(512, 130, '#c9b23a', '#1c1a12', [[name, 74, .55]]), roughness: .6 })); o.position.set(0, 1.84, .235); g.add(o); build(g, s);
    s.tick = t => { if (s.anim) s.anim(t); const k = s.done ? .8 : .35 + .65 * Math.max(0, Math.sin(t * 4.2 + g.position.x)); s.lamp.color.setRGB(s.done ? .1 : 1, s.done ? 1 : .1, s.done ? .35 : .05).multiplyScalar(.25 + k * 1.6); s.halo.material.color.copy(s.lamp.color).multiplyScalar(.45); };
    s.put = r => { const [x, q, a, b] = r.spot; g.position.set(x, 0, q + ZC); g.rotation.y = Math.atan2(a, b); g.visible = true; s.room = r; s.done = false; s.at = V(x + a * .62, 0, q + ZC + b * .62); s.n = V(a, 0, b); };
    return s;
  };
  const case_ = (g, w = .92, h = 1.1, y = 1.2) => { g.add(mesh(merge([box(w, .05, .22, 0, y + h / 2, .11), box(w, .05, .22, 0, y - h / 2, .11), box(.05, h, .22, -w / 2, y, .11), box(.05, h, .22, w / 2, y, .11), box(w, h, .03, 0, y, .015)]), mats.green)); };
  const first = {
    wire: () => make('wire', 'ตู้ไฟ', 'ต่อสายไฟ', (g, s) => {
      case_(g); g.add(mesh(merge([box(.9, 1.06, .03, 0, 0, 0)]).rotateY(-1.9).translate(.62, 1.2, .62), mats.green)); g.add(mesh(merge([box(.12, .9, .06, -.33, 1.2, .06), box(.12, .9, .06, .33, 1.2, .06), ...Array.from({ length: 10 }, (_, i) => box(.05, .05, .05, i % 2 ? .3 : -.3, .86 + (i >> 1) * .17, .11))]), mats.dark));
      s.cords = ['#d8432a', '#e3b02c', '#3f8fc4', '#4ea65f', '#e9e3cf'].map((c, i) => { const y = 1.54 - i * .17, m = rubber(c), loose = new THREE.Group(); const L = (x, s) => staticTube([V(x, y, .12), V(x + s * .1, y - .02, .2), V(x + s * .17, y - .13, .23), V(x + s * (.14 + i * .012), y - .27, .2)], { R: 10, S: 7, rad: () => .013 }); loose.add(mesh(merge([L(-.3, 1), L(.3, -1)]), m)); const fixed = mesh(staticTube([V(-.3, y, .12), V(-.14, y - .03, .2), V(.12, y - .05, .21), V(.3, y, .12)], { R: 14, S: 7, rad: () => .015 }), m); g.add(loose, fixed); return { loose, fixed }; });
      s.show = d => s.cords.forEach(c => { c.loose.visible = !d; c.fixed.visible = d; });
    }),
    lamp: () => make('lamp', 'แผงสัญญาณ', 'จำลำดับไฟ', (g, s) => {
      case_(g); g.add(mesh(box(.84, 1.02, .05, 0, 1.2, .12), mats.dark)); s.bulbs = ['#d8432a', '#e3b02c', '#4ea65f', '#3f8fc4', '#c77fd0', '#e9e3cf'].map((c, i) => { const m = glow(c), x = (i % 2 - .5) * .36, y = 1.52 - (i >> 1) * .31; g.add(new THREE.Mesh(at(new THREE.SphereGeometry(.105, 22, 12), x, y, .14), m)); return { m, c: new THREE.Color(c) }; }); g.add(mesh(merge(s.bulbs.map((_, i) => at(new THREE.TorusGeometry(.118, .018, 8, 28), (i % 2 - .5) * .36, 1.52 - (i >> 1) * .31, .15))), steel));
      s.show = d => s.bulbs.forEach(b => b.m.color.copy(b.c).multiplyScalar(d ? 1.3 : .16));
    }),
    pipe: () => make('pipe', 'ท่อน้ำ', 'หมุนท่อน้ำ', (g, s) => {
      const j = (x, y) => at(new THREE.SphereGeometry(.085, 16, 10), x, y, .16); g.add(mesh(merge([cyl(.06, 1.9, -.42, .95, .16), cyl(.06, 1.05, .1, 1.15, .16), cyl(.06, 1.2, .42, .6, .16), cyl(.06, .52, -.16, 1.66, .16, 0, P / 2), cyl(.06, .52, -.16, .66, .16, 0, P / 2), cyl(.06, .34, .26, 1.18, .16, 0, P / 2), j(-.42, 1.66), j(.1, 1.66), j(.1, .66), j(-.42, .66), j(.1, 1.18), j(.42, 1.18)]), rust)); g.add(mesh(merge([box(1.05, .06, .05, 0, 1.4, .04), box(1.05, .06, .05, 0, .9, .04)]), darkMetal));
      s.wheel = mesh(merge([at(new THREE.TorusGeometry(.17, .022, 10, 32), 0, 0, 0), box(.32, .03, .025), box(.03, .32, .025), cyl(.035, .08, 0, 0, 0, P / 2)]), mats.red); s.wheel.position.set(.1, 1.42, .3); g.add(s.wheel); const dial = mesh(cyl(.11, .05, .42, 1.42, .2, P / 2), mats.white); g.add(dial, mesh(box(.012, .09, .01, .42, 1.45, .23, 0, 0, .6), mats.dark, false), mesh(cyl(.02, .3, .42, 1.3, .16), rust));
      s.show = () => {};
    })
  }, all = { ...first, ...G.moreStations({ make, case_, W, mats, cyl, box, merge, mesh, std }) }, made = {};
  return id => made[id] || (made[id] = all[id]());
};
