/* ปุ่มย้อนกลับ (Back) ของโทรศัพท์ในเกม: ตัวกลางตัวเดียว ทุกเกมใช้ร่วมกันและทำงานเหมือนกัน
   กำลังเล่น → หยุดเกมแล้วถาม "เล่นต่อ / กลับสู่เมนูหลัก / ออกเกม" (ออกเกมต้องยืนยันอีกครั้ง) · หน้าแรกของเกม → ถามก่อนว่าจะออกไหม
   เกมเล็กถามในกล่องขาวของไฟล์นี้ เกมใหญ่ทุกเกมใช้หน้าหยุดกับหน้ายืนยันของตัวเองทุกหน้า รวมหน้าแรก ไม่ใช้กล่องขาว
   หน้าย่อย (ตัวเลือก ร้านค้า Score Board ผลจบเกม) หรือกล่องที่เปิดอยู่ → ปิด ย้อนกลับ 1 ขั้น · ออกเกม = กลับหน้ารวมเกม #/games เสมอ

   ประวัติเรียงเป็น #/games > เกม (gb 1) > ชั้นกันหลุด (gb 2 ถึง TOP) ทุกชั้นคือที่อยู่เดียวกัน กด Back จึงแค่ลงมา 1 ชั้น หน้าเกมไม่ถูกวาดใหม่
   Chrome ข้ามรายการที่เพิ่มโดยผู้ใช้ไม่ได้แตะจอ และหลังกด Back จะถือว่ายังไม่ได้แตะจนกว่าจะแตะใหม่ จึงเพิ่มหลายชั้นตอนแตะครั้งเดียว
   พอเหลือน้อยใช้ history.go เดินหน้ากลับไปชั้นบนสุด (รายการเดิม ไม่ใช่เพิ่มใหม่) กด Back ซ้ำโดยไม่แตะจอจึงไม่หลุดออกจากเกม

   เกมเล็ก: หน้าเล่นต้องตรงกับ PLAY และมีปุ่มกลับหน้าเลือกด่านใน MENU (ไม่มีปุ่ม = ตั้ง GameBack.menu = ฟังก์ชันกลับหน้าเลือกด่าน ตอนเปิดเกม)
   เกมใหญ่ (BIG): เรียก GameBack.big(ฟังก์ชันที่คืน { back }) ตอนเปิดเกม
     back() = 'step' (เกมจัดการแล้ว: เปิดหน้าหยุด ถามก่อนออก หรือย้อน 1 ขั้น) | 'out' (เกมยังโหลดไม่เสร็จ ไม่มีอะไรให้เสีย ออกได้เลย)  หน้าหยุดใช้ GameBack.halt คุมการสลับหน้า
   เกมที่จับเวลา: ใช้ GameBack.now() แทน Date.now() เวลาหยุดเองระหว่างถาม · เกมที่ขยับเองทุกเฟรม: ดู GameBack.asking() */
