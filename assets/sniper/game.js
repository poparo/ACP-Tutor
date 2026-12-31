{
const cv = document.getElementById('cv'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, ease = t => t * t * (3 - 2 * t);
let W = 0, H = 0, dpr = 1, q = 1, U = 13, ins = { t: 0, r: 0, b: 0, l: 0 }, port = true, L = {}, P, E = { a: 0, b: 0 }, scene, room = 1;
// ทั้งเกมอยู่ในตัวแปรชุดนี้
let mode = 'home', paused = false, T = 0, mt = 0, place = 0, score = 0, hearts = 3, maxH = 3, run = 0, best = 0, record = false, folk = [], wants = [], evs = [], bonus = null, jailed = [], bag = [], lastEv = '', view = 0;
let wantWait = 0, evWait = 0, trickWait = 0, tricks = [], met = new Set(), flowWait = 0, heartWait = 0, pend = false, moved = false, hurt = 0, bump = 0, flies = [], parts = [], said = -9;
let aim = { x: 0, y: 0 }, goal = null, zoomed = false, z = 0, locked = null, shot = null, wait = 0, idle = 0, kick = 0, everZoom = false, everCatch = false, dragged = 0;
const ptr = new Map(); let press = {}, seen = new Set(), fullOK = true;
const store = SITE.store;
best = Math.max(0, parseInt(store.get('ps-best')) || 0); fullOK = store.get('ps-full') !== '0'; try { seen = new Set(JSON.parse(store.get('ps-won') || '[]').map(v => PLACES.findIndex(p => p.id === (typeof v === 'number' ? ['town', 'fair', 'snow', 'night'][v] : v))).filter(i => i >= 0)); } catch {}

/* ---------- จัดหน้าจอ ---------- */
function resize() {
  if (!innerWidth || !innerHeight) return; const old = P && { P, U, W, H, scene }; W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); port = H > W * 1.05; q = clamp(Math.min(W, H) / 390, .72, port ? 1.4 : 1.2);
  const c = getComputedStyle(document.getElementById('safe')); ins = { t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 };
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const top = ins.t + 10 * q, r = 23 * q, pk = Math.min(1, (W - ins.l - ins.r - 28 * q - r * 4 - 16 * q) / (238 * q)) * q;
  L = { top, r, pause: { x: ins.l + 14 * q + r, y: top + r, r }, mute: { x: W - ins.r - 14 * q - r, y: top + r, r }, full: { x: ins.l + 72 * q + r, y: top + r, r }, pk, px: W / 2 - 119 * pk,
    fire: { x: W - ins.r - 18 * q - 52 * q, y: H - ins.b - 20 * q - 52 * q, r: 52 * q }, zoom: { x: ins.l + 18 * q + 42 * q, y: H - ins.b - 24 * q - 42 * q, r: 42 * q } };
  P = port ? { x0: 8, x1: W - 8, y0: top + 166 * q, y1: H - ins.b - 132 * q } : { x0: ins.l + 112 * q, x1: W - ins.r - 134 * q, y0: top + 84 * q, y1: H - ins.b - 16 * q };
  E = port ? { a: 0, b: W } : { a: P.x0, b: P.x1 }; // ขอบที่คนเดินเข้าออก แนวนอนมีแผงกั้นอยู่ใต้ปุ่ม คนจึงไม่เดินไปอยู่ใต้ปุ่ม
  const sc = window.screen, own = Math.min(W, H), lo = sc ? Math.min(sc.width, sc.height) : 0, hi = sc ? Math.max(sc.width, sc.height) : 0, dev = sc && W >= (W > H ? hi : lo) * .85 && H >= (W > H ? lo : hi) * .7 ? Math.max(own, lo) : own; // iPad ไม่สลับ screen.width ตอนหมุนจอ เลยเทียบตามแนวหน้าต่างเอง
 
  U = clamp(Math.sqrt((P.x1 - P.x0) * (P.y1 - P.y0)) / 32, 10.5, 13) * lerp(1, CFG.bigScreen, clamp((dev - 750) / 50, 0, 1)); // จอใหญ่ = เห็นถนนกว้างขึ้น คนมากขึ้น ไม่ใช่ขยายภาพ
  L.scope = port ? { x: W / 2, y: (P.y0 + P.y1) / 2 + 6 * q, r: Math.min(W / 2 - 8, (P.y1 - P.y0) / 2 + 34 * q) } : { x: W / 2, y: H / 2, r: Math.min(H / 2 - 8, W / 2 - 120 * q) };
  L.play = port ? { x: W / 2, y: H * .7, r: 56 * q } : { x: W * .5, y: H * .56, r: 48 * q };
  const n = PLACES.length, sr = Math.min(38 * q, (W - 32) / n / 2.3); L.badges = PLACES.map((_, i) => ({ x: W / 2 + (i - (n - 1) / 2) * sr * 2.35, y: H - ins.b - 16 * q - sr, r: sr }));
  build(); room = clamp((P.x1 - P.x0) / U * scene.rows.length / 140, .9, 4); if (old && folk.length) refit(old);
}
let seed = 11;
function build() { const res = Math.min(4, Math.max(1.5, Math.sqrt(9e6 / (W * H)))); if (scene) scene.c.width = scene.c.height = 1; scene = buildScene(PLACES[place].id, W, H, P, U, res, seed); }
function refit(o) { // หมุนจอหรือเข้าเต็มจอ: ทุกคนอยู่ที่เดิมตามสัดส่วน
  const k = U / o.U, fx = x => x < o.P.x0 ? P.x0 - (o.P.x0 - x) * k : x > o.P.x1 ? P.x1 + (x - o.P.x1) * k : P.x0 + (x - o.P.x0) / (o.P.x1 - o.P.x0) * (P.x1 - P.x0), left = shuffle(scene.slots.filter(free)), O = o.scene, ln = l => { if (!scene.floors || !O.floors) return Math.min(l, scene.rows.length - 1); l = Math.min(l, O.rows.length - 1); const k = O.floorOf[l], n = scene.floors[k]; return l === O.floors[k].b ? n.b : Math.min(n.a + l - O.floors[k].a, n.b); };
  folk = folk.filter(f => { drop(f); f.s = U * (f.k || 1); if (f.slot.kind === 'lane') { if (f.via) unVia(f); f.x = fx(f.x); f.slot.lane = ln(f.slot.lane); f.y = rowY(f); f.vx *= k; return true; } const s = left.pop(); if (!s) return false; f.slot = s; f.x = s.x || 0; f.y = s.y || 0; f.s = s.s; return true; });
  aim.x = clamp(fx(aim.x), 4, W - 4); aim.y = clamp(aim.y / o.H * H, L.top + 60 * q, P.y1); goal = null; if (bonus) bonus = null; parts = []; flies = []; for (const s of stuff) { s.x = fx(s.x); s.lane = ln(s.lane); } for (const e of evs) if (e.lane != null) e.lane = ln(e.lane); for (const e of evs) for (const k of ['x', 'stop']) if (e[k]) e[k] = fx(e[k]);
}
function box(i) { // ที่ติดประกาศจับใบที่ i
  const y = L.top + L.r * 2 + 12 * q; if (port) { const w = Math.min(84 * q, (W - 44 * q) / 3); return { x: ins.l + 12 * q + i * (w + 10 * q), y, w }; }
  const m = CFG.posters(score), av = L.zoom.y - L.zoom.r - 8 * q - y, all = (av - 16 * q) / 3 / 1.3 >= 62 * q; if (m < 2 || all) { const w = Math.min(84 * q, m < 2 ? av / 1.32 : 84 * q, m > 2 ? (av - 16 * q) / 3 / 1.3 : 999); return { x: ins.l + 12 * q, y: y + i * (w * 1.3 + 8 * q), w }; }
  const w = Math.min(84 * q, (av - 8 * q) / 2 / 1.3); return i < 2 ? { x: ins.l + 12 * q, y: y + i * (w * 1.3 + 8 * q), w } : { x: W - ins.r - 12 * q - w, y, w };
}
const free = o => { if (o.kind === 'wheel') return true; for (let i = 0; i < 3; i++) { const b = box(i); if (o.x > b.x - U && o.x < b.x + b.w + U && o.y - o.s * 3 < b.y + b.w * 1.35) return false; } return !folk.some(f => f.slot === o); };

/* ---------- สุ่มประกอบคน ทุกคนสร้างสดระหว่างเล่น ---------- */
const colours = Object.keys(COL), MARKS = ['hat', 'eyes', 'beard', 'shirt', 'bag', 'hair', 'shirtKey', 'skin', 'hairCol', 'face'], sig = p => MARKS.map(k => p[k]).join() + (p.hat === 'none' ? '' : p.hatKey);
const look = p => ({ ...p, shirtCol: COL[p.shirtKey], hatCol: COL[p.hatKey] });
const dress = () => { const kid = Math.random() < .16; return look({ skin: pick(SKIN), face: pick(['round', 'round', 'long', 'wide']), hair: pick(TRAITS.hair), hairCol: pick(HAIRCOL), hat: pick(['none', 'none', ...TRAITS.hat]), hatKey: pick(colours), eyes: pick(['none', 'none', 'none', 'round', 'shades', 'patch']), beard: kid ? 'none' : pick(['none', 'none', 'none', 'tache', 'curl', 'full']), shirt: pick(TRAITS.shirt), shirtKey: pick(colours), bag: pick(['none', 'none', 'sling']), pants: pick(['#33447a', '#5a4636', '#4a5568', '#7a3f5c', '#2f6d5c', '#b06a3a']), size: kid ? rand(.7, .78) : rand(.9, 1.1), girth: kid ? 1 : rand(.86, 1.2), seed: Math.random(), mood: 'happy' }); };
const GAPS = ['hat', 'eyes', 'beard', 'shirtKey', 'hatKey', 'shirt', 'hair', 'skin'], far = (a, b) => GAPS.filter(t => a[t] !== b[t] && !(t === 'hatKey' && (a.hat === 'none' || b.hat === 'none'))).length >= 4 && !(a.hat === b.hat && a.hat !== 'none' && a.hatKey === b.hatKey);
const live = () => wants.filter(Boolean);
function fresh(over) { // คนทั่วไป: ต้องต่างจากคนในประกาศทุกใบหลายจุดเสมอ
  let p; for (let i = 0; i < 80; i++) { p = look({ ...dress(), ...(over ? over() : {}) }); if (live().every(w => far(p, w.p)) && !folk.some(f => sig(f.p) === sig(p))) break; } return p;
}
function makeCrim() { // คนร้ายในประกาศ: ต้องไม่ซ้ำใครที่เดินอยู่
  let p; for (let i = 0; i < 200; i++) { p = dress(); p.size = rand(.95, 1.08); p.hat = pick(TRAITS.hat.slice(1)); p.eyes = Math.random() < .3 ? 'mask' : pick(['round', 'shades', 'patch', 'none']); if (p.eyes === 'none' && p.beard === 'none') p.beard = pick(['tache', 'curl', 'full']); do p.hatKey = pick(colours); while (p.hatKey === p.shirtKey); p.item = pick(Object.keys(ITEMS)); p.mood = 'sneaky'; p = look(p); if (folk.every(f => far(p, f.p))) break; } return p;
}
function makeAlike(c, way) { // เหมือนคนร้ายทุกอย่าง ยกเว้นจุดเดียวที่มองเห็น
  const p = { ...c, seed: Math.random(), item: null };
  if (way === 'hatCol') p.hatKey = pick(FAR[c.hatKey].filter(k => k !== c.shirtKey).concat(FAR[c.hatKey].slice(0, 1)));
  else if (way === 'hat') p.hat = pick(TRAITS.hat.filter(h => h !== c.hat));
  else if (way === 'eyes') p.eyes = pick(TRAITS.eyes.filter(v => v !== c.eyes && !(c.eyes === 'mask' && v === 'shades') && !(c.eyes === 'shades' && v === 'mask')));
  else if (way === 'shirt') p.shirt = pick(TRAITS.shirt.filter(v => v !== c.shirt && !(c.shirtKey === 'white')) .concat(c.shirtKey === 'white' ? ['jacket'].filter(v => v !== c.shirt) : [])) || 'jacket';
  else p[way] = pick(TRAITS[way].filter(v => v !== c[way]));
  p.differs = way; return look(p);
}

/* ---------- เอาคนเข้าฉาก ---------- */
const rowY = f => scene.rows[f.slot.lane] + (f.off || 0) * U, OUT = () => U * 2.4;
const flr = l => scene.floorOf ? scene.floorOf[Math.min(l, scene.rows.length - 1)] : 0, front = l => scene.floors ? scene.floors[flr(l)].b : scene.rows.length - 1, fronts = () => scene.floors ? scene.floors.map(f => f.b) : [scene.rows.length - 1], level = (a, b) => flr(a.slot.lane) === flr(b.slot.lane);
const freeRow = () => { const n = scene.rows.map((_, i) => folk.filter(f => f.slot.kind === 'lane' && f.slot.lane === i).length + Math.random()); return n.indexOf(Math.min(...n)); };
function put(p, o = {}) { // เดินเข้ามาจากขอบจอ หรือ inside = อยู่ในฉากแล้ว
  const dir = o.dir || pick([-1, 1]), f = { p, k: p.size || 1, slot: { kind: 'lane', lane: o.lane ?? freeRow() }, off: rand(-.35, .35), s: U * (p.size || 1), x: o.inside ? rand(P.x0 + U * 3, P.x1 - U * 3) : dir > 0 ? E.a - OUT() : E.b + OUT(), vx: dir * (o.v || rand(.75, 1.7)) * U, dip: 0, born: T, delay: o.delay || 0 };
  f.y = rowY(f); Object.assign(f, o.set || {}); folk.push(f); return f;
}
function perch(p) { const s = shuffle(scene.slots.filter(free))[0]; if (!s) return null; const f = { p, k: 1, slot: s, x: s.x || 0, y: s.y || 0, s: s.s, vx: 0, dip: 0, born: T, peek: s.kind === 'win' && Math.random() < .4 ? rand(3.5, 7) : 0 }; folk.push(f); return f; }
function stroll(inside) { // คนธรรมดา 1 คน บางคนดูคล้ายโจรแต่ไม่ใช่
  if (!inside && score >= CFG.trickFrom && Math.random() < .16) {
    const k = pick(['jog', 'bread', 'bags']); if (k === 'jog') return put(fresh(() => ({ hat: 'band', shirt: 'plain', bag: 'none', beard: 'none' })), { v: rand(3.2, 4.2), set: { flow: true, leave: true, run: true, trick: k, hold: { n: 'bottle', a: 1.1 } } });
    if (k === 'bread') return put(fresh(), { v: rand(1.1, 1.7), set: { flow: true, trick: k, hold: { n: 'bread', a: 2.3 } } });
    const f = put(fresh(() => ({ bag: 'none' })), { v: rand(1, 1.5), set: { flow: true, leave: true, trick: k, hold: { n: 'bags', a: .3 } } }); if (!scene.shop.busy && Math.random() < .6) { f.x = scene.shop.door; f.slot.lane = scene.shop.lane; f.y = scene.shop.fy; f.exit = 1; } return f;
  }
  return put(fresh(), { inside, set: { flow: true } });
}
const crowd = () => Math.round(CFG.crowd(score) * room);
function addWant(inside) {
  const i = [0, 1, 2].find(i => !wants[i]), p = makeCrim(), v = CFG.speed(score), f = put(p, { inside, lane: inside ? scene.floors ? pick(fronts()) : Math.floor(scene.rows.length / 2) : undefined, v: v * rand(.9, 1.1), delay: inside ? 0 : rand(0, 1.6), set: { guilty: true, want: i } });
  const ways = shuffle([...CFG.differ(score)]); wants[i] = { f, p, left: CFG.stay(score), max: CFG.stay(score), t: 0 };
  for (let n = 0, k = CFG.alike(score); n < k; n++) { let a, tries = 0; do a = makeAlike(p, ways[(n + tries++) % ways.length]); while (tries < 40 && (folk.some(o => sig(o.p) === sig(a)) || live().some(w => w.p !== p && !far(a, w.p)))); if (sig(a) === sig(p) || folk.some(o => sig(o.p) === sig(a))) continue;
    const o = { v: v * rand(.75, 1.2), inside, delay: inside ? 0 : rand(0, 5), set: { alike: i } }; if (a.differs !== 'bag' && a.differs !== 'shirt' && Math.random() < .25) { const f = perch(a); if (f) { f.alike = i; continue; } } put(a, o); }
  return wants[i];
}
function fill() { wants = []; evs = []; stuff = []; bonus = null; folk.forEach(drop); folk = []; addWant(true); const n = crowd(); for (let i = 0; i < n; i++) stroll(true); const k = Math.min(12, Math.round(scene.slots.length * .5)); for (let i = 0; i < k; i++) perch(fresh()); }

/* ---------- เหตุการณ์ที่ไม่มีประกาศจับ ---------- */
const walker = f => f.flow && !f.via && !f.leave && !f.trick && !f.run && !(f.oops > 0) && !(f.pause > 0) && !(f.delay > 0) && f.p.size > .85;
const crookLook = () => ({ mood: 'sneaky', size: rand(.95, 1.08), ...(Math.random() < .5 - score * .03 ? { eyes: 'mask' } : {}) });
function crime(type) {
  if (scene.no?.includes(type)) return null; if (STORY[type]) return story(type);
  const e = { type, st: 'near', t: 0, left: CFG.runTime(score), n: 0 }, lo = lerp(P.x0, P.x1, .2), hi = lerp(P.x0, P.x1, .8);
  if (type === 'knife' || type === 'gold') { const c = put(fresh(crookLook), { v: type === 'gold' ? CFG.runSpeed(score) : 1.7 + score * .04 }); Object.assign(c, { guilty: true, ev: e, run: type === 'gold', mood: type === 'gold' ? 'sneaky' : 'angry', hold: type === 'gold' ? { n: pick(['gold', 'gold', 'purse']), a: 1.45 } : { n: 'knife', a: 2.25 } }); e.c = c; e.st = 'run'; e.left = type === 'gold' ? e.left * .6 : e.left + 6; Snd.play(type === 'gold' ? 'runner' : 'danger'); }
  else if (type === 'shop') { if (scene.shop.busy) return null; const c = put(fresh(() => ({ ...crookLook(), bag: 'none' })), { lane: scene.shop.lane }); Object.assign(c, { guilty: true, ev: e, x: scene.shop.door, y: scene.shop.fy, vx: 0, goods: true, run: true, mood: 'sneaky', exit: 1, going: pick([-1, 1]) }); if (Math.abs(c.x - (c.going > 0 ? P.x1 : P.x0)) < U * 9) c.going *= -1; e.c = c; e.st = 'out'; scene.shop.busy = e; Snd.play('bell'); }
  else { const vs = folk.filter(f => walker(f) && f.x > lo && f.x < hi && (f.slot.lane > 0 || scene.floors)); if (!vs.length) return null; const v = (type === 'bag' && vs.find(f => f.p.bag === 'sling')) || pick(vs); const cs = folk.filter(f => f !== v && walker(f) && f.p.size > .88 && Math.abs(f.x - v.x) > U * 4.5 && level(f, v) && Math.abs(f.slot.lane - v.slot.lane) < 2).sort((a, b) => Math.abs(a.x - v.x) - Math.abs(b.x - v.x)); const c = cs[0] || put(fresh(crookLook), { lane: v.slot.lane, dir: v.x < W / 2 ? 1 : -1 });
    if (type === 'bag') { v.p = { ...v.p, bag: 'sling' }; drop(v); } if (c.p.bag === 'sling' && type === 'bag') { c.p = { ...c.p, bag: 'none' }; drop(c); } v.flow = c.flow = false; Object.assign(v, { ev: e, vx: v.vx * .55 }); Object.assign(c, { ev: e, guilty: true, mood: type === 'hit' ? 'angry' : 'sneaky' }); e.v = v; e.c = c; }
  e.c.p = { ...e.c.p, mood: 'sneaky' }; evs.push(e); lastEv = type; return e;
}
const cry = (v, n) => { Object.assign(v, { vx: 0, mood: 'cry', bub: { n, t: 0 } }); Snd.play('help'); if (T - said > 3) { said = T; Snd.say({ goods: 'ขโมยของ', sack: 'ขโมยของ', gift: 'ซานต้าปลอม', bike: 'ขโมยจักรยาน', plush: 'ขโมยตุ๊กตา', dog: 'ขโมยหมา', case: 'กระเป๋าหาย' }[n] || 'ช่วยด้วย'); } };
const loose = (v, sec, cheer) => { if (!v || v.gone) return; v.ev = null; v.flow = true; v.leave = true; v.run = false; v.pause = sec; v.vx = (v.x < W / 2 ? -1 : 1) * rand(1, 1.5) * U; if (cheer) { v.cheer = sec; v.bub = null; v.mood = null; } };
function endCrime(e, ok) { if (e.over) return; e.over = true; const did = e.taken || e.n > 0; STORY[e.type]?.end?.(e, ok); loose(e.v, ok ? did ? 1.8 : .01 : 2.4, ok && did); loose(e.k, ok ? 1.8 : 1.6, ok); if (scene.shop.busy === e) scene.shop.busy = null; if (ok && e.taken) { const v = e.v || e.k; if (v && !v.gone) { const a = headOf(e.c); parts.push({ k: 'ret', n: e.taken, x0: a.x, y0: a.y, v, t: 0, life: 9 }); if (e.type === 'bag') { v.p = { ...v.p, bag: 'sling' }; } Snd.play('back'); } } }
function stepCrime(e, dt) {
  const c = e.c, v = e.v; e.t += dt; if (e.over || c?.net) return; const S = STORY[e.type]; if (S && e.st !== 'run' && !(e.type === 'dog' && e.st === 'near')) return S.step(e, dt); const spd = CFG.runSpeed(score) * U;
  if (e.st === 'near') { if (v.oops > 0) return; v.x += v.vx * dt; if (v.x < P.x0 + U * 3 || v.x > P.x1 - U * 3) v.vx *= -1; const dx = v.x - c.x, dy = v.y - c.y; c.vx = Math.sign(dx) * (e.type === 'hit' ? 2.3 : 2.7) * U; if (Math.abs(dx) > U * 1.95) c.x += c.vx * dt; c.y += clamp(dy, -U * 4 * dt, U * 4 * dt); if (Math.abs(dy) < U) { c.slot.lane = v.slot.lane; } c.tip = Math.abs(dx) < U * 6;
    if (Math.abs(dx) <= U * 2 && Math.abs(dy) < U * .4) { e.st = 'act'; e.t = 0; e.d = Math.sign(dx) || 1; v.vx = 0; c.vx = e.d; c.off = v.off; c.x = v.x - e.d * U * 1.95; } return; }
  if (e.st === 'act') { const len = { pick: .5, bag: 1.15, hit: 2.7 }[e.type]; c.vx = e.d * .001; c.busy = true;
    if (e.type === 'pick') { c.hold = { n: e.t > .25 ? 'wallet' : null, a: 1.5 }; if (!e.taken && e.t > .25) { e.taken = 'wallet'; Snd.play('snatch'); } }
    if (e.type === 'bag') { if (!e.taken) { e.taken = 'purse'; v.p = { ...v.p, bag: 'none' }; Snd.play('snatch'); v.mood = 'shock'; } c.hold = { n: 'purse', a: 1.5 }; const s = Math.sin(e.t * 26) * U * .16; c.wob = s; v.wob = s; }
    if (e.type === 'hit') { v.mood = 'cry'; if (e.t > e.n * .5) { e.n++; Snd.play('bonk'); if (e.n === 1) { v.bub = { n: 'bang', t: 0 }; Snd.say('ช่วยด้วย'); said = T; } } c.hold = { n: null, a: 1.35 + Math.sin(e.t * TAU * 2) * .75 }; v.wob = Math.sin(e.t * TAU * 2) * U * .2; e.puff = true; }
    if (e.t > len) { e.st = 'run'; e.puff = false; c.busy = false; c.wob = v.wob = 0; if (e.type === 'hit') { c.hold = null; v.dizzy = 4; } else c.hold = { ...c.hold, a: 1.2 }; const dir = c.x - P.x0 > P.x1 - c.x ? -1 : 1; c.vx = dir * spd * (e.type === 'hit' ? .72 : 1); c.run = true; c.tip = false; cry(v, e.type === 'hit' ? 'bang' : e.taken); Snd.play('runner'); } return; }
  if (e.st === 'out') { scene.shop.open = Math.min(1, scene.shop.open + dt * 5); if (e.t > .35) { c.y = Math.min(scene.rows[scene.shop.lane], c.y + U * 4 * dt); c.exit = clamp(1 - (e.t - .35) * 4, 0, 1); } if (e.t > .95) { e.st = 'run'; e.taken = 'goods'; c.exit = 0; c.y = rowY(c); c.vx = c.going * spd; } }
  if (e.type === 'shop' && e.t > 1.5 && !e.k) { const k = e.k = put(fresh(() => ({ hat: 'cap', shirt: 'apron', bag: 'none', eyes: 'none', size: 1 })), { lane: scene.shop.lane, v: 1 }); Object.assign(k, { ev: e, x: scene.shop.door, vx: 0, run: true, off: -.3, wave: true }); k.y = rowY(k); cry(k, 'goods'); k.mood = 'angry'; }
  if (e.k && !(e.k.oops > 0)) { const k = e.k, d = c.x - k.x; k.vx = Math.abs(d) < U * 3 ? .001 * Math.sign(d) : Math.sign(d) * spd * .86; const nx = k.x + k.vx * dt; if (nx > P.x0 + U * 1.5 && nx < P.x1 - U * 1.5) k.x = nx; }
  if (e.st === 'run') { e.left -= dt; if (!c.via) c.x += c.vx * dt; S?.run?.(e, dt); if (e.type === 'knife') for (const f of folk) if (f !== c && f.slot.kind === 'lane' && !f.guilty && Math.abs(f.x - c.x) < U * 5 && Math.abs(f.y - c.y) < U * 5) f.fear = .5;
    if (e.left > 0) { if (c.x < P.x0 + U * 1.5 && c.vx < 0 || c.x > P.x1 - U * 1.5 && c.vx > 0) c.vx *= -1; } else { c.leave = true; if (e.type === 'knife' && !c.quick) { c.quick = true; c.vx *= 1.4; } if (!c.via && off(c)) flee(c); } }
}
const off = f => (f.x < E.a - U * 1.9 && f.vx < 0 || f.x > E.b + U * 1.9 && f.vx > 0) && !(shot && shot.f === f);
function flee(f) { // คนร้ายหนีพ้นจอ: เสียหัวใจเฉพาะคนที่มีประกาศจับ
  f.gone = true; const x = f.x < W / 2 ? 0 : W, y = f.y - U * 3; parts.push({ k: 'taunt', x, y, p: f.p, life: 1.7, heart: f.want != null }); Snd.play('escape');
  if (f.want != null) { wants[f.want] = null; freeAlikes(f.want); wantWait = CFG.nextPoster + 1; lose(); } else endCrime(f.ev, false);
}
const freeAlikes = i => { for (const f of folk) if (f.alike === i) { f.alike = null; if (f.slot.kind === 'lane') { f.flow = true; f.leave = true; } } };
function lose() { if (!CFG.hearts) return; hearts--; hurt = 1; flies.push({ k: 'lost', x: heartAt(hearts).x, y: heartAt(hearts).y, t: 0, d: 1.1 }); if (hearts <= 0) finish(); }
function finish() { SITE.over(score); record = score > best; if (record) { best = score; store.set('ps-best', String(best)); } go('over'); zoomed = false; Snd.music(null); Snd.play('over'); Snd.say(score ? `จับได้ ${score} คน เก่งมาก` : 'ลองใหม่นะ'); }

/* ==================== เหตุการณ์ 12 แบบ ==================== */
// เหตุการณ์ 12 แบบ: โจรไม่มีประกาศจับ 6 แบบ และคนดีที่ดูเหมือนโจร 6 แบบ
// แต่ละแบบ: start = จัดฉาก คืนค่า false ถ้ายังทำไม่ได้  step = เดินเรื่อง  run = ระหว่างโจรหนี  end = จบแล้ว
let stuff = []; // ของที่วางอยู่ในฉาก เช่น จักรยาน แผง ม้านั่ง หมา รถเมล์
const thing = o => { const s = { off: 0, age: 0, ...o }; s.y = stuffY(s); stuff.push(s); return s; };
const stuffY = s => scene.rows[Math.min(s.lane, scene.rows.length - 1)] + s.off * U;
function stuffStep(dt) { for (const s of stuff) { s.age += dt; s.y = stuffY(s); s.step?.(dt, s); if (s.ttl != null) s.ttl -= dt; } stuff = stuff.filter(s => !(s.ttl <= -.4)); }
function stuffDraw(s) { const k = s.solid ? 1 : clamp(s.age * 5, 0, 1), o = s.ttl < 0 ? 1 + s.ttl / .4 : 1; if (o <= 0) return; g.save(); g.globalAlpha = Math.min(k, o); g.translate(s.x, s.y); g.scale(U, U); s.draw(g, s); g.restore(); }

/* ---------- ตัวช่วยเดินเรื่อง ---------- */
const actor = (f, e, o) => Object.assign(f, { ev: e, flow: false, leave: false, vx: 0 }, o);
const still = (e, p, x, lane, off, o) => { const f = put(p, { lane, inside: true }); actor(f, e, { x, off, appear: true, ...o }); f.y = rowY(f); return f; };
const reach = (f, x, v, dt) => { const d = x - f.x; if (Math.abs(d) <= v * U * dt * 1.1) { f.x = x; f.vx = 0; return true; } f.vx = Math.sign(d) * v * U; f.x += f.vx * dt; return false; };
const align = (f, lane, off, dt) => { lane = Math.min(lane, scene.rows.length - 1); const y = scene.rows[lane] + off * U, d = y - f.y; f.y += clamp(d, -U * 4 * dt, U * 4 * dt); if (Math.abs(d) < U * .15) { f.slot.lane = lane; f.off = off; f.y = y; return true; } return false; };
const walkTo = (f, x, lane, off, v, dt) => { const a = align(f, lane, off, dt); return reach(f, x, v, dt) && a; };
function spot(w, tall = 4.6) { // ที่ว่างแถวหน้าสุด คนอื่นจะได้ไม่บัง ไม่ทับของในฉากและไม่อยู่ใต้ประกาศจับ
  const n = scene.rows.length, fl = scene.floors, tops = fl && shuffle(fl.filter(f => f.by - f.top > tall - .4)); for (let i = 0; i < 40; i++) { const lane = fl ? i < 30 && tops.length ? tops[i % tops.length].b : n - 1 : i < 24 ? n - 1 : n - 2, off = .42, x = rand(P.x0 + U * (w + 2.5), P.x1 - U * (w + 2.5)), y = scene.rows[lane]; if (!(x > P.x0) || P.x1 - P.x0 < U * (w * 2 + 5)) return null;
    if (scene.props.some(p => !p.back && Math.abs(p.x - x) < U * (w + 2) && Math.abs(p.y - y) < U * 2.6) || scene.block?.some(b => Math.abs(b.x - x) < U * (w + .6) + b.w && Math.abs(b.y - y) < U * 2.6) || stuff.some(s => Math.abs(s.x - x) < U * (w + 4) && Math.abs(s.y - y) < U * 3.2)) continue;
    if ([0, 1, 2].some(i => { const b = box(i); return x + U * w > b.x && x - U * w < b.x + b.w && y - U * tall < b.y + b.w * 1.36; })) continue; return { x, lane, off }; } return null;
}
function thief(e, x, lane) { // เลือกคนที่เดินอยู่แล้ว หรือให้เดินเข้ามาใหม่
  const c = folk.filter(f => walker(f) && f.p.size > .88 && Math.abs(f.x - x) > U * 5 && Math.abs(f.x - x) < U * 22 && flr(f.slot.lane) === flr(lane) && Math.abs(f.slot.lane - lane) < 2).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] || put(fresh(crookLook), { lane, dir: x < W / 2 ? 1 : -1 });
  c.p = { ...c.p, mood: 'sneaky' }; actor(c, e, { guilty: true, mood: 'sneaky' }); return e.c = c;
}
const witness = (x, lane) => { const v = folk.filter(f => walker(f) && Math.abs(f.x - x) > U * 2.5 && flr(f.slot.lane) === flr(lane) && f.x > P.x0 + U * 2 && f.x < P.x1 - U * 2).sort((a, b) => Math.abs(a.x - x) + Math.abs(a.slot.lane - lane) * U * 2 - Math.abs(b.x - x) - Math.abs(b.slot.lane - lane) * U * 2)[0]; return v || null; };
function away(e, k, quiet) { // โจรเริ่มหนี
  const c = e.c, d = c.x - P.x0 > P.x1 - c.x ? -1 : 1; e.st = 'run'; e.t = 0; c.busy = false; c.wob = 0; c.vx = d * CFG.runSpeed(score) * U * k; c.run = !quiet; if (!quiet) Snd.play('runner');
}
const upset = (e, v, n) => { if (!v) return; if (!v.ev) actor(v, e); e.v = v; cry(v, n); };
const tidy = f => { for (const k of ['hold', 'wave', 'face', 'arms', 'lift', 'sit', 'ride', 'appear', 'stoop', 'busy', 'back', 'wob']) delete f[k]; };
const free1 = (f, sec = .01, cheer) => { if (!f || f.gone || f.net) return; const y = f.y; tidy(f); f.mood = null; loose(f, sec, cheer); f.y = y; f.off = clamp((y - scene.rows[f.slot.lane]) / U, -1, 1); };
const toss = (n, a, b, o = {}) => parts.push({ k: 'ret', n, x0: a.x, y0: a.y, x1: b.x, y1: b.y, v: o.v, t: 0, life: 9, q: o.q || .9 });
const chest = f => ({ x: f.x, y: f.y - f.s * 1.8 });
const fin = (e, ...who) => { e.over = true; for (const f of who) free1(f); };
const NICE = { bag: 'none', eyes: 'none' };

