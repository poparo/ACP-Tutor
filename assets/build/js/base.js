// Shared helpers: numbers, rounded boxes, coloured geometry, flying cubes, small animations.
const G = {};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const ease = t => t * t * (3 - 2 * t);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const rand = (a, b) => a + Math.random() * (b - a);
// a repeatable random, so the scenery is the same every time
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- geometry ----------
// Box with evenly rounded edges. seg 1 is enough for small things.
function rbox(w, h, d, r = .05, seg = 1) {
  r = Math.min(r, w / 2.02, h / 2.02, d / 2.02);
  const N = 2 * seg + 1, g = new THREE.BoxGeometry(2, 2, 2, N, N, N), p = g.attributes.position, n = g.attributes.normal, S = [w, h, d], v = V();
  for (let i = 0; i < p.count; i++) {
    const out = [0, 0, 0]; v.set(0, 0, 0);
    for (let a = 0; a < 3; a++) {
      const k = Math.round((p.getComponent(i, a) + 1) / 2 * N), lo = k <= seg;
      out[a] = (lo ? -1 : 1) * (S[a] / 2 - r);
      v.setComponent(a, k === 0 ? -1 : k === N ? 1 : lo ? -Math.tan((1 - k / seg) * Math.PI / 4) : Math.tan((k - seg - 1) / seg * Math.PI / 4));
    }
    v.normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, out[0] + v.x * r, out[1] + v.y * r, out[2] + v.z * r);
  }
  return g;
}
const _m = new THREE.Matrix4(), _c = new THREE.Color();
const pose = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(_m.compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));

// Collects coloured shapes and turns them into one mesh, so a whole tractor is one or two draws.
class Geo {
  constructor() { this.list = []; }
  // colour every point; the top of a shape is a touch lighter than its foot
  raw(g, color, top = .1) {
    _c.set(color); const p = g.attributes.position, c = new Float32Array(p.count * 3); g.computeBoundingBox(); const b = g.boundingBox, h = b.max.y - b.min.y || 1;
    for (let i = 0; i < p.count; i++) { const k = 1 - top + top * 1.3 * (p.getY(i) - b.min.y) / h; c[i * 3] = _c.r * k; c[i * 3 + 1] = _c.g * k; c[i * 3 + 2] = _c.b * k; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.list.push(g); return this;
  }
  box(w, h, d, x, y, z, color, r = .05, rx = 0, ry = 0, rz = 0) { return this.raw(pose(rbox(w, h, d, r), x, y, z, rx, ry, rz), color); }
  // round thing; axis is the way it points
  cyl(r, h, x, y, z, color, axis = 'y', r2 = r, n = 18) { return this.raw(pose(new THREE.CylinderGeometry(r2, r, h, n), x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0), color); }
  ball(r, x, y, z, color, sx = 1, sy = 1, sz = 1) { const g = new THREE.SphereGeometry(r, 14, 10); g.scale(sx, sy, sz); return this.raw(pose(g, x, y, z), color); }
  geometry() {
    let nv = 0, ni = 0; for (const g of this.list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), c = new Float32Array(nv * 3), ix = new Uint32Array(ni); let v = 0, k = 0;
    for (const g of this.list) {
      const a = g.attributes, q = a.position.count; p.set(a.position.array, v * 3); n.set(a.normal.array, v * 3); c.set(a.color.array, v * 3);
      if (g.index) for (let i = 0; i < g.index.count; i++) ix[k++] = g.index.array[i] + v; else for (let i = 0; i < q; i++) ix[k++] = i + v;
      v += q; g.dispose();
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(n, 3)); o.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.setIndex(new THREE.BufferAttribute(ix, 1)); this.list = []; return o;
  }
  mesh(mat = G.matte, shadow = true) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = m.receiveShadow = shadow; return m; }
}
G.matte = new THREE.MeshLambertMaterial({ vertexColors: true });
G.shiny = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: 0 });

