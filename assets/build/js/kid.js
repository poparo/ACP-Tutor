// The little builder: orange vest, yellow hard hat. Drawn from our own simple blocks. +z is forward.
G.Kid = class {
  constructor() {
    Object.assign(this, { x: -1.6, z: 10.2, y: 0, h: Math.PI, vy: 0, v: 0, r: .36, t: 0, ph: 0, car: null, hold: null, air: false, wave: 0, act: 0 });
    const SK = '#ffc89a', V1 = '#ff7a1a', SH = '#38b6ff', JE = '#3a4f9e', BO = '#7a4a28', HAT = '#ffd21f', g = this.group = new THREE.Group(), b = this.body = new THREE.Group(); g.add(b);
    const part = (fn, x, y, z, to = b) => { const q = new Geo(); fn(q); const p = new THREE.Group(); p.position.set(x, y, z); p.add(q.mesh(G.shiny)); to.add(p); return p; };
    this.legs = [-1, 1].map(s => part(q => q.box(.22, .4, .24, 0, -.2, 0, JE, .06).box(.24, .16, .34, 0, -.42, .04, BO, .06), s * .14, .5, 0));
    this.torso = part(q => q.box(.58, .56, .36, 0, .28, 0, SH, .1).box(.62, .5, .4, 0, .27, 0, V1, .1).box(.16, .52, .42, 0, .27, .005, SH, .04).box(.64, .07, .42, 0, .16, 0, '#fff27a', .02).box(.07, .5, .43, -.2, .28, 0, '#fff27a', .02).box(.07, .5, .43, .2, .28, 0, '#fff27a', .02).box(.6, .09, .39, 0, .02, 0, BO, .03).box(.12, .2, .1, .3, -.04, 0, BO, .03).box(.14, .12, .06, 0, .02, .19, '#ffd21f', .02), 0, .5, 0);
    this.arms = [-1, 1].map(s => part(q => q.box(.17, .24, .2, 0, -.08, 0, SH, .06).box(.15, .22, .17, 0, -.27, 0, SK, .06).box(.17, .14, .19, 0, -.41, 0, '#ffffff', .06), s * .38, .5, 0, this.torso));
    this.head = part(q => {
      q.raw(pose(rbox(.62, .56, .56, .16, 3), 0, .28, 0), SK, .03); for (const s of [-1, 1]) q.ball(.052, s * .14, .29, .268, '#2a2320', 1, 1.45, .5).ball(.018, s * .14 + .015, .32, .294, '#ffffff').box(.1, .055, .02, s * .215, .19, .272, '#ff9a8a', .02).box(.09, .14, .12, s * .32, .27, 0, SK, .04);
      q.raw(pose(new THREE.TorusGeometry(.07, .016, 6, 12, Math.PI), 0, .2, .275, 0, 0, Math.PI), '#8a3a2a'); q.box(.64, .3, .5, 0, .34, -.06, '#5a3420', .12);
      q.raw(pose(new THREE.SphereGeometry(.38, 20, 10, 0, 6.283, 0, 1.6), 0, .42, 0), HAT).cyl(.42, .05, 0, .43, 0, HAT, 'y', .42, 24).box(.5, .05, .24, 0, .43, .36, HAT, .024).box(.13, .09, .42, 0, .785, 0, '#ffe56b', .04).box(.16, .14, .03, 0, .56, .355, '#ffffff', .01, -.3);
    }, 0, .56, 0, this.torso);
    this.sock = new THREE.Group(); this.sock.position.set(0, .2, .52); this.torso.add(this.sock);
    const rq = new Geo(); rq.cyl(.035, .5, 0, -.05, 0, '#c98843').box(.05, .05, .3, 0, .2, .1, '#8b919c', .02); this.roller = new THREE.Group(); this.roller.add(rq.mesh()); const rm = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .42, 14), this.ink = new THREE.MeshLambertMaterial({ color: '#e5383b' })); rm.rotation.z = Math.PI / 2; rm.position.set(0, .28, .2); this.roller.add(rm); this.roller.position.set(0, -.42, .08); this.roller.rotation.x = 1.2; this.roller.visible = false; this.arms[1].add(this.roller);
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  }
  update(dt) {
    this.t += dt; const { legs, arms, torso, head } = this, T = this.t, run = clamp(this.v / 4.4), old = this.ph; this.ph += this.v * dt * 2.9; if (Math.floor(old / Math.PI) !== Math.floor(this.ph / Math.PI) && !this.air && !this.car && run > .2) this.step = true;
    let a = [0, 0], l = [0, 0], out = .08, bob = 0;
    if (this.car) { l = [-1.45, -1.45]; a = [-1.15, -1.15]; out = -.12; }
    else if (this.air) { a = [-2.6, -2.6]; l = [.5, -.5]; }
    else { const s = Math.sin(this.ph) * .95 * run; l = [s, -s]; a = [-s * .9, s * .9]; bob = Math.abs(Math.cos(this.ph)) * .07 * run + Math.sin(T * 2.4) * .008; }
    if (this.hold || this.lift) { a = [-1.35, -1.35]; out = .02; }
    if (this.act > 0) { this.act -= dt; a[1] = -2.1 + Math.sin(this.act * 16) * .55; }
    else if (this.roller.visible && !this.car && !this.air) a[1] = -.55 + a[1] * .3;
    if (this.wave > 0) { this.wave -= dt; a = [-.1, -2.9]; arms[1].rotation.z = .25 + Math.sin(T * 9) * .35; } else arms[1].rotation.z = damp(arms[1].rotation.z, out, 12, dt); arms[0].rotation.z = damp(arms[0].rotation.z, -out, 12, dt);
    for (const i of [0, 1]) { legs[i].rotation.x = damp(legs[i].rotation.x, l[i], 20, dt); arms[i].rotation.x = damp(arms[i].rotation.x, a[i], 16, dt); }
    torso.rotation.x = damp(torso.rotation.x, this.car ? 0 : run * .12, 8, dt); this.body.position.y = bob; head.rotation.y = damp(head.rotation.y, run < .1 && !this.car ? Math.sin(T * .8) * .25 : 0, 4, dt); head.rotation.x = Math.sin(T * 2.4) * .015;
    if (!this.hop) {
      if (this.car) { const c = this.car, p = c.body.localToWorld(V(...c.seat)); this.group.position.set(p.x, p.y - .42, p.z); this.group.rotation.set(0, c.h, 0); this.x = c.x; this.z = c.z; }
      else { this.group.position.set(this.x, this.y, this.z); this.group.rotation.set(0, this.h, 0); }
    }
  }
};
