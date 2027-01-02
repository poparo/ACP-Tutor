// ตรวจเว็บทบทวนก่อน merge (รันใน GitHub Actions และรันเองในเครื่องได้: node .github/ci/check-site.js)
// 1) ไฟล์ที่ index.html เรียก (script/css) ต้องมีจริง
// 2) assets/*.js, assets/lift/*.js assets/sniper/*.js และ assets/chase/ assets/mini/ assets/build/ assets/rift/ assets/playground/ ทุกไฟล์ต้อง syntax ถูก
// 3) ไฟล์ข้อมูลถูกตาม docs/content-spec.md และ data/index.json ไม่ค้าง
// 4) ข้อสอบทุกข้อต้องครบ: มีโจทย์ มีตัวเลือก/เฉลยที่ถูกต้อง
// 5) รูปที่ข้อสอบอ้างถึง (fig, img) ต้องมีจริง
// 6) ข้อความเว็บทุกข้อความมีคำแปลอังกฤษใน assets/lang.js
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
// manifest (ติดตั้งเป็นแอป): JSON ถูก, ไอคอนมีจริง, มี 192 กับ 512
try {
  const man = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  for (const i of man.icons || []) if (!fs.existsSync(path.join(root, i.src))) fail(`manifest อ้างถึงไอคอนที่ไม่มี: ${i.src}`);
  for (const z of ['192x192', '512x512']) if (!(man.icons || []).some((i) => i.sizes === z && i.purpose === 'any')) fail(`manifest ไม่มีไอคอน ${z}`);
} catch (e) { fail(`manifest.webmanifest: ${e.message}`); }

// ---------- 2) syntax ของ assets/*.js ----------
const jsFiles = ['', 'lift/', 'sniper/', 'chase/', 'chase/js/', 'mini/', 'build/', 'build/js/', 'rift/', 'rift/js/', 'playground/', 'playground/js/'].flatMap((d) => fs.readdirSync(path.join(root, 'assets', d)).filter((f) => f.endsWith('.js')).map((f) => d + f));
for (const f of jsFiles) {
  const code = fs.readFileSync(path.join(root, 'assets', f), 'utf8');
  try { new vm.Script(code, { filename: `assets/${f}` }); }
  catch (e) { fail(`assets/${f}: syntax ผิด - ${e.message}`); }
}
console.log(`✓ ตรวจ syntax ${jsFiles.length} ไฟล์ JS`);

// ---------- 6) คำแปลใน assets/lang.js ----------
{
  const box = { document: { documentElement: {}, getElementById: () => null }, localStorage: { getItem: () => null, setItem() {} } };
  box.window = box;
  try {
    vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/lang.js'), 'utf8'), box);
    const keys = new Set(['app.js', 'ui.js', 'lang.js'].flatMap((f) => [...fs.readFileSync(path.join(root, 'assets', f), 'utf8').matchAll(/(?<![\w.$])(?:tl|K|t)\('((?:[^'\\]|\\.)*[\u0E00-\u0E7F](?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\(.)/g, '$1'))));
    for (const k of keys) if (!box.LANG.has('en', k)) fail(`assets/lang.js: ไม่มีคำแปลอังกฤษของ "${k}"`);
    console.log(`✓ คำแปลอังกฤษครบ ${keys.size} ข้อความ`);
  } catch (e) { fail(`assets/lang.js: ${e.message}`); }
}

