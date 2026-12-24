// ตัวละครและของชิ้นเล็ก วาดด้วยโค้ดทั้งหมด ออกแบบเอง แสงมาจากซ้ายบน
const TAU = Math.PI * 2, INK = '#17263f';
const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const light = (c, t) => mix(c, '#ffffff', t), dark = (c, t) => mix(c, '#1d1440', t);
const oval = (g, x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU); g.fill(); };
const rr = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const line = (g, c, w, ...pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => p.length > 2 ? g.quadraticCurveTo(...p) : i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
const poly = (g, f, ...pts) => { g.fillStyle = f; g.beginPath(); pts.forEach((p, i) => p.length === 6 ? g.bezierCurveTo(...p) : p.length === 4 ? g.quadraticCurveTo(...p) : i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); };
function lin(g, x0, y0, x1, y1, ...c) { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; }
function starPath(g, x, y, r, rot = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function star(g, x, y, r, rot = 0, c = '#ffd22e') { g.lineJoin = 'round'; starPath(g, x, y, r * .82, rot); g.strokeStyle = mix(c, '#c24a00', .45); g.lineWidth = r * .5; g.stroke(); g.strokeStyle = c; g.lineWidth = r * .26; g.stroke(); g.fillStyle = c; g.fill(); starPath(g, x - r * .1, y - r * .12, r * .4, rot); g.fillStyle = light(c, .6); g.fill(); }

const COL = { red: '#f0403c', blue: '#2f7df0', green: '#1fa866', yellow: '#ffc629', purple: '#8c56e0', pink: '#ff6fae', orange: '#ff8a2b', white: '#f4f6fb' };
// สีที่ใช้แยกคน ต้องต่างกันชัดแม้ตาบอดสี
const FAR = { red: ['yellow', 'blue', 'white'], blue: ['yellow', 'orange', 'white'], green: ['white', 'purple', 'yellow'], yellow: ['blue', 'purple', 'red'], purple: ['yellow', 'white', 'orange'], pink: ['yellow', 'blue'], orange: ['blue', 'white', 'purple'], white: ['red', 'blue', 'purple'] };
const SKIN = ['#ffe3cb', '#ffd0a6', '#eeb07c', '#cf8a58', '#a86b44', '#7a4a30'], HAIRCOL = ['#2a1d22', '#4a2c20', '#7d4a26', '#d99a35', '#c2452e', '#b9bfd0', '#3a4f9a'];
const TRAITS = {
  hat: ['none', 'cap', 'beanie', 'bowler', 'cowboy', 'party'],
  eyes: ['none', 'round', 'shades', 'mask', 'patch'],
  beard: ['none', 'tache', 'curl', 'full'],
  shirt: ['plain', 'stripes', 'dots', 'jacket', 'half', 'star'],
  bag: ['none', 'sling'],
  hair: ['short', 'bob', 'curly', 'spiky', 'bun', 'long', 'tails', 'bald'],
  face: ['round', 'long', 'wide'],
};
const FACE = { round: [1, 1], long: [.88, 1.1], wide: [1.14, .94] };
const HAT = { // จุด 0,0 คือกลางหัว รัศมีหัว = 1
  cap(g, c) { poly(g, c, [-1.02, -.35], [-1, -1.45, 1, -1.45, 1.02, -.35], [0, -.6, -1.02, -.35]); poly(g, dark(c, .28), [.1, -.52], [1, -.62, 1.62, -.22], [1, -.26, .2, -.3]); oval(g, 0, -1.12, .13, .09, light(c, .5)); oval(g, -.45, -.78, .2, .11, light(c, .4), -.6); },
  beanie(g, c) { poly(g, c, [-1, -.4], [-1, -1.55, 1, -1.55, 1, -.4]); for (let i = -2; i < 3; i++) line(g, dark(c, .2), .06, [i * .33, -.55], [i * .3, -.95, i * .16, -1.2]); rr(g, -1.1, -.66, 2.2, .4, .2, light(c, .45)); oval(g, 0, -1.4, .3, .3, light(c, .55)); oval(g, .06, -1.34, .2, .2, light(c, .3)); },
  bowler(g, c) { poly(g, c, [-.82, -.5], [-.86, -1.6, .86, -1.6, .82, -.5]); oval(g, -.35, -1.06, .2, .13, light(c, .35), -.6); rr(g, -.82, -.78, 1.64, .24, .02, '#fff'); oval(g, 0, -.5, 1.38, .2, dark(c, .2)); oval(g, 0, -.54, 1.38, .17, c); },
  cowboy(g, c) { poly(g, c, [-.75, -.55], [-.8, -1.5, -.35, -1.55, 0, -1.3], [.35, -1.55, .8, -1.5, .75, -.55]); rr(g, -.76, -.8, 1.52, .22, .02, dark(c, .45)); poly(g, dark(c, .22), [-1.75, -.88], [-1.2, -.3, 1.2, -.3, 1.75, -.88], [1.1, -.02, -1.1, -.02, -1.75, -.88]); poly(g, c, [-1.75, -.88], [-1.2, -.38, 1.2, -.38, 1.75, -.88], [1.1, -.14, -1.1, -.14, -1.75, -.88]); star(g, 0, -.7, .2); },
  party(g, c) { poly(g, c, [-.62, -.62], [0, -2.1], [.62, -.62], [0, -.42, -.62, -.62]); line(g, '#fff', .13, [-.42, -.98], [0, -.84, .4, -1.05]); line(g, '#fff', .11, [-.23, -1.42], [0, -1.32, .2, -1.48]); oval(g, 0, -2.1, .2, .2, '#fff'); },
  band(g, c) { poly(g, c, [-1.02, -.62], [0, -.86, 1.02, -.62], [1.04, -.3], [0, -.52, -1.04, -.3]); poly(g, '#ffffffaa', [-1.02, -.52], [0, -.74, 1.02, -.52], [1.03, -.43], [0, -.64, -1.03, -.43]); },
  santa(g) { poly(g, '#e5322d', [-1.02, -.5], [-1, -1.5, -.1, -1.95, .75, -1.75], [1.45, -1.5, 1.6, -.95], [1.2, -1.2, 1, -1.05, 1.02, -.5]); poly(g, '#b81f26', [.35, -1.2], [.8, -1.5, 1.6, -.95], [1.2, -1.2, 1, -1.05, 1.02, -.5]); oval(g, 1.58, -.78, .3, .3, '#fff'); rr(g, -1.18, -.78, 2.36, .46, .23, '#fff'); },
  chef(g) { oval(g, -.62, -1.75, .55, .5, '#e6ecf6'); oval(g, .62, -1.75, .55, .5, '#d7dfee'); oval(g, 0, -2, .68, .6, '#fff'); poly(g, '#fff', [-.86, -.55], [-.98, -1.7], [.98, -1.7], [.86, -.55]); for (const x of [-.45, 0, .45]) line(g, '#c9d3e6', .07, [x, -1.05], [x * 1.12, -1.65]); rr(g, -.95, -.92, 1.9, .42, .08, '#eef2f9'); },
  guard(g) { poly(g, '#2f7a56', [-1.08, -.72], [-1.2, -1.5, 1.2, -1.5, 1.08, -.72]); rr(g, -1, -.86, 2, .32, .05, '#1b3a2c'); poly(g, '#10241b', [-.95, -.58], [0, -.3, .95, -.58], [.6, -.16, -.6, -.16, -.95, -.58]); star(g, 0, -1.05, .25); },
  police(g) { poly(g, '#223a86', [-1.15, -.75], [-1.3, -1.6, 1.3, -1.6, 1.15, -.75]); poly(g, '#3454b8', [-1.13, -.86], [-1.25, -1.6, .3, -1.62, .2, -.86]); rr(g, -.98, -.86, 1.96, .32, .05, '#141f4d'); poly(g, '#0d1533', [-.95, -.58], [0, -.3, .95, -.58], [.6, -.18, -.6, -.18, -.95, -.58]); star(g, 0, -1.02, .27); },
};
function person(g, p, x, y, s, o = {}) {
  const t = o.t || 0, walk = o.walk ? Math.sin(t * (o.run ? 17 : 9)) * (o.run ? 1.7 : 1) : 0, bob = o.walk ? Math.abs(walk) * (o.run ? .14 : .1) : Math.sin(t * 2.2 + (p.seed || 0) * 9) * .03, mood = o.mood || p.mood || 'happy', C = p.shirtCol, look = o.look || 0;
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s); if (o.tilt) { g.translate(0, -1.6); g.rotate(o.tilt); g.translate(0, 1.6); }
  const wide = p.girth || 1; g.scale(wide, 1);
  if (!o.bust) { oval(g, 0, .02, 1.05, .18, '#0f1a3340'); if (o.sit) { g.translate(0, .5); for (const k of [-1, 1]) { rr(g, k * .46 - .26, -.95, .52, .5, .16, light(p.pants, .1)); rr(g, k * .46 - .22, -.62, .44, .62 - .16, .1, p.pants); rr(g, k * .46 - .3, -.26, .62, .26, .12, '#3a2430'); } } if (o.lean) g.rotate(o.lean); if (o.back) { g.save(); g.translate(-(o.look || 1) * .95, -2.05 - bob); g.scale(o.back.k || 1.2, o.back.k || 1.2); HELD[o.back.n](g); g.restore(); } if (!o.sit) for (const k of [-1, 1]) { g.save(); g.translate(k * .36, -1.05); g.rotate(walk * k * .5); rr(g, -.24, 0, .48, .98, .12, k < 0 ? p.pants : dark(p.pants, .18)); rr(g, -.27, .82, .66, .26, .12, '#3a2430'); g.restore(); } }
  g.translate(0, -bob);
  // แขนหลัง
  const arm = (k, a) => { const held = o.hold && o.hold.k === k; if (held) a = -k * o.hold.a; else if (o.arms) a = -k * (k === o.arms.d ? o.arms.f : -o.arms.b); g.save(); g.translate(k * .72, -2); g.rotate(a); rr(g, -.2, -.08, .4, 1, .2, k > 0 ? dark(p.shirt === 'jacket' ? C : C, .16) : C); oval(g, 0, .98, .21, .21, k > 0 ? dark(p.skin, .1) : p.skin); if (held && o.hold.n) { g.translate(0, .98); g.rotate(-a); if (k < 0) g.scale(-1, 1); HELD[o.hold.n](g); } g.restore(); };
  const up = o.cheer ? 2.5 + Math.sin(t * 12) * .25 : 0; arm(1, o.cheer ? -up : -.28 - walk * .5);
  // ตัว
  const body = () => { g.beginPath(); g.roundRect(-.82, -2.28, 1.64, 1.5, [.55, .55, .3, .3]); };
  body(); g.fillStyle = p.shirt === 'stripes' || p.shirt === 'jacket' ? '#fff' : C; g.fill(); g.save(); g.clip();
  if (p.shirt === 'stripes') for (let i = 0; i < 4; i++) rr(g, -1, -2.2 + i * .42, 2, .22, 0, C);
  if (p.shirt === 'dots') for (let i = 0; i < 9; i++) oval(g, -.62 + (i % 3) * .62 + (i > 2 && i < 6 ? .2 : 0), -2 + Math.floor(i / 3) * .45, .12, .12, '#fff');
  if (p.shirt === 'jacket') { rr(g, -1, -2.4, .74, 2, 0, C); rr(g, .26, -2.4, .74, 2, 0, dark(C, .12)); rr(g, -.09, -2.1, .18, .9, .06, '#e2334a'); }
  if (p.shirt === 'half') rr(g, -1, -1.5, 2, 1, 0, '#fff');
  if (p.shirt === 'star') { oval(g, 0, -1.6, .42, .42, '#fff'); star(g, 0, -1.58, .24); }
  if (p.shirt === 'apron') { rr(g, -.55, -1.85, 1.1, 1.3, .12, '#fff6df'); line(g, '#fff6df', .14, [-.5, -1.8], [-.3, -2.3]); line(g, '#fff6df', .14, [.5, -1.8], [.3, -2.3]); rr(g, -.3, -1.35, .6, .35, .08, '#ffc629'); }
  if (p.shirt === 'santa') { rr(g, -.17, -2.4, .34, 1.8, 0, '#fff'); rr(g, -.9, -1.2, 1.8, .26, 0, '#2a2140'); rr(g, -.2, -1.25, .4, .36, .06, '#ffd22e'); }
  if (p.shirt === 'guard') { rr(g, -.9, -1.12, 1.8, .24, 0, '#1b2a22'); star(g, -.42, -1.65, .24); rr(g, .16, -1.78, .44, .16, .04, '#fff'); line(g, '#ffd22e', .1, [-.8, -2.1], [-.5, -2.2]); line(g, '#ffd22e', .1, [.8, -2.1], [.5, -2.2]); }
  if (p.shirt === 'police') { rr(g, -.9, -1.08, 1.8, .24, 0, '#141f4d'); star(g, -.4, -1.62, .22); poly(g, '#ffd22e', [-.1, -2.25], [.1, -2.25], [.14, -1.4], [0, -1.22], [-.14, -1.4]); }
  if (p.bag === 'sling') line(g, '#5a3418', .2, [-.75, -2.3], [.7, -1]);
  g.fillStyle = '#1d144024'; g.fillRect(.32, -2.4, .7, 1.8); g.restore();
  if (p.bag === 'sling' && !o.bust) { rr(g, .28, -1.25, .85, .7, .15, '#8a5226'); rr(g, .28, -1.25, .85, .3, .12, '#a96a36'); rr(g, .62, -1.02, .17, .16, .03, '#ffd22e'); }
  arm(-1, o.cheer ? up : .28 + walk * .5);
  if (o.goods) { HELD[o.goods === true ? 'goods' : o.goods](g); for (const k of [-1, 1]) oval(g, k * .86, -.98, .23, .23, k > 0 ? dark(p.skin, .1) : p.skin); }
  // หัว
  g.translate(0, -3.06); g.scale(1 / wide, 1); if (o.shake) g.rotate(Math.sin(t * 22) * .12); if (FACE[p.face]) g.scale(...FACE[p.face]); const H = p.hairCol, capped = p.hat !== 'none' && p.hat !== 'band';
  if (p.hair === 'bob') rr(g, -1.18, -.7, 2.36, 1.55, [.5, .5, .45, .45], dark(H, .15));
  if (p.hair === 'long') rr(g, -1.2, -.8, 2.4, 2.5, [.6, .6, .5, .5], dark(H, .15));
  if (p.hair === 'tails') for (const k of [-1, 1]) { oval(g, k * 1.3, .25, .36, .72, dark(H, .1), -k * .25); oval(g, k * 1.08, -.25, .17, .17, '#ff6fae'); }
  if (p.hair === 'curly') for (const [a, b] of [[-.95, -.1], [.95, -.1], [-.85, .4], [.85, .4]]) oval(g, a, b, .38, .38, dark(H, .1));
  oval(g, -1, .08, .2, .25, p.skin); oval(g, 1, .08, .2, .25, dark(p.skin, .12));
  oval(g, 0, 0, 1, .98, p.skin); g.save(); g.beginPath(); g.ellipse(0, 0, 1, .98, 0, 0, TAU); g.clip(); g.fillStyle = dark(p.skin, .22) + '66'; g.beginPath(); g.ellipse(-.2, -.12, 1.08, 1.05, 0, 0, TAU); g.rect(1.3, -1.3, -2.6, 2.6); g.fill('evenodd');
  if (p.beard === 'full') { poly(g, H, [-1.1, .1], [-.7, .35, -.5, .3], [0, .12, .5, .3], [.7, .35, 1.1, .1], [1.1, 1.2], [-1.1, 1.2]); }
  g.restore();
  // ผม
  if (p.hair === 'short' || p.hair === 'bun' || p.hair === 'tails') poly(g, H, [-1.02, .02], [-1.1, -1.3, 1.1, -1.3, 1.02, .02], [.85, -.55, .1, -.62], [-.8, -.6, -1.02, .02]);
  if (p.hair === 'bun' && !capped) { oval(g, 0, -1.18, .42, .38, H); oval(g, -.1, -1.28, .16, .1, light(H, .3)); }
  if (p.hair === 'bald' && !capped) oval(g, -.35, -.68, .26, .13, '#ffffff66', -.5);
  if (p.hair === 'bob' || p.hair === 'long') poly(g, H, [-1.06, .2], [-1.2, -1.4, 1.2, -1.4, 1.06, .2], [.95, -.5, .3, -.55], [-.75, -.5, -1.06, .2]);
  if (p.hair === 'curly') { const top = capped ? [[-.88, -.32], [.88, -.32]] : [[-.8, -.5], [-.42, -.88], [.05, -1], [.5, -.85], [.84, -.46]]; for (const [a, b] of top) oval(g, a, b, .4, .4, H); if (!capped) oval(g, -.45, -1, .14, .1, light(H, .35)); }
  if (p.hair === 'spiky') capped ? poly(g, H, [-1.02, .05], [-1.05, -.6], [1.05, -.6], [1.02, .05], [.8, -.5, 0, -.5], [-.8, -.5, -1.02, .05]) : poly(g, H, [-1, -.1], [-1.2, -.75], [-.75, -.7], [-.7, -1.3], [-.25, -.95], [.05, -1.5], [.3, -.95], [.8, -1.25], [.78, -.68], [1.2, -.65], [1, -.1], [.7, -.55, 0, -.55], [-.7, -.55, -1, -.1]);
  // หน้า
  const D = '#23122e', ey = .02, ex = .4, e = p.eyes;
  if (e === 'mask') { poly(g, '#2a2140', [-1.02, -.3], [0, -.42, 1.02, -.3], [1.06, .3, .4, .36], [0, .1, -.4, .36], [-1.06, .3, -1.02, -.3]); }
  const closed = mood === 'laugh' || !o.still && ((t * .3 + (p.seed || 0) * 7) % 1 > .965);
  for (const k of [-1, 1]) {
    if (e === 'patch' && k === 1) { line(g, D, .09, [-.75, -.75], [.95, .1]); oval(g, ex, ey, .32, .34, D); oval(g, ex - .09, ey - .1, .08, .07, '#5b4a72'); continue; }
    if (e === 'shades') continue;
    if (closed) { g.strokeStyle = D; g.lineWidth = .11; g.lineCap = 'round'; g.beginPath(); g.arc(k * ex, ey + .1, .2, Math.PI + .2, -.2); g.stroke(); continue; }
    const big = mood === 'shock' ? 1.25 : 1; oval(g, k * ex, ey, .27 * big, .31 * big, '#fff'); oval(g, k * ex + look * .11, ey + .03, .16, .19, D); oval(g, k * ex + look * .11 - .06, ey - .05, .06, .06, '#fff');
  }
  if (e === 'round') { g.strokeStyle = '#e02f4b'; g.lineWidth = .1; for (const k of [-1, 1]) { g.fillStyle = '#ffffff33'; g.beginPath(); g.arc(k * .42, ey, .39, 0, TAU); g.fill(); g.stroke(); } line(g, '#e02f4b', .1, [-.05, ey - .04], [.05, ey - .04]); }
  if (e === 'shades') { for (const k of [-1, 1]) { rr(g, k * .47 - .41, ey - .28, .82, .56, .2, '#141027'); poly(g, '#6a7fc8', [k * .47 - .25, ey - .2], [k * .47, ey - .2], [k * .47 - .2, ey + .14], [k * .47 - .34, ey + .1]); } line(g, '#141027', .13, [-.12, ey - .16], [.12, ey - .16]); }
  const brow = (a, b) => { for (const k of [-1, 1]) line(g, e === 'mask' ? '#f4f6fb' : dark(H, .25), .12, [k * .68, ey - a], [k * .2, ey - b]); };
  if (e !== 'shades' || mood === 'sneaky' || mood === 'angry') if (mood === 'angry') brow(.62, .26); else if (mood === 'cry') brow(.36, .58); else if (mood === 'sneaky' || mood === 'pout') brow(.5, .32); else if (mood === 'shock') brow(.58, .66);
  oval(g, -.68, .42, .17, .11, '#ff4f7044'); oval(g, .68, .42, .17, .11, '#ff4f7044'); oval(g, 0, .27, .15, .12, dark(p.skin, .2));
  if (mood === 'sneaky') { line(g, D, .1, [-.3, .56], [.05, .72, .42, .48]); line(g, D, .08, [.36, .42], [.48, .48]); }
  else if (mood === 'shock') oval(g, 0, .64, .16, .2, D);
  else if (mood === 'angry') { rr(g, -.36, .5, .72, .3, .1, D); rr(g, -.3, .55, .6, .2, .06, '#fff'); for (const q of [-.12, .06]) rr(g, q, .55, .05, .2, 0, D); }
  else if (mood === 'cry') { poly(g, D, [-.3, .82], [-.25, .46, 0, .46], [.25, .46, .3, .82], [0, .7, -.3, .82]); for (const k of [-1, 1]) { const f = (t * 1.4 + (k > 0 ? .5 : 0)) % 1; oval(g, k * .52, .34 + f * .75, .13, .19, '#4fc3ff'); oval(g, k * .5, .3 + f * .75, .05, .07, '#fff'); } }
  else if (mood === 'pout') line(g, D, .11, [-.26, .68], [0, .48, .26, .68]);
  else if (mood === 'laugh') { poly(g, D, [-.38, .46], [0, .52, .38, .46], [.3, .92, 0, .92], [-.3, .92, -.38, .46]); oval(g, 0, .8, .17, .08, '#ff6d8c'); }
  else line(g, D, .1, [-.26, .56], [0, .74, .26, .56]);
  if (p.beard === 'tache') poly(g, H, [0, .36], [.35, .3, .56, .56], [.3, .6, 0, .5], [-.3, .6, -.56, .56], [-.35, .3, 0, .36]);
  if (p.beard === 'curl') { line(g, H, .17, [0, .43], [.35, .62, .62, .4]); line(g, H, .17, [0, .43], [-.35, .62, -.62, .4]); line(g, H, .11, [.62, .4], [.82, .22, .68, .14]); line(g, H, .11, [-.62, .4], [-.82, .22, -.68, .14]); }
  if (p.hat !== 'none') { g.translate(0, -(o.hatUp || 0)); HAT[p.hat](g, p.hatCol); }
  g.restore();
}
const COP = { skin: SKIN[1], hair: 'short', hairCol: HAIRCOL[1], hat: 'police', hatCol: '#223a86', eyes: 'none', beard: 'none', shirt: 'police', shirtCol: '#3454b8', pants: '#223a86', mood: 'happy', seed: .3 };

/* ของที่ถูกขโมย */
const ITEMS = {
  cake(g) { rr(g, -.9, -.1, 1.8, .85, .15, '#ffb35c'); rr(g, -.9, .2, 1.8, .2, 0, '#fff'); poly(g, '#ff7ab2', [-.95, .05], [-.95, -.4, .95, -.4, .95, .05], [.7, .4, .5, .05], [.25, .35, 0, .05], [-.3, .4, -.5, .05], [-.75, .3, -.95, .05]); rr(g, -.08, -.85, .16, .5, .04, '#54c6ff'); oval(g, 0, -.98, .12, .19, '#ffd22e'); },
  gem(g) { poly(g, '#39c8f5', [-.9, -.25], [-.5, -.75], [.5, -.75], [.9, -.25], [0, .85]); poly(g, '#a5ecff', [-.9, -.25], [-.5, -.75], [-.3, -.25]); poly(g, '#d6f7ff', [-.5, -.75], [.5, -.75], [.3, -.25], [-.3, -.25]); poly(g, '#1693cf', [.3, -.25], [.9, -.25], [0, .85]); },
  bear(g) { for (const k of [-1, 1]) { oval(g, k * .55, -.6, .28, .28, '#a8652f'); oval(g, k * .55, -.6, .15, .15, '#ffc890'); } oval(g, 0, 0, .85, .8, '#b9743a'); oval(g, -.08, -.08, .72, .66, '#cc8748'); oval(g, 0, .28, .38, .3, '#ffdcb0'); oval(g, 0, .14, .13, .1, INK); for (const k of [-1, 1]) oval(g, k * .32, -.12, .1, .12, INK); line(g, INK, .07, [-.14, .36], [0, .46, .14, .36]); },
  cone(g) { poly(g, '#e39a45', [-.45, -.05], [.45, -.05], [0, 1]); line(g, '#b8702a', .06, [-.25, 0], [.12, .65]); line(g, '#b8702a', .06, [.25, 0], [-.12, .65]); oval(g, -.26, -.25, .4, .38, '#ff8fbd'); oval(g, .28, -.25, .4, .38, '#8fe6cc'); oval(g, 0, -.65, .4, .38, '#fff3d6'); oval(g, .05, -1.03, .13, .13, '#f0273d'); },
};
function item(g, n, x, y, s, r = 0) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); ITEMS[n](g); g.restore(); }

