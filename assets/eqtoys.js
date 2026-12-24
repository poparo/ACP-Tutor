/* ภาพของเล่นของเกมย้ายข้างสมการ ป.1–3 และบทสอน: เหรียญ (coin) ลูกเจี๊ยบ (chick) ลูกอม (candy) กับการลากย้ายข้าง
   สองข้างวางแนวนอนเสมอ มี = อยู่กลาง ของเรียงห่างเท่ากัน แถวละไม่เกิน 10 ขนาดเดียวทั้งข้อ และของที่ไม่ได้ลากไม่ขยับ
   ภาพไหนใช้ที่ไหน กับประโยคเรื่องเล่า อยู่ใน data/games/equation.json (pic, story) */
(function () {
  'use strict';
  var S = 54, GAP = 96, PAD = 16, F = "Georgia,'Times New Roman',serif";
  function f1(n) { return Math.round(n * 10) / 10; }
  function R(x, y, w, h, fill, rx, more) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + (rx || 0) + '" fill="' + fill + '"' + (more ? ' ' + more : '') + '/>'; }
  function C(x, y, r, fill, more) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + r + '" fill="' + fill + '"' + (more ? ' ' + more : '') + '/>'; }
  function P(d, fill, more) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (more ? ' ' + more : '') + '/>'; }
  function T(x, y, t, cls, z) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + (cls || '') + '"' + (z ? ' style="font-size:' + z + 'px"' : '') + '>' + t + '</text>'; }
  function star(x, y, r, fill) { var l = [], k, q; for (k = 0; k < 10; k++) { q = k % 2 ? r * .45 : r; l.push(f1(x + q * Math.sin(k * Math.PI / 5)) + ' ' + f1(y - q * Math.cos(k * Math.PI / 5))); } return P('M' + l.join('L') + 'Z', fill); }
  function grad(id, l, round) {
    return '<' + (round ? 'radialGradient id="' + id + '" cx=".35" cy=".3" r=".8"' : 'linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"') + '>' + l.map(function (c, i) { return '<stop offset="' + i / (l.length - 1) + '" stop-color="' + c + '"/>'; }).join('') + '</' + (round ? 'radial' : 'linear') + 'Gradient>';
  }
  function exx(x, y, z, dark) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" style="font:italic 700 ' + z + 'px ' + F + ';fill:' + (dark ? '#FFB27A' : '#A4460B') + '">x</text>'; } // x สีส้มทุกภาพ เหมือนในสมการ

  /* ---------- ของแต่ละแบบ: thing ชิ้นที่นับ (จุดกลาง 0,0) · box กล่องที่บังจำนวน x · who กลุ่มที่ได้ส่วนแบ่ง · tray กล่องล้อมของ ---------- */
  var KIT = {
    coin: {
      defs: grad('eq-gold', ['#FFE27A', '#F9B31E']) + grad('eq-gift', ['#A06BF0', '#7440CF']),
      thing: C(0, 3, 21, '#C27A0E') + C(0, 0, 21, 'url(#eq-gold)', 'stroke="#D98E12" stroke-width="2"') + C(0, 0, 15.5, 'none', 'stroke="#E39A17" stroke-width="2"') + star(0, 0, 10, '#FFF6CF') + P('M-15 -9a18 18 0 0 1 10 -9', '', 'stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"'),
      box: function (x, y, w, h) {
        var a = w > 150 ? 30 : 12, c = w > 150 ? x + w / 2 + 22 : x + w * .64, r = Math.min(24, w * .23);
        return R(x, y + 5, w, h, '#5A2FA8', 12) + R(x, y, w, h, 'url(#eq-gift)', 12) + R(x + a, y, 18, h, '#FFD25A') + R(x - 5, y - 12, w + 10, 22, '#B78AF8', 8) + R(x + a, y - 12, 18, 22, '#FFE08A') +
          P('M' + (x + a + 9) + ' ' + (y - 12) + 'q-26 -26 -26 -4q7 8 26 4q26 -26 26 -4q-7 8 -26 4', '#FFD25A', 'stroke="#E3A92A" stroke-width="2"') + C(c, y + h / 2 + 4, r, '#fff') + exx(c, y + h / 2 + 4 + r * .42, f1(r * 1.6));
      },
      who: function () { return R(-23, -17, 46, 38, '#1F64AD', 9) + R(-23, -21, 46, 37, '#4FA9EE', 9) + R(-17, -15, 34, 25, '#DDF0FF', 6); },
      tray: ['#DDF0FF', '#2F86DB'], each: 'ถาดละ', plain: true // ไม่มีหน้าคนหรือรังบนกลุ่ม
    },
    chick: {
      defs: grad('eq-chick', ['#FFF0A0', '#FFD23B', '#F2B01E'], true) + grad('eq-house', ['#F28B6B', '#D85F43']),
      thing: P('M-9 17v7M9 17v7', '', 'stroke="#F08A24" stroke-width="3.5" stroke-linecap="round"') + P('M-4 -19q2 -8 5 -7q-2 3 1 7', '#F2B01E') + C(0, 0, 20, 'url(#eq-chick)', 'stroke="#D99A14" stroke-width="1.5"') + C(-7, -4, 3, '#33261A') + C(7, -4, 3, '#33261A') + C(-6, -5, 1, '#fff') + C(8, -5, 1, '#fff') + P('M-4.5 2h9l-4.5 6z', '#F08A24') + C(-13, 4, 3, '#FF9E8A', 'opacity=".7"') + C(13, 4, 3, '#FF9E8A', 'opacity=".7"'),
      box: function (x, y, w, h) {
        var m = x + w / 2, d = Math.min(28, w * .26), s = '', i;
        s = P('M' + (x - 8) + ' ' + (y + 2) + 'L' + m + ' ' + (y - 42) + 'L' + (x + w + 8) + ' ' + (y + 2) + 'Z', '#8C3B2A', 'stroke="#8C3B2A" stroke-width="4" stroke-linejoin="round"') + R(x + 6, y, w - 12, h + 4, 'url(#eq-house)', 6);
        for (i = 1; i * 20 < h; i++) s += P('M' + (x + 8) + ' ' + (y + i * 20) + 'H' + (x + w - 8), '', 'stroke="#B94C33" stroke-width="2"');
        return s + P('M' + (m - d) + ' ' + (y + h + 4) + 'v-' + d + 'a' + d + ' ' + d + ' 0 0 1 ' + 2 * d + ' 0v' + d + 'z', '#4A221A') + exx(m, y + h - 3, f1(d * 1.4), true) + C(m, y - 15, 7, '#FFE9A8');
      },
      who: function () { return P('M-23 -4h46l-6 22h-34z', '#C98644', 'stroke="#8A531F" stroke-width="2"') + R(-26, -10, 52, 9, '#E0A560', 4); },
      tray: ['#FFF1DA', '#C07E36'], each: 'รังละ'
    },
    candy: {
      defs: grad('eq-candy', ['#FFB3CF', '#FF5C93', '#D9306C'], true) + grad('eq-hat', ['#4A4290', '#2A2458']),
      thing: '<g transform="scale(.84)">' + P('M-16 0l-8 -9v18zM16 0l8 -9v18z', '#FF8FB5') + C(0, 0, 17, 'url(#eq-candy)') + P('M-10 11q11 -4 13 -22M-1 16q12 -8 14 -23', '', 'stroke="#fff" stroke-width="4" opacity=".75"') + P('M-10 -7q3 -6 8 -6', '', 'stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"') + '</g>',
      box: function (x, y, w, h) {
        var m = x + w / 2, a = Math.min(26, w * .17), b = a + Math.min(12, w * .07), z = Math.min(38, w * .34);
        return P('M' + (x + a) + ' ' + (y - 6) + 'H' + (x + w - a) + 'L' + (x + w - b) + ' ' + (y + h - 8) + 'H' + (x + b) + 'Z', 'url(#eq-hat)') + R(x + b - 3, y + h - 28, w - 2 * b + 6, 13, '#E8447C') +
          '<ellipse cx="' + m + '" cy="' + (y + h - 5) + '" rx="' + (w / 2 - 2) + '" ry="10" fill="#3A3378" stroke="#8A80D8" stroke-width="1.5"/><ellipse cx="' + m + '" cy="' + (y - 6) + '" rx="' + (w / 2 - a) + '" ry="7" fill="#6E64B8"/>' + exx(m, y + h / 2 - 1, f1(z), true) +
          (w > 150 ? star(x + 34, y - 26, 9, '#FFC93C') + star(x + w - 38, y - 30, 7, '#FFC93C') : '');
      },
      who: function (i) {
        var hair = ['#5B3A21', '#2B2B3A', '#A4552A', '#3D2C52', '#7A4A1E'][i % 5], girl = i % 2;
        return (girl ? C(-19, 2, 7, hair) + C(19, 2, 7, hair) : '') + C(0, 0, 20, '#FFD9B8', 'stroke="#D9A577" stroke-width="1.5"') + P('M-20 -3a20 20 0 0 1 40 0q-' + (girl ? '12 -9 -20 -9t-20 9' : '8 -11 -22 -9t-18 9') + 'z', hair) + C(-7, 2, 2.6, '#33261A') + C(7, 2, 2.6, '#33261A') + P('M-6 9q6 6 12 0', '', 'stroke="#B4452F" stroke-width="2.4" stroke-linecap="round"') + C(-12, 7, 3, '#FF9E8A', 'opacity=".7"') + C(12, 7, 3, '#FF9E8A', 'opacity=".7"');
      },
      tray: ['#E4F7F7', '#2F9C9C'], each: 'คนละ'
    }
  };
  function defs(st) { return '<defs>' + KIT[st].defs + '<g id="eq-thing">' + KIT[st].thing + '</g></defs>'; }
  // ของหนึ่งชิ้น more = class / style เพิ่ม · eq-at วางตำแหน่ง ชั้นในไว้ขยับ
  function thing(p, cls, sty) { return '<g transform="translate(' + f1(p[0]) + ' ' + f1(p[1]) + ')"><g' + (cls ? ' class="' + cls + '"' : '') + (sty ? ' style="' + sty + '"' : '') + '><use href="#eq-thing"/></g></g>'; }
  function who(st, i, x, y, cls) { return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')"><g' + (cls ? ' class="' + cls + '"' : '') + '>' + KIT[st].who(i) + '</g></g>'; }
  function slash(p) { return P('M' + f1(p[0] - 17) + ' ' + f1(p[1] + 17) + 'l34 -34', '', 'class="eqt-x"'); }
  // กรอบรอบของที่วางอยู่แล้ว (ของไม่ขยับ) ของที่ข้ามแถวได้กรอบแถวละอัน
  function wrap(l, cls, g) {
    var rows = {}; g = g == null ? 25 : g; l.forEach(function (p) { (rows[p[1]] = rows[p[1]] || []).push(p[0]); });
    return Object.keys(rows).map(function (y) { var a = Math.min.apply(0, rows[y]), b = Math.max.apply(0, rows[y]); var h = Object.keys(rows).length > 1 ? 26 : 29; return R(a - g, y - h + 1, b - a + 2 * g, 2 * h, 'none', 14, 'class="' + cls + '"'); }).join('');
  }
  function round1(l) { // กรอบเดียวรอบ x ทั้งก้อน แม้มีหลายแถว
    var a = l.map(function (p) { return p[0]; }), b = l.map(function (p) { return p[1]; }), x = Math.min.apply(0, a) - 25, y = Math.min.apply(0, b) - 26;
    return R(x, y, Math.max.apply(0, a) + 25 - x, Math.max.apply(0, b) + 27 - y, 'none', 14, 'class="eqt-x1"');
  }
  function tray(st, x, y, w, h) { return R(x, y, w, h, KIT[st].tray[0], 14, 'stroke="' + KIT[st].tray[1] + '" stroke-width="3"'); }
  function mid(l) { var a = l.map(function (p) { return p[0]; }); return (Math.min.apply(0, a) + Math.max.apply(0, a)) / 2; }

  /* ---------- ขนาดของภาพ ---------- */
  function geo(cols, rows, top, low) {
    var W = cols * S, w = 2 * W + GAP + 2 * PAD, g = { cols: cols, rows: rows, top: top, W: W, w: w, h: top + rows * S + low, L1: PAD + W, R0: PAD + W + GAP, eq: w / 2, bot: top + rows * S };
    g.cell = function (right, n, tot) { // ตำแหน่งของ n ชิ้น แถวละ cols ชิดเครื่องหมาย =
      var r = Math.ceil(tot / cols), x = right ? g.R0 : g.L1 - Math.min(tot, cols) * S, y = top + (rows - r) * S / 2, l = [], i;
      for (i = 0; i < n; i++) l.push([x + i % cols * S + S / 2, y + Math.floor(i / cols) * S + S / 2]);
      return l;
    };
    g.sign = T(w / 2, top + rows * S / 2 + 17, '=', 'eqt-e');
    return g;
  }
  function svg(id, g, body, name) { return '<svg id="' + id + '" class="eqt" viewBox="0 0 ' + g.w + ' ' + g.h + '" role="img" aria-label="' + name + '"><g class="eqt-bd">' + body + '</g></svg>'; }
  function fill(v, body) { v.querySelector('.eqt-bd').innerHTML = body; } // วาดใหม่ระหว่างลาก

  /* ---------- โจทย์หนึ่งข้อ ---------- */
  function per(c, cols, max) { // แบ่งแล้วกลุ่มละ c ชิ้น วางแถวละกี่ชิ้น: เต็มแถวพอดีก่อน
    for (var p = Math.min(cols, c); p > 1; p--) if (c % p === 0 && c / p <= max) return p;
    return Math.min(cols, c);
  }
  function size(q) { // คิดจากโจทย์เริ่มต้น จึงเท่าเดิมทั้งข้อ
    if (q.geo) return q.geo;
    var f = q.first, o = f.ops[f.ops.length - 1], all = [f.c], x = q.x, big = 1, two = f.ops.length > 1, cols, rows, many = f.ops.some(function (p) { return p.k === '×' || p.k === '÷'; });
    f.ops.forEach(function (p) { x = p.k === '+' ? x + p.n : p.k === '−' ? x - p.n : p.k === '×' ? x * p.n : x / p.n; all.push(x); }); all.push(q.x);
    big = Math.max.apply(0, all); cols = two ? 10 : many ? Math.max(6, Math.min(10, Math.max(big, o.n * 2))) : Math.max(6, Math.min(10, Math.max(big, Math.ceil(4.4 + Math.min(o.n, 5)))));
    rows = Math.max(Math.ceil(big / cols), many ? 2 : Math.ceil(o.n / 5));
    if (many) f.ops.forEach(function (p) { var c = p.k === '×' ? q.x : q.first.c, w; if (p.k !== '×' && p.k !== '÷') return; w = Math.floor((cols - .4) / p.n); rows = Math.max(rows, Math.ceil(c / per(c, w, 3))); });
    q.geo = geo(cols, rows, many ? 66 : 54, 58);
    return q.geo;
  }
  function plates(st, g, right, n, c, o) { // c ชิ้นต่อกลุ่ม n กลุ่ม o: { from ตำแหน่งเดิมของทุกชิ้น, hide จำนวนกลุ่มแรกที่ไม่ต้องขยับ, bare ไม่มีกล่อง, dim กลุ่มอื่นจางลง = ดูกลุ่มเดียว }
    var x0 = right ? g.R0 : g.L1 - g.W, w = g.W / n, k = per(c, Math.floor((g.cols - .4) / n), g.rows), r = Math.ceil(c / k), bw = Math.min(w - 8, Math.max(k * S + 6, 62)), s = '', pos = [], i, j, m, y, cx, out = [], late = o.from ? n * c * (o.gap || 90) + 500 : 0;
    for (i = 0; i < n; i++) {
      m = x0 + w * (i + .5); y = g.top + (g.rows - r) * S / 2; pos.push([]); s = '';
      if (!o.bare) s += tray(st, m - bw / 2, y - 2, bw, r * S + 4);
      if (!o.bare && !KIT[st].plain) s += who(st, i, m, y - 26);
      for (j = 0; j < c; j++) { cx = m - Math.min(k, c - Math.floor(j / k) * k) * S / 2 + j % k * S + S / 2; pos[i].push([cx, y + Math.floor(j / k) * S + S / 2]); }
      out.push(s);
    }
    return pos.map(function (l, a) { s = out[a]; l.forEach(function (p, b) {
      var t = b * n + a, f = o.from && o.from[t]; // แจกทีละชิ้น วนไปทีละคน
      s += thing(p, f ? 'eqt-deal' : o.pop && a ? 'eqt-pop' : '', f ? '--dx:' + f1(f[0] - p[0]) + 'px;--dy:' + f1(f[1] - p[1]) + 'px;animation-delay:' + t * (o.gap || 90) + 'ms' : o.pop && a ? 'animation-delay:' + (a * 160 + b * 40) + 'ms' : '');
    }); return o.dim && a ? '<g class="eqt-dim' + (late ? ' eqt-late' : '') + '"' + (late ? ' style="animation-delay:' + late + 'ms"' : '') + '>' + s + '</g>' : s; }).join('');
  }
  function group(st, k, n, gx, y, over) { // ของที่ลากได้ gx = ขอบซ้าย → { html, w, cx, cy }
    var c = Math.min(n, 5), r = Math.ceil(n / 5), w = c * S + 8, h = r * S + 8, s = '', i, low = k === '+' || k === '−', tp = n < 3 ? 40 : 16, solid = k === '+' ? !over : k === '−' ? over : true, sign = over ? { '+': '−', '−': '+', '×': '÷', '÷': '×' }[k] : k;
    s += R(gx - tp, y - 24, w + 2 * tp, h + 84, '#fff', 10, 'opacity="0"'); // พื้นที่แตะใหญ่กว่ากล่องที่เห็น
    if (low) s += solid ? tray(st, gx, y, w, h) : R(gx, y, w, h, 'none', 14, 'class="' + (over ? 'eqt-held' : 'eqt-gone') + '"');
    for (i = 0; i < n; i++) { var p = [gx + 4 + i % 5 * S + S / 2, y + 4 + Math.floor(i / 5) * S + S / 2]; s += low ? thing(p, solid ? '' : 'eqt-ghost') : who(st, i, p[0], p[1]); }
    s += T(gx + w / 2, y + h + 42, sign + ' ' + n, over ? (sign === '−' || sign === '÷' ? 'eqt-m' : 'eqt-p') : 'eqt-n');
    return { html: s, w: w, h: h, cx: gx + w / 2, cy: y + h / 2 };
  }
  // ภาพของสมการตอนนี้ v = { mode: '' | up | over, i, done, anim } → { html, mv: { bx, by, tx, ty } }
  function scene(q, st, v) {
    var g = size(q), ops = q.ops, o = ops[ops.length - 1], aR = q.right, two = q.first.ops.length > 1, s = defs(st), mv = null, y = g.top + (g.rows * S - (g.rows > 1 ? 92 : 62)) / 2, bh = g.rows > 1 ? 92 : 62, m = ops.filter(function (p) { return p.k === '×'; })[0];
    var p = q.pend || (v.done ? q.was : null), c = q.pend ? q.c : p ? q.was.c : q.c, mode = v.mode, act = mode ? ops[v.i] : null, n0 = o && o.n;
    s += g.sign;
    // ---- ฝั่ง x ----
    var parts = [], gw = 0, low = o && (o.k === '+' || o.k === '−'), bw = 4 * S - 10, keep = q.was || q.pend, base = ops.length ? null : q.first.ops[0];
    if (v.done) { var l = g.cell(aR, q.x, q.x); s += round1(l) + l.map(function (a) { return thing(a); }).join('') + T(mid(l), g.bot + 42, '<tspan class="eqt-xx">x</tspan> = ' + q.x, 'eqt-n'); }
    else {
      if (two) bw = 2 * S - 8;
      var nb = m ? m.n : 1, cw = m && !two ? g.W / nb : bw + (nb > 1 ? 10 : 0), aw, x0; if (m && !two) bw = Math.min(4 * S - 10, cw - 14);
      gw = o && !(m && !two && o === m) ? Math.min(o.n, 5) * S + 8 : 0;
      if (!ops.length && base && !two) gw = base.k === '×' ? 0 : Math.min(base.n, 5) * S + 8; // กล่องอยู่ที่เดิมหลังของย้ายไปแล้ว
      if (two && q.first.ops[1]) gw = Math.min(q.first.ops[1].n, 5) * S + 8;
      aw = nb * cw + (gw ? 8 + gw : 0); x0 = aR ? g.R0 : g.L1 - aw;
      var wx = m ? x0 + m.n * cw / 2 : 0;
      if (m && act === m && !two) { nb = 1; x0 = aR ? g.R0 : g.L1 - bw; cw = bw; } // กล่องที่เหลือใหญ่เท่าเดิม
      if (!m && !low && !o) { cw = bw; if (base.k === '×' && !two) { cw = bw = Math.min(4 * S - 10, g.W / base.n - 14); x0 = aR ? g.R0 : g.L1 - bw; } }
      if (two && !low && (m ? act === m : !o)) { nb = 1; x0 = aR ? g.R0 : g.L1 - bw; cw = bw; } // เหลือกล่องเดียว ชิด =
      for (var i = 0; i < nb; i++) { s += KIT[st].box(x0 + i * cw + (cw - bw) / 2, y, bw, bh); if (m && !two && act !== m) parts.push([x0 + (i + .5) * cw, y - 38]); }
      if (o && low) { // กลุ่มที่บวกหรือลบอยู่
        var gy = g.top + (g.rows - Math.ceil(o.n / 5)) * S / 2 - 4, G = group(st, o.k, o.n, x0 + nb * cw + 8, gy, act === o && mode === 'over');
        if (m && act === m && two) G = group(st, o.k, o.n, x0 + m.n * cw + 8, gy, false);
        s += act === o ? '' : '<g class="eqt-grab" data-i="' + (ops.length - 1) + '">' + G.html + '</g>'; mv = act === o ? G : null;
      }
      if (o && o.k === '÷') { var D = group(st, '÷', o.n, x0 + cw + 8, g.top + g.rows * S / 2 - 31, act === o && mode === 'over'); s += act === o ? '' : '<g class="eqt-grab" data-i="' + (ops.length - 1) + '">' + D.html + '</g>'; mv = act === o ? D : mv; }
      if (m) { // × n: กลุ่ม n กลุ่มที่ได้ x เท่ากัน
        var mi = ops.indexOf(m), sign = 'eqt-n';
        if (act === m) { var M = group(st, '×', m.n, wx - (Math.min(m.n, 5) * S + 8) / 2, g.top + g.rows * S / 2 - 31, mode === 'over'); mv = M; }
        else s += '<g class="eqt-grab" data-i="' + mi + '">' + R(x0, y - 62, m.n * cw, bh + 120, '#fff', 0, 'opacity="0"') + (KIT[st].plain ? '' : parts.map(function (a, j) { return who(st, j, a[0], a[1]); }).join('')) + T(wx, g.bot + 42, '× ' + m.n, sign) + '</g>';
      }
    }
    // ---- ฝั่งตัวเลข ----
    var bR = !aR, tot = p && p.k === '+' ? c + p.n : act && act.k === '−' ? c + act.n : o && o.k === '−' ? c + o.n : c, cells = g.cell(bR, tot, tot), first, tx = (bR ? g.R0 : g.L1 - g.W) + g.W / 2, ty = g.top + g.rows * S / 2, b = '';
    function tag(l, t, cls) { var up = l[0][1] < g.bot - S && l[l.length - 1][1] < g.bot - S && g.rows > 1; return T(mid(l), up ? l[0][1] - 40 : l[l.length - 1][1] + 72, t, cls); }
    var div = act && act.k === '÷' || o && o.k === '÷', unit = p && p.k === '÷' ? c / p.n : c;
    if (p && p.k === '÷') b = plates(st, g, bR, p.n, unit, { from: v.anim ? cells : null, dim: true }) + T(tx, g.bot + 42, '÷ ' + p.n, 'eqt-m');
    else if (p && p.k === '×') b = plates(st, g, bR, p.n, c, { pop: v.anim }) + T(tx, g.bot + 42, '× ' + p.n, 'eqt-p');
    else if (div) { b = plates(st, g, bR, o.n, c, { bare: true }); b = b.replace(/^/, ''); }
    else {
      first = p && p.k === '−' ? cells.slice(0, p.n) : act && mode === 'over' && act.k === '+' && act === o ? cells.slice(0, act.n) : [];
      b += first.length ? wrap(first, 'eqt-cut') : '';
      var add = p && p.k === '+' ? cells.slice(c) : act && mode === 'over' && act.k === '−' && act === o ? cells.slice(c) : [];
      if (add.length) b += wrap(add, 'eqt-add') + (p ? tag(add, '+ ' + p.n, 'eqt-p') : '');
      cells.slice(0, p && p.k === '+' ? tot : c).forEach(function (a, j) {
        var off = p && p.k === '−' && j < p.n, nw = p && p.k === '+' && j >= c;
        if (off && v.done) return; b += thing(a, off ? 'eqt-out' + (v.anim ? ' eqt-go' : '') : nw && v.anim ? 'eqt-pop' : '', off || nw ? 'animation-delay:' + (off ? j : j - c) * 90 + 'ms' : '') + (off && st !== 'chick' ? slash(a) : '');
      });
      if (p && p.k === '−') b += tag(first, '− ' + p.n, 'eqt-m');
      if (first.length) { tx = mid(first); ty = first[0][1]; } else if (add.length) { tx = mid(add); ty = add[0][1]; } else if (act && act.k === '−') { tx = mid(cells.slice(c)); ty = cells[c][1]; }
    }
    if (div && !p) b = (function () { // ก่อนย้าย ÷ n: ฝั่งนี้คือส่วนแบ่งของกลุ่มแรก วางตรงที่จะอยู่หลังย้าย
      var x0 = bR ? g.R0 : g.L1 - g.W, w = g.W / o.n, k = per(c, Math.floor((g.cols - .4) / o.n), g.rows), r = Math.ceil(c / k), s = '', j;
      for (j = 0; j < c; j++) s += thing([x0 + w / 2 - Math.min(k, c - Math.floor(j / k) * k) * S / 2 + j % k * S + S / 2, g.top + (g.rows - r) * S / 2 + Math.floor(j / k) * S + S / 2]);
      return s + (mode ? '' : T(x0 + w / 2, g.bot + 42, KIT[st].each + ' ' + c, 'eqt-n eqt-sm'));
    })();
    s += b;
    if (mv) s += '<g id="eqmv" class="eqt-mv">' + mv.html + '</g>';
    return { html: s, g: g, mv: mv && { bx: mv.cx, by: mv.cy, tx: tx, ty: ty } };
  }
  function whole(q, st, c) { // แถวบนสุด: ทั้งสองข้างมี c เท่ากัน
    var g0 = size(q), r = Math.ceil(c / g0.cols), g = geo(g0.cols, r, 4, 4), s = defs(st) + g.sign;
    [false, true].forEach(function (d) { s += g.cell(d, c, c).map(function (a) { return thing(a); }).join(''); });
    return { html: s, g: g };
  }

  /* ---------- ลากย้ายข้าง: จับตัวเลขในสมการ หรือจับของในภาพก็ได้ อีกที่ขยับตามพร้อมกัน
     o = { tiles, svg, dir(i) 1 ไปขวา -1 ไปซ้าย, text(i, over), start(i), turn(i, over), mv() → { bx, by, tx, ty }, eq พิกัด = ในภาพ, path(i, P) → [dx, dy] (ไม่ใส่ = ตามนิ้วในแนวนอน), drop(i), back(i), tap(i) } ---------- */
  function pull(app, o) {
    var bar = app.querySelector('.eq-bar'), mark = bar && bar.querySelector('.eq-e'), slot = bar && bar.querySelector('.eq-slot'), st = null; if (!bar) return;
    function begin(v, i, el, tile) {
      if (st || v.button || !o.can(i)) return; v.preventDefault();
      var t = bar.querySelector('.eq-m[data-ra="m' + i + '"]'), b = bar.getBoundingClientRect(), r;
      st = { id: v.pointerId, up: tile && v.pointerType === 'touch' ? 52 : 0, i: i, el: el, tile: t, pic: !tile, sx: v.clientX, sy: v.clientY, over: false, go: false, d: o.dir(i) };
      if (tile) {
        st.g = document.createElement('span'); st.g.className = 'eq-m eq-fly'; st.g.textContent = o.text(i, false); st.g.setAttribute('aria-hidden', 'true'); bar.appendChild(st.g); r = t.getBoundingClientRect();
        st.g.style.left = v.clientX - b.left - st.g.offsetWidth / 2 + 'px'; st.g.style.top = r.top - b.top + (r.height - st.g.offsetHeight) / 2 - 6 + 'px';
      }
      if (t) t.classList.add('eq-off'); bar.classList.add('eq-drag'); document.body.classList.add('eq-hold');
      try { el.setPointerCapture(v.pointerId); } catch (x) { /* */ }
      ['pointermove', 'pointerup', 'pointercancel'].forEach(function (k) { document.addEventListener(k, k === 'pointermove' ? move : off); }); // ฟังทั้งหน้า ลากหลุดจากปุ่มก็ยังตามนิ้ว
      o.start(i);
    }
    function move(v) {
      if (!st || v.pointerId !== st.id) return;
      var dx = v.clientX - st.sx, dy = v.clientY - st.sy, over, m, e, P, mv, d, el;
      if (Math.abs(dx) + Math.abs(dy) > 6) st.go = true;
      if (st.pic) { m = o.svg.getScreenCTM(); e = o.eq * m.a + m.e; } else { m = mark.getBoundingClientRect(); e = m.left + m.width / 2; }
      over = st.d < 0 ? v.clientX < e - 4 : v.clientX > e + 4;
      if (st.g) st.g.style.transform = 'translate(' + dx + 'px,' + (dy - st.up) + 'px)';
      if (over !== st.over) {
        st.over = over; bar.classList.toggle('eq-over', over); bar.classList.toggle('eq-cutt', over && /[−÷]/.test(o.text(st.i, true))); if (st.g) { st.g.textContent = o.text(st.i, over); st.g.classList.toggle('eq-new', over); }
        if (slot) slot.textContent = over ? o.text(st.i, true) : slot.getAttribute('data-t'); o.turn(st.i, over);
      }
      mv = o.mv(); el = document.getElementById('eqmv'); if (!mv || !el) return;
      if (st.pic) d = [dx / m.a, dy / m.d];
      else { P = e === st.sx ? 0 : (v.clientX - st.sx) / (e - st.sx); d = o.path ? o.path(P, mv) : [P <= 1 ? Math.max(-.3, P) * (o.eq - mv.bx) : o.eq - mv.bx + Math.min(P - 1, 1) * (mv.tx - o.eq), P <= 1 ? -16 * Math.min(1, Math.abs(P) * 4) : -16 + Math.min(P - 1, 1) * (mv.ty - mv.by)]; }
      el.setAttribute('transform', 'translate(' + f1(d[0]) + ' ' + f1(d[1]) + ')');
    }
    function off(v) {
      if (!st || v.pointerId !== st.id) return;
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', off); document.removeEventListener('pointercancel', off);
      var s = st, ok = s.over && v.type === 'pointerup'; st = null; if (s.g) s.g.remove(); if (s.tile) s.tile.classList.remove('eq-off');
      bar.classList.remove('eq-drag', 'eq-over', 'eq-cutt'); document.body.classList.remove('eq-hold'); if (slot) slot.textContent = slot.getAttribute('data-t');
      if (ok) return o.drop(s.i);
      o.back(s.i); if (!s.go && s.pic && o.tap) o.tap(s.i);
    }
    bar.querySelectorAll('.eq-m').forEach(function (e) { e.addEventListener('pointerdown', function (v) { begin(v, Number(e.getAttribute('data-ra').slice(1)), e, true); }); });
    if (o.svg && o.pic !== false) {
      // แผ่นใสรับนิ้วทับบนของที่ลากได้ ไม่ถูกวาดใหม่ระหว่างลาก: ถ้าชิ้นที่นิ้วแตะหายไปจากหน้า จอสัมผัสจะยกเลิกการลากทันที
      o.svg.querySelectorAll('[data-i]').forEach(function (e) {
        var b = e.getBBox(), r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'), k; for (k in { x: 1, y: 1, width: 1, height: 1 }) r.setAttribute(k, b[k]);
        r.setAttribute('class', 'eqt-hit'); r.setAttribute('data-i', e.getAttribute('data-i')); o.svg.appendChild(r);
      });
      o.svg.addEventListener('pointerdown', function (v) { var g = v.target.closest && v.target.closest('.eqt-hit'); if (g) begin(v, Number(g.getAttribute('data-i')), o.svg, false); });
      o.svg.addEventListener('touchstart', function (v) { if ((st || v.target.closest && v.target.closest('.eqt-hit')) && v.cancelable) v.preventDefault(); }, { passive: false }); // จับของ = ไม่เลื่อนหน้าจอ
      o.svg.addEventListener('touchmove', function (v) { if (st && v.cancelable) v.preventDefault(); }, { passive: false });
    }
  }

  window.EqToys = { S: S, KIT: KIT, geo: geo, size: size, svg: svg, fill: fill, defs: defs, thing: thing, wrap: wrap, tray: tray, who: who, slash: slash, group: group, plates: plates, scene: scene, whole: whole, pull: pull, T: T, R: R, mid: mid };
})();
