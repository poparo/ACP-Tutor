// Moving about: bodies against the stage. Plain numbers only, no drawing, so the rules can be run without a screen.
// A stage gives: solids [{x0,x1,y0,y1,z0,z1}], ramp (the slide, runs down along +z), spin (the merry-go-round), bushes [{x,z,r}], half (half the width of the field).
G.BODY = { r: .4, foot: .26, stand: 1.5, crawl: .7, step: .45, jump: 6.7, gravity: 18 };
{
  const B = G.BODY, near = (s, x, z, r) => { const dx = x - Math.min(s.x1, Math.max(s.x0, x)), dz = z - Math.min(s.z1, Math.max(s.z0, z)); return dx * dx + dz * dz < r * r; };
  const rampY = (p, x, z) => p && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 ? p.y0 + (p.y1 - p.y0) * (z - p.z0) / (p.z1 - p.z0) : null;
  // the solids near a place, from squares of 2 metres made once: a big stage has hundreds, and every step asks many times
  const NONE = [];
  G.around = (st, x, z) => {
    const n = st.half; if (!st.grid) { st.grid = Array.from({ length: n * n }, () => []); const k = v => Math.min(n - 1, Math.max(0, Math.floor((v + n) / 2))); for (const s of st.solids) for (let i = k(s.x0 - .5); i <= k(s.x1 + .5); i++) for (let j = k(s.z0 - .5); j <= k(s.z1 + .5); j++) st.grid[i * n + j].push(s); }
    return Math.abs(x) < n && Math.abs(z) < n ? st.grid[Math.floor((x + n) / 2) * n + Math.floor((z + n) / 2)] : NONE;
  };
  // would a body of height h standing at y be inside something? step = how high an edge it may walk onto
  G.blocked = (st, x, y, z, h, step, r = B.r) => {
    if (Math.abs(x) > st.half - r || Math.abs(z) > st.half - r) return true;
    for (const s of G.around(st, x, z)) if (s.y1 > y + step && s.y0 < y + h && near(s, x, z, r)) return true;
    const q = rampY(st.ramp, x, z); return q !== null && q > y + step + .1 && q - .2 < y + h;
  };
  // the highest thing under the feet that is not above "top"; out: on = the slide or the merry-go-round
  G.floor = (st, x, z, top, r = B.foot) => {
    let y = 0, on = null; for (const s of G.around(st, x, z)) if (s.y1 <= top && s.y1 > y && near(s, x, z, r)) y = s.y1;
    const q = rampY(st.ramp, x, z); if (q !== null && q <= top + .1 && q > y) { y = q; on = 'slide'; }
    const m = st.spin; if (m && m.h <= top && m.h > y && Math.hypot(x - m.x, z - m.z) < m.r + .1) { y = m.h; on = 'spin'; }
    return [y, on];
  };
  // the cockroach is always down low, and flies for a moment instead of crawling: time and rest in seconds, high = metres over the floor (lower than a jump, so a hand still reaches it), veer = how far it is thrown off its way (radians)
  G.FLY = { time: 2, rest: 5, high: 1.1, speed: 1.15, turn: 3, veer: 1.1 };
  G.bug = a => !a.demon && !!G.CAST && !!G.CAST[a.who] && G.CAST[a.who].id === 'bug';
  const down = a => a.frozen || a.stun > 0 || a.sit > 0 || a.demon || a.out || a.gone;
  G.fly = a => { if (!G.bug(a) || a.air > 0 || a.tired > 0 || a.dash > 0 || down(a)) return false; Object.assign(a, { air: G.FLY.time, top: a.y + G.FLY.high, way: a.yaw, off: 0, offTo: Math.random() < .5 ? -1 : 1, offT: 0 }); return true; };
  G.flyTick = (a, dt) => { if (a.air > 0) { a.air -= dt; if (a.air <= 0 || down(a)) { a.air = 0; a.tired = G.FLY.rest; } } else a.tired = Math.max(0, (a.tired || 0) - dt); };
  // it turns late and is thrown to one side and the other
  const veer = (b, i, dt) => { const F = G.FLY; if (Math.hypot(i.mx, i.mz) > .12) b.way = turn(b.way, Math.atan2(i.mx, i.mz), Math.min(1, dt * F.turn)); if ((b.offT -= dt) <= 0) { b.offT = rand(.2, .42); b.offTo = (b.offTo > 0 === Math.random() < .8 ? -1 : 1) * rand(.45, 1) * F.veer; } b.off = lerp(b.off, b.offTo, Math.min(1, dt * 7)); return b.way + b.off; };
  // b: x y z vy ground crouch yaw. i: mx mz (-1..1, in the world), jump, crouch. Returns how fast it goes, 0..1.
  G.drive = (st, b, i, dt, speed) => {
    const bug = G.bug(b), fly = bug && b.air > 0; if (fly) { const w = veer(b, i, dt); i = { mx: Math.sin(w), mz: Math.cos(w) }; b.ground = false; b.on = null; }
    let want = bug || !!i.crouch; if (!want && b.crouch && G.blocked(st, b.x, b.y, b.z, B.stand, B.step, .3)) want = true; b.crouch = want;
    const h = b.crouch ? B.crawl : B.stand; let m = Math.hypot(i.mx, i.mz), mx = i.mx, mz = i.mz; if (m > 1) { mx /= m; mz /= m; m = 1; } if (m < .12) m = mx = mz = 0;
    const v = speed * (fly ? G.FLY.speed : b.crouch && !bug ? .5 : 1), k = Math.min(1, dt * (b.ground ? b.slip || 14 : 5)); /* slip: on ice (skills.js) */ b.vx = (b.vx || 0) + (mx * v - (b.vx || 0)) * k; b.vz = (b.vz || 0) + (mz * v - (b.vz || 0)) * k;
    let vx = b.vx, vz = b.vz; if (b.on === 'slide') { vx *= .4; vz = 7 + b.vz * .15; }
    if (b.on === 'spin' && st.spin) { const s = st.spin, a = s.v * dt, dx = b.x - s.x, dz = b.z - s.z, c = Math.cos(a), n = Math.sin(a); const X = s.x + dx * c + dz * n, Z = s.z - dx * n + dz * c; if (!G.blocked(st, X, b.y, Z, h, B.step)) { b.x = X; b.z = Z; } b.yaw += a; }
    const step = b.ground ? B.step : .25, stuck = G.blocked(st, b.x, b.y, b.z, h, step), free = (x, z) => { if (G.blocked(st, x, b.y, z, h, step)) return stuck && Math.abs(x) < st.half - B.r && Math.abs(z) < st.half - B.r; const f = G.floor(st, x, z, b.y + step)[0]; return f <= b.y || !G.blocked(st, x, f, z, h, .02, .3); };
    const X = b.x + vx * dt, Z = b.z + vz * dt; if (free(X, Z)) { b.x = X; b.z = Z; } else if (free(X, b.z)) { b.x = X; b.vz *= .5; } else if (free(b.x, Z)) { b.z = Z; b.vx *= .5; } else { b.vx *= .5; b.vz *= .5; }
    b.leapt = false; if (i.jump && b.ground && (!b.crouch || bug)) { b.vy = B.jump; b.ground = false; b.leapt = true; }
    if (fly) b.vy = clamp((Math.min(b.top, G.floor(st, b.x, b.z, b.y + step)[0] + G.FLY.high) + Math.sin(b.air * 11) * .1 - b.y) * 7, -2.4, 3.4); else b.vy = Math.max(-16, (b.vy || 0) - B.gravity * dt); let y = b.y + b.vy * dt;
    if (b.vy > 0) for (const s of G.around(st, b.x, b.z)) if (s.y0 >= b.y + h - .1 && s.y0 < y + h && near(s, b.x, b.z, .3)) { b.vy = 0; y = b.y; break; }
    const [f, on] = G.floor(st, b.x, b.z, b.y + (b.vy > 0 ? 0 : step)); if (fly) b.y = Math.max(y, f); else if (y <= f || (b.ground && b.vy <= 0 && b.y - f < B.step)) { b.y = f; b.vy = 0; b.ground = true; b.on = on; } else { b.y = y; b.ground = false; b.on = null; }
    if (m) b.yaw = turn(b.yaw, Math.atan2(mx, mz), Math.min(1, dt * 12)); else if (b.on === 'slide') b.yaw = turn(b.yaw, 0, Math.min(1, dt * 12));
    return b.on === 'slide' ? 0 : m;
  };
  // y: how high the feet are; a place to hide upstairs has its own y
  G.bushAt = (st, x, z, y = 0) => { for (let i = 0; i < st.bushes.length; i++) { const b = st.bushes[i]; if (y - (b.y || 0) < .5 && y - (b.y || 0) > -.5 && Math.hypot(x - b.x, z - b.z) < b.r) return i; } return -1; };
}
