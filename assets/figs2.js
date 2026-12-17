/* รูปประกอบโจทย์ชุดที่ 2 (วาดเองทั้งหมด): รูปเรขาคณิต รูปทรง นาฬิกา ปฏิทิน เศษส่วน แสงและเงา ดวงดาว ไอคอน
   ใช้คู่กับฟิลด์ "fig" ในข้อมูล ชื่อที่ขึ้นต้นด้วย fadd- fsub- fcmp- funit- pie- groups- ic- ict- clock@ จะสร้างตามชื่อ (ดู FIGFN ท้ายไฟล์) */
(function () {
  var F = window.FIGS = window.FIGS || {};
  var INK = '#212529', BLUE = '#4C6EF5', ORANGE = '#F08C00', RED = '#E03131', GREEN = '#2F9E44', GREY = '#ADB5BD';

  function svg(w, h, body, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + (label || '') + '" xmlns="http://www.w3.org/2000/svg" font-family="inherit">' + body + '</svg>';
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 15) + '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || INK) + '"' + (o.bold ? ' font-weight="700"' : '') + '>' + s + '</text>';
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function pts(a) { return a.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' '); }
  function polyPts(n, cx, cy, r) {
    var a = [];
    for (var i = 0; i < n; i++) { var t = -Math.PI / 2 + i * 2 * Math.PI / n; a.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
    return a;
  }
  /* รูปหลายเหลี่ยม พร้อมจุดแดงที่มุม (ช่วยนับมุม) */
  function poly(n, cx, cy, r, fill, dots) {
    var p = polyPts(n, cx, cy, r);
    return '<polygon points="' + pts(p) + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      (dots ? p.map(function (q) { return '<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="4.5" fill="' + RED + '"/>'; }).join('') : '');
  }
  function shape2d(kind, cx, cy, s, fill) {
    fill = fill || '#D0EBFF';
    var st = ' fill="' + fill + '" stroke="' + INK + '" stroke-width="2.5"';
    switch (kind) {
      case 'circle': return '<circle cx="' + cx + '" cy="' + cy + '" r="' + s + '"' + st + '/>';
      case 'oval': return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + s * 1.3 + '" ry="' + s * 0.75 + '"' + st + '/>';
      case 'square': return '<rect x="' + (cx - s) + '" y="' + (cy - s) + '" width="' + 2 * s + '" height="' + 2 * s + '"' + st + '/>';
      case 'rect': return '<rect x="' + (cx - s * 1.4) + '" y="' + (cy - s * 0.8) + '" width="' + 2.8 * s + '" height="' + 1.6 * s + '"' + st + '/>';
      case 'tri': return poly(3, cx, cy + s * 0.2, s * 1.15, fill);
      case 'pent': return poly(5, cx, cy, s * 1.05, fill);
      case 'hex': return poly(6, cx, cy, s * 1.05, fill);
      case 'semi': return '<path d="M' + (cx - s) + ',' + (cy + s * 0.4) + ' A' + s + ',' + s + ' 0 0 1 ' + (cx + s) + ',' + (cy + s * 0.4) + ' Z"' + st + '/>';
      case 'quarter': return '<path d="M' + (cx - s * 0.6) + ',' + (cy + s * 0.7) + ' L' + (cx - s * 0.6) + ',' + (cy - s * 0.9) + ' A' + (s * 1.6) + ',' + (s * 1.6) + ' 0 0 1 ' + (cx + s) + ',' + (cy + s * 0.7) + ' Z"' + st + '/>';
    }
    return '';
  }
  /* แถวรูป พร้อมชื่อใต้รูป แถวละไม่เกิน 4 รูป (จอมือถือแคบ ตัวหนังสือจะได้ไม่เล็ก) */
  function est(t) { t = String(t || ''); return t.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '').length * 8.6; }
  function row(items, h, size) {
    size = size || 34; h = h || 130;
    var per = Math.min(4, items.length), cw = Math.max(size * 2 + 40, Math.max.apply(null, items.map(function (it) { return est(it.label); })) + 14);
    var rows = Math.ceil(items.length / per), w = per * cw, b = '';
    items.forEach(function (it, i) {
      var r = Math.floor(i / per), inRow = Math.min(per, items.length - r * per), off = (w - inRow * cw) / 2;
      var cx = off + (i % per) * cw + cw / 2, y = r * h;
      b += '<g transform="translate(0,' + y + ')">' + it.draw(cx, 55, size) + (it.label ? txt(cx, 118, it.label, { size: 14, bold: true }) : '') + '</g>';
    });
    return svg(w, rows * h, b, items.map(function (it) { return it.label || ''; }).join(', '));
  }
  function s2(kind, label, fill) { return { label: label, draw: function (cx, cy, s) { return shape2d(kind, cx, cy, s, fill); } }; }

  /* ---------- รูป 2 มิติ ---------- */
  F['shape-tri'] = svg(200, 160, poly(3, 100, 92, 70, '#FFE8CC', true), 'รูปสามเหลี่ยม');
  F['shape-hex'] = svg(200, 160, poly(6, 100, 80, 66, '#D3F9D8', true), 'รูปหกเหลี่ยม');
  F['shape-pent'] = svg(200, 160, poly(5, 100, 84, 68, '#E5DBFF', true), 'รูปห้าเหลี่ยม');
  F['shapes-th-4'] = row([s2('circle', 'วงกลม'), s2('hex', 'หกเหลี่ยม', '#D3F9D8'), s2('square', 'สี่เหลี่ยมจัตุรัส', '#FFE8CC'), s2('tri', 'สามเหลี่ยม', '#FFF3BF')]);
  F['shapes2d-en'] = row([s2('circle', 'circle'), s2('tri', 'triangle', '#FFF3BF'), s2('square', 'square', '#FFE8CC'), s2('rect', 'rectangle', '#D3F9D8'),
    s2('oval', 'oval', '#E5DBFF'), s2('semi', 'semicircle', '#FFDEEB'), s2('quarter', 'quarter circle', '#C5F6FA')], 135, 27);
  /* กลุ่มรูปสำหรับนับมุม */
  function angleGroup(list, label) {
    var n = 0; list.forEach(function (x) { n += x[1]; });
    var w = Math.max(320, n * 95), step = w / n, b = '', k = 0, fills = { 3: '#FFF3BF', 4: '#FFE8CC', 5: '#E5DBFF', 6: '#D3F9D8', 7: '#C5F6FA' };
    list.forEach(function (x) {
      for (var i = 0; i < x[1]; i++, k++) {
        var cx = step * k + step / 2;
        b += x[0] === 4 ? '<rect x="' + (cx - 32) + '" y="28" width="64" height="64" fill="' + fills[4] + '" stroke="' + INK + '" stroke-width="2.5"/>' +
          [[cx - 32, 28], [cx + 32, 28], [cx - 32, 92], [cx + 32, 92]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4.5" fill="' + RED + '"/>'; }).join('')
          : poly(x[0], cx, 62, 38, fills[x[0]], true);
      }
    });
    return svg(w, 120, b, label);
  }
  F['angles-2hex-3sq'] = angleGroup([[6, 2], [4, 3]], 'หกเหลี่ยม 2 รูป สี่เหลี่ยม 3 รูป');
  F['angles-2tri-1pent'] = angleGroup([[3, 2], [5, 1]], 'สามเหลี่ยม 2 รูป ห้าเหลี่ยม 1 รูป');
  F['angles-6-5-7'] = angleGroup([[6, 1], [5, 1], [7, 1]], 'รูป 6 มุม 5 มุม 7 มุม');
  F['angles-5sq'] = angleGroup([[4, 5]], 'สี่เหลี่ยม 5 รูป');

  /* ---------- รูปทรง 3 มิติ ---------- */
  var SOL = {
    cube: function (cx, cy, s) {
      var d = s * 0.45;
      return '<rect x="' + (cx - s) + '" y="' + (cy - s + d / 2) + '" width="' + 2 * s * 0.85 + '" height="' + 2 * s * 0.85 + '" fill="#FFD8A8" stroke="' + INK + '" stroke-width="2"/>' +
        '<polygon points="' + pts([[cx - s, cy - s + d / 2], [cx - s + d, cy - s - d / 2], [cx - s + d + 1.7 * s, cy - s - d / 2], [cx - s + 1.7 * s, cy - s + d / 2]]) + '" fill="#FFE8CC" stroke="' + INK + '" stroke-width="2"/>' +
        '<polygon points="' + pts([[cx - s + 1.7 * s, cy - s + d / 2], [cx - s + d + 1.7 * s, cy - s - d / 2], [cx - s + d + 1.7 * s, cy - s - d / 2 + 1.7 * s], [cx - s + 1.7 * s, cy - s + d / 2 + 1.7 * s]]) + '" fill="#FFC078" stroke="' + INK + '" stroke-width="2"/>';
    },
    cuboid: function (cx, cy, s) {
      var w = s * 2.2, h = s * 1.2, d = s * 0.5, x = cx - w / 2 - d / 4, y = cy - h / 2 + d / 2;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#B2F2BB" stroke="' + INK + '" stroke-width="2"/>' +
        '<polygon points="' + pts([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]]) + '" fill="#D3F9D8" stroke="' + INK + '" stroke-width="2"/>' +
        '<polygon points="' + pts([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]]) + '" fill="#8CE99A" stroke="' + INK + '" stroke-width="2"/>';
    },
    cylinder: function (cx, cy, s) {
      var rx = s * 0.75, ry = s * 0.25, top = cy - s * 0.85, bot = cy + s * 0.85;
      return '<path d="M' + (cx - rx) + ',' + top + ' L' + (cx - rx) + ',' + bot + ' A' + rx + ',' + ry + ' 0 0 0 ' + (cx + rx) + ',' + bot + ' L' + (cx + rx) + ',' + top + '" fill="#A5D8FF" stroke="' + INK + '" stroke-width="2"/>' +
        '<ellipse cx="' + cx + '" cy="' + top + '" rx="' + rx + '" ry="' + ry + '" fill="#D0EBFF" stroke="' + INK + '" stroke-width="2"/>';
    },
    cone: function (cx, cy, s) {
      var rx = s * 0.8, ry = s * 0.25, bot = cy + s * 0.8, tip = cy - s;
      return '<path d="M' + cx + ',' + tip + ' L' + (cx - rx) + ',' + bot + ' A' + rx + ',' + ry + ' 0 0 0 ' + (cx + rx) + ',' + bot + ' Z" fill="#FFC9C9" stroke="' + INK + '" stroke-width="2"/>' +
        '<ellipse cx="' + cx + '" cy="' + bot + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="' + INK + '" stroke-width="1.5" stroke-dasharray="4 4"/>';
    },
    sphere: function (cx, cy, s) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + s * 0.9 + '" fill="#E599F7" stroke="' + INK + '" stroke-width="2"/>' +
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + s * 0.9 + '" ry="' + s * 0.28 + '" fill="none" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="4 4"/>' +
        '<circle cx="' + (cx - s * 0.3) + '" cy="' + (cy - s * 0.35) + '" r="' + s * 0.15 + '" fill="#fff" opacity=".7"/>';
    },
    pyramid: function (cx, cy, s) {
      var b = cy + s * 0.7, l = [cx - s, b], r = [cx + s * 0.6, b], bk = [cx + s, b - s * 0.4], t = [cx, cy - s];
      return '<polygon points="' + pts([l, r, t]) + '" fill="#FFEC99" stroke="' + INK + '" stroke-width="2"/>' +
        '<polygon points="' + pts([r, bk, t]) + '" fill="#FCC419" stroke="' + INK + '" stroke-width="2"/>' +
        '<polyline points="' + pts([l, [cx - s * 0.6, b - s * 0.4], bk]) + '" fill="none" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="4 4"/>' +
        '<line x1="' + (cx - s * 0.6) + '" y1="' + (b - s * 0.4) + '" x2="' + t[0] + '" y2="' + t[1] + '" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="4 4"/>';
    }
  };
  function sol(k, label) { return { label: label, draw: function (cx, cy, s) { return SOL[k](cx, cy, s); } }; }
  F['solids-th'] = row([sol('cube', 'ลูกบาศก์'), sol('cuboid', 'ทรงสี่เหลี่ยมมุมฉาก'), sol('cylinder', 'ทรงกระบอก'), sol('cone', 'กรวย'), sol('sphere', 'ทรงกลม'), sol('pyramid', 'พีระมิด')], 135, 30);
  F['solids-en'] = row([sol('cube', 'cube'), sol('cuboid', 'cuboid'), sol('cylinder', 'cylinder'), sol('cone', 'cone'), sol('sphere', 'sphere'), sol('pyramid', 'pyramid')], 135, 30);
  F['solid-cuboid'] = row([sol('cuboid', 'ทรงสี่เหลี่ยมมุมฉาก (กล่องนม)')], 135, 40);
  F['solid-pyramid'] = row([sol('pyramid', 'พีระมิดฐานสี่เหลี่ยม')], 135, 42);
  F['solid-cylinder'] = row([sol('cylinder', 'ทรงกระบอก (กระป๋อง)')], 135, 42);
  F['solid-cone'] = row([sol('cone', 'กรวย')], 135, 42);

  /* ---------- นาฬิกา ---------- */
  function face(cx, cy, R, h, m, label) {
    var b = '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>';
    for (var i = 0; i < 60; i++) {
      var a = i * Math.PI / 30, big = i % 5 === 0;
      b += '<line x1="' + r1(cx + (R - (big ? 9 : 5)) * Math.sin(a)) + '" y1="' + r1(cy - (R - (big ? 9 : 5)) * Math.cos(a)) + '" x2="' + r1(cx + (R - 2) * Math.sin(a)) + '" y2="' + r1(cy - (R - 2) * Math.cos(a)) + '" stroke="' + INK + '" stroke-width="' + (big ? 2.2 : 1) + '"/>';
    }
    for (var n = 1; n <= 12; n++) {
      var t = n * Math.PI / 6;
      b += txt(r1(cx + R * 0.72 * Math.sin(t)), r1(cy - R * 0.72 * Math.cos(t) + R * 0.08), n, { size: Math.round(R * 0.2), bold: true });
    }
    function hand(deg, len, w, col) {
      var a = deg * Math.PI / 180;
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + r1(cx + len * Math.sin(a)) + '" y2="' + r1(cy - len * Math.cos(a)) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    }
    b += hand((h % 12) * 30 + m / 2, R * 0.48, R * 0.08, RED) + hand(m * 6, R * 0.72, R * 0.05, '#1971C2') + '<circle cx="' + cx + '" cy="' + cy + '" r="' + R * 0.06 + '" fill="' + INK + '"/>';
    if (label) b += txt(cx, cy + R + 24, label, { size: 15, bold: true });
    return b;
  }
  function legend(x, y) {
    return '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 30) + '" y2="' + y + '" stroke="' + RED + '" stroke-width="8" stroke-linecap="round"/>' + txt(x + 40, y + 6, 'เข็มสั้น', { anchor: 'start' }) +
      '<line x1="' + x + '" y1="' + (y + 34) + '" x2="' + (x + 30) + '" y2="' + (y + 34) + '" stroke="#1971C2" stroke-width="5" stroke-linecap="round"/>' + txt(x + 40, y + 40, 'เข็มยาว', { anchor: 'start' });
  }
  F['clock-hands'] = svg(360, 220, face(110, 110, 95, 3, 0) + legend(235, 90), 'นาฬิกา เข็มสั้นสีแดง เข็มยาวสีน้ำเงิน');
  F['clock-8-00'] = svg(360, 220, face(110, 110, 95, 8, 0) + legend(235, 90), 'นาฬิกา เข็มสั้นชี้เลข 8 เข็มยาวชี้เลข 12');
  F['clock-5-20'] = svg(220, 250, face(110, 110, 95, 5, 20, 'เริ่ม 17.20 น.'), 'นาฬิกาเวลา 17.20 น.');
  F['clock-10-00-night'] = svg(260, 250, face(110, 110, 95, 10, 0, 'ตอนนี้ 22.00 น.') +
    '<path d="M228,40 a22,22 0 1 0 14,38 a17,17 0 1 1 -14,-38 Z" fill="#FFD43B"/>', 'นาฬิกาเวลา 22.00 น. กลางคืน');
  F['clock-0910-0955'] = svg(440, 250, face(110, 110, 95, 9, 10, 'เริ่มอ่าน 09.10 น.') + face(330, 110, 95, 9, 55, 'อ่านจบ 09.55 น.') +
    '<path d="M205,110 L235,110" stroke="' + ORANGE + '" stroke-width="4" marker-end="url(#ah2)"/><defs><marker id="ah2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="' + ORANGE + '"/></marker></defs>',
    'นาฬิกา 09.10 น. และ 09.55 น.');

  /* ---------- ปฏิทิน ---------- */
  var DAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  function calendar(title, startDow, days, marks, opts) {
    opts = opts || {};
    var cw = 46, ch = 34, x0 = 10, y0 = 62, rows = Math.ceil((startDow + days) / 7), b = '';
    b += txt(x0 + cw * 3.5, 26, title, { size: 18, bold: true });
    DAYS.forEach(function (d, i) { b += '<rect x="' + (x0 + i * cw) + '" y="36" width="' + cw + '" height="24" fill="' + (i === 0 || i === 6 ? '#FFE3E3' : '#E7F5FF') + '" stroke="' + GREY + '"/>' + txt(x0 + i * cw + cw / 2, 53, d, { size: 14, bold: true }); });
    for (var k = 0; k < rows * 7; k++) {
      var day = k - startDow + 1, col = k % 7, rw = Math.floor(k / 7), x = x0 + col * cw, y = y0 + rw * ch, mk = marks && marks[day];
      b += '<rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" fill="' + (mk ? mk : (day >= 1 && day <= days && (col === 0 || col === 6) ? '#FFF5F5' : '#fff')) + '" stroke="' + GREY + '"/>';
      if (day >= 1 && day <= days) b += txt(x + cw / 2, y + 23, day, { size: 15, bold: !!mk, fill: col === 0 || col === 6 ? RED : INK });
      else if (opts.next && day > days) b += txt(x + cw / 2, y + 23, day - days, { size: 13, fill: '#868E96' });
    }
    return svg(x0 * 2 + cw * 7, y0 + rows * ch + (opts.note ? 30 : 8), b + (opts.note ? txt(x0 + cw * 3.5, y0 + rows * ch + 22, opts.note, { size: 13 }) : ''), title);
  }
  F['cal-31-sat'] = calendar('เดือนที่มี 31 วัน', 6, 31, { 14: '#FFF3BF' }, { note: 'ช่องสีแดง = เสาร์ อาทิตย์ • ช่องสีเหลือง = วันหยุดอีก 1 วัน' });
  F['cal-aug'] = calendar('สิงหาคม', 6, 31, { 31: '#FFF3BF' }, { next: true, note: 'ตัวเลขสีเทา = วันที่ของเดือนถัดไป' });
  F['cal-sep'] = calendar('กันยายน', 2, 30, { 28: '#FFF3BF' }, { next: true, note: 'ช่องสีเหลือง = วันที่ซื้อขนม • ตัวเลขสีเทา = เดือนถัดไป' });
  F['milk-exp'] = svg(260, 220,
    '<polygon points="70,60 130,30 190,60" fill="#E7F5FF" stroke="' + INK + '" stroke-width="2"/><rect x="70" y="60" width="120" height="140" rx="4" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
    txt(130, 100, 'นม', { size: 26, bold: true, fill: '#1971C2' }) + '<rect x="82" y="150" width="96" height="36" rx="6" fill="#FFF3BF" stroke="' + ORANGE + '" stroke-width="2"/>' +
    txt(130, 166, 'หมดอายุ', { size: 12 }) + txt(130, 182, '14/08/70', { size: 15, bold: true }), 'กล่องนม หมดอายุ 14/08/70');

  /* ---------- เศษส่วน ---------- */
  var C1 = '#4C6EF5', C2 = '#F08C00';
  function bar(x, y, w, h, den, fills) {
    var b = '', cw = w / den;
    for (var i = 0; i < den; i++) b += '<rect x="' + r1(x + i * cw) + '" y="' + y + '" width="' + r1(cw) + '" height="' + h + '" fill="' + (fills[i] || '#fff') + '" stroke="' + INK + '" stroke-width="2"/>';
    return b;
  }
  function frac(x, y, a, d, col) { return txt(x, y, a, { size: 17, bold: true, fill: col || INK }) + '<line x1="' + (x - 12) + '" y1="' + (y + 5) + '" x2="' + (x + 12) + '" y2="' + (y + 5) + '" stroke="' + (col || INK) + '" stroke-width="2"/>' + txt(x, y + 23, d, { size: 17, bold: true, fill: col || INK }); }
  function fill(n, col, from) { var a = []; for (var i = 0; i < n; i++) a[(from || 0) + i] = col; return a; }
  function fadd(d, a, b) {
    var f = fill(a, C1).concat(fill(b, C2));
    return svg(440, 110, bar(20, 18, 400, 44, d, f) + frac(150, 85, a, d, C1) + txt(190, 96, '+', { size: 20, bold: true }) + frac(230, 85, b, d, C2) + txt(275, 96, '= ?', { size: 20, bold: true }),
      a + '/' + d + ' สีน้ำเงิน และ ' + b + '/' + d + ' สีส้ม');
  }
  function fsub(d, a, b) {
    var f = fill(a, C1), x = '', cw = 400 / d;
    for (var i = a - b; i < a; i++) x += '<line x1="' + r1(20 + i * cw + 5) + '" y1="23" x2="' + r1(20 + (i + 1) * cw - 5) + '" y2="57" stroke="' + RED + '" stroke-width="3"/><line x1="' + r1(20 + (i + 1) * cw - 5) + '" y1="23" x2="' + r1(20 + i * cw + 5) + '" y2="57" stroke="' + RED + '" stroke-width="3"/>';
    return svg(440, 110, bar(20, 18, 400, 44, d, f) + x + frac(150, 85, a, d, C1) + txt(190, 96, '−', { size: 20, bold: true }) + frac(230, 85, b, d, RED) + txt(275, 96, '= ?', { size: 20, bold: true }),
      'มี ' + a + '/' + d + ' เอาออก ' + b + '/' + d);
  }
  function fcmp(list) { // [[a,d],...] แถบเท่ากันทุกแถบ
    var b = '', y = 10;
    list.forEach(function (p) { b += bar(70, y, 340, 30, p[1], fill(p[0], C1)) + txt(38, y + 22, p[0] + '/' + p[1], { size: 17, bold: true }); y += 42; });
    return svg(430, y + 2, b, list.map(function (p) { return p[0] + '/' + p[1]; }).join(', '));
  }
  function pie(cx, cy, R, d, parts) { // parts = [[n, color], ...]
    var b = '', k = 0;
    parts = parts || [];
    var cols = []; parts.forEach(function (p) { for (var i = 0; i < p[0]; i++) cols.push(p[1]); });
    for (var i = 0; i < d; i++) {
      var a0 = -Math.PI / 2 + i * 2 * Math.PI / d, a1 = a0 + 2 * Math.PI / d;
      b += '<path d="M' + cx + ',' + cy + ' L' + r1(cx + R * Math.cos(a0)) + ',' + r1(cy + R * Math.sin(a0)) + ' A' + R + ',' + R + ' 0 0 1 ' + r1(cx + R * Math.cos(a1)) + ',' + r1(cy + R * Math.sin(a1)) + ' Z" fill="' + (cols[i] || '#FFF3BF') + '" stroke="' + INK + '" stroke-width="2"/>';
    }
    return b;
  }

  /* ---------- กลุ่มสิ่งของ (กล่องละ/จานละ) ---------- */
  function groups(n, k, kind) {
    var per = Math.min(n, 3), cols = Math.min(n, 6), w = cols * 78 + 10, rows = Math.ceil(n / cols), b = '';
    for (var g = 0; g < n; g++) {
      var gx = 10 + (g % cols) * 78, gy = 10 + Math.floor(g / cols) * 86;
      b += kind === 'plate' ? '<ellipse cx="' + (gx + 34) + '" cy="' + (gy + 40) + '" rx="34" ry="30" fill="#F1F3F5" stroke="' + INK + '" stroke-width="2"/>'
        : '<rect x="' + gx + '" y="' + gy + '" width="68" height="76" rx="8" fill="#FFF3BF" stroke="' + INK + '" stroke-width="2"/>';
      for (var i = 0; i < k; i++) {
        var c = kind === 'plate' ? 2 : 2, ix = gx + 20 + (i % c) * 28, iy = gy + (kind === 'plate' ? 26 : 12) + Math.floor(i / c) * (kind === 'plate' ? 28 : 16);
        b += kind === 'plate' ? '<circle cx="' + ix + '" cy="' + iy + '" r="10" fill="#C08552" stroke="#8B5E34" stroke-width="2"/>'
          : '<rect x="' + (ix - 10) + '" y="' + iy + '" width="20" height="10" rx="3" fill="' + ['#E03131', '#1971C2', '#2F9E44', '#F59F00', '#AE3EC9', '#FD7E14', '#0CA678', '#495057'][i % 8] + '"/>';
      }
    }
    return svg(w, rows * 86 + 12, b, n + ' กลุ่ม กลุ่มละ ' + k);
  }

  /* ---------- ฉาก: บุพบท (on / under / between) ---------- */
  function table(x, y) { return '<rect x="' + x + '" y="' + y + '" width="150" height="12" rx="3" fill="#B07A4F"/><rect x="' + (x + 12) + '" y="' + (y + 12) + '" width="10" height="70" fill="#8B5E34"/><rect x="' + (x + 128) + '" y="' + (y + 12) + '" width="10" height="70" fill="#8B5E34"/>'; }
  function lamp(x, y) { return '<rect x="' + (x - 4) + '" y="' + (y - 50) + '" width="8" height="45" fill="#495057"/><ellipse cx="' + x + '" cy="' + (y - 4) + '" rx="22" ry="6" fill="#495057"/><path d="M' + (x - 30) + ',' + (y - 50) + ' L' + (x + 30) + ',' + (y - 50) + ' L' + (x + 18) + ',' + (y - 85) + ' L' + (x - 18) + ',' + (y - 85) + ' Z" fill="#FFF3BF" stroke="' + INK + '" stroke-width="2"/>'; }
  function cat(x, y) { // y = พื้น
    return '<ellipse cx="' + x + '" cy="' + (y - 18) + '" rx="30" ry="18" fill="#FFA94D"/><circle cx="' + (x + 26) + '" cy="' + (y - 36) + '" r="15" fill="#FFA94D"/>' +
      '<polygon points="' + pts([[x + 16, y - 46], [x + 20, y - 62], [x + 28, y - 50]]) + '" fill="#FFA94D"/><polygon points="' + pts([[x + 28, y - 50], [x + 36, y - 62], [x + 38, y - 44]]) + '" fill="#FFA94D"/>' +
      '<circle cx="' + (x + 22) + '" cy="' + (y - 38) + '" r="2.5" fill="' + INK + '"/><circle cx="' + (x + 32) + '" cy="' + (y - 38) + '" r="2.5" fill="' + INK + '"/><path d="M' + (x - 30) + ',' + (y - 20) + ' q-22,-10 -14,-34" stroke="#FFA94D" stroke-width="6" fill="none" stroke-linecap="round"/>';
  }
  var floor = function (y) { return '<line x1="0" y1="' + y + '" x2="420" y2="' + y + '" stroke="' + GREY + '" stroke-width="3"/>'; };
  F['prep-lamp-on'] = svg(420, 200, floor(190) + table(135, 108) + lamp(210, 108), 'A lamp and a table');
  F['prep-cat-under'] = svg(420, 200, floor(190) + table(135, 108) + cat(195, 190), 'A cat and a table');
  F['prep-picture-wall'] = svg(420, 200, '<rect x="0" y="0" width="420" height="190" fill="#F8F9FA"/>' + floor(190) +
    '<rect x="150" y="35" width="120" height="85" fill="#fff" stroke="#8B5E34" stroke-width="7"/><path d="M160,110 L195,70 L222,98 L240,80 L262,110 Z" fill="#69DB7C"/><circle cx="245" cy="58" r="10" fill="#FCC419"/>', 'A picture and a wall');
  F['prep-bed-between'] = svg(420, 200, floor(190) +
    '<rect x="10" y="120" width="90" height="10" fill="#B07A4F"/><rect x="18" y="130" width="8" height="60" fill="#8B5E34"/><rect x="84" y="130" width="8" height="60" fill="#8B5E34"/>' + txt(55, 112, 'table', { size: 14 }) +
    '<rect x="135" y="130" width="150" height="40" rx="6" fill="#74C0FC" stroke="' + INK + '" stroke-width="2"/><rect x="135" y="100" width="14" height="90" fill="#8B5E34"/><rect x="271" y="120" width="14" height="70" fill="#8B5E34"/><rect x="152" y="116" width="40" height="16" rx="6" fill="#fff" stroke="' + INK + '"/>' + txt(210, 95, 'bed', { size: 14 }) +
    '<rect x="320" y="125" width="85" height="65" rx="4" fill="#FFD43B" stroke="' + INK + '" stroke-width="2"/><circle cx="345" cy="120" r="9" fill="#E03131"/><rect x="365" y="108" width="20" height="18" fill="#4C6EF5"/>' + txt(362, 160, 'toy box', { size: 13 }),
    'A table, a bed and a toy box');

  /* ---------- แสง เงา ดวงดาว ---------- */
  function sunAt(x, y, r) {
    r = r || 20; var b = '';
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; b += '<line x1="' + r1(x + (r + 6) * Math.cos(a)) + '" y1="' + r1(y + (r + 6) * Math.sin(a)) + '" x2="' + r1(x + (r + 15) * Math.cos(a)) + '" y2="' + r1(y + (r + 15) * Math.sin(a)) + '" stroke="#F59F00" stroke-width="4" stroke-linecap="round"/>'; }
    return b + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FCC419" stroke="#F59F00" stroke-width="2"/>';
  }
  function kid(x, y, h) { // y = พื้น
    h = h || 60;
    return '<circle cx="' + x + '" cy="' + (y - h + 9) + '" r="9" fill="#FFC9A9" stroke="' + INK + '" stroke-width="1.5"/><line x1="' + x + '" y1="' + (y - h + 18) + '" x2="' + x + '" y2="' + (y - 20) + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<line x1="' + x + '" y1="' + (y - 20) + '" x2="' + (x - 8) + '" y2="' + y + '" stroke="' + INK + '" stroke-width="4"/><line x1="' + x + '" y1="' + (y - 20) + '" x2="' + (x + 8) + '" y2="' + y + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<line x1="' + (x - 12) + '" y1="' + (y - h + 28) + '" x2="' + (x + 12) + '" y2="' + (y - h + 28) + '" stroke="' + INK + '" stroke-width="4"/>';
  }
  function treeAt(x, y) { return '<rect x="' + (x - 7) + '" y="' + (y - 50) + '" width="14" height="50" fill="#8B5E34"/><circle cx="' + x + '" cy="' + (y - 70) + '" r="32" fill="#51CF66" stroke="#2B8A3E" stroke-width="2"/>'; }
  function shadowEl(x1, x2, y, ry) { return '<ellipse cx="' + (x1 + x2) / 2 + '" cy="' + y + '" rx="' + Math.abs(x2 - x1) / 2 + '" ry="' + (ry || 6) + '" fill="#343A40" opacity=".55"/>'; }
  /* เช้า เที่ยง เย็น: ดวงอาทิตย์เปลี่ยนที่ เงาเปลี่ยนความยาว */
  F['shadow-day'] = svg(480, 210,
    ['เช้า 7:00 am', 'เที่ยง 12:00', 'เย็น 5:00 pm'].map(function (l, i) {
      var x = 80 + i * 160, g = 170, sx = [x - 60, x, x + 60][i], sy = [70, 30, 70][i];
      var sh = i === 1 ? shadowEl(x - 10, x + 10, g + 2, 5) : i === 0 ? shadowEl(x, x + 75, g + 2) : shadowEl(x - 75, x, g + 2);
      return '<line x1="' + (x - 75) + '" y1="' + g + '" x2="' + (x + 75) + '" y2="' + g + '" stroke="' + GREY + '" stroke-width="3"/>' + sunAt(sx, sy, 14) + sh + kid(x, g) + txt(x, 200, l, { size: 14, bold: true });
    }).join(''), 'เงาตอนเช้ายาว ตอนเที่ยงสั้น ตอนเย็นยาว');
  F['sun-tree-shadow'] = svg(420, 200, '<line x1="10" y1="175" x2="410" y2="175" stroke="' + GREY + '" stroke-width="3"/>' + sunAt(60, 45, 22) +
    '<line x1="85" y1="60" x2="190" y2="110" stroke="#FAB005" stroke-width="3" stroke-dasharray="7 6"/><line x1="85" y1="70" x2="330" y2="172" stroke="#FAB005" stroke-width="3" stroke-dasharray="7 6"/>' +
    '<polygon points="' + pts([[200, 175], [228, 175], [380, 168], [372, 182]]) + '" fill="#343A40" opacity=".5"/>' + treeAt(214, 175), 'ดวงอาทิตย์ ต้นไม้ และเงาของต้นไม้');
  F['plane-shadow'] = svg(420, 200, sunAt(50, 40, 18) +
    '<g transform="translate(170,55)"><path d="M0,10 L90,10 L110,0 L115,8 L100,16 L90,20 L0,20 Z" fill="#74C0FC" stroke="' + INK + '" stroke-width="2"/><path d="M40,12 L60,-20 L72,-20 L60,12 Z M40,18 L60,45 L72,45 L60,18 Z" fill="#4DABF7" stroke="' + INK + '" stroke-width="2"/></g>' +
    '<line x1="10" y1="180" x2="410" y2="180" stroke="' + GREY + '" stroke-width="3"/>' +
    '<g transform="translate(230,165) scale(1,.45)" opacity=".55"><path d="M0,10 L90,10 L110,0 L115,8 L100,16 L90,20 L0,20 Z M40,12 L60,-20 L72,-20 L60,12 Z M40,18 L60,45 L72,45 L60,18 Z" fill="#343A40"/></g>',
    'เครื่องบินกลางแดด และเงาบนพื้น');
  function torchAt(x, y) { return '<rect x="' + (x - 40) + '" y="' + (y - 9) + '" width="40" height="18" rx="4" fill="#495057"/><path d="M' + x + ',' + (y - 9) + ' L' + (x + 16) + ',' + (y - 17) + ' L' + (x + 16) + ',' + (y + 17) + ' L' + x + ',' + (y + 9) + ' Z" fill="#868E96"/>'; }
  F['glass-vs-wood'] = svg(440, 230,
    torchAt(60, 60) + '<polygon points="76,48 300,30 300,90 76,72" fill="#FFF3BF" opacity=".9"/>' + '<rect x="180" y="24" width="10" height="72" fill="#A5D8FF" opacity=".7" stroke="#1C7ED6"/>' + txt(185, 115, 'clear glass แก้วใส', { size: 13 }) +
    '<rect x="330" y="20" width="10" height="80" fill="#ADB5BD"/>' + txt(380, 64, 'สว่าง ✓', { size: 14, fill: GREEN, bold: true }) +
    torchAt(60, 170) + '<polygon points="76,158 180,150 180,190 76,182" fill="#FFF3BF" opacity=".9"/>' + '<rect x="180" y="134" width="14" height="72" fill="#B07A4F" stroke="#8B5E34"/>' + txt(187, 225, 'wood ไม้', { size: 13 }) +
    '<polygon points="194,150 330,140 330,200 194,190" fill="#343A40" opacity=".35"/><rect x="330" y="130" width="10" height="80" fill="#ADB5BD"/>' + txt(385, 174, 'เงามืด', { size: 14, fill: RED, bold: true }),
    'แสงผ่านแก้วใสได้ แต่ไม้บังแสงจึงเกิดเงา');
  F['mirror-bounce'] = svg(420, 200, sunAt(60, 50, 20) +
    '<line x1="80" y1="65" x2="200" y2="160" stroke="#FAB005" stroke-width="4"/><line x1="200" y1="160" x2="330" y2="60" stroke="#FAB005" stroke-width="4"/>' +
    '<polygon points="324,58 336,56 330,68" fill="#FAB005"/><rect x="150" y="160" width="100" height="12" fill="#A5D8FF" stroke="#1C7ED6" stroke-width="2"/>' + txt(200, 192, 'mirror กระจกเงา', { size: 14 }) +
    txt(345, 50, '↗ แสงสะท้อน', { size: 14, anchor: 'start' }), 'แสงตกกระทบกระจกเงาแล้วสะท้อนออกไป');
  F['closed-box'] = svg(420, 190,
    '<rect x="120" y="50" width="180" height="110" fill="#212529" stroke="' + INK + '" stroke-width="3"/><polygon points="120,50 150,25 330,25 300,50" fill="#495057" stroke="' + INK + '" stroke-width="2"/><polygon points="300,50 330,25 330,135 300,160" fill="#343A40" stroke="' + INK + '" stroke-width="2"/>' +
    '<circle cx="210" cy="125" r="16" fill="#343A40" stroke="#495057" stroke-width="2" stroke-dasharray="3 3"/>' + txt(210, 95, '?', { size: 26, bold: true, fill: '#868E96' }) +
    '<circle cx="80" cy="105" r="9" fill="#fff" stroke="' + INK + '" stroke-width="2"/><circle cx="77" cy="105" r="4" fill="' + INK + '"/>' + txt(210, 182, 'กล่องปิดสนิท ไม่มีแสงเข้า', { size: 14 }),
    'ของอยู่ในกล่องทึบที่ปิดฝา มืดสนิท');
  F['sunbeams'] = svg(420, 200, '<rect width="420" height="200" fill="#E7F5FF"/>' +
    '<polygon points="120,60 70,200 140,200" fill="#FFF3BF" opacity=".85"/><polygon points="250,60 230,200 300,200" fill="#FFF3BF" opacity=".85"/>' +
    [[60, 45, 70], [190, 40, 65], [330, 45, 75]].map(function (c) { return '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + c[2] + '" ry="32" fill="#868E96"/>'; }).join('') +
    txt(210, 190, 'แสงอาทิตย์ลอดช่องเมฆ', { size: 14, bold: true }), 'ลำแสงอาทิตย์ลอดผ่านช่องเมฆเป็นเส้นตรง');
  F['moon-reflect'] = svg(440, 190, sunAt(55, 70, 30) + txt(55, 130, 'Sun ดวงอาทิตย์', { size: 13 }) +
    '<circle cx="230" cy="70" r="24" fill="#E9ECEF" stroke="#ADB5BD" stroke-width="2"/>' + txt(230, 115, 'Moon ดวงจันทร์', { size: 13 }) +
    '<circle cx="380" cy="120" r="34" fill="#4DABF7"/><path d="M362,100 q12,8 6,22 q10,6 22,-2 q-4,-14 -14,-22 Z" fill="#51CF66"/>' + txt(380, 175, 'Earth โลก', { size: 13 }) +
    '<line x1="95" y1="70" x2="200" y2="70" stroke="#FAB005" stroke-width="4"/><polygon points="198,63 210,70 198,77" fill="#FAB005"/>' +
    '<line x1="252" y1="82" x2="345" y2="112" stroke="#FAB005" stroke-width="4" stroke-dasharray="8 5"/><polygon points="341,104 353,115 338,118" fill="#FAB005"/>' +
    txt(150, 58, 'แสงจากดวงอาทิตย์', { size: 12 }) + txt(305, 82, 'สะท้อนมายังโลก', { size: 12 }), 'ดวงจันทร์สะท้อนแสงจากดวงอาทิตย์มายังโลก');
  F['sun-stars'] = svg(440, 170, '<rect width="440" height="170" fill="#1B1F3B"/>' + sunAt(60, 85, 38) + txt(60, 160, 'Sun (ใกล้โลก)', { size: 13, fill: '#fff' }) +
    [[240, 40], [300, 100], [360, 50], [410, 120], [270, 140], [330, 25]].map(function (p) { return txt(p[0], p[1], '✦', { size: 14, fill: '#FFF3BF' }); }).join('') +
    txt(320, 160, 'stars ดาวดวงอื่น (ไกลมาก)', { size: 13, fill: '#fff' }), 'ดวงอาทิตย์ใกล้ ดาวดวงอื่นอยู่ไกลมาก');
  F['prism'] = svg(440, 190, '<line x1="20" y1="100" x2="160" y2="100" stroke="#FFE066" stroke-width="7"/>' +
    txt(70, 88, 'white light', { size: 13 }) + '<polygon points="200,30 140,160 260,160" fill="#E7F5FF" stroke="#4DABF7" stroke-width="3" opacity=".9"/>' +
    ['#E03131', '#FD7E14', '#FAB005', '#40C057', '#1C7ED6', '#3B5BDB', '#7048E8'].map(function (c, i) { return '<line x1="225" y1="' + (105 + i * 3) + '" x2="420" y2="' + (60 + i * 16) + '" stroke="' + c + '" stroke-width="6"/>'; }).join('') +
    txt(200, 182, 'glass prism ปริซึม', { size: 13 }), 'ปริซึมแยกแสงขาวเป็นหลายสี');
  F['rainbow'] = svg(420, 200, '<rect width="420" height="200" fill="#E7F5FF"/>' +
    ['#E03131', '#FD7E14', '#FAB005', '#40C057', '#1C7ED6', '#3B5BDB', '#7048E8'].map(function (c, i) { return '<path d="M' + (60 + i * 9) + ',190 A' + (150 - i * 9) + ',' + (150 - i * 9) + ' 0 0 1 ' + (360 - i * 9) + ',190" fill="none" stroke="' + c + '" stroke-width="9"/>'; }).join('') +
    sunAt(380, 40, 20) + '<ellipse cx="80" cy="50" rx="55" ry="22" fill="#868E96"/>' + '<line x1="60" y1="75" x2="52" y2="95" stroke="#4DABF7" stroke-width="3"/><line x1="85" y1="75" x2="77" y2="95" stroke="#4DABF7" stroke-width="3"/>',
    'รุ้งกินน้ำหลังฝนตก เมื่อมีแดด');
  F['pupil-sizes'] = svg(420, 170, [['แดดจ้า: รูม่านตาเล็ก', 10], ['ที่มืด: รูม่านตาใหญ่', 26]].map(function (p, i) {
    var x = 105 + i * 210;
    return '<path d="M' + (x - 80) + ',75 Q' + x + ',10 ' + (x + 80) + ',75 Q' + x + ',140 ' + (x - 80) + ',75 Z" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="' + x + '" cy="75" r="36" fill="#A9743B"/><circle cx="' + x + '" cy="75" r="' + p[1] + '" fill="#111"/>' + txt(x, 160, p[0], { size: 14, bold: true });
  }).join(''), 'รูม่านตาตอนสว่างและตอนมืด');
  /* star กับ planet */
  F['star-planet'] = svg(460, 230, '<rect width="460" height="230" rx="10" fill="#1B1F3B"/>' + sunAt(80, 100, 42) +
    txt(80, 178, 'STAR ดาวฤกษ์', { size: 15, bold: true, fill: '#FFD43B' }) + txt(80, 198, 'makes its own light', { size: 12, fill: '#fff' }) + txt(80, 214, 'ส่องแสงเอง', { size: 12, fill: '#fff' }) +
    '<ellipse cx="80" cy="100" rx="175" ry="70" fill="none" stroke="#748FFC" stroke-width="1.5" stroke-dasharray="5 5"/>' +
    '<circle cx="245" cy="123" r="20" fill="#4DABF7"/><path d="M233,111 q8,6 4,14 q8,4 14,-2 q-3,-9 -9,-14 Z" fill="#51CF66"/>' +
    '<line x1="125" y1="106" x2="222" y2="120" stroke="#FAB005" stroke-width="3" stroke-dasharray="6 5"/>' +
    txt(362, 92, 'PLANET ดาวเคราะห์', { size: 15, bold: true, fill: '#74C0FC' }) + txt(362, 112, 'no own light, reflects light', { size: 12, fill: '#fff' }) +
    txt(362, 128, 'ไม่มีแสงในตัว สะท้อนแสง', { size: 12, fill: '#fff' }) + txt(362, 148, 'goes around the Sun', { size: 12, fill: '#fff' }) + txt(362, 164, 'โคจรรอบดวงอาทิตย์', { size: 12, fill: '#fff' }) +
    txt(245, 160, 'Earth', { size: 12, fill: '#fff' }), 'ดวงอาทิตย์เป็นดาวฤกษ์ โลกเป็นดาวเคราะห์โคจรรอบดวงอาทิตย์');

  /* ---------- ไอคอนแหล่งแสงและสิ่งของ ---------- */
  var IC = {
    sun: function (x, y) { return sunAt(x, y, 20); },
    star: function (x, y) { return '<polygon points="' + pts([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var r = i % 2 ? 13 : 32, a = -Math.PI / 2 + i * Math.PI / 5; return [x + r * Math.cos(a), y + r * Math.sin(a)]; })) + '" fill="#FFD43B" stroke="#F59F00" stroke-width="2"/>'; },
    moon: function (x, y) { return '<path d="M' + (x + 4) + ',' + (y - 30) + ' a30,30 0 1 0 22,48 a24,24 0 1 1 -22,-48 Z" fill="#FFE066" stroke="#FAB005" stroke-width="2"/>'; },
    lightning: function (x, y) { return '<ellipse cx="' + x + '" cy="' + (y - 22) + '" rx="34" ry="13" fill="#868E96"/><polygon points="' + pts([[x + 4, y - 12], [x - 14, y + 10], [x - 2, y + 10], [x - 10, y + 32], [x + 14, y + 2], [x + 2, y + 2], [x + 12, y - 12]]) + '" fill="#FCC419" stroke="#F59F00" stroke-width="1.5"/>'; },
    firefly: function (x, y) { return '<circle cx="' + (x + 10) + '" cy="' + (y + 8) + '" r="18" fill="#D8F5A2" opacity=".8"/><ellipse cx="' + (x - 4) + '" cy="' + y + '" rx="16" ry="9" fill="#343A40"/><circle cx="' + (x + 10) + '" cy="' + (y + 6) + '" r="8" fill="#FFF56D"/><ellipse cx="' + (x - 8) + '" cy="' + (y - 12) + '" rx="10" ry="6" fill="#DEE2E6" opacity=".9"/>'; },
    candle: function (x, y) { return '<rect x="' + (x - 10) + '" y="' + (y - 6) + '" width="20" height="40" fill="#FFF0F6" stroke="' + INK + '" stroke-width="2"/><path d="M' + x + ',' + (y - 32) + ' q12,14 0,24 q-12,-10 0,-24 Z" fill="#FD7E14"/><line x1="' + x + '" y1="' + (y - 8) + '" x2="' + x + '" y2="' + (y - 4) + '" stroke="' + INK + '" stroke-width="2"/>'; },
    bulb: function (x, y) { return '<circle cx="' + x + '" cy="' + (y - 8) + '" r="20" fill="#FFF3BF" stroke="#FAB005" stroke-width="2.5"/><rect x="' + (x - 9) + '" y="' + (y + 10) + '" width="18" height="16" fill="#868E96"/><path d="M' + (x - 6) + ',' + (y - 4) + ' l4,-8 l4,8 l4,-8" stroke="#F59F00" fill="none" stroke-width="2"/>'; },
    torch: function (x, y) { return torchAt(x, y) + '<polygon points="' + (x + 16) + ',' + (y - 12) + ' ' + (x + 40) + ',' + (y - 24) + ' ' + (x + 40) + ',' + (y + 24) + ' ' + (x + 16) + ',' + (y + 12) + '" fill="#FFF3BF" opacity=".8"/>'; },
    tv: function (x, y) { return '<rect x="' + (x - 34) + '" y="' + (y - 24) + '" width="68" height="44" rx="5" fill="#74C0FC" stroke="' + INK + '" stroke-width="3"/><line x1="' + (x - 12) + '" y1="' + (y + 30) + '" x2="' + (x + 12) + '" y2="' + (y + 30) + '" stroke="' + INK + '" stroke-width="4"/><line x1="' + x + '" y1="' + (y + 20) + '" x2="' + x + '" y2="' + (y + 30) + '" stroke="' + INK + '" stroke-width="4"/>'; },
    phone: function (x, y) { return '<rect x="' + (x - 16) + '" y="' + (y - 30) + '" width="32" height="58" rx="6" fill="#343A40"/><rect x="' + (x - 12) + '" y="' + (y - 24) + '" width="24" height="44" fill="#74C0FC"/>'; },
    fire: function (x, y) { return '<path d="M' + x + ',' + (y - 32) + ' q24,22 12,44 q-12,6 -24,0 q-12,-22 12,-44 Z" fill="#FD7E14"/><path d="M' + x + ',' + (y - 8) + ' q10,10 4,20 q-4,3 -8,0 q-6,-10 4,-20 Z" fill="#FFD43B"/><line x1="' + (x - 22) + '" y1="' + (y + 18) + '" x2="' + (x + 22) + '" y2="' + (y + 26) + '" stroke="#8B5E34" stroke-width="6"/><line x1="' + (x + 22) + '" y1="' + (y + 18) + '" x2="' + (x - 22) + '" y2="' + (y + 26) + '" stroke="#8B5E34" stroke-width="6"/>'; },
    mirror: function (x, y) { return '<ellipse cx="' + x + '" cy="' + (y - 6) + '" rx="22" ry="28" fill="#D0EBFF" stroke="#868E96" stroke-width="4"/><line x1="' + (x - 8) + '" y1="' + (y - 20) + '" x2="' + (x + 4) + '" y2="' + (y - 28) + '" stroke="#fff" stroke-width="3"/><rect x="' + (x - 4) + '" y="' + (y + 22) + '" width="8" height="12" fill="#868E96"/>'; },
    book: function (x, y) { return '<path d="M' + (x - 34) + ',' + (y - 20) + ' L' + x + ',' + (y - 12) + ' L' + (x + 34) + ',' + (y - 20) + ' L' + (x + 34) + ',' + (y + 20) + ' L' + x + ',' + (y + 28) + ' L' + (x - 34) + ',' + (y + 20) + ' Z" fill="#fff" stroke="' + INK + '" stroke-width="2"/><line x1="' + x + '" y1="' + (y - 12) + '" x2="' + x + '" y2="' + (y + 28) + '" stroke="' + INK + '" stroke-width="2"/>'; },
    sunflower: function (x, y) { var b = '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 34) + '" stroke="' + GREEN + '" stroke-width="4"/>'; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; b += '<ellipse cx="' + r1(x + 18 * Math.cos(a)) + '" cy="' + r1(y - 6 + 18 * Math.sin(a)) + '" rx="8" ry="5" transform="rotate(' + (i * 30) + ' ' + r1(x + 18 * Math.cos(a)) + ' ' + r1(y - 6 + 18 * Math.sin(a)) + ')" fill="#FCC419"/>'; } return b + '<circle cx="' + x + '" cy="' + (y - 6) + '" r="11" fill="#8B5E34"/>'; },
    anglerfish: function (x, y) { return '<path d="M' + (x - 30) + ',' + y + ' q20,-28 50,-6 l14,-10 l0,32 l-14,-10 q-30,22 -50,-6 Z" fill="#495057"/><path d="M' + (x - 14) + ',' + (y - 14) + ' q-6,-20 -24,-18" stroke="#495057" stroke-width="2" fill="none"/><circle cx="' + (x - 38) + '" cy="' + (y - 32) + '" r="7" fill="#FFF56D"/><circle cx="' + (x - 38) + '" cy="' + (y - 32) + '" r="13" fill="#FFF56D" opacity=".35"/><circle cx="' + (x - 14) + '" cy="' + (y - 4) + '" r="3" fill="#fff"/>'; },
    jellyfish: function (x, y) { return '<path d="M' + (x - 24) + ',' + y + ' a24,24 0 0 1 48,0 Z" fill="#E599F7" opacity=".9"/>' + [-16, -6, 4, 14].map(function (d) { return '<path d="M' + (x + d) + ',' + y + ' q5,10 0,18 q-5,8 0,14" stroke="#CC5DE8" stroke-width="2" fill="none"/>'; }).join(''); },
    lamp: function (x, y) { return lamp(x, y + 38); },
    traffic: function (x, y) { return '<rect x="' + (x - 14) + '" y="' + (y - 34) + '" width="28" height="68" rx="6" fill="#343A40"/><circle cx="' + x + '" cy="' + (y - 20) + '" r="8" fill="' + RED + '"/><circle cx="' + x + '" cy="' + y + '" r="8" fill="#FAB005"/><circle cx="' + x + '" cy="' + (y + 20) + '" r="8" fill="' + GREEN + '"/>'; }
  };
  var ICN = {
    en: { sun: 'Sun', star: 'star', moon: 'Moon', lightning: 'lightning', firefly: 'firefly', candle: 'candle', bulb: 'light bulb', torch: 'torch', tv: 'TV screen', phone: 'phone screen', fire: 'fire', mirror: 'mirror', book: 'book', sunflower: 'sunflower', anglerfish: 'anglerfish', jellyfish: 'jellyfish', lamp: 'lamp', traffic: 'traffic lights' },
    th: { sun: 'ดวงอาทิตย์', star: 'ดาวฤกษ์', moon: 'ดวงจันทร์', lightning: 'ฟ้าผ่า', firefly: 'หิ่งห้อย', candle: 'เทียนไข', bulb: 'หลอดไฟ', torch: 'ไฟฉาย', tv: 'จอโทรทัศน์', phone: 'จอโทรศัพท์', fire: 'กองไฟ', mirror: 'กระจกเงา', book: 'หนังสือ', sunflower: 'ดอกทานตะวัน', anglerfish: 'ปลาตกเบ็ด', jellyfish: 'แมงกะพรุน', lamp: 'โคมไฟ', traffic: 'ไฟจราจร' }
  };
  function icons(names, lang) {
    return row(names.map(function (n) { return { label: ICN[lang][n] || n, draw: function (x, y) { return IC[n] ? IC[n](x, y) : ''; } }; }), 130, 34);
  }


  /* ---------- ชื่อที่สร้างตามรูปแบบ ---------- */
  window.FIGFN = function (name) {
    var m, p;
    if ((m = /^fadd-(\d+)-(\d+)-(\d+)$/.exec(name))) return fadd(+m[1], +m[2], +m[3]);
    if ((m = /^fsub-(\d+)-(\d+)-(\d+)$/.exec(name))) return fsub(+m[1], +m[2], +m[3]);
    if ((m = /^fcmp-(.+)$/.exec(name))) return fcmp(m[1].split(',').map(function (x) { return x.split('/').map(Number); }));
    if ((m = /^funit-(.+)$/.exec(name))) return fcmp(m[1].split(',').map(function (d) { return [1, +d]; }));
    if ((m = /^pie-(\d+)-(\d+)(?:-(\d+))?(?:-(eaten))?$/.exec(name))) {
      var d = +m[1], a = +m[2], b = +(m[3] || 0), eaten = !!m[4];
      var parts = [[a, eaten ? '#DEE2E6' : C1]]; if (b) parts.push([b, C2]);
      return svg(220, 200, pie(110, 100, 90, d, parts), d + ' ชิ้นเท่า ๆ กัน');
    }
    if ((m = /^pies-(.+)$/.exec(name))) {
      p = m[1].split(',').map(Number);
      return svg(p.length * 210, 220, p.map(function (d, i) { return pie(105 + i * 210, 100, 85, d, [[1, C1]]) + txt(105 + i * 210, 208, 'Pizza ' + 'AB'[i] + ': ' + d + ' pieces', { size: 14, bold: true }); }).join(''), 'pizzas');
    }
    if ((m = /^groups-(\d+)-(\d+)-(box|plate)$/.exec(name))) return groups(+m[1], +m[2], m[3]);
    if ((m = /^(ic|ict)-(.+)$/.exec(name))) return icons(m[2].split(','), m[1] === 'ict' ? 'th' : 'en');
    return '';
  };
})();
