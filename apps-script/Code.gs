// รับข้อมูลจากเว็บทบทวนบทเรียน
//  - คะแนน: เพิ่มเป็นแถวใหม่ในแท็บ Scores (ไฟล์ Kids Scores ที่ผูกสคริปต์นี้)
//  - เพิ่มลูก ({type:'addKid', en, th}): เพิ่มชื่อในไฟล์ Kids List แท็บ Kids
//  - อ่านรายชื่อลูก: GET ...?action=kids  ได้ JSON [{en, th}, ...]
//  - กระดานคะแนน: GET ...?action=scores  ได้ JSON [{t, kid, grade, period, subject, kind, score, total, wrong}, ...] (ไม่รวมรอบทำข้อที่ผิดซ้ำ)
//    wrong = เลขข้อที่ผิด เช่น "3, 8, 12" ใช้ทำหน้า ทบทวนจุดอ่อน (แก้ไฟล์นี้แล้วต้อง Deploy > Manage deployments > แก้ > New version)
//  - ลิงก์ฝึกสอบให้เพื่อนๆ (#/practice) ใช้รหัส 4 หลัก เก็บเป็นค่า hash ในไฟล์ Kids List คอลัมน์ D (คอลัมน์ E = Group: class = เพื่อนที่เพิ่มชื่อจากลิงก์นี้)
//    ลืมรหัส: ลบช่องคอลัมน์ D ของชื่อนั้นทิ้ง เข้าครั้งหน้าจะให้ตั้งรหัสใหม่
//    GET ...?action=checkPin&en=Tom&pin=<hash>  ได้ ok | bad | none (ยังไม่มีรหัส) | nokid
//    GET ...?action=setPin&en=Tom&pin=<hash>    ตั้งรหัสให้ชื่อที่ยังไม่มีรหัส ได้ ok | taken | nokid
//    GET ...?action=addKid&en=Tom&pin=<hash>    เพิ่มชื่อเพื่อน (ภาษาอังกฤษเท่านั้น) ได้ ok | exists | bad
//    action=kids ไม่ส่ง hash ออกไป ส่งแค่ hasPin (true/false) และ group
//    GET ...?action=deleteKid&en=Tom&pin=<hash>  ลบชื่อตัวเอง (คะแนนยังอยู่) ได้ ok | bad | nokid
//    GET ...?action=renameKid&en=Tom&pin=<hash>&to=Tim&npin=<hash ของชื่อใหม่>  เปลี่ยนชื่อ + ย้ายคะแนน ได้ ok | exists | bad | nokid
//  - ชื่อ Roblox (ไป๊ 21 ธ.ค.) เก็บในไฟล์ Kids List คอลัมน์ F ไม่ส่งออกทาง action=kids และไม่ขึ้น Score Board
//    นับ "หัวข้อ" = บท/ข้อสอบรวมของหน้าฝึกสอบ (ป.2 เทอม 2 กลางภาค 4 วิชา) ที่คะแนนดีที่สุดของรอบทำครบทั้งชุดได้ 70% ขึ้นไป ไม่นับซ้ำ
//    GET ...?action=robloxGet&en=Tom&pin=<hash>          ได้ JSON {r:'ok', rb:'ชื่อ Roblox ของตัวเอง', n:จำนวนหัวข้อ} | {r:'bad'}
//    GET ...?action=setRoblox&en=Tom&pin=<hash>&rb=Name  ใส่/แก้ (ต้องครบ 10 หัวข้อ) rb ว่าง = ลบ ได้ ok | bad | locked | nokid
//    GET ...?action=robloxList&en=Tom&pin=<hash>         ได้ JSON {r:'ok', list:[{en, rb}]} ของเพื่อนที่ใส่ไว้ เฉพาะคนที่ครบ 20 หัวข้อ ไม่ถึง = {r:'locked', n}
var RB_GOAL = 10, RB_FRIENDS = 20; // หัวข้อที่ได้ 70% ขึ้นไป: ครบ 10 ใส่ชื่อ Roblox ได้ ครบ 20 เห็นชื่อ Roblox ของเพื่อน
var PR_GRADE = 'ป.2', PR_PERIOD = 'เทอม 2 กลางภาค', PR_SUBJ = ['Mathematics › ', 'สังคมศึกษา › ', 'English › ', 'วิทยาศาสตร์ › ']; // 4 วิชาของหน้าฝึกสอบ
var KIDS_LIST_ID = '1VF_qd6ujN-Aato6RfwSl2EYkTqd_JBYGijU6R27k8-Q'; // ไฟล์ Kids List ในโฟลเดอร์ Kids Review Website

