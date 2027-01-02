// Ways for the computer players: one spot in each square metre on every floor they can stand on, joined where a body can walk, drop or slide.
{
  const B = G.BODY, FAR = 1e6;
  // strict: no way down through a floor. Always so in a stage with an upstairs (st.up)
  G.Nav = class {
    constructor(st, strict) {
      this.st = st; this.strict = strict = !!(strict || st.up); const n = st.half * 2, N = this.nodes = [], at = this.at = {}; this.n = n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = i - st.half + .5, z = j - st.half + .5, ys = new Set([0]), S = G.around(st, x, z); for (const s of S) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) ys.add(s.y1);
        const m = st.spin; if (m && Math.hypot(x - m.x, z - m.z) < m.r) { ys.delete(0); ys.add(m.h); } const p = st.ramp; let q = null; if (p && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) ys.add(q = p.y0 + (p.y1 - p.y0) * (z - p.z0) / (p.z1 - p.z0));
        for (const y of ys) { if (S.some(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.y0 <= y && s.y1 > y)) continue; const c = (h, s) => !G.blocked(st, x, y, z, h, s, .38), walk = c(B.stand, B.step); if (walk || c(B.crawl, B.step)) { const o = { id: N.length, x, y, z, i, j, crawl: !walk, ramp: y === q, out: [], in: [], ok: false }; N.push(o); (at[i * n + j] = at[i * n + j] || []).push(o); } }
      }
      for (const a of N) for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) {
        if (!di && !dj) continue; for (const b of at[(a.i + di) * n + a.j + dj] || []) {
          if (Math.abs(b.i - a.i) > 1 || Math.abs(b.j - a.j) > 1) continue; const dy = b.y - a.y; if (dy > B.step || dy < -2.7 || (b.ramp && dy >= 0) || (a.ramp && !b.ramp && dy < -.5) || (strict && dy < -.6 && G.floor(st, b.x, b.z, a.y + B.step)[0] > b.y + .1) || (st.floors && dy < -B.step && G.blocked(st, b.x, b.y, b.z, .5 - dy, .02, .1))) continue; // not down through the floor above
          const h = a.crawl || b.crawl ? B.crawl : B.stand, top = Math.max(a.y, b.y); let bad = false; for (const t of [.3, .5, .7]) if (G.blocked(st, lerp(a.x, b.x, t), top, lerp(a.z, b.z, t), h, B.step, .36)) bad = true;
          if (bad) continue; const c = Math.round((di && dj ? 14 : 10) * (b.crawl ? 1.9 : 1) + (dy < -.6 ? 6 : 0)); a.out.push([b.id, c]); b.in.push([a.id, c]);
        }
      }
      // the same ways as plain lists of numbers, for speed
      this.ways = {}; let most = N.length; for (const dir of ['out', 'in']) { const k = N.reduce((a, o) => a + o[dir].length, 0), w = this.ways[dir] = { at: new Int32Array(N.length + 1), to: new Int32Array(k), cost: new Int32Array(k) }; let e = 0; N.forEach((o, i) => { w.at[i] = e; for (const [b, c] of o[dir]) { w.to[e] = b; w.cost[e++] = c; } }); w.at[N.length] = e; most = Math.max(most, k + 2 * N.length); } this.pool = { node: new Int32Array(most), next: new Int32Array(most) }; this.head = new Int32Array(4096).fill(-1);
      // keep only the spots that can be reached from the open ground
      const s = this.near(st.start.x, 0, st.start.z, true), f = this.flood([[s.id, 0]], 'out'), g = this.flood([[s.id, 0]], 'in'); for (const o of N) o.ok = f[o.id] < FAR && g[o.id] < FAR; this.good = N.filter(o => o.ok && !o.ramp && !o.crawl);
    }
    near(x, y, z, any) {
      // in a house, who stands on a table or a tunnel has to step off it, not look for the way below
      const i = Math.floor(x + this.st.half), j = Math.floor(z + this.st.half); let best = null, d = 1e9;
      for (let r = 0; r < 4; r++) { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && i + a >= 0 && j + b >= 0 && i + a < this.n && j + b < this.n) for (const o of this.at[(i + a) * this.n + j + b] || []) if (any || o.ok) { const dy = y - o.y, q = Math.hypot(o.x - x, o.z - z) + (dy < -.5 ? -dy * 3 : dy * .8) + (this.st.up && o.crawl && dy > .8 ? 3 : 0); if (q < d) { d = q; best = o; } } if (best && d < r + .5) break; }
      return best || this.nodes[0];
    }
    // cheapest cost from the given spots to everywhere ('out') or from everywhere to them ('in'), in tenths of a metre. The starting costs may differ.
    flood(from, dir) {
      const { at, to, cost } = this.ways[dir], D = new Int32Array(this.nodes.length).fill(FAR), { node, next } = this.pool; let head = this.head, n = 0, lo = 1e9, hi = -1; for (const [, c] of from) lo = Math.min(lo, c);
      // spots waiting, in one chain for each cost
      const put = (id, k) => { if (k >= head.length) { const h = new Int32Array(k * 2).fill(-1); h.set(head); head = this.head = h; } node[n] = id; next[n] = head[k]; head[k] = n++; if (k > hi) hi = k; };
      for (const [id, c] of from) if (c < D[id]) { D[id] = c; put(id, c - lo); }
      for (let k = 0; k <= hi; k++) { let q = head[k]; head[k] = -1; for (; q >= 0; q = next[q]) { const id = node[q]; if (D[id] !== k + lo) continue; for (let e = at[id]; e < at[id + 1]; e++) { const c = k + lo + cost[e]; if (c < D[to[e]]) { D[to[e]] = c; put(to[e], c - lo); } } } }
      return D;
    }
    // a place to run to: far from danger, but not into a dead end (Dijkstra maps, after the roguelike trick)
    flee(danger) { const f = []; for (const o of this.nodes) if (o.ok && danger[o.id] < FAR) f.push([o.id, Math.round(-1.25 * Math.min(danger[o.id], 260))]); return f.length ? this.flood(f, 'in') : danger; }
    next(o, D) { let b = o, v = D[o.id]; for (const [id] of o.out) if (D[id] < v) { v = D[id]; b = this.nodes[id]; } return b; }
    // where to head now: follow the map a few steps and cut the corner when the straight line is free
    aim(x, y, z, D, far = 4) { const o = this.near(x, y, z); let n = this.next(o, D), best = n, c = n.crawl || o.crawl; if (n !== o) for (let i = 1; i < far; i++) { const m = this.next(n, D); if (m === n || m.ramp || Math.abs(m.y - y) > .1 || m.crawl || !this.clear(x, y, z, m.x, m.z)) break; n = best = m; } return { x: best.x, z: best.z, y: best.y, crawl: c, end: best === o }; }
    clear(x, y, z, X, Z) { const d = Math.hypot(X - x, Z - z), n = Math.ceil(d / .35); for (let i = 1; i <= n; i++) if (G.blocked(this.st, lerp(x, X, i / n), y, lerp(z, Z, i / n), B.stand, .3, .38) || G.floor(this.st, lerp(x, X, i / n), lerp(z, Z, i / n), y + .3)[0] < y - .3) return false; return true; }
  };
  G.FAR = FAR;
}
