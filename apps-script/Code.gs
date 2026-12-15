// รับคะแนนจากเว็บทบทวนบทเรียน แล้วเพิ่มเป็นแถวใหม่ในแท็บ Scores
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('Scores') || ss.getSheets()[0];
    var cut = function (v, n) {
      var s = String(v == null ? '' : v).slice(0, n);
      return /^[=+\-@]/.test(s) ? "'" + s : s; // กันข้อความกลายเป็นสูตร
    };
    var score = Number(d.score) || 0, total = Number(d.total) || 0;
    sh.appendRow([new Date(), cut(d.kid, 30), cut(d.grade, 20), cut(d.period, 30), cut(d.subject, 60), cut(d.kind, 30),
      score, total, total ? score / total : '', cut(d.wrong, 100), cut(d.wrongText, 800)]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('Kids Scores is ready');
}
