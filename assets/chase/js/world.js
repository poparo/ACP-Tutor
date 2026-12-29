// Materials of the abandoned building, small things to scatter, and the lift. The rooms and corridors are in map.js.
const LZ = -20, HW = 1.5, CH = 3;      // lift door plane, half corridor width, corridor height
G.buildWorld = scene => {
  const W = { group: new THREE.Group(), update: null }; scene.add(W.group);
  const R = rng(42), add = m => (W.group.add(m), m);
  const std = o => new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o });
  const mesh = (g, m, cast = true, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; return o; };

  // ---- wall: plaster above, glossy green paint below, both peeling ----
  const ww = 1024, wh = 512, cracks = [];
  for (let i = 0; i < 9; i++) { let x = R() * ww, y = R() * wh * .7, a = R() * 6.28; const pts = [[x, y]]; for (let k = 0; k < 26; k++) { a += (R() - .5) * 1.1; x += Math.cos(a) * 11; y += Math.sin(a) * 11 + 3; pts.push([x, y]); } cracks.push(pts); }
  const drawCracks = (g, c, w) => { g.strokeStyle = c; g.lineCap = 'round'; for (const p of cracks) for (let k = 1; k < p.length; k++) { g.lineWidth = w * (1 - k / p.length) + .4; g.beginPath(); g.moveTo(...p[k - 1]); g.lineTo(...p[k]); g.stroke(); } };
  const line = wh * .6, peel = (x, y) => noise(x * .5, y * .5) * .62 + noise(x * 1.7 + 90, y * 1.7) * .38 + (y > line ? .02 : 0) + smooth(wh * .86, wh, y) * .12 - .6;
  const wallC = canvas(ww, wh, g => {
    g.fillStyle = '#aeb5a0'; g.fillRect(0, 0, ww, wh); g.fillStyle = '#466352'; g.fillRect(0, line, ww, wh); g.fillStyle = '#23342b'; g.fillRect(0, line - 4, ww, 7);
    pixels(g, ww, wh, (x, y, c) => {
      const p = peel(x, y), n = noise(x * 2.7, y * 2.7), big = noise(x * .25 + 40, y * .25 + 11);
      let k = .72 + n * .3 + (big - .5) * .5;
      if (p > 0) { const q = 92 + n * 52; c[0] = q; c[1] = q * .96; c[2] = q * .87; k = .62 + big * .4; if (p < .014) k *= .42; }
      else if (p > -.016) k *= 1.22;
      const run = Math.max(0, noise(x * 1.9, 30 + y * .05) - .52) * 2.6 * (1 - y / wh * .7); // long water runs from the ceiling
      const damp = smooth(wh * .8, wh, y) * .55 + smooth(60, 0, y) * .5 + run;
      k *= 1 - clamp(damp) * .72; c[0] *= k * (1 + run * .12); c[1] *= k; c[2] *= k * (1 - run * .25);
    });
    drawCracks(g, 'rgba(16,18,14,.75)', 3);
  });
  const wallB = canvas(ww, wh, g => { g.fillStyle = '#999'; g.fillRect(0, 0, ww, wh); pixels(g, ww, wh, (x, y, c) => { const p = peel(x, y); let v = 150 + noise(x * 3, y * 3) * 26; if (p > 0) v -= 62 - noise(x * 5, y * 5) * 34; else if (p > -.016) v += 34; c[0] = c[1] = c[2] = v; }); drawCracks(g, '#222', 4); });
  const wallMat = std({ map: tex(wallC, { rep: [1, 1] }), bumpMap: tex(wallB, { srgb: false, rep: [1, 1] }), bumpScale: 3.2, roughness: .78 });
  // ---- floor ----
  const fs = 512, wet = (x, y) => noise(x * .5 + 17, y * .5 + 60);
  const floorC = canvas(fs, fs, g => {
    const n = 6, s = fs / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (i + j) % 2 ? 142 : 62, d = R() * 24 - 12; g.fillStyle = R() < .07 ? '#3a352c' : `rgb(${v + d},${v + d - 2},${v * .88 + d})`; g.fillRect(i * s, j * s, s, s); g.strokeStyle = '#14130f'; g.lineWidth = 2.4; g.strokeRect(i * s, j * s, s, s); }
    pixels(g, fs, fs, (x, y, c) => { const k = (.5 + noise(x * 2, y * 2) * .62) * (1 - smooth(.55, .8, wet(x, y)) * .5) * (1 - smooth(.62, .8, noise(x + 130, y + 9)) * .5); c[0] *= k; c[1] *= k * .98; c[2] *= k * .9; });
  });
  const floorR = canvas(fs, fs, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, fs, fs); pixels(g, fs, fs, (x, y, c) => { const v = 225 - smooth(.56, .68, wet(x, y)) * 145 + noise(x * 4, y * 4) * 20; c[0] = c[1] = c[2] = v; }); });
  const floorMat = std({ map: tex(floorC, { rep: [1, 1] }), roughnessMap: tex(floorR, { srgb: false, rep: [1, 1] }), roughness: 1, bumpMap: tex(floorC, { rep: [1, 1] }), bumpScale: 1.2 });
  // ---- ceiling ----
  const ceilC = canvas(fs, fs, g => {
    const n = 5, s = fs / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 120 + R() * 26; g.fillStyle = R() < .14 ? '#070706' : `rgb(${v},${v},${v * .9})`; g.fillRect(i * s, j * s, s, s); g.strokeStyle = '#2b2a25'; g.lineWidth = 5; g.strokeRect(i * s, j * s, s, s); }
    pixels(g, fs, fs, (x, y, c) => { const m = noise(x * .7 + 50, y * .7), ring = smooth(.05, 0, Math.abs(m - .6)) * .5, k = (.45 + noise(x * 2, y * 2) * .6) * (1 - ring) * (1 - smooth(.6, .85, m) * .4); c[0] *= k; c[1] *= k * (1 - ring * .15); c[2] *= k * (1 - ring * .4); });
  });
  const ceilMat = std({ map: tex(ceilC, { rep: [1, 1] }), roughness: 1 });
  // ---- metals ----
  const steelC = canvas(256, 512, g => { g.fillStyle = '#8f9490'; g.fillRect(0, 0, 256, 512); pixels(g, 256, 512, (x, y, c) => { const k = .66 + noise(x * 9, y * .18) * .3 + noise(x * .8, y * .8) * .22 - smooth(400, 512, y) * .32, r = smooth(.6, .78, noise(x * 1.2 + 70, y * .9 + (y > 330 ? 40 : 0)) + smooth(420, 512, y) * .16); c[0] = lerp(c[0] * k, 96 * k, r); c[1] = lerp(c[1] * k, 58 * k, r); c[2] = lerp(c[2] * k, 36 * k, r); }); g.strokeStyle = 'rgba(225,230,225,.22)'; for (let i = 0; i < 46; i++) { g.lineWidth = R() * 1.4; g.beginPath(); const x = R() * 256, y = R() * 512; g.moveTo(x, y); g.lineTo(x + (R() - .5) * 60, y + (R() - .3) * 70); g.stroke(); } });
  const steelT = tex(steelC);
  const steel = W.steel = std({ map: steelT, metalness: .72, roughness: .42, bumpMap: steelT, bumpScale: .5 });
  const darkMetal = std({ color: 0x33352f, metalness: .55, roughness: .6 });
  const rust = std({ color: 0x5d4030, metalness: .35, roughness: .85 });
  // ---- shell ----
  const endMat = std({ map: wallMat.map.clone(), bumpMap: wallMat.bumpMap.clone(), bumpScale: 3 }); endMat.map.needsUpdate = endMat.bumpMap.needsUpdate = true; endMat.map.repeat.set(.5, 1); endMat.bumpMap.repeat.set(.5, 1);
  const moonT = tex(canvas(256, 256, g => { g.fillStyle = '#8fa6b4'; g.fillRect(0, 0, 256, 256); pixels(g, 256, 256, (x, y, c) => { const k = .35 + noise(x, y) * .9; c[0] *= k; c[1] *= k; c[2] *= k; }); g.fillStyle = '#0b0d0d'; for (const x of [0, 80, 164, 246]) g.fillRect(x, 0, 11, 256); for (const y of [0, 120, 246]) g.fillRect(0, y, 256, 11); g.beginPath(); g.moveTo(95, 20); g.lineTo(150, 60); g.lineTo(120, 108); g.lineTo(92, 90); g.fill(); }));
  W.moon = new THREE.MeshBasicMaterial({ map: moonT, color: 0x9fb8c8, fog: true });
  // ---- old wooden doors along the corridor ----
  const woodC = canvas(256, 512, g => { g.fillStyle = '#5b4a38'; g.fillRect(0, 0, 256, 512); pixels(g, 256, 512, (x, y, c) => { const k = .5 + noise(x * 6, y * .35) * .5 + noise(x, y) * .3 - smooth(400, 512, y) * .3; c[0] *= k; c[1] *= k; c[2] *= k; }); g.lineWidth = 6; for (const [x, y, w, h] of [[36, 40, 184, 170], [36, 260, 184, 200]]) { g.strokeStyle = '#1d150e'; g.strokeRect(x, y, w, h); g.strokeStyle = 'rgba(180,150,115,.25)'; g.lineWidth = 2; g.strokeRect(x + 6, y + 6, w - 12, h - 12); g.lineWidth = 6; } });
  const wood = std({ map: tex(woodC), bumpMap: tex(woodC, { srgb: false }), bumpScale: 1.5, roughness: .75 });
  // ---- things left behind ----
  const paper = std({ color: 0xb8b29c, side: THREE.DoubleSide, roughness: 1 }), rubMat = std({ color: 0x77766c, roughness: 1 });
  const chair = new THREE.Group(); chair.add(mesh(merge([box(.4, .04, .4, 0, .45), box(.4, .3, .03, 0, .82, -.19), ...[[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].map(p => box(.03, .45, .03, p[0], .22, p[1])), box(.03, .5, .03, -.18, .7, -.19), box(.03, .5, .03, .18, .7, -.19)]), wood));
  const bucket = new THREE.Group(); bucket.add(mesh(merge([at(new THREE.CylinderGeometry(.17, .13, .3, 20, 1, true), 0, .15, 0), at(new THREE.CylinderGeometry(.13, .13, .01, 20), 0, .01, 0), at(new THREE.TorusGeometry(.17, .008, 6, 24), 0, .3, 0, Math.PI / 2)]), Object.assign(steel.clone(), { side: THREE.DoubleSide })));
  const cart = new THREE.Group(); cart.add(mesh(merge([box(.5, .03, .8, 0, .25), box(.5, .03, .8, 0, .75), ...[[-.24, -.38], [.24, -.38], [-.24, .38], [.24, .38]].map(p => box(.025, .9, .025, p[0], .5, p[1])), ...[[-.24, -.38], [.24, -.38], [-.24, .38], [.24, .38]].map(p => at(new THREE.CylinderGeometry(.05, .05, .03, 14), p[0], .05, p[1], 0, 0, Math.PI / 2)), box(.3, .22, .3, .03, .88, .1), box(.2, .12, .26, -.08, .33, -.15)]), steel));
  const cab = new THREE.Group(); cab.add(mesh(merge([box(.5, 1.7, .42, 0, .85), box(.44, .5, .02, 0, 1.38, .22), box(.44, .5, .02, 0, .82, .22), box(.44, .5, .02, 0, .27, .22), box(.12, .02, .03, 0, 1.4, .24), box(.12, .02, .03, 0, .84, .24)]), std({ color: 0x50594d, metalness: .4, roughness: .6, map: steelT })));
  W.k = { mesh, std, wallMat, floorMat, ceilMat, steel, darkMetal, rust, wood, paper, rubMat, steelT }; W.props = { chair, bucket, cart, cab };
  // stains and hand marks on the walls (dirt, never blood)
  const stainT = tex(canvas(256, 512, g => { const r = rng(5); for (let i = 0; i < 26; i++) { const x = 30 + r() * 196, h = 120 + r() * 380, w = 2 + r() * 11, q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(12,10,6,.5)'); q.addColorStop(1, 'rgba(12,10,6,0)'); g.fillStyle = q; g.fillRect(x, 0, w, h); } }));
  const handT = tex(canvas(256, 256, g => { g.strokeStyle = g.fillStyle = 'rgba(10,9,6,.75)'; g.lineCap = 'round'; g.beginPath(); g.ellipse(128, 150, 30, 36, 0, 0, 7); g.fill(); for (const [x, y, w] of [[62, 96, 12], [96, 44, 13], [132, 30, 13], [168, 48, 12], [196, 130, 13]]) { g.lineWidth = w; g.beginPath(); g.moveTo(128 + (x - 128) * .35, 140); g.quadraticCurveTo(x, y + 40, x, y); g.stroke(); } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .6})`; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 5); } }));
  W.k.stainT = stainT; W.k.handT = handT;
  // dust in the air
  const dn = 420, dp = new Float32Array(dn * 3); for (let i = 0; i < dn; i++) dp.set([(R() * 2 - 1) * 5, R() * 2.9, (R() * 2 - 1) * 5], i * 3);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  W.dust = add(new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, L: { value: V() }, D: { value: V(0, 0, -1) }, k: { value: 1 }, s: { value: 1 } }, vertexShader: 'uniform float t,s;uniform vec3 L,D;varying float a;void main(){vec3 p=position;p.x+=sin(t*.21+p.z*3.)*.18;p.y=mod(p.y-t*.025+sin(t*.3+p.x*7.)*.05,2.95);p.z+=sin(t*.13+p.y*5.)*.2;vec3 v=p-L;float d=length(v);a=smoothstep(.86,.97,dot(v/d,D))*smoothstep(9.,.8,d);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(9.,s*7./-q.z);}', fragmentShader: 'uniform float k;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.78)*a*k*smoothstep(.5,.0,r)*.5,1.);}' }))); W.dust.frustumCulled = false;

  // ================= the lift =================
  const L = W.lift = { group: new THREE.Group() }; W.group.add(L.group);
  const enamelC = canvas(512, 512, g => { g.fillStyle = '#c3bd9f'; g.fillRect(0, 0, 512, 512); pixels(g, 512, 512, (x, y, c) => { const chip = smooth(.72, .74, noise(x * 1.4 + 20, y * 1.4) * .7 + noise(x * 5, y * 5) * .3 + smooth(430, 512, y) * .12), k = .72 + noise(x * 1.2, y * 1.2) * .34 - smooth(330, 512, y) * .3; c[0] = lerp(c[0] * k, 74, chip); c[1] = lerp(c[1] * k, 47, chip); c[2] = lerp(c[2] * k, 30, chip); }); g.strokeStyle = 'rgba(48,42,30,.55)'; g.lineWidth = 1.3; for (const [x, y] of [[90, 250], [130, 262], [300, 180], [330, 330], [410, 215]]) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 9, y); g.lineTo(x + i * 9 + 14, y + 60 + R() * 40); g.stroke(); } });
  const enamel = L.enamel = std({ map: tex(enamelC), roughness: .45, metalness: .08, bumpMap: tex(enamelC, { srgb: false }), bumpScale: 1 });
  const cf = LZ - .2, cb = LZ - 2.35, cw = 1.1, cd = (cf + cb) / 2, chh = 2.4;   // cabin front, back, half width, centre, height
  const cp = (w, h, m, x, y, z, rx, ry) => { const o = mesh(new THREE.PlaneGeometry(w, h), m, false); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); L.group.add(o); return o; };
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { cp(1.05, chh, enamel, s * cw, chh / 2, cf - .54 - i * 1.07, 0, -s * Math.PI / 2); }
  for (const x of [-.735, 0, .735]) cp(.72, chh, enamel, x, chh / 2, cb, 0, 0);
  const trim = [box(2.2, .16, .02, 0, .08, cb + .012), box(.02, .16, 2.1, -cw + .012, .08, cd), box(.02, .16, 2.1, cw - .012, .08, cd), ...[-1, 1].map(s => at(new THREE.CylinderGeometry(.02, .02, 1.9, 12), s * (cw - .07), .92, cd, Math.PI / 2)), at(new THREE.CylinderGeometry(.02, .02, 2.0, 12), 0, .92, cb + .07, 0, 0, Math.PI / 2)];
  for (const x of [-.367, .367]) trim.push(box(.02, chh, .01, x, chh / 2, cb + .004)); for (const s of [-1, 1]) trim.push(box(.01, chh, .02, s * (cw - .004), chh / 2, cd));
  // front wall around the opening, seen from both sides
  const op = .6, oh = 2.12, side = HW - op;
  L.group.add(mesh(merge([box(side, CH, .04, -(op + side / 2), CH / 2, LZ), box(side, CH, .04, op + side / 2, CH / 2, LZ), box(op * 2, CH - oh, .04, 0, (CH + oh) / 2, LZ)]), endMat));
  const inF = []; for (const s of [-1, 1]) inF.push(box(cw - op, chh, .03, s * (op + (cw - op) / 2), chh / 2, cf)); inF.push(box(op * 2, chh - oh, .03, 0, (chh + oh) / 2, cf)); L.group.add(mesh(merge(inF), enamel, false));
  for (const s of [-1, 1]) trim.push(box(.1, oh + .1, .05, s * (op + .05), (oh + .1) / 2, LZ + .03), box(.05, oh, .16, s * (op + .024), oh / 2, LZ - .1)); trim.push(box(op * 2 + .2, .1, .05, 0, oh + .05, LZ + .03), box(op * 2 + .1, .04, .16, 0, oh + .02, LZ - .1), box(op * 2, .012, .2, 0, .006, LZ - .1));
  L.group.add(mesh(merge(trim), steel));
  const matC = canvas(256, 256, g => { g.fillStyle = '#2c2b27'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#46443c'; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.beginPath(); g.arc(x * 16 + 8, y * 16 + 8, 5, 0, 7); g.fill(); } pixels(g, 256, 256, (x, y, c) => { const k = .55 + noise(x * 1.5, y * 1.5) * .7; c[0] *= k; c[1] *= k; c[2] *= k; }); });
  cp(2.2, 2.2, std({ map: tex(matC, { rep: [2, 2] }), bumpMap: tex(matC, { rep: [2, 2], srgb: false }), bumpScale: 2, roughness: .6 }), 0, .003, cd, -Math.PI / 2, 0);
  cp(2.2, 2.2, std({ color: 0x2a2a26, roughness: .7 }), 0, chh, cd, Math.PI / 2, 0);
  L.lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); const lamp = cp(1.2, .8, L.lampMat, 0, chh - .012, cd, Math.PI / 2, 0); L.group.add(mesh(merge([box(1.3, .03, .05, 0, chh - .02, cd - .42), box(1.3, .03, .05, 0, chh - .02, cd + .42), box(.05, .03, .8, -.62, chh - .02, cd), box(.05, .03, .8, .62, chh - .02, cd), box(.02, .03, .8, 0, chh - .02, cd)]), steel, false));
  // doors, each with a narrow window so floors can be seen going past
  const leafShape = new THREE.Shape([[0, 0], [.61, 0], [.61, oh], [0, oh]].map(p => new THREE.Vector2(...p))); leafShape.holes.push(new THREE.Path([[.23, .95], [.23, 1.75], [.38, 1.75], [.38, .95]].map(p => new THREE.Vector2(...p))));
  const leafG = new THREE.ExtrudeGeometry(leafShape, { depth: .04, bevelEnabled: false }); { const p = leafG.attributes.position, u = leafG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / .61, p.getY(i) / oh); }
  const winFrame = merge([box(.025, .85, .055, .225, 1.35, .02), box(.025, .85, .055, .385, 1.35, .02), box(.18, .025, .055, .305, .94, .02), box(.18, .025, .055, .305, 1.76, .02)]);
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fb0a4, transparent: true, opacity: .14, roughness: .15, metalness: 0 });
  L.leaves = [-1, 1].map(s => { const g = new THREE.Group(); const a = mesh(leafG, steel); g.add(a, mesh(winFrame, darkMetal)); const q = new THREE.Mesh(new THREE.PlaneGeometry(.15, .8), glass); q.position.set(.305, 1.35, .02); q.material.side = THREE.DoubleSide; g.add(q); g.position.set(s < 0 ? -.61 : 0, .012, LZ - .12); L.group.add(g); return { g, x: g.position.x, s }; });
  // moving shaft wall behind the doors
  const shaftC = canvas(256, 768, g => { g.fillStyle = '#17120e'; g.fillRect(0, 0, 256, 768); for (let y = 0; y < 32; y++) for (let x = -1; x < 6; x++) { const v = 26 + R() * 26; g.fillStyle = `rgb(${v * 1.5},${v},${v * .8})`; g.fillRect(x * 48 + (y % 2) * 24, y * 24, 45, 21); } g.fillStyle = '#4b4a44'; g.fillRect(0, 330, 256, 90); g.fillStyle = '#0a0a09'; g.fillRect(0, 420, 256, 8); const q = g.createLinearGradient(0, 428, 0, 560); q.addColorStop(0, 'rgba(255,214,140,.95)'); q.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = q; g.fillRect(0, 428, 256, 132); });
  L.shaftT = tex(shaftC); L.shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 2.13), new THREE.MeshBasicMaterial({ map: L.shaftT, color: 0xbbbbbb, fog: false })); L.shaft.position.set(0, 1.07, LZ - .05); L.shaft.rotation.y = Math.PI; L.shaftT.repeat.set(1, .75); L.group.add(L.shaft); L.shaft.visible = false;
  // red dot display, one inside and one in the corridor
  L.dc = canvas(192, 96, () => {}); L.dt = tex(L.dc);
  const FONT = { 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', '-': '000000111000000', E: '111100111100111', '?': '111001011000010', ' ': '000000000000000' };
  L.show = (ch, arrow = 0, blink = 1) => {
    const g = L.dc.getContext('2d'); g.fillStyle = '#120302'; g.fillRect(0, 0, 192, 96);
    const dot = (x, y, on) => { g.fillStyle = on ? `rgba(255,${58 * blink},${28 * blink},${blink})` : 'rgba(80,14,8,.45)'; g.beginPath(); g.arc(x, y, 5.6, 0, 7); g.fill(); };
    const f = FONT[ch] || FONT[' ']; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) dot(112 + c * 16 + 8, 13 + r * 16 + 2, f[r * 3 + c] === '1');
    const up = ['00100', '01110', '10101', '00100', '00100']; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) dot(18 + c * 15, 15 + r * 16, arrow && up[arrow > 0 ? r : 4 - r][c] === '1');
    L.dt.needsUpdate = true;
  };
  L.dispMat = new THREE.MeshBasicMaterial({ map: L.dt, fog: false }); const dispG = new THREE.PlaneGeometry(.36, .18), casing = mesh(merge([box(.46, .26, .05, 0, 2.25, cf - .03), box(.46, .26, .05, 0, 2.42, LZ + .035)]), darkMetal);
  const d1 = new THREE.Mesh(dispG, L.dispMat); d1.position.set(0, 2.25, cf - .057); d1.rotation.y = Math.PI; const d2 = new THREE.Mesh(dispG, L.dispMat); d2.position.set(0, 2.42, LZ + .062); L.group.add(casing, d1, d2); L.show('1');
  // notices
  const sign = (w, h, bg, fg, lines) => tex(canvas(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, s, y]) => { g.font = `700 ${s}px "Bai Jamjuree",sans-serif`; g.fillText(t, w / 2, y * h); }); pixels(g, w, h, (x, y, c) => { const k = .55 + noise(x * .9, y * .9) * .6; const q = smooth(.7, .74, noise(x * 2 + 33, y * 2)); for (let i = 0; i < 3; i++) c[i] = lerp(c[i] * k, 60 - i * 12, q); }); }));
  W.k.sign = sign; const note = (t, w, h, x, y, z, ry, rz = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: t, roughness: .6 })); o.position.set(x, y, z); o.rotation.set(0, ry, rz); L.group.add(o); };
  note(sign(384, 256, '#c9c2a6', '#7d2318', [['ห้ามพิงประตู', 62, .4], ['อันตราย', 48, .7]]), .3, .2, .84, 1.62, cf - .02, Math.PI, .05);
  note(sign(384, 256, '#c9c2a6', '#25382e', [['บรรทุกได้ไม่เกิน', 44, .32], ['6 คน', 86, .64]]), .3, .2, cw - .01, 1.7, cd + .2, -Math.PI / 2, -.03);
  note(sign(512, 200, '#7d2318', '#d9d2b6', [['ลิฟต์เสีย', 96, .52]]), .62, .24, -1.02, 1.62, LZ + .03, 0, -.12);
  // call button in the corridor
  L.call = new THREE.MeshBasicMaterial({ color: 0x5a1409 }); L.group.add(mesh(box(.14, .26, .03, .86, 1.15, LZ + .035), steel)); const cb1 = new THREE.Mesh(at(new THREE.CylinderGeometry(.03, .03, .03, 20), .86, 1.17, LZ + .055, Math.PI / 2), L.call); L.group.add(cb1);
  L.setDoor = o => { for (const l of L.leaves) l.g.position.x = l.x + l.s * o * .585; };
  L.setDoor(0);

  // ---- different look for each floor ----
  const T = { // wall tint, floor tint, fog colour, fog depth, light colour, light power, moon
    1: ['#ffffff', '#ffffff', '#080d0b', .085, '#cfe6c4', 1, '#9fb8c8'],
    2: ['#8fc0c4', '#6f979c', '#04100f', .1, '#8fe0d8', .8, '#7fc0d0'],
    3: ['#d9a48e', '#b08a7c', '#130503', .1, '#ff4a2a', 1.15, '#a08080'],
    4: ['#8a8780', '#8a867e', '#030404', .15, '#c8d0cc', .34, '#404850'],
    5: ['#e8d39a', '#c0b080', '#343a30', .17, '#f2e6b0', 1.2, '#c8d4c0']
  };
  W.floor = 0;
  W.setFloor = n => {
    if (W.floor === n) return; W.floor = n; const t = T[n];
    wallMat.color.set(t[0]); endMat.color.set(t[0]); floorMat.color.set(t[1]); ceilMat.color.set(t[1]); scene.fog.color.set(t[2]); scene.background.set(t[2]); W.lightCol = new THREE.Color(t[4]); W.lightPow = t[5]; W.moon.color.set(t[6]);
    floorMat.roughness = 1.5;
  };
  return W;
};
