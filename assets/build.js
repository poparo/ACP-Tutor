// Little Builder: สร้างบ้าน 3 มิติตามแบบ เดินขนของ ขึ้นรถดันดิน รถขุด รถดัมพ์ รถโม่ปูน รถแทรกเตอร์ รถเครน แล้วทาสีและแต่งบ้านเอง เลือกบ้านได้ 5 แบบ (หลังเล็ก ทรงไทย สองชั้น ต้นไม้ ปราสาท)
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/build/ เปิดใน iframe เต็มจอเมื่อเข้าเกมเท่านั้น (แบบเดียวกับ chase.js)
// อัปเดตตัวเกมด้วย _tools/build/import.py ไม่แก้ไฟล์ใน assets/build/js เอง ไม่จับเวลา ไม่มี Score Board (บ้านที่สร้างค้างจำในเครื่อง แยกตามคน)
// env (จาก app.js) = { render, alive(), who }
(function () {
  'use strict';
  var DIR = 'assets/build/index.html';
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var env = null, frame = null, leaving = false;

  // ปุ่ม Back ของ Android (วิธีเดียวกับ rift.js): ตอนอยู่ในเกม ประวัติเรียงเป็น #/games > ตัวเกม (build 1) > ชั้นกันหลุด (build 2)
  // กด Back = หลุดจากชั้นกันหลุดมาที่ตัวเกม แล้วถามเกมว่าจะกลับหน้าเลือกบ้าน หรือออก ถ้าไม่มีชั้นกันหลุด Back จะไปที่ #/games เอง
  // Chrome ข้ามรายการที่เพิ่มโดยไม่มีการแตะจอ จึงเพิ่มตอนแตะเท่านั้น (site.js เรียก tap ทุกครั้งที่แตะในเกม)
  function level() { return (history.state && history.state.build) || 0; }
  function afterGames() { // รายการก่อนหน้าคือหน้ารวมเกมอยู่แล้วหรือไม่ เบราว์เซอร์ที่บอกไม่ได้ถือว่าไม่ใช่
    try { return /#\/games$/.test(navigation.entries()[navigation.currentEntry.index - 1].url); } catch (e) { return false; }
  }
  function tap() {
    var ua = navigator.userActivation;
    if (!frame || leaving || !env.alive() || level() === 2 || ua && !ua.isActive) return;
    if (!level()) {
      if (afterGames()) history.replaceState({ build: 1 }, '');
      else { history.replaceState(null, '', '#/games'); history.pushState({ build: 1 }, '', '#/game/build'); } // เปิดเกมจากลิงก์ตรงหรือหน้าอื่น: แทรกหน้ารวมเกมไว้ข้างหลัง
    }
    history.pushState({ build: 2 }, '');
  }
  function leave() {
    if (leaving) return;
    var n = level();
    if (n) { leaving = true; history.go(-n); } else location.hash = '#/games';
  }
  if (window.addEventListener) window.addEventListener('popstate', function () {
    if (!frame || leaving || !env.alive() || level() !== 1) return;
    var stay = false;
    try { stay = frame.contentWindow.BuildBack(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    if (!stay) leave();
  });

  function stop() {
    if (!frame) return;
    try { frame.contentWindow.BuildStop(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    frame.remove(); frame = null; delete window.BuildHost;
  }
  function open() {
    stop(); leaving = false;
    env.render('<div class="u-lift u-snip u-build" id="buildbox"><p class="u-liftm" role="status">กำลังขนของเข้าไซต์งาน…</p></div>');
    var box = document.getElementById('buildbox'), f = document.createElement('iframe');
    window.BuildHost = { who: String(env.who || '').toLowerCase(), exit: leave, tap: tap };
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
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (frame && env && !env.alive()) stop(); });

  window.Games = window.Games || {};
  var G = window.Games.build = function (el, e) { env = e; open(); };
  G.ui = true;
})();