// A wall colour that spreads out from the place that was touched.
G.paintable = hex => {
  const u = { pNew: { value: new THREE.Color(hex) }, pAt: { value: V() }, pR: { value: 0 } };
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, color: hex }); m.userData = { u, hex };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <project_vertex>', '#include <project_vertex>\nvP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform vec3 pNew,pAt;uniform float pR;').replace('#include <color_fragment>', 'float pD=distance(vP,pAt)+.12*sin(vP.x*8.+vP.y*3.)+.12*sin(vP.y*9.+vP.z*7.);diffuseColor.rgb=mix(diffuseColor.rgb,pNew,step(pD,pR));\n#include <color_fragment>');
  };
  m.customProgramCacheKey = () => 'paint'; return m;
};
G.paintTo = (m, hex, at) => {
  const { u } = m.userData; if (m.userData.stop) m.userData.stop(); u.pNew.value.set(hex); m.userData.hex = hex;
  const end = () => { m.color.set(hex); u.pR.value = 0; m.userData.stop = null; };
  if (!at) return end();
  u.pAt.value.copy(at); const t = G.tween(.75, k => { u.pR.value = .3 + k * k * 10; }, end); m.userData.stop = () => { t.dead = true; end(); };
};

// ---------- small animations ----------
G.tweens = [];
G.tween = (d, fn, end) => { const t = { t: 0, d, fn, end }; G.tweens.push(t); return t; };
G.runTweens = dt => {
  for (const t of G.tweens.slice()) { if (t.dead) continue; t.t += dt; t.fn(clamp(t.t / t.d)); if (t.t >= t.d) { t.dead = true; t.end && t.end(); } }
  G.tweens = G.tweens.filter(t => !t.dead);
};

// ---------- flying cubes: dust, smoke, paint drops, confetti ----------
G.Bits = class {
  constructor(scene, n = 260) {
    this.n = n; this.i = 0; this.m = new THREE.InstancedMesh(rbox(1, 1, 1, .2), new THREE.MeshLambertMaterial(), n); this.m.frustumCulled = false; this.a = Array.from({ length: n }, () => ({ l: 0 })); this.o = new THREE.Object3D();
    this.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); scene.add(this.m); this.update(0);
  }
  put(p, v, size, life, color, g = -9, grow = 0) { const b = this.a[this.i]; Object.assign(b, { p: p.clone(), v: v.clone(), s: size, l: life, L: life, g, grow, r: Math.random() * 6, w: rand(-6, 6) }); this.m.setColorAt(this.i, _c.set(color)); this.m.instanceColor.needsUpdate = true; this.i = (this.i + 1) % this.n; }
  dust(p, n, r = 1, color = 0xe6d3ab) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rand(0, .4); this.put(V(p.x + Math.cos(a) * r * .6, p.y + .15, p.z + Math.sin(a) * r * .6), V(Math.cos(a) * r * 1.6, rand(.6, 1.8), Math.sin(a) * r * 1.6), rand(.18, .38), rand(.5, .9), color, -1.5, .4); } }
  burst(p, n, colors, up = 6) { for (let i = 0; i < n; i++) this.put(p, V(rand(-3.5, 3.5), rand(up * .4, up), rand(-3.5, 3.5)), rand(.09, .2), rand(.9, 1.9), colors[i % colors.length], -7); }
  update(dt) {
    const o = this.o; this.a.forEach((b, i) => {
      if (b.l > 0) { b.l -= dt; b.v.y += b.g * dt; b.v.multiplyScalar(1 - dt * .9); b.p.addScaledVector(b.v, dt); if (b.p.y < .06) { b.p.y = .06; b.v.set(b.v.x * .6, 0, b.v.z * .6); } b.r += b.w * dt; o.position.copy(b.p); o.rotation.set(b.r, b.r * .7, 0); o.scale.setScalar(Math.max(.0001, (b.s + b.grow * (1 - b.l / b.L)) * clamp(b.l / b.L * 2.5))); }
      else { o.position.set(0, -50, 0); o.scale.setScalar(.0001); }
      o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    }); this.m.instanceMatrix.needsUpdate = true;
  }
};
