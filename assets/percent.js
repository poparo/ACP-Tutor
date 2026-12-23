// ร้อยละ Percent Pop: ร้อยละคือเท่าไรจาก 100 แล้วหาร้อยละของจำนวน ลดราคา และกำไร
// ค่าของแต่ละระดับ เรื่องในโจทย์ และของที่ลดราคา อยู่ใน data/games/percent.json · โครงเกมอยู่ใน round.js
(function () {
  'use strict';
  var Rnd = window.Rnd, gcd = Rnd.gcd, th = Rnd.th;
  function dec(p) { return p % 10 ? '0.' + (p < 10 ? '0' : '') + p : '0.' + p / 10; } // 25 → 0.25
  function part(p, n) { return p * n / 100; }
  var MAKE = {
    grid: function (L) { var p = Rnd.n(L.from || 1, 99); return { paint: Math.random() < .5, p: p, n: 0, ans: p }; },
    conv: function (L) {
      var d = Rnd.of(L.dens), n = Rnd.n(1, d - 1), p = Rnd.n(1, 99);
      if (Math.random() < L.dec) return { from: dec(p), p: p, ans: p };
      return gcd(n, d) === 1 && 100 % d === 0 ? { from: Rnd.fr(n, d), n: n, d: d, ans: 100 / d * n } : null;
    },
    part: function (L, c) { var b = Rnd.of(L.of), a = Rnd.n(1, b - 1), i = Rnd.n(0, c.stories.length - 1); return a * 100 % b ? null : { a: a, b: b, text: c.stories[i], ans: a * 100 / b }; },
    find: function (L) { var p = Rnd.of(L.pct), n = Rnd.n(L.from / L.by, L.to / L.by) * L.by; return part(p, n) % 1 ? null : { p: p, n: n, bar: !!L.bar, ans: part(p, n) }; },
    deal: function (L, c) {
      var k = Rnd.of(L.deals), it = Rnd.of(c.goods), p = Rnd.of(L.pct), n = Rnd.n(Math.ceil(it.from / L.by), Math.floor(it.to / L.by)) * L.by, v = part(p, n);
      return !n || v % 1 ? null : { deal: k, it: it, p: p, n: n, cut: v, ans: v };
    }
  };
  function make(R) {
    var L = R.L;
    return Rnd.draw(function () { var q = MAKE[L.kind](L, R.cfg); if (!q) return null; q.kind = L.kind; q.step = 0; q.key = [q.paint, q.from, q.a, q.b, q.p, q.n, q.deal].join(); return q; }, 'percent ' + L.desc);
  }
  function pay(q) { return q.deal === 'gain' ? q.n + q.cut : q.n - q.cut; }
  function fill(q) { return Rnd.cells(10, 10, function (i) { return i < (q.paint ? q.n : q.p) && 'fa-a'; }, q.paint ? 'ตาราง 100 ช่อง ระบายแล้ว ' + q.n + ' ช่อง' : 'ตาราง 100 ช่อง ระบายไว้ ' + q.p + ' ช่อง', 'pe-grid'); }
  window.Games = window.Games || {};
  window.Games.percent = window.RoundGame({
    title: 'ร้อยละ', en: 'Percent Pop', done: 'ครบ 5 ข้อแล้ว', max: 5,
    how: '% อ่านว่าเปอร์เซ็นต์ หรือร้อยละ แปลว่ากี่ส่วนจาก 100',
    modes: [{ id: 'know', name: 'รู้จักร้อยละ', icon: '💯' }, { id: 'find', name: 'หาร้อยละ', icon: '🏷️' }],
    make: make,
    bad: function (q, R) { return q.ans % 1 || q.ans <= 0 ? 'คำตอบต้องเป็นจำนวนเต็ม' : R.cfg.stories && R.cfg.stories.some(function (s) { return !/\{a\}/.test(s) || !/\{b\}/.test(s); }) ? 'stories ต้องมี {a} และ {b}' : ''; },
    fields: function (q) { return q.paint ? [] : ['v']; },
    ask: function (q) {
      if (q.kind === 'grid') return q.paint ? 'ลากนิ้วระบายสีให้ได้ <span class="rg-q">' + q.p + '%</span>' : 'ระบายสีไว้กี่เปอร์เซ็นต์';
      if (q.kind === 'conv') return '<span class="rg-q">' + q.from + ' = ? %</span>';
      if (q.kind === 'part') return q.text.replace('{a}', '<b class="pe-n">' + q.a + '</b>').replace('{b}', '<b class="pe-n">' + q.b + '</b>') + '<br><b>คิดเป็นกี่เปอร์เซ็นต์</b>';
      if (q.kind === 'find') return '<span class="rg-q">' + q.p + '% ของ ' + th(q.n) + ' = ?</span>';
      return q.deal === 'sale' ? q.step ? 'ลดไป ' + th(q.cut) + ' บาท <b>ต้องจ่ายกี่บาท</b>' : 'ลดราคา ' + q.p + '% <b>ลดไปกี่บาท</b>' : q.step ? 'กำไร ' + th(q.cut) + ' บาท <b>ขายกี่บาท</b>' : 'ขายได้กำไร ' + q.p + '% <b>กำไรกี่บาท</b>';
    },
    view: function (q, R) {
      var pic = '', unit = q.kind === 'deal' ? 'บาท' : q.kind === 'find' ? '' : '%';
      if (q.paint) return '<div class="pe-paint">' + fill(q) + '<div class="pe-fix"><button type="button" class="u-btn" data-ra="d1" aria-label="ลบออก 1 ช่อง"' + (R.lock || !q.n ? ' disabled' : '') + '>− 1 ช่อง</button><button type="button" class="u-btn" data-ra="i1" aria-label="เพิ่ม 1 ช่อง"' + (R.lock || q.n > 99 ? ' disabled' : '') + '>+ 1 ช่อง</button></div></div>';
      if (q.kind === 'grid') pic = '<div class="de-pics de-sq">' + fill(q) + '</div>';
      if (q.bar) pic = '<div class="pe-bar">' + Rnd.cells(10, 1, function (i) { return i * 10 < q.p && 'fa-a'; }, 'แท่งแบ่ง 10 ช่อง ช่องละ 10%') + '<div class="pe-end"><span>ทั้งแท่ง 100%</span><b>' + th(q.n) + '</b></div></div>';
      if (q.kind === 'deal') pic = '<div class="pe-tag"><span class="pe-em" aria-hidden="true">' + q.it.icon + '</span><div><b>' + q.it.name + '</b><span>' + (q.deal === 'sale' ? 'ราคา ' : 'ซื้อมา ') + '<b class="pe-n">' + th(q.n) + '</b> บาท</span></div><span class="pe-off">' + (q.deal === 'sale' ? 'ลด ' : 'กำไร ') + q.p + '%</span></div>';
      return '<div class="rg-two"><section class="de-left">' + pic + '<div class="fa-line">= ' + R.box('v', 'คำตอบ') + (unit ? ' <span class="pe-u">' + unit + '</span>' : '') + '</div></section><section class="rg-ans">' + R.pad() + '</section></div>';
    },
    tip: function (q) {
      return q.kind === 'grid' ? 'มี 100 ช่อง ช่องละ 1% แถวละ 10%' : q.kind === 'conv' ? '% คือกี่ส่วนจาก 100' : q.kind === 'part' ? 'เทียบกับทั้งหมด ' + q.b + ' ให้เป็นเต็ม 100' : q.bar ? 'แบ่ง 10 ช่องเท่า ๆ กัน 1 ช่องคือ 10%' : q.kind === 'deal' && q.step ? (q.deal === 'sale' ? 'ราคาเดิม' : 'ราคาที่ซื้อมา') + ' ' + th(q.n) + ' บาท' : q.p + '% คือ ' + q.p + ' ส่วนจาก 100';
    },
    act: function (a, R) { var q = R.q; q.n = Math.max(0, Math.min(100, q.n + (a === 'i1' ? 1 : -1))); R.msg = ''; R.yes = false; R.draw(); },
    bind: function (app, R) { // ลากไปถึงช่องไหน ระบายถึงช่องนั้น
      var q = R.q, svg = app.querySelector('.pe-paint svg'), c; if (!svg || R.lock) return;
      c = svg.querySelectorAll('rect');
      function to(x, y) { var i = Math.max(0, Math.min(9, Math.floor(y / 34))) * 10 + Math.max(0, Math.min(10, Math.ceil(x / 34))); if (y < 0) i = 0; q.n = i; for (var k = 0; k < 100; k++) c[k].setAttribute('class', k < i ? 'fa-a' : 'fa-0'); }
      Rnd.drag(svg, { down: to, move: to, up: function () { R.msg = ''; R.yes = false; R.draw(); } });
    },
    check: function (q, R) {
      var v = q.paint ? q.n : Number(R.f.v), g, m;
      if (q.kind === 'deal' && q.step) {
        if (v === pay(q)) return R.right('ถูกต้อง ' + th(q.n) + (q.deal === 'sale' ? ' − ' : ' + ') + th(q.cut) + ' = ' + th(v) + ' บาท', 2000);
        return R.wrong(R.tries ? th(q.n) + (q.deal === 'sale' ? ' − ' : ' + ') + th(q.cut) + ' = ' + th(pay(q)) : q.deal === 'sale' ? 'เอาราคาเดิมลบส่วนที่ลด' : 'เอาราคาที่ซื้อมาบวกกำไร');
      }
      if (v === q.ans) {
        if (q.kind === 'deal') { q.step = 1; return R.step(q.p + '% ของ ' + th(q.n) + ' คือ ' + th(q.cut) + ' บาท ถูกต้อง'); }
        return R.right('ถูกต้อง ' + (q.kind === 'grid' ? q.p + ' ช่องจาก 100 ช่อง คือ ' + q.p + '%' : q.kind === 'conv' ? q.from + ' = ' + Rnd.fr(q.ans, 100) + ' = ' + q.ans + '%' : q.kind === 'part' ? Rnd.fr(q.a, q.b) + ' = ' + Rnd.fr(q.ans, 100) + ' = ' + q.ans + '%' : q.p + '% ของ ' + th(q.n) + ' = ' + th(q.ans)), 2000);
      }
      if (q.paint) return R.wrong('ตอนนี้ระบายไป ' + v + ' ช่อง คือ ' + v + '% ' + (v < q.p ? 'ยังขาดอีก' : 'เกินไป') + (R.tries ? ' ' + Math.abs(v - q.p) + ' ช่อง' : ''));
      if (q.kind === 'grid') return R.wrong(R.tries ? 'เต็ม ' + Math.floor(q.p / 10) + ' แถว กับอีก ' + q.p % 10 + ' ช่อง' : 'นับแถวที่เต็ม แถวละ 10% แล้วบวกช่องที่เหลือ');
      if (q.kind === 'conv') return R.wrong(q.d ? R.tries ? q.from + ' = ' + Rnd.fr(q.ans, 100) + ' = ' + q.ans + '%' : 'ทำตัวส่วนให้เป็น 100 คูณบนกับล่างด้วย ' + 100 / q.d : q.from + ' = ' + Rnd.fr(q.p, 100) + (R.tries ? ' = ' + q.p + '%' : ''));
      if (q.kind === 'part') {
        g = gcd(q.a, q.b); m = Rnd.fr(q.a, q.b);
        return R.wrong(R.tries ? m + ' = ' + Rnd.fr(q.ans, 100) + ' = ' + q.ans + '%' : 100 % q.b === 0 ? 'เขียนเป็น ' + m + ' แล้วคูณบนกับล่างด้วย ' + 100 / q.b : 'เขียนเป็น ' + m + (g > 1 ? ' = ' + Rnd.fr(q.a / g, q.b / g) : '') + ' แล้วทำตัวส่วนให้เป็น 100');
      }
      if (R.tries) return R.wrong(q.p + '% ของ ' + th(q.n) + ' = ' + th(q.ans));
      if (q.p % 10 === 0 && q.n % 10 === 0) return R.wrong('10% ของ ' + th(q.n) + ' คือ ' + th(q.n / 10) + (q.p > 10 ? ' แล้วคูณ ' + q.p / 10 : ''));
      R.wrong('คิด ' + q.p + ' × ' + th(q.n) + ' แล้วหารด้วย 100');
    }
  });
})();
