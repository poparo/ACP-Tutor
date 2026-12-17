/* รูปวาดชุดที่ 3 สำหรับนิทานภาพวิชาคณิต (ไทย + EP) ใช้กับฟิลด์ "fig" ของแต่ละหน้า
   หารยาวทีละขั้น (เห็นตำแหน่งหลัก) • บวก/ลบตั้งหลัก • เศษส่วน (พิซซ่า ช็อกโกแลต เส้นจำนวน) • แบบรูป • เส้นเวลา
   ชื่อที่ใช้ได้ (ดู FIGFN ท้ายไฟล์):
   ldiv-96-4-2   หารยาว 96 ÷ 4 แสดงถึงขั้นที่ 2 (0 = ตั้งโจทย์, ขั้นสุดท้าย = คำตอบ)
   cadd-525-128-2 / csub-342-45-2  บวก/ลบตั้งหลัก ทำไปแล้ว 2 หลัก
   share-12-3    ของ 12 ชิ้น แบ่งใส่ 3 จาน • rem-14-3 แบ่งแล้วมีเศษ • arr-3-4 แถวลูกปัด 3 × 4
   choc-2-4-3    ช็อกโกแลต 2 แถว 4 ช่อง ระบาย 3 ช่อง • nline-8-3 เส้นจำนวน 0 ถึง 1 • fparts-3-8 ตัวเศษ/ตัวส่วน
   equalcut      แบ่งเท่ากัน ✓ ไม่เท่ากัน ✗ • unitpies-2,4,8 พิซซ่าแบ่ง 2, 4, 8 คน
   pat-T,T,S,T,T,S,T,?  แบบรูป (T ▲ S ■ C ● ?) • npat-15,20,25,30,?  แบบรูปตัวเลข
   tline-1720-1805  เส้นเวลา กระโดดไปชั่วโมงเต็มก่อน แล้วนับต่อ
   chain-85 + 65 = 150|150 − 98 = 52  โจทย์ 2 ขั้น */
