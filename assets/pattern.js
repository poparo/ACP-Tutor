// เกมอะไรมาต่อไป Patterns: สุ่มโจทย์ใหม่ทุกครั้งจากกฎ ไม่จับเวลา ไม่มี Score Board
// env (จาก app.js) = { esc, render(html, keep), alive() }
(function () {
  'use strict';
  var N = 10, LV = [['ง่าย', 'ภาพ 2 แบบ นับทีละ 1'], ['กลาง', 'ภาพ 3 แบบ นับข้าม ลูกศร'], ['ยาก', 'ชุดที่ยาวขึ้น เลขสลับกฎ']];
  var UI = window.UI, env = null, S = { lv: 0, q: null, i: 0, ok: 0, pick: null }, SEEN = [];
  function rnd(n) { return Math.floor(Math.random() * n); }
  function one(a) { return a[rnd(a.length)]; }
  function range(n, f) { var o = []; for (var i = 0; i < n; i++) o.push(f(i)); return o; }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- ตัวสร้างโจทย์: คืน { seq, ans, opts, why } ---------- */
  function q(seq, more, why) { // ตัวสุดท้ายของ seq = คำตอบ, more = ตัวเลือกลวงเรียงตามที่อยากใช้ก่อน
    var ans = seq.pop(), o = [ans];
    more.forEach(function (x) { if (o.length < 4 && o.indexOf(x) < 0) o.push(x); });
    return { seq: seq, ans: ans, opts: mix(o), why: why };
  }
  function pics(shape) { // 'ABB' = ภาพวนซ้ำ โชว์อย่างน้อย 2 รอบเต็ม
    return function () {
      var p = mix(window.GAME_PICS.slice()), unit = shape.split('').map(function (c) { return p['ABC'.indexOf(c)]; }), k = unit.length;
      return q(range(k * 2 + 1 + rnd(k), function (i) { return unit[i % k]; }), p, 'ซ้ำชุด ' + unit.join('') + ' ไปเรื่อย\u00a0ๆ');
    };
  }
  function nums(list, why) { // ตัวเลือกลวง: เลขใกล้คำตอบที่ไม่ได้อยู่ในโจทย์
    var a = list[list.length - 1], d = Math.abs(a - list[list.length - 2]);
    var near = mix([a + 1, a - 1, a + d, a + 2, a - 2]).concat(range(8, function (i) { return a + 3 + i; })).filter(function (x) { return x > 0 && list.indexOf(x) < 0; });
    return q(list, near, why);
  }
  function step(d, lo, hi) { return function () { var a = lo + rnd(hi - lo + 1); return nums(range(5, function (i) { return a + d * i; }), (d > 0 ? 'เพิ่ม' : 'ลด') + 'ทีละ ' + Math.abs(d)); }; }
  function twice() { var a = 1 + rnd(6); return nums(range(5, function (i) { return a * Math.pow(2, i); }), 'คูณ 2 ทุกครั้ง'); }
  function faster() { var a = 1 + rnd(20), b = 1 + rnd(2); return nums(range(6, function (i) { return a + i * b + i * (i - 1) / 2; }), 'เพิ่ม ' + range(5, function (i) { return b + i; }).join(' แล้วเพิ่ม ')); }
  function swap() {
    var a = 1 + rnd(20), x = one([[1, 2], [2, 1], [1, 3], [3, 1], [2, 5], [5, 2], [1, 10], [10, 1]]);
    return nums(range(7, function (i) { return a + Math.ceil(i / 2) * x[0] + Math.floor(i / 2) * x[1]; }), 'สลับกัน เพิ่ม ' + x[0] + ' แล้วเพิ่ม ' + x[1]);
  }
  function arrows(all, turn) { // turn = กี่ช่องต่อครั้ง
    return function () {
      var a = rnd(all.length), d = one([1, -1]), k = all.length;
      return q(range(6, function (i) { return all[(a + d * turn * i + k * 9) % k]; }), mix(all.slice()), 'หมุน' + (d > 0 ? 'ตาม' : 'ทวน') + 'เข็มนาฬิกาครั้งละเท่ากัน');
    };
  }
  function grow() { // A B, A BB, A BBB, …
    var p = mix(window.GAME_PICS.slice()), l = [];
    [1, 2, 3, 4].forEach(function (n) { l.push(p[0]); for (var i = 0; i < n; i++) l.push(p[1]); });
    return q(l.slice(0, one([10, 11])), p, p[1] + ' เพิ่มขึ้นชุดละ 1');
  }
  function letters() { var a = rnd(26 - 8); return q(range(5, function (i) { return String.fromCharCode(65 + a + i * 2); }), mix([7, 9, 6, 5].map(function (i) { return String.fromCharCode(65 + (a + i) % 26); })), 'เว้น 1 ตัวอักษรทุกครั้ง'); }
  var A4 = ['↑', '→', '↓', '←'], A8 = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  var GEN = [
    [pics('AB'), pics('AAB'), pics('ABB'), step(1, 1, 60)],
    [pics('ABC'), pics('AABB'), pics('ABBC'), pics('AABC'), step(2, 1, 40), step(5, 5, 60), step(10, 1, 50), step(-1, 6, 60), arrows(A4, 1)],
    [grow, step(3, 1, 50), step(4, 1, 50), step(-2, 12, 80), step(-5, 25, 95), twice, faster, swap, letters, arrows(A8, 1)]
  ];
  // โจทย์ใหม่ที่ยังไม่เจอ (จำ 300 ข้อล่าสุดในเครื่อง) และกฎไม่ซ้ำกับข้อก่อนหน้า
  function make(lv) {
    var k, x, g, n = 0;
    do { do { g = rnd(GEN[lv].length); } while (g === make.g); x = GEN[lv][g](); k = x.seq.join(' '); } while (SEEN.indexOf(k) >= 0 && ++n < 200);
    make.g = g; SEEN.push(k); SEEN = SEEN.slice(-300);
    try { localStorage.setItem('pt:seen', JSON.stringify(SEEN)); } catch (e) {}
    return x;
  }

  /* ---------- หน้าจอ ---------- */
  function setup() {
    env.render('<div class="u-pg u-narrow"><h1>อะไรมาต่อไป <span>Patterns</span></h1><section class="u-card"><div class="u-form"><div class="u-fld">ระดับ<div class="u-pick u-three">' +
      LV.map(function (l, i) { return '<button type="button" data-pt="lv' + i + '" aria-pressed="' + (i === S.lv) + '"><b>' + l[0] + '</b><small>' + l[1] + '</small></button>'; }).join('') + '</div></div>' +
      '<p class="u-mut u-sm">ดูว่าเรียงกันแบบไหน แล้วเลือกตัวที่ควรมาต่อ รอบละ ' + N + ' ข้อ โจทย์สุ่มใหม่ทุกครั้ง</p><button type="button" class="u-btn u-p u-wide" data-pt="go">เริ่มเล่น</button></div></section></div>', true);
  }
  function next() { S.pick = null; S.q = make(S.lv); draw(); }
  function draw() {
    var x = S.q, done = S.pick != null, good = S.pick === x.ans, e = env.esc;
    env.render('<div class="u-pg u-narrow"><div class="u-hd u-mh"><div class="u-pls"><span class="u-pl" style="--c:var(--pri)">ข้อ <b>' + (S.i + 1) + '/' + N + '</b></span><span class="u-pl" style="--c:var(--ok)">ถูก <b>' + S.ok + '</b></span></div><button type="button" class="u-btn" data-pt="set">เลือก Level</button></div>' +
      '<section class="u-card u-pq"><h1>อะไรมาต่อไป</h1><div class="u-sq">' + x.seq.map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') + '<span class="u-ask' + (done ? ' u-ok' : '') + '">' + (done ? e(x.ans) : '?') + '</span></div>' +
      '<div class="u-op" role="group" aria-label="ตัวเลือก">' + x.opts.map(function (c, i) { return '<button type="button" data-pt="op' + i + '"' + (done ? ' disabled' : '') + ' class="' + (!done ? '' : c === x.ans ? 'u-ok' : c === S.pick ? 'u-no' : '') + '">' + e(c) + '</button>'; }).join('') + '</div>' +
      '<div role="status">' + (done ? '<p class="u-why"><b class="' + (good ? 'u-yes' : 'u-bad') + '">' + (good ? 'ถูกต้อง' : 'ยังไม่ใช่ คำตอบคือ ' + e(x.ans)) + '</b> ' + e(x.why) + '</p>' : '') + '</div>' +
      (done ? '<button type="button" class="u-btn u-p u-wide" data-pt="next">' + (S.i + 1 < N ? 'ข้อถัดไป' : 'ดูผล') + '</button>' : '') + '</section></div>', true);
    var b = document.querySelector(done ? '[data-pt=next]' : '[data-pt=op0]'); if (b) b.focus({ preventScroll: true });
  }
  function end() {
    UI.dlg('<h1 id="dlgt">ตอบถูก ' + S.ok + ' จาก ' + N + ' ข้อ</h1><p>' + (S.ok >= 9 && S.lv < 2 ? 'เก่งมาก ลองระดับ' + LV[S.lv + 1][0] + 'ได้เลย' : S.ok >= 7 ? 'เก่งมาก' : 'เล่นอีกรอบ จะเจอโจทย์ใหม่ทั้งหมด') + '</p>' +
      '<div class="u-bs"><button type="button" class="u-btn" data-pt="set">เลือก Level</button><button type="button" class="u-btn u-p" data-pt="go">เล่นอีกครั้ง</button></div>');
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-pt]'); if (!b || !env || !env.alive()) return;
    var a = b.getAttribute('data-pt'), n = Number(a.slice(2));
    if (a.slice(0, 2) === 'lv') { S.lv = n; setup(); var s = document.querySelector('[data-pt=lv' + n + ']'); if (s) s.focus({ preventScroll: true }); return; }
    if (a.slice(0, 2) === 'op') { if (S.pick != null) return; S.pick = S.q.opts[n]; if (S.pick === S.q.ans) S.ok++; return draw(); }
    if (a === 'next') { if (S.i + 1 >= N) return end(); S.i++; return next(); }
    UI.close();
    if (a === 'go') { S.i = 0; S.ok = 0; return next(); }
    setup();
  });
  window.Games = window.Games || {};
  window.Games.pattern = function (el, e) { env = e; try { SEEN = JSON.parse(localStorage.getItem('pt:seen')) || []; } catch (x) {} setup(); };
  window.Games.pattern.ui = true;
  window.Games.pattern.make = make; // ให้ชุดทดสอบเรียกได้
})();
