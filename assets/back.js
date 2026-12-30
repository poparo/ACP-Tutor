/* ปุ่มย้อนกลับ (Back) ของโทรศัพท์ในเกม: ตัวกลางตัวเดียว ทุกเกมใช้ร่วมกัน
   กำลังเล่นอยู่ → กด Back = ถามว่า "เล่นต่อ" หรือ "ออก" เกมค้างไว้ที่เดิม · หน้าเลือกด่าน หน้าสรุปผล หรือหน้าถาม → กด Back = ออกจากเกม
   วิธีทำงาน: พอเริ่มเล่น ใส่ "หน้ากั้น" (pushState ที่อยู่เดิม) ไว้ 1 ชั้น กด Back ครั้งแรกจึงแค่ถอยออกจากหน้ากั้น หน้าเกมไม่ถูกวาดใหม่
   ต้องใส่ตอนมีการแตะเท่านั้น เพราะ Chrome ข้ามหน้าที่ใส่เองโดยผู้ใช้ไม่ได้แตะ
   เกมที่จับเวลา: ใช้ GameBack.now() แทน Date.now() เวลาหยุดเองระหว่างถาม · เกมที่ขยับเองทุกเฟรม: ดู GameBack.asking()
   เกมใหม่: ถ้าหน้าเล่นไม่มีคลาสใน PLAY ให้เพิ่มตรงนั้น (ไม่เพิ่ม = Back ออกจากเกมเลยแบบเดิม) */
(function () {
  'use strict';
  var OFF = { rift: 1, chase: 1, sniper: 1, build: 1, lift: 1 }; // เกมที่ดูแล Back เอง ตัวกลางไม่แตะ
  // สิ่งที่มีเฉพาะตอนเล่น: โครง round/match/hunt/sort, อะไรมาต่อไป, โครง stepgame/arith/hanyao, เกมสมการและจำนวน, บทเรียนกับเล่นใน equation, words, mini, ภารกิจของ clock/fraction
  var PLAY = '.u-play,[data-pt="set"],.ar-top,.sv-play,.cs-play,.pb-play,.em-play,.em-les,.wg-play,#mgPlay:not([hidden]),#mBox:not([hidden])';
  var asked = 0, lost = 0, up = false, from = null; // asked = เวลาที่เริ่มถาม, lost = เวลาที่หยุดไปแล้วรวมกัน, up = ยืนอยู่บนหน้ากั้น, from = หน้าก่อนเข้าเกม

  window.GameBack = {
    now: function () { return (asked || Date.now()) - lost; },
    asking: function () { return !!asked; }
  };
  if (!window.history || !history.pushState || !window.addEventListener) return;
  LANG.add('en', { 'หยุดเกมไว้ก่อน': 'Game paused', 'จะเล่นต่อ หรือออกจากเกม': 'Keep playing, or leave the game?', 'ออก': 'Leave', 'เล่นต่อ': 'Keep playing' });

  function game(h) { var m = /^#\/game\/([a-z]+)$/.exec(h); return m && !OFF[m[1]] ? m[1] : ''; }
  function guard() { return !!(history.state && history.state.gameBack); }
  function playing() { // มีหน้าต่างลอยอยู่ (ผลตอนจบรอบ) = ไม่ได้เล่นค้าง
    var a = document.getElementById('app'), o = document.getElementById('ov');
    return !!(game(location.hash) && a && a.querySelector(PLAY) && o.hidden);
  }
  function push() { // manual = ถอยจากหน้ากั้นแล้วจอไม่เลื่อน
    history.scrollRestoration = 'manual'; history.pushState({ gameBack: 1 }, '', location.href); up = true;
  }
  function run() { if (asked) { lost += Date.now() - asked; asked = 0; } }
  function ask() {
    asked = Date.now();
    if (window.GameSay) window.GameSay.hush();
    UI.dlg('<h1 id="dlgt">' + LANG.t('หยุดเกมไว้ก่อน') + '</h1><p>' + LANG.t('จะเล่นต่อ หรือออกจากเกม') + '</p>' +
      '<div class="u-bs"><button type="button" class="u-btn" data-gb="out">' + LANG.t('ออก') + '</button><button type="button" class="u-btn u-p" data-gb="stay">' + LANG.t('เล่นต่อ') + '</button></div>', true);
  }
  function leave() { // กลับหน้าก่อนเข้าเกม ถ้าไม่มี (เปิดลิงก์เกมตรงๆ) หรือมาจากอีกเกม ไปหน้ารวมเกม
    if (from != null && !/^#\/game\//.test(from)) history.back(); else location.replace('#/games');
  }

  up = guard(); // โหลดหน้าใหม่ตอนยืนอยู่บนหน้ากั้น
  window.addEventListener('click', function (e) {
    var b = asked && e.target.closest && e.target.closest('[data-gb]');
    if (b) {
      if (b.getAttribute('data-gb') === 'out') return leave();
      push(); UI.close(); return run();
    }
    setTimeout(function () { if (!up && !asked && playing()) push(); }, 0); // หลังเกมรับการแตะแล้ว
  }, true);
  // ระหว่างถาม แป้นพิมพ์ต้องไม่ไปถึงเกมข้างหลัง (Tab ให้ ui.js ดูแล)
  window.addEventListener('keydown', function (e) { if (asked && e.key !== 'Tab') e.stopPropagation(); }, true);
  window.addEventListener('popstate', function () {
    var was = up; up = guard();
    if (!game(location.hash)) return;
    if (up) { if (asked) { UI.close(); run(); } return; } // กดไปข้างหน้า = เล่นต่อ
    if (!was || asked) return;
    if (playing()) ask(); else history.back(); // ไม่ได้เล่นค้าง: ถอยต่ออีกชั้น กดครั้งเดียวออกเลย
  });
  window.addEventListener('hashchange', function (e) { // ออกจากเกม หรือเปลี่ยนเกม (app.js ปิดหน้าต่างให้)
    run(); up = guard(); from = e.oldURL.indexOf('#') < 0 ? '' : e.oldURL.slice(e.oldURL.indexOf('#'));
    if (!game(location.hash)) history.scrollRestoration = 'auto';
  });
})();
