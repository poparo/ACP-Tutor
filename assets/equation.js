// ย้ายข้างสมการ Equation Balance: ลากตัวเลขข้ามเครื่องหมาย = เครื่องหมายกลับเอง แล้วคิดเลขจนเหลือ x ตัวเดียว แท่งยาวเท่ากันสองแท่งบอกว่าทำไมต้องกลับ
// ช่วงเลข รูปแบบโจทย์ และวิธีเขียนคูณหาร อยู่ใน data/games/equation.json · โครงเกมอยู่ใน round.js
/* โจทย์ = x ที่ถูกทำทีละอย่างจากในออกนอก: ops = [{ k: '+', n: 3 }, { k: '×', n: 2, w: 'short' }] คือ 2(x + 3)
   ตัวนอกสุด (ท้ายรายการ) ต้องย้ายก่อนเสมอ ย้ายผิดลำดับแล้วสองข้างไม่เท่ากันจริง แท่งจึงยาวไม่เท่ากันให้เห็น
   w วิธีเขียน: คูณ pre 2 × x · post x × 2 · short 2x | หาร sign x ÷ 4 · frac เศษส่วน
   ไม่มีโจทย์แบบ a − x กับ a ÷ x เพราะย้ายข้างแล้วกลับเครื่องหมายเฉย ๆ ไม่ได้คำตอบ */