/* ของในมือ จุด 0,0 คือมือ */
const HELD = {
  wallet(g) { g.scale(1.25, 1.25); rr(g, -.4, -.72, .8, .5, .05, '#57c17a'); rr(g, -.3, -.64, .6, .14, .04, '#d8f7df'); rr(g, -.52, -.5, 1.04, .72, .14, '#8a3b1e'); rr(g, -.52, -.5, 1.04, .22, .1, '#b3532d'); rr(g, .2, -.24, .34, .24, .08, '#ffd22e'); },
  purse(g) { g.scale(1.2, 1.2); g.strokeStyle = '#5a3418'; g.lineWidth = .15; g.beginPath(); g.ellipse(0, -.05, .42, .62, 0, Math.PI, TAU); g.stroke(); rr(g, -.6, -.1, 1.2, .95, .18, '#8a5226'); rr(g, -.6, -.1, 1.2, .42, .16, '#c07a40'); rr(g, -.12, .2, .24, .22, .05, '#ffd22e'); },
  knife(g) { g.rotate(.3); g.scale(1.15, 1.15); poly(g, INK, [-.36, -.18], [-.36, -1.6], [-.2, -2.2, .42, -2.35], [.42, -.18]); poly(g, '#dfe8f5', [-.24, -.26], [-.24, -1.56], [-.1, -2.02, .3, -2.16], [.3, -.26]); poly(g, '#ffffff', [-.12, -.4], [-.12, -1.5], [-.05, -1.7, .04, -1.8], [.04, -.4]); rr(g, -.44, -.34, .92, .22, .08, '#ffc629'); rr(g, -.2, -.16, .46, .86, .16, '#e5322d'); oval(g, .03, .44, .08, .08, '#fff'); },
  gold(g) { const bar = (x, y) => { poly(g, '#d98e00', [x - .5, y + .34], [x - .36, y - .06], [x + .36, y - .06], [x + .5, y + .34]); poly(g, '#ffd22e', [x - .4, y + .26], [x - .3, y - .06], [x + .3, y - .06], [x + .4, y + .26]); rr(g, x - .2, y + .02, .3, .08, .03, '#fff6c0'); }; g.scale(1.15, 1.15); bar(-.45, .1); bar(.5, .1); bar(0, -.32); g.strokeStyle = '#ffd22e'; g.lineWidth = .16; g.setLineDash?.([.16, .1]); g.beginPath(); g.arc(.05, .5, .42, .1, Math.PI - .1); g.stroke(); g.setLineDash?.([]); star(g, .62, -.5, .2, 0, '#fff3a0'); },
  goods(g) { // กองของล้นแขน อยู่หน้าอก
    rr(g, -1.1, -1.62, 1.15, .85, .1, '#ff8a2b'); rr(g, -.62, -1.62, .2, .85, 0, '#fff'); rr(g, .02, -1.5, 1.1, .74, .1, '#2f7df0'); rr(g, .02, -1.2, 1.1, .16, 0, '#fff'); rr(g, -.86, -2.06, .9, .5, .1, '#ff6fae'); star(g, -.42, -1.82, .15); g.save(); g.translate(.72, -1.95); g.scale(.46, .46); ITEMS.bear(g); g.restore(); g.save(); g.translate(1.28, -1.75); g.rotate(.45); rr(g, -.16, -.75, .32, 1.35, .16, '#e39a45'); for (const y of [-.45, -.1, .25]) line(g, '#b8702a', .06, [-.1, y], [.1, y - .1]); g.restore(); },
  bags(g) { const b = (x, c, y = 0) => { g.strokeStyle = dark(c, .3); g.lineWidth = .09; g.beginPath(); g.arc(x, y + .1, .22, Math.PI, TAU); g.stroke(); rr(g, x - .42, y + .1, .84, 1, .05, c); rr(g, x - .42, y + .1, .84, .16, .05, '#ffffff66'); oval(g, x, y + .64, .19, .19, '#fff'); }; b(-.18, '#1fa896', .04); b(.36, '#ff8fbd'); },
  bread(g) { g.rotate(.3); g.scale(1.1, 1.1); rr(g, -.3, -2.2, .6, 2.7, .3, '#b8702a'); rr(g, -.24, -2.12, .48, 2.52, .24, '#f0b35c'); for (const y of [-1.7, -1.2, -.7, -.2]) line(g, '#fff0cc', .13, [-.13, y], [.15, y - .2]); },
  sack(g) { poly(g, '#a8662f', [-.2, -.55], [-1.05, -.2, -1, .95, -.3, 1], [.3, 1.05], [1.05, .95, 1.05, -.2, .2, -.55]); poly(g, '#c98a49', [-.2, -.5], [-.85, -.1, -.8, .7, -.35, .85], [-.1, .3, -.05, -.1, -.2, -.5]); poly(g, '#a8662f', [-.2, -.5], [-.42, -1], [-.1, -.85], [.12, -1.05], [.42, -.92], [.2, -.5]); line(g, '#ffd22e', .15, [-.24, -.52], [.24, -.52]); rr(g, .1, .1, .55, .5, .06, '#8a5226'); line(g, '#ffe9b8', .06, [.17, .2], [.58, .2]); },
  redsack(g) { poly(g, '#c21f2d', [-.2, -.55], [-1.1, -.2, -1.05, 1, -.3, 1.05], [.3, 1.1], [1.1, 1, 1.1, -.2, .2, -.55]); poly(g, '#ea4a4f', [-.2, -.5], [-.85, -.1, -.8, .7, -.35, .85], [-.1, .3, -.05, -.1, -.2, -.5]); poly(g, '#c21f2d', [-.2, -.5], [-.42, -1], [-.1, -.85], [.12, -1.05], [.42, -.92], [.2, -.5]); line(g, '#fff', .17, [-.24, -.52], [.24, -.52]); star(g, .3, .35, .3); },
  gift(g, c = '#2f7df0') { rr(g, -.55, -.35, 1.1, .95, .08, c); rr(g, -.62, -.5, 1.24, .32, .08, light(c, .2)); rr(g, -.12, -.5, .24, 1.1, 0, '#ffd22e'); for (const k of [-1, 1]) oval(g, k * .22, -.62, .24, .15, '#ffd22e', k * -.5); },
  case(g) { g.strokeStyle = '#5a2f10'; g.lineWidth = .14; g.beginPath(); g.arc(0, .22, .3, Math.PI, TAU); g.stroke(); rr(g, -.85, .2, 1.7, 1.1, .2, '#0f9a8c'); rr(g, -.85, .2, 1.7, .38, .18, '#27c2b0'); for (const x of [-.55, .37]) { rr(g, x, .2, .18, 1.1, 0, '#ffd22e'); } oval(g, 0, .85, .2, .2, '#fff'); },
  torch(g) { poly(g, '#fff0a07a', [.75, -.12], [8, -2.3], [8.6, .4, 8, 3], [.75, .16]); poly(g, '#fff6c066', [.75, -.08], [7, -1.2], [7, 1.8], [.75, .12]); rr(g, -.35, -.15, .85, .32, .1, '#2a2f45'); poly(g, '#ffd22e', [.45, -.18], [.85, -.32], [.85, .36], [.45, .2]); oval(g, .86, .02, .1, .33, '#fffbe0'); },
  cutter(g) { const o = .16; for (const k of [-1, 1]) { line(g, '#e5322d', .24, [-.5, k * .42], [.75, k * o]); line(g, '#2a2140', .28, [-.75, k * .5], [-.35, k * .38]); poly(g, '#cfd8e8', [.7, k * .04], [1.05, k * .36], [1.6, k * .3], [1.75, k * .02]); } oval(g, .8, 0, .16, .16, '#5b6796'); },
  plush(g) { g.save(); g.translate(0, -1.02); g.scale(1.28, 1.28); plush(g); g.restore(); },
  bike(g) { g.save(); g.translate(0, .75); g.scale(.52, .52); bike(g, 0); g.restore(); },
  dog(g) { g.save(); g.translate(-.1, .85); g.scale(.72, .72); dog(g, 0, 'sit'); g.restore(); },
  bottle(g) { rr(g, -.2, -.5, .4, .9, .12, '#54c6ff'); rr(g, -.13, -.72, .26, .26, .05, '#fff'); rr(g, -.2, -.15, .4, .2, 0, '#fff'); },
};
/* ของชิ้นใหญ่ของเหตุการณ์: หน่วยเท่ากับหัวคน พื้นอยู่ที่ y = 0 หันขวา */
function plush(g) { // ช้างตุ๊กตาตัวโต
  oval(g, -.62, .82, .36, .27, '#8f6fe0'); oval(g, .62, .82, .36, .27, '#8f6fe0'); oval(g, 0, .3, .78, .74, '#a98bf2'); oval(g, 0, .38, .46, .48, '#e9deff'); for (const k of [-1, 1]) { oval(g, k * .78, .12, .24, .4, '#9a7bea', k * -.5); oval(g, k * .74, -.72, .42, .46, '#8f6fe0'); oval(g, k * .74, -.7, .26, .3, '#ffb3d6'); } oval(g, 0, -.62, .66, .58, '#a98bf2'); line(g, '#a98bf2', .26, [0, -.45], [.02, .02, .34, -.02]); for (const k of [-1, 1]) { oval(g, k * .28, -.7, .1, .13, '#23122e'); oval(g, k * .28 - .03, -.75, .04, .04, '#fff'); oval(g, k * .42, -.48, .12, .08, '#ff8fbd'); } poly(g, '#e5322d', [-.05, -.08], [-.4, -.24], [-.4, .1]); poly(g, '#e5322d', [.05, -.08], [.4, -.24], [.4, .1]); oval(g, 0, -.07, .1, .1, '#ffd22e'); }
