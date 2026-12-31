// เกมหนีผี Ghost Chase: หนีผีในตึกร้าง 5 ชั้น ลงลิฟต์ทีละชั้น เล่นมินิเกมชั้นละ 3 จุด แล้วหาทางออกที่ชั้น 1
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/chase/ เปิดใน iframe เต็มจอเมื่อเข้าเกมเท่านั้น
// เกมกินทั้งหน้าต่าง (ภาพ 3 มิติ ปุ่มกด เสียง) จึงแยกเป็นหน้าของตัวเอง ออกจากเกม = ถอด iframe ทิ้ง ทุกอย่างหยุดพร้อมกัน
// อัปเดตตัวเกมด้วย _tools/chase/import.py ไม่แก้ไฟล์ใน assets/chase/js เอง ยังไม่มี Score Board (ชั้นที่ไปถึงจำในเครื่อง แยกตามคน)
// env (จาก app.js) = { render, alive(), who }
(function () {
  'use strict';
  var DIR = 'assets/chase/index.html';
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var env = null, frame = null, leaving = false;

  // ปุ่ม Back ของ Android: ตอนอยู่ในเกม ประวัติเรียงเป็น #/games > ตัวเกม (chase 1) > ชั้นกันหลุด (chase 2)
  // กด Back = หลุดจากชั้นกันหลุดมาที่ตัวเกม แล้วถามเกมว่าจะหยุด/ปิดหน้าที่ซ้อนอยู่ หรือออก ถ้าไม่มีชั้นกันหลุด Back จะไปที่ #/games เอง
  // Chrome ข้ามรายการที่เพิ่มโดยไม่มีการแตะจอ จึงเพิ่มตอนแตะเท่านั้น (site.js เรียก tap ทุกครั้งที่แตะในเกม)
  function level() { return (history.state && history.state.chase) || 0; }
  function afterGames() { // รายการก่อนหน้าคือหน้ารวมเกมอยู่แล้วหรือไม่ เบราว์เซอร์ที่บอกไม่ได้ถือว่าไม่ใช่
    try { return /#\/games$/.test(navigation.entries()[navigation.currentEntry.index - 1].url); } catch (e) { return false; }
  }
  function tap() {
    var ua = navigator.userActivation;
    if (!frame || leaving || !env.alive() || level() === 2 || ua && !ua.isActive) return;
    if (!level()) {
      if (afterGames()) history.replaceState({ chase: 1 }, '');
      else { history.replaceState(null, '', '#/games'); history.pushState({ chase: 1 }, '', '#/game/chase'); } // เปิดเกมจากลิงก์ตรงหรือหน้าอื่น: แทรกหน้ารวมเกมไว้ข้างหลัง
    }
    history.pushState({ chase: 2 }, '');
  }
  function leave() {
    if (leaving) return;
    var n = level();
    if (n) { leaving = true; history.go(-n); } else location.hash = '#/games';
  }
  if (window.addEventListener) window.addEventListener('popstate', function () {
    if (!frame || leaving || !env.alive() || level() !== 1) return;
    var stay = false;
    try { stay = frame.contentWindow.ChaseBack(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    if (!stay) leave();
  });

  function stop() {
    if (!frame) return;
    try { frame.contentWindow.ChaseStop(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    frame.remove(); frame = null; delete window.ChaseHost;
  }
  function open() {
    stop(); leaving = false;
    env.render('<div class="u-lift u-snip u-chase" id="chasebox"><p class="u-liftm" role="status">กำลังเปิดประตูตึก…</p></div>');
    var box = document.getElementById('chasebox'), f = document.createElement('iframe');
    window.ChaseHost = { who: String(env.who || '').toLowerCase(), exit: leave, tap: tap };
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
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (frame && env && !env.alive()) stop(); });

  window.Games = window.Games || {};
  var G = window.Games.chase = function (el, e) { env = e; open(); };
  G.ui = true;
})();