(function () {
  var INK = '#212529', BLUE = '#4C6EF5', ORANGE = '#F08C00', RED = '#E03131', GREEN = '#2F9E44', GREY = '#ADB5BD';
  var C1 = '#FFA94D', C2 = '#74C0FC';
  var PV = { 'ร้อย': '#FFF0F6', 'สิบ': '#E7F5FF', 'หน่วย': '#EBFBEE' };
  var PVC = { 'ร้อย': '#C2255C', 'สิบ': '#1971C2', 'หน่วย': '#2B8A3E' };
  var EN = { 'ร้อย': 'hundreds', 'สิบ': 'tens', 'หน่วย': 'ones' };

  function svg(w, h, body, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + (label || '') + '" xmlns="http://www.w3.org/2000/svg" font-family="inherit">' + body + '</svg>';
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 18) + '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || INK) + '"' + (o.bold ? ' font-weight="700"' : '') + '>' + s + '</text>';
  }
  function rect(x, y, w, h, fill, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (o.rx ? ' rx="' + o.rx + '"' : '') + ' fill="' + fill + '"' + (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 2) + '"' : '') + (o.dash ? ' stroke-dasharray="6 5"' : '') + '/>';
  }
  function line(x1, y1, x2, y2, col, w) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (col || INK) + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round"/>'; }
  function placeNames(n) { return ['ร้อย', 'สิบ', 'หน่วย'].slice(3 - n); }

  /* ---------- หารยาวทีละขั้น ---------- */
  function ldivSteps(x, d) {
    var dg = String(x).split('').map(Number), n = dg.length, pos = 0, cur = dg[0], out = [];
    while (cur < d && pos < n - 1) { pos++; cur = cur * 10 + dg[pos]; }
    for (;;) {
      var q = Math.floor(cur / d), prod = q * d, rem = cur - prod;
      out.push({ pos: pos, cur: cur, q: q, prod: prod, rem: rem });
      if (pos >= n - 1) break;
      pos++; cur = rem * 10 + dg[pos];
    }
    return out;
  }
  function ldiv(x, d, stage, en) {
    var dg = String(x).split(''), n = dg.length, st = ldivSteps(x, d), cw = 46, x0 = 150, top = 64, rh = 44;
    var names = placeNames(n), total = st.length * 2, k = Math.min(stage, total), b = '';
    var h = top + 44 + st.length * rh * 2 + 70;
    // แถบสีตำแหน่งหลัก
    names.forEach(function (nm, i) {
      b += rect(x0 + i * cw, 8, cw, h - 70, PV[nm]) + txt(x0 + i * cw + cw / 2, 28, en ? EN[nm] : nm, { size: en ? 12 : 14, bold: true, fill: PVC[nm] });
    });
    // ตัวหาร และตัวตั้ง
    b += txt(x0 - 22, top + 74, d, { size: 30, bold: true, fill: BLUE });
    b += '<path d="M' + (x0 - 4) + ',' + (top + 44) + ' Q' + (x0 + 8) + ',' + (top + 64) + ' ' + (x0 - 4) + ',' + (top + 84) + '" fill="none" stroke="' + INK + '" stroke-width="3"/>';
    b += line(x0 - 4, top + 44, x0 + n * cw + 6, top + 44, INK, 3);
    dg.forEach(function (c, i) { b += txt(x0 + i * cw + cw / 2, top + 76, c, { size: 30, bold: true }); });
    if (k === 0) {
      b += txt(x0 - 22, top + 112, en ? 'divisor' : 'ตัวหาร', { size: 14, fill: BLUE });
      b += txt(x0 + n * cw / 2, h - 40, en ? 'dividend' : 'ตัวตั้ง', { size: 15, fill: INK });
    }
    var y = top + 76;
    for (var i = 0; i < st.length; i++) {
      var s = st[i], qDone = k >= i * 2 + 1, downDone = k >= i * 2 + 2 && i < st.length - 1, isNow = k === i * 2 + 1;
      if (!qDone) break;
      var col = isNow ? ORANGE : INK, cx = x0 + s.pos * cw + cw / 2, pl = String(s.prod).length, rl = String(s.rem).length;
      // ผลหารด้านบน ตรงหลัก
      b += txt(cx, top + 32, s.q, { size: 30, bold: true, fill: isNow ? ORANGE : RED });
      // คูณ แล้ว ลบ
      var py = y + rh;
      String(s.prod).split('').forEach(function (c, j) { b += txt(x0 + (s.pos - pl + 1 + j) * cw + cw / 2, py, c, { size: 26, bold: true, fill: col }); });
      b += txt(x0 + (s.pos - pl + 1) * cw - 8, py - 6, '−', { size: 22, fill: col });
      b += line(x0 + (s.pos - pl + 1) * cw + 4, py + 10, x0 + (s.pos + 1) * cw - 4, py + 10, col, 2.5);
      var ry = py + rh;
      String(s.rem).split('').forEach(function (c, j) { b += txt(x0 + (s.pos - rl + 1 + j) * cw + cw / 2, ry, c, { size: 26, bold: true, fill: col }); });
      if (isNow) b += txt(x0 + n * cw + 18, py - 4, s.q + ' × ' + d + ' = ' + s.prod, { size: 16, anchor: 'start', fill: ORANGE, bold: true }) +
        txt(x0 + n * cw + 18, ry - 4, s.cur + ' − ' + s.prod + ' = ' + s.rem, { size: 16, anchor: 'start', fill: ORANGE, bold: true });
      if (downDone) {
        var nx = x0 + (s.pos + 1) * cw + cw / 2, isDown = k === i * 2 + 2;
        b += txt(nx, ry, dg[s.pos + 1], { size: 26, bold: true, fill: isDown ? ORANGE : INK });
        b += '<path d="M' + (nx + 14) + ',' + (top + 84) + ' L' + (nx + 14) + ',' + (ry - 20) + '" stroke="' + (isDown ? ORANGE : GREY) + '" stroke-width="2.5" stroke-dasharray="5 4" fill="none"/>' +
          '<path d="M' + (nx + 9) + ',' + (ry - 26) + ' L' + (nx + 14) + ',' + (ry - 18) + ' L' + (nx + 19) + ',' + (ry - 26) + '" stroke="' + (isDown ? ORANGE : GREY) + '" stroke-width="2.5" fill="none"/>';
        if (isDown) b += txt(x0 + n * cw + 18, ry - 4, en ? 'bring down ' + dg[s.pos + 1] + ' → ' + (s.rem * 10 + +dg[s.pos + 1]) : 'ดึง ' + dg[s.pos + 1] + ' ลงมา เป็น ' + (s.rem * 10 + +dg[s.pos + 1]), { size: 16, anchor: 'start', fill: ORANGE, bold: true });
      }
      y = ry;
    }
    if (k >= total - 1) {
      var qs = st.map(function (s) { return s.q; }).join('').replace(/^0+(?=\d)/, ''), r = st[st.length - 1].rem;
      b += txt(20, h - 16, (en ? 'Answer: ' : 'ตอบ ') + x + ' ÷ ' + d + ' = ' + qs + (r ? (en ? ' remainder ' : ' เศษ ') + r : ''), { size: 20, anchor: 'start', bold: true, fill: GREEN });
    }
    return svg(Math.max(420, x0 + n * cw + 200), h, b, 'หารยาว ' + x + ' หาร ' + d);
  }

  /* ---------- บวก/ลบ ตั้งหลัก ---------- */
  function column(a, bnum, op, done, en) {
    var n = Math.max(String(a).length, String(bnum).length, String(op === '+' ? a + bnum : a - bnum).length), names = placeNames(Math.min(3, n)), cw = 54, x0 = 70, b = '';
    var A = String(a).padStart(n, ' ').split(''), B = String(bnum).padStart(n, ' ').split(''), R = String(op === '+' ? a + bnum : a - bnum).padStart(n, ' ').split('');
    names.forEach(function (nm, i) { b += rect(x0 + i * cw, 8, cw, 236, PV[nm]) + txt(x0 + i * cw + cw / 2, 28, en ? EN[nm] : nm, { size: en ? 12 : 14, bold: true, fill: PVC[nm] }); });
    // ทด / ยืม
    var marks = {}, top = A.map(function (c) { return c === ' ' ? 0 : +c; }), bot = B.map(function (c) { return c === ' ' ? 0 : +c; });
    var carry = 0, cols = [];
    for (var i = n - 1; i >= 0; i--) {
      if (op === '+') { var s = top[i] + bot[i] + carry; cols.push(i); if (s >= 10 && i > 0) marks[i - 1] = '1'; carry = s >= 10 ? 1 : 0; }
      else { cols.push(i); if (top[i] < bot[i]) { top[i] += 10; top[i - 1] -= 1; marks[i] = { borrow: true, now: top[i] }; marks[i - 1] = marks[i - 1] && marks[i - 1].borrow ? marks[i - 1] : { less: top[i - 1] }; if (marks[i - 1].borrow) marks[i - 1].now = top[i - 1]; } }
    }
    var doneCols = cols.slice(0, done);
    for (i = 0; i < n; i++) {
      var cx = x0 + i * cw + cw / 2, act = doneCols.indexOf(i) >= 0, now = cols[done - 1] === i;
      b += txt(cx, 104, A[i] === ' ' ? '' : A[i], { size: 30, bold: true });
      b += txt(cx, 150, B[i] === ' ' ? '' : B[i], { size: 30, bold: true });
      if (act) b += txt(cx, 210, R[i] === ' ' ? '' : R[i], { size: 30, bold: true, fill: now ? ORANGE : GREEN });
      var m = marks[i];
      if (op === '+' && m && doneCols.indexOf(i + 1) >= 0) b += txt(cx, 66, '1', { size: 18, bold: true, fill: RED });
      if (op === '−' && m && (doneCols.indexOf(i) >= 0 || doneCols.indexOf(i + 1) >= 0)) {
        if (m.borrow || m.less !== undefined) b += line(cx - 12, 98, cx + 12, 84, RED, 2.5);
        b += txt(cx + 2, 66, m.borrow ? m.now : m.less, { size: 18, bold: true, fill: RED });
      }
    }
    b += txt(x0 - 26, 150, op, { size: 30, bold: true }) + line(x0, 168, x0 + n * cw, 168, INK, 3) + line(x0, 222, x0 + n * cw, 222, INK, 3);
    return svg(x0 + n * cw + 40, 250, b, a + ' ' + op + ' ' + bnum);
  }

  /* ---------- การหาร: แบ่งของ ---------- */
  function cookie(x, y, col) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + (col || '#C08552') + '" stroke="#8B5E34" stroke-width="2"/><circle cx="' + (x - 3) + '" cy="' + (y - 3) + '" r="2" fill="#5C3A1E"/><circle cx="' + (x + 4) + '" cy="' + (y + 3) + '" r="2" fill="#5C3A1E"/>'; }
  function plates(n, each, extra) {
    var cols = Math.min(n, 4), pw = 110, w = cols * pw + 20 + (extra ? 120 : 0), rows = Math.ceil(n / cols), b = '';
    for (var g = 0; g < n; g++) {
      var gx = 15 + (g % cols) * pw, gy = 10 + Math.floor(g / cols) * 100;
      b += '<ellipse cx="' + (gx + 48) + '" cy="' + (gy + 44) + '" rx="48" ry="38" fill="#F1F3F5" stroke="' + INK + '" stroke-width="2"/>';
      for (var i = 0; i < each; i++) b += cookie(gx + 26 + (i % 3) * 22, gy + 26 + Math.floor(i / 3) * 22);
    }
    if (extra) {
      var ex = cols * pw + 30;
      b += rect(ex, 14, 100, 76, '#FFF5F5', { rx: 10, stroke: RED, dash: true });
      for (i = 0; i < extra; i++) b += cookie(ex + 24 + (i % 3) * 26, 40 + Math.floor(i / 3) * 24);
      b += txt(ex + 50, 110, 'เศษ ' + extra, { size: 16, bold: true, fill: RED });
    }
    return svg(w, rows * 100 + (extra ? 20 : 4), b, n + ' จาน จานละ ' + each + (extra ? ' เศษ ' + extra : ''));
  }
  function arr(r, c) {
    var b = '', s = 34;
    for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) b += '<circle cx="' + (40 + j * s) + '" cy="' + (30 + i * s) + '" r="12" fill="' + ['#FF8787', '#74C0FC', '#8CE99A', '#FFD43B', '#DA77F2'][i % 5] + '" stroke="' + INK + '" stroke-width="1.5"/>';
    b += txt(40 + c * s + 10, 30 + (r - 1) * s / 2 + 6, '← ' + r + ' แถว', { size: 16, anchor: 'start', bold: true });
    b += txt(40 + (c - 1) * s / 2, 30 + r * s + 8, c + ' เม็ดต่อแถว', { size: 16, bold: true });
    return svg(40 + c * s + 110, 30 + r * s + 20, b, r + ' แถว แถวละ ' + c);
  }

  /* ---------- เศษส่วน ---------- */
  function choc(r, c, k, k2) {
    var s = 56, b = rect(16, 16, c * s + 12, r * s + 12, '#5C3A1E', { rx: 10 });
    for (var i = 0; i < r * c; i++) {
      var x = 22 + (i % c) * s, y = 22 + Math.floor(i / c) * s, on = i < k, on2 = !on && i < k + (k2 || 0);
      b += rect(x + 2, y + 2, s - 4, s - 4, on ? C1 : on2 ? C2 : '#8B5E34', { rx: 6, stroke: '#3B2412', sw: 2 });
      if (!on && !on2) b += rect(x + 8, y + 8, s - 16, 6, '#A9744F', { rx: 3 });
    }
    return svg(c * s + 44, r * s + 44, b, 'ช็อกโกแลต ' + r * c + ' ช่อง ระบาย ' + k);
  }
  function nline(d, a) {
    var x0 = 30, w = 420, b = line(x0, 60, x0 + w, 60, INK, 3);
    for (var i = 0; i <= d; i++) {
      var x = x0 + w * i / d;
      b += line(x, 50, x, 70, INK, 2.5);
      if (i === 0 || i === d) b += txt(x, 100, i === 0 ? '0' : '1', { size: 18, bold: true });
      else b += txt(x, 96, i, { size: 13 }) + line(x - 7, 100, x + 7, 100, INK, 1.2) + txt(x, 114, d, { size: 13 });
    }
    if (a) {
      b += '<path d="M' + x0 + ',40 ' + Array.apply(null, Array(a)).map(function (_, j) { var xs = x0 + w * j / d, xe = x0 + w * (j + 1) / d; return 'Q' + ((xs + xe) / 2) + ',8 ' + xe + ',40'; }).join(' ') + '" fill="none" stroke="' + ORANGE + '" stroke-width="3"/>';
      b += '<circle cx="' + (x0 + w * a / d) + '" cy="60" r="8" fill="' + RED + '"/>';
    }
    return svg(w + 60, 124, b, 'เส้นจำนวน ' + a + '/' + d);
  }
  function fparts(a, d) {
    var b = '', s = 40;
    for (var i = 0; i < d; i++) b += rect(20 + i * s, 30, s - 4, 60, i < a ? C1 : '#F1F3F5', { rx: 4, stroke: INK });
    var fx = 20 + d * s + 70;
    b += txt(fx, 56, a, { size: 34, bold: true, fill: ORANGE }) + line(fx - 22, 66, fx + 22, 66, INK, 3) + txt(fx, 100, d, { size: 34, bold: true, fill: BLUE });
    b += txt(fx + 36, 52, '← numerator ตัวเศษ: take ' + a, { size: 14, anchor: 'start', bold: true, fill: ORANGE });
    b += txt(fx + 36, 96, '← denominator ตัวส่วน: ' + d + ' equal parts', { size: 14, anchor: 'start', bold: true, fill: BLUE });
    return svg(fx + 300, 120, b, a + '/' + d);
  }
  function equalcut() {
    var b = '';
    b += '<circle cx="90" cy="90" r="70" fill="' + C1 + '" stroke="' + INK + '" stroke-width="3"/>' + line(90, 20, 90, 160, INK, 3) + line(20, 90, 160, 90, INK, 3) + txt(90, 186, '✓ 4 equal parts', { size: 16, bold: true, fill: GREEN });
    b += '<circle cx="290" cy="90" r="70" fill="' + C2 + '" stroke="' + INK + '" stroke-width="3"/>' + line(250, 32, 250, 148, INK, 3) + line(220, 110, 360, 110, INK, 3) + txt(290, 186, '✗ not equal', { size: 16, bold: true, fill: RED });
    return svg(380, 200, b, 'แบ่งเท่ากัน กับ ไม่เท่ากัน');
  }
  function unitpies(ds) {
    var b = '';
    ds.forEach(function (d, k) {
      var cx = 90 + k * 170, cy = 90, r = 70;
      b += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFF3BF" stroke="' + INK + '" stroke-width="3"/>';
      var a1 = -Math.PI / 2 + 2 * Math.PI / d;
      b += '<path d="M' + cx + ',' + cy + ' L' + cx + ',' + (cy - r) + ' A' + r + ',' + r + ' 0 ' + (d === 1 ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(a1)).toFixed(1) + ',' + (cy + r * Math.sin(a1)).toFixed(1) + ' Z" fill="' + C1 + '"/>';
      for (var i = 0; i < d; i++) { var a = -Math.PI / 2 + 2 * Math.PI * i / d; b += line(cx, cy, (cx + r * Math.cos(a)).toFixed(1), (cy + r * Math.sin(a)).toFixed(1), INK, 2.5); }
      b += txt(cx, 190, '1/' + d, { size: 22, bold: true, fill: ORANGE });
    });
    return svg(ds.length * 170 + 10, 204, b, ds.map(function (d) { return '1/' + d; }).join(' '));
  }

  /* ---------- แบบรูป ---------- */
  function sh(k, cx, cy, col) {
    if (k === 'T') return '<polygon points="' + cx + ',' + (cy - 22) + ' ' + (cx + 24) + ',' + (cy + 18) + ' ' + (cx - 24) + ',' + (cy + 18) + '" fill="' + (col || '#FF8787') + '" stroke="' + INK + '" stroke-width="2"/>';
    if (k === 'S') return rect(cx - 20, cy - 20, 40, 40, col || '#74C0FC', { stroke: INK });
    if (k === 'C') return '<circle cx="' + cx + '" cy="' + cy + '" r="21" fill="' + (col || '#8CE99A') + '" stroke="' + INK + '" stroke-width="2"/>';
    return rect(cx - 22, cy - 22, 44, 44, '#FFF9DB', { rx: 8, stroke: ORANGE, dash: true }) + txt(cx, cy + 9, '?', { size: 26, bold: true, fill: ORANGE });
  }
  function pat(list) {
    var b = '', w = 58;
    list.forEach(function (k, i) { b += sh(k, 34 + i * w, 44); });
    return svg(list.length * w + 16, 80, b, 'แบบรูป');
  }
  function npat(list) {
    var b = '', w = 78, nums = list.map(function (x) { return x === '?' ? null : +x; }), diff = nums[1] - nums[0];
    list.forEach(function (x, i) {
      var cx = 44 + i * w;
      b += '<circle cx="' + cx + '" cy="74" r="28" fill="' + (x === '?' ? '#FFF9DB' : '#E7F5FF') + '" stroke="' + (x === '?' ? ORANGE : BLUE) + '" stroke-width="2.5"' + (x === '?' ? ' stroke-dasharray="6 4"' : '') + '/>' + txt(cx, 82, x, { size: 22, bold: true, fill: x === '?' ? ORANGE : INK });
      if (i) b += '<path d="M' + (cx - w + 18) + ',46 Q' + (cx - w / 2) + ',6 ' + (cx - 18) + ',46" fill="none" stroke="' + ORANGE + '" stroke-width="2.5"/>' + txt(cx - w / 2, 22, (diff > 0 ? '+' : '−') + Math.abs(diff), { size: 16, bold: true, fill: ORANGE });
    });
    return svg(list.length * w + 20, 112, b, 'แบบรูปตัวเลข');
  }

  /* ---------- เส้นเวลา ---------- */
  function tline(a, b2) {
    var h1 = +a.slice(0, 2), m1 = +a.slice(2), h2 = +b2.slice(0, 2), m2 = +b2.slice(2);
    var t1 = h1 * 60 + m1, t2 = h2 * 60 + m2, full = (h1 + 1) * 60, b = '', x0 = 30, w = 440, sc = w / (t2 - t1);
    function f(t) { var hh = Math.floor(t / 60) % 24; return (hh < 10 ? '0' : '') + hh + '.' + ('0' + t % 60).slice(-2) + ' น.'; }
    b += line(x0, 90, x0 + w, 90, INK, 3);
    var pts = [t1]; if (full < t2 && m1) pts.push(full); pts.push(t2);
    pts.forEach(function (t, i) {
      var x = x0 + (t - t1) * sc;
      b += line(x, 80, x, 100, INK, 3) + txt(x, 126, f(t), { size: 15, bold: true, fill: i === pts.length - 1 ? GREEN : INK });
      if (i) {
        var xp = x0 + (pts[i - 1] - t1) * sc, mins = t - pts[i - 1];
        b += '<path d="M' + xp + ',80 Q' + ((xp + x) / 2) + ',' + 20 + ' ' + x + ',80" fill="none" stroke="' + (i === 1 ? ORANGE : BLUE) + '" stroke-width="3"/>' + txt((xp + x) / 2, 40, '+' + mins + ' นาที', { size: 15, bold: true, fill: i === 1 ? ORANGE : BLUE });
      }
    });
    b += txt(x0 + w / 2, 156, 'รวม ' + (t2 - t1) + ' นาที', { size: 17, bold: true, fill: GREEN });
    return svg(w + 70, 170, b, 'เส้นเวลา');
  }

  /* ---------- โจทย์ 2 ขั้น ---------- */
  function chain(parts) {
    var b = '', y = 14;
    parts.forEach(function (p, i) {
      b += rect(14, y, 360, 52, i ? '#EBFBEE' : '#E7F5FF', { rx: 12, stroke: i ? GREEN : BLUE }) + txt(30, y + 34, (i + 1) + '.', { size: 18, bold: true, anchor: 'start', fill: i ? GREEN : BLUE }) + txt(206, y + 35, p, { size: 22, bold: true });
      if (i < parts.length - 1) b += '<path d="M194,' + (y + 56) + ' L194,' + (y + 74) + ' M186,' + (y + 66) + ' L194,' + (y + 76) + ' L202,' + (y + 66) + '" stroke="' + ORANGE + '" stroke-width="3" fill="none"/>';
      y += 82;
    });
    return svg(390, y - 14, b, parts.join(' แล้ว '));
  }

  var prev = window.FIGFN;
  window.FIGFN = function (name) {
    var m;
    if ((m = /^ldiv-(\d+)-(\d+)-(\d+)(-en)?$/.exec(name))) return ldiv(+m[1], +m[2], +m[3], !!m[4]);
    if ((m = /^c(add|sub)-(\d+)-(\d+)-(\d+)(-en)?$/.exec(name))) return column(+m[2], +m[3], m[1] === 'add' ? '+' : '−', +m[4], !!m[5]);
    if ((m = /^share-(\d+)-(\d+)$/.exec(name))) return plates(+m[2], +m[1] / +m[2]);
    if ((m = /^rem-(\d+)-(\d+)$/.exec(name))) return plates(+m[2], Math.floor(+m[1] / +m[2]), +m[1] % +m[2]);
    if ((m = /^arr-(\d+)-(\d+)$/.exec(name))) return arr(+m[1], +m[2]);
    if ((m = /^choc-(\d+)-(\d+)-(\d+)(?:-(\d+))?$/.exec(name))) return choc(+m[1], +m[2], +m[3], +(m[4] || 0));
    if ((m = /^nline-(\d+)-(\d+)$/.exec(name))) return nline(+m[1], +m[2]);
    if ((m = /^fparts-(\d+)-(\d+)$/.exec(name))) return fparts(+m[1], +m[2]);
    if (name === 'equalcut') return equalcut();
    if ((m = /^unitpies-(.+)$/.exec(name))) return unitpies(m[1].split(',').map(Number));
    if ((m = /^pat-(.+)$/.exec(name))) return pat(m[1].split(','));
    if ((m = /^npat-(.+)$/.exec(name))) return npat(m[1].split(','));
    if ((m = /^tline-(\d{4})-(\d{4})$/.exec(name))) return tline(m[1], m[2]);
    if ((m = /^chain-(.+)$/.exec(name))) return chain(m[1].split('|'));
    return prev ? prev(name) : '';
  };
})();
