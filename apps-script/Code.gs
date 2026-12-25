// ACP-Tutor · Apps Script รุ่น 9 (รุ่น 8 ทั้งหมด + ตั้ง Admin ได้หลายคน จากช่อง Admin ในแท็บ Students หรือหน้า Admin บนเว็บ)
// รุ่น 8 (รุ่น 7 ทั้งหมด + จดว่าใครเข้ามาเล่นเกมฟรี ลงแท็บ FreeGames_Log)
// รุ่น 7 (รุ่น 6 ทั้งหมด + รับสถิติของเกมใหม่ที่เล่นรอบละ 5 ข้อได้เอง ไม่ต้องอัปเดตทุกครั้งที่มีเกมเพิ่ม)
// รุ่น 6 (รุ่น 5 ทั้งหมด + สถิติเกมศัพท์อังกฤษ และเกมรอบละ 5 ข้ออีก 5 เกม ธ.ค. 2569)
// ผูกกับไฟล์ Kids Scores · วางทับโค้ดเดิมทั้งไฟล์ แล้ว Deploy > Manage deployments > แก้ deployment เดิม (...KPFd73w) > Version: New version
// ห้ามสร้าง deployment ใหม่ เพราะเว็บใช้ URL เดิม
//
// ข้อมูล (สร้างให้เองครั้งแรกที่มีคนเรียก ไม่ลบ/ไม่แก้ของเดิม):
//  - ไฟล์ Kids List แท็บ Students   : Nickname | RealName | PinHash | VIP | Roblox | CreatedAt | ShowName | Admin   (คัดลอกจากแท็บ Kids เดิม)
//      ShowName = วันที่กดรับทราบว่าเพื่อนเห็นชื่อจริงได้ (ว่าง = เพื่อนเห็นแค่ชื่อเล่น)
//      Admin = ติ๊กแล้วเป็น admin (รุ่นนี้เพิ่มคอลัมน์ให้เองต่อท้าย หาจากหัวคอลัมน์ชื่อ Admin จึงย้ายไปอยู่คอลัมน์ไหนหลัง ShowName ก็ได้)
//  - ไฟล์ Kids List แท็บ Enrollment : Nickname | Year | Grade | Room | UpdatedAt                (1 แถวต่อคนต่อปีการศึกษา)
//  - ไฟล์ Kids Scores แท็บ Scores_<ปี>_T<ภาค> เช่น Scores_2569_T2 (คัดลอกแถวจากแท็บ Scores เดิม)
//    คอลัมน์ A–K เหมือนเดิม + L GradeId | M PeriodId | N SubjectId | O ChapterId
//  - ไฟล์ Kids Scores แท็บ Games_<ปี> : Time | Kid | Grade | Game | Size | Value | Secs   (สถิติเกม เพิ่มแถวเมื่อทำสถิติใหม่ ไม่ลบของเก่า)
//      match = จับคู่ภาพ: Value = เปิดกี่ครั้ง, Secs = วินาที (แถวเก่าไม่มี Secs = อยู่หลังคนที่เปิดเท่ากันและมีเวลา) · hunt = หาเลข 1–25: Value = วินาที
//      sort = จัดแถว: Size 1–3 น้ำหนัก ง่าย/กลาง/ยาก, 4–6 ส่วนสูง · Value = กดตรวจกี่ครั้ง (5 = ไม่ผิดเลย), Secs = วินาที
//      shop = ร้านค้าทอนเงินไว, detect = นักสืบเวลา, chef = เชฟนักตวง, solid = นักสำรวจรูปทรง, matra = รถไฟมาตราตัวสะกด: Size 1–3 ง่าย/กลาง/ยาก (แบบที่ 2 = 4–6) · Value = 5 + ผิดกี่ครั้ง, Secs = วินาที
//      words = ศัพท์อังกฤษ: Size = เลขชุดคำ (level n = n0, หมวด n = 1000 + n0) + ด่าน 1–3 · Value = ผิดกี่ครั้ง + 1, Secs = วินาที
//  - ไฟล์ Kids Scores แท็บ FreeGames_Log : Time | Nickname | Age | School | Grade | Game   (เด็กโรงเรียนอื่นที่เล่นเกมฟรี 1 แถวต่อการเปิดเกม 1 ครั้ง)
//      ไม่มีคำสั่งไหนอ่านแท็บนี้ออกไปที่เว็บ ดูได้ในชีตเท่านั้น · สร้างแท็บให้เองเมื่อมีคนเล่นคนแรก
//  แท็บเดิม Kids / Scores เก็บไว้เหมือนเดิม ไม่ถูกแก้
//
// ลืมรหัส: Pyte กด "รีเซ็ต PIN" ในหน้า Admin (หรือลบช่อง PinHash ในแท็บ Students) เข้าครั้งหน้าจะให้ตั้งใหม่
// Admin หลัก = ชื่อ Pyte (จองไว้ ลงทะเบียนชื่อนี้ไม่ได้) เป็น admin เสมอ ไม่ต้องติ๊ก ถอดไม่ได้ และเป็นคนเดียวที่ตั้ง/ถอด admin คนอื่นบนเว็บได้
// Admin คนอื่น = ติ๊กช่อง Admin: ติ๊ก VIP ล้างรหัส แก้ชั้น ลบชื่อเด็กได้ แต่ล้างรหัสหรือลบคนที่เป็น admin ไม่ได้
// ทุกคำสั่ง admin ตรวจ PIN และสิทธิ์จากชีตทุกครั้ง · ชื่อที่ยังไม่มีรหัสแล้วมีคนมาตั้งรหัส ช่อง Admin จะถูกเอาออก (กันคนอื่นชิงตั้งรหัสแล้วได้สิทธิ์) ให้ติ๊กใหม่หลังตั้งรหัสแล้ว

