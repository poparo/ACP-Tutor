// How the lift behaves: buttons, doors, travel, and the fault that sends floor 3 back to floor 2.
G.Lift = class {
  constructor(L, hooks) {
    Object.assign(this, { L, hooks, floor: 1, pos: 1, door: 0, want: 0, state: 'idle', wait: .5, lit: new Set(), target: 0, speed: 0, shake: 0, power: 1, flick: 0, disp: '1', arrow: 0, threes: 0, openFor: 0, stall: 0 });
    this.panel = new THREE.Group(); this.buttons = []; this.mats = {};
  }
  buildPanel(tall) {
    if (this.tall === tall) return; this.tall = tall; const p = this.panel; p.clear(); this.buttons = [];
    const steel = this.L.panelMat = this.L.panelMat || (() => { const m = this.hooks.steel.clone(); m.color.set(0xd9d4c4); m.roughness = .36; m.metalness = .55; return m; })(), W = tall ? 3.3 : 5.7, H = tall ? 6.1 : 3.75;
    this.w = W; this.h = H; const plate = new THREE.Mesh(rbox(W, H, .3, .12, 4), steel); plate.receiveShadow = true; p.add(plate);
    const inset = new THREE.Mesh(rbox(W - .34, H - .34, .1, .04), new THREE.MeshStandardMaterial({ color: 0x23352c, roughness: .5, metalness: .2 })); inset.position.z = .125; p.add(inset);
    for (const x of [-1, 1]) for (const y of [-1, 1]) { const s = new THREE.Mesh(merge([at(new THREE.CylinderGeometry(.055, .06, .03, 14), 0, 0, 0, Math.PI / 2), tint(box(.08, .014, .01, 0, 0, .014, 0, 0, x + y), .1)]), new THREE.MeshStandardMaterial({ color: 0xb9b4a2, metalness: .8, roughness: .35, vertexColors: true })); s.position.set(x * (W / 2 - .1), y * (H / 2 - .1), .16); p.add(s); }
    const spec = tall ? [[4, -.7, 2.05], [5, .7, 2.05], [2, -.7, .72], [3, .7, .72], [1, -.7, -.61], ['bell', .7, -.61], ['open', -.7, -2.02], ['close', .7, -2.02]] : [[1, -2.12, .82], [2, -1.06, .82], [3, 0, .82], [4, 1.06, .82], [5, 2.12, .82], ['open', -1.7, -.66], ['close', 0, -.66], ['bell', 1.7, -.66]];
    const names = { open: 'เปิด', close: 'ปิด', bell: 'กระดิ่ง' };
    for (const [id, x, y] of spec) {
      const r = typeof id === 'number' ? (tall ? .55 : .455) : (tall ? .5 : .5), g = new THREE.Group(); g.position.set(x, y, .17); p.add(g);
      const rim = new THREE.Mesh(at(new THREE.CylinderGeometry(r, r + .04, .1, 36), 0, 0, 0, Math.PI / 2), steel); g.add(rim);
      const ringM = new THREE.MeshBasicMaterial({ color: 0x3a120a, fog: false }), ring = new THREE.Mesh(new THREE.TorusGeometry(r * .86, .035, 10, 44), ringM); ring.position.z = .055; g.add(ring);
      const cap = new THREE.Group(); g.add(cap); const capC = id === 'bell' ? '#d8a92e' : '#e8e2cf'; const c = new THREE.Mesh(at(new THREE.CylinderGeometry(r * .76, r * .8, .16, 36), 0, 0, .07, Math.PI / 2), new THREE.MeshStandardMaterial({ color: capC, roughness: .75 })); cap.add(c);
      const face = f => tex(canvas(256, 256, q => { q.fillStyle = f ? '#ffd9a0' : capC; q.fillRect(0, 0, 256, 256); q.fillStyle = q.strokeStyle = f ? '#a3200a' : '#201d17'; q.textAlign = 'center'; q.textBaseline = 'middle'; if (typeof id === 'number') { q.font = '400 168px "Chonburi",serif'; q.fillText(id, 128, 138); } else { const tri = (x, d) => { q.beginPath(); q.moveTo(x, 84); q.lineTo(x + d * 44, 118); q.lineTo(x, 152); q.fill(); }; if (id === 'open') { tri(112, -1); tri(144, 1); q.fillRect(124, 78, 8, 80); } if (id === 'close') { tri(68, 1); tri(188, -1); q.fillRect(124, 78, 8, 80); } if (id === 'bell') { q.beginPath(); q.moveTo(78, 142); q.quadraticCurveTo(96, 128, 96, 100); q.quadraticCurveTo(100, 62, 128, 62); q.quadraticCurveTo(156, 62, 160, 100); q.quadraticCurveTo(160, 128, 178, 142); q.closePath(); q.fill(); q.beginPath(); q.arc(128, 150, 13, 0, 7); q.fill(); } q.font = '700 40px "Bai Jamjuree",sans-serif'; q.fillText(names[id], 128, 194); } }));
      const off = face(false), on = face(true), fm = new THREE.MeshStandardMaterial({ map: off, roughness: .8 }), f = new THREE.Mesh(new THREE.CircleGeometry(r * .75, 36), fm); f.position.z = .152; cap.add(f);
      const hit = new THREE.Mesh(new THREE.CircleGeometry(r * 1.08, 16), new THREE.MeshBasicMaterial({ visible: false })); hit.position.z = .2; hit.userData.id = id; g.add(hit);
      this.buttons.push({ id, cap, ringM, fm, off, on, hit, push: 0, x, y });
    }
  }
  light(id, v) { v ? this.lit.add(id) : this.lit.delete(id); }
  press(id) {
    const b = this.buttons.find(q => q.id === id), S = G.sound; if (b) b.push = 1; S.click(); this.flash = this.flash || {}; this.flash[id] = .45;
    if (id === 'bell') { S.bell(); return; }
    if (id === 'open') { if (this.state === 'idle') { this.want = 1; this.openFor = 0; if (this.door < .98) S.door(); } else S.buzz(); return; }
    if (id === 'close') { if (this.state === 'idle' && this.want) { this.want = 0; S.door(); } return; }
    if (this.state !== 'idle') { S.buzz(); return; }
    if (id === this.floor) { this.want = 1; this.openFor = 0; if (this.door < .98) S.door(); return; }
    this.target = id; this.light(id, true); this.state = 'closing'; this.wait = .55; if (this.want || this.door > 0) { this.want = 0; S.door(); }
  }
  update(dt) {
    const S = G.sound, L = this.L; this.shake *= Math.exp(-dt * 5);
    const d0 = this.door; this.door = clamp(this.door + Math.sign(this.want - this.door) * Math.min(dt * .62, Math.abs(this.want - this.door))); if (d0 > 0 && this.door === 0) { S.thud(.45); this.shake = .35; this.hooks.shut && this.hooks.shut(); }
    let moving = 0;
    if (this.state === 'idle') { this.arrow = 0; if (this.door > .98) { this.openFor += dt; if (this.openFor > 9) { this.want = 0; S.door(); this.openFor = 0; } } else this.openFor = 0; }
    else if (this.state === 'closing') { if (this.door === 0) { this.wait -= dt; if (this.wait <= 0) { this.state = 'moving'; this.dir = Math.sign(this.target - this.pos); this.arrow = this.dir; S.thud(.6); this.shake = .5; this.stall = Math.abs(this.target - this.pos) >= 2 && rand() < .4 ? this.pos + this.dir * rand(.6, 1.2) : 0; this.dest = this.target; } } }
    else if (this.state === 'stalled') { this.wait -= dt; this.power = this.wait > .5 ? .03 : rand() < .5 ? .15 : .7; if (this.wait <= 0) { this.power = 1; this.state = 'moving'; S.thud(.8); this.shake = .8; } }
    else if (this.state === 'moving') {
      const left = Math.abs(this.dest - this.pos), top = .62; this.speed = Math.min(top, this.speed + dt * .55, .07 + left * 1.25); this.pos += this.dir * Math.min(left, this.speed * dt); moving = this.speed / top; this.disp = String(Math.round(this.pos));
      if (this.stall && (this.pos - this.stall) * this.dir > 0) { this.stall = 0; this.state = 'stalled'; this.wait = 1.7; this.speed = 0; this.shake = 1.6; S.thud(1); S.creak(); }
      else if (Math.abs(this.dest - this.pos) < .002) { this.pos = this.dest; this.speed = 0; if (this.dest === 3 && this.threes++ % 2 === 0) { this.state = 'bounce'; this.wait = 0; this.shake = .4; S.ding(true); } else this.arrive(this.dest); }
    } else if (this.state === 'bounce') { // reaches 3, shudders, drops to 2
      this.wait += dt; const w = this.wait; if (w > .7 && w - dt <= .7) { S.thud(1); S.creak(); this.shake = 2.4; } this.power = w > .7 ? (rand() < .4 ? .12 : .75) : 1; this.disp = w < .7 ? '3' : pick(['3', 'E', '?', '2', '-']); this.arrow = w > .7 ? -1 : 0;
      if (w > .9) { const t = clamp((w - .9) / 1.0); this.pos = 3 - t * t * (3 - 2 * t); moving = 1.25; this.shake = Math.max(this.shake, .9); if (t >= 1) { this.power = 1; S.thud(1); this.shake = 2; this.arrive(2, true); } }
    }
    this.moving = moving; if (this.hooks.active()) S.motor(moving); L.shaft.visible = this.pos !== Math.round(this.pos); L.shaftT.offset.y = this.pos + .02;
    if (this.state === 'idle') this.disp = String(this.floor);
    if (rand() < dt * .25) this.flick = rand(.05, .22); this.flick -= dt; this.lamp = this.power * (this.flick > 0 && !G.calm ? rand(.35, .8) : 1);
    L.setDoor(smooth(0, 1, this.door) * .35 + this.door * .65);
    const key = this.disp + this.arrow + (this.arrow && (performance.now() / 300 | 0) % 2); if (key !== this.key) { this.key = key; L.show(this.disp, (performance.now() / 300 | 0) % 2 || !this.arrow ? this.arrow : 0); }
    for (const b of this.buttons) { b.push = Math.max(0, b.push - dt * 4.5); b.cap.position.z = -.085 * smooth(0, .5, b.push); let on = this.lit.has(b.id); if (this.flash && this.flash[b.id] > 0) { this.flash[b.id] -= dt; on = true; } if (b.id === 'open' && this.want && this.door < 1) on = true; if (b.is !== on) { b.is = on; b.fm.map = on ? b.on : b.off; b.fm.emissive.set(on ? 0xffb060 : 0); b.fm.emissiveMap = b.fm.map; b.fm.emissiveIntensity = .75; b.fm.needsUpdate = true; b.ringM.color.set(on ? 0xff5a22 : 0x3a120a); if (on) b.ringM.color.multiplyScalar(2.2); } }
  }
  arrive(n, fault) { this.floor = n; this.pos = n; this.state = 'idle'; this.lit.clear(); this.power = 1; this.disp = String(n); this.shake = Math.max(this.shake, .5); G.sound.ding(fault); this.hooks.arrive(n, fault); this.want = 1; this.openFor = 0; setTimeout(() => G.sound.door(), 350); }
};
