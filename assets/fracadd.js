// บวกลบเศษส่วน Fraction Match-Up: ตัวส่วนไม่เท่ากัน ทำให้เท่ากันก่อน แล้วค่อยบวกหรือลบ
// ระดับง่ายตัดแท่งช็อกโกแลตให้ช่องเท่ากันแล้วนับ คู่ตัวส่วนอยู่ใน data/games/fracadd.json · โครงเกมอยู่ใน round.js
(function () {
  'use strict';
  var Rnd = window.Rnd, gcd = Rnd.gcd, W = 360, H = 40;
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function low(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  function top(x) { return x.w * x.d + x.n; } // ตัวเศษเมื่อเป็นเศษเกิน
  function mix(w, n, d) { return (w ? '<b class="fa-w">' + w + '</b>' : '') + Rnd.fr(n, d); }
  function best(q) { var n = q.ans[0], d = q.ans[1]; return q.mixed && n > d ? mix(Math.floor(n / d), n % d, d) : Rnd.fr(n, d); }
  function sum(q) { return mix(q.a.w, q.a.n, q.a.d) + '<i class="fa-op"> ' + q.op + ' </i>' + mix(q.b.w, q.b.n, q.b.d); }
  function same(q, d) { return Rnd.fr(top(q.a) * d / q.a.d, d) + '<i class="fa-op"> ' + q.op + ' </i>' + Rnd.fr(top(q.b) * d / q.b.d, d); } // เขียนใหม่ให้ตัวส่วนเป็น d
  function one(d, whole) { return { w: whole ? Rnd.n(1, whole) : 0, n: Rnd.draw(function () { var n = Rnd.n(1, d - 1); return gcd(n, d) === 1 && n; }, 'เศษ'), d: d }; }
  function make(R) {
    var L = R.L, op = R.mode === 'sub' ? '−' : '+';
    return Rnd.draw(function () {
      var p = Rnd.of(L.pairs), t = Rnd.n(0, 1), a = one(p[t], L.whole), b = one(p[1 - t], L.whole), d = lcm(a.d, b.d), x = top(a) * d / a.d, y = top(b) * d / b.d, n = op === '+' ? x + y : x - y;
      if (n <= 0 || n % d === 0 || n > d * L.max) return null;
      return { key: [a.w, a.n, a.d, op, b.w, b.n, b.d].join(), a: a, b: b, op: op, d: d, ans: low(n, d), mixed: !!L.whole, kind: L.kind, step: 0, k: [1, 1], c: 0 };
    }, 'fracadd ' + L.desc);
  }
  function val(q, d) { return [top(q.a) * d / q.a.d, top(q.b) * d / q.b.d]; }
  /* ---------- แท่งช็อกโกแลต ---------- */
  function bar(d, k, on, cls, hint) { // d ช่องเดิม ตัดช่องละ k ชิ้น on = ชื่อสีของชิ้นที่ i
    var s = '', n = d * k, w = W / n, i;
    for (i = 0; i < n; i++) s += '<rect x="' + (i * w).toFixed(2) + '" y="0" width="' + w.toFixed(2) + '" height="' + H + '" class="' + (on(i) || 'fa-0') + '"/>';
    for (i = 1; i < n; i++) s += '<path d="M' + (i * w).toFixed(2) + ' 0V' + H + '" class="' + (i % k ? 'fa-cut' : 'fa-old') + '"/>';
    return '<svg class="mg fa-bar ' + (cls || '') + '" viewBox="-2 -2 ' + (W + 4) + ' ' + (H + 4) + '" role="img" aria-label="' + hint + '">' + s + '<rect x="0" y="0" width="' + W + '" height="' + H + '" class="fa-rim"/></svg>';
  }
  function cutter(q, i, R) {
    var x = i ? q.b : q.a, k = q.k[i], n = x.d * k;
    return '<div class="fa-row"><div class="fa-n">' + Rnd.fr(x.n * k, n) + '</div>' + bar(x.d, k, function (j) { return j < x.n * k && (i ? 'fa-b' : 'fa-a'); }, '', 'ระบาย ' + x.n * k + ' จาก ' + n + ' ช่อง') +
      '<div class="fa-cutr"><button type="button" class="u-btn" data-ra="m' + i + '" aria-label="ตัดให้น้อยลง"' + (k < 2 || R.lock ? ' disabled' : '') + '>−</button><span>' + (k < 2 ? 'ยังไม่ได้ตัดเพิ่ม' : 'ตัด 1 ช่องเป็น <b>' + k + '</b>') + '</span>' +
      '<button type="button" class="u-btn" data-ra="p' + i + '" aria-label="ตัดให้มากขึ้น"' + (n + x.d > R.L.cells || R.lock ? ' disabled' : '') + '>+</button></div></div>';
  }
  function total(q) { // รวมสองสีในแท่งเดียว หรือขีดฆ่าส่วนที่เอาออก
    var v = val(q, q.c), plus = q.op === '+';
    return bar(q.c, 1, function (i) { return plus ? i < v[0] ? 'fa-a' : i < v[0] + v[1] && 'fa-b' : i < v[0] - v[1] ? 'fa-a' : i < v[0] && 'fa-out'; }, 'fa-big', plus ? 'สองสีรวมกันในแท่งเดียว' : 'ส่วนที่เอาออกเป็นลายขีด');
  }
  function box2(R, a, b, name) { return '<span class="rg-frac">' + R.box(a, name + ' ตัวเศษ') + R.box(b, name + ' ตัวส่วน') + '</span>'; }
  window.Games = window.Games || {};
  window.Games.fracadd = window.RoundGame({
    title: 'บวกลบเศษส่วน', en: 'Fraction Match-Up', done: 'ครบ 5 ข้อแล้ว', max: 3, opt: 'w',
    how: 'เศษส่วนที่ตัวส่วนไม่เท่ากัน ต้องทำตัวส่วนให้เท่ากันก่อน แล้วค่อยบวกหรือลบกัน',
    modes: [{ id: 'add', name: 'บวก', icon: '➕' }, { id: 'sub', name: 'ลบ', icon: '➖' }],
    make: make,
    bad: function (q, R) {
      if (q.a.d === q.b.d) return 'ตัวส่วนต้องไม่เท่ากัน';
      if (q.kind === 'cut' && (q.d > R.L.cells || q.ans[0] >= q.ans[1])) return 'แท่งไม่พอให้ตัด ปรับ cells หรือ max';
      return ['cut', 'write', 'ans'].indexOf(q.kind) < 0 ? 'ไม่มี kind นี้' : '';
    },
    fields: function (q) { return q.kind === 'cut' ? q.step ? ['n'] : [] : q.kind === 'write' && !q.step ? ['an', 'ad', 'bn', 'bd'] : q.mixed ? ['w', 'n', 'd'] : ['n', 'd']; },
    ask: function (q, R) {
      var s = q.kind === 'ans' ? 'ตอบเป็นเศษส่วนอย่างต่ำ' : q.step ? 'ส่วนเท่ากันแล้ว ' + (q.op === '+' ? 'บวก' : 'ลบ') + 'เศษได้เลย' : q.kind === 'cut' ? 'กด + ตัดช่อง ให้ตัวส่วนเท่ากัน' : 'ทำตัวส่วนให้เท่ากันก่อน';
      return '<span class="rg-q">' + (q.step ? same(q, q.c) : sum(q)) + ' = ?</span><br>' + s;
    },
    view: function (q, R) {
      if (q.kind === 'cut' && !q.step) return '<div class="fa-cuts">' + cutter(q, 0, R) + cutter(q, 1, R) + '</div>';
      if (q.kind === 'cut') return '<div class="rg-two"><section class="fa-cuts">' + total(q) + '<p class="fa-key">' + (q.op === '+' ? '<i class="fa-ka"></i> ' + Rnd.fr(val(q, q.c)[0], q.c) + ' <i class="fa-kb"></i> ' + Rnd.fr(val(q, q.c)[1], q.c) : '<i class="fa-ko"></i> เอาออก ' + Rnd.fr(val(q, q.c)[1], q.c)) + '</p></section>' +
        '<section class="rg-ans"><div class="fa-line">= <span class="rg-frac">' + R.box('n', 'ตัวเศษ') + '<b class="fa-d">' + q.c + '</b></span></div>' + R.pad() + '</section></div>';
      if (q.kind === 'write' && !q.step) return '<div class="rg-two"><section class="u-card fa-w2">' + [['a', q.a], ['b', q.b]].map(function (x) { return '<div class="fa-line">' + Rnd.fr(x[1].n, x[1].d, 'fa-f') + ' = ' + box2(R, x[0] + 'n', x[0] + 'd', x[1].n + ' ส่วน ' + x[1].d) + '</div>'; }).join('') + '</section><section class="rg-ans">' + R.pad() + '</section></div>';
      return '<div class="rg-two"><section class="u-card fa-w2"><div class="fa-line">= ' + (q.mixed ? '<span class="fa-wb">' + R.box('w', 'จำนวนเต็ม') + '<small>จำนวนเต็ม</small></span>' : '') + box2(R, 'n', 'd', 'คำตอบ') + '</div>' + (q.mixed ? '<p class="u-mut">ไม่มีจำนวนเต็มก็เว้นว่างไว้</p>' : '') + '</section><section class="rg-ans">' + R.pad() + '</section></div>';
    },
    tip: function (q) { return q.kind === 'cut' ? q.step ? 'ตัวส่วนไม่ต้องบวก ใช้ ' + q.c + ' เหมือนเดิม' : 'ช่องของสองแท่งต้องกว้างเท่ากัน' : 'แตะช่องที่จะเติม แล้วกดตัวเลข'; },
    btn: function (q) { return q.kind === 'cut' && !q.step ? 'เท่ากันแล้ว' : 'ตรวจคำตอบ'; },
    act: function (a, R) {
      var i = Number(a.charAt(1)), k = R.q.k[i] + (a.charAt(0) === 'p' ? 1 : -1), x = i ? R.q.b : R.q.a;
      if (k < 1 || x.d * k > R.L.cells) return;
      R.q.k[i] = k; R.msg = ''; R.yes = false; R.draw();
    },
    check: function (q, R) {
      var f = R.f, da = q.a.d * q.k[0], db = q.b.d * q.k[1], N = {}, k; for (k in f) N[k] = Number(f[k]);
      if (q.kind === 'cut' && !q.step) {
        if (da === db) { q.c = da; q.step = 1; return R.step('ตัวส่วนเป็น ' + da + ' เท่ากันแล้ว'); }
        return R.wrong(R.tries ? 'ตัดให้เป็น ' + q.d + ' ช่องทั้งสองแท่ง' : 'ตัวส่วนยังไม่เท่ากัน แท่งบน ' + da + ' แท่งล่าง ' + db);
      }
      if (q.kind === 'write' && !q.step) {
        var ga = N.ad && N.an * q.a.d === q.a.n * N.ad, gb = N.bd && N.bn * q.b.d === q.b.n * N.bd;
        if (ga && gb && N.ad === N.bd) { q.c = N.ad; q.step = 1; return R.step('ตัวส่วนเป็น ' + q.c + ' เท่ากันแล้ว'); }
        if (R.tries) return R.wrong('ใช้ตัวส่วน ' + q.d + ' จะได้ ' + Rnd.fr(q.a.n * q.d / q.a.d, q.d) + ' กับ ' + Rnd.fr(q.b.n * q.d / q.b.d, q.d));
        return R.wrong(ga && gb ? 'ตัวส่วนสองช่องต้องเป็นเลขเดียวกัน' : 'คูณตัวเศษกับตัวส่วนของ ' + Rnd.fr((ga ? q.b : q.a).n, (ga ? q.b : q.a).d) + ' ด้วยเลขเดียวกัน');
      }
      var d = q.kind === 'cut' ? q.c : N.d, n = (N.w || 0) * d + N.n, ok = d && n * q.ans[1] === q.ans[0] * d, g = d ? gcd(N.n, d) : 1;
      if (ok && q.kind === 'ans' && g > 1) { R.msg = 'ค่าถูกแล้ว ทำเป็นอย่างต่ำอีกนิด หารบนกับล่างด้วย ' + g; R.yes = true; return R.draw(); }
      if (ok && N.w && N.n >= d) { R.msg = 'ค่าถูกแล้ว แต่เศษต้องน้อยกว่าส่วน'; R.yes = true; return R.draw(); }
      if (ok) return R.right('ถูกต้อง ' + sum(q) + ' = ' + (q.kind === 'cut' && g > 1 ? Rnd.fr(n, d) + ' = ' : '') + best(q), 2200);
      if (R.tries) return R.wrong(same(q, q.c || q.d) + ' = ' + (q.kind === 'cut' ? Rnd.fr(q.ans[0] * q.c / q.ans[1], q.c) : best(q)));
      R.wrong(q.kind === 'cut' ? (q.op === '+' ? 'นับช่องที่ระบายทั้งสองสี' : 'นับช่องสีฟ้าที่เหลืออยู่') : q.kind === 'ans' ? 'ทำตัวส่วนให้เป็น ' + q.d + ' ทั้งสองจำนวนก่อน' : d === q.a.d + q.b.d || d === q.c * 2 ? 'ตัวส่วนไม่ต้อง' + (q.op === '+' ? 'บวก' : 'ลบ') + 'กัน ใช้ ' + q.c + ' เหมือนเดิม' : (q.op === '+' ? 'บวก' : 'ลบ') + 'เฉพาะตัวเศษ ตัวส่วนเป็น ' + q.c + ' เหมือนเดิม');
    }
  });
})();