var KIDS_LIST_ID = '1VF_qd6ujN-Aato6RfwSl2EYkTqd_JBYGijU6R27k8-Q';
var V = 9; // รุ่นของสคริปต์นี้
var ADMIN = 'pyte'; // admin หลัก
var GAME_HEAD = ['Time', 'Kid', 'Grade', 'Game', 'Size', 'Value', 'Secs'];
var ROUND5 = { sizes: [1, 2, 3, 4, 5, 6], min: function () { return 5; }, max: 9999, step: 1, secs: true }; // เกมรอบละ 5 ข้อ นับผิด + เวลา
var NEW5 = { sizes: [1, 2, 3, 4, 5, 6, 7, 8, 9], min: ROUND5.min, max: 9999, step: 1, secs: true }; // เกมใหม่ที่ไม่อยู่ในตาราง: เศษส่วน ทศนิยม ร้อยละ พื้นที่ กราฟ และเกมต่อ ๆ ไป
var GAMES = { // Value น้อย = ดีกว่า ถ้าเท่ากันดู Secs · step = หน่วยละเอียดสุดของ Value
  match: { sizes: [8, 16, 24, 40, 60], min: function (n) { return n / 2; }, max: 9999, step: 1, secs: true },
  hunt: { sizes: [25], min: function () { return 3; }, max: 86400, step: 0.1 },
  sort: ROUND5, shop: ROUND5, detect: ROUND5, chef: ROUND5, solid: ROUND5, matra: ROUND5,
  words: { ok: function (n) { return n > 10 && n < 10000 && n % 1 === 0 && n % 10 >= 1 && n % 10 <= 3; }, min: function () { return 1; }, max: 9999, step: 1, secs: true } // ok แทน sizes เมื่อมีหลายชุด
};
var NICK_RE = /^[A-Za-z]{2,12}$/;
var SC_HEAD = ['Time', 'Kid', 'Grade', 'Exam period', 'Subject', 'Type', 'Score', 'Total', 'Percent', 'Wrong question no.', 'Wrong questions', 'GradeId', 'PeriodId', 'SubjectId', 'ChapterId'];