(function () {
  'use strict';
  var BIG = { playground: 1, rift: 1, chase: 1, sniper: 1, build: 1, lift: 1 }, TOP = 8, LOW = 3;
  // สิ่งที่มีเฉพาะตอนเล่น: โครง round/match/hunt/sort, อะไรมาต่อไป, โครง stepgame/arith/hanyao, เกมสมการและจำนวน, words, mini, ภารกิจของ clock/fraction
  var PLAY = '.u-play,[data-pt="set"],.ar-top,.sv-play,.cs-play,.pb-play,.em-play,.wg-play,#mgPlay:not([hidden]),#mBox:not([hidden])';
  // ปุ่ม "เลือก Level" ของแต่ละเกม (ในหน้าเล่น หน้าผล และหน้าต่างจบรอบ) สองเกมสุดท้ายกดระดับที่เลือกอยู่ = ปิดภารกิจ
  var MENU = ['rg', 'nh', 'pt', 'so', 'sv', 'cs', 'pb', 'fx', 'nb'].map(function (k) { return '[data-' + k + '="set"]'; }).join() +
    ',[data-mx],[data-mg="menu"],[data-w="quit"],[data-w="back"],.em-play [data-em="go:level"],.sv-end [data-em="go:level"],[data-menu]';
  var MISSION = '.missionarea .lvl.on', STEP = '.em-top [data-em^="go:"],[data-w="pick"],' + MENU; // STEP = ปุ่มกลับของหน้าย่อย
  var asked = 0, lost = 0; // asked = เวลาที่เริ่มถาม, lost = เวลาที่หยุดไปแล้วรวมกัน
  var mode = '', over = false; // กล่องที่เปิดอยู่ '' | pause | quit, over = กล่องยืนยันเปิดทับหน้าหยุด
  var api = null, last = 0, touched = false, leaving = false, rising = 0;

  var GB = window.GameBack = {
    menu: null,
    now: function () { return (asked || Date.now()) - lost; },
    asking: function () { return !!asked; },
    big: function (f) { api = f; },
    tap: function () { touched = true; fill(); }, // เกมใน iframe เรียกทุกครั้งที่มีการแตะจริง
    leave: leave,
    halt: halt
  };
  if (!window.history || !history.pushState || !window.addEventListener) { GB.tap = function () {}; GB.leave = function () { location.hash = '#/games'; }; return; }
  LANG.add('en', { 'หยุดเกมไว้ก่อน': 'Game paused', 'จะเล่นต่อ กลับสู่เมนูหลัก หรือออกเกม': 'Keep playing, go to the main menu, or leave the game?', 'กลับสู่เมนูหลัก': 'Main menu', 'ออกเกม': 'Leave game',
    'ต้องการออกจากเกมหรือไม่': 'Leave the game?', 'ออกแล้วจะกลับไปหน้ารวมเกม': 'You will go back to the list of games.' });

  function game() { var m = /^#\/game\/([a-z]+)$/.exec(location.hash); return m ? m[1] : ''; }
  function app() { return document.getElementById('app'); }
  function seen(root, s) { return [].filter.call(root.querySelectorAll(s), function (x) { return x.getClientRects().length; })[0]; }

  /* ---------- ชั้นกันหลุด ---------- */
  function level() { return (history.state && history.state.gb) || 0; }
  function afterGames() { // รายการก่อนหน้าคือหน้ารวมเกมอยู่แล้วหรือไม่ เบราว์เซอร์ที่บอกไม่ได้ถือว่าไม่ใช่
    try { return /#\/games$/.test(navigation.entries()[navigation.currentEntry.index - 1].url); } catch (e) { return false; }
  }
  function fill() {
    var id = game(), n = level(), ua = navigator.userActivation;
    if (!id || !touched || leaving || n >= TOP || Date.now() < rising || ua && !ua.hasBeenActive) return;
    history.scrollRestoration = 'manual'; // ลงมาจากชั้นกันหลุดแล้วจอไม่เลื่อน
    if (!n) {
      if (afterGames()) history.replaceState({ gb: 1 }, '');
      else { history.replaceState(null, '', '#/games'); history.pushState({ gb: 1 }, '', '#/game/' + id); } // เปิดเกมจากลิงก์ตรงหรือหน้าอื่น: แทรกหน้ารวมเกมไว้ข้างหลัง
      n = 1;
    }
    while (n < TOP) history.pushState({ gb: ++n }, '');
    last = n;
  }
  function leave() {
    if (leaving) return;
    var n = level();
    if (!n) { location.hash = '#/games'; return; }
    leaving = true; if (Date.now() >= rising) history.go(-n); // กำลังเดินหน้าอยู่: รอให้ถึงก่อน (ดู popstate)
  }

  /* ---------- กล่องถาม ---------- */
  function box(h, p, l) {
    UI.dlg('<h1 id="dlgt">' + LANG.t(h) + '</h1><p>' + LANG.t(p) + '</p>' + l.map(function (b, i) {
      return '<button type="button" class="u-btn u-wide' + (i ? '' : ' u-p') + '" data-gb="' + b[0] + '">' + LANG.t(b[1]) + '</button>'; }).join(''), true);
  }
  function ask(m) {
    mode = m; if (!asked) asked = Date.now();
    if (document.fullscreenElement && document.exitFullscreen) { document.exitFullscreen().catch(function () {}); } // กล่องอยู่นอกกรอบเกม เต็มจออยู่จะมองไม่เห็น
    if (window.GameSay) window.GameSay.hush();
    if (m === 'pause') box('หยุดเกมไว้ก่อน', 'จะเล่นต่อ กลับสู่เมนูหลัก หรือออกเกม', [['go', 'เล่นต่อ'], ['home', 'กลับสู่เมนูหลัก'], ['quit', 'ออกเกม']]);
    else box('ต้องการออกจากเกมหรือไม่', 'ออกแล้วจะกลับไปหน้ารวมเกม', [['stay', 'เล่นต่อ'], ['out', 'ยืนยัน']]);
  }
  function run() { if (asked) { lost += Date.now() - asked; asked = 0; } mode = ''; over = false; }
  function shut() { UI.close(); run(); }
  function big() { var g = api && api(); if (!g || g.back() === 'out') leave(); return 'step'; } // ยังโหลดไม่เสร็จหรือเปิดไม่สำเร็จ: ออกเลย
  function stay() { if (over) { over = false; ask('pause'); } else shut(); }
  function home() {
    shut();
    if (GB.menu) return GB.menu();
    var b = seen(app(), MENU) || seen(app(), MISSION); if (b) b.click();
  }

  /* ---------- หน้าหยุดของเกมใหญ่ ----------
     หน้าตาเป็นของแต่ละเกม ตรงนี้คุมแค่การสลับหน้า: root มี [data-pane=pause] กับ [data-pane=sure] ปุ่มข้างในใช้ data-h = go เล่นต่อ, home เมนูหลัก, quit ออกเกม, stay ไม่ออกแล้ว (กลับหน้าหยุด), out ยืนยันออก
     data-to = เปิด pane ชื่อนั้น (เช่น ถามก่อนเริ่มชั้นใหม่) กด Back ใน pane ไหนก็กลับหน้าหยุด  ปุ่ม option ที่ไม่ปิดหน้าหยุด (เสียง) เกมดูแลเอง
     data-first = ปุ่มที่เลือกไว้ให้เมื่อเปิดหน้านั้น  o = { go, home, … } ชื่อตรงกับ data-h เรียกหลังปิดหน้าแล้ว
     ask() = ถามก่อนออกจากหน้าแรกของเกม: เปิดหน้ายืนยันเลย ไม่ผ่านหน้าหยุด (H.asking) กดเล่นต่อหรือ Back = ปิด กลับหน้าแรก แล้วเรียก o.stay */
  function halt(root, o) {
    function pane(n) {
      [].forEach.call(root.querySelectorAll('[data-pane]'), function (p) { p.hidden = p.getAttribute('data-pane') !== n; });
      var b = root.querySelector('[data-pane="' + n + '"] [data-first]'); if (b) b.focus({ preventScroll: true });
    }
    var H = { on: false, asking: false,
      open: function () { H.on = true; root.hidden = false; pane('pause'); },
      ask: function () { H.on = H.asking = true; root.hidden = false; pane('sure'); },
      close: function () { H.on = H.asking = false; root.hidden = true; },
      back: function () { if (H.asking) act('stay'); else if (root.querySelector('[data-pane="pause"]').hidden) pane('pause'); else act('go'); } };
    function act(a) {
      if (a === 'quit') pane('sure'); else if (a === 'stay' && !H.asking) pane('pause'); else if (a === 'out') leave();
      else if (o[a]) { H.close(); o[a](); }
    }
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-h],[data-to]'); if (!b || !H.on) return; if (b.hasAttribute('data-to')) pane(b.getAttribute('data-to')); else act(b.getAttribute('data-h')); });
    return H;
  }

  /* ---------- กด Back 1 ครั้ง ---------- */
  function small() {
    var o = document.getElementById('ov'), b;
    if (!o.hidden) { // หน้าต่างจบรอบ = กลับหน้าเลือกด่าน
      if (o.querySelector('[data-disc]')) { leave(); return 'step'; } // ข้อความก่อนใช้งาน ปิดเองไม่ได้
      b = o.querySelector(MENU); if (b) b.click(); else UI.close(); return 'step';
    }
    if ((b = seen(app(), '#sClose'))) { b.click(); return 'step'; } // วิธีแบ่งทีละขั้นของเกมเศษส่วน
    if (app().querySelector(PLAY)) return 'play';
    if ((b = seen(app(), STEP))) { b.click(); return 'step'; }
    return 'home';
  }
  function back() {
    if (mode === 'quit') return stay();
    if (mode === 'pause') return shut();
    var r; try { r = BIG[game()] ? big() : small(); } catch (e) { if (BIG[game()]) return leave(); r = 'home'; }
    if (r === 'step') return;
    over = false; ask(r === 'play' ? 'pause' : 'quit');
  }

  last = level(); // โหลดหน้าใหม่ตอนยืนอยู่บนชั้นกันหลุด
  ['pointerup', 'click', 'keydown'].forEach(function (t) { window.addEventListener(t, function (e) { if (e.isTrusted) GB.tap(); }, true); });
  window.addEventListener('click', function (e) {
    var c = e.target.closest, b = mode && c && e.target.closest('[data-gb]'), a = c && e.target.closest('a[href="#/games"]');
    if (b) {
      e.preventDefault(); e.stopPropagation(); b = b.getAttribute('data-gb');
      if (b === 'go') shut(); else if (b === 'home') home(); else if (b === 'quit') { over = true; ask('quit'); } else if (b === 'stay') stay(); else leave();
    } else if (a && game() && level() && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); leave(); } // ถอยออกแทนการเดินหน้า ไม่งั้นกด Back ที่หน้ารวมเกมแล้วเด้งกลับเข้าเกม
  }, true);
  // ระหว่างถาม แป้นพิมพ์ต้องไม่ไปถึงเกมข้างหลัง (Tab ให้ ui.js ดูแล)
  window.addEventListener('keydown', function (e) { if (mode && e.key !== 'Tab') e.stopPropagation(); }, true);
  // เดินในประวัติแล้ว Chrome นับว่ายังไม่ได้แตะ ต้องรอแตะใหม่ก่อนเพิ่มชั้น
  if (window.navigation && navigation.addEventListener) navigation.addEventListener('navigate', function (e) { if (e.navigationType === 'traverse') touched = false; });
  window.addEventListener('popstate', function () {
    var was = last; last = level();
    if (!game() || !last) return;
    if (last >= was) { rising = 0; if (leaving) history.go(-last); return; } // เดินหน้ากลับขึ้นมาแล้ว
    if (leaving) return;
    back();
    if (!leaving && last <= LOW) { rising = Date.now() + 600; history.go(TOP - last); } // เฉพาะตอนใกล้หมด เพราะกด Back ซ้อนตอนกำลังเดินหน้า การกดนั้นอาจหาย
  });
  window.addEventListener('hashchange', function () { // ออกจากเกม หรือเปลี่ยนเกม (app.js ปิดหน้าต่างให้)
    run(); last = level(); leaving = false; rising = 0; GB.menu = null;
    if (game()) fill(); else history.scrollRestoration = 'auto';
  });
})();
