// One character as everybody sees it: any of the family or the monsters, all the same height, with the red glow or the zombie's green, the ice, the shield and so on.
// Ids: 0-3 the family, 4-12 the monsters, in this order. Add new ones at the end.
G.CAST = [...G.WHO.map((w, i) => ({ name: w.name, make: () => new G.Person(i), person: true })), ...G.ORDER.map(id => ({ name: G.KIND[id].name, make: () => G.monster(id), id }))];
{
  const TALL = 1.5, GREEN = new THREE.Color(.33, 1, .34); let wetM, zEye, zGlow, zArm, lipM;
  // where the eyes are, in the little cubes of the part they are on: [part, [x, y, wide, high], ...], z = their front. Same order as G.CAST; the cockroach has its own head.
  const KID = ['head', 10, [2, 4, 2, 2], [7, 4, 2, 2]], EYES = [KID, KID, ['head', 10, [2, 5, 2, 2], [7, 5, 2, 2]], KID, ['body', 7, [1, 5, 3, 3], [5, 5, 3, 3]], ['body', 10, [2, 8, 3, 4], [7, 8, 3, 4]], ['lid', 10, [1, 3, 4, 4], [8, 3, 4, 4]], ['body', 11, [4, 8, 3, 2]], ['body', 9, [3, 6, 2, 2], [7, 6, 2, 2]], ['body', 11, [2, 19, 3, 3], [7, 19, 3, 3]], ['head', 11, [2, 5, 3, 3], [8, 5, 3, 3]], null, ['head', 12, [2, 6, 3, 2], [10, 6, 3, 2]]];
  // mouths that are not simply under the eyes: [part, x, y, front, wide]; 6 the bin, 7 the lantern, 12 the demon king
  const LIPS = { 6: ['body', 5.5, 9.6, 11, 9], 7: ['body', 5.5, 5.6, 11.4, 10], 12: ['head', 7.5, 3, 12.4, 8] };
  let ice, iceIn, iceM, edgeM, ringG, coneG, ballG, ballM; const ring = {};
  const shared = () => { if (ice) return; ice = new THREE.BoxGeometry(1.25, 1.8, 1.25); iceIn = new THREE.EdgesGeometry(ice); iceM = new THREE.MeshLambertMaterial({ color: 0x8fdcff, transparent: true, opacity: .55, emissive: 0x1c5f96, depthWrite: false }); edgeM = new THREE.LineBasicMaterial({ color: 0xffffff }); ringG = new THREE.RingGeometry(.5, .66, 28); ringG.rotateX(-Math.PI / 2); coneG = new THREE.ConeGeometry(.2, .36, 4); coneG.rotateX(Math.PI); ballG = new THREE.IcosahedronGeometry(1, 1); ballM = new THREE.MeshLambertMaterial({ color: 0xffdf5a, transparent: true, opacity: .3, emissive: 0x8a6a00, depthWrite: false, flatShading: true }); };
  const flat = c => ring[c] || (ring[c] = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false }));
  G.Body = class {
    constructor(who) {
      shared(); const C = G.CAST[who], m = this.m = C.make(); this.C = C; this.who = who; this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.fit = new THREE.Group(); this.root.add(this.tilt); this.tilt.add(this.fit); this.fit.add(m.group); m.grow = 1; m.update(0, 0);
      if (C.id === 'bug') { this.bug = true; this.fit.scale.setScalar(.56); } else { const b = new THREE.Box3().setFromObject(m.group), k = TALL / Math.max(.3, b.max.y - Math.max(0, b.min.y)), w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * k; this.fit.scale.set(w > 1.7 ? k * 1.7 / w : k, k, w > 1.7 ? k * 1.7 / w : k); this.fit.position.y = -Math.max(0, b.min.y) * k; }
      this.mats = m.mats ? m.mats.map(q => q[0]) : [m.mat]; this.base = this.mats.map(q => q.color.clone()); this.duck = 0; this.t = rand(9); this.air = 0;
      const add = (g, mat, y) => { const o = new THREE.Mesh(g, mat); o.position.y = y; o.visible = false; this.root.add(o); return o; }; this.ice = add(ice, iceM, .9); this.ice.add(new THREE.LineSegments(iceIn, edgeM)); this.ring = add(ringG, flat(0xff2d2d), .04); this.cone = add(coneG, flat(0xff2d2d), 2.1); this.ball = add(ballG, ballM, .8); this.wind = add(ringG, flat(0xffe14a), .1);
      if (!wetM) wetM = new THREE.MeshLambertMaterial({ color: 0x38b6ff, transparent: true, opacity: .42, emissive: 0x0c4a86, depthWrite: false, flatShading: true }); this.wetB = add(ballG, wetM, .8); this.held = G.balloon(.2); this.held.position.set(.52, .95, .25); this.held.visible = false; this.root.add(this.held); if (this.bug) { this.ball.position.y = this.wetB.position.y = .42; this.held.position.set(.42, .5, .2); }
    }
    // what a zombie gets, made the first time: glowing eyes, and arms for those who have none
    infect() {
      if (!zEye) { zEye = new THREE.MeshBasicMaterial({ color: 0xe6ff3c, fog: false }); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(225,255,70,.6)'); g.addColorStop(1, 'rgba(160,255,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); zGlow = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); zArm = new Vox().box(0, 0, 0, 3, 3, 9, '#ffffff').box(0, 0, 9, 1, 2, 1, '#e8ffd8').box(2, 0, 9, 1, 2, 1, '#e8ffd8').geo(.06, [1.5, 1.5, 0]); }
      const m = this.m, parts = m.p || m, eye = (to, x, y, z, w, h, d) => { const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), zEye), g = new THREE.Sprite(zGlow); e.position.set(x, y, z); g.position.set(x, y, z + d); g.scale.setScalar(Math.max(w, h) * 2.4); to.add(e, g); };
      if (this.bug) for (const s of [-1, 1]) eye(m.roach.head, s * .05, .016, .03, .032, .05, .03); else { const [part, z, ...l] = EYES[this.who], on = parts[part], { s, o } = on.geometry.userData; for (const [x, y, w, h] of l) eye(on, (x + w / 2 - o[0]) * s, (y + h / 2 - o[1]) * s, (z - o[2]) * s, w * s * 1.04, h * s * 1.04, s * .7); }
      if (this.C.person) this.zArms = [m.armL, m.armR]; else if (parts.aL && parts.aR) this.zArms = [parts.aL, parts.aR]; else { const mat = this.armM = G.solid(); this.zArms = [-1, 1].map(s => { const a = G.mesh(zArm, mat); a.position.set(s * (this.bug ? .2 : .4), this.bug ? .34 : .8, .3); this.tilt.add(a); return a; }); this.mats = [...this.mats, mat]; this.base.push(new THREE.Color(.75, .85, .6)); this.own = true; } if (parts.club) parts.club.visible = false; this.z = true;
    }
    // the purple mouth of somebody who has just drunk (Who's the Monster?), made the first time: a little under the eyes
    lips(on) {
      if (on && !this.mouth) { if (!lipM) lipM = new THREE.MeshBasicMaterial({ color: 0xb52bff }); const m = this.m, parts = m.p || m, e = this.mouth = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), lipM);
        if (this.bug) { e.scale.set(.13, .06, .09); e.position.set(0, -.07, .03); m.roach.head.add(e); } else { const [part, z, ...l] = EYES[this.who], [to, x, y, f, w] = LIPS[this.who] || [part, l.reduce((t, q) => t + q[0] + q[2] / 2, 0) / l.length, Math.min(...l.map(q => q[1])) - 2, z, 5], on = parts[to], { s, o } = on.geometry.userData; e.scale.set(s * w, s * 2.2, s * 1.4); e.position.set((x - o[0]) * s, (y - o[1]) * s, (f + .6 - o[2]) * s); on.add(e); } }
      if (this.mouth) this.mouth.visible = !!on;
    }
    // the cockroach takes off: its wings are heard by whoever is near
    buzz(a, me) { const up = a.air > 0 && !a.fr && !a.frozen; if (up && !this.up && (!me || Math.hypot(a.x - me.x, a.z - me.z) < 16)) G.sound.fly(a === me ? 1 : .5); this.up = up; }
    // s: crouch frozen side run safe shoes shield ground stun; mark = a ring colour for a human, or 0
    update(dt, s, mark) {
      this.t += dt; const m = this.m, f = !!s.frozen, d = f ? 0 : dt, c = s.side === 'c'; const low = this.bug || s.crouch, B = this.bug ? .85 : 1; this.duck = lerp(this.duck, low ? 1 : 0, Math.min(1, dt * 12)); const k = this.duck, run = f ? 0 : Math.min(1.3, s.run);
      if (this.bug) { const R = m.roach, w = this.wing = f ? this.wing || 0 : lerp(this.wing || 0, s.air > 0 ? 1 : 0, Math.min(1, dt * 10)); R.air = R.open = w > .02 ? w : 0; m.run = f ? 0 : run * 2.4; m.update(d, run); this.fit.rotation.set(-.22 * w, 0, 0); this.fit.position.y = .12 * w; }
      else if (this.C.person) { m.update(d, run); if (k > .01) { m.inner.rotation.x = lerp(m.inner.rotation.x, 1.25, k); m.inner.position.z = -.55 * k; m.inner.position.y = m.inner.position.y * (1 - k) + .2 * k; m.head.rotation.x -= 1 * k; for (const a of [m.armL, m.armR]) a.rotation.x -= 2.1 * k; } else m.inner.position.z = 0; }
      else { m.update(d, run); this.tilt.scale.set(1 + .12 * k, 1 - .52 * k, 1 + .12 * k); }
      if (s.inf && !this.z) this.infect();
      // arms out in front, a little up and down by turns; while it cannot move they hang
      if (this.z) { const w = Math.sin(this.t * 3.2) * .1, hang = s.wet > 0 ? .9 : 0; this.zArms.forEach((a, i) => { const q = (i ? w : -w) + hang * (1 - .5 * k); if (this.own) a.rotation.set(q, 0, 0); else a.rotation.set(-1.5 + q, 0, 0); }); this.tilt.rotation.x = lerp(this.tilt.rotation.x, s.wet > 0 ? .22 : s.dash > 0 ? .34 : .1, Math.min(1, dt * 10)); }
      const up = s.ground || f ? 0 : 1; this.air = lerp(this.air, up, Math.min(1, dt * 14)); if (!this.bug && !k) this.tilt.scale.set(1 - .07 * this.air, 1 + .1 * this.air, 1 - .07 * this.air);
      this.tilt.rotation.z = s.stun > 0 && !f ? Math.sin(this.t * 22) * (s.wet > 0 ? .05 : .12) : this.z ? Math.sin(this.t * 6) * .1 * Math.min(1, run + .25) : 0;
      const p = .5 + .5 * Math.sin(this.t * 5); if (this.z) this.mats.forEach((q, i) => { q.color.copy(this.base[i]).multiply(GREEN); if (s.wet > 0) q.emissive.setRGB(.02, .12, .3); else q.emissive.setRGB(.02, .18 + .05 * p, .02); }); else for (const q of this.mats) if (f) q.emissive.setRGB(.05, .22, .42); else if (c) q.emissive.setRGB(.24 + .2 * p, .01, .005); else if (!m.mats) q.emissive.setScalar(0);
      this.ice.visible = f; this.ice.scale.y = low ? .56 : 1; this.ice.position.y = low ? .5 : .9; this.ring.visible = c || !!mark; this.ring.material = flat(c ? (this.z ? 0x54d63a : 0xff2d2d) : mark || 0xffffff); this.cone.material = flat(this.z ? 0x54d63a : 0xff2d2d); this.wetB.visible = s.wet > 0; this.wetB.scale.setScalar((.95 + .05 * Math.sin(this.t * 9)) * B); this.held.visible = !!s.ball; this.ring.scale.setScalar(c ? 1.15 + .12 * p : 1); this.cone.visible = c; this.cone.rotation.y = this.t * 3; this.cone.position.y = (low ? 1.2 : 2) + .1 * p;
      this.ball.visible = G.shieldOn(s) || (s.safe > 0 && Math.sin(this.t * 24) > 0); this.ball.scale.setScalar((s.shield ? 1.02 : .95) * B); this.ball.rotation.y = this.t; this.wind.visible = s.shoes > 0 || s.dash > 0; this.wind.scale.setScalar(.7 + (this.t * 2.2 % 1) * .7);
    }
  };
}