// ---------- เครื่องมือ ----------
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function str_(v) { return String(v == null ? '' : v).replace(/^'/, '').trim(); }
function cut_(v, n) { var s = String(v == null ? '' : v).trim().slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; } // กันกลายเป็นสูตร
function isHash_(v) { return /^[0-9a-f]{64}$/.test(String(v || '')); }
function low_(v) { return str_(v).toLowerCase(); }
function kidsSS_() { return SpreadsheetApp.openById(KIDS_LIST_ID); }
function scoreSS_() { return SpreadsheetApp.getActive(); }
// ปีการศึกษา พ.ศ.: เปิดเทอม พ.ค. (พ.ค.–ธ.ค. = ปีนี้, ม.ค.–เม.ย. = ปีที่แล้ว)
function acadYear_(d) { d = d || new Date(); var m = Number(Utilities.formatDate(d, 'Asia/Bangkok', 'M')), y = Number(Utilities.formatDate(d, 'Asia/Bangkok', 'yyyy')); return (m >= 5 ? y : y - 1) + 543; }
function gradeId_(t) { var m = String(t || '').match(/([1-6])/); return /^p[1-6]$/.test(t) ? t : m ? 'p' + m[1] : ''; }
function periodId_(t) {
  t = String(t || ''); if (/^t[12]-(mid|final)$/.test(t)) return t;
  var m = t.match(/(?:เทอม|ภาคเรียนที่)\s*([12])/); if (!m) return '';
  return 't' + m[1] + (/ปลาย|final/i.test(t) ? '-final' : '-mid');
}
// ชื่อจริงคำแรก ไม่มีคำนำหน้า ไม่มีนามสกุล (เพื่อนเห็นได้แค่นี้)
function first_(real) {
  var t = str_(real).replace(/^(เด็กชาย|เด็กหญิง|ด\.?\s?ช\.?\s|ด\.\s?ช\.|ด\.?\s?ญ\.?\s|ด\.\s?ญ\.|นางสาว|น\.\s?ส\.|นาย\s|นาง\s|(master|miss|mr|mrs|ms)[.\s])\s*/i, '').trim();
  return t.split(/\s+/)[0].slice(0, 20);
}
function yes_(v) { return v === true || /^(true|1|yes)$/i.test(str_(v)); }
function isMain_(nick) { return low_(nick) === ADMIN; }
function withLock_(fn) { var l = LockService.getScriptLock(); l.waitLock(15000); try { return fn(); } finally { l.releaseLock(); } }

// ---------- ย้ายข้อมูลครั้งแรก (ทำซ้ำได้ ไม่สร้างซ้ำ) ----------
function setup_() {
  var ss = kidsSS_(), st = ss.getSheetByName('Students');
  if (!st) {
    st = ss.insertSheet('Students');
    st.appendRow(['Nickname', 'RealName', 'PinHash', 'VIP', 'Roblox', 'CreatedAt']);
    var old = ss.getSheetByName('Kids'), rows = [];
    if (old && old.getLastRow() >= 2) {
      old.getRange(2, 1, old.getLastRow() - 1, 6).getValues().forEach(function (r) {
        var en = str_(r[1]); if (!en) return;
        // คนที่ไม่ได้อยู่กลุ่ม class (เข้าทางลิงก์เดิมของลูก) = VIP
        rows.push([en, '', str_(r[3]), str_(r[4]) === 'class' ? '' : 'TRUE', str_(r[5]), r[0] || new Date()]);
      });
    }
    if (rows.length) st.getRange(2, 1, rows.length, 6).setValues(rows);
    st.setFrozenRows(1);
  }
  if (st.getMaxColumns() < 7) st.insertColumnsAfter(st.getMaxColumns(), 7 - st.getMaxColumns());
  if (!str_(st.getRange(1, 7).getValue())) st.getRange(1, 7).setValue('ShowName');
  var en = ss.getSheetByName('Enrollment');
  if (!en) {
    en = ss.insertSheet('Enrollment');
    en.appendRow(['Nickname', 'Year', 'Grade', 'Room', 'UpdatedAt']);
    en.setFrozenRows(1);
  }
  // ชื่อ Pyte (admin) ต้องมีแถว ไม่มีรหัสไว้ก่อน: Pyte เข้าเว็บครั้งแรกด้วยชื่อ Pyte แล้วตั้งรหัสเอง
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('adminRow')) return;
  var hasAdmin = st.getLastRow() >= 2 && st.getRange(2, 1, st.getLastRow() - 1, 1).getValues().some(function (r) { return low_(r[0]) === ADMIN; });
  if (!hasAdmin) st.appendRow(['Pyte', 'Pyte', '', '', '', new Date()]);
  props.setProperty('adminRow', '1');
}
// คอลัมน์ Admin: หาจากหัวคอลัมน์ ถ้ายังไม่มี เพิ่มต่อท้ายคอลัมน์สุดท้ายที่มีข้อมูล (ไม่ทับของเดิม) พร้อมช่องติ๊กให้ทุกคนที่มีอยู่
var ADM_COL = 0;
function adminCol_(st) {
  if (ADM_COL) return ADM_COL;
  var n = Math.max(st.getLastColumn(), 7), head = st.getRange(1, 1, 1, n).getValues()[0];
  for (var i = 7; i < n; i++) if (low_(head[i]) === 'admin') return ADM_COL = i + 1;
  if (st.getMaxColumns() < n + 1) st.insertColumnsAfter(st.getMaxColumns(), n + 1 - st.getMaxColumns());
  st.getRange(1, n + 1).setValue('Admin');
  if (st.getLastRow() >= 2) tick_(st.getRange(2, n + 1, st.getLastRow() - 1, 1));
  return ADM_COL = n + 1;
}
function tick_(rg) { try { rg.insertCheckboxes(); } catch (e) { /* ไม่มีช่องติ๊กก็พิมพ์ TRUE แทนได้ */ } }
function scoreTab_(year, term, create) {
  var ss = scoreSS_(), name = 'Scores_' + year + '_T' + term, sh = ss.getSheetByName(name);
  if (sh || !create) return sh;
  sh = ss.insertSheet(name);
  sh.appendRow(SC_HEAD); sh.setFrozenRows(1);
  // ปีแรก: คัดลอกแถวจากแท็บ Scores เดิมที่ตรงภาคเรียนนี้
  var old = ss.getSheetByName('Scores');
  if (old && old.getLastRow() >= 2 && year === 2569) {
    var out = [];
    old.getRange(2, 1, old.getLastRow() - 1, 11).getValues().forEach(function (r) {
      var pid = periodId_(r[3]); if (!pid || pid.charAt(1) !== String(term)) return;
      out.push(r.concat([gradeId_(r[2]), pid, '', '']));
    });
    if (out.length) sh.getRange(2, 1, out.length, SC_HEAD.length).setValues(out);
  }
  return sh;
}

// ---------- นักเรียน ----------
function students_() {
  setup_();
  var sh = kidsSS_().getSheetByName('Students'), n = sh.getLastRow();
  if (n < 2) return [];
  var ac = adminCol_(sh);
  return sh.getRange(2, 1, n - 1, ac).getValues().map(function (r, i) {
    var main = isMain_(r[0]);
    return { row: i + 2, nick: str_(r[0]), real: str_(r[1]), pin: str_(r[2]), vip: yes_(r[3]) || low_(r[3]) === 'vip', rb: str_(r[4]), show: !!r[6], main: main, admin: main || yes_(r[ac - 1]) };
  }).filter(function (k) { return k.nick; });
}
function findStudent_(nick) { nick = low_(nick); return students_().filter(function (k) { return k.nick.toLowerCase() === nick; })[0] || null; }
function enrollments_() {
  var sh = kidsSS_().getSheetByName('Enrollment'), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 4).getValues().map(function (r, i) { return { row: i + 2, nick: str_(r[0]), year: Number(r[1]) || 0, grade: str_(r[2]), room: Number(r[3]) || 0 }; });
}
function enrollOf_(nick, year) { nick = low_(nick); return enrollments_().filter(function (e) { return e.nick.toLowerCase() === nick && e.year === year; })[0] || null; }
function setEnroll_(nick, year, grade, room) {
  var e = enrollOf_(nick, year), sh = kidsSS_().getSheetByName('Enrollment');
  if (e) sh.getRange(e.row, 2, 1, 4).setValues([[year, grade, room, new Date()]]);
  else sh.appendRow([nick, year, grade, room, new Date()]);
}
function okGrade_(g) { return /^p[1-6]$/.test(g); }
function okRoom_(r) { r = Number(r); return r >= 1 && r <= 10 && Math.floor(r) === r; }
function auth_(p) { // คืน student ถ้าชื่อ + PIN ถูก
  var k = findStudent_(p.nick), h = String(p.pin || '').toLowerCase();
  return k && isHash_(h) && k.pin && k.pin === 'h' + h ? k : null;
}
function me_(k) {
  var y = acadYear_(), e = enrollOf_(k.nick, y), last = null;
  if (!e) enrollments_().forEach(function (x) { if (x.nick.toLowerCase() === k.nick.toLowerCase() && (!last || x.year > last.year)) last = x; });
  return { r: 'ok', nick: k.nick, vip: k.vip || k.admin, admin: k.admin, year: y, grade: e ? e.grade : '', room: e ? e.room : 0,
    lastGrade: last ? last.grade : '', lastYear: last ? last.year : 0, needEnroll: !e, needReal: !k.real, rb: k.rb, real: k.real, v: V, show: k.show };
}

