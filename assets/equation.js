// ย้ายข้างสมการ Equation Balance: ลากตัวเลขข้ามเครื่องหมาย = เครื่องหมายกลับเอง แล้วคิดเลขจนเหลือ x ตัวเดียว
// ภาพมีสองแบบ: ของนับได้ (ป.1–3 วาดใน eqtoys.js) กับแท่งสี (ป.4 ขึ้นไป วาดในไฟล์นี้) บทสอนก่อนเลือกระดับอยู่ใน eqlesson.js
// ช่วงเลข รูปแบบโจทย์ ภาพของแต่ละเครื่องหมาย (pic) และเรื่องเล่า (story) อยู่ใน data/games/equation.json · โครงเกมอยู่ใน round.js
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
  function rounds(L) { // หนึ่งรอบเจอครบทุกเครื่องหมายของระดับ (signs ไม่ใส่ = ครบทั้งสี่) และวิธีเขียนคูณหารไม่ซ้ำกันจนกว่าจะหมดแบบ
    var way = { '×': [], '÷': [] }, src = { '×': L.mul, '÷': L.div }, all = KIND[L.kind].filter(function (f) { return !L.signs || f.every(function (k) { return L.signs.indexOf(k) >= 0; }); }), l = all.slice();
    var md = all.filter(function (f) { return f.indexOf('×') >= 0 || f.indexOf('÷') >= 0; });
    while (l.length < 5) l = l.concat(5 - l.length < all.length ? Rnd.mix(md.length ? md : all).slice(0, 5 - l.length) : all);
    return Rnd.mix(l).map(function (f) {
      return f.map(function (k) { if (!src[k]) return { k: k }; if (!way[k].length) way[k] = Rnd.mix(src[k]); return { k: k, w: way[k].pop() }; });
    });
  }
  function picOf(R, k) { var p = R.L.pic || R.cfg.pic || 'bar'; return typeof p === 'string' ? p : p[k] || 'bar'; }
  // เรื่องเล่าของโจทย์: { ask คำถาม, see ใต้ภาพก่อนย้าย, then หลังย้าย, end คำตอบ } ตามภาพและเครื่องหมาย ช่องว่างแทนด้วยเลขของข้อนี้
  function tale(q, R) {
    var st = (R.cfg.story || {})[q.pic], k = q.first.ops.map(function (o) { return o.k; }).join(''), l = st && st[k]; if (!l || !l.length) return null;
    var t = Rnd.of(l), a = q.first.ops, v = { c: q.first.c, n: last(a).n, m: a[0].n, x: q.x }, o = { unit: st.unit };
    Object.keys(t).forEach(function (f) { o[f] = t[f].replace(/\{(\w)\}/g, function (s, c) { return v[c]; }).replace(/(\d) (?=[ก-๙])/g, '$1\u00a0').replace(/เท่ากัน/g, 'เท่า\u2060กัน'); }); return o; // เท่ากัน ไม่ตัดกลางคำ · เลขกับหน่วยไม่แยกบรรทัด
  }
  function build(R, ops, x, pic, right) {
    var v = run(ops, x), q = { key: text(ops) + '=' + v, ops: ops, x: x, c: v, first: { ops: ops, c: v }, right: right, pend: null, log: [], bad: null, pic: pic };
    if (pic !== 'bar') q.tale = tale(q, R);
    return q;
  }
  function make(R) {
    var L = R.L, i = R.S.i;
    if (!plan || !i || plan.L !== L) { plan = rounds(L); plan.L = L; }
    return Rnd.draw(function () {
      var x = Rnd.n(L.x[0], L.x[1]), v = x, ops = plan[i % plan.length].map(function (o) { return { k: o.k, w: o.w, n: low(o) ? Rnd.n(L.add[0], L.add[1]) : Rnd.n(L.times[0], L.times[1]) }; });
      for (var j = 0; j < ops.length; j++) { v = calc(v, ops[j].k, ops[j].n); if (v < 1 || v > L.max || v % 1) return null; }
      if (last(ops).k === '÷' && v < 2 || L.over && v <= L.over && x <= L.over) return null; // over = ข้อหนึ่งต้องมีเลขเกินค่านี้
      return build(R, ops, x, picOf(R, last(ops).k), Math.random() < L.right);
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

  /* ---------- ภาพแท่ง: เริ่มขอบเดียวกัน แท่งบน = ฝั่งตัวเลขเต็มๆ แท่งล่าง = ฝั่ง x ยาวเท่ากัน = สองข้างเท่ากัน
     บวกย้ายไปเป็นลบ (คูณย้ายไปเป็นหาร) มีแถวกลางเพิ่ม: เต็ม 12 → 12 − 5 → x ยาวเท่าที่เหลือ
     ส้ม = x · น้ำเงิน = ตัวเลข · เขียว = ส่วนที่ย้ายมา · เส้นประ = ถูกตัดออก · จาง = ส่วนที่เหลือหลังแบ่งเท่าๆ กัน ---------- */
  var X0 = 14, WID = 412, H = 42, TOP = 32, MID = 102, LOW = 172, SHOW = null;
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
  function put(x, y, t, c, z, at) { if (c === 'eq-nm') t = String(t).replace(/x/g, '<tspan class="eq-xx eq-xc">x</tspan>'); return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="' + c + '" style="font-size:' + z.toFixed(1) + 'px' + (at ? ';text-anchor:' + at : '') + '">' + t + '</text>'; }
  function bar(r, u, y, full) { // full = ชื่อเต็มของฝั่งนี้ ใช้เขียนต่อท้ายเมื่อแท่งสั้นจนเขียนข้างในไม่พอ
    var x = X0, s = '', up = y !== LOW, ty = up ? y - 12 : y + H + 25, by = up ? y - 5 : y + H + 5, k = up ? 5 : -5, R = X0 + WID, out = {}, busy = [], dim;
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
    return { ops: ops, p: p, a: run(ops, q.x), b: p ? calc(q.c, p.k, p.n) : q.c, done: done, mode: mode, i: i };
  }
  function unit(q) { // ขนาดเดียวทั้งข้อ: ช่วงที่ยาวที่สุดของข้อนี้พอดีกรอบ แท่งจึงไม่ย่อหรือขยายระหว่างทาง
    var ops = q.first.ops, c = q.first.c, M = Math.max(c, sum(xside(ops, q.x, 1))), o;
    while ((o = last(ops))) { M = Math.max(M, sum(nside(c, { k: INV[o.k], n: o.n }))); c = calc(c, INV[o.k], o.n); ops = ops.slice(0, -1); M = Math.max(M, sum(xside(ops, q.x, 1))); }
    return WID / M;
  }
  function paint(q, v) {
    var g = document.getElementById('eqs'); if (!g) return;
    var u = unit(q), o = v.mode ? q.ops[v.i] : null, good = v.mode && v.i === q.ops.length - 1, p = v.p, three = p && (p.k === '−' || p.k === '÷') && (good || !v.mode), n = v.done ? { l: [{ v: q.x, t: q.x, c: 'eq-b1' }] } : nside(q.c, p), l = v.done ? { l: [{ v: q.x, t: q.x, c: 'eq-a' }] } : xside(v.ops, q.x, u), ne = Math.abs(v.a - v.b) > 1e-6, hush = v.mode === 'up';
    var A = Math.max(0, v.a) * u, B = Math.max(0, v.b) * u, w = Math.min(WID, ne ? Math.max(A, B) : A), m = three ? (MID + H + LOW) / 2 : (TOP + H + LOW) / 2, t = v.done ? 'x = ' + q.x : ne ? 'ยาวไม่เท่ากัน' : 'ยาวเท่ากัน', z = v.done ? 27 : three ? 18 : 20, tw = (v.done ? wide(t) : ne ? 6.2 : 5) * z + 16, inn = w > tw + 60, c = X0 + w / 2;
    function edge(x, y) { return x > X0 + WID + 2 ? '' : '<path class="eq-ed" d="M' + x.toFixed(1) + ' ' + (y - 3) + 'V' + (LOW + H + 3) + '"/>'; }
    var N = three ? bar({ l: [{ v: q.c, t: q.c, c: 'eq-b1' }] }, u, TOP, q.c) + bar(n, u, MID, q.c + ' ' + p.k + ' ' + p.n) : bar(n, u, TOP, v.done ? q.x : q.c + (p ? ' ' + p.k + ' ' + p.n : ''));
    var s = edge(X0 - 2, TOP) + edge(X0 + A + (ne ? 0 : .5), three ? MID : TOP) + (ne ? edge(X0 + B, TOP) : '') + N + bar(l, u, LOW, v.done ? q.x : text(v.ops)); // เส้นอยู่หลังแท่ง ไม่ทับตัวเลข
    if (!hush) s += '<path class="eq-ar" d="' + (inn ? 'M' + (X0 + 6) + ' ' + m + 'H' + (c - tw / 2).toFixed(1) + 'M' + (c + tw / 2).toFixed(1) + ' ' + m + 'H' + (X0 + w - 6).toFixed(1) : 'M' + (X0 + Math.min(4, w / 4)) + ' ' + m + 'H' + (X0 + w - Math.min(4, w / 4)).toFixed(1)) +
      (w < 26 ? '' : 'M' + (X0 + 10) + ' ' + (m - 5) + 'l-6 5l6 5M' + (X0 + w - 10).toFixed(1) + ' ' + (m - 5) + 'l6 5l-6 5') + '"/>' + (inn ? put(c, m + z * .35, t, 'eq-say', z) : put(X0 + w + 12, m + z * .35, t, 'eq-say', z, 'start'));
    SHOW = null;
    if (o && good && low(o)) { // ชิ้นที่กำลังย้าย เคลื่อนตามนิ้ว
      var bw = Math.max(12, o.n * u), rest = o.k === '+' ? run(q.ops.slice(0, -1), q.x) * u : q.c * u, over = v.mode === 'over', cut = o.k === '−' ? !over : over, tag = (over ? INV[o.k] : o.k) + ' ' + o.n, zz = size(tag, bw - 6) || 18;
      SHOW = { bx: X0 + rest + bw / 2, by: LOW + H / 2, tx: X0 + (o.k === '+' ? q.c * u - bw / 2 : q.c * u + bw / 2), ty: (o.k === '+' ? MID : TOP) + H / 2 };
      s += '<g id="eqmv" class="eqt-mv"><rect x="' + (X0 + rest).toFixed(1) + '" y="' + LOW + '" width="' + bw.toFixed(1) + '" height="' + H + '" rx="6" class="' + (cut ? 'eq-cut eq-fill' : over ? 'eq-g1' : 'eq-b1') + '"/>' + (zz * wide(tag) < bw ? put(SHOW.bx, LOW + H / 2 + zz * .35, tag, cut ? 'eq-nm' : 'eq-on-b', zz) : '') + '</g>';
    }
    g.innerHTML = s; g.setAttribute('aria-label', 'แท่งฝั่งตัวเลขกับฝั่ง x ' + (ne ? 'ยาวไม่เท่ากัน' : 'ยาวเท่ากัน')); g.classList.toggle('eq-ne', ne && !hush);
  }
  function bars() { return '<section class="u-card eq-card"><svg id="eqs" viewBox="0 0 440 244" role="img"></svg></section>'; }

  /* ---------- ย้ายข้าง ---------- */
  var FROM = { '+': 'จากบวก ย้ายไปเป็นลบ', '−': 'จากลบ ย้ายไปเป็นบวก', '×': 'จากคูณ ย้ายไปเป็นหาร', '÷': 'จากหาร ย้ายไปเป็นคูณ' };
  function order(ops, i, toy) { // ย้ายผิดลำดับ
    var o = ops[i], f = last(ops); if (toy) return 'ย้าย ' + f.k + ' ' + f.n + ' ก่อนนะ เพราะ ' + f.n + ' ' + toy + 'นี้อยู่นอกกล่อง';
    var t = (low(o) ? o.k + ' ' : '') + o.n;
    if (!low(o)) return 'สองแท่งยาวไม่เท่ากัน ย้าย ' + f.k + ' ' + f.n + ' ก่อนนะ เพราะ ' + o.n + (o.k === '×' ? ' คูณ x ตัวเดียว' : ' หาร x ตัวเดียว') + ' ไม่ได้' + (o.k === '×' ? 'คูณ ' : 'หาร ') + f.n;
    return 'สองแท่งยาวไม่เท่ากัน ย้าย ' + f.n + ' ก่อนนะ เพราะ ' + t + (f.w === 'frac' ? ' ยังอยู่บนเส้นเศษส่วน' : ' ยังอยู่ในวงเล็บ');
  }
  function moved(q) { // เพิ่งย้ายอะไร
    var p = q.pend, k = INV[p.k];
    return FROM[k] + ' ' + (q.pic === 'bar' ? k + ' ' + p.n + ' กลายเป็น ' + p.k + ' ' + p.n : q.first.ops.length - q.ops.length > 1 ? q.tale.then2 : q.tale.then);
  }
  function drop(i, R) {
    var q = R.q, o = q.ops[i]; if (!o || q.pend || R.lock) return;
    if (i !== q.ops.length - 1) { q.bad = i; return R.wrong(order(q.ops, i, q.tale && q.tale.unit)); }
    q.bad = null; q.log.push(line(q, q.ops, q.c)); q.ops = q.ops.slice(0, -1); q.pend = { k: INV[o.k], n: o.n }; q.anim = true;
    q.log.push(line(q, q.ops, q.c + ' ' + q.pend.k + ' ' + o.n));
    R.step(q.pic === 'bar' ? moved(q) : ''); // ภาพของนับได้: คำอธิบายอยู่กับภาพ (ข้อ 3) และอ่านออกเสียงจาก tell
  }
  function drag(app, R) {
    var q = R.q, toy = q.pic !== 'bar', v = document.getElementById(toy ? 'eqt' : 'eqs'), mv = null;
    function show(mode, i) { if (!toy) { paint(q, look(q, mode, i)); mv = SHOW; return; } var c = window.EqToys.scene(q, q.pic, { mode: mode, i: i }); window.EqToys.fill(v, c.html); mv = c.mv; }
    window.EqToys.pull(app, { svg: v, pic: toy, eq: toy ? window.EqToys.size(q).eq : 0,
      can: function (i) { return !R.lock && !q.pend && !!q.ops[i]; }, dir: function () { return q.right ? -1 : 1; },
      text: function (i, over) { var o = q.ops[i]; return (over ? INV[o.k] : o.k) + ' ' + o.n; },
      start: function (i) { q.bad = null; show('up', i); }, turn: function (i, over) { show(over ? 'over' : 'up', i); }, mv: function () { return mv; },
      path: toy ? null : function (P, m) { var t = Math.max(0, Math.min(1, P / 1.5)); return [t * (m.tx - m.bx), t * (m.ty - m.by)]; },
      drop: function (i) { drop(i, R); }, back: function () { show('', 0); }, tap: function () { hint(R); } });
  }
  function hint(R) { if (!R.q.pend && R.q.bad == null) { R.msg = 'แตะค้างไว้ แล้วลากข้าม = ไปอีกฝั่ง'; R.yes = false; R.draw(); } }

  /* ---------- ภาพของนับได้ พร้อมคำอธิบายทีละขั้น ---------- */
  function toys(q, R) {
    var E = window.EqToys, st = q.pic, un = (q.tale && q.tale.unit) || '', p = q.pend, c = q.was ? q.was.c : q.c, a = E.whole(q, st, c), b = E.scene(q, st, { mode: '', done: R.lock, anim: q.anim }), t = q.tale || {};
    var cap = R.lock ? [3, 'x = ' + q.x + ' ' + (t.end || '')] : p ? [3, moved(q)] : [2, q.ops.length < q.first.ops.length ? t.next || '' : t.see || ''];
    q.anim = false;
    return '<section class="u-card eq-toys eq-' + st + '"><p class="eq-cap"><b>1</b><span>ทั้งสองข้างมี ' + c + ' ' + un + 'เท่ากัน</span></p>' + E.svg('eqw', a.g, a.html, 'ทั้งสองข้างมี ' + c + ' เท่ากัน') +
      '<p class="eq-cap"><b>' + cap[0] + '</b><span>' + cap[1] + '</span></p>' + E.svg('eqt', b.g, b.html, text(q.ops) + ' = ' + q.c) + '</section>';
  }

  /* ---------- วิธีเขียนแบบอื่นที่แปลว่าเหมือนกัน ---------- */
  function same(q, R) {
    if (q.pic !== 'bar' || R.S.i >= R.L.same || q.ops.length < q.first.ops.length) return '';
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
    intro: window.EqLesson, // บทสอนก่อนเลือกระดับ (eqlesson.js)
    bad: function (q, R) {
      var v = q.x, i, t = q.pic !== 'bar'; if (!KIND[R.L.kind] || R.L.max > 120) return 'kind ผิด หรือ max เกิน 120 (ชิ้นในภาพแท่งจะแคบเกินไป)';
      if (t && !((R.cfg.story || {})[q.pic] && q.tale)) return 'ไม่มีเรื่องเล่า story.' + q.pic + ' ของ ' + text(q.ops);
      if (t && /\{|undefined/.test(Object.keys(q.tale).map(function (k) { return q.tale[k]; }).join(' '))) return 'story.' + q.pic + ' ใช้ได้แค่ {c} {n} {m} {x}';
      if (t && (Math.max(q.x, q.c) > 20 || q.ops.some(function (o) { return o.n > (low(o) ? 10 : 5); }))) return 'ภาพของนับได้ใช้กับเลขไม่เกิน 20 บวกลบไม่เกิน 10 คูณหารไม่เกิน 5';
      for (i = 0; i < q.ops.length; i++) { v = calc(v, q.ops[i].k, q.ops[i].n); if (v % 1 || v < 1 || !low(q.ops[i]) && q.ops[i].n < 2) return 'คำตอบระหว่างทางไม่ใช่จำนวนเต็มบวก ' + q.key; }
      for (i = q.ops.length; i--;) v = calc(v, INV[q.ops[i].k], q.ops[i].n);
      return v === q.x && run(q.ops, q.x) === q.c ? '' : 'ย้ายข้างแล้วไม่ได้ x ' + q.key;
    },
    ask: function (q, R) { return q.pend && !R.lock ? '<b>' + q.c + ' ' + q.pend.k + ' ' + q.pend.n + '</b> ได้เท่าไร' : q.tale ? '<span class="eq-tale">' + q.tale.ask + '</span>' : '<span class="eq-q">หาค่า x จาก ' + line(q, q.first.ops, q.first.c) + '</span>'; },
    tell: function (q, R) { return q.tale && !q.pend ? [q.ops.length < q.first.ops.length ? q.tale.next : q.tale.ask].concat(R.S.i ? [] : 'ลากตัวเลขข้ามเครื่องหมายเท่ากับ') : q.tale ? [moved(q), q.c + ' ' + q.pend.k + ' ' + q.pend.n + ' ได้เท่าไร'] : [q.pend ? q.c + ' ' + q.pend.k + ' ' + q.pend.n + ' ได้เท่าไร' : side(q, voice(q.ops), String(q.c), ' เท่ากับ ') + ' ลากตัวเลขข้ามเครื่องหมายเท่ากับ']; },
    view: function (q, R) {
      var calcing = q.pend && !R.lock, toy = q.pic !== 'bar', tile = q.pend || R.lock ? null : function (i, m) { return '<button type="button" class="eq-m" data-ra="m' + i + '" aria-label="ย้าย ' + q.ops[i].k + ' ' + q.ops[i].n + '">' + m + '</button>'; };
      var a = '<span class="eq-t eq-s">' + html(q.ops, tile) + '</span>', b = '<span class="eq-t eq-s"><span>' + q.c + '</span>' + (calcing ? '<span class="eq-in' + (q.pend.k === '−' || q.pend.k === '÷' ? ' eq-mi' : '') + '">' + q.pend.k + ' ' + q.pend.n + '</span>' : R.lock ? '' : '<span class="eq-slot" data-t="วางตรงนี้">วางตรงนี้</span>') + '</span>';
      var ans = calcing ? '<section class="rg-ans"><output class="rg-num">' + (R.num || '&nbsp;') + '</output>' + R.pad() + '</section>' : '', more = ans || same(q, R) + (q.log.length && !toy ? log(q.log) : '');
      var bar = '<div class="eq-bar' + (R.lock ? ' eq-win' : '') + '">' + side(q, a, b, '<b class="eq-e">=</b>') + '</div>';
      return toy ? bar + toys(q, R) + ans.replace('rg-ans', 'rg-ans eq-row') : bar + '<div class="rg-two' + (more ? '' : ' eq-one') + '">' + bars() + (calcing ? more : more && '<div class="eq-r">' + more + '</div>') + '</div>';
    },
    tip: function (q) { return q.pend ? '' : q.pic !== 'bar' && q.ops.length < 2 ? 'จับ ' + last(q.ops).k + ' ' + last(q.ops).n + ' หรือจับในภาพ แล้วลากข้าม = ไปอีกฝั่ง' : q.ops.length > 1 ? low(last(q.ops)) ? 'ลากข้าม = ทีละตัว ย้ายบวกลบก่อน แล้วค่อยย้ายคูณหาร' : 'ลากตัวเลขข้าม = ทีละตัว ตัวที่อยู่ไกล x ย้ายก่อน' : 'จับตัวเลขที่อยู่กับ x แล้วลากข้าม = ไปอีกฝั่ง'; },
    btn: function (q, R) { return q.pend && !R.lock ? 'ตรวจคำตอบ' : ''; },
    bind: function (app, R) {
      var ok = R.q.pend && !R.lock && R.q.pic !== 'bar' && app.querySelector('[data-rg="ok"],[data-el="ok"]'); if (ok) ok.scrollIntoView({ block: 'nearest' }); // จอเตี้ย: ให้เห็นปุ่มตรวจคำตอบเสมอ
      var q = R.q; if (q.pic === 'bar') paint(q, q.bad == null ? look(q, '', 0, R.lock) : look(q, 'over', q.bad)); drag(app, R);
    },
    act: function (a, R, c, e) { // แป้นพิมพ์ (Enter) ย้ายได้เลย แตะเฉย ๆ บอกให้ลาก
      if (!e.detail) return drop(Number(a.slice(1)), R);
      hint(R);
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
      q.was = q.ops.length ? null : { k: p.k, n: p.n, c: q.c }; q.c = v; q.pend = null;
      if (q.ops.length) return R.step('ถูกต้อง ' + t + ' = ' + v + (open ? ' วงเล็บเปิดออกแล้ว' : ''));
      q.log.push(line(q, [], v));
      R.right('x = ' + v + ' ลองใส่ ' + v + ' แทน x จะได้ ' + text(q.first.ops).replace(/^(\d+)x/, '$1 × x').replace(/^(\d+)\(/, '$1 × (').replace('x', v) + ' = ' + q.first.c + ' ถูกต้อง');
    }
  });
  window.Games.equation.tools = { text: text, html: html, build: build, FROM: FROM };
})();
