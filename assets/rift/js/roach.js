// The giant cockroach, taken over unchanged from game-1 (js/roach.js) together with the helpers it needs (js/util.js). Kept in its own block so nothing clashes with this game.
{
const G0 = G; {
// Shared helpers: random numbers, painted textures, soft tubes, sculpted heads, ropes.
// What the device remembers. A site that hosts the game sets CHASE_KEY first, so its own keys and each player's progress stay apart.
G0.store = { getItem: k => localStorage.getItem((window.CHASE_KEY || '') + k), setItem: (k, v) => localStorage.setItem((window.CHASE_KEY || '') + k, v) };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];

// ---------- painted textures ----------
// One tiling cloud-noise field, reused by every texture.
const NS = 256;
const noiseField = (() => {
  const r = rng(7), out = new Float32Array(NS * NS);
  let amp = 1, sum = 0;
  for (let cells = 4; cells <= 128; cells *= 2) {
    const g = Float32Array.from({ length: cells * cells }, r), k = cells / NS;
    for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) {
      const fx = x * k, fy = y * k, x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      let u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      out[y * NS + x] += amp * lerp(lerp(g[y0 * cells + x0], g[y0 * cells + x1], u), lerp(g[y1 * cells + x0], g[y1 * cells + x1], u), v);
    }
    sum += amp; amp *= .55;
  }
  for (let i = 0; i < out.length; i++) out[i] = clamp((out[i] / sum - .5) * 1.9 + .5);
  return out;
})();
const noise = (x, y) => noiseField[((y | 0) & 255) * NS + ((x | 0) & 255)];

function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
// Paint every pixel over what is already there: fn(x, y, [r,g,b]) changes the colour in place.
function pixels(g, w, h, fn) {
  const im = g.getImageData(0, 0, w, h), d = im.data, c = [0, 0, 0];
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    c[0] = d[i]; c[1] = d[i + 1]; c[2] = d[i + 2]; fn(x, y, c); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  g.putImageData(im, 0, 0);
}
function tex(c, { srgb = true, rep } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (rep) t.repeat.set(rep[0], rep[1]);
  return t;
}