function login_(p) {
  var k = findStudent_(p.nick);
  if (!k) return { r: 'nouser' };
  if (!k.pin) return { r: 'nopin' };
  return auth_(p) ? me_(k) : { r: 'bad' };
}
function setPin_(p) { // ตั้งรหัสให้ชื่อที่ยังไม่มีรหัส (ชื่อเดิมที่ไม่เคยตั้ง หรือ admin รีเซ็ตแล้ว)
  return withLock_(function () {
    var k = findStudent_(p.nick), h = String(p.pin || '').toLowerCase();
    if (!k) return { r: 'nouser' };
    if (!isHash_(h)) return { r: 'bad' };
    if (k.pin) return k.pin === 'h' + h ? me_(k) : { r: 'taken' };
    var sh = kidsSS_().getSheetByName('Students');
    if (k.admin && !k.main) { sh.getRange(k.row, adminCol_(sh)).setValue(false); k.admin = false; } // ใครก็ตั้งรหัสให้ชื่อที่ว่างอยู่ได้ จึงไม่ให้สิทธิ์ admin ติดไปด้วย
    sh.getRange(k.row, 3).setValue('h' + h);
    k.pin = 'h' + h;
    return me_(k);
  });
}
function register_(p) {
  return withLock_(function () {
    var nick = str_(p.nick), h = String(p.pin || '').toLowerCase(), real = str_(p.real).slice(0, 60), rb = str_(p.rb).replace(/^@+/, '');
    if (!NICK_RE.test(nick) || !isHash_(h) || !real || !okGrade_(p.grade) || !okRoom_(p.room) || (rb && !/^[A-Za-z0-9_]{3,20}$/.test(rb))) return { r: 'bad' };
    if (isMain_(nick)) return { r: 'reserved' };
    if (findStudent_(nick)) return { r: 'exists' };
    var sh = kidsSS_().getSheetByName('Students');
    sh.appendRow([nick, cut_(real, 60), 'h' + h, '', rb, new Date(), p.ok === '1' ? new Date() : '']);
    setEnroll_(nick, acadYear_(), p.grade, Number(p.room));
    var k = findStudent_(nick);
    tick_(sh.getRange(k.row, adminCol_(sh))); // ช่องติ๊กของคนใหม่ (ยังไม่ติ๊ก)
    return me_(k);
  });
}
function profile_(p) { // ยืนยันชั้น/ห้องปีนี้ + ชื่อจริง + Roblox
  return withLock_(function () {
    var k = auth_(p); if (!k) return { r: 'bad' };
    var sh = kidsSS_().getSheetByName('Students');
    if (p.real != null && str_(p.real)) sh.getRange(k.row, 2).setValue(cut_(str_(p.real), 60));
    if (p.ok === '1' && !k.show) sh.getRange(k.row, 7).setValue(new Date());
    if (p.rb != null) {
      var rb = str_(p.rb).replace(/^@+/, '');
      if (rb && !/^[A-Za-z0-9_]{3,20}$/.test(rb)) return { r: 'bad' };
      sh.getRange(k.row, 5).setValue(rb);
    }
    if (p.grade != null || p.room != null) {
      if (!okGrade_(p.grade) || !okRoom_(p.room)) return { r: 'bad' };
      setEnroll_(k.nick, acadYear_(), p.grade, Number(p.room));
    }
    return me_(findStudent_(k.nick));
  });
}
function accept_(p) { // กดรับทราบใน popup = เพื่อนเห็นชื่อจริง (ไม่มีนามสกุล) ได้
  return withLock_(function () {
    var k = auth_(p); if (!k) return { r: 'bad' };
    if (!k.show) kidsSS_().getSheetByName('Students').getRange(k.row, 7).setValue(new Date());
    return { r: 'ok' };
  });
}
function names_(p) { // ชื่อจริงคำแรกของคนที่กดรับทราบแล้วเท่านั้น
  if (!auth_(p)) return { r: 'bad' };
  var o = {};
  students_().forEach(function (k) { var f = k.show ? first_(k.real) : ''; if (f && f.toLowerCase() !== k.nick.toLowerCase()) o[k.nick.toLowerCase()] = f; });
  return { r: 'ok', names: o };
}
function rename_(p) { // เปลี่ยนชื่อเล่น: ต้องส่ง PIN hash ของชื่อใหม่มาด้วย (hash ผูกกับชื่อ)
  return withLock_(function () {
    var k = auth_(p), to = str_(p.to), np = String(p.npin || '').toLowerCase();
    if (!k) return { r: 'bad' };
    if (!NICK_RE.test(to) || !isHash_(np) || k.main) return { r: 'bad' };
    if (isMain_(to)) return { r: 'reserved' };
    if (to.toLowerCase() !== k.nick.toLowerCase() && findStudent_(to)) return { r: 'exists' };
    kidsSS_().getSheetByName('Students').getRange(k.row, 1, 1, 3).setValues([[to, k.real, 'h' + np]]);
    var esh = kidsSS_().getSheetByName('Enrollment');
    enrollments_().forEach(function (e) { if (e.nick.toLowerCase() === k.nick.toLowerCase()) esh.getRange(e.row, 1).setValue(to); });
    scoreSS_().getSheets().forEach(function (sh) { // ย้ายคะแนนในแท็บรุ่นใหม่ (แท็บ Scores เดิมไม่แตะ)
      if (!/^(Scores_\d{4}_T[12]|Games_\d{4})$/.test(sh.getName()) || sh.getLastRow() < 2) return;
      var rg = sh.getRange(2, 2, sh.getLastRow() - 1, 1), v = rg.getValues(), hit = false;
      v.forEach(function (r) { if (low_(r[0]) === k.nick.toLowerCase()) { r[0] = to; hit = true; } });
      if (hit) rg.setValues(v);
    });
    return me_(findStudent_(to));
  });
}
function deleteSelf_(p) { // ลบชื่อตัวเอง (คะแนนยังอยู่ในชีต แต่ไม่ขึ้นกระดาน)
  return withLock_(function () {
    var k = auth_(p); if (!k || k.main) return { r: 'bad' };
    deleteStudent_(k);
    return { r: 'ok' };
  });
}
function deleteStudent_(k) {
  var esh = kidsSS_().getSheetByName('Enrollment');
  enrollments_().filter(function (e) { return e.nick.toLowerCase() === k.nick.toLowerCase(); }).reverse().forEach(function (e) { esh.deleteRow(e.row); });
  kidsSS_().getSheetByName('Students').deleteRow(k.row);
}

