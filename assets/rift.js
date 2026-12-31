// Rift Monster Shooter: เกมล่าผีภาพบล็อก 3 มิติ 5 ชั้น ยิงปีศาจเป็น wave เก็บเหรียญซื้ออาวุธในลิฟต์ แย่งลูกแก้ว 5 สีคืน แล้วสู้จอมปีศาจ เลือกตัวละครได้ 4 คน
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/rift/ เปิดใน iframe เต็มจอเมื่อเข้าเกมเท่านั้น (แบบเดียวกับ chase.js)
// อัปเดตตัวเกมด้วย _tools/rift/import.py ไม่แก้ไฟล์ใน assets/rift/js เอง ไม่มี Score Board (เหรียญ อาวุธ และชั้นที่ไปถึงจำในเครื่อง แยกตามคน)
// env (จาก app.js) = { render, alive(), who }
(function () {
  'use strict';
  var DIR = 'assets/rift/index.html';
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var env = null, frame = null, leaving = false;

  // ปุ่ม Back ของ Android: ตอนอยู่ในเกม ประวัติเรียงเป็น #/games > ตัวเกม (rift 1) > ชั้นกันหลุด (rift 2)
  // กด Back = หลุดจากชั้นกันหลุดมาที่ตัวเกม แล้วถามเกมว่าจะหยุด/ปิดหน้าที่ซ้อนอยู่ หรือออก ถ้าไม่มีชั้นกันหลุด Back จะไปที่ #/games เอง
  // Chrome ข้ามรายการที่เพิ่มโดยไม่มีการแตะจอ จึงเพิ่มตอนแตะเท่านั้น (site.js เรียก tap ทุกครั้งที่แตะในเกม)
  function level() { return (history.state && history.state.rift) || 0; }
  function afterGames() { // รายการก่อนหน้าคือหน้ารวมเกมอยู่แล้วหรือไม่ เบราว์เซอร์ที่บอกไม่ได้ถือว่าไม่ใช่
    try { return /#\/games$/.test(navigation.entries()[navigation.currentEntry.index - 1].url); } catch (e) { return false; }
  }
  function tap() {
    var ua = navigator.userActivation;
    if (!frame || leaving || !env.alive() || level() === 2 || ua && !ua.isActive) return;
    if (!level()) {
      if (afterGames()) history.replaceState({ rift: 1 }, '');
      else { history.replaceState(null, '', '#/games'); history.pushState({ rift: 1 }, '', '#/game/rift'); } // เปิดเกมจากลิงก์ตรงหรือหน้าอื่น: แทรกหน้ารวมเกมไว้ข้างหลัง
    }
    history.pushState({ rift: 2 }, '');
  }
  function leave() {
    if (leaving) return;
    var n = level();
    if (n) { leaving = true; history.go(-n); } else location.hash = '#/games';
  }
  if (window.addEventListener) window.addEventListener('popstate', function () {
    if (!frame || leaving || !env.alive() || level() !== 1) return;
    var stay = false;
    try { stay = frame.contentWindow.RiftBack(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    if (!stay) leave();
  });

  function stop() {
    if (!frame) return;
    try { frame.contentWindow.RiftStop(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    frame.remove(); frame = null; delete window.RiftHost;
  }
  function open() {
    stop(); leaving = false;
    env.render('<div class="u-lift u-snip u-rift" id="riftbox"><p class="u-liftm" role="status">กำลังต่อบล็อก…</p></div>');
    var box = document.getElementById('riftbox'), f = document.createElement('iframe');
    window.RiftHost = { who: String(env.who || '').toLowerCase(), exit: leave, tap: tap };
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
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (frame && env && !env.alive()) stop(); });

  window.Games = window.Games || {};
  var G = window.Games.rift = function (el, e) { env = e; open(); };
  G.ui = true;
})();