/* ---------- ของที่วาดในฉาก ---------- */
const DRAW = {
  parked(g, s) { oval(g, 0, .04, 2.3, .16, '#0f1a3330'); rr(g, -.12, -2.3, .24, 2.3, .1, '#5b6796'); oval(g, 0, -2.35, .2, .2, '#8794b5'); bike(g, 0); if (!s.cut) { g.strokeStyle = '#2a2140'; g.lineWidth = .2; g.beginPath(); g.ellipse(-.05, -1.25, .5, .3, .2, 0, TAU); g.stroke(); rr(g, -.3, -1.15, .5, .42, .1, '#ffd22e'); } },
  post(g) { oval(g, 0, .04, .7, .12, '#0f1a3330'); rr(g, -.12, -2.3, .24, 2.3, .1, '#5b6796'); oval(g, 0, -2.35, .2, .2, '#8794b5'); line(g, '#2a2140', .16, [-.5, -.1], [-.2, -.25], [.1, -.05], [.45, -.2]); },
  stall(g, s) { oval(g, 0, .05, 3.4, .22, '#0f1a3340'); for (const x of [-2.75, 2.55]) rr(g, x, -5.6, .22, 5.6, .08, '#fff3cf'); rr(g, -3, -1.55, 6, 1.55, .15, '#8c56e0'); rr(g, -3.15, -1.75, 6.3, .38, .15, '#fff3cf'); for (const x of [-2, 0, 2]) star(g, x, -.75, .34); for (let i = 0; i < 7; i++) rr(g, -3.3 + i * .95, -6.1, .96, 1.15, [.1, .1, .4, .4], i % 2 ? '#fff' : '#ff6fae'); for (const [x, c] of [[-2.1, '#ffc629'], [-1.45, '#54c6ff']]) { oval(g, x, -2.2, .3, .34, c); oval(g, x - .22, -2.55, .13, .13, c); oval(g, x + .22, -2.55, .13, .13, c); oval(g, x - .1, -2.25, .04, .05, INK); oval(g, x + .1, -2.25, .04, .05, INK); } if (!s.taken) { g.save(); g.translate(1.7, -2.85); g.scale(1.1, 1.1); plush(g); g.restore(); } },
  sheets(g, s) { const h = s.h; for (let i = 0, n = Math.max(1, Math.round(h / 1.1)); i < n; i++) { const a = -h + i * h / n, b = -h + (i + 1) * h / n; line(g, i % 2 ? '#ff8fbd' : '#fff', .34, [Math.sin(i + s.age * 5) * .06, a], [Math.sin(i + 1 + s.age * 5) * .06, b - .12]); oval(g, Math.sin(i + 1 + s.age * 5) * .06, b, .24, .18, '#ffd22e'); } },
  leash(g, s) { const h = s.who, d = s.dir; g.save(); g.scale(d, 1); oval(g, 0, .04, 1.2, .14, '#0f1a3330'); const hx = (h.x - s.x) * d / U + .75, hy = (h.y - s.y) / U - 1.55; if (!s.home) line(g, '#e5322d', .13, [.75, -1.15], s.drag ? [hx, hy] : [hx * .6, -.6, hx, hy]); dog(g, s.age, s.drag ? 'drag' : s.moving ? 'walk' : 'sit'); if (s.drag) for (let i = 0; i < 3; i++) { const k = (s.age * 2.2 + i / 3) % 1; oval(g, .5 - k * 2, -.1 - k * .5, .16 + k * .22, .14 + k * .2, `rgba(255,255,255,${.8 - k * .8})`); } g.restore(); },
  pile(g, s) { oval(g, 0, .05, 2.4, .2, '#0f1a3340'); rr(g, -.2, -.6, .4, .6, .05, '#8a5226'); for (const [y, w] of [[-.4, 1.45], [-1.45, 1.15], [-2.4, .8]]) poly(g, y === -1.45 ? '#1fa866' : '#17885a', [-w, y], [0, y - 1.6], [w, y], [0, y + .3, -w, y]); star(g, 0, -4, .36); for (const [x, y, c] of [[-.6, -.75, '#ff5a4a'], [.5, -1, '#ffd22e'], [-.2, -1.9, '#54c6ff'], [.3, -2.7, '#ff8fbd']]) oval(g, x, y, .15, .15, c); [[-1.5, '#2f7df0'], [1.5, '#ff6fae'], [-.85, '#8c56e0'], [.8, '#ff8a2b']].slice(0, s.n).forEach(([x, c], i) => { g.save(); g.translate(x, i > 1 ? -.35 : -.62); g.scale(i > 1 ? .75 : 1.05, i > 1 ? .75 : 1.05); HELD.gift(g, c); g.restore(); }); },
  benchBack(g) { oval(g, 0, .05, 2.6, .2, '#0f1a3340'); for (const x of [-2, 1.75]) rr(g, x, -2.2, .25, 2.2, .05, '#3a4a6b'); for (const y of [-2.25, -1.75]) rr(g, -2.4, y, 4.8, .36, .1, '#c9803f'); rr(g, -2.4, -1.08, 4.8, .34, .1, '#e39a55'); },
  bag(g) { oval(g, 0, .02, .95, .12, '#0f1a3340'); g.translate(0, -1.3); HELD.case(g); },
  wallet(g, s) { oval(g, 0, .02, .7, .1, '#0f1a3340'); const k = 1 + Math.sin(s.age * 8) * .08; g.translate(0, -.25); g.scale(k, k); HELD.wallet(g); },
  board(g, s) { oval(g, 0, .05, 2.7, .22, '#0f1a3340'); rr(g, -2.4, -1.5, 4.8, 1.5, .12, '#e5322d'); rr(g, -2.4, -1, 4.8, .28, 0, '#fff'); rr(g, -2.6, -1.72, 5.2, .36, .12, '#fff3dc'); rr(g, -.5, -1.84, 2, .16, .05, '#c98b52'); for (let i = 0; i < 4; i++) oval(g, -.25 + i * .28, -1.93, .1, .17, '#ff8a2b'); poly(g, '#ff8a2b', [.9, -2.08], [1.65, -1.95], [.9, -1.82]); oval(g, 2.05, -2.05, .38, .34, '#1fa866'); oval(g, 1.95, -2.12, .2, .18, '#7be0a0'); rr(g, -2.2, -2.4, 1.1, .72, .12, '#5b6796'); rr(g, -2.35, -2.5, 1.4, .2, .1, '#8794b5'); for (let i = 0; i < 2; i++) { const k = (s.age * .7 + i / 2) % 1; oval(g, -1.65 + Math.sin(k * 6 + i) * .15, -2.7 - k * 1.3, .16 + k * .22, .16 + k * .2, `rgba(255,255,255,${.75 - k * .75})`); } },
  bus(g, s) { g.scale(s.dir, 1); const b = s.moving ? Math.sin(s.age * 26) * .04 : 0; oval(g, 0, .05, 4.4, .26, '#0f1a3355'); g.translate(0, b); rr(g, -4.2, -4.1, 8.4, 3.6, [.6, 1, .3, .3], '#ff8a2b'); rr(g, -4.2, -1.7, 8.4, .5, 0, '#fff3dc'); rr(g, -4, -4.25, 7.6, .4, .2, '#fff3dc'); for (let i = 0; i < 3; i++) { rr(g, -3.85 + i * 1.65, -3.6, 1.45, 1.35, .2, '#bdeaff'); oval(g, -3.1 + i * 1.65, -2.75, .38, .42, SKIN[(i * 2 + 1) % 6]); oval(g, -3.1 + i * 1.65, -3.05, .4, .22, HAIRCOL[i]); } rr(g, 1.2, -3.6, 1.25, 3, .12, s.open ? '#3a2a50' : '#8fd4f2'); if (!s.open) rr(g, 1.78, -3.6, .1, 3, 0, '#e06a10'); poly(g, '#bdeaff', [2.7, -3.6], [3.5, -3.6, 4, -3.3], [4.05, -2.2], [2.7, -2.2]); oval(g, 3.3, -2.7, .36, .4, SKIN[1]); rr(g, 2.92, -3.2, .76, .26, .1, '#223a86'); oval(g, 4.05, -1.4, .18, .26, '#fff3b0'); for (const x of [-2.6, 2.95]) { oval(g, x, -.55, .72, .72, '#222a44'); oval(g, x, -.55, .34, .34, '#cdd6ea'); } },
};

