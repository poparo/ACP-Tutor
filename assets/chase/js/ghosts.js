// Two original ghosts. All movement is worked out live: feet and hands are planted, then limbs are solved to reach them.
G.ghostMats = () => {
  const skinC = canvas(256, 256, g => {
    g.fillStyle = '#a3a18c'; g.fillRect(0, 0, 256, 256); const r = rng(9); g.lineCap = 'round';
    for (let i = 0; i < 16; i++) { let x = r() * 256, y = r() * 256, a = r() * 6; g.strokeStyle = `rgba(58,66,84,${.16 + r() * .2})`; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { a += (r() - .5) * 1.2; x += Math.cos(a) * 8; y += Math.sin(a) * 8; g.lineTo(x, y); } g.stroke(); }
    pixels(g, 256, 256, (x, y, c) => { const k = .62 + noise(x * 1.3, y * 1.3) * .5 + (noise(x * 6, y * 6) - .5) * .2, m = smooth(.56, .8, noise(x * .8 + 60, y * .8)); c[0] *= k * (1 - m * .35); c[1] *= k * (1 - m * .42); c[2] *= k * (1 - m * .36); });
  });
  const clothC = (base, dirt) => canvas(256, 256, g => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); pixels(g, 256, 256, (x, y, c) => { const weave = ((x >> 1) + (y >> 1)) % 2 ? 1.06 : .92, k = (.56 + noise(x * 1.1, y * 1.1) * .62) * weave, m = smooth(.5, .74, noise(x * .7 + 11, y * .7 + 88)) * dirt; c[0] = lerp(c[0] * k, 38, m); c[1] = lerp(c[1] * k, 32, m); c[2] = lerp(c[2] * k, 22, m); }); });
  const m = (c, o) => { const t = tex(c); return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.4, roughness: .85, vertexColors: true, ...o }); };
  return { skin: m(skinC, { roughness: .5, bumpScale: 1 }), overall: m(clothC('#6a6748', .8), { side: THREE.DoubleSide }), band: m(clothC('#9c9379', .75), { side: THREE.DoubleSide }), white: m(clothC('#d6d0ba', .42), { side: THREE.DoubleSide }), trouser: m(clothC('#6d7279', .4), { side: THREE.DoubleSide }), mop: m(clothC('#8b8468', .9), { roughness: 1 }) };
};
const teethG = (S, up, lo, spread, n, len, seed) => { // crooked teeth along the upper and lower edges of a mouth
  const r = rng(seed), mk = (ay, dir) => { const out = []; for (let i = 0; i < n; i++) { const ax = (i / (n - 1) * 2 - 1) * spread, p = S.point(ax, ay, -.05), l = len * (.65 + r() * .7), g = new THREE.CylinderGeometry(dir < 0 ? .0075 : .0025, dir < 0 ? .002 : .008, l, 6); at(g, p.x, p.y + dir * l * .4, p.z, (r() - .5) * .2, 0, (r() - .5) * .3); const v = .5 + r() * .35; tint(g, v, v * .9, v * .66); out.push(g); } return merge(out); };
  return [mk(up, -1), mk(lo, 1)];
};