// ---------- คะแนน ----------
function readScores_(year, term) {
  var sh = scoreTab_(year, term, year === acadYear_() || year === 2569);
  if (!sh || sh.getLastRow() < 2) return [];
  var live = {};
  students_().forEach(function (k) { live[k.nick.toLowerCase()] = k.nick; });
  return sh.getRange(2, 1, sh.getLastRow() - 1, 15).getValues()
    .filter(function (r) { return r[1] && live[low_(r[1])] && Number(r[7]) > 0 && (r[5] === 'แบบฝึกหัด' || r[5] === 'สอบรวม'); })
    .map(function (r) {
      return { t: r[0] instanceof Date ? r[0].getTime() : String(r[0]), kid: live[low_(r[1])], grade: str_(r[2]), period: str_(r[3]),
        subject: str_(r[4]), kind: str_(r[5]), score: Number(r[6]) || 0, total: Number(r[7]) || 0, wrong: str_(r[9]),
        gid: str_(r[11]) || gradeId_(r[2]), pid: str_(r[12]) || periodId_(r[3]), sid: str_(r[13]), cid: str_(r[14]) };
    });
}
function robloxList_(p) {
  var k = auth_(p); if (!k) return { r: 'bad' };
  var list = students_().filter(function (x) { return x.rb && x.row !== k.row; }).map(function (x) { return { nick: x.nick, rb: x.rb, real: x.show ? first_(x.real) : '' }; });
  return { r: 'ok', me: k.rb, list: list };
}

