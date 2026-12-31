// Little Builder: สร้างบ้าน 3 มิติตามแบบ เดินขนของ ขึ้นรถดันดิน รถขุด รถดัมพ์ รถโม่ปูน รถแทรกเตอร์ รถเครน แล้วทาสีและแต่งบ้านเอง เลือกบ้านได้ 5 แบบ (หลังเล็ก ทรงไทย สองชั้น ต้นไม้ ปราสาท)
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/build/ เปิดใน iframe เต็มจอเมื่อเข้าเกมเท่านั้น (แบบเดียวกับ chase.js)
// อัปเดตตัวเกมด้วย _tools/build/import.py ไม่แก้ไฟล์ใน assets/build/js เอง ไม่จับเวลา ไม่มี Score Board (บ้านที่สร้างค้างจำในเครื่อง แยกตามคน)
// env (จาก app.js) = { render, alive(), who }
(function () {
  'use strict';
  var DIR = 'assets/build/index.html';
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var env = null, frame = null;

  function stop() {
    if (!frame) return;
    try { frame.contentWindow.BuildStop(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    frame.remove(); frame = null; delete window.BuildHost; window.GameBack.big(null);
  }
  function open() {
    stop();
    env.render('<div class="u-lift u-snip u-build" id="buildbox"><p class="u-liftm" role="status">กำลังขนของเข้าไซต์งาน…</p></div>');
    var box = document.getElementById('buildbox'), f = document.createElement('iframe');
    window.BuildHost = { who: String(env.who || '').toLowerCase(), exit: window.GameBack.leave, tap: window.GameBack.tap, halt: window.GameBack.halt };
    function bad() {
      stop(); if (!box.isConnected) return;
      box.innerHTML = '<div class="u-liftm"><p>เปิดเกมไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่</p><p><button type="button" class="u-btn u-p" id="buildre">ลองใหม่</button> <a class="u-btn" href="#/games">กลับหน้าเกม</a></p></div>';
      document.getElementById('buildre').onclick = open;
    }
    f.className = 'u-lifth'; f.title = 'Little Builder'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
    f.onload = function () {
      if (f !== frame) return;
      if (!f.contentWindow.BuildReady || !f.contentWindow.BuildReady()) return bad();
      box.classList.add('u-on'); f.contentWindow.focus();
    };
    f.onerror = bad; f.src = DIR + VER; frame = f; box.appendChild(f);
    window.GameBack.big(function () { return frame && frame.contentWindow.GameSite; }); // ปุ่ม Back ของ Android ดู back.js กับ build/site.js
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (frame && env && !env.alive()) stop(); });

  window.Games = window.Games || {};
  var G = window.Games.build = function (el, e) { env = e; open(); };
  G.ui = true;
})();
