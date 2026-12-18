// ตรวจเว็บทบทวนก่อน merge (รันใน GitHub Actions และรันเองในเครื่องได้: node .github/ci/check-site.js)
// 1) ไฟล์ที่ index.html เรียก (script/css) ต้องมีจริง
// 2) assets/*.js ทุกไฟล์ต้อง syntax ถูก
// 3) assets/data.js ต้องตรงกับ data/**/*.json (ลืมรัน _tools/build_data.py จะไม่ผ่าน)
// 4) ข้อสอบทุกข้อต้องครบ: มีโจทย์ มีตัวเลือก/เฉลยที่ถูกต้อง
// 5) รูปที่ข้อสอบอ้างถึง (fig, img) ต้องมีจริง
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..', '..');
const errors = [];
const fail = (msg) => errors.push(msg);
const rel = (p) => path.relative(root, p).split(path.sep).join('/');

// ---------- 1) ไฟล์ที่ index.html อ้างถึง ----------
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1])
  .filter((u) => !/^(https?:|data:|mailto:)/.test(u));
for (const u of refs) {
  if (!fs.existsSync(path.join(root, u))) fail(`index.html อ้างถึงไฟล์ที่ไม่มี: ${u}`);
}
console.log(`✓ index.html อ้างถึง ${refs.length} ไฟล์`);

// ---------- 2) syntax ของ assets/*.js ----------
const jsFiles = fs.readdirSync(path.join(root, 'assets')).filter((f) => f.endsWith('.js'));
for (const f of jsFiles) {
  const code = fs.readFileSync(path.join(root, 'assets', f), 'utf8');
  try { new vm.Script(code, { filename: `assets/${f}` }); }
  catch (e) { fail(`assets/${f}: syntax ผิด - ${e.message}`); }
}
console.log(`✓ ตรวจ syntax ${jsFiles.length} ไฟล์ JS`);

// ---------- 3) data.js ตรงกับ JSON ----------
function listJson(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? listJson(p) : d.name.endsWith('.json') ? [p] : [];
  });
}
const jsonFiles = listJson(path.join(root, 'data')).sort();
const fromJson = {};
for (const f of jsonFiles) {
  try { fromJson[rel(f)] = JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch (e) { fail(`${rel(f)}: JSON เสีย - ${e.message}`); }
}
const ctx = { window: {} };
vm.createContext(ctx);
try { vm.runInContext(fs.readFileSync(path.join(root, 'assets/data.js'), 'utf8'), ctx); } catch (e) { /* แจ้งในข้อ 2 แล้ว */ }
const bundled = ctx.window.SITE_DATA || {};
const sameKeys = JSON.stringify(Object.keys(bundled).sort()) === JSON.stringify(Object.keys(fromJson).sort());
if (!sameKeys || Object.keys(fromJson).some((k) => JSON.stringify(bundled[k]) !== JSON.stringify(fromJson[k]))) {
  fail('assets/data.js ไม่ตรงกับไฟล์ใน data/ - รัน python _tools/build_data.py แล้ว commit ใหม่');
} else {
  console.log(`✓ assets/data.js ตรงกับ data/ (${jsonFiles.length} ไฟล์)`);
}

// ---------- 5 เตรียม) โหลดรูปวาด SVG จาก figs*.js ----------
const figCtx = { window: {}, console };
figCtx.window.window = figCtx.window;
vm.createContext(figCtx);
for (const f of ['figs.js', 'figs2.js', 'figs3.js']) {
  try { vm.runInContext(`(function(window){${fs.readFileSync(path.join(root, 'assets', f), 'utf8')}\n})(window)`, figCtx); }
  catch (e) { fail(`โหลด assets/${f} ไม่ได้ - ${e.message}`); }
}
const W = figCtx.window;
const hasFig = (id) => {
  try { return !!((W.FIGS && W.FIGS[id]) || (W.FIGFN && W.FIGFN(id))); } catch (e) { return false; }
};

// ---------- 4) และ 5) ตรวจข้อสอบทุกข้อ ----------
const isInt = Number.isInteger;
let count = 0;
function checkQuestion(q, where) {
  count++;
  const t = q.type || (q.choices ? 'mcq' : 'unknown');
  const bad = (m) => fail(`${where}: ${m} | โจทย์: ${String(q.q).slice(0, 60)}`);
  // sort / order มีข้อความตั้งต้นให้ในเว็บ จึงเว้นโจทย์ว่างได้
  if (!['sort', 'order'].includes(t) && (typeof q.q !== 'string' || !q.q.trim())) bad('ไม่มีโจทย์');
  switch (t) {
    case 'mcq':
    case 'pick':
      if (!Array.isArray(q.choices) || q.choices.length < 2) bad('ตัวเลือกน้อยกว่า 2');
      else if (!isInt(q.answer) || q.answer < 0 || q.answer >= q.choices.length) bad(`เฉลย ${q.answer} ไม่อยู่ในช่วงตัวเลือก`);
      else if (q.choices.some((c) => String(c).trim() === '')) bad('มีตัวเลือกว่าง');
      break;
    case 'number':
      if (!(typeof q.answer === 'number' || /^-?\d+(\.\d+)?(\/\d+)?$/.test(String(q.answer)))) bad(`เฉลยตัวเลขไม่ถูกรูปแบบ: ${q.answer}`);
      break;
    case 'sort':
      if (!Array.isArray(q.groups) || q.groups.length < 2) bad('กลุ่มน้อยกว่า 2');
      else if (!Array.isArray(q.items) || !q.items.length) bad('ไม่มีของให้จัดกลุ่ม');
      else q.items.forEach((it) => { if (!Array.isArray(it) || !isInt(it[1]) || it[1] < 0 || it[1] >= q.groups.length) bad(`จัดกลุ่มผิด: ${JSON.stringify(it)}`); });
      break;
    case 'order':
      if (!Array.isArray(q.items) || q.items.length < 2) bad('ข้อเรียงลำดับต้องมีอย่างน้อย 2 ขั้น');
      break;
    default:
      bad(`ไม่รู้จักชนิดข้อ "${t}"`);
  }
  if (q.fig && !hasFig(q.fig)) bad(`ไม่พบรูปวาด fig "${q.fig}"`);
  if (q.img) {
    for (let p of [].concat(q.img)) {
      if (typeof p === 'string') p = { src: p };
      if (/^https?:/.test(p.src)) continue;
      const file = /^assets\//.test(p.src) ? p.src : `assets/story/${p.src}`;
      if (!fs.existsSync(path.join(root, file))) bad(`ไม่พบรูป ${file}`);
    }
  }
}
function walk(x, where) {
  if (Array.isArray(x)) x.forEach((v, i) => walk(v, `${where}[${i}]`));
  else if (x && typeof x === 'object') {
    if ('q' in x) checkQuestion(x, where);
    for (const [k, v] of Object.entries(x)) walk(v, `${where}.${k}`);
  }
}
for (const [file, data] of Object.entries(fromJson)) walk(data, file);
console.log(`✓ ตรวจข้อสอบ ${count} ข้อ`);

// ---------- สรุป ----------
if (errors.length) {
  console.error(`\n✗ พบปัญหา ${errors.length} จุด:`);
  for (const e of errors.slice(0, 200)) console.error('  - ' + e);
  // ทำเป็น annotation ให้เห็นในหน้า PR (GitHub Actions)
  if (process.env.GITHUB_ACTIONS) for (const e of errors.slice(0, 50)) console.log(`::error::${e}`);
  process.exit(1);
}
console.log('\nทุกอย่างผ่าน ✅');