function cut_(v, n) {
  var s = String(v == null ? '' : v).trim().slice(0, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s; // กันข้อความกลายเป็นสูตร
}

function kidsSheet_() {
  var ss = SpreadsheetApp.openById(KIDS_LIST_ID);
  return ss.getSheetByName('Kids') || ss.getSheets()[0];
}

function readKids_() {
  var sh = kidsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 2, last - 1, 5).getValues()
    .map(function (r, i) {
      return { row: i + 2, en: String(r[0]).replace(/^'/, '').trim(), th: String(r[1]).replace(/^'/, '').trim(),
        pin: String(r[2] == null ? '' : r[2]).replace(/^'/, '').trim(), group: String(r[3] == null ? '' : r[3]).trim(),
        rb: String(r[4] == null ? '' : r[4]).replace(/^'/, '').trim() };
    })
    .filter(function (k) { return k.en; });
}
function findKid_(en) {
  en = String(en || '').trim().toLowerCase();
  return readKids_().filter(function (k) { return k.en.toLowerCase() === en; })[0] || null;
}
function isHash_(v) { return /^[0-9a-f]{64}$/.test(String(v || '')); }
function pinHeaders_(sh) { // ใส่หัวคอลัมน์ D/E ให้รู้ว่าคืออะไร (ครั้งแรกที่ใช้)
  if (!sh.getRange(1, 4).getValue()) sh.getRange(1, 4).setValue('PIN (hash) ลบช่องนี้ = ตั้งรหัสใหม่');
  if (!sh.getRange(1, 5).getValue()) sh.getRange(1, 5).setValue('Group');
  if (!sh.getRange(1, 6).getValue()) sh.getRange(1, 6).setValue('Roblox (ไม่ขึ้นบนเว็บ ยกเว้นเพื่อนที่ครบ 20 หัวข้อ)');
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// จำนวนหัวข้อของหน้าฝึกสอบที่ผ่านแล้ว: คะแนนดีที่สุดของรอบทำครบทั้งชุดได้ 70% ขึ้นไป (ไป๊ 21 ธ.ค.) บท + ข้อสอบรวม ไม่นับซ้ำ
function doneCount_(en) {
  en = String(en || '').trim().toLowerCase();
  var seen = {}, n = 0;
  readScores_().forEach(function (r) {
    if (r.kid.replace(/^'/, '').trim().toLowerCase() !== en || r.grade !== PR_GRADE || r.period !== PR_PERIOD) return;
    var subj = r.subject.replace(/^'/, '');
    if (!PR_SUBJ.some(function (p) { return subj.indexOf(p) === 0; })) return;
    var key = r.kind + '|' + subj;
    if (!seen[key] && r.total > 0 && r.score * 10 >= r.total * 7) { seen[key] = true; n++; }
  });
  return n;
}
// ชื่อ Roblox: ทุกคำขอต้องมีชื่อ + รหัสที่ถูกของคนขอ
function robloxAction_(p) {
  var k = findKid_(p.en), raw = String(p.pin || '').toLowerCase();
  var okPin = !!k && isHash_(raw) && !!k.pin && k.pin === 'h' + raw;
  if (p.action === 'robloxGet') return okPin ? json_({ r: 'ok', rb: k.rb, n: doneCount_(k.en) }) : json_({ r: k ? 'bad' : 'nokid' });
  if (p.action === 'robloxList') {
    if (!okPin) return json_({ r: k ? 'bad' : 'nokid' });
    var n = doneCount_(k.en);
    if (n < RB_FRIENDS) return json_({ r: 'locked', n: n });
    var list = readKids_().filter(function (x) { return x.rb && x.row !== k.row; }).map(function (x) { return { en: x.en, rb: x.rb }; });
    return json_({ r: 'ok', n: n, me: k.rb, list: list });
  }
  if (p.action === 'setRoblox') {
    if (!k) return text_('nokid');
    if (!okPin) return text_('bad');
    var rb = String(p.rb || '').trim();
    if (rb && !/^[A-Za-z0-9_]{3,20}$/.test(rb)) return text_('bad');
    if (rb && doneCount_(k.en) < RB_GOAL) return text_('locked');
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var sh = kidsSheet_();
      pinHeaders_(sh);
      sh.getRange(k.row, 6).setValue(rb);
    } finally {
      lock.releaseLock();
    }
    return text_('ok');
  }
  return text_('bad');
}
function text_(s) { return ContentService.createTextOutput(s); }

// รหัส 4 หลักของลิงก์ฝึกสอบ (ส่งผ่าน GET เพื่อให้เว็บอ่านคำตอบได้)
function pinAction_(p) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var k = findKid_(p.en), raw = String(p.pin || '').toLowerCase(), pin = 'h' + raw; // ใส่ h นำหน้า กันชีตแปลงเป็นตัวเลข
    if (p.action === 'addKid') {
      var en = String(p.en || '').trim().replace(/\s+/g, ' ');
      if (!/^[A-Za-z][A-Za-z .'-]{0,19}$/.test(en) || !isHash_(raw)) return text_('bad');
      if (k) return text_('exists');
      var sh = kidsSheet_();
      pinHeaders_(sh);
      sh.appendRow([new Date(), en, en, pin, 'class']);
      return text_('ok');
    }
    if (!k) return text_('nokid');
    // ปุ่ม Edit (ธ.ค. 20): ลบชื่อ / เปลี่ยนชื่อ ต้องส่งรหัสที่ถูกของชื่อนั้นมาด้วยเสมอ
    if (p.action === 'deleteKid') {
      if (!isHash_(raw) || !k.pin || k.pin !== pin) return text_('bad');
      kidsSheet_().deleteRow(k.row); // ลบแค่ชื่อกับรหัส แถวคะแนนในแท็บ Scores ยังอยู่
      return text_('ok');
    }
    if (p.action === 'renameKid') {
      var to = String(p.to || '').trim().replace(/\s+/g, ' '), npin = String(p.npin || '').toLowerCase();
      if (!isHash_(raw) || !k.pin || k.pin !== pin) return text_('bad');
      if (!/^[A-Za-z][A-Za-z .'-]{0,19}$/.test(to) || !isHash_(npin)) return text_('bad');
      if (to.toLowerCase() !== k.en.toLowerCase() && findKid_(to)) return text_('exists');
      kidsSheet_().getRange(k.row, 2, 1, 3).setValues([[to, to, 'h' + npin]]); // ใช้ชื่ออังกฤษชื่อเดียว ทับทั้งสองคอลัมน์ รหัสเดิมผูกกับชื่อใหม่
      var sc = SpreadsheetApp.getActive(), ssh = sc.getSheetByName('Scores') || sc.getSheets()[0], last = ssh.getLastRow();
      if (last >= 2) { // ย้ายคะแนนเดิมไปอยู่ใต้ชื่อใหม่
        var rg = ssh.getRange(2, 2, last - 1, 1), vals = rg.getValues(), old = k.en.toLowerCase(), hit = false;
        vals.forEach(function (r) { if (String(r[0]).replace(/^'/, '').trim().toLowerCase() === old) { r[0] = to; hit = true; } });
        if (hit) rg.setValues(vals);
      }
      return text_('ok');
    }
    if (p.action === 'checkPin') return text_(!k.pin ? 'none' : k.pin === pin ? 'ok' : 'bad');
    if (p.action === 'setPin') {
      if (!isHash_(raw)) return text_('bad');
      if (k.pin) return text_(k.pin === pin ? 'ok' : 'taken');
      var sh2 = kidsSheet_();
      pinHeaders_(sh2);
      sh2.getRange(k.row, 4).setValue(pin);
      return text_('ok');
    }
    return text_('bad');
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.type === 'addKid') {
      var en = cut_(d.en, 20), th = cut_(d.th, 20) || en;
      if (!en) return ContentService.createTextOutput('no name');
      var have = readKids_().some(function (k) { return k.en.toLowerCase() === en.replace(/^'/, '').toLowerCase(); });
      if (!have) kidsSheet_().appendRow([new Date(), en, th]);
      return ContentService.createTextOutput(have ? 'exists' : 'ok');
    }
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('Scores') || ss.getSheets()[0];
    var score = Number(d.score) || 0, total = Number(d.total) || 0;
    sh.appendRow([new Date(), cut_(d.kid, 30), cut_(d.grade, 20), cut_(d.period, 30), cut_(d.subject, 60), cut_(d.kind, 30),
      score, total, total ? score / total : '', cut_(d.wrong, 100), cut_(d.wrongText, 800)]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function readScores_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Scores') || ss.getSheets()[0];
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 10).getValues()
    .filter(function (r) { return r[1] && (r[5] === 'แบบฝึกหัด' || r[5] === 'สอบรวม') && Number(r[7]) > 0; })
    .map(function (r) {
      return { t: r[0] instanceof Date ? r[0].getTime() : String(r[0]), kid: String(r[1]), grade: String(r[2]), period: String(r[3]),
        subject: String(r[4]), kind: String(r[5]), score: Number(r[6]) || 0, total: Number(r[7]) || 0,
        wrong: String(r[9] == null ? '' : r[9]).replace(/^'/, '') }; // ข้อที่ผิด (เลขข้อในบท) ใช้ทำ "ทบทวนจุดอ่อน"
    });
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'scores') {
    return ContentService.createTextOutput(JSON.stringify(readScores_())).setMimeType(ContentService.MimeType.JSON);
  }
  if (e && e.parameter && e.parameter.action === 'kids') {
    var list = readKids_().map(function (k) { return { en: k.en, th: k.th, group: k.group, hasPin: !!k.pin }; });
    return ContentService.createTextOutput(JSON.stringify(list)).setMimeType(ContentService.MimeType.JSON);
  }
  if (e && e.parameter && /^(checkPin|setPin|addKid|deleteKid|renameKid)$/.test(e.parameter.action || '')) return pinAction_(e.parameter);
  if (e && e.parameter && /^(robloxGet|setRoblox|robloxList)$/.test(e.parameter.action || '')) return robloxAction_(e.parameter);
  return ContentService.createTextOutput('Kids Scores is ready');
}
