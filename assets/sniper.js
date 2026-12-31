// เกมตำรวจสไนเปอร์ Police Sniper: ดูประกาศจับแล้วหาคนร้ายในฝูงชน เล่นไปเรื่อยๆ จนหัวใจหมด Score Board นับจำนวนที่จับได้
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/sniper/ เปิดใน iframe เต็มจอเมื่อเข้าเกมเท่านั้น ความยากอยู่ใน data/games/sniper.json
// เกมกินทั้งหน้าต่าง (canvas ปุ่มกด เสียง เต็มจอ) จึงแยกเป็นหน้าของตัวเอง ออกจากเกม = ถอด iframe ทิ้ง ทุกอย่างหยุดพร้อมกัน
// อัปเดตตัวเกมด้วย _tools/sniper/import.mjs ไม่แก้ assets/sniper/game.js เอง
// env (จาก app.js) = { render, alive(), best(size, ค่า) → Promise<ข้อความ>, mine(size), top(size) → Promise<{ name, rows }>, sync(), who, cfg }
(function () {
  'use strict';
  var DIR = 'assets/sniper/index.html', SIZE = 1, FULL = 9999; // Score Board ของเว็บเรียงค่าน้อยขึ้นก่อนทุกเกม เกมนี้จับมากดีกว่า จึงเก็บ 9999 − จำนวนที่จับได้
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var env = null, frame = null, leaving = false;

  function flip(n) { return FULL - Math.round(n); }

  /* ---------- ค่าใน JSON → ค่าที่ตัวเกมใช้ (n = จับได้แล้วกี่คน) ---------- */
  function ramp(r) { // { from, step, every, min, max, round } = เริ่มที่ from แล้วเปลี่ยนทีละ step ต่อ 1 คน (หรือต่อ every คน) ไม่ต่ำกว่า min ไม่เกิน max
    return function (n) {
      var v = r.from + (r.every ? Math.floor(n / r.every) : n) * r.step; if (r.round) v = Math.round(v);
      return Math.min(r.max == null ? Infinity : r.max, Math.max(r.min == null ? -Infinity : r.min, v));
    };
  }
  function stairs(t) { return function (n) { var v = t[0][1]; t.forEach(function (x) { if (n >= x[0]) v = x[1]; }); return v; }; } // [[จับได้กี่คน, ค่า], …]
  function pickN(d) { var c = ramp(d.count); return function (n) { return d.list.slice(0, c(n)); }; }
  var SHAPE = { // ช่องไหนเป็นค่าแบบไหน
    ramp: ['heartGap', 'heartShow', 'stay', 'speed', 'crowd', 'alike', 'eventGap', 'runSpeed', 'runTime', 'decoyGap'], stairs: ['posters', 'eventMax', 'decoyMax'], list: ['differ'],
    num: ['hearts', 'heartCap', 'slotDrop', 'zoom', 'dragSpeed', 'assist', 'reload', 'wrongWait', 'hintAfter', 'hintUntil', 'perPlace', 'nextPoster', 'eventFrom', 'bigScreen', 'trickFrom'],
    bool: ['slotFilled', 'invert'], map: ['moveFloor', 'hide', 'events', 'decoys']
  }, MAKE = { ramp: ramp, stairs: stairs, list: pickN };
  function rules(c) {
    var o = {};
    Object.keys(SHAPE).forEach(function (s) { SHAPE[s].forEach(function (k) { o[k] = MAKE[s] ? MAKE[s](c[k]) : c[k]; }); });
    return { cfg: o, places: c.places };
  }

  /* ---------- ปุ่ม Back ของ Android (แบบเดียวกับ rift.js) ---------- */
  // ตอนอยู่ในเกม ประวัติเรียงเป็น #/games > ตัวเกม (sniper 1) > ชั้นกันหลุด (sniper 2)
  // กด Back = หลุดจากชั้นกันหลุดมาที่ตัวเกม แล้วถามเกมว่าจะหยุด/ปิดหน้าที่ซ้อนอยู่ หรือออก ถ้าไม่มีชั้นกันหลุด Back จะไปที่ #/games เอง
  // Chrome ข้ามรายการที่เพิ่มโดยไม่มีการแตะจอ จึงเพิ่มตอนแตะเท่านั้น (site.js เรียก tap ทุกครั้งที่แตะในเกม)
  function level() { return (history.state && history.state.sniper) || 0; }
  function afterGames() { // รายการก่อนหน้าคือหน้ารวมเกมอยู่แล้วหรือไม่ เบราว์เซอร์ที่บอกไม่ได้ถือว่าไม่ใช่
    try { return /#\/games$/.test(navigation.entries()[navigation.currentEntry.index - 1].url); } catch (e) { return false; }
  }
  function tap() {
    var ua = navigator.userActivation;
    if (!frame || leaving || !env.alive() || level() === 2 || ua && !ua.isActive) return;
    if (!level()) {
      if (afterGames()) history.replaceState({ sniper: 1 }, '');
      else { history.replaceState(null, '', '#/games'); history.pushState({ sniper: 1 }, '', '#/game/sniper'); } // เปิดเกมจากลิงก์ตรงหรือหน้าอื่น: แทรกหน้ารวมเกมไว้ข้างหลัง
    }
    history.pushState({ sniper: 2 }, '');
  }
  function leave() {
    if (leaving) return;
    var n = level();
    if (n) { leaving = true; history.go(-n); } else location.hash = '#/games';
  }
  if (window.addEventListener) window.addEventListener('popstate', function () {
    if (!frame || leaving || !env.alive() || level() !== 1) return;
    var stay = false;
    try { stay = frame.contentWindow.SniperBack(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    if (!stay) leave();
  });

  /* ---------- เปิดและปิดเกม ---------- */
  function stop() {
    if (!frame) return;
    try { frame.contentWindow.SniperStop(); } catch (e) { /* ยังโหลดไม่เสร็จ */ }
    frame.remove(); frame = null; delete window.SniperHost;
  }
  function open() {
    stop(); leaving = false;
    env.render('<div class="u-lift u-snip" id="snipbox"><p class="u-liftm" role="status">กำลังเตรียมด่าน…</p></div>');
    var box = document.getElementById('snipbox'), e = env, r = rules(e.cfg), f = document.createElement('iframe');
    function mine() { var x = e.mine(SIZE); return x ? flip(x.v) : 0; }
    window.SniperHost = {
      cfg: r.cfg, places: r.places, free: !!e.free, who: String(e.who || '').toLowerCase(), best: mine, // free = เล่นฟรี ไม่มี Score Board
      sync: function () { return e.sync().then(mine); },
      save: function (n) { return e.best(SIZE, flip(n)); },
      top: function () { return e.top(SIZE).then(function (t) { return { name: t.name, rows: t.rows.map(function (x) { return { rank: x.rank, nick: x.nick, n: flip(x.v), me: x.me }; }) }; }); },
      exit: leave, tap: tap
    };
    function bad() {
      stop(); if (!box.isConnected) return;
      box.innerHTML = '<div class="u-liftm"><p>เปิดเกมไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่</p><p><button type="button" class="u-btn u-p" id="snipre">ลองใหม่</button> <a class="u-btn" href="#/games">กลับหน้าเกม</a></p></div>';
      document.getElementById('snipre').onclick = open;
    }
    f.className = 'u-lifth'; f.title = 'เกมตำรวจสไนเปอร์'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
    f.onload = function () {
      if (f !== frame) return;
      if (!f.contentWindow.SniperStop || !f.contentWindow.SniperReady) return bad();
      box.classList.add('u-on'); f.contentWindow.focus();
    };
    f.onerror = bad; f.src = DIR + VER; frame = f; box.appendChild(f);
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (frame && env && !env.alive()) stop(); });

  window.Games = window.Games || {};
  var G = window.Games.sniper = function (el, e) { env = e; open(); };
  G.ui = true; G.rules = rules; G.shape = SHAPE;
  G.board = {
    note: 'จับคนร้ายได้กี่คนในเกมเดียว จับได้มากอยู่บน นับเมื่อหัวใจหมด',
    sizes: [[SIZE, 'จับคนร้าย', 'เล่นจนหัวใจหมด']],
    cell: function (r) { return '<td class="u-r"><b>' + flip(r.v) + ' คน</b></td>'; },
    say: function (r) { return ' จับได้ ' + flip(r.v) + ' คน'; }
  };
  // ตรวจ data/games/sniper.json ก่อนขึ้นเว็บ (check-site.js) คืนข้อความที่ผิด
  G.check = function (c) {
    var bad = [], isN = function (v) { return typeof v === 'number' && isFinite(v); };
    function rampOk(r, at) {
      if (!r || !isN(r.from) || !isN(r.step)) return bad.push(at + ' ต้องมี from กับ step เป็นตัวเลข');
      ['every', 'min', 'max'].forEach(function (k) { if (r[k] != null && !isN(r[k])) bad.push(at + '.' + k + ' ต้องเป็นตัวเลข'); });
      var f = ramp(r); for (var n = 0; n <= 300; n++) if (!(f(n) > 0)) return bad.push(at + ' เมื่อจับได้ ' + n + ' คน ได้ค่า ' + f(n) + ' ต้องมากกว่า 0');
    }
    SHAPE.num.forEach(function (k) { if (!isN(c[k]) || c[k] < 0) bad.push(k + ' ต้องเป็นตัวเลขไม่ติดลบ'); });
    SHAPE.bool.forEach(function (k) { if (typeof c[k] !== 'boolean') bad.push(k + ' ต้องเป็น true หรือ false'); });
    SHAPE.ramp.forEach(function (k) { rampOk(c[k], k); });
    SHAPE.stairs.forEach(function (k) { var t = c[k]; if (!Array.isArray(t) || !t.length || t[0][0] !== 0 || t.some(function (x, i) { return !(x[1] >= 1) || i && x[0] <= t[i - 1][0]; })) bad.push(k + ' ต้องเป็น [[0, ค่า], [จับได้กี่คน, ค่า], …] เรียงจากน้อยไปมาก'); });
    if (!c.differ || !Array.isArray(c.differ.list) || !c.differ.list.length) bad.push('differ.list ว่าง'); else rampOk(c.differ.count, 'differ.count');
    SHAPE.map.forEach(function (k) { if (!c[k] || !Object.keys(c[k]).length || Object.keys(c[k]).some(function (x) { return !isN(c[k][x]) || c[k][x] < 0; })) bad.push(k + ' ต้องมีตัวเลขครบทุกช่อง'); });
    if (!(c.hearts >= 1 && c.heartCap >= c.hearts && c.hearts % 1 === 0)) bad.push('hearts ต้องเป็นจำนวนเต็มตั้งแต่ 1 และไม่เกิน heartCap'); // 0 = เล่นไม่มีวันจบ ไม่มีคะแนนขึ้น Score Board
    if (!(c.perPlace >= 1)) bad.push('perPlace ต้องตั้งแต่ 1');
    if (!(c.posters || []).every(function (x) { return x[1] <= 3; })) bad.push('posters มีได้ไม่เกิน 3 ใบ');
    var ids = ['town', 'mall', 'fair', 'snow', 'night'], got = (c.places || []).map(function (p) { return p.id; });
    if (!got.length || got.some(function (x, i) { return ids.indexOf(x) < 0 || got.indexOf(x) !== i; })) bad.push('places ต้องเลือกจาก ' + ids.join(' ') + ' ไม่ซ้ำกัน');
    (c.places || []).forEach(function (p) { if (!isN(p.root) || !isN(p.bpm)) bad.push('places ' + p.id + ' ต้องมี root กับ bpm'); });
    return bad;
  };
})();