/* ---------- เรื่องทั้ง 12 ---------- */
const santaLook = o => ({ hat: 'santa', hatKey: 'red', shirt: 'santa', shirtKey: 'red', beard: 'full', hair: 'short', hairCol: '#f4f6fb', pants: '#c21f2d', bag: 'none', eyes: 'none', size: 1.06, girth: 1.22, face: 'round', ...o });
const STORY = {
  /* 1. ตัดโซ่ ขี่จักรยานหนี */
  bike: {
    start(e) { const s = spot(2.6); if (!s) return false; e.th = thing({ ...s, draw: DRAW.parked }); const c = thief(e, s.x, s.lane); c.hold = { n: 'cutter', a: 1.25 }; return true; },
    step(e, dt) { const c = e.c, s = e.th; if (e.st === 'near') { const d = e.d ||= Math.sign(s.x - c.x) || 1; if (walkTo(c, s.x - d * U * 2.1, s.lane, s.off + .1, 2.9, dt)) { e.st = 'act'; e.t = 0; c.face = d; c.busy = true; } return; }
      c.hold.a = 1.3 + Math.sin(e.t * 15) * .16; if (e.t > (e.n2 || 0) * .42) { e.n2 = (e.n2 || 0) + 1; Snd.play('chop'); parts.push({ k: 'dot', x: s.x, y: s.y - U * 1.2, vx: rand(-5, 5) * U, vy: -8 * U, r: U * .16, c: '#ffd22e', life: .4 }); }
      if (e.t > 1.7) { s.draw = DRAW.post; e.taken = 'bike'; Snd.play('clang'); Object.assign(c, { ride: true, lift: 1, hold: null, arms: { f: 1.1, b: 1.05 }, x: s.x }); away(e, 1.12); c.run = false; upset(e, witness(s.x, s.lane), 'bike'); } },
    end(e, ok) { e.th.ttl = 2; if (ok) { const c = e.c; if (c.ride) { thing({ lane: c.slot.lane, off: c.off || 0, x: c.x + U * 1.5, solid: true, ttl: 2.5, draw: g => { oval(g, 0, .04, 2.3, .16, '#0f1a3330'); g.rotate(-.06); bike(g, 0); } }); c.ride = false; c.lift = 0; } } },
  },
  /* 2. ฉกตุ๊กตาจากแผง คนขายโบกมือโวยวาย */
  plush: {
    start(e) { const s = spot(3.4, 6.4); if (!s) return false; e.th = thing({ ...s, draw: DRAW.stall }); e.k2 = still(e, fresh(() => ({ ...NICE, hat: 'cap', shirt: 'apron', size: 1 })), s.x - U * .55, s.lane, s.off - .25); thief(e, s.x, s.lane); return true; },
    step(e, dt) { const c = e.c, s = e.th; if (e.st === 'near') { const d = e.d ||= Math.sign(c.x - s.x) || 1; if (walkTo(c, s.x + U * 2.9, s.lane, s.off + .15, 2.7, dt)) { e.st = 'act'; e.t = 0; c.face = -1; c.busy = true; } return; }
      c.arms = { f: 1.7, b: 1.5 }; if (e.t > .55) { s.taken = true; e.taken = 'plush'; c.arms = null; c.goods = 'plush'; Snd.play('snatch'); away(e, .95); const k = e.k2; upset(e, k, 'plush'); k.mood = 'angry'; k.flail = true; } },
    end(e, ok) { e.th.ttl = 2; if (e.v !== e.k2) free1(e.k2); else e.k2.flail = false; if (ok) { e.th.taken = false; } },
  },
  /* 3. แบกถุงปีนออกจากหน้าต่าง */
  climb: {
    start(e) { const top = scene.gy - U * 17, w = shuffle(scene.slots.filter(o => o.kind === 'win' && o.x > P.x0 + U * 3 && o.x < P.x1 - U * 3 && o.y > top && free(o))).sort((a, b) => (b.y < scene.gy - U * 3) - (a.y < scene.gy - U * 3))[0]; if (!w) return false;
      const p = fresh(crookLook), c = { p, k: 1, slot: w, x: w.x, y: w.y, s: w.s, vx: 0, dip: 0, born: T }; actor(c, e, { guilty: true, mood: 'sneaky', back: { n: 'sack', k: 1.15 } }); folk.push(c); e.c = c; e.w = w; Snd.play('chop'); return true; },
    step(e, dt) { const c = e.c; if (e.st === 'near') { if (e.t < 1.5) return; const sill = c.slot.y - U * 1.62; e.st = 'act'; e.t = 0; Object.assign(c, { slot: { kind: 'lane', lane: 0 }, k: 1, s: U * c.p.size, y: sill + U * .7, off: 0, climb: true, clip: null }); if (scene.gy - sill > U * 3) { const h = (scene.gy - sill) / U; e.th = thing({ lane: 0, off: (scene.gy - scene.rows[0]) / U, x: c.x, h, z: 0, draw: DRAW.sheets }); } e.taken = 'sack'; return; }
      const y = rowY(c); c.vx = .001; c.y = Math.min(y, c.y + U * 3.4 * dt); const s = Math.sin(e.t * 9); c.arms = { f: 2.7 + s * .3, b: 2.7 - s * .3 }; if (c.y >= y) { c.climb = false; c.arms = null; away(e, .9); upset(e, witness(c.x, 0), 'sack'); } },
    end(e, ok) { if (e.th) e.th.ttl = .6; },
  },
  /* 4. จูงหมาคนอื่น หมาขืนตัวไม่ยอมไป */
  dog: {
    start(e) { const dir = pick([-1, 1]), v = put(fresh(() => ({ bag: 'none', size: 1 })), { lane: pick(fronts()), dir }); actor(v, e, { vx: dir * 2.3 * U, off: .42 }); v.y = rowY(v); e.v = v; e.st = 'come'; e.th = thing({ lane: v.slot.lane, off: v.off, x: v.x - dir * U * 2.4, dir, who: v, solid: true, draw: DRAW.leash, step(dt, s) { const h = s.who; if (h.gone) { s.ttl ??= 0; return; } const d = Math.sign(h.vx) || s.dir, tx = h.x - d * U * 2.4, dx = tx - s.x; s.dir = s.home || Math.abs(dx) < U * .3 ? d : Math.sign(dx); s.moving = Math.abs(h.vx) > U * .3 || Math.abs(dx) > U * .3; s.x += clamp(dx, -U * 8 * dt, U * 8 * dt); const y = (h.y - scene.rows[s.lane]) / U + .12; s.off += clamp(y - s.off, -5 * dt, 5 * dt); if (s.home && Math.abs(dx) < U * .5) s.home = false; } }); return true; },
    step(e, dt) { const v = e.v, c = e.c; if (e.st === 'come') { if (v.oops > 0) return; v.x += v.vx * dt; if (e.t > 1.6 && v.x > P.x0 + U * 7 && v.x < P.x1 - U * 7) { v.vx *= .6; thief(e, v.x, v.slot.lane); e.st = 'near'; } return; }
      c.vx = e.d * .001; if (!e.taken && e.t > .4) { e.taken = 'dog'; e.th.who = c; e.th.drag = true; Snd.play('bark'); } c.arms = { f: 1.4, b: .3 }; if (e.t > .9) { c.arms = { f: .3, b: -1.1 }; away(e, .6); c.run = true; e.v0 = c.vx; upset(e, v, 'dog'); } },
    run(e, dt) { const c = e.c; e.bark = (e.bark || 0) - dt; if (e.bark <= 0) { e.bark = 1.8; Snd.play('bark'); } c.x += c.vx * dt * (-.18 + Math.sin(T * 8) * .4); },
    end(e, ok) { const s = e.th; if (ok) { s.drag = false; s.home = true; s.who = e.v; if (e.taken) Snd.play('bark'); e.taken = null; e.n = 1; } else if (e.taken) s.ttl = 0; },
  },
  /* 5. ซานต้าปลอม: หยิบของใส่ถุง แทนที่จะแจก (มีซานต้าตัวจริงแจกของอยู่ใกล้ๆ) */
  santa: {
    start(e) { const s = spot(2.8); if (!s) return false; e.th = thing({ ...s, n: 4, draw: DRAW.pile }); const d = s.x < W / 2 ? 1 : -1, c = put(fresh(() => ({ ...santaLook(), mood: 'sneaky' })), { lane: s.lane, dir: d }), k = put(fresh(() => ({ ...santaLook({ skin: pick(SKIN), girth: 1.2, size: 1.05 }) })), { dir: -d }); e.c = actor(c, e, { guilty: true, mood: 'sneaky', back: { n: 'redsack', k: .75 } }); e.r = actor(k, e, { vx: -d * 1.5 * U, back: { n: 'redsack', k: 1.35 } }); e.d = d; return true; },
    real(e, dt) { const k = e.r; if (!k || k.gone || k.oops > 0) return; if (e.gv > 0) { if ((e.gv -= dt) <= 0) { k.arms = null; k.vx = e.rv; } return; } if (k.x < P.x0 + U * 2 && k.vx < 0 || k.x > P.x1 - U * 2 && k.vx > 0) k.vx *= -1; k.x += k.vx * dt; e.gw = (e.gw ?? 1.2) - dt; if (e.gw > 0 || k.x < P.x0 + U || k.x > P.x1 - U) return; const f = folk.find(f => walker(f) && Math.abs(f.x - k.x) < U * 6 && Math.abs(f.y - k.y) < U * 4); if (!f) return; e.gw = 1.4; e.gv = 1; e.rv = k.vx; k.vx = Math.sign(f.x - k.x) * .001; k.arms = { f: 1.5, b: .2 }; f.pause = 1.5; f.cheer = 1.5; toss('gift', chest(k), chest(f), { v: f, q: 1 }); Snd.play('item'); },
    step(e, dt) { this.real(e, dt); const c = e.c, s = e.th; if (e.st === 'near') { if (walkTo(c, s.x - e.d * U * 2.9, s.lane, s.off + .1, 2.3, dt)) { e.st = 'act'; e.t = 0; c.face = e.d; c.busy = true; } return; }
      c.arms = { f: 1.2 + Math.sin(e.t * 7) * .5, b: .2 }; const n = Math.min(4, Math.floor(e.t / .75)); if (4 - n < s.n) { s.n = 4 - n; toss('gift', { x: s.x + (n % 2 ? 1 : -1) * U, y: s.y - U * .6 }, { x: c.x - e.d * U, y: c.y - U * 2.4 }, { q: 1 }); c.back = { n: 'redsack', k: .75 + n * .2 }; e.taken = 'gift'; Snd.play('snatch'); }
      if (e.t > 3.6) { c.arms = null; away(e, .5, true); e.left += 2; upset(e, witness(s.x, s.lane), 'gift'); } },
    run(e, dt) { this.real(e, dt); },
    end(e, ok) { e.th.ttl = 1.5; if (ok) e.th.n = 4; free1(e.r); },
  },
  /* 6. วางกระเป๋าหน้าตาเหมือนกัน แล้วหยิบใบของเขาไป */
  swap: {
    start(e) { const s = spot(4.6); if (!s) return false; const d = e.d = pick([-1, 1]); e.th = thing({ ...s, x: s.x - d * U * 1.6, draw: DRAW.benchBack }); e.v = still(e, fresh(() => ({ bag: 'none', size: 1 })), e.th.x, s.lane, s.off + .06, { sit: true, face: -d }); e.a = thing({ ...s, x: e.th.x + d * U * 3.35, off: s.off + .1, draw: DRAW.bag }); const c = thief(e, e.a.x + d * U * 9, s.lane); if (c.p.bag !== 'none') { c.p = { ...c.p, bag: 'none' }; drop(c); } c.hold = { n: 'case', a: .16 }; return true; },
    step(e, dt) { const c = e.c, d = e.d; if (e.st === 'near') { if (walkTo(c, e.a.x + d * U * 2.6, e.a.lane, e.a.off - .05, 2.4, dt)) { e.st = 'act'; e.t = 0; c.face = -d; c.busy = true; } return; }
      if (e.t > .5 && !e.b) { c.hold = null; c.arms = { f: .5, b: .1 }; e.b = thing({ lane: e.a.lane, off: e.a.off + .06, x: e.a.x + d * U * 1.7 - d * U * .1, solid: true, draw: DRAW.bag }); Snd.play('tap'); }
      if (e.t > 1.1) c.arms = { f: 1.2, b: .2 }; if (e.t > 1.5 && !e.taken) { e.taken = 'case'; e.a.ttl = -.4; c.arms = null; c.hold = { n: 'case', a: .16 }; Snd.play('snatch'); } if (e.t > 1.9) { away(e, .5, true); c.vx = d * Math.abs(c.vx); } },
    run(e) { if (!e.cried && e.t > 1.3) { e.cried = true; cry(e.v, 'case'); } },
    end(e, ok) { const v = e.v; for (const s of [e.th, e.b, e.taken ? null : e.a]) if (s) s.ttl = 1.6; if (v && !v.gone) { v.sit = false; } },
  },
  /* 7. คนวิ่งไล่รถเมล์ */
  bus: {
    start(e) { const n = scene.rows.length, lane = Math.floor(n / 2), d = e.d = pick([-1, 1]); if (stuff.some(s => s.lane === lane)) return false; const x = d > 0 ? E.a - U * 6 : E.b + U * 6; e.stop = lerp(P.x0, P.x1, d > 0 ? .6 : .4); e.th = thing({ lane, off: .1, x, dir: d, solid: true, moving: true, draw: DRAW.bus }); e.a = actor(put(fresh(), { lane, dir: d }), e, { off: .5, x: x - d * U * 9, run: true, hold: { n: null, a: 2.5 }, vx: d * U * 4 }); e.a.y = rowY(e.a); Snd.play('horn'); return true; },
    step(e, dt) { const a = e.a, s = e.th, d = e.d; if (a.oops > 0) return; a.hold && (a.hold.a = 2.5 + Math.sin(T * 13) * .35); if (e.st === 'near') { const left = (e.stop - s.x) * d; s.x += d * U * dt * clamp(left / U * 1.2, .5, 3.9); if (left < U * .1) { s.moving = false; s.open = true; } if (s.open && !e.rang) { e.rang = true; Snd.play('horn'); }
        const tx = s.x + d * U * (s.open ? 1.8 : -5.4); if (reach(a, tx, s.open ? 4.4 : Math.min(4.2, Math.abs(tx - a.x) / U * 1.5 + .4), dt) && s.open) { e.st = 'in'; e.t = 0; a.mood = 'laugh'; a.vx = d * .001; a.hold = null; } else a.vx = d * Math.max(U * 1.6, Math.abs(a.vx)); return; }
      if (!a.gone) { a.exit = clamp(e.t * 1.6, 0, 1); a.y = rowY(a) - U * .5 * a.exit; if (e.t > .8) a.gone = true; return; } s.open = false; s.moving = true; s.x += d * U * dt * Math.min(5, e.t * 3); if (s.x < -U * 6 || s.x > W + U * 6) { s.ttl = -.4; e.over = true; } },
  },
  /* 8. พ่อครัวยืนหั่นของ */
  chef: {
    start(e) { const s = spot(3); if (!s) return false; e.th = thing({ ...s, draw: DRAW.board }); e.a = still(e, fresh(() => ({ ...NICE, hat: 'chef', hatKey: 'white', shirt: 'apron', shirtKey: 'blue', size: 1 })), s.x - U * .3, s.lane, s.off - .2, { hold: { n: 'knife', a: 1.2 }, face: 1 }); e.len = rand(9, 12); return true; },
    step(e) { const a = e.a; if (a.oops > 0) return; const k = Math.abs(Math.sin(e.t * 6)); a.hold.a = 1.05 + k * .75; if (k < .2 && !e.cut) { e.cut = true; if (Math.random() < .5) Snd.play('chop'); } if (k > .5) e.cut = false; if (e.t > e.len) { e.th.ttl = .2; fin(e, a); } },
  },
  /* 9. ยามส่องไฟฉาย เฉพาะฉากกลางคืน */
  guard: {
    start(e) { if (PLACES[place].id !== 'night') return false; const a = e.a = put(fresh(() => ({ ...NICE, hat: 'guard', hatKey: 'green', shirt: 'guard', shirtKey: 'green', size: 1.05 })), { v: 1.5, lane: scene.rows.length - 1 }); actor(a, e, { vx: 0, off: .42, hold: { n: 'torch', a: 1.3 }, stoop: true }); a.y = rowY(a); a.vx = e.v0 = (a.x < W / 2 ? 1 : -1) * U * 1.6; e.len = rand(11, 15); return true; },
    step(e, dt) { const a = e.a; if (a.oops > 0) return; a.hold.a = 1.3 + Math.sin(e.t * 1.7) * .3; const k = e.t % 4; if (k > 2.7 && e.t > 3) { a.vx = Math.sign(e.v0) * .001; return; } a.vx = e.v0; a.x += a.vx * dt; if (a.x < P.x0 + U * 2 && e.v0 < 0 || a.x > P.x1 - U * 2 && e.v0 > 0) e.v0 *= -1; if (e.t > e.len) fin(e, a); },
  },
  /* 10. เพื่อนเจอกัน พุ่งเข้าหาแล้วกอด */
  hug: {
    start(e) { const w = folk.filter(f => walker(f) && f.p.size > .88 && f.x > P.x0 + U * 2 && f.x < P.x1 - U * 2); for (const a of shuffle(w).sort((p, q) => q.slot.lane - p.slot.lane)) for (const b of w) { const d = b.x - a.x, m = (a.x + b.x) / 2; if (d > U * 7 && d < U * 18 && level(a, b) && a.slot.lane + b.slot.lane >= front(a.slot.lane) * 2 - 3) { const n = front(a.slot.lane); e.lane = n; actor(a, e, { mood: 'laugh', arms: { f: 1.9, b: 1.7 } }); actor(b, e, { mood: 'laugh', arms: { f: 1.9, b: 1.7 } }); e.a = a; e.b = b; e.x = m; return true; } } return false; },
    step(e, dt) { const { a, b } = e; if (a.oops > 0 || b.oops > 0) return; if (e.st === 'near') { const p = walkTo(a, e.x - U * .78, e.lane, .4, 3, dt), q = walkTo(b, e.x + U * .78, e.lane, .46, 3, dt); if (p) a.face = 1; if (q) b.face = -1; if (p && q) { e.st = 'hug'; e.t = 0; a.vx = .001; b.vx = -.001; a.arms = { f: 1.45, b: 1.2 }; b.arms = { f: 1.3, b: 1.1 }; Snd.play('item'); } return; }
      const w = Math.sin(e.t * 7) * U * .14; a.wob = b.wob = w; if (e.t > (e.n2 || 0) * .45) { e.n2 = (e.n2 || 0) + 1; parts.push({ k: 'love', x: e.x + rand(-1, 1) * U, y: a.y - U * 4.2, vx: rand(-2, 2) * U, vy: -U * 11, r: U * rand(.4, .65), life: .95 }); } if (e.t > 2.4) { fin(e, a, b); b.vx = Math.sign(a.vx) * Math.abs(b.vx); } },
  },
  /* 11. พนักงานวิ่งเอาของที่ลืมมาคืน ลูกค้าหยุดรอ */
  bring: {
    start(e) { const sh = scene.shop; if (sh.busy) return false; sh.busy = e; e.d = P.x1 - sh.door > sh.door - P.x0 ? 1 : -1; e.b = put(fresh(() => ({ bag: 'none', size: 1 })), { lane: sh.lane }); actor(e.b, e, { x: sh.door, y: sh.fy, exit: 1 }); return true; },
    step(e, dt) { const sh = scene.shop, b = e.b, a = e.a, d = e.d; const out = f => { f.exit = Math.max(0, f.exit - dt * 2.5); f.y = Math.min(rowY(f), f.y + U * 3 * dt); return f.y >= rowY(f); }; if (b.oops > 0 || a?.oops > 0) return;
      const far = Math.min(U * 9, Math.abs((d > 0 ? P.x1 - U * 2.5 : P.x0 + U * 2.5) - sh.door)); const n = front(sh.lane); if (!e.wait && (e.out ||= out(b))) walkTo(b, sh.door + d * far, n, .42, 2.3, dt);
      if (!a && Math.abs(b.x - sh.door) > far * .55) { e.a = put(fresh(() => ({ ...NICE, hat: 'cap', shirt: 'apron', size: 1 })), { lane: sh.lane }); actor(e.a, e, { x: sh.door, y: sh.fy, exit: 1, hold: { n: 'bags', a: 2.5 }, mood: 'laugh' }); sh.open = 1; Snd.play('bell'); return; }
      if (a && (e.out2 ||= out(a))) { a.run = true; a.hold.a = 2.5 + Math.sin(T * 12) * .18; if (!e.wait) { e.wait = true; b.vx = -d * .001; b.face = -d; b.wave = true; } if (walkTo(a, b.x - d * U * 2.1, b.slot.lane, b.off - .04, 4.1, dt)) { a.face = d; a.run = false; a.hold = null; b.wave = false; toss('bags', headOf(a), chest(b), { v: b }); Snd.play('back'); e.over = true; if (sh.busy === e) sh.busy = null; free1(a, 1.2, true); free1(b, 1.2, true); b.hold = { n: 'bags', a: .3 }; b.trick = 'bags'; } } },
  },
  /* 12. เก็บกระเป๋าเงินได้ วิ่งเอาไปคืนเจ้าของ */
  back: {
    start(e) { const w = folk.filter(f => walker(f) && f.p.size > .88 && (f.slot.lane > 0 || scene.floors)); for (const v of shuffle(w).sort((p, q) => q.slot.lane - p.slot.lane)) { if (v.slot.lane < front(v.slot.lane) - 1) continue; const d = Math.sign(v.vx), room = d > 0 ? P.x1 - v.x : v.x - P.x0; if (room < U * 9 || v.x < P.x0 + U * 2 || v.x > P.x1 - U * 2) continue; const a = w.find(f => f !== v && (v.x - f.x) * d > U * 2.5 && (v.x - f.x) * d < U * 14 && level(f, v) && Math.abs(f.slot.lane - v.slot.lane) < 3); if (!a) continue; actor(v, e, { vx: d * 1.7 * U }); actor(a, e); e.v2 = v; e.a = a; e.d = d; e.th = thing({ lane: v.slot.lane, off: (v.off || 0) + .1, x: v.x - d * U * .9, solid: true, draw: DRAW.wallet }); Snd.play('tap'); return true; } return false; },
    step(e, dt) { const v = e.v2, a = e.a, d = e.d; if (v.oops > 0 || a.oops > 0) return; if ((d > 0 ? P.x1 - v.x : v.x - P.x0) > U * 2.4) v.x += v.vx * dt; else v.vx = d * .001;
      if (e.st === 'near') { if (walkTo(a, e.th.x - d * U * .6, e.th.lane, e.th.off, 3, dt)) { e.st = 'pick'; e.t = 0; a.face = d; a.vx = d * .001; } return; } if (e.st === 'pick') { a.arms = { f: .7, b: 0 }; a.stoop = true; if (e.t > .45) { e.th.ttl = -.4; a.arms = null; a.stoop = false; a.hold = { n: 'wallet', a: 2.3 }; a.run = true; a.mood = 'laugh'; e.st = 'chase'; Snd.play('item'); } return; }
      if (walkTo(a, v.x - d * U * 2, v.slot.lane, (v.off || 0) + .05, 4.3, dt)) { a.hold = null; toss('wallet', headOf(a), chest(v), { v }); Snd.play('back'); e.over = true; v.vx = -d * .001; free1(a, 1.5, true); free1(v, 1.5, true); } },
  },
};
const DECOY = new Set(['bus', 'chef', 'guard', 'hug', 'bring', 'back']);
function story(type) { const e = { type, st: 'near', t: 0, left: CFG.runTime(score), n: 0, decoy: DECOY.has(type) }; if (!STORY[type].start(e)) return null; evs.push(e); if (!e.decoy) lastEv = type; return e; }

