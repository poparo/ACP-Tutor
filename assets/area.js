// หาพื้นที่ Area Builder: สี่เหลี่ยม → สามเหลี่ยม → วงกลม ด่านแรกของทุกแบบสอนด้วยภาพก่อน
// ช่วงความยาวและค่า π ที่ใช้อยู่ใน data/games/area.json · พื้นที่วงกลมเก็บเป็นจำนวนเต็มของ 1/100 จึงไม่มีเศษเพี้ยน
(function () {
  'use strict';
  var Rnd = window.Rnd, th = Rnd.th, W = 340, CELL = 34;
  var TRI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25]]; // ด้านของสามเหลี่ยมมุมฉากที่ลงตัว
  function rg(r) { return Rnd.n(r[0], r[1]); }
  function sq(q) { return 'ตร.' + q.u; }
  function txt(v) { var s = (v / 100).toFixed(2).replace(/\.?0+$/, ''); return th(s.split('.')[0]) + (s.indexOf('.') < 0 ? '' : '.' + s.split('.')[1]); } // v = พื้นที่ × 100
  var MAKE = {
    count: function (L) { var w = rg(L.w), h = rg(L.h), b = Math.random() < L.build; return { w: w, h: h, build: b, at: [1, 1], cols: L.w[1], rows: L.h[1], ans: w * h }; },
    side: function (L) {
      var s = Math.random() < L.sq, w = rg(L.w), h = s ? w : rg(L.h), m = !s && Math.random() < (L.miss || 0);
      if (h > w || !s && h === w || s && w > L.h[1]) return null;
      return { w: w, h: h, sq: s, miss: m, ans: m ? w : w * h };
    },
    ell: function (L) {
      var w = rg(L.w), h = rg(L.h), a = Rnd.n(2, w - 2), b = Rnd.n(2, h - 2), k = Math.min(206 / w, 160 / h);
      return Math.min(a, w - a) * k < 56 || Math.min(b, h - b) * k < 42 ? null : { // แต่ละส่วนต้องกว้างพอให้ป้ายไม่ทับกัน
        w: w, h: h, a: a, b: b, turn: Rnd.n(0, 3), all: L.all, ans: w * h - a * b }; // ตัดมุมขนาด a × b ออก
    },
    half: function (L) { var w = rg(L.w), h = rg(L.h); return w * h % 2 ? null : { w: w, h: h, x: Rnd.of([0, w, Rnd.n(1, w - 1)]), box: true, ans: w * h / 2 }; },
    base: function (L) { var w = rg(L.w), h = rg(L.h); return w * h % 2 || w > h * 4 || h > w * 2 ? null : { w: w, h: h, x: Rnd.n(1, w - 1), ans: w * h / 2 }; },
    out: function (L) { // มีด้านเอียงมาหลอก
      var f = Rnd.of(L.forms), t = Rnd.of(TRI), k = Rnd.n(0, 1), a = t[k], h = t[1 - k], w;
      if (Math.max(a, h) > L.max) return null;
      if (f === 'right') return { form: f, w: a, h: h, x: 0, c: t[2], ans: a * h / 2 };
      if (f === 'iso') return { form: f, w: 2 * a, h: h, x: a, c: t[2], ans: a * h };
      w = Rnd.n(3, L.max); return w * h % 2 || a > w * 2 || h > (a + w) * 1.4 || a + w > h * 3.5 ? null : { form: f, w: w, h: h, x: -a, c: t[2], ans: w * h / 2 };
    },
    circle: function (L) {
      var p = Rnd.of([['22/7', L.r22 || []], ['3.14', L.r314 || []]]), r, g; if (!p[1].length) return null;
      r = Rnd.of(p[1]); g = Rnd.of(L.give);
      return { pi: p[0], r: r, give: g, teach: !!L.teach, ans100: (p[0] === '3.14' ? 314 * r * r : 2200 * r * r / 7) / (g === 'half' ? 2 : 1) };
    }
  };
  function make(R) {
    var L = R.L;
    return Rnd.draw(function () {
      var q = MAKE[L.kind](L); if (!q) return null;
      q.kind = L.kind; q.step = 0; q.u = q.build || L.kind === 'count' || L.kind === 'half' ? 'ซม.' : Rnd.of(['ซม.', 'ม.']);
      if (q.ans100 == null) q.ans100 = q.ans * 100;
      q.key = [q.build ? q.ans : q.w + 'x' + q.h, q.build, q.a, q.b, q.miss, q.form, q.pi, q.r, q.give].join();
      return q;
    }, 'area ' + L.desc);
  }
  function pi(q) { return q.pi === '3.14' ? '3.14' : Rnd.fr(22, 7); }
  /* ---------- ภาพ ---------- */
  function svg(h, body, name, id) { return '<svg class="mg ar-fig"' + (id ? ' id="' + id + '" tabindex="0"' : '') + ' viewBox="0 0 ' + W + ' ' + h + '" role="img" aria-label="' + name + '">' + body + '</svg>'; }
  function label(x, y, t, at) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (at || 'middle') + '">' + t + '</text>'; }
  function fig(pts, labs, name, more, box) { // รูปหลายเหลี่ยม จุดเรียงตามเข็มนาฬิกา labs[i] = ความยาวด้านจากจุด i ไปจุดถัดไป
    var xs = pts.concat(box || []).map(function (p) { return p[0]; }), ys = pts.concat(box || []).map(function (p) { return p[1]; }), x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys), w = Math.max.apply(0, xs) - x0, h = Math.max.apply(0, ys) - y0;
    var k = Math.min(206 / w, 160 / h), ox = (W - w * k) / 2 - x0 * k, oy = 26 - y0 * k, H = h * k + 54;
    function at(p) { return [ox + p[0] * k, oy + p[1] * k]; }
    var P = pts.map(at), s = more && more.under ? more.under(at) : '';
    s += '<path d="M' + P.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z" class="ar-in"/>';
    s += more && more.over ? more.over(at) : '';
    labs.forEach(function (t, i) {
      if (!t) return;
      var a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.sqrt(dx * dx + dy * dy), nx = dy / n, ny = -dx / n; // ชี้ออกนอกรูป
      if (more && more.inside === i) { nx = -nx; ny = -ny; }
      s += label((a[0] + b[0]) / 2 + nx * 8, (a[1] + b[1]) / 2 + (ny > .5 ? 19 : ny < -.5 ? -8 : 6 + ny * 8), t, nx > .3 ? 'start' : nx < -.3 ? 'end' : 'middle');
    });
    return svg(H.toFixed(0), s, name);
  }
  function grid(cols, rows, inner, name, id) {
    var s = '', i, ox = (W - cols * CELL) / 2; // ช่องกว้างเท่ากันทุกข้อ
    s += '<g transform="translate(' + ox + ' 6)">' + inner[0];
    for (i = 0; i <= cols; i++) s += '<path d="M' + i * CELL + ' 0V' + rows * CELL + '" class="ar-g"/>';
    for (i = 0; i <= rows; i++) s += '<path d="M0 ' + i * CELL + 'H' + cols * CELL + '" class="ar-g"/>';
    return svg(rows * CELL + 12, s + inner[1] + '</g>', name, id);
  }
  function rect(w, h, cls) { return '<rect x="0" y="0" width="' + w * CELL + '" height="' + h * CELL + '" class="' + cls + '"/>'; }
  function mark(at, p, sx) { var a = at(p); return '<path d="M' + (a[0] + 11 * sx) + ' ' + a[1] + 'v-11h' + -11 * sx + '" class="ar-ra"/>'; } // เครื่องหมายมุมฉาก
  function cm(n, q) { return n + ' ' + q.u; }
  function pic(q, R) {
    var w = q.w, h = q.h, pts, L;
    if (q.kind === 'count') {
      if (q.build) return grid(q.cols, q.rows, ['<g id="arr">' + rect(q.at[0], q.at[1], 'ar-in') + '</g>', '<circle id="arh" cx="' + q.at[0] * CELL + '" cy="' + q.at[1] * CELL + '" r="13" class="de-hand"/>'], 'ตารางสำหรับลากสี่เหลี่ยม ตอนนี้กว้าง ' + q.at[0] + ' สูง ' + q.at[1] + ' ช่อง', 'argrid');
      return grid(w, h, [rect(w, h, 'ar-in'), ''], 'สี่เหลี่ยมบนตาราง');
    }
    if (q.kind === 'half') {
      var T = '<path d="M' + q.x * CELL + ' 0L' + w * CELL + ' ' + h * CELL + 'H0Z" class="' + (q.step ? 'ar-tri' : 'ar-line') + '"/>';
      return grid(w, h, [rect(w, h, q.step ? 'ar-dim' : 'ar-in'), T], q.step ? 'สามเหลี่ยมในสี่เหลี่ยม' : 'สี่เหลี่ยมบนตาราง');
    }
    if (q.kind === 'side') return fig([[0, 0], [w, 0], [w, h], [0, h]], q.sq ? ['', '', cm(w, q), cm(w, q)] : ['', '', q.miss ? '? ' + q.u : cm(w, q), cm(h, q)], q.sq ? 'สี่เหลี่ยมจัตุรัส' : 'สี่เหลี่ยมผืนผ้า');
    if (q.kind === 'ell') { // ตัดมุมบนขวา แล้วพลิกตาม turn
      var fx = q.turn & 1, fy = q.turn & 2, a = q.a, b = q.b;
      pts = [[0, 0], [w - a, 0], [w - a, b], [w, b], [w, h], [0, h]]; L = [cm(w - a, q), q.all ? cm(b, q) : '', q.all ? cm(a, q) : '', cm(h - b, q), cm(w, q), cm(h, q)];
      pts = pts.map(function (p) { return [fx ? w - p[0] : p[0], fy ? h - p[1] : p[1]]; });
      if (!fx !== !fy) { pts.reverse(); L = L.slice(0, 5).reverse().concat(L[5]); }
      // inside: ป้ายด้านนอนตรงรอยบากอยู่ในรูป จะได้ไม่ชนป้ายด้านตั้ง
      return fig(pts, L, 'รูปสี่เหลี่ยมที่ขาดไปหนึ่งมุม', { inside: 2, over: function (at) { if (!R.tries) return ''; var y = fy ? h - b : b, m = at([fx ? a : w - a, y]), e = at([fx ? w : 0, y]); return '<path d="M' + m + 'L' + e + '" class="ar-cut"/>'; } });
    }
    // สามเหลี่ยม: ยอดอยู่ที่ x ฐานจาก 0 ถึง w
    pts = [[q.x, 0], [w, h], [0, h]];
    var right = q.form === 'right';
    return fig(pts, [q.form === 'iso' ? cm(q.c, q) : right ? cm(q.c, q) : '', cm(w, q), right ? cm(h, q) : q.form ? q.form === 'obt' ? '' : cm(q.c, q) : ''], 'รูปสามเหลี่ยม', { over: function (at) {
      if (right) return mark(at, [0, h], 1);
      var t = at([q.x, 0]), f = at([q.x, h]), o = at([0, h]), s = '<path d="M' + t + 'L' + f + '" class="ar-cut"/>' + mark(at, [q.x, h], q.x < w / 2 ? 1 : -1);
      if (q.form === 'obt') return '<path d="M' + f + 'L' + o + '" class="ar-cut ar-thin"/>' + s + label(t[0] - 8, (t[1] + f[1]) / 2 + 6, cm(h, q), 'end');
      return s + '<g class="ar-hl">' + label(f[0] + (q.x < w / 2 ? 6 : -6), f[1] - (f[1] - t[1]) * .3, cm(h, q), q.x < w / 2 ? 'start' : 'end') + '</g>';
    } });
  }
  function round(q) {
    var c = 100, half = q.give === 'half', cx = W / 2, cy = half ? 112 : c + 8, s = '';
    s += half ? '<path d="M' + (cx - c) + ' ' + cy + 'a' + c + ' ' + c + ' 0 0 1 ' + 2 * c + ' 0Z" class="ar-in"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="' + c + '" class="ar-in"/>';
    if (q.teach && !q.step) s += '<rect x="' + cx + '" y="' + (cy - c) + '" width="' + c + '" height="' + c + '" class="ar-tri ar-see"/>' + label(cx - 8, cy - c / 2 + 6, cm(q.r, q), 'end') ;
    if (q.give === 'r') s += '<path d="M' + cx + ' ' + cy + 'h' + c + '" class="ar-rad"/>' + label(cx + c / 2, cy + 20, cm(q.r, q));
    else s += '<path d="M' + (cx - c) + ' ' + cy + 'h' + 2 * c + '" class="ar-rad"/>' + label(cx, half ? cy + 22 : cy - 9, cm(2 * q.r, q));
    return svg(half ? 144 : 216, s + '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" class="ar-dot"/>', half ? 'ครึ่งวงกลม' : 'วงกลม');
  }
  function how(q) { // วิธีคิดสั้น ๆ พร้อมคำตอบ
    var e = ' = ' + txt(q.ans100) + ' ' + sq(q);
    if (q.kind === 'circle') return (q.give === 'half' ? 'ครึ่งหนึ่งของ ' : '') + pi(q) + ' × ' + q.r + ' × ' + q.r + e;
    if (q.miss) return th(q.w * q.h) + ' ÷ ' + q.h + ' = ' + q.w + ' ' + q.u;
    if (q.kind === 'ell') return q.w + ' × ' + (q.h - q.b) + ' + ' + (q.w - q.a) + ' × ' + q.b + e;
    return q.kind === 'count' || q.kind === 'side' ? q.w + ' × ' + q.h + e : 'ครึ่งหนึ่งของ ' + q.w + ' × ' + q.h + e;
  }
  window.Games = window.Games || {};
  window.Games.area = window.RoundGame({
    title: 'หาพื้นที่', en: 'Area Builder', done: 'ครบ 5 ข้อแล้ว', max: 7, label: 'เลือกรูป',
    how: 'พื้นที่คือขนาดที่อยู่ข้างในรูป นับเป็นช่องสี่เหลี่ยม',
    modes: [{ id: 'rect', name: 'สี่เหลี่ยม', icon: '🟦' }, { id: 'tri', name: 'สามเหลี่ยม', icon: '🔺' }, { id: 'circle', name: 'วงกลม', icon: '🔵' }],
    make: make,
    bad: function (q) { return !(q.ans100 > 0) || q.ans100 % 1 ? 'คำตอบมีทศนิยมเกิน 2 ตำแหน่ง ตรวจ r22 (ต้องหาร 7 ลงตัว) กับ r314' : txt(q.ans100).replace(',', '').length > 7 ? 'คำตอบยาวเกินช่อง' : ''; },
    fields: function (q) { return q.build ? [] : ['v']; },
    ask: function (q) {
      if (q.build) return 'ลากมุมให้ได้พื้นที่ <span class="rg-q">' + q.ans + ' ' + sq(q) + '</span>';
      if (q.kind === 'half') return q.step ? 'แล้วสามเหลี่ยมสีส้มมีพื้นที่เท่าไร' : 'สี่เหลี่ยมนี้มีพื้นที่เท่าไร';
      if (q.kind === 'circle') return q.teach && !q.step ? 'สี่เหลี่ยมสีส้ม <span class="rg-q">' + q.r + ' × ' + q.r + ' = ?</span>' : (q.teach ? 'พื้นที่วงกลม <span class="rg-q">' + pi(q) + ' × ' + q.r * q.r + ' = ?</span>' : '<b>หาพื้นที่' + (q.give === 'half' ? 'ครึ่ง' : '') + 'วงกลม</b><br>ใช้ <span class="rg-q">π = ' + pi(q) + '</span>');
      if (q.miss) return 'พื้นที่ <span class="rg-q">' + th(q.w * q.h) + ' ' + sq(q) + '</span><br><b>ด้านที่ขาดยาวเท่าไร</b>';
      return '<b>หาพื้นที่</b>' + (q.kind === 'count' || q.kind === 'ell' ? 'ของรูปนี้' : q.kind === 'side' ? q.sq ? 'สี่เหลี่ยมจัตุรัส' : 'สี่เหลี่ยมผืนผ้า' : 'สามเหลี่ยม');
    },
    view: function (q, R) {
      var p = '<div class="ar-pic">' + (q.kind === 'circle' ? round(q) : pic(q, R)) + '</div>';
      if (q.build) return '<div class="fa-cuts">' + p + '</div>';
      return '<div class="rg-two"><section class="de-left">' + p + '<div class="fa-line">= ' + R.box('v', 'คำตอบ') + ' <span class="pe-u">' + (q.miss ? q.u : sq(q)) + '</span></div></section><section class="rg-ans">' + R.pad({ dot: q.kind === 'circle' }) + '</section></div>';
    },
    tip: function (q) {
      if (q.kind === 'count') return '1 ช่องคือ 1 ตร.ซม.';
      if (q.kind === 'half') return q.step ? 'สามเหลี่ยมเป็นครึ่งหนึ่งของสี่เหลี่ยม' : '1 ช่องคือ 1 ตร.ซม. นับแถวละกี่ช่อง มีกี่แถว';
      if (q.kind === 'circle') return q.teach ? q.step ? 'ใช้ π = ' + pi(q) + ' วงกลมใหญ่กว่าสี่เหลี่ยมสีส้มราว 3 เท่า' : 'สี่เหลี่ยมนี้แต่ละด้านยาวเท่ารัศมี' : 'พื้นที่วงกลม = π × รัศมี × รัศมี';
      return q.miss ? 'กว้าง × ยาว = พื้นที่' : q.kind === 'side' ? q.sq ? 'ทุกด้านยาวเท่ากัน' : 'พื้นที่ = กว้าง × ยาว' : q.kind === 'ell' ? 'แบ่งเป็นสี่เหลี่ยม 2 รูปก่อน' : 'พื้นที่ = ครึ่งหนึ่งของ ฐาน × สูง';
    },
    bind: function (app, R) {
      var q = R.q, g = document.getElementById('argrid'); if (!g || R.lock) return;
      var ox = (W - q.cols * CELL) / 2;
      function to(x, y) { q.at = [Math.max(1, Math.min(q.cols, x)), Math.max(1, Math.min(q.rows, y))]; document.getElementById('arr').innerHTML = rect(q.at[0], q.at[1], 'ar-in'); var c = document.getElementById('arh'); c.setAttribute('cx', q.at[0] * CELL); c.setAttribute('cy', q.at[1] * CELL); }
      function pt(x, y) { to(Math.round((x - ox) / CELL), Math.round((y - 6) / CELL)); }
      function clean() { R.msg = ''; R.yes = false; R.draw(); }
      Rnd.drag(g, { down: pt, move: pt, up: clean });
      g.addEventListener('keydown', function (e) { var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (d) { e.preventDefault(); to(q.at[0] + d[0], q.at[1] + d[1]); clean(); document.getElementById('argrid').focus({ preventScroll: true }); } });
    },
    check: function (q, R) {
      var v = Math.round(Number(R.f.v) * 1000) / 10, n;
      if (q.build) {
        n = q.at[0] * q.at[1];
        if (n === q.ans) return R.right('ถูกต้อง ' + q.at[0] + ' × ' + q.at[1] + ' = ' + n + ' ตร.ซม.', 1800);
        return R.wrong('ตอนนี้ ' + q.at[0] + ' × ' + q.at[1] + ' = ' + n + ' ตร.ซม. ' + (R.tries ? 'ลอง ' + q.w + ' × ' + q.h : n < q.ans ? 'ยังเล็กไป' : 'ใหญ่ไป'));
      }
      if (q.kind === 'half' && !q.step) {
        if (v === q.w * q.h * 100) { q.step = 1; return R.step('สี่เหลี่ยม ' + q.w + ' × ' + q.h + ' = ' + q.w * q.h + ' ตร.ซม.'); }
        return R.wrong('แถวละ ' + q.w + ' ช่อง มี ' + q.h + ' แถว' + (R.tries ? ' ได้ ' + q.w + ' × ' + q.h + ' = ' + q.w * q.h : ''));
      }
      if (q.teach && !q.step) {
        if (v === q.r * q.r * 100) { q.step = 1; return R.step(q.r + ' × ' + q.r + ' = ' + q.r * q.r + ' ถูกต้อง'); }
        return R.wrong(R.tries ? q.r + ' × ' + q.r + ' = ' + q.r * q.r : 'รัศมียาว ' + cm(q.r, q) + ' คูณตัวมันเอง');
      }
      if (v === (q.miss ? q.w * 100 : q.ans100)) return R.right('ถูกต้อง ' + how(q), 2200);
      if (R.tries) return R.wrong(how(q));
      if (q.kind === 'circle') return R.wrong(q.teach ? q.pi === '3.14' ? 'คูณ 3.14 กับ ' + q.r * q.r : 'เอา ' + q.r * q.r + ' ÷ 7 ก่อน แล้วคูณ 22' : q.give !== 'r' ? v === q.ans100 * 2 && q.give === 'half' ? 'ได้ทั้งวงแล้ว แบ่งครึ่งอีกที' : 'เส้นนี้คือเส้นผ่านศูนย์กลาง รัศมีคือครึ่งหนึ่ง ยาว ' + cm(q.r, q) : v === q.r * 2 * 100 ? 'รัศมีต้องคูณตัวมันเอง ไม่ใช่คูณ 2' : 'คิด ' + q.r + ' × ' + q.r + ' ก่อน แล้วคูณ π');
      if (q.miss) return R.wrong('เอาพื้นที่หารด้วยด้านที่รู้ ' + th(q.w * q.h) + ' ÷ ' + q.h);
      if (q.kind === 'count') return R.wrong('แถวละ ' + q.w + ' ช่อง มี ' + q.h + ' แถว');
      if (q.kind === 'side') return R.wrong(v === (q.w + q.h) * 200 ? 'นั่นคือความยาวรอบรูป พื้นที่ใช้ ' + q.w + ' × ' + q.h : 'เอา' + (q.sq ? 'ด้านคูณด้าน ' : 'กว้างคูณยาว ') + q.w + ' × ' + q.h);
      if (q.kind === 'ell') return R.wrong('ดูเส้นประ หาพื้นที่ทีละรูปแล้วบวกกัน');
      if (v === q.ans100 * 2) return R.wrong('นั่นคือสี่เหลี่ยมทั้งรูป สามเหลี่ยมเป็นครึ่งหนึ่ง');
      if (q.kind === 'half') return R.wrong('แบ่งครึ่ง ' + q.w * q.h);
      R.wrong(q.form ? 'ความสูงต้องตั้งฉากกับฐาน ใช้ ' + q.h + ' ไม่ใช้ด้านเอียง ' + q.c : 'ฐาน ' + q.w + ' สูง ' + q.h + ' คูณกันแล้วแบ่งครึ่ง');
    }
  });
})();