// ---------- geometry ----------
function merge(list) {
  let nv = 0, ni = 0;
  for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), u = new Float32Array(nv * 2), c = new Float32Array(nv * 3).fill(1), idx = new Uint32Array(ni);
  let v = 0, k = 0;
  for (const g of list) {
    const a = g.attributes;
    p.set(a.position.array, v * 3); n.set(a.normal.array, v * 3); if (a.uv) u.set(a.uv.array, v * 2); if (a.color) c.set(a.color.array, v * 3);
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[k++] = g.index.array[i] + v; else for (let i = 0; i < a.position.count; i++) idx[k++] = i + v;
    v += a.position.count;
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  o.setAttribute('uv', new THREE.BufferAttribute(u, 2)); o.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.setIndex(new THREE.BufferAttribute(idx, 1));
  return o;
}
function tint(g, r, gg = r, b = r) { const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = r; c[i * 3 + 1] = gg; c[i * 3 + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))); return g; };
const box = (w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => at(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
// Box with soft edges, for the cartoon children and the lift panel.
function rbox(w, h, d, r, seg = 3) { // box with evenly rounded edges and corners
  const N = 2 * seg + 1, g = new THREE.BoxGeometry(2, 2, 2, N, N, N), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, S = [w, h, d], v = V();
  for (let i = 0; i < p.count; i++) {
    const out = [0, 0, 0]; v.set(0, 0, 0);
    for (let a = 0; a < 3; a++) { const k = Math.round((p.getComponent(i, a) + 1) / 2 * N), lo = k <= seg; out[a] = (lo ? -1 : 1) * (S[a] / 2 - r); v.setComponent(a, k === 0 ? -1 : k === N ? 1 : lo ? -Math.tan((1 - k / seg) * Math.PI / 4) : Math.tan((k - seg - 1) / seg * Math.PI / 4)); }
    v.normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, out[0] + v.x * r, out[1] + v.y * r, out[2] + v.z * r); u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  }
  return g.toNonIndexed();
}

// A soft tube that follows control points and is rebuilt every frame: limbs, bodies, necks, hair, rags.
class Tube {
  constructor(s, base, pos, nor, uv, col, idx) {
    Object.assign(this, { R: 12, S: 8, n: 3, rad: () => .05, bump: 0, rag: 0, uvs: [1, 1], seed: 1, col: null }, s);
    const { R, S, n } = this, r = rng(this.seed * 977);
    this.pos = pos; this.nor = nor;
    this.prof = []; this.disp = new Float32Array(R * S); this.ragged = Float32Array.from({ length: S }, () => r());
    this.C = Array.from({ length: R }, () => V()); this.N = V(); this.B = V(); this.T = V();
    const ox = r() * 256, oy = r() * 256;
    for (let i = 0; i < R; i++) {
      const t = i / (R - 1), q = this.rad(t); this.prof.push(typeof q === 'number' ? [q, q] : q);
      for (let j = 0; j < S; j++) this.disp[i * S + j] = 1 + this.bump * (noise(ox + j * 37, oy + i * 23) - .5) * 2 + (s.ridge ? s.ridge(t, j / S) : 0);
      for (let j = 0; j <= S; j++) {
        const v = i * (S + 1) + j; uv[v * 2] = j / S * this.uvs[0]; uv[v * 2 + 1] = t * this.uvs[1];
        const c = typeof this.col === "function" ? this.col(t, j / S) : this.col || 1, a = typeof c === 'number' ? [c, c, c] : c; col.set(a, v * 3);
      }
    }
    let k = 0;
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < S; j++) {
      const a = base + i * (S + 1) + j, b = a + 1, c = a + S + 1, d = c + 1;
      idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = b; idx[k++] = d; idx[k++] = c;
    }
  }
  update(p, front, scale = 1) {
    const { R, S, C, N, B, T, pos, nor, prof, disp } = this, n = p.length;
    for (let i = 0; i < R; i++) {
      const t = i / (R - 1) * (n - 1), k = Math.min(t | 0, n - 2), f = t - k, f2 = f * f, f3 = f2 * f;
      const a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], d = p[Math.min(n - 1, k + 2)];
      const wa = (-f3 + 2 * f2 - f) / 2, wb = (3 * f3 - 5 * f2 + 2) / 2, wc = (-3 * f3 + 4 * f2 + f) / 2, wd = (f3 - f2) / 2;
      C[i].set(a.x * wa + b.x * wb + c.x * wc + d.x * wd, a.y * wa + b.y * wb + c.y * wc + d.y * wd, a.z * wa + b.z * wb + c.z * wc + d.z * wd);
    }
    N.copy(front);
    for (let i = 0; i < R; i++) {
      T.subVectors(C[Math.min(R - 1, i + 1)], C[Math.max(0, i - 1)]).normalize();
      N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(T.y, T.z, T.x).addScaledVector(T, -T.dot(N)); N.normalize(); B.crossVectors(T, N);
      const rx = prof[i][0] * scale, ry = prof[i][1] * scale, m = this.rag * Math.pow(i / (R - 1), 5);
      for (let j = 0; j <= S; j++) {
        const jj = j % S, th = jj / S * Math.PI * 2, q = disp[i * S + jj], ca = Math.cos(th) * rx * q, sa = Math.sin(th) * ry * q, e = m * this.ragged[jj], v = (i * (S + 1) + j) * 3, c = C[i];
        pos[v] = c.x + N.x * ca + B.x * sa + T.x * e; pos[v + 1] = c.y + N.y * ca + B.y * sa + T.y * e; pos[v + 2] = c.z + N.z * ca + B.z * sa + T.z * e;
      }
    }
    const W = S + 1;
    for (let i = 0; i < R; i++) {
      const u = Math.min(R - 1, i + 1) * W, d = Math.max(0, i - 1) * W;
      for (let j = 0; j <= S; j++) {
        const l = (i * W + (j + S - 1) % S) * 3, r = (i * W + (j + 1) % S) * 3, a = (u + j) * 3, b = (d + j) * 3, v = (i * W + j) * 3;
        const x1 = pos[r] - pos[l], y1 = pos[r + 1] - pos[l + 1], z1 = pos[r + 2] - pos[l + 2], x2 = pos[a] - pos[b], y2 = pos[a + 1] - pos[b + 1], z2 = pos[a + 2] - pos[b + 2];
        const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, m = 1 / (Math.hypot(x, y, z) || 1);
        nor[v] = x * m; nor[v + 1] = y * m; nor[v + 2] = z * m;
      }
    }
  }
}
// Several tubes drawn as one mesh.
function tubes(mat, specs) {
  let nv = 0, ni = 0;
  for (const s of specs) { const R = s.R || 12, S = s.S || 8; nv += R * (S + 1); ni += (R - 1) * S * 6; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  const list = []; let v = 0, k = 0;
  for (const s of specs) {
    const R = s.R || 12, S = s.S || 8, c = R * (S + 1), m = (R - 1) * S * 6;
    list.push(new Tube(s, v, pos.subarray(v * 3, (v + c) * 3), nor.subarray(v * 3, (v + c) * 3), uv.subarray(v * 2, (v + c) * 2), col.subarray(v * 3, (v + c) * 3), idx.subarray(k, k + m)));
    v += c; k += m;
  }
  const g = new THREE.BufferGeometry();
  for (const [n, a, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(n, new THREE.BufferAttribute(a, s));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  return { mesh, list, flush() { g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } };
}
function staticTube(points, spec, front = V(0, 1, 0)) { const b = tubes(null, [spec]); b.list[0].update(points, front); return b.mesh.geometry; }

// A long bony hand. Wrist at the origin, fingers along +z, back of the hand up (+y).
function handGeo(splay = 1, curl = 1, k = 1) {
  const out = [staticTube([V(0, .005, -.02), V(0, .018, .04), V(0, .01, .1)], { R: 8, S: 10, rad: t => [.016 + .006 * Math.sin(t * 3), .022 + .024 * Math.sin(t * 2.4)], bump: .1 })];
  const finger = (x, z, dx, len, r) => {
    const a = V(x, .012, z), pts = [a, V(x + dx * .34, .012 + .05 * curl, z + len * .36), V(x + dx * .7, .01 + .03 * curl, z + len * .7), V(x + dx, .012 - .035 * curl, z + len)];
    out.push(staticTube(pts, { R: 13, S: 6, rad: t => (r + r * .45 * (Math.exp(-(((t - .34) / .07) ** 2)) + Math.exp(-(((t - .68) / .07) ** 2)))) * (t > .97 ? .15 : 1 - t * .35), col: t => t > .72 ? lerp(1, .22, (t - .72) / .28) : 1 }));
  };
  [[-.036, .085, -.075, .17], [-.013, .1, -.022, .205], [.012, .1, .026, .2], [.034, .088, .075, .165]].forEach(f => finger(f[0], f[1], f[2] * splay, f[3], .0098));
  finger(-.03, .02, -.09 * splay, .1, .011);
  const g = merge(out); g.scale(k, k, k); return g;
}

// Head modelled from a sphere by pushing dents and bulges at chosen angles.
// bumps: [angle sideways, angle up, amount, width, height]; dark(ax, ay) gives shade 0..1.
function sculpt(scale, bumps, shade, W = 64, H = 56) {
  const g = new THREE.SphereGeometry(1, W, H, -Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3), d = V();
  const point = (ax, ay, extra = 0) => {
    let r = 1 + extra;
    for (const b of bumps) { const u = (ax - b[0]) / b[3], v = (ay - (b[5] ? b[1] + b[5] * ax * ax : b[1])) / b[4]; const e = u * u + v * v; if (e < 9) r += b[2] * Math.exp(-e); }
    return V(Math.sin(ax) * Math.cos(ay) * r * scale[0], Math.sin(ay) * r * scale[1], Math.cos(ax) * Math.cos(ay) * r * scale[2]);
  };
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize(); const ax = Math.atan2(d.x, d.z), ay = Math.asin(clamp(d.y, -1, 1)), q = point(ax, ay);
    p.setXYZ(i, q.x, q.y, q.z); const s = shade ? shade(ax, ay) : 1, a = typeof s === 'number' ? [s, s, s] : s; c.set(a, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
  return { g, point };
}
function addMorph(g, h) { g.morphAttributes.position = [h.attributes.position]; g.morphAttributes.normal = [h.attributes.normal]; g.morphAttributes.color = [h.attributes.color]; }

// Hanging string of points: chain, hair, rags.
class Rope {
  constructor(n, len, drag = .96) { this.p = Array.from({ length: n }, () => V()); this.o = this.p.map(() => V()); this.seg = len / (n - 1); this.drag = drag; this.fresh = true; }
  update(anchor, dt, dir) {
    const { p, o, seg } = this;
    if (this.fresh || p[0].distanceTo(anchor) > 1.6) { p.forEach((q, i) => { q.copy(anchor); if (dir) q.addScaledVector(dir, i * seg); else q.y -= i * seg; o[i].copy(q); }); this.fresh = false; }
    const g = -9.8 * Math.min(dt, .03) ** 2;
    for (let i = 1; i < p.length; i++) { const q = p[i], w = o[i], x = q.x, y = q.y, z = q.z; q.x += (q.x - w.x) * this.drag; q.y += (q.y - w.y) * this.drag + g; q.z += (q.z - w.z) * this.drag; w.set(x, y, z); }
    p[0].copy(anchor); o[0].copy(anchor);
    for (let k = 0; k < 3; k++) for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-5, m = (d - seg) / d;
      if (i === 1) { b.x -= dx * m; b.y -= dy * m; b.z -= dz * m; } else { b.x -= dx * m / 2; b.y -= dy * m / 2; b.z -= dz * m / 2; a.x += dx * m / 2; a.y += dy * m / 2; a.z += dz * m / 2; }
      if (b.y < .02) b.y = .02;
    }
  }
}
// Elbow / knee position for a two-bone limb.
const _d = V(), _q = V();
function joint(a, b, l1, l2, pole, out) {
  _d.subVectors(b, a); const D = Math.max(.001, _d.length()), d = Math.min(D, (l1 + l2) * .999); _d.multiplyScalar(1 / D);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  _q.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  return out.copy(a).addScaledVector(_d, x * D / d).addScaledVector(_q, h);
}
const _m = new THREE.Matrix4(), _o = V();
const facing = (dir, up, q = new THREE.Quaternion()) => q.setFromRotationMatrix(_m.lookAt(dir, _o, up)); // +z looks along dir
function glowTex(stops) { return tex(canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(s => r.addColorStop(s[0], s[1])); g.fillStyle = r; g.fillRect(0, 0, 128, 128); })); }
// The giant cockroach: only in the game when the mother is the player. Built after a real American cockroach, about 40 times life size, and drawn entirely in code.
// Body axis: +z is the head. group is the body itself, about .16 m above the floor; the feet stay planted on the floor while it runs over them.
G0.Roach = class {
  constructor() {
    const g = this.group = new THREE.Group(), R = rng(19), env = { envMap: G0.env, envMapIntensity: 1 }, phys = o => new THREE.MeshPhysicalMaterial({ roughness: .34, clearcoat: .75, clearcoatRoughness: .16, ...env, ...o }), put = (geo, m, p = g) => { const q = new THREE.Mesh(geo, m); q.castShadow = true; p.add(q); return q; };
    const sheet = (nu, nv, fn) => { const p = [], uv = [], ix = [], o = V(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { fn(i / nu, j / nv, o); p.push(o.x, o.y, o.z); uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); return q; };
    // --- pronotum: the shield over the head, straw-coloured at the rim with a dark two-lobed blotch
    const shield = canvas(512, 512, (c, w, h) => { c.fillStyle = '#b07a3c'; c.fillRect(0, 0, w, h); pixels(c, w, h, (x, y, q) => {
      const u = (x / w - .5) * 2, v = (y / h - .5) * 2, r = Math.hypot(u, v), n = noise(x * .5, y * .5) - .5, l = Math.min(Math.hypot((Math.abs(u) - .33) / .42, (v + .02) / .56), Math.hypot(u / .34, (v - .28) / .4)) + n * .28, mid = smooth(.02, .0, Math.abs(u + n * .03)) * smooth(.75, .2, Math.abs(v)), k = smooth(1.3, .98, l), rim = smooth(.9, 1, r), f = .86 + noise(x * 2.3, y * 2.3) * .28;
      q[0] = lerp(lerp(172, 52, k), 96, rim * .7) * f + mid * 26; q[1] = lerp(lerp(132, 21, k), 50, rim * .7) * f + mid * 12; q[2] = lerp(lerp(82, 11, k), 22, rim * .7) * f; }); });
    { const n = 40, m = 14, sg = sheet(n, m, (a, r, o) => { const t = a * 6.2832, x = Math.cos(t), z = Math.sin(t), kz = z < 0 ? .105 * (1 - .22 * (1 - Math.abs(x)) * 0) : .15; o.set(x * r * .19 * (1 - Math.max(0, z) * .06), .062 * Math.pow(1 - Math.pow(r, 2.6), .8) - .012 * r * r + .004 * Math.sin(Math.abs(x) * 9 * r) * r, z * r * kz); }), P = sg.attributes.position, U = sg.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, .5 + P.getX(i) / .19 * .5, .5 - P.getZ(i) / (P.getZ(i) < 0 ? .105 : .15) * .5); this.shield = put(sg, phys({ map: tex(shield), side: THREE.DoubleSide, roughness: .26, clearcoat: 1 })); this.shield.position.set(0, .058, .335); this.shield.rotation.x = .07; }
    // --- the leathery front wings: long veins that fork, paler and thinner at the outer edge
    const vein = (bump) => canvas(512, 1024, (c, w, h) => { c.fillStyle = bump ? '#777' : '#74300f'; c.fillRect(0, 0, w, h); if (!bump) pixels(c, w, h, (x, y, q) => { const e = smooth(.62, 1, x / w), n = noise(x * .6, y * .12), k = .74 + n * .5, d = smooth(.3, 0, y / h) * .25; q[0] = lerp(98, 150, e) * k * (1 - d); q[1] = lerp(43, 90, e) * k * (1 - d); q[2] = lerp(18, 44, e) * k * (1 - d); });
      const r = rng(5), line = (pts, lw, a) => { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.lineWidth = lw; c.strokeStyle = bump ? `rgba(235,235,235,${a})` : `rgba(52,15,4,${a * .8})`; c.stroke(); }; c.lineCap = c.lineJoin = 'round';
      const grow = (x, y, dx, lw, dep) => { const pts = [[x, y]]; let n = 0; while (y < h + 10 && x < w + 10 && x > -10 && n++ < 90) { y += 14; x += dx * 14 + (r() - .5) * 1.2; dx *= .992; pts.push([x, y]); if (dep < 3 && r() < .034) grow(x, y, dx + (r() - .3) * .16, lw * .82, dep + 1); } line(pts, lw, .85); };
      for (let i = 0; i < 17; i++) { const f = i / 16; grow(30 + f * 300, 8, .02 + f * f * .5, 4.4, 0); } c.globalAlpha = .4; for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h; line([[x, y], [x + 9 + r() * 9, y + 2]], 1.1, .5); } c.globalAlpha = 1; });
    const wm = phys({ map: tex(vein(false)), bumpMap: tex(vein(true), { srgb: false }), bumpScale: 1.1, side: THREE.DoubleSide, roughness: .36 }), W = v => .172 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (v - .3) / .7), 3.1)), .55) * (.86 + .14 * smooth(0, .3, v)), ZF = .275, LEN = .86;
    this.wings = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s * .05, .066, ZF); g.add(h); const lift = s < 0 ? .007 : 0, over = .055, q = sheet(22, 40, (u, v, o) => { const w = W(v), x = lerp(-over * smooth(0, .16, v) * smooth(1, .75, v), w + .004, u), e = Math.abs(x) / Math.max(.02, w); o.set(s * (x - .05), .034 * Math.sqrt(Math.max(0, 1 - Math.min(1, e) ** 2.6)) - .034 * smooth(.6, 1.02, e) + lift * smooth(1, .4, u) - v * .036 + .012 * Math.sin(v * 3.1), -v * LEN); }); if (s > 0) { const ix = q.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; q.computeVertexNormals(); } put(q, wm, h); return h; });
    // the thin hind wings, folded out of sight until it leaps
    const film = canvas(512, 512, (c, w, h) => { c.fillStyle = 'rgba(190,128,62,.42)'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,28,8,.9)'; for (let i = 0; i < 22; i++) { const a = i / 21 * 1.5; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.sin(a) * 300, Math.cos(a) * 260, Math.sin(a * 1.02) * 760, Math.cos(a * 1.02) * 760); c.stroke(); } c.lineWidth = 1; for (let r = 60; r < 700; r += 34) { c.beginPath(); c.arc(0, 0, r, 0, 1.6); c.globalAlpha = .35; c.stroke(); } });
    const fm = phys({ map: tex(film), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: .2, clearcoat: 1 }); this.hind = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s * .05, .05, .2); g.add(h); const q = put(sheet(18, 14, (u, v, o) => { const a = u * 1.35, r = v * .74 * (1 - .22 * Math.sin(a * 1.2)); o.set(s * Math.sin(a) * r, .02 * Math.sin(u * 40) * v, -Math.cos(a) * r); }), fm, h); { const U = q.geometry.attributes.uv; for (let i = 0; i < U.count; i++) { const a = U.getX(i) * 1.35, r = U.getY(i); U.setXY(i, Math.sin(a) * r, 1 - Math.cos(a) * r); } } h.visible = false; return h; });
    // --- abdomen: flattened, nine overlapping plates, shiny red-brown with dark seams
    { const N = 72, A = 36, q = sheet(A, N, (a, v, o) => { const t = a * 6.2832, s = v * 9, f = s % 1, w = .168 * Math.pow(Math.max(0, Math.sin(Math.min(1, .3 + v * .7) * Math.PI * .5 + (v > .55 ? (v - .55) / .45 * 1.45 : 0))), .7) * (1 + .045 * f - .03 * smooth(.9, 1, f)), x = Math.cos(t), y = Math.sin(t); o.set(x * w, y > 0 ? y * .03 : y * (.066 - v * .026) * (1 + .1 * f), .2 - v * .72); }), P = q.attributes.position, col = []; for (let i = 0; i < P.count; i++) { const v = q.attributes.uv.getY(i), f = (v * 9) % 1, y = P.getY(i), e = Math.abs(P.getX(i)) / .17, k = (.62 + .5 * smooth(.95, .55, f)) * (.9 + .25 * noise(i * 3, v * 400)), b = y < 0 ? 1 : .55; col.push((.24 + e * .1) * k * b, (.088 + e * .055) * k * b, (.03 + e * .02) * k * b); } q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.index.array.reverse(); q.computeVertexNormals(); this.belly = put(q, phys({ vertexColors: true, side: THREE.DoubleSide })); }
    const brown = (r, gr, b) => phys({ color: new THREE.Color().setRGB(r, gr, b, THREE.SRGBColorSpace), roughness: .42, clearcoat: .45 }), leg = brown(.36, .17, .075), dark = brown(.2, .08, .035), pale = brown(.47, .28, .14), col = (geo, r, gr, b) => tint(geo, r, gr, b);
    // chest under the shield
    put(at(new THREE.SphereGeometry(1, 28, 16), 0, .004, .27, 0, 0, 0).scale(.13, .055, 1).translate(0, 0, 0), dark).visible = false; { const q = new THREE.SphereGeometry(1, 28, 16); q.scale(.128, .034, .2); q.translate(0, .012, .25); put(q, brown(.27, .125, .05)); }
    // tail feelers
    { const list = []; for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const t = i / 10, a = .42 + t * .35, r = .013 * (1 - t * .82) * (i ? 1 : .8); list.push(at(new THREE.SphereGeometry(r, 9, 7).scale(1, .8, 1.35), s * (.075 + Math.sin(a) * t * .17), -.004 + t * .02, -.475 - Math.cos(a) * t * .15, 0, s * -a, 0)); } put(merge(list), brown(.32, .14, .06)); }
    // --- head: tucked under the shield, face down and forward, big dark kidney-shaped eyes
    const hd = this.head = new THREE.Group(); hd.position.set(0, -.012, .462); g.add(hd); { const f = new THREE.SphereGeometry(1, 34, 26), P = f.attributes.position, c = []; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const w = y > 0 ? 1 - y * y * .12 : 1 - .52 * Math.pow(-y, 1.6); P.setXYZ(i, x * .071 * w, y * (y > 0 ? .052 : .088), z * .036 * (1 - .15 * Math.abs(x))); const k = smooth(-.2, .5, y) * .55 + smooth(-.62, -.8, y) * .35, n = .9 + noise(i * 7, i) * .2; c.push(lerp(.3, .07, k) * n, lerp(.13, .022, k) * n, lerp(.045, .01, k) * n); } f.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); f.computeVertexNormals(); put(f, phys({ vertexColors: true }), hd);
      const em = phys({ color: 0x0a0605, roughness: .12, clearcoat: 1, envMapIntensity: 1.3 }), eye = []; for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(1, 20, 16), Q = e.attributes.position; for (let i = 0; i < Q.count; i++) { const y = Q.getY(i), x = Q.getX(i), b = 1 - y * y; Q.setXYZ(i, s * (.047 + x * .023 - b * .0 + .006 * b), .016 + y * .043, .008 + Q.getZ(i) * .027 - Math.max(0, -x) * b * .006); } e.computeVertexNormals(); eye.push(e); } put(merge(eye), em, hd);
      const bits = []; for (const s of [-1, 1]) bits.push(col(at(new THREE.SphereGeometry(.0042, 10, 8), s * .024, .02, .0335), .6, .45, .22), col(at(new THREE.TorusGeometry(.0095, .003, 8, 16), s * .031, .004, .034, .1, s * .3, 0), .3, .13, .045), col(at(new THREE.SphereGeometry(1, 12, 10).scale(.011, .022, .012), s * .015, -.077, .014, .2, 0, s * -.35), .13, .04, .015)); bits.push(col(at(new THREE.SphereGeometry(1, 18, 12).scale(.026, .017, .009), 0, -.048, .024, .2), .22, .1, .035), col(at(new THREE.SphereGeometry(1, 18, 12).scale(.019, .015, .009), 0, -.07, .021, .35), .13, .05, .018)); put(merge(bits), phys({ vertexColors: true }), hd); }
    // mouth feelers, always working
    const pm = brown(.45, .26, .13), seg = (l, r) => { const q = new THREE.CapsuleGeometry(r, l, 3, 8); q.rotateX(Math.PI / 2); q.translate(0, 0, l / 2); return q; }; this.palps = [[-1, 1], [1, 1], [-1, .6], [1, .6]].map(([s, k]) => { let p = hd; const js = []; [.03, .042, .036, .03].forEach((l, i) => { const j = new THREE.Group(); j.position.z = i ? [.03, .042, .036][i - 1] * k : 0; if (!i) j.position.set(s * (k === 1 ? .03 : .014), k === 1 ? -.06 : -.08, .012); p.add(j); put(seg(l * k, (.0055 - i * .0006) * (.6 + k * .4)), pm, j); js.push(j); p = j; }); return { s, k, js }; });
    // --- antennae: longer than the body, over a hundred rings, never still
    const am = phys({ vertexColors: true, roughness: .5, clearcoat: .3 }); this.ant = tubes(am, [0, 1].map(() => ({ R: 150, S: 7, seed: 3, bump: 0, rad: t => .0047 * Math.pow(1 - t, .7) * (1 + .09 * Math.sin(t * 310)) + .0012 + smooth(.03, .0, t) * .005, col: t => { const k = .75 + .35 * Math.sin(t * 310); return [.17 * k, .062 * k, .024 * k]; } }))); g.add(this.ant.mesh);
    // --- legs: broad flat hips, spiny thighs and shins, five-part feet with two claws
    const spike = (l, r) => { const q = new THREE.ConeGeometry(r, l, 5); q.translate(0, l / 2, 0); return q; }, spines = (len, r0, n, sl, seed) => { const q = rng(seed), list = []; for (let i = 0; i < n; i++) { const t = .12 + .86 * i / n, row = i % 3, a = (row - 1) * 1.15 + (q() - .5) * .3 - Math.PI / 2, m = spike(sl * (.7 + q() * .5), .0036); m.rotateX(.95); m.rotateZ(a - Math.PI / 2 + Math.PI); m.translate(Math.cos(a) * r0 * (1 - t * .3), Math.sin(a) * r0 * (1 - t * .3), t * len); list.push(m); const u = m.clone(); u.rotateZ(Math.PI); if (i % 2) list.push(u); } return list; };
    const taper = (len, a, b, flat) => { const q = new THREE.CylinderGeometry(b, a, len, 14, 6); const P = q.attributes.position; for (let i = 0; i < P.count; i++) { const t = P.getY(i) / len + .5, k = 1 + .22 * Math.sin(t * 3.1416); P.setX(i, P.getX(i) * flat * k); P.setZ(i, P.getZ(i) * k); } q.rotateX(Math.PI / 2); q.translate(0, 0, len / 2); q.computeVertexNormals(); return q; };
    this.legs = []; [[.085, .3, .125, .16, .17, .1, .27, .56], [.095, .16, .145, .205, .23, .125, .47, .1], [.09, .02, .165, .25, .34, .165, .4, -.5]].forEach(([hx, hz, cl, fl, tl, sl, rx, rz], n) => [-1, 1].forEach(s => {
      const o = { s, n, hip: V(s * hx * .38, -.012, hz), knee0: V(s * (hx + .045), -.05, hz - cl * .62 + (n === 0 ? .03 : 0)), rest: V(s * rx, 0, rz), fl, tl, sl, pt: V(), from: V(), to: V(), sw: -1, dur: .1, grp: (n + (s > 0 ? 1 : 0)) % 2, r: rand(6) };
      const cg = new THREE.SphereGeometry(1, 16, 12); cg.scale(.046, .026, cl * .6); cg.translate(0, 0, cl * .46); o.coxa = put(cg, pale); o.fem = put(merge([taper(fl, .02, .0125, .62), ...spines(fl, .012, 9, .026, n + 3)]), leg); o.tib = put(merge([taper(tl, .0105, .0075, .8), ...spines(tl, .006, 15 + n * 5, .044, n + 9), at(new THREE.SphereGeometry(.0125, 10, 8), 0, 0, 0)]), leg);
      const list = []; let z = 0; [.42, .16, .12, .09, .21].forEach((k, i) => { const l = k * sl; list.push(at(new THREE.SphereGeometry(1, 9, 7).scale(.0062 - i * .0005, .0055 - i * .0004, l * .54), 0, 0, z + l / 2)); z += l; }); for (const c of [-1, 1]) { const k = new THREE.TorusGeometry(.012, .0022, 5, 8, 1.9); k.rotateY(Math.PI / 2); list.push(at(k, c * .006, -.009, z, 0, c * .4, 0)); } o.tar = put(merge(list), pale); this.legs.push(o); }));
    g.traverse(m => { m.frustumCulled = false; }); this.t = 0; this.yaw = 0; this.v = 0; this.burst = 0; this.going = false; this.air = 0; this.open = 0; this.turn = 0; this.y = .15; this.near = true; this.stepped = 0; this.fresh = true; this._f = V(); this._m = new THREE.Matrix4(); this.place(0, -20, 0);
  }
  place(x, z, yaw = rand(6.28)) { this.group.position.set(x, this.y, z); this.yaw = yaw; this.v = 0; this.burst = rand(.2, .6); this.going = false; this.fresh = true; }
  // goal: a point to run to (or null), speed: how fast its dashes are, can(x, z): where it fits. It dashes, stops dead, feels about with its antennae, and dashes again.
  update(dt, goal, speed = 2, can) {
    const g = this.group, p = g.position; this.t += dt; const T = this.t; this.burst -= dt; if (this.burst <= 0) { this.going = !this.going; this.burst = this.going ? rand(.45, 1.25) : rand(.12, .4); }
    let want = 0, dy = 0; if (goal) { const dx = goal.x - p.x, dz = goal.z - p.z, d = Math.hypot(dx, dz); dy = Math.atan2(Math.sin(Math.atan2(dx, dz) - this.yaw), Math.cos(Math.atan2(dx, dz) - this.yaw)); if (this.going && d > .03) want = speed * clamp(1.25 - Math.abs(dy) * .9, .12, 1); } const wig = this.going ? Math.sin(T * 5.3) * .12 : 0; this.turn += (clamp((dy + wig) * 11, -9, 9) * (this.going ? 1 : .22) - this.turn) * (1 - Math.exp(-dt * 16)); this.yaw += this.turn * dt; this.v += (want - this.v) * (1 - Math.exp(-dt * (want > this.v ? 14 : 26)));
    if (this.v > .01) { const s = this.v * dt, fx = Math.sin(this.yaw) * s, fz = Math.cos(this.yaw) * s; if (!can || can(p.x + fx, p.z + fz)) { p.x += fx; p.z += fz; } else if (can(p.x + fx, p.z)) p.x += fx; else if (can(p.x, p.z + fz)) p.z += fz; }
    this.pose(dt);
  }
  // Puts every part where it belongs for the body's present position. air 0..1: off the floor, legs spread wide; open 0..1: wings open.
  pose(dt) {
    const g = this.group, T = this.t, air = this.air, run = clamp(this.v / 1.2); if (!air) { g.position.y = this.y + run * .014 + Math.sin(T * 31) * .004 * run + Math.sin(T * 2.1) * .003; g.rotation.set(-run * .03 + Math.sin(T * 27) * .008 * run, this.yaw, Math.sin(T * 23) * .02 * run, 'YXZ'); } g.updateMatrixWorld(true); this._m.copy(g.matrixWorld).invert(); const L = this.legs, dir = this._f.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), R = (o, out) => { out.copy(o.rest); out.x += o.s * .01 * Math.sin(o.r); out.applyMatrix4(g.matrixWorld); out.y = .008; return out; };
    if (this.fresh) { L.forEach(o => { R(o, o.pt); o.sw = -1; }); this.fresh = false; }
    // three legs swing while the other three hold
    if (!air) { const err = [0, 0], busy = [false, false]; L.forEach(o => { err[o.grp] += R(o, V()).distanceTo(o.pt) / 3; if (o.sw >= 0) busy[o.grp] = true; }); if (!busy[0] && !busy[1]) { const k = err[0] > err[1] ? 0 : 1; if (err[k] > .045) { this.stepped++; L.forEach(o => { if (o.grp === k) { o.sw = 0; o.from.copy(o.pt); o.dur = clamp(.2 / (this.v + 1), .05, .13) * rand(.9, 1.1); } }); } }
      L.forEach(o => { if (o.sw < 0) return; o.sw = Math.min(1, o.sw + dt / o.dur); R(o, o.to).addScaledVector(dir, this.v * o.dur * 1.05 + (this.v > .1 ? .03 : 0)); o.pt.lerpVectors(o.from, o.to, smooth(0, 1, o.sw)); o.pt.y = .008 + Math.sin(o.sw * 3.1416) * .05; if (o.sw >= 1) o.sw = -1; }); }
    L.forEach(o => {
      const F = o.pt.clone().applyMatrix4(this._m); if (air) { const q = Math.sin(T * 19 + o.r) * .05, w = V(o.s * (.42 + o.n * .05) + q * o.s, -.1 - .1 * Math.abs(o.n - 1) + Math.sin(T * 23 + o.r * 2) * .06, [.52, .1, -.4][o.n] + q); F.lerp(w, air); }
      const K0 = o.knee0, up = V(o.s * .7, 1.25, o.n === 0 ? .1 : o.n === 1 ? -.1 : -.35), away = V().subVectors(F, K0).setY(0).normalize(), A = V().copy(F).addScaledVector(away, -o.sl * .8); A.y += o.sl * .42; const d = A.distanceTo(K0), mx = (o.fl + o.tl) * .985; if (d > mx) { A.sub(K0).multiplyScalar(mx / d).add(K0); F.copy(A).addScaledVector(away, o.sl * .8); F.y -= o.sl * .42; } const K = joint(K0, A, o.fl, o.tl, up, V()), put = (m, a, b, u) => { m.position.copy(a); facing(V().subVectors(b, a).normalize(), u, m.quaternion); }, side = V(0, 1, 0);
      put(o.coxa, o.hip, K0, V(0, 1, 0)); put(o.fem, K0, K, V().crossVectors(V().subVectors(K, K0), V(0, 0, 1)).normalize().multiplyScalar(o.s)); put(o.tib, K, A, side.clone().add(V(o.s * .5, 0, .2)).normalize()); put(o.tar, A, F, V(0, 1, 0)); });
    // antennae sweep, faster when it stops to feel the air
    const still = 1 - run; this.ant.list.forEach((a, i) => { const s = i ? 1 : -1, n = 9, pts = []; let yaw = s * (.42 + .3 * still * Math.sin(T * 2.3 + i * 2.1) + .1 * Math.sin(T * 7.1 + i) - run * .08 + air * .25), pit = .38 + .3 * still * Math.sin(T * 1.7 + i * 1.3) + air * .3, x = s * .031, y = -.008, z = .497; for (let k = 0; k <= n; k++) { pts.push(V(x, y, z)); const l = k < 1 ? .04 : .13; x += Math.sin(yaw) * Math.cos(pit) * l; z += Math.cos(yaw) * Math.cos(pit) * l; y += Math.sin(pit) * l; yaw += s * (.07 + .07 * Math.sin(T * 3.1 - k * .7 + i)) + Math.sin(T * 9 - k * .9 + i * 2) * .035; pit += -.1 + .06 * Math.sin(T * 4.3 - k * .8 + i * 1.7); if (y < -this.y * .8 && !air) { pit = Math.max(pit, .05); } } a.update(pts, V(0, 1, 0)); }); this.ant.flush();
    this.palps.forEach(({ s, k, js }, i) => { const w = (f, o) => Math.sin(T * f + i * 1.7 + o); js[0].rotation.set(.95 + w(11, 0) * .16, s * (k === 1 ? .55 : .2), 0); js[1].rotation.set(-.35 + w(13, 1) * .2, s * .1, 0); js[2].rotation.set(.75 + w(12, 2) * .22, -s * .3, 0); js[3].rotation.set(.35 + w(15, 3) * .2, 0, 0); });
    this.head.rotation.set(-.3 - air * .5 + Math.sin(T * 3.7) * .03, Math.sin(T * 1.9) * .06 * still, 0); const o = this.open, fl = o * Math.sin(T * 88) * .16; this.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(o * .34 + fl * .3, s * -o * 1.02, s * o * (.38 + fl)); }); this.hind.forEach((w, i) => { const s = i ? 1 : -1; w.visible = o > .05; w.scale.set(clamp(o * 1.3), 1, .6 + .4 * o); w.rotation.set(.12 * o, s * -o * .55, s * (o * .2 + fl * 1.8)); }); this.belly.scale.y = 1 + Math.sin(T * 5) * .025;
  }
};
} }
