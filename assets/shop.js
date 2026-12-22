// ร้านค้าทอนเงินไว Quick Change: บวกราคาของที่ลูกค้าซื้อ แล้วหยิบเหรียญกับธนบัตรใส่ถาดทอนให้พอดี
// ของ ราคา จำนวนชิ้น และเงินที่ลูกค้าจ่าย อยู่ใน data/games/shop.json · โครงเกมอยู่ใน round.js
(function () {
  'use strict';
  var Rnd = window.Rnd, MONEY = [1, 2, 5, 10, 20, 50, 100, 500, 1000], WHO = ['👧', '👦', '👩', '👨', '👵', '👴', '🧑'];
  function sum(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
  function cost(x) { return x.p * x.n; }
  function make(R) {
    var L = R.L;
    return Rnd.draw(function () {
      var it = Rnd.mix(R.cfg.items.filter(function (x) { return x.min <= L.price[1] && x.max >= L.price[0]; })).slice(0, L.count).map(function (x) {
        return { e: x.icon, name: x.name, p: Rnd.n(Math.max(x.min, L.price[0]), Math.min(x.max, L.price[1])), n: L.qty ? Rnd.n(1, L.qty) : 1 };
      }), total = sum(it.map(cost));
      if (it.length < L.count || total < L.total[0] || total > L.total[1] || L.qty && it.every(function (x) { return x.n === 1; })) return null;
      var pay = L.pay.filter(function (p) { var s = sum(p); return s > total && s - Math.min.apply(null, p) < total; }); // จ่ายพอดีจำนวนใบ ไม่ยื่นเกินมาเฉย ๆ
      if (!pay.length) return null;
      pay = Rnd.of(pay);
      return { key: total + ':' + sum(pay), items: it, total: total, pay: pay, paid: sum(pay), back: sum(pay) - total, tray: [], step: 0, who: Rnd.of(WHO) };
    }, 'shop ' + L.desc);
  }
  function coins(L) { var top = Math.max.apply(null, L.pay.map(sum)); return MONEY.filter(function (m) { return m < top; }); }
  function money(v, tag, at) {
    var note = v >= 20;
    return '<' + tag + (tag === 'button' ? ' type="button"' : '') + ' class="' + (note ? 'sh-n' : 'sh-c') + ' sh-' + v + '"' + (at || '') + '><b>' + Rnd.th(v) + '</b>' + (note ? '<i>บาท</i>' : '') + '</' + tag + '>';
  }
  function eq(q) { return q.items.map(function (x) { return x.n > 1 ? x.n + ' × ' + x.p : x.p; }).join(' + '); }
  window.Games = window.Games || {};
  window.Games.shop = window.RoundGame({
    title: 'ร้านค้าทอนเงินไว', en: 'Quick Change', done: 'ขายครบ 5 คนแล้ว',
    how: 'บวกราคาของที่ลูกค้าซื้อ แล้วแตะเหรียญกับธนบัตรใส่ถาดทอนให้พอดี',
    make: make,
    bad: function (q, R) {
      if (q.items.length < 2 || q.items.length > 3) return 'ต้องซื้อ 2–3 อย่าง';
      if (q.back <= 0 || q.total > 999 || q.items.some(function (x) { return !x.name || !(x.p > 0); })) return 'ราคาหรือเงินทอนผิด';
      if (q.pay.some(function (v) { return MONEY.indexOf(v) < 0; })) return 'pay มีเงินที่ไม่มีจริง';
      return '';
    },
    ask: function (q) { return q.step ? 'ลูกค้าจ่าย <b>' + Rnd.th(q.paid) + ' บาท</b> ทอนกี่บาท' : 'ของทั้งหมด <b>รวมกี่บาท</b>'; },
    more: function (q) { return q.step ? 'ราคารวม ' + q.total + ' บาท' : q.items.map(function (x) { return x.name + (x.n > 1 ? ' ' + x.n + ' ชิ้น ชิ้นละ ' : ' ') + x.p + ' บาท'; }); },
    view: function (q, R) {
      var L = R.L, t = sum(q.tray), off = R.lock ? ' disabled' : '';
      return '<div class="rg-two"><section class="u-card sh-bill"><div class="sh-who"><span>' + q.who + '</span><p>' + (R.lock ? 'ขอบคุณนะ' : q.step ? 'จ่ายเท่านี้นะ' : 'ซื้อเท่านี้ รวมกี่บาท') + '</p></div>' +
        '<ul>' + q.items.map(function (x) { return '<li><span class="sh-e">' + x.e + '</span><span>' + x.name + (x.n > 1 ? ' <b>' + x.n + ' ชิ้น</b>' : '') + '</span><b>' + (x.n > 1 ? '<small>ชิ้นละ</small> ' : '') + x.p + ' บาท</b></li>'; }).join('') +
        '<li class="sh-sum"><span>รวม</span><b>' + (q.step ? Rnd.th(q.total) : '?') + ' บาท</b></li></ul>' +
        (q.step ? '<div class="sh-pay"><small>ลูกค้าจ่าย</small><div>' + q.pay.map(function (v) { return money(v, 'span'); }).join('') + '</div></div>' : '') + '</section>' +
        (q.step ? '<section class="sh-till"><div class="u-card sh-tray" aria-label="ถาดเงินทอน"><header><b>ถาดเงินทอน</b><span>' + (L.showSum || R.lock ? 'รวม <b>' + Rnd.th(t) + '</b> บาท' : 'นับเองนะ') + '</span></header><div>' +
          (q.tray.length ? q.tray.map(function (v, i) { return money(v, 'button', ' data-ra="out' + i + '" aria-label="เอา ' + v + ' บาทออก"' + off); }).join('') : '<p class="u-mut">แตะเงินข้างล่างมาใส่ถาด</p>') + '</div></div>' +
          '<div class="sh-drawer">' + coins(L).map(function (v) { return money(v, 'button', ' data-ra="in' + v + '" aria-label="ใส่ ' + v + ' บาท"' + off); }).join('') + '</div></section>' :
          '<section class="rg-ans"><output class="rg-num">' + (R.num || '&nbsp;') + '<small>บาท</small></output>' + R.pad() + '</section>') + '</div>';
    },
    tip: function (q) { return q.step ? 'หยิบผิดแตะที่เงินในถาดเพื่อเอาออก' : ''; },
    btn: function (q) { return q.step ? 'ยื่นเงินทอน' : 'ตรวจราคารวม'; },
    act: function (a, R) {
      var q = R.q, m = a.match(/^(in|out)(\d+)$/); if (!m || !q.step) return;
      if (m[1] === 'out') q.tray.splice(Number(m[2]), 1); else if (q.tray.length < 24) { q.tray.push(Number(m[2])); q.tray.sort(function (x, y) { return y - x; }); }
      if (R.yes) { R.msg = ''; R.yes = false; }
      R.draw();
    },
    check: function (q, R) {
      if (!q.step) {
        if (!R.num) { R.msg = 'กดตัวเลขราคารวมก่อนนะ'; return R.draw(); }
        if (Number(R.num) === q.total) { q.step = 1; return R.step('ถูกต้อง รวม ' + Rnd.th(q.total) + ' บาท'); }
        R.num = '';
        return R.wrong(R.tries ? eq(q) + ' = ' + Rnd.th(q.total) : q.items.some(function (x) { return x.n > 1; }) ? 'ยังไม่ถูก คูณจำนวนชิ้นก่อน แล้วค่อยบวกกัน' : 'ยังไม่ถูก บวกทีละอย่าง เริ่มจากหลักหน่วย');
      }
      var t = sum(q.tray);
      if (!t) { R.msg = 'หยิบเงินใส่ถาดก่อนนะ'; return R.draw(); }
      if (t === q.back) return R.right('ถูกต้อง ทอน ' + Rnd.th(q.back) + ' บาท');
      R.wrong(R.tries ? Rnd.th(q.paid) + ' − ' + Rnd.th(q.total) + ' = ' + Rnd.th(q.back) + ' ต้องทอน ' + Rnd.th(q.back) + ' บาท' : t > q.back ? 'ทอนเกินไป เอาออกบ้าง' : 'ยังทอนไม่ครบ ลองนับต่อจาก ' + Rnd.th(q.total) + ' ให้ถึง ' + Rnd.th(q.paid));
    }
  });
})();
