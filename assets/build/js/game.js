// The game: what to do next, buttons, walking, driving, carrying, painting, camera and picture.
{
  const $ = id => document.getElementById(id), cv = $('c'), body = document.body, UP = V(0, 1, 0);
  let HS, P, STEPS, LAST, ex, slab, inside, scenery; // the house being built, its pieces and steps, its example, base and furniture
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('msg').textContent = 'เครื่องนี้เปิดภาพ 3 มิติไม่ได้ ลองเปิดด้วยเครื่องอื่นหรือ Chrome รุ่นใหม่'; $('go').hidden = true; throw e; }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = false;
  const scene = G.scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, .1, 400); scene.fog = new THREE.Fog('#cdeeff', 50, 170);
  const light = s => { const h = new THREE.HemisphereLight('#dff2ff', '#b99a6a', 1.75), d = new THREE.DirectionalLight('#fff0d2', 2.5); d.position.set(14, 24, 16); s.add(h, d, d.target); return d; };
  const sun = light(scene); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 80 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035;
  const bits = G.bits = new G.Bits(scene), yard = G.buildYard(scene), cars = G.makeCars(), kid = new G.Kid(), site = G.buildGround(scene); scene.add(kid.group);

  // ---------- the example, turning in the corner ----------
  let lawn; const exScene = new THREE.Scene(), exCam = new THREE.PerspectiveCamera(30, 1, 1, 80); light(exScene); exScene.background = new THREE.Color('#a8e0ff'); { const g = new Geo(); g.cyl(7.2, .3, 0, -.16, .4, '#7fd05a', 'y', 7.2, 40); exScene.add(lawn = g.mesh()); }

  // ---------- steps ----------
  const PAINT = { k: 'paint', by: 'kid', say: 'เลือกสี แล้วแตะที่บ้าน ทาได้ตามใจเลย' };
  const DECO = { k: 'decor', by: 'decor', say: 'เลือกของแต่งบ้าน แล้วเอาไปวางได้ตามใจเลย' }, HAND = { k: 'decor', by: 'decor', say: 'เดินไปตรงที่ชอบ แล้วกดปุ่มวาง' }, MOST = 30;
  const COLORS = ['#e5383b', '#ff8c1a', '#ffd23f', '#4cb944', '#17b3a6', '#2f80ed', '#8e5bd0', '#ff7eb6', '#fff8ec', '#8a5a3b'];
  // before the floor comes: four small jobs, one for each of the vehicles that work the ground
  const GROUND = [{ k: 'dirt', by: 'dozer' }, { k: 'dig', by: 'digger', say: 'ขับรถขุดไปที่หลุม แล้วกดปุ่มขุดดิน' }, { k: 'gravel', by: 'dump', say: 'ขับรถดัมพ์ไปรับหิน มาเทลงหลุม' }, { k: 'pour', by: 'mixer', say: 'ขับรถโม่ปูนไปที่หลุม แล้วกดปุ่มเทปูน' }], cur = () => S.deco ? hand ? HAND : DECO : S.step ? STEPS[S.step] : S.ph ? GROUND[S.ph] : STEPS[0];
  const S = G.S = { view: 'title', step: 0, ph: 0, done: new Set(), pal: 0, painted: new Set(), busy: 0, t: 0, deco: false }, decos = [], placed = {}, big = {}, store = {}, mounds = [], look = { yaw: Math.PI, pitch: .3, rest: 0, dist: 7 }, stick = { x: 0, y: 0 }, keys = new Set();
  let hand = null; // the thing being carried while decorating
  const small = s => s.by === 'kid' && s !== PAINT, isBig = p => STEPS[p.step].by !== 'kid', kind = p => STEPS[p.step].k, stepOf = i => P.filter(p => p.step === i), isKid = () => !kid.car, state = () => ({ done: S.done, base: slab.visible, inside: inside.visible });
  // outlines of the house to come
  const ghostFill = [0, 1].map(i => new THREE.MeshBasicMaterial({ color: i ? '#ffe14a' : '#5fd0ff', transparent: true, opacity: i ? .5 : .22, depthWrite: false, side: THREE.DoubleSide })), ghostLine = [0, 1, 2].map(i => new THREE.LineBasicMaterial({ color: ['#ffffff', '#ffffff', '#ffffff'][i], transparent: true, opacity: [.95, 1, .3][i] }));
  function outline(p) { const g = p.shape(), q = new THREE.Group(), f = new THREE.Mesh(g, ghostFill[0]), l = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), ghostLine[2]); f.renderOrder = 3; l.renderOrder = 4; q.add(f, l); G.setHome(q, p); q.updateMatrixWorld(true); p.box = new THREE.Box3().setFromObject(f); p.ghost = q; p.f = f; p.l = l; }
  // choose which house to build; everything of the last one is taken away
  function useHouse(id) {
    const h = G.HOUSES[id] || G.HOUSES.one; if (h === HS) return; if (HS) { clear(); for (const p of P) scene.remove(p.ghost); ex.removeFromParent(); scene.remove(slab, inside, scenery); }
    HS = h; P = G.PIECES = h.pieces; if (h.steps[h.steps.length - 1] !== PAINT) h.steps.push(PAINT); STEPS = h.steps; LAST = STEPS.length - 1;
    if (!h.made) { P.forEach(outline); h.made = { ex: G.exampleHouse(h), slab: h.base(), inside: h.inside(), scenery: h.scene ? h.scene() : new THREE.Group() }; }
    ({ ex, slab, inside, scenery } = h.made); for (const p of P) { p.flying = false; scene.add(p.ghost); } slab.visible = inside.visible = false; scene.add(slab, inside, scenery); lawn.scale.set(h.view.lawn || 1, 1, h.view.lawn || 1);
  }

  // helpers in the world: arrows on the ground and one big arrow in the air
  const chev = new THREE.InstancedMesh((() => { const s = new THREE.Shape([[-.42, -.3], [0, .12], [.42, -.3], [.42, .02], [0, .44], [-.42, .02]].map(p => new THREE.Vector2(...p))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); return g; })(), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .92, side: THREE.DoubleSide, depthWrite: false }), 26); chev.frustumCulled = false; chev.renderOrder = 2; scene.add(chev);
  const arrow = (() => { const g = new Geo(); g.raw(pose(new THREE.ConeGeometry(.62, .8, 4), 0, .4, 0, Math.PI, Math.PI / 4), '#ffd21f').box(.44, .8, .44, 0, 1.15, 0, '#ffd21f', .06); return g.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#a86a00', emissiveIntensity: .6 }), false); })(); scene.add(arrow);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.16, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe14a', transparent: true, opacity: .9, depthWrite: false })); ring.renderOrder = 2; scene.add(ring);

  // ---------- setting up ----------
  // small things on their pallet. own: the thing carried is that very piece, made small
  const TURN = { glass: 1.2 };
  function miniOf(p) { const g = new THREE.Group(), q = G.makePiece(p), k = .85 / Math.max(p.box.max.y - p.box.min.y, 1.2); q.scale.setScalar(k); q.position.set(0, (p.at[1] - p.box.min.y) * k, 0); g.add(q); g.userData.in = q; return g; }
  function inStore(q, at) { const [x, z] = G.STORE[at].at, i = q.userData.in; q.position.set(x, .26, z); q.rotation.set(0, i ? -.5 : TURN[at] || .3, 0); q.scale.setScalar(1.35); if (i) i.position.z = -.5 + q.userData.n * .32; scene.add(q); }
  function clear() {
    for (const k in placed) { scene.remove(placed[k]); delete placed[k]; } for (const k in big) { scene.remove(big[k]); delete big[k]; } for (const k in store) { store[k].forEach(q => scene.remove(q)); delete store[k]; } mounds.splice(0).forEach(m => scene.remove(m.g)); if (kid.hold) kid.hold.items.forEach(q => kid.sock.remove(q));
    kid.hold = null; kid.car = null; kid.hop = null; Object.assign(kid, { x: -1.6, z: 10.4, y: 0, h: Math.PI, v: 0 }); for (const k in cars) { const c = cars[k]; Object.assign(c, { x: c.home[0], z: c.home[1], h: Math.PI, v: 0, w: 0, hold: null, clear: false }); }
    drop(true); decos.splice(0).forEach(q => scene.remove(q.g)); S.deco = false; S.done.clear(); S.painted.clear(); S.step = S.ph = 0; site.reset(); for (const k in cars) if (cars[k].reset) cars[k].reset(); S.busy = 0; slab.visible = inside.visible = false; G.tweens = []; kid.roller.visible = false;
    for (const p of P) { p.ghost.visible = false; p.flying = false; if (isBig(p)) { const g = big[p.id] = G.makePiece(p); HS.rack(p, g); g.userData.depth = (p.box.max.y - p.box.min.y) * g.scale.x; g.userData.tall = (p.box.max.y - p.at[1]) * g.scale.x + .04; scene.add(g); } }
    for (const s of STEPS) if (small(s)) { store[s.at] = stepOf(STEPS.indexOf(s)).map((p, n) => { const m = s.own ? miniOf(p) : G.makeItem(s.item || s.at, n); m.userData.n = n; if (s.own) m.userData.pid = p.id; inStore(m, s.at); return m; }); }
    HS.mounds.forEach(([x, z], i) => { const g = new Geo(), r = rng(40 + i), C = ['#a8713f', '#b98048', '#96622f', '#c48c54']; g.box(1.9, .7, 1.8, 0, .3, 0, C[0], .3).box(1.2, .6, 1.2, .1, .75, -.05, C[1], .28); for (let j = 0; j < 12; j++) { const a = r() * 6.28, d = .7 + r() * .55; g.box(.3 + r() * .4, .25 + r() * .3, .3 + r() * .4, Math.cos(a) * d, .15 + r() * .2, Math.sin(a) * d, C[r() * 4 | 0], .09, 0, r() * 3); } g.box(.34, .3, .34, .3, 1.1, .2, '#9aa0a8', .1); const m = g.mesh(); m.position.set(x, 0, z); scene.add(m); mounds.push({ g: m, x, z, hp: 1, i }); });
  }
  // things that stop a walker (kid) or a vehicle (car)
  const R = G.rect, YARD = [R(11.3, 14.2, -1.9, 2.8), R(11.3, 14.2, -7.4, -4.7), G.TOWER.solid], LEGS = [R(-.1, .5, -13.8, -10.2), R(3.5, 4.1, -13.8, -10.2)], FULL = R(-.9, 4.9, -13.9, -10.1);
  function solids(forCar, c) {
    const a = forCar && !c.clear ? [] : HS.solids(forCar, c || kid, state());
    a.push(...YARD, ...HS.always || []); if (P.some(p => big[p.id] && STEPS[p.step].at === 'roof' && cars.crane.hold !== big[p.id])) a.push(HS.roofRack || FULL); else a.push(...LEGS); return a;
  }
  // pushes a circle out of everything; returns how far
  function push(x, z, r, list, rounds) {
    let dx = 0, dz = 0; const E = G.EDGE;
    for (const b of list) { const px = x + dx, pz = z + dz, qx = clamp(px, b.x0, b.x1), qz = clamp(pz, b.z0, b.z1); let ex = px - qx, ez = pz - qz, d = Math.hypot(ex, ez); if (d > r) continue; if (d > 1e-4) { dx += ex / d * (r - d); dz += ez / d * (r - d); } else { const o = [px - b.x0, b.x1 - px, pz - b.z0, b.z1 - pz], m = Math.min(...o), i = o.indexOf(m); if (i === 0) dx -= m + r; else if (i === 1) dx += m + r; else if (i === 2) dz -= m + r; else dz += m + r; } }
    for (const b of rounds) { const ex = x + dx - b[0], ez = z + dz - b[1], d = Math.hypot(ex, ez) || .01, m = r + b[2] - d; if (m > 0) { dx += ex / d * m; dz += ez / d * m; } }
    const nx = clamp(x + dx, E.x0 + r, E.x1 - r), nz = clamp(z + dz, E.z0 + r, E.z1 - r + 1.4); return [nx - x, nz - z];
  }
  const rounds = (me, dozer) => { const a = []; if (S.step === 0 && S.ph) for (const p of site.pits) if (me || site.open(p)) a.push([p.x, p.z, G.PIT]); for (const k in store) { const [x, z] = G.STORE[k].at; a.push([x, z, 1.15]); } if (!dozer) for (const m of mounds) if (m.hp > 0) a.push([m.x, m.z, .6 + .6 * m.hp]); for (const q of decos) if (!q.d.flat && (me ? q.y < 1 : Math.abs(q.y - kid.y) < 1.3)) a.push(...spots(q)); for (const k in cars) if (cars[k] !== me) for (const [d, r] of cars[k].circles) a.push([cars[k].x + Math.sin(cars[k].h) * d, cars[k].z + Math.cos(cars[k].h) * d, r]); return a; };

  // ---------- step by step ----------
  const need = () => S.step === 0 ? [() => mounds.some(m => m.hp > 0), () => site.pits.some(p => p.n < site.SCOOPS), () => site.pits.some(p => !p.rock), () => site.pits.some(p => !p.wet)][S.ph]() : S.step === LAST ? true : stepOf(S.step).some(p => !S.done.has(p.id));
  function strip() { const at = S.step ? S.step + 3 : S.ph; $('strip').innerHTML = [STEPS[0], ...GROUND.slice(1), ...STEPS.slice(1)].map((s, i) => `<i class="${i < at ? 'ok' : i === at ? 'now' : ''}"><svg viewBox="0 0 48 48"><use href="#i-${s.k}"/></svg></i>`).join(''); }
  function hint(loud = true) { const s = cur(); $('hint').innerHTML = `<svg viewBox="0 0 48 48"><use href="#i-${s.by}"/></svg><span></span>`; $('hint').lastChild.textContent = s.say; if (loud) G.sound.say(s.say); }
  function ghosts() { for (const p of P) { const on = S.view === 'play' && !S.done.has(p.id) && !p.flying && S.step > 0, now = p.step === S.step; p.ghost.visible = on && (now || p.step > S.step); p.f.visible = now; p.f.material = ghostFill[p === S.want ? 1 : 0]; p.l.material = ghostLine[now ? (p === S.want ? 1 : 0) : 2]; } }
  // vehicles nobody is using drive themselves back, so they never block the door
  function park() { for (const k in cars) { const c = cars[k]; if (c === kid.car || c.hold || Math.hypot(c.x - c.home[0], c.z - c.home[1]) < 1.5) continue; bits.dust(V(c.x, .2, c.z), 12, 1.6, '#ffffff'); Object.assign(c, { x: c.home[0], z: c.home[1], h: Math.PI, v: 0, w: 0, pt: null }); bits.dust(V(c.x, .2, c.z), 12, 1.6, '#ffffff'); } }
  function setStep(i, loud, ph = 0) { S.step = i; S.ph = ph; site.all.visible = i === 0 && ph > 0; park(); strip(); hint(loud); body.classList.toggle('painting', i === LAST && S.view === 'play'); mode(false, false); if (i === LAST) { inside.visible = true; kid.ink.color.set(COLORS[S.pal]); } save(); }
  function check() { if (S.step < LAST && !need()) { G.sound.done(); const i = S.step; bits.burst(V(kid.x, 2.6, kid.z), 26, COLORS); if (i === 0 && S.ph < 3) return setStep(0, true, S.ph + 1); if (i === 0) floorIn(true); setStep(i + 1, true); if (i === LAST - 1) party(); } save(); }
  function floorIn(show) { slab.visible = true; for (const k in cars) cars[k].clear = false; if (show) { slab.scale.set(1, .05, 1); G.tween(.6, t => { slab.scale.y = ease(t); }); for (const x of [-3, 0, 3]) bits.dust(V(x, .2, 0), 10, 1.8); } }
  function finish(p) { // the piece is in place
    S.done.add(p.id); p.flying = false; const c = p.box.getCenter(V()), g = placed[p.id], roof = kind(p) === 'roof' || kind(p) === 'floor', wall = kind(p) === 'wall'; G.setHome(g, p); G.sound.put(wall || roof); S.shake = roof ? .22 : wall ? .12 : .04; bits.dust(V(c.x, Math.max(.2, p.box.min.y), c.z), roof ? 26 : 14, roof ? 3.4 : wall ? 2 : 1); bits.burst(c, 10, ['#ffe14a', '#ffffff', '#5fd0ff'], 5); if (kind(p) === 'roof') { const w = P.filter(q => kind(q) === 'wall' && placed[q.id]); G.tween(.4, t => { for (const q of w) placed[q.id].scale.y = 1 - .03 * Math.sin(t * Math.PI); }); } check();
  }
  function party() { for (let i = 0; i < 5; i++) G.tween(.3 * i + .01, () => {}, () => bits.burst(V(rand(-4, 4), 7, rand(-3, 4)), 34, COLORS, 7)); }

  // ---------- picking up and putting down ----------
  const dBox = (p, x, z) => Math.hypot(x - clamp(x, p.box.min.x, p.box.max.x), z - clamp(z, p.box.min.z, p.box.max.z)), dist = (x, z, q) => Math.hypot(x - q[0], z - q[1]);
  const nextBig = () => stepOf(S.step).find(p => big[p.id] && !S.done.has(p.id) && !p.flying);
  // upstairs pieces can't be put in from the ground, and some wait for another piece
  const reach = p => !p.up || kid.y > p.up - .8, freeSpots = () => { const h = kid.hold, own = h && h.items[0].userData.pid ? h.items.map(q => q.userData.pid) : null; return stepOf(S.step).filter(p => !S.done.has(p.id) && !p.flying && (!own || own.includes(p.id)) && (!p.after || S.done.has(p.after))); };
  const nearCar = () => { let b = null, m = 9; for (const k in cars) { const c = cars[k], d = Math.min(...c.circles.map(([o, r]) => Math.hypot(kid.x - c.x - Math.sin(c.h) * o, kid.z - c.z - Math.cos(c.h) * o) - r)); if (d < 1.5 && d < m) { m = d; b = c; } } return b; };
  const items = k => store[k].filter(q => q.visible);
  function takeSmall(k) { const it = items(k).slice(0, 2); kid.hold = { k, items: it }; it.forEach((q, i) => { scene.remove(q); kid.sock.add(q); q.position.set(0, k === 'glass' ? -.25 : -.1, k === 'glass' ? 0 : .08); q.rotation.set(0, 0, 0); q.scale.setScalar(k === 'glass' ? .85 : .9); if (q.userData.in) { q.userData.in.position.z = i * .2; q.position.set(0, -.25, .1); } }); G.sound.pick(); S.pop = .2; }
  function returnSmall() { const h = kid.hold; if (!h) return; h.items.forEach(q => { kid.sock.remove(q); inStore(q, h.k); }); kid.hold = null; }
  function putSmall(p) {
    const h = kid.hold, n = h.items.findIndex(i => i.userData.pid === p.id), q = h.items.splice(n < 0 ? h.items.length - 1 : n, 1)[0], a = q.getWorldPosition(V()), b = p.box.getCenter(V()); p.flying = true; kid.sock.remove(q); scene.add(q); q.position.copy(a); q.scale.setScalar(.9); if (!h.items.length) kid.hold = null; G.sound.jump(); kid.act = .3;
    G.tween(.5, t => { q.position.lerpVectors(a, b, t); q.position.y += Math.sin(t * Math.PI) * 1.6; q.rotation.y += .12; }, () => { q.visible = false; const g = placed[p.id] = G.makePiece(p); G.setHome(g, p); scene.add(g); G.tween(.35, t => { const k = .3 + .7 * t + Math.sin(t * Math.PI) * .18; g.scale.setScalar(k); }, () => finish(p)); });
  }
  function takeBig(p, c) { const g = big[p.id]; g.userData.from = { p: g.position.clone(), q: g.quaternion.clone() }; c.hold = g; c.piece = p; c.grab = 0; G.sound.pick(); G.sound.put(false); if (HS.taken) HS.taken(p, big); }
  function putBig(c) {
    const p = c.piece, g = c.hold, a = g.position.clone(), qa = g.quaternion.clone(), sa = g.scale.x, b = V(...p.at), qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.ry, 0)); c.hold = c.piece = null; p.flying = true; delete big[p.id]; placed[p.id] = g; G.sound.jump();
    const roof = c.type === 'crane', up = p.lift || (roof ? 3.4 : 1.5); G.tween(roof ? 2.3 : 1, t => { const u = ease(clamp(t / .7)), w = clamp((t - .7) / .3); g.position.lerpVectors(a, b, u); g.position.y = lerp(a.y, b.y + up, u) - up * w * w + (roof ? 0 : Math.sin(u * Math.PI) * .6); g.quaternion.slerpQuaternions(qa, qb, u); g.scale.setScalar(lerp(sa, 1, u)); }, () => finish(p));
  }
  function enter(c) { returnSmall(); if (hand) drop(); const f = kid.group.position.clone(); kid.car = c; park(); kid.v = 0; kid.air = false; kid.vy = 0; S.busy = .45; G.sound.enter(); kid.hop = 1; G.tween(.45, t => { const p = c.body.localToWorld(V(...c.seat)); p.y -= .42; kid.group.position.lerpVectors(f, p, t); kid.group.position.y += Math.sin(t * Math.PI) * 1.1; kid.group.rotation.y = kid.h + wrap(c.h - kid.h) * t; }, () => { kid.hop = null; kid.h = c.h; }); look.rest = 0; }
  function leave() {
    const c = kid.car; if (!c || S.busy > 0) return; let best = null; for (const [a, d] of [[Math.PI / 2, 2.3], [-Math.PI / 2, 2.3], [Math.PI, 3.4], [2.4, 3], [-2.4, 3], [0, 4.2]]) { const x = c.x + Math.sin(c.h + a) * d, z = c.z + Math.cos(c.h + a) * d, [px, pz] = push(x, z, kid.r, solids(false), rounds(null)); if (Math.hypot(px, pz) < .05) { best = [x, z]; break; } if (!best) best = [x + px, z + pz]; }
    c.v = 0; const f = kid.group.position.clone(); kid.car = null; [kid.x, kid.z] = best; kid.h = c.h; S.busy = .4; G.sound.leave(); kid.hop = 1; const y = ground(kid.x, kid.z, 0); kid.y = y; G.tween(.4, t => { kid.group.position.lerpVectors(f, V(kid.x, y, kid.z), t); kid.group.position.y += Math.sin(t * Math.PI) * .8; }, () => { kid.hop = null; });
  }
  const ground = (x, z, y) => HS.ground(x, z, y, state());

  // ---------- painting ----------
  function paint(id, at) { const m = placed[id] && placed[id].userData.main; if (m && brush(m, at)) { S.painted.add(id); ticks(); save(); } }
  function brush(m, at) { const c = COLORS[S.pal]; if (m.material.userData.hex === c) { G.sound.pick(); return false; } G.paintTo(m.material, c, at); G.sound.paint(); kid.act = .7; const f = V(kid.x, kid.y + 1.2, kid.z); for (let i = 0; i < 16; i++) bits.put(f, at.clone().sub(f).multiplyScalar(rand(1.1, 1.7)).add(V(rand(-.8, .8), rand(1, 3), rand(-.8, .8))), rand(.1, .2), rand(.4, .8), c, -6); for (let i = 0; i < 10; i++) bits.put(at, V(rand(-2, 2), rand(0, 3), rand(-2, 2)), rand(.08, .18), rand(.4, .9), c, -8); return true; }
  function nearPart() { let b = null, m = 3.2; const x = kid.x + Math.sin(kid.h) * .5, z = kid.z + Math.cos(kid.h) * .5; for (const p of P) if (p.paint && placed[p.id] && p.box.min.y < kid.y + 2 && p.box.max.y > kid.y + .1) { const q = p.zone, d = (q ? Math.hypot(x - clamp(x, q[0], q[1]), z - clamp(z, q[2], q[3])) : dBox(p, x, z)) - (kind(p) !== 'wall' ? .35 : 0); if (d < m) { m = d; b = p; } } return b; }
  const ray = new THREE.Raycaster();
  function tap(x, y) { if (S.view !== 'play' || S.step !== LAST) return; ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); if (S.deco && hand) return tapFloor(); const D = ray.intersectObjects(decos.filter(q => q.g.visible).map(q => q.g), true)[0], h = ray.intersectObjects(Object.values(placed), true).find(q => q.object.userData.part && !cut.has(q.object.userData.part)); if (D && (!h || D.distance < h.distance)) { const q = decos.find(q => { let o = D.object; while (o) { if (o === q.g) return true; o = o.parent; } return false; }); if (S.deco) { if (isKid()) lift(q); } else if (brush(q.g.main, D.point)) save(); return; } if (S.deco) return; if (h) { paint(h.object.userData.part, h.point); if (isKid()) kid.h = Math.atan2(h.point.x - kid.x, h.point.z - kid.z); } }

  // ---------- decorating: choose a thing, it hovers in front of the builder, put it down; it can always be moved ----------
  const spots = (q, x = q.x, z = q.z, a = q.a) => q.d.c.map(([u, v, r]) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a), r]), faceKid = () => Math.round((kid.h + Math.PI) / (Math.PI / 4)) * Math.PI / 4, size = q => Math.max(...q.d.c.map(([u, v, r]) => Math.hypot(u, v) + r));
  // looks for room at x, z on the floor at height y: slides out of walls and other things, or gives null
  // from: never on the other side of a wall
  function room(q, x, z, y, a, from) {
    const me = { x, z, y }, L = HS.solids(false, me, state()).concat(YARD, HS.always || []), clear = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .08); for (let i = 1; i <= n; i++) { const u = lerp(x0, x1, i / n), v = lerp(z0, z1, i / n); if (L.some(b => u > b.x0 && u < b.x1 && v > b.z0 && v < b.z1)) return (i - 1) / n; } return 1; };
    if (from) { const k = clear(from.x, from.z, x, z); x = lerp(from.x, x, k); z = lerp(from.z, z, k); }
    const B = [[kid.x, kid.z, Math.abs(kid.y - y) < 1.3 && !q.d.flat ? kid.r : -9]]; for (const k in store) B.push([...G.STORE[k].at, 1.15]); for (const k in cars) { for (const [d, r] of cars[k].circles) B.push([cars[k].x + Math.sin(cars[k].h) * d, cars[k].z + Math.cos(cars[k].h) * d, r]); B.push([...cars[k].home, 1.6]); }
    if (!q.d.flat) for (const o of decos) if (!o.d.flat && Math.abs(o.y - y) < 1.3) B.push(...spots(o).map(([u, v, r]) => [u, v, r * .8])); let px = x, pz = z, m = 0;
    for (let i = 0; i < 7; i++) { m = 0; for (const [u, v, r] of spots(q, px, pz, a)) { const [dx, dz] = push(u, v, r * .86, L, B), d = Math.hypot(dx, dz); m = Math.max(m, d); px += dx; pz += dz; } if (m < .02) break; }
    if (m > .05 || Math.hypot(px - x, pz - z) > 1.3 || clear(x, z, px, pz) < 1) return null; for (const [u, v] of [[px, pz], ...spots(q, px, pz, a)]) if (Math.abs(ground(u, v, y) - ground(px, pz, y)) > .13) return null; return { x: px, z: pz, y: ground(px, pz, y) };
  }
  function make(k, tint) { const d = G.DECOR[k], g = G.makeDecor(k, tint); g.rotation.order = 'YXZ'; scene.add(g); return { k, d, g, x: 0, z: 0, y: 0, a: 0 }; }
  function grab(q, turn) { hand = q; q.turn = turn; q.g.rotation.y = q.a; kid.lift = true; tell(!S.told); S.told = true; shown = '-'; shelfOn(); }
  function choose(k) { if (S.view !== 'play' || !S.deco || S.busy > 0) return; if (kid.car) { leave(); if (kid.car) return; } if (hand) { const same = hand.k === k; drop(); if (same) return G.sound.leave(); } if (decos.length >= MOST) { G.sound.no(); return G.sound.say('ของเต็มแล้ว เก็บบางชิ้นก่อนนะ'); } const q = make(k); q.a = faceKid(); q.fresh = true; grab(q, 0); G.sound.pick(); }
  function lift(q) { if (hand || S.busy > 0) return; decos.splice(decos.indexOf(q), 1); if (!q.d.flat || Math.hypot(kid.x - q.x, kid.z - q.z) > .3) kid.h = Math.atan2(q.x - kid.x, q.z - kid.z); q.old = { x: q.x, y: q.y, z: q.z, a: q.a }; grab(q, wrap(q.a - faceKid())); G.sound.pick(); }
  function drop(gone) { if (hand) { const q = hand; hand = null; if (q.old && !gone) { Object.assign(q, q.old); q.g.position.set(q.x, q.y, q.z); q.g.rotation.set(0, q.a, 0); decos.push(q); } else { scene.remove(q.g); q.g.main.material.dispose(); } } kid.lift = false; shown = '-'; shelfOn(); if (S.deco) tell(false); }
  const away = () => { if (!hand) return; bits.dust(hand.g.position, 10, .8, '#ffffff'); drop(true); G.sound.leave(); ticks(); save(); }, turn = () => { if (!hand) return; hand.turn += Math.PI / 4; G.sound.turn(); };
  function set(at) { const q = hand, y0 = q.g.position.y, f = q.g.position.clone(); if (!at) { G.sound.no(); S.nope = .4; return; } Object.assign(q, at); q.a = wrap(q.to); hand = null; kid.lift = false; decos.push(q); q.g.rotation.y = q.a; S.busy = .3; G.sound.jump(); G.tween(.3, t => { q.g.position.lerpVectors(f, V(q.x, q.y, q.z), t); q.g.position.y = lerp(y0, q.y, t * t) + Math.sin(t * Math.PI) * .5; }, () => { q.g.position.set(q.x, q.y, q.z); G.sound.put(size(q) > .8); bits.dust(V(q.x, q.y, q.z), 12, size(q)); bits.burst(V(q.x, q.y + .8, q.z), 8, COLORS, 4); G.tween(.3, t => { q.g.scale.y = 1 - .16 * Math.sin(t * Math.PI); }); }); shown = '-'; shelfOn(); tell(false); ticks(); save(); }
  // a touch on the floor puts it right there
  function tapFloor() { const h = ray.intersectObjects([floorPlane, slab, inside, ...Object.values(placed).filter(g => g.visible)], true).find(q => !q.object.userData.part || !cut.has(q.object.userData.part)); if (!h) return; const y = ground(h.point.x, h.point.z, h.point.y + .2); hand.to = hand.turn + faceKid(); const at = Math.abs(y - h.point.y) < .5 ? room(hand, h.point.x, h.point.z, y, hand.to) : null; if (at && isKid()) kid.h = Math.atan2(at.x - kid.x, at.z - kid.z); set(at); }
  const floorPlane = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2)); floorPlane.updateMatrixWorld();
  const good = new THREE.Color('#5cf08a'), bad = new THREE.Color('#ff5a4d'), spot = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false })); spot.renderOrder = 2; spot.visible = false; scene.add(spot);
  function carry(dt) {
    const q = hand; spot.visible = !!q && S.view === 'play'; S.nope = Math.max(0, (S.nope || 0) - dt); if (q) {
      const r = size(q), d = kid.r + r + .25, x = kid.x + Math.sin(kid.h) * d, z = kid.z + Math.cos(kid.h) * d; q.to = faceKid() + q.turn; q.at = room(q, x, z, kid.y, q.to, kid); const p = q.at || { x, z, y: ground(x, z, kid.y) }, g = q.g, k = q.fresh ? 1 : 1 - Math.exp(-16 * dt), up = p.y + .22 + Math.sin(S.t * 4) * .05; if (q.fresh) { g.position.set(p.x, up, p.z); q.fresh = false; } g.position.lerp(V(p.x, up, p.z), k); g.rotation.y += wrap(q.to - g.rotation.y) * (1 - Math.exp(-14 * dt)); g.rotation.z = S.nope > 0 ? Math.sin(S.nope * 40) * .12 : 0; g.visible = true; spot.position.set(p.x, p.y + .05, p.z); spot.scale.setScalar(r * (1 + .05 * Math.sin(S.t * 5))); spot.material.color.copy(q.at ? good : bad);
    }
    const rm = inRoom(); for (const o of decos) { o.g.visible = !rm || !(o.y > rm[4] + 2); if (o.d.live && o.g.visible) o.d.live(o, S.t, dt, S.view === 'play' && isKid() && Math.abs(kid.y - o.y) < 1.5 ? Math.hypot(kid.x - o.x, kid.z - o.z) : 99); }
  }
  function nearDeco() { let b = null, m = 1; const x = kid.x + Math.sin(kid.h) * .4, z = kid.z + Math.cos(kid.h) * .4; for (const q of decos) if (Math.abs(q.y - kid.y) < 1) { const d = Math.min(...spots(q).map(([u, v, r]) => Math.hypot(x - u, z - v) - r)) + (q.d.flat ? .9 : 0); if (d < m) { m = d; b = q; } } return b; }
  const tell = loud => { if (S.view === 'play') hint(loud); }, ticks = () => { $('done').hidden = !S.deco && S.painted.size < 3 && !decos.length; }, shelfOn = () => { for (const b of $('shelf').children) b.setAttribute('aria-pressed', !!hand && hand.k === b.dataset.k); };
  function mode(on, loud = true) { if (hand) drop(); S.deco = on && S.step === LAST; body.classList.toggle('decor', S.deco); kid.roller.visible = S.step === LAST && !S.deco; $('mode').querySelector('use').setAttribute('href', S.deco ? '#i-paint' : '#i-decor'); $('mode').setAttribute('aria-label', S.deco ? 'ทาสี' : 'แต่งบ้าน'); $('done').setAttribute('aria-label', S.deco ? 'แต่งเสร็จแล้ว' : 'ทาเสร็จแล้ว'); shown = '-'; ticks(); if (loud) { tell(true); G.sound.pick(); } else if (S.deco) tell(false); }

  // ---------- digging, stones and concrete ----------
  const nearPit = (c, ok) => site.pits.filter(ok).sort((a, b) => dist(c.x, c.z, [a.x, a.z]) - dist(c.x, c.z, [b.x, b.z]))[0];
  // while a vehicle works, the camera swings to the side so the work can be seen
  const watch = (c, p, a = Math.atan2(p.x - c.x, p.z - c.z)) => { const y = [1.15, -1.15].map(k => wrap(a + k)); S.show = { x: p.x, z: p.z, yaw: Math.abs(wrap(y[0] - look.yaw)) < Math.abs(wrap(y[1] - look.yaw)) ? y[0] : y[1] }; };
  function digPit(c, p) { watch(c, p); c.v = 0; S.busy = 2.15; G.sound.arm(); c.dig(p, p.heapAt, p.n / site.SCOOPS * .95 + .1, () => { p.n++; G.sound.dig(); S.shake = .05; bits.dust(V(p.x, .2, p.z), 10, .9, '#b98048'); }, q => { G.sound.dig(); bits.dust(q, 8, .6, '#b98048'); bits.dust(V(p.heapAt.x, .5, p.heapAt.z), 8, .8, '#b98048'); }, () => check()); }
  function loadUp(c) { watch(c, { x: G.TOWER.at[0] + 2, z: G.TOWER.at[1] }, Math.PI / 2 + Math.PI); c.v = 0; S.busy = 2; const to = () => c.bed.localToWorld(V(0, .8, 1.5)); site.throwRocks(34, 1.35, () => site.mouth, to); G.sound.rocks(1.6); G.tween(1.9, t => { c.full = Math.max(.03, t); if (t > .2 && Math.random() < .2) bits.dust(to(), 1, .5, '#c3c9d2'); }, () => { c.full = 1; G.sound.put(true); }); }
  // the lorry turns its back to the pit by itself, at a place where nothing is in the way
  function backTo(c, p, far, end) {
    const a0 = Math.atan2(c.x - p.x, c.z - p.z), L = solids(true, c), Q = rounds(c), free = a => { const x = p.x + Math.sin(a) * far, z = p.z + Math.cos(a) * far; return Math.max(...c.circles.map(([d, r]) => Math.hypot(...push(x + Math.sin(a) * d, z + Math.cos(a) * d, r - .06, L, Q)))); }; let a = a0, m = 9; for (let i = 0; i < 32; i++) { const b = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .2, f = free(b); if (f < m - .01) { m = f; a = b; } if (f < .02) break; }
    const x0 = c.x, z0 = c.z, h0 = c.h, dh = wrap(a - h0); G.tween(.9, t => { const k = ease(t); c.x = lerp(x0, p.x + Math.sin(a) * far, k); c.z = lerp(z0, p.z + Math.cos(a) * far, k); c.h = wrap(h0 + dh * k); }, end); c.v = 0; watch({ x: p.x + Math.sin(a), z: p.z + Math.cos(a) }, p);
  }
  function tip(c, p) { S.busy = 3.5; const all = c.full, rest = all > .75 && site.pits.filter(q => !q.rock).length > 1 ? .5 : 0; backTo(c, p, 3.6, () => { G.sound.arm(); G.sound.rocks(1.5, .5); site.throwRocks(34, 1.1, () => c.bed.localToWorld(V(rand(-.6, .6), .3, -.1)), () => V(p.x, site.level(p), p.z)); G.tween(2.5, t => { c.tilt = .85 * ease(clamp(t / .3)) * (1 - ease(clamp((t - .75) / .25))); const k = clamp((t - .18) / .5); c.full = lerp(all, rest, k); p.fill = ease(k); }, () => { c.tilt = 0; c.full = rest; p.rock = 1; p.fill = 1; G.sound.put(true); bits.dust(V(p.x, .1, p.z), 14, 1.2, '#dfe3e8'); check(); }); }); }
  function pourIn(c, p) { S.busy = 4; backTo(c, p, 3.85, () => { c.pour = 1; G.sound.pour(2.3); G.tween(3, t => { const k = clamp((t - .16) / .7); if (k > 0 && k < 1) { p.pour = k; site.stream(c.chute.localToWorld(c.mouth.clone()), site.level(p)); if (Math.random() < .12) bits.dust(V(p.x, .15, p.z), 1, .4, '#ffffff'); } else site.stream(null); if (t > .86) c.pour = 0; }, () => { site.stream(null); p.wet = 1; p.pour = 1; c.pour = 0; G.sound.put(true); check(); }); }); }
  function groundAct(c) {
    if (S.ph === 1) { const p = nearPit(c, q => q.n < site.SCOOPS); if (p && dist(c.x, c.z, [p.x, p.z]) < 4.6) return { i: 'dig', go: () => digPit(c, p) }; }
    if (S.ph === 2 && !c.full && dist(c.x, c.z, G.TOWER.under) < 2.7) return { i: 'gravel', go: () => loadUp(c) };
    if (S.ph === 2 && c.full) { const p = nearPit(c, q => !q.rock); if (p && dist(c.x, c.z, [p.x, p.z]) < 5.4) return { i: 'tip', go: () => tip(c, p) }; }
    if (S.ph === 3) { const p = nearPit(c, q => !q.wet); if (p && dist(c.x, c.z, [p.x, p.z]) < 5.6) return { i: 'pour', go: () => pourIn(c, p) }; } return null;
  }

  // ---------- what the big button does now ----------
  function action() {
    if (S.view !== 'play' || S.busy > 0) return null; const s = cur(), c = kid.car; S.want = null;
    if (c) {
      if (S.step === 0 && S.ph) return s.by === c.type ? groundAct(c) : null;
      if (c.hold) { S.want = c.piece; const [far, by] = (HS.put || { crane: [6.8, 0], tractor: [5.4, 0] })[c.type]; if (dBox(c.piece, c.x, c.z) < far || dist(c.x, c.z, c.piece.stand) < by) return { i: 'put', go: () => putBig(c) }; return null; }
      if (s.by === c.type && c.type !== 'dozer') { const p = nextBig(), q = G.STORE[s.at]; if (p && dist(c.x, c.z, q.at) < q.r) return { i: 'take', go: () => takeBig(p, c) }; }
      return null;
    }
    if (S.deco) { if (hand) return { i: 'put', go: () => set(hand.at) }; const q = nearDeco(), n = nearCar(); return q ? { i: 'take', go: () => lift(q) } : n ? { i: n.type, go: () => enter(n) } : null; }
    if (kid.hold) { const f = freeSpots().sort((a, b) => dBox(a, kid.x, kid.z) - dBox(b, kid.x, kid.z)); S.want = f[0]; if (f[0] && dBox(f[0], kid.x, kid.z) < 2.9 && reach(f[0])) return { i: 'put', go: () => putSmall(f[0]) }; }
    else if (small(s) && items(s.at).length && dist(kid.x, kid.z, G.STORE[s.at].at) < G.STORE[s.at].r) return { i: 'take', go: () => takeSmall(s.at) };
    const n = nearCar(), w = S.step === LAST ? nearPart() : null, o = S.step === LAST ? nearDeco() : null; if (o) return { i: 'paint', go: () => { if (brush(o.g.main, V(o.x, o.y + .6, o.z))) save(); } }; if (w && !(n && dBox(w, kid.x, kid.z) > 1.5)) return { i: 'paint', go: () => { const b = w.box, y = clamp(kid.y + 1.3, b.min.y, b.max.y); paint(w.id, V(clamp(kid.x, b.min.x, b.max.x), y, clamp(kid.z, b.min.z, b.max.z))); } };
    if (n) return { i: n.type, go: () => enter(n) }; return null;
  }
  // where to go now: a point on the ground, the height of the arrow, and whether to get out first
  function goal() {
    const s = cur(), c = kid.car; if (S.step === LAST) return null; if (s.by !== 'kid' && (!c || c.type !== s.by)) { if (c) return { out: true }; const v = cars[s.by]; return { x: v.x, z: v.z, top: s.by === 'crane' ? 4 : 3.4, near: 2.6, r: 2.6 }; } if (s.by === 'kid' && c) return { out: true };
    if (S.step === 0 && S.ph) {
      if (S.ph === 2 && !c.full) { const [x, z] = G.TOWER.under; return { x, z, top: 4.2, near: .8, r: 1.8, by: [-16, -6, -8.6, 7] }; }
      const p = nearPit(c, [0, q => q.n < site.SCOOPS, q => !q.rock, q => !q.wet][S.ph]); return p && { x: p.x, z: p.z, top: 1.1, near: 3.6, r: 1.7 };
    }
    if (S.step === 0) { const m = mounds.filter(q => q.hp > 0).sort((a, b) => dist(c.x, c.z, [a.x, a.z]) - dist(c.x, c.z, [b.x, b.z]))[0]; return m && { x: m.x, z: m.z, top: 1.9, near: .5, r: 1.6 }; }
    if (c ? c.hold : kid.hold) { const p = S.want || freeSpots()[0]; if (!p) return null; const q = p.box.getCenter(V()); return { x: p.stand[0], z: p.stand[1], ax: q.x, az: q.z, top: p.box.max.y + .35, near: .6, r: 0, up: p.up }; }
    const q = G.STORE[s.at], w = G.toStore.go[s.at]; if (c ? !nextBig() : !items(s.at).length) return null; return { x: w ? w[0] : q.at[0], z: w ? w[1] : q.at[1], ax: q.at[0], az: q.at[1], top: G.toStore.top[s.at] || 1.9, near: w ? .6 : 1.4, r: w ? 0 : 1.7 };
  }
  // shortest way round the house
  // r: the rectangle to go round [x0, x1, z0, z1]
  const round = ([x, z], [tx, tz], r) => {
    const e = .25;
    const hit = (a, b) => { let t0 = 0, t1 = 1; for (const [p, d, lo, hi] of [[a[0], b[0] - a[0], r[0] + e, r[1] - e], [a[1], b[1] - a[1], r[2] + e, r[3] - e]]) { if (Math.abs(d) < 1e-6) { if (p <= lo || p >= hi) return false; } else { let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } } return t1 - t0 > .02; };
    const out = q => { if (q[0] > r[0] && q[0] < r[1] && q[1] > r[2] && q[1] < r[3]) { const o = [q[0] - r[0], r[1] - q[0], q[1] - r[2], r[3] - q[1]], i = o.indexOf(Math.min(...o)); return i === 0 ? [r[0], q[1]] : i === 1 ? [r[1], q[1]] : i === 2 ? [q[0], r[2]] : [q[0], r[3]]; } return q; };
    const A = out([x, z]), B = out([tx, tz]), N = [A, B, [r[0], r[2]], [r[0], r[3]], [r[1], r[2]], [r[1], r[3]]], D = N.map((_, i) => i ? 1e9 : 0), F = [], prev = [];
    for (; ;) { let u = -1; D.forEach((d, i) => { if (!F[i] && d < 1e9 && (u < 0 || d < D[u])) u = i; }); if (u < 0 || u === 1) break; F[u] = 1; N.forEach((n, i) => { if (F[i] || hit(N[u], n)) return; const d = D[u] + Math.hypot(n[0] - N[u][0], n[1] - N[u][1]); if (d < D[i]) { D[i] = d; prev[i] = u; } }); }
    const path = []; for (let i = 1; i !== undefined; i = prev[i]) path.unshift(N[i]); return [[x, z], ...path, [tx, tz]].filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > .05);
  };
  G.way = (x, z, tx, tz, car, up) => HS.way(round, [x, z], [tx, tz], car, { ...state(), y: kid.y, up });
  const o3 = new THREE.Object3D();
  function guide(dt) {
    const g = S.view === 'play' && S.busy <= 0 ? goal() : null, me = kid.car || kid; S.goal = g; $('out').classList.toggle('hot', !!(g && g.out)); const on = g && !g.out; arrow.visible = !!on; ring.visible = !!(on && g.r); let n = 0;
    if (on) {
      const T = S.t; arrow.position.set(g.ax ?? g.x, g.top + .35 + Math.abs(Math.sin(T * 3.4)) * .5, g.az ?? g.z); arrow.rotation.y = T * 2; if (g.r) { ring.position.set(g.x, .13, g.z); ring.scale.setScalar(g.r * (1 + .06 * Math.sin(T * 5))); }
      const way = g.by ? round([me.x, me.z], [g.x, g.z], g.by) : G.way(me.x, me.z, g.x, g.z, !!kid.car, g.up), start = kid.car ? 3 : 1.2; S.way = way; let total = 0; for (let i = 1; i < way.length; i++) total += Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]);
      let s = start + (T * 1.6 % 1.3), acc = 0, i = 1, py = kid.car ? 0 : kid.y; const stop = total - (g.r || .4) - .3; while (n < 26 && s < stop) { let L = Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]); while (s > acc + L && i < way.length - 1) { acc += L; i++; L = Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]); } const k = (s - acc) / L, x = lerp(way[i - 1][0], way[i][0], k), z = lerp(way[i - 1][1], way[i][1], k); py = ground(x, z, py + .7); o3.position.set(x, .13 + py, z); o3.rotation.set(0, Math.atan2(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]), 0); const f = clamp((s - start) * 1.5) * clamp((stop - s) * 1.5); o3.scale.setScalar(.35 + .75 * f); o3.updateMatrix(); chev.setMatrixAt(n++, o3.matrix); s += 1.3; }
    }
    chev.count = n; chev.visible = n > 0; chev.instanceMatrix.needsUpdate = true;
  }

  // ---------- moving ----------
  function input() { let x = stick.x, y = stick.y; if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1; if (keys.has('KeyW') || keys.has('ArrowUp')) y += 1; if (keys.has('KeyS') || keys.has('ArrowDown')) y -= 1; const k = Math.hypot(x, y); return { a: look.yaw - Math.atan2(x, y), k: Math.min(1, k) }; }
  function move(dt) {
    const free = S.view === 'play' && S.busy <= 0, q = free ? input() : { a: 0, k: 0 }, c = kid.car;
    if (c) {
      const x0 = c.x, z0 = c.z; c.drive(dt, q.a, q.k);
      if (c.type === 'dozer') for (const m of mounds) if (m.hp > 0) { const f = c.front(2.1), d = Math.min(Math.hypot(f.x - m.x, f.z - m.z), Math.hypot(c.x - m.x, c.z - m.z) - .35); if (d < 1.6 && Math.abs(c.v) > .3) { m.hp -= Math.abs(c.v) * dt * .2; c.dig = true; const v = c.v * dt * .45; const D = HS.dirt; m.x = clamp(m.x + Math.sin(c.h) * v, D[0], D[1]); m.z = clamp(m.z + Math.cos(c.h) * v, D[2], D[3]); c.x -= Math.sin(c.h) * c.v * dt * .35; c.z -= Math.cos(c.h) * c.v * dt * .35; if ((S.dig = (S.dig || 0) - dt) < 0) { S.dig = .12; G.sound.dig(); bits.dust(V(m.x, .2, m.z), 4, 1.1, '#b98048'); } if (m.hp < .1) { m.hp = 0; m.g.visible = false; bits.dust(V(m.x, .1, m.z), 18, 1.4, '#c99a63'); G.sound.put(false); check(); } } }
    }
    for (const k in cars) { const v = cars[k]; if (!v.clear && (Math.abs(v.x) > HS.clear[0] || v.z < HS.clear[1] || v.z > HS.clear[2] || !slab.visible)) v.clear = slab.visible; else if (!v.clear && slab.visible && v !== c) v.clear = true;
      for (const [d, r] of v.circles) { const x = v.x + Math.sin(v.h) * d, z = v.z + Math.cos(v.h) * d, [px, pz] = push(x, z, r, solids(true, v), v === c ? rounds(v, k === 'dozer') : []), m = Math.hypot(px, pz), cap = Math.min(1, 7 * dt / (m || 1)); v.x += px * cap; v.z += pz * cap; if (m > .02 && v === c) v.v *= .92; }
      v.update(dt, v === c && !kid.hop); }
    if (!c && !kid.hop) {
      const sp = 4.6 * q.k; kid.v = damp(kid.v, sp, 10, dt); if (q.k > .08) kid.h = wrap(kid.h + wrap(q.a - kid.h) * (1 - Math.exp(-12 * dt))); kid.x += Math.sin(kid.h) * kid.v * dt; kid.z += Math.cos(kid.h) * kid.v * dt; const [px, pz] = push(kid.x, kid.z, kid.r, solids(false), rounds(null)); kid.x += px; kid.z += pz;
      const sl = HS.slip && !kid.air && HS.slip(kid, state()); if (sl) { kid.x += (sl.vx - Math.sin(kid.h) * kid.v) * dt; kid.z = damp(kid.z, sl.z, 8, dt); kid.h = wrap(kid.h + wrap(Math.PI / 2 - kid.h) * (1 - Math.exp(-10 * dt))); if (!S.slip) G.sound.slide(); } S.slip = !!sl;
      const y = ground(kid.x, kid.z, kid.y); kid.vy -= 17 * dt; kid.y += kid.vy * dt; if (kid.y <= y) { if (kid.air && kid.vy < -3) { bits.dust(V(kid.x, y, kid.z), 5, .4); G.sound.step(); } kid.y = kid.air ? y : damp(kid.y, y, 18, dt); kid.vy = 0; kid.air = false; } else if (kid.y > y + .25) kid.air = true; else if (!kid.air) kid.y = damp(kid.y, y, 18, dt);
      if (kid.step) { kid.step = false; G.sound.step(); }
    }
    kid.update(dt); for (const m of mounds) if (m.hp > 0) { m.g.position.set(m.x, 0, m.z); m.g.scale.set(.75 + .25 * m.hp, .15 + .85 * m.hp, .75 + .25 * m.hp); }
    for (const p of P) if (p.door && S.done.has(p.id)) { const h = placed[p.id].userData.hinge; h.rotation.y = damp(h.rotation.y, dist(kid.x, kid.z, [p.at[0], p.at[2]]) < 2.1 && Math.abs(kid.y - p.box.min.y) < 1 && isKid() && S.step > p.step ? 1.75 : 0, 5, dt); }
    G.sound.engine(c && !kid.hop && S.view === 'play' ? c.type : null, c ? Math.abs(c.v) : 0); return q;
  }

  // ---------- camera ----------
  const eye = V(), aim = V(0, 1.2, 0); let snap = true;
  // inside a room: the roof and the walls between the camera and the builder are not drawn, with all that sits in them
  const cut = new Set(), BLOCK = ['wall', 'roof', 'floor', 'tower', 'keep'], inRoom = () => S.view === 'play' && !kid.car && (HS.rooms || []).find(r => kid.x > r[0] && kid.x < r[1] && kid.z > r[2] && kid.z < r[3] && kid.y > r[4] - .4 && kid.y < r[4] + 2.6);
  const partsOf = p => p.with = p.with || P.filter(q => q.on ? q.on === p.id : q !== p && !BLOCK.includes(kind(q)) && q.box.intersectsBox(p.box) && (kind(p) === 'roof' ? q.box.max.y > p.box.min.y + 1 : p.box.containsPoint(q.box.getCenter(V()))));
  function cutaway(ids) { for (const id of cut) if (!ids.has(id)) { cut.delete(id); if (placed[id]) placed[id].visible = true; } for (const id of ids) if (placed[id]) { cut.add(id); placed[id].visible = false; } }
  function camera(dt, q) {
    const wide = cam.aspect > 1; cam.fov = wide ? 52 : 64;
    // a parked vehicle right in front of the turning end camera would cover the finished house
    for (const k in cars) cars[k].group.visible = S.view !== 'end' && !(S.view === 'title' && cars[k].x < 0) || Math.hypot(cars[k].x - eye.x, cars[k].z - eye.z) > 9;
    scenery.visible = S.view !== 'title'; if (S.view !== 'play') { cutaway(new Set()); for (const m of scenery.children) m.visible = true; const a = S.t * .12 + (S.view === 'end' ? S.endA : .55), W = HS.view, d = (S.view === 'end' ? 15 : 16) * (wide ? 1 : 1.42) * W.d, ey = wide ? W.eye : W.eye * 1.42; aim.set(0, (wide ? W.y : W.y + .4) - (S.view === 'title' ? wide ? 1.5 : 1.9 : 0), W.z || 0); eye.set(Math.sin(a) * d, ey, Math.cos(a) * d); if (S.view === 'title') { const t = Math.sin(S.t * .16) * .4 - .28; eye.set(Math.sin(t) * d, ey - .4, Math.cos(t) * d); } cam.position.copy(eye); cam.lookAt(aim); snap = true; }
    else {
      const c = kid.car, me = c || kid, w = S.busy > 0 && c ? S.show : null; look.rest -= dt; if (w) { look.rest = .5; look.yaw = wrap(look.yaw + wrap(w.yaw - look.yaw) * (1 - Math.exp(-3.4 * dt))); look.pitch = damp(look.pitch, .5, 3, dt); } else S.show = null; if (look.rest < 0 && q.k > .1) { const d = wrap(me.h - look.yaw); if (c || Math.abs(d) < 2.5) look.yaw = wrap(look.yaw + d * (1 - Math.exp(-(c ? 2.1 : 1.3) * dt))); look.pitch = damp(look.pitch, c ? .4 : .32, 1.2, dt); } if (hand && look.rest < 0) look.pitch = damp(look.pitch, .62, 2, dt);
      let far = c ? c.cam[0] : 6.2, up = c ? c.cam[1] + (c.hold && c.type === 'crane' ? 1 : 0) : 1.35 + kid.y, tx = me.x + (c ? Math.sin(c.h) * 1.2 : 0), tz = me.z + (c ? Math.cos(c.h) * 1.2 : 0); if (w) { tx = lerp(c.x, w.x, .6); tz = lerp(c.z, w.z, .6); up = 1.1; } if (snap) aim.set(tx, up, tz); aim.x = damp(aim.x, tx, 12, dt); aim.z = damp(aim.z, tz, 12, dt); aim.y = damp(aim.y, up, 6, dt);
      const dir = V(-Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(look.yaw) * Math.cos(look.pitch)); let L = far * (wide ? 1 : 1.18), hit = L; const room = inRoom(), off = new Set(); // never look through the walls
      const through = b => { let t0 = 0, t1 = L; for (const k of ['x', 'y', 'z']) { let u = (b.min[k] - .15 - aim[k]) / (dir[k] || 1e-6), v = (b.max[k] + .15 - aim[k]) / (dir[k] || 1e-6); if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } return t0 < t1 ? t0 : 0; };
      for (const p of P) if (S.done.has(p.id)) if (room && !room[5] && p.at[1] > room[4] + 2.6) off.add(p.id); else if (BLOCK.includes(kind(p))) { const t0 = through(p.box); if (t0 > 0) { if (room && kind(p) !== 'floor') { off.add(p.id); for (const q of partsOf(p)) off.add(q.id); } else if (HS.see && t0 < 3.4) { off.add(p.id); for (const q of partsOf(p)) off.add(q.id); } else hit = Math.min(hit, t0); } else if (room && !room[5] && kind(p) === 'roof') { off.add(p.id); for (const q of partsOf(p)) off.add(q.id); } } cutaway(off); for (const m of scenery.children) { const t = m.userData.box ? through(m.userData.box) : 0, w = t > 0 || m.userData.leaf && m.userData.box.containsPoint(eye); m.visible = !(w && (room || m.userData.leaf)); if (w && m.visible) hit = Math.min(hit, t); }
      if (room) for (const p of P) if (p.ghost.visible && kind(p) === 'roof') p.f.visible = false; for (const m of inside.children) m.visible = !room || !(m.userData.y > room[4] + 2);
      hit = Math.max(1.1, hit - .1); look.dist = snap ? hit : hit < look.dist ? damp(look.dist, hit, 16, dt) : damp(look.dist, hit, 2.6, dt); eye.copy(aim).addScaledVector(dir, look.dist); eye.y = Math.max(.35, eye.y); snap = false; cam.position.copy(eye); S.shake = Math.max(0, (S.shake || 0) - dt * .4); if (S.shake) cam.position.add(V(rand(-1, 1), rand(-1, 1), 0).multiplyScalar(S.shake * .5)); cam.lookAt(aim);
    }
    if (cam.fov !== cam._f || cam.aspect !== cam._a) { cam.updateProjectionMatrix(); cam._f = cam.fov; cam._a = cam.aspect; }
  }

  // ---------- buttons ----------
  let act = null, shown = '';
  function buttons() { act = action(); const c = kid.car, id = act ? act.i : '', key = [id, !!c, S.view, !!hand].join(); if (key === shown) return; shown = key; $('act').hidden = !act; if (act) $('act').firstElementChild.firstElementChild.setAttribute('href', '#i-' + id); $('act').setAttribute('aria-label', { put: 'วาง', take: 'หยิบ', paint: 'ทาสี', dozer: 'ขึ้นรถดันดิน', tractor: 'ขึ้นรถแทรกเตอร์', crane: 'ขึ้นรถเครน', digger: 'ขึ้นรถขุด', dump: 'ขึ้นรถดัมพ์', mixer: 'ขึ้นรถโม่ปูน', dig: 'ขุดดิน', gravel: 'รับหิน', tip: 'เทหิน', pour: 'เทปูน' }[id] || ''); $('jump').hidden = !!c || !!hand; $('turn').hidden = $('away').hidden = !hand; $('out').hidden = $('horn').hidden = !c; }
  const doAct = () => { if (act) { const a = act; act = null; a.go(); shown = '-'; } else if (!kid.car) jump(); }, jump = () => { if (S.view === 'play' && isKid() && !kid.air && !kid.hop && S.busy <= 0) { kid.vy = 6.6; kid.y += .05; kid.air = true; G.sound.jump(); } }, horn = () => { if (kid.car) G.sound.horn(kid.car.type); };
  const press = (id, fn) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); G.sound.start(); fn(); }), click = (id, fn) => $(id).addEventListener('click', () => { G.sound.start(); fn(); });
  press('act', doAct); press('jump', jump); press('out', leave); press('horn', horn); press('turn', turn); press('away', away);
  // keyboard use of the round buttons
  for (const [id, fn] of [['act', doAct], ['jump', jump], ['out', leave], ['horn', horn], ['turn', turn], ['away', away]]) $(id).addEventListener('click', e => { if (e.detail === 0) fn(); });
  click('go', () => begin(false)); click('fresh', () => begin(true)); click('more', () => { S.view = 'play'; body.dataset.v = 'play'; setStep(LAST, false); shown = '-'; place('front'); }); click('deco', () => { $('more').click(); mode(true); }); click('mode', () => mode(!S.deco)); click('again', () => begin(true)); click('done', () => S.deco ? end() : mode(true));
  click('ex', () => { $('ex').classList.toggle('big'); layout(); G.sound.pick(); }); click('mute', () => { S.mute = !S.mute; G.sound.mute(S.mute); $('mute').classList.toggle('off', S.mute); $('mute').setAttribute('aria-pressed', S.mute); }); click('hint', () => G.sound.say(cur().say));
  $('pal').innerHTML = COLORS.map((c, i) => `<button type="button" style="--c:${c}" aria-label="สี ${['แดง', 'ส้ม', 'เหลือง', 'เขียว', 'เขียวน้ำทะเล', 'น้ำเงิน', 'ม่วง', 'ชมพู', 'ขาว', 'น้ำตาล'][i]}" aria-pressed="${!i}"></button>`).join('');
  [...$('pal').children].forEach((b, i) => b.addEventListener('click', () => { S.pal = i; [...$('pal').children].forEach((q, j) => q.setAttribute('aria-pressed', i === j)); kid.ink.color.set(COLORS[i]); G.sound.start(); G.sound.pick(); }));
  $('shelf').innerHTML = Object.keys(G.DECOR).map((k, i) => [i % 8 * 2 + (i > 7), i, k]).sort((a, b) => a[0] - b[0]).map(([, i, k]) => `<button type="button" data-k="${k}" aria-label="${G.DECOR[k].name}" aria-pressed="false" style="--i:${i}"></button>`).join('');
  for (const b of $('shelf').children) b.addEventListener('click', () => { G.sound.start(); choose(b.dataset.k); });
  { // the round stick; drag anywhere else to look about; tap the house to paint
    const st = $('stick'), kn = $('knob'); let id = null; const set = e => { const r = st.getBoundingClientRect(), m = r.width * .36; let x = (e.clientX - r.left - r.width / 2) / m, y = (r.top + r.height / 2 - e.clientY) / m; const k = Math.hypot(x, y); if (k > 1) { x /= k; y /= k; } stick.x = x; stick.y = y; kn.style.transform = `translate(${x * m}px,${-y * m}px)`; }, off = e => { if (e.pointerId !== id) return; id = null; stick.x = stick.y = 0; kn.style.transform = ''; };
    st.addEventListener('pointerdown', e => { e.preventDefault(); G.sound.start(); id = e.pointerId; try { st.setPointerCapture(id); } catch (_) {} set(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }); st.addEventListener('pointerup', off); st.addEventListener('pointercancel', off); st.addEventListener('lostpointercapture', off);
    let d = null; cv.addEventListener('pointerdown', e => { G.sound.start(); if (!d) { d = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} } }); cv.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.far += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY; if (d.far > 8) { look.yaw = wrap(look.yaw - dx * .0065); look.pitch = clamp(look.pitch + dy * .005, -.05, 1.25); look.rest = 1.6; } }); const up = e => { if (d && e.pointerId === d.id) { if (d.far <= 8 && e.type === 'pointerup') tap(e.clientX, e.clientY); d = null; } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('button') && (e.code === 'Space' || e.code === 'Enter')) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; keys.add(e.code); if (S.view !== 'play') return; if (e.code === 'KeyE' || e.code === 'Enter') doAct(); if (e.code === 'Space') kid.car ? doAct() : act ? doAct() : jump(); if (e.code === 'KeyQ') hand ? away() : leave(); if (e.code === 'KeyR') turn(); if (e.code === 'KeyH') horn(); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); stick.x = stick.y = 0; }); addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('visibilitychange', () => G.sound.pause(document.hidden));

  // ---------- keeping the game for later (this device only) ----------
  const KEY = () => (window.BUILD_KEY || '') + HS.key, save = () => { if (S.view !== 'play') return; try { const c = {}; for (const id of S.painted) c[id] = placed[id].userData.main.material.userData.hex; localStorage.setItem(KEY(), JSON.stringify({ step: S.step, done: [...S.done], c, m: mounds.map(q => +(q.hp > 0)), g: { ph: S.ph, p: site.get() }, d: decos.map(q => [q.k, +q.x.toFixed(2), +q.z.toFixed(2), +q.y.toFixed(2), +q.a.toFixed(3), q.g.main.material.userData.hex]) })); } catch (_) {} };
  const saved = (h = HS) => { try { const d = JSON.parse(localStorage.getItem((window.BUILD_KEY || '') + h.key)); return d && Array.isArray(d.done) && (d.step > 0 || d.m.includes(0)) ? d : null; } catch (_) { return null; } };
  function restore(d) { const ids = new Set(d.done); let i = 0; mounds.forEach((m, j) => { if (d.step > 0 || !d.m[j]) { m.hp = 0; m.g.visible = false; } }); if (!(d.step > 0) && !d.m.includes(1)) { S.ph = 1; site.set(d.g && d.g.p); while (S.ph < 3 && !need()) S.ph++; } if (d.step > 0) { floorIn(false); i = 1; while (i < LAST && stepOf(i).every(p => ids.has(p.id))) i++; }
    for (const p of P) if (ids.has(p.id) && p.step <= i) { S.done.add(p.id); const g = big[p.id] || G.makePiece(p); if (big[p.id]) delete big[p.id]; else { const l = items(STEPS[p.step].at), q = l.find(n => n.userData.pid === p.id) || l[0]; if (q) q.visible = false; scene.add(g); } G.setHome(g, p); placed[p.id] = g; } for (const id in d.c || {}) if (placed[id] && placed[id].userData.main && COLORS.includes(d.c[id])) { G.paintTo(placed[id].userData.main.material, d.c[id]); S.painted.add(id); } if (HS.taken) HS.taken(null, big);
    if (i === LAST) for (const q of (Array.isArray(d.d) ? d.d : []).slice(0, MOST)) if (Array.isArray(q) && Object.hasOwn(G.DECOR, q[0]) && q.slice(1, 5).every(Number.isFinite)) { const o = make(q[0], COLORS.includes(q[5]) ? q[5] : null); Object.assign(o, { x: q[1], z: q[2], y: q[3], a: q[4] }); o.g.position.set(o.x, o.y, o.z); o.g.rotation.y = o.a; decos.push(o); } return i; }
  function place(w) { if (w === 'front') { kid.car = null; Object.assign(kid, { x: -1.2, z: 12.4, y: 0, h: 2.65, v: 0, wave: 0, act: 0 }); look.yaw = 2.65; look.pitch = .3; snap = true; } }
  function begin(fresh) { const d = fresh ? null : saved(); S.view = 'none'; clear(); exScene.add(ex); const i = d ? restore(d) : 0; S.view = 'play'; body.dataset.v = 'play'; place('front'); setStep(i, true, i ? 0 : S.ph); if (decos.length) mode(true, false); $('ex').classList.remove('big'); shown = '-'; bits.dust(V(0, .5, 0), 30, 4); G.sound.pick(); layout(); }
  function end() { if (hand) drop(); S.deco = false; if (kid.car) { kid.car.v = 0; } kid.car = null; kid.hop = null; S.view = 'end'; park(); S.endA = .5 - S.t * .12; body.dataset.v = 'end'; body.classList.remove('painting', 'decor'); Object.assign(kid, { x: HS.view.end[0], z: HS.view.end[1], y: 0, h: .2, v: 0 }); { const [px, pz] = push(kid.x, kid.z, kid.r, solids(false), rounds(null)); kid.x += px; kid.z += pz; } kid.wave = 999; kid.roller.visible = false; G.sound.win(); S.boom = 0; shown = '-'; }
  function title() { S.view = 'title'; body.dataset.v = 'title'; clear(); scene.add(ex); Object.assign(kid, { x: HS.view.kid[0], z: HS.view.kid[1], h: .5 }); kid.wave = 1e9; mounds.forEach(m => { m.g.visible = false; m.hp = 0; }); $('fresh').hidden = !saved(); strip(); cards(); }
  // which house: a row of pictures on the first page; the last choice is remembered on this device
  const LAST_HOUSE = (window.BUILD_KEY || '') + 'little-builder-house', IDS = Object.keys(G.HOUSES), built = h => { const d = saved(h); return !!d && d.step >= h.steps.filter(s => s !== PAINT).length; };
  $('homes').innerHTML = IDS.map(id => `<button type="button" data-h="${id}"><img src="img/${id}.webp" alt=""><b>${G.HOUSES[id].name}</b></button>`).join('');
  function cards() { for (const b of $('homes').children) { const h = G.HOUSES[b.dataset.h]; b.setAttribute('aria-pressed', h === HS); b.classList.toggle('built', built(h)); } }
  function pick(id) { useHouse(id); try { localStorage.setItem(LAST_HOUSE, HS.id); } catch (_) {} title(); }
  for (const b of $('homes').children) b.addEventListener('click', () => { G.sound.start(); G.sound.pick(); pick(b.dataset.h); }); click('homesbtn', title);

  // ---------- picture ----------
  let W = 1, Hh = 1, ratio = Math.min(devicePixelRatio || 1, 1.75), exBox = null, slow = 0, frames = 0;
  function layout() { W = innerWidth; Hh = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, Hh, false); cam.aspect = W / Hh; const r = $('ex').getBoundingClientRect(), b = 5; exBox = r.width ? [r.left + b, r.top + b, r.width - 2 * b, r.height - 2 * b] : null; }
  function draw() {
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, Hh); renderer.clear(); renderer.render(scene, cam);
    if (S.view === 'play' && exBox && ex.parent === exScene) { const [x, y, w, h] = exBox, a = S.t * .45, [k, ky, ly, lz] = HS.view.ex; exCam.position.set(Math.sin(a) * k, ky, Math.cos(a) * k + lz); exCam.lookAt(0, ly, lz); if (exCam.aspect !== w / h) { exCam.aspect = w / h; exCam.updateProjectionMatrix(); } renderer.setScissorTest(true); renderer.setScissor(x, Hh - y - h, w, h); renderer.setViewport(x, Hh - y - h, w, h); renderer.clear(); const s = renderer.shadowMap.enabled; renderer.render(exScene, exCam); renderer.shadowMap.enabled = s; renderer.setScissorTest(false); }
  }
  G.tick = dt => {
    S.t += dt; if (S.busy > 0) S.busy -= dt; const q = move(dt); G.runTweens(dt); carry(dt); buttons(); ghosts(); guide(dt); ghostFill[1].opacity = .38 + .2 * Math.sin(S.t * 6); ghostFill[0].opacity = .2 + .07 * Math.sin(S.t * 3); bits.update(dt); yard.update(dt); site.update(dt);
    if (S.view === 'end' && (S.boom -= dt) < 0) { S.boom = .7; bits.burst(V(rand(-7, 7), rand(6, 9), rand(-5, 6)), 30, COLORS, 6); }
    camera(dt, q);
  };
  let last = 0; const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); if (last && !document.hidden) { frames++; slow += Math.min(.2, (t - last) / 1000); if (frames === 90) { if (slow / 90 > .03 && ratio > 1) { ratio = Math.max(1, ratio - .4); layout(); } else if (slow / 90 > .045 && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } frames = 0; slow = 0; } } last = t; G.tick(dt); draw(); };
  G.draw = draw; G.layout = layout; G.renderer = renderer; G.debug = { get STEPS() { return STEPS; }, get house() { return HS; }, get cur() { return cur(); }, site, kid, cars, stick, look, mounds, pick, saved, placed, cam, tap, decos, choose, mode, turn, away, get hand() { return hand; }, leave, doAct, paint, end, begin, action: () => act, COLORS };
  addEventListener('resize', layout); if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe(body); }
  { let id = 'one'; try { id = localStorage.getItem(LAST_HOUSE) || id; } catch (_) {} useHouse(id); } title(); layout(); G.tick(.001); $('go').disabled = false; body.classList.add('ready'); requestAnimationFrame(loop);
}