// ---------- สถิติเกม (แยกจากคะแนนวิชา ไม่นับถ้วย) ----------
function gameTab_(year, create) {
  var ss = scoreSS_(), sh = ss.getSheetByName('Games_' + year);
  if (sh || !create) return sh;
  sh = ss.insertSheet('Games_' + year);
  sh.appendRow(GAME_HEAD); sh.setFrozenRows(1);
  return sh;
}
function better_(a, b) { return a.v !== b.v ? a.v < b.v : (a.t || 1e9) < (b.t || 1e9); }
function gameScores_(year) { // สถิติดีที่สุดของแต่ละคน ต่อเกม ต่อขนาด
  var sh = gameTab_(year, false); if (!sh || sh.getLastRow() < 2) return [];
  var live = {}, best = {}, out = [];
  students_().forEach(function (k) { live[k.nick.toLowerCase()] = k.nick; });
  var wide = sh.getMaxColumns() >= 7;
  sh.getRange(2, 1, sh.getLastRow() - 1, wide ? 7 : 6).getValues().forEach(function (r) {
    var kid = live[low_(r[1])], v = Number(r[5]), t = Number(r[6]) || 0; if (!kid || !(v > 0)) return;
    var key = low_(r[1]) + '|' + r[3] + '|' + r[4];
    if (!best[key]) { best[key] = { kid: kid, game: str_(r[3]), size: Number(r[4]), v: v, t: t }; out.push(best[key]); }
    if (better_({ v: v, t: t }, best[key])) { best[key].v = v; best[key].t = t; }
    best[key].gid = str_(r[2]);
  });
  return out;
}
function saveGame_(k, d) {
  var g = GAMES.hasOwnProperty(d.game) && GAMES[d.game] || (/^[a-z]{3,9}$/.test(d.game) && NEW5), size = Number(d.size), y = acadYear_(); if (!g) return 'bad';
  var v = Math.round(Number(d.value) / g.step) * g.step, t = g.secs ? Math.round(Number(d.secs)) || 0 : 0;
  v = Math.round(v * 10) / 10; if (t < 0 || t > 86400) t = 0;
  if (!(g.ok ? g.ok(size) : g.sizes.indexOf(size) >= 0) || !(v >= g.min(size)) || v > g.max) return 'bad';
  var e = enrollOf_(k.nick, y), low = k.nick.toLowerCase();
  var had = gameScores_(y).some(function (x) { return x.kid.toLowerCase() === low && x.game === d.game && x.size === size && !better_({ v: v, t: t }, x); });
  if (!had) {
    var sh = gameTab_(y, true);
    if (sh.getMaxColumns() < 7) sh.insertColumnsAfter(sh.getMaxColumns(), 7 - sh.getMaxColumns());
    if (!sh.getRange(1, 7).getValue()) sh.getRange(1, 7).setValue('Secs'); // แท็บที่สร้างจากรุ่น 3 ยังไม่มีหัวคอลัมน์นี้
    sh.appendRow([new Date(), k.nick, e ? e.grade : '', d.game, size, v, t || '']);
  }
  return 'ok';
}