/* ---------- เดินเรื่อง ---------- */
function go(m) { SITE.mode(m); mode = m; mt = 0; ptr.clear(); press = {}; }
function home() { place = 0; score = 0; hearts = maxH = CFG.hearts || 3; jailed = []; zoomed = false; z = 0; parts = []; flies = []; seed = 11; build(); fill(); wants = []; for (const f of folk) { f.guilty = false; f.flow = f.slot.kind === 'lane'; } go('home'); Snd.music(null); }
function begin(pl, d) { place = pl; score = d ? d.score : 0; hearts = d ? d.hearts : CFG.hearts || 3; maxH = d ? d.maxH : CFG.hearts || 3; run = d ? d.run : 0; jailed = d ? d.jailed : []; bag = []; tricks = []; met = new Set(); lastEv = ''; evWait = 2.5; trickWait = 5; heartWait = CFG.heartGap(run); pend = false; hurt = 0; flies = []; arrive(); }
function arrive() { seed = Math.floor(rand(1, 9e5)); build(); zoomed = false; z = 0; locked = null; shot = null; wait = 0; idle = 0; dragged = 0; parts = []; aim = { x: W / 2, y: scene.rows[1] - U * 3 }; goal = null; wantWait = 6; evWait = Math.max(evWait, 3); fill(); view = 0; tempo(); go('poster'); Snd.play('poster'); Snd.say('จับคนนี้'); }
const tempo = () => Snd.music({ root: PLACES[place].root, bpm: PLACES[place].bpm + Math.min(46, score * 1.5) });
const headOf = f => f.heart ? { x: f.x, y: f.y } : f.slot.kind === 'wheel' ? { x: f.x, y: f.y - f.s * 2.7 } : { x: f.x + (f.wob || 0), y: f.y - f.s * (f.slot.kind === 'lane' ? 2.45 + (f.lift || 0) - (f.sit ? .5 : 0) : 2.75) };
const hidden = f => f.dip > .55 || f.net || f.gone || f.delay > 0 || f.exit > .6 || f.via?.shut || f.x < E.a - (port ? U : 0) || f.x > E.b + (port ? U : 0);
function near(x, y, k, keep) { let best = null, bd = 1e9; for (const f of bonus ? [bonus, ...folk] : folk) { if (hidden(f)) continue; const h = headOf(f), d = Math.hypot((h.x - x) * 1.1, h.y - y) - (f.guilty ? U * .4 : 0) - (f.heart ? U * .8 : 0) - (f === keep ? U * .7 : 0); if (d < U * k && d < bd) { bd = d; best = f; } } return best; }
function toggleZoom() { zoomed = !zoomed; everZoom = everZoom || zoomed; Snd.play(zoomed ? 'zoomIn' : 'zoomOut'); goal = null; dragged = 0; }
function shoot() { if (mode !== 'hunt' || shot || wait > 0) return; kick = 1; Snd.play('shoot'); const f = locked && !hidden(locked) ? locked : near(aim.x, aim.y, CFG.assist); shot = { t: 0, f, x: aim.x, y: aim.y }; idle = Math.min(idle, CFG.hintAfter - 5); }
function land() {
  const f = shot.f, h = f ? headOf(f) : shot; shot = null; burst(h.x, h.y, 10);
  if (!f || f.gone) { wait = CFG.reload; Snd.play('miss'); parts.push({ k: 'net', x: h.x, y: h.y, vy: -U * 6, life: 1.1, a: 0 }); return; }
  if (f.heart) { wait = CFG.reload * .6; bonus = null; heartWait = CFG.heartGap(run); hearts = Math.min(maxH, hearts + 1); const s = toScreen(cam(), h); flies.push({ k: 'heart', x: s.x, y: s.y, t: 0, d: .7, i: hearts - 1 }); Snd.play('item'); stars(h, 8); return; }
  if (f.guilty) return caught(f, h);
  f.oops = 1.6; wait = CFG.wrongWait; Snd.play('wrong'); Snd.say('ไม่ใช่คนนี้'); parts.push({ k: 'net', x: h.x, y: h.y, vx: pick([-1, 1]) * U * 7, vy: -U * 11, life: 1.3, a: 0, va: 7 }); lose();
}
function caught(f, h) {
  f.net = .001; f.vx = 0; f.busy = true; f.wob = 0; wait = CFG.reload * 1.3; everCatch = true; idle = 0; score++; Snd.play('caught'); stars(h, 14); jailed.push(f.p); if (jailed.length > 15) jailed.shift();
  if (f.want != null) { wants[f.want] = null; freeAlikes(f.want); wantWait = CFG.nextPoster; }
  else { endCrime(f.ev, true); if (maxH < CFG.heartCap && CFG.hearts && Math.random() < CFG.slotDrop) { maxH++; if (CFG.slotFilled) hearts++; const s = toScreen(cam(), h); flies.push({ k: 'slot', x: s.x, y: s.y, t: 0, d: 1.5, i: maxH - 1 }); Snd.play('win'); } }
  Snd.pace(PLACES[place].bpm + Math.min(46, score * 1.5)); if (score % CFG.perPlace === 0) pend = true;
}
const stars = (h, n) => { for (let i = 0; i < n; i++) parts.push({ k: 'star', x: h.x, y: h.y, vx: rand(-9, 9) * U, vy: rand(-16, -3) * U, r: rand(.4, .9) * U, a: rand(0, 6), va: rand(-6, 6), life: rand(.7, 1.3) }); };
const burst = (x, y, n) => { for (let i = 0; i < n; i++) parts.push({ k: 'dot', x, y, vx: rand(-9, 9) * U, vy: rand(-12, 2) * U, r: rand(.1, .24) * U, c: pick(['#fff', '#ffd22e', '#8fe2ff']), life: .5 }); };

