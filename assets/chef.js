// เชฟนักตวง Measuring Chef: ตวงน้ำตามออเดอร์ให้พอดี แตะแก้วตวงเทลงเหยือก อย่าให้ล้น
// เครื่องดื่ม แก้วตวง และปริมาณ อยู่ใน data/games/chef.json · โครงเกมอยู่ใน round.js
(function () {
  'use strict';
  var Rnd = window.Rnd, WHO = ['👩‍🍳', '👨‍🍳', '🧑‍🍳'], TOP = 34, BOT = 236; // ก้นและปากเหยือกในภาพ
  function sum(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
  function least(n, cups) { // เทน้อยที่สุดกี่ครั้ง และใช้แก้วไหนบ้าง
    var best = [[]], i;
    for (i = 10; i <= n; i += 10) cups.forEach(function (c) { var p = i >= c && best[(i - c) / 10]; if (p && (!best[i / 10] || p.length + 1 < best[i / 10].length)) best[i / 10] = p.concat(c); });
    return best[n / 10] || null;
  }
  function amt(n, L) { // 1300 → 1 ลิตร 300 มล. (ระดับที่ใช้ลิตร)
    if (n < 1000 || !L.litre) return Rnd.th(n) + ' มล.';
    return Math.floor(n / 1000) + ' ลิตร' + (n % 1000 ? ' ' + n % 1000 + ' มล.' : '');
  }
  function make(R) {
    var L = R.L;
    return Rnd.draw(function () {
      var d = Rnd.mix(R.cfg.drinks).slice(0, L.parts || 1).map(function (x) {
        var n = Rnd.n(Math.ceil(L.order[0] / L.step), Math.floor(L.order[1] / L.step)) * L.step;
        return { e: x.icon, name: x.name, color: x.color, n: n, way: least(n, L.cups), got: [] };
      });
      if (d.some(function (x) { return !x.way || x.way.length < L.pours[0] || x.way.length > L.pours[1]; }) || sum(d.map(function (x) { return x.n; })) > L.jug) return null;
      return { key: d.map(function (x) { return x.name + x.n; }).join('+'), parts: d, step: 0, who: Rnd.of(WHO), was: 0 };
    }, 'chef ' + L.desc);
  }
  function now(q) { return sum(q.parts.map(function (p) { return sum(p.got); })); }
  function goal(q) { return sum(q.parts.slice(0, q.step + 1).map(function (p) { return p.n; })); }
  function left(q, L) { var p = q.parts[q.step]; return L.spare == null ? 99 : p.way.length + L.spare - p.got.length; } // เทได้อีกกี่ครั้ง
  function jug(q, L) {
    var y = BOT, k = (BOT - TOP) / L.jug, s = '', i, n;
    q.parts.forEach(function (p) { var h = sum(p.got) * k; if (h) { y -= h; s = '<rect x="20" y="' + y.toFixed(1) + '" width="190" height="' + (h + 1).toFixed(1) + '" fill="' + p.color + '"/>' + s; } });
    if (y < BOT) s += '<ellipse cx="115" cy="' + y.toFixed(1) + '" rx="78" ry="5" fill="#fff" opacity=".35"/>';
    var m = '';
    for (n = L.tick; n < L.jug; n += L.tick) {
      i = (BOT - n * k).toFixed(1); var big = n % L.mark === 0;
      m += '<path d="M' + (big ? 150 : 162) + ' ' + i + 'H180"/>' + (big ? '<text x="144" y="' + (Number(i) + 5) + '" text-anchor="end">' + (n % 1000 === 0 && L.litre ? n / 1000 + ' ลิตร' : Rnd.th(n)) + '</text>' : '');
    }
    return '<svg class="cf-jug" viewBox="0 0 270 252" role="img" aria-label="เหยือก ' + (L.showSum ? 'มีน้ำ ' + amt(now(q), L) : 'อ่านขีดเอง') + '"><defs><clipPath id="cfc"><path d="M34 20H182L176 226a12 12 0 0 1-12 12H52a12 12 0 0 1-12-12z"/></clipPath></defs>' +
      '<path class="cf-h" d="M182 62h22a30 30 0 0 1 30 30v44a34 34 0 0 1-34 34h-21"/><path class="cf-g" d="M34 20H182L176 226a12 12 0 0 1-12 12H52a12 12 0 0 1-12-12z"/>' +
      '<g clip-path="url(#cfc)"><g id="cfw" data-y="' + ((now(q) - q.was) * k).toFixed(1) + '">' + s + '</g></g><path class="cf-o" d="M20 12L34 20 40 226a12 12 0 0 0 12 12H164a12 12 0 0 0 12-12L182 20"/><g class="cf-m">' + m + '</g></svg>';
  }
  function cup(c, L, color, off) { // แก้วใหญ่ตามปริมาณจริง
    var w = 26 + 40 * Math.sqrt(c / Math.max.apply(null, L.cups)), h = w * 1.05, x = (76 - w) / 2, y = 74 - h;
    return '<button type="button" data-ra="c' + c + '"' + (off ? ' disabled' : '') + ' aria-label="เท ' + c + ' มิลลิลิตร"><svg viewBox="0 0 76 78" aria-hidden="true"><path d="M' + x + ' ' + y + 'h' + w + 'l' + (-w * .1) + ' ' + h + 'h' + (-w * .8) + 'z" fill="' + color + '" stroke="#5b6775" stroke-width="2.500" stroke-linejoin="round"/><path d="M' + (x + 1) + ' ' + (y + 3) + 'h' + (w - 2) + '" stroke="#fff" stroke-opacity=".6" stroke-width="3"/></svg><b>' + amt(c, L) + '</b></button>';
  }
  window.Games = window.Games || {};
  window.Games.chef = window.RoundGame({
    title: 'เชฟนักตวง', en: 'Measuring Chef', done: 'เสิร์ฟครบ 5 แก้วแล้ว',
    how: 'แตะแก้วตวงเพื่อเทลงเหยือกให้พอดีกับออเดอร์ เทเกินกดเทคืนได้ อย่าให้ล้นเหยือก',
    make: make,
    bad: function (q, R) {
      var L = R.L;
      if (L.mark % L.tick || L.jug % L.tick) return 'ขีดข้างเหยือกไม่ลงตัว';
      if (q.parts.some(function (p) { return sum(p.way) !== p.n || !/^#[0-9a-f]{6}$/i.test(p.color); })) return 'ตวงให้พอดีไม่ได้ หรือสีผิด';
      return '';
    },
    ask: function (q, R) { var p = q.parts[q.step]; return (q.step ? 'เติม' : 'ตวง') + p.name + ' <b>' + amt(p.n, R.L) + '</b>'; },
    view: function (q, R) {
      var L = R.L, p = q.parts[q.step], n = left(q, L);
      return '<div class="rg-two"><section class="cf-l"><div class="u-card"><div class="sh-who"><span>' + q.who + '</span><p>' + (R.lock ? 'อร่อยมาก ขอบคุณนะ' : 'ออเดอร์มาแล้ว') + '</p></div><ul class="cf-o2">' +
        q.parts.map(function (x, i) { var ok = i < q.step || R.lock; return '<li class="' + (ok ? 'cf-ok' : i === q.step ? 'cf-on' : '') + '"><span>' + x.e + '</span><span>' + x.name + '</span><b>' + amt(x.n, L) + (ok ? ' ✓' : '') + '</b></li>'; }).join('') + '</ul></div>' +
        '<div class="cf-cups">' + L.cups.slice().sort(function (a, b) { return a - b; }).map(function (c) { return cup(c, L, p.color, R.lock || n < 1); }).join('') + '</div>' +
        (L.spare == null ? '' : '<p class="u-mut cf-n">' + (n > 0 ? 'เทได้อีก <b>' + n + '</b> ครั้ง' : 'เทครบแล้ว กดเทคืนเพื่อเปลี่ยนแก้ว') + '</p>') + '</section>' +
        '<section class="cf-r">' + jug(q, L) + '<div class="cf-b"><output>' + (L.showSum || R.lock ? amt(now(q), L) : 'อ่านขีดข้างเหยือก') + '</output><button type="button" class="u-btn" data-ra="u"' + (R.lock || !p.got.length ? ' disabled' : '') + '>เทคืน</button></div></section></div>';
    },
    tip: function (q) { return q.parts[q.step].got.length ? '' : 'แตะแก้วตวงเพื่อเท'; },
    btn: function () { return 'เสิร์ฟ'; },
    bind: function (app, R) { // น้ำไหลขึ้นลงนุ่ม ๆ
      var g = document.getElementById('cfw'), y = Number(g.getAttribute('data-y')); R.q.was = now(R.q);
      if (y && g.animate && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) g.animate([{ transform: 'translateY(' + y + 'px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    },
    act: function (a, R) {
      var q = R.q, L = R.L, got = q.parts[q.step].got, c = Number(a.slice(1));
      if (a === 'u') got.pop();
      else {
        if (left(q, L) < 1) return;
        if (now(q) + c > L.jug) return R.wrong('ล้นเหยือกแล้ว ใช้แก้วที่เล็กกว่านี้');
        got.push(c);
      }
      R.msg = ''; R.yes = false; R.draw();
    },
    check: function (q, R) {
      var L = R.L, p = q.parts[q.step], n = sum(p.got);
      if (!n) { R.msg = 'เทน้ำลงเหยือกก่อนนะ'; return R.draw(); }
      if (n === p.n) {
        var ok = 'ถูกต้อง ' + amt(p.n, L) + (p.n >= 1000 && L.litre ? ' คือ ' + Rnd.th(p.n) + ' มล.' : '');
        if (q.step < q.parts.length - 1) { q.step++; return R.step(ok); }
        return R.right(q.parts.length > 1 ? 'ถูกต้อง รวม ' + q.parts.map(function (x) { return Rnd.th(x.n); }).join(' + ') + ' = ' + Rnd.th(now(q)) + ' มล.' : ok, 1800);
      }
      if (R.tries) return R.wrong('ลองเท ' + p.way.join(' + ') + (p.way.length > 1 ? ' = ' + Rnd.th(p.n) : '') + ' มล.');
      R.wrong((n > p.n ? 'มากไปแล้ว กดเทคืน' : 'ยังไม่พอ เติมอีก') + ' น้ำต้องถึงขีด ' + Rnd.th(goal(q)));
    }
  });
})();
