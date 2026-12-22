// นักสืบเวลา Time Detective: รู้เวลาเริ่มกับเวลาที่ใช้ หาว่าเสร็จกี่โมง (หรือย้อนหาเวลาเริ่ม)
// หน้าปัด การลากเข็ม และคำอ่านเวลา ใช้ของ clock.js · เรื่องและระดับอยู่ใน data/games/detect.json · โครงเกมอยู่ใน round.js
(function () {
  'use strict';
  var Rnd = window.Rnd, C = window.Clock, FIRST = 5 * 60, LAST = 23 * 60;
  function mod(a, n) { return ((a % n) + n) % n; }
  function fits(s, d) { return d >= s.mins[0] && d <= s.mins[1]; }
  function make(R) {
    var L = R.L;
    return Rnd.draw(function () {
      var back = Math.random() < (L.back || 0), d = Rnd.of(back && L.backAdd || L.add), m = Rnd.of(L.start), s = Rnd.of(R.cfg.stories);
      if (!fits(s, d) || L.cross === false && m + d > 60 || L.cross === true && m + d <= 60) return null;
      var from = Rnd.n(s.hours[0], s.hours[1]) * 60 + m, to = from + d;
      if (from < FIRST || to > LAST) return null;
      var q = { key: s.act + from + '+' + d, s: s, from: from, to: to, d: d, back: back, know: back ? to : from, ans: back ? from : to, out: [] };
      q.T = q.know;
      if (R.mode === 'pick') q.opts = options(q);
      return q;
    }, 'detect ' + L.desc);
  }
  function options(q) { // หน้าปัดหลอก: ลืมเพิ่มชั่วโมง สลับเข็ม นับเกินหรือขาด
    var a = q.ans, m = a % 60, h = mod(Math.floor(a / 60), 12), l = [a];
    function put(t) { if (l.length < 4 && l.every(function (x) { return mod(x - t, 720); })) l.push(mod(t, 1440)); }
    put(q.back ? a + 60 : a - 60);
    if (m % 5 === 0) put((m / 5 || 12) * 60 + h * 5);
    Rnd.mix(q.d % 60 ? [a + 5, a - 5, a + 10, a - 10, a + 60] : [a + 30, a - 120, a + 60, a + 120]).forEach(put);
    return Rnd.mix(l);
  }
  function who(q) { return q.s.who + (/ๆ$/.test(q.s.who) ? ' ' : ''); }
  function hint(q) { // บอกทางนับ ไม่บอกคำตอบ
    var h = Math.floor(q.d / 60), r = q.d % 60, m = q.know % 60;
    if (!r) return 'เข็มยาวอยู่ที่เดิม เข็มสั้นเดินไปอีก ' + h + ' ช่อง';
    if (h) return (q.back ? 'ย้อน ' : 'บวก ') + h + ' ชั่วโมงก่อน จะเป็น ' + C.spoken(q.know + (q.back ? -h : h) * 60) + ' แล้ว' + (q.back ? 'ย้อน' : 'นับ') + 'ต่ออีก ' + r + ' นาที';
    if (q.back) return m && r > m ? 'ย้อน ' + m + ' นาทีก่อน จะถึง ' + C.spoken(q.know - m) + ' แล้วย้อนต่ออีก ' + (r - m) + ' นาที' : 'หมุนเข็มยาวย้อนกลับ ' + r + ' นาที ช่องละ 5 นาที';
    return m + r > 60 ? 'นับ ' + (60 - m) + ' นาทีก่อน จะถึง ' + C.spoken(q.know + 60 - m) + ' แล้วนับต่ออีก ' + (m + r - 60) + ' นาที' : 'นับต่อจากเข็มยาวไปอีก ' + r + ' นาที ช่องละ 5 นาที';
  }
  function miss(q, T, R) {
    if (R.tries) return R.wrong('คำตอบคือ ' + C.spoken(q.ans) + (q.opts ? ' ลองหาหน้าปัดนี้' : ' ลองหมุนให้ตรง'));
    R.wrong('ยังไม่ใช่ ' + (mod(T, 60) === q.ans % 60 && q.d % 60 ? 'เข็มยาวถูกแล้ว ดูเข็มสั้นอีกที' : hint(q)));
  }
  function win(q, R) { q.T = q.ans; R.right('ถูกต้อง ' + (q.back ? 'เริ่มตอน' : q.s.end || 'เสร็จ') + ' ' + C.spoken(q.ans), 2200); }
  function row(icon, name, big, small, cls) { return '<li' + (cls ? ' class="' + cls + '"' : '') + '><span>' + icon + '</span><small>' + name + '</small><b>' + big + '</b>' + (small ? '<i>' + small + '</i>' : '') + '</li>'; }
  function time(t, on) { return on ? [C.dotted(t), C.spoken(t)] : ['?', '']; }
  function dial(T, min) { // หน้าปัดนิ่ง เข็มชี้เวลา T
    var d = document.createElement('div'); d.innerHTML = C.svg(min, false);
    C.turn(d.firstChild, T); d.firstChild.setAttribute('aria-hidden', 'true');
    return d.innerHTML;
  }
  function dig(q, R) { return R.L.digital || R.lock ? C.dotted(q.T) : 'อ่านจากเข็มนะ'; }
  window.Games = window.Games || {};
  window.Games.detect = window.RoundGame({
    title: 'นักสืบเวลา', en: 'Time Detective', done: 'ไขคดีครบ 5 เรื่องแล้ว', label: 'ตอบแบบ',
    modes: [{ id: 'turn', name: 'หมุนเข็ม' }, { id: 'pick', name: 'เลือกหน้าปัด' }],
    how: 'อ่านเบาะแส เริ่มกี่โมง ใช้เวลาเท่าไร แล้วหาว่าเสร็จกี่โมง',
    make: make,
    bad: function (q, R) {
      if (q.from + q.d !== q.to || !(q.d > 0)) return 'เวลาไม่ตรงกัน';
      if (!q.s.who || !q.s.act) return 'เรื่องไม่มีชื่อ';
      if (R.mode === 'pick' && (q.opts.length !== 4 || q.opts.indexOf(q.ans) < 0)) return 'หน้าปัดให้เลือกไม่ครบ 4';
      return '';
    },
    ask: function (q) { return q.back ? who(q) + 'เริ่ม' + q.s.act + '<b>กี่โมง</b>' : who(q) + q.s.act + ' ' + (q.s.end || 'เสร็จ') + '<b>กี่โมง</b>'; },
    tell: function (q, R) {
      var use = 'ใช้เวลา ' + C.dur(q.d);
      return (q.back ? [who(q) + q.s.act, use, (q.s.end || 'เสร็จ') + 'ตอน ' + C.spoken(q.to)] : [who(q) + 'เริ่ม' + q.s.act + 'ตอน ' + C.spoken(q.from), use]).concat(this.ask(q, R));
    },
    view: function (q, R) {
      var a = time(q.from, !q.back || R.lock), b = time(q.to, q.back || R.lock), off = R.lock ? ' disabled' : '';
      return '<div class="rg-two"><section class="u-card"><div class="sh-who"><span>🕵️</span><p>' + q.s.icon + ' ' + who(q) + q.s.act + '</p></div><ul class="dt-l">' +
        row('⏰', 'เริ่ม', a[0], a[1], q.back ? 'dt-q' : '') + row('⏳', 'ใช้เวลา', C.dur(q.d)) + row('🏁', q.s.end || 'เสร็จ', b[0], b[1], q.back ? '' : 'dt-q') + '</ul></section>' +
        (q.opts ? '<section class="dt-pick">' + q.opts.map(function (t, i) {
          var no = q.out.indexOf(i) >= 0;
          return '<button type="button" data-ra="p' + i + '" aria-label="หน้าปัดที่ ' + (i + 1) + '"' + (R.lock && t === q.ans ? ' class="dt-ok"' : no ? ' class="dt-no"' : '') + (no ? ' disabled' : off) + '>' + dial(t, R.L.digital) + '</button>';
        }).join('') + '</section>' :
          '<section class="dt-turn"><div class="dt-face">' + C.svg(R.L.digital, false) + '</div><output class="dt-dig" id="dtdig">' + dig(q, R) + '</output>' +
          '<div class="dt-b">' + [[-60, '−1 ชม.'], [-5, '−5 นาที'], [5, '+5 นาที'], [60, '+1 ชม.']].map(function (x) { return '<button type="button" class="u-btn" data-ra="t' + x[0] + '"' + off + '>' + x[1] + '</button>'; }).join('') + '</div></section>') + '</div>';
    },
    tip: function (q) { return q.opts ? 'แตะหน้าปัดที่ใช่' : 'ลากเข็มยาวหรือเข็มสั้น แล้วกดตรวจ'; },
    btn: function (q) { return q.opts ? '' : 'ตรวจคำตอบ'; },
    bind: function (app, R) {
      var q = R.q, svg = app.querySelector('.dt-face .clk'); if (!svg) return;
      C.turn(svg, q.T);
      C.drag(svg, { get: function () { return q.T; }, step: function () { return 5; }, off: function () { return R.lock; },
        set: function (t) { q.T = mod(t, 1440); C.turn(svg, q.T); document.getElementById('dtdig').textContent = dig(q, R); } });
    },
    act: function (a, R) {
      var q = R.q, n = Number(a.slice(1));
      if (a.charAt(0) === 't') { q.T = mod(q.T + n, 1440); return R.draw(); }
      if (q.opts[n] === q.ans) return win(q, R);
      q.out.push(n); miss(q, q.opts[n], R);
    },
    check: function (q, R) {
      if (q.opts) return;
      if (q.T === q.know) { R.msg = 'หมุนเข็มก่อนนะ'; return R.draw(); }
      if (mod(q.T - q.ans, 720) === 0) win(q, R); else miss(q, q.T, R);
    }
  });
})();