/* ==================== ห้าง: เปลี่ยนชั้นและแอบซ่อน ==================== */
// f.via = กำลังใช้บันไดเลื่อน (esc) ลิฟต์ (lift) หรือที่ซ่อน (nook)   go = เดินไปหา  wait = รอลิฟต์  in = เข้าไป  on = อยู่ข้างใน  out = ออกมา
const RUNS = new Set(['pick', 'bag', 'hit', 'gold', 'knife', 'shop', 'plush']);
function unVia(f) { const v = f.via; if (v.nook?.who === f) v.nook.who = null; f.via = null; f.stand = false; delete f.z; f.viaT = T + rand(3, 6); f.y = rowY(f); }
function endVia(f, d) { const v = f.via.v, out = f.leave || f.ev && f.ev.left <= 0; unVia(f); f.lx = f.x; f.vx = (out ? f.x < (P.x0 + P.x1) / 2 ? -1 : 1 : d) * Math.max(v, f.want != null && f.leave ? 1.6 * U : 0); }
function viaStart(f, x0) { // เดินผ่านทางขึ้นลงหรือที่ซ่อน แล้วจะใช้ไหม
  if (f.net || f.busy || f.leave || f.oops > 0 || f.pause > 0 || f.delay > 0 || f.exit > 0 || f.trick || T < (f.viaT || 0) || Math.abs(f.x - x0) > U * 3 || !f.vx || f.x < P.x0 + U || f.x > P.x1 - U) return; const run = f.ev && f.ev.st === 'run' && f.ev.c === f && RUNS.has(f.ev.type) && f.ev.left > 1.5; if (f.ev && !run || !f.ev && !f.flow && f.want == null && f.alike == null) return;
  const d = Math.sign(f.vx), k = flr(f.slot.lane), who = f.guilty ? 'crook' : f.alike != null ? 'alike' : 'other', by = (x, r = 2.2) => { const t = x - d * r * U; return (x0 - t) * d < 0 && (f.x - t) * d >= 0; }, set = o => { f.via = { st: 'go', t: 0, v: Math.abs(f.vx), d, ...o }; return true; }, lucky = p => Math.random() < p, all = (s, o) => folk.some(q => q !== f && q.via && q.via[s] === o);
  for (const e of scene.esc) { const a = e.up ? 0 : 1, fl = a ? e.hi : e.lo, x = scene.px(a ? e.x1 : e.x0), s = Math.sign(e.x1 - e.x0) * (a ? -1 : 1), lane = a ? scene.floors[e.hi].b : e.lo === 2 ? scene.floors[2].a : scene.floors[1].b; if (fl !== k || s !== d || !by(x) || Math.abs(lane - f.slot.lane) > 3) continue; if (lucky(run ? .75 : CFG.moveFloor[who])) return set({ esc: e, a, x, lane }); }
  if (run) return; const roam = who !== 'other' && T > (f.roam ||= T + rand(4, 11)) && CFG.moveFloor[who] > 0;
  if (roam) { // คนร้ายและคนหน้าคล้ายตั้งใจเดินไปหาทางเปลี่ยนชั้นเป็นระยะ จะได้ไม่อยู่ชั้นเดียวตลอด
    f.roam = T + (who === 'crook' ? rand(9, 16) : rand(14, 30)); const go = []; for (const e of scene.esc) { const a = e.up ? 0 : 1; if ((a ? e.hi : e.lo) === k) go.push({ esc: e, a, x: scene.px(a ? e.x1 : e.x0), lane: a ? scene.floors[e.hi].b : e.lo === 2 ? scene.floors[2].a : scene.floors[1].b, d: Math.sign(e.x1 - e.x0) * (a ? -1 : 1) }); }
    for (const l of scene.lifts) if (folk.filter(q => q.via?.lift === l).length < 2) go.push({ lift: l, x: l.px + (all('lift', l) ? -1 : 1) * U, lane: scene.floors[k].a, from: k }); const b = go.filter(o => Math.abs(o.x - f.x) < U * 26).sort((p, q) => Math.abs(p.x - f.x) - Math.abs(q.x - f.x))[Math.random() < .7 ? 0 : 1]; if (b) return set({ far: true, ...b }); }
  for (const l of scene.lifts) if (by(l.px) && Math.abs(scene.floors[k].a - f.slot.lane) < 4 && folk.filter(q => q.via?.lift === l).length < 2 && lucky(CFG.moveFloor[who])) return set({ lift: l, x: l.px + (all('lift', l) ? -1 : 1) * U, lane: scene.floors[k].a, from: k });
  for (const n of scene.nooks) if (!n.who && flr(n.lane) === k && Math.abs(n.lane - f.slot.lane) < 3 && by(n.px, 3.4) && lucky(CFG.hide[who])) { n.who = f; n.want = 1; return set({ nook: n, x: n.px, lane: n.lane }); }
}
function viaStep(f, dt) {
  const x0 = f.lx ?? f.x; f.lx = f.x; if (!f.via) { viaStart(f, x0); if (!f.via) return; }
  const v = f.via, d = v.d, out = v.st === 'go' || v.st === 'wait'; if (out && f.net) return; if (out && f.leave || f.net && v.nook) { if (f.net) { v.nook.who = null; return; } return endVia(f, d); } if (f.oops > 0 && (out || v.nook)) return; v.t += dt; const pace = v.v / U;
  if (v.st === 'go') { f.stand = false; const ok = walkTo(f, v.x, v.lane, 0, Math.max(1.6, pace), dt); if (Math.abs(f.vx) < 1) f.vx = d * U * .8; if (v.t > (v.far ? 18 : 7)) return endVia(f, d); if (!ok) return; v.t = 0; v.st = v.lift ? 'wait' : v.nook ? 'in' : 'on'; f.off = 0; }
  if (v.esc) { const e = v.esc, sp = (f.ev ? Math.min(7, pace * .8) : 3.1) * U, k = Math.min(1, v.t * sp / e.len), r = v.a ? 1 - k : k; f.stand = !f.ev; f.vx = d * (f.ev ? v.v : .001); f.x = scene.px(e.x0 + (e.x1 - e.x0) * r); f.y = (e.y0 + (e.y1 - e.y0) * r) * U; f.z = e.z + .003; if (k < 1 || f.net) return; const to = v.a ? e.lo : e.hi; f.slot.lane = to === 2 ? scene.floors[2].a : scene.floors[to].b; f.off = 0; return endVia(f, d); }
  if (v.lift) { const l = v.lift; f.stand = true; f.vx = d * .001;
    if (v.st === 'wait') { if (l.at === v.from && l.door > .9 && l.t < 1.2) { v.st = 'in'; v.t = 0; v.y = f.y; const o = [0, 1, 2].filter(k => k !== v.from); v.to = pick(o); f.z = -.5; } else if (v.t > 9) endVia(f, d); return; }
    if (v.st === 'in') { f.y = lerp(v.y, l.y, Math.min(1, v.t / .35)); if (v.t > .35) v.st = 'on'; return; }
    if (v.st === 'on') { f.y = l.y; if (l.at === v.to && l.door > .9 && !f.net) { v.st = 'out'; v.t = 0; f.slot.lane = scene.floors[v.to].a; f.off = 0; } return; }
    const y = rowY(f); f.z = undefined; f.y = lerp(l.y, y, Math.min(1, v.t / .35)); if (v.t > .35) endVia(f, pick([-1, 1])); return; }
  const n = v.nook, y = rowY(f), ny = n.y ?? y + (n.kind === 'plant' || n.kind === 'house' ? U * .5 : 0); f.stand = true; f.vx = d * .001; f.face = d;
  if (v.st === 'in') { f.z = n.z; f.y = lerp(y, ny, Math.min(1, v.t / .3)); if (v.t > .3) { v.st = 'on'; v.t = 0; v.len = n.kind === 'booth' ? rand(2, 2.8) : rand(2.5, 5); n.want = n.kind === 'booth' ? 0 : 1; } return; }
  if (v.st === 'on') { v.shut = n.kind === 'booth' && n.open < .45; if (n.kind === 'booth' && n.open < .05 && !v.snap && v.t > 1) { v.snap = true; parts.push({ k: 'dot', x: n.px, y: ny - U * 3, vy: -U * 5, r: U * .5, c: '#fff', life: .3 }); } if (v.t > v.len || f.leave) n.want = 1; if (v.t > v.len + .3 || f.leave && n.open > .9) { v.st = 'out'; v.t = 0; v.shut = false; } return; }
  f.y = lerp(ny, y, Math.min(1, v.t / .3)); if (v.t > .3) { n.who = null; endVia(f, d); }
}