function bike(g, a, c = '#1fa8d8') { const w = (x) => { g.strokeStyle = '#222a44'; g.lineWidth = .2; g.beginPath(); g.arc(x, -.95, .86, 0, TAU); g.stroke(); g.lineWidth = .06; g.strokeStyle = '#dfe6f4'; g.beginPath(); for (let i = 0; i < 4; i++) { const q = a + i * Math.PI / 4; g.moveTo(x - Math.cos(q) * .74, -.95 - Math.sin(q) * .74); g.lineTo(x + Math.cos(q) * .74, -.95 + Math.sin(q) * .74); } g.stroke(); oval(g, x, -.95, .14, .14, '#ffd22e'); }; w(-1.35); w(1.4);
  line(g, dark(c, .2), .2, [-1.35, -.95], [-.42, -2]); line(g, c, .24, [-1.35, -.95], [-.1, -.9], [1.02, -2.05], [-.42, -1.95], [-.1, -.9]); line(g, c, .22, [1.4, -.95], [1, -2.2]); line(g, '#222a44', .18, [1, -2.15], [1.05, -2.55], [.72, -2.66]); rr(g, -.86, -2.28, .85, .26, .13, '#8a3b1e'); oval(g, -.1, -.9, .24, .24, '#ffd22e'); rr(g, 1.15, -2.45, .75, .55, .08, '#f0b35c'); }
