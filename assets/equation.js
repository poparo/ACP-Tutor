// ย้ายข้างสมการ Equation Balance: ลากตัวเลขข้ามเครื่องหมาย = เครื่องหมายกลับเอง แล้วคิดเลขจนเหลือ x ตัวเดียว ตาชั่งบอกว่าทำไมต้องกลับ
// ช่วงเลข รูปแบบโจทย์ และวิธีเขียนคูณหาร อยู่ใน data/games/equation.json · โครงเกมอยู่ใน round.js
/* โจทย์ = x ที่ถูกทำทีละอย่างจากในออกนอก: ops = [{ k: '+', n: 3 }, { k: '×', n: 2, w: 'short' }] คือ 2(x + 3)
   ตัวนอกสุด (ท้ายรายการ) ต้องย้ายก่อนเสมอ ย้ายผิดลำดับแล้วสองข้างไม่เท่ากันจริง ตาชั่งจึงเอียงให้เห็น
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
      return { key: text(ops) + '=' + v, ops: ops, x: x, c: v, first: { ops: ops, c: v }, right: Math.random() < L.right, pend: null, log: [], bad: null, ang: 0 };
    }, 'equation ' + L.desc);
  }

  /* ---------- เขียนสมการ ---------- */
  function wrap(ops) { return ops.length > 1 && !low(last(ops)) && low(ops[ops.length - 2]); } // ต้องมีวงเล็บไหม
  function text(ops) { // ตัวหนังสือล้วน ใช้ในข้อความและใต้ตาชั่ง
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

  /* ---------- ภาพตาชั่ง: กล่อง x กับก้อนน้ำหนัก ก้อนละ 1 แถวตั้งละ 10 เส้นประ = หยิบออกไปแล้ว ---------- */
  var U = 10, BLUE = '#4f8fe6', GREEN = '#2ba36a';
  function rect(x, y, w, h, c, dash) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.500" ' + (dash ? 'class="eq-g"' : 'fill="' + c + '" class="eq-u"') + '/>'; }
  function num(n, c, dash) {
    var s = '', i, k = Math.floor(n + 1e-9), f = n - k > 1e-6 ? n - k : 0, all = k + (f ? 1 : 0), W = Math.ceil(all / 10) * U;
    for (i = 0; i < all; i++) { var h = f && i === k ? U * f : U; s += rect(Math.floor(i / 10) * U, -(i % 10) * U - h, U, h, c || BLUE, dash); }
    return { w: W, h: Math.min(all, 10) * U, s: s };
  }
  function box(t, w) { w = w || 48; return { w: w, h: 48, s: '<rect x="1" y="-47" width="' + (w - 2) + '" height="46" rx="5" class="eq-box"/><path d="M1 -34H' + (w - 1) + '" class="eq-lid"/><text x="' + w / 2 + '" y="-10" class="eq-bx">' + (t || 'x') + '</text>' }; }
  function row(l, gap) { // วางเรียงกันบนจาน
    var x = 0, h = 0, s = ''; l.forEach(function (p) { if (!p.w) return; s += '<g transform="translate(' + x + ' 0)">' + p.s + '</g>'; x += p.w + gap; h = Math.max(h, p.h); });
    return { w: Math.max(0, x - gap), h: h, s: s };
  }
  function bag(p, off) { return { w: p.w + 12, h: p.h + 10, s: '<rect x="1" y="' + (-p.h - 9) + '" width="' + (p.w + 10) + '" height="' + (p.h + 9) + '" rx="6" class="eq-bag"/><g transform="translate(6 -3)">' + p.s + '</g>', off: off }; }
  var cid = 0;
  function part(p, n) { // แบ่งเป็น n ส่วนเท่ากัน อยู่บนจานแค่ส่วนเดียว ที่เหลือจาง
    var id = 'eqc' + (++cid), s = '', i; for (i = 1; i < n; i++) s += 'M' + (p.w * i / n).toFixed(1) + ' 4V' + (-p.h - 4);
    return { w: p.w, h: p.h, s: '<clipPath id="' + id + '"><rect x="0" y="' + (-p.h - 6) + '" width="' + (p.w / n).toFixed(1) + '" height="' + (p.h + 12) + '"/></clipPath><g opacity=".2">' + p.s + '</g><g clip-path="url(#' + id + ')">' + p.s + '</g><path class="eq-cut" d="' + s + '"/>' };
  }
  function many(p, n, off) { var l = [], i; for (i = 0; i < n; i++) l.push(off && i ? { w: p.w, h: p.h, s: '<g opacity=".22">' + p.s + '</g>' } : p); return l; }
  function things(ops) { // x กับของที่อยู่ด้วยกัน → รายการของบนจาน
    var o = last(ops), l, g; if (!o) return [box()];
    l = things(ops.slice(0, -1));
    if (o.k === '+') return l.concat(num(o.n));
    if (o.k === '−') return l.concat(num(o.n, '', true));
    g = l.length > 1 ? bag(row(l, 5)) : l[0];
    return o.k === '×' ? many(g, o.n) : [part(l.length > 1 ? g : box('x', 78), o.n)];
  }
  function moved(c, p) { // ฝั่งตัวเลขหลังรับของที่ย้ายมา p = { k เครื่องหมายใหม่, n }
    if (!p) return [num(c)];
    if (p.k === '+') return [num(c), num(p.n, GREEN)];
    if (p.k === '−') return c >= p.n ? [num(c - p.n), num(p.n, '', true)] : [num(p.n, '', true)];
    return p.k === '×' ? many(bag(num(c)), p.n) : many(bag(num(c / p.n)), p.n, true);
  }
  function pan(l, cx) { // ย่อให้พอดีจาน ถ้ายาวมากขึ้นสองแถว
    var W = 196, H = 122, best = null, r, i, k, rows;
    for (r = 1; r <= 3 && r <= l.length; r++) {
      rows = []; k = Math.ceil(l.length / r); for (i = 0; i < l.length; i += k) rows.push(row(l.slice(i, i + k), 6));
      var w = Math.max.apply(null, rows.map(function (p) { return p.w; })), h = rows.reduce(function (a, p) { return a + p.h + 6; }, -6), z = Math.min(1.35, W / w, H / h);
      if (!best || z > best.z * 1.15) best = { z: z, rows: rows };
    }
    var y = 0, s = ''; best.rows.slice().reverse().forEach(function (p) { s += '<g transform="translate(' + (-p.w / 2).toFixed(1) + ' ' + y + ')">' + p.s + '</g>'; y -= p.h + 6; });
    return '<g transform="translate(' + cx + ' 136) scale(' + best.z.toFixed(3) + ')">' + s + '</g>';
  }
  // mode: '' ตามสมการตอนนี้ · 'up' กำลังยกชิ้น i · 'over' ข้ามเครื่องหมาย = แล้ว
  function look(q, mode, i, done) {
    var o = q.ops[i], ops = mode ? but(q.ops, i) : q.ops, p = mode === 'over' ? { k: INV[o.k], n: o.n } : mode ? null : q.pend;
    return { ops: ops, l: done ? [box(q.x)] : things(ops), r: moved(q.c, p), a: run(ops, q.x), b: p ? calc(q.c, p.k, p.n) : q.c,
      lt: text(ops), rt: q.c + (p ? ' ' + p.k + ' ' + p.n : '') };
  }
  function paint(q, v) {
    var g = document.getElementById('eqs'); if (!g) return;
    var d = q.right ? v.a - v.b : v.b - v.a, a = Math.abs(d) < 1e-6 ? 0 : (d > 0 ? 1 : -1) * Math.min(9, 3.5 + Math.abs(d) * .5), y = Math.sin(a * Math.PI / 180) * 112;
    var L = q.right ? [v.r, v.rt] : [v.l, v.lt], T = q.right ? [v.l, v.lt] : [v.r, v.rt], s = g.querySelectorAll('.eq-p');
    s[0].innerHTML = pan(L[0], 108) + '<path class="eq-pl" d="M10 138H206"/>'; s[1].innerHTML = pan(T[0], 332) + '<path class="eq-pl" d="M234 138H430"/>';
    g.querySelector('.eq-cl').textContent = L[1]; g.querySelector('.eq-cr').textContent = T[1];
    g.querySelector('.eq-ce').textContent = a ? '≠' : '='; g.classList.toggle('eq-tilt', !!a);
    s[0].style.transform = 'translateY(' + (-y).toFixed(1) + 'px)'; s[1].style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    g.querySelector('.eq-beam').style.transform = 'rotate(' + a.toFixed(1) + 'deg)'; q.ang = a;
  }
  function scale() {
    return '<section class="u-card eq-card"><svg id="eqs" viewBox="0 0 440 226" role="img" aria-label="ตาชั่งสองข้าง">' +
      '<path class="eq-st" d="M220 160L200 198H240z"/><path class="eq-beam" d="M108 160H332"/><g class="eq-legs"><circle cx="220" cy="160" r="6"/></g><g class="eq-p"></g><g class="eq-p"></g>' +
      '<text class="eq-cl" x="104" y="218"></text><text class="eq-ce" x="220" y="219"></text><text class="eq-cr" x="336" y="218"></text></svg></section>';
  }

  /* ---------- ย้ายข้าง ---------- */
  function why(o) {
    return o.k === '+' ? 'เอาออกข้างละ ' + o.n : o.k === '−' ? 'เติมคืนข้างละ ' + o.n : o.k === '×' ? 'แบ่งทั้งสองข้างเป็น ' + o.n + ' ส่วนเท่ากัน' : 'ทำให้เป็น ' + o.n + ' เท่าทั้งสองข้าง';
  }
  function order(ops, i) { // ย้ายผิดลำดับ
    var o = ops[i], f = last(ops), t = (low(o) ? o.k + ' ' : '') + o.n;
    if (!low(o)) return 'ตาชั่งเอียง ย้าย ' + f.k + ' ' + f.n + ' ก่อนนะ เพราะ ' + o.n + (o.k === '×' ? ' คูณ x ตัวเดียว' : ' หาร x ตัวเดียว') + ' ไม่ได้' + (o.k === '×' ? 'คูณ ' : 'หาร ') + f.n;
    return 'ตาชั่งเอียง ย้าย ' + f.n + ' ก่อนนะ เพราะ ' + t + (f.w === 'frac' ? ' ยังอยู่บนเส้นเศษส่วน' : ' ยังอยู่ในวงเล็บ');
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
      var v = q.x, i; if (!KIND[R.L.kind] || R.L.max > 120) return 'kind ผิด หรือ max เกิน 120 (ก้อนบนตาชั่งจะเล็กเกินไป)';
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
        '<div class="rg-two' + (more ? '' : ' eq-one') + '">' + scale() + (calcing ? more : more && '<div class="eq-r">' + more + '</div>') + '</div>';
    },
    tip: function (q) { return q.pend ? '' : q.ops.length > 1 ? 'ลากตัวเลขข้าม = ทีละตัว ตัวที่อยู่ไกล x ย้ายก่อน' : 'จับตัวเลขที่อยู่กับ x แล้วลากข้าม = ไปอีกฝั่ง'; },
    btn: function (q, R) { return q.pend && !R.lock ? 'ตรวจคำตอบ' : ''; },
    bind: function (app, R) {
      var q = R.q, was = q.ang, v = q.bad == null ? look(q, '', 0, R.lock) : look(q, 'over', q.bad);
      paint(q, { l: v.l, r: v.r, a: 0, b: 0, lt: v.lt, rt: v.rt }); // เริ่มจากมุมเดิมแล้วค่อยขยับ
      if (was || v.a !== v.b) { document.getElementById('eqs').getBoundingClientRect(); }
      paint(q, v); drag(app, R);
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
      R.right('x = ' + v + ' ลองแทนดู ' + text(q.first.ops).replace(/^(\d+)x/, '$1 × x').replace(/^(\d+)\(/, '$1 × (').replace('x', v) + ' = ' + q.first.c + ' ถูกต้อง', 3600);
    }
  });
  window.Games.equation.tools = { text: text, html: html };
})();