function walk(f, dt) {
  if (f.delay > 0) { f.delay -= dt; return; } if (f.pause > 0) { f.pause -= dt; if (f.pause <= 0) { f.mood = null; f.bub = null; } return; } if (f.busy) return;
  if (f.exit > 0) { f.exit = Math.max(0, f.exit - dt * 2.5); f.y = Math.min(rowY(f), f.y + U * 3 * dt); if (f.y < rowY(f)) return; }
  // คนที่เดินเร็วกว่าจะเดินแซงคนข้างหน้า (ทุกคนทำแบบเดียวกัน) ไม่เดินติดหลังจนบังหน้า: แซงด้านหน้า แต่ถ้าคนข้างหน้าเป็นโจรจะแซงด้านหลัง ให้ยังเห็นหน้าโจร
  const o = !f.run && folk.find(o => o !== f && !o.via && o.slot.lane === f.slot.lane && o.vx * f.vx > 0 && !o.net && (o.x - f.x) * f.vx > 0 && Math.abs(o.x - f.x) < U * 2.4), crook = q => q.guilty || q.want != null;
  let jam = !!o; if (o) { const ov = o.pause > 0 || o.busy || o.stand || o.oops > 0 || o.delay > 0 ? 0 : Math.abs(o.vx) * (o.fear > 0 ? .5 : 1);
    if (Math.abs(f.vx) * (f.fear > 0 ? .5 : 1) > ov * 1.08 + U * .05) { jam = false; f.offHome ??= f.off || 0; const t = crook(o) && !crook(f) ? Math.max(-.55, (o.off || 0) - .24) : Math.min(.55, (o.off || 0) + .24), d = t - (f.off || 0);
      if (crook(o) && !crook(f) ? d < 0 : d > 0) { f.off = (f.off || 0) + clamp(d, -1.3 * dt, 1.3 * dt); f.y = rowY(f); } } }
  else if (f.offHome != null && !folk.some(o => o !== f && !o.via && o.slot.lane === f.slot.lane && Math.abs(o.x - f.x) < U * 3)) { const d = f.offHome - (f.off || 0); if (Math.abs(d) < .01) f.offHome = null; else { f.off = (f.off || 0) + clamp(d, -.3 * dt, .3 * dt); f.y = rowY(f); } }
  f.x += f.vx * dt * (jam ? .45 : 1) * (f.fear > 0 ? .5 : 1);
  if (f.leave) return; const l = P.x0 + U * 1.5, r = P.x1 - U * 1.5; if (f.x < l && f.vx < 0 || f.x > r && f.vx > 0) { if (f.flow && Math.random() < .6) f.leave = true; else f.vx *= -1; }
}
function deal(set, deck, last) { // แบบที่ยังไม่เคยเห็นในเกมนี้มาก่อน แล้วค่อยสุ่มวนไม่ซ้ำติดกัน
  const all = Object.keys(CFG[set]).filter(k => score >= CFG[set][k] && !scene.no?.includes(k)), news = all.filter(k => !met.has(k)); if (!deck.length || deck.every(k => k === last)) deck.push(...shuffle(all).filter(k => !deck.includes(k)));
  for (const k of [...news, ...deck.filter(k => k !== last)]) { const e = crime(k); if (e) { met.add(k); const i = deck.indexOf(k); if (i >= 0) deck.splice(i, 1); return e; } } return null;
}
function director(dt) { // คุมจังหวะ: ใครเข้ามา เมื่อไหร่ ยากแค่ไหน
  run += dt; for (const w of live()) { w.t += dt; if (w.f.delay > 0) continue; w.left -= dt; if (w.left <= 0 && !w.f.leave) { w.f.leave = true; w.f.vx = (w.f.x < W / 2 ? -1 : 1) * Math.max(1.6, CFG.speed(score) * 1.5) * U; Snd.play('danger'); } }
  if (pend) return;
  if ((flowWait -= dt) <= 0) { flowWait = .4; if (folk.filter(f => f.flow && !f.leave).length < crowd()) stroll(); }
  if (live().length < CFG.posters(score) && (wantWait -= dt) <= 0) { addWant(); wantWait = 3; Snd.play('poster'); if (T - said > 2) { said = T; Snd.say('จับคนนี้'); } }
  const on = evs.filter(e => !e.over), now = on.filter(e => !e.decoy).length;
  if (score >= CFG.eventFrom && now < CFG.eventMax(score) && (evWait -= dt) <= 0) { const e = deal('events', bag, lastEv); evWait = e ? CFG.eventGap(score) * rand(.7, 1.3) : .5; }
  if (on.length - now < CFG.decoyMax(score) && (trickWait -= dt) <= 0) { const e = deal('decoys', tricks); trickWait = e ? CFG.decoyGap(score) * rand(.7, 1.3) : .6; }
  if (hearts >= maxH) heartWait = Math.max(heartWait, CFG.heartGap(run) * .6); else if (!bonus && (heartWait -= dt) <= 0) { let x, y, n = 0; do { x = rand(P.x0 + U * 2.5, P.x1 - U * 2.5); y = rand(P.y0 + U * 2, scene.rows[scene.rows.length - 1] - U * 3); } while (n++ < 20 && [0, 1, 2].some(i => { const b = box(i); return x < b.x + b.w + U * 2 && x > b.x - U * 2 && y < b.y + b.w * 1.4 + U; })); bonus = { heart: true, x, y, y0: y, t: 0, life: CFG.heartShow(run) }; Snd.play('item'); }
}
function update(dt) {
  T += dt; mt += dt; kick = Math.max(0, kick - dt * 5); hurt = Math.max(0, hurt - dt * 1.6); bump = Math.max(0, bump - dt * 3); z = clamp(z + (zoomed ? dt : -dt) * 5, 0, 1);
  if (mode === 'poster') { if (mt > 2.6 || !wants[view]) go('hunt'); return; }
  if (mode === 'travel') { if (!moved && mt > .75) { moved = true; seen.add(place); store.set('ps-won', JSON.stringify([...seen].map(i => PLACES[i].id))); place = (place + 1) % PLACES.length; Snd.play('win'); const m = mt; arrive(); mode = 'travel'; mt = m; } if (mt > 2.3) { go('poster'); Snd.play('poster'); Snd.say('จับคนนี้'); } return; }
  wait = Math.max(0, wait - dt); if (mode === 'hunt') director(dt); const sh = scene.shop; if (!sh.busy || sh.busy.t > 2.2) sh.open = Math.max(folk.some(f => f.exit > 0) ? 1 : 0, sh.open - dt * 3);
  if (mode === 'over' && mt > 1) { fliesStep(dt); partsStep(dt); return; }
  if (scene.floors) { for (const l of scene.lifts) l.step(dt); for (const n of scene.nooks) n.open += clamp(n.who ? n.want - n.open : (n.kind === 'booth' ? .35 : 1) - n.open, -dt * 3.2, dt * 3.2); if (mode !== 'over') for (const f of folk) if (f.slot.kind === 'lane') viaStep(f, dt); }
  for (const e of evs) if (mode === 'hunt') stepCrime(e, dt); evs = evs.filter(e => !e.over); if (mode !== 'over') stuffStep(dt);
  for (const f of folk) {
    if (f.oops > 0) f.oops -= dt; if (f.fear > 0) f.fear -= dt; if (f.cheer > 0) f.cheer -= dt; if (f.dizzy > 0) f.dizzy -= dt; if (f.bub) f.bub.t += dt;
    if (f.net) { f.net += dt; if (f.net > 1.05 && !f.gone) { f.gone = true; const h = toScreen(cam(), headOf(f)); flies.push({ k: 'cell', p: f.p, x: clamp(h.x, 30, W - 30), y: clamp(h.y, 60, H - 40), t: 0, d: .75 }); Snd.play('clang'); if (pend) { pend = false; moved = false; go('travel'); zoomed = false; Snd.music(null); return; } } continue; }
    if (f.slot.kind === 'wheel') { const p = scene.wheelPos(f.slot.i, T); f.x = p.x; f.y = p.y + f.s * 4.7; f.dip = 0; continue; }
    if (f.slot.kind === 'lane') { if (!f.ev && !f.via && !(f.oops > 0) && mode !== 'over') walk(f, dt); if (f.leave && !f.ev && !f.via && off(f)) { if (f.want != null) flee(f); else f.gone = true; } }
    else if (f.peek) { const k = (T + f.p.seed * 9) % (f.peek + 1.5); f.dip = f.oops > 0 || f === locked && zoomed && f.dip < .1 ? 0 : k < 1.5 ? Math.min(1, Math.sin(k / 1.5 * Math.PI) * 1.6) : 0; } else f.dip = 0;
  }
  if (folk.some(f => f.gone)) { folk.forEach(f => f.gone && drop(f)); folk = folk.filter(f => !f.gone); if (locked?.gone) locked = null; }
  if (mode === 'home') { if ((flowWait -= dt) <= 0) { flowWait = .5; if (folk.filter(f => f.flow && !f.leave).length < crowd()) put(fresh(), { set: { flow: true } }); } }
  if (bonus) { bonus.t += dt; bonus.y = bonus.y0 - Math.sin(Math.min(1, bonus.t * 3) * Math.PI / 2) * U - Math.sin(T * 5) * U * .2; if (bonus.t > bonus.life && !(shot && shot.f === bonus)) { bonus = null; heartWait = CFG.heartGap(run) * rand(.8, 1.2); } }
  if (mode === 'hunt') {
    idle += dt; const steer = ptr.has('aim') && ptr.get('aim').moving;
    if (goal && !steer) { const t = goal.f ? headOf(goal.f) : goal; aim.x = lerp(aim.x, t.x, 1 - Math.exp(-dt * 13)); aim.y = lerp(aim.y, t.y, 1 - Math.exp(-dt * 13)); if (goal.f?.gone || Math.hypot(aim.x - t.x, aim.y - t.y) < U * .4) goal = null; }
    const was = locked; if (!shot) locked = near(aim.x, aim.y, CFG.assist * (steer ? .85 : 1), locked); if (locked && locked !== was) Snd.play('lock');
    if (locked && !steer && !goal) { const h = headOf(locked), k = locked.run ? 16 : 9; aim.x = lerp(aim.x, h.x, 1 - Math.exp(-dt * k)); aim.y = lerp(aim.y, h.y, 1 - Math.exp(-dt * k)); }
    aim.x = clamp(aim.x, 4, W - 4); aim.y = clamp(aim.y, L.top + 60 * q, P.y1); if (shot && (shot.t += dt / .3) >= 1) land();
  }
  fliesStep(dt); partsStep(dt);
}
function fliesStep(dt) { for (const f of flies) if ((f.t += dt / f.d) >= 1 && f.k !== 'lost') bump = 1; flies = flies.filter(f => f.t < 1); }
function partsStep(dt) {
  for (const p of parts) { p.life -= dt; if (p.k === 'ret') { p.t += dt * 1.6; if (p.t >= 1 || p.v?.gone) p.life = 0; continue; } if (p.k === 'taunt') continue; p.vy = (p.vy || 0) + 26 * U * dt; p.x += (p.vx || 0) * dt; p.y += p.vy * dt; p.a = (p.a || 0) + (p.va || 0) * dt; } parts = parts.filter(p => p.life > 0);
  if (mode === 'over' && record && !calm && Math.random() < dt * 12) parts.push({ k: 'conf', x: rand(0, W), y: -10, vx: rand(-20, 20), vy: 30, r: rand(4, 8) * q, c: COL[pick(colours)], a: 0, va: rand(-8, 8), life: 3 });
}

/* ---------- วาดคน ---------- */
const FR = 6; // ภาพเดินที่วาดเก็บไว้ คนเยอะแค่ไหนก็ลื่น
function drop(f) { if (f.spr) { f.spr.c.width = f.spr.c.height = 1; f.spr = null; } }
function sprite(f) {
  const s = f.s * dpr * 1.1, w = Math.ceil(s * 5.4), h = Math.ceil(s * 6.9), dir = Math.sign(f.vx) || 1, key = dir + '|' + w; if (!f.spr || f.spr.key !== key) { const c = f.spr ? f.spr.c : document.createElement('canvas'); c.width = w * FR; c.height = h; f.spr = { c, g: c.getContext('2d'), key, w, h, s, done: 0, off: rand(0, 1) }; }
  const S = f.spr, i = Math.floor(((T * 9 / TAU * Math.min(1.3, .55 + Math.abs(f.vx) / U * .4) + S.off) % 1) * FR); if (!(S.done & 1 << i)) { S.done |= 1 << i; S.g.save(); S.g.beginPath(); S.g.rect(i * w, 0, w, h); S.g.clip(); person(S.g, f.p, (i + .5) * w, h - s * .35, s, { t: i / FR * TAU / 9, walk: true, still: true, look: dir }); S.g.restore(); }
  g.drawImage(S.c, i * w, 0, w, h, f.x - w / 2 / dpr / 1.1, f.y - (h - s * .35) / dpr / 1.1, w / dpr / 1.1, h / dpr / 1.1);
}
function drawPerson(f, close) {
  if (f.gone || f.delay > 0) return; const lane = f.slot.kind === 'lane', c = f.slot.clip, act = mode === 'hunt' || mode === 'home' || mode === 'travel';
  if (lane && !close && act && !f.ev && !f.net && !f.hold && !f.run && !f.mood && !f.cheer && !f.trick && !(f.oops > 0) && !(f.fear > 0) && !(f.pause > 0) && !(f.exit > 0) && !f.stand) return sprite(f);
  const age = clamp((T - (f.born || 0)) * 4, 0, 1), dip = f.dip * f.s * 3.4 + (c ? (1 - back(age)) * f.s * 3 : 0); g.save(); if (c) { g.beginPath(); g.rect(...c); g.clip(); } if (f.exit > 0) g.globalAlpha = clamp(1.4 - f.exit * 1.4, 0, 1); if (f.appear) g.globalAlpha = age;
  const moving = act && f.vx && !f.busy && !f.stand && !(f.pause > 0) && !(f.oops > 0) && !f.net, dir = Math.sign(f.vx) || f.face || 1, o = { t: T + f.p.seed * 5, bust: !lane, walk: !!moving, run: f.run && Math.abs(f.vx) > U, look: f.vx || f.face ? dir : Math.sin(T * .9 + f.p.seed * 20), mood: f.mood || undefined, goods: f.goods, back: f.back, sit: f.sit }; let y = f.y + dip - (f.lift || 0) * f.s; if (f.climb) o.walk = true; if (f.stoop) o.lean = dir * .13; if (f.arms) o.arms = { ...f.arms, d: dir }; if (f.flail && !(f.oops > 0)) { const q = Math.sin(T * 15) * .45; o.arms = { f: 2.5 + q, b: -2.5 + q, d: dir }; }
  if (f.ride) { o.lean = dir * .12; g.save(); g.translate(f.x, f.y); g.scale(dir * f.s, f.s); oval(g, 0, .04, 2.3, .16, '#0f1a3330'); g.translate(.25, 0); bike(g, T * 9); g.restore(); }
  if (o.run && moving) o.lean = dir * .15; if (f.tip) { o.lean = dir * .1; o.hold = { n: null, k: dir, a: 1.2 }; } if (f.hold) o.hold = { n: f.hold.n, k: dir, a: f.hold.a }; if (f.wave) o.hold = { n: null, k: dir, a: 2.2 + Math.sin(T * 14) * .4 };
  if (f.fear > 0 && !f.ev) { o.mood = 'shock'; o.shake = calm ? 0 : .4; } if (f.cheer > 0) { o.cheer = true; o.mood = 'laugh'; o.walk = false; y -= Math.abs(Math.sin(T * 9)) * U * .7; }
  if (f.oops > 0) { o.mood = f.oops > .95 ? 'shock' : 'laugh'; o.shake = f.oops > .95; o.hatUp = Math.sin(clamp((1.6 - f.oops) / .8, 0, 1) * Math.PI) * 1.1; }
  if (f.net) { o.mood = 'shock'; o.tilt = Math.sin(T * 16) * .13; }
  person(g, f.p, f.x + (f.wob || 0), y, f.s, o); if (f.net) { const h = headOf(f), k = back(clamp(f.net * 4, 0, 1)); net(g, h.x, h.y + (o.bust ? 0 : f.s * .7), f.s * (o.bust ? 1.75 : 2.5) * k, Math.sin(T * 16) * .1); } g.restore();
  if (f.dizzy > 0) { const h = headOf(f); for (let i = 0; i < 3; i++) { const a = T * 4 + i * TAU / 3; star(g, h.x + Math.cos(a) * f.s * 1.5, h.y - f.s * 1.9 + Math.sin(a) * f.s * .4, f.s * .34, T * 3); } }
}
const BIG = { goods: [.42, .62], plush: [.5, .62], case: [.55, -.35], sack: [.55, .05], gift: [.7, .05] };
function bubble(f) { // ป้ายคำพูดเป็นรูป ไม่ต้องอ่าน
  const no = f.oops > .3, b = f.bub; if (f.gone || !no && !(b && b.t < 5)) return; const h = headOf(f), k = no ? 1 : back(clamp(b.t * 4, 0, 1)), s = f.s * (no ? 1 : 1.35) * Math.max(.01, k), side = h.x > E.b - U * 6 ? -1 : 1, x = h.x + side * f.s * 2, y = h.y - f.s * (no ? 3.6 : 3.9);
  oval(g, x, y, s * .95, s * .95, '#fff'); poly(g, '#fff', [x - side * s * .7, y + s * .4], [x, y + s * .9], [x - side * s, y + s * 1.5]);
  if (no) { const a = f.s * .4; line(g, '#e5322d', f.s * .28, [x - a, y - a], [x + a, y + a]); line(g, '#e5322d', f.s * .28, [x + a, y - a], [x - a, y + a]); return; }
  g.save(); g.translate(x - s * .18, y + s * (BIG[b.n] ? BIG[b.n][1] : .08)); const q = s * (BIG[b.n] ? BIG[b.n][0] : .62); g.scale(q, q); if (b.n === 'bang') { star(g, 0, 0, .8, .3, '#ff8a2b'); } else HELD[b.n](g); g.restore(); rr(g, x + s * .52, y - s * .62, s * .22, s * .72, s * .1, '#e5322d'); oval(g, x + s * .63, y + s * .36, s * .14, s * .14, '#e5322d');
}
function walls() { // แผงกั้นของตำรวจใต้ปุ่มซูมและปุ่มยิง
  const y = Math.min(scene.rows[0] - U * 4.7, L.fire.y - L.fire.r * 1.3, L.zoom.y - L.zoom.r * 1.3), h = H - y + 40, b = 9 * q, w = [[-60, E.a + 60], [E.b, W - E.b + 60]];
  w.forEach(([x, n], i) => { rr(g, x, y, n, h, 16 * q, '#fff'); rr(g, x + 4 * q, y + 4 * q, n - 8 * q, h, 12 * q, '#2b4a9e'); g.save(); g.beginPath(); g.roundRect(x + 4 * q, y + 4 * q, n - 8 * q, b * 1.7, [12 * q, 12 * q, 0, 0]); g.clip(); g.fillStyle = '#ffd22e'; g.fillRect(x, y, n, b * 3); for (let k = x - 20; k < x + n; k += b * 3) poly(g, '#101b33', [k, y + b * 2.4], [k + b * 1.5, y + b * 2.4], [k + b * 4, y], [k + b * 2.5, y]); g.restore(); });
}
function world(c) {
  const close = c.s > 1.5, rx = close ? L.scope.r / c.s * 1.25 + U * 4 : 1e9, vis = f => Math.abs(f.x - aim.x) < rx + U * 3;
  g.drawImage(scene.c, 0, 0, W, H); if (scene.wheel) { scene.drawWheel(g, T); for (let i = 0; i < scene.wheel.n; i++) { scene.gondola(g, i, T, false); const f = folk.find(f => f.slot.kind === 'wheel' && f.slot.i === i); if (f) drawPerson(f, true); scene.gondola(g, i, T, true); } }
  for (const f of folk) if (f.slot.clip && vis(f)) drawPerson(f, true); for (const p of scene.props) if (p.back) p.draw(g, T);
  [...folk.filter(f => f.slot.kind === 'lane' && vis(f)), ...stuff, ...scene.props.filter(p => !p.back)].sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y)).forEach(o => o.age != null ? stuffDraw(o) : o.draw ? o.draw(g, T) : drawPerson(o, close));
  for (const e of evs) if (e.puff) { const x = (e.c.x + e.v.x) / 2, y = e.c.y - U * 2.4, k = 1 + Math.sin(T * 20) * .08; for (const [a, b, r] of [[-1, .2, .75], [.95, .1, .8], [0, -.55, .95], [.1, .6, .8]]) oval(g, x + a * U * k, y + b * U * k, r * U * k, r * U * k, '#ffffffee'); star(g, x - U * 1.4, y - U * 1.3, U * .55, T * 5); star(g, x + U * 1.5, y - U * .9, U * .45, -T * 5, '#ff8a2b'); }
  if (!port) walls();
  for (const f of folk) bubble(f);
  if (scene.id === 'snow' && !calm) for (let i = 0; i < 40; i++) { const x = (i * 97.3 + T * (8 + i % 5 * 3)) % W, y = (i * 53.7 + T * (22 + i % 7 * 5)) % H; oval(g, x, y, 1 + i % 3 * .6, 1 + i % 3 * .6, '#ffffffdd'); }
  if (bonus) { const b = bonus, k = Math.max(.01, back(clamp(b.t * 5, 0, 1)) * clamp((b.life - b.t) * 6, .01, 1)), r = U * 1.35 * k; g.save(); g.translate(b.x, b.y); g.rotate(T * .8); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); poly(g, '#fff3a0aa', [0, 0], [-U * .45 * k, -U * 3 * k], [U * .45 * k, -U * 3 * k]); } g.restore(); heart(g, b.x, b.y, r * (1 + Math.sin(T * 14) * .06)); }
  for (const p of parts) { if (p.k === 'conf' || p.k === 'taunt') continue; g.globalAlpha = Math.min(1, p.life * 4); if (p.k === 'dot') oval(g, p.x, p.y, p.r, p.r, p.c); if (p.k === 'star') star(g, p.x, p.y, p.r, p.a); if (p.k === 'net') net(g, p.x, p.y, U * 1.6, p.a); if (p.k === 'love') heart(g, p.x, p.y, p.r); if (p.k === 'ret') { const h = p.v ? headOf(p.v) : { x: p.x1, y: p.y1 }, t = ease(clamp(p.t, 0, 1)); g.save(); g.translate(lerp(p.x0, h.x, t), lerp(p.y0, h.y, t) - Math.sin(t * Math.PI) * U * 4); g.scale(U * (p.q || (p.n === 'goods' ? .7 : 1.1)), U * (p.q || (p.n === 'goods' ? .7 : 1.1))); HELD[p.n](g); g.restore(); } g.globalAlpha = 1; }
  if (mode === 'hunt' && score < CFG.hintUntil && idle > CFG.hintAfter && wants[0] && !hidden(wants[0].f)) { const h = headOf(wants[0].f), k = (T * .9) % 1; g.strokeStyle = '#ffd22e'; g.globalAlpha = 1 - k; g.lineWidth = U * .35; g.beginPath(); g.arc(h.x, h.y, U * (5 - 3 * k), 0, TAU); g.stroke(); g.globalAlpha = 1; }
}
function cam() { const e = ease(z), s = lerp(1, CFG.zoom, e); return { s, fx: lerp(aim.x, L.scope.x, e), fy: lerp(aim.y, L.scope.y, e), e }; }
const toScreen = (c, p) => ({ x: c.fx + (p.x - aim.x) * c.s, y: c.fy + (p.y - aim.y) * c.s });
function reticle(c) {
  const on = !!locked, x = c.fx, y = c.fy, col = on ? '#ff3b30' : '#ffffff', r = lerp(26 * q, 58 * q, c.e) * (on ? .86 + Math.sin(T * 8) * .04 : 1), seg = (cl, w) => { g.strokeStyle = cl; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + (on ? TAU / 8 : 0); g.moveTo(x + Math.cos(a - .5) * r, y + Math.sin(a - .5) * r); g.arc(x, y, r, a - .5, a + .5); if (!on || c.e < .5) { g.moveTo(x + Math.cos(i * TAU / 4) * r * .62, y + Math.sin(i * TAU / 4) * r * .62); g.lineTo(x + Math.cos(i * TAU / 4) * r * 1.35, y + Math.sin(i * TAU / 4) * r * 1.35); } } g.stroke(); };
  seg('#17263fcc', 8 * q); seg(col, 4 * q); oval(g, x, y, 4.5 * q, 4.5 * q, '#17263fcc'); oval(g, x, y, 3 * q, 3 * q, '#ff3b30');
}
function scopeFrame(c) {
  const S = L.scope, r = lerp(Math.hypot(W, H), S.r, c.e), x = lerp(W / 2, S.x, c.e), y = lerp(H / 2, S.y, c.e); g.save();
  g.fillStyle = '#101b33'; g.beginPath(); g.rect(-10, -10, W + 20, H + 20); g.arc(x, y, r, 0, TAU, true); g.fill();
  const ringAt = (rad, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.stroke(); }; ringAt(r + 5 * q, 16 * q, '#27385f'); ringAt(r + 10 * q, 5 * q, '#4a639c'); ringAt(r - 1, 3 * q, '#050a16');
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); const v = g.createRadialGradient(x, y, r * .8, x, y, r); v.addColorStop(0, '#050a1600'); v.addColorStop(1, '#050a1699'); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2);
  g.strokeStyle = '#17263f88'; g.lineWidth = 1.5; g.beginPath(); for (const k of [-1, 1]) { g.moveTo(x + k * 84 * q, y); g.lineTo(x + k * r, y); g.moveTo(x, y + k * 84 * q); g.lineTo(x, y + k * r); for (let i = 5; i < 9; i++) { g.moveTo(x + k * i * 21 * q, y - 5 * q); g.lineTo(x + k * i * 21 * q, y + 5 * q); g.moveTo(x - 5 * q, y + k * i * 21 * q); g.lineTo(x + 5 * q, y + k * i * 21 * q); } } g.stroke();
  g.strokeStyle = '#ffffff55'; g.lineWidth = 9 * q; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r * .9, Math.PI * 1.12, Math.PI * 1.32); g.stroke(); g.restore();
}


