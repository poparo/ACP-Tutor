// เกมหนีผี Ghost Chase: หนีผีในตึกร้าง 5 ชั้น ลงลิฟต์ทีละชั้น เล่นมินิเกมชั้นละ 3 จุด แล้วหาทางออกที่ชั้น 1
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/chase/ เปิดใน iframe เต็มจอเมื่อเข้าเกมเท่านั้น
// เกมกินทั้งหน้าต่าง (ภาพ 3 มิติ ปุ่มกด เสียง) จึงแยกเป็นหน้าของตัวเอง ออกจากเกม = ถอด iframe ทิ้ง ทุกอย่างหยุดพร้อมกัน
// อัปเดตตัวเกมด้วย _tools/chase/import.py ไม่แก้ไฟล์ใน assets/chase/js เอง ยังไม่มี Score Board (ชั้นที่ไปถึงจำในเครื่อง แยกตามคน)
// env (จาก app.js) = { render, alive(), who }
(function () {
  'use strict';
  var DIR = 'assets/chase/index.html';
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var env = null, frame = null;

  function stop() {
    if (!frame) return;
    try { frame.contentWindow.ChaseStop(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    frame.remove(); frame = null; delete window.ChaseHost; window.GameBack.big(null);
  }
  function open() {
    stop();
    env.render('<div class="u-lift u-snip u-chase" id="chasebox"><p class="u-liftm" role="status">กำลังเปิดประตูตึก…</p></div>');
    var box = document.getElementById('chasebox'), f = document.createElement('iframe');
    window.ChaseHost = { who: String(env.who || '').toLowerCase(), exit: window.GameBack.leave, tap: window.GameBack.tap, halt: window.GameBack.halt };
    function bad() {
      stop(); if (!box.isConnected) return;
      box.innerHTML = '<div class="u-liftm"><p>เปิดเกมไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่</p><p><button type="button" class="u-btn u-p" id="chasere">ลองใหม่</button> <a class="u-btn" href="#/games">กลับหน้าเกม</a></p></div>';
      document.getElementById('chasere').onclick = open;
    }
    f.className = 'u-lifth'; f.title = 'เกมหนีผี'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
    f.onload = function () {
      if (f !== frame) return;
      if (!f.contentWindow.ChaseReady || !f.contentWindow.ChaseReady()) return bad();
      box.classList.add('u-on'); f.contentWindow.focus();
    };
    f.onerror = bad; f.src = DIR + VER; frame = f; box.appendChild(f);
    window.GameBack.big(function () { return frame && frame.contentWindow.GameSite; }); // ปุ่ม Back ของ Android ดู back.js กับ chase/site.js
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (frame && env && !env.alive()) stop(); });

  window.Games = window.Games || {};
  var G = window.Games.chase = function (el, e) { env = e; open(); };
  G.ui = true;
})();
