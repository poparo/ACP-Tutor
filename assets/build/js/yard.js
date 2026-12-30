// The building site and the town round it. Nothing here moves except the clouds.
G.EDGE = { x0: -14, x1: 19, z0: -16.5, z1: 13 };
// places where the materials wait. at: middle; r: how close to stand
G.STORE = { wood: { at: [-9.5, 4.4], r: 2.3 }, brick: { at: [-9.5, 1], r: 2.3 }, glass: { at: [-9.5, -2.4], r: 2.3 }, tile: { at: [-9.5, -5.8], r: 2.3 }, wall: { at: [12.6, .4], r: 5.2 }, door: { at: [12.6, -6], r: 4.8 }, roof: { at: [2, -12], r: 8.4 } };
G.buildYard = scene => {
  const s = new Geo(), r = rng(21), out = { solid: [] }, E = G.EDGE;
  // lawn in big soft squares
  { const N = 46, q = 4, p = [], c = [], n = [], a = new THREE.Color(), hill = (x, z) => { const d = Math.max(0, Math.hypot(x - 2, z) - 44); return d * d * .0042 * (.6 + .4 * Math.sin(x * .07) * Math.cos(z * .06)); };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i - N / 2) * q, z = (j - N / 2) * q; a.set((i + j) % 2 ? '#7fd05a' : '#76c852').multiplyScalar(.97 + r() * .06); for (const [u, v] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { p.push(x + u * q, hill(x + u * q, z + v * q) - .02, z + v * q); c.push(a.r, a.g, a.b); n.push(0, 1, 0); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(g, G.matte); m.receiveShadow = true; scene.add(m); }
  const flat = (w, d, x, z, c, y = .02, h = .06) => s.box(w, h, d, x, y, z, c, .02);
  // plot, yards, road
  flat(12.4, 11, 0, .4, '#c99a63', .02, .08); flat(11.6, 10.2, 0, .4, '#d3a66e', .03, .08);
  flat(4.4, 14.4, -9.7, -.7, '#e9d6ae', .02); flat(6.4, 13.4, 12.6, -2.4, '#e9d6ae', .02); flat(8.6, 5.6, 2, -12, '#e9d6ae', .02);
  flat(13.4, 5.4, 9.6, 11.6, '#8d95a3', .02); flat(10.6, 5.2, -9, 11.6, '#8d95a3', .02); for (let i = 0; i < 4; i++) flat(.16, 4.6, -14.1 + i * 3.4, 11.6, '#ffffff', .035); flat(5.6, 5.4, -8.2, -12.6, '#d9dde3', .02); for (let i = 0; i < 4; i++) flat(.16, 4.8, 3.5 + i * 4.05, 11.6, '#ffffff', .035); flat(12.4, .16, 9.6, 9.2, '#ffffff', .035);
  flat(2.6, 7.4, -1.6, 9.6, '#efe3c6', .025); flat(120, 7, 0, 19.5, '#6d7482', .02); flat(120, 1.3, 0, 15.4, '#d9dde3', .06, .16); flat(120, 1.3, 0, 23.6, '#d9dde3', .06, .16); for (let i = 0; i < 24; i++) flat(2, .22, -46 + i * 4, 19.5, '#ffffff', .04);
  // white fence round the site, open to the road
  const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / .62), a = Math.atan2(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; for (const y of [.42, .82]) s.box(.09, .12, L, mx, y, mz, '#f4f4f0', .03, 0, a); for (let i = 0; i <= n; i++) s.box(.2, 1.05, .13, lerp(x0, x1, i / n), .55, lerp(z0, z1, i / n), '#ffffff', .05, 0, a + Math.PI / 2); };
  fence(E.x0 - .6, E.z1 + 1, E.x0 - .6, E.z0 - .6); fence(E.x0 - .6, E.z0 - .6, E.x1 + .6, E.z0 - .6); fence(E.x1 + .6, E.z0 - .6, E.x1 + .6, E.z1 + 1); fence(E.x0 - .6, E.z1 + 1, -5, E.z1 + 1);
  // trees
  const tree = (x, z, k = 1, t = 0) => { const y = Math.max(0, 0), a = r() * 1.5, G1 = t ? ['#ff9fc4', '#ffb6d3', '#ffc9de'] : ['#3fa94a', '#4fbb55', '#67cc63']; s.box(.5 * k, 2 * k, .5 * k, x, y + 1 * k, z, '#8d5c38', .1, 0, a); s.box(2.6 * k, 1.5 * k, 2.6 * k, x, y + 2.5 * k, z, G1[0], .35 * k, 0, a).box(2 * k, 1.2 * k, 2 * k, x + .1, y + 3.6 * k, z, G1[1], .3 * k, 0, a + .4).box(1.2 * k, .9 * k, 1.2 * k, x, y + 4.5 * k, z, G1[2], .25 * k, 0, a + .9); };
  [[-18, 6], [-19, -3], [-17.5, -11], [-13, -20.5], [-6, -21.5, 1.2], [1, -20.5, .9], [8, -22, 1.3], [15, -20.5], [23, -14, 1.2], [23.5, -5], [22.5, 4, .9], [24, 11, 1.1], [-24, 10, 1.2], [-26, -8, 1.4], [30, -20, 1.5], [-22, -20, 1.3]].forEach((q, i) => tree(q[0], q[1], q[2] || 1, i % 4 === 1));
  // neighbours, so it feels like a street
  const home = (x, z, ry, wall, roof) => { const m = (w, h, d, a, y, b, c, k = .08, rx = 0) => { const p = V(a, 0, b).applyAxisAngle(V(0, 1, 0), ry), g = rbox(w, h, d, k); pose(g, 0, 0, 0, rx); pose(g, p.x + x, y, p.z + z, 0, ry); s.raw(g, c); }; m(7, 3.4, 6, 0, 1.7, 0, wall); for (const t of [-1, 1]) m(7.8, .3, 4.3, 0, 4.3, t * 1.7, roof, .08, t * .62); m(6.8, 1.9, 2.4, 0, 3.7, 0, wall); m(1.3, 2.1, .2, 0, 1.05, 3, '#ffffff'); m(1, 1.9, .22, 0, .95, 3.05, '#8d5c38'); for (const t of [-1, 1]) { m(1.5, 1.4, .2, t * 2.2, 1.9, 3, '#ffffff'); m(1.2, 1.1, .22, t * 2.2, 1.9, 3.05, '#9bdcff'); } };
  home(-15, 31, Math.PI, '#bfe6ff', '#3f7fd6'); home(-3, 32, Math.PI, '#ffd9e6', '#e0567f'); home(10, 31.5, Math.PI, '#e2f3c4', '#58a846'); home(23, 32, Math.PI, '#fff0c2', '#f0903a'); home(-30, -1, Math.PI / 2, '#ffe3bd', '#c8553d'); home(35, 1, -Math.PI / 2, '#d9ccff', '#7a5bd0'); home(-10, -30, 0, '#fff', '#e0567f'); home(6, -32, 0, '#ffe9a8', '#3f7fd6'); home(20, -30, 0, '#cdeee6', '#2f9e93');
  // cones, planks, signs
  const cone = (x, z) => { s.box(.6, .08, .6, x, .1, z, '#ff7a1a', .03).cyl(.2, .6, x, .4, z, '#ff7a1a', 'y', .05).cyl(.155, .16, x, .42, z, '#ffffff', 'y', .115); };
  [[6.6, 6.2], [-6.8, -5.6], [6.8, -5.8], [-3.4, 13.2], [16.6, 6.9]].forEach(q => cone(...q));
  const stripes = (x, z, ry) => { const p = q => { const v = V(q, 0, 0).applyAxisAngle(V(0, 1, 0), ry); return [x + v.x, z + v.z]; }; for (const e of [-1, 1]) { const [a, b] = p(e * .9); s.box(.12, 1, .12, a, .5, b, '#8b919c', .03, 0, ry).box(.4, .08, .5, a, .06, b, '#8b919c', .03, 0, ry); } for (let i = 0; i < 6; i++) { const [a, b] = p(-.9 + (i + .5) * .36); s.box(.36, .32, .1, a, .85, b, i % 2 ? '#ffffff' : '#ef3e36', .02, 0, ry); } };
  stripes(-13, 7.2, -.3); stripes(17.4, -14.6, .7);
  for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 21 + r() * 20, x = 2 + Math.cos(a) * d, z = -2 + Math.sin(a) * d; if (z > 14.4 && z < 24.6) continue; s.box(.1, .22, .1, x, .1, z, '#3fa94a', .02).box(.26, .14, .26, x, .26, z, ['#ffffff', '#ffd23f', '#ff8fbd', '#b48cff'][r() * 4 | 0], .05); }
  // stands under the big pieces, pallets under the small ones
  for (const k of ['wood', 'brick', 'glass', 'tile']) { const [x, z] = G.STORE[k].at; for (let i = 0; i < 5; i++) s.box(2.3, .1, .36, x, .2, z - .92 + i * .46, i % 2 ? '#d79a55' : '#c98843', .02); for (const e of [-1, 0, 1]) s.box(.2, .14, 2.2, x + e, .1, z, '#a86f35', .02); }
  for (const z of [-2, 2]) s.box(3, .3, .3, 12.6, .17, .4 + z, '#a86f35', .05).box(.2, 2.2, .2, 14, 1.1, .4 + z, '#a86f35', .04); for (const z of [-1.2, 1.2]) s.box(2.8, .3, .3, 12.6, .17, -6 + z, '#a86f35', .05).box(.2, 2, .2, 13.9, 1, -6 + z, '#a86f35', .04);
  for (const x of [-1.8, 1.8]) s.box(.4, .5, 3.6, 2 + x, .27, -12, '#a86f35', .06);
  const m = s.mesh(); m.frustumCulled = false; scene.add(m);
  // sky and clouds
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;void main(){vec3 a=vec3(.80,.93,1.),b=vec3(.42,.74,.98),c=vec3(.20,.52,.92);float t=clamp(h*1.6,0.,1.);gl_FragColor=vec4(mix(mix(a,b,smoothstep(0.,.45,t)),c,smoothstep(.4,1.,t)),1.);}' })); sky.renderOrder = -1; scene.add(sky);
  const cm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#9fb6cc', emissiveIntensity: .55, fog: false }), clouds = []; for (let i = 0; i < 9; i++) { const g = new Geo(), k = 2.4 + r() * 2.2; g.box(4 * k, 1.1 * k, 2 * k, 0, 0, 0, '#ffffff', .4 * k).box(2 * k, 1.2 * k, 1.7 * k, -.5 * k, .8 * k, 0, '#ffffff', .4 * k).box(1.3 * k, .8 * k, 1.4 * k, 1 * k, .6 * k, 0, '#ffffff', .3 * k); const q = g.mesh(cm, false), a = i / 9 * 6.283 + r() * .4; q.position.set(Math.cos(a) * 95, 27 + r() * 16, Math.sin(a) * 95); q.rotation.y = -a + Math.PI / 2; scene.add(q); clouds.push(q); }
  out.update = dt => clouds.forEach((c, i) => { c.position.applyAxisAngle(V(0, 1, 0), dt * .004 * (1 + i % 3 * .4)); });
  return out;
};
// Small things the child can carry. One armful holds two.
G.makeItem = (k, n) => {
  const g = new Geo();
  if (k === 'wood') for (let i = 0; i < 3; i++) g.box(1.5, .09, .2, 0, n * .22 + .05 + (i === 2 ? .1 : 0), i === 2 ? 0 : -.11 + i * .22, i % 2 ? '#d79a55' : '#e2ab6a', .02);
  if (k === 'brick') for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) g.box(.36, .15, .32, -.19 + i * .38, n * .33 + .08 + j * .165, 0, ['#d2643f', '#dd7650', '#c25432'][(i + j + n) % 3], .03);
  if (k === 'tile') for (let i = 0; i < 3; i++) g.box(.62, .07, .5, 0, n * .27 + .05 + i * .085, i * .02, ['#e8503a', '#f2674f', '#d9442f'][i], .03, .06);
  if (k === 'glass') { const m = new THREE.Mesh(rbox(.95, .75, .05, .02), new THREE.MeshStandardMaterial({ color: '#a9e4ff', transparent: true, opacity: .62, roughness: .1 })); m.position.set(0, .42, n * .16); g.box(1.02, .07, .09, 0, .04, n * .16, '#ffffff', .02).box(1.02, .07, .09, 0, .8, n * .16, '#ffffff', .02).box(.07, .8, .09, -.48, .42, n * .16, '#ffffff', .02).box(.07, .8, .09, .48, .42, n * .16, '#ffffff', .02).box(.07, .5, .02, -.12, .45, n * .16 + .04, '#ffffff', .01, 0, 0, -.5); const q = g.mesh(); q.add(m); return q; }
  return g.mesh();
};