/* ---------- ปุ่มและป้าย ---------- */
function disc(b, col, down, draw, ringCol = '#fff') { const d = down ? 5 * q : 0; oval(g, b.x, b.y + 8 * q, b.r, b.r, '#0f1a3366'); oval(g, b.x, b.y + 6 * q, b.r, b.r, dark(col, .4)); oval(g, b.x, b.y + d, b.r, b.r, ringCol); oval(g, b.x, b.y + d, b.r * .89, b.r * .89, col); g.save(); g.beginPath(); g.arc(b.x, b.y + d, b.r * .89, 0, TAU); g.clip(); oval(g, b.x - b.r * .1, b.y + d - b.r * .55, b.r * .8, b.r * .5, '#ffffff2e'); g.restore(); g.save(); g.translate(b.x, b.y + d); g.scale(b.r, b.r); draw(g); g.restore(); }
const IC = {
  play: g => { g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = .16; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-.24, -.4); g.lineTo(.42, 0); g.lineTo(-.24, .4); g.closePath(); g.fill(); g.stroke(); },
  pause: g => { rr(g, -.36, -.42, .26, .84, .06, INK); rr(g, .1, -.42, .26, .84, .06, INK); },
  home: g => { poly(g, INK, [0, -.58], [.6, -.02], [.42, -.02], [.42, .5], [.14, .5], [.14, .12], [-.14, .12], [-.14, .5], [-.42, .5], [-.42, -.02], [-.6, -.02]); },
  next: g => { line(g, '#fff', .2, [-.42, 0], [.4, 0]); line(g, '#fff', .2, [.05, -.36], [.42, 0], [.05, .36]); },
  sound: g => { poly(g, INK, [-.58, -.2], [-.3, -.2], [.02, -.46], [.02, .46], [-.3, .2], [-.58, .2]); if (Snd.muted) { line(g, INK, .12, [.24, -.2], [.6, .2]); line(g, INK, .12, [.6, -.2], [.24, .2]); } else { g.strokeStyle = INK; g.lineWidth = .11; g.lineCap = 'round'; for (const r of [.26, .5]) { g.beginPath(); g.arc(.08, 0, r, -.75, .75); g.stroke(); } } },
  zoom: g => { line(g, '#fff', .24, [.2, .2], [.5, .5]); g.strokeStyle = '#fff'; g.lineWidth = .13; g.beginPath(); g.arc(-.1, -.1, .4, 0, TAU); g.stroke(); line(g, '#fff', .12, [-.28, -.1], [.08, -.1]); if (!zoomed) line(g, '#fff', .12, [-.1, -.28], [-.1, .08]); },
  full: g => { const on = isFull(); g.strokeStyle = INK; g.lineWidth = .15; g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); if (on) { g.moveTo(.16, .5); g.lineTo(.16, .16); g.lineTo(.5, .16); } else { g.moveTo(.14, .46); g.lineTo(.46, .46); g.lineTo(.46, .14); } g.stroke(); } },
  fire: g => { net(g, 0, 0, .52, T * .4); },
};
const small = (b, id, ic) => disc(b, '#ffffff', press[id], ic);
const heartAt = i => { const k = L.pk, r = (maxH > 4 ? 10 : 11.5) * k, gap = (maxH > 4 ? 23 : 27) * k; return { x: L.px + (118 + 60) * k + (i - (maxH - 1) / 2) * gap, y: L.top + 24 * k, r }; }, cellAt = () => ({ x: L.px, y: L.top, w: 46 * L.pk });
const num = (v, x, y, s, col = '#fff', align = 'center') => { const n = String(v); g.font = `600 ${s}px Mitr, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = s * .26; g.strokeText(n, x, y); g.fillStyle = col; g.fillText(n, x, y); };
function hud(c) {
  const flyIn = mode === 'poster' ? 1 - ease(clamp((mt - 2.1) / .5, 0, 1)) : 0, k = L.pk, ce = cellAt(), bp = 1 + Math.sin(bump * Math.PI) * .18;
  small(L.pause, 'pause', IC.pause); small(L.mute, 'mute', IC.sound);
  rr(g, L.px - 5 * k, L.top - 4 * k, 248 * k, 54 * k, 16 * k, '#0f1a3366'); rr(g, L.px - 5 * k, L.top - 6 * k, 248 * k, 54 * k, 16 * k, '#27407ae6');
  const lastP = jailed[jailed.length - 1]; cell(g, ce.x, ce.y - 2 * k, ce.w, ce.w, lastP, lastP ? 1 : 0, { t: 1 }); num(score, L.px + 82 * k, L.top + 23 * k, (score > 99 ? 27 : 34) * k * bp, '#ffd22e');
  for (let i = 0; i < maxH; i++) { const h = heartAt(i), on = i < hearts; heart(g, h.x + (hurt > 0 && !calm ? Math.sin(T * 50) * 3 * hurt * k : 0), h.y, h.r * (on && hearts === 1 ? 1 + Math.sin(T * 9) * .1 : 1), on); }
  if (mode === 'hunt' || mode === 'poster') wants.map((w, i) => [w, i]).sort((a, b) => (b[0]?.t || 0) - (a[0]?.t || 0)).forEach(([w, i]) => { if (!w || mode === 'poster' && i === view && flyIn > 0) return; const b = box(i), a = i || w.t > 0 && score ? clamp(w.t / 1.9, 0, 1) : 1, big = a < 1 ? 1 - ease(clamp((a - .68) / .32, 0, 1)) : 0, bw = b.w * (1 + .75 * big), hot = clamp(1 - w.left / 7, 0, 1), sh = hot > 0 && !calm ? Math.sin(T * 22) * .03 * hot : 0, low = port ? 1e9 : L.zoom.y - L.zoom.r - 6 * q - bw * 1.3, y0 = Math.min(b.y, Math.max(low, L.top)), x = Math.min(b.x + (y0 < b.y - 1 && i < 2 ? (b.w + 8 * q) * Math.min(1, big * 3) : 0), W - bw - 6), k = a < 1 ? back(clamp(w.t * 4, 0, 1)) : 1; poster(g, x, y0, bw, w.p, T, -.03 + sh, Math.max(.01, k));
    const f = clamp(w.left / w.max, 0, 1), y = b.y + bw * 1.3 - 5 * q; if (big < .1) { rr(g, x + bw * .06, y - 3 * q, bw * .88, 9 * q, 4.5 * q, INK); rr(g, x + bw * .06 + 2 * q, y - 1 * q, Math.max(5 * q, (bw * .88 - 4 * q) * f), 5 * q, 2.5 * q, f > .5 ? '#3ddc84' : f > .22 ? '#ffc629' : '#ff4a3d'); } });
  if (mode === 'hunt' || mode === 'poster') { disc(L.zoom, '#2f7df0', press.zoom, IC.zoom); disc(L.fire, '#f0403c', press.fire, IC.fire); if (wait > 0) { g.strokeStyle = '#17263fcc'; g.lineWidth = L.fire.r * .24; g.beginPath(); g.arc(L.fire.x, L.fire.y, L.fire.r * .78, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(wait / CFG.wrongWait, 0, 1)); g.stroke(); } }
  if (mode === 'poster' && wants[view]) { const b = box(view); g.fillStyle = `rgba(16,27,51,${.6 * flyIn})`; g.fillRect(0, 0, W, H); const bw = Math.min(W * .68, H * .56, 420), k = back(clamp(mt * 3.2, 0, 1)), w = lerp(b.w, bw, flyIn), x = lerp(b.x, (W - bw) / 2, flyIn), y = lerp(b.y, (H - bw * 1.3) / 2, flyIn); if (flyIn > 0) poster(g, x, y, w, wants[view].p, T, lerp(-.03, .03, flyIn), Math.max(.01, k)); }
}
function overlay() { // ของที่บินบนจอ
  for (const p of parts) if (p.k === 'taunt') { const a = back(clamp((1.7 - p.life) * 4, 0, 1)) * clamp(p.life * 4, 0, 1), r = 30 * q * Math.max(.01, a), x = p.x ? E.b - r - 8 * q : E.a + r + 8 * q, y = clamp(p.y, L.top + 90 * q, H - 60 * q); oval(g, x, y, r * 1.1, r * 1.1, p.heart ? '#ff4a3d' : '#ffc629'); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#8fdcf5'; g.fillRect(x - r, y - r, r * 2, r * 2); person(g, p.p, x, y + r * .2 + r * .5 * 3.06, r * .5, { bust: true, mood: 'laugh', t: T, tilt: calm ? 0 : Math.sin(T * 14) * .12 }); g.restore(); if (p.heart) heart(g, x + (p.x ? -1 : 1) * r * .9, y + r * .8, r * .42, 1, { broken: true }); }
  for (const f of flies) { const e = ease(clamp(f.t, 0, 1)); if (f.k === 'lost') { g.globalAlpha = 1 - f.t; heart(g, f.x, f.y + f.t * f.t * 120 * q, 16 * q * (1 + f.t), 1, { broken: true, rot: f.t * .6 }); g.globalAlpha = 1; continue; } const to = f.k === 'cell' ? { x: L.px + 23 * L.pk, y: L.top + 21 * L.pk } : heartAt(f.i), hold = f.k === 'slot' ? ease(clamp((f.t - .55) / .45, 0, 1)) : e, x = lerp(f.x, to.x, hold), y = lerp(f.y, to.y, hold) - Math.sin(hold * Math.PI) * 40 * q;
    if (f.k === 'cell') { const w = lerp(70 * q, 46 * L.pk, e); cell(g, x - w / 2, y - w / 2, w, w, f.p, 1, { t: T }); } else if (f.k === 'heart') heart(g, x, y, lerp(26, 12, e) * q);
    else { const r = lerp(34 * q * back(clamp(f.t * 5, 0, 1)) + .1, 12 * q, hold); g.save(); g.translate(x, y); g.rotate(T); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); poly(g, '#ffd22ebb', [0, 0], [-r * .3, -r * 2], [r * .3, -r * 2]); } g.restore(); heart(g, x, y, r); rr(g, x - r * .12, y - r * .42, r * .24, r * .9, r * .1, '#fff'); rr(g, x - r * .45, y - r * .09, r * .9, r * .24, r * .1, '#fff'); } }
  if (hurt > 0) { const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .7); v.addColorStop(0, 'rgba(240,40,50,0)'); v.addColorStop(1, `rgba(240,40,50,${hurt * .55})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
}
function edges(c) { // แสงเตือนฝั่งที่คนร้ายกำลังจะหนี และเสียงร้องที่อยู่นอกกล้อง
  if (mode !== 'hunt') return; for (const f of folk) if (f.guilty && f.leave && !f.net && !f.gone) { const R = f.vx > 0, x = R ? E.b : E.a, k = (.35 + .3 * Math.sin(T * 12)) * (calm ? .8 : 1), y = toScreen(c, headOf(f)).y, v = g.createRadialGradient(x, y, 0, x, y, 130 * q), col = f.want != null ? '255,50,50' : '255,180,30'; v.addColorStop(0, `rgba(${col},${k})`); v.addColorStop(1, `rgba(${col},0)`); g.fillStyle = v; g.fillRect(R ? x - 130 * q : x, y - 130 * q, 130 * q, 260 * q); }
  if (z < .9) return; const S = L.scope, mark = (p, draw) => { const h = toScreen(c, p); if (Math.hypot(h.x - S.x, h.y - S.y) < S.r * .9) return; const a = Math.atan2(h.y - S.y, h.x - S.x), r = S.r * (.8 + Math.sin(T * 8) * .02), x = S.x + Math.cos(a) * r, y = S.y + Math.sin(a) * r, s = 19 * q; g.save(); g.translate(x, y); g.save(); g.rotate(a); poly(g, '#fff', [s * 1.75, 0], [s * .5, -s * .8], [s * .5, s * .8]); g.restore(); oval(g, 0, 0, s, s, '#fff'); g.scale(s, s); draw(g); g.restore(); };
  for (const f of folk) if (f.bub && f.bub.t < 3.5) mark(headOf(f), g => { rr(g, -.14, -.62, .28, .74, .12, '#e5322d'); oval(g, 0, .42, .18, .18, '#e5322d'); }); if (bonus) mark(bonus, g => heart(g, 0, 0, .55));
}
function guide(c) { // มือสอนเล่น เฉพาะคนร้ายคนแรก
  if (mode !== 'hunt' || shot || wait > 0 || !wants[0]) return; const C = wants[0].f; if (hidden(C)) return; const h = toScreen(c, headOf(C)), tap = T % .9 < .35, S = L.scope;
  if (z > .9 && Math.hypot(h.x - S.x, h.y - S.y) > S.r * .8 && (!everCatch || idle > CFG.hintAfter && score < CFG.hintUntil)) { const a = Math.atan2(h.y - S.y, h.x - S.x), r = S.r * (.76 + Math.sin(T * 6) * .03); g.save(); g.translate(S.x + Math.cos(a) * r, S.y + Math.sin(a) * r); g.rotate(a); const s = 22 * q; const tri = (k, f) => poly(g, f, [s * k, 0], [-s * .7 * k, -s * .9 * k], [-s * .35 * k, 0], [-s * .7 * k, s * .9 * k]); tri(1.35, INK); tri(1, '#ffd22e'); g.restore(); }
  if (everCatch || best > 0) return;
  if (locked === C) hand(g, L.fire.x + 6, L.fire.y + 4, 1.1 * q, tap); else if (!everZoom) hand(g, L.zoom.x + 6, L.zoom.y + 4, 1.1 * q, tap);
  else if (zoomed && idle > 1.5) { const k = (T * .55) % 1, a = Math.atan2(h.y - S.y, h.x - S.x) + (CFG.invert ? Math.PI : 0), d = (k - .3) * 110 * q; g.globalAlpha = Math.min(1, (1 - k) * 4); hand(g, S.x + Math.cos(a) * d, S.y + 40 * q + Math.sin(a) * d, 1.1 * q, true); g.globalAlpha = 1; } else if (!zoomed && idle > 2) hand(g, h.x, h.y, 1.1 * q, tap);
}
function title(a, b, y, s) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.save(); g.translate(W / 2, y); g.rotate(-.03); g.font = `600 ${s}px Mitr, 'Noto Sans Thai', Thonburi, sans-serif`; const wa = g.measureText(a).width, wb = g.measureText(b).width, gp = s * .42; [[a, port ? 0 : -(wb + gp) / 2, 0, '#fff'], [b, port ? 0 : (wa + gp) / 2, port ? s * 1.22 : 0, '#ffd22e']].forEach(([t, dx, dy, c]) => { g.font = `600 ${s}px Mitr, 'Noto Sans Thai', Thonburi, sans-serif`; g.strokeStyle = INK; g.lineWidth = s * .28; g.strokeText(t, dx, dy + s * .06); g.strokeText(t, dx, dy); g.fillStyle = c; g.fillText(t, dx, dy); }); g.restore(); }
function officer(x, y, s) { person(g, COP, x, y, s, { t: T, look: .6 }); g.save(); g.translate(x + s * .35, y - s * 1.62 + Math.sin(T * 2.2 + 2.7) * s * .03); g.rotate(-.2); const k = s * .021; g.scale(k, k); rifleSide(g); oval(g, 2, 9, 11, 10, COP.skin); oval(g, 52, 8, 11, 10, COP.skin); g.restore(); }
function bestTag(x, y, k) { if (!best) return; g.font = `600 ${28 * k}px Mitr, sans-serif`; const w = g.measureText(String(best)).width + 58 * k; rr(g, x - w / 2, y - 21 * k, w, 42 * k, 21 * k, '#17263fcc'); crown(g, x - w / 2 + 25 * k, y + 1 * k, 12 * k); num(best, x + 18 * k, y + 1 * k, 27 * k, '#ffd22e'); }
function draw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); const c = cam(); g.fillStyle = '#101b33'; g.fillRect(0, 0, W, H); g.save(); g.translate(c.fx, c.fy); g.scale(c.s, c.s); g.translate(-aim.x, -aim.y); world(c); g.restore();
  const playing = mode === 'hunt'; if (playing && z > 0) scopeFrame(c);
  if (playing && z < 1) { const p = { x: W / 2, y: H - ins.b + (port ? 14 : 74) * q }, a = clamp(Math.atan2(aim.x - p.x, p.y - aim.y), -1, 1); g.save(); g.translate(p.x, p.y + z * 220 * q); g.rotate(a); g.scale(q * .82, q * .82); rifle(g, T, kick); g.restore(); }
  if (playing) { reticle(c); if (shot) { const e = shot.f ? headOf(shot.f) : shot, to = toScreen(c, e), x0 = W / 2 + (aim.x - W / 2) * .2 * (1 - z), y0 = H - (z > .5 ? 0 : 140 * q), t = shot.t; net(g, lerp(x0, to.x, t), lerp(y0, to.y, t) - Math.sin(t * Math.PI) * 30 * q, lerp(12 * q, U * 2.1 * c.s, t), t * 5); } }
  if (mode === 'home') { g.fillStyle = '#10255022'; g.fillRect(0, 0, W, H); const s = port ? Math.min(W * .145, H * .088) : H * .15; if (port) officer(W * .47, H * .605, Math.min(W * .13, H * .062)); else officer(W * .2, H * .93, H * .145); title('ตำรวจ', 'สไนเปอร์', ins.t + (port ? H * .075 + s * .4 : s * .85), s); const b = L.play, k = 1 + (calm ? 0 : Math.sin(T * 4) * .035); disc({ ...b, r: b.r * k }, '#f0403c', press.play, IC.play); if (port) bestTag(W / 2, b.y + b.r + 32 * q, q * .9); else bestTag(b.x + b.r + 70 * q, b.y, q); L.badges.forEach((b, i) => shield(g, b.x, b.y, b.r * (press['b' + i] ? .9 : 1), seen.has(i), i, T)); small(L.mute, 'mute', IC.sound); if (canFull()) small(L.full, 'full', IC.full); }
  if (playing || mode === 'poster') { edges(c); hud(c); guide(c); overlay(); }
  if (mode === 'travel') travel(); if (mode === 'over') over();
  if (paused) { g.fillStyle = '#101b33b8'; g.fillRect(0, 0, W, H); const b = pauseBtns(); disc(b.play, '#f0403c', press.play, IC.play); small(b.home, 'home', IC.home); if (canFull()) small(b.full, 'full', IC.full); }
}
const pauseBtns = () => { const f = canFull(), y = H * .44 + 122 * q; return { play: { x: W / 2, y: H * .44, r: 62 * q }, home: { x: W / 2 - (f ? 48 * q : 0), y, r: 36 * q }, full: { x: W / 2 + 48 * q, y, r: 36 * q } }; };
function travel() { // ย้ายฉาก
  const big = Math.hypot(W, H) / 2 + 20, open = mt < .75 ? 1 - ease(clamp(mt / .6, 0, 1)) : ease(clamp((mt - 1.75) / .5, 0, 1)), cx = W / 2, cy = H / 2, r = Math.min(W, H) * .25; hud(cam()); g.fillStyle = '#17306e'; g.beginPath(); g.rect(-5, -5, W + 10, H + 10); g.arc(cx, cy, Math.max(0, big * open), 0, TAU, true); g.fill();
  if (mt > .45 && mt < 1.9) { const k = Math.max(.01, back(clamp((mt - .45) * 3.5, 0, 1)) * clamp((1.9 - mt) * 6, 0, 1)); g.save(); g.translate(cx, cy); g.rotate(calm ? 0 : T * .3); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); poly(g, '#ffd22e33', [0, 0], [-r * .3, -r * 2.2 * k], [r * .3, -r * 2.2 * k]); } g.restore(); shield(g, cx, cy, r * k, false, moved ? place : (place + 1) % PLACES.length, T); }
}
const overBtns = () => port ? { again: { x: W / 2 + 44 * q, y: H - ins.b - 78 * q, r: 54 * q }, home: { x: W / 2 - 72 * q, y: H - ins.b - 78 * q, r: 36 * q } } : { again: { x: W - ins.r - 90 * q, y: H * .5, r: 52 * q }, home: { x: W - ins.r - 90 * q, y: H * .82, r: 32 * q } };
function over() {
  const a = clamp((mt - .7) * 2.5, 0, 1); if (mt < .9) { hud(cam()); overlay(); } g.fillStyle = `rgba(20,40,90,${.86 * a})`; g.fillRect(0, 0, W, H); if (mt < .8) return; const cx = port ? W / 2 : (W - 160 * q) / 2, k = Math.max(.01, back(clamp((mt - .8) * 2.4, 0, 1))), s = Math.min(port ? W * .34 : H * .32, 190), cy = port ? ins.t + H * .17 + s * .1 : Math.max(H * .24, s * .98 + ins.t);
  g.save(); g.translate(cx, cy); g.rotate(calm ? 0 : T * .12); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); poly(g, record ? '#ffd22e55' : '#ffffff1f', [0, 0], [-s * .24, -s * 1.35 * k], [s * .24, -s * 1.35 * k]); } g.restore();
  const n = Math.round(score * clamp((mt - .9) / .9, 0, 1)); num(n, cx, cy, s * k, '#fff'); if (record) crown(g, cx, cy - s * .72, s * .2 * k); else bestTag(cx, cy + s * .72, q * 1.05);
  const N = jailed.length, per = port ? 5 : Math.min(8, Math.max(5, N)), avail = (port ? W : W - 200 * q) - 40 * q, y0 = cy + s * (record ? .62 : .72) + 34 * q, yMax = (port ? overBtns().again.y - 78 * q : H - 14 * q) - y0, rowsN = Math.max(1, Math.ceil(N / per)), w = Math.max(20, Math.min(avail / per - 8, yMax / rowsN - 8, 78 * q)); jailed.forEach((p, i) => { const b = back(clamp((mt - 1.1 - i * .07) * 4, 0, 1)), r = Math.floor(i / per), m = Math.min(per, N - r * per), x = cx + (i % per - (m - 1) / 2) * (w + 8); if (b > .02) { rr(g, x - w / 2 - 3, y0 + r * (w + 9) - 3, w + 6, w + 6, w * .14, '#fff'); cell(g, x - w / 2, y0 + r * (w + 9), w, w, p, 1, { t: T + i, look: Math.sin(T + i) }); } });
  for (const p of parts) if (p.k === 'conf') { g.save(); g.translate(p.x, p.y); g.rotate(p.a); rr(g, -p.r, -p.r / 2, p.r * 2, p.r, 2, p.c); g.restore(); }
  if (mt > 1.6) { const b = overBtns(); disc(b.again, '#f0403c', press.again, IC.play); small(b.home, 'home', IC.home); }
}
let last = 0;
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; if (!paused) { update(dt); Snd.tick(); } draw(); }

