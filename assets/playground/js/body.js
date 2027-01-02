// One character as everybody sees it: any of the family or the monsters, all the same height, with the red glow, the ice, the shield and so on.
// Ids: 0-3 the family, 4-12 the monsters, in this order. Add new ones at the end.
G.CAST = [...G.WHO.map((w, i) => ({ name: w.name, make: () => new G.Person(i), person: true })), ...G.ORDER.map(id => ({ name: G.KIND[id].name, make: () => G.monster(id), id }))];
{
  const TALL = 1.5; let ice, iceIn, iceM, edgeM, ringG, coneG, ballG, ballM; const ring = {};
  const shared = () => { if (ice) return; ice = new THREE.BoxGeometry(1.25, 1.8, 1.25); iceIn = new THREE.EdgesGeometry(ice); iceM = new THREE.MeshLambertMaterial({ color: 0x8fdcff, transparent: true, opacity: .55, emissive: 0x1c5f96, depthWrite: false }); edgeM = new THREE.LineBasicMaterial({ color: 0xffffff }); ringG = new THREE.RingGeometry(.5, .66, 28); ringG.rotateX(-Math.PI / 2); coneG = new THREE.ConeGeometry(.2, .36, 4); coneG.rotateX(Math.PI); ballG = new THREE.IcosahedronGeometry(1, 1); ballM = new THREE.MeshLambertMaterial({ color: 0xffdf5a, transparent: true, opacity: .3, emissive: 0x8a6a00, depthWrite: false, flatShading: true }); };
  const flat = c => ring[c] || (ring[c] = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false }));
  G.Body = class {
    constructor(who) {
      shared(); const C = G.CAST[who], m = this.m = C.make(); this.C = C; this.who = who; this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.fit = new THREE.Group(); this.root.add(this.tilt); this.tilt.add(this.fit); this.fit.add(m.group); m.grow = 1; m.update(0, 0);
      if (C.id === 'bug') { this.bug = true; this.fit.scale.setScalar(.56); } else { const b = new THREE.Box3().setFromObject(m.group), k = TALL / Math.max(.3, b.max.y - Math.max(0, b.min.y)), w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * k; this.fit.scale.set(w > 1.7 ? k * 1.7 / w : k, k, w > 1.7 ? k * 1.7 / w : k); this.fit.position.y = -Math.max(0, b.min.y) * k; }
      this.mats = m.mats ? m.mats.map(q => q[0]) : [m.mat]; this.duck = 0; this.t = rand(9); this.air = 0;
      const add = (g, mat, y) => { const o = new THREE.Mesh(g, mat); o.position.y = y; o.visible = false; this.root.add(o); return o; }; this.ice = add(ice, iceM, .9); this.ice.add(new THREE.LineSegments(iceIn, edgeM)); this.ring = add(ringG, flat(0xff2d2d), .04); this.cone = add(coneG, flat(0xff2d2d), 2.1); this.ball = add(ballG, ballM, .8); this.wind = add(ringG, flat(0xffe14a), .1);
    }
    // s: crouch frozen side run safe shoes shield ground stun; mark = a ring colour for a human, or 0
    update(dt, s, mark) {
      this.t += dt; const m = this.m, f = !!s.frozen, d = f ? 0 : dt, c = s.side === 'c'; this.duck = lerp(this.duck, s.crouch ? 1 : 0, Math.min(1, dt * 12)); const k = this.duck, run = f ? 0 : Math.min(1.3, s.run);
      if (this.bug) { m.run = f ? 0 : run * 2.4; m.update(d, run); const a = lerp(-1.12, 0, k); this.fit.rotation.x = a; this.fit.position.set(0, lerp(.72, 0, k), lerp(-.1, 0, k)); this.fit.scale.setScalar(lerp(.56, .46, k)); }
      else if (this.C.person) { m.update(d, run); if (k > .01) { m.inner.rotation.x = lerp(m.inner.rotation.x, 1.25, k); m.inner.position.z = -.55 * k; m.inner.position.y = m.inner.position.y * (1 - k) + .2 * k; m.head.rotation.x -= 1 * k; for (const a of [m.armL, m.armR]) a.rotation.x -= 2.1 * k; } else m.inner.position.z = 0; }
      else { m.update(d, run); this.tilt.scale.set(1 + .12 * k, 1 - .52 * k, 1 + .12 * k); }
      const up = s.ground || f ? 0 : 1; this.air = lerp(this.air, up, Math.min(1, dt * 14)); if (!this.bug && !k) this.tilt.scale.set(1 - .07 * this.air, 1 + .1 * this.air, 1 - .07 * this.air);
      this.tilt.rotation.z = s.stun > 0 && !f ? Math.sin(this.t * 22) * .12 : 0;
      const p = .5 + .5 * Math.sin(this.t * 5); for (const q of this.mats) if (f) q.emissive.setRGB(.05, .22, .42); else if (c) q.emissive.setRGB(.24 + .2 * p, .01, .005); else if (!m.mats) q.emissive.setScalar(0);
      this.ice.visible = f; this.ice.scale.y = s.crouch ? .56 : 1; this.ice.position.y = s.crouch ? .5 : .9; this.ring.visible = c || !!mark; this.ring.material = flat(c ? 0xff2d2d : mark || 0xffffff); this.ring.scale.setScalar(c ? 1.15 + .12 * p : 1); this.cone.visible = c; this.cone.rotation.y = this.t * 3; this.cone.position.y = (s.crouch ? 1.2 : 2) + .1 * p;
      this.ball.visible = !!s.shield || (s.safe > 0 && Math.sin(this.t * 24) > 0); this.ball.scale.setScalar(s.shield ? 1.02 : .95); this.ball.rotation.y = this.t; this.wind.visible = s.shoes > 0; this.wind.scale.setScalar(.7 + (this.t * 2.2 % 1) * .7);
    }
  };
}