(function () {
  'use strict';
  var Rnd = window.Rnd, INV = { '+': '−', '−': '+', '×': '÷', '÷': '×' };
  var KIND = { one: [['+'], ['−'], ['×'], ['÷']], two: [['×', '+'], ['×', '−'], ['÷', '+'], ['÷', '−']], bracket: [['+', '×'], ['−', '×'], ['+', '÷'], ['−', '÷']] };
  function calc(a, k, n) { return k === '+' ? a + n : k === '−' ? a - n : k === '×' ? a * n : a / n; }
  function run(ops, x) { return ops.reduce(function (v, o) { return calc(v, o.k, o.n); }, x); }
  function low(o) { return o.k === '+' || o.k === '−'; }
  function last(l) { return l[l.length - 1]; }
  function but(l, i) { return l.filter(function (o, j) { return j !== i; }); }

  /* ---------- สุ่มโจทย์ ---------- */
  var plan = null;
  function rounds(L) { // หนึ่งรอบเจอครบบวก ลบ คูณ หาร และวิธีเขียนคูณหารไม่ซ้ำกันจนกว่าจะหมดแบบ
    var way = { '×': [], '÷': [] }, src = { '×': L.mul, '÷': L.div }, all = KIND[L.kind];
    var extra = Rnd.of(all.filter(function (f) { return f.indexOf('×') >= 0 || f.indexOf('÷') >= 0; }));
    return Rnd.mix(all.concat([extra])).map(function (f) {
      return f.map(function (k) { if (!src[k]) return { k: k }; if (!way[k].length) way[k] = Rnd.mix(src[k]); return { k: k, w: way[k].pop() }; });
    });
  }
  function make(R) {
    var L = R.L, i = R.S.i;
    if (!plan || !i || plan.L !== L) { plan = rounds(L); plan.L = L; }
    return Rnd.draw(function () {
      var x = Rnd.n(L.x[0], L.x[1]), v = x, ops = plan[i % plan.length].map(function (o) { return { k: o.k, w: o.w, n: low(o) ? Rnd.n(L.add[0], L.add[1]) : Rnd.n(L.times[0], L.times[1]) }; });
      for (var j = 0; j < ops.length; j++) { v = calc(v, ops[j].k, ops[j].n); if (v < 1 || v > L.max || v % 1) return null; }
      return { key: text(ops) + '=' + v, ops: ops, x: x, c: v, first: { ops: ops, c: v }, right: Math.random() < L.right, pend: null, log: [], bad: null };
    }, 'equation ' + L.desc);
  }

  /* ---------- เขียนสมการ ---------- */
  function wrap(ops) { return ops.length > 1 && !low(last(ops)) && low(ops[ops.length - 2]); } // ต้องมีวงเล็บไหม
  function text(ops) { // ตัวหนังสือล้วน ใช้ในข้อความและในภาพแท่ง
    var o = last(ops), s; if (!o) return 'x';
    s = text(ops.slice(0, -1)); if (wrap(ops)) s = '(' + s + ')';
    return o.w === 'pre' ? o.n + ' × ' + s : o.w === 'short' ? o.n + s : s + ' ' + o.k + ' ' + o.n;
  }
  function voice(ops) {
    var o = last(ops), s, W = { '+': ' บวก ', '−': ' ลบ ', '×': ' คูณ ', '÷': ' หาร ' }; if (!o) return 'เอ็กซ์';
    s = voice(ops.slice(0, -1)); if (o.w === 'frac') return 'เศษ ' + s + ' ส่วน ' + o.n;
    if (wrap(ops)) s = 'วงเล็บเปิด ' + s + ' วงเล็บปิด';
    return o.w === 'pre' || o.w === 'short' ? o.n + ' คูณ ' + s : s + W[o.k] + o.n;
  }
  function html(ops, tile) { // tile(ลำดับ, ข้อความ) → ชิ้นที่ลากได้ ไม่ใส่ = ตัวหนังสือธรรมดา
    var i = ops.length - 1, o = ops[i], s, t; if (!o) return '<i class="eq-x">x</i>';
    t = function (m) { return tile ? tile(i, m) : '<span>' + m + '</span>'; };
    s = html(ops.slice(0, -1), tile);
    if (o.w === 'frac') return '<span class="eq-f"><span>' + s + '</span><span>' + t(o.n) + '</span></span>';
    if (wrap(ops)) s = '<span class="eq-b">(</span>' + s + '<span class="eq-b">)</span>';
    return o.w === 'pre' ? t(o.n + ' ×') + s : o.w === 'short' ? '<span class="eq-j">' + t(o.n) + s + '</span>' : s + t(o.k + ' ' + o.n);
  }
  function line(q, ops, num) { var a = '<span class="eq-t">' + html(ops) + '</span>', b = '<span class="eq-t"><span>' + num + '</span></span>'; return '<span class="eq-l">' + (q.right ? b + '<b>=</b>' + a : a + '<b>=</b>' + b) + '</span>'; }
  function side(q, a, b, mid) { return q.right ? b + mid + a : a + mid + b; }

  /* ---------- ภาพแท่ง: สองแท่งเริ่มขอบเดียวกัน ยาวเท่ากัน = สองข้างเท่ากัน แท่งบน = ข้างซ้ายของสมการ
     ส้ม = x · น้ำเงิน = ตัวเลข · เขียว = ส่วนที่ย้ายมา · เส้นประ = ถูกตัดออก · จาง = ส่วนที่เหลือหลังแบ่งเท่า ๆ กัน ---------- */
  var X0 = 14, WID = 412, H = 46, TOP = 36, LOW = 116;
  function wide(t) { return String(t).split('').reduce(function (w, c) { return w + (c === ' ' ? .26 : c === '(' || c === ')' ? .36 : .62); }, 0); }
  function size(t, w) { var z = Math.min(25, (w - 5) / wide(t)); return z < (String(t).length > 3 ? 17 : 14.5) ? 0 : z; } // ขนาดตัวหนังสือที่พอดีช่อง 0 = ไม่พอ ต้องเขียนนอกแท่ง
  function rep(l, n) { var o = [], i; for (i = 0; i < n; i++) l.forEach(function (p, j) { o.push({ v: p.v, t: p.t, c: p.c, end: j === l.length - 1 }); }); return o; }
  function flat(ops, x) { // แยกเป็นชิ้น: 2(x + 3) → x 3 x 3
    var o = last(ops), l = ops.slice(0, -1); if (!o) return [{ v: x, t: 'x', c: 'eq-a' }];
    if (o.k === '+') return flat(l, x).concat({ v: o.n, t: o.n, c: 'eq-b1' });
    return o.k === '×' ? rep(flat(l, x), o.n) : [{ v: run(ops, x), t: text(ops), c: 'eq-a' }];
  }
  function split(v, t, n, c) { return { l: rep([{ v: v / n, c: c }], n).map(function (p, i) { p.end = true; p.t = i ? '' : t; p.dim = i > 0; return p; }) }; }
  function xside(ops, x, u) { // { l ชิ้นในแท่ง, all ชื่อของทั้งแท่ง }
    var o = last(ops), l = ops.slice(0, -1), v = run(l, x), r; if (!o) return { l: flat(ops, x) };
    if (o.k === '−') return { l: [{ v: Math.max(0, v - o.n), t: text(ops), c: 'eq-a' }, { v: Math.min(v, o.n), t: '− ' + o.n, c: 'eq-cut' }], all: text(l) };
    if (o.k === '÷') { r = split(v, text(ops), o.n, 'eq-a'); r.all = text(l); return r; }
    r = flat(ops, x); // ชิ้นย่อยแคบเกินไป → รวมเป็นชิ้นเดียวต่อหนึ่งชุด
    return { l: o.k === '×' && l.length && r.some(function (p) { return !size(p.t, p.v * u); }) ? rep([{ v: v, t: text(l), c: 'eq-a' }], o.n) : r };
  }
  function nside(c, p) { // ฝั่งตัวเลข p = ของที่ย้ายมา { k เครื่องหมายใหม่, n } ยังไม่คิดเลขให้ เห็นแค่โจทย์
    if (!p) return { l: [{ v: c, t: c, c: 'eq-b1' }] };
    if (p.k === '+') return { l: [{ v: c, t: c, c: 'eq-b1' }, { v: p.n, t: '+ ' + p.n, c: 'eq-g1' }] };
    if (p.k === '−') return { l: [{ v: Math.max(0, c - p.n), t: c + ' − ' + p.n, c: 'eq-b1' }, { v: Math.min(c, p.n), t: '− ' + p.n, c: 'eq-cut' }] };
    if (p.k === '×') return { l: rep([{ v: c, t: c, c: 'eq-b1' }], p.n).map(function (q, i) { if (i) q.c = 'eq-g1'; return q; }), all: c + ' × ' + p.n };
    return split(c, c + ' ÷ ' + p.n, p.n, 'eq-b1');
  }
  function sum(r) { return r.l.reduce(function (a, p) { return a + p.v; }, 0); }
  function put(x, y, t, c, z, at) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="' + c + '" style="font-size:' + z.toFixed(1) + 'px' + (at ? ';text-anchor:' + at : '') + '">' + t + '</text>'; }
  function bar(r, u, y, full) { // full = ชื่อเต็มของฝั่งนี้ ใช้เขียนต่อท้ายเมื่อแท่งสั้นจนเขียนข้างในไม่พอ
    var x = X0, s = '', up = y === TOP, ty = up ? 19 : 187, by = up ? y - 5 : y + H + 5, k = up ? 5 : -5, R = X0 + WID, out = {}, busy = [], dim;
    function line(a, w) { s += '<path class="eq-br" d="M' + (a + 1).toFixed(1) + ' ' + (by + k) + 'V' + by + 'H' + (a + w - 1).toFixed(1) + 'V' + (by + k) + '"/>'; }
    function name(a, w, t, move) { // ชื่อนอกแท่ง มีเส้นบอกช่วง move = เลื่อนไปทางขวาได้ถ้าชนชื่ออื่น
      var z = 19, h = wide(t) * z / 2, m = Math.min(R - h, Math.max(X0 + h, a + w / 2)), hit = busy.filter(function (b) { return Math.abs(b[0] - m) < b[1] + h + 6; })[0];
      if (hit && move) { m = hit[0] + hit[1] + h + 12; hit = m - h > a + w || m + h > R; }
      if (hit) return; busy.push([m, h]); line(a, w); s += put(m, ty, t, 'eq-nm', z);
    }
    r.l.some(function (p) {
      var w = Math.min(p.v * u, R - x), over = p.v * u > w + .5, g = p.end ? 2.5 : 1, cut = p.c === 'eq-cut', z = p.t === '' || p.t == null ? 0 : size(p.t, cut ? w - 6 : w); if (w < .5) return over;
      s += '<rect x="' + (x + (cut ? 1.5 : 0)).toFixed(1) + '" y="' + (y + (cut ? 1.5 : 0)) + '" width="' + Math.max(1, w - (cut ? 3 : g)).toFixed(1) + '" height="' + (H - (cut ? 3 : 0)) + '" rx="' + Math.min(6, w / 4).toFixed(1) + '" class="' + p.c + (p.dim ? ' eq-dim' : '') + '"/>';
      if (over) s += '<path class="' + p.c + '" d="M' + (R - 1) + ' ' + (y + 8) + 'l11 ' + (H / 2 - 8) + 'l-11 ' + (H / 2 - 8) + 'z"/>'; // ยาวเลยกรอบ
      if (z) s += put(x + (w - (cut ? 0 : g)) / 2, y + H / 2 + z * .35, p.t, (p.t === 'x' ? 'eq-xx ' : '') + (cut ? 'eq-nm' : p.c === 'eq-a' ? 'eq-on-a' : 'eq-on-b'), p.t === 'x' ? Math.min(30, z * 1.2) : z);
      else if (p.t && !out[p.t]) out[p.t] = [x, w];
      if (p.dim) dim = true; x += w; return over;
    });
    var o = Object.keys(out), side = o.length && !dim && x + 12 + wide(full) * 20 < R + 10;
    if (side) s += put(x + 9, y + H / 2 + 7, full, 'eq-nm', 20, 'start');
    else o.forEach(function (t) { name(out[t][0], out[t][1], t); });
    if (r.all && r.all !== full && (!side || wide(r.all) * 19 < x - X0 + 8)) name(X0, x - X0, r.all, true);
    return s;
  }
  // mode: '' ตามสมการตอนนี้ · 'up' กำลังยกชิ้น i · 'over' ข้ามเครื่องหมาย = แล้ว
  function look(q, mode, i, done) {
    var o = q.ops[i], ops = mode ? but(q.ops, i) : q.ops, p = mode === 'over' ? { k: INV[o.k], n: o.n } : mode ? null : q.pend;
    return { ops: ops, p: p, a: run(ops, q.x), b: p ? calc(q.c, p.k, p.n) : q.c, done: done };
  }
  function unit(q) { // ขนาดเดียวทั้งข้อ: ช่วงที่ยาวที่สุดของข้อนี้พอดีกรอบ แท่งจึงไม่ย่อหรือขยายระหว่างทาง
    var ops = q.first.ops, c = q.first.c, M = Math.max(c, sum(xside(ops, q.x, 1))), o;
    while ((o = last(ops))) { M = Math.max(M, sum(nside(c, { k: INV[o.k], n: o.n }))); c = calc(c, INV[o.k], o.n); ops = ops.slice(0, -1); M = Math.max(M, sum(xside(ops, q.x, 1))); }
    return WID / M;
  }
  function paint(q, v) {
    var g = document.getElementById('eqs'); if (!g) return;
    var u = unit(q), n = v.done ? { l: [{ v: q.x, t: q.x, c: 'eq-b1' }] } : nside(q.c, v.p), l = v.done ? { l: [{ v: q.x, t: q.x, c: 'eq-a' }] } : xside(v.ops, q.x, u), ne = Math.abs(v.a - v.b) > 1e-6;
    var A = Math.max(0, v.a) * u, B = Math.max(0, v.b) * u, w = Math.min(WID, ne ? Math.max(A, B) : A), m = (TOP + H + LOW) / 2, t = v.done ? 'x = ' + q.x : ne ? 'ยาวไม่เท่ากัน' : 'ยาวเท่ากัน', z = v.done ? 27 : 20, tw = (v.done ? wide(t) : ne ? 6.2 : 5) * z + 16, inn = w > tw + 60, c = X0 + w / 2;
    function edge(x) { return x > X0 + WID + 2 ? '' : '<path class="eq-ed" d="M' + x.toFixed(1) + ' ' + (TOP - 3) + 'V' + (LOW + H + 3) + '"/>'; }
    var L = bar(l, u, q.right ? LOW : TOP, v.done ? q.x : text(v.ops)), N = bar(n, u, q.right ? TOP : LOW, v.done ? q.x : q.c + (v.p ? ' ' + v.p.k + ' ' + v.p.n : ''));
    var s = edge(X0 - 2) + edge(X0 + A + (ne ? 0 : .5)) + (ne ? edge(X0 + B) : '') + L + N; // เส้นอยู่หลังแท่ง ไม่ทับตัวเลข
    s += '<path class="eq-ar" d="' + (inn ? 'M' + (X0 + 6) + ' ' + m + 'H' + (c - tw / 2).toFixed(1) + 'M' + (c + tw / 2).toFixed(1) + ' ' + m + 'H' + (X0 + w - 6).toFixed(1) : 'M' + (X0 + Math.min(4, w / 4)) + ' ' + m + 'H' + (X0 + w - Math.min(4, w / 4)).toFixed(1)) +
      (w < 26 ? '' : 'M' + (X0 + 10) + ' ' + (m - 5) + 'l-6 5l6 5M' + (X0 + w - 10).toFixed(1) + ' ' + (m - 5) + 'l6 5l-6 5') + '"/>' + (inn ? put(c, m + z * .35, t, 'eq-say', z) : put(X0 + w + 12, m + z * .35, t, 'eq-say', z, 'start'));
    g.innerHTML = s; g.setAttribute('aria-label', 'สองแท่ง' + (ne ? 'ยาวไม่เท่ากัน' : 'ยาวเท่ากัน')); g.classList.toggle('eq-ne', ne);
  }
  function bars() { return '<section class="u-card eq-card"><svg id="eqs" viewBox="0 0 440 194" role="img"></svg></section>'; }

  /* ---------- ย้ายข้าง ---------- */
  function why(o) {
    return o.k === '+' ? 'เอาออกข้างละ ' + o.n : o.k === '−' ? 'เติมคืนข้างละ ' + o.n : o.k === '×' ? 'แบ่งทั้งสองข้างเป็น ' + o.n + ' ส่วนเท่ากัน' : 'ทำให้เป็น ' + o.n + ' เท่าทั้งสองข้าง';
  }
  function order(ops, i) { // ย้ายผิดลำดับ
    var o = ops[i], f = last(ops), t = (low(o) ? o.k + ' ' : '') + o.n;
    if (!low(o)) return 'สองแท่งยาวไม่เท่ากัน ย้าย ' + f.k + ' ' + f.n + ' ก่อนนะ เพราะ ' + o.n + (o.k === '×' ? ' คูณ x ตัวเดียว' : ' หาร x ตัวเดียว') + ' ไม่ได้' + (o.k === '×' ? 'คูณ ' : 'หาร ') + f.n;
    return 'สองแท่งยาวไม่เท่ากัน ย้าย ' + f.n + ' ก่อนนะ เพราะ ' + t + (f.w === 'frac' ? ' ยังอยู่บนเส้นเศษส่วน' : ' ยังอยู่ในวงเล็บ');
  }
  function drop(i, R) {
    var q = R.q, o = q.ops[i]; if (!o || q.pend || R.lock) return;
    if (i !== q.ops.length - 1) { q.bad = i; return R.wrong(order(q.ops, i)); }
    q.bad = null; q.log.push(line(q, q.ops, q.c)); q.ops = q.ops.slice(0, -1); q.pend = { k: INV[o.k], n: o.n };
    q.log.push(line(q, q.ops, q.c + ' ' + q.pend.k + ' ' + o.n));
    R.step(o.k + ' ' + o.n + ' ย้ายข้างแล้วเป็น ' + q.pend.k + ' ' + o.n + ' เพราะ' + why(o));
  }
  function drag(app, R) {
    var bar = app.querySelector('.eq-bar'), eq = bar && bar.querySelector('.eq-e');
    if (!bar) return;
    bar.querySelectorAll('.eq-m').forEach(function (e) {
      var i = Number(e.getAttribute('data-ra').slice(1)), o = R.q.ops[i], p = null, over = false, g = null;
      e.addEventListener('pointerdown', function (v) {
        if (p || R.lock || v.button) return; v.preventDefault();
        var b = bar.getBoundingClientRect(); p = { id: v.pointerId, x: v.clientX, y: v.clientY, go: false }; over = false;
        g = document.createElement('span'); g.className = 'eq-m eq-fly'; g.textContent = o.k + ' ' + o.n; g.setAttribute('aria-hidden', 'true');
        bar.appendChild(g); g.style.left = v.clientX - b.left - g.offsetWidth / 2 + 'px'; var t = e.getBoundingClientRect(); g.style.top = t.top - b.top + (t.height - g.offsetHeight) / 2 - 6 + 'px';
        e.classList.add('eq-off'); bar.classList.add('eq-drag'); R.q.bad = null;
        try { e.setPointerCapture(v.pointerId); } catch (x) { /* */ }
        paint(R.q, look(R.q, 'up', i));
      });
      e.addEventListener('pointermove', function (v) {
        if (!p || v.pointerId !== p.id) return;
        var dx = v.clientX - p.x, dy = v.clientY - p.y, m = eq.getBoundingClientRect(), c = m.left + m.width / 2, was = over;
        if (Math.abs(dx) + Math.abs(dy) > 6) p.go = true;
        g.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        over = R.q.right ? v.clientX < c - 4 : v.clientX > c + 4;
        if (over === was) return;
        g.textContent = (over ? INV[o.k] : o.k) + ' ' + o.n; g.classList.toggle('eq-new', over); bar.classList.toggle('eq-over', over);
        paint(R.q, look(R.q, over ? 'over' : 'up', i));
      });
      function off(v) {
        if (!p || v.pointerId !== p.id) return;
        var ok = over && v.type === 'pointerup'; p = null; over = false; if (g) g.remove(); g = null;
        e.classList.remove('eq-off'); bar.classList.remove('eq-drag', 'eq-over');
        if (ok) return drop(i, R);
        paint(R.q, look(R.q, ''));
      }
      e.addEventListener('pointerup', off); e.addEventListener('pointercancel', off);
    });
  }

  /* ---------- วิธีเขียนแบบอื่นที่แปลว่าเหมือนกัน ---------- */
  function same(q, R) {
    if (R.S.i >= R.L.same || q.ops.length < q.first.ops.length) return '';
    var i = low(last(q.ops)) ? 0 : q.ops.length - 1, o = q.ops[i], l; if (low(o)) return '';
    l = (o.k === '×' ? ['pre', 'post', 'short'] : ['sign', 'frac']).map(function (w, n) { return (n ? '<span class="eq-n"><b>=</b>' : '') + '<span class="eq-t' + (w === o.w ? ' eq-on' : '') + '">' + html(q.ops.slice(0, i).concat({ k: o.k, n: o.n, w: w })) + '</span>' + (n ? '</span>' : ''); });
    return '<section class="u-card eq-same"><header><b>เขียนได้หลายแบบ แปลว่าเหมือนกัน</b></header><div>' + l.join('') + '</div></section>';
  }
  function log(l) { return '<section class="u-card eq-log"><header><b>วิธีทำ</b></header><ol>' + l.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></section>'; }

  window.Games = window.Games || {};
  window.Games.equation = window.RoundGame({
    title: 'ย้ายข้างสมการ', en: 'Equation Balance', done: 'หา x ครบ 5 ข้อแล้ว',
    how: 'ลากตัวเลขข้ามเครื่องหมาย = แล้วคิดเลข จนเหลือ x ตัวเดียว บวกข้ามไปเป็นลบ คูณข้ามไปเป็นหาร',
    make: make,
    bad: function (q, R) {
      var v = q.x, i; if (!KIND[R.L.kind] || R.L.max > 120) return 'kind ผิด หรือ max เกิน 120 (ชิ้นในภาพแท่งจะแคบเกินไป)';
      for (i = 0; i < q.ops.length; i++) { v = calc(v, q.ops[i].k, q.ops[i].n); if (v % 1 || v < 1 || !low(q.ops[i]) && q.ops[i].n < 2) return 'คำตอบระหว่างทางไม่ใช่จำนวนเต็มบวก ' + q.key; }
      for (i = q.ops.length; i--;) v = calc(v, INV[q.ops[i].k], q.ops[i].n);
      return v === q.x && run(q.ops, q.x) === q.c ? '' : 'ย้ายข้างแล้วไม่ได้ x ' + q.key;
    },
    ask: function (q, R) { return q.pend && !R.lock ? '<b>' + q.c + ' ' + q.pend.k + ' ' + q.pend.n + '</b> ได้เท่าไร' : '<span class="eq-q">หาค่า x จาก ' + line(q, q.first.ops, q.first.c) + '</span>'; },
    tell: function (q) { return [q.pend ? q.c + ' ' + q.pend.k + ' ' + q.pend.n + ' ได้เท่าไร' : side(q, voice(q.ops), String(q.c), ' เท่ากับ ') + ' ลากตัวเลขข้ามเครื่องหมายเท่ากับ']; },
    view: function (q, R) {
      var calcing = q.pend && !R.lock, tile = q.pend || R.lock ? null : function (i, m) { return '<button type="button" class="eq-m" data-ra="m' + i + '" aria-label="ย้าย ' + q.ops[i].k + ' ' + q.ops[i].n + '">' + m + '</button>'; };
      var a = '<span class="eq-t eq-s">' + html(q.ops, tile) + '</span>', b = '<span class="eq-t eq-s"><span>' + q.c + '</span>' + (calcing ? '<span class="eq-in">' + q.pend.k + ' ' + q.pend.n + '</span>' : R.lock ? '' : '<span class="eq-slot">ยังว่าง</span>') + '</span>';
      var more = calcing ? '<section class="rg-ans"><output class="rg-num">' + (R.num || '&nbsp;') + '</output>' + R.pad() + '</section>' : same(q, R) + (q.log.length ? log(q.log) : '');
      return '<div class="eq-bar' + (R.lock ? ' eq-win' : '') + '">' + side(q, a, b, '<b class="eq-e">=</b>') + '</div>' +
        '<div class="rg-two' + (more ? '' : ' eq-one') + '">' + bars() + (calcing ? more : more && '<div class="eq-r">' + more + '</div>') + '</div>';
    },
    tip: function (q) { return q.pend ? '' : q.ops.length > 1 ? 'ลากตัวเลขข้าม = ทีละตัว ตัวที่อยู่ไกล x ย้ายก่อน' : 'จับตัวเลขที่อยู่กับ x แล้วลากข้าม = ไปอีกฝั่ง'; },
    btn: function (q, R) { return q.pend && !R.lock ? 'ตรวจคำตอบ' : ''; },
    bind: function (app, R) {
      var q = R.q; paint(q, q.bad == null ? look(q, '', 0, R.lock) : look(q, 'over', q.bad)); drag(app, R);
    },
    act: function (a, R, c, e) { // แป้นพิมพ์ (Enter) ย้ายได้เลย แตะเฉย ๆ บอกให้ลาก
      if (!e.detail) return drop(Number(a.slice(1)), R);
      if (!R.q.pend && R.q.bad == null) { R.msg = 'แตะค้างไว้ แล้วลากข้าม = ไปอีกฝั่ง'; R.yes = false; R.draw(); }
    },
    check: function (q, R) {
      if (!q.pend) return;
      var p = q.pend, t = q.c + ' ' + p.k + ' ' + p.n, v = calc(q.c, p.k, p.n);
      if (!R.num) { R.msg = 'กดตัวเลขคำตอบก่อนนะ'; return R.draw(); }
      if (Number(R.num) !== v) {
        R.num = '';
        return R.wrong(R.tries ? t + ' = ' + v : p.k === '÷' ? 'ยังไม่ถูก ' + p.n + ' คูณอะไรได้ ' + q.c : p.k === '×' ? 'ยังไม่ถูก นับ ' + q.c + ' รวมกัน ' + p.n + ' ครั้ง' : p.k === '−' ? 'ยังไม่ถูก มี ' + q.c + ' เอาออก ' + p.n : 'ยังไม่ถูก เริ่มจาก ' + q.c + ' นับต่อไปอีก ' + p.n);
      }
      var open = q.ops.length && low(last(q.ops)) && !low(last(q.first.ops)); // เพิ่งย้ายตัวนอกวงเล็บ
      q.c = v; q.pend = null;
      if (q.ops.length) return R.step('ถูกต้อง ' + t + ' = ' + v + (open ? ' วงเล็บเปิดออกแล้ว' : ''));
      q.log.push(line(q, [], v));
      R.right('x = ' + v + ' ลองแทนดู ' + text(q.first.ops).replace(/^(\d+)x/, '$1 × x').replace(/^(\d+)\(/, '$1 × (').replace('x', v) + ' = ' + q.first.c + ' ถูกต้อง');
    }
  });
  window.Games.equation.tools = { text: text, html: html };
})();
