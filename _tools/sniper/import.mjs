// เอาเกมตำรวจสไนเปอร์รุ่นใหม่เข้าเว็บ
//   node _tools/sniper/import.mjs <โฟลเดอร์เกมต้นฉบับ>          ก๊อปไฟล์เกม ใส่จุดต่อกับเว็บ แล้วเทียบค่าความยาก
//   node _tools/sniper/import.mjs <โฟลเดอร์เกมต้นฉบับ> --check   เทียบอย่างเดียว ไม่เขียนไฟล์
// ต้นฉบับคือโฟลเดอร์ที่มี index.html config.js game.js … ของเกมตัวเต็ม ห้ามแก้ assets/sniper/{game,mall,people,scenes,sound}.js เอง เพราะรอบหน้าจะถูกเขียนทับ
// ไฟล์ของเว็บที่ไม่ถูกทับ: assets/sniper.js assets/sniper/index.html assets/sniper/site.js data/games/sniper.json
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), src = process.argv[2], dry = process.argv.includes('--check');
if (!src) { console.error('บอกโฟลเดอร์เกมต้นฉบับด้วย'); process.exit(2); }
const read = f => fs.readFileSync(path.join(src, f), 'utf8'), FILES = ['sound', 'people', 'scenes', 'mall', 'game'], bad = [];

// 1) จุดต่อกับเว็บใน game.js ทุกจุดต้องเจอที่เดียวพอดี ถ้าต้นฉบับเปลี่ยนจนหาไม่เจอจะหยุด ไม่เดาเอง
const PATCH = [
  ['สถิติและค่าที่จำไว้', /const store = \{ get\(k\).*?\}, set\(k, v\).*?\} \};/, () => 'const store = SITE.store;'],
  ['บอกเว็บว่าอยู่หน้าไหน', 'function go(m) { mode = m;', () => 'function go(m) { SITE.mode(m); mode = m;'],
  ['หัวใจหมด ส่งคะแนน', 'function finish() {', s => s + ' SITE.over(score);'],
  ['เว้นที่ให้ปุ่มออก', 'full: { x: ins.l + 14 * q + r, y: top + r, r }', () => 'full: { x: ins.l + 72 * q + r, y: top + r, r }'],
  ['หยุดเกมและที่วางปุ่มในหน้าหยุด', 'function setPause(v) { paused = v;', () => 'function setPause(v) { SITE.pause(v, () => ({ ...pauseBtns(), ...(canFull() ? {} : { full: null }) })); paused = v;'],
  ['สถิติที่โหลดมาทีหลัง', 'window.dbg = {', s => 'SITE.ready(v => { best = Math.max(best, v); });\n' + s],
];
let game = read('game.js');
for (const [name, find, to] of PATCH) {
  const n = typeof find === 'string' ? game.split(find).length - 1 : [...game.matchAll(new RegExp(find.source, 'g'))].length;
  if (n !== 1) bad.push(`game.js: จุดต่อ "${name}" เจอ ${n} ที่ ต้องเจอ 1 ที่`); else game = game.replace(find, to);
}

// 2) หน้าเว็บของเกมต้องเรียกไฟล์ชุดเดิม ถ้ามีไฟล์ใหม่ต้องเพิ่มใน FILES และใน assets/sniper/index.html
const used = [...read('index.html').matchAll(/<script src="([a-z]+)\.js"/g)].map(m => m[1]).filter(f => f !== 'config');
if (used.join() !== FILES.join()) bad.push(`index.html เรียก ${used.join(' ')} แต่เว็บรู้จัก ${FILES.join(' ')}`);

// 3) ค่าใน data/games/sniper.json ต้องได้เท่ากับ config.js ของต้นฉบับทุกช่วง
const box = vm.createContext({}), want = vm.runInContext(read('config.js') + '\n;({ CFG, PLACES })', box);
const web = { window: {}, document: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/sniper.js'), 'utf8'), web);
const G = web.window.Games.sniper, got = G.rules(JSON.parse(fs.readFileSync(path.join(root, 'data/games/sniper.json'), 'utf8'))), J = JSON.stringify;
for (const k of new Set([...Object.keys(want.CFG), ...Object.keys(got.cfg)])) {
  const a = want.CFG[k], b = got.cfg[k];
  if (b === undefined) bad.push(`config.js มี ${k} ใหม่ ต้องเพิ่มใน sniper.json และใน SHAPE ของ assets/sniper.js`);
  else if (a === undefined) bad.push(`config.js ไม่มี ${k} แล้ว`);
  else if (typeof a === 'function') { for (let n = 0; n <= 600; n++) { const x = a(n), y = b(n), same = typeof x === 'number' ? Math.abs(x - y) < 1e-9 : J(x) === J(y); if (!same) { bad.push(`${k} ที่ n=${n}: ต้นฉบับ ${J(x)} แต่เว็บ ${J(y)}`); break; } } }
  else if (J(a) !== J(b)) bad.push(`${k}: ต้นฉบับ ${J(a)} แต่เว็บ ${J(b)}`);
}
if (J(want.PLACES) !== J(got.places)) bad.push('places ไม่ตรงกับ PLACES ใน config.js');

if (bad.length) { console.error('ยังไม่ได้เขียนไฟล์:\n- ' + bad.join('\n- ')); process.exit(1); }
if (!dry) for (const f of FILES) fs.writeFileSync(path.join(root, 'assets/sniper', f + '.js'), f === 'game' ? game : read(f + '.js'));
console.log(dry ? 'ตรงกันทุกค่า ใส่จุดต่อได้ครบ' : `เขียน ${FILES.length} ไฟล์แล้ว ค่าความยากตรงกับต้นฉบับทุกค่า`);