// ---------- คนที่เข้ามาเล่นเกมฟรี (ไม่มีบัญชี ไม่มีรหัส) ----------
// ใครก็ส่งมาได้ จึงตรวจทุกช่อง เขียนได้แค่ต่อท้ายแท็บนี้แท็บเดียว และจำกัดจำนวนแถว
var VISIT_TAB = 'FreeGames_Log', VISIT_HEAD = ['Time', 'Nickname', 'Age', 'School', 'Grade', 'Game'], VISIT_MAX = 20000, VISIT_PER_MIN = 60;
function line_(v, n) { return cut_(String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f\s]+/g, ' '), n); }
function saveVisit_(d) {
  var nick = line_(d.nick, 20), school = line_(d.school, 60), game = line_(d.game, 60), age = Number(d.age), grade = String(d.grade || '');
  if (!nick || !school || !game || !(age >= 1 && age <= 99 && age % 1 === 0) || !okGrade_(grade)) return 'bad';
  var c = CacheService.getScriptCache(), key = 'visit' + Math.floor(Date.now() / 60000), n = Number(c.get(key)) || 0;
  if (n >= VISIT_PER_MIN) return 'busy'; // มีคนยิงรัวเข้ามา: ไม่รับเพิ่มในนาทีนี้
  c.put(key, String(n + 1), 120);
  var ss = scoreSS_(), sh = ss.getSheetByName(VISIT_TAB);
  if (!sh) { sh = ss.insertSheet(VISIT_TAB); sh.appendRow(VISIT_HEAD); sh.setFrozenRows(1); }
  if (sh.getLastRow() > VISIT_MAX) return 'full'; // เต็มแล้ว: เปลี่ยนชื่อแท็บเก็บไว้ แล้วแท็บใหม่จะสร้างเอง
  sh.appendRow([new Date(), nick, age, school, gradeId_(grade).replace('p', 'ป.'), game]);
  return 'ok';
}