// ---------- 3) ไฟล์ข้อมูล schema 2 (docs/content-spec.md หัวข้อ 7) + data/index.json ----------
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
const warns = [];
const warn = (m) => warns.push(m);
const ID = /^[a-z0-9-]+$/, COLOR = /^#[0-9A-Fa-f]{6}$/, SUBJECTS = ['thai', 'math', 'math-ep', 'science', 'science-ep', 'social', 'history', 'english'];
function noHtml(x, where) {
  if (typeof x === 'string') { if (/<\/?[a-z][^>]*>/i.test(x)) fail(`${where}: มี HTML ในข้อความ`); }
  else if (Array.isArray(x)) x.forEach((v, i) => noHtml(v, `${where}[${i}]`));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'svg') noHtml(v, `${where}.${k}`);
}
const cat = fromJson['data/catalog.json'] || {};
if (cat.schema !== 2) fail('data/catalog.json: schema ต้องเป็น 2');
for (const k of ['grades', 'periods', 'gameCats']) (cat[k] || []).forEach((x, i) => { if (!x.en) fail(`data/catalog.json: ${k}[${i}] ไม่มีชื่ออังกฤษ (en)`); });
const catGrades = (cat.grades || []).map((g) => g.id), catPeriods = (cat.periods || []).map((p) => p.id);
(cat.grades || []).forEach((g, i) => { if (!/^p[1-6]$/.test(g.id) || !g.name || !g.icon || !COLOR.test(g.color || '')) fail(`data/catalog.json: grades[${i}] ไม่ครบหรือผิดรูปแบบ`); });
const gameCats = (cat.gameCats || []).map((c) => c.id);
if (new Set(gameCats).size !== gameCats.length) fail('data/catalog.json: gameCats มี id ซ้ำ');
(cat.gameCats || []).forEach((c, i) => { if (!/^[a-z]+$/.test(c.id || '') || !c.name || !c.icon || !COLOR.test(c.color || '')) fail(`data/catalog.json: gameCats[${i}] ไม่ครบหรือผิดรูปแบบ`); });
(cat.gameCats || []).forEach((c) => (c.lead || []).forEach((id) => { if (!(cat.games || []).some((g) => g.id === id && g.cat === c.id)) fail(`data/catalog.json: gameCats ${c.id} lead: ไม่มีเกม ${id} ในหมวดนี้`); }));
(cat.games || []).forEach((g, i) => { if (!gameCats.includes(g.cat)) fail(`data/catalog.json: games[${i}] cat ต้องตรงกับ id ใน gameCats`); if (!g.id || !/^#\/game\//.test(g.href || '')) fail(`data/catalog.json: games[${i}] id/href ผิด`); if (g.pic !== undefined && (!/^assets\/games\/[a-z0-9-]+\.(svg|webp)$/.test(g.pic) || !fs.existsSync(path.join(root, g.pic)))) fail(`data/catalog.json: games[${i}] ไม่มีไฟล์รูป ${g.pic}`); });
const periodSubjects = {};
let periodCount = 0;
for (const [file, d] of Object.entries(fromJson)) {
  const m = file.match(/^data\/(p[1-6])\/(t[12]-(?:mid|final))\.json$/);
  if (!m) continue;
  periodCount++;
  const E = (msg) => fail(`${file}: ${msg}`);
  if (d.schema !== 2) E('schema ต้องเป็น 2');
  if (d.grade !== m[1] || d.period !== m[2]) E('grade/period ไม่ตรงกับชื่อไฟล์');
  if (!catGrades.includes(d.grade) || !catPeriods.includes(d.period)) E('grade/period ไม่มีใน catalog');
  if (!d.title) E('ไม่มี title');
  if (d.year !== undefined && !(Number.isInteger(d.year) && d.year >= 2560 && d.year <= 2599)) E('year ต้องเป็นปี พ.ศ. เช่น 2569');
  if (!['school', 'starter', 'outline'].includes(d.source)) E('source ต้องเป็น school/starter/outline');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.updated || '')) E('updated ต้องเป็น YYYY-MM-DD');
  if (!Array.isArray(d.subjects) || !d.subjects.length) { E('ไม่มี subjects'); continue; }
  noHtml(d, file);
  const sids = new Set();
  periodSubjects[`${d.grade}/${d.period}`] = sids;
  d.subjects.forEach((s, si) => {
    const w = `subjects[${si}] ${s.id}`;
    if (!ID.test(s.id || '') || s.id === 'exam') E(`${w}: id ผิดรูปแบบ`);
    else if (!SUBJECTS.includes(s.id)) E(`${w}: id วิชาไม่อยู่ในตาราง 4.2`);
    if (sids.has(s.id)) E(`${w}: id ซ้ำ`);
    sids.add(s.id);
    if (!s.name || !s.icon) E(`${w}: ไม่มี name/icon`);
    if (!COLOR.test(s.color || '')) E(`${w}: color ต้องเป็น #RRGGBB`);
    if (!['th', 'en'].includes(s.lang)) E(`${w}: lang ต้องเป็น th หรือ en`);
    (s.slides || []).forEach((x, i) => { if (!/^[A-Za-z0-9_-]+$/.test(x.id || '') || !x.title) E(`${w}: slides[${i}] ต้องมี title และ id ของไฟล์`); });
    [].concat(s.links || [], s.tools || []).forEach((x) => { if (!/^#\//.test(x.href || '')) E(`${w}: ลิงก์ ${x.href} ต้องขึ้นต้น #/`); });
    if (d.source === 'outline') { if (!Array.isArray(s.topics) && !Array.isArray(s.chapters)) E(`${w}: ไม่มี topics`); return; }
    if (!Array.isArray(s.chapters) || !s.chapters.length) { E(`${w}: ไม่มี chapters`); return; }
    const cids = new Set();
    let lv2 = 0, pool = 0;
    s.chapters.forEach((c, ci) => {
      const cw = `${w} › chapters[${ci}] ${c.id}`;
      if (!ID.test(c.id || '') || c.id === 'exam') E(`${cw}: id ผิดรูปแบบ`);
      if (cids.has(c.id)) E(`${cw}: id ซ้ำ`);
      cids.add(c.id);
      if (!c.title) E(`${cw}: ไม่มี title`);
      if (!c.icon) warn(`${file}: ${cw}: ไม่มี icon`);
      if (!Array.isArray(c.quiz) || !c.quiz.length) E(`${cw}: ไม่มี quiz`);
      if (c.level2) lv2++;
      else if (c.inExam !== false) pool += (c.quiz || []).length;
      if (c.updated && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?\+07:00$/.test(c.updated)) E(`${cw}: updated ต้องเป็นเวลา ISO +07:00`);
      if (c.updated && Date.parse(c.updated) > Date.now() + 864e5) E(`${cw}: updated อยู่ในอนาคต`);
      const seen = new Set();
      (c.quiz || []).forEach((q) => { const k = JSON.stringify([q.q, q.passage, q.choices]); if (seen.has(k)) E(`${cw}: ข้อซ้ำ "${String(q.q).slice(0, 40)}"`); seen.add(k); });
    });
    if (lv2 > 1) E(`${w}: มีบท level2 เกิน 1 บท`);
    if (s.exam && s.exam.size > pool) E(`${w}: exam.size ${s.exam.size} มากกว่าข้อที่สุ่มได้ (${pool})`);
  });
}
for (const [file, d] of Object.entries(fromJson)) {
  const m = file.match(/^data\/exams\/(\d{4})\.json$/);
  if (!m) continue;
  const E = (msg) => fail(`${file}: ${msg}`), Y = Number(m[1]) - 543;
  if (d.schema !== 2 || d.year !== Number(m[1])) E('schema ต้องเป็น 2 และ year ตรงกับชื่อไฟล์');
  for (const [g, ps] of Object.entries(d)) {
    if (!/^p[1-6]$/.test(g)) continue;
    for (const [p, list] of Object.entries(ps)) {
      const have = periodSubjects[`${g}/${p}`], seen = new Set();
      (list || []).forEach((x, i) => {
        const w = `${g}.${p}[${i}] ${x.subject}`;
        const t = Date.parse(`${x.date}T00:00:00Z`);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(x.date || '') || isNaN(t) || new Date(t).toISOString().slice(0, 10) !== x.date) E(`${w}: date ผิด`);
        else if (x.date < `${Y}-05-01` || x.date > `${Y + 1}-02-29`) E(`${w}: date อยู่นอกปีการศึกษา`);
        if (x.time != null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)) E(`${w}: time ต้องเป็น HH:MM`);
        if (seen.has(x.subject)) E(`${w}: วิชาซ้ำในช่วงสอบเดียว`);
        seen.add(x.subject);
        if (!have) warn(`${file}: ${w}: ยังไม่มีไฟล์ data/${g}/${p}.json`);
        else if (!have.has(x.subject)) E(`${w}: ไม่มีวิชานี้ใน data/${g}/${p}.json`);
      });
    }
  }
}
console.log(`✓ ตรวจไฟล์ช่วงสอบ ${periodCount} ไฟล์ + ตารางสอบ`);
// ค่าของเกม data/games/<id>.json: ลองสุ่มโจทย์จริงทุกชั้นทุกระดับ ค่าไหนสุ่มไม่ได้หรือเลขหลุดจะรู้ก่อนขึ้นเว็บ
const gw = { console };
gw.window = gw; gw.document = { addEventListener() {} }; gw.location = { hash: '' };
vm.createContext(gw);
const games = Object.entries(fromJson).filter(([f]) => /^data\/games\//.test(f));
if (games.length) for (const f of new Set(['stepgame', 'round', 'numgame', ...games.map(([f]) => path.basename(f, '.json'))])) vm.runInContext(fs.readFileSync(path.join(root, 'assets', f + '.js'), 'utf8'), gw);
for (const [file, own] of games) {
  const d = own.from ? { ...(fromJson[`data/games/${own.from}.json`] || {}), ...own } : own; // from = ใช้เรื่องและช่วงเลขของอีกเกม
  const id = file.match(/([^/]+)\.json$/)[1], G = gw.Games[id];
  if (d.schema !== 2 || d.game !== id) { fail(`${file}: schema ต้องเป็น 2 และ game ต้องตรงกับชื่อไฟล์`); continue; }
  if (!(cat.games || []).some((g) => g.id === id) || !G || !(G.sample || G.check)) { fail(`${file}: ไม่มีเกมนี้`); continue; }
  for (const k of Object.keys(d.grades || {})) if (!catGrades.includes(k)) fail(`${file}: grades.${k} ไม่มีชั้นนี้`);
  noHtml(d, file);
  if (G.check) { for (const g of catGrades) for (const e of G.check(gw.GameCfg(d, g))) fail(`${file}: ${g} ${e}`); continue; } // เกมที่ตรวจค่าของตัวเอง
  for (const g of catGrades) {
    const c = gw.GameCfg(d, g), LV = ['easy', 'mid', 'hard'];
    if (G.kinds) { // เกมที่ใช้โครง round.js: เกมตรวจโจทย์ของตัวเอง (def.bad)
      for (const k of G.kinds) LV.forEach((lv, i) => {
        try {
          const desc = ((c[k] || c).levels[lv] || {}).desc; if (!desc) throw new Error('ไม่มี desc');
          const seen = new Set(); for (let n = 0; n < 200; n++) seen.add(G.sample(c, k, i).key);
          if (seen.size < 5) throw new Error(`สุ่มได้แค่ ${seen.size} โจทย์ ต้องได้อย่างน้อย 5`);
        } catch (e) { fail(`${file}: ${g} ${k} ${lv}: ${e.message}`); }
      });
      continue;
    }
    for (const k of id === 'sort' ? ['w', 'h'] : ['bag', 'lift']) LV.forEach((lv, i) => {
      const at = `${file}: ${g} ${k} ${lv}`;
      try {
        for (let n = 0; n < 60; n++) {
          const q = G.sample(c, k, id === 'sort' ? i : lv), l = q.items || q;
          if (l.length < 3 || l.length > 5) throw new Error('ต้องมี 3–5 ชิ้น');
          if (l.some((x) => !x.n || /undefined|NaN/.test(x.t) || !((x.v || x.g) > 0))) throw new Error('ชื่อหรือค่าผิด');
          if (k === 'h' && l.some((x) => x.v < 60 || x.v > 146)) throw new Error('ส่วนสูงต้องอยู่ใน 60–146 ซม. (เกินแล้วรูปล้น)');
        }
      } catch (e) { fail(`${at}: ${e.message}`); }
    });
  }
}
console.log(`✓ ตรวจค่าของเกม ${games.length} ไฟล์`);
try { require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'build-index.js'), '--check'], { stdio: 'pipe' }); console.log('✓ data/index.json ตรงกับ data/'); }
catch (e) { fail('data/index.json ไม่ตรงกับไฟล์ใน data/ - รัน node .github/ci/build-index.js แล้ว commit'); }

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
if (warns.length) { console.log(`\n⚠ เตือน ${warns.length} จุด`); for (const w of warns.slice(0, 30)) console.log('  - ' + w); }
console.log('\nทุกอย่างผ่าน ✅');
