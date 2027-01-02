// Monster Playground: แปะแข็ง 3 มิติในสนามเด็กเล่น เลือกเป็นปีศาจ 9 ตัวหรือครอบครัว 4 คน เล่นรวมได้ 9 คน (คอมพิวเตอร์เติมให้) หลายเครื่องด้วยรหัสห้อง เลือกคนไล่เองหรือโอน้อยออก
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/playground/ เปิดใน iframe เต็มจอเมื่อเข้าเกมเท่านั้น (แบบเดียวกับ rift.js) ไม่มี Score Board
// env (จาก app.js) = { render, alive(), who }
(function () {
  'use strict';
  var DIR = 'assets/playground/index.html';
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var env = null, frame = null;

  function stop() {
    if (!frame) return;
    try { frame.contentWindow.PlayStop(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    frame.remove(); frame = null; delete window.PlayHost; window.GameBack.big(null);
  }
  function open() {
    stop();
    env.render('<div class="u-lift u-snip u-playg" id="playbox"><p class="u-liftm" role="status">กำลังเตรียมสนาม…</p></div>');
    var box = document.getElementById('playbox'), f = document.createElement('iframe');
    window.PlayHost = { who: String(env.who || '').toLowerCase(), exit: window.GameBack.leave, tap: window.GameBack.tap };
    function bad() {
      stop(); if (!box.isConnected) return;
      box.innerHTML = '<div class="u-liftm"><p>เปิดเกมไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่</p><p><button type="button" class="u-btn u-p" id="playre">ลองใหม่</button> <a class="u-btn" href="#/games">กลับหน้าเกม</a></p></div>';
      document.getElementById('playre').onclick = open;
    }
    f.className = 'u-lifth'; f.title = 'Monster Playground'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
    f.onload = function () {
      if (f !== frame) return;
      if (!f.contentWindow.PlayReady || !f.contentWindow.PlayReady()) return bad();
      box.classList.add('u-on'); f.contentWindow.focus();
    };
    f.onerror = bad; f.src = DIR + VER; frame = f; box.appendChild(f);
    window.GameBack.big(function () { return frame && frame.contentWindow.GameSite; }); // ปุ่ม Back ของ Android ดู back.js กับ playground/site.js
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (frame && env && !env.alive()) stop(); });

  window.Games = window.Games || {};
  var G = window.Games.playground = function (el, e) { env = e; open(); };
  G.ui = true;
})();