function dog(g, t, how) { // walk = เดินเล่น  drag = ขืนตัว  sit = นั่ง
  const a = '#f0a04a', b = '#c9742a', w = '#fff3dc', dr = how === 'drag', st = how === 'sit', s = how === 'walk' ? Math.sin(t * 12) : 0; g.save(); if (dr) { g.translate(-.1 + Math.sin(t * 30) * .04, 0); g.rotate(-.24); g.translate(0, .1); } else g.translate(0, -Math.abs(s) * .08);
  const leg = (x, k, c) => { const q = dr ? .75 : st ? 0 : s * k * .5; line(g, c, .3, [x, -.7], [x + Math.sin(q) * .72, -.7 + Math.cos(q) * .62]); }; leg(-.62, 1, b); leg(.55, -1, b); line(g, a, .2, [-.95, -.95], dr ? [-1.15, -.5, -.85, -.3] : [-1.45, -1.15, -1.45, -1.55 + Math.sin(t * 22) * (st ? 0 : .14)]); oval(g, -.1, -.92, .98, .5, a); oval(g, .1, -.72, .65, .27, w); leg(-.42, -1, a); leg(.75, 1, a);
  g.translate(.92, -1.5); if (dr) g.rotate(.2); oval(g, 0, 0, .56, .52, a); oval(g, .42, .16, .36, .27, w); oval(g, .72, .04, .13, .11, '#23122e'); if (dr) { line(g, '#23122e', .08, [.3, .34], [.45, .25, .6, .34]); oval(g, .1, .32, .1, .15, '#4fc3ff'); line(g, '#23122e', .08, [-.02, -.26], [.2, -.36]); } else { line(g, '#23122e', .08, [.3, .28], [.45, .42, .62, .28]); oval(g, .44, .46, .11, .16, '#ff6d8c'); } oval(g, .14, -.08, .1, .12, '#23122e'); oval(g, .11, -.12, .04, .04, '#fff'); oval(g, -.38, dr ? .16 : .02, .2, .42, b, dr ? .5 : .2); line(g, '#e5322d', .17, [-.42, .4], [-.1, .56, .22, .48]); oval(g, -.05, .62, .1, .1, '#ffd22e'); g.restore(); }