// ---------- Admin ----------
function admin_(p) {
  var k = auth_(p);
  if (!k || !k.admin) return { r: 'bad' };
  var y = acadYear_();
  if (p.action === 'adminList') {
    var en = enrollments_();
    return { r: 'ok', v: V, year: y, main: k.main, list: students_().map(function (s) {
      var e = en.filter(function (x) { return x.nick.toLowerCase() === s.nick.toLowerCase() && x.year === y; })[0];
      return { nick: s.nick, real: s.real, vip: s.vip, hasPin: !!s.pin, rb: s.rb, grade: e ? e.grade : '', room: e ? e.room : 0, admin: s.admin, main: s.main };
    }) };
  }
  return withLock_(function () {
    var by = findStudent_(k.nick), t = findStudent_(p.who); if (!by || !by.admin) return { r: 'bad' }; if (!t) return { r: 'nouser' };
    var sh = kidsSS_().getSheetByName('Students');
    if (p.action === 'adminVip') { sh.getRange(t.row, 4).setValue(p.vip === '1' ? 'TRUE' : ''); return { r: 'ok' }; }
    if (p.action === 'adminSet') { // ตั้ง/ถอด admin: เฉพาะ admin หลัก และต้องเป็นชื่อที่มีรหัสแล้ว
      if (!by.main || t.main) return { r: 'bad' };
      if (p.on === '1' && !t.pin) return { r: 'nopin' };
      sh.getRange(t.row, adminCol_(sh)).setValue(p.on === '1'); return { r: 'ok' };
    }
    if (/^admin(ResetPin|Delete)$/.test(p.action) && (t.main || t.admin && !by.main)) return { r: 'bad' }; // admin คนอื่นแตะบัญชี admin ด้วยกันไม่ได้
    if (p.action === 'adminResetPin') { if (t.admin) sh.getRange(t.row, adminCol_(sh)).setValue(false); sh.getRange(t.row, 3).setValue(''); return { r: 'ok' }; }
    if (p.action === 'adminClass') { if (!okGrade_(p.grade) || !okRoom_(p.room)) return { r: 'bad' }; setEnroll_(t.nick, y, p.grade, Number(p.room)); return { r: 'ok' }; }
    if (p.action === 'adminDelete') { deleteStudent_(t); return { r: 'ok' }; }
    return { r: 'bad' };
  });
}

// ---------- ทางเข้า ----------
function doGet(e) {
  var p = (e && e.parameter) || {}, a = p.action || '';
  try {
    if (a === 'hello') return json_({ r: 'ok', v: V, year: acadYear_() });
    if (a === 'kids') return json_(students_().map(function (k) { return { nick: k.nick, hasPin: !!k.pin }; }));
    if (a === 'login') return json_(login_(p));
    if (a === 'setPin') return json_(setPin_(p));
    if (a === 'register') return json_(register_(p));
    if (a === 'profile') return json_(profile_(p));
    if (a === 'rename') return json_(rename_(p));
    if (a === 'deleteSelf') return json_(deleteSelf_(p));
    if (a === 'scores') {
      var y = Number(p.year) || acadYear_(), t = Number(p.term) === 1 ? 1 : 2;
      return json_(readScores_(y, t));
    }
    if (a === 'accept') return json_(accept_(p));
    if (a === 'names') return json_(names_(p));
    if (a === 'gameScores') return json_(gameScores_(Number(p.year) || acadYear_()));
    if (a === 'robloxList') return json_(robloxList_(p));
    if (/^admin(List|Vip|Set|ResetPin|Class|Delete)$/.test(a)) return json_(admin_(p));
    return json_({ r: 'ok', v: V, msg: 'ACP-Tutor ready' });
  } catch (err) {
    return json_({ r: 'error', msg: String(err && err.message || err) });
  }
}

// ส่งคะแนน: {kid, grade, period, subject, kind, score, total, wrong, wrongText, gid, pid, sid, cid}
// หรือสถิติเกม: {type:'game', kid, pin, game, size, value, secs}
// หรือคนเล่นเกมฟรี: {type:'visit', nick, age, school, grade, game} ไม่ต้องมีรหัส ลงแท็บ FreeGames_Log อย่างเดียว
// ลงแท็บ Scores_<ปีการศึกษาตอนนี้>_T<ภาคของเนื้อหา>
function doPost(e) {
  return withLock_(function () {
    var d = JSON.parse(e.postData.contents);
    if (d.type === 'visit') return ContentService.createTextOutput(saveVisit_(d));
    var k = auth_({ nick: d.kid, pin: d.pin }); // บันทึกได้เฉพาะเจ้าของชื่อ (รหัสตรงกับชีต)
    if (!k) return ContentService.createTextOutput('auth');
    if (d.type === 'game') return ContentService.createTextOutput(saveGame_(k, d));
    d.kid = k.nick;
    var pid = periodId_(d.pid || d.period), term = pid && pid.charAt(1) === '1' ? 1 : 2;
    var sh = scoreTab_(acadYear_(), term, true);
    var score = Number(d.score) || 0, total = Number(d.total) || 0;
    sh.appendRow([new Date(), cut_(d.kid, 30), cut_(d.grade, 20), cut_(d.period, 40), cut_(d.subject, 60), cut_(d.kind, 30),
      score, total, total ? score / total : '', cut_(d.wrong, 100), cut_(d.wrongText, 800),
      cut_(d.gid || gradeId_(d.grade), 4), cut_(pid, 10), cut_(d.sid, 30), cut_(d.cid, 30)]);
    return ContentService.createTextOutput('ok');
  });
}