/* ---------- เต็มจอ ---------- */
const root = document.documentElement, isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const canFull = () => fullTried !== 'no' && !!((document.fullscreenEnabled && root.requestFullscreen) || (document.webkitFullscreenEnabled && root.webkitRequestFullscreen)); let fullTried = '';
function enterFull() { if (!canFull() || isFull()) return; try { const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }); p?.catch?.(() => { fullTried = 'no'; }); } catch { fullTried = 'no'; } }
function leaveFull() { try { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); p?.catch?.(() => {}); } catch {} }

/* ---------- นิ้ว ---------- */
const at = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }, on = (b, p, k = 1.15) => Math.hypot(b.x - p.x, b.y - p.y) < b.r * k;
const poster_at = p => wants.findIndex((w, i) => { const b = box(i); return w && p.x > b.x - 4 && p.x < b.x + b.w + 4 && p.y > b.y - 4 && p.y < b.y + b.w * 1.36; });
function button(p) {
  if (paused) { const b = pauseBtns(); return on(b.play, p) ? 'play' : on(b.home, p, 1.25) ? 'home' : canFull() && on(b.full, p, 1.25) ? 'full' : null; }
  if (mode === 'home') { if (on(L.play, p)) return 'play'; const i = L.badges.findIndex(b => on(b, p)); if (i >= 0) return 'b' + i; return on(L.mute, p, 1.3) ? 'mute' : canFull() && on(L.full, p, 1.3) ? 'full' : null; }
  if (mode === 'over') { const b = overBtns(); return mt < 1.6 ? null : on(b.again, p) ? 'again' : on(b.home, p, 1.3) ? 'home' : null; }
  if (on(L.pause, p, 1.25)) return 'pause'; if (on(L.mute, p, 1.25)) return 'mute'; if (mode === 'hunt') { if (on(L.fire, p, 1.18)) return 'fire'; if (on(L.zoom, p, 1.2)) return 'zoom'; const i = poster_at(p); if (i >= 0) return 'poster' + i; } return null;
}
const touch = matchMedia('(pointer:coarse)').matches, startAt = i => { Snd.play('tap'); if (touch && fullOK) enterFull(); begin(i); };
const ACT = { // ทำตอนปล่อยนิ้ว ยกเว้นยิงกับซูมที่ทำทันที
  play() { if (paused) return setPause(false); startAt(0); }, again() { startAt(place); }, home() { paused = false; home(); }, pause() { setPause(true); }, mute() { Snd.toggle(); Snd.play('tap'); },
  full() { Snd.play('tap'); fullOK = !isFull(); store.set('ps-full', fullOK ? '1' : '0'); if (fullOK) enterFull(); else leaveFull(); },
};
for (let i = 0; i < 3; i++) ACT['poster' + i] = () => { if (!wants[i]) return; view = i; zoomed = false; z = 0; go('poster'); Snd.play('poster'); }; // แตะป้ายเพื่อดูใหญ่ เกมหยุดรอ
PLACES.forEach((_, i) => { ACT['b' + i] = () => startAt(i); });
function setPause(v) { SITE.pause(v, () => ({ ...pauseBtns(), ...(canFull() ? {} : { full: null }) })); paused = v; ptr.clear(); press = {}; if (v) Snd.suspend(); else Snd.unlock(); }
function down(id, p) {
  const b = button(p); if (b) { ptr.set(id, { btn: b }); press[b] = true; if (b === 'fire') shoot(); if (b === 'zoom') toggleZoom(); return; }
  if (paused) return; if (mode === 'poster' && mt > .7) { mt = Math.max(mt, 2.1); return; }
  if (mode !== 'hunt' || ptr.has('aim')) return; ptr.set('aim', { id, x: p.x, y: p.y, sx: p.x, sy: p.y, moving: false }); idle = Math.min(idle, CFG.hintAfter + 3);
}
function move(id, p) {
  const a = ptr.get('aim'); if (!a || a.id !== id || mode !== 'hunt') return; const dx = p.x - a.x, dy = p.y - a.y; a.x = p.x; a.y = p.y; if (!a.moving && Math.hypot(p.x - a.sx, p.y - a.sy) < 9) return; a.moving = true; goal = null; dragged += Math.hypot(dx, dy);
  if (zoomed) { const k = CFG.dragSpeed / CFG.zoom * (CFG.invert ? -1 : 1) * (locked ? .7 : 1); aim.x += dx * k; aim.y += dy * k; } else { aim.x = p.x; aim.y = p.y - 34 * q; } // เล็งเหนือนิ้ว จะได้ไม่บัง
}
function up(id, p) {
  const o = ptr.get(id); if (o) { ptr.delete(id); press[o.btn] = false; if (p && ACT[o.btn] && button(p) === o.btn) ACT[o.btn](); return; }
  const a = ptr.get('aim'); if (a && a.id === id) { ptr.delete('aim'); if (p && !a.moving && mode === 'hunt') { const c = cam(), w = { x: aim.x + (p.x - c.fx) / c.s, y: aim.y + (p.y - c.fy) / c.s }, f = near(w.x, w.y, CFG.assist * 1.1); goal = f ? { f } : w; } } // แตะ = ให้กล้องเลื่อนไปตรงนั้น
}
cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} down(e.pointerId, at(e)); });
cv.addEventListener('pointermove', e => move(e.pointerId, at(e)));
cv.addEventListener('pointerup', e => { Snd.unlock(); up(e.pointerId, at(e)); });
cv.addEventListener('pointercancel', e => up(e.pointerId, null));
for (const n of ['touchend', 'click', 'keydown']) addEventListener(n, () => Snd.unlock(), true); // เสียงเปิดได้หลังแตะเท่านั้น
for (const n of ['touchstart', 'touchmove']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
for (const n of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => e.preventDefault());
addEventListener('keydown', e => { const s = zoomed ? 6 : 14, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (mode === 'hunt' && !paused) { if (d) { goal = null; aim.x += d[0]; aim.y += d[1]; } else if (e.key === ' ') shoot(); else if (/^z$/i.test(e.key) && !e.repeat) toggleZoom(); else if (e.key === 'Escape') setPause(true); else return; e.preventDefault(); } else if (e.key === 'Enter' && !e.repeat) { if (paused || mode === 'home') ACT.play(); else if (mode === 'over' && mt > 1.6) ACT.again(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { ptr.clear(); press = {}; if (mode !== 'home' && mode !== 'over') setPause(true); else Snd.suspend(); } });
addEventListener('blur', () => { ptr.clear(); press = {}; }); addEventListener('resize', resize);
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { ptr.clear(); press = {}; resize(); });

function start(d) { resize(); home(); if (d?.v === 3 && d.playing && PLACES[d.place] && d.hearts > 0) { begin(d.place, d); setPause(true); } requestAnimationFrame(frame); }
window.claude?.hot?.snapshot?.(() => ({ v: 3, playing: !['home', 'over'].includes(mode), place, score, hearts, maxH, run, jailed }));
try { document.fonts?.load('600 40px Mitr', 'ตำรวจ'); } catch {}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
SITE.ready(v => { best = Math.max(best, v); });
window.dbg = { end: e => { e.c.vx = 0; e.c.busy = true; e.c.net = .001; endCrime(e, true); }, get s() { return { mode, mt, place, score, hearts, maxH, run, best, record, W, H, U, q, L, P, room, aim, zoomed, z, locked, folk, wants, evs, stuff, bonus, jailed, paused, wait, idle, scene, seen, goal, shot, flies, heartWait, snd: Snd.state, E, port }; }, headOf, sig, far, begin, cam, toScreen, box, crime, crowd, hidden, set(o) { if ('score' in o) score = o.score; if ('hearts' in o) hearts = o.hearts; if ('maxH' in o) maxH = o.maxH; if ('run' in o) run = o.run; if ('heartWait' in o) heartWait = o.heartWait; if ('evWait' in o) evWait = o.evWait; if ('everCatch' in o) everCatch = o.everCatch; if ('bag' in o) bag = o.bag; if ('trickWait' in o) trickWait = o.trickWait; if ('place' in o) place = o.place; } };
}