/* หัวใจ มงกุฎ */
function heartPath(g, r) { g.beginPath(); g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.5, -r * .1, -r * .85, -r * 1.15, 0, -r * .42); g.bezierCurveTo(r * .85, -r * 1.15, r * 1.5, -r * .1, 0, r * .9); g.closePath(); }
function heart(g, x, y, r, on = 1, o = {}) { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.lineJoin = 'round'; heartPath(g, r); g.strokeStyle = INK; g.lineWidth = r * .5; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = r * .26; g.stroke(); g.fillStyle = on ? '#f0303c' : '#8794b5'; g.fill(); if (on) oval(g, -r * .42, -r * .34, r * .2, r * .14, '#ffffffcc', -.6); if (o.broken) line(g, '#fff', r * .2, [0, -r * .42], [-r * .24, -r * .05], [r * .2, r * .2], [0, r * .85]); g.restore(); }
function crown(g, x, y, r) { g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'round'; const p = () => { g.beginPath(); g.moveTo(-.9, .6); g.lineTo(-1, -.45); g.lineTo(-.45, .02); g.lineTo(0, -.75); g.lineTo(.45, .02); g.lineTo(1, -.45); g.lineTo(.9, .6); g.closePath(); }; p(); g.strokeStyle = INK; g.lineWidth = .4; g.stroke(); p(); g.fillStyle = '#ffd22e'; g.fill(); rr(g, -.88, .32, 1.76, .3, .05, '#e09a00'); for (const [a, b] of [[-1, -.5], [0, -.8], [1, -.5]]) oval(g, a, b, .17, .17, '#ff5a4a'); g.restore(); }