// ---- blind janitor: crawls on six arms over floor, wall and ceiling ----
const surfP = u => { u = ((u + 1.5) % 12 + 12) % 12; return u < 3 ? [u - 1.5, 0, 0, 1, 1, 0] : u < 6 ? [HW, u - 3, -1, 0, 0, 1] : u < 9 ? [7.5 - u, CH, 0, -1, -1, 0] : [-HW, 12 - u, 1, 0, 0, -1]; }; // x, y, normal, tangent
G.Blind = class {
  constructor(M) {
    const g = this.group = new THREE.Group(), arm = i => ({ R: 24, S: 9, seed: i + 3, bump: .1, rad: t => { const b = (c, w) => Math.exp(-(((t - c) / w) ** 2)); return .031 + .024 * (1 - smooth(0, .3, t)) + .019 * b(.5, .045) + .011 * b(.68, .1) + .006 * b(.97, .05); }, col: t => .95 - .5 * smooth(.6, 1, t) - .25 * Math.exp(-(((t - .5) / .03) ** 2)), uvs: [1, 4] });
    this.arms = tubes(M.skin, [0, 1, 2, 3, 4, 5].map(arm));
    this.sleeves = tubes(M.overall, [0, 1, 2, 3, 4, 5].map(i => ({ R: 12, S: 14, seed: i + 20, bump: .2, rag: .16, rad: t => .072 + .03 * t + .012 * Math.sin(t * 17), uvs: [1, 1.5], col: t => 1 - .35 * t })));
    this.torso = tubes(M.overall, [{ R: 40, S: 26, seed: 5, bump: .1, uvs: [2, 5], rad: t => { const k = (a, b) => smooth(a, b, t); const w = .13 + .06 * Math.sin(k(0, .3) * 3.1) + .1 * Math.sin(k(.42, 1.02) * 3.1), e = Math.min(1, t * 9, (1 - t) * 14 + .32); return [w * .72 * e, w * 1.06 * e]; }, ridge: (t, s) => Math.exp(-(((s - .5) / .035) ** 2)) * (.17 + .13 * Math.cos(t * 95)) + .03 * Math.cos(t * 60 + s * 9), col: (t, s) => .78 + .22 * Math.cos((s - .5) * 6.28) }]);
    this.neck = tubes(M.skin, [{ R: 16, S: 12, seed: 8, rad: t => .058 - .012 * Math.sin(t * 3.1), ridge: (t, s) => .1 * Math.cos(s * 6.28 * 5), uvs: [1, 2], col: .7 }]);
    this.legs = tubes(M.overall, [0, 1].map(i => ({ R: 16, S: 10, seed: 40 + i, bump: .25, rag: .2, rad: t => [.035 + .02 * Math.sin(t * 8), .085 + .03 * t], uvs: [1, 3], col: t => 1 - .4 * t }))); // empty trouser legs, dragged along
    this.handG = handGeo(1, 1, 1.25); this.hands = [0, 1, 2, 3, 4, 5].map(i => { const m = new THREE.Mesh(this.handG, M.skin); m.castShadow = true; if (i % 2) m.scale.x = -1; g.add(m); return m; });
    for (const b of [this.arms, this.sleeves, this.torso, this.neck, this.legs]) g.add(b.mesh);
    // head
    const mouth = o => [[.36, .36, .07, .36, .13], [-.36, .36, .07, .36, .13], [.42, .15, -.2, .2, .17], [-.42, .15, -.2, .2, .17], [0, -.02, .17, .1, .16], [0, .16, .07, .1, .16], [.76, .0, .09, .22, .12], [-.76, .0, .09, .22, .12], [.82, -.42, -.2, .26, .26], [-.82, -.42, -.2, .26, .26], [0, -.52 - o * .14, -.4 - o * .22, .44 + o * .08, .17 + o * .16], [0, -.29, .05, .4, .05], [0, -.95 - o * .12, .2 + o * .5, .3, .16], [1.25, .4, -.07, .25, .3], [-1.25, .4, -.07, .25, .3], [0, 1.1, .05, 1, .3]];
    const shade = (ax, ay) => { const e = (ax / .46) ** 2 + ((ay + .53) / .19) ** 2, s = Math.min(1, .8 - .4 * Math.exp(-(((Math.abs(ax) - .8) / .25) ** 2 + ((ay + .4) / .25) ** 2))); const k = lerp(.004, s, smooth(.7, 1.4, e)); return [k, k * .97, k * .92]; };
    const sc = [.125, .185, .15], A = sculpt(sc, mouth(0), shade), B = sculpt(sc, mouth(1), (ax, ay) => { const k = lerp(.003, shade(ax, 0)[0], smooth(.75, 1.15, (ax / .5) ** 2 + ((ay + .65) / .3) ** 2)); return [k, k * .97, k * .92]; }); addMorph(A.g, B.g);
    const h = this.head = new THREE.Group(); this.face = new THREE.Mesh(A.g, M.skin); this.face.castShadow = true; h.add(this.face);
    const [tu, tl] = teethG(A, -.37, -.72, .4, 12, .03, 4), ivory = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35 }); h.add(new THREE.Mesh(tu, ivory)); this.jaw = new THREE.Mesh(tl, ivory); h.add(this.jaw);
    // cloth wound over the eyes
    const wrap = (y0, y1, off, tilt, seed) => { const W2 = 60, H2 = 8, p = [], u = [], c = [], ix = []; for (let j = 0; j <= H2; j++) for (let i = 0; i <= W2; i++) { const ax = i / W2 * 6.2832 - Math.PI, t = j / H2, ay = lerp(y0, y1, t) + tilt * Math.sin(ax + 1) + .02 * Math.sin(ax * 5 + seed), ed = Math.sin(t * Math.PI), q = A.point(ax, ay, off * (.35 + .65 * Math.pow(ed, .35)) + (noise(i * 9 + seed * 30, j * 26) - .5) * .05); p.push(q.x, q.y, q.z); u.push(i / W2 * 3, t * .5); const wet = Math.exp(-(((Math.abs(ax) - .42) / .17) ** 2 + ((ay - .12) / .13) ** 2)); const k = (.55 + .45 * ed) * (1 - .8 * wet); c.push(k, k * .97, k * .92); } for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const a = j * (W2 + 1) + i, b = a + 1, d = a + W2 + 1; ix.push(a, b, d, b, d + 1, d); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); o.setIndex(ix); o.computeVertexNormals(); const m = new THREE.Mesh(o, M.band); m.castShadow = true; h.add(m); };
    wrap(-.04, .24, .13, .03, 1); wrap(.12, .44, .16, -.07, 2); wrap(.0, .15, .2, .08, 3);
    g.add(h);
    // wet mop strands for hair, two loose cloth ends, a chain with keys
    const r = rng(3); this.hairAt = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * .3, fr = Math.cos(a) > .5; this.hairAt.push(A.point(a, .95 + r() * .35, .03)); this.hairAt[i].len = (fr ? .13 : .34) + r() * .24; }
    this.hairR = this.hairAt.map(p => new Rope(5, p.len, .9)); this.hair = tubes(M.mop, this.hairAt.map((p, i) => ({ R: 9, S: 5, seed: 60 + i, rad: t => .0165 * (1 - t * .55), bump: .2, uvs: [.3, 1.5], col: t => .9 - t * .5 })));
    this.capG = new THREE.Mesh(sculpt([.128, .188, .153], [[0, 1.2, .06, 2, .4]], () => .55, 24, 14).g, M.mop); this.capG.geometry.setDrawRange(0, 24 * 6 * 4); h.add(this.capG);
    this.tailR = [new Rope(7, .6, .94), new Rope(7, .45, .94)]; this.tail = tubes(M.band, [0, 1].map(i => ({ R: 14, S: 6, seed: 90 + i, rag: .05, rad: () => [.004, .028], uvs: [.3, 2], col: .7 })));
    this.legR = [new Rope(6, .95, .9), new Rope(6, .82, .9)];
    this.chainR = new Rope(12, .72, .95); const metal = new THREE.MeshStandardMaterial({ color: 0x9d8a58, metalness: .85, roughness: .34 }), dark = new THREE.MeshStandardMaterial({ color: 0x55565a, metalness: .8, roughness: .45 });
    const link = new THREE.TorusGeometry(.014, .0038, 6, 10); link.scale(1, 1.6, 1); this.links = new THREE.InstancedMesh(link, dark, 34); this.links.frustumCulled = false; g.add(this.links);
    this.keys = new THREE.Group(); this.keys.add(new THREE.Mesh(new THREE.TorusGeometry(.05, .005, 8, 24), dark)); this.keyList = []; for (let i = 0; i < 7; i++) { const k = new THREE.Mesh(merge([at(new THREE.TorusGeometry(.019, .006, 6, 14), 0, -.02, 0), box(.009, .09, .007, 0, -.082, 0), box(.024, .009, .006, .012, -.112, 0), box(.02, .009, .006, .01, -.096, 0)]), i % 3 ? metal : dark), a = (i / 6 - .5) * 1.9; k.position.set(Math.sin(a) * .05, -Math.cos(a) * .05, i * .004 - .012); k.rotation.z = a * .6; k.scale.setScalar(.95 + i % 3 * .22); this.keys.add(k); this.keyList.push(k); } g.add(this.keys);
    for (const b of [this.hair, this.tail]) g.add(b.mesh);
    // state
    this.z = -19; this.u = 0; this.head2 = 0; this.b = V(); this.nr = V(0, 1, 0); this.f = V(0, 0, 1); this.lat = V(1, 0, 0);
    this.feet = [[.62, .62], [.5, -.68], [.02, .84], [-.12, -.86], [-.66, .7], [-.74, -.62]].map(([a, l]) => ({ a, l, p: V(), n: V(0, 1, 0), from: V(), fn: V(), to: V(), tn: V(0, 1, 0), t: 1, d: .1, w: 0 }));
    this.hq = new THREE.Quaternion(); this.tw = V(); this.twT = 0; this.burst = 0; this.hold = 0; this.moving = false; this.jawV = 0; this.lunge = 0; this.sway = V(); this.swayT = V(); this.t = 0; this.heading = [1, 0];
    this.sh = Array.from({ length: 6 }, () => V()); this.el = Array.from({ length: 6 }, () => V()); this.wr = Array.from({ length: 6 }, () => V()); this.tmp = Array.from({ length: 12 }, () => V());
  }
  surf(z, u, p, n) { const s = surfP(u); p.set(s[0], s[1], z); n.set(s[2], s[3], 0); }
  body(z, u, p, n, tu) { p.set(0, 0, 0); n.set(0, 0, 0); tu.set(0, 0, 0); for (const d of [-.55, -.28, 0, .28, .55]) { const s = surfP(u + d); p.x += s[0] / 5; p.y += s[1] / 5; n.x += s[2]; n.y += s[3]; tu.x += s[4]; tu.y += s[5]; } p.z = z; n.normalize(); tu.normalize(); }
  place(z, u, heading = [1, 0]) { this.z = z; this.u = u; this.heading = heading; this.lunge = 0; this.jawV = 0; this.frame(0); for (const f of this.feet) { this.home(f, f.to, f.tn, 0); f.p.copy(f.to); f.n.copy(f.tn); f.t = 1; } for (const r of [...this.hairR, ...this.tailR, ...this.legR, this.chainR]) r.fresh = true; facing(this.f, this.nr, this.hq); }
  frame(h) { const tu = this.tmp[0]; this.body(this.z, this.u, this.b, this.nr, tu); const [a, c] = this.heading, m = Math.hypot(a, c) || 1; this.f.set(tu.x * c / m, tu.y * c / m, a / m).normalize(); this.lat.crossVectors(this.nr, this.f).normalize(); this.f.crossVectors(this.lat, this.nr); this.b.addScaledVector(this.nr, .5 + h); }
  home(f, p, n, lead) { const [a, c] = this.heading, m = Math.hypot(a, c) || 1, fz = a / m, fu = c / m, l = f.l, k = f.a + lead; this.surf(this.z + fz * k - fu * l, this.u + fu * k + fz * l, p, n); }
  travel(dt, go, speed) { let v = 0;
    if (go) { if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) this.burst = rand(.14, .5); } else { this.burst -= dt; v = speed * rand(.75, 1.25); if (this.burst <= 0) this.hold = rand(.05, rand() < .2 ? .5 : .2); } const dz = go.z - this.z, du = go.u - this.u, d = Math.hypot(dz, du); if (d > .05) { const m = Math.min(1, v * dt / d); this.z += dz * m; this.u += du * m; this.heading[0] = lerp(this.heading[0], dz / d, Math.min(1, dt * 9)); this.heading[1] = lerp(this.heading[1], du / d, Math.min(1, dt * 9)); } this.arrived = d < .12; }
    return v; }
  // go: point to crawl to, or null to stay. look: where the face turns.
  update(dt, { go, look, speed = 3.4, far = 0, cam, reach = null, quiet = false, jaw = 0, calm = false }) {
    this.t += dt; const T = this.tmp;
    // stop-start, off-beat travel
    let v = 0;
    v = this.travel(dt, go, speed);
    this.moving = v > 0;
    if (this.t > this.twT) { this.twT = this.t + rand(.07, calm ? 1.3 : .55); this.tw.set(rand(-.35, .35), rand(-.5, .5), rand(-.75, .75)); this.swayT.set(rand(-.09, .09), rand(-.07, .05), rand(-.08, .08)); }
    this.sway.lerp(this.swayT, 1 - Math.exp(-dt * 22));
    if (reach) { this.b.copy(reach.b); this.f.copy(reach.f); this.nr.copy(reach.n); this.lat.crossVectors(this.nr, this.f).normalize(); }
    else { this.frame(this.sway.y); this.b.addScaledVector(this.lat, this.sway.x).addScaledVector(this.f, this.sway.z); }
    const { b, f, nr, lat } = this;
    // plant hands
    let busy = 0; for (const h of this.feet) if (h.t < 1) busy++;
    this.feet.forEach((h, i) => {
      if (reach) { h.p.lerp(reach.hand(i, T[1]), 1 - Math.exp(-dt * 26)); h.n.lerp(nr, .2); h.t = 1; return; }
      this.home(h, T[1], T[2], 0);
      if (h.t >= 1 && busy < 3 && (T[1].distanceTo(h.p) > .3 + h.w || (calm && rand() < dt * .25))) { h.from.copy(h.p); h.fn.copy(h.n); this.home(h, h.to, h.tn, this.moving ? rand(.2, .42) : rand(-.08, .08)); h.t = 0; h.d = rand(.055, .12); h.w = rand(.16); busy++; }
      if (h.t < 1) { h.t = Math.min(1, h.t + dt / h.d); h.p.lerpVectors(h.from, h.to, h.t); h.n.lerpVectors(h.fn, h.tn, h.t).normalize(); h.p.addScaledVector(h.n, Math.sin(h.t * Math.PI) * .2); if (h.t >= 1 && !quiet) { const pan = G.pan ? G.pan(h.p) : 0; G.sound.scrape(far, pan); } }
    });
    // spine: tail, hips, middle, chest, neck base
    const s = Math.sin(this.t * 2.3) * .03, P = T.slice(3, 8);
    P[0].copy(b).addScaledVector(f, -.72).addScaledVector(nr, -.1); P[1].copy(b).addScaledVector(f, -.5).addScaledVector(nr, .0); P[2].copy(b).addScaledVector(f, -.08).addScaledVector(nr, .13 + s).addScaledVector(lat, this.sway.x * .7); P[3].copy(b).addScaledVector(f, .36).addScaledVector(nr, .06); P[4].copy(b).addScaledVector(f, .62).addScaledVector(nr, .1 + s);
    T[8].copy(nr).negate(); this.torso.list[0].update(P, T[8]); this.torso.flush();
    // head
    const nk = T[9].copy(P[4]).addScaledVector(f, .2).addScaledVector(nr, .1 + this.sway.y); const hd = this.head.position.copy(nk).addScaledVector(f, .13).addScaledVector(nr, .04);
    if (look) T[10].subVectors(look, hd).normalize(); else T[10].copy(f).addScaledVector(nr, -.1).normalize();
    const q = facing(T[10], nr, G._q1 = G._q1 || new THREE.Quaternion()), e = G._q2 = G._q2 || new THREE.Quaternion(); const tk = reach ? .25 : calm ? .8 : 1; e.setFromEuler(new THREE.Euler(this.tw.x * tk * .6, this.tw.y * tk * (look ? .35 : 1), this.tw.z * tk)); q.multiply(e); this.hq.slerp(q, 1 - Math.exp(-dt * (reach ? 40 : 26))); this.head.quaternion.copy(this.hq);
    this.jawV += (jaw + Math.max(0, Math.sin(this.t * 1.7)) * .12 - this.jawV) * (1 - Math.exp(-dt * 24)); this.face.morphTargetInfluences[0] = this.jawV; this.jaw.position.y = -.075 * this.jawV; this.jaw.position.z = .015 * this.jawV;
    T[11].copy(f).applyQuaternion(this.hq); const back = T[11].set(0, -.09, -.055).applyQuaternion(this.hq).add(hd);
    this.neck.list[0].update([P[4], nk, back], nr); this.neck.flush();
    // limbs
    const anchors = [[.44, .13, .02], [.4, -.13, .02], [.02, .13, .07], [-.02, -.13, .07], [-.46, .12, -.01], [-.5, -.12, -.01]];
    this.feet.forEach((h, i) => {
      const [a, l, y] = anchors[i], S = this.sh[i].copy(b).addScaledVector(f, a).addScaledVector(lat, l).addScaledVector(nr, y), w = this.wr[i].copy(h.p).addScaledVector(h.n, reach ? 0 : .035);
      const pole = T[1].copy(nr).multiplyScalar(1.5).addScaledVector(lat, Math.sign(l) * .5); joint(S, w, .6, .66, pole, this.el[i]); const E = this.el[i];
      const m1 = T[2].lerpVectors(S, E, .55), m2 = V().lerpVectors(E, w, .45); this.arms.list[i].update([S, m1, E, m2, w], pole);
      this.sleeves.list[i].update([S, V().lerpVectors(S, E, .32), V().lerpVectors(S, E, .62)], pole);
      const H = this.hands[i], o = V().subVectors(w, E); if (reach) { o.normalize(); facing(o, reach.up, H.quaternion); } else { o.addScaledVector(h.n, -o.dot(h.n)); if (o.lengthSq() < .001) o.copy(f); o.normalize().addScaledVector(f, i < 4 ? .7 : -.3).normalize(); facing(o, h.n, H.quaternion); } H.position.copy(w);
    });
    this.arms.flush(); this.sleeves.flush();
    // hanging parts
    this.hairAt.forEach((p, i) => { const a = T[1].copy(p).applyQuaternion(this.hq).add(hd); this.hairR[i].update(a, dt); this.hair.list[i].update(this.hairR[i].p, lat); }); this.hair.flush();
    [[.05, .3, -.15], [-.05, .3, -.15]].forEach((p, i) => { const a = T[1].set(p[0], .035, -.165).applyQuaternion(this.hq).add(hd); this.tailR[i].update(a, dt); this.tail.list[i].update(this.tailR[i].p, f); }); this.tail.flush();
    [.09, -.09].forEach((l, i) => { const a = T[1].copy(P[0]).addScaledVector(lat, l).addScaledVector(f, .08); this.legR[i].update(a, dt, T[2].copy(f).negate()); this.legs.list[i].update(this.legR[i].p, nr); }); this.legs.flush();
    const c = this.chainR; c.update(T[1].copy(b).addScaledVector(f, -.4).addScaledVector(lat, .17).addScaledVector(nr, -.06), dt); const m4 = new THREE.Matrix4(), one = V(1, 1, 1), qq = new THREE.Quaternion(), roll = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2);
    for (let i = 0; i < 34; i++) { const t = i / 34 * 11, k = t | 0, p = T[1].lerpVectors(c.p[k], c.p[k + 1], t - k), d = T[2].subVectors(c.p[k + 1], c.p[k]).normalize(); qq.setFromUnitVectors(V(0, 1, 0), d); if (i % 2) qq.multiply(roll); m4.compose(p, qq, one); this.links.setMatrixAt(i, m4); } this.links.instanceMatrix.needsUpdate = true;
    const end = c.p[11], pd = T[2].subVectors(end, c.p[10]).normalize(); this.keys.position.copy(end).addScaledVector(pd, .045); qq.setFromUnitVectors(V(0, -1, 0), pd); this.keys.quaternion.slerp(qq, .4); if (end.y < .06) this.keys.position.y = Math.max(.03, this.keys.position.y); const sp = V().subVectors(end, c.o[11]).length(); this.keyList.forEach((k, i) => { k.rotation.z = (i / 6 - .5) * 1.1 + Math.sin(this.t * 19 + i * 2) * Math.min(.6, sp * 22); });
  }
};

