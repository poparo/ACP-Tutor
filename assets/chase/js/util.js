// Shared helpers: random numbers, painted textures, soft tubes, sculpted heads, ropes.
const G = {};
// What the device remembers. A site that hosts the game sets CHASE_KEY first, so its own keys and each player's progress stay apart.
G.store = { getItem: k => localStorage.getItem((window.CHASE_KEY || '') + k), setItem: (k, v) => localStorage.setItem((window.CHASE_KEY || '') + k, v) };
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
