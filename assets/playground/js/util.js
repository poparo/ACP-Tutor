// Shared helpers. G holds everything the files share.
const G = {};
// The game's name stands here only (index.html's <title> is just what shows while loading).
G.TITLE = 'Monster Playground';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const hash = (x, y = 0, z = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647 / 3 | 0); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const turn = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

// The six sides of a block: normal, then the two directions along the side.
const SIDES = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
const SHADE = [.5, .7, .87, 1];
// Visible side of one block, with soft shade in the corners. has(x,y,z) tells whether a block is there.
class Skin {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  side(has, x, y, z, f, r, g, b, s = 1, ox = 0, oy = 0, oz = 0) {
    const [n, u, v] = SIDES[f], q = this.p.length / 3, a = [];
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const du = i * 2 - 1, dv = j * 2 - 1, X = x + n[0], Y = y + n[1], Z = z + n[2];
      const s1 = has(X + u[0] * du, Y + u[1] * du, Z + u[2] * du) ? 1 : 0, s2 = has(X + v[0] * dv, Y + v[1] * dv, Z + v[2] * dv) ? 1 : 0, s3 = has(X + u[0] * du + v[0] * dv, Y + u[1] * du + v[1] * dv, Z + u[2] * du + v[2] * dv) ? 1 : 0;
      const k = SHADE[s1 && s2 ? 0 : 3 - s1 - s2 - s3]; a.push(k);
      this.p.push((x + .5 + (n[0] + u[0] * du + v[0] * dv) / 2 - ox) * s, (y + .5 + (n[1] + u[1] * du + v[1] * dv) / 2 - oy) * s, (z + .5 + (n[2] + u[2] * du + v[2] * dv) / 2 - oz) * s);
      this.n.push(...n); this.u.push(i, j); this.c.push(r * k, g * k, b * k);
    }
    if (a[0] + a[2] >= a[1] + a[3]) this.i.push(q, q + 1, q + 2, q, q + 2, q + 3); else this.i.push(q + 1, q + 2, q + 3, q + 1, q + 3, q);
  }
  geo() { const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}

// A small model made of little cubes. +z is its front, x runs to the viewer's right when looking at the front.
const _col = new THREE.Color();
class Vox {
  constructor() { this.m = new Map(); }
  static k(x, y, z) { return x + 100 + (y + 100) * 256 + (z + 100) * 65536; }
  set(x, y, z, c) { const k = Vox.k(x, y, z); if (c) this.m.set(k, [x, y, z, c]); else this.m.delete(k); return this; }
  // c is a colour, null to carve, or a function of the place
  box(x, y, z, w, h, d, c) { for (let k = 0; k < d; k++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = typeof c === 'function' ? c(x + i, y + j, z + k, i, j, k) : c; if (q !== undefined) this.set(x + i, y + j, z + k, q); } return this; }
  // a box with its upright edges (r) and its top edge (t) taken off
  soft(x, y, z, w, h, d, c, r = 1, t = 1) { return this.box(x, y, z, w, h, d, (a, b, e, i, j, k) => { const ex = Math.min(i, w - 1 - i), ez = Math.min(k, d - 1 - k), ey = h - 1 - j; if (ex + ez < r || ex + ey < t || ez + ey < t) return undefined; return typeof c === 'function' ? c(a, b, e, i, j, k) : c; }); }
  // recolour the outermost cubes on the front (dir 1) or the back (dir -1), rows from the top; a dot leaves the cube alone
  paint(x, y, dir, rows, pal, out = 0) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => { const c = pal[ch]; if (!c) return; const X = dir > 0 ? x + i : x + row.length - 1 - i, Y = y - j; let z = null; for (const v of this.m.values()) if (v[0] === X && v[1] === Y && (z === null || (v[2] - z) * dir > 0)) z = v[2]; if (z !== null) this.set(X, Y, z + out * dir, c); }));
    return this;
  }
  geo(s, o = [0, 0, 0], rough = .07) {
    const has = (x, y, z) => this.m.has(Vox.k(x, y, z)), k = new Skin();
    for (const [x, y, z, c] of this.m.values()) { _col.set(c); const j = 1 - rough / 2 + rough * hash(x, y, z), r = _col.r * j, g = _col.g * j, b = _col.b * j; for (let f = 0; f < 6; f++) { const n = SIDES[f][0]; if (!has(x + n[0], y + n[1], z + n[2])) k.side(has, x, y, z, f, r, g, b, s, o[0], o[1], o[2]); } }
    const q = k.geo(); q.userData = { s, o, cubes: [...this.m.values()] }; return q;
  }
}
G.solid = () => new THREE.MeshLambertMaterial({ vertexColors: true });
G.mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
// Somebody who is moved by another device: the places it tells come about 20 times a second and never evenly. They are kept with the time they were sent at and shown a tenth of a second later, so the steps in between are even, also when the Wi-Fi hiccups.
G.Trail = class {
  constructor() { this.l = []; }
  add(t, x, y, z, yaw) { const l = this.l, e = l[l.length - 1]; if (e && t <= e.t) return; if (e && (Math.hypot(x - e.x, z - e.z) > 4 || t - e.t > 1000)) l.length = 0; l.push({ t, x, y, z, yaw }); if (l.length > 16) l.shift(); }
  // moves o to where he was a tenth of a second ago
  show(o, now, dt) { const l = this.l; if (!l.length) return; const t = now - 100; let i = l.length - 1; while (i > 0 && l[i].t > t) i--; const a = l[i], b = l[i + 1], k = b ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0, x = b ? lerp(a.x, b.x, k) : a.x, y = b ? lerp(a.y, b.y, k) : a.y, z = b ? lerp(a.z, b.z, k) : a.z, yaw = b ? turn(a.yaw, b.yaw, k) : a.yaw, s = Math.hypot(x - o.x, z - o.z) > 4 ? 1 : Math.min(1, dt * 30); o.x = lerp(o.x, x, s); o.y = lerp(o.y, y, s); o.z = lerp(o.z, z, s); o.yaw = turn(o.yaw, yaw, s); }
};
