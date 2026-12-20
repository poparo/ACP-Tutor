// รับข้อมูลจากเว็บทบทวนบทเรียน
//  - คะแนน: เพิ่มเป็นแถวใหม่ในแท็บ Scores (ไฟล์ Kids Scores ที่ผูกสคริปต์นี้)
//  - เพิ่มลูก ({type:'addKid', en, th}): เพิ่มชื่อในไฟล์ Kids List แท็บ Kids
//  - อ่านรายชื่อลูก: GET ...?action=kids  ได้ JSON [{en, th}, ...]
//  - กระดานคะแนน: GET ...?action=scores  ได้ JSON [{t, kid, grade, period, subject, kind, score, total, wrong}, ...] (ไม่รวมรอบทำข้อที่ผิดซ้ำ)
//    wrong = เลขข้อที่ผิด เช่น "3, 8, 12" ใช้ทำหน้า ทบทวนจุดอ่อน (แก้ไฟล์นี้แล้วต้อง Deploy > Manage deployments > แก้ > New version)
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
  return sh.getRange(2, 2, last - 1, 2).getValues()
    .map(function (r) { return { en: String(r[0]).replace(/^'/, '').trim(), th: String(r[1]).replace(/^'/, '').trim() }; })
    .filter(function (k) { return k.en; });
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
    return ContentService.createTextOutput(JSON.stringify(readKids_())).setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput('Kids Scores is ready');
}
