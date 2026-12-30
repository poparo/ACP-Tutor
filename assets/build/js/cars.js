// The three vehicles. +z is forward. Each one knows its seat, where its load hangs, and how it moves.
{
  const DARK = '#33363d', GREY = '#8b919c', LIGHT = '#fff4c2';
  const wheel = (r, w, hub) => { const g = new Geo(); g.cyl(r, w, 0, 0, 0, '#2c2e34', 'x', r, 22).cyl(r * .58, w + .04, 0, 0, 0, hub, 'x', r * .58, 18).cyl(r * .2, w + .1, 0, 0, 0, '#ffffff', 'x', r * .2, 10); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.box(w * .96, r * .2, r * .16, 0, Math.cos(a) * r, Math.sin(a) * r, '#25272c', .02, a); } for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.box(w + .06, r * .12, r * .12, 0, Math.cos(a) * r * .4, Math.sin(a) * r * .4, '#ffffff', .02, a); } return g.mesh(G.shiny); };
  const cab = (g, w, d, h, x, y, z, color) => { for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(.1, h, .1, x + a * (w / 2 - .06), y + h / 2, z + b * (d / 2 - .06), color, .03); g.box(w + .24, .14, d + .24, x, y + h + .05, z, color, .07); };
  const face = (g, w, y, z) => { for (const s of [-1, 1]) g.box(.26, .26, .1, s * w, y, z, LIGHT, .08); };

  class Car {
    constructor(type, x, z) { Object.assign(this, { type, x, z, home: [x, z], h: Math.PI, v: 0, spin: 0, back: false, hold: null, group: new THREE.Group(), wheels: [], lean: 0, t: 0, circles: [[0, 1.35], [1.7, .9]], clear: false, smoke: 0 }); this.build(); this.place(); }
    add(g, m = G.shiny) { const q = g.mesh ? g.mesh(m) : g; this.body.add(q); return q; }
    wheelAt(r, w, hub, x, z, steer) { const p = new THREE.Group(), m = wheel(r, w, hub); p.position.set(x, r, z); p.add(m); this.group.add(p); this.wheels.push({ p, m, r, steer }); }
    place() { this.group.position.set(this.x, 0, this.z); this.group.rotation.y = this.h; }
    front(d, y = 0) { return V(this.x + Math.sin(this.h) * d, y, this.z + Math.cos(this.h) * d); }
    // ax, az: where the child pushes, in the world; k: how hard
    drive(dt, a, k) {
      let want = 0, turn = 0;
      if (k > .08) {
        let d = wrap(a - this.h); if (Math.abs(d) > 2.25) this.back = true; else if (Math.abs(d) < 1.7) this.back = false;
        if (this.back) { d = wrap(a + Math.PI - this.h); want = -this.speed * .6 * k; } else want = this.speed * k * clamp(Math.cos(d) * .8 + .45, .25, 1);
        turn = clamp(d * 3.2, -this.turn, this.turn);
      } else this.back = false;
      this.v = damp(this.v, want, want ? 3.2 : 6, dt); this.w = damp(this.w || 0, turn, 9, dt); this.h = wrap(this.h + this.w * dt);
      this.x += Math.sin(this.h) * this.v * dt; this.z += Math.cos(this.h) * this.v * dt;
    }
    update(dt, on) {
      this.t += dt; this.place(); for (const w of this.wheels) { w.m.rotation.x += this.v / w.r * dt; if (w.steer) w.p.rotation.y = damp(w.p.rotation.y, clamp((this.w || 0) * .35 * (this.v < -.1 ? -1 : 1), -.5, .5), 8, dt); }
      const acc = (this.v - (this.pv || 0)) / Math.max(dt, .001); this.pv = this.v; this.lean = damp(this.lean, clamp(-acc * .006, -.05, .05), 6, dt); this.body.rotation.x = this.lean; this.body.position.y = on ? Math.sin(this.t * 38) * .008 + Math.abs(Math.sin(this.t * 9)) * .02 * clamp(Math.abs(this.v) / 3) : 0;
      this.anim(dt, on);
      if (on && (this.smoke -= dt) < 0) { this.smoke = this.v > 1 ? .13 : .32; const p = this.group.localToWorld(V(...this.pipe)); G.bits.put(p, V(rand(-.2, .2), 1.4, rand(-.2, .2)), .1, .8, '#f2f2f2', .4, .26); }
      if (this.hold) this.carry(dt);
    }
  }

  // red tractor with a front loader: walls, door, windows
  class Tractor extends Car {
    build() {
      this.speed = 6.6; this.turn = 2.3; this.seat = [0, 1.02, -.55]; this.pipe = [.32, 2.05, .95]; this.size = 2.6; this.cam = [8.2, 2];
      const b = this.body = new THREE.Group(), R = '#ef3e36', g = new Geo(); this.group.add(b);
      g.box(.95, .72, 1.75, 0, 1.12, .85, R, .14).box(.8, .5, .12, 0, 1.08, 1.75, DARK, .05); for (let i = 0; i < 4; i++) g.box(.7, .05, .05, 0, .92 + i * .11, 1.82, GREY, .02);
      g.box(.7, .4, 2.6, 0, .68, .2, DARK, .08).box(.55, .06, .9, 0, 1.5, .9, '#ffffff', .03); face(g, .34, 1.36, 1.76);
      for (const s of [-1, 1]) g.box(.42, .14, 1.3, s * .86, 1.62, -.62, R, .07).box(.42, .5, .14, s * .86, 1.4, -.02, R, .05);
      g.box(1.2, .16, 1.1, 0, .92, -.6, DARK, .04).box(.62, .14, .55, 0, 1.06, -.72, '#ffd23f', .06).box(.62, .6, .14, 0, 1.38, -1.02, '#ffd23f', .06);
      g.cyl(.05, .8, .32, 1.75, .95, GREY).cyl(.075, .16, .32, 2.06, .95, DARK).cyl(.035, .5, 0, 1.5, -.02, DARK); g.raw(pose(new THREE.TorusGeometry(.19, .035, 8, 18), 0, 1.74, -.08, 1.15), DARK);
      cab(g, 1.35, 1.35, 1.35, 0, 1.15, -.62, R); this.add(g);
      this.wheelAt(.82, .5, '#ffd23f', .92, -.65); this.wheelAt(.82, .5, '#ffd23f', -.92, -.65); this.wheelAt(.46, .34, '#ffd23f', .74, 1.2, 1); this.wheelAt(.46, .34, '#ffd23f', -.74, 1.2, 1);
      const a = this.arm = new THREE.Group(); a.position.set(0, 1.2, .5); const q = new Geo(); for (const s of [-1, 1]) q.box(.13, .2, 1.9, s * .62, -.22, .95, '#ffd23f', .05, .24).box(.12, .12, 1.1, s * .3, -.66, 2.42, GREY, .03); q.box(1.7, .5, .12, 0, -.45, 1.88, '#ffd23f', .04).box(1.35, .12, .12, 0, -.2, .9, DARK, .03); a.add(q.mesh(G.shiny)); b.add(a); this.lift = 0;
    }
    anim(dt) { this.lift = damp(this.lift, this.hold ? 1 : 0, 4, dt); this.arm.rotation.x = -.24 * this.lift + (this.hold ? Math.sin(this.t * 7) * .006 * this.v : 0); }
    // the load lies flat on the forks
    carry(dt) { const p = this.hold, e = this.grab = Math.min(1, (this.grab || 0) + dt * 2.4); this.group.updateMatrixWorld(true); const h = p.userData.depth || 1, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), to = this.arm.localToWorld(V(0, -.5, 2.05 + h / 2)), w = this.arm.getWorldQuaternion(new THREE.Quaternion()).multiply(q); p.position.lerpVectors(p.userData.from.p, to, ease(e)); p.quaternion.slerpQuaternions(p.userData.from.q, w, ease(e)); }
  }

  // blue bulldozer with moving tracks: levels the ground
  class Dozer extends Car {
    build() {
      this.speed = 5.2; this.turn = 2.1; this.seat = [0, 1.12, -.35]; this.pipe = [-.42, 2.0, .95]; this.size = 2.6; this.cam = [8.2, 2];
      const b = this.body = new THREE.Group(), B = '#2f86f0', g = new Geo(); this.group.add(b);
      g.box(1.15, .8, 1.5, 0, 1.2, .75, B, .14).box(.95, .5, .1, 0, 1.18, 1.5, DARK, .05).box(1.35, .5, 2.6, 0, .72, 0, DARK, .08).box(.6, .06, .8, 0, 1.62, .8, '#ffffff', .03); face(g, .4, 1.45, 1.52);
      g.box(1.5, .18, 1.3, 0, 1.0, -.5, B, .06).box(.62, .14, .55, 0, 1.16, -.5, '#ffd23f', .06).box(.62, .6, .14, 0, 1.48, -.82, '#ffd23f', .06).cyl(.055, .7, -.42, 1.75, .95, GREY).cyl(.08, .16, -.42, 2.02, .95, DARK).cyl(.03, .5, .2, 1.45, .02, DARK).ball(.07, .2, 1.72, .02, '#ef3e36').cyl(.03, .5, -.2, 1.45, .02, DARK).ball(.07, -.2, 1.72, .02, '#ef3e36');
      cab(g, 1.45, 1.4, 1.35, 0, 1.25, -.5, B); this.add(g);
      const f = new Geo(); for (const s of [-1, 1]) { f.box(.42, .5, 2.2, s * .95, .5, 0, '#4a4e57', .12); for (const z of [-1.05, 1.05]) f.cyl(.36, .44, s * .95, .47, z, '#ffd23f', 'x').cyl(.12, .5, s * .95, .47, z, '#ffffff', 'x'); for (const z of [-.5, 0, .5]) f.cyl(.19, .46, s * .95, .3, z, '#ffd23f', 'x'); f.box(.12, .14, 1.7, s * .72, .55, 1.3, '#ffd23f', .03); } this.group.add(f.mesh(G.shiny));
      this.nT = 22; this.tr = new THREE.InstancedMesh(rbox(.54, .1, .25, .03), new THREE.MeshLambertMaterial({ color: '#2c2e34' }), this.nT * 2); this.tr.castShadow = true; this.tr.frustumCulled = false; this.group.add(this.tr); this.run = 0; this.tracks(0);
      const a = this.blade = new THREE.Group(); a.position.set(0, .62, 2.0); const q = new Geo(); q.box(3.1, .46, .14, 0, .3, .02, '#ffd23f', .05, -.22).box(3.1, .46, .14, 0, -.06, 0, '#ffd23f', .05, .08).box(3.1, .3, .14, 0, -.38, .1, '#ffc21a', .05, .45).box(3.14, .1, .2, 0, .54, -.02, DARK, .03); for (const s of [-1, 1]) q.box(.1, 1.05, .34, s * 1.54, .05, .08, DARK, .03); for (const x of [-1.05, -.35, .35, 1.05]) q.box(.22, .5, .06, x, .08, .1, DARK, .02, 0, 0, .5); a.add(q.mesh(G.shiny)); this.group.add(a);
      this.circles = [[0, 1.35], [1.5, .9]];
    }
    tracks(d) { this.run += d; const o = new THREE.Object3D(), L = 2.1, r = .47, T = 2 * L + 2 * Math.PI * r; for (let i = 0; i < this.nT * 2; i++) { const s = i < this.nT ? -1 : 1; let u = ((i % this.nT) / this.nT * T + this.run) % T; if (u < 0) u += T; let y, z, a; if (u < L) { y = r; z = -L / 2 + u; a = 0; } else if (u < L + Math.PI * r) { const k = (u - L) / r; y = Math.cos(k) * r; z = L / 2 + Math.sin(k) * r; a = k; } else if (u < 2 * L + Math.PI * r) { y = -r; z = L / 2 - (u - L - Math.PI * r); a = Math.PI; } else { const k = (u - 2 * L - Math.PI * r) / r; y = -Math.cos(k) * r; z = -L / 2 - Math.sin(k) * r; a = Math.PI + k; } o.position.set(s * .95, y + .5, z); o.rotation.set(a, 0, 0); o.updateMatrix(); this.tr.setMatrixAt(i, o.matrix); } this.tr.instanceMatrix.needsUpdate = true; }
    anim(dt) { if (Math.abs(this.v) > .02 || Math.abs(this.w || 0) > .05) this.tracks((this.v || Math.abs(this.w)) * dt); this.push = damp(this.push || 0, this.dig ? 1 : 0, 6, dt); this.blade.position.y = .62 - .1 * this.push + (this.dig ? Math.sin(this.t * 30) * .015 : 0); this.dig = false; }
    carry() { }
  }

  // yellow crane truck: lifts the roof
  class Crane extends Car {
    build() {
      this.speed = 5.6; this.turn = 1.7; this.seat = [.42, 1.22, 1.55]; this.pipe = [-.98, 1.9, .5]; this.size = 3.1; this.cam = [12.5, 3.2]; this.circles = [[-1.2, 1.3], [.6, 1.3], [1.8, 1.1]];
      const b = this.body = new THREE.Group(), Yl = '#ffbf1f', g = new Geo(); this.group.add(b);
      g.box(1.7, .4, 5, 0, .85, -.1, DARK, .08).box(2, .2, 3, 0, 1.1, -1.1, Yl, .06).box(2, .7, 1.3, 0, 1.15, 1.75, Yl, .12).box(1.7, .3, .1, 0, .98, 2.42, DARK, .04); face(g, .74, 1.3, 2.4); g.box(2.1, .22, .2, 0, .68, 2.45, '#ffffff', .05);
      g.box(1.8, .12, .9, 0, 1.2, 1.45, DARK, .04).box(.6, .14, .5, .42, 1.26, 1.4, '#ef3e36', .05).box(.6, .55, .12, .42, 1.55, 1.12, '#ef3e36', .05); g.raw(pose(new THREE.TorusGeometry(.18, .035, 8, 18), .42, 1.86, 1.98, 1.15), DARK); cab(g, 1.95, 1.25, 1.35, 0, 1.45, 1.6, Yl); g.cyl(.06, 1, -.98, 1.5, .5, GREY).box(.3, .14, .3, 0, 3.0, 1.6, '#ff7a1a', .05);
      for (let i = 0; i < 6; i++) g.box(.3, .2, .03, -.85 + i * .34, 1.1, -2.6, i % 2 ? '#ffffff' : '#ef3e36', .01); this.add(g);
      for (const z of [1.7, -.9, -1.9]) for (const s of [-1, 1]) this.wheelAt(.5, .38, '#ffffff', s * .92, z, z > 0);
      const t = new Geo(); t.cyl(.75, .24, 0, 1.3, -1.1, DARK).box(1.4, .8, 1.5, 0, 1.75, -1.25, Yl, .12).box(1.44, .3, .4, 0, 1.6, -1.95, '#ffffff', .06); this.add(t);
      const m = this.boom = new THREE.Group(); m.position.set(0, 2.05, -1.2); const L = this.L = 6.4, q = new Geo(); for (const x of [-1, 1]) for (const y of [-1, 1]) q.box(.09, .09, L, x * .24, y * .24, L / 2, '#ef3e36', .02); for (let i = 0; i < 9; i++) { const z = .4 + i * .7; q.box(.5, .06, .06, 0, .24, z, '#ef3e36', .01).box(.5, .06, .06, 0, -.24, z, '#ef3e36', .01).box(.06, .72, .06, .24, 0, z + .3, '#ef3e36', .01, i % 2 ? .8 : -.8).box(.06, .72, .06, -.24, 0, z + .3, '#ef3e36', .01, i % 2 ? .8 : -.8); } q.cyl(.24, .3, 0, 0, L, DARK, 'x'); m.add(q.mesh(G.shiny)); b.add(m); m.rotation.x = -.78; this.up = .78;
      this.rope = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 6), new THREE.MeshLambertMaterial({ color: '#33363d' })); const h = new Geo(); h.box(.3, .34, .22, 0, .1, 0, '#ef3e36', .06); h.raw(pose(new THREE.TorusGeometry(.14, .045, 8, 14, 4.6), 0, -.2, 0, 0, 0, -.8), DARK); this.hook = h.mesh(G.shiny); this.len = 1.8; this.sw = [0, 0]; this.sv = [0, 0]; G.scene.add(this.rope, this.hook);
    }
    tip() { this.group.updateMatrixWorld(true); return this.boom.localToWorld(V(0, -.2, this.L)); }
    anim(dt) {
      this.up = damp(this.up, this.hold ? 1.0 : .74, 2, dt); this.boom.rotation.x = -this.up; this.len = damp(this.len, this.hold ? 1.3 : 1.7, 2, dt);
      const t = this.tip(), p = this.pt || t.clone(); // the hook swings when the truck moves
      for (const [i, k] of [[0, 'x'], [1, 'z']]) { const v = (t[k] - p[k]) / Math.max(dt, .004), a = clamp((v - (this['l' + k] || 0)) / Math.max(dt, .004), -14, 14); this['l' + k] = v; this.sv[i] += (-this.sw[i] * 9 - this.sv[i] * 1.6 - a * .22) * dt; this.sw[i] = clamp(this.sw[i] + this.sv[i] * dt, -.35, .35); } this.pt = t.clone();
      const d = V(this.sw[0], -1, this.sw[1]).normalize(), e = t.clone().addScaledVector(d, this.len); this.end = e; this.rope.position.copy(t).lerp(e, .5); this.rope.scale.y = this.len; this.rope.quaternion.setFromUnitVectors(V(0, -1, 0), d); this.hook.position.copy(e); this.hook.quaternion.copy(this.rope.quaternion);
    }
    carry(dt) { const p = this.hold, e = this.grab = Math.min(1, (this.grab || 0) + dt * 1.3), q = this.rope.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, this.h, 0))), to = this.end.clone().add(V(0, -.3 - p.userData.tall, 0).applyQuaternion(this.rope.quaternion)); p.position.lerpVectors(p.userData.from.p, to, ease(e)); p.quaternion.slerpQuaternions(p.userData.from.q, q, ease(e)); }
  }
  G.carKit = { Car, Dozer, cab, face, DARK, GREY };
  G.makeCars = () => { const c = { dozer: new Dozer('dozer', 5.6, 11.6), tractor: new Tractor('tractor', 9.4, 11.6), crane: new Crane('crane', 13.6, 11.6), ...G.newCars() }; for (const k in c) G.scene.add(c[k].group); return c; };
}