// The same creature let loose in the whole building: it follows the floor plan, puts its hands on whatever wall is near, hangs from corridor ceilings and drops.
G.Crawler = class extends G.Blind {
  constructor(M, map) { super(M); this.map = map; this.x = 0; this.up = false; this.fall = 0; }
  place(x, z, dx = 0, dz = 1, up = false) { this.x = x; this.up = up; this.fall = 0; if (this.map) super.place(z, 0, [dx, dz]); }
  drop() { if (this.up) { this.up = false; this.fall = 1; G.sound.thud(.5); } }
  climb() { if (!this.up && this.fall <= 0) { this.up = true; this.fall = 1; } }
  frame(h) {
    const [a, c] = this.heading, m = Math.hypot(a, c) || 1, k = smooth(0, 1, this.fall), up = this.up ? k : 1 - k, low = this.map.H(this.x, this.z) < 1 && !this.up; // up: 1 on the floor, 0 on the ceiling
    this.f.set(a / m, 0, c / m); const w = Math.PI * (1 - up); this.nr.set(-this.f.z * Math.sin(w), Math.cos(w), this.f.x * Math.sin(w)).normalize(); this.lat.crossVectors(this.nr, this.f).normalize();
    this.b.set(this.x, lerp(CH - .5 - h, low ? .33 : .5 + h, up), this.z);
  }
  home(f, p, n, lead) {
    const k = f.a + lead, H = this.map.H, s = this.fall > 0 ? 1 : this.up ? -1 : 1, lx = this.f.z * s, lz = -this.f.x * s, tx = this.f.x * k + lx * f.l, tz = this.f.z * k + lz * f.l, L = Math.hypot(tx, tz), q = Math.ceil(L / .06), top = this.up; let x = this.x, z = this.z, y = 0; n.set(0, top ? -1 : 1, 0);
    for (let i = 1; i <= q; i++) { const a = this.x + tx * i / q, b = this.z + tz * i / q, h = H(a, b); if (top ? h < CH : h === 0) { y = clamp((q - i) / q * L * .95, .06, 1.15); if (H(a, z) === 0 || (top && H(a, z) < CH)) n.set(-Math.sign(tx), 0, 0); else n.set(0, 0, -Math.sign(tz)); x += -n.x * .06; z += -n.z * .06; break; } x = a; z = b; }
    p.set(x, top ? CH - y : y, z);
  }
  travel(dt, go, speed) {
    this.fall = Math.max(0, this.fall - dt * 2.7); let v = 0; this.arrived = false; if (!go) return 0;
    if (this.hold > 0) { this.hold -= dt; if (this.hold <= 0) this.burst = rand(.16, .55); } else { this.burst -= dt; v = speed * rand(.8, 1.2); if (this.burst <= 0) this.hold = rand(.04, rand() < .15 ? .4 : .15); }
    const dx = go.x - this.x, dz = go.z - this.z, d = Math.hypot(dx, dz); if (d > .04) { const m = Math.min(1, v * dt / d), t = Math.min(1, dt * 8); this.x += dx * m; this.z += dz * m; const hx = lerp(this.heading[0], dx / d, t), hz = lerp(this.heading[1], dz / d, t), l = Math.hypot(hx, hz); if (l > .05) this.heading = [hx / l, hz / l]; else this.heading = [dz / d, -dx / d]; } this.arrived = d < .15; return v;
  }
};
