/* รูปประกอบโจทย์ (SVG วาดขึ้นเอง) ใช้คู่กับฟิลด์ "fig" ในข้อมูล */
(function () {
  var F = {};
  function svg(w, h, body, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + (label || '') + '" xmlns="http://www.w3.org/2000/svg" font-family="inherit">' +
      '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#E8590C"/></marker></defs>' +
      body + '</svg>';
  }
  function txt(x, y, s, opt) {
    opt = opt || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (opt.size || 15) + '" text-anchor="' + (opt.anchor || 'middle') + '" fill="' + (opt.fill || 'currentColor') + '"' + (opt.bold ? ' font-weight="700"' : '') + '>' + s + '</text>';
  }
  function arrow(x1, y1, x2, y2, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#E8590C" stroke-width="4"' + (dashed ? ' stroke-dasharray="7 6"' : ' marker-end="url(#ah)"') + '/>';
  }
  function eye(x, y) { // ดวงตามองไปทางซ้าย
    return '<path d="M' + (x - 28) + ',' + y + ' Q' + x + ',' + (y - 22) + ' ' + (x + 28) + ',' + y + ' Q' + x + ',' + (y + 22) + ' ' + (x - 28) + ',' + y + ' Z" fill="#fff" stroke="currentColor" stroke-width="2.5"/>' +
      '<circle cx="' + (x - 10) + '" cy="' + y + '" r="9" fill="#2F9E44"/><circle cx="' + (x - 11) + '" cy="' + y + '" r="4" fill="#111"/>';
  }
  function sun(x, y) {
    var r = '';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      r += '<line x1="' + (x + 26 * Math.cos(a)).toFixed(1) + '" y1="' + (y + 26 * Math.sin(a)).toFixed(1) + '" x2="' + (x + 36 * Math.cos(a)).toFixed(1) + '" y2="' + (y + 36 * Math.sin(a)).toFixed(1) + '" stroke="#F59F00" stroke-width="4" stroke-linecap="round"/>';
    }
    return r + '<circle cx="' + x + '" cy="' + y + '" r="20" fill="#FCC419" stroke="#F59F00" stroke-width="2"/>';
  }
  function torch(x, y) { // ไฟฉายหันไปทางขวา
    return '<rect x="' + (x - 34) + '" y="' + (y - 8) + '" width="34" height="16" rx="4" fill="#495057"/>' +
      '<path d="M' + x + ',' + (y - 8) + ' L' + (x + 14) + ',' + (y - 15) + ' L' + (x + 14) + ',' + (y + 15) + ' L' + x + ',' + (y + 8) + ' Z" fill="#868E96"/>' +
      '<rect x="' + (x + 14) + '" y="' + (y - 15) + '" width="4" height="30" fill="#FCC419"/>';
  }

  /* ---------- แสงเดินทางเป็นเส้นตรง: กระดาษแข็งเจาะรู 3 แผ่น ---------- */
  function cards(holes, title) {
    var b = txt(200, 22, title, { bold: true });
    // เทียน
    b += '<rect x="30" y="112" width="20" height="58" rx="3" fill="#F1F3F5" stroke="currentColor" stroke-width="2"/>' +
      '<line x1="40" y1="112" x2="40" y2="104" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M40,80 Q50,96 40,105 Q30,96 40,80 Z" fill="#FF922B"/>' + txt(40, 190, 'เทียน', { size: 13 });
    [110, 185, 260].forEach(function (x, i) {
      var hy = holes[i];
      b += '<rect x="' + x + '" y="40" width="12" height="' + (hy - 8 - 40) + '" fill="#C9A66B" stroke="currentColor" stroke-width="1.5"/>' +
        '<rect x="' + x + '" y="' + (hy + 8) + '" width="12" height="' + (170 - hy - 8) + '" fill="#C9A66B" stroke="currentColor" stroke-width="1.5"/>' +
        txt(x + 6, 190, 'แผ่นที่ ' + (i + 1), { size: 13 });
    });
    b += eye(350, 92) + txt(350, 130, 'ดวงตา', { size: 13 });
    return svg(400, 200, b, title);
  }
  F['cards-a'] = cards([92, 92, 92], 'ชุด A: รูทั้ง 3 แผ่นอยู่ระดับเดียวกัน');
  F['cards-b'] = cards([92, 62, 92], 'ชุด B: เลื่อนแผ่นที่ 2 ออก รูไม่ตรงกัน');

  /* ---------- โคมไฟ หนังสือ ดวงตา ---------- */
  function lampBook(mode) {
    var b = '<path d="M60,30 L120,30 L135,62 L45,62 Z" fill="#748FFC" stroke="currentColor" stroke-width="2"/>' +
      '<line x1="90" y1="10" x2="90" y2="30" stroke="currentColor" stroke-width="3"/>' +
      '<circle cx="90" cy="70" r="10" fill="#FFE066" stroke="#F59F00" stroke-width="2"/>' + txt(165, 40, 'โคมไฟ', { size: 14, anchor: 'start' }) +
      '<line x1="20" y1="185" x2="250" y2="185" stroke="currentColor" stroke-width="3"/>' +
      '<rect x="62" y="166" width="62" height="19" rx="2" fill="#E64980" stroke="currentColor" stroke-width="1.5"/>' +
      '<line x1="66" y1="172" x2="120" y2="172" stroke="#fff" stroke-width="2"/>' + txt(93, 208, 'หนังสือ', { size: 14 }) +
      eye(340, 110) + txt(340, 148, 'ดวงตา', { size: 14 });
    if (mode === 'arrow1') {
      b += arrow(90, 84, 92, 158) + txt(72, 128, '1', { bold: true, fill: '#E8590C', size: 18 });
    }
    return svg(400, 220, b, 'โคมไฟ หนังสือ และดวงตา');
  }
  F['lamp-book-eye'] = lampBook('');
  F['lamp-book-eye-1'] = lampBook('arrow1');

  /* ---------- ดวงอาทิตย์ ต้นไม้ ดวงตา ---------- */
  function sunTree(withArrows) {
    var b = sun(60, 55) + txt(60, 110, 'ดวงอาทิตย์', { size: 14 }) +
      '<line x1="10" y1="200" x2="390" y2="200" stroke="currentColor" stroke-width="2"/>' +
      '<rect x="180" y="140" width="16" height="60" fill="#8B5E34"/>' +
      '<circle cx="188" cy="118" r="38" fill="#51CF66" stroke="#2F9E44" stroke-width="2"/>' + txt(188, 218, 'ต้นไม้', { size: 14 }) +
      eye(345, 120) + txt(345, 158, 'ดวงตา', { size: 14 });
    if (withArrows) b += arrow(92, 70, 152, 102) + arrow(228, 118, 308, 120);
    return svg(400, 225, b, 'ดวงอาทิตย์ ต้นไม้ และดวงตา');
  }
  F['sun-tree-eye'] = sunTree(false);
  F['sun-tree-eye-arrows'] = sunTree(true);

  /* ---------- ส่วนประกอบของตา (มีหมายเลข) ---------- */
  function num(n, x, y, tx, ty) {
    return '<line x1="' + tx + '" y1="' + ty + '" x2="' + x + '" y2="' + y + '" stroke="currentColor" stroke-width="1.5"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#4C6EF5"/>' + txt(x, y + 5, String(n), { fill: '#fff', bold: true, size: 15 });
  }
  F['eye-parts'] = svg(420, 240,
    '<circle cx="200" cy="120" r="85" fill="#F8F9FA" stroke="currentColor" stroke-width="2.5"/>' +
    '<path d="M255,55 A85,85 0 0 1 255,185" fill="none" stroke="#E8590C" stroke-width="7"/>' +
    '<path d="M282,108 L365,104 L365,136 L282,132 Z" fill="#FFD43B" stroke="currentColor" stroke-width="2"/>' +
    '<path d="M118,85 Q86,120 118,155" fill="#D0EBFF" stroke="#339AF0" stroke-width="3"/>' +
    '<line x1="126" y1="88" x2="126" y2="108" stroke="#8B5E34" stroke-width="8"/>' +
    '<line x1="126" y1="132" x2="126" y2="152" stroke="#8B5E34" stroke-width="8"/>' +
    '<ellipse cx="146" cy="120" rx="11" ry="25" fill="#A5D8FF" stroke="#1C7ED6" stroke-width="2"/>' +
    num(1, 45, 60, 106, 102) + num(2, 128, 24, 126, 92) + num(3, 45, 185, 124, 120) +
    num(4, 180, 222, 148, 142) + num(5, 300, 30, 270, 72) + num(6, 385, 190, 335, 122),
    'ภาพตัดของดวงตา มีหมายเลข 1 ถึง 6');

  /* ---------- นาฬิกา ---------- */
  function clock(hourDeg, minDeg) {
    var cx = 110, cy = 110, b = '<circle cx="110" cy="110" r="95" fill="#fff" stroke="currentColor" stroke-width="4"/>';
    for (var n = 1; n <= 12; n++) {
      var a = n * Math.PI / 6;
      b += '<text x="' + (cx + 76 * Math.sin(a)).toFixed(1) + '" y="' + (cy - 76 * Math.cos(a) + 7).toFixed(1) + '" font-size="20" font-weight="700" text-anchor="middle" fill="#212529">' + n + '</text>';
    }
    function hand(deg, len, w, col) {
      var a = deg * Math.PI / 180;
      return '<line x1="110" y1="110" x2="' + (cx + len * Math.sin(a)).toFixed(1) + '" y2="' + (cy - len * Math.cos(a)).toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    }
    if (hourDeg !== null) b += hand(hourDeg, 45, 8, '#E03131');
    if (minDeg !== null) b += hand(minDeg, 66, 5, '#1971C2');
    b += '<circle cx="110" cy="110" r="6" fill="#212529"/>';
    var leg = '';
    if (hourDeg !== null) leg += '<line x1="235" y1="80" x2="265" y2="80" stroke="#E03131" stroke-width="8" stroke-linecap="round"/>' + txt(275, 86, 'เข็มสั้น', { anchor: 'start', size: 16 });
    if (minDeg !== null) leg += '<line x1="235" y1="120" x2="265" y2="120" stroke="#1971C2" stroke-width="5" stroke-linecap="round"/>' + txt(275, 126, 'เข็มยาว', { anchor: 'start', size: 16 });
    return svg(360, 220, b + leg, 'หน้าปัดนาฬิกา');
  }
  F['clock-m4'] = clock(null, 120);
  F['clock-m9'] = clock(null, 270);
  F['clock-3-30'] = clock(105, 180);

  /* ---------- เงา (Science EP) ---------- */
  function wall(x, y1, y2) { return '<rect x="' + x + '" y="' + y1 + '" width="10" height="' + (y2 - y1) + '" fill="#ADB5BD"/>'; }
  F['torch-ab'] = svg(420, 230,
    torch(190, 60) + txt(175, 95, 'Torch A (close)', { size: 13 }) +
    '<circle cx="260" cy="60" r="18" fill="#FF6B6B"/>' + txt(260, 30, 'ball', { size: 13 }) + wall(380, 15, 105) + txt(385, 122, 'wall', { size: 13 }) +
    '<line x1="10" y1="135" x2="410" y2="135" stroke="currentColor" stroke-width="1" stroke-dasharray="4 5"/>' +
    torch(60, 180) + txt(45, 215, 'Torch B (far)', { size: 13 }) +
    '<circle cx="260" cy="180" r="18" fill="#FF6B6B"/>' + txt(260, 150, 'ball', { size: 13 }) + wall(380, 145, 225) + txt(360, 225, 'wall', { size: 13, anchor: 'end' }),
    'Torch A is close to the ball. Torch B is far from the ball.');
  F['sun-right-flag'] = svg(400, 220,
    '<line x1="20" y1="190" x2="380" y2="190" stroke="currentColor" stroke-width="3"/>' +
    '<line x1="200" y1="190" x2="200" y2="50" stroke="currentColor" stroke-width="5"/>' +
    '<path d="M200,52 L250,64 L200,78 Z" fill="#E03131"/>' + txt(200, 212, 'flagpole', { size: 13 }) +
    sun(345, 55) + txt(345, 108, 'Sun', { size: 14 }) +
    txt(40, 180, '◀ left', { size: 14, anchor: 'start' }) + txt(380, 180, 'right ▶', { size: 14, anchor: 'end' }),
    'The Sun is on the right of the flagpole.');
  F['sun-left-house'] = svg(400, 220,
    '<line x1="20" y1="190" x2="380" y2="190" stroke="currentColor" stroke-width="3"/>' +
    '<rect x="165" y="115" width="80" height="75" fill="#FFE8CC" stroke="currentColor" stroke-width="2"/>' +
    '<path d="M155,117 L205,72 L255,117 Z" fill="#E8590C" stroke="currentColor" stroke-width="2"/>' +
    '<rect x="195" y="150" width="20" height="40" fill="#8B5E34"/>' + txt(205, 212, 'house', { size: 13 }) +
    sun(55, 55) + txt(55, 108, 'Sun', { size: 14 }) +
    txt(40, 180, '◀ left', { size: 14, anchor: 'start' }) + txt(380, 180, 'right ▶', { size: 14, anchor: 'end' }),
    'The Sun is on the left of the house.');
  F['torch-card-ball'] = svg(420, 200,
    torch(60, 100) + txt(45, 140, 'torch', { size: 13 }) +
    '<rect x="150" y="60" width="80" height="80" fill="#C9A66B" stroke="currentColor" stroke-width="2"/>' + txt(190, 165, 'square card', { size: 13 }) +
    '<circle cx="290" cy="100" r="22" fill="#FF6B6B"/>' + txt(290, 145, 'ball', { size: 13 }) +
    wall(380, 20, 180) + txt(385, 196, 'wall', { size: 13 }),
    'A torch, a square card, a ball behind the card, and a wall.');

  window.FIGS = F;
})();
