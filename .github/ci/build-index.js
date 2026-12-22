// สร้าง data/index.json จากไฟล์ใน data/ (รันเอง: node .github/ci/build-index.js · ตรวจอย่างเดียว: --check)
// pages.yml รันซ้ำตอน deploy ทุกครั้ง ถึงลืมรันก็ไม่พัง แต่ check-site จะเตือน
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.resolve(__dirname, '..', '..'), data = path.join(root, 'data'), out = path.join(data, 'index.json');
const hash = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 7);

function build() {
  const idx = { generated: '', periods: {}, source: {}, exams: {} };
  for (const g of fs.readdirSync(data).filter((d) => /^p[1-6]$/.test(d)).sort()) {
    for (const f of fs.readdirSync(path.join(data, g)).filter((x) => /^t[12]-(mid|final)\.json$/.test(x)).sort()) {
      const p = f.replace('.json', ''), file = path.join(data, g, f);
      let src = 'school';
      try { src = JSON.parse(fs.readFileSync(file, 'utf8')).source || 'school'; } catch (e) { continue; }
      (idx.periods[g] = idx.periods[g] || {})[p] = hash(file);
      (idx.source[g] = idx.source[g] || {})[p] = src;
    }
  }
  const ex = path.join(data, 'exams');
  if (fs.existsSync(ex)) for (const f of fs.readdirSync(ex).filter((x) => /^\d{4}\.json$/.test(x)).sort()) idx.exams[f.slice(0, 4)] = hash(path.join(ex, f));
  const gm = path.join(data, 'games');
  idx.games = {}; // ค่าของแต่ละเกม data/games/<id>.json
  if (fs.existsSync(gm)) for (const f of fs.readdirSync(gm).filter((x) => /^[a-z]+\.json$/.test(x)).sort()) idx.games[f.replace('.json', '')] = hash(path.join(gm, f));
  idx.catalog = hash(path.join(data, 'catalog.json'));
  return idx;
}
const strip = (o) => JSON.stringify(['catalog', 'games', 'periods', 'source', 'exams'].map((k) => o[k]));
const idx = build();
let old = null;
try { old = JSON.parse(fs.readFileSync(out, 'utf8')); } catch (e) { /* ยังไม่มี */ }
const same = old && strip(old) === strip(idx);
if (process.argv.includes('--check')) {
  if (!same) { console.error('data/index.json ไม่ตรงกับไฟล์ใน data/ - รัน node .github/ci/build-index.js แล้ว commit'); process.exit(1); }
  console.log('✓ data/index.json ตรงกับ data/');
} else {
  idx.generated = same ? old.generated : new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const order = { generated: idx.generated, catalog: idx.catalog, games: idx.games, periods: idx.periods, source: idx.source, exams: idx.exams };
  fs.writeFileSync(out, JSON.stringify(order, null, 1) + '\n');
  console.log(same ? 'data/index.json ไม่เปลี่ยน' : 'เขียน data/index.json ใหม่');
}
