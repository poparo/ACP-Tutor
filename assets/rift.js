// Rift Monster Shooter: เกมล่าผีภาพบล็อก 3 มิติ 5 ชั้น ยิงปีศาจเป็น wave เก็บเหรียญซื้ออาวุธในลิฟต์ แย่งลูกแก้ว 5 สีคืน แล้วสู้จอมปีศาจ เลือกตัวละครได้ 4 คน
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/rift/ เปิดใน iframe เต็มจอเมื่อเข้าเกมเท่านั้น (แบบเดียวกับ chase.js)
// อัปเดตตัวเกมด้วย _tools/rift/import.py ไม่แก้ไฟล์ใน assets/rift/js เอง ไม่มี Score Board (เหรียญ อาวุธ และชั้นที่ไปถึงจำในเครื่อง แยกตามคน)
// env (จาก app.js) = { render, alive(), who }
(function () {
  'use strict';
  var DIR = 'assets/rift/index.html';
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var env = null, frame = null;

  function stop() {
    if (!frame) return;
    try { frame.contentWindow.RiftStop(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    frame.remove(); frame = null; delete window.RiftHost; window.GameBack.big(null);
  }
  function open() {
    stop();
    env.render('<div class="u-lift u-snip u-rift" id="riftbox"><p class="u-liftm" role="status">กำลังต่อบล็อก…</p></div>');
    var box = document.getElementById('riftbox'), f = document.createElement('iframe');
    window.RiftHost = { who: String(env.who || '').toLowerCase(), exit: window.GameBack.leave, tap: window.GameBack.tap, drop: window.GameBack.drop };
    function bad() {
      stop(); if (!box.isConnected) return;
      box.innerHTML = '<div class="u-liftm"><p>เปิดเกมไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่</p><p><button type="button" class="u-btn u-p" id="riftre">ลองใหม่</button> <a class="u-btn" href="#/games">กลับหน้าเกม</a></p></div>';
      document.getElementById('riftre').onclick = open;
    }
    f.className = 'u-lifth'; f.title = 'Rift Monster Shooter'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
    f.onload = function () {
      if (f !== frame) return;
      if (!f.contentWindow.RiftReady || !f.contentWindow.RiftReady()) return bad();
      box.classList.add('u-on'); f.contentWindow.focus();
    };
    f.onerror = bad; f.src = DIR + VER; frame = f; box.appendChild(f);
    window.GameBack.big(function () { return frame && frame.contentWindow.GameSite; }); // ปุ่ม Back ของ Android ดู back.js กับ rift/site.js
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (frame && env && !env.alive()) stop(); });

  window.Games = window.Games || {};
  var G = window.Games.rift = function (el, e) { env = e; open(); };
  G.ui = true;
})();