/* ตาข่าย */
function net(g, x, y, r, a = 0, op = 1) { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha *= op; oval(g, 0, 0, r, r, '#ffffff2e'); const go = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = -2; i < 3; i++) { const q = i * r * .42, h = Math.sqrt(r * r - q * q); g.moveTo(q, -h); g.quadraticCurveTo(q * 1.35, 0, q, h); g.moveTo(-h, q); g.quadraticCurveTo(0, q * 1.35, h, q); } g.moveTo(r, 0); g.arc(0, 0, r, 0, TAU); g.stroke(); }; go('#17263f88', r * .13); go('#fff', r * .07); for (let i = 0; i < 8; i++) oval(g, Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r, r * .12, r * .12, i % 2 ? '#ff5a4a' : '#ffd22e'); g.restore(); }

/* ปืนยิงตาข่าย มองจากหลังปืน ชี้ขึ้น */
function rifle(g, t, kick) {
  g.save(); g.translate(0, kick * 20);
  const steel = (w) => lin(g, -w, 0, w, 0, '#8fb0ff', '#3f66e8', '#223a9c');
  rr(g, -10, -168, 20, 90, 6, lin(g, -10, 0, 10, 0, '#dfe7f7', '#a9b8d8', '#6d7da6')); for (const y of [-150, -138, -126]) rr(g, -7, y, 14, 5, 2, '#54648f');
  rr(g, -17, -186, 34, 24, 8, lin(g, -17, 0, 17, 0, '#ffe98a', '#ffc629', '#d98e00')); oval(g, 0, -185, 12, 5, '#17263f');
  rr(g, -22, -92, 44, 60, 12, steel(22)); rr(g, -30, -44, 60, 96, 22, steel(30));
  rr(g, -36, -30, 14, 40, 7, '#ffc629'); rr(g, 22, -30, 14, 40, 7, '#d98e00');
  // กล้อง
  rr(g, -9, -112, 18, 70, 8, '#17263f'); rr(g, -20, -66, 40, 34, 12, lin(g, -20, 0, 20, 0, '#4a5d8c', '#263457', '#121b33')); oval(g, 0, -36, 21, 21, '#0d1529'); oval(g, 0, -36, 16, 16, '#2aa7e0'); oval(g, -3, -40, 11, 10, '#8fe2ff'); oval(g, -7, -44, 4, 3, '#fff', -.6);
  star(g, 0, 14, 12); g.restore();
}
/* ปืนด้านข้าง ให้ตำรวจถือหน้าแรก */
function rifleSide(g) {
  rr(g, 40, -9, 92, 12, 5, lin(g, 0, -9, 0, 3, '#dfe7f7', '#7f90b8')); rr(g, 122, -15, 26, 24, 7, lin(g, 0, -15, 0, 9, '#ffe07a', '#e09a00')); rr(g, 146, -10, 5, 14, 2, INK);
  poly(g, '#2d4dbf', [-62, -10], [-20, -13], [52, -14], [52, 10], [8, 13], [-24, 10], [-58, 27], [-70, 24]); poly(g, '#6f92ff', [-62, -10], [-20, -13], [52, -14], [52, -7], [-20, -5], [-63, -2]); rr(g, 2, 8, 13, 24, 5, '#223a9c'); star(g, 30, 0, 7);
  rr(g, -12, -34, 54, 14, 7, INK); rr(g, 34, -38, 17, 22, 5, '#263457'); rr(g, -18, -36, 13, 18, 5, '#263457'); oval(g, 51, -27, 3, 9, '#5fd6ff'); rr(g, 2, -22, 6, 10, 1, INK); rr(g, 24, -22, 6, 10, 1, INK);
}
function poster(g, x, y, w, p, t = 0, rot = 0, sc = 1) {
  const h = w * 1.3; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.scale(sc, sc); g.translate(-w / 2, -h / 2);
  rr(g, w * .04, w * .05, w, h, w * .03, '#0f1a3355'); rr(g, 0, 0, w, h, w * .03, '#ffeec2'); rr(g, 0, h * .8, w, h * .2, [0, 0, w * .03, w * .03], '#f7dc9c');
  rr(g, w * .06, w * .06, w * .88, w * .21, w * .03, '#e5322d'); g.fillStyle = '#fff'; g.font = `600 ${w * .155}px Mitr, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ประกาศจับ', w / 2, w * .172);
  g.save(); g.beginPath(); g.roundRect(w * .06, w * .31, w * .88, h - w * .37, w * .03); g.clip(); g.fillStyle = lin(g, 0, w * .3, 0, h, '#8fdcf5', '#d9f5ff'); g.fillRect(0, 0, w, h); for (let i = 1; i < 6; i++) rr(g, 0, w * .3 + i * w * .16, w, w * .012, 0, '#ffffff88');
  person(g, p, w * .5, w * .84 + w * .225 * 3.06, w * .225, { bust: true, mood: 'sneaky', t, look: Math.sin(t * 1.5) }); g.restore();
  oval(g, w * .82, h * .87, w * .17, w * .17, '#fff'); item(g, p.item, w * .82, h * .87, w * .11);
  oval(g, w / 2, 0, w * .055, w * .055, '#2f7df0'); oval(g, w / 2 - w * .015, -w * .015, w * .02, w * .02, '#cfe2ff'); g.restore();
}
/* ช่องคุก */
function cell(g, x, y, w, h, p, bars = 1, o = {}) {
  g.save(); rr(g, x, y, w, h, w * .1, '#2b3a63'); g.beginPath(); g.roundRect(x + w * .05, y + w * .05, w * .9, h - w * .1, w * .07); g.clip(); g.fillStyle = lin(g, 0, y, 0, y + h, '#7f8fc0', '#a9b7de'); g.fillRect(x, y, w, h);
  if (w > 100) for (let r = 0; r < 7; r++) for (let c = -1; c < 5; c++) rr(g, x + (c + (r % 2) * .5) * w * .25 + 2, y + r * h / 7 + 2, w * .25 - 4, h / 7 - 4, 4, '#93a2cf');
  if (p) person(g, p, x + w / 2, y + h * .56 + w * .25 * 3.06, w * .25, { bust: true, mood: o.mood || 'pout', t: o.t || 0, look: o.look || 0 });
  g.translate(0, -(1 - bars) * h * 1.1); for (let i = 0; i < 5; i++) { const q = x + w * (.14 + i * .18); rr(g, q - w * .025, y - h * .1, w * .05, h * 1.2, 0, lin(g, q - w * .025, 0, q + w * .025, 0, '#e8eefc', '#8593b8', '#4a587f')); } rr(g, x, y + h * .06, w, w * .05, 0, '#66749c'); rr(g, x, y + h * .9, w, w * .05, 0, '#66749c'); g.restore();
}
function shield(g, x, y, r, on, i, t = 0) { // เหรียญตราแต่ละฉาก
  const c = [['#2f7df0', '#7fb6ff'], ['#e0559a', '#ffc1dd'], ['#ff6a3d', '#ffc08a'], ['#1fa896', '#9defdf'], ['#6a48d8', '#bba5ff']][i]; g.save(); g.translate(x, y); g.scale(r, r);
  const s = k => { g.beginPath(); g.moveTo(0, -k); g.bezierCurveTo(k * .4, -k * .78, k * .7, -k * .75, k * .86, -k * .72); g.bezierCurveTo(k * .95, k * .2, k * .5, k * .75, 0, k); g.bezierCurveTo(-k * .5, k * .75, -k * .95, k * .2, -k * .86, -k * .72); g.bezierCurveTo(-k * .7, -k * .75, -k * .4, -k * .78, 0, -k); };
  g.translate(0, .07); s(1); g.fillStyle = '#17263f66'; g.fill(); g.translate(0, -.07); s(1); g.fillStyle = on ? lin(g, -1, -1, 1, 1, '#fff0a0', '#ffc629', '#d98e00') : '#fff'; g.fill(); s(.83); g.fillStyle = lin(g, 0, -1, 0, 1, c[1], c[0]); g.fill(); g.save(); g.clip(); PLACE_ICON[i](g); g.restore(); if (on) star(g, .52, .56, .4, Math.sin(t * 2) * .15); g.restore(); }
const PLACE_ICON = [
  g => { rr(g, -.62, -.2, .5, 1.2, 0, '#ff7a5c'); rr(g, -.1, -.5, .5, 1.5, 0, '#ffd66b'); rr(g, .42, -.05, .5, 1.1, 0, '#fff'); for (const [a, b] of [[-.5, -.05], [-.3, -.05], [-.5, .25], [-.3, .25], [.02, -.35], [.2, -.35], [.02, -.05], [.2, -.05], [.02, .25], [.2, .25], [.55, .12]]) rr(g, a, b, .12, .17, .02, '#24427f'); },
  g => { for (const y of [-.3, .12, .54]) { rr(g, -.8, y, 1.6, .09, .03, '#fff'); } line(g, '#ffd22e', .12, [-.45, .5], [.2, .16]); line(g, '#ffd22e', .12, [.35, .08], [-.3, -.26]); rr(g, .36, -.5, .3, 1.04, .05, '#bfeaff'); rr(g, .4, -.14, .22, .25, .03, '#ff8a2b'); for (const [a, b, q] of [[-.45, -.43, '#2f7df0'], [-.5, 0, '#1fa866'], [.05, .42, '#8c56e0'], [0, -.43, '#ffd22e']]) { oval(g, a, b - .08, .08, .08, '#ffe3cb'); rr(g, a - .07, b, .14, .12, .04, q); } },
  g => { g.strokeStyle = '#fff'; g.lineWidth = .07; g.beginPath(); g.arc(0, -.08, .46, 0, TAU); g.stroke(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; line(g, '#fff', .04, [0, -.08], [Math.cos(a) * .46, -.08 + Math.sin(a) * .46]); oval(g, Math.cos(a) * .46, -.08 + Math.sin(a) * .46, .12, .12, ['#ffd22e', '#e5322d', '#2f7df0'][i % 3]); } line(g, '#fff', .08, [0, -.08], [-.3, .8]); line(g, '#fff', .08, [0, -.08], [.3, .8]); },
  g => { rr(g, -1, .35, 2, 1, 0, '#fff'); poly(g, '#0f7f70', [0, -.7], [.42, -.05], [-.42, -.05]); poly(g, '#0f7f70', [0, -.35], [.52, .42], [-.52, .42]); poly(g, '#fff', [0, -.7], [.2, -.38], [0, -.46], [-.2, -.38]); oval(g, -.12, .12, .07, .07, '#ff5555'); oval(g, .17, .24, .07, .07, '#ffd22e'); },
  g => { oval(g, -.2, -.25, .36, .36, '#fff3c0'); oval(g, -.03, -.33, .32, .32, '#a88ff5'); rr(g, -.7, .1, .45, 1, 0, '#2a1a6e'); rr(g, .1, -.15, .5, 1.2, 0, '#2a1a6e'); for (const [a, b] of [[-.6, .22], [-.42, .22], [.2, 0], [.4, 0], [.2, .28], [.4, .28]]) rr(g, a, b, .11, .15, .02, '#ffd22e'); },
];
function hand(g, x, y, s, down) { g.save(); g.translate(x, y); const k = s * (down ? .9 : 1); g.scale(k, k); g.rotate(-.25); if (down) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.stroke(); }
  const p = () => { g.beginPath(); g.roundRect(-9, 0, 18, 56, 9); g.roundRect(7, 30, 17, 34, 8); g.roundRect(21, 34, 16, 32, 8); g.roundRect(-9, 40, 47, 44, 16); g.roundRect(-26, 42, 34, 17, 8); }; g.lineJoin = 'round'; p(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); p(); g.fillStyle = '#fff'; g.fill(); g.restore(); }
