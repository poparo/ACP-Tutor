// The three vehicles for the ground work: orange digger, green dump truck, purple mixer.
{
  const { Car, Dozer, cab, face, DARK, GREY } = G.carKit, RED = '#ef3e36', YEL = '#ffd23f', WHITE = '#ffffff';
  const chair = (g, x, y, z, c = YEL) => g.box(.6, .14, .5, x, y, z, c, .05).box(.6, .55, .12, x, y + .29, z - .28, c, .05);
  const wheelRing = (g, x, y, z) => g.raw(pose(new THREE.TorusGeometry(.18, .035, 8, 18), x, y, z, 1.15), DARK);

  // ---------- digger: the whole top turns, the arm bends at two places ----------
  const A = 2.55, B = 1.95, PX = .42, PY = 1.5, PZ = .5; // arm lengths and where the arm starts
  class Digger extends Dozer {
    build() {
      this.speed = 5; this.turn = 2.1; this.seat = [-.38, 1.4, -.05]; this.pipe = [-.6, 2.2, -1.1]; this.size = 2.6; this.cam = [9.6, 2.2]; this.circles = [[0, 1.35], [1.2, 1]];
      const O = '#ff8a1f', f = new Geo(); for (const s of [-1, 1]) { f.box(.42, .5, 2.2, s * .95, .5, 0, '#4a4e57', .12); for (const z of [-1.05, 1.05]) f.cyl(.36, .44, s * .95, .47, z, O, 'x').cyl(.12, .5, s * .95, .47, z, WHITE, 'x'); for (const z of [-.5, 0, .5]) f.cyl(.19, .46, s * .95, .3, z, O, 'x'); }
      f.box(1.5, .3, 1.5, 0, .62, 0, DARK, .08).cyl(.62, .3, 0, .86, 0, GREY); this.group.add(f.mesh(G.shiny));
      this.nT = 22; this.tr = new THREE.InstancedMesh(rbox(.54, .1, .25, .03), new THREE.MeshLambertMaterial({ color: '#2c2e34' }), this.nT * 2); this.tr.castShadow = true; this.tr.frustumCulled = false; this.group.add(this.tr); this.run = 0; this.tracks(0);
      const b = this.body = new THREE.Group(), g = new Geo(); this.group.add(b);
      g.box(1.9, .22, 2.3, 0, 1.08, -.25, DARK, .06).box(.8, .8, 1.5, .5, 1.55, -.6, O, .12).box(1.9, .85, .8, 0, 1.55, -1.1, O, .16).box(1.7, .5, .18, 0, 1.45, -1.52, WHITE, .06); for (let i = 0; i < 6; i++) g.box(.26, .16, .03, -.65 + i * .26, 1.45, -1.62, i % 2 ? WHITE : RED, .01);
      g.cyl(.055, .5, -.6, 2.1, -1.1, GREY).cyl(.08, .14, -.6, 2.36, -1.1, DARK); chair(g, -.38, 1.32, -.1); for (const x of [-.7, -.06]) g.cyl(.03, .4, x, 1.4, .4, DARK).ball(.07, x, 1.62, .4, RED);
      const c = new Geo(); cab(c, 1.05, 1.35, 1.4, 0, 0, 0, O); const q = c.mesh(G.shiny); q.position.set(-.42, 1.15, 0); b.add(q); face(g, .78, 1.25, .92); g.box(.3, .5, .5, PX, PY - .2, PZ - .1, DARK, .06); this.add(g);
      const bar = (L, w, col) => { const k = new Geo(); k.box(w, .34, L + .2, 0, 0, L / 2, col, .1).cyl(.2, w + .12, 0, 0, 0, DARK, 'x').cyl(.17, w + .12, 0, 0, L, DARK, 'x').box(.1, .1, L * .7, 0, .27, L * .42, GREY, .03); return k.mesh(G.shiny); };
      this.boom = new THREE.Group(); this.boom.position.set(PX, PY, PZ); this.boom.add(bar(A, .34, O)); this.arm = new THREE.Group(); this.arm.position.z = A; this.arm.add(bar(B, .28, O)); this.boom.add(this.arm); this.bucket = new THREE.Group(); this.bucket.position.z = B; this.arm.add(this.bucket); b.add(this.boom);
      const k = new Geo(); k.box(1, .62, .1, 0, -.3, .38, YEL, .04).box(1, .1, .72, 0, -.62, .06, YEL, .04).box(.5, .2, .4, 0, -.02, .16, DARK, .05); for (const s of [-1, 1]) k.box(.08, .58, .72, s * .48, -.34, .06, YEL, .04); for (const x of [-.36, -.12, .12, .36]) k.box(.12, .1, .24, x, -.62, -.36, WHITE, .02);
      const m = k.mesh(G.shiny), s = new Geo(); s.box(.84, .5, .6, 0, -.32, .02, '#8a5a34', .16).box(.5, .3, .4, .1, -.3, -.22, '#9c6a3f', .12); this.soil = s.mesh(); this.bucket.add(m, this.soil); this.soil.visible = false; m.renderOrder = this.soil.renderOrder = 6; // seen inside the hole
      this.rest = { yaw: 0, r: 2.5, y: 1.55, c: .75 }; this.p = { ...this.rest };
    }
    // where a point is, as the arm sees it
    see(x, z) { const dx = x - this.x, dz = z - this.z, c = Math.cos(this.h), s = Math.sin(this.h), X = dx * c - dz * s, Z = dx * s + dz * c, d = Math.max(1.2, Math.hypot(X, Z)); return { yaw: wrap(Math.atan2(X, Z) - Math.asin(PX / d)), r: clamp(Math.sqrt(d * d - PX * PX) - PZ, 1.4, 4) }; }
    pose() {
      const p = this.p, y = p.y - PY, D = clamp(Math.hypot(p.r, y), .75, A + B - .03), e = Math.atan2(y, p.r), a = e + Math.acos(clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1)), g = Math.PI - Math.acos(clamp((A * A + B * B - D * D) / (2 * A * B), -1, 1));
      this.body.rotation.y = p.yaw; this.boom.rotation.x = -a; this.arm.rotation.x = g; this.bucket.rotation.x = p.c + a - g;
    }
    // one scoop: out, down, pull, up, turn, drop
    dig(at, heap, depth, bite, drop, end) {
      const a = this.see(at.x, at.z), h = this.see(heap.x, heap.z), near = q => { let d = wrap(q - a.yaw); return a.yaw + d; }, hy = near(h.yaw), P0 = { ...this.p }, low = .62 - depth; P0.yaw = a.yaw + wrap(P0.yaw - a.yaw);
      const K = [[0, P0], [.2, { yaw: a.yaw, r: Math.min(4.1, a.r + .55), y: 1.3, c: -.25 }], [.36, { yaw: a.yaw, r: Math.min(4.05, a.r + .5), y: low, c: 0 }], [.52, { yaw: a.yaw, r: a.r - .35, y: low + .1, c: 1.15 }], [.64, { yaw: a.yaw, r: a.r - .2, y: 1.9, c: 1.35 }], [.8, { yaw: hy, r: h.r, y: 2, c: 1.3 }], [.88, { yaw: hy, r: h.r, y: 1.9, c: -.7 }], [1, { ...this.rest, yaw: a.yaw + (hy - a.yaw) * .3 }]]; let b = 0, d = 0; this.busy = true;
      G.tween(2.1, t => { let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const [t0, u] = K[i - 1], [t1, v] = K[i], k = ease(clamp((t - t0) / (t1 - t0))); for (const q in v) this.p[q] = lerp(u[q], v[q], k); if (t > .46 && !b) { b = 1; this.soil.visible = true; bite(); } if (t > .85 && !d) { d = 1; this.soil.visible = false; drop(this.bucket.localToWorld(V(0, -.4, -.1))); } }, () => { this.busy = false; end(); });
    }
    anim(dt) { if (Math.abs(this.v) > .02 || Math.abs(this.w || 0) > .05) this.tracks((this.v || Math.abs(this.w)) * dt); if (!this.busy) { this.p.yaw = wrap(this.p.yaw); for (const k in this.p) this.p[k] = damp(this.p[k], this.rest[k], 3, dt); } this.pose(); }
    reset() { this.busy = false; this.p = { ...this.rest }; this.soil.visible = false; }
  }

  // ---------- both lorries: the same front, something else on the back ----------
  class Lorry extends Car {
    front_(C) {
      this.speed = 6; this.turn = 1.8; this.seat = [.4, 1.22, 1.45]; this.pipe = [-.98, 2.3, .62]; this.size = 3; this.cam = [10.2, 2.4]; this.circles = [[-1.2, 1.2], [.4, 1.2], [1.6, 1.1]];
      const b = this.body = new THREE.Group(), g = new Geo(); this.group.add(b);
      g.box(1.5, .36, 4.9, 0, .82, -.1, DARK, .08).box(2, .7, 1.4, 0, 1.12, 1.6, C, .14).box(1.6, .32, .1, 0, 1, 2.32, DARK, .04).box(2.1, .22, .2, 0, .66, 2.35, WHITE, .05); for (let i = 0; i < 4; i++) g.box(.24, .06, .05, -.45 + i * .3, 1, 2.38, GREY, .02); face(g, .76, 1.26, 2.3);
      g.box(1.8, .12, .9, 0, 1.2, 1.35, DARK, .04); chair(g, .4, 1.26, 1.3); wheelRing(g, .4, 1.86, 1.86); cab(g, 1.95, 1.3, 1.35, 0, 1.42, 1.5, C); g.cyl(.06, 1.2, -.98, 1.7, .62, GREY).cyl(.09, .14, -.98, 2.3, .62, DARK).box(.3, .14, .3, 0, 2.93, 1.5, '#ff7a1a', .05); this.add(g);
      for (const z of [1.6, -.75, -1.8]) for (const s of [-1, 1]) this.wheelAt(.5, .38, YEL, s * .92, z, z > 0);
    }
    carry() { }
  }

  class Dump extends Lorry {
    build() {
      const C = '#2fae4c', D = '#23913d'; this.front_(C); const t = this.bed = new THREE.Group(), g = new Geo(); t.position.set(0, 1.12, -2.25);
      g.box(2.1, .14, 3.1, 0, .07, 1.5, D, .04).box(2.1, .95, .12, 0, .5, 3, C, .04).box(2.1, .12, .8, 0, 1.0, 3.35, C, .05); for (const s of [-1, 1]) { g.box(.12, .85, 3.1, s * 1, .46, 1.5, C, .04).box(.16, .1, 3.1, s * 1.02, .9, 1.5, WHITE, .03); for (const z of [.4, 1.2, 2, 2.75]) g.box(.08, .8, .14, s * 1.09, .46, z, D, .03); } t.add(g.mesh(G.shiny));
      const q = new Geo(); q.box(1.86, .72, .1, 0, -.38, 0, C, .04).box(1.4, .12, .04, 0, -.38, -.07, WHITE, .02); this.gate = q.mesh(G.shiny); this.gate.position.set(0, .86, -.02); t.add(this.gate);
      const r = rng(8), l = new Geo(); l.box(1.84, .5, 2.8, 0, .25, 1.5, '#a9afb9', .14); for (let i = 0; i < 46; i++) l.box(.26 + r() * .2, .24 + r() * .16, .26 + r() * .2, (r() - .5) * 1.5, .5 + r() * .22, .25 + r() * 2.5, ['#c3c9d2', '#9aa1ad', '#b2b8c2', '#868d99'][r() * 4 | 0], .07, r() * 3, r() * 3); this.load = l.mesh(); this.load.position.y = .14; t.add(this.load); this.body.add(t); this.full = 0; this.tilt = 0; this.anim(0);
    }
    anim(dt) { this.bed.rotation.x = -this.tilt; this.gate.rotation.x = this.tilt * 1.25; this.load.visible = this.full > .02; this.load.scale.set(1, clamp(this.full), 1); if (this.full && this.v) this.load.position.x = Math.sin(this.t * 31) * .008; }
    reset() { this.full = 0; this.tilt = 0; }
  }

  class Mixer extends Lorry {
    build() {
      const C = '#8e5bd0'; this.front_(C); const t = this.drum = new THREE.Group(), g = new Geo(), R = [[-1.75, .5], [-1.2, .72], [-.3, 1.05], [.5, 1.05], [1.15, .62]];
      const at = z => { for (let i = 1; i < R.length; i++) if (z <= R[i][0]) return lerp(R[i - 1][1], R[i][1], (z - R[i - 1][0]) / (R[i][0] - R[i - 1][0])); return R[4][1]; };
      for (let i = 1; i < R.length; i++) { const L = R[i][0] - R[i - 1][0]; g.cyl(R[i - 1][1], L, 0, 0, (R[i][0] + R[i - 1][0]) / 2, i % 2 ? '#fff4d6' : WHITE, 'z', R[i][1], 26); } g.cyl(.56, .16, 0, 0, -1.78, C, 'z', .56, 22).cyl(.36, .02, 0, 0, -1.87, '#4a4e57', 'z', .36, 18);
      for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const z = -1.6 + i * .105, a = k * 2.094 + i * .16, q = at(z) + .02; g.raw(pose(rbox(.34, .09, .16, .03), Math.cos(a) * q, Math.sin(a) * q, z, 0, 0, a + Math.PI / 2), ['#ff5d8f', '#38b6ff', YEL][k]); }
      this.turner = g.mesh(G.shiny); t.add(this.turner); t.position.set(0, 2.05, -.85); t.rotation.x = .2; this.body.add(t);
      const b = new Geo(); b.box(1.5, .5, .3, 0, 1.2, .45, C, .06).box(1.3, .9, .22, 0, 1.45, -2.1, C, .06).box(.9, .12, .5, 0, 2.05, -2.65, DARK, .04); for (const s of [-1, 1]) b.box(.1, 1.1, .1, s * .5, 1.5, -2.5, DARK, .03); this.add(b);
      this.chute = new THREE.Group(); this.chute.position.set(0, 1.78, -2.6); const c = new Geo(); c.box(.62, .08, 1.5, 0, -.02, -.72, GREY, .03); for (const s of [-1, 1]) c.box(.08, .24, 1.5, s * .3, .08, -.72, GREY, .03); this.chute.add(c.mesh(G.shiny)); this.body.add(this.chute); this.slope = 1.05; this.pour = 0; this.mouth = V(0, 0, -1.5);
    }
    anim(dt, on) { this.turner.rotation.z += dt * (this.pour ? 3.4 : on ? 1.1 : .25); this.slope = damp(this.slope, this.pour ? -.62 : 1.05, 5, dt); this.chute.rotation.x = this.slope; }
    reset() { this.pour = 0; this.slope = 1.05; }
  }
  // they wait on the left of the way in
  G.newCars = () => ({ digger: new Digger('digger', -5.6, 11.9), dump: new Dump('dump', -9, 11.9), mixer: new Mixer('mixer', -12.4, 11.9) });
}
